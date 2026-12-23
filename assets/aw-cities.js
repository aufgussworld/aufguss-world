/* aufguss.world: nazwy miast i wyszukiwanie miejsc (window.AWCities)
   Jedna funkcja szukania dla strony głównej, mapy i „Dziś w saunie”. Ładować PO data/objects-data.js, a PRZED aw.js. Bez zależności od innych plików.

   Zasada nazw: pokazujemy nazwę polską, jeśli jest w powszechnym użyciu (Praga, Mediolan, Berno), inaczej miejscową bez zmian.
   Szukamy po wszystkich: polskiej, miejscowej, angielskiej i niemieckiej, także w odmianie, bez polskich znaków i z drobną literówką.
     AWCities.show('Praha','Czechy') → 'Praga'        AWCities.search('sauny w Krakowie', AUFGUSS_OBJECTS) → { place, inside, near, items, … }
     AWCities.inPlace(place) → 'we Wrocławiu'         AWCities.near({ lat, lng }, obiekty) → [{ o, km }]
     AWCities.filter(tekst, lista, x => opis)         to samo dopasowanie dla turniejów, osób i wydarzeń
     AWCities.suggest(tekst, obiekty)                 podpowiedzi miejsc            AWCities.combo(pole, { … })   lista podpowiedzi pod polem
     AWCities.locate() → Promise                      położenie gościa; błąd ma gotowe zdanie po polsku w error.message

   Nowe miasto: dopisz wiersz „nazwa|w czym|region|inne nazwy po przecinku|szerokość,długość” pod krajem (@) i regionem (#).
   Region w wierszu jest ważniejszy niż ten z nagłówka #. Puste „w czym” daje „w miejscowości X”. Położenie jest potrzebne tylko miastom,
   w których nie ma obiektu: dzięki niemu pokazujemy najbliższe. Położenia: © autorzy OpenStreetMap. */
