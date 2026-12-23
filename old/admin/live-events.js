/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: WYDARZENIA
   Lista, dodawanie, edycja, usuwanie. Zapis z warunkiem „updated_at jak przy
   otwarciu”: sama zmiana składu saunamistrzów też najpierw odświeża wydarzenie,
   więc dwie osoby nie nadpiszą sobie pracy bez ostrzeżenia.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={q:'',when:'next',type:'',st:'',page:1,per:20,ed:null,seq:0};
const TYPE={ceremonia:'Ceremonia','noc-aufguss':'Noc aufguss',turniej:'Turniej',szkolenie:'Szkolenie'};
const SCOPE={lokalne:'Lokalne',krajowe:'Krajowe',miedzynarodowe:'Międzynarodowe'};
const ST={published:['ok',I.check,'Opublikowane'],draft:['warn',I.clock,'Szkic'],review:['info',I.clock,'Do przeglądu'],hidden:['mute',I.x,'Ukryte']};
const ROLES=['prowadzący','gość','rezydent','zawodnik','sędzia'];
const LBL={title:'Tytuł',type:'Rodzaj',scope:'Zasięg',starts_on:'Początek',ends_on:'Koniec',venue_id:'Obiekt',description:'Opis',source_locale:'Język opisu',status:'Status',masters:'Saunamistrzowie'};
const COLS=['title','type','scope','starts_on','ends_on','venue_id','description','source_locale','status'];
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${t}</span>`;
const days=(a,b)=>b&&b!==a?`${fdate(a)} – ${fdate(b)}`:fdate(a);
const labels=k=>k.map(x=>LBL[x]).join(', ');
const venueName=id=>{const v=(LV.got.venues||[]).find(x=>x.id===+id);return v?`${v.name}${v.city?', '+v.city:''}`:'';};

/* ── LISTA ── */
const scopeTxt=()=>has('admin')?'Rola <b>Administrator</b>: wydarzenia wszystkich obiektów.':has('krajowy')?`Rola <b>Administrator kraju</b>: ${(A().countries||[]).map(c=>esc(LV.country(c))).join(', ')}.`:'Widzisz wydarzenia obiektów, w których zespole jesteś.';
const listHtml=()=>`${LV.head({crumb:'Zarządzanie',title:'Wydarzenia',sub:'Ceremonie, noce aufguss, turnieje i szkolenia w kalendarzu portalu.',acts:`<button class="btn pri" type="button" data-lv="add">${I.plus} Dodaj wydarzenie</button>`})}
  ${scopeBar(scopeTxt())}
  <div class="card lv"><div class="tbar">${LV.search('Tytuł wydarzenia…',M.q,'Szukaj wydarzenia')}
    <select data-lvi="when" aria-label="Termin">${LV.opts([['next','Nadchodzące'],['past','Minione'],['all','Wszystkie terminy']],M.when)}</select>
    <select data-lvi="type" aria-label="Rodzaj">${LV.opts(Object.entries(TYPE),M.type,'Każdy rodzaj')}</select>
    <select data-lvi="st" aria-label="Status">${LV.opts(Object.entries(ST).map(([k,v])=>[k,v[2]]),M.st,'Każdy status')}</select>
    <div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;
