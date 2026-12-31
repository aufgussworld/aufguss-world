/* Karta oceny obiektu: kategorie, wagi i liczenie w jednym miejscu. Korzystają z tego formularz, karta obiektu, ranking recenzenta i panel administratora.
   Projekt: design-refresh-2026/16-karta-oceny.md. Te same klucze i punkty pilnuje baza (scorecard_criteria w supabase/migrations/0021_scorecards.sql), a zgodność sprawdza supabase/test/scorecard-tests.mjs.
   Zmiana kategorii albo wag = nowy numer wersji tu i w bazie; karty w dawnej wersji muszą dalej dać się policzyć.

   Karta: { v:numer obiektu, by:slug recenzenta, d:data wizyty, ver:wersja, p:{ klucz:liczba | 'x' }, best, improve }. 'x' = „nie wiem”: punkty tej kategorii znikają z sumy.
     calc(p)              { sum, max, skip, left, pct, cats:[{ k, n, g, m, pct, x }] }   x: niczego w tej kategorii nie sprawdzono
     bars(cats)           paski dla gościa: jedenaście głównych kategorii i dwa zbiorcze
     valid(p, wersja)     czy to pełna karta w skali
     venue(karty, id, dziś)     { n, pct, cats, water, people:[{ by, card, older, used, counts, why }] } albo null
     ranking(karty, slug)       { rows:[{ v, card, pct, pos }], out:[{ v, card }] }
   Test: tools/testy/scorecard.js */
