// Turnieje aufguss: jeden turniej to kilka etapów i kilka terminów.
// Terminy są tylko w data/events-data.js (jedno źródło dla kalendarza, turniejów, kart obiektów i kont). Tutaj etap podaje numery
// wydarzeń (events), a kod na końcu pliku robi z nich entries. Dlatego events-data.js musi być załadowany wcześniej.
// scope: miedzynarodowe | krajowe
// Pola opcjonalne (używa ich new/tournaments.html):
//   real: true            turniej prawdziwy; bez tego strona podpisuje go „Przykład”
//   world                 mistrzostwa świata w porównaniu „Które mistrzostwa są które”: { org, judged }
//   site                  strona organizatora z terminami i wynikami: { href, label }
//   host                  gospodarz; bez niego gospodarzem jest obiekt wydarzenia finałowego (final)
//   stages[].events       numery wydarzeń; stages[].final = numer wydarzenia finałowego (wyróżnione)
//   days                  dni etapu: { numer wydarzenia: [{ date, label }] }
//   format                formuła turnieju: [{ t: tytuł, d: opis, ex: przykład }]
//   archive[]             { year, event: numer wydarzenia, city, venue, objectId, cats:[{ label, podium }], src }
//                         Pierwsza kategoria trafia też do pola podium (czytają je profile i grafiki z wynikami), chyba że edycja ma solo:false.
//                         points zapisujemy tekstem po polsku („598,5”), tak jak ma się pokazać. Nazwiska saunamistrzów, którzy mają
//                         profil w portalu, muszą być zapisane tak samo jak w people-data.js.
//   resultsNote           zdanie zamiast archiwum, gdy wyniki ogłasza organizator
//   participantsNote      zdanie zamiast listy zawodników, gdy nie została ogłoszona
// Wyniki prawdziwych turniejów: tylko ze strony organizatora albo z podanego źródła (sprawdzone 23.12.2026). Nic nie dopisujemy z pamięci.
(function(){
'use strict';
const WM = 'https://aufguss-wm.com/wm/world-cup-results/', NAT = 'https://aufguss-wm.com/wm/national-competitions-results/', MCC = 'https://aufguss-wm.com/modern-classic-cup/modern-classic-cup-results/';
const WCF = 'https://sauna-wellness-update.de/en/2026/03/02/previews-italy-poland-germany-freestyle-championships-wcf-the-battle-of-gladiators-save-the-dates-eventlocations/';
const WCFHALL = 'https://aufguss-wcf.com/index.php/hall-of-fame/';   // Gallery of Legends, sprawdzone 23.12.2026
const WCF25 = 'https://sauna-wellness-update.de/en/2025/05/12/aufguss-world-cup-freestyle-battle-of-gladiators-termine-2024/', NEWS = 'https://www.saunanews.com/article/aufguss-four-world-championships-2026-champions';
const C = { pl:'Polska', cz:'Czechy', de:'Niemcy', it:'Włochy', ro:'Rumunia', nl:'Holandia', dk:'Dania', jp:'Japonia', hu:'Węgry', sk:'Słowacja', ca:'Kanada', be:'Belgia' };
// p('Imię Nazwisko', 'kod kraju', 'punkty', miejsce?)
const pod = rows => rows.map(([name, flag, points, place], i) => ({ place:place || i+1, name, ...(flag ? { country:C[flag], flag } : {}), ...(points ? { points } : {}) }));
const solo = rows => ({ label:'Soliści', podium:pod(rows) }), team = rows => ({ label:'Drużyny', podium:pod(rows) });
const men = rows => ({ label:'Mężczyźni', podium:pod(rows) }), women = rows => ({ label:'Kobiety', podium:pod(rows) });
const LIST = 'Listę zawodników poda organizator.';

const T = [
  {
    id: 'battle-of-gladiators', real: true,
    name: 'The Battle of Gladiators', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss WCF · Mistrzostwa Świata Freestyle',
    tagline: 'Mistrzostwa świata w formule pojedynków. Finał odbywa się w Colosseum Sauna Arena w Czeladzi, saunie na około 300 osób.',
    world: { org:'Aufguss WCF', judged:'Pojedynki. Dwoje saunamistrzów staje naprzeciw siebie w trzech rundach.' },
    site: { href:'https://termyrzymskie.pl/pl/termy/wydarzenia', label:'termyrzymskie.pl' },
    participantsNote: LIST,
    stages: [
      { label:'Mistrzostwa Świata 2027', desc:'Mistrzowie krajowych eliminacji i zawodnicy z całego świata, pięć dni w Colosseum Sauna Arena.', events:[1], final:1 },
      { label:'Droga do Mistrzostw Świata 2028', desc:'Mistrzostwa Polski, kwalifikacje i play-offy, które decydują o miejscach w następnym finale.', events:[701, 702, 703] },
    ],
    archive: [
      { year:2026, event:704, src:WCF, cats:[
        men([['Jarosław Chomka','pl'], ['David Zatočil','cz'], ['Maciej Piczura','pl']]),
        women([['Misaki Takada','jp'], ['Veronika Švandová','cz'], ['Kateřina Kumprechtová','cz']]) ] },
      { year:2025, venue:'Termy Rzymskie', city:'Czeladź', objectId:13, src:WCF25, cats:[
        men([['David Zatočil','cz'], ['Maciej Skalany','pl'], ['Maciej Piczura','pl']]),
        women([['Monika Kuncová','cz'], ['Misaki Takada','jp'], ['Ingrid Tillmann','cz']]) ] },
      { year:2024, src:WCFHALL, cats:[
        men([['Maciej Piczura','pl'], ['Robert Zídek','cz'], ['Marcel Hetzel','de']]),
        women([['Dominika Szołtysek','pl'], ['Barbora Brožová','cz'], ['Karolina Pflugova','cz']]) ] },
      { year:2023, src:WCFHALL, cats:[
        men([['Maciej Piczura','pl'], ['Radosław Sieraj','pl'], ['Elia Beghini','it']]),
        women([['Jade Coulombe','ca'], ['Asuka Ishiguro','jp'], ['Sara Matilda Ryskova','cz']]) ] },
    ],
  },
  {
    id: 'aufguss-wm', real: true,
    name: 'Aufguss WM', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss WM e.V. · Mistrzostwa Świata',
    tagline: 'Mistrzostwa świata w aufgussie widowiskowym: z fabułą, kostiumem, światłem i muzyką. Startują soliści i drużyny, które awansowały z finałów krajowych.',
    world: { org:'Aufguss WM e.V.', judged:'Pokaz z opowieścią i scenografią, a obok niego ciepło, praca ręcznikiem i zapachy.' },
    site: { href:'https://aufguss-wm.com/wm/', label:'aufguss-wm.com' },
    participantsNote: LIST,
    stages: [
      { label:'Finały krajowe', desc:'Zwycięzcy jadą na Mistrzostwa Świata. Pokazujemy europejskie finały, które mają już termin i miejsce. Belgia podała na razie samą datę: 29–30 maja. Pełną listę prowadzi organizator.',
        events:[712, 7, 713, 746, 714, 757, 715, 716, 717, 767, 718, 6, 719] },
      { label:'Play-offy', desc:'Ostatnia szansa na awans dla zawodników z dalszych miejsc.', events:[720] },
      { label:'Finał', desc:'Siedem dni zawodów solistów i drużyn.', events:[3], final:3 },
    ],
    archive: [
      { year:2026, event:711, src:WM, cats:[
        solo([['Michael Niedermair','it','598,5'], ['Andrei Serban','ro','584,5'], ['Robert Zídek','cz','576']]),
        team([['Barbora Brožová i Hendrik Bißlich','cz','708,5'], ['Elia Beghini i Francesco Sava','it','701,75'], ['Eliška Židek Blažková i Kateřina Šmídová','cz','663']]) ] },
      { year:2025, venue:'Aquardens', city:'Pescantina', objectId:99, src:WM, cats:[
        solo([['Sigrid van Rijswijk','nl','567,25'], ['Robert Zídek','cz','564,75'], ['Ingrid Tillmann','cz','529']]),
        team([['Robert Zídek, Barbora Brožová i Gábor Tapolcai','cz','687,25'], ['Emma Eichhorn i Joseph-Franco Albeus','','656,75'], ['Florian Bißlich i Hendrik Bißlich','','646']]) ] },
      { year:2024, venue:'Thermen Bussloo', city:'Bussloo', objectId:76, src:WM, cats:[
        solo([['Michael Niedermair','it','600,8'], ['David Zatočil','cz','599,2'], ['Robert Zídek','cz','571,4']]),
        team([['Sigrid van Rijswijk i Whitney Cox','nl','651,4'], ['Eliška Židek Blažková i Kateřina Šmídová','cz','614,6'], ['Francesco Sava, Elia Beghini i Letizia Raho','it','607,8']]) ] },
      { year:2023, venue:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', objectId:55, src:WM, cats:[
        solo([['Robert Zídek','cz','589'], ['Michael Niedermair','it','574,25'], ['Henrik Baunkjær','dk','502,75']]),
        team([['Yuma Kurokawa i Mayuka Sano','jp','598,5'], ['Michael Niedermair i Katarzyna Klajn','','562,5'], ['Elia Beghini, Letizia Raho i Francesco Sava','it','550,25']]) ] },
      // 2022: wynik Macieja Piczury jest już w jego profilu (people-data.js, extraResults), solo:false chroni przed powtórzeniem
      { year:2022, solo:false, venue:'Thermen Bussloo', city:'Bussloo', objectId:76, src:WM, cats:[
        solo([['Maciej Piczura','pl','537,25',1], ['Laura Lenders','nl','537,25',1], ['Sarah Matilda Ryšková','cz','525,5',3]]),
        team([['Simone Mannelli i Massimo Gelli','it','599'], ['Eliška Židek i Kateřina Šmídová','cz','573,75'], ['Rene Duits, Dyllan Kidman i Carline van den Heuvel','nl','561,75']]) ] },
      { year:2021, venue:'Termy Rzymskie', city:'Czeladź', objectId:13, src:WM, cats:[
        solo([['Robert Zídek','cz','596'], ['Veronika Švandová','cz','558,75'], ['Maciej Piczura','pl','545,25']]),
        team([['Sigrid van Rijswijk i Rianne van Mierden','nl','638'], ['Karolina Jarząbek i Daniel Bułka','pl','634,75'], ['Evelyn Farkas, Boglárka Szép i Gábor Tapolcai','hu','614']]) ] },
      { year:2018, venue:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', objectId:55, src:WM, cats:[
        solo([['Maciej Piczura','pl'], ['Łukasz Dłużniewski','pl'], ['Jiří Žákovský','cz']]),
        team([['Karolina Jarząbek i Maciej Piczura','pl'], ['Katarzyna Klajn i Łukasz Dłużniewski','pl'], ['Norman Hohenreuther i Gianluca Bellantoni','']]) ] },
    ],
  },
  {
    id: 'mp-pts-classic', real: true,
    name: 'Mistrzostwa Polski PTS Classic', scope: 'krajowe', season: '2026',
    org: 'PTS · Mistrzostwa Polski w ceremoniach klasycznych',
    tagline: 'Mistrzostwa Polski Saunamistrzów Ceremonii Klasycznych, organizowane przez Polskie Towarzystwo Saunowe. Osobno startują kobiety i mężczyźni.',
    site: { href:'https://turniej.saunowy.pl/', label:'turniej.saunowy.pl' },
    resultsNote: 'Wyniki podaje organizator.',
    participantsNote: 'Listę zawodników podaje organizator.',
    nextNote: 'Terminów następnej edycji organizator jeszcze nie podał.',
    stages: [
      { label:'Eliminacje', desc:'Dwa turnieje eliminacyjne na Śląsku.', events:[751, 752] },
      { label:'Finał', desc:'Dwa dni zawodów w saunarium Parku Wodnego Trzy Fale.', events:[4], final:4 },
    ],
    archive: [   // 2024: znany tylko zwycięzca, więc wynik jest w profilu Szymona Zaworskiego
      // 2026: miejsca z dyplomów na podium (jej post z 16.03.2026), nazwiska z TV Słupsk. Miejsc mężczyzn żadne źródło wprost nie podaje, więc ich nie ma
      { year:2026, event:4, solo:false, src:'https://www.tv-slupsk.pl/artykul/12234,saunamistrzowie-w-slupsku', cats:[
        women([['Zuzia Michalik','pl'], ['Dorota Stefańska','pl'], ['Martyna Rajca','pl']]) ] },
      { year:2025, venue:'HOT SPOT Saunarium Kraków', city:'Kraków', objectId:27, src:'https://lubie.krakow.pl/saunowanie-w-polsce-rosnie-w-sile-turniej-prowadzenia-seansow-saunowych-w-krakowie-galeria/', cats:[
        solo([['Paweł Wątorek','pl'], ['Szymon Zaworski','pl'], ['Marcin Richter','pl']]) ] },
    ],
  },
  {
    id: 'deutsche-meisterschaft', real: true,
    name: 'Mistrzostwa Niemiec Aufguss', scope: 'krajowe', season: '2027',
    org: 'Deutsche Aufguss-Meisterschaft · Aufguss WM e.V.',
    tagline: 'Krajowe eliminacje do Mistrzostw Świata Aufguss WM. W 2026 roku gospodarzem był Badegärten Eibenstock, w 2027 będzie Bahia w Bocholt.',
    site: { href:'https://aufguss-wm.com/wm/national-competitions/', label:'aufguss-wm.com' },
    participantsNote: LIST,
    stages: [
      { label:'Kwalifikacje', desc:'Dwie rundy, każda trwa trzy dni.', events:[762, 763] },
      { label:'Finał', desc:'Zwycięzcy jadą na Mistrzostwa Świata.', events:[6], final:6 },
    ],
    archive: [
      { year:2026, event:761, src:NAT, cats:[
        solo([['Lennart Kloß','de'], ['Farid Beu','de'], ['Andreas Lück','de']]),
        team([['Kevin Reuschling i Franco Petrella','de'], ['Nicklas Schartau i Dominik Hertl','de'], ['Alexander Hoffmann i Kira Götze','de']]) ] },
    ],
  },
  {
    id: 'mistrzostwa-czech', real: true,
    name: 'Mistrzostwa Czech Aufguss', scope: 'krajowe', season: '2027',
    org: 'SaunaFest · Mistrzostwa Czech',
    tagline: 'Krajowe eliminacje do Mistrzostw Świata Aufguss WM. Finał 2027, tak jak w 2026 roku, odbędzie się w Infinit Sen pod Pragą.',
    site: { href:'https://saunafest.cz/', label:'saunafest.cz' },
    participantsNote: LIST,
    stages: [
      { label:'Finał', desc:'Zwycięzcy jadą na Mistrzostwa Świata.', events:[7], final:7 },
    ],
    archive: [
      { year:2026, event:765, src:NAT, cats:[
        solo([['Ingrid Tillmann','cz'], ['Jiří Žákovský','cz'], ['Robert Zídek','cz']]),
        team([['Barbora Brožová i Hendrik Bißlich','cz'], ['Anna Pourová i Tomáš Ryška','cz'], ['Eliška Židek Blažková i Kateřina Šmídová','cz']]) ] },
      { year:2025, src:NAT, cats:[
        solo([['Ingrid Tillmann','cz'], ['Robert Zídek','cz'], ['David Zatočil','cz']]),
        team([['Robert Zídek, Barbora Brožová i Gábor Tapolcai','cz'], ['Ingrid Tillmann, Mark Baďura i Iveta Mulačová','cz'], ['Sarah Matilda Tomšů i Valerie Surovská','cz']]) ] },
      { year:2024, src:NAT, cats:[
        solo([['David Zatočil','cz'], ['Barbora Brožová','cz'], ['Vít Ševčík','cz']]),
        team([['Eliška Židek Blažková i Kateřina Šmídová','cz'], ['Mark Baďura i Adéla Červená','cz'], ['David Zatočil, Robert Zídek i Lukáš Luska','cz']]) ] },
    ],
  },
  {
    id: 'puchar-polski-aufguss', real: true,
    name: 'Puchar Polski PTS Freestyle', scope: 'krajowe', season: '2026',
    org: 'PTS · Puchar Polski Saunamistrzów',
    tagline: 'IX Puchar Polski Saunamistrzów w ceremoniach freestyle, w Saunach Książęcych w Tychach.',
    site: { href:'https://turniej.saunowy.pl/', label:'turniej.saunowy.pl' },
    resultsNote: 'W kategorii kobiet wygrała Dominika Szołtysek, a wśród mężczyzn drugi był Łukasz Dubrawski, oboje z Saun Książęcych. Pełne wyniki podaje organizator.',
    resultsSrc: 'https://www.wodnypark.tychy.pl/aktualnosci/728,podwojny-sukces-naszych-saunamistrzow-w-pucharze-polski-pts-freestyle',
    participantsNote: 'Listę zawodników podaje organizator.',
    nextNote: 'Terminu następnej edycji organizator jeszcze nie podał.',
    stages: [
      { label:'Zawody pucharowe', desc:'Dwa dni ceremonii konkursowych.', events:[753], final:753 },
    ],
  },
  // Dwa turnieje wymyślone. Tu mają wyniki zawodnicy wymyśleni na potrzeby portalu, żeby nie trafiali do prawdziwych zawodów, a prawdziwe osoby
  // nie dostawały wymyślonych wyników. Bez real:true, więc zwykły portal ich nie pokazuje: widać je tylko w podglądzie.
  {
    id: 'nocne-mistrzostwa-slaska',
    name: 'Nocne Mistrzostwa Śląska', scope: 'krajowe', season: '2026/2027',
    org: 'Turniej regionalny',
    tagline: 'Wymyślony turniej nocnych ceremonii. Pokazuje, jak w portalu wygląda strona zawodów z listą startową i archiwum wyników.',
    stages: [ { label:'Finał', desc:'Jedna noc i wszystkie ceremonie konkursowe.', events:[791], final:791 } ],
    archive: [
      { year:2025, city:'Czeladź', cats:[ solo([['Hubert Halny','pl','262'], ['Marek Grzenia','pl','258'], ['Tomasz Kowal','pl','249']]) ] },
      { year:2024, city:'Czeladź', cats:[ solo([['Marek Grzenia','pl','255'], ['Hubert Halny','pl','251'], ['Tomasz Kowal','pl','240']]) ] },
    ],
  },
  {
    id: 'aufguss-cup-sued',
    name: 'Aufguss Cup Süd', scope: 'krajowe', season: '2026/2027',
    org: 'Turniej regionalny',
    tagline: 'Wymyślony turniej regionalny. Pokazuje, jak w portalu wygląda strona zawodów z listą startową i archiwum wyników.',
    stages: [ { label:'Finał', desc:'Jeden dzień ceremonii konkursowych.', events:[792], final:792 } ],
    archive: [
      { year:2025, city:'Erding', cats:[ solo([['Lukas Weber','de','271'], ['Petra Nováková','cz','266'], ['Sanne de Vries','nl','260']]) ] },
    ],
  },
  {
    id: 'dutch-aufguss-open', real: true,
    name: 'Mistrzostwa Holandii Aufguss', scope: 'krajowe', season: '2027',
    org: 'Aufguss WM e.V. · Mistrzostwa Holandii',
    tagline: 'Krajowe eliminacje do Mistrzostw Świata Aufguss WM. Finał 2027 odbędzie się w Thermen Berendonck, tam gdzie wrześniowe Mistrzostwa Świata.',
    site: { href:'https://aufguss-wm.com/wm/national-competitions/', label:'aufguss-wm.com' },
    participantsNote: LIST,
    stages: [
      { label:'Kwalifikacje', desc:'Trzy dni w Thermen Bussloo.', events:[766] },
      { label:'Finał', desc:'Zwycięzcy jadą na Mistrzostwa Świata.', events:[767], final:767 },
    ],
    archive: [
      { year:2026, src:NAT, cats:[
        solo([['Jo-Annie Hulleman','nl'], ['Maciej Skalany',''], ['Serena van der Rijk','nl']]),
        team([['Sigrid van Rijswijk i Job Verheijen','nl'], ['Max Looman i Katherine Wong','nl'], ['Carline van den Heuvel, Rene Duits i Rico van der Linden','nl']]) ] },
    ],
  },
  // Terminy: kalendarz hotelu na 2027 (post z 3.11.2026) i na 2026. Formuła i punktacja: publiczna dokumentacja systemu
  // sędziowskiego (aufguss-world-gh, turniej-trzech-saun). Nie dopisywać nazwisk ani wyników, dopóki nie ogłosi ich organizator.
  // Kolejne turnieje dopisuj ZA tym wpisem: seed bazy numeruje turnieje według kolejności w tablicy.
  {
    id: 'turniej-trzech-saun', real: true,
    name: 'Turniej Trzech Saun', scope: 'krajowe', season: '2027',
    org: 'Sommer Residence · turniej wewnętrzny',
    tagline: 'Trzy turnieje eliminacyjne w ciągu roku i trzydniowy finał w grudniu: Relax, HOT i Banya. Wszystkie etapy w jednym hotelu, w Kuniowie koło Kluczborka.',
    resultsNote: 'Wyniki opublikuje organizator.',
    participantsNote: 'Listę zawodników poda organizator.',
    format: [
      { t: 'Eliminacje', d: 'Trzy turnieje, każdy w jednej konkurencji: HOT, Relax i Banya. W 2026 roku do finału przechodziła najlepsza piątka z każdego.' },
      { t: 'Finał', d: 'Ci sami zawodnicy startują przez trzy dni, każdego dnia w innej konkurencji. W 2026 roku był to piątek Relax, sobota HOT i niedziela Banya. O wyniku decyduje suma punktów z trzech konkurencji.' },
      { t: 'Ocena sędziów', d: 'Każdy sędzia wypełnia osobną kartę dla każdego zawodnika, a w finale osobną na każdą konkurencję. Ocenia profesjonalizm, show, wzrost temperatury i zapachy.' },
      { t: 'Głosy publiczności', d: 'Odrzuca się jeden najwyższy i jeden najniższy głos, a średnią pozostałych mnoży przez 10. Ten wynik nie wlicza się do punktacji turnieju. Decyduje o Nagrodzie Publiczności.',
        ex: 'Przykład na zmyślonych liczbach: głosy 6, 8, 9 i 10. Odpadają 6 i 10, średnia z 8 i 9 to 8,5, więc wynik publiczności wynosi 85.' },
    ],
    stages: [
      { label: 'Hot Sommer Cup', desc: 'Turniej eliminacyjny w konkurencji HOT.', events:[1530] },
      { label: 'Sommer Relax Cup', desc: 'Turniej eliminacyjny w konkurencji Relax.', events:[1531] },
      { label: 'Sommer Banya Cup', desc: 'Turniej eliminacyjny w konkurencji Banya.', events:[1532] },
      { label: 'Finał', desc: 'Trzy dni i trzy konkurencje, każdego dnia inna.', events:[1533], final:1533 },
      { label: 'Poprzedni sezon: 2026', past: true, desc: 'Trzy eliminacje i grudniowy finał. Wyniki opublikuje organizator.', events:[26, 27, 28, 29] },
    ],
  },
  {
    id: 'mp-aufguss-wm', real: true,
    name: 'Mistrzostwa Polski Saunamistrzów Aufguss WM', scope: 'krajowe', season: '2027',
    org: 'Aufguss WM e.V. · XV Mistrzostwa Polski',
    tagline: 'Krajowe eliminacje do Mistrzostw Świata Aufguss WM. Trzy rundy kwalifikacji i finał w Colosseum Sauna Arena w Czeladzi.',
    site: { href:'https://aufguss-wm.com/wm/national-competitions/', label:'aufguss-wm.com' },
    participantsNote: LIST,
    stages: [
      { label:'Kwalifikacje', desc:'Trzy rundy w różnych częściach Polski.', events:[754, 755, 756] },
      { label:'Finał', desc:'Tytuły Mistrza Polski i Drużynowych Mistrzów Polski oraz awans na Mistrzostwa Świata.', events:[757], final:757 },
    ],
    archive: [
      { year:2026, venue:'Termy Rzymskie', city:'Czeladź', objectId:13, src:NAT, cats:[
        solo([['Dorota Stefańska','pl'], ['Jakub Jakonis','pl'], ['Kamila Szatkowska','pl']]),
        team([['Alyona Rumiantseva i Hubert Wieliński','pl'], ['Barbara Pasierb i Patryk Słomczyński','pl'], ['Jan Kuśmierczyk i Maksymilian Bieniara','pl']]) ] },
      { year:2025, src:NAT, cats:[
        solo([['Maciej Piczura','pl'], ['Karolina Grzelak','pl'], ['Dorota Stefańska','pl']]),
        team([['Dorota Stefańska i Piotr Kotulski','pl'], ['Barbara Pasierb i Patryk Słomczyński','pl'], ['Monika Lechowicz i Jakub Wowra','pl']]) ] },
      { year:2024, src:NAT, cats:[
        solo([['Jacek Ciesielski','pl'], ['Bálint Ambrus',''], ['Krzysztof Holeczek','pl']]),
        team([['Alyona Rumiantseva i Jacek Ciesielski','pl'], ['Aleksandra Łabucka i Łukasz Matusik','pl'], ['Dorota Stefańska i Mateusz Dybowski','pl']]) ] },
      { year:2023, src:NAT, cats:[
        solo([['Maciej Piczura','pl'], ['Jacek Ciesielski','pl'], ['Anna Kluczyńska','pl']]),
        team([['Aleksandra Łabucka i Łukasz Matusik','pl'], ['Sebastian Dziurski i Kacper Zawadzki','pl'], ['Damian Sołtysik, Hugo Pustułka i Marcin Ornat-Czyżycki','pl']]) ] },
    ],
  },
  {
    id: 'modern-classic-cup', real: true,
    name: 'Modern Classic Cup', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss WM e.V. · Mistrzostwa Świata w ceremoniach klasycznych',
    tagline: 'Klasyczna ceremonia bez kostiumów i scenografii. Finał światowy 2027 odbędzie się w Polsce, w Wanga Sauna & Spa pod Gdańskiem.',
    world: { org:'Aufguss WM e.V.', judged:'Klasyczna ceremonia bez kostiumów i scenografii: ciepło, olejki, muzyka i ręcznik.' },
    site: { href:'https://aufguss-wm.com/modern-classic-cup/', label:'aufguss-wm.com' },
    participantsNote: LIST,
    stages: [
      { label:'Kwalifikacje i finały krajowe', desc:'Pokazujemy europejskie zawody, które mają już termin i miejsce. Czeski finał zapowiedziano na 12–14 marca, na razie bez miejsca. Pełną listę prowadzi organizator.',
        events:[732, 733, 734, 721, 722, 723, 725, 735, 726, 728, 729, 730, 743, 736, 744, 737, 738, 745, 739, 740] },
      { label:'Finał światowy', desc:'Zwycięzcy finałów krajowych.', events:[2], final:2 },
    ],
    archive: [
      { year:2026, event:731, src:MCC, cats:[ solo([['Jiří Žákovský','cz','407'], ['Emma Chládková','','395,33'], ['Massimo Gelli','it','390,67']]) ] },
      { year:2025, venue:'Aquagranda', city:'Livigno', objectId:100, src:MCC, cats:[ solo([['Massimo Gelli','it','364,33'], ['Karolina Jarząbek','pl','357'], ['Jiří Žákovský','cz','356,33']]) ] },
    ],
  },
  {
    id: 'sauna-herbal-cup', real: true,
    name: 'Sauna Herbal Cup', scope: 'miedzynarodowe', season: '2026',
    org: 'Česká asociace saunérů · Mistrzostwa Świata w rytuałach ziołowych',
    tagline: 'Rytuały z naturalnymi ziołami, witkami i naparami oraz peelingi w łaźni parowej. Finał co roku w listopadzie, w Aquapalace pod Pragą.',
    world: { org:'Česká asociace saunérů', judged:'Naturalne zioła, witki i napary oraz peeling w łaźni parowej. Za teatr odejmuje się punkty.' },
    site: { href:'https://www.aquapalace.cz/en/saunaherbalcup', label:'aquapalace.cz' },
    participantsNote: 'Listę zawodników podaje organizator.',
    nextNote: 'Terminu następnej edycji organizator jeszcze nie podał. Szwajcaria zapowiada własne mistrzostwa Herbal na 11–12 września 2027, na razie bez miejsca.',
    stages: [
      { label:'Finał polski', desc:'Krajowe eliminacje w Wanga Sauna & Spa.', events:[741] },
      { label:'Finał światowy', desc:'Pięć dni w strefie saun Saunový svět.', events:[742], final:742 },
    ],
    archive: [
      { year:2026, event:742, src:'https://www.facebook.com/photo/?fbid=1858496919611917', cats:[   // tabele organizatora; Imke Timmermans reprezentowała Niemcy, dwójka z Belgii według Opgietersvereniging België
        { label:'King of Herbal, łącznie', podium:pod([['Piotr Sobik','pl','980,80'], ['Floriaan Nijs','be','916,20'], ['Imke Timmermans','de','912,67']]) },
        { label:'Rytuał ziołowy', podium:pod([['Piotr Sobik','pl','571,80'], ['Floriaan Nijs','be','538,20'], ['Zuzana Špaková','sk','534,60']]) },
        { label:'Peeling', podium:pod([['Piotr Sobik','pl','409'], ['Imke Timmermans','de','393,67'], ['Stéphane Vernimmen','be','384,33']]) },
      ] },
      { year:2025, src:'https://saunaherbalcup.eu/shc-2025/', cats:[
        { label:'King of Herbal, łącznie', podium:pod([['Piotr Sobik','pl','955,40'], ['Erwin Grijsen','nl','939,85'], ['Mirah Burmann','de','929,70']]) },
        { label:'Rytuał ziołowy', podium:pod([['Mirah Burmann','de','567,20'], ['Erwin Grijsen','nl','548,60'], ['Piotr Sobik','pl','537,40']]) },
        { label:'Peeling', podium:pod([['Piotr Sobik','pl','418'], ['Mayuka Sano','jp','396,25'], ['Erwin Grijsen','nl','391,25']]) },
      ] },
    ],
  },
  // Terminy i zasady: saunamasters.de i regulamin zawodów 2027. Kwalifikacje 1345 i 1404 przypisują do turnieju poprawki na końcu events-data.js.
  {
    id: 'masters-freestyle-aufguss', real: true,
    name: 'Masters Freestyle Aufguss', scope: 'miedzynarodowe', season: '2027',
    org: 'Kristall Bäder AG · Saunamasters',
    tagline: 'Pojedynki na technikę pracy z ręcznikiem. W finale w Kochel am See, w Bawarii, startuje osiem kobiet i ośmiu mężczyzn.',
    site: { href:'https://saunamasters.de/', label:'saunamasters.de' },
    stages: [
      { label:'Kwalifikacje', desc:'Trzy rundy, z każdej do finału przechodzą dwie kobiety i dwóch mężczyzn. Pierwszą zaplanowano na 10–12 grudnia 2026 w Ludwigsfelde.', events:[1345, 1404] },
      { label:'Play-offy', desc:'Druga szansa dla zawodników z trzecich i czwartych miejsc.', events:[748] },
      { label:'Finał', desc:'Cztery dni w saunie na 300 miejsc.', events:[749], final:749 },
    ],
  },
  {
   "id": "fan-masters",
   "real": true,
   "name": "Fan Masters",
   "scope": "krajowe",
   "season": "2026",
   "org": "Natural Harmony · turniej pracy z wachlarzem",
   "tagline": "Turniej saunamistrzów w pracy z wachlarzem. Pierwsza edycja odbyła się 5 i 6 grudnia 2026 w Rzece Miodu, z patronatem Polskiego Towarzystwa Saunowego.",
   "site": {
    "href": "https://naturalharmony.pl/fanmasters-wyniki/",
    "label": "naturalharmony.pl"
   },
   "format": [
    {
     "t": "Start",
     "d": "Każdy prowadzi sam jedną ceremonię z wachlarzem. Trwa od 12 do 15 minut i ma co najmniej trzy rundy zapachowe."
    },
    {
     "t": "Ocena sędziów",
     "d": "Troje sędziów daje punkty za technikę wachlarza, aromaterapię, bezpieczeństwo i higienę oraz profesjonalizm. Za błędy odejmują punkty, na przykład za upuszczony wachlarz."
    },
    {
     "t": "Klasyfikacja",
     "d": "Jedna lista dla wszystkich, bez podziału na kobiety i mężczyzn. Wygrywa najwyższy wynik."
    }
   ],
   "stages": [
    {
     "label": "Fan Masters 2026",
     "past": true,
     "desc": "Dwa dni ceremonii co godzinę, osiemnaście osób na starcie.",
     "events": [
      708
     ],
     "final": 708
    }
   ],
   "archive": [
    {
     "year": 2026,
     "event": 708,
     "city": "Kałuże",
     "venue": "Rzeka Miodu",
     "objectId": 3,
     "src": "https://naturalharmony.pl/fanmasters-wyniki/",
     "cats": [
      {
       "label": "Soliści",
       "podium": [
        {
         "place": 1,
         "name": "Zuzana Špaková",
         "points": "89,4"
        },
        {
         "place": 2,
         "name": "Michał Ożóg",
         "points": "87,4"
        },
        {
         "place": 3,
         "name": "Margarita Bukhta",
         "points": "86,6"
        }
       ]
      }
     ]
    }
   ]
  },
  // Aufguss Trieste i Wellness Atlantis: tabele punktów i plakaty z publicznego profilu organizatora (31.12.2026). Zwycięzcy z 2025 roku: wyników freestyle nie znaleziono, nie dopisywać z pamięci.
  {
    id: 'atlantis-freestyle-trophy', real: true,
    name: 'Atlantis Freestyle Aufguss Trophy', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss Trieste · Vodno mesto Atlantis',
    tagline: 'Międzynarodowe zawody freestyle w Lublanie. Zawodnicy kręcą ręcznikami w Imaginarium, największej saunie Wellness Atlantis.',
    site: { href:'https://www.facebook.com/aufguss.trieste', label:'Aufguss Trieste na Facebooku' },
    participantsNote: LIST,
    stages: [ { label:'Zawody', desc:'Dwa dni ceremonii konkursowych, a obok nich pokazy gości.', events:[2618], final:2618 } ],
    archive: [
      { year:2024, city:'Lublana', venue:'Wellness Atlantis', objectId:246, src:'https://www.facebook.com/photo/?fbid=1573570930158809', cats:[ solo([['Maciej Piczura','pl','268,5'], ['Michal Compeľ','sk','235'], ['Szymon Gilarski','pl','221,5']]) ] },
    ],
  },
  {
    id: 'womens-aufguss-trophy', real: true,
    name: 'International Women’s Aufguss Trophy', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss Trieste · Graz Freizeit',
    tagline: 'Zawody tylko dla kobiet, w kategoriach klasycznej i modern. Trzecia edycja odbyła się w Lublanie, czwarta przenosi się do Grazu.',
    site: { href:'https://www.facebook.com/aufguss.trieste', label:'Aufguss Trieste na Facebooku' },
    participantsNote: LIST,
    stages: [ { label:'Zawody', desc:'Startują saunamistrzynie z dyplomem, z dwuletnim stażem, po wcześniejszych zawodach albo w trakcie szkolenia.', events:[2619], final:2619 } ],
    archive: [
      { year:2025, city:'Lublana', venue:'Wellness Atlantis', objectId:246, src:'https://www.facebook.com/photo/?fbid=1982221295960435', cats:[ solo([['Wiktoria Matusik','pl','227,8'], ['Olimpia Bogdan','','225,6'], ['Jessie Anna','','218,6']]) ] },
    ],
  },
  // Trzy cykle z profili organizatorów, sprawdzone 31.12.2026. STF: numeru edycji nie podajemy, bo źródła liczą je różnie.
  {
    id: 'silesian-towel-fight', real: true,
    name: 'Silesian Towel Fight', scope: 'krajowe', season: '2026',
    org: 'Aquadrom Ruda Śląska',
    tagline: 'Śląski turniej saunamistrzów, według organizatora najstarszy w Polsce. Liczą się profesjonalizm, show i techniki pracy z ręcznikiem.',
    site: { href:'https://stf.aquadrom.pl/', label:'stf.aquadrom.pl' },
    participantsNote: LIST,
    nextNote: 'Terminu następnej edycji organizator jeszcze nie podał. Dwie ostatnie odbyły się w listopadzie.',
    stages: [ { label:'Zawody', desc:'Soliści i drużyny. Z pięciu ocen sędziów odpadają najwyższa i najniższa.', events:[2621], final:2621 } ],
    archive: [
      { year:2026, event:2621, src:'https://www.facebook.com/photo/?fbid=1761403239204886', cats:[
        solo([['Roksana Tomera','pl','66,4'], ['Arkadiusz Dan','pl','62,2'], ['Marcin Richter','pl','61,7']]),
        team([['Roksana Tomera i Alicja Barczyk','pl','82'], ['Monika Lechowicz i Jakub Wowra','pl','70,4'], ['Wiktoria Słupska i Marcin Sikorski','pl','65,9']]) ] },
      { year:2025, city:'Ruda Śląska', venue:'Aquadrom – Saunarium', objectId:189, src:'https://www.facebook.com/photo/?fbid=1425249459486934', cats:[
        solo([['Jakub Jakonis','pl','68,5'], ['Paweł Wątorek','pl','66,2'], ['Kamila Szatkowska','pl','62,8']]),
        team([['Szymon Mitręga i Marcin Ciszek','pl','59,6'], ['Jagoda Kossak i Paweł Wątorek','pl','59,4'], ['Nikola Fojter i Zuzanna Michalik','pl','54,7']]) ] },
    ],
  },
  {
    id: 'friends-challenge', real: true,
    name: 'Aufguss.it Friends Challenge', scope: 'miedzynarodowe', season: '2027',
    org: 'Aufguss.it',
    tagline: 'Zawody modern classic dla zaproszonych saunamistrzów, utytułowanych i debiutujących. Co roku w innym miejscu: Norwegia, Holandia, Niemcy, a w 2027 Czechy.',
    site: { href:'https://www.facebook.com/aufguss.it/', label:'Aufguss.it na Facebooku' },
    participantsNote: LIST,
    stages: [ { label:'Zawody', desc:'Trzy dni w Infinit Sen.', events:[2622], final:2622 } ],
    archive: [
      { year:2026, city:'Larvik', venue:'Farris Bad', objectId:104, src:'https://sauna-wellness-update.de/en/2026/02/23/3-aufguss-it-friends-challenge-at-satama-wendisch-rietz/', cats:[ solo([['Robert Zídek','cz'], ['Łukasz Dłużniewski','pl'], ['Hendrik Bißlich','de']]) ] },
      { year:2025, city:'Wendisch Rietz', venue:'Satama', objectId:55, src:'https://sauna-wellness-update.de/en/2026/02/23/3-aufguss-it-friends-challenge-at-satama-wendisch-rietz/', cats:[ solo([['Hendrik Bißlich','de'], ['Robert Zídek','cz'], ['Łukasz Dłużniewski','pl']]) ] },
      { year:2024, city:'Bussloo', venue:'Thermen Bussloo', objectId:76, src:'https://sauna-wellness-update.de/de_de/2025/06/01/aufguss-it-friends-challenge-2nd-edition-mitte-maerz-2024-in-den-thermen-bussloo-niederlande/', cats:[ solo([['Łukasz Dłużniewski','pl'], ['Robert Zídek','cz'], ['Andreea Brostiuc','ro']]) ] },
      { year:2023, city:'Larvik', venue:'Farris Bad', objectId:104, src:'https://sauna-wellness-update.de/en/2023/02/26/topaktuell-winners-polen-niederlande-japan/', cats:[ solo([['Łukasz Dłużniewski','pl','443']]) ] },
    ],
  },
  {
    id: 'showmesterek-ligaja', real: true,
    name: 'Showmesterek Ligája', scope: 'krajowe', season: '2027',
    org: 'Showmesterek Ligája · nowy węgierski cykl',
    tagline: 'Pierwszy sezon ligi, w której liczy się pokaz: technika, muzyka i kontakt z publicznością. Trzy rundy w trzech miastach i finał w Körmend.',
    site: { href:'https://www.facebook.com/profile.php?id=61593952567529', label:'Showmesterek Ligája na Facebooku' },
    participantsNote: LIST,
    stages: [
      { label:'Rundy', desc:'Każda ma własny temat, pierwsza to Eurowizja.', events:[2625, 2626, 2627] },
      { label:'Finał', desc:'Najlepsi z trzech rund.', events:[2628], final:2628 },
    ],
  },
];

