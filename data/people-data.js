/* Ludzie i organizacje aufguss.world (społeczność + partnerzy) — jedno źródło dla strony głównej,
   wyszukiwarki, profili i newslettera. Docelowo z backendu (profiles + user_roles).
   rank: numer rangi 1–10 (rzymska cyfra na tabliczce), rankLabel: nazwa rangi. Rangę ma na razie tylko osoba wymyślona: prawdziwym osobom
   nada ją dopiero wynik turnieju rozegranego w portalu.
   demo:true: osoba albo projekt wymyślony na potrzeby pokazu. Zwykły portal ich nie wczytuje, widać je tylko w podglądzie (AW.preview w assets/aw.js).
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
    { name:'Maciej Piczura', country:'Polska', flag:'pl', note:'Mistrz świata Aufguss WM 2018 i 2022, dwa razy mistrz The Battle of Gladiators', photo:'../assets/people/maciej-piczura/50-gold-portrait-s.webp', focus:'56% 22%', href:'saunamaster.html' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', note:'Mistrz Świata Aufguss WM 2021 i 2023', photo:'../assets/people/robert-zidek/03-portrait-towel-infinit-cup-s.webp', focus:'35% 30%' },
    { name:'David Zatočil', country:'Czechy', flag:'cz', note:'Mistrz świata freestyle 2025, wicemistrz Aufguss WM 2024', photo:'../assets/people/david-zatocil/18-saunaskillers-towel-s.webp', focus:'46% 18%' },
    { name:'Veronika Švandová', country:'Czechy', flag:'cz', note:'Wicemistrzyni świata: Aufguss WM 2021 i The Battle of Gladiators 2026', photo:'../assets/people/veronika-svandova/01-gladiator-sword-s.webp', focus:'52% 30%' },
    { name:'Dorota Stefańska', aka:['Dorota Doriss Stefańska','Dorota „Doriss” Stefańska','Doriss Stefańska','Doriss'], country:'Polska', flag:'pl', note:'Mistrzyni Polski Aufguss 2026', photo:'../assets/people/doriss-stefanska/18-top-hat-ice-balls-s.webp', focus:'56% 30%' },
    { name:'Arek Dan', country:'Polska', flag:'pl', note:'Rezydent Suntago i Trzech Fal', photo:null },
    { name:'Jakub Jakonis', country:'Polska', flag:'pl', note:'Wicemistrz Polski Aufguss WM 2026', photo:null },   // aufguss-wm.com; zdjęcia z podpisem jeszcze nie ma
    { name:'Martyna Rajca', country:'Polska', flag:'pl', note:'Mistrzyni Polski we freestyle’u, The Battle of Gladiators 2025', photo:'../assets/people/martyna-rajca/02-portrait-trzy-fale-s.webp', focus:'43% 28%' },
    { name:'Szymon Gilarski', aka:['Szymon „Buba” Gilarski','Szymon Buba Gilarski'], country:'Polska', flag:'pl', note:'Wicemistrz Polski we freestyle’u, The Battle of Gladiators 2026', photo:'../assets/people/szymon-gilarski/01-dark-portrait-helmet-s.webp', focus:'46% 28%' },
    { name:'Paulina Reszke', aka:['Paulina Reszka'], country:'Polska', flag:'pl', note:'Zwyciężczyni polskich kwalifikacji The Battle of Gladiators 2026', photo:'../assets/people/paulina-reszke/01-portrait-trzy-fale-s.webp', focus:'60% 26%' },
    { name:'Jeremi Dygas', country:'Polska', flag:'pl', note:'Zwycięzca polskich kwalifikacji The Battle of Gladiators 2026', photo:'../assets/people/jeremi-dygas/02-portrait-trzy-fale-s.webp', focus:'46% 26%' },   // saunawanga.pl, trzyfale.slupsk.pl i radom-spa.pl
    { name:'Dominika Szołtysek', country:'Polska', flag:'pl', note:'Mistrzyni świata we freestyle’u, The Battle of Gladiators 2024', photo:'../assets/people/dominika-szoltysek/02-portrait-lake-s.webp' },
    { name:'Radosław Sieraj', country:'Polska', flag:'pl', note:'Wicemistrz świata we freestyle’u, The Battle of Gladiators 2023', photo:'../assets/people/radoslaw-sieraj/09-portrait-patterned-wall-s.webp' },
    { name:'Robert Sochacki', country:'Polska', flag:'pl', note:'Zwycięzca finału Turnieju Trzech Saun 2025', photo:'../assets/people/robert-sochacki/03-pier-portrait-towel-s.webp' },
    { name:'Piotr Sobik', country:'Polska', flag:'pl', note:'Mistrz świata Sauna Herbal Cup 2025 i 2026', photo:'../assets/people/piotr-sobik/02-portrait-garden-s.webp', focus:'40% 30%' },
    { name:'Szymon Zaworski', country:'Polska', flag:'pl', note:'Mistrz Polski PTS Classic 2024', photo:'../assets/people/szymon-zaworski/06-portrait-pine-forest-s.webp', focus:'49% 25%' },
    { name:'Julia Biaduń', aka:['Julia Aleksandra Biaduń'], country:'Polska', flag:'pl', note:'Saunamistrzyni w Wanga Sauna & Spa', photo:'../assets/people/julia-biadun/01-portrait-mural-s.webp', focus:'46% 22%' },   // praca w obiekcie i osoba na zdjęciu: źródło: Kamil, 23.12.2026
    { name:'Mirah Burmann', country:'Niemcy', flag:'de', note:'Zwyciężczyni rytuału ziołowego, Sauna Herbal Cup 2025', photo:'../assets/people/mirah-burmann/02-whisks-s.webp', focus:'50% 60%' },   // saunamistrzyni: Kamil, 26.12.2026; wynik: saunaherbalcup.eu/shc-2025
    { name:'Erwin Grijsen', aka:['Ervin Grijsen'], country:'Holandia', flag:'nl', note:'Wicemistrz świata Sauna Herbal Cup 2025', photo:'../assets/people/erwin-grijsen/00-portrait-s.webp', focus:'46% 45%' },
    // osoby wymyślone: tylko w podglądzie
    { name:'Lukas Weber', country:'Niemcy', flag:'de', rank:10, rankLabel:'Pro Master', note:'Trener aufguss', photo:null, demo:true },
    { name:'Hubert Halny', country:'Polska', flag:'pl', rank:7, rankLabel:'Steam Expert', note:'Rezydent', photo:null, demo:true },
    { name:'Andrea Rossi', country:'Włochy', flag:'it', rank:7, rankLabel:'Steam Expert', note:'Trener aufguss', photo:null, demo:true },
    { name:'Marek Grzenia', country:'Polska', flag:'pl', rank:4, rankLabel:'Advanced', note:'Rezydent', photo:null, demo:true },
    { name:'Sanne de Vries', country:'Holandia', flag:'nl', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null, demo:true },
    { name:'Petra Nováková', country:'Czechy', flag:'cz', rank:4, rankLabel:'Advanced', note:'Rezydentka', photo:null, demo:true },
    { name:'Tomasz Kowal', country:'Polska', flag:'pl', rank:4, rankLabel:'Advanced', note:'Rezydent', photo:null, demo:true },
  ],
  sedziowie: [
    // same prawdziwe osoby, sprawdzone 23.12.2026: research/saunamistrzowie/SEDZIOWIE.md. photo: portret osoby na kafelek (Kamil, 26.12.2026); pozostałe zdjęcia są w AUFGUSS_JUDGES.
    { name:'Michał Krudysz', country:'Polska', flag:'pl', badge:'Sędzia międzynarodowy Aufguss WM', photo:'../assets/people/michal-krudysz/00-tile.webp', real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Torsten Splanemann-Du Chesne', aka:['Torsten Du Chesne'], country:'Niemcy', flag:'de', badge:'Wiceprezes i sędzia Aufguss WM', photo:'../assets/people/torsten-splanemann-du-chesne/01-portrait-aufguss-wm-s.webp', focus:'50% 20%', real:true, src:'https://aufguss-wm.com/team/torsten-splanemann-du-chesne/' },
    { name:'Kim P. Pedersen', aka:['Kim Pedersen'], country:'Dania', flag:'dk', badge:'Sędzia międzynarodowy Aufguss WM', photo:'../assets/people/kim-p-pedersen/01-portrait-oesf-s.webp', focus:'45% 20%', real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Caroline Schraag', country:'Holandia', flag:'nl', badge:'Sędzia międzynarodowy Aufguss WM', photo:'../assets/people/caroline-schraag/00-tile.webp', real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Cosmin Ciric', country:'Rumunia', flag:'ro', badge:'Sędzia międzynarodowy Aufguss WM', photo:'../assets/people/cosmin-ciric/02-portrait-s.webp', focus:'50% 15%', real:true, src:'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/' },
    { name:'Yvan Fermyn', aka:['Yvan Fermin'], country:'Belgia', flag:'be', badge:'Sędzia międzynarodowy Aufguss WM', photo:'../assets/people/yvan-fermyn/01-portrait-aufguss-wm-s.webp', focus:'50% 20%', real:true, src:'https://aufguss-wm.com/team/yvan-fermyn/' },
    { name:'Jacek Kulawik', country:'Polska', flag:'pl', badge:'Sędzia przy Polskim Towarzystwie Saunowym', photo:'../assets/people/jacek-kulawik/00-tile.webp', real:true, src:'https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu' },
    { name:'Radosław Pawłowski', country:'Polska', flag:'pl', badge:'Sędzia przy Polskim Towarzystwie Saunowym', photo:'../assets/people/radoslaw-pawlowski/01-tea-plantation-s.webp', focus:'100% 45%', real:true, src:'https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'Jury kwalifikacji The Battle of Gladiators', photo:'../assets/people/robert-zidek/03-portrait-towel-infinit-cup-s.webp', focus:'35% 30%', real:true, src:'https://sen.infinit.cz/battle-of-gladiators' },
  ],
  szkoleniowcy: [   // lista zatwierdzona 23.12.2026: research/saunamistrzowie/SZKOLENIOWCY.json. Kolejność z listy. badge = szkoła, teach = czego uczy (karta na stronie głównej), show = zapis na stronie, gdy inny niż name.
    // Szczegóły (osiągnięcia, źródła, zdjęcie miejsca) ma data/trainers-data.js, terminy są w kalendarzu. Zdjęcia tylko z profili osób, które je mają.
    { name:'Radosław Sieraj', country:'Polska', flag:'pl', badge:'Akademia Bułgara', teach:'Kursy podstawowe i zaawansowane, warsztaty i Camp Bułgara', topics:'pzr', photo:'../assets/people/radoslaw-sieraj/09-portrait-patterned-wall-s.webp', real:true, src:'https://sieraj.pl/kursy/akademia-bulgara/' },
    { name:'Robert Sochacki', country:'Polska', flag:'pl', badge:'Szkoleniowiec', teach:'Szkolenia dla saunamistrzów', topics:'', photo:'../assets/people/robert-sochacki/03-pier-portrait-towel-s.webp', focus:'50% 8%', real:true },
    { name:'Zbigniew Jończyk', country:'Polska', flag:'pl', badge:'PTS', teach:'Podstawowe szkolenie PTS i zajęcia zaawansowane', photo:null, real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/zbigniew-jonczyk' },
    { name:'Piotr Biedrzycki', country:'Polska', flag:'pl', badge:'PTS', teach:'Podstawowe szkolenie PTS i zajęcia zaawansowane', photo:'../assets/people/piotr-biedrzycki/01-portrait-pts-s.webp', focus:'45% 30%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki' },
    { name:'Bolek Drapella', country:'Polska', flag:'pl', badge:'Saunowy Staw', teach:'Kurs podstawowy, seanse ziołowe, witki, pirts, peelingi i hamam', photo:'../assets/people/bolek-drapella/01-portrait-oak-leaves-s.webp', focus:'50% 40%', real:true, src:'https://www.saunowystaw.pl/szkolenia/' },
    { name:'Paweł Wątorek', country:'Polska', flag:'pl', badge:'HOT SPOT Kraków', teach:'Kurs podstawowy: ręcznik, olejki, piec, pierwsza pomoc', photo:'../assets/people/pawel-watorek/01-portrait-wanga-mcc-2026-s.webp', focus:'50% 55%', real:true, src:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/' },
    { name:'Robert Stachelski', country:'Polska', flag:'pl', badge:'PTS', teach:'Podstawowe szkolenie PTS z egzaminem', photo:'../assets/people/robert-stachelski/01-portrait-s.webp', focus:'50% 35%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/robert-stachelski' },
    { name:'Dorota Stefańska', show:'Dorota Doriss Stefańska', aka:['Dorota Doriss Stefańska','Dorota „Doriss” Stefańska','Doriss Stefańska','Doriss'], country:'Polska', flag:'pl', note:'Mistrzyni Polski Aufguss WM 2026', badge:'Artguss Academy', teach:'Podstawowy kurs „Zostań saunamistrzem” w Saunie Wanga', photo:'../assets/people/doriss-stefanska/21-towel-wanga-wall-s.webp', focus:'72% 30%', real:true, venues:[{ id:29, is_home:true }, { id:5, resident:true }, { id:26, resident:true }], src:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/' },
    { name:'Dawid Bochen', country:'Polska', flag:'pl', badge:'PTS', teach:'Szkolenia podstawowe, aromaterapia i rytuały zapachowe', photo:'../assets/people/dawid-bochen/01-portrait-akademia-bulgara-s.webp', focus:'50% 12%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/dawid-bochen' },
    { name:'Robert Zídek', country:'Czechy', flag:'cz', badge:'SaunaSkillers', teach:'Ręcznik na wszystkich poziomach, tworzenie ceremonii, gra sceniczna', topics:'pzr', photo:'../assets/people/robert-zidek/03-portrait-towel-infinit-cup-s.webp', focus:'35% 30%', real:true, src:'https://www.saunaskillers.com/' },
    { name:'David Zatočil', country:'Czechy', flag:'cz', badge:'SaunaSkillers', teach:'Praca z ręcznikiem i modern classic', photo:'../assets/people/david-zatocil/01-portrait-saunaskillers-s.webp', focus:'55% 20%', real:true, src:'https://www.saunaskillers.com/', venues:[{ id:34, name:'Infinit Sen', city:'Senohraby', flag:'cz', staff:true, src:'https://sen.infinit.cz/infinit-cup' }] },
    { name:'Eliška Židek Blažková', aka:['Eliška Blažková','Eliška Židek'], country:'Czechy', flag:'cz', badge:'Saunový mág, SaunaSkillers', teach:'Kurs podstawowy, ceremonie teatralne, aromaterapia', photo:'../assets/people/eliska-zidek-blazkova/01-towel-portrait-s.webp', focus:'60% 30%', real:true, src:'https://saunovymag.cz/novy/lektorsky-tym/' },
    { name:'Pavel Hofrichter', country:'Czechy', flag:'cz', badge:'Saunový mág', teach:'Kurs podstawowy L1, zioła i witki, szkolenia zespołów', photo:'../assets/people/pavel-hofrichter/01-portrait-infinit-sen-s.webp', focus:'55% 20%', real:true, src:'https://saunovymag.cz/novy/skoleni-saunoveho-maga/' },
    { name:'Roland Tótfalusi', country:'Węgry', flag:'hu', badge:'West Wind Sauna Team', teach:'Czterodniowy kurs saunamistrza, ręcznik i wachlarz', photo:'../assets/people/roland-totfalusi/01-costume-show-s.webp', focus:'50% 20%', real:true, src:'https://westwindsauna.hu/team/' },
    { name:'Sigrid van Rijswijk', country:'Holandia', flag:'nl', badge:'Aufguss Creations', teach:'Aufguss podstawowy, zaawansowany, pokazowy i ziołowy', photo:'../assets/people/sigrid-van-rijswijk/01-towel-portrait-s.webp', focus:'60% 25%', real:true, src:'https://aufgusscreations.com/training/' },
    { name:'Mirah Burmann', country:'Niemcy', flag:'de', badge:'Aufguss Roots', teach:'Rytuały ziołowe i witki', photo:'../assets/people/mirah-burmann/01-portrait-s.webp', focus:'50% 12%', real:true, src:'https://shop.aufgussroots.de/pages/uber-uns' },
    { name:'Izabela Heinevetter', country:'Niemcy', flag:'de', badge:'Aufguss Roots', teach:'Kurs dla kobiet, aufguss i praca ręcznikiem', photo:'../assets/people/izabela-heinevetter/01-portrait-s.webp', focus:'55% 80%', real:true, src:'https://shop.aufgussroots.de/pages/uber-uns' },
    { name:'Robert Heinevetter', country:'Niemcy', flag:'de', badge:'Aufguss Roots', teach:'Szkolenia saunamistrzów w szkole Aufguss Roots', photo:'../assets/people/robert-heinevetter/01-portrait-s.webp', focus:'50% 15%', real:true, src:'https://shop.aufgussroots.de/pages/uber-uns' },
    { name:'Mark Zipperle', country:'Austria', flag:'at', badge:'WIFI Tirol', teach:'Cztery poziomy: od kursu wprowadzającego po aufguss pokazowy', photo:'../assets/people/mark-zipperle/01-towel-sauna-s.webp', focus:'62% 30%', real:true, src:'https://www.tirol.wifi.at/BBZUSATZ/2627/REF5/kurse/859/85912/Folder%20B%C3%A4derkurse.pdf' },
    { name:'Marcel Hetzel', country:'Niemcy', flag:'de', badge:'Deutscher Sauna-Bund', teach:'Trening pracy ręcznikiem i olejki eteryczne', photo:'../assets/people/marcel-hetzel/01-towel-sauna-s.webp', focus:'75% 20%', real:true, src:'https://sauna-bund.de/veranstaltungskalender/' },
    { name:'Olaf Wimmer', country:'Niemcy', flag:'de', badge:'Deutscher Sauna-Bund', teach:'Kurs saunamistrza, obóz treningowy, flaga i wachlarz', photo:null, real:true, src:'https://sauna-bund.de/veranstaltungskalender/' },
    { name:'Felix Reschke', country:'Niemcy', flag:'de', badge:'LoylyMasters (Aromen)', teach:'Okadzanie w saunie i praca z olejkami eterycznymi', photo:'../assets/people/felix-reschke/01-portrait-aromen-s.webp', focus:'60% 15%', real:true, src:'https://sauna-bund.de/veranstaltungskalender/' },
    { name:'Birutė Masiliauskienė', country:'Litwa', flag:'lt', badge:'International Bath Academy', teach:'Litewska łaźnia i praca witkami', photo:'../assets/people/birute-masiliauskiene/01-portrait-herbs-s.webp', focus:'45% 25%', real:true, src:'https://bath.academy/en/about' },
    { name:'Katie Bracher', country:'Wielka Brytania', flag:'gb', badge:'Sauna Master UK', teach:'Sauna Master 101, Sauna Fusion i obóz saunowy', photo:'../assets/people/katie-bracher/00-tile.webp', focus:'50% 0%', real:true, src:'https://saunamaster.uk/about/' },
    { name:'Dezio Vittori', country:'Włochy', flag:'it', badge:'Aufguss Masters', teach:'Kurs podstawowy saunamistrza w dwa weekendy', photo:'../assets/people/dezio-vittori/01-portrait-aufguss-masters-s.webp', focus:'50% 20%', real:true, src:'https://aufgussmasters.it/' },
    { name:'Massimo Gelli', country:'Włochy', flag:'it', badge:'Aufguss Fusion', teach:'Kurs podstawowy saunamistrza', photo:'../assets/people/massimo-gelli/01-towel-portrait-s.webp', focus:'65% 20%', real:true, src:'https://aisa.it/en/scuole/' },
    { name:'Francesca Franco', country:'Włochy', flag:'it', badge:'Art of Aufguss', teach:'Kurs podstawowy saunamistrza', photo:'../assets/people/francesca-franco/00-tile.webp', real:true, src:'https://www.artofaufguss-italia.it/' },
    { name:'Andreas Kofler', country:'Włochy', flag:'it', badge:'Professional Sauna Coaching', teach:'Kurs podstawowy saunamistrza po niemiecku', photo:'../assets/people/andreas-kofler/01-portrait-s.webp', focus:'50% 20%', real:true, src:'https://aisa.it/en/scuole/' },
    { name:'Peter Wagner', country:'Szwajcaria', flag:'ch', badge:'Schweizer Sauna Bund', teach:'Kurs dyplomowy saunamistrza', photo:'../assets/people/peter-wagner/01-portrait-saunabund-s.webp', focus:'50% 14%', real:true, src:'https://saunabund.ch/verband/organisation-vorstand/' },
    { name:'Iris Boerman', country:'Holandia', flag:'nl', badge:'VNSWB Academy, Happy Aufguss!', teach:'Praca ręcznikiem, rzuty, ruch do muzyki, opowieść', photo:'../assets/people/iris-boerman/01-portrait-s.webp', focus:'55% 20%', real:true, src:'https://vnswb.nl/academy/' },
    { name:'Djuri Reijnen', country:'Holandia', flag:'nl', badge:'VNSWB Academy, Happy Aufguss!', teach:'Zioła i rytuały, opowieść, aufguss pokazowy', photo:'../assets/people/djuri-reijnen/01-portrait-s.webp', focus:'55% 20%', real:true, src:'https://happyaufguss.com/' },
    { name:'Mateusz Kupiński', country:'Polska', flag:'pl', badge:'Instytut Saunowy', teach:'Indywidualny kurs saunamistrza i warsztaty w obiektach', photo:'../assets/people/mateusz-kupinski/00-tile.webp', focus:'40% 25%', real:true, src:'https://www.instytutsaunowy.pl/' },
    { name:'Radosław Pawłowski', country:'Polska', flag:'pl', badge:'Akademia Saunamistrza', teach:'Zapach w saunie, seanse ziołowe, kosmetyka saunowa', photo:'../assets/people/radoslaw-pawlowski/01-tea-plantation-s.webp', focus:'50% 45%', real:true, src:'https://akademiasaunamistrza.pl/akademia/' },
    { name:'Tomasz Barszczewski', country:'Polska', flag:'pl', badge:'Akademia Saunamistrza', teach:'Hammam, seanse ziołowe, szkolenia obsługi stref saun', photo:'../assets/people/tomasz-barszczewski/01-portrait-herbs-s.webp', focus:'78% 35%', real:true, venues:[{ id:181, is_home:true }, { id:11, resident:true }], src:'https://akademiasaunamistrza.pl/akademia/' },
    { name:'Michał Rzewuski', country:'Polska', flag:'pl', badge:'PTS', teach:'Kursy podstawowe, wachlarz i liście', photo:'../assets/people/michal-rzewuski/01-portrait-pts-s.webp', focus:'60% 10%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski' },
    { name:'Szymon Zaworski', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy PTS, seans klasyczny i praca z muzyką', topics:'pr', photo:'../assets/people/szymon-zaworski/06-portrait-pine-forest-s.webp', focus:'49% 25%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/szymon-zaworski' },
    { name:'Arkadiusz Ufnal', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy, seanse turniejowe i freestyle', photo:'../assets/people/arkadiusz-ufnal/01-portrait-pts-s.webp', focus:'50% 15%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/arkadiusz-ufnal' },
    { name:'Justyna Kazberuk', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy, zioła i napary, dymy, peeling', photo:'../assets/people/justyna-kazberuk/01-portrait-pts-s.webp', focus:'50% 15%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/justyna-kazberuk' },
    { name:'Jakub Wowra', country:'Polska', flag:'pl', badge:'PTS', teach:'Szkolenia podstawowe i zaawansowane, dużo praktyki w saunie', photo:'../assets/people/jakub-wowra/01-portrait-s.webp', focus:'50% 25%', real:true, venues:[ { id:24, is_home:true } ], src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jakub-wowra' },
    { name:'Jacek Indyka', country:'Polska', flag:'pl', badge:'Prezes PTS', teach:'Kurs podstawowy, witki i bania, seanse show, dymy', photo:'../assets/people/jacek-indyka/01-portrait-pts-s.webp', focus:'50% 20%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka' },
    { name:'Hatem Mhadhbi', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy, muzyka i choreografia, Modern Classic', photo:'../assets/people/hatem-mhadhbi/00-tile.webp', focus:'50% 0%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi' },
    { name:'Monika Lechowicz', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy i technika pracy z ręcznikiem', photo:'../assets/people/monika-lechowicz/01-portrait-s.webp', focus:'45% 62%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/monika-lechowicz' },
    { name:'Joanna Witerska', country:'Polska', flag:'pl', badge:'PTS', teach:'Kurs podstawowy, aromaterapia i zioła, peelingi w łaźni parowej', photo:'../assets/people/joanna-witerska/01-portrait-pts-s.webp', focus:'50% 12%', real:true, src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/joanna-witerska' },
    { name:'Kim P. Pedersen', aka:['Kim Pedersen'], country:'Dania', flag:'dk', badge:'SaunaAkademiet', teach:'Kurs podstawowy, klasyczny aufguss, warsztaty dla obiektów', photo:'../assets/people/kim-p-pedersen/02-portrait-hungary-2026-s.webp', focus:'50% 20%', real:true, src:'https://saunaakademiet.dk/' },
  ],
  blogerzy: [   // tylko autorzy, którzy mają wpisy w data/posts-data.js; demo:true: osoby wymyślone, widać je tylko w podglądzie
    { name:'Wojciech Kadź', demo:true, country:'Polska', flag:'pl', badge:'Bloger', photo:null, href:'blog.html?blog=wojciech-kadz' },
    { name:'Ilona Brzoza', demo:true, country:'Polska', flag:'pl', badge:'Blogerka', photo:null, href:'blog.html?blog=ilona-brzoza' },
  ],
  organizatorzy: [   // prawdziwe organizacje. Opisy według ich stron i data/tournaments-data.js; przykładowy blog PTS jest tylko w podglądzie (blog.html?blog=pts)
    { name:'Polskie Towarzystwo Saunowe', short:'PTS', country:'Polska', flag:'pl', badge:'Organizator turniejów', desc:'Organizuje Mistrzostwa Polski PTS Classic i Puchar Polski PTS Freestyle. Prowadzi też katalog polskich saun.', href:'tournaments.html?t=mp-pts-classic', hrefLabel:'Zobacz turniej', www:'https://polskietowarzystwosaunowe.pl/', fb:null, ig:null },
    { name:'Aufguss-WM', short:'WM', country:'Niemcy', flag:'de', badge:'Organizator turniejów', desc:'Organizuje mistrzostwa świata w aufgussie widowiskowym i Modern Classic Cup, czyli mistrzostwa w ceremoniach klasycznych.', href:'tournaments.html?t=aufguss-wm', hrefLabel:'Zobacz turniej', www:'https://aufguss-wm.com/', fb:null, ig:null },
    { name:'VNSWB', short:'VN', country:'Holandia', flag:'nl', badge:'Organizator turniejów', desc:'Zrzeszenie holenderskich saun i obiektów wellness. Prowadzi holenderską edycję Modern Classic Cup.', href:'tournaments.html?t=modern-classic-cup', hrefLabel:'Zobacz turniej', www:'https://vnswb.nl/', fb:null, ig:null },
  ],
  projekty: [   // prawdziwe szkoły z tej samej listy. people = kto uczy (nazwy jak w szkoleniowcy, reszta bez strony w portalu), objId = szkoła jest obiektem z mapy, more = dalszy ciąg opisu na stronie szkoleniowca
    { name:'Akademia Bułgara', short:'AB', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Szkoła Radosława Sieraja: dwudniowe kursy podstawowe, szkolenia zaawansowane, warsztaty indywidualne i dla dzieci oraz Camp Bułgara.', more:'Camp VI odbędzie się 10–14 marca 2027 w Rzece Miodu.',
      people:['Radosław Sieraj','Agnieszka Koziestańska-Łęczycka','Marcin Łęczycki','Dawid Bochen'], href:null, www:'https://sieraj.pl/kursy/akademia-bulgara/', fb:null, ig:null, real:true, src:['https://sieraj.pl/kursy/akademia-bulgara/','https://sieraj.pl/eventy-saunowe/'] },
    { name:'Polskie Towarzystwo Saunowe (PTS)', short:'PTS', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Kurs podstawowy ze szkoleniowcami z licencją PTS, a po nim egzamin: test i seans klasyczny przed trzyosobową komisją.', more:'Egzamin kosztuje 70 zł dla członków i 150 zł dla pozostałych. Certyfikat ma numer, a za zgodą saunamistrza trafia do publicznego rejestru. Są też szkolenia rozszerzające, między innymi z aromaterapii, wachlarza, witek i dymów. Stowarzyszenie działa od 2014 roku.',
      people:['Zbigniew Jończyk','Piotr Biedrzycki','Robert Stachelski','Dawid Bochen','Michał Rzewuski','Jacek Indyka','Hatem Mhadhbi','Jakub Wowra','Justyna Kazberuk','Joanna Witerska','Arkadiusz Ufnal','Monika Lechowicz','Szymon Zaworski'], href:null, www:'https://polskietowarzystwosaunowe.pl/', fb:null, ig:null, real:true, src:['https://polskietowarzystwosaunowe.pl/o-szkoleniach','https://polskietowarzystwosaunowe.pl/jak-zostac-saunamistrzem','https://polskietowarzystwosaunowe.pl/szkoleniowcy','https://polskietowarzystwosaunowe.pl/kalendarz-szkolen-pts'] },
    { name:'Saunowy Staw', short:'SS', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Obiekt w Leśnie z własnymi kursami: podstawowy, herbalowy, witki słowiańskie, pirts, peelingi i hamam. W cenie kursu podstawowego są trzy noclegi.', objId:2,
      people:['Bolek Drapella','Anna Szymura','Bartek Matusiak','Sylvka Szota','Krzysiek Białek'], href:null, www:'https://www.saunowystaw.pl/szkolenia/', fb:null, ig:null, real:true, src:['https://www.saunowystaw.pl/szkolenia/','https://www.saunowystaw.pl/produkt/kurs-saunamistrzowski/','https://www.saunowystaw.pl/produkt/kurs-herbalowy/','https://www.saunowystaw.pl/produkt/kurs-witki-slowianskie/','https://www.saunowystaw.pl/produkt/kurs-pirts/'] },
    { name:'HOT SPOT Saunarium Kraków', short:'HS', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Trzydniowe kursy podstawowe w grupie do 8 osób i szkolenia rozwijające. Zajęcia z otwartego ręcznika prowadził tu Jarosław Chomka (październik 2026).', objId:27,
      people:['Paweł Wątorek','Piotr Błoński','Jarosław Chomka'], href:null, www:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/', fb:null, ig:null, real:true, src:['https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/','https://hotspot.com.pl/kursy-i-szkolenia/'] },
    { name:'Artguss Academy (Pomorska Akademia Sztuki Saunowej)', short:'AA', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Trzydniowy kurs podstawowy w Saunie Wanga dla 10–12 osób.',
      people:['Dorota Stefańska','Dorota Pogorzelska'], href:null, www:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/', fb:null, ig:null, real:true, src:['https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/'] },
    { name:'Termy Maltańskie', short:'TM', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Dwudniowe szkolenia saunamistrzowskie w Poznaniu na dwóch poziomach. Na 2027 rok jest siedem terminów. Prowadzących, godzin i cen kalendarz obiektu nie podaje.', objId:9,
      people:[], href:null, www:'https://termymaltanskie.com.pl/sauny/kalendarz-wydarzen/', fb:null, ig:null, real:true, src:['https://termymaltanskie.com.pl/sauny/kalendarz-wydarzen/'] },
    { name:'Akademia Saunamistrza', short:'AS', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Stoi za wysokim poziomem Herbala w Polsce. Uczy ceremonii ziołowych i peelingowych, hammamu, pracy z zapachem i podstaw.', more:'Podpatrywać te ceremonie, zwłaszcza peelingowe, przyjeżdżają dziś do Polski saunamistrzowie z całego świata. Razem z PTS organizuje turniej drużyn Natura Champions. Ma też licencję PTS na szkolenia rozszerzające.',   // ocena wkładu w Herbal i skład zespołu: Kamil, 23.12.2026
      people:['Radosław Pawłowski','Tomasz Barszczewski'], href:null, www:'https://akademiasaunamistrza.pl/', fb:'https://www.facebook.com/akademiasaunamistrza', ig:'https://www.instagram.com/akademiasaunamistrza', real:true, srcNote:'Kamil', src:['https://akademiasaunamistrza.pl/akademia/','https://polskietowarzystwosaunowe.pl/szkoleniowcy/strefa-neroli'] },
    { name:'Instytut Saunowy', short:'IS', country:'Polska', flag:'pl', badge:'Szkoła', desc:'Indywidualne kursy saunamistrza z terminem ustalanym z uczestnikiem (voucher 1200 zł). Instytut organizuje też zawody Masters of Aufguss.',
      people:['Mateusz Kupiński','Magdalena Kupińska'], href:null, www:'https://www.instytutsaunowy.pl/', fb:null, ig:null, real:true, src:['https://www.instytutsaunowy.pl/','https://www.instytutsaunowy.pl/sklep','https://www.saunowystaw.pl/produkt/warsztat-saunamistrzowski/'] },
    { name:'SaunaSkillers', short:'S', country:'Czechy', flag:'cz', badge:'Szkoła', desc:'Zespół czeskich saunamistrzów, który szkoli grupy i obiekty: ręcznik, tworzenie ceremonii, gra sceniczna, światło i wideo, podstawy pracy w saunie.', more:'Doradza też obiektom i ma własny ręcznik do aufgussu.',
      people:['Robert Zídek','David Zatočil','Lukáš Luska','Eliška Židek Blažková','Kateřina Šmídová'], href:null, www:'https://www.saunaskillers.com/', fb:null, ig:null, real:true, src:['https://www.saunaskillers.com/','https://www.besenova.com/en/activities-events/activities/become-a-sauna-master'] },
    { name:'Saunový mág i Česká asociace saunérů', short:'SM', country:'Czechy', flag:'cz', badge:'Szkoła', desc:'Szkolenia prowadzone od 2012 roku: kurs podstawowy L1 z certyfikatem Českiej asociace saunérů, kursy dla zaawansowanych, zioła i witki, peelingi, aromaterapia.', more:'Szkolą w Pradze i na miejscu w obiektach, czasem także na Morawach i Słowacji.',
      people:['Pavel Hofrichter','Eliška Židek Blažková','Robert Zídek','Michal Přeučil','Pavla Hofrichterová','Kateřina Polívková','Jiřina Kopřivová'], href:null, www:'https://saunovymag.cz/novy/skoleni-saunoveho-maga/', fb:null, ig:null, real:true, src:['https://saunovymag.cz/novy/skoleni-saunoveho-maga/','https://saunovymag.cz/novy/lektorsky-tym/','https://saunovymag.cz/novy/kalendar-akci-a-skoleni/'] },
    { name:'World Banya Association', short:'WBA', country:'Czechy', flag:'cz', badge:'Szkoła', desc:'Kursy ceremonii ziołowych i masażu witkami na trzech poziomach, prowadzone po czesku i po angielsku.', more:'Stowarzyszenie powstało w 2024 roku, organizuje też Banya Fest Europe i Banya Aufguss Cup.',
      people:['Dominik Žitný','Jaroslav Penk','Jan Pokštefl'], href:null, www:'https://www.banya-world.com/course-dates/', fb:null, ig:null, real:true, src:['https://www.banya-world.com/about-us/','https://www.banya-world.com/course-dates/','https://www.banyamaster.cz/en/skoleni/'] },
    { name:'FF Academy', short:'FA', country:'Czechy', flag:'cz', badge:'Szkoła', desc:'Praska szkoła trenerów fitness. Razem z Akademią Saunový Mág prowadzi dwudniowy warsztat dla prowadzących ceremonie saunowe, do 12 osób.',
      people:['Eliška Židek Blažková','Pavel Hofrichter','Robert Mikšík'], href:null, www:'https://www.ff-academy.cz/workshop/lektor-saunovych-ceremonialu-3/', fb:null, ig:null, real:true, src:['https://www.ff-academy.cz/workshop/lektor-saunovych-ceremonialu-3/'] },
    { name:'INPROV Brno', short:'IB', country:'Czechy', flag:'cz', badge:'Szkoła', desc:'Szkoła masażu z trzydniowym kursem ceremonii saunowych.',
      people:['Václav Marcel Janás'], href:null, www:'https://www.inprov.cz/kurzy/doplnkove-kurzy/kurz-saunovych-ceremonialu', fb:null, ig:null, real:true, src:['https://www.inprov.cz/kurzy/doplnkove-kurzy/kurz-saunovych-ceremonialu'] },
    { name:'West Wind Sauna Team', short:'WWS', country:'Węgry', flag:'hu', badge:'Szkoła', desc:'Czterodniowe kursy saunamistrza według państwowego programu 10882008, organizowane w hotelach zachodnich Węgier, oraz treningi pracy z ręcznikiem i wachlarzem.',
      people:['Roland Tótfalusi','Laura Szabados'], href:null, www:'https://westwindsauna.hu/szaunamester-kepzes/', fb:null, ig:null, real:true, src:['https://westwindsauna.hu/szaunamester-kepzes/','https://westwindsauna.hu/team/','https://westwindsauna.hu/events/kategoria/szaunamester-oktatas/'] },
    { name:'WSZFI i SzaunaSzeánsz', short:'WS', country:'Węgry', flag:'hu', badge:'Szkoła', desc:'Budapeszteńska szkoła zawodów wellness. Kurs saunamistrza trwa 4 dni (40 godzin) w Aquaworld Resort, a po nim można zdać państwowy egzamin w niezależnym ośrodku.', more:'Grupa liczy od 8 do 22 osób.',
      people:['Gitta Ruszkabányai'], href:null, www:'https://www.wszfi.hu/szakmai-kepzeseink/course/szaunamester-kepzes.html', fb:null, ig:null, real:true, src:['https://www.wszfi.hu/szakmai-kepzeseink/course/szaunamester-kepzes.html'] },
    { name:'WellPont', short:'W', country:'Węgry', flag:'hu', badge:'Szkoła', desc:'Kursy zawodów kąpieliskowych i wellness. Kurs saunamistrza prowadzi z zespołem SzaunaClub i przy wsparciu Magyar Szaunaszövetség.', more:'W 2026 roku były cztery terminy, dat na 2027 rok strona jeszcze nie podaje.',
      people:[], href:null, www:'https://wellpont.hu/szaunamester', fb:null, ig:null, real:true, src:['https://wellpont.hu/szaunamester'] },
    { name:'Flow Aufguss Academy', short:'FAA', country:'Rumunia', flag:'ro', badge:'Szkoła', desc:'Szkoła rumuńskiego saunamistrza Bogdana Albu, z siedzibą w Timișoarze. Na 2027 rok ma terminy w Danii, Niemczech, Holandii, Belgii, Szwajcarii, Norwegii i Chorwacji.', more:'Uczy pracy z ręcznikiem, łączenia ruchów i układania ceremonii.',
      people:['Bogdan Albu','Zuzana Špaková','Marc Fuhrmann'], href:null, www:'https://flowaufgussacademy.com/', fb:null, ig:null, real:true, src:['https://flowaufgussacademy.com/collections/courses-workshops','https://flowaufgussacademy.com/pages/saunagus-courses-denmark','https://flowaufgussacademy.com/policies/contact-information'] },
    { name:'Aufguss Roots', short:'AR', country:'Niemcy', flag:'de', badge:'Szkoła', desc:'Szkoła z Herxheim, uczy od 2012 roku. Kursy podstawowe, praca ręcznikiem na trzech poziomach i kursy ziołowe, do 10 osób w grupie.', more:'Zajęcia w Herford, Eibenstock, Kempten, Bergisch Gladbach, Kaltenkirchen i Bad Hofgastein.',
      people:['Robert Heinevetter','Izabela Heinevetter','Mirah Burmann','Hendrik Bißlich','Florian Bißlich','Łukasz Dłużniewski','Manuel Müller'], href:null, www:'https://shop.aufgussroots.de/', fb:null, ig:null, real:true, src:['https://shop.aufgussroots.de/pages/academy','https://shop.aufgussroots.de/pages/uber-uns','https://eveeno.com/de/event-cal/17022?style=grid&format=embedded'] },
    { name:'Deutscher Sauna-Bund, Akademie', short:'DSB', country:'Niemcy', flag:'de', badge:'Szkoła', desc:'Akademia niemieckiego związku saunowego. Kurs saunamistrza na miejscu i przez internet, praca ręcznikiem, olejki, zioła, pierwsza pomoc.', more:'Jest też kurs kierownika obiektu. Ceny są osobne dla członków i pozostałych.',
      people:['Olaf Wimmer','Marcel Hetzel','Rolf-A. Pieper','Oliver Wodnik','Wilja Bentlin','Jennifer Mühl','Anja Becker','Christoph Correll'], href:null, www:'https://sauna-bund.de/akademie/', fb:null, ig:null, real:true, src:['https://sauna-bund.de/akademie/','https://sauna-bund.de/veranstaltungskalender/'] },
    { name:'Badegärten Eibenstock, centrum szkoleniowe', short:'BE', country:'Niemcy', flag:'de', badge:'Szkoła', desc:'Obiekt z własnym centrum szkoleniowym. W 2027 roku uczą tu LoylyMasters, Aufguss Roots, Pirts Spirit, World Banya Association i Deutscher Sauna-Bund.', objId:53,
      people:['Felix Reschke','Benoit de Bock','Jaroslav Penk','Dominik Žitný','Jan Pokštefl'], href:null, www:'https://www.badegaerten.de/schulungszentrum.php', fb:null, ig:null, real:true, src:['https://www.badegaerten.de/schulungszentrum.php'] },
    { name:'WIFI Tirol', short:'WT', country:'Austria', flag:'at', badge:'Szkoła', desc:'Ośrodek szkoleniowy Izby Gospodarczej Tyrolu. Czterostopniowa ścieżka saunamistrza, od podstaw po aufguss pokazowy, po 16 godzin i 510 € za poziom.', more:'Zajęcia odbywają się w obiektach saunowych.',
      people:['Mark Zipperle'], href:null, www:'https://www.tirol.wifi.at/aufgussmeister', fb:null, ig:null, real:true, src:['https://www.tirol.wifi.at/BBZUSATZ/2627/REF5/kurse/859/85912/Folder%20B%C3%A4derkurse.pdf','https://www.tirol.wifi.at/kurs/85909x-einfuehrungskurs-zum-sauna-aufgussmeister-level-1'] },
    { name:'Schweizer Sauna Bund', short:'SSB', country:'Szwajcaria', flag:'ch', badge:'Szkoła', desc:'Szwajcarski związek saunowy, działa od 2022 roku. Pięciostopniowy system kształcenia z certyfikatem eduQua, od pracownika sauny po kierownika.', more:'Organizuje mistrzostwa Szwajcarii w aufgussie. Główne miejsce kursów to Bad Schinznach.',
      people:['Peter Wagner'], href:null, www:'https://saunabund.ch/', fb:null, ig:null, real:true, src:['https://saunabund.ch/lehrgaenge/lehrgaenge/','https://saunabund.ch/bildung/lehrgaenge/saunameister/','https://saunabund.ch/verband/organisation-vorstand/'] },
    { name:'Aufguss Creations', short:'AC', country:'Holandia', flag:'nl', badge:'Szkoła', desc:'Dwudniowe kursy aufgussu po angielsku: podstawowe, zaawansowane, pokazowe i ziołowe.', more:'Większość odbywa się w Sauna Embricana w Emmerich, tuż za niemiecką granicą, część w Finlandii, Danii i Anglii.',
      people:['Sigrid van Rijswijk','Rianne van Mierden','Vincent Steenbergen','Job Verheijen'], href:null, www:'https://aufgusscreations.com/', fb:null, ig:null, real:true, src:['https://aufgusscreations.com/training/','https://aufgusscreations.com/about/','https://aufgusscreations.com/shop/basic-aufguss-course-feb/'] },
    { name:'VNSWB Academy', short:'VA', country:'Holandia', flag:'nl', badge:'Szkoła', desc:'Akademia holenderskiego związku saun i wellness, stworzona razem z Happy Aufguss!.', more:'Krótkie szkolenia po 75 €: praca ręcznikiem, zioła, opowieść, przygotowanie do zawodów. Miejsca zajęć 2027 będą podane później.',
      people:['Djuri Reijnen','Iris Boerman','Serena van der Rijk','Dennis Kokmeijer','Marcel Pel','Marco Beerenpoot','Savanne Maas'], href:null, www:'https://vnswb.nl/academy/', fb:null, ig:null, real:true, src:['https://vnswb.nl/academy/','https://happyaufguss.com/'] },
    { name:'Happy Aufguss!', short:'HA', country:'Holandia', flag:'nl', badge:'Szkoła', desc:'Zespół pokazowy i szkoleniowy. Uczy ekipy saun podstaw, technik zaawansowanych, choreografii i aufgussu pokazowego.', more:'Szkolenia ustala się bezpośrednio, stałego kalendarza kursów na stronie nie ma.',
      people:['Djuri Reijnen','Iris Boerman','Lara Jasmijn Jansen'], href:null, www:'https://happyaufguss.com/', fb:null, ig:null, real:true, src:['https://happyaufguss.com/?page_id=36','https://happyaufguss.com/?page_id=31'] },
    { name:'LoylyMasters (Aromen)', short:'LM', country:'Belgia', flag:'be', badge:'Szkoła', desc:'Szkoleniowa część belgijskiej firmy Aromen, założonej w 2012 roku. Uczy pracy z olejkami, rytuałów dymu i pracy ręcznikiem.', more:'Ma też lekcje wideo. Terminy na 2027 rok są u partnerów w Niemczech.',
      people:['Martijn Vanhoorelbeke','Jurgen De Meester','Felix Reschke','Benoit de Bock'], href:null, www:'https://www.aromen.be/events', fb:null, ig:null, real:true, src:['https://www.aromen.be/about-us','https://www.aromen.be/events','https://www.badegaerten.de/schulungszentrum.php'] },
    { name:'AISA', short:'A', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Włoskie stowarzyszenie sauny i aufgussu. Uznaje szkoły i ustala program: 40 godzin kursu podstawowego, praktyka z opiekunem i egzamin na dyplom saunamistrza.', more:'Organizuje mistrzostwa Włoch.',
      people:['Nicola Fabbianelli'], href:null, www:'https://aisa.it/', fb:null, ig:null, real:true, src:['https://aisa.it/en/','https://aisa.it/en/courses/','https://aisa.it/en/scuole/'] },
    { name:'Aufguss Masters', short:'AM', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Szkoła założona w 2022 roku, uznana przez AISA w 2025. Kursy podstawowe saunamistrza w dwa weekendy.',
      people:['Dezio Vittori'], href:null, www:'https://aufgussmasters.it/', fb:null, ig:null, real:true, src:['https://aufgussmasters.it/','https://aisa.it/en/scuole/'] },
    { name:'Aufguss Fusion', short:'AF', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Szkoła uznana przez AISA. Kursy podstawowe saunamistrza w kilku miejscach, także po niemiecku w Cron4 w Brunico.', more:'Terminy są na stronie AISA.',
      people:['Massimo Gelli'], href:null, www:'https://www.aufgussfusion.it/', fb:null, ig:null, real:true, src:['https://aisa.it/en/scuole/','https://aisa.it/eventi/corso-base-af-2027-01/'] },
    { name:'Art of Aufguss', short:'AA', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Szkoła z Alby, uznana przez AISA od 2024 roku. Kursy podstawowe saunamistrza.',
      people:['Francesca Franco','Emanuele Moretti'], href:null, www:'https://www.artofaufguss-italia.it/', fb:null, ig:null, real:true, src:['https://www.artofaufguss-italia.it/','https://aisa.it/en/scuole/'] },
    { name:'Professional Sauna Coaching', short:'PSC', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Szkoła z Południowego Tyrolu, uczy po niemiecku i jest uznana przez AISA. Cztery kursy podstawowe rocznie, po 14–16 osób.',
      people:['Andreas Kofler','Patrik Holzknecht'], href:null, www:'https://www.saunacoach.net/', fb:null, ig:null, real:true, src:['https://www.saunacoach.net/kurstermine/','https://aisa.it/en/scuole/'] },
    { name:'Aufguss.it Training School', short:'AT', country:'Włochy', flag:'it', badge:'Szkoła', desc:'Szkoła uznana przez AISA. Szkolenia z technik zaawansowanych.',
      people:['Riccardo Marzi'], href:null, www:'https://www.aufguss.it/', fb:null, ig:null, real:true, src:['https://www.aufguss.it/','https://aisa.it/en/scuole/','https://aisa.it/eventi/cta-aufit-apg-202701/'] },
    { name:'SaunaAkademiet', short:'S', country:'Dania', flag:'dk', badge:'Szkoła', desc:'Duńska szkoła aufgussu, działa od 2024 roku. Kurs podstawowy dla saunamistrzów trwa jeden dzień i kończy się egzaminem praktycznym.', more:'Są też kurs rozszerzony, technika klasyczna i warsztaty dla obiektów. Zajęcia po duńsku, na kursie podstawowym do 12 osób.',
      people:['Kim P. Pedersen'], href:null, www:'https://saunaakademiet.dk/', fb:null, ig:null, real:true, src:['https://saunaakademiet.dk/','https://saunaakademiet.dk/kurser/','https://saunaakademiet.dk/basis-gusmesterkursus/'] },
    { name:'Sauna Master UK', short:'SMU', country:'Wielka Brytania', flag:'gb', badge:'Szkoła', desc:'Szkoła z Sussex. W leśnym ośrodku Wild Spa Wowo pod Uckfield uczy podstaw, witek bałtyckich i aufgussu z zaproszonymi trenerami.', more:'W kalendarzu są też kurs Sauna Fusion, opowieść w saunie i rytuał fiński.',
      people:['Katie Bracher','Fleur Shorthouse','Laura Foon','Birutė Masiliauskienė','Sigrid van Rijswijk'], href:null, www:'https://saunamaster.uk/', fb:null, ig:null, real:true, src:['https://saunamaster.uk/about/','https://saunamaster.uk/in-person-training-events/','https://www.tickettailor.com/events/saunamasteruk'] },
    { name:'Anada', short:'A', country:'Wielka Brytania', flag:'gb', badge:'Szkoła', desc:'Szkoła założona przez Deborah Carr. Trzydniowy kurs podstawowy z certyfikatem Beauty Guild i warsztaty z trenerami z zagranicy.',
      people:['Deborah Carr','Hannah Goodger'], href:null, www:'https://www.anada.co.uk/', fb:null, ig:null, real:true, src:['https://www.anada.co.uk/learn/','https://www.anada.co.uk/our-story/'] },
    { name:'International Bath Academy', short:'IBA', country:'Litwa', flag:'lt', badge:'Szkoła', desc:'Organizacja non profit z Wilna. Kursy łaziebnych na kolejnych poziomach, praca witkami i tradycja pirtis. W 2026 roku uczyła na Litwie, w Norwegii i w Anglii.',
      people:['Rimas Kavaliauskas','Birutė Masiliauskienė'], href:null, www:'https://bath.academy/en', fb:null, ig:null, real:true, src:['https://bath.academy/en/about','https://bath.academy/en/teachers','https://bath.academy/en/organizacijos/pirties-akademija'] },
  ],
};

/* ── Rozszerzone profile saunamistrzów (window.AUFGUSS_PROFILES) ──
   Klucz: imię i nazwisko z AUFGUSS_PEOPLE (nie zmieniać: używa go archiwum turniejów, konto, obserwowani i adres strony). Czytają je account.html
   (formularz „Profil publiczny”) i saunamaster.html, zawsze przez AWProfile.of(name) z assets/aw-profile.js, które dokłada zmiany zapisane przez
   właściciela konta w tej przeglądarce. Dane pięciu osób zebrane 23.12.2026 z ich stron, stron obiektów i organizatorów (research/saunamistrzowie).
     displayName, aliases     pokazywana pisownia i inne zapisy nazwiska (adres ?name=, łączenie wyników)
     title, titleSrc          linia pod nazwiskiem i jej źródło; quote + quoteSrc { text, url, note, ask }. ask: pytanie, na które cytat odpowiada
     hook                     { text, note }: zamiast cytatu jedno zdanie o tej osobie, dużym pismem, i zwykły dopisek; źródło w bioSrc
     photos                   jedna lista zdjęć osoby: { id, src, srcS, w, h, alt, cap, credit, page, album, focus, focusM }.
                              alt opisuje obraz, cap to krótki podpis: wydarzenie, miejsce, rok (autora dokłada podgląd).
                              album: ceremonie | turnieje | szkolenia | kulisy; bez albumu zdjęcie nie wchodzi do galerii
     cover, portrait          id zdjęcia na pierwszy ekran: szeroki kadr (od 1400 px) i portret. coverH przy zdjęciu (np. '118%'): z layout.coverTall dół zdjęcia zostaje na telefonie poza kadrem;
                              tight przy zdjęciu (np. 1.4): miniatura stylu ciaśniej na postać
     titleResult              { tId, year, team }: wynik, o którym mówi title, gdy nazwa turnieju w title jest skrócona; stoi pierwszy w osiągnięciach
     titleAlso                [{ tId, year, team }]: dalsze ważne tytuły, które zawsze stoją na liście najważniejszych osiągnięć
     shortName, shortGen      imię albo pseudonim, którym ta osoba się podpisuje („Zostaw pierwszą po seansie Doriss”); shortGen = dopełniacz, gdy się odmienia („Davida”)
     layout                   układ profilu, wszystko nieobowiązkowe: coverTall = na telefonie wyższa okładka (nazwisko schodzi pod twarz i ręce), stylesLarge = duże miniatury stylów, gdy obok
                              pierwszego są dokładnie trzy ze zdjęciami, showsOnPhone = ile autorskich seansów widać na telefonie przed „Pokaż wszystkie”, wideOnPhone = pas ze zdjęciem także na
                              telefonie, wideAfterStyles = ten pas stoi przed sylwetką, a nie na końcu, galleryRowsOnPhone = ile rzędów galerii widać na telefonie od razu (zwykle 2), noGroupNote = gość nie czyta, że grupy jeszcze nie ma
     podium                   id zdjęcia z zawodów przy osiągnięciach albo lista najwyżej trzech; na telefonie widać pierwsze
     courseNext               { label }: pas z najbliższym szkoleniem pod nazwiskiem (taki jak Camp) i pozycja „Szkolenia” w menu
     showcase                 { name, photo, lead, note, tall, steps:[{ photo, place, title, sub, tId }] } albo lista takich: seans jako osobny rozdział (tall = pionowe zdjęcie obok tekstu, krok bez place = samo zdjęcie z podpisem): o czym jest i gdzie z nim startowała. name takie jak w signatureShows
     ritual                   { name, kind, photo, lead, src, steps:[{ t, d }] }: rytuał krok po kroku, pierwszy dział profilu w klimacie ziołowym. t = zapach albo składnik (duże litery), d = co się z nim dzieje
     tour                     { name, lead, photo, stops:[{ when, place, flag, t, d }], src }: imprezy pokazowe i gościnne występy jako afisz trasy, zaraz pod wstępem; najnowsze na górze
     trainingTopics           [{ t, d }]: czego uczy, krótka lista pod wstępem do szkoleń. layout.calendarUp = kalendarz ze szkoleniami stoi zaraz po pokazach, przed stylami; layout.showcaseUp = showcase od razu pod wstępem, przed pokazami; showcase i tour mogą mieć tone ('arena' = czerwień, 'jasny' = bez tła, 'medale' = żółte złoto, 'morski' i 'morze' = turkus SaunaSkillers); showcase.band = szerokie zdjęcie na dole działu; steps[].to = odnośnik do działu na tej stronie; showcase.nav = nazwa w menu profilu
     signatureShows           autorskie seanse: { name, desc, style, group, src }; group dzieli listę na krótkie części, np. „W duecie”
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
     venues                   [{ id, name, city, country, flag, note, is_home, resident, staff }]: miejsca tej osoby. is_home = pracuje tam na co dzień (jedno), resident = rezydencja,
                              staff = w zespole obiektu. Z tych trzech pól karta obiektu bierze listę saunamistrzów (AW.staffOf); bez nich miejsce jest tylko na profilu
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
const zi = (id, file, w, h, alt, o) => ph('robert-zidek', id, file, w, h, alt, o), INFO = 'https://www.infinit.cz/files/sazba-infinit-news-01-2023.pdf', SKI = 'https://www.saunaskillers.com/?lang=en', SKFB = 'https://www.facebook.com/saunaskillers', SPAB = 'https://www.spabusiness.com/wellness-news/Hamlet-Robin-Hood-and-Marie-Curie-inspire-sauna-masters-at-Aufguss-World-Championships-2021/348446';
const zidek = {
  displayName:'Róbert Židek', aliases:['Robert Zidek','Robert Židek','Róbert Zídek'],
  title:'Mistrz Świata Aufguss WM 2021 i 2023 solo, 2025 w drużynie', titleSrc:'https://aufguss-wm.com/aufguss-wm-2025-a-championship-to-remember/',
  shortName:'Róbert', shortGen:'Róberta',
  roles:[ { label:'Zawodnik', on:true }, { label:'Szkoleniowiec SaunaSkillers', on:true }, { label:'Sędzia', on:true }, { label:'Prowadzi zespół saunamistrzów Infinit Sen', on:true } ],
  cover:'ceremony-red', portrait:'portrait-towel', podium:'saunafest-2024',
  layout:{ coverTall:true, stylesLarge:true, showcaseUp:true, calendarUp:true, showsOnPhone:3, galleryRowsOnPhone:4, noGroupNote:true },
  photos:[
    zi('ceremony-red','01-hero-red-ceremony-infinit-sen',1600,1067,'Ceremonia w Infinit Sen: ręcznik w locie na całą szerokość kadru, czerwone światło',{ cap:'Ceremonia w Infinit Sen, Senohraby', credit:'Infinit Sen', page:'https://sen.infinit.cz/battle-of-gladiators', album:'ceremonie', focus:'50% 40%', focusM:'56% 40%' }),
    zi('lake-terrace','04-freestyle-lake-terrace',1600,832,'Freestyle na tarasie nad jeziorem, w tle góry',{ cap:'Masters Freestyle Aufguss', credit:'Masters Freestyle Aufguss', page:'https://anada-9755.myshopify.com/products/modern-classic-waving-workshop-with-robert-zidek-4th-5th-february-2027', album:'ceremonie' }),
    zi('portrait-towel','03-portrait-towel-infinit-cup',1080,619,'Portret w saunie z ręcznikiem zwiniętym w powietrzu nad ramieniem',{ cap:'Portret w saunie, Infinit Cup', credit:'Bathhouse', page:'https://www.abathhouse.com/aufguss-event-2026', album:'ceremonie', focus:'41% 35%', focusM:'41% 35%' }),
    zi('hamlet-2021','05-hamlet-theatre-2021',1500,1356,'Spektakl z 2021 roku: w jednej ręce „Hamlet”, w drugiej czaszka z rekwizytów',{ cap:'Spektakl z „Hamletem”, 2021', credit:'Ryszard Rak', page:'https://www.spabusiness.com/wellness-news/Hamlet-Robin-Hood-and-Marie-Curie-inspire-sauna-masters-at-Aufguss-World-Championships-2021/348446', album:'ceremonie' }),
    zi('herbal-ritual','19-herbal-ritual-infinit-sen',1600,734,'Rytuał ziołowy w Infinit Sen: wiązka lawendy nad misą z kadzidłem',{ cap:'Rytuał ziołowy w Infinit Sen. Na zdjęciu prowadzi inna osoba', credit:'Infinit Sen', page:'https://sen.infinit.cz/saunove-ceremonialy', album:'ceremonie' }),
    zi('masterclass','22-masterclass-wave',1080,1616,'Róbert w czerwonej koszulce trenera pokazuje rzut ręcznikiem, obok uczestnik patrzy na ruch',{ cap:'Masterclass w Fontanivie, lipiec 2026', credit:'Aufguss.it', page:SKFB, album:'szkolenia', focus:'60% 22%', focusM:'60% 24%' }),
    zi('masterclass-high','23-masterclass-towel-high',1080,1616,'Róbert z profilu, ręcznik rozłożony wysoko nad głową',{ cap:'Masterclass w Fontanivie, lipiec 2026', credit:'Aufguss.it', page:SKFB, album:'szkolenia', focus:'60% 12%', focusM:'60% 14%' }),
    zi('wm-2021','06-wm2021-victory-confetti',920,707,'Chwila po zwycięstwie w Aufguss WM 2021: uniesione ręce i złote konfetti',{ cap:'Aufguss WM 2021, Termy Rzymskie, Czeladź', credit:'Ryszard Rak / Večerní Praha', page:'https://www.vecerni-praha.cz/saunovi-mistri-sveta-pochazeji-z-aquapalace-praha/', album:'turnieje' }),
    zi('wm-2023','07-wm2023-gold',1080,720,'Podium solo Aufguss WM 2023 w Satamie: w środku Róbert Židek z pucharem za pierwsze miejsce',{ cap:'Aufguss WM 2023, Satama', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2025-team','09-wm2025-team-gold',1080,720,'Podium drużyn Aufguss WM 2025 w Aquardens: w środku trio z seansu „Our Fair Lady”',{ cap:'Aufguss WM 2025, Aquardens, drużyna', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2024','08-wm2024-podium',1600,1067,'Podium solo Aufguss WM 2024 w Thermen Bussloo: Róbert Židek drugi z prawej, z pucharem za trzecie miejsce',{ cap:'Aufguss WM 2024, Thermen Bussloo', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2025-solo','10-wm2025-singles-podium',1080,720,'Podium solo Aufguss WM 2025: Róbert Židek po lewej, z pucharem za drugie miejsce',{ cap:'Aufguss WM 2025, Aquardens, solo', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('wm-2026','11-wm2026-podium',1600,1172,'Podium solo Aufguss WM 2026 w Satamie: Róbert Židek w pomarańczowym ponchu, z pucharem za trzecie miejsce',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak', page:WM, album:'turnieje' }),
    zi('saunafest-2024','12-saunafest-2024-team',1600,1067,'SaunaFest 2024: David Zatočil, Róbert Židek i Lukáš Luska z pucharem za trzecie miejsce drużyn',{ cap:'SaunaFest 2024, z Davidem Zatočilem i Lukášem Luską', credit:'Ryszard Rak / Infinit Sen', page:'https://sen.infinit.cz/battle-of-gladiators', album:'turnieje' }),
    zi('waving-practice','13-waving-practice-uk-2026',900,1600,'Ćwiczenia z ręcznikiem przed UK Aufguss Championships 2026: Róbert Židek i Eliška Židek Blažková',{ cap:'Przed UK Aufguss Championships 2026, z Elišką Židek Blažkovą', credit:'Peter Storrie / Finnmark', page:'https://wildsaunaguide.com/uk-aufguss-championships-2026/', album:'szkolenia' }),
    zi('course-zuiver','25-course-zuiver',1600,1200,'Uczestnicy kursu wyrzucają ręczniki w górę, z przodu klęczą David i Róbert z ręcznikami SaunaSkillers',{ cap:'Kurs w Zuiver, Amsterdam, czerwiec 2026', credit:'SaunaSkillers', page:SKFB, album:'szkolenia', focus:'50% 45%' }),
    zi('course-fala','26-course-fala-lodz',1536,2048,'Grupa po kursie w fioletowym świetle, z przodu klęczą Róbert i David',{ cap:'Kurs dla Aquaparku Fala w Łodzi', credit:'SaunaSkillers', page:SKFB, album:'szkolenia', focus:'50% 60%', focusM:'50% 60%' }),
    zi('skillers-team','27-saunaskillers-team',2400,889,'Piątka SaunaSkillers pochylona do siebie, czarno-biały portret na turkusowym tle',{ cap:'Drużyna SaunaSkillers', credit:'SaunaSkillers', page:SKFB, album:'kulisy', focus:'50% 100%', focusM:'50% 100%' }),
    zi('loylymasters-towels','14-loylymasters-towels-aromen',1600,900,'Róbert Židek i David Zatočil z ręcznikami LoylyMasters by Aromen',{ cap:'LoylyMasters by Aromen, z Davidem Zatočilem', credit:'Aromen', page:'https://www.aromen.be/', album:'szkolenia' }),
    zi('loylymasters-robes','15-loylymasters-robes-uk-2023',1600,1067,'UK Aufguss Championships 2023: Róbert Židek i Eliška Židek Blažková w szlafrokach LoylyMasters by Aromen',{ cap:'UK Aufguss Championships 2023, z Elišką Židek Blažkovą', credit:'British Sauna Society', page:'https://www.britishsaunasociety.org.uk/events/advanced-aufguss-master-training-with-anada', album:'kulisy' }),
    zi('series-towel','16-product-saunaskillers-towel',1000,667,'Ręcznik SaunaSkillers z haftowanym logo',{ cap:'Ręcznik SaunaSkillers', credit:'SaunaSkillers', page:SKI }),
    zi('infinit-sauna','02-infinit-sen-ceremony-sauna-wide',2000,1334,'Duża sauna ceremonialna bez gości: pośrodku piec, pomarańczowe i fioletowe światło',{ cap:'Sauna ceremonialna w Infinit Sen, Senohraby', credit:'Infinit Sen', page:'https://sen.infinit.cz/en/sauna-events', album:'ceremonie', focus:'50% 62%' }),   // zdjęcie miejsca, bez Róberta: na końcu galerii
  ],
  styles:[
    { id:'relax', favorite:true, photo:'portrait-towel', desc:'Prowadzi je najchętniej. Cisza, zioła i goście, którzy wychodzą naprawdę wyciszeni.', src:INFO },
    { id:'freestyle', favorite:true, photo:'lake-terrace', desc:'Rzuty, obroty i podania ręcznika w rytm muzyki. W 2025 roku wygrał Masters of Freestyle.', src:INFO },
    { id:'show', photo:'hamlet-2021', desc:'Kostium, rekwizyty i jedna historia od pierwszej do ostatniej rundy.', src:SKI },
    { id:'modern-classic', photo:'waving-practice', desc:'Czysta technika bez fabuły: przepływ powietrza, rytm i płynne przejścia.', src:'https://anada-9755.myshopify.com/products/modern-classic-waving-workshop-with-robert-zidek-4th-5th-february-2027' },
  ],
  /* medale: tabela Aufguss WM; fabuła spektaklu 2021: spabusiness.com; tytuły krajowe drużyny: opis strony SaunaSkillers na Facebooku */
  showcase:[
    { name:'Siedem medali', nav:'Medale', kind:'Mistrzostwa świata Aufguss WM, 2019–2026', tone:'medale', photo:'hamlet-2021', lead:'Trzy złota, srebro i trzy brązy. Od 2023 roku Róbert Židek co roku wraca z mistrzostw świata z medalem.',
      note:'Zaczęło się od brązu w 2019 roku. Dwa lata później przyszło złoto za spektakl o starzejącym się aktorze, który rozpaczliwie próbuje zagrać Hamleta i walczy z własnymi demonami.',
      steps:[
        { photo:'wm-2021', place:1, title:'Solo, 2021', sub:'Termy Rzymskie, „Behind the scenes”', tId:'aufguss-wm' },
        { photo:'wm-2023', place:1, title:'Solo, 2023', sub:'Satama', tId:'aufguss-wm' },
        { photo:'wm-2025-team', place:1, title:'Drużyna, 2025', sub:'Aquardens, „Our Fair Lady”', tId:'aufguss-wm' },
        { photo:'wm-2025-solo', place:2, title:'Solo, 2025', sub:'Aquardens, „What People Live By”', tId:'aufguss-wm' },
        { photo:'wm-2024', place:3, title:'Solo, 2024', sub:'Thermen Bussloo', tId:'aufguss-wm' },
        { photo:'wm-2026', place:3, title:'Solo, 2026', sub:'Satama', tId:'aufguss-wm' },
      ] },
    { name:'SaunaSkillers', kind:'Pięć osób, jedna drużyna', tone:'morski', band:true, photo:'skillers-team', lead:'Róbert, Eliška, Lukáš, Kateřina i David. Uczą pracy z ręcznikiem, gry aktorskiej i układania ceremonii.',
      note:'Drużyna ma na koncie 16 tytułów mistrza kraju. Ma też własny ręcznik do pracy z parą.',
      steps:[
        { photo:'masterclass', title:'Szkolenia', sub:'Od pierwszego chwytu po układy do muzyki', to:'#szkolenia' },
        { photo:'course-zuiver', title:'Kursy w obiektach', sub:'Dwa dni pracy z zespołem, także za granicą' },
        { photo:'series-towel', title:'Ręcznik SaunaSkillers', sub:'Projekt i produkcja w Czechach', to:'#kolekcja' },
      ] },
  ],
  signatureShows:[
    { name:'Behind the scenes', style:'show', desc:'Aktor, Hamlet i to, czego nie widać ze sceny. Złoto mistrzostw świata 2021.', src:SPAB },
    { name:'What People Live By', style:'show', desc:'Srebro mistrzostw świata 2025.', src:WM },
    { name:'Our Fair Lady', style:'show', desc:'Spektakl na troje, z Barborą Brožovą i Gáborem Tapolcaiem. Złoto drużynowe 2025.', src:WM },
    { name:'Believe', src:INFO },
  ],
  tour:{ name:'Ręcznik w podróży', tone:'morze', photo:'masterclass-high', lead:'Kursy i gościnne ceremonie z 2026 roku. Najbliższe terminy są niżej, w kalendarzu.', src:[SKFB, 'https://www.abathhouse.com/aufguss-event-2026', 'https://www.besenova.com/en/activities-events/activities/become-a-sauna-master'], stops:[
    { when:'Listopad', place:'Tyrol Południowy', flag:'it', t:'Sauna Around Week w Dolce Vita Hotels' },
    { when:'12 lipca', place:'Fontaniva', flag:'it', t:'Masterclass technik zaawansowanych', d:'Z Sigrid van Rijswijk, uznana przez włoską organizację AISA.' },
    { when:'26–27 czerwca', place:'Amsterdam', flag:'nl', t:'Dwudniowy kurs w Zuiver, z Davidem Zatočilem' },
    { when:'6–7 marca', place:'Beszeniowa', flag:'sk', t:'Kurs saunamistrza w Wodnym Parku Bešeňová' },
    { when:'Styczeń', place:'Nowy Jork', flag:'us', t:'Gościnne ceremonie w Bathhouse' },
  ] },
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
  bio:'Współtworzy SaunaSkillers: szkoli saunamistrzów, a na zajęciach pracuje własnym ręcznikiem drużyny. Od niedawna także sędziuje. Zasiadał w jury czeskich kwalifikacji The Battle of Gladiators. Na co dzień prowadzi zespół saunamistrzów w Infinit Sen pod Pragą.\n\nPierwszy kurs prowadzenia ceremonii ukończył, gdy pracował w strefie wellness na Słowacji. Przez kolejne dwa lata doskonalił technikę w niemieckim resorcie, pod okiem Roba Keijzera. Później był Aquapalace pod Pragą, a od 2021 roku jest Infinit Sen.\n\nNa zawody jeździ od 2016 roku. Oprócz medali mistrzostw świata ma tytuły mistrza Czech i Słowacji. Nowojorskie Bathhouse, gdy zapraszało na jego ceremonie w styczniu 2026 roku, przedstawiło go jako kandydata do miana najlepszego w historii aufgussu.',
  bioSrc:[INFO, WM, SKI, 'https://www.abathhouse.com/aufguss-event-2026', 'https://sen.infinit.cz/battle-of-gladiators'],
  facts:[ ['Muzyka w ceremoniach','CloZee, Bocelli, Rossini'] ],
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
  trainer:true, trainingPhoto:'course-fala', trainingIntro:'Uczy razem z drużyną SaunaSkillers. Zależy mu, żeby każdy znalazł własny styl, zamiast kopiować jego ruchy.', trainingSrc:SKI,
  trainingTopics:[ { t:'Ręcznik', d:'Chwyty, ustawienie ciała i praca w duecie, od podstaw po układy mistrzowskie.' }, { t:'Gra aktorska', d:'Budowanie postaci, kontakt z publicznością i emocje pokazane bez słów.' }, { t:'Budowa ceremonii', d:'Historia, muzyka, zapachy i narastające napięcie.' }, { t:'Zespoły', d:'Warsztaty w obiekcie i stała opieka nad ekipą hotelu albo centrum wellness.' } ],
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
const MPFB = 'https://www.facebook.com/maciekpiczura.aufgusstrainer/', MPFB_C = 'Facebook, Maciek Piczura';
const HZ = 'https://www.hellozdrowie.pl/uwielbiam-w-saunowaniu-to-ze-kiedy-wszyscy-sa-nago-bariery-znikaja-widac-czlowieka-nie-cialo-nie-pozory-i-to-jest-piekne-mowi-saunamistrz-maciej-piczura/', WANGA = 'https://saunawanga.pl/maciej-piczura-sauna-to-styl-zycia-nie-zawody/', ONET = 'https://wiadomosci.onet.pl/krakow/maciej-piczura-z-chocholowskich-term-zostal-saunowym-mistrzem-swiata/8cb4svc', PR4 = 'https://www.polskieradio.pl/10/4758/Artykul/3638153,Saunamistrz-Maciej-Piczura-o-sztuce-saunowania';
const piczura = {
  title:'Mistrz świata Aufguss WM 2018 i 2022 solo, 2018 w drużynie', titleSrc:WM, titleAlso:[ { tId:'aufguss-wm', year:2018, team:true } ], shortName:'Maciej', shortGen:'Macieja',
  origin:'Kraków',
  roles:[ { label:'Zawodnik', on:true }, { label:'Szkoleniowiec Polskiego Towarzystwa Saunowego', on:true } ],
  cover:'gold-towel', portrait:'gold-portrait', wide:'bw-towel',
  layout:{ coverTall:true, stylesLarge:true, showcaseUp:true, calendarUp:true, wideAfterStyles:true, wideOnPhone:true, showsOnPhone:4, galleryRowsOnPhone:4, noGroupNote:true },
  photos:[
    // 40–52: publiczna strona Macieja na Facebooku, 29.12.2026. Podpisy i daty: research/saunamistrzowie/maciej-piczura/MATERIAL.md
    mp('gold-towel','40-gold-armour-towel',1600,1067,'Maciej w złotej zbroi z tarczą, w drugiej ręce ręcznik w pełnym rozłożeniu, za nim kamienne łuki',{ cap:'W zbroi gladiatora, Termy Rzymskie, 2026', credit:MPFB_C, page:MPFB, album:'ceremonie', focus:'50% 42%', focusM:'64% 42%' }),
    mp('dark-armour','41-dark-armour-helmet',1600,1067,'Maciej w czarnym pancerzu trzyma hełm z czerwonym pióropuszem, patrzy w bok',{ cap:'Przed play-offami The Battle of Gladiators, 2026', credit:MPFB_C, page:MPFB, album:'turnieje', focus:'50% 25%', focusM:'46% 25%' }),
    mp('colosseum','42-colosseum-towel',1600,1067,'Uśmiechnięty Maciej z ręcznikiem uniesionym nad głową, za nim piec i kopuła Colosseum',{ cap:'Colosseum Sauna Arena, Termy Rzymskie, 2026', credit:MPFB_C, page:MPFB, album:'turnieje', focus:'50% 30%', focusM:'50% 30%' }),
    mp('bw-towel','43-bw-towel',1600,1067,'Czarno-biały profil w zbroi, ręcznik skręcony w wyciągniętej ręce',{ cap:'Ręcznik zamiast miecza, 2026', credit:MPFB_C, page:MPFB, album:'ceremonie', focus:'60% 35%', focusM:'66% 35%' }),
    mp('playoff-2026','44-podium-playoff-2026',1500,1000,'Trzech zawodników w niebieskich poncho z figurami gladiatorów, w środku Maciej z największą',{ cap:'Play-offy The Battle of Gladiators, październik 2026', credit:MPFB_C, page:MPFB, album:'turnieje', focus:'50% 30%' }),
    mp('gladiators-2025','45-podium-gladiators-2025',1600,1067,'Podium mężczyzn w szarych hełmach z wełny, Maciej z lewej z dyplomem za trzecie miejsce',{ cap:'The Battle of Gladiators 2025, Termy Rzymskie', credit:MPFB_C, page:MPFB, album:'turnieje', focus:'45% 35%' }),
    mp('towel-wave','46-towel-wave-2025',1600,1065,'Maciej w stroju gladiatora śmieje się znad ręcznika, który przecina kadr',{ cap:'The Battle of Gladiators 2025', credit:'Termy Rzymskie', page:MPFB, album:'turnieje', focus:'50% 30%', focusM:'52% 30%' }),
    mp('blue-stage','47-blue-stage-2025',1600,1067,'Niebieska scena: Maciej odchyla głowę, ręcznik unosi się nad jego ramieniem',{ cap:'The Battle of Gladiators 2025', credit:'Termy Rzymskie', page:MPFB, album:'turnieje', focus:'55% 35%', focusM:'60% 35%' }),
    mp('costume','48-costume-pulpit',1280,1706,'Czarno-białe zdjęcie: Maciej w siwej peruce i surducie przy drewnianym pulpicie, za nim krzyż',{ cap:'Maciej w roli', credit:'Termy Rzymskie', page:MPFB, album:'ceremonie', focus:'45% 30%', focusM:'45% 30%' }),
    mp('costume-close','49-costume-close',1280,1698,'Ta sama postać z dłonią przy twarzy, pochylona nad pulpitem',{ cap:'Maciej w roli', credit:'Termy Rzymskie', page:MPFB, album:'ceremonie', focus:'45% 38%', focusM:'45% 38%' }),
    mp('gold-portrait','50-gold-portrait',1600,1600,'Portret w złotej zbroi, Maciej patrzy w górę ponad tarczą',{ cap:'Portret w zbroi, 2026', credit:MPFB_C, page:MPFB, album:'kulisy', focus:'56% 25%', focusM:'56% 25%' }),
    mp('gold-sword','51-gold-sword',1280,1920,'Maciej w złotej zbroi celuje mieczem w obiektyw',{ cap:'W zbroi gladiatora, 2026', credit:MPFB_C, page:MPFB, album:'kulisy', focus:'52% 30%' }),
    mp('interview','52-interview-aquardens-2025',1200,800,'Maciej w koszulce reprezentacji mówi do mikrofonu, wokół pełna sauna i kamera',{ cap:'Aufguss WM 2025, Aquardens', credit:'Aquardens', page:MPFB, album:'kulisy', focus:'50% 30%' }),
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
    { id:'freestyle', photo:'towel-wave', desc:'Sam ręcznik i muzyka, którą wybiera jury. W tej formule dwa razy został mistrzem świata.', src:WCF },
    { id:'show', photo:'costume-close', desc:'Trzy rundy połączone jedną historią z morałem. Do tego kostium i zapach dobrany do emocji każdej części.', src:HZ },
    { id:'modern-classic', photo:'wanga-stones', desc:'Mniej scenografii, więcej pracy z ciepłem, muzyką i zapachem.', src:WANGA },
    { id:'classic', photo:'chocholow-window', desc:'Równe rozprowadzanie ciepła ręcznikiem. Według Macieja to około 70% pracy, reszta to efektowne triki.', src:HZ },
  ],
  /* tytuły: tabela Aufguss WM i hall of fame WCF; play-offy 2026: post organizatora na stronie Macieja; ex aequo 2022: aufguss-wm.com */
  showcase:[
    { name:'Mistrz świata', nav:'Tytuły', kind:'Mistrzostwa świata Aufguss WM', tone:'medale', photo:'wm-2018', lead:'W 2018 roku dwa złota na jednych mistrzostwach: solo i w drużynie z Karoliną Jarząbek. Cztery lata później trzecie, znowu solo.',
      steps:[
        { photo:'wm-2022', place:1, title:'Solo, 2022', sub:'„It’s too late”, ex aequo z Laurą Lenders', tId:'aufguss-wm' },
        { photo:'wm-2021', place:3, title:'Solo, 2021', sub:'„Defender of Sherwood”', tId:'aufguss-wm' },
        { photo:'interview', title:'Aquardens, 2025', sub:'Siódme miejsce solo' },
      ] },
    { name:'W roli', nav:'Teatr', kind:'Autorskie spektakle', tall:true, photo:'costume', lead:'Skazany bez winy i sędzia, który wydał wyrok. W „It’s too late” Maciej zagrał obu.',
      note:'Krzesło elektryczne na scenę zbudował z pomocą rodziców. Na zdjęciu Maciej w jednej ze swoich ról.' },   // fabuła i rekwizyt: HZ; tytułu ani roku seansu ze zdjęcia nie znamy, wpis jest z 2025 roku
    { name:'Gladiator', nav:'Gladiator', kind:'The Battle of Gladiators, Termy Rzymskie', tone:'arena', photo:'dark-armour', lead:'Dwa tytuły mistrza świata w pojedynkach na ręczniki, w 2023 i 2024 roku. Od tamtej pory co roku stoi na podium finału.',
      note:'W październiku 2026 wygrał play-offy. Kolejny finał: 23–27 lutego 2027 w Czeladzi.',
      steps:[
        { photo:'playoff-2026', place:1, title:'Play-offy, 2026', sub:'Awans do finału' },
        { photo:'gladiators-2025', place:3, title:'Finał, 2025', sub:'Obok Davida Zatočila i Macieja Skalanego', tId:'battle-of-gladiators' },
        { photo:'colosseum', title:'Colosseum', sub:'Ręcznik pod kopułą Term Rzymskich' },
      ] },
  ],
  signatureShows:[
    { name:'It’s too late', style:'show', desc:'O przebaczeniu, z którym nie warto czekać. Złoto mistrzostw świata 2022.', src:HZ },
    { name:'Defender of Sherwood', style:'show', desc:'Z tym seansem stanął na podium mistrzostw świata w 2021 roku.', src:WM },
    { name:'Requiem I didn’t write', style:'show', desc:'W programie sylwestra 2026 w Termach Rzymskich.', src:'https://termyrzymskie.pl/pl/termy/wydarzenia' },
    { name:'Podłazy', desc:'Seans z Natalią Kolbusz, także na sylwestra w Czeladzi.', src:'https://termyrzymskie.pl/pl/termy/wydarzenia' },
  ],
  tour:{ name:'Szkolenia w drodze', nav:'W drodze', photo:'wanga-smile', lead:'Dwa dni z ręcznikiem w ręku. Tak wyglądał kalendarz szkoleń w 2026 roku.', src:[MPFB], stops:[
    { when:'Marzec i listopad', place:'Gorzów Wielkopolski', flag:'pl', t:'Dwa szkolenia w Olimpia Sauna & Spa' },
    { when:'Maj i październik', place:'Pod Rzeszowem', flag:'pl', t:'Dwa szkolenia w Hotelu Blue Diamond Active Spa' },
    { when:'Styczeń', place:'Bąkowo', flag:'pl', t:'Szkolenie zaawansowane w Wanga Sauna & Spa' },
    { when:'Za granicą', place:'Körmend', flag:'hu', t:'Szkolenie w węgierskim MJUS Resort & Thermal Park' },
  ] },
  aromaList:[
    { name:'Rumianek', scent:'chamomile', favorite:true, desc:'Na rozluźnienie. Otwierał seans „It’s too late”.', src:HZ },
    { name:'Mięta i eukaliptus', scent:'mint', desc:'Wybór na upalne dni.', src:HZ },
    { name:'Cytrusy i kwiat pomarańczy', scent:'citrus', desc:'Dla orzeźwienia.', src:HZ },
    { name:'Kawa i rozmaryn', scent:'coffee', desc:'Na pobudzenie.', src:HZ },
  ],
  aromaStory:{ title:'It’s too late', rounds:['rumianek','kawa, kardamon i czerwona pomarańcza','rozmaryn z miętą bergamotową'], src:HZ },
  quote:'Dla mnie sauna to nie tylko rywalizacja – to styl życia.', quoteSrc:{ text:'Rozmowa z Wanga Sauna & Spa, 2025', url:WANGA },
  bio:'Zawodnik i certyfikowany szkoleniowiec Polskiego Towarzystwa Saunowego. Ceremonie prowadzi w SaunaPark Platinium w Krakowie, a gościnnie w saunach w całej Polsce i na Węgrzech.\n\nMaciej Piczura zaczynał jako ratownik na basenach termalnych. Przełożony namówił go na jeden seans. Miesiąc później były kursy, potem zawody i długie lata pracy w Chochołowskich Termach.\n\nOprócz tytułów mistrza świata ma mistrzostwo Polski z 2023 i 2025 roku. Sauną zajmuje się od dekady, a spodnie, w których reprezentacja Polski wystąpiła na mistrzostwach w 2025 i 2026 roku, to jego projekt.',
  bioSrc:[HZ, WM, WCF, PR4, MPFB],
  aromas:'', style:'',
  venues:[
    { name:'SaunaPark Platinium', city:'Kraków', country:'Polska', flag:'pl', id:281, is_home:true, note:'Obecne miejsce pracy' },   // Kamil, 23.12.2026
    { name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl', id:14, photo:true, note:'Przez wiele lat miejsce pracy, dziś okazjonalnie' },
    { name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', id:13, note:'Aufguss WM 2021, The Battle of Gladiators' },
    { name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', id:55, note:'Aufguss WM 2018' },
  ],
  extraResults:[
    { tId:'aufguss-wm', year:2022, cat:'solo', show:'It’s too late' }, { tId:'aufguss-wm', year:2021, cat:'solo', show:'Defender of Sherwood' },
    { tId:'aufguss-wm', year:2022, cat:'freestyle', catKey:'freestyle', place:1, src:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-po-raz-kolejny-mistrzem-swiat-saunamistrzow/' },
    { tId:'aufguss-wm', year:2025, cat:'solo', place:7, points:'506', src:WM },
    { tId:'battle-of-gladiators', year:2023, cat:'freestyle', place:1, src:WCF }, { tId:'battle-of-gladiators', year:2024, cat:'freestyle', place:1, src:WCF },
    { award:true, year:2026, text:'Play-offy The Battle of Gladiators, październik 2026: 1. miejsce wśród mężczyzn', src:MPFB },
    { award:true, year:2026, text:'Kwalifikacje The Battle of Gladiators, Tarnowskie Góry, maj 2026: 1. miejsce wśród mężczyzn', src:MPFB },
    { title:'The Towel Masters Show', year:2021, cat:'pokaz z ręcznikiem', place:1, scope:'miedzynarodowe', src:'https://www.chocholowskietermy.pl/bez-kategorii/maciej-piczura-ii-wicemistrzem-swiata/' },
    { tId:'mp-aufguss-wm', year:2022, cat:'solo', place:2, src:NAT },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:6, points:'321', scope:'krajowe', src:'https://saunawanga.pl/wyniki-modern-classic-cup-poland-2025/' },
  ],
  madeToOrder:{ label:'Spodnie na miarę', short:'spodnie', was:['maciej-piczura','piczura-recznik','piczura-wachlarz','piczura-koszulka','piczura-trening'], photo:'trousers-satama', photos:['trousers-verona','trousers-stage'], desktopOnly:['trousers-stage'], details:['ladle-bucket','ice-stove'], detailsCap:'Maciej w spodniach z folkowym zdobieniem',
    intro:'Spodnie do sauny z folkowym zdobieniem na bokach. Każda para jest w całości szyta na zamówienie, a kolejne osoby trafiają tu z polecenia.',
    fact:'W spodniach od Macieja cała reprezentacja Polski wystąpiła na mistrzostwach świata w Aquardens pod Weroną (2025) i w Satamie (2026).',
    steps:[ ['Pomiar','Zaczyna się od Twoich wymiarów, bo gotowych rozmiarów nie ma.'], ['Szycie','Para powstaje dla jednej osoby, ze zdobieniem na bokach.'] ],
    ask:'Zapytaj o spodnie', src:null, srcNote:'Kamil' },
  podium:'trophies-close',
  social:{ fb:'https://www.facebook.com/maciekpiczura.aufgusstrainer/', ig:'https://www.instagram.com/maciekpiczura_aufguss_trainer/', www:null },
  links:[ { label:'TikTok', url:'https://www.tiktok.com/@maciek_piczura_aufguss' }, { label:'Rozmowa w Polskim Radiu Czwórka', url:PR4 }, { label:'Wywiad w HelloZdrowie', url:HZ } ],
  trainer:true,
  trainingIntro:'Dwudniowe szkolenia dla początkujących i dla tych, którzy chcą dopracować warsztat. Najwięcej jest praktyki.', trainingSrc:MPFB,
  trainingTopics:[ { t:'Ręcznik', d:'Technika i pełna kontrola ruchu.' }, { t:'Muzyka', d:'Choreografia i praca z rytmem.' }, { t:'Show', d:'Świadome budowanie seansu i jego klimatu.' }, { t:'Własny styl', d:'Pewność siebie i kontakt z gośćmi.' } ],
};

/* ═════════ Dominika Szołtysek ═════════ */
const ds = (id, file, w, h, alt, o) => ph('dominika-szoltysek', id, file, w, h, alt, o);
const TY = 'https://wodnypark.tychy.pl/aktualnosci/729,dominika-szoltysek-nowa-koordynatorka-saun-ksiazecych-kolejne-sukcesy-naszej-saunamistrzyni', LODZ = 'https://wodnypark.tychy.pl/aktualnosci/730,cale-podium-dla-saun-ksiazecych-nasi-saunamistrzowie-triumfuja-w-lodzi', DOM = 'https://domiko-store.pl/o-marce/';
const szoltysek = {
  title:'Mistrzyni świata we freestyle’u, The Battle of Gladiators 2024', titleSrc:WCF, origin:'Śląsk', noun:'saunamistrzyni', brand:'domiko', brandProduct:'domiko-poncho-classic', brandFocus:'50% 24%',
  roles:[ { label:'Zawodniczka', on:true }, { label:'Koordynatorka Saun Książęcych', on:true }, { label:'Marka DOMIKO', on:true } ],
  cover:'towel-blue', portrait:'portrait-lake', podium:'podium-2024',
  photos:[
    ds('towel-blue','07-ksiazece-sauna-cup-2024-blue-towel',1440,988,'Szeroki ruch dużym ręcznikiem w niebieskim świetle, w tle ławy Saun Książęcych',{ cap:'Sauna Cup 2024, Sauny Książęce, Tychy', credit:'Ryszard Rak', page:'https://www.facebook.com/photo/?fbid=390864190254277', album:'ceremonie', focus:'50% 24%', focusM:'62% 30%' }),
    ds('gladiators-dress','10-gladiators-2024-white-dress-towel',1440,960,'Pałac Saturna: ruch białym ręcznikiem, biała suknia z czerwoną szarfą i wianek na włosach',{ cap:'The Battle of Gladiators 2024, Pałac Saturna, Czeladź', credit:'Ryszard Rak / Miłosz Nycz', page:'https://www.facebook.com/photo/?fbid=395087716498591', album:'turnieje', focus:'60% 40%' }),
    ds('gladiators-toss','09-gladiators-2024-green-towel-toss',1440,960,'Pałac Saturna: ręcznik wyrzucony w powietrze pod kasetonowym sufitem, strój gladiatorki',{ cap:'The Battle of Gladiators 2024, Pałac Saturna, Czeladź', credit:'Ryszard Rak / Miłosz Nycz', page:'https://www.facebook.com/photo/?fbid=395087709831925', album:'turnieje', focus:'60% 40%' }),
    ds('pts-towel','11-pts-freestyle-towel-sauna',1600,1023,'Jasna drewniana sauna: zwinięty biały ręcznik uniesiony w ruchu, spodnie w ananasy',{ cap:'Praca z ręcznikiem', credit:'PTS Freestyle', page:'https://www.facebook.com/photo/?fbid=255271363821620', album:'ceremonie', focus:'60% 30%' }),
    ds('portrait-lake','02-portrait-lake',1067,1600,'Portret w plenerze, w tle jezioro i góry',{ cap:'Portret, DOMIKO', credit:'DOMIKO', page:'https://domiko-store.pl/', album:'kulisy', focus:'57% 22%', focusM:'57% 22%' }),
    ds('podium-2024','01-world-champion-2024-podium',1600,1067,'Podium kobiet The Battle of Gladiators 2024 w Pałacu Saturna: w środku Dominika Szołtysek z medalem i dyplomem',{ cap:'The Battle of Gladiators 2024, Pałac Saturna, Czeladź', credit:'Ryszard Rak / Aufguss WCF', page:WCF, album:'turnieje' }),
    ds('podium-2023','03-pts-freestyle-2023-podium',768,1024,'Puchar PTS Freestyle 2023 w Tychach: Dominika Szołtysek z lewej, z wachlarzem',{ cap:'Puchar PTS Freestyle 2023, Tychy', credit:'Ryszard Rak / Polskie Towarzystwo Saunowe', page:'https://www.tychy.pl/2023/12/04/tyszanie-saunamistrzami-polski/', album:'turnieje' }),
    ds('event-sauna','04-saunas-ksiazece-event-sauna',1600,1067,'Sauna pokazowa w Saunach Książęcych w Tychach',{ cap:'Sauna pokazowa w Saunach Książęcych, Tychy', credit:'Wodny Park Tychy', page:'https://wodnypark.tychy.pl/atrakcje/6,strefa-saun-i-lazni-piwnych' }),   // bez albumu: ta sama sauna jest w karcie obiektu niżej
    ds('series-hammam','06-domiko-hammam-back',1066,1600,'Hammam DOMIKO w niebieskie pasy',{ cap:'Hammam DOMIKO', credit:'KONCEPTLESS dla DOMIKO', page:'https://domiko-store.pl/', focus:'50% 40%' }),
  ],
  styles:[
    { id:'freestyle', desc:'Efektowne techniki z ręcznikiem, rytm i kontakt z publicznością. W tej formule zdobyła mistrzostwo świata w 2024 roku.', photo:'gladiators-dress', src:TY },
    { id:'towel-battle', desc:'Bezpośrednie starcia w systemie pucharowym: trudność techniki, płynność, muzykalność i rozprowadzanie ciepła.', photo:'gladiators-toss', src:LODZ },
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
  // Camp Bułgara: blok na profilu (AWTrainers.campHtml) i pierwsza karta w zakładce „Szkoleniowcy”. Termin i miejsce bierze z wydarzenia eventId.
  camp:{ name:'Camp Bułgara', eventId:808, url:'https://sieraj.pl/kursy/akademia-bulgara/', src:'https://sieraj.pl/kursy/akademia-bulgara/',
    lead:'Pięciodniowy wyjazd szkoleniowy Akademii Bułgara: ręcznik i praca z muzyką, wachlarz, aromaterapia.', edition:'To już szósty Camp.',
    past:'Na czwartym Campie był Sylwester, na piątym wesele. Co będzie na szóstym i kto przyjedzie jako gość specjalny, organizator jeszcze nie zdradza.', pastSrc:'https://sieraj.pl/kursy/akademia-bulgara/', photo:'garden',
    team:[ { t:'Ręcznik i praca z muzyką', who:['Radosław Sieraj'] }, { t:'Praca z wachlarzem', who:['Agnieszka Koziestańska-Łęczycka','Marcin Łęczycki'] }, { t:'Aromaterapia i rytuały zapachowe', who:['Dawid Bochen'] } ],
    pack:'W pakiecie są noclegi, wyżywienie, bloki szkoleniowe i program wieczorny. Dojazd we własnym zakresie, cenę podaje organizator.' },
  trainingIntro:'Akademia Bułgara: kurs podstawowy od zera, kurs zaawansowany z rzutami, muzyką i choreografią oraz warsztaty indywidualne. Grupa może umówić własny termin.', trainingSrc:'https://sieraj.pl/kursy/',
  trainingContact:{ label:'info@sieraj.pl', url:'mailto:info@sieraj.pl', src:'https://sieraj.pl/kontakt/' },
};

/* ═════════ Robert Sochacki ═════════ */
const so = (id, file, w, h, alt, o) => ph('robert-sochacki', id, file, w, h, alt, { credit:'Saunowy Staw', page:S21, album:'ceremonie', ...o });
const S22 = 'https://www.saunowystaw.pl/produkt/robert220325/', S21 = 'https://www.saunowystaw.pl/produkt/robert210325/', TG = 'https://parkwodny.com.pl/2025/08/25/podroz-dookola-swiata/';
const sochacki = {
  title:'Zwycięzca finału Turnieju Trzech Saun 2025',
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true }, { label:'Szkoleniowiec', on:true } ],
  cover:'pier-bowls', portrait:'pier-portrait', noShop:true,
  photos:[
    so('pier-bowls','01-hero-pier-singing-bowls',1600,1067,'Pomost nad wodą: misy dźwiękowe, dym z ziół i Robert Sochacki w trakcie rytuału',{ cap:'Rytuał z misami dźwiękowymi', focus:'50% 58%', focusM:'66% 50%' }),
    so('pier-towel','02-pier-towel-signature',1067,1600,'Praca ręcznikiem na pomoście, na ręczniku napis „Robert S.”',{ cap:'Praca ręcznikiem na pomoście', focus:'50% 35%' }),
    so('gardener','04-gardener-costume',1200,1600,'Kostium ogrodnika z konewką i kapeluszem we wnętrzu sauny',{ cap:'Kostium ogrodnika', focus:'50% 25%' }),
    so('pier-portrait','03-pier-portrait-towel',1067,1600,'Portret z uśmiechem i ręcznikiem na pomoście',{ cap:'Portret na pomoście', focus:'50% 20%', focusM:'50% 20%' }),
    so('wanderer','05-wanderer-snow',720,1080,'Strój wędrowca z kijem i stożkowym kapeluszem, śnieg',{ cap:'Strój wędrowca' }),
  ],
  styles:[
    { id:'show', photo:'pier-towel', desc:'Kostium, humor i pantomima. Popisowy numer to parodia Roberta Makłowicza, a „Ekspresem po Europie” to kolejowa podróż malarza opowiedziana bez słów.', src:S22 },
    { id:'relax', desc:'Spokojne zakończenie wieczoru: „Wędrowiec i woda” oraz „Ogrodnik i magiczna furtka”.', src:S21 },
    { id:'hot', desc:'Gorące, satyryczne seanse. „W marcu jak w garncu” wygrał edycję Sommer Hot 2024.', src:S22 },
    { id:'banya', desc:'Rytuały o ogniu i oczyszczeniu: „Historia ognia” i „Jaćwieski rytuał oczyszczenia”.', src:S21 },
  ],
  signatureShows:[
    { name:'Podróż kulinarna Roberta Makłowicza', style:'show', desc:'Popisowy seans: parodia znanego kucharza i telewizyjnego podróżnika.', src:TG },
    { name:'Ekspresem po Europie', style:'show', src:S22 }, { name:'W marcu jak w garncu', style:'hot', src:S22 }, { name:'Jaćwieski rytuał oczyszczenia', style:'banya', src:S22 }, { name:'Wędrowiec i woda', style:'relax', src:S22 },
    { name:'Wiosenne amory', style:'show', src:S21 }, { name:'Z ręcznikiem przez świat', style:'hot', src:S21 }, { name:'Historia ognia', style:'banya', src:S21 }, { name:'Ogrodnik i magiczna furtka', style:'relax', src:S21 },
    { name:'Podróż kolejowa po znanych europejskich kawiarniach', src:TG }, { name:'Podróż do magicznego ogrodu', style:'relax', src:TG },
  ],
  bio:'Robert Sochacki wygrał w 2025 roku finał Turnieju Trzech Saun, w którym liczy się suma punktów z trzech konkurencji: Relax, HOT i Banya. Wcześniej był pierwszy w edycji Sommer Hot 2024 i trzeci w finale 2023.\n\nKażdy seans jest osobną opowieścią z przesłaniem. W show parodiuje Roberta Makłowicza, a w innych rolach malarz jedzie pociągiem przez kawiarnie Europy, wędrowiec czeka nad jeziorem, aż woda się oczyści, a ogrodnik szuka magicznego ziela. Zapachy, muzyka, strój i rekwizyty mają do siebie pasować.\n\nPasją Roberta są zioła: sam je zbiera i przygotowuje na własne ceremonie. Szkoli też innych saunamistrzów i bywa gościem nocy saunowych, między innymi w Saunowym Stawie, Parku Wodnym w Tarnowskich Górach i Hotelu Azzun.',
  bioSrc:[S22, S21, TG], aromas:'', style:'',
  aromaList:[ { name:'Własnoręcznie zbierane zioła', desc:'Robert sam zbiera zioła i przygotowuje je na swoje ceremonie.' } ],
  venues:[
    { name:'Saunowy Staw', city:'Leśno', country:'Polska', flag:'pl', id:2, note:'Dwa wieczory specjalne w marcu 2025' },
    { name:'Park Wodny Tarnowskie Góry', city:'Tarnowskie Góry', country:'Polska', flag:'pl', id:15, note:'Gość Nocy Saunowej we wrześniu 2025' },
    { name:'Hotel Azzun Orient SPA & Wellness', city:'Kromerowo', country:'Polska', flag:'pl', id:7, note:'Noce saunowe w lutym i kwietniu 2024' },
    { name:'Sommer Residence Hotel & SPA', city:'Kuniów', country:'Polska', flag:'pl', id:1, note:'Turniej Trzech Saun 2023–2025' },
  ],
  extraResults:[
    { tId:'turniej-trzech-saun', title:'Turniej Trzech Saun: finał', year:2025, cat:'finał', catKey:'final', place:1 },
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
    { name:'Park Wodny "Trzy Fale" Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5, is_home:false, resident:true, note:'Rezydent' },
    { name:'Suntago', city:'Wręcza', country:'Polska', flag:'pl', id:20, is_home:false, resident:true, note:'Rezydent' },
  ],
};
/* ═════════ Ekipa Trzech Fal: Jakub Jakonis, Martyna Rajca, Szymon „Buba” Gilarski, Paulina Reszke, Jeremi Dygas ═════════
   Sprawdzone 23.12.2026: research/saunamistrzowie/EKIPA-TRZY-FALE.json. Rezydencja czworga (Jakonis, Rajca, Gilarski, Dygas) w Trzech Falach
   i to, że Paulina Reszke jest tam na miejscu: źródło: Kamil, 23.12.2026; publicznie lista zawodników PTS Freestyle 2026 i strona obiektu.
   Adresy i skróty są tylko w tym bloku, więc nie zderzą się ze stałymi przy innych profilach */
const { jakonis, rajca, gilarski, reszke, dygas } = (() => {
const TF = 'https://www.trzyfale.slupsk.pl/nasz-personel/', TF7 = 'https://www.trzyfale.slupsk.pl/2026/07/02/poznaj-saunarium-trzy-fale-z-mistrzami-polski-w-saunowaniu-3-5-lipca-2026-saunarium-slupsk-trzy-fale-50-taniej/';
const KW26 = 'https://saunawanga.pl/jeremi-dygas-i-paulina-reszke-zwyciezcami-kwalifikacji/', WY26 = 'https://saunawanga.pl/saunamistrzowie-o-wystepach-podczas-kwalifikacji-the-battle-of-gladiators/', GA26 = 'https://saunawanga.pl/galerie/the-battle-of-gladiators-2026-zdjecia/';
const MC25 = 'https://saunawanga.pl/wyniki-modern-classic-cup-poland-2025/', MF25 = 'https://saunawanga.pl/finalisci-modern-classic-cup-poland-2025/', SCQ25 = 'https://saunawanga.pl/wyniki-sauna-cup-2025-kwalifikacje/', SY26 = 'https://saunawanga.pl/wydarzenia/sylwester-saunowy/';
const PF26 = 'https://polskietowarzystwosaunowe.pl/wyniki', PB26 = 'https://polskietowarzystwosaunowe.pl/aktualnosci/biezace-wyniki-pts-freestyle';
const SWU26 = 'https://sauna-wellness-update.de/de_de/2026/07/15/top-wcf-czech-championship-aufguss-wm-finals-hungary-international-national-events-july/', SWU24 = 'https://sauna-wellness-update.de/de_de/2025/05/12/aufguss-world-cup-freestyle-battle-of-gladiators-termine-2024/';
const TFV = { name:'Park Wodny "Trzy Fale" Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5 };

/* Jakub Jakonis. 2. miejsce w Mistrzostwach Polski Aufguss WM 2026 jest już w archiwum turnieju mp-aufguss-wm, tu dochodzi tylko źródło */
const VE = 'https://aquapark.wroc.pl/pl/wieczory-saunowe', ZM = 'https://zmiedzi.pl/wydarzenia/zrob-forme-z-aquaparkiem-wroclaw-pobierz-darmowego-e-booka-235509/';   // ZM: autorem rozdziału o regeneracji jest Jakub Jakonis; na stronie samego poradnika nazwiska nie ma
const jakonis = {
  title:'Wicemistrz Polski Aufguss WM 2026', titleSrc:NAT, noShop:true,
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true } ],
  photos:[],
  styles:[
    { id:'show', desc:'Opowiada ruchem ręcznika i wciąga gości do seansu.', src:MF25 },
    { id:'hot', desc:'Taka ceremonia zamyka jego wieczór „Viva España” w Aquaparku Wrocław, 15 stycznia 2027.', src:VE },
  ],
  bio:'Jakub Jakonis jest wicemistrzem Polski Aufguss WM z 2026 roku w kategorii solo. We wrześniu tego samego roku startował w mistrzostwach świata w Satamie i zajął 23. miejsce wśród 40 solistów. W listopadzie doszedł do ćwierćfinału Pucharu Polski PTS Freestyle w Tychach.\n\nPracuje w Aquaparku Wrocław i rezyduje w Parku Wodnym Trzy Fale w Słupsku. Do bezpłatnego poradnika Aquaparku Wrocław napisał rozdział o regeneracji.',
  bioSrc:[ NAT, WM, PB26, ZM ], aromas:'', style:'',
  venues:[
    { name:'Aquapark Wrocław', city:'Wrocław', country:'Polska', flag:'pl', id:18, is_home:false, staff:true, note:'Saunamistrz tego obiektu' },
    { ...TFV, is_home:false, resident:true, note:'Rezydent' },   // źródło: Kamil, 23.12.2026; publicznie: lista zawodników PTS Freestyle 2026
  ],
  extraResults:[
    { tId:'mp-aufguss-wm', year:2026, cat:'solo', place:2, sub:'Czeladź', scope:'krajowe', src:NAT },
    { tId:'aufguss-wm', year:2026, cat:'solo', place:23, points:'503,5', sub:'Satama', scope:'miedzynarodowe', src:WM },
    { tId:'mp-aufguss-wm', title:'Mistrzostwa Polski Aufguss WM: walka o dziką kartę', short:'Dzika karta MP', year:2025, cat:'drużyna', catKey:'kwal', team:true, place:2, with:'Karol Balcerzak', scope:'krajowe', src:'https://sauna-wellness-update.de/de_de/2025/06/22/winners-wildcard-battle-for-polish-championships-at-palac-saturna/' },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:15, points:'301,75', scope:'krajowe', src:MC25 },
    { award:true, year:2026, text:'Ćwierćfinał Pucharu Polski PTS Freestyle 2026 w Tychach', src:PB26 },
  ],
  social:{ fb:null, ig:null, www:null }, links:[ { label:'O poradniku Aquaparku Wrocław', url:ZM } ],
};

/* Martyna Rajca. Tytuł z 2025 roku: The Battle of Gladiators (WCF), artykuł pless.pl z 16.07.2025 i strona zespołu Trzech Fal; także źródło: Kamil, 23.12.2026. Trzy Fale piszą też „Mistrzyni Polski Saunamistrzów 2026” bez nazwy zawodów: takiego wyniku nie znaleziono, więc go tu nie ma */
const PL25 = 'https://www.pless.pl/wiadomosci/90770-saunamistrzyni-z-pszczyny-martyna-rajca-mistrzynia-polski-awans-na-mistrzostwa-swiata-pszczyna-tychy', PL24 = 'https://www.pless.pl/wiadomosci/86497-saunamistrzyni-martyna-rajca-wywalczyla-awans-na-mistrzostwa-swiata-pszczyna', FMW = 'https://naturalharmony.pl/fanmasters-wyniki/', TVS = 'https://www.tv-slupsk.pl/artykul/12234,saunamistrzowie-w-slupsku';
const mr = (id, file, w, h, alt, o) => ph('martyna-rajca', id, file, w, h, alt, o);
const rajca = {
  title:'Mistrzyni Polski we freestyle’u, The Battle of Gladiators 2025', titleSrc:PL25, noun:'saunamistrzyni', noShop:true,
  roles:[ { label:'Saunamistrzyni', on:true }, { label:'Zawodniczka', on:true } ],
  portrait:'towel-outdoor',
  photos:[
    mr('towel-outdoor','01-towel-throw-outdoor',1131,1600,'Martyna Rajca tyłem, z rozłożonym białym ręcznikiem, patrzy przez ramię, na zewnątrz przy przykrytym basenie',{ cap:'Praca z ręcznikiem', credit:'Park Wodny Trzy Fale', page:TF7, album:'ceremonie', focus:'62% 32%', focusM:'62% 32%' }),
    mr('portrait','02-portrait-trzy-fale',960,680,'Portret w strefie saun: czarna koszulka, na ręku biały ręcznik, w tle zielona ściana z roślin',{ cap:'Strefa saun, Park Wodny Trzy Fale', credit:'Park Wodny Trzy Fale', page:TF, album:'kulisy', focus:'43% 28%', focusM:'43% 28%' }),
  ],
  styles:[
    { id:'freestyle', photo:'towel-outdoor', desc:'W tej formule wygrała Mistrzostwa Polski 2025, a w 2026 roku była druga w Pucharze Polski PTS.', src:PL25 },   // drugie miejsce w 2026: PF26
    { id:'show', desc:'Widowisko z emocjami i zapachem, prowadzone w rytmie muzyki.', src:TF },
    { id:'fan', desc:'Wachlarz łączy z ręcznikiem i tańcem. W 2026 roku była czwarta w Fan Masters, turnieju pracy wachlarzem.', src:'https://parkwodny.com.pl/2024/09/27/halloween-noc-saunowa/' },   // wynik w Fan Masters: FMW
  ],
  bio:'Martyna Rajca wygrała w lipcu 2025 roku Mistrzostwa Polski we freestyle’u, czyli polski finał The Battle of Gladiators. Dostała za to miejsce w mistrzostwach świata, które odbyły się w lutym 2026 roku w Czeladzi.\n\nZ ręcznikiem zaczynała w kwietniu 2024 roku w Saunach Książęcych w Tychach. Już w lipcu była druga w Mistrzostwach Polski, a w październiku trzecia w play-offach The Battle of Gladiators. W 2026 roku była trzecia w PTS Classic w Słupsku, druga w Pucharze Polski PTS Freestyle i czwarta w Fan Masters.\n\nRezyduje w Parku Wodnym Trzy Fale w Słupsku. Jej seanse to widowiska, w których liczą się emocje, zapach i rytm.',
  bioSrc:[ PL25, PL24, SWU24, TF, PF26, FMW, TVS ], aromas:'', style:'',
  venues:[
    { ...TFV, is_home:false, resident:true, note:'Rezydentka' },   // źródło: Kamil, 23.12.2026; publicznie: strona zespołu i grafik saunamistrzów obiektu
    { name:'Wodny Park Tychy', city:'Tychy', country:'Polska', flag:'pl', id:4, note:'Sauny Książęce: tu zaczynała, a w lipcu 2025 pracowała na co dzień' },
  ],
  extraResults:[
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2025, cat:'freestyle, kobiety', catKey:'pl', place:1, sub:'Czeladź', scope:'krajowe', src:PL25 },   // 11–13 lipca 2025; także strona zespołu (TF) i źródło: Kamil, 23.12.2026
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2024, cat:'freestyle, kobiety', catKey:'pl', place:2, sub:'Czeladź', scope:'krajowe', src:SWU24 },
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: play-offy', year:2024, cat:'freestyle, kobiety', catKey:'playoff', place:3, sub:'Czeladź', scope:'miedzynarodowe', src:'https://aufguss-wcf.com/index.php/history/play-offs-2024-results/' },
    { tId:'mp-pts-classic', title:'Mistrzostwa Polski PTS Classic', year:2026, cat:'kobiety', place:3, sub:'Słupsk', scope:'krajowe', src:TVS },   // nazwisko: TV Słupsk; miejsce: numer 3 na dyplomie i podium na zdjęciu z 16.03.2026 (facebook.com/photo/?fbid=10242810293978052)
    { tId:'puchar-polski-aufguss', year:2026, cat:'kobiety', place:2, points:'67,3', sub:'Tychy', scope:'krajowe', src:PF26 },
    { tId:'fan-masters', year:2026, place:4, points:'84,7', sub:'Kałuże', src:FMW },
    { award:true, year:2026, text:'Awans na mistrzostwa świata The Battle of Gladiators 2026 w Czeladzi', src:'https://aufguss-wcf.com/index.php/history/2026-final-qualifiers/' },
  ],
  social:{ fb:null, ig:null, www:null },
};

/* Szymon „Buba” Gilarski */
const sg = (id, file, w, h, alt, o) => ph('szymon-gilarski', id, file, w, h, alt, o);
const gilarski = {
  displayName:'Szymon „Buba” Gilarski', aliases:['Szymon Buba Gilarski'],
  title:'Wicemistrz Polski we freestyle’u, The Battle of Gladiators 2026', titleSrc:SWU26, noShop:true,
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true } ],
  cover:'helmet', portrait:'helmet', podium:'podium-2026',
  photos:[
    sg('helmet','01-dark-portrait-helmet',1600,1067,'Szymon Gilarski w ciemności, oświetlony z boku, trzyma metalowy hełm gladiatora',{ cap:'Kwalifikacje The Battle of Gladiators 2026, Wanga Sauna & Spa', credit:'Wanga Sauna & Spa', page:WY26, album:'turnieje', focus:'46% 10%', focusM:'46% 28%' }),
    sg('podium-2026','02-gladiators-2026-podium-men',990,830,'Na trawie stoją Radosław Sieraj, Jeremi Dygas i Szymon Gilarski, dwaj ostatni z pucharami i dyplomami. W tle zielona kopuła i sosny',{ cap:'Podium kwalifikacji 2026: Radosław Sieraj, Jeremi Dygas, Szymon Gilarski', credit:'Wanga Sauna & Spa', page:KW26, album:'turnieje', focus:'60% 32%', focusM:'74% 34%' }),
  ],
  styles:[ { id:'freestyle', photo:'helmet', desc:'W tej formule został wicemistrzem Polski 2026. Najbardziej ceni w niej improwizację.', src:WY26 } ],
  bio:'Szymon Gilarski, znany jako Buba, został w lipcu 2026 roku wicemistrzem Polski we freestyle’u w The Battle of Gladiators. Miesiąc wcześniej był trzeci w kwalifikacjach w Wanga Sauna & Spa i do finału wszedł z dziką kartą. Jest też na liście zawodników mistrzostw świata w lutym 2027 roku.\n\nRezyduje w Parku Wodnym Trzy Fale w Słupsku. Jesienią 2025 roku startował jeszcze w barwach krakowskiego SaunaParku Platinium. We freestyle’u najważniejsza jest dla niego improwizacja, a z każdego startu chce się czegoś nauczyć.',
  bioSrc:[ SWU26, WY26, 'https://aufguss-wcf.com/index.php/world-championship-qualifiers-2027/', MF25 ], aromas:'', style:'',
  venues:[
    { ...TFV, is_home:false, resident:true, note:'Rezydent' },   // źródło: Kamil, 23.12.2026; publicznie: „Buba” w grafiku saunamistrzów i w zapowiedzi wieczoru 16.12.2026
    { name:'SaunaPark Platinium', city:'Kraków', country:'Polska', flag:'pl', id:281, note:'W barwach tego obiektu startował w 2025 roku' },
  ],
  extraResults:[
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2026, cat:'freestyle, mężczyźni', catKey:'pl', place:2, sub:'Czeladź', scope:'krajowe', src:SWU26 },   // także źródło: Kamil, 23.12.2026. Strona podaje go z dopiskiem play-offy, a to miejsce dostaje druga osoba w Polsce
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski, kwalifikacje', year:2026, cat:'freestyle, mężczyźni', catKey:'kwal', place:3, sub:'Bąkowo', scope:'krajowe', src:KW26 },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:14, points:'306,75', scope:'krajowe', src:MC25 },
    { award:true, year:2026, text:'W 2026 roku awans na mistrzostwa świata The Battle of Gladiators 2027', src:'https://aufguss-wcf.com/index.php/world-championship-qualifiers-2027/' },
  ],
  social:{ fb:null, ig:null, www:null },
};

