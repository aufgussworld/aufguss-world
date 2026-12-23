/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: ZGŁOSZENIA TREŚCI
   Lista z widoku my_content_reports, podgląd zgłoszonej treści (także w wersji
   językowej, której dotyczy uwaga), decyzja z odpowiedzią.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={st:'open',kind:'',page:1,per:20,r:null,seq:0};
const OPEN=['new','in_progress'];
const ST={new:['warn',I.clock,'Nowe'],in_progress:['info',I.pen,'W toku'],resolved:['ok',I.check,'Przyjęte'],rejected:['mute',I.x,'Odrzucone']};
const TK={obiekt:['Obiekt',I.venue],wydarzenie:['Wydarzenie',I.cal],wpis:['Wpis',I.post],szkolenie:['Szkolenie',I.book],turniej:['Turniej',I.trophy],komentarz:['Komentarz',I.flag]};
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${t}</span>`;
const kind=k=>{const [t,c]=RKIND[k]||RKIND.inne;return `<span class="tag ${c}">${t}</span>`;};
const lang=l=>l?`<span class="tag info">${LV.ico(I.globe,12)} ${esc(LV.lang(l))}</span>`:'';
const W=q=>LV.run(q,{write:true}), now=()=>new Date().toISOString();

/* ── LISTA ── */
const listHtml=()=>`${LV.head({crumb:'Zarządzanie',title:'Zgłoszenia treści',sub:'Uwagi czytelników: błędy, nieaktualne informacje i słabe tłumaczenia.'})}
  ${scopeBar(has('admin')?'Rola <b>Administrator</b>: uwagi do wszystkich treści.':'Widzisz uwagi do treści, za które odpowiadasz, i te, które zgłosiłeś sam.')}
  <div class="card lv"><div class="tbar"><select data-lvi="st" aria-label="Stan">${LV.opts([['open','Do załatwienia'],['resolved','Przyjęte'],['rejected','Odrzucone'],['all','Wszystkie']],M.st)}</select>
    <select data-lvi="kind" aria-label="Rodzaj uwagi">${LV.opts(Object.entries(RKIND).map(([k,v])=>[k,v[0]]),M.kind,'Każdy rodzaj')}</select><div class="right" id="lvTotal" role="status"></div></div><div id="lvList">${LV.wait()}</div></div>`;
async function load(){
  const n=++M.seq;
  try{
    let q=SB.from('my_content_reports').select('id,kind,status,locale,message,created_at,target_kind,target_name,venue_id',{count:'exact'});
    if(M.st==='open') q=q.in('status',OPEN); else if(M.st!=='all') q=q.eq('status',M.st);
    if(M.kind) q=q.eq('kind',M.kind);
    const {data,count}=await LV.run(q.order('created_at',{ascending:false}).order('id').range((M.page-1)*M.per,M.page*M.per-1));
    if(!data.length&&M.page>1&&n===M.seq){M.page=1;return load();}
    const who=data.length?(await LV.run(SB.from('content_reports').select('id,reporter_id').in('id',data.map(r=>r.id)))).data:[];
    if(n!==M.seq) return;
    const mine=new Set(who.filter(w=>w.reporter_id===A().uid).map(w=>w.id));
    LV.put('#lvTotal',`${count} ${pl(count,'uwaga','uwagi','uwag')}`);
    LV.put('#lvList',data.length?`<div class="qlist">${data.map(r=>{const [t,ic]=TK[r.target_kind]||TK.wpis;return `<div class="q"><div class="av">${LV.ico(ic,19)}</div><div>
        <h4><button class="lv-link" type="button" data-lv="open" data-id="${r.id}">${esc(r.target_name||t)}</button></h4><div class="lv-tags">${kind(r.kind)}${lang(r.locale)}${r.status==='new'?'':tag(ST[r.status])}${mine.has(r.id)?'<span class="tag mute">Zgłoszone przez Ciebie</span>':''}</div>
        ${r.message?`<p class="lv-clip">${esc(r.message)}</p>`:''}<div class="meta">${t} · ${LV.when(r.created_at)}</div></div>
        <div class="qa"><button class="btn sm" type="button" data-lv="open" data-id="${r.id}" aria-label="Zobacz uwagę: ${esc(r.target_name||t)}">Zobacz</button></div></div>`;}).join('')}</div>${LV.pages(count,M.page,M.per)}`
      :LV.empty(M.st==='open'?'Nic nie czeka':'Brak uwag',M.st==='open'&&!M.kind?'Nowe uwagi czytelników pojawią się tutaj.':'Żadna uwaga nie pasuje do filtrów.'));
  }catch(e){if(n===M.seq) LV.put('#lvList',LV.oops(e));}
}

/* ── PODGLĄD TREŚCI ── pola: [nazwa, napis]; tr: tabela tłumaczeń, mod: gdzie poprawić */
const VX=['lead','saunas_info','hours_info','price_info','age_info','extra_info'];
const T={
  venue_id:{k:'obiekt',t:'venues',tr:'venue_translations',mod:'obiekty',
    sel:()=>'id,name,city,website,description,source_locale'+(LV.ready?','+VX.join(','):''),
    f:[['city','Miejscowość'],['website','Strona www'],['lead','Krótki opis'],['description','Opis'],['saunas_info','Sauny'],['hours_info','Godziny'],['price_info','Ceny'],['age_info','Wiek'],['extra_info','Warto wiedzieć']]},
  event_id:{k:'wydarzenie',t:'events',tr:'event_translations',mod:'wydarzenia',sel:()=>'id,title,starts_on,ends_on,description,status,source_locale,venues(name)',f:[['title','Tytuł'],['when','Termin'],['place','Obiekt'],['description','Opis']]},
  post_id:{k:'wpis',t:'posts',tr:'post_translations',mod:'wpisy',sel:()=>'id,title,lead,body,status,source_locale',f:[['title','Tytuł'],['lead','Wstęp'],['body','Treść']]},
  training_id:{k:'szkolenie',t:'trainings',tr:'training_translations',sel:()=>'id,title,level,starts_on,place,description,source_locale',f:[['title','Tytuł'],['level','Poziom'],['when','Termin'],['place','Miejsce'],['description','Opis']]},
  tournament_id:{k:'turniej',t:'tournaments',tr:'tournament_translations',sel:()=>'id,name,tagline,season,organizer,organizer_id,source_locale',f:[['season','Sezon'],['organizer','Organizator'],['tagline','Opis']]},
  comment_id:{k:'komentarz',t:'comments',sel:()=>'id,body,status,created_at,source_locale,profiles(display_name)',f:[['author','Autor'],['body','Treść']]},
};
/* treść wpisu to dokument ProseMirror: do podglądu wystarczy sam tekst, akapit po akapicie */
const plain=d=>{if(typeof d==='string') return d;const out=[],run=n=>n.text||(n.content||[]).map(run).join('');
  const walk=n=>{if(!n) return;if(n.type==='paragraph'||n.type==='heading') out.push(run(n));else (n.content||[]).forEach(walk);};walk(d);return out.filter(Boolean).join('\n\n');};
const shape=(o,x)=>o?{...o,when:o.starts_on?(o.ends_on&&o.ends_on!==o.starts_on?`${fdate(o.starts_on)} – ${fdate(o.ends_on)}`:fdate(o.starts_on)):null,
  place:o.place||(o.venues&&o.venues.name)||null,author:o.profiles&&o.profiles.display_name,body:o.body?plain(o.body):null}:null;
async function open(id){
  const n=++M.seq; LV.paint('zgloszenia',`<div class="card">${LV.wait('Wczytywanie uwagi…')}</div>`);
  try{const r=await fetchReport(id);if(n!==M.seq) return;M.r={...r,note:'',inv:!!r.tr,hide:r.c.k==='komentarz',msg:'',busy:false};LV.paint('zgloszenia',viewHtml());window.scrollTo(0,0);}
  catch(e){if(n===M.seq) LV.paint('zgloszenia',`${LV.head({back:'Zgłoszenia treści',crumb:'Uwaga',title:'Uwaga czytelnika'})}${LV.oops(e)}`);}
}
async function fetchReport(id){
  const {data:r}=await LV.run(SB.from('content_reports').select('*,who:profiles!content_reports_reporter_id_fkey(display_name),by:profiles!content_reports_resolved_by_fkey(display_name)').eq('id',id).maybeSingle());
  if(!r) throw new LV.Err('denied','Tej uwagi już nie ma albo nie masz do niej dostępu.');
  const col=Object.keys(T).find(k=>r[k]!=null), c=T[col], tid=r[col];
  const rep=SB.from('reporter_reputation').select('potwierdzonych,odrzuconych');
  const [o,t,p,ids]=await Promise.all([
    LV.run(SB.from(c.t).select(c.sel()).eq('id',tid).maybeSingle()).then(x=>shape(x.data)),
    r.locale&&c.tr?LV.run(SB.from(c.tr).select('*').eq(col,tid).eq('locale',r.locale).maybeSingle()).then(x=>shape(x.data)):null,
    LV.run(r.reporter_id?rep.eq('reporter_id',r.reporter_id):rep.is('reporter_id',null).eq('reporter_email',r.reporter_email)).then(x=>x.data[0]||null,()=>null),
    LV.scope()]);
  const can=has('admin')||(r.route_venue_id!=null&&ids.includes(r.route_venue_id))||r.route_profile_id===A().uid||!!(r.route_tournament_id&&o&&o.organizer_id===A().uid);
  return {r,c,tid,o,tr:t,rep:p,can};
}
const trust=p=>{const n=p?p.potwierdzonych+p.odrzuconych:0;if(n<2) return '<span class="tag mute">nowy zgłaszający</span>';const x=Math.round(100*p.potwierdzonych/n);
  return `<span class="tag ${x>=70?'ok':x>=40?'warn':'dan'}">przyjęte uwagi: ${p.potwierdzonych} z ${n}</span>`;};
const val=(k,v)=>k==='website'&&LV.url(v)?`<a class="lv-a" href="${LV.url(v)}" target="_blank" rel="noopener nofollow">${esc(LV.host(v))}</a>`:String(v).split(/\n{2,}/).map(p=>`<p>${esc(p)}</p>`).join('');
function viewHtml(){
  const {r,c,o,tr,rep,can}=M.r,[t]=TK[c.k], cmp=!!r.locale&&!!c.tr, rows=o?c.f.filter(([k])=>o[k]!=null&&o[k]!==''&&(!cmp||(tr&&k in tr&&tr[k]!=null)||['title','lead','description','body','tagline'].includes(k))):[];
  const edit=c.mod&&o&&can&&visible().some(m=>m.id===c.mod)&&(c.mod!=='wpisy'||DB.posts.some(p=>p.id===o.id));
  return `${LV.head({back:'Zgłoszenia treści',crumb:t,title:(o&&(o.name||o.title))||(c.k==='komentarz'?'Komentarz':'Treść niedostępna'),tags:tag(ST[r.status])})}
  <div class="lv-two lv"><div>
    <section class="card"><div class="card-h"><h2>Uwaga</h2></div><div class="card-b"><div class="lv-tags">${kind(r.kind)}${lang(r.locale)}</div>${r.message?`<p class="lv-quote">${esc(r.message)}</p>`:'<p class="lv-p">Zgłaszający nie dodał opisu.</p>'}
      <p class="lv-p">${esc((r.who&&r.who.display_name)||r.reporter_email||'Konto usunięte')}, ${LV.when(r.created_at)} ${r.reporter_id===A().uid?'<span class="tag mute">Zgłoszone przez Ciebie</span>':trust(rep)}</p></div></section>
    <section class="card"><div class="card-h"><h2>Zgłoszona treść</h2>${edit?`<div class="acts"><button class="btn sm" type="button" data-lv="fix">${I.pen} Popraw treść</button></div>`:''}</div>
      ${rows.length?`<div class="lv-dl${cmp?' cmp':''}">${rows.map(([k,l])=>`<div class="r"><div class="k">${l}</div><div class="v${cmp?' old':''}">${cmp?`<span class="lv-cap">Oryginał (${esc(LV.lang(o.source_locale||'pl'))})</span>`:''}${val(k,o[k])}</div>
        ${cmp?`<div class="v"><span class="lv-cap">${esc(LV.lang(r.locale))}</span>${tr&&tr[k]?val(k,tr[k]):'<span class="lv-dim">brak tłumaczenia</span>'}</div>`:''}</div>`).join('')}</div>`:`<div class="card-b"><p class="lv-p">${o?'Ta treść nie ma jeszcze opisu.':'Nie masz dostępu do tej treści albo została usunięta.'}</p></div>`}</section>
  </div><aside><section class="card"><div class="card-h"><h2>Decyzja</h2></div><div class="card-b" id="rDec">${decHtml()}</div></section></aside></div>`;
}
function decHtml(){
  const x=M.r,{r,c,tr,can}=x,d=x.busy?'disabled':'';
  if(!can) return `<p class="lv-p">Tę uwagę zgłosiłeś sam. Rozpatrzy ją osoba odpowiedzialna za treść.</p>${r.resolution_note?`<p class="lv-quote">${esc(r.resolution_note)}</p>`:''}`;
  if(!OPEN.includes(r.status)) return `${x.msg}<p class="lv-p">${tag(ST[r.status])} ${LV.when(r.resolved_at)}${r.by?', '+esc(r.by.display_name):''}</p>${r.resolution_note?`<p class="lv-quote">${esc(r.resolution_note)}</p>`:''}
    <div class="lv-dec">${tr&&r.status==='resolved'?`<button class="btn" type="button" data-lv="inv" ${d}>Usuń zgłoszone tłumaczenie</button>`:''}<button class="btn" type="button" data-lv="set" data-s="new" ${d}>Rozpatrz ponownie</button></div>`;
  return `${x.msg}<div class="f"><label for="rNote">Odpowiedź</label><textarea id="rNote" data-lvi="note" rows="4" maxlength="2000" placeholder="Co poprawiono albo dlaczego nie." ${d}>${esc(x.note)}</textarea><div class="help">Zapisze się przy uwadze. Portal nie wysyła jeszcze wiadomości do zgłaszających.</div></div>
    ${tr?`<label class="lv-chk"><input type="checkbox" data-lvi="invc" ${x.inv?'checked':''} ${d}> Po przyjęciu usuń to tłumaczenie, żeby powstało od nowa</label>${tr.status==='human'?'<p class="help">To tłumaczenie poprawiał człowiek. Usunięcie skasuje jego pracę.</p>':''}`:''}
    ${c.k==='komentarz'?`<label class="lv-chk"><input type="checkbox" data-lvi="hidec" ${x.hide?'checked':''} ${d}> Po przyjęciu ukryj komentarz</label>`:''}
    <div class="lv-dec"><button class="btn pri" type="button" data-lv="set" data-s="resolved" ${d}>Przyjmij uwagę</button><button class="btn" type="button" data-lv="set" data-s="rejected" ${d}>Odrzuć</button>${r.status==='new'?`<button class="btn ghost" type="button" data-lv="set" data-s="in_progress" ${d}>Oznacz jako w toku</button>`:''}</div>`;
}
const invalidate=id=>W(SB.rpc('invalidate_translation',{p_report_id:id}));
async function set(s){
  const x=M.r,{r}=x,note=x.note.trim(); if(x.busy) return;
  const say=(c,h)=>{x.msg=h?LV.note(c,h):'';LV.put('#rDec',decHtml());};
  if(s==='rejected'&&!note){say('dan','Napisz, dlaczego odrzucasz uwagę.');return document.getElementById('rNote').focus();}
  x.busy=true; say(); let warn='';
  try{
    const end=s==='resolved'||s==='rejected', put={status:s,resolved_by:end?A().uid:null,resolved_at:end?now():null}; if(end) put.resolution_note=note||null;
    // tylko ze stanu, który widać na ekranie: decyzja drugiej osoby nie zginie
    const {data}=await W(SB.from('content_reports').update(put).eq('id',r.id).eq('status',r.status).select('id'));
    if(!data.length){const f=await fetchReport(r.id);if(f.r.status===r.status) throw await LV.whyNone();
      const same=end&&f.r.status===s&&f.r.resolved_by===A().uid&&f.r.resolution_note===put.resolution_note;     // nasza wcześniejsza próba jednak się zapisała
      if(!same){Object.assign(x,f,{busy:false});if(M.r===x){LV.paint('zgloszenia',viewHtml());say('warn','Ktoś rozpatrzył tę uwagę przed chwilą. Poniżej jego decyzja, Twoja nie została zapisana.');}return LV.count();}}
    const step=async(on,fn,t)=>{if(!on) return;try{await fn();}catch(e){warn+=(warn?' ':'')+t+' '+e.message;}};
    if(s==='resolved'){await step(x.tr&&x.inv,()=>invalidate(r.id),'Uwaga przyjęta, ale tłumaczenie nie zostało usunięte.');
      await step(x.c.k==='komentarz'&&x.hide,async()=>{if(!(await W(SB.from('comments').update({status:'hidden'}).eq('id',x.tid).select('id'))).data.length) throw await LV.whyNone();},'Uwaga przyjęta, ale komentarz nadal jest widoczny.');}
    LV.count(); x.busy=false; if(M.r!==x) return;
    if(end&&!warn){M.r=null;show();return toast(s==='resolved'?'Uwaga przyjęta.':'Uwaga odrzucona.');}
    Object.assign(x,await fetchReport(r.id)); if(M.r!==x) return; LV.paint('zgloszenia',viewHtml()); if(warn) say('dan',esc(warn)); else toast(s==='new'?'Uwaga wróciła do rozpatrzenia.':'Oznaczono jako w toku.');
  }catch(e){x.busy=false;if(M.r!==x) return;say('dan',esc(e.message));if(e.kind==='auth') LV.relogin();}
}
const show=()=>{LV.paint('zgloszenia',listHtml());return load();};
LV.mods.zgloszenia={
  html:()=>LV.wait(),
  mount(){M.r=null;if(this.arg){M.st='open';M.kind='';M.page=1;}this.arg=null;return show();},
  dirty:()=>!!(M.r&&!M.r.busy&&OPEN.includes(M.r.r.status)&&M.r.note.trim()),
  discard(){M.r=null;},
  on:{
    back:()=>LV.leave(()=>{M.r=null;show();}), open:b=>open(b.dataset.id),
    st:e=>{M.st=e.value;M.page=1;load();}, kind:e=>{M.kind=e.value;M.page=1;load();},
    page:b=>{M.page=+b.dataset.n;load().then(()=>window.scrollTo(0,0));},
    note:e=>{M.r.note=e.value;}, invc:e=>{M.r.inv=e.checked;}, hidec:e=>{M.r.hide=e.checked;}, set:b=>set(b.dataset.s),
    inv:async()=>{const x=M.r;if(x.busy) return;x.busy=true;LV.put('#rDec',decHtml());let m='';try{await invalidate(x.r.id);Object.assign(x,await fetchReport(x.r.id));toast('Tłumaczenie usunięte. Powstanie od nowa.');}catch(e){m=LV.note('dan',esc(e.message));}
      x.busy=false;x.msg=m;if(M.r===x) LV.paint('zgloszenia',viewHtml());},
    fix:()=>{const {c,o}=M.r;LV.leave(()=>c.mod==='wpisy'?openPost(o.id):LV.goto(c.mod,{id:o.id}));},
  },
};
})();
