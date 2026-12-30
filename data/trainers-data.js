/* aufguss.world: dane do stron sędziów i szkoleniowców, którzy nie mają pełnego profilu (window.AUFGUSS_TRAINERS).
   Czyta je assets/aw-judge.js (saunamaster.html). Ładować po data/people-data.js.
   Źródło: lista zatwierdzona przez Kamila 23.12.2026, research/saunamistrzowie/SZKOLENIOWCY.json i SEDZIOWIE.md. Tylko dane zawodowe, każda ze źródłem.

     photos    zdjęcia miejsc z kart obiektów (data/venue-content-data.js, którego ta strona nie ładuje: ma 1,5 MB). Klucz = numer obiektu z mapy, n = numer
               zdjęcia na karcie. Wybrane są tylko ujęcia bez rozpoznawalnych osób. Podpis zawsze mówi, że to miejsce.
     judges    { top, line, thumbs:{ obiekt:[numery zdjęć] } }: funkcja pod nazwiskiem, zdanie w pasie i zdjęcia miejsc przy zawodach (każde raz; gdy zabraknie,
               wiersz jest bez zdjęcia). Role, zawody i zdjęcia samych sędziów są w AUFGUSS_JUDGES (data/people-data.js)
     names, schools   krótkie nazwy obiektów i zdjęcia na karty szkół (assets/aw-trainers.js)
     contests  tytuł zawodów z AUFGUSS_JUDGES → { t: turniej w portalu (tournaments.html?t=), country: kraj, gdy zawody nie mają numeru obiektu }
     people    { role, schools:[nazwy z AUFGUSS_PEOPLE.projekty], www, cover, lead, teaches:[], wins:[{ t, src }], src:[] }. cover.sample:true = zdjęcie poglądowe
               (miejsca kursów nie ma na mapie). topics = co wybrać w filtrze „Czego chcesz się nauczyć?”.
   Terminów tu nie ma: strona bierze je z kalendarza (masters z rolą „prowadz…” albo training.organizer = szkoła). */