/* etapy i edycje: termin i miejsce z wydarzenia w kalendarzu */
const EV = new Map((window.AUFGUSS_EVENTS || []).map(e => [e.id, e]));
const entry = (id, st) => { const e = EV.get(id); if(!e) return null; const v = e.venue;
  return { event:id, own:e.tournament, scope:e.scope, what:((e.title.split(': ')[1]||'').split(',')[0]).replace(/ \d{4}$/,''), venue:v.name, city:v.city, country:v.country, flag:v.flag, objectId:e.objId, date:e.start, ...(e.end!==e.start ? { dateEnd:e.end } : {}),
    ...(e.real ? { real:true, source:e.source } : {}), ...(st.final===id ? { highlight:true } : {}), ...((st.days||{})[id] ? { days:st.days[id] } : {}) }; };
T.forEach(t => {
  t.stages.forEach(st => { st.entries = st.events.map(id => entry(id, st)).filter(Boolean); });
  t.stages = t.stages.filter(st => st.entries.length);
  const all = t.stages.flatMap(st => st.entries), f = all.find(e => e.highlight) || all[all.length-1];
  if(!t.host) t.host = f ? { venue:f.venue, city:f.city, country:f.country, flag:f.flag, objectId:f.objectId } : { venue:'', city:'', country:'', flag:'' };
  (t.archive || []).forEach(ed => {
    const e = ed.event && EV.get(ed.event);
    if(e) Object.assign(ed, { venue:e.venue.name, city:e.venue.city, objectId:e.objId, date:e.start, dateEnd:e.end });
    ed.city = ed.city || ''; if(ed.solo!==false) ed.podium = ed.cats[0].podium;
  });
});
window.AUFGUSS_TOURNAMENTS = T.filter(t => t.stages.length);
})();
