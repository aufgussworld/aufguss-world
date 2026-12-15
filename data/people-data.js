/* Ludzie i organizacje aufguss.world (społeczność + partnerzy) — jedno źródło dla strony głównej,
   wyszukiwarki, profili i newslettera. Docelowo z backendu (profiles + user_roles).
   rank: numer rangi 1–10 (rzymska cyfra na tabliczce), rankLabel: nazwa rangi.
   flag: kod ISO kraju (flagcdn), photo: ścieżka do portretu 4:5 albo null (pole „Zdjęcie wkrótce"). */
window.AUFGUSS_PEOPLE = {
  saunamistrzowie: [
    { name:'Maciej Piczura', country:'Polska', flag:'pl', rank:10, rankLabel:'Pro Master', note:'Mistrz Świata', photo:'../assets/saunamaster-maciej.jpg', href:'saunamaster.html' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', rank:10, rankLabel:'Pro Master', note:'3× Mistrz Świata', photo:null },
    { name:'Lukas Weber', country:'Niemcy', flag:'de', rank:10, rankLabel:'Pro Master', note:'Mistrz kraju 2023', photo:null },
    { name:'Arek Dan', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Rezydent 3 obiektów', photo:null },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Finalista MP', photo:null },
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
  blogerzy: [
    { name:'Wojciech Kadź', country:'Polska', flag:'pl', badge:'Bloger', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Ilona Brzoza', country:'Polska', flag:'pl', badge:'Recenzentka', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'Sędzia i bloger', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Lars Andersson', country:'Szwecja', flag:'se', badge:'Sędzia i bloger', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', badge:'Recenzentka', photo:null, href:'blog.html?blog=wojciech-kadz' },
  ],
  organizatorzy: [
    { name:'Polskie Towarzystwo Saunowe', short:'PTS', country:'Polska', flag:'pl', badge:'Organizator turniejów', desc:'Mistrzostwa Polski i cykl PTS Classic. Federacja saunamistrzów i obiektów.', href:'blog.html?blog=pts', www:'https://example.com', fb:'https://facebook.com', ig:'https://instagram.com' },
    { name:'Aufguss-WM', short:'WM', country:'Niemcy', flag:'de', badge:'Organizator turniejów', desc:'Mistrzostwa Świata Aufguss, najbardziej prestiżowy turniej w kalendarzu.', href:'blog.html?blog=pts', www:'https://example.com', fb:'https://facebook.com', ig:'https://instagram.com' },
    { name:'VNSWB', short:'VN', country:'Holandia', flag:'nl', badge:'Organizator turniejów', desc:'Holenderska federacja saunowa, turnieje rangi krajowej i międzynarodowej.', href:'blog.html?blog=pts', www:'https://example.com', fb:'https://facebook.com', ig:null },
  ],
  projekty: [
    { name:'Sauna Skillers', short:'SS', country:'Polska', flag:'pl', badge:'Projekt szkoleniowy', desc:'Warsztaty i kursy aufguss dla saunamistrzów na każdym poziomie.', href:'blog.html?blog=pts', www:'https://example.com', fb:'https://facebook.com', ig:'https://instagram.com' },
    { name:'Flow Aufguss Academy', short:'FA', country:'Niemcy', flag:'de', badge:'Projekt szkoleniowy', desc:'Technika, choreografia i budowanie autorskich ceremonii.', href:'blog.html?blog=pts', www:'https://example.com', fb:null, ig:'https://instagram.com' },
    { name:'Akademia Saunamistrza', short:'AS', country:'Polska', flag:'pl', badge:'Projekt szkoleniowy', desc:'Szkolenia zawodowe dla przyszłych saunamistrzów i rezydentów obiektów.', href:'blog.html?blog=pts', www:'https://example.com', fb:'https://facebook.com', ig:'https://instagram.com' },
  ],
};
