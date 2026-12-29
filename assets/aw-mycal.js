/* aufguss.world: „Mój kalendarz”, dane (window.AWMyCal). Projekt: design-refresh-2026/12-kalendarze.md. Widok rysuje assets/aw-mycal-view.js.
   Ładować zaraz po aw-events.js i aw-follow.js, przed aw.js. Etap 1: wszystko w tej przeglądarce, osobno dla każdego konta.
     localStorage 'aw-cal'       { [klucz konta albo 'guest']: { name, ev, own, my, off, col, last, n } }
     localStorage 'aw-cal-lead'  { [klucz konta]: { name, ids:[…] } } = wydarzenia, przy których ktoś wybrał „Prowadzę”; dopisujemy go do prowadzących

   Moje kalendarze     AWMyCal.myCals() → [{ key:'my:mst'|'my:trn'|'my:priv'|'my:<n>', name, role, public, color, on }]
                       AWMyCal.cal.save({ key?, name, color }) → { ok, key, error }     AWMyCal.cal.remove(key) → { ok }; wpisy wracają do Prywatnego
   Wpis                AWMyCal.entry(id) → null | { cal, as:'guest'|'lead'|'start'|'learn', vis:'me'|'cal'|'all', snap, pending }
                         vis: me = tylko ja (nawet dla osób, którym udostępniam, tylko „zajęte”), cal = prywatne, all = publiczne
                       AWMyCal.choices(wydarzenie) → co można wybrać; [] = zalogowana osoba już je prowadzi
                       AWMyCal.add(id, as, cal) / move(id, cal) / remove(id) / setVis(id, vis) / confirmChange(id) → { ok }; ok:false = nie zapisano i nic się nie zmieniło
   Własny wpis         AWMyCal.own.get(id) / save({ id?, title, start, end, time, endTime, place, note, vis, cal }) → { ok, id, error, field } / remove(id)
   Wszystkie razem     AWMyCal.calendars() → [{ key, section:'my'|'other', group:''|'obj'|'mst'|'org'|'trn', name, color, on, count, href }]; AWMyCal.setOn(key, on); AWMyCal.setColor(key, 0–7)
                       AWMyCal.items(od, do) → [{ key, eventId|ownId|duty, start, end, time, endTime, title, place, mine, cals, as, vis, who, state:''|'moved'|'cancelled'|'gone', was, pending }]
   Wpisy bez konta     AWMyCal.guest.count(), .take(), .skip(): przeniesienie na zalogowane konto
   Udostępnianie       AWMyCal.shared(kalendarz, 'busy'|'full') → nadchodzące terminy tak, jak zobaczy je druga osoba
   Dla innych          AWMyCal.publicOf(osoba) → upublicznione wpisy, bez nazwy kalendarza, z którego pochodzą
   Dyżury              są w planach dnia (0,9 MB), więc needsDuty() mówi, czy są potrzebne, a loadDuty() je dociąga
   Każda zmiana: zdarzenie document 'aw:mycal' { id, on }. Docelowo tabele calendars i calendar_entries, a filtr widoczności po stronie serwera. */
