/* aufguss.world: plan ceremonii dnia (window.AWDay)
   Wymaga: aw.js (window.AW), data/dayplan-data.js (+ opcjonalnie data/dayplan-venues-data.js: prawdziwe plany ze stron obiektów). Style: assets/aw-dayplan.css.
   Zmiany z panelu obiektu (manage-plan.html) są w localStorage 'aw-dayplan-v1' i mają pierwszeństwo przed danymi demo:
     { [id]: { base, duty, dutyDefault, assign, note, days:{ [data]:{ mode, … } }, holidaysOk:[daty] } }; holidaysOk = święta, w które obiekt działa według zwykłego planu.
     who: { days:{ [data]:{ d:[osoby], at:[{ t:godzina, s:sauna, m:[osoby] }] } }, at, name, names, link } = grafik prowadzących wgrany przez obiekt (assets/aw-roster.js); na swoje dni zastępuje grafik ze strony i dyżury tygodniowe.
   Plan ze strony obiektu:
     until    ostatni dzień ważności. Dla późniejszych dni nie pokazujemy ani starego planu, ani demonstracyjnego, tylko informację i link do strony obiektu.
     special  dni wyjątkowe z datą; pierwszeństwo: zmiany z panelu, dni ze strony obiektu, dni z datą z dayplan-data.js, dni demonstracyjne (offset).
              mode 'only' = inny plan albo nieczynne (rows:[]), 'plus' = zwykły plan i dodatkowe ceremonie,
              'hours' = zwykły plan (as: plan innego dnia tygodnia) ograniczony do seansów, które zaczynają się od from do to. */
