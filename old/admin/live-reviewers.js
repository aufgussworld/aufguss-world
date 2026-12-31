/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: „RECENZENCI” (tylko administrator główny)
   Blogerzy i vlogerzy, którzy podali adres swojego bloga albo kanału.
   Recenzenci: przyjęcie, odznaka „wyróżniony”, łączenie z kontem, zgoda na każdy następny adres (bez niej recenzje z niego nie idą na portal).
   Do przypisania: miejsca z blogów, których nikt nie wskazał na mapie.
   Poza mapą: czego recenzenci szukają, a u nas nie ma.
   Oceny: karty oceny obiektów (0021). Prawo do oceniania daje się na liście recenzentów, także osobie bez bloga.
   Zapis robi baza (0021: add_scorer, hide_scorecard; 0020): decide_reviewer, set_reviewer, set_review_source, remove_review_source, decide_review_place.
   Numery obiektów w tych funkcjach to numery z portalu (portal_id), nie z bazy.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const M={tab:'list',page:1,seq:0,busy:false,L:null,V:null,K:null,msg:''}, PER=25;
const ST={pending:['warn',I.clock,'Czeka na przyjęcie'],approved:['ok',I.check,'Na portalu'],hidden:['mute',I.x,'Ukryty'],rejected:['mute',I.x,'Odrzucony']};
const WHY={no_feed:'nie ma kanału RSS',robots:'nie pozwala robotom czytać',empty:'nie znaleźliśmy recenzji',shrunk:'nagle zniknęła większość recenzji, sprawdź stronę',moved:'blog przeniesiony pod inny adres'};
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${esc(t)}</span>`, num=v=>Math.max(0,Math.round(Number(v))||0), rec=v=>`${num(v)} ${pl(num(v),'recenzja','recenzje','recenzji')}`;
const btn=(act,d,t,label,cls='')=>`<button class="btn ${cls}" type="button" data-lv="${act}" ${Object.entries(d).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ')} aria-label="${esc(label?`${t}: ${label}`:t)}">${esc(t)}</button>`;
const text=(act,d,t,label)=>btn(act,d,t,label).replace('class="btn "','class="lv-link"');
const link=(u,t)=>LV.url(u)?`<a class="lv-a lk-src" href="${LV.url(u)}" target="_blank" rel="noopener nofollow">${esc(t||LV.host(u))}</a>`:esc(t||LV.host(u));
const say=(c,h)=>{M.msg=h?LV.note(c,h):'';LV.put('#lvMsg',M.msg);}, title=v=>v.name.includes(v.city||'\0')||!v.city?v.name:`${v.name}, ${v.city}`;
const cards=()=>LV.run(SB.rpc('scorecard_queue')).then(q=>Array.isArray(q.data)?q.data:[],e=>{if(e.kind==='missing') return null;throw e;});   // null: baza bez 0021
const fetchAll=async()=>{const [q,v,k]=await Promise.all([LV.run(SB.rpc('reviewer_queue')),M.V||LV.all(()=>SB.from('venues').select('id,portal_id,name,city,status').order('id')),cards()]);M.L=Array.isArray(q.data)?q.data:[];M.V=v;M.K=k;if(!k&&M.tab==='scores') M.tab='list';};
const venue=id=>M.V.find(v=>v.portal_id===Number(id)), fresh=(r,s)=>r.status==='approved'&&s.approved===false, todo=r=>r.status==='pending'||!!r.wanted||(r.sources||[]).some(s=>fresh(r,s)), waits=()=>M.L.filter(todo).length;
const open=()=>M.L.filter(r=>['pending','approved'].includes(r.status)).flatMap(r=>r.places.filter(p=>!p.decided).map(p=>({...p,by:r}))).sort((a,b)=>b.n-a.n||a.place.localeCompare(b.place,'pl'));
/* to samo miejsce bywa zapisane różnie („Dawne Termy”, „dawne termy”) i u kilku osób */
function off(){const G=new Map();M.L.filter(r=>r.status!=='rejected').forEach(r=>r.places.filter(p=>p.decided&&!p.venues.length&&!p.film).forEach(p=>{const k=LV.ascii(p.place),g=G.get(k)||{name:p.place,n:0,last:'',url:'',by:new Set()};g.n+=num(p.n);g.by.add(r.name);if((p.last||'')>g.last){g.last=p.last;g.url=p.url;}G.set(k,g);}));return [...G.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'pl'));}

