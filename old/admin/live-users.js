/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: UŻYTKOWNICY I ROLE (tylko administrator główny)
   Konta, role, przydział krajów, zespoły obiektów, wnioski o rolę.
   Każda zmiana zapisuje się od razu i osobno; po niej konto jest czytane
   z bazy jeszcze raz, więc ekran pokazuje stan faktyczny, a nie zamiar.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={tab:'list',q:'',role:'',who:'',page:1,per:20,rst:'pending',u:null,seq:0};
const ROLES={
  admin:['Administrator','Pełny dostęp: wszystkie obiekty, treści, konta i role.'],
  obiekt:['Obiekt','Prowadzi wizytówki i wydarzenia obiektów, w których zespole jest.'],
  organizator:['Organizator turniejów','Prowadzi swoje turnieje.'],
  sedzia:['Sędzia','Wypełnia karty ocen.'],
  saunamistrz:['Saunamistrz','Ma profil publiczny i listę swoich występów.'],
  szkoleniowiec:['Szkoleniowiec','Prowadzi swoje szkolenia.'],
  bloger:['Bloger albo vloger','Recenzuje sauny na swoim blogu albo w filmach. Nadaje się sam po przyjęciu w dziale „Recenzenci”. Nie otwiera panelu.'],
};
/* odpowiedzi z pierwszej planszy po zalogowaniu (tabela onboarding, 0020); null = baza jeszcze ich nie zna */
const WHO={venue:'prowadzi obiekt',master:'prowadzi ceremonie',trainer:'szkoli',judge:'sędziuje',reviewer:'recenzuje',organizer:'organizuje turnieje',guest:'gość'};
let ASK=null; const probe=()=>ASK==null?LV.run(SB.from('onboarding').select('profile_id').limit(1)).then(()=>{ASK=true;},e=>{if(e.kind==='missing') ASK=false;}):null;
const answers=async ids=>{if(!ASK||!ids.length) return new Map();try{return new Map((await LV.run(SB.from('onboarding').select('profile_id,who,venue_name,venues(name)').in('profile_id',ids))).data.map(o=>[o.profile_id,o]));}catch(e){return new Map();}};
const said=o=>o?(o.who||[]).map(w=>WHO[w]&&(w==='venue'&&(o.venue_name||(o.venues||{}).name)?`${WHO[w]} (${(o.venues||{}).name||o.venue_name})`:WHO[w])).filter(Boolean).join(', '):'';
const RN=r=>(ROLES[r]||[r==='user'?'Użytkownik':r])[0];
const RST={pending:['warn',I.clock,'Czeka na decyzję'],active:['ok',I.check,'Przyznane'],rejected:['mute',I.x,'Odrzucone'],revoked:['mute',I.x,'Cofnięte']};
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${t}</span>`;
const UR='user_roles!user_roles_profile_id_fkey', name=p=>(p&&p.display_name)||'Konto bez nazwy';
const W=q=>LV.run(q,{write:true}), now=()=>new Date().toISOString();
const vname=v=>v?`${v.name}${v.city?', '+v.city:''}`:'';

/* ── LISTA KONT ── */
const tabs=()=>LV.tabs([['list','Konta'],['reqs','Wnioski o rolę',LV.counts.reqs]],M.tab);
const head=()=>`${LV.head({crumb:'Konto',title:'Użytkownicy i role',sub:'Kto ma dostęp do panelu i do czego.'})}${scopeBar('Rola <b>Administrator</b>: wszystkie konta w portalu.')}${tabs()}`;
const listHtml=()=>`${head()}<div class="card lv"><div class="tbar">${LV.search('Nazwa konta albo miasto…',M.q,'Szukaj konta')}
    <select data-lvi="role" aria-label="Rola">${LV.opts([...Object.keys(ROLES).map(r=>[r,RN(r)]),['krajowy','Administrator kraju']],M.role,'Każda rola')}</select>${ASK?`<select data-lvi="who" aria-label="Odpowiedź na planszy">${LV.opts(Object.entries(WHO),M.who,'Każda odpowiedź')}</select>`:''}<div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;
