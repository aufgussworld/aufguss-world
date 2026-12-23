/* Grupy aufguss.world (forum z kanałami, nie czat): treść przykładowa dla new/groups.html i group.html.
   Docelowo z backendu (groups, channels, threads, posts, memberships, notification_prefs).
   ownerType: obiekt | saunamistrz | turniej | szkolenie | spolecznosc
   owner: { name, objectId? (AUFGUSS_OBJECTS), href? (gdy nie obiekt i nie saunamistrz) }
   Kanał: kind = announce (piszą tylko właściciel i moderatorzy) | forum | tickets | photos
   Autor: a:[imię i nazwisko, kod flagi]. Daty w czasie lokalnym.
   Daty przykładowe (at, created, lastActive) przesuwa aw.js przy starcie strony (applyDemoDates): 13.03.2026 = ostatni piątek przed dniem dzisiejszym.
   Terminy w tekstach zapisujemy znacznikiem {{2026-03-14}} albo {{2026-03-14/2026-03-15}}: trafiają na ten sam dzień co wydarzenie z kalendarza.
   Zwykły portal nie wczytuje żadnej z tych grup: widać je tylko w podglądzie „Portal z grupami i komentarzami” (AW.preview w assets/aw.js).
   Teksty bez nazw miesięcy i pór roku. Grupa z prawdziwymi terminami ma real:true i zostaje bez zmian.
   Każda grupa z tego pliku jest przykładowa i ma na stronie podpis „Przykład” (AWG.isSample). Grupa z real:true ma do tego sample:true.
   Zasady treści: obiekt niczego tu nie ogłasza ani nie odpowiada, bo sam nic nie napisał. Godziny, ceny, zasady i liczbę wolnych miejsc
   bierzemy z karty obiektu i z kalendarza, a nie z wątków. Wpis powitalny podpisuje Redakcja aufguss.world.
   Wątek giełdy: ticket:{ eventId (AUFGUSS_EVENTS), qty, price, status: aktualne|zarezerwowane|nieaktualne }.
   Bilet tylko na przykładowe wydarzenie, które dopiero będzie, w cenie nie wyższej niż w kalendarzu.
   unread: liczba nieprzeczytanych wątków w kanale (tylko dla grup, do których należy zalogowany w demo). */
window.AUFGUSS_GROUPS_DEMO_MEMBER = ['saunowy-staw', 'akademia-saunamistrza'];

