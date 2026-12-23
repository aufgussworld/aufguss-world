/* Sklep aufguss.world (marketplace): sprzedawcy i produkty. DANE PRZYKŁADOWE, strony tak je podpisują.
   Prawdziwe obiekty i osoby nie zgłosiły jeszcze żadnych produktów, dlatego w opisach nie przypisujemy im zdań ani faktów, których nie ma w kartach.
   Sprzedawcy: obiekty (objectId z data/objects-data.js) i saunamistrzowie (nazwisko = profil, AW.masterHref).
   Ceny, wysyłka i próg darmowej dostawy w walucie sprzedawcy (currency; bez niej waluta kraju z assets/aw-currency.js: Polska PLN,
   Czechy CZK, Szwajcaria CHF, pozostałe EUR). Każdy sprzedawca wysyła osobno.
   ZASADA: żadnego alkoholu (wymaga koncesji), kategoria jest zablokowana w regulaminie sprzedawcy.
   art: rysunek rodzaju produktu z jednego zestawu w assets/aw-shop.js (ART). Bon nie ma art, dostaje własną tabliczkę.
   photos: zdjęcia sprzedawcy, pełna ścieżka do pliku. Nazwy demo-* to tylko zapas dla slajdu na stronie głównej (index.html), AWShop.media ich nie pokazuje.
   variants: [{ name, options:[ 'tekst' | { label, price, stock } ] }], price w opcji nadpisuje cenę bazową.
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
      ship:{ days:'2–3 dni robocze', carrier:'InPost Paczkomat, kurier DPD', cost:14.99, free:250 }, returns:14,
      about:'Odzież i ręczniki z logo obiektu oraz bony podarunkowe do strefy saun.' },
    { id:'satama', type:'obiekt', objectId:55, name:'Satama Sauna Resort & Spa', city:'Wendisch Rietz', country:'Niemcy', flag:'de', currency:'EUR',
      ship:{ days:'3–5 dni roboczych do Polski', carrier:'DHL', cost:6.9, free:80 }, returns:14,
      about:'Szlafroki, kilty, olejki i bony podarunkowe do ogrodu saun.' },
    { id:'termy-rzymskie', type:'obiekt', objectId:13, name:'Termy Rzymskie', city:'Czeladź', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'1–2 dni robocze', carrier:'InPost Paczkomat, kurier DPD', cost:12.99, free:200 }, returns:14,
      about:'Gospodarz The Battle of Gladiators. Bony na noce saunowe, czapki i akcesoria z drewna.' },
    { id:'maciej-piczura', type:'saunamistrz', name:'Maciej Piczura', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'3–4 dni robocze', carrier:'InPost Paczkomat', cost:12.99, free:300 }, returns:14,
      about:'Mistrz Świata Aufguss WM z 2018 i 2022 roku. Ręczniki, wachlarze i bony na trening.' },
    { id:'dominika-szoltysek', type:'saunamistrz', name:'Dominika Szołtysek', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–3 dni robocze', carrier:'InPost Paczkomat', cost:11.99, free:150 }, returns:14,
      about:'Olejki do aufguss i kosmetyki do sauny.' },
    { id:'agnieszka-wicherek', type:'saunamistrz', name:'Agnieszka Wicherek', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'5–7 dni roboczych (szyte na zamówienie)', carrier:'InPost Paczkomat', cost:12.99, free:250 }, returns:14,
      about:'Ręcznie filcowane czapki i lniane kilty, szyte w krótkich seriach.' },
    { id:'szymon-zaworski', type:'saunamistrz', name:'Szymon Zaworski', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–4 dni robocze', carrier:'kurier DPD', cost:14.99, free:250 }, returns:14,
      about:'Chochle i wachlarze z drewna i skóry, wykonywane we własnym warsztacie.' },
    { id:'robert-zidek', type:'saunamistrz', name:'Robert Zídek', country:'Czechy', flag:'cz', currency:'CZK',
      ship:{ days:'4–6 dni roboczych do Polski', carrier:'Packeta', cost:150, free:1750 }, returns:14,
      about:'Mistrz Świata Aufguss WM solo z 2021 i 2023 roku, w 2025 także w drużynie. Ręczniki pokazowe i zestawy olejków.' },
    { id:'radoslaw-sieraj', type:'saunamistrz', name:'Radosław Sieraj', country:'Polska', flag:'pl', currency:'PLN',
      ship:{ days:'2–3 dni robocze', carrier:'InPost Paczkomat', cost:12.99, free:200 }, returns:14,
      about:'Praktyczne rzeczy do sauny: klepsydry, ponczo i drobiazgi na seans.' },
  ],

  products: [
    /* ── Saunowy Staw ── */
    { id:'staw-bluza', seller:'saunowy-staw', cat:'odziez', name:'Bluza z kapturem „Saunowy Staw”', art:'bluza', price:219, stock:18, added:'2026-11-28',
      variants:[{ name:'Rozmiar', options:['S','M','L','XL','XXL'] }, { name:'Kolor', options:['Grafit','Mech'] }],
      specs:[['Materiał','80% bawełna organiczna, 20% poliester'],['Gramatura','320 g/m²'],['Krój','unisex, luźny']],
      desc:['Gruba bluza na drogę z sauny do domu. Wyszywane logo na piersi, kieszeń kangurka i kaptur podszyty bawełną.',
            'Szyta w krótkiej serii.'] },
    { id:'staw-czapka', seller:'saunowy-staw', cat:'czapki', name:'Czapka saunowa z filcu, haft „Staw”', art:'czapka', price:79, stock:25, added:'2026-10-14',
      variants:[{ name:'Kolor', options:['Szary melanż','Naturalny'] }],
      specs:[['Materiał','100% wełna owcza, filc 4 mm'],['Rozmiar','uniwersalny, 56–60 cm']],
      desc:['Klasyczna czapka saunowa chroni głowę przed przegrzaniem w górnych ławach. Wełna nie nagrzewa się i szybko schnie.',
            'Po seansie wypłucz w letniej wodzie i susz na płasko.'] },
    { id:'staw-recznik', seller:'saunowy-staw', cat:'reczniki', name:'Ręcznik saunowy 80×200, bawełna frotte', art:'recznik', price:129, stock:40, added:'2026-09-02',
      variants:[{ name:'Kolor', options:['Grafit','Len'] }],
      specs:[['Materiał','100% bawełna frotte'],['Wymiary','80×200 cm'],['Gramatura','500 g/m²']],
      desc:['Długi ręcznik, który mieści się na całej ławie. Gęste frotte dobrze chłonie wodę.'] },
    { id:'staw-bon', seller:'saunowy-staw', cat:'bony', name:'Bon podarunkowy do strefy saun', price:100, stock:999, digital:true, added:'2026-12-01',
      variants:[{ name:'Wartość', options:[{ label:'100 zł', price:100 }, { label:'200 zł', price:200 }] }],
      specs:[['Ważność','12 miesięcy od zakupu'],['Forma','PDF z kodem, wysyłany e-mailem']],
      desc:['Bon na wejście do strefy saun. Kwotę odliczasz od ceny biletu.',
            'Dobry prezent: w uwagach do zamówienia możesz wpisać dedykację.'] },

    /* ── Satama ── */
    { id:'satama-szlafrok', seller:'satama', cat:'odziez', name:'Szlafrok waflowy', art:'szlafrok', price:69, stock:9, added:'2026-11-03',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL',{ label:'XXL', stock:0 }] }],
      specs:[['Materiał','100% bawełna, splot waflowy'],['Długość','ok. 120 cm'],['Pranie','60 °C']],
      desc:['Lekki szlafrok na przejścia między saunami. Splot waflowy szybko schnie.'] },
    { id:'satama-kilt', seller:'satama', cat:'reczniki', name:'Kilt saunowy z frotte, zapięcie na napy', art:'kilt', price:34.9, stock:14, added:'2026-10-20',
      variants:[{ name:'Kolor', options:['Antracyt','Piasek'] }],
      specs:[['Materiał','100% bawełna frotte'],['Obwód','regulowany 70–130 cm']],
      desc:['Kilt zamiast ręcznika owiniętego w pasie: nie zsuwa się podczas ceremonii i zostawia wolne ręce.'] },
    { id:'satama-olejki', seller:'satama', cat:'olejki', name:'Zestaw olejków do aufguss, 3×10 ml', art:'olejki', price:24.9, stock:30, added:'2026-12-05',
      specs:[['Zapachy','sosna, brzoza, mięta pieprzowa'],['Pojemność','3×10 ml'],['Dawkowanie','3–5 kropli na 1 l wody']],
      desc:['Trzy zapachy, które łatwo łączyć. Naturalne olejki eteryczne do rozcieńczania w wodzie do polewania pieca.',
            'Nie nakładaj bezpośrednio na skórę ani na kamienie.'] },
    { id:'satama-bon', seller:'satama', cat:'bony', name:'Bon podarunkowy Satama', price:50, stock:999, digital:true, added:'2026-11-15',
      variants:[{ name:'Wartość', options:[{ label:'50 €', price:50 }, { label:'100 €', price:100 }, { label:'150 €', price:150 }] }],
      specs:[['Ważność','3 lata'],['Realizacja','bilety do strefy saun'],['Forma','PDF, wysyłany e-mailem']],
      desc:['Bon wartościowy do wykorzystania w Satama Sauna Resort & Spa. Można go łączyć z innymi bonami.'] },

    /* ── Termy Rzymskie ── */
    { id:'termy-bon-noc', seller:'termy-rzymskie', cat:'bony', name:'Bon na noc saunową w Termach Rzymskich', price:290, stock:999, digital:true, added:'2026-12-08',
      specs:[['Ważność','12 miesięcy'],['Obejmuje','jedno wejście na noc saunową, od 18:00'],['Forma','PDF, wysyłany e-mailem']],
      desc:['Wejście na jedną noc saunową. Terminy nocy znajdziesz na karcie obiektu.'] },
    { id:'termy-wiadro', seller:'termy-rzymskie', cat:'akcesoria', name:'Wiadro saunowe 4 l z chochlą, drewno osikowe', art:'wiadro', price:189, stock:6, added:'2026-09-18',
      photos:['demo-p-wiadro'],
      specs:[['Materiał','drewno osikowe, wkład z tworzywa'],['Pojemność','4 l'],['Chochla','45 cm']],
      desc:['Wiadro z wkładem, który nie przecieka i nie pęka przy wysychaniu. Chochla z długą rączką, żeby nie sięgać ręką nad piec.'] },
    { id:'termy-czapka', seller:'termy-rzymskie', cat:'czapki', name:'Czapka saunowa „Termy Rzymskie”, filc wełniany', art:'czapka', price:69, stock:0, added:'2026-08-30',
      variants:[{ name:'Kolor', options:['Bordo','Szary'] }],
      specs:[['Materiał','100% wełna, filc'],['Rozmiar','uniwersalny']],
      desc:['Czapka z haftem. Teraz wyprzedana, kolejna partia jest w przygotowaniu.'] },

    /* ── Maciej Piczura ── */
    { id:'piczura-recznik', seller:'maciej-piczura', cat:'reczniki', name:'Ręcznik turniejowy 100×220, len', art:'recznik', price:249, stock:12, added:'2026-11-22',
      photos:['demo-p-recznik'],
      variants:[{ name:'Kolor', options:['Naturalny len','Czarny'] }],
      specs:[['Materiał','100% len, prany kamieniem'],['Wymiary','100×220 cm'],['Waga','ok. 650 g']],
      desc:['Dłuższy niż zwykły ręcznik i ciężki na końcach, żeby dobrze prowadził powietrze w figurach.',
            'Len z każdym praniem jest miększy. Pierwsze pranie osobno, w 40 °C.'] },
    { id:'piczura-wachlarz', seller:'maciej-piczura', cat:'akcesoria', name:'Wachlarz bambusowy do aufguss', art:'wachlarz', price:69, stock:20, added:'2026-10-02',
      photos:['demo-p-wachlarz'],
      specs:[['Materiał','bambus, płótno bawełniane'],['Rozpiętość','42 cm']],
      desc:['Lekki wachlarz do rozprowadzania pary nad gośćmi w ostatniej rundzie. Dobry na początek pracy z wachlarzem.'] },
    { id:'piczura-koszulka', seller:'maciej-piczura', cat:'odziez', name:'Koszulka „Aufguss World Champion”, bawełna organiczna', art:'koszulka', price:119, stock:30, added:'2026-12-10',
      variants:[{ name:'Rozmiar', options:['S','M','L','XL','XXL'] }, { name:'Kolor', options:['Biały','Czarny'] }],
      specs:[['Materiał','100% bawełna organiczna'],['Nadruk','sitodruk, farby wodne']],
      desc:['Koszulka z nadrukiem na plecach, dla kibiców i na co dzień.'] },
    { id:'piczura-trening', seller:'maciej-piczura', cat:'bony', name:'Bon na trening indywidualny z Maciejem Piczurą, 2 godziny', price:450, stock:10, digital:true, added:'2026-11-30',
      specs:[['Czas','2 godziny w saunie i na sali'],['Miejsce','do uzgodnienia, obiekt partnerski'],['Ważność','6 miesięcy']],
      desc:['Praca nad techniką ręcznika, choreografią i budową własnej ceremonii. Termin ustala się po zakupie, e-mailem.'] },

    /* ── Dominika Szołtysek ── */
    { id:'szoltysek-olejek', seller:'dominika-szoltysek', cat:'olejki', name:'Olejek do aufguss lawenda i bergamotka', art:'olejek', price:45, stock:22, added:'2026-11-11',
      photos:['demo-p-olejek'],
      variants:[{ name:'Pojemność', options:[{ label:'50 ml', price:45 }, { label:'100 ml', price:79 }] }],
      specs:[['Skład','olejki eteryczne lawendy i bergamotki, emulgator roślinny'],['Dawkowanie','5 ml na 1 l wody']],
      desc:['Zapach na spokojny, wieczorny seans. Rozpuszcza się w wodzie, więc nie zostawia plam na kamieniach.'] },
    { id:'szoltysek-peeling', seller:'dominika-szoltysek', cat:'olejki', name:'Peeling solny do sauny, miód i rozmaryn, 300 g', art:'peeling', price:49, stock:15, added:'2026-10-08',
      specs:[['Skład','sól morska, miód, olej słonecznikowy, rozmaryn'],['Masa','300 g']],
      desc:['Peeling do nakładania w przerwie między seansami, gdy skóra jest rozgrzana. Spłukać letnią wodą.'] },

    /* ── Agnieszka Wicherek ── */
    { id:'wicherek-czapka', seller:'agnieszka-wicherek', cat:'czapki', name:'Czapka saunowa filcowana ręcznie', art:'czapka', price:99, stock:7, added:'2026-12-03',
      variants:[{ name:'Kolor', options:['Naturalny','Szałwia','Grafit'] }],
      specs:[['Materiał','100% wełna merino, filcowana na mokro'],['Rozmiar','uniwersalny']],
      desc:['Każda czapka filcowana osobno, bez szwów. Odcień może się nieco różnić między sztukami.'] },
    { id:'wicherek-kilt', seller:'agnieszka-wicherek', cat:'reczniki', name:'Kilt lniany z kieszenią', art:'kilt', price:149, stock:10, added:'2026-11-05',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL'] }, { name:'Kolor', options:['Len','Grafit'] }],
      specs:[['Materiał','100% len'],['Zapięcie','dwa guziki z drewna']],
      desc:['Kilt z kieszenią na klucz do szafki. Len przepuszcza powietrze i szybko schnie po prysznicu.'] },

    /* ── Szymon Zaworski ── */
    { id:'zaworski-chochla', seller:'szymon-zaworski', cat:'akcesoria', name:'Chochla saunowa z jesionu, 40 cm', art:'chochla', price:59, stock:16, added:'2026-09-25',
      specs:[['Materiał','drewno jesionowe, olejowane'],['Długość','40 cm']],
      desc:['Toczona ręcznie chochla z głęboką czerpaczką. Olejowanie co kilka miesięcy przedłuża życie drewna.'] },
    { id:'zaworski-wachlarz', seller:'szymon-zaworski', cat:'akcesoria', name:'Wachlarz skórzany z dębową rączką', art:'wachlarz-raczka', price:159, stock:4, added:'2026-12-12',
      specs:[['Materiał','skóra bydlęca, dąb'],['Rozpiętość','48 cm']],
      desc:['Cięższy wachlarz do mocnych uderzeń pary w turniejowym stylu. Skóra nie chłonie wilgoci.'] },

    /* ── Robert Zídek ── */
    { id:'zidek-recznik', seller:'robert-zidek', cat:'reczniki', name:'Ręcznik pokazowy 90×200', art:'recznik', price:1100, stock:11, added:'2026-11-18',
      variants:[{ name:'Kolor', options:['Czerwony','Czarny'] }],
      specs:[['Materiał','bawełna z domieszką lnu'],['Wymiary','90×200 cm']],
      desc:['Ręcznik z obciążonymi brzegami do figur pokazowych. Dobrze widoczny z ostatniego rzędu ław.'] },
    { id:'zidek-olejki', seller:'robert-zidek', cat:'olejki', name:'Zestaw olejków „Šumava”, 3×20 ml', art:'olejki', price:730, stock:18, added:'2026-10-27',
      specs:[['Zapachy','świerk, mięta, jałowiec'],['Pojemność','3×20 ml']],
      desc:['Trzy leśne zapachy: świerk, mięta i jałowiec. Do rozcieńczania w wodzie do polewania pieca.'] },

    /* ── Radosław Sieraj ── */
    { id:'sieraj-klepsydra', seller:'radoslaw-sieraj', cat:'akcesoria', name:'Klepsydra saunowa 15 minut w drewnianej oprawie', art:'klepsydra', price:79, stock:13, added:'2026-10-11',
      specs:[['Czas','15 minut'],['Materiał','szkło borokrzemowe, osika'],['Montaż','na ścianę, wkręty w zestawie']],
      desc:['Klepsydra odporna na temperaturę w saunie. Pokazuje czas seansu bez zegarka i telefonu.'] },
    { id:'sieraj-ponczo', seller:'radoslaw-sieraj', cat:'odziez', name:'Ponczo saunowe z kapturem, frotte', art:'ponczo', price:189, stock:8, added:'2026-11-26',
      variants:[{ name:'Rozmiar', options:['S/M','L/XL'] }],
      specs:[['Materiał','100% bawełna frotte'],['Długość','do kolan']],
      desc:['Ponczo na wyjście z sauny na zimne powietrze i do przebrania się nad wodą.'] },
  ],
};
