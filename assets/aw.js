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

  /* ── Tryb „Portal z grupami i komentarzami” (podgląd z przykładami) ──
     Zwykły portal pokazuje tylko to, co ma źródło. Wszystko, co wymyślone, zostaje w data/*.js, ale widać je dopiero w podglądzie.
     Włącza go adres ?preview=community albo przełącznik w auth.js, wyłącza ?preview=off albo przycisk na pasku. Wybór siedzi w localStorage aw_preview, osobno od konta.
       A.preview.on        podgląd włączony
       A.preview.samples   przykłady są w danych: w podglądzie oraz w koncie przykładowej osoby (<body data-samples="persona">)
       A.preview.clean(lista albo słownik, test, przedrostek)   wyjmuje z danych to, co wymyślone, jeśli przykłady są wyłączone; bez testu: wpisy z demo:true
                           przedrostek: ukryte klucze zapamiętuje jako np. 'bilety:55', żeby numer obiektu nie mieszał się z numerem wydarzenia
       A.preview.has(id albo nazwisko)   true: taki przykład istnieje, ale teraz jest ukryty;  A.preview.only(tekst, true): informacja z przyciskiem, który włącza podgląd (true: przycisk drugoplanowy)
       A.preview.enter(adres), exit(), href(adres)
     Nowe przykładowe dane: dopisz demo:true i sprzątnij je w dropExamples(). Wydarzenia i turnieje bez źródła rozpoznaje isDemo(). */
  const preview = (() => {
    const KEY = 'aw_preview', MODE = 'community', gone = new Set();
    const put = v => { try{ if(v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); return true; }catch(e){ return false; } };
    const persona = () => { if((W.AUFGUSS_SUPABASE||{}).demo===false) return ''; try{ const p = (JSON.parse(localStorage.getItem('aufguss_session')||'{}')||{}).persona; return p && p!=='guest' ? p : ''; }catch(e){ return ''; } };
    const inAccount = () => !!document.body && document.body.dataset.samples==='persona';
    let on = false; try{ on = localStorage.getItem(KEY)===MODE; }catch(e){}
    const u = new URL(location.href), ask = u.searchParams.get('preview');
    if(ask!==null){ on = ask===MODE; if(put(on ? MODE : '')){ u.searchParams.delete('preview'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } }   // bez zapisu parametr zostaje w adresie
    const samples = on || (inAccount() && !!persona());
    const drop = (x, k) => { gone.add(String(k)); [x && x.id, x && x.name].forEach(v => { if(v!=null && typeof v!=='object') gone.add(String(v)); }); };
    function clean(box, test=x => !!x && x.demo===true, pre=''){
      if(samples || !box) return box;
      if(Array.isArray(box)){ for(let i = box.length-1; i>=0; i--) if(test(box[i])){ drop(box[i], typeof box[i]==='string' ? box[i] : ''); box.splice(i, 1); } }
      else Object.keys(box).forEach(k => { if(test(box[k], k)){ pre ? gone.add(pre + k) : drop(box[k], k); delete box[k]; } });
      return box;
    }
    const href = to => { const x = new URL(to || location.href, location.href); x.searchParams.set('preview', MODE); return x.href; };
    const go = to => { const x = new URL(to || location.href, location.href); x.searchParams.delete('preview'); if(x.href===location.href) location.reload(); else { location.href = x.href; if(x.pathname===location.pathname && x.search===location.search) location.reload(); } };
    const enter = to => { try{ sessionStorage.setItem('aw_preview_top', '1'); }catch(e){} if(put(MODE)) go(to); else location.href = href(to); };   // po wejściu strona pokazuje się od góry (mount)
    const exit = to => { if(put('')) go(to); else { const x = new URL(to || location.href, location.href); x.searchParams.set('preview', 'off'); location.href = x.href; } };
    const only = (text, soft) => `<p>${text}</p><p style="margin-top:var(--s4)"><button type="button" class="aw-btn${soft ? ' aw-btn--secondary' : ''}" data-preview-on>Włącz podgląd z przykładami</button></p>`;
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('[data-preview-on],[data-preview-off]'); if(!a) return;
      e.preventDefault(); if(a.hasAttribute('data-preview-on')) enter(a.dataset.previewOn || ''); else exit(a.dataset.previewOff || '');
    });
    /* konto przykładowej osoby ma przykłady, prawdziwe konto i gość nie: po zmianie osoby dane wczytują się jeszcze raz */
    document.addEventListener('aufguss:session', e => {
      if(on || !inAccount()) return;
      const live = !!(e.detail||{}).live;
      if(live && persona()) try{ const x = JSON.parse(localStorage.getItem('aufguss_session')||'{}'); x.persona = 'guest'; localStorage.setItem('aufguss_session', JSON.stringify(x)); }catch(_){}
      if(!!persona()!==samples && !(live && persona())) location.reload();
    });
    return { on, samples, persona:!on && samples, clean, has:x => gone.has(String(x)), only, enter, exit, href };
  })();

  /* ── Ikony SVG (obrys 1.5 px, currentColor, siatka 24) ── */
  const P = (d, extra='') => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    search: P('<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/>'),
    chev: P('<path d="M6 9l6 6 6-6"/>'),
    prev: P('<path d="M15 5l-7 7 7 7"/>'),
    next: P('<path d="M9 5l7 7-7 7"/>'),
    ext: P('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    pause: P('<path d="M9 5v14M15 5v14"/>'),
    play: P('<path d="M7 4.5v15l12-7.5z"/>'),
    close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    bag: P('<path d="M5 8.5h14l-1.1 12H6.1z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    chat: P('<path d="M4 5h16v10.5H10L5.5 19.5V15.5H4z"/><path d="M8 9h8M8 12h5"/>'),
    menu: P('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    eye: P('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    calendar: P('<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'),
    map: P('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    locate: P('<circle cx="12" cy="12" r="6"/><path d="M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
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
      searchPh:'Obiekt, saunamistrz, turniej, miasto', searchPhShort:'Szukaj obiektu, saunamistrza…', all:'Wszystko', nearest:'Najbliższe obiekty', onMap:'Pokaż na mapie', scopeT:'Turnieje', scopeO:'Obiekty', scopeM:'Saunamistrzowie', scopeE:'Wydarzenia',
      heroSlogan:'Cały świat aufguss w jednym miejscu.', searchOpen:'Szukaj obiektu, saunamistrza, turnieju', searchClose:'Zamknij wyszukiwanie', searchScopes:'Zakres wyszukiwania', heroH1:'Znajdź seans aufguss, turniej albo saunamistrza.', heroLead:'Obiekty saunowe, kalendarz ceremonii i turniejów oraz profile saunamistrzów z całej Europy.',
      plan:'Wydarzenia saunowe', objectsEu:'Obiekty w Europie', promoted:'Promowane', worthSeeing:'Warto zobaczyć', fromBlog:'Z bloga i recenzji',
      intl:'Międzynarodowe', nat:'Krajowe', local:'W obiekcie', soon:'Wkrótce: CZ, IT', language:'Język',
      fPortal:'Portal', fAccount:'Konto i obiekty', login:'Zaloguj się', myAccount:'Moje konto', addObject:'Dodaj swój obiekt', claim:'Przejmij wizytówkę', fHelp:'O portalu i pomoc', fAbout:'O portalu', fContact:'Kontakt', fReport:'Zgłoś zdjęcie lub błąd', fTerms:'Regulamin', fPrivacy:'Prywatność',
      nlText:'Powiadomienia o turniejach, szkoleniach i wydarzeniach w obiektach, które wybierzesz.', nlBtn:'Wybierz, o czym chcesz wiedzieć',
      shopSoon:'Sklep: wkrótce', photos:'Zdjęcia obiektów: strony obiektów', skip:'Przejdź do treści', close:'Zamknij',
      cart:'Koszyk', navMain:'Główna nawigacja', navBottom:'Nawigacja dolna', homeLabel:'aufguss.world, strona główna', sample:'Przykład', sampleNote:'to wydarzenie na pokaz, a nie zapowiedź obiektu.', sampleHint:'Treść przykładowa: pokazuje, jak działa portal, nie jest informacją od obiektu ani organizatora' },
    en:{ groups:'Groups', shop:'Shop', today:'Today in the sauna', calendar:'Calendar', map:'Venue map', mapShort:'Map', tournaments:'Tournaments', community:'Community', blog:'Blog', more:'More', search:'Search', menu:'Menu',
      searchPh:'Venue, sauna master, tournament, city', searchPhShort:'Search venues, sauna masters…', all:'Everything', nearest:'Nearest venues', onMap:'Show on the map', scopeT:'Tournaments', scopeO:'Venues', scopeM:'Sauna masters', scopeE:'Events',
      heroSlogan:'The whole aufguss world in one place.', searchOpen:'Search venues, sauna masters, tournaments', searchClose:'Close search', searchScopes:'Search scope', heroH1:'Find an aufguss session, a tournament or a sauna master.', heroLead:'Sauna venues, a calendar of ceremonies and tournaments, and sauna master profiles from all over Europe.',
      plan:'Sauna events', objectsEu:'Venues in Europe', promoted:'Promoted', worthSeeing:'Worth a look', fromBlog:'From the blog and reviews',
      intl:'International', nat:'National', local:'At the venue', soon:'Coming soon: CZ, IT', language:'Language',
      fPortal:'Portal', fAccount:'Account and venues', login:'Sign in', myAccount:'My account', addObject:'Add your venue', claim:'Claim a listing', fHelp:'About and help', fAbout:'About the portal', fContact:'Contact', fReport:'Report a photo or an error', fTerms:'Terms', fPrivacy:'Privacy',
      nlText:'Notifications about tournaments, trainings and events at the venues you choose.', nlBtn:'Choose what you want to hear about',
      shopSoon:'Shop: coming soon', photos:'Venue photos: venue websites', skip:'Skip to content', close:'Close',
      cart:'Basket', navMain:'Main navigation', navBottom:'Bottom navigation', homeLabel:'aufguss.world, home page', sample:'Sample', sampleNote:'marks a demo event, not an announcement from the venue.', sampleHint:'Sample content: it shows how the portal works and does not come from the venue or organiser', langNote:'The menu is in English. Descriptions are in Polish for now.' },
    de:{ groups:'Gruppen', shop:'Shop', today:'Heute in der Sauna', calendar:'Kalender', map:'Saunakarte', mapShort:'Karte', tournaments:'Turniere', community:'Community', blog:'Blog', more:'Mehr', search:'Suchen', menu:'Menü',
      searchPh:'Anlage, Saunameister, Turnier, Stadt', searchPhShort:'Anlage, Saunameister suchen…', all:'Alles', nearest:'Nächste Anlagen', onMap:'Auf der Karte zeigen', scopeT:'Turniere', scopeO:'Anlagen', scopeM:'Saunameister', scopeE:'Veranstaltungen',
      heroSlogan:'Die ganze Aufguss-Welt an einem Ort.', searchOpen:'Anlagen, Saunameister, Turniere suchen', searchClose:'Suche schließen', searchScopes:'Suchbereich', heroH1:'Finde Aufgüsse, Turniere und Saunameister.', heroLead:'Saunaanlagen, ein Kalender der Zeremonien und Turniere sowie Profile von Saunameistern aus ganz Europa.',
      plan:'Sauna-Events', objectsEu:'Anlagen in Europa', promoted:'Gesponsert', worthSeeing:'Sehenswert', fromBlog:'Aus Blog und Rezensionen',
      intl:'International', nat:'National', local:'In der Anlage', soon:'Bald: CZ, IT', language:'Sprache',
      fPortal:'Portal', fAccount:'Konto und Anlagen', login:'Anmelden', myAccount:'Mein Konto', addObject:'Eigene Anlage eintragen', claim:'Eintrag übernehmen', fHelp:'Über uns und Hilfe', fAbout:'Über das Portal', fContact:'Kontakt', fReport:'Foto oder Fehler melden', fTerms:'Nutzungsbedingungen', fPrivacy:'Datenschutz',
      nlText:'Benachrichtigungen über Turniere, Schulungen und Veranstaltungen in den Anlagen deiner Wahl.', nlBtn:'Wähle deine Themen',
      shopSoon:'Shop: bald', photos:'Fotos der Anlagen: Websites der Anlagen', skip:'Zum Inhalt', close:'Schließen',
      cart:'Warenkorb', navMain:'Hauptnavigation', navBottom:'Untere Navigation', homeLabel:'aufguss.world, Startseite', sample:'Beispiel', sampleNote:'steht bei erfundenen Veranstaltungen, die nur das Portal vorführen.', sampleHint:'Beispielinhalt: Er zeigt, wie das Portal funktioniert, und stammt nicht von der Anlage oder vom Veranstalter', langNote:'Das Menü ist auf Deutsch. Die Beschreibungen sind vorerst auf Polnisch.' },
    nl:{ groups:'Groepen', shop:'Winkel', today:'Vandaag in de sauna', calendar:'Kalender', map:'Saunakaart', mapShort:'Kaart', tournaments:'Toernooien', community:'Community', blog:'Blog', more:'Meer', search:'Zoeken', menu:'Menu',
      searchPh:'Sauna, saunameester, toernooi, stad', searchPhShort:'Zoek sauna, saunameester…', all:'Alles', nearest:'Dichtstbijzijnde sauna’s', onMap:'Toon op de kaart', scopeT:'Toernooien', scopeO:'Sauna’s', scopeM:'Saunameesters', scopeE:'Evenementen',
      heroSlogan:'De hele aufgusswereld op één plek.', searchOpen:'Zoek sauna’s, saunameesters, toernooien', searchClose:'Zoeken sluiten', searchScopes:'Zoekbereik', heroH1:'Vind een opgietsessie, een toernooi of een saunameester.', heroLead:'Sauna’s, een kalender van ceremonies en toernooien en profielen van saunameesters uit heel Europa.',
      plan:'Sauna-evenementen', objectsEu:'Sauna’s in Europa', promoted:'Gepromoot', worthSeeing:'De moeite waard', fromBlog:'Uit blog en recensies',
      intl:'Internationaal', nat:'Nationaal', local:'In de sauna', soon:'Binnenkort: CZ, IT', language:'Taal',
      fPortal:'Portaal', fAccount:'Account en sauna’s', login:'Inloggen', myAccount:'Mijn account', addObject:'Je sauna toevoegen', claim:'Vermelding claimen', fHelp:'Over ons en hulp', fAbout:'Over het portaal', fContact:'Contact', fReport:'Foto of fout melden', fTerms:'Voorwaarden', fPrivacy:'Privacy',
      nlText:'Meldingen over toernooien, trainingen en evenementen in de sauna’s die je kiest.', nlBtn:'Kies waarover je wilt horen',
      shopSoon:'Winkel: binnenkort', photos:'Foto’s: websites van de sauna’s', skip:'Naar inhoud', close:'Sluiten',
      cart:'Winkelwagen', navMain:'Hoofdnavigatie', navBottom:'Navigatie onderaan', homeLabel:'aufguss.world, startpagina', sample:'Voorbeeld', sampleNote:'staat bij verzonnen evenementen die alleen laten zien hoe het portaal werkt.', sampleHint:'Voorbeeldinhoud: laat zien hoe het portaal werkt en komt niet van de sauna of de organisator', langNote:'Het menu is in het Nederlands. De beschrijvingen zijn voorlopig in het Pools.' },
  };
  /* napisy podglądu „Portal z grupami i komentarzami” */
  Object.entries({
    pl:{ pvLink:'Zobacz portal z grupami i komentarzami', pvWhat:'Co zobaczyć w podglądzie', pvBar:'Oglądasz podgląd z przykładowymi grupami i komentarzami.', pvBar2:'Przykładowe są też wpisy i sprzedaż biletów.', pvShort:'Podgląd: grupy, komentarze, wpisy i bilety są przykładowe', pvExit:'Wyjdź z podglądu', pvExitS:'Wyjdź' },
    en:{ pvLink:'See the portal with groups and comments', pvWhat:'What to see in the preview', pvBar:'You are viewing a preview with sample groups and comments.', pvBar2:'Posts and ticket sales are samples too.', pvShort:'Preview: groups, comments, posts and tickets are samples', pvExit:'Leave the preview', pvExitS:'Leave' },
    de:{ pvLink:'Portal mit Gruppen und Kommentaren ansehen', pvWhat:'Was es in der Vorschau gibt', pvBar:'Das ist eine Vorschau mit Beispielgruppen und Beispielkommentaren.', pvBar2:'Auch Beiträge und Ticketverkauf sind Beispiele.', pvShort:'Vorschau: Gruppen und Kommentare sind Beispiele', pvExit:'Vorschau verlassen', pvExitS:'Verlassen' },
    nl:{ pvLink:'Bekijk het portaal met groepen en reacties', pvWhat:'Wat is er te zien in de preview', pvBar:'Dit is een preview met voorbeeldgroepen en voorbeeldreacties.', pvBar2:'Ook berichten en ticketverkoop zijn voorbeelden.', pvShort:'Preview: groepen, reacties en tickets zijn voorbeelden', pvExit:'Preview verlaten', pvExitS:'Verlaten' },
  }).forEach(([l, x]) => Object.assign(T[l], x));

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
    root.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); if(el.closest('main')) lang==='pl' ? el.removeAttribute('lang') : el.lang = lang; });
    document.querySelectorAll('main').forEach(m=>{ lang==='pl' ? m.removeAttribute('lang') : m.lang = 'pl'; });   // treść zostaje po polsku, czytnik ekranu ma to wiedzieć
    root.querySelectorAll('[data-i18n-ph]').forEach(el=>{ el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-label]').forEach(el=>{ el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    const L = LANGS.find(l=>l.code===lang);
    document.querySelectorAll('.aw-lang__btn .code').forEach(el=> el.textContent = L.label);
    document.querySelectorAll('.aw-lang__btn img').forEach(el=>{ el.src = flagSrc(L.flag); el.alt=''; });
    document.querySelectorAll('.aw-lang__opt').forEach(o=> o.setAttribute('aria-selected', String(o.dataset.code===lang)));
    document.querySelectorAll('.aw-sheet__langs button').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.code===lang)));
    document.querySelectorAll('.aw-footer__lang').forEach(el=> el.textContent = L.name);
    langNote();
    document.dispatchEvent(new CustomEvent('aw:lang', { detail:{ lang } }));
  }

  /* Menu jest przetłumaczone, treść jeszcze nie: po wyborze EN, DE albo NL mówimy o tym w tym języku, spokojnym paskiem pod nagłówkiem
     (na stronie głównej pod zdjęciem). Zamknięty nie wraca w tej samej sesji. */
  const NOTE_OFF = 'aw-langnote-off';
  function langNote(){
    let off = false; try{ off = sessionStorage.getItem(NOTE_OFF)==='1'; }catch(e){}
    let box = document.querySelector('.aw-langnote'); const txt = off || lang==='pl' ? '' : t('langNote');
    if(!txt){ box?.remove(); return; }
    if(!box){
      const main = document.querySelector('main'); if(!main) return;
      box = document.createElement('div'); box.className = 'aw-langnote'; box.setAttribute('role','status');
      const hero = main.querySelector('.aw-hero'); hero ? hero.after(box) : main.before(box);
    }
    box.lang = lang;
    box.innerHTML = `<div class="aw-wrap aw-langnote__in">${ICON.globe}<p>${esc(txt)}</p><button type="button" class="aw-langnote__x">${ICON.close}<span class="aw-sr">${esc(t('close'))}</span></button></div>`;
    box.querySelector('button').addEventListener('click', ()=>{ try{ sessionStorage.setItem(NOTE_OFF, '1'); }catch(e){} box.remove(); document.querySelector('.aw-lang__btn')?.focus(); });
  }

  /* ── Pomocniki danych ── */
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* Adres z cudzych danych (konto, grupa, wydarzenie, baza): strona http(s), strona portalu, mailto albo tel. „javascript:”, „data:” i „//obcy.adres” znikają.
     AW.safeUrl(adres) dla odnośnika, AW.safePic(adres) dla zdjęcia (także wczytanego z pliku), AW.tidy(dane) czyści tak wszystkie pola adresów w środku; tekstu nie rusza,
     bo tekst zabezpiecza esc() przy wstawianiu. */
  const NOT_URL = /[\u0000-\u001f\\]|^\s*\/\/|^(?!\s*(?:https?:\/\/|mailto:|tel:))\s*[a-z][a-z0-9+.-]*:/i, FILE_PIC = /^(data:image\/(png|jpe?g|webp|gif);base64,|blob:)/i;
  const safeUrl = u => typeof u==='string' && !NOT_URL.test(u) ? u : '', safePic = u => typeof u==='string' && FILE_PIC.test(u) ? u : safeUrl(u);
  const LINK_KEY = /^(url|href|link|www|fb|ig|page|site|website)$/, PIC_KEY = /^(src|srcS|photo|logo|thumb|cover|avatar)$/;
  const tidy = (v, k) => Array.isArray(v) ? v.map(x => tidy(x, k)) : v && typeof v==='object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, tidy(b, a)])) : typeof v!=='string' ? v : LINK_KEY.test(k) ? safeUrl(v) : PIC_KEY.test(k) ? safePic(v) : v;
  // kod flagi trafia do adresu obrazka, a bywa z importu cudzej strony: przechodzą tylko dwie litery, reszta = bez flagi
  const flagCode = code => /^[a-z]{2}$/i.test(code||'') ? String(code).toLowerCase() : '';
  const FLAGS = ((document.currentScript || {}).src || '../assets/aw.js').replace(/aw\.js(\?.*)?$/, 'flags/');   // flagi z własnego serwera
  const flagSrc = (code, size = '20x15') => { const c = flagCode(code); return c ? `${FLAGS}${size}/${c}.png` : ''; };
  const flag = (code, label='') => { const c = flagCode(code); return c ? `<img class="aw-flag" src="${flagSrc(c)}" srcset="${flagSrc(c, '40x30')} 2x" width="20" height="15" alt="${esc(label)}" loading="lazy">` : ''; };
  const COUNTRY_FLAG = { Polska:'pl', Niemcy:'de', Holandia:'nl', Belgia:'be', Czechy:'cz', 'Słowacja':'sk', Austria:'at', Szwajcaria:'ch', 'Włochy':'it', Szwecja:'se', Norwegia:'no', Dania:'dk', Finlandia:'fi', 'Węgry':'hu', Rumunia:'ro', Francja:'fr', 'Słowenia':'si', Litwa:'lt', 'Łotwa':'lv', Estonia:'ee', 'Wielka Brytania':'gb' };
  const COUNTRY_CODE = Object.fromEntries(Object.entries(COUNTRY_FLAG).map(([k,v])=>[k,v.toUpperCase()]));
  const flagOfCountry = name => COUNTRY_FLAG[name] || '';
  const countryLine = (name, code) => `${flag(code||flagOfCountry(name), '')}<span>${esc(name)}</span>`;
  const plural = (n, one, few, many) => n===1 ? one : n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14) ? few : many;   // 1 obiekt, 2 obiekty, 5 obiektów

  /* Nazwa obiektu zapisana w danych samymi wielkimi literami („SATAMA SAUNA RESORT & SPA”) dostaje zwykły zapis raz, tutaj, dla całego portalu:
     podpowiedzi wyszukiwarki, mapa, panel obiektu, skaner i bilet pokazują potem to samo co karta. */
  const nice = n => (n && n.length>6 && n===n.toUpperCase() && /[A-Z]/.test(n)) ? n.toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (m,a,b)=>a+b.toUpperCase()) : (n||'');
  OBJECTS.forEach(o=>{ o.name = nice(o.name); });

  /* „Dziś” to zawsze prawdziwy dzień według czasu lokalnego (nie UTC), ten sam w kalendarzu, na kartach i na koncie. */
  const DEMO_TODAY = '2026-03-13';   // dzień odniesienia przykładowych dat w plikach data/*.js, nigdy „dzisiaj” portalu
  const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const todayISO = () => isoLocal(new Date());
  /* Czas na miejscu, w obiekcie: „Teraz trwa”, „Za 40 min” i ceremonie, które już minęły, liczymy według zegara obiektu, a nie gościa.
     Lista krajów poza czasem środkowoeuropejskim jest taka sama jak w aw-ics.js (COUNTRY_ZONES). AW.clockIn(kraj) → { day, mins } */
  const COUNTRY_TZ = { gb:'Europe/London', ie:'Europe/Dublin', pt:'Europe/Lisbon', is:'Atlantic/Reykjavik', lt:'Europe/Vilnius', lv:'Europe/Riga', ee:'Europe/Tallinn', fi:'Europe/Helsinki', ro:'Europe/Bucharest', bg:'Europe/Sofia', gr:'Europe/Athens', ua:'Europe/Kiev', tr:'Europe/Istanbul' };
  const zoneOf = country => COUNTRY_TZ[flagOfCountry(country)] || 'Europe/Warsaw', FMT = new Map(), CLOCK = new Map();
  function clockIn(country){
    const now = new Date(), z = zoneOf(country), at = Math.floor(now/6e4), c = CLOCK.get(z); if(c && c.at===at) return c;   // plan pyta o to setki razy, a wynik zmienia się raz na minutę
    let r; try{ if(!FMT.has(z)) FMT.set(z, new Intl.DateTimeFormat('en-GB', { timeZone:z, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' }));
      const p = {}; FMT.get(z).formatToParts(now).forEach(x=>{ p[x.type] = x.value; }); r = { at, day:`${p.year}-${p.month}-${p.day}`, mins:+p.hour%24*60 + +p.minute };
    }catch(e){ r = { at, day:isoLocal(now), mins:now.getHours()*60 + now.getMinutes() }; }   // przeglądarka bez stref czasowych
    CLOCK.set(z, r); return r;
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
    return { n:`${a.d} ${MON_SHORT[a.m]}`, m:`– ${b.d} ${MON_SHORT[b.m]}` };   // „17 kwi – 9 maj”: samo „17–9” wyglądało jak pomyłka
  }
  function dateLong(start, end){
    const a = parse(start), b = end ? parse(end) : a;
    if(start === (end||start)) return `${a.d} ${MON_GEN[a.m]} ${a.y}`;
    if(a.m === b.m) return `${a.d}–${b.d} ${MON_GEN[a.m]} ${a.y}`;
    return `${a.d} ${MON_GEN[a.m]} – ${b.d} ${MON_GEN[b.m]} ${b.y}`;
  }
  const monthLabel = iso => { const a = parse(iso); return `${MON_FULL[a.m]} ${a.y}`; };
  const addDays = (iso, n) => { const d = new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); };
  /* AW.isPast(e): czy wydarzenie już się skończyło. Noc z końcem po północy (endTime wcześniej niż time) trwa do tej godziny następnego dnia. */
  const isPast = e => { const end = e.end || e.start, t = todayISO(); return end < t && !(e.time && e.endTime && e.endTime < e.time && end===addDays(t, -1) && new Date().toTimeString().slice(0, 5) < e.endTime); };

  /* ── Daty przykładowe: jeden mechanizm dla całego portalu ──
     Przykładowe wydarzenia, turnieje i wpisy w grupach mają w plikach daty wokół piątku 13.03.2026. Tutaj, i tylko tutaj, przesuwamy je
     o pełne tygodnie, tak żeby ten piątek wypadał w bieżącym tygodniu: dni tygodnia się nie zmieniają, a kalendarz nigdy nie jest pusty.
     Wydarzenie, które wypadłoby 24–26.12, 31.12 albo 1.01, idzie o kolejny tydzień dalej.
     Nie ruszamy prawdziwych dat: real:true, wpisów ze źródłem (source, src), wydarzeń dodanych przez użytkowników (local) i ich kalendarzy (imported).
       demoDate(iso)          data przykładowa → data na dziś              demoRange(od, do)  to samo dla kilku dni, zwraca { start, end }
       demoPast(iso)          dla rzeczy, które już się stały (wpisy, zdjęcia): nigdy nie wypada w przyszłości; przyjmuje też 'RRRR-MM-DDTGG:MM'
       demoText(tekst)        znaczniki {{2026-03-14}} i {{2026-03-14/2026-03-15}} → „2 stycznia”, „2–3 stycznia”
       isDemo(x)              czy to treść przykładowa (podpis „Przykład”: demoTag, zdanie z podpisem: demoNote) */
  const dayNo = iso => Math.round(Date.parse(iso+'T00:00:00Z') / 864e5);
  const weekday = iso => (dayNo(iso) + 3) % 7;                  // 0 = poniedziałek (1.01.1970 to czwartek)
  const mondayNo = iso => dayNo(iso) - weekday(iso);
  const demoShift = () => mondayNo(todayISO()) - mondayNo(DEMO_TODAY);   // pełne tygodnie, w dniach
  const FEAST = /-(12-(24|25|26|31)|01-01)$/;
  function demoRange(start, end){
    const len = end ? Math.max(0, dayNo(end) - dayNo(start)) : 0; let n = demoShift();
    const feast = () => { for(let i=0; i<=len; i++) if(FEAST.test(addDays(start, n+i))) return true; return false; };
    while(feast()) n += 7;
    return { start:addDays(start, n), end:end ? addDays(end, n) : end };
  }
  const demoDate = iso => demoRange(iso).start;
  function demoPast(iso){
    const n = demoShift(), late = addDays(DEMO_TODAY, n) >= todayISO();   // piątek tego tygodnia dopiero będzie: liczymy od poprzedniego
    return addDays(iso.slice(0,10), late ? n-7 : n) + iso.slice(10);
  }
  function dateShort(start, end){                                 // bez roku, do zdań
    const a = parse(start), b = end ? parse(end) : a;
    if(start === (end||start)) return `${a.d} ${MON_GEN[a.m]}`;
    return a.m === b.m ? `${a.d}–${b.d} ${MON_GEN[a.m]}` : `${a.d} ${MON_GEN[a.m]} – ${b.d} ${MON_GEN[b.m]}`;
  }
  const demoText = s => String(s).replace(/\{\{(\d{4}-\d\d-\d\d)(?:\/(\d{4}-\d\d-\d\d))?\}\}/g, (_, a, b) => { const r = demoRange(a, b); return dateShort(r.start, r.end); });
  function isDemo(x){
    if(!x || x.real || x.source || x.src || x.local || x.imported) return false;
    const tr = x.tournament && TOURS.find(t=>t.id===x.tournament);
    return !(tr && tr.real);
  }
  const langAttr = () => lang==='pl' ? '' : ` lang="${lang}"`;    // treść strony jest po polsku, przetłumaczony kawałek mówi czytnikowi ekranu, w jakim jest języku
  // demoTag(true): podpis zawsze po polsku, do zdań, których reszta jest po polsku. demoNote(): całe zdanie z podpisem w języku menu
  const demoTag = plain => plain ? `<span class="aw-demo" title="${esc(T.pl.sampleHint)}">${T.pl.sample}</span>`
    : `<span class="aw-demo" data-i18n="sample"${langAttr()} title="${esc(t('sampleHint'))}">${esc(t('sample'))}</span>`;
  /* Blog, na którym nie ma jeszcze tekstów autorów: kto będzie mógł pisać (strona główna i blog.html) */
  const blogSoon = (h='h3') => `<div class="aw-soon"><${h} class="aw-title">Pierwsze recenzje i relacje dopiero się pojawią</${h}>
    <p>Pisać będą mogli:</p>
    <ul><li><b>Blogerzy</b> Recenzje saun, w których byli</li><li><b>Obiekty</b> Nowości i zapowiedzi wydarzeń</li><li><b>Organizatorzy turniejów</b> Terminy, zasady i wyniki</li></ul>
    <p>Chcesz pisać? <a class="aw-link" href="account.html">Poproś o rolę blogera na swoim koncie</a>.</p></div>`;
  const demoNote = () => `${demoTag()} <span data-i18n="sampleNote"${langAttr()}>${esc(t('sampleNote'))}</span>`;

  /* Podmiana dat w danych przy starcie strony. Daty z pliku pamiętamy, więc można ją powtórzyć (dane dociągnięte później, zmiana dnia o północy). */
  const demoOrig = new WeakMap();
  function shiftDates(x, a, b){
    if(!x || !x[a]) return;
    if(!demoOrig.has(x)) demoOrig.set(x, { a:x[a], b:x[b] });
    const o = demoOrig.get(x), r = demoRange(o.a, o.b); x[a] = r.start; if(o.b) x[b] = r.end;
    (x.days||[]).forEach(d=>{ if(!demoOrig.has(d)) demoOrig.set(d, { a:d.date }); d.date = addDays(demoOrig.get(d).a, dayNo(r.start)-dayNo(o.a)); });   // dni turnieju razem z terminem
  }
  function shiftPosts(x){                                         // grupy: daty wpisów i znaczniki w tekstach
    Object.keys(x).forEach(k=>{
      const v = x[k];
      if(typeof v === 'string'){ if(/^(at|created|lastActive)$/.test(k) && /^\d{4}-\d\d-\d\d/.test(v)) x[k] = demoPast(v); else if(v.includes('{{')) x[k] = demoText(v); }
      else if(v && typeof v === 'object') shiftPosts(v);
    });
  }
  /* Zwykły portal: wyjmujemy z danych wszystko, co wymyślone, zanim cokolwiek je przeczyta (listy zostają te same, więc widzą to wszystkie moduły i strony). */
  function dropExamples(){
    const c = preview.clean;
    c(EVENTS, e => !!e.sample || isDemo(e)); c(TOURS, isDemo);   // sample: wydarzenie zapisane z przykładowego posta (integrations.html)
    Object.values(PEOPLE).forEach(l => c(l));
    [POSTS, W.AUFGUSS_POST_AUTHORS].forEach(d => c(d, x => !!x.demo)); c(W.AUFGUSS_PROFILES);   // na blogu demo to zdanie, które mówi, co jest wymyślone
    c(W.AUFGUSS_GROUPS, g => !!g.sample || isDemo(g)); c(W.AUFGUSS_GROUPS_DEMO_MEMBER, () => true);
    if(!preview.samples) Object.values(W.AUFGUSS_DAYPLANS||{}).forEach(p => { if(!p) return;
      if(p.dutyDemo){ delete p.duty; delete p.dutyDefault; delete p.dutyDemo; }
      if(p.special) p.special = p.special.filter(x => !x.demo); });
    if(!preview.samples) EVENTS.forEach(e => { if((e.masters||[]).some(m => m && preview.has(m.name))) e.masters = e.masters.filter(m => !m || !preview.has(m.name)); });   // osoba wymyślona wpisana na koncie pokazowym (import kalendarza, formularz) nie wychodzi na zwykłe strony
    if(preview.persona) EVENTS.forEach(e => { if(e.demoFor) e.masters = e.masters.map(m => ({ ...m, name:e.demoFor })); });   // konto przykładowej osoby: jej własne przykładowe szkolenia
  }
  dropExamples();
  function applyDemoDates(){
    EVENTS.forEach(e=>{ if(isDemo(e)) shiftDates(e, 'start', 'end'); });
    TOURS.forEach(tr=>{ if(!isDemo(tr)) return;
      (tr.stages||[]).forEach(st=>(st.entries||[]).forEach(en=>{ if(isDemo(en)) shiftDates(en, 'date', 'dateEnd'); })); });
    (W.AUFGUSS_GROUPS||[]).forEach(g=>{ if(!isDemo(g) || demoOrig.has(g)) return; demoOrig.set(g, {}); shiftPosts(g); });
    Object.values(W.AUFGUSS_DAYPLANS||{}).forEach(p=>(p && p.special || []).forEach(s=>{ if(s.demo) shiftDates(s, 'date'); }));
  }
  applyDemoDates();
  if(W.AWMyCal) W.AWMyCal.applyLeads();   // wydarzenia z podłączonych kalendarzy doszły przed chwilą: „Prowadzę” z „Mojego kalendarza” dotyczy też ich

  /* Informacje z datą ważności na kartach obiektów („w Wigilię zamknięte”, ceny do 31 stycznia, zapowiedzi remontów). Terminy dokleja budowa danych
     (data/expiry-lib.js) w polu exp karty, planu albo cech: { ścieżka: [skrót, [od, tekst]…] }. Tu, zanim cokolwiek przeczyta dane, wstawiamy teksty na dziś,
     więc każda strona i każdy moduł widzi to samo. Dzień liczymy według czasu obiektu. null = znika cała pozycja; pusty dział znika sam razem z nagłówkiem
     i pozycją w menu. Gdy tekst jest inny niż przy budowie (zmienił go obiekt w swoim panelu), nie ruszamy go. Funkcję można powtórzyć po dociągnięciu danych. */
  const expOrig = new WeakMap(), expCopy = v => JSON.parse(JSON.stringify(v));
  const expKey = v => { const s = JSON.stringify(v); let h = 0; for(let i = 0; i < s.length; i++) h = (h*31 + s.charCodeAt(i)) | 0; return h; };   // ten sam wzór co key w data/expiry-lib.js
  function applyExpiry(){
    const byId = new Map((W.AUFGUSS_OBJECTS||[]).map(o => [String(o.id), o]));
    [W.AUFGUSS_VENUE_CONTENT, W.AUFGUSS_DAYPLANS_VENUES, W.AUFGUSS_VENUE_FEATURES].forEach(D => Object.entries(D||{}).forEach(([id, x]) => { if(x && x.exp) expire(x, byId.get(id)); }));
  }
  function expire(x, obj){
    const day = clockIn(obj && obj.country).day, was = expOrig.get(x), root = { rec:x, obj:obj||{} };
    if(was) Object.entries(was).forEach(([k, o]) => { root[o.at][k] = expCopy(o.v); });   // powtórka: zaczynamy od tekstów wyjściowych
    const steps = Object.entries(x.exp).map(([p, [key, ...list]]) => {
      const s = p.split('.'), at = s[0]==='object' ? (s.shift(), 'obj') : 'rec', last = s[s.length-1], box = s.slice(0, -1).reduce((v, k) => v==null ? v : v[k], root[at]);
      return { s, at, last, box, now:list.filter(l => l[0] <= day).pop(), same:box!=null && box[last]!==undefined && expKey(box[last])===key };
    }).filter(e => e.now && e.same);
    if(!steps.length) return;
    if(!was) expOrig.set(x, Object.fromEntries(steps.map(e => [e.s[0], { at:e.at, v:expCopy(root[e.at][e.s[0]]) }])));
    steps.forEach(e => { e.box[e.last] = e.now[1]===null ? undefined : e.now[1]; });
    steps.filter(e => e.now[1]===null).forEach(e => {                       // pozycje, z których nic nie zostało, wyjmujemy na końcu, żeby numery się nie przesunęły
      if(!Array.isArray(e.box)){ delete e.box[e.last]; return; }
      e.box.splice(0, e.box.length, ...e.box.filter(v => v!==undefined));
      if(!e.box.length) e.s[0]==='base' ? delete x.base[e.s[1]] : delete x[e.s[0]];   // pusta lista: dnia nie ma w planie, a działu na karcie
    });
  }
  // karta, plan albo cechy z tekstami sprzed terminów: tłumaczenia szukają całych polskich tekstów pól
  const withExpired = x => { const was = x && expOrig.get(x); return was ? { ...x, ...Object.fromEntries(Object.entries(was).filter(([, v]) => v.at==='rec').map(([k, v]) => [k, v.v])) } : x; };
  applyExpiry();

  /* Zmiana dnia przy otwartej stronie: zdarzenie 'aw:day'. Strona z <body data-day-reload> odświeża się wtedy sama, ale dopiero gdy gość
     niczego nie wpisuje i nie ma otwartego okna. */
  let dayNow = todayISO(), dayTimer = 0;
  function watchDay(){
    clearTimeout(dayTimer);
    const d = todayISO();
    if(d !== dayNow){ dayNow = d; document.dispatchEvent(new CustomEvent('aw:day', { detail:{ today:d } })); if(document.body.hasAttribute('data-day-reload')) freshDay(); }
    const n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate()+1, 0, 0, 2);   // następna północ także przy zmianie czasu
    dayTimer = setTimeout(watchDay, Math.max(1000, next - n));
  }
  function freshDay(){
    const f = document.activeElement, typing = f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName);
    if(typing || document.querySelector('.aw-modal-bg.is-open,.aw-sheet.is-open,.aw-search.is-sheet')) setTimeout(freshDay, 15000); else location.reload();
  }
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) watchDay(); });
  W.addEventListener('pageshow', watchDay);

  // label(): w języku menu, gdy stoi sama; pl: do polskich zdań, żeby nie mieszać języków („W obiekcie, 2 stycznia 2027”)
  const SCOPE = {
    miedzynarodowe:{ key:'intl', cls:'aw-plate--intl', label:()=>t('intl'), pl:T.pl.intl },
    krajowe:{ key:'nat', cls:'aw-plate--nat', label:()=>t('nat'), pl:T.pl.nat },
    lokalne:{ key:'local', cls:'aw-plate--local', label:()=>t('local'), pl:T.pl.local },
  };
  const SCOPE_BY_KEY = { intl:'miedzynarodowe', nat:'krajowe', local:'lokalne' };
  const TYPE = {
    turniej:{ label:'Turniej' }, ceremonia:{ label:'Ceremonia' }, 'noc-aufguss':{ label:'Noc aufguss' }, szkolenie:{ label:'Szkolenie' },
  };
  const typeIcon = type => ICON[type] || ICON.calendar;
  const ROMAN = ['','I','II','III','IV','V','VI','VII','VIII','IX','X'];

  /* ── Linki: obiekt, saunamistrz, turniej ── */
  const norm = s => String(s||'').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[øœ]/g,'o').replace(/æ/g,'ae').replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const objIndex = [...OBJECTS.map(o=>({ o, n:norm(o.name) })), ...OBJECTS.flatMap(o=>(o.was||[]).map(x=>({ o, n:norm(x) })))];   // was: dawne nazwy obiektu zmienionego w bazie (aw-live.js), zawsze po obecnych
  function findObject(name){
    const n = norm(name); if(!n) return null;
    let hit = objIndex.find(x=>x.n===n) || objIndex.find(x=>x.n.startsWith(n)) || objIndex.find(x=>n.startsWith(x.n));
    if(!hit){ const first = n.split(' ').slice(0,2).join(' '); if(first.length>=5) hit = objIndex.find(x=>x.n.startsWith(first)); }
    return hit ? hit.o : null;
  }
  /* obiekty pasujące do wpisanego tekstu: nazwa, dawna nazwa albo miejscowość, bez polskich znaków; najpierw te, które tak się zaczynają */
  function findVenues(q, n=6){
    const w = norm(q).split(' ').filter(Boolean); if(!w.length) return [];
    return OBJECTS.filter(o=>o.id).map(o=>({ o, n:norm(o.name), t:norm([o.name, o.city||'', ...(o.was||[])].join(' ')) })).filter(x=>w.every(p=>x.t.includes(p))).sort((a, b)=>(b.n.startsWith(w[0])-a.n.startsWith(w[0])) || a.n.localeCompare(b.n, 'pl')).slice(0, n).map(x=>x.o);
  }
  function objectHref(name, id){
    if(id) return `object.html?id=${encodeURIComponent(id)}`;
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
  // pokazywana pisownia nazwiska (displayName z data/people-data.js); klucz osoby w danych i adresach zostaje bez zmian
  const shownName = name => ((W.AUFGUSS_PROFILES||{})[name]||{}).displayName || name;
  /* Kto pracuje w obiekcie: osoby, które mają go w swoich danych (pole venues) z is_home (na co dzień), staff (w zespole) albo resident (rezydencja).
     Czyta profile, strony sędziów i listy osób. Zwraca [{ name, how:'home'|'staff'|'resident' }], najpierw osoby pracujące na co dzień */
  function staffOf(id){
    const L = new Map(), add = (name, V) => (V||[]).forEach(v => { const how = v.id===id && (v.is_home ? 'home' : v.staff ? 'staff' : v.resident ? 'resident' : ''); if(how && !L.has(name)) L.set(name, how); }), PP = W.AUFGUSS_PEOPLE || {};
    if(id==null) return [];
    [W.AUFGUSS_PROFILES, W.AUFGUSS_JUDGES].forEach(S => Object.entries(S||{}).forEach(([n, x]) => add(n, x.venues)));
    ['saunamistrzowie','sedziowie','szkoleniowcy'].forEach(k => (PP[k]||[]).forEach(p => { if(!p.demo) add(p.name, p.venues); }));
    const K = ['home','staff','resident']; return [...L].map(([name, how]) => ({ name, how })).sort((a, b) => K.indexOf(a.how)-K.indexOf(b.how) || a.name.localeCompare(b.name, 'pl'));
  }
  /* Osoba z people-data.js po nazwisku zapisanym dowolnie: bez polskich znaków (Michal/Michał), innymi literami albo w pisowni z pola aka.
     Dzięki temu każdy zapis prowadzi do tego samego profilu. Bez trafienia: null */
  let PKEY = null;
  function personOf(name){
    if(!PKEY){ const L = allPeople(); PKEY = new Map(L.map(p=>[norm(p.name), p])); L.forEach(p=>(p.aka||[]).forEach(a=>{ if(!PKEY.has(norm(a))) PKEY.set(norm(a), p); })); }
    return PKEY.get(norm(name)) || null;
  }
  const masterHref = name => { const n = (personOf(name)||{}).name || name; return n==='Maciej Piczura' ? 'saunamaster.html' : `saunamaster.html?name=${encodeURIComponent(n)}`; };
  function tournamentOf(e){
    if(e.tournament){ const own = TOURS.find(tr=>tr.id===e.tournament); if(own) return own; }
    for(const tr of TOURS){
      for(const st of (tr.stages||[])) for(const en of (st.entries||[])){
        if(norm(en.venue)===norm(e.venue.name) && en.date===e.start) return tr;
      }
    }
    return TOURS.find(tr => norm(e.title).includes(norm(tr.name))) || null;
  }
  function eventHref(e){
    if(e.type==='turniej'){ const tr = tournamentOf(e); if(tr) return `tournaments.html?t=${encodeURIComponent(tr.id)}`; }
    return `calendar.html?event=${encodeURIComponent(e.id)}`;
  }

  /* okładki wpisów: stare klasy pc1–pc4 → zdjęcia poglądowe (docelowo zdjęcia z wpisów) */
  const venuePhoto = (id, small) => `../assets/venues/${id}-1${small?'-s':''}.webp`;   // pierwsze zdjęcie z galerii karty (wersja -s ma ok. 800 px)
  const COVERS = { pc1:'../assets/photos/demo-kelo-jezioro.jpg', pc2:'../assets/photos/demo-lawa-recznik.jpg', pc3:'../assets/photos/demo-kelo-panorama.jpg', pc4:'../assets/photos/demo-recznik-wiadro.jpg' };
  const coverOf = p => (p && p.photo) || (p && p.objId ? venuePhoto(p.objId) : '') || COVERS[p && p.cover] || COVERS.pc1;   // wpis o obiekcie: zdjęcie z jego karty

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
  // cena biletu zapisana jak w aw-tickets.js („399,50 zł”): waluta z biletu albo z kraju obiektu; bez aw-currency.js na stronie ten sam zapis dla zł i €
  function ticketPrice(n, e){
    const M = W.AWMoney, land = (e.venue||{}).country, cur = (e.tickets||{}).currency || (M ? M.ofCountry(land) : land==='Polska' ? 'PLN' : 'EUR');
    if(M) return M.fmt(n, cur);
    const v = Math.round(Number(n)*100)/100; return `${v.toLocaleString('pl-PL', { useGrouping:'always', minimumFractionDigits:v%1 ? 2 : 0, maximumFractionDigits:2 })}\u00a0${{ PLN:'zł', EUR:'€' }[cur] || esc(cur)}`;
  }
  // znacznik biletów (wspólny dla kalendarza, karty obiektu, profilu saunamistrza); dane: event.tickets (aw-events.js)
  function ticketChip(e){
    const T = e.tickets; if(!T || isPast(e)) return '';   // na minione wydarzenia nie sprzedajemy
    if(T.portal){
      const min = Math.min(...(T.types||[]).map(t=>t.p)); if(!isFinite(min)) return '';
      return `<span class="aw-row__tix${T.left===0?' is-out':''}">${T.left===0 ? 'Bilety wyprzedane' : `Bilety w portalu od ${ticketPrice(min, e)}${T.left!=null && T.left<=10 ? `, ${T.left>1 && T.left<5 ? 'zostały' : 'zostało'} ${T.left}` : ''}`}</span>`;
    }
    return '';
  }
  function planRow(e, opts={}){
    const s = SCOPE[e.scope] || SCOPE.lokalne;
    const venue = e.venue || {};
    const hour = !e.time ? '' : e.endTime && e.endTime!==e.time ? `${e.time}–${e.endTime}` : e.time;
    const sub = [hour, ...(opts.people ? (e.masters||[]).map(m=>shownName(m.name)) : [venue.name, venue.city])].filter(Boolean).join(', ');
    const subMobile = [hour, venue.name, venue.city, venue.net ? '' : venue.country].filter(Boolean).join(', ');   // sieć ma kraj w nazwie
    const big = opts.big && safePic(e.photo);
    return `<a class="aw-row${big?' aw-row--big':''}" href="${eventHref(e)}">
      ${datePlate(e)}
      ${big?`<img class="aw-row__photo" src="${esc(big)}" alt="" loading="lazy">`:''}
      <span class="aw-row__main">
        <span class="aw-row__title">${esc(e.title)}${isDemo(e) ? ` ${demoTag()}` : ''}</span>
        ${ticketChip(e)}
        <span class="aw-row__sub aw-hide-mobile" style="display:block">${esc(sub)}</span>
        <span class="aw-row__sub aw-only-mobile" style="display:block">${esc(subMobile)}</span>
        <span class="aw-row__scope-sr">${s.pl}, ${dateLong(e.start, e.end)}</span>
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
  /* zakładki szersze niż ekran (telefon): zanikający brzeg mówi, że w bok jest coś jeszcze. Styl .aw-tabs.is-cut-l i .is-cut-r w aw.css */
  function edges(el){
    const f = () => { const max = el.scrollWidth - el.clientWidth; el.classList.toggle('is-cut-l', max>2 && el.scrollLeft>4); el.classList.toggle('is-cut-r', max>2 && el.scrollLeft<max-4); };
    el.addEventListener('scroll', f, { passive:true }); window.addEventListener('resize', f); new MutationObserver(f).observe(el, { childList:true }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(f); f();
    el.addEventListener('click', e => { const t = e.target.closest('button,a'); if(t && el.scrollWidth>el.clientWidth+2) el.scrollLeft += t.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth-t.offsetWidth)/2; });      // wybrana zakładka staje pośrodku, nie pod zanikiem
  }
  const initials = n => String(n||'').trim().split(/\s+/).filter(Boolean).map(w=>w[0]).filter(c=>/\p{Lu}/u.test(c)).slice(0,2).join('') || String(n||'?').slice(0,1).toUpperCase();
  // opts.compact: poziomy wiersz (zdjęcie albo inicjały z lewej), do siatki .aw-people--grid
  function personCard(p, opts={}){
    const href = esc(safeUrl(p.href) || masterHref(p.name)), photo = safePic(p.photo);
    const nm = shownName(p.name), ph = photo ? `<img src="${esc(photo)}" alt="${opts.compact ? '' : esc(nm)}" loading="lazy"${p.focus ? ` style="object-position:${esc(p.focus)}"` : ''}>` : `<span class="aw-person__ini" aria-hidden="true">${esc(initials(nm))}</span>`;
    const ex = p.demo ? ` ${demoTag()}` : '';   // osoba wymyślona, tylko w podglądzie
    if(opts.compact) return `<a class="aw-person aw-person--row" href="${href}">
      <span class="aw-person__ph${photo?'':' is-ini'}">${ph}</span>
      <span class="aw-person__tx"><span class="aw-person__nm">${esc(nm)}${ex}</span>
        <span class="aw-person__c">${flag(p.flag,'')}<span>${[p.country,p.note].filter(Boolean).map(esc).join(', ')}</span></span>
        ${p.rank || p.badge ? `<span class="aw-person__r">${p.rank ? `Ranga ${ROMAN[p.rank]||p.rank}${p.rankLabel?`, ${esc(p.rankLabel)}`:''}` : esc(p.badge)}</span>` : ''}</span>
    </a>`;
    const tail = p.rank ? rankPlate(p.rank, { label:p.rankLabel }) : (p.badge ? `<span class="aw-person__badge">${esc(p.badge)}</span>` : '');
    return `<a class="aw-person" href="${href}">
      <span class="aw-person__ph${photo?'':' is-ini'}">${ph}</span>
      <span class="aw-person__nm" style="display:block">${esc(nm)}${ex}</span>
      <span class="aw-person__c">${flag(p.flag,'')}<span>${[p.country,p.note].filter(Boolean).map(esc).join(', ')}</span></span>
      ${tail}
    </a>`;
  }
  function orgCard(p){
    const { www, fb, ig, href } = tidy({ www:p.www, fb:p.fb, ig:p.ig, href:p.href });
    const soc = [
      www?`<a class="soc" href="${esc(www)}" target="_blank" rel="noopener" aria-label="Strona WWW: ${esc(p.name)}">${ICON.globe}</a>`:'',
      fb?`<a class="soc" href="${esc(fb)}" target="_blank" rel="noopener" aria-label="Facebook: ${esc(p.name)}">${ICON.fb}</a>`:'',
      ig?`<a class="soc" href="${esc(ig)}" target="_blank" rel="noopener" aria-label="Instagram: ${esc(p.name)}">${ICON.ig}</a>`:'',
    ].join('');
    return `<div class="aw-org">
      <div class="aw-org__short" aria-hidden="true">${esc(p.short||'')}</div>
      <div class="aw-org__nm">${esc(p.name)}${p.demo ? ` ${demoTag()}` : ''}</div>
      <div class="aw-person__c">${flag(p.flag,'')}<span>${[p.country,p.badge].filter(Boolean).map(esc).join(', ')}</span></div>
      <p class="aw-org__d">${esc(p.desc)}</p>
      ${href || soc ? `<div class="aw-org__links">${href ? `<a class="aw-link" href="${esc(href)}">${esc(p.hrefLabel || 'Zobacz blog')}</a>` : ''}${soc}</div>` : ''}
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
  const objectRow = o => ({ type:'O', name:o.name, sub:[W.AWCities ? W.AWCities.show(o.city, o.country) : o.city, o.country].filter(Boolean).join(', '), flag:o.flag, url:`object.html?id=${o.id}` });
  function buildIndex(){
    return [
      ...TOURS.map(tr=>({ type:'T', name:tr.name, sub:`${isDemo(tr) ? 'Przykład, ' : ''}${tr.host.venue}, ${tr.host.city}`, more:tr.host.country, flag:tr.host.flag, url:`tournaments.html?t=${tr.id}` })),
      ...OBJECTS.map(objectRow),
      ...allPeople().map(p=>({ type:'M', name:shownName(p.name), sub:[p.country, p.rankLabel||p.badge].filter(Boolean).join(', '), more:[p.aka, ((W.AUFGUSS_PROFILES||{})[p.name]||{}).aliases].flat().filter(Boolean).join(' '), flag:p.flag, url:p.href||masterHref(p.name) })),
      ...EVENTS.filter(e=>e.type!=='turniej' || !tournamentOf(e)).sort((a,b)=>isPast(a)-isPast(b) || a.start.localeCompare(b.start) || (W.AWEvents ? W.AWEvents.homeFirst(a, b) : 0)).map(e=>({ type:'E', name:e.title, sub:`${isDemo(e) ? 'Przykład, ' : ''}${dateLong(e.start,e.end)}, ${e.venue.name}`, more:[e.venue.city, e.venue.country, e.titleOrig].filter(Boolean).join(' '), flag:e.venue.flag, url:eventHref(e) })),
    ];
  }
  const GROUPS = [ ['T','scopeT',ICON.trophy], ['O','scopeO',ICON.obiekt], ['M','scopeM',ICON.user], ['E','scopeE',ICON.calendar] ];
  const PLACE_GROUPS = [ ['P','',ICON.map], ['O','scopeO',ICON.obiekt], ['N','nearest',ICON.obiekt], ...GROUPS.filter(g=>g[0]!=='O') ];   // szukanie miejsca: najpierw samo miejsce i jego obiekty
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
  /* Przykładowy dyżur nie może przeczyć kalendarzowi: czy osoba ma tego dnia wydarzenie w innym obiekcie */
  const busyElsewhere = (name, day, objId) => EVENTS.some(e => e.start<=day && (e.end||e.start)>=day && (e.masters||[]).some(m=>m.name===name) && (e.objId || (findObject(e.venue && e.venue.name)||{}).id) !== Number(objId));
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
  const searchHref = (q, scope) => { const p = new URLSearchParams(); q = String(q||'').trim(); if(q) p.set('q', q); if(q && scope && scope!=='all') p.set('scope', scope); const s = p.toString(); return 'map.html' + (s ? '?'+s : ''); };
  // to samo dopasowanie co w podpowiedziach, do użycia na stronie wyników: [{ type:'O'|'M'|'T'|'E', name, sub, flag, url }]
  function searchAll(text, scope='all'){ return findAll(text, scope, buildIndex()).list; }
  /* Z assets/aw-cities.js rozumiemy miasta w każdym języku i odmianie, literówki i słowa typu „sauna w”. Bez tego pliku zostaje proste porównanie tekstu.
     list: [{ type, name, sub, flag, url, km? }], obiekty z km to najbliższe miejscu, w którym sami mamy mało obiektów; place: rozpoznane miejsce. */
  function findAll(text, scope, index){
    const q = norm(text), C = W.AWCities, want = x => scope==='all' || x.type===scope; if(q.length<2) return { list:[], place:null };
    const plain = index.filter(x=>want(x) && (norm(x.name).includes(q)||norm(x.sub).includes(q))); if(!C) return { list:plain, place:null };
    const R = C.search(text, OBJECTS); if(R.all) return { list:plain, place:null };
    const near = new Map(R.near.map(x=>[x.o, x.km])), objs = want({ type:'O' }) ? R.items.map(o=>near.has(o) && near.get(o)!=null ? { ...objectRow(o), km:near.get(o) } : objectRow(o)) : [];
    const rest = C.filter(text, index.filter(x=>x.type!=='O' && want(x)), x=>`${x.name} ${x.sub} ${x.more||''}`, !R.items.length || scope!=='all');
    return { list:[...rest.filter(x=>x.type==='T'), ...objs, ...rest.filter(x=>x.type!=='T')], place:R.place };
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
    document.addEventListener('aw:lang', ()=>setScope(scope));   // nazwa wybranego zakresu w nowym języku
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
    function render(list, title, groups=GROUPS){
      items = list; active = -1;
      if(!list.length){
        res.innerHTML = `<div class="aw-results__empty">Nie znaleźliśmy „${esc(input.value)}”. Szukaj w obiektach <a href="map.html">na mapie</a> albo <a href="calendar.html">w kalendarzu</a>. Prowadzisz obiekt, którego tu brakuje? <a href="add-venue.html">Dodaj swój obiekt</a>, także mały, z jedną sauną.</div>`;
      } else {
        let html = title ? `<div class="aw-results__grp">${title}</div>` : '';
        let i = 0;
        groups.forEach(([g,k,ico])=>{
          const sub = list.filter(x=>x.type===g); if(!sub.length) return;
          if(!title && k) html += `<div class="aw-results__grp">${t(k)}</div>`;
          sub.forEach(r=>{ html += `<a class="aw-res" role="option" id="${form.id}-r${i}" data-i="${i}" href="${esc(safeUrl(r.url))}">${ico}<span><span class="aw-res__t" style="display:block">${esc(r.name)}</span><span class="aw-res__s">${flag(r.flag,'')}<span>${esc(r.sub)}</span></span></span></a>`; i++; });
        });
        // kolejność w items = kolejność na liście
        items = groups.flatMap(([g])=>list.filter(x=>x.type===g));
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
      const C = W.AWCities, R = findAll(input.value, scope, index), p = R.place, per = {};
      const list = R.list.map(x=>x.km==null ? x : { ...x, type:'N', sub:`${x.sub}, ${C.km(x.km)}` }).filter(x=>{ per[x.type]=(per[x.type]||0)+1; return per[x.type]<=5; });
      if(p && (scope==='all'||scope==='O')) list.unshift({ type:'P', name:C.title(p), sub:t('onMap'), flag:'', url:searchHref(p.name) });
      render(list, '', p ? PLACE_GROUPS : GROUPS);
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
    // „Szukaj” (i Enter bez wybranej podpowiedzi) zawsze prowadzi do wyników na mapie; konkretną stronę otwiera tylko podpowiedź wybrana przez gościa
    form.addEventListener('submit', e=>{ e.preventDefault(); location.href = searchHref(input.value, scope); });
    document.addEventListener('click', e=>{ if(!form.contains(e.target) && !isSheet()){ closeRes(); closeMenu(); } });
  }

  /* ── Nagłówek, stopka, dolny pasek, arkusz menu ── */
  const NAV = [
    ['calendar','calendar.html','calendar'], ['today','today.html','today'], ['map','map.html','map'], ['tournaments','tournaments.html','tournaments'],
    ['community','index.html#spolecznosc','community'], ['groups','groups.html','groups'], ['shop','shop.html','shop'], ['blog','blog.html','blog'],
  ];
  /* Sygnet: jeden plik assets/brand-mark.svg dla nagłówka, stopki i grafik do udostępniania */
  const MARK = '../assets/brand-mark.svg?v=20261230d';
  const LOGO = `<svg class="aw-logo__mark" aria-hidden="true" focusable="false"><use href="${MARK}#mark"/></svg><span class="aw-logo__t">aufguss.world <span class="aw-logo__tag">Global Aufguss Community Hub</span></span>`;   // slogan Kamila, w każdym języku taki sam
  let markText = null;
  /* treść znaku do wklejenia w SVG, w którym nie działa odsyłacz do pliku (kafelki zapisywane jako PNG); viewBox 634×594 */
  function brandMark(ink, ring){
    markText = markText || fetch(MARK).then(r=>r.ok ? r.text() : '').catch(()=>'');
    return markText.then(x=>((x.match(/<symbol[^>]*>([\s\S]*?)<\/symbol>/)||[])[1]||'').replace(/var\(--c-mark-ring,[^)]*\)/g, ring||'#a95d2a').replace(/currentColor/g, ink));
  }
  function headerHTML(page){
    const L = LANGS.find(l=>l.code===lang);
    const links = NAV.map(([k,href,p])=>`<a href="${href}" data-nav="${k}" data-i18n="${k}"${p===page?' aria-current="page"':''}>${t(k)}</a>`).join('');
    return `<a class="aw-skip" href="#tresc" data-i18n="skip">${t('skip')}</a>
    <div class="aw-wrap aw-header__in">
      <a class="aw-logo" href="index.html" data-i18n-label="homeLabel" aria-label="${t('homeLabel')}">${LOGO}</a>
      <nav class="aw-nav" data-i18n-label="navMain" aria-label="${t('navMain')}">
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
  const FIT = ['is-snug','is-noname','>blog','>community','>groups','>shop','is-tight','>tournaments','>today','>map','is-tiny','is-nomark'];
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
    menu.addEventListener('click', e => { if(e.target.closest('a')) close(); });   // „Społeczność” na stronie głównej tylko przewija, więc lista zamyka się sama
    more.addEventListener('keydown', e => { if(e.key==='Escape' && more.classList.contains('is-open')){ e.stopPropagation(); close(true); } });
    more.addEventListener('focusout', e => { if(e.relatedTarget && !more.contains(e.relatedTarget)) close(); });
    let w = W.innerWidth, raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    W.addEventListener('resize', () => { if(W.innerWidth !== w){ w = W.innerWidth; fit(); } });
    document.addEventListener('aw:lang', fit); document.addEventListener('aufguss:session', fit);
    if(document.fonts){ document.fonts.ready.then(fit); document.fonts.addEventListener?.('loadingdone', later); }
    if(W.ResizeObserver){ const ro = new ResizeObserver(later); ro.observe(box); ro.observe(right); }   // koszyk, licznik, pasek przewijania
    fit();
  }
  /* wejście do podglądu z grupami i komentarzami: stopka i menu w telefonie; w podglądzie ten sam odnośnik mówi, co obejrzeć */
  const previewLink = (ico='') => { const k = preview.on ? 'pvWhat' : 'pvLink'; return `<a href="preview.html${preview.on ? '' : '?preview=community" data-preview-on="preview.html'}">${ico}<span data-i18n="${k}">${t(k)}</span></a>`; };
  function footerHTML(){
    return `<div class="aw-wrap aw-grid">
      <div class="aw-col-5">
        <a class="aw-logo aw-logo--big" href="index.html">${LOGO}</a>
        <div class="aw-footer__nl"><p data-i18n="nlText">${t('nlText')}</p><button type="button" class="aw-btn" data-open-newsletter data-i18n="nlBtn">${t('nlBtn')}</button></div>
      </div>
      <div class="aw-col-7"><div class="aw-footer__cols">
        <div><h2 data-i18n="fPortal">${t('fPortal')}</h2>${NAV.map(([k,href])=>`<a href="${href}" data-i18n="${k}">${t(k)}</a>`).join('')}${previewLink()}</div>
        <div><h2 data-i18n="fAccount">${t('fAccount')}</h2>
          <a href="account.html" data-login-link data-i18n="login">${t('login')}</a>
          <a href="account.html" data-i18n="myAccount">${t('myAccount')}</a>
          <a href="add-venue.html" data-i18n="addObject">${t('addObject')}</a>
          <a href="add-venue.html" data-i18n="claim">${t('claim')}</a>
        </div>
        <div><h2 data-i18n="fHelp">${t('fHelp')}</h2>${[['fAbout','portal'],['fContact','kontakt'],['fReport','zgloszenie'],['fTerms','regulamin'],['fPrivacy','prywatnosc']].map(([k, id])=>`<a href="about.html#${id}" data-i18n="${k}">${t(k)}</a>`).join('')}</div>
      </div></div>
      <div class="aw-col-12 aw-footer__bar">
        <span>© 2026 aufguss.world, Słupsk, Polska</span>
        <span class="aw-footer__lang">${LANGS.find(l=>l.code===lang).name}</span>
        <span data-i18n="photos">${t('photos')}</span>
      </div>
    </div>`;
  }
  function tabbarHTML(page){
    const it = (href,k,ico,p)=>`<a href="${href}"${p===page?' aria-current="page"':''}>${ico}<span data-i18n="${k}">${t(k)}</span></a>`;
    return `${it('calendar.html','calendar',ICON.calendar,'calendar')}${it('map.html','mapShort',ICON.map,'map')}${it('tournaments.html','tournaments',ICON.trophy,'tournaments')}${it('shop.html','shop',ICON.bag,'shop')}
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
        ${previewLink(ICON.eye)}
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
  function closeModal(bg){ bg.classList.remove('is-open'); lastFocus?.focus?.(); bg.dispatchEvent(new CustomEvent('aw:close', { bubbles:true })); }
  /* AW.toast(tekst, { label, href | run }): krótki komunikat na dole ekranu, czytany też przez czytnik ekranu. Z przyciskiem zostaje dłużej i nie znika, gdy ktoś na nim stoi. */
  function toast(msg, act){
    let t = document.getElementById('toast'); if(!t){ t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.className = 'aw-toast'; t.innerHTML = `<span>${esc(msg)}</span>${act ? act.href ? `<a class="aw-toast__a" href="${esc(act.href)}">${esc(act.label)}</a>` : `<button type="button" class="aw-toast__a">${esc(act.label)}</button>` : ''}`;
    const off = () => t.matches(':hover,:focus-within') ? later(1500) : t.classList.remove('is-on'), later = ms => { clearTimeout(t._t); t._t = setTimeout(off, ms); };
    if(act && act.run) t.querySelector('button').addEventListener('click', () => { t.classList.remove('is-on'); act.run(); });
    requestAnimationFrame(() => t.classList.add('is-on')); later(act ? 8000 : 3500);
  }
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

  /* ── Konto w nagłówku: dane zapisane w przeglądarce, dzwonek, menu konta i stopka zależnie od osoby ──
     auth.js rysuje przycisk konta i oba okienka, a tutaj, po zdarzeniu 'aufguss:session', wypełniamy je treścią dla tej osoby.
     Osobny zestaw powiadomień ma saunujący, saunamistrz i sędzia, obiekt, organizator i administrator; gość widzi samo „Zaloguj się”.
       AW.account.read(u) / save(u, zmiany)   zmiany w danych konta i profilu (klucz 'aw-accounts-local'); save zwraca false, gdy nic się nie zapisało
       AW.account.byName(nazwa)               to samo dla profilu publicznego: szuka po nazwie, pod którą profil jest w portalu
       AW.account.name(u)                     nazwa konta: wpisana w danych konta, u obiektu nazwa z jego karty, a na końcu nazwa z logowania
       AW.account.venue(u)                    numer karty obiektu, który prowadzi to konto (0 = brak)
       AW.account.me()                        dane zalogowanej osoby do wypełnienia formularza (sklep, zapisy) albo null; portal: nazwa, pod którą
                                              ta osoba jest w portalu (prawdziwe konto na nowej bazie: dopiero po potwierdzeniu, wcześniej '')
     Zdarzenie document 'aw:account': dane konta się zmieniły.
     Prawdziwe konto w bazie z nowymi funkcjami (AW.mine, niżej) bierze nazwę, profil, obiekty i powiadomienia tylko z bazy. */
  const lsGet = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } };
  const lsSet = (k, v) => { try{ const x = JSON.stringify(v); localStorage.setItem(k, x); return localStorage.getItem(k)===x; }catch(e){ return false; } };
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const ACC = 'aw-accounts-local', accAll = () => { const x = lsGet(ACC, {}); return isObj(x) ? tidy(x) : {}; };
  const accKey = u => !u ? '' : u.live ? 'u:'+(u.uid||u.email) : u.persona && u.persona!=='guest' ? 'p:'+u.persona : '';
  const IN_DB = ['name','handle','photo','home','email','bio','quote','social','styles','style','aromaList','aromas','partnerships','cover','team','teamVenue','roleRequest'];   // to ma dziś baza: dawny zapis z przeglądarki się nie liczy
  const account = {
    KEY:ACC, key:accKey,
    read:u => { const r = accAll()[accKey(u)]; return !isObj(r) ? {} : mine.strict(u) ? Object.fromEntries(Object.entries(r).filter(([k])=>!IN_DB.includes(k))) : r; },
    save(u, patch){
      const k = accKey(u); if(!k) return false; const all = accAll(), r = { ...(isObj(all[k]) ? all[k] : {}), ...patch, base:u.name, updatedAt:new Date().toISOString() };
      all[k] = r; if(!lsSet(ACC, all)) return false;
      document.dispatchEvent(new CustomEvent('aw:account')); return true;
    },
    byName:name => (Object.entries(accAll()).find(([k, r])=>isObj(r) && r.base===name && !(k.startsWith('u:') && mine.db)) || [])[1] || {},
    me(){
      const Au = W.AufgussAuth; if(!Au || !Au.isLoggedIn()) return null; const u = Au.current(), r = account.read(u);
      return { key:accKey(u), persona:u.persona, base:u.name, name:account.name(u), portal:mine.waits(u) ? '' : mine.who({ ...u, name:account.name(u) }).name, email:r.email||u.email||`${norm(u.name).replace(/ /g,'.')}@example.com`, phone:r.phone||'', home:homeOf(u), roles:u.roles||[], photo:accPhoto(u) };
    },
  };
  // numer karty obiektu, który prowadzi to konto (0 = brak): konto obiektu albo każde inne, któremu administrator przyjął zgłoszenie obiektu
  account.venue = u => !u || !accKey(u) ? 0 : mine.strict(u) ? Number((mine.venues[0]||{}).portal_id)||0 : (u.roles||[]).includes('obiekt') ? venueOf(u) : ownVenue(u);
  /* konto obiektu, które ma już obiekt przyjęty z kreatora: nazwa i miejsce z jego karty, także na stronach bez aw-submissions.js */
  const ownCard = u => { const s = !mine.strict(u) && (u.roles||[]).includes('obiekt') ? subsOf(u).find(x=>x.status==='approved' && x.venueId) : null, c = s ? s.card || {} : null, a = (c||{}).address || {}; return s ? { name:c.name || (s.input||{}).name || '', country:a.country || '', city:a.city || '' } : null; };
  account.name = u => mine.strict(u) ? u.name : account.read(u).name || (ownCard(u)||{}).name || ((u.roles||[]).includes('obiekt') && (OBJECTS.find(x=>x.id===account.venue(u))||{}).name) || u.name;
  function homeOf(u){                                                                                // kraj i miejscowość: z konta, a u obiektu z jego karty
    const r = account.read(u), o = !r.home && (u.roles||[]).includes('obiekt') && account.venue(u) ? OBJECTS.find(x=>x.id===account.venue(u)) || ownCard(u) : null;
    return r.home!=null ? r.home : o ? [o.country, o.city].filter(Boolean).join(', ') : String(u.home||'').replace(/\s*·\s*/g, ', ');
  }
  const accPhoto = u => mine.strict(u) || mine.waits(u) ? mine.photo() || u.avatar || '' : account.read(u).photo || u.avatar || (allPeople().find(p=>p.name===u.name && p.photo)||{}).photo || '';

  const heart = P('<path d="M12 19.5S4 15 4 9.3A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 8 1.7c0 5.7-8 10.2-8 10.2z"/>');
  const inDays = iso => { const d = dayNo(iso) - dayNo(todayISO()); return d<=0 ? 'dziś' : d===1 ? 'jutro' : `za ${d} dni`; };
  function ago(iso){
    const ms = Date.now() - Date.parse(iso); if(!isFinite(ms)) return ''; const min = Math.round(ms/6e4), d = dayNo(todayISO()) - dayNo(isoLocal(new Date(iso)));
    return min<2 ? 'przed chwilą' : min<60 ? `${min} min temu` : d<=0 ? `${Math.round(min/60)} godz. temu` : d===1 ? 'wczoraj' : d<14 ? `${d} dni temu` : dateLong(isoLocal(new Date(iso)));
  }
  /* zgłoszenia obiektów tego konta; także na stronach, które nie ładują aw-submissions.js */
  function subsOf(u){
    if(W.AWSub){ try{ return W.AWSub.list(x=>W.AWSub.isMine(x)); }catch(e){ return []; } }
    const all = lsGet('aw_submissions_v1', {}), k = accKey(u); return Object.values(isObj(all.items) ? all.items : {}).filter(x=>isObj(x) && x.ownerKey===k && !(x.demo||{}).seed);
  }
  const waiting = () => { if(W.AWSub) return pendingVenues(); const x = lsGet('aw_submissions_v1', {}).items; return Object.values(isObj(x) ? x : {}).filter(v=>isObj(v) && v.status==='pending').length; };
  const ownVenue = u => { const a = subsOf(u).find(x=>x.status==='approved' && x.venueId); return a ? Number(a.venueId)||0 : 0; };   // obiekt przyjęty z kreatora
  const venueOf = u => ownVenue(u) || (u.live ? 0 : 55);                                              // a na przykładowym koncie obiektu Satama
  /* decyzje administratora o zgłoszeniach tego konta, z jego uwagą: { id, kind, text, note, at, href }; gdy strona ładuje aw-submissions.js, z AWSub.notices() */
  function decisionsOf(u){
    if(W.AWSub && W.AWSub.notices){ try{ return W.AWSub.notices(); }catch(e){} }
    return subsOf(u).map(x=>{
      const d = isObj(x.decision) ? x.decision : null, k = d && d.result; if(!d || !(x.status===k || (k==='changes' && ['draft','importing','verifying'].includes(x.status)))) return null;
      const n = `„${(x.card||{}).name || (x.input||{}).name || 'Obiekt bez nazwy'}”`, q = encodeURIComponent(x.id), panel = x.venueId ? `venue-panel.html?id=${Number(x.venueId)}` : 'account.html#zgloszenia';
      const T = { changes:[`Administrator prosi o poprawki w zgłoszeniu ${n}.`, `add-venue.html?id=${q}&step=4`], rejected:[`Zgłoszenie ${n} nie zostało przyjęte.`, 'account.html#zgloszenia'],
        approved:[x.type==='claim' ? `Wizytówka ${n} należy do Ciebie. Możesz ją prowadzić w panelu.` : `Obiekt ${n} jest już na mapie. Możesz go prowadzić w panelu.`, panel] }[k];
      return T ? { id:`sub:${x.id}:${d.at}`, kind:k, text:T[0], note:d.note||'', at:d.at, href:T[1] } : null;
    }).filter(Boolean).sort((a, b)=>String(b.at).localeCompare(String(a.at)));
  }
  const shortNote = s => { s = String(s||'').trim().replace(/\s+/g, ' '); return s.length>140 ? s.slice(0, 140).replace(/\s+\S*$/, '')+'…' : s; };
  function notesOf(u){
    const base = mine.strict(u); if(base) u = mine.as(u);
    const L = !base ? [] : mine.notes.map(n=>({ id:'db:'+n.id, ic:/^person/.test(n.kind) ? ICON.user : /^(claim|venue|team|invit)/.test(n.kind) ? ICON.obiekt : ICON.chat, text:`<b>${esc(n.title)}</b>${n.text ? ` ${esc(shortNote(n.text))}` : ''}`, time:ago(n.created_at), href:mine.href(n.href) || 'account.html#powiadomienia', old:!!n.read_at })), has = r => (u.roles||[]).includes(r), b = x => `<b>${esc(x)}</b>`, today = todayISO(), demo = !u.live && preview.samples;
    const add = (id, ic, text, time, href, old) => L.push({ id, ic, text, time, href, old:!!old });
    const next = EVENTS.filter(e=>!e.cancelled && e.start>=today).sort((x,y)=>x.start.localeCompare(y.start));
    const when = e => `${dateLong(e.start, e.end)}`, evHref = e => `calendar.html?event=${encodeURIComponent(e.id)}`;
    if(!base) decisionsOf(u).forEach(x=> add(x.id, x.kind==='approved' ? ICON.map : ICON.obiekt, `${esc(x.text)}${x.note ? ` Uwagi: ${esc(shortNote(x.note))}` : ''}`, ago(x.at), x.href));
    if(!base) subsOf(u).filter(x=>x.status==='pending').forEach(x=> add(`sub:${x.id}:pending`, ICON.obiekt, `Zgłoszenie ${b((x.card||{}).name || (x.input||{}).name || 'Obiekt bez nazwy')} czeka na sprawdzenie przez administratora.`, ago(x.updatedAt), 'account.html#zgloszenia', true));
    // szkolenia saunamistrzów, których miejsca ma sprzedawać obiekt tego konta (AWProfile.asking)
    const mineV = base ? 0 : account.venue(u), ask = !mineV ? [] : next.filter(x=>x.objId===mineV && isObj(x.training) && x.training.consent==='pending');
    if(ask.length) add('ask:'+ask.map(x=>x.id).join('-'), ICON.szkolenie, `Szkolenia czekające na Twoją zgodę na sprzedaż w portalu: ${b(ask.length)}.`, 'Panel obiektu', 'account.html#obiekt');
    if(has('admin')){
      const n = waiting(); if(n) add('pending:'+n, ICON.obiekt, `Zgłoszenia obiektów do sprawdzenia: ${b(n)}.`, 'Panel administratora', 'admin-venues.html');
      if(demo) add('ex-roles', ICON.user, `${b('Jan Kowalski')} prosi o rolę blogera.`, 'wczoraj', 'account.html#admin');
      if(demo) add('ex-role2', ICON.trophy, `${b('Klub Saunowy z Borów')} prosi o rolę organizatora turniejów.`, '2 dni temu', 'account.html#admin', true);
      return L;
    }
    if(has('obiekt')){
      const vid = venueOf(u), rec = lsGet('aw_sm_venues_v1', null), R = !rec ? [] : Array.isArray(rec) ? rec : Array.isArray(rec.venues) ? [rec] : Object.values(rec);
      const n = vid ? R.filter(r=>isObj(r) && (r.venues||[]).some(v=>isObj(v) && String(v.id)===String(vid) && (v.status||'pending')==='pending')).length : 0;
      if(n) add(`team:${vid}:${n}`, ICON.user, `Prośby saunamistrzów o potwierdzenie: ${b(n)}.`, 'Panel obiektu', `venue-panel.html?id=${vid}&tab=saunamistrzowie`);
      const e = vid && next.find(x=>W.AWEvents ? W.AWEvents.at(x, vid) : x.objId===vid); if(e) add('ev:'+e.id, ICON.calendar, `Najbliższe wydarzenie w Twoim obiekcie: ${b(e.title)} (${inDays(e.start)}).`, when(e), evHref(e));
      if(demo && vid===55){ add('ex-rev', ICON.chat, `${b('Nowa opinia gościa')} na wizytówce Twojego obiektu.`, '2 godz. temu', `object.html?id=55#opinie`); add('ex-grp', ICON.chat, `${b('Krzysztof Lis')} zadał pytanie w Twojej grupie.`, 'wczoraj', 'group.html?g=satama&c=pytania', true); }
      return L;
    }
    if(has('organizator') && !has('saunamistrz')){
      const e = next.find(x=>x.type==='turniej' && /PTS/.test((tournamentOf(x)||{}).org||x.title)); if(e) add('ev:'+e.id, ICON.trophy, `Twój turniej ${b(e.title)} zaczyna się ${inDays(e.start)}.`, when(e), eventHref(e));
      if(demo){ add('ex-com', ICON.chat, `${b('Nowy komentarz')} pod Twoim wpisem o zapisach.`, '3 godz. temu', 'post.html?id=pts-classic-zapisy'); add('ex-react', heart, `${b('Nowa reakcja')} na Twój wpis o rangach.`, 'wczoraj', 'post.html?id=pts-nowy-ranking', true); }
      return L;
    }
    const cal = lsGet('aufguss_user', {}), kept = W.AWEvents && W.AWEvents.myCal ? Object.fromEntries(W.AWEvents.myCal.ids().map(id=>[id, true])) : isObj(cal) && isObj(cal.myCal) ? cal.myCal : {}, own = e => (e.masters||[]).some(m=>m.name===u.name && !m.guest);
    if(has('saunamistrz') || has('sedzia')){
      const e = next.find(x=>x.type!=='szkolenie' && own(x)); if(e) add('ev:'+e.id, ICON.calendar, `Twój najbliższy występ: ${b(e.title)}, ${esc(e.venue.name)} (${inDays(e.start)}).`, when(e), evHref(e));
      const s = next.find(x=>x.type==='szkolenie' && own(x)), T = (s||{}).tickets||{}; if(s) add('ev:'+s.id, ICON.szkolenie, `Szkolenie ${b(s.title)} zaczyna się ${inDays(s.start)}.${T.left!=null && T.limit ? ` Wolne miejsca: ${T.left} z ${T.limit}.` : ''}`, when(s), 'account.html#szkolenia');
      next.filter(x=>x.type==='szkolenie' && own(x) && isObj(x.training) && x.training.consentAt).slice(0, 3).forEach(x=>{ const yes = x.training.consent==='ok';
        add(`ask:${x.id}:${x.training.consentAt}`, ICON.szkolenie, yes ? `${esc(x.venue.name)} zgadza się na sprzedaż miejsc: ${b(x.title)}. Zapisy ruszyły.` : `${esc(x.venue.name)} nie zgadza się na sprzedaż miejsc w portalu: ${b(x.title)}. Podaj inny sposób zapisów.`, ago(x.training.consentAt), 'account.html#szkolenia'); });
      if(demo && u.name==='Maciej Piczura'){ add('ex-rev', ICON.chat, `${b('Nowa opinia gościa')} na Twoim profilu.`, '2 godz. temu', 'saunamaster.html#opinie'); add('ex-grp', ICON.chat, `${b('Kamil Duda')} zadał pytanie w Twojej grupie.`, 'wczoraj', 'group.html?g=maciej-piczura&c=pytania', true); }
    }
    const c = next.find(x=>kept[x.id] && !own(x)); if(c) add('cal:'+c.id, ICON.calendar, `Zbliża się wydarzenie z Twojego kalendarza: ${b(c.title)} (${inDays(c.start)}).`, when(c), evHref(c));
    if(demo && !has('saunamistrz')){
      add('ex-react', heart, `${b('Nowa reakcja')} na Twój komentarz pod wpisem o nocy aufguss.`, '12 min temu', 'post.html?id=satama-noc-aufguss');
      add('ex-reply', ICON.chat, `Nowa odpowiedź na Twoje pytanie: ${b((OBJECTS.find(o=>o.id===55)||{}).name || 'Satama Sauna Resort & Spa')}.`, '1 godz. temu', 'post.html?id=satama-noc-aufguss');
      const v = next.find(x=>x.objId===14 && x.type!=='szkolenie'); if(v) add('fav:'+v.id, ICON.obiekt, `Obserwowany obiekt ${b('Chochołowskie Termy')} dodał wydarzenie: ${esc(v.title)}, ${inDays(v.start)}.`, 'wczoraj', evHref(v), true);
      add('ex-post', ICON.mail, `Nowy wpis na obserwowanym blogu: ${b('Wojciech Kadź')}.`, '2 dni temu', 'blog.html?blog=wojciech-kadz', true);
    }
    return L;
  }
  const NREAD = 'aw-notes-read', readOf = u => { const x = lsGet(NREAD, {}), l = isObj(x) ? x[accKey(u)] : null; return Array.isArray(l) ? l : []; };
  function markRead(u, ids){ const x = lsGet(NREAD, {}), all = isObj(x) ? x : {}; all[accKey(u)] = [...new Set([...readOf(u), ...ids])].slice(-80); lsSet(NREAD, all); }
  function menuOf(u){
    if(mine.strict(u)){ const V = mine.venues, p = mine.person;
      return [['account.html', ICON.user, 'Moje konto'], ['calendar.html?mine=1', ICON.calendar, 'Mój kalendarz'], V.length===1 ? [`venue-panel.html?id=${Number(V[0].portal_id)}`, ICON.obiekt, 'Panel obiektu'] : V.length && ['account.html#obiekty', ICON.obiekt, 'Moje obiekty'],
        p && [masterHref(p.portalName), ICON.user, 'Mój profil publiczny'], mine.admin && ['../old/admin/index.html', ICON.obiekt, 'Panel administratora']].filter(Boolean); }
    const has = r => (u.roles||[]).includes(r), sm = has('saunamistrz') || has('sedzia'), vid = account.venue(u), px = !has('obiekt') && (W.AUFGUSS_PROFILES||{})[u.name] || {};
    return [['account.html', ICON.user, 'Moje konto'], ['calendar.html?mine=1', ICON.calendar, 'Mój kalendarz'],
      has('admin') && ['admin-venues.html', ICON.obiekt, 'Panel administratora'], vid && [`venue-panel.html?id=${vid}`, ICON.obiekt, 'Panel obiektu'],
      sm && [masterHref(u.name), ICON.user, 'Mój profil publiczny'], has('szkoleniowiec') && ['account.html#szkolenia', ICON.szkolenie, 'Moje szkolenia'],
      (sm || has('organizator')) && ['account.html#turnieje', ICON.trophy, 'Moje turnieje'], (sm || has('obiekt')) && ['account.html#grupa', ICON.chat, 'Moja grupa'],
      !px.noShop && (sm || has('obiekt')) && ['account.html#sklep', ICON.bag, px.madeToOrder ? px.madeToOrder.label : 'Mój sklep'], (has('bloger') || has('obiekt') || has('organizator')) && ['account.html#wpisy', ICON.mail, 'Moje wpisy']].filter(Boolean);
  }
  function drawAccount(){
    const Au = W.AufgussAuth; if(!Au) return; const on = Au.isLoggedIn(), u = Au.current();
    document.querySelectorAll('[data-login-link]').forEach(a=>{ a.hidden = on; });
    if(!on) return;
    const photo = accPhoto(u), name = account.name(u), notes = notesOf(u), seen = readOf(u), fresh = notes.filter(n=>!n.old && !seen.includes(n.id));
    document.querySelectorAll('[data-acct-slot]').forEach(slot=>{
      const q = x => slot.querySelector(x), bell = q('[data-bell]'), chip = q('[data-chip]'), np = q('[data-notespop]'), ap = q('[data-acctpop]'); if(!bell || !chip || !np || !ap) return;
      if(photo) slot.querySelectorAll('.av').forEach(a=>{ a.innerHTML = `<img src="${esc(photo)}" alt="" style="object-position:50% 20%" referrerpolicy="no-referrer">`; });
      else if(account.read(u).name || ownCard(u) || q('.av img')) slot.querySelectorAll('.av').forEach(a=>{ a.textContent = initials(name); });   // inicjały zmienionej nazwy
      slot.querySelectorAll('.acct-chip .nm,.pop-head > div > .nm').forEach(x=>{ x.textContent = name; }); chip.title = name; chip.setAttribute('aria-label', `${name}, moje konto`);
      const sub = ap.querySelector('.pop-head .sub'); if(sub) sub.textContent = [homeOf(u) || u.email, u.rank].filter(Boolean).join(', ');
      const dot = bell.querySelector('.dot'); if(dot) dot.remove(); if(fresh.length) bell.insertAdjacentHTML('beforeend', `<span class="dot">${fresh.length}</span>`);
      bell.setAttribute('aria-label', `Powiadomienia${fresh.length ? `, nowe: ${fresh.length}` : ''}`);
      np.innerHTML = `<div class="pop-head"><h4>Powiadomienia</h4>${fresh.length ? '<button type="button" class="mark" data-read-all>Oznacz jako przeczytane</button>' : ''}</div>
        <div class="notes-list">${notes.length ? notes.map(n=>{ const un = fresh.includes(n); return `<a class="note${un ? ' unread' : ''}" href="${esc(n.href)}" data-note="${esc(n.id)}"><span class="nic">${n.ic}</span><span><span class="ntxt">${un ? '<span class="aw-sr">Nowe: </span>' : ''}${n.text}</span><span class="ntime">${esc(n.time)}</span></span>${un ? '<span class="udot"></span>' : ''}</a>`; }).join('') : '<p class="notes-empty">Nie masz powiadomień.</p>'}</div>
        ${!u.live && preview.samples && notes.length ? '<p class="notes-foot">Podgląd konta: część powiadomień jest przykładowa.</p>' : ''}`;
      np.querySelector('[data-read-all]')?.addEventListener('click', ()=>{ markRead(u, notes.map(n=>n.id)); mine.read(notes.map(n=>n.id)); drawAccount(); bell.focus(); });
      np.querySelectorAll('[data-note]').forEach(a=>a.addEventListener('click', e=>{ markRead(u, [a.dataset.note]); mine.readThen(e, a, a.dataset.note); }));
      const menu = ap.querySelector('.acct-menu'); if(!menu) return;
      menu.innerHTML = `${menuOf(u).map(([h, ic, l])=>`<a href="${h}">${ic}<span>${l}</span></a>`).join('')}<div class="divider"></div><button type="button" data-signout>${P('<path d="M14 4.5h5v15h-5M4.5 12h10M11 8.5l3.5 3.5-3.5 3.5"/>')}<span>Wyloguj się</span></button>`;
      menu.querySelector('[data-signout]').addEventListener('click', ()=>Au.signOut());
      menu.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>{ if(new URL(a.href).pathname===location.pathname){ ap.classList.remove('open'); chip.setAttribute('aria-expanded','false'); } }));   // skok w obrębie konta zamyka menu
    });
  }

  /* ── Prawdziwe konto: co wie o nim baza (AW.mine) ──
     Tylko po prawdziwym logowaniu i tylko wtedy, gdy baza ma już nowe funkcje (migracje 0013–0019). Wcześniej state to 'old' i strony działają jak dotąd,
     bez wołania funkcji, których nie ma. Gość i konto pokazowe: state '' i ani jednego zapytania.
       mine.state      '' | 'loading' | 'old' | 'new' | 'offline' (nie udało się wczytać)
       mine.person     { id, key, name, portalName, country, kinds, card, version } potwierdzony profil tego konta albo null
       mine.claims     zgłoszenia od najnowszego;  mine.open: szkic albo wysłane, albo null;  mine.off: osoby, o które mamy już nie pytać
       mine.venues     [{ venue_id, portal_id, name, role }];  mine.notes: powiadomienia;  mine.admin;  mine.failed: czego nie udało się wczytać
       mine.nameOf(klucz)    nazwisko z danych portalu dla klucza osoby albo ''
       mine.owns(nazwa)      czy to konto prowadzi profil o tej nazwie. Zgodna nazwa konta niczego nie daje.
       mine.who(u)           konto takie, jakim widzą je kalendarz, sklep i zespoły obiektów: na nowej bazie mine.as(u), poza nią bez zmian
       mine.find({ find:true } | { key })   okno „Czy to Ty?”;  mine.reload();  mine.read(id)  powiadomienia przeczytane
     Zdarzenie document 'aw:mine' po każdej zmianie. Po zmianie zgłoszenia (zdarzenie 'aw:claim' z aw-api.js, także z okna) stan czyta się sam. */
  const mine = (()=>{
    const SAW = 'aw-db', NOSTART = 'aw-db-start', EMPTY = ()=>({ start:null, person:null, claims:[], open:null, off:[], venues:[], notes:[], admin:false, failed:[] }), M = { uid:'', state:'', ...EMPTY() };
    const Au = ()=>W.AufgussAuth, now = ()=>(Au() && Au().current()) || {}, db = ()=>Au() && Au().client, real = u=>!!(u && u.live===true && u.uid), tell = ()=>document.dispatchEvent(new CustomEvent('aw:mine'));
    const saw = ()=>{ const x = lsGet(SAW, {}); return isObj(x) ? x : {}; };
    const slug = s=>String(s||'').replace(/[Łł]/g,'l').replace(/ß/g,'ss').replace(/[Øø]/g,'o').replace(/[Đđ]/g,'d').replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0, 60).replace(/^-+|-+$/g,'');   // jak slugify() w bazie
    const portalName = p=>{ const P = W.AUFGUSS_PROFILES||{}; return Object.keys(P).find(n=>(P[n].key || slug(P[n].displayName || n))===p.key) || (allPeople().find(x=>slug(x.name)===p.key) || {}).name || Object.keys(P).find(n=>slug(n)===p.key) || p.name; };
    const get = q=>Promise.resolve(q).then(r=>r.error ? { ok:false } : { ok:true, data:r.data }, ()=>({ ok:false }));
    const asked = {}, script = (file, has)=>has() ? Promise.resolve() : asked[file] || (asked[file] = new Promise((ok, no)=>{ const s = document.createElement('script'); s.src = SELF.replace('aw.js', file); s.onload = ok; s.onerror = ()=>{ delete asked[file]; s.remove(); no(new Error(file)); }; document.head.append(s); }));
    let turn = 0, timer = 0, dirty = false;

    /* Czy baza ma już nowe funkcje? Pytanie o funkcję, której nie ma, zostawia błąd w konsoli, więc patrzymy na kolumnę z migracji 0013. „Nowa” zostaje na stałe, „stara” na pół godziny. */
    async function version(){
      const k = saw(); if(k.v===2) return 2; if(k.v===1 && k.until>Date.now()) return 1;
      const r = await get(db().from('venues').select('*').limit(1)); if(!r.ok) return 0;
      const v = Array.isArray(r.data) && r.data[0] && 'website_approved' in r.data[0] ? 2 : 1; lsSet(SAW, v===2 ? { v } : { v, until:Date.now()+18e5 }); return v;
    }
    async function load(quiet){
      const u = now(), my = ++turn; clearTimeout(timer); dirty = false; if(!real(u) || !db()) return; M.uid = u.uid; if(!quiet){ Object.assign(M, EMPTY()); M.state = 'loading'; tell(); }
      const end = s=>{ if(my!==turn) return; M.state = s; tell(); }, v = await version(); if(my!==turn) return; if(v<2) return end(v ? 'old' : 'offline');
      try{ await script('aw-api.js', ()=>W.AWApi); }catch(e){ return end('offline'); } if(my!==turn) return;
      const Api = W.AWApi, gone = r=>r.code==='missing', early = Number(lsGet(NOSTART, 0))>Date.now(), [p, c, ven, n, a, off, st] = await Promise.all([Api.person.own(), Api.person.claims(), Api.myVenues(), Api.notes.list(), Api.adminCountries(), Api.person.dismissed(), early ? { ok:false } : Api.onboarding.state()]);   // early: baza nie zna jeszcze pierwszej planszy, przez pół godziny nie pytamy znowu
      if(my!==turn) return; if(gone(p) || gone(c)){ lsSet(SAW, { v:1, until:Date.now()+18e5 }); return end('old'); } if(!p.ok || !c.ok) return end(quiet && M.state==='new' ? 'new' : 'offline');
      if(gone(st)) lsSet(NOSTART, Date.now()+18e5);
      const L = x=>x.ok ? x.rows : [], claims = L(c).filter(isObj), who = p.person;
      Object.assign(M, { start:st.ok ? tidy(st) : null, person:who && { ...who, card:isObj(who.card) ? tidy(who.card) : {}, portalName:portalName(who) }, claims, open:claims.find(x=>['draft', 'pending'].includes(x.status)) || null, off:L(off), venues:tidy(L(ven).filter(isObj)), notes:L(n).filter(isObj), admin:(u.roles||[]).includes('admin') || L(a).length>0, failed:[!ven.ok && 'venues', !n.ok && 'notes'].filter(Boolean) });
      end('new'); const w = M.start ? M.start.who||[] : [];
      if(M.start && M.start.needed) script('aw-onboarding.js', ()=>W.AWOnboarding).then(()=>W.AWOnboarding.ask()).catch(()=>{});   // nowe konto: najpierw „Kim jesteś w świecie saun?”
      else if(!M.person && (!w.length || w.some(x=>['master', 'trainer', 'judge'].includes(x)))) script('aw-person-claim.js', ()=>W.AWPersonClaim).catch(()=>{});   // okno „Czy to Ty?” samo decyduje, czy i kiedy zapytać
    }
    /* każda zapisana zmiana zgłoszenia odświeża stan: od razu, a gdy okno jest otwarte, dopiero po jego zamknięciu */
    const later = ()=>{ if(document.querySelector('#pcDlg.is-open')){ dirty = true; return; } clearTimeout(timer); timer = setTimeout(()=>load(true), 60); };
    document.addEventListener('aw:claim', ()=>{ if(real(now())) later(); });
    document.addEventListener('aw:close', e=>{ if(e.target.id==='pcDlg' && dirty) later(); });
    document.addEventListener('aufguss:session', e=>{ const u = e.detail; if(real(u)){ if(u.uid!==M.uid) load(); } else if(M.uid){ turn++; clearTimeout(timer); Object.assign(M, EMPTY(), { uid:'', state:'' }); tell(); } });

    const SAUNA = ['saunamistrz', 'sedzia', 'szkoleniowiec'], strict = u=>real(u) && (M.state==='new' || (M.state!=='old' && saw().v===2)), waits = u=>real(u) && ['', 'loading'].includes(M.state);   // waits: jeszcze nie wiadomo, czyj to profil, więc nie zgadujemy po nazwie
    Object.defineProperty(M, 'db', { get:()=>M.state==='new' || saw().v===2 });                          // baza ma nowe funkcje (wiadomo też przed zalogowaniem, jeśli ta przeglądarka już ją widziała)
    /* konto oczami portalu: nazwisko i role z branży dopiero po potwierdzeniu, że to ta osoba */
    const as = u=>({ ...u, name:M.person ? M.person.portalName : '', roles:(u.roles||[]).filter(r=>!['obiekt', 'admin'].includes(r) && (M.person || !SAUNA.includes(r))) }), who = u=>strict(u) ? as(u) : u;   // dopóki nie wiadomo, jaka to baza: jak dotąd
    return Object.assign(M, { strict, waits, slug, as, who, nameOf:key=>key ? portalName({ key:String(key), name:'' }) : '', reload:()=>load(true), retry:()=>load(), setStart(s){ M.start = tidy(s); tell(); },
      owns(name){ const u = now(); if(!Au() || !Au().isLoggedIn()) return false; return real(u) && M.state!=='old' ? !!M.person && M.person.portalName===name : u.name===name; },
      photo(){ const c = M.person && M.person.card.photo, s = isObj(c) ? c.srcS || c.src : c; return s ? safePic(/^(https?:|\/|\.\.\/)/.test(s) ? s : '../'+s) : M.person ? (allPeople().find(x=>x.name===M.person.portalName)||{}).photo || '' : ''; },
      href:h=>{ const m = /^\/(new|old)\/(.*)$/.exec(h||''); return !m ? '' : safeUrl(m[1]==='new' ? m[2] || 'index.html' : '../old/'+m[2]); },   // adresy w bazie są od katalogu głównego strony
      async read(ids){
        const k = [].concat(ids).map(x=>String(x).replace(/^db:/, '')), L = M.notes.filter(n=>!n.read_at && k.includes(String(n.id))); if(!L.length || !db()) return true; 
        const r = await W.AWApi.notes.read(L.map(n=>n.id)); if(r.ok){ L.forEach(n=>{ n.read_at = r.at; }); tell(); } return r.ok;
      },
      /* odnośnik z powiadomienia: najpierw zapis, potem przejście, ale nie dłużej niż pół sekundy */
      readThen(e, a, id){ if(!M.notes.some(n=>!n.read_at && 'db:'+n.id===id)) return; const go = !(e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey); if(go) e.preventDefault(); Promise.race([M.read(id), new Promise(r=>setTimeout(r, 500))]).then(()=>{ if(go) location.href = a.href; }); },
      async find(o){ try{ await script('aw-person-claim.js', ()=>W.AWPersonClaim); return await W.AWPersonClaim.open(o); }catch(e){ return false; } },
    });
  })();
  document.addEventListener('aufguss:session', drawAccount);
  document.addEventListener('aw:account', drawAccount);
  document.addEventListener('aw:mine', drawAccount);
  document.addEventListener('aw:mycal', drawAccount);
  W.addEventListener('storage', e=>{ if(!e.key || [ACC, NREAD, 'aw_submissions_v1', 'aw_sm_venues_v1', 'aufguss_user'].includes(e.key)) drawAccount(); });
  if(W.AWSub) W.AWSub.onChange(drawAccount);

  /* ── Montaż ── */
  function mount(){
    const page = document.body.dataset.page || '';
    // nagłówek
    let header = document.querySelector('header.aw-header');
    if(!header){ header = document.createElement('header'); header.className = 'aw-header'; document.body.prepend(header); }
    header.innerHTML = headerHTML(page);
    if(preview.on){   // pasek leży w nagłówku, więc jest widoczny także po przewinięciu; --header-h w aw.css obejmuje jego wysokość
      const s = (k, c) => `<span class="${c}" data-i18n="${k}">${t(k)}</span>`, bar = document.createElement('div'); bar.className = 'aw-pvbar'; bar.setAttribute('role', 'note');
      bar.innerHTML = `<div class="aw-wrap aw-pvbar__in"><p><strong class="w" data-i18n="pvBar">${t('pvBar')}</strong> ${s('pvBar2', 'w')}${s('pvShort', 'n')}</p>
        ${document.body.dataset.preview==='start' ? '' : `<a href="preview.html" data-i18n="pvWhat">${t('pvWhat')}</a>`}<button type="button" data-preview-off data-i18n-label="pvExit" aria-label="${t('pvExit')}">${s('pvExit', 'b')}${s('pvExitS', 'm')}</button></div>`;
      header.querySelector('.aw-skip').after(bar); document.body.classList.add('is-pvmode');
      let top = false; try{ top = sessionStorage.getItem('aw_preview_top')==='1'; sessionStorage.removeItem('aw_preview_top'); }catch(e){}
      if(top && !location.hash){ history.scrollRestoration = 'manual'; W.scrollTo(0, 0); W.addEventListener('load', ()=>setTimeout(()=>{ W.scrollTo(0, 0); history.scrollRestoration = 'auto'; }, 0), { once:true }); }
    }
    initHeaderFit(header);
    // przycisk logowania rysuje auth.js, a koszyk aw-shop.js: ich stałe napisy dostają tu klucze tłumaczeń
    const tagSlots = () => [['.acct-btn-login span','login'],['.aws-hcart__l','cart']].forEach(([s,k])=>header.querySelectorAll(s).forEach(el=>{ if(el.dataset.i18n!==k) el.dataset.i18n = k; if(el.textContent!==t(k)) el.textContent = t(k); }));
    if(W.MutationObserver) new MutationObserver(tagSlots).observe(header.querySelector('.aw-header__right'), { childList:true, subtree:true });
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
    const tab = document.createElement('nav'); tab.className='aw-tabbar'; tab.setAttribute('aria-label', t('navBottom')); tab.dataset.i18nLabel = 'navBottom'; tab.innerHTML = tabbarHTML(page); document.body.appendChild(tab);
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
    const closeSheet = ()=>{ sbg.classList.remove('is-open'); sheet.classList.remove('is-open'); lastFocus?.focus?.({ preventScroll:true }); };
    document.addEventListener('click', e=>{
      if(e.target.closest('[data-open-menu]')) openSheet();
      if(e.target.closest('[data-close-sheet],.aw-sheet a') || e.target===sbg) closeSheet();   // odnośnik też zamyka: „Społeczność” na stronie głównej tylko przewija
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
    document.querySelectorAll('.aw-tabs').forEach(edges);
    document.querySelectorAll('[data-admin-nav]').forEach(el=>{ const d = ()=>{ el.innerHTML = adminNav(el.dataset.adminNav); const c = el.querySelector('[aria-current]'), ul = el.querySelector('ul'); if(c) ul.scrollLeft = c.offsetLeft - ul.offsetLeft; }; d(); W.AWSub?.onChange(d); });
    applyI18n();
    if(location.hash==='#szukaj'){ setTimeout(()=>document.querySelector('[data-aw-search] .aw-search__input')?.focus(), 300); }
  }

  W.AW = {
    ICON, LANGS, t, setLang, applyI18n, esc, safeUrl, safePic, tidy, flag, flagSrc, flagOfCountry, countryLine, COUNTRY_FLAG, COUNTRY_CODE,
    todayISO, DEMO_TODAY, demoDate, demoRange, demoPast, demoText, isDemo, demoTag, demoNote, blogSoon, plural, nice, applyDemoDates, applyExpiry, withExpired, busyElsewhere, dateShort, dateParts, dateLong, monthLabel, addDays, isPast, zoneOf, clockIn, SCOPE, SCOPE_BY_KEY, TYPE, typeIcon, ROMAN,
    findObject, findVenues, objectHref, venueIdFrom, venueMissing, coverOf, venuePhoto, COVERS, personOf, masterHref, shownName, staffOf, tournamentOf, eventHref, norm,
    datePlate, rankPlate, planRow, groupByMonth, personCard, orgCard, initials, searchBar, initSearch, searchHref, searchAll, allPeople, adminNav, pendingVenues,
    openNewsletter: ()=>openModal(document.getElementById('nlModal')), openModal, closeModal, toast, brandMark,
    account, mine, refreshAccount: drawAccount, preview,
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