window.AUFGUSS_GROUPS = [
  /* ───────────────────────── Saunowy Staw (obiekt) ───────────────────────── */
  {
    id: 'saunowy-staw',
    name: 'Saunowy Staw',
    ownerType: 'obiekt',
    owner: { name: 'Saunowy Staw', objectId: 2 },
    country: 'Polska', flag: 'pl',
    members: 249,
    created: '2026-02-20',
    lastActive: '2026-03-13T13:42',
    desc: 'Grupa gości Saunowego Stawu: rozmowy, wspólne wyjazdy, giełda biletów i zdjęcia. Osobne kanały i powiadomienia tylko z tego, co Cię interesuje.',
    rules: [
      'Piszemy w kanale, do którego temat pasuje. Ogłoszenia publikują tylko obiekt i moderatorzy.',
      'Bilety odsprzedajemy wyłącznie po cenie zakupu albo niższej. Bez pośredników.',
      'Zdjęcia z saun tylko bez osób postronnych w kadrze i za zgodą sfotografowanych.',
      'Szanujemy saunamistrzów i siebie nawzajem. Spam i reklamy usuwamy bez ostrzeżenia.',
    ],
    moderators: [ ['Magda Lewandowska','pl'], ['Redakcja aufguss.world','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', unread: 2,
          desc: 'Komunikaty obiektu i moderatorów.',
          threads: [
            { id: 'st-o1', pinned: true, title: 'Witajcie w grupie: jak ustawić powiadomienia', a: ['Redakcja aufguss.world','pl'], at: '2026-03-01T10:00',
              body: 'W tym kanale będą komunikaty obiektu. Grupa jest przykładowa, więc Saunowy Staw niczego tu jeszcze nie opublikował.\n\nPowiadomienia ustawiasz osobno dla każdego kanału. Domyślnie dostajesz tylko Ogłoszenia. Jeśli chcesz wiedzieć o nowych biletach na giełdzie, włącz w kanale Giełda biletów skrót dzienny. Rozmowy możesz zostawić bez powiadomień i zaglądać, kiedy masz ochotę.',
              replies: [
                { a: ['Paweł Szulc','pl'], at: '2026-03-01T11:24', body: 'Wreszcie. W jednym wspólnym czacie wszystko mi ginęło.' },
                { a: ['Kasia Nowicka','pl'], at: '2026-03-01T12:05', body: 'Ustawiłam giełdę na skrót dzienny, rozmowy wyciszone. Dokładnie tego brakowało.' },
              ] },
            { id: 'st-o2', title: 'Gdzie jest program wieczorów i bilety', a: ['Redakcja aufguss.world','pl'], at: '2026-03-12T18:30',
              body: 'Program, godziny i ceny są na karcie Saunowego Stawu w portalu. Bierzemy je ze strony obiektu, więc w grupie ich nie powtarzamy.',
              replies: [
                { a: ['Ola Wrona','pl'], at: '2026-03-12T19:02', body: 'Dzięki, właśnie tego szukałam.' },
              ] },
            { id: 'st-o3', title: 'Giełda biletów: podawajcie datę i cenę w tytule', a: ['Magda Lewandowska','pl'], at: '2026-03-13T09:10',
              body: 'Wtedy łatwiej znaleźć bilet na wybrany wieczór. Przypominamy, że odsprzedajemy po cenie zakupu albo niższej.',
              replies: [] },
          ] },
        { id: 'wydarzenia', name: 'Wydarzenia', kind: 'forum', unread: 1,
          desc: 'Noce aufguss, wspólne wyjazdy na turnieje i spotkania gości.',
          threads: [
            { id: 'st-w1', title: 'Jedziemy razem na Nocne Mistrzostwa Śląska?', a: ['Paweł Szulc','pl'], at: '2026-03-09T20:11',
              body: 'Zawody są w sobotę {{2026-04-18}} w Termach Rzymskich. Mam 3 wolne miejsca w aucie, ruszamy rano spod Trójmiasta. Koszty paliwa dzielimy na wszystkich.',
              replies: [
                { a: ['Bartek Kos','pl'], at: '2026-03-09T21:30', body: 'Biorę jedno miejsce. Wracamy tego samego dnia?' },
                { a: ['Paweł Szulc','pl'], at: '2026-03-09T21:48', body: 'Raczej w niedzielę, to daleko. Nocleg każdy we własnym zakresie.' },
                { a: ['Zofia Kaczmarek','pl'], at: '2026-03-10T08:20', body: 'Ja jadę ze Śląska, spotkajmy się na widowni.' },
                { a: ['Magda Lewandowska','pl'], at: '2026-03-12T17:03', body: 'Jeśli zostanie miejsce, chętnie dołączę. Mogę zabrać termos z naparem na drogę.' },
              ] },
            { id: 'st-w2', title: 'Kąpiel w stawie między seansami: jak zacząć?', a: ['Kasia Nowicka','pl'], at: '2026-03-11T07:45',
              body: 'Po seansie wchodzimy do stawu. Woda jest zimna, więc zaczynamy spokojnie. Kto pierwszy raz, niech da znać, wejdziemy razem.',
              replies: [
                { a: ['Agnieszka Dąbrowska','pl'], at: '2026-03-11T09:12', body: 'Pierwszy raz. Ile minut w wodzie na start?' },
                { a: ['Kasia Nowicka','pl'], at: '2026-03-11T09:30', body: 'Na początek minuta, góra dwie. Ważniejsze jest spokojne oddychanie niż czas.' },
              ] },
          ] },
      ] },
      { name: 'Społeczność', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', unread: 3,
          desc: 'Wszystko o saunowaniu, co nie pasuje do pozostałych kanałów.',
          threads: [
            { id: 'st-r1', title: 'Najlepsza ceremonia ostatnich tygodni: wasze typy', a: ['Marek Grzenia','pl'], at: '2026-03-08T21:02',
              body: 'Dla mnie wygrywają miód i rozmaryn. A wasze?',
              replies: [
                { a: ['Ola Wrona','pl'], at: '2026-03-08T21:40', body: 'Ta z bębnem. Cisza po ostatnim polaniu była lepsza niż muzyka.' },
                { a: ['Paweł Szulc','pl'], at: '2026-03-09T06:55', body: 'Witkowanie. Człowiek wychodzi jak nowy.' },
                { a: ['Magda Lewandowska','pl'], at: '2026-03-09T09:14', body: 'Też miód, najlepiej z lipą.' },
                { a: ['Bartek Kos','pl'], at: '2026-03-13T13:42', body: 'Cytrusowa. Lekka, idealna po stawie.' },
              ] },
            { id: 'st-r2', title: 'Ręcznik do wachlowania: len czy bawełna?', a: ['Bartek Kos','pl'], at: '2026-03-06T18:20',
              body: 'Chcę ćwiczyć wachlowanie w domowej saunie. Jaki ręcznik kupić na start, żeby nie był za ciężki?',
              replies: [
                { a: ['Marek Grzenia','pl'], at: '2026-03-06T19:01', body: 'Na start bawełna 70 × 140, około 500 g/m². Len jest piękny, ale szybko przesycha i ciężej nim prowadzić powietrze. Ćwicz najpierw bez pary.' },
                { a: ['Magda Lewandowska','pl'], at: '2026-03-06T19:22', body: 'W grupie „Kurs saunamistrza” są notatki o chwycie, polecam.' },
              ] },
            { id: 'st-r3', title: 'Czy ktoś był w Satamie? Warto jechać na weekend?', a: ['Agnieszka Dąbrowska','pl'], at: '2026-03-04T14:10',
              body: 'Planujemy wyjazd do Niemiec za kilka tygodni. Satama czy coś bliżej granicy?',
              replies: [
                { a: ['Marek Grzenia','pl'], at: '2026-03-04T15:33', body: 'Dla mnie Satama, teatr saunowy robi wrażenie. Godziny pokazów sprawdź na karcie obiektu. Jest też grupa jej gości tutaj na portalu.' },
              ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', unread: 0,
          desc: 'Pytania do obiektu i do innych gości.',
          threads: [
            { id: 'st-p1', title: 'Czy można wejść na ceremonię, kiedy już trwa?', a: ['Ola Wrona','pl'], at: '2026-03-05T16:44',
              body: 'Dopiero zaczynam. Jak to zwykle wygląda w saunach z ceremoniami?',
              replies: [
                { a: ['Marek Grzenia','pl'], at: '2026-03-05T17:20', body: 'Zwykle nie, bo każde otwarcie drzwi wypuszcza parę i przerywa ceremonię. Najlepiej przyjść trochę przed czasem, a o zasady w danym miejscu zapytać obsługę.' },
                { a: ['Ola Wrona','pl'], at: '2026-03-05T17:31', body: 'Jasne, dziękuję.' },
              ] },
            { id: 'st-p2', title: 'Czy ktoś był na rodzinnym saunowaniu?', a: ['Tomasz Wilk','pl'], at: '2026-03-02T12:00',
              body: 'Chcemy przyjechać z córką. Skąd wiecie, kiedy są takie terminy?',
              replies: [
                { a: ['Kasia Nowicka','pl'], at: '2026-03-02T12:45', body: 'Terminy są w kalendarzu na karcie obiektu. O wiek dzieci i zasady zapytaj obiekt przed przyjazdem.' },
              ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', unread: 3,
          desc: 'Zdjęcia z obiektu i ceremonii. Bez osób postronnych w kadrze.',
          photos: [
            { src: '../assets/photos/demo-kelo-jezioro.jpg', cap: 'Sauna nad wodą o świcie', a: ['Kasia Nowicka','pl'], at: '2026-03-13T08:10' },
            { src: '../assets/photos/demo-recznik-wiadro.jpg', cap: 'Ręcznik i wiadro przed ceremonią', a: ['Magda Lewandowska','pl'], at: '2026-03-12T17:20' },
            { src: '../assets/photos/demo-kelo-panorama.jpg', cap: 'Widok po porannym morsowaniu', a: ['Paweł Szulc','pl'], at: '2026-03-11T09:05' },
            { src: '../assets/photos/demo-lawa-recznik.jpg', cap: 'Chwila przed seansem', a: ['Ola Wrona','pl'], at: '2026-03-07T12:00' },
          ] },
      ] },
      { name: 'Giełda', channels: [
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', unread: 1,
          desc: 'Odsprzedaż biletów po cenie zakupu albo niższej. Status zmienia sprzedający.',
          threads: [
            { id: 'st-g1', title: 'Show pod Tatrami, {{2026-03-18}}: 2 bilety', a: ['Marek Grzenia','pl'], at: '2026-03-12T21:15',
              ticket: { eventId: 19, qty: 2, price: 160, status: 'aktualne' },
              body: 'Wypadł nam wyjazd. Dwa bilety na środę {{2026-03-18}}, cena za jeden. Przekażę kody mailem.',
              replies: [
                { a: ['Agnieszka Dąbrowska','pl'], at: '2026-03-13T07:50', body: 'Czy można wziąć tylko jeden?' },
                { a: ['Marek Grzenia','pl'], at: '2026-03-13T08:30', body: 'Wolałbym oddać oba razem, ale poczekam do jutra.' },
              ] },
            { id: 'st-g2', title: 'Nocne Mistrzostwa Śląska, {{2026-04-18}}: 1 bilet', a: ['Bartek Kos','pl'], at: '2026-03-10T10:02',
              ticket: { eventId: 791, qty: 1, price: 60, status: 'zarezerwowane' },
              body: 'Kupiłem o jeden za dużo.',
              replies: [
                { a: ['Magda Lewandowska','pl'], at: '2026-03-10T10:40', body: 'Biorę, jeśli Paweł ma jeszcze miejsce w aucie.' },
                { a: ['Bartek Kos','pl'], at: '2026-03-10T11:02', body: 'Zarezerwowany dla Magdy.' },
              ] },
            { id: 'st-g3', title: 'Noc aufguss XXL w Suntago: 2 wejściówki', a: ['Tomasz Wilk','pl'], at: '2026-03-08T16:30',
              ticket: { eventId: 16, qty: 2, price: 159, status: 'aktualne' },
              body: 'Dwie wejściówki na Noc aufguss XXL, {{2026-03-28}}. Cena za jedną.',
              replies: [] },
            { id: 'st-g4', title: 'Noc aufguss w Centrum SPA, {{2026-03-19}}: 1 bilet', a: ['Ola Wrona','pl'], at: '2026-02-26T19:00',
              ticket: { eventId: 14, qty: 1, price: 140, status: 'nieaktualne' },
              body: 'Zmieniły mi się plany.',
              replies: [ { a: ['Ola Wrona','pl'], at: '2026-03-02T09:00', body: 'Sprzedany, dziękuję.' } ] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Satama (obiekt) ───────────────────────── */
  {
    id: 'satama',
    name: 'Satama Sauna Resort & Spa',
    ownerType: 'obiekt',
    owner: { name: 'SATAMA SAUNA RESORT & SPA', display: 'Satama Sauna Resort & Spa', objectId: 55 },
    country: 'Niemcy', flag: 'de',
    members: 1184,
    created: '2025-11-03',
    lastActive: '2026-03-13T11:20',
    desc: 'Polskojęzyczna grupa gości Satamy nad jeziorem Scharmützelsee: wrażenia, pytania, wspólne wyjazdy i giełda biletów.',
    rules: [
      'Ogłoszenia publikują tylko obiekt i moderatorzy.',
      'O rezerwacje i ceny pytamy obiekt. Tu odpowiadają inni goście.',
      'Bilety odsprzedajemy po cenie zakupu albo niższej.',
    ],
    moderators: [ ['Ilona Brzoza','pl'], ['Redakcja aufguss.world','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce',
          desc: 'Komunikaty obiektu i moderatorów.',
          threads: [
            { id: 'sa-o1', pinned: true, title: 'Witajcie w grupie gości Satamy', a: ['Redakcja aufguss.world','pl'], at: '2026-03-06T12:00',
              body: 'W tym kanale będą komunikaty obiektu. Grupa jest przykładowa, więc Satama niczego tu jeszcze nie opublikowała.\n\nGodziny, ceny i plan ceremonii są na karcie obiektu, a wydarzenia w kalendarzu portalu.',
              replies: [
                { a: ['Piotr Mazur','pl'], at: '2026-03-06T13:10', body: 'Dobrze, że jest grupa po polsku.' },
              ] },
          ] },
        { id: 'wydarzenia', name: 'Wydarzenia', kind: 'forum',
          desc: 'Wspólne wyjazdy z Polski, spotkania na miejscu.',
          threads: [
            { id: 'sa-w1', title: 'Wyjazd z Poznania na {{2026-03-14}}: 2 wolne miejsca', a: ['Piotr Mazur','pl'], at: '2026-03-09T19:20',
              body: 'Wybieramy się na noc aufguss z gośćmi specjalnymi. Ruszamy w sobotę rano, wracamy w niedzielę. Dwa wolne miejsca w aucie.',
              replies: [ { a: ['Ewa Sikora','pl'], at: '2026-03-10T07:12', body: 'Chętnie, piszę prywatnie.' } ] },
          ] },
      ] },
      { name: 'Społeczność', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum',
          desc: 'Wrażenia, porady, wszystko o Satamie.',
          threads: [
            { id: 'sa-r1', title: 'Dojazd z Polski: pociąg czy auto?', a: ['Ewa Sikora','pl'], at: '2026-03-03T18:44',
              body: 'Jak zwykle jeździcie? Zastanawiamy się nad weekendem we dwoje.',
              replies: [
                { a: ['Ilona Brzoza','pl'], at: '2026-03-03T19:30', body: 'Autem jest wygodniej, bo masz gdzie zostawić mokre ręczniki. Połączenia sprawdź tuż przed wyjazdem, bo rozkłady się zmieniają.' },
                { a: ['Jana Krüger','de'], at: '2026-03-03T20:05', body: 'Ja wolę pociąg. Po całym dniu w saunie nie chce mi się prowadzić.' },
              ] },
            { id: 'sa-r2', title: 'Pierwszy raz na seans z wenikami. Na co się przygotować?', a: ['Krzysztof Lis','pl'], at: '2026-03-11T21:00',
              body: 'Idziemy we dwoje i trochę się stresujemy.',
              replies: [ { a: ['Lukas Weber','de'], at: '2026-03-12T08:15', body: 'Powiedz prowadzącemu, że to Twój pierwszy raz. Oddychaj spokojnie, a gdy zrobi się za gorąco, po prostu wyjdź.' } ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', desc: 'Pytania do obiektu i gości.',
          threads: [
            { id: 'sa-p1', title: 'Czy w Satamie obowiązuje strefa bez stroju?', a: ['Krzysztof Lis','pl'], at: '2026-03-02T10:00',
              body: 'Pytam przed pierwszą wizytą.',
              replies: [ { a: ['Ilona Brzoza','pl'], at: '2026-03-02T11:30', body: 'Na karcie obiektu jest tak: do basenu wchodzi się tylko bez stroju, w stroju kąpielowym można pływać w jeziorze, a w restauracji i barze obowiązuje szlafrok. W razie wątpliwości zapytaj obiekt.' } ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia gości.',
          photos: [
            { src: '../assets/photos/demo-kelo-panorama.jpg', cap: 'Widok po ostatniej ceremonii', a: ['Ewa Sikora','pl'], at: '2026-03-08T16:00' },
            { src: '../assets/photos/demo-kelo-jezioro.jpg', cap: 'Sauna przy jeziorze', a: ['Jana Krüger','de'], at: '2026-03-07T10:10' },
          ] },
      ] },
      { name: 'Giełda', channels: [
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', desc: 'Odsprzedaż biletów i karnetów.',
          threads: [
            { id: 'sa-g1', title: 'Noc aufguss {{2026-03-14}}: 1 bilet', a: ['Krzysztof Lis','pl'], at: '2026-03-12T12:00',
              ticket: { eventId: 9, qty: 1, price: 55, status: 'aktualne' }, body: 'Nie dam rady przyjechać. Przekażę kod mailem.', currency: 'EUR', replies: [] },
            { id: 'sa-g2', title: 'Aufguss Cup Süd {{2026-03-28}}: 2 bilety', a: ['Jana Krüger','de'], at: '2026-03-11T08:30',
              ticket: { eventId: 792, qty: 2, price: 40, status: 'zarezerwowane' }, currency: 'EUR', body: 'Cena za jeden bilet.',
              replies: [ { a: ['Ewa Sikora','pl'], at: '2026-03-11T09:00', body: 'Biorę oba, napiszę wieczorem.' } ] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Hubert Halny (saunamistrz wymyślony, więc może mieć wymyślone pokazy) ───────────────────────── */
  {
    id: 'hubert-halny',
    name: 'Hubert Halny: ceremonie i pokazy',
    ownerType: 'saunamistrz',
    owner: { name: 'Hubert Halny' },
    country: 'Polska', flag: 'pl',
    members: 341,
    created: '2026-01-12',
    lastActive: '2026-03-12T22:05',
    desc: 'Terminy pokazów i warsztatów, pytania o technikę, zdjęcia z ceremonii.',
    rules: [
      'Terminy pokazów i warsztatów publikują tylko opiekunowie grupy.',
      'Pytania o technikę zadajemy w kanale Pytania do mistrza, żeby odpowiedzi zostały dla innych.',
      'Nagrania ceremonii publikujemy tylko za zgodą obiektu.',
    ],
    moderators: [ ['Redakcja aufguss.world','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', desc: 'Terminy pokazów i warsztatów.',
          threads: [
            { id: 'hh-o1', pinned: true, title: 'Najbliższe pokazy w Chochołowskich Termach: {{2026-03-18}} i {{2026-03-21}}', a: ['Redakcja aufguss.world','pl'], at: '2026-03-04T20:00',
              body: 'Show pod Tatrami w środę {{2026-03-18}} i w sobotę {{2026-03-21}}. Godziny i bilety są w kalendarzu.',
              replies: [
                { a: ['Natalia Wójcik','pl'], at: '2026-03-04T20:31', body: 'Będziemy w sobotę całą ekipą z Krakowa.' },
                { a: ['Bartek Kos','pl'], at: '2026-03-04T21:02', body: 'Też będziemy, do zobaczenia w kolejce po ręcznik.' },
              ] },
            { id: 'hh-o2', title: 'Trzydniowe warsztaty, {{2026-03-31/2026-04-02}}: trwają zapisy', a: ['Redakcja aufguss.world','pl'], at: '2026-03-11T10:00',
              body: 'Miejsce: Chochołowskie Termy. Technika ręcznika, budowa ceremonii, praca z muzyką i głosem. Cenę i liczbę wolnych miejsc zobaczysz przy wydarzeniu w kalendarzu.',
              replies: [] },
          ] },
      ] },
      { name: 'Ceremonie', channels: [
        { id: 'pytania', name: 'Pytania do mistrza', kind: 'forum', desc: 'Technika, aromaty, budowa ceremonii.',
          threads: [
            { id: 'hh-p1', title: 'Jak ćwiczyć wachlowanie, żeby nie bolały barki?', a: ['Natalia Wójcik','pl'], at: '2026-03-07T18:00',
              body: 'Po 10 minutach treningu z ręcznikiem bolą mnie barki. Co robię źle?',
              replies: [
                { a: ['Bartek Kos','pl'], at: '2026-03-07T21:10', body: 'Mnie pomógł lżejszy ręcznik i krótkie serie, po 2 minuty, przed lustrem.' },
                { a: ['Ola Wrona','pl'], at: '2026-03-08T09:00', body: 'A u mnie rozgrzewka barków przed treningiem.' },
              ] },
            { id: 'hh-p2', title: 'Ile olejku eterycznego na wiadro?', a: ['Kamil Duda','pl'], at: '2026-03-10T17:40',
              body: 'Wiadro 5 litrów, sauna na 20 osób. Od ilu kropli zacząć?',
              replies: [ { a: ['Ola Wrona','pl'], at: '2026-03-12T22:05', body: 'Na kursie uczyli nas zaczynać od mniejszej ilości, niż podaje producent na etykiecie, i dokładać powoli.' } ] },
          ] },
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', desc: 'Wrażenia po pokazach.',
          threads: [
            { id: 'hh-r1', title: 'Muzyka czy cisza? Co wolicie na ceremonii', a: ['Kamil Duda','pl'], at: '2026-03-09T23:10',
              body: 'Lubię, gdy muzyka prowadzi całą ceremonię, ale znajomi wolą ciszę po ostatnim polaniu. A Wy?',
              replies: [ { a: ['Natalia Wójcik','pl'], at: '2026-03-10T08:00', body: 'Jedno i drugie. Najpierw muzyka, na koniec minuta ciszy.' } ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia z pokazów.',
          photos: [
            { src: '../assets/people/maciej-piczura/03-wanga-towel-front.webp', cap: 'Praca ręcznikiem. Zdjęcie: Wanga Sauna & Spa', a: ['Redakcja aufguss.world','pl'], at: '2026-03-09T18:00' },
            { src: '../assets/people/maciej-piczura/06-wanga-pouring-stones.webp', cap: 'Polewanie kamieni. Zdjęcie: Wanga Sauna & Spa', a: ['Redakcja aufguss.world','pl'], at: '2026-02-21T15:00' },
          ] },
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', desc: 'Bilety na pokazy i warsztaty.',
          threads: [
            { id: 'hh-g1', title: 'Show pod Tatrami {{2026-03-18}}: 1 bilet', a: ['Kamil Duda','pl'], at: '2026-03-11T19:00',
              ticket: { eventId: 19, qty: 1, price: 150, status: 'aktualne' }, body: 'Nie dam rady przyjechać w środę.', replies: [] },
            { id: 'hh-g2', title: 'Warsztaty {{2026-03-31/2026-04-02}}: miejsce do przejęcia', a: ['Natalia Wójcik','pl'], at: '2026-03-08T12:00',
              ticket: { eventId: 20, qty: 1, price: 1450, status: 'zarezerwowane' }, body: 'Przejęcie miejsca za zgodą organizatora.',
              replies: [ { a: ['Zofia Kaczmarek','pl'], at: '2026-03-08T13:00', body: 'Biorę, napiszę wieczorem.' } ] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Turniej Trzech Saun (organizator turnieju) ─────────────────────────
     Turniej prawdziwy, więc bez zmyślonych sędziów, zawodników i dyskusji. Wątki to przykładowe wpisy redakcji portalu
     z faktami z data/tournaments-data.js. Docelowo grupę przejmuje organizator. */
  {
    id: 'turniej-trzech-saun', real: true, sample: true, // terminy prawdziwe, więc dat i wpisów nie przesuwamy; sama grupa jest przykładowa
    name: 'Turniej Trzech Saun',
    ownerType: 'turniej',
    owner: { name: 'Turniej Trzech Saun', href: 'tournaments.html?t=turniej-trzech-saun' },
    country: 'Polska', flag: 'pl',
    members: 94,
    created: '2026-03-13',
    lastActive: '2026-03-13T09:20',
    desc: 'Grupa turnieju w Sommer Residence w Kuniowie: komunikaty organizatora, pytania o zasady i punktację, rozmowy kibiców. Grupa przykładowa, czeka na przejęcie przez organizatora.',
    rules: [
      'Ogłoszenia publikują tylko organizator i moderatorzy.',
      'O notach sędziowskich rozmawiamy rzeczowo, bez oceniania osób.',
      'Zdjęcia z saun tylko za zgodą sfotografowanych osób.',
    ],
    moderators: [ ['Redakcja aufguss.world','pl'] ],
    categories: [
      { name: 'Turniej', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', desc: 'Komunikaty organizatora: terminy, program, wyniki.',
          threads: [
            { id: 'tt-o1', pinned: true, title: 'Terminy na 2026: trzy turnieje eliminacyjne i finał', a: ['Redakcja aufguss.world','pl'], at: '2026-03-13T09:00',
              body: 'Sommer HOT: 29–31 maja\nRelax Cup: 7–9 sierpnia\nBanya Cup: 16–18 października\nFinał: 11–13 grudnia (piątek Relax, sobota HOT, niedziela Banya)\n\nWszystkie etapy odbywają się w Sommer Residence w Kuniowie. Wyniki opublikuje organizator.\n\nWpis przykładowy redakcji portalu.',
              replies: [] },
          ] },
        { id: 'regulamin', name: 'Regulamin i punktacja', kind: 'forum', desc: 'Pytania o zasady i karty oceny.',
          threads: [
            { id: 'tt-r1', title: 'Jak liczy się głosy publiczności?', a: ['Redakcja aufguss.world','pl'], at: '2026-03-13T09:20',
              body: 'Odrzuca się jeden najwyższy i jeden najniższy głos, a średnią pozostałych mnoży przez 10. Ten wynik nie wlicza się do punktacji turnieju. Decyduje o Nagrodzie Publiczności.\n\nWpis przykładowy redakcji portalu.',
              replies: [] },
            { id: 'tt-r2', title: 'Co decyduje o wyniku finału?', a: ['Redakcja aufguss.world','pl'], at: '2026-03-13T09:10',
              body: 'Suma punktów sędziów z trzech konkurencji: Relax, HOT i Banya. Do finału przechodzi najlepsza piątka z każdego turnieju eliminacyjnego.\n\nWpis przykładowy redakcji portalu.',
              replies: [] },
          ] },
      ] },
      { name: 'Kibice', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', desc: 'Wrażenia, kibicowanie, wspólne wyjazdy.', threads: [] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia z turnieju.', photos: [] },
      ] },
    ],
  },

  /* ───────────────────────── Kurs saunamistrza (grupa przykładowa; id zostaje, bo jest w zapisanych ustawieniach) ───────────────────────── */
  {
    id: 'akademia-saunamistrza',
    name: 'Kurs saunamistrza: grupa uczestników',
    ownerType: 'szkolenie',
    owner: { name: 'Przykładowy kurs podstawowy', href: 'calendar.html?event=5' },
    country: 'Polska', flag: 'pl',
    members: 147,
    created: '2025-09-01',
    lastActive: '2026-03-13T10:05',
    desc: 'Grupa kursantów i absolwentów szkoleń saunamistrzowskich. Materiały, pytania o kurs, giełda miejsc.',
    rules: [
      'Materiały kursowe udostępniamy tylko w tej grupie.',
      'Pytania o kurs zadajemy w kanale Pytania, odpowiedzi zostają dla kolejnych roczników.',
      'Miejsca na kursach przekazujemy za zgodą organizatora.',
    ],
    moderators: [ ['Opiekun grupy','pl'], ['Andrea Rossi','it'] ],
    categories: [
      { name: 'Kurs', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', unread: 1, desc: 'Terminy kursów i zmiany w planie.',
          threads: [
            { id: 'ak-o1', pinned: true, title: 'Kurs podstawowy w Termach Cieplickich, {{2026-03-24/2026-03-26}}', a: ['Opiekun grupy','pl'], at: '2026-03-13T10:05',
              body: 'Zabierzcie dwa ręczniki, klapki i zeszyt. Godzinę i miejsce zbiórki podamy w tym kanale przed kursem.',
              replies: [] },
          ] },
        { id: 'materialy', name: 'Materiały', kind: 'forum', unread: 0, desc: 'Notatki, nagrania i lektury dla kursantów.',
          threads: [
            { id: 'ak-m1', title: 'Chwyt ręcznika: film i notatki z zajęć', a: ['Opiekun grupy','pl'], at: '2026-03-03T12:00',
              body: 'Notatki z zajęć o chwycie i prowadzeniu powietrza. Przed kursem obejrzyjcie film z ćwiczeniami, trwa 12 minut.',
              replies: [ { a: ['Zofia Kaczmarek','pl'], at: '2026-03-03T18:00', body: 'Bardzo pomocne, dziękuję.' } ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', unread: 2, desc: 'Pytania o kurs i egzamin.',
          threads: [
            { id: 'ak-p1', title: 'Czy po kursie podstawowym można prowadzić ceremonie?', a: ['Zofia Kaczmarek','pl'], at: '2026-03-10T19:00',
              body: 'Czy certyfikat wystarczy, żeby obiekt mógł mnie zatrudnić?',
              replies: [
                { a: ['Opiekun grupy','pl'], at: '2026-03-10T20:10', body: 'Certyfikat potwierdza ukończenie kursu. O zatrudnieniu decyduje obiekt, zwykle po próbnej ceremonii.' },
                { a: ['Andrea Rossi','it'], at: '2026-03-11T08:30', body: 'Polecam też staż w obiekcie, choćby kilka weekendów.' },
              ] },
          ] },
      ] },
      { name: 'Absolwenci', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', unread: 0, desc: 'Absolwenci i praca w obiektach.',
          threads: [
            { id: 'ak-r1', title: 'Szukam obiektu na staż w okolicach Wrocławia', a: ['Michał Baran','pl'], at: '2026-03-06T10:00',
              body: 'Niedawno skończyłem kurs. Szukam obiektu, który przyjmie mnie na weekendowe staże.', replies: [] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', unread: 0, desc: 'Zdjęcia z zajęć.',
          photos: [
            { src: '../assets/photos/demo-szkolenie.jpg', cap: 'Zajęcia z chwytu ręcznika', a: ['Opiekun grupy','pl'], at: '2026-02-12T11:00' },
            { src: '../assets/photos/demo-recznik-wiadro.jpg', cap: 'Ręcznik i wiadro przed zajęciami', a: ['Zofia Kaczmarek','pl'], at: '2026-02-12T13:00' },
          ] },
        { id: 'gielda', name: 'Giełda miejsc', kind: 'tickets', unread: 0, desc: 'Przekazanie miejsc na kursach.',
          threads: [
            { id: 'ak-g1', title: 'Kurs podstawowy {{2026-03-24/2026-03-26}}: odstąpię miejsce', a: ['Michał Baran','pl'], at: '2026-03-09T09:00',
              ticket: { eventId: 5, qty: 1, price: 1200, status: 'aktualne' }, body: 'Zmiana planów w pracy. Przekazanie za zgodą organizatora.', replies: [] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Saunowanie na Pomorzu (społeczność) ───────────────────────── */
  {
    id: 'saunowanie-pomorze',
    name: 'Saunowanie na Pomorzu',
    ownerType: 'spolecznosc',
    owner: { name: 'Wojciech Kadź', href: 'blog.html?blog=wojciech-kadz' },
    country: 'Polska', flag: 'pl',
    members: 86,
    created: '2026-02-01',
    lastActive: '2026-03-10T20:00',
    desc: 'Społeczność saunujących z Pomorza: obiekty od Słupska po Gdańsk, wspólne wyjazdy na noce aufguss i morsowanie.',
    rules: [ 'Piszemy życzliwie. Bez reklam.', 'Wydarzenia dodajemy z datą i miejscem.' ],
    moderators: [ ['Wojciech Kadź','pl'] ],
    categories: [
      { name: 'Ogólne', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', desc: 'Najważniejsze informacje.',
          threads: [
            { id: 'po-o1', pinned: true, title: 'Witajcie w grupie', a: ['Wojciech Kadź','pl'], at: '2026-02-01T12:00',
              body: 'Grupa dla wszystkich, którzy saunują na Pomorzu. Wydarzenia dodawajcie w kanale Wydarzenia.', replies: [] },
          ] },
        { id: 'wydarzenia', name: 'Wydarzenia', kind: 'forum', desc: 'Noce aufguss i wyjazdy.',
          threads: [
            { id: 'po-w1', title: 'Noc aufguss w Centrum SPA w Słupsku, {{2026-03-19}}', a: ['Wojciech Kadź','pl'], at: '2026-03-10T20:00',
              body: 'Program i bilety są przy wydarzeniu w kalendarzu. Kto się wybiera?', replies: [ { a: ['Iga Malinowska','pl'], at: '2026-03-10T20:40', body: 'Ja, z dwiema koleżankami.' } ] },
          ] },
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', desc: 'Wszystko inne.', threads: [] },
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', desc: 'Bilety na wydarzenia na Pomorzu.',
          threads: [
            { id: 'po-g1', title: 'Noc aufguss w Słupsku: 1 bilet', a: ['Iga Malinowska','pl'], at: '2026-03-10T21:00',
              ticket: { eventId: 14, qty: 1, price: 89, status: 'aktualne' }, body: 'Koleżanka nie może jechać.', replies: [] },
          ] },
      ] },
    ],
  },
];

/* Szablony kanałów dla formularza „Załóż grupę" */

/* ───────────────────────── Grupy pokazowe pięciu saunamistrzów ─────────────────────────
   Osoby są prawdziwe i NIC tu nie mówią: rozmowy prowadzą zmyśleni uczestnicy, a ogłoszenia podpisuje redakcja portalu i powtarza w nich
   prawdziwe terminy z data/events-data.js. real:true = dat nie przesuwamy, sample:true = podpis „Przykład”. Docelowo grupę przejmuje saunamistrz. */
(function(){
  const RED = ['Redakcja aufguss.world','pl'], who = (name, flag='pl') => [name, flag];   // każda grupa ma własnych zmyślonych uczestników
  const RZ = { a:who('Tereza Malá','cz'), b:who('Igor Sawicki'), c:who('Sanne de Wit','nl'), d:who('Marta Lis') }, DS = { a:who('Klaudia Pawlik'), b:who('Szymon Gryc'), c:who('Beata Nocoń') },
    RS = { a:who('Hubert Zając'), b:who('Karolina Flis'), c:who('Olek Baran'), d:who('Monika Rusin') }, SO = { a:who('Grażyna Lipska'), b:who('Tymon Wrzos') };
  const rules = ['Terminy publikują tylko właściciel grupy i moderatorzy.','Pytania o technikę zadajemy w kanale Pytania, żeby odpowiedzi zostały dla innych.','Zdjęcia i nagrania z saun tylko za zgodą obiektu i osób w kadrze.'];
  const group = (id, person, country, flag, members, name, desc, ann, ask, talk, room={ name:'Rozmowy', desc:'Wrażenia po seansach i wspólne wyjazdy.' }) => ({
    id, name, ownerType:'saunamistrz', owner:{ name:person }, real:true, sample:true, country, flag, members, created:'2026-12-01', lastActive:[...ann, ...ask, ...talk].map(t=>(t.replies||[]).map(r=>r.at).concat(t.at)).flat().sort().pop(), desc, rules, moderators:[RED],
    categories:[
      { name:'Informacje', channels:[{ id:'ogloszenia', name:'Ogłoszenia', kind:'announce', desc:'Terminy występów, szkoleń i startów.', threads:ann }] },
      { name:'Ceremonie', channels:[{ id:'pytania', name:'Pytania', kind:'forum', desc:'Technika, muzyka, aromaty i budowa ceremonii.', threads:ask }, { id:'rozmowy', name:room.name, kind:'forum', desc:room.desc, threads:talk }, { id:'zdjecia', name:'Zdjęcia', kind:'photos', desc:'Zdjęcia uczestników.', photos:[] }] },
    ],
  });
  const t = (id, title, a, at, body, replies=[], pinned) => ({ id, title, a, at, body, replies:replies.map(([a, at, body]) => ({ a, at, body })), ...(pinned ? { pinned:true } : {}) });
  window.AUFGUSS_GROUPS.push(
    group('maciej-piczura', 'Maciej Piczura', 'Polska', 'pl', 612, 'Maciej Piczura: ceremonie i starty', 'Grupa gości i kibiców: terminy startów, pytania o technikę, rozmowy po ceremoniach.',
      [ t('mp-o1', 'Mistrzostwa Świata The Battle of Gladiators, 23–27 lutego 2027 w Czeladzi', RED, '2026-12-18T09:00', 'Nazwisko jest na liście osób z kwalifikacją. Program i bilety znajdziesz przy wydarzeniu w kalendarzu.\n\nŹródło: lista kwalifikacji na aufguss-wcf.com, stan z 23 grudnia 2026.', [[['Natalia Wójcik','pl'], '2026-12-18T10:31', 'Będziemy całą ekipą z Krakowa.'], [['Bartek Kos','pl'], '2026-12-18T11:02', 'Też będziemy, do zobaczenia w kolejce po ręcznik.']], true),
        t('mp-o2', 'Innych terminów jeszcze nie znamy', RED, '2026-12-20T10:00', 'Grupa jest przykładowa. Kiedy pojawi się nowy termin ze źródłem, zobaczysz go w kalendarzu i na profilu.') ],
      [ t('mp-p1', 'Jak ćwiczyć wachlowanie, żeby nie bolały barki?', ['Natalia Wójcik','pl'], '2026-12-14T18:00', 'Po 10 minutach treningu z ręcznikiem bolą mnie barki. Co robię źle?', [[['Bartek Kos','pl'], '2026-12-14T21:10', 'Mnie pomógł lżejszy ręcznik i krótkie serie, po 2 minuty, przed lustrem.'], [['Ola Wrona','pl'], '2026-12-15T09:00', 'A u mnie rozgrzewka barków przed treningiem.']]),
        t('mp-p2', 'Od czego zacząć pierwszą własną ceremonię?', ['Kamil Duda','pl'], '2026-12-22T17:40', 'Mam trzy ulubione zapachy i pomysł na muzykę, ale nie wiem, w jakiej kolejności to ułożyć.', [[['Ola Wrona','pl'], '2026-12-22T20:05', 'Najlżejszy zapach na początek, najmocniejszy na środek. Tak uczyli nas na kursie.']]) ],
      [ t('mp-r1', 'Muzyka czy cisza? Co wolicie na ceremonii', ['Kamil Duda','pl'], '2026-12-16T21:10', 'Lubię, gdy muzyka prowadzi całą ceremonię, ale znajomi wolą ciszę po ostatnim polaniu. A Wy?', [[['Natalia Wójcik','pl'], '2026-12-17T08:00', 'Jedno i drugie. Najpierw muzyka, na koniec minuta ciszy.']]) ]),
    group('robert-zidek', 'Robert Zídek', 'Czechy', 'cz', 486, 'Róbert Židek: ceremonie i warsztaty', 'Terminy pokazów i warsztatów, pytania o technikę i wspólne wyjazdy na ceremonie.',
      [ t('rz-o1', 'Pokazy noworoczne w Thermen Bussloo, 31 grudnia i 1 stycznia', RED, '2026-12-18T10:00', 'Agenda obiektu zapowiada trzy specjalne sesje z gościem specjalnym. Miejsce na jednej kosztuje 5 €, rezerwacja przy wejściu.\n\nŹródło: agenda na thermenbussloo.nl, stan z 23 grudnia 2026.', [[RZ.c, '2026-12-18T12:20', 'Będę 1 stycznia. Kto jeszcze tego dnia?']], true),
        t('rz-o2', 'Modern Classic Waving Workshop, 4–5 lutego 2027 w Norfolk', RED, '2026-12-20T09:30', 'Dwa dni pracy nad techniką, 325 £. Zapisy na stronie organizatora, firmy Anada. Szczegóły są w kalendarzu.\n\nŹródło: strona organizatora, stan z 23 grudnia 2026.') ],
      [ t('rz-p1', 'Czy na warsztat w Norfolk wystarczy kurs podstawowy?', RZ.b, '2026-12-20T18:05', 'Mam za sobą podstawy i pół roku prowadzenia seansów. Ktoś był na podobnym warsztacie?', [[RZ.a, '2026-12-20T19:40', 'W opisie jest napisane, że to dla osób po kursie podstawowym, więc powinno wystarczyć.'], [RZ.d, '2026-12-20T20:02', 'Ja jadę po podstawowym i jednym sezonie. Zobaczymy się na miejscu.']]) ],
      [ t('rz-r1', 'Relaks czy freestyle: na co jedziecie najchętniej?', RZ.d, '2026-12-14T20:15', 'Ja po ciężkim tygodniu wybieram spokojny seans, ale na zawodach oglądam tylko freestyle.', [[RZ.a, '2026-12-14T21:02', 'Jedno i drugie, najlepiej tego samego wieczoru.'], [RZ.c, '2026-12-15T07:50', 'Relaks. Zasypiam w szlafroku na leżaku i to jest plan.']]) ]),
    group('dominika-szoltysek', 'Dominika Szołtysek', 'Polska', 'pl', 238, 'Dominika Szołtysek: ceremonie i starty', 'Grupa kibiców i gości Saun Książęcych: terminy startów, rozmowy po seansach, zdjęcia.',
      [ t('ds-o1', 'Mistrzostwa świata The Battle of Gladiators, 23–27 lutego 2027 w Czeladzi', RED, '2026-12-19T11:00', 'Nazwisko jest na liście osób z kwalifikacją. Program i bilety znajdziesz przy wydarzeniu w kalendarzu.\n\nŹródło: lista kwalifikacji na aufguss-wcf.com, stan z 23 grudnia 2026.', [[DS.b, '2026-12-19T13:10', 'Kto ma wolny czwartek?'], [DS.a, '2026-12-19T13:42', 'Ja. Biorę transparent!']], true),
        t('ds-o2', 'Masters Freestyle Aufguss, 15–17 lutego 2027 w Infinit Sen', RED, '2026-12-19T11:20', 'Kwalifikacje w Senohrabach pod Pragą, bilety od 1 790 Kč na stronie obiektu.\n\nŹródło: lista startowa na sen.infinit.cz, stan z 23 grudnia 2026.') ],
      [ t('ds-p1', 'Od czego zacząć freestyle?', DS.c, '2026-12-12T17:30', 'Umiem podstawowe rzuty, ale gubię rytm przy szybszej muzyce. Jak ćwiczycie?', []) ],
      [ t('ds-r1', 'Kto jedzie do Senohrab w lutym?', DS.b, '2026-12-20T20:00', 'Szukam dwóch osób do auta ze Śląska, wyjazd 15 lutego rano.', [[DS.a, '2026-12-20T21:15', 'Ja chętnie, dam znać po świętach.'], [DS.c, '2026-12-21T06:58', 'To ja biorę drugie miejsce. Dorzucam się do paliwa.']]) ], { name:'Wspólne wyjazdy', desc:'Kto jedzie, skąd i czym.' }),
    group('radoslaw-sieraj', 'Radosław Sieraj', 'Polska', 'pl', 354, 'Radosław Sieraj i Akademia Bułgara', 'Terminy kursów i campów, pytania o technikę, rozmowy uczestników szkoleń.',
      [ t('rs-o1', 'Camp Bułgara VI, 10–14 marca 2027 w Rzece Miodu', RED, '2026-12-17T09:00', 'Ręcznik i praca z muzyką, wachlarz oraz aromaterapia. W pakiecie są noclegi i wyżywienie, cena po kontakcie z organizatorem.\n\nŹródło: kalendarz na sieraj.pl, stan z 23 grudnia 2026.', [[RS.d, '2026-12-17T10:12', 'Czy ktoś jedzie z Lublina?']], true),
        t('rs-o2', 'Szkolenie z ręcznika i wachlarza, 22–24 stycznia 2027 w Słupsku', RED, '2026-12-21T09:15', 'Trzy dni w Parku Wodnym Trzy Fale. Plan każdego dnia jest przy wydarzeniu w kalendarzu.\n\nŹródło: kalendarz na sieraj.pl, stan z 23 grudnia 2026.') ],
      [ t('rs-p1', 'Jaki ręcznik na początek?', RS.b, '2026-12-15T19:00', 'Waham się między 75 × 100 a mniejszym. Mam 160 cm wzrostu.', [[RS.a, '2026-12-15T20:22', 'Pożycz oba na kursie i sprawdź. Mnie mniejszy mniej męczy barki.'], [RS.c, '2026-12-16T09:10', 'Mam 165 cm i pracuję na 75 × 100. Kwestia tygodnia, dwóch.']]) ],
      [ t('rs-r1', 'Lista utworów do ćwiczenia rzutów', RS.c, '2026-12-21T21:40', 'Zbieram utwory o stałym tempie, dobre na pierwsze choreografie. Dopisujcie swoje.', [[RS.d, '2026-12-22T08:05', 'Coś około 90 uderzeń na minutę, wolniej trudniej utrzymać ręcznik w powietrzu.']]) ], { name:'Muzyka do ćwiczeń', desc:'Utwory, tempo i pierwsze choreografie.' }),
    group('robert-sochacki', 'Robert Sochacki', 'Polska', 'pl', 127, 'Robert Sochacki: seanse z opowieścią', 'Grupa gości, którzy lubią seanse z historią: wspomnienia, ulubione tytuły, wspólne wyjazdy.',
      [ t('so-o1', 'Witajcie w grupie', RED, '2026-12-10T10:00', 'Grupa jest przykładowa. Nowych terminów jeszcze nie znamy, a repertuar i wyniki są na profilu.', [], true) ],
      [ t('so-p1', 'Jak przygotować się do seansu hot?', SO.b, '2026-12-13T16:20', 'Pierwszy raz idę na taki seans. Dolna ława wystarczy?', []) ],
      [ t('so-r1', 'Który seans z opowieścią pamiętacie najlepiej?', SO.a, '2026-12-16T19:30', 'U mnie wygrywa kolejowa podróż malarza po Europie. A u Was?', [[SO.b, '2026-12-16T20:10', 'Ogrodnik i magiczna furtka, za spokojne zakończenie.']]) ], { name:'Ulubione tytuły', desc:'Seanse, do których chce się wracać.' }));
})();

window.AUFGUSS_GROUP_TEMPLATES = [
  { id: 'obiekt', name: 'Obiekt saunowy', note: 'Pełny zestaw dla obiektu z ceremoniami i gośćmi',
    categories: [ ['Informacje', [['ogloszenia','Ogłoszenia','announce'],['wydarzenia','Wydarzenia','forum']]], ['Społeczność', [['rozmowy','Rozmowy','forum'],['pytania','Pytania','forum'],['zdjecia','Zdjęcia','photos']]], ['Giełda', [['gielda','Giełda biletów','tickets']]] ] },
  { id: 'saunamistrz', name: 'Saunamistrz', note: 'Terminy pokazów, pytania o technikę, zdjęcia',
    categories: [ ['Informacje', [['ogloszenia','Ogłoszenia','announce']]], ['Ceremonie', [['pytania','Pytania do mistrza','forum'],['rozmowy','Rozmowy','forum'],['zdjecia','Zdjęcia','photos'],['gielda','Giełda biletów','tickets']]] ] },
  { id: 'turniej', name: 'Turniej', note: 'Komunikaty organizatora, regulamin, kibice',
    categories: [ ['Turniej', [['ogloszenia','Ogłoszenia','announce'],['regulamin','Regulamin i punktacja','forum']]], ['Kibice', [['rozmowy','Rozmowy','forum'],['zdjecia','Zdjęcia','photos'],['gielda','Giełda biletów','tickets']]] ] },
  { id: 'szkolenie', name: 'Szkolenie', note: 'Materiały dla kursantów i pytania do trenerów',
    categories: [ ['Kurs', [['ogloszenia','Ogłoszenia','announce'],['materialy','Materiały','forum'],['pytania','Pytania','forum']]], ['Absolwenci', [['rozmowy','Rozmowy','forum'],['gielda','Giełda miejsc','tickets']]] ] },
  { id: 'minimalny', name: 'Minimalny', note: 'Tylko Ogłoszenia i Rozmowy, kanały dodasz później',
    categories: [ ['Ogólne', [['ogloszenia','Ogłoszenia','announce'],['rozmowy','Rozmowy','forum']]] ] },
];

/* Szkoleniowcy nie mają przykładowych grup: na ich profilach były wymyślone rozmowy i liczba członków (Kamil, 23.12.2026: „W szkoleniowcach pokazujemy fikcję”).
   Grupa wróci, gdy założy ją sam szkoleniowiec. */
window.AUFGUSS_GROUPS = window.AUFGUSS_GROUPS.filter(g => !['radoslaw-sieraj', 'robert-zidek'].includes(g.id));
