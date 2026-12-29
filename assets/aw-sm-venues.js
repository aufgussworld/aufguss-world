/* aufguss.world: powiązania saunamistrz – obiekt (window.AWSmVenues). Jedno miejsce odczytu i zapisu dla panelu obiektu
   (venue-panel.html, zakładka „Saunamistrzowie”), profilu saunamistrza (saunamaster.html) i karty obiektu.
   Dołącz PO aw.js. Wygląd: assets/aw.css, klasy .aw-smv*.

   Zapis (localStorage aw_sm_venues_v1): { smId|email, home, venues:[{ id, since, status }] }, a przy kilku kontach lista takich zapisów.
     smId     imię i nazwisko (konta przykładowe), email: prawdziwe konto; home: id obiektu macierzystego albo null
     since    'RRRR' albo 'RRRR-MM', może być puste
     status   'pending' (czeka na obiekt) | 'confirmed' | 'declined'
              brak albo nieznany status czytamy jako 'pending': bez decyzji obiektu nikt nie trafia na kartę
     name     nazwa wyświetlana prawdziwego konta (bez niej obiekt nie wie, kogo potwierdza)
     by       'venue' przy osobie: dopisał ją obiekt, a ona sama nie ułożyła jeszcze listy (profil dokłada wtedy obiekty z kalendarza);
              'venue' przy pozycji: obiekt ukrył na karcie osobę ze swojego kalendarza, choć o nic nie prosiła
     demo     osoba wymyślona na potrzeby pokazu
   Osobno aw_sm_refused_v1 { id obiektu: [osoby] }: komu obiekt już raz odmówił. Zostaje, gdy saunamistrz usunie obiekt z listy i doda go ponownie.
   Kto co może: saunamistrz dodaje i usuwa obiekty oraz wskazuje macierzysty (account.html), status zmienia tylko obiekt albo administrator (tutaj).
   Docelowo tabela saunamaster_venues.

   API: forVenue(id), team(id), isDeclined(nazwa, id), ownVenues(nazwa), setStatus(kto, id, status), add(nazwa, id), conceal(nazwa, id), remove(kto, id),
        sinceText(since), cardHtml(id, { skip }), mountPanel(element, { id, onChange }) → { draw, hide }, onChange(fn). Zmiany zwracają { ok, gone, undo }.
        Konto saunamistrza: own.list(u), own.add(u, id), own.remove(u, id), own.setHome(u, id), own.setSince(u, id, rok); u: { name, email, live }. */
