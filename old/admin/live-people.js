/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: „CZY TO TA OSOBA?” (tylko administrator główny)
   Ktoś po zalogowaniu mówi „to mój profil”. Tu człowiek ogląda konto, profil
   i dowody, a potem odpowiada „Tak” albo „Nie”. Obie odpowiedzi da się cofnąć.
   Ekran jest zrobiony pod telefon: jedno pod drugim, przyciski pod kciukiem.

   Baza: person_claim_queue, decide_person_claim, revoke_person_claim,
   reopen_person_claim. Dane publiczne (zdjęcie, obiekty, wpisy) dokłada
   assets/aw-person-match.js. Zgodna nazwa niczego nie potwierdza.
   Wszystko, co przyszło od zgłaszającego, wypisujemy jako tekst (esc).
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={st:'pending',c:null,done:null,seq:0};
const OLD=2, DAY=864e5;                                                 // po dwóch dniach czekania ostrzegamy na pulpicie
const ST={pending:['warn',I.clock,'Czeka na decyzję'],approved:['ok',I.check,'Przyjęte'],rejected:['mute',I.x,'Odrzucone'],revoked:['mute',I.x,'Cofnięte'],cancelled:['mute',I.x,'Wycofane']};
const ROLES={saunamistrz:['Saunamistrz','Ma profil publiczny i listę swoich występów.'],szkoleniowiec:['Szkoleniowiec','Może publikować szkolenia.'],sedzia:['Sędzia','Wypełnia karty ocen.']};
const LOGIN={google:'Google',facebook:'Facebook',email:'e-mail i hasło'};
const login=p=>str(p).split(',').map(x=>x.trim()).filter(Boolean).map(x=>LOGIN[x]||x).join(', ')||'nieznane';                 // konto może mieć kilka sposobów logowania
const SOCIAL={fb:'Facebook',ig:'Instagram',www:'Strona www'};
const WHY=[['To nie ta osoba','Ten profil należy do kogoś innego o podobnym nazwisku.'],
  ['Brak dowodu','Nie mamy jeszcze potwierdzenia, że to Ty. Wpisz kod ze zgłoszenia na chwilę na swoim Facebooku albo Instagramie i wyślij zgłoszenie jeszcze raz.'],
  ['Profil jest zajęty','Ten profil prowadzi już inne konto. Jeśli to też Ty, zaloguj się tamtym kontem albo napisz do nas.']];
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${esc(t)}</span>`;
const str=x=>typeof x==='string'?x.trim():'', obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}, list=x=>(Array.isArray(x)?x:[]).filter(i=>typeof i==='string');
const days=at=>{const t=Date.parse(at||'');return t?Math.max(0,Math.floor((Date.now()-t)/DAY)):0;};
const who=a=>str(obj(a).name)||'Konto bez nazwy';
const nameOf=c=>kind(c)==='new'?str(obj(c.draft).name)||(portal(c)||{}).name||who(c.account):str(obj(c.person).name)||(portal(c)||{}).name||'Profil bez nazwy';
/* „Nowy” z pełną nazwą, która ma już wolny profil: baza połączy konto z tym profilem. Przy zajętym utworzy osobny, dla imiennika. */
const kind=c=>c.kind==='new'&&obj(c.person).id&&!obj(c.person).taken_by?'link':c.kind;
const title=c=>kind(c)==='new'?`Nowy profil: ${nameOf(c)}`:c.kind==='remove'?`Ukryć profil: ${nameOf(c)}?`:`Czy to ${nameOf(c)}?`;
const mail=e=>`<a class="lv-a" href="mailto:${esc(encodeURIComponent(e).replace('%40','@'))}">${esc(e)}</a>`;

/* ── PUBLICZNE DANE PORTALU ── */
let kit=null; const P=()=>window.AWPersonMatch;
const need=()=>kit||(kit=(P()?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='../../assets/aw-person-match.js?v=20261229a';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('match'));};document.head.append(s);})).then(()=>P().ready()).catch(()=>{kit=null;}));
const portal=c=>{if(!P()) return null;for(const k of [str(obj(c.person).key),str(c.person_key)]){const x=k&&P().card(k);if(x) return x;}return null;};
/* „marta@29” i „team:nazwa” to zapisy bez pełnej nazwy osoby: mówimy słowami, skąd są */
function partial(key){
  const k=str(key),m=k.match(/^([a-z0-9-]+)@([a-z0-9-]+)$/i),t=k.match(/^team:(.+)$/i); if(!m&&!t) return '';
  const x=P()?P().card(k):null, cap=s=>s.split('-').filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' '), o=m&&OBJECTS.find(i=>String(i.id)===m[2]);
  const nm=x?x.name:cap((t||m)[1]), at=(x?x.venues.map(v=>v.name):o?[o.name]:[]).filter(Boolean).join(', ');
  return t?`zapis zespołowy „${nm}”${at?`, ${at}`:''}`:`${/\s/.test(nm)?'niepełna nazwa':'samo imię'} „${nm}”${at?` w zapisach obiektu ${at}`:' w zapisach portalu'}`;
}
/* wpis wskazany przez zgłaszającego: numer zamieniamy na opis z portalu */
const FACT={event:'Wydarzenie',result:'Wynik turnieju',duty:'Dyżury w grafiku obiektu',venue:'Praca w obiekcie'};
function facts(c){
  const out=new Map(); if(!P()) return out;
  const keys=new Set([str(obj(c.person).key),str(c.person_key)].filter(Boolean)), tags=new Set([...list(obj(c.items).mine),...list(obj(c.items).notMine)].map(i=>i.split('~')[1]).filter(Boolean));
  if(tags.size) P().partials().forEach(x=>{if([...tags].some(t=>x.key.startsWith(t+'@')||x.key==='team:'+t)) keys.add(x.key);});
  keys.forEach(k=>Object.values(P().facts(k)).forEach(L=>L.forEach(f=>out.set(f.id,f)))); return out;
}
const fact=(id,F)=>{const f=F.get(id); if(!f) return `<li>${esc(FACT[id.split(':')[0]]||'Wpis')}, którego nie ma już na portalu</li>`;
  const d=/^\d{4}-\d{2}-\d{2}$/.test(f.date||'')?fdate(f.date):f.date||'', u=f.href?P().url(f.href):'';
  return `<li>${u?`<a class="lv-a" href="${esc(u)}" target="_blank" rel="noopener">${esc(f.text)}</a>`:esc(f.text)}<small>${esc([d,f.role,f.place&&!String(f.text).includes(f.place.name)?f.place.name:''].filter(Boolean).join(' · '))}</small></li>`;};

/* ── LISTA ── */
const evTags=c=>{const e=obj(c.evidence);return [e.code?'kod':'',e.link?'link na adres':'',str(e.known)?'znajomość':''].filter(Boolean);};
const kindTag=c=>kind(c)==='new'?'<span class="tag info">Nowy profil</span>':c.kind==='remove'?'<span class="tag warn">Nie chce profilu</span>':'';
const oldTag=c=>c.status==='pending'&&days(c.submitted_at)>=OLD?`<span class="tag warn">${LV.ico(I.clock,12)} czeka ${days(c.submitted_at)} ${pl(days(c.submitted_at),'dzień','dni','dni')}</span>`:'';
const listHtml=()=>`${LV.head({crumb:'Zarządzanie',title:'Czy to ta osoba?',sub:'Konta, które mówią „to mój profil”. Na portalu nic się nie zmieni, dopóki nie odpowiesz.'})}
  <div class="card lv lv-people"><div class="tbar"><select data-lvi="st" aria-label="Stan zgłoszeń">${LV.opts([['pending','Czekają na decyzję'],['approved','Przyjęte'],['rejected','Odrzucone'],['revoked','Cofnięte']],M.st)}</select><div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;
