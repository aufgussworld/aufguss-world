/* Wspólny rejestr wpisów na blogu aufguss.world.
   Korzystają z niego: blog.html, post.html, index.html, object.html, account.html, integrations.html i community.js.
   Wpisy z polem demo (własnym albo autora) są wymyślone: zwykły portal ich nie pokazuje, a w podglądzie strony podpisują je „Przykład” (AW.demoTag).
   demo to zdanie, które mówi, co jest wymyślone. Prawdziwy wpis redakcji ma real:true i źródło każdego zdania w refs; innym wpisom nie dodawaj real ani source.
   Zasady treści: fakty o obiektach tylko z ich kart (data/venue-content-data.js), wyniki i terminy turniejów tylko z events-data.js
   i tournaments-data.js albo z podanego źródła. Wymyślone są osoba blogera, jego wrażenia i oceny.
   Pola wpisu:
     cat, date ('D miesiąca RRRR'), author (klucz z AUTHORS), title, lead, body[]
     score, objId, obj     recenzja obiektu; bez objId obiekt nie ma karty w portalu, wtedy country i flag
     photo { src, alt, cap, pos }   zdjęcie na temat, z karty obiektu; bez pola photo wpis ma układ bez zdjęcia
     tour                  id turnieju, którego dotyczy wpis (link pod treścią)
     refs [{ label, href }]  źródła podane pod wpisem
     comments              przykładowe komentarze [{ name, rank, date, text, reactions, replies }]; muszą dotyczyć treści tego wpisu i mieć datę
                           nie wcześniejszą niż wpis. Bez nich pod wpisem jest pusty stan z zaproszeniem. Odpowiedź autora: { venue:true, text }
   Na końcu pliku photo zamienia się w pola photo (adres), photoAlt, photoCap, photoPos, bo adresu w p.photo oczekuje AW.coverOf.
   Docelowo z bazy (CMS). */
