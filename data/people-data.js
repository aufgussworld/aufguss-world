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
    { name:'Robert Zídek', country:'Czechy', flag:'cz', rank:10, rankLabel:'Pro Master', note:'Mistrz Świata Aufguss WM 2021 i 2023', photo:null },
    { name:'Lukas Weber', country:'Niemcy', flag:'de', rank:10, rankLabel:'Pro Master', note:'Trener aufguss', photo:null },
    { name:'Arek Dan', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Trener aufguss', photo:null },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Trener aufguss', photo:null },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Petra Nováková', country:'Czechy', flag:'cz', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Tomasz Kowal', country:'Polska', flag:'pl', rank:4, rankLabel:'Advanced', note:'Rezydent', photo:null },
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
  szkoleniowcy: [
    { name:'Maciej Piczura', country:'Polska', flag:'pl', badge:'Master Trainer', photo:'../assets/saunamaster-maciej.jpg', href:'saunamaster.html' },
    { name:'Lukas Weber', country:'Niemcy', flag:'de', badge:'Master Trainer', photo:null },
    { name:'Arek Dan', country:'Polska', flag:'pl', badge:'Trener', photo:null },
    { name:'Andrea Rossi', country:'Włochy', flag:'it', badge:'Trener', photo:null },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', badge:'Trener', photo:null },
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
    { name:'Sauna Skillers', short:'SS', country:'Polska', flag:'pl', badge:'Projekt szkoleniowy', desc:'Warsztaty i kursy aufguss dla saunamistrzów na każdym poziomie.', href:null, www:null, fb:null, ig:null },
    { name:'Flow Aufguss Academy', short:'FA', country:'Niemcy', flag:'de', badge:'Projekt szkoleniowy', desc:'Technika, choreografia i budowanie autorskich ceremonii.', href:null, www:null, fb:null, ig:null },
    { name:'Akademia Saunamistrza', short:'AS', country:'Polska', flag:'pl', badge:'Projekt szkoleniowy', desc:'Szkolenia zawodowe dla przyszłych saunamistrzów i rezydentów obiektów.', href:'group.html?g=akademia-saunamistrza', hrefLabel:'Zobacz grupę', www:null, fb:null, ig:null },
  ],
};

/* ── Rozszerzone profile saunamistrzów (window.AUFGUSS_PROFILES) ──
   Klucz: imię i nazwisko z AUFGUSS_PEOPLE. Czytają je account.html (formularz „Profil publiczny”) i saunamaster.html, zawsze przez
   AWProfile.of(name) z assets/aw-profile.js, które dokłada zmiany zapisane przez właściciela konta w tej przeglądarce.
     bio                      akapity rozdzielone pustą linią
     social:{ fb, ig, www }   pełny adres własnego konta; bez niego nie ma ikony
     albums[].photos          ścieżki zdjęć z tego wydarzenia; album bez zdjęć się nie pokazuje; example:true = zdjęcia przykładowe */
window.AUFGUSS_PROFILES = {
  'Maciej Piczura': {
    origin:'Ciche, Podhale', age:'26 lat',
    roles:[ { label:'Zawodnik', on:true }, { label:'Trener aufguss (Aufguss Master Trainer)', on:true } ],
    quote:'Najważniejsze, żeby publiczność poczuła emocje, żeby był kontakt między mną a gośćmi. Sauna to styl życia, nie zawody.',
    bio:'26-letni saunamistrz rodem z Cichego na Podhalu, na co dzień związany z obiektem Chochołowskie Termy. Jeden z najbardziej rozpoznawalnych zawodników polskiej i międzynarodowej sceny aufguss. Zamienił rytuał z ręcznikiem w widowisko, które łączy choreografię, muzykę i opowieść.\n\nMistrz Świata Aufguss WM z 2018 i 2022 roku, mistrz Polski Aufguss WM z 2023 i 2025 roku. Jako Aufguss Master Trainer prowadzi warsztaty, na których pomaga kolejnym saunamistrzom wejść na arenę międzynarodową. Powtarza, że sauna to przede wszystkim styl życia i kontakt z drugim człowiekiem.',
    aromas:'Cedr syberyjski, mięta pieprzowa, pomarańcza z imbirem',
    style:'Freestyle, Modern Classic',
    tournament:{ id:'battle-of-gladiators', venue:'Termy Rzymskie', city:'Czeladź' },
    venues:[
      { name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl', is_home:true, note:'Rezydent: ceremonie autorskie i noce aufguss' },
      { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', is_home:false, note:'Turnieje i szkolenia' },
      { name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', is_home:false, note:'Szkolenia' },
    ],
    extraResults:[
      { year:2022, title:'Mistrzostwa Polski Saunamistrzów', sub:'Wicemistrz i Nagroda Publiczności', place:2 },
      { year:2025, title:'Modern Classic Cup Poland', sub:'Polska', place:6 },
    ],
    other:['Uczestnik programu „Mam Talent” (TVN)'],
    social:{ fb:null, ig:null, www:null },
    trainer:true,
    trainingIntro:'Maciej jako Aufguss Master Trainer prowadzi warsztaty i szkolenia dla saunamistrzów: od podstaw pracy z ręcznikiem po przygotowanie do turniejów.',
    albums:[
      { title:'Ceremonie autorskie', scope:'lokalne', venue:'Chochołowskie Termy', example:true,
        photos:['../assets/photos/demo-szkolenie.jpg','../assets/photos/demo-recznik-wiadro.jpg','../assets/photos/demo-lawa-recznik.jpg'] },
      { title:'The Battle of Gladiators 2026', scope:'miedzynarodowe', venue:'Termy Rzymskie, Czeladź', href:'tournaments.html?t=battle-of-gladiators', photos:[] },
      { title:'Aufguss WM, Thermen Bussloo 2022', scope:'miedzynarodowe', venue:'Voorst, Holandia', href:'tournaments.html?t=aufguss-wm', photos:[] },
    ],
    comments:true,
  },
};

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