window.AUFGUSS_TRAINERS = {
  topics:{ p:'Kurs podstawowy', z:'Dla zaawansowanych', r:'Ręcznik i wachlarz', h:'Zioła, witki i hammam', a:'Aromaty i zapachy' },   // litery z pola topics przy osobie
  photos:{
    2:[
      { n:1, src:'../assets/venues/2-1.webp', srcS:'../assets/venues/2-1-s.webp', w:1600, h:1067, pos:'50% 64%', posM:'30% 65%', alt:'Staw z odbiciem dwóch drewnianych budynków, pomostem i canoe; po lewej długi budynek z nową sauną Dobri Dëch, dookoła młode brzozy', cap:'Tytułowy staw, po lewej nowa sauna Dobri Dëch' },
      { n:2, src:'../assets/venues/2-2.webp', srcS:'../assets/venues/2-2-s.webp', w:1280, h:854, pos:'50% 60%', posM:'50% 55%', alt:'Jasne drewniane wnętrze dużej sauny: szerokie ławy z ciemnego drewna, piec z ogniem w koszu z kamieniami i duże okno na zieleń', cap:'Dobri Dëch, największa sauna, od maja 2026' },
      { n:4, src:'../assets/venues/2-4.webp', srcS:'../assets/venues/2-4-s.webp', w:1280, h:853, pos:'50% 55%', posM:'75% 50%', alt:'Nocna kąpiel w stawie: goście widziani od tyłu, zanurzeni po ramiona, z rękami uniesionymi nad wodą, obok oświetlony pomost z drabinką', cap:'Nocna kąpiel w stawie po saunie' },
      { n:6, src:'../assets/venues/2-6.webp', srcS:'../assets/venues/2-6-s.webp', w:1280, h:854, pos:'55% 55%', posM:'70% 55%', alt:'Mała sauna z ciemnego drewna: szeroka ława, murowany piec z cegły i łotewskie znaki świecące w oknie', cap:'Pirts Māra, łotewska sauna do witkowania' },
    ],
    3:[
      { n:1, src:'../assets/venues/3-1.webp', srcS:'../assets/venues/3-1-s.webp', w:1600, h:900, pos:'50% 32%', posM:'62% 40%', alt:'Wnętrze dużej drewnianej sauny: piec obudowany kamieniami, szerokie ławy i duże okna, za którymi widać sosny, łąkę i zakole rzeki', cap:'Duża sauna z widokiem na Wartę' },
      { n:3, src:'../assets/venues/3-3.webp', srcS:'../assets/venues/3-3-s.webp', w:1280, h:720, pos:'50% 65%', posM:'50% 60%', alt:'Widok z góry na szerokie zakole Warty z kajakami, w dole trawiasty brzeg z małą plażą, wokół lasy i łąki', cap:'Zakole Warty przy ośrodku' },
      { n:4, src:'../assets/venues/3-4.webp', srcS:'../assets/venues/3-4-s.webp', w:1280, h:915, pos:'45% 55%', posM:'45% 55%', alt:'Ogród strefy saun widziany z góry: trawnik z białymi leżakami, kamienne ścieżki, palenisko, przykryte baseny i sosny dookoła', cap:'Ogród z leżakami i basenami' },
      { n:2, src:'../assets/venues/3-2.webp', srcS:'../assets/venues/3-2-s.webp', w:1280, h:854, pos:'50% 55%', posM:'50% 55%', alt:'Wnętrze małej sauny z dwiema ławami i piecem pośrodku, za przeszkloną ścianą staw otoczony drzewami', cap:'Mała sauna przy stawie, na wyłączność' },
    ],
    13:[
      { n:1, src:'../assets/venues/13-1.webp', srcS:'../assets/venues/13-1-s.webp', w:1600, h:1216, pos:'50% 72%', posM:'50% 58%', alt:'Wnętrze okrągłej sauny: rzędy drewnianych ław wokół areny, pośrodku ośmiokątny piec z kamieniami i płaskorzeźbami gladiatorów, nad nim kasetonowy sufit z podświetlonym owalem', cap:'Colosseum Sauna Arena na 300 osób' },
      { n:3, src:'../assets/venues/13-3.webp', srcS:'../assets/venues/13-3-s.webp', w:1280, h:973, pos:'50% 45%', posM:'50% 50%', alt:'Budynek w kształcie Koloseum z arkadami, białymi posągami i rzędem flag, przed nim okrągłe jacuzzi pod zieloną kolumnadą i duży basen, po prawej zimny basen pod daszkiem z niebieskimi kolumnami', cap:'Dziedziniec Colosseum z basenem i jacuzzi' },
      { n:5, src:'../assets/venues/13-5.webp', srcS:'../assets/venues/13-5-s.webp', w:1280, h:973, pos:'50% 50%', posM:'50% 50%', alt:'Bania z bali i desek z ceglanym piecem, trzema poziomami ław w zielonym i czerwonym świetle oraz pękami witek wiszącymi na ścianach', cap:'Rzymska Bania z witkami na ścianach' },
    ],
    27:[
      { n:1, src:'../assets/venues/27-1.webp', srcS:'../assets/venues/27-1-s.webp', w:1600, h:943, pos:'50% 45%', posM:'30% 50%', alt:'Cała pusta Sauna Eventowa: szerokie ławy na kilku poziomach dookoła sali, przy szklanych drzwiach duży piec z kamieniami w drewnianej obudowie', cap:'Sauna Eventowa, do 110 osób' },
      { n:3, src:'../assets/venues/27-3.webp', srcS:'../assets/venues/27-3-s.webp', w:1200, h:800, pos:'50% 45%', posM:'45% 45%', alt:'Wnętrze sauny z pękami witek na ścianach, piecem w drewnianej obudowie i cebrem z witkami', cap:'Krakowska Bania z witkami na ścianach' },
    ],
    29:[
      { n:2, src:'../assets/venues/29-2.webp', srcS:'../assets/venues/29-2-s.webp', w:1280, h:960, pos:'50% 40%', posM:'50% 45%', alt:'Wnętrze dużej sauny: pośrodku szeroki piec z ciemnymi kamieniami w jasnej drewnianej obudowie, za nim rzędy ław wygięte w łuk i podświetlone od dołu', cap:'Sauna Eventowa na 150 osób, z piecem na środku' },
      { n:1, src:'../assets/venues/29-1.webp', srcS:'../assets/venues/29-1-s.webp', w:1600, h:1067, pos:'50% 38%', posM:'50% 40%', alt:'Kamienny budynek z dużymi oknami i ciemny, zaokrąglony pawilon na skraju lasu, przed nimi wysokie sosny, trawa i kamienne schody', cap:'Saunarium w sosnowym lesie' },
      { n:4, src:'../assets/venues/29-4.webp', srcS:'../assets/venues/29-4-s.webp', w:1280, h:854, pos:'10% 50%', posM:'10% 50%', alt:'Wnętrze sauny fińskiej: długie, szerokie ławy, ściana zagięta w drewniany sufit z linią ciepłego światła, po lewej piec z kamieniami', cap:'Sauna fińska z zaokrągloną ścianą' },
      { n:6, src:'../assets/venues/29-6.webp', srcS:'../assets/venues/29-6-s.webp', w:1280, h:960, pos:'42% 55%', posM:'40% 55%', alt:'Sauna z ciemnego drewna: przekroje pni na ścianie, piec z kamieniami i ławy z czerwonym podświetleniem', cap:'Sauna ziołowa z przekrojami pni' },
      { n:5, src:'../assets/venues/29-5.webp', srcS:'../assets/venues/29-5-s.webp', w:1280, h:960, pos:'50% 45%', posM:'50% 45%', alt:'Jasna sauna z podświetloną ścianą z cegieł solnych za piecem i ławami po obu stronach', cap:'Sauna solna, ok. 70°C' },
    ],
    32:[
      { n:1, src:'../assets/venues/32-1.webp', srcS:'../assets/venues/32-1-s.webp', w:1600, h:1200, pos:'50% 62%', posM:'50% 60%', alt:'Drewniany pawilon sauny ze szklaną ścianą na dachu, przed nim ogród japoński z białym żwirem, głazem i formowaną sosną', cap:'Zenová sauna i ogród japoński na dachu' },
      { n:7, src:'../assets/venues/32-7.webp', srcS:'../assets/venues/32-7-s.webp', w:1280, h:853, pos:'50% 60%', posM:'60% 50%', alt:'Sauna ze ścianami z pni brzozy i sufitem z koronami drzew, szerokie ławy i piec obłożony brzozą', cap:'Březová sauna, 90–95°C' },
      { n:8, src:'../assets/venues/32-8.webp', srcS:'../assets/venues/32-8-s.webp', w:1280, h:853, pos:'50% 60%', posM:'50% 55%', alt:'Niska sauna z belkowanym stropem, rzędy ław po obu stronach i piec przy kamiennej ścianie z latarniami', cap:'Zemní baňa, ziemna bania do rytuałów z witkami' },
    ],
    38:[
      { n:6, src:'../assets/venues/38-6.webp', srcS:'../assets/venues/38-6-s.webp', w:1280, h:854, pos:'50% 60%', posM:'55% 55%', alt:'Okrągłe siedzisko i kolumna w złotej mozaice, w głębi basen pod niebieskim sufitem', cap:'Strefa łaźni i basenów w mozaikach' },
      { n:4, src:'../assets/venues/38-4.webp', srcS:'../assets/venues/38-4-s.webp', w:1280, h:960, pos:'50% 70%', posM:'50% 60%', alt:'Okrągła wanna z hydromasażem obłożona kamieniami pod drewnianą pergolą, w tle leżaki i biały namiot kompleksu z napisem Bešeňová', cap:'Wanna z hydromasażem w ogrodzie saunowym' },
      { n:3, src:'../assets/venues/38-3.webp', srcS:'../assets/venues/38-3-s.webp', w:800, h:505, pos:'40% 55%', posM:'35% 55%', alt:'Sztuczna jaskinia z jasnych skalnych płyt z podświetlonym wejściem, wokół drewniana podłoga', cap:'Jaskinia do schładzania' },
      { n:5, src:'../assets/venues/38-5.webp', srcS:'../assets/venues/38-5-s.webp', w:728, h:486, pos:'60% 50%', posM:'60% 50%', alt:'Drewniana sauna z piecem pośrodku i dużym podświetlonym obrazem górskiej panoramy na ścianie', cap:'Sauna Chopok' },
    ],
    53:[
      { n:1, src:'../assets/venues/53-1.webp', srcS:'../assets/venues/53-1-s.webp', w:1600, h:1066, pos:'50% 36%', posM:'72% 45%', alt:'Drewniany dom z bali z cebulastą wieżą, oświetlony o zmierzchu, odbija się w jeziorze; przy ganku drabinki do wody, obok drugi dom z bali z tarasem', cap:'Bojaren-Haus nad jeziorem kąpielowym' },
      { n:3, src:'../assets/venues/53-4.webp', srcS:'../assets/venues/53-4-s.webp', w:1280, h:854, pos:'50% 55%', posM:'45% 50%', alt:'Ogród pod szklanym dachem z czerwoną bramą torii przed drewnianą sauną, kamienną latarnią, palmami i leżanką', cap:'Ogród japoński z sauną medytacyjną' },
      { n:6, src:'../assets/venues/53-7.webp', srcS:'../assets/venues/53-7-s.webp', w:1280, h:854, pos:'50% 60%', posM:'60% 50%', alt:'Wieczorny dziedziniec między domami z bali: ognisko z siedziskami z pni, bar i drewniana wieża Banja-Kreml', cap:'Dziedziniec przed Banja-Kreml' },
    ],
    55:[
      { n:1, src:'../assets/venues/55-1.webp', srcS:'../assets/venues/55-1-s.webp', w:1600, h:1125, pos:'50% 68%', posM:'50% 55%', alt:'Wnętrze SATAMA-Theater w kolorowym świetle: ławy schodzą z obu stron do sceny, na środku długi murowany piec pełen kamieni, nad nim dwa rzędy niebieskich lampek', cap:'SATAMA-Theater, sauna ceremonialna z piecem pośrodku sceny' },
      { n:5, src:'../assets/venues/55-5.webp', srcS:'../assets/venues/55-5-s.webp', w:1280, h:908, pos:'50% 60%', posM:'50% 50%', alt:'Mokry brukowany plac o zmierzchu między dwoma podświetlonymi domami z bali: z lewej bania z rzeźbionym balkonem, z prawej Kotona. Na środku pod daszkami z gontu wiszą szlafroki i ręczniki', cap:'Plac wioski saun: z lewej bania, z prawej Kotona' },
      { n:2, src:'../assets/venues/55-2.webp', srcS:'../assets/venues/55-2-s.webp', w:1280, h:900, pos:'50% 62%', posM:'45% 60%', alt:'Duża wypoczywalnia z drewnianym stropem: szerokie fotele z podnóżkami i futrzanymi kocami stoją kręgiem wokół okrągłego kominka z ogniem, za nimi łóżka pod oknami, za szybą brzozy', cap:'Theater-Lounge, większa wypoczywalnia, na piętrze teatru' },
      { n:9, src:'../assets/venues/55-9.webp', srcS:'../assets/venues/55-9-s.webp', w:1280, h:900, pos:'50% 55%', posM:'50% 50%', alt:'Wnętrze bani z grubych bali: na środku duży piec obmurowany kamieniem, na rozgrzanych kamieniach czarny kocioł, dookoła jasne ławy', cap:'Sibirische Banja, miejsce ceremonii z witkami' },
      { n:3, src:'../assets/venues/55-3.webp', srcS:'../assets/venues/55-3-s.webp', w:1280, h:900, pos:'50% 72%', posM:'50% 70%', alt:'Długie poddasze z jasnego drewna: na środku dwa szerokie łóżka z granatowymi kocami, wzdłuż skosów rzędy łóżek i jasne zasłony, plecione lampy, w głębi wysoki biały piec', cap:'Banja-Mansarde, wypoczywalnia na poddaszu bani' },
      { n:8, src:'../assets/venues/55-8.webp', srcS:'../assets/venues/55-8-s.webp', w:1280, h:1280, pos:'50% 60%', posM:'50% 62%', alt:'Drewniany pomost nad spokojną wodą jeziora Scharmützelsee, na brzegu brzozy, z prawej SATAMA-Theater z przeszklonym piętrem, w głębi przystań', cap:'Brzeg jeziora Scharmützelsee przy teatrze' },
    ],
    71:[
      { n:1, src:'../assets/venues/71-1.webp', srcS:'../assets/venues/71-1-s.webp', w:1600, h:667, pos:'50% 72%', posM:'50% 50%', alt:'Widok z góry na wioskę saunową: domy z bali z trawą na dachach, ścieżki, trawniki i staw', cap:'Wioska saunowa z lotu ptaka' },
      { n:4, src:'../assets/venues/71-4.webp', srcS:'../assets/venues/71-4-s.webp', w:1280, h:720, pos:'50% 55%', posM:'50% 55%', alt:'Zielony staw kąpielowy przy saunie z bali zagłębionej w ziemi, za nią kopiec Hügelsauny', cap:'Staw kąpielowy przy Erdsaunie' },
    ],
    88:[
      { n:1, src:'../assets/venues/88-1.webp', srcS:'../assets/venues/88-1-s.webp', w:1600, h:1194, pos:'50% 68%', posM:'55% 62%', alt:'Duży, jasny budynek z wieżą w kształcie ściętej piramidy po zmroku, oświetlone okna odbijają się w jeziorze', cap:'Elaisa nad jeziorem po zmroku' },
      { n:6, src:'../assets/venues/88-6.webp', srcS:'../assets/venues/88-6-s.webp', w:1280, h:853, pos:'50% 62%', posM:'50% 60%', alt:'Parujące jacuzzi z wodą na równi z brzegiem, za nim jezioro i zalesione wzgórza jesienią', cap:'Jacuzzi z widokiem na zachód słońca' },
      { n:4, src:'../assets/venues/88-4.webp', srcS:'../assets/venues/88-4-s.webp', w:1200, h:800, pos:'50% 55%', posM:'45% 55%', alt:'Długi piec z kamieniami przy oknie, na nim dzban i miski z ziołami, za szybą słońce nad jeziorem', cap:'Sunset, piec z widokiem na jezioro' },
    ],
    90:[
      { n:5, src:'../assets/venues/90-5.webp', srcS:'../assets/venues/90-5-s.webp', w:1280, h:960, pos:'50% 60%', posM:'50% 60%', alt:'Błękitna komora z podświetlonym blokiem lodu pośrodku i filmem z lodowca na ścianie', cap:'Gletscher-Eis Lounge, lodowa komora 4°C' },
      { n:1, src:'../assets/venues/90-1.webp', srcS:'../assets/venues/90-1-s.webp', w:1600, h:1068, pos:'50% 60%', posM:'55% 55%', alt:'Drewniana sauna z ławami i czarnym piecem; za szklaną ścianą jezioro, pomost z leżakami i zielone góry', cap:'Kristall Sauna z widokiem na jezioro i Alpy' },
      { n:3, src:'../assets/venues/90-3.webp', srcS:'../assets/venues/90-3-s.webp', w:1280, h:854, pos:'60% 52%', posM:'75% 50%', alt:'Jezioro kąpielowe o zmierzchu, na brzegu przeszklona sauna, leżaki i żółte parasole, w tle góry', cap:'Kristall See z wodą termalną, po prawej Kristall Sauna' },
      { n:7, src:'../assets/venues/90-7.webp', srcS:'../assets/venues/90-7-s.webp', w:1280, h:720, pos:'50% 75%', posM:'52% 75%', alt:'Widok z góry na zaśnieżoną termę, dwa jeziora, domki saun i miasteczko w alpejskiej dolinie', cap:'Wioska saun zimą, z przodu parujący Kristall See' },
      { n:2, src:'../assets/venues/90-2.webp', srcS:'../assets/venues/90-2-s.webp', w:1280, h:853, pos:'50% 60%', posM:'50% 60%', alt:'Duża jasna sauna z niebieskim światłem pod ławami, mgłą nad podłogą i szerokim piecem kamiennym pośrodku', cap:'Cascadia, sauna eventowa na 60 osób po remoncie w 2026 r.' },
      { n:6, src:'../assets/venues/90-6.webp', srcS:'../assets/venues/90-6-s.webp', w:1280, h:960, pos:'50% 45%', posM:'50% 45%', alt:'Sauna z ciemnego drewna z ławami po obu stronach i ekranem, na którym widać jezioro w górach jesienią', cap:'Tauern-Erlebnis Sauna z górskimi projekcjami' },
    ],
    101:[
      { n:3, src:'../assets/venues/101-3.webp', srcS:'../assets/venues/101-3-s.webp', w:1280, h:960, pos:'50% 45%', posM:'50% 50%', alt:'Niebieski basen z kaskadą w ogrodzie, za nim drewniane zadaszenia i leżanki, na pierwszym planie donica z kwiatami', cap:'Basen w ogrodzie saunowym' },
      { n:2, src:'../assets/venues/101-2.webp', srcS:'../assets/venues/101-2-s.webp', w:1280, h:674, pos:'50% 80%', posM:'50% 60%', alt:'Szczyt drewnianej chaty w ogrodzie saunowym: rzeźbione deski, grube bale i czaszka z wielkimi rogami nad wejściem, w tle jesienne drzewa', cap:'Jedna z chat w ogrodzie saunowym' },
      { n:4, src:'../assets/venues/101-4.webp', srcS:'../assets/venues/101-4-s.webp', w:1280, h:960, pos:'50% 60%', posM:'50% 60%', alt:'Wypoczywalnia z drewna: łóżko z malowanym wezgłowiem, ścianka z okrąglaków i podświetlony obraz zaśnieżonych Dolomitów', cap:'Wypoczywalnia jak alpejska izba' },
    ],
    106:[
      { n:1, src:'../assets/venues/106-1.webp', srcS:'../assets/venues/106-1-s.webp', w:1600, h:1066, pos:'50% 65%', posM:'60% 60%', alt:'Wnętrze sauny Amazon: piece z kamieniami, drewniane ławy i szklana ściana, za którą rosną palmy pod przeszklonym dachem', cap:'Sauna Amazon z widokiem na palmy' },
      { n:6, src:'../assets/venues/106-6.webp', srcS:'../assets/venues/106-6-s.webp', w:1280, h:853, pos:'50% 75%', posM:'50% 60%', alt:'Oświetlona nocą szklana hala z palmami pod łukowym dachem, przed nią basen na zewnątrz', cap:'Hala z palmami i basen nocą' },
      { n:7, src:'../assets/venues/106-7.webp', srcS:'../assets/venues/106-7-s.webp', w:1280, h:853, pos:'50% 65%', posM:'55% 60%', alt:'Jasne leżaki i drzewka bonsai pod szklanym dachem, po prawej korony palm i basen w dole', cap:'Leżaki nad ogrodem palmowym' },
      { n:5, src:'../assets/venues/106-5.webp', srcS:'../assets/venues/106-5-s.webp', w:1024, h:682, pos:'50% 55%', posM:'50% 50%', alt:'Jasna drewniana sauna z ławami w kręgu, piecem pośrodku i wielkim oknem na taras z palmami', cap:'Sauna Ad Astra na tarasie Elysium' },
    ],
    172:[
      { n:1, src:'../assets/venues/172-1.webp', srcS:'../assets/venues/172-1-s.webp', w:1600, h:1067, pos:'50% 55%', posM:'40% 55%', alt:'Wnętrze sauny z jasnego drewna: szerokie ławy z trzech stron, pośrodku kamienny piec, za dużymi oknami zielony park z fontanną', cap:'Sauna panoramiczna z widokiem na park' },
      { n:6, src:'../assets/venues/172-6.webp', srcS:'../assets/venues/172-6-s.webp', w:1280, h:860, pos:'40% 70%', posM:'35% 60%', alt:'Oświetlony budynek term o zmierzchu, przed nim długi basen, trawnik i jesienne drzewa parku', cap:'Termy w parku zdrojowym o zmierzchu' },
    ],
    181:[
      { n:1, src:'../assets/venues/181-1.webp', srcS:'../assets/venues/181-1-s.webp', w:1600, h:1200, pos:'50% 52%', posM:'50% 55%', alt:'Wnętrze dużej sauny: dwa poziomy ław pod ścianami, światło prześwitujące przez drewniane oparcia, pośrodku szeroki piec z dwoma koszami kamieni', cap:'Sauna rytualna na 40 osób' },
      { n:5, src:'../assets/venues/181-6.webp', srcS:'../assets/venues/181-6-s.webp', w:1280, h:960, pos:'45% 55%', posM:'45% 55%', alt:'Białe pomieszczenie z ławami pod ścianami i szklaną misą pełną lodu na postumencie', cap:'Grota lodowa' },
      { n:2, src:'../assets/venues/181-2.webp', srcS:'../assets/venues/181-2-s.webp', w:1280, h:960, pos:'50% 50%', posM:'50% 50%', alt:'Łaźnia parowa z dużych szarych płytek: szerokie ławy wzdłuż ścian, pośrodku obudowany wylot pary, dwa ręczne prysznice i światło pod sufitem', cap:'Łaźnia parowa' },
    ],
    185:[
      { n:5, src:'../assets/venues/185-5.webp', srcS:'../assets/venues/185-5-s.webp', w:1200, h:800, pos:'50% 60%', posM:'50% 60%', alt:'Okrągła łaźnia wyłożona drobną zieloną mozaiką, z ławą biegnącą dookoła ściany', cap:'Łaźnia solankowa' },
    ],
    194:[
      { n:1, src:'../assets/venues/194-1.webp', srcS:'../assets/venues/194-1-s.webp', w:1600, h:1065, pos:'50% 55%', posM:'50% 55%', alt:'Dziedziniec UTU: czarny drewniany budynek z dwiema przeszklonymi saunami i drzwiami z napisem UTU, przed nim okrągły basen zewnętrzny z leżakami', cap:'Dziedziniec UTU: sauny wokół ogrzewanego basenu' },
      { n:4, src:'../assets/venues/194-4.webp', srcS:'../assets/venues/194-4-s.webp', w:1280, h:704, pos:'50% 72%', posM:'50% 70%', alt:'Ośnieżony brzeg jeziora z drewnianym domem sauny dymnej, w oddali dwie osoby idą pomostem do przerębla', cap:'Pomost do przerębla i sauna dymna nad jeziorem Kyrösjärvi' },
      { n:6, src:'../assets/venues/194-6.webp', srcS:'../assets/venues/194-6-s.webp', w:1280, h:896, pos:'50% 55%', posM:'60% 55%', alt:'Rząd saun mobilnych i beczek saunowych na śniegu, z kominów unosi się para i dym', cap:'Zimowy karnawał saun: sauny mobilne z całej Finlandii' },
      { n:8, src:'../assets/venues/194-8.webp', srcS:'../assets/venues/194-8-s.webp', w:1280, h:720, pos:'50% 50%', posM:'45% 50%', alt:'Resort z lotu ptaka: budynki wśród lasu, piaszczysta plaża i jezioro z dmuchanym parkiem wodnym', cap:'Resort nad jeziorem Kyrösjärvi latem' },
    ],
    20:[
      { n:7, src:'../assets/venues/20-7.webp', srcS:'../assets/venues/20-7-s.webp', w:1200, h:630, pos:'60% 50%', posM:'62% 50%', alt:'Drewniana sauna w fioletowym i czerwonym świetle: długie ławy, piec z kamieniami, na ścianach okrągłe tarcze wikingów i znak z trzech trójkątów', cap:'Sauna Valhalla, 95°C' },
    ],
    24:[
      { n:1, src:'../assets/venues/24-1.webp', srcS:'../assets/venues/24-1-s.webp', w:1600, h:775, pos:'50% 97%', posM:'45% 50%', alt:'Widok z góry o zmierzchu: drewniany budynek sauny z zielonym dachem, przed nim ceglany taras z siedziskami, po lewej ośmiokątna balia za osłoną z lampkami, dookoła wysokie świerki', cap:'Sauna w ogrodzie: taras, balia i świerki dookoła' },
    ],
    1:[
      { n:4, src:'../assets/venues/1-4.webp', srcS:'../assets/venues/1-4-s.webp', w:1280, h:764, pos:'60% 50%', posM:'65% 50%', alt:'Wnętrze bani z ciemnych bali: ławy z trzech stron, ceglany narożnik i piec w koszu z kamieniami, w którym pali się ogień', cap:'Bania' },
      { n:7, src:'../assets/venues/1-7.webp', srcS:'../assets/venues/1-7-s.webp', w:1280, h:853, pos:'50% 60%', posM:'25% 60%', alt:'Sauna z długim piecem pełnym kamieni, nad nim ciemny ekran, po prawej szerokie ławy w kilku poziomach, wszystko w kolorowym świetle', cap:'Sauna multimedialna' },
    ],
    5:[
      { n:3, src:'../assets/venues/5-6.webp', srcS:'../assets/venues/5-6-s.webp', w:1280, h:782, pos:'40% 45%', posM:'35% 45%', alt:'Strefa relaksu z długimi ławami w beżowej mozaice i zieloną ścianą z mchu, w głębi za przezroczystą zasłoną fioletowe światło i lampy zawieszone nad leżankami', cap:'Strefa relaksu, w głębi lampy witaminy D' },
    ],
    9:[
      { n:2, src:'../assets/venues/9-2.webp', srcS:'../assets/venues/9-2-s.webp', w:1280, h:854, pos:'50% 62%', posM:'60% 60%', alt:'Puste wnętrze dużej sauny w kolorowym świetle: długie rzędy ław, obudowany deskami piec, kamienna ściana i dwa ekrany', cap:'Sauna Panorama, scena pokazów aufguss' },
    ],
    15:[
      { n:1, src:'../assets/venues/15-1.webp', srcS:'../assets/venues/15-1-s.webp', w:1600, h:1200, pos:'50% 60%', posM:'50% 60%', alt:'Wnętrze Sauny Srebrnej: dwa duże piece z kamieniami na pierwszym planie i długie, wielopoziomowe ławy podświetlone na czerwono', cap:'Sauna Srebrna, miejsce seansów i zawodów' },
    ],
    76:[
      { n:1, src:'../assets/venues/76-1.webp', srcS:'../assets/venues/76-1-s.webp', w:1600, h:1067, pos:'50% 60%', posM:'50% 58%', alt:'Wnętrze dużej sauny-teatru: szerokie ławy po obu stronach, kamienny piec pośrodku, ekran i liliowe światło', cap:'Sauna Theater' },
    ],
    102:[
      { n:7, src:'../assets/venues/102-7.webp', srcS:'../assets/venues/102-7-s.webp', w:1280, h:658, pos:'50% 55%', posM:'60% 55%', alt:'Sauna z trzema rzędami ław przy ceglanej ścianie, pośrodku duży piec z kamieniami, nad nim metalowy kocioł na łańcuchach', cap:'Sauna ziołowa z kotłem nad piecem' },
    ],
    147:[
      { n:2, src:'../assets/venues/147-2.webp', srcS:'../assets/venues/147-2-s.webp', w:1280, h:853, pos:'50% 60%', posM:'50% 60%', alt:'Sauna z drewna z dużymi oknami na zieleń i wzgórza, na środku piec z kamieniami w drewnianej obudowie', cap:'Sauna Panoramica, miejsce ceremonii' },
    ],
    166:[
      { n:1, src:'../assets/venues/166-1.webp', srcS:'../assets/venues/166-1-s.webp', w:1600, h:900, pos:'50% 62%', posM:'55% 60%', alt:'Sauna z półkolistymi drewnianymi ławami, piecem na środku i szklaną ścianą z widokiem na wieczorny taras', cap:'Sauna panoramiczna na dachu' },
    ],
    189:[
      { n:1, src:'../assets/venues/189-1.webp', srcS:'../assets/venues/189-1-s.webp', w:960, h:640, pos:'50% 56%', posM:'30% 60%', alt:'Wnętrze dużej sauny: po lewej piec z dwoma koszami kamieni, dalej szerokie drewniane ławy w kilku poziomach, podświetlone od spodu białym światłem', cap:'Fest Hica, sauna na 120 osób' },
    ],
    204:[
      { n:1, src:'../assets/venues/204-1.webp', srcS:'../assets/venues/204-1-s.webp', w:1200, h:800, pos:'50% 62%', posM:'50% 80%', alt:'Zewnętrzny basen strefy saun, osoba tyłem oparta o brzeg, w głębi szklany pawilon nad ogrodem', cap:'Basen w ogrodzie saunowym, 34–36°C' },
    ],
    228:[
      { n:3, src:'../assets/venues/228-3.webp', srcS:'../assets/venues/228-3-s.webp', w:1280, h:960, pos:'40% 60%', posM:'30% 80%', alt:'Dwie świeże brzozowe witki na drewnianym pomoście, za nimi łaźnia z bali latem', cap:'Świeże brzozowe witki przed seansem' },
    ],
    280:[
      { n:3, src:'../assets/venues/280-3.webp', srcS:'../assets/venues/280-3-s.webp', w:1280, h:854, pos:'60% 50%', posM:'60% 50%', alt:'Drewniana chochla polewa wodą brzozową witkę trzymaną nad kamieniami pieca', cap:'Witka polewana wodą nad kamieniami pieca' },
    ],
  },
  judges:{
    'Michał Krudysz':{ top:'Sędzia międzynarodowy Aufguss WM', line:'Szef sędziów kwalifikacji Sauna Cup 2026', thumbs:{ 32:[7], 29:[2,4,6], 38:[6,4,3,5] } },
    'Torsten Splanemann-Du Chesne':{ top:'Wiceprezes i sędzia Aufguss WM', line:'Współzałożyciel Satama Sauna Resort & Spa', thumbs:{ 29:[5], 55:[2,9] } },
    'Kim P. Pedersen':{ top:'Sędzia międzynarodowy Aufguss WM', line:'Prowadzi szkołę SaunaAkademiet w Danii', thumbs:{ 32:[7], 90:[5], 29:[4,6], 55:[5,8], 106:[6] } },
    'Caroline Schraag':{ top:'Sędzia międzynarodowy Aufguss WM', line:'Współzałożycielka Romana Wellness Producten', thumbs:{ 32:[7], 90:[3], 29:[2] } },
    'Cosmin Ciric':{ top:'Sędzia międzynarodowy Aufguss WM', line:'Dyrektor działu wellness w Therme Bucharest', thumbs:{ 106:[7] } },
    'Yvan Fermyn':{ top:'Sędzia międzynarodowy Aufguss WM', line:'Mistrzostwo świata w ziołowych rytuałach saunowych', thumbs:{ 32:[7], 194:[8], 29:[6,1], 55:[3,9], 38:[5], 106:[5], 88:[1] } },
    'Jacek Kulawik':{ top:'Sędzia przy Polskim Towarzystwie Saunowym', line:'W jury finału światowego Sauna Herbal Cup 2026', thumbs:{ 32:[7], 3:[2], 90:[6,1], 38:[3] } },
    'Radosław Pawłowski':{ top:'Sędzia przy Polskim Towarzystwie Saunowym', line:'Sędzia główny w ogłoszonym składzie Fan Masters 2026', thumbs:{ 3:[3,2], 5:[3], 181:[1], 189:[1] } },
    // pełny profil jest osobno, tu tylko podpis na kartę w zakładce „Sędziowie”
    'Robert Zídek':{ top:'Jury kwalifikacji The Battle of Gladiators' },
  },
  // krótkie nazwy obiektów: na mapie bywają pisane wersalikami albo po niemiecku
  names:{ 1:'Sommer Residence', 185:'Park Wodny Koszalin', 5:'Park Wodny Trzy Fale Słupsk', 3:'Rzeka Miodu', 13:'Termy Rzymskie', 20:'Suntago', 24:'Gorko SPA', 27:'HOT SPOT Saunarium Kraków', 29:'Wanga Sauna & Spa', 53:'Badegärten Eibenstock', 55:'Satama Sauna Resort & Spa', 71:'CamboMare', 76:'Thermen Bussloo', 101:'Cron4', 102:'Asmana Wellness World', 166:'Acquarena', 172:'Aquarena Sauna, Bad Schinznach', 181:'Wodne oKKo', 189:'Aquadrom', 194:'Ikaalinen Spa', 204:'Bükfürdő', 228:'Dvaro pirtis' },
  // zdjęcie na kartę szkoły: tylko obiekt szkoły albo miejsce, w którym naprawdę uczy
  schools:{
    'Akademia Bułgara':{ id:3, n:4 }, 'Polskie Towarzystwo Saunowe (PTS)':{ id:15, n:1 }, 'Saunowy Staw':{ id:2, n:2 }, 'HOT SPOT Saunarium Kraków':{ id:27, n:3 }, 'Artguss Academy (Pomorska Akademia Sztuki Saunowej)':{ id:29, n:2 },
    'Termy Maltańskie':{ id:9, n:2 }, 'Akademia Saunamistrza':{ id:181, n:1 }, 'SaunaSkillers':{ id:38, n:4 }, 'Aufguss Roots':{ id:71, n:4 }, 'Badegärten Eibenstock, centrum szkoleniowe':{ id:53, n:1 }, 'Deutscher Sauna-Bund, Akademie':{ id:53, n:3 },
    'World Banya Association':{ id:53, n:6 }, 'Schweizer Sauna Bund':{ id:172, n:6 }, 'Aufguss Creations':{ id:194, n:6 }, 'Aufguss Fusion':{ id:101, n:3 },
  },
  contests:{
    'Finał Mistrzostw Świata Aufguss WM':{ t:'aufguss-wm' }, 'Mistrzostwa Świata Aufguss WM':{ t:'aufguss-wm' },
    'Mistrzostwa Słowacji Aufguss WM':{ t:'aufguss-wm' }, 'Słowackie kwalifikacje Aufguss WM':{ t:'aufguss-wm' }, 'Mistrzostwa Słowacji w aufgussie':{ t:'aufguss-wm' },
    'Pierwsze mistrzostwa Rumunii w aufgussie':{ t:'aufguss-wm' }, 'ÖSF Aufguss Masters':{ t:'aufguss-wm', country:'Austria' },   // zwycięzcy jadą na Aufguss WM: saunaforum.at/news/wertung-oesf-aufguss-masters-2026/
    'Kwalifikacje Sauna Cup':{ t:'mp-aufguss-wm' }, 'Modern Classic Cup Poland':{ t:'modern-classic-cup' }, 'Mistrzostwa Finlandii Modern Classic':{ t:'modern-classic-cup' }, 'Finał austriackiego Modern Classic Cup':{ t:'modern-classic-cup' },
    'Sauna Herbal Cup Poland':{ t:'sauna-herbal-cup' }, 'Finał światowy Sauna Herbal Cup':{ t:'sauna-herbal-cup' }, 'Aufguss Masters Hungary':{ country:'Węgry' }, 'Finał mistrzostw Niemiec w aufgussie':{ t:'deutsche-meisterschaft' }, 'Kwalifikacje mistrzostw Niemiec w aufgussie':{ t:'deutsche-meisterschaft', country:'Niemcy' },
    'Mistrzostwa Holandii NK Aufguss':{ t:'dutch-aufguss-open', country:'Holandia' },
  },
  people:{
    'Zbigniew Jończyk': {
      topics:'pz', role:'Szkoleniowiec PTS, licencja 2/09/2024', schools:['Polskie Towarzystwo Saunowe (PTS)'], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/zbigniew-jonczyk', cover:{ id:15, n:1, what:'miejsce eliminacji PTS Classic 2026' },
      lead:'Razem z Piotrem Biedrzyckim prowadzi kursy podstawowe niemal co miesiąc, głównie w Mysłowicach. Według PTS przeszkolili ponad 400 osób. Na 2027 rok jest już 12 terminów.',
      teaches:[ 'Podstawowe szkolenie PTS dla przyszłych saunamistrzów', 'Szkolenia zaawansowane' ],
      wins:[ { t:'Finalista mistrzostw świata 2016 (według profilu na stronie PTS)', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/zbigniew-jonczyk' }, { t:'Sędzia zawodów saunowych, członek komisji rewizyjnej PTS', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/zbigniew-jonczyk' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/zbigniew-jonczyk', 'https://polskietowarzystwosaunowe.pl/kalendarz-szkolen-pts' ],
    },
    'Piotr Biedrzycki': {
      topics:'pz', role:'Szkoleniowiec PTS, licencja 3/09/2024', schools:['Polskie Towarzystwo Saunowe (PTS)'], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki', cover:{ id:189, n:1, what:'miejsce eliminacji PTS Classic 2026' },
      lead:'Saunamistrz od 2012 roku, szkoli od siedmiu lat. Ze Zbigniewem Jończykiem prowadzi comiesięczne kursy podstawowe w Mysłowicach.',
      teaches:[ 'Podstawowe szkolenie PTS dla przyszłych saunamistrzów', 'Szkolenia zaawansowane' ],
      wins:[ { t:'Dwa razy 2. miejsce w PTS Classic', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki' }, { t:'1. miejsce w Silesian Towel Fight 2018', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/piotr-biedrzycki', 'https://polskietowarzystwosaunowe.pl/kalendarz-szkolen-pts' ],
    },
    'Bolek Drapella': {
      topics:'ph', role:'Założyciel Saunowego Stawu', schools:['Saunowy Staw'], www:'https://www.saunowystaw.pl/szkolenia/', cover:{ id:2, n:1, what:'miejsce kursów' },
      lead:'Na pierwszą połowę 2027 roku Saunowy Staw ma sześć terminów kursu podstawowego, a Bolek Drapella jest wśród prowadzących w każdym z nich. Prowadzi też oba kursy pirts.',
      teaches:[ 'Podstawowy kurs saunamistrzowski', 'Kurs herbalowy', 'Witki słowiańskie i pirts', 'Peelingi i hamam' ],
      wins:[ { t:'Międzynarodowy sędzia saunowy: Banya Fest w Czechach, trzy edycje MoA, Aufguss WM', src:'https://www.saunowystaw.pl/produkt/kurs-hamamowy/' } ],
      src:[ 'https://www.saunowystaw.pl/szkolenia/', 'https://www.saunowystaw.pl/produkt/kurs-saunamistrzowski/', 'https://www.saunowystaw.pl/produkt/kurs-pirts/', 'https://www.saunowystaw.pl/produkt/kurs-hamamowy/', 'https://www.saunowystaw.pl/produkt/szkolenie-peelingi/' ],
    },
    'Paweł Wątorek': {
      topics:'pr', role:'Prowadzi kurs podstawowy w HOT SPOT Kraków', schools:['HOT SPOT Saunarium Kraków'], www:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/', cover:{ id:27, n:1, what:'miejsce kursu' },
      lead:'Prowadzi trzydniowy kurs podstawowy w grupie do 8 osób. Najbliższy termin: 8–10 stycznia 2027 w Krakowie.',
      teaches:[ 'Trzydniowy kurs podstawowy: ręcznik, olejki, obsługa pieca, pierwsza pomoc' ],
      wins:[ { t:'Mistrz Polski w seansach klasycznych, PTS Classic 2025', src:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/' }, { t:'Mistrz Polski Modern Classic Cup 2026, 2. miejsce w 2025', src:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/' }, { t:'Sauna Cup 2024: 1. miejsce drużynowo', src:'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/' } ],
      src:[ 'https://hotspot.com.pl/kursy-i-szkolenia/szkolenie-podstawowe/' ],
    },
    'Robert Stachelski': {
      topics:'p', role:'Szkoleniowiec PTS, licencja 13/10/2024', schools:['Polskie Towarzystwo Saunowe (PTS)'], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/robert-stachelski', cover:{ id:5, n:3, what:'miejsce finału PTS Classic 2026' },
      lead:'Najbliższy kurs prowadzi 8–10 stycznia 2027 w Kozienicach. Ostatniego dnia jest egzamin PTS, a w zapowiedzianej komisji jest też Robert Stachelski.',
      teaches:[ 'Podstawowe szkolenie PTS: 6 godzin teorii i 16 godzin praktyki' ],
      wins:[ { t:'Certyfikowany saunamistrz od 2021 roku', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/robert-stachelski' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/robert-stachelski', 'https://polskietowarzystwosaunowe.pl/wydarzenia/saunamistrz-opiekun-strefy-saun-podstawowe-szkolenie-polskiego-2641447716368734', 'https://polskietowarzystwosaunowe.pl/wydarzenia/egzamin-certyfikujacy-po-szkoleniu-podstawowym' ],
    },
    'Dorota Stefańska': {
      topics:'p', role:'Aufguss Trainer, kurs podstawowy Artguss Academy', schools:['Artguss Academy (Pomorska Akademia Sztuki Saunowej)'], www:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/', cover:{ id:29, n:2, what:'miejsce kursu' },
      lead:'Kurs odbędzie się 22–24 stycznia 2027 w Saunie Wanga. Druga prowadząca to Dorota Pogorzelska, w branży od 2012 roku.',
      teaches:[ 'Podstawowy kurs „Zostań saunamistrzem”' ],
      wins:[ { t:'1. miejsce w Mistrzostwach Polski Saunamistrzów 2026, show solo', src:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/' }, { t:'3. miejsce w Modern Classic Cup 2026 (według strony Wangi; dotyczy polskiej edycji)', src:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/' }, { t:'Mistrzostwa Polski Saunamistrzów 2025: 1. miejsce w show drużynowym i 3. miejsce solo', src:'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/' } ],
      src:[ 'https://saunawanga.pl/produkt/zostan-saunamistrzem-szkolenie-podstawowe/' ],
    },
    'Dawid Bochen': {
      topics:'pa', role:'Szkoleniowiec PTS, licencja 10/09/2024', schools:['Polskie Towarzystwo Saunowe (PTS)'], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/dawid-bochen', cover:{ id:3, n:1, what:'miejsce Campu Bułgara VI' },
      lead:'15 lat w branży. Od jego kursu zaczynał Radosław Sieraj. W marcu 2027 prowadzi aromaterapię na Campie Bułgara VI.',
      teaches:[ 'Podstawowe szkolenie saunamistrza', 'Aromaterapia i rytuały zapachowe' ],
      wins:[  ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/dawid-bochen', 'https://sieraj.pl/kursy/akademia-bulgara/', 'https://nowytydzien.pl/chelmski-saunamistrz/' ],
    },
    'David Zatočil': {
      topics:'rz', role:'Szkoleniowiec SaunaSkillers', schools:['SaunaSkillers'], www:'https://www.saunaskillers.com/', cover:{ id:38, n:6, what:'miejsce kursu SaunaSkillers' },
      lead:'Prowadzi kursy SaunaSkillers razem z Róbertem Židkiem. Najbliższy wspólny warsztat odbędzie się 4–5 lutego 2027 w Norfolk.',
      teaches:[ 'Praca z ręcznikiem', 'Modern classic', 'Teoria i praktyka na kursach SaunaSkillers' ],
      wins:[ { t:'2. miejsce solo w Aufguss WM 2024, 4. miejsce w 2023 i 2026', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'1. miejsce solo w czeskich eliminacjach Aufguss WM 2024', src:'https://aufguss-wm.com/wm/national-competitions-results/' }, { t:'Mistrz świata freestyle, The Battle of Gladiators 2025', src:'https://aufguss-wcf.com/index.php/hall-of-fame/' } ],
      src:[ 'https://www.saunaskillers.com/', 'https://www.besenova.com/en/activities-events/activities/become-a-sauna-master', 'https://aufguss-wm.com/wm/world-cup-results/' ],
    },
    'Eliška Židek Blažková': {
      topics:'pzra', role:'Lektorka, Saunový mág i SaunaSkillers', schools:['Saunový mág i Česká asociace saunérů', 'SaunaSkillers', 'FF Academy'], www:'https://saunovymag.cz/novy/lektorsky-tym/', cover:{ id:76, n:1, what:'miejsce finałów Aufguss WM 2022 i 2024' },
      lead:'Ceremonie prowadzi od 2015 roku, a saunamistrzów szkoli od 2018. W lutym 2027 jest w zespole prowadzącym warsztat w Pradze.',
      teaches:[ 'Kurs podstawowy ceremonii saunowych', 'Ręcznik i ceremonie teatralne', 'Aromaterapia i kadzidła', 'Szkolenia dla całych zespołów saunowych' ],
      wins:[ { t:'2. miejsce drużynowo w Aufguss WM 2022 i 2024, z Kateřiną Šmídovą', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'3. miejsce drużynowo w Aufguss WM 2026, z Kateřiną Šmídovą', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'1. miejsce solo w czeskich eliminacjach Aufguss WM 2019', src:'https://aufguss-wm.com/wm/national-competitions-results/' } ],
      src:[ 'https://saunovymag.cz/novy/lektorsky-tym/', 'https://www.saunaskillers.com/', 'https://www.ff-academy.cz/workshop/lektor-saunovych-ceremonialu-3/' ],
    },
    'Pavel Hofrichter': {
      topics:'pzh', role:'Założyciel szkoły Saunový mág', schools:['Saunový mág i Česká asociace saunérů'], www:'https://saunovymag.cz/novy/skoleni-saunoveho-maga/', cover:{ id:32, n:1, what:'miejsce finału Sauna Herbal Cup 2026' },
      lead:'Saunamistrzów szkoli od 2013 roku i przewodniczy Českiej asociaci saunérů. Na pierwszą połowę 2027 roku jego szkoła ma sześć terminów kursu podstawowego, po jednym w miesiącu.',
      teaches:[ 'Kurs podstawowy L1: ceremonie saunowe', 'Kursy dla zaawansowanych, zioła i witki', 'Szkolenia zespołów i doradztwo dla obiektów' ],
      wins:[ { t:'Sędzia Aufguss WM w latach 2016–2024', src:'https://saunovymag.cz/novy/pavel-hofrichter-predstaveni/' }, { t:'Dyrektor SaunaFestu od 2013 roku i twórca zawodów Sauna Herbal Cup', src:'https://saunovymag.cz/novy/pavel-hofrichter-predstaveni/' } ],
      src:[ 'https://saunovymag.cz/novy/skoleni-saunoveho-maga/', 'https://saunovymag.cz/novy/pavel-hofrichter-predstaveni/', 'https://saunovymag.cz/novy/kalendar-akci-a-skoleni/' ],
    },
    'Roland Tótfalusi': {
      topics:'pr', role:'Szkoleniowiec i współzałożyciel West Wind Sauna Team', schools:['West Wind Sauna Team'], www:'https://westwindsauna.hu/team/', cover:{ id:204, n:1, what:'miejscowość, w której szkoła ma kursy' },
      lead:'West Wind ma na 2027 rok ogłoszone dwa kursy podstawowe (Keszthely i Bük) oraz trening machania w Bükfürdő.',
      teaches:[ 'Czterodniowy kurs saunamistrza według państwowego programu 10882008', 'Trening pracy z ręcznikiem i wachlarzem' ],
      wins:[ { t:'W jury SzaunaClub', src:'https://westwindsauna.hu/team/' } ],
      src:[ 'https://westwindsauna.hu/team/', 'https://westwindsauna.hu/szaunamester-kepzes/', 'https://westwindsauna.hu/events/kategoria/szaunamester-oktatas/' ],
    },
    'Sigrid van Rijswijk': {
      topics:'pzh', role:'Trenerka saunamistrzów, prowadzi Aufguss Creations', schools:['Aufguss Creations'], www:'https://aufgusscreations.com/', cover:{ id:194, n:1, what:'miejsce kursu w styczniu 2027' },
      lead:'Prowadzi własną szkołę. Od stycznia do sierpnia 2027 uczy w Niemczech, Finlandii, Danii i Anglii.',
      teaches:[ 'Kurs podstawowy aufgussu', 'Kurs zaawansowany', 'Aufguss pokazowy', 'Kurs ziołowy (z Rianne van Mierden)', 'Praktyczny dzień aufgussu' ],
      wins:[ { t:'Mistrzostwo świata Aufguss WM 2025 indywidualnie', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'Mistrzostwo świata Aufguss WM 2024 w zespole z Whitney Cox', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'Mistrzostwo świata Aufguss WM 2021 w zespole z Rianne van Mierden', src:'https://aufguss-wm.com/wm/world-cup-results/' } ],
      src:[ 'https://aufgusscreations.com/training/', 'https://aufgusscreations.com/about/', 'https://aufgusscreations.com/shop/advanced-aufguss-course-feb/', 'https://aufguss-wm.com/wm/world-cup-results/', 'https://www.tickettailor.com/events/saunamasteruk/2423768' ],
    },
    'Mirah Burmann': {
      topics:'h', role:'Trenerka rytuałów ziołowych, Aufguss Roots', schools:['Aufguss Roots'], www:'https://shop.aufgussroots.de/pages/uber-uns', cover:{ id:90, n:2, what:'miejsce kursu w marcu 2027' },
      lead:'Prowadzi cztery kursy ziołowe Aufguss Roots w 2027 roku: w Bad Hofgastein, Herford, Eibenstock i Kempten. Uczy też o ziołach w brytyjskiej Anadzie.',
      teaches:[ 'Sauna Herbal: kurs podstawowy', 'Rytuały ziołowe i witki' ],
      wins:[ { t:'1. miejsce w rytuale ziołowym w finale światowym Sauna Herbal Cup 2025', src:'https://saunaherbalcup.eu/shc-2025/' }, { t:'3. miejsce łącznie w finale światowym Sauna Herbal Cup 2025', src:'https://saunaherbalcup.eu/shc-2025/' }, { t:'2. miejsce w finale światowym Sauna Herbal Cup 2023', src:'https://eveeno.com/408571457' }, { t:'Tytuł Queen of Herbal Germany 2025', src:'https://shop.aufgussroots.de/pages/uber-uns' } ],
      src:[ 'https://saunaherbalcup.eu/shc-2025/', 'https://shop.aufgussroots.de/pages/uber-uns', 'https://eveeno.com/408571457', 'https://eveeno.com/135363793', 'https://eveeno.com/263434360', 'https://eveeno.com/217080960', 'https://www.anada.co.uk/learn/' ],
    },
    'Izabela Heinevetter': {
      topics:'pr', role:'Trenerka saunamistrzów, Aufguss Roots', schools:['Aufguss Roots'], www:'https://shop.aufgussroots.de/pages/uber-uns', cover:{ id:71, n:1, what:'miejsce kursu we wrześniu 2027' },
      lead:'Należy do zespołu trenerskiego Aufguss Roots i prowadzi kurs dla kobiet 20–22 września 2027 w Kempten. Według strony szkoły pochodzi z Polski.',
      teaches:[ 'Woman Only Level 1, kurs dla kobiet', 'Aufguss i praca ręcznikiem' ],
      wins:[ { t:'Drużynowe mistrzostwo świata 2016, z Łukaszem Dłużniewskim', src:['https://aufguss-wm.com/wm/world-cup-results/','https://shop.aufgussroots.de/pages/uber-uns'] }, { t:'Pięciokrotna mistrzyni Polski (według strony szkoły)', src:'https://shop.aufgussroots.de/pages/uber-uns' }, { t:'Mistrzyni Szwajcarii w aufgussie pokazowym (według strony szkoły)', src:'https://shop.aufgussroots.de/pages/uber-uns' } ],
      src:[ 'https://shop.aufgussroots.de/pages/uber-uns', 'https://eveeno.com/205093530', 'https://aufguss-wm.com/wm/world-cup-results/' ],
    },
    'Robert Heinevetter': {
      topics:'p', role:'Założyciel i szef szkoły Aufguss Roots', schools:['Aufguss Roots'], www:'https://shop.aufgussroots.de/', cover:{ id:53, n:1, what:'miejsce kursów szkoły' },
      lead:'Szkoła Aufguss Roots uczy od 2012 roku, a w 2027 ma kursy w kilku obiektach w Niemczech i w Austrii. Strony kursów przeważnie nie podają, kto poprowadzi dany termin.',
      teaches:[ 'Szkolenia saunamistrzów w szkole Aufguss Roots' ],
      wins:[ { t:'Szkoła podaje ponad 350 szkoleń i ponad 3500 absolwentów', src:'https://shop.aufgussroots.de/pages/academy' } ],
      src:[ 'https://shop.aufgussroots.de/pages/uber-uns', 'https://shop.aufgussroots.de/pages/academy', 'https://eveeno.com/de/event-cal/17022?style=grid&format=embedded', 'https://www.aromen.be/events' ],
    },
    'Mark Zipperle': {
      topics:'pz', role:'Trener saunamistrzów, WIFI Tirol', schools:['WIFI Tirol'], www:'https://www.tirol.wifi.at/aufgussmeister', cover:{ id:90, n:6, what:'miejsce ÖSF Aufguss Masters 2026' },
      lead:'Prowadzi całą czterostopniową ścieżkę saunamistrza w WIFI Tirol. Na 2027 rok ma pięć terminów, najbliższy w marcu.',
      teaches:[ 'Kurs wprowadzający (poziom 1)', 'Aufguss klasyczny (poziom 2)', 'Aufgussy tematyczne (poziom 3)', 'Aufguss pokazowy (poziom 4)' ],
      wins:[ { t:'Mistrz Austrii 2026 w drużynie z Markusem Schatzlem (ÖSF Aufguss Masters)', src:'https://www.saunaforum.at/news/wertung-oesf-aufguss-masters-2026/' }, { t:'2. miejsce indywidualnie w ÖSF Aufguss Masters 2026', src:'https://www.saunaforum.at/news/wertung-oesf-aufguss-masters-2026/' }, { t:'Reprezentant Austrii w zestawieniu Modern Classic Cup 2025', src:'https://aufguss-wm.com/modern-classic-cup/national-competition-results-mcc/' } ],
      src:[ 'https://www.tirol.wifi.at/BBZUSATZ/2627/REF5/kurse/859/85912/Folder%20B%C3%A4derkurse.pdf', 'https://www.tirol.wifi.at/kurs/85909x-einfuehrungskurs-zum-sauna-aufgussmeister-level-1', 'https://www.tirol.wifi.at/859126', 'https://www.tirol.wifi.at/859567', 'https://www.tirol.wifi.at/859577', 'https://aufguss-wm.com/modern-classic-cup/national-competition-results-mcc/' ],
    },
    'Marcel Hetzel': {
      topics:'rza', role:'Uczy w Deutscher Sauna-Bund', schools:['Deutscher Sauna-Bund, Akademie'], www:'https://sauna-bund.de/akademie/', cover:{ id:13, n:5, what:'miejsce The Battle of Gladiators' },
      lead:'W 2027 roku prowadzi trzy szkolenia niemieckiego związku saunowego, wszystkie w Saunapark Siebengebirge w Königswinter.',
      teaches:[ 'Intensywny trening pracy ręcznikiem: podstawy i poziom zaawansowany', 'Olejki eteryczne w saunie' ],
      wins:[ { t:'3. miejsce w The Battle of Gladiators 2024', src:'https://aufguss-wcf.com/index.php/hall-of-fame/' } ],
      src:[ 'https://sauna-bund.de/veranstaltungskalender/', 'https://sauna-bund.de/akademie/' ],
    },
    'Olaf Wimmer': {
      topics:'pr', role:'Trener aufgussu Deutscher Sauna-Bund', schools:['Deutscher Sauna-Bund, Akademie'], www:'https://sauna-bund.de/akademie/', cover:{ id:53, n:6, what:'miejsce szkoleń Sauna-Bund' },
      lead:'Trener aufgussu niemieckiego związku saunowego. W 2027 roku prowadzi cztery szkolenia.',
      teaches:[ 'Kurs saunamistrza', 'Obóz treningowy aufgussu', 'Flaga, ręcznik i wachlarz' ],
      wins:[  ],
      src:[ 'https://sauna-bund.de/veranstaltungskalender/' ],
    },
    'Felix Reschke': {
      topics:'a', role:'Trener aufgussu, szkolenia zapachowe', schools:['LoylyMasters (Aromen)'], www:'https://www.aromen.be/about-us', cover:{ id:53, n:3, what:'miejsce szkolenia w marcu 2027' },
      lead:'W 2027 roku dwa szkolenia: okadzanie w Eibenstock (23–24 marca) i olejki w Herford (13–14 października).',
      teaches:[ 'Okadzanie w saunie', 'Praca z olejkami eterycznymi' ],
      wins:[ { t:'7. miejsce indywidualnie na Aufguss WM 2014', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'Szkoleniowiec i ambasador Aromen w Niemczech', src:'https://www.aromen.be/about-us' } ],
      src:[ 'https://sauna-bund.de/veranstaltungskalender/', 'https://www.badegaerten.de/schulungszentrum.php', 'https://www.aromen.be/about-us' ],
    },
    'Birutė Masiliauskienė': {
      topics:'h', role:'Uczy łaźni litewskiej i pracy witkami', schools:['International Bath Academy'], www:'https://bath.academy/en', cover:{ id:228, n:3, what:'litewska łaźnia w muzeum w Rumšiškės', sample:true },
      lead:'Regularnie uczy łaziebnych: akademia miała w 2026 roku kursy na Litwie, w Norwegii i w Anglii. Najbliższy potwierdzony kurs jest w maju 2027 w Anglii.',
      teaches:[ 'Litewska łaźnia i witki, poziom 1', 'Podstawy zawodu łaziebnego' ],
      wins:[ { t:'Odpowiada za program nauczania International Bath Academy', src:'https://bath.academy/en/about' }, { t:'Ponad 20 lat doświadczenia (według Sauna Master UK)', src:'https://saunamaster.uk/about/' } ],
      src:[ 'https://bath.academy/en/about', 'https://bath.academy/en/teachers', 'https://bath.academy/en/organizacijos/pirties-akademija', 'https://www.tickettailor.com/events/saunamasteruk/2493901' ],
    },
    'Katie Bracher': {
      topics:'p', role:'Założycielka Sauna Master UK, trenerka saunamistrzów', schools:['Sauna Master UK'], www:'https://saunamaster.uk/', cover:{ id:280, n:3, what:'sauna w Edynburgu', sample:true },
      lead:'Prowadzi szkołę z regularnym kalendarzem w Wild Spa Wowo pod Uckfield. Na 2027 rok jest 13 ogłoszonych terminów, część z zaproszonymi trenerami.',
      teaches:[ 'Sauna Master 101', 'Sauna Fusion, kurs podstawowy', 'Obóz saunowy' ],
      wins:[ { t:'Współzałożycielka British Sauna Society', src:'https://saunamaster.uk/about/' }, { t:'Zarząd International Sauna Association 2023–2025', src:'https://saunamaster.uk/about/' } ],
      src:[ 'https://saunamaster.uk/about/', 'https://saunamaster.uk/in-person-training-events/', 'https://www.tickettailor.com/events/saunamasteruk' ],
    },
    'Dezio Vittori': {
      topics:'p', role:'Prowadzi szkołę Aufguss Masters', schools:['Aufguss Masters'], www:'https://aufgussmasters.it/', cover:{ id:147, n:2, what:'sauna pod Mediolanem', sample:true },
      lead:'Prowadzi szkołę działającą od 2022 roku. W 2027 roku ma dwa kursy podstawowe, każdy w dwa weekendy: w Magnano in Riviera i w Rimini.',
      teaches:[ 'Kurs podstawowy saunamistrza' ],
      wins:[ { t:'Ponad 10 lat pracy saunamistrzowskiej (według szkoły)', src:'https://aufgussmasters.it/' }, { t:'Szkoła uznana przez AISA w 2025 roku', src:'https://aisa.it/en/scuole/' } ],
      src:[ 'https://aufgussmasters.it/', 'https://aisa.it/eventi/am-cb-202701/', 'https://aisa.it/eventi/am-cb-202704/', 'https://www.aromen.be/events' ],
    },
    'Massimo Gelli': {
      topics:'p', role:'Kieruje szkołą Aufguss Fusion', schools:['Aufguss Fusion'], www:'https://www.aufgussfusion.it/', cover:{ id:101, n:2, what:'miejsce kursu szkoły' },
      lead:'Kieruje szkołą, która na początku 2027 roku ma trzy kursy podstawowe.',
      teaches:[ 'Kurs podstawowy saunamistrza' ],
      wins:[ { t:'Zwycięstwo w Modern Classic Cup 2025', src:'https://aufguss-wm.com/modern-classic-cup/modern-classic-cup-results/' }, { t:'3. miejsce w Modern Classic Cup 2026', src:'https://aufguss-wm.com/modern-classic-cup/modern-classic-cup-results/' }, { t:'Drużynowe mistrzostwo świata Aufguss WM 2022 (z Simone Mannelli)', src:'https://aufguss-wm.com/wm/world-cup-results/' }, { t:'5. miejsce indywidualnie na Aufguss WM 2026', src:'https://aufguss-wm.com/wm/world-cup-results/' } ],
      src:[ 'https://aisa.it/en/scuole/', 'https://aisa.it/eventi/corso-base-af-2027-01/', 'https://aufguss-wm.com/wm/world-cup-results/', 'https://aufguss-wm.com/modern-classic-cup/modern-classic-cup-results/' ],
    },
    'Francesca Franco': {
      topics:'p', role:'Dyrektorka szkoły Art of Aufguss, trenerka saunamistrzów', schools:['Art of Aufguss'], www:'https://www.artofaufguss-italia.it/', cover:{ id:102, n:7, what:'sauna ziołowa pod Florencją', sample:true },
      lead:'Kieruje szkołą uznaną przez AISA od 2024 roku. Szkoła ma dwa kursy podstawowe w 2027 roku; prowadzących poszczególne kursy strona nie wymienia.',
      teaches:[ 'Kurs podstawowy saunamistrza' ],
      wins:[ { t:'7. miejsce na Sauna WM 2014 (według strony szkoły)', src:'https://www.artofaufguss-italia.it/' }, { t:'2. miejsce we włoskich kwalifikacjach do Sauna WM 2014 (według strony szkoły)', src:'https://www.artofaufguss-italia.it/' } ],
      src:[ 'https://www.artofaufguss-italia.it/', 'https://aisa.it/en/scuole/', 'https://aisa.it/eventi/cb-aof-202703/', 'https://aisa.it/eventi/corso-base-per-aufgussmeister-art-of-aufguss-giugno-2027/' ],
    },
    'Andreas Kofler': {
      topics:'p', role:'Prowadzi szkołę Professional Sauna Coaching', schools:['Professional Sauna Coaching'], www:'https://www.saunacoach.net/', cover:{ id:166, n:1, what:'sauna w Południowym Tyrolu', sample:true },
      lead:'Prowadzi szkołę w Południowym Tyrolu razem z Patrikiem Holzknechtem. Na 2027 rok ma cztery kursy podstawowe, na najbliższy jest już lista oczekujących.',
      teaches:[ 'Kurs podstawowy saunamistrza' ],
      wins:[ { t:'Mistrzostwo świata w aufgussie 2010 (według AISA)', src:'https://aisa.it/en/scuole/' }, { t:'Trzy mistrzostwa Włoch (według AISA)', src:'https://aisa.it/en/scuole/' } ],
      src:[ 'https://aisa.it/en/scuole/', 'https://www.saunacoach.net/', 'https://www.saunacoach.net/kurstermine/' ],
    },
    'Peter Wagner': {
      topics:'p', role:'Kieruje kształceniem w Schweizer Sauna Bund', schools:['Schweizer Sauna Bund'], www:'https://saunabund.ch/', cover:{ id:172, n:1, what:'miejsce kursu' },
      lead:'Prowadzi kurs dyplomowy saunamistrza w Bad Schinznach (9 marca – 12 maja 2027, lista oczekujących).',
      teaches:[ 'Kurs dyplomowy Saunameister:in' ],
      wins:[ { t:'Kieruje kursem dyplomowym saunamistrza SSB', src:'https://saunabund.ch/bildung/lehrgaenge/saunameister/' }, { t:'Prezes Schweizer Sauna Bund', src:'https://saunabund.ch/verband/organisation-vorstand/' } ],
      src:[ 'https://saunabund.ch/verband/organisation-vorstand/', 'https://saunabund.ch/bildung/lehrgaenge/saunameister/' ],
    },
    'Iris Boerman': {
      topics:'pr', role:'Uczy pracy ręcznikiem w VNSWB Academy', schools:['VNSWB Academy', 'Happy Aufguss!'], www:'https://vnswb.nl/academy/', cover:{ id:55, n:5, what:'miejsce Aufguss WM 2023' },
      lead:'Razem z Sereną van der Rijk prowadzi w 2027 roku wszystkie sześć terminów pracy ręcznikiem, a do tego zajęcia z opowieści i układania seansu. Miejsca zajęć będą ogłoszone później.',
      teaches:[ 'Podstawy pracy ręcznikiem', 'Ręcznik pokazowy i rzuty', 'Płynność ruchu i muzyka', 'Opowieść w saunie' ],
      wins:[ { t:'8. miejsce drużynowo w Aufguss WM 2023 (Djuri Reijnen, Shannon Kooistra i Iris Boerman)', src:'https://aufguss-wm.com/wm/world-cup-results/' } ],
      src:[ 'https://vnswb.nl/academy/', 'https://happyaufguss.com/?page_id=31', 'https://aufguss-wm.com/wm/world-cup-results/' ],
    },
    'Djuri Reijnen': {
      topics:'hz', role:'Prowadzi Happy Aufguss!, uczy w VNSWB Academy', schools:['VNSWB Academy', 'Happy Aufguss!'], www:'https://happyaufguss.com/', cover:{ id:55, n:9, what:'miejsce Aufguss WM 2023' },
      lead:'Współtworzy VNSWB Academy i jest wśród prowadzących jej kursy ziołowe w 2027 roku (razem z Dennisem Kokmeijerem). Miejsca zajęć będą ogłoszone później.',
      teaches:[ 'Zioła i rytuały', 'Opowieść w saunie', 'Bezpieczeństwo i praca zespołu saunowego', 'Aufguss pokazowy (Happy Aufguss!)' ],
      wins:[ { t:'8. miejsce drużynowo w Aufguss WM 2023 (Djuri Reijnen, Shannon Kooistra i Iris Boerman)', src:'https://aufguss-wm.com/wm/world-cup-results/' } ],
      src:[ 'https://happyaufguss.com/', 'https://happyaufguss.com/?page_id=36', 'https://vnswb.nl/academy/', 'https://aufguss-wm.com/wm/world-cup-results/' ],
    },
    'Mateusz Kupiński': {
      topics:'p', role:'Szkoleniowiec, Instytut Saunowy', schools:['Instytut Saunowy'], www:'https://www.instytutsaunowy.pl/', cover:{ id:13, n:1, what:'miejsce Aufguss WM 2021' },
      lead:'Według opisu z 2025 roku ponad 13 lat w branży i 8 lat szkoleń. Instytut Saunowy organizuje też zawody Masters of Aufguss (MoA).',
      teaches:[ 'Indywidualny kurs saunamistrza, termin ustalany z uczestnikiem', 'Warsztaty saunamistrzowskie w obiektach, razem z Magdaleną Kupińską' ],
      wins:[ { t:'Mistrz Sauna Cup 2019', src:'https://www.saunowystaw.pl/produkt/warsztat-saunamistrzowski/' }, { t:'Mistrz Polski w kategorii drużynowej i we freestyle’u', src:'https://www.saunowystaw.pl/produkt/warsztat-saunamistrzowski/' }, { t:'2. miejsce solo i 2. miejsce drużynowo w polskich eliminacjach Aufguss WM 2019', src:'https://aufguss-wm.com/wm/national-competitions-results/' }, { t:'7. miejsce drużynowo w Aufguss WM 2021, z Radosławem Sierajem', src:'https://aufguss-wm.com/wm/world-cup-results/' } ],
      src:[ 'https://www.instytutsaunowy.pl/', 'https://www.instytutsaunowy.pl/sklep', 'https://www.saunowystaw.pl/produkt/warsztat-saunamistrzowski/' ],
    },
    'Radosław Pawłowski': {
      topics:'zha', role:'Współtwórca Akademii Saunamistrza', schools:['Akademia Saunamistrza'], www:'https://akademiasaunamistrza.pl/', cover:{ id:181, n:1, what:'miejsce wieczorów saunowych i sesji kosmetycznych' },
      lead:'Uczy, jak dobierać zapach, zioła i kosmetyki do sauny. Prowadzi też firmę Gopher Naturalnie, która zajmuje się bezpieczeństwem surowców kosmetycznych. Otwartych terminów na 2027 rok Akademia jeszcze nie podaje.',
      teaches:[ 'Zapach i aromaterapia w saunie', 'Seanse ziołowe', 'Kosmetyka saunowa' ],
      wins:[],
      src:[ 'https://akademiasaunamistrza.pl/akademia/', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/strefa-neroli' ],
    },
    'Tomasz Barszczewski': {
      topics:'h', role:'Współtwórca Akademii Saunamistrza', schools:['Akademia Saunamistrza'], www:'https://akademiasaunamistrza.pl/', cover:{ id:181, n:1, what:'miejsce pracy na co dzień' },
      lead:'Szkoli saunamistrzów i obsługę stref saun, na co dzień pracuje w Wodnym oKKu w Kędzierzynie-Koźlu, a rezyduje też w Moich Małych Bieszczadach. Otwartych terminów na 2027 rok Akademia jeszcze nie podaje.',   // rezydentura: źródło: Kamil, 23.12.2026
      teaches:[ 'Hammam', 'Seanse ziołowe (herbarium)', 'Szkolenia dla saunamistrzów i pracowników stref saun' ],
      wins:[ { t:'Według Akademii przeszkolił ponad 250 osób', src:'https://akademiasaunamistrza.pl/akademia/' } ],
      src:[ 'https://akademiasaunamistrza.pl/akademia/', 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/strefa-neroli' ],
    },
    'Michał Rzewuski': {
      topics:'pr', role:'Szkoleniowiec PTS, licencja 16/01/2025', schools:['Polskie Towarzystwo Saunowe (PTS)'], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski', cover:{ id:1, n:4, what:'miejsce Turnieju Trzech Saun' },
      lead:'Szkolenia podstawowe prowadzi od 2025 roku. Terminów na 2027 rok jeszcze nie ogłoszono.',
      teaches:[ 'Kursy podstawowe (od 2025)', 'Warsztaty z wachlarza i liści (od 2023)' ],
      wins:[ { t:'2. miejsce w finale finałów Turnieju Trzech Saun 2023', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski' }, { t:'3. miejsce w Mistrzostwach Polski Ośrodków Saunowych 2019', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/michal-rzewuski' ],
    },
    'Arkadiusz Ufnal': {
      topics:'pz', role:'Szkoleniowiec PTS, licencja 4/12/2025', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/arkadiusz-ufnal', cover:{ id:13, n:3, what:'miejsce jego kursu saunamistrza' },
      lead:'Saunamistrz od 2015 roku, znany też jako Arczi Ufi. Zaczynał od kursu w Termach Rzymskich, a obecna licencja szkoleniowca jest z grudnia 2025. Własnego terminu na 2027 rok jeszcze nie ogłosił.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Seanse turniejowe i freestyle', 'Przygotowanie do zawodów: zasady oceniania' ],
      wins:[ { t:'II wicemistrz Polski PTS Classic 2022 (według hotelu Linea Mare)', src:'https://www.lineamare.pl/blog/zdrowie-i-relaks-w-saunie-wywiad-z-ekspertem-arkadiuszem-ufnalem' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/arkadiusz-ufnal', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://www.lineamare.pl/blog/zdrowie-i-relaks-w-saunie-wywiad-z-ekspertem-arkadiuszem-ufnalem' ],
    },
    'Justyna Kazberuk': {
      topics:'ph', role:'Szkoleniowiec PTS, licencja 6/09/2024', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/justyna-kazberuk', cover:{ id:29, n:6, what:'miejsce kursu we wrześniu 2026' },
      lead:'Certyfikat saunamistrza ma od 2021 roku, seanse prowadziła w Redzie i w Sopocie. Ostatni ogłoszony kurs, razem z Szymonem Zaworskim, był w Wanga Sauna & Spa we wrześniu 2026. Daty następnego jeszcze nie ma.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Napary, zioła i herbal', 'Dymy', 'Peeling w łaźni parowej' ],
      wins:[ { t:'2. miejsce w kwalifikacjach Sauna Cup 2026, seans „Black Mirror”', src:'https://saunawanga.pl/sauna-cup-2026-wyniki/' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/justyna-kazberuk', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://saunawanga.pl/produkt/szkolenie-podstawowe-saunamistrza/', 'https://saunawanga.pl/sauna-cup-2026-wyniki/' ],
    },
    'Jakub Wowra': {
      topics:'pz', role:'Szkoleniowiec PTS, licencja 7/09/2024', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jakub-wowra', cover:{ id:24, n:1, what:'jego saunarium' },
      lead:'Seanse prowadzi od 2019 roku, a w Orzeszu ma własne saunarium Gorko SPA. Udostępnia je saunamistrzom do ćwiczeń i podpowiada, co poprawić. Własnego terminu na 2027 rok jeszcze nie ogłosił.',
      teaches:[ 'Szkolenie podstawowe', 'Szkolenie zaawansowane', 'Ćwiczenia w saunie: własny seans pod okiem szkoleniowca i wskazówki' ],
      wins:[ { t:'3. miejsce drużynowo w Mistrzostwach Polski Aufguss 2025, z Moniką Lechowicz', src:'https://aufguss-wm.com/wm/national-competitions-results/' }, { t:'4. miejsce drużynowo w Mistrzostwach Polski Aufguss 2023, z Moniką Lechowicz', src:'https://aufguss-wm.com/wm/national-competitions-results/' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jakub-wowra', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://aufguss-wm.com/wm/national-competitions-results/' ],
    },
    'Jacek Indyka': {
      topics:'pzh', role:'Prezes Polskiego Towarzystwa Saunowego i szkoleniowiec PTS, licencja 12/09/2024', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka', cover:{ id:1, n:7, what:'miejsce finału Turnieju Trzech Saun' },
      lead:'Założyciel Hot Dragon Sauna Team, od 30 listopada 2026 prezes PTS. Z zespołem prowadzi seanse w Nemo w Dąbrowie Górniczej i w saunarium Żerom Park w Sosnowcu. Własnego terminu na 2027 rok jeszcze nie ogłosił.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Witki i bania', 'Seanse show', 'Dymy' ],
      wins:[ { t:'1. miejsce w finale Turnieju Trzech Saun 2024', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka' }, { t:'1. miejsce w konkurencji Relax 2023 w Sommer Residence', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka' }, { t:'2. miejsce w Banya Cup 2023 i 2018 w Sommer Residence', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka' }, { t:'3. miejsce w finale Turnieju Trzech Saun 2019', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/jacek-indyka', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://polskietowarzystwosaunowe.pl/aktualnosci/nowy-zarzad-pts-co-sie-zmienia-i-co-dalej' ],
    },
    'Hatem Mhadhbi': {
      topics:'pz', role:'Szkoleniowiec PTS, licencja 15/01/2025', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi', cover:{ id:20, n:7, what:'tu przygotowywał do zawodów' },
      lead:'Certyfikat PTS ma od 2020 roku. W Suntago przygotował kilka osób do startów w PTS Classic, PTS Freestyle i Sauna Cup. Własnego terminu na 2027 rok jeszcze nie ogłosił.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Praca z muzyką i choreografią', 'Modern Classic' ],
      wins:[ { t:'2. miejsce drużynowo i 4. indywidualnie w Sauna Cup 2024', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi' }, { t:'6. miejsce w PTS Classic 2024', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi' }, { t:'7. miejsce indywidualnie i 8. drużynowo w Mistrzostwach Polski Saunamistrzów 2024', src:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi' }, { t:'13. miejsce w Aufguss WM Play Offs 2024', src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi', 'https://sen.infinit.cz/en/play-off-2024' ] } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/hatem-mhadhbi', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://sen.infinit.cz/en/play-off-2024' ],
    },
    'Monika Lechowicz': {
      topics:'pr', role:'Szkoleniowiec PTS, licencja 18/07/2025', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/monika-lechowicz', cover:{ id:27, n:3, what:'jedno z miejsc, w których prowadziła seanse' },
      lead:'Saunamistrzyni od 2020 roku. Prowadziła seanse między innymi w HOT SPOT w Krakowie, Gorko SPA w Orzeszu i w Termach Rzymskich. Własnego terminu na 2027 rok jeszcze nie ogłosiła.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Warsztaty z machania ręcznikiem' ],
      wins:[ { t:'3. miejsce drużynowo w Mistrzostwach Polski Aufguss 2025, z Jakubem Wowrą', src:'https://aufguss-wm.com/wm/national-competitions-results/' }, { t:'4. miejsce drużynowo w Mistrzostwach Polski Aufguss 2023, z Jakubem Wowrą', src:'https://aufguss-wm.com/wm/national-competitions-results/' } ],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/monika-lechowicz', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy', 'https://aufguss-wm.com/wm/national-competitions-results/' ],
    },
    'Joanna Witerska': {
      topics:'pzrha', role:'Szkoleniowiec PTS, licencja 20/06/2026', schools:[ 'Polskie Towarzystwo Saunowe (PTS)' ], www:'https://polskietowarzystwosaunowe.pl/szkoleniowcy/joanna-witerska', cover:{ id:181, n:2, what:'łaźnia parowa', sample:true },
      lead:'Obecna licencja szkoleniowca PTS jest z czerwca 2026. Główne tematy to aromaterapia oraz ceremonie kosmetyczne i peelingowe, a obszar działania to województwo śląskie, Sosnowiec. Własnego terminu na 2027 rok jeszcze nie ma.',
      teaches:[ 'Kurs podstawowy: przygotowanie do egzaminu PTS', 'Seans klasyczny i praca z ręcznikiem', 'Muzyka i atmosfera ceremonii', 'Piec, temperatura, wilgotność i zapach', 'Aromaterapia, zioła, hydrolaty i herbal', 'Ceremonie kosmetyczne i peelingowe w łaźni parowej' ],
      wins:[],
      src:[ 'https://polskietowarzystwosaunowe.pl/szkoleniowcy/joanna-witerska', 'https://polskietowarzystwosaunowe.pl/saunamistrzowie/szkoleniowcy' ],
    },
    'Kim P. Pedersen': {
      topics:'pz', role:'Prowadzi szkołę SaunaAkademiet w Danii', schools:['SaunaAkademiet'], www:'https://saunaakademiet.dk/', cover:{ id:90, n:1, what:'miejsce ÖSF Aufguss Masters 2026' },
      lead:'Prowadzi własną szkołę w Danii. Terminów na 2027 rok jeszcze nie ma na stronie szkoły.',
      teaches:[ 'Kurs podstawowy: jeden dzień dla przyszłych saunamistrzów (po duńsku gusmester)', 'Kurs rozszerzony', 'Klasyczny aufguss (po duńsku saunagus): technika i tradycja', 'Warsztaty dla obiektów i stowarzyszeń' ],
      wins:[ { t:'Organizuje mistrzostwa Danii Saunagus DM i Sauna Herbal Cup Denmark (2018–2023)', src:'https://saunaakademiet.dk/kimppedersen/' } ],
      src:[ 'https://saunaakademiet.dk/', 'https://saunaakademiet.dk/kimppedersen/', 'https://saunaakademiet.dk/kurser/' ],
    },
  },
};
