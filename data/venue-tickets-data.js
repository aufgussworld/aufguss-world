// Cenniki wejściówek i usług SPA obiektów, sprzedawane przez portal (model pośrednika: pieniądze idą do obiektu,
// portal fakturuje prowizję raz w miesiącu). Projekt: design-refresh-2026/08-sprzedaz-biletow.md.
// Obiekt ustawia to w panelu (venue-panel.html); zmiany z panelu nadpisują te dane w localStorage (aw-venue-cfg-<id>).
// Ceny liczy assets/aw-pricing.js (window.AWPrice). Godziny w tym pliku są takie jak na karcie obiektu (venue-content-data.js); dni nieczynne i skrócone
// strona zakupu bierze z karty i planu (AWPrice.dayInfo), więc ich tu nie powtarzamy. Dni tygodnia: 0 = niedziela … 6 = sobota.
//   source: 'research' = ceny z publicznego cennika obiektu (research/bilety-2026-12 i karty obiektów), 'demo' = dane przykładowe prototypu.
//   Usługa z demo:true ma cenę przykładową, choć bilety mają prawdziwe. program:true = ceny na konkretny dzień z data/venue-program-data.js.
//   seasons przy bilecie = ceny na sezon (od, do). Zakup jest pokazowy, więc cen, których obiekt nie podaje, tu nie dopisujemy.
window.AUFGUSS_VENUE_TICKETS = {

  // ── Park Wodny Trzy Fale, Słupsk: cennik i zasady kart z researchu (stan XII 2026) ──
  5: {
    objId:5, status:'live', source:'research', currency:'PLN', template:'aquapark',
    hours:{ def:['14:00','23:00'] }, closeNote:'To godziny saun. Strefę opuszcza się 15 min przed zamknięciem.',
    zones:[
      { id:'basen', name:'Baseny (sportowy i rekreacyjny)' },
      { id:'sauna', name:'Strefa saun', includes:[], minAge:18, minAgeNote:'Od 16 lat z pełnoletnim opiekunem. Strefa beztekstylna.' },
    ],
    dayTypes:[ { id:'all', name:'Codziennie', rules:[{ dow:[0,1,2,3,4,5,6] }] } ],
    categories:[
      { id:'n', name:'Normalny' },
      { id:'u', name:'Ulgowy', doc:'Legitymacja lub dokument: do 18 lat, student do 26 lat, 60+, osoba z niepełnosprawnością' },
      { id:'free', name:'Dziecko do 3 lat', free:true, note:'Bezpłatnie, maks. 2 dzieci na dorosłego' },
    ],
    products:[
      { id:'b1', name:'Basen 1 h', zones:['basen'], duration:{ type:'fixed', min:60 }, prices:{ n:43, u:37, free:0 } },
      { id:'b2', name:'Basen 2 h', zones:['basen'], duration:{ type:'fixed', min:120 }, prices:{ n:62, u:56, free:0 } },
      { id:'bx', name:'Basen bez limitu czasu', zones:['basen'], duration:{ type:'unlimited' }, prices:{ n:99, u:89, free:0 } },
      { id:'s1', name:'Sauna 1 h', zones:['sauna'], duration:{ type:'fixed', min:60 }, prices:{ n:49 }, adultsOnly:true },
      { id:'s2', name:'Sauna 2 h', zones:['sauna'], duration:{ type:'fixed', min:120 }, prices:{ n:55 }, adultsOnly:true },
      { id:'sx', name:'Sauna bez limitu czasu', zones:['sauna'], duration:{ type:'unlimited' }, prices:{ n:99 }, adultsOnly:true },
      { id:'bs2', name:'Basen + sauna 2 h', zones:['basen','sauna'], duration:{ type:'fixed', min:120 }, prices:{ n:75 }, adultsOnly:true, highlight:true },
    ],
    bundles:[
      { id:'rodz3', name:'Rodzinny 3 h', zones:['basen'], duration:{ type:'fixed', min:180 }, perPerson:59, minPeople:3, maxAdults:2, minKids:1, kidAge:'3–18 lat' },
      { id:'rodzx', name:'Rodzinny bez limitu', zones:['basen'], duration:{ type:'unlimited' }, perPerson:89, minPeople:3, maxAdults:2, minKids:1, kidAge:'3–18 lat' },
    ],
    addons:[],
    overtime:[ { zone:'basen', text:'0,50 zł za każdą minutę ponad czas biletu' }, { zone:'sauna', text:'1 zł za każdą minutę ponad czas biletu' },
               { zone:'all', text:'5 zł za minutę po 22:00 (baseny) i po 23:00 (sauny)' } ],
    reservation:{ mode:'none' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email'],
    media:'Transponder na nadgarstek (szafka i płatności w obiekcie), zgubienie 200 zł',
    services:[],
  },

  // ── Chochołowskie Termy: ceny z grafik cennika (podział pn–czw / pt–nd to interpretacja researchu, niepotwierdzona) ──
  14: {
    objId:14, status:'live', source:'research', currency:'PLN', template:'termy',
    hours:{ def:['09:00','22:00'] },
    zones:[
      { id:'baseny', name:'Strefa basenowa, lecznicza i dla dzieci' },
      { id:'saunarium', name:'Saunarium', minAge:18 },
    ],
    dayTypes:[
      { id:'wd', name:'Poniedziałek–czwartek', rules:[{ dow:[1,2,3,4] }] },
      { id:'we', name:'Piątek–niedziela i święta', rules:[{ dow:[5,6,0] }, { holiday:true }] },
    ],
    holidays:['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01','2027-01-06'],
    dateOverrides:{ '2026-11-11':'we', '2026-11-12':'we' },
    categories:[
      { id:'n', name:'Normalny' },
      { id:'u', name:'Ulgowy (3–16 lat)', doc:'Dokument ze zdjęciem potwierdzający wiek' },
      { id:'s', name:'Senior 60+ / osoba z niepełnosprawnością', doc:'Dokument ze zdjęciem albo orzeczenie' },
      { id:'free', name:'Dziecko do 3 lat', free:true },
    ],
    products:[
      { id:'t3', name:'Termy 3 h', zones:['baseny'], duration:{ type:'fixed', min:180 }, prices:{ n:{ wd:95, we:115 }, u:{ wd:75, we:95 }, s:{ wd:75, we:95 }, free:0 } },
      { id:'tx', name:'Termy bez limitu', zones:['baseny'], duration:{ type:'unlimited' }, prices:{ n:{ wd:125, we:155 }, u:{ wd:95, we:125 }, s:{ wd:95, we:125 }, free:0 } },
      { id:'tw', name:'Termy wieczorny (wejście od 19:00)', zones:['baseny'], duration:{ type:'from', from:'19:00' }, entryWindow:{ from:'19:00' }, prices:{ n:{ wd:75, we:95 }, u:{ wd:60, we:75 }, s:{ wd:60, we:75 }, free:0 } },
      { id:'sa3', name:'Saunarium 3 h', zones:['saunarium'], duration:{ type:'fixed', min:180 }, prices:{ n:95, s:75 }, seasons:[{ from:'2026-12-25', to:'2027-02-28', prices:{ n:115, s:95 } }], adultsOnly:true },
      { id:'sax', name:'Saunarium bez limitu', zones:['saunarium'], duration:{ type:'unlimited' }, prices:{ n:125, s:105 }, seasons:[{ from:'2026-12-25', to:'2027-02-28', prices:{ n:155, s:135 } }], adultsOnly:true },
      { id:'o4', name:'Open 4 h (wszystkie strefy)', zones:['baseny','saunarium'], duration:{ type:'fixed', min:240 }, prices:{ n:135, s:115 }, highlight:true },
      { id:'ox', name:'Open bez limitu', zones:['baseny','saunarium'], duration:{ type:'unlimited' }, prices:{ n:165, s:145 } },
    ],
    bundles:[
      { id:'r21', name:'Rodzinny 2+1, 4 h', zones:['baseny'], duration:{ type:'fixed', min:240 }, fixed:{ wd:195, we:245 }, adults:2, kids:1 },
    ],
    addons:[ { id:'para', name:'Seans w łaźni parowej', price:15 }, { id:'plyw', name:'Basen pływacki (jednorazowo)', price:15 } ],
    overtime:[ { zone:'all', text:'0,50 zł za minutę ponad czas biletu; wyjście ze strefy po wyznaczonej godzinie: 15 zł za każde 5 min' } ],
    reservation:{ mode:'none' }, validity:'Bilet ważny w dniu wizyty.', guestData:['email'],
    media:'„Zegarek” (transponder) z limitem 500 zł (dorośli) / 100 zł (dzieci)',
    services:[],
  },

  // ── Suntago: struktura z researchu (2 tabele dni, strefy 1–3), ceny przykładowe ──
  20: {
    objId:20, status:'live', source:'demo', currency:'PLN', template:'aquapark',
    hours:{ def:['10:00','21:00'], byDow:{ 5:['10:00','22:00'], 6:['10:00','22:00'] } },
    zones:[
      { id:'fun', name:'Jungle FUN (baseny)' },
      { id:'spa', name:'Tropical SPA', minAge:16 },
      { id:'saunaria', name:'Saunaria', minAge:16, textileFree:true },
    ],
    dayTypes:[
      { id:'wd', name:'Dni powszednie', rules:[{ dow:[1,2,3,4,5] }] },
      { id:'we', name:'Weekend, ferie i święta', rules:[{ dow:[6,0] }, { holiday:true }] },
    ],
    holidays:['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01','2027-01-06'],
    categories:[
      { id:'n', name:'Dorosły (18–65 lat)' },
      { id:'t', name:'Nastolatek (16–18 lat)', doc:'Dokument ze zdjęciem' },
      { id:'k', name:'Dziecko poniżej 16 lat (powyżej 120 cm)' },
      { id:'k90', name:'Dziecko 90–120 cm' },
      { id:'k0', name:'Dziecko do 90 cm', note:'za 1 zł' },
      { id:'s', name:'Senior 65+ / osoba z niepełnosprawnością', doc:'Dokument lub orzeczenie' },
    ],
    products:[
      { id:'f2', name:'1 strefa (Jungle FUN) 2 h', zones:['fun'], duration:{ type:'fixed', min:120 }, prices:{ n:{ wd:99, we:119 }, t:{ wd:89, we:109 }, k:{ wd:79, we:95 }, k90:{ wd:59, we:69 }, k0:1, s:{ wd:79, we:95 } } },
      { id:'f4', name:'1 strefa (Jungle FUN) 4 h', zones:['fun'], duration:{ type:'fixed', min:240 }, prices:{ n:{ wd:129, we:149 }, t:{ wd:115, we:135 }, k:{ wd:99, we:119 }, k90:{ wd:75, we:89 }, k0:1, s:{ wd:99, we:119 } } },
      { id:'a4', name:'3 strefy z Saunarią 4 h', zones:['fun','spa','saunaria'], duration:{ type:'fixed', min:240 }, prices:{ n:{ wd:179, we:209 }, t:{ wd:165, we:195 }, s:{ wd:159, we:189 } }, minAge:16, highlight:true },
      { id:'ad', name:'3 strefy z Saunarią, cały dzień', zones:['fun','spa','saunaria'], duration:{ type:'day' }, prices:{ n:{ wd:209, we:249 }, t:{ wd:195, we:229 }, s:{ wd:189, we:219 } }, minAge:16 },
    ],
    leadTime:[ { days:14, off:30, name:'Zakup 14+ dni wcześniej' }, { days:1, off:15, name:'Zakup 1–13 dni wcześniej' } ],
    bundles:[],
    addons:[ { id:'spa', name:'Dopłata Tropical SPA w dniu pobytu', price:15 }, { id:'szl', name:'Szlafrok i ręcznik', price:25 } ],
    overtime:[ { zone:'all', text:'10 zł za każde rozpoczęte 15 min' } ],
    reservation:{ mode:'optional', capacity:2400, note:'Bilet z datą gwarantuje wejście.' }, validity:'Bilet na wybrany dzień, zmiana daty 12 zł do 19:59 dnia poprzedniego.', guestData:['email'],
    media:'Opaska płatnicza (strefy, szafka, płatności), limit wg wieku',
    services:[
      { id:'m60', cat:'Masaż', name:'Masaż relaksacyjny 60 min', min:60, price:249, people:1, skill:'masaż', requiresEntry:'separate', brk:15 },
      { id:'m2', cat:'Masaż', name:'Masaż dla dwojga 60 min', min:60, price:469, people:2, skill:'masaż', staffNeeded:2, requiresEntry:'separate', brk:15 },
    ],
    staff:[ { id:'a', name:'Masażystka 1', skills:['masaż'], days:[1,2,3,4,5,6,0], from:'10:00', to:'20:00' }, { id:'b', name:'Masażysta 2', skills:['masaż'], days:[4,5,6,0], from:'12:00', to:'21:00' } ],
  },

  // ── Satama Sauna Resort & Spa: bilet dzienny z cennika obiektu (karta, stan 23.12.2026), masaże przykładowe ──
  55: {
    objId:55, status:'live', source:'research', currency:'EUR', template:'termy',
    hours:{ def:['09:00','23:00'] },
    zones:[ { id:'all', name:'Sauny, basen i jezioro', textileFree:true } ],
    dayTypes:[
      { id:'wd', name:'Poniedziałek–piątek', rules:[{ dow:[1,2,3,4,5] }] },
      { id:'nd', name:'Niedziela', rules:[{ dow:[0] }] },
      { id:'we', name:'Sobota, święta i 24.12–3.01', rules:[{ dow:[6] }, { holiday:true }] },
    ],
    seasons:[ { from:'2026-12-24', to:'2027-01-03', dayType:'we' } ],
    holidays:['2027-03-26','2027-03-28','2027-03-29','2027-05-01','2027-05-06','2027-05-16','2027-05-17','2027-10-03','2027-10-31'],
    categories:[ { id:'n', name:'Dorosły', note:'Dzieci 4–14 lat mają bilet ulgowy. Cenę podaje obiekt.' } ],
    products:[
      { id:'tag', name:'Bilet dzienny', zones:['all'], duration:{ type:'day' }, prices:{ n:{ wd:49.9, nd:55.9, we:58.9 } }, highlight:true },
    ],
    bundles:[], addons:[ { id:'recz', name:'Wypożyczenie ręcznika', price:5 }, { id:'mantel', name:'Wypożyczenie szlafroka', price:7 } ],
    overtime:[],
    reservation:{ mode:'required', note:'Wejście gwarantuje tylko rezerwacja online.' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email','name'],
    services:[
      { id:'m30', cat:'Masaż', name:'Masaż częściowy 30 min', min:30, price:45, people:1, skill:'masaż', requiresEntry:'separate', brk:10, demo:true },
      { id:'m60', cat:'Masaż', name:'Masaż całego ciała 60 min', min:60, price:79, people:1, skill:'masaż', requiresEntry:'separate', brk:10, demo:true },
      { id:'peel', cat:'Rytuał', name:'Peeling solny w łaźni 45 min', min:45, price:59, people:1, skill:'rytuał', requiresEntry:'separate', brk:15, demo:true },
    ],
    staff:[ { id:'a', name:'Terapeutka 1', skills:['masaż','rytuał'], days:[1,2,3,4,5,6,0], from:'11:00', to:'20:00' }, { id:'b', name:'Terapeuta 2', skills:['masaż'], days:[5,6,0], from:'14:00', to:'22:00' } ],
  },

  // ── Infinit Maximus, Brno: ceny w koronach z publicznego cennika (maximus.infinit.cz/cenik, research XII 2026).
  //    O taryfie decyduje godzina wejścia: do 15:00, od 15:00, a weekend zaczyna się w piątek o 15:00. Bilet całodzienny jest droższy cały piątek. ──
  39: {
    objId:39, status:'live', source:'research', currency:'CZK', template:'termy',
    hours:{ def:['10:00','22:00'], byDow:{ 6:['09:00','22:00'], 0:['09:00','22:00'] } },
    zones:[ { id:'all', name:'Baseny termalne i świat saun', textileFree:true } ],
    dayTypes:[
      { id:'am', name:'Pn–Cz do 15:00', rules:[{ dow:[1,2,3,4], until:'15:00' }] },
      { id:'pm', name:'Pn–Cz od 15:00', rules:[{ dow:[1,2,3,4], from:'15:00' }] },
      { id:'fr', name:'Pt do 15:00', rules:[{ dow:[5], until:'15:00' }] },
      { id:'we', name:'Pt od 15:00, weekend i święta', rules:[{ dow:[5], from:'15:00' }, { dow:[6,0] }, { holiday:true }] },
    ],
    holidays:['2026-12-24','2026-12-25','2026-12-26','2027-01-01'],
    categories:[
      { id:'n', name:'Normalny', note:'Dorośli i osoby powyżej 145 cm wzrostu, do 15 lat pod opieką dorosłego' },
      { id:'u', name:'Student, senior 60+, osoba z niepełnosprawnością', doc:'Legitymacja albo dokument', note:'Tylko od poniedziałku do piątku, wejście do 15:00' },
    ],
    products:[
      { id:'m90', name:'Wejście 90 min', zones:['all'], duration:{ type:'fixed', min:90 }, prices:{ n:{ am:590, pm:640, fr:590, we:730 }, u:{ am:420, fr:420 } } },
      { id:'h2', name:'Wejście 2 h', zones:['all'], duration:{ type:'fixed', min:120 }, prices:{ n:{ am:650, pm:700, fr:650, we:820 }, u:{ am:480, fr:480 } } },
      { id:'h3', name:'Wejście 3 h', zones:['all'], duration:{ type:'fixed', min:180 }, prices:{ n:{ am:770, pm:820, fr:770, we:970 }, u:{ am:600, fr:600 } }, highlight:true },
      { id:'day', name:'Cały dzień', zones:['all'], duration:{ type:'day' }, prices:{ n:{ am:1400, pm:1400, fr:1750, we:1750 } } },
    ],
    bundles:[], addons:[],
    overtime:[ { zone:'all', text:'6 Kč za każdą minutę ponad czas biletu, najwyżej do ceny wyższej taryfy' } ],
    reservation:{ mode:'none', note:'Ręczniki i prześcieradła są w cenie.' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email'],
    services:[], staff:[],
  },

  // ── Saunowy Staw: bilety na pory dnia z kalendarza obiektu (stan 23.12.2026). Ceny na konkretny dzień do 31.01.2027 bierze z programu (program:true),
  //    a ceny niżej to zwykłe stawki z tego kalendarza na dni po nim. Usługi są przykładowe. ──
  2: {
    objId:2, status:'live', source:'research', program:true, checked:'2026-12-23', currency:'PLN', template:'sauna',
    hours:{ def:['15:00','22:00'], byDow:{ 6:[['10:00','14:00'],['15:00','22:00']], 0:[['10:00','14:00'],['15:00','22:00']] } },
    zones:[ { id:'sauny', name:'Sauny i staw do schładzania', textileFree:true } ],
    dayTypes:[
      { id:'wd', name:'Poniedziałek–piątek', rules:[{ dow:[1,2,3,4,5] }] },
      { id:'we', name:'Sobota i niedziela', rules:[{ dow:[6,0] }] },
    ],
    categories:[ { id:'n', name:'Normalny' } ],
    products:[
      { id:'rano', name:'Poranek', block:'early', zones:['sauny'], duration:{ type:'block', from:'10:00', to:'14:00' }, entryWindow:{ from:'10:00', to:'13:00' }, prices:{ n:{ we:85 } } },
      { id:'pop', name:'Popołudnie', block:'afternoon', zones:['sauny'], duration:{ type:'block', from:'15:00', to:'18:00' }, entryWindow:{ from:'15:00', to:'17:00' }, prices:{ n:{ wd:75, we:85 } } },
      { id:'wiecz', name:'Wieczór ze wspólnymi seansami', block:'evening', zones:['sauny'], duration:{ type:'block', from:'18:30', to:'22:00' }, entryWindow:{ from:'18:30' }, prices:{ n:{ wd:100, we:110 } }, highlight:true },
      { id:'dzien', name:'Cały dzień', block:'day', zones:['sauny'], duration:{ type:'block', from:'15:00', to:'22:00' }, entryWindow:{ from:'15:00', to:'18:00' }, prices:{ n:{ wd:140, we:150 } } },
    ],
    bundles:[], addons:[],
    overtime:[],
    reservation:{ mode:'required', note:'Liczba miejsc w saunach jest ograniczona.' }, validity:'Bilet na wybrany dzień.', guestData:['email','name','phone'],
    services:[
      { id:'m60', cat:'Masaż', name:'Masaż relaksacyjny 60 min', min:60, price:180, people:1, skill:'masaż', requiresEntry:'included', brk:15, demo:true, desc:'W cenie wejście do strefy saun na 3 h.' },
      { id:'prv', cat:'Prywatna sauna', name:'Prywatna ceremonia dla grupy do 8 osób, 90 min', min:90, price:890, people:8, skill:'saunamistrz', requiresEntry:'none', brk:30, demo:true, desc:'Sauna tylko dla Was, ceremonia prowadzona przez saunamistrza.' },
    ],
    staff:[ { id:'a', name:'Masażystka', skills:['masaż'], days:[3,4,5,6,0], from:'14:00', to:'21:00' }, { id:'b', name:'Saunamistrz rezydent', skills:['saunamistrz'], days:[5,6,0], from:'12:00', to:'21:00' } ],
  },
};
