// Słownik cech obiektów (jeden dla całego portalu: filtry mapy, silne strony i „Co znajdziesz” w karcie obiektu, panel obiektu).
// Projekt: design-refresh-2026/09-mapa-jak-booking.md. Nowe cechy dodaje administrator (admin-features.html, docelowo baza);
// obiekty dostają powiadomienie, że warto je uzupełnić. Brak wartości = „brak informacji” (NIE „nie”).
//   type: 'bool' | 'enum' (jedna wartość) | 'multi' (wiele wartości) | 'cards' (programy benefitowe, wartości w AUFGUSS_BENEFITS)
//   filter: jak filtrować na mapie — 'yes' (wartość true), 'any' (dowolna z options poza `none`), 'pick' (wybór opcji)
//   strong: opcje/wartość pokazywane jako plakietka „silna strona” w karcie obiektu; quick: przełącznik nad listą na mapie
//   strongLabel: krótszy tekst plakietki „silna strona” (gdy pełna nazwa jest za długa)
window.AUFGUSS_FEATURE_CATS = [
  { id:'saunowanie', name:'Saunowanie i ceremonie' },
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
    options:[ {v:'daily',n:'Codziennie'}, {v:'weekends',n:'W weekendy'}, {v:'events',n:'Tylko na wydarzeniach'}, {v:'none',n:'Brak ceremonii'} ],
    filterLabel:'Ceremonie saunowe', strong:['daily','weekends'], icon:'aufguss',
    help:'Czy w obiekcie saunamistrzowie prowadzą ceremonie (aufguss) i jak często.' },
  { id:'ceremonies_music', cat:'saunowanie', type:'bool', name:'Ceremonie z muzyką (show aufguss)', filter:'yes', strong:true, added:'2026-12-15', icon:'music',
    help:'Ceremonia z muzyką, choreografią i pracą ręcznikiem, a nie kilka machnięć ręcznikiem, bez muzyki. Szczególnie ważne w Niemczech.' },
  { id:'textile_free', cat:'saunowanie', type:'enum', name:'Stroje w saunach', filter:'pick', quick:true, added:'2026-12-15', icon:'towel',
    options:[ {v:'saunas',n:'Sauny bez strojów kąpielowych'}, {v:'zone',n:'Cała strefa saun bez strojów kąpielowych'}, {v:'naturist',n:'Obiekt naturystyczny'}, {v:'textile',n:'Sauny w strojach kąpielowych'} ],
    filterLabel:'Sauny bez strojów kąpielowych', filterValues:['saunas','zone','naturist'], filterHide:['saunas'], strong:['saunas','zone','naturist'], rule:true,
    help:'Zasada poprawnego saunowania: w saunie bez poliestrowych strojów kąpielowych, dopuszczalny bawełniany ręcznik.' },
  { id:'cooling', cat:'saunowanie', type:'multi', name:'Schładzanie po ceremonii', filter:'pick', added:'2026-12-15', icon:'water',
    options:[ {v:'natural',n:'Naturalny zbiornik: jezioro, staw, morze, rzeka',rank:5}, {v:'pool',n:'Basen schładzający',rank:4}, {v:'tub',n:'Balia schładzająca',rank:4},
              {v:'icehole',n:'Przerębel zimą',rank:4}, {v:'bucket',n:'Wiadro kubłowe',rank:2}, {v:'ice',n:'Lód / grota lodowa',rank:2}, {v:'shower',n:'Tylko zimny prysznic',rank:1} ],
    strong:['natural','pool','tub','icehole'],
    help:'Jak można się schłodzić po saunie. Najwyżej cenimy dostęp do naturalnego zbiornika wodnego.' },
  { id:'sauna_types', cat:'saunowanie', type:'multi', name:'Rodzaje saun', filter:'pick', added:'2026-12-15', icon:'sauna',
    options:[ {v:'finnish',n:'Fińska'}, {v:'bio',n:'Bio / ziołowa'}, {v:'steam',n:'Łaźnia parowa'}, {v:'banya',n:'Bania'}, {v:'hammam',n:'Hammam'}, {v:'infrared',n:'Podczerwień'}, {v:'outdoor',n:'Sauna na zewnątrz / w ogrodzie'} ] },
  { id:'sauna_nights', cat:'saunowanie', type:'bool', name:'Noce saunowe i wydarzenia', filter:'yes', added:'2026-12-15', icon:'moon' },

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
  { id:'outdoor_area', cat:'strefy', type:'bool', name:'Strefa zewnętrzna (na świeżym powietrzu)', filter:'yes', quick:true, added:'2026-12-15', icon:'tree', strong:true,
    filterLabel:'Strefa zewnętrzna', strongLabel:'Strefa zewnętrzna', help:'Część strefy saun na świeżym powietrzu: ogród saunowy, taras albo dziedziniec, zwykle z sauną zewnętrzną i miejscem do odpoczynku.' },
  { id:'pools', cat:'strefy', type:'bool', name:'Kompleks z basenami', filter:'yes', added:'2026-12-15', icon:'pool', strong:true },
  { id:'massages', cat:'strefy', type:'bool', name:'Masaże i zabiegi', filter:'yes', added:'2026-12-15', icon:'hands', strong:true },
  { id:'kids', cat:'strefy', type:'bool', name:'Strefa dla dzieci', filter:'yes', added:'2026-12-15', icon:'kids' },
  { id:'adults_only', cat:'strefy', type:'bool', name:'Tylko dla dorosłych', filter:'yes', added:'2026-12-15', icon:'adult' },

  // ── Udogodnienia i dojazd ──
  { id:'parking_free', cat:'udogodnienia', type:'bool', name:'Darmowy parking', filter:'yes', added:'2026-12-15', icon:'parking', strong:true },
  { id:'late', cat:'udogodnienia', type:'bool', name:'Otwarte po 22:00', filter:'yes', added:'2026-12-15', icon:'clock' },
  { id:'accessible', cat:'udogodnienia', type:'bool', name:'Dostępny dla osób z niepełnosprawnością', filter:'yes', added:'2026-12-15', icon:'access' },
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
