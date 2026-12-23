/* Ludzie i organizacje aufguss.world (społeczność + partnerzy) — jedno źródło dla strony głównej,
   wyszukiwarki, profili i newslettera. Docelowo z backendu (profiles + user_roles).
   rank: numer rangi 1–10 (rzymska cyfra na tabliczce), rankLabel: nazwa rangi.
   flag: kod ISO kraju (flagcdn), photo: ścieżka do portretu 4:5 albo null (pole „Zdjęcie wkrótce").
   note: tylko to, co wynika z wyników w data/tournaments-data.js.
   www, fb, ig: prawdziwy adres organizacji albo null (wtedy nie ma ikony). Adresów zastępczych tu nie wpisujemy.
   href: własna strona w portalu (blog, turniej, grupa) albo null; hrefLabel: podpis linku, domyślnie „Zobacz blog”.
   W tym pliku są też: AUFGUSS_PROFILES (rozszerzone profile saunamistrzów, jedno źródło dla konta i profilu publicznego)
   i przykładowe szkolenia dopisywane do kalendarza (AUFGUSS_EVENTS). */
window.AUFGUSS_PEOPLE = {
  saunamistrzowie: [
    { name:'Maciej Piczura', country:'Polska', flag:'pl', rank:10, rankLabel:'Pro Master', note:'Mistrz Świata', photo:'../assets/saunamaster-maciej.jpg', href:'saunamaster.html' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', rank:10, rankLabel:'Pro Master', note:'Zwycięzca The Battle of Gladiators 2025', photo:null },
    { name:'Lukas Weber', country:'Niemcy', flag:'de', rank:10, rankLabel:'Pro Master', note:'3. miejsce w The Battle of Gladiators 2025', photo:null },
    { name:'Arek Dan', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Mistrz Polski PTS Classic 2025', photo:null },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Wicemistrz Polski PTS Classic 2025', photo:null },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Petra Nováková', country:'Czechy', flag:'cz', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null },
    { name:'Tomasz Kowal', country:'Polska', flag:'pl', rank:4, rankLabel:'Advanced', note:'Rezydent', photo:null },
  ],
  sedziowie: [
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'Sędzia WCF', photo:null },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', badge:'Sędzia WAC', photo:null },
    { name:'Tomasz Kowal', country:'Polska', flag:'pl', badge:'Sędzia PTS', photo:null },
    { name:'Lars Andersson', country:'Szwecja', flag:'se', badge:'Sędzia międzynarodowy', photo:null },
    { name:'Petra Nováková', country:'Czechy', flag:'cz', badge:'Sędzia krajowy', photo:null },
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
    bio:'26-letni saunamistrz rodem z Cichego na Podhalu, na co dzień związany z obiektem Chochołowskie Termy. Jeden z najbardziej rozpoznawalnych zawodników polskiej i międzynarodowej sceny aufguss. Zamienił rytuał z ręcznikiem w widowisko, które łączy choreografię, muzykę i opowieść.\n\nMistrz Świata Aufguss, wielokrotny medalista turniejów rangi światowej i zwycięzca Mistrzostw Polski PTS Classic 2024. Jako Aufguss Master Trainer prowadzi warsztaty, na których pomaga kolejnym saunamistrzom wejść na arenę międzynarodową. Powtarza, że sauna to przede wszystkim styl życia i kontakt z drugim człowiekiem.',
    aromas:'Cedr syberyjski, mięta pieprzowa, pomarańcza z imbirem',
    style:'Freestyle, Modern Classic',
    tournament:{ id:'battle-of-gladiators', venue:'Termy Rzymskie', city:'Czeladź' },
    venues:[
      { name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl', is_home:true, note:'Rezydent: ceremonie autorskie i noce aufguss' },
      { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', is_home:false, note:'Turnieje i szkolenia' },
      { name:'Satama Sauna Resort', objectName:'SATAMA SAUNA RESORT & SPA', city:'Wendisch-Rietz', country:'Niemcy', flag:'de', is_home:false, note:'Szkolenia' },
    ],
    extraResults:[
      { year:2022, title:'Aufguss WM', tId:'aufguss-wm', sub:'Mistrz Świata Aufguss WM, Thermen Bussloo, Voorst', place:1 },
      { year:2022, title:'Mistrzostwa Polski Saunamistrzów', sub:'Wicemistrz i Nagroda Publiczności', place:2 },
      { year:2025, title:'Modern Classic Cup Poland', sub:'Polska', place:6 },
    ],
    other:['Uczestnik programu „Mam Talent” (TVN)'],
    social:{ fb:null, ig:null, www:null },
    trainer:true,
    trainingIntro:'Maciej jako Aufguss Master Trainer prowadzi warsztaty i szkolenia dla saunamistrzów: od podstaw pracy z ręcznikiem po przygotowanie do turniejów.',
    albums:[
      { title:'Ceremonie autorskie', scope:'lokalne', venue:'Chochołowskie Termy', example:true,
        photos:['../assets/photos/demo-szkolenie.jpg','../assets/photos/demo-p-wachlarz.jpg','../assets/photos/demo-recznik-wiadro.jpg','../assets/photos/demo-lawa-recznik.jpg'] },
      { title:'The Battle of Gladiators 2024', scope:'miedzynarodowe', venue:'Termy Rzymskie, Czeladź', href:'tournaments.html?t=battle-of-gladiators', photos:[] },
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
    venue:{ name:'Satama Sauna Resort', city:'Wendisch-Rietz', country:'Niemcy', flag:'de' }, objId:55,
    desc:'Intensywny kurs pod kątem startu w zawodach: regulaminy, ocena sędziowska, dopięcie autorskiego programu.',
    training:{ level:'Turniejowy' }, features:['Poziom turniejowy'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:320 }], left:2, limit:6 } });
})();