/* ── WIDOK ── */
function src(s,r){const d={id:r.id,s:s.id},h=LV.host(s.url),twin=((r.twins||{})[s.id]||[]).join(', ');const t=s.status==='new'?'jeszcze nie czytany':s.status==='waiting_key'?'czeka na klucz YouTube':s.status==='error'?WHY[s.error]||'nie udało się przeczytać':`${s.kind==='youtube'?`filmy: ${num(s.total)}`:rec(s.total)}`;
  return `<div class="meta">${link(s.url)} <span class="tag ${s.status==='error'?'dan':s.status==='ok'?'mute':'warn'}">${esc(t)}</span>${s.section?` <span class="tag mute">dział: ${esc(s.section)}</span>`:''}${fresh(r,s)?' <span class="tag warn">nowy adres</span>':''}</div>${twin?`<div class="meta">Blog w tym samym miejscu ma już: ${esc(twin)}. Sprawdź, czy to ta sama osoba.</div>`:''}
    <div class="rw-src">${fresh(r,s)?btn('srcOk',d,'Przyjmij adres',h,'sm pri'):''}${s.kind==='youtube'?'':text('section',d,'Dział bloga',h)}${r.sources.length>1||r.status==='approved'?text('srcNo',d,'Usuń adres',h):''}</div>`;}
function person(r){
  const d={id:r.id},n=r.name,live=r.status==='approved',c=r.country?`${LV.flag(r.country)} `:'';
  return `<div class="q rw"><div class="av">${esc(initials(n))}</div><div><h4>${c}${esc(n)} ${tag(ST[r.status]||ST.hidden)}${r.featured?` <span class="tag warn">${LV.ico(I.check,12)} Wyróżniony</span>`:''}${r.can_score?` <span class="tag ok">${LV.ico(I.check,12)} Ocenia obiekty</span>`:''}</h4>
      <div class="meta">${r.account?`Konto: ${esc(r.account.name||'bez nazwy')}, ${esc(r.account.email||'bez adresu')}`:'Wpisany przez portal, bez konta'}</div>${r.sources.map(s=>src(s,r)).join('')}${r.note?`<div class="meta">Powód odmowy: ${esc(r.note)}</div>`:''}
      ${r.wanted?`<div class="lv-note warn" role="status">${LV.ico(I.user,16)}<div><b>${esc(r.wanted.name||'Konto bez nazwy')}</b>, ${esc(r.wanted.email||'bez adresu')}, mówi: to mój blog. Sprawdź to u autora, np. przez adres podany na blogu.<div class="lv-inl">${btn('link',d,'Połącz',n,'pri')}${btn('unlink',d,'To nie ta osoba',n)}</div></div></div>`:''}</div>
    <div class="qa rw-acts">${r.status==='pending'?btn('star1',d,'Przyjmij z odznaką',n,'pri')+btn('ok',d,'Przyjmij',n)+btn('no',d,'Odrzuć',n):live?(r.sources.length||r.featured?btn(r.featured?'star0':'star1',d,r.featured?'Zabierz odznakę':'Nadaj odznakę',n,r.featured?'':'pri'):'')+(M.K?btn(r.can_score?'score0':'score1',d,r.can_score?'Zabierz prawo do ocen':'Pozwól oceniać obiekty',n):'')+btn('hide',d,'Ukryj',n):btn('ok',d,'Pokaż na portalu',n)}${btn('edit',d,'Popraw podpis',n)}${r.account&&!r.wanted&&r.status!=='pending'&&r.sources.length?btn('unlink',d,'Odłącz konto',n):''}</div></div>`;
}
function placeRow(p){const d={s:p.source,p:p.place},v=p.sure&&venue(p.sure),n=p.film?p.title:p.place;
  return `<div class="q"><div class="av">${LV.ico(p.film?I.eye:I.venue,19)}</div><div><h4>${esc(n)}</h4><div class="meta">${p.film?'film':rec(p.n)}${p.last?`, ostatnio ${fmtDate(p.last.length===7?p.last+'-01':p.last)}`:''} · ${esc(p.by.name)}</div>${link(p.url,p.film?'Obejrzyj':'Czytaj')}</div>
    <div class="qa rw-acts">${v?btn('to',{...d,to:p.sure},`To ${title(v)}`,n,'pri'):''}${btn('pick',d,'Inny obiekt','')}${btn('off',d,'Nie ma na mapie',n)}</div></div>`;}