/* Paulina Reszke. Pisownia ze wszystkich stron publicznych i z dyplomów: Reszke; Reszka zostaje jako drugi zapis */
const pr = (id, file, w, h, alt, o) => ph('paulina-reszke', id, file, w, h, alt, o);
const reszke = {
  aliases:['Paulina Reszka'],
  title:'Zwyciężczyni polskich kwalifikacji The Battle of Gladiators 2026', titleSrc:KW26, noun:'saunamistrzyni', noShop:true,
  roles:[ { label:'Saunamistrzyni', on:true }, { label:'Zawodniczka', on:true } ],
  portrait:'portrait', podium:'gladiators-2026',
  photos:[
    pr('portrait','01-portrait-trzy-fale',960,680,'Paulina Reszke w granatowej koszulce polo z napisem Trzy Fale, uśmiechnięta, w strefie saun',{ cap:'Strefa saun, Park Wodny Trzy Fale', credit:'Park Wodny Trzy Fale', page:TF, album:'kulisy', focus:'60% 26%', focusM:'60% 26%' }),
    pr('gladiators-2026','02-gladiators-2026-first-place',1520,1280,'Paulina Reszke z pucharem i dyplomem za pierwsze miejsce, obok Wiktoria Piątkowska z dyplomem',{ cap:'Kwalifikacje The Battle of Gladiators 2026: Wiktoria Piątkowska i Paulina Reszke', credit:'Wanga Sauna & Spa', page:GA26, album:'turnieje', focus:'46% 26%', focusM:'46% 26%' }),
    pr('sauna-cup-2025','03-sauna-cup-2025-team-podium',1600,1067,'Podium drużyn Sauna Cup 2025: sześć osób z medalami, po prawej Paulina Reszke z pucharem i dyplomem',{ cap:'Podium drużyn, Sauna Cup 2025. Od prawej: Paulina Reszke i Piotr Michalak', credit:'Wanga Sauna & Spa', page:SCQ25, album:'turnieje', focus:'70% 40%', focusM:'88% 45%' }),
  ],
  styles:[
    { id:'classic', desc:'Jej ulubiona forma: spokojny seans oparty na podstawach.', src:MF25 },
    { id:'relax', photo:'portrait', desc:'Delikatne seanse na odprężenie, z dopasowanymi zapachami.', src:TF },
    { id:'freestyle', photo:'gladiators-2026', desc:'W tej formule wygrała polskie kwalifikacje The Battle of Gladiators 2026.', src:KW26 },
  ],
  bio:'Paulina Reszke pracuje w Parku Wodnym Trzy Fale w Słupsku i w jego barwach startuje w zawodach. Ceremonie prowadzi od 2022 roku. W czerwcu 2026 roku wygrała polskie kwalifikacje The Battle of Gladiators i awansowała do finału Mistrzostw Polski.\n\nNajbliższe są jej seanse klasyczne. Prowadzi też spokojne seanse na odprężenie oraz szybsze, z mocnym zapachem i energiczną pracą ręcznikiem. W Modern Classic Cup Poland była jedenasta w 2025 roku i ósma w 2026.',
  bioSrc:[ KW26, TF, MF25, 'https://saunawanga.pl/wyniki-modern-classic-cup-2026/' ], aromas:'', style:'',
  venues:[
    { ...TFV, is_home:true, staff:true, note:'Tu pracuje na co dzień' },   // źródło: Kamil, 23.12.2026 („lokalni saunamistrzowie”); publicznie: strona zespołu i grafik obiektu
  ],
  extraResults:[
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski', year:2026, cat:'freestyle, kobiety', catKey:'pl', place:4, scope:'krajowe', unsure:true, src:null, srcNote:'Kamil' },   // źródło: Kamil, 23.12.2026; strony z pełnymi wynikami finału nie znaleziono
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski, kwalifikacje', year:2026, cat:'freestyle, kobiety', catKey:'kwal', place:1, sub:'Bąkowo', scope:'krajowe', src:KW26 },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2026, cat:'modern classic', catKey:'pl', place:8, points:'325,75', scope:'krajowe', src:'https://saunawanga.pl/wyniki-modern-classic-cup-2026/' },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:11, points:'311,75', scope:'krajowe', src:MC25 },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2025, cat:'drużyna', catKey:'kwal', team:true, place:3, with:'Piotr Michalak', sub:'Bąkowo', scope:'krajowe', src:SCQ25 },
    { award:true, year:2026, text:'Ćwierćfinał Pucharu Polski PTS Freestyle 2026 w Tychach', src:PB26 },
  ],
  social:{ fb:null, ig:null, www:null },
};

