# Architektura systemu

## Technologia

- Statyczna strona bez kroku budowania: ES modules + **Preact z htm** (`https://unpkg.com/htm@3.1.1/preact/standalone.module.js`,
  przez `js/lib.js`). Szablony: ``html`<div class=${x}>…</div>` ``, komponenty: `<${Comp} prop=${v} />`.
- Hosting: GitHub Pages z repo `aufgussworld/aufguss-world` (plik `.nojekyll` w katalogu głównym).
- Baza: Supabase (`@supabase/supabase-js@2.115.0` jako ESM z jsDelivr, ładowany tylko w trybie produkcyjnym).
- PDF: pdfmake 0.2.12 (cdnjs, ładowany na żądanie). Excel: SheetJS xlsx 0.18.5 (cdnjs, na żądanie).
- Czcionki: Fraunces (nagłówki), Instrument Sans (interfejs), JetBrains Mono (liczby/kody) z Google Fonts.
- Marka: Sommer Residence — bordo `#8D2732`, pasek górny `#5c1520`, złoto `#e6c79a`; logo
  `assets/logo-sommer-residence.png` (białe; na jasnym tle barwione maską CSS, w PDF przekolorowane canvasem).

## Pliki (`turniej-trzech-saun/`)

| Plik | Odpowiada za |
|---|---|
| `index.html` | wejście produkcyjne: wczytuje `config.js`, potem `js/app.js` |
| `config.js` | `window.TTS_CONFIG = { mode: 'live', supabaseUrl, supabaseAnonKey }` (klucz publishable); opcjonalnie `feedbackEndpoint` |
| `demo/index.html` | wersja demo: `TTS_CONFIG = { mode: 'demo' }`, te same `../css` i `../js` |
| `demo-beta/index.html`, `demo-beta/js/`, `demo-beta/css/beta.css` | demo nowych funkcji do akceptacji (od 2026-10-18 bez podmienionych modułów, własne dane demo): wspólny kod z `../js`, a wybrane moduły podmieniane mapą importów — patrz [Demo nowych funkcji](#demo-nowych-funkcji-demo-beta) |
| `instrukcja/index.html`, `instrukcja/img/` | instrukcja obsługi dla sędziów (statyczna strona, własny CSS, zrzuty z demo); przycisk „Instrukcja” w pasku sędziego i odnośnik pod logowaniem — patrz [instrukcja-sedziow.md](instrukcja-sedziow.md) |
| `assets/login-hero.jpg` | grafika ekranu logowania (od organizatora) |
| `assets/favicon-16.png`, `assets/favicon-32.png`, `assets/apple-touch-icon.png` | favicon i ikona na ekran telefonu: biały sygnet Sommer Residence (wieniec z monogramem SR, wycięty z `logo-sommer-residence.png`, wiersze 0–130, kolumny 45–205) na bordowym tle `#8D2732`; podpięte w `index.html` i `demo/index.html` |
| `js/app.js` | start aplikacji, ekran logowania, wymuszona zmiana kodu supervisora, routing po `#hash`, pasek górny, znacznik synchronizacji, automatyczna kopia co godzinę o :30 (supervisor) |
| `js/store.js` | magazyn stanu (demo: localStorage `tts-demo-v1` albo `TTS_CONFIG.demoKey`; live: pamięć + `remote.js`), akcje: `updateT`, `createTournament`, `deleteTournament`, `setScore`, `logChange`, `setNote`, `setItemNote`, `setFeedback`, sesja w sessionStorage |
| `js/remote.js` | tryb produkcyjny: logowanie anonimowe + RPC ról, pobieranie danych, zapisy z kolejką offline, czas rzeczywisty, odświeżanie co 60 s, kopie w bazie, przekazanie dostępu |
| `js/model.js` | logika punktacji i formatowanie: `parseScore`, `entryStats`, `contestantDisc`, `assignRanks`, `disciplineResults`, `finalResults`, `audienceStats`, `audienceRanking`, `orderedContestants`, `fmt`, `fmtAvg`, `toCSV`, `download` |
| `js/templates.js` | domyślne karty oceny (Relax / HOT / Banya) według „Kryteriów oceniania” |
| `js/wizard.js` | kreator nowego turnieju (rodzaj → zawodnicy → harmonogram → sędziowie → karta → podsumowanie) |
| `js/editors.js` | edytory: zawodnicy i harmonogram startów, import finalistów z eliminacji, sędziowie i kody (+ wydruk kodów PDF), edytor karty oceny |
| `js/judge.js` | panel sędziego: karta ocen (`ScoreCard`), pola z walidacją, suwak punktacji (`ScoreSlider`), oceny tej pozycji u innych zawodników (`PeerButton` / `PeerPopover`), poprawianie ocen w porównaniu (`CompareCell`), uwagi do pozycji i kategorii, eksport karty PDF/Excel, porównanie zawodników, „Mój ranking” |
| `js/supervisor.js` | panel supervisora: lista turniejów, wyniki na żywo (`ResultsTab`: kolejność startowa / ranking), karty sędziów (macierz), porównanie „oczami sędziego”, historia zmian, głosy publiczności (`AudienceTab`: kolejność występów / ranking, podium, CSV/PDF), ustawienia, strona „Kopie zapasowe i kod dostępu” (`SystemPage`: lista kopii, `BackupPreview` — podgląd kopii obok obecnego stanu, `RestoreDialog` — przywrócenie po wpisaniu kodu, zmiana kodu, przekazanie dostępu) |
| `js/feedback.js` | generator szkicu feedbacku (szablony zdań; opcjonalnie `TTS_CONFIG.feedbackEndpoint` — miejsce na przyszłe AI, dziś nieustawione, więc także w produkcji działa wbudowany generator) + `FeedbackModal`: sędzia — „Zapisz szkic” / „Zatwierdź feedback” / „Usuń feedback” (bez PDF); supervisor (readOnly) — podgląd i „Zbiorczy PDF zawodnika”; `FeedbackBadge` |
| `js/pdf.js` | PDF: karta sędziego, wyniki, ranking publiczności, **zbiorczy feedback zawodnika** (`contestantFeedbackPDF` — strona tytułowa + każda zatwierdzona opinia na osobnej stronie; `feedbackZip` — wszystkie pliki turnieju w ZIP, JSZip 3.10.1 z cdnjs); nagłówek z logo, stopka z adresem |
| `js/backup.js` | format kopii `tts-backup-1` (JSON), podział turnieju na wiersze bazy, eksport Excel, automatyczne pobieranie kopii o :30 |
| `js/ui.js` | ikony SVG (słownik `P`), logo, awatary, odznaki konkurencji, `Segmented`, `Modal`, dymki uwag, toasty |
| `js/seed.js` | dane demo (turnieje `fin25`, `hot26`, `rlx26`, `bny26`; PIN `2026`); po zmianie danych albo kart wzorcowych podbić `SEED_VERSION` (dziś 4) |
| `css/app.css` | całe style; tokeny kolorów i czcionek na górze (`:root`) |

## Trasy (`location.hash`)

- `#/` logowanie (sędzia: kod 6 znaków; supervisor: kod dostępu; w demo również PIN i szybkie wejścia).
- Sędzia: `#/j/ocena/<disc>/<idZawodnika>`, `#/j/porownanie/<disc>`, `#/j/ranking/<disc>`.
- Supervisor: `#/s` (lista), `#/s/new` (kreator), `#/s/system` (kopie zapasowe, przywracanie, kod dostępu),
  `#/s/t/<idTurnieju>/<zakładka>`: `wyniki`, `karty`, `porownanie`, `historia`, `publicznosc`, `feedback`,
  `zawodnicy`, `obsada`, `sedziowie`, `karta`, `ustawienia`. `TournamentView` ma `key` = id turnieju, więc stan
  zakładek (np. wybrana konkurencja) zeruje się przy przejściu do innego turnieju.

## Feedback dla zawodników

- **Zbiorczy PDF zawodnika — dwa źródła (od 2026-12-11, 21:55):** `contestantFeedbackPDF(t, cid, { mode })` i
  `feedbackZip(t, onProgress, mode)` w `pdf.js`: `mode: 'approved'` (domyślnie) — zatwierdzone opinie (`approvedFeedback`);
  `mode: 'comments'` — `commentFeedback(t, cid)`: dla każdego sędziego i konkurencji jego komentarze z karty („• Pozycja: treść”,
  „Dodatkowe uwagi”), bez względu na feedback; nagłówki „KOMENTARZE SĘDZIÓW / SĘDZIEGO”, plik `…-komentarze.pdf`, data pod
  podpisem = ostatni zapis karty. Wybór w oknie `FeedbackExportDialog` (`js/feedback-export.js`, osobny plik celowo) — otwierają
  go supervisor (`FeedbackTab`) i przewodniczący (`HeadView`; ma wszystkie karty dzięki `tts_e_head_read`). Przycisk „PDF” przy
  zawodniku jest aktywny także bez zatwierdzonych opinii (okno pokazuje, które źródło ma dane).
- **Kolory ramek w zbiorczym PDF:** ramki sekcji w kolorze konkurencji (`DISC_DEEP`), wyjątek — „Na co zwrócić uwagę przed
  kolejnym startem” (`id: 'improve'`, w danych demo `'next'`, więc rozpoznawana też po tytule /zwróci/i) w czerwieni
  `FB_WARN` z jasnym tłem `FB_WARN_TINT`.
- **Punktacja sędziów w zbiorczym PDF (od 2026-12-11, 22:45):** drugi wybór w tym samym oknie — `{ scores: true | false }`
  (`contestantFeedbackPDF(t, cid, { mode, scores })`, `feedbackZip(t, onProgress, mode, { scores })`; domyślnie `true`).
  `scores: false` → strona sędziego bez kafelka „Ocena tego sędziego”, tabeli „Punktacja według kategorii” i „Wynik całkowity”;
  tekst sekcji przechodzi przez `stripScores` (wycina wzorce z kreatora: „X z Y pkt (Z%) w konkurencji …”, „(X z Y)”, „(−X pkt)”,
  „ — X z Y pkt”, oraz zdania / punkty listy, w których nadal są punkty); sekcja pusta po wycięciu znika. Nazwa pliku z dopiskiem
  `-bez-punktacji` (ZIP też: `feedback-zawodnicy-<turniej>[-komentarze][-bez-punktacji].zip`). Okno: dwa rzędy kafelków `.fb-opt`
  (zaznaczony: klasa `on` + ikona `circle-check`), przycisk „Pobierz PDF / ZIP” w stopce.
- **Wybór ceremonii w finale (od 2026-12-13):** tylko gdy `t.type === 'final'`, na dole okna trzecia sekcja „3. Z której ceremonii
  feedback?” — pola wyboru Relax / HOT / Banya (`.fb-disc d-<konkurencja>`, kolory konkurencji, przy każdej licznik kart / opinii /
  zawodników dla wybranego źródła; domyślnie wszystkie; bez zaznaczenia przycisk „Pobierz” nieaktywny). Liczniki w sekcjach 1–2
  liczą tylko zaznaczone ceremonie. Parametr `discs` (np. `['relax', 'hot']`) w `contestantFeedbackPDF(t, cid, { mode, scores, discs })`
  i `feedbackZip(t, onProgress, mode, { scores, discs })`; `pickDiscs` w `pdf.js` zwraca listę tylko przy części konkurencji finału
  (poza finałem i przy wszystkich trzech → `null`, plik jak dotąd). Przy części konkurencji: plakietka „FINAŁ · HOT” (jedna),
  ramka „Konkurencja / Start” tej ceremonii albo „Konkurencje: Relax i HOT”, wstęp „o Twoim seansie HOT w finale”, nazwa pliku
  z dopiskiem konkurencji: `ocena-seansu-<zawodnik>-<turniej>[-relax][-hot][-banya][-komentarze][-bez-punktacji].pdf`
  (ZIP analogicznie). Bez nowych importów w `feedback-export.js` (tylko istniejące eksporty `model.js` / `pdf.js`).
- Od 2026-12-11 zamiast „Przygotuj szkic feedbacku” jest **„Stwórz feedback”** (a w stopce „Stwórz od nowa”) z wyborem:
  **„Kreator feedbacku”** (`generateFeedback`, `source: 'local'`) albo **„Tylko komentarze”** (`commentsFeedback` w `feedback.js`,
  `source: 'comments'`): wyłącznie uwagi sędziego — do pozycji jako „• Pozycja: treść” i „Dodatkowe uwagi” kategorii —
  jedna sekcja na kategorię z komentarzami, bez generowanych opisów; opcja nieaktywna, gdy na karcie nie ma komentarzy.
  Zrzuty `08-feedback-start.png` i `10-feedback-przyciski.png` w instrukcji pokazują jeszcze stare napisy (tekst jest aktualny).
- Sędzia na swojej karcie: „Feedback dla zawodnika” → „Przygotuj szkic feedbacku” (generator z ocen i uwag) → edycja →
  **„Zapisz szkic”** (`approved: false`) albo **„Zatwierdź feedback”** (`approved: true`, `approvedAt`) albo **„Usuń feedback”**
  (`fb` usunięte). Sędzia NIE pobiera PDF. Przycisk na karcie pokazuje stan: „Feedback dla zawodnika” / „Feedback — szkic” (żółty) /
  „Feedback zatwierdzony” (zielony). Zmiana tekstu i ponowne „Zatwierdź” aktualizuje wersję; feedback można przygotować także w turnieju
  zakończonym (wyzwalacz bazy blokuje wtedy tylko `v`, `n`, `ni`).
- **Poprawianie zatwierdzonego feedbacku** (od 2026-12-11; wcześniej możliwe, ale nic tego nie sygnalizowało i sędziowie
  sądzili, że jest zablokowany): okno pokazuje „Feedback jest zatwierdzony (data), ale nadal możesz go poprawić…”;
  po zmianie tekstu przycisk „Zatwierdź zmiany”; bez zmian — **„Cofnij zatwierdzenie”** (`approved: false`, treść zostaje,
  szkic nie trafia do PDF zawodnika). Zatwierdzenie feedbacku nigdy nie blokuje karty ocen.
- `model.js`: `feedbackState(e)` → `none` / `draft` / `approved`; `fbApproved(e)` — zatwierdzony i niepusty;
  `approvedFeedback(t, cid)` — lista `{ disc, judge, fb, stats }` ze wszystkich konkurencji turnieju (w finale trzy dni).
- Supervisor: zakładka **„Feedback zawodników”** (`FeedbackTab`): liczniki (zatwierdzone, szkice, karty bez feedbacku, zawodnicy z plikiem),
  tabela zawodnik × sędzia (ikona ✓ zatwierdzony, ołówek — szkic, „—” brak, „·” nie oceniał; kliknięcie otwiera opinię do odczytu),
  przycisk **PDF** przy zawodniku i **„Pobierz wszystkie — ZIP”**. Macierz „Karty sędziów” rozróżnia szkic i zatwierdzony feedback.
- PDF zawodnika (`ocena-seansu-<zawodnik>-<turniej>.pdf`): strona tytułowa (turniej, konkurencja/termin, liczba opinii, lista sędziów —
  w finale z konkurencją i godziną startu), potem każda opinia od nowej strony: konkurencja, start, ocena tego sędziego z tabelą kategorii,
  sekcje feedbacku, podpis sędziego z datą zatwierdzenia. Szkice i opinie puste są pomijane.
- Dane demo (`seed.js`, od `SEED_VERSION = 3`; 4 — karty z `z4` jako karą): przykładowy feedback (co piąta opinia to szkic) w hot26, rlx26, fin25 (6 pierwszych w każdej
  konkurencji) i bny26 (3 pierwszych); osobny generator losowy `rng(5150)`, żeby nie zmieniać pozostałych danych demo.

## Kolejność wierszy (wyniki i głosy publiczności)

- „Kolejność startowa” (domyślnie): `orderedContestants(t, disc)` — po dacie i godzinie startu, potem po `t.order`;
  kolumna „Nr” = pozycja na tej liście. W klasyfikacji łącznej finału — kolejność z pierwszego dnia (`FINAL_ORDER[0]` = Relax).
- „Ranking”: `disciplineResults` / `finalResults` (miejsca ex aequo, DSQ na końcu); głosy publiczności — `audienceRanking`.
- Eksporty wyników (CSV, PDF) są zawsze w kolejności rankingu.

## Model danych (obiekt turnieju w aplikacji)

```js
{
  id, name, type: 'relax' | 'hot' | 'banya' | 'final',
  status: 'draft' | 'live' | 'closed',      // szkic: sędziowie nie wejdą; zakończony: karty tylko do odczytu
  dateFrom, dateTo, place,
  panelSize: 4,            // ilu sędziów liczy się na ceremonię (przy 5 supervisor odznacza „Liczy się”)
  decimalMode: 'both' | 'comma',
  audienceSize: 12,        // liczba głosujących z publiczności
  contestants: [{ id, first, last, photo /* dataURL | null */, start: { [disc]: { date, time } },
    absent /* true = nie dotarł (cały turniej), opcjonalne */, panel /* { [disc]: [idSędziego, …] } — obsada seansu, opcjonalne */ }],
  judges: [{ id, first, last, code }],     // w bazie kod jest w osobnej tabeli tts_judge_codes
  order: { [disc]: [idZawodnika, …] },     // kolejność / numery startowe
  cards: { [disc]: { duration, categories: [{ id, name, items: [{ id, label, kind: 'plus' | 'minus' | 'bin', max, hint? }] }] } },
  scores: { [disc]: { [cid]: { [jid]: {
    v: { [itemId]: dziesiąte },  n: { [catId]: 'Dodatkowe uwagi' },  ni: { [itemId]: 'uwaga do pozycji' },
    fb: { sections: [{ id, title, text }], updatedAt, source, approved, approvedAt },  u: znacznikCzasu } } } },
  history: [{ ts, j, c, d, i, f, t }],     // kto, komu, konkurencja, pozycja, z → na
  excluded: { 'disc|cid|jid': true },      // karty wyłączone z liczenia
  dq: { 'disc|cid': 'powód' },             // dyskwalifikacje
  audience: { [disc]: { [cid]: [dziesiąte | null, …] } },
}
```

`disc` to konkurencja: w eliminacjach równa `type`, w finale `relax`, `hot`, `banya` (kolejność `FINAL_ORDER`).

## Zasady punktacji (`model.js`)

- Wpis sędziego: liczba ≥ 0 z dokładnością 0,1 (przecinek lub kropka; w trybie `comma` tylko przecinek); zero przed
  separatorem można pominąć — „,8” = 0,8. Zamiast wpisu — suwak (te same wartości).
  Punkty karne (`minus`) wpisuje się BEZ minusa — system je odejmuje; minus na początku = błąd od razu.
  `bin` = tylko 0 albo max. Nieprawidłowy wpis wraca do poprzedniej wartości z komunikatem.
- Karta sędziego: suma `plus` + `bin` − suma `minus`.
- Wynik zawodnika w konkurencji: suma kart sędziów, którzy zaczęli oceniać i nie są wyłączeni.
  Gdy liczonych sędziów jest więcej niż `panelSize`, wyniki pokazują ostrzeżenie — supervisor decyduje, kogo nie liczyć.
- Ranking: miejsca ex aequo (1, 2, 2, 4); zdyskwalifikowani na końcu bez miejsca.
- Finał: suma trzech konkurencji. Zaproszenie 6. miejsca do finału — poza aplikacją.
- **Głosy publiczności (regulamin):** odrzuca się jedną najwyższą i jedną najniższą ocenę, z pozostałych
  liczy średnią arytmetyczną (zaokrągloną do 0,01) i mnoży przez 10. Przy komplecie głosów wynik = suma
  pozostałych; przy niepełnym komplecie braki NIE obniżają wyniku. Minimum 3 głosy. Ranking po wyniku,
  remisy ex aequo. Nie liczy się do wyniku turnieju — wyłania Nagrodę Publiczności.

## Tryb demo a produkcja

- **Demo** (`mode: 'demo'`): wszystko w localStorage przeglądarki, karty tej samej przeglądarki synchronizują
  się zdarzeniem `storage`. Idealne do testów zmian interfejsu i punktacji.
- **Produkcja** (`mode: 'live'`): stan w pamięci w tym samym kształcie co demo, a `remote.js`:
  - loguje urządzenie anonimowo (Supabase Auth, sesja w sessionStorage — osobno dla każdej karty),
    rolę nadaje RPC `tts_login_judge` / `tts_login_supervisor`;
  - zmiany supervisora zapisuje po 0,6 s (porównując odcisk turnieju); oceny sędziów trafiają do kolejki
    `tts-live-outbox` w localStorage i są wysyłane od razu, a przy braku sieci co 5 s aż do skutku;
  - odbiera zmiany innych na żywo (Realtime `postgres_changes`) i co 60 s odświeża całość, sprawdzając
    przy tym, czy sesja wciąż istnieje (inaczej zdarzenie `tts-session-lost` → wylogowanie z komunikatem);
  - trzyma kopię stanu w sessionStorage (`tts-live-cache`), więc po przeładowaniu bez internetu można dalej oceniać;
  - błąd `P0001` (reguła biznesowa, np. turniej zakończony) usuwa wpis z kolejki, `42501` (brak uprawnień) wymusza odświeżenie.
- Supervisor z kodem nadanym przez administratora (lub przekazanym przez poprzednika) nie widzi danych,
  dopóki nie ustawi własnego kodu (`session.codeSetBy !== 'supervisor'` → ekran wymuszonej zmiany).

## Karta oceny: suwak, oceny innych zawodników, poprawki w porównaniu (produkcja od 2026-10-18)

Funkcje z bety zaakceptowane przez organizatora i wdrożone w trakcie finału (kształt danych bez zmian — wszystkie zapisują
to samo `v[itemId]` co pole, przez `setScore` + `logChange`).

- `ScoreSlider` (`judge.js`) — suwak 0–maks. (dziesiąte części) pod nazwą pozycji `plus` / `minus`; nie dla `bin` i nie na
  karcie zablokowanej / tylko do odczytu (tam zostaje tekst zakresu). Mysz: wartość od razu w miejscu kliknięcia i przy
  przeciąganiu. Dotyk: `touch-action: pan-y` — ruch w pionie przewija stronę, wartość zmienia ruch w bok (> 6 px) albo
  stuknięcie; `pointercancel` przywraca ocenę sprzed gestu. Klawiatura: strzałki ±0,1, PageUp/PageDown ±1, Home/End.
  Zapis na żywo (jak wpisywanie w pole), w historii jeden wpis po puszczeniu (klawiatura: po 0,8 s przerwy); wartość „z”
  czytana świeżo ze store (`getT`), bo pole obok mogło przed chwilą zapisać wpis. Kolejka `tts-live-outbox` łączy zapisy
  tej samej karty (klucz turniej|konkurencja|zawodnik|sędzia, wysyłka po 350 ms), więc przeciąganie nie zalewa bazy.
- `ScoreInput` — zmiana oceny z zewnątrz (suwak, inne urządzenie) czyści komunikat o błędnym wpisie w polu.
- `PeerButton` / `PeerPopover` / `peerRows` — przycisk (ikona `ranking`) po prawej od pola punktów; okienko z ocenami
  **tego samego sędziego** w tej pozycji u zawodników, którzy ją mają, plus bieżący zawodnik (zaznaczony, wartość na żywo);
  kolejność startowa albo od najwyższej, pasek względem maksimum, dymek z uwagą do pozycji, liczba ocenionych i średnia.
  Położenie: po prawej od przycisku; gdy brak miejsca (prawa kolumna karty, telefon) — pod wierszem albo nad nim,
  liczone względem `visualViewport`. Zamykanie: X, Esc (tylko okienko — nie okno karty u supervisora), klik poza
  okienkiem i poza wierszem tej pozycji (suwak i pole tej pozycji działają przy otwartym okienku). U supervisora
  (karta tylko do odczytu) teksty „Oceny sędziego: …” i „ta karta”. Przycisk nieaktywny, dopóki żaden inny zawodnik
  nie ma oceny w tej pozycji.
- `CompareCell` — **poprawianie ocen w porównaniu zawodników**: u sędziego (`CompareView` / `Comparison` z `editable`,
  przekazywanym tylko z `JudgeApp` przy statusie „W trakcie”; nie w „Suma 3 dni”, nie u supervisora, nie w trybie sumy
  kart) każda ocena pozycji jest przyciskiem; kliknięcie otwiera pole (fokus w `useLayoutEffect`, żeby szybko wpisana
  cyfra nie trafiła obok), walidacja `parseScore`. Enter zapisuje (błąd — komunikat pod polem, pole zostaje), Esc anuluje,
  wyjście z pola zapisuje poprawną wartość, a błędną odrzuca z komunikatem (toast). Karta zawodnika, sumy, wynik
  i wyróżnienia w tabeli zmieniają się od razu. Nad tabelą podpowiedź z ołówkiem.
- `parseScore` (`model.js`) — wpis bez zera przed separatorem: „,8” / „.8” = 0,8 (jak w Excelu; po wyjściu z pola widać
  „0,8”) — w karcie, porównaniu i głosach publiczności. Bez zmian: „,85” (za dokładnie), sam „,” (nie liczba), kropka
  w trybie „tylko przecinek”, `bin` tylko 0 / maks. Wskazówka nad kartą: „,8 = 0,8”, suwak i przycisk ocen.
- `templates.js` — „Użycie więcej niż 3 zapachów (/ kompozycji)” (`z4`, karty Relax, HOT i Banya) to **kara**
  (`minus`, maks. 1) zamiast `bin` — decyzja organizatora 2026-10-18. Szablon zmienia tylko NOWE turnieje i dane demo;
  turnieje założone wcześniej przestawia supervisor w edytorze karty — [awarie.md](awarie.md). Dane demo: `SEED_VERSION = 4`.
- `store.js` — klucz danych demo z `CONFIG.demoKey` (domyślnie `tts-demo-v1`; `demo-beta` ma `tts-demo-beta-v1`).
- `app.css` — nowy układ wiersza `.item` (nazwa i pod nią suwak w kolumnie 2; uwaga, pole i przycisk ocen po prawej na
  wysokość obu wierszy; `bin` — przyciski Nie/Tak w drugim wierszu; telefon ≤ 820 px: nazwa na całą szerokość, pod nią
  suwak, pole 76 px i przycisk), suwak `.sl*`, okienko `.peer-pop` / `.pp-*`, komórki porównania `.cv-btn` / `.cv-edit` /
  `.cv-err`, większe cele dotyku (`pointer: coarse`), poprawka szerokości strony na telefonie (`.split` `minmax(0, 1fr)`,
  zawijane przyciski `.sc-foot` — wcześniej strona była o ~44 px szersza od ekranu).

## Demo nowych funkcji (`demo-beta/`)

Pokazuje nowe funkcje do akceptacji, gdy trwa turniej, bez zmiany żadnego pliku, który ładuje produkcja albo `/demo/`.
Adres: https://aufgussworld.github.io/aufguss-world/turniej-trzech-saun/demo-beta/ — **od 2026-10-18 bez podmienionych
modułów** (poprzednie funkcje są już w produkcji), więc dziś działa jak demo z własnymi danymi.

- `demo-beta/index.html` — jak `demo/index.html`, plus `css/beta.css` po `../css/app.css` i własne dane przykładowe:
  `TTS_CONFIG = { mode: 'demo', demoKey: 'tts-demo-beta-v1' }` (`/demo/` nie jest dotykane; beta zasiewa dane z kart
  wzorcowych, które sama widzi).
- **Podmiana modułu:** skopiuj `js/<plik>.js` do `demo-beta/js/` i dodaj w `<head>` (przed skryptami) mapę importów — dla
  każdego podmienionego pliku DWA wpisy, na końcu prefiks:
  ```html
  <script type="importmap">
    { "imports": { "../js/judge.js": "./js/judge.js", "./js/judge.js": "./js/judge.js", "./js/": "../js/" } }
  </script>
  ```
  Pierwszy wpis kieruje moduły z `js/` do kopii; drugi (`./js/<plik>` na siebie) jest konieczny, bo inaczej import
  z wnętrza bety (np. kopia `judge.js` → `./model.js`, gdy `model.js` też jest podmieniony) trafiłby przez prefiks do
  starej wersji — powstałyby dwie kopie modułu (dokładny wpis wygrywa z prefiksem; mapa nie działa rekurencyjnie).
  Prefiks `./js/` → `../js/` odsyła resztę importów kopii do wspólnego kodu. Importy w kopii zostają `./x.js`, więc po
  akceptacji plik przechodzi do `js/` bez poprawek. Sprawdzenie: w zakładce Sieć każdy podmieniony plik ładuje się raz
  i tylko z `demo-beta/js/`. Zapisz w tym pliku commit, z którego zrobiono kopię (baza bety).
- Nowe style: osobne sekcje w `demo-beta/css/beta.css`; sekcji „tylko demo-beta” (dopisek „· nowe funkcje”) nie przenosić.
- `check.js` sprawdza składnię `demo-beta/js/*.js` i importy: kopia względem eksportów `js/` oraz moduły `js/` względem
  eksportów kopii (np. `supervisor.js` importuje `ScoreCard` z `judge.js`).
- Mapy importów: Chrome/Edge 89+, Safari 16.4+, Firefox 108+ — dotyczy tylko bety.

### Wdrożenie po akceptacji (tak zrobiono 2026-10-18)

1. `git pull`; sprawdź, czy podmienione pliki zmieniły się w `js/` od bazy bety (`git log --oneline <baza>.. -- turniej-trzech-saun/js/<plik>`);
   jeśli tak — połącz zmiany (`git diff --no-index turniej-trzech-saun/js/<plik> turniej-trzech-saun/demo-beta/js/<plik>`).
2. Skopiuj pliki z `demo-beta/js/` do `js/`; sekcje stylów z `beta.css` przenieś do `css/app.css` (zastępując stare reguły,
   nie dublując). Zmiana kart wzorcowych → podbij `SEED_VERSION` w `seed.js` (dane `/demo/` w przeglądarkach).
3. Wyczyść betę: usuń kopie z `demo-beta/js/`, mapę importów i przeniesione sekcje `beta.css`.
4. Instrukcja dla sędziów — tekst i zrzuty ([instrukcja-sedziow.md](instrukcja-sedziow.md)); ten plik i dziennik zmian.
5. `check.js`, test w `/demo/` (to ten sam kod co produkcja), commit, push, sprawdzenie strony produkcyjnej (ekran
   logowania — samo otwarcie nie loguje do bazy), potem **Ctrl+F5 u wszystkich**. Wystawione oceny są bezpieczne, jeśli
   kształt danych się nie zmienia (kolejka offline ze starego formatu działa dalej). Zmiana kart wzorcowych NIE zmienia
   turniejów już założonych.

## Kopie zapasowe i eksporty

- W bazie: `pg_cron` co godzinę o :30 (tylko gdy coś się zmieniło), automatyczne trzymane 168 sztuk (7 dni),
  ręczne i „sprzed przywrócenia” — bezterminowo. Strona „Kopie zapasowe i kod dostępu” (`#/s/system`):
  lista kopii z kolumną „Zmiana” (ile kart przybyło/ubyło od poprzedniej kopii — spadek = sygnał problemu),
  przyciski Podgląd / Excel / JSON / Przywróć….
- **Podgląd** (`BackupPreview`): wczytuje kopię (`tts_get_backup`, pamięć podręczna w oknie), pokazuje wybrany
  turniej i konkurencję: wynik w kopii, wynik teraz, różnicę; liczby kart, zmian w historii i głosów (kopia vs teraz);
  strzałki „Wcześniejsza / Późniejsza” przechodzą po kopiach. Ten sam podgląd otwiera się po wybraniu pliku JSON.
- **Przywracanie** (`RestoreDialog`): wymaga wpisania kodu supervisora — w produkcji sprawdza go baza funkcją
  `tts_login_supervisor` (`remote.verifySupervisorCode`; dla tego urządzenia tylko odświeża sesję), w demo PIN `2026`.
  Potem `tts_restore_backup(id)` albo `tts_restore_snapshot(json)`: kopia „sprzed przywrócenia”, zastąpienie
  WSZYSTKICH turniejów. Usunięcie i odtworzenie kodów sędziów wylogowuje sędziów (wyzwalacz `tts_codes_kick`) —
  logują się ponownie tymi samymi kodami, a ich niewysłane oceny z kolejki dochodzą po zalogowaniu.
- Na komputerze supervisora: o :30 automatycznie pobierają się pliki Excel + JSON (przełącznik na tej samej
  stronie, zapamiętywany w przeglądarce), gdy jakiś turniej ma status „W trakcie”.
- Sędzia: po seansie może pobrać swoją kartę jako PDF lub Excel (zabezpieczenie na wypadek awarii).
- Supervisor: wyniki CSV/PDF, ranking publiczności CSV/PDF, pełny Excel turnieju w „Ustawieniach”.

## Obsada seansów i nieobecni zawodnicy (od 2026-12-11)

- Supervisor: zakładka **„Obsada i obecność”** (`#/s/t/<id>/obsada`, `PanelTab` w `supervisor.js`) — tabela zawodnicy
  (kolejność startowa) × sędziowie, w finale przełącznik konkurencji. Zaznaczenie = sędzia ocenia seans tego zawodnika
  (`contestant.panel[disc]`, kolejność jak `t.judges`; pusta lista usuwa klucz). Licznik „n / panelSize” (żółty, gdy inny
  niż „Sędziów oceniających jedną ceremonię”), ✕ czyści obsadę seansu. Kolumna **„Nie dotarł(a)”** — `contestant.absent = true`
  (cały turniej naraz — decyzja organizatora); gdy zawodnik ma już karty, pytanie z potwierdzeniem (anulowanie cofa zaznaczenie).
- Dane siedzą w danych turnieju (`tts_tournaments.data` → `contestants`), więc **widzą je sędziowie** i nie trzeba zmian w bazie;
  stare wersje aplikacji te pola ignorują.
- Sędzia (`judge.js`): obwódka awatara (`Avatar` z `ring: 'in' | 'out'` w `ui.js`) — **zielona** = oceniasz, **czerwona** = nie
  oceniasz; bez obsady — brak obwódki. Na liście zawodników legenda, na karcie znaczek „Oceniasz ten seans” / „Nie oceniasz…”.
  Obsada to **tylko informacja**: nie blokuje karty i nie zmienia liczenia wyników (decyzja organizatora; nadmiarowe karty
  supervisor wyklucza jak dotąd w „Wynikach”).
- Nieobecny: na liście sędziego wyszarzony (`muted`, `grayscale`), przycisk nieaktywny, podpis „nie dotarł(a)”; nie liczy się
  do „X z Y kart kompletnych”; pomijany przy wyborze pierwszej karty i przez „Następny / Poprzedni zawodnik”; karta otwarta
  linkiem jest zablokowana z komunikatem; w porównaniu nie da się go zaznaczyć. Supervisor: w wynikach wyszarzony, podpis
  „nie dotarł(a) na turniej”, bez miejsca, na samym końcu (`assignRanks`: nieobecni po zdyskwalifikowanych); KPI „karty”
  go nie oczekują. Baza nie blokuje zapisu ocen nieobecnego (blokada jest w aplikacji).
- `model.js` eksportuje `isAbsent`, `panelOf`, `panelRing`, ale `judge.js` i `supervisor.js` mają **lokalne kopie** — przy
  wdrożeniu w trakcie turnieju nowy moduł nie może importować nazw, których stary (z pamięci przeglądarki) nie ma
  (biały ekran do Ctrl+F5). Sprawdzenie przed wdrożeniem: czy nowe importy istnieją w `git show origin/main:…`.

## Usuwanie zawodnika z ocenami (od 2026-12-13)

Po awarii w finale (zawodnik z ocenami usunięty jednym „OK”) w `ContestantsEditor` (`js/editors.js`) kosz przy zawodniku,
który ma jakąkolwiek kartę (`hasScores`), otwiera `DeleteScoredDialog`: liczba kart wg konkurencji, ostrzeżenie, podpowiedź
„Nie dotarł(a)” w „Obsada i obecność” i „popraw imię w tabeli zamiast usuwać”; przycisk „Usuń zawodnika i jego oceny” jest
aktywny dopiero po wpisaniu imienia i nazwiska (bez względu na wielkość liter i spacje). W trybie live przed usunięciem
`remote.makeBackup()` (import dynamiczny `./remote.js` — ten sam moduł co w `app.js`); gdy kopia się nie zapisze, zawodnik
NIE jest usuwany. Zmniejszanie licznikiem (kreator) zatrzymuje się na zawodniku z ocenami. Zawodnik bez ocen — jak dotąd `confirm`.
Przywrócenie usuniętego zawodnika bez utraty nowszych ocen: [../supabase/przywroc-zawodnika.sql](../supabase/przywroc-zawodnika.sql).

## Przewodniczący sędziów (od 2026-12-11)

- Supervisor: „Sędziowie i kody” → kolumna **„Przewodniczący”** (`JudgesEditor` w `editors.js`, najwyżej jeden; `judge.head = true`
  w danych turnieju).
- Przewodniczący (rola w bazie nadal `judge`): w pasku zakładka **„Sędziowie”** (`#/j/sedziowie/<disc>`, `app.js` → `JudgeApp` →
  `HeadView` w `judge.js`), podpis „przewodniczący sędziów”. Widok: lista **„Do sprawdzenia”** (wszystkie noty odstające
  w konkurencji; kliknięcie wybiera zawodnika), wybór zawodnika (czerwony licznik not do sprawdzenia), tabela pozycji ×
  wszyscy sędziowie + mediana, sumy kategorii i wynik każdego sędziego. Nieobecni pominięci. Tylko podgląd — nic nie edytuje.
- **Nota odstająca** (`oddNotes`): różni się od mediany not POZOSTAŁYCH sędziów w tej pozycji o ≥ max(40% maksimum pozycji,
  1 pkt); liczona, gdy pozycję oceniło ≥ 3 sędziów (zaakceptowane przez organizatora). Komórka czerwona z „!” i podpowiedzią
  z medianą. Liczone w przeglądarce przewodniczącego; nic nie zapisuje.
- Dane: sędziowie pobierają karty bez własnego filtra (`fetchAll` w `remote.js`), więc po regule `tts_e_head_read` przewodniczący
  dostaje karty wszystkich przy logowaniu i przy odświeżaniu co 60 s (bez kanału czasu rzeczywistego dla kart — świadomie,
  żeby nie ruszać synchronizacji wszystkich sędziów w trakcie finału). Gdy w danych nie ma cudzych kart — ostrzeżenie w widoku.
- Pozostałe widoki przewodniczącego (karta, porównanie, „Mój ranking”, okienko ocen innych zawodników) dalej pokazują tylko
  jego własne oceny — wszystkie liczą z `jid` zalogowanego sędziego.

## Konwencje kodu

- Komentarze i teksty po polsku; nazwy zmiennych po angielsku; wcięcia 2 spacje; pojedyncze cudzysłowy.
- Nowa ikona: dopisz ścieżkę SVG do słownika `P` w `ui.js`, używaj `<${Icon} name="…" />`.
- Kolory tylko przez zmienne CSS; klasy konkurencji `d-hot`, `d-relax`, `d-banya`.
- Nowy eksport między modułami → zawsze `check.js` przed wdrożeniem (brak eksportu = biały ekran).