async function load(){
  const n=++M.seq;
  try{
    const k=M.role==='krajowy', f=k?',f:country_admins!country_admins_profile_id_fkey!inner(country_code)':M.role?`,f:${UR}!inner(role,status)`:'';
    let q=SB.from('profiles').select(`id,display_name,city,country,created_at,${UR}(role,status)${f}${M.who&&ASK?',onboarding!inner(who)':''}`,{count:'exact'});
    if(M.who&&ASK) q=q.contains('onboarding.who',[M.who]);
    if(M.role&&!k) q=q.eq('f.role',M.role).eq('f.status','active');
    const s=M.q.trim(); if(s){const a=LV.ascii(s);q=/^[0-9a-f-]{36}$/i.test(s)?q.eq('id',s):q.or(`display_name.ilike.${LV.like(s)},city.ilike.${LV.like(s)}${a?`,slug.ilike.${LV.like(a)}`:''}`);}
    const {data,count}=await LV.run(q.order('created_at',{ascending:false}).order('id').range((M.page-1)*M.per,M.page*M.per-1));
    const S=await answers(data.map(p=>p.id)); if(n!==M.seq) return;
    if(!data.length&&M.page>1){M.page=1;return load();}
    LV.put('#lvTotal',`${count} ${pl(count,'konto','konta','kont')}`);
    LV.put('#lvList',data.length?`<div class="twrap"><table class="lvt"><thead><tr><th>Konto</th><th>Role</th><th>Założone</th><th></th></tr></thead><tbody>${data.map(p=>{const r=p.user_roles.filter(x=>x.status==='active'&&x.role!=='user').map(x=>x.role);return `<tr>
      <td class="t"><button class="lv-name" type="button" data-lv="open" data-id="${p.id}"><span>${esc(name(p))}</span></button>${p.id===A().uid?' <span class="tag info">To Ty</span>':''}${p.city||p.country?`<div class="sub">${esc([p.city,p.country].filter(Boolean).join(', '))}</div>`:''}${said(S.get(p.id))?`<div class="sub">Na planszy: ${esc(said(S.get(p.id)))}</div>`:''}</td>
      <td data-h="Role"><span class="lv-tags">${r.length?r.map(x=>`<span class="tag ${x==='admin'?'info':'mute'}">${esc(RN(x))}</span>`).join(''):'<span class="lv-dim">bez dodatkowych ról</span>'}</span></td>
      <td data-h="Założone" class="lv-nw">${fmtDate(p.created_at)}</td>
      <td class="right"><button class="btn sm" type="button" data-lv="open" data-id="${p.id}" aria-label="Zarządzaj kontem ${esc(name(p))}">Zarządzaj</button></td></tr>`;}).join('')}</tbody></table></div>${LV.pages(count,M.page,M.per)}`
      :LV.empty('Nie ma takiego konta','Szukaj po nazwie, pod którą ta osoba występuje w portalu. Adresów e-mail lista nie zna.','<button class="btn" type="button" data-lv="clear">Wyczyść filtry</button>'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}

/* ── JEDNO KONTO ── */
async function fetchUser(id){
  const [p,c]=await Promise.all([
    LV.run(SB.from('profiles').select(`id,slug,display_name,city,country,created_at,${UR}(role,status,granted_at),venue_members!venue_members_profile_id_fkey(role,venue_id,venues(name,city,country_code))`).eq('id',id).maybeSingle()),
    LV.run(SB.from('country_admins').select('country_code').eq('profile_id',id)).then(r=>r.data.map(x=>x.country_code),e=>{if(e.kind==='missing') return null;throw e;}),
    LV.dict('countries'),LV.dict('venues')]);
  return p.data?{...p.data,countries:c,roles:p.data.user_roles.filter(r=>r.status==='active').map(r=>r.role)}:null;
}
async function open(id){
  const n=++M.seq; LV.paint('uzytkownicy',`<div class="card">${LV.wait('Wczytywanie konta…')}</div>`);
  try{const u=await fetchUser(id);if(n!==M.seq) return;if(!u) throw new LV.Err('denied','Tego konta już nie ma.');M.u={u,msg:'',busy:false};LV.paint('uzytkownicy',userHtml());window.scrollTo(0,0);}
  catch(e){if(n===M.seq) LV.paint('uzytkownicy',`${LV.head({back:'Konta',crumb:'Konto',title:'Konto'})}${LV.oops(e)}`);}
}
function userHtml(){
  const {u,msg,busy}=M.u, me=u.id===A().uid, d=busy?'disabled':'', cs=u.countries, free=(LV.got.countries||[]).filter(c=>cs&&!cs.includes(c.code)), mine=new Set(u.venue_members.map(v=>v.venue_id));
  return `${LV.head({back:'Konta',crumb:'Konto',title:name(u),tags:me?'<span class="tag info">To Twoje konto</span>':'',sub:`${esc([u.city,u.country].filter(Boolean).join(', '))}${u.city||u.country?'. ':''}Założone ${fmtDate(u.created_at)}.`})}
  <div id="uMsg">${msg}</div>
  <section class="card lv"><div class="card-h"><h2>Role</h2></div><div class="lv-list">${Object.entries(ROLES).map(([r,[t,h]])=>{const on=u.roles.includes(r);return `<div class="lv-li"><div><b>${t}</b> ${on?`<span class="tag ok">${LV.ico(I.check,12)} ma</span>`:''}<p>${h}</p></div>
      <button class="btn sm${on?' dan':''}" type="button" data-lv="${on?'revoke':'grant'}" data-r="${r}" ${d} aria-label="${on?'Odbierz':'Nadaj'} rolę ${t}">${on?'Odbierz':'Nadaj'}</button></div>`;}).join('')}</div></section>
  <section class="card lv"><div class="card-h"><h2>Administrator kraju</h2></div><div class="card-b">${cs==null?'<p class="lv-p">Przydział krajów ruszy po aktualizacji bazy.</p>':`<p class="lv-p">Edytuje obiekty i wydarzenia w przydzielonych krajach i rozstrzyga stamtąd zgłoszenia obiektów. Kont i ról nie widzi.</p>
      ${cs.length?`<div class="lv-chips">${cs.map(c=>`<span class="lv-chip">${LV.flag(c)} ${esc(LV.country(c))}<button type="button" data-lv="cDel" data-c="${c}" ${d} aria-label="Odbierz kraj ${esc(LV.country(c))}">${LV.ico(I.x,12)}</button></span>`).join('')}</div>`:''}
      <div class="lv-inl"><select id="uC" aria-label="Kraj do przydzielenia" ${d}>${LV.opts(free.map(c=>[c.code,c.name]),'','Wybierz kraj')}</select><button class="btn" type="button" data-lv="cAdd" ${d}>Przydziel kraj</button></div>`}</div></section>
  <section class="card lv"><div class="card-h"><h2>Zespoły obiektów</h2></div>
    ${u.venue_members.length?`<div class="lv-list">${u.venue_members.map(v=>`<div class="lv-li"><div>${LV.flag((v.venues||{}).country_code)} <b>${esc(vname(v.venues)||'Obiekt '+v.venue_id)}</b><p>${v.role==='admin'?'Osoba prowadząca: edytuje wizytówkę i zarządza zespołem.':'Redaktor: edytuje wizytówkę i wydarzenia.'}</p></div>
      <button class="btn sm dan" type="button" data-lv="vDel" data-id="${v.venue_id}" ${d}>Usuń z zespołu</button></div>`).join('')}</div>`:''}
    <div class="card-b">${u.venue_members.length?'':'<p class="lv-p">To konto nie należy do żadnego zespołu.</p>'}<div class="lv-inl"><select id="uV" aria-label="Obiekt" ${d}>${LV.opts((LV.got.venues||[]).filter(v=>!mine.has(v.id)).map(v=>[v.id,vname(v)]),'','Wybierz obiekt')}</select>
      <select id="uVr" aria-label="Uprawnienia w zespole" ${d}>${LV.opts([['editor','Redaktor'],['admin','Osoba prowadząca']],'editor')}</select><button class="btn" type="button" data-lv="vAdd" ${d}>Dodaj do zespołu</button></div></div></section>`;
}
/* Wykonuje jedną zmianę na koncie i czyta je z bazy od nowa. */
async function act(fn,ok){
  const x=M.u; if(x.busy) return; x.busy=true; x.msg=''; LV.paint('uzytkownicy',userHtml());
  let fail=null, note=ok; try{const r=await fn(x.u);if(typeof r==='string') note=r;}catch(e){fail=e;}
  try{const f=await fetchUser(x.u.id);if(f) x.u=f;}catch(e){fail=fail||new LV.Err(e.kind,'Zmiana zapisana, ale nie udało się odświeżyć konta. '+e.message);}
  x.busy=false; if(M.u!==x) return;
  if(fail) x.msg=LV.note('dan',esc(fail.message)); LV.paint('uzytkownicy',userHtml());
  if(fail&&fail.kind==='auth') return LV.relogin(); if(!fail) toast(note);
  if(x.u.id===A().uid) return refreshMe();
}
/* Zmieniłem własne konto: nawigacja i zakres muszą pokazać nowe uprawnienia. */
async function refreshMe(){
  try{const {data:{session}}=await SB.auth.getSession();const a=session&&await loadAccount(session);
    if(!a){await SB.auth.signOut();return location.reload();}
    const was=has('admin');ACCOUNTS.live=a;buildRoleList();renderNav();if(was&&!has('admin')){M.u=null;render('pulpit');}}catch(e){}
}
const grantRole=(id,r)=>W(SB.from('user_roles').upsert({profile_id:id,role:r,status:'active',granted_by:A().uid,granted_at:now()},{onConflict:'profile_id,role'}));
async function grant(r){
  const u=M.u.u;
  if(r==='admin'&&!await LV.ask('Nadać pełny dostęp administratora?',`<p><b>${esc(name(u))}</b> będzie zmieniać wszystkie obiekty, treści i konta, także Twoje.</p><p>Do opieki nad jednym krajem wystarczy przydział kraju.</p>`,'Nadaj rolę administratora')) return;
  act(async x=>{await grantRole(x.id,r);if(r==='obiekt'&&!x.venue_members.length) return 'Rola nadana. Dodaj jeszcze konto do zespołu obiektu.';},`Nadano rolę: ${RN(r)}.`);
}
async function revoke(r){
  const u=M.u.u, me=u.id===A().uid;
  if(r==='admin'){
    let n; try{n=(await LV.run(SB.from('user_roles').select('id',{count:'exact',head:true}).eq('role','admin').eq('status','active'))).count;}catch(e){M.u.msg=LV.note('dan',esc(e.message));return LV.put('#uMsg',M.u.msg);}
    if(n<2){M.u.msg=LV.note('dan',me?'To ostatnie konto administratora. Najpierw nadaj tę rolę komuś innemu, inaczej nikt nie zarządzałby portalem.':'To ostatnie konto administratora w portalu, więc tej roli nie można odebrać.');LV.put('#uMsg',M.u.msg);return window.scrollTo(0,0);}
  }
  const extra=r==='obiekt'&&u.venue_members.length?`<p>Konto zostanie w ${pl(u.venue_members.length,'zespole obiektu','zespołach obiektów','zespołach obiektów')} i nadal będzie mogło zmieniać wizytówkę. Żeby odebrać i to, usuń je z zespołu niżej.</p>`:'';
  if(!await LV.ask(`Odebrać rolę „${RN(r)}”?`,me&&r==='admin'?'<p>To Twoje konto. Od razu stracisz dostęp do kont, ról i wszystkich obiektów. Przywrócić go może tylko inny administrator.</p>':`<p><b>${esc(name(u))}</b> straci uprawnienia tej roli od razu.</p>${extra}`,'Odbierz rolę','dan')) return;
  act(async x=>{const {data}=await W(SB.from('user_roles').update({status:'revoked',granted_by:A().uid,granted_at:now()}).eq('profile_id',x.id).eq('role',r).eq('status','active').select('id'));
    if(!data.length){const f=await fetchUser(x.id);if(f&&f.roles.includes(r)) throw await LV.whyNone();return 'Ta rola była już odebrana.';}},`Odebrano rolę: ${RN(r)}.`);
}

/* ── WNIOSKI O ROLĘ ── */
const reqsHtml=()=>`${head()}<div class="card lv"><div class="tbar"><select data-lvi="rst" aria-label="Stan wniosków">${LV.opts([['pending','Czekają na decyzję'],['active','Przyznane'],['rejected','Odrzucone']],M.rst)}</select><div class="right" id="lvTotal" role="status"></div></div><div id="rMsg"></div><div id="lvList">${LV.wait()}</div></div>`;
const RSEL=`*,person:profiles!role_requests_profile_id_fkey(id,display_name,city,country),by:profiles!role_requests_decided_by_fkey(display_name),venues(id,name,city,country_code)`;
let R=[];
async function loadReqs(){
  const n=++M.seq;
  try{
    const {data,count}=await LV.run(SB.from('role_requests').select(RSEL,{count:'exact'}).eq('status',M.rst).order(M.rst==='pending'?'created_at':'decided_at',{ascending:M.rst==='pending'}).order('id').range((M.page-1)*M.per,M.page*M.per-1));
    if(n!==M.seq) return; if(!data.length&&M.page>1){M.page=1;return loadReqs();}
    R=data; LV.put('#lvTotal',`${count} ${pl(count,'wniosek','wnioski','wniosków')}`);
    LV.put('#lvList',data.length?`<div class="qlist">${data.map(r=>{const pr=[r.proposed_name,r.proposed_city,r.proposed_country_code&&LV.country(r.proposed_country_code)].filter(Boolean).join(', ');return `<div class="q"><div class="av">${esc(initials(name(r.person)))}</div><div>
        <h4><button class="lv-link" type="button" data-lv="open" data-id="${r.profile_id}">${esc(name(r.person))}</button> prosi o rolę: ${esc(RN(r.role))} ${r.role==='admin'?`<span class="tag dan">${LV.ico(I.warn,12)} pełny dostęp</span>`:''}</h4>
        <div class="meta">${LV.when(r.created_at)}${r.venues?` · obiekt: <b>${esc(vname(r.venues))}</b>`:''}${pr?` · nowy obiekt: <b>${esc(pr)}</b>`:''}${LV.url(r.proposed_website)?` · <a class="lv-a" href="${LV.url(r.proposed_website)}" target="_blank" rel="noopener nofollow">${esc(LV.host(r.proposed_website))}</a>`:''}</div>
        ${r.message?`<p class="lv-quote">${esc(r.message)}</p>`:''}${r.contact_email||r.contact_phone?`<div class="meta">Kontakt: ${esc([r.contact_email,r.contact_phone].filter(Boolean).join(', '))}</div>`:''}
        ${M.rst==='pending'?'':`<div class="lv-tags">${tag(RST[r.status])}<span class="lv-dim">${LV.when(r.decided_at)}${r.by?', '+esc(name(r.by)):''}</span></div>`}</div>
        ${M.rst==='pending'?`<div class="qa"><button class="btn sm pri lv-lock" type="button" data-lv="rOk" data-id="${r.id}">Przyznaj</button><button class="btn sm lv-lock" type="button" data-lv="rNo" data-id="${r.id}">Odrzuć</button></div>`:'<div></div>'}</div>`;}).join('')}</div>${LV.pages(count,M.page,M.per)}`
      :LV.empty(M.rst==='pending'?'Nic nie czeka':'Brak wniosków',M.rst==='pending'?'Nowe wnioski o rolę pojawią się tutaj.':'Nie ma wniosków w tym stanie.'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}
/* status zmienia się tylko z „czeka”: dwie decyzje naraz nie przejdą */
const closeReq=(id,status)=>W(SB.from('role_requests').update({status,decided_by:A().uid,decided_at:now()}).eq('id',id).eq('status','pending').select('id')).then(r=>r.data.length>0);
const reqState=async id=>{const {data}=await LV.run(SB.from('role_requests').select('status').eq('id',id).maybeSingle());return data?data.status:null;};
async function reqRun(fn,ok){
  LV.busy(true); LV.put('#rMsg',''); let m='';
  try{await fn();toast(ok);}catch(e){m=LV.note(e.kind==='conflict'?'warn':'dan',esc(e.message));if(e.kind==='auth') LV.relogin();}
  LV.count(); await loadReqs(); LV.put('#rMsg',m); LV.busy(false);
}
async function reject(id){
  const r=R.find(x=>x.id===+id); if(!r||!await LV.ask('Odrzucić wniosek?',`<p><b>${esc(name(r.person))}</b> nie dostanie roli „${esc(RN(r.role))}”. ${r.role==='organizator'?'Autor dostanie wiadomość i będzie mógł opisać wydarzenie jeszcze raz.':'Portal nie wysyła o tym wiadomości.'}</p>`,'Odrzuć wniosek')) return;
  reqRun(async()=>{if(!await closeReq(r.id,'rejected')){if(await reqState(r.id)==='pending') throw await LV.whyNone();throw new LV.Err('conflict','Ten wniosek ktoś już rozstrzygnął. Lista jest odświeżona.');}},'Wniosek odrzucony.');
}
async function approve(id){
  const r=R.find(x=>x.id===+id); if(!r) return; const team=r.role==='obiekt'&&r.venue_id; let teamRole='editor', n=0;
  if(team){try{n=(await LV.run(SB.from('venue_members').select('profile_id',{count:'exact',head:true}).eq('venue_id',r.venue_id))).count;}catch(e){return LV.put('#rMsg',LV.note('dan',esc(e.message)));}}
  const {r:a,v}=await LV.modal({title:'Przyznać rolę?',html:`<p><b>${esc(name(r.person))}</b> dostanie rolę „${esc(RN(r.role))}”.</p>${r.role==='admin'?LV.note('dan','To pełny dostęp do wszystkich obiektów, treści i kont. Przyznaj go tylko osobie, którą znasz.'):''}
    ${team?`<p>Konto dołączy do zespołu obiektu <b>${esc(vname(r.venues))}</b>. ${n?`Zespół ma już ${n} ${pl(n,'osobę','osoby','osób')}.`:'Ten obiekt nie ma jeszcze zespołu.'}</p><div class="f"><label for="mdR">Uprawnienia w zespole</label><select id="mdR" name="team">${LV.opts([['admin','Osoba prowadząca'],['editor','Redaktor']],n?'editor':'admin')}</select></div>`
      :r.role==='obiekt'?'<p>Wniosek nie wskazuje obiektu z bazy. Po przyznaniu roli dodaj konto do zespołu obiektu.</p>':''}`,actions:[['','Anuluj'],['yes','Przyznaj','pri']]});
  if(a!=='yes') return; if(team) teamRole=v.team;
  reqRun(async()=>{
    if(await reqState(r.id)!=='pending') throw new LV.Err('conflict','Ten wniosek ktoś już rozstrzygnął. Lista jest odświeżona.');
    // najpierw uprawnienia, na końcu zamknięcie wniosku: przerwane w połowie da się po prostu powtórzyć
    const old=(await LV.run(SB.from('user_roles').select('status').eq('profile_id',r.profile_id).eq('role',r.role).maybeSingle())).data;
    let joined=false;
    if(!old||old.status!=='active') await grantRole(r.profile_id,r.role);
    if(team) joined=(await W(SB.from('venue_members').upsert({venue_id:r.venue_id,profile_id:r.profile_id,role:teamRole},{onConflict:'venue_id,profile_id',ignoreDuplicates:true}).select('venue_id'))).data.length>0;
    if(await closeReq(r.id,'active')) return;
    const st=await reqState(r.id); if(st==='active') return; if(st==='pending') throw await LV.whyNone();
    if(joined) await W(SB.from('venue_members').delete().eq('venue_id',r.venue_id).eq('profile_id',r.profile_id));
    if(!old||old.status!=='active') await W(SB.from('user_roles').update({status:old?old.status:'revoked'}).eq('profile_id',r.profile_id).eq('role',r.role));
    throw new LV.Err('conflict','Inny administrator w tej samej chwili odrzucił ten wniosek, więc rola nie została przyznana.');
  },`Przyznano rolę: ${RN(r.role)}.`);
}

/* ── MODUŁ ── */
const show=()=>{M.u=null;LV.paint('uzytkownicy',M.tab==='reqs'?reqsHtml():listHtml());return M.tab==='reqs'?loadReqs():load();};
LV.mods.uzytkownicy={
  html:()=>LV.wait(),
  async mount(){const a=this.arg;this.arg=null;await Promise.allSettled([LV.dict('countries'),probe()]);if(a&&a.tab){M.tab=a.tab;M.rst='pending';M.page=1;}return show();},
  on:{
    back:show, tab:b=>{if(M.tab===b.dataset.k) return;M.tab=b.dataset.k;M.page=1;show();},
    q:e=>{M.q=e.value;M.page=1;LV.later(load);}, role:e=>{M.role=e.value;M.page=1;load();}, who:e=>{M.who=e.value;M.page=1;load();}, rst:e=>{M.rst=e.value;M.page=1;loadReqs();},
    page:b=>{M.page=+b.dataset.n;(M.tab==='reqs'?loadReqs():load()).then(()=>window.scrollTo(0,0));},
    clear:()=>{M.q=M.role=M.who='';M.page=1;show();}, open:b=>open(b.dataset.id),
    grant:b=>grant(b.dataset.r), revoke:b=>revoke(b.dataset.r),
    cAdd:()=>{const c=document.getElementById('uC').value;if(!c) return document.getElementById('uC').focus();act(u=>W(SB.from('country_admins').insert({profile_id:u.id,country_code:c})).then(()=>{},e=>{if(e.kind!=='dup') throw e;}),`Przydzielono kraj: ${LV.country(c)}.`);},
    cDel:async b=>{const c=b.dataset.c;if(!await LV.ask('Odebrać kraj?',`<p><b>${esc(name(M.u.u))}</b> nie będzie już opiekować się krajem: ${esc(LV.country(c))}.</p>`,'Odbierz kraj','dan')) return;act(u=>W(SB.from('country_admins').delete().eq('profile_id',u.id).eq('country_code',c)),`Odebrano kraj: ${LV.country(c)}.`);},
    vAdd:()=>{const v=+document.getElementById('uV').value,r=document.getElementById('uVr').value;if(!v) return document.getElementById('uV').focus();
      act(async u=>{await W(SB.from('venue_members').insert({venue_id:v,profile_id:u.id,role:r})).catch(e=>{if(e.kind!=='dup') throw e;});if(!u.roles.includes('obiekt')&&!u.roles.includes('admin')){await grantRole(u.id,'obiekt');return 'Dodano do zespołu i nadano rolę „Obiekt”.';}},'Dodano do zespołu.');},
    vDel:async b=>{const v=M.u.u.venue_members.find(x=>x.venue_id===+b.dataset.id);if(!await LV.ask('Usunąć z zespołu?',`<p><b>${esc(name(M.u.u))}</b> nie będzie już zmieniać wizytówki: ${esc(vname(v.venues))}.</p>`,'Usuń z zespołu','dan')) return;
      act(u=>W(SB.from('venue_members').delete().eq('venue_id',v.venue_id).eq('profile_id',u.id)),'Usunięto z zespołu.');},
    rOk:b=>approve(b.dataset.id), rNo:b=>reject(b.dataset.id),
  },
};
})();
