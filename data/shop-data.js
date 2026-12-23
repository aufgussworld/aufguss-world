/* Sklep aufguss.world (marketplace): sprzedawcy i produkty.
   PRAWDZIWE są produkty Saunowego Stawu (real:true): nazwy, ceny i zdjęcia pochodzą z jego sklepu saunowystaw.pl, stan z dnia `checked`.
   Kupuje się je w sklepie obiektu (link), nie w koszyku portalu. Obiekt nie potwierdził jeszcze sprzedaży przez portal: przed startem zapytać o zgodę.
   Prawdziwy jest też ręcznik SaunaSkillers (Robert Zídek, strona saunaskillers.com). Marki, także Sieraj i DOMIKO: data/shop-brands-data.js.
   Reszta to DANE PRZYKŁADOWE i strony tak je podpisują. W ich opisach nie przypisujemy obiektom i osobom zdań ani faktów, których nie ma w kartach.
   Sprzedawcy: obiekty (objectId z data/objects-data.js) i saunamistrzowie (nazwisko = profil, AW.masterHref).
   Ceny, wysyłka i próg darmowej dostawy w walucie sprzedawcy (currency; bez niej waluta kraju z assets/aw-currency.js: Polska PLN,
   Czechy CZK, Szwajcaria CHF, pozostałe EUR). Każdy sprzedawca wysyła osobno. site = sprzedawca z własnym sklepem, bez wysyłki przez portal (nie ma ship ani returns).
   ZASADA: żadnego alkoholu (wymaga koncesji), kategoria jest zablokowana w regulaminie sprzedawcy.
   photos: ['nazwa' | { n:'nazwa', cap, alt }], pliki <nazwa>.webp i <nazwa>-s.webp (kwadrat na karty) w assets/photos/shop, robi je design-refresh-2026/shop-photos/build.js.
           Nie rysujemy produktów: bez zdjęcia pokazuje się tabliczka z nazwą (AWShop.media).
   ratio: kadr na stronie produktu, domyślnie '4 / 3'.
   variants: [{ name, options:[ 'tekst' | { label, price, stock } ] }], price w opcji nadpisuje cenę bazową. priceTo: górna cena, gdy zależy od wyboru w sklepie obiektu.
   W opcji wariantu: photo = numer zdjęcia (od 0), które pokazuje ten wariant; onsite = zdanie, gdy wariant kupuje się tylko na miejscu.
   price:null = marka nie podaje ceny („Cena w sklepie marki”), poza filtrem ceny i koszykiem. priceNet:true = cena bez podatku. scents:['neroli'] = zapach z data/saunamaster-lists.js.
   stockNote: własny wiersz na karcie produktu zamiast „Kupisz na stronie …”. series (sprzedawca): nazwa własnej serii saunamistrza.
   priceNote: zdanie pod ceną. link + checked: strona produktu w sklepie obiektu i data sprawdzenia ceny. buy: [['etykieta','tekst']] = wiersze sekcji „Zakup”.
   story: { title, text:[], photos:[], link:{ label, href } } = historia produktu pod opisem.
   digital: true = bon wysyłany e-mailem (PDF), bez kosztu wysyłki. */