(function(){
  'use strict';
  const W = window, A = W.AW; if(!A) return;
  const KEY = 'aw_sm_venues_v1', RKEY = 'aw_sm_refused_v1', esc = A.esc, OBJ = W.AUFGUSS_OBJECTS || [], PEOPLE = W.AUFGUSS_PEOPLE || {}, EVENTS = W.AUFGUSS_EVENTS || [];
  /* powiązania, zanim ktoś zapisze własną listę: at = obiekty, home = macierzysty (bez home: nie wiemy, który), role = rola w pozostałych. Prawdziwa osoba jest tu tylko ze źródłem. */
  const EXAMPLES = {
    'Robert Zídek':{ at:['Infinit Sen'], home:'Infinit Sen' }, 'Dominika Szołtysek':{ at:['Wodny Park Tychy'], home:'Wodny Park Tychy' },   // źródło w people-data.js
    'Arek Dan':{ at:['Park Wodny "Trzy Fale" Słupsk','Suntago'], role:'rezydent' },   // rezydent obu obiektów (Kamil, 23.12.2026), macierzystego nie znamy
    'Jeremi Dygas':{ at:['Park Wodny "Trzy Fale" Słupsk','Endorfina SPA & Wellness'], role:'w zespole obiektu' },   // źródło: Kamil, 23.12.2026; trzyfale.slupsk.pl i radom-spa.pl
    'Martyna Rajca':{ at:['Park Wodny "Trzy Fale" Słupsk'], role:'rezydentka' }, 'Szymon Gilarski':{ at:['Park Wodny "Trzy Fale" Słupsk'], role:'rezydent' },   // źródło: Kamil, 23.12.2026; macierzystego nie znamy
    'Jakub Jakonis':{ at:['Aquapark Wrocław','Park Wodny "Trzy Fale" Słupsk'] },   // źródło: Kamil, 23.12.2026 i aquapark.wroc.pl; macierzystego nie znamy
    'Paulina Reszke':{ at:['Park Wodny "Trzy Fale" Słupsk'], home:'Park Wodny "Trzy Fale" Słupsk' },   // źródło: Kamil, 23.12.2026 i trzyfale.slupsk.pl
    'Dorota Stefańska':{ at:['Wanga Sauna & Spa','Park Wodny "Trzy Fale" Słupsk','ME Najwyższy poziom saunowania'], home:'Wanga Sauna & Spa', role:'rezydentka' },   // źródło: Kamil, 23.12.2026: pracuje w Wandze, rezyduje w Trzech Falach i w ME w Liwie
    ...(A.preview.samples ? { 'Hubert Halny':{ at:['Chochołowskie Termy','Termy Rzymskie','Satama Sauna Resort'], home:'Chochołowskie Termy' } } : {}),   // osoba wymyślona: tylko w podglądzie
    ...(A.preview.persona ? { 'Maciej Piczura':{ at:['Chochołowskie Termy'], home:'Chochołowskie Termy', status:'pending' } } : {}) };   // tylko na przykładowym koncie: prośba czeka na obiekt, więc karta obiektu nic nie pokazuje
  const SAMPLE = ['Osoba Przykładowa','Druga Osoba Przykładowa'];
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = { check:P('<path d="M4.5 12.5l5 5 10-11"/>'), close:A.ICON.close, user:A.ICON.user, undo:P('<path d="M8.5 5L4 9.5 8.5 14"/><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11H9"/>'),
    house:P('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5v10h12v-10"/>'), trash:P('<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7"/>') };
  const same = (a, b) => String(a)===String(b);
  const idOf = vid => { const o = OBJ.find(x=>same(x.id, vid)); return o ? o.id : vid; };   // numer obiektu w takim typie jak na mapie
  const plain = s => A.norm(String(s||'').replace(/ł/g,'l').replace(/Ł/g,'L').replace(/ß/g,'ss').replace(/[øØ]/g,'o'));

  /* ═════════ magazyn ═════════ */
  const statusOf = s => /^confirmed$/i.test(s||'') ? 'confirmed' : /^(declined|rejected)$/i.test(s||'') ? 'declined' : 'pending';
  const keyOf = r => r.smId ? 's:'+A.norm(r.smId) : 'e:'+String(r.email||'').toLowerCase();
  const valid = r => !!r && Array.isArray(r.venues) && !!(r.smId || r.email);
  function raw(){                                                              // jeden zapis, lista zapisów albo mapa { nazwa: zapis }
    let x = null; try{ x = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
    if(!x || typeof x!=='object') return [];
    const L = Array.isArray(x) ? x : Array.isArray(x.venues) ? [x] : Object.entries(x).map(([k, v])=>v && typeof v==='object' ? { ...(k.includes('@') ? { email:k } : { smId:k }), ...v } : null);
    return L.filter(r=>r && typeof r==='object');
  }
  function clean(r){                                                           // pozycja może być samym numerem; macierzysty zawsze jest na liście
    const venues = r.venues.map(v=>v && typeof v==='object' ? v : { id:v }).filter(v=>v.id!=null).map(v=>({ ...v, since:v.since||null, status:statusOf(v.status) }));
    if(r.home!=null && r.home!=='' && !venues.some(v=>same(v.id, r.home))) venues.unshift({ id:r.home, since:null, status:'pending' });
    return { ...r, home:r.home==null || r.home==='' ? null : r.home, venues };
  }
  let made = null;                                                             // powiązania startowe liczone raz: lista wydarzeń pyta o nie przy każdym wierszu
  function example(name){
    if(!made) made = new Map(Object.keys(EXAMPLES).map(k=>[A.norm(k), start(k)]));
    const x = made.get(A.norm(name)); return x ? { ...x, venues:x.venues.map(v=>({ ...v })) } : null;
  }
  function start(k){
    const x = EXAMPLES[k], id = n=>(A.findObject(n)||{}).id, ids = x.at.map(id).filter(v=>v!=null);
    return { smId:k, home:x.home ? id(x.home) : null, venues:ids.map(v=>({ id:v, since:null, status:x.status || 'confirmed', ...(x.role && !(x.home && v===id(x.home)) ? { role:x.role } : {}) })) };
  }
  function records(){                                                          // zapisane + przykładowe profile, których nikt jeszcze nie zmienił
    const seen = new Set(), pv = A.preview, L = raw().filter(valid).filter(r => pv.samples || !(r.demo || (r.smId && pv.has(r.smId)))).filter(r=>{ const k = keyOf(r); return !seen.has(k) && seen.add(k); }).map(clean);
    Object.keys(EXAMPLES).forEach(n=>{ if(!seen.has('s:'+A.norm(n))) L.push(example(n)); });
    return L;
  }
  function write(L){                                                           // false: przeglądarka nie zapisała
    try{
      if(!L.length){ localStorage.removeItem(KEY); return true; }
      const v = JSON.stringify(L.length===1 && valid(L[0]) ? L[0] : L); localStorage.setItem(KEY, v); return localStorage.getItem(KEY)===v;
    }catch(e){ return false; }
  }
  /* czyta magazyn tuż przed zapisem, więc zmiana z innej karty nie ginie; fn zwraca nowy zapis osoby albo null, gdy nie ma czego zmieniać */
  function update(who, fn){
    const L = raw(), key = keyOf(who), i = L.findIndex(r=>valid(r) && keyOf(r)===key);
    const next = fn(i<0 ? (who.smId && example(who.smId)) || { ...(who.smId ? { smId:who.smId } : { email:who.email }), ...(who.demo ? { demo:true } : { by:'venue' }), home:null, venues:[] } : clean(L[i]));
    if(!next) return { ok:false, gone:true };
    const empty = (next.by==='venue' || next.demo) && !next.venues.length;     // po wpisie zrobionym przez obiekt nie zostaje pusta lista
    if(empty){ if(i>=0) L.splice(i, 1); } else if(i<0) L.push(next); else L[i] = next;
    const ok = write(L); if(ok) emit(); return { ok };
  }
  /* zmiana jednej pozycji (obiekt vid u osoby who) z możliwością cofnięcia dokładnie tej pozycji */
  function change(who, vid, fn){
    let was = null, pos = -1, home = false, by; const id0 = { smId:who.smId, email:who.email, demo:who.demo };
    const r = update(id0, rec=>{ pos = rec.venues.findIndex(v=>same(v.id, vid)); was = pos<0 ? null : { ...rec.venues[pos] }; home = rec.home!=null && same(rec.home, vid); by = rec.by; return fn(rec, pos); });
    if(r.ok) r.undo = ()=>update(id0, rec=>{
      const L = rec.venues.slice(), i = L.findIndex(v=>same(v.id, vid));
      if(!was){ if(i<0) return null; L.splice(i, 1); } else if(i<0) L.splice(Math.min(pos, L.length), 0, was); else L[i] = { ...L[i], status:was.status };
      return { ...rec, ...(by ? { by } : {}), venues:L, home:!was && rec.home!=null && same(rec.home, vid) ? null : home && rec.home==null ? was.id : rec.home };
    });
    return r;
  }
  /* komu obiekt już raz odmówił */
  const refused = () => { try{ const x = JSON.parse(localStorage.getItem(RKEY)); return x && typeof x==='object' && !Array.isArray(x) ? x : {}; }catch(e){ return {}; } };
  const wasRefused = (key, vid) => [].concat(refused()[vid]||[]).includes(key);
  function markRefused(key, vid, on){
    const R = refused(), L = [].concat(R[vid]||[]).filter(k=>k!==key); if(on) L.push(key); if(L.length) R[vid] = L; else delete R[vid];
    try{ if(Object.keys(R).length) localStorage.setItem(RKEY, JSON.stringify(R)); else localStorage.removeItem(RKEY); }catch(e){}
  }
  function setStatus(who, vid, status){
    const key = keyOf(who), before = wasRefused(key, vid);
    const r = change(who, vid, (rec, i)=>i<0 ? null : { ...rec, venues:rec.venues.map((v, k)=>k===i ? { ...v, status } : v) });
    if(r.ok){ markRefused(key, vid, status==='declined'); const back = r.undo; r.undo = ()=>{ const x = back(); if(x.ok) markRefused(key, vid, before); return x; }; }
    return r;
  }
  const remove = (who, vid, fin=x=>x) => change(who, vid, (rec, i)=>i<0 ? null : fin({ ...rec, home:rec.home!=null && same(rec.home, vid) ? null : rec.home, venues:rec.venues.filter((v, k)=>k!==i) }));
  const enter = (name, vid, item) => change({ smId:name }, vid, (rec, i)=>({ ...rec, venues:i<0 ? [...rec.venues, { id:idOf(vid), since:null, ...item }] : rec.venues.map((v, k)=>k===i ? { ...v, status:item.status } : v) }));
  const add = (name, vid) => enter(name, vid, { status:'confirmed' });         // dopisany przez obiekt jest od razu potwierdzony
  const conceal = (name, vid) => enter(name, vid, { status:'declined', by:'venue' });   // osoba z kalendarza obiektu, której obiekt nie chce na karcie

  /* konto saunamistrza: każda zmiana dotyczy jednej pozycji i czyta magazyn tuż przed zapisem, więc nie cofa decyzji obiektów.
     Gdy sam doda, usunie albo wskaże obiekt, lista staje się jego własna (znika by). Macierzystego nie zgadujemy. */
  const accOf = u => u.live ? { email:u.email } : { smId:u.name };
  const nameOn = u => A.mine.who(u).name || '';                                // prawdziwe konto: nazwisko z portalu dopiero po potwierdzeniu osoby
  const signed = (u, rec, took) => { const n = u.live ? nameOn(u) : '', r = { ...rec, ...(n ? { name:n } : {}) }; if(took) delete r.by; return r; };
  const own = {
    list(u){                                                                   // obiekt, który odmówił, nie jest macierzysty
      const k = keyOf(accOf(u)), r = records().find(x=>keyOf(x)===k); if(!r) return { home:null, venues:[], partial:false };
      return { home:r.venues.some(v=>same(v.id, r.home) && v.status!=='declined') ? r.home : null, venues:r.venues, partial:r.by==='venue' };
    },
    add:(u, vid) => change(accOf(u), vid, (rec, i)=>i>=0 ? null : signed(u, { ...rec, home:rec.venues.length ? rec.home : idOf(vid), venues:[...rec.venues, { id:idOf(vid), since:null, status:'pending' }] }, true)),
    remove:(u, vid) => remove(accOf(u), vid, rec=>signed(u, rec, true)),
    setSince:(u, vid, since) => change(accOf(u), vid, (rec, i)=>i<0 ? null : signed(u, { ...rec, venues:rec.venues.map((v, k)=>k===i ? { ...v, since:since||null } : v) })),
    setHome(u, vid){
      let was = null, by; const put = (id, back) => update(accOf(u), rec=>{ if(id!=null && !rec.venues.some(v=>same(v.id, id) && v.status!=='declined')) return null; if(!back){ was = rec.home; by = rec.by; } return { ...signed(u, rec, true), ...(back && by ? { by } : {}), home:id==null ? null : idOf(id) }; });
      const r = put(vid); if(r.ok) r.undo = ()=>put(was, true); return r;
    } };

  /* zmiany: w tej karcie, w innej karcie i po powrocie przyciskiem „Wstecz” */
  const subs = []; const emit = src => subs.forEach(f=>f(src||'self'));
  W.addEventListener('storage', e=>{ if(e.key===KEY || e.key===RKEY || e.key===null) emit('storage'); });
  W.addEventListener('pageshow', e=>{ if(e.persisted) emit('storage'); });

  /* ═════════ osoby ═════════ */
  const person = n => (PEOPLE.saunamistrzowie||[]).find(p=>A.norm(p.name)===A.norm(n)) || A.allPeople().find(p=>A.norm(p.name)===A.norm(n)) || null;
  const eventName = n => EVENTS.some(e=>(e.masters||[]).some(m=>A.norm(m.name)===A.norm(n)));
  const maskMail = m => { const [a, d] = String(m).split('@'); return `${a.slice(0, 1)}…@${d||''}`; };   // obiekt nie widzi pełnego adresu
  const sessionName = r => { const Au = W.AufgussAuth, me = r.email && Au && Au.isLoggedIn() ? Au.current() : null; return me && String(me.email||'').toLowerCase()===String(r.email).toLowerCase() ? nameOn(me) : ''; };
  function describe(r){
    const p = r.smId ? person(r.smId) : null, name = String(r.smId || sessionName(r) || (A.mine.db ? '' : r.name) || '').trim();   // nowa baza: podpis zapisany w przeglądarce niczego nie dowodzi
    return { who:{ smId:r.smId, email:r.email, demo:r.demo }, key:keyOf(r), demo:!!r.demo || !!(p && p.demo), live:!r.smId, partial:r.by==='venue', name, label:(A.shownName ? A.shownName(name) : name) || 'Konto bez podanego nazwiska', mail:r.smId ? '' : maskMail(r.email),
      href:r.smId && !r.demo && (p || eventName(r.smId)) ? (p && p.href && /^saunamaster/.test(p.href) ? p.href : A.masterHref(r.smId)) : '', flag:p ? p.flag : '', country:p ? p.country : '', rank:p && p.rank, rankLabel:p && p.rankLabel };
  }
  function forVenue(vid){
    return records().map(r=>{ const v = r.venues.find(x=>same(x.id, vid)); return v ? { ...describe(r), since:v.since, status:v.status, role:v.role || '', hidden:v.status==='declined' && v.by==='venue', again:v.status==='pending' && wasRefused(keyOf(r), vid), home:v.status!=='declined' && r.home!=null && same(r.home, vid) } : null; }).filter(Boolean)
      .sort((a, b)=>(b.home-a.home) || (b.rank||0)-(a.rank||0) || a.label.localeCompare(b.label, 'pl'));
  }
  const team = vid => forVenue(vid).filter(x=>x.status==='confirmed' && x.name);   // publicznie: tylko potwierdzeni i tylko z nazwiskiem
  const isDeclined = (name, vid) => forVenue(vid).some(x=>x.status==='declined' && !x.live && A.norm(x.name)===A.norm(name));   // konto o takim samym nazwisku nie ukrywa osoby z kalendarza
  /* lista ułożona przez saunamistrza (dla profilu) albo null, gdy nie ma zapisu; .partial: dopisał go tylko obiekt */
  function ownVenues(name){
    const r = raw().filter(valid).map(clean).find(x=>{ const n = x.smId || sessionName(x); return n && A.norm(n)===A.norm(name); }); if(!r) return null;
    const L = r.venues.map(v=>({ ...v, is_home:v.status!=='declined' && r.home!=null && same(v.id, r.home) })); L.partial = r.by==='venue'; return L;
  }
  const MONTHS = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  function sinceText(s){ const m = /^(\d{4})(?:-(\d{2}))?/.exec(String(s||'')); return !m ? '' : m[2] && MONTHS[m[2]-1] ? `od ${MONTHS[m[2]-1]} ${m[1]}` : `od ${m[1]} r.`; }

  /* ═════════ karta obiektu: potwierdzony zespół ═════════ */
  function cardHtml(vid, { skip=[], title='W zespole obiektu' }={}){
    const no = skip.map(A.norm), L = team(vid).filter(x=>!no.includes(A.norm(x.name))); if(!L.length) return '';
    return `<div class="aw-smv-team"><h3>${esc(title)}</h3><ul>${L.map(x=>{
      const t = `${x.flag ? A.flag(x.flag, '') : ''}<span class="nm">${esc(x.label)}</span>${x.demo ? '<span class="aw-smv-tag">przykład</span>' : ''}<span class="rl">${esc([x.role, x.home ? 'obiekt macierzysty' : '', sinceText(x.since)].filter(Boolean).join(', '))}</span>`;
      return `<li>${x.href ? `<a href="${esc(x.href)}">${t}</a>` : `<span class="aw-smv-team__i">${t}</span>`}</li>`; }).join('')}</ul></div>`;
  }

  /* ═════════ panel obiektu: decyzje i zespół ═════════ */
  let seq = 0; const HINT = 'Wpisz co najmniej 2 litery i wybierz osobę z listy.';
  function mountPanel(root, { id:vid, onChange:changed }={}){
    if(!root) return null;
    const u = 'smv'+(++seq), o = OBJ.find(x=>same(x.id, vid)), $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    root.innerHTML = `<div class="aw-smv-wrap">
      <p class="aw-sr" role="status" data-say></p>
      <div class="aw-smv-bar" data-bar hidden><p id="${u}T"></p><button type="button" class="aw-smv-bar__u" data-undo aria-describedby="${u}T">${ICON.undo}Cofnij</button><button type="button" class="aw-smv-bar__x" data-hide aria-label="Zamknij komunikat">${ICON.close}</button></div>
      <div class="aw-smv">
      <div class="aw-smv__lists" data-lists></div>
      <section class="aw-smv__add" aria-labelledby="${u}H">
        <h3 class="aw-smv__h" id="${u}H">Dopisz saunamistrza</h3>
        <p class="aw-smv__p" id="${u}P">Osoba, którą dopiszesz, jest od razu potwierdzona.</p>
        <div class="aw-field aw-smv-find"><label for="${u}Q">Imię i nazwisko</label>
          <div class="aw-ts"><input class="aw-input" id="${u}Q" type="text" role="combobox" autocomplete="off" spellcheck="false" aria-expanded="false" aria-controls="${u}L" aria-autocomplete="list" aria-describedby="${u}P ${u}I ${u}E">
            <div class="aw-ts__res"><div role="listbox" id="${u}L" aria-label="Saunamistrzowie w portalu"></div><p class="aw-ts__empty" role="status" hidden></p></div></div>
          <p class="aw-smv-hint" id="${u}I">${HINT}</p><p class="aw-smv-err" id="${u}E" role="alert" hidden></p></div>
        <div data-cal></div>
      </section>
      <div class="aw-smv-note" data-note></div>
      </div>
    </div>`;
    const lists = $('[data-lists]'), say = $('[data-say]'), bar = $('[data-bar]'), undoB = $('[data-undo]'), q = $(`#${u}Q`), res = $('.aw-ts__res'), opts = $(`#${u}L`), none = $('.aw-ts__empty'), err = $(`#${u}E`), hint = $(`#${u}I`);
    let rows = [], undo = null;

    /* listy */
    const meta = x => [x.home ? `<span class="aw-smv-row__k">${ICON.house}Obiekt macierzysty</span>` : '', x.since ? `<span>${esc(sinceText(x.since))}</span>` : '', x.again ? '<span>Ta prośba była już raz odrzucona</span>' : ''].filter(Boolean).join('');
    const noName = x => x.name || x.status==='declined' ? '' : `<p class="aw-smv-row__i">${x.status==='pending' ? 'Ta osoba nie podała nazwiska, więc nie da się jej potwierdzić. Gdy uzupełni je w swoim koncie, pojawi się tu przycisk „Potwierdź”.' : 'Na karcie pojawi się, gdy uzupełni nazwisko w swoim koncie.'}</p>`;
    const from = x => x.live ? `Konto w portalu, ${esc(x.mail)}` : x.demo ? 'Wymyślona osoba, tylko do pokazu' : esc([x.country, x.rank ? `ranga ${ROMAN[x.rank]||x.rank}${x.rankLabel ? ` ${x.rankLabel}` : ''}` : ''].filter(Boolean).join(', ')) || 'Profil w portalu';
    const btn = (act, cls, ico, txt, x) => `<button type="button" class="${cls}" data-act="${act}">${ico}<span>${txt}</span><span class="aw-sr">: ${esc(x.label)}</span></button>`;
    function row(x){
      const m = meta(x);
      return `<li class="aw-smv-row" data-key="${esc(x.key)}">
        ${x.rank ? `<span class="aw-plate aw-plate--rank" aria-hidden="true">${ROMAN[x.rank]||x.rank}</span>` : `<span class="aw-plate aw-plate--rank aw-smv-row__u" aria-hidden="true">${ICON.user}</span>`}
        <div class="aw-smv-row__b"><p class="aw-smv-row__n">${x.href ? `<a href="${esc(x.href)}">${esc(x.label)}</a>` : esc(x.label)}${x.demo ? ' <span class="aw-smv-tag">przykład</span>' : ''}</p>
          <p class="aw-smv-row__s">${x.flag ? A.flag(x.flag, '') : ''}<span>${from(x)}</span></p>${m ? `<p class="aw-smv-row__m">${m}</p>` : ''}${noName(x)}</div>
        <div class="aw-smv-row__a">${x.status==='pending' ? (x.name ? btn('confirmed', 'aw-btn aw-btn--sm', ICON.check, 'Potwierdź', x) : '')+btn('declined', 'aw-btn aw-btn--secondary aw-btn--sm', ICON.close, 'Odrzuć', x)
          : x.hidden ? btn('shown', 'aw-btn aw-btn--secondary aw-btn--sm', ICON.undo, 'Pokazuj na karcie', x) : x.status==='declined' ? btn('pending', 'aw-btn aw-btn--secondary aw-btn--sm', ICON.undo, 'Cofnij odrzucenie', x) : btn('out', 'aw-smv-link', ICON.trash, 'Usuń z zespołu', x)}</div></li>`;
    }
    const group = (title, L, { cls='', text='' }={}) => L.length ? `<section class="aw-smv__grp" aria-labelledby="${u}${cls}"><h3 class="aw-smv__h" id="${u}${cls}" tabindex="-1">${title} <span class="aw-plate aw-plate--count${cls==='W' ? ' is-wait' : ''}">${L.length}</span></h3>${text ? `<p class="aw-smv__p">${text}</p>` : ''}<ul class="aw-smv__list">${L.map(row).join('')}</ul></section>` : '';
    function draw(){
      const f = document.activeElement, li = f && lists.contains(f) ? f.closest('[data-key]') : null, keep = li && [li.dataset.key, f.dataset.act];
      rows = forVenue(vid); const by = s => rows.filter(x=>x.status===s), W_ = by('pending'), T_ = by('confirmed'), D_ = by('declined'), H_ = D_.filter(x=>x.hidden).length;
      lists.innerHTML = !rows.length
        ? `<div class="aw-smv__empty"><h3 class="aw-smv__h" tabindex="-1">Nikt jeszcze nie dopisał tego obiektu</h3><p>Saunamistrz dodaje obiekt w swoim koncie, w części „Gdzie prowadzisz ceremonie”. Wtedy jego prośba pojawi się tutaj, a Ty ją potwierdzisz albo odrzucisz.</p><p>Nie musisz czekać: dopisz swoich saunamistrzów w polu „Dopisz saunamistrza”.</p></div>`
        : (W_.length ? group('Czekają na Twoją decyzję', W_, { cls:'W', text:'Potwierdź, jeśli ta osoba prowadzi u Was ceremonie. Trafi na kartę obiektu, ale nie dostanie dostępu do panelu.' }) : '<p class="aw-smv__p aw-smv__calm">Nikt nie czeka na potwierdzenie.</p>')
          + group('W zespole', T_, { cls:'T' }) + group(!H_ ? 'Odrzucone' : H_===D_.length ? 'Ukryte na karcie' : 'Odrzucone i ukryte', D_, { cls:'D', text:`Nie pokazujemy tych osób wśród saunamistrzów na karcie obiektu ani Waszego obiektu na ich profilach.${D_.some(inCal) ? ' W wydarzeniach i planie ceremonii ich nazwiska zostają.' : ''}` });
      drawCal(); drawNote(); if(changed) changed({ pending:W_.length, team:T_.length, declined:D_.length });
      if(keep){ const l = find(keep[0]), b = l && (l.querySelector(`[data-act="${keep[1]}"]`) || l.querySelector('[data-act]')); if(b) b.focus(); }
    }
    const find = key => $$('[data-key]').find(x=>x.dataset.key===key);
    function drawNote(){
      const sample = rows.some(x=>x.demo), fake = rows.filter(x=>x.demo || (PEOPLE.saunamistrzowie||[]).some(p=>p.demo && A.norm(p.name)===A.norm(x.name))).length;   // osoby wymyślone, tylko w podglądzie i na koncie pokazowym
      $('[data-note]').innerHTML = `<p><b>Wersja pokazowa.</b> ${!fake ? '' : fake<rows.length ? 'Część osób na liście jest wymyślona. ' : 'Osoby na liście są wymyślone. '}Decyzje zapisują się tylko w tej przeglądarce i nikogo nie powiadamiamy.</p>
        ${sample ? '<button type="button" class="aw-smv-link" data-sample="off">Usuń wymyślone osoby</button>' : !A.preview.samples ? '' : '<button type="button" class="aw-smv-link" data-sample="on">Pokaż dwie przykładowe prośby</button>'}`;
    }
    /* osoby z kalendarza obiektu: karta pokazuje je bez potwierdzania. Podpowiadamy te, których nie ma na liście (bez zawodników i sędziów turniejów) */
    const hereRe = /^(rezydent|rezydentka|prowadzący|prowadząca|gość)$/, rowOf = n => rows.find(x=>!x.live && A.norm(x.name)===A.norm(n));
    const cal = new Map(); EVENTS.forEach(e=>{ const eo = e.venue && A.findObject(e.venue.name); if(!eo || !same(eo.id, vid)) return; (e.masters||[]).forEach(x=>{ const k = A.norm(x.name), was = cal.get(k), here = hereRe.test(x.role); if(!was || /^rezydent/.test(x.role) || (here && !was.here)) cal.set(k, { n:x.name, role:x.role, here }); }); });
    const inCal = x => x.live ? null : cal.get(A.norm(x.name));
    function drawCal(){
      const L = [...cal].filter(([k, x])=>x.here && !rowOf(x.n) && !rows.some(y=>y.live && y.status!=='declined' && A.norm(y.name)===k)).map(([, x])=>x);
      $('[data-cal]').innerHTML = L.length ? `<h4 class="aw-smv-cal__h">Są w kalendarzu obiektu</h4><p class="aw-smv__p">Widać te osoby na karcie, bo występują w Waszych wydarzeniach.</p><ul class="aw-smv-cal">${L.map(x=>`<li data-n="${esc(A.norm(x.n))}"><span><b>${esc(x.n)}</b><span>${esc(x.role)}</span></span><button type="button" class="aw-btn aw-btn--secondary aw-btn--sm" data-add="${esc(x.n)}">Dopisz<span class="aw-sr">: ${esc(x.n)}</span></button><button type="button" class="aw-smv-link" data-conceal="${esc(x.n)}">Nie pokazuj na karcie<span class="aw-sr">: ${esc(x.n)}</span></button></li>`).join('')}</ul>` : '';
    }

    /* komunikat z cofnięciem */
    const tell = t => { say.textContent = ''; setTimeout(()=>{ say.textContent = t; }, 30); };
    function show(text, back){ undo = back||null; $(`#${u}T`).textContent = text; undoB.hidden = !undo; bar.hidden = false; root.classList.add('has-bar'); tell(text); (undo ? undoB : bar.querySelector('[data-hide]')).focus({ preventScroll:true }); }
    function hide(){ bar.hidden = true; undo = null; root.classList.remove('has-bar'); }
    document.addEventListener('keydown', e=>{                                    // Esc zamyka komunikat; najpierw jednak okno, menu albo podpowiedzi
      if(e.key!=='Escape' || bar.hidden || !root.isConnected || isOpen() || document.querySelector('.aw-modal-bg.is-open,.aw-sheet.is-open')) return;
      const inside = bar.contains(document.activeElement); hide(); if(inside) next();
    }, true);
    function next(){ const b = lists.querySelector('[data-act="confirmed"]') || lists.querySelector('h3'); if(b) b.focus(); }
    function done(r, text){
      draw();
      if(r.ok) show(text, r.undo); else show(r.gone ? 'Tej osoby nie ma już na liście, bo usunęła obiekt w swoim koncie.' : 'Zmiana się nie zapisała, bo pamięć przeglądarki jest pełna albo wyłączona.');
    }
    undoB.addEventListener('click', ()=>{ if(!undo) return; const f = undo, r = f.fn(); draw(); hide(); tell(r.ok ? 'Cofnięto.' : 'Nie udało się cofnąć.'); const l = find(f.key) || $$('[data-n]').find(x=>'s:'+x.dataset.n===f.key), b = l && l.querySelector('button'); if(b) b.focus(); else next(); });
    $('[data-hide]').addEventListener('click', ()=>{ hide(); next(); });
    const act = (x, r, text) => done(r.ok ? { ...r, undo:{ fn:r.undo, key:x.key } } : r, text);

    const SAY = { confirmed:n=>`Potwierdzono: ${n}.`, declined:n=>`Odrzucono: ${n}.`, pending:n=>`Znów czeka na decyzję: ${n}.` };
    lists.addEventListener('click', e=>{
      const b = e.target.closest('[data-act]'); if(!b) return; const x = rows.find(r=>r.key===b.closest('[data-key]').dataset.key); if(!x) return;
      if(b.dataset.act==='out') ask(x); else if(b.dataset.act==='shown') act(x, remove(x.who, vid), `Znów widać na karcie: ${x.label}.`); else act(x, setStatus(x.who, vid, b.dataset.act), SAY[b.dataset.act](x.label));
    });
    function put(name){ const x = rowOf(name) || { key:'s:'+A.norm(name) }; q.value = ''; shut(); act(x, x.who ? setStatus(x.who, vid, 'confirmed') : add(name, vid), `Dopisano do zespołu: ${name}.`); }
    root.addEventListener('click', e=>{
      const a = e.target.closest('[data-add]'); if(a){ put(a.dataset.add); return; }
      const h = e.target.closest('[data-conceal]'); if(h){ const n = h.dataset.conceal; act({ key:'s:'+A.norm(n) }, conceal(n, vid), `Nie pokazujemy na karcie: ${n}.`); return; }
      const s = e.target.closest('[data-sample]'); if(!s) return;
      const on = s.dataset.sample==='on', ok = on ? sampleOn() : sampleOff(); hide(); draw();
      if(!ok) return show('Zmiana się nie zapisała, bo pamięć przeglądarki jest pełna albo wyłączona.');
      tell(on ? 'Dodano dwie przykładowe prośby.' : 'Usunięto wymyślone osoby.'); next(); if(on) lists.scrollIntoView({ block:'nearest' });
    });
    function sampleOn(){ const id = o ? o.id : vid; return SAMPLE.map((n, i)=>update({ smId:n, demo:true }, r=>({ ...r, home:i && r.home==null ? id : r.home, venues:[...r.venues.filter(v=>!same(v.id, vid)), { id, since:i ? '2024-09' : null, status:'pending' }] }))).every(r=>r.ok); }
    function sampleOff(){ return rows.filter(x=>x.demo).map(x=>remove(x.who, vid)).every(r=>r.ok); }

    /* usunięcie z zespołu: okno z potwierdzeniem */
    const bg = document.createElement('div'); bg.className = 'aw-modal-bg'; bg.innerHTML = `<div class="aw-modal aw-smv-ask" role="alertdialog" aria-modal="true" aria-labelledby="${u}MH" aria-describedby="${u}MT"><h2 id="${u}MH">Usunąć z zespołu?</h2><p id="${u}MT"></p><div class="aw-smv-ask__a"><button type="button" class="aw-btn" data-yes>Usuń z zespołu</button><button type="button" class="aw-btn aw-btn--secondary" data-close-modal>Zostaw</button></div></div>`;
    document.body.appendChild(bg); let asked = null;
    function ask(x){ asked = x; const c = inCal(x);
      bg.querySelector(`#${u}MT`).innerHTML = `${!c ? `<b>${esc(x.label)}</b> zniknie z karty obiektu, a Wasz obiekt z profilu tej osoby.`
        : `<b>${esc(x.label)}</b> zostanie na karcie obiektu, dopóki jest w Waszych wydarzeniach.${c.here ? ' Żeby to zmienić, po usunięciu wybierz „Nie pokazuj na karcie” na liście „Są w kalendarzu obiektu”.' : ''}${x.partial ? '' : ' Wasz obiekt zniknie z profilu tej osoby.'}`}${x.home ? ' To jej obiekt macierzysty: zostanie bez niego, dopóki nie wskaże innego.' : ''}`; A.openModal(bg, { initialFocus:'[data-close-modal]' }); }
    bg.querySelector('[data-yes]').addEventListener('click', ()=>{ const x = asked; if(!x) return; asked = null; A.closeModal(bg); act(x, remove(x.who, vid), `Usunięto z zespołu: ${x.label}.${inCal(x) ? ' Zostaje na karcie, bo jest w kalendarzu.' : ''}`); });

    /* wyszukiwarka saunamistrzów */
    let found = [], cur = -1;
    const pool = (()=>{ const m = new Map(), put_ = (n, p)=>{ if(n && !m.has(A.norm(n))) m.set(A.norm(n), { name:n, p, s:plain(n) }); };
      ['saunamistrzowie','szkoleniowcy'].forEach(g=>(PEOPLE[g]||[]).forEach(p=>put_(p.name, p))); EVENTS.forEach(e=>(e.masters||[]).forEach(x=>{ if(x.role!=='sędzia') put_(x.name, person(x.name)); })); return [...m.values()]; })();
    const stateOf = n => { const x = rowOf(n); return !x ? '' : x.hidden ? 'hidden' : x.status; };
    const setErr = t => { err.textContent = t; err.hidden = !t; hint.hidden = !!t; hint.classList.remove('is-on'); if(t) q.setAttribute('aria-invalid', 'true'); else q.removeAttribute('aria-invalid'); };
    const isOpen = () => res.classList.contains('is-open');
    function shut(){ res.classList.remove('is-open'); q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); cur = -1; }
    function mark(i){ cur = i; [...opts.children].forEach((b, k)=>{ b.classList.toggle('is-active', k===i); b.setAttribute('aria-selected', String(k===i)); if(k===i) b.scrollIntoView({ block:'nearest' }); }); if(i<0) q.removeAttribute('aria-activedescendant'); else q.setAttribute('aria-activedescendant', `${u}O${i}`); }
    function search(){
      const s = plain(q.value), w = s.split(' ').filter(Boolean); setErr(''); if(s.length<2) return shut();
      const all = pool.filter(x=>w.every(k=>(' '+x.s).includes(' '+k))).sort((a, b)=>a.name.localeCompare(b.name, 'pl')); found = all.slice(0, 6);
      const NOTE = { confirmed:', już w zespole', pending:', czeka na Twoją decyzję', declined:', wcześniej odrzucone', hidden:', ukryte na karcie' };
      opts.innerHTML = found.map((x, i)=>{ const st = stateOf(x.name), p = x.p; return `<button type="button" class="aw-ts__item" role="option" tabindex="-1" id="${u}O${i}" aria-selected="false" data-i="${i}"${st==='confirmed' ? ' aria-disabled="true"' : ''}><b>${esc(x.name)}</b><span class="s">${p && p.flag ? A.flag(p.flag, '') : ''}<span>${esc([p && p.country, p && p.rankLabel].filter(Boolean).join(', ') || 'Z kalendarza portalu')}${NOTE[st]||''}</span></span></button>`; }).join('');
      none.hidden = !!all.length && all.length===found.length; none.textContent = !all.length ? 'Nie ma takiej osoby w portalu. Poproś ją, żeby założyła konto i dodała Wasz obiekt. Prośba pojawi się tutaj.' : all.length>found.length ? `Jeszcze ${all.length-found.length}. Wpisz więcej, żeby zawęzić listę.` : '';
      const was = isOpen(); res.classList.add('is-open'); q.setAttribute('aria-expanded', 'true'); mark(-1);
      if(!was && res.getBoundingClientRect().bottom>W.innerHeight-72) q.closest('.aw-smv-find').scrollIntoView({ block:'start' });   // na telefonie podpowiedzi nie chowają się pod dolnym menu
    }
    const pick = x => { if(stateOf(x.name)==='confirmed') setErr('Ta osoba jest już w zespole.'); else put(x.name); };
    q.addEventListener('input', search); q.addEventListener('focus', ()=>{ if(q.value.trim().length>1) search(); });
    q.addEventListener('keydown', e=>{
      let n = found.length;
      if((e.key==='ArrowDown' || e.key==='ArrowUp') && isOpen() && n){ e.preventDefault(); mark(e.key==='ArrowDown' ? (cur+1)%n : (cur<=0 ? n : cur)-1); }
      else if(e.key==='Escape' && isOpen()){ e.preventDefault(); shut(); }
      else if(e.key==='Enter'){ e.preventDefault(); if(!q.value.trim()) return; if(plain(q.value).length<2){ setErr(''); hint.classList.add('is-on'); tell(HINT); return; } if(!isOpen()){ search(); n = found.length; } const x = isOpen() && (cur>=0 ? found[cur] : n===1 ? found[0] : null); if(x) pick(x); else setErr(n ? 'Wybierz osobę z podpowiedzi.' : 'Nie ma takiej osoby w portalu.'); }
    });
    opts.addEventListener('mousedown', e=>e.preventDefault());                   // pole nie traci fokusu przed wyborem
    opts.addEventListener('click', e=>{ const b = e.target.closest('[data-i]'); if(b) pick(found[+b.dataset.i]); });
    q.closest('.aw-ts').addEventListener('focusout', ()=>setTimeout(()=>{ if(!q.closest('.aw-ts').contains(document.activeElement)) shut(); }, 120));

    subs.push(src=>{ if(src!=='self' && root.isConnected){ hide(); draw(); } });
    ['aufguss:session', 'aw:mine'].forEach(n=>document.addEventListener(n, ()=>{ if(root.isConnected && rows.some(x=>x.live)) draw(); }));   // nazwisko zalogowanego konta
    draw(); return { draw, hide };
  }
  const ROMAN = ['','I','II','III','IV','V','VI','VII','VIII','IX','X'];

  W.AWSmVenues = { KEY, forVenue, team, isDeclined, ownVenues, setStatus, add, conceal, remove, own, sinceText, cardHtml, mountPanel, onChange:f=>{ subs.push(f); } };
})();
