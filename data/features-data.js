// Słownik cech obiektów (jeden dla całego portalu: filtry mapy, silne strony i „Co znajdziesz” w karcie obiektu, panel obiektu).
// Projekt: design-refresh-2026/09-mapa-jak-booking.md. Nowe cechy dodaje administrator (admin-features.html, docelowo baza);
// obiekty dostają powiadomienie, że warto je uzupełnić. Brak wartości = „brak informacji” (NIE „nie”).
//   type: 'bool' | 'enum' (jedna wartość) | 'multi' (wiele wartości) | 'cards' (programy benefitowe, wartości w AUFGUSS_BENEFITS)
//   filter: jak filtrować na mapie — 'yes' (wartość true), 'any' (dowolna z options poza `none`), 'pick' (wybór opcji)
//   strong: opcje/wartość pokazywane jako plakietka „silna strona” w karcie obiektu; quick: przełącznik nad listą na mapie
//   strongLabel: krótszy tekst plakietki „silna strona” (gdy pełna nazwa jest za długa)
window.AUFGUSS_FEATURE_CATS = [
  { id:'saunowanie', name:'Saunowanie i ceremonie' },
  { id:'zewn',       name:'Strefa zewnętrzna' },
  { id:'relaks',     name:'Strefa relaksu' },
  { id:'wejscie',    name:'Wejście i ceny' },
  { id:'jedzenie',   name:'Jedzenie i picie' },
  { id:'noclegi',    name:'Noclegi' },
  { id:'strefy',     name:'Strefy i usługi' },
  { id:'jakosc',     name:'Jakość i opinie' },
  { id:'udogodnienia', name:'Udogodnienia i dojazd' },
];

