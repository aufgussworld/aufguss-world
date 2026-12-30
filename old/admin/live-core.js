/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: część wspólna
   Moduły podłączone do bazy (live-venues.js, live-people.js, live-links.js, live-reviewers.js,
   live-events.js, live-users.js, live-reports.js) rejestrują się w LV.mods. Każdy ma: html() pierwszy obraz,
   mount() wczytanie danych, on{} obsługa kliknięć i pól (data-lv, data-lvi).
   Zakres danych i uprawnienia wyznacza baza; panel tylko nie pokazuje tego,
   na co konto i tak nie ma zgody.
   ══════════════════════════════════════════════════════════════════ */
const LV={mods:{},counts:{},ready:null,seq:0};
const LV_PORTAL_NOTE='Wydarzenia na portalu pochodzą jeszcze z plików. Zmiany zapisują się w bazie, a na stronie pokażą się później.';   // tylko live-events.js: wizytówki obiektów portal bierze już z bazy

/* ── drobiazgi ── */
LV.url=u=>/^https?:\/\/[^\s"<>]+$/i.test(String(u||''))?esc(u):'';                     // tylko http(s), nigdy javascript:
LV.host=u=>String(u||'').replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'');
LV.flag=c=>/^[a-z]{2}$/.test(c||'')?`<img src="../../assets/flags/20x15/${c}.png" alt="" width="18" height="14">`:'';
LV.when=s=>s?new Date(s).toLocaleString('pl-PL',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
LV.today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
LV.ascii=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/ø/g,'o').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
/* wzorzec do ilike w or=(…): znaki specjalne zamieniamy na „dowolny jeden znak” */
LV.like=s=>'"%'+String(s).trim().replace(/[%_*\\"]/g,'_')+'%"';
LV.lang=c=>{try{return new Intl.DisplayNames(['pl'],{type:'language'}).of(c)||c;}catch(e){return c;}};
/* porównanie wartości niezależne od kolejności kluczy (jsonb ma własną) */
LV.str=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,n)=>(o[n]=x[n],o),{}):x);
LV.same=(a,b)=>LV.str(a)===LV.str(b);
LV.clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
LV.opts=(list,val,empty)=>(empty!=null?`<option value="">${esc(empty)}</option>`:'')+list.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(val==null?'':val)?' selected':''}>${esc(t)}</option>`).join('');
LV.ico=(svg,n=14)=>svg.replace(/ width="\d+" height="\d+"/,'').replace('<svg',`<svg width="${n}" height="${n}" aria-hidden="true"`);

/* ── KTO CO MOŻE ── */
LV.adminOf=cc=>has('admin')||(A().countries||[]).includes(cc);
/* numery obiektów, którymi opiekuje się konto; null = wszystkie (administrator główny) */
LV.scope=async()=>{
  if(has('admin')) return null;
  const own=(A().venues||[]).map(v=>v.id), cs=A().countries||[];
  if(!cs.length) return own;
  const all=await LV.dict('venues');
  return [...new Set([...own,...all.filter(v=>cs.includes(v.country_code)).map(v=>v.id)])];
};

/* ── BŁĘDY PO LUDZKU ── */
LV.Err=class extends Error{constructor(kind,msg,raw){super(msg);this.kind=kind;this.raw=raw||null;}};
const LV_MISSING=/^(PGRST20[0245]|42P01|42703|42883)$/;            // w bazie nie ma tabeli, kolumny albo funkcji
const LV_CHECKS={
  venues_website_ok:'Adres strony musi zaczynać się od https:// albo http://.',
  venues_facebook_ok:'Podaj pełny adres strony na Facebooku.',
  venues_instagram_ok:'Podaj pełny adres profilu na Instagramie.',
  venues_contact_email_ok:'Ten adres e-mail wygląda na niepełny.',
  venues_place_id_ok:'Identyfikator Google ma zły format.',
  venues_coords_ok:'Pinezka jest poza mapą.',
  venues_texts_ok:'Jeden z tekstów jest za długi.',
  venue_published_needs_coords:'Opublikowany obiekt musi mieć pinezkę: uzupełnij szerokość i długość geograficzną.',
  venues_google_place_active:'Ten identyfikator Google ma już inny obiekt.',
  events_dates_ok:'Data końca nie może być wcześniejsza niż data początku.',
  price_has_currency:'Przy cenie trzeba podać walutę.',
};
LV.fail=(e,status,write)=>{
  const code=String(e&&e.code||''), m=String(e&&e.message||e||'');
  const E=(k,t)=>new LV.Err(k,t,e);
  if(LV_MISSING.test(code)) return E('missing','Ten moduł ruszy po aktualizacji bazy.');
  if(/^PGRST30[123]$/.test(code)||status===401||/\bJWT\b/.test(m)) return E('auth','Sesja wygasła. Zaloguj się ponownie, żeby kontynuować.');
  if(!code&&(!status||/fetch|network|load failed|abort|timeout/i.test(m)))
    return E('offline',write?'Połączenie z bazą zostało przerwane i nie wiadomo, czy zmiana się zapisała. Sprawdź internet i spróbuj jeszcze raz: niczego nie zapiszemy podwójnie.'
      :'Brak połączenia z bazą. Sprawdź internet i spróbuj jeszcze raz.');
  const technical=/permission denied|row-level security|violates|duplicate key|invalid input|syntax/i.test(m);
  if(code==='42501') return E('denied',technical||!m?'Nie masz uprawnień do tej zmiany.':m);
  const c=(m.match(/constraint "([^"]+)"/)||[])[1];
  if(c&&LV_CHECKS[c]) return E('check',LV_CHECKS[c]);
  if(code==='23505') return E('dup',technical?'Taki wpis już istnieje.':m);
  if(code==='23503') return E('check','Powiązany wpis został w międzyczasie usunięty. Odśwież widok i wybierz inny.');
  if(!technical&&/^(23514|P0001|P0002)$/.test(code)) return E('check',m);      // komunikaty bazy są już po polsku
  if(/^(23514|22)/.test(code)) return E('check','Baza odrzuciła jedną z wartości. Sprawdź pola i spróbuj jeszcze raz.');
  if(status>=500) return E('offline','Baza ma chwilowy problem. Spróbuj za kilka minut.');
  return E('other','Coś poszło nie tak. Spróbuj jeszcze raz.'+(code?` (kod ${code})`:''));
};
/* Wykonuje zapytanie supabase-js; błąd zawsze jako LV.Err. write: zmiana w bazie. */
LV.run=async(builder,{write=false,ms=30000}={})=>{
  let t; const limit=new Promise((_,no)=>{t=setTimeout(()=>no(LV.fail({message:'timeout'},0,write)),ms);});
  let r; try{r=await Promise.race([builder,limit]);}catch(e){throw e instanceof LV.Err?e:LV.fail(e,0,write);}finally{clearTimeout(t);}
  if(r.error&&r.error.code==='PGRST103') return {data:[],count:0};          // strona za końcem listy: lista wróci na pierwszą
  if(r.error) throw LV.fail(r.error,r.status,write);
  return r;
};
/* Zmiana, która nie objęła żadnego wiersza: konto wygasło albo nie ma prawa zapisu. */
LV.whyNone=async()=>{
  let s=null; try{s=(await SB.auth.getSession()).data.session;}catch(e){}
  return s?new LV.Err('denied','Nie masz uprawnień do tej zmiany.'):new LV.Err('auth','Sesja wygasła. Zaloguj się ponownie, żeby kontynuować.');
};
LV.all=async make=>{const out=[];for(let i=0;;i+=1000){const {data}=await LV.run(make().range(i,i+999));out.push(...data);if(data.length<1000) return out;}};

/* ── SŁOWNIKI (raz na sesję) ── */
const LV_DICT={
  countries:async()=>{const {data}=await LV.run(SB.from('countries').select('code,name_en,country_translations(locale,name)').eq('country_translations.locale','pl'));
    return data.map(c=>({code:c.code,name:(c.country_translations[0]||{}).name||c.name_en})).sort((a,b)=>a.name.localeCompare(b.name,'pl'));},
  venues:async()=>(await LV.all(()=>SB.from('venues').select('id,name,city,country_code,status').order('id'))).sort((a,b)=>a.name.localeCompare(b.name,'pl')),
  masters:async()=>(await LV.all(()=>SB.from('saunamasters').select('id,name,country_code').order('id'))).sort((a,b)=>a.name.localeCompare(b.name,'pl')),
  locales:async()=>(await LV.run(SB.from('locales').select('code,position').order('position'))).data.map(l=>[l.code,LV.lang(l.code)]),
  features:async()=>{const [c,f,b]=await Promise.all([
      LV.run(SB.from('feature_categories').select('id,name,position').order('position')),
      LV.run(SB.from('features').select('id,category_id,type,name,depends_on,settings,position,feature_options(value,name,position,is_active)').eq('is_active',true).order('position')),
      LV.run(SB.from('benefit_programs').select('id,name,country_codes,position').eq('is_active',true).order('position'))]);
    return {cats:c.data,programs:b.data,list:f.data.map(x=>({...x,options:x.feature_options.filter(o=>o.is_active).sort((a,b)=>a.position-b.position)}))};},
};
const LV_CACHE={};
LV.dict=k=>LV_CACHE[k]||(LV_CACHE[k]=LV_DICT[k]().then(v=>(LV.got[k]=v),e=>{delete LV_CACHE[k];throw e;}));
LV.got={};                                                            // wczytane słowniki, do użycia bez czekania
LV.drop=k=>{delete LV_CACHE[k];};
LV.country=c=>((LV.got.countries||[]).find(x=>x.code===c)||{}).name||String(c||'').toUpperCase();

/* ── CZY BAZA MA JUŻ NOWE TABELE ── */
LV.probe=async()=>{
  const has1=async(t,c)=>{try{await LV.run(SB.from(t).select(c).limit(1));return true;}catch(e){if(e.kind==='missing') return false; throw e;}};
  try{const r=await Promise.all([has1('venue_features','feature_id'),has1('venue_submissions','id'),has1('venue_invitations','id'),has1('venue_revisions','id')]);LV.ready=r.every(Boolean);}
  catch(e){LV.ready=null;}                                            // brak połączenia: zapytamy przy otwarciu modułu
  return LV.ready;
};
LV.start=async()=>{
  for(const k in LV_CACHE) delete LV_CACHE[k];
  LV.counts={}; await LV.probe();
  await Promise.allSettled([LV.dict('countries'),LV.dict('venues')]);
};
/* liczniki w nawigacji i na pulpicie; brak odpowiedzi = brak licznika, nigdy zero */
LV.count=async()=>{
  const n=q=>LV.run(q).then(r=>r.count,()=>null), H={count:'exact',head:true};
  let ids=null; try{ids=await LV.scope();}catch(e){}
  const mine=(q,col)=>ids?q.in(col,ids):q, none=ids&&!ids.length;
  const open=SB.from('content_reports').select('id',H).in('status',['new','in_progress']);
  const [subs,reqs,reports,events,venues,people,reviewers]=await Promise.all([
    LV.ready&&(has('admin')||has('krajowy'))?n(SB.from('submission_queue').select('id',H)):null,
    has('admin')?n(SB.from('role_requests').select('id',H).eq('status','pending')):null,
    n(has('admin')?open:open.or(`reporter_id.is.null,reporter_id.neq.${A().uid}`)),
    none?0:n(mine(SB.from('events').select('id',H).gte('starts_on',LV.today()),'venue_id')),
    none?0:n(mine(SB.from('venues').select('id',H).eq('status','published'),'id')),
    has('admin')&&LV.people?LV.people():null,
    has('admin')&&LV.reviewers?LV.reviewers():null,
  ]);
  LV.counts={subs,reqs,reports,events,venues,reviewers,people:people&&people.n,peopleOld:people&&people.old};
  if(isLive()) renderNav();
};
/* licznik przy pozycji nawigacji: liczba spraw do załatwienia (alert) albo zwykła liczba */
LV.badge=id=>{const c=LV.counts, a=n=>n?{n,alert:true}:null;
  return id==='osoby'?a(c.people):id==='recenzenci'?a(c.reviewers):id==='obiekty'?a(c.subs):id==='uzytkownicy'?a(c.reqs):id==='zgloszenia'?a(c.reports):id==='wpisy'?{n:DB.posts.length}:null;};

/* ── WSPÓLNE KAWAŁKI WIDOKU ── */
LV.head=({crumb,back,title,sub,acts='',tags=''})=>`<div class="crumb">${back?`<button class="lv-link" data-lv="back" type="button">${esc(back)}</button> · `:'Panel · '}${esc(crumb)}</div>
  <div class="page-head"><div><h1>${esc(title)}${tags?` <span class="lv-htags">${tags}</span>`:''}</h1>${sub?`<p>${sub}</p>`:''}</div>${acts?`<div class="acts">${acts}</div>`:''}</div>`;
LV.wait=(t='Wczytywanie…')=>`<div class="lv-wait" role="status">${esc(t)}</div>`;
LV.empty=(h,p,btn='')=>`<div class="empty">${I.inbox}<h3>${esc(h)}</h3><p>${esc(p)}</p>${btn}</div>`;
LV.notReady=()=>`<div class="card lv-soon"><div class="empty">${I.clock.replace('<svg','<svg width="40" height="40"')}<h3>Ten moduł ruszy po aktualizacji bazy</h3>
  <p>Baza nie ma jeszcze nowych tabel. Po wgraniu aktualizacji moduł włączy się sam.</p><button class="btn" type="button" data-lv="recheck">Sprawdź ponownie</button></div></div>`;
LV.oops=e=>e.kind==='missing'?LV.notReady():`<div class="card"><div class="empty">${I.warn.replace('<svg','<svg width="40" height="40"')}<h3>${e.kind==='auth'?'Sesja wygasła':e.kind==='denied'?'Brak dostępu':'Nie udało się wczytać danych'}</h3>
  <p>${esc(e.message)}</p>${e.kind==='auth'?'<button class="btn pri" type="button" data-lv="relogin">Zaloguj się</button>':'<button class="btn" type="button" data-lv="retry">Spróbuj ponownie</button>'}</div></div>`;
LV.note=(cls,html)=>`<div class="lv-note ${cls}" role="${cls==='dan'?'alert':'status'}">${LV.ico(cls==='ok'?I.check:cls==='info'?I.info:I.warn,16)}<div>${html}</div></div>`;
LV.pages=(total,page,per)=>{const n=Math.max(1,Math.ceil(total/per));if(n<2) return '';
  const from=Math.max(1,Math.min(page-2,n-4)), L=Array.from({length:Math.min(5,n)},(_,i)=>from+i);
  return `<div class="tfoot"><span>Strona ${page} z ${n}</span><div class="pg"><button class="pgb" type="button" data-lv="page" data-n="${page-1}" ${page===1?'disabled':''} aria-label="Poprzednia strona">‹</button>
    ${L.map(p=>`<button class="pgb${p===page?' on':''}" type="button" data-lv="page" data-n="${p}" ${p===page?'aria-current="page"':''}>${p}</button>`).join('')}
    <button class="pgb" type="button" data-lv="page" data-n="${page+1}" ${page===n?'disabled':''} aria-label="Następna strona">›</button></div></div>`;};
LV.search=(ph,val,label)=>`<div class="fsearch"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
  <input type="search" data-lvi="q" placeholder="${esc(ph)}" value="${esc(val)}" aria-label="${esc(label||ph)}" autocomplete="off"></div>`;
LV.tabs=(list,cur)=>`<div class="lv-tabs" role="tablist">${list.map(([k,t,n])=>`<button type="button" role="tab" aria-selected="${k===cur}" class="${k===cur?'on':''}" data-lv="tab" data-k="${k}">${esc(t)}${n?` <span class="cnt">${n}</span>`:''}</button>`).join('')}</div>`;

/* Podmienia cały widok modułu, o ile użytkownik nadal w nim jest. */
LV.paint=(id,html)=>{if(cur!==id||!isLive()) return false;document.getElementById('view').innerHTML=html;return true;};
LV.put=(sel,html)=>{const e=document.querySelector('#view '+sel);if(e) e.innerHTML=html;return e;};
LV.busy=(on)=>document.querySelectorAll('#view .lv-lock').forEach(b=>{b.disabled=on;});
let lvT; LV.later=(fn,ms=300)=>{clearTimeout(lvT);lvT=setTimeout(fn,ms);};

/* ── OKNO DIALOGOWE ── (natywne <dialog>: pułapka fokusu i Esc z przeglądarki)
   actions: [[wartość, napis, klasa]]; zwraca {r: wartość, v: {pole: wartość}} */
LV.modal=({title,html,actions})=>new Promise(res=>{
  const d=document.createElement('dialog'); d.className='lvd'; d.setAttribute('aria-labelledby','lvdT');
  d.innerHTML=`<div class="rh"><h3 id="lvdT">${esc(title)}</h3></div><div class="lvd-b">${html}</div>
    <div class="lvd-f">${actions.map(([r,t,c])=>`<button class="btn ${c||''}" type="button" data-r="${r}">${esc(t)}</button>`).join('')}</div>`;
  const end=r=>{const v={};d.querySelectorAll('[name]').forEach(e=>{v[e.name]=e.type==='checkbox'?e.checked:e.value;});d.close();d.remove();res({r,v});};
  d.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b) end(b.dataset.r);});
  d.addEventListener('cancel',e=>{e.preventDefault();end('');});
  document.body.append(d); d.showModal();
});
LV.ask=async(title,html,yes,cls='pri',no='Anuluj')=>(await LV.modal({title,html,actions:[['',no],['yes',yes,cls]]})).r==='yes';

/* ── NIEZAPISANE ZMIANY ── */
LV.dirty=()=>{const m=isLive()&&LV.mods[cur];return !!(m&&m.dirty&&m.dirty());};
LV.leave=async go=>{
  if(LV.dirty()&&!await LV.ask('Masz niezapisane zmiany','<p>Jeśli teraz wyjdziesz, zmiany w tym formularzu przepadną.</p>','Wyjdź bez zapisywania','dan','Zostań')) return;
  const m=LV.mods[cur]; if(isLive()&&m&&m.discard) m.discard();
  go();
};
window.addEventListener('beforeunload',e=>{if(LV.dirty()){e.preventDefault();e.returnValue='';}});

/* ── SESJA WYGASŁA: okno logowania nad formularzem, który zostaje na ekranie ── */
LV.relogin=()=>{showLogin(true);loginErr('Sesja wygasła. Po zalogowaniu wrócisz do tego samego miejsca.');document.getElementById('lgEmail').value=A().email||'';document.getElementById('lgDemo').textContent='Wróć do formularza';document.getElementById('lgPass').focus();};
LV.back=a=>{ACCOUNTS.live=a;loginBox().classList.remove('on');renderNav();
  if(document.querySelector('#view [data-lv="relogin"]')) render(cur);          // widok zatrzymał się na błędzie sesji: wczytujemy go od nowa
  toast('Zalogowano ponownie. Możesz pracować dalej.');};
/* wylogowanie w innej karcie albo wygasła sesja: bez tego baza odpowiadałaby jak gościowi */
if(SB) SB.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&isLive()&&!LV.leaving) LV.relogin();});

/* ── KLIKNIĘCIA I POLA ── */
const lvDo=(name,el,ev)=>{
  if(!isLive()) return; const m=LV.mods[cur]; if(!m) return;
  if(name==='relogin') return LV.relogin();
  if(name==='recheck'||name==='retry') return LV.probe().then(()=>{LV.count();render(cur);});
  const fn=m.on&&m.on[name]; if(fn) fn(el,ev);
};
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b&&!b.disabled){e.preventDefault();lvDo(b.dataset.lv,b,e);}});
for(const t of ['input','change']) document.getElementById('view').addEventListener(t,e=>{const b=e.target.closest('[data-lvi]');
  if(b&&(t==='input')===(b.matches('input:not([type=checkbox]),textarea'))) lvDo(b.dataset.lvi,b,e);});

/* zdjęcie, którego nie da się wczytać, nie zostawia pustej ramki */
document.getElementById('view').addEventListener('error',e=>{if(e.target.matches&&e.target.matches('.lv-thumbs img')){const s=document.createElement('span');s.className='lv-noimg';s.textContent='Zdjęcie niedostępne';e.target.replaceWith(s);}},true);
/* Otwiera moduł od razu na wskazanym wpisie (np. ze zgłoszenia do obiektu). */
LV.goto=(mod,arg)=>{LV.mods[mod].arg=arg;render(mod);};
/* Moduł jeszcze niepodłączony: podgląd na danych przykładowych, bez udawanego zapisu. */
LV.sample=html=>`${LV.note('info','<b>Ten moduł nie jest jeszcze podłączony do bazy.</b> Poniżej podgląd na danych przykładowych. Niczego tu nie zapiszesz.')}<div class="lv-inert" inert>${html}</div>`;

/* ══ PULPIT ══ */
LV.mods.pulpit={
  html(){
    const a=A(), c=LV.counts, adm=has('admin'), cc=a.countries||[], v=n=>n==null?'—':n.toLocaleString('pl-PL');
    const sees=id=>visible().some(m=>m.id===id), kpi=[];
    if(sees('obiekty')) kpi.push([I.venue,adm?'Obiekty na mapie':'Twoje obiekty na mapie',c.venues]);
    if(sees('wydarzenia')) kpi.push([I.cal,'Nadchodzące wydarzenia',c.events]);
    if(sees('wpisy')) kpi.push([I.post,'Wpisy',DB.posts.length]);
    const todo=[];
    if(adm) todo.push([I.user,'osoby','Czy to ta osoba?',c.people,c.peopleOld?`<span class="tag dan">${LV.ico(I.warn,12)} ${c.peopleOld} ${pl(c.peopleOld,'zgłoszenie czeka','zgłoszenia czekają','zgłoszeń czeka')} dłużej niż 2 dni</span>`:'Konta, które mówią „to mój profil”.','']);
    if(adm||has('krajowy')) todo.push([I.venue,'obiekty','Zgłoszenia obiektów',c.subs,LV.ready===false?'Ruszą po aktualizacji bazy.':'Nowe obiekty i przejęcia wizytówek.','queue']);
    if(adm&&c.reviewers!=null) todo.push([I.post,'recenzenci','Recenzenci',c.reviewers,'Nowe blogi i kanały oraz konta, które mówią „to mój blog”.','']);
    if(adm) todo.push([I.users,'uzytkownicy','Wnioski o rolę',c.reqs,'Kto prosi o dostęp do panelu.','reqs']);
    if(sees('zgloszenia')) todo.push([I.flag,'zgloszenia','Uwagi do treści',c.reports,'Błędy i nieaktualne informacje zgłoszone przez czytelników.','']);
    return `${LV.head({crumb:'Pulpit',title:'Pulpit',sub:'Co dziś czeka na Ciebie w portalu.'})}
    ${scopeBar(`Zakres danych: <b>${adm?'cały portal':cc.length?'kraje: '+cc.map(x=>esc(LV.country(x))).join(', '):'Twoje obiekty i treści'}</b> · role: <b>${a.roles.map(r=>ROLE_LABEL[r]).join(', ')}</b>`)}
    ${LV.ready===false&&(adm||has('obiekt')||has('krajowy'))?LV.note('info','Część modułów ruszy po aktualizacji bazy. Reszta panelu działa.'):''}
    <div class="kpis">${kpi.map(([ic,l,n])=>`<div class="kpi"><div class="lbl">${sm(ic)} ${l}</div><div class="val num">${v(n)}</div></div>`).join('')}</div>
    ${todo.length?'':LV.note('info','Moduły Twojej roli nie są jeszcze podłączone do bazy.')}
    <div class="card" ${todo.length?'':'hidden'}><div class="card-h"><h2>Czeka na decyzję</h2></div><div class="qlist">${todo.map(([ic,m,t,n,d,k])=>`<div class="q"><div class="av">${LV.ico(ic,19)}</div>
      <div><h4>${t} ${n==null?'':n?`<span class="tag warn">${LV.ico(I.clock,12)} ${n}</span>`:`<span class="tag ok">${LV.ico(I.check,12)} nic nie czeka</span>`}</h4><div class="meta">${d}</div></div>
      <div class="qa"><button class="btn sm" type="button" data-lv="open" data-m="${m}" data-k="${k}">Otwórz</button></div></div>`).join('')}</div></div>`;
  },
  mount(){LV.count().then(()=>LV.paint('pulpit',this.html()));},
  on:{open:b=>LV.goto(b.dataset.m,b.dataset.k?{tab:b.dataset.k}:null)},
};