(function(){
  'use strict';
  const W = window, EVENTS = W.AUFGUSS_EVENTS = W.AUFGUSS_EVENTS || [], KEY = 'aw-cal', LEAD = 'aw-cal-lead', USER = 'aufguss_user', COLORS = 8;
  const FULL = W.AWFollow.FULL, SELF = (document.currentScript || {}).src || '';
  const SAMPLE = [9, 3, 20];                                                         // przykład na koncie pokazowym
  const ROLE = { 'my:mst':'Saunamistrz', 'my:trn':'Szkoleniowiec', 'my:priv':'Prywatny' };
  const START = /^(zawodnik|zawodniczka|start w zawodach|na liście startowej)$/i;     // lista startowa to nie prowadzenie
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x), str = x => String(x==null ? '' : x).trim();
  const get = k => { try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
  const put = (k, v) => { try{ const s = JSON.stringify(v); localStorage.setItem(k, s); return localStorage.getItem(k)===s; }catch(e){ return false; } };
  const tell = (id, on) => document.dispatchEvent(new CustomEvent('aw:mycal', { detail:{ id, on } }));
  const today = () => W.AW ? W.AW.todayISO() : new Date().toISOString().slice(0, 10);
  const find = id => EVENTS.find(e => String(e.id)===String(id)) || null;
  const byKey = (a, b) => a.start.localeCompare(b.start) || (a.time||'').localeCompare(b.time||'') || a.title.localeCompare(b.title, 'pl');

  /* ═════════ konto ═════════ */
  const demoWho = () => { const s = get('aufguss_session'), p = isObj(s) ? s.persona : ''; return p && p!=='guest' && p!=='live' ? p : ''; };
  const user = () => W.AufgussAuth && W.AufgussAuth.isLoggedIn() ? W.AufgussAuth.current() : null;
  const accKey = () => { const u = user(); if(u) return u.live ? 'u:'+(u.uid||u.email) : 'p:'+u.persona; return !W.AufgussAuth && demoWho() ? 'p:'+demoWho() : 'guest'; };
  const confirmed = key => /^p:/.test(key);                                           // konta pokazowe liczą się jako potwierdzone, prawdziwe w etapie 1 jeszcze nie
  const waiting = () => { if(user()) return false; try{ return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); }catch(e){ return false; } };   // prawdziwe konto loguje się po chwili: nie przenosimy jego listy na gościa
  const inList = (list, n) => ((W.AUFGUSS_PEOPLE||{})[list]||[]).some(p => p.name===n);
  const isMst = n => inList('saunamistrzowie', n), isTrn = n => inList('szkoleniowcy', n);
  function me(){
    const u0 = user(), M = W.AW && W.AW.mine, u = u0 && M ? M.who(u0) : u0, r = (u||{}).roles || [], n = u ? u.name : '';   // prawdziwe konto: nazwisko i role dopiero po potwierdzeniu osoby
    const mst = r.includes('saunamistrz'), trn = r.includes('szkoleniowiec') || (mst && !u.live && isTrn(n));
    return { name:n, mst, trn, pro:mst || trn };
  }

  /* ═════════ zapis ═════════ */
  const all = () => { const x = get(KEY); return isObj(x) ? x : {}; };
  const EMPTY = () => ({ ev:{}, own:{}, my:{}, off:{}, col:{}, last:'', n:0 });
  function state(A, key){
    const s = isObj(A[key]) ? A[key] : null, out = EMPTY(); if(!s && confirmed(key)) SAMPLE.forEach(id => { out.ev[id] = { cal:'my:priv', as:'guest', vis:me().pro ? 'me' : 'cal' }; });
    if(s) Object.keys(out).forEach(k => { if(isObj(out[k]) ? isObj(s[k]) : typeof s[k]===typeof out[k]) out[k] = s[k]; }); return out;
  }
  const read = () => { adopt(); return state(all(), accKey()); };
  /* change(f): f(stan) zmienia stan; zwraca true, gdy przeglądarka zapisała całość */
  function change(f){ adopt(); const A = all(), k = accKey(), s = state(A, k); f(s); s.name = me().name; A[k] = s; return put(KEY, A); }
  /* Lista sprzed tej wersji (aufguss_user.myCal) przechodzi raz na konto zalogowane w tej chwili. Przypomnienia zostają, gdzie były. */
  let busy = false;
  function adopt(){
    const M = W.AW && W.AW.mine; if(busy || !W.AufgussAuth || waiting() || (M && M.db && (M.waits(user()) || M.state==='offline'))) return;   // od roli zależy, kto zobaczy przeniesione wpisy: czekamy na odpowiedź bazy
    const u = get(USER); if(!isObj(u) || !isObj(u.myCal)) return;
    busy = true; const A = all(), k = accKey(), s = state(A, k); if(!isObj(A[k])) s.ev = {}; const v = me().pro ? 'me' : 'cal';
    Object.entries(u.myCal).forEach(([id, on]) => { if(on && !s.ev[id]) s.ev[id] = { cal:'my:priv', as:'guest', vis:v, snap:snap(find(id)) }; });
    s.name = me().name; A[k] = s; if(put(KEY, A)){ delete u.myCal; put(USER, u); } busy = false;
  }

  /* ═════════ wydarzenia ═════════ */
  const placeOf = v => v ? [v.name, v.city].filter(Boolean).join(', ') : '';
  const snap = e => e ? { title:e.title, start:e.start, end:e.end || e.start, time:e.time || '', endTime:e.endTime || '', place:placeOf(e.venue) } : null;
  const moved = (a, b) => !!a && !!b && ['start','end','time','endTime','place'].some(k => a[k]!==b[k]);
  const isDemo = e => !!W.AW && W.AW.isDemo(e);                                       // daty przykładów przesuwają się z tygodnia na tydzień: to nie jest zmiana terminu
  const leads = (e, n, own) => !!n && (e.masters||[]).some(m => m.name===n && !m.guest && !START.test(m.role||'') && (own || !m.byCal));
  /* kalendarz zawodowy, w którym stoi wydarzenie prowadzone przez osobę: kurs u szkoleniowca, reszta u saunamistrza */
  const proCal = (e, mst, trn) => trn && (e.type==='szkolenie' || !mst) ? 'trn' : 'mst';
  function choices(e){
    const m = me(); if(!e || leads(e, m.name)) return []; if(!m.pro) return ['guest']; if(e.type==='szkolenie') return ['learn'];
    return !m.mst ? ['guest'] : e.type==='turniej' ? ['guest','start'] : ['guest','lead'];
  }
  /* „Prowadzę” z potwierdzonego konta dopisuje osobę do wydarzenia obiektu, tak jak zrobi to wspólny wpis w bazie */
  const leadAll = () => { const x = get(LEAD); return isObj(x) ? x : {}; };
  const unsign = (e, n) => { e.masters = (e.masters||[]).filter(m => !(m.byCal && m.name===n)); };
  const sign = (e, n) => { if(!(e.masters||[]).some(m => m.name===n)) e.masters = [...(e.masters||[]), { name:n, role:'prowadzenie', byCal:true }]; };
  function applyLeads(){
    const L = leadAll(); EVENTS.forEach(e => { if((e.masters||[]).some(m => m.byCal)) e.masters = e.masters.filter(m => !m.byCal); });
    Object.entries(L).forEach(([k, x]) => { if(confirmed(k) && isObj(x) && x.name) (Array.isArray(x.ids) ? x.ids : []).forEach(id => { const e = find(id); if(e && !e.cancelled) sign(e, x.name); }); });
  }
  function saveLead(id, on){
    const k = accKey(), n = me().name; if(!confirmed(k)) return true; const L = leadAll(), was = isObj(L[k]) && Array.isArray(L[k].ids) ? L[k].ids.map(String) : [], has = was.includes(String(id)); if(has===on) return true;
    L[k] = { name:n, ids:on ? [...was, String(id)] : was.filter(x => x!==String(id)) }; if(!put(LEAD, L)) return false;
    const e = find(id); if(e) on ? sign(e, n) : unsign(e, n); return true;
  }

  /* ═════════ moje kalendarze ═════════ */
  const calOk = (s, k) => k==='my:priv' || !!s.my[k];
  function color(s, k){ if(Number.isInteger(s.col[k])) return s.col[k]; const n = Array(COLORS).fill(0); Object.values(s.col).forEach(c => { if(n[c]!=null) n[c]++; }); return s.col[k] = n.indexOf(Math.min(...n)); }
  function mine(s){
    const m = me(), keys = [m.mst && 'my:mst', m.trn && 'my:trn', 'my:priv'].filter(Boolean);
    return [...keys.map(k => ({ key:k, name:ROLE[k], role:k!=='my:priv', public:k!=='my:priv', custom:false })), ...Object.entries(s.my).map(([k, c]) => ({ key:k, name:c.name, role:false, public:false, custom:true }))].map(c => ({ ...c, color:color(s, c.key), on:!s.off[c.key] }));
  }
  const cal = {
    save({ key, name, color:c }){
      const s = read(), n = str(name).slice(0, 40), low = x => x.toLocaleLowerCase('pl'), role = key && ROLE[key];
      if(!role){ if(!n) return { ok:false, error:'Podaj nazwę kalendarza.' }; if([...Object.values(ROLE), ...Object.entries(s.my).filter(([k]) => k!==key).map(([, x]) => x.name)].some(x => low(x)===low(n))) return { ok:false, error:'Masz już kalendarz o tej nazwie.' }; }
      let k = key; const ok = change(x => { if(!k) k = 'my:'+(++x.n); if(!role) x.my[k] = { name:n }; if(Number.isInteger(c) && c>=0 && c<COLORS) x.col[k] = c; else color(x, k); });
      if(ok) tell(null, null); return ok ? { ok, key:k } : { ok, error:FULL };
    },
    remove(key){
      if(!read().my[key]) return { ok:false };
      const ok = change(s => { delete s.my[key]; delete s.col[key]; delete s.off[key]; if(s.last===key) s.last = ''; [...Object.values(s.ev), ...Object.values(s.own)].forEach(x => { if(x.cal===key) x.cal = 'my:priv'; }); }); if(ok) tell(null, null); return { ok };
    },
  };

  /* ═════════ wpisy ═════════ */
  const pend = as => as==='lead' && !confirmed(accKey());
  const entry = id => { const x = read().ev[id]; return x ? { ...x, ...(pend(x.as) ? { pending:true } : {}) } : null; };
  function add(id, as, to){
    const e = find(id), C = choices(e); if(!e || !C.length) return { ok:false }; const a = C.includes(as) ? as : C[0], was = read().ev[id], pro = me().pro;
    if(a==='lead' && !saveLead(id, true)) return { ok:false };
    const ok = change(s => { const c = a==='lead' ? 'my:mst' : [to, was && (was.as==='lead' ? was.prev : was.cal), s.last, 'my:priv'].find(k => k && calOk(s, k)), prev = a==='lead' && was ? was.prev || was.cal : '';   // prev: kategoria, do której wraca po rezygnacji z „Prowadzę”
      s.ev[id] = { cal:c, as:a, vis:a==='lead' ? 'all' : was && was.as===a ? was.vis : pro ? 'me' : 'cal', snap:was && was.snap || snap(e), ...(prev && prev!=='my:mst' ? { prev } : {}) }; if(a!=='lead') s.last = c; });
    if(!ok){ if(a==='lead' && !(was && was.as==='lead')) saveLead(id, false); return { ok }; }
    if(a!=='lead' && was && was.as==='lead') saveLead(id, false); tell(id, true); return { ok, cal:entry(id).cal };
  }
  function remove(id){ const was = read().ev[id]; if(!was) return { ok:true }; const ok = change(s => { delete s.ev[id]; }); if(ok){ if(was.as==='lead') saveLead(id, false); tell(id, false); } return { ok }; }
  const edit = (id, can, f) => { const x = read().ev[id]; if(!x || !can(x)) return { ok:false }; const ok = change(s => f(s.ev[id], s)); if(ok) tell(id, true); return { ok }; };
  const visOk = v => v==='me' || v==='cal' || (v==='all' && me().pro);
  const move = (id, k) => edit(id, x => x.as!=='lead' && calOk(read(), k), (x, s) => { x.cal = k; s.last = k; });
  const setVis = (id, v) => edit(id, x => x.as!=='lead' && visOk(v), x => { x.vis = v; });
  const confirmChange = id => edit(id, () => !!find(id), x => { x.snap = snap(find(id)); });
  const DAY = /^\d{4}-\d\d-\d\d$/, HOUR = /^\d\d:\d\d$/;
  const own = {
    get:id => { const x = read().own[id]; return x ? { id, ...x } : null; },
    save(o){
      const t = str(o.title).slice(0, 120), start = str(o.start), end = str(o.end) || start, no = (field, error) => ({ ok:false, field, error });
      if(!t) return no('title', 'Podaj nazwę wpisu.'); if(!DAY.test(start)) return no('start', 'Podaj datę początku.'); if(!DAY.test(end) || end<start) return no('end', 'Koniec nie może być przed początkiem.'); if(HOUR.test(o.endTime) && !HOUR.test(o.time)) return no('time', 'Podaj też godzinę początku.');
      const was = o.id ? read().own[o.id] : null; let id = o.id;
      const ok = change(s => { if(!was) id = 'o'+(++s.n); const c = [o.cal, was && was.cal, s.last, 'my:priv'].find(k => k && calOk(s, k)); s.last = c;
        s.own[id] = { title:t, start, end, time:HOUR.test(o.time) ? o.time : '', endTime:HOUR.test(o.time) && HOUR.test(o.endTime) ? o.endTime : '', place:str(o.place).slice(0, 120), note:str(o.note).slice(0, 1000), vis:visOk(o.vis) ? o.vis : was ? was.vis : me().pro ? 'me' : 'cal', cal:c }; });
      if(ok) tell(id, true); return ok ? { ok, id } : { ok, error:FULL };
    },
    remove(id){ if(!read().own[id]) return { ok:true }; const ok = change(s => { delete s.own[id]; }); if(ok) tell(id, false); return { ok }; },
  };

  /* wpisy dodane w tej przeglądarce bez konta: po zalogowaniu pytamy, czy je przenieść, bo mogą być czyjeś */
  const guest = {
    count(){ const s = all().guest; return !user() || !isObj(s) || s.skip ? 0 : Object.keys(isObj(s.ev) ? s.ev : {}).length + Object.keys(isObj(s.own) ? s.own : {}).length; },
    take(){
      const g = state(all(), 'guest'), v = me().pro ? 'me' : 'cal', n = me().name;
      const ok = change(s => { const K = {}, key = k => !g.my[k] ? 'my:priv' : K[k] = K[k] || (Object.entries(s.my).find(([, x]) => x.name===g.my[k].name)||[])[0] || (s.my['my:'+(++s.n)] = { name:g.my[k].name }, 'my:'+s.n);
        Object.entries(g.ev).forEach(([id, x]) => { const e = find(id), C = e ? choices(e) : ['guest']; if(!s.ev[id] && C.length && !(e && leads(e, n))) s.ev[id] = { ...x, cal:key(x.cal), as:C.includes('guest') ? 'guest' : C[0], vis:v }; });
        Object.values(g.own).forEach(x => { s.own['o'+(++s.n)] = { ...x, cal:key(x.cal), vis:v }; }); });
      if(!ok) return { ok }; const A = all(); delete A.guest; put(KEY, A); tell(null, null); return { ok };
    },
    skip(){ const A = all(); if(isObj(A.guest)) A.guest.skip = true; const ok = put(KEY, A); if(ok) tell(null, null); return { ok }; },
  };

  /* ═════════ obserwowane ═════════ */
  const orgs = () => W.AUFGUSS_ORGANIZERS || [];
  const ofOrg = (e, o) => { const t = e.tournament || (e.type==='turniej' && W.AW ? (W.AW.tournamentOf(e)||{}).id : ''); return (!!t && o.tournaments.includes(t)) || o.training.includes((e.training||{}).organizer); };
  /* { key, group, name, href, has(wydarzenie) } dla każdego obserwowanego kalendarza; osoba z dwiema rolami ma dwa */
  function followed(){
    const F = W.AWFollow.saved.read(), A = W.AW, n = me().name, L = { obj:[], mst:[], org:[], trn:[] };
    F.obj.forEach(id => { const o = (W.AUFGUSS_OBJECTS||[]).find(x => x.id===id); if(o) L.obj.push({ key:'obj:'+id, group:'obj', name:o.name, href:`object.html?id=${id}`, has:e => W.AWEvents.at(e, id) }); });
    F.mst.filter(x => x!==n && !(A && A.preview && A.preview.has(x))).forEach(x => { const t = isTrn(x), m = isMst(x) || !t, nm = A ? A.shownName(x) : x, href = A ? A.masterHref(x) : '';
      if(m) L.mst.push({ key:'mst:'+x, group:'mst', who:x, name:nm, href, has:e => leads(e, x, true) && proCal(e, m, t)==='mst' });
      if(t) L.trn.push({ key:'trn:'+x, group:'trn', who:x, name:nm, href, has:e => leads(e, x, true) && proCal(e, m, t)==='trn' }); });
    F.org.forEach(id => { const o = orgs().find(x => x.id===id); if(o) L[o.group].push({ key:'org:'+id, group:o.group, name:o.name, href:o.tournaments.length ? `tournaments.html?t=${o.tournaments[0]}` : '', has:e => ofOrg(e, o) }); });
    return [...L.obj, ...L.mst, ...L.org, ...L.trn];
  }
  function calendars(){
    const s = read(), known = Object.keys(s.col).length, t = today(), up = EVENTS.filter(e => (e.end||e.start)>=t), m = me(), M = mine(s), n = {}; M.forEach(c => { n[c.key] = 0; });
    up.forEach(e => { const x = s.ev[e.id], k = x ? x.cal : leads(e, m.name) ? 'my:'+proCal(e, m.mst, m.trn) : ''; if(n[k]!=null) n[k]++; }); Object.values(s.own).forEach(o => { if(o.end>=t && n[o.cal]!=null) n[o.cal]++; });
    const out = [...M.map(c => ({ ...c, section:'my', group:'', count:n[c.key] })), ...followed().map(f => ({ key:f.key, section:'other', group:f.group, name:f.name, href:f.href, color:color(s, f.key), on:!s.off[f.key], count:up.filter(f.has).length + pub(f, t, '9999').length }))];
    if(Object.keys(s.col).length!==known) change(x => { x.col = s.col; });              // nowy kalendarz dostaje kolor raz i na stałe
    return out;
  }
  function setOn(k, on){ const ok = change(s => { if(on) delete s.off[k]; else s.off[k] = 1; }); if(ok) tell(null, null); return { ok }; }

  function setColor(k, c){ if(!Number.isInteger(c) || c<0 || c>=COLORS || !calendars().some(x => x.key===k)) return { ok:false }; const ok = change(s => { s.col[k] = c; }); if(ok) tell(null, null); return { ok }; }

  /* upublicznione wpisy osoby; „Prowadzę” jest już przy samym wydarzeniu */
  function publicOf(name){
    const n = W.AWProfile ? W.AWProfile.keyOf(name) : name, out = [];
    Object.entries(all()).forEach(([k, s]) => { if(!confirmed(k) || !isObj(s) || !s.name || s.name!==n) return;
      Object.entries(isObj(s.ev) ? s.ev : {}).forEach(([id, x]) => { const e = find(id); if(x.vis==='all' && x.as!=='lead' && e) out.push({ eventId:e.id, as:x.as, cancelled:!!e.cancelled, ...snap(e) }); });
      Object.entries(isObj(s.own) ? s.own : {}).forEach(([id, x]) => { if(x.vis==='all') out.push({ ownId:id, as:'own', title:x.title, start:x.start, end:x.end, time:x.time, endTime:x.endTime, place:x.place }); }); });
    return out.sort(byKey);
  }
  const pub = (f, from, to) => f.who && (f.group==='mst' || !isMst(f.who)) ? publicOf(f.who).filter(x => x.start<=to && x.end>=from) : [];

  /* to, co zobaczy osoba, której udostępniono kalendarz: poziom 'busy' = same terminy, 'full' = szczegóły; „tylko ja” zawsze jako „Zajęte”. Nazwy ukrytych wpisów nie wychodzą z tej funkcji. */
  function shared(key, level){
    const s = read(), t = today(); if(!calOk(s, key)) return [];
    const hide = (x, vis) => level!=='full' || vis==='me' ? { start:x.start, end:x.end, time:x.time||'', endTime:x.endTime||'', title:'Zajęte', busy:true } : { start:x.start, end:x.end, time:x.time||'', endTime:x.endTime||'', title:x.title, place:x.place||'', note:x.note||'' };
    return [...Object.entries(s.ev).filter(([, x]) => x.cal===key).map(([id, x]) => { const e = find(id); return e && !e.cancelled ? hide(snap(e), x.vis) : null; }), ...Object.values(s.own).filter(x => x.cal===key).map(x => hide(x, x.vis))].filter(x => x && x.end>=t).sort(byKey);
  }

  /* ═════════ dyżury z planów dnia ═════════ */
  let loading = null; const days = new Map();
  const needsDuty = () => !W.AWDay && calendars().some(c => c.on && (c.key==='my:mst' || c.group==='mst'));
  function loadDuty(){
    if(W.AWDay) return Promise.resolve(); if(loading) return loading; const q = (/\?.*$/.exec(SELF)||[''])[0], base = SELF.replace(/assets\/aw-mycal\.js.*$/, '');
    const js = p => new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + p + q; s.onload = ok; s.onerror = () => no(new Error('nie wczytano '+p)); document.head.appendChild(s); });
    return loading = js('data/dayplan-venues-data.js').then(() => W.AWLive && W.AWLive.load('content')).then(() => { if(W.AW.applyExpiry) W.AW.applyExpiry(); return js('assets/aw-dayplan.js'); }).then(() => tell(null, null), e => { loading = null; throw e; });
  }
  /* kto ma danego dnia dyżur: Map(osoba → [{ objId, from, to }]); plany pokazowe pomijamy */
  function dutyOn(day){
    const D = W.AWDay; if(days.has(day)) return days.get(day); const out = new Map();
    D.planIds().forEach(id => { const P = D.plan(id) || {}; if(!P.who && !P.duty && !P.dutyDefault && !P.assign) return; const r = D.resolve(id, day); if(!r || r.dutyDemo) return;
      const who = new Set([...(r.duty||[]), ...(r.rows||[]).flatMap(x => x.m||[])]); who.forEach(n => { const T = (r.rows||[]).filter(x => (x.m||[]).includes(n)).map(x => x.t).filter(Boolean); if(!out.has(n)) out.set(n, []); out.get(n).push({ objId:Number(id), from:T[0]||'', to:T.length>1 ? T[T.length-1] : '' }); }); });
    days.set(day, out); return out;
  }
  function duties(from, to, F){
    if(!W.AWDay) return []; const m = me(), who = [...(m.mst ? [{ n:m.name, k:'my:mst', mine:true }] : []), ...F.filter(f => f.group==='mst').map(f => ({ n:f.who, k:f.key }))], M = new Map(); if(!who.length) return [];
    for(let d = from, i = 0; d<=to && i<400; d = W.AW.addDays(d, 1), i++) who.forEach(w => (dutyOn(d).get(w.n)||[]).forEach(x => {
      if(EVENTS.some(e => e.start<=d && (e.end||e.start)>=d && W.AWEvents.at(e, x.objId) && leads(e, w.n, true))) return;   // tego dnia prowadzi tam wydarzenie, które już stoi w kalendarzu
      const k = `duty:${x.objId}:${d}`, o = (W.AUFGUSS_OBJECTS||[]).find(y => y.id===x.objId) || {}, r = M.get(k) || { key:k, duty:true, objId:x.objId, start:d, end:d, time:x.from, endTime:'', place:[o.name, o.city].filter(Boolean).join(', '), mine:false, names:[], cals:[], vis:'', as:'', who:[], state:'', was:null };
      if(x.from && (!r.time || x.from<r.time)) r.time = x.from; r.cals.push(w.k); if(w.mine){ r.mine = true; r.vis = 'all'; r.as = 'lead'; } else r.names.push(W.AW.shownName(w.n)); M.set(k, r); }));
    return [...M.values()].map(({ names, ...r }) => ({ ...r, title:names.length ? `Dyżur: ${names.join(', ')}` : 'Dyżur' }));
  }

  /* ═════════ wszystko razem ═════════ */
  function items(from, to){
    const s = read(), m = me(), F = followed(), hit = (a, b) => a<=to && b>=from, on = k => !s.off[k], out = new Map(), P = F.map(f => ({ f, L:pub(f, from, to) }));
    const put1 = (k, x) => out.set(k, { who:[], state:'', was:null, vis:'', as:'', mine:false, ...x, key:k });
    EVENTS.forEach(e => { if(!hit(e.start, e.end||e.start)) return; const x = s.ev[e.id], led = !x && leads(e, m.name), who = P.filter(p => p.L.some(y => y.eventId===e.id));
      const cals = [x ? x.cal : led ? 'my:'+proCal(e, m.mst, m.trn) : '', ...F.filter(f => f.has(e) || who.some(p => p.f===f)).map(f => f.key)].filter(k => k && on(k)); if(!cals.length) return;
      const now = snap(e), st = e.cancelled ? 'cancelled' : x && !isDemo(e) && moved(x.snap, now) ? 'moved' : '';
      put1('ev:'+e.id, { eventId:e.id, ...now, twoDays:!!e.twoDays, cals, mine:!!x || led, as:x ? x.as : led ? 'lead' : '', vis:x ? x.vis : led ? 'all' : '', ...(x && pend(x.as) ? { pending:true } : {}), state:st, was:st==='moved' ? x.snap : null, who:who.filter(p => on(p.f.key)).map(p => ({ name:p.f.who, as:p.L.find(y => y.eventId===e.id).as })) }); });
    Object.entries(s.ev).forEach(([id, x]) => { if(find(id) || !x.snap || !hit(x.snap.start, x.snap.end) || !on(x.cal)) return; put1('ev:'+id, { eventId:Number(id)||id, ...x.snap, cals:[x.cal], mine:true, as:x.as, vis:x.vis, state:'gone' }); });
    Object.entries(s.own).forEach(([id, x]) => { if(hit(x.start, x.end) && on(x.cal)) put1('own:'+id, { ownId:id, title:x.title, start:x.start, end:x.end, time:x.time, endTime:x.endTime, place:x.place, note:x.note, cals:[x.cal], mine:true, as:'own', vis:x.vis }); });
    P.forEach(({ f, L }) => { if(on(f.key)) L.filter(y => y.ownId).forEach(y => put1(`own:${f.key}:${y.ownId}`, { title:y.title, start:y.start, end:y.end, time:y.time, endTime:y.endTime, place:y.place, cals:[f.key] })); });
    duties(from, to, F).forEach(d => { d.cals = d.cals.filter(on); if(d.cals.length) out.set(d.key, d); });
    return [...out.values()].sort(byKey);
  }

  W.addEventListener('storage', e => { if(!e.key || e.key===KEY || e.key===LEAD || e.key===USER){ applyLeads(); tell(null, null); } });
  document.addEventListener('aufguss:session', () => { adopt(); });
  let seen = ''; document.addEventListener('aw:mine', () => { const k = JSON.stringify(me()); if(k!==seen){ seen = k; tell(null, null); } });   // kalendarz rysuje się jeszcze raz, gdy wiadomo, kim jest konto
  applyLeads();

  W.AWMyCal = { KEY, FULL, COLORS, myCals:() => mine(read()), cal, entry, choices, add, move, remove, setVis, confirmChange, own, guest, calendars, setOn, setColor, items, publicOf, shared, needsDuty, loadDuty, me, ids:() => Object.keys(read().ev), account:accKey, find, applyLeads };
})();
