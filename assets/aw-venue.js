/* aufguss.world: cechy obiektów, karty sportowe, oceny gości (window.AWVenue). Jedno źródło dla mapy (filtry),
   karty obiektu (silne strony, „Co znajdziesz”, karty sportowe, oceny), panelu obiektu (uzupełnianie cech) i panelu
   administratora (nowe cechy). Projekt: design-refresh-2026/09-mapa-jak-booking.md.
   Wymaga: aw.js (AW), data/features-data.js, data/venue-features-data.js; opcjonalnie aw-pricing.js (bilet od ręki).
   Styl: assets/aw-venue.css (dołącza się sam).

   Gdy strona ma też treść karty (venue-content-data.js) i plany (aw-dayplan.js), cechy zgadzają się z nimi: derive() dopełnia brakujące
   i poprawia „Ceremonie”, a info.* wybiera z opisu zdania o godzinach ceremonii, rezerwacji i dojeździe.
   Tabele robi table(): na telefonie każdy wiersz staje się kartą.

   Dane obiektu: AUFGUSS_VENUE_FEATURES[id] = { f:{cecha:wartość}, cards:{program:{variants,excluded,gives,limits,surcharge,checkin}}, src[], verified, by }
   + nadpisania obiektu z panelu (localStorage aw-venue-feat-<id>) + cechy dodane przez administratora (aw-features-extra).
   record(id) → { f, cards, own:[cechy, które obiekt sam zmienił albo potwierdził], ownAt, by, verified, … }: tylko przy „own” piszemy „podał obiekt”.
   hold(id): karta tego obiektu pochodzi z bazy (assets/aw-owner.js), więc pomijamy zapisy z przeglądarki.
   saveRecord(id, { f, cards }, [zmienione cechy]) → false, gdy w przeglądarce nie ma miejsca. cardOf(id, program) → warunki karty bez notatek ze zbierania danych. */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A ? A.esc : (s=>String(s));
  const ls = {
    get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } },
    // zapis z przeglądarki bywa uszkodzony (np. sama liczba w miejscu listy): wtedy zaczynamy od pustego
    list(k){ const v = this.get(k, []); return Array.isArray(v) ? v.filter(x=>x!=null) : []; },
    obj(k){ return toObj(this.get(k, {})); },
  };
  const toObj = v => v && typeof v==='object' && !Array.isArray(v) ? v : {};
  const SELF = document.currentScript && document.currentScript.src;
  if(SELF && !document.querySelector('link[href*="aw-venue.css"]')){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = SELF.replace(/aw-venue\.js(\?.*)?$/, 'aw-venue.css'); document.head.appendChild(l);
  }

  /* ── słownik (z cechami dodanymi przez administratora) ── */
  const CATS = W.AUFGUSS_FEATURE_CATS || [];
  const BENEFITS = W.AUFGUSS_BENEFITS || [];
  const HELD = new Set();   // obiekty prawdziwego konta: kartę mamy prosto z bazy, więc zapisy z wersji pokazowej w tej przeglądarce ich nie dotyczą
  const FEATURES = () => [...(W.AUFGUSS_FEATURES || []), ...(HELD.size ? [] : ls.list('aw-features-extra').filter(f=>f.id && f.name))];
  const feat = id => FEATURES().find(f=>f.id===id);
  const optName = (f, v) => ((f.options||[]).find(o=>o.v===v)||{}).n || v;
  const benefit = id => BENEFITS.find(b=>b.id===id) || { id, name:id };
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const day = iso => A && A.dateLong && /^\d{4}-\d\d-\d\d$/.test(iso||'') ? A.dateLong(iso) : (iso||'');

  /* ── ikony (SVG, bez emoji) ── */
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    aufguss: P('<path d="M4 15c2.5-1.5 4.5-1.5 7 0s4.5 1.5 9 0"/><path d="M8 11c0-2 1.5-2.5 1.5-4.5M12 11c0-2 1.5-2.5 1.5-4.5M16 11c0-2 1.5-2.5 1.5-4.5"/><path d="M4 19h16"/>'),
    tree: P('<path d="M12 3l-5 7h3l-4 6h12l-4-6h3z"/><path d="M12 16v5"/>'),
    music: P('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    towel: P('<path d="M6 4h12v16H6z"/><path d="M6 8h12M10 4v4"/>'),
    water: P('<path d="M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M3 18.5c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M12 3.5c2 2.6 3 4.3 3 5.7a3 3 0 0 1-6 0c0-1.4 1-3.1 3-5.7z"/>'),
    sauna: P('<path d="M4 20V9l8-5 8 5v11z"/><path d="M8 20v-5h8v5M9 11.5h6"/>'),
    moon: P('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'),
    card: P('<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h4"/>'),
    food: P('<path d="M7 3.5v7a2 2 0 0 0 2 2v8M7 3.5v4M11 3.5v4M9 3.5v4"/><path d="M16.5 20.5V3.5c-2 1.5-3 4-3 7h3"/>'),
    bottle: P('<path d="M10 3.5h4v3l1.5 2.5v11h-7V9L10 6.5z"/><path d="M8.5 13h7"/>'),
    bed: P('<path d="M3.5 18.5v-10M3.5 15h17v3.5M20.5 15v-3a2.5 2.5 0 0 0-2.5-2.5h-7v5.5"/><circle cx="7" cy="12" r="1.8"/>'),
    key: P('<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12h9M17 12v3M20 12v2"/>'),
    pool: P('<path d="M3 17c2 1.3 4 1.3 6 0s4-1.3 6 0 4 1.3 6 0"/><path d="M8 14V6a2 2 0 0 1 4 0M14 14V6a2 2 0 0 1 4 0M8 9h6M8 12h6"/>'),
    hands: P('<path d="M7 20c-2-2-3-4-3-7l2-4 2 2v-5l2-1 1 6"/><path d="M17 20c2-2 3-4 3-7l-2-4-2 2v-5l-2-1-1 6"/>'),
    kids: P('<circle cx="12" cy="6" r="2.5"/><path d="M8 21l1-7-2-3 5-2 5 2-2 3 1 7"/>'),
    adult: P('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10.5h1.5V16M13 11.5a1.5 1.5 0 1 1 3 0c0 1-1.5 1.3-1.5 2.2h0a1.6 1.6 0 1 0 1.6 1.6"/>'),
    parking: P('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M10 16.5V8h3a2.5 2.5 0 0 1 0 5h-3"/>'),
    clock: P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    access: P('<circle cx="11" cy="4.5" r="1.8"/><path d="M11 7.5v6h5l2 5"/><path d="M8 10.5a5 5 0 1 0 6.5 7"/>'),
    ticket: P('<path d="M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3z"/><path d="M14.5 8.5v1.5M14.5 11.5v1M14.5 14v1.5"/>'),
    star: P('<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>'),
    check: P('<path d="M4.5 12.5l5 5 10-11"/>'),
    dash: P('<path d="M6 12h12"/>'),
    help: P('<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.4M12 16.5v.1"/>'),
    bell: P('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  };
  const icon = f => ICON[(f && f.icon) || ''] || ICON.check;

  /* ── wartości cech ── */
  const DATA = () => W.AUFGUSS_VENUE_FEATURES || {};
  function record(objId){
    const base = DATA()[objId] || {}, held = HELD.has(Number(objId));
    const local = held ? {} : ls.obj(`aw-venue-feat-${objId}`), lf = toObj(local.f), bf = base.f||{}, own = held ? Object.keys(bf) : ownOf(local, bf);
    const f = { ...bf }; if(!held) own.forEach(k=>{ f[k] = lf[k]; });
    const cards = {}; Object.keys(base.cards||{}).forEach(p=>{ cards[p] = tidyCard(base.cards[p]); });
    if(own.includes('benefit_cards')) Object.keys(toObj(local.cards)).forEach(p=>{ cards[p] = toObj(local.cards[p]); });
    return { f, cards, own, ownAt:own.length ? local.verified||null : null, tx:local.tx||base.tx||null, src:base.src||[], verified:base.verified||local.verified||null, by:base.by || (own.length ? 'venue' : null), notes:base.notes||'' };
  }
  // cechy od obiektu: lista z zapisu, a w starszych zapisach (cały profil naraz) te, które różnią się od zebranych
  const ownOf = (local, bf) => { const lf = toObj(local.f); return Array.isArray(local.own) ? local.own.filter(k=>k in lf) : Object.keys(lf).filter(k=>JSON.stringify(lf[k]??null)!==JSON.stringify(bf[k]??null)); };
  function saveRecord(objId, rec, touched){
    const key = `aw-venue-feat-${objId}`, local = ls.obj(key), bf = (DATA()[objId]||{}).f||{}, own = [...new Set([...ownOf(local, bf), ...(touched || Object.keys(rec.f||{}).filter(k=>JSON.stringify(rec.f[k]??null)!==JSON.stringify(bf[k]??null)))])];
    const f = {}; own.forEach(k=>{ f[k] = rec.f[k]===undefined ? null : rec.f[k]; });
    return ls.set(key, { ...(local.tx ? { tx:local.tx } : {}), f, own, ...(own.includes('benefit_cards') ? { cards:rec.cards } : {}), verified:A && A.todayISO ? A.todayISO() : new Date().toISOString().slice(0,10) });
  }
  /* Warunki kart sportowych zbieraliśmy z kilku źródeł i w danych zostały notatki dla nas („nie ustalono”, „wg wyników wyszukiwania”).
     Gość widzi same warunki: czego nie wiemy, tego nie piszemy, a przy niepewnym zakresie odsyłamy do kasy. */
  const UNSURE = /nie ustal|niepotwierdz|nie ?podan|wyszukiwa|stary (?:url|adres)|prawdopodobnie/i;
  function tidy(t, ask){
    t = String(t||'').trim(); if(!UNSURE.test(t)) return t.replace(/\.$/, '');
    let cut = false; const drop = x => UNSURE.test(x) && (cut = true), big = x => x.charAt(0).toUpperCase() + x.slice(1);
    const out = sentences(t.replace(/\s*\(([^()]*)\)/g, (m, x)=>drop(x) ? '' : m)).map(s=>s.replace(/\.$/, '').split(/;\s+/).filter(x=>x && !drop(x)).join('; ')).filter(Boolean).map(big).join('. ');
    return out && cut && ask ? out + ask : out;
  }
  const CHECK = '. Zakres wejścia sprawdź w kasie obiektu', CONFIRM = '; kwotę potwierdź w kasie obiektu';
  const tidied = new WeakMap();
  function tidyCard(c){ if(!c || typeof c!=='object') return {}; if(!tidied.has(c)){ const g = c.gives||c.daje, l = c.limits||c.limity;
    let gives = tidy(g, CHECK); if(gives && UNSURE.test(l||'') && !gives.endsWith(CHECK)) gives += CHECK;
    const o = { ...c, gives, limits:tidy(l), surcharge:tidy(c.surcharge, CONFIRM) }; delete o.daje; delete o.limity; tidied.set(c, o); } return { ...tidied.get(c) }; }
  const val = (objId, fid) => record(objId).f[fid];
  const known = (objId, fid) => { const v = val(objId, fid); return v!==undefined && v!==null && !(Array.isArray(v) && !v.length && fid!=='benefit_cards'); };

  /* ── zdania z opisu karty ── */
  const ABBR = /(?:^|[\s(„])(?:np|ok|m\.in|min|maks|max|godz|os|tel|ul|al|pl|św|zł|nr|tzw|r|w|ur|itd|itp|dr|im|wg|st|Ft)\.$/i;
  function sentences(t){
    const out = [];
    String(t||'').split(/(?<=[.!?])\s+(?=[\p{Lu}„"\d])/u).forEach(x=>{ const l = out.length-1; if(l>=0 && ABBR.test(out[l])) out[l] += ' ' + x; else out.push(x); });
    return out.map(x=>x.trim()).filter(Boolean);
  }
  // z długiego zdania sama część, o którą chodzi
  const clause = (x, re, cut) => x.length < 120 ? x : asSentence(x.split(cut).find(y=>re.test(y)) || x);
  const asSentence = x => { x = String(x).trim(); x = x.charAt(0).toUpperCase() + x.slice(1); return /[.!?]$/.test(x) ? x : x + '.'; };
  const contentOf = objId => (W.AUFGUSS_VENUE_CONTENT||{})[objId] || null;
  const factOf = (c, name) => ((c && c.facts || []).find(x=>x[0]===name) || [])[1] || '';
  function linesOf(c){   // { s: zdanie, k: 'first' | 'text' | 'fact' }
    if(!c) return [];
    const out = sentences(c.lead).map((s, i)=>({ s, k:i ? 'text' : 'first' }));
    (c.about||[]).forEach(a=> sentences(a).forEach(s=>out.push({ s, k:'text' })));
    ['Godziny strefy saun','Warto wiedzieć'].forEach(n=> factOf(c, n).split(/;\s+/).filter(Boolean).forEach(x=> sentences(x).forEach(s=>out.push({ s:asSentence(s), k:'fact' }))));
    return out;
  }

  /* Cechy zgodne z planem i opisem tej samej karty. Plan na każdy dzień to „Codziennie”, nawet gdy zebrane cechy mówią co innego;
     pozostałe cechy tylko dopełniamy, gdy obiektu o nie nie zapytano. { cecha: { v, txt? } } */
  const DAYS = [['w','niedziele'],['w','poniedziałki'],['we','wtorki'],['w','środy'],['w','czwartki'],['w','piątki'],['w','soboty']];
  const andList = a => a.length < 2 ? a.join('') : `${a.slice(0,-1).join(', ')} i ${a[a.length-1]}`;
  const MUSIC = /show aufguss|aufguss[ -]?show|pokaz\w* (?:aufguss|saunamistrz)|(?:aufguss\w*|ceremoni\w*|seans\w*|rytuał\w*) (?:z|przy) muzyk|gra się jak przedstawieni|grane jak małe przedstawieni/i;
  const NOSUIT = /beztekstyln|bez stroj(?:u|ów)/i, SUIT = /w strojach|stroje? kąpielow\w* (?:jest|są) (?:obowiązk|wymagan)/i;
  function derive(objId){
    const rec = record(objId), f = rec.f, c = contentOf(objId), D = W.AWDay, out = {};
    const has = k => f[k]!==undefined && f[k]!==null, mine = k => rec.own.includes(k) && has(k);   // co podał obiekt, tego nie poprawiamy
    const P = D && D.plan ? D.plan(objId) : null;
    // program z nockami albo z wieczorem dłuższym niż do 22:00: „Otwarte po 22:00” nie może mówić „Nie”
    const PG = (W.AUFGUSS_PROGRAMS||{})[objId]; if(f.late!==true && PG && (PG.days||[]).some(d=>!d.closed && (d.blocks||[]).some(b=>b.to>'22:00' || b.to<b.from))) out.late = { v:true, txt:'W wybrane dni' };
    if(P && !mine('ceremonies') && !P.noBase && !P.demoBase && !P.expired){
      const on = [1,2,3,4,5,6,0].filter(d=> D.pickBase(P.base, d).some(r=>!r.quiet));
      if(on.length===7) out.ceremonies = { v:'daily' };
      else if(on.length && f.ceremonies!=='daily') out.ceremonies = on.every(d=>d===6 || d===0)
        ? { v:'weekends', txt:on.length===2 ? '' : on[0]===6 ? 'W soboty' : 'W niedziele' }
        : { v:'some_days', txt:asSentence(`${DAYS[on[0]][0]} ${andList(on.map(d=>DAYS[d][1]))}`).slice(0, -1) };
    }
    if(!c) return out;
    const all = linesOf(c).map(l=>l.s), age = (factOf(c, 'Wiek').match(/^od (1[0-8]) lat/i)||[])[1];
    if(!has('ceremonies_music') && all.some(s=>MUSIC.test(s) && !/\bnie ma\b|bez muzyki/i.test(s))) out.ceremonies_music = { v:true };
    if(!has('adults_only') && age) out.adults_only = { v:age==='18', txt:`Od ${age} lat`, ...(age==='18' ? {} : { name:'Wiek' }) };   // „Tylko dla dorosłych: od 13 lat” byłoby sprzeczne
    if(!has('textile_free') && all.some(s=>NOSUIT.test(s)) && !all.some(s=>SUIT.test(s))) out.textile_free = { v:'saunas' };
    if(!has('parking_free') && all.some(s=>FREE_PARKING.test(s) && !LIMITED.test(s))) out.parking_free = { v:true };
    // „nocne kąpiele pt i sb 22–3, bez saun”: odpowiedź to dni i godziny, a nie samo „Nie”
    const nm = f.late!==true && !mine('late') && NIGHT.exec(factOf(c, 'Godziny strefy saun'));
    if(nm){ const D2 = nm[2].split(/, | i /).map(x=>SHORT_DAYS[x]).filter(x=>x!=null); if(D2.length) out.late = { v:!nm[5], txt:`${asSentence(`${DAYS[D2[0]][0]} ${andList(D2.map(d=>DAYS[d][1]))}`).slice(0, -1)}: ${nm[1]} ${nm[3]}–${nm[4]}${nm[5] ? ', bez saun' : ''}` }; }
    // karty wymienione w opisie, których nie ma na zebranej liście
    if(!rec.own.includes('benefit_cards') && (objOf(objId)||{}).country==='Polska'){
      const said = all.filter(s=>/kart|honoruj/i.test(s) && !/nie (?:honoruj|działa|przyjmuj|akceptuj|obowiązuj)/i.test(s)), list = f.benefit_cards||[], more = CARD_NAMES.filter(([id, re])=>!list.includes(id) && said.some(s=>re.test(s))).map(x=>x[0]);
      if(more.length) out.benefit_cards = { v:[...list, ...more] };
    }
    return out;
  }
  const NIGHT = /(nocn\w+ \p{L}+) ((?:pn|wt|śr|czw|pt|sb|nd)(?:(?:, | i )(?:pn|wt|śr|czw|pt|sb|nd))*) (\d{1,2})–(\d{1,2})(, bez saun)?/u, SHORT_DAYS = { nd:0, pn:1, wt:2, 'śr':3, czw:4, pt:5, sb:6 };
  const CARD_NAMES = [['multisport',/multi ?sport/i],['medicover',/medicover/i],['pzu',/pzu sport/i],['fitprofit',/fitprofit|vanity ?style/i],['fitsport',/fitsport/i]];
  const objOf = id => { if(!objOf.m || objOf.n!==(W.AUFGUSS_OBJECTS||[]).length){ objOf.n = (W.AUFGUSS_OBJECTS||[]).length; objOf.m = new Map((W.AUFGUSS_OBJECTS||[]).map(o=>[String(o.id), o])); } return objOf.m.get(String(id)); };
  // warunki jednej karty: z zebranych danych, a gdy ich nie ma, z ceny na karcie obiektu („MultiSport: 120 min za 14 zł”)
  function cardOf(objId, pid, rec){
    const c = { ...((rec || record(objId)).cards[pid]||{}) }, name = CARD_NAMES.find(x=>x[0]===pid), t = name && !c.gives && !c.surcharge && linesPrice(objId, name[1]);
    if(t){ c.gives = `${t[1]} w strefie saun`; c.surcharge = t[2]; } return c;
  }
  const linesPrice = (objId, re) => { const c = contentOf(objId); for(const n of ['Bilet do strefy saun','Warto wiedzieć']) for(const x of factOf(c, n).split(/;\s+/)) if(re.test(x)){ const m = /(\d+ (?:min|h|godz\.?)) za (\d+(?:,\d+)? (?:zł|€))/.exec(x); if(m) return m; } return null; };
  const FREE_PARKING = /(?:bezpłatn|darmow)\w* parking|parking\w*[^.;]{0,30}(?:bezpłatn|darmow)/i, LIMITED = /\d+ godz|pierwsze/i;
  // cechy zebrane + wyliczone: do filtrów, plakietek i tabeli
  function effective(objId){ const f = record(objId).f, d = derive(objId); Object.keys(d).forEach(k=>{ f[k] = d[k].v; }); return f; }

  /* ── informacje z opisu karty: gdzie są godziny ceremonii, czy trzeba rezerwować, jak dojechać ──
     Bierzemy całe zdania z opisu, niczego nie układamy sami. c = treść karty (AUFGUSS_VENUE_CONTENT[id] albo karta z kreatora). */
  const CER = /ceremoni|aufguss|naparza|rytuał|seans/i;
  const WHERE = /(?:podaj[ąe]|wywieszon|wyświetlan|ogłaszan|publikuj|ogłasza|sprawdz|zapytaj)/i, WHERE2 = /godzin|termin|plan|grafik|rozpis|rozkład|program/i;
  const TIMES = /co (?:pełną )?godzin|co (?:\d+(?:–\d+)?|pół) (?:minut|godzin)|\d{1,2}:\d\d|od \d+ do \d+|\d+–\d+(?! ?(?:godz|min|os|razy|m\b))/i, FREQ = /codzienn|razy dziennie|dziennie|w (?:poniedział|środ|czwart|piąt|sobot|niedziel|weekend)|we wtork/i;
  const OFF = /mistrzostw|turniej|zawod|dzieci|\d ?(?:€|(?:zł|CHF|Ft|HUF|NOK|SEK|CZK|EUR)\b)|dodatkow|trwa(?:ją)? (?:ok|od|\d)|prywatn|w roku|noc(?:y|e)? saunow|zł\b|m²|kabin|karnet/i, LOOSE = /^(?:Są|Odbywają|Ogrzewa|Do tego|Obowiązuje|Także|Też|Z kolei|Jest|Obok)(?![\p{L}])|\bsą to\b/u;
  const FALLBACK = { daily:'Ceremonie odbywają się tu codziennie, ale planu z godzinami jeszcze nie mamy.', weekends:'Ceremonie odbywają się tu w weekendy, ale planu z godzinami jeszcze nie mamy.',
    some_days:'Ceremonie odbywają się tu w wybrane dni, ale planu z godzinami jeszcze nie mamy.', events:'Ceremonie odbywają się tu tylko na wydarzeniach i po umówieniu terminu.' };
  // parking z rad dla gości: gotowe zdanie o parkingu albo tytuł rady, która go opisuje; bez rad dla nocujących i kamperów
  const parkingTip = c => {
    const h = c.lifehack || {}, tips = [{ name:h.title, text:h.text }, ...(h.items || [])].filter(x => x.name && !/nocleg|nocuj|hotel|kamper/i.test(x.name));
    const line = tips.flatMap(x => String(x.text || '').split(/(?<=[.!?]) /)).find(s => /^(?:duży |bezpłatny |darmowy )?parking(?! dla kamper)(?![\p{L}])/iu.test(s)); if(line) return line;
    const tip = tips.find(x => /park(?:ing|uj|haus)|garaż/i.test(x.name)); return tip ? `${tip.name.replace(/[.!]$/, '')}. Szczegóły w lifehacku.` : '';
  };
  const info = {
    /* obiekt z ceremoniami bez planu: { text, where, src } albo null (nic nie wiemy o ceremoniach). where: zdanie mówi, gdzie są godziny.
       Najpierw c.ceremonyInfo { text, src, until }: tekst napisany dla tego obiektu; dopiero bez niego zdanie wybrane z opisu */
    ceremonies(objId, c){
      const own = c && c.ceremonyInfo; if(own && own.text && !(own.until && own.until < A.todayISO())) return { text:own.text, where:true, src:own.src };
      const f = effective(objId).ceremonies; if(f==='none') return null;
      const L = linesOf(c), good = L.filter(l=> !OFF.test(l.s) && !LOOSE.test(l.s) && l.s.length < 230);
      const where = good.find(l=> WHERE.test(l.s) && WHERE2.test(l.s) && (CER.test(l.s) || /^(?:Aktualne godziny|Godziny|Rozkład godzin|Terminy|Stałego|Szczegół|Pełny)/.test(l.s)));
      const rank = l => (TIMES.test(l.s) ? 4 : 0) + (FREQ.test(l.s) ? 2 : 0) + (/^(?:Ceremoni|Aufguss|Seans|Rytuał|Codzienn)/.test(l.s) ? 2 : 0) + (l.k==='text' ? 1 : 0) - (l.k==='first' ? 3 : 0) - (l.s.length > 150 ? 1 : 0);
      const when = good.filter(l=> l!==where && CER.test(l.s) && (TIMES.test(l.s) || FREQ.test(l.s))).sort((a,b)=>rank(b)-rank(a))[0];
      const w = where && where.s.replace(/^(Godziny|Rozkład godzin|Terminy) (podaj[ąe])/, '$1 ceremonii $2');
      const t = when && (f || where) && rank(when) >= 4 ? when.s : '';
      if(t || w) {
        const both = t && WHERE.test(t) && WHERE2.test(t) ? t : [t, w].filter(Boolean).join(' ');   // zdanie o porze, które samo mówi, gdzie są godziny, wystarczy
        return { text:both.length > 260 ? w || t : both, where:!!w };
      }
      return FALLBACK[f] ? { text:FALLBACK[f], where:false } : null;
    },
    /* rezerwacja: { level:'must'|'advice'|'part', label, text } albo null */
    booking(c){
      const L = linesOf(c).filter(l=> /rezerw/i.test(l.s) && l.k!=='first');
      const MUST = /rezerwacj\w*(?: (?:online|wejścia|przed wizytą|telefoniczn\w+|jest)){0,3} (?:obowiązkow|wymagan|konieczn)|(?:obowiązkow|wymagan|konieczn)\w* (?:jest )?rezerwacj|wymaga(?:ją)? (?:wcześniejszej )?rezerwacji|(?:tylko|wyłącznie)(?: na wydarzenia)? (?:po|z|wg|według)(?: wcześniejsz\w+)? rezerwacj|gwarantuje tylko rezerwacj|trzeba (?:wcześniej )?zarezerwować|^po (?:wcześniejszej )?rezerwacji|obowiązuje rezerwacja/i;
      const NO = /bez rezerwacji|nie wymaga|nie jest (?:konieczna|potrzebna)|rezerwacji nie ma|nie można rezerwować/i;
      const PART = /część|prywatn|sianow|programy|masaż|zabieg|rytuał|seans|ceremoni|noc saunow|warsztat|grota|grup od|łódź|okład|hamm?am|kąpiel/i;
      const ADVICE = /zalecan|zaleca\w* rezerwacj|warto zarezerwować|najlepiej zarezerwować|radzi/i;
      const ok = L.filter(l=>!NO.test(l.s)), pick = l => l && (l.k==='text' ? l : ok.find(x=>x.k==='text' && MUST.test(x.s) && !PART.test(x.s)) || l);
      const must = pick(ok.find(l=>MUST.test(l.s) && !PART.test(l.s))); if(must) return { level:'must', label:'Potrzebna rezerwacja.', text:clause(must.s, /rezerw/i, /;\s+/) };
      const adv = ok.find(l=>ADVICE.test(l.s) && !PART.test(l.s)); if(adv) return { level:'advice', label:'Lepiej zarezerwować.', text:adv.s };
      const part = ok.find(l=>MUST.test(l.s)); return part ? { level:'part', label:'Rezerwacja.', text:part.s } : null;
    },
    /* dojazd: zdania o drodze i parkingu */
    travel(objId, c){
      const L = linesOf(c), way = L.find(l=> l.k!=='first' && /dworc|przystan|autobus|godzin\w* jazdy|\d km od|minut od (?!saun)/i.test(l.s));
      const pk = L.find(l=> /parking|parkow/i.test(l.s)), free = effective(objId).parking_free;
      return { way:way ? way.s : '', parking: pk && pk!==way && (free===undefined || LIMITED.test(pk.s) || pk.k==='fact' && pk.s.length < 60) ? clause(pk.s, /parking|parkuj/i, /;\s+|, a /)
        : free===true ? 'Parking przy obiekcie jest bezpłatny.' : free===false ? 'Bezpłatnego parkingu nie ma.' : parkingTip(c) || 'Nie wiemy jeszcze, czy przy obiekcie jest parking.' };
    },
    fact:factOf, lines:linesOf,
  };

  /* Tabela, która na telefonie zmienia wiersze w karty. o: { head:[teksty], rows:[{ th:html, td:[html] }], label, num: krótkie wartości, np. ceny } ; role zostają, bo display:block je gubi */
  function table(o){
    return `<table class="awv-table${o.num?' awv-table--num':''}" role="table"${o.label?` aria-label="${esc(o.label)}"`:''}>
      <thead role="rowgroup"><tr role="row">${o.head.map(h=>`<th scope="col" role="columnheader">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${o.rows.map(r=>`<tr role="row"><th scope="row" role="rowheader">${r.th}</th>${r.td.map((d,i)=>`<td role="cell" data-label="${esc(o.head[i+1]||'')}"${d==='' ? ' class="is-empty"' : ''}>${d==='' ? '<span aria-hidden="true">–</span><span class="aw-sr">brak danych</span>' : d}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  /* czy obiekt spełnia filtr cechy: want = true | [wartości] */
  function hasFeat(objId, fid, want){
    const f = feat(fid); const v = effective(objId)[fid];
    if(v===undefined || v===null) return false;
    if(f && f.type==='bool') return v===true;
    if(want===true || want==null){
      if(f && f.filterValues) return [].concat(v).some(x=>f.filterValues.includes(x));
      if(Array.isArray(v)) return v.length>0;
      return v!=='none' && v!==false;
    }
    const arr = [].concat(want);
    return [].concat(v).some(x=>arr.includes(x));
  }

  /* ── oceny gości (skala 1–10, jak Booking) ── */
  const RCATS = [ ['ceremonie','Ceremonie'], ['czystosc','Czystość'], ['zasady','Zasady saunowania'], ['atmosfera','Cisza i atmosfera'], ['obsluga','Obsługa'], ['cena','Stosunek ceny do jakości'] ];
  /* Ocena główna = ocena Google (1–5) × 2, z liczbą opinii Google (data/google-ratings-data.js).
     Oceny w kategoriach wystawiają goście aufguss.world po wizycie (localStorage aw-ratings w prototypie). */
  const GOOGLE = () => W.AUFGUSS_GOOGLE_RATINGS || {};
  function rating(objId){
    const g = GOOGLE()[objId] || null;
    const mine = ls.list('aw-ratings').filter(r=>r.objId===Number(objId) && r.score>0);
    if(!g && !mine.length) return null;
    const own = mine.length ? { n:mine.length, avg:mine.reduce((a,r)=>a+r.score,0)/mine.length, cats:{} } : null;
    if(own) RCATS.forEach(([k])=>{ const l = mine.filter(r=>r.cats && r.cats[k]); if(l.length) own.cats[k] = l.reduce((a,r)=>a+r.cats[k],0)/l.length; });
    return g ? { avg:Math.min(10, g.g*2), n:g.n, google:g, own } : { avg:own.avg, n:own.n, google:null, own };
  }
  const ratingWord = a => a>=9 ? 'Znakomity' : a>=8.5 ? 'Wspaniały' : a>=8 ? 'Bardzo dobry' : a>=7 ? 'Dobry' : 'Przyzwoity';
  const fmtScore = a => a.toFixed(1).replace('.', ',');
  const fmtN = n => Number(n).toLocaleString('pl-PL');
  function ratingBadge(objId, opts={}){
    const r = rating(objId);
    if(!r) return opts.empty ? `<span class="awv-score is-none">Brak ocen</span>` : '';
    const cnt = `${fmtN(r.n)} ${plural(r.n,'opinia','opinie','opinii')}${r.google?' Google':''}`;
    const sr = r.google ? `Ocena ${fmtScore(r.avg)} na 10, czyli ${fmtScore(r.google.g)} na 5 w Google, ${cnt}` : `Ocena ${fmtScore(r.avg)} na 10, ${cnt}`;
    return `<span class="awv-score${opts.lg?' awv-score--lg':''}"><span class="awv-score__n" aria-hidden="true">${fmtScore(r.avg)}</span><span class="awv-score__t" aria-hidden="true"><span class="w">${ratingWord(r.avg)}</span><span class="c">${cnt}</span></span><span class="aw-sr">${sr}</span></span>`;
  }
  function addRating(rec){ const all = ls.list('aw-ratings'); all.push({ ...rec, objId:Number(rec.objId), at:new Date().toISOString() }); ls.set('aw-ratings', all); }

  /* ── bilet od ręki ── */
  const P$ = () => W.AWPrice;
  const hasTickets = objId => !!(P$() && P$().isLive(objId));
  /* „od …”: najtańszy bilet, który wpuszcza do saun, zawsze z nazwą. Cennik przykładowy nie daje ceny „od”, bo to nie jest cena obiektu. */
  const isSample = c => !!c && c.source==='demo';                                    // zmyślony cennik
  const isTrial = c => !!c && (c.source==='demo' || c.source==='research');          // zakup pokazowy: obiekt nie uruchomił sprzedaży, choć ceny mogą być prawdziwe
  function ticketFrom(objId){
    const p = P$(), c = p && p.get(objId); if(!c || !p.isLive(objId) || isSample(c)) return null;
    const cat = ((c.categories||[])[0]||{}).id || 'n', zs = c.zones||[], sauna = new Set(zs.filter(z=>/saun/i.test(z.name||'') || z.textileFree).map(z=>z.id));
    const L = (c.products||[]).filter(x=> !sauna.size || (x.zones||[]).some(z=>sauna.has(z))).map(x=>{ const v = (x.prices||{})[cat]; return { name:x.name, v:typeof v==='number' ? v : v ? Math.min(...Object.values(v)) : null }; }).filter(x=>x.v!=null);
    const min = L.sort((a,b)=>a.v-b.v)[0]; return min ? { price:p.fmt(min.v, c.currency), name:min.name } : null;
  }
  function ticketBadge(objId, opts={}){
    if(!hasTickets(objId)) return '';
    const from = ticketFrom(objId), sample = isSample(P$().get(objId));
    const tail = sample ? ' <span class="from">przykład</span>' : from ? ` <span class="from">${opts.sm ? `od ${esc(from.price)}<span class="aw-sr"> (${esc(from.name)})</span>` : `${esc(from.name)} od ${esc(from.price)}`}</span>` : '';
    return `<span class="awv-tix${opts.sm?' awv-tix--sm':''}"${from && opts.sm ? ` title="${esc(from.name)}"` : ''}>${ICON.ticket}<span>Bilet od ręki${tail}</span></span>`;
  }

  /* ── silne strony (plakietki) ── */
  function strengths(objId){
    const rec = { f:effective(objId) }, out = [];
    FEATURES().forEach(f=>{
      if(!f.strong) return;
      const v = rec.f[f.id]; if(v===undefined || v===null) return;
      if(f.id==='outdoor_area' && rec.f.open_air===true) return;
      if(f.type==='bool'){ if(v===true) out.push({ id:f.id, label:f.strongLabel || f.name, icon:icon(f) }); return; }
      if(f.type==='cards'){ const l = (v||[]).map(p=>benefit(p).name); if(l.length) out.push({ id:'cards', label: l.length>3 ? `Karty: ${l.slice(0,3).join(', ')} +${l.length-3}` : `Karty: ${l.join(', ')}`, icon:ICON.card, card:true }); return; }
      const vals = [].concat(v).filter(x=>Array.isArray(f.strong) ? f.strong.includes(x) : true);
      if(!vals.length) return;
      if(f.id==='cooling'){ const best = vals.map(x=>(f.options||[]).find(o=>o.v===x)).sort((a,b)=>b.rank-a.rank)[0]; out.push({ id:f.id, label:`Schładzanie: ${best.n.split(':')[0].toLowerCase()}`, icon:icon(f) }); return; }
      if(f.id==='textile_free'){ out.push({ id:f.id, label:vals[0]==='naturist' ? 'Obiekt naturystyczny' : 'Sauny bez strojów kąpielowych', icon:icon(f), rule:true }); return; }
      if(f.id==='ceremonies'){ out.push({ id:f.id, label: vals[0]==='daily' ? 'Ceremonie codziennie' : 'Ceremonie w weekendy', icon:icon(f) }); return; }
      if(f.id==='spa_in_lodging'){ out.push({ id:f.id, label:'Strefa saun w cenie noclegu', icon:icon(f) }); return; }
      if(f.id==='own_food'){ out.push({ id:f.id, label:'Własne jedzenie i picie dozwolone', icon:icon(f) }); return; }
      if(f.id==='restaurant'){ out.push({ id:f.id, label:'Restauracja', icon:icon(f) }); return; }
      const shortL = vals.map(x=>((f.options||[]).find(o=>o.v===x)||{}).s).filter(Boolean);
      if(shortL.length){ out.push({ id:f.id, label:shortL.join(', '), icon:icon(f) }); return; }
      out.push({ id:f.id, label:`${f.name}: ${vals.map(x=>optName(f,x)).join(', ')}`, icon:icon(f) });
    });
    // kolejność: zasady saunowania, ceremonie, karty, reszta
    const order = ['textile_free','ceremonies','ceremonies_music','cooling'];
    return out.sort((a,b)=> (order.indexOf(a.id)+1 || (a.card?5:9)) - (order.indexOf(b.id)+1 || (b.card?5:9)));
  }
  function strengthsHtml(objId, opts={}){
    const s = strengths(objId); const lim = opts.limit || s.length;
    if(!s.length) return '';
    return `<ul class="awv-strong${opts.sm?' awv-strong--sm':''}" aria-label="Silne strony obiektu">${s.slice(0,lim).map(x=>`<li class="${x.card?'is-card':''}${x.rule?' is-rule':''}">${x.icon}<span>${esc(x.label)}</span></li>`).join('')}${s.length>lim?`<li class="is-more"><span>+${s.length-lim}</span></li>`:''}</ul>`;
  }

  /* ── największe atuty: lista ze zdaniem i zdjęciem ──
     list: [{ title, text?, photo? }], photo = numer w photos (0 = główne). Zdjęcie otwiera galerię (AWLightbox.bind na tym elemencie, data-lb). */
  function prosHtml(list, photos, opts={}){
    const L = (Array.isArray(list) ? list : []).filter(x=>x && x.title).slice(0, 5); if(!L.length) return '';
    const PH = photos || [], ph = x => Number.isInteger(x.photo) ? PH[x.photo] : null, some = L.some(ph), lv = opts.level || 2;
    return `<section class="awv-pros${some?'':' is-plain'}" aria-labelledby="awvProsH"><h${lv} class="awv-pros__h" id="awvProsH">Największe atuty</h${lv}>
      <ul class="awv-pros__list">${L.map(x=>{ const p = ph(x);
        return `<li class="awv-pro">${p ? `<button type="button" class="awv-pro__ph" data-lb="${x.photo}" aria-label="Powiększ zdjęcie: ${esc(x.title)}"><img src="${esc(p.srcS || p.src)}" width="160" height="120" alt="" loading="lazy" style="object-position:${esc(p.posM || p.pos || '50% 50%')}"></button>` : `<span class="awv-pro__ico">${ICON.check}</span>`}
          <div class="awv-pro__t"><h${lv+1}>${esc(x.title)}</h${lv+1}>${x.text ? `<p>${esc(x.text)}</p>` : ''}</div></li>`; }).join('')}</ul></section>`;
  }

  /* ── lifehack: jak zapłacić mniej albo dostać więcej; każda pozycja ma link do źródła (dane: lifehack w wynik/<id>.json) ── */
  function hackHtml(h, opts={}){
    if(!h || !h.title || !(h.items||[]).length) return '';
    const tx = s => esc(s).replace(/(\d) (€|£|zł|km|min)/g, '$1\u00a0$2'), lv = opts.level || 3, when = h.checked && window.AW && AW.dateLong ? AW.dateLong(h.checked) : '';
    return `<section class="awv-hack" aria-labelledby="awvHackH">
      <div class="awv-hack__top"><span class="awv-hack__tag">Lifehack</span><h${lv} id="awvHackH">${esc(h.title)}</h${lv}>${h.text ? `<p>${tx(h.text)}</p>` : ''}</div>
      <ul class="awv-hack__list">${h.items.map(x=>`<li><strong>${tx(x.name)}</strong><p>${tx(x.text)}</p><a class="aw-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.link || 'Sprawdź na stronie obiektu')}<span class="aw-sr"> (nowa karta)</span></a></li>`).join('')}</ul>
      ${when || h.note ? `<p class="awv-hack__note">${h.note ? tx(h.note) + " " : ""}${when ? `Warunki ze stron obiektów, stan na ${esc(when)}.` : ""}</p>` : ""}</section>`;
  }

  /* ── ciekawostki: do trzech zdań, które gość powtórzy znajomym; każde ze źródłem (dane: trivia, z ciekawostki/<id>.json) ── */
  // „aufguss-wm.com”, a dla kopii w archiwum „aufguss-wm.com (archiwum)”
  const srcName = u => { const m = /^https?:\/\/web\.archive\.org\/web\/\d+\/(.+)$/.exec(u); try{ return new URL(m ? m[1] : u).hostname.replace(/^www\./, '') + (m ? ' (archiwum)' : ''); }catch(e){ return 'źródło'; } };
  const srcLink = u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(srcName(u))}<span class="aw-sr"> (nowa karta)</span></a>`;
  function triviaHtml(list, opts={}){
    const L = (Array.isArray(list) ? list : []).filter(x=>x && x.text).slice(0, 3), lv = opts.level || 3; if(!L.length) return '';
    const src = s => { const S = [].concat(s || []); return S.length ? `<small class="awv-src">${S.length>1 ? 'Źródła: ' : 'Źródło: '}${S.map(srcLink).join(', ')}</small>` : ''; };
    return `<section class="awv-trivia" aria-labelledby="awvTriviaH"><h${lv} id="awvTriviaH">${L.length>1 ? 'Ciekawostki' : 'Ciekawostka'}</h${lv}>
      <ul>${L.map(x=>`<li><p>${esc(x.text)}</p>${src(x.source)}</li>`).join('')}</ul></section>`;
  }

  /* ── dane z panelu obiektu (baza, assets/aw-live.js): stan działania, godziny dzień po dniu i cennik w pozycjach ── */
  const DAYS_FULL = ['', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'], ZONES = [['sauna', 'Strefa saun'], ['venue', 'Cały obiekt']];
  const hm = t => t.replace(/^0(?=\d)/, ''), dot = t => (/[.!?]$/.test(t) ? t : t + '.');
  /* znacznik jest ten sam co dotąd; uwaga i sezon tylko z bazy */
  const stateHtml = o => { const more = [o.statusNote ? dot(o.statusNote.charAt(0).toUpperCase() + o.statusNote.slice(1)) : '', o.season ? `Sezon: ${dot(o.season)}` : ''].filter(Boolean).join(' '); return (o.status ? `<span class="aw-status">${esc(o.status)}</span>` : '') + (more ? `${o.status ? ' ' : ''}<span class="awv-state">${esc(more)}</span>` : ''); };
  function openingHtml(c, opts={}){
    const L = (c && c.opening) || [], lv = opts.level || 3; if(!L.length) return '';
    if(L.every(r=>r.zone!=='venue' && !r.note) && W.AWLive && W.AWLive.weekText(L)===factOf(c, 'Godziny strefy saun')) return '';   // krótki tekst wyżej mówi już to samo
    const cell = (z, d) => L.filter(r=>r.zone===z && r.day===d).sort((a, b)=>(a.from<b.from ? -1 : 1)).map(r=>`${esc(hm(r.from))}–${esc(hm(r.to))}${r.note ? ` <small>${esc(r.note)}</small>` : ''}`).join('<br>');
    const zone = ([z, name]) => { const D = [1,2,3,4,5,6,7].map(d=>cell(z, d)), out = []; if(!D.some(Boolean)) return ''; for(let i=0; i<7; i++){ let j = i; while(j<6 && D[j+1]===D[i]) j++; if(D[i]) out.push(`<div><dt>${i===0 && j===6 ? 'codziennie' : i===j ? DAYS_FULL[i+1] : `${DAYS_FULL[i+1]}–${DAYS_FULL[j+1]}`}</dt><dd>${D[i]}</dd></div>`); i = j; } return `<div class="awv-hours__zone"><h${lv+1}>${name}</h${lv+1}><dl>${out.join('')}</dl></div>`; };
    return `<section class="awv-hours" aria-labelledby="awvHoursH"><h${lv} id="awvHoursH">Godziny otwarcia</h${lv}><div class="awv-hours__zones">${ZONES.map(zone).join('')}</div></section>`;
  }
  const cash = (v, cur) => { try{ return new Intl.NumberFormat('pl-PL', { style:'currency', currency:cur, minimumFractionDigits:Number.isInteger(v) ? 0 : 2 }).format(v); }catch(e){ return `${String(v).replace('.', ',')} ${cur}`; } };
  function pricelistHtml(c){
    const L = (c && c.pricelist) || []; if(!L.length) return '';
    return `<table class="awv-prices"><caption class="aw-sr">Cennik obiektu</caption><tbody>${L.map(r=>{ const more = [r.days, r.note].filter(Boolean).join(', '); return `<tr><th scope="row">${esc(r.name)}${more ? ` <small>${esc(more)}</small>` : ''}</th><td>${r.amount===undefined ? '' : esc(cash(r.amount, r.currency))}</td></tr>`; }).join('')}</tbody></table>`;
  }

  /* ── gospodarz zawodów (dane: data/venue-hosts-data.js, z rejestru w research/gospodarze-zawodow) ──
     hostBadge: znacznik z rangą tytułu na liście i w dymku mapy; hostLine: najważniejszy tytuł przy nazwie obiektu, prowadzi do hostSection; hostSection: wszystkie zawody.
     Obiekt, który ma tylko własne albo tylko dawne zawody krajowe (badge: null), nie dostaje znacznika ani wyróżnienia, sam dział z zawodami. */
  // po ogłoszonych zawodach zdanie i znacznik przechodzą w czas przeszły (pole after)
  const hostRec = objId => { const h = (W.AUFGUSS_VENUE_HOSTS || {})[objId] || null; return h && h.after && A.todayISO()>h.after[0] ? { ...h, badge:h.after[1], mark:h.after[2] } : h; };
  function hostBadge(objId, opts={}){
    const h = hostRec(objId); if(!h || !h.mark) return '';
    return `<span class="awv-host${opts.sm?' awv-host--sm':''}" title="${esc(h.badge)}">${A.ICON.trophy}<span>${esc(h.mark)}</span></span>`;
  }
  function hostLine(objId, href='#zawody'){
    const h = hostRec(objId); if(!h || !h.badge) return '';
    return `<a class="awv-hostline" href="${esc(href)}"><span class="awv-hostline__i">${A.ICON.trophy}</span><span class="awv-hostline__t"><span class="w">${esc(h.badge)}</span><span class="c">${h.list.length>1 ? `Wszystkie zawody saunamistrzów (${h.list.length})` : 'Zawody saunamistrzów w obiekcie'}</span></span></a>`;
  }
  // ogłoszona edycja w kalendarzu portalu: ten sam obiekt i termin, a gdy znamy turniej, także turniej (wydarzenie bez turnieju też się liczy)
  const hostEvent = (objId, x) => { const L = (W.AUFGUSS_EVENTS || []).filter(e => e.real && e.type==='turniej' && e.objId===objId && e.start<=x.next[1] && (e.end||e.start)>=x.next[0]); return L.find(e => x.tur && e.tournament===x.tur) || L.find(e => !x.tur || !e.tournament) || null; };
  // źródła zawodów: przy każdym adresie lata, które ta strona potwierdza; powyżej dwóch adresów lista jest zwinięta
  function hostSources(src){
    const years = l => l.join(', '), old = u => /^https?:\/\/web\.archive\.org\//.test(u);
    const link = u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(srcName(u).replace(' (archiwum)', ''))}<span class="aw-sr"> (nowa karta)</span></a>`;
    if(src.length<=2) return `<small class="awv-src">${src.length>1 ? 'Źródła: ' : 'Źródło: '}${src.map(([u, l]) => `${link(u)} (${old(u) ? 'archiwum, ' : ''}${years(l)})`).join(', ')}</small>`;
    return `<details class="awv-src awv-hosts__src awv-fold"><summary>Źródła (${src.length})</summary><ul>${src.map(([u, l]) => `<li><span class="y">${years(l)}</span><span>${link(u)}${old(u) ? ' (archiwum)' : ''}</span></li>`).join('')}</ul></details>`;
  }
  function hostSection(objId, opts={}){
    const h = hostRec(objId), lv = opts.level || 2; if(!h || !h.list.length) return '';
    const T = new Set((W.AUFGUSS_TOURNAMENTS || []).map(t=>t.id)), noT = !W.AUFGUSS_TOURNAMENTS, own = h.list.every(x=>x.z==='wlasne'), about = W.AUFGUSS_VENUE_SERIES || {};
    const row = x => {
      const soon = x.next && x.next[1]>=A.todayISO(), e = soon ? hostEvent(objId, x) : null, when = e ? A.dateLong(e.start, e.end) : soon && !x.wide ? A.dateLong(x.next[0], x.next[1]) : '';
      const line = (!soon && x.l2) || x.l || (x.next && !when ? `Edycja ${x.next[0].slice(0, 4)}` : ''), note = [x.d && about[x.d], x.co && 'Ten cykl współtworzy właściciel obiektu.', x.z==='wlasne' && !own && 'Zawody, które organizuje sam obiekt.'].filter(Boolean).join(' ');
      const act = [when ? (e ? `<a class="aw-link" href="calendar.html?event=${e.id}">Najbliższa edycja: ${esc(when)}</a>` : `<span>Najbliższa edycja: ${esc(when)}</span>`) : '',
        x.tur && (noT || T.has(x.tur)) ? `<a class="aw-link" href="tournaments.html?t=${esc(x.tur)}">Strona turnieju<span class="aw-sr">: ${esc(x.t)}</span></a>` : ''].filter(Boolean);
      return `<li><p class="awv-hosts__t">${esc(x.t).replace(/Aufguss-WCF/g, "<span class=\"awv-nw\">$&</span>")}</p>${line ? `<p class="awv-hosts__l">${esc(line)}</p>` : ''}${note ? `<p class="awv-hosts__d">${esc(note)}</p>` : ''}${act.length ? `<p class="awv-hosts__a">${act.join('')}</p>` : ''}${hostSources(x.src)}</li>`;
    };
    const cut = h.list.length>5 ? 4 : h.list.length, rest = h.list.slice(cut);
    return `<section class="awv-hosts" id="${opts.id||'zawody'}" aria-labelledby="awvHostsH">
      <h${lv} class="aw-display-l" id="awvHostsH">${own ? 'Zawody saunamistrzów w obiekcie' : 'Gospodarz zawodów saunamistrzów'}</h${lv}>
      <p class="awv-sub">${own ? 'Zawody saunamistrzów, które organizuje sam obiekt.' : 'Na zawodach saunamistrzowie prowadzą ceremonie przed jury i publicznością.'}</p>
      <ul class="awv-hosts__list">${h.list.slice(0, cut).map(row).join('')}</ul>
      ${rest.length ? `<details class="awv-hosts__more awv-fold"><summary>Pokaż pozostałe zawody (${rest.length})</summary><ul class="awv-hosts__list">${rest.map(row).join('')}</ul></details>` : ''}
    </section>`;
  }

  /* ── reprezentacja obiektu na mistrzostwach (dane: pole squad w venue-content-data.js, z research/karty-obiektow/reprezentacja) ── */
  function squadSection(q, opts={}){
    const lv = opts.level || 2; if(!q || !(q.groups||[]).length) return '';
    const who = n => (W.AUFGUSS_PROFILES||{})[(A.personOf(n)||{}).name] ? `<a class="aw-link" href="${esc(A.masterHref(n))}">${esc(n)}</a>` : esc(n), list = L => L.map(who).reduce((a, x, i) => a + (!i ? '' : i===L.length-1 ? ' i ' : ', ') + x, '');
    return `<section class="awv-squad" id="${opts.id||'reprezentacja'}" aria-labelledby="awvSquadH">
      <h${lv} class="aw-display-l" id="awvSquadH">${esc(q.title)}</h${lv}>
      ${q.text ? `<p class="awv-sub">${esc(q.text)}</p>` : ''}
      <div class="awv-squad__g">${q.groups.map(g=>`<div><h${lv+1}>${esc(g.name)}</h${lv+1}><ul>${g.rows.map(r=>`<li><span class="p">${r.place}.<span class="aw-sr"> miejsce: </span></span><span>${list(r.names)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span></li>`).join('')}</ul></div>`).join('')}</div>
      <small class="awv-src">Wyniki organizatora: ${q.src.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}<span class="aw-sr"> (nowa karta)</span></a>`).join(', ')}</small>
    </section>`;
  }

  /* ── „Co znajdziesz w obiekcie”: znane cechy w kategoriach; to, czego nie wiemy, w jednym zwijanym wierszu z podpowiedziami ── */
  function featuresSection(objId, opts={}){
    const rec = record(objId); const lv = opts.level || 2, dv = derive(objId), val = f => dv[f.id] ? dv[f.id].v : rec.f[f.id];
    const byVenue = rec.by==='venue', mixed = !byVenue && rec.own.length>0;   // mixed: część cech zebraliśmy, część podał obiekt
    const li = (ico, k, v, no, own) => `<li class="${no?'is-no':'is-yes'}">${no?ICON.dash:ico}<span><span class="k">${esc(k)}</span><span class="v">${esc(v.charAt(0).toUpperCase() + v.slice(1))}${own ? '<span class="own">podał obiekt</span>' : ''}</span></span></li>`;
    // aquapark z basenami dla dzieci i saunami dla dorosłych: same nazwy cech brzmiałyby jak sprzeczność
    const has2 = k => { const f = feat(k); return !!f && val(f)===true; }, split = has2('kids') && has2('adults_only');
    const nameOf = f => dv[f.id] && dv[f.id].name ? dv[f.id].name : !split ? f.name : f.id==='kids' ? (has2('pools') ? 'Strefa dla dzieci (baseny)' : 'Strefa dla dzieci (poza saunami)') : f.id==='adults_only' ? 'Strefa saun tylko dla dorosłych' : f.name;
    const unknown = [];   // cechy bez odpowiedzi, z całej karty
    const row = f => {
      const v = val(f);
      if(f.dependsOn && rec.f[f.dependsOn]!==true) return '';
      if(v===undefined || v===null){ unknown.push(f); return ''; }
      const ord = x => { const i = (f.options||[]).findIndex(o=>o.v===x); return i<0 ? 99 : i; };
      let txt; if(dv[f.id] && dv[f.id].txt) txt = dv[f.id].txt; else if(f.type==='bool') txt = v ? 'Tak' : 'Nie'; else txt = [].concat(v).slice().sort((a,b)=>ord(a)-ord(b)).map(x=>optName(f,x)).join(', ');
      const neg = (f.type==='bool' && !v && !(dv[f.id] && dv[f.id].txt)) || v==='none' || v==='banned' || v==='textile' || (f.id==='cooling' && [].concat(v).length===1 && v[0]==='shower');
      return li(icon(f), nameOf(f), txt, neg, mixed && rec.own.includes(f.id));
    };
    const groups = CATS.map(c=>({ c, rows:FEATURES().filter(f=>f.cat===c.id && f.type!=='cards').map(row).join('') })).filter(g=>g.rows);
    const tx = rec.tx || {}, rent = (yes, price) => yes===true ? ('Do wypożyczenia' + (price ? ', ' + price : '')) : yes===false ? 'Nie ma wypożyczenia' : '';
    const txRow = (k, v, no) => v ? li(ICON.towel, k, v, no) : '';
    const txRows = txRow('Ręcznik', rent(tx.towel_rent, tx.towel_price), tx.towel_rent===false)
      + txRow('Szlafrok', rent(tx.robe_rent, tx.robe_price), tx.robe_rent===false)
      + txRow('Klapki', { rent:'Do wypożyczenia', buy:'Do kupienia na miejscu', yes:'Dostępne na miejscu' }[tx.slippers])
      + txRow('Co w cenie, co płatne', tx.included);
    if(txRows) groups.push({ c:{ name:'Ręczniki i szlafroki' }, rows:txRows });
    const lower = x => x.charAt(0).toLowerCase() + x.slice(1), names = unknown.map(f=>lower(f.name));
    const more = !unknown.length ? '' : `<details class="awv-unknown"><summary><span><b>Czego jeszcze nie wiemy</b><span class="v">${esc(names.length > 4 ? `${names.slice(0,3).join(', ')} i ${names.length-3} ${plural(names.length-3,'inna rzecz','inne rzeczy','innych rzeczy')}` : andList(names))}</span></span></summary>
      <p class="awv-sub">Znasz ten obiekt? Podpowiedz, a obiekt potwierdzi.</p>
      <ul>${unknown.map(f=>`<li class="is-unknown" data-fid="${esc(f.id)}">${ICON.help}<span><span class="k">${esc(f.name)}</span></span><button type="button" class="awv-hint" data-hint="${esc(f.id)}">Podpowiedz<span class="aw-sr">: ${esc(f.name)}</span></button></li>`).join('')}</ul></details>`;
    const at = x => x ? `, stan na ${esc(day(x))}` : '', shownOwn = mixed && groups.some(g=>g.rows.includes('class="own"'));
    const src = (byVenue ? `Dane podał obiekt${at(rec.ownAt || rec.verified)}.` : rec.by==='research' ? `Dane zebraliśmy ze strony i regulaminu obiektu${at(rec.verified)}.` : 'Obiekt nie uzupełnił jeszcze cech.') + (shownOwn ? ` Cechy z dopiskiem „podał obiekt” podał albo potwierdził obiekt${at(rec.ownAt)}.` : '');
    return `<section class="awv-feat" id="${opts.id||'cechy'}" aria-labelledby="awvFeatH">
      <h${lv} class="aw-display-l" id="awvFeatH">Co znajdziesz w obiekcie</h${lv}>
      <p class="awv-sub">${src} ${rec.src && rec.src.length ? `<a class="aw-link" href="${esc(rec.src[0])}" target="_blank" rel="noopener">Źródło<span class="aw-sr"> (nowa karta)</span></a>` : ''}</p>
      <div class="awv-feat__grid">${groups.map(g=>`<div class="awv-feat__grp"><h${lv+1} class="awv-feat__h">${esc(g.c.name)}</h${lv+1}><ul>${g.rows}</ul></div>`).join('')}</div>
      ${more}
      <p class="awv-hint-msg" role="status" id="awvHintMsg"></p>
    </section>`;
  }
  function bindHints(root, objId){
    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-hint]'); if(!b) return;
      const f = feat(b.dataset.hint); if(!f) return;
      const opts = f.type==='bool' ? [{v:true,n:'Tak'},{v:false,n:'Nie'}] : (f.options||[]);
      const li = b.closest('li');
      li.insertAdjacentHTML('beforeend', `<span class="awv-hint-pick" role="group" aria-label="Podpowiedz: ${esc(f.name)}">${opts.map(o=>`<button type="button" class="aw-chip" data-hv="${esc(JSON.stringify(o.v))}">${esc(o.n)}</button>`).join('')}</span>`);
      b.remove(); li.querySelector('[data-hv]').focus();
    });
    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-hv]'); if(!b) return;
      const li = b.closest('li'); const fid = li.dataset.fid;
      const all = ls.list('aw-feat-suggest'); all.push({ objId:Number(objId), fid, v:JSON.parse(b.dataset.hv), at:new Date().toISOString() }); ls.set('aw-feat-suggest', all);
      li.querySelector('.awv-hint-pick').outerHTML = `<span class="awv-hint-done">Dziękujemy. Obiekt potwierdzi informację.</span>`;
      const m = root.querySelector('#awvHintMsg'); if(m) m.textContent = 'Podpowiedź zapisana. Obiekt zobaczy ją w swoim panelu.';
    });
  }

  /* ── karty sportowe ── */
  const MYK = 'aw-my-cards';
  const myCards = () => ls.list(MYK).filter(x=>x.program);
  const setMyCards = list => ls.set(MYK, list);
  const listOf = (objId, rec) => { const d = derive(objId).benefit_cards; return d ? d.v : rec.f.benefit_cards; };   // karty zebrane i te wymienione w opisie
  function myCardHere(objId){
    const rec = record(objId); const mine = myCards(); if(!mine.length) return null;
    for(const m of mine){
      const listed = (listOf(objId, rec)||[]).includes(m.program); if(!listed) continue;
      const c = cardOf(objId, m.program, rec);
      const excluded = c && c.excluded && m.variant && c.excluded.includes(m.variant);
      const okVar = !c || !c.variants || !c.variants.length || !m.variant || c.variants.includes(m.variant);
      return { mine:m, card:c||{}, ok:!excluded && okVar, excluded:!!excluded };
    }
    return { none:true, mine:mine[0] };
  }
  function cardsSection(objId, opts={}){
    const rec = record(objId); const list = listOf(objId, rec), byVenue = rec.by==='venue' || rec.own.includes('benefit_cards'), when = rec.own.includes('benefit_cards') ? rec.ownAt : rec.verified, none = '<span class="awv-none">Obiekt nie podaje</span>';
    const lv = opts.level || 2;
    const me = myCardHere(objId);
    const meHtml = !me ? '' : me.none
      ? `<div class="awv-mycard is-no">${ICON.card}<p>${list==null ? `Nie wiemy jeszcze, czy Twoja karta <strong>${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}</strong> jest tu honorowana.` : `<strong>Twoja karta ${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}</strong> nie jest tu honorowana.`}</p></div>`
      : `<div class="awv-mycard${me.ok?'':' is-no'}">${ICON.card}<p><strong>Twoja karta ${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}:</strong> ${me.excluded ? 'ten wariant nie jest honorowany w obiekcie.' : esc(me.card.gives || 'honorowana w obiekcie')}${me.card.limits?`, ${esc(me.card.limits)}`:''}${me.card.surcharge?`. Dopłata: ${esc(me.card.surcharge)}`:''}.</p></div>`;
    if(list===undefined || list===null) return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH"><h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      ${meHtml}<p class="awv-sub">Obiekt nie podał, czy honoruje karty sportowe (Multisport, Medicover Sport, PZU Sport…).</p></section>`;
    if(!list.length) return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH"><h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      ${meHtml}<p class="awv-sub">Obiekt nie honoruje kart sportowych.</p></section>`;
    return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH">
      <h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      <p class="awv-sub">Kartę sprawdza kasa przy wejściu: zabierz kartę albo aplikację i dokument tożsamości. Kart nie da się użyć do zakupu w portalu, bo operator rozlicza wizytę bezpośrednio z obiektem.</p>
      ${meHtml}
      <div class="awv-tablewrap">${table({ label:'Karty sportowe w tym obiekcie', head:['Karta','Co daje','Limity','Dopłata'], rows:list.map(p=>{ const c = cardOf(objId, p, rec); const b = benefit(p), on = !byVenue && c.checked && c.checked!==when ? c.checked : '';
        return { th:`<span class="awv-cardname">${ICON.card}${esc(b.name)}</span>${c.variants&&c.variants.length?`<span class="awv-var">${esc(c.variants.join(', '))}</span>`:''}${c.excluded&&c.excluded.length?`<span class="awv-var is-no">nie: ${esc(c.excluded.join(', '))}</span>`:''}${on?`<span class="awv-var">sprawdzone ${esc(day(on))}</span>`:''}`,
          td:[esc(c.gives||'Honorowana, szczegóły w kasie obiektu'), c.limits ? esc(c.limits) : none, c.surcharge ? esc(c.surcharge) : none] }; }) })}</div>
      ${when?`<p class="awv-meta">Warunki programów często się zmieniają. Stan na ${esc(day(when))}${byVenue ? ', według obiektu' : list.some(p=>cardOf(objId, p, rec).regulars) ? ', według strony obiektu, operatora karty i stałych gości' : ', według strony obiektu albo operatora karty'}.</p>`:''}
      <p class="awv-meta"><a class="aw-link" href="account.html?view=karty">${myCards().length?'Zmień swoje karty':'Masz kartę sportową? Dodaj ją do profilu'}</a>, a przy każdym obiekcie zobaczysz, co dokładnie Ci daje.</p>
    </section>`;
  }

  /* ── kompletność profilu (panel obiektu, powiadomienia o nowych cechach) ── */
  function completeness(objId){
    const F = effective(objId), list = FEATURES().filter(f=>!(f.dependsOn && F[f.dependsOn]!==true));
    const missing = list.filter(f=>{ const v = F[f.id]; return v===undefined || v===null; });
    return { pct: Math.round(100*(list.length-missing.length)/(list.length||1)), missing, total:list.length };
  }
  const SEEN = id => `aw-feat-seen-${id}`;
  function newFeatures(objId){ const seen = ls.get(SEEN(objId), null); return FEATURES().filter(f=> f.added && (!seen || f.added > seen) && !known(objId, f.id)); }
  const markSeen = objId => ls.set(SEEN(objId), new Date().toISOString());
  // popularność filtrów (do komunikatu „N osób filtrowało po…”); dane przykładowe + realne kliknięcia z mapy
  function filterStats(fid){ const own = Number(ls.obj('aw-filter-stats')[fid]) || 0; let x = 0; for(const ch of fid) x = (x*31 + ch.charCodeAt(0))>>>0; return (W.AW && W.AW.preview && !W.AW.preview.samples ? 0 : 300 + (x % 2400)) + own; }   // liczba osób jest wymyślona, więc tylko tam, gdzie są przykłady
  function countFilter(fid){ const s = ls.obj('aw-filter-stats'); s[fid] = (Number(s[fid])||0)+1; ls.set('aw-filter-stats', s); }

  /* ── „Powiadom mnie, gdy bilety będą w portalu” ── */
  const NK = 'aw-notify-tickets';
  const notifyOn = objId => ls.list(NK).includes(Number(objId));
  function notifyToggle(objId){ const a = ls.list(NK); const i = a.indexOf(Number(objId)); if(i<0) a.push(Number(objId)); else a.splice(i,1); ls.set(NK, a); return i<0; }
  // portal nie wysyła jeszcze powiadomień i nie zna liczby chętnych: wybór zostaje w tej przeglądarce i tak o nim piszemy
  const notifyText = on => on ? 'Zapamiętane w tej przeglądarce. Portal jest w wersji pokazowej i nie wysyła jeszcze powiadomień.' : 'Już nie pamiętamy tego obiektu.';

  /* ── film na górze karty (dane: film w research/karty-obiektow/wynik/<id>.json, pliki: assets/films/<nazwa>) ──
     Pętla bez dźwięku i bez przycisku odtwarzania. Pod spodem leży pierwsza klatka jako zdjęcie, więc nic nie miga, a gdy przeglądarka filmu nie puści,
     zostaje zdjęcie. Przy „ogranicz ruch” i oszczędzaniu danych filmu nie pobieramy. Poza ekranem film stoi. Zatrzymuje go i wznawia kliknięcie, a przy obsłudze klawiaturą przycisk „Zatrzymaj film”. */
  function film(F, extra){
    return `<div class="aw-film"><img class="aw-film__still" src="${esc(F.src)}.webp" srcset="${esc(F.src)}-s.webp 960w, ${esc(F.src)}.webp 1600w" sizes="(max-width:767px) 100vw, 1280px" width="1600" height="900" alt="${esc(F.alt)}" fetchpriority="high">
      <video class="aw-film__v" data-film="${esc(F.src)}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
      <button type="button" class="aw-film__stop" hidden>Zatrzymaj film</button>${extra || ''}</div>`;
  }
  function playFilm(root){
    const v = root && root.querySelector('.aw-film__v'); if(!v) return;
    const stop = root.querySelector('.aw-film__stop'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
    const off = () => { v.remove(); stop.remove(); }; if(calm) return off();
    const phone = matchMedia('(max-width:767px)').matches, base = v.dataset.film + (phone ? '-960' : '-1600');
    v.muted = true; v.innerHTML = `${phone ? '' : `<source src="${esc(base)}.av1.mp4" type='video/mp4; codecs="av01.0.08M.10"'>`}<source src="${esc(base)}.mp4" type="video/mp4">`;
    let halted = false, seen = true; const go = () => { if(halted || !seen) v.pause(); else v.play().catch(() => {}); };
    v.addEventListener('playing', () => { v.classList.add('is-on'); stop.hidden = false; }, { once:true });
    v.lastElementChild.addEventListener('error', off);
    // klawiatura: przycisk; mysz i dotyk: kliknięcie w film
    root.addEventListener('click', e => { if(e.target !== stop && e.target.closest('button,a')) return; halted = !halted; stop.textContent = halted ? 'Wznów film' : 'Zatrzymaj film'; go(); });
    v.load(); if('IntersectionObserver' in window) new IntersectionObserver(E => { seen = E[E.length-1].isIntersecting; go(); }).observe(root); else go();
  }

  W.AWVenue = { CATS, BENEFITS, FEATURES, feat, optName, benefit, ICON, icon, record, hold:id=>{ HELD.add(Number(id)); }, saveRecord, cardOf, val, known, hasFeat,
    RCATS, rating, ratingBadge, ratingWord, fmtScore, fmtN, addRating, hasTickets, ticketFrom, ticketBadge,
    strengths, strengthsHtml, featuresSection, bindHints, myCards, setMyCards, myCardHere, cardsSection,
    completeness, newFeatures, markSeen, filterStats, countFilter, notifyOn, notifyToggle, notifyText, plural,
    derive, effective, info, sentences, table, prosHtml, hackHtml, triviaHtml, stateHtml, openingHtml, pricelistHtml, hostBadge, hostLine, hostSection, squadSection, isSample, isTrial, film, playFilm };
})();