const queue=async st=>{const {data}=await LV.run(SB.rpc('person_claim_queue',{p_status:st}));return Array.isArray(data)?data:[];};
async function load(){
  const n=++M.seq;
  try{
    const L=await queue(M.st); if(n!==M.seq) return;
    LV.put('#lvTotal',`${L.length} ${pl(L.length,'zgłoszenie','zgłoszenia','zgłoszeń')}`);
    LV.put('#lvList',L.length?`<div class="qlist">${L.map(c=>{const w=flags(c).filter(f=>f[0]!=='info').length;return `<div class="q"><div class="av">${esc(initials(nameOf(c)))}</div><div><h4>${esc(nameOf(c))} ${kindTag(c)}</h4>
        <div class="meta">Konto: ${esc(who(c.account))} · ${esc(login(obj(c.account).provider))} · ${M.st==='pending'?`wysłane ${LV.when(c.submitted_at)}`:`decyzja ${LV.when(c.decided_at)}`}</div>
        <div class="lv-tags">${oldTag(c)}${evTags(c).map(t=>`<span class="tag mute">${t}</span>`).join('')}${w?`<span class="tag warn">${LV.ico(I.warn,12)} ${w} ${pl(w,'ostrzeżenie','ostrzeżenia','ostrzeżeń')}</span>`:''}</div></div>
        <div class="qa"><button class="btn${M.st==='pending'?' pri':''}" type="button" data-lv="claim" data-id="${esc(c.id)}" aria-label="${M.st==='pending'?'Sprawdź':'Zobacz'}: ${esc(nameOf(c))}">${M.st==='pending'?'Sprawdź':'Zobacz'}</button></div></div>`;}).join('')}</div>`
      :LV.empty(M.st==='pending'?'Nic nie czeka':'Brak zgłoszeń',M.st==='pending'?'Gdy ktoś zgłosi, że to jego profil, zobaczysz to tutaj.':'Nie ma zgłoszeń w tym stanie.'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}

/* ── NA CO UWAŻAĆ ── */
function flags(c){
  const a=obj(c.account),p=obj(c.person),d=obj(c.draft),out=[],add=(l,h)=>out.push([l,h]),me=portal(c);
  if(c.kind==='new'&&p.taken_by) add('warn',`Profil <b>${esc(p.name)}</b> prowadzi już konto: <b>${esc(who(p.taken_by))}</b>. „Tak” utworzy osobny profil dla kogoś o tym samym nazwisku.`);
  else if(c.kind==='new'&&p.id) add('warn',`Zgłoszono nowy profil, ale na portalu jest już: <b>${esc(p.name)}</b>. „Tak” połączy konto z tym profilem.`);
  else if(p.taken_by) add('dan',`Ten profil prowadzi już konto: <b>${esc(who(p.taken_by))}</b>. Najpierw cofnij tamto połączenie (lista „Przyjęte”).`);
  for(const o of Array.isArray(c.others)?c.others:[]) add('warn',`Do tego profilu zgłosiło się też inne konto: <b>${esc(who(o))}</b>${str(o.email)?`, ${esc(o.email)}`:''} (${esc(((ST[o.status]||[])[2]||'inny stan').toLowerCase())}).`);
  if(!a.email_confirmed) add('warn','E-mail tego konta nie jest potwierdzony.');
  if(P()&&c.kind==='new'&&!p.id){const near=P().find(str(d.name)||str(a.name)).filter(x=>x.hasProfile);if(near.length) add('warn',`Na portalu jest już podobny profil: ${near.map(x=>`<a class="lv-a" href="${esc(page(x))}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join(', ')}. Może to ta sama osoba.`);}
  if(P()&&me&&c.kind!=='new'&&!P().find(who(a)).some(x=>x.key===me.key)) add('warn',`Konto nazywa się inaczej niż profil: „${esc(who(a))}”.`);
  if(kind(c)==='link'&&str(d.name)&&str(p.name)&&LV.ascii(d.name)!==LV.ascii(p.name)) add('warn',`Po połączeniu zmieni się nazwa profilu: z „${esc(p.name)}” na „${esc(d.name)}”.`);
  const no=list(obj(c.items).notMine).length; if(no) add('warn',`${no} ${pl(no,'wpis jest oznaczony','wpisy są oznaczone','wpisów jest oznaczonych')} jako „to nie o mnie”. Może chodzić o kogoś innego o tym samym nazwisku.`);
  if(partial(c.person_key)) add('info',`Zgłoszenie dotyczy zapisu bez pełnej nazwy: ${esc(partial(c.person_key))}.`);
  if(a.created_at&&c.submitted_at&&Math.abs(Date.parse(c.submitted_at)-Date.parse(a.created_at))<DAY) add('info','Konto powstało tuż przed zgłoszeniem.');
  return out;
}
const page=x=>P().url(`saunamaster.html?name=${encodeURIComponent(x.portalName||x.name)}`);
/* zdjęcie: ścieżka albo {src,…}; tylko dwa foldery, z których korzysta portal */
const src=v=>str(typeof v==='object'&&v?v.src:v), photo=v=>/^(person-photos\/[a-z0-9_/-]+|assets\/people\/([a-z0-9-]+\/)+[A-Za-z0-9_-][A-Za-z0-9._-]*)\.(webp|jpe?g|png)$/i.test(src(v))?'../../'+src(v):'';
const link=u=>LV.url(u)?`<a class="lv-a" href="${LV.url(u)}" target="_blank" rel="noopener nofollow">${esc(LV.host(u))}</a>`:esc(u);

/* ── JEDNO ZGŁOSZENIE ── */
async function find(id){for(const s of [...new Set([M.st,'pending','approved','rejected','revoked','cancelled'])]){const c=(await queue(s)).find(x=>x.id===id);if(c) return c;}return null;}
const fresh=c=>{const k=(portal(c)||{}).kinds||obj(c.person).kinds||[];return {c,code:false,known:false,how:'',roles:new Set(kind(c)==='new'||!k.length||k.includes('saunamistrz')?['saunamistrz']:[]),msg:'',busy:false,prev:null};};
async function open(id,{msg='',prev=null,push=true}={}){
  const n=++M.seq; M.done=null; if(push&&location.hash!=='#osoby/'+id) history.pushState(null,'','#osoby/'+id);
  if(!prev) LV.paint('osoby',`<div class="card">${LV.wait('Wczytywanie zgłoszenia…')}</div>`);
  try{
    const kitDone=need(), [c]=await Promise.all([find(id),Promise.race([kitDone,new Promise(r=>setTimeout(r,4000))])]); if(n!==M.seq) return;
    if(!c) throw new LV.Err('denied','Tego zgłoszenia już nie ma. Mogło zostać wycofane.');
    const x=M.c={...fresh(c),msg,prev}; paint(); if(!prev) window.scrollTo(0,0);
    if(!P()||!P().people().length) kitDone.then(()=>{if(M.c===x&&P()&&!x.busy) paint();});            // wolny internet: zdjęcie i wpisy dochodzą później
  }catch(e){if(n===M.seq){M.c=null;LV.paint('osoby',`${LV.head({back:'Czy to ta osoba?',crumb:'Zgłoszenie',title:'Zgłoszenie'})}${LV.oops(e)}`);}}
}
const chg=(k)=>{const x=M.c;return x.prev&&!LV.same(obj(x.prev.draft)[k]||null,obj(x.c.draft)[k]||null)?' <span class="tag warn">zmienione</span>':'';};
function accHtml(c){const a=obj(c.account);return `<section class="card lv" id="pAcc"><div class="card-h"><h2>Konto</h2></div><div class="card-b"><div class="cl-who"><div class="av">${esc(initials(who(a)))}</div><b>${esc(who(a))}</b></div>
  <div class="lv-kv">${str(a.email)?`<div class="w"><span>E-mail</span>${mail(a.email)}<small>${a.email_confirmed?'potwierdzony':'niepotwierdzony'}</small></div>`:'<div><span>E-mail</span>brak</div>'}
    <div><span>Logowanie</span>${esc(login(a.provider))}</div><div><span>Konto od</span>${fmtDate(a.created_at)}</div></div></div></section>`;}
function perHtml(c){
  const p=obj(c.person),x=portal(c),nm=str(p.name)||(x||{}).name, kinds=(x&&x.kinds.length?x.kinds:Array.isArray(p.kinds)?p.kinds:[]).map(k=>(ROLES[k]||[k])[0]), pic=x&&x.photo?P().url(x.photo):'';
  if(c.kind==='new'&&!p.name) return `<section class="card lv" id="pPer"><div class="card-h"><h2>Profil na portalu</h2></div><div class="card-b"><p class="lv-p">Tej osoby nie ma jeszcze w profilach.${partial(c.person_key)?` Zgłaszający wskazuje: ${esc(partial(c.person_key))}.`:x?` Na portalu występuje jako <b>${esc(x.name)}</b>.`:''}</p></div></section>`;
  const F=x?Object.values(P().facts(x.key)).flat().length:0;
  return `<section class="card lv" id="pPer"><div class="card-h"><h2>Profil na portalu</h2></div><div class="card-b"><div class="cl-who">${pic?`<span class="lv-thumbs cl-ph"><img src="${esc(pic)}" alt="Zdjęcie z profilu" style="${x.focus?`object-position:${esc(x.focus)}`:''}"></span>`:`<div class="av">${esc(initials(nm))}</div>`}<b>${esc(nm)}</b></div>
    <div class="lv-kv">${kinds.length?`<div><span>Rola</span>${esc(kinds.join(', '))}</div>`:''}${str(p.country)||(x&&x.country)?`<div><span>Kraj</span>${esc(p.country||x.country)}</div>`:''}
      ${x&&x.venues.length?`<div class="w"><span>Obiekty</span>${esc(x.venues.map(v=>[v.name,v.city&&!v.name.includes(v.city)?v.city:''].filter(Boolean).join(', ')).join('; '))}</div>`:''}${x&&x.note?`<div class="w"><span>Opis</span>${esc(x.note)}</div>`:''}
      ${F?`<div><span>Wpisy na portalu</span>${F}</div>`:''}</div>
    ${x?`<a class="btn cl-open" href="${esc(page(x))}" target="_blank" rel="noopener">${I.eye} Otwórz profil</a>`:''}</div></section>`;
}
function evHtml(c){
  const x=M.c,e=obj(c.evidence),known=(portal(c)||{}).social||obj(obj(c.person).social),own=['fb','ig'].filter(k=>LV.url(known[k])),said=obj(obj(c.draft).social),d=x.busy?'disabled':'';
  const soc=(k,u,t)=>`<a class="btn lv-soc" href="${LV.url(u)}" target="_blank" rel="noopener nofollow">${I.link} ${t} ${SOCIAL[k]}</a>`, claimed=['fb','ig'].filter(k=>LV.url(said[k])&&!own.some(o=>LV.host(known[o]).toLowerCase()===LV.host(said[k]).toLowerCase()));
  return `<section class="card lv" id="pEv"><div class="card-h"><h2>Skąd wiesz, że to ta osoba?</h2></div><div class="card-b"><p class="lv-p">Wystarczy jeden dowód. Zgodna nazwa niczego nie potwierdza.</p>
    ${str(c.code)?`<div class="cl-ev"><h3>Kod na Facebooku albo Instagramie</h3><p class="lv-p">Szukaj go na profilu tej osoby:</p><p class="cl-code">${esc(c.code)}</p>${e.code?'':'<p class="help">Zgłaszający nie zaznaczył, że kod już tam jest.</p>'}
      ${own.length?`<div class="cl-socs">${own.map(k=>soc(k,known[k],'Otwórz')).join('')}</div>`:'<p class="lv-p">Portal nie zna oficjalnego profilu tej osoby.</p>'}
      ${claimed.length?`<p class="lv-p">Ten adres pochodzi ze zgłoszenia. Sprawdź, czy prowadzi do tej osoby:</p><div class="cl-socs">${claimed.map(k=>soc(k,said[k],'Zobacz')).join('')}</div>`:''}
      <label class="lv-chk"><input type="checkbox" data-lvi="code" ${x.code?'checked':''} ${d}> Widzę ten kod na profilu</label></div>`:''}
    ${e.link?`<div class="cl-ev"><h3>Link na oficjalny adres</h3><p class="lv-p">${c.link_sent_at?`Wysłany ${LV.when(c.link_sent_at)}. Gdy ta osoba go użyje, profil połączy się sam.`:'Jeszcze nie wysłany. Może nie mamy oficjalnego adresu tej osoby.'}</p></div>`:''}
    <div class="cl-ev"><h3>Znajomość</h3>${str(e.known)?`<p class="lv-p">Zgłaszający pisze:</p><p class="lv-quote">${esc(e.known)}</p>`:''}
      <label class="lv-chk"><input type="checkbox" data-lvi="known" ${x.known?'checked':''} ${d}> Znam tę osobę</label>
      <div class="f" id="pHow" ${x.known?'':'hidden'}><label for="pHowI">Skąd?</label><input id="pHowI" data-lvi="knownHow" maxlength="300" value="${esc(x.how)}" placeholder="np. z zawodów w Czeladzi" autocomplete="off" ${d}><div class="help">Zostaje w historii.</div></div></div>
    ${c.kind==='remove'?'':`<fieldset class="cl-ev cl-roles"><legend>Uprawnienia</legend>${Object.entries(ROLES).map(([r,[t,h]])=>`<label class="lv-chk"><input type="checkbox" data-lvi="role" data-role="${r}" ${x.roles.has(r)?'checked':''} ${d}> <span><b>${t}</b><small>${h}</small></span></label>`).join('')}</fieldset>`}</div></section>`;
}
function draftHtml(c){
  const d=obj(c.draft),s=obj(d.social),p=obj(c.person),x=portal(c),was=obj(x&&x.social),neu=kind(c)==='new',rows=[]; if(c.kind==='remove') return str(c.message)?`<section class="card lv"><div class="card-h"><h2>Wiadomość</h2></div><div class="card-b"><p class="lv-quote">${esc(c.message)}</p></div></section>`:'';
  const add=(k,l,old,now,show=esc)=>{if(str(now)&&str(old)!==str(now)) rows.push(`<div class="r"><div class="k">${l}${chg(k)}</div>${neu?'':`<div class="v old"><span class="lv-cap">Jest</span>${str(old)?show(old):'<span class="lv-dim">brak</span>'}</div>`}<div class="v">${neu?'':'<span class="lv-cap">Będzie</span>'}${show(now)}</div></div>`);};
  add('name','Nazwa',p.name,d.name); add('bio','Opis',p.bio,d.bio); for(const k of ['fb','ig','www']) add('social',SOCIAL[k],was[k],s[k],link);
  /* „Tak” publikuje cały szkic naraz, więc pokazujemy każde pole, które przyjmuje baza (person_card_error w 0017). Czego kolejka nie zwraca, tego nie zgadujemy. */
  const pic=(u,alt)=>`<span class="lv-thumbs cl-pic"><img src="${esc(u)}" alt="${alt}" loading="lazy"></span>`, SEE='<span class="lv-dim">zobacz na profilu</span>';
  const raw=(k,l,old,now)=>{if(now) rows.push(`<div class="r"><div class="k">${l}${chg(k)}</div>${neu?'':`<div class="v old"><span class="lv-cap">Jest</span>${old}</div>`}<div class="v">${neu?'':'<span class="lv-cap">Będzie</span>'}${now}</div></div>`);};
  const cc=v=>/^[a-z]{2}$/i.test(str(v))?LV.country(str(v).toLowerCase()):str(v), full=v=>v!=null&&v!==''&&!(typeof v==='object'&&!Object.keys(v).length);
  add('country','Kraj',cc(p.country),cc(d.country)); raw('quote','Motto',SEE,esc(str(d.quote)));
  for(const [k,l] of [['photo','Zdjęcie'],['cover','Zdjęcie w tle']]) if(full(d[k])) raw(k,l,k==='photo'&&x&&x.photo?pic(P().url(x.photo),'Obecne zdjęcie'):SEE,photo(d[k])?pic(photo(d[k]),l):`<span class="lv-dim">zły adres zdjęcia:</span> ${esc(src(d[k]))}`);
  const urls=i=>[i.url,...(Array.isArray(i.links)?i.links:[]).map(y=>obj(y).url)].map(str).filter(Boolean);
  for(const [k,l] of [['styles','Style'],['aromaList','Aromaty'],['partnerships','Współprace']]) if(Array.isArray(d[k])) raw(k,l,SEE,d[k].map(obj).map(i=>`<div class="cl-item"><b>${esc(str(i.name)||str(i.brand)||str(i.id)||'bez nazwy')}</b>${i.favorite?' <span class="tag info">ulubiony</span>':''}${str(i.desc)?`<div>${esc(i.desc)}</div>`:''}${urls(i).map(u=>`<div>${link(u)}</div>`).join('')}${photo(i.photo)?pic(photo(i.photo),'Zdjęcie'):''}</div>`).join(''));
  const more=Object.keys(d).filter(k=>!['name','bio','social','photo','cover','country','quote','styles','aromaList','partnerships'].includes(k)&&full(d[k])); if(more.length) raw('','Inne pola',SEE,esc(more.join(', '))+' <span class="tag warn">panel ich nie pokazuje</span>');
  return `<section class="card lv"><div class="card-h"><h2>${neu?'Profil, który powstanie':'Co się zmieni w profilu'}</h2></div>${rows.length?`<div class="lv-dl${neu?'':' cmp'}">${rows.join('')}</div>`:`<div class="card-b"><p class="lv-p">${neu?'Zgłaszający podał tylko nazwę.':'Nic. Zgłaszający chce tylko prowadzić ten profil.'}</p></div>`}${str(c.message)?`<div class="card-b"><p class="lv-p">Wiadomość:</p><p class="lv-quote">${esc(c.message)}</p></div>`:''}</section>`;
}
function itemsHtml(c){
  const i=obj(c.items),mine=list(i.mine),no=list(i.notMine); if(!mine.length&&!no.length) return '';
  const F=facts(c), box=(L,t,open)=>L.length?`<details class="lv-day" ${open?'open':''}><summary>${t} <span class="cnt">${L.length}</span></summary><ul class="lv-ul cl-facts">${L.slice(0,60).map(id=>fact(id,F)).join('')}</ul></details>`:'';
  return `<section class="card lv"><div class="card-h"><h2>Wskazane wpisy</h2></div><div class="card-b">${box(no,'To nie o mnie',true)}${box(mine,'To o mnie',mine.length<=6)}</div></section>`;
}
function paint(){
  const x=M.c,c=x.c,w=flags(c),wait=c.status==='pending';
  const ok=LV.paint('osoby',`${LV.head({back:'Czy to ta osoba?',crumb:'Zgłoszenie',title:title(c),tags:wait?oldTag(c):tag(ST[c.status]||ST.pending),sub:`Wysłane ${LV.when(c.submitted_at)}.`})}
  <div class="lv-claim"><div class="cl-grid"><div class="cl-pair">${accHtml(c)}${perHtml(c)}</div>
    ${w.length?`<section class="card lv cl-warn"><div class="card-h"><h2>Na co uważać</h2></div><div class="card-b lv-flags">${w.map(([l,h])=>`<div class="lv-flag ${l==='info'?'info':'warn'}">${LV.ico(l==='info'?I.info:I.warn,16)}<div>${h}</div></div>`).join('')}</div></section>`:''}
    <div class="cl-side">${wait?evHtml(c):pastHtml(c)}</div>${draftHtml(c)}${itemsHtml(c)}</div>
    ${wait?'<div class="lv-ans"></div>':''}</div>`);
  if(ok) ans(); return ok;
}
function ans(){
  const x=M.c,b=document.querySelector('.lv-ans'); if(!x||!b) return; const c=x.c,no=x.busy?'disabled':'',taken=c.kind!=='new'&&obj(c.person).taken_by;
  b.innerHTML=`<div role="status">${x.msg}</div><div class="lv-ans-b"><button class="btn" type="button" data-lv="no" ${no}>Nie</button><button class="btn pri" type="button" data-lv="yes" ${no||(taken?'disabled':'')}>${x.busy?'Zapisywanie…':kind(c)==='new'?'Tak, utwórz profil':c.kind==='remove'?'Tak, ukryj profil':'Tak, to ta osoba'}</button></div>`;
}
const say=(cls,h)=>{M.c.msg=h?LV.note(cls,h):'';ans();};
function yes(){
  const x=M.c,c=x.c,to=s=>{const e=document.querySelector(s);if(e){e.focus({preventScroll:true});e.closest('.cl-ev').scrollIntoView({block:'center'});}};
  if(x.busy) return;
  if(!x.code&&!x.known){say('warn','Zaznacz, skąd wiesz, że to ta osoba.');return to(str(c.code)?'[data-lvi="code"]':'[data-lvi="known"]');}
  if(x.known&&!x.how.trim()){say('warn','Napisz, skąd znasz tę osobę.');return to('[data-lvi="knownHow"]');}
  decide('approved',[x.code?`Kod ${c.code} jest na profilu`:'',x.known?`Znam tę osobę: ${x.how.trim()}`:''].filter(Boolean).join('. '),c.kind==='remove'?[]:Object.keys(ROLES).filter(r=>x.roles.has(r)));
}
async function no(){
  const x=M.c; if(x.busy) return; let why='',msg='';
  for(;;){
    const w=LV.modal({title:'Dlaczego nie?',html:`${msg}<div class="cl-why">${WHY.map(([t],i)=>`<button class="btn" type="button" data-why="${i}">${t}</button>`).join('')}</div>
      <div class="f"><label for="pWhy">Wiadomość</label><textarea id="pWhy" name="why" rows="5" maxlength="1000">${esc(why)}</textarea><div class="help">Zobaczy ją osoba, która wysłała zgłoszenie.</div></div>`,actions:[['','Wróć'],['yes','Wyślij odmowę','pri']]});
    document.querySelectorAll('.lvd [data-why]').forEach(b=>{b.onclick=()=>{document.getElementById('pWhy').value=WHY[+b.dataset.why][1];};});
    const {r,v}=await w; if(M.c!==x) return; if(r!=='yes'){const b=document.querySelector('.lv-ans [data-lv="no"]');if(b) b.focus();return;}
    why=v.why.trim(); if(why) break; msg=LV.note('dan','Napisz albo wybierz powód.');
  }
  decide('rejected',why,[]);
}
async function decide(result,note,roles){
  const x=M.c,c=x.c; x.busy=true; x.msg=''; ans();
  try{
    const {data:o}=await LV.run(SB.rpc('decide_person_claim',{p_claim:c.id,p_result:result,p_note:note,p_roles:roles,p_submitted_at:c.submitted_at}),{write:true});     // data jako tekst: zmieniony szkic baza odrzuci
    LV.count(); if(M.c!==x) return; x.busy=false;
    if(o&&o.ok){M.c=null;M.done={c,result,note,sm:o.saunamasterId||obj(c.person).id};return finished();}
    const errs=(o&&o.errors)||[],f=(errs[0]||{}).field,msg=errs.map(e=>esc(e.msg)).join('<br>')||'Baza nie przyjęła decyzji. Spróbuj jeszcze raz.';
    if(['submittedAt','claim','taken'].includes(f)) return open(c.id,{prev:c,push:false,msg:LV.note('warn',f==='submittedAt'?'Zgłoszenie zmieniło się w międzyczasie. Poniżej jest nowa wersja, sprawdź ją jeszcze raz.':f==='claim'?'To zgłoszenie nie czeka już na decyzję. Poniżej jest jego obecny stan.':msg)});
    say('dan',msg);
  }catch(e){
    if(M.c!==x) return; x.busy=false;
    say('dan',`${esc(e.message)}${e.kind==='offline'?`<div class="lv-add"><button class="btn" type="button" data-lv="claim" data-id="${esc(c.id)}">Sprawdź stan zgłoszenia</button></div>`:''}`); if(e.kind==='auth') LV.relogin();
  }
}

/* ── PO DECYZJI: od razu „Cofnij” i następne ── */
function finished(){
  const {c,result}=M.done,n=esc(nameOf(c)),a=esc(who(c.account)),ok=result==='approved';
  LV.paint('osoby',`${LV.head({back:'Czy to ta osoba?',crumb:'Decyzja',title:ok?(kind(c)==='new'?'Profil utworzony':c.kind==='remove'?'Profil ukryty':'Połączone'):'Odmowa wysłana'})}
    <div class="lv cl-done"><div id="pMsg">${LV.note('ok',ok?(c.kind==='remove'?`Profil <b>${n}</b> nie jest już widoczny na portalu.`:`Konto <b>${a}</b> prowadzi teraz profil: <b>${n}</b>.`):`Na portalu nic się nie zmieniło. <b>${a}</b> zobaczy wiadomość:<p class="lv-quote">${esc(M.done.note)}</p>`)}</div>
    <div class="cl-acts"><button class="btn" type="button" data-lv="undo">Cofnij</button><span id="pNext"></span><button class="btn" type="button" data-lv="back">Wróć do listy</button></div></div>`);
  window.scrollTo(0,0); const h=document.querySelector('#view h1'); if(h){h.tabIndex=-1;h.focus({preventScroll:true});} const d=M.done;
  queue('pending').then(L=>{if(M.done!==d) return;const next=L.find(x=>x.id!==c.id);LV.put('#pNext',next?`<button class="btn pri" type="button" data-lv="claim" data-id="${esc(next.id)}">Następne zgłoszenie</button>`:'');},()=>{});
}
const call=async(fn,args)=>{const {data:o}=await LV.run(SB.rpc(fn,args),{write:true});if(o&&o.ok===false) throw new LV.Err('check',(o.errors||[]).map(e=>e.msg).join(' ')||'Baza nie przyjęła zmiany.');return o;};
const AGAIN='Ta osoba może wysłać zgłoszenie jeszcze raz.';
/* Cofa decyzję i oddaje zgłoszenie do kolejki. Funkcji reopen może w bazie jeszcze nie być: wtedy mówimy, co zostało zrobione. */
async function undo(c,sm,approved,reason,restore,put){
  document.querySelectorAll('#view .btn').forEach(b=>{b.disabled=true;}); let off=!approved;
  try{
    if(approved){await call('revoke_person_claim',{p_saunamaster:sm,p_reason:reason,p_restore:restore});off=true;}
    await call('reopen_person_claim',{p_claim:c.id}); LV.count(); toast('Cofnięte. Zgłoszenie znów czeka.'); return open(c.id,{push:false});
  }catch(e){
    LV.count(); if(e.kind==='auth') LV.relogin();
    put(e.kind==='missing'&&off?LV.note(approved?'ok':'warn',approved?`Połączenie cofnięte. ${AGAIN}`:`Tej odmowy nie da się cofnąć z panelu. ${AGAIN}`):LV.note('dan',`${approved&&off?'Połączenie cofnięte, ale zgłoszenie nie wróciło do kolejki. ':''}${esc(e.kind==='missing'?'Cofanie ruszy po aktualizacji bazy.':e.message)}`));
    document.querySelectorAll('#view .btn').forEach(b=>{b.disabled=false;});
  }
}

/* ── ROZSTRZYGNIĘTE WCZEŚNIEJ ── */
function pastHtml(c){
  const g=obj(c.granted),r=(Array.isArray(g.roles)?g.roles:[]).map(x=>(ROLES[x]||[x])[0]);
  return `<section class="card lv"><div class="card-h"><h2>Decyzja</h2></div><div class="card-b"><div id="pMsg">${M.c.msg}</div><p class="lv-p">${tag(ST[c.status]||ST.pending)} ${LV.when(c.decided_at)}</p>${str(c.note)?`<p class="lv-quote">${esc(c.note)}</p>`:''}${r.length?`<p class="lv-p">Uprawnienia: ${esc(r.join(', '))}</p>`:''}
    <div class="cl-acts">${c.status==='approved'?`<button class="btn" type="button" data-lv="unlink">${c.kind==='remove'?'Pokaż profil z powrotem':'Cofnij połączenie'}</button>`:['rejected','revoked'].includes(c.status)?'<button class="btn" type="button" data-lv="reopen">Rozpatrz jeszcze raz</button>':''}</div></div></section>`;
}
async function unlink(){
  const x=M.c,c=x.c,gone=c.kind==='remove'; let why='',msg='',back=true;
  for(;;){
    const {r,v}=await LV.modal({title:gone?'Pokazać profil z powrotem?':'Cofnąć połączenie?',html:`${msg}<p>${gone?`Profil <b>${esc(nameOf(c))}</b> znów będzie widoczny na portalu.`:`Konto <b>${esc(who(c.account))}</b> nie będzie już prowadzić profilu: <b>${esc(nameOf(c))}</b>, i straci nadane wtedy uprawnienia.`}</p>
      <div class="f"><label for="ulWhy">Powód</label><textarea id="ulWhy" name="why" rows="3" maxlength="500">${esc(why)}</textarea><div class="help">Ta osoba go zobaczy.</div></div>
      ${gone?'':`<label class="lv-chk"><input type="checkbox" name="restore" ${back?'checked':''}> Przywróć profil sprzed połączenia</label>`}`,actions:[['','Zostaw'],['yes',gone?'Pokaż profil':'Cofnij połączenie','dan']]});
    if(r!=='yes'||M.c!==x) return; why=v.why.trim(); back=gone||v.restore; if(why) break; msg=LV.note('dan','Napisz, dlaczego. Wystarczy jedno zdanie.');
  }
  try{await call('revoke_person_claim',{p_saunamaster:obj(c.person).id,p_reason:why,p_restore:back});LV.count();await open(c.id,{push:false});LV.put('#pMsg',LV.note('ok',gone?'Profil jest znów widoczny.':'Połączenie cofnięte.'));}
  catch(e){if(e.kind==='auth') LV.relogin();LV.put('#pMsg',LV.note('dan',esc(e.kind==='missing'?'Cofanie ruszy po aktualizacji bazy.':e.message)));}
}

/* ══ MODUŁ ══ */
const toList=()=>{M.c=M.done=null;if(/^#osoby/.test(location.hash)) history.replaceState(null,'','#osoby');LV.paint('osoby',listHtml());return load();};
window.addEventListener('popstate',()=>{if(!isLive()||cur!=='osoby') return;const m=location.hash.match(/^#osoby\/([\w-]+)$/);if(m) open(m[1],{push:false});else toList();});       // „wstecz” w telefonie wraca do listy, a nie wychodzi z panelu
LV.mods.osoby={
  html:()=>LV.wait(),
  async mount(){
    const arg=this.arg; this.arg=null; M.c=M.done=null; M.seq++; need(); if(arg&&arg.tab) M.st=arg.tab;
    if(!/^#osoby/.test(location.hash)) history.replaceState(null,'','#osoby');
    return arg&&arg.id?open(arg.id,{push:false}):toList();
  },
  dirty:()=>!!(M.c&&M.c.how.trim()),
  discard(){M.c=M.done=null;if(/^#osoby/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);},
  on:{
    back:()=>toList(), st:e=>{M.st=e.value;load();}, claim:b=>open(b.dataset.id), yes, no,
    code:e=>{M.c.code=e.checked;say('','');}, known:e=>{M.c.known=e.checked;const f=document.getElementById('pHow');f.hidden=!e.checked;say('','');if(e.checked) f.querySelector('input').focus();}, knownHow:e=>{M.c.how=e.value;if(M.c.msg) say('','');},
    role:e=>{e.checked?M.c.roles.add(e.dataset.role):M.c.roles.delete(e.dataset.role);},
    undo:()=>{const d=M.done;if(d) undo(d.c,d.sm,d.result==='approved','To była pomyłka przy potwierdzaniu. Sprawdzamy to zgłoszenie jeszcze raz.',true,h=>LV.put('#pMsg',h));},
    unlink, reopen:()=>undo(M.c.c,null,false,'',false,h=>LV.put('#pMsg',h)),
  },
};
/* licznik do menu i na pulpit; null = nie wiadomo (np. baza bez tej części) */
LV.people=()=>queue('pending').then(L=>({n:L.length,old:L.filter(c=>days(c.submitted_at)>=OLD).length}),()=>null);
})();
