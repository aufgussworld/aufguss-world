/* Grupy aufguss.world (forum z kanałami, nie czat) — dane demonstracyjne dla design-v2/groups.html i group.html.
   Docelowo z backendu (groups, channels, threads, posts, memberships, notification_prefs).
   ownerType: obiekt | saunamistrz | turniej | szkolenie | spolecznosc
   owner: { name, objectId? (AUFGUSS_OBJECTS), href? (gdy nie obiekt i nie saunamistrz) }
   Kanał: kind = announce (piszą tylko właściciel i moderatorzy) | forum | tickets | photos
   Autor: a:[imię i nazwisko, kod flagi]. Daty w czasie lokalnym; „dziś" w danych demo = 13.03.2026.
   Wątek giełdy: ticket:{ eventId (AUFGUSS_EVENTS), qty, price, status: aktualne|zarezerwowane|nieaktualne }.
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
    desc: 'Grupa gości Saunowego Stawu: grafik ceremonii, wspólne wyjazdy, giełda biletów i zdjęcia. Zamiast jednego czatu na Messengerze osobne kanały i powiadomienia tylko z tego, co cię interesuje.',
    rules: [
      'Piszemy w kanale, do którego temat pasuje. Ogłoszenia publikuje tylko obiekt i moderatorzy.',
      'Bilety odsprzedajemy wyłącznie po cenie zakupu albo niższej. Bez pośredników.',
      'Zdjęcia z saun tylko bez osób postronnych w kadrze i za zgodą sfotografowanych.',
      'Szanujemy saunamistrzów i siebie nawzajem. Spam i reklamy usuwamy bez ostrzeżenia.',
    ],
    moderators: [ ['Arek Dan','pl'], ['Magda Lewandowska','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', unread: 2,
          desc: 'Grafik ceremonii, zmiany godzin otwarcia, komunikaty obiektu.',
          threads: [
            { id: 'st-o1', pinned: true, title: 'Przenosimy się z Messengera: jak ustawić powiadomienia', a: ['Saunowy Staw','pl'], at: '2026-03-01T10:00',
              body: 'Od marca wszystkie komunikaty obiektu publikujemy tutaj, w kanale Ogłoszenia. Grupa na Messengerze zostaje do końca miesiąca, potem ją zamykamy.\n\nNajważniejsza różnica: powiadomienia ustawiasz osobno dla każdego kanału. Domyślnie dostajesz tylko Ogłoszenia. Jeśli chcesz wiedzieć o nowych biletach na giełdzie, włącz w kanale Giełda biletów skrót dzienny. Rozmowy możesz zostawić bez powiadomień i zaglądać, kiedy masz ochotę.',
              replies: [
                { a: ['Paweł Szulc','pl'], at: '2026-03-01T11:24', body: 'Wreszcie. Na Messengerze miałem 60 wiadomości dziennie i ani jednej o grafiku.' },
                { a: ['Kasia Nowicka','pl'], at: '2026-03-01T12:05', body: 'Ustawiłam giełdę na skrót dzienny, rozmowy wyciszone. Dokładnie tego brakowało.' },
                { a: ['Saunowy Staw','pl'], at: '2026-03-01T12:40', body: 'Dziękujemy. Jeśli coś nie działa, piszcie w kanale Pytania.' },
              ] },
            { id: 'st-o2', title: 'Grafik ceremonii na weekend 14–15 marca', a: ['Saunowy Staw','pl'], at: '2026-03-12T18:30',
              body: 'Sobota: 12:00 ceremonia ziołowa (Arek Dan), 15:00 aufguss z miodem, 18:00 ceremonia z muzyką na żywo, 20:30 rytuał w saunie nad stawem.\nNiedziela: 11:00 poranny aufguss z kąpielą w stawie, 14:00 ceremonia cytrusowa, 17:00 wenik w banii.\n\nZapisy na ceremonię nad stawem w recepcji od godziny 10:00, liczba miejsc 18.',
              replies: [
                { a: ['Ola Wrona','pl'], at: '2026-03-12T19:02', body: 'Czy na 20:30 trzeba mieć osobny bilet, czy wystarczy wejściówka dzienna?' },
                { a: ['Arek Dan','pl'], at: '2026-03-12T19:15', body: '@Ola Wrona wystarczy bilet dzienny, zapis w recepcji jest tylko po to, żeby nie było więcej niż 18 osób w saunie.' },
              ] },
            { id: 'st-o3', title: 'Przerwa techniczna sauny parowej we wtorek 17 marca', a: ['Saunowy Staw','pl'], at: '2026-03-13T09:10',
              body: 'We wtorek 17 marca w godzinach 8:00–14:00 wymieniamy generator pary. Sauna parowa będzie nieczynna, pozostałe sauny i staw działają normalnie. Ceremonia o 12:00 odbędzie się w saunie fińskiej.',
              replies: [] },
          ] },
        { id: 'wydarzenia', name: 'Wydarzenia', kind: 'forum', unread: 1,
          desc: 'Noce aufguss, wspólne wyjazdy na turnieje i spotkania gości.',
          threads: [
            { id: 'st-w1', title: 'Jedziemy razem na Mistrzostwa Polski PTS Classic do Słupska?', a: ['Paweł Szulc','pl'], at: '2026-03-09T20:11',
              body: 'Mistrzostwa w Centrum SPA w Słupsku 21–22 marca. Mam 3 wolne miejsca w aucie, wyjazd w sobotę o 7:00 spod obiektu. Koszty paliwa dzielimy na wszystkich.',
              replies: [
                { a: ['Bartek Kos','pl'], at: '2026-03-09T21:30', body: 'Biorę jedno miejsce. Wracamy w sobotę wieczorem czy zostajemy na finał?' },
                { a: ['Paweł Szulc','pl'], at: '2026-03-09T21:48', body: 'Plan jest taki, żeby zostać na finał w niedzielę. Nocleg każdy we własnym zakresie.' },
                { a: ['Jeremi Dygas','pl'], at: '2026-03-10T08:20', body: 'Będę startował w sobotę po południu. Miło będzie zobaczyć znajome twarze na widowni.' },
                { a: ['Magda Lewandowska','pl'], at: '2026-03-12T17:03', body: 'Jeśli zostanie miejsce, chętnie dołączę. Mogę zabrać termos z naparem na drogę.' },
              ] },
            { id: 'st-w2', title: 'Poranne morsowanie przed ceremonią, sobota 7:30', a: ['Kasia Nowicka','pl'], at: '2026-03-11T07:45',
              body: 'Co sobotę o 7:30 wchodzimy do stawu, potem sauna i ceremonia o 8:30 dla porannej grupy. Woda ma teraz około 4 stopni. Kto pierwszy raz, niech da znać, pokażemy, jak wejść bezpiecznie.',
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
            { id: 'st-r1', title: 'Najlepsza ceremonia tej zimy: wasze typy', a: ['Marek Grzenia','pl'], at: '2026-03-08T21:02',
              body: 'Dla mnie wygrywa ceremonia z miodem i rozmarynem z lutego. Trzy rundy, ostatnia z wachlowaniem flagą. A wasze?',
              replies: [
                { a: ['Ola Wrona','pl'], at: '2026-03-08T21:40', body: 'Rytuał nad stawem z bębnem. Cisza po ostatnim polaniu była lepsza niż muzyka.' },
                { a: ['Paweł Szulc','pl'], at: '2026-03-09T06:55', body: 'Wenik w banii. Arek robi to tak, że człowiek wychodzi jak nowy.' },
                { a: ['Arek Dan','pl'], at: '2026-03-09T09:14', body: 'Dzięki. W kwietniu wracamy z ceremonią z miodem, tym razem z lipą.' },
                { a: ['Bartek Kos','pl'], at: '2026-03-13T13:42', body: 'Cytrusowa w niedzielę rano. Lekka, idealna po stawie.' },
              ] },
            { id: 'st-r2', title: 'Ręcznik do wachlowania: len czy bawełna?', a: ['Bartek Kos','pl'], at: '2026-03-06T18:20',
              body: 'Chcę ćwiczyć wachlowanie w domowej saunie. Jaki ręcznik kupić na start, żeby nie był za ciężki?',
              replies: [
                { a: ['Arek Dan','pl'], at: '2026-03-06T19:01', body: 'Na start bawełna 70 × 140, około 500 g/m². Len jest piękny, ale szybko przesycha i ciężej nim prowadzić powietrze. Ćwicz najpierw bez pary.' },
                { a: ['Magda Lewandowska','pl'], at: '2026-03-06T19:22', body: 'Akademia Saunamistrza ma w materiałach krótki film o chwycie, polecam.' },
              ] },
            { id: 'st-r3', title: 'Czy ktoś był w Satamie? Warto jechać na weekend?', a: ['Agnieszka Dąbrowska','pl'], at: '2026-03-04T14:10',
              body: 'Planujemy wyjazd do Niemiec w kwietniu. Satama czy coś bliżej granicy?',
              replies: [
                { a: ['Marek Grzenia','pl'], at: '2026-03-04T15:33', body: 'Satama zdecydowanie. Ceremonie co godzinę, teatr saunowy robi wrażenie. Jest też grupa Satamy tutaj na portalu.' },
              ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', unread: 0,
          desc: 'Pytania do obiektu i do innych gości. Odpowiedzi obiektu są oznaczone.',
          threads: [
            { id: 'st-p1', title: 'Czy można wejść na ceremonię, kiedy już trwa?', a: ['Ola Wrona','pl'], at: '2026-03-05T16:44',
              body: 'Spóźniłam się wczoraj dwie minuty i nie wpuszczono mnie. Taka jest zasada?',
              replies: [
                { a: ['Saunowy Staw','pl'], at: '2026-03-05T17:20', body: 'Tak. Po zamknięciu drzwi nikt nie wchodzi, bo każde otwarcie wypuszcza parę i przerywa ceremonię. Prosimy być pod sauną 5 minut wcześniej.' },
                { a: ['Ola Wrona','pl'], at: '2026-03-05T17:31', body: 'Rozumiem, dziękuję. Następnym razem będę wcześniej.' },
              ] },
            { id: 'st-p2', title: 'Od jakiego wieku dzieci mogą wejść do strefy saun?', a: ['Tomasz Wilk','pl'], at: '2026-03-02T12:00',
              body: 'Chcemy przyjechać z 12-letnią córką. Czy może wejść na ceremonię?',
              replies: [
                { a: ['Saunowy Staw','pl'], at: '2026-03-02T12:45', body: 'Strefa saun jest dostępna od 16 lat. W niedziele od 10:00 do 13:00 mamy godziny rodzinne, wtedy dzieci od 6 lat mogą wejść z opiekunem, ceremonie są łagodniejsze.' },
              ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', unread: 3,
          desc: 'Zdjęcia z obiektu i ceremonii. Bez osób postronnych w kadrze.',
          photos: [
            { src: '../assets/photos/demo-kelo-jezioro.jpg', cap: 'Sauna nad stawem o świcie', a: ['Kasia Nowicka','pl'], at: '2026-03-13T08:10' },
            { src: '../assets/photos/demo-recznik-wiadro.jpg', cap: 'Przygotowanie do ceremonii z miodem', a: ['Arek Dan','pl'], at: '2026-03-12T17:20' },
            { src: '../assets/photos/demo-kelo-panorama.jpg', cap: 'Pomost po porannym morsowaniu', a: ['Paweł Szulc','pl'], at: '2026-03-11T09:05' },
            { src: '../assets/photos/demo-lawa-recznik.jpg', cap: 'Ławy w saunie fińskiej po remoncie', a: ['Saunowy Staw','pl'], at: '2026-03-07T12:00' },
            { src: '../assets/photos/demo-p-wachlarz.jpg', cap: 'Nowy wachlarz z brzozy', a: ['Marek Grzenia','pl'], at: '2026-03-05T19:40' },
            { src: '../assets/photos/demo-p-olejek.jpg', cap: 'Olejki na ceremonię cytrusową', a: ['Magda Lewandowska','pl'], at: '2026-03-03T15:15' },
          ] },
      ] },
      { name: 'Giełda', channels: [
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', unread: 1,
          desc: 'Odsprzedaż biletów po cenie zakupu albo niższej. Status zmienia sprzedający.',
          threads: [
            { id: 'st-g1', title: 'Show pod Tatrami, sobota: 2 bilety', a: ['Marek Grzenia','pl'], at: '2026-03-12T21:15',
              ticket: { eventId: 25, qty: 2, price: 180, status: 'aktualne' },
              body: 'Wypadł nam wyjazd. Dwa bilety na sobotę 21 marca, cena za bilet zgodna z ceną zakupu. Przekażę kody mailem.',
              replies: [
                { a: ['Agnieszka Dąbrowska','pl'], at: '2026-03-13T07:50', body: 'Czy bilety są imienne?' },
                { a: ['Marek Grzenia','pl'], at: '2026-03-13T08:30', body: 'Nie, wystarczy kod przy wejściu.' },
              ] },
            { id: 'st-g2', title: 'Mistrzostwa Polski PTS Classic: karnet weekendowy', a: ['Bartek Kos','pl'], at: '2026-03-10T10:02',
              ticket: { eventId: 4, qty: 1, price: 120, status: 'zarezerwowane' },
              body: 'Jeden karnet na oba dni mistrzostw w Słupsku.',
              replies: [
                { a: ['Magda Lewandowska','pl'], at: '2026-03-10T10:40', body: 'Biorę, jeśli Paweł ma jeszcze miejsce w aucie.' },
                { a: ['Bartek Kos','pl'], at: '2026-03-10T11:02', body: 'Zarezerwowany dla Magdy do piątku.' },
              ] },
            { id: 'st-g3', title: 'Noc aufguss XXL w Suntago: 2 wejściówki', a: ['Tomasz Wilk','pl'], at: '2026-03-08T16:30',
              ticket: { eventId: 16, qty: 2, price: 159, status: 'aktualne' },
              body: 'Dwie wejściówki na Noc aufguss XXL, 28 marca. Cena za jedną.',
              replies: [] },
            { id: 'st-g4', title: 'The Battle of Gladiators: bilet na finał', a: ['Ola Wrona','pl'], at: '2026-02-26T19:00',
              ticket: { eventId: 1, qty: 1, price: 250, status: 'nieaktualne' },
              body: 'Bilet na finał w Termach Rzymskich.',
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
    desc: 'Polskojęzyczna grupa gości Satamy nad jeziorem Scharmützelsee. Plan ceremonii, goście specjalni, dojazd z Polski i wspólne wyjazdy.',
    rules: [
      'Ogłoszenia obiektu publikuje zespół Satamy i moderatorzy.',
      'Pytania o rezerwacje kierujemy bezpośrednio do recepcji, tu odpowiadamy na pytania ogólne.',
      'Bilety odsprzedajemy po cenie zakupu albo niższej.',
    ],
    moderators: [ ['Lukas Weber','de'], ['Ilona Brzoza','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce',
          desc: 'Komunikaty obiektu i goście specjalni.',
          threads: [
            { id: 'sa-o1', pinned: true, title: 'Noc aufguss z gośćmi specjalnymi, 14 marca', a: ['Satama Sauna Resort & Spa','de'], at: '2026-03-06T12:00',
              body: 'W sobotę 14 marca gośćmi Satamy są Robert Zídek i David Zatočil. Ceremonie pokazowe od 19:00 co godzinę w SATAMA-Theater, ostatnia o 23:00. Wstęp w ramach biletu całodniowego, liczba miejsc w teatrze ograniczona.',
              replies: [
                { a: ['Piotr Mazur','pl'], at: '2026-03-06T13:10', body: 'Czy na ceremonie pokazowe są osobne zapisy?' },
                { a: ['Lukas Weber','de'], at: '2026-03-06T14:02', body: 'Zapisy w dniu wydarzenia przy wejściu do teatru, od 17:00.' },
              ] },
            { id: 'sa-o2', title: 'Aufguss-WM Open: runda kwalifikacyjna w Satamie, 28–29 marca', a: ['Satama Sauna Resort & Spa','de'], at: '2026-03-10T09:30',
              body: 'Gościmy rundę kwalifikacyjną Aufguss-WM Open. W sobotę i niedzielę część saun jest zarezerwowana dla jury, plan ceremonii dziennych jest skrócony.',
              replies: [] },
          ] },
        { id: 'wydarzenia', name: 'Wydarzenia', kind: 'forum',
          desc: 'Wspólne wyjazdy z Polski, spotkania na miejscu.',
          threads: [
            { id: 'sa-w1', title: 'Wyjazd z Poznania na 14 marca: 2 wolne miejsca', a: ['Piotr Mazur','pl'], at: '2026-03-09T19:20',
              body: 'Jedziemy w sobotę o 8:00 z Poznania, powrót w niedzielę. Dwa wolne miejsca w aucie.',
              replies: [ { a: ['Ewa Sikora','pl'], at: '2026-03-10T07:12', body: 'Chętnie, piszę prywatnie.' } ] },
          ] },
      ] },
      { name: 'Społeczność', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum',
          desc: 'Wrażenia, porady, wszystko o Satamie.',
          threads: [
            { id: 'sa-r1', title: 'Dojazd z Polski: pociąg czy auto?', a: ['Ewa Sikora','pl'], at: '2026-03-03T18:44',
              body: 'Czy ktoś dojeżdżał pociągiem? Z Berlina jest regionalny do Fürstenwalde, a dalej?',
              replies: [
                { a: ['Ilona Brzoza','pl'], at: '2026-03-03T19:30', body: 'Z Fürstenwalde jest autobus do Wendisch-Rietz, w weekend co dwie godziny. Autem z Poznania około 3 godzin.' },
                { a: ['Jana Krüger','de'], at: '2026-03-03T20:05', body: 'W sezonie letnim kursuje też statek po jeziorze z Bad Saarow. Polecam na powrót.' },
              ] },
            { id: 'sa-r2', title: 'Wenik w Sibirische Banja: ile trwa?', a: ['Krzysztof Lis','pl'], at: '2026-03-11T21:00',
              body: 'Pierwszy raz idziemy na wenik. Ile to trwa i czy trzeba coś przynieść?',
              replies: [ { a: ['Lukas Weber','de'], at: '2026-03-12T08:15', body: 'Około 15 minut. Ręcznik pod siebie, reszta jest na miejscu.' } ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', desc: 'Pytania do obiektu i gości.',
          threads: [
            { id: 'sa-p1', title: 'Czy w Satamie obowiązuje strefa bez stroju?', a: ['Krzysztof Lis','pl'], at: '2026-03-02T10:00',
              body: 'Pytam przed pierwszą wizytą.',
              replies: [ { a: ['Satama Sauna Resort & Spa','de'], at: '2026-03-02T11:30', body: 'Tak, w strefie saun saunujemy bez stroju. Stroje kąpielowe tylko w strefie basenowej.' } ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia gości.',
          photos: [
            { src: '../assets/photos/demo-kelo-panorama.jpg', cap: 'Scharmützelsee z pomostu', a: ['Ewa Sikora','pl'], at: '2026-03-08T16:00' },
            { src: '../assets/photos/demo-kelo-jezioro.jpg', cap: 'Sauna przy jeziorze', a: ['Jana Krüger','de'], at: '2026-03-07T10:10' },
            { src: '../assets/photos/demo-p-wiadro.jpg', cap: 'Wiadro przed ceremonią w teatrze', a: ['Piotr Mazur','pl'], at: '2026-03-01T19:30' },
          ] },
      ] },
      { name: 'Giełda', channels: [
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', desc: 'Odsprzedaż biletów i karnetów.',
          threads: [
            { id: 'sa-g1', title: 'Noc aufguss 14 marca: bilet całodniowy', a: ['Krzysztof Lis','pl'], at: '2026-03-12T12:00',
              ticket: { eventId: 9, qty: 1, price: 39, status: 'aktualne' }, body: 'Bilet całodniowy na sobotę, w cenie wszystkie ceremonie pokazowe. Przekażę kod przed wyjazdem.', currency: 'EUR', replies: [] },
            { id: 'sa-g2', title: 'Aufguss-WM Open: 2 karnety na oba dni', a: ['Jana Krüger','de'], at: '2026-03-11T08:30',
              ticket: { eventId: 3, qty: 2, price: 75, status: 'zarezerwowane' }, currency: 'EUR', body: 'Cena za karnet.',
              replies: [ { a: ['Ewa Sikora','pl'], at: '2026-03-11T09:00', body: 'Rezerwuję oba, potwierdzam do niedzieli.' } ] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Maciej Piczura (saunamistrz) ───────────────────────── */
  {
    id: 'maciej-piczura',
    name: 'Maciej Piczura: ceremonie i pokazy',
    ownerType: 'saunamistrz',
    owner: { name: 'Maciej Piczura' },
    country: 'Polska', flag: 'pl',
    members: 612,
    created: '2026-01-12',
    lastActive: '2026-03-12T22:05',
    desc: 'Grupa Mistrza Świata aufguss. Terminy pokazów, warsztaty, pytania o technikę i zdjęcia z ceremonii.',
    rules: [
      'Terminy pokazów i warsztatów publikuje tylko Maciej i moderatorzy.',
      'Pytania o technikę zadajemy w kanale Pytania do mistrza, żeby odpowiedzi zostały dla innych.',
      'Nagrania ceremonii publikujemy tylko za zgodą obiektu.',
    ],
    moderators: [ ['Jeremi Dygas','pl'] ],
    categories: [
      { name: 'Informacje', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', desc: 'Terminy pokazów i warsztatów.',
          threads: [
            { id: 'mp-o1', pinned: true, title: 'Marzec w Chochołowskich Termach: pokazy 18 i 21 marca', a: ['Maciej Piczura','pl'], at: '2026-03-04T20:00',
              body: 'Show pod Tatrami w środę 18 marca i w sobotę 21 marca. Pokaz główny o 20:00, wcześniej dwie ceremonie autorskie. Zapraszam.',
              replies: [
                { a: ['Natalia Wójcik','pl'], at: '2026-03-04T20:31', body: 'Będziemy w sobotę całą ekipą z Krakowa.' },
                { a: ['Maciej Piczura','pl'], at: '2026-03-04T21:02', body: 'Super, przyjdźcie 15 minut wcześniej, sauna szybko się zapełnia.' },
              ] },
            { id: 'mp-o2', title: 'Warsztaty z Mistrzem Świata, 31 marca–2 kwietnia: ostatnie miejsca', a: ['Maciej Piczura','pl'], at: '2026-03-11T10:00',
              body: 'Trzydniowe warsztaty w Chochołowskich Termach. Technika ręcznika, budowa ceremonii, praca z muzyką i głosem. Zostały 3 miejsca.',
              replies: [] },
          ] },
      ] },
      { name: 'Ceremonie', channels: [
        { id: 'pytania', name: 'Pytania do mistrza', kind: 'forum', desc: 'Technika, aromaty, budowa ceremonii.',
          threads: [
            { id: 'mp-p1', title: 'Jak ćwiczyć wachlowanie, żeby nie bolały barki?', a: ['Natalia Wójcik','pl'], at: '2026-03-07T18:00',
              body: 'Po 10 minutach treningu z ręcznikiem bolą mnie barki. Co robię źle?',
              replies: [
                { a: ['Maciej Piczura','pl'], at: '2026-03-07T21:10', body: 'Ruch zaczyna się z bioder, nie z ramion. Ćwicz przed lustrem z lżejszym ręcznikiem i krótkimi seriami, po 2 minuty. Barki mają być luźne.' },
                { a: ['Jeremi Dygas','pl'], at: '2026-03-08T09:00', body: 'Potwierdzam, u mnie pomogła też rozgrzewka barków przed treningiem.' },
              ] },
            { id: 'mp-p2', title: 'Ile olejku eterycznego na wiadro?', a: ['Kamil Duda','pl'], at: '2026-03-10T17:40',
              body: 'Wiadro 5 litrów, sauna na 20 osób. Od ilu kropli zacząć?',
              replies: [ { a: ['Maciej Piczura','pl'], at: '2026-03-12T22:05', body: 'Zacznij od 5–8 kropli na wiadro i zawsze rozpuszczaj w naparze albo w lodzie. Lepiej za mało niż za dużo, aromat ma być tłem.' } ] },
          ] },
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', desc: 'Wrażenia po pokazach.',
          threads: [
            { id: 'mp-r1', title: 'The Battle of Gladiators: jak wam się podobał finał?', a: ['Kamil Duda','pl'], at: '2026-03-09T23:10',
              body: 'Byłem pierwszy raz na finale. Atmosfera nie do opisania.',
              replies: [ { a: ['Natalia Wójcik','pl'], at: '2026-03-10T08:00', body: 'Gratulacje dla Macieja. Ceremonia z ogniem zostanie w pamięci na długo.' } ] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia z pokazów.',
          photos: [
            { src: '../assets/saunamaster-maciej.jpg', cap: 'Maciej Piczura przed pokazem', a: ['Jeremi Dygas','pl'], at: '2026-03-09T18:00' },
            { src: '../assets/photos/demo-p-recznik.jpg', cap: 'Ręcznik pokazowy', a: ['Natalia Wójcik','pl'], at: '2026-03-05T11:00' },
            { src: '../assets/photos/demo-szkolenie.jpg', cap: 'Warsztaty w lutym', a: ['Kamil Duda','pl'], at: '2026-02-21T15:00' },
          ] },
        { id: 'gielda', name: 'Giełda biletów', kind: 'tickets', desc: 'Bilety na pokazy i warsztaty.',
          threads: [
            { id: 'mp-g1', title: 'Show pod Tatrami 18 marca: 1 bilet', a: ['Kamil Duda','pl'], at: '2026-03-11T19:00',
              ticket: { eventId: 19, qty: 1, price: 95, status: 'aktualne' }, body: 'Nie dam rady przyjechać w środę.', replies: [] },
            { id: 'mp-g2', title: 'Warsztaty 31 marca: miejsce do przejęcia', a: ['Natalia Wójcik','pl'], at: '2026-03-08T12:00',
              ticket: { eventId: 20, qty: 1, price: 1450, status: 'zarezerwowane' }, body: 'Przejęcie miejsca za zgodą organizatora.',
              replies: [ { a: ['Jeremi Dygas','pl'], at: '2026-03-08T13:00', body: 'Organizator potwierdza możliwość przepisania miejsca.' } ] },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Turniej Trzech Saun (organizator turnieju) ───────────────────────── */
  {
    id: 'turniej-trzech-saun',
    name: 'Turniej Trzech Saun',
    ownerType: 'turniej',
    owner: { name: 'Turniej Trzech Saun', href: 'tournaments.html' },
    country: 'Polska', flag: 'pl',
    members: 318,
    created: '2025-10-15',
    lastActive: '2026-03-11T16:40',
    desc: 'Grupa zawodników, sędziów i kibiców turnieju rozgrywanego w trzech saunach. Komunikaty organizatora, pytania o regulamin i punktację, zdjęcia.',
    rules: [
      'Komunikaty organizacyjne publikuje tylko organizator i sędzia główny.',
      'Dyskusje o notach sędziowskich prowadzimy rzeczowo, bez oceniania osób.',
      'Zawodnicy nie publikują scenariuszy ceremonii przed startem.',
    ],
    moderators: [ ['Tomasz Kowal','pl'], ['Lars Andersson','se'] ],
    categories: [
      { name: 'Turniej', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', desc: 'Komunikaty organizatora.',
          threads: [
            { id: 'tt-o1', pinned: true, title: 'Zapisy zawodników na edycję 2026', a: ['Turniej Trzech Saun','pl'], at: '2026-03-02T09:00',
              body: 'Zapisy trwają do 31 marca. Każdy zawodnik przygotowuje trzy ceremonie, po jednej w każdej saunie. Regulamin i karta oceny w kanale Regulamin i punktacja.',
              replies: [ { a: ['Jeremi Dygas','pl'], at: '2026-03-02T10:15', body: 'Zgłoszenie wysłane.' } ] },
            { id: 'tt-o2', title: 'Skład sędziowski edycji 2026', a: ['Turniej Trzech Saun','pl'], at: '2026-03-09T12:00',
              body: 'Sędzią głównym jest Tomasz Kowal. W składzie także Lars Andersson i Petra Nováková.', replies: [] },
          ] },
        { id: 'regulamin', name: 'Regulamin i punktacja', kind: 'forum', desc: 'Pytania o zasady i karty oceny.',
          threads: [
            { id: 'tt-r1', title: 'Jak liczona jest nota końcowa z trzech saun?', a: ['Arek Dan','pl'], at: '2026-03-05T14:00',
              body: 'Czy nota końcowa to średnia z trzech ceremonii, czy liczy się suma?',
              replies: [
                { a: ['Tomasz Kowal','pl'], at: '2026-03-05T16:20', body: 'Suma not z trzech saun. Najwyższa i najniższa nota sędziów w każdej saunie są odrzucane.' },
                { a: ['Arek Dan','pl'], at: '2026-03-05T16:44', body: 'Dzięki, jasne.' },
              ] },
          ] },
      ] },
      { name: 'Kibice', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', desc: 'Typy, wrażenia, wspólne wyjazdy.',
          threads: [
            { id: 'tt-k1', title: 'Kto waszym zdaniem wygra w tym roku?', a: ['Hubert Zając','pl'], at: '2026-03-11T16:40',
              body: 'Po Battle of Gladiators stawiam na Jeremiego.', replies: [] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', desc: 'Zdjęcia z poprzednich edycji.',
          photos: [
            { src: '../assets/photos/demo-recznik-wiadro.jpg', cap: 'Sauna druga, edycja 2025', a: ['Hubert Zając','pl'], at: '2025-10-20T12:00' },
            { src: '../assets/photos/demo-lawa-recznik.jpg', cap: 'Przerwa między ceremoniami', a: ['Tomasz Kowal','pl'], at: '2025-10-19T15:00' },
          ] },
      ] },
    ],
  },

  /* ───────────────────────── Akademia Saunamistrza (organizator szkolenia) ───────────────────────── */
  {
    id: 'akademia-saunamistrza',
    name: 'Akademia Saunamistrza',
    ownerType: 'szkolenie',
    owner: { name: 'Akademia Saunamistrza', href: 'calendar.html?event=5', lead: 'Arek Dan' },
    country: 'Polska', flag: 'pl',
    members: 147,
    created: '2025-09-01',
    lastActive: '2026-03-13T10:05',
    desc: 'Grupa kursantów i absolwentów szkoleń saunamistrzowskich. Materiały, pytania do trenerów, giełda miejsc na kursach.',
    rules: [
      'Materiały kursowe udostępniamy tylko w tej grupie.',
      'Pytania do trenerów zadajemy w kanale Pytania, odpowiedzi zostają dla kolejnych roczników.',
      'Miejsca na kursach przekazujemy za zgodą organizatora.',
    ],
    moderators: [ ['Arek Dan','pl'], ['Andrea Rossi','it'] ],
    categories: [
      { name: 'Kurs', channels: [
        { id: 'ogloszenia', name: 'Ogłoszenia', kind: 'announce', unread: 1, desc: 'Terminy kursów i zmiany w planie.',
          threads: [
            { id: 'ak-o1', pinned: true, title: 'Kurs podstawowy w Termach Cieplickich, 24–26 marca', a: ['Akademia Saunamistrza','pl'], at: '2026-03-13T10:05',
              body: 'Prowadzący: Arek Dan. Zbiórka w pierwszy dzień o 9:00 w holu Term Cieplickich. Zabierzcie dwa ręczniki, klapki i zeszyt. Lista uczestników jest zamknięta.',
              replies: [] },
          ] },
        { id: 'materialy', name: 'Materiały', kind: 'forum', unread: 0, desc: 'Notatki, nagrania i lektury dla kursantów.',
          threads: [
            { id: 'ak-m1', title: 'Chwyt ręcznika: film i notatki z zajęć', a: ['Arek Dan','pl'], at: '2026-03-03T12:00',
              body: 'Notatki z zajęć o chwycie i prowadzeniu powietrza. Przed kursem obejrzyjcie film z ćwiczeniami, trwa 12 minut.',
              replies: [ { a: ['Zofia Kaczmarek','pl'], at: '2026-03-03T18:00', body: 'Bardzo pomocne, dziękuję.' } ] },
          ] },
        { id: 'pytania', name: 'Pytania', kind: 'forum', unread: 2, desc: 'Pytania do trenerów.',
          threads: [
            { id: 'ak-p1', title: 'Czy po kursie podstawowym można prowadzić ceremonie?', a: ['Zofia Kaczmarek','pl'], at: '2026-03-10T19:00',
              body: 'Czy certyfikat wystarczy, żeby obiekt mógł mnie zatrudnić?',
              replies: [
                { a: ['Arek Dan','pl'], at: '2026-03-10T20:10', body: 'Certyfikat potwierdza ukończenie kursu. O zatrudnieniu decyduje obiekt, zwykle po próbnej ceremonii.' },
                { a: ['Andrea Rossi','it'], at: '2026-03-11T08:30', body: 'Polecam też staż w obiekcie, choćby kilka weekendów.' },
              ] },
          ] },
      ] },
      { name: 'Absolwenci', channels: [
        { id: 'rozmowy', name: 'Rozmowy', kind: 'forum', unread: 0, desc: 'Absolwenci i praca w obiektach.',
          threads: [
            { id: 'ak-r1', title: 'Szukam obiektu na staż w okolicach Wrocławia', a: ['Michał Baran','pl'], at: '2026-03-06T10:00',
              body: 'Skończyłem kurs w lutym. Szukam obiektu, który przyjmie mnie na weekendowe staże.', replies: [] },
          ] },
        { id: 'zdjecia', name: 'Zdjęcia', kind: 'photos', unread: 0, desc: 'Zdjęcia z zajęć.',
          photos: [
            { src: '../assets/photos/demo-szkolenie.jpg', cap: 'Zajęcia z chwytu ręcznika', a: ['Arek Dan','pl'], at: '2026-02-12T11:00' },
            { src: '../assets/photos/demo-p-recznik.jpg', cap: 'Ręczniki kursowe', a: ['Zofia Kaczmarek','pl'], at: '2026-02-12T13:00' },
          ] },
        { id: 'gielda', name: 'Giełda miejsc', kind: 'tickets', unread: 0, desc: 'Przekazanie miejsc na kursach.',
          threads: [
            { id: 'ak-g1', title: 'Kurs podstawowy 24–26 marca: odstąpię miejsce', a: ['Michał Baran','pl'], at: '2026-03-09T09:00',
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
            { id: 'po-w1', title: 'Noc aufguss w Centrum SPA w Słupsku, 19 marca', a: ['Wojciech Kadź','pl'], at: '2026-03-10T20:00',
              body: 'Rezydent Jeremi Dygas, gościnnie Tomasz Kowal. Kto się wybiera?', replies: [ { a: ['Iga Malinowska','pl'], at: '2026-03-10T20:40', body: 'Ja, z dwiema koleżankami.' } ] },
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