/* Kto prowadzi (P.who, budowane z research/karty-obiektow/dyzury): lista osób z grafiku obiektu na konkretny dzień. Lista osób z panelu obiektu ma pierwszeństwo. */
(function(){
  const A = window.AW;
  const DATA = window.AUFGUSS_DAYPLANS || {};
  const EXTRA_FLAGS = window.AUFGUSS_DAYPLAN_FLAGS || {};
  const STORE = 'aw-dayplan-v1';
  const esc = A.esc;
  const DOW = ['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'];
  const DOW_SHORT = ['nd','pn','wt','śr','czw','pt','sob'];
  const MON_GEN = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const SCOPE_KEY = { miedzynarodowe:'intl', krajowe:'nat', lokalne:'local' };

  /* ── daty (czas lokalny, bez UTC) ── */
  const pad = n => String(n).padStart(2,'0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const fromIso = s => new Date(s+'T12:00:00');
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate()+n); return iso(d); };
  // Plany ze stron obiektów (research/karty-obiektow): zastępują plan bazowy; dyżury i dni specjalne z danych portalu zostają
  const hasRows = B => !!B && Object.keys(B).length > 0;
  const SEED = Object.assign({}, DATA);   // wpisy z dayplan-data.js sprzed połączenia
  function join(id, V){
    if(!V) return;
    const spec = Array.isArray(V.special) ? V.special : [], own = hasRows(V.base), D = DATA[id];
    if(!own && !spec.some(s => s.date >= today()) && !(V.who && Object.keys(V.who.days).some(d => d >= today() && V.who.days[d].rows))) return; // same dni wyjątkowe i wszystkie już minęły
    const P = Object.assign({}, D, V, { special: spec.concat((D && D.special) || []) });
    if(D){ P.assign = D.assign; P.note = V.note || D.note;
      if(!own){ delete P.until; if(hasRows(D.base)){ P.base = D.base; P.note = D.note; P.src = D.src; P.valid = D.valid; P.demoBase = true; } } } // plan demonstracyjny nie może uchodzić za plan ze strony
    DATA[id] = P;
  }
  Object.entries(window.AUFGUSS_DAYPLANS_VENUES || {}).forEach(([id, V]) => join(id, V));
  const diffDays = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
  function dayName(s, opts={}){
    const d = fromIso(s), rel = diffDays(today(), s);
    const long = `${DOW[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}`;
    if(opts.short) return rel===0 ? 'Dziś' : rel===1 ? 'Jutro' : `${DOW_SHORT[d.getDay()]} ${d.getDate()}`;
    return rel===0 ? `Dziś, ${long}` : rel===1 ? `Jutro, ${long}` : long.charAt(0).toUpperCase()+long.slice(1);
  }
  // minuty od północy; seanse po północy (00:00–04:59) należą do tego samego dnia planu
  const mins = t => { const [h,m] = String(t).split(':').map(Number); return ((h < 5 ? h+24 : h) * 60) + (m||0); };
  // minuty od północy dnia planu na zegarze obiektu: Galgorm leży w innej strefie niż gość z Polski, a w Finlandii może być już jutro
  const nowMins = (objId, day) => { const c = A.clockIn((objectOf(objId) || {}).country); return c.mins + diffDays(day, c.day)*1440; };
  // zdanie dla obiektu, w którym jest teraz inna godzina niż w Polsce; przykładem jest pierwsza ceremonia tego dnia
  function localTime(D){
    const c = A.clockIn((objectOf(D.objId) || {}).country), pl = A.clockIn('Polska'), off = pl.mins - c.mins + diffDays(c.day, pl.day)*1440, r = D.rows.find(x => !x.quiet) || D.rows[0]; if(!off || !r) return '';
    const m = (clock(r.t) + off + 1440) % 1440; return `Godziny miejscowe: gdy na miejscu jest ${r.t}, w Polsce jest ${pad(Math.floor(m/60))}:${pad(m%60)}.`;
  }

  /* ── dane: demo + zmiany z panelu ── */
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const HELD = {};   // plan obiektu z prawdziwego konta (manage-plan.html): stan z bazy w pamięci strony, przeglądarka niczego nie zapisuje
  const stored = () => { let all; try{ all = JSON.parse(localStorage.getItem(STORE)); }catch(e){} return isObj(all) ? all : {}; };
  /* ustawienia z pliku zmian (assets/aw-live.js), na nich zapis z tej przeglądarki; stan trzymany w pamięci zastępuje oba */
  const one = (T, id) => (T && id in T ? tidy(JSON.parse(JSON.stringify({ [id]:T[id] })))[id] : undefined);
  function overrides(only){
    const mine = tidy(stored()), live = window.AUFGUSS_LIVE_PANELS || {}, all = {};
    (only===undefined ? [...Object.keys(live), ...Object.keys(mine), ...Object.keys(HELD)] : [only]).forEach(k => { const v = k in HELD ? one(HELD, k) : Object.assign({}, one(live, k), mine[k]); if(k in HELD || k in live || k in mine) all[k] = v; });
    return all;
  }
  function tidy(all){ // uszkodzony zapis (np. liczba w miejscu planu) pomijamy, żeby nie zabrał całej strony
    Object.keys(all).forEach(k => { const o = all[k]; if(!isObj(o)){ delete all[k]; return; } ['days','base','duty','who'].forEach(f => { if(f in o && !isObj(o[f])) delete o[f]; });
      if(o.who){ if(!isObj(o.who.days)) o.who.days = {}; Object.keys(o.who.days).forEach(d => { const x = o.who.days[d]; if(!isObj(x) || !Array.isArray(x.d) || (x.at && !(Array.isArray(x.at) && x.at.every(r => isObj(r) && Array.isArray(r.m))))) delete o.who.days[d]; }); }
      if(o.days) Object.keys(o.days).forEach(d => { if(!isObj(o.days[d])) delete o.days[d]; }); if('dutyDefault' in o && !Array.isArray(o.dutyDefault)) delete o.dutyDefault; });
    return all;
  }
  function saveOverride(objId, patch){
    if(objId in HELD){ HELD[objId] = Object.assign({}, HELD[objId], JSON.parse(JSON.stringify(patch))); return; }
    const all = tidy(stored()); all[objId] = Object.assign({}, all[objId]||{}, patch);
    localStorage.setItem(STORE, JSON.stringify(all));
  }
  /* Prawdziwe konto: ustawienia planu z bazy trzymamy w pamięci tej strony, a do bazy odsyła je manage-plan.html. Plan tygodnia i święta bierzemy wtedy na nowo
     z AUFGUSS_DAYPLANS_VENUES (świeżą kartę wpisuje tam AWLive.venue), bez przykładowych dyżurów. panel = null: z powrotem dane strony i zapis z przeglądarki. */
  function hold(objId, panel){
    if(panel) HELD[objId] = JSON.parse(JSON.stringify(panel)); else delete HELD[objId];
    let D = SEED[objId]; if(D && panel){ D = Object.assign({}, D, { special:(D.special || []).filter(s => !s.demo) }); delete D.duty; delete D.dutyDefault; delete D.dutyDemo; }
    if(D) DATA[objId] = D; else delete DATA[objId]; join(objId, (window.AUFGUSS_DAYPLANS_VENUES || {})[objId]); if(panel && !DATA[objId]) DATA[objId] = { assign:false };   // obiekt bez planu zaczyna od samego dyżuru dnia
  }
  function clearOverride(objId){ if(objId in HELD){ HELD[objId] = {}; return; } const all = tidy(stored()); delete all[objId]; localStorage.setItem(STORE, JSON.stringify(all)); }
  /* osoba wymyślona wpisana do planu na koncie pokazowym nie wychodzi na zwykłe strony (AW.preview); sam zapis zostaje bez zmian */
  const real = x => { if(!A.preview || A.preview.samples) return x; if(Array.isArray(x)) for(let i = x.length-1; i>=0; i--){ if(typeof x[i]==='string'){ if(A.preview.has(x[i])) x.splice(i, 1); } else real(x[i]); } else if(isObj(x)) Object.values(x).forEach(real); return x; };
  function ownWho(P, days, at){ const K = Object.keys(days), T = P.who || { days:{} }; if(!K.length) return; P.who = Object.assign({}, T, { days:Object.assign({}, T.days) }); K.forEach(d => { const x = days[d], y = T.days[d]; P.who.days[d] = { d:x.d, at:x.at && x.at.filter(r => r.m.length).map(r => [r.t, r.s || '', r.m]), mine:at || true, ...(y && y.rows ? { rows:y.rows } : {}) }; }); }
  function raw(objId){
    const o = real(overrides(objId)[objId]); if(o && o.days && A.preview && !A.preview.samples) Object.keys(o.days).forEach(d => { if(o.days[d].demo) delete o.days[d]; });   // dzień z przykładowego posta
    const base = DATA[objId] || null;
    if(!base && !o) return null;
    const P = Object.assign({ assign:true, base:null, special:[], days:{} }, JSON.parse(JSON.stringify(base||{})));
    P.noBase = !hasRows(P.base); if(P.noBase) P.base = { weekday:[] }; // noBase: znamy najwyżej dni wyjątkowe, zwykłego planu nie
    if(o){ if(o.base){ P.base = o.base; P.noBase = P.demoBase = false; P.ownBase = true; delete P.until; } // plan z panelu obiektu nie ma terminu ze strony
      P.ownDuty = !!(o.duty || o.dutyDefault); if(P.ownDuty) P.dutyDemo = false; if('assign' in o) P.assign = o.assign; if(o.note!=null) P.note = o.note;
      if(o.duty) P.duty = o.duty; if(o.dutyDefault) P.dutyDefault = o.dutyDefault; P.days = Object.assign({}, P.days, o.days||{}); P.holidaysOk = Array.isArray(o.holidaysOk) ? o.holidaysOk : [];
      if(o.who) ownWho(P, o.who.days, o.who.at); }
    return P;
  }
  // plan dla stron: po terminie expired:true, a opis terminu w lastValid (valid puste, żeby nie zapowiadać starego planu)
  function plan(objId){
    const P = raw(objId);
    if(P && P.until && today() > P.until){ P.expired = true; P.lastValid = P.valid || ''; P.valid = ''; }
    return P;
  }
  const planIds = () => [...new Set([...Object.keys(DATA), ...Object.keys(overrides())])].map(Number);
  const DOW_KEY = ['sun','mon','tue','wed','thu','fri','sat'];
  function pickBase(B, dow){ // klucze mon…fri (opcjonalne) mają pierwszeństwo przed weekday; [] = brak ceremonii tego dnia
    if(dow===6) return B.sat || B.weekday || [];
    if(dow===0) return B.sun || B.sat || B.weekday || [];
    return B[DOW_KEY[dow]] || B.weekday || [];
  }
  /* Czy wiemy, że danego dnia ceremonii nie ma? Pusta lista [] to odpowiedź obiektu, brak klucza to brak danych.
     Gdy cechy obiektu mówią „codziennie”, pusty dzień też jest luką w naszych danych, nie dniem bez ceremonii. */
  function knownEmpty(P, objId, dow){
    if(P.ownBase) return true;
    const B = P.base, f = ((window.AUFGUSS_VENUE_FEATURES||{})[objId]||{}).f || {};
    return f.ceremonies !== 'daily' && Array.isArray(dow===6 ? B.sat || B.weekday : dow===0 ? B.sun || B.sat || B.weekday : B[DOW_KEY[dow]] || B.weekday);
  }
  // plan „jak w inny dzień” (as); dni robocze bez wspólnego planu weekday: zostaje plan tego dnia tygodnia, niczego nie zgadujemy
  const pickAs = (B, as, dow) => !as ? pickBase(B, dow) : as==='weekday' ? (B.weekday || (dow>0 && dow<6 ? pickBase(B, dow) : [])) : pickBase(B, DOW_KEY.indexOf(as));
  // seans mieści się w godzinach, gdy się w nich zaczyna; to po północy (np. 02:00) należy do tego samego dnia
  const clock = t => { const [h,m] = String(t).split(':').map(Number); return h*60 + (m||0); };
  function inHours(t, from, to){
    const f = clock(from), s = clock(t); let e = clock(to); if(e <= f) e += 1440;
    return (s >= f && s < e) || (s < 300 && s+1440 >= f && s+1440 < e);
  }
  function specFor(P, day, gone){
    const L = P.special || [], own = P.days && P.days[day];
    const pub = L.find(s => s.date === day) || (gone ? null : L.find(s => s.offset != null && addDays(today(), s.offset) === day)) || null; // po terminie planu bez dni demonstracyjnych
    if(!own) return pub;
    return own.mode==='hours' && !own.from && pub && pub.mode==='hours' ? Object.assign({}, own, { from:pub.from, to:pub.to, as:pub.as, src:pub.src }) : own; // starsze zapisy z panelu nie miały godzin
  }
  // święta, przy których obiekty zwykle zmieniają godziny: gdy nie mamy wpisu na ten dzień, plan zostaje, ale z zastrzeżeniem
  const HOLIDAYS = { '12-24':'', '12-25':'', '12-26':'', '12-31':'', '01-01':'', '01-02':'Słowenia Rumunia', '01-06':'Polska Niemcy Austria Włochy Słowacja Szwecja Finlandia Szwajcaria Rumunia' }; // '' = wszystkie kraje
  const isHoliday = (day, country) => { const c = HOLIDAYS[day.slice(5)]; return c === '' || (!!c && !!country && c.split(' ').includes(country)); };
  const rowKey = r => `${r.t}|${r.n}`;
  const uniq = a => [...new Set(a.filter(Boolean))];
  // seans z tej godziny w tej saunie: najpierw ta sama nazwa, a podobna („Bania” to „Sauna Bania”) tylko wtedy, gdy pasuje do jednego seansu
  const roomRow = (name, L) => { const x = A.norm(name), E = L.filter(r => A.norm(r.s||'')===x), S = E.length ? E : L.filter(r => { const y = A.norm(r.s||''); return x.length>2 && y.length>2 && (y.includes(x) || x.includes(y)); }); return S.length===1 ? S[0] : null; };

  /* Plan konkretnego dnia: { mode:'base'|'plus'|'only'|'hours', rows, duty, label, scope, eventId, tournament, note, assign, from, to, as, specSrc,
     missing: 'gone' (plan po terminie) | 'unknown' (nie mamy zwykłego planu) | '',
     empty:   powód braku ceremonii: 'closed' | 'gone' | 'unknown' | 'hours' (nic w tych godzinach) | 'none' (plan nie podaje tego dnia) | '',
     extraN:  liczba ceremonii dodatkowych z dnia wyjątkowego,
     known:   false, gdy przy empty 'none' to nam brakuje danych na ten dzień (obiekt nie mówi, że ceremonii nie ma),
     dutyDemo: prowadzący są przykładowi (dutyDemo w dayplan-data.js), strona musi to napisać,
     specDemo: dzień wyjątkowy jest przykładowy (demo:true),
     evs:     wydarzenia obiektu z tego dnia, których prowadzących znamy z kalendarza: [{ id, title, t, m:[osoby], whole }]; whole = cały plan dnia to to wydarzenie,
     holiday: święto, a obiekt nie podał nam planu na ten dzień ani nie potwierdził zwykłego (pokazujemy zwykły plan z zastrzeżeniem) } */
  /* grafik wgrany przez obiekt, dzień po dniu, dla widoku programu (aw-program.js): { [data]:{ d:[osoby], at:[[godzina, sauna, [osoby]]], mine:data dodania } } */
  function rosterOf(objId){ const P = raw(objId), D = P && P.who && P.who.days || {}; return Object.fromEntries(Object.entries(D).filter(([, x]) => x.mine)); }
  /* Teatr saunowy albo noc saunowa z kalendarza portalu: prowadzących znamy z wydarzenia, więc pokazujemy ich też w planie dnia. Kursy i zawody mają swoje strony. */
  function eventsOf(objId, day, rows, known, mode){
    const real = A.isDemo ? e => !A.isDemo(e) : () => true;
    return (window.AUFGUSS_EVENTS || []).filter(e => Number(e.objId) === Number(objId) && (e.type === 'ceremonia' || e.type === 'noc-aufguss') && e.start <= day && (e.end || e.start) >= day && real(e)).map(e => {
      const m = uniq((e.masters || []).filter(x => x && !/zespół/.test(x.role || '')).map(x => x.name));   // pełny skład, także gdy ktoś z niego ma tego dnia dyżur
      return m.some(n => !known.includes(n)) ? { id:e.id, title:e.title, t:e.start === (e.end || e.start) && e.time || '', m, whole:!!(mode === 'only' && e.time && rows.length && rows.every(r => mins(r.t) >= mins(e.time))) } : null;
    }).filter(Boolean);
  }
  function resolve(objId, day, trial){   // trial: grafik prowadzących, którego obiekt jeszcze nie zapisał (podgląd w panelu)
    const P = raw(objId); if(!P) return null; if(trial) ownWho(P, trial);
    const dow = fromIso(day).getDay();
    const gone = !!(P.until && day > P.until);
    const spec = specFor(P, day, gone);
    const mode = spec ? (spec.mode || 'base') : 'base';
    const dated = P.who && P.who.days[day] && P.who.days[day].rows;   // obiekt bez planu tygodnia, ale z programem na ten dzień
    const missing = mode==='only' ? '' : gone ? 'gone' : (P.noBase && !dated) || (P.demoBase && spec && spec.src) ? 'unknown' : ''; // prawdziwego święta nie łączymy z planem demonstracyjnym
    const baseDuty = gone && !P.ownDuty ? [] : (P.duty && P.duty[dow]) || P.dutyDefault || [];
    // osoby podane na ten dzień zastępują przykładowy dyżur; razem z nimi przykładowe nazwiska wyglądałyby na prawdziwe
    const own = P.days && P.days[day], Q = P.who && P.who.days[day] || null, mine = !!(Q && Q.mine), W = Q && (mine || !gone) && (mode !== 'only' || ((mine || P.who.any) && !!(spec.rows || []).length)) ? Q : null;   // grafik obiektu na ten dzień
    const who = W && (mine || !P.ownDuty) && !(own && (own.dutyAll || own.duty)) ? W : null, full = mine && !!who;   // full: obiekt sam podał skład na ten dzień, więc niczego do niego nie dokładamy
    const named = (!full && spec && !spec.dutyAll && spec.duty) || (who && who.d) || [];
    let duty = full ? named.slice() : spec && spec.dutyAll ? spec.dutyAll.slice() : uniq([...(mode==='only' || (P.dutyDemo && named.length) ? [] : baseDuty), ...named]);
    const dutyDemo = full ? false : named.length ? !!(spec && spec.duty && spec.demo) : !!P.dutyDemo && !(spec && spec.dutyAll);
    if(dutyDemo && A.busyElsewhere) duty = duty.filter(n => !A.busyElsewhere(n, day, objId)); // przykładowy dyżur nie może przeczyć kalendarzowi
    let rows = mode==='only' || missing ? [] : pickAs(P.base, spec && spec.as, dow).map(r => ({ ...r, m: r.m ? r.m.slice() : [] }));
    if(W && W.rows && !own && !P.ownBase && !missing) rows = rows.filter(r => !(P.who.own||[]).includes(r.n)).concat(W.rows.map(r => ({ ...r, m:(r.m||[]).slice(), who:true })));   // seanse dodatkowo płatne z plakatu na ten dzień
    const planned = rows.length;
    if(mode==='hours' && spec.from && spec.to) rows = rows.filter(r => inHours(r.t, spec.from, spec.to));
    if(P.assign && !full && mode!=='only' && baseDuty.length){ // demo: rotacja dyżurnych po seansach
      let i = 0; rows.forEach(r => { if(!r.quiet && !r.m.length){ r.m = [baseDuty[i % baseDuty.length]]; i++; } });
    }
    if(!P.assign || full) rows.forEach(r => { if(!r.who || (full && (W.at||[]).some(x => x[0]===r.t))) r.m = []; });
    if(spec && spec.assignMap) rows.forEach(r => { if(spec.assignMap[rowKey(r)]) r.m = spec.assignMap[rowKey(r)].slice(); });
    const extras = ((spec && spec.rows) || []).map(r => ({ ...r, m:(r.m||[]).slice(), extra:true }));
    rows = rows.concat(extras).sort((a,b) => mins(a.t) - mins(b.t));
    // prowadzący konkretnych seansów: ta sama godzina i sauna co w grafiku obiektu; gdy sauna się nie zgadza, nikogo nie przypisujemy
    if(W && W.at && (full || (!own && !P.ownBase)) && !(spec && spec.assignMap)) rows.forEach(r => { if(r.m.length) return; const T = W.at.filter(x => x[0]===r.t), C = r.s && T.some(x => x[1]) ? T.filter(x => full ? roomRow(x[1], rows.filter(y => y.t===r.t))===r : x[1]===r.s) : rows.filter(x => x.t===r.t).length===1 ? T : []; if(C.length===1){ r.m = C[0][2].slice(); r.who = true; } });
    const empty = rows.length ? '' : missing || (mode==='only' ? 'closed' : mode==='hours' && planned ? 'hours' : 'none');
    const known = dutyDemo ? [] : uniq([...duty, ...rows.flatMap(r => r.m || [])]), evs = P.demo || empty === 'closed' ? [] : eventsOf(objId, day, rows, known, mode);
    return { objId, day, mode, rows, evs, duty, dutyDemo:dutyDemo && !!duty.length, who:who && who.d && who.d.length ? { lead:who.lead || '', src:full ? '' : P.who.src, checked:full ? who.mine : P.who.checked, mine:full } : null, specDemo:!!(spec && spec.demo), assign:P.assign && !gone, demo:!!P.demo, src:P.src || '', valid:P.valid || '', until:P.until || '', missing, empty,
      label: spec && spec.label, scope: spec && spec.scope, eventId: spec && spec.eventId, tournament: spec && spec.tournament,
      from: (spec && spec.from) || '', to: (spec && spec.to) || '', as: (spec && spec.as) || '', specSrc: (spec && spec.src) || '',
      extraN: extras.length, noBase: !!P.noBase, dated: !!(P.noBase && P.who && Object.values(P.who.days).some(x => x.rows)), known: empty !== 'none' || knownEmpty(P, objId, dow), holiday: mode==='base' && !(P.days && P.days[day]) && !(P.holidaysOk||[]).includes(day) && rows.length > 0 && isHoliday(day, (objectOf(objId) || {}).country),
      note: (spec && spec.note) || (gone || (mode==='only' && (spec.src || !extras.length)) ? '' : P.note) || '' }; // uwagi do zwykłego planu nie dotyczą dnia z osobnym planem ani dnia nieczynnego
  }

  /* Najbliższy dzień z ceremoniami od podanego dnia (włącznie): { day, rows } albo null. Dzień dzisiejszy liczy się tylko wtedy, gdy zostały jeszcze seanse. */
  function nearest(objId, from, days){
    for(let i = 0; i < (days||21); i++){
      const day = addDays(from || today(), i), D = resolve(objId, day); if(!D) return null;
      const rows = day===today() ? D.rows.filter(r => mins(r.t) >= nowMins(objId, day)) : D.rows;
      if(rows.some(r => !r.quiet)) return { day, rows:rows.filter(r => !r.quiet) };
    }
    return null;
  }
  const joinAnd = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} i ${a[a.length-1]}`;
  function nearestText(N){ // „sobota, 26 grudnia: 18:00 i 20:00”; przy długim planie pierwsza i ostatnia godzina
    const t = uniq(N.rows.map(r => esc(r.t))), rel = diffDays(today(), N.day), d = fromIso(N.day);
    const day = rel===0 ? 'dziś' : rel===1 ? 'jutro' : `${DOW[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}`;
    return { day, hours:t.length > 4 ? `od ${t[0]} do ${t[t.length-1]}` : joinAnd(t) };
  }
  // zdanie o najbliższych ceremoniach; w pasku dni (go) data jest przyciskiem, który otwiera ten dzień
  function nearestHtml(objId, day, lead, go){
    const N = nearest(objId, day < today() ? today() : addDays(day, 1)); if(!N) return '';
    const { day:txt, hours } = nearestText(N);
    return `${lead} ${go && go.includes(N.day) ? `<button type="button" class="dp-go" data-dp-go="${N.day}">${txt}</button>` : txt}, ${hours}.`;
  }

  /* ── osoby ── */
  let PIDX = null;
  function person(name){
    if(!PIDX){ PIDX = new Map(); Object.values(window.AUFGUSS_PEOPLE||{}).flat().forEach(p => { if(!PIDX.has(p.name) || p.rank) PIDX.set(p.name, p); }); }
    const p = PIDX.get(name) || {};
    return { name, flag: p.flag || EXTRA_FLAGS[name] || '', rank: p.rank || null, country: p.country || '' };
  }
  // samo imię z grafiku obiektu albo osoba bez strony w portalu: tekst bez odnośnika
  const personLink = n => { const p = person(n); return !((window.AUFGUSS_PROFILES||{})[n] || PIDX.has(n) || (/\s/.test(n) && A.personOf && A.personOf(n))) ? `<span class="dp-person">${A.flag(p.flag, '')}<span>${esc(n)}</span></span>` : `<a class="dp-person" href="${A.masterHref(n)}">${A.flag(p.flag, '')}<span>${esc(A.shownName ? A.shownName(n) : n)}</span></a>`; };

  /* ── obiekt ── */
  const nice = n => (n && n.length > 6 && n === n.toUpperCase() && /[A-Z]/.test(n)) ? n.toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (m,a,b)=>a+b.toUpperCase()) : (n||'');
  const objectOf = id => (window.AUFGUSS_OBJECTS||[]).find(o => o.id === Number(id)) || null;

  /* ── stan „teraz" ── */
  function states(D){
    const out = new Map();
    if(D.day !== today()) return out;
    const now = nowMins(D.objId, D.day);
    let nextSet = false;
    D.rows.forEach((r, i) => {
      const s = mins(r.t), dur = r.end ? (mins(r.end) - s) : (r.d || 15);
      if(now >= s && now < s + dur) out.set(i, { k:'now', txt: r.quiet ? 'Teraz' : 'Teraz trwa' });
      else if(now >= s + dur) out.set(i, { k:'past' });
      else if(!nextSet && !r.quiet){ nextSet = true; const left = s - now;
        out.set(i, { k:'next', txt: left < 60 ? `Za ${left} min` : `Za ${Math.floor(left/60)} h${left%60 ? ` ${left%60} min` : ''}` }); }
    });
    return out;
  }

  /* ── źródło planu: strona obiektu albo jego profil ── */
  const NEWTAB = '<span class="aw-sr"> (nowa karta)</span>';
  const httpUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
  const srcKind = u => /^https?:\/\/([\w-]+\.)*facebook\.com\//i.test(u) ? ['na Facebooku obiektu', 'Facebook obiektu'] : /^https?:\/\/([\w-]+\.)*instagram\.com\//i.test(u) ? ['na Instagramie obiektu', 'Instagram obiektu'] : ['na stronie obiektu', 'Strona obiektu'];
  const srcOf = D => httpUrl(D.src) || httpUrl((objectOf(D.objId) || {}).website);

  // zakres (lokalne, krajowe, międzynarodowe) dotyczy tylko wydarzeń; święta i inne godziny mają znacznik neutralny, dzień nieczynny pusty
  const saysClosed = D => /nieczynn|zamkni|przerw/i.test(D.label || '');
  const isEvent = D => !!(D.eventId || D.tournament || (D.scope && D.scope !== 'lokalne'));
  const mark = D => D.mode === 'base' ? '' : isEvent(D) ? (SCOPE_KEY[D.scope] || 'local') : D.empty === 'closed' && saysClosed(D) ? 'off' : 'day';

  const dayMon = s => { const d = fromIso(s); return `${d.getDate()} ${MON_GEN[d.getMonth()]}`; };
  // zamknięcie rano albo w południe następnego dnia trzeba nazwać; „18:00–02:00” jest zrozumiałe samo
  const nextDay = (from, to) => !!from && !!to && clock(to) <= clock(from) && clock(to) >= 300;
  const hoursText = (from, to) => `${from}–${to}${nextDay(from, to) ? ' następnego dnia' : ''}`;

  const AS_TXT = { weekday:'dni roboczych', mon:'poniedziałkowego', tue:'wtorkowego', wed:'środowego', thu:'czwartkowego', fri:'piątkowego', sat:'sobotniego', sun:'niedzielnego' };
  function specialText(D, where){
    if(D.mode === 'only'){
      if(D.empty !== 'closed') return D.noBase ? '' : 'Tego dnia obowiązuje ten plan zamiast zwykłego.';
      return isEvent(D) || saysClosed(D) || /bez ceremonii|brak/i.test(D.label || '') ? 'Tego dnia nie ma ceremonii.' : `Zwykły plan tego dnia nie obowiązuje. Szczegóły sprawdź ${where}.`;
    }
    if(D.mode === 'plus' && D.extraN === 0) return D.missing ? '' : 'Obowiązuje zwykły plan dnia.';
    if(D.mode === 'plus') return D.missing ? 'Ceremonie dodatkowe tego dnia.' : 'Zwykły plan dnia i ceremonie dodatkowe.';
    // hours: godziny dopisujemy tylko wtedy, gdy nie ma ich już w tytule
    const said = t => { const [h, m] = t.split(':'); return new RegExp(`(^|\\D)0?${Number(h)}${m==='00' ? '(:00|\\.00)?(\\D|$)' : `[:.]${m}`}`).test((D.label || '').replace(/\b\d{1,2}\.(0?[1-9]|1[0-2])\b/g, '')); }; // bez dat typu 26.12
    const open = D.from && D.to && (nextDay(D.from, D.to) || !(said(D.from) && said(D.to))) ? `Czynne ${hoursText(D.from, D.to)}. ` : '';
    if(D.missing || D.empty === 'none') return open.trim(); // o programie mówi już komunikat pod banerem
    if(D.empty === 'hours') return `${open}Zwykłe ceremonie zaczynają się poza tymi godzinami. Czy będą inne, sprawdź ${where}.`;
    return open + (D.as && AS_TXT[D.as] ? `Ceremonie według planu ${AS_TXT[D.as]}, mogą się różnić. Sprawdź ${where}.` : `Ceremonie mogą się różnić, sprawdź ${where}.`);
  }
  function specialBanner(D){
    if(D.mode === 'base') return '';
    const sk = mark(D), url = httpUrl(D.specSrc) || srcOf(D), kind = srcKind(url);
    const scopeLbl = isEvent(D) ? { intl:'Międzynarodowe. ', nat:'Krajowe. ', local:'W obiekcie. ' }[sk] : '';
    const txt = (D.specDemo ? 'Przykładowe wydarzenie. ' : '') + scopeLbl + specialText(D, kind[0]);
    let link = '';
    if(D.tournament) link = `<a class="aw-link" href="tournaments.html?t=${encodeURIComponent(D.tournament)}">Strona turnieju</a>`;
    else if(D.eventId) link = `<a class="aw-link" href="calendar.html?event=${encodeURIComponent(D.eventId)}">Wydarzenie w kalendarzu</a>`;
    else if(url) link = `<a class="aw-link" href="${esc(url)}" target="_blank" rel="noopener">${kind[1]}${NEWTAB}</a>`;
    return `<div class="dp-special dp-special--${sk}${D.empty === 'closed' || D.empty === 'hours' ? ' is-closed' : ''}">
      <span class="dp-special__sq" aria-hidden="true"></span>
      <div><div class="dp-special__t">${esc(D.label || 'Dzień specjalny')}</div>
      ${txt ? `<div class="dp-special__s">${txt}</div>` : ''}</div>
      ${link}
    </div>`;
  }

  // is-closed: baner mówi wszystko o dniu bez ceremonii (today.html nie dopisuje wtedy „seanse już się zakończyły”)

  /* Dlaczego nie ma planu: uczciwa informacja zamiast starego albo demonstracyjnego planu */
  function why(D, go){
    const url = srcOf(D), kind = srcKind(url);
    const where = url ? `Aktualnego programu szukaj <a class="aw-link" href="${esc(url)}" target="_blank" rel="noopener">${kind[0]}${NEWTAB}</a>.` : 'Aktualny program podaje obiekt.';
    const k = D.missing || D.empty;
    const txt = k==='gone' ? `Plan na ten ${today() > D.until ? 'tydzień' : 'dzień'} nie jest jeszcze u nas. ${where}`
      : k==='unknown' && D.dated ? `Obiekt nie podał ceremonii na ten dzień. ${nearestHtml(D.objId, D.day, 'Najbliższe:', go)}`.trim()
      : k==='unknown' ? `Nie mamy jeszcze planu ceremonii tego obiektu. ${where}`
      : D.known !== false ? `Tego dnia nie ma ceremonii. ${nearestHtml(D.objId, D.day, 'Najbliższe:', go)}`.trim()
      : `Nie mamy godzin ceremonii na ten dzień. ${nearestHtml(D.objId, D.day, 'Najbliższe w planie:', go)} ${where}`;
    return `<p class="dp-why${D.missing && D.empty ? ' dp-why--gone' : ''}">${txt}</p>`;
  }

  // święto bez wpisu: zwykły plan z zastrzeżeniem. Osobny div, bo .dp-why obok listy chowa w today.html zdanie o zakończonych seansach
  function holidayNote(D){
    if(!D.holiday || !D.rows.length) return '';
    const url = srcOf(D), kind = srcKind(url);
    return `<div><p class="dp-why">W święta godziny mogą być inne. ${url ? `Sprawdź je <a class="aw-link" href="${esc(url)}" target="_blank" rel="noopener">${kind[0]}${NEWTAB}</a>.` : 'Przed wizytą zapytaj obiekt.'}</p></div>`;
  }

  /* Plan dnia jako HTML. opts: { showDuty:true, hidePast:true, idp:'dp' } */
  function render(D, opts={}){
    if(!D) return `<p class="aw-empty">Obiekt nie podał planu ceremonii.</p>`;
    const st = states(D);
    const pastN = [...st.values()].filter(s => s.k==='past').length;
    const hidePast = opts.hidePast !== false && pastN > 0 && pastN < D.rows.length;
    const sk = mark(D) || 'local';
    const leads = n => D.day === today() ? (n === 1 ? 'Dziś prowadzi' : 'Dziś prowadzą') : n === 1 ? 'Prowadzi' : 'Prowadzą';
    const duty = opts.showDuty === false || D.demo || (D.dutyDemo && !D.rows.length) || (!D.duty.length && (D.src || D.missing || D.empty==='closed' || (D.evs || []).length)) ? '' : `<div class="dp-duty">
        <span class="dp-duty__k">${D.dutyDemo ? 'Przykładowi prowadzący' : leads(D.duty.length)}</span>
        ${D.duty.length ? `<span class="dp-duty__v">${D.duty.map(personLink).join('')}</span>` : `<span class="dp-duty__none">Obiekt nie podał jeszcze saunamistrzów na ten dzień.</span>`}
        ${D.who && D.who.lead ? `<span class="dp-duty__lead">Kierownik zmiany: ${personLink(D.who.lead)}</span>` : ''}
        ${D.who && D.who.mine ? `<span class="dp-duty__demo">Grafik podany przez obiekt${typeof D.who.checked==='string' ? `, stan na ${dayMon(D.who.checked)}` : ''}. Skład może się zmienić.</span>` : D.who && opts.go ? `<span class="dp-duty__demo">Według <a class="aw-link" href="${esc(httpUrl(D.who.src))}" target="_blank" rel="noopener">grafiku ${srcKind(D.who.src)[0]}${NEWTAB}</a>, stan na ${dayMon(D.who.checked)}. Skład może się zmienić.</span>` : ''}
        ${D.dutyDemo ? '<span class="dp-duty__demo">Obiekt nie podał jeszcze, kto prowadzi ceremonie. Nazwiska pokazują, jak będzie wyglądał dyżur.</span>' : ''}
      </div>`;
    // prowadzący wydarzenia z tego dnia; gdy cały plan dnia to to wydarzenie i nikogo innego nie znamy, pasek wygląda jak zwykły
    const plain = D.evs && D.evs.length === 1 && D.evs[0].whole && !D.duty.length;
    const evs = opts.showDuty === false ? '' : (D.evs || []).map(e => `<div class="dp-duty dp-duty--ev">
        <span class="dp-duty__k">${plain ? leads(e.m.length) : `<a class="aw-link" href="calendar.html?event=${encodeURIComponent(e.id)}">${esc(e.title)}</a>${e.t ? `, ${esc(e.t)}` : ''}`}</span>
        <span class="dp-duty__v">${e.m.map(personLink).join('')}</span>
      </div>`).join('');
    const rows = D.rows.map((r, i) => {
      const s = st.get(i) || {};
      const cls = ['dp-row', r.quiet && 'is-quiet', r.extra && `is-extra is-${sk}`, s.k && `is-${s.k}`].filter(Boolean).join(' ');
      const meta = [r.s, r.tmp].filter(Boolean).join(', ');
      const people = (r.m && r.m.length) ? r.m.map(personLink).join('') : '';
      return `<li class="${cls}"${s.k==='past' && hidePast ? ' data-past hidden' : s.k==='past' ? ' data-past' : ''}>
        <span class="dp-t">${esc(r.t)}${r.end ? `<span class="dp-t__end">do ${esc(r.end)}</span>` : ''}</span>
        <span class="dp-main">
          <span class="dp-n">${esc(r.n)}</span>
          ${meta ? `<span class="dp-s">${esc(meta)}</span>` : ''}
          ${r.extra && D.mode!=='only' ? `<span class="dp-x"><span class="dp-x__sq" aria-hidden="true"></span>${D.mode==='plus' && D.label && D.label.length <= 40 ? `Dodatkowo: ${esc(D.label)}` : 'Ceremonia dodatkowa'}</span>` : ''}
        </span>
        <span class="dp-m">${people}</span>
        <span class="dp-state">${s.txt ? `<span class="dp-state__t dp-state__t--${s.k}">${s.txt}</span>` : s.k==='past' ? '<span class="aw-sr">Zakończone</span>' : ''}</span>
      </li>`;
    }).join('');
    const pastBtn = hidePast ? `<button type="button" class="dp-pastbtn" aria-expanded="false" data-dp-past>Pokaż wcześniejsze ceremonie (${pastN})</button>` : '';
    // D.empty (powód z resolve) zastępuje listę; dzień nieczynny i dzień z innymi godzinami opisuje już baner
    const list = D.empty ? (D.empty==='closed' || D.empty==='hours' ? '' : why(D, opts.go))
      : `<ol class="dp-list${D.assign || D.rows.some(r => r.m && r.m.length) ? '' : ' no-assign'}">${rows || '<li class="dp-empty">Obiekt nie podał godzin ceremonii na ten dzień.</li>'}</ol>${D.missing ? why(D) : ''}`;
    return `${specialBanner(D)}${holidayNote(D)}${duty}${evs}
      ${pastBtn}
      ${list}
      ${!D.assign && !D.demo && !D.src && D.rows.length && D.duty.length && !D.dutyDemo ? `<p class="dp-note">Obiekt podaje dyżur dnia bez przypisania saunamistrzów do konkretnych ceremonii.</p>` : ''}
      ${D.rows.length && localTime(D) ? `<p class="dp-note">${localTime(D)}</p>` : ''}
      ${D.note ? `<p class="dp-note">${esc(D.note)}${D.demo ? ` <a class="aw-link" href="manage-plan.html?id=${D.objId}">Prowadzisz ten obiekt? Dodaj prawdziwy plan i saunamistrzów</a>` : ''}</p>` : ''}`;
  }

  /* Pasek 7 dni (role=tablist) + plan. opts: { days:7, start:iso } */
  function mount(el, objId, opts={}){
    const n = opts.days || 7, now = opts.start || today();
    // dzień z odnośnika spoza bieżącego tygodnia (np. zawody za dwa tygodnie): pasek zaczyna się od niego, a pod nim jest powrót
    const later = /^\d{4}-\d{2}-\d{2}$/.test(opts.day||'') && opts.day > addDays(now, n-1) && opts.day <= addDays(now, 120);
    const mon = d => { const w = addDays(d, -((new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7)); return w < now ? now : w; }, start = later ? mon(opts.day) : now;   // od poniedziałku tamtego tygodnia
    const days = Array.from({length:n}, (_, i) => addDays(start, i));
    const uid = 'dp' + Math.random().toString(36).slice(2,7);
    const first = nearest(objId, start, n); // bez wskazanego dnia plan otwiera się na najbliższym dniu z ceremoniami
    let cur = opts.day && days.includes(opts.day) ? opts.day : first && days.includes(first.day) ? first.day : days[0];
    // cały tydzień bez planu: jeden komunikat zamiast siedmiu takich samych zakładek (klasa dp-gone chowa też zdanie „Według planu na stronie obiektu…”)
    const week = days.map(d => resolve(objId, d)), gone = week.every(D => D && D.mode==='base' && D.missing && !D.duty.length);
    const P = plan(objId);
    el.classList.toggle('dp-gone', gone || !!(P && P.expired)); // po terminie zdanie o planie znika także wtedy, gdy w tygodniu jest dzień wyjątkowy
    if(gone){ el.innerHTML = why(week[0]); return { show(){}, get day(){ return cur; } }; }
    const tab = d => { const D = resolve(objId, d); const sk = D ? mark(D) : '', none = !!D && !D.rows.length;
      return `<button type="button" role="tab" class="dp-tab${none ? ' is-none' : ''}" id="${uid}-t-${d}" aria-controls="${uid}-p" aria-selected="${d===cur}" tabindex="${d===cur?0:-1}" data-day="${d}">
        <span class="dp-tab__d">${dayName(d,{short:true})}</span>${sk ? `<span class="dp-tab__sq dp-tab__sq--${sk}" aria-hidden="true"></span><span class="aw-sr"> (${esc(D.label || 'dzień specjalny')})</span>` : none ? `<span class="aw-sr"> (${D.missing || !D.known ? 'brak planu' : 'bez ceremonii'})</span>` : ''}</button>`; };
    el.innerHTML = `<div class="dp-tabs" role="tablist" aria-label="Dzień planu">${days.map(tab).join('')}</div>${later ? `
      <p class="dp-back"><a class="aw-link" href="object.html?id=${esc(String(objId))}#plan-dnia">Pokaż bieżący tydzień</a></p>` : ''}
      <div class="dp-panel" role="tabpanel" id="${uid}-p" tabindex="0"></div>`;
    const panel = el.querySelector('.dp-panel');
    const show = d => {
      cur = d;
      el.querySelectorAll('.dp-tab').forEach(b => { const on = b.dataset.day===d; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', `${uid}-t-${d}`);
      panel.innerHTML = `<h3 class="dp-day">${esc(dayName(d))}</h3>` + render(resolve(objId, d), { ...opts, go:days });
      const D = resolve(objId, d);
      if(D && (D.empty==='closed' || D.empty==='hours')){ const t = nearestHtml(objId, d, 'Najbliższe ceremonie:', days); if(t) panel.insertAdjacentHTML('beforeend', `<p class="dp-why">${t}</p>`); }
      bindPast(panel);
      if(opts.onChange) opts.onChange(d);
    };
    el.querySelector('.dp-tabs').addEventListener('click', e => { const b = e.target.closest('.dp-tab'); if(b) show(b.dataset.day); });
    panel.addEventListener('click', e => { const b = e.target.closest('[data-dp-go]'); if(b){ const d = b.dataset.dpGo; show(d); el.querySelector(`.dp-tab[data-day="${d}"]`).focus(); } });
    el.querySelector('.dp-tabs').addEventListener('keydown', e => {
      const list = [...el.querySelectorAll('.dp-tab')], i = list.findIndex(b => b.dataset.day===cur);
      let j = null;
      if(e.key==='ArrowRight') j = Math.min(list.length-1, i+1); else if(e.key==='ArrowLeft') j = Math.max(0, i-1);
      else if(e.key==='Home') j = 0; else if(e.key==='End') j = list.length-1;
      if(j!=null){ e.preventDefault(); show(list[j].dataset.day); list[j].focus(); }
    });
    show(cur);
    return { show, get day(){ return cur; } };
  }
  function bindPast(root){
    const b = root.querySelector('[data-dp-past]'); if(!b) return;
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      root.querySelectorAll('[data-past]').forEach(li => { li.hidden = !open; });
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Ukryj wcześniejsze ceremonie' : `Pokaż wcześniejsze ceremonie (${root.querySelectorAll('[data-past]').length})`;
    });
  }

  /* Gdzie prowadzi saunamistrz danego dnia: [{ objId, name, href, flag, city, D, rows, dutyOnly }] */
  function forMaster(name, day){
    return planIds().map(id => {
      const D = resolve(id, day); if(!D) return null;
      const rows = D.rows.filter(r => (r.m||[]).includes(name));
      const onDuty = D.duty.includes(name);
      if(!rows.length && !onDuty) return null;
      const o = objectOf(id) || {};
      return { objId:id, name: nice(o.name) || `Obiekt ${id}`, href: A.objectHref(o.name, id) + '#plan-dnia', flag: o.flag || A.flagOfCountry(o.country), country: o.country || '', D, rows, dutyOnly: !rows.length, onDuty };
    }).filter(Boolean);
  }

  window.AWDay = { DATA, rosterOf, today, addDays, dayName, mins, resolve, render, mount, forMaster, planIds, plan, overrides, saveOverride, clearOverride, hold, person, personLink, objectOf, nice, rowKey, pickBase, SCOPE_KEY, states, bindPast, nearest, nearestText, hoursText, nextDay,
    // święta w najbliższych dniach, o które warto zapytać obiekt: ma wtedy zwykłe ceremonie, a nie podał, czy działa normalnie
    holidaysToAsk: (objId, days) => Array.from({ length:days||14 }, (_, i) => addDays(today(), i)).filter(d => (resolve(objId, d)||{}).holiday),
    holidaySoon: (country, days) => Array.from({ length:days||10 }, (_, i) => addDays(today(), i)).some(d => isHoliday(d, country)) };
})();