window.AUFGUSS_FEATURES = [
  // ── Saunowanie i ceremonie ──
  { id:'ceremonies', cat:'saunowanie', type:'enum', name:'Ceremonie saunowe', filter:'any', quick:true, added:'2026-12-15',
    options:[ {v:'daily',n:'Codziennie'}, {v:'weekends',n:'W weekendy'}, {v:'some_days',n:'W wybrane dni tygodnia'}, {v:'events',n:'Tylko na wydarzeniach'}, {v:'none',n:'Brak ceremonii'} ],
    filterLabel:'Ceremonie saunowe', strong:['daily','weekends'], icon:'aufguss',
    help:'Czy w obiekcie saunamistrzowie prowadzą ceremonie (aufguss) i jak często.' },
  { id:'ceremonies_music', cat:'saunowanie', type:'bool', name:'Ceremonie z muzyką (show aufguss)', filter:'yes', strong:true, added:'2026-12-15', icon:'music',
    help:'Ceremonia z muzyką, choreografią i pracą ręcznikiem, a nie kilka machnięć ręcznikiem, bez muzyki.' },
  { id:'textile_free', cat:'saunowanie', type:'enum', name:'Stroje w saunach', filter:'pick', quick:true, added:'2026-12-15', icon:'towel',
    options:[ {v:'saunas',n:'Sauny bez strojów kąpielowych'}, {v:'zone',n:'Cała strefa saun bez strojów kąpielowych'}, {v:'naturist',n:'Obiekt naturystyczny'}, {v:'textile',n:'Sauny w strojach kąpielowych'} ],
    filterLabel:'Sauny bez strojów kąpielowych', filterValues:['saunas','zone','naturist'], filterHide:['saunas'], strong:['saunas','zone','naturist'], rule:true,
    help:'Zasada poprawnego saunowania: w saunie bez poliestrowych strojów kąpielowych, dopuszczalny bawełniany ręcznik.' },
  { id:'cooling', cat:'saunowanie', type:'multi', name:'Schładzanie po ceremonii', filter:'pick', added:'2026-12-15', icon:'water',
    options:[ {v:'natural',n:'Naturalny zbiornik: jezioro, staw, morze, rzeka',rank:5}, {v:'pool',n:'Basen schładzający',rank:4}, {v:'tub',n:'Balia schładzająca',rank:4},
              {v:'icehole',n:'Przerębel zimą',rank:4}, {v:'bucket',n:'Wiadro z zimną wodą',rank:2}, {v:'ice',n:'Lód / grota śnieżna lub lodowa',rank:2}, {v:'shower',n:'Zimny prysznic',rank:1} ],
    strong:['natural','pool','tub','icehole'], filterHide:['natural'], // naturalny zbiornik filtrujemy w „Strefie zewnętrznej”
    help:'Jak można się schłodzić po saunie.' },
  { id:'sauna_types', cat:'saunowanie', type:'multi', name:'Rodzaje saun', filter:'pick', added:'2026-12-15', icon:'sauna',
    options:[ {v:'finnish',n:'Fińska'}, {v:'bio',n:'Bio / ziołowa'}, {v:'steam',n:'Łaźnia parowa'}, {v:'banya',n:'Bania'}, {v:'smoke',n:'Sauna dymna (czarna)'}, {v:'hammam',n:'Hammam'}, {v:'infrared',n:'Podczerwień'} ] },
  { id:'sauna_nights', cat:'saunowanie', type:'bool', name:'Noce saunowe i wydarzenia', filter:'yes', added:'2026-12-15', icon:'moon' },

  // ── Strefa zewnętrzna (research 2026-12-16, research/strefy-obiektow/CZESTOSC.md; filtry tylko z elementów częstych) ──
  { id:'open_air', cat:'zewn', type:'bool', name:'Obiekt plenerowy', filter:'yes', added:'2026-12-16', icon:'tree', strong:true,
    help:'Obiekt w naturze, w którym między saunami, schładzaniem i odpoczynkiem chodzi się na świeżym powietrzu (np. sauny nad jeziorem, stawem albo rzeką).' },
  { id:'outdoor_area', cat:'zewn', type:'bool', name:'Strefa saun na świeżym powietrzu', filter:'yes', quick:true, added:'2026-12-15', icon:'tree', strong:true,
    filterLabel:'Strefa saun na świeżym powietrzu', strongLabel:'Strefa zewnętrzna', help:'Część strefy saun na świeżym powietrzu: ogród saunowy, taras albo dziedziniec, zwykle z sauną zewnętrzną i miejscem do odpoczynku.' },
  { id:'outdoor_el', cat:'zewn', type:'multi', name:'Na świeżym powietrzu', filter:'pick', added:'2026-12-16', icon:'tree',
    options:[ {v:'garden',n:'Ogród saunowy / łąka z leżakami'}, {v:'sauna',n:'Sauna zewnętrzna'}, {v:'terrace',n:'Taras'},
              {v:'swim',n:'Basen do pływania z podgrzewaną wodą'}, {v:'natural',n:'Naturalny zbiornik: jezioro, staw, rzeka, morze'},
              {v:'thermal',n:'Basen termalny lub solankowy',s:'Basen termalny na zewnątrz'}, {v:'cold',n:'Basen lub balia schładzająca'},
              {v:'jacuzzi',n:'Jacuzzi'}, {v:'kneipp',n:'Ścieżka Kneippa / chodzenie boso'},
              {v:'hot_tub',n:'Balia gorąca opalana drewnem'}, {v:'firepit',n:'Palenisko / ognisko'}, {v:'beach',n:'Plaża'}, {v:'naturist',n:'Ogród lub plaża naturystyczna'} ],
    filterHide:['hot_tub','firepit','beach','naturist'], strong:['thermal'],
    help:'Elementy strefy saun na zewnątrz. Basen do pływania (ciepła woda) to co innego niż basen schładzający (zimna woda po saunie).' },

  // ── Strefa relaksu ──
  { id:'relax_el', cat:'relaks', type:'multi', name:'W strefie relaksu', filter:'pick', added:'2026-12-16', icon:'moon',
    options:[ {v:'fireplace',n:'Kominek'}, {v:'salt',n:'Grota solna / tężnia'}, {v:'quiet',n:'Strefa ciszy'}, {v:'hammocks',n:'Hamaki, fotele wiszące, leżanki bujane'},
              {v:'heated',n:'Leżanki podgrzewane / na podczerwień'}, {v:'panorama',n:'Sala panoramiczna'}, {v:'waterbeds',n:'Łóżka wodne'}, {v:'private',n:'Prywatne loże / leżanki do rezerwacji'},
              {v:'rest_room',n:'Pokój wypoczynku'}, {v:'library',n:'Biblioteka'}, {v:'winter_garden',n:'Ogród zimowy'}, {v:'meditation',n:'Strefa medytacji / japońska'} ],
    filterHide:['rest_room','library','winter_garden','meditation'],
    help:'Gdzie odpocząć między seansami.' },

  // ── Wejście i ceny ──
  { id:'benefit_cards', cat:'wejscie', type:'cards', name:'Honorowane karty sportowe', filter:'pick', quick:true, added:'2026-12-15', icon:'card', strong:true,
    filterLabel:'Karta sportowa',
    help:'Programy benefitowe honorowane w obiekcie (Multisport, Medicover Sport, PZU Sport…), z tym, co dają i na jakich warunkach.' },

  // ── Jedzenie i picie ──
  { id:'restaurant', cat:'jedzenie', type:'enum', name:'Gastronomia', filter:'any', added:'2026-12-15', icon:'food',
    options:[ {v:'restaurant',n:'Restauracja'}, {v:'bar',n:'Bar / bistro'}, {v:'none',n:'Brak gastronomii'} ], filterLabel:'Restauracja lub bar', strong:['restaurant'] },
  { id:'own_food', cat:'jedzenie', type:'enum', name:'Własne jedzenie i picie', filter:'pick', added:'2026-12-15', icon:'bottle',
    options:[ {v:'allowed',n:'Można wnosić własne jedzenie i picie'}, {v:'water',n:'Można wnosić tylko własną wodę'}, {v:'banned',n:'Zakaz wnoszenia własnego jedzenia i picia'} ],
    filterLabel:'Można wnosić własne jedzenie i picie', filterValues:['allowed'], strong:['allowed'],
    help:'Zasada z regulaminu obiektu. Ważne przy wyjeździe na cały dzień.' },

  // ── Noclegi ──
  { id:'lodging', cat:'noclegi', type:'bool', name:'Noclegi na miejscu', filter:'yes', quick:true, added:'2026-12-15', icon:'bed', strong:true },
  { id:'spa_in_lodging', cat:'noclegi', type:'enum', name:'Strefa saun i SPA dla gości hotelowych', filter:'pick', added:'2026-12-15', icon:'key', dependsOn:'lodging',
    options:[ {v:'yes',n:'W cenie noclegu'}, {v:'partial',n:'Częściowo w cenie'}, {v:'no',n:'Za dopłatą'} ], filterLabel:'SPA w cenie noclegu', filterValues:['yes'], strong:['yes'] },

  // ── Strefy i usługi ──
  { id:'pools', cat:'strefy', type:'bool', name:'Kompleks z basenami', filter:'yes', added:'2026-12-15', icon:'pool', strong:true,
    help:'Obok saun są baseny: pływacki, rekreacyjny albo termalny. Bilet do saun nie zawsze je obejmuje.' },
  { id:'massages', cat:'strefy', type:'bool', name:'Masaże i zabiegi', filter:'yes', added:'2026-12-15', icon:'hands', strong:true },
  { id:'kids', cat:'strefy', type:'bool', name:'Strefa dla dzieci', filter:'yes', added:'2026-12-15', icon:'kids' },
  { id:'adults_only', cat:'strefy', type:'bool', name:'Tylko dla dorosłych', filter:'yes', added:'2026-12-15', icon:'adult' },

  // ── Udogodnienia i dojazd ──
  { id:'parking_free', cat:'udogodnienia', type:'bool', name:'Darmowy parking', filter:'yes', added:'2026-12-15', icon:'parking', strong:true },
  { id:'late', cat:'udogodnienia', type:'bool', name:'Otwarte po 22:00', filter:'yes', added:'2026-12-15', icon:'clock' },
  // bez pola filter = tylko w karcie obiektu (rzadkie, nie zaśmiecają filtrów — decyzja Kamila 2026-12-16)
  { id:'extras', cat:'udogodnienia', type:'multi', name:'Dodatkowe udogodnienia', added:'2026-12-16', icon:'check',
    options:[ {v:'towel_dryer',n:'Suszarnia ręczników'}, {v:'washer',n:'Pralka (np. w domkach)'}, {v:'free_drinks',n:'Woda i herbata w cenie wejścia'}, {v:'private_sauna',n:'Prywatna sauna / spa na wyłączność'}, {v:'women_zone',n:'Strefa saun tylko dla kobiet'} ] },
  { id:'accessible', cat:'udogodnienia', type:'bool', name:'Dostępność dla osób z niepełnosprawnością', filter:'yes', added:'2026-12-15', icon:'access' },
];

