/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: OBIEKTY / MÓJ OBIEKT
   Lista, edycja wizytówki, historia, kolejka zgłoszeń, przejęcia. Decyzja,
   przywrócenie i cofnięcie przejęcia idą przez funkcje bazy.

   Zapis wizytówki: wysyłamy WYŁĄCZNIE zmienione pola. Pierwsza zmiana idzie do
   tabeli venues z warunkiem „updated_at jak przy otwarciu” (każda zmiana części
   karty odświeża tę datę), więc cudza zmiana nigdy nie ginie po cichu.
   Tuż przed nią baza zapisuje kopię karty (snapshot_venue): bez kopii nie zapisujemy.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={tab:'list',q:'',cc:'',st:'',sort:'name',dir:1,page:1,per:20,ed:null,sub:null,subSt:'pending',seq:0};
const VSTATUS={published:['ok',I.check,'Opublikowany'],draft:['warn',I.clock,'Szkic'],review:['info',I.clock,'Do przeglądu'],hidden:['mute',I.x,'Ukryty']};
const OPER={open:'Działa',limited:'Działa częściowo',temporarily_closed:'Tymczasowo zamknięty',closed:'Zamknięty na stałe'};
const DAYN=['','Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
const PDAYS=[['weekday','Dni powszednie'],['mon','Poniedziałek'],['tue','Wtorek'],['wed','Środa'],['thu','Czwartek'],['fri','Piątek'],['sat','Sobota'],['sun','Niedziela']];
const CUR=['PLN','EUR','CZK','HUF','CHF','NOK','SEK','DKK','RON','GBP'];
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${t}</span>`;
const flagName=(cc,n)=>`${LV.flag(cc)}<span>${esc(n)}</span>`;

/* ── POLA WIZYTÓWKI ── t: area | sel | (domyślnie jedna linia) */
const FIELDS={
  name:{l:'Nazwa obiektu',req:1,max:140},
  source_locale:{l:'Język opisu',t:'sel',opts:()=>LV.got.locales||[],empty:'Wybierz język',h:'Z tego języka powstają tłumaczenia.'},
  lead:{l:'Krótki opis',t:'area',max:600,h:'Jedno lub dwa zdania.'},
  description:{l:'Opis',t:'area',max:8000,rows:9,h:'Akapity oddziel pustym wierszem.'},
  operating_status:{l:'Czy obiekt działa',t:'sel',opts:()=>Object.entries(OPER)},
  season:{l:'Sezon',max:120,ph:'np. maj–wrzesień'},
  operating_note:{l:'Uwaga dla gości',max:300,ph:'np. zamknięte do wiosny 2027'},
  status:{l:'Status w portalu',t:'sel',adm:1,opts:()=>Object.entries(VSTATUS).map(([k,v])=>[k,v[2]])},
  country_code:{l:'Kraj',t:'sel',adm:1,opts:()=>(LV.got.countries||[]).filter(c=>LV.adminOf(c.code)).map(c=>[c.code,c.name])},
  city:{l:'Miejscowość',max:120}, street:{l:'Ulica i numer',max:160}, postal_code:{l:'Kod pocztowy',max:20},
  lat:{l:'Szerokość geograficzna',num:1,ph:'np. 52.26801'}, lng:{l:'Długość geograficzna',num:1,ph:'np. 13.96450'},
  phone:{l:'Telefon',max:60}, contact_email:{l:'E-mail kontaktowy',max:160}, website:{l:'Strona www',max:500,ph:'https://'},
  facebook_url:{l:'Facebook',max:300,ph:'https://www.facebook.com/'}, instagram_url:{l:'Instagram',max:300,ph:'https://www.instagram.com/'},
  google_place_id:{l:'Identyfikator miejsca Google',adm:1,max:255},
  saunas_info:{l:'Sauny',max:400,ph:'np. 9 saun, w tym 3 zewnętrzne'}, hours_info:{l:'Godziny w skrócie',max:400}, price_info:{l:'Ceny w skrócie',max:400},
  age_info:{l:'Wiek',max:400,ph:'np. od 16 lat'}, extra_info:{l:'Warto wiedzieć',max:400},
};
const SECS=[
  ['opis','Opis',['name','source_locale','lead','description']],
  ['stan','Status i dostępność',['status','operating_status','season','operating_note']],
  ['kontakt','Kontakt i linki',['phone','contact_email','website','facebook_url','instagram_url','google_place_id']],
  ['miejsce','Miejsce',['country_code','city','street','postal_code','lat','lng']],
  ['skrot','Najważniejsze w skrócie',['saunas_info','hours_info','price_info','age_info','extra_info']],
  ['cechy','Cechy'],['godziny','Godziny otwarcia'],['ceny','Cennik'],['plan','Plan ceremonii'],
];
/* nazwy pól w karcie (card_fields w bazie), jeśli są inne niż kolumna; pozostałych karta nie zna i historia ich nie przywraca */
const CARD_KEY={description:'about',contact_email:'email',facebook_url:'fb',instagram_url:'ig',street:'address',postal_code:'address',country_code:'country',lat:'geo',lng:'geo',
  saunas_info:'saunas',hours_info:'hours',price_info:'price',age_info:'age',extra_info:'extra',operating_status:'operating',operating_note:'operating',season:'operating',hours:'opening',prices:'pricelist'};
const cardKeys=ks=>[...new Set(ks.map(k=>CARD_KEY[k]||k))];
const COLS=Object.keys(FIELDS);
const VSEL=`id,slug,portal_id,updated_at,country,${COLS.join(',')},venue_features(feature_id,value),venue_plans(days,special,valid_label,valid_until,note,source_url),venue_hours(zone,weekday,opens,closes,note),venue_prices(id,position,name,amount,currency,duration_min,days,note)`;

/* ── KARTA W PAMIĘCI ── v: pola tabeli, f: cechy, hours, prices, plan */
async function fetchVenue(id){
  const {data:r}=await LV.run(SB.from('venues').select(VSEL).eq('id',id).maybeSingle());
  if(!r) return null;
  const p=Array.isArray(r.venue_plans)?r.venue_plans[0]:r.venue_plans;
  return {id:r.id,slug:r.slug,portal:r.portal_id,at:r.updated_at,v:Object.fromEntries(COLS.map(k=>[k,r[k]])),
    f:Object.fromEntries(r.venue_features.map(x=>[x.feature_id,x.value])),
    hours:r.venue_hours.map(h=>({...h,opens:h.opens.slice(0,5),closes:h.closes.slice(0,5).replace('24:','00:')})).sort((a,b)=>a.zone.localeCompare(b.zone)*-1||a.weekday-b.weekday||a.opens.localeCompare(b.opens)),
    prices:r.venue_prices.sort((a,b)=>a.position-b.position||a.id-b.id).map(({position,...x})=>x), plan:p||null};
}
const txt=x=>{const s=String(x==null?'':x).trim();return s===''?null:s;};
const num=x=>{const s=txt(x);if(s==null) return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)?n:NaN;};
const hm=x=>{const m=String(x||'').trim().match(/^(\d{1,2})[:.](\d{2})$/);return m?m[1].padStart(2,'0')+':'+m[2]:txt(x);};
/* Jedna postać karty do porównań i do zapisu. */
function clean(c){
  const v={}; for(const k of COLS) v[k]=FIELDS[k].num?num(c.v[k]):txt(c.v[k]);
  const f={}; for(const k in c.f){const x=c.f[k];if(x!=null&&x!=='') f[k]=Array.isArray(x)?[...x].sort():x;}
  const hours=c.hours.map(h=>({zone:h.zone,weekday:+h.weekday,opens:hm(h.opens),closes:hm(h.closes),note:txt(h.note)})).sort((a,b)=>LV.str([a.zone,a.weekday,a.opens]).localeCompare(LV.str([b.zone,b.weekday,b.opens])));
  const prices=c.prices.map(p=>({...(p.id?{id:p.id}:{}),name:txt(p.name),amount:num(p.amount),currency:num(p.amount)==null?null:p.currency||null,duration_min:num(p.duration_min),days:txt(p.days),note:txt(p.note)}));
  let plan=null;
  if(c.plan){const days={};for(const [d,rows] of Object.entries(c.plan.days||{})) if(rows.length) days[d]=rows.map(r=>{const o={...r,t:hm(r.t),n:txt(r.n)};for(const k of ['s','tmp','end']){const x=k==='end'?hm(r[k]):txt(r[k]);if(x) o[k]=x;else delete o[k];}return o;});
    if(Object.keys(days).length) plan={days,valid_label:txt(c.plan.valid_label),valid_until:txt(c.plan.valid_until),note:txt(c.plan.note),source_url:txt(c.plan.source_url)};}      // bez „special”: dni z datą prowadzi obiekt, panel ich nie wysyła
  return {v,f,hours,prices,plan};
}
/* klucze, które się różnią: nazwa kolumny, „f.cecha”, „hours”, „prices”, „plan” */
function diff(a,b){
  const x=clean(a),y=clean(b),k=[];
  for(const c of COLS) if(!LV.same(x.v[c],y.v[c])) k.push(c);
  for(const c of new Set([...Object.keys(x.f),...Object.keys(y.f)])) if(!LV.same(x.f[c],y.f[c])) k.push('f.'+c);
  for(const c of ['hours','prices','plan']) if(!LV.same(x[c],y[c])) k.push(c);
  return k;
}
const label=k=>k.startsWith('f.')?((LV.got.features?LV.got.features.list:[]).find(f=>f.id===k.slice(2))||{name:k.slice(2)}).name
  :({hours:'Godziny otwarcia',prices:'Cennik',plan:'Plan ceremonii'})[k]||FIELDS[k].l;
const labels=ks=>ks.map(label).join(', ');
/* przenosi wskazane klucze z karty a do karty b */
function carry(keys,a,b){const r=LV.clone(b);for(const k of keys){if(k.startsWith('f.')){const i=k.slice(2);if(a.f[i]===undefined) delete r.f[i];else r.f[i]=LV.clone(a.f[i]);}
  else if(k in FIELDS) r.v[k]=a.v[k]; else r[k]=LV.clone(a[k]);}return r;}

/* ── SPRAWDZENIE PRZED ZAPISEM (te same zasady co w bazie) ── */
const TIME=/^([01]\d|2[0-3]):[0-5]\d$/, PTIME=/^([01]\d|2[0-4]):[0-5]\d$/;
function check(ed){
  const c=clean(ed.cur),v=c.v,e={},ch=new Set(diff(ed.orig,ed.cur));
  for(const k of COLS){const n=(v[k]||'').length;if(FIELDS[k].max&&n>FIELDS[k].max) e[k]=`Za długi tekst: ${n} z ${FIELDS[k].max} znaków.`;}
  if(!v.name||v.name.length<2) e.name='Wpisz nazwę obiektu (co najmniej 2 znaki).';
  if((ch.has('lead')||ch.has('description')||ch.has('source_locale'))&&(v.lead||v.description)&&!v.source_locale) e.source_locale='Wybierz język, w którym jest opis.';
  if(v.website&&!/^https?:\/\/[^\s"<>]+\.[^\s"<>]+$/i.test(v.website)) e.website='Adres strony musi zaczynać się od https:// albo http://.';
  if(v.facebook_url&&!/^https?:\/\/([a-z-]+\.)?(facebook|fb)\.com\/[^\s"<>]*$/i.test(v.facebook_url)) e.facebook_url='Podaj pełny adres strony na Facebooku, np. https://www.facebook.com/nazwa';
  if(v.instagram_url&&!/^https?:\/\/([a-z-]+\.)?instagram\.com\/[^\s"<>]*$/i.test(v.instagram_url)) e.instagram_url='Podaj pełny adres profilu, np. https://www.instagram.com/nazwa';
  if(v.contact_email&&!/^[^\s@<>",;]{1,64}@[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(v.contact_email)) e.contact_email='Ten adres e-mail wygląda na niepełny.';
  if(v.google_place_id&&!/^[A-Za-z0-9_-]{10,255}$/.test(v.google_place_id)) e.google_place_id='Identyfikator Google ma zły format.';
  for(const [k,m] of [['lat',90],['lng',180]]) if(Number.isNaN(v[k])||Math.abs(v[k]||0)>m) e[k]=`Wpisz liczbę od -${m} do ${m}.`;
  if((v.lat==null)!==(v.lng==null)) e[v.lat==null?'lat':'lng']='Podaj obie współrzędne.';
  if(v.status==='published'&&(v.lat==null||v.lng==null)) e.lat='Opublikowany obiekt musi mieć pinezkę: podaj obie współrzędne.';
  const seen={};
  ed.cur.hours.forEach((h,i)=>{const o=hm(h.opens),z=hm(h.closes),k=`${h.zone}|${h.weekday}|${o}`;
    if(!TIME.test(o||'')||!TIME.test(z||'')) e['hours.'+i]='Podaj obie godziny.'; else if(o===z) e['hours.'+i]='Godzina zamknięcia musi być inna niż otwarcia.';
    else if(seen[k]) e['hours.'+i]='Ten dzień i godzina są już na liście.'; seen[k]=1;
    if((txt(h.note)||'').length>200) e['hours.'+i]='Za długa uwaga (najwyżej 200 znaków).';});
  c.prices.forEach((p,i)=>{const k='prices.'+i;
    if(!p.name||p.name.length>140) e[k]='Wpisz nazwę biletu (do 140 znaków).'; else if(Number.isNaN(p.amount)||p.amount<0||p.amount>999999) e[k]='Cena musi być liczbą, np. 89 albo 24,50.';
    else if(p.amount!=null&&!p.currency) e[k]='Wybierz walutę.'; else if(p.duration_min!=null&&(!Number.isInteger(p.duration_min)||p.duration_min<1)) e[k]='Czas podaj w pełnych minutach, np. 120.';
    else if((p.days||'').length>80||(p.note||'').length>300) e[k]='Za długi opis pozycji.';});
  if(c.plan){let n=0;for(const [d,rows] of Object.entries(ed.cur.plan.days)) rows.forEach((r,i)=>{n++;const k=`plan.${d}.${i}`;
      if(!PTIME.test(hm(r.t)||'')) e[k]='Podaj godzinę, np. 18:00.'; else if(!txt(r.n)||txt(r.n).length>120) e[k]='Wpisz nazwę ceremonii (do 120 znaków).';
      else if(txt(r.end)&&!PTIME.test(hm(r.end))) e[k]='Popraw godzinę końca, np. 18:15.'; else if((txt(r.s)||'').length>80||(txt(r.tmp)||'').length>30) e[k]='Za długa nazwa sauny albo temperatura.';});
    if(n>400) e['plan.valid_label']='Plan ma za dużo pozycji (najwyżej 400).';
    if(c.plan.source_url&&!/^https?:\/\//i.test(c.plan.source_url)) e['plan.source_url']='Adres musi zaczynać się od https:// albo http://.';}
  return e;
}

/* ══ LISTA ══ */
const single=()=>!has('admin')&&!has('krajowy')&&(A().venues||[]).length===1;
const title=()=>has('admin')||has('krajowy')?'Obiekty':(A().venues||[]).length>1?'Moje obiekty':'Mój obiekt';
const canQueue=()=>has('admin')||has('krajowy');
const tabs=()=>canQueue()?LV.tabs([['list','Baza obiektów'],['queue','Zgłoszenia',LV.counts.subs],['claims','Przejęcia']],M.tab):'';
const scopeTxt=()=>has('admin')?'Rola <b>Administrator</b>: wszystkie obiekty, także szkice i ukryte.'
  :has('krajowy')?`Rola <b>Administrator kraju</b>: ${(A().countries||[]).map(c=>esc(LV.country(c))).join(', ')}.`:'Widzisz tylko obiekty, w których zespole jesteś.';
function listHtml(){
  const used=new Set((LV.got.venues||[]).map(v=>v.country_code)), cs=(LV.got.countries||[]).filter(c=>used.has(c.code)&&(has('admin')||LV.adminOf(c.code)));
  return `${LV.head({crumb:'Zarządzanie',title:title(),sub:'Wizytówki obiektów: opis, kontakt, cechy, godziny, ceny i plan ceremonii.'})}
  ${scopeBar(scopeTxt())}${tabs()}
  <div class="card lv"><div class="tbar">${LV.search('Nazwa albo miasto…',M.q,'Szukaj obiektu')}
    ${cs.length>1?`<select data-lvi="cc" aria-label="Kraj">${LV.opts(cs.map(c=>[c.code,c.name]),M.cc,`Wszystkie kraje (${cs.length})`)}</select>`:''}
    <select data-lvi="st" aria-label="Status">${LV.opts(Object.entries(VSTATUS).map(([k,v])=>[k,v[2]]),M.st,'Każdy status')}</select>
    <select data-lvi="sort" aria-label="Kolejność">${LV.opts([['name','Alfabetycznie'],['country','Według kraju'],['updated_at','Ostatnio zmienione']],M.sort)}</select>
    <div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;
}
async function loadList(){
  const n=++M.seq;
  try{
    const ids=await LV.scope();
    if(ids&&!ids.length){LV.put('#lvList',LV.empty('Nie masz jeszcze przypisanego obiektu','Gdy administrator przyjmie Twoje zgłoszenie albo ktoś z zespołu Cię zaprosi, obiekt pojawi się tutaj.'));return;}
    let q=SB.from('venues').select('id,name,city,country_code,status,operating_status,website,updated_at',{count:'exact'});
    if(ids) q=q.in('id',ids);
    if(M.cc) q=q.eq('country_code',M.cc);
    if(M.st) q=q.eq('status',M.st);
    if(M.q.trim()){const s=LV.ascii(M.q);q=q.or(`name.ilike.${LV.like(M.q)},city.ilike.${LV.like(M.q)}${s?`,slug.ilike.${LV.like(s)}`:''}`);}
    if(M.sort==='country') q=q.order('country_code').order('name'); else q=q.order(M.sort,{ascending:M.sort==='name'});
    const {data,count}=await LV.run(q.order('id').range((M.page-1)*M.per,M.page*M.per-1));
    if(n!==M.seq) return;
    if(!data.length&&M.page>1){M.page=1;return loadList();}
    LV.put('#lvTotal',`${count} ${pl(count,'obiekt','obiekty','obiektów')}`);
    LV.put('#lvList',data.length?`<div class="twrap"><table class="lvt"><thead><tr><th>Nazwa</th><th>Kraj</th><th>Strona www</th><th>Status</th><th>Zmieniono</th><th></th></tr></thead><tbody>${data.map(o=>`<tr>
      <td class="t"><button class="lv-name" type="button" data-lv="edit" data-id="${o.id}">${flagName(o.country_code,o.name)}</button>${o.city?`<div class="sub">${esc(o.city)}</div>`:''}</td>
      <td data-h="Kraj">${esc(LV.country(o.country_code))}</td>
      <td data-h="Strona">${LV.url(o.website)?`<a class="lv-a" href="${LV.url(o.website)}" target="_blank" rel="noopener">${esc(LV.host(o.website).split('/')[0].slice(0,30))}</a>`:'<span class="lv-dim">brak</span>'}</td>
      <td data-h="Status">${tag(VSTATUS[o.status]||VSTATUS.draft)}${o.operating_status!=='open'?` <span class="tag warn">${esc(OPER[o.operating_status]||'')}</span>`:''}</td>
      <td data-h="Zmieniono" class="lv-nw">${fmtDate(o.updated_at)}</td>
      <td class="right"><button class="btn sm" type="button" data-lv="edit" data-id="${o.id}" aria-label="Edytuj ${esc(o.name)}">Edytuj</button></td></tr>`).join('')}</tbody></table></div>${LV.pages(count,M.page,M.per)}`
      :LV.empty('Brak wyników','Żaden obiekt nie pasuje do filtrów.','<button class="btn" type="button" data-lv="clear">Wyczyść filtry</button>'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}

/* ══ EDYCJA ══ */
async function open(id){
  M.sub=null; const n=++M.seq; LV.paint('obiekty',`<div class="card">${LV.wait('Wczytywanie wizytówki…')}</div>`);
  try{
    const [c]=await Promise.all([fetchVenue(id),LV.dict('features'),LV.dict('locales'),LV.dict('countries')]);
    if(n!==M.seq) return;
    if(!c) throw new LV.Err('denied','Nie ma takiego obiektu albo nie masz do niego dostępu.');
    M.ed={id:+id,orig:c,cur:LV.clone(c),errs:{},msg:'',adm:LV.adminOf(c.v.country_code)};
    if(LV.paint('obiekty',editHtml())){window.scrollTo(0,0);bar();extras(M.ed);}
  }catch(e){if(n===M.seq) LV.paint('obiekty',`${LV.head({back:single()?'':title(),crumb:'Wizytówka',title:title()})}${LV.oops(e)}`);}
}
const field=(k)=>{
  const d=FIELDS[k],ed=M.ed,v=ed.cur.v[k],id='vf-'+k; if(d.adm&&!ed.adm) return '';
  const a=`id="${id}" data-lvi="set" data-p="v.${k}" aria-describedby="${id}-m"`;
  const ctl=d.t==='area'?`<textarea ${a} rows="${d.rows||3}">${esc(v)}</textarea>`
    :d.t==='sel'?`<select ${a}>${LV.opts(withCurrent(d.opts(),v),v,d.empty&&!v?d.empty:null)}</select>`
    :`<input ${a} value="${esc(v)}" placeholder="${esc(d.ph||'')}" ${d.num?'inputmode="decimal"':''} autocomplete="off">`;
  return `<div class="f${d.t==='area'?' full':''}" data-e="${k}"><label for="${id}">${d.l}${d.req?' <span class="req">*</span>':''}</label>${ctl}<div class="help" id="${id}-m">${d.h||''}</div></div>`;
};
const withCurrent=(o,v)=>v==null||v===''||o.some(x=>x[0]===v)?o:[...o,[v,v]];        // wartość spoza listy nie może zniknąć
const secBody={
  stan:()=>`<div class="fgrid">${['status','operating_status','season','operating_note'].map(field).join('')}</div>${M.ed.adm?'':`<p class="lv-p">Status w portalu: ${tag(VSTATUS[M.ed.orig.v.status]||VSTATUS.draft)} Zmienia go tylko administrator.</p>`}`,
  miejsce:()=>`<div class="fgrid">${['country_code','city','street','postal_code','lat','lng'].map(field).join('')}</div>${M.ed.adm?'':`<p class="lv-p">Kraj: <b>${esc(LV.country(M.ed.orig.v.country_code))}</b>, zmienia go tylko administrator. Pinezkę możesz przesunąć najwyżej o 2 km od zatwierdzonego miejsca.</p>`}`,
  cechy:()=>{const D=LV.got.features,f=M.ed.cur.f;return `<p class="lv-p">Zostaw „Brak informacji”, jeśli nie masz pewności: to co innego niż „Nie”.</p>${D.cats.map(c=>{const L=D.list.filter(x=>x.category_id===c.id);return L.length?`<fieldset class="lv-fs"><legend>${esc(c.name)}</legend>${L.map(x=>feature(x,f[x.id],f)).join('')}</fieldset>`:'';}).join('')}`;},
  godziny:()=>{const h=M.ed.cur.hours;return `${h.length?`<div class="lv-rows">${h.map((r,i)=>`<div class="lv-row hrs" data-e="hours.${i}">
      <select data-lvi="set" data-p="hours.${i}.zone" aria-label="Czego dotyczy">${LV.opts([['sauna','Strefa saun'],['venue','Cały obiekt']],r.zone)}</select>
      <select data-lvi="set" data-p="hours.${i}.weekday" aria-label="Dzień">${LV.opts(DAYN.slice(1).map((d,j)=>[j+1,d]),r.weekday)}</select>
      <input type="time" data-lvi="set" data-p="hours.${i}.opens" value="${esc(r.opens)}" aria-label="Otwarcie"><input type="time" data-lvi="set" data-p="hours.${i}.closes" value="${esc(r.closes)}" aria-label="Zamknięcie">
      <input class="w" data-lvi="set" data-p="hours.${i}.note" value="${esc(r.note)}" placeholder="Uwaga (opcjonalnie)" aria-label="Uwaga">${del('hours',i,'Usuń godziny')}</div>`).join('')}</div>`:'<p class="lv-p">Nie ma jeszcze godzin w wierszach. Gość widzi wtedy tylko „Godziny w skrócie”.</p>'}
      <div class="lv-add"><button class="btn sm" type="button" data-lv="hAdd">${I.plus} Dodaj dzień</button><button class="btn sm" type="button" data-lv="hWeek">${I.plus} Uzupełnij cały tydzień</button></div>`;},
  ceny:()=>{const p=M.ed.cur.prices;return `${p.length?`<div class="lv-rows">${p.map((r,i)=>`<div class="lv-row prc" data-e="prices.${i}">
      <input class="w" data-lvi="set" data-p="prices.${i}.name" value="${esc(r.name)}" placeholder="Nazwa, np. Bilet całodzienny" aria-label="Nazwa biletu">
      <input data-lvi="set" data-p="prices.${i}.amount" value="${esc(r.amount==null?'':String(r.amount).replace('.',','))}" inputmode="decimal" placeholder="Cena" aria-label="Cena">
      <select data-lvi="set" data-p="prices.${i}.currency" aria-label="Waluta">${LV.opts(withCurrent(CUR.map(c=>[c,c]),r.currency),r.currency,'waluta')}</select>
      <input data-lvi="set" data-p="prices.${i}.duration_min" value="${esc(r.duration_min)}" inputmode="numeric" placeholder="Minuty" aria-label="Czas w minutach">
      <input data-lvi="set" data-p="prices.${i}.days" value="${esc(r.days)}" placeholder="Dni, np. pn–czw" aria-label="Dni">
      <input class="w" data-lvi="set" data-p="prices.${i}.note" value="${esc(r.note)}" placeholder="Uwaga (opcjonalnie)" aria-label="Uwaga">
      <span class="lv-mv"><button class="icon-btn" type="button" data-lv="pMove" data-i="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Wyżej">${LV.ico(I.up,14)}</button><button class="icon-btn dn" type="button" data-lv="pMove" data-i="${i}" data-d="1" ${i<p.length-1?'':'disabled'} aria-label="Niżej">${LV.ico(I.up,14)}</button>${del('prices',i,'Usuń pozycję')}</span></div>`).join('')}</div>`:'<p class="lv-p">Nie ma jeszcze pozycji cennika. Gość widzi wtedy tylko „Ceny w skrócie”.</p>'}
      <div class="lv-add"><button class="btn sm" type="button" data-lv="pAdd">${I.plus} Dodaj pozycję</button></div>`;},
  plan:()=>{const p=M.ed.cur.plan,sp=((M.ed.orig.plan||{}).special||[]).length,keep=sp?`<p class="lv-p">Plan ma też ${sp} ${pl(sp,'dzień','dni','dni')} z datą, np. święta. Ten formularz ich nie zmienia.</p>`:'';
    if(!p) return `${keep||'<p class="lv-p">Obiekt nie ma planu ceremonii w portalu.</p>'}<div class="lv-add"><button class="btn sm" type="button" data-lv="plAdd">${I.plus} Dodaj plan</button></div>`;
    const x=(k,l,ph,t)=>`<div class="f" data-e="plan.${k}"><label for="pl-${k}">${l}</label><input id="pl-${k}" type="${t||'text'}" data-lvi="set" data-p="plan.${k}" value="${esc(p[k])}" placeholder="${esc(ph||'')}"><div class="help"></div></div>`;
    return `${keep}<div class="fgrid">${x('valid_label','Aktualność','np. stan na grudzień 2026')}${x('valid_until','Ważny do','','date')}${x('source_url','Adres planu na stronie obiektu','https://')}${x('note','Uwaga do planu')}</div>
      ${PDAYS.map(([d,n])=>{const L=p.days[d]||[];return `<details class="lv-day" data-d="${d}" ${M.ed.days&&M.ed.days.has(d)?'open':''}><summary>${n} <span class="cnt">${L.length}</span></summary>
        ${L.map((r,i)=>`<div class="lv-row pln" data-e="plan.${d}.${i}">${[['t','Godzina','18:00'],['n','Nazwa ceremonii','Nazwa ceremonii','w'],['s','Sauna','Sauna'],['tmp','Temperatura','np. 90°C'],['end','Koniec','Koniec']].map(([k,l,ph,c])=>`<input class="${c||''}" data-lvi="set" data-p="plan.days.${d}.${i}.${k}" value="${esc(r[k])}" placeholder="${ph}" aria-label="${l}">`).join('')}${del('plan.days.'+d,i,'Usuń ceremonię')}</div>`).join('')}
        <div class="lv-add"><button class="btn sm" type="button" data-lv="plRow" data-d="${d}">${I.plus} Dodaj ceremonię</button>${L.length>1?`<button class="btn sm ghost" type="button" data-lv="plSort" data-d="${d}">Ułóż według godzin</button>`:''}</div></details>`;}).join('')}
      <div class="lv-add"><button class="btn sm dan" type="button" data-lv="plDel">Usuń cały plan</button></div>`;},
};
const del=(p,i,l)=>`<button class="icon-btn lv-del" type="button" data-lv="rowDel" data-p="${p}" data-i="${i}" aria-label="${l}" title="${l}">${LV.ico(I.x,14)}</button>`;
function feature(x,v,all){
  const id='ft-'+x.id, off=x.depends_on&&all[x.depends_on]!==true, dis=off?'disabled':'', dep=off?LV.got.features.list.find(f=>f.id===x.depends_on):null;
  const help=x.settings&&x.settings.help, a=`data-lvi="feat" data-id="${x.id}" ${dis}`;
  let c;
  if(x.type==='bool') c=`<select id="${id}" ${a}>${LV.opts([['1','Tak'],['0','Nie']],v===true?'1':v===false?'0':'','Brak informacji')}</select>`;
  else if(x.type==='enum') c=`<select id="${id}" ${a}>${LV.opts(withCurrent(x.options.map(o=>[o.value,o.name]),v),v,'Brak informacji')}</select>`;
  else{const O=x.type==='cards'?LV.got.features.programs.map(b=>[b.id,b.name,b.country_codes]):x.options.map(o=>[o.value,o.name]), V=Array.isArray(v)?v:[], cc=M.ed.cur.v.country_code;
    const L=O.filter(o=>!o[2]||!o[2].length||o[2].includes(cc)||V.includes(o[0]));
    c=`<div class="lv-chks" role="group" aria-labelledby="${id}-l">${x.type==='cards'?`<label class="lv-chk"><input type="checkbox" data-lvi="cards0" data-id="${x.id}" ${Array.isArray(v)&&!v.length?'checked':''}> Nie honoruje żadnych</label>`:''}
      ${L.map(([k,n])=>`<label class="lv-chk"><input type="checkbox" data-lvi="feat" data-id="${x.id}" data-opt="${esc(k)}" ${V.includes(k)?'checked':''} ${dis}> ${esc(n)}</label>`).join('')}</div>`;}
  const single=x.type==='bool'||x.type==='enum';
  return `<div class="lv-ft${single?'':' wide'}"><div class="lv-ft-l">${single?`<label for="${id}">${esc(x.name)}</label>`:`<span id="${id}-l" class="lb">${esc(x.name)}</span>`}${dep?`<div class="help">Dotyczy obiektów z cechą „${esc(dep.name)}”.</div>`:help?`<div class="help">${esc(help)}</div>`:''}</div>${c}</div>`;
}
const secHtml=([k,t,fs])=>`<section class="card lv lv-sec" id="sec-${k}"><div class="card-h"><h2>${t}</h2></div><div class="card-b" data-sec="${k}">${secBody[k]?secBody[k]():`<div class="fgrid">${fs.map(field).join('')}</div>`}</div></section>`;
function editHtml(){
  const ed=M.ed,o=ed.orig,st=tag(VSTATUS[o.v.status]||VSTATUS.draft);
  return `${LV.head({back:single()?'':title(),crumb:'Wizytówka',title:o.v.name,tags:st,sub:`${esc([o.v.city,LV.country(o.v.country_code)].filter(Boolean).join(', '))}. Ostatnia zmiana: ${LV.when(o.at)}.`,
      acts:o.portal?`<a class="btn" href="../../new/object.html?id=${o.portal}" target="_blank" rel="noopener">${I.eye} Karta w portalu</a>`:''})}
    <nav class="lv-jump" aria-label="Części wizytówki">${[...SECS,['historia','Zespół i historia']].map(([k,t])=>`<button type="button" data-lv="jump" data-k="${k}">${t}</button>`).join('')}</nav>
    <form id="vForm" novalidate>${SECS.map(secHtml).join('')}</form>
    <div class="lv-sec" id="sec-historia"><section class="card lv"><div class="card-h"><h2>Kto prowadzi obiekt</h2></div><div id="lvTeam">${ed.team||LV.wait()}</div></section>
      <section class="card lv"><div class="card-h"><h2>Historia zmian</h2></div><div id="lvHist">${ed.hist||LV.wait()}</div></section></div>
    <div class="lv-save" id="lvBar"></div>`;
}
function bar(){
  const ed=M.ed,b=document.getElementById('lvBar'); if(!ed||!b) return; const ch=diff(ed.orig,ed.cur);
  document.getElementById('vForm').inert=!!ed.busy;                    // to, co wpisane w trakcie zapisu, zginęłoby po odświeżeniu karty
  b.classList.toggle('on',!!(ch.length||ed.msg));
  b.innerHTML=`${ed.msg||''}<div class="lv-save-r"><span class="s" role="status">${ed.busy?'Zapisywanie…':ch.length?`Niezapisane zmiany: <b>${esc(labels(ch.slice(0,4)))}${ch.length>4?` i ${ch.length-4} ${pl(ch.length-4,'inna','inne','innych')}`:''}</b>`:'Wszystko zapisane.'}</span>
    <button class="btn lv-lock" type="button" data-lv="undo" ${ch.length&&!ed.busy?'':'disabled'}>Cofnij zmiany</button><button class="btn pri lv-lock" type="button" data-lv="save" ${ch.length&&!ed.busy?'':'disabled'}>Zapisz zmiany</button></div>`;
}
const sec=k=>{const e=document.querySelector(`[data-sec="${k}"]`);if(e){e.innerHTML=secBody[k]?secBody[k]():`<div class="fgrid">${SECS.find(s=>s[0]===k)[2].map(field).join('')}</div>`;paintErrs();}bar();};
function paintErrs(){
  document.querySelectorAll('#vForm .errmsg').forEach(e=>e.remove());
  document.querySelectorAll('#vForm [data-e]').forEach(w=>{const m=M.ed.errs[w.dataset.e];w.classList.toggle('err',!!m);
    w.querySelectorAll('input,textarea,select').forEach(i=>m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid'));
    if(m) w.insertAdjacentHTML('beforeend',`<div class="errmsg">${LV.ico(I.warn,13)} ${esc(m)}</div>`);});
}
function repaint(){const y=window.scrollY;LV.paint('obiekty',editHtml());window.scrollTo(0,y);paintErrs();bar();}

async function save(){
  const ed=M.ed; if(!ed||ed.busy) return;
  ed.errs=check(ed); ed.msg='';
  const bad=Object.keys(ed.errs);
  if(bad.length){
    if(ed.cur.plan) bad.forEach(k=>{const d=(k.match(/^plan\.(\w+)\.\d+$/)||[])[1];if(d){const e=document.querySelector(`.lv-day[data-d="${d}"]`);if(e) e.open=true;}});
    paintErrs(); ed.msg=LV.note('dan',`Popraw ${bad.length} ${pl(bad.length,'pole','pola','pól')} zaznaczone na czerwono. Nic jeszcze nie zapisaliśmy.`); bar();
    const w=document.querySelector('#vForm .err'); if(w){w.scrollIntoView({block:'center'});const i=w.querySelector('input,textarea,select');if(i) i.focus({preventScroll:true});}
    return;
  }
  ed.busy=true; bar();
  try{ await write(ed); }
  catch(e){ ed.msg=LV.note('dan',esc(e.message)); if(e.kind==='auth') LV.relogin(); }
  ed.busy=false; if(M.ed===ed) bar();
}
async function write(ed,round=0){
  if(ed.resync){                                     // poprzedni zapis urwał się w połowie: najpierw aktualny stan z bazy
    const fresh=await fetchVenue(ed.id); if(!fresh) throw new LV.Err('denied','Nie ma już tego obiektu albo nie masz do niego dostępu.');
    ed.cur=carry(diff(ed.orig,ed.cur),ed.cur,fresh); ed.orig=fresh; ed.resync=false;
  }
  const keys=diff(ed.orig,ed.cur), n=clean(ed.cur), o=clean(ed.orig), id=ed.id, done=[];
  if(!keys.length) return finish(ed,'Wszystkie zmiany są już zapisane.');
  const row={}; for(const k of keys) if(k in FIELDS) row[k]=n.v[k];
  if('country_code' in row) row.country=LV.country(row.country_code);
  if(!Object.keys(row).length) row.name=ed.orig.v.name;           // sama zmiana części karty też przechodzi przez warunek „nikt nie zmienił”
  const {data:now}=await LV.run(SB.from('venues').select('updated_at').eq('id',id).maybeSingle());
  if(!now||now.updated_at!==ed.orig.at) return clash(ed,round);    // przed kopią: cudza zmiana nie zostawi w historii pustej wersji
  await LV.run(SB.rpc('snapshot_venue',{p_venue:id,p_keys:cardKeys(keys)}),{write:true});
  const {data}=await LV.run(SB.from('venues').update(row).eq('id',id).eq('updated_at',ed.orig.at).select('id'),{write:true});
  if(!data.length) return clash(ed,round);
  done.push(...keys.filter(k=>k in FIELDS));
  const W=(q)=>LV.run(q,{write:true}), F=keys.filter(k=>k.startsWith('f.')).map(k=>k.slice(2));
  const steps=[
    [F.map(k=>'f.'+k),async()=>{const set=F.filter(k=>k in n.f).map(k=>({venue_id:id,feature_id:k,value:n.f[k]})),rm=F.filter(k=>!(k in n.f));
      if(set.length) await W(SB.from('venue_features').upsert(set,{onConflict:'venue_id,feature_id'}));
      if(rm.length) await W(SB.from('venue_features').delete().eq('venue_id',id).in('feature_id',rm));}],
    [['hours'],async()=>{const key=h=>`${h.zone}|${h.weekday}|${h.opens}`,now=new Set(n.hours.map(key));
      for(const h of o.hours) if(!now.has(key(h))) await W(SB.from('venue_hours').delete().match({venue_id:id,zone:h.zone,weekday:h.weekday,opens:h.opens}));
      const put=n.hours.filter(h=>!o.hours.some(x=>LV.same(x,h)));
      if(put.length) await W(SB.from('venue_hours').upsert(put.map(h=>({venue_id:id,...h})),{onConflict:'venue_id,zone,weekday,opens'}));}],
    [['prices'],async()=>{const L=n.prices.map((p,i)=>({venue_id:id,...p,position:i+1})),old=L.filter(p=>p.id),neu=L.filter(p=>!p.id),gone=o.prices.filter(p=>!old.some(x=>x.id===p.id)).map(p=>p.id);
      if(old.length) await W(SB.from('venue_prices').upsert(old));
      if(neu.length) await W(SB.from('venue_prices').insert(neu));
      if(gone.length) await W(SB.from('venue_prices').delete().eq('venue_id',id).in('id',gone));}],
    [['plan'],()=>n.plan?W(SB.from('venue_plans').upsert({venue_id:id,...n.plan},{onConflict:'venue_id'})):dropPlan(id)],
  ].filter(([ks])=>ks.length&&ks.some(k=>keys.includes(k)));
  try{ for(const [ks,go] of steps){await go();done.push(...ks);} }
  catch(e){
    ed.resync=true; const left=keys.filter(k=>!done.includes(k));
    try{const fresh=await fetchVenue(id);if(fresh){ed.cur=carry(diff(ed.orig,ed.cur),ed.cur,fresh);ed.orig=fresh;ed.resync=false;if(M.ed===ed) repaint();}}catch(_){}
    throw new LV.Err(e.kind,`${done.length?`Zapisano: ${labels(done)}. `:''}Nie zapisano: ${labels(left)}. ${e.message}`,e.raw);
  }
  LV.drop('venues'); LV.dict('venues').catch(()=>{});
  return finish(ed,`Zapisano: ${labels(keys)}.`);
}
/* Znika tydzień ceremonii. Dni z datą zostają w planie, a dyżury prowadzących leżą w osobnej tabeli (venue_plan_settings), której tu nie ruszamy. */
async function dropPlan(id){
  const {data}=await LV.run(SB.from('venue_plans').delete().eq('venue_id',id).eq('special','[]').select('venue_id'),{write:true});
  if(!data.length) await LV.run(SB.from('venue_plans').update({days:{},valid_label:null,valid_until:null,note:null,source_url:null}).eq('venue_id',id),{write:true});
}
async function finish(ed,msg){
  const fresh=await fetchVenue(ed.id).catch(()=>null);
  if(fresh){ed.orig=fresh;ed.cur=LV.clone(fresh);} else {ed.resync=true;ed.orig=LV.clone(ed.cur);}
  ed.errs={}; ed.busy=false; if(M.ed===ed){repaint();extras(ed);} toast(msg);
}
/* Data zmiany w bazie jest inna niż przy otwarciu wizytówki (albo konto nie ma prawa zapisu). */
async function clash(ed,round){
  const fresh=await fetchVenue(ed.id);
  if(!fresh) throw new LV.Err('denied','Nie ma już tego obiektu albo nie masz do niego dostępu.');
  if(fresh.at===ed.orig.at) throw await LV.whyNone();
  const mine=diff(ed.orig,ed.cur), foreign=diff(ed.orig,fresh).filter(k=>diff(fresh,ed.cur).includes(k)||!mine.includes(k)), both=foreign.filter(k=>mine.includes(k));
  if(!foreign.length&&round<2){ed.cur=carry(mine,ed.cur,fresh);ed.orig=fresh;return write(ed,round+1);}   // różnice to nasze własne, wcześniej zapisane zmiany
  ed.fresh=fresh;
  ed.msg=LV.note('warn',`<b>Ktoś zmienił tę wizytówkę, gdy była u Ciebie otwarta</b> (${LV.when(fresh.at)}). Zmienione: ${esc(labels(foreign))}.${both.length?` Te same pola są zmienione też u Ciebie: <b>${esc(labels(both))}</b>.`:''} Twoje zmiany czekają na ekranie, nic nie zostało nadpisane.
    <div class="lv-add"><button class="btn sm pri" type="button" data-lv="keep">${both.length?'Zapisz moją wersję tych pól':'Dołącz moje zmiany i zapisz'}</button><button class="btn sm" type="button" data-lv="take">Porzuć moje i wczytaj aktualną</button></div>`);
}

/* ══ KOLEJKA ZGŁOSZEŃ ══ */
const KIND={new:'Nowy obiekt',claim:'Przejęcie wizytówki'};
const METHOD={domain_email:'E-mail w domenie obiektu',facebook:'Strona obiektu na Facebooku',contact_code:'Kod na adres kontaktowy obiektu',manual:'Do sprawdzenia przez administratora'};
const SROLE={owner:'Właściciel lub zarządzający',staff:'Pracownik',portal_admin:'Administrator portalu'};
const SST={pending:['warn',I.clock,'Czeka na decyzję'],changes:['info',I.pen,'Odesłane do poprawy'],approved:['ok',I.check,'Przyjęte'],rejected:['mute',I.x,'Odrzucone']};
const verTag=s=>s.verification_status==='confirmed'?`<span class="tag ok">${LV.ico(I.check,12)} potwierdzone</span>`:`<span class="tag warn">${LV.ico(I.warn,12)} do potwierdzenia</span>`;
const QSEL='id,kind,name,city,country_code,venue_id,submitted_at,verification_method,verification_status,needs_main_admin,flags,contact_name,submitter_role';
function queueHtml(){return `${LV.head({crumb:'Zarządzanie',title:title(),sub:'Nowe obiekty i przejęcia wizytówek z kreatora „Dodaj swój obiekt”.'})}
  ${scopeBar(scopeTxt())}${tabs()}
  <div class="card lv"><div class="tbar"><select data-lvi="subSt" aria-label="Stan zgłoszeń">${LV.opts(Object.entries(SST).map(([k,v])=>[k,v[2]]),M.subSt)}</select><div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;}
async function loadQueue(){
  const n=++M.seq;
  try{
    let q=M.subSt==='pending'?SB.from('submission_queue').select(QSEL+',other_submissions',{count:'exact'}).order('submitted_at')
      :SB.from('venue_submissions').select(QSEL+',decided_at',{count:'exact'}).eq('status',M.subSt).order('decided_at',{ascending:false});
    const {data,count}=await LV.run(q.order('id').range((M.page-1)*M.per,M.page*M.per-1)); if(n!==M.seq) return;
    if(!data.length&&M.page>1){M.page=1;return loadQueue();}
    LV.put('#lvTotal',`${count} ${pl(count,'zgłoszenie','zgłoszenia','zgłoszeń')}`);
    LV.put('#lvList',data.length?`<div class="qlist">${data.map(s=>{const w=(s.flags||[]).filter(f=>f.level==='warn').length+((s.other_submissions||[]).length&&!(s.flags||[]).some(f=>f.code==='other_submission')?1:0);
      return `<div class="q"><div class="av">${LV.flag(s.country_code)||LV.ico(I.venue,19)}</div><div><h4>${esc(s.name||'Bez nazwy')} <span class="tag ${s.kind==='claim'?'info':'mute'}">${KIND[s.kind]}</span></h4>
        <div class="meta">${esc([s.city,LV.country(s.country_code)].filter(Boolean).join(', '))} · ${M.subSt==='pending'?`wysłane ${LV.when(s.submitted_at)}`:`decyzja ${LV.when(s.decided_at)}`}${s.contact_name?` · ${esc(s.contact_name)}`:''}</div>
        <div class="lv-tags">${verTag(s)}${w?`<span class="tag warn">${LV.ico(I.warn,12)} ${w} ${pl(w,'ostrzeżenie','ostrzeżenia','ostrzeżeń')}</span>`:''}${s.needs_main_admin?`<span class="tag dan">${LV.ico(I.shield,12)} administrator główny</span>`:''}</div></div>
        <div class="qa"><button class="btn sm${M.subSt==='pending'?' pri':''}" type="button" data-lv="sub" data-id="${esc(s.id)}">${M.subSt==='pending'?'Sprawdź':'Zobacz'}</button></div></div>`;}).join('')}</div>${LV.pages(count,M.page,M.per)}`
      :LV.empty(M.subSt==='pending'?'Nic nie czeka':'Brak zgłoszeń',M.subSt==='pending'?'Nowe zgłoszenia pojawią się tutaj.':'Nie ma zgłoszeń w tym stanie.'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}
/* karta zgłoszenia rozłożona na te same klucze, których używa baza */
const CARDK=[['name','Nazwa'],['address','Adres'],['city','Miejscowość'],['country','Kraj'],['geo','Pinezka'],['phone','Telefon'],['email','E-mail obiektu'],['website','Strona www'],['fb','Facebook'],['ig','Instagram'],['lead','Krótki opis'],['about','Opis'],
  ['saunas','Sauny'],['hours','Godziny'],['price','Ceny'],['age','Wiek'],['extra','Warto wiedzieć'],['operating','Czy obiekt działa'],['opening','Godziny otwarcia'],['pricelist','Cennik'],['ceremonyInfo','Kiedy są ceremonie'],['plan','Plan ceremonii'],['photos','Zdjęcia']];
const get=(c,k)=>{c=c||{};const a=c.address||{},x=k==='address'?[a.street,a.postal].filter(Boolean).join(', '):k==='city'?a.city:k==='country'?a.country:['saunas','hours','price','age','extra'].includes(k)?(c.facts||{})[k]:k.startsWith('f.')?(c.f||{})[k.slice(2)]:c[k];
  return x==null||x===''||(Array.isArray(x)&&!x.length&&k!=='f.benefit_cards')?null:x;};
const T=x=>esc(typeof x==='object'?JSON.stringify(x):x);
const SRC={structured:'ze strony obiektu',page:'ze strony obiektu',pdf:'z pliku PDF obiektu',image:'odczytane z grafiki',facebook:'z Facebooka',instagram:'z Instagrama',google_profile:'z profilu Google',osm:'z OpenStreetMap',owner:'wpisane przez zgłaszającego',portal:'z portalu'};
const photoSrc=s=>/^(assets\/venues|venue-photos)\/[a-z0-9_/-]+\.(webp|jpe?g|png)$/i.test(s||'')?'../../'+s:'';       // zdjęcia leżą na serwerze portalu
function show(k,x){
  if(x==null) return '<span class="lv-dim">brak</span>';
  if(k==='geo'){const a=+x.lat,b=+x.lng;return Number.isFinite(a)&&Number.isFinite(b)?`<a class="lv-a" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${a}&mlon=${b}#map=17/${a}/${b}">${a.toFixed(5)}, ${b.toFixed(5)} (otwórz mapę)</a>`:T(x);}
  if(['website','fb','ig'].includes(k)) return LV.url(x)?`<a class="lv-a" target="_blank" rel="noopener nofollow" href="${LV.url(x)}">${esc(LV.host(x))}</a>`:T(x);
  if(k==='about') return (Array.isArray(x)?x:[x]).map(p=>`<p>${T(p)}</p>`).join('');
  if(k==='operating') return [OPER[x.state],x.note,x.season&&`sezon: ${x.season}`].filter(Boolean).map(T).join('<br>');
  if(k==='opening') return (Array.isArray(x)?x:[]).map(r=>`${DAYN[r.day]||''} ${T(r.from)}–${T(r.to)}${r.zone==='venue'?' (cały obiekt)':''}${r.note?`, ${T(r.note)}`:''}`).join('<br>');
  if(k==='pricelist') return (Array.isArray(x)?x:[]).map(r=>T([r.name,r.amount==null?'':`${String(r.amount).replace('.',',')} ${r.currency||''}`.trim(),r.days,r.note].filter(Boolean).join(', '))).join('<br>');
  if(k==='ceremonyInfo') return `${T(x.text||'')}${LV.url(x.src)?` <a class="lv-a" target="_blank" rel="noopener nofollow" href="${LV.url(x.src)}">źródło</a>`:''}`;
  if(k==='plan'){const d=x.days||{};return `${x.valid?`<p>${T(x.valid)}</p>`:''}${PDAYS.filter(([i])=>Array.isArray(d[i])&&d[i].length).map(([i,n])=>`<details><summary>${n} (${d[i].length})</summary><ul>${d[i].map(r=>`<li>${T(r.t||'')} ${T(r.n||'')}${r.s?`, ${T(r.s)}`:''}${r.tmp?`, ${T(r.tmp)}`:''}</li>`).join('')}</ul></details>`).join('')}`;}
  if(k==='photos'){const L=(Array.isArray(x)?x:[]).filter(p=>p&&String(p.use)!=='false');return L.length?`<div class="lv-thumbs">${L.slice(0,20).map(p=>{const u=photoSrc(p.srcS)||photoSrc(p.src);return u?`<img src="${esc(u)}" alt="${T(p.alt||p.cap||'Zdjęcie ze zgłoszenia')}" loading="lazy">`:'';}).join('')}</div>`:'<span class="lv-dim">brak wybranych</span>';}
  if(k.startsWith('f.')){const f=(LV.got.features?LV.got.features.list:[]).find(i=>i.id===k.slice(2)),nm=i=>f&&((f.type==='cards'?LV.got.features.programs.map(b=>({value:b.id,name:b.name})):f.options).find(o=>o.value===i)||{}).name||i;
    return typeof x==='boolean'?(x?'Tak':'Nie'):Array.isArray(x)?(x.length?x.map(i=>T(nm(i))).join(', '):'Nie honoruje żadnych'):T(nm(x));}
  return T(x);
}
async function openSub(id){
  M.ed=null; const n=++M.seq; LV.paint('obiekty',`<div class="card">${LV.wait('Wczytywanie zgłoszenia…')}</div>`);
  try{
    const [r,ev,cf]=await Promise.all([LV.run(SB.from('venue_submissions').select('*').eq('id',id).maybeSingle()),
      LV.run(SB.from('venue_submission_events').select('id,at,actor,action,note').eq('submission_id',id).order('at').order('id')),
      LV.run(SB.rpc('submission_conflicts',{p_id:id})),LV.dict('features'),LV.dict('countries')]);
    const s=r.data; if(!s) throw new LV.Err('denied','Tego zgłoszenia już nie ma albo nie masz do niego dostępu.');
    let before=s.previous_card; if(s.kind==='claim'&&s.venue_id&&s.status!=='approved') before=(await LV.run(SB.rpc('venue_card',{p_venue:s.venue_id}))).data;
    if(n!==M.seq) return;
    M.sub={s,ev:ev.data,conf:cf.data||[],before,note:'',cc:s.country_code||'',msg:'',busy:false};
    if(LV.paint('obiekty',subHtml())) window.scrollTo(0,0);
  }catch(e){if(n===M.seq) LV.paint('obiekty',`${LV.head({back:'Zgłoszenia',crumb:'Zgłoszenie',title:'Zgłoszenie obiektu'})}${LV.oops(e)}`);}
}
const mine=s=>s.profile_id===A().uid;
function subHtml(){
  const {s,ev,conf,before}=M.sub, c=s.card||{}, src=s.field_sources||{}, claim=s.kind==='claim', main=has('admin');
  const fk=[...new Set([...Object.keys(c.f||{}),...Object.keys((before||{}).f||{})])].map(k=>['f.'+k,label('f.'+k)]);
  let rows=[...CARDK,...fk];
  rows=claim?rows.filter(([k])=>src[k]&&src[k].source!=='portal'):rows.filter(([k])=>get(c,k)!=null);
  const byHand=rows.length&&rows.every(([k])=>src[k]&&src[k].source==='owner');          // jedno zdanie zamiast tego samego dopisku przy każdym polu
  const srcTxt=k=>{const m=src[k]||{};return SRC[m.source]&&!byHand?`<div class="lv-src">${SRC[m.source]}${LV.url(m.url)?` <a class="lv-a" target="_blank" rel="noopener nofollow" href="${LV.url(m.url)}">źródło</a>`:''}${m.confidence==='low'?', niepewne':''}${m.quote?`<div>„${esc(m.quote)}”</div>`:''}</div>`:'';};
  const strengths=Array.isArray(c.strengths)?c.strengths.filter(x=>x&&x.title):[];
  const flags=(s.flags||[]), others=conf.filter(o=>!flags.some(f=>f.submissionId===o.submissionId));
  const locked=s.status!=='pending'?'':mine(s)&&!main?'Nie możesz rozstrzygnąć własnego zgłoszenia. Zrobi to administrator główny.':s.needs_main_admin&&!main?'To zgłoszenie rozstrzyga administrator główny.':'';
  return `${LV.head({back:'Zgłoszenia',crumb:KIND[s.kind],title:s.name||'Bez nazwy',tags:tag(SST[s.status]||SST.pending),sub:`${esc([s.city,LV.country(s.country_code)].filter(Boolean).join(', '))}. ${s.submitted_at?`Wysłane ${LV.when(s.submitted_at)}.`:''}`,
      acts:s.venue_id?`<button class="btn" type="button" data-lv="edit" data-id="${s.venue_id}">Otwórz wizytówkę</button>`:''})}
  <div class="lv-two lv"><div>
    <section class="card"><div class="card-h"><h2>Na co zwrócić uwagę</h2></div><div class="card-b lv-flags">
      ${flags.map(f=>`<div class="lv-flag ${f.level==='warn'?'warn':'info'}">${LV.ico(f.level==='warn'?I.warn:I.info,16)}<div>${esc(f.msg)}${f.placeId?` <a class="lv-a" target="_blank" rel="noopener" href="https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(f.placeId)}">Otwórz w Mapach Google</a>`:''}</div></div>`).join('')}
      ${others.map(o=>`<div class="lv-flag warn">${LV.ico(I.warn,16)}<div>Ten sam obiekt zgłosił ktoś jeszcze: ${esc(o.name)}. Tamto zgłoszenie ${o.verified?'jest potwierdzone':'nie jest potwierdzone'}.</div></div>`).join('')}
      ${flags.length||others.length?'':`<div class="lv-flag ok">${LV.ico(I.check,16)}<div>Baza nie znalazła niczego podejrzanego.</div></div>`}</div></section>
    <section class="card"><div class="card-h"><h2>${claim?'Proponowane zmiany':'Karta obiektu'}</h2>${byHand?'<span class="sub">wszystko wpisał zgłaszający</span>':''}</div>
      ${rows.length||strengths.length?`<div class="lv-dl${claim?' cmp':''}">${strengths.length?`<div class="r"><div class="k">Atuty</div><div class="v"><ol>${strengths.map(x=>`<li>${esc(x.title)}</li>`).join('')}</ol></div></div>`:''}
        ${rows.map(([k,l])=>`<div class="r"><div class="k">${esc(l)}</div>${claim?`<div class="v old"><span class="lv-cap">Jest</span>${show(k,get(before,k))}</div>`:''}<div class="v">${claim?'<span class="lv-cap">Będzie</span>':''}${show(k,get(c,k))}${srcTxt(k)}</div></div>`).join('')}</div>`
        :`<div class="card-b"><p class="lv-p">Zgłaszający niczego nie zmienił w wizytówce, prosi tylko o prawo do jej prowadzenia.</p></div>`}</section>
  </div><aside>
    <section class="card"><div class="card-h"><h2>Decyzja</h2></div><div class="card-b" id="lvDec">${s.status==='pending'?decHtml(locked):`<p class="lv-p">${tag(SST[s.status]||SST.pending)} ${LV.when(s.decided_at)}</p>${s.decision_note?`<p class="lv-quote">${esc(s.decision_note)}</p>`:''}`}</div></section>
    <section class="card"><div class="card-h"><h2>Zgłaszający</h2></div><div class="card-b lv-kv">
      <div><span>Kto</span><b>${esc(s.contact_name||'Nie podano')}</b><small>${SROLE[s.submitter_role]||''}</small></div>
      ${s.contact_email?`<div><span>E-mail</span><a class="lv-a" href="mailto:${esc(encodeURIComponent(s.contact_email).replace('%40','@'))}">${esc(s.contact_email)}</a></div>`:''}
      ${s.contact_phone?`<div><span>Telefon</span><a class="lv-a" href="tel:${esc(s.contact_phone.replace(/[^\d+]/g,''))}">${esc(s.contact_phone)}</a></div>`:''}
      <div><span>Potwierdzenie</span>${verTag(s)}<small>${esc(METHOD[s.verification_method]||'Brak')}${s.verification_detail?`: ${esc(s.verification_detail)}`:''}</small></div></div></section>
    <section class="card"><div class="card-h"><h2>Historia</h2></div><div class="card-b lv-hist">${ev.map(h=>`<div><b>${esc(h.action)}</b><span>${LV.when(h.at)}, ${({owner:'zgłaszający',admin:'administrator',system:'portal'})[h.actor]||''}</span>${h.note?`<p>${esc(h.note)}</p>`:''}</div>`).join('')||'<p class="lv-p">Brak wpisów.</p>'}</div></section>
  </aside></div>`;
}
function decHtml(locked){
  const x=M.sub,s=x.s; if(locked) return LV.note('info',esc(locked));
  const d=x.busy?'disabled':'';
  return `${x.msg}${has('admin')&&s.kind==='new'?`<div class="f"><label for="dCc">Kraj obiektu</label><select id="dCc" data-lvi="dCc" ${d}>${LV.opts((LV.got.countries||[]).map(c=>[c.code,c.name]),x.cc,(LV.got.countries||[]).some(c=>c.code===x.cc)?null:'Wybierz kraj')}</select></div>`:''}
    <div class="f"><label for="dNote">Wiadomość do zgłaszającego</label><textarea id="dNote" data-lvi="dNote" rows="4" maxlength="2000" placeholder="Co poprawić albo dlaczego nie. Przy przyjęciu niepotrzebna." ${d}>${esc(x.note)}</textarea></div>
    <div class="lv-dec"><button class="btn pri" type="button" data-lv="dec" data-r="approved" ${d}>${s.kind==='new'?'Przyjmij i opublikuj':'Przyjmij'}</button>
      <button class="btn" type="button" data-lv="dec" data-r="changes" ${d}>Odeślij do poprawy</button><button class="btn dan" type="button" data-lv="dec" data-r="rejected" ${d}>Odrzuć</button></div>
    <p class="help">${s.submitter_role==='portal_admin'?'Obiekt zgłosił administrator: po przyjęciu zostanie „do przejęcia” przez właściciela.':'Po przyjęciu zgłaszający prowadzi wizytówkę i dostaje dostęp do panelu.'}</p>`;
}
async function decide(r,sure=false){
  const x=M.sub,s=x.s,note=x.note.trim(); if(x.busy) return;
  const say=(cls,h)=>{x.msg=h?LV.note(cls,h):'';LV.put('#lvDec',decHtml());};
  if(r!=='approved'&&!note){say('dan',r==='changes'?'Napisz, co zgłaszający ma poprawić.':'Napisz uzasadnienie. Zgłaszający je zobaczy.');document.getElementById('dNote').focus();return;}
  if(r==='rejected'&&!await LV.ask('Odrzucić zgłoszenie?',`<p>Zgłaszający zobaczy Twoje uzasadnienie:</p><p class="lv-quote">${esc(note)}</p>`,'Odrzuć','pri')) return;
  x.busy=true; say();
  try{
    const args={p_id:s.id,p_result:r,p_note:note||null,p_submitted_at:s.submitted_at,p_confirm_duplicate:sure};
    if(has('admin')&&s.kind==='new'&&x.cc&&x.cc!==s.country_code) args.p_country_code=x.cc;
    const {data:o}=await LV.run(SB.rpc('decide_venue_submission',args),{write:true});
    if(M.sub!==x) return;
    x.busy=false;
    if(o.ok){LV.drop('venues');LV.dict('venues').catch(()=>{});LV.count();M.sub=null;M.tab='queue';show_();toast(r==='approved'?'Zgłoszenie przyjęte.':r==='changes'?'Odesłano do poprawy.':'Zgłoszenie odrzucone.');return;}
    const errs=o.errors||[], f=(errs[0]||{}).field, msg=errs.map(e=>esc(e.msg)).join('<br>')||'Baza nie przyjęła decyzji.';
    if(f==='duplicate'&&has('admin')){
      say('warn',msg);
      const L=[...(o.duplicates||[]).map(d=>`<li><b>${esc(d.name)}</b>${d.city?`, ${esc(d.city)}`:''} (na mapie${d.distanceM!=null?`, ${d.distanceM} m stąd`:''})</li>`),...(o.otherSubmissions||[]).map(d=>`<li><b>${esc(d.name)}</b>${d.city?`, ${esc(d.city)}`:''} (inne zgłoszenie, ${d.verified?'potwierdzone':'niepotwierdzone'})</li>`)];
      if(await LV.ask('Czy to na pewno inny obiekt?',`<p>Baza znalazła bardzo podobne:</p><ul class="lv-ul">${L.join('')}</ul><p>Jeśli to ten sam obiekt, odrzuć zgłoszenie albo poproś o przejęcie istniejącej wizytówki.</p>`,'To inny obiekt, przyjmij')) return decide(r,true);
      return;
    }
    if(f==='submittedAt'||f==='status') return say('warn',`${msg}<div class="lv-add"><button class="btn sm" type="button" data-lv="sub" data-id="${esc(s.id)}">Wczytaj ponownie</button></div>`);
    if(f==='duplicate') LV.count();
    say('dan',msg);
  }catch(e){
    if(M.sub!==x) return; x.busy=false;
    say('dan',`${esc(e.message)}${e.kind==='offline'?`<div class="lv-add"><button class="btn sm" type="button" data-lv="sub" data-id="${esc(s.id)}">Sprawdź stan zgłoszenia</button></div>`:''}`); if(e.kind==='auth') LV.relogin();
  }
}

/* ══ HISTORIA WIZYTÓWKI I ZESPÓŁ ══
   Wersja w bazie to karta SPRZED zmiany, więc „Przywróć” przy zmianie cofa tę zmianę i wszystkie późniejsze. */
const HSRC={owner:'Zmiana zespołu obiektu',admin:'Zmiana administratora',claim:'Przejęcie wizytówki',restore:'Przywrócenie dawnej wersji'};
const NOT_CARD={strengths:'Atuty',plan_panel:'Dyżury i ustawienia planu'};
const keyName=k=>k.startsWith('f.')?label(k):(CARDK.find(x=>x[0]===k)||[])[1]||NOT_CARD[k]||(FIELDS[k]||{}).l||k;
const lost=k=>k==='country'||(k in FIELDS&&!CARDK.some(x=>x[0]===k));        // tego karta w historii nie ma; kraju baza nie przywraca
const who=p=>p&&p.display_name||'Konto bez nazwy';
const small=e=>`<div class="card-b">${LV.note(e.kind==='missing'?'info':'dan',esc(e.message))}<button class="btn sm" type="button" data-lv="again">Wczytaj ponownie</button></div>`;
async function extras(ed){
  const set=(k,sel,h)=>{if(M.ed!==ed) return;ed[k]=h;LV.put(sel,h);};
  await Promise.all([
    LV.run(SB.from('venue_members').select('venue_id,profile_id,role,profiles!venue_members_profile_id_fkey(display_name)').eq('venue_id',ed.id).order('role')).then(({data})=>set('team','#lvTeam',data.length
      ?`<div class="lv-list">${data.map(m=>`<div class="lv-li"><div><b>${esc(who(m.profiles))}</b><p>${m.role==='admin'?'Prowadzi wizytówkę i zespół.':'Redaktor: poprawia wizytówkę.'}</p></div>${m.role==='admin'&&has('admin')?unBtn(ed.id,m.profile_id,who(m.profiles),ed.orig.v.name):''}</div>`).join('')}</div>`
      :'<div class="card-b"><p class="lv-p">Nikt jeszcze nie przejął tego obiektu.</p></div>'),e=>set('team','#lvTeam',small(e))),
    LV.run(SB.from('venue_revisions').select('id,created_at,source,keys,by:profiles(display_name)').eq('venue_id',ed.id).order('id',{ascending:false}).limit(60)).then(({data})=>set('hist','#lvHist',data.length
      ?`<div class="lv-list">${data.map(r=>{const gone=r.keys.filter(lost);return `<div class="lv-li"><div><b>${HSRC[r.source]||'Zmiana'}</b><p>${LV.when(r.created_at)}${r.by?`, ${esc(who(r.by))}`:''}</p>${r.keys.length?`<p>${esc(r.keys.map(keyName).join(', '))}</p>`:''}${gone.length?`<p>Przywracanie nie obejmuje: ${esc(gone.map(keyName).join(', '))}.</p>`:''}</div>
        <button class="btn" type="button" data-lv="restore" data-id="${r.id}" aria-label="Przywróć wersję sprzed ${LV.when(r.created_at)}">Przywróć</button></div>`;}).join('')}</div>`
      :'<div class="card-b"><p class="lv-p">Nie ma jeszcze żadnych zmian. Od pierwszej poprawki każda dawna wersja zostaje tutaj.</p></div>'),e=>set('hist','#lvHist',small(e))),
  ]);
}
async function restore(rid){
  const ed=M.ed; if(!ed||ed.busy) return;
  if(diff(ed.orig,ed.cur).length) return toast('Najpierw zapisz albo cofnij zmiany w formularzu.');
  const fail=e=>{ed.busy=false;if(M.ed!==ed) return;ed.msg=LV.note('dan',esc(e.message));bar();if(e.kind==='auth') LV.relogin();};
  ed.busy=true; ed.msg=''; bar();
  let old,now; try{[{data:old},{data:now}]=await Promise.all([LV.run(SB.from('venue_revisions').select('id,created_at,card').eq('id',rid).maybeSingle()),LV.run(SB.rpc('venue_edit_state',{p_venue:ed.id}))]);
    if(!old) throw new LV.Err('denied','Tej wersji już nie ma w historii.');}catch(e){return fail(e);}
  ed.busy=false; if(M.ed!==ed) return; bar();
  const fk=[...new Set([...Object.keys(now.card.f||{}),...Object.keys(old.card.f||{})])].map(k=>['f.'+k,label('f.'+k)]);
  const rows=[...CARDK,...fk].filter(([k])=>k!=='country'&&!LV.same(get(now.card,k),get(old.card,k))), titles=c=>(Array.isArray(c.strengths)?c.strengths:[]).map(x=>x&&x.title).filter(Boolean);
  const str=LV.same(now.card.strengths||[],old.card.strengths||[])?'':`<div class="r"><div class="k">Atuty</div><div class="v old"><span class="lv-cap">Jest</span>${titles(now.card).map(esc).join('<br>')||'brak'}</div><div class="v"><span class="lv-cap">Będzie</span>${titles(old.card).map(esc).join('<br>')||'brak'}</div></div>`;
  const same=!rows.length&&!str&&LV.same(now.card.plan_panel||null,old.card.plan_panel||null);
  if(same) return toast('Ta wersja jest taka sama jak obecna wizytówka.');
  const {r}=await LV.modal({title:`Przywrócić wersję sprzed ${LV.when(old.created_at)}?`,html:`<p>Zmieni się tylko to, co poniżej. Obecna wersja zostanie w historii, więc możesz do niej wrócić.</p><div class="lv-dl cmp lvd-cmp">${rows.map(([k,l])=>`<div class="r"><div class="k">${esc(l)}</div><div class="v old"><span class="lv-cap">Jest</span>${show(k,get(now.card,k))}</div><div class="v"><span class="lv-cap">Będzie</span>${show(k,get(old.card,k))}</div></div>`).join('')}${str}</div>`,
    actions:[['','Anuluj'],['yes','Przywróć','pri']]});
  if(r!=='yes'||M.ed!==ed) return;
  ed.busy=true; bar();
  try{
    const {data:o}=await LV.run(SB.rpc('restore_venue_revision',{p_revision:rid,p_version:now.version}),{write:true});        // wersja jako tekst: data w przeglądarce ucięłaby mikrosekundy
    if(!o.ok) throw new LV.Err('check',(o.errors||[]).map(x=>x.msg).join(' ')||'Baza nie przyjęła zmiany.');
    const skip=o.skipped||[]; ed.msg=skip.length?LV.note('warn',`Nie udało się przywrócić: ${esc(skip.map(keyName).join(', '))}. Resztę przywróciliśmy.`):'';
    LV.drop('venues'); LV.dict('venues').catch(()=>{}); await finish(ed,'Przywrócono dawną wersję.');
  }catch(e){fail(e);}
}

/* ══ PRZEJĘCIA ══ cofnąć może tylko administrator główny; oddać z powrotem też */
const unBtn=(v,p,n,o,txt='Cofnij przejęcie')=>`<button class="btn dan" type="button" data-lv="unclaim" data-vid="${v}" data-p="${esc(p)}" data-n="${esc(n)}" data-o="${esc(o)}">${txt}</button>`;
function claimsHtml(){return `${LV.head({crumb:'Zarządzanie',title:title(),sub:'Kto ostatnio przejął wizytówkę. Pomyłkę można cofnąć w każdej chwili.'})}
  ${scopeBar(scopeTxt())}${tabs()}<div id="lvMsg"></div><div id="lvClash"></div><div class="card lv"><div id="lvList">${LV.wait()}</div></div>`;}
async function loadClaims(){
  const n=++M.seq;
  try{
    const {data,count}=await LV.run(SB.from('venue_revisions').select('id,created_at,created_by,venue_id,venues(name,city,country_code),by:profiles(display_name)',{count:'exact'}).eq('source','claim').order('id',{ascending:false}).range((M.page-1)*M.per,M.page*M.per-1));
    const evs=await LV.run(SB.from('claim_events').select('id,at,venue_id,profile_id,action,reason,venues(name),who:profiles!claim_events_profile_id_fkey(display_name)').eq('kind','venue').order('id',{ascending:false}).limit(200)).then(r=>r.data,()=>[]);     // przed migracją 0015 tej tabeli nie ma
    const team=data.length?(await LV.run(SB.from('venue_members').select('venue_id,profile_id').in('venue_id',[...new Set(data.map(r=>r.venue_id))]))).data:[]; if(n!==M.seq) return;
    if(!data.length&&M.page>1){M.page=1;return loadClaims();}
    const seen=new Set(), why=r=>(evs.find(e=>e.action==='revoked'&&e.venue_id===r.venue_id&&e.profile_id===r.created_by)||{}).reason;
    const clash=evs.filter(e=>e.action==='conflict'&&Date.now()-Date.parse(e.at)<30*864e5&&!evs.some(x=>x.id>e.id&&x.venue_id===e.venue_id&&(x.action==='revoked'||x.action==='claimed')));       // sygnał znika po cofnięciu albo nowym przejęciu; unieważniony link (cancelled) sporu nie kończy
    LV.put('#lvClash',clash.map(e=>LV.note('warn',`<b>${esc(who(e.who))}</b> próbuje przejąć tę wizytówkę, ale prowadzi ją już ktoś inny: <button class="lv-link" type="button" data-lv="edit" data-id="${e.venue_id}">${esc((e.venues||{}).name||'Obiekt '+e.venue_id)}</button> (${LV.when(e.at)}).`)).join(''));
    LV.put('#lvList',data.length?`<div class="qlist">${data.map(r=>{const v=r.venues||{},on=team.some(m=>m.venue_id===r.venue_id&&m.profile_id===r.created_by),free=!team.some(m=>m.venue_id===r.venue_id),k=r.venue_id+r.created_by,last=!seen.has(k);seen.add(k);
      return `<div class="q"><div class="av">${LV.flag(v.country_code)||LV.ico(I.venue,19)}</div><div><h4><button class="lv-link" type="button" data-lv="edit" data-id="${r.venue_id}">${esc(v.name||'Obiekt '+r.venue_id)}</button></h4>
        <div class="meta">${esc([v.city,LV.country(v.country_code)].filter(Boolean).join(', '))} · ${LV.when(r.created_at)} · ${esc(who(r.by))}</div>
        <div class="lv-tags">${!last?'<span class="tag mute">wcześniejsze przejęcie</span>':on?`<span class="tag ok">${LV.ico(I.check,12)} Prowadzi teraz</span>`:`<span class="tag mute">${LV.ico(I.x,12)} Cofnięte</span>`}</div>${last&&!on&&why(r)?`<div class="meta">Cofnięte: ${esc(why(r))}</div>`:''}</div>
        <div class="qa">${!has('admin')||!last||!r.created_by?'':on?unBtn(r.venue_id,r.created_by,who(r.by),v.name||''):free?`<button class="btn" type="button" data-lv="giveback" data-vid="${r.venue_id}" data-p="${esc(r.created_by)}" data-n="${esc(who(r.by))}" data-o="${esc(v.name||'')}">Oddaj z powrotem</button>`:''}</div></div>`;}).join('')}</div>${LV.pages(count,M.page,M.per)}`
      :LV.empty('Nikt jeszcze niczego nie przejął','Gdy obiekt przejmie swoją wizytówkę, zobaczysz to tutaj.'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}
const after=async(msg,cls='ok')=>{LV.count();if(M.ed){await extras(M.ed);if(cls!=='ok'){M.ed.msg=LV.note(cls,msg);bar();}else toast(msg.replace(/<[^>]+>/g,''));return;}LV.put('#lvMsg',LV.note(cls,msg));await loadClaims();};
const ownEdits=(v,at)=>LV.run(SB.from('venue_revisions').select('id',{count:'exact',head:true}).eq('venue_id',v).eq('source','owner')).then(r=>r.count,()=>null);
async function unclaim({vid:v,p,n,o}){
  const edits=await ownEdits(+v); let why='', msg='', team=true, back=false;
  for(;;){
    const {r,v:f}=await LV.modal({title:'Cofnąć przejęcie?',html:`${msg}<p><b>${esc(n)}</b> nie będzie już prowadzić wizytówki: <b>${esc(o)}</b>.</p>
      <div class="f"><label for="ucWhy">Powód</label><textarea id="ucWhy" name="why" rows="3" maxlength="500">${esc(why)}</textarea><div class="help">Ta osoba go zobaczy.</div></div>
      <label class="lv-chk"><input type="checkbox" name="team" ${team?'checked':''}> Usuń też osoby, które to konto dodało do zespołu</label>
      <label class="lv-chk"><input type="checkbox" name="restore" ${back?'checked':''}> Przywróć wizytówkę sprzed przejęcia${edits?` (zespół zmieniał ją ${edits} ${pl(edits,'raz','razy','razy')})`:''}</label>`,actions:[['','Zostaw'],['yes','Cofnij przejęcie','dan']]});
    if(r!=='yes') return; why=f.why.trim(); team=f.team; back=f.restore; if(why) break; msg=LV.note('dan','Napisz, dlaczego. Wystarczy jedno zdanie.');
  }
  try{
    const {data:x}=await LV.run(SB.rpc('revoke_venue_claim',{p_venue:+v,p_profile:p,p_reason:why,p_restore:back,p_whole_team:team}),{write:true});
    if(x&&x.ok===false) return after(esc((x.errors||[]).map(e=>e.msg).join(' ')||'Baza nie przyjęła zmiany.'),'dan');
    const part=back&&x&&x.restored===false, skip=(x&&x.skipped)||[], more=part?x.msg||'Dostęp jest odebrany, ale wizytówka nie wróciła.':skip.length?`Nie udało się przywrócić: ${skip.map(keyName).join(', ')}.`:'';
    if(M.ed&&back&&!part){const ed=M.ed;if(!diff(ed.orig,ed.cur).length) await finish(ed,'Przejęcie cofnięte, wizytówka przywrócona.');}
    await after(`Przejęcie cofnięte: <b>${esc(o)}</b>.${more?` ${esc(more)}`:''}`,more?'warn':'ok');
  }catch(e){if(e.kind==='auth') LV.relogin();await after(esc(e.kind==='missing'?'Cofanie przejęć ruszy po aktualizacji bazy.':e.message),'dan');}
}
/* Pomyłkowe cofnięcie: konto wraca do zespołu i odzyskuje rolę. Osoby, które samo dodało, zaprosi jeszcze raz. */
async function giveBack({vid:v,p,n,o}){
  if(!await LV.ask('Oddać wizytówkę z powrotem?',`<p><b>${esc(n)}</b> znów będzie prowadzić wizytówkę: <b>${esc(o)}</b>. Osoby z dawnego zespołu trzeba zaprosić jeszcze raz.</p>`,'Oddaj z powrotem')) return;
  try{
    await LV.run(SB.from('venue_members').upsert({venue_id:+v,profile_id:p,role:'admin'},{onConflict:'venue_id,profile_id'}),{write:true});
    await LV.run(SB.from('user_roles').upsert({profile_id:p,role:'obiekt',status:'active',granted_by:A().uid,granted_at:new Date().toISOString()},{onConflict:'profile_id,role'}),{write:true});
    await after(`Wizytówka wróciła do konta: <b>${esc(n)}</b>.`);
  }catch(e){if(e.kind==='auth') LV.relogin();await after(esc(e.message),'dan');}
}

/* ══ MODUŁ ══ */
const VIEW={list:[listHtml,loadList],queue:[queueHtml,loadQueue],claims:[claimsHtml,loadClaims]};
const load=()=>VIEW[M.tab][1](), show_=()=>{LV.paint('obiekty',VIEW[M.tab][0]());return load();};
const setPath=(o,p,v)=>{const a=p.split('.');let x=o;for(const k of a.slice(0,-1)) x=x[k];x[a[a.length-1]]=v;};
const rowsOf=p=>p.split('.').reduce((o,k)=>o[k],M.ed.cur);
const openDays=()=>{M.ed.days=new Set([...document.querySelectorAll('.lv-day[open]')].map(d=>d.dataset.d));};
LV.mods.obiekty={
  html:()=>LV.wait(),
  async mount(){
    const arg=this.arg; this.arg=null; M.ed=M.sub=null; M.seq++;
    if(LV.ready==null) await LV.probe();
    if(!LV.ready) return LV.paint('obiekty',`${LV.head({crumb:'Zarządzanie',title:title()})}${LV.ready===false?LV.notReady():LV.oops(new LV.Err('offline','Brak połączenia z bazą. Sprawdź internet i spróbuj jeszcze raz.'))}`);
    await Promise.allSettled([LV.dict('countries'),LV.dict('venues')]);
    if(arg&&arg.id) return open(arg.id);
    if(single()) return open(A().venues[0].id);
    if(arg&&VIEW[arg.tab]&&canQueue()){M.tab=arg.tab;M.subSt='pending';M.page=1;} else if(arg||!canQueue()) M.tab='list';
    return show_();
  },
  dirty:()=>!!(M.ed&&!M.ed.busy&&diff(M.ed.orig,M.ed.cur).length)||!!(M.sub&&M.sub.s.status==='pending'&&M.sub.note.trim()),
  discard(){M.ed=M.sub=null;},
  on:{
    back:()=>LV.leave(()=>{if(single()) return;show_();}),
    tab:b=>{if(M.tab===b.dataset.k) return;M.tab=b.dataset.k;M.page=1;show_();},
    q:e=>{M.q=e.value;M.page=1;LV.later(loadList);}, cc:e=>{M.cc=e.value;M.page=1;loadList();}, st:e=>{M.st=e.value;M.page=1;loadList();}, sort:e=>{M.sort=e.value;M.page=1;loadList();},
    subSt:e=>{M.subSt=e.value;M.page=1;loadQueue();},
    page:b=>{M.page=+b.dataset.n;load().then(()=>window.scrollTo(0,0));},
    clear:()=>{M.q=M.cc=M.st='';M.page=1;show_();},
    edit:b=>LV.leave(()=>open(b.dataset.id)), sub:b=>openSub(b.dataset.id),
    jump:b=>document.getElementById('sec-'+b.dataset.k).scrollIntoView({block:'start',behavior:'smooth'}),
    set:e=>{setPath(M.ed.cur,e.dataset.p,e.value);bar();},
    feat:e=>{const f=M.ed.cur.f,id=e.dataset.id,x=LV.got.features.list.find(i=>i.id===id);
      if(e.type==='checkbox'){const s=new Set(Array.isArray(f[id])?f[id]:[]);e.checked?s.add(e.dataset.opt):s.delete(e.dataset.opt);if(s.size) f[id]=[...s];else delete f[id];
        const z=e.closest('.lv-chks').querySelector('[data-lvi="cards0"]');if(z) z.checked=false;}
      else if(e.value==='') delete f[id]; else f[id]=x.type==='bool'?e.value==='1':e.value;
      if(LV.got.features.list.some(i=>i.depends_on===id)){sec('cechy');const n=document.getElementById('ft-'+id);if(n) n.focus();} else bar();},
    cards0:e=>{const f=M.ed.cur.f;if(e.checked) f[e.dataset.id]=[];else delete f[e.dataset.id];e.closest('.lv-chks').querySelectorAll('[data-lvi="feat"]').forEach(i=>{i.checked=false;});bar();},
    rowDel:b=>{openDays();const p=b.dataset.p;rowsOf(p).splice(+b.dataset.i,1);M.ed.errs={};sec(p==='hours'?'godziny':p==='prices'?'ceny':'plan');},
    hAdd:()=>{const h=M.ed.cur.hours,l=h[h.length-1];h.push({zone:l?l.zone:'sauna',weekday:l?l.weekday%7+1:1,opens:l?l.opens:'',closes:l?l.closes:'',note:null});sec('godziny');},
    hWeek:()=>{const h=M.ed.cur.hours,l=h[h.length-1]||{zone:'sauna',opens:'',closes:''};for(let d=1;d<=7;d++) if(!h.some(x=>x.zone===l.zone&&+x.weekday===d)) h.push({zone:l.zone,weekday:d,opens:l.opens,closes:l.closes,note:null});
      h.sort((a,b)=>a.zone.localeCompare(b.zone)*-1||a.weekday-b.weekday);M.ed.errs={};sec('godziny');},
    pAdd:()=>{const p=M.ed.cur.prices,cc=M.ed.cur.v.country_code,cur={pl:'PLN',cz:'CZK',hu:'HUF',ch:'CHF',no:'NOK',se:'SEK',dk:'DKK',ro:'RON',gb:'GBP'}[cc]||'EUR';p.push({name:'',amount:null,currency:p.length?p[p.length-1].currency||cur:cur,duration_min:null,days:null,note:null});sec('ceny');
      const i=document.querySelector(`[data-p="prices.${p.length-1}.name"]`);if(i) i.focus();},
    pMove:b=>{const p=M.ed.cur.prices,i=+b.dataset.i,j=i+ +b.dataset.d;[p[i],p[j]]=[p[j],p[i]];M.ed.errs={};sec('ceny');const n=document.querySelector(`[data-lv="pMove"][data-i="${j}"][data-d="${b.dataset.d}"]`);if(n&&!n.disabled) n.focus();},
    plAdd:()=>{M.ed.cur.plan={days:{},valid_label:null,valid_until:null,note:null,source_url:null};M.ed.days=new Set(['weekday']);sec('plan');},
    plDel:async()=>{if(!await LV.ask('Usunąć cały plan ceremonii?','<p>Tydzień zniknie z wizytówki dopiero po kliknięciu „Zapisz zmiany”. Dni z datą i dyżury prowadzących zostaną.</p>','Usuń plan')) return;M.ed.cur.plan=null;sec('plan');},
    plRow:b=>{openDays();const d=M.ed.cur.plan.days,k=b.dataset.d;(d[k]=d[k]||[]).push({t:'',n:''});M.ed.days.add(k);sec('plan');const i=document.querySelector(`[data-p="plan.days.${k}.${d[k].length-1}.t"]`);if(i) i.focus();},
    plSort:b=>{openDays();const t=r=>{const x=hm(r.t)||'99';return x<'05:00'?'3'+x:'0'+x;};M.ed.cur.plan.days[b.dataset.d].sort((a,c)=>t(a).localeCompare(t(c)));M.ed.errs={};sec('plan');},   /* po północy = koniec wieczoru */
    save, undo:async()=>{if(!await LV.ask('Cofnąć wszystkie zmiany?','<p>Wrócą wartości zapisane w bazie.</p>','Cofnij zmiany')) return;const ed=M.ed;ed.cur=LV.clone(ed.orig);ed.errs={};ed.msg='';repaint();},
    keep:()=>{const ed=M.ed,m=diff(ed.orig,ed.cur);ed.cur=carry(m,ed.cur,ed.fresh);ed.orig=ed.fresh;ed.fresh=null;ed.msg='';repaint();save();},
    take:()=>{const ed=M.ed;ed.orig=ed.fresh;ed.cur=LV.clone(ed.fresh);ed.fresh=null;ed.msg='';ed.errs={};repaint();toast('Wczytano aktualną wizytówkę.');},
    restore:b=>restore(+b.dataset.id), unclaim:b=>unclaim(b.dataset), giveback:b=>giveBack(b.dataset), again:()=>extras(M.ed),
    dNote:e=>{M.sub.note=e.value;}, dCc:e=>{M.sub.cc=e.value;}, dec:b=>decide(b.dataset.r),
  },
};
})();
