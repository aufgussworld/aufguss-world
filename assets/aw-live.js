/* aufguss.world: zmiany z bazy naniesione na dane portalu (window.AWLive).
   Portal czyta dane z plików data/*.js. Serwis (server/lib/live.js) dopisuje obok pliki live/objects.js, live/content.js, live/people.js i live/reviews.js
   z tym, co właściciele zmienili w bazie. Ten skrypt nakłada je na window.AUFGUSS_* i musi stać zaraz po plikach data/ i live/, a przed resztą.
   Bez plików live/ niczego nie zmienia. Nie zależy od aw.js.

   Zasady:
     · Karta z pliku zmian jest pełna. Pole, które baza zna, a którego w karcie nie ma, jest puste i znika ze strony.
     · Pola, których baza nie zna (miejscowość z adresu pocztowego, lifehack, film, trivia, squad, src, exp, tx, tags, next, grafik who), zostają z plików.
     · Profil osoby: pole, którego nie ma, zostaje z plików; pole puste ('' albo []) czyści treść.
     · Każdą kartę nakładamy osobno. Zła karta zostaje pominięta i niczego nie zabiera pozostałym.
     · Nie tworzymy tabeli, której strona nie wczytała.
     · Nową nazwę i miejsce obiektu dostają też wydarzenia, turnieje, profile osób, grupy i szkoleniowcy (wpisy z numerem obiektu). Dawna nazwa zostaje
       w polu was obiektu: szukają po niej AW.findObject i AWEvents. Obiekt z pliku zmian ma owned: true z prowadzącymi, false bez nich.

     AWLive.apply({ objects, content, people, reviews })             to samo dla dowolnych danych
     AWLive.venue(numer portalu, karta, ustawienia planu)    świeża karta z bazy (venue_edit_state) na stronie właściciela
     AWLive.load('content')                                  plik zmian dla danych, które strona dociąga później; obietnica, która się nie urywa
     AWLive.weekText(wiersze)                                krótkie godziny z wierszy (opening)
     AWLive.slug(nazwa)                                      klucz osoby, taki jak saunamasters.slug
   Ustawienia planu z panelu obiektu trafiają do window.AUFGUSS_LIVE_PANELS[numer]; czyta je assets/aw-dayplan.js. */
