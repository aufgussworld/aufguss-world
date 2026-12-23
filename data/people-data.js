/* Ludzie i organizacje aufguss.world (społeczność + partnerzy) — jedno źródło dla strony głównej,
   wyszukiwarki, profili i newslettera. Docelowo z backendu (profiles + user_roles).
   rank: numer rangi 1–10 (rzymska cyfra na tabliczce), rankLabel: nazwa rangi.
   flag: kod ISO kraju (flagcdn), photo: ścieżka do portretu 4:5 albo null (pole „Zdjęcie wkrótce").
   note: tytuł albo miejsce z archiwum prawdziwego turnieju w data/tournaments-data.js (z podanym źródłem). Kto takiego wyniku nie ma, ma tu samą rolę.
   www, fb, ig: prawdziwy adres organizacji albo null (wtedy nie ma ikony). Adresów zastępczych tu nie wpisujemy.
   href: własna strona w portalu (blog, turniej, grupa) albo null; hrefLabel: podpis linku, domyślnie „Zobacz blog”.
   aka: inne pisownie tej samej osoby (AW.personOf); polskie i obce znaki rozpoznajemy bez wpisywania ich tutaj.
   real:true: prawdziwa osoba bez przykładowych treści. src: adres, pod którym można sprawdzić podpis (badge); bez adresu srcNote:'Kamil'.
   W tym pliku są też: AUFGUSS_JUDGES (role i zawody sędziów, na końcu pliku), AUFGUSS_PROFILES (rozszerzone profile saunamistrzów, jedno źródło dla konta i profilu publicznego)
   i przykładowe szkolenia dopisywane do kalendarza (AUFGUSS_EVENTS). */