/* own: ta osoba pracuje dziś w ocenionym obiekcie. Karta sama nie znika, bo obiekt mógłby tak zdjąć niewygodną ocenę; decyduje administrator. */
const HID={admin:['mute',I.x,'Ukryta'],author:['mute',I.x,'Wycofana przez autora']};
function scoreRow(c){const d={id:c.id},w=c.city&&!c.venue.includes(c.city)?`${c.venue}, ${c.city}`:c.venue,who=c.name;
  return `<div class="q rw"><div class="av">${num(c.pct)}%</div><div><h4>${esc(w)} ${c.hidden?tag(HID[c.hidden]||HID.admin):c.live?tag(['ok',I.check,'Na portalu']):tag(['mute',I.x,'Nie widać, bo recenzent jest ukryty'])}${c.updated_at&&c.created_at&&c.updated_at!==c.created_at?` <span class="tag mute">Zmieniona ${LV.when(c.updated_at)}</span>`:''}</h4>
      <div class="meta">${esc(who)}, wizyta ${fmtDate(c.d)}. ${num(c.sum)} z ${num(c.max)} punktów${num(c.skip)>20?'. Za dużo „nie wiem”, nie liczy się do średniej':''}</div>${c.best?`<div class="meta">Najlepsze: ${esc(c.best)}</div>`:''}${c.improve?`<div class="meta">Do poprawy: ${esc(c.improve)}</div>`:''}
      <a class="lv-a lk-src" href="../../new/object.html?id=${num(c.v)}#opinie" target="_blank" rel="noopener">Karta obiektu</a>${c.own&&c.hidden!=='author'?LV.note('warn','<b>Ta osoba pracuje w tym obiekcie.</b> Swojego obiektu się nie ocenia. Sprawdź tę kartę i jeśli trzeba, ukryj ją.'):''}</div>
    <div class="qa rw-acts">${c.hidden==='author'?'':btn(c.hidden?'cardOn':'cardOff',d,c.hidden?'Przywróć':'Ukryj',`${w}, ${who}`)}</div></div>`;}
const offRow=g=>`<div class="q"><div class="av">${LV.ico(I.venue,19)}</div><div><h4>${esc(g.name)}</h4><div class="meta">${rec(g.n)} · ${esc([...g.by].join(', '))}</div>${link(g.url,'Czytaj ostatnią')}</div><div class="qa"></div></div>`;
function show(){
  LV.paint('recenzenci',`${LV.head({crumb:'Zarządzanie',title:'Recenzenci',sub:'Blogi i kanały o saunach. Recenzje wyróżnionych widać na kartach obiektów.'})}${LV.tabs([['list','Recenzenci',waits()],['places','Do przypisania',open().length],['off','Poza mapą'],...(M.K?[['scores','Oceny']]:[])],M.tab)}${M.K&&M.tab==='list'?`<div class="lv-inl rw-add">${btn('scorer',{},'Dodaj osobę bez bloga','')}</div>`:''}<div id="lvMsg" role="status">${M.msg}</div><div class="card lv lk" id="lvList"></div>`);list();
}
function list(){
  const all=M.tab==='list'?M.L:M.tab==='places'?open():M.tab==='scores'?M.K:off(),max=Math.max(1,Math.ceil(all.length/PER));M.page=Math.min(M.page,max);const part=all.slice((M.page-1)*PER,M.page*PER);
  const sure=M.tab==='places'?all.filter(p=>p.sure&&venue(p.sure)).length:0;
  LV.put('#lvList',all.length?`${sure>1?`<div class="card-b">${btn('sure',{},`Przypisz wszystkie pewne (${sure})`,'','pri')}</div>`:''}${M.tab==='off'?'<div class="card-b"><p class="lv-p">Podpowiedź, co dodać na mapę. Najpierw miejsca z największą liczbą recenzji.</p></div>':''}<div class="qlist">${part.map({list:person,places:placeRow,scores:scoreRow}[M.tab]||offRow).join('')}</div>${LV.pages(all.length,M.page,PER)}`
    :M.tab==='list'?LV.empty('Nie ma jeszcze recenzentów','Gdy ktoś poda adres swojego bloga albo kanału, zobaczysz go tutaj.'):M.tab==='places'?LV.empty('Nic nie czeka','Wszystkie miejsca z blogów są przypisane.'):M.tab==='scores'?LV.empty('Nie ma jeszcze ocen','Karty wystawiają osoby z oznaczeniem „Ocenia obiekty”. Nadasz je na liście recenzentów.'):LV.empty('Nic tu nie ma','Tu trafią miejsca z blogów, których nie ma na mapie.'));
}

