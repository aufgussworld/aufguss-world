/* ══════════════════════════════════════════════════════════════════
   PANEL, TRYB LIVE: „ADRESY I LINKI” (tylko administrator główny)
   Oficjalne adresy obiektów i jednorazowe linki do przejęcia wizytówki.
   Adresy: wczytane z pliku albo wpisane ręcznie, każdy zatwierdza człowiek.
   Wysyłka: tylko zatwierdzony adres, obiekt bez zespołu, bez rezygnacji.
   To samo sprawdza baza (link_refusal w 0015), i to ona ma ostatnie słowo.
   Panel niczego nie wysyła sam: queue_claim_links odkłada linki do kolejki.

   sendOpen:false = treść i termin wiadomości nie są jeszcze zatwierdzone
   (decyzja 6 w planie 14). Do tego czasu link idzie tylko do obiektów próbnych.
   W tym pliku nie ma i nie może być prawdziwych adresów: panel jest publiczny.
   ══════════════════════════════════════════════════════════════════ */
(()=>{
const MAX=20, TRIAL=5, PER=30, DAY=864e5, KEY='aw-panel-trial', PORTAL='https://aufguss.world';
const M={tab:'adr',st:'new',q:'',page:1,seq:0,busy:false,pick:new Set(),done:new Map(),msg:'',D:null};
const ST={new:['warn',I.clock,'Do sprawdzenia'],ok:['ok',I.check,'Zatwierdzony'],rejected:['mute',I.x,'Odrzucony'],bounced:['dan',I.warn,'Wiadomość wróciła'],optout:['mute',I.x,'Nie chcą wiadomości']};
const LINK={queued:['warn',I.clock,'W kolejce'],sent:['info',I.check,'Wysłany'],used:['ok',I.check,'Przejęte'],expired:['mute',I.clock,'Wygasł'],failed:['dan',I.warn,'Nie wysłano'],revoked:['mute',I.x,'Unieważniony']};
const LANG={pl:'po polsku',de:'po niemiecku',en:'po angielsku'};
const tag=([c,i,t])=>`<span class="tag ${c}">${LV.ico(i,12)} ${esc(t)}</span>`, links=n=>`${n} ${pl(n,'link','linki','linków')}`;
const btn=(act,id,t,label,cls='')=>`<button class="btn ${cls}" type="button" data-lv="${act}" data-id="${esc(id)}" aria-label="${esc(`${t}: ${label}`)}">${esc(t)}</button>`;

/* ── WIADOMOŚĆ ── słowo w słowo server/lib/templates/claim-link.js; zgodność pilnuje tools/testy/admin-links.js */
const TEXT={
  pl:(n,f)=>({subject:`${n} na aufguss.world: Wasza karta`,lines:['Dzień dobry,',`na portalu aufguss.world jest karta obiektu ${f}. Przygotowaliśmy ją z publicznie dostępnych informacji.`,
      'Tym linkiem przejmiecie kartę i sami poprawicie opis, zdjęcia, godziny i plan ceremonii. Potrzebne jest tylko konto na portalu.'],button:'Przejmij kartę',
    small:['Link działa raz i jest ważny 60 dni. Kto go ma, ten przejmie kartę, więc nie przesyłajcie go dalej.','Jeśli nie zgadzacie się na któreś ze zdjęć na karcie, odpiszcie na tę wiadomość, a je usuniemy.'],out:'Nie piszcie do nas więcej'}),
  en:(n,f)=>({subject:`${n} on aufguss.world: your page`,lines:['Hello,',`aufguss.world has a page about ${f}. We prepared it from publicly available information.`,
      'Use this link to take over the page and edit the description, photos, opening hours and ceremony schedule yourselves. All you need is an account on the portal.'],button:'Take over the page',
    small:['The link works once and is valid for 60 days. Anyone who has it can take over the page, so please do not forward it.','If you object to any of the photos on the page, reply to this message and we will remove them.'],out:'Do not write to us again'}),
  de:(n,f)=>({subject:`${n} auf aufguss.world: Ihre Seite`,lines:['Guten Tag,',`auf aufguss.world gibt es eine Seite über ${f}. Wir haben sie aus öffentlich zugänglichen Informationen erstellt.`,
      'Mit diesem Link übernehmen Sie die Seite und bearbeiten Beschreibung, Fotos, Öffnungszeiten und Aufgussplan selbst. Sie brauchen dafür nur ein Konto im Portal.'],button:'Seite übernehmen',
    small:['Der Link funktioniert einmal und ist 60 Tage gültig. Wer ihn hat, kann die Seite übernehmen. Bitte leiten Sie ihn deshalb nicht weiter.','Wenn Sie mit einem der Fotos nicht einverstanden sind, antworten Sie auf diese Nachricht, und wir entfernen es.'],out:'Bitte schreiben Sie uns nicht mehr'}),
};
const message=(v,l)=>TEXT[l](v.name,v.city?`${v.name} (${v.city})`:v.name);
const langOf=cc=>cc==='pl'?'pl':['de','at','ch','li'].includes(cc)?'de':'en';
const letter=(v,l)=>{const m=message(v,l);return `<div class="lk-mail" lang="${l}"><b>${esc(m.subject)}</b>${m.lines.map(x=>`<p>${esc(x)}</p>`).join('')}<p><span class="lk-btn">${esc(m.button)}</span></p>${m.small.map(x=>`<p class="s">${esc(x)}</p>`).join('')}<p class="s"><u>${esc(m.out)}</u></p></div>`;};

/* ── DANE ── */
const site=u=>LV.url(u)?LV.host(u).toLowerCase().split('/')[0].replace(/^www\./,''):'';
const sameSite=(s,h)=>s===h||s.endsWith('.'+h)||h.endsWith('.'+s);           // nie „dwa ostatnie człony”: „co.uk” mają wszyscy
async function read(){
  const [venues,contacts,sent,team]=await Promise.all([
    LV.all(()=>SB.from('venues').select('id,portal_id,name,city,country_code,website,status').order('id')),
    LV.all(()=>SB.from('contacts').select('id,kind,venue_id,saunamaster_id,email,source_url,note,status,checked_at,optout_at,created_at,saunamasters(name)').order('id')),
    LV.all(()=>SB.from('claim_links').select('id,kind,venue_id,saunamaster_id,email,status,created_at,sent_at,expires_at,used_at,revoked_at,saunamasters(name)').order('created_at',{ascending:false}).order('id')),
    LV.all(()=>SB.from('venue_members').select('venue_id,profile_id').order('venue_id').order('profile_id'))]);
  const D={venues,contacts,sent,V:new Map(venues.map(v=>[v.id,v])),team:new Set(team.map(t=>t.venue_id)),of:new Map(),links:new Map(),no:new Set(contacts.filter(c=>c.status==='optout').map(c=>c.email))};
  const add=(m,k,x)=>m.has(k)?m.get(k).push(x):m.set(k,[x]);
  contacts.forEach(c=>{if(c.venue_id!=null) add(D.of,c.venue_id,c);}); sent.forEach(l=>{if(l.venue_id!=null) add(D.links,l.venue_id,l);});
  return D;
}
const name=(D,x)=>x.venue_id!=null?(D.V.get(x.venue_id)||{}).name||`Obiekt ${x.venue_id}`:x.saunamasters?x.saunamasters.name:'Usunięty wpis';
const place=(D,x)=>{const v=D.V.get(x.venue_id);return v?[v.city,LV.country(v.country_code)].filter(Boolean).join(', '):x.saunamaster_id!=null?'osoba':'';};
/* ten sam wybór co w bazie: ostatnio zatwierdzony adres, najpierw taki bez rezygnacji */
const chosen=(D,id)=>(D.of.get(id)||[]).filter(c=>c.status==='ok').sort((a,b)=>D.no.has(a.email)-D.no.has(b.email)||String(b.checked_at||'').localeCompare(String(a.checked_at||''))||b.id-a.id)[0];
/* Dlaczego tego obiektu nie ma na liście do wysyłki; '' = wolno. Rezygnacja z jednego adresu zamyka u nas cały obiekt. */
function refusal(D,v){
  const L=D.of.get(v.id)||[],c=chosen(D,v.id),l=(D.links.get(v.id)||[]).find(x=>x.status==='queued'||(x.status==='sent'&&Date.parse(x.expires_at)>Date.now()&&Date.now()-Date.parse(x.sent_at)<7*DAY));
  if(v.status!=='published') return 'Tego obiektu nie ma teraz na mapie.';
  if(D.team.has(v.id)) return 'Ten obiekt ktoś już prowadzi.';
  if(L.some(x=>x.status==='optout')||(c&&D.no.has(c.email))) return 'Odbiorca prosił, żeby nie pisać.';
  if(!c) return L.some(x=>x.status==='bounced')?'Wiadomość wróciła, potrzebny jest inny adres.':'Adres nie jest zatwierdzony.';
  return l?(l.status==='queued'?'Link już czeka na wysłanie.':'Link wysłany w ciągu ostatnich 7 dni.'):'';
}
const trial={get(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(Number.isInteger):[];}catch(e){return [];}},set(a){try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}};

/* ── WIDOK ── */
const mod=()=>LV.mods.linki;
const hit=(...s)=>LV.ascii(s.join(' ')).includes(LV.ascii(M.q.trim()));
const slice=L=>{const n=Math.max(1,Math.ceil(L.length/PER));M.page=Math.min(M.page,n);return L.slice((M.page-1)*PER,M.page*PER);};
const sendable=()=>M.D.venues.filter(v=>(M.D.of.has(v.id))&&!refusal(M.D,v));
const say=(c,h)=>{M.msg=h?LV.note(c,h):'';LV.put('#lvMsg',M.msg);};
function show(){
  const D=M.D,n=D.contacts.filter(c=>c.status==='new').length;
  LV.paint('linki',`${LV.head({crumb:'Zarządzanie',title:'Adresy i linki',sub:'Jednorazowe linki, którymi obiekty przejmują swoje wizytówki.',
      acts:M.tab==='adr'?`<label class="btn lk-file">${I.plus} Wczytaj plik<input type="file" accept=".json,application/json" data-lvi="file"></label><button class="btn" type="button" data-lv="add">Dodaj adres</button>`:M.tab==='send'?'<button class="btn" type="button" data-lv="preview">Zobacz wiadomość</button>':''})}
    ${LV.tabs([['adr','Adresy',n],['send','Wyślij linki'],['sent','Wysłane']],M.tab)}<div id="lvMsg" role="status">${M.msg}</div>
    <div class="lv-claim lk"><div class="card lv">${M.tab==='adr'?`<div class="tbar">${LV.search('Obiekt albo adres',M.q)}<select data-lvi="st" aria-label="Stan adresów">${LV.opts([['new','Do sprawdzenia'],['ok','Zatwierdzone'],['rejected','Odrzucone'],['bounced','Wiadomość wróciła'],['optout','Nie chcą wiadomości']],M.st)}</select></div>`:`<div class="tbar">${LV.search('Obiekt',M.q)}</div>`}<div id="lvList"></div></div>
    ${M.tab==='send'?'<div id="lvOff"></div><div class="lv-ans"></div>':''}</div>`);
  list();
}
function list(){
  const D=M.D,cnt=document.querySelector('#view .lv-tabs .cnt'),n=D.contacts.filter(c=>c.status==='new').length; if(cnt){cnt.textContent=n;cnt.hidden=!n;}
  if(M.tab==='adr'){
    const all=D.contacts.filter(c=>(c.status===M.st||M.done.has(c.id))&&hit(name(D,c),place(D,c),c.email));
    LV.put('#lvList',all.length?`<div class="qlist">${slice(all).map(adrRow).join('')}</div>${LV.pages(all.length,M.page,PER)}`:M.q?LV.empty('Nic nie pasuje','Spróbuj innej nazwy.'):M.st==='new'?LV.empty('Nic nie czeka','Nowe adresy z pliku albo wpisane ręcznie pojawią się tutaj.'):LV.empty('Brak adresów','Nie ma adresów w tym stanie.'));
  }else if(M.tab==='sent'){
    const all=D.sent.filter(l=>hit(name(D,l),place(D,l),l.email));
    LV.put('#lvList',all.length?`<div class="qlist">${slice(all).map(sentRow).join('')}</div>${LV.pages(all.length,M.page,PER)}`:M.q?LV.empty('Nic nie pasuje','Spróbuj innej nazwy.'):LV.empty('Nie ma jeszcze żadnych linków','Wysłane linki i to, co się z nimi stało, zobaczysz tutaj.'));
  }else sendList();
}
function adrRow(c){
  const D=M.D,v=D.V.get(c.venue_id),n=name(D,c),s=site(v&&v.website),h=c.email.split('@')[1],same=s&&sameSite(s,h),d=M.done.has(c.id),label=`${n}, ${c.email}`;
  return `<div class="q"><div class="av">${LV.flag(v&&v.country_code)||LV.ico(v?I.venue:I.user,19)}</div><div><h4>${esc(n)}</h4><div class="meta">${esc(place(D,c))}</div><div class="lk-mailto">${esc(c.email)}</div>
      <div class="lv-tags">${d||c.status!=='new'?tag(ST[c.status]):''}${v?s?same?`<span class="tag ok">${LV.ico(I.check,12)} ta sama domena co strona</span>`:`<span class="tag warn">${LV.ico(I.warn,12)} inna domena niż ${esc(s)}</span>`:'<span class="tag mute">obiekt nie ma strony</span>':''}</div>
      ${c.note?`<div class="meta">${esc(c.note)}</div>`:''}${LV.url(c.source_url)?`<a class="lv-a lk-src" href="${LV.url(c.source_url)}" target="_blank" rel="noopener nofollow">Zobacz na stronie ${esc(LV.host(c.source_url).split('/')[0])}</a>`:'<div class="meta">Nie wiadomo, skąd jest ten adres.</div>'}${c.optout_at?'<div class="meta">Odbiorca prosił, żeby nie pisać. Tego nie można cofnąć.</div>':''}</div>
    <div class="qa">${d?btn('undoAdr',c.id,'Cofnij',label):c.status==='new'?btn('bad',c.id,'Nie ten',label)+btn('good',c.id,'To ten adres',label,'pri'):c.optout_at?'':btn('again',c.id,c.status==='ok'?'Cofnij zatwierdzenie':'Sprawdź jeszcze raz',label)}</div></div>`;
}
const linkState=l=>l.status==='sent'&&Date.parse(l.expires_at)<=Date.now()?'expired':l.status;
const contactOf=l=>M.D.contacts.find(c=>c.email===l.email&&c.venue_id===l.venue_id&&c.saunamaster_id===l.saunamaster_id);
function sentRow(l){
  const D=M.D,n=name(D,l),s=linkState(l),c=contactOf(l),v=D.V.get(l.venue_id),d=M.done.has(l.id),live=['sent','expired'].includes(s),st=c&&['bounced','optout'].includes(c.status)?c.status:'';
  const when=s==='queued'?`zlecony ${LV.when(l.created_at)}`:s==='used'?`przejęte ${LV.when(l.used_at)}`:s==='revoked'?`unieważniony ${LV.when(l.revoked_at)}`:l.sent_at?`wysłany ${LV.when(l.sent_at)}${s==='sent'?`, ważny do ${fmtDate(l.expires_at)}`:''}`:`zlecony ${LV.when(l.created_at)}`;
  return `<div class="q"><div class="av">${LV.flag(v&&v.country_code)||LV.ico(v?I.venue:I.user,19)}</div><div><h4>${esc(n)}</h4><div class="lk-mailto">${esc(l.email)}</div><div class="meta">${when}</div>
      <div class="lv-tags">${tag(LINK[s]||LINK.failed)}${st?`<span class="tag ${ST[st][0]}">${LV.ico(ST[st][1],12)} ${st==='bounced'?'wiadomość wróciła':'nie chcą wiadomości'}</span>`:''}</div></div>
    <div class="qa">${d?btn('undoSent',l.id,'Cofnij',n):s==='queued'&&c?btn('pull',l.id,'Wycofaj',n):live&&c&&!st?btn('bounce',l.id,'Wiadomość wróciła',n)+btn('opt',l.id,'Nie chcą wiadomości',n):''}${s==='sent'&&!d?btn('kill',l.id,'Unieważnij',n):''}</div></div>`;
}
function sendList(){
  const D=M.D,open=mod().sendOpen,T=trial.get(),ok=sendable(),ids=new Set(ok.map(v=>v.id)); for(const i of [...M.pick]) if(!ids.has(i)||(!open&&!T.includes(i))) M.pick.delete(i);
  const all=ok.filter(v=>hit(v.name,v.city,LV.country(v.country_code),chosen(D,v.id).email)).sort((a,b)=>open?0:T.includes(b.id)-T.includes(a.id));
  LV.put('#lvList',`${open?`<div class="card-b lk-all"><button class="btn" type="button" data-lv="pick20">Zaznacz ${MAX}</button><button class="btn" type="button" data-lv="pick0">Odznacz</button></div>`:`<div class="card-b">${LV.note('info',`Treść i termin wiadomości nie są jeszcze zatwierdzone. Do tego czasu link wyślesz tylko do obiektów próbnych (najwyżej ${TRIAL}).`)}</div>`}
    ${all.length?`<div class="qlist">${slice(all).map(v=>{const t=T.includes(v.id),may=open||t,c=chosen(D,v.id),old=(D.links.get(v.id)||[]).find(l=>l.sent_at);
      return `<div class="q"><label class="lv-pick"><input type="checkbox" data-lvi="pick" data-id="${v.id}" ${M.pick.has(v.id)?'checked':''} ${may?'':'disabled'} aria-label="${esc(`Wyślij link: ${v.name}`)}"></label><div><h4>${esc(v.name)}${t&&!open?' <span class="tag info">próbny</span>':''}</h4><div class="meta">${esc([v.city,LV.country(v.country_code)].filter(Boolean).join(', '))} · ${LANG[langOf(v.country_code)]}${old?` · poprzedni link ${LV.when(old.sent_at)}`:''}</div><div class="lk-mailto">${esc(c.email)}</div></div>
        <div class="qa">${open?'':btn('trial',v.id,t?'Usuń z próbnych':'Oznacz jako próbny',v.name)}</div></div>`;}).join('')}</div>${LV.pages(all.length,M.page,PER)}`:M.q?LV.empty('Nic nie pasuje','Spróbuj innej nazwy.'):LV.empty('Nie ma do kogo wysłać','Najpierw zatwierdź adresy w zakładce „Adresy”.')}`);
  const off=D.venues.filter(v=>D.of.has(v.id)&&!ids.has(v.id)&&hit(v.name,v.city)), was=document.querySelector('#lvOff details');
  LV.put('#lvOff',off.length?`<div class="card lv"><div class="card-b"><details class="lv-day" ${was&&was.open?'open':''}><summary>Do nich nie wyślemy <span class="cnt">${off.length}</span></summary><ul class="lv-ul cl-facts">${off.map(v=>`<li>${esc(v.name)}<small>${esc(refusal(D,v))}</small></li>`).join('')}</ul></details></div></div>`:''); bar();
}
function bar(){const b=document.querySelector('.lv-ans'),n=M.pick.size;if(b) b.innerHTML=`<div class="lv-ans-b"><span class="lk-n" role="status">${n?`Wybrano ${n} z ${MAX}`:'Nikogo nie wybrano'}</span><button class="btn pri" type="button" data-lv="send" ${n&&!M.busy?'':'disabled'}>${M.busy?'Zapisywanie…':'Wyślij linki'}</button></div>`;}

/* ── ZMIANY ── */
async function call(fn,args){const {data:o}=await LV.run(SB.rpc(fn,args),{write:true});if(o&&o.ok===false) throw new LV.Err('check',(o.errors||[]).map(e=>e.msg).join(' ')||'Baza nie przyjęła zmiany.');return o||{};}
const bad=e=>{if(e.kind==='auth') LV.relogin();say('dan',esc(e.message));const m=document.getElementById('lvMsg');if(m) m.scrollIntoView({block:'nearest'});};
/* jedna zmiana naraz: drugie dotknięcie w trakcie zapisu nic nie robi */
async function act(fn){if(M.busy) return;M.busy=true;bar();try{await fn();}catch(e){bad(e);}finally{M.busy=false;if(cur==='linki'&&M.D) M.tab==='send'?bar():list();}}
const refresh=async()=>{const D=await read();M.D=D;};
const status=(c,s)=>call('set_contact_status',{p_id:c.id,p_status:s}).then(()=>{c.status=s;c.checked_at=new Date().toISOString();M.D.no=new Set(M.D.contacts.filter(x=>x.status==='optout').map(x=>x.email));});
const focus=(a,id)=>setTimeout(()=>{const b=document.querySelector(`#view [data-lv="${a}"][data-id="${id}"]`);if(b) b.focus({preventScroll:true});});
const set=(id,s,done)=>act(async()=>{const c=M.D.contacts.find(x=>x.id===+id),was=c.status;await status(c,s);done?M.done.set(c.id,was):M.done.delete(c.id);say('','');focus(done?'undoAdr':'good',c.id);});
/* Wycofanie z kolejki: baza kasuje niewysłany link, gdy adres przestaje być zatwierdzony. Zaraz potem zatwierdzamy go z powrotem. */
async function pull(L){for(const l of L){const c=contactOf(l);if(!c) continue;await status(c,'new');await status(c,'ok');}await refresh();}
const mark=(id,s)=>act(async()=>{const l=M.D.sent.find(x=>x.id===id),c=contactOf(l),was=c.status;await status(c,s);M.done.set(l.id,was);say('','');focus('undoSent',l.id);});

/* ── PLIK I ADRES RĘCZNIE ── */
const MAIL=/^[^\s@"'<>(),;:]+@[^\s@"'<>(),;:]+\.[a-z]{2,}$/i;
async function file(el){
  const f=el.files&&el.files[0]; if(!f) return; let rows=null;
  try{const j=f.size<5e6?JSON.parse(await f.text()):null;rows=Array.isArray(j)?j:j&&j.records;}catch(e){} el.value='';
  if(!Array.isArray(rows)) return say('dan','To nie jest plik z adresami.');
  const D=M.D,P=new Map(D.venues.filter(v=>v.portal_id!=null).map(v=>[v.portal_id,v.id])),seen=new Set(D.contacts.map(c=>`${c.venue_id} ${c.email}`)),out=[]; let have=0,unknown=0,none=0;
  for(const r of rows){const m=r&&typeof r.email==='string'?r.email.trim().toLowerCase():''; if(!MAIL.test(m)){none++;continue;}
    const id=P.get(r.portalId); if(id==null){unknown++;continue;} const k=`${id} ${m}`; if(seen.has(k)){have++;continue;} seen.add(k);
    out.push({portalId:r.portalId,email:m,sourceUrl:LV.url(r.sourceUrl)?r.sourceUrl:null,note:typeof r.note==='string'?r.note.slice(0,500):null,state:r.state==='ready'?'ready':null});}
  const li=[have?`${have} już jest na liście`:'',unknown?`${unknown} ${pl(unknown,'dotyczy obiektu, którego','dotyczą obiektów, których','dotyczy obiektów, których')} nie ma w bazie`:'',none?`${none} ${pl(none,'wiersz','wiersze','wierszy')} bez adresu`:''].filter(Boolean);
  const body=`<p><b>${out.length} ${pl(out.length,'nowy adres','nowe adresy','nowych adresów')}</b>${out.length?' trafi na listę. Do nikogo nic nie wysyłamy.':'.'}</p>${li.length?`<ul class="lv-ul">${li.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}`;
  if(!out.length) return void LV.modal({title:'Nie ma nic nowego',html:body,actions:[['','Zamknij']]});
  /* „ready” = adres instytucji znaleziony na stronie obiektu, w jego domenie. Baza zatwierdza takie od razu, jeśli człowiek na to pozwoli. */
  const sure=out.filter(r=>r.state).length,{r,v}=await LV.modal({title:'Wczytać adresy?',html:`${body}${sure?`<label class="lv-chk"><input type="checkbox" name="ready" checked> Zatwierdź od razu ${sure} ${pl(sure,'adres','adresy','adresów')} ze strony obiektu, w jego domenie</label>`:''}`,actions:[['','Anuluj'],['yes','Wczytaj','pri']]});
  if(r!=='yes') return; if(!v.ready) out.forEach(x=>{delete x.state;});
  return save(out);
}
const save=rows=>act(async()=>{let n=0;for(let i=0;i<rows.length;i+=1000) n+=(await call('import_contacts',{p_rows:rows.slice(i,i+1000)})).added||0;
  await refresh();M.tab='adr';M.st='new';M.q='';M.page=1;M.done.clear();const E=new Set(rows.map(r=>r.email)),k=M.D.contacts.filter(c=>c.status==='new'&&E.has(c.email)).length;M.msg=n?LV.note('ok',`Dodano ${n} ${pl(n,'adres','adresy','adresów')}. ${k?`Do sprawdzenia: ${k}.`:'Wszystkie są zatwierdzone.'}`):LV.note('info','Ten adres jest już na liście.');show();});
async function add(){
  let S=[];try{S=await LV.dict('masters');}catch(e){}
  const W=new Map(),put=(t,id,x)=>W.set(W.has(t)?`${t} (${id})`:t,x);
  M.D.venues.forEach(v=>put([v.name,v.city].filter(Boolean).join(', '),v.id,{venueId:v.id})); S.forEach(s=>put(`${s.name} (osoba)`,s.id,{saunamasterId:s.id}));
  let v={who:'',email:'',url:''},msg='';
  for(;;){
    const x=await LV.modal({title:'Dodaj adres',html:`${msg}<div class="f"><label for="lkW">Obiekt albo osoba</label><input id="lkW" name="who" list="lkL" value="${esc(v.who)}" autocomplete="off"><datalist id="lkL">${[...W.keys()].map(k=>`<option value="${esc(k)}"></option>`).join('')}</datalist></div>
      <div class="f"><label for="lkE">E-mail</label><input id="lkE" name="email" type="email" value="${esc(v.email)}" autocomplete="off"></div>
      <div class="f"><label for="lkU">Strona, na której jest podany</label><input id="lkU" name="url" type="url" inputmode="url" value="${esc(v.url)}" placeholder="https://" autocomplete="off"><div class="help">Tylko adres, który obiekt albo ta osoba sami podają jako kontakt.</div></div>`,actions:[['','Anuluj'],['yes','Dodaj','pri']]});
    if(x.r!=='yes') return; v=x.v; const w=W.get(v.who.trim()),m=v.email.trim().toLowerCase(),e=!w?'Wybierz obiekt albo osobę z listy.':!MAIL.test(m)?'Ten adres e-mail wygląda na niepełny.':!LV.url(v.url.trim())?'Napisz, skąd jest ten adres: wklej link do strony.':'';
    if(!e) return save([{...w,email:m,sourceUrl:v.url.trim()}]); msg=LV.note('dan',e);
  }
}

/* ── WYSYŁKA ── */
async function send(){
  const D=M.D,vs=[...M.pick].map(i=>D.V.get(i)).filter(Boolean); if(!vs.length||M.busy) return;
  const mail=v=>chosen(D,v.id).email,ids=new Set(vs.map(v=>v.id)),many=Object.values(vs.reduce((o,v)=>((o[mail(v)]=o[mail(v)]||[]).push(v),o),{})).filter(L=>L.length>1),box=new Set(vs.map(mail)),T=trial.get(),rest=sendable().filter(v=>!ids.has(v.id)&&box.has(mail(v))&&(mod().sendOpen||T.includes(v.id)));
  const by={};vs.forEach(v=>(by[langOf(v.country_code)]=by[langOf(v.country_code)]||[]).push(v)); const n=vs.length;
  const {r}=await LV.modal({title:`Wysłać ${links(n)}?`,html:`<p>Kto dostanie link, może przejąć wizytówkę. Sprawdź adresy.</p><ul class="lk-to">${vs.map(v=>`<li><b>${esc(v.name)}</b><span>${esc(chosen(D,v.id).email)}</span></li>`).join('')}</ul>${rest.length?LV.note('warn',`Ten sam adres ma też: ${rest.map(v=>esc(v.name)).join(', ')}. Zaznacz razem, a dostaną jedną wiadomość zamiast kilku.`):''}${many.map(L=>LV.note('info',`${L.length} ${pl(L.length,'obiekt ma','obiekty mają','obiektów ma')} wspólny adres i ${pl(L.length,'dostanie','dostaną','dostanie')} jedną wiadomość z osobnym linkiem do każdego. Podgląd pokazuje wersję dla jednego obiektu.`)).join('')}
    ${Object.entries(by).map(([l,L],i)=>`<details class="lv-day" ${i?'':'open'}><summary>Wiadomość ${LANG[l]} <span class="cnt">${L.length}</span></summary>${letter(L[0],l)}</details>`).join('')}`,actions:[['','Wróć'],['yes','Wyślij','pri']]});
  if(r!=='yes') return;
  return act(async()=>{
    let o; try{o=await call('queue_claim_links',{p_kind:'venue',p_ids:vs.map(v=>v.id)});}catch(e){if(e.kind!=='offline') throw e;return say('dan',`${esc(e.message)} Zajrzyj do „Wysłane”.`);}
    const q=o.queued||[],s=o.skipped||[]; M.pick.clear(); M.last=q; const h=`${q.length?`<b>${links(q.length)} ${pl(q.length,'czeka','czekają','czeka')} na wysłanie.</b> Dopóki nie ${pl(q.length,'wyjdzie, możesz go','wyjdą, możesz je','wyjdą, możesz je')} wycofać.`:'Nic nie zostało zlecone.'}${s.length?`<ul class="lv-ul">${s.map(x=>`<li>${esc((D.V.get(x.id)||{}).name||'Obiekt '+x.id)}: ${esc(x.msg)}</li>`).join('')}</ul>`:''}${q.length?'<div class="lv-add"><button class="btn" type="button" data-lv="undoSend">Cofnij</button></div>':''}`;
    M.msg=LV.note(q.length?'ok':'warn',h); try{await refresh();}finally{show();window.scrollTo(0,0);}
  });
}
const preview=()=>{const v=[...M.pick].map(i=>M.D.V.get(i))[0]||sendable()[0]||M.D.venues[0]||{name:'Nazwa obiektu',city:''};
  return LV.modal({title:'Wiadomość do obiektu',html:Object.keys(LANG).map((l,i)=>`<details class="lv-day" ${i?'':'open'}><summary>${LANG[l][0].toUpperCase()+LANG[l].slice(1)}</summary>${letter(v,l)}</details>`).join(''),actions:[['','Zamknij']]});};

/* ══ MODUŁ ══ */
LV.mods.linki={
  sendOpen:false, message, langOf,
  html:()=>LV.wait(),
  async mount(){
    const arg=this.arg; this.arg=null; Object.assign(M,{tab:arg&&['adr','send','sent'].includes(arg.tab)?arg.tab:'adr',st:'new',q:'',page:1,msg:'',busy:false,D:null}); M.pick.clear(); M.done.clear(); const n=++M.seq;
    try{await LV.dict('countries').catch(()=>{});const D=await read();if(n!==M.seq) return;M.D=D;show();}
    catch(e){if(n===M.seq) LV.paint('linki',`${LV.head({crumb:'Zarządzanie',title:'Adresy i linki'})}${LV.oops(e)}`);}
  },
  dirty:()=>false, discard(){M.D=null;M.seq++;},
  on:{
    tab:b=>{if(M.busy||M.tab===b.dataset.k) return;Object.assign(M,{tab:b.dataset.k,q:'',page:1,msg:''});M.done.clear();show();},
    q:e=>{M.q=e.value;M.page=1;LV.later(()=>M.D&&list(),200);}, st:e=>{M.st=e.value;M.page=1;M.done.clear();list();},
    page:b=>{M.page=+b.dataset.n;M.done.clear();list();window.scrollTo(0,0);},
    good:b=>set(b.dataset.id,'ok',true), bad:b=>set(b.dataset.id,'rejected',true), again:b=>set(b.dataset.id,'new',false), undoAdr:b=>set(b.dataset.id,M.done.get(+b.dataset.id)||'new',false),
    file, add, send, preview,
    pick:e=>{const id=+e.dataset.id;if(e.checked&&M.pick.size>=MAX){e.checked=false;return say('warn',`Naraz wyślesz najwyżej ${MAX} linków.`);}e.checked?M.pick.add(id):M.pick.delete(id);if(M.msg) say('','');bar();},
    pick20:()=>{const G=new Map(),e=v=>chosen(M.D,v.id).email;M.pick.clear();sendable().filter(v=>hit(v.name,v.city,LV.country(v.country_code),e(v))).forEach(v=>G.has(e(v))?G.get(e(v)).push(v):G.set(e(v),[v]));
      G.forEach(L=>{if(M.pick.size+L.length<=MAX||(L.length>MAX&&!M.pick.size)) L.slice(0,MAX).forEach(v=>M.pick.add(v.id));});list();}, /* obiekty z jedną skrzynką idą razem, bo baza robi z nich jedną wiadomość */ pick0:()=>{M.pick.clear();list();},
    trial:b=>{const id=+b.dataset.id,T=trial.get();if(!T.includes(id)&&T.length>=TRIAL) return say('warn',`Próbnych obiektów może być najwyżej ${TRIAL}.`);trial.set(T.includes(id)?T.filter(x=>x!==id):[...T,id]);say('','');list();focus('trial',id);},
    undoSend:()=>act(async()=>{await pull(M.D.sent.filter(l=>l.status==='queued'&&(M.last||[]).includes(l.venue_id)));const left=M.D.sent.filter(l=>l.status==='sent'&&(M.last||[]).includes(l.venue_id)).length;
      M.msg=left?LV.note('warn',`${links(left)} już ${pl(left,'wyszedł','wyszły','wyszło')}. Resztę wycofaliśmy.`):LV.note('ok','Wycofane. Nic nie wyjdzie.');show();}),
    pull:b=>act(async()=>{await pull([M.D.sent.find(l=>l.id===b.dataset.id)]);say('ok','Wycofane. Ta wiadomość nie wyjdzie.');}),
    bounce:b=>mark(b.dataset.id,'bounced'), opt:b=>mark(b.dataset.id,'optout'),
    undoSent:b=>act(async()=>{const l=M.D.sent.find(x=>x.id===b.dataset.id);await status(contactOf(l),M.done.get(l.id));M.done.delete(l.id);}),
    kill:async b=>{const l=M.D.sent.find(x=>x.id===b.dataset.id);if(!await LV.ask('Unieważnić link?',`<p>Link dla: <b>${esc(name(M.D,l))}</b> przestanie działać. Potem możesz wysłać nowy.</p>`,'Unieważnij','dan')) return;
      act(async()=>{try{await call('cancel_claim_link',{p_id:l.id});}catch(e){throw e.kind==='missing'?new LV.Err('missing','Unieważnianie wysłanych linków ruszy po aktualizacji bazy.'):e;}await refresh();say('ok','Link już nie działa.');});},
  },
};
})();