async function load(){
  const n=++M.seq;
  try{
    const ids=await LV.scope(), today=LV.today();
    if(ids&&!ids.length){LV.put('#lvList',LV.empty('Nie masz jeszcze przypisanego obiektu','Wydarzenia dodaje się do obiektu. Gdy dołączysz do zespołu obiektu, zobaczysz je tutaj.'));return;}
    let q=SB.from('events').select('id,title,type,scope,starts_on,ends_on,status,venue_id,venues(name,city,country_code),event_masters(saunamasters(name))',{count:'exact'});
    if(ids) q=q.in('venue_id',ids);
    if(M.when==='next') q=q.or(`starts_on.gte.${today},ends_on.gte.${today}`); else if(M.when==='past') q=q.lt('starts_on',today).or(`ends_on.is.null,ends_on.lt.${today}`);
    if(M.type) q=q.eq('type',M.type); if(M.st) q=q.eq('status',M.st);
    if(M.q.trim()) q=q.ilike('title','%'+M.q.trim().replace(/[%_*\\]/g,'_')+'%');
    const {data,count}=await LV.run(q.order('starts_on',{ascending:M.when==='next'}).order('id').range((M.page-1)*M.per,M.page*M.per-1));
    if(n!==M.seq) return;
    if(!data.length&&M.page>1){M.page=1;return load();}
    LV.put('#lvTotal',`${count} ${pl(count,'wydarzenie','wydarzenia','wydarzeń')}`);
    const f=M.q||M.type||M.st||M.when!=='next';
    LV.put('#lvList',data.length?`<div class="twrap"><table class="lvt"><thead><tr><th>Wydarzenie</th><th>Termin</th><th>Obiekt</th><th>Rodzaj</th><th>Status</th><th></th></tr></thead><tbody>${data.map(e=>{const m=e.event_masters.map(x=>x.saunamasters&&x.saunamasters.name).filter(Boolean);return `<tr>
      <td class="t"><button class="lv-name" type="button" data-lv="edit" data-id="${e.id}"><span>${esc(e.title)}</span></button>${m.length?`<div class="sub">${esc(m.slice(0,3).join(', '))}${m.length>3?` i ${m.length-3} ${pl(m.length-3,'inny','innych','innych')}`:''}</div>`:''}</td>
      <td data-h="Termin" class="lv-nw">${days(e.starts_on,e.ends_on)}</td>
      <td data-h="Obiekt">${e.venues?`${LV.flag(e.venues.country_code)} ${esc(e.venues.name)}`:'<span class="lv-dim">bez obiektu</span>'}</td>
      <td data-h="Rodzaj">${TYPE[e.type]||esc(e.type)}<div class="sub">${SCOPE[e.scope]||''}</div></td>
      <td data-h="Status">${tag(ST[e.status]||ST.draft)}</td>
      <td class="right"><button class="btn sm" type="button" data-lv="edit" data-id="${e.id}" aria-label="Edytuj ${esc(e.title)}">Edytuj</button></td></tr>`;}).join('')}</tbody></table></div>${LV.pages(count,M.page,M.per)}`
      :f?LV.empty('Brak wyników','Żadne wydarzenie nie pasuje do filtrów.','<button class="btn" type="button" data-lv="clear">Wyczyść filtry</button>')
      :LV.empty('Brak nadchodzących wydarzeń','Dodaj pierwsze, żeby pojawiło się w kalendarzu.',`<button class="btn pri" type="button" data-lv="add">${I.plus} Dodaj wydarzenie</button>`));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}

/* ── FORMULARZ ── */
async function fetchEvent(id){
  const {data:r}=await LV.run(SB.from('events').select(`id,slug,updated_at,${COLS.join(',')},event_masters(saunamaster_id,role)`).eq('id',id).maybeSingle());
  return r?{id:r.id,at:r.updated_at,v:{...Object.fromEntries(COLS.map(k=>[k,r[k]])),masters:r.event_masters.map(m=>({id:m.saunamaster_id,role:m.role}))}}:null;
}
const txt=x=>{const s=String(x==null?'':x).trim();return s===''?null:s;};
const clean=v=>({...Object.fromEntries(COLS.map(k=>[k,k==='venue_id'?(v[k]?+v[k]:null):txt(v[k])])),masters:v.masters.filter(m=>m.id).map(m=>({id:+m.id,role:txt(m.role)})).sort((a,b)=>a.id-b.id)});
const diff=(a,b)=>{const x=clean(a),y=clean(b);return [...COLS,'masters'].filter(k=>!LV.same(x[k],y[k]));};
const blank=()=>({title:'',type:'ceremonia',scope:'lokalne',starts_on:'',ends_on:'',venue_id:null,description:'',source_locale:'pl',status:'draft',masters:[]});
async function open(id){
  const n=++M.seq; LV.paint('wydarzenia',`<div class="card">${LV.wait('Wczytywanie…')}</div>`);
  try{
    const [e,ids]=await Promise.all([id?fetchEvent(id):null,LV.scope(),LV.dict('venues'),LV.dict('masters'),LV.dict('countries'),LV.dict('locales')]);
    if(n!==M.seq) return;
    if(id&&!e) throw new LV.Err('denied','Nie ma takiego wydarzenia albo nie masz do niego dostępu.');
    const v=e?e.v:blank(); if(!e&&ids&&ids.length===1) v.venue_id=ids[0];
    M.ed={id:e?e.id:null,at:e?e.at:null,orig:v,cur:LV.clone(v),ids,errs:{},msg:'',busy:false,ro:!!(e&&ids&&!ids.includes(v.venue_id)),tried:null};
    if(LV.paint('wydarzenia',editHtml())){window.scrollTo(0,0);bar();}
  }catch(e){if(n===M.seq) LV.paint('wydarzenia',`${LV.head({back:'Wydarzenia',crumb:'Edycja',title:'Wydarzenie'})}${LV.oops(e)}`);}
}
const F=(k,ctl,o={})=>`<div class="f${o.full?' full':''}" data-e="${k}"><label for="ev-${k}">${LBL[k]}${o.req?' <span class="req">*</span>':''}</label>${ctl}<div class="help">${o.h||''}</div></div>`;
function venueSel(){
  const ed=M.ed,cur=ed.cur.venue_id, L=(LV.got.venues||[]).filter(v=>!ed.ids||ed.ids.includes(v.id)||v.id===+cur), g={};
  for(const v of L) (g[LV.country(v.country_code)]=g[LV.country(v.country_code)]||[]).push([v.id,`${v.name}${v.city?', '+v.city:''}${v.status==='published'?'':' (nieopublikowany)'}`]);
  const ks=Object.keys(g).sort((a,b)=>a.localeCompare(b,'pl'));
  return `<select id="ev-venue_id" data-lvi="set" data-k="venue_id">${LV.opts([],'',has('admin')?'Bez obiektu (np. festiwal w plenerze)':cur?null:'Wybierz obiekt')}${ks.map(k=>ks.length>1?`<optgroup label="${esc(k)}">${LV.opts(g[k],cur)}</optgroup>`:LV.opts(g[k],cur)).join('')}</select>`;
}
const mastersHtml=()=>{const ed=M.ed,all=LV.got.masters||[],used=new Set(ed.cur.masters.map(m=>+m.id));
  return `${ed.cur.masters.map((m,i)=>`<div class="lv-row mst" data-e="masters.${i}"><select class="w" data-lvi="mId" data-i="${i}" aria-label="Saunamistrz">${LV.opts(all.filter(x=>x.id===+m.id||!used.has(x.id)).map(x=>[x.id,x.name]),m.id,m.id?null:'Wybierz saunamistrza')}</select>
    <select data-lvi="mRole" data-i="${i}" aria-label="Rola">${LV.opts((ROLES.includes(m.role)||!m.role?ROLES:[...ROLES,m.role]).map(r=>[r,r]),m.role,'bez roli')}</select>
    <button class="icon-btn lv-del" type="button" data-lv="mDel" data-i="${i}" aria-label="Usuń z wydarzenia" title="Usuń z wydarzenia">${LV.ico(I.x,14)}</button></div>`).join('')||'<p class="lv-p">Nikt jeszcze nie jest przypisany.</p>'}
    <div class="lv-add"><button class="btn sm" type="button" data-lv="mAdd">${I.plus} Dodaj saunamistrza</button></div>`;};
function editHtml(){
  const ed=M.ed,v=ed.cur,pub=ed.orig.status==='published', t=(k,l)=>`<select id="ev-${k}" data-lvi="set" data-k="${k}">${LV.opts(l,v[k])}</select>`;
  return `${LV.head({back:'Wydarzenia',crumb:ed.id?'Edycja':'Nowe',title:ed.id?ed.orig.title:'Nowe wydarzenie',tags:ed.id?tag(ST[ed.orig.status]||ST.draft):'',
      acts:ed.id&&!ed.ro?`<button class="btn dan lv-lock" type="button" data-lv="del">Usuń</button>`:''})}
    ${ed.ro?LV.note('info','To wydarzenie należy do innego obiektu. Możesz je obejrzeć, ale nie zmienisz.'):scopeBar(esc(LV_PORTAL_NOTE))}
    <form id="evForm" novalidate ${ed.ro?'inert':''}><section class="card lv"><div class="card-b"><div class="fgrid">
      ${F('title',`<input id="ev-title" data-lvi="set" data-k="title" value="${esc(v.title)}" maxlength="200" autocomplete="off">`,{full:1,req:1})}
      ${F('type',t('type',Object.entries(TYPE)))}${F('scope',t('scope',Object.entries(SCOPE)))}
      ${F('starts_on',`<input id="ev-starts_on" type="date" data-lvi="set" data-k="starts_on" value="${esc(v.starts_on)}">`,{req:1})}
      ${F('ends_on',`<input id="ev-ends_on" type="date" data-lvi="set" data-k="ends_on" value="${esc(v.ends_on)}">`,{h:'Tylko gdy trwa dłużej niż jeden dzień.'})}
      ${F('venue_id',venueSel(),{req:!has('admin')})}
      ${F('source_locale',t('source_locale',LV.got.locales||[['pl','polski']]),{h:'Z tego języka powstają tłumaczenia.'})}
      ${F('description',`<textarea id="ev-description" data-lvi="set" data-k="description" rows="7">${esc(v.description)}</textarea>`,{full:1})}
    </div></div></section>
    <section class="card lv"><div class="card-h"><h2>Saunamistrzowie</h2></div><div class="card-b" id="evM">${mastersHtml()}</div></section></form>
    ${ed.ro?'':'<div class="lv-save" id="lvBar"></div>'}`;
}
function bar(){
  const ed=M.ed,b=document.getElementById('lvBar'); if(!ed||!b) return; const ch=diff(ed.orig,ed.cur),pub=ed.orig.status==='published',d=ed.busy||(ed.id&&!ch.length)?'disabled':'';
  document.getElementById('evForm').inert=!!ed.busy;
  b.classList.add('on');
  b.innerHTML=`${ed.msg||''}<div class="lv-save-r"><span class="s" role="status">${ed.busy?'Zapisywanie…':!ed.id?'Nowe wydarzenie, jeszcze niezapisane.':ch.length?`Niezapisane zmiany: <b>${esc(labels(ch))}</b>`:'Wszystko zapisane.'}</span>
    ${pub?`<button class="btn" type="button" data-lv="save" data-st="draft" ${ed.busy?'disabled':''}>Cofnij do szkicu</button><button class="btn pri" type="button" data-lv="save" data-st="published" ${d}>Zapisz zmiany</button>`
      :`<button class="btn" type="button" data-lv="save" data-st="${esc(ed.id?ed.orig.status:'draft')}" ${d}>${ed.id&&ed.orig.status!=='draft'?'Zapisz':'Zapisz szkic'}</button><button class="btn pri" type="button" data-lv="save" data-st="published" ${ed.busy?'disabled':''}>Opublikuj</button>`}</div>`;
}
function paintErrs(){
  document.querySelectorAll('#evForm .errmsg').forEach(e=>e.remove());
  document.querySelectorAll('#evForm [data-e]').forEach(w=>{const m=M.ed.errs[w.dataset.e];w.classList.toggle('err',!!m);w.querySelectorAll('input,textarea,select').forEach(i=>m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid'));
    if(m) w.insertAdjacentHTML('beforeend',`<div class="errmsg">${LV.ico(I.warn,13)} ${esc(m)}</div>`);});
}
const repaint=()=>{const y=window.scrollY;LV.paint('wydarzenia',editHtml());window.scrollTo(0,y);paintErrs();bar();};
function check(ed){
  const v=clean(ed.cur),e={};
  if(!v.title||v.title.length<3) e.title='Wpisz tytuł (co najmniej 3 znaki).';
  if(!v.starts_on) e.starts_on='Podaj datę.';
  else if(v.ends_on&&v.ends_on<v.starts_on) e.ends_on='Koniec nie może być wcześniejszy niż początek.';
  if(!v.venue_id&&!has('admin')) e.venue_id='Wybierz obiekt.';
  ed.cur.masters.forEach((m,i)=>{if(!m.id) e['masters.'+i]='Wybierz osobę albo usuń ten wiersz.';});
  return e;
}
async function save(st){
  const ed=M.ed; if(ed.busy) return;
  ed.errs=check(ed); ed.msg=''; paintErrs();
  if(Object.keys(ed.errs).length){ed.msg=LV.note('dan','Uzupełnij pola zaznaczone na czerwono. Nic jeszcze nie zapisaliśmy.');bar();
    const w=document.querySelector('#evForm .err'); if(w){w.scrollIntoView({block:'center'});w.querySelector('input,select,textarea').focus({preventScroll:true});} return;}
  const was=ed.cur.status; ed.cur.status=st; ed.busy=true; bar();
  try{await write(ed);}
  catch(e){ed.cur.status=was;ed.msg=LV.note('dan',esc(e.message));if(e.kind==='auth') LV.relogin();}
  ed.busy=false; if(M.ed===ed) bar();
}
async function write(ed,round=0){
  const W=q=>LV.run(q,{write:true}), n=clean(ed.cur), row=Object.fromEntries(COLS.map(k=>[k,n[k]]));
  if(!ed.id&&ed.tried){                                      // poprzednia próba urwała się: może jednak zapisała wydarzenie
    const {data}=await LV.run(SB.from('events').select('id').eq('slug',ed.tried).eq('created_by',A().uid).maybeSingle());
    if(data){const f=await fetchEvent(data.id);ed.id=f.id;ed.at=f.at;ed.orig=f.v;}
  }
  const o=clean(ed.orig);
  if(!ed.id){
    const base=(LV.ascii(n.title).slice(0,60).replace(/-+$/,'')||'wydarzenie')+'-'+n.starts_on; let r;
    for(let i=1;i<=9&&!r;i++){const slug=i===1?base:`${base}-${i}`;ed.tried=slug;
      try{r=(await W(SB.from('events').insert({...row,slug,created_by:A().uid}).select('id,updated_at').single())).data;}
      catch(e){if(e.kind!=='offline') ed.tried=null;if(e.kind!=='dup'||i===9) throw e;}}
    ed.id=r.id; ed.at=r.updated_at; ed.tried=null; ed.orig={...LV.clone(ed.cur),masters:[]}; o.masters=[];
  }else{
    const ch=diff(ed.orig,ed.cur); if(!ch.length) return done(ed,'Nie było nic do zapisania.');
    const put={}; for(const k of ch) if(k!=='masters') put[k]=n[k]; if(!Object.keys(put).length) put.title=o.title;
    const {data}=await W(SB.from('events').update(put).eq('id',ed.id).eq('updated_at',ed.at).select('updated_at'));
    if(!data.length) return clash(ed,round);
    ed.at=data[0].updated_at; ed.orig={...LV.clone(ed.cur),masters:ed.orig.masters};
  }
  try{
    const gone=o.masters.filter(m=>!n.masters.some(x=>x.id===m.id)).map(m=>m.id), put=n.masters.filter(m=>!o.masters.some(x=>LV.same(x,m)));
    if(gone.length) await W(SB.from('event_masters').delete().eq('event_id',ed.id).in('saunamaster_id',gone));
    if(put.length) await W(SB.from('event_masters').upsert(put.map(m=>({event_id:ed.id,saunamaster_id:m.id,role:m.role})),{onConflict:'event_id,saunamaster_id'}));
  }catch(e){
    try{const f=await fetchEvent(ed.id);if(f){ed.at=f.at;ed.orig=f.v;}}catch(_){}
    if(M.ed===ed) repaint();
    throw new LV.Err(e.kind,`Wydarzenie zapisane, ale lista saunamistrzów nie. ${e.message}`,e.raw);
  }
  return done(ed,n.status==='published'?(o.status==='published'?'Zmiany zapisane.':'Wydarzenie opublikowane.'):'Szkic zapisany.');
}
async function done(ed,msg){
  LV.count(); const f=await fetchEvent(ed.id).catch(()=>null);
  if(f){ed.at=f.at;ed.orig=f.v;ed.cur=LV.clone(f.v);} else ed.orig=LV.clone(ed.cur);
  ed.errs={}; ed.busy=false; if(M.ed===ed) repaint(); toast(msg);
}
async function clash(ed,round){
  const f=await fetchEvent(ed.id);
  if(!f) throw new LV.Err('denied','Tego wydarzenia już nie ma: ktoś je w międzyczasie usunął.');
  if(f.at===ed.at) throw await LV.whyNone();
  const mine=diff(ed.orig,ed.cur), foreign=diff(ed.orig,f.v).filter(k=>!mine.includes(k)||diff(f.v,ed.cur).includes(k)), both=foreign.filter(k=>mine.includes(k));
  if(!foreign.length&&round<2){join(ed,f,mine);return write(ed,round+1);}
  ed.fresh=f; const want=ed.cur.status; ed.want=want; ed.cur.status=ed.orig.status;
  ed.msg=LV.note('warn',`<b>Ktoś zmienił to wydarzenie, odkąd je otworzyłeś</b> (${LV.when(f.at)}). Zmienione: ${esc(labels(foreign))}.${both.length?` Te same pola zmieniłeś też Ty: <b>${esc(labels(both))}</b>.`:''} Nic nie zostało nadpisane.
    <div class="lv-add"><button class="btn sm pri" type="button" data-lv="keep">${both.length?'Zapisz moją wersję tych pól':'Dołącz moje zmiany i zapisz'}</button><button class="btn sm" type="button" data-lv="take">Porzuć moje i wczytaj aktualne</button></div>`);
}
const join=(ed,f,mine)=>{const v=LV.clone(f.v);for(const k of mine) v[k]=LV.clone(ed.cur[k]);ed.cur=v;ed.orig=f.v;ed.at=f.at;};
async function remove(){
  const ed=M.ed,pub=ed.orig.status==='published',n=ed.orig.masters.length;
  const {r}=await LV.modal({title:'Usunąć wydarzenie?',html:`<p><b>${esc(ed.orig.title)}</b>, ${days(ed.orig.starts_on,ed.orig.ends_on)}</p><p>Usunięcia nie da się cofnąć. Znikną też tłumaczenia, zgłoszone uwagi${n?` i ${n} ${pl(n,'przypisanie saunamistrza','przypisania saunamistrzów','przypisań saunamistrzów')}`:''}.</p>${pub?'<p>Jeśli chcesz tylko schować je przed gośćmi, cofnij je do szkicu.</p>':''}`,
    actions:[['','Anuluj'],...(pub?[['draft','Cofnij do szkicu']]:[]),['yes','Usuń na stałe','dan']]});
  if(r==='draft') return save('draft'); if(r!=='yes') return;
  ed.busy=true; ed.msg=''; bar();
  try{
    const {data}=await LV.run(SB.from('events').delete().eq('id',ed.id).eq('updated_at',ed.at).select('id'),{write:true});
    if(!data.length){const f=await fetchEvent(ed.id); if(f&&f.at===ed.at) throw await LV.whyNone();
      if(f) throw new LV.Err('conflict','Ktoś w międzyczasie zmienił to wydarzenie, więc go nie usunęliśmy. Otwórz je ponownie i sprawdź, co się zmieniło.');}
    M.ed=null; LV.count(); show(); toast('Wydarzenie usunięte.');
  }catch(e){ed.busy=false;ed.msg=LV.note('dan',esc(e.message));if(M.ed===ed) bar();if(e.kind==='auth') LV.relogin();}
}

/* ── MODUŁ ── */
const show=()=>{LV.paint('wydarzenia',listHtml());return load();};
const flt=k=>e=>{M[k]=e.value;M.page=1;load();};
LV.mods.wydarzenia={
  html:()=>LV.wait(),
  async mount(){const arg=this.arg;this.arg=null;M.ed=null;await Promise.allSettled([LV.dict('countries'),LV.dict('venues')]);return arg&&arg.id?open(arg.id):show();},
  dirty:()=>!!(M.ed&&!M.ed.busy&&!M.ed.ro&&diff(M.ed.orig,M.ed.cur).length),
  discard(){M.ed=null;},
  on:{
    back:()=>LV.leave(show), add:()=>open(null), edit:b=>open(b.dataset.id),
    q:e=>{M.q=e.value;M.page=1;LV.later(load);}, when:flt('when'), type:flt('type'), st:flt('st'),
    page:b=>{M.page=+b.dataset.n;load().then(()=>window.scrollTo(0,0));},
    clear:()=>{M.q=M.type=M.st='';M.when='next';M.page=1;show();},
    set:e=>{M.ed.cur[e.dataset.k]=e.value;bar();},
    mAdd:()=>{M.ed.cur.masters.push({id:null,role:'prowadzący'});LV.put('#evM',mastersHtml());bar();const s=document.querySelectorAll('[data-lvi="mId"]');s[s.length-1].focus();},
    mDel:b=>{M.ed.cur.masters.splice(+b.dataset.i,1);M.ed.errs={};LV.put('#evM',mastersHtml());paintErrs();bar();},
    mId:e=>{const i=e.dataset.i;M.ed.cur.masters[i].id=+e.value;LV.put('#evM',mastersHtml());bar();const s=document.querySelector(`[data-lvi="mId"][data-i="${i}"]`);if(s) s.focus();},
    mRole:e=>{M.ed.cur.masters[e.dataset.i].role=e.value;bar();},
    save:b=>save(b.dataset.st), del:remove,
    keep:()=>{const ed=M.ed,mine=diff(ed.orig,ed.cur),st=ed.want;join(ed,ed.fresh,mine);ed.fresh=null;ed.msg='';repaint();save(st);},
    take:()=>{const ed=M.ed,f=ed.fresh;ed.at=f.at;ed.orig=f.v;ed.cur=LV.clone(f.v);ed.fresh=null;ed.msg='';ed.errs={};repaint();toast('Wczytano aktualne wydarzenie.');},
  },
};
})();