window.AUFGUSS_SHOP = {
  categories: [
    { id:'odziez', name:'Odzież' },
    { id:'reczniki', name:'Ręczniki i kilty' },
    { id:'czapki', name:'Czapki saunowe' },
    { id:'akcesoria', name:'Akcesoria' },
    { id:'olejki', name:'Olejki i kosmetyki' },
    { id:'bony', name:'Bony' },
  ],

  sellers: [
    { id:'saunowy-staw', type:'obiekt', objectId:2, name:'Saunowy Staw', city:'Leśno', country:'Polska', flag:'pl', currency:'PLN',
      site:'saunowystaw.pl',
      about:'Wełniane czapki po szkoleniu w saunie, hydrolaty z własnej destylacji, sole i zawieszki zapachowe.' },
    { id:'satama', type:'obiekt', objectId:55, name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', currency:'EUR',
      ship:{ days:'3–5 dni roboczych do Polski', carrier:'DHL', cost:6.9, free:80 }, returns:14,
      about:'Szlafroki, kilty, olejki i bony podarunkowe.' },
    { id:'termy-rzymskie', type:'obiekt', objectId:13, name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'1–2 dni robocze', carrier:'InPost Paczkomat, kurier DPD', cost:12.99, free:200 }, returns:14,
      about:'Bony na noce saunowe, czapki i akcesoria z drewna.' },
    { id:'dominika-szoltysek', type:'saunamistrz', name:'Dominika Szołtysek', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–3 dni robocze', carrier:'InPost Paczkomat', cost:11.99, free:150 }, returns:14,
      about:'Olejki do aufguss i kosmetyki do sauny.' },
    { id:'agnieszka-wicherek', type:'saunamistrz', name:'Agnieszka Wicherek', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'3–5 dni roboczych', carrier:'InPost Paczkomat', cost:12.99, free:250 }, returns:14,
      about:'Filcowane czapki i lniane kilty.' },
    { id:'szymon-zaworski', type:'saunamistrz', name:'Szymon Zaworski', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–4 dni robocze', carrier:'kurier DPD', cost:14.99, free:250 }, returns:14,
      about:'Chochle i wachlarze z drewna i skóry.' },
    { id:'robert-zidek', type:'saunamistrz', name:'Robert Zídek', country:'Czechy', flag:'cz', currency:'CZK', series:'SaunaSkillers',
      site:'saunaskillers.com', about:'Ręcznik do aufgussu zespołu SaunaSkillers. Sklep marki jest w przebudowie.' },
    { id:'radoslaw-sieraj', type:'saunamistrz', name:'Radosław Sieraj', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–3 dni robocze', carrier:'InPost Paczkomat', cost:12.99, free:200 }, returns:14,
      about:'Klepsydry, ponczo i drobiazgi na seans.' },
  ],

  products: [
    /* ── Saunowy Staw: prawdziwe produkty ze sklepu obiektu, ceny sprawdzone 23.12.2026 ── */
    { id:'staw-czapka', seller:'saunowy-staw', cat:'czapki', name:'Czapka Saunowego Stawu', price:100, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/czapka-welniana/',
      photos:[
      {"n":"staw-hat-grey","alt":"Stos szarych czapek z haftem obok kolorowych, na ławie sauny"},
      {"n":"staw-hat-pair","alt":"Niebieska i zielona czapka z filcowanej wełny na złotej mozaice"},
      {"n":"staw-hat-sauna","alt":"Dwie kolorowe czapki z filcowanej wełny na ławie sauny"},
      {"n":"staw-hat-words","alt":"Szare czapki z haftami: Wolność, Dobro, Uśmiech"},
      {"n":"staw-hat-training","alt":"Szare i kolorowe czapki saunowe siedzą w dwóch rzędach na ławach sauny","cap":"Szkolenie czapek. Ujęcie złożone przez AI z filmu Saunowego Stawu i zdjęcia sauny Dobri Dëch."},
    ],
      variants:[{ name:'Rodzaj', options:[{ label:'Szara ze słowem od obiektu', price:100, photo:0 }, { label:'Szara z Twoim słowem', price:150, photo:3 }, { label:'Kolorowa, ręcznie robiona', price:250, photo:1, onsite:'Kolorowe czapki kupisz tylko na miejscu, w Leśnie.' }] }],
      specs:[['Materiał','wełna'],['Rozmiary szarych','M (poniżej 56 cm), L (57–60 cm), XL (powyżej 60 cm)'],['Haft','na każdej szarej czapce inne słowo'],['Zawieszenie','pętelka na czubku'],['Pranie','ręczne']],
      buy:[['Szare','Wysyłka gotowych czapek w 1–2 dni robocze. Na czapkę z własnym słowem czeka się około 10 dni.'],['Kolorowe','Tylko na miejscu. Obiekt ich nie wysyła, bo chce, żeby trafiały do osób, które znają Saunowy Staw.']],
      desc:['Czapka chroni głowę przed gorącem, zwłaszcza na górnych ławach. Szare mają wyhaftowane słowo i żadne się nie powtarza. Możesz wziąć gotowe albo wymyślić własne.',
            'Kolorowe powstają ręcznie z filcowanej wełny, każda w innych odcieniach.'],
      story:{ title:'Każda czapka jest po szkoleniu', text:['Zanim czapka trafi do gościa, idzie do nagrzanej sauny. Tam dowiaduje się, jak dbać o głowę swojego przyszłego właściciela i co szeptać mu do ucha.','To tradycja Saunowego Stawu. Czapki siedzą na ławach w równych rzędach, a z okna widać staw.'],
        photos:[{ n:'staw-hat-film-1', alt:'Kolorowe czapki na ławach w rogu sauny' }, { n:'staw-hat-film-2', alt:'Dwa rzędy szarych czapek na ławach sauny' }, { n:'staw-hat-film-3', alt:'Dwie szare czapki z haftami: Bądź przy mnie, Bądź obok' }],
        cap:'Kadry z filmu Saunowego Stawu, czerwiec 2026', link:{ label:'Zobacz film na Facebooku', href:'https://www.facebook.com/reel/2816239322053244' } } },
    { id:'staw-zawieszka', gift:true, seller:'saunowy-staw', cat:'akcesoria', name:'Zawieszka zapachowa', price:50, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/zawieszka/', ratio:'1 / 1',
      photos:[{ n:'staw-hanger', alt:'Okrągła zawieszka z drewna z logo Saunowego Stawu, w tle zimowa łąka' }],
      specs:[['Gdzie','samochód, garderoba, dom, biuro'],['Zapach','do wyboru z około 100 olejków eterycznych'],['Użycie','wielorazowa, wystarczy kilka kropli olejku']],
      desc:['Kawałek Saunowego Stawu do samochodu albo szafy. Przy zakupie wybierasz olejek, a obiekt nasącza nim zawieszkę.',
            'Gdy zapach osłabnie, dodajesz kilka kropli dowolnego olejku eterycznego i zawieszka działa dalej.'] },
    { id:'staw-hydrolat', gift:true, seller:'saunowy-staw', cat:'olejki', name:'Hydrolat z własnej destylacji, 100 ml', price:25, priceTo:35, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/hydrolaty-popularne/', ratio:'1 / 1',
      photos:[{ n:'staw-hydrosol', alt:'Ciemna butelka z atomizerem i etykietą Hydrolat Saunowego Stawu, na sianie' }],
      specs:[['Zapachy','lawenda, mięta pieprzowa, melisa, rozmaryn, szałwia, tymianek, rumianek, róża damasceńska'],['Pojemność','100 ml'],['Skład','destylat z roślin, bez dodatków'],['Zestaw','dowolne 10 butelek za 300 zł']],
      priceNote:'Róża damasceńska 25 zł, pozostałe zapachy 35 zł.',
      desc:['Hydrolat to woda, która zostaje po destylacji roślin parą. Pachnie łagodniej niż olejek eteryczny.',
            'Saunowy Staw destyluje je sam. Osobno sprzedaje unikatowe hydrolaty zielarskie i zestaw pięciu butelek na saunowy piec.'] },
    { id:'staw-dyfuzor', gift:true, seller:'saunowy-staw', cat:'akcesoria', name:'Dyfuzor olejków z logo Saunowego Stawu', price:280, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/dyfuzor/', ratio:'1 / 1',
      photos:[{ n:'staw-diffuser-2', alt:'Okrągły i prostokątny dyfuzor obok siebie' }, { n:'staw-diffuser-1', alt:'Prostokątny dyfuzor z drewna ze szklaną kolbą i logo Saunowego Stawu' }, { n:'staw-diffuser-3', alt:'Prostokątny dyfuzor z drewna, widok z przodu' }, { n:'staw-diffuser-4', alt:'Okrągły dyfuzor z drewna ze smukłą szklaną kolbą' }],
      variants:[{ name:'Kształt', options:[{ label:'Okrągły, na kabel', price:280, photo:3 }, { label:'Prostokątny, bezprzewodowy', price:300, photo:1 }] }],
      specs:[['W cenie','olejek 11 ml do wyboru'],['Zasilanie','prostokątny ma akumulator, okrągły musi być podłączony do prądu'],['Edycja','limitowana']],
      desc:['Rozprowadza po pokoju zapach olejku eterycznego. Ma drewnianą podstawę i szklaną kolbę.',
            'Do każdego dyfuzora dostajesz olejek 11 ml, także z lawendy destylowanej na miejscu. Wybrany zapach wpisujesz w uwagach do zamówienia.'] },
    { id:'staw-sol', gift:true, seller:'saunowy-staw', cat:'olejki', name:'Sól peelingowa, 120 g', price:13, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/sol-peelingowa/', ratio:'1 / 1',
      photos:[{ n:'staw-salt-scrub', alt:'Trzy słoiczki soli peelingowej Saunowego Stawu z odręcznie wpisanym zapachem' }],
      variants:[{ name:'Zapach', options:[{ label:'Lawenda', price:15 }, { label:'Cytryna', price:15 }, { label:'Pomarańcza', price:15 }, { label:'Cynamon i jabłko', price:15 }, { label:'Bez zapachu', price:13 }, { label:'Róża', price:15, stock:0 }] }],
      specs:[['Masa','120 g'],['Opakowanie','szklany słoiczek']],
      desc:['Sól do peelingu ciała między seansami.','Do łaźni parowej przesyp ją do papierowego kubeczka, bo szkła się tam nie wnosi.'] },
    { id:'staw-recznik', gift:true, seller:'saunowy-staw', cat:'reczniki', name:'Ręcznik saunamistrza ToWell albo Romana', price:180, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/recznik-towell/',
      photos:[{ n:'staw-towel-2', alt:'Złożony biały ręcznik z haftem Saunowy Staw na drewnianej ławie' }, { n:'staw-towel-1', alt:'Biały ręcznik z haftami ToWell i Saunowy Staw' }, { n:'staw-towel-3', alt:'Róg białego ręcznika z haftem Saunowy Staw' }, { n:'staw-towel-4', alt:'Złożony biały ręcznik z haftem ToWell' }],
      variants:[{ name:'Model', options:[{ label:'ToWell 100×80 cm', price:200 }, { label:'Romana 90×65 cm', price:180 }] }],
      specs:[['Pochodzenie','oryginalne, z Holandii'],['Szycie','złożony na pół, dwie krawędzie zszyte, dwie otwarte'],['Haft','logo Saunowego Stawu']],
      desc:['Ręcznik do pracy przy piecu. Jest złożony na pół i zszyty tak, żeby dobrze niósł powietrze.','Romana jest mniejsza, do niedużych saun.'] },
    { id:'staw-ponczo', seller:'saunowy-staw', cat:'odziez', name:'Ponczo saunowe z kapturem', price:250, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/ponczo/', ratio:'1 / 1',
      photos:[{ n:'staw-poncho-1', alt:'Granatowe i jasne ponczo z kapturem na ścianie z desek' }, { n:'staw-poncho-2', alt:'Jasne ponczo z kapturem i kieszenią' }, { n:'staw-poncho-3', alt:'Haft Saunowy Staw by Instytut Saunowy na jasnym ponczu' }, { n:'staw-poncho-4', alt:'Haft Saunowy Staw by Instytut Saunowy na granatowym ponczu' }],
      specs:[['Krój','luźny, z kapturem i kieszenią'],['Haft','logo Saunowego Stawu'],['Materiał i rozmiar','obiekt ich nie podaje, zapytaj przed zakupem']],
      desc:['Zakładasz je zaraz po wyjściu z sauny i idziesz z herbatą do strefy relaksu albo na dwór.'] },
    { id:'staw-hammam', seller:'saunowy-staw', cat:'reczniki', name:'Hammam, lekki ręcznik z bawełny', price:100, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/pareo/', ratio:'1 / 1',
      photos:[{ n:'staw-hammam-1', alt:'Cztery kolorowe ręczniki hammam z frędzlami przewieszone przez belkę' }, { n:'staw-hammam-2', alt:'Zielony ręcznik hammam rozłożony na ławie sauny' }, { n:'staw-hammam-3', alt:'Złożone ręczniki hammam z frędzlami' }, { n:'staw-hammam-4', alt:'Wzór w liście na zielonym ręczniku hammam' }],
      specs:[['Materiał','bawełna'],['Wypożyczenie na miejscu','20 zł']],
      desc:['Zajmuje tyle miejsca co ręcznik z mikrofibry, ale jest z bawełny, więc nadaje się do sauny. Możesz się nim owinąć albo usiąść na nim na ławie.'] },
    { id:'staw-szlafrok', seller:'saunowy-staw', cat:'odziez', name:'Miękki szlafrok', price:280, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/szlafrok/', ratio:'1 / 1',
      photos:[{ n:'staw-robe-1', alt:'Cztery szlafroki w odcieniach niebieskiego i zielonego na ścianie z desek' }, { n:'staw-robe-2', alt:'Niebieski i zielony szlafrok z bliska' }, { n:'staw-robe-3', alt:'Szlafroki z kapturem na wieszakach pod dachem' }],
      specs:[['Rozmiary i kolory','L zielony, XL niebieski, XXL czerwony (nie ma go na zdjęciach)'],['Materiał','obiekt go nie podaje, zapytaj przed zakupem'],['Wypożyczenie na miejscu','40 zł']],
      buy:[['Rozmiar','Wpisz go w komentarzu do zamówienia.']],
      desc:['Na chłodne dni i przejścia między saunami. Możesz go kupić albo wypożyczyć na czas wizyty.'] },
    { id:'staw-kubek', gift:true, seller:'saunowy-staw', cat:'akcesoria', name:'Kubek dla saunamaniaka', price:50, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/kubek/', ratio:'1 / 1',
      photos:[{ n:'staw-mug-1', alt:'Czarny kubek z napisem Sauna jest dobra na wszystko' }, { n:'staw-mug-2', alt:'Czarny kubek z rysunkiem i pudełka prezentowe' }, { n:'staw-mug-3', alt:'Czarny kubek z logo Saunowego Stawu' }, { n:'staw-mug-4', alt:'Kilka czarnych kubków z różnymi napisami' }],
      specs:[['Kolor','czarny, w środku zielony'],['Pojemność','obiekt jej nie podaje']],
      desc:['Na herbatę po saunie. Z jednej strony napis, z drugiej logo Saunowego Stawu.'] },
    { id:'staw-butelka', gift:true, seller:'saunowy-staw', cat:'akcesoria', name:'Butelka na wodę, 500 ml', price:30, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/butelka/', ratio:'1 / 1',
      photos:[{ n:'staw-bottle-1', alt:'Dwie zielone butelki z logo Saunowego Stawu na tle desek' }, { n:'staw-bottle-2', alt:'Trzy zielone butelki z logo Saunowego Stawu' }, { n:'staw-bottle-3', alt:'Przezroczysta butelka na pomoście nad stawem' }, { n:'staw-bottle-4', alt:'Zielona butelka leżąca na desce' }],
      specs:[['Materiał','tritan, bez BPA i BPS'],['Pojemność','500 ml'],['Mycie','można w zmywarce'],['Uwaga','nie do napojów gazowanych']],
      desc:['Na wodę w przerwach między seansami. W Saunowym Stawie napełnisz ją za darmo, a potem zabierzesz do pracy albo na wycieczkę.'] },
    { id:'staw-bon', seller:'saunowy-staw', cat:'bony', name:'Elektroniczna karta podarunkowa', price:50, priceTo:1000, digital:true, real:true, checked:'2026-12-23', link:'https://www.saunowystaw.pl/produkt/karta-podarunkowa/',
      photos:[{ n:'staw-gift-card', alt:'Staw z pomostem i drewnianymi budynkami saun', cap:'Saunowy Staw w Leśnie. Obrazek na karcie wybierasz przy zakupie.' }],
      priceNote:'Kwotę wybierasz przy zakupie, od 50 do 1000 zł.',
      specs:[['Ważność','rok od zakupu'],['Nie obejmuje','voucherów i subskrypcji']],
      buy:[['Dostawa','E-mailem na podany adres, po zaksięgowaniu płatności.']],
      desc:['Kartą zapłacisz w sklepie Saunowego Stawu za wejścia, usługi i produkty. Przy zakupie dopisujesz życzenia dla obdarowanej osoby.'] },

    /* ── Satama ── */
    { id:'satama-szlafrok', seller:'satama', cat:'odziez', name:'Szlafrok waflowy', photos:['satama-robe'], price:69, stock:9, added:'2026-11-03',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL',{ label:'XXL', stock:0 }] }],
      specs:[['Materiał','100% bawełna, splot waflowy'],['Długość','ok. 120 cm'],['Pranie','60 °C']],
      desc:['Lekki szlafrok na przejścia między saunami. Splot waflowy szybko schnie.'] },
    { id:'satama-kilt', seller:'satama', cat:'reczniki', name:'Kilt saunowy z frotte, zapięcie na napy', photos:['satama-kilt'], price:34.9, stock:14, added:'2026-10-20',
      variants:[{ name:'Kolor', options:['Antracyt','Piasek'] }],
      specs:[['Materiał','100% bawełna frotte'],['Obwód','regulowany 70–130 cm']],
      desc:['Kilt zamiast ręcznika owiniętego w pasie: nie zsuwa się podczas ceremonii i zostawia wolne ręce.'] },
    { id:'satama-olejki', gift:true, seller:'satama', cat:'olejki', name:'Zestaw olejków do aufguss, 3×10 ml', photos:['satama-oils'], price:24.9, stock:30, added:'2026-12-05',
      specs:[['Zapachy','sosna, brzoza, mięta pieprzowa'],['Pojemność','3×10 ml'],['Dawkowanie','3–5 kropli na 1 l wody']],
      desc:['Trzy zapachy, które łatwo łączyć. Naturalne olejki eteryczne do rozcieńczania w wodzie do polewania pieca.',
            'Nie nakładaj bezpośrednio na skórę ani na kamienie.'] },
    { id:'satama-bon', seller:'satama', cat:'bony', name:'Bon podarunkowy Satama', photos:['satama-voucher'], price:50, stock:999, digital:true, added:'2026-11-15',
      variants:[{ name:'Wartość', options:[{ label:'50 €', price:50 }, { label:'100 €', price:100 }, { label:'150 €', price:150 }] }],
      specs:[['Ważność','3 lata'],['Realizacja','bilety do strefy saun'],['Forma','PDF na e-mail, do wydrukowania na karcie takiej jak na zdjęciu']],
      desc:['Bon wartościowy do wykorzystania w Satama Sauna Resort & Spa. Można go łączyć z innymi bonami.'] },

    /* ── Termy Rzymskie ── */
    { id:'termy-bon-noc', seller:'termy-rzymskie', cat:'bony', name:'Bon na noc saunową w Termach Rzymskich', photos:['termy-night-voucher'], price:290, stock:999, digital:true, added:'2026-12-08',
      specs:[['Ważność','12 miesięcy'],['Obejmuje','jedno wejście na noc saunową, od 18:00'],['Forma','PDF na e-mail, do wydrukowania na karcie takiej jak na zdjęciu']],
      desc:['Wejście na jedną noc saunową. Terminy nocy znajdziesz na karcie obiektu.'] },
    { id:'termy-wiadro', seller:'termy-rzymskie', cat:'akcesoria', name:'Wiadro saunowe 4 l z chochlą, drewno osikowe', photos:['termy-bucket'], price:189, stock:6, added:'2026-09-18',
      specs:[['Materiał','drewno osikowe, wkład z tworzywa'],['Pojemność','4 l'],['Chochla','30 cm']],
      desc:['Wiadro z wkładem, który nie przecieka i nie pęka przy wysychaniu. Chochla jest w zestawie.'] },
    { id:'termy-czapka', seller:'termy-rzymskie', cat:'czapki', name:'Czapka saunowa „Termy Rzymskie”, filc wełniany', photos:['termy-hat'], price:69, stock:0, added:'2026-08-30',
      variants:[{ name:'Kolor', options:['Bordo','Szary'] }],
      specs:[['Materiał','100% wełna, filc'],['Rozmiar','uniwersalny']],
      desc:['Czapka z nazwą obiektu. Teraz wyprzedana, kolejna partia jest w przygotowaniu.'] },

    /* ── Dominika Szołtysek ── */
    { id:'szoltysek-olejek', gift:true, seller:'dominika-szoltysek', cat:'olejki', name:'Olejek do aufguss lawenda i bergamotka', photos:['szoltysek-oil'], price:45, stock:22, added:'2026-11-11',
      variants:[{ name:'Pojemność', options:[{ label:'50 ml', price:45 }, { label:'100 ml', price:79 }] }],
      specs:[['Skład','olejki eteryczne lawendy i bergamotki, emulgator roślinny'],['Dawkowanie','5 ml na 1 l wody']],
      desc:['Zapach na spokojny, wieczorny seans. Rozpuszcza się w wodzie, więc nie zostawia plam na kamieniach.'] },
    { id:'szoltysek-peeling', gift:true, seller:'dominika-szoltysek', cat:'olejki', name:'Peeling solny do sauny, miód i rozmaryn, 300 g', photos:['szoltysek-scrub'], price:49, stock:15, added:'2026-10-08',
      specs:[['Skład','sól morska, miód, olej słonecznikowy, rozmaryn'],['Masa','300 g']],
      desc:['Peeling do nakładania w przerwie między seansami, gdy skóra jest rozgrzana. Spłukać letnią wodą.'] },

    /* ── Agnieszka Wicherek ── */
    { id:'wicherek-czapka', seller:'agnieszka-wicherek', cat:'czapki', name:'Czapka saunowa filcowana ręcznie', photos:['wicherek-hat'], price:99, stock:7, added:'2026-12-03',
      variants:[{ name:'Kolor', options:['Naturalny','Szałwia','Grafit'] }],
      specs:[['Materiał','100% wełna merino, filcowana na mokro'],['Rozmiar','uniwersalny']],
      desc:['Każda czapka filcowana osobno, bez szwów. Odcień może się nieco różnić między sztukami.'] },
    { id:'wicherek-kilt', seller:'agnieszka-wicherek', cat:'reczniki', name:'Kilt lniany z kieszenią', photos:['wicherek-kilt'], price:149, stock:10, added:'2026-11-05',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL'] }, { name:'Kolor', options:['Len','Grafit'] }],
      specs:[['Materiał','100% len'],['Zapięcie','dwa guziki z drewna']],
      desc:['Kilt z kieszenią na klucz do szafki. Len przepuszcza powietrze i szybko schnie po prysznicu.'] },

    /* ── Szymon Zaworski ── */
    { id:'zaworski-chochla', seller:'szymon-zaworski', cat:'akcesoria', name:'Chochla saunowa z jesionu, 40 cm', photos:['zaworski-ladle'], price:59, stock:16, added:'2026-09-25',
      specs:[['Materiał','drewno jesionowe, olejowane'],['Długość','40 cm']],
      desc:['Toczona ręcznie chochla z głęboką czerpaczką. Olejowanie co kilka miesięcy przedłuża życie drewna.'] },
    { id:'zaworski-wachlarz', seller:'szymon-zaworski', cat:'akcesoria', name:'Wachlarz skórzany z dębową rączką', photos:['zaworski-fan'], price:159, stock:4, added:'2026-12-12',
      specs:[['Materiał','skóra bydlęca, dąb'],['Rozpiętość','48 cm']],
      desc:['Cięższy wachlarz do mocnych uderzeń pary w turniejowym stylu. Po seansie przetrzyj skórę i zostaw do wyschnięcia.'] },

    /* ── Robert Zídek ── */
    { id:'zidek-recznik-saunaskillers', seller:'robert-zidek', cat:'reczniki', name:'Ręcznik do aufgussu SaunaSkillers', price:null, real:true, checked:'2026-12-23', link:'https://www.saunaskillers.com/?lang=en',
      priceNote:'Marka nie podaje teraz ceny.', stockNote:'Sklep marki jest w przebudowie',
      photos:[{ n:'../assets/people/robert-zidek/16-product-saunaskillers-towel.webp', alt:'Ręcznik SaunaSkillers z haftowanym logo' }],
      specs:[['Materiał','frotte z bawełny'],['Wymiary','100×150 cm'],['Waga','610 g'],['Projekt i produkcja','Czechy']],
      desc:['Szybko schnie, a czteroczęściowy brzeg daje chwyt 2,6–2,7 cm.'] },

    /* ── Radosław Sieraj ── */
    { id:'sieraj-klepsydra', gift:true, seller:'radoslaw-sieraj', cat:'akcesoria', name:'Klepsydra saunowa 15 minut w drewnianej oprawie', photos:['sieraj-hourglass'], price:79, stock:13, added:'2026-10-11',
      specs:[['Czas','15 minut'],['Materiał','szkło borokrzemowe, osika'],['Montaż','na ścianę, wkręty w zestawie']],
      desc:['Klepsydra odporna na temperaturę w saunie. Pokazuje czas seansu bez zegarka i telefonu.'] },
    { id:'sieraj-ponczo', seller:'radoslaw-sieraj', cat:'odziez', name:'Ponczo saunowe z kapturem, frotte', photos:['sieraj-poncho'], price:189, stock:8, added:'2026-11-26',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL'] }],
      specs:[['Materiał','100% bawełna frotte'],['Długość','do kolan']],
      desc:['Ponczo na wyjście z sauny na zimne powietrze i do przebrania się nad wodą.'] },
  ],
};