(function(W){
  'use strict';
  const VERSION = 1, SKIP = 20, YEARS = 2;   // ponad 20 punktów „nie wiem”: karta poza średnią; do średniej liczą się wizyty z dwóch lat
  const one = (k, max) => [{ k, t:'', max, d:'' }];
  const groups = [
    { n:'Najważniejsze', cats:[
      { k:'roz', n:'Różnorodność saun', d:['Od łagodnej po bardzo gorącą, parowa, bania, coś wyjątkowego.', '10: kilkanaście różnych. 6: pięć albo sześć. 2: jedna lub dwie.'], rows:one('roz', 10) },
      { k:'jak', n:'Jakość saun i obiektu', d:['Ławy, piece, drewno, powietrze, światło i stan całego obiektu.', '10: wzór dla innych. 5: zadbane, ale widać lata. 2: zaniedbane.'], rows:one('jak', 10) },
      { k:'zew', n:'Strefa zewnętrzna', d:['Sauny i odpoczynek na świeżym powietrzu. Naturalny akwen to osobne wyróżnienie.'], rows:[
        { k:'ogr', t:'Ogród, sauny i miejsce do odpoczynku', max:7, d:'7: ogród z saunami i leżakami. 4: taras albo dziedziniec. 0: nie ma.' },
        { k:'wod', t:'Naturalny akwen: staw, jezioro, rzeka albo morze', max:3, d:'3: kąpiel tuż obok saun. 2: kawałek dalej albo tylko w sezonie. 1: sam widok na wodę. 0: nie ma.' }] },
      { k:'hig', n:'Higiena', d:['Ławy, prysznice, baseny, toalety i szatnie, także w tłoku.', '10: czysto przez cały dzień. 5: drobne wpadki. 0: brudno.'], rows:one('hig', 10) },
      { k:'cer', n:'Ceremonie saunowe', d:['Patrz na program całego dnia, nie na jeden seans.'], rows:[{ k:'cer', t:'Ile ich jest i jak są różne', max:8, d:'' }, { k:'poz', t:'Poziom prowadzenia', max:2, d:'' }] },
      { k:'kul', n:'Kultura saunowania', d:['Liczy się to, co naprawdę dzieje się w saunie, nie sam regulamin.', '8: bez strojów, ręcznik pod całym ciałem, cisza, obsługa pilnuje zasad z wyczuciem. 4: zasady są, ale nikt ich nie pilnuje. 2: najwyżej tyle, gdy wszyscy siedzą w strojach.'], rows:one('kul', 8) },
      { k:'rel', n:'Relaks i wypoczynek', d:['Leżanki, cisza, wygoda, widok.', '7: zawsze jest gdzie odpocząć. 3: miejsc brakuje. 0: nie ma gdzie usiąść.'], rows:one('rel', 7) },
      { k:'usl', n:'Usługi w cenie i dodatkowe', d:['Co dostajesz w bilecie: ceremonie, peeling do wzięcia w łaźni, wodę albo herbatę. Płatne ceremonie też dają punkty, jeśli są naprawdę czymś extra.'], rows:one('usl', 5) },
      { k:'spa', n:'Spa i wellness', d:['Masaże, zabiegi, baseny, jacuzzi: wybór i poziom.'], rows:one('spa', 5) },
      { k:'res', n:'Restauracja', d:['Jakość w stosunku do ceny.', '5: świetna i w uczciwej cenie. 3: w porządku. 1: jest, ale słaba albo za droga. 0: nie ma.'], rows:one('res', 5) },
      { k:'noc', n:'Nocleg', d:['Jakość w stosunku do ceny.', '5: świetny i w uczciwej cenie. 3: w porządku. 1: jest, ale słaby albo za drogi. 0: nie ma.'], rows:one('noc', 5) }] },
    { n:'Mniej ważne', bar:{ k:'g2', n:'Ceny, parking, ręczniki' }, cats:[
      { k:'cen', n:'Cena i karnety', d:['Bilet na tle okolicy i to, ile płaci stały bywalec: Multisport, karnet bez limitu.'], rows:one('cen', 5) },
      { k:'par', n:'Parking', d:['2: darmowy i blisko. 1: płatny albo dalej. 0: nie ma gdzie stanąć.'], rows:one('par', 2) },
      { k:'rec', n:'Ręczniki i szlafroki', d:['Koszt wypożyczenia.', '2: w cenie albo tanio. 0: drogo lub nie ma.'], rows:one('rec', 2) },
      { k:'pee', n:'Koszt peelingów', d:['1: w cenie albo za parę złotych. 0: drogo lub nie ma.'], rows:one('pee', 1) }] },
    { n:'Dodatkowo', bar:{ k:'g3', n:'Noce, zawody, wydarzenia' }, cats:[
      { k:'nsa', n:'Noce saunowe', d:['2: regularnie. 1: kilka razy w roku. 0: nie ma.'], rows:one('nsa', 2) },
      { k:'zaw', n:'Zawody', d:['2: mistrzostwa albo eliminacje. 1: mniejszy turniej. 0: nie ma.'], rows:one('zaw', 2) },
      { k:'wyd', n:'Wydarzenia specjalne', d:['Goście specjalni, warsztaty, wieczory tematyczne.'], rows:one('wyd', 1) }] }];
  const cats = groups.flatMap(g => g.cats), rows = cats.flatMap(c => c.rows), keys = rows.map(r => r.k), MAX = new Map(rows.map(r => [r.k, r.max]));
  // Jedno zaokrąglenie karty, pasków, średnich i rankingu, takie samo jak w bazie: najpierw mnożenie, potem ucięcie szumu. Inaczej 46/80*100 to w komputerze 57,4999…, a baza ma 58.
  const share = (g, m) => g*100/m, round = x => Math.round(Number(x.toFixed(6))), maxOf = k => MAX.get(k)||0, pc = (g, m) => (m ? round(share(g, m)) : null), whole = (x, k) => Number.isInteger(x) && x>=0 && x<=maxOf(k);

  function calc(p){
    let sum = 0, max = 0, skip = 0, left = 0; p = p||{};
    const out = cats.map(c => { let g = 0, m = 0, x = 0; for(const r of c.rows){ const v = p[r.k]; if(v==='x'){ skip += r.max; x++; } else if(whole(v, r.k)){ g += v; m += r.max; } else left++; } sum += g; max += m; return { k:c.k, n:c.n, g, m, pct:pc(g, m), x:!m && x>0 }; });
    return { sum, max, skip, left, pct:pc(sum, max), cats:out };
  }
  function bars(list){
    const at = new Map(list.map(c => [c.k, c]));
    return groups.flatMap(g => { const L = g.cats.map(c => at.get(c.k)); if(!g.bar) return L; const G = L.reduce((a, c) => a+c.g, 0), m = L.reduce((a, c) => a+c.m, 0); return [{ k:g.bar.k, n:g.bar.n, g:G, m, pct:pc(G, m), x:!m && L.some(c => c.x) }]; });
  }
  const valid = (p, ver) => ver===VERSION && !!p && typeof p==='object' && !Array.isArray(p) && Object.keys(p).length===keys.length && keys.every(k => Object.hasOwn(p, k) && (p[k]==='x' || whole(p[k], k))) && keys.some(k => p[k]!=='x');
  const cards = L => (Array.isArray(L) ? L : []).filter(c => c && c.by && /^\d{4}-\d{2}-\d{2}$/.test(c.d) && valid(c.p, c.ver)), newest = (a, b) => (a.d<b.d ? 1 : a.d>b.d ? -1 : 0);
  const mean = L => L.reduce((a, x) => a+x, 0)/L.length;

  function venue(list, id, today){
    const L = cards(list).filter(c => String(c.v)===String(id)).sort(newest); if(!L.length) return null;
    const from = `${Number(today.slice(0, 4))-YEARS}${today.slice(4)}`, why = c => (calc(c.p).skip>SKIP ? 'skip' : c.d<from ? 'old' : ''), by = new Map(); L.forEach(c => by.set(c.by, [...(by.get(c.by)||[]), c]));
    const people = [...by].map(([slug, l]) => { const used = l.find(c => !why(c))||null; return { by:slug, card:l[0], older:l.slice(1), used, counts:!!used, why:why(l[0]) }; }), R = people.filter(p => p.used).map(p => ({ r:calc(p.used.p), p:p.used.p }));
    const all = R.map(x => bars(x.r.cats)), wod = R.map(x => x.p.wod).filter(x => x!=='x');
    return { n:R.length, pct:R.length ? round(mean(R.map(x => share(x.r.sum, x.r.max)))) : null, water:wod.length>0 && mean(wod)>=2,
      cats:R.length ? all[0].map((b, i) => { const s = all.map(a => a[i]).filter(a => a.m); return { k:b.k, n:b.n, pct:s.length ? round(mean(s.map(a => share(a.g, a.m)))) : null }; }) : [], people };
  }
  /* miejsca w kolejności: ten sam procent = to samo miejsce, następne przeskakuje (1, 2, 2, 4) */
  const places = L => { let pos = 0; return L.map((x, i) => { if(!i || x.pct!==L[i-1].pct) pos = i+1; return { ...x, pos }; }); };
  function ranking(list, slug){
    const by = new Map(); cards(list).filter(c => c.by===slug).sort(newest).forEach(c => by.set(Number(c.v), [...(by.get(Number(c.v))||[]), c])); const rows = [], out = [];
    for(const [v, l] of by){ const card = l.find(c => calc(c.p).skip<=SKIP); if(card){ const r = calc(card.p); rows.push({ v, card, pct:r.pct, exact:share(r.sum, r.max) }); } else out.push({ v, card:l[0] }); }
    return { rows:places(rows.sort((a, b) => b.exact-a.exact || newest(a.card, b.card)).map(({ exact, ...x }) => x)), out };
  }
  const S = { version:VERSION, SKIP, YEARS, groups, cats, keys, maxOf, calc, bars, valid, venue, ranking, places };
  W.AUFGUSS_SCORECARD = S; if(typeof module==='object' && module.exports) module.exports = S;
})(typeof window==='undefined' ? globalThis : window);