/* ── ZMIANY ── */
const call=async(name,args)=>{const {data}=await LV.run(SB.rpc(name,args),{write:true}),r=data||{};if(r.ok===false) throw new LV.Err('check',(r.errors||[]).map(e=>e.msg).join(' ')||'Nie udało się zapisać.');return r;};
async function act(fn,ok){
  if(M.busy) return; M.busy=true;
  try{const t=await fn();await fetchAll();show();say('ok',esc(typeof t==='string'?t:ok));LV.count();}
  catch(e){if(e.kind==='auth') LV.relogin();say('dan',esc(e.message));}finally{M.busy=false;}
}
const by=b=>M.L.find(r=>r.id===Number(b.dataset.id)), decide=(r,what,note=null)=>call('decide_reviewer',{p_id:r.id,p_what:what,p_note:note}), star=(r,on)=>call('set_reviewer',{p_id:r.id,p:{featured:on}});
const one=b=>{const r=by(b);return [r,r.sources.find(s=>s.id===Number(b.dataset.s))];}, source=(s,p)=>call('set_review_source',{p_source:s.id,p});
const place=(b,v)=>call('decide_review_place',{p_source:Number(b.dataset.s),p_place:b.dataset.p,p_venues:v});

LV.mods.recenzenci={
  html:()=>`${LV.head({crumb:'Zarządzanie',title:'Recenzenci'})}<div class="card">${LV.wait()}</div>`,
  async mount(){
    const n=++M.seq,a=this.arg;this.arg=null;if(a&&a.tab) M.tab=a.tab; M.msg='';
    try{await fetchAll();if(n===M.seq) show();}catch(e){if(n===M.seq) LV.paint('recenzenci',`${LV.head({crumb:'Zarządzanie',title:'Recenzenci'})}${LV.oops(e)}`);}
  },
  on:{
    tab:b=>{M.tab=b.dataset.k;M.page=1;M.msg='';show();}, page:b=>{M.page=+b.dataset.n;list();window.scrollTo(0,0);},
    ok:b=>{const r=by(b);act(()=>decide(r,'approve'),`${r.name}: na portalu.`);},
    star1:b=>{const r=by(b);act(async()=>{if(r.status!=='approved') await decide(r,'approve');await star(r,true);},`${r.name}: wyróżniony. Recenzje widać na kartach obiektów.`);},
    star0:b=>{const r=by(b);act(()=>star(r,false),`${r.name}: bez odznaki. Recenzje znikają z kart, zostają na stronie recenzenta.`);},
    async no(b){const r=by(b);let msg='',v='';for(;;){const x=await LV.modal({title:'Odrzucić zgłoszenie?',html:`${msg}<div class="f"><label for="rwN">Powód</label><textarea id="rwN" name="note" rows="3" maxlength="1000">${esc(v)}</textarea><div class="help">Autor dostanie tę wiadomość.</div></div>`,actions:[['','Anuluj'],['yes','Odrzuć','dan']]});if(x.r!=='yes') return;v=x.v.note.trim();if(v) break;msg=LV.note('dan','Napisz autorowi, dlaczego go nie przyjmujemy.');}act(()=>decide(r,'reject',v),`${r.name}: odrzucony. Autor dostanie powód.`);},
    async hide(b){const r=by(b);if(await LV.ask('Ukryć recenzenta?',`<p>Z kart obiektów znikną recenzje i oceny, które podpisuje <b>${esc(r.name)}</b>. W każdej chwili można je przywrócić.</p>`,'Ukryj','dan')) act(()=>decide(r,'hide'),`${r.name}: ukryty.`);},
    async link(b){const r=by(b),w=r.wanted;if(await LV.ask('Połączyć z kontem?',`<p>Konto <b>${esc(w.name||'bez nazwy')}</b> (${esc(w.email||'bez adresu')}) będzie prowadzić recenzje: <b>${esc(r.name)}</b>.</p>`,'Połącz')) act(()=>decide(r,'link'),`${r.name}: połączony z kontem.`);},
    async unlink(b){const r=by(b),w=r.wanted;if(await LV.ask(w?'Odrzucić zgłoszenie?':'Odłączyć konto?',`<p>${w?`Konto <b>${esc(w.name||'bez nazwy')}</b> dostanie wiadomość, że go nie połączyliśmy.`:`Konto <b>${esc(r.account.name||'bez nazwy')}</b> straci dostęp do recenzji. Recenzje zostaną na portalu.`}</p>`,w?'To nie ta osoba':'Odłącz','dan')) act(()=>decide(r,'unlink'),w?'Zgłoszenie odrzucone.':'Konto odłączone.');},
    async edit(b){const r=by(b);let msg='',v={name:r.name,country:r.country||''};for(;;){const x=await LV.modal({title:'Popraw podpis',html:`${msg}<div class="f"><label for="rwP">Podpis na portalu</label><input id="rwP" name="name" maxlength="80" value="${esc(v.name)}" autocomplete="off"></div><div class="f"><label for="rwC">Kraj</label><select id="rwC" name="country">${LV.opts((LV.got.countries||[]).map(c=>[c.code,c.name]),v.country,'Nie wiem')}</select></div>`,actions:[['','Anuluj'],['yes','Zapisz','pri']]});if(x.r!=='yes') return;v={name:x.v.name.trim(),country:x.v.country};if(v.name.length>=2) break;msg=LV.note('dan','Podpis może mieć od 2 do 80 znaków.');}act(()=>call('set_reviewer',{p_id:r.id,p:v}),'Zapisane.');},
    score1:b=>{const r=by(b);act(()=>call('set_reviewer',{p_id:r.id,p:{can_score:true}}),`${r.name}: może wystawiać oceny.${r.account?' Dostanie wiadomość.':' Zacznie, gdy połączymy konto.'}`);},
    async score0(b){const r=by(b);if(await LV.ask('Zabrać prawo do ocen?',`<p><b>${esc(r.name)}</b> nie wystawi nowych ocen. Dotychczasowe zostaną na portalu, możesz je ukryć w zakładce „Oceny”.</p>`,'Zabierz prawo','dan')) act(()=>call('set_reviewer',{p_id:r.id,p:{can_score:false}}),`${r.name}: bez prawa do ocen.`);},
    async scorer(){let msg='',v={email:'',name:'',country:''};for(;;){const x=await LV.modal({title:'Dodaj osobę bez bloga',html:`${msg}<p class="lv-p">Ta osoba będzie oceniać obiekty. Musi mieć konto na portalu.</p><div class="f"><label for="rwE">E-mail konta</label><input id="rwE" name="email" type="email" maxlength="200" value="${esc(v.email)}" autocomplete="off"></div><div class="f"><label for="rwP">Podpis na portalu</label><input id="rwP" name="name" maxlength="80" value="${esc(v.name)}" autocomplete="off"></div><div class="f"><label for="rwC">Kraj</label><select id="rwC" name="country">${LV.opts((LV.got.countries||[]).map(c=>[c.code,c.name]),v.country,'Nie wiem')}</select></div>`,actions:[['','Anuluj'],['yes','Dodaj','pri']]});if(x.r!=='yes') return;v={email:x.v.email.trim(),name:x.v.name.trim(),country:x.v.country};
      if(!/^\S+@\S+\.\S+$/.test(v.email)){msg=LV.note('dan','Podaj e-mail, na który ta osoba ma konto.');continue;}if(v.name.length<2){msg=LV.note('dan','Podpis może mieć od 2 do 80 znaków.');continue;}
      try{await call('add_scorer',{p_email:v.email,p_name:v.name,p_country:v.country||null});}catch(e){if(e.kind!=='check'){if(e.kind==='auth') LV.relogin();return say('dan',esc(e.message));}msg=LV.note('dan',esc(e.message));continue;}return act(async()=>{},`${v.name}: może wystawiać oceny. Dostanie wiadomość.`);}},
    async cardOff(b){const c=M.K.find(x=>x.id===Number(b.dataset.id));if(await LV.ask('Ukryć tę ocenę?',`<p>Ocena <b>${esc(c.venue)}</b>, którą podpisuje <b>${esc(c.name)}</b>, zniknie z portalu i ze średniej. Autor zobaczy, że ukrył ją portal.</p>`,'Ukryj','dan')) act(()=>call('hide_scorecard',{p_id:c.id,p_hidden:true}),'Ocena ukryta.');},
    cardOn:b=>act(()=>call('hide_scorecard',{p_id:Number(b.dataset.id),p_hidden:false}),'Ocena wróciła na portal.'),
    srcOk:b=>{const [r,s]=one(b);act(()=>source(s,{approved:true}),`${LV.host(s.url)}: przyjęty. Recenzje ${r.featured?'widać na kartach obiektów':'są na stronie recenzenta'}.`);},
    async srcNo(b){const [r,s]=one(b);if(await LV.ask('Usunąć adres?',`<p>${esc(LV.host(s.url))} zniknie razem z recenzjami${num(s.total)?` (${num(s.total)})`:''}. ${r.account?'Autor dostanie wiadomość.':''}</p>`,'Usuń adres','dan')) act(()=>call('remove_review_source',{p_source:s.id}),'Adres usunięty.');},
    async section(b){const [,s]=one(b),x=await LV.modal({title:'Dział bloga',html:`<div class="f"><label for="rwS">Dział z recenzjami saun</label><input id="rwS" name="section" maxlength="80" value="${esc(s.section||'')}" autocomplete="off"><div class="help">Zostaw puste, jeśli cały blog jest o saunach. Po zmianie czytamy blog od nowa.</div></div>`,actions:[['','Anuluj'],['yes','Zapisz','pri']]});if(x.r==='yes') act(()=>source(s,{section:x.v.section.trim()||null}),'Zapisano. Blog przeczytamy od nowa.');},
    to:b=>act(()=>place(b,[Number(b.dataset.to)]),`${b.dataset.p}: przypisane.`), off:b=>act(()=>place(b,[]),`${b.dataset.p}: poza mapą.`),
    async pick(b){const W=new Map(M.V.filter(v=>v.portal_id&&v.status==='published').map(v=>[title(v),v.portal_id]));let msg='',v='';for(;;){const x=await LV.modal({title:'Który to obiekt?',html:`${msg}<p class="lv-p">${esc(b.dataset.p)}</p><div class="f"><label for="rwV">Obiekt</label><input id="rwV" name="venue" list="rwL" value="${esc(v)}" autocomplete="off"><datalist id="rwL">${[...W.keys()].map(k=>`<option value="${esc(k)}"></option>`).join('')}</datalist></div>`,actions:[['','Anuluj'],['yes','Przypisz','pri']]});if(x.r!=='yes') return;v=x.v.venue.trim();if(W.has(v)) break;msg=LV.note('dan','Wybierz obiekt z listy.');}act(()=>place(b,[W.get(v)]),`${b.dataset.p}: przypisane do ${v}.`);},
    sure:()=>act(async()=>{let n=0;for(const id of [...new Set(open().filter(p=>p.sure&&venue(p.sure)).map(p=>p.source))]) n+=(await call('decide_sure_places',{p_source:id})).places||0;return `Przypisane miejsca: ${n}.`;}),
  },
};
/* do licznika w nawigacji i na pulpicie; stara baza: brak licznika */
LV.reviewers=()=>LV.run(SB.rpc('reviewer_queue')).then(r=>(Array.isArray(r.data)?r.data:[]).filter(todo).length,()=>null);
})();