(function(){
  'use strict';
  const W = window, isObj = x => !!x && typeof x==='object' && !Array.isArray(x), clone = v => safe(JSON.parse(JSON.stringify(v)));
  const isId = n => Number.isSafeInteger(n) && n>0, text = v => (typeof v==='string' ? v.trim() : ''), list = v => (Array.isArray(v) ? v : []);
  const own = (T, k) => (isObj(T) && Object.prototype.hasOwnProperty.call(T, k) ? T[k] : undefined), BANNED = /^(__proto__|constructor|prototype)$/;
  const each = (L, fn) => list(L).forEach((x, i) => { try{ fn(x); }catch(e){ console.warn('[aw-live] pominięto wpis', i, e.message); } });
  const need = (ok, why) => { if(!ok) throw new Error(why); };
  const web = v => (/^https?:\/\/[^\s"'<>\\]+$/i.test(text(v)) ? text(v) : '');
  /* adres zdjęcia: plik portalu (strony leżą o folder niżej, stąd „../”) albo pełny adres https */
  const img = v => { const s = text(v); return /^https:\/\/[^\s"'<>\\]+$/i.test(s) ? s : /^[a-z0-9][\w.-]*(\/[\w.-]+)+$/i.test(s) && !/(^|\/)\.\.?(\/|$)/.test(s) ? '../'+s : ''; };
  /* kawałki karty przepisywane w całości (cechy, plan, style, współprace): tekst zostaje dosłowny, a pole z adresem musi być stroną http(s), plikiem portalu,
     mailto/tel albo numerem zdjęcia z profilu. Inny adres („javascript:”, „//obcy.adres”) znika. */
  const ADDR = /^(url|href|link|www|fb|ig|page|site|website|src|srcS|photo|logo|source)$/, addr = v => (web(v) || img(v) || /^((mailto|tel):[^\s"'<>\\]+|\.\.\/[\w./-]+|[\w-]+(\.html)?([?#][^\s"'<>\\]*)?)$/i.test(text(v)) ? v : '');
  const safe = (v, k) => (Array.isArray(v) ? v.map(x => safe(x, k)) : isObj(v) ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, safe(b, a)])) : typeof v==='string' && ADDR.test(k) ? v.split(/\s+/).map(addr).filter(Boolean).join(' ') : v);
  const side = v => (Number.isFinite(v) && v>0 ? v : undefined), focus = v => (/^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/.test(text(v)) ? text(v) : '');
  const put = (o, k, v) => { if(v===undefined || v===null || v==='' || (Array.isArray(v) && !v.length)) delete o[k]; else o[k] = v; };

  /* ───────── obiekty ───────── */
  const FACT = { saunas:'Liczba saun', hours:'Godziny strefy saun', price:'Bilet do strefy saun', age:'Wiek', extra:'Warto wiedzieć' };
  const O = () => (Array.isArray(W.AUFGUSS_OBJECTS) ? W.AUFGUSS_OBJECTS : null), T = name => (isObj(W['AUFGUSS_'+name]) ? W['AUFGUSS_'+name] : null);
  const head = r => { need(isObj(r) && isId(r.portalId) && isObj(r.card), 'zły kształt karty'); return r.card; };
  const day = v => (/^\d{4}-\d{2}-\d{2}/.test(text(v)) ? text(v).slice(0, 10) : '');
  const signed = (x, r) => { if(day(r.verified)) x.verified = day(r.verified); if(/^[a-z_]{1,20}$/.test(text(r.by))) x.by = r.by; return x; };

  /* Stan działania z bazy: napis taki jak dotąd w plikach. Bez tego pola obiekt działa normalnie. Nieznany stan niczego nie zmienia. */
  const STATE = { limited:'Działa częściowo', temporarily_closed:'Tymczasowo zamknięty', closed:'Zamknięty' }, SAME = { 'Częściowo w remoncie':'limited' };
  function stateRow(o, v){
    if(v!==undefined && v!==null && !(isObj(v) && (v.state==='open' || own(STATE, v.state)))) return; const s = v || {};
    if(!s.state || own(SAME, o.status)!==s.state) put(o, 'status', own(STATE, s.state)); put(o, 'statusNote', text(s.note)); put(o, 'season', text(s.season));
  }
  /* nazwa i miejsce powtórzone poza listą obiektów */
  const low = s => text(s).toLocaleLowerCase('pl');
  function renamed(o, was){
    const set = {}; ['city', 'country', 'flag'].forEach(k => { if(o[k] && o[k]!==was[k]) set[k] = o[k]; });
    const name = low(was.name)!==low(o.name) ? o.name : ''; if(name) o.was = [...new Set([...list(o.was), was.name])].filter(n => low(n)!==low(name)); if(!name && !Object.keys(set).length) return;
    const fix = (x, key) => { if(name) x[key] = name; Object.keys(set).forEach(k => { if(k in x) x[k] = set[k]; }); }, mine = (L, id, f) => list(L).forEach(x => { if(isObj(x) && x[id]===o.id) f(x); });
    mine(W.AUFGUSS_EVENTS, 'objId', e => { if(isObj(e.venue) && !e.venue.free && !e.venue.net) fix(e.venue, 'name'); });
    list(W.AUFGUSS_TOURNAMENTS).forEach(t => { if(!isObj(t)) return; mine([t.host], 'objectId', h => fix(h, 'venue')); list(t.stages).forEach(s => mine((s||{}).entries, 'objectId', x => fix(x, 'venue'))); });
    [...Object.values(T('PROFILES')||{}), ...Object.values(T('JUDGES')||{}), ...lists().flat()].forEach(p => mine((p||{}).venues, 'id', v => fix(v, 'name')));
    if(!name) return; list(W.AUFGUSS_GROUPS).forEach(g => mine([(g||{}).owner], 'objectId', w => { w.name = name; delete w.display; })); const N = (T('TRAINERS')||{}).names; if(own(N, o.id)) N[o.id] = name;
  }
  function objectRow(r){
    const c = head(r), id = r.portalId, L = O(), i = L ? L.findIndex(o => o && o.id===id) : -1, town = i>=0 ? L[i].city : null, a = isObj(c.address) ? c.address : null, g = isObj(c.geo) ? c.geo : {}, pin = Number.isFinite(g.lat) && Number.isFinite(g.lng) && Math.abs(g.lat)<=90 && Math.abs(g.lng)<=180;
    need(text(c.name), 'karta bez nazwy'); if(L) need(i>=0 || pin, 'nowy obiekt bez pinezki');
    if(L){
      const flag = /^[a-z]{2}$/.test(text(c.flag)) ? text(c.flag) : i>=0 ? L[i].flag : '', land = text(a && a.country) || (L.find(o => o && flag && o.flag===flag) || {}).country || '';
      const next = i>=0 ? { ...L[i] } : { id, name:'', city:'', country:land, flag, lat:0, lng:0, tags:[], next:'Brak danych o wydarzeniach', website:'' };
      next.name = text(c.name); if(a) Object.assign(next, { city:text(a.city), country:land }); next.flag = flag; if(pin) Object.assign(next, { lat:g.lat, lng:g.lng }); next.website = web(c.website);
      const o = i>=0 ? L[i] : next, was = { ...o }; Object.assign(o, next); if(i<0) L.push(o); else renamed(o, was); stateRow(o, c.operating); if(typeof r.owned==='boolean') o.owned = r.owned;
    }
    const F = T('VENUE_FEATURES'); if(F && (isObj(c.f) || !own(F, id))){
      const old = own(F, id) || { f:{}, cards:{}, src:[] }, f = isObj(c.f) ? clone(c.f) : {}, on = list(f.benefit_cards);
      F[id] = signed({ ...old, f, cards:isObj(c.cards) ? Object.fromEntries(Object.entries(c.cards).filter(([k, v]) => on.includes(k) && isObj(v)).map(([k, v]) => [k, clone(v)])) : old.cards || {} }, r);
    }
    /* Ulica i kod idą z bazy; puste znaczy, że właściciel je skasował. Miejscowość z koperty bywa inna niż na mapie (Kałuże, poczta Pątnów) i baza jej nie zna:
       zostaje z plików, dopóki obiekt nie zmieni miasta. */
    const C = T('VENUE_CONTENT'); if(C && a){ const x = own(C, id) || (C[id] = {}), was = isObj(x.address) ? x.address : {}, at = {}; ['street', 'postal'].forEach(k => put(at, k, text(a[k]))); if(Object.keys(at).length && (town===null || town===text(a.city))) put(at, 'city', text(was.city)); put(x, 'address', Object.keys(at).length ? at : null); }
  }

  function photosOf(c, old){
    const L = [], at = new Map(), was = new Map(list(old).filter(isObj).map(p => [p.src, p]));
    list(c.photos).forEach(p => {
      if(!isObj(p) || p.use===false) return; const src = img(p.src); if(!src || at.has(p.src)) return;
      const x = { ...(was.get(src)||{}), src, w:side(p.w) || 1200, h:side(p.h) || 800 };
      put(x, 'srcS', img(p.srcS)); put(x, 'pos', focus(p.pos)); put(x, 'posM', focus(p.posM)); put(x, 'alt', text(p.alt)); put(x, 'cap', text(p.cap)); put(x, 'page', web(p.page));
      at.set(p.src, L.length); L.push(x);
    });
    return { L, at };
  }
  /* etykiety i kolejność faktów z plików zostają: po numerach pozycji szuka ich mechanizm terminów (exp) w aw.js */
  function factsOf(facts, old){
    const F = isObj(facts) ? facts : {}, order = [...list(old).map(f => Object.keys(FACT).find(k => FACT[k]===(f||[])[0])).filter(Boolean), ...Object.keys(FACT)];
    return [...new Set(order)].filter(k => text(F[k])).map(k => [FACT[k], text(F[k])]);
  }
  /* godziny w wierszach i cennik z panelu obiektu: wiersz o złym kształcie odpada sam */
  const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, ZONE = ['sauna', 'venue'], DAY = ['', 'pn', 'wt', 'śr', 'czw', 'pt', 'sb', 'nd'];
  const openingOf = v => list(v).filter(r => isObj(r) && Number.isInteger(r.day) && r.day>=1 && r.day<=7 && TIME.test(r.from) && (TIME.test(r.to) || r.to==='24:00')).map(r => { const x = { zone:ZONE.includes(r.zone) ? r.zone : 'sauna', day:r.day, from:r.from, to:r.to }; put(x, 'note', text(r.note)); return x; });
  const pricesOf = v => list(v).filter(r => isObj(r) && text(r.name)).map(r => { const x = { name:text(r.name) }; if(Number.isFinite(r.amount) && r.amount>=0 && /^[A-Z]{3}$/.test(r.currency)) Object.assign(x, { amount:r.amount, currency:r.currency }); if(Number.isInteger(r.min) && r.min>0) x.min = r.min; put(x, 'days', text(r.days)); put(x, 'note', text(r.note)); return x; });
  /* „pn–czw 14:00–22:00; pt 12:00–24:00”: czyta to człowiek i kalkulator cen (aw-pricing.js) */
  function weekText(rows){
    const D = [1, 2, 3, 4, 5, 6, 7].map(d => rows.filter(r => r.zone==='sauna' && r.day===d).sort((a, b) => (a.from<b.from ? -1 : 1)).map(r => `${r.from}–${r.to}`).join(', ')), out = [];
    for(let i = 0; i<7; i++){ let j = i; while(j<6 && D[j+1]===D[i]) j++; if(D[i]) out.push(`${i===0 && j===6 ? 'codziennie' : i===j ? DAY[i+1] : `${DAY[i+1]}–${DAY[j+1]}`} ${D[i]}`); i = j; }
    return out.join('; ');
  }
  function contentRow(r){
    const c = head(r), id = r.portalId, C = T('VENUE_CONTENT'), P = T('DAYPLANS_VENUES'), wrong = (v, ok) => v!==undefined && v!==null && !ok(v);   // pole o złym kształcie: zostaje to, co było
    if(C){
      const old = own(C, id) || {}, x = { ...old }, photo = wrong(c.photos, Array.isArray) ? null : photosOf(c, old.photos), say = v => typeof v==='string';
      ['lead', 'phone', 'email'].forEach(k => { if(!wrong(c[k], say)) put(x, k, text(c[k])); }); ['fb', 'ig'].forEach(k => { if(!wrong(c[k], say)) put(x, k, web(c[k])); });
      if(!wrong(c.about, Array.isArray)) put(x, 'about', list(c.about).map(text).filter(Boolean)); const rows = wrong(c.opening, Array.isArray) ? list(old.opening) : openingOf(c.opening);
      if(!wrong(c.facts, isObj)) put(x, 'facts', factsOf({ ...c.facts, hours:text((c.facts||{}).hours) || weekText(rows) }, old.facts)); put(x, 'opening', rows); if(!wrong(c.pricelist, Array.isArray)) put(x, 'pricelist', pricesOf(c.pricelist));
      if(!wrong(c.ceremonyInfo, isObj)){ const i = c.ceremonyInfo || {}, n = {}; put(n, 'text', text(i.text)); put(n, 'src', web(i.src)); put(n, 'until', day(i.until)); put(x, 'ceremonyInfo', n.text ? n : null); }
      if(photo) put(x, 'photos', photo.L);
      if(!wrong(c.strengths, Array.isArray)) put(x, 'strengths', list(c.strengths).filter(s => isObj(s) && text(s.title)).map(s => { const o = { title:text(s.title) }, n = photo && photo.at.get(s.photo); put(o, 'text', text(s.text)); if(n!==undefined && n!==null) o.photo = n; return o; }));
      C[id] = signed(x, r);
    }
    if(P && !wrong(c.plan, isObj)) planRow(P, id, c.plan);
    /* przykładowe dyżury z dayplan-data.js nie mogą stać na karcie, którą prowadzi prawdziwy obiekt; dni wyjątkowe bez znacznika demo są prawdziwe */
    const D = T('DAYPLANS'), d = D && own(D, id); if(r.owned===true && isObj(d)){ const { duty, dutyDefault, dutyDemo, ...rest } = d; D[id] = { ...rest, special:list(d.special).filter(s => s && !s.demo) }; }
    const B = W.AUFGUSS_LIVE_PANELS = W.AUFGUSS_LIVE_PANELS || {}; if(isObj(r.panel)) B[id] = clone(r.panel); else delete B[id];
  }
  const hours = b => isObj(b) && Object.values(b).some(d => Array.isArray(d) && d.length);
  function planRow(P, id, plan){
    const old = own(P, id), p = isObj(plan) ? plan : null; if(!p && !old) return;
    /* sam grafik prowadzących albo sama uwaga: takiego planu baza nie przyjmuje, więc jej milczenie nic nie znaczy */
    if(!p && !hours(old.base) && !list(old.special).length) return;
    const x = { ...(old||{}), base:p && isObj(p.days) ? clone(p.days) : {}, note:text(p && p.note), src:text(p && p.src).split(/\s+/).map(web).filter(Boolean).join(' '), valid:text(p && p.valid), assign:old ? old.assign : false };
    put(x, 'until', day(p && p.until)); put(x, 'special', p ? clone(list(p.special).filter(s => isObj(s) && day(s.date))) : []);
    if(!p && !x.who) delete P[id]; else P[id] = x;
  }
  function hideVenue(id){
    const L = O(), i = L ? L.findIndex(o => o && o.id===id) : -1; if(i>=0) L.splice(i, 1);
    [T('VENUE_CONTENT'), T('VENUE_FEATURES'), T('DAYPLANS_VENUES'), T('DAYPLANS'), W.AUFGUSS_LIVE_PANELS].forEach(X => { if(X) delete X[id]; });
  }

  /* ───────── osoby ───────── */
  /* to samo co slug() w supabase/export-venues.js i public.slugify w bazie */
  const slug = s => String(s).replace(/[Łł]/g,'l').replace(/ß/g,'ss').replace(/[Øø]/g,'o').replace(/[Đđ]/g,'d').replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0, 60).replace(/^-+|-+$/g,'');
  const KIND = { saunamistrz:'saunamistrzowie', sedzia:'sedziowie', szkoleniowiec:'szkoleniowcy' };
  /* klucz osoby liczony jak w supabase/generate-seed.js: każda pisownia z profilu prowadzi do jednej osoby. Liczymy raz, przed zmianami. */
  function keys(){
    const M = new Map(); Object.entries(T('PROFILES')||{}).forEach(([n, p]) => { if(isObj(p)) [n, p.displayName, ...list(p.aliases)].forEach(x => { if(x) M.set(slug(x), p.key || slug(p.displayName || n)); }); });
    return n => M.get(slug(n)) || slug(n);
  }
  const lists = () => { const P = T('PEOPLE'); return P ? Object.values(P).filter(Array.isArray) : []; };
  function nameOf(key, keyOf){
    const hit = n => typeof n==='string' && keyOf(n)===key; let n = Object.keys(T('PROFILES')||{}).find(hit); if(n) return n;
    for(const L of lists()){ const p = L.find(x => x && x.demo!==true && hit(x.name)); if(p) return p.name; }
    for(const e of list(W.AUFGUSS_EVENTS)){ const m = e && e.demo!==true && list(e.masters).find(x => x && hit(x.name)); if(m) return m.name; }
    return '';
  }
  /* zdjęcie z formularza: ścieżka albo { src, srcS, w, h, focus, focusM } */
  function picture(v, id, alt){
    const p = isObj(v) ? v : { src:v }, src = img(p.src); if(!src) return null; const x = { id, src, w:side(p.w) || 800, h:side(p.h) || 800, alt:text(p.alt) || alt };
    put(x, 'srcS', img(p.srcS)); put(x, 'focus', focus(p.focus)); put(x, 'focusM', focus(p.focusM)); return x;
  }
  const flagFor = land => (/^[a-z]{2}$/i.test(land) ? land.toLowerCase() : ([...(O()||[]), ...lists().flat()].find(x => x && x.country===land && x.flag) || {}).flag || '');
  const landFor = land => (/^[a-z]{2}$/i.test(land) ? ([...(O()||[]), ...lists().flat()].find(x => x && x.flag===land.toLowerCase() && x.country) || {}).country || '' : land);

  function personRow(r, keyOf){
    need(isObj(r) && text(r.key) && text(r.name) && !BANNED.test(r.key) && !BANNED.test(text(r.name)), 'zły kształt osoby'); const P = T('PROFILES'), shown = text(r.name), n = nameOf(r.key, keyOf) || shown, old = (P && own(P, n)) || {}, c = isObj(r.card) ? r.card : {}, x = { ...old, key:r.key };   // klucz z bazy zostaje po zmianie nazwiska
    if(shown!==n) x.displayName = shown; else delete x.displayName;
    const al = [...new Set([...list(old.aliases), ...list(r.aliases)].filter(a => typeof a==='string' && a && a!==n))]; if(al.length) x.aliases = al;
    const say = (k, v, src) => { if(typeof v==='string' && v.trim()!==(old[k]||'')){ x[k] = v.trim(); delete x[src]; } }; say('bio', r.bio, 'bioSrc'); say('quote', c.quote, 'quoteSrc');
    if(isObj(c.social)){ x.social = { ...(old.social||{}) }; ['fb', 'ig', 'www'].forEach(k => { if(typeof c.social[k]==='string') put(x.social, k, web(c.social[k]) || (c.social[k].trim() ? x.social[k] : '')); }); }
    const items = v => (Array.isArray(v) && v.every(isObj) ? clone(v) : null), st = items(c.styles), ar = items(c.aromaList), pa = items(c.partnerships);
    if(st) x.styles = st.map(s => { const b = list(old.styles).find(o => s.id && o.id===s.id); return b && b.photo && !s.photo ? { ...s, photo:b.photo } : s; });
    if(ar) x.aromaList = ar; if(pa) x.partnerships = pa;
    const face = c.photo ? picture(c.photo, 'live-photo', shown) : null, wide = c.cover ? picture(c.cover, 'live-cover', shown) : null;
    if(face || wide) x.photos = [face, wide].filter(Boolean).concat(list(old.photos).filter(p => !/^live-/.test((p||{}).id))); if(face) x.portrait = face.id; if(wide) x.cover = wide.id;
    const no = list(r.notMine).filter(t => typeof t==='string' && t); if(no.length) x.notMine = no; if(r.owned===true) x.owned = true;
    if(P) P[n] = x;

    const small = face && (face.srcS || face.src), L = T('PEOPLE'), land = text(r.country);
    lists().forEach(Q => Q.forEach(p => { if(p && p.name===n && small){ p.photo = small; if(face.focus) p.focus = face.focus; else delete p.focus; } }));
    if(L) list(r.kinds).forEach(k => { const Q = own(KIND, k) && L[KIND[k]]; if(!Array.isArray(Q) || Q.some(p => p && p.name===n)) return; Q.push({ name:n, country:landFor(land), flag:flagFor(land), photo:small || null, real:true }); });
    const ev = new Set(no.map(t => (/^event:(\d+)$/.exec(t)||[])[1]).filter(Boolean)); if(ev.size) list(W.AUFGUSS_EVENTS).forEach(e => { if(e && ev.has(String(e.id)) && Array.isArray(e.masters)) e.masters = e.masters.filter(m => !m || keyOf(m.name)!==r.key); });
  }
  function hidePerson(key, keyOf){
    need(text(key), 'zły klucz'); [T('PROFILES'), T('JUDGES')].forEach(X => { if(X) Object.keys(X).forEach(n => { if(keyOf(n)===key) delete X[n]; }); });
    lists().forEach(L => { for(let i = L.length-1; i>=0; i--) if(L[i] && L[i].name && keyOf(L[i].name)===key) L.splice(i, 1); });
  }

  /* ───────── recenzje blogerów i vlogerów ───────── */
  /* Recenzent z bazy zastępuje w całości swoje wpisy z pliku (data/reviews-data.js); ukryty znika. Zły wpis odpada sam. */
  function reviewsRow(live){
    const R = T('REVIEWS'); if(!R || !isObj(R.reviewers) || !isObj(live.reviewers)) return;
    const slug = k => typeof k==='string' && /^[a-z0-9-]{1,80}$/.test(k) && !BANNED.test(k), date = v => typeof v==='string' && /^\d{4}-\d{2}(-\d{2})?$/.test(v), whole = v => (Number.isSafeInteger(v) && v>0 ? v : 0), now = Object.keys(live.reviewers).filter(k => slug(k) && isObj(live.reviewers[k]) && text(live.reviewers[k].name));
    const out = new Set([...now, ...list(live.hidden).filter(slug)]); out.forEach(k => { delete R.reviewers[k]; }); ['reviews', 'off'].forEach(k => { R[k] = list(R[k]).filter(x => isObj(x) && !out.has(x.by)); });
    now.forEach(k => { const w = clone(live.reviewers[k]); put(w, 'url', web(w.url)); w.total = whole(w.total); R.reviewers[k] = w; });
    list(live.reviews).forEach(x => { if(isObj(x) && isId(x.v) && now.includes(x.by) && date(x.d) && web(x.u)) R.reviews.push(clone(x)); }); list(live.off).forEach(x => { if(isObj(x) && now.includes(x.by) && text(x.place)) R.off.push({ ...clone(x), n:whole(x.n) }); });
    /* karty oceny (0021): są tylko w bazie; skalę i wagi sprawdza data/scorecard-data.js przy liczeniu */
    const cards = list(live.scores).filter(x => isObj(x) && isId(x.v) && now.includes(x.by) && date(x.d) && x.d.length===10 && isObj(x.p)); if(cards.length) R.scores = cards.map(clone);
  }

  /* ───────── całość ───────── */
  function apply(live){
    const L = isObj(live) ? live : {}, ob = isObj(L.objects) ? L.objects : {}, co = isObj(L.content) ? L.content : {}, pe = isObj(L.people) ? L.people : {};
    each(ob.cards, objectRow); each(co.cards, contentRow); each(ob.hidden, id => { need(isId(id), 'zły numer'); hideVenue(id); });
    if(list(pe.people).length || list(pe.hidden).length){ const keyOf = keys(); each(pe.people, r => personRow(r, keyOf)); each(pe.hidden, k => hidePerson(k, keyOf)); }
    if(isObj(L.reviews)) each([L.reviews], reviewsRow);
  }
  /* karta prosto z bazy: ma też pola puste (null) i ustawienia planu w środku */
  function venue(id, card, panel, more){ const r = { ...(more||{}), portalId:id, card, panel:panel===undefined ? (card||{}).plan_panel : panel }; objectRow(r); contentRow(r); }

  /* strona dociągnęła dane później niż zwykle (plany dnia w kalendarzu, treść kart w połączeniach): nanosimy na nie te same zmiany */
  const HERE = ((W.document||{}).currentScript||{}).src || '', asked = {};
  function load(field){
    const live = () => (isObj(W.AUFGUSS_LIVE) ? W.AUFGUSS_LIVE : {}); if(!/^(objects|content|people)$/.test(field)) return Promise.resolve();
    asked[field] = asked[field] || (isObj(live()[field]) || !HERE ? Promise.resolve() : new Promise(ok => { const s = W.document.createElement('script'); s.src = new URL('../live/'+field+'.js', HERE).href; s.onload = s.onerror = () => ok(); W.document.head.append(s); }));
    return asked[field].then(() => apply({ ...(field==='objects' ? {} : { objects:{ hidden:(live().objects||{}).hidden } }), [field]:live()[field] }));
  }

  W.AWLive = { apply, venue, load, slug, weekText };
  apply(W.AUFGUSS_LIVE);
})();