// Programy benefitowe / karty sportowe. Żadnego nie da się użyć do zakupu online (research 2026-12, research/bilety-2026-12/):
// weryfikacja zawsze w kasie, operator rozlicza się z obiektem. Portal pokazuje warunki i filtruje.
window.AUFGUSS_BENEFITS = [
  { id:'multisport', name:'Multisport', operator:'Benefit Systems', countries:['Polska'], checkin:'Karta albo kod QR w aplikacji, z dokumentem tożsamości',
    variants:['Plus','Classic','Active','Light','Student','Senior','Kids','Kids Aqua'] },
  { id:'medicover', name:'Medicover Sport', operator:'Medicover (dawniej OK System)', countries:['Polska'], checkin:'Karta albo aplikacja; w części obiektów kod SMS',
    variants:['Silver','Gold','Platinum','OK System'] },
  { id:'pzu', name:'PZU Sport', operator:'PZU', countries:['Polska'], checkin:'Karta albo aplikacja, kod wpisywany w panelu obiektu', variants:[] },
  { id:'fitprofit', name:'FitProfit', operator:'FitProfit', countries:['Polska'], checkin:'Karta z dokumentem tożsamości', variants:['FitProfit','FitProfit Sport','FitProfit Dziecko'] },
  { id:'fitsport', name:'FitSport', operator:'FitSport', countries:['Polska'], checkin:'Karta albo aplikacja', variants:[] },
  { id:'multisport_cz', name:'MultiSport (CZ)', operator:'Benefit Systems', countries:['Czechy','Słowacja'], checkin:'Karta albo aplikacja', variants:[] },
  { id:'pluxee', name:'Pluxee (karty benefitowe)', operator:'Pluxee', countries:['Czechy','Belgia'], checkin:'Płatność kartą benefitową', variants:[] },
  { id:'edenred', name:'Edenred Benefity', operator:'Edenred', countries:['Czechy','Belgia','Włochy'], checkin:'Płatność kartą lub kodem', variants:[] },
  { id:'wellpass', name:'EGYM Wellpass', operator:'EGYM', countries:['Niemcy','Austria'], checkin:'Check-in w aplikacji przy recepcji', variants:['Wellpass','Plus1'] },
  { id:'wellhub', name:'Wellhub', operator:'Wellhub (dawniej Gympass)', countries:['Niemcy','Austria','Holandia','Włochy'], checkin:'Check-in w aplikacji, zatwierdzany przez obiekt', variants:['Gold','Platinum','Diamond'] },
  { id:'usc', name:'Urban Sports Club', operator:'Urban Sports Club (od 2025 w grupie Wellhub)', countries:['Niemcy','Austria','Holandia','Włochy'], checkin:'Skan kodu QR obiektu w aplikacji', variants:['M','L','XL'] },
  { id:'epassi', name:'Epassi (dawniej Hansefit)', operator:'Epassi', countries:['Niemcy'], checkin:'Check-in w aplikacji', variants:[] },
];