(function(){
  'use strict';
  const CITY_ROWS = `
@Polska
#dolnośląskie
Wrocław|we Wrocławiu||Wroclaw, Breslau|51.11,17.03
Wałbrzych|w Wałbrzychu|||50.77,16.28
Legnica|w Legnicy|||51.21,16.16
Jelenia Góra|w Jeleniej Górze|||50.90,15.73
Lubin|w Lubinie|||51.40,16.20
Głogów|w Głogowie|||51.66,16.09
Świdnica|w Świdnicy|||50.84,16.49
Bolesławiec|w Bolesławcu|||51.26,15.56
Oleśnica|w Oleśnicy|||51.21,17.38
Oława|w Oławie|||50.94,17.30
Dzierżoniów|w Dzierżoniowie|||50.73,16.65
Zgorzelec|w Zgorzelcu|||51.16,14.99
Kłodzko|w Kłodzku|||50.44,16.66
Polkowice|w Polkowicach|||51.50,16.07
Karpacz|w Karpaczu|||50.78,15.76
Szklarska Poręba|w Szklarskiej Porębie|||50.83,15.52
Kudowa-Zdrój|w Kudowie-Zdroju||Kudowa|50.44,16.24
Polanica-Zdrój|w Polanicy-Zdroju||Polanica|50.41,16.51
Lądek-Zdrój|w Lądku-Zdroju||Lądek|50.34,16.88
Świeradów-Zdrój|w Świeradowie-Zdroju||Świeradów|50.91,15.34
Trzebnica|w Trzebnicy|||51.31,17.06
#kujawsko-pomorskie
Bydgoszcz|w Bydgoszczy|||53.12,18.00
Toruń|w Toruniu|||53.01,18.61
Włocławek|we Włocławku|||52.66,19.07
Grudziądz|w Grudziądzu|||53.49,18.76
Inowrocław|w Inowrocławiu|||52.80,18.26
Świecie|w Świeciu|||53.41,18.45
Brodnica|w Brodnicy|||53.26,19.40
Ciechocinek|w Ciechocinku|||52.88,18.79
Chełmno|w Chełmnie|||53.35,18.42
Choceń|w Choceniu
Polski Konopat|w Polskim Konopacie
#lubelskie
Lublin|w Lublinie|||51.25,22.57
Zamość|w Zamościu|||50.72,23.25
Chełm|w Chełmie|||51.13,23.47
Biała Podlaska|w Białej Podlaskiej|||52.03,23.12
Puławy|w Puławach|||51.42,21.97
Świdnik|w Świdniku|||51.22,22.70
Kraśnik|w Kraśniku|||50.92,22.23
Łuków|w Łukowie|||51.93,22.38
Kazimierz Dolny|w Kazimierzu Dolnym||Kazimierz|51.32,21.95
Nałęczów|w Nałęczowie|||51.29,22.21
Matcze
#lubuskie
Zielona Góra|w Zielonej Górze|||51.94,15.51
Gorzów Wielkopolski|w Gorzowie Wielkopolskim||Gorzów, w Gorzowie|52.73,15.24
Nowa Sól|w Nowej Soli|||51.80,15.72
Żary|w Żarach|||51.64,15.14
Żagań|w Żaganiu|||51.62,15.32
Świebodzin|w Świebodzinie|||52.25,15.53
Słubice|w Słubicach|||52.36,14.57
#łódzkie
Łódź|w Łodzi||Lodz|51.77,19.46
Piotrków Trybunalski|w Piotrkowie Trybunalskim||Piotrków, w Piotrkowie|51.41,19.70
Pabianice|w Pabianicach|||51.66,19.35
Tomaszów Mazowiecki|w Tomaszowie Mazowieckim||Tomaszów|51.53,20.01
Bełchatów|w Bełchatowie|||51.37,19.37
Zgierz|w Zgierzu|||51.86,19.41
Skierniewice|w Skierniewicach|||51.96,20.14
Radomsko|w Radomsku|||51.07,19.45
Kutno|w Kutnie|||52.23,19.36
Sieradz|w Sieradzu|||51.59,18.74
Uniejów|w Uniejowie|||51.97,18.79
Łowicz|w Łowiczu|||52.11,19.95
Zduńska Wola|w Zduńskiej Woli|||51.60,18.93
Wieluń|w Wieluniu|||51.22,18.57
Kałuże|w Kałużach
Zawady|w Zawadach
Wola Wiązowa|w Woli Wiązowej
#małopolskie
Kraków|w Krakowie||Cracow, Krakau|50.06,19.94
Tarnów|w Tarnowie|||50.01,20.99
Nowy Sącz|w Nowym Sączu|||49.63,20.69
Oświęcim|w Oświęcimiu|||50.03,19.21
Chrzanów|w Chrzanowie|||50.14,19.40
Olkusz|w Olkuszu|||50.28,19.56
Nowy Targ|w Nowym Targu|||49.48,20.03
Zakopane|w Zakopanem||Zakopanego|49.30,19.95
Bochnia|w Bochni|||49.97,20.43
Gorlice|w Gorlicach|||49.66,21.16
Krynica-Zdrój|w Krynicy-Zdroju||Krynica, w Krynicy|49.42,20.96
Wieliczka|w Wieliczce|||49.98,20.06
Wadowice|w Wadowicach|||49.88,19.49
Bukowina Tatrzańska|w Bukowinie Tatrzańskiej||Bukowina|49.34,20.11
Białka Tatrzańska|w Białce Tatrzańskiej||Białka
Chochołów|w Chochołowie
Szaflary|w Szaflarach
Kunkowa|w Kunkowej
Szczawnica|w Szczawnicy|||49.42,20.48
#mazowieckie
Warszawa|w Warszawie||Warsaw, Warschau, Wwa, W-wa|52.23,21.01
Radom|w Radomiu|||51.40,21.15
Płock|w Płocku|||52.55,19.70
Siedlce|w Siedlcach|||52.17,22.28
Pruszków|w Pruszkowie|||52.16,20.81
Legionowo|w Legionowie|||52.40,20.93
Ostrołęka|w Ostrołęce|||53.08,21.57
Piaseczno|w Piasecznie|||52.08,21.03
Otwock|w Otwocku|||52.10,21.27
Józefów|w Józefowie
Ciechanów|w Ciechanowie|||52.88,20.62
Żyrardów|w Żyrardowie|||52.05,20.45
Mińsk Mazowiecki|w Mińsku Mazowieckim|||52.18,21.56
Wołomin|w Wołominie|||52.34,21.24
Sochaczew|w Sochaczewie|||52.23,20.24
Mszczonów|w Mszczonowie|||51.97,20.51
Grodzisk Mazowiecki|w Grodzisku Mazowieckim||Grodzisk|52.10,20.63
Wyszków|w Wyszkowie|||52.59,21.46
Mława|w Mławie|||53.11,20.38
Grójec|w Grójcu|||51.87,20.87
Wręcza|we Wręczy
Pieńki|w Pieńkach
Świniów|w Świniowie
#opolskie
Opole|w Opolu|||50.67,17.92
Kędzierzyn-Koźle|w Kędzierzynie-Koźlu||Kędzierzyn, Koźle|50.34,18.21
Nysa|w Nysie|||50.47,17.33
Brzeg|w Brzegu|||50.86,17.47
Kluczbork|w Kluczborku|||50.97,18.21
Prudnik|w Prudniku|||50.32,17.58
Strzelce Opolskie|w Strzelcach Opolskich|||50.51,18.30
Kuniów|w Kuniowie
#podkarpackie
Rzeszów|w Rzeszowie|||50.04,22.00
Przemyśl|w Przemyślu|||49.78,22.77
Stalowa Wola|w Stalowej Woli|||50.56,22.06
Mielec|w Mielcu|||50.29,21.42
Tarnobrzeg|w Tarnobrzegu|||50.57,21.68
Krosno|w Krośnie|||49.69,21.77
Dębica|w Dębicy|||50.05,21.41
Jarosław|w Jarosławiu|||50.02,22.68
Sanok|w Sanoku|||49.56,22.21
Jasło|w Jaśle|||49.75,21.47
Łańcut|w Łańcucie|||50.07,22.23
Niepla|w Niepli
#podlaskie
Białystok|w Białymstoku||Białegostoku|53.13,23.16
Suwałki|w Suwałkach|||54.10,22.93
Łomża|w Łomży|||53.17,22.07
Augustów|w Augustowie|||53.84,22.98
Białowieża|w Białowieży|||52.70,23.87
#pomorskie
Gdańsk|w Gdańsku||Danzig|54.35,18.65
Gdynia|w Gdyni|||54.52,18.54
Sopot|w Sopocie|||54.45,18.57
Słupsk|w Słupsku|||54.47,17.03
Tczew|w Tczewie|||54.09,18.79
Starogard Gdański|w Starogardzie Gdańskim||Starogard|53.97,18.53
Wejherowo|w Wejherowie|||54.60,18.25
Rumia|w Rumi|||54.57,18.39
Reda|w Redzie|||54.60,18.35
Chojnice|w Chojnicach|||53.70,17.56
Malbork|w Malborku|||54.04,19.04
Kwidzyn|w Kwidzynie|||53.73,18.93
Lębork|w Lęborku|||54.54,17.75
Ustka|w Ustce|||54.58,16.86
Kościerzyna|w Kościerzynie|||54.12,17.98
Kartuzy|w Kartuzach|||54.33,18.20
Bytów|w Bytowie|||54.17,17.49
Łeba|w Łebie|||54.76,17.55
Władysławowo|we Władysławowie|||54.79,18.41
Redzikowo|w Redzikowie
Leśno|w Leśnie
Bąkowo|w Bąkowie
#śląskie
Katowice|w Katowicach||Kattowitz|50.26,19.02
Częstochowa|w Częstochowie|||50.81,19.11
Sosnowiec|w Sosnowcu|||50.28,19.13
Gliwice|w Gliwicach|||50.29,18.67
Zabrze|w Zabrzu|||50.31,18.79
Bielsko-Biała|w Bielsku-Białej||Bielsko, Bielska-Białej|49.82,19.05
Bytom|w Bytomiu|||50.35,18.92
Rybnik|w Rybniku|||50.09,18.54
Ruda Śląska|w Rudzie Śląskiej|||50.29,18.88
Tychy|w Tychach|||50.11,19.00
Dąbrowa Górnicza|w Dąbrowie Górniczej|||50.33,19.21
Chorzów|w Chorzowie|||50.30,18.95
Jaworzno|w Jaworznie|||50.20,19.27
Jastrzębie-Zdrój|w Jastrzębiu-Zdroju||Jastrzębie|49.95,18.60
Mysłowice|w Mysłowicach|||50.24,19.14
Siemianowice Śląskie|w Siemianowicach Śląskich||Siemianowice|50.30,19.03
Żory|w Żorach|||50.05,18.69
Tarnowskie Góry|w Tarnowskich Górach
Będzin|w Będzinie|||50.32,19.13
Czeladź|w Czeladzi
Orzesze|w Orzeszu
Racibórz|w Raciborzu|||50.09,18.22
Zawiercie|w Zawierciu|||50.48,19.43
Cieszyn|w Cieszynie|||49.75,18.63
Żywiec|w Żywcu|||49.69,19.20
Pszczyna|w Pszczynie|||49.98,18.95
Mikołów|w Mikołowie|||50.17,18.90
Wisła|w Wiśle|||49.65,18.86
Ustroń|w Ustroniu|||49.72,18.81
Szczyrk|w Szczyrku|||49.72,19.03
Wodzisław Śląski|w Wodzisławiu Śląskim||Wodzisław|50.00,18.46
#świętokrzyskie
Kielce|w Kielcach|||50.87,20.63
Ostrowiec Świętokrzyski|w Ostrowcu Świętokrzyskim||Ostrowiec|50.94,21.39
Starachowice|w Starachowicach|||51.05,21.08
Skarżysko-Kamienna|w Skarżysku-Kamiennej||Skarżysko|51.11,20.86
Sandomierz|w Sandomierzu|||50.68,21.75
Busko-Zdrój|w Busku-Zdroju||Busko|50.47,20.72
#warmińsko-mazurskie
Olsztyn|w Olsztynie|||53.78,20.48
Elbląg|w Elblągu|||54.16,19.41
Ełk|w Ełku|||53.83,22.36
Ostróda|w Ostródzie|||53.70,19.96
Iława|w Iławie|||53.60,19.56
Giżycko|w Giżycku|||54.04,21.77
Mikołajki|w Mikołajkach|||53.80,21.57
Mrągowo|w Mrągowie|||53.87,21.30
Kętrzyn|w Kętrzynie|||54.08,21.38
Szczytno|w Szczytnie|||53.56,20.99
Kromerowo|w Kromerowie
Liwa|w Liwie
#wielkopolskie
Poznań|w Poznaniu||Posen|52.41,16.93
Kalisz|w Kaliszu|||51.76,18.09
Konin|w Koninie|||52.23,18.25
Piła|w Pile|||53.15,16.74
Ostrów Wielkopolski|w Ostrowie Wielkopolskim||Ostrów|51.65,17.82
Gniezno|w Gnieźnie|||52.54,17.60
Leszno|w Lesznie|||51.84,16.57
Śrem|w Śremie|||52.09,17.02
Września|we Wrześni|||52.33,17.57
Swarzędz|w Swarzędzu|||52.41,17.08
Krotoszyn|w Krotoszynie|||51.70,17.44
Turek|w Turku|||52.02,18.50
Jarocin|w Jarocinie|||51.97,17.50
Kościan|w Kościanie|||52.09,16.64
Wągrowiec|w Wągrowcu|||52.81,17.20
Szamotuły|w Szamotułach|||52.61,16.58
Nowy Tomyśl|w Nowym Tomyślu|||52.32,16.13
Rawicz|w Rawiczu|||51.61,16.86
Gostyń|w Gostyniu|||51.88,17.02
Tarnowo Podgórne|w Tarnowie Podgórnym|||52.46,16.66
Kruteczek|w Kruteczku
#zachodniopomorskie
Szczecin|w Szczecinie||Stettin|53.43,14.55
Koszalin|w Koszalinie|||54.19,16.18
Stargard|w Stargardzie|||53.34,15.04
Kołobrzeg|w Kołobrzegu|||54.18,15.58
Świnoujście|w Świnoujściu|||53.91,14.25
Szczecinek|w Szczecinku|||53.71,16.69
Police|w Policach|||53.55,14.57
Wałcz|w Wałczu|||53.27,16.47
Białogard|w Białogardzie|||54.01,15.99
Międzyzdroje|w Międzyzdrojach|||53.93,14.45
Mielno|w Mielnie|||54.26,16.05
@Niemcy
#Berlin
Berlin|w Berlinie|||52.52,13.39
#Hamburg
Hamburg|w Hamburgu|||53.55,10.00
Glinde||Szlezwik-Holsztyn
#Brema
Brema|w Bremie||Bremen|53.08,8.81
#Bawaria
Monachium|w Monachium||München, Muenchen, Munich|48.14,11.57
Norymberga|w Norymberdze||Nürnberg, Nuernberg, Nuremberg|49.45,11.08
Augsburg|w Augsburgu|||48.37,10.90
Ratyzbona|w Ratyzbonie||Regensburg|49.02,12.10
Ingolstadt|w Ingolstadt|||48.76,11.43
Würzburg|w Würzburgu||Wuerzburg|49.79,9.93
Pasawa|w Pasawie||Passau|48.58,13.46
Garmisch-Partenkirchen|w Garmisch-Partenkirchen||Garmisch|47.49,11.10
Rosenheim||||47.86,12.13
Bamberg||||49.89,10.89
Bad Kissingen
Bad Rodach
Bad Staffelstein
Bad Wörishofen
Stein
Erding|w Erding|||48.31,11.91
Kochel am See|||Kochel
Kempten (Allgäu)|||Kempten|47.73,10.32
Lindau (Bodensee)|||Lindau
Schwangau
Tegernsee
#Badenia-Wirtembergia
Stuttgart|w Stuttgarcie|||48.78,9.18
Karlsruhe||||49.01,8.40
Mannheim|w Mannheim|||49.49,8.47
Fryburg Bryzgowijski|we Fryburgu Bryzgowijskim||Fryburg, Freiburg im Breisgau, Freiburg|48.00,7.85
Heidelberg|w Heidelbergu|||49.41,8.70
Ulm||||48.40,9.99
Heilbronn||||49.14,9.22
Konstancja|w Konstancji||Konstanz|47.66,9.18
Baden-Baden|w Baden-Baden|||48.76,8.24
Sinsheim|w Sinsheim
#Hesja
Frankfurt nad Menem|we Frankfurcie nad Menem||Frankfurt, Frankfurt am Main, we Frankfurcie|50.11,8.68
Wiesbaden|w Wiesbaden|||50.08,8.24
Kassel|w Kassel|||51.32,9.50
Darmstadt||||49.87,8.65
Fulda|w Fuldzie|||50.55,9.68
Künzell-Bachrain|||Künzell
#Nadrenia Północna-Westfalia
Kolonia|w Kolonii||Köln, Koeln, Cologne|50.94,6.96
Düsseldorf|w Düsseldorfie||Duesseldorf|51.23,6.78
Dortmund|w Dortmundzie|||51.51,7.46
Essen|w Essen|||51.46,7.02
Duisburg|w Duisburgu|||51.44,6.76
Bochum|w Bochum|||51.48,7.22
Wuppertal||||51.26,7.18
Bielefeld||||52.02,8.53
Bonn|w Bonn|||50.73,7.10
Münster|w Münster||Muenster|51.96,7.63
Akwizgran|w Akwizgranie||Aachen, Aix-la-Chapelle
Paderborn||||51.72,8.75
Bad Salzuflen
Bergisch Gladbach
Bocholt
Euskirchen||||50.66,6.79
#Nadrenia-Palatynat
Moguncja|w Moguncji||Mainz|50.00,8.27
Trewir|w Trewirze||Trier|49.76,6.64
Koblencja|w Koblencji||Koblenz|50.35,7.59
Bad Hönningen
#Saara
Saarbrücken|||Saarbruecken|49.23,7.00
#Dolna Saksonia
Hanower|w Hanowerze||Hannover, Hanover|52.37,9.74
Brunszwik|w Brunszwiku||Braunschweig, Brunswick|52.27,10.52
Osnabrück|||Osnabrueck|52.27,8.05
Oldenburg||||53.14,8.21
Getynga|w Getyndze||Göttingen, Goettingen|51.53,9.94
Wolfsburg||||52.42,10.79
Altenau
Seelze
#Szlezwik-Holsztyn
Kilonia|w Kilonii||Kiel|54.32,10.14
Lubeka|w Lubece||Lübeck, Luebeck|53.87,10.69
Flensburg||||54.78,9.43
#Meklemburgia-Pomorze Przednie
Rostock|w Rostocku|||54.09,12.14
Schwerin|w Schwerinie|||53.63,11.41
Stralsund||||54.31,13.08
#Saksonia
Lipsk|w Lipsku||Leipzig|51.34,12.38
Drezno|w Dreźnie||Dresden|51.05,13.74
Chemnitz|w Chemnitz|||50.83,12.92
Görlitz|w Görlitz||Goerlitz|51.16,14.99
Budziszyn|w Budziszynie||Bautzen|51.18,14.43
Eibenstock
Markranstädt
#Saksonia-Anhalt
Magdeburg|w Magdeburgu|||52.13,11.64
Halle|w Halle|||51.48,11.97
#Turyngia
Erfurt|w Erfurcie|||50.98,11.03
Jena|w Jenie|||50.93,11.59
Weimar|w Weimarze|||50.98,11.33
Bad Klosterlausnitz
#Brandenburgia
Poczdam|w Poczdamie||Potsdam|52.40,13.06
Cottbus|w Cottbus||Chociebuż|51.76,14.34
Frankfurt nad Odrą|we Frankfurcie nad Odrą||Frankfurt Oder|52.34,14.55
Bad Saarow
Bad Wilsnack
Krausnick
Lübbenau/Spreewald|||Lübbenau, Luebbenau, Spreewald|51.87,13.97
Ludwigsfelde||||52.30,13.26
Wendisch Rietz
Werder (Havel)|||Werder
@Austria
Wiedeń|w Wiedniu|Wiedeń|Wien, Vienna|48.21,16.37
Graz|w Grazu|Styria||47.07,15.44
Linz|w Linzu|Górna Austria||48.31,14.29
Salzburg|w Salzburgu|kraj Salzburg||47.80,13.05
Innsbruck|w Innsbrucku|Tyrol||47.27,11.39
Klagenfurt|w Klagenfurcie|Karyntia||46.62,14.31
Villach|w Villach|Karyntia||46.62,13.85
Bregencja|w Bregencji|Vorarlberg|Bregenz|47.50,9.75
Kitzbühel|w Kitzbühel|Tyrol|Kitzbuehel|47.45,12.39
Zell am See|w Zell am See|kraj Salzburg||47.32,12.80
Wiener Neustadt||Dolna Austria||47.81,16.24
Altenmarkt im Pongau||kraj Salzburg|Altenmarkt
Bad Blumau||Styria
Bad Erlach||Dolna Austria
Bad Gastein||kraj Salzburg
Bad Hofgastein||kraj Salzburg
Bad Kleinkirchheim||Karyntia
Bad Leonfelden||Górna Austria
Bad Loipersdorf||Styria
Bad Schallerbach||Górna Austria
Bad Tatzmannsdorf||Burgenland
Bad Waltersdorf||Styria
Bludenz||Vorarlberg
Frauenkirchen||Burgenland
Geinberg||Górna Austria
Gmünd||Dolna Austria||48.77,14.99
Ischgl|w Ischgl|Tyrol
Kaprun|w Kaprun|kraj Salzburg
Köflach||Styria
Längenfeld||Tyrol
Reutte||Tyrol
@Szwajcaria
Zurych|w Zurychu|Zurych|Zürich, Zuerich, Zurich|47.38,8.54
Berno|w Bernie|Berno|Bern, Berne|46.95,7.45
Genewa|w Genewie|Genewa|Genève, Geneva, Genf|46.20,6.15
Bazylea|w Bazylei|Bazylea|Basel, Bâle|47.56,7.59
Lozanna|w Lozannie|Vaud|Lausanne|46.52,6.63
Lucerna|w Lucernie|Lucerna|Luzern, Lucerne|47.05,8.31
St. Gallen|w St. Gallen|St. Gallen|Sankt Gallen|47.43,9.38
Winterthur||Zurych||47.50,8.72
Lugano|w Lugano|Ticino||46.00,8.95
Davos|w Davos|Gryzonia||46.80,9.84
Zermatt|w Zermatt|Valais||46.02,7.75
Interlaken|w Interlaken|Berno||46.69,7.86
Abtwil||St. Gallen
Bad Ragaz||St. Gallen
Baden|w Baden|Argowia
Pratteln||Bazylea-Okręg
Rheinfelden||Argowia
Schinznach-Bad||Argowia|Schinznach
St. Margrethen||St. Gallen|Sankt Margrethen
Wallisellen||Zurych
Weggis||Lucerna
Zurzach||Argowia|Bad Zurzach
@Czechy
Praga|w Pradze|Praga|Praha, Prague, Prag|50.09,14.42
Brno|w Brnie|kraj południowomorawski|Brünn, Berno Morawskie|49.19,16.61
Ostrawa|w Ostrawie|kraj morawsko-śląski|Ostrava|49.84,18.29
Pilzno|w Pilźnie|kraj pilzneński|Plzeň, Pilsen|49.75,13.38
Ołomuniec|w Ołomuńcu|kraj ołomuniecki|Olomouc|49.59,17.25
Liberec|w Libercu|kraj liberecki||50.77,15.06
Czeskie Budziejowice|w Czeskich Budziejowicach|kraj południowoczeski|České Budějovice, Budweis|48.98,14.47
Hradec Králové|w Hradcu Králové|kraj hradecki|Hradec|50.21,15.83
Uście nad Łabą|w Uściu nad Łabą|kraj ustecki|Ústí nad Labem|50.66,14.04
Pardubice|w Pardubicach|kraj pardubicki||50.04,15.78
Zlín|w Zlinie|kraj zliński||49.23,17.67
Karlowe Wary|w Karlowych Warach|kraj karlowarski|Karlovy Vary, Karlsbad|50.23,12.87
Mariańskie Łaźnie|w Mariańskich Łaźniach|kraj karlowarski|Mariánské Lázně, Marienbad|49.97,12.70
Czeski Cieszyn|w Czeskim Cieszynie|kraj morawsko-śląski|Český Těšín|49.75,18.63
Jihlava|w Jihlavie|kraj Wysoczyna|Igława|49.40,15.59
Kladno|w Kladnie|kraj środkowoczeski||50.15,14.10
Čestlice||kraj środkowoczeski
Dříteč||kraj pardubicki
Frymburk||kraj południowoczeski
Holice||kraj pardubicki
Pasohlávky||kraj południowomorawski
Rozdrojovice||kraj południowomorawski
Rožnov pod Radhoštěm||kraj zliński|Rožnov|49.46,18.14
Senohraby||kraj środkowoczeski
Třeboň||kraj południowoczeski|Trzeboń|49.00,14.77
Velká Morava||kraj pardubicki|Dolní Morava
Velké Karlovice||kraj zliński
@Słowacja
Bratysława|w Bratysławie|kraj bratysławski|Bratislava, Pressburg|48.14,17.11
Koszyce|w Koszycach|kraj koszycki|Košice|48.72,21.25
Żylina|w Żylinie|kraj żyliński|Žilina|49.22,18.74
Preszów|w Preszowie|kraj preszowski|Prešov|49.00,21.24
Nitra|w Nitrze|kraj nitrzański||48.31,18.09
Bańska Bystrzyca|w Bańskiej Bystrzycy|kraj bańskobystrzycki|Banská Bystrica|48.73,19.15
Trnawa|w Trnawie|kraj trnawski|Trnava|48.38,17.59
Trenczyn|w Trenczynie|kraj trenczyński|Trenčín|48.89,18.04
Poprad|w Popradzie|kraj preszowski||49.05,20.30
Liptowski Mikułasz|w Liptowskim Mikułaszu|kraj żyliński|Liptovský Mikuláš, Liptov|49.08,19.61
Beszeniowa|w Beszeniowej|kraj żyliński|Bešeňová
Podbanské||kraj preszowski|Podbańska
Rajecké Teplice||kraj żyliński|Rajeckie Teplice, Rajeckie Cieplice
Šamorín||kraj trnawski|Szamorin
Senec||kraj bratysławski||48.22,17.40
@Węgry
Budapeszt|w Budapeszcie|Budapeszt|Budapest|47.50,19.04
Debreczyn|w Debreczynie|komitat Hajdú-Bihar|Debrecen|47.53,21.63
Segedyn|w Segedynie|komitat Csongrád|Szeged|46.25,20.15
Miszkolc|w Miszkolcu|komitat Borsod-Abaúj-Zemplén|Miskolc|48.10,20.79
Pecz|w Peczu|komitat Baranya|Pécs|46.08,18.23
Győr|w Győr|komitat Győr-Moson-Sopron||47.68,17.63
Eger|w Egerze|komitat Heves||47.90,20.37
Hévíz|w Hévíz|komitat Zala||46.79,17.19
Bábolna||komitat Komárom-Esztergom
Balmazújváros||komitat Hajdú-Bihar||47.61,21.34
Bük||komitat Vas||47.38,16.75
Egerszalók||komitat Heves
Körmend||komitat Vas
Magyarhertelend||komitat Baranya
Nyíregyháza||komitat Szabolcs-Szatmár-Bereg||47.96,21.72
Pápa||komitat Veszprém||47.33,17.47
Ráckeve||komitat Pest
Sárvár||komitat Vas||47.25,16.93
Siófok|w Siófok|komitat Somogy||46.91,18.05
Szentendre|w Szentendre|komitat Pest||47.67,19.08
Tiszakécske||komitat Bács-Kiskun
Zalakaros||komitat Zala
@Włochy
Rzym|w Rzymie|Lacjum|Roma, Rome, Rom|41.89,12.48
Mediolan|w Mediolanie|Lombardia|Milano, Milan, Mailand|45.46,9.19
Turyn|w Turynie|Piemont|Torino, Turin|45.07,7.68
Neapol|w Neapolu|Kampania|Napoli, Naples|40.84,14.25
Bolonia|w Bolonii|Emilia-Romania|Bologna|44.49,11.34
Florencja|we Florencji|Toskania|Firenze, Florence, Florenz|43.77,11.26
Wenecja|w Wenecji|Wenecja Euganejska|Venezia, Venice, Venedig|45.44,12.34
Werona|w Weronie|Wenecja Euganejska|Verona|45.44,10.99
Genua|w Genui|Liguria|Genova, Genoa|44.41,8.93
Triest|w Trieście|Friuli-Wenecja Julijska|Trieste|45.65,13.78
Bolzano|w Bolzano|Trydent-Górna Adyga|Bozen|46.50,11.36
Trydent|w Trydencie|Trydent-Górna Adyga|Trento, Trient|46.07,11.13
Bergamo|w Bergamo|Lombardia||45.70,9.67
Padwa|w Padwie|Wenecja Euganejska|Padova, Padua|45.41,11.87
Rimini|w Rimini|Emilia-Romania||44.06,12.57
Andalo|w Andalo|Trydent-Górna Adyga
Bressanone|w Bressanone|Trydent-Górna Adyga|Brixen, Brixen / Bressanone|46.72,11.66
Brunico|w Brunico|Trydent-Górna Adyga|Bruneck, Bruneck - Brunico
Carezza|w Carezza|Trydent-Górna Adyga|Karersee, Karersee / Carezza
Merano|w Merano|Trydent-Górna Adyga|Meran, Meran / Merano|46.67,11.16
Ortisei|w Ortisei|Trydent-Górna Adyga|St. Ulrich in Gröden, St. Ulrich, St. Ulrich in Gröden / Ortisei
San Leonardo in Passiria||Trydent-Górna Adyga|St. Leonhard in Passeier, St. Leonhard
San Lorenzo di Sebato||Trydent-Górna Adyga|St. Lorenzen, St. Lorenzen - San Lorenzo di Sebato
Campi Bisenzio||Toskania
Fiera di Primiero||Trydent-Górna Adyga|Primiero
Livigno|w Livigno|Lombardia
Monticello Brianza||Lombardia
Pescantina||Wenecja Euganejska
@Holandia
Amsterdam|w Amsterdamie|Holandia Północna||52.37,4.89
Rotterdam|w Rotterdamie|Holandia Południowa||51.92,4.48
Haga|w Hadze|Holandia Południowa|Den Haag, The Hague|52.08,4.31
Utrecht|w Utrechcie|Utrecht||52.09,5.12
Eindhoven|w Eindhoven|Brabancja Północna||51.44,5.48
Groningen|w Groningen|Groningen||53.22,6.57
Maastricht|w Maastricht|Limburgia||50.85,5.69
Arnhem|w Arnhem|Geldria||51.98,5.91
Nijmegen|w Nijmegen|Geldria||51.85,5.86
Breda|w Bredzie|Brabancja Północna||51.59,4.78
Tilburg|w Tilburgu|Brabancja Północna||51.56,5.08
Zwolle|w Zwolle|Overijssel||52.51,6.09
Enschede|w Enschede|Overijssel||52.22,6.89
Haarlem|w Haarlemie|Holandia Północna||52.39,4.64
Lejda|w Lejdzie|Holandia Południowa|Leiden|52.16,4.49
Bad Nieuweschans||Groningen
Bleiswijk||Holandia Południowa
Bussloo||Geldria
Peize||Drenthe
Santpoort-Zuid||Holandia Północna|Santpoort
Soesterberg||Utrecht
Tienhoven||Utrecht
Valkenburg||Limburgia
Wijchen||Geldria
Zuidoostbeemster||Holandia Północna
Zuidwolde||Drenthe
@Belgia
Bruksela|w Brukseli|Bruksela|Brussel, Bruxelles, Brussels, Brüssel|50.85,4.35
Antwerpia|w Antwerpii|Antwerpia|Antwerpen, Antwerp|51.22,4.40
Gandawa|w Gandawie|Flandria Wschodnia|Gent, Ghent|51.05,3.73
Brugia|w Brugii|Flandria Zachodnia|Brugge, Bruges|51.21,3.23
Liège|w Liège|Liège|Lüttich, Luik|50.65,5.57
Leuven|w Leuven|Brabancja Flamandzka|Lowanium, Louvain|50.88,4.70
Ostenda|w Ostendzie|Flandria Zachodnia|Oostende, Ostend|51.23,2.92
Namur|w Namur|Namur||50.47,4.87
Hasselt|w Hasselt|Limburgia||50.93,5.34
Belsele||Flandria Wschodnia
Broechem||Antwerpia
Destelbergen||Flandria Wschodnia
Dilbeek||Brabancja Flamandzka
Edegem||Antwerpia
Grimbergen||Brabancja Flamandzka
Grobbendonk||Antwerpia
Kampenhout||Brabancja Flamandzka
Laakdal||Antwerpia
Londerzeel||Brabancja Flamandzka
Maasmechelen||Limburgia
Melsbroek||Brabancja Flamandzka
Ninove||Flandria Wschodnia
Rijmenam||Antwerpia
Roeselare||Flandria Zachodnia
Spa|w Spa|Liège
Tongeren||Limburgia
@Dania
Kopenhaga|w Kopenhadze||København, Copenhagen, Kopenhagen|55.69,12.57
Aarhus|w Aarhus||Århus|56.15,10.21
Odense|w Odense|||55.40,10.39
Aalborg|w Aalborgu|||57.05,9.92
Bjerringbro
Brøndby
Kastrup|w Kastrup|||55.64,12.64
Kolding|w Kolding|||55.49,9.48
Rødby
Skodsborg
Søndervig
Them
@Szwecja
Sztokholm|w Sztokholmie||Stockholm|59.33,18.07
Göteborg|w Göteborgu||Goeteborg, Gothenburg|57.71,11.97
Malmö|w Malmö||Malmoe|55.61,13.00
Uppsala|w Uppsali|||59.86,17.64
Örebro||||59.27,15.21
Linköping||||58.41,15.63
Helsingborg|w Helsingborgu|||56.04,12.70
Karlstad|w Karlstad|||59.38,13.50
Saltsjö-Boo
@Norwegia
Oslo|w Oslo|||59.91,10.74
Bergen|w Bergen|||60.39,5.33
Trondheim|w Trondheim|||63.43,10.39
Stavanger|w Stavanger|||58.97,5.73
Tromsø|w Tromsø|||69.65,18.96
Kristiansand||||58.15,8.00
Kolbotn (Sofiemyr)|||Kolbotn, Sofiemyr
Larvik
@Finlandia
Helsinki|w Helsinkach||Helsingfors|60.17,24.94
Tampere|w Tampere|||61.50,23.76
Turku|w Turku|||60.45,22.27
Oulu||||65.01,25.47
Lahti|w Lahti|||60.98,25.66
Rovaniemi|w Rovaniemi|||66.50,25.73
Ikaalinen||||61.77,23.07
@Estonia
Tallinn|w Tallinnie||Tallin, Reval|59.44,24.76
Tartu|w Tartu||Dorpat|58.38,26.73
Parnawa|w Parnawie||Pärnu|58.39,24.50
Haanja
Laulasmaa
Narva-Jõesuu|||Narwa, Narva|59.38,28.19
Uue-Saaluse
Viimsi
@Łotwa
Ryga|w Rydze||Rīga|56.95,24.11
Jurmała|w Jurmale||Jūrmala|56.97,23.79
Lipawa|w Lipawie||Liepāja|56.51,21.01
Dyneburg|w Dyneburgu||Daugavpils|55.87,26.52
Baldone
Bārbele
Krimulda
Sēja
Sieksāte
Vecumnieki
@Litwa
Wilno|w Wilnie||Vilnius|54.69,25.28
Kowno|w Kownie||Kaunas|54.90,23.91
Kłajpeda|w Kłajpedzie||Klaipėda|55.71,21.14
Druskieniki|w Druskienikach||Druskininkai|54.02,23.98
Połąga|w Połądze||Palanga|55.92,21.07
Szawle|w Szawlach||Šiauliai|55.93,23.32
Troki|w Trokach||Trakai|54.64,24.93
Melkys
Pajiesys
Rumšiškės|||Rumszyszki
Žibininkai
@Słowenia
Lublana|w Lublanie||Ljubljana, Laibach|46.05,14.51
Maribor|w Mariborze|||46.56,15.65
Bled|w Bledzie|||46.37,14.11
Celje|w Celje|||46.23,15.26
Čatež ob Savi|||Čatež
Dolenjske Toplice
Podčetrtek
Ptuj|w Ptuju
Šmarješke Toplice
@Rumunia
Bukareszt|w Bukareszcie||București, Bucharest|44.44,26.10
Cluj-Napoca|||Cluj, Kluż, Kluż-Napoka, Klausenburg|46.77,23.59
Timișoara|w Timișoarze||Timiszoara, Temeswar|45.75,21.23
Braszów|w Braszowie||Brașov|45.65,25.61
Sybin|w Sybinie||Sibiu|45.80,24.15
Konstanca|w Konstancy||Constanța|44.18,28.65
Oradea|w Oradei|||47.05,21.93
Băile Olănești
Săftica
@Wielka Brytania
#Anglia
Londyn|w Londynie||London, Londen, Londres, Royal Docks|51.51,-0.13
Birmingham|w Birmingham|||52.48,-1.90
Manchester|w Manchesterze|||53.48,-2.24
Liverpool|w Liverpoolu|||53.41,-2.98
Leeds|w Leeds|||53.80,-1.55
Sheffield|w Sheffield|||53.38,-1.47
Bristol|w Bristolu|||51.45,-2.59
Newcastle|w Newcastle||Newcastle upon Tyne|54.98,-1.61
Nottingham|w Nottingham|||52.95,-1.16
Brighton|w Brighton|||50.82,-0.14
Harrogate|w Harrogate|||53.99,-1.54
#Szkocja
Edynburg|w Edynburgu||Edinburgh, Edinburg, Granton, Portobello, Dalkeith|55.95,-3.19
Glasgow|w Glasgow|||55.86,-4.25
Aberdeen|w Aberdeen|||57.15,-2.09
#Walia
Cardiff|w Cardiff|||51.48,-3.18
#Irlandia Północna
Belfast|w Belfaście|||54.60,-5.93
Ballymena|w Ballymenie|||54.86,-6.28
`;
  // kraj|region|inne nazwy|w czym (bez tego: „w regionie …”, a w Polsce „w woj. …”)
  const REGION_ROWS = `
Polska|dolnośląskie|Dolny Śląsk, Dolnym Śląsku, Dolnego Śląska
Polska|kujawsko-pomorskie|Kujawy, Kujawach
Polska|lubelskie|Lubelszczyzna
Polska|lubuskie|Ziemia Lubuska, Ziemi Lubuskiej
Polska|łódzkie|
Polska|małopolskie|Małopolska, Małopolsce, Małopolski
Polska|mazowieckie|Mazowsze
Polska|opolskie|Opolszczyzna, Opolszczyźnie
Polska|podkarpackie|Podkarpacie
Polska|podlaskie|Podlasie
Polska|pomorskie|Pomorze, Pomorze Gdańskie
Polska|śląskie|Śląsk, Górny Śląsk, Górnym Śląsku
Polska|świętokrzyskie|Góry Świętokrzyskie
Polska|warmińsko-mazurskie|Mazury, Warmia, Warmia i Mazury
Polska|wielkopolskie|Wielkopolska, Wielkopolsce, Wielkopolski
Polska|zachodniopomorskie|Pomorze Zachodnie, Pomorzu Zachodnim
Niemcy|Badenia-Wirtembergia|Baden-Württemberg, Badenia
Niemcy|Bawaria|Bayern, Bavaria
Niemcy|Berlin|
Niemcy|Brandenburgia|Brandenburg
Niemcy|Brema|Bremen
Niemcy|Dolna Saksonia|Niedersachsen, Lower Saxony
Niemcy|Hamburg|
Niemcy|Hesja|Hessen, Hesse
Niemcy|Meklemburgia-Pomorze Przednie|Mecklenburg-Vorpommern, Meklemburgia, Mecklenburg
Niemcy|Nadrenia-Palatynat|Rheinland-Pfalz, Palatynat
Niemcy|Nadrenia Północna-Westfalia|Nordrhein-Westfalen, NRW, Westfalia, Nadrenia
Niemcy|Saara|Saarland
Niemcy|Saksonia|Sachsen, Saxony
Niemcy|Saksonia-Anhalt|Sachsen-Anhalt
Niemcy|Szlezwik-Holsztyn|Schleswig-Holstein
Niemcy|Turyngia|Thüringen, Thuringia
Austria|Burgenland|
Austria|Dolna Austria|Niederösterreich
Austria|Górna Austria|Oberösterreich
Austria|Karyntia|Kärnten, Carinthia
Austria|kraj Salzburg|Salzburger Land
Austria|Styria|Steiermark
Austria|Tyrol|Tirol
Austria|Vorarlberg|
Szwajcaria|Argowia|Aargau
Szwajcaria|Gryzonia|Graubünden
Szwajcaria|Ticino|Tessin
Szwajcaria|Valais|Wallis
Włochy|Lombardia|Lombardy
Włochy|Toskania|Toscana, Tuscany
Włochy|Trydent-Górna Adyga|Trentino-Alto Adige, Trentino
Włochy|Wenecja Euganejska|Veneto
Czechy|kraj południowomorawski|Morawy, Morawach
Czechy|kraj środkowoczeski|Czechy Środkowe
Czechy|kraj południowoczeski|Czechy Południowe
Holandia|Limburgia|Limburg
Holandia|Geldria|Gelderland
Belgia|Brabancja Flamandzka|Vlaams-Brabant
Wielka Brytania|Anglia|England, Engeland|w Anglii
Wielka Brytania|Szkocja|Scotland, Schottland, Schotland|w Szkocji
Wielka Brytania|Walia|Wales|w Walii
Wielka Brytania|Irlandia Północna|Northern Ireland, Nordirland, Noord-Ierland, Ulster|w Irlandii Północnej
`;
  // okolica bez granic administracyjnych: nazwa|w czym|kraj|środek|promień w km|inne nazwy
  const AREA_ROWS = `
Trójmiasto|w Trójmieście|Polska|54.44,18.56|30|Tricity
Tatry|w Tatrach|Polska|49.30,19.98|40|Podhale
Karkonosze|w Karkonoszach|Polska|50.80,15.70|35|
Bieszczady|w Bieszczadach|Polska|49.25,22.40|45|
Kaszuby|na Kaszubach|Polska|54.30,18.00|40|
Beskidy|w Beskidach|Polska|49.65,19.10|45|Beskid Śląski, Beskid Żywiecki
Balaton|nad Balatonem|Węgry|46.83,17.73|60|
Południowy Tyrol|w Południowym Tyrolu|Włochy|46.65,11.45|65|Südtirol, South Tyrol, Alto Adige, Tyrol Południowy, Dolomity
Jezioro Bodeńskie|nad Jeziorem Bodeńskim|Niemcy|47.60,9.45|45|Bodensee
Harz|w Harzu|Niemcy|51.78,10.60|45|
Schwarzwald|w Schwarzwaldzie|Niemcy|48.20,8.20|70|Czarny Las
`;
  // kraj|w czym|inne nazwy
  const COUNTRY_ROWS = `
Polska|w Polsce|Poland, Polen, Polski
Niemcy|w Niemczech|Germany, Deutschland, Duitsland, Niemiec
Austria|w Austrii|Österreich, Oostenrijk
Szwajcaria|w Szwajcarii|Switzerland, Schweiz, Suisse, Zwitserland
Czechy|w Czechach|Czechia, Czech Republic, Česko, Tschechien, Republika Czeska, Tsjechië
Słowacja|na Słowacji|Slovakia, Slovensko, Slowakei
Węgry|na Węgrzech|Hungary, Magyarország, Ungarn, Hongarije
Włochy|we Włoszech|Italy, Italia, Italien, Italië
Holandia|w Holandii|Netherlands, Niderlandy, Nederland, Niederlande, Holland
Belgia|w Belgii|Belgium, België, Belgien, Belgique
Dania|w Danii|Denmark, Danmark, Dänemark
Szwecja|w Szwecji|Sweden, Sverige, Schweden
Norwegia|w Norwegii|Norway, Norge, Norwegen
Finlandia|w Finlandii|Finland, Suomi, Finnland
Estonia|w Estonii|Eesti, Estland
Łotwa|na Łotwie|Latvia, Latvija, Lettland
Litwa|na Litwie|Lithuania, Lietuva, Litauen
Słowenia|w Słowenii|Slovenia, Slovenija, Slowenien
Rumunia|w Rumunii|Romania, România, Rumänien
Wielka Brytania|w Wielkiej Brytanii|UK, United Kingdom, Great Britain, Britain, GB, Zjednoczone Królestwo, Brytania, Großbritannien, Vereinigtes Königreich, Groot-Brittannië, Verenigd Koninkrijk
`;

  /* ── normalizacja: bez wielkości liter, polskich i obcych znaków diakrytycznych i znaków przestankowych ── */
  const norm = s => String(s==null ? '' : s).toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[øœ]/g,'o').replace(/æ/g,'ae').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const words = s => { const n = norm(s); return n ? n.split(' ') : []; };

  /* ── miejsca z danych ── */
  const list = s => (s||'').split(',').map(x=>x.trim()).filter(Boolean);
  const point = s => { const m = /^(-?[\d.]+),(-?[\d.]+)$/.exec((s||'').trim()); return m ? { lat:+m[1], lng:+m[2] } : null; };
  const CITIES = [], REGIONS = [], AREAS = [], COUNTRIES = [];
  { let country = '', region = '';
    CITY_ROWS.trim().split('\n').forEach(l=>{
      if(l[0]==='@'){ country = l.slice(1).trim(); region = ''; return; }
      if(l[0]==='#'){ region = l.slice(1).trim(); return; }
      const [name, loc, reg, also, at] = l.split('|');
      CITIES.push({ type:'city', name, loc:loc||'', country, region:reg||region, also:list(also), at:point(at) });
    }); }
  REGION_ROWS.trim().split('\n').forEach(l=>{ const [country, name, also, loc] = l.split('|'); REGIONS.push({ type:'region', name, loc:loc||'', country, also:list(also) }); });
  AREA_ROWS.trim().split('\n').forEach(l=>{ const [name, loc, country, at, km, also] = l.split('|'); AREAS.push({ type:'area', name, loc, country, at:point(at), km:+km, also:list(also) }); });
  COUNTRY_ROWS.trim().split('\n').forEach(l=>{ const [name, loc, also] = l.split('|'); COUNTRIES.push({ type:'country', name, loc, country:name, also:list(also) }); });
  const PLACES = [...CITIES, ...AREAS, ...REGIONS, ...COUNTRIES];   // kolejność rozstrzyga remisy: „Berlin” to najpierw miasto, potem land

  /* ── klucze do szukania ──
     PREP i GENERIC wypadają z zapytania („sauny w Krakowie” → „krakowie”). SOFT wypada dopiero wtedy, gdy z nim nic nie ma („termy Gdańsk”). */
  const PREP = new Set('w we na do z ze k kolo obok blisko niedaleko przy okolice okolicy okolicach okolica rejon rejonie miasto miescie gdzie in near bei im around the der die das nabij van'.split(' '));
  const GENERIC = new Set('sauna sauny saune sauno saun saunie saunach saunami saunas saunen sauna s basen baseny basenu basenow basenie basenach obiekt obiekty obiektow obiekcie aufguss aufgussy aufgussow ceremonia ceremonie ceremonii seans seanse seansow seansy dzis dzisiaj jutro teraz'.split(' '));
  const SOFT = new Set('termy term termach terma therme thermen thermal spa wellness aquapark aquaparki aquaparku aqua park parki parku wodny wodne wodnego hotel hotele hotelu resort saunarium saunaria saunowa saunowe saunowy strefa zona relax relaks jacuzzi laznia laznie lazni bania banie balia plywalnia plywalnie centrum'.split(' '));
  const strip = t => t.filter(w=>!PREP.has(w) && !GENERIC.has(w));
  const ENDS = new Set(['','a','e','y','i','u','o','ie','iu','ia','ii','ej','ach','iach','ech','om','em','iem','im','ym','ego','iego','emu','ow','owi','ami','ze']);
  const root = w => w.length > 4 ? w.replace(/[aeiouy]+$/, '') : w.replace(/[aeiouy]$/, '');
  const inflected = (w, base) => { if(w===base) return true; const r = root(base); return r.length>=3 && w.startsWith(r) && ENDS.has(w.slice(r.length)); };
  const EXACT = new Map(), FORMS = [];
  PLACES.forEach(p=>{
    const seen = new Set();
    [p.name, ...p.also, p.loc].forEach((n, i)=>{
      const all = words(n), t = i && /^(w|we|na|nad) /.test(n||'') ? all.slice(1) : all; if(!t.length) return;
      const k = t.join(' '); if(seen.has(k)) return; seen.add(k);
      const rank = i===0 ? 0 : 1; const L = EXACT.get(k) || []; L.push({ p, rank }); EXACT.set(k, L); FORMS.push({ p, t, k });
      const short = strip(t).join(' '); if(short && short!==k && !EXACT.has(short)) EXACT.set(short, [{ p, rank:2 }]);   // „frankfurt nad menem” bez przyimków
    });
  });
  EXACT.forEach(L=>L.sort((a,b)=>a.rank-b.rank));
  const WHOLE = new Set(['spa','stein','them','police','baden']);   // nazwy, które częściej są zwykłym słowem: tylko jako całe zapytanie

  // odległość edycyjna z zamianą sąsiednich liter, przerwana powyżej progu
  function typos(a, b, max){
    if(Math.abs(a.length-b.length) > max) return max+1;
    let p2 = null, p1 = Array.from({ length:b.length+1 }, (_, i)=>i);
    for(let i=1; i<=a.length; i++){
      const row = [i]; let best = i;
      for(let j=1; j<=b.length; j++){
        const c = a[i-1]===b[j-1] ? 0 : 1; let v = Math.min(p1[j]+1, row[j-1]+1, p1[j-1]+c);
        if(p2 && i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) v = Math.min(v, p2[j-2]+1);
        row.push(v); if(v<best) best = v;
      }
      if(best > max) return max+1; p2 = p1; p1 = row;
    }
    return p1[b.length];
  }
  const slack = w => w.length>=8 ? 2 : w.length>=4 ? 1 : 0;

  // miejsce w słowach zapytania: { place, from, len, how:'exact'|'form'|'fuzzy' }; najdłuższe trafienie wygrywa
  function placeIn(t, fuzzy){
    const N = Math.min(t.length, 6), fits = (len, k) => !WHOLE.has(k) || len===t.length;
    for(let len=N; len>=1; len--) for(let i=0; i+len<=t.length; i++){ const k = t.slice(i, i+len).join(' '), L = EXACT.get(k); if(L && fits(len, k)) return { place:L[0].p, from:i, len, how:'exact' }; }
    for(let len=N; len>=1; len--) for(let i=0; i+len<=t.length; i++){ const w = t.slice(i, i+len); if(w[0].length<4) continue;
      const f = FORMS.find(f=>f.t.length===len && !WHOLE.has(f.k) && f.t.every((x, j)=>inflected(w[j], x))); if(f) return { place:f.p, from:i, len, how:'form' }; }
    if(!fuzzy) return null;
    let best = null;
    for(let len=N; len>=1; len--) for(let i=0; i+len<=t.length; i++){ const k = t.slice(i, i+len).join(' '), max = slack(k); if(!max) continue;
      FORMS.forEach(f=>{ if(f.t.length!==len || f.k[0]!==k[0] || WHOLE.has(f.k)) return; const d = typos(k, f.k, max); if(d<=max && (!best || d<best.d || (d===best.d && len>best.len))) best = { place:f.p, from:i, len, how:'fuzzy', d }; }); }
    return best;
  }

  /* ── nazwa miasta do pokazania ── */
  function lookup(city, country){                                  // wiersz miasta po dowolnej z nazw, także „Karersee / Carezza”
    const L = (EXACT.get(words(city).join(' ')) || []).filter(x=>x.p.type==='city'); if(!L.length) return null;
    return (L.find(x=>x.p.country===country) || (country ? null : L[0]) || {}).p || null;
  }
  const show = (city, country) => { const p = city ? lookup(city, country) : null; return p ? p.name : city || ''; };
  const inPlace = p => !p ? '' : p.loc ? p.loc : p.type==='region' ? (p.country==='Polska' ? `w woj. ${p.name.replace(/ie$/, 'im')}` : `w regionie ${p.name}`) : `w miejscowości ${p.name}`;
  const title = p => !p ? '' : p.type==='region' && p.country==='Polska' ? `Woj. ${p.name}` : p.name.charAt(0).toUpperCase()+p.name.slice(1);
  const flagWord = p => p.type==='city' || p.type==='area' ? [p.region && p.country==='Polska' ? `woj. ${p.region}` : '', p.country].filter(Boolean).join(', ') : p.type==='region' ? p.country : '';

  /* ── obiekty: miejscowość, region i słowa do szukania (liczone raz na obiekt) ── */
  const INFO = new WeakMap(), nice = n => (n && n.length>6 && n===n.toUpperCase() && /[A-Z]/.test(n)) ? n.toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (m,a,b)=>a+b.toUpperCase()) : (n||'');
  const countryRow = n => COUNTRIES.find(c=>c.name===n) || null, regionRow = (n, c) => REGIONS.find(r=>r.name===n && r.country===c) || null;
  function info(o){
    const key = `${o.name}|${o.city}|${o.country}`, had = INFO.get(o); if(had && had.key===key) return had;
    const row = lookup(o.city, o.country), reg = row && row.region ? regionRow(row.region, o.country) || { name:row.region, also:[] } : null, c = countryRow(o.country);
    const x = { key, row, city:row ? row.name : o.city||'', region:reg ? reg.name : '', name:words(o.name),
      place:[o.city, ...(row ? [row.name, ...row.also] : []), ...(reg ? [reg.name, ...reg.also] : []), o.country, ...(c ? c.also : [])].flatMap(words) };
    INFO.set(o, x); return x;
  }
  const hit = (tok, W) => W.some(w=>w.startsWith(tok) || (tok.length>=4 && w.includes(tok)) || (tok.length>=5 && inflected(tok, w)));   // początek słowa, a dłuższy fragment także w środku („therme” w „Kristalltherme”)

  /* ── odległości ── */
  function dist(a, b){                                             // km w linii prostej
    const r = Math.PI/180, x = Math.sin((b.lat-a.lat)*r/2), y = Math.sin((b.lng-a.lng)*r/2);
    return 12742 * Math.asin(Math.sqrt(x*x + Math.cos(a.lat*r)*Math.cos(b.lat*r)*y*y));
  }
  const km = d => d<1 ? 'mniej niż 1 km' : d<10 ? `${String(Math.round(d*2)/2).replace('.', ',')} km` : `${Math.round(d)} km`;
  const located = o => isFinite(o.lat) && isFinite(o.lng) && (o.lat || o.lng);
  // środek miejsca: z danych, a gdy ich nie ma, średnia położeń obiektów (miasto) albo miast regionu
  function center(p, objects){
    if(!p) return null; if(p.at) return p.at;
    const mean = L => L.length ? { lat:L.reduce((s,x)=>s+x.lat, 0)/L.length, lng:L.reduce((s,x)=>s+x.lng, 0)/L.length } : null;
    const own = (objects||[]).filter(o=>located(o) && within(o, p)); if(own.length) return mean(own);
    return mean(CITIES.filter(c=>c.at && c.country===p.country && (p.type!=='region' || c.region===p.name)).map(c=>c.at));
  }
  // najbliższe obiekty: [{ o, km }]. Wszystkie do `radius` km (najwyżej `limit`), a gdy jest ich mniej niż `min`, dokładamy dalsze
  function near(at, objects, opts={}){
    const { radius=80, limit=8, min=3, far=400, skip } = opts; if(!at) return [];
    const L = objects.filter(o=>located(o) && !(skip && skip.has(o))).map(o=>({ o, km:dist(at, o) })).sort((a,b)=>a.km-b.km);
    const close = L.filter(x=>x.km<=radius); return (close.length>=min ? close : L.filter(x=>x.km<=far).slice(0, min)).slice(0, limit);
  }
  function within(o, p){
    if(p.type==='area') return located(o) && dist(p.at, o)<=p.km;
    if(o.country!==p.country) return false; if(p.type==='country') return true;
    const x = info(o); return p.type==='region' ? x.region===p.name : x.row ? x.row===p : norm(o.city)===norm(p.name);
  }

  /* ══ SZUKANIE: jedna funkcja dla strony głównej, mapy i „Dziś w saunie” ══
     search(tekst, obiekty, { few:5, near:{…} }) →
       items   obiekty w kolejności pokazywania (w miejscu, potem pasujące nazwą, potem najbliższe)
       inside  obiekty w rozpoznanym miejscu      named  obiekty pasujące nazwą       near  [{ o, km }] najbliższe miastu, gdy w nim jest mniej niż `few`
       place   rozpoznane miejsce albo null       guess  poprawione zapytanie („Wrocław” dla „Wroclwa”)       lost  słowo, którego nigdzie nie ma
       all     true, gdy zapytanie nie zawęża niczego (samo „sauna”)       center  środek miejsca
       wide    true, gdy wolno dokładać najbliższe (zapytanie to samo miejsce) */
  function search(text, objects, opts={}){
    const few = opts.few==null ? 5 : opts.few, raw = words(text), t = strip(raw), full = raw.join(' ');
    const R = { text:String(text||'').trim(), place:null, inside:[], named:[], near:[], items:[], guess:'', lost:'', all:false, wide:false, center:null };
    if(!t.length){ R.all = true; R.items = objects.slice(); return R; }
    const byWords = (T, where) => objects.filter(o=>{ const x = info(o); return T.every(w=>hit(w, x.name) || (where!=='name' && hit(w, x.place))); });
    const best = L => { const s = o => { const n = info(o).name.join(' '); return n===full ? 0 : n.startsWith(full) ? 1 : ` ${n} `.includes(` ${full} `) ? 2 : t.every(w=>hit(w, info(o).name)) ? 3 : 4; }; return L.map((o, i)=>({ o, i, s:s(o) })).sort((a,b)=>a.s-b.s || a.i-b.i).map(x=>x.o); };
    let P = placeIn(t, false);
    if(!P){
      let L = byWords(t); if(!L.length && t.some(w=>SOFT.has(w))){ const T = t.filter(w=>!SOFT.has(w)); if(T.length) L = byWords(T); }
      if(L.length){ R.named = R.items = best(L); return R; }
      if(t.every(w=>SOFT.has(w))){ R.all = true; R.items = objects.slice(); return R; }
      P = placeIn(t, true) || startsPlace(t);
      const T = fixWords(t, objects); if(T){ const L2 = byWords(T.t); if(L2.length && (!P || T.d < P.d || (P.how==='fuzzy' && P.len < t.length))){ R.named = R.items = best(L2); R.guess = T.label; return R; } }
      if(!P) return R;
      if(P.how==='fuzzy') R.guess = P.place.name;
    }
    const p = R.place = P.place, rest = t.filter((_, i)=>i<P.from || i>=P.from+P.len);
    R.inside = objects.filter(o=>within(o, p));
    let hard = rest.filter(w=>!SOFT.has(w)); const at = R.center = center(p, objects);
    if(rest.length){
      const L = R.inside.filter(o=>rest.every(w=>hit(w, info(o).name))), H = hard.length ? R.inside.filter(o=>hard.every(w=>hit(w, info(o).name))) : [];
      if(L.length || H.length){ R.inside = best(L.length ? L : H); R.items = R.inside.slice(); return R; }
      const both = hard.length ? byWords(t, 'name') : []; if(both.length){ R.place = null; R.guess = ''; R.inside = []; R.named = R.items = best(both); return R; }   // „Vabali Hamburg”: tak nazywa się obiekt spod Hamburga
      if(hard.length){                                             // „vabali Kolonia”: nazwa jest gdzie indziej, więc od najbliższego
        const N = byWords(hard, 'name'); R.lost = hard.join(' ');
        if(N.length){ R.inside = []; R.near = at ? N.filter(located).map(o=>({ o, km:dist(at, o) })).sort((a,b)=>a.km-b.km).slice(0, 12) : N.map(o=>({ o, km:null })); R.items = R.near.map(x=>x.o); return R; }
      }
    }
    const skip = new Set(R.inside);
    if(P.how!=='fuzzy' && !rest.length) R.named = best(objects.filter(o=>!skip.has(o) && t.every(w=>hit(w, info(o).name) && info(o).name.some(n=>n.startsWith(w.slice(0, 4))))));
    R.named.forEach(o=>skip.add(o));
    R.wide = true;
    if((p.type==='city' && R.inside.length < few) || !R.inside.length) R.near = near(at, objects, { ...(opts.near||{}), skip });
    R.items = [...R.inside, ...R.named, ...R.near.map(x=>x.o)]; return R;
  }
  function startsPlace(t){                                         // „Gdań”: jedyne miasto, które tak się zaczyna, albo pierwsze ważne
    const k = t.join(' '); if(k.length<3) return null;
    const f = FORMS.find(f=>f.k.startsWith(k) && f.p.type==='city' && f.p.at); return f ? { place:f.p, from:0, len:t.length, how:'start', d:0 } : null;
  }
  function fixWords(t, objects){                                   // literówka w nazwie obiektu: najbliższe słowo z nazw
    let d = 0; const V = new Set(objects.flatMap(o=>info(o).name)), out = [];
    for(const w of t){ if(objects.some(o=>hit(w, info(o).name) || hit(w, info(o).place))){ out.push(w); continue; }
      const max = slack(w); let b = null; if(max) V.forEach(v=>{ if(v[0]!==w[0] || v.length<4) return; const e = typos(w, v, max); if(e<=max && (!b || e<b.e)) b = { v, e }; });
      if(!b){ if(SOFT.has(w)) continue; return null; } out.push(b.v); d += b.e; }
    return d && out.length ? { t:out, d, label:out.map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ') } : null;
  }
  /* to samo dopasowanie dla innych rzeczy (turnieje, osoby, wydarzenia): filter(tekst, lista, x => tekst wpisu) */
  function filter(text, items, hay, fuzzy){
    const t = strip(words(text)); if(!t.length) return [];
    const P = placeIn(t, false), names = P ? [P.place.name, ...P.place.also].map(n=>words(n).join(' ')) : [];
    const rest = P ? t.filter((_, i)=>i<P.from || i>=P.from+P.len) : t, W = new Map(items.map(x=>[x, words(hay(x))]));
    const plain = items.filter(x=>t.every(w=>hit(w, W.get(x))));
    const placed = P ? items.filter(x=>{ const l = W.get(x), h = ` ${l.join(' ')} `; return names.some(n=>h.includes(` ${n} `)) && rest.every(w=>hit(w, l)); }) : [];
    const L = items.filter(x=>plain.includes(x) || placed.includes(x)); if(L.length || !fuzzy) return L;
    return items.filter(x=>t.every(w=>{ const max = slack(w); return hit(w, W.get(x)) || (max && W.get(x).some(v=>v.length>=4 && v[0]===w[0] && typos(w, v, max)<=max)); }));
  }
  /* podpowiedzi miejsc przy pisaniu: najpierw miasta znane z położenia (większe), wśród nich te z obiektami, potem polskie */
  function suggest(text, objects, limit=5){
    const t = strip(words(text)), k = t.join(' '); if(k.length<2) return [];
    const have = new Map(); (objects||[]).forEach(o=>{ const r = info(o).row; if(r) have.set(r, (have.get(r)||0)+1); });
    const seen = new Map(), add = (p, s) => { if(!seen.has(p) || seen.get(p)>s) seen.set(p, s); };
    FORMS.forEach(f=>{ if(f.k===k) add(f.p, 0); else if(f.k.startsWith(k)) add(f.p, f.p.name===f.k || norm(f.p.name)===f.k ? 1 : 1.5); });
    const P = placeIn(t, true); if(P) add(P.place, P.how==='fuzzy' ? 3 : 0);
    return [...seen].map(([p, s])=>({ p, s, n:p.type==='city' ? have.get(p)||0 : 0 }))
      .sort((a,b)=>Math.floor(a.s)-Math.floor(b.s) || !a.p.at-!b.p.at || (b.n>0)-(a.n>0) || (b.p.country==='Polska')-(a.p.country==='Polska') || a.s-b.s || b.n-a.n).slice(0, limit)
      .map(({ p, n })=>({ place:p, name:title(p), sub:flagWord(p), country:p.country, count:p.type==='city' ? n : (objects||[]).filter(o=>within(o, p)).length }));
  }

  /* ── położenie gościa: przeglądarka pyta o zgodę dopiero po kliknięciu, nic nie zapisujemy ── */
  const GEO = { off:'Ta przeglądarka nie podaje położenia. Wpisz miasto.', denied:'Przeglądarka nie ma zgody na położenie. Włącz ją w ustawieniach strony (ikona obok adresu) albo wpisz miasto.', none:'Nie udało się ustalić, gdzie jesteś. Wpisz miasto.', slow:'Ustalanie położenia trwa zbyt długo. Spróbuj jeszcze raz albo wpisz miasto.' };
  function locate(){
    return new Promise((ok, no)=>{
      if(!navigator.geolocation || window.isSecureContext===false) return no(new Error(GEO.off));
      let done = false; const end = (f, x) => { if(!done){ done = true; clearTimeout(tm); f(x); } }, tm = setTimeout(()=>end(no, new Error(GEO.slow)), 30000);   // okienko ze zgodą nie ma własnego limitu
      navigator.geolocation.getCurrentPosition(p=>end(ok, { lat:p.coords.latitude, lng:p.coords.longitude, accuracy:p.coords.accuracy }),
        e=>end(no, new Error(e.code===1 ? GEO.denied : e.code===3 ? GEO.slow : GEO.none)), { enableHighAccuracy:false, timeout:15000, maximumAge:300000 });
    });
  }

  /* ── lista podpowiedzi pod polem „Miasto” ──
     combo(input, { objects:() => [], onPick:item => {}, when:() => true }): pole stoi w elemencie .aw-ts, lista ma wygląd .aw-ts__res z aw.css.
     Strzałki i Enter wybierają, Escape zamyka listę; item to wynik suggest(). Enter bez wybranej pozycji zostawiamy stronie. */
  const escHtml = s => String(s==null ? '' : s).replace(/[&<>"']/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const many = (n, a, b, c) => n===1 ? a : n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14) ? b : c;
  let combos = 0;
  function combo(input, opts){
    const id = 'awc'+(++combos), box = document.createElement('div'); let items = [], at = -1;
    box.className = 'aw-ts__res aw-ts__res--place'; box.id = id; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Podpowiedzi miejsc'); input.after(box);
    Object.entries({ role:'combobox', 'aria-autocomplete':'list', 'aria-expanded':'false', 'aria-controls':id, autocomplete:'off', autocapitalize:'words', spellcheck:'false' }).forEach(([k,v])=>input.setAttribute(k, v));
    const close = () => { box.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); at = -1; };
    const mark = n => { const L = [...box.children]; if(!L.length) return; at = (n+L.length)%L.length; L.forEach((x,i)=>{ x.classList.toggle('is-active', i===at); x.setAttribute('aria-selected', String(i===at)); }); input.setAttribute('aria-activedescendant', L[at].id); L[at].scrollIntoView({ block:'nearest' }); };
    const pick = i => { const x = items[i]; if(!x) return; close(); input.value = x.name; opts.onPick(x); };
    const open = () => {
      if(opts.when && !opts.when()) return close();
      items = suggest(input.value, opts.objects ? opts.objects() : [], opts.limit||5); at = -1; if(!items.length) return close();
      box.innerHTML = items.map((x,i)=>`<div class="aw-ts__item" role="option" aria-selected="false" id="${id}-${i}" data-i="${i}"><span>${escHtml(x.name)}<span class="tp">${escHtml(x.sub)}</span></span><span class="tp">${x.count ? `${x.count} ${many(x.count, 'obiekt', 'obiekty', 'obiektów')}` : 'najbliższe'}</span></div>`).join('');
      box.classList.add('is-open'); input.setAttribute('aria-expanded', 'true'); input.removeAttribute('aria-activedescendant');
    };
    input.addEventListener('input', open);
    input.addEventListener('keydown', e=>{ const on = box.classList.contains('is-open');
      if(e.key==='ArrowDown'){ e.preventDefault(); if(!on) open(); mark(at+1); }
      else if(e.key==='ArrowUp' && on){ e.preventDefault(); mark(at<0 ? items.length-1 : at-1); }
      else if(e.key==='Escape' && on){ e.preventDefault(); e.stopPropagation(); close(); }
      else if(e.key==='Enter'){ if(on && at>=0){ e.preventDefault(); pick(at); } else close(); } });
    input.addEventListener('blur', ()=>setTimeout(close, 120));
    box.addEventListener('mousedown', e=>e.preventDefault());      // pole zostaje aktywne do kliknięcia
    box.addEventListener('click', e=>{ const x = e.target.closest('[data-i]'); if(x) pick(+x.dataset.i); });
    return { close };
  }

  window.AWCities = { norm, search, filter, suggest, combo, show, lookup, inPlace, title, info, nice, near, dist, km, center, within, locate, CITIES, REGIONS, AREAS, COUNTRIES };
})();
