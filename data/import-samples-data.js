// Przykłady do wersji pokazowej kreatora „Dodaj swój obiekt” (assets/aw-submissions.js, startImport).
// Format: ImportResult z importer/CONTRACT.md (rozdz. 1) + pole demo { key, title, note, host, pretendMissing, osm }.
//   key            stała nazwa scenariusza: full (pełny import), small (kameralny, jedna sauna), blocked (strona, z której prawie nic nie dało się przeczytać),
//                  chain (sieć z jedną domeną), chain_pick (adres całej sieci: właściciel najpierw wybiera lokalizację z sources[0].locations)
//   pretendMissing id obiektu z mapy, o którym na potrzeby pokazu udajemy, że go nie ma (duplicates() go pomija)
//   osm            punkt z OpenStreetMap dla adresu z karty (sprawdzony 23.12.2026; w „full” jest to punkt obiektu, bo tego adresu tam nie ma); właściciel przesuwa pinezkę na wejście
// PRAWDZIWE WYNIKI programu importu z 23.12.2026: źródła, cytaty, uwagi i braki są takie, jakie program zapisał, także z jego pomyłkami
// (np. „FKSP” na liście obiektów sieci). To zapis z jednego dnia, nie odświeża się. Celowo zmienione tylko to:
//   - zdjęcia: tylko proponowane przez program (suggested), kopie w assets/venues/import/ do 1200 px. „chain” nie ma żadnego, więc nie ma też uwagi photos_other_branch
//   - chain: nazwa ze strony obiektu (tak czyta ją ten sam program, gdy właściciel jej nie poda), bo w tym scenariuszu nikt jej nie wpisuje
//   - small: bez telefonu gospodarzy i bez zdjęcia balii, na którym widać gościa
window.AUFGUSS_IMPORT_SAMPLES = [
 {
  "version": 1,
  "id": "imp_61d3d54a5080d1ba9771c2b2",
  "startedAt": "2026-12-23T02:14:48.240Z",
  "finishedAt": "2026-12-23T02:14:51.852Z",
  "status": "done",
  "input": {
   "website": "https://www.satama-saunapark.de/",
   "facebook": null,
   "instagram": null,
   "name": "SATAMA SAUNA RESORT & SPA",
   "city": null,
   "targetLang": "pl"
  },
  "sources": [
   {
    "id": "website",
    "url": "https://www.satama-saunapark.de/",
    "status": "ok",
    "code": null,
    "pages": [
     {
      "url": "https://www.satama-saunapark.de/",
      "title": "SATAMA Saunapark & Therme am Scharmützelsee",
      "kind": "home",
      "type": "html",
      "lang": "de",
      "chars": 3948
     },
     {
      "url": "https://www.satama-saunapark.de/downloads/aufgussplan",
      "title": "Aufgussplan | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "plan",
      "type": "html",
      "lang": "de",
      "chars": 343
     },
     {
      "url": "https://www.satama-saunapark.de/sauna-resort",
      "title": "Saunalandschaft mit 9 Themen-Saunen | SATAMA Wendisch Rietz",
      "kind": "saunas",
      "type": "html",
      "lang": "de",
      "chars": 11124
     },
     {
      "url": "https://www.satama-saunapark.de/news/titel-verteidigt-satama-team-erfolgreich-bei-der-deutschen-aufgussmeisterschaft",
      "title": "Titel verteidigt! SATAMA-Team erfolgreich bei der Deutschen Aufgussmeisterschaft | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 7086
     },
     {
      "url": "https://www.satama-saunapark.de/preise-offnungszeiten",
      "title": "Preise & Öffnungszeiten | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "prices",
      "type": "html",
      "lang": "de",
      "chars": 4550
     },
     {
      "url": "https://www.satama-saunapark.de/events/satama-saunanachte",
      "title": "SATAMA Saunanächte | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 2159
     },
     {
      "url": "https://www.satama-saunapark.de/kontakt-anfahrt",
      "title": "Anfahrt & Kontakt | SATAMA Wendisch Rietz",
      "kind": "contact",
      "type": "html",
      "lang": "de",
      "chars": 2055
     },
     {
      "url": "https://www.satama-saunapark.de/events/calendar/satamas-sauna-silvesterabend-2026",
      "title": "Silvester in der Sauna & Therme feiern 2026 | SATAMA",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 1761
     },
     {
      "url": "https://www.satama-saunapark.de/spa-arrangements/banja-rituals",
      "title": "Banja-Rituale in der Kotona-Sauna | SATAMA Wendisch Rietz",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 5014
     },
     {
      "url": "https://www.satama-saunapark.de/news/satama-gewinnt-deutsche-aufgussmeisterschaft",
      "title": "SATAMA gewinnt Deutsche Aufgussmeisterschaft | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 1876
     },
     {
      "url": "https://www.satama-saunapark.de/gastronomie",
      "title": "Restaurant & Speisekarte | SATAMA Wendisch Rietz",
      "kind": "other",
      "type": "html",
      "lang": "de",
      "chars": 2741
     },
     {
      "url": "https://www.satama-saunapark.de/impressionen",
      "title": "Impressionen | SATAMA Sauna Resort & SPA am Scharmützelsee",
      "kind": "gallery",
      "type": "html",
      "lang": "de",
      "chars": 700
     },
     {
      "url": "https://api.meinezeit.ag/uploads/attachment/file/4378/A3_SAUNAPROGRAMM_1920x1080-3.pdf",
      "title": "A3_SAUNAPROGRAMM_1920x1080-3",
      "kind": "plan",
      "type": "pdf",
      "lang": "de",
      "chars": 1659
     }
    ]
   },
   {
    "id": "facebook",
    "url": "https://www.facebook.com/satama.saunapark",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "instagram",
    "url": "https://www.instagram.com/satama.saunapark",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "google_profile",
    "url": null,
    "status": "not_connected",
    "code": null,
    "pages": []
   }
  ],
  "card": {
   "name": "SATAMA SAUNA RESORT & SPA",
   "address": {
    "street": "Strandstraße 12",
    "postal": "15864",
    "city": "Wendisch Rietz",
    "country": "Niemcy"
   },
   "flag": "de",
   "geo": {
    "lat": 52.21502,
    "lng": 14.01027
   },
   "phone": "+49 33679 7589900",
   "email": "satama@meinezeit-hotels.de",
   "website": "https://www.satama-saunapark.de/",
   "fb": "https://www.facebook.com/satama.saunapark",
   "ig": "https://www.instagram.com/satama.saunapark",
   "lang": "pl",
   "lead": "SATAMA leży nad samym jeziorem Scharmützelsee, godzinę jazdy samochodem od Berlina. Wielu gości przyjeżdża tu na pokazy aufguss w SATAMA-Theater, saunie-teatrze do 160 osób.",
   "about": [
    "Do wyboru jest 7 saun i 1 łaźnia parowa. W tyrolskiej izbie z piecem kaflowym jest ok. 50°C, a w Maa®-Sauna, wpuszczonej w ziemię i ogrzewanej ogniem, do 120°C. Sześciokątna Tuli®-Sauna ma pośrodku szklany kominek. Schłodzić się można w jeziorze, gdy brzeg jest otwarty do kąpieli, w grocie lodowej albo pod prysznicami w ogrodzie.",
    "Ceremonie są codziennie. W SATAMA-Theater to pokazy, a w 2013, 2016 i 2018 roku odbyły się tu mistrzostwa świata w aufguss. W Traumzauberbaude, domku w stylu chatki czarownicy, jest ciszej: saunamistrz opowiada historie. W domu rytuałów Kotona czekają seanse z brzozowymi wenikami. W wybrane wieczory są noce saunowe z ogniskami i stoiskami z jedzeniem.",
    "Między seansami odpoczywa się w bibliotece przy kominku, w Theater-Lounge z widokiem na jezioro albo na leżakach w ogrodzie. Na miejscu są restauracja, bar i masaże, a 5 minut pieszo od saun noclegi. Wejście jest pewne tylko z potwierdzoną rezerwacją."
   ],
   "strengths": [
    {
     "id": "s1",
     "title": "SATAMA-Theater: sauna-teatr do 160 osób z kurtyną i pokazami aufguss",
     "why": "Na pokazach zasiada do 160 osób. W 2013, 2016 i 2018 roku odbyły się tu mistrzostwa świata w aufguss.",
     "lookFor": "całe wnętrze sauny-teatru z rzędami ław i sceną"
    },
    {
     "id": "s2",
     "title": "Kotona: drewniany dom rytuałów z banią, piecem chlebowym i nordycką karczmą",
     "why": "Na piętrze odbywają się rytuały z wenikami, jest tam balia i otwarta loggia. Na dole stoi piec opalany drewnem, w którym piecze się chleb.",
     "lookFor": "drewniany budynek Kotona z zewnątrz albo jego sauna i loggia na piętrze"
    },
    {
     "id": "s3",
     "title": "Nad samym brzegiem jeziora Scharmützelsee: po saunie można wejść do jeziora",
     "why": "Sauny stoją w ogrodzie przy jeziorze. Brzeg jest otwierany do kąpieli zależnie od pory roku i pogody.",
     "lookFor": "ogród saunowy z zejściem do jeziora, sauny i woda w jednym kadrze"
    },
    {
     "id": "s4",
     "title": "Maa®-Sauna: wpuszczona w ziemię, opalana kominkiem, do 120°C",
     "why": "Najgorętsza sauna obiektu, bardzo sucha, pachnąca drewnem i nagrzewana ogniem kominka.",
     "lookFor": "wejście do sauny w ziemi albo jej wnętrze z ogniem w kominku"
    },
    {
     "id": "s5",
     "title": "Traumzauberbaude: sauna w stylu chatki czarownicy, z opowieściami zamiast pokazu",
     "why": "Domek ze spadzistym dachem i małymi okiennicami. Ceremonie są tu spokojne, oparte na opowiadanych historiach.",
     "lookFor": "domek z zewnątrz ze spadzistym dachem i okiennicami albo jego wnętrze"
    },
    {
     "id": "s6",
     "title": "Tuli®-Sauna: sześciokątna, z sosnowych bali, ze szklanym kominkiem pośrodku",
     "why": "Ławy otaczają przeszklony kominek. Jest tu 80–90°C.",
     "lookFor": "wnętrze z ławami wokół szklanego kominka"
    },
    {
     "id": "s7",
     "title": "Noce saunowe z ogniskami i targiem jedzenia w ogrodzie",
     "why": "Podczas wieczorów tematycznych w ogrodzie płoną ogniska i stoją stoiska z jedzeniem, a ceremonie odbywają się we wszystkich saunach.",
     "lookFor": "ogród saunowy nocą z ogniskami i podświetlonymi saunami"
    },
    {
     "id": "s8",
     "title": "Theater-Lounge: wypoczywalnia nad sauną-teatrem z okrągłym kominkiem i widokiem na jezioro",
     "why": "Leżanki i łóżka dzienne stoją przed okrągłym kominkiem. Przez okna widać ogród i jezioro.",
     "lookFor": "wypoczywalnia z okrągłym kominkiem, leżankami i oknem na jezioro"
    }
   ],
   "facts": {
    "saunas": "7 różnych saun i 1 łaźnia parowa",
    "hours": "codziennie 9–23; w dni wydarzeń wejście dzienne do 19, 24.12 i w Sylwestra do 17",
    "price": "dzień: pn.–pt. 49,90 €, sob. i święta 58,90 €, nd. 55,90 €; w dni robocze od 16:00 34,90 €",
    "extra": "Wstęp jest gwarantowany tylko z potwierdzoną rezerwacją online"
   },
   "f": {
    "ceremonies": "daily",
    "cooling": [
     "natural",
     "ice"
    ],
    "sauna_types": [
     "steam",
     "banya",
     "bio"
    ],
    "sauna_nights": true,
    "outdoor_area": true,
    "outdoor_el": [
     "garden",
     "terrace",
     "sauna",
     "swim",
     "natural"
    ],
    "relax_el": [
     "fireplace",
     "library",
     "private",
     "rest_room"
    ],
    "restaurant": "restaurant",
    "massages": true,
    "parking_free": false,
    "late": true,
    "extras": [
     "private_sauna"
    ],
    "ceremonies_music": true
   },
   "plan": {
    "src": "https://api.meinezeit.ag/uploads/attachment/file/4378/A3_SAUNAPROGRAMM_1920x1080-3.pdf",
    "valid": "plan od 1 października 2026",
    "days": {
     "weekday": [
      {
       "t": "11:00",
       "n": "Kräuterstube",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "12:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "13:00",
       "n": "Aromareise, peeling solny",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "14:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "16:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "17:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "18:00",
       "n": "Eukalyptusreise, maseczka",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "18:00",
       "n": "Eis auf Heiß",
       "s": "Tuli®",
       "tmp": "90°C"
      },
      {
       "t": "18:30",
       "n": "SATAMA Klangreise",
       "s": "Banja – 1.OG"
      },
      {
       "t": "19:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "20:00",
       "n": "Räucher-Ritual",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "21:00",
       "n": "Schlafmützenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "22:00",
       "n": "Nachtwächter-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      }
     ],
     "fri": [
      {
       "t": "11:00",
       "n": "Kräuterstube",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "12:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "13:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "13:30",
       "n": "„Menthol”",
       "s": "Maa®-Sauna",
       "tmp": "120°C"
      },
      {
       "t": "14:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Aromareise, peeling solny",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "16:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "17:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "18:00",
       "n": "Eukalyptusreise, maseczka",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "18:00",
       "n": "Räucher-Ritual",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "18:30",
       "n": "SATAMA Klangreise",
       "s": "Banja – 1.OG"
      },
      {
       "t": "19:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "19:30",
       "n": "„Eisbombe Slivovitz”",
       "s": "Tuli®-Sauna",
       "tmp": "90°C"
      },
      {
       "t": "20:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "21:00",
       "n": "Schlafmützenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "22:00",
       "n": "Nachtwächter-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      }
     ],
     "sat": [
      {
       "t": "11:00",
       "n": "Kräuterstube",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "12:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "13:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "13:30",
       "n": "„Menthol”",
       "s": "Maa®-Sauna",
       "tmp": "120°C"
      },
      {
       "t": "13:30",
       "n": "Märchenerzähler live",
       "s": "Zirbenwinkel"
      },
      {
       "t": "14:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "14:30",
       "n": "Märchenerzähler live",
       "s": "Zirbenwinkel"
      },
      {
       "t": "15:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Aromareise, peeling solny",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "15:30",
       "n": "Märchenerzähler live",
       "s": "Traumzauberbaude"
      },
      {
       "t": "16:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "16:30",
       "n": "Märchenerzähler live",
       "s": "Traumzauberbaude"
      },
      {
       "t": "17:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "18:00",
       "n": "Eukalyptusreise, maseczka",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "18:00",
       "n": "Räucher-Ritual",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "18:30",
       "n": "SATAMA Klangreise",
       "s": "Banja – 1.OG"
      },
      {
       "t": "19:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "19:30",
       "n": "„Eisbombe Slivovitz”",
       "s": "Tuli®-Sauna",
       "tmp": "90°C"
      },
      {
       "t": "20:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "21:00",
       "n": "Schlafmützenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "22:00",
       "n": "Nachtwächter-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      }
     ],
     "sun": [
      {
       "t": "11:00",
       "n": "Kräuterstube",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "12:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "13:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "13:30",
       "n": "„Menthol”",
       "s": "Maa®-Sauna",
       "tmp": "120°C"
      },
      {
       "t": "14:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "15:00",
       "n": "Aromareise, peeling solny",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "16:00",
       "n": "Wenik-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "17:00",
       "n": "Well-Tainment®Zeit",
       "s": "SATAMA-Theater",
       "tmp": "85°C"
      },
      {
       "t": "18:00",
       "n": "Eukalyptusreise, maseczka",
       "s": "Dampfgeflüster",
       "tmp": "45°C"
      },
      {
       "t": "18:30",
       "n": "SATAMA Klangreise",
       "s": "Banja – 1.OG"
      },
      {
       "t": "19:00",
       "n": "Traumzauberbaudenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "19:30",
       "n": "„Eisbombe Slivovitz”",
       "s": "Tuli®-Sauna",
       "tmp": "90°C"
      },
      {
       "t": "20:00",
       "n": "Räucher-Ritual",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      },
      {
       "t": "21:00",
       "n": "Schlafmützenzeit",
       "s": "Traumzauberbaude",
       "tmp": "85°C"
      },
      {
       "t": "22:00",
       "n": "Nachtwächter-Aufguss",
       "s": "Sibirische Banja",
       "tmp": "70°C"
      }
     ]
    },
    "note": "Zmiany możliwe. Wejście do sauny 2–3 minuty przed rytuałem"
   },
   "photos": [
    {
     "src": "../assets/venues/import/55-1.webp",
     "srcS": "../assets/venues/import/55-1-s.webp",
     "w": 1000,
     "h": 667,
     "page": "https://www.satama-saunapark.de/",
     "alt": "Duża sauna z ławami ustawionymi półkolem po obu stronach długiego kamiennego pieca",
     "cap": "SATAMA-Theater, sauna do 160 osób",
     "pos": "50% 58%",
     "posM": "50% 60%",
     "suggested": true,
     "strength": "s1"
    },
    {
     "src": "../assets/venues/import/55-2.webp",
     "srcS": "../assets/venues/import/55-2-s.webp",
     "w": 1000,
     "h": 1000,
     "page": "https://www.satama-saunapark.de/sauna-resort",
     "alt": "Drewniany pomost nad spokojnym jeziorem, brzozy na brzegu i drewniany budynek z prawej strony",
     "cap": "Pomost nad jeziorem Scharmützelsee",
     "pos": "50% 78%",
     "posM": "50% 70%",
     "suggested": true,
     "strength": "s3"
    },
    {
     "src": "../assets/venues/import/55-3.webp",
     "srcS": "../assets/venues/import/55-3-s.webp",
     "w": 1000,
     "h": 1000,
     "page": "https://www.satama-saunapark.de/sauna-resort",
     "alt": "Niski domek z bali z kamiennym kominem i rzeźbionymi drzwiami, przed nim leżaki na trawie",
     "cap": "Maa®-Sauna w ogrodzie saunowym",
     "pos": "50% 45%",
     "posM": "50% 55%",
     "suggested": true,
     "strength": "s4"
    },
    {
     "src": "../assets/venues/import/55-4.webp",
     "srcS": "../assets/venues/import/55-4-s.webp",
     "w": 1000,
     "h": 1000,
     "page": "https://www.satama-saunapark.de/sauna-resort",
     "alt": "Sauna z piecem pośrodku, kamienną podłogą i turkusowym światłem, ławy wzdłuż ścian",
     "cap": "Traumzauberbaude w środku",
     "pos": "50% 58%",
     "posM": "50% 60%",
     "suggested": true,
     "strength": "s5"
    },
    {
     "src": "../assets/venues/import/55-5.webp",
     "srcS": "../assets/venues/import/55-5-s.webp",
     "w": 1000,
     "h": 563,
     "page": "https://www.satama-saunapark.de/",
     "alt": "Nocny widok ogrodu: ognisko w misie, podświetlony basen i oświetlone drewniane budynki z latarnią",
     "cap": "Ognisko i basen nocą",
     "pos": "50% 55%",
     "posM": "65% 55%",
     "suggested": true,
     "strength": "s7"
    },
    {
     "src": "../assets/venues/import/55-6.webp",
     "srcS": "../assets/venues/import/55-6-s.webp",
     "w": 1000,
     "h": 1000,
     "page": "https://www.satama-saunapark.de/sauna-resort",
     "alt": "Okrągła łaźnia parowa z kamiennymi ławami podświetlonymi ciepłym światłem",
     "cap": "Łaźnia parowa z podświetlonymi ławami",
     "pos": "50% 60%",
     "posM": "50% 55%",
     "suggested": true,
     "strength": null
    }
   ]
  },
  "fields": {
   "name": {
    "source": "owner",
    "url": null,
    "quote": null,
    "confidence": "high"
   },
   "city": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "Strandstraße 12, 15864 Wendisch Rietz, DE",
    "confidence": "high"
   },
   "country": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "Strandstraße 12, 15864 Wendisch Rietz, DE",
    "confidence": "high"
   },
   "geo": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "52.21502, 14.01027",
    "confidence": "high"
   },
   "phone": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "+49 33679 7589900",
    "confidence": "high"
   },
   "email": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "satama@meinezeit-hotels.de",
    "confidence": "low"
   },
   "address": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "Strandstraße 12, 15864 Wendisch Rietz, DE",
    "confidence": "high"
   },
   "website": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "https://www.satama-saunapark.de/",
    "confidence": "high"
   },
   "fb": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "https://www.facebook.com/satama.saunapark",
    "confidence": "high"
   },
   "ig": {
    "source": "structured",
    "url": "https://www.satama-saunapark.de/",
    "quote": "https://www.instagram.com/satama.saunapark",
    "confidence": "high"
   },
   "strengths.s1": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Hier öffnet sich der Vorhang für spektakuläre Show-Aufgüsse und bietet bis zu 160 gleichzeitig anwesenden Saunabegeisterten Platz",
    "confidence": "high",
    "quotes": [
     "Hier öffnet sich der Vorhang für spektakuläre Show-Aufgüsse und bietet bis zu 160 gleichzeitig anwesenden Saunabegeisterten Platz",
     "In 2013, 2016 & 2018 war unser SATAMA-Theater Ausrichter der Aufguss-Weltmeisterschaft"
    ]
   },
   "strengths.s2": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "das neue Holzhaus SATAMA Kotona (finn. zu Hause) getauft haben",
    "confidence": "high",
    "quotes": [
     "das neue Holzhaus SATAMA Kotona (finn. zu Hause) getauft haben",
     "im Obergeschoss samt eines Badezubers, Ruhemöglichkeiten und einer Freiluft-Loggia",
     "unseren beliebten Holzbackofen und eine urig eingerichtete Kapakka (finn. Kneipe)",
     "eines klassisches Banja-Rituals mit frischen Weniki"
    ]
   },
   "strengths.s3": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Direkt am Ufer des Scharmützelsees gelegen",
    "confidence": "high",
    "quotes": [
     "Direkt am Ufer des Scharmützelsees gelegen",
     "den angrenzenden Scharmützelsee (dessen Ufer je nach Jahreszeit und Witterung für Sie zum Baden geöffnet ist)"
    ]
   },
   "strengths.s4": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Die Maa®-Sauna ist die heißeste und zugleich traditionellste Sauna im SATAMA.",
    "confidence": "high",
    "quotes": [
     "Die Maa®-Sauna ist die heißeste und zugleich traditionellste Sauna im SATAMA.",
     "In die Erde eingelassen",
     "das prasselnde Kaminfeuer beheizt Temperaturen von bis zu 120 °C"
    ]
   },
   "strengths.s5": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "im Hexenhaus-Stil mit Schleppdach und kleinen Fensterlädchen errichtet",
    "confidence": "high",
    "quotes": [
     "im Hexenhaus-Stil mit Schleppdach und kleinen Fensterlädchen errichtet",
     "weniger Show, mehr Geschichtenträume"
    ]
   },
   "strengths.s6": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Aus mächtigen Kiefernstämmen wurde die sechseckige Tuli®-Sauna errichtet.",
    "confidence": "high",
    "quotes": [
     "Aus mächtigen Kiefernstämmen wurde die sechseckige Tuli®-Sauna errichtet.",
     "der gläserne Kamin in der Mitte",
     "Bei Temperaturen zwischen 80 °C und 90 °C"
    ]
   },
   "strengths.s7": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/events/satama-saunanachte",
    "quote": "Romantische Lagerfeuer malen geheimnisvolle Schatten in den Park",
    "confidence": "high",
    "quotes": [
     "Romantische Lagerfeuer malen geheimnisvolle Schatten in den Park",
     "Flanieren Sie also über unserem Marktplatz und finden Sie verschiedene charmante Stände",
     "In allen Saunen überraschen wir Sie mit spektakulären Aufgüssen."
    ]
   },
   "strengths.s8": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "unsere Theater-Lounge, die über dem SATAMA-Theater „ruht“",
    "confidence": "high",
    "quotes": [
     "unsere Theater-Lounge, die über dem SATAMA-Theater „ruht“",
     "vor dem kreisrunden Kamin ein, während sie den wundervollen Blick in den Garten und auf den Scharmützelsee genießen"
    ]
   },
   "saunas": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "In unseren 7 verschiedenen Saunen und 1 Dampfbad finden Sie genau das, wonach Sie suchen",
    "confidence": "medium"
   },
   "hours": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/preise-offnungszeiten",
    "quote": "Montag bis Sonntag - 9 Uhr bis 23 Uhr*",
    "confidence": "medium",
    "quotes": [
     "Montag bis Sonntag - 9 Uhr bis 23 Uhr*",
     "An Eventtagen endet der reguläre Tageseintritt um 19 Uhr.",
     "Am Silvestertag & am 24.12. endet der reguläre Tageseintritt um 17 Uhr."
    ]
   },
   "price": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/preise-offnungszeiten",
    "quote": "Montag bis Freitag, 9 Uhr bis 23 Uhr*Erwachsene 49,90 €",
    "confidence": "medium",
    "quotes": [
     "Montag bis Freitag, 9 Uhr bis 23 Uhr*Erwachsene 49,90 €",
     "Sa & feiertags, 9 Uhr bis 23 Uhr Erwachsene 58,90 €",
     "So, 9 Uhr bis 23 Uhr Erwachsene 55,90 €",
     "\"After Work\", Mo bis Fr ab 16 Uhr *Event- & Feiertage ausgenommen 34,90 €*"
    ]
   },
   "extra": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/",
    "quote": "Nur mit einer bestätigten Reservierung können wir Ihnen den Eintritt verbindlich garantieren.",
    "confidence": "high"
   },
   "f.ceremonies": {
    "source": "image",
    "url": "https://www.satama-saunapark.de/downloads/aufgussplan",
    "quote": "ÄNDERUNGEN VORBEHALTEN | ab 1. Oktober 2026",
    "confidence": "medium"
   },
   "f.cooling": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "den angrenzenden Scharmützelsee (dessen Ufer je nach Jahreszeit und Witterung für Sie zum Baden geöffnet ist)",
    "confidence": "high"
   },
   "f.sauna_types": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Ein hochmodernes Dampfbad",
    "confidence": "medium"
   },
   "f.sauna_nights": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/events/satama-saunanachte",
    "quote": "Traditionell veranstalten wir außergewöhnliche Saunanächte",
    "confidence": "high"
   },
   "f.outdoor_area": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "In unserem Außenbereich mit seinen Terrassen und dem Saunagarten bieten bequeme Liegen",
    "confidence": "high"
   },
   "f.outdoor_el": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "In unserem Außenbereich mit seinen Terrassen und dem Saunagarten bieten bequeme Liegen",
    "confidence": "high"
   },
   "f.relax_el": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "vor dem kreisrunden Kamin",
    "confidence": "high"
   },
   "f.restaurant": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/gastronomie",
    "quote": "das gemütliche Kaminrestaurant, das täglich ab 9:00 Uhr für unsere Saunagäste geöffnet ist",
    "confidence": "high"
   },
   "f.massages": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/",
    "quote": "mancher lässt sich im SATAMA SPA massieren",
    "confidence": "high"
   },
   "f.parking_free": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/kontakt-anfahrt",
    "quote": "um Ihr vergünstigtes Parkschein-Tagesticket für nur 2,00 Euro (statt regulär 6,00 Euro) zu lösen",
    "confidence": "high"
   },
   "f.late": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/preise-offnungszeiten",
    "quote": "Montag bis Sonntag - 9 Uhr bis 23 Uhr*",
    "confidence": "high"
   },
   "f.extras": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/spa-arrangements/banja-rituals",
    "quote": "Wir reservieren die gesamte obere Etage des Kotona für Sie exklusiv.",
    "confidence": "high"
   },
   "f.ceremonies_music": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/sauna-resort",
    "quote": "Hier öffnet sich der Vorhang für spektakuläre Show-Aufgüsse",
    "confidence": "medium"
   },
   "plan": {
    "source": "image",
    "url": "https://www.satama-saunapark.de/downloads/aufgussplan",
    "quote": "ÄNDERUNGEN VORBEHALTEN | ab 1. Oktober 2026",
    "confidence": "low"
   },
   "lead": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/news/titel-verteidigt-satama-team-erfolgreich-bei-der-deutschen-aufgussmeisterschaft",
    "quote": null,
    "confidence": "medium"
   },
   "about": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/news/titel-verteidigt-satama-team-erfolgreich-bei-der-deutschen-aufgussmeisterschaft",
    "quote": null,
    "confidence": "medium"
   },
   "photos": {
    "source": "page",
    "url": "https://www.satama-saunapark.de/",
    "quote": null,
    "confidence": "medium"
   }
  },
  "missing": [
   "photo:s2",
   "f.textile_free",
   "age"
  ],
  "warnings": [
   {
    "code": "check_scope",
    "field": "hours",
    "msg": "Pole „Godziny”: strona nie mówi wprost, że to dane strefy saun. Sprawdź, czy nie dotyczą całego obiektu albo basenów."
   },
   {
    "code": "check_scope",
    "field": "price",
    "msg": "Pole „Ceny”: strona nie mówi wprost, że to dane strefy saun. Sprawdź, czy nie dotyczą całego obiektu albo basenów."
   },
   {
    "code": "no_evidence",
    "field": "f.lodging",
    "msg": "Pole „Noclegi na miejscu”: znaleziona wartość nie zgadzała się z tekstem strony, więc jej nie wpisaliśmy. Uzupełnij ją samodzielnie."
   },
   {
    "code": "plan_pdf_differs",
    "field": "plan",
    "msg": "Plan ceremonii jest w pliku PDF, a ukryty w nim tekst różni się od tego, co widać. Wpisaliśmy to, co widać. Porównaj plan z plikiem: https://api.meinezeit.ag/uploads/attachment/file/4378/A3_SAUNAPROGRAMM_1920x1080-3.pdf"
   }
  ],
  "usage": {
   "aiCalls": 6,
   "inputTokens": 81611,
   "outputTokens": 9608,
   "estimated": true,
   "provider": "file",
   "fetches": 37,
   "bytes": 3273160
  },
  "demo": {
   "key": "full",
   "title": "Duży saunapark z planem ceremonii",
   "note": "Opis, atuty, ceny, zdjęcia i plan ceremonii odczytany z pliku PDF. Część informacji program oznaczył jako niepewne. Zapisany wynik importu z 23.12.2026.",
   "host": "satama-saunapark.de",
   "pretendMissing": 55,
   "osm": {
    "lat": 52.2147271,
    "lng": 14.0100653
   }
  }
 },
 {
  "version": 1,
  "id": "imp_2a1184f032b3280c3ceece34",
  "startedAt": "2026-12-23T02:15:09.971Z",
  "finishedAt": "2026-12-23T02:15:14.494Z",
  "status": "done",
  "input": {
   "website": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
   "facebook": null,
   "instagram": null,
   "name": "Tarninowe Wzgórze",
   "city": null,
   "targetLang": "pl"
  },
  "sources": [
   {
    "id": "website",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "status": "ok",
    "code": null,
    "pages": [
     {
      "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
      "title": "Noce saunowe w Beskidzie Niskim | Tarninowe Wzgórze",
      "kind": "plan",
      "type": "html",
      "lang": "pl",
      "chars": 8369
     },
     {
      "url": "https://tarninowewzgorze.pl/",
      "title": "Noclegi w górach w Beskidzie Niskim | Tarninowe Wzgórze",
      "kind": "home",
      "type": "html",
      "lang": "pl",
      "chars": 11960
     },
     {
      "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
      "title": "Noclegi w górach z sauną fińską | Tarninowe wzgórze",
      "kind": "saunas",
      "type": "html",
      "lang": "pl",
      "chars": 9882
     },
     {
      "url": "https://tarninowewzgorze.pl/cennik/",
      "title": "Cennik | Tarninowe Wzgórze",
      "kind": "prices",
      "type": "html",
      "lang": "pl",
      "chars": 1949
     },
     {
      "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/strefa-ciszy-w-lesie/",
      "title": "Strefa ciszy w lesie – hamaki i relaks w Beskidzie Niskim",
      "kind": "saunas",
      "type": "html",
      "lang": "pl",
      "chars": 9313
     },
     {
      "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/uzdrowisko-w-wysowej-zdroj/",
      "title": "Uzdrowisko w Wysowej-Zdrój | Tarninowe Wzgórze",
      "kind": "other",
      "type": "html",
      "lang": "pl",
      "chars": 9662
     },
     {
      "url": "https://tarninowewzgorze.pl/o-nas/",
      "title": "O nas | Tarninowe Wzgórze",
      "kind": "other",
      "type": "html",
      "lang": "pl",
      "chars": 11243
     }
    ]
   },
   {
    "id": "facebook",
    "url": "https://www.facebook.com/tarninowewzgorze",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "instagram",
    "url": "https://www.instagram.com/tarninowe_wzgorze",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "google_profile",
    "url": null,
    "status": "not_connected",
    "code": null,
    "pages": []
   }
  ],
  "card": {
   "name": "Tarninowe Wzgórze",
   "address": {
    "street": "Kunkowa 79",
    "postal": "38-315",
    "city": "Uście Gorlickie",
    "country": "Polska"
   },
   "flag": "pl",
   "geo": null,
   "phone": null,
   "email": "kontakt@tarninowewzgorze.pl",
   "website": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
   "fb": "https://www.facebook.com/tarninowewzgorze",
   "ig": "https://www.instagram.com/tarninowe_wzgorze",
   "lang": "pl",
   "lead": "Dom gościnny w lesie w Beskidzie Niskim, znany z nocy saunowych: 5 seansów z muzyką i wachlowaniem dla najwyżej 11 osób. Po seansie czeka niecka z zimną wodą, zimą często skuta lodem.",
   "about": [
    "Sauna jest jedna, fińska i kameralna. Obok jest strefa relaksu z leżakami, a w czasie nocy saunowych ogrzewany namiot z kocami. Schładza się w zewnętrznej niecce, a osobno można wynająć na wieczór gorącą balię z jacuzzi stojącą w lesie.",
    "Każda noc saunowa ma swój temat, na przykład skandynawski, orientalny albo hawajski. Saunamistrzowie pracują ręcznikiem i wachlarzem, dobierają zapachy i muzykę, a na niektórych nocach są też peelingi i maski. W przerwach podają przekąski i owoce, a na koniec wszyscy pieką kiełbaski.",
    "Podczas nocy saunowych obowiązuje strefa beztekstylna; ręcznik daje obiekt, szlafrok można wypożyczyć. Saunę albo całą noc można też zarezerwować na wyłączność, także bez noclegu. Dom stoi z dala od sąsiadów, ma piaszczystą plażę nad rzeką i leśną strefę ciszy z hamakami."
   ],
   "strengths": [
    {
     "id": "s1",
     "title": "Noce saunowe: 5 seansów z muzyką dla najwyżej 11 osób",
     "why": "Saunamistrzowie prowadzą rytuały z aromaterapią, muzyką oraz wachlowaniem ręcznikiem i wachlarzem. Każda noc ma temat, np. skandynawski albo hawajski, a kończy się wspólnym pieczeniem kiełbasek.",
     "lookFor": "całe wnętrze sauny podczas seansu, z saunamistrzem i ręcznikiem"
    },
    {
     "id": "s2",
     "title": "Niecka z zimną wodą, zimą często zamarznięta",
     "why": "Po seansie wchodzi się do zimnego basenu, który w mrozy pokrywa lód.",
     "lookFor": "niecka z zimną wodą na zewnątrz, najlepiej zimą, z saunowiczem"
    },
    {
     "id": "s3",
     "title": "Gorąca balia z jacuzzi w lesie",
     "why": "Balię wynajmuje się na wieczór; stoi wśród drzew i można ją połączyć z sauną.",
     "lookFor": "balia wśród drzew, wieczorem, z parą nad wodą"
    },
    {
     "id": "s4",
     "title": "Samotny dom w lesie, z prywatną plażą nad rzeką",
     "why": "Dom stoi bez sąsiadów, otoczony lasem, a piaszczysta plaża nad rzeką jest tylko dla gości.",
     "lookFor": "dom na tle lasu i wzgórz albo piaszczysta plaża nad rzeką"
    },
    {
     "id": "s5",
     "title": "Leśna strefa ciszy z hamakami i huśtawką",
     "why": "Między drzewami wiszą hamaki i huśtawka, na których odpoczywa się po saunie.",
     "lookFor": "hamaki rozwieszone między drzewami"
    }
   ],
   "facts": {
    "saunas": "kameralna sauna fińska ze strefą relaksu",
    "price": "noc saunowa od 160 zł/os., prywatna do 10 osób od 1600 zł; wynajem sauny 150 zł/h",
    "extra": "saunę i prywatną noc saunową można wynająć także bez noclegu, nie tylko w weekend"
   },
   "f": {
    "ceremonies": "events",
    "ceremonies_music": true,
    "cooling": [
     "pool"
    ],
    "sauna_types": [
     "finnish"
    ],
    "sauna_nights": true,
    "relax_el": [
     "quiet",
     "hammocks"
    ],
    "lodging": true,
    "kids": true,
    "extras": [
     "private_sauna"
    ],
    "textile_free": "zone",
    "outdoor_area": true,
    "outdoor_el": [
     "cold",
     "hot_tub",
     "beach",
     "firepit"
    ],
    "spa_in_lodging": "no",
    "pools": true
   },
   "plan": null,
   "photos": [
    {
     "src": "../assets/venues/import/182-1.webp",
     "srcS": "../assets/venues/import/182-1-s.webp",
     "w": 1200,
     "h": 667,
     "page": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
     "alt": "Saunamistrz polewa kamienie czerpakiem w ciemnej saunie z fioletowym światłem i kamienną ścianą",
     "cap": "Seans podczas nocy saunowej",
     "pos": "50% 25%",
     "posM": "65% 50%",
     "suggested": true,
     "strength": "s1"
    },
    {
     "src": "../assets/venues/import/182-2.webp",
     "srcS": "../assets/venues/import/182-2-s.webp",
     "w": 749,
     "h": 500,
     "page": "https://tarninowewzgorze.pl/",
     "alt": "Zimą mężczyzna rozbija lód w niecce z drabinką, wokół śnieg i drewniana balustrada",
     "cap": "Niecka z zimną wodą skuta lodem",
     "pos": "50% 50%",
     "posM": "45% 50%",
     "suggested": true,
     "strength": "s2"
    },
    {
     "src": "../assets/venues/import/182-3.webp",
     "srcS": "../assets/venues/import/182-3-s.webp",
     "w": 1200,
     "h": 521,
     "page": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
     "alt": "Ośnieżony dom na skraju lasu, za nim zalesione zbocza Beskidu Niskiego",
     "cap": "Dom pod lasem w Beskidzie Niskim",
     "pos": "50% 100%",
     "posM": "5% 60%",
     "suggested": true,
     "strength": "s4"
    },
    {
     "src": "../assets/venues/import/182-4.webp",
     "srcS": "../assets/venues/import/182-4-s.webp",
     "w": 1200,
     "h": 667,
     "page": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/strefa-ciszy-w-lesie/",
     "alt": "Osoba czyta na hamaku rozwieszonym między drzewami na leśnej polanie wysypanej kamykami, z boku huśtawka",
     "cap": "Leśna strefa ciszy z hamakami",
     "pos": "50% 45%",
     "posM": "85% 50%",
     "suggested": true,
     "strength": "s5"
    },
    {
     "src": "../assets/venues/import/182-5.webp",
     "srcS": "../assets/venues/import/182-5-s.webp",
     "w": 1200,
     "h": 667,
     "page": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
     "alt": "Sauna z bali z przeszkloną ścianą nocą, przed nią drewniany taras i niecka z wodą",
     "cap": "Sauna z bali i niecka nocą",
     "pos": "50% 70%",
     "posM": "50% 50%",
     "suggested": true,
     "strength": null
    },
    {
     "src": "../assets/venues/import/182-6.webp",
     "srcS": "../assets/venues/import/182-6-s.webp",
     "w": 749,
     "h": 500,
     "page": "https://tarninowewzgorze.pl/o-nas/",
     "alt": "Wnętrze sauny: drewniana ława, piec z kamieniami i duże okno na zielony las",
     "cap": "Sauna z oknem na las",
     "pos": "50% 60%",
     "posM": "60% 50%",
     "suggested": true,
     "strength": null
    }
   ]
  },
  "fields": {
   "name": {
    "source": "owner",
    "url": null,
    "quote": null,
    "confidence": "high"
   },
   "city": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Kunkowa 79, 38-315 Uście Gorlickie",
    "confidence": "medium"
   },
   "country": {
    "source": "structured",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "tarninowewzgorze.pl",
    "confidence": "high"
   },
   "email": {
    "source": "structured",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "kontakt@tarninowewzgorze.pl",
    "confidence": "high"
   },
   "address": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Kunkowa 79, 38-315 Uście Gorlickie",
    "confidence": "medium"
   },
   "website": {
    "source": "structured",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "confidence": "high"
   },
   "fb": {
    "source": "structured",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "https://www.facebook.com/tarninowewzgorze/",
    "confidence": "high"
   },
   "ig": {
    "source": "structured",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "https://www.instagram.com/tarninowe_wzgorze/",
    "confidence": "high"
   },
   "strengths.s1": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "5 Seansów saunowych prowadzonych przez wykwalifikowanych saunamistrzów",
    "confidence": "high",
    "quotes": [
     "5 Seansów saunowych prowadzonych przez wykwalifikowanych saunamistrzów",
     "specjalnie dobraną muzyką pod temat nocy oraz różnymi technikami wachlowania ręcznikiem i wachlarzem",
     "Ograniczona liczba uczestników do 11 osób",
     "Np. noc w stylu skandynawskim, orientalnym, hawajskim, włoskim itp."
    ]
   },
   "strengths.s2": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Niecka z zimną wodą",
    "confidence": "high",
    "quotes": [
     "Niecka z zimną wodą",
     "Wejście do zimnego, a często zamarzniętego basenu zamyka pory"
    ]
   },
   "strengths.s3": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/cennik/",
    "quote": "Gorąca balia w lesie z jacuzzi | 550 zł / wieczór",
    "confidence": "high",
    "quotes": [
     "Gorąca balia w lesie z jacuzzi | 550 zł / wieczór",
     "Wieczorami możesz odprężyć się w gorącej balii lub saunie"
    ]
   },
   "strengths.s4": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/",
    "quote": "Nasz dom stoi samotnie, w otoczeniu lasów i rzeki",
    "confidence": "high",
    "quotes": [
     "Nasz dom stoi samotnie, w otoczeniu lasów i rzeki",
     "Prywatna piaszczysta plaża nad rzeką",
     "nasz dom otulony jest lasem, a w pobliżu nie ma żadnych sąsiadów"
    ]
   },
   "strengths.s5": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/strefa-ciszy-w-lesie/",
    "quote": "W otoczeniu drzew i śpiewu ptaków możesz zrelaksować się na hamaku, delikatnie kołysać się na huśtawce",
    "confidence": "high",
    "quotes": [
     "W otoczeniu drzew i śpiewu ptaków możesz zrelaksować się na hamaku, delikatnie kołysać się na huśtawce",
     "Po dniu pełnym atrakcji, takich jak wyprawy rowerowe, kąpiel w podgrzewanym basenie czy saunowanie, strefa ciszy"
    ]
   },
   "saunas": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
    "quote": "Nasza sauna fińska ze strefą relaksu to idealne uzupełnienie pobytu",
    "confidence": "high",
    "quotes": [
     "Nasza sauna fińska ze strefą relaksu to idealne uzupełnienie pobytu",
     "W naszej kameralnej saunie czekają na Ciebie powtarzane regularnie wyjątkowe Noce Saunowe w Beskidzie Niskim."
    ]
   },
   "price": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/cennik/",
    "quote": "od 160 zł/os",
    "confidence": "high",
    "quotes": [
     "od 160 zł/os",
     "Do 10 osób | od 1600 zł / 1800 zł",
     "*minimum 3 os lub 150 zł/h"
    ]
   },
   "extra": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Saunę może u nas wynająć każdy niezależnie czy jest Gościem naszego domu czy nie.",
    "confidence": "high",
    "quotes": [
     "Saunę może u nas wynająć każdy niezależnie czy jest Gościem naszego domu czy nie.",
     "Organizujemy również prywatne Noce Saunowe w Beskidzie Niskim, nie tylko w weekendy."
    ]
   },
   "f.ceremonies": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "W naszej kameralnej saunie czekają na Ciebie powtarzane regularnie wyjątkowe Noce Saunowe w Beskidzie Niskim. To specjalne cykliczne wydarzenia",
    "confidence": "high"
   },
   "f.ceremonies_music": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Wyjątkowe rytuały z aromaterapią, specjalnie dobraną muzyką pod temat nocy oraz różnymi technikami wachlowania ręcznikiem i wachlarzem.",
    "confidence": "high"
   },
   "f.cooling": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Wejście do zimnego, a często zamarzniętego basenu zamyka pory",
    "confidence": "high"
   },
   "f.sauna_types": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
    "quote": "Nasza sauna fińska ze strefą relaksu",
    "confidence": "high"
   },
   "f.sauna_nights": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "powtarzane regularnie wyjątkowe Noce Saunowe w Beskidzie Niskim",
    "confidence": "high"
   },
   "f.relax_el": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/strefa-ciszy-w-lesie/",
    "quote": "Nasza strefa ciszy w lesie to wyjątkowa przestrzeń do wyciszenia i kontaktu z naturą.",
    "confidence": "high"
   },
   "f.lodging": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/",
    "quote": "Zarezerwuj pokój lub apartament w górach albo cały dom już dziś",
    "confidence": "high"
   },
   "f.kids": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/o-nas/",
    "quote": "plac zabaw, kuchnia błotna, ścianka wspinaczkowa, a w domu kącik zabaw",
    "confidence": "high"
   },
   "f.extras": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Saunę może u nas wynająć każdy niezależnie czy jest Gościem naszego domu czy nie.",
    "confidence": "high"
   },
   "f.textile_free": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "W Noce Saunowe zgodnie z tradycją saunowania obowiązuje u nas strefa beztekstylna",
    "confidence": "medium"
   },
   "f.outdoor_area": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Wejście do zimnego, a często zamarzniętego basenu zamyka pory",
    "confidence": "medium"
   },
   "f.outdoor_el": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": "Wejście do zimnego, a często zamarzniętego basenu zamyka pory",
    "confidence": "medium"
   },
   "f.spa_in_lodging": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
    "quote": "150 zł/h za 1-4 osób, kolejna osoba 40 zł",
    "confidence": "medium"
   },
   "f.pools": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/strefa-ciszy-w-lesie/",
    "quote": "kąpiel w podgrzewanym basenie",
    "confidence": "medium"
   },
   "lead": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
    "quote": null,
    "confidence": "medium"
   },
   "about": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noclegi-w-gorach-z-sauna/",
    "quote": null,
    "confidence": "medium"
   },
   "photos": {
    "source": "page",
    "url": "https://tarninowewzgorze.pl/atrakcje-w-beskidzie-niskim/noce-saunowe-w-beskidzie-niskim/",
    "quote": null,
    "confidence": "medium"
   }
  },
  "missing": [
   "geo",
   "hours",
   "age",
   "phone"
  ],
  "warnings": [
   {
    "code": "plan_outdated",
    "field": "plan",
    "msg": "Plan ceremonii na stronie jest już nieaktualny (noce saunowe od 25.09 do 31.10.2026). Dodaj aktualny."
   }
  ],
  "usage": {
   "aiCalls": 3,
   "inputTokens": 45149,
   "outputTokens": 4239,
   "estimated": true,
   "provider": "file",
   "fetches": 37,
   "bytes": 1977158
  },
  "demo": {
   "key": "small",
   "title": "Kameralna sauna w lesie",
   "note": "Jedna sauna, a ceremonie tylko na nocach saunowych. Plan na stronie był już nieaktualny, więc program go nie wpisał. Pominęliśmy telefon gospodarzy i zdjęcie, na którym widać gościa. Zapisany wynik importu z 23.12.2026.",
   "host": "tarninowewzgorze.pl",
   "pretendMissing": 182,
   "osm": {
    "lat": 49.5672049,
    "lng": 21.1524813
   }
  }
 },
 {
  "version": 1,
  "id": "imp_1b255f71a4edebbf8b74e68b",
  "startedAt": "2026-12-23T02:15:07.880Z",
  "finishedAt": "2026-12-23T02:15:09.248Z",
  "status": "partial",
  "input": {
   "website": "https://www.h-s.pl/sauny",
   "facebook": null,
   "instagram": null,
   "name": "Saunarium Trzy Miotły",
   "city": null,
   "targetLang": "pl"
  },
  "sources": [
   {
    "id": "website",
    "url": "https://www.h-s.pl/sauny",
    "status": "partial",
    "code": "timeout",
    "pages": [
     {
      "url": "https://www.h-s.pl/sauny",
      "title": "Sauny - Hotel Senator",
      "kind": "saunas",
      "type": "html",
      "lang": "pl",
      "chars": 27
     }
    ]
   },
   {
    "id": "facebook",
    "url": null,
    "status": "not_given",
    "code": null,
    "pages": []
   },
   {
    "id": "instagram",
    "url": null,
    "status": "not_given",
    "code": null,
    "pages": []
   },
   {
    "id": "google_profile",
    "url": null,
    "status": "not_connected",
    "code": null,
    "pages": []
   }
  ],
  "card": {
   "name": "Saunarium Trzy Miotły",
   "address": {
    "street": "Bankowa 7",
    "postal": "27-200",
    "city": "Starachowice",
    "country": "Polska"
   },
   "flag": "pl",
   "geo": {
    "lat": 51.054192,
    "lng": 21.071449
   },
   "phone": "+48 412 740 390",
   "email": "recepcja@h-s.pl",
   "website": "https://www.h-s.pl/sauny",
   "fb": null,
   "ig": null,
   "lang": "pl",
   "lead": null,
   "about": [],
   "strengths": [],
   "facts": {},
   "f": {},
   "plan": null,
   "photos": []
  },
  "fields": {
   "name": {
    "source": "owner",
    "url": null,
    "quote": null,
    "confidence": "high"
   },
   "city": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "Bankowa 7, 27-200 Starachowice",
    "confidence": "medium"
   },
   "country": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "Bankowa 7, 27-200 Starachowice",
    "confidence": "medium"
   },
   "geo": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "51.054192, 21.071449",
    "confidence": "medium"
   },
   "phone": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "412740390",
    "confidence": "high"
   },
   "email": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "recepcja@h-s.pl",
    "confidence": "high"
   },
   "address": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "Bankowa 7, 27-200 Starachowice",
    "confidence": "medium"
   },
   "website": {
    "source": "structured",
    "url": "https://www.h-s.pl/sauny",
    "quote": "https://www.h-s.pl/sauny",
    "confidence": "high"
   }
  },
  "missing": [
   "strengths",
   "photos",
   "lead",
   "about",
   "saunas",
   "f.ceremonies",
   "plan",
   "hours",
   "price",
   "f.textile_free",
   "f.sauna_types",
   "f.cooling",
   "age",
   "fb",
   "ig"
  ],
  "warnings": [
   {
    "code": "site_partial",
    "field": null,
    "msg": "Strona nie odpowiada: przeczytaliśmy tylko 1 podstronę, więc w karcie brakuje prawie wszystkiego. Spróbuj ponownie później, najlepiej za kilka godzin."
   },
   {
    "code": "name_differs",
    "field": "name",
    "msg": "Na stronie obiekt nazywa się „Hotel Senator”. W karcie zostaje nazwa podana na początku. Sprawdź, która jest właściwa."
   },
   {
    "code": "photos_none",
    "field": "photos",
    "msg": "Żadne zdjęcie ze strony nie nadaje się na zdjęcie główne. Wgraj własne."
   }
  ],
  "usage": {
   "aiCalls": 1,
   "inputTokens": 7832,
   "outputTokens": 106,
   "estimated": true,
   "provider": "file",
   "fetches": 13,
   "bytes": 578868
  },
  "demo": {
   "key": "blocked",
   "title": "Strona, która przestała odpowiadać",
   "note": "Program przeczytał tylko jedną podstronę. Jest na niej adres i kontakt, a resztę uzupełnia właściciel. Zapisany wynik importu z 23.12.2026.",
   "host": "h-s.pl",
   "pretendMissing": 178,
   "osm": {
    "lat": 51.0543874,
    "lng": 21.0716976
   }
  }
 },
 {
  "version": 1,
  "id": "imp_8d70e74292e623ba8edb1270",
  "startedAt": "2026-12-23T02:14:59.722Z",
  "finishedAt": "2026-12-23T02:15:02.891Z",
  "status": "done",
  "input": {
   "website": "https://www.saunia.cz/campus-square-brno/",
   "facebook": null,
   "instagram": null,
   "name": null,
   "city": null,
   "targetLang": "pl"
  },
  "sources": [
   {
    "id": "website",
    "url": "https://www.saunia.cz/campus-square-brno/",
    "status": "ok",
    "code": null,
    "pages": [
     {
      "url": "https://www.saunia.cz/campus-square-brno",
      "title": "Campus Square Brno | Saunia",
      "kind": "home",
      "type": "html",
      "lang": "cs",
      "chars": 6726
     },
     {
      "url": "https://www.saunia.cz/ceremonialy",
      "title": "Saunové ceremoniály pro dokonalý relax | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 3232
     },
     {
      "url": "https://www.saunia.cz/sauny",
      "title": "Různé typy saun, u nás si každý najde to své | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1074
     },
     {
      "url": "https://www.saunia.cz/cenik",
      "title": "Prohlédněte si náš aktuální ceník | Saunia",
      "kind": "prices",
      "type": "html",
      "lang": "cs",
      "chars": 8470
     },
     {
      "url": "https://www.saunia.cz/parni-lazen",
      "title": "Zažijte opravdový relax v parní sauně | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1701
     },
     {
      "url": "https://www.saunia.cz/mesicni-program",
      "title": "Měsíční program | Saunia",
      "kind": "plan",
      "type": "html",
      "lang": "cs",
      "chars": 9027
     },
     {
      "url": "https://www.saunia.cz/solna-sauna",
      "title": "Vyzkoušejte blahodárné účinky solné sauny | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1603
     },
     {
      "url": "https://www.saunia.cz/cajovy-ceremonial",
      "title": "Čajový ceremoniál | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1668
     },
     {
      "url": "https://www.saunia.cz/finska-sauna",
      "title": "Prohřejte se v tradiční finské sauně | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1761
     },
     {
      "url": "https://www.saunia.cz/navstevni-rad",
      "title": "Prozkoumejte návštěvní řád našich saun | Saunia",
      "kind": "rules",
      "type": "html",
      "lang": "cs",
      "chars": 3492
     },
     {
      "url": "https://www.saunia.cz/herbal-sauna",
      "title": "Dopřejte si pobyt v herbal sauně | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1786
     },
     {
      "url": "https://www.saunia.cz/tropicka-sauna",
      "title": "Zažijte hluboký relax v tropické sauně | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1652
     }
    ]
   },
   {
    "id": "facebook",
    "url": "https://www.facebook.com/profile.php?id=61566451348712",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "instagram",
    "url": "https://www.instagram.com/saunia_cz",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "google_profile",
    "url": null,
    "status": "not_connected",
    "code": null,
    "pages": []
   }
  ],
  "card": {
   "name": "Saunia Campus Square Brno",
   "address": {
    "street": "Netroufalky 770",
    "postal": "625 00",
    "city": "Brno-Starý Lískovec",
    "country": "Czechy"
   },
   "flag": "cz",
   "geo": null,
   "phone": "+420 770 111 297",
   "email": "info@saunia.cz",
   "website": "https://www.saunia.cz/campus-square-brno",
   "fb": "https://www.facebook.com/profile.php?id=61566451348712",
   "ig": "https://www.instagram.com/saunia_cz",
   "lang": "pl",
   "lead": "Strefa saun w centrum handlowym Campus Square w Brnie, z ceremoniami w cenie wejścia: od klasycznych po teatralne, z choreografią i muzyką. Na 720 m² jest 5 saun i 4 sposoby schładzania.",
   "about": [
    "Sauny są różne w temperaturze: fińska ma 90–100 °C, sauna z uderzeniem pary 80–90 °C, tropikalna 50–60 °C, a solna 40–55 °C, z drewnianym rusztem do leżenia i ścianą z solnych cegieł. Jest też łaźnia parowa. Schładza się w stalowym basenie z ławką, lodem, wodą z wiadra albo mgłą pod prysznicem.",
    "Saunamistrz polewa kamienie, dokłada olejki lub zioła i rozprowadza ciepło ręcznikiem, wachlarzem albo flagą. W programie są ceremonie relaksacyjne, klasyczne i tematyczne oraz peeling solny, a w wybrane weekendy ceremonie na jeden temat, na przykład z miotełkami. Rezerwacji nie ma, wystarczy przyjść kilka minut wcześniej.",
    "Cała strefa jest beztekstylna, okrywa się prześcieradłem lub ręcznikiem, a ręcznik i kilt obiekt wypożycza bez opłaty. Dzieci wchodzą od 5 lat, a do 15 lat z dorosłym. Własnego jedzenia i napojów wnosić nie wolno, na miejscu jest bar."
   ],
   "strengths": [
    {
     "id": "s1",
     "title": "Ceremonie w cenie wejścia: od klasycznych po teatralne z choreografią",
     "why": "Saunamistrz prowadzi ceremonie klasyczne, relaksacyjne i tematyczne, a w teatralnych łączy choreografię, muzykę i krótką historię. Rezerwacja nie jest potrzebna.",
     "lookFor": "saunamistrz z ręcznikiem przy piecu, w tle ławy z gośćmi"
    },
    {
     "id": "s2",
     "title": "Sauna solna ze ścianą z solnych cegieł i dużym rusztem do leżenia",
     "why": "W łagodnej temperaturze gość kładzie się na dużym drewnianym ruszcie przy ścianie z cegieł solnych.",
     "lookFor": "wnętrze sauny solnej: ściana z podświetlonych cegieł solnych i drewniany ruszt"
    },
    {
     "id": "s3",
     "title": "4 sposoby schładzania: stalowy basen z ławką, studnia lodowa, wiadra i mgła",
     "why": "Do dużego stalowego basenu schodzi się po schodkach i można w nim usiąść na ławce. Obok są kruszony lód, wiadra zimnej wody i prysznice z dyszami mgłowymi.",
     "lookFor": "stalowy basen schładzający ze schodkami i ławką, obok studnia lodowa"
    },
    {
     "id": "s4",
     "title": "Weekendy tematyczne: miotełki, zioła, Nordic folk",
     "why": "W wybrane weekendy saunamistrzowie przygotowują ceremonię na jeden temat, np. z miotełkami, ziołami albo muzyką z północy.",
     "lookFor": "ceremonia z miotełkami albo ziołami, z saunamistrzem przy piecu"
    }
   ],
   "facts": {
    "saunas": "5 saun na 720 m²: fińska, z uderzeniem pary, solna, tropikalna i łaźnia parowa",
    "hours": "9:00–23:00, w okresie świąt inne godziny",
    "price": "120 minut 599 Kč, bez limitu czasu 729 Kč; z kartą Multisport 429 i 559 Kč",
    "age": "od 5 lat, do 15 lat z osobą powyżej 18 lat",
    "extra": "ceremonie w cenie wejścia i bez rezerwacji; kostkarka do lodu do odwołania w naprawie"
   },
   "f": {
    "textile_free": "zone",
    "cooling": [
     "pool",
     "bucket",
     "ice"
    ],
    "sauna_types": [
     "finnish",
     "steam"
    ],
    "benefit_cards": [
     "multisport_cz"
    ],
    "restaurant": "bar",
    "own_food": "banned",
    "parking_free": true,
    "late": true,
    "ceremonies_music": true,
    "sauna_nights": true,
    "relax_el": [
     "quiet"
    ]
   },
   "plan": null,
   "photos": []
  },
  "fields": {
   "name": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Saunia Campus Square Brno",
    "confidence": "high"
   },
   "city": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Netroufalky 770, 625 00 Brno-Starý Lískovec, CZ",
    "confidence": "high"
   },
   "country": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Netroufalky 770, 625 00 Brno-Starý Lískovec, CZ",
    "confidence": "high"
   },
   "phone": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "+420 770 111 297",
    "confidence": "high"
   },
   "email": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "info@saunia.cz",
    "confidence": "high"
   },
   "address": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Netroufalky 770, 625 00 Brno-Starý Lískovec, CZ",
    "confidence": "high"
   },
   "website": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "https://www.saunia.cz/campus-square-brno",
    "confidence": "high"
   },
   "fb": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "https://www.facebook.com/profile.php?id=61566451348712",
    "confidence": "high"
   },
   "ig": {
    "source": "structured",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "https://www.instagram.com/saunia_cz/",
    "confidence": "high"
   },
   "strengths.s1": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Ceremoniály jsou v ceně vstupu.",
    "confidence": "high",
    "quotes": [
     "Ceremoniály jsou v ceně vstupu.",
     "Saunér jako performer. Choreografie, výrazná gesta, hudba a emoce se propojují v krátkém příběhu.",
     "Hudba i esence odráží jedno téma, ať už kulturu, roční období nebo příběh.",
     "Není potřeba rezervace."
    ]
   },
   "strengths.s2": {
    "source": "page",
    "url": "https://www.saunia.cz/solna-sauna",
    "quote": "Stěna solných cihel",
    "confidence": "medium",
    "quotes": [
     "Stěna solných cihel",
     "Je vybavena velkým dřevěným roštem, na kterém se můžete pohodlně natáhnout"
    ]
   },
   "strengths.s3": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "5 saun a 4 způsoby ochlazení",
    "confidence": "high",
    "quotes": [
     "5 saun a 4 způsoby ochlazení",
     "- Bazének - Ledová studna - Vědra - Mlžení",
     "Do velkého bazénku v luxusním nerezovém provedení sestoupíte po pohodlných schůdkách. Bazének je vybaven i lavicí",
     "jsou naše sprchové kouty vybavené i mlžícími tryskami"
    ]
   },
   "strengths.s4": {
    "source": "page",
    "url": "https://www.saunia.cz/mesicni-program",
    "quote": "Naši sauneři si pro vás připravili originální metličkový ceremoniál",
    "confidence": "medium",
    "quotes": [
     "Naši sauneři si pro vás připravili originální metličkový ceremoniál",
     "Naši sauneři si pro vás připravili originální bylinkový ceremoniál",
     "Nordic folk",
     "Naši sauneři si pro vás připravili originální hudební ceremoniál"
    ]
   },
   "saunas": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "720 m² dokonalého relaxu, 5 saun a parkování na 4 hodiny zdarma.",
    "confidence": "high",
    "quotes": [
     "720 m² dokonalého relaxu, 5 saun a parkování na 4 hodiny zdarma.",
     "Detail Sauna s parním nárazem",
     "Detail Solná sauna",
     "Detail Tropická sauna"
    ]
   },
   "hours": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Otevírá v 9:00 9:00–23:00",
    "confidence": "medium",
    "quotes": [
     "Otevírá v 9:00 9:00–23:00",
     "Vánoční otevírací doba"
    ]
   },
   "price": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Časově neomezené Platí každý den | 729 Kč Vstup 0-120 minut Platí každý den | 599 Kč",
    "confidence": "high",
    "quotes": [
     "Časově neomezené Platí každý den | 729 Kč Vstup 0-120 minut Platí každý den | 599 Kč",
     "Časově neomezené Platí každý den | 559 Kč Vstup 0-120 minut Platí každý den | 429 Kč"
    ]
   },
   "age": {
    "source": "page",
    "url": "https://www.saunia.cz/navstevni-rad",
    "quote": "Vstup dětem do 5 let zakázán. Dětem do 15 let vstup povolen pouze v doprovodu osoby starší 18 let.",
    "confidence": "high"
   },
   "extra": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Ceremoniály jsou v ceně vstupu.",
    "confidence": "high",
    "quotes": [
     "Ceremoniály jsou v ceně vstupu.",
     "Není potřeba rezervace. Stačí přijít včas.",
     "z důvodu opravy je až do odvolání ledovač mimo provoz"
    ]
   },
   "f.textile_free": {
    "source": "page",
    "url": "https://www.saunia.cz/navstevni-rad",
    "quote": "Celý prostor saunového světa je bezplavková zóna, k zahalení používejte prostěradla nebo ručníky.",
    "confidence": "high"
   },
   "f.cooling": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Do velkého bazénku v luxusním nerezovém provedení sestoupíte po pohodlných schůdkách.",
    "confidence": "high"
   },
   "f.sauna_types": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "Detail Finská sauna",
    "confidence": "high"
   },
   "f.benefit_cards": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "s Multisport",
    "confidence": "high"
   },
   "f.restaurant": {
    "source": "page",
    "url": "https://www.saunia.cz/mesicni-program",
    "quote": "neomezeného doplňování osvěžujících nápojů a domácích limonád na baru",
    "confidence": "high"
   },
   "f.own_food": {
    "source": "page",
    "url": "https://www.saunia.cz/navstevni-rad",
    "quote": "Zákaz vnášení a konzumace vlastních potravin a nápojů bez výjimky.",
    "confidence": "high"
   },
   "f.parking_free": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "parkování na 4 hodiny zdarma",
    "confidence": "high"
   },
   "f.late": {
    "source": "page",
    "url": "https://www.saunia.cz/campus-square-brno",
    "quote": "9:00–23:00",
    "confidence": "high"
   },
   "f.ceremonies_music": {
    "source": "page",
    "url": "https://www.saunia.cz/ceremonialy",
    "quote": "Choreografie, výrazná gesta, hudba a emoce se propojují v krátkém příběhu.",
    "confidence": "medium"
   },
   "f.sauna_nights": {
    "source": "page",
    "url": "https://www.saunia.cz/mesicni-program",
    "quote": "Vánočně laděné tematické a divadelní ceremoniály.",
    "confidence": "medium"
   },
   "f.relax_el": {
    "source": "page",
    "url": "https://www.saunia.cz/mesicni-program",
    "quote": "Ochutnávka a popíjení vybraných prémiových čajů v klidové zóně",
    "confidence": "medium"
   },
   "lead": {
    "source": "page",
    "url": "https://www.saunia.cz/navstevni-rad",
    "quote": null,
    "confidence": "medium"
   },
   "about": {
    "source": "page",
    "url": "https://www.saunia.cz/navstevni-rad",
    "quote": null,
    "confidence": "medium"
   }
  },
  "missing": [
   "geo",
   "photos",
   "photo:s1",
   "photo:s2",
   "f.ceremonies",
   "plan"
  ],
  "warnings": [
   {
    "code": "chain",
    "field": "website",
    "msg": "Ta strona obsługuje kilka obiektów. Sprawdź, czy wszystkie informacje dotyczą Twojej lokalizacji."
   },
   {
    "code": "plan_today_only",
    "field": "plan",
    "msg": "Strona pokazuje program ceremonii tylko na jeden dzień, więc nie wpisaliśmy go jako planu tygodnia. Dodaj cały plan samodzielnie. Program na stronie: https://www.saunia.cz/campus-square-brno"
   },
   {
    "code": "photos_none",
    "field": "photos",
    "msg": "Żadne zdjęcie ze strony nie nadaje się na zdjęcie główne. Wgraj własne."
   }
  ],
  "usage": {
   "aiCalls": 5,
   "inputTokens": 64456,
   "outputTokens": 5296,
   "estimated": true,
   "provider": "file",
   "fetches": 40,
   "bytes": 3283359
  },
  "demo": {
   "key": "chain",
   "title": "Obiekt sieci z jedną domeną",
   "note": "Zdjęcia były tylko na wspólnych stronach sieci, więc właściciel wgrywa własne. Obiekt zawsze potwierdza administrator. Zapisany wynik importu z 23.12.2026.",
   "host": "saunia.cz",
   "pretendMissing": 128,
   "osm": {
    "lat": 49.1765353,
    "lng": 16.5665886
   }
  }
 },
 {
  "version": 1,
  "id": "imp_d486077bc96ece3151cf35e7",
  "startedAt": "2026-12-23T02:40:13.121Z",
  "finishedAt": "2026-12-23T02:40:32.878Z",
  "status": "partial",
  "input": {
   "website": "https://www.saunia.cz/",
   "facebook": null,
   "instagram": null,
   "name": null,
   "city": null,
   "targetLang": "pl"
  },
  "sources": [
   {
    "id": "website",
    "url": "https://www.saunia.cz/",
    "status": "ok",
    "code": null,
    "pages": [
     {
      "url": "https://www.saunia.cz/",
      "title": "Svět saunování na dosah ruky | Saunia",
      "kind": "home",
      "type": "html",
      "lang": "cs",
      "chars": 9636
     },
     {
      "url": "https://www.saunia.cz/sauny",
      "title": "Různé typy saun, u nás si každý najde to své | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1074
     },
     {
      "url": "https://www.saunia.cz/vanocni",
      "title": "Vánoční pohoda v sauně | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 2828
     },
     {
      "url": "https://www.saunia.cz/cenik",
      "title": "Prohlédněte si náš aktuální ceník | Saunia",
      "kind": "prices",
      "type": "html",
      "lang": "cs",
      "chars": 8470
     },
     {
      "url": "https://www.saunia.cz/benefity-saunovani",
      "title": "Vyzkoušejte na vlastní kůži benefity saunování | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 1871
     },
     {
      "url": "https://www.saunia.cz/ceremonialy",
      "title": "Saunové ceremoniály pro dokonalý relax | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 3232
     },
     {
      "url": "https://www.saunia.cz/svatky",
      "title": "Vánoční otevírací doba | Saunia",
      "kind": "hours",
      "type": "html",
      "lang": "cs",
      "chars": 1180
     },
     {
      "url": "https://www.saunia.cz/kontakty",
      "title": "Jsme tu pro vás. Ať už potřebujete cokoli. | Saunia",
      "kind": "contact",
      "type": "html",
      "lang": "cs",
      "chars": 3160
     },
     {
      "url": "https://www.saunia.cz/termoregulace",
      "title": "Termoregulace | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 2117
     },
     {
      "url": "https://www.saunia.cz/konec-roku-v-saune",
      "title": "Saunerské speciály | Saunia",
      "kind": "plan",
      "type": "html",
      "lang": "cs",
      "chars": 2765
     },
     {
      "url": "https://www.saunia.cz/navstevni-rad",
      "title": "Prozkoumejte návštěvní řád našich saun | Saunia",
      "kind": "rules",
      "type": "html",
      "lang": "cs",
      "chars": 3492
     },
     {
      "url": "https://www.saunia.cz/letni-neomezene-saunovani",
      "title": "Letní neomezené saunování | Saunia",
      "kind": "saunas",
      "type": "html",
      "lang": "cs",
      "chars": 2011
     }
    ],
    "locations": [
     {
      "url": "https://www.saunia.cz/westfield-chodov-praha",
      "title": "Westfield Chodov"
     },
     {
      "url": "https://www.saunia.cz/westfield-cerny-most",
      "title": "Westfield Černý Most"
     },
     {
      "url": "https://www.saunia.cz/galerie-harfa",
      "title": "Galerie Harfa"
     },
     {
      "url": "https://www.saunia.cz/centrum-krakov",
      "title": "Centrum Krakov"
     },
     {
      "url": "https://www.saunia.cz/galerie-butovice",
      "title": "Galerie Butovice"
     },
     {
      "url": "https://www.saunia.cz/vivo-hostivar",
      "title": "VIVO. Hostivař"
     },
     {
      "url": "https://www.saunia.cz/letmo-brno",
      "title": "LETMO Brno"
     },
     {
      "url": "https://www.saunia.cz/campus-square-brno",
      "title": "Campus Square Brno"
     },
     {
      "url": "https://www.saunia.cz/futurum-ostrava",
      "title": "FUTURUM Ostrava"
     },
     {
      "url": "https://www.saunia.cz/avion-ostrava",
      "title": "Avion Ostrava"
     },
     {
      "url": "https://www.saunia.cz/forum-liberec",
      "title": "Forum Liberec"
     },
     {
      "url": "https://www.saunia.cz/orlice-park-hk",
      "title": "Orlice park HK"
     },
     {
      "url": "https://www.saunia.cz/igy-ceske-budejovice",
      "title": "IGY České Budějovice"
     },
     {
      "url": "https://www.saunia.cz/central-kladno",
      "title": "Central Kladno"
     },
     {
      "url": "https://www.saunia.cz/aupark-bratislava",
      "title": "Aupark Bratislava"
     },
     {
      "url": "https://www.saunia.cz/fksp",
      "title": "FKSP"
     }
    ]
   },
   {
    "id": "facebook",
    "url": "https://www.facebook.com/profile.php?id=61566451348712",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "instagram",
    "url": "https://www.instagram.com/saunia_cz",
    "status": "not_connected",
    "code": null,
    "pages": []
   },
   {
    "id": "google_profile",
    "url": null,
    "status": "not_connected",
    "code": null,
    "pages": []
   }
  ],
  "card": {
   "name": null,
   "address": {
    "street": null,
    "postal": null,
    "city": null,
    "country": null
   },
   "flag": null,
   "geo": null,
   "phone": null,
   "email": null,
   "website": "https://www.saunia.cz/",
   "fb": "https://www.facebook.com/profile.php?id=61566451348712",
   "ig": "https://www.instagram.com/saunia_cz",
   "lang": "pl",
   "lead": null,
   "about": [],
   "strengths": [],
   "facts": {},
   "f": {},
   "plan": null,
   "photos": []
  },
  "fields": {
   "website": {
    "source": "structured",
    "url": "https://www.saunia.cz/",
    "quote": "https://www.saunia.cz/",
    "confidence": "high"
   },
   "fb": {
    "source": "structured",
    "url": "https://www.saunia.cz/kontakty",
    "quote": "https://www.facebook.com/profile.php?id=61566451348712",
    "confidence": "high"
   },
   "ig": {
    "source": "structured",
    "url": "https://www.saunia.cz/kontakty",
    "quote": "https://www.instagram.com/saunia_cz/",
    "confidence": "high"
   }
  },
  "missing": [
   "name",
   "address",
   "city",
   "country",
   "geo",
   "strengths",
   "photos",
   "lead",
   "about",
   "saunas",
   "f.ceremonies",
   "plan",
   "hours",
   "price",
   "f.textile_free",
   "f.sauna_types",
   "f.cooling",
   "age",
   "phone",
   "email"
  ],
  "warnings": [
   {
    "code": "chain_pick_location",
    "field": "website",
    "msg": "To strona całej sieci. Podaj adres podstrony swojej lokalizacji i uruchom zbieranie informacji jeszcze raz."
   }
  ],
  "usage": {
   "aiCalls": 0,
   "inputTokens": 0,
   "outputTokens": 0,
   "estimated": false,
   "provider": "none",
   "fetches": 17,
   "bytes": 164341
  },
  "demo": {
   "key": "chain_pick",
   "title": "Strona całej sieci, bez wybranego obiektu",
   "note": "Pod tym adresem jest wiele obiektów, więc najpierw wskazujesz swój. Dalszy ciąg przykładu ma Campus Square Brno. Zapisany wynik importu z 23.12.2026.",
   "host": "saunia.cz",
   "pretendMissing": null
  }
 }
];