window.AUFGUSS_PEOPLE = {
  saunamistrzowie: [
    { name:'Maciej Piczura', country:'Polska', flag:'pl', rank:10, rankLabel:'Pro Master', note:'Mistrz Świata Aufguss WM 2018 i 2022', photo:'../assets/saunamaster-maciej.jpg', href:'saunamaster.html' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', rank:10, rankLabel:'Pro Master', note:'Mistrz Świata Aufguss WM 2021 i 2023', photo:'../assets/people/robert-zidek/03-portrait-towel-infinit-cup-s.webp', focus:'35% 30%' },
    { name:'Lukas Weber', country:'Niemcy', flag:'de', rank:10, rankLabel:'Pro Master', note:'Trener aufguss', photo:null },
    { name:'Arek Dan', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Trener aufguss', photo:null },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Trener aufguss', photo:null },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Petra Nováková', country:'Czechy', flag:'cz', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Tomasz Kowal', country:'Polska', flag:'pl', rank:4, rankLabel:'Advanced', note:'Rezydent', photo:null },
    // prawdziwe osoby bez rangi w portalu: rangi nie zgadujemy
    { name:'Dominika Szołtysek', country:'Polska', flag:'pl', note:'Mistrzyni świata we freestyle’u, The Battle of Gladiators 2024', photo:'../assets/people/dominika-szoltysek/02-portrait-lake-s.webp' },
    { name:'Radosław Sieraj', country:'Polska', flag:'pl', note:'Wicemistrz świata we freestyle’u, The Battle of Gladiators 2023', photo:'../assets/people/radoslaw-sieraj/09-portrait-patterned-wall-s.webp' },
    { name:'Robert Sochacki', country:'Polska', flag:'pl', note:'Turniej Trzech Saun, Sommer Hot 2024: 1. miejsce', photo:'../assets/people/robert-sochacki/03-pier-portrait-towel-s.webp' },
  ],
  sedziowie: [
    // same prawdziwe osoby, sprawdzone 23.12.2026: research/saunamistrzowie/SEDZIOWIE.md. Bez zdjęć, dopóki nie ma zgody na wizerunek.
    { name:'Michał Krudysz', country:'Polska', flag:'pl', badge:'Sędzia międzynarodowy', photo:null, real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Torsten Splanemann-Du Chesne', aka:['Torsten Du Chesne'], country:'Niemcy', flag:'de', badge:'Wiceprzewodniczący i sędzia Aufguss-WM', photo:null, real:true, src:'https://aufguss-wm.com/team/torsten-splanemann-du-chesne/' },
    { name:'Kim P. Pedersen', aka:['Kim Pedersen'], country:'Dania', flag:'dk', badge:'Skład sędziowski Aufguss-WM', photo:null, real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Caroline Schraag', country:'Holandia', flag:'nl', badge:'Skład sędziowski Aufguss-WM', photo:null, real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Cosmin Ciric', country:'Rumunia', flag:'ro', badge:'Skład sędziowski Aufguss-WM', photo:null, real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Yvan Fermyn', aka:['Yvan Fermin'], country:'Belgia', flag:'be', badge:'Skład sędziowski Aufguss-WM', photo:null, real:true, src:'https://aufguss-wm.com/team/yvan-fermyn/' },
    { name:'Jacek Kulawik', country:'Polska', flag:'pl', badge:'Zespół sędziowski PTS', photo:null, real:true, src:'https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'Jury kwalifikacji Battle of Gladiators', photo:null, real:true, src:'https://sen.infinit.cz/battle-of-gladiators' },
  ],
  szkoleniowcy: [   // tylko prawdziwe osoby, każda ze źródłem
    { name:'Radosław Sieraj', country:'Polska', flag:'pl', badge:'Akademia Bułgara', photo:'../assets/people/radoslaw-sieraj/09-portrait-patterned-wall-s.webp', real:true, src:'https://sieraj.pl/kursy/akademia-bulgara/' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'SaunaSkillers', photo:'../assets/people/robert-zidek/03-portrait-towel-infinit-cup-s.webp', real:true, src:'https://www.saunaskillers.com/' },
    { name:'Maciej Piczura', country:'Polska', flag:'pl', badge:'Kursy saunamistrza', photo:'../assets/saunamaster-maciej.jpg', real:true, src:'https://www.chocholowskietermy.pl/bez-kategorii/kurs-na-saunamistrza/' },
    { name:'Kim P. Pedersen', country:'Dania', flag:'dk', badge:'SaunaAkademiet', photo:null, real:true, src:'https://saunaakademiet.dk/kimppedersen/' },
  ],
  blogerzy: [   // tylko autorzy, którzy mają wpisy w data/posts-data.js
    { name:'Wojciech Kadź', country:'Polska', flag:'pl', badge:'Bloger', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Ilona Brzoza', country:'Polska', flag:'pl', badge:'Blogerka', photo:null, href:'blog.html?blog=ilona-brzoza' },
  ],
  organizatorzy: [
    { name:'Polskie Towarzystwo Saunowe', short:'PTS', country:'Polska', flag:'pl', badge:'Organizator turniejów', desc:'Mistrzostwa Polski i cykl PTS Classic. Federacja saunamistrzów i obiektów.', href:'blog.html?blog=pts', www:null, fb:null, ig:null },
    { name:'Aufguss-WM', short:'WM', country:'Niemcy', flag:'de', badge:'Organizator turniejów', desc:'Mistrzostwa Świata Aufguss, najbardziej prestiżowy turniej w kalendarzu.', href:'tournaments.html?t=aufguss-wm', hrefLabel:'Zobacz turniej', www:null, fb:null, ig:null },
    { name:'VNSWB', short:'VN', country:'Holandia', flag:'nl', badge:'Organizator turniejów', desc:'Holenderska federacja saunowa, turnieje rangi krajowej i międzynarodowej.', href:'tournaments.html', hrefLabel:'Zobacz turnieje', www:null, fb:null, ig:null },
  ],
  projekty: [
    { name:'SaunaSkillers', short:'SS', country:'Czechy', flag:'cz', badge:'Projekt szkoleniowy', desc:'Zespół Róberta Židka, Davida Zatočila, Lukáša Luski, Eliški Židek Blažkovej i Kateřiny Šmídovej: szkolenia, warsztaty dla obiektów i własny ręcznik do aufgussu.', href:'saunamaster.html?name=Robert%20Z%C3%ADdek', hrefLabel:'Zobacz profil', www:'https://www.saunaskillers.com/', fb:'https://www.facebook.com/saunaskillers', ig:'https://www.instagram.com/saunaskillers' },
    { name:'Flow Aufguss Academy', short:'FA', country:'Niemcy', flag:'de', badge:'Projekt szkoleniowy', desc:'Technika, choreografia i budowanie autorskich ceremonii.', href:null, www:null, fb:null, ig:null },
    { name:'Akademia Saunamistrza', short:'AS', country:'Polska', flag:'pl', badge:'Projekt szkoleniowy', desc:'Szkolenia zawodowe dla przyszłych saunamistrzów i rezydentów obiektów.', href:'group.html?g=akademia-saunamistrza', hrefLabel:'Zobacz grupę', www:null, fb:null, ig:null },
  ],
};

/* ── Rozszerzone profile saunamistrzów (window.AUFGUSS_PROFILES) ──
   Klucz: imię i nazwisko z AUFGUSS_PEOPLE (nie zmieniać: używa go archiwum turniejów, konto, obserwowani i adres strony). Czytają je account.html
   (formularz „Profil publiczny”) i saunamaster.html, zawsze przez AWProfile.of(name) z assets/aw-profile.js, które dokłada zmiany zapisane przez
   właściciela konta w tej przeglądarce. Dane pięciu osób zebrane 23.12.2026 z ich stron, stron obiektów i organizatorów (research/saunamistrzowie).
     displayName, aliases     pokazywana pisownia i inne zapisy nazwiska (adres ?name=, łączenie wyników)
     title, titleSrc          linia pod nazwiskiem i jej źródło; quote + quoteSrc { text, url, note, ask }. ask: pytanie, na które cytat odpowiada
     photos                   jedna lista zdjęć osoby: { id, src, srcS, w, h, alt, cap, credit, page, album, focus, focusM }.
                              alt opisuje obraz, cap to krótki podpis: wydarzenie, miejsce, rok (autora dokłada podgląd).
                              album: ceremonie | turnieje | szkolenia | kulisy; bez albumu zdjęcie nie wchodzi do galerii
     cover, portrait          id zdjęcia na pierwszy ekran: szeroki kadr (od 1400 px) i portret
     wide                     id zdjęcia na całą szerokość strony, przed sylwetką. Tylko zdjęcie, które znosi szeroki kadr (od 1400 px) i którego nie ma w dziale obok; bez niego pasa nie ma
     noun                     jak nazwać tę osobę, gdy forma jest znana, np. 'saunamistrzyni' („Grupa saunamistrzyni”); bez pola: 'saunamistrz'
     madeToOrder              rzeczy szyte na zamówienie, zamiast sklepu (opis pól: assets/aw-made.js). Bez ceny i koszyka, prowadzi do rozmowy
     noShop                   true: żadnej sprzedaży i żadnych zaproszeń do niej, także w koncie (Robert Sochacki, decyzja Kamila z 23.12.2026)
     styles                   [{ id z data/saunamaster-lists.js albo samo name, desc, photo, favorite }]
     aromaList                [{ name, scent, desc, favorite, productId, src }]; aromaStory { title, rounds, src } = zapachy jednego seansu
     signatureShows           [{ name, style, src }] = repertuar autorskich seansów
     partnerships             [{ brand, brandId, country, url, desc, paid:true|false|null, photo, productIds, products, links, src }]. products: pozycje, których nie ma jeszcze w sklepie portalu
     series                   własna marka saunamistrza w sklepie portalu: { name, sellerId, url, photo, total, status:'przebudowa', sub, ask:{ label, subject, url }, products }.
                              ask: przycisk wspólnego okna zapytania (assets/aw-ask.js) z tym tematem; url to adres, na który docelowo pójdzie wiadomość
                              products: rzeczy z tej serii, które sprzedaje inna marka, w zapisie jak przy partnerships
     brand                    id marki z data/shop-brands-data.js (Sieraj, DOMIKO): sekcja „Sklep” pokazuje jej produkty
     brandProduct, brandPhoto  produkt, który otwiera sklep dużym zdjęciem z nazwą i ceną, i id zdjęcia osoby z tym produktem; bez brandPhoto wchodzi zdjęcie ze sklepu
                              (brandFocus ustawia jego kadr). brandQuote { text, src:{ text, url } }: zdanie o marce nad produktami
     extraResults             wyniki spoza archiwum turniejów albo szczegóły do niego: { tId, title, year, cat, team, place, points, show, with, sub, scope, src }.
                              show: tytuł seansu albo lista tytułów; short: krótka nazwa turnieju na tabliczki lat
                              catKey rozróżnia dwie konkurencje tego samego turnieju w jednym roku; award:true = nagroda albo zdanie bez miejsca (text);
                              unsure:true = wynik bez publicznego źródła, zostaje tylko na pełnej liście z dopiskiem „do potwierdzenia”
     bio, bioSrc              akapity rozdzielone pustą linią i adresy, z których pochodzą
     social:{ fb, ig, www }   pełny adres własnego konta; bez niego nie ma odnośnika. links: [{ label, url }] = pozostałe konta i rozmowy
     aromas, style            stary zapis tekstem, czytany tylko, gdy nie ma aromaList i styles
     albums[].photos          stary zapis galerii, czytany tylko, gdy nie ma photos */
(function(){
'use strict';
const ph = (slug, id, file, w, h, alt, o={}) => ({ id, src:`../assets/people/${slug}/${file}.webp`, srcS:`../assets/people/${slug}/${file}-s.webp`, w, h, alt, cap:alt, ...o });
const WM = 'https://aufguss-wm.com/wm/world-cup-results/', NAT = 'https://aufguss-wm.com/wm/national-competitions-results/', WCF = 'https://aufguss-wcf.com/index.php/hall-of-fame/';

/* ═════════ Róbert Židek ═════════ */
const zi = (id, file, w, h, alt, o) => ph('robert-zidek', id, file, w, h, alt, o), INFO = 'https://www.infinit.cz/files/sazba-infinit-news-01-2023.pdf', SKI = 'https://www.saunaskillers.com/?lang=en';
const zidek = {
  displayName:'Róbert Židek', aliases:['Robert Zidek','Robert Židek','Róbert Zídek'],
  title:'Mistrz Świata Aufguss WM 2021 i 2023 solo, 2025 w drużynie', titleSrc:'https://aufguss-wm.com/aufguss-wm-2025-a-championship-to-remember/',
  roles:[ { label:'Zawodnik', on:true }, { label:'Prowadzi zespół saunamistrzów Infinit Sen', on:true }, { label:'Szkolenia SaunaSkillers', on:true } ],
  cover:'ceremony-red', portrait:'portrait-towel', podium:'wm-2023', wide:'lake-terrace',
  photos:[
    zi('ceremony-red','01-hero-red-ceremony-infinit-sen',1600,1067,'Ceremonia w Infinit Sen: ręcznik w locie na całą szerokość kadru, czerwone światło',{ cap:'Ceremonia w Infinit Sen, Senohraby', credit:'Infinit Sen', page:'https://sen.infinit.cz/battle-of-gladiators', album:'ceremonie', focus:'50% 40%', focusM:'56% 40%' }),
    zi('lake-terrace','04-freestyle-lake-terrace',1600,832,'Freestyle na tarasie nad jeziorem, w tle góry',{ cap:'Masters Freestyle Aufguss', credit:'Masters Freestyle Aufguss', page:'https://anada-9755.myshopify.com/products/modern-classic-waving-workshop-with-robert-zidek-4th-5th-february-2027', album:'ceremonie' }),
    zi('portrait-towel','03-portrait-towel-infinit-cup',1080,619,'Portret w saunie z ręcznikiem zwiniętym w powietrzu nad ramieniem',{ cap:'Portret w saunie, Infinit Cup', credit:'Bathhouse', page:'https://www.abathhouse.com/aufguss-event-2026', album:'ceremonie', focus:'41% 35%', focusM:'41% 35%' }),
    zi('hamlet-2021','05-hamlet-theatre-2021',1500,1356,'Spektakl z 2021 roku: w jednej ręce „Hamlet”, w drugiej czaszka z rekwizytów',{ cap:'Spektakl z „Hamletem”, 2021', credit:'Ryszard Rak', page:'https://www.spabusiness.com/wellness-news/Hamlet-Robin-Hood-and-Marie-Curie-inspire-sauna-masters-at-Aufguss-World-Championships-2021/348446', album:'ceremonie' }),
    zi('herbal-ritual','19-herbal-ritual-infinit-sen',1600,734,'Rytuał ziołowy w Infinit Sen: wiązka lawendy nad misą z kadzidłem',{ cap:'Rytuał ziołowy w Infinit Sen. Na zdjęciu prowadzi inna osoba', credit:'Infinit Sen', page:'https://sen.infinit.cz/saunove-ceremonialy', album:'ceremonie' }),
    zi('wm-2021','06-wm2021-victory-confetti',920,707,'Chwila po zwycięstwie w Aufguss WM 2021: uniesione ręce i złote konfetti',{ cap:'Aufguss WM 2021, Termy Rzymskie, Czeladź', credit:'Ryszard Rak / Večerní Praha', page:'https://www.vecerni-praha.cz/saunovi-mistri-sveta-pochazeji-z-aquapalace-praha/', album:'turnieje' }),
    zi('wm-2023','07-wm2023-gold',1080,720,'Podium solo Aufguss WM 2023 w Satamie: w środku Róbert Židek z pucharem za pierwsze miejsce',{ cap:'Aufguss WM 2023, Satama', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2025-team','09-wm2025-team-gold',1080,720,'Podium drużyn Aufguss WM 2025 w Aquardens: w środku trio z seansu „Our Fair Lady”',{ cap:'Aufguss WM 2025, Aquardens, drużyna', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2024','08-wm2024-podium',1600,1067,'Podium solo Aufguss WM 2024 w Thermen Bussloo: Róbert Židek drugi z prawej, z pucharem za trzecie miejsce',{ cap:'Aufguss WM 2024, Thermen Bussloo', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2025-solo','10-wm2025-singles-podium',1080,720,'Podium solo Aufguss WM 2025: Róbert Židek po lewej, z pucharem za drugie miejsce',{ cap:'Aufguss WM 2025, Aquardens, solo', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2026','11-wm2026-podium',1600,1172,'Podium solo Aufguss WM 2026 w Satamie: Róbert Židek w pomarańczowym ponchu, z pucharem za trzecie miejsce',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('saunafest-2024','12-saunafest-2024-team',1600,1067,'SaunaFest 2024: David Zatočil, Róbert Židek i Lukáš Luska z pucharem za trzecie miejsce drużyn',{ cap:'SaunaFest 2024, z Davidem Zatočilem i Lukášem Luską', credit:'Ryszard Rak / Infinit Sen', page:'https://sen.infinit.cz/battle-of-gladiators', album:'turnieje' }),
    zi('waving-practice','13-waving-practice-uk-2026',900,1600,'Ćwiczenia z ręcznikiem przed UK Aufguss Championships 2026: Róbert Židek i Eliška Židek Blažková',{ cap:'Przed UK Aufguss Championships 2026, z Elišką Židek Blažkovą', credit:'Peter Storrie / Finnmark', page:'https://wildsaunaguide.com/uk-aufguss-championships-2026/', album:'szkolenia' }),
    zi('loylymasters-towels','14-loylymasters-towels-aromen',1600,900,'Róbert Židek i David Zatočil z ręcznikami LoylyMasters by Aromen',{ cap:'LoylyMasters by Aromen, z Davidem Zatočilem', credit:'Aromen', page:'https://www.aromen.be/', album:'szkolenia' }),
    zi('loylymasters-robes','15-loylymasters-robes-uk-2023',1600,1067,'UK Aufguss Championships 2023: Róbert Židek i Eliška Židek Blažková w szlafrokach LoylyMasters by Aromen',{ cap:'UK Aufguss Championships 2023, z Elišką Židek Blažkovą', credit:'British Sauna Society', page:'https://www.britishsaunasociety.org.uk/events/advanced-aufguss-master-training-with-anada', album:'kulisy' }),
    zi('series-towel','16-product-saunaskillers-towel',1000,667,'Ręcznik SaunaSkillers z haftowanym logo',{ cap:'Ręcznik SaunaSkillers', credit:'SaunaSkillers', page:SKI }),
    zi('infinit-sauna','02-infinit-sen-ceremony-sauna-wide',2000,1334,'Duża sauna ceremonialna bez gości: pośrodku piec, pomarańczowe i fioletowe światło',{ cap:'Sauna ceremonialna w Infinit Sen, Senohraby', credit:'Infinit Sen', page:'https://sen.infinit.cz/en/sauna-events', album:'ceremonie', focus:'50% 62%' }),   // zdjęcie miejsca, bez Róberta: na końcu galerii
  ],
  styles:[
    { id:'relax', favorite:true, photo:'portrait-towel', desc:'Ten rodzaj ceremonii prowadzi najchętniej. Cisza, odpoczynek i goście, którzy wychodzą naprawdę wyciszeni.', src:INFO },
    { id:'freestyle', favorite:true, photo:'lake-terrace', desc:'Rzuty, obroty i podania ręcznika w rytm muzyki, ze zwycięstwem w Saunamasters 2025.', src:INFO },
    { id:'show', photo:'hamlet-2021', desc:'Kostium, rekwizyty i jedna historia od pierwszej do ostatniej rundy.', src:SKI },
    { id:'herbal', photo:'herbal-ritual', desc:'Spokojny rytuał z ziołami, witkami i dymem.', src:SKI },
    { id:'modern-classic', photo:'waving-practice', desc:'Czysta technika bez fabuły: przepływ powietrza, rytm i płynne przejścia.', src:'https://anada-9755.myshopify.com/products/modern-classic-waving-workshop-with-robert-zidek-4th-5th-february-2027' },
  ],
  aromaList:[ { name:'Neroli (kwiat pomarańczy)', scent:'neroli', favorite:true, desc:'Rzadka i droga esencja o słodkim, kwiatowym zapachu. Działa uspokajająco.', src:INFO } ],   // bez productId: w wywiadzie nie pada żadna marka
  partnerships:[ { brand:'Aromen', brandId:'aromen', country:'Belgia', url:'https://www.aromen.be/', paid:null,
    desc:'Wspólny ręcznik SaunaSkillers x Aromen i kursy machania ręcznikiem na platformie LoylyMasters, prowadzone razem z Davidem Zatočilem.',
    photo:'loylymasters-robes',
    links:[
      { label:'Lekcja „Zidek Special”', url:'https://www.aromen.be/slides/slide/transitions-combos-zidek-special-109' },
      { label:'Kurs z jednym ręcznikiem', url:'https://www.aromen.be/slides/loylymasters-waving-techniques-open-towel-6' },
      { label:'Kurs z dwoma ręcznikami', url:'https://www.aromen.be/slides/loylymasters-waving-techniques-two-towels-9' },
      { label:'Praca w zespole', url:'https://www.aromen.be/slides/loylymasters-team-waving-inspiration-sessions-2' } ],
    linksNote:'Kursy online, bezpłatnie po rejestracji',
    src:'https://www.aromen.be/shop/loy10-saunaskillers-x-aromen-waving-towel-closed-7502' } ],
  series:{ name:'SaunaSkillers', sellerId:'robert-zidek', url:'https://www.saunaskillers.com/', photo:'series-towel', status:'przebudowa', sub:'Ręcznik zespołu SaunaSkillers do pracy z parą, projekt i produkcja w Czechach.', ask:{ label:'Zapytaj o ręcznik', subject:'Ręcznik SaunaSkillers', url:'mailto:info@saunaskillers.com' },
    // gdy produkt o tym numerze pojawi się w sklepie portalu, wygra jego karta; do tego czasu odnośnik prowadzi na stronę marki
    products:[ { id:'aromen-recznik-saunaskillers', note:'Wspólny model z marką Aromen', name:'Ręcznik SaunaSkillers x Aromen, zamknięty 100×75 cm', price:49.5, currency:'EUR', priceNet:true, link:'https://www.aromen.be/shop/loy10-saunaskillers-x-aromen-waving-towel-closed-7502', photo:'../assets/people/robert-zidek/17-product-saunaskillers-x-aromen-towel-s.webp', checked:'2026-12-23' } ] },
  team:{ name:'SaunaSkillers', url:'https://www.saunaskillers.com/' },
  quote:'To, że umiem grać na ludzkich emocjach.', quoteSrc:{ text:'Magazyn „Umění relaxace”, 2023', url:INFO, note:'tłumaczenie z czeskiego', ask:'Co w tej pracy cieszy najbardziej?' },
  bio:'Pierwsze szkolenie z ceremonii przyszło jeszcze podczas pracy w wellness na Słowacji. Potem były dwa lata w niemieckim resorcie, gdzie pod okiem Roba Keijzera Róbert Židek rozwijał technikę, a dalej Aquapalace pod Pragą. Od 2021 roku prowadzi zespół saunamistrzów w Infinit Sen w Senohrabach.\n\nNa zawody jeździ od 2016 roku. Mistrzostwo świata Aufguss WM zdobywał solo w 2021 i 2023 roku, a w 2025 w drużynie z Barborą Brožovą i Gáborem Tapolcaiem za „Our Fair Lady”. W 2025 roku wygrał też Saunamasters we freestyle’u.\n\nRazem z Davidem Zatočilem, Lukášem Luską, Elišką Židek Blažkovą i Kateřiną Šmídovą tworzy SaunaSkillers: szkolenia, warsztaty dla obiektów i własny ręcznik do aufgussu. Podczas nauki zależy mu, żeby każdy znalazł własny styl, zamiast kopiować jego ruchy.',
  bioSrc:[INFO, WM, SKI],
  facts:[ ['Muzyka w ceremoniach','CloZee, Bocelli, Rossini'], ['Własna ceremonia','„Believe”'] ],
  aromas:'', style:'',
  venues:[
    { name:'Infinit Sen', city:'Senohraby', country:'Czechy', flag:'cz', id:34, is_home:true, photo:true, note:'Prowadzi zespół saunamistrzów, od 2021 roku' },
    { name:'Thermen Bussloo', city:'Bussloo', country:'Holandia', flag:'nl', id:76, note:'Pokazy noworoczne 2026/2027, Aufguss WM 2024' },
    { name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', id:55, note:'Aufguss WM 2023 i 2026' },
    { name:'Aquardens', city:'Pescantina', country:'Włochy', flag:'it', id:99, note:'Aufguss WM 2025, tytuł w drużynie' },
    { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', id:13, note:'Aufguss WM 2021, pierwszy tytuł mistrza świata' },
    { name:'Wodny Park Bešeňová', city:'Beszeniowa', country:'Słowacja', flag:'sk', id:38, note:'Kurs saunamistrza w marcu 2026' },
    { name:'Aquapalace Praha', city:'Čestlice', country:'Czechy', flag:'cz', id:32, note:'Wcześniejsze miejsce pracy, do 2021 roku' },
  ],
  trainer:true, trainingPhoto:'loylymasters-towels', trainingIntro:'Oferta SaunaSkillers: machanie ręcznikiem, gra aktorska, projektowanie ceremonii i warsztaty dla zespołów, także w obiekcie. Terminy ustala zespół.',
  trainingContact:{ label:'info@saunaskillers.com', url:'mailto:info@saunaskillers.com', src:SKI },
  social:{ fb:'https://www.facebook.com/saunaskillers', ig:'https://www.instagram.com/saunaskillers', www:'https://www.saunaskillers.com/' }, socialNote:'Konta zespołu SaunaSkillers',
  links:[ { label:'Podcast Steam ’n Soul, „The Skillers Instinct”', url:'https://sauna-wellness-update.de/en/2026/04/29/new-podcast-on-air-steam-n-soul-on-spotify-sweat-talk-connect-stories-rituals-community/' }, { label:'Rozmowa w Proženy (po czesku)', url:'https://www.prozeny.cz/clanek/zdravi-saunove-ceremonialy-jsou-zazitek-co-je-dobre-vedet-kdyz-jdete-poprve-prozradi-sauna-mistr-94655' } ],
  extraResults:[
    { tId:'aufguss-wm', year:2025, cat:'drużyna', team:true, show:'Our Fair Lady', with:'Barbora Brožová, Gábor Tapolcai' },
    { tId:'aufguss-wm', year:2025, cat:'solo', show:'What People Live By' },
    { tId:'aufguss-wm', year:2023, cat:'drużyna', team:true, place:4, points:'548,5', with:'Lukáš Luska', src:WM },
    { tId:'aufguss-wm', year:2021, cat:'solo', show:'Behind the scenes' },
    { tId:'aufguss-wm', year:2019, cat:'solo', place:3, points:'538,2', src:WM },
    { title:'Saunamasters, Masters Freestyle Aufguss', short:'Masters Freestyle', year:2025, cat:'freestyle', place:1, scope:'miedzynarodowe', src:'https://saunamasters.de/' },
    { title:'Masters Freestyle Aufguss', year:2023, cat:'freestyle', place:2, scope:'miedzynarodowe', src:INFO },
    { tId:'battle-of-gladiators', year:2024, cat:'freestyle', place:2, src:WCF },
    { tId:'mistrzostwa-czech', year:2023, cat:'solo', place:1, src:NAT }, { tId:'mistrzostwa-czech', year:2023, cat:'drużyna', team:true, place:1, with:'Lukáš Luska', src:NAT },
    { tId:'mistrzostwa-czech', year:2022, cat:'drużyna', team:true, place:2, with:'Lukáš Luska', src:NAT },
    { tId:'mistrzostwa-czech', year:2021, cat:'solo', place:1, src:NAT }, { tId:'mistrzostwa-czech', year:2021, cat:'drużyna', team:true, place:1, with:'Milan Maďar', src:NAT },
    { tId:'mistrzostwa-czech', year:2019, cat:'drużyna', team:true, place:1, with:'Eliška Blažková', src:NAT },
    { title:'Mistrzostwa Słowacji Aufguss', year:2024, cat:'solo', place:1, scope:'krajowe', src:NAT }, { title:'Mistrzostwa Słowacji Aufguss', year:2019, cat:'solo', place:1, scope:'krajowe', src:NAT },
  ],
};

/* ═════════ Maciej Piczura ═════════ */
const mp = (id, file, w, h, alt, o) => ph('maciej-piczura', id, file, w, h, alt, o);
const HZ = 'https://www.hellozdrowie.pl/uwielbiam-w-saunowaniu-to-ze-kiedy-wszyscy-sa-nago-bariery-znikaja-widac-czlowieka-nie-cialo-nie-pozory-i-to-jest-piekne-mowi-saunamistrz-maciej-piczura/', WANGA = 'https://saunawanga.pl/maciej-piczura-sauna-to-styl-zycia-nie-zawody/', ONET = 'https://wiadomosci.onet.pl/krakow/maciej-piczura-z-chocholowskich-term-zostal-saunowym-mistrzem-swiata/8cb4svc', PR4 = 'https://www.polskieradio.pl/10/4758/Artykul/3638153,Saunamistrz-Maciej-Piczura-o-sztuce-saunowania';
const piczura = {
  title:'Mistrz Świata Aufguss WM 2018 i 2022', titleSrc:WM,
  origin:'Podhale',
  roles:[ { label:'Zawodnik', on:true }, { label:'Szkoleniowiec Polskiego Towarzystwa Saunowego', on:true } ],
  cover:'red-light', portrait:'portrait-ice', wide:'wanga-fans',
  photos:[
    mp('red-light','01-hero-red-light-towel',1600,944,'Ceremonia w dużej saunie: ręcznik w locie, czerwone światło',{ cap:'Ceremonia w dużej saunie', credit:'archiwum prywatne', page:HZ, album:'ceremonie', focus:'50% 45%', focusM:'44% 50%' }),
    mp('wanga-smile','02-wanga-smile-towel',1600,875,'Uśmiech i uniesiony ręcznik w saunie eventowej Wanga',{ cap:'Modern Classic Cup Poland 2025, Wanga Sauna', credit:'Ryszard Rak / Wanga Sauna & Spa', page:WANGA, album:'ceremonie' }),
    mp('portrait-ice','12-chocholow-portrait-ice-balls',1066,1600,'Portret z uśmiechem, w rękach misa z dwiema kulami lodu',{ cap:'Kule lodu, Chochołowskie Termy', credit:'Chochołowskie Termy', page:ONET, album:'ceremonie', focus:'50% 22%', focusM:'50% 22%' }),
    mp('wanga-front','03-wanga-towel-front',1600,875,'Ręcznik na pierwszym planie, ruch w stronę obiektywu',{ cap:'Praca ręcznikiem, Wanga Sauna', credit:'Wanga Sauna & Spa', page:WANGA, album:'ceremonie' }),
    mp('chocholow-window','08-chocholow-towel-window',963,1365,'Klasyczne prowadzenie ręcznika przy piecu w Chochołowskich Termach',{ cap:'Praca ręcznikiem, Chochołowskie Termy', credit:'Chochołowskie Termy', page:ONET, album:'ceremonie' }),
    mp('wanga-stones','06-wanga-pouring-stones',1600,875,'Polewanie kamieni chochlą w żółtym świetle',{ cap:'Polewanie kamieni, Wanga Sauna', credit:'Wanga Sauna & Spa', page:WANGA, album:'ceremonie' }),
    mp('ladle-bucket','10-chocholow-ladle-copper-bucket',1066,1600,'Przelewanie wody z chochli do miedzianego wiadra',{ cap:'Chochla i miedziane wiadro, Chochołowskie Termy', credit:'Chochołowskie Termy', page:ONET, album:'ceremonie' }),
    mp('wanga-fans','05-wanga-two-fans',1600,875,'Praca dwoma wachlarzami w niebieskim świetle',{ cap:'Dwa wachlarze, Wanga Sauna', credit:'Wanga Sauna & Spa', page:WANGA, album:'ceremonie' }),
    mp('ice-stove','11-chocholow-ice-ball-stove',1066,1600,'Kula lodu na kamieniach pieca',{ cap:'Kula lodu na piecu, Chochołowskie Termy', credit:'Chochołowskie Termy', page:ONET, album:'ceremonie' }),
    mp('wanga-ladle','07-wanga-ladle-silhouette',1600,875,'Sylwetka z chochlą w niebiesko-żółtym świetle',{ cap:'Sylwetka z chochlą, Wanga Sauna', credit:'Wanga Sauna & Spa', page:WANGA, album:'ceremonie' }),
    mp('chocholow-profile','09-chocholow-towel-profile',963,1365,'Praca ręcznikiem przy kamiennej ścianie sauny w Chochołowskich Termach',{ cap:'Praca ręcznikiem, Chochołowskie Termy', credit:'Chochołowskie Termy', page:ONET, album:'ceremonie' }),
    mp('ice-ritual','13-chocholow-ice-balls-ritual',1066,1600,'Przygotowanie kul ze śniegu przy piecu',{ cap:'Kule ze śniegu, Chochołowskie Termy', credit:'Chochołowskie Termy', page:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-po-raz-kolejny-mistrzem-swiat-saunamistrzow/', album:'ceremonie' }),
    mp('orange-suit','14-orange-suit-outdoor',900,900,'Pomarańczowy kombinezon jako kostium sceniczny, ręcznik w locie',{ cap:'Kostium sceniczny w plenerze', credit:'archiwum prywatne', page:HZ, album:'kulisy' }),
    mp('wm-2022','19-aufguss-wm-2022-podium',1600,1067,'Podium Aufguss WM 2022 w Thermen Bussloo: Maciej Piczura z prawej, z dyplomem za pierwsze miejsce',{ cap:'Aufguss WM 2022, Thermen Bussloo', credit:'Ryszard Rak / Aufguss WM', page:WM, album:'turnieje' }),
    mp('trophies-bench','15-trophies-2021-bench',1200,1600,'Dwa puchary zdobyte w Czeladzi w 2021 roku',{ cap:'Puchary z Czeladzi, 2021', credit:'Ryszard Rak / Chochołowskie Termy', page:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-ii-wicemistrzem-swiata/', album:'turnieje' }),
    mp('wm-2021','18-aufguss-wm-2021-podium',1600,1067,'Podium Aufguss WM 2021 w Czeladzi: Maciej Piczura z lewej, w okularach, z dyplomem za trzecie miejsce',{ cap:'Aufguss WM 2021, Termy Rzymskie, Czeladź', credit:'Ryszard Rak / Aufguss WM', page:WM, album:'turnieje' }),
    mp('mcc-2025','04-mcc-2025-portrait',1600,917,'Portret z ręcznikiem na tle ścianki Modern Classic Cup Poland 2025',{ cap:'Modern Classic Cup Poland 2025', credit:'Ryszard Rak / Wanga Sauna & Spa', page:WANGA, album:'turnieje' }),
    mp('trophies-close','16-trophies-2021-closeup',1235,1600,'Trofea z 2021 roku: Towel Masters Show i Aufguss WM',{ cap:'The Towel Masters Show i Aufguss WM, 2021', credit:'Ryszard Rak / Chochołowskie Termy', page:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-ii-wicemistrzem-swiata/', album:'turnieje' }),
    mp('wm-2018','17-aufguss-wm-2018-trophies',1600,1067,'Puchary Aufguss WM 2018 w Satamie',{ cap:'Aufguss WM 2018, Satama', credit:'Ryszard Rak / Aufguss WM', page:WM, album:'turnieje' }),
    // dział „Spodnie na miarę”: zdjęcia od Kamila (23.12.2026). Znaków organizatorów nie usuwamy, zawodników nie podpisujemy nazwiskami
    mp('trousers-satama','31-satama-2026-trousers-detail',1040,660,'Cztery pary czerwonych spodni od pasa w dół: na bokach jasne panele z różami, zieloną ramką i metką „Designed by Maciek Piczura”',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak / Satama / Aufguss WM' }),
    mp('trousers-verona','33-verona-2025-team',1600,1067,'Drużyna w białych koszulkach i czerwonych spodniach z jasnym panelem, za nią biało-czerwona flaga',{ cap:'Reprezentacja Polski i sędzia międzynarodowy Michał Krudysz, Aquardens 2025', credit:'Aquardens Terme Verona / Aufguss WM', srcNote:'Kamil' }),
    mp('trousers-stage','32-satama-2026-stage',1360,640,'Rząd osób siedzących na scenie w czerwonych spodniach z haftowanym panelem, jedna z flagą Polski',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak / Aufguss WM 2026', srcNote:'Kamil; autor zdjęcia do ustalenia' }),
  ],
  styles:[
    { id:'show', photo:'orange-suit', desc:'Trzy rundy połączone jedną historią z morałem. Do tego kostium, rekwizyty i zapach dobrany do emocji każdej części.', src:HZ },
    { id:'freestyle', photo:'wanga-front', desc:'Sam ręcznik i muzyka, którą wybiera jury. W tej formule Maciej Piczura wygrał mistrzostwa świata The Battle of Gladiators w 2023 i 2024 roku.', src:WCF },
    { id:'modern-classic', photo:'wanga-stones', desc:'Mniej scenografii, więcej pracy z ciepłem, muzyką i zapachem.', src:WANGA },
    { id:'classic', photo:'chocholow-window', desc:'Równe rozprowadzanie ciepła ręcznikiem. Według jego słów to około 70% pracy ręcznikiem, reszta to efektowne triki.', src:HZ },
  ],
  aromaList:[
    { name:'Rumianek', scent:'chamomile', favorite:true, desc:'Na rozluźnienie. Otwierał seans „It’s too late”.', src:HZ },
    { name:'Mięta i eukaliptus', scent:'mint', desc:'Wybór na upalne dni.', src:HZ },
    { name:'Cytrusy i kwiat pomarańczy', scent:'citrus', desc:'Dla orzeźwienia.', src:HZ },
    { name:'Kawa i rozmaryn', scent:'coffee', desc:'Na pobudzenie.', src:HZ },
  ],
  aromaStory:{ title:'It’s too late', rounds:['rumianek','kawa, kardamon i czerwona pomarańcza','rozmaryn z miętą bergamotową'], src:HZ },
  quote:'Dla mnie sauna to nie tylko rywalizacja – to styl życia.', quoteSrc:{ text:'Rozmowa z Wanga Sauna & Spa, 2025', url:WANGA },
  bio:'Droga do sauny zaczęła się od pracy ratownika na basenach termalnych i jednego seansu, na który namówił przełożony. Miesiąc później przyszły kursy, potem zawody. Od tamtej pory Maciej Piczura prowadzi ceremonie na Podhalu i na wyjazdach.\n\nW 2018 roku w Satamie zdobył dwa tytuły na jednych mistrzostwach świata: indywidualnie i w drużynie z Karoliną Jarząbek. W 2022 roku w Thermen Bussloo wygrał ponownie, z seansem „It’s too late”. Ma też tytuły mistrza Polski z 2023 i 2025 roku oraz dwa zwycięstwa we freestyle’u: w 2023 i 2024 roku wygrał mistrzostwa świata The Battle of Gladiators.\n\nAutorski spektakl buduje z trzech rund, a do emocji każdej z nich dobiera osobny zapach. Część rekwizytów konstruuje samodzielnie. Szkoli saunamistrzów z uprawnieniami Polskiego Towarzystwa Saunowego.',
  bioSrc:[HZ, WM, WCF, PR4],
  aromas:'', style:'',
  venues:[
    { name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl', id:14, is_home:true, status:'unsure', photo:true, note:'Ceremonie i kursy saunamistrza' },
    { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', id:13, note:'Aufguss WM 2021, The Battle of Gladiators' },
    { name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', id:55, note:'Aufguss WM 2018' },
  ],
  extraResults:[
    { tId:'aufguss-wm', year:2022, cat:'solo', show:'It’s too late' }, { tId:'aufguss-wm', year:2021, cat:'solo', show:'Defender of Sherwood' },
    { tId:'aufguss-wm', year:2022, cat:'freestyle', catKey:'freestyle', place:1, src:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-po-raz-kolejny-mistrzem-swiat-saunamistrzow/' },
    { tId:'aufguss-wm', year:2025, cat:'solo', place:7, points:'506', src:WM },
    { tId:'battle-of-gladiators', year:2023, cat:'freestyle', place:1, src:WCF }, { tId:'battle-of-gladiators', year:2024, cat:'freestyle', place:1, src:WCF },
    { title:'The Towel Masters Show', year:2021, cat:'pokaz z ręcznikiem', place:1, scope:'miedzynarodowe', src:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-ii-wicemistrzem-swiata/' },
    { tId:'mp-aufguss-wm', year:2022, cat:'solo', place:2, src:NAT },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:6, points:'321', scope:'krajowe', src:'https://saunawanga.pl/wyniki-modern-classic-cup-poland-2025/' },
  ],
  madeToOrder:{ label:'Spodnie na miarę', short:'spodnie', was:['maciej-piczura','piczura-recznik','piczura-wachlarz','piczura-koszulka','piczura-trening'], photo:'trousers-satama', photos:['trousers-verona','trousers-stage'], desktopOnly:['trousers-stage'], details:['ladle-bucket','ice-stove'], detailsCap:'Maciej w spodniach z folkowym zdobieniem',
    intro:'Spodnie do sauny z folkowym zdobieniem na bokach. Każda para jest w całości szyta na zamówienie, a kolejne osoby trafiają tu z polecenia.',
    fact:'W spodniach od Macieja cała reprezentacja Polski wystąpiła na mistrzostwach świata w Aquardens pod Weroną (2025) i w Satamie (2026).',
    steps:[ ['Pomiar','Zaczyna się od Twoich wymiarów, bo gotowych rozmiarów nie ma.'], ['Szycie','Para powstaje dla jednej osoby, ze zdobieniem na bokach.'] ],
    ask:'Zapytaj o spodnie', src:null, srcNote:'Kamil' },
  podium:'wm-2022',
  social:{ fb:'https://www.facebook.com/maciekpiczura.aufgusstrainer/', ig:'https://www.instagram.com/maciekpiczura_aufguss_trainer/', www:null },
  links:[ { label:'TikTok', url:'https://www.tiktok.com/@maciek_piczura_aufguss' }, { label:'Rozmowa w Polskim Radiu Czwórka', url:PR4 }, { label:'Wywiad w HelloZdrowie', url:HZ } ],
  trainer:true,
  trainingIntro:'Kurs podstawowy saunamistrza z certyfikatem Polskiego Towarzystwa Saunowego: część teoretyczna, ćwiczenia z ręcznikiem, samodzielne prowadzenie rytuału i egzamin.', trainingSrc:'https://www.chocholowskietermy.pl/bez-kategorii/kurs-na-saunamistrza/',
};

/* ═════════ Dominika Szołtysek ═════════ */
const ds = (id, file, w, h, alt, o) => ph('dominika-szoltysek', id, file, w, h, alt, o);
const TY = 'https://wodnypark.tychy.pl/aktualnosci/729,dominika-szoltysek-nowa-koordynatorka-saun-ksiazecych-kolejne-sukcesy-naszej-saunamistrzyni', LODZ = 'https://wodnypark.tychy.pl/aktualnosci/730,cale-podium-dla-saun-ksiazecych-nasi-saunamistrzowie-triumfuja-w-lodzi', DOM = 'https://domiko-store.pl/o-marce/';
const szoltysek = {
  title:'Mistrzyni świata we freestyle’u, The Battle of Gladiators 2024', titleSrc:WCF, origin:'Śląsk', noun:'saunamistrzyni', brand:'domiko', brandProduct:'domiko-poncho-classic', brandFocus:'50% 24%',
  roles:[ { label:'Zawodniczka', on:true }, { label:'Koordynatorka Saun Książęcych', on:true }, { label:'Marka DOMIKO', on:true } ],
  portrait:'portrait-lake', podium:'podium-2024',   // brak zdjęć z ceremonii: styl bez zdjęcia, bez pasa na całą szerokość
  photos:[
    ds('portrait-lake','02-portrait-lake',1067,1600,'Portret w plenerze, w tle jezioro i góry',{ cap:'Portret, DOMIKO', credit:'DOMIKO', page:'https://domiko-store.pl/', album:'kulisy', focus:'57% 22%', focusM:'57% 22%' }),
    ds('podium-2024','01-world-champion-2024-podium',1600,1067,'Podium kobiet The Battle of Gladiators 2024 w Pałacu Saturna: w środku Dominika Szołtysek z medalem i dyplomem',{ cap:'The Battle of Gladiators 2024, Pałac Saturna, Czeladź', credit:'Ryszard Rak / Aufguss WCF', page:WCF, album:'turnieje' }),
    ds('podium-2023','03-pts-freestyle-2023-podium',768,1024,'Puchar PTS Freestyle 2023 w Tychach: Dominika Szołtysek z lewej, z wachlarzem',{ cap:'Puchar PTS Freestyle 2023, Tychy', credit:'Ryszard Rak / Polskie Towarzystwo Saunowe', page:'https://www.tychy.pl/2023/12/04/tyszanie-saunamistrzami-polski/', album:'turnieje' }),
    ds('event-sauna','04-saunas-ksiazece-event-sauna',1600,1067,'Sauna pokazowa w Saunach Książęcych w Tychach',{ cap:'Sauna pokazowa w Saunach Książęcych, Tychy', credit:'Wodny Park Tychy', page:'https://wodnypark.tychy.pl/atrakcje/6,strefa-saun-i-lazni-piwnych' }),   // bez albumu: ta sama sauna jest w karcie obiektu niżej
    ds('series-hammam','06-domiko-hammam-back',1066,1600,'Hammam DOMIKO w niebieskie pasy',{ cap:'Hammam DOMIKO', credit:'KONCEPTLESS dla DOMIKO', page:'https://domiko-store.pl/', focus:'50% 40%' }),
  ],
  styles:[
    { id:'freestyle', desc:'Efektowne techniki z ręcznikiem, rytm i kontakt z publicznością. W tej formule zdobyła mistrzostwo świata w 2024 roku.', src:TY },
    { id:'towel-battle', desc:'Bezpośrednie starcia w systemie pucharowym: trudność techniki, płynność, muzykalność i rozprowadzanie ciepła.', src:LODZ },
  ],
  brandQuote:{ text:'Szycie pojawiło się w moim życiu zupełnym przypadkiem', src:{ text:'Historia marki DOMIKO', url:DOM } },
  bio:'Dominika Szołtysek prowadzi ceremonie w Saunach Książęcych w Tychach. Od listopada 2026 koordynuje pracę całej strefy: seanse, wydarzenia i ofertę ceremonii.\n\nNa zawodach startuje we freestyle’u, gdzie liczy się technika, rytm i kontakt z publicznością. W 2024 roku wygrała w Czeladzi mistrzostwa świata The Battle of Gladiators, a w 2026 roku mistrzostwa Polski z tej samej serii i Puchar Polski PTS Freestyle przed własną publicznością.\n\nSzyje też odzież i akcesoria do sauny pod marką DOMIKO. Sięga po len, bawełnę i wiskozę, a wiele rzeczy robi na zamówienie: z wybranym wzorem, kolorem albo haftem.',
  bioSrc:[TY, WCF, DOM], aromas:'', style:'',
  venues:[
    { name:'Wodny Park Tychy', city:'Tychy', country:'Polska', flag:'pl', id:4, is_home:true, photo:true, note:'Sauny Książęce, koordynatorka strefy' },
    { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', id:13, note:'The Battle of Gladiators' },
    { name:'Destresso', city:'Łódź', country:'Polska', flag:'pl', id:23, note:'Turniej o Puchar Destresso 2026' },
    { name:'Infinit Sen', city:'Senohraby', country:'Czechy', flag:'cz', id:34, note:'Masters Freestyle Aufguss, luty 2027' },
  ],
  extraResults:[
    { tId:'battle-of-gladiators', year:2024, cat:'freestyle, kobiety', place:1, src:WCF },
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2026, cat:'freestyle, kobiety', catKey:'pl', place:1, scope:'krajowe', src:TY },
    { tId:'puchar-polski-aufguss', year:2026, cat:'kobiety', place:1, src:'https://wodnypark.tychy.pl/aktualnosci/728,podwojny-sukces-naszych-saunamistrzow-w-pucharze-polski-pts-freestyle' },
    { title:'Turniej o Puchar Destresso', year:2026, cat:'freestyle', place:2, sub:'Łódź', scope:'krajowe', src:LODZ },
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: play-offy', year:2025, cat:'freestyle, kobiety', catKey:'playoff', place:4, scope:'miedzynarodowe', src:'https://aufguss-wcf.com/index.php/history/playoff-2025-results/' },
    { award:true, year:2023, text:'Finał VI Pucharu PTS Freestyle 2023 w Tychach. Finał zamieniono na wspólny pokaz z Sebastianem Dziurskim, bez pierwszego i drugiego miejsca', src:'https://www.tychy.pl/2023/12/04/tyszanie-saunamistrzami-polski/' },
  ],
  social:{ fb:'https://www.facebook.com/domikostorepl', ig:'https://www.instagram.com/domiko_store.pl/', www:'https://domiko-store.pl/' }, socialNote:'Konta marki DOMIKO',
  links:[ { label:'Wodny Park Tychy o nowej koordynatorce Saun Książęcych', url:TY } ],
};

/* ═════════ Radosław Sieraj ═════════ */
const rs = (id, file, w, h, alt, o) => ph('radoslaw-sieraj', id, file, w, h, alt, o);
const SJ = 'https://sieraj.pl/radoslaw-sieraj-szkoleniowiec-z-pasja/', SJH = 'https://sieraj.pl/', ST1 = 'https://www.supertydzien.pl/artykul/19310,chelm-sieraj-zostal-wicemistrzem-swiata-to-kolejny-swietny-wynik-naszego-saunamistrza-zdjecia', PCH = 'https://parkwodnychelm.pl/artykuly/mamy-najlepszego-saunamistrza-w-polsce', W26 = 'https://saunawanga.pl/saunamistrzowie-o-wystepach-podczas-kwalifikacji-the-battle-of-gladiators/';
const sieraj = {
  title:'Wicemistrz świata we freestyle’u, The Battle of Gladiators 2023, założyciel Akademii Bułgara', titleSrc:WCF, origin:'Lubelskie', brand:'sieraj', brandProduct:'sieraj-spodnie-do-sauny',
  roles:[ { label:'Zawodnik', on:true }, { label:'Szkoleniowiec, Akademia Bułgara', on:true }, { label:'Marka Sieraj', on:true } ],
  cover:'ice-hammer', portrait:'patterned-wall', podium:'legionaries', wide:'garden',
  photos:[
    rs('ice-hammer','01-hero-ice-hammer-colosseum',1440,1066,'Okrągła sauna w Pałacu Saturna: uniesiony drewniany młot, w powietrzu woda i lód',{ cap:'Pałac Saturna, Czeladź', credit:'Ryszard Rak', page:SJ, album:'ceremonie', focus:'50% 62%', focusM:'74% 60%' }),
    rs('green-light','02-green-light-towel',1600,1067,'Praca z ręcznikiem w zielonym i fioletowym świetle',{ cap:'Praca z ręcznikiem', credit:'sieraj.pl', page:SJH, album:'ceremonie' }),
    rs('two-towels','03-two-towels-sauna',1600,1067,'Dwa ręczniki w powietrzu w saunie z zielonym światłem',{ cap:'Praca z dwoma ręcznikami', credit:'sieraj.pl', page:'https://sieraj.pl/reczniki-dla-saunamistrza/', album:'ceremonie' }),
    rs('stones-turquoise','07-sauna-stones-turquoise',1200,1600,'Turkusowe światło w saunie: z przodu kamienie na piecu, w głębi Radosław Sieraj z ręcznikiem',{ cap:'Ceremonia w turkusowym świetle', credit:'sieraj.pl', page:SJH, album:'ceremonie' }),
    rs('side-swing','04-towel-side-swing',1600,1196,'Boczny zamach ręcznikiem w plenerze',{ cap:'Boczny zamach w plenerze', credit:'sieraj.pl', page:SJH, album:'ceremonie' }),
    rs('garden','06-towel-throw-garden',1600,1067,'Rzut ręcznikiem w ogrodzie przy basenie',{ cap:'Rzut ręcznikiem w ogrodzie', credit:'sieraj.pl', page:SJH, album:'ceremonie', focus:'50% 0%' }),
    rs('gladiators-2023','14-gladiators-2023-arms-wide',1530,1149,'The Battle of Gladiators 2023 w Pałacu Saturna: rozłożone ramiona, strój gladiatora',{ cap:'The Battle of Gladiators 2023, Pałac Saturna, Czeladź', credit:'Ryszard Rak', page:ST1, album:'turnieje' }),
    rs('legionaries','15-gladiators-2023-legionaries',1530,1021,'The Battle of Gladiators 2023: Radosław Sieraj i trzy osoby w strojach legionistów',{ cap:'The Battle of Gladiators 2023, z legionistami', credit:'Ryszard Rak', page:ST1, album:'turnieje' }),
    rs('wm-2021','16-aufguss-wm-2021-medal',1600,1067,'Aufguss WM 2021 w Czeladzi: wręczenie medalu na scenie',{ cap:'Aufguss WM 2021, Czeladź', credit:'Ryszard Rak / Chełmski Park Wodny', page:'https://parkwodnychelm.pl/artykuly/radek-sieraj-w-finale-mistrzostw-swiata-saunamistrzow', album:'turnieje' }),
    rs('training-circle','17-training-towel-circle',1400,788,'Szkolenie: prowadzący pokazuje rzut ręcznikiem, uczestnicy ćwiczą w kręgu',{ cap:'Szkolenie z pracy ręcznikiem', credit:'sieraj.pl', page:'https://sieraj.pl/kursy/', album:'szkolenia' }),
    rs('patterned-wall','09-portrait-patterned-wall',1280,1280,'Portret z ręcznikiem Sieraj na tle ściany w czarno-biały wzór',{ cap:'Portret, Wanga Sauna & Spa', credit:'Wanga Sauna & Spa', page:'https://saunawanga.pl/wydarzenia/mistrzowska-noc-saunowa-radoslaw-sieraj/', album:'kulisy', focus:'50% 22%', focusM:'50% 22%' }),
    rs('black-white','08-portrait-black-white',1600,1067,'Czarno-biały portret na czarnym tle',{ cap:'Portret, Wanga Sauna & Spa', credit:'Wanga Sauna & Spa', page:W26, album:'kulisy' }),
    rs('studio','18-studio-towel',1067,1600,'Zdjęcie studyjne: ręcznik i spodnie z haftem Sieraj',{ cap:'Ręcznik i spodnie Sieraj', credit:'sieraj.pl', page:SJ, album:'kulisy', focus:'50% 30%' }),
    rs('hills','10-portrait-hills',1200,1600,'Portret na tle wzgórz i rzeki',{ cap:'Portret w plenerze', credit:'Chełmski Park Wodny', page:PCH, album:'kulisy' }),
    rs('overhead','05-towel-overhead-wide',1600,900,'Ręcznik nad głową, wzrok w górę',{ cap:'Ręcznik nad głową', credit:'sieraj.pl', page:SJH, album:'ceremonie' }),
  ],
  styles:[
    { id:'freestyle', photo:'green-light', desc:'Rzuty i przejścia ręcznikiem w rytm muzyki, bez gotowego scenariusza. W tej formule zdobył wicemistrzostwo świata w 2023 roku.', src:WCF },
    { id:'music', photo:'two-towels', desc:'Ruch idzie za utworem: płynne przejścia, dobór piosenek i synchronizacja z melodią. Tego samego uczy na kursie zaawansowanym.', src:'https://sieraj.pl/kursy/kurs-zaawansowany-dla-saunamistrzow/' },
    { id:'classic', photo:'stones-turquoise', desc:'Spokojna ceremonia bez technik show. W tej kategorii wygrał PTS Classic 2022 w Rudzie Śląskiej.', src:PCH },
    { id:'towel-battle', photo:'gladiators-2023', desc:'Walka jeden na jednego z dogrywkami. W czerwcu 2026 wygrał, jak sam liczy, szesnastą dogrywkę z rzędu.', src:W26 },
  ],
  quote:'Praca z muzyką to mój konik', quoteSrc:{ text:'Opis kursu Akademii Bułgara', url:'https://sieraj.pl/zostan-saunamistrzem-dwudniowy-kurs-akademii-bulgara/' },
  bio:'Radosław Sieraj zaczynał w Chełmie, u saunamistrza Dawida Bochena. Seanse prowadzi od około dziesięciu lat, a w 2023 roku został wicemistrzem świata we freestyle’u: finał mistrzostw świata The Battle of Gladiators z Maciejem Piczurą rozstrzygnęła dogrywka.\n\nZałożył Akademię Bułgara i uczy zarówno osoby bez doświadczenia, jak i pracujących saunamistrzów. Skończył wychowanie fizyczne na AWF w Białej Podlaskiej, więc trudny ruch rozkłada na proste etapy. Zamiast gotowego schematu pomaga znaleźć własny styl, a po kursie dalej ogląda nagrania i poprawia technikę.\n\nPod nazwą Sieraj prowadzi sklep z ręcznikami do aufgussu, wachlarzami i odzieżą do sauny. Ręczniki zaprojektował sam, a obecny model Pro powstał dopiero przy czwartym podejściu.',
  bioSrc:[ST1, SJ, 'https://www.kronikatygodnia.pl/artykul/50967,gorace-wieczory-w-hrubieszowie-wrecz-uzalezniaja-saunamistrz-wyjasnia-zasady'], aromas:'', style:'',
  venues:[
    { name:'Pływalnia Fala', city:'Hrubieszów', country:'Polska', flag:'pl', free:true, is_home:true, status:'unsure', note:'Seanse cztery razy w miesiącu, według rozmowy z grudnia 2025' },
    { name:'Rzeka Miodu', city:'Kałuże', country:'Polska', flag:'pl', id:3, note:'Campy Bułgara i kursy' },
    { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', id:13, note:'The Battle of Gladiators, Aufguss WM 2021' },
    { name:'Wanga Sauna & Spa', city:'Bąkowo', country:'Polska', flag:'pl', id:29, note:'Mistrzowska Noc Saunowa w czerwcu 2026' },
    { name:'Sommer Residence Hotel & SPA', city:'Kuniów', country:'Polska', flag:'pl', id:1, note:'Szkolenie zaawansowane w grudniu 2026' },
    { name:'Park Wodny Trzy Fale Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5, note:'Szkolenie z ręcznika i wachlarza, styczeń 2027' },
    { name:'MJUS World Resort & Thermal Park', city:'Körmend', country:'Węgry', flag:'hu', id:115, note:'Szkolenie zaawansowane, maj 2027' },
  ],
  extraResults:[
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2026, cat:'freestyle, mężczyźni', catKey:'pl', place:1, scope:'krajowe', unsure:true, src:null, srcNote:'Kamil' },   // Kamil, 23.12.2026: „to obecny Mistrz Polski Gladiatorów”; strony z wynikami finału nie znaleziono
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski, kwalifikacje', year:2026, cat:'freestyle, mężczyźni', catKey:'kwal', place:2, scope:'krajowe', src:'https://saunawanga.pl/jeremi-dygas-i-paulina-reszke-zwyciezcami-kwalifikacji/' },
    { tId:'battle-of-gladiators', year:2023, cat:'freestyle, mężczyźni', place:2, src:WCF },
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: play-offy', year:2025, cat:'freestyle, mężczyźni', catKey:'playoff', place:3, scope:'miedzynarodowe', src:'https://aufguss-wcf.com/index.php/history/playoff-2025-results/' },
    { title:'Mistrzostwa Polski Freestyle', year:2024, cat:'freestyle', place:1, scope:'krajowe', src:SJ },
    { tId:'mp-pts-classic', title:'Mistrzostwa Polski PTS Classic', year:2022, cat:'ceremonia klasyczna', place:1, sub:'Ruda Śląska', scope:'krajowe', src:PCH },
    { tId:'aufguss-wm', year:2021, cat:'drużyna', team:true, place:7, with:'Mateusz Kupiński', src:'https://parkwodnychelm.pl/artykuly/radek-sieraj-w-finale-mistrzostw-swiata-saunamistrzow' },
  ],
  social:{ fb:'https://www.facebook.com/profile.php?id=100002030845157', ig:'https://www.instagram.com/radoslaw_sieraj', www:'https://sieraj.pl/' },
  links:[ { label:'Rozmowa w Kronice Tygodnia', url:'https://www.kronikatygodnia.pl/artykul/50967,gorace-wieczory-w-hrubieszowie-wrecz-uzalezniaja-saunamistrz-wyjasnia-zasady' }, { label:'Wypowiedzi po kwalifikacjach w Wanga Sauna & Spa', url:W26 } ],
  partnerships:[ { brand:'Bassau', paid:null, desc:'Aromaterapia i rytuały zapachowe na Campie Bułgara VI, 10–⁠14 marca 2027.', eventId:808, src:'https://sieraj.pl/kursy/akademia-bulgara/' } ],   // decyzja Kamila z 23.12.2026: sama nazwa i Camp, bez produktów, cen, logo i warunków umowy
  trainer:true, trainingPhoto:'training-circle',
  trainingIntro:'Akademia Bułgara: kurs podstawowy od zera, kurs zaawansowany z rzutami, muzyką i choreografią oraz warsztaty indywidualne. Grupa może umówić własny termin.', trainingSrc:'https://sieraj.pl/kursy/',
  trainingContact:{ label:'info@sieraj.pl', url:'mailto:info@sieraj.pl', src:'https://sieraj.pl/kontakt/' },
};

/* ═════════ Robert Sochacki ═════════ */
const so = (id, file, w, h, alt, o) => ph('robert-sochacki', id, file, w, h, alt, { credit:'Saunowy Staw', page:S21, album:'ceremonie', ...o });
const S22 = 'https://www.saunowystaw.pl/produkt/robert220325/', S21 = 'https://www.saunowystaw.pl/produkt/robert210325/', TG = 'https://parkwodny.com.pl/2025/08/25/podroz-dookola-swiata/';
const sochacki = {
  title:'Certyfikowany saunamistrz, zwycięzca edycji Sommer Hot 2024 w Turnieju Trzech Saun', titleSrc:S22,
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true } ],
  cover:'pier-bowls', portrait:'pier-portrait', noShop:true,
  photos:[
    so('pier-bowls','01-hero-pier-singing-bowls',1600,1067,'Pomost nad wodą: misy dźwiękowe, dym z ziół i Robert Sochacki w trakcie rytuału',{ cap:'Rytuał z misami dźwiękowymi', focus:'50% 58%', focusM:'66% 50%' }),
    so('pier-towel','02-pier-towel-signature',1067,1600,'Praca ręcznikiem na pomoście, na ręczniku napis „Robert S.”',{ cap:'Praca ręcznikiem na pomoście', focus:'50% 35%' }),
    so('gardener','04-gardener-costume',1200,1600,'Kostium ogrodnika z konewką i kapeluszem we wnętrzu sauny',{ cap:'Kostium ogrodnika', focus:'50% 25%' }),
    so('pier-portrait','03-pier-portrait-towel',1067,1600,'Portret z uśmiechem i ręcznikiem na pomoście',{ cap:'Portret na pomoście', focus:'50% 20%', focusM:'50% 20%' }),
    so('wanderer','05-wanderer-snow',720,1080,'Strój wędrowca z kijem i stożkowym kapeluszem, śnieg',{ cap:'Strój wędrowca' }),
  ],
  styles:[
    { id:'show', photo:'pier-towel', desc:'Kostium, humor i pantomima. „Ekspresem po Europie” to kolejowa podróż malarza opowiedziana bez słów.', src:S22 },
    { id:'relax', desc:'Spokojne zakończenie wieczoru: „Wędrowiec i woda” oraz „Ogrodnik i magiczna furtka”.', src:S21 },
    { id:'hot', desc:'Gorące, satyryczne seanse. „W marcu jak w garncu” wygrał edycję Sommer Hot 2024.', src:S22 },
    { id:'banya', desc:'Rytuały o ogniu i oczyszczeniu: „Historia ognia” i „Jaćwieski rytuał oczyszczenia”.', src:S21 },
  ],
  signatureShows:[
    { name:'Ekspresem po Europie', style:'show', src:S22 }, { name:'W marcu jak w garncu', style:'hot', src:S22 }, { name:'Jaćwieski rytuał oczyszczenia', style:'banya', src:S22 }, { name:'Wędrowiec i woda', style:'relax', src:S22 },
    { name:'Wiosenne amory', style:'show', src:S21 }, { name:'Z ręcznikiem przez świat', style:'hot', src:S21 }, { name:'Historia ognia', style:'banya', src:S21 }, { name:'Ogrodnik i magiczna furtka', style:'relax', src:S21 },
    { name:'Podróż kulinarna Roberta Makłowicza', src:TG }, { name:'Podróż kolejowa po znanych europejskich kawiarniach', src:TG }, { name:'Podróż do magicznego ogrodu', style:'relax', src:TG },
  ],
  bio:'Robert Sochacki prowadzi seanse show, hot, banya i relaks. W 2025 roku Saunowy Staw przedstawiał go jako certyfikowanego saunamistrza z pięcioletnim stażem.\n\nKażdy seans jest osobną opowieścią z przesłaniem. Malarz jedzie pociągiem przez kawiarnie Europy, wędrowiec czeka nad jeziorem, aż woda się oczyści, a ogrodnik szuka magicznego ziela. Zapachy, muzyka, strój i rekwizyty mają do siebie pasować.\n\nW Turnieju Trzech Saun zajął pierwsze miejsce w edycji Sommer Hot 2024 i trzecie w finale 2023. Bywa gościem nocy saunowych: w Saunowym Stawie, Parku Wodnym w Tarnowskich Górach i Hotelu Azzun.',
  bioSrc:[S22, S21, TG], aromas:'', style:'',
  venues:[
    { name:'Saunowy Staw', city:'Leśno', country:'Polska', flag:'pl', id:2, note:'Dwa wieczory specjalne w marcu 2025' },
    { name:'Park Wodny Tarnowskie Góry', city:'Tarnowskie Góry', country:'Polska', flag:'pl', id:15, note:'Gość Nocy Saunowej we wrześniu 2025' },
    { name:'Hotel Azzun Orient SPA & Wellness', city:'Kromerowo', country:'Polska', flag:'pl', id:7, note:'Noce saunowe w lutym i kwietniu 2024' },
    { name:'Sommer Residence Hotel & SPA', city:'Kuniów', country:'Polska', flag:'pl', id:1, note:'Turniej Trzech Saun 2023 i 2024' },
  ],
  extraResults:[
    { tId:'turniej-trzech-saun', title:'Turniej Trzech Saun: Sommer Hot', year:2024, cat:'hot', catKey:'hot', place:1, show:'W marcu jak w garncu', src:S22 },
    { tId:'turniej-trzech-saun', title:'Turniej Trzech Saun: finał', year:2023, cat:'finał', catKey:'final', place:3, show:['Wędrowiec i woda','Historia ognia','Z ręcznikiem przez świat'], src:S22 },
    { tId:'turniej-trzech-saun', title:'Turniej Trzech Saun: Sommer Hot', year:2023, cat:'hot', catKey:'hot', place:3, show:'Z ręcznikiem przez świat', src:S21 },
  ],
  social:{ fb:null, ig:null, www:null },
};

/* Arek Dan (Arkadiusz Dan): rezydent dwóch obiektów, informacja od Kamila z 23.12.2026; reszta profilu czeka na dane od tej osoby */
const dan = {
  aliases:['Arkadiusz Dan'],
  venues:[
    { name:'Park Wodny "Trzy Fale" Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5, is_home:false, note:'Rezydent' },
    { name:'Suntago', city:'Wręcza', country:'Polska', flag:'pl', id:20, is_home:false, note:'Rezydent' },
  ],
};
window.AUFGUSS_PROFILES = { 'Maciej Piczura':piczura, 'Robert Zídek':zidek, 'Dominika Szołtysek':szoltysek, 'Radosław Sieraj':sieraj, 'Robert Sochacki':sochacki, 'Arek Dan':dan };
})();

/* ── Przykładowe szkolenia ──
   Szkolenie to zwykłe wydarzenie z kalendarza (type:'szkolenie'), dlatego dopisujemy je do AUFGUSS_EVENTS, a kalendarz, karta obiektu,
   profil i konto widzą tę samą listę. Daty przesuwa do przodu wspólny mechanizm w assets/aw.js. Pole training opisuje assets/aw-profile.js.
   Numery 601–699 są zarezerwowane dla szkoleń przykładowych. */
(function(){
  const E = window.AUFGUSS_EVENTS = window.AUFGUSS_EVENTS || [], lead = [{ name:'Maciej Piczura', role:'prowadzący' }];
  const add = e => { if(!E.some(x=>x.id===e.id)) E.push({ type:'szkolenie', masters:lead.map(m=>({ ...m })), rankingPoints:0, ...e }); };
  add({ id:601, title:'Aufguss od podstaw: praca z ręcznikiem i temperaturą', scope:'lokalne', start:'2026-04-11', end:'2026-04-11', time:'10:00', endTime:'17:00',
    venue:{ name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl' }, objId:14,
    desc:'Jednodniowy warsztat dla początkujących: technika machania, rozprowadzanie pary, bezpieczeństwo i pierwsze układy.',
    training:{ level:'Podstawowy' }, features:['Poziom podstawowy'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:490 }], left:6, limit:12 } });
  add({ id:602, title:'Choreografia i storytelling w ceremonii', scope:'krajowe', start:'2026-04-25', end:'2026-04-25', time:'10:00', endTime:'18:00',
    venue:{ name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl' }, objId:13,
    desc:'Budowanie dramaturgii seansu, dobór muzyki i narracji, praca sceniczna z publicznością na dużej arenie.',
    training:{ level:'Zaawansowany' }, features:['Poziom zaawansowany'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:690 }], left:3, limit:8 } });
  add({ id:603, title:'Przygotowanie do turnieju aufguss', scope:'miedzynarodowe', start:'2026-05-16', end:'2026-05-17', time:'09:00', endTime:'16:00',
    venue:{ name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de' }, objId:55,
    desc:'Intensywny kurs pod kątem startu w zawodach: regulaminy, ocena sędziowska, dopięcie autorskiego programu.',
    training:{ level:'Turniejowy' }, features:['Poziom turniejowy'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:320 }], left:2, limit:6 } });
})();

/* ── Sędziowie: role i zawody (window.AUFGUSS_JUDGES) ──
   Klucz: imię i nazwisko z AUFGUSS_PEOPLE.sedziowie. Czyta je assets/aw-judge.js (saunamaster.html) u osób, które nie mają jeszcze pełnego profilu.
   Tylko informacje zawodowe, które podała sama osoba, jej firma albo organizator zawodów. Każdy wiersz ma src. Piszemy bez form „on” i „ona”.
     bio                                      jedno, dwa zdania pod nazwiskiem
     roles:[{ t, d, src }]                    funkcje: t = funkcja albo organizacja, d = dopowiedzenie
     venues:[{ id, name, city, flag, d, src }]  związek z obiektem; id z AUFGUSS_OBJECTS, wiersz prowadzi do karty obiektu
     events:[{ y, t, d, role, id, place, src }] zawody od najnowszych; id = obiekt z mapy, place = nazwa miejsca; src może być listą
     www                                      własna strona osoby albo jej firmy */
window.AUFGUSS_JUDGES = (() => {
  const JURY = 'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/';     // ostatnia lista międzynarodowego jury z nazwiskami; obecna strona ich nie podaje
  const JURY25 = 'https://web.archive.org/web/20251101025647/https://aufguss-wm.com/about-us/jury/', JURY23 = 'https://web.archive.org/web/20230922081638/https://aufguss-wm.com/about-us/jury/';     // starsze kopie tej listy: od kiedy jest na niej dana osoba
  const WM23 = { y:'2023', t:'Finał Mistrzostw Świata Aufguss WM', d:'11–17 września', role:'Jury', id:55, place:'Satama Sauna Resort & Spa', src:'https://web.archive.org/web/20251205165707/https://www.satama-saunapark.de/uploads/attachment/file/2529/Broschuere_WM_2023_V6_low.pdf' };
  const list = (d, src) => ({ t:'Międzynarodowe jury Aufguss WM', d, src:src || JURY });
  const besenova = (y, d, t, page) => ({ y, t, d, role:'Jury', id:38, place:'Wodny Park Bešeňová', src:'https://www.besenova.com/en/activities-events/events/' + page });
  const MCC26 = role => ({ y:'2026', t:'Modern Classic Cup Poland', d:'14–15 lutego', role, id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/uczestnicy-i-sedziowie-modern-classic-cup-2026/' });
  const OSF26 = { y:'2026', t:'ÖSF Aufguss Masters', d:'12–14 czerwca', role:'Jury', id:90, place:'Alpentherme Gastein', src:'https://www.saunaforum.at/news/wertung-oesf-aufguss-masters-2026/' };
  const OSF25 = { y:'2025', t:'ÖSF Aufguss Masters', d:'Austria', role:'Jury', src:'https://www.saunaforum.at/news/die-jury-der-oesf-aufguss-masters-2025/' };
  const RO22 = { y:'2022', t:'Pierwsze mistrzostwa Rumunii w aufgussie', role:'Jury', id:106, place:'Therme Bucharest', src:'https://www.thermegroup.com/national-aufguss-championships-held-at-therme-bucharest' };
  const DE25 = 'https://www.aufgussmeisterschaft.de/ein-unvergessliches-finale-die-deutsche-aufguss-meisterschaft-2025/';
  const DE25Q = 'https://www.aufgussmeisterschaft.de/die-ersten-finalistinnen-und-finalisten-fuer-den-einzel-und-teamwettbewerb-sind-gekuert/';
  return {
    'Michał Krudysz': {
      bio:'Regularnie w jury zawodów z cyklu Mistrzostw Świata Aufguss WM: w 2022, 2024, 2025 i 2026 roku.',
      roles:[ list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]) ],
      events:[
        besenova('2026', '11–13 czerwca', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2026'),
        { y:'2026', t:'Kwalifikacje Sauna Cup', d:'eliminacje do finałów Mistrzostw Polski', role:'Szef sędziów', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/sauna-cup-2026-wyniki/' },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Komitet organizacyjny', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/sauna-herbal-cup-poland-2025-ziolowa-pasja/' },
        { y:'2025', t:'Modern Classic Cup Poland', d:'4–5 października', role:'Jury', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/finalisci-modern-classic-cup-poland-2025/' },
        besenova('2025', '29–31 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2025'),
        besenova('2024', '23–25 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2024'),
        besenova('2022', '26–28 maja', 'Słowackie kwalifikacje Aufguss WM', 'aufguss-wm-qualification'),
      ],
    },
    'Torsten Splanemann-Du Chesne': {   // o Torstenie piszemy w rodzaju męskim (Kamil, 23.12.2026)
      bio:'Współzałożyciel SATAMA Sauna Resort & SPA w Wendisch Rietz nad jeziorem Scharmützelsee (założonego w 2002 roku) oraz wiceprezes zarządu i międzynarodowy sędzia Aufguss WM.',
      roles:[
        { t:'Wiceprzewodniczący zarządu Aufguss WM', d:'Wcześniej prezes, m.in. w latach 2022–2025.', src:['https://aufguss-wm.com/team/torsten-splanemann-du-chesne/','https://web.archive.org/web/20250317020331/https://aufguss-wm.com/about-us/bureau/','https://web.archive.org/web/20220521222546/https://aufguss-wm.com/about-us/bureau/'] },
        list('W jury mistrzostw świata co najmniej od 2014 roku.', [JURY, 'https://web.archive.org/web/20140925220125/http://www.aufguss-wm.com:80/']),
      ],
      venues:[ { id:55, name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz, Niemcy', flag:'de', d:'Współzałożyciel. Przewodniczący rady nadzorczej MeineZeit Mgt. AG, spółki, do której należy m.in. Satama.', src:['https://www.satama-saunapark.de/impressum','https://www.gemeinsam-besser.com/team'] } ],
      events:[
        MCC26('Przewodniczący jury'),
        WM23,
        { y:'2014–2017', t:'Mistrzostwa Świata Aufguss WM', d:'cztery edycje z rzędu', role:'Jury', src:['https://web.archive.org/web/20181125231807/http://aufguss-wm.com:80/en/participants-2017.php','https://web.archive.org/web/20170520150143/http://aufguss-wm.com:80/en/participants-2016.php','https://web.archive.org/web/20161228042215/http://aufguss-wm.com/en/participants-2015.php','https://web.archive.org/web/20140925220125/http://www.aufguss-wm.com:80/'] },
      ],
    },
    'Kim P. Pedersen': {
      bio:'Międzynarodowe sędziowanie Aufguss WM i Sauna Herbal Cup od 2022 roku.',
      roles:[
        { t:'Aufguss WM', d:'Doradztwo: systemy sędziowania i zawody (Jury Systems & Competition Advisor). Autorstwo narzędzia Aufguss WM Jury Tool.', src:['https://aufguss-wm.com/team/kim-p-pedersen/','https://saunaakademiet.dk/kimppedersen/'] },
        list('Na liście organizatora co najmniej od 2023 roku.', [JURY, JURY23]),
        { t:'SaunaAkademiet', d:'Założenie i prowadzenie duńskiej szkoły saunagus, od 2024 roku.', src:'https://saunaakademiet.dk/kimppedersen/' },
        { t:'Duńskie Towarzystwo Saunowe', d:'Przewodniczenie w latach 2020–2024, w kadencji 2026/2027 funkcja zastępcy przewodniczącego.', src:['https://saunaakademiet.dk/kimppedersen/','https://saunaselskab.dk/om-os/'] },
      ],
      events:[
        OSF26, MCC26('Jury'),
        { y:'2025', t:'Finał mistrzostw Niemiec w aufgussie', role:'Kierowanie jednym z dwóch zespołów jury', id:55, place:'Satama Sauna Resort & Spa', src:DE25 },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Przewodniczenie jury peelingów', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/herbal/' },
        OSF25, WM23, RO22,
      ],
      www:'https://saunaakademiet.dk/kimppedersen/',
    },
    'Caroline Schraag': {
      bio:'W międzynarodowym jury Aufguss WM oraz w składach sędziowskich zawodów w Polsce, Austrii i Niemczech.',
      roles:[
        list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]),
        { t:'Romana Wellness Producten', d:'Współzałożenie firmy z wyposażeniem saun i wellness. Wcześniej, do 2014 roku, własna sauna Thermen Romana.', src:['https://romanawellnessproducten.nl/ons-team/','https://romanawellnessproducten.nl/over-ons/'] },
      ],
      events:[
        OSF26, MCC26('Jury'), OSF25,
        { y:'2025', t:'Kwalifikacje mistrzostw Niemiec w aufgussie', role:'Jury', src:DE25Q },
        { y:'2019', t:'Mistrzostwa Holandii NK Aufguss', role:'Komisja organizacyjna', src:'https://vnswb.nl/?s=schraag' },
      ],
      www:'https://romanawellnessproducten.nl/',
    },
    'Cosmin Ciric': {
      bio:'W międzynarodowym jury Aufguss WM. Na co dzień kierowanie działem wellness w Therme Bucharest.',
      roles:[
        list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]),
        { t:'Zawody krajowe Aufguss WM w Rumunii', d:'Kontakt ze strony organizatora. Najbliższy finał: 22–24 czerwca 2027.', src:'https://aufguss-wm.com/wm/national-competitions/' },
      ],
      venues:[ { id:106, name:'Therme Bucharest', city:'Săftica, Rumunia', flag:'ro', d:'Kierowanie działem wellness.', src:'https://sense4fitsummit.com/team/cosmin-ciric/' } ],
    },
    'Yvan Fermyn': {
      bio:'W jury finału mistrzostw świata 2023, mistrzostw Niemiec i Sauna Herbal Cup Poland. Ceremonie w saunie od 2011 roku, współzałożenie ekipy Sauna Wizards.',
      roles:[
        list('Na liście organizatora co najmniej od 2023 roku.', ['https://aufguss-wm.com/team/yvan-fermyn/', JURY, JURY23]),
        { t:'Sauna Wizards', d:'Współzałożenie ekipy.', src:'https://web.archive.org/web/20191014104723/https://www.saunawizards.com/o-nas/' },
        { t:'Mistrzostwo świata w ziołowych rytuałach saunowych', d:'Tytuł podaje organizator zawodów w Ikaalinen, bez roku.', src:'https://ikaalinenspa.fi/en/swimming-saunas/saunaworld/modern-classic-finnish-championship' },
        { t:'Opgietersvereniging België', d:'Kontakt z mediami i sponsorami w belgijskim stowarzyszeniu saunamistrzów.', src:'https://opgietersvereniging.be/over-ons/' },
      ],
      venues:[ { id:88, name:'Elaisa Energetic Wellness', city:'Maasmechelen, Belgia', flag:'be', d:'Autorski peeling ziołowy.', src:'https://www.elaisawellness.com/aanbod/belevingen/herbal-scrub/' } ],
      events:[
        { y:'2026', t:'Sauna Herbal Cup Poland', d:'24–25 października', role:'Kierowanie jury', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/wydarzenia/sauna-herbal-cup-2026/' },
        { y:'2026', t:'Mistrzostwa Finlandii Modern Classic', d:'4–5 września', role:'Jury', id:194, place:'Ikaalinen Spa', src:'https://ikaalinenspa.fi/en/swimming-saunas/saunaworld/modern-classic-finnish-championship' },
        { y:'2025', t:'Finał mistrzostw Niemiec w aufgussie', d:'wcześniej także kwalifikacje', role:'Kierowanie jednym z dwóch zespołów jury', id:55, place:'Satama Sauna Resort & Spa', src:[DE25, DE25Q] },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Przewodniczenie jury seansów ziołowych', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/herbal/' },
        { y:'2024', t:'Kwalifikacje mistrzostw Niemiec w aufgussie', d:'kwiecień, H2O Herford', role:'Kierowanie jury', src:'https://www.aufgussmeisterschaft.de/erste-finalisten-fuer-die-deutsche-aufguss-meisterschaft-stehen-fest/' },
        WM23,
        { y:'2023', t:'Mistrzostwa Słowacji w aufgussie', role:'Jury', id:38, place:'Wodny Park Bešeňová', src:'https://www.besenova.com/aktivity-a-eventy/majstrovstva-slovenska-v-saunovani-2023' },
        RO22,
        { y:'2013', t:'Mistrzostwa Świata Aufguss WM', role:'Start w zawodach: 5. miejsce w drużynie', src:'https://web.archive.org/web/20191014104723/https://www.saunawizards.com/o-nas/' },
      ],
    },
    'Jacek Kulawik': {
      bio:'W zespole sędziowskim przy Polskim Towarzystwie Saunowym oraz w jury zawodów w Austrii i na Słowacji.',
      roles:[ { t:'Zespół sędziowski przy Polskim Towarzystwie Saunowym', d:'Zawody według zasad Aufguss WM, PTS Classic i Sauna Herbal Cup.', src:'https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu' } ],
      events:[
        { y:'2026', t:'FAN Masters', d:'5–6 grudnia', role:'W zapowiedzianym składzie sędziowskim', id:3, place:'Rzeka Miodu', src:'https://naturalharmony.pl/fanmasters-sedziowie/' },
        OSF26,
        { y:'2026', t:'Finał austriackiego Modern Classic Cup', d:'11 czerwca', role:'Jury', id:90, place:'Alpentherme Gastein', src:'https://www.saunaforum.at/news/die-jury/' },
        besenova('2024', '23–25 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2024'),
      ],
    },
  };
})();