/* Jeremi Dygas. W Mistrzostwach Polski The Battle of Gladiators startował też w 2025 roku (WY26), miejsca nie znamy, więc jest tylko w opisie */
const jd = (id, file, w, h, alt, o) => ph('jeremi-dygas', id, file, w, h, alt, o), MAE = 'https://www.ilovesauna.pl/wydarzenia-saunowe/noc-saunowa-z-jeremim-dygasem-sauna-maestro-19-12-2026';
const dygas = {
  title:'Zwycięzca polskich kwalifikacji The Battle of Gladiators 2026', titleSrc:KW26, noShop:true,
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true } ],
  cover:'dark-towel', portrait:'arms-crossed', podium:'podium-2026',
  photos:[
    jd('dark-towel','01-dark-portrait-towel',1600,1067,'Jeremi Dygas w ciemności, oświetlony z boku, trzyma przed sobą złożony ręcznik',{ cap:'Kwalifikacje The Battle of Gladiators 2026, Wanga Sauna & Spa', credit:'Wanga Sauna & Spa', page:WY26, album:'turnieje', focus:'57% 6%', focusM:'57% 28%' }),
    jd('trzy-fale','02-portrait-trzy-fale',960,680,'Portret w strefie saun: szara koszulka, biały ręcznik na ramieniu, w tle zielona ściana z roślin',{ cap:'Strefa saun, Park Wodny Trzy Fale', credit:'Park Wodny Trzy Fale', page:TF, album:'kulisy', focus:'46% 26%', focusM:'46% 26%' }),
    jd('arms-crossed','03-portrait-arms-crossed',1280,1600,'Portret z założonymi rękami, czarna koszulka na tle drewnianej ściany w jodełkę',{ cap:'Endorfina SPA & Wellness, Radom', credit:'Rafal Nowek, nowexposure', page:'https://radom-spa.pl/', album:'kulisy', focus:'54% 34%', focusM:'54% 34%' }),
    jd('podium-2026','04-gladiators-2026-podium-men',990,830,'Na trawie stoją Radosław Sieraj, Jeremi Dygas i Szymon Gilarski, dwaj ostatni z pucharami i dyplomami. W tle zielona kopuła i sosny',{ cap:'Podium kwalifikacji 2026: Radosław Sieraj, Jeremi Dygas, Szymon Gilarski', credit:'Wanga Sauna & Spa', page:KW26, album:'turnieje', focus:'45% 32%', focusM:'43% 32%' }),
  ],
  styles:[
    { id:'freestyle', photo:'dark-towel', desc:'W tej formule wygrał polskie kwalifikacje The Battle of Gladiators 2026.', src:KW26 },
    { id:'show', desc:'Jeden z nowych seansów to „Zimny drań”, zapowiedziany na sylwestra 2026.', src:SY26 },
    { id:'banya', desc:'Ma za sobą szkolenia z ceremonii baniowych.', src:'https://radom-spa.pl/' },
    { id:'relax', desc:'Spokojne ceremonie, których uczył się na kursach razem z techniką ręcznika i wachlarza.', src:'https://radom-spa.pl/' },
  ],
  signatureShows:[ { name:'Zimny drań', style:'show', src:SY26 } ],
  bio:'Jeremi Dygas wygrał w czerwcu 2026 roku polskie kwalifikacje The Battle of Gladiators i awansował do finału Mistrzostw Polski, w których startował też w 2025 roku. W listopadzie 2026 doszedł do ćwierćfinału Pucharu Polski PTS Freestyle w Tychach.\n\nRezyduje w Parku Wodnym Trzy Fale w Słupsku i jest w zespole Endorfiny SPA & Wellness w Radomiu. Uczył się pracy ręcznikiem i wachlarzem oraz ceremonii baniowych i relaksacyjnych. Każdy seans planuje od początku do końca.',
  bioSrc:[ KW26, WY26, PB26, TF, 'https://radom-spa.pl/' ], aromas:'', style:'',
  venues:[
    { ...TFV, is_home:false, resident:true, note:'Rezydent' },   // źródło: Kamil, 23.12.2026; publicznie: strona zespołu, grafik obiektu i lista zawodników PTS Freestyle 2026
    { name:'Endorfina SPA & Wellness', city:'Radom', country:'Polska', flag:'pl', id:187, is_home:false, staff:true, note:'W zespole, według strony obiektu' },
  ],
  extraResults:[
    { tId:'battle-of-gladiators', title:'The Battle of Gladiators: Mistrzostwa Polski, kwalifikacje', year:2026, cat:'freestyle, mężczyźni', catKey:'kwal', place:1, sub:'Bąkowo', scope:'krajowe', src:KW26 },
    { tId:'turniej-trzech-saun', title:'Turniej Trzech Saun: finał', year:2025, cat:'finał', catKey:'final', place:3, scope:'krajowe', unsure:true, src:null, srcNote:'Kamil' },   // źródło: Kamil, 23.12.2026; publicznej strony z wynikami finału nie znaleziono
    { award:true, year:2026, text:'Ćwierćfinał Pucharu Polski PTS Freestyle 2026 w Tychach', src:PB26 },
    { award:true, text:'Zwycięstwo i Nagroda Publiczności w turnieju Maestro Imagine Jam', src:MAE },   // organizator nie podaje roku
    { award:true, text:'Pierwsze miejsce w Sommer Relax Cup i trzecie w Hot Sommer Cup', src:MAE },      // etapy Turnieju Trzech Saun, rok nieznany
  ],
  social:{ fb:null, ig:null, www:null },
};
return { jakonis, rajca, gilarski, reszke, dygas };
})();
/* ═════════ Piotr Sobik ═════════ */
const SHC = 'https://saunaherbalcup.eu/', SHC25 = 'https://saunaherbalcup.eu/shc-2025/', AS = 'https://akademiasaunamistrza.pl/akademia/', PCB = 'https://www.besenova.com/en/activities-events/events/peeling-cup-2026';
const sb = (id, file, w, h, alt, o) => ph('piotr-sobik', id, file, w, h, alt, o);
const SBW25 = 'https://saunawanga.pl/piotr-sobik-zwyciezca-sauna-herbal-2025/', SBW26 = 'https://saunawanga.pl/sauna-herbal-cup-poland-2026-relacja/', SBG26 = 'https://saunawanga.pl/sauna-herbal-cup-2026-zdjecia/', SBF = id => `https://www.facebook.com/photo/?fbid=${id}`, SBL = 'https://www.lokalna24.pl/artykul/27589,nasi-saunamistrzowie-sa-prawdziwymi-mistrzami-swiata', SBH = 'https://www.facebook.com/hotspotkrakow';
const sobik = {
  title:'Mistrz świata Sauna Herbal Cup 2025 i 2026', titleSrc:SHC,
  cover:'herbs-in-arms', portrait:'garden', podium:['podium-wanga-2026','finalist'], wide:'moss-table',
  layout:{ coverTall:true, stylesLarge:true, wideOnPhone:true, wideAfterStyles:true, galleryRowsOnPhone:4, noGroupNote:true },
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true } ],
  noShop:true,
  photos:[
    sb('herbs-in-arms','16-herbs-in-arms',1600,1067,'Piotr Sobik obejmuje wielki wianek z bluszczu i chmielu, za nim drewniane ławy w zielonym świetle',{ cap:'Wianek z bluszczu i chmielu, Sauna Herbal Cup Poland 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBF('32585955771002765'), album:'ceremonie', focus:'50% 18%', focusM:'41% 30%' }),
    sb('garden','02-portrait-garden',1600,1067,'Portret w białej lnianej koszuli na tle jesiennych zarośli',{ cap:'Wanga Sauna & Spa, październik 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBW25, album:'kulisy', focus:'40% 30%', focusM:'40% 30%' }),
    sb('dream-cabinet','19-cabinet',1280,1920,'Drewniana szafka z buteleczkami i tabliczką „Dream alchemy”, przed nią białe płótna i kubek naparu',{ cap:'Tabliczka „Dream alchemy” i rekwizyty seansu o śnie, 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBF('32585954991002843'), album:'ceremonie', focus:'50% 55%' }),
    sb('moss-table','11-table-props',1600,1067,'Mech i czarne kamienie, w nich szklane probówki z suszem, olejem i malinami, przed nimi kula do peelingu',{ cap:'Składniki peelingu na mchu, Sauna Herbal Cup 2026', credit:'Aquapalace Praha', page:SBF('41070462442552013'), album:'ceremonie', focus:'50% 62%', focusM:'36% 60%' }),
    sb('sun-disc','03-sun-disc-side',1600,1066,'Piotr Sobik w granatowej koszuli malowanej w gwiazdy trzyma dużą tarczę z suszu z pomarańczowym słońcem pośrodku',{ cap:'Tarcza słońca, Sauna Herbal Cup Poland 2026', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBG26, album:'ceremonie', focus:'50% 35%', focusM:'46% 35%' }),
    sb('wreath-sphere','09-wreath-sphere',1280,1920,'Piotr Sobik trzyma wieniec ze świeżych zielonych liści z plecioną kulą w środku',{ cap:'Wieniec z zielonych liści, Sauna Herbal Cup 2026', credit:'Aquapalace Praha', page:SBF('41070462929218631'), album:'ceremonie', focus:'50% 30%' }),
    sb('peeling-balls','07-peeling-balls',1600,1066,'Trzy kolorowe kule do peelingu na drewnianej tacy trzymanej w dłoniach',{ cap:'Kule do peelingu, Sauna Herbal Cup Poland 2026', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBG26, album:'ceremonie', focus:'45% 60%' }),
    sb('linen-ivy','17-linen-ivy',1600,1067,'Małe posłanie z białego płótna na liściach bluszczu, obok kubek ciemnego naparu',{ cap:'Posłanie na bluszczu z seansu o śnie, 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBF('32585955337669475'), album:'ceremonie', focus:'50% 55%' }),
    sb('stone-disc','10-stone-disc',1600,1067,'Piotr Sobik w czarnej koszuli unosi okrągłą tarczę z ziół z plecioną kulą pośrodku, w ciemnej saunie',{ cap:'Tarcza z ziół, Aquapalace Praha, 2026', credit:'Aquapalace Praha', page:SBF('41070462942551963'), album:'ceremonie', focus:'55% 40%' }),
    sb('hops-whisk','15-hops-whisk',1600,1067,'Zbliżenie na pęk suszonego chmielu w zielonym świetle sauny',{ cap:'Suszony chmiel, Sauna Herbal Cup Poland 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBF('32585956011002741'), album:'ceremonie', focus:'40% 55%' }),
    sb('ivy-wreath','01-ivy-wreath-green-light',1600,1067,'Piotr Sobik w białej koszuli z wiankiem z bluszczu przy piecu',{ cap:'Wianek z bluszczu, Sauna Herbal Cup Poland 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBW25, album:'ceremonie', focus:'36% 35%' }),
    sb('wreaths-wall','18-wreaths-wall',1280,1920,'Trzy wianki z bluszczu z lampkami, zawieszone na stojaku w jasnej saunie',{ cap:'Wianki w saunie, 2025', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBF('32585955184336157'), album:'ceremonie', focus:'45% 40%' }),
    sb('night-portrait','06-dark-portrait',1600,1066,'Portret na czarnym tle: skrzyżowane ręce, koszula malowana w słońce i gwiazdy',{ cap:'Koszula z seansu „podróż do słońca”, 2026', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBG26, album:'kulisy', focus:'52% 35%' }),
    sb('sun-disc-raised','04-sun-disc-raised',1600,1066,'Piotr Sobik unosi nad głową tarczę z suszu obok pieca',{ cap:'Praca tarczą, Sauna Herbal Cup Poland 2026', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBG26, album:'ceremonie', focus:'62% 35%' }),
    sb('finalist','12-finalist-herbs',1600,1067,'Piotr Sobik z szarfą finalisty i pękiem ziół przy basenie',{ cap:'Finalista Sauna Herbal Cup 2026, Aquapalace Praha', credit:'Aquapalace Praha', page:SBF('41070462415885349'), album:'turnieje', focus:'45% 30%' }),
    sb('moon-fan','13-moon-fan',1600,1067,'Dwie osoby z granatowym wachlarzem z dwoma księżycami, między pniami brzóz; po prawej Piotr Sobik',{ cap:'Wachlarz z księżycami, Aquapalace Praha, 2026', credit:'Aquapalace Praha', page:SBF('41070235655908025'), album:'kulisy', focus:'50% 35%' }),
    sb('podium-wanga-2026','08-podium-wanga-2026',1600,1066,'Podium: Piotr Sobik pośrodku z uniesioną ręką i czekiem za pierwsze miejsce',{ cap:'Pierwsze miejsce, Sauna Herbal Cup Poland 2026', credit:'Saunowy Staw / Wanga Sauna & Spa', page:SBG26, album:'turnieje', focus:'52% 30%' }),
  ],
  quote:'W snach nie czujemy zapachów. Chciałem to zmienić, chciałem dać ludziom możliwość «poczucia» snu.', quoteSrc:{ text:'Rozmowa z Wanga Sauna & Spa, 2025', url:SBW25 },
  /* kolejność i składniki: publiczny post HOT SPOT Saunarium na Facebooku przed wieczorem 23.09.2026 */
  ritual:{ name:'Alchemia Snów', kind:'Autorski rytuał w łaźni parowej', photo:'dream-cabinet', src:SBH,
    lead:'Sześć kroków, od lawendy po espresso. Z tym rytuałem Piotr Sobik zdobył tytuł mistrza świata w 2025 roku.',
    steps:[
      { t:'Lawenda', d:'Cukrowy peeling stóp na kokosowych matach' },
      { t:'Róża damasceńska', d:'Mgiełka z hydrolatu' },
      { t:'Miód i masło shea', d:'Otulająca piana z dodatkiem tapioki' },
      { t:'Hibiskus i róża', d:'Peeling na oleju migdałowym' },
      { t:'Lipa', d:'Ciepła kąpiel w naparze' },
      { t:'Espresso', d:'Żelowa maska z kwasem hialuronowym na koniec' },
    ] },
  showcase:{ name:'Podróż do słońca', kind:'Seans ziołowy, 2026', photo:'sun-disc', lead:'„Każdy z nas nosi w sobie światło”: w pewnym momencie seansu gości rozświetliły małe lampiony, jak gwiazdy na niebie.',
    note:'Pokazany w Wandze na Sauna Herbal Cup Poland. Piotr Sobik obronił wtedy tytuł King of Herbal Poland.' },   // SBW26
  styles:[
    { id:'herbal', photo:'wreath-sphere', desc:'Wieńce z liści, wianki z bluszczu i chmielu, napary i hydrolaty. Każdy zapach pochodzi z natury.', src:SHC },
    { name:'Sesje kosmetyczne', photo:'peeling-balls', desc:'Peelingi, piany i maski w łaźni parowej, z miodu, olejów i suszonych roślin.', src:SHC },
    { id:'relax', photo:'linen-ivy', desc:'Spokojne seanse na wyciszenie.', src:AS },
    { name:'Immersyjny', photo:'stone-disc', desc:'Zapach, dźwięk i nastrój mają wciągnąć w jedną historię.', src:AS },
  ],
  // „Wywodzi się z Akademii Saunamistrza”: źródło: Kamil, 23.12.2026
  bio:'Piotr Sobik buduje seanse z ziół, hydrolatów i naturalnych zapachów. Na zawodach używa wyłącznie naturalnych kosmetyków i surowców.\n\nDwa razy z rzędu wygrał światowy finał Sauna Herbal Cup pod Pragą: w 2025 i 2026 roku. W obu finałach był też najlepszy w peelingu. Najbliższe są mu spokojne seanse relaksacyjne i złożone sesje kosmetyczne w łaźni parowej.\n\nPoza sauną jest doktorem inżynierem i zajmuje się materiałami. Wywodzi się z Akademii Saunamistrza.',
  bioSrc:[SHC, SHC25, AS, 'https://www.lokalna24.pl/artykul/27589,nasi-saunamistrzowie-sa-prawdziwymi-mistrzami-swiata', 'https://saunawanga.pl/sauna-herbal-cup-poland-2026-relacja/'], aromas:'', style:'',
  venues:[
    { name:'Wodne oKKo – Strefa Saun', city:'Kędzierzyn-Koźle', country:'Polska', flag:'pl', id:181, note:'Saunamistrz, stan z marca 2026' },
    { name:'Moje Małe Bieszczady', city:'Niepla', country:'Polska', flag:'pl', id:11, note:'Start w Sauna Herbal Cup Poland 2026 w barwach obiektu' },
    { name:'Wanga Sauna & Spa', city:'Bąkowo', country:'Polska', flag:'pl', id:29, note:'Immersyjna noc saunowa w lutym 2026' },
    { name:'Fabryka Wody – Saunarium', city:'Szczecin', country:'Polska', flag:'pl', id:184, note:'Gość wieczoru saunowego w kwietniu 2026' },
    { name:'HOT SPOT Saunarium', city:'Kraków', country:'Polska', flag:'pl', id:27, note:'Gościnny wieczór z rytuałem „Alchemia Snów”, wrzesień 2026' },   // SBH
  ],
  extraResults:[
    { tId:'sauna-herbal-cup', year:2026, cat:'King of Herbal, łącznie', place:1, points:'980,80', src:SHC },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: rytuał ziołowy', year:2026, cat:'rytuał ziołowy', catKey:'herbal', place:1, points:'571,80', src:SHC },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: peeling', year:2026, cat:'peeling', catKey:'peeling', place:1, points:'409', src:SHC },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup Poland', year:2026, cat:'King of Herbal, łącznie', catKey:'pl', place:1, points:'1174,33', scope:'krajowe', src:'https://saunawanga.pl/wyniki-sauna-herbal-cup-poland-2026/' },
    { title:'Peeling Cup Bešeňová', year:2026, cat:'peeling', catKey:'peeling', place:1, points:'383,6', scope:'miedzynarodowe', src:PCB },
    { title:'Peeling Cup Bešeňová: prezentacja', year:2026, cat:'prezentacja', catKey:'prezentacja', place:2, points:'106,7', scope:'miedzynarodowe', src:PCB },
    { tId:'sauna-herbal-cup', year:2025, cat:'King of Herbal, łącznie', place:1, points:'955,40', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: peeling', year:2025, cat:'peeling', catKey:'peeling', place:1, points:'418', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: rytuał ziołowy', year:2025, cat:'rytuał ziołowy', catKey:'herbal', place:3, points:'537,40', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup Poland', year:2025, cat:'King of Herbal, łącznie', catKey:'pl', place:1, points:'1072,75', scope:'krajowe', src:'https://saunawanga.pl/wyniki-sauna-herbal-cup-poland-2025/' },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup Poland', year:2024, cat:'King of Herbal, łącznie', catKey:'pl', place:9, points:'809,33', scope:'krajowe', src:'https://saunawanga.pl/relacja-z-sauna-herbal-cup-2024-sukces-wanga-sauna-spa/' },
  ],
  social:{ fb:null, ig:null, www:null },
};
/* ═════════ Szymon Zaworski ═════════ */
const zw = (id, file, w, h, alt, o) => ph('szymon-zaworski', id, file, w, h, alt, { credit:'Wanga Sauna & Spa', ...o });
const WZ = 'https://saunawanga.pl/kadra/szymon-zaworski/', PTSZ = 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/szymon-zaworski', WZI = 'https://saunawanga.pl/zostan-saunamistrzem-szymon-opowiada-o-swojej-drodze-i-zaprasza-na-szkolenie-w-wanga-sauna-spa/', WZR = 'https://saunawanga.pl/jak-przygotowac-sie-do-wizyty-w-saunarium/', PDS = 'https://saunawanga.pl/wydarzenia/polski-dzien-sauny-2025/',
  SC25 = 'https://saunawanga.pl/wyniki-sauna-cup-2025-kwalifikacje/', TMS = 'https://termymaltanskie.com.pl/sztukasaunowania/', AZN = 'https://www.ilovesauna.pl/wydarzenia-saunowe/noc-saunowa-w-azzun-dzien-1-hotel-azzun-orient-spa-wellness-22-10-2024', LKR = 'https://lubie.krakow.pl/saunowanie-w-polsce-rosnie-w-sile-turniej-prowadzenia-seansow-saunowych-w-krakowie-galeria/', TFZ = 'https://www.trzyfale.slupsk.pl/2026/07/02/poznaj-saunarium-trzy-fale-z-mistrzami-polski-w-saunowaniu-3-5-lipca-2026-saunarium-slupsk-trzy-fale-50-taniej/';
const zaworski = {
  title:'Mistrz Polski PTS Classic 2024, wicemistrz z 2025 roku', titleSrc:WZ, noShop:true,   // noShop: sklep pod tym nazwiskiem w data/shop-data.js jest wymyślony
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true }, { label:'Szkoleniowiec PTS', on:true } ],
  cover:'arms-wide', portrait:'pine-forest', podium:'sc25-podium', wide:'mural',
  photos:[
    zw('arms-wide','01-hero-arms-wide-sauna',1600,1067,'Szymon Zaworski z szeroko rozłożonymi ramionami, za nim drewniana ława i jasna ściana z malowanymi ptakami',{ cap:'Wanga Sauna & Spa', page:WZI, album:'kulisy', focus:'50% 32%', focusM:'52% 32%' }),
    zw('towel-garden','02-towel-throw-garden',1131,1600,'Rzut ręcznikiem na trawie, w tle zielona kopuła z sześciokątnych paneli',{ cap:'Rzut ręcznikiem w plenerze', credit:'Park Wodny Trzy Fale', page:TFZ, album:'ceremonie', focus:'50% 28%', focusM:'50% 28%' }),
    zw('ship-wheel','03-sauna-cup-2025-ship-wheel',1600,1067,'Strój rybaka: pasiasta koszulka, czerwona czapka, drewniana fajka i ster przy piecu w saunie',{ cap:'„Rybak i Złota Rybka”, Sauna Cup 2025', page:'https://saunawanga.pl/multimedia-z-sauna-cup-2025/', album:'turnieje', focus:'40% 35%', focusM:'36% 35%' }),
    zw('sc25-towel','04-sauna-cup-2025-towel',1600,1067,'Praca z ręcznikiem w pasiastej koszulce i czerwonej czapce, przed saunarium',{ cap:'Praca ręcznikiem, Sauna Cup 2025', page:'https://saunawanga.pl/sauna-cup-2025-galeria-zdjec/', album:'turnieje', focus:'48% 28%', focusM:'48% 28%' }),
    zw('sc25-podium','05-sauna-cup-2025-podium',1600,1216,'Podium Sauna Cup 2025: Szymon Zaworski, Karolina Grzelak i Dorota Stefańska z pucharami i dyplomami',{ cap:'Podium Sauna Cup 2025: Szymon Zaworski, Karolina Grzelak, Dorota Stefańska', page:SC25, album:'turnieje', focus:'45% 55%', focusM:'30% 55%' }),
    zw('pine-forest','06-portrait-pine-forest',1600,1067,'Portret w zielonej koszulce Wanga Sauna & Spa między sosnami',{ cap:'Portret wśród sosen', page:WZ, album:'kulisy', focus:'49% 25%', focusM:'49% 25%' }),
    zw('mural','07-portrait-mural-sailor',1600,1067,'Portret w stroju rybaka na tle turkusowej ściany, z ręcznikiem pod ręką',{ cap:'W stroju do seansu „Rybak i Złota Rybka”', page:PDS, album:'kulisy', focus:'52% 28%', focusM:'53% 28%' }),
    zw('fruit-bar','08-fruit-platter-bar',1494,996,'Szymon Zaworski za barem saunarium, przed nim półmisek z owocami',{ cap:'Za barem w Wanga Sauna & Spa', page:WZR, album:'kulisy', focus:'40% 30%', focusM:'40% 30%' }),
  ],
  styles:[
    { id:'classic', photo:'towel-garden', desc:'Ciepło, zapach i ręcznik, bez kostiumu i fabuły. W tej formule wygrał PTS Classic 2024, a rok później był drugi.', src:WZ },
    { id:'relax', desc:'Spokojne seanse na wyciszenie, obok klasyki jego druga specjalność.', src:WZ },
    { id:'music', desc:'Często sięga po polskie piosenki. Pracy z muzyką uczy też na szkoleniach.', src:WZ },
    { id:'show', photo:'ship-wheel', desc:'Kostium, scenografia i jedna historia. „Rybak i Złota Rybka” dał drugie miejsce w Sauna Cup 2025.', src:PDS },
  ],
  signatureShows:[
    { name:'Rybak i Złota Rybka', style:'show', src:PDS }, { name:'So others may live', style:'show', src:AZN }, { name:'Coffee story', style:'show', src:AZN }, { name:'Hot classic', style:'hot', src:AZN },
  ],
  quote:'Ręcznik musi oddychać razem z naszym ciałem.', quoteSrc:{ text:'Rozmowa z Wanga Sauna & Spa, 2025', url:WZR, ask:'Jaki ręcznik zabrać do sauny?' },
  // rezydentura w Trzech Falach i w Świątyni Ognia i Wody: źródło: Kamil, 23.12.2026
  bio:'Szymon Zaworski prowadzi seanse od 2018 roku, a na co dzień pracuje w Wanga Sauna & Spa pod Gdańskiem. Kurs skończył w Aquaparku Reda, u Doroty Pogorzelskiej. Specjalizuje się w seansach klasycznych i relaksacyjnych, często z polską muzyką.\n\nW 2024 roku wygrał PTS Classic, turniej ceremonii klasycznych rozegrany w Słupsku. Rok później w Krakowie był drugi, za Pawłem Wątorkiem. W Sauna Cup, czyli kwalifikacjach do Mistrzostw Polski Saunamistrzów, wygrał drużynowo z Dominikiem Gralą w Poznaniu w 2022 roku. Indywidualnie był trzeci w 2023 i drugi w 2025 roku.\n\nMa licencję szkoleniowca Polskiego Towarzystwa Saunowego. Kursy podstawowe prowadzi w Wanga Sauna & Spa razem z Justyną Kazberuk. Jest też rezydentem Parku Wodnego Trzy Fale i Świątyni Ognia i Wody. Ma własną kolekcję spodni do sauny.',   // spodnie: źródło: Kamil, 23.12.2026
  bioSrc:[WZ, PTSZ, AZN, TMS, LKR, 'https://www.slupsk.pl/wydarzenia/sport/pts-classic-2024'], aromas:'', style:'',
  venues:[
    { name:'Wanga Sauna & Spa', city:'Bąkowo', country:'Polska', flag:'pl', id:29, is_home:true, note:'Na co dzień, także kursy podstawowe' },
    { name:'Park Wodny "Trzy Fale" Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5, is_home:false, resident:true, note:'Rezydent' },   // Kamil, 23.12.2026
    { name:'Świątynia Ognia i Wody', city:'Polski Konopat', country:'Polska', flag:'pl', id:8, is_home:false, resident:true, note:'Rezydent' },   // Kamil, 23.12.2026
  ],
  extraResults:[
    { tId:'mp-pts-classic', title:'Mistrzostwa Polski PTS Classic', year:2024, cat:'ceremonia klasyczna', place:1, sub:'Słupsk', scope:'krajowe', src:WZ },
    { tId:'mp-pts-classic', title:'Mistrzostwa Polski PTS Classic', year:2025, cat:'ceremonia klasyczna', place:2, sub:'Kraków', scope:'krajowe', src:LKR },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2025, cat:'show, indywidualnie', catKey:'kwal', place:2, show:'Rybak i Złota Rybka', sub:'Bąkowo', scope:'krajowe', src:SC25 },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2023, cat:'show, indywidualnie', catKey:'kwal', place:3, scope:'krajowe', src:AZN },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2022, cat:'show, drużyna', catKey:'kwal', team:true, place:1, with:'Dominik Grala', show:'Obeliks i Panoramix: Misja magiczna mikstura', sub:'Poznań', scope:'krajowe', src:AZN },   // seans, partner i miejsce: TMS
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:8, points:'317,75', scope:'krajowe', src:'https://saunawanga.pl/wyniki-modern-classic-cup-poland-2025/' },
  ],
  social:{ fb:null, ig:null, www:null },
  links:[ { label:'Szymon Zaworski w kadrze Wanga Sauna & Spa', url:WZ }, { label:'Rozmowa o ręcznikach do sauny', url:WZR }, { label:'Strona szkoleniowca PTS', url:PTSZ } ],
  trainer:true,
  trainingIntro:'Kurs podstawowy dla przyszłych saunamistrzów i opiekunów strefy saun, z przygotowaniem do egzaminu PTS. Dodatkowo uczy budowania seansu klasycznego, pracy z muzyką i technik show. Licencja szkoleniowca PTS: 8/09/2024.', trainingSrc:PTSZ,
};
/* ═════════ Julia Biaduń ═════════ */
// praca w Wanga Sauna & Spa: źródło: Kamil, 23.12.2026. Zdjęcie z kadry Wangi (strona podaje samo imię) potwierdził Kamil, 23.12.2026
const SOW = 'https://www.ilovesauna.pl/wydarzenia-saunowe/julia-biadun-i-mistrz-klasyka-szymon-zaworski-swiatynia-ognia-i-wody-19-81-2026';
const biadun = {
  aliases:['Julia Aleksandra Biaduń'], noun:'saunamistrzyni', noShop:true,
  title:'Saunamistrzyni w Wanga Sauna & Spa', titleSrc:null, srcNote:'Kamil',
  roles:[ { label:'Saunamistrzyni', on:true } ],
  portrait:'mural',
  photos:[
    { id:'mural', src:'../assets/people/julia-biadun/01-portrait-mural.webp', srcS:'../assets/people/julia-biadun/01-portrait-mural-s.webp', w:1055, h:1055, alt:'Portret w zielonej koszulce Wanga Sauna & Spa na tle turkusowej ściany', cap:'Portret, Wanga Sauna & Spa', credit:'Wanga Sauna & Spa', page:'https://saunawanga.pl/kadra/julia/', album:'kulisy', focus:'46% 22%', focusM:'46% 22%' },
  ],
  bio:'Julia Biaduń na co dzień pracuje w Wanga Sauna & Spa pod Gdańskiem. Prowadzi też seanse gościnnie w Świątyni Ognia i Wody.\n\nŚwiątynia Ognia i Wody ogłosiła jej udział w wieczorze saunowym 19 września 2026 i w nocy sylwestrowej 31 grudnia 2026.',
  bioSrc:[SOW, 'https://swiatyniaogniaiwody.pl/wydarzenia/31-12-sylwester-saunowy-dookola-swiata/'], aromas:'', style:'',
  venues:[
    { name:'Wanga Sauna & Spa', city:'Bąkowo', country:'Polska', flag:'pl', id:29, is_home:true, note:'Na co dzień' },   // Kamil, 23.12.2026
    { name:'Świątynia Ognia i Wody', city:'Polski Konopat', country:'Polska', flag:'pl', id:8, is_home:false, note:'Gościnnie: 19 września i 31 grudnia 2026' },
  ],
  social:{ fb:null, ig:null, www:null },
};
/* ═════════ Mirah Burmann ═════════ */
// saunamistrzyni, zwyciężczyni rytuału ziołowego w finale Sauna Herbal Cup 2025: źródło: Kamil, 26.12.2026, potwierdzone u organizatora (SHC25)
const mb = (id, file, w, h, alt, o) => ph('mirah-burmann', id, file, w, h, alt, o);
const EVM = 'https://eveeno.com/408571457', ARU = 'https://shop.aufgussroots.de/pages/uber-uns', BSSM = 'https://www.britishsaunasociety.org.uk/events/the-art-of-herbs-whisks-in-the-sauna',
  SWU25 = 'https://sauna-wellness-update.de/en/2025/11/30/xtop-winners-fresh-pics-shc-national-qualifying-japan-sauna-herbal-cup-save-the-dates-from-17-countries/';
const burmann = {
  title:'Zwyciężczyni rytuału ziołowego w finale światowym Sauna Herbal Cup 2025', titleSrc:SHC25, noun:'saunamistrzyni', noShop:true,
  roles:[ { label:'Saunamistrzyni', on:true }, { label:'Trenerka', on:true }, { label:'Zawodniczka', on:true } ],
  portrait:'portrait',
  photos:[
    mb('whisks','02-whisks',620,358,'W drewnianej saunie Mirah unosi dwie witki z suszonych liści, ma zamknięte oczy i zieloną koszulę',{ cap:'Witki, zdjęcie z karty zawodniczki Sauna Herbal Cup 2025', credit:'Sauna Herbal Cup', page:SHC25, album:'ceremonie', focus:'50% 60%', focusM:'50% 60%' }),
    mb('portrait','01-portrait',640,960,'Czarno-biały portret z zamkniętymi oczami i szklaną kulą w dłoniach',{ cap:'Portret', credit:'profil Mirah Burmann na Facebooku', page:'https://www.facebook.com/photo/?fbid=847168668183179', album:'kulisy', focus:'50% 12%', focusM:'50% 12%' }),
  ],
  styles:[
    { id:'herbal', photo:'whisks', desc:'Zioła, napary i witki. Pierwsze miejsce w rytuale ziołowym w finale światowym Sauna Herbal Cup 2025.', src:SHC25 },
    { name:'Peeling', desc:'Na mistrzostwach świata 2025 wygrała peeling w swojej grupie rundy podstawowej.', src:SHC25 },
  ],
  bio:'Mirah Burmann specjalizuje się w rytuałach ziołowych i pracy z witkami. W listopadzie 2025 wygrała rytuał ziołowy w finale światowym Sauna Herbal Cup pod Pragą. W klasyfikacji łącznej była trzecia, za Piotrem Sobikiem i Erwinem Grijsenem. Dwa lata wcześniej zajęła w tych mistrzostwach drugie miejsce.\n\nDo finału weszła jako zwyciężczyni niemieckich eliminacji, z tytułem Queen of Herbal Germany 2025. Startowała wtedy w barwach SATAMY, z którą była związana przez lata.\n\nProwadzi własną markę MiBuRituals i uczy rytuałów ziołowych w szkole Aufguss Roots oraz w brytyjskiej Anadzie.',
  bioSrc:[SHC25, EVM, ARU, SWU25, BSSM, 'https://www.anada.co.uk/our-story/'], aromas:'', style:'',
  // Obecne miejsce pracy w Szwajcarii (Kamil, 26.12.2026: nie wiadomo dokładnie, który obiekt) wpisać dopiero po potwierdzeniu
  venues:[
    { name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', id:55, note:'Start w Sauna Herbal Cup 2025 w barwach obiektu' },
  ],
  extraResults:[
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: rytuał ziołowy', year:2025, cat:'rytuał ziołowy', catKey:'herbal', place:1, points:'567,20', src:SHC25 },
    { tId:'sauna-herbal-cup', year:2025, cat:'King of Herbal, łącznie', place:3, points:'929,70', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup Germany', year:2025, cat:'Queen of Herbal, łącznie', catKey:'de', place:1, sub:'Bahia Bocholt', scope:'krajowe', src:SWU25 },
    { tId:'sauna-herbal-cup', year:2023, cat:'łącznie', place:2, src:EVM },
  ],
  social:{ fb:null, ig:null, www:null },
  links:[ { label:'Mirah Burmann w zespole Aufguss Roots', url:ARU } ],
  trainer:true,
  trainingIntro:'W 2027 roku prowadzi cztery kursy ziołowe Aufguss Roots: w Bad Hofgastein, Herford, Eibenstock i Kempten. Pokazuje na nich, jak używać ziół i witek w rytuałach saunowych.', trainingSrc:ARU,
};
/* ═════════ Erwin Grijsen ═════════ */
// miejsce w portalu: źródło: Kamil, 26.12.2026. Funkcji w holenderskim stowarzyszeniu nie wpisujemy: Kamil „prawdopodobnie”, vnswb.nl/over-ons podaje kogo innego
const eg = (id, file, w, h, alt, o) => ph('erwin-grijsen', id, file, w, h, alt, o);
const ZU25 = 'https://zuiveramsterdam.nl/erwin-grijsen-verovert-tweede-plaats-op-het-wereldkampioenschap-herbal-2025/', ZU23 = 'https://zuiveramsterdam.nl/erwin-grijsen-triomfeert-in-vnswb-cup-2023/', VNH = 'https://vnswb.nl/opgietwedstrijden/herbal-cup/', VNC = 'https://vnswb.nl/vnswb-cup';
const grijsen = {
  title:'Wicemistrz świata Sauna Herbal Cup 2025', titleSrc:SHC25, noShop:true,
  roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true }, { label:'Kierownik spa', on:true } ],
  portrait:'portrait', podium:'towel',
  photos:[
    eg('portrait','00-portrait',500,604,'Erwin w czarnej opasce i koszulce Zuiver patrzy w bok, za nim drewniana ściana sauny',{ cap:'VNSWB Cup 2023', credit:'VNSWB / Hotel & Wellness Zuiver', page:ZU23, focus:'46% 45%', focusM:'46% 45%' }),
    eg('marrakech','01-marrakech',940,788,'Erwin w niebieskiej koszuli i haftowanej czapce unosi duży okrągły rekwizyt w kwiatowy wzór',{ cap:'Z relacji Zuiver po finale światowym Sauna Herbal Cup 2025', credit:'Hotel & Wellness Zuiver', page:ZU25, album:'ceremonie', focus:'40% 40%' }),
    eg('ice-ball','04-ice-ball',620,358,'Erwin w półmroku pochyla się nad kulą lodu, którą trzyma w dłoniach',{ cap:'Kula lodu, zdjęcie z karty zawodnika Sauna Herbal Cup 2025', credit:'Sauna Herbal Cup', page:SHC25, album:'ceremonie', focus:'70% 45%' }),
    eg('towel','02-vnswb-cup-2023-towel',1024,682,'Erwin w czarnej opasce prowadzi ręcznik wyciągniętą ręką',{ cap:'VNSWB Cup 2023', credit:'VNSWB / Hotel & Wellness Zuiver', page:ZU23, album:'turnieje', focus:'20% 45%' }),
    eg('stove','03-vnswb-cup-2023-stove',480,625,'Erwin w białej opasce nachyla się przy otwartych drzwiczkach i uśmiecha do obiektywu',{ cap:'VNSWB Cup 2023', credit:'VNSWB', page:VNC, album:'turnieje', focus:'40% 15%' }),
  ],
  styles:[
    { id:'herbal', photo:'marrakech', desc:'Zioła i przyprawy, które prowadzą gości na targ w Marrakeszu. Drugie miejsce w rytuale ziołowym w finale światowym 2025.', src:[ZU25, SHC25] },
    { id:'classic', photo:'towel', desc:'W 2023 roku wygrał VNSWB Cup, mistrzostwa Holandii. Jury ocenia tam ciepło, zapach i równe rozprowadzenie pary.', src:ZU23 },
    { name:'Peeling', photo:'ice-ball', desc:'Do ceremonii o Marrakeszu przygotował peeling „Marrakech Glow”. Trzecie miejsce w peelingu w finale światowym 2025.', src:[ZU25, SHC25] },
  ],
  signatureShows:[ { name:'The Market of Marrakech', style:'herbal', src:ZU25 } ],
  quote:'Jestem dumny, że mogłem reprezentować Hotel & Wellness Zuiver na tym poziomie.', quoteSrc:{ text:'Hotel & Wellness Zuiver, 2025', url:ZU25, note:'tłumaczenie z niderlandzkiego', ask:'Po finale światowym 2025' },
  bio:'Erwin Grijsen jest kierownikiem spa w Zuiver w Amsterdamie i odpowiada tam za codzienny program ceremonii. W listopadzie 2025 zajął drugie miejsce w finale światowym Sauna Herbal Cup pod Pragą.\n\nNa finał przygotował ceremonię „The Market of Marrakech” i pasujący do niej peeling „Marrakech Glow”. Zajął drugie miejsce w klasyfikacji łącznej i w rytuale ziołowym, a w peelingu trzecie. Wcześniej wygrał holenderskie eliminacje i zdobył tytuł King of Herbal Nederland.\n\nW 2023 roku został mistrzem Holandii w klasycznym aufgussie. VNSWB Cup wygrał z wynikiem 455,3 punktu.',
  bioSrc:[ZU25, ZU23, SHC25, VNH, VNC], aromas:'', style:'',
  venues:[ { name:'Zuiver Amsterdam', city:'Amsterdam', country:'Holandia', flag:'nl', id:142, is_home:true, staff:true, note:'Kierownik spa' } ],
  extraResults:[
    { tId:'sauna-herbal-cup', year:2025, cat:'King of Herbal, łącznie', place:2, points:'939,85', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: rytuał ziołowy', year:2025, cat:'rytuał ziołowy', catKey:'herbal', place:2, points:'548,60', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup: peeling', year:2025, cat:'peeling', catKey:'peeling', place:3, points:'391,25', src:SHC25 },
    { tId:'sauna-herbal-cup', title:'Sauna Herbal Cup Nederland', year:2025, cat:'King of Herbal, łącznie', catKey:'nl', place:1, sub:'Zuiver Amsterdam', scope:'krajowe', src:VNH },
    { title:'VNSWB Cup', year:2023, cat:'mistrzostwa Holandii w klasycznym aufgussie', place:1, points:'455,3', scope:'krajowe', src:VNC },
  ],
  social:{ fb:null, ig:null, www:null },
  links:[ { label:'Zuiver o drugim miejscu na świecie', url:ZU25 }, { label:'Zuiver o wygranej w VNSWB Cup 2023', url:ZU23 } ],
};
/* ═════════ Dorota Doriss Stefańska ═════════ */
// Klucz zostaje „Dorota Stefańska”, bo tak zapisują ją tabele Aufguss WM. Na stronie pokazujemy jej własny zapis z Facebooka (displayName)
const dr = (id, file, w, h, alt, o) => ph('doriss-stefanska', id, file, w, h, alt, o);
const FBD = 'https://www.facebook.com/dorota.stefanska.35', FBP = id => `https://www.facebook.com/photo/?fbid=${id}`, FBROLE = `${FBD}/posts/pfbid02wdCm15LwJKgfsEVDA3C3DP4juFgMCCjruXF3W6meSUXCF5bTEJ8XsPf65V191wEJl`, FBWM = `${FBD}/posts/pfbid02zZeKKtiwnBkvDyWuCLUSR8HYh6E2jbUP4YGptEtsRLu7rQ9uArMSGWPEmjW3z6Hl`, FBPTS = `${FBD}/posts/pfbid0XFhSqAi6qx7eRX8Rawz5VK4HioCpG9aHxzD3Aq7rPwuDxbHYDR9rNDiYYaxRqQHzl`;
const KURS = 'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/', SC26 = 'https://saunawanga.pl/sauna-cup-2026-wyniki/', SC26Z = 'https://saunawanga.pl/wydarzenia/sauna-cup-2026/', SC26F = 'https://saunawanga.pl/galerie/sauna-cup-2026-zdjecia/', MC26 = 'https://saunawanga.pl/wyniki-modern-classic-cup-2026/', MC26F = 'https://saunawanga.pl/galerie/modern-classic-cup-15-02-2026/', MC25 = 'https://saunawanga.pl/finalisci-modern-classic-cup-poland-2025/', SC25D = 'https://saunawanga.pl/wyniki-sauna-cup-2025-kwalifikacje/', STAW = 'https://www.saunowystaw.pl/produkt/dorota160126/', STAW24 = 'https://www.saunowystaw.pl/produkt/dorota-mateusz111024/', HEV = 'https://hevelia.spa/aktualnosci/zostan-saunamistrzem-relacja-z-naszych-kursow-saunamistrzowskich/';
const doriss = {
  displayName:'Dorota Doriss Stefańska', aliases:['Dorota „Doriss” Stefańska','Doriss Stefańska','Doriss'],
  shortName:'Doriss', title:'Mistrzyni Polski Aufguss 2026, Aufguss Trainer, aktorka i wokalistka', titleSrc:NAT, titleResult:{ tId:'mp-aufguss-wm', year:2026, team:false }, noun:'saunamistrzyni',   // Aufguss Trainer: źródło: Kamil, 23.12.2026; aktorka i wokalistka: KURS
  roles:[ { label:'Saunamistrzyni', on:true }, { label:'Zawodniczka', on:true }, { label:'Aufguss Trainer', on:true }, { label:'Aktorka i wokalistka', on:true } ],   // Aufguss Trainer: źródło: Kamil, 23.12.2026
  cover:'towel-doriss', portrait:'top-hat', podium:['role-towel','sauna-cup-2026','mcc-2026'], wide:'snow-cabin',   // zdjęcia z podium Mistrzostw Polski 2026 nie znaleźliśmy, dlatego pierwszy jest kadr z jej występu w Czeladzi
  layout:{ coverTall:true, stylesLarge:true, showsOnPhone:3, wideOnPhone:true, wideAfterStyles:true, galleryRowsOnPhone:4, noGroupNote:true },
  photos:[
    dr('towel-doriss','01-hero-towel-doriss',1920,1280,'Doriss na czarnym tle, w czerwono-białej opasce, wyrzuca w górę ręcznik z haftem DORISS',{ cap:'Ręcznik z haftem „Doriss”, Wanga Sauna & Spa', credit:'Saunowy Staw / Wanga Sauna & Spa', page:FBP('10246302452559834'), album:'ceremonie', focus:'50% 14%', focusM:'44% 0%', coverH:'118%' }),
    dr('role-ice','02-the-role-ice-box',1600,1067,'Scena w żółto-fioletowym świetle: Doriss z uniesioną głową, w rękach pudełko z lodem',{ cap:'„The Role”, Sauna Cup 2026', credit:'Ryszard Rak / Wanga Sauna & Spa', page:SC26F, album:'ceremonie', focus:'62% 30%', focusM:'66% 30%' }),
    dr('red-fans','08-red-feather-fans',1600,1064,'Drewniana sauna: Doriss z dwoma wielkimi wachlarzami z czerwonych piór, w kolorowej spódnicy',{ cap:'Wachlarze z piór, Rzeka Miodu', credit:'Facebook, Dorota Doriss Stefańska', page:FBP('10247086725006155'), album:'ceremonie', focus:'55% 22%' }),
    dr('role-towel','17-the-role-towel-czeladz',1280,856,'Doriss w białej bluzce i brązowym gorsecie, z uśmiechem, unosi ręcznik nad głową',{ cap:'Mistrzostwa Polski Aufguss 2026, Termy Rzymskie, Czeladź', credit:'Ryszard Rak', page:FBP('10244131742493439'), album:'ceremonie', focus:'50% 40%' }),
    dr('crown','07-crown-satama',1200,800,'Doriss w czerwonej sukni trzyma koronę nad głową, za nią kamienie pieca i wielka sauna',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak / Satama / Aufguss WM', page:FBWM, album:'turnieje', focus:'50% 40%' }),
    dr('golden-shield','23-golden-shield-czeladz',1200,1600,'Portret Doriss w wieńcu z liści i białej sukni, w rękach złota tarcza z głową lwa',{ cap:'Czeladź, 2026', credit:'Facebook, Dorota Doriss Stefańska', page:FBP('10244146765909015'), album:'kulisy', focus:'45% 30%' }),
    dr('top-hat','18-top-hat-ice-balls',1600,1064,'Doriss z uśmiechem uchyla cylindra z cekinami, przed nią drewniana misa z kulami lodu',{ cap:'Cylinder i kule lodu, Rzeka Miodu', credit:'Facebook, Dorota Doriss Stefańska', page:FBP('10247086724846151'), album:'kulisy', focus:'56% 25%', focusM:'56% 25%' }),
    dr('role-pour','03-the-role-pouring',1600,1067,'Doriss w białej bluzce i gorsecie wysypuje zawartość dzbana, granatowe tło',{ cap:'„The Role”, Sauna Cup 2026', credit:'Ryszard Rak / Wanga Sauna & Spa', page:SC26F, album:'ceremonie', focus:'65% 30%' }),
    dr('satama-2026','16-team-poland-satama-2026',1600,1067,'Polska drużyna na schodach w czerwonych spodniach z haftowanymi różami',{ cap:'Reprezentacja Polski, Aufguss WM 2026, Satama. Czerwone spodnie: Maciej Piczura', credit:'Satama / Aufguss WM', page:FBP('10245505417714461'), album:'turnieje', focus:'45% 40%' }),
    dr('whisks','06-herbal-whisks',1600,1067,'Doriss w turbanie unosi dwie witki z zielonych liści, przed nią wiadro i drewniana chochla',{ cap:'Witki, Wanga Sauna & Spa', credit:'Saunowy Staw / Wanga Sauna & Spa', page:FBP('10246302452719838'), album:'ceremonie', focus:'50% 35%' }),
    dr('candle','09-candle-portrait-bucharest',1600,1066,'Doriss w czarnym futrze i zielonej sukni trzyma na dłoni świecę, granatowe tło',{ cap:'Sauna Fest 2026, Therme București', credit:'Sauna Fest', page:FBP('10246894126711318'), album:'kulisy', focus:'50% 35%' }),
    dr('turban','20-towel-turban-hot-spot',1201,1600,'Doriss w turbanie i warkoczach, na pierwszym planie jasny ręcznik z haftem DORISS',{ cap:'HOT SPOT Saunarium, Kraków', credit:'HOT SPOT', page:FBP('10241882398261239'), album:'kulisy', focus:'70% 45%' }),
    dr('laugh','19-laughing-green-beanie',1242,828,'Doriss śmieje się w głos, na głowie zielona czapka',{ cap:'Wanga Sauna & Spa', credit:'Facebook, Dorota Doriss Stefańska', page:FBP('10246302452319828'), album:'kulisy', focus:'50% 35%' }),
    dr('verona-2025','15-team-poland-verona-2025',1600,1067,'Reprezentacja Polski z flagą, w białych koszulkach i czerwonych spodniach',{ cap:'Reprezentacja Polski i sędzia międzynarodowy Michał Krudysz, Aufguss WM 2025, Aquardens. Czerwone spodnie: Maciej Piczura', credit:'Aquardens Terme Verona / Aufguss WM', page:FBP('10239851111760346'), album:'turnieje', focus:'40% 45%' }),
    dr('stage-pose','10-stage-pose-satama',1200,800,'Teatralna poza na czarnym tle: dłoń przy twarzy, biała bluzka i bordowy gorset',{ cap:'Aufguss WM 2026, Satama', credit:'Ryszard Rak / Satama / Aufguss WM', page:FBWM, album:'kulisy', focus:'50% 25%' }),
    dr('mcc-2026','13-modern-classic-cup-2026',1600,1067,'Doriss z medalem i czekiem za trzecie miejsce, w ręku wachlarz w ludowe kwiaty',{ cap:'Trzecie miejsce w Modern Classic Cup Poland 2026', credit:'Ryszard Rak / Wanga Sauna & Spa', page:MC26F, album:'turnieje', focus:'48% 35%' }),
    dr('pts-2026','14-podium-pts-classic-2026',684,533,'Podium kobiet PTS Classic 2026 w Słupsku: Doriss z lewej, na drugim stopniu, z dyplomem',{ cap:'Podium PTS Classic 2026, Park Wodny Trzy Fale, Słupsk', credit:'Ryszard Rak', page:FBPTS, album:'turnieje', focus:'40% 35%' }),
    dr('role-violet','04-the-role-violet-light',1280,853,'Termy Rzymskie: Doriss na scenie w fioletowym świetle, w tle kolumny i ciemna widownia',{ cap:'„The Role”, Mistrzostwa Polski Aufguss 2026, Czeladź', credit:'Ryszard Rak', page:FBROLE, album:'ceremonie', focus:'55% 30%', focusM:'55% 30%' }),
    dr('mcc-pour','05-modern-classic-pouring',1600,1067,'Czarno-biały kadr: Doriss w turbanie opróżnia naczynie nad piecem',{ cap:'Modern Classic Cup Poland 2026', credit:'Ryszard Rak / Wanga Sauna & Spa', page:MC26F, album:'ceremonie', focus:'60% 30%', focusM:'60% 30%', tight:1.3 }),
    dr('winter-towel','11-towel-winter-forest',1280,853,'Zimowe zarośla: Doriss w turbanie, z ręcznikiem uniesionym nad głową, uśmiecha się do obiektywu',{ cap:'Eliminacje PTS Classic 2026, Aquadrom, Ruda Śląska', credit:'PTS Classic', page:FBP('10242212086463238'), album:'turnieje', focus:'60% 40%', focusM:'60% 40%' }),
    dr('sauna-cup-2026','12-podium-sauna-cup-2026',1600,1067,'Podium Sauna Cup 2026: Doriss pośrodku, z pucharem w górze i dyplomem za pierwsze miejsce, obok Justyna Kazberuk i Ramez Abdelfatah',{ cap:'Podium Sauna Cup 2026, Wanga Sauna & Spa', credit:'Ryszard Rak / Wanga Sauna & Spa', page:SC26F, album:'turnieje', focus:'52% 35%', focusM:'52% 35%' }),
    dr('snow-cabin','22-snow-cabin-aquardens',1920,1280,'Doriss w białej sukni, z rozłożonymi rękami, na tle pustyni w śnieżnej kabinie; w dłoniach tuby z napisami Happiness i Kindness',{ cap:'Aquardens pod Weroną, 2025', credit:'Aquardens Terme Verona', page:FBP('10240025464479055'), album:'kulisy', focus:'50% 100%', focusM:'50% 100%' }),   // znak obiektu jest przy dolnej krawędzi, dlatego kadr trzyma dół
    dr('wanga-towel','21-towel-wanga-wall',1600,1067,'Doriss w jasnej sukni prowadzi ręcznik przed zieloną ścianką z napisem Wanga Sauna & Spa',{ cap:'Praca ręcznikiem, Wanga Sauna & Spa', credit:'Ryszard Rak / Wanga Sauna & Spa', page:SC26F, album:'ceremonie', focus:'55% 35%' }),
    dr('arms-up','24-arms-up-trzy-fale',800,533,'Doriss w turbanie i warkoczach, z rękami uniesionymi nad głową, śmieje się; za nią niebieskie światła',{ cap:'PTS Classic 2026, Park Wodny Trzy Fale, Słupsk', credit:'PTS Classic / Trzy Fale', page:FBP('10242839648751903'), album:'turnieje', focus:'50% 45%', tight:1.15 }),
    dr('stage-profile','25-stage-profile-bucharest',1600,1067,'Doriss z profilu, z otwartymi ustami, w sukni z bordowym gorsetem; za nią złota scenografia z rzutnika',{ cap:'Sauna Fest 2026, Therme București', credit:'Sauna Fest', page:FBP('10246894126671317'), album:'ceremonie', focus:'22% 25%', tight:1.35 }),
    dr('two-dorotas','26-two-dorotas-poster-me-liwa',674,645,'Dorota Pogorzelska i Doriss Stefańska plecami do siebie, w zielonych koszulkach; napis „Co dwie Doroty to nie jedna!”',{ cap:'Dorota Pogorzelska i Doriss na plakacie Nocy Saunowej w ME w Liwie, 23 maja 2026', credit:'ME Najwyższy poziom saunowania', creditLabel:'Grafika', page:'https://sauna.fit/wydarzenie/4532' }),   // górna część plakatu, tylko w dziale szkoleń
  ],
  styles:[
    { id:'show', photo:'red-fans', desc:'Doriss gra w saunie rolę: jest kostium, śpiew i historia od początku do końca. Takim pokazem wygrała Mistrzostwa Polski 2026.', src:FBROLE },
    { id:'modern-classic', photo:'mcc-pour', desc:'Ręcznik, muzyka i zapach, bez przedstawienia. W 2026 roku trzecie miejsce w Modern Classic Cup Poland.', src:MC26 },
    { id:'classic', photo:'arms-up', desc:'Liczą się ręcznik, para i zapach. W 2026 roku podium Mistrzostw Polski PTS Classic.', src:FBPTS },
    { id:'music', photo:'stage-profile', desc:'„Ogrzej mnie” prowadzi do klasyków polskiej muzyki, a w „Powrocie do korzeni” sama śpiewa na żywo.', src:STAW },
  ],
  /* o czym jest: SC26Z, SC26; występy w Czeladzi i Satamie: FBROLE, FBWM; miejsca: NAT, SC26, WM */
  showcase:{ name:'The Role', kind:'Autorski seans, 2026', photo:'role-ice', lead:'Kobieta musi wybrać: marzenia albo obowiązek. Jak się to kończy, widać dopiero na seansie.',
    note:'Po mistrzostwach świata Doriss napisała, że ta rola jest już zamknięta. Nowa może pojawić się w 2027 roku.',
    steps:[
      { photo:'role-pour', place:1, title:'Sauna Cup 2026', sub:'Bąkowo, 495,25 pkt' },
      { photo:'role-violet', place:1, title:'Mistrzostwa Polski Aufguss 2026', sub:'Termy Rzymskie, Czeladź', tId:'mp-aufguss-wm' },
      { photo:'crown', place:20, title:'Mistrzostwa świata Aufguss WM 2026', sub:'Satama, na 40 osób', tId:'aufguss-wm' },
    ] },
  signatureShows:[
    { name:'The Role', style:'show', desc:'Kobieta musi wybrać: marzenia albo obowiązek.', src:SC26Z },
    { name:'Ogrzej mnie', style:'music', group:'Wieczór „Co w duszy gra”, Saunowy Staw, 2026', desc:'Rozgrzewający, do klasyków polskiej muzyki.', src:STAW },
    { name:'Powrót do korzeni', style:'relax', group:'Wieczór „Co w duszy gra”, Saunowy Staw, 2026', desc:'Relaksacyjny, z krótkim śpiewem na żywo.', src:STAW },
    { name:'Zmyj z siebie kurz tygodnia', group:'Wieczór „Co w duszy gra”, Saunowy Staw, 2026', desc:'Ceremonia peelingu.', src:STAW },
    { name:'I have a dream', style:'show', group:'W duecie', desc:'Pokaz z Piotrem Kotulskim, pierwsze miejsce drużyn w Sauna Cup 2025.', src:SC25D },
    { name:'Wariatka', style:'show', group:'W duecie', desc:'Pokaz z Mateuszem Dybowskim, Saunowy Staw, 2024.', src:STAW24 },
    { name:'Chłodny powiew północy', group:'W duecie', desc:'Mentolowy, z Mateuszem Dybowskim. Mentol to jej znak rozpoznawczy.', src:STAW24 },   // mentol: MC25
    { name:'Dobranoc, dziękujemy Wam', group:'W duecie', desc:'Ostatni seans wieczoru, z Mateuszem Dybowskim.', src:STAW24 },
  ],
  aromaList:[],   // sam mentol (MC25) stoi przy seansie „Chłodny powiew północy”; dział wróci, gdy Doriss poda ulubione aromaty
  hook:{ text:'Zaczęła spontanicznie, z postanowieniem, że w czymś zostanie mistrzynią. Dziś ma złoto Mistrzostw Polski.', note:'Na zawodach zapowiadano ją jako „królową czapek i turbanów” i „kobietę rakietę”.' },   // KURS, STAW; przydomki: MC25, STAW
  bio:'Doriss jest aktorką i wokalistką. W saunie łączy grę i śpiew z pracą ręcznikiem, a pomysły na ceremonie bierze z muzyki i teatru. Regularnie szkoli saunamistrzów razem ze swoją mentorką i imienniczką, Dorotą Pogorzelską. Pracuje w Wanga Sauna & Spa pod Gdańskiem.\n\nCeremonie prowadzi od blisko czterech lat. W 2024 roku zdobyła brąz Mistrzostw Polski w drużynie z Mateuszem Dybowskim, a rok później złoto w drużynie z Piotrem Kotulskim i brąz solo.\n\nW czerwcu 2026 roku w Termach Rzymskich w Czeladzi wygrała Mistrzostwa Polski solo, a we wrześniu wystąpiła na mistrzostwach świata w Satamie. Startuje w pokazach, w modern classic i w ceremoniach klasycznych.',
  bioSrc:[KURS, MC25, STAW, NAT, 'https://termymaltanskie.com.pl/aktualnosci/mistrzostwo-polski-saunamistrzow-dla-term-maltanskich/', FBWM], aromas:'', style:'',   // szkolenia i mentorka: Kamil, 23.12.2026
  facts:[ ['Wykształcenie','Akademia Muzyczna im. S. Moniuszki w Gdańsku, Szkoła Aktorska Haliny i Jana Machulskich w Warszawie'], ['Mentorka','Dorota Pogorzelska'] ],   // KURS; mentorka: Kamil, 23.12.2026
  venues:[
    { name:'Wanga Sauna & Spa', city:'Bąkowo', country:'Polska', flag:'pl', id:29, is_home:true, photo:true, note:'Ceremonie i kursy dla saunamistrzów' },   // Kamil, 23.12.2026, i grafik https://saunawanga.pl/plan/
    { name:'Park Wodny "Trzy Fale" Słupsk', city:'Słupsk', country:'Polska', flag:'pl', id:5, resident:true, note:'Rezydentka' },   // Kamil, 23.12.2026
    { name:'ME Najwyższy poziom saunowania', city:'Liwa', country:'Polska', flag:'pl', id:26, resident:true, note:'Rezydentka' },   // Kamil, 23.12.2026, i KURS
  ],
  extraResults:[
    { tId:'mp-aufguss-wm', year:2026, cat:'solo', show:'The Role', src:FBROLE },
    { tId:'mp-aufguss-wm', year:2025, cat:'solo' },   // miejsca w 2024 i 2025 roku są w archiwum turnieju
    { tId:'aufguss-wm', title:'Aufguss WM: play-offy', short:'WM play-offy', year:2025, cat:'solo', catKey:'playoff', place:2, sub:'Satama, awans do finału', scope:'miedzynarodowe', src:'https://aufguss-wm.com/wm/playoffs/' },
    { tId:'aufguss-wm', year:2026, cat:'solo', place:20, points:'509,25', show:'The Role', sub:'na 40 osób', text:'Mistrzostwa świata Aufguss WM 2026, Satama: solo, 20. miejsce na 40 osób', src:WM },
    // PTS Classic 2026: miejsce jest tylko w archiwum turnieju (data/tournaments-data.js). Drugie według jej posta z 16.03.2026 i dyplomu na zdjęciu z podium; Kamil, 23.12.2026, podał brąz: do wyjaśnienia
    { tId:'mp-pts-classic', year:2026, cat:'kobiety', src:FBPTS },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2026, cat:'modern classic', catKey:'pl', place:3, points:'346,25', sub:'Bąkowo', scope:'krajowe', src:MC26 },
    { tId:'modern-classic-cup', title:'Modern Classic Cup Poland', year:2025, cat:'modern classic', catKey:'pl', place:9, points:'315,5', sub:'Bąkowo', scope:'krajowe', src:'https://saunawanga.pl/wyniki-modern-classic-cup-poland-2025/' },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2026, cat:'show, indywidualnie', catKey:'kwal', place:1, points:'495,25', show:'The Role', sub:'Bąkowo', scope:'krajowe', src:SC26 },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2025, cat:'show, drużyna', catKey:'kwal', team:true, place:1, with:'Piotr Kotulski', show:'I have a dream', sub:'Bąkowo', scope:'krajowe', src:SC25D },
    { tId:'mp-aufguss-wm', title:'Sauna Cup: kwalifikacje do Mistrzostw Polski', short:'Sauna Cup', year:2025, cat:'show, indywidualnie', catKey:'kwal', place:3, sub:'Bąkowo', scope:'krajowe', src:SC25D },
    { award:true, year:2025, text:'Mistrzostwa świata Aufguss WM 2025, Aquardens pod Weroną: start w finale', src:STAW },   // także Kamil, 23.12.2026; miejsca nie znamy
    { award:true, year:2024, text:'Mistrzostwa świata Aufguss WM 2024, Thermen Bussloo: start w drużynie z Mateuszem Dybowskim', src:'https://sauna-wellness-update.de/en/2025/09/20/preview-qualifiers-aufguss-wm-thermen-bussloo-netherlands/' },
  ],
  social:{ fb:FBD, ig:'https://www.instagram.com/doriss.stefanska/', www:null },
  links:[ { label:'Doriss o „The Role” po wygranej w Sauna Cup 2026', url:SC26 }, { label:'TV Słupsk o finale PTS Classic 2026', url:'https://www.tv-slupsk.pl/artykul/12234,saunamistrzowie-w-slupsku' }, { label:'Relacja z kursów w Hevelii', url:HEV } ],
  trainer:true, courseNext:{ label:'Kurs z Dorotą Pogorzelską' }, trainingPhoto:'two-dorotas',
  trainingIntro:'Doriss ma tytuł Aufguss Trainer i regularnie uczy razem ze swoją saunową mentorką Dorotą Pogorzelską, która w branży jest od 2012 roku. W Hevelii w Gdańsku poprowadziły razem kurs podstawowy i warsztaty z technik ręcznika. Na kursie w Wandze jest od 10 do 12 osób. Na koniec jest test, egzamin praktyczny i certyfikat dla tych, którzy go zdadzą.', trainingSrc:KURS,
};

/* ═════════ David Zatočil ═════════ */
// Kamil, 29.12.2026: klimat freestyle, nacisk na imprezy pokazowe i szkolenia. Fakty, źródła i lista zdjęć: research/saunamistrzowie/david-zatocil/MATERIAL.md
const zt = (id, file, w, h, alt, o) => ph('david-zatocil', id, file, w, h, alt, o), ZFB = 'https://www.facebook.com/david.zatocil.9', ZP = id => `https://www.facebook.com/photo/?fbid=${id}`;
const ZNY = 'https://www.abathhouse.com/aufguss-event-2026', ZPO = 'https://sen.infinit.cz/en/play-off-2024', ZSK = 'https://saunaskillers.com/?lang=en', ZBE = 'https://www.besenova.com/en/activities-events/activities/become-a-sauna-master', ZMFA = ZP('25493354327006490');
const zatocil = {
  title:'Mistrz świata freestyle 2025, wicemistrz Aufguss WM 2024', titleSrc:WCF, titleResult:{ tId:'battle-of-gladiators', year:2025, team:false },
  shortName:'David', shortGen:'Davida', roles:[ { label:'Saunamistrz', on:true }, { label:'Zawodnik', on:true }, { label:'Szkoleniowiec', on:true } ],
  cover:'stage-towels', portrait:'skillers-towel', podium:['podium-mfa-2026','podium-wm-2024','podium-mfa-2024'], wide:'two-towels',
  layout:{ coverTall:true, stylesLarge:true, showsOnPhone:3, wideOnPhone:true, wideAfterStyles:true, calendarUp:true, galleryRowsOnPhone:4, noGroupNote:true },
  photos:[
    zt('stage-towels','02-stage-towels',1600,1066,'David Zatočil w niebieskim świetle sceny, wychylony na bok, nad nim ręcznik w locie',{ cap:'Kwalifikacje Masters Freestyle Aufguss, Thermen Bussloo, 2024', credit:'Masters Freestyle Aufguss / Thermen Bussloo', page:ZP('8117383945030131'), album:'turnieje', focus:'50% 22%', focusM:'52% 20%', coverH:'112%' }),
    zt('towel-bw','03-towel-black-white',1281,855,'Czarno-biały kadr: David z profilu prowadzi ręcznik nad głową, na koszulce napis Infinit Sen',{ cap:'Kwalifikacje Masters Freestyle Aufguss, Thermen Bussloo, 2024', credit:'Masters Freestyle Aufguss / Thermen Bussloo', page:ZP('8117383941696798'), album:'turnieje', focus:'52% 40%' }),
    zt('gambit-desk','06-gambit-desk',1600,1066,'Ciemna scena: David czyta kartkę przy starym biurku z lampą, dzwonkiem i stosem papierów',{ cap:'„Gambit”, 2026', credit:'Thermen Resorts', page:ZP('27715697728105461'), album:'ceremonie', focus:'50% 50%' }),
    zt('stage-wall','04-stage-video-wall',1280,856,'David w niebieskim świetle z ręcznikiem rozpiętym w ruchu, za nim kolorowa ściana ekranów',{ cap:'Kwalifikacje Masters Freestyle Aufguss, Thermen Bussloo, 2024', credit:'Masters Freestyle Aufguss / Thermen Bussloo', page:ZP('8117383948363464'), album:'turnieje', focus:'55% 35%' }),
    zt('lantern','10-divine-comedy-lantern',1440,1800,'David w wieńcu laurowym i czarno-bordowej pelerynie wyciąga przed siebie plecioną latarnię',{ cap:'„Divine Comedy”, Aufguss WM 2024, Thermen Bussloo', credit:'Thermen Resorts', page:ZP('7589765737791957'), album:'ceremonie', focus:'50% 35%' }),
    zt('gambit-hands','05-gambit-reaching-hands',1280,853,'David patrzy prosto w obiektyw i sięga ku niemu ręką, klapy marynarki w szachownicę',{ cap:'„Gambit”, Aufguss WM 2026, Satama', credit:'Satama / Aufguss WM', page:ZP('27715697721438795'), album:'kulisy', focus:'52% 30%', focusM:'55% 30%' }),
    zt('two-towels','17-two-towels-kochel',1600,1066,'Dwaj saunamistrzowie na tarasie nad jeziorem, nad głowami białe ręczniki rozpięte jak żagle, w tle góry',{ cap:'Masters Freestyle Aufguss 2026, Kochel am See', credit:'Masters Freestyle Aufguss', page:ZP('25493354320339824'), album:'kulisy', focus:'50% 45%', focusM:'72% 45%' }),
    zt('gambit-towel','07-gambit-towel',1280,853,'Ręcznik zawieszony w powietrzu nad Davidem, który zasłania twarz skrzyżowanymi rękami',{ cap:'„Gambit”, Aufguss WM 2026, Satama', credit:'Satama / Aufguss WM', page:ZP('27715697724772128'), album:'ceremonie', focus:'50% 45%' }),
    zt('divine-towel','11-divine-comedy-towel',1440,1796,'Czerwone i fioletowe światło: David unosi ręcznik wysoko nad głowę',{ cap:'„Divine Comedy”, Aufguss WM 2024, Thermen Bussloo', credit:'Thermen Resorts', page:ZP('7589765717791959'), album:'ceremonie', focus:'55% 45%' }),
    zt('skillers-towel','18-saunaskillers-towel',1600,1067,'Uśmiechnięty David trzyma przed sobą biały ręcznik SaunaSkillers w ogrodzie saunowym',{ cap:'Ręcznik SaunaSkillers, Infinit Sen, 2026', credit:'Infinit Sen / Modern Classic Cup', page:ZP('25613215951686993'), album:'szkolenia', focus:'46% 22%', focusM:'46% 22%' }),
    zt('podium-mfa-2026','15-podium-mfa-2026',1280,853,'Trzej finaliści w bordowych koszulkach unoszą kryształowe statuetki, David z lewej',{ cap:'Podium Masters Freestyle Aufguss 2026, Kochel am See', credit:'Masters Freestyle Aufguss', page:ZMFA, album:'turnieje', focus:'40% 40%' }),
    zt('gambit-backstage','09-gambit-backstage',1280,853,'David w kostiumie krzyczy do obiektywu, po bokach dwaj koledzy w żółtych kamizelkach',{ cap:'Kulisy Aufguss WM 2026, Satama', credit:'Satama / Aufguss WM', page:ZP('27715697731438794'), album:'kulisy', focus:'50% 25%' }),
    zt('team-torch','21-team-show-torch',1368,914,'David z pochodnią w dłoni, w czerwono-niebieskim świetle, z mikrofonem przy ustach',{ cap:'SaunaFest 2024, Infinit Sen', credit:'SaunaFest', page:'https://sen.infinit.cz/en/play-off-2024', album:'ceremonie', focus:'60% 40%' }),
    zt('divine-rock','12-divine-comedy-rock',1440,1796,'David w czerwonym świetle dźwiga na barku wielki kamienny blok',{ cap:'„Divine Comedy”, Aufguss WM 2024, Thermen Bussloo', credit:'Thermen Resorts', page:ZP('7589765721125292'), album:'ceremonie', focus:'45% 35%' }),
    zt('towel-lake','22-towel-over-lake',1280,853,'David z ręcznikiem zarzuconym nad głową, za nim jezioro i góry',{ cap:'Kochel am See, 2026', credit:'Masters Freestyle Aufguss', page:ZP('25493354307006492'), album:'kulisy', focus:'50% 35%' }),
    zt('training-kochel','19-training-kochel',1281,855,'David i drugi saunamistrz ciągną ten sam ręcznik, za oknami jezioro',{ cap:'Kochel am See, 2024', credit:'Masters Freestyle Aufguss', page:ZP('6656211817814025'), album:'szkolenia', focus:'55% 40%' }),
    zt('gambit-lapels','08-gambit-lapels',1280,853,'Portret w półmroku: biała koszula, marynarka z klapami w szachownicę',{ cap:'„Gambit”, 2026', credit:'Facebook, David Zatočil', page:ZP('27715697718105462'), album:'kulisy', focus:'50% 35%' }),
    zt('podium-wm-2024','14-podium-wm-2024',1440,1796,'David w zielonym szlafroku na podium mistrzostw świata, przed nim czeki z napisem World Championship 2024',{ cap:'Podium Aufguss WM 2024, Thermen Bussloo', credit:'Thermen Resorts', page:ZP('7589765724458625'), album:'turnieje', focus:'40% 25%', focusM:'40% 25%' }),
    zt('yellow-towel','20-yellow-towel',1281,855,'David w koszulce LoylyMasters prowadzi przed sobą ręcznik, wokół złociste światło sauny',{ cap:'Kochel am See, 2025', credit:'Masters Freestyle Aufguss', page:ZP('8787302511371601'), album:'szkolenia', focus:'50% 40%' }),
    zt('cloak','13-divine-comedy-cloak',640,427,'David w wieńcu laurowym rozkłada poły peleryny z bordową podszewką',{ cap:'„Divine Comedy”, SaunaFest 2024, Infinit Sen', credit:'SaunaFest', page:ZPO, album:'kulisy', focus:'50% 35%' }),
    zt('podium-mfa-2024','16-podium-mfa-2024',1281,855,'Trzej finaliści z trofeami i czekami w fioletowym świetle, David z prawej',{ cap:'Podium Masters Freestyle Aufguss 2024, Kochel am See', credit:'Masters Freestyle Aufguss', page:ZP('6656211821147358'), album:'turnieje', focus:'62% 40%' }),
    zt('silver-coat','23-silver-coat-aquardens',1280,1706,'Czarno-biały portret Davida w srebrzystej kurtce, ze spuszczonym wzrokiem',{ cap:'Aufguss WM 2025, Aquardens pod Weroną', credit:'Aquardens / Aufguss WM', page:ZP('23932793406395931'), album:'kulisy', focus:'50% 30%' }),
    zt('book','24-book-bussloo',1281,855,'David w tweedowej marynarce czyta grubą księgę na ławie sauny z bali',{ cap:'Kwalifikacje Masters Freestyle Aufguss, grudzień 2023', credit:'Masters Freestyle Aufguss', page:ZP('6291981900903687'), album:'turnieje', focus:'50% 35%' }),
  ],
  styles:[
    { id:'freestyle', photo:'stage-wall', desc:'Rzuty, obroty i pauzy trafione w muzykę. W 2025 roku wygrał The Battle of Gladiators, a do finału Masters Freestyle Aufguss wszedł cztery razy z rzędu.', src:[WCF, ZMFA] },
    { id:'show', photo:'gambit-lapels', desc:'Kostium, scenografia i historia z puentą. Ze spektaklem wszedł na podium mistrzostw świata.', src:WM },
    { id:'modern-classic', photo:'yellow-towel', desc:'Technika, muzyka i zapach bez przebrania. Tak grał w Nowym Jorku i tego uczy na kursach.', src:[ZNY, ZSK] },
    { name:'Pokaz drużynowy', photo:'team-torch', desc:'„The Secret of Branches” z Róbertem Židkiem i Lukášem Luską. Trzecie miejsce drużyn w Mistrzostwach Czech 2024.', src:[ZPO, NAT] },
  ],
  /* imprezy pokazowe: afisz trasy. Tyrol: jego posty „Day 1–5” i oferta hotelu; Nowy Jork: program Bathhouse; SaunaFest 2025: post Pavla Hofrichtera; play-offy 2024: program Infinit Sen */
  tour:{ name:'Pokazy i występy', photo:'towel-bw', lead:'Zapraszają go hotele, festiwale i miejskie łaźnie. Raz przyjeżdża z całym spektaklem, raz tylko z ręcznikiem.', src:[ZFB, ZNY, ZPO], stops:[
    { when:'Listopad 2026', place:'Południowy Tyrol', flag:'it', t:'Sauna Around Week', d:'Pięć dni i pięć hoteli: Alpiana, Feldhof, Preidlhof, Jagdhof i Lindenhof.' },
    { when:'Styczeń 2026', place:'Nowy Jork', flag:'us', t:'Bathhouse, Brooklyn i Manhattan', d:'Gościnne występy czeskiej ekipy. David pokazał „Dante’s Inferno”, freestyle i modern classic.' },
    { when:'Marzec, od 2023 do 2026', place:'Kochel am See', flag:'de', t:'Masters Freestyle Aufguss', d:'Cztery finały z rzędu, w saunie na 300 miejsc.' },
    { when:'2024 i 2025', place:'Infinit Sen', flag:'cz', t:'Play-offy Aufguss WM i otwarcie SaunaFestu', d:'Poza konkursem, dla gości: solowa „Divine Comedy” i drużynowe „The Secret of Branches”.' },
  ] },
  /* Gambit: jego post z października 2026 (po Aufguss WM). Divine Comedy: ZPO, post Pavla Hofrichtera, WM, NAT */
  showcase:[
    { name:'Gambit', kind:'Spektakl, 2026', photo:'gambit-desk', lead:'Zaczyna się jak kryminał. Potem pada pytanie, czy masz odwagę poświęcić tego, kim byłeś, żeby stać się kimś lepszym.',
      note:'Po mistrzostwach świata David napisał, że ten rozdział jest zamknięty i robi miejsce na coś nowego.',
      steps:[
        { photo:'gambit-towel', place:4, title:'Mistrzostwa świata Aufguss WM 2026', sub:'Satama, 568,5 pkt', tId:'aufguss-wm' },
        { photo:'gambit-hands', title:'Klapy w szachownicę', sub:'Gambit to w szachach otwarcie z poświęceniem figury' },
        { photo:'gambit-backstage', title:'Za kulisami', sub:'Satama, wrzesień 2026' },
      ] },
    { name:'Divine Comedy', kind:'Spektakl, 2024', photo:'lantern', tall:true, lead:'Dante z latarnią, w wieńcu laurowym i pelerynie, schodzi do piekła. W saunie temperatura zgadza się z opisem.',
      steps:[
        { photo:'cloak', place:1, title:'Mistrzostwa Czech 2024', sub:'SaunaFest, Infinit Sen', tId:'mistrzostwa-czech' },
        { photo:'podium-wm-2024', place:2, title:'Mistrzostwa świata Aufguss WM 2024', sub:'Thermen Bussloo, 599,2 pkt', tId:'aufguss-wm' },
        { photo:'divine-rock', title:'Kamień na barkach', sub:'Thermen Bussloo, wrzesień 2024' },
      ] },
  ],
  signatureShows:[ { name:'Gambit', style:'show', src:ZFB }, { name:'Divine Comedy', style:'show', src:ZPO }, { name:'The Secret of Branches', style:'show', src:ZPO } ],
  aromaList:[],
  quote:'Rozmawialiśmy o tym, gdzie są granice pracy z ręcznikiem. Moim zdaniem jeszcze się do nich nawet nie zbliżyliśmy.', quoteSrc:{ text:'Facebook, marzec 2026', url:ZMFA, note:'skrót, tłumaczenie z angielskiego', ask:'Po finale Masters Freestyle Aufguss 2026' },
  bio:'David Zatočil pracuje w Infinit Sen pod Pragą, gdzie prowadzi ceremonie i szkoli saunamistrzów. W zespole SaunaSkillers mówią, że jego praca z ręcznikiem jest jak jazz: płynna, wyrazista i precyzyjna.\n\nNa mistrzostwach świata zadebiutował w 2023 roku i od razu był czwarty. Rok później, jako 22-latek, zdobył srebro w Thermen Bussloo. Do złota zabrakło 1,6 punktu.\n\nW 2025 roku wygrał The Battle of Gladiators w Termach Rzymskich w Czeladzi, a w 2026 był tam drugi. Kilka tygodni później w Kochel am See po raz czwarty z rzędu wystąpił w finale Masters Freestyle Aufguss i też wrócił ze srebrem.',
  bioSrc:[ZNY, ZSK, WM, WCF, ZMFA, ZP('7589765744458623')], aromas:'', style:'',
  venues:[ { name:'Infinit Sen', city:'Senohraby', country:'Czechy', flag:'cz', id:34, is_home:true, staff:true, note:'Ceremonie i szkolenie saunamistrzów' } ],
  extraResults:[
    { tId:'aufguss-wm', year:2026, cat:'solo', place:4, points:'568,5', show:'Gambit', src:WM },
    { tId:'aufguss-wm', year:2024, cat:'solo', show:'Divine Comedy' },
    { tId:'aufguss-wm', year:2023, cat:'solo', place:4, src:WM },
    { tId:'mistrzostwa-czech', year:2024, cat:'solo', show:'Divine Comedy' },
    { tId:'masters-freestyle-aufguss', title:'Masters Freestyle Aufguss', year:2026, cat:'freestyle, mężczyźni', place:2, sub:'Kochel am See', scope:'miedzynarodowe', src:ZFB },
    { award:true, year:2024, text:'Masters Freestyle Aufguss 2024, Kochel am See: miejsce na podium', src:ZP('6656211821147358') },
    { award:true, year:2025, text:'Mistrzostwa świata Aufguss WM 2025, Aquardens pod Weroną: start w finale', src:ZP('23932793413062597') },
    { award:true, year:2024, text:'Masters Freestyle Aufguss: trzy wygrane kwalifikacje z rzędu, od stycznia 2023 do listopada 2024', src:ZP('8117383951696797') },
  ],
  trainer:true, trainingPhoto:'skillers-towel', courseNext:{ label:'Warsztat z Róbertem Židkiem' },
  trainingIntro:'Uczy w zespole SaunaSkillers razem z Róbertem Židkiem. Prowadzą warsztaty między innymi w Bešeňovej na Słowacji i w Amsterdamie, a ich lekcje wideo są na platformie LoylyMasters.', trainingSrc:ZBE,
  trainingTopics:[ { t:'Klasyka', d:'Podstawowe techniki i ich łączenie, ręcznik otwarty i zamknięty.' }, { t:'Freestyle', d:'Trudniejsze techniki i łączenie ich w dłuższe układy.' }, { t:'Ruch do muzyki', d:'Siła, płynność i przejścia między ruchami.' }, { t:'Spektakl', d:'Gra, mimika, choreografia i podstawy sterowania światłem.' } ],   // plakat kursu w Zuiver (jego post z 13.05.2026), ZBE, wydarzenie 802
  trainingContact:{ label:'info@saunaskillers.com', url:'mailto:info@saunaskillers.com', src:SKI },
  social:{ fb:ZFB, ig:null, www:'https://saunaskillers.com/' },
  links:[ { label:'Program występów w nowojorskim Bathhouse', url:ZNY }, { label:'David w zespole SaunaSkillers', url:ZSK } ],
};

/* ═════════ Veronika Švandová ═════════ */
// Kamil, 29.12.2026: freestyle, Gladiatorzy, zawody i występy na zaproszenie. Fakty, źródła i lista zdjęć: research/saunamistrzowie/veronika-svandova/MATERIAL.md
const sv = (id, file, w, h, alt, o) => ph('veronika-svandova', id, file, w, h, alt, o), VFB = 'https://www.facebook.com/veronika.svandova.39', VIG = 'https://www.instagram.com/judokaveru/', VP = id => `https://www.facebook.com/photo/?fbid=${id}`;
const VRAJ = 'https://saunovyraj.cz/saunova-noc-s-veronikou-svandovou/', VUN = 'https://www.instagram.com/p/Dd7XlcEDt_6/', VFAN = 'https://www.instagram.com/reel/DgWEMg2tNyK/', VER = 'https://www.instagram.com/p/Dgp39KSjXgE/', VHOF = 'https://aufguss-wm.com/hall-of-fame/', VSYL = 'https://www.facebook.com/search/posts/?q=Sylwester%20saunowy%202026%2F2027%20Termy%20Rzymskie', VPO = VP('1238871378270949'), RAK = 'Ryszard Rak / Termy Rzymskie';
const svandova = {
  title:'Wicemistrzyni świata Aufguss WM 2021 i The Battle of Gladiators 2026', titleSrc:WCF, titleResult:{ tId:'battle-of-gladiators', year:2026, team:false },
  shortName:'Veronika', shortGen:'Veroniki', noun:'saunamistrzyni', noShop:true, roles:[ { label:'Saunamistrzyni', on:true }, { label:'Zawodniczka', on:true } ],
  cover:'sword', portrait:'sword', podium:['podium-gladiators','trophy-2021'],
  layout:{ coverTall:true, stylesLarge:true, showsOnPhone:4, calendarUp:true, showcaseUp:true, galleryRowsOnPhone:4, noGroupNote:true },
  photos:[
    sv('sword','01-gladiator-sword',1600,1067,'Veronika w bordowym skórzanym gorsecie unosi miecz, patrzy prosto w obiektyw, wokół zielone i czerwone światła areny',{ cap:'Finał The Battle of Gladiators 2026, Termy Rzymskie', credit:RAK, page:VP('10214359344293832'), album:'turnieje', focus:'50% 6%', focusM:'46% 20%' }),
    sv('duel','02-gladiator-duel',1600,1067,'Dwie saunamistrzynie z mieczami i tarczami naprzeciw siebie, pod kopułą areny',{ cap:'Finał The Battle of Gladiators 2026, Termy Rzymskie', credit:RAK, page:VP('10214359346773894'), album:'turnieje', focus:'50% 40%', focusM:'32% 40%' }),
    sv('shield','03-gladiator-shield',1600,1067,'Veronika z tarczą, na czole i dekolcie namalowane znaki, za nią uśmiechnięta rywalka',{ cap:'Finał The Battle of Gladiators 2026, Termy Rzymskie', credit:RAK, page:VP('10214359346413885'), album:'turnieje', focus:'62% 25%', focusM:'64% 25%' }),
    sv('headdress','06-headdress',1086,1448,'Sylwetka Veroniki od tyłu, w wielkim pióropuszu, pod słońce sceny',{ cap:'W pióropuszu, 2026', credit:'Facebook, Veronika Švandová', page:VP('2201403637338803'), album:'ceremonie', focus:'50% 45%', focusM:'50% 42%' }),
    sv('snow-towel','07-snow-towel',1080,667,'Turkusowe światło i płatki w powietrzu: Veronika rozpina ręcznik nad głową, twarz z profilu',{ cap:'Freestyle', credit:'Facebook, Veronika Švandová', page:VFB, album:'ceremonie', focus:'50% 45%', focusM:'52% 45%' }),
    sv('unole-fan','05-unole-fan',1007,1000,'Veronika nad wodą w ręcznie szytym stroju, z futrem na ramieniu i wielkim wachlarzem opartym o bark',{ cap:'„Unole”, Sauna Herbal Cup 2026', credit:'Sauna Herbal Cup', page:VUN, album:'ceremonie', focus:'60% 35%' }),
    sv('podium-gladiators','04-podium-gladiators-2026',1600,1067,'Podium kobiet: Veronika w bordowym szlafroku z dyplomem za drugie miejsce, obok zwyciężczyni i trzecia zawodniczka',{ cap:'Podium The Battle of Gladiators 2026, Termy Rzymskie', credit:RAK, page:VP('10214359345693867'), album:'turnieje', focus:'35% 30%', focusM:'32% 30%' }),
    sv('saunafest-stage','08-saunafest-stage',1080,720,'Niebieska scena: Veronika z profilu, z uniesioną ręką, za nią chmury na ekranie',{ cap:'SaunaFest', credit:'SaunaFest', page:VFB, album:'ceremonie', focus:'50% 45%' }),
    sv('podium-saunafest','10-podium-saunafest-2022',720,960,'Veronika na najwyższym stopniu podium SaunaFestu unosi puchar i dyplomy',{ cap:'SaunaFest 2022, Aquapalace Praha', credit:'Jacek Kulawik', page:VFB, album:'turnieje', focus:'50% 40%' }),
    sv('wm-2021','09-backstage-wm-2021',1600,1067,'Szóstka uczestników mistrzostw świata w kostiumach, Veronika z prawej z tablicą „Physics”',{ cap:'Kulisy Aufguss WM 2021, Termy Rzymskie', credit:'Termy Rzymskie', page:VFB, album:'kulisy', focus:'50% 35%' }),
    sv('trophy-2021','11-trophy-saunafest-2021',1080,720,'Veronika z pucharem na scenie SaunaFestu, obok kolega klęka z dyplomem',{ cap:'SaunaFest 2021, Aquapalace Praha', credit:'Jiří Žákovský', page:VFB, album:'turnieje', focus:'60% 40%' }),
  ],
  styles:[
    { id:'freestyle', photo:'snow-towel', desc:'Ręcznik, muzyka i siła w rękach. Na noce saunowe przywozi „Flashlight”.', src:[VIG, VRAJ] },
    { name:'Pojedynki', photo:'shield', desc:'Seans w duecie z rywalką, na zmianę i razem. W play-offach 2025 była najlepsza.', src:VPO },
    { id:'show', photo:'saunafest-stage', desc:'Kostium, obraz i muzyka. Ze spektaklem zdobyła srebro mistrzostw świata 2021.', src:WM },
    { id:'herbal', photo:'unole-fan', desc:'Tylko to, co daje natura, i wachlarz w dłoniach. Strój i rekwizyty robi sama.', src:VUN },
  ],
  /* arena: wyniki WCF, play-offy: post Term Rzymskich z 12.10.2025, gość specjalny: post z 7.10.2026 */
  showcase:[
    { name:'Arena', nav:'Arena', kind:'The Battle of Gladiators, Termy Rzymskie', tone:'arena', photo:'duel', lead:'Dwie saunamistrzynie, dwa ręczniki, jedna arena. Veronika wygrała tu play-offy, a w finale mistrzostw świata zdobyła srebro.',
      note:'W październiku 2026 wróciła na play-offy jako gość specjalny.',
      steps:[
        { photo:'podium-gladiators', place:2, title:'Mistrzostwa świata 2026', sub:'Finał, luty 2026', tId:'battle-of-gladiators' },
        { photo:'wm-2021', place:2, title:'Aufguss WM 2021', sub:'Te same termy, pięć lat wcześniej', tId:'aufguss-wm' },
        { photo:'shield', title:'Przed walką', sub:'Tarcza, znaki na czole i rywalka w dobrym humorze' },
      ] },
    { name:'Unole', kind:'Seans ziołowy, 2026', photo:'unole-fan', tall:true, lead:'Niosąca wiatr. Powiew wachlarza, zapachy z natury i strój zrobiony własnymi rękami.', note:'Konkursowy seans z Sauna Herbal Cup 2026. Jest w programie nocy saunowej w Holicach, 8 stycznia 2027.', steps:[] },
  ],
  signatureShows:[
    { name:'In the Shadow', style:'show', desc:'W programie sylwestra 2026 w Colosseum Term Rzymskich.', src:VSYL },
    { name:'Kytice', style:'show', desc:'Po czesku „bukiet”. Seans z czechosłowackim folklorem w tle, z ogniem i bez ludowych melodii.', src:VRAJ },
    { name:'Unole', style:'herbal', src:VRAJ },
    { name:'Z Kolumbii do Szwecji', style:'herbal', desc:'Podróż przez kontynenty. Zaczyna się od spokojnego okadzania, kończy mocnym tempem.', src:VRAJ },
    { name:'Flashlight', style:'freestyle', desc:'W programie nocy saunowej w Holicach.', src:VRAJ },
  ],
  /* występy na zaproszenie. Sylwester: plakat Term Rzymskich z 28.11.2026; Holice: VRAJ; Erding: VER; Körmend: publiczny post uczestniczki z 8.11.2026 */
  tour:{ name:'Występy na zaproszenie', tone:'jasny', photo:'headdress', lead:'Sylwester w Polsce, noc saunowa w Czechach, festiwal w Bawarii. Veronika pakuje ręcznik, wachlarz i miecz.', src:[VRAJ, VER], stops:[
    { when:'31 grudnia 2026', place:'Czeladź', flag:'pl', t:'Sylwester saunowy w Termach Rzymskich', d:'Bania o 19:00 i 20:00, a o 22:15 „In the Shadow” w Colosseum.' },
    { when:'8 stycznia 2027', place:'Holice', flag:'cz', t:'Noc saunowa z Veroniką w Saunovým ráju', d:'Cztery ceremonie: „Kytice”, „Unole”, „Flashlight” i „Z Kolumbii do Szwecji”.' },
    { when:'2026', place:'Erding', flag:'de', t:'SaunaFest w Therme Erding', d:'Pokaz w gladiatorskim stroju.' },
    { when:'Listopad 2026', place:'Körmend', flag:'hu', t:'Weekend szkoleniowy na Węgrzech', d:'Dla saunamistrzyń i saunamistrzów, Veronika wśród prowadzących.' },
  ] },
  aromaList:[],
  quote:'Kiedy prowadzę ten seans, naprawdę nim żyję.', quoteSrc:{ text:'Instagram, wrzesień 2026', url:VUN, note:'skrót, tłumaczenie z angielskiego', ask:'O seansie „Unole”' },
  bio:'Veronika Švandová pracuje w Saunach Vltava w Pradze. Od pięciu lat prowadzi ceremonie, w których spotykają się jej trzy światy: sztuka, muzyka i sport. W sieci znajdziesz ją jako judokaveru, bo judo to jej druga pasja.\n\nPierwszy medal mistrzostw świata zdobyła w 2021 roku w Termach Rzymskich, a rok później została mistrzynią Czech. Do tych samych term wróciła jako gladiatorka i znów stanęła na podium.\n\nStrój i rekwizyty do seansu „Unole” robiła przez miesiąc własnymi rękami. Na finał Sauna Herbal Cup zabrała też wachlarz i zajęła trzecie miejsce w konkursie Master of Fan.',
  bioSrc:[VRAJ, WM, WCF, VFAN, 'https://sen.infinit.cz/en/saunafest-2026'], aromas:'', style:'',
  venues:[ { name:'Sauny Vltava', city:'Praga', country:'Czechy', flag:'cz', id:33, is_home:true, staff:true, note:'Ceremonie nad Wełtawą' } ],
  extraResults:[
    { tId:'mistrzostwa-czech', year:2022, cat:'solo', place:1, sub:'SaunaFest, Aquapalace Praha', src:VRAJ },
    { tId:'mistrzostwa-czech', year:2021, cat:'solo', place:2, sub:'SaunaFest, Aquapalace Praha', src:VIG },
    { tId:'sauna-herbal-cup', year:2026, cat:'praca z wachlarzem, Master of Fan', place:3, src:VFAN },
    { award:true, year:2025, text:'Play-offy The Battle of Gladiators, październik 2025: 1. miejsce wśród kobiet', src:VPO },
  ],
  social:{ fb:VFB, ig:VIG, www:null },
  links:[ { label:'Noc saunowa z Veroniką w Holicach', url:VRAJ }, { label:'Galeria sław Aufguss WM', url:VHOF } ],
};

window.AUFGUSS_PROFILES = { 'Maciej Piczura':piczura, 'Robert Zídek':zidek, 'David Zatočil':zatocil, 'Veronika Švandová':svandova, 'Dominika Szołtysek':szoltysek, 'Radosław Sieraj':sieraj, 'Robert Sochacki':sochacki, 'Arek Dan':dan, 'Jeremi Dygas':dygas, 'Jakub Jakonis':jakonis, 'Martyna Rajca':rajca, 'Szymon Gilarski':gilarski, 'Paulina Reszke':reszke, 'Piotr Sobik':sobik, 'Szymon Zaworski':zaworski, 'Julia Biaduń':biadun, 'Dorota Stefańska':doriss, 'Mirah Burmann':burmann, 'Erwin Grijsen':grijsen };
})();

/* ── Przykładowe szkolenia ──
   Szkolenie to zwykłe wydarzenie z kalendarza (type:'szkolenie'), dlatego dopisujemy je do AUFGUSS_EVENTS, a kalendarz, karta obiektu,
   profil i konto widzą tę samą listę. Daty przesuwa do przodu wspólny mechanizm w assets/aw.js. Pole training opisuje assets/aw-profile.js.
   Numery 601–699 są zarezerwowane dla szkoleń przykładowych. Prowadzą je osoby wymyślone, bo prawdziwych terminów nikomu nie dopisujemy.
   demoFor: na przykładowym koncie tej osoby (account.html) szkolenie wygląda jak jej własne; nigdzie indziej. */
(function(){
  const E = window.AUFGUSS_EVENTS = window.AUFGUSS_EVENTS || [];
  const add = ({ lead, ...e }) => { if(!E.some(x=>x.id===e.id)) E.push({ type:'szkolenie', masters:[{ name:lead, role:'prowadzący' }], demoFor:'Maciej Piczura', rankingPoints:0, ...e }); };
  add({ id:601, lead:'Hubert Halny', title:'Aufguss od podstaw: praca z ręcznikiem i temperaturą', scope:'lokalne', start:'2026-04-11', end:'2026-04-11', time:'10:00', endTime:'17:00',
    venue:{ name:'Chochołowskie Termy', city:'Chochołów', country:'Polska', flag:'pl' }, objId:14,
    desc:'Jednodniowy warsztat dla początkujących: technika machania, rozprowadzanie pary, bezpieczeństwo i pierwsze układy.',
    training:{ level:'Podstawowy' }, features:['Poziom podstawowy'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:490 }], left:6, limit:12 } });
  add({ id:602, lead:'Andrea Rossi', title:'Choreografia i storytelling w ceremonii', scope:'krajowe', start:'2026-04-25', end:'2026-04-25', time:'10:00', endTime:'18:00',
    venue:{ name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl' }, objId:13,
    desc:'Budowanie dramaturgii seansu, dobór muzyki i narracji, praca sceniczna z publicznością na dużej arenie.',
    training:{ level:'Zaawansowany' }, features:['Poziom zaawansowany'],
    tickets:{ portal:true, types:[{ n:'Miejsce na szkoleniu', p:690 }], left:3, limit:8 } });
  add({ id:603, lead:'Lukas Weber', title:'Przygotowanie do turnieju aufguss', scope:'miedzynarodowe', start:'2026-05-16', end:'2026-05-17', time:'09:00', endTime:'16:00',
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
     www                                      własna strona osoby albo jej firmy
     cover, portrait, photos:[{ id, src, srcS, w, h, alt, cap, credit, page, album, focus, focusM }]  zdjęcia tej osoby, te same pola co w AUFGUSS_PROFILES. cover: szerokie
                                              zdjęcie na całą szerokość, portrait: portret obok nazwiska. Źródła: research/saunamistrzowie/<osoba>/zdjecia/*.src.txt */
window.AUFGUSS_JUDGES = (() => {
  const JURY = 'https://web.archive.org/web/20260226034127/https://aufguss-wm.com/about-us/jury/';     // ostatnia lista międzynarodowego jury z nazwiskami; obecna strona ich nie podaje
  const JURY25 = 'https://web.archive.org/web/20251101025647/https://aufguss-wm.com/about-us/jury/', JURY23 = 'https://web.archive.org/web/20230922081638/https://aufguss-wm.com/about-us/jury/';     // starsze kopie tej listy: od kiedy jest na niej dana osoba
  const WM23 = { y:'2023', t:'Finał Mistrzostw Świata Aufguss WM', d:'11–17 września', role:'Jury', id:55, place:'Satama Sauna Resort & Spa', src:'https://web.archive.org/web/20251205165707/https://www.satama-saunapark.de/uploads/attachment/file/2529/Broschuere_WM_2023_V6_low.pdf' };
  const list = (d, src) => ({ t:'Międzynarodowe jury Aufguss WM', d, src:src || JURY });
  const besenova = (y, d, t, page) => ({ y, t, d, role:'Jury', id:38, place:'Wodny Park Bešeňová', src:'https://www.besenova.com/en/activities-events/events/' + page });
  const MCC26 = role => ({ y:'2026', t:'Modern Classic Cup Poland', d:'14–15 lutego', role, id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/uczestnicy-i-sedziowie-modern-classic-cup-2026/' });
  const OSF26 = { y:'2026', t:'ÖSF Aufguss Masters', d:'12–14 czerwca', role:'Jury', id:90, place:'Alpentherme Gastein', src:'https://www.saunaforum.at/news/wertung-oesf-aufguss-masters-2026/' };
  const OSF25 = { y:'2025', t:'ÖSF Aufguss Masters', d:'Austria', role:'Jury', src:'https://www.saunaforum.at/news/die-jury-der-oesf-aufguss-masters-2025/' };
  /* zdjęcia: ph(folder, plik, szerokość, wysokość, opis, podpis, autor, strona, dodatki). Wspólne ujęcia kilku sędziów leżą w folderze jednej z tych osób */
  const ph = (dir, file, w, h, alt, cap, credit, page, o) => ({ id:file, src:`../assets/people/${dir}/${file}.webp`, srcS:`../assets/people/${dir}/${file}-s.webp`, w, h, alt, cap, credit, page, album:'turnieje', ...(o||{}) });
  const WANGA25 = 'https://saunawanga.pl/sauna-herbal-cup-poland-2025-ziolowa-pasja/', TEAM = id => 'https://aufguss-wm.com/team/' + id + '/', FB = id => 'https://www.facebook.com/photo/?fbid=' + id;
  const PH_WANGA = ph('yvan-fermyn', '02-wanga-herbal-cup-2025', 1600, 1067, 'Dwie osoby w zielonych szlafrokach na tle ścianki Wangi, jedna mówi do mikrofonu', 'Sauna Herbal Cup Poland 2025 w Saunie Wanga: z mikrofonem Yvan Fermyn, obok Michał Krudysz', 'Wanga Sauna & Spa', WANGA25);
  const PH_WANGA_TEAM = ph('yvan-fermyn', '03-wanga-herbal-cup-2025-team', 1600, 1040, 'Jury w zielonych szlafrokach i ekipa w żółtych koszulkach machają do zdjęcia', 'Jury i ekipa Sauna Herbal Cup Poland 2025', 'Wanga Sauna & Spa', WANGA25);
  const PH_RO22 = ph('kim-p-pedersen', '04-therme-bucharest-2022', 1378, 918, 'Uczestnicy i jury mistrzostw Rumunii z medalami, za nimi palmy', 'Mistrzostwa Rumunii 2022 w Therme Bucharest: w tylnym rzędzie z jury Kim P. Pedersen i Yvan Fermyn, z przodu z prawej Cosmin Ciric', 'Therme Group', 'https://www.thermegroup.com/national-aufguss-championships-held-at-therme-bucharest');
  const PH_HU26 = ph('jacek-kulawik', '02-jury-hungary-2026', 960, 640, 'Pięć osób z jury stoi objętych w parku', 'Jury Aufguss Masters Hungary 2026: drugi z lewej Jacek Kulawik, z prawej Kim P. Pedersen', 'Aufguss Masters Hungary', FB('3764107367062325'));
  const SHC26 = { y:'2026', t:'Finał światowy Sauna Herbal Cup', d:'25–29 listopada', role:'Jury', id:32, place:'Aquapalace Praha', src:FB('3792321914240870') };   // plakat organizatora z nazwiskami i portretami jury
  const HU26 = { y:'2026', t:'Aufguss Masters Hungary', d:'listopad', role:'Jury', src:FB('3764107367062325') };
  const RO22 = { y:'2022', t:'Pierwsze mistrzostwa Rumunii w aufgussie', role:'Jury', id:106, place:'Therme Bucharest', src:'https://www.thermegroup.com/national-aufguss-championships-held-at-therme-bucharest' };
  const DE25 = 'https://www.aufgussmeisterschaft.de/ein-unvergessliches-finale-die-deutsche-aufguss-meisterschaft-2025/';
  const DE25Q = 'https://www.aufgussmeisterschaft.de/die-ersten-finalistinnen-und-finalisten-fuer-den-einzel-und-teamwettbewerb-sind-gekuert/';
  return {
    'Michał Krudysz': {
      portrait:'01-portrait',
      photos:[
        ph('michal-krudysz', '01-portrait', 728, 729, 'Portret w marynarce w kratę, na ulicy', 'Portret', 'profil Michała Krudysza na Facebooku', FB('9682899251739061'), { focus:'24% 20%', focusM:'30% 12%' }),
        PH_WANGA,
        PH_WANGA_TEAM,
        ph('maciej-piczura', '33-verona-2025-team', 1600, 1067, 'Polska drużyna z flagą na tarasie obiektu', 'Z polską drużyną na mistrzostwach świata 2025 w Aquardens pod Weroną: w górnym rzędzie, w okularach', 'Aquardens', 'https://aufguss-wm.com/'),
      ],
      bio:'Sędzia z listy międzynarodowego jury Aufguss WM. Organizator mistrzostw Słowacji podał go w składzie w 2022, 2024, 2025 i 2026 roku, a w kwietniu 2026 był szefem sędziów kwalifikacji Sauna Cup w Saunie Wanga.',
      roles:[ list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]) ],
      events:[
        SHC26,
        besenova('2026', '11–13 czerwca', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2026'),
        { y:'2026', t:'Kwalifikacje Sauna Cup', d:'19 kwietnia, eliminacje do finałów Mistrzostw Polski', role:'Szef sędziów', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/sauna-cup-2026-wyniki/' },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Komitet organizacyjny', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/sauna-herbal-cup-poland-2025-ziolowa-pasja/' },
        { y:'2025', t:'Modern Classic Cup Poland', d:'4–5 października', role:'Jury', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/finalisci-modern-classic-cup-poland-2025/' },
        besenova('2025', '29–31 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2025'),
        besenova('2024', '23–25 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2024'),
        besenova('2022', '26–28 maja', 'Słowackie kwalifikacje Aufguss WM', 'aufguss-wm-qualification'),
      ],
    },
    'Torsten Splanemann-Du Chesne': {   // o Torstenie piszemy w rodzaju męskim (Kamil, 23.12.2026)
      portrait:'01-portrait-aufguss-wm',
      photos:[
        ph('torsten-splanemann-du-chesne', '01-portrait-aufguss-wm', 1080, 1080, 'Portret w koszuli w różowe paski, na tle kamiennej ściany', 'Portret ze strony Aufguss WM', 'Aufguss WM', TEAM('torsten-splanemann-du-chesne'), { focus:'62% 0%', focusM:'50% 0%' }),
      ],
      bio:'Współzałożyciel Satama Sauna Resort & Spa w Wendisch Rietz nad jeziorem Scharmützelsee (założonego w 2002 roku) oraz wiceprezes zarządu i międzynarodowy sędzia Aufguss WM.',
      roles:[
        { t:'Wiceprezes zarządu Aufguss WM', d:'Wcześniej prezes, m.in. w latach 2022–2025.', src:['https://aufguss-wm.com/team/torsten-splanemann-du-chesne/','https://web.archive.org/web/20250317020331/https://aufguss-wm.com/about-us/bureau/','https://web.archive.org/web/20220521222546/https://aufguss-wm.com/about-us/bureau/'] },
        list('W jury mistrzostw świata co najmniej od 2014 roku.', [JURY, 'https://web.archive.org/web/20140925220125/http://www.aufguss-wm.com:80/']),
      ],
      venues:[ { id:55, name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz, Niemcy', flag:'de', d:'Współzałożyciel. Przewodniczy radzie nadzorczej MeineZeit Mgt. AG, spółki, do której należy między innymi Satama.', src:['https://www.satama-saunapark.de/impressum','https://www.gemeinsam-besser.com/team'] } ],
      events:[
        MCC26('Przewodniczący jury'),
        WM23,
        { y:'2014–2017', t:'Mistrzostwa Świata Aufguss WM', d:'cztery edycje z rzędu', role:'Jury', src:['https://web.archive.org/web/20181125231807/http://aufguss-wm.com:80/en/participants-2017.php','https://web.archive.org/web/20170520150143/http://aufguss-wm.com:80/en/participants-2016.php','https://web.archive.org/web/20161228042215/http://aufguss-wm.com/en/participants-2015.php','https://web.archive.org/web/20140925220125/http://www.aufguss-wm.com:80/'] },
      ],
    },
    'Kim P. Pedersen': {
      portrait:'01-portrait-oesf',
      photos:[
        ph('kim-p-pedersen', '01-portrait-oesf', 1080, 1040, 'Portret w szarym szlafroku sędziowskim, ręce skrzyżowane', 'Portret z prezentacji jury ÖSF Aufguss Masters', 'ÖSF', 'https://www.saunaforum.at/news/die-jury/', { focus:'45% 20%', focusM:'48% 22%' }),
        ph('kim-p-pedersen', '02-portrait-hungary-2026', 960, 640, 'Portret w parku, czarna koszulka SaunaAkademiet', 'Jury Aufguss Masters Hungary 2026', 'Aufguss Masters Hungary', FB('3764107217062340')),
        PH_HU26,
        PH_RO22,
        ph('kim-p-pedersen', '03-portrait-aufguss-wm', 640, 640, 'Portret w kaszkiecie i bordowej koszuli', 'Portret ze strony Aufguss WM', 'Aufguss WM', TEAM('kim-p-pedersen')),
      ],
      bio:'Od 2022 roku sędziuje międzynarodowe zawody Aufguss WM i Sauna Herbal Cup. W Danii prowadzi szkołę SaunaAkademiet, która uczy aufgussu, po duńsku nazywanego saunagus.',
      roles:[
        { t:'Aufguss WM', d:'Doradza organizatorowi w sprawach sędziowania i zawodów (Jury Systems & Competition Advisor). Autorskie narzędzie dla sędziów: Aufguss WM Jury Tool.', src:['https://aufguss-wm.com/team/kim-p-pedersen/','https://saunaakademiet.dk/kimppedersen/'] },
        list('Na liście organizatora co najmniej od 2023 roku.', [JURY, JURY23]),
        { t:'Duńskie Towarzystwo Saunowe', d:'W latach 2020–2024 na czele towarzystwa, w kadencji 2026/2027 w zarządzie, w roli zastępcy przewodniczącego.', src:['https://saunaakademiet.dk/kimppedersen/','https://saunaselskab.dk/om-os/'] },
      ],
      events:[
        SHC26, HU26, OSF26, MCC26('Jury'),
        { y:'2025', t:'Finał mistrzostw Niemiec w aufgussie', role:'Na czele jednego z dwóch zespołów jury', id:55, place:'Satama Sauna Resort & Spa', src:DE25 },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Na czele jury peelingów', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/herbal/' },
        OSF25, WM23, RO22,
      ],
      www:'https://saunaakademiet.dk/kimppedersen/',
    },
    'Caroline Schraag': {
      portrait:'01-portrait-wanga',
      photos:[
        ph('caroline-schraag', '01-portrait-wanga', 804, 715, 'Portret w granatowej koszulce Romana, w tle zwinięte kolorowe ręczniki', 'Portret z prezentacji jury Modern Classic Cup 2026', 'Wanga Sauna & Spa', 'https://saunawanga.pl/uczestnicy-i-sedziowie-modern-classic-cup-2026/', { focus:'84% 20%', focusM:'60% 24%' }),
        ph('caroline-schraag', '02-portrait-oesf', 1080, 1040, 'Portret w okularach na tle ścianki Romana', 'Portret z prezentacji jury ÖSF Aufguss Masters', 'ÖSF', 'https://www.saunaforum.at/news/die-jury-der-oesf-aufguss-masters-2025/'),
        ph('caroline-schraag', '03-romana-team', 800, 600, 'Trzy osoby z firmy na tle niebieskich desek i ręczników', 'Zespół Romana Wellness Producten, Caroline Schraag w środku', 'Romana Wellness Producten', 'https://romanawellnessproducten.nl/over-ons/', { album:'kulisy' }),
      ],
      bio:'Współzałożycielka firmy, która wyposaża sauny i obiekty wellness. Jest na liście międzynarodowego jury Aufguss WM i w składach zawodów w Polsce, Austrii i Niemczech.',
      roles:[
        list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]),
        { t:'Romana Wellness Producten', d:'Współzałożycielka firmy z wyposażeniem saun i wellness. Wcześniej, do 2014 roku, prowadziła własną saunę Thermen Romana.', src:['https://romanawellnessproducten.nl/ons-team/','https://romanawellnessproducten.nl/over-ons/'] },
      ],
      events:[
        SHC26, OSF26, MCC26('Jury'), OSF25,
        { y:'2025', t:'Kwalifikacje mistrzostw Niemiec w aufgussie', role:'Jury', src:DE25Q },
        { y:'2019', t:'Mistrzostwa Holandii NK Aufguss', role:'Komisja organizacyjna', src:'https://vnswb.nl/?s=schraag' },
      ],
      www:'https://romanawellnessproducten.nl/',
    },
    'Cosmin Ciric': {
      cover:'01-towel-herbarium-therme', portrait:'02-portrait',
      photos:[
        ph('cosmin-ciric', '01-towel-herbarium-therme', 1920, 1280, 'Praca ręcznikiem w saunie: biały ręcznik w locie, na ławach goście', 'Aufguss w saunie Herbarium, Therme Bucharest', 'Therme Bucharest, MediaMAX', 'https://sense4fitsummit.com/team/cosmin-ciric/', { album:'ceremonie', focus:'50% 26%', focusM:'74% 30%' }),
        ph('cosmin-ciric', '02-portrait', 1024, 1152, 'Portret', 'Portret', 'Sense4FIT Summit', 'https://sense4fitsummit.com/team/cosmin-ciric/'),
        PH_RO22,
      ],
      bio:'Na co dzień kieruje działem wellness w Therme Bucharest. Sędzia z listy międzynarodowego jury Aufguss WM i osoba kontaktowa zawodów krajowych w Rumunii.',
      roles:[
        list('Na liście organizatora od jesieni 2025.', [JURY, JURY25]),
        { t:'Zawody krajowe Aufguss WM w Rumunii', d:'Aufguss WM podaje go jako osobę kontaktową. Najbliższy finał: 22–24 czerwca 2027.', src:'https://aufguss-wm.com/wm/national-competitions/' },
      ],
      venues:[ { id:106, name:'Therme Bucharest', city:'Săftica, Rumunia', flag:'ro', d:'Dyrektor działu wellness.', src:'https://sense4fitsummit.com/team/cosmin-ciric/' } ],
    },
    'Yvan Fermyn': {
      portrait:'01-portrait-aufguss-wm',
      photos:[
        ph('yvan-fermyn', '01-portrait-aufguss-wm', 1080, 1080, 'Portret z długą siwą brodą, w okularach', 'Portret ze strony Aufguss WM', 'Aufguss WM', TEAM('yvan-fermyn'), { focus:'50% 0%', focusM:'50% 0%' }),
        PH_WANGA,
        PH_WANGA_TEAM,
        PH_RO22,
      ],
      bio:'Mistrzostwo świata w ziołowych rytuałach saunowych, ceremonie w saunie od 2011 roku. W składach jury finału mistrzostw świata 2023, mistrzostw Niemiec i Sauna Herbal Cup Poland.',
      roles:[
        { t:'Mistrzostwo świata w ziołowych rytuałach saunowych', d:'O tytule pisze organizator mistrzostw Finlandii w Ikaalinen, roku nie podaje.', src:'https://ikaalinenspa.fi/en/swimming-saunas/saunaworld/modern-classic-finnish-championship' },
        list('Na liście organizatora co najmniej od 2023 roku.', ['https://aufguss-wm.com/team/yvan-fermyn/', JURY, JURY23]),
        { t:'Sauna Wizards', d:'Jedna z osób, które założyły tę ekipę.', src:'https://web.archive.org/web/20191014104723/https://www.saunawizards.com/o-nas/' },
        { t:'Opgietersvereniging België', d:'Odpowiada za kontakt z mediami i sponsorami belgijskiego stowarzyszenia saunamistrzów.', src:'https://opgietersvereniging.be/over-ons/' },
      ],
      venues:[ { id:88, name:'Elaisa Energetic Wellness', city:'Maasmechelen, Belgia', flag:'be', d:'Prowadzi tu Award Winning Herbal Scrub: 45 minut wspólnego peelingu ziołowego w saunie glinianej, w wybrane dni.', src:'https://www.elaisawellness.com/aanbod/belevingen/herbal-scrub/' } ],
      events:[
        SHC26,
        { y:'2026', t:'Sauna Herbal Cup Poland', d:'24–25 października', role:'Na czele jury', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/wydarzenia/sauna-herbal-cup-2026/' },
        { y:'2026', t:'Mistrzostwa Finlandii Modern Classic', d:'4–5 września', role:'Jury', id:194, place:'Ikaalinen Spa', src:'https://ikaalinenspa.fi/en/swimming-saunas/saunaworld/modern-classic-finnish-championship' },
        { y:'2025', t:'Finał mistrzostw Niemiec w aufgussie', d:'wcześniej także kwalifikacje', role:'Na czele jednego z dwóch zespołów jury', id:55, place:'Satama Sauna Resort & Spa', src:[DE25, DE25Q] },
        { y:'2025', t:'Sauna Herbal Cup Poland', d:'18–19 października', role:'Na czele jury seansów ziołowych', id:29, place:'Wanga Sauna & Spa', src:'https://saunawanga.pl/herbal/' },
        { y:'2024', t:'Kwalifikacje mistrzostw Niemiec w aufgussie', d:'kwiecień', place:'H2O Herford', role:'Na czele jury', src:'https://www.aufgussmeisterschaft.de/erste-finalisten-fuer-die-deutsche-aufguss-meisterschaft-stehen-fest/' },
        WM23,
        { y:'2023', t:'Mistrzostwa Słowacji w aufgussie', role:'Jury', id:38, place:'Wodny Park Bešeňová', src:'https://www.besenova.com/aktivity-a-eventy/majstrovstva-slovenska-v-saunovani-2023' },
        RO22,
        { y:'2013', t:'Mistrzostwa Świata Aufguss WM', role:'Start w zawodach: 5. miejsce w drużynie', src:'https://web.archive.org/web/20191014104723/https://www.saunawizards.com/o-nas/' },
      ],
    },
    'Jacek Kulawik': {
      portrait:'01-portrait-hungary-2026',
      photos:[
        ph('jacek-kulawik', '01-portrait-hungary-2026', 858, 857, 'Portret w parku, zielona koszulka polo, ręce skrzyżowane', 'Portret z jury Aufguss Masters Hungary 2026', 'Aufguss Masters Hungary', FB('3764964563643272'), { focus:'50% 20%', focusM:'50% 14%' }),
        PH_HU26,
        ph('jacek-kulawik', '03-fan-masters-2026', 960, 525, 'Osiem osób w szlafrokach stoi w rzędzie na tarasie', 'Fan Masters 2026 w Rzece Miodu: z prawej, w szlafroku z napisem „Sędzia Jacek”', 'Rzeka Miodu, Fan Masters', FB('3809643409175387')),
      ],
      bio:'Sędzia z zespołu przy Polskim Towarzystwie Saunowym. W 2026 roku w jury finału światowego Sauna Herbal Cup pod Pragą, dwóch zawodów w Bad Hofgastein w Austrii, Aufguss Masters Hungary i Fan Masters, a w 2024 roku mistrzostw Słowacji.',
      roles:[ { t:'Zespół sędziowski przy Polskim Towarzystwie Saunowym', d:'Zawody według zasad Aufguss WM, PTS Classic i Sauna Herbal Cup.', src:'https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu' } ],
      events:[
        { y:'2026', t:'Fan Masters', d:'5–6 grudnia', role:'Jury', id:3, place:'Rzeka Miodu', src:['https://naturalharmony.pl/fanmasters-sedziowie/', FB('3809643409175387')] },
        SHC26, HU26, OSF26,
        { y:'2026', t:'Finał austriackiego Modern Classic Cup', d:'11 czerwca', role:'Jury', id:90, place:'Alpentherme Gastein', src:'https://www.saunaforum.at/news/die-jury/' },
        besenova('2024', '23–25 maja', 'Mistrzostwa Słowacji Aufguss WM', 'aufguss-wm-2024'),
      ],
    },
    'Radosław Pawłowski': {
      portrait:'01-tea-plantation',
      photos:[
        ph('radoslaw-pawlowski', '01-tea-plantation', 1600, 1200, 'Portret z młodym pędem herbaty na zielonej plantacji', 'Na plantacji herbaty', 'Akademia Saunamistrza', 'https://akademiasaunamistrza.pl/akademia/', { album:'kulisy', focus:'97% 50%', focusM:'100% 40%' }),
      ],
      bio:'Sędzia z zespołu przy Polskim Towarzystwie Saunowym. W ogłoszonym składzie Fan Masters 2026 jako sędzia główny. Specjalność to zapach, zioła i kosmetyka saunowa, także w szkoleniach Akademii Saunamistrza.',
      roles:[
        { t:'Zespół sędziowski przy Polskim Towarzystwie Saunowym', d:'Zawody PTS Classic, PTS Freestyle i Natura Champions.', src:['https://polskietowarzystwosaunowe.pl/sedziowie/sklad-zespolu','https://akademiasaunamistrza.pl/akademia/'] },
        { t:'Akademia Saunamistrza', d:'Współtworzy szkołę od początku. Prowadzi szkolenia z zapachu, ziół i kosmetyki saunowej.', src:['https://akademiasaunamistrza.pl/akademia/','https://akademiasaunamistrza.pl/saunamistrz-i-kolejne-poziomy-wtajemniczenia/'] },
        { t:'Gopher Naturalnie', d:'Własna firma: bezpieczeństwo surowców kosmetycznych i zielarskich, kursy i kosmetyki do sauny.', src:['https://akademiasaunamistrza.pl/akademia/','https://saunawanga.pl/wydarzenia/immersyjna-noc-saunowa/'] },
      ],
      venues:[ { id:181, is_home:true, name:'Wodne oKKo', city:'Kędzierzyn-Koźle', flag:'pl', d:'Sesje kosmetyczne i wieczory saunowe.', src:'https://www.lokalna24.pl/artykul/27589,nasi-saunamistrzowie-sa-prawdziwymi-mistrzami-swiata' },
        { id:11, resident:true, name:'Moje Małe Bieszczady', city:'Niepla', flag:'pl', d:'Rezydent', srcNote:'Kamil' } ],   // rezydentura: źródło: Kamil, 23.12.2026
      events:[
        { y:'2026', t:'Fan Masters', d:'5–6 grudnia', role:'Sędzia główny w ogłoszonym składzie', id:3, place:'Rzeka Miodu', src:'https://naturalharmony.pl/fanmasters-sedziowie/' },
        { y:'2024', t:'Sauna Herbal Cup Poland', d:'19–20 października', role:'Start w zawodach: 10. miejsce', id:5, place:'Park Wodny Trzy Fale Słupsk', src:'https://saunawanga.pl/relacja-z-sauna-herbal-cup-2024-sukces-wanga-sauna-spa/' },
      ],
    },
  };
})();

/* Zdjęcia szkoleniowców, którzy nie są w AUFGUSS_JUDGES ani AUFGUSS_PROFILES (Kamil, 26.12.2026: prawdziwe zdjęcia, tak samo jak u sędziów).
   Pierwsze zdjęcie to portret obok nazwiska, od trzech zdjęć na profilu jest galeria (assets/aw-judge.js). Oryginały i źródła: research/saunamistrzowie/<osoba>/zdjecia. */
window.AUFGUSS_TRAINER_PHOTOS = (() => {
  const ph = (dir, file, w, h, alt, cap, credit, page, o) => ({ id:file, src:`../assets/people/${dir}/${file}.webp`, srcS:`../assets/people/${dir}/${file}-s.webp`, w, h, alt, cap, credit, page, ...(o||{}) });
  return {
    'Piotr Biedrzycki': [
      ph('piotr-biedrzycki', '01-portrait-pts', 511, 511, 'Portret w czarnej koszulce polo PTS w saunie', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki'),
    ],
    'Bolek Drapella': [
      ph('bolek-drapella', '01-portrait-oak-leaves', 1600, 1600, 'Portret z brodą wśród dębowych liści', 'Portret z witkami dębowymi', 'Saunowy Staw', 'https://www.saunowystaw.pl/'),
    ],
    'Paweł Wątorek': [
      ph('pawel-watorek', '01-portrait-wanga-mcc-2026', 1600, 1067, 'Portret w granatowej koszulce na drewnianej ławie sauny', 'Modern Classic Cup 2026 w Saunie Wanga', 'Wanga Sauna & Spa', 'https://saunawanga.pl/pawel-watorek-mistrz-polski-mcc/', { focus:'50% 60%' }),
      ph('pawel-watorek', '02-towel-hotspot', 361, 381, 'Praca ręcznikiem w różowym świetle sauny', 'Ceremonia w HOT SPOT', 'HOT SPOT', 'https://hotspot.com.pl/'),
    ],
    'Robert Stachelski': [
      ph('robert-stachelski', '01-portrait', 918, 918, 'Portret w okularach przeciwsłonecznych, pod słońce', 'Portret', 'profil Roberta Stachelskiego na Facebooku', 'https://www.facebook.com/photo/?fbid=3926282540990170'),
    ],
    'Dawid Bochen': [
      ph('dawid-bochen', '01-portrait-akademia-bulgara', 896, 1152, 'Portret w marynarce, dłoń w geście zwycięstwa', 'Portret ze strony Akademii Bułgara', 'Sieraj', 'https://sieraj.pl/kursy/akademia-bulgara/', { focus:'50% 20%' }),
    ],
    'David Zatočil': [
      ph('david-zatocil', '01-portrait-saunaskillers', 445, 445, 'Czarno-biały portret bokiem do obiektywu, ręce skrzyżowane', 'Portret ze strony SaunaSkillers', 'SaunaSkillers', 'https://www.saunaskillers.com/', { focus:'55% 20%' }),
    ],
    'Eliška Židek Blažková': [
      ph('eliska-zidek-blazkova', '01-towel-portrait', 870, 870, 'Praca ręcznikiem w saunie, uśmiech do obiektywu', 'Praca ręcznikiem', 'Freestyle & Fun Academy', 'https://www.ff-academy.cz/', { focus:'70% 40%' }),
      ph('eliska-zidek-blazkova', '02-beret-portrait', 1067, 1600, 'Portret w berecie i koralowym swetrze przy latarni', 'Portret konkursowy Aufguss WM', 'Saunový mág', 'https://saunovymag.cz/', { focus:'50% 12%' }),
      ph('eliska-zidek-blazkova', '03-portrait-saunaskillers', 445, 445, 'Czarno-biały portret w czarnej koszulce', 'Portret ze strony SaunaSkillers', 'SaunaSkillers', 'https://www.saunaskillers.com/'),
    ],
    'Pavel Hofrichter': [
      ph('pavel-hofrichter', '01-portrait-infinit-sen', 1080, 1080, 'Portret w brązowej koszulce w dużej saunie, ręce skrzyżowane', 'Portret w saunie SEN', 'Freestyle & Fun Academy', 'https://www.ff-academy.cz/', { focus:'50% 25%' }),
      ph('pavel-hofrichter', '02-portrait-aufguss-wm', 1142, 1600, 'Portret w białej koszulce polo Aufguss WM', 'Portret w koszulce Aufguss WM', 'Saunový mág', 'https://saunovymag.cz/'),
      ph('pavel-hofrichter', '03-ladle', 533, 800, 'Uśmiech, jedno oko zasłonięte miedzianą chochlą', 'Portret z chochlą', 'Saunový mág', 'https://saunovymag.cz/'),
      ph('pavel-hofrichter', '04-portrait', 640, 427, 'Portret w ciemnej koszuli na tle rzeźbionego drewna', 'Portret', 'Saunový mág', 'https://saunovymag.cz/'),
    ],
    'Roland Tótfalusi': [
      ph('roland-totfalusi', '01-costume-show', 660, 456, 'Portret w kostiumie ze złotymi zdobieniami w saunie', 'Seans w kostiumie', 'West Wind Sauna Team', 'https://westwindsauna.hu/', { focus:'50% 20%' }),
    ],
    'Sigrid van Rijswijk': [
      ph('sigrid-van-rijswijk', '01-towel-portrait', 650, 684, 'Czarno-białe ujęcie z ręcznikiem uniesionym nad głową', 'Portret ze strony Sauna Master UK', 'Sauna Master UK', 'https://saunamaster.uk/about/', { focus:'60% 25%' }),
    ],
    'Mirah Burmann': [
      ph('mirah-burmann', '01-portrait', 640, 960, 'Czarno-biały portret z zamkniętymi oczami i szklaną kulą w dłoniach', 'Portret', 'profil Mirah Burmann na Facebooku', 'https://www.facebook.com/photo/?fbid=847168668183179', { focus:'50% 15%' }),
    ],
    'Izabela Heinevetter': [
      ph('izabela-heinevetter', '01-portrait', 1536, 1536, 'Portret w kapturze z futerkiem, za plecami góry i jezioro', 'Portret', 'profil Izabeli Heinevetter na Facebooku', 'https://www.facebook.com/profile.php?id=100063655331087', { focus:'55% 70%' }),
      ph('izabela-heinevetter', '02-aufguss-wm-2016-team', 640, 360, 'Dwie osoby w kostiumach, obok puchar i napis o 1. miejscu', 'Aufguss WM 2016: mistrzostwo świata drużynowo, z Łukaszem Dłużniewskim', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/aktualnosci/aufgusswm2016'),
      ph('izabela-heinevetter', '03-aufguss-wm-2016-single', 640, 360, 'Poza z uniesioną dłonią, obok napis o 4. miejscu', 'Aufguss WM 2016: 4. miejsce indywidualnie', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/aktualnosci/aufgusswm2016'),
    ],
    'Robert Heinevetter': [
      ph('robert-heinevetter', '01-portrait', 1600, 1536, 'Portret w granatowej koszulce polo na ciemnym tle', 'Portret ze strony Aufguss Roots', 'Aufguss Roots', 'https://shop.aufgussroots.de/pages/uber-uns', { focus:'50% 20%' }),
    ],
    'Mark Zipperle': [
      ph('mark-zipperle', '01-towel-sauna', 1280, 854, 'Praca ręcznikiem uniesionym nad głową w jasnej saunie', 'Praca ręcznikiem', 'WIFI Tirol', 'https://ve.tirol.wifi.at/', { focus:'66% 40%' }),
    ],
    'Marcel Hetzel': [
      ph('marcel-hetzel', '01-towel-sauna', 720, 720, 'Praca białym ręcznikiem w saunie', 'Praca ręcznikiem', 'profil Marcela Hetzla na Facebooku', 'https://www.facebook.com/marcel.hetzel', { focus:'75% 20%' }),
    ],
    'Felix Reschke': [
      ph('felix-reschke', '01-portrait-aromen', 1281, 1281, 'Portret w szarej bluzie, ręce skrzyżowane', 'Portret ze strony Aromen', 'Aromen', 'https://www.aromen.be/about-us', { focus:'60% 20%' }),
    ],
    'Birutė Masiliauskienė': [
      ph('birute-masiliauskiene', '01-portrait-herbs', 650, 684, 'Portret z młodymi gałązkami w dłoniach, za plecami drewniana sauna', 'Portret ze strony Sauna Master UK', 'Sauna Master UK', 'https://saunamaster.uk/about/', { focus:'45% 25%' }),
    ],
    'Katie Bracher': [
      ph('katie-bracher', '01-portrait', 1067, 1600, 'Portret w czarnym stroju w drzwiach drewnianej sauny', 'Portret ze strony British Sauna Society', 'British Sauna Society', 'https://www.britishsaunasociety.org.uk/bios/katie-bracher', { focus:'70% 14%' }),
      ph('katie-bracher', '02-leaves', 500, 500, 'Uśmiech znad wachlarza z zielonych liści', 'Zdjęcie z zapowiedzi warsztatów Sauna Master 101', 'Sauna Master UK', 'https://saunamaster.uk/'),
    ],
    'Dezio Vittori': [
      ph('dezio-vittori', '01-portrait-aufguss-masters', 300, 300, 'Portret w białej koszulce Aufguss Masters na tle zieleni', 'Portret ze strony Aufguss Masters', 'Aufguss Masters', 'https://aufgussmasters.it/chi-siamo/', { focus:'50% 20%' }),
    ],
    'Massimo Gelli': [
      ph('massimo-gelli', '01-towel-portrait', 1000, 1000, 'Portret z rozwiniętym ręcznikiem nad wodą', 'Portret ze strony Aufguss Fusion', 'Aufguss Fusion', 'https://www.aufgussfusion.it/about-3', { focus:'65% 20%' }),
    ],
    'Francesca Franco': [
      ph('francesca-franco', '01-show-towel', 1200, 1600, 'Barwny kostium i ręcznik w ruchu, wielka sauna z kolumnami', 'Seans', 'Art of Aufguss', 'https://www.artofaufguss-italia.it/', { focus:'35% 10%' }),
    ],
    'Andreas Kofler': [
      ph('andreas-kofler', '01-portrait', 1376, 1600, 'Portret w biało-zielonej bluzie Professional Sauna Coaching na tle gór', 'Portret ze strony Professional Sauna Coaching', 'Professional Sauna Coaching', 'https://www.saunacoach.net/über-uns/', { focus:'50% 20%' }),
    ],
    'Peter Wagner': [
      ph('peter-wagner', '01-portrait-saunabund', 1067, 1600, 'Portret w brązowej kurtce Schweizer Sauna Bund', 'Portret ze strony Schweizer Sauna Bund', 'Schweizer Sauna Bund', 'https://saunabund.ch/', { focus:'50% 12%' }),
    ],
    'Iris Boerman': [
      ph('iris-boerman', '01-portrait', 1067, 1600, 'Czarno-biały portret z warkoczem, spojrzenie w górę', 'Portret ze strony Happy Aufguss!', 'Happy Aufguss!', 'https://happyaufguss.com/', { focus:'55% 20%' }),
    ],
    'Djuri Reijnen': [
      ph('djuri-reijnen', '01-portrait', 1067, 1600, 'Portret w czarnej koszulce na tle zieleni', 'Portret ze strony Happy Aufguss!', 'Happy Aufguss!', 'https://happyaufguss.com/', { focus:'55% 20%' }),
    ],
    'Mateusz Kupiński': [
      ph('mateusz-kupinski', '01-towel-sauna', 961, 960, 'Praca ręcznikiem w jasnej, drewnianej saunie', 'Praca ręcznikiem', 'Saunowy Staw', 'https://www.saunowystaw.pl/', { focus:'25% 25%' }),
      ph('mateusz-kupinski', '02-towel-sauna-fest', 1440, 960, 'Praca ręcznikiem na pokazie, ujęcie z boku', 'Pokaz na Sauna Fest', 'Saunowy Staw', 'https://www.saunowystaw.pl/'),
    ],
    'Tomasz Barszczewski': [
      ph('tomasz-barszczewski', '01-portrait-herbs', 1280, 938, 'Portret w lnianej koszuli wśród suszonych ziół', 'Portret ze strony Akademii Saunamistrza', 'Akademia Saunamistrza', 'https://akademiasaunamistrza.pl/akademia/', { focus:'82% 35%' }),
    ],
    'Michał Rzewuski': [
      ph('michal-rzewuski', '01-portrait-pts', 511, 511, 'Okadzanie sauny wachlarzem z piór, w dłoni czerwona miska', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski', { focus:'65% 10%' }),
    ],
    'Arkadiusz Ufnal': [
      ph('arkadiusz-ufnal', '01-portrait-pts', 511, 511, 'Portret w ciemnej bluzie, ręce skrzyżowane', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/arkadiusz-ufnal', { focus:'50% 15%' }),
    ],
    'Justyna Kazberuk': [
      ph('justyna-kazberuk', '01-portrait-pts', 511, 511, 'Portret w zielonej koszulce Sauny Wanga, ręce skrzyżowane', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/justyna-kazberuk', { focus:'50% 15%' }),
    ],
    'Jakub Wowra': [
      ph('jakub-wowra', '01-portrait', 1440, 1440, 'Portret z uśmiechem, z profilu, na tle zieleni', 'Portret', 'profil Jakuba Wowry na Facebooku', 'https://www.facebook.com/jakub.wowra.5'),
    ],
    'Jacek Indyka': [
      ph('jacek-indyka', '01-portrait-pts', 511, 511, 'Portret w koszulce ze smokami', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka', { focus:'50% 25%' }),
    ],
    'Hatem Mhadhbi': [
      ph('hatem-mhadhbi', '01-portrait-suntago', 560, 560, 'Niebieska koszulka i kciuk w górę na tle ścianki Suntago', 'Na tle ścianki Suntago', 'profil Hatema Mhadhbiego na Facebooku', '', { focus:'40% 0%', focusM:'40% 0%' }),
    ],
    'Monika Lechowicz': [
      ph('monika-lechowicz', '01-portrait', 1365, 1365, 'Portret z uśmiechem, z bliska', 'Portret', 'profil Moniki Lechowicz na Facebooku', 'https://www.facebook.com/monika.lechowicz.12', { focus:'45% 45%' }),
    ],
    'Joanna Witerska': [
      ph('joanna-witerska', '01-portrait-pts', 511, 511, 'Portret w bieli z ręcznikiem na kolanach', 'Portret ze strony PTS', 'Polskie Towarzystwo Saunowe', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/joanna-witerska', { focus:'50% 15%' }),
    ],
  };
})();