(function(){
  const AUTHORS = {
    'wojciech-kadz':{ name:'Wojciech Kadź', type:'Bloger',  href:'blog.html?blog=wojciech-kadz', init:'WK',
      demo:'Autor, jego wrażenia i oceny są wymyślone. Fakty o obiekcie pochodzą z jego karty.' },
    'ilona-brzoza': { name:'Ilona Brzoza', type:'Blogerka', href:'blog.html?blog=ilona-brzoza', init:'IB',
      demo:'Autorka, jej wrażenia i ocena są wymyślone. Wyniki i daty są prawdziwe, źródło jest pod tekstem.' },
    'pts':          { name:'Polskie Towarzystwo Saunowe (PTS)', type:'Partner', href:'blog.html?blog=pts', init:'PTS',
      demo:'Tak może wyglądać blog organizatora. Tego wpisu nie napisało Polskie Towarzystwo Saunowe.' },
    'satama':       { name:'Satama Sauna Resort & Spa', type:'Obiekt', href:'blog.html?blog=satama', init:'SAT',
      demo:'Tak może wyglądać blog obiektu. Tego wpisu nie napisał obiekt, a fakty pochodzą z jego karty.' },
    'redakcja':     { name:'Redakcja aufguss.world', type:'Redakcja', href:null, init:'AW' },   // tylko fakty ze źródłem, więc bez demo
  };

  const V = '../assets/venues/';
  const POSTS = {
    'satama-recenzja':{
      cat:'Recenzja', date:'20 listopada 2026', author:'wojciech-kadz',
      score:'8,8', objId:55, obj:'Satama Sauna Resort & Spa',
      title:'Teatr, w którym aufguss ma fabułę i kostiumy',
      lead:'Sauna na 160 osób, domy z bali w ogrodzie i jezioro, do którego wchodzi się po seansie.',
      photo:{ src:V+'55-1.webp', pos:'50% 68%', alt:'Wnętrze SATAMA-Theater w kolorowym świetle: ławy schodzą z obu stron do sceny, na środku długi murowany piec pełen kamieni', cap:'SATAMA-Theater, sauna na 160 osób' },
      comments:[{ name:'Kasia M.', rank:'rycerz', date:'listopad 2026', text:'Jedziemy w styczniu pierwszy raz. Od czego zacząć: od teatru czy od bani?', reactions:{ thumb:3 }, replies:[{ venue:true, text:'Od bani. Jest spokojniejsza, a na pokaz w teatrze przyjdziecie już rozgrzani.' }] }],
      body:[
        'Satama leży nad jeziorem Scharmützelsee, około godziny jazdy od Berlina. Większość saun stoi w osobnych domach w ogrodzie, więc przez cały dzień chodzi się między nimi po dworze. Mnie to odpowiada, bo każde przejście jest krótkim odpoczynkiem.',
        'Najważniejszy jest SATAMA-Theater. Saunamistrz gra tu przedstawienie z fabułą i w kostiumie, a od czerwca 2026 roku pomaga mu nowe oświetlenie sceniczne. Od poniedziałku do czwartku pokazy są o 14:00 i 17:00, w piątki i soboty cztery razy dziennie, a w niedziele trzy. We wrześniu odbył się tu finał Mistrzostw Świata Aufguss WM 2026.',
        'Kto woli spokojniejszy rytm, ma w czym wybierać. W bani codziennie są seanse z brzozowymi witkami, w Traumzauberbaude saunamistrz opowiada historie, a Maa, chata wkopana w ziemię, grzeje nawet do 120°C. Od września działa też łaźnia parowa Dampfgeflüster z peelingami i maseczkami.',
        'Co warto wiedzieć przed wyjazdem? Wejście gwarantuje tylko rezerwacja online, a w dni wydarzeń bilet dzienny obowiązuje do 19:00. Do basenu wchodzi się bez stroju, w stroju można za to pływać w jeziorze.',
      ],
    },
    'liquidrom-recenzja':{
      cat:'Recenzja', date:'28 maja 2026', author:'wojciech-kadz',
      score:'7,9', obj:'Liquidrom', country:'Niemcy', flag:'de',
      title:'Muzyka pod wodą w środku Berlina',
      lead:'Basen z muzyką pod kopułą i kilka saun. Dobre miejsce, gdy chcesz się wyciszyć.',
      demo:'Autor, jego wrażenia i ocena są wymyślone. Tego obiektu nie ma jeszcze w portalu, dlatego wpis jest bez zdjęcia.',
      body:[
        'Do Liquidromu przychodzi się przede wszystkim dla basenu. Leżysz na słonej wodzie pod kopułą i słuchasz muzyki, którą słychać także pod powierzchnią. Po całym dniu w mieście działa to lepiej niż kawa.',
        'Sauny są tu dodatkiem do basenu, a nie odwrotnie. Trafiłem na spokojny seans bez wielkiego pokazu i dobrze pasował do tego miejsca.',
        'Jeśli szukasz ciszy w centrum miasta, będzie Ci tu dobrze. Jeśli chcesz zobaczyć widowisko z ręcznikami, wybierz inny obiekt.',
      ],
    },
    'termy-rzymskie-recenzja':{
      cat:'Recenzja', date:'5 listopada 2026', author:'wojciech-kadz',
      score:'9,2', objId:13, obj:'Termy Rzymskie',
      title:'Amfiteatr z piecem pośrodku',
      lead:'Arena na około 300 osób, ponad 20 seansów w weekendowy dzień i noce saunowe do drugiej lub trzeciej w nocy.',
      photo:{ src:V+'13-1.webp', pos:'50% 72%', alt:'Wnętrze Colosseum Sauna Arena: rzędy drewnianych ław wokół areny, pośrodku ośmiokątny piec z kamieniami i płaskorzeźbami gladiatorów', cap:'Colosseum Sauna Arena na około 300 osób' },
      comments:[{ name:'Bartek', rank:'giermek', date:'listopad 2026', text:'Oznaczenia mocy w chochlach to świetny pomysł. Za pierwszym razem wybrałem dwie i było w sam raz.', reactions:{ thumb:5 }, replies:[] }],
      body:[
        'Colosseum Sauna Arena w Czeladzi to sauna zbudowana jak amfiteatr. Piec stoi pośrodku, a ławy otaczają go ze wszystkich stron, więc saunamistrz ma publiczność także za plecami. Najlepiej widać to podczas zawodów, bo tutaj odbywa się finał The Battle of Gladiators.',
        'Program jest gęsty: w poniedziałki 9 seansów, w weekendy ponad 20, a repertuar zmienia się co kwartał. Lubię oznaczenia mocy w chochlach. Jedna to łagodny wieczorny seans z lawendą lub melisą, pięć to najmocniejszy w programie, o zapachu śliwowicy.',
        'Arena nie działa bez przerwy. Seanse są tam w piątki od 19 do 21, a w soboty, niedziele i święta od 14 do 21. W tygodniu zostają między innymi Świątynia Saturna z kominkiem i Rzymska Bania z witkami, więc nie ma czego żałować.',
        'Raz lub dwa razy w miesiącu jest noc saunowa, od 18:00 do 2:00 albo 3:00. Kosztuje 290 zł. Całe termy są strefą bez strojów kąpielowych, dobrze to wiedzieć przed pierwszą wizytą.',
      ],
    },
    'loyly-recenzja':{
      cat:'Recenzja', date:'19 czerwca 2026', author:'wojciech-kadz',
      score:'9,0', objId:105, obj:'Löyly Helsinki',
      title:'Dwie sauny, dym i zejście do morza',
      lead:'Fińskie saunowanie bez pokazów: drewno, gorąco i Bałtyk kilka kroków dalej.',
      photo:{ src:V+'105-1.webp', pos:'50% 45%', alt:'Drewniany, ukośnie ukształtowany budynek Löyly z kominami i tarasem na dachu', cap:'Budynek Löyly nad zatoką' },
      body:[
        'W Löyly nie ma ceremonii aufguss, ręczników w powietrzu ani muzyki. Są dwie sauny publiczne, dymna i opalana drewnem, każda na około 20 osób. Reszta zależy od Ciebie i od ludzi, którzy siedzą obok.',
        'Z obu saun wychodzi się na taras, a z tarasu prosto do morza. Kąpać można się przez cały rok, jeśli pozwala na to pogoda. Po saunie dymnej to najkrótsza droga od gorąca do chłodu, jaką znam.',
        'Sauny są mieszane i obowiązuje w nich strój kąpielowy, co po niemieckich i polskich saunariach może zaskoczyć. Bilet jest na dwie godziny, a miejsce lepiej wcześniej zarezerwować.',
        'Kto jedzie po widowisko, ten się zawiedzie. Kto chce zobaczyć, jak saunują Finowie, powinien zacząć właśnie tutaj.',
      ],
    },
    'chocholowskie-recenzja':{
      cat:'Recenzja', date:'8 października 2026', author:'wojciech-kadz',
      score:'8,6', objId:14, obj:'Chochołowskie Termy',
      title:'Tatry za szybą i siedem seansów dziennie',
      lead:'Sauna Widokowa z panoramą gór, a w weekendy Pierońska na 300 osób.',
      photo:{ src:V+'14-1.webp', pos:'50% 55%', alt:'Wnętrze Sauny Widokowej z kamiennymi filarami, piecem i jasnymi ławami, za szklaną ścianą taras z leżakami i panorama Tatr', cap:'Sauna Widokowa' },
      body:[
        'W Saunie Widokowej siada się przodem do Tatr. To proste, a zmienia cały seans, bo wzrok ma gdzie odpocząć. Naparzanie odbywa się tu codziennie o 13, 15, 17 i potem co godzinę aż do 21.',
        'Od piątku do niedzieli od 14:00 działa też Sauna Pierońska na 300 osób, największa na Podhalu. Od niedzieli do czwartku o 16:00 jest ceremonia w łaźni parowej za 15 zł.',
        'Do schładzania są niecki z zimną wodą w środku i na zewnątrz, beczka i grota śnieżna, a do odpoczynku taras z widokiem na góry. Na tarasie spędziłem więcej czasu niż w saunach.',
        'Strefa jest dla dorosłych i beztekstylna: do sauny wchodzi się nago, z ręcznikiem podłożonym pod całe ciało.',
      ],
    },
    'vabali-recenzja':{
      cat:'Recenzja', date:'22 maja 2026', author:'wojciech-kadz',
      score:'8,5', objId:61, obj:'Vabali',
      title:'Balijska wioska niedaleko dworca',
      lead:'Dziesięć saun, ceremonie co godzinę lub co pół godziny i telefon zamknięty w szafce.',
      photo:{ src:V+'61-1.webp', pos:'50% 68%', alt:'Podświetlony basen o zmierzchu otoczony leżakami, wokół piętrowe pawilony z ciemnymi, wygiętymi dachami', cap:'Wioska wokół basenu, wieczorem' },
      comments:[{ name:'Kasia M.', rank:'rycerz', date:'czerwiec 2026', text:'Mnie brak planu w internecie nie przeszkadzał. Zrobiłam zdjęcie tablicy, zanim telefon trafił do szafki.', reactions:{ thumb:4, heart:1 }, replies:[] }],
      body:[
        'Vabali stoi niecałe 500 metrów od dworca głównego w Berlinie, a po kwadransie w środku trudno w to uwierzyć. Drewniane pawilony, ogród i baseny układają się w małą wioskę, a telefon zostaje w szafce.',
        'Saun jest dziesięć, do tego trzy łaźnie parowe. Najbardziej podobała mi się Jiwa, medytacyjna, ze świecami w ścianach i temperaturą około 70°C. Kto woli mocniej, znajdzie w ogrodzie Beji, około 90°C.',
        'Ceremonie zaczynają się co godzinę lub co pół godziny w kilku saunach: z solą, miodem i owocami, ale też medytacyjne i ziołowe. Planu nie ma w internecie, godziny wiszą na tablicach na miejscu. Kto lubi mieć dzień rozpisany, musi się przyzwyczaić.',
        'Cały obiekt jest bez strojów kąpielowych, a poza saunami i basenami nosi się szlafrok. Na weekend warto zarezerwować godzinę wejścia.',
      ],
    },
    'bussloo-recenzja':{
      cat:'Recenzja', date:'8 maja 2026', author:'wojciech-kadz',
      score:'8,4', objId:76, obj:'Thermen Bussloo Wellness & Hotel',
      title:'Szesnaście saun i teatr na 180 osób',
      lead:'W Sauna Theater dwa razy rozegrano mistrzostwa świata. Poza nim panuje cisza.',
      photo:{ src:V+'76-1.webp', pos:'50% 60%', alt:'Wnętrze Sauna Theater: szerokie ławy po obu stronach, kamienny piec pośrodku, ekran i liliowe światło', cap:'Sauna Theater na 180 osób' },
      body:[
        'Sauna Theater w Bussloo ma ścianę LED szeroką na ponad 4,5 metra i miejsce dla 180 osób. W 2022 i 2024 roku odbywały się tu mistrzostwa świata Aufguss WM. Światło i dźwięk robią wrażenie nawet na zwykłym seansie.',
        'Za drzwiami teatru jest zupełnie inaczej. W saunach obowiązuje cisza, tylko w Panoramasaunie wolno cicho rozmawiać. Saun jest szesnaście, od 45 do 100°C, a między nimi duży ogród nad jeziorem.',
        'Najbardziej zapamiętałem słony basen w grocie urządzonej jak meksykańska cenota. W dzień przez otwór w stropie wpada słońce, a wieczorem widać gwiazdy.',
        'Program ceremonii zmienia się codziennie i jest tylko na ekranie na miejscu. Rezerwacja wejścia jest obowiązkowa, a dzieci do 11 lat nie mają wstępu.',
      ],
    },
    'suntago-recenzja':{
      cat:'Recenzja', date:'24 kwietnia 2026', author:'wojciech-kadz',
      score:'8,1', objId:20, obj:'Suntago',
      title:'Seans z widokiem na akwarium',
      lead:'Piętnaście saun i łaźni w parku wodnym, każda z innym pomysłem.',
      photo:{ src:V+'20-1.webp', pos:'50% 78%', alt:'Sauna Akwarium ze schodkowymi drewnianymi ławami i piecem, na wprost ław duże podświetlone akwarium z rybami', cap:'Sauna Akwarium, 100 miejsc' },
      body:[
        'Do Suntago jedzie się zwykle na zjeżdżalnie, a strefa Saunaria jest osobnym światem na 2500 m². Piętnaście saun i łaźni ma tu różne tematy: Wioska Egipska, Rajska Plaża, Łaźnia Turecka i Valhalla w stylu wikingów, rozgrzana do 95°C.',
        'Najwięcej osób mieści Sauna Akwarium, bo aż sto. Siedzi się naprzeciw wielkiego akwarium, a saunamistrz pracuje między ławami i rybami. Nigdzie indziej czegoś takiego nie widziałem.',
        'Seans trwa około 15 minut. Standardowe są w cenie, ale trzeba odebrać bransoletkę, które obsługa wydaje 10 minut przed początkiem. Miejsc jest ograniczona liczba. Seanse premium, na przykład z maską, kosztują 15 zł.',
        'To dobre miejsce na pierwszy raz, zwłaszcza gdy reszta rodziny woli zjeżdżalnie. Do Saunarii wchodzi się od 16 lat.',
      ],
    },
    'aquapalace-recenzja':{
      cat:'Recenzja', date:'2 grudnia 2026', author:'wojciech-kadz',
      score:'8,0', objId:32, obj:'Aquapalace Praha',
      title:'Teatr saunowy co wieczór o 20:00',
      lead:'Cztery światy saun pod Pragą i ceremonie od rana do 22:00.',
      photo:{ src:V+'32-3.webp', pos:'50% 35%', alt:'Saunamistrzyni unosi biały ręcznik podczas ceremonii w fioletowym świetle, goście w tle są rozmyci', cap:'Ceremonia w Srubovej bani' },
      body:[
        'Saunový svět w Čestlicach dzieli się na cztery części: fińską, rzymską, japońską i zewnętrzną. Moja ulubiona to japońska, z zenową sauną i ogrodem na dachu.',
        'Ceremonie toczą się głównie w Srubovej bani z drewna kelo. Zaczynają się o 12, 14, 16 i 18, a o 20:00 jest teatr saunowy, codziennie. W łaźni parowej cztery razy dziennie można zrobić peeling solny.',
        'Na część rytuałów trzeba zapisać się na recepcji saun i dopłacić 80 albo 140 koron. Warto zapytać o to zaraz po wejściu.',
        'W listopadzie odbywa się tu Sauna Herbal Cup, mistrzostwa świata w rytuałach ziołowych. Do saun wchodzi się bez strojów, w prześcieradle, a po 18:00 zostają tylko osoby od 15 lat.',
      ],
    },
    'aqua-dome-recenzja':{
      cat:'Recenzja', date:'27 marca 2026', author:'wojciech-kadz',
      score:'7,8', objId:92, obj:'Aqua Dome',
      title:'Misy z gorącą wodą nad doliną',
      lead:'Dwanaście basenów, ponad 2000 m² strefy saun i góry z każdej strony.',
      photo:{ src:V+'92-1.webp', pos:'30% 60%', alt:'Zimowy zmierzch nad Aqua Dome: parujące misy z wodą termalną i szklana wieża w dolinie', cap:'Misy z wodą termalną o zmierzchu' },
      body:[
        'Aqua Dome w Längenfeld zna się ze zdjęć: okrągłe misy z wodą termalną wiszą nad doliną Ötztal. Na żywo robią jeszcze większe wrażenie, zwłaszcza gdy paruje woda, a w górach leży śnieg.',
        'Strefa saun ma ponad 2000 m², część na świeżym powietrzu i saunabar. Zapamiętałem saunę kamienną i saunę w wąwozie, a po nich lodowate schładzanie z widokiem na Alpy.',
        'O godziny rytuałów i peelingów trzeba pytać w recepcji, w internecie ich nie znalazłem. Dla kogoś, kto planuje dzień według seansów, to niewygodne.',
        'W piątki można zostać dłużej, bo odbywa się wtedy kąpiel przy świetle księżyca. Do saun potrzebna jest dopłata do biletu, a wstęp jest od 15 lat.',
      ],
    },
    'thermae-2000-recenzja':{
      cat:'Recenzja', date:'18 września 2026', author:'wojciech-kadz',
      score:'8,2', objId:75, obj:'Thermae 2000',
      title:'Nowa sauna na wzgórzu w Limburgii',
      lead:'Eir ma 85 miejsc i duże okna, a ceremonie są codziennie w cenie biletu.',
      photo:{ src:V+'75-4.webp', pos:'50% 40%', alt:'Jasna sauna Eir z dużymi oknami na drzewa i wzgórza, saunamistrz macha ręcznikiem obok długiego pieca pełnego kamieni', cap:'Eir, sauna ceremonialna otwarta w sierpniu 2026 roku' },
      body:[
        'Białe piramidy Thermae 2000 widać z daleka, bo stoją na szczycie wzgórza Cauberg nad Valkenburgiem. Pojechałem tam dla nowej sauny Eir, otwartej w sierpniu 2026 roku.',
        'Eir ma 85 miejsc i wysokie okna, więc podczas seansu patrzy się na drzewa. Razem z Infinitum, starszą sauną z panoramą, to dwa miejsca na ceremonie, które odbywają się codziennie i są w cenie biletu.',
        'Wszystkich saun jest jedenaście, między innymi opalana drewnem Tuli i Suola z solnych kamieni. Między seansami można wejść do basenów z wodą termalną z własnego źródła. Przy każdej pełni księżyca jest osobna ceremonia.',
        'Zasady stroju zależą od dnia. We wtorki kostium jest obowiązkowy wszędzie, w czwartki cały obiekt jest bez strojów. Rezerwacja przed wizytą jest obowiązkowa.',
      ],
    },
    'termy-maltanskie-recenzja':{
      cat:'Recenzja', date:'26 sierpnia 2026', author:'wojciech-kadz',
      score:'8,3', objId:9, obj:'Termy Maltańskie',
      title:'Osiemnaście seansów w zwykły dzień',
      lead:'Po przebudowie z czerwca 2026 roku saunarium ma dziewięć saun, sześć łaźni i drugi poziom.',
      photo:{ src:V+'9-2.webp', pos:'50% 62%', alt:'Wnętrze sauny Panorama w kolorowym świetle: długie rzędy ław, obudowany deskami piec, kamienna ściana i dwa ekrany', cap:'Sauna Panorama ze sceną do pokazów' },
      body:[
        'Termy Maltańskie są w mieście, nad jeziorem, i można tu wpaść po pracy. W czerwcu 2026 roku strefa saun urosła o cały poziom: do starszej części doszły Świat Żywiołów i Świat Zmysłów.',
        'Seansów jest dużo, 18 dziennie w tygodniu i 24 w weekend. Są pokazy z muzyką i światłem w saunie Panorama, ale też Pirts z witkami i Hammam. Wybrałem kelo z kominkiem pośrodku i zostałem tam na dwa seanse.',
        'Na seans wpuszcza saunamistrz, a po zamknięciu drzwi nie można dołączyć. Bilet nie gwarantuje miejsca, więc lepiej przyjść wcześniej. Seanse Extra i Premium są dodatkowo płatne, 15 i 30 zł.',
        'Po seansie najlepiej wyjść na Zielony Taras, gdzie są hamaki i leżaki. Strefa jest od 18 lat i bez strojów.',
      ],
    },
    'polska-potega':{
      cat:'Felieton', date:'15 kwietnia 2026', author:'wojciech-kadz',
      title:'Dlaczego w Polsce tak dobrze machają ręcznikiem',
      lead:'Duże sauny, własne mistrzostwa i publiczność, która wie, po co przyszła.',
      demo:'Autor i jego opinie są wymyślone. Wyniki i liczby pochodzą ze strony turniejów i z kart obiektów.',
      photo:{ src:V+'14-2.webp', pos:'50% 45%', alt:'Sauna Pierońska widziana z górnych rzędów: szerokie ławy schodzą do trzech pieców, przed nimi pięcioro saunamistrzów kręci ręcznikami', cap:'Sauna Pierońska w Chochołowskich Termach' },
      body:[
        'Wystarczy spojrzeć na wyniki. W 2018 roku Maciej Piczura i Łukasz Dłużniewski zajęli dwa pierwsze miejsca w mistrzostwach świata Aufguss WM, w 2022 Piczura zdobył tytuł ex aequo z Laurą Lenders, a w 2026 Jarosław Chomka zwyciężył w The Battle of Gladiators.',
        'Pomagają w tym miejsca. Colosseum Sauna Arena w Czeladzi i Sauna Pierońska w Chochołowie mieszczą po około 300 osób. Kto regularnie pracuje przed taką publicznością, ten na zawodach nie boi się pełnych ław.',
        'Drugi powód to zawody w kraju. Mamy mistrzostwa w ceremoniach klasycznych i widowiskowych, puchar i eliminacje w kilku miastach. Jest gdzie zacząć i jest gdzie przegrać, a jedno i drugie uczy.',
        'Trzeci powód siedzi na ławach. Goście wiedzą, czym różni się dobry seans od głośnego, i nagradzają ten pierwszy. Oby tak zostało.',
      ],
    },
    'gladiators-recenzja':{
      cat:'Turnieje', date:'4 marca 2026', author:'ilona-brzoza', tour:'battle-of-gladiators',
      title:'The Battle of Gladiators: pojedynek zamiast kolejki',
      lead:'Dwoje saunamistrzów, trzy rundy i jeden zwycięzca. Taki turniej ogląda się jak mecz.',
      photo:{ src:V+'13-2.webp', pos:'45% 45%', alt:'Dwaj saunamistrzowie z ręcznikami w ruchu przed piecem z płaskorzeźbą SPQR, jeden w stroju gladiatora', cap:'The Battle of Gladiators w Colosseum Sauna Arena' },
      refs:[{ label:'Sauna & Wellness Update, wyniki finału 2026', href:'https://sauna-wellness-update.de/en/2026/03/02/previews-italy-poland-germany-freestyle-championships-wcf-the-battle-of-gladiators-save-the-dates-eventlocations/' }],
      body:[
        'Na większości zawodów saunamistrzowie występują po kolei i czekają na punkty. Tutaj dwoje staje naprzeciw siebie w trzech rundach. Widz od razu porównuje, a po każdej rundzie wie, komu kibicuje.',
        'Finał 2026 odbył się od 25 do 28 lutego w Colosseum Sauna Arena w Czeladzi. Wśród mężczyzn wygrał Jarosław Chomka przed Davidem Zatočilem i Maciejem Piczurą. Wśród kobiet zwyciężyła Misaki Takada, druga była Veronika Švandová, a trzecia Kateřina Kumprechtová.',
        'Arena z piecem pośrodku pasuje do tej formuły, bo zawodników widać z każdej strony. Moja ocena turnieju to 8,6 na 10.',
      ],
    },
    'pts-puchar-tychy':{
      cat:'Turnieje', date:'10 listopada 2026', author:'pts', tour:'puchar-polski-aufguss',
      title:'Puchar Polski PTS Freestyle rozstrzygnięty w Tychach',
      lead:'Wśród kobiet wygrała Dominika Szołtysek, a wśród mężczyzn drugi był Łukasz Dubrawski.',
      photo:{ src:V+'4-1.webp', pos:'50% 62%', alt:'Wnętrze Sauny Daisy: cztery poziomy ław wokół długiego pieca z kamieniami, na ścianach barwne projekcje', cap:'Sauna Daisy w Wodnym Parku Tychy' },
      refs:[{ label:'Wodny Park Tychy', href:'https://www.wodnypark.tychy.pl/aktualnosci/728,podwojny-sukces-naszych-saunamistrzow-w-pucharze-polski-pts-freestyle' }],
      body:[
        'IX Puchar Polski Saunamistrzów w ceremoniach freestyle odbył się 7 i 8 listopada w Saunach Książęcych, w Wodnym Parku Tychy.',
        'W kategorii kobiet zwyciężyła Dominika Szołtysek. W kategorii mężczyzn drugie miejsce zajął Łukasz Dubrawski. Oboje pracują w tyskich saunach, więc startowali przed swoją publicznością.',
      ],
    },
    'pts-classic-zapisy':{
      cat:'Turnieje', date:'2 grudnia 2025', author:'pts', tour:'mp-pts-classic',
      title:'Ruszają zapisy na Mistrzostwa Polski PTS Classic 2026',
      lead:'Dwa turnieje eliminacyjne na Śląsku i finał w Słupsku, 14 i 15 marca 2026 roku.',
      photo:{ src:V+'15-1.webp', pos:'50% 60%', alt:'Wnętrze Sauny Srebrnej: dwa duże piece z kamieniami i długie, wielopoziomowe ławy podświetlone na czerwono', cap:'Sauna Srebrna w Parku Wodnym Tarnowskie Góry' },
      comments:[{ name:'Bartek', rank:'giermek', date:'grudzień 2025', text:'Czy będzie relacja dla osób, które nie mogą przyjechać?', reactions:{ thumb:4 }, replies:[] }],
      body:[
        'Saunamistrzowie i saunamistrzynie mogą już zgłaszać się do Mistrzostw Polski w ceremoniach klasycznych. Do finału prowadzą dwa turnieje eliminacyjne.',
        'Pierwszy odbędzie się 24 i 25 stycznia 2026 roku w Aquadromie w Rudzie Śląskiej, drugi 21 lutego w Parku Wodnym w Tarnowskich Górach.',
        'Finał zaplanowano na 14 i 15 marca 2026 roku w saunarium Parku Wodnego Trzy Fale w Słupsku.',
      ],
    },
    'pts-nowy-ranking':{
      cat:'Społeczność', date:'12 czerwca 2026', author:'pts',
      title:'Jak czytać rangi saunamistrzów w portalu',
      lead:'Dziesięć stopni, od Rookie do Pro Master, liczonych z punktów za turnieje.',
      body:[
        'Przy nazwiskach saunamistrzów zobaczysz w portalu rangę od I do X. Najniższa to Rookie, najwyższa Pro Master.',
        'Ranga rośnie z punktami za turnieje. Portal jest na razie w wersji pokazowej, więc rangi, które w nim widzisz, są przykładowe.',
        'Ranga pomaga gościom i obiektom zorientować się w doświadczeniu saunamistrza. Nie zastępuje jednak seansu, a najlepszą opinię i tak wyrobisz sobie na ławie.',
      ],
    },
    'satama-noc-aufguss':{
      cat:'Wydarzenie', date:'14 grudnia 2026', author:'satama', objId:55,
      title:'Noc aufguss w Satamie: 22 stycznia i 26 lutego',
      lead:'Najpierw „Best of Gieß mein Guss”, miesiąc później „Tysiąc i jedna noc”.',
      photo:{ src:V+'55-5.webp', pos:'50% 60%', alt:'Mokry brukowany plac o zmierzchu między dwoma podświetlonymi domami z bali', cap:'Plac wioski saun: z lewej bania, z prawej Kotona' },
      comments:[{ name:'Kasia M.', rank:'rycerz', date:'grudzień 2026', text:'Czy na noc trzeba rezerwować osobno, jeśli mam bilet dzienny?', reactions:{ thumb:2 }, replies:[{ venue:true, text:'Tak. W dni wydarzeń bilet dzienny obowiązuje do 19:00.' }] }],
      body:[
        'Po sylwestrze w programie są dwie noce saunowe. 22 stycznia 2027 roku odbędzie się „Best of Gieß mein Guss”: saunamistrzowie grają najlepsze pokazy pożyczone od kolegów z zespołu. 26 lutego czeka Was „Tysiąc i jedna noc”.',
        'Zasady wstępu są proste: wejście gwarantuje tylko rezerwacja online, a w dni wydarzeń zwykły bilet dzienny obowiązuje do 19:00. Szczegóły i ceny biletów na noc podaje obiekt na swojej stronie.',
        'Zabierz ręcznik i szlafrok albo wypożycz je na miejscu, za 5 i 7 euro.',
      ],
    },
    'satama-nowa-sauna':{
      cat:'Obiekt', date:'25 września 2026', author:'satama', objId:55,
      title:'Dampfgeflüster, nowa łaźnia parowa w Satamie',
      lead:'Około 45°C, a w programie peelingi i maseczki.',
      photo:{ src:V+'55-4.webp', pos:'50% 52%', alt:'Owalne wnętrze łaźni parowej: falista ława w kamiennych płytach podświetlona od spodu, pomarańczowe i fioletowe światło pod sufitem', cap:'Łaźnia parowa Dampfgeflüster' },
      body:[
        'We wrześniu 2026 roku do siedmiu saun w ogrodzie dołączyła łaźnia parowa Dampfgeflüster. Ma około 45°C, więc jest dobra na początek dnia albo na przerwę między mocniejszymi saunami.',
        'W środku odbywają się peelingi i maseczki. Potem można się schłodzić w grocie lodowej, pod natryskiem w ogrodzie, a jeśli pozwala na to pogoda, także w jeziorze Scharmützelsee.',
      ],
    },
    'satama-letni-program':{
      cat:'Ceremonie', date:'30 czerwca 2026', author:'satama', objId:55,
      title:'Nowe światła w SATAMA-Theater i godziny pokazów',
      lead:'Sprawdź, o której przyjść na pokaz w teatrze i na seans w bani.',
      photo:{ src:V+'55-1.webp', pos:'50% 68%', alt:'Wnętrze SATAMA-Theater w kolorowym świetle: ławy schodzą z obu stron do sceny, na środku długi murowany piec pełen kamieni', cap:'SATAMA-Theater' },
      body:[
        'Od czerwca 2026 roku teatr ma nowe oświetlenie sceniczne. Pokazy odbywają się od poniedziałku do czwartku o 14:00 i 17:00, w piątki i soboty cztery razy dziennie, a w niedziele trzy razy.',
        'W bani codziennie są seanse z brzozowymi witkami i wieczorne okadzanie. W Traumzauberbaude jest spokojniej, bo saunamistrz opowiada tam historie.',
      ],
    },
    'zidek-mistrz-swiata':{
      cat:'Turnieje', date:'23 grudnia 2026', author:'redakcja', real:true, tour:'aufguss-wm',
      title:'Aufguss WM 2026: złoto dla Niedermaira, Róbert Židek trzeci',
      lead:'Židek ma w Aufguss WM dwa tytuły solo i jeden drużynowy. Tym razem lepszy był Michael Niedermair.',
      photo:{ src:V+'55-8.webp', pos:'50% 60%', alt:'Drewniany pomost nad spokojną wodą jeziora Scharmützelsee, z prawej SATAMA-Theater z przeszklonym piętrem', cap:'Satama nad jeziorem Scharmützelsee, miejsce finału. Z prawej budynek teatru' },
      refs:[{ label:'wyniki na stronie Aufguss WM', href:'https://aufguss-wm.com/wm/world-cup-results/' }, { label:'Sauna News o czterech mistrzostwach 2026', href:'https://www.saunanews.com/article/aufguss-four-world-championships-2026-champions' }],
      body:[
        'W finale Mistrzostw Świata Aufguss WM, który odbył się 14–20 września 2026 roku w Satamie, wśród solistów wygrał Michael Niedermair z Włoch (598,5 punktu). Drugi był Andrei Serban z Rumunii (584,5), a trzeci Róbert Židek z Czech (576).',
        'Židek zdobył tytuł mistrza świata solo w 2021 i 2023 roku, a w 2025 wygrał w drużynie z Barborą Brožovą i Gáborem Tapolcaiem. W 2026 tytuł drużynowy wywalczyli Barbora Brožová i Hendrik Bißlich.',
        'Aufguss WM to tylko jedne z czterech mistrzostw świata w saunie. Na stronie turniejów wyjaśniamy, czym różnią się od The Battle of Gladiators, Modern Classic Cup i Sauna Herbal Cup.',
      ],
    },
  };

  // wpis nie może mieć daty z przyszłości: data późniejsza niż dzisiaj zamienia się na dzisiejszą (czas lokalny, tak jak AW.todayISO)
  const M = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const now = new Date(), today = now.getFullYear()*10000 + (now.getMonth()+1)*100 + now.getDate();
  Object.values(POSTS).forEach(p => {
    const [d, m, y] = p.date.split(' ');
    if(Number(y)*10000 + (M.indexOf(m)+1)*100 + Number(d) > today) p.date = `${now.getDate()} ${M[now.getMonth()]} ${now.getFullYear()}`;
    p.demo = p.demo || (AUTHORS[p.author]||{}).demo || '';
    const f = p.photo; if(f) Object.assign(p, { photo:f.src, photoAlt:f.alt, photoCap:f.cap, photoPos:f.pos });
  });

  window.AUFGUSS_POST_AUTHORS = AUTHORS;
  window.AUFGUSS_POSTS = POSTS;
})();
