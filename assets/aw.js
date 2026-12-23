/* aufguss.world — wspólny moduł nowej szaty „Plan seansów" (design-v2).
   Wstawia nagłówek, stopkę, dolny pasek i arkusz menu (telefon), przełącznik języka z flagami,
   wyszukiwarkę z zakresem, modal preferencji newslettera oraz pomocniki (tabliczki, wiersze planu,
   flagi, linki do profili i obiektów). Strona ustawia <body data-page="home|calendar|map|tournaments|community|blog|account">.
   Dane: ../data/*.js (ładowane przed tym plikiem). */
(function(){
  'use strict';
  const W = window;
  const EVENTS = W.AUFGUSS_EVENTS || [];
  const OBJECTS = W.AUFGUSS_OBJECTS || [];
  const TOURS = W.AUFGUSS_TOURNAMENTS || [];
  const PEOPLE = W.AUFGUSS_PEOPLE || {};
  const POSTS = W.AUFGUSS_POSTS || {};

  /* ── Ikony SVG (obrys 1.5 px, currentColor, siatka 24) ── */
  const P = (d, extra='') => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    search: P('<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/>'),
    chev: P('<path d="M6 9l6 6 6-6"/>'),
    prev: P('<path d="M15 5l-7 7 7 7"/>'),
    next: P('<path d="M9 5l7 7-7 7"/>'),
    pause: P('<path d="M9 5v14M15 5v14"/>'),
    play: P('<path d="M7 4.5v15l12-7.5z"/>'),
    close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    bag: P('<path d="M5 8.5h14l-1.1 12H6.1z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    chat: P('<path d="M4 5h16v10.5H10L5.5 19.5V15.5H4z"/><path d="M8 9h8M8 12h5"/>'),
    menu: P('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    calendar: P('<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'),
    map: P('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    trophy: P('<path d="M8 20.5h8M12 16v4.5M7 3.5h10v5a5 5 0 0 1-10 0zM7 5.5H4v1.5a3 3 0 0 0 3 3M17 5.5h3v1.5a3 3 0 0 1-3 3"/>'),
    user: P('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6"/>'),
    globe: P('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.6 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.6-3.4-8.5s1-6.1 3.4-8.5z"/>'),
    mail: P('<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>'),
    route: P('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>'),
    fb: '<svg class="aw-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21.5v-7.6h2.6l.4-3H13.5V9c0-.9.3-1.5 1.5-1.5h1.6V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.5v7.6z"/></svg>',
    ig: P('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
    // glify typów wydarzeń
    ceremonia: P('<path d="M4 19.5h16M5.5 19.5c.6-2.4 2.2-3.5 4-3.5M18.5 19.5c-.6-2.4-2.2-3.5-4-3.5M10 16.5c.6-1.4 1.2-2 2-2s1.4.6 2 2"/><path d="M14.5 4.5l-4 6.5M9 12.5a1.8 1.8 0 1 0 2.6-1.5"/>'),
    'noc-aufguss': P('<path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9 9.5z"/><path d="M17 3.5v3M15.5 5h3"/>'),
    szkolenie: P('<path d="M3 9l9-4.5L21 9l-9 4.5z"/><path d="M7 11v4.5c1.4 1.3 3.1 2 5 2s3.6-.7 5-2V11M21 9v5"/>'),
    turniej: null,
    obiekt: P('<path d="M3.5 20.5h17M5.5 20.5V9.5l6.5-5 6.5 5v11M10 20.5v-5h4v5"/>'),
  };
  ICON.turniej = ICON.trophy;

  /* ── Język (chrome portalu; treść danych zostaje w oryginale) ── */
  const LANGS = [
    { code:'pl', label:'PL', name:'Polski', flag:'pl' },
    { code:'en', label:'EN', name:'English', flag:'gb' },
    { code:'de', label:'DE', name:'Deutsch', flag:'de' },
    { code:'nl', label:'NL', name:'Nederlands', flag:'nl' },
  ];
  const T = {
    pl:{ groups:'Grupy', shop:'Sklep', today:'Dziś w saunie', calendar:'Kalendarz', map:'Mapa obiektów', mapShort:'Mapa', tournaments:'Turnieje', community:'Społeczność', blog:'Blog', more:'Więcej', search:'Szukaj', menu:'Menu',
      searchPh:'Obiekt, saunamistrz, turniej, miasto', searchPhShort:'Szukaj obiektu, saunamistrza…', all:'Wszystko', scopeT:'Turnieje', scopeO:'Obiekty', scopeM:'Saunamistrzowie', scopeE:'Wydarzenia',
      heroSlogan:'Cały świat aufguss w jednym miejscu.', searchOpen:'Szukaj obiektu, saunamistrza, turnieju', searchClose:'Zamknij wyszukiwanie', searchScopes:'Zakres wyszukiwania', heroH1:'Znajdź seans aufguss, turniej albo saunamistrza.', heroLead:'Obiekty saunowe, kalendarz ceremonii i turniejów oraz profile saunamistrzów z całej Europy.',
      plan:'Wydarzenia saunowe', objectsEu:'Obiekty w Europie', promoted:'Promowane', fromBlog:'Z bloga i recenzji',
      intl:'Międzynarodowe', nat:'Krajowe', local:'W obiekcie', soon:'Wkrótce: CZ, IT', language:'Język',
      fPortal:'Portal', fAccount:'Konto i obiekty', login:'Zaloguj się', myAccount:'Moje konto', addObject:'Dodaj swój obiekt', claim:'Przejmij wizytówkę',
      nlText:'Powiadomienia o turniejach, szkoleniach i wydarzeniach w obiektach, które wybierzesz.', nlBtn:'Wybierz, o czym chcesz wiedzieć',
      shopSoon:'Sklep: wkrótce', photos:'Zdjęcia obiektów: strony obiektów', skip:'Przejdź do treści', close:'Zamknij' },
    en:{ groups:'Groups', shop:'Shop', today:'Today in the sauna', calendar:'Calendar', map:'Venue map', mapShort:'Map', tournaments:'Tournaments', community:'Community', blog:'Blog', more:'More', search:'Search', menu:'Menu',
      searchPh:'Venue, sauna master, tournament, city', searchPhShort:'Search venues, sauna masters…', all:'Everything', scopeT:'Tournaments', scopeO:'Venues', scopeM:'Sauna masters', scopeE:'Events',
      heroSlogan:'The whole aufguss world in one place.', searchOpen:'Search venues, sauna masters, tournaments', searchClose:'Close search', searchScopes:'Search scope', heroH1:'Find an aufguss session, a tournament or a sauna master.', heroLead:'Sauna venues, a calendar of ceremonies and tournaments, and sauna master profiles from all over Europe.',
      plan:'Sauna events', objectsEu:'Venues in Europe', promoted:'Promoted', fromBlog:'From the blog and reviews',
      intl:'International', nat:'National', local:'At the venue', soon:'Coming soon: CZ, IT', language:'Language',
      fPortal:'Portal', fAccount:'Account and venues', login:'Sign in', myAccount:'My account', addObject:'Add your venue', claim:'Claim a listing',
      nlText:'Notifications about tournaments, trainings and events at the venues you choose.', nlBtn:'Choose what you want to hear about',
      shopSoon:'Shop: coming soon', photos:'Venue photos: venue websites', skip:'Skip to content', close:'Close' },
    de:{ groups:'Gruppen', shop:'Shop', today:'Heute in der Sauna', calendar:'Kalender', map:'Saunakarte', mapShort:'Karte', tournaments:'Turniere', community:'Community', blog:'Blog', more:'Mehr', search:'Suchen', menu:'Menü',
      searchPh:'Anlage, Saunameister, Turnier, Stadt', searchPhShort:'Anlage, Saunameister suchen…', all:'Alles', scopeT:'Turniere', scopeO:'Anlagen', scopeM:'Saunameister', scopeE:'Veranstaltungen',
      heroSlogan:'Die ganze Aufguss-Welt an einem Ort.', searchOpen:'Anlagen, Saunameister, Turniere suchen', searchClose:'Suche schließen', searchScopes:'Suchbereich', heroH1:'Finde Aufgüsse, Turniere und Saunameister.', heroLead:'Saunaanlagen, ein Kalender der Zeremonien und Turniere sowie Profile von Saunameistern aus ganz Europa.',
      plan:'Sauna-Events', objectsEu:'Anlagen in Europa', promoted:'Gesponsert', fromBlog:'Aus Blog und Rezensionen',
      intl:'International', nat:'National', local:'In der Anlage', soon:'Bald: CZ, IT', language:'Sprache',
      fPortal:'Portal', fAccount:'Konto und Anlagen', login:'Anmelden', myAccount:'Mein Konto', addObject:'Eigene Anlage eintragen', claim:'Eintrag übernehmen',
      nlText:'Benachrichtigungen über Turniere, Schulungen und Veranstaltungen in den Anlagen deiner Wahl.', nlBtn:'Wähle deine Themen',
      shopSoon:'Shop: bald', photos:'Fotos der Anlagen: Websites der Anlagen', skip:'Zum Inhalt', close:'Schließen' },
    nl:{ groups:'Groepen', shop:'Winkel', today:'Vandaag in de sauna', calendar:'Kalender', map:'Saunakaart', mapShort:'Kaart', tournaments:'Toernooien', community:'Community', blog:'Blog', more:'Meer', search:'Zoeken', menu:'Menu',
      searchPh:'Sauna, saunameester, toernooi, stad', searchPhShort:'Zoek sauna, saunameester…', all:'Alles', scopeT:'Toernooien', scopeO:'Sauna’s', scopeM:'Saunameesters', scopeE:'Evenementen',
      heroSlogan:'De hele aufgusswereld op één plek.', searchOpen:'Zoek sauna’s, saunameesters, toernooien', searchClose:'Zoeken sluiten', searchScopes:'Zoekbereik', heroH1:'Vind een opgietsessie, een toernooi of een saunameester.', heroLead:'Sauna’s, een kalender van ceremonies en toernooien en profielen van saunameesters uit heel Europa.',
      plan:'Sauna-evenementen', objectsEu:'Sauna’s in Europa', promoted:'Gepromoot', fromBlog:'Uit blog en recensies',
      intl:'Internationaal', nat:'Nationaal', local:'In de sauna', soon:'Binnenkort: CZ, IT', language:'Taal',
      fPortal:'Portaal', fAccount:'Account en sauna’s', login:'Inloggen', myAccount:'Mijn account', addObject:'Je sauna toevoegen', claim:'Vermelding claimen',
      nlText:'Meldingen over toernooien, trainingen en evenementen in de sauna’s die je kiest.', nlBtn:'Kies waarover je wilt horen',
      shopSoon:'Winkel: binnenkort', photos:'Foto’s: websites van de sauna’s', skip:'Naar inhoud', close:'Sluiten' },
  };
  let lang = (()=>{ try{ return localStorage.getItem('aw-lang') || 'pl'; }catch(e){ return 'pl'; } })();
  if(!T[lang]) lang = 'pl';
  const t = k => (T[lang] && T[lang][k]) || T.pl[k] || k;
  function setLang(code){
    if(!T[code]) return; lang = code;
    try{ localStorage.setItem('aw-lang', code); }catch(e){}
    applyI18n();
  }
  function applyI18n(root=document){
    document.documentElement.lang = lang;
    root.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-ph]').forEach(el=>{ el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-label]').forEach(el=>{ el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    const L = LANGS.find(l=>l.code===lang);
    document.querySelectorAll('.aw-lang__btn .code').forEach(el=> el.textContent = L.label);
    document.querySelectorAll('.aw-lang__btn img').forEach(el=>{ el.src = flagSrc(L.flag); el.alt=''; });
    document.querySelectorAll('.aw-lang__opt').forEach(o=> o.setAttribute('aria-selected', String(o.dataset.code===lang)));
    document.querySelectorAll('.aw-sheet__langs button').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.code===lang)));
    document.dispatchEvent(new CustomEvent('aw:lang', { detail:{ lang } }));
  }

  /* ── Pomocniki danych ── */
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // kod flagi trafia do adresu obrazka, a bywa z importu cudzej strony: przechodzą tylko dwie litery, reszta = bez flagi
  const flagCode = code => /^[a-z]{2}$/i.test(code||'') ? String(code).toLowerCase() : '';
  const flagSrc = code => { const c = flagCode(code); return c ? `https://flagcdn.com/20x15/${c}.png` : ''; };
  const flag = (code, label='') => { const c = flagCode(code); return c ? `<img class="aw-flag" src="${flagSrc(c)}" srcset="https://flagcdn.com/40x30/${c}.png 2x" width="20" height="15" alt="${esc(label)}" loading="lazy">` : ''; };
  const COUNTRY_FLAG = { Polska:'pl', Niemcy:'de', Holandia:'nl', Belgia:'be', Czechy:'cz', 'Słowacja':'sk', Austria:'at', Szwajcaria:'ch', 'Włochy':'it', Szwecja:'se', Norwegia:'no', Dania:'dk', Finlandia:'fi', 'Węgry':'hu', Rumunia:'ro', Francja:'fr', 'Słowenia':'si', Litwa:'lt', 'Łotwa':'lv', Estonia:'ee' };
  const COUNTRY_CODE = Object.fromEntries(Object.entries(COUNTRY_FLAG).map(([k,v])=>[k,v.toUpperCase()]));
  const flagOfCountry = name => COUNTRY_FLAG[name] || '';
  const countryLine = (name, code) => `${flag(code||flagOfCountry(name), '')}<span>${esc(name)}</span>`;

  /* „Dziś" — dane demonstracyjne mają wydarzenia z marca 2026. Gdy w zbiorze nie ma już nic przyszłego,
     portal przyjmuje dzień demonstracyjny 13.03.2026 (jak w makietach), żeby plan nie był pusty. */
  const DEMO_TODAY = '2026-03-13';
  function todayISO(){
    const real = new Date(); const iso = real.toISOString().slice(0,10);
    const anyFuture = EVENTS.some(e => !e.imported && (e.end||e.start) >= iso);   // czyjś kalendarz (aw-calendar-import.js) nie przesuwa dnia całego portalu
    return anyFuture ? iso : DEMO_TODAY;
  }
  const MON_SHORT = ['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
  const MON_FULL = ['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'];
  const MON_GEN = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  function parse(d){ const [y,m,dd] = d.split('-').map(Number); return { y, m:m-1, d:dd }; }
  function dateParts(start, end){
    const a = parse(start), b = end ? parse(end) : a;
    const same = start === (end||start);
    if(same) return { n:String(a.d), m:MON_SHORT[a.m] };
    if(a.m === b.m) return { n:`${a.d}–${b.d}`, m:MON_SHORT[a.m] };
    return { n:`${a.d}–${b.d}`, m:`${MON_SHORT[a.m]}–${MON_SHORT[b.m]}` };
  }
  function dateLong(start, end){
    const a = parse(start), b = end ? parse(end) : a;
    if(start === (end||start)) return `${a.d} ${MON_GEN[a.m]} ${a.y}`;
    if(a.m === b.m) return `${a.d}–${b.d} ${MON_GEN[a.m]} ${a.y}`;
    return `${a.d} ${MON_GEN[a.m]} – ${b.d} ${MON_GEN[b.m]} ${b.y}`;
  }
  const monthLabel = iso => { const a = parse(iso); return `${MON_FULL[a.m]} ${a.y}`; };
  const addDays = (iso, n) => { const d = new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); };

  const SCOPE = {
    miedzynarodowe:{ key:'intl', cls:'aw-plate--intl', label:()=>t('intl') },
    krajowe:{ key:'nat', cls:'aw-plate--nat', label:()=>t('nat') },
    lokalne:{ key:'local', cls:'aw-plate--local', label:()=>t('local') },
  };
  const SCOPE_BY_KEY = { intl:'miedzynarodowe', nat:'krajowe', local:'lokalne' };
  const TYPE = {
    turniej:{ label:'Turniej' }, ceremonia:{ label:'Ceremonia' }, 'noc-aufguss':{ label:'Noc aufguss' }, szkolenie:{ label:'Szkolenie' },
  };
  const typeIcon = type => ICON[type] || ICON.calendar;
  const ROMAN = ['','I','II','III','IV','V','VI','VII','VIII','IX','X'];

  /* ── Linki: obiekt, saunamistrz, turniej ── */
  const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const objIndex = OBJECTS.map(o=>({ o, n:norm(o.name) }));
  function findObject(name){
    const n = norm(name); if(!n) return null;
    let hit = objIndex.find(x=>x.n===n) || objIndex.find(x=>x.n.startsWith(n)) || objIndex.find(x=>n.startsWith(x.n));
    if(!hit){ const first = n.split(' ').slice(0,2).join(' '); if(first.length>=5) hit = objIndex.find(x=>x.n.startsWith(first)); }
    return hit ? hit.o : null;
  }
  function objectHref(name, id){
    if(id) return `object.html?id=${id}`;
    const o = findObject(name);
    return o ? `object.html?id=${o.id}` : `object.html?name=${encodeURIComponent(name)}`;
  }
  /* Panele obiektu (venue-panel.html, manage-plan.html): numer z adresu. Brak numeru = obiekt domyślny; numer zły albo nieznany = null
     i widok „Nie znaleźliśmy tego obiektu”, nigdy inny obiekt. */
  function venueIdFrom(value, byDefault){
    const v = String(value==null ? '' : value).trim(); if(!v) return byDefault;
    const id = /^\d{1,9}$/.test(v) ? Number(v) : NaN;
    return (W.AUFGUSS_OBJECTS||[]).some(o=>o.id===id) ? id : null;
  }
  function venueMissing(main){
    document.title = 'Nie znaleźliśmy tego obiektu, aufguss.world';
    main.innerHTML = `<div class="${main.matches('.aw-wrap') ? '' : 'aw-wrap '}aw-missing"><h1 class="aw-display-xl">Nie znaleźliśmy tego obiektu</h1>
      <p>Numer w adresie nie pasuje do żadnego obiektu w portalu. Jeśli Twój obiekt czeka na sprawdzenie, panel otworzy się po jego przyjęciu. Swoje obiekty i zgłoszenia znajdziesz na koncie.</p>
      <div class="aw-missing__a"><a class="aw-btn" href="account.html">Przejdź do konta</a><a class="aw-btn aw-btn--secondary" href="map.html">Otwórz mapę obiektów</a></div></div>`;
  }
  const masterHref = name => (name==='Maciej Piczura') ? 'saunamaster.html' : `saunamaster.html?name=${encodeURIComponent(name)}`;
  function tournamentOf(e){
    for(const tr of TOURS){
      for(const st of (tr.stages||[])) for(const en of (st.entries||[])){
        if(norm(en.venue)===norm(e.venue.name) && en.date===e.start) return tr;
      }
    }
    return TOURS.find(tr => norm(e.title).includes(norm(tr.name))) || null;
  }
  function eventHref(e){
    if(e.type==='turniej'){ const tr = tournamentOf(e); if(tr) return `tournaments.html?t=${tr.id}`; }
    return `calendar.html?event=${e.id}`;
  }

  /* okładki wpisów: stare klasy pc1–pc4 → zdjęcia poglądowe (docelowo zdjęcia z wpisów) */
  const COVERS = { pc1:'../assets/photos/demo-kelo-jezioro.jpg', pc2:'../assets/photos/demo-lawa-recznik.jpg', pc3:'../assets/photos/demo-kelo-panorama.jpg', pc4:'../assets/photos/demo-recznik-wiadro.jpg' };
  const coverOf = p => (p && p.photo) || COVERS[p && p.cover] || COVERS.pc1;

  /* ── Komponenty HTML ── */
  function datePlate(e, size=''){
    const s = SCOPE[e.scope] || SCOPE.lokalne; const p = dateParts(e.start, e.end);
    return `<span class="aw-plate aw-plate--date ${s.cls} ${size}" aria-hidden="true"><span class="n${p.n.length>4?' is-long':''}">${p.n}</span><span class="m">${p.m}</span></span>`;
  }
  function rankPlate(rank, opts={}){
    if(!rank) return '';
    const r = ROMAN[rank] || rank;
    return `<span class="aw-rank"><span class="aw-plate aw-plate--rank${opts.lg?' is-lg':''}" aria-hidden="true">${r}</span><span class="aw-rank__lbl">${opts.hideLabel?'<span class="aw-sr">':''}Ranga ${r}${opts.label?`<br>${esc(opts.label)}`:''}${opts.hideLabel?'</span>':''}</span></span>`;
  }
  // znacznik biletów (wspólny dla kalendarza, karty obiektu, profilu saunamistrza); dane: event.tickets (aw-events.js)
  function ticketChip(e){
    const T = e.tickets; if(!T) return '';
    const cur = (e.venue && e.venue.country)==='Polska' ? 'zł' : '€';
    if(T.portal){
      const min = Math.min(...(T.types||[]).map(t=>t.p)); if(!isFinite(min)) return '';
      return `<span class="aw-row__tix${T.left===0?' is-out':''}">${T.left===0 ? 'Bilety wyprzedane' : `Bilety w portalu od ${min} ${cur}${T.left!=null && T.left<=10 ? `, zostało ${T.left}` : ''}`}</span>`;
    }
    return '';
  }
  function planRow(e, opts={}){
    const s = SCOPE[e.scope] || SCOPE.lokalne;
    const venue = e.venue || {};
    const hour = !e.time ? '' : e.endTime && e.endTime!==e.time ? `${e.time}–${e.endTime}` : e.time;
    const sub = [hour, ...(opts.people ? (e.masters||[]).map(m=>m.name) : [venue.name, venue.city])].filter(Boolean).join(', ');
    const subMobile = [hour, venue.name, venue.city, venue.country].filter(Boolean).join(', ');
    const big = opts.big && e.photo;
    return `<a class="aw-row${big?' aw-row--big':''}" href="${eventHref(e)}">
      ${datePlate(e)}
      ${big?`<img class="aw-row__photo" src="${e.photo}" alt="" loading="lazy">`:''}
      <span class="aw-row__main">
        <span class="aw-row__title">${esc(e.title)}</span>
        ${ticketChip(e)}
        <span class="aw-row__sub aw-hide-mobile" style="display:block">${esc(sub)}</span>
        <span class="aw-row__sub aw-only-mobile" style="display:block">${esc(subMobile)}</span>
        <span class="aw-row__scope-sr">${s.label()}, ${dateLong(e.start, e.end)}</span>
      </span>
      <span class="aw-row__type">${typeIcon(e.type)}<span>${TYPE[e.type]?.label||''}</span></span>
      <span class="aw-row__country">${flag(venue.flag,'')}<span>${esc(venue.country||'')}</span></span>
    </a>`;
  }
  function groupByMonth(list, render){
    let out = '', cur = '';
    list.forEach(e=>{ const m = e.start.slice(0,7); if(m!==cur){ cur=m; out += `<div class="aw-month">${monthLabel(e.start)}</div>`; } out += render(e); });
    return out;
  }
  function personCard(p, opts={}){
    const href = p.href || masterHref(p.name);
    const ph = p.photo ? `<img src="${p.photo}" alt="${esc(p.name)}" loading="lazy">` : `<span class="soon">Zdjęcie wkrótce</span>`;
    const tail = p.rank ? rankPlate(p.rank, { label:p.rankLabel }) : (p.badge ? `<span class="aw-person__badge">${esc(p.badge)}</span>` : '');
    return `<a class="aw-person" href="${href}">
      <span class="aw-person__ph">${ph}</span>
      <span class="aw-person__nm" style="display:block">${esc(p.name)}</span>
      <span class="aw-person__c">${flag(p.flag,'')}<span>${esc(p.country)}${p.note?`, ${esc(p.note)}`:''}</span></span>
      ${tail}
    </a>`;
  }
  function orgCard(p){
    const soc = [
      p.www?`<a class="soc" href="${p.www}" target="_blank" rel="noopener" aria-label="Strona WWW: ${esc(p.name)}">${ICON.globe}</a>`:'',
      p.fb?`<a class="soc" href="${p.fb}" target="_blank" rel="noopener" aria-label="Facebook: ${esc(p.name)}">${ICON.fb}</a>`:'',
      p.ig?`<a class="soc" href="${p.ig}" target="_blank" rel="noopener" aria-label="Instagram: ${esc(p.name)}">${ICON.ig}</a>`:'',
    ].join('');
    return `<div class="aw-org">
      <div class="aw-org__short" aria-hidden="true">${esc(p.short||'')}</div>
      <div class="aw-org__nm">${esc(p.name)}</div>
      <div class="aw-person__c">${flag(p.flag,'')}<span>${esc(p.country)}, ${esc(p.badge)}</span></div>
      <p class="aw-org__d">${esc(p.desc)}</p>
      <div class="aw-org__links"><a class="aw-link" href="${p.href}">Zobacz blog</a>${soc}</div>
    </div>`;
  }

  /* ── Wyszukiwarka (zakres + wyniki pogrupowane + klawiatura) ── */
  function allPeople(){
    const map = new Map();
    Object.entries(PEOPLE).forEach(([grp, list])=>{
      if(grp==='organizatorzy'||grp==='projekty') return;
      list.forEach(p=>{ if(!map.has(p.name)) map.set(p.name, p); });
    });
    return [...map.values()];
  }
  function buildIndex(){
    return [
      ...TOURS.map(tr=>({ type:'T', name:tr.name, sub:`${tr.host.venue}, ${tr.host.city}`, flag:tr.host.flag, url:`tournaments.html?t=${tr.id}` })),
      ...OBJECTS.map(o=>({ type:'O', name:o.name, sub:[o.city,o.country].filter(Boolean).join(', '), flag:o.flag, url:`object.html?id=${o.id}` })),
      ...allPeople().map(p=>({ type:'M', name:p.name, sub:[p.country, p.rankLabel||p.badge].filter(Boolean).join(', '), flag:p.flag, url:p.href||masterHref(p.name) })),
      ...EVENTS.filter(e=>e.type!=='turniej').map(e=>({ type:'E', name:e.title, sub:`${dateLong(e.start,e.end)}, ${e.venue.name}`, flag:e.venue.flag, url:eventHref(e) })),
    ];
  }
  const GROUPS = [ ['T','scopeT',ICON.trophy], ['O','scopeO',ICON.obiekt], ['M','scopeM',ICON.user], ['E','scopeE',ICON.calendar] ];
  const POPULAR = [ {type:'O', q:'Satama'}, {type:'M', q:'Maciej Piczura'}, {type:'T', q:'The Battle of Gladiators'} ];
  let searchSeq = 0;
  /* Nowe obiekty przyjęte z kreatora „Dodaj swój obiekt” są na razie zapisane tylko w tej przeglądarce (aw-submissions.js).
     Mapa, karta obiektu i konto dołączają ten moduł same, przed aw.js. Strona z samą wyszukiwarką dociąga go tutaj, i to tylko wtedy, gdy coś przyjęto. */
  const SELF = (document.currentScript || {}).src || '';
  let approvedReady = null;
  function loadApproved(){
    if(approvedReady) return approvedReady;
    let any = false; try{ any = /"status":"approved"/.test(localStorage.getItem('aw_submissions_v1') || ''); }catch(e){}
    if(!any || W.AWSub || !OBJECTS.length || !SELF.includes('aw.js')) return approvedReady = Promise.resolve(false);
    return approvedReady = new Promise(done=>{
      const s = document.createElement('script'); s.src = SELF.replace('aw.js', 'aw-submissions.js');
      s.onload = ()=>{ try{ done(W.AWSub.registerApproved({ replaceDemo:true }).length>0); }catch(e){ done(false); } };
      s.onerror = ()=>done(false); document.head.appendChild(s);
    });
  }
  function searchBar(opts={}){
    const id = 'aws' + (++searchSeq);
    return `<form class="aw-search" role="search" data-aw-search id="${id}" autocomplete="off">
      <div class="aw-search__bar">
        <button type="button" class="aw-search__back" aria-label="${t('searchClose')}" data-i18n-label="searchClose">${ICON.prev}</button>
        <button type="button" class="aw-search__scope" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-menu">
          ${ICON.search.replace('aw-ico','aw-ico aw-only-mobile')}<span class="lbl" data-scope-label>${t('all')}</span>${ICON.chev}
        </button>
        <span class="aw-search__sep" aria-hidden="true"></span>
        <label class="aw-sr" for="${id}-q">${t('search')}</label>
        <input class="aw-search__input" id="${id}-q" type="search" role="combobox" aria-expanded="false" aria-controls="${id}-res" aria-autocomplete="list" data-i18n-ph="${opts.short?'searchPhShort':'searchPh'}" placeholder="${t(opts.short?'searchPhShort':'searchPh')}">
        <button type="submit" class="aw-btn aw-search__go">${ICON.search}<span data-i18n="search">${t('search')}</span></button>
      </div>
      <div class="aw-search__chips" role="group" aria-label="${t('searchScopes')}">
        ${[['all','all'],['O','scopeO'],['M','scopeM'],['T','scopeT'],['E','scopeE']].map(([v,k],i)=>`<button type="button" class="aw-chip" data-val="${v}" aria-pressed="${i===0}" data-i18n="${k}">${t(k)}</button>`).join('')}
      </div>
      <div class="aw-search__menu" id="${id}-menu" role="listbox" aria-label="Zakres wyszukiwania">
        ${[['all','all'],['T','scopeT'],['O','scopeO'],['M','scopeM'],['E','scopeE']].map(([v,k],i)=>`<button type="button" class="aw-search__opt" role="option" data-val="${v}" aria-selected="${i===0}" data-i18n="${k}">${t(k)}</button>`).join('')}
      </div>
      <div class="aw-results" id="${id}-res" role="listbox" aria-label="Wyniki wyszukiwania"></div>
    </form>`;
  }
  function initSearch(form){
    if(form._aw) return; form._aw = true;
    let index = buildIndex();
    loadApproved().then(added=>{ if(added) index = buildIndex(); });
    const input = form.querySelector('.aw-search__input'), res = form.querySelector('.aw-results');
    const scopeBtn = form.querySelector('.aw-search__scope'), menu = form.querySelector('.aw-search__menu');
    let scope = 'all', items = [], active = -1;
    const closeMenu = ()=>{ menu.classList.remove('is-open'); scopeBtn.setAttribute('aria-expanded','false'); };
    const closeRes = ()=>{ res.classList.remove('is-open'); input.setAttribute('aria-expanded','false'); input.removeAttribute('aria-activedescendant'); active=-1; };
    scopeBtn.addEventListener('click', e=>{ e.stopPropagation(); if(mqM.matches){ openSheet(); return; } const o = !menu.classList.contains('is-open'); menu.classList.toggle('is-open', o); scopeBtn.setAttribute('aria-expanded', String(o)); if(o) menu.querySelector('[aria-selected="true"]')?.focus(); });
    const chips = [...form.querySelectorAll('.aw-search__chips .aw-chip')];
    function setScope(v){
      scope = v;
      menu.querySelectorAll('.aw-search__opt').forEach(o=>o.setAttribute('aria-selected', String(o.dataset.val===v)));
      chips.forEach(ch=>ch.setAttribute('aria-pressed', String(ch.dataset.val===v)));
      const o = menu.querySelector('[data-val="'+v+'"]'); form.querySelector('[data-scope-label]').textContent = o ? o.textContent : ''; scopeBtn.classList.toggle('is-set', scope!=='all');
    }
    chips.forEach(ch=>ch.addEventListener('click', ()=>{ setScope(ch.dataset.val); input.focus(); run(); }));
    /* Telefon: wyszukiwarka na cały ekran (zakresy jako przyciski, systemowe „wstecz” zamyka) */
    const mqM = matchMedia('(max-width:767px)');
    const isSheet = ()=>form.classList.contains('is-sheet');
    function openSheet(){
      if(!mqM.matches || isSheet()) return;
      form.classList.add('is-sheet'); document.documentElement.classList.add('aw-noscroll');
      history.pushState({ awSheet:form.id }, '');
      input.focus(); run();
    }
    function closeSheet(fromPop){
      if(!isSheet()) return;
      form.classList.remove('is-sheet'); document.documentElement.classList.remove('aw-noscroll'); closeRes(); closeMenu(); input.blur();
      if(!fromPop && history.state && history.state.awSheet===form.id) history.back();
    }
    input.addEventListener('focus', openSheet);
    form.querySelector('.aw-search__back').addEventListener('click', ()=>closeSheet());
    addEventListener('popstate', ()=>closeSheet(true));
    addEventListener('pageshow', e=>{ if(e.persisted) closeSheet(true); });
    menu.querySelectorAll('.aw-search__opt').forEach(opt=>{
      opt.addEventListener('click', ()=>{
        setScope(opt.dataset.val);
        closeMenu(); input.focus(); run();
      });
      opt.addEventListener('keydown', e=>{
        const opts=[...menu.querySelectorAll('.aw-search__opt')], i=opts.indexOf(opt);
        if(e.key==='ArrowDown'){ e.preventDefault(); opts[(i+1)%opts.length].focus(); }
        if(e.key==='ArrowUp'){ e.preventDefault(); opts[(i-1+opts.length)%opts.length].focus(); }
        if(e.key==='Escape'){ closeMenu(); scopeBtn.focus(); }
      });
    });
    function render(list, title){
      items = list; active = -1;
      if(!list.length){
        res.innerHTML = `<div class="aw-results__empty">Nie znaleźliśmy „${esc(input.value)}”. Szukaj w obiektach <a href="map.html">na mapie</a> albo <a href="calendar.html">w kalendarzu</a>. Prowadzisz obiekt, którego tu brakuje? <a href="add-venue.html">Dodaj swój obiekt</a>, także mały, z jedną sauną.</div>`;
      } else {
        let html = title ? `<div class="aw-results__grp">${title}</div>` : '';
        let i = 0;
        GROUPS.forEach(([g,k,ico])=>{
          const sub = list.filter(x=>x.type===g); if(!sub.length) return;
          if(!title) html += `<div class="aw-results__grp">${t(k)}</div>`;
          sub.forEach(r=>{ html += `<a class="aw-res" role="option" id="${form.id}-r${i}" data-i="${i}" href="${r.url}">${ico}<span><span class="aw-res__t" style="display:block">${esc(r.name)}</span><span class="aw-res__s">${flag(r.flag,'')}<span>${esc(r.sub)}</span></span></span></a>`; i++; });
        });
        // kolejność w items = kolejność na liście
        items = GROUPS.flatMap(([g])=>list.filter(x=>x.type===g));
        res.innerHTML = html;
      }
      res.classList.add('is-open'); input.setAttribute('aria-expanded','true');
    }
    function run(){
      const q = norm(input.value);
      if(q.length < 2){
        if(document.activeElement===input && !input.value){
          const pop = POPULAR.map(p=>index.find(x=>x.type===p.type && x.name.toLowerCase().includes(p.q.toLowerCase()))).filter(Boolean);
          render(pop, 'Często szukane');
        } else closeRes();
        return;
      }
      const list = index.filter(x=>(scope==='all'||x.type===scope) && (norm(x.name).includes(q)||norm(x.sub).includes(q)));
      const per = {}; render(list.filter(x=>{ per[x.type]=(per[x.type]||0)+1; return per[x.type]<=5; }));
    }
    function setActive(n){
      const links = [...res.querySelectorAll('.aw-res')]; if(!links.length) return;
      active = (n+links.length)%links.length;
      links.forEach((l,i)=>l.classList.toggle('is-active', i===active));
      input.setAttribute('aria-activedescendant', links[active].id);
      links[active].scrollIntoView({ block:'nearest' });
    }
    input.addEventListener('input', run);
    input.addEventListener('focus', run);
    input.addEventListener('keydown', e=>{
      if(e.key==='ArrowDown'){ e.preventDefault(); if(!res.classList.contains('is-open')) run(); setActive(active+1); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); setActive(active-1); }
      else if(e.key==='Escape'){ if(isSheet()) closeSheet(); else closeRes(); }
      else if(e.key==='Enter' && active>=0){ e.preventDefault(); res.querySelectorAll('.aw-res')[active]?.click(); }
    });
    form.addEventListener('submit', e=>{ e.preventDefault(); const first = res.querySelector('.aw-res'); if(input.value.trim().length>=2 && first && res.classList.contains('is-open') && res.querySelectorAll('.aw-res').length===1) first.click(); else { run(); if(!input.value.trim()) input.focus(); } });
    document.addEventListener('click', e=>{ if(!form.contains(e.target) && !isSheet()){ closeRes(); closeMenu(); } });
  }

  /* ── Nagłówek, stopka, dolny pasek, arkusz menu ── */
  const NAV = [
    ['calendar','calendar.html','calendar'], ['map','map.html','map'], ['tournaments','tournaments.html','tournaments'],
    ['community','index.html#spolecznosc','community'], ['groups','groups.html','groups'], ['shop','shop.html','shop'], ['blog','blog.html','blog'],
  ];
  function headerHTML(page){
    const L = LANGS.find(l=>l.code===lang);
    const links = NAV.map(([k,href,p])=>`<a href="${href}" data-nav="${k}" data-i18n="${k}"${p===page?' aria-current="page"':''}>${t(k)}</a>`).join('');
    return `<a class="aw-skip" href="#tresc" data-i18n="skip">${t('skip')}</a>
    <div class="aw-wrap aw-header__in">
      <a class="aw-logo" href="index.html" aria-label="aufguss.world, strona główna">aufguss.world</a>
      <nav class="aw-nav" aria-label="Główna nawigacja">
        ${links}
        <div class="aw-nav__more" hidden>
          <button type="button" class="aw-nav__btn" aria-expanded="false" aria-controls="awNavMenu"><span data-i18n="more">${t('more')}</span>${ICON.chev}</button>
          <div class="aw-nav__menu" id="awNavMenu">${links}</div>
        </div>
      </nav>
      <div class="aw-header__right">
        <div class="aw-lang">
          <button type="button" class="aw-lang__btn" aria-haspopup="listbox" aria-expanded="false" data-i18n-label="language" aria-label="${t('language')}">
            <img class="aw-flag" src="${flagSrc(L.flag)}" width="20" height="15" alt=""><span class="code">${L.label}</span>${ICON.chev}
          </button>
          <div class="aw-lang__menu" role="listbox" aria-label="${t('language')}">
            ${LANGS.map(l=>`<button type="button" role="option" class="aw-lang__opt" data-code="${l.code}" aria-selected="${l.code===lang}">${flag(l.flag,'')}<span class="code">${l.label}</span><span>${l.name}</span></button>`).join('')}
            <div class="aw-lang__soon" data-i18n="soon">${t('soon')}</div>
          </div>
        </div>
        <div class="acct-area" data-acct-slot></div>
      </div>
    </div>`;
  }
  /* Nagłówek mieści się w oknie dla każdego konta, języka i koszyka. Szerokość zależy od nich wszystkich, więc ją mierzymy,
     zamiast zgadywać progi: gdy brakuje miejsca, kolejne kroki ściskają odstępy, chowają nazwę przy koncie (jest w menu konta),
     a pozycje nawigacji przenoszą do „Więcej”. Kroki od najmniej do najbardziej dotkliwego; style: .aw-header.is-* w aw.css. */
  const FIT = ['is-snug','is-noname','>blog','>community','>groups','>shop','is-tight','>tournaments','>map','is-tiny'];
  function initHeaderFit(header){
    const box = header.querySelector('.aw-header__in'), right = header.querySelector('.aw-header__right'), nav = header.querySelector('.aw-nav');
    const more = nav.querySelector('.aw-nav__more'), btn = more.querySelector('.aw-nav__btn'), menu = more.querySelector('.aw-nav__menu');
    const link = k => nav.querySelector(`:scope > [data-nav="${k}"]`), copy = k => menu.querySelector(`[data-nav="${k}"]`);
    const close = focus => { more.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); if(focus) btn.focus(); };
    function fit(){
      FIT.forEach(s => { if(s[0]==='>'){ const k = s.slice(1); link(k).hidden = false; copy(k).hidden = true; } else header.classList.remove(s); });
      NAV.forEach(([k]) => { if(!FIT.includes('>'+k)) copy(k).hidden = true; });
      more.hidden = true;
      const hasNav = nav.offsetWidth > 0, edge = () => box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight) + .5;
      for(const s of FIT){
        if(right.getBoundingClientRect().right <= edge()) break;
        if(s[0]!=='>') header.classList.add(s);
        else if(hasNav){ const k = s.slice(1); link(k).hidden = true; copy(k).hidden = false; more.hidden = false; }
      }
      if(more.hidden) close();
      btn.classList.toggle('has-current', !!menu.querySelector('[aria-current]:not([hidden])'));
    }
    btn.addEventListener('click', () => { const o = !more.classList.contains('is-open'); more.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', e => { if(!more.contains(e.target)) close(); }, true);
    more.addEventListener('keydown', e => { if(e.key==='Escape' && more.classList.contains('is-open')){ e.stopPropagation(); close(true); } });
    more.addEventListener('focusout', e => { if(e.relatedTarget && !more.contains(e.relatedTarget)) close(); });
    let w = W.innerWidth, raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    W.addEventListener('resize', () => { if(W.innerWidth !== w){ w = W.innerWidth; fit(); } });
    document.addEventListener('aw:lang', fit); document.addEventListener('aufguss:session', fit);
    if(document.fonts){ document.fonts.ready.then(fit); document.fonts.addEventListener?.('loadingdone', later); }
    if(W.ResizeObserver){ const ro = new ResizeObserver(later); ro.observe(box); ro.observe(right); }   // koszyk, licznik, pasek przewijania
    fit();
  }
  function footerHTML(){
    return `<div class="aw-wrap aw-grid">
      <div class="aw-col-5">
        <a class="aw-logo" href="index.html" style="font-size:32px">aufguss.world</a>
        <div class="aw-footer__tag">Global Aufguss Community Hub</div>
        <div class="aw-footer__nl"><p data-i18n="nlText">${t('nlText')}</p><button type="button" class="aw-btn" data-open-newsletter data-i18n="nlBtn">${t('nlBtn')}</button></div>
      </div>
      <div class="aw-col-7"><div class="aw-footer__cols">
        <div><h2 data-i18n="fPortal">${t('fPortal')}</h2>${NAV.map(([k,href])=>`<a href="${href}" data-i18n="${k}">${t(k)}</a>`).join('')}<a href="today.html" data-i18n="today">${t('today')}</a></div>
        <div><h2 data-i18n="fAccount">${t('fAccount')}</h2>
          <a href="account.html" data-login-link data-i18n="login">${t('login')}</a>
          <a href="account.html" data-i18n="myAccount">${t('myAccount')}</a>
          <a href="add-venue.html" data-i18n="addObject">${t('addObject')}</a>
          <a href="add-venue.html" data-i18n="claim">${t('claim')}</a>
        </div>
      </div></div>
      <div class="aw-col-12 aw-footer__bar">
        <span>© 2026 aufguss.world, Słupsk, Polska</span>
        <span>${LANGS.find(l=>l.code===lang).name}</span>
        <span data-i18n="photos">${t('photos')}</span>
      </div>
    </div>`;
  }
  function tabbarHTML(page){
    const it = (href,k,ico,p)=>`<a href="${href}"${p===page?' aria-current="page"':''}>${ico}<span data-i18n="${k}">${t(k)}</span></a>`;
    return `${it('calendar.html','calendar',ICON.calendar,'calendar')}${it('map.html','mapShort',ICON.map,'map')}${it('tournaments.html','tournaments',ICON.trophy,'tournaments')}
      <button type="button" data-open-menu aria-haspopup="dialog">${ICON.menu}<span data-i18n="menu">${t('menu')}</span></button>`;
  }
  function sheetHTML(){
    return `<div class="aw-sheet__grip" aria-hidden="true"></div>
      <div class="aw-sheet__head"><span class="aw-display-l" style="font-size:32px" data-i18n="menu">${t('menu')}</span><button type="button" class="aw-modal__close" style="position:static" data-close-sheet>${ICON.close}<span data-i18n="close">${t('close')}</span></button></div>
      <div class="aw-sheet__list">
        <a href="today.html">${ICON.ceremonia}<span data-i18n="today">${t('today')}</span></a>
        <a href="index.html#spolecznosc">${ICON.user}<span data-i18n="community">${t('community')}</span></a>
        <a href="groups.html">${ICON.chat}<span data-i18n="groups">${t('groups')}</span></a>
        <a href="shop.html">${ICON.bag}<span data-i18n="shop">${t('shop')}</span></a>
        <a href="blog.html">${ICON.mail.replace('aw-ico','aw-ico')}<span data-i18n="blog">${t('blog')}</span></a>
        <a href="account.html">${ICON.user}<span data-i18n="myAccount">${t('myAccount')}</span></a>
        <button type="button" data-open-newsletter>${ICON.mail}<span data-i18n="nlBtn">${t('nlBtn')}</span></button>
        <a href="add-venue.html">${ICON.obiekt}<span data-i18n="addObject">${t('addObject')}</span></a>
      </div>
      <div class="aw-meta" style="margin-top:16px" data-i18n="language">${t('language')}</div>
      <div class="aw-sheet__langs">${LANGS.map(l=>`<button type="button" data-code="${l.code}" aria-pressed="${l.code===lang}">${flag(l.flag,'')}${l.name}</button>`).join('')}</div>
      <div class="aw-meta" style="margin-top:8px" data-i18n="soon">${t('soon')}</div>`;
  }

  /* ── Modal newslettera (preferencje jak w poprzedniej wersji) ── */
  function newsletterHTML(){
    return `<div class="aw-modal" role="dialog" aria-modal="true" aria-labelledby="nlTitle">
      <button type="button" class="aw-modal__close" data-close-modal>${ICON.close}<span data-i18n="close">${t('close')}</span></button>
      <h2 id="nlTitle">Pozostań w kontakcie</h2>
      <p class="aw-modal__sub">Podaj e-mail i zaznacz, o czym chcesz dostawać wiadomości.</p>
      <form id="nlForm" novalidate>
        <div class="aw-field"><label for="nlEmail">E-mail</label><input class="aw-input" id="nlEmail" type="email" required autocomplete="email" placeholder="twoj@email.pl"></div>
        <label class="aw-check"><input type="checkbox" data-pref="turnieje" checked><span><span class="t">Turnieje</span><span class="d">Nadchodzące turnieje i aktualizacje edycji</span></span></label>
        <div class="aw-nl-sub" data-sub="turnieje">
          <div class="aw-nl-hint">Zakres turniejów</div>
          <div class="aw-chips"><button type="button" class="aw-chip" aria-pressed="false" data-scope="miedzynarodowe">Międzynarodowe</button><button type="button" class="aw-chip" aria-pressed="false" data-scope="krajowe">Krajowe</button></div>
          <div class="aw-chips" data-countries hidden></div>
          <div class="aw-nl-hint">albo dopisz konkretny turniej</div>
          <div data-ts="turnieje"></div>
        </div>
        <label class="aw-check"><input type="checkbox" data-pref="szkolenia"><span><span class="t">Szkolenia</span><span class="d">Warsztaty i kursy aufguss</span></span></label>
        <div class="aw-nl-sub" data-sub="szkolenia"><div class="aw-nl-hint">Śledź trenerów albo obiekty prowadzące szkolenia</div><div data-ts="szkolenia"></div></div>
        <label class="aw-check"><input type="checkbox" data-pref="wydarzenia"><span><span class="t">Wydarzenia obiektów</span><span class="d">Noce aufguss i ceremonie w wybranych obiektach</span></span></label>
        <div class="aw-nl-sub" data-sub="wydarzenia"><div class="aw-nl-hint">Wybierz obiekty</div><div data-ts="wydarzenia"></div></div>
        <label class="aw-check"><input type="checkbox" checked><span><span class="t">Aktualności</span><span class="d">Wiadomości ze świata aufguss</span></span></label>
        <label class="aw-check"><input type="checkbox"><span><span class="t">Nowe obiekty</span><span class="d">Gdy na mapie pojawi się nowy obiekt</span></span></label>
        <div class="aw-meta" id="nlErr" role="alert" style="color:var(--c-blad);min-height:20px"></div>
        <button type="submit" class="aw-btn" style="width:100%;margin-top:8px">Zapisz preferencje</button>
      </form>
    </div>`;
  }
  function tagSearch(mount, opts){
    const chips = [];
    mount.innerHTML = `<div class="aw-ts"><input class="aw-input" placeholder="${opts.placeholder}" aria-label="${opts.placeholder}"><div class="aw-ts__res"></div></div><div class="aw-chips" style="margin-top:8px"></div>`;
    const input = mount.querySelector('input'), box = mount.querySelector('.aw-ts__res'), chipsEl = mount.querySelector('.aw-chips');
    const draw = ()=>{ chipsEl.innerHTML = chips.map((c,i)=>`<span class="aw-chip" aria-pressed="true">${esc(c)}<button type="button" class="x" data-i="${i}" aria-label="Usuń ${esc(c)}">×</button></span>`).join('');
      chipsEl.querySelectorAll('.x').forEach(b=>b.addEventListener('click',()=>{ chips.splice(+b.dataset.i,1); draw(); })); };
    const add = l => { if(l && !chips.includes(l)){ chips.push(l); draw(); } input.value=''; box.classList.remove('is-open'); };
    input.addEventListener('input', ()=>{
      const q = input.value.trim().toLowerCase(); if(q.length<2){ box.classList.remove('is-open'); return; }
      const it = opts.search(q).slice(0,6);
      box.innerHTML = it.length ? it.map(x=>`<button type="button" class="aw-ts__item" data-l="${esc(x.label)}"><span>${esc(x.label)}</span><span class="tp">${esc(x.type||'')}</span></button>`).join('')
        : `<div class="aw-ts__empty">Brak na liście. Naciśnij Enter, aby dodać „${esc(input.value)}”.</div>`;
      box.classList.add('is-open');
      box.querySelectorAll('.aw-ts__item').forEach(b=>b.addEventListener('click',()=>add(b.dataset.l)));
    });
    input.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); add(input.value.trim()); } });
    document.addEventListener('click', e=>{ if(!mount.contains(e.target)) box.classList.remove('is-open'); });
  }
  let lastFocus = null;
  function openModal(bg, opts={}){
    lastFocus = document.activeElement; bg.classList.add('is-open');
    const f = bg.querySelector('input,button:not([data-close-modal]),a');
    const target = opts.initialFocus ? bg.querySelector(opts.initialFocus) : (bg.querySelector('input')||f);
    if(target && opts.initialFocus && !target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute('tabindex','-1');
    setTimeout(()=> target?.focus(), 30);
  }
  function closeModal(bg){ bg.classList.remove('is-open'); lastFocus?.focus?.(); }
  function trapFocus(e){
    const bg = document.querySelector('.aw-modal-bg.is-open'); if(!bg || e.key!=='Tab') return;
    const f = [...bg.querySelectorAll('a[href],button:not([disabled]),input,textarea,select')].filter(x=>x.offsetParent!==null);
    if(!f.length) return; const first=f[0], last=f[f.length-1];
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  }
  function initNewsletter(bg){
    const TS = TOURS, OBJ = OBJECTS, trainers = (PEOPLE.szkoleniowcy||[]).map(p=>p.name);
    bg.querySelectorAll('input[data-pref]').forEach(cb=>{
      const sub = bg.querySelector(`.aw-nl-sub[data-sub="${cb.dataset.pref}"]`);
      const sync = ()=> sub.classList.toggle('is-open', cb.checked); cb.addEventListener('change', sync); sync();
    });
    const natCountries = [...new Set(TS.filter(x=>x.scope==='krajowe').map(x=>x.host.country))];
    const flagOf = {}; TS.forEach(x=>flagOf[x.host.country]=x.host.flag);
    const cbox = bg.querySelector('[data-countries]');
    bg.querySelectorAll('.aw-chip[data-scope]').forEach(ch=>ch.addEventListener('click',()=>{
      const on = ch.getAttribute('aria-pressed')!=='true'; ch.setAttribute('aria-pressed', String(on));
      if(ch.dataset.scope==='krajowe'){
        cbox.hidden = !on;
        if(on && !cbox.dataset.built){ cbox.dataset.built='1';
          cbox.innerHTML = natCountries.map(c=>`<button type="button" class="aw-chip" aria-pressed="false">${flag(flagOf[c],'')}${esc(c)}</button>`).join('');
          cbox.querySelectorAll('.aw-chip').forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed')!=='true'))));
        }
      }
    }));
    tagSearch(bg.querySelector('[data-ts="turnieje"]'), { placeholder:'Szukaj turnieju', search:q=>TS.filter(x=>x.name.toLowerCase().includes(q)).map(x=>({label:x.name, type:x.scope==='miedzynarodowe'?'Międzynarodowy':'Krajowy'})) });
    tagSearch(bg.querySelector('[data-ts="szkolenia"]'), { placeholder:'Szukaj trenera lub obiektu', search:q=>[...trainers.filter(n=>n.toLowerCase().includes(q)).map(n=>({label:n,type:'Trener'})), ...OBJ.filter(o=>o.name.toLowerCase().includes(q)).map(o=>({label:o.name,type:'Obiekt'}))] });
    tagSearch(bg.querySelector('[data-ts="wydarzenia"]'), { placeholder:'Szukaj obiektu', search:q=>OBJ.filter(o=>o.name.toLowerCase().includes(q)).map(o=>({label:o.name,type:'Obiekt'})) });
    const form = bg.querySelector('#nlForm');
    form.addEventListener('submit', e=>{
      e.preventDefault(); const em = form.querySelector('#nlEmail');
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())){ bg.querySelector('#nlErr').textContent = 'Wpisz poprawny adres e-mail, np. imie@domena.pl.'; em.focus(); return; }
      form.outerHTML = `<div class="aw-done" role="status">Zapisano. Pierwsza wiadomość przyjdzie na ${esc(em.value.trim())}.</div><button type="button" class="aw-btn aw-btn--secondary" data-close-modal>${t('close')}</button>`;
    });
  }

  /* ── Panel administratora portalu: wspólna nawigacja ekranów ──
     W HTML wystarczy <div data-admin-nav="venues"></div> (klucz bieżącej strony). Liczba czekających zgłoszeń pojawia się, gdy strona ładuje aw-submissions.js. */
  const pendingVenues = () => { try{ return W.AWSub ? W.AWSub.list({ status:'pending' }).length : 0; }catch(e){ return 0; } };
  function adminNav(current){
    const n = pendingVenues();
    const L = [['roles','Wnioski o role','account.html#admin'],['venues','Nowe obiekty','admin-venues.html'],['features','Cechy obiektów','admin-features.html']];
    return `<nav class="aw-subnav" aria-label="Panel administratora"><ul>${L.map(([k,l,h])=>`<li><a href="${h}"${k===current?' aria-current="page"':''}>${l}${k==='venues' && n ? ` <span class="aw-grpbadge">${n}<span class="aw-sr"> do sprawdzenia</span></span>` : ''}</a></li>`).join('')}</ul></nav>`;
  }

  /* ── Montaż ── */
  function mount(){
    const page = document.body.dataset.page || '';
    // nagłówek
    let header = document.querySelector('header.aw-header');
    if(!header){ header = document.createElement('header'); header.className = 'aw-header'; document.body.prepend(header); }
    header.innerHTML = headerHTML(page);
    initHeaderFit(header);
    if(document.body.dataset.heroHeader==='photo'){
      header.classList.add('is-on-photo');
      const onScroll = ()=>{ const lim = (document.querySelector('.aw-hero')?.offsetHeight||400) - header.offsetHeight; header.classList.toggle('is-scrolled', window.scrollY > lim - 8); };
      window.addEventListener('scroll', onScroll, { passive:true }); onScroll();
    }
    // stopka
    let footer = document.querySelector('footer.aw-footer');
    if(!footer){ footer = document.createElement('footer'); footer.className = 'aw-footer'; document.body.appendChild(footer); }
    footer.innerHTML = footerHTML();
    // dolny pasek + arkusz + modal newslettera
    const tab = document.createElement('nav'); tab.className='aw-tabbar'; tab.setAttribute('aria-label','Nawigacja dolna'); tab.innerHTML = tabbarHTML(page); document.body.appendChild(tab);
    const sbg = document.createElement('div'); sbg.className='aw-sheet-bg'; document.body.appendChild(sbg);
    const sheet = document.createElement('div'); sheet.className='aw-sheet'; sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-modal','true'); sheet.setAttribute('aria-label', t('menu')); sheet.innerHTML = sheetHTML(); document.body.appendChild(sheet);
    const nl = document.createElement('div'); nl.className='aw-modal-bg'; nl.id='nlModal'; nl.innerHTML = newsletterHTML(); document.body.appendChild(nl);
    initNewsletter(nl);

    // zachowania
    const langBox = header.querySelector('.aw-lang'), langBtn = langBox.querySelector('.aw-lang__btn');
    const closeLang = ()=>{ langBox.classList.remove('is-open'); langBtn.setAttribute('aria-expanded','false'); };
    langBtn.addEventListener('click', e=>{ e.stopPropagation(); const o=!langBox.classList.contains('is-open'); langBox.classList.toggle('is-open',o); langBtn.setAttribute('aria-expanded',String(o)); if(o) langBox.querySelector('[aria-selected="true"]').focus(); });
    langBox.querySelectorAll('.aw-lang__opt').forEach(o=>{
      o.addEventListener('click', ()=>{ setLang(o.dataset.code); closeLang(); langBtn.focus(); });
      o.addEventListener('keydown', e=>{ const all=[...langBox.querySelectorAll('.aw-lang__opt')], i=all.indexOf(o);
        if(e.key==='ArrowDown'){ e.preventDefault(); all[(i+1)%all.length].focus(); }
        if(e.key==='ArrowUp'){ e.preventDefault(); all[(i-1+all.length)%all.length].focus(); }
        if(e.key==='Escape'){ closeLang(); langBtn.focus(); } });
    });
    document.addEventListener('click', e=>{ if(!langBox.contains(e.target)) closeLang(); });
    sheet.querySelectorAll('.aw-sheet__langs button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.code)));
    const openSheet = ()=>{ lastFocus=document.activeElement; sbg.classList.add('is-open'); sheet.classList.add('is-open'); sheet.querySelector('[data-close-sheet]').focus(); };
    const closeSheet = ()=>{ sbg.classList.remove('is-open'); sheet.classList.remove('is-open'); lastFocus?.focus?.(); };
    document.addEventListener('click', e=>{
      if(e.target.closest('[data-open-menu]')) openSheet();
      if(e.target.closest('[data-close-sheet]') || e.target===sbg) closeSheet();
      if(e.target.closest('[data-open-newsletter]')){ closeSheet(); openModal(nl); }
      if(e.target.closest('[data-close-modal]')) closeModal(e.target.closest('.aw-modal-bg'));
      if(e.target.classList?.contains('aw-modal-bg')) closeModal(e.target);
      if(e.target.closest('[data-open-search]')){
        const s = document.querySelector('[data-aw-search] .aw-search__input');
        if(s){ s.scrollIntoView({ block:'center', behavior:'smooth' }); setTimeout(()=>s.focus(), 250); }
        else location.href = 'index.html#szukaj';
      }
      const ll = e.target.closest('[data-login-link]');
      if(ll && W.AufgussAuth && !W.AufgussAuth.isLoggedIn()){ e.preventDefault(); W.AufgussAuth.openLogin('login'); }
    });
    document.addEventListener('keydown', e=>{
      if(e.key==='Escape'){ document.querySelectorAll('.aw-modal-bg.is-open').forEach(closeModal); if(sheet.classList.contains('is-open')) closeSheet(); }
      trapFocus(e);
    });
    document.querySelectorAll('[data-aw-search]').forEach(initSearch);
    document.querySelectorAll('[data-admin-nav]').forEach(el=>{ const d = ()=>{ el.innerHTML = adminNav(el.dataset.adminNav); const c = el.querySelector('[aria-current]'), ul = el.querySelector('ul'); if(c) ul.scrollLeft = c.offsetLeft - ul.offsetLeft; }; d(); W.AWSub?.onChange(d); });
    applyI18n();
    if(location.hash==='#szukaj'){ setTimeout(()=>document.querySelector('[data-aw-search] .aw-search__input')?.focus(), 300); }
  }

  W.AW = {
    ICON, LANGS, t, setLang, applyI18n, esc, flag, flagSrc, flagOfCountry, countryLine, COUNTRY_FLAG, COUNTRY_CODE,
    todayISO, DEMO_TODAY, dateParts, dateLong, monthLabel, addDays, SCOPE, SCOPE_BY_KEY, TYPE, typeIcon, ROMAN,
    findObject, objectHref, venueIdFrom, venueMissing, coverOf, COVERS, masterHref, tournamentOf, eventHref, norm,
    datePlate, rankPlate, planRow, groupByMonth, personCard, orgCard, searchBar, initSearch, allPeople, adminNav, pendingVenues,
    openNewsletter: ()=>openModal(document.getElementById('nlModal')), openModal, closeModal,
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
