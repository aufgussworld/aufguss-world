/* aufguss.world: zgłoszenia obiektów z kreatora „Dodaj swój obiekt” (window.AWSub).
   Jeden magazyn dla kreatora (add-venue.html), akceptacji (admin-venues.html), podglądu szkicu (object.html?draft=…), konta i mapy.
   Kontrakt: importer/CONTRACT.md, rozdz. 3 i 5. Zasady: design-refresh-2026/11-kreator-dodaj-obiekt.md, rozdz. 5–8a.
   Style: assets/aw-submissions.css. Testy: importer/test/submissions.test.js.

   ── JAK DOŁĄCZYĆ ──
   Po plikach ../data/*.js, PRZED aw.js (moduł nie potrzebuje aw.js). Kolejność ma znaczenie tylko dla registerApproved():
   wołaj je przed aw.js, aw-dayplan.js i skryptem strony, bo one czytają AUFGUSS_* przy starcie.
     potrzebne:   objects-data.js, features-data.js
     przejęcia:   + venue-content-data.js, venue-features-data.js, dayplan-venues-data.js (bez nich porównanie „jest / propozycja” jest niepełne)
     próbki:      + import-samples-data.js
   Teksty w zgłoszeniu to surowe dane z cudzych stron: przed wstawieniem do HTML zawsze przepuść je przez AW.esc.

   ── ZGŁOSZENIE ──  (kształt z kontraktu; pola dodatkowe oznaczone +)
   { id:'sub_…', +ownerKey ('' = szkic gościa), type:'new'|'claim', venueId:null|number, status, owner:{name,email,role}, createdAt, updatedAt, expiresAt|null, +submittedAt,
     step:1..5, input:{website,facebook,instagram,name,city,offline}, connections:{facebook:null|{page,import,publish}, google:null|{profile}},
     import: ImportResult|null, card:{…}, fields:{klucz:{source,url,quote,confidence,+was}}, reviewed:{<sekcja>:true},
     pinMovedM, +geoStart:{lat,lng,source}|null (punkt startowy pinezki), pinFarOk (właściciel potwierdził pinezkę dalej niż 2 km od adresu), photoRights, photoConsent,
     verification:{method,status:'none'|'sent'|'confirmed'|'manual',detail}, +manual:{phone, where, photo:{src,w,h}|null} (dane do ręcznego sprawdzenia: widzi je tylko administrator), history:[{at,who,what,note}], decision:{by,at,result,note}|null,
     fixFields:[klucze do poprawy, także 'verification'], +fixStart (odcisk pól z chwili decyzji, do fixState), +resend:{at, any, note, fields:[{key,changed}]}|null (co zmieniono przed ponownym wysłaniem), escalation:{at,by,reason}|null, +undo (stan sprzed decyzji, tylko do undoDecide), +removedStrengths, +photoOrder:null|'manual',
     +importState:{mode:'server'|'sample', status:'running'|'done'|'partial'|'failed'|'no_sample'|'skipped', step, label, sources, msg}|null,
     +duplicateAnswers:{<objId>:'other'}, +demo:{key,title,note,pretendMissing}|null, +before (karta sprzed przejęcia, zapisana przy akceptacji) }
   Zdjęcia: card.photos to WSZYSCY kandydaci. Na kartę idą te z use:true, pierwsze z nich jest zdjęciem głównym. key = stały identyfikator zdjęcia
   w zgłoszeniu. Zdjęcie wgrane przez właściciela ma own:true, src = dataURL i nie ma srcS (używaj p.srcS || p.src).
   strength: id atutu, który zdjęcie pokazuje, albo null. Na karcie mieści się LIMITS.cardPhotos (8) zdjęć.
   Atuty: card.strengths [{id:'s1', title, why, lookFor}], od 0 do 8, kolejność = ważność. Pochodzenie atutu: fields['strengths.<id>'], całej listy: fields.strengths
   (source 'owner', gdy właściciel coś w niej zmienił). id się nie zmienia przy układaniu, a numer usuniętego atutu nie wraca. Zdjęcia na karcie układają się same
   w kolejności atutów, więc główne jest zdjęcie pierwszego atutu, który je ma. Gdy właściciel przestawi zdjęcia sam, zostaje jego kolejność (photoOrder 'manual').
   Zgłoszenia sprzed atutów otwierają się z pustą listą. Na kartę publiczną idą jako content.strengths [{title, text, photo}] (patrz toContent): text = why, photo = numer zdjęcia na tej karcie.
   Liczba saun: card.facts.saunas to jeden tekst, który zaczyna się od liczby („5 saun, jedna na brzegu jeziora”), tak jak na wszystkich kartach portalu. Ekran pokazuje liczbę i opis
   osobno: saunas.split(tekst) → {n:5, d:'jedna na brzegu jeziora'}, saunas.join(5, 'jedna na brzegu jeziora') → tekst. Tekst bez liczby daje n:null.
   Stany: draft → importing → draft → verifying → pending → approved | changes | rejected; expired po 60 dniach bez zmian (dotyczy szkiców).

   ── CZYJE ZGŁOSZENIE ──
   Zgłoszenie widzi i zmienia tylko konto, które je założyło (z AufgussAuth, a przed wczytaniem auth.js z zapisanej sesji). Administrator widzi wszystkie, ale ich nie poprawia.
   Szkic gościa przejmuje pierwsze konto, które się zaloguje. Przykłady z demo.seedQueue widzi każdy. Cudze zgłoszenie = dla wszystkich funkcji nie istnieje.
   isMine(sub)            czy to zgłoszenie tego konta (przykłady się nie liczą): do list „Twoje zgłoszenia” i „Zaczęte szkice”
   access(id)             'own' (można zmieniać) | 'view' (tylko administrator, podgląd i decyzja) | 'locked' (należy do innego konta) | null (nie ma takiego)
   Zapis w przeglądarce sprawdzamy w całości przy odczycie i zapisie (fixSub): typy, długości, adresy tylko http(s), zdjęcia, flaga, źródła importu z listy.

   ── ODCZYT I ZAPIS ──  (wszystko, co zwracamy, to kopie: zmiana obiektu niczego nie zapisuje)
   list(filter?)          tablica, najnowsze pierwsze. filter: {status, type, country, venueId, email, id} (wartość albo tablica) albo funkcja(sub)
   get(id)                zgłoszenie albo null
   create(data)           nowy szkic; data: {type, venueId, owner, input, demo}. Przy type:'claim' karta wypełnia się obecnymi danymi obiektu (source 'portal')
   save(id, patch)        scala patch (obiekty w głąb, tablice/plan/geo w całości) i zapisuje. Nie zmienia pochodzenia pól: do pól karty używaj setField.
                          Błąd (throw, err.code): 'bad_transition' (stan zmieniają funkcje niżej), 'locked' (zgłoszenie czeka na decyzję albo jest przyjęte),
                          'use_verification' (potwierdzenie tylko przez startVerification/confirmCode), 'photos_full', 'photos_limit'.
                          Właściciel potwierdza daleką pinezkę: save(id, {pinFarOk:true}); potwierdzenie znika, gdy pinezka wróci w zasięg 2 km albo zmieni się adres
   remove(id)             usuwa; true/false
   reopen(id)             'expired' | 'rejected' | 'pending' (wycofanie) → 'draft'. Zwraca zgłoszenie albo null
   log(id, {who,what,note})   dopisuje zdarzenie do historii (who: 'owner'|'admin'|'system')
   onChange(cb)           cb({type,id,sub}); type: create|save|import|status|remove|reset|storage|error. Działa też między kartami przeglądarki. Zwraca funkcję wypisania
   storageError()         null albo {code:'full'|'unavailable'|'broken', msg}: gotowy komunikat dla właściciela. Po błędzie zapisu dane żyją do zamknięcia karty
   canEdit(sub)           czy właściciel może teraz zmieniać zgłoszenie (draft, importing, verifying, changes)

   ── IMPORT ──
   startImport(id, {sample}?)  Promise<zgłoszenie>. Nieudany import też kończy się zgłoszeniem (patrz importState.status i importState.msg); odrzuca tylko, gdy
                          zgłoszenia nie można już zmieniać (err.code 'bad_transition'). Najpierw program na tym
                          komputerze (127.0.0.1:8130, tylko gdy portal działa na localhost), inaczej próbka dobrana po adresie; sample: '<demo.key>' wymusza próbkę.
                          Postęp: onChange → sub.importState. Bez pasującej próbki: importState.status 'no_sample', a karta dostaje to, co wpisał właściciel
   applyImport(id, result)     wpisuje wynik do karty. Nie rusza pól poprawionych przez właściciela (source 'owner'). Zmienione sekcje tracą „sprawdzone”.
                          Atuty: listy ruszonej przez właściciela nie zastępuje, tylko dokłada to, czego na niej nie było (usunięte nie wracają)
   locations(sub)         [{url,title}]: lokalizacje do wyboru, gdy podano adres całej sieci (ostrzeżenie importu 'chain_pick_location'). [] = nie ma czego wybierać
   useLocation(id, url)   Promise<zgłoszenie>: właściciel wskazał swoją lokalizację (z listy albo adres w tej samej domenie). Czyści to, co przeczytaliśmy ze wspólnej strony
                          (dane właściciela, jego zdjęcia i dane z portalu zostają) i dane przykładu (demo), wpisuje nazwę i miejscowość z listy, ustawia adres
                          i czyta go od nowa jak startImport. Błąd: 'bad_value', 'locked', 'busy'
   suggestedGeo(sub, {always}?)  {lat,lng,url,quote,distanceM} pinezka zapisana na stronie zwykłym tekstem, gdy karta nie ma jeszcze pinezki; inaczej null.
                          always:true zwraca ją także przy ustawionej pinezce (distanceM: ile metrów od niej). Przyjęcie: setField(id, 'geo', {lat,lng}, {source:'page', url, quote, confidence:'medium'})
   sourceProblem(code)    {title, text, action, act}: co się stało, dlaczego i co zrobić; każdy kod z rozdz. 5.4, nieznany dostaje tekst ogólny.
                          act: 'manual' (uzupełnij ręcznie), 'retry' (spróbuj jeszcze raz), 'fix_url' (popraw adres). describeSource(src).problem to ten sam obiekt

   ── KARTA ──
   setField(id, key, value, meta?)   klucze jak w kontrakcie: name,address,city,country,geo,phone,email,website,fb,ig,strengths,lead,about,saunas,hours,price,age,extra,plan,photos,f.<cecha>.
                          Ustawia source 'owner'. Ta sama wartość = brak zmiany (pochodzenie zostaje). null/'' w polu, które miało wartość = świadomie puste (import tego nie nadpisze).
                          address: {street,postal} albo sam tekst (ulica). meta {source:'osm'} dla punktu z wyszukiwania adresu: ustawia punkt startowy pinezki.
                          geo od właściciela liczy pinMovedM = odległość od punktu startowego.
                          Błąd (throw): 'bad_value' (err.message to gotowy komunikat pod pole, np. zły adres strony), 'locked', 'photos_full' (pamięć), 'photos_limit' (9. zdjęcie na karcie).
                          Wołaj na 'change', nie przy każdym znaku
   getField(sub, key)     wartość pola; fieldLabel(key, sub?) nazwa po polsku; formatField(key, value) wartość jako tekst (do porównań i list)
                          Klucze 'strengths.<id>' (atut) i 'photo:<id>' (zdjęcie atutu) można czytać i nazywać (getField, fieldLabel, formatField), ale nie ustawiać
   setPhotoCaption(id, key, tekst)   podpis dowolnego zdjęcia (także z importu i z portalu); zdjęć z portalu nie trzeba przez to potwierdzać od nowa
   addPhoto(id, file, {strength, replace}?)  Promise<{ok, photo?, code?, msg?}>: zmniejsza w przeglądarce do ≤1200 px i dopisuje do karty; photosSize() → {used, limit} w bajtach.
                          strength: id atutu, który to zdjęcie pokazuje. replace:true: wchodzi na miejsce obecnego zdjęcia atutu, a tamto czeka poza kartą. ok:true z msg = zapisane, ale bez miejsca na karcie (pokaż msg)
   missing(sub)           klucze ważnych pól bez wartości, w kolejności pokazywania; także 'strengths' (brak atutów) i 'photo:<id>' (atut bez zdjęcia, tylko dwa pierwsze)
   sectionState(sub, id)  {id, name, filled:[klucze], empty:[klucze], toCheck:[klucze z importu], reviewed:bool}
   importNotes(sub)       [{code, field, section, msg}]: uwagi z importu, które są jeszcze aktualne. section: przy której sekcji je pokazać; null = o całej stronie, nad sekcjami.
                          Znikają, gdy właściciel zmieni pole albo odhaczy sekcję. Bez 'chain_pick_location' (to osobne pytanie: locations). Tekst z krótkim linkiem: html.note(msg)
   SECTIONS               [{id, name, fields}]: place, contact, strengths, description, saunas, plan, prices, photos. Odhaczenie: save(id, {reviewed:{plan:true}})

   ── ATUTY ──  (zwracają zgłoszenie po zmianie; throw z gotowym err.message: 'bad_value' pusty albo powtórzony tytuł, 'strengths_full', 'photos_limit', 'locked', 'no_strength', 'no_photo')
   addStrength(id, {title, why})        dopisuje na końcu listy (nowy atut = ostatni w card.strengths)
   setStrength(id, sid, {title?, why?, lookFor?})   poprawia; zmiana tytułu albo opisu daje source 'owner', a pierwotny tytuł zostaje w fields['strengths.<id>'].was
   moveStrength(id, sid, -1|1)          -1 wyżej (ważniejszy), 1 niżej; na brzegu listy nic nie robi
   removeStrength(id, sid)              usuwa z listy; zdjęcia zostają na karcie bez przypisania. restoreStrength(id, sid) cofa: wraca atut, miejsce i zdjęcia
   setPhotoStrength(id, photoKey, sid|null)   które zdjęcie pokazuje który atut; zdjęcie odłożone wraca na kartę, jeśli jest miejsce
   strengthPhoto(sub, sid)              zdjęcie atutu widoczne na karcie albo null
   strengthGaps(sub)                    [{id, title, lookFor, photo}] atuty bez zdjęcia na karcie, od najważniejszego; photo: klucz zdjęcia, które jest wgrane, ale odłożone, albo null
   Gotowe klocki (jeden wygląd w kreatorze i akceptacji; style .aws-str… w aw-submissions.css). Klocki tylko rysują: zdarzenia obsługuje ekran i rysuje klocek od nowa.
   html.strengthsEdit(sub, {editing:sid, adding:bool, removed:sid, err:tekst|Error, values:{title,why}, intro:false}?)   lista do poprawiania
                          data-act (z data-sid): str-up, str-down → moveStrength; str-edit → narysuj z editing:sid; str-done → setStrength; str-cancel → narysuj bez formularza;
                          str-del → removeStrength i narysuj z removed:sid; str-undo → restoreStrength; str-new → narysuj z adding:true; str-add → addStrength;
                          str-show (data-key) → setPhotoStrength(id, data-key, data-sid). Pola formularza: [data-str-f="title"], [data-str-f="why"].
                          input[type=file][data-str-photo="<sid>"] na 'change' → addPhoto(id, file, {strength:sid, replace: czy ma data-replace}).
                          Po narysowaniu oddaj fokus: ten sam przycisk znajdziesz po data-act i data-sid (strzałki na brzegu mają aria-disabled, więc nie gubią fokusu)
   html.strengths(sub, {admin}?)        atut obok swojego zdjęcia, bez przycisków; admin:true dodaje cytat ze źródła. '' gdy nie ma atutów
   html.photoStrength(sub, photo)       wybór atutu pod kafelkiem zdjęcia; select[data-photo-strength="<key>"] na 'change' → setPhotoStrength(id, key, value || null)

   ── DUBLE I WERYFIKACJA ──
   duplicates({name, geo, website, fb, city, exceptId, pretendMissing})  [{obj, reason:'website'|'near'|'name', strength:'strong'|'weak', distanceM}] najsilniejsze pierwsze.
                          exceptId, pretendMissing: id obiektu (albo tablica) do pominięcia
   duplicatesOf(sub)      to samo dla zgłoszenia (pomija własny obiekt i sub.demo.pretendMissing)
   answerDuplicate(id, objId, 'other')   „Nie, to inny obiekt”: informacja dla administratora
   verifyOptions(sub)     [{method, available, why, masked?, domain?}] zawsze cztery: domain_email, facebook, contact_code, manual
   startVerification(id, method)   {ok, msg, masked?, demoCode?}. E-mail i kod: „wysyła” kod (symulacja), stan 'verifying'. facebook: potwierdza stronę
                          z connections.facebook.page. manual: przekazuje do administratora; wymaga potem save(id, {manual:{phone, where}}), telefon obowiązkowy
                          (błąd 'manual.phone'), where i addProof(id, file) (zdjęcie szyldu) są podpowiedzią, nie dowodem. Limity: 3 kody na obiekt i 5 na konto na dobę
   confirmCode(id, code)  {ok, msg}. W wersji pokazowej kod to zawsze DEMO_CODE; ekran ma to mówić (DEMO_CODE_NOTE)
   submit(id, {note}?)    {ok, errors:[{field,msg}]}: sprawdza nazwę, kraj, pinezkę, zgody do zdjęć, e-mail i weryfikację; stan 'pending'. validate(sub) tylko sprawdza.
                          Po odesłaniu do poprawy: gdy czegoś ze wskazanych pól nie zmieniono, błąd {field:'fix', keys}; note = wyjaśnienie, dlaczego zostaje bez zmian
   fixState(sub)          null albo {items:[{key,changed}], left:[klucze bez zmian], any (czy cokolwiek zmieniono), ready}: co zostało z poprawek administratora
   decide(id, {result:'approved'|'changes'|'rejected', note, by, fields}?)  {ok, errors}. Uzasadnienie obowiązkowe poza 'approved'. Nowy obiekt dostaje venueId od 90001,
                          zawsze nowy: numer nie wraca do puli ani po cofnięciu decyzji (czeka na to samo zgłoszenie), ani po demo.reset()
                          fields (przy 'changes'): klucze do poprawy, także 'verification' (potwierdzenie obiektu) → sub.fixFields; bez fields zostają te zapisane wcześniej przez save. Znikają po ponownym wysłaniu
   undoDecide(id, by)     {ok, errors}: cofa ostatnią decyzję do LIMITS.undoMs (10 minut), także zdejmuje przyjętą kartę z tej strony. Nie działa, gdy zgłaszający zaczął
                          już poprawki (samo otwarcie kreatora nie przeszkadza). Wpis w historii dostaje dopisek „(cofnięte)”. undoLeft(sub): ile milisekund zostało (0 = nie można)
   escalate(id, {by, reason})   {ok, errors}: do rozstrzygnięcia przez administratora głównego (tylko 'pending', powód obowiązkowy). clearEscalation(id, by?) cofa.
                          Przekazanie nie znika przy wycofaniu i ponownym wysłaniu
   flags(sub)             [{code, level:'warn'|'info', msg, short?, note?, …}]: na co administrator ma zwrócić uwagę. short: krótszy tekst na listę.
                          'pin' ma distanceM i confirmed:true, gdy zgłaszający potwierdził pinezkę (pinFarOk). 'main_strength_no_photo' ma strength i note: to podpowiedź, nie powód odmowy
   compare(sub)           (przejęcie) [{key,label,current,proposed,currentText,proposedText,kind:'added'|'changed'|'removed'|'same'}]

   ── KARTA W PORTALU ──
   toObject(sub), toContent(sub), toFeatures(sub), toPlan(sub)|null   rekordy jak w AUFGUSS_OBJECTS / _VENUE_CONTENT / _VENUE_FEATURES / _DAYPLANS_VENUES
   registerApproved({replaceDemo}?)  dopisuje przyjęte zgłoszenia do AUFGUSS_* na tej stronie; zwraca id obiektów. Można wołać wielokrotnie.
                          replaceDemo:true (mapa) chowa obiekt, o którym próbka „udaje”, że go nie ma, żeby nie było dwóch pinezek
   previewDraft(id)       wstawia szkic do AUFGUSS_* tylko na tej stronie; zwraca id obiektu dla karty (nowy: PREVIEW_ID 90000, przejęcie: id obiektu) albo null
   cardFromVenue(objId)   {card, fields} z obecnych danych portalu, razem z atutami, które są na karcie; prowadzący obiekt (i administrator) dostaje atuty z ostatniego przyjętego zgłoszenia

   ── POWIADOMIENIA I PANEL ──
   notices()              decyzje administratora w zgłoszeniach zalogowanego konta, najnowsze pierwsze: [{id, subId, venueId, kind:'changes'|'approved'|'rejected', name, title, text, note, at, href, label}].
                          id nie zmienia się przy poprawianiu szkicu (tylko przy nowej decyzji), więc nadaje się do zapamiętania „przeczytane”. text to gotowe zdanie z nazwą obiektu, note to uzasadnienie
                          administratora ('' = bez uzasadnienia), href prowadzi do poprawek, do panelu albo do zgłoszeń na koncie. Wszystkie pola to zwykły tekst: przed wstawieniem do HTML AW.esc
   panel                  który obiekt otwierają strony właściciela (panel, plan, skaner, integracje); po aw.js:
     panel.own()          numery obiektów z przyjętych zgłoszeń tego konta, najnowszy pierwszy
     panel.account()      obiekt konta: ostatnio przyjęty albo ten, który konto prowadzi (0 = konto nie prowadzi obiektu)
     panel.pick(wanted, fallback)  numer z adresu, a gdy go nie ma, obiekt konta, potem fallback (null = zły numer, jak AW.venueIdFrom)
     panel.mine(id)       czy to obiekt tego konta
     panel.label()        podpis pola wyboru; bez obiektu na koncie z dopiskiem „wybór na potrzeby prezentacji”
     panel.options(objs, id, 'city'|'country')  <option> w grupach „Twój obiekt” i „Inne obiekty (wybór na potrzeby prezentacji)”
     panel.note(id, page, key?) zdanie pod wyborem: czyj panel jest otwarty i jak wrócić do swojego; '' gdy to obiekt konta. page: adres strony, np. 'venue-panel.html'
     panel.follow(id, page, key?)  po zalogowaniu (także spóźnionym) przechodzi do obiektu konta, jeśli adres nie wskazywał innego. key: nazwa numeru w adresie, domyślnie 'id'

   ── ETYKIETY ──
   describeSource(src)    {name, text, tone:'ok'|'busy'|'warn'|'off', problem?} dla pozycji importState.sources / import.sources (stany w toku: 'waiting', 'reading')
   sourceLabel(source, {admin}?)  'ze strony obiektu', 'z Facebooka', 'wpisane przez Ciebie'…   STATUS[status] → {name, desc}   METHODS[method] → nazwa
   html.source(meta, {admin}), html.status(status), html.review(bool), html.note(tekst)   gotowe znaczniki .aws-* (jeden wygląd w kreatorze i akceptacji); ICON.<nazwa> ikony SVG .aws-ico
   distance(a, b) metry   maskEmail('info@x.pl') → 'in***@x.pl'

   ── POKAZ ──
   demo.samples()         [{key,title,note,host,website,facebook,instagram,name,city}] do przycisków „wypróbuj na przykładzie” (full, small, blocked, chain, chain_pick)
   demo.seedQueue()       5 zgłoszeń do ekranu akceptacji (stałe id sub_demo_1…5; ponowne wywołanie przywraca stan początkowy). Wszystkie obiekty są zmyślone, także ten do przejęcia
                          (id 89999; registerApproved dopisuje go do danych strony, dopóki kolejka jest wczytana)
   demo.reset()           czyści WSZYSTKIE zgłoszenia w tej przeglądarce i dane z paneli obiektów, które z nich powstały (cechy, cennik, plan, zespół); licznik numerów zostaje

   ── STAŁE I USTAWIENIA ──
   LIMITS                 {photosBytes, photoPx, cardPhotos, strengths, undoMs, draftDays, nearM, pinM, codesPerVenue, codesPerAccount, codeAttempts…}   FIRST_ID 90001
   config                 {server, healthTimeoutMs, sampleStepMs…}. config.server = '' wyłącza szukanie programu: próbki idą od razu, a konsola na localhost
                          nie pokazuje ERR_CONNECTION_REFUSED (przeglądarka wypisuje je sama, gdy program nie jest uruchomiony) */
(function(W){
  'use strict';
  const KEY = 'aw_submissions_v1', DAY = 864e5;
  const DEMO_CODE = '123456';
  const DEMO_CODE_NOTE = 'Wersja pokazowa: nie wysyłamy prawdziwej wiadomości. Wpisz kod 123456.';
  const LIMITS = { photosBytes: 3*1024*1024, photoPx: 1200, draftDays: 60, rejectedDays: 365, nearM: 150, pinM: 2000, codesPerVenue: 3, codesPerAccount: 5, codeAttempts: 5, strengths: 8, cardPhotos: 8, undoMs: 10*60e3 };
  const FIRST_ID = 90001, PREVIEW_ID = 90000;
  /* Prawdziwe konto: zgłoszenia trzyma baza, a nie ta przeglądarka. Podłącza się tu assets/aw-submissions-live.js: { key, write(zgłoszenia), upload(plik, id), problem() }.
     Bez podłączenia (gość, konto pokazowe, administrator w wersji pokazowej) wszystko działa na pamięci przeglądarki. */
  let far = null;
  const config = { server:'http://127.0.0.1:8130', healthTimeoutMs:1500, pollMs:1500, maxWaitMs:15*60e3, sampleStepMs:650, staleMs:3*60e3 };

  /* ───────── pomocnicze ───────── */
  let clock = () => Date.now();
  const iso = t => new Date(t==null ? clock() : t).toISOString();
  const today = () => { const d = new Date(clock()), p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; };
  const isObj = v => !!v && typeof v==='object' && !Array.isArray(v);
  const clone = v => Array.isArray(v) ? v.map(clone) : isObj(v) ? Object.fromEntries(Object.entries(v).map(([k,x])=>[k, clone(x)])) : v;
  const same = (a, b) => { if(a===b) return true; if(a==null || b==null || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
    const ka = Object.keys(a).filter(k=>a[k]!==undefined), kb = Object.keys(b).filter(k=>b[k]!==undefined); return ka.length===kb.length && ka.every(k=>same(a[k], b[k])); };
  const str = (v, max) => (typeof v==='string' || typeof v==='number') && String(v).trim() ? String(v).trim().slice(0, max||400) : null;
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // pamięć podręczna: te same adresy i nazwy z mapy porównujemy setki razy
  const memo = fn => { const m = new Map(); return k => { const s = String(k==null ? '' : k); if(!m.has(s)){ if(m.size>3000) m.clear(); m.set(s, fn(s)); } return m.get(s); }; };
  const norm = memo(s => String(s||'').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/ø/g,'o').replace(/đ/g,'d').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim());
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const fail = (code, msg) => { const e = new Error(msg); e.code = code; throw e; };
  const rid = p => { let r = ''; try{ const a = new Uint32Array(2); W.crypto.getRandomValues(a); r = a[0].toString(36)+a[1].toString(36); }catch(e){ r = Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2); } return p + r.slice(0, 12); };
  const objects = () => W.AUFGUSS_OBJECTS || [];
  const objById = id => objects().find(o=>String(o.id)===String(id)) || null;
  const wait = ms => ms>0 ? new Promise(r=>setTimeout(r, ms)) : Promise.resolve();

  const okGeo = g => isObj(g) && g.lat!=null && g.lng!=null && g.lat!=='' && g.lng!=='' && isFinite(g.lat) && isFinite(g.lng) && Math.abs(g.lat)<=90 && Math.abs(g.lng)<=180 && !(Number(g.lat)===0 && Number(g.lng)===0);
  function distance(a, b){
    if(!okGeo(a) || !okGeo(b)) return null;
    const r = x => x*Math.PI/180, dy = r(b.lat-a.lat), dx = r(b.lng-a.lng);
    return Math.round(2*6371000*Math.asin(Math.min(1, Math.sqrt(Math.sin(dy/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dx/2)**2))));
  }
  const fmtM = m => m<1000 ? `${m} m` : `${(m/1000).toFixed(1).replace('.', ',')} km`;

  const FLAGS = { Polska:'pl', Niemcy:'de', Holandia:'nl', Belgia:'be', Czechy:'cz', 'Słowacja':'sk', Austria:'at', Szwajcaria:'ch', 'Włochy':'it', Szwecja:'se', Norwegia:'no', Dania:'dk', Finlandia:'fi', 'Węgry':'hu', Rumunia:'ro', Francja:'fr', 'Słowenia':'si', Litwa:'lt', 'Łotwa':'lv', Estonia:'ee', 'Wielka Brytania':'gb', Irlandia:'ie', Hiszpania:'es', Portugalia:'pt', Chorwacja:'hr', Luksemburg:'lu', Ukraina:'ua', Islandia:'is' };
  const flagOf = country => (objects().find(o=>o.country===country && o.flag)||{}).flag || FLAGS[country] || '';

  /* ───────── adresy: strony, domeny, Facebook ───────── */
  // końcówki dwuczłonowe (wycinek listy domen publicznych dla krajów portalu); w Polsce także regionalne, np. waw.pl, tychy.pl
  const PL_REGION = 'augustow babia-gora bedzin beskidy bialowieza bialystok bielawa bieszczady boleslawiec bydgoszcz bytom cieszyn czeladz czest dlugoleka elblag elk gda gdansk gdynia gliwice glogow gniezno gorlice grajewo ilawa jaworzno jelenia-gora jgora kalisz karpacz kartuzy kaszuby katowice kazimierz-dolny kepno ketrzyn klodzko kobierzyce kolobrzeg konin koszalin krakow kutno lapy lebork legnica lezajsk limanowa lodz lomza lowicz lubin lublin lukow malbork malopolska mazowsze mazury mielec mielno mragowo naklo nowaruda nysa olawa olecko olkusz olsztyn opoczno opole ostroda ostroleka ostrowiec ostrowwlkp pila pisz podhale podlasie polkowice pomorskie pomorze poznan prochowice pruszkow przeworsk pulawy radom rawa-maz rybnik rzeszow sanok sejny skoczow slask slupsk sopot sosnowiec stalowa-wola starachowice stargard suwalki swidnica swiebodzin swinoujscie szczecin szczytno tarnobrzeg tgory torun turek tychy ustka walbrzych warmia warszawa waw wegrow wielun wlocl wloclawek wodzislaw wolomin wroc wroclaw zachpomor zagan zakopane zarow zgora zgorzelec'.split(' ');
  const SUFFIX = new Set([...PL_REGION.map(x=>x+'.pl'),
    ...'com net org edu gov info biz mil art nom shop travel turystyka tourism agro auto gmina powiat miasta media priv sklep szkola targi med'.split(' ').map(x=>x+'.pl'),
    ...'co org ac gov ltd plc me net nhs sch'.split(' ').map(x=>x+'.uk'), ...'co or ac gv'.split(' ').map(x=>x+'.at'), ...'co org info gov edu'.split(' ').map(x=>x+'.hu'),
    ...'com org info store'.split(' ').map(x=>x+'.ro'), ...'com org gov edu pri'.split(' ').map(x=>x+'.ee'), ...'com org gov edu net'.split(' ').map(x=>x+'.lv'), 'gov.lt','com.hr','from.hr','gov.it','edu.it','gov.cz','gov.sk','gov.si',
    ...'asso com gouv'.split(' ').map(x=>x+'.fr'), 'com.es','org.es','com.pt','com.gr','com.tr','com.ua','kiev.ua','lviv.ua','kommune.no','co.no','co.dk','co.jp','com.au','co.nz','com.br','co.il','co.za' ]);
  const FREE_MAIL = new Set(('gmail.com googlemail.com outlook.com hotmail.com live.com msn.com yahoo.com ymail.com icloud.com me.com mac.com aol.com proton.me protonmail.com pm.me gmx.com gmx.de gmx.net gmx.at gmx.ch web.de t-online.de freenet.de mail.de posteo.de mailbox.org arcor.de '
    + 'wp.pl o2.pl onet.pl onet.eu op.pl vp.pl interia.pl interia.eu interia.com intmail.pl poczta.fm tlen.pl go2.pl gazeta.pl autograf.pl buziaczek.pl spoko.pl int.pl '
    + 'seznam.cz email.cz post.cz centrum.cz volny.cz atlas.cz quick.cz tiscali.cz azet.sk zoznam.sk centrum.sk post.sk pobox.sk '
    + 'mail.com mail.ru yandex.com yandex.ru zoho.com tutanota.com tuta.io hey.com fastmail.com freemail.hu citromail.hu bluewin.ch hispeed.ch aon.at chello.at ziggo.nl kpnmail.nl hetnet.nl home.nl planet.nl telenet.be skynet.be proximus.be libero.it virgilio.it tiscali.it alice.it tin.it laposte.net orange.fr free.fr sfr.fr wanadoo.fr '
    + 'inbox.lv inbox.lt mail.ee hot.ee online.no telia.com mailinator.com guerrillamail.com 10minutemail.com temp-mail.org yopmail.com').split(/\s+/));
  const FREE_MAIL_ANY = /^(yahoo|hotmail|outlook|live|gmx|yandex)\.[a-z]{2,3}(\.[a-z]{2})?$/;
  // kreatory stron: każdy użytkownik ma własną poddomenę, ale sama domena niczego nie dowodzi
  const BUILDERS = 'wixsite.com wixstudio.io wordpress.com weebly.com webnode.com webnode.page webnode.cz webnode.pl webnode.sk webnode.hu webnode.at webnode.nl squarespace.com jimdosite.com jimdofree.com jimdo.com godaddysites.com webflow.io blogspot.com github.io netlify.app vercel.app pages.dev strikingly.com mystrikingly.com carrd.co site123.me ueniweb.com webwave.dev webador.com webador.pl webador.de webador.nl business.site estranky.cz estranky.sk websupport.sk cba.pl prv.pl weebly.site myshopify.com glide.page canva.site framer.website framer.app'.split(' ');
  // strony-wizytówki i katalogi: adres należy do serwisu, nie do obiektu
  const PLATFORMS = 'facebook.com fb.com fb.me m.me instagram.com linktr.ee linktree.com booking.com airbnb.com airbnb.pl tripadvisor.com tripadvisor.pl google.com goo.gl g.page youtube.com youtu.be tiktok.com x.com twitter.com whatsapp.com wa.me t.me bio.link beacons.ai taplink.cc noclegi.pl nocowanie.pl e-turysta.pl hotels.com expedia.com trivago.pl trivago.com groupon.pl groupon.com slevomat.cz yelp.com olx.pl allegro.pl'.split(' ');
  // sieci znane z nazwy; pozostałe rozpoznajemy po liczbie obiektów w bazie z tą samą domeną
  const CHAINS = new Set('saunia.cz infinit.cz vabali.de lalandia.dk thermae.com terme-krka.com olimia-group.com aqua-spa-resorts.ch oslobadstuforening.no gotujsie.pl accor.com marriott.com hilton.com ihg.com radissonhotels.com hotel.com.pl golebiewski.pl arche.pl sporting.sk aquaworld.hu'.split(' '));
  const MUNI_WORD = /^(um|ug|umig|uml|ums|umk|gmina|miasto|mesto|obec|magistrat|stadt|gemeinde|gemeente|kommune|comune|commune|municipio|city|powiat|urzad|bip|samorzad)$/;
  const MUNI_NAMES = new Set('brno praha ostrava plzen liberec olomouc pardubice zlin jihlava kladno bratislava kosice trnava nitra zilina poprad presov martin trencin berlin hamburg muenchen koeln frankfurt stuttgart leipzig dresden wien graz linz salzburg innsbruck zuerich basel bern amsterdam rotterdam utrecht antwerpen gent budapest debrecen oslo bergen stockholm helsinki tallinn riga vilnius ljubljana maribor warszawa krakow poznan wroclaw gdansk lodz katowice lublin szczecin bydgoszcz torun opole kielce rzeszow bialystok olsztyn'.split(' '));
  const LANG_SEG = /^(pl|en|de|cs|cz|sk|nl|fr|it|es|hu|ro|sl|si|sv|se|no|nb|nn|da|dk|fi|et|ee|lt|lv|ru|uk|ua|hr|pt)([-_][a-z]{2})?$/;

  function parseUrl(u){
    let s = String(u||'').trim(); if(!s) return null;
    if(!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s.replace(/^\/+/, '');
    try{ const x = new URL(s); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x : null; }catch(e){ return null; }
  }
  const safeUrl = (u, max) => { const x = parseUrl(u); return x ? x.href.slice(0, max||500) : null; };
  const hostOf = memo(u => { const x = parseUrl(u); return x ? x.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\d?\./, '') : ''; });
  const under = (host, list) => list.find(d => host===d || host.endsWith('.'+d)) || null;
  // domena „do rejestracji”: www.basen.waw.pl → basen.waw.pl, poczta.obiekt.co.uk → obiekt.co.uk
  function registrable(host){
    const p = String(host||'').toLowerCase().replace(/^www\d?\./, '').split('.').filter(Boolean);
    if(p.length<=2) return p.join('.');
    return p.slice(SUFFIX.has(p.slice(-2).join('.')) ? -3 : -2).join('.');
  }
  const mailDomain = e => { const m = String(e||'').trim().toLowerCase().match(/^[^\s@]+@([a-z0-9.-]+\.[a-z]{2,})$/); return m ? m[1] : ''; };
  const isFreeMail = d => FREE_MAIL.has(d) || FREE_MAIL.has(registrable(d)) || FREE_MAIL_ANY.test(d);
  function maskEmail(e){ const m = String(e||'').match(/^([^@]+)@(.+)$/); return m ? `${m[1].slice(0, m[1].length>2 ? 2 : 1)}***@${m[2]}` : ''; }

  /* adres do porównań: { host, path }, bez www, parametrów, końcowego ukośnika i językowego przedrostka */
  const siteParts = memo(u => {
    const x = parseUrl(u); if(!x) return null;
    const host = hostOf(x.href); let path = x.pathname;
    try{ path = decodeURIComponent(path); }catch(e){}
    const segs = path.toLowerCase().split('/').filter(Boolean);
    if(segs.length && LANG_SEG.test(segs[0])) segs.shift();
    if(segs.length && /^(index|default|home)(\.[a-z]+)?$/.test(segs[segs.length-1])) segs.pop();
    return { host, path: segs.join('/') };
  });
  // profil na Facebooku/Instagramie jako klucz do porównań: nazwa strony albo numer (profile.php?id=…, /p/Nazwa-1000…)
  function socialKey(v){
    let s = String(v||'').trim(); if(!s) return '';
    if(!/[./]/.test(s.replace(/^@/, '')) || /^@/.test(s)) return s.replace(/^@/, '').toLowerCase();
    const x = parseUrl(s); if(!x) return '';
    if(!/(^|\.)(facebook|fb|instagram)\.com$/.test(x.hostname.toLowerCase())) return /\//.test(s) ? '' : s.toLowerCase();
    if(x.searchParams.get('id')) return x.searchParams.get('id');
    let p = x.pathname; try{ p = decodeURIComponent(p); }catch(e){}
    const segs = p.toLowerCase().split('/').filter(Boolean); if(!segs.length) return '';
    const num = p.match(/(\d{9,})\/?$/); if(num) return num[1];
    return ['p','pages','people','groups','pg'].includes(segs[0]) && segs[1] ? segs[0]+'/'+segs[1] : segs[0];
  }
  const isFb = u => /(^|\.)(facebook|fb)\.com$/.test(hostOf(u));
  const isIg = u => /(^|\.)instagram\.com$/.test(hostOf(u));
  function socialUrl(v, kind){ // pełny adres profilu z tego, co wpisał właściciel
    const s = String(v||'').trim(); if(!s) return null;
    if(kind==='fb' ? isFb(s) : isIg(s)) return safeUrl(s);
    if(/[\s/]/.test(s) || !/^@?[\w.-]{2,80}$/.test(s)) return null;
    return `https://www.${kind==='fb'?'facebook':'instagram'}.com/${s.replace(/^@/, '')}`;
  }

  /* miejscowość po każdej z nazw („Praha” i „Praga”): tabela nazw jest w aw-cities.js; bez niej porównujemy to, co wpisano */
  const cityRow = (city, country) => { const C = W.AWCities; return C && city ? C.lookup(city, country) : null; };
  const cityKey = (city, country) => { const r = cityRow(city, country); return norm(r ? r.name : city); };
  const cityNames = (city, country) => { const r = cityRow(city, country); return [...new Set([city, ...(r ? [r.name, ...(r.also||[])] : [])].map(norm).filter(Boolean))]; };

  /* Czyja to domena? { kind:'none'|'platform'|'builder'|'municipal'|'chain'|'own', domain, host } ; skipIds = obiekty nieliczone (własny / udawany brak) */
  function siteKind(url, opts){
    const o = opts || {}, host = hostOf(url); if(!host) return { kind:'none', domain:'', host:'' };
    if(under(host, PLATFORMS)) return { kind:'platform', domain:under(host, PLATFORMS), host };
    if(under(host, BUILDERS)) return { kind:'builder', domain:host, host };
    const domain = registrable(host), labels = host.split('.'), first = domain.split('.')[0], cities = cityNames(o.city).map(x=>x.replace(/ /g, ''));
    const suffix = domain.split('.').slice(1).join('.');
    if(/(^|\.)(gov|gv|gouv|gmina|powiat|miasta|kommune)(\.|$)/.test(suffix) || (domain.split('.').length===2 && SUFFIX.has(domain)) || labels.some(l=>MUNI_WORD.test(l)) || /^(gmina|stadt|gemeinde|gemeente|mesto|obec|miasto|ville|comune)-?[a-z]/.test(first) || MUNI_NAMES.has(first)) return { kind:'municipal', domain, host };
    if(cities.includes(first.replace(/-/g, ''))) return { kind:'municipal', domain, host, guess:true }; // domena = nazwa miejscowości
    const skip = new Set([].concat(o.skipIds||[]).map(String));
    const n = objects().filter(x=>!skip.has(String(x.id)) && x.website && registrable(hostOf(x.website))===domain).length;
    if(CHAINS.has(domain) || n>=1) return { kind:'chain', domain, host, count:n };
    return { kind:'own', domain, host };
  }

  /* ───────── sekcje i pola karty ───────── */
  const FACT = { saunas:'Liczba saun', hours:'Godziny strefy saun', price:'Bilet do strefy saun', age:'Wiek', extra:'Warto wiedzieć' };
  const POOLS_ASK = 'Na stronie jest mowa o basenie. Zaznacz „Kompleks z basenami”, tylko jeśli macie baseny do pływania. Niecka, balia i basen schładzający się nie liczą.';
  // „kompleks z basenami” z importu: potrzebny jest ślad kilku basenów albo pływalni, a nie jednej niecki, balii czy basenu przy domu
  const POOLS_OK = /base(?:ny|nów|nach|nami|nowy|nowa|nowe|nowego|nowym|nowych)(?![a-ząćęłńóśźż])|kompleks|aqua|pływaln|park\w* wodn|zjeżdżaln|\bterm(?:y|ach|ami|al\w*)(?![a-ząćęłńóśźż])|\bpools\b|water ?park|schwimm|hallenbad|thermal|therme|bazén(?:y|ů|ov|ech|och)|medencé|zwembad|baseinai|baseini/i;
  const LABEL = { name:'Nazwa obiektu', address:'Adres', city:'Miejscowość', country:'Kraj', geo:'Pinezka na mapie', phone:'Telefon', email:'E-mail obiektu', website:'Strona www', fb:'Facebook', ig:'Instagram', strengths:'Atuty', lead:'Krótki opis', about:'Opis', plan:'Plan ceremonii', photos:'Zdjęcia', verification:'Potwierdzenie obiektu', ...FACT };
  const features = () => { let x = []; try{ x = JSON.parse(W.localStorage.getItem('aw-features-extra')) || []; }catch(e){} return [...(W.AUFGUSS_FEATURES||[]), ...(Array.isArray(x) ? x : [])]; };
  const feature = id => features().find(f=>f.id===id) || null;
  const SECTIONS = [
    { id:'place', name:'Nazwa i miejsce', fields:['name','address','city','country','geo'] },
    { id:'contact', name:'Kontakt i profile', fields:['website','fb','ig','phone','email'] },
    { id:'strengths', name:'Atuty', fields:['strengths'] },
    { id:'description', name:'Opis', fields:['lead','about'] },
    { id:'saunas', name:'Sauny i cechy', get fields(){ return ['saunas', ...features().map(f=>'f.'+f.id)]; } },
    { id:'plan', name:'Plan ceremonii', fields:['plan'] },
    { id:'prices', name:'Godziny, cennik i zasady', fields:['hours','price','age','extra'] },
    { id:'photos', name:'Zdjęcia', fields:['photos'] },
  ];
  const sectionOf = key => key.startsWith('f.') ? 'saunas' : key.startsWith('strengths.') ? 'strengths' : key.startsWith('photo:') ? 'photos' : (SECTIONS.find(s=>s.id!=='saunas' && s.fields.includes(key)) || { id:'saunas' }).id;
  const BASE_KEYS = ['name','address','city','country','geo','phone','email','website','fb','ig','strengths','lead','about','saunas','hours','price','age','extra','plan','photos'];
  const isKey = k => BASE_KEYS.includes(k) || /^f\.[a-z0-9_]+$/i.test(k);
  // klucze pojedynczego atutu: 'strengths.s1' (pochodzenie) i 'photo:s1' (brakujące zdjęcie atutu)
  const strengthKey = k => (/^(?:strengths\.|photo:)([a-z0-9_-]{1,20})$/i.exec(k)||[])[1] || null;
  const MISSING = ['name','geo','city','country','strengths','address','lead','photos','saunas','f.ceremonies','plan','hours','price','f.sauna_types','f.textile_free','f.cooling','age','phone'];
  const isEmpty = (key, v) => v==null || v==='' || (Array.isArray(v) && !v.length && key!=='f.benefit_cards') || (key==='address' && isObj(v) && !v.street && !v.postal);
  // sub (nieobowiązkowe): zgłoszenie, dzięki któremu etykieta atutu zawiera jego nazwę
  const fieldLabel = (key, sub) => { if(key.startsWith('f.')) return (feature(key.slice(2))||{}).name || key.slice(2);
    const sid = strengthKey(key); if(sid){ const x = isObj(sub) && isObj(sub.card) ? strengthOf(sub.card, sid) : null; return (key.startsWith('photo:') ? 'Zdjęcie atutu' : 'Atut') + (x ? ` „${x.title}”` : ''); }
    return LABEL[key] || key; };

  /* ───────── liczba saun: „5 saun, jedna na brzegu jeziora” ───────── */
  const NUM = { jedna:1, jedną:1, dwie:2, trzy:3, cztery:4, pięć:5, sześć:6, siedem:7, osiem:8, dziewięć:9, dziesięć:10 };
  const nSaun = n => `${n} ${plural(n,'sauna','sauny','saun')}`, okCount = v => /^\d{1,3}$/.test(String(v).trim()) && Number(v)>=1 && Number(v)<=200 ? Number(v) : null;
  const headCount = t => { const m = /^(?:ok\. ?|około |ponad |prawie )?(\d{1,3})\+?(?:[–-]\d{1,3})? (?:[\p{L}-]+ ){0,2}(?:saun|bani|łaźni|pirt|kabin)/iu.exec(t); return m ? okCount(m[1]) : null; };
  function joinSaunas(n, d){ // opis nie powtarza liczby, więc „1” i „kameralna sauna fińska” daje „1 kameralna sauna fińska”
    const c = okCount(n==null ? '' : n), t = oneLine(d, 280).replace(/[,;]$/, ''); if(!c) return t; if(!t) return nSaun(c); if(headCount(t)===c) return t;
    if(c===1) return /^(?:[\p{Ll}-]+ ){0,3}sauna(?![\p{L}])/u.test(t) ? `1 ${t}` : /^[\p{Ll}(]/u.test(t) && !/^(?:w tym|jedna|jest) /.test(t) ? `1 sauna ${t}` : `1 sauna: ${t}`;
    if(/^(?:na|z|ze|w|nad|przy) /.test(t) && !/^w tym /.test(t) || t[0]==='(') return `${nSaun(c)} ${t}`;
    return /saun/i.test(t) || /^[\p{Lu}\d]/u.test(t) || t.split(/, | i | oraz /).length===c ? `${nSaun(c)}: ${t}` : `${nSaun(c)}, ${t}`;
  }
  function splitSaunas(v){ // {n, d, guess}: guess = liczba wynika z opisu („kameralna sauna fińska”), a nie z cyfry
    let t = oneLine(v, 300); if(!t) return { n:null, d:'' }; if(okCount(t)) return { n:okCount(t), d:'' };
    const w = /^(\p{L}+) ((?:[\p{L}-]+ ){0,2}saun.*)$/iu.exec(t); if(w && NUM[w[1].toLowerCase()]) t = `${NUM[w[1].toLowerCase()]} ${w[2]}`;
    const m = /^(\d{1,3}) saun[ay]?(?:[,:]? (.+))?$/i.exec(t) || /^(1) ((?:[\p{L}-]+ ){1,3}sauna(?![\p{L}]).*)$/u.exec(t); if(m && okCount(m[1]) && joinSaunas(m[1], m[2])===t) return { n:Number(m[1]), d:m[2]||'' };
    const n = headCount(t); if(n) return { n, d:t };
    const one = /^(?:[\p{L}-]+ ){0,3}?sauna(?![\p{L}])(.*)$/iu.exec(t); return one && !/saun|łaźni|bani|mniejsz|bio|parow|infrared|podczerwie/i.test(one[1]) ? { n:1, d:t[0].toLowerCase()+t.slice(1), guess:true } : { n:null, d:t };
  }

  function readCard(card, key){
    const c = card || {}, a = c.address || {};
    if(key.startsWith('f.')) return (c.f||{})[key.slice(2)];
    if(key in FACT) return (c.facts||{})[key];
    const sid = strengthKey(key); if(sid) return key.startsWith('photo:') ? strengthPhoto({ card:c }, sid) : strengthOf(c, sid);
    if(key==='address') return a.street || a.postal ? { street:a.street||null, postal:a.postal||null } : null;
    if(key==='city' || key==='country') return a[key] || null;
    return c[key];
  }
  function writeCard(card, key, v){
    if(key.startsWith('f.')){ card.f = card.f || {}; if(v==null) delete card.f[key.slice(2)]; else card.f[key.slice(2)] = v; }
    else if(key in FACT){ card.facts = card.facts || {}; if(v==null) delete card.facts[key]; else card.facts[key] = v; }
    else if(key==='address'){ card.address = card.address || {}; card.address.street = v ? v.street||null : null; card.address.postal = v ? v.postal||null : null; }
    else if(key==='city') (card.address = card.address || {}).city = v;
    else if(key==='country'){ (card.address = card.address || {}).country = v; card.flag = v ? flagOf(v) || (card.flag||'') : ''; }
    else card[key] = v==null && (key==='about' || key==='photos' || key==='strengths') ? [] : v==null ? null : v;
  }
  const getField = (sub, key) => { const v = readCard(sub && sub.card ? sub.card : sub, key); return v===undefined ? null : clone(v); };

  /* oczyszczanie wartości: import pochodzi z cudzych stron, więc sprawdzamy typy, długości i adresy */
  const DAYS = ['weekday','mon','tue','wed','thu','fri','sat','sun'];
  function cleanPlan(p){
    if(!isObj(p)) return null;
    const days = {};
    for(const [k, rows] of Object.entries(p.days || p.base || {})){ if(!DAYS.includes(k) || !Array.isArray(rows)) continue;
      days[k] = rows.filter(r=>isObj(r) && /^\d{1,2}:\d{2}$/.test(r.t||'') && str(r.n)).map(r=>{ const o = { t:r.t.padStart(5,'0'), n:str(r.n, far ? 120 : 90) };
        if(str(r.s)) o.s = str(r.s, far ? 80 : 60); if(str(r.tmp)) o.tmp = str(r.tmp, far ? 30 : 20); if(/^\d{1,2}:\d{2}$/.test(r.end||'')) o.end = r.end.padStart(5,'0'); return o; }).sort((a,b)=>a.t.localeCompare(b.t)); }
    if(!Object.values(days).some(a=>a.length)) return null;
    const out = { src:safeUrl(p.src)||'', valid:str(p.valid, far ? 200 : 60)||'', note:str(p.note, far ? 1000 : 300)||'', days };
    if(/^\d{4}-\d{2}-\d{2}$/.test(p.until||'')) out.until = p.until;
    return out;
  }
  // adres zdjęcia trafia też do CSS url('…'), więc cudzysłowy i nawiasy zawsze kodujemy
  const imgSrc = s => { if(typeof s!=='string') return null; if(/^data:/i.test(s)) return /^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=]+$/i.test(s) ? s : null;
    if(/^https?:\/\//i.test(s)){ const u = safeUrl(s, 2000); return u && u.replace(/['()\\]/g, c=>'%'+c.charCodeAt(0).toString(16)); }
    return /^(\.{0,2}\/)?[\w%./ -]+\.(webp|jpe?g|png)(\?[\w=.&-]*)?$/i.test(s) && !/^\/\//.test(s) ? s : null; };
  const okImg = s => !!imgSrc(s);
  const okSize = v => { const n = Math.round(Number(v)); return n>0 && n<=20000 ? n : null; };
  const okPos = v => /^\d{1,3}% \d{1,3}%$/.test(v||'') ? v : '50% 50%';
  const okSid = v => /^[a-z0-9_-]{1,20}$/i.test(v||'') ? String(v) : null;
  const sameTitle = (a, b) => !!norm(a) && norm(a)===norm(b);
  const oneLine = (v, max) => { const s = str(v, 2000); return s ? s.replace(/\s+/g, ' ').slice(0, max).trim() : ''; };
  const cleanStrength = x => ({ title:oneLine(x.title, 140), why:oneLine(x.why, 400), lookFor:oneLine(x.lookFor, 200) });
  function cleanStrengths(list){ // 0–8, kolejność = ważność; id zostają, a brakujące i powtórzone dostają nowy numer
    const out = [], used = new Set((Array.isArray(list) ? list : []).filter(isObj).map(x=>okSid(x.id)).filter(Boolean)), seen = new Set(); let n = 0;
    for(const x of Array.isArray(list) ? list : []){ if(!isObj(x) || out.length>=LIMITS.strengths) continue; const c = cleanStrength(x); if(!c.title || out.some(y=>sameTitle(y.title, c.title))) continue;
      let id = okSid(x.id); if(!id || seen.has(id)){ do id = 's'+(++n); while(used.has(id)); used.add(id); } seen.add(id); out.push({ id, ...c }); }
    return out;
  }
  const strengthOf = (card, sid) => ((card||{}).strengths||[]).find(x=>x.id===sid) || null;
  function cleanPhotos(list){
    const used = new Set();
    return (Array.isArray(list) ? list : []).filter(p=>isObj(p) && okImg(p.src)).slice(0, 40).map((p, i)=>{
      let key = str(p.key, 40) || `ph${i+1}`; while(used.has(key)) key += 'x'; used.add(key);
      const o = { key, src:imgSrc(p.src), w:okSize(p.w), h:okSize(p.h), page:/^https?:/i.test(p.page||'') ? safeUrl(p.page)||'' : '', alt:str(p.alt, 200)||'', cap:str(p.cap, 120)||'', pos:okPos(p.pos), posM:okPos(p.posM||p.pos), strength:okSid(p.strength), use: 'use' in p ? !!p.use : !!p.suggested };
      if(okImg(p.srcS) && p.srcS!==p.src) o.srcS = imgSrc(p.srcS); if(p.suggested) o.suggested = true; if(p.own) o.own = true; return o; });
  }
  function cleanFeature(id, v){
    const d = feature(id); if(v==null) return undefined;
    if(!d) return (W.AUFGUSS_FEATURES||[]).length ? undefined : typeof v==='boolean' ? v : Array.isArray(v) ? v.map(x=>str(x, 60)).filter(Boolean).slice(0, 40) : str(v, 60) || undefined; // słownik niewczytany na tej stronie: pilnujemy samego kształtu
    const ok = x => (d.options||[]).some(o=>o.v===x);
    if(d.type==='bool') return typeof v==='boolean' ? v : undefined;
    if(d.type==='enum') return ok(v) ? v : undefined;
    if(d.type==='multi'){ const a = [...new Set([].concat(v))].filter(ok); return a.length ? a : undefined; }
    if(d.type==='cards'){ const B = W.AUFGUSS_BENEFITS||[], a = [...new Set([].concat(v))].filter(x=>!B.length || B.some(b=>b.id===x)); return a.length || (Array.isArray(v) && !v.length) ? a : undefined; }
    return undefined;
  }
  function cleanValue(key, v){ // null = brak wartości
    if(v==null) return null;
    if(key.startsWith('f.')){ const x = cleanFeature(key.slice(2), v); return x===undefined ? null : x; }
    if(key==='geo') return okGeo(v) ? { lat:Math.round(v.lat*1e6)/1e6, lng:Math.round(v.lng*1e6)/1e6 } : null;
    if(key==='address'){ const a = isObj(v) ? { street:str(v.street, 160), postal:str(v.postal, 20) } : { street:str(v, 160), postal:null }; return a.street || a.postal ? a : null; }
    if(key==='website') return safeUrl(v);
    if(key==='fb' || key==='ig') return socialUrl(v, key);
    if(key==='email') return mailDomain(v) ? String(v).trim() : null;
    if(key==='about') return (Array.isArray(v) ? v : String(v).split(/\n{2,}/)).map(x=>str(x, far ? 7000 : 1200)).filter(Boolean).slice(0, far ? 60 : 6);
    if(key==='plan') return cleanPlan(v);
    if(key==='photos') return cleanPhotos(v);
    if(key==='strengths') return cleanStrengths(v);
    if(key==='saunas' && /^\s*\d+\s*$/.test(String(v))) return okCount(v) ? nSaun(okCount(v)) : null; // sama liczba
    return str(v, key==='lead' ? 600 : key==='name' ? 140 : far ? 400 : 300);
  }
  const SOURCES = { structured:'ze strony obiektu', page:'ze strony obiektu', pdf:'z pliku PDF na stronie obiektu', image:'odczytane z grafiki', facebook:'z Facebooka', instagram:'z Instagrama', google_profile:'z Profilu Firmy w Google', osm:'z mapy OpenStreetMap', owner:'wpisane przez Ciebie', portal:'z obecnej karty w portalu' };
  const sourceLabel = (s, o) => s==='owner' && o && o.admin ? 'wpisane przez zgłaszającego' : SOURCES[s] || 'źródło nieznane';
  function cleanMeta(m){
    const o = isObj(m) ? m : {}, out = { source:SOURCES[o.source] ? o.source : 'page', url:/^https?:/i.test(o.url||'') ? safeUrl(o.url) : null, quote:str(o.quote, 200)||'', confidence:['high','medium','low'].includes(o.confidence) ? o.confidence : 'low' };
    if(o.sample) out.sample = true; return out;
  }

  /* zapis w przeglądarce też sprawdzamy w całości przy każdym odczycie i zapisie: na ekran nie może trafić nic, czego ten plik sam by nie zapisał */
  const text = (v, max) => str(v, max) || '', has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), toArr = v => Array.isArray(v) ? v : [], toObj = v => isObj(v) ? v : {};
  const okFlag = v => typeof v==='string' && /^[a-z]{2}$/.test(v) ? v : ''; // tak samo jak AW.flag
  const okLang = v => typeof v==='string' && /^[a-z]{2}(-[a-z]{2})?$/i.test(v) ? v : 'pl';
  const okDate = (v, back) => typeof v==='string' && !isNaN(Date.parse(v)) ? iso(Date.parse(v)) : back;
  const okCode = v => typeof v==='string' && /^[a-z0-9_]{1,40}$/i.test(v) ? v : null;
  const okVenue = v => v!=null && v!=='' && isFinite(v) ? Number(v) : null;
  const okPoint = g => okGeo(g) ? { ...cleanValue('geo', g), source:SOURCES[g.source] ? g.source : 'osm' } : null;
  const storedMeta = m => ({ ...cleanMeta(m), ...(isObj(m) && m.cleared===true ? { cleared:true } : {}), ...(isObj(m) && str(m.was) ? { was:oneLine(m.was, 140) } : {}) });
  const cleanFields = F => Object.fromEntries(Object.entries(toObj(F)).filter(([k, m])=>isObj(m) && (isKey(k) || /^strengths\.[a-z0-9_-]{1,20}$/i.test(k))).slice(0, 200).map(([k, m])=>[k, storedMeta(m)]));
  function cleanCard(c){
    const src = { ...toObj(c) }, out = blank({}).card; ['address','facts','f'].forEach(k=>{ src[k] = toObj(src[k]); });
    for(const k of [...BASE_KEYS, ...Object.keys(src.f).map(x=>'f.'+x).filter(isKey)]){ const v = cleanValue(k, readCard(src, k)); if(!isEmpty(k, v)) writeCard(out, k, v); }
    out.photos.forEach(p=>{ if(!strengthOf(out, p.strength)) p.strength = null; });
    out.flag = okFlag(src.flag) || flagOf(out.address.country); out.lang = okLang(src.lang); return out;
  }
  const SRC_IDS = ['website','facebook','instagram','google_profile'], SRC_STATES = ['ok','partial','blocked','error','not_given','not_connected','waiting','reading'];
  const cleanSources = L => { const seen = new Set(); return toArr(L).filter(x=>isObj(x) && SRC_IDS.includes(x.id) && !seen.has(x.id) && seen.add(x.id)).map(x=>({ id:x.id,
    url:(x.id==='facebook' || x.id==='instagram' ? socialUrl(x.url, x.id==='facebook' ? 'fb' : 'ig') : null) || (str(x.url) ? safeUrl(x.url) : null), status:SRC_STATES.includes(x.status) ? x.status : 'error', code:okCode(x.code),
    pages:toArr(x.pages).filter(isObj).slice(0, 80).map(p=>({ url:str(p.url) ? safeUrl(p.url) : null, title:text(p.title, 200), kind:okCode(p.kind) || 'other', type:okCode(p.type) || 'html', lang:okCode(p.lang), chars:Math.max(0, Number(p.chars)||0) })),
    ...(Array.isArray(x.locations) ? { locations:cleanPlaces(x.locations) } : {}) })); };
  const cleanPlaces = L => toArr(L).filter(isObj).map(x=>({ url:str(x.url) ? safeUrl(x.url) : null, title:text(x.title, 140) || hostOf(x.url) })).filter(x=>x.url).slice(0, 80);
  function cleanImport(R){
    if(!isObj(R)) return null; const i = toObj(R.input), g = toObj(R.suggest).geo;
    const o = { version:1, id:str(R.id, 60), startedAt:okDate(R.startedAt, null), finishedAt:okDate(R.finishedAt, null), status:['done','partial','failed'].includes(R.status) ? R.status : 'done',
      input:{ website:str(i.website) ? safeUrl(i.website) : null, facebook:socialUrl(i.facebook, 'fb'), instagram:socialUrl(i.instagram, 'ig'), name:str(i.name, 140), city:str(i.city, 80) },
      sources:cleanSources(R.sources), card:cleanCard(R.card), fields:cleanFields(R.fields), missing:toArr(R.missing).filter(k=>typeof k==='string' && (isKey(k) || strengthKey(k))).slice(0, 80),
      warnings:toArr(R.warnings).filter(w=>isObj(w) && str(w.msg)).slice(0, 60).map(w=>({ code:okCode(w.code) || 'other', field:typeof w.field==='string' && (isKey(w.field) || strengthKey(w.field)) ? w.field : null, msg:text(w.msg, 400) })) };
    if(okGeo(g)) o.suggest = { geo:{ ...cleanValue('geo', g), url:str(g.url) && /^https?:/i.test(g.url) ? safeUrl(g.url) : null, quote:text(g.quote, 200) } };
    return o;
  }
  const IMP_STATES = ['running','done','partial','failed','no_sample','skipped'];
  function cleanState(x){
    if(!isObj(x)) return null; const o = { mode:x.mode==='server' || x.mode==='sample' ? x.mode : null, status:IMP_STATES.includes(x.status) ? x.status : 'failed', step:okCode(x.step), label:text(x.label, 120), msg:text(x.msg, 400), back:x.back==='changes' ? 'changes' : 'draft', sources:cleanSources(x.sources) };
    if(str(x.jobId)) o.jobId = str(x.jobId, 80); ['startedAt','finishedAt'].forEach(k=>{ const t = okDate(x[k], null); if(t) o[k] = t; }); return o;
  }
  function cleanVerification(v){
    const x = toObj(v), o = { method:typeof x.method==='string' && has(METHODS, x.method) ? x.method : null, status:['none','sent','confirmed','manual'].includes(x.status) ? x.status : 'none', detail:text(x.detail, 300) };
    ['at','sentAt'].forEach(k=>{ const t = okDate(x[k], null); if(t) o[k] = t; }); if('attempts' in x) o.attempts = Math.max(0, Number(x.attempts)||0); return o;
  }
  const cleanManual = m => { const x = toObj(m), p = toObj(x.photo), src = imgSrc(p.src); return { phone:text(x.phone, 40), where:text(x.where, 400), photo:src ? { src, w:okSize(p.w), h:okSize(p.h) } : null }; };
  const cleanDecision = d => isObj(d) && has(DECIDED, String(d.result)) ? { by:text(d.by, 120) || 'Administrator', at:okDate(d.at, iso()), result:d.result, note:text(d.note, 2000) } : null;
  const cleanHistory = L => toArr(L).filter(isObj).slice(-100).map(h=>({ at:okDate(h.at, iso()), who:['owner','admin','system'].includes(h.who) ? h.who : 'system', what:text(h.what, 200), note:text(h.note, 2000), ...(Array.isArray(h.fields) ? { fields:cleanFix(h.fields) } : {}) }));
  const okStamp = v => typeof v==='string' && /^[\d.-]{1,40}$/.test(v) ? v : null;

  function formatField(key, v){
    if(isEmpty(key, v)) return '';
    if(key.startsWith('f.')){ const d = feature(key.slice(2)) || {}, nm = x => ((d.options||[]).find(o=>o.v===x)||{}).n || String(x);
      if(d.type==='cards') return v.length ? v.map(x=>((W.AUFGUSS_BENEFITS||[]).find(b=>b.id===x)||{}).name || x).join(', ') : 'Bez kart sportowych';
      return typeof v==='boolean' ? (v ? 'Tak' : 'Nie') : [].concat(v).map(nm).join(', '); }
    if(key==='strengths') return v.map((x, i)=>`${i+1}. ${x.title}`).join('\n');
    if(strengthKey(key)) return key.startsWith('photo:') ? v.cap || v.alt || 'Zdjęcie bez podpisu' : v.title;
    if(key==='geo') return `${Number(v.lat).toFixed(5)}, ${Number(v.lng).toFixed(5)}`;
    if(key==='address') return isObj(v) ? [v.street, v.postal].filter(Boolean).join(', ') : String(v);
    if(key==='about') return [].concat(v).join('\n\n');
    if(key==='photos'){ const n = v.filter(p=>p.use!==false).length; return `${n} ${plural(n,'zdjęcie','zdjęcia','zdjęć')}`; }
    if(key==='plan'){ const n = {}; Object.entries(v.days||{}).forEach(([d, a])=>{ n[d] = a.length; }); const nm = { weekday:'pn–pt', mon:'pn', tue:'wt', wed:'śr', thu:'czw', fri:'pt', sat:'sob', sun:'nd' };
      return `Seanse: ${DAYS.filter(d=>n[d]!=null).map(d=>`${nm[d]} ${n[d]}`).join(', ')}${v.valid ? ` (${v.valid})` : ''}`; }
    return String(v);
  }

  /* ───────── magazyn ───────── */
  const STATUS = {
    draft:{ name:'Szkic', desc:'Widzisz go tylko Ty.' }, importing:{ name:'Zbieramy informacje', desc:'Czytamy stronę obiektu. Możesz tu wrócić później.' },
    verifying:{ name:'Potwierdzanie', desc:'Potwierdź, że reprezentujesz obiekt.' }, pending:{ name:'Do akceptacji', desc:'Zgłoszenie sprawdza administrator.' },
    approved:{ name:'Przyjęte', desc:'Obiekt jest na mapie.' }, changes:{ name:'Do poprawy', desc:'Administrator prosi o uzupełnienie. Popraw i wyślij jeszcze raz.' },
    rejected:{ name:'Odrzucone', desc:'Przeczytaj uzasadnienie. Możesz uzupełnić kartę i zgłosić ją ponownie.' }, expired:{ name:'Wygasłe', desc:'Szkic czekał ponad 60 dni. Możesz go wznowić.' },
  };
  const MOVES = { draft:['importing','verifying','pending','expired'], importing:['draft','changes','expired'], verifying:['draft','importing','pending','expired'], changes:['importing','verifying','pending','expired'],
    pending:['approved','changes','rejected','draft'], approved:[], rejected:['draft'], expired:['draft'] };
  const EDITABLE = ['draft','importing','verifying','changes'];
  const canEdit = sub => !!sub && EDITABLE.includes(sub.status);

  const subs = new Set();          // odbiorcy onChange
  const active = new Map();        // trwające importy w tej karcie: id → Promise
  let mem = null, memRaw = null, dirty = false, problem = null;
  const PROBLEM = {
    full:'Pamięć przeglądarki jest pełna, więc ostatnie zmiany nie zapisały się na stałe. Usuń część wgranych zdjęć albo stary szkic. Do zamknięcia tej karty możesz pracować dalej.',
    unavailable:'Ta przeglądarka nie pozwala zapisać szkicu (np. tryb prywatny). Możesz pracować dalej, ale po zamknięciu karty szkic zniknie.',
    broken:'Nie udało się odczytać wcześniejszych szkiców z tej przeglądarki. Zaczynamy od pustej listy.' };

  /* ───────── czyje to zgłoszenie ─────────
     Wszystkie konta w tej przeglądarce mają wspólny magazyn, więc każde zgłoszenie ma właściciela (ownerKey) i widzi je tylko on oraz administrator.
     To porządek na wspólnym komputerze, a nie zabezpieczenie danych: w wersji z bazą pilnuje tego serwer (RLS). Przykłady do pokazu widzi każdy. */
  const SESSION = 'aufguss_session';
  function storedAccount(){ // prawdziwe konto wczytuje się chwilę po starcie strony; do tego czasu znamy z zapisanej sesji tylko jego numer
    try{ const L = W.localStorage; for(let i=0; i<(L.length||0); i++){ const k = L.key(i); if(!/^sb-.+-auth-token$/.test(k||'')) continue; const j = JSON.parse(L.getItem(k)), u = (j||{}).user || ((j||{}).currentSession||{}).user; if(u && u.id) return String(u.id); } }catch(e){} return '';
  }
  function knownAdmin(uid, set){ // rola prawdziwego administratora wczytuje się z bazy po starcie strony; w tej karcie przeglądarki pamiętamy ją, żeby podgląd szkicu otworzył się od razu
    try{ const B = W.sessionStorage, k = 'aw_submissions_admin', on = B.getItem(k)===String(uid); if(set===undefined) return on; if(set && !on) B.setItem(k, String(uid)); else if(!set && on) B.removeItem(k); }catch(e){} return !!set;
  }
  function viewer(){
    if(far) return { key:far.key, admin:false, sure:true };
    let u = null; try{ u = W.AufgussAuth && W.AufgussAuth.current(); }catch(e){}
    if(u && u.live){ const admin = toArr(u.roles).includes('admin'); knownAdmin(u.uid, admin); return { key:'u:'+u.uid, admin, sure:true }; }
    const uid = storedAccount(); if(uid) return { key:'u:'+uid, admin:knownAdmin(uid), sure:false };
    let p = u ? u.persona : ''; if(!u){ try{ p = (JSON.parse(W.localStorage.getItem(SESSION))||{}).persona; }catch(e){} }
    p = typeof p==='string' && p!=='guest' ? p.slice(0, 40) : ''; return { key:p ? 'p:'+p : '', admin:u ? toArr(u.roles).includes('admin') : p==='admin', sure:!!u };
  }
  const isSeed = s => !!((s||{}).demo||{}).seed;
  const owned = (s, v) => !s.ownerKey || s.ownerKey===v.key;
  const mayEdit = (s, v) => owned(s, v) || isSeed(s), maySee = (s, v) => mayEdit(s, v) || v.admin;
  function who(){ // szkic założony bez konta przejmuje pierwsze konto, które się zaloguje (administrator go nie zabiera)
    const v = viewer(); if(!v.key || v.admin || !v.sure) return v; let ch = false;
    for(const s of Object.values(read().items)) if(!s.ownerKey && !isSeed(s)){ s.ownerKey = v.key; ch = true; } if(ch) write(); return v;
  }
  const isMine = sub => !!sub && !isSeed(sub) && owned(sub, viewer());
  const access = id => { const v = who(), s = read().items[id]; return !s ? null : mayEdit(s, v) ? 'own' : v.admin ? 'view' : 'locked'; };
  // cudze zgłoszenie zachowuje się jak nieistniejące: funkcja dostaje pusty identyfikator i zwraca to, co zwykle przy braku zgłoszenia
  const guard = (may, fn) => (id, ...rest) => { const v = who(), s = read().items[id]; return fn(s && may(s, v) ? id : null, ...rest); };

  function emit(type, id){ const it = id && mem ? mem.items[id] : null, ev = { type, id:id||null, sub:it && maySee(it, viewer()) ? clone(it) : null }; [...subs].forEach(cb=>{ try{ cb(ev); }catch(e){ if(W.console) W.console.error(e); } }); }
  function setProblem(code){ if(problem && problem.code===code) return; problem = code ? { code, msg:PROBLEM[code] } : null; if(code) emit('error'); }

  const blankStore = () => ({ version:1, items:{}, nextId:FIRST_ID, codes:[] });
  /* Numer nowego obiektu jest jednorazowy. Pod tym numerem panel zapisuje cechy, cennik, plan i zespół, więc oddany innej saunie przyniósłby jej cudze dane.
     Po cofniętym przyjęciu numer czeka na to samo zgłoszenie (heldId), a po wyczyszczeniu kolejki liczymy dalej. */
  const okNumber = v => { const n = okVenue(v); return Number.isInteger(n) && n>=FIRST_ID ? n : null; };
  const numbersOf = items => Object.values(items).flatMap(s=>[okNumber(s.venueId), okNumber(s.heldId)]).filter(n=>n!=null);
  function dropPanelData(){ // dane z panelu po obiektach, których zgłoszenia już nie ma
    if(far) return;
    const live = new Set(numbersOf(mem.items)), dead = v => okNumber(v)!=null && !live.has(Number(v)), noDead = x => Object.fromEntries(Object.entries(x).filter(([k])=>!dead(k)));
    const team = r => isObj(r) && Array.isArray(r.venues) ? { ...r, ...(dead(r.home) ? { home:null } : {}), venues:r.venues.filter(v=>!dead(isObj(v) ? v.id : v)) } : r, none = r => isObj(r) && Array.isArray(r.venues) && !r.venues.length && !!(r.by==='venue' || r.demo); // wpis, który założył sam obiekt, nie zostaje pusty
    const fix = (k, fn) => { let x = null; try{ x = JSON.parse(W.localStorage.getItem(k)); }catch(e){} if(!x || typeof x!=='object') return; const y = fn(x); if(!y || !Object.keys(y).length) W.localStorage.removeItem(k); else if(!same(x, y)) W.localStorage.setItem(k, JSON.stringify(y)); };
    try{
      const L = W.localStorage; for(let i=L.length-1; i>=0; i--){ const k = L.key(i)||'', m = /^aw-(?:venue-feat|feat-seen|venue-cfg|int-(?:meta|imported|history|queue|pubs))-(\d+)$/.exec(k); if(m && dead(m[1])) L.removeItem(k); }
      fix('aw-dayplan-v1', noDead); fix('aw_sm_refused_v1', noDead);
      fix('aw_sm_venues_v1', x=>Array.isArray(x) ? x.map(team).filter(r=>!none(r)) : Array.isArray(x.venues) ? (none(team(x)) ? null : team(x)) : Object.fromEntries(Object.entries(x).map(([k, r])=>[k, team(r)]).filter(([, r])=>!none(r))));
    }catch(e){}
  }
  /* Jedyna droga do magazynu i z magazynu: buduje zgłoszenie od zera ze sprawdzonych wartości. Uszkodzony wpis uzupełnia, a nieczytelny odrzuca (null).
     Zgłoszenia sprzed atutów otwierają się z pustą listą, sprzed kont: bez właściciela (przejmie je pierwsze konto, które się zaloguje). */
  function fixSub(s, id){
    if(!isObj(s)) return null;
    const o = blank({ type:s.type, venueId:okVenue(s.venueId), owner:toObj(s.owner), input:toObj(s.input) }), step = v => Math.min(5, Math.max(1, Math.round(Number(v)||1)));
    for(const [k, v] of Object.entries(s)) if(!(k in o) && /^[a-z][a-z0-9_]{0,30}$/i.test(k) && ['string','number','boolean'].includes(typeof v)) o[k] = typeof v==='string' ? v.slice(0, 2000) : v; // dopiski ekranów (np. notatka administratora): tylko proste wartości
    o.id = id; o.ownerKey = text(s.ownerKey, 80); o.status = has(STATUS, String(s.status)) ? s.status : 'draft'; o.step = step(s.step); if(s.stepMax!=null) o.stepMax = step(s.stepMax);
    o.createdAt = okDate(s.createdAt, o.createdAt); o.updatedAt = okDate(s.updatedAt, o.createdAt); if('expiresAt' in s) o.expiresAt = okDate(s.expiresAt, null); o.submittedAt = okDate(s.submittedAt, null);
    const fb = toObj(toObj(s.connections).facebook), gp = toObj(toObj(s.connections).google), page = socialUrl(fb.page, 'fb');
    o.connections = { facebook:page ? { page, import:!!fb.import, publish:!!fb.publish } : null, google:str(gp.profile) ? { profile:str(gp.profile, 140) } : null };
    o.import = cleanImport(s.import); o.importState = cleanState(s.importState); o.card = cleanCard(s.card); o.fields = cleanFields(s.fields);
    o.reviewed = Object.fromEntries(SECTIONS.filter(x=>toObj(s.reviewed)[x.id]).map(x=>[x.id, true]));
    o.pinMovedM = Math.max(0, Math.round(Number(s.pinMovedM)||0)); o.geoStart = okPoint(s.geoStart); ['pinFarOk','photoRights','photoConsent'].forEach(k=>{ o[k] = !!s[k]; }); o.photoOrder = s.photoOrder==='manual' ? 'manual' : null;
    o.verification = cleanVerification(s.verification); o.manual = cleanManual(s.manual);
    o.duplicateAnswers = Object.fromEntries(Object.entries(toObj(s.duplicateAnswers)).filter(([k])=>/^[\w-]{1,20}$/.test(k)).map(([k, v])=>[k, v==='same' ? 'same' : 'other']));
    o.removedStrengths = Object.fromEntries(Object.entries(toObj(s.removedStrengths)).filter(([k, r])=>okSid(k) && isObj(r) && isObj(r.item) && cleanStrength(r.item).title).map(([k, r])=>[k, { item:{ id:k, ...cleanStrength(r.item) }, at:Math.max(0, Math.round(Number(r.at)||0)), meta:isObj(r.meta) && r.meta.source ? storedMeta(r.meta) : {}, photos:toArr(r.photos).map(x=>str(x, 40)).filter(Boolean) }]));
    o.history = cleanHistory(s.history); o.decision = cleanDecision(s.decision); o.fixFields = cleanFix(s.fixFields);
    o.escalation = isObj(s.escalation) ? { at:okDate(s.escalation.at, iso()), by:text(s.escalation.by, 120) || 'Administrator', reason:text(s.escalation.reason, 2000) } : null;
    if(isObj(s.before)) o.before = cleanCard(s.before); if(okNumber(s.heldId)!=null) o.heldId = okNumber(s.heldId); else delete o.heldId;
    if(isObj(s.undo)) o.undo = { decision:cleanDecision(s.undo.decision), verification:cleanVerification(s.undo.verification), venueId:okVenue(s.undo.venueId), before:isObj(s.undo.before) ? cleanCard(s.undo.before) : null, fixFields:cleanFix(s.undo.fixFields), resend:cleanResend(s.undo.resend) };
    if(isObj(s.demo)){ const d = s.demo; o.demo = { key:str(d.key, 40), title:text(d.title, 200), note:text(d.note, 600), host:text(d.host, 120), pretendMissing:okVenue(d.pretendMissing), ...(okGeo(d.osm) ? { osm:cleanValue('geo', d.osm) } : {}), ...(d.seed===true ? { seed:true } : {}) }; }
    if(Array.isArray(s.chainLocs)) o.chainLocs = cleanPlaces(s.chainLocs);
    const f = toObj(s.fixStart), F = toObj(f.v); o.fixStart = okDate(f.at, null) ? { at:okDate(f.at, null), all:okStamp(f.all), v:Object.fromEntries(o.fixFields.filter(k=>okStamp(F[k])).map(k=>[k, F[k]])) } : null;
    if(isSentBack(o) && (!o.fixStart || o.fixStart.at!==o.decision.at)) o.fixStart = fixBase(o); o.resend = cleanResend(s.resend);
    return o;
  }
  function read(){
    if(far) return mem || (mem = blankStore());
    if(dirty && mem) return mem;
    let raw = null;
    try{ raw = W.localStorage.getItem(KEY); }catch(e){ if(!mem) mem = blankStore(); dirty = true; setProblem('unavailable'); return mem; }
    if(mem && raw===memRaw) return mem;
    let st = null, broken = false;
    if(raw){ try{ const j = JSON.parse(raw); if(isObj(j) && isObj(j.items)) st = j; else broken = true; }catch(e){ broken = true; } }
    const out = blankStore();
    if(st){ for(const [id, s] of Object.entries(st.items)){ const f = fixSub(s, id); if(f) out.items[id] = f; else broken = true; }
      out.nextId = Math.max(okNumber(st.nextId)||FIRST_ID, ...numbersOf(out.items).map(n=>n+1)); out.codes = Array.isArray(st.codes) ? st.codes.filter(isObj) : []; }
    else if(broken) out.nextId = okNumber((/"nextId":(\d{5,9})[,}]/.exec(raw)||[])[1]) || FIRST_ID;
    mem = out; memRaw = raw;
    if(broken){ try{ W.localStorage.setItem(KEY+'_broken', raw.slice(0, 200000)); }catch(e){} setProblem('broken'); }
    if(sweep()) write();
    return mem;
  }
  function write(){
    if(far){ far.write(mem.items); return true; }
    let raw; try{ raw = JSON.stringify(mem); }catch(e){ return false; }
    try{ W.localStorage.setItem(KEY, raw); memRaw = raw; dirty = false; if(problem && problem.code!=='broken') setProblem(null); return true; }
    catch(e){ dirty = true; setProblem(e && (/quota/i.test(e.name||'') || e.code===22 || e.code===1014) ? 'full' : 'unavailable'); return false; }
  }
  // porządki: szkice po 60 dniach wygasają, odrzucone po 12 miesiącach znikają, przerwany import wraca do szkicu
  function sweep(){
    let ch = false; const now = clock();
    for(const [id, s] of Object.entries(mem.items)){
      if(s.status==='importing' && !active.has(id) && now - Date.parse(s.updatedAt) > (s.importState && s.importState.jobId ? config.maxWaitMs : config.staleMs)){
        s.status = s.importState && s.importState.back==='changes' ? 'changes' : 'draft'; s.importState = { ...(s.importState||{}), status:'failed', msg:'Zbieranie informacji zostało przerwane. Uruchom je jeszcze raz.' }; hist(s, 'system', 'Import przerwany'); ch = true; }
      if(s.expiresAt && Date.parse(s.expiresAt) < now){
        if(s.status==='rejected'){ delete mem.items[id]; ch = true; }
        else if(EDITABLE.includes(s.status)){ s.status = 'expired'; s.expiresAt = null; hist(s, 'system', 'Szkic wygasł', `Bez zmian przez ${LIMITS.draftDays} dni`); ch = true; }
      }
    }
    return ch;
  }
  function hist(s, who, what, note){ s.history.push({ at:iso(), who, what, note:note||'' }); if(s.history.length>100) s.history = s.history.slice(-100); }
  function touch(s){ s.updatedAt = iso(); s.expiresAt = EDITABLE.includes(s.status) ? iso(clock() + LIMITS.draftDays*DAY) : s.status==='rejected' ? iso(clock() + LIMITS.rejectedDays*DAY) : null; }
  function move(s, to){ if(s.status===to) return; if(!(MOVES[s.status]||[]).includes(to)) fail('bad_transition', `Zgłoszenie w stanie „${(STATUS[s.status]||{}).name}” nie może przejść do stanu „${(STATUS[to]||{}).name||to}”.`); s.status = to; }
  function keep(s){ const o = fixSub(s, s.id); mem.items[o.id] = o; write(); return o; }
  function commit(s, type, keepUndo){ if(s.undo && !keepUndo && canEdit(s)) s.undo = null; /* zgłaszający ruszył zgłoszenie po decyzji, więc nie da się jej już cofnąć */ touch(s); const o = keep(s); emit(type||'save', o.id); return clone(o); }
  // kopia robocza: gdy funkcja rzuci błąd w połowie, magazyn zostaje nietknięty
  const take = id => { const s = read().items[id]; return s ? clone(s) : null; };

  function blank(d){
    const t = iso(), o = d.owner||{}, i = d.input||{};
    return { id:d.id || rid('sub_'), ownerKey:'', type:d.type==='claim' ? 'claim' : 'new', venueId:d.venueId!=null && d.venueId!=='' && isFinite(d.venueId) ? Number(d.venueId) : null, status:'draft',
      owner:{ name:str(o.name, 120)||'', email:str(o.email, 160)||'', role:o.role==='staff' ? 'staff' : 'owner' },
      createdAt:t, updatedAt:t, expiresAt:iso(clock()+LIMITS.draftDays*DAY), submittedAt:null, step:1,
      input:{ website:str(i.website, 500), facebook:str(i.facebook, 300), instagram:str(i.instagram, 300), name:str(i.name, 140), city:str(i.city, 80), offline:!!i.offline },
      connections:{ facebook:null, google:null }, import:null, importState:null,
      card:{ name:null, address:{ street:null, postal:null, city:null, country:null }, flag:'', geo:null, phone:null, email:null, website:null, fb:null, ig:null, lang:'pl', strengths:[], lead:null, about:[], facts:{}, f:{}, plan:null, photos:[] },
      fields:{}, reviewed:{}, pinMovedM:0, geoStart:null, pinFarOk:false, removedStrengths:{}, photoOrder:null, photoRights:false, photoConsent:false,
      verification:{ method:null, status:'none', detail:'' }, manual:{ phone:'', where:'', photo:null }, duplicateAnswers:{}, history:[], decision:null, fixFields:[], fixStart:null, resend:null, escalation:null, undo:null, demo:null };
  }

  /* obecna karta obiektu z danych portalu (do przejęcia i porównania) */
  function cardFromVenue(objId){
    const o = objById(objId); if(!o) return null;
    const C = (W.AUFGUSS_VENUE_CONTENT||{})[objId] || {}, F = (W.AUFGUSS_VENUE_FEATURES||{})[objId] || {}, P = (W.AUFGUSS_DAYPLANS_VENUES||{})[objId];
    const card = blank({}).card, factKey = Object.fromEntries(Object.entries(FACT).map(([k,n])=>[n,k]));
    const vals = { name:o.name, city:o.city, country:o.country, geo:{ lat:o.lat, lng:o.lng }, website:o.website, address:C.address, phone:C.phone, email:C.email, fb:C.fb || (isFb(o.website) ? o.website : null), ig:C.ig, lead:C.lead, about:C.about, plan:P, photos:(C.photos||[]).map(p=>({ ...p, use:true })) };
    (C.facts||[]).forEach(([n, v])=>{ if(factKey[n]) vals[factKey[n]] = v; });
    Object.entries(F.f||{}).forEach(([k, v])=>{ vals['f.'+k] = v; });
    const fields = {}, src = (C.src||F.src||[])[0] || null;
    for(const [k, raw] of Object.entries(vals)){ const v = cleanValue(k, raw); if(isEmpty(k, v)) continue; writeCard(card, k, v); fields[k] = { source:'portal', url:src, quote:'', confidence:'high' }; }
    const last = approvedSubs().filter(s=>s.venueId===o.id && maySee(s, who())).pop(); // dane karty nie mają listy atutów; prowadzący dostaje ją z ostatniego przyjętego zgłoszenia
    if(!approvedSubs().some(s=>s.venueId===o.id) && Array.isArray(C.strengths) && C.strengths.length){ // atuty, które są na karcie w plikach portalu; te z cudzego zgłoszenia zostają u tego, kto je napisał
      card.strengths = cleanStrengths(C.strengths.map((x, i)=>({ id:'s'+(i+1), title:(x||{}).title, why:(x||{}).text }))); if(card.strengths.length) ['strengths', ...card.strengths.map(x=>'strengths.'+x.id)].forEach(k=>{ fields[k] = { source:'portal', url:src, quote:'', confidence:'high' }; });
      card.strengths.forEach(x=>{ const y = C.strengths.find(z=>sameTitle((z||{}).title, x.title)), ph = y && Number.isInteger(y.photo) ? (C.photos||[])[y.photo] : null, p = ph && card.photos.find(q=>q.src===imgSrc(ph.src)); if(p && !p.strength) p.strength = x.id; }); }
    if(last && last.card.strengths.length){ card.strengths = clone(last.card.strengths); ['strengths', ...card.strengths.map(x=>'strengths.'+x.id)].forEach(k=>{ fields[k] = { source:'portal', url:src, quote:'', confidence:'high' }; });
      card.photos.forEach(p=>{ const q = last.card.photos.find(x=>x.src===p.src); if(q && q.strength) p.strength = q.strength; }); }
    if(o.flag) card.flag = o.flag;
    return { card, fields };
  }

  const inList = (want, v) => want==null || [].concat(want).map(String).includes(String(v));
  function list(filter){
    const f = filter || {}, v = who();
    return Object.values(read().items).filter(s => maySee(s, v)).filter(s => typeof f==='function' ? f(clone(s)) : inList(f.status, s.status) && inList(f.type, s.type) && inList(f.venueId, s.venueId) && inList(f.id, s.id)
      && inList(f.country, (s.card.address||{}).country) && (f.email==null || s.owner.email.toLowerCase()===String(f.email).toLowerCase())).map(clone).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  }
  const get = id => take(id);
  function create(data){
    const d = data || {}; read();
    const s = blank(d); while(mem.items[s.id]) s.id = rid('sub_'); s.ownerKey = viewer().key;
    if(s.type==='claim'){ const c = cardFromVenue(s.venueId); if(!c) fail('no_venue', 'Nie znaleźliśmy tego obiektu na mapie. Odśwież stronę i wybierz go jeszcze raz.');
      s.card = c.card; s.fields = c.fields; s.geoStart = c.card.geo ? { ...c.card.geo, source:'portal' } : null; }
    else s.venueId = null;
    if(isObj(d.demo)) s.demo = clone(d.demo);
    hist(s, 'owner', s.type==='claim' ? 'Rozpoczęto przejęcie wizytówki' : 'Utworzono szkic');
    return commit(s, 'create');
  }
  const WHOLE = new Set(['import','importState','plan','geo','geoStart','photos','about','strengths','decision','history','demo','escalation']);
  function merge(dst, patch){ for(const [k, v] of Object.entries(patch)){ if(v===undefined) continue; dst[k] = isObj(v) && isObj(dst[k]) && !WHOLE.has(k) ? merge({ ...dst[k] }, v) : clone(v); } return dst; }
  const CONTENT = ['type','venueId','owner','input','connections','import','card','fields','reviewed','pinMovedM','geoStart','pinFarOk','photoRights','photoConsent','verification','manual','duplicateAnswers','step'];
  function save(id, patch){
    const s = take(id), p = isObj(patch) ? { ...patch } : {}; if(!s) return null;
    delete p.id; delete p.createdAt; delete p.updatedAt; delete p.expiresAt; delete p.history; delete p.decision; delete p.before; delete p.submittedAt; delete p.undo; delete p.removedStrengths; delete p.photoOrder; delete p.ownerKey; delete p.fixStart; delete p.resend; delete p.heldId;
    if('status' in p && p.status!==s.status) fail('bad_transition', 'Stanu zgłoszenia nie zmienia się przez save(). Użyj startImport, startVerification, submit, decide albo reopen.');
    delete p.status;
    if(!canEdit(s) && CONTENT.some(k=>k in p && !same(p[k], s[k]))) fail('locked', s.status==='pending' ? 'Zgłoszenie czeka na decyzję. Żeby je zmienić, najpierw je wycofaj.' : 'Tego zgłoszenia nie można już zmieniać.');
    if(p.verification && p.verification.status && !['none',s.verification.status].includes(p.verification.status)) fail('use_verification', 'Potwierdzenie obiektu ustawiają tylko startVerification() i confirmCode().');
    if(p.card && p.card.photos){ p.card = { ...p.card, photos:cleanPhotos(p.card.photos) }; checkPhotos(id, p.card.photos); noteOrder(s, p.card.photos); }
    if(p.card && 'strengths' in p.card) p.card = { ...p.card, strengths:cleanStrengths(p.card.strengths) };
    if('fixFields' in p) p.fixFields = cleanFix(p.fixFields);
    merge(s, p); if(p.card){ s.card = cleanCard(s.card); arrange(s); }
    return commit(s, 'save', !Object.keys(p).some(k=>k!=='step' && CONTENT.includes(k))); // samo otwarcie kreatora (step) nie odbiera administratorowi cofnięcia decyzji
  }
  function remove(id){ read(); if(!mem.items[id]) return false; delete mem.items[id]; write(); dropPanelData(); emit('remove', id); return true; }
  function reopen(id){ const s = take(id); if(!s || !['expired','rejected','pending'].includes(s.status)) return null; const was = s.status; move(s, 'draft'); hist(s, 'owner', was==='pending' ? 'Wycofano zgłoszenie do poprawek' : 'Wznowiono szkic'); return commit(s, 'status'); }
  function log(id, e){ const s = take(id); if(!s) return null; hist(s, (e||{}).who||'system', str((e||{}).what, 160)||'', str((e||{}).note, 1000)||''); const o = keep(s); emit('save', id); return clone(o); }

  /* ───────── zmiana pola ───────── */
  function setField(id, key, value, meta){
    if(!isKey(key)) fail('bad_key', `Nieznane pole karty: ${key}`);
    const s = take(id); if(!s) return null;
    if(!canEdit(s)) fail('locked', 'Tego zgłoszenia nie można teraz zmieniać.');
    let v = cleanValue(key, value);
    const blankIn = isEmpty(key, value) || (typeof value==='string' && !value.trim()) || (Array.isArray(value) && !value.length);
    if(isEmpty(key, v) && !blankIn) fail('bad_value', badValue(key));
    if(isEmpty(key, v)) v = null;
    if(key==='photos' && v) checkPhotos(id, v);
    if(key==='strengths' && !isEmpty(key, value) && !Array.isArray(value)) fail('bad_value', 'Atuty zapisujemy jako listę, a nie jeden tekst.');
    if(key==='strengths' && Array.isArray(value) && value.length>LIMITS.strengths) fail('strengths_full', strengthsFull());
    const src = isObj(meta) && SOURCES[meta.source] ? meta.source : 'owner', old = readCard(s.card, key);
    const start = key==='geo' && src!=='owner';
    if(!start && (same(v, old) || (v==null && isEmpty(key, old) && !(s.fields[key]||{}).cleared && !s.fields[key]))) return clone(s);
    if(key==='photos') noteOrder(s, v||[]);
    if(key==='strengths') ownList(s, v||[]);
    writeCard(s.card, key, v);
    s.fields[key] = src==='owner' ? { source:'owner', url:null, quote:'', confidence:'high' } : cleanMeta({ confidence:'medium', ...meta });
    if(v==null){ if(src==='owner') s.fields[key].cleared = true; else delete s.fields[key]; }
    if(key==='geo'){ if(!v){ s.pinMovedM = 0; } else { if(start || !s.geoStart) s.geoStart = { ...v, source:src }; s.pinMovedM = distance(s.geoStart, v) || 0; } if(start || s.pinMovedM<=LIMITS.pinM) s.pinFarOk = false; }
    if(key==='photos' || key==='strengths') arrange(s);
    return commit(s);
  }
  const badValue = key => ({ website:'To nie wygląda na adres strony. Wpisz go tak: https://twojastrona.pl', fb:'Wklej pełny adres strony na Facebooku, np. https://www.facebook.com/twojobiekt', ig:'Wpisz nazwę profilu (@nazwa) albo pełny adres na Instagramie.',
    email:'To nie wygląda na adres e-mail. Sprawdź, czy jest w nim znak @.', geo:'Nie udało się odczytać położenia pinezki. Ustaw ją jeszcze raz na mapie.', plan:'Plan nie ma żadnego seansu z godziną. Dodaj co najmniej jeden, np. 18:00.', saunas:'Wpisz liczbę saun, np. 3.' }[key] || `Nieprawidłowa wartość pola „${fieldLabel(key)}”.`);

  /* ───────── atuty (projekt, rozdz. 8a) ─────────
     Kolejność listy = ważność. Zdjęcie główne to zdjęcie pierwszego atutu, który je ma: dlatego zdjęcia na karcie układają się same w kolejności
     atutów, dopóki właściciel nie przestawi ich ręcznie (photoOrder 'manual'). */
  const OWN = () => ({ source:'owner', url:null, quote:'', confidence:'high' });
  const strengthsFull = () => `Lista mieści ${LIMITS.strengths} atutów. Usuń najsłabszy, żeby dodać nowy.`, photosLimit = () => `Na karcie mieści się ${LIMITS.cardPhotos} zdjęć. Zdejmij jedno, żeby pokazać kolejne.`;
  const strengthPhoto = (sub, sid) => used(sub.card).find(p=>p.strength===sid) || null;
  const onCard = l => (l||[]).filter(p=>p.use!==false);
  function strengthGaps(sub){ // atuty bez zdjęcia na karcie; photo = zdjęcie przypisane, ale odłożone poza kartę
    return ((sub.card||{}).strengths||[]).filter(x=>!strengthPhoto(sub, x.id)).map(x=>({ id:x.id, title:x.title, lookFor:x.lookFor||'', photo:((sub.card.photos||[]).find(p=>p.strength===x.id)||{}).key||null }));
  }
  function arrange(s){
    const ids = s.card.strengths.map(x=>x.id); s.card.photos.forEach(p=>{ if(p.strength && !ids.includes(p.strength)) p.strength = null; });
    const on = onCard(s.card.photos), first = ids.map(i=>on.find(p=>p.strength===i)).filter(Boolean), want = [...first, ...on.filter(p=>!first.includes(p))];
    if(same(on.map(p=>p.key), want.map(p=>p.key))) s.photoOrder = null;
    else if(s.photoOrder!=='manual') s.card.photos = [...want, ...s.card.photos.filter(p=>p.use===false)];
  }
  function noteOrder(s, next){ // limit zdjęć na karcie i rozpoznanie, że właściciel sam zmienił kolejność
    const a = onCard(s.card.photos).map(p=>p.key), b = onCard(next).map(p=>p.key); if(b.length>LIMITS.cardPhotos && b.length>a.length) fail('photos_limit', photosLimit());
    if(!same(a.filter(k=>b.includes(k)), b.filter(k=>a.includes(k)))) s.photoOrder = 'manual';
  }
  function freeSid(s, taken){ // numer, którego jeszcze nie było (także w usuniętych), żeby pochodzenie i zdjęcia nigdy nie trafiły do innego atutu
    const all = [...s.card.strengths.map(x=>x.id), ...Object.keys(s.removedStrengths||{}), ...Object.keys(s.fields).map(k=>k.startsWith('strengths.') ? strengthKey(k) : null), ...(taken||[])];
    return 's' + (Math.max(0, ...all.map(x=>Number((/^s(\d{1,6})$/.exec(x||'')||[])[1])||0)) + 1);
  }
  const strengthMeta = (s, sid) => s.fields['strengths.'+sid] || {};
  function ownStrength(s, sid, oldTitle){ const m = strengthMeta(s, sid), was = m.was || (m.source && m.source!=='owner' ? oldTitle : ''); s.fields['strengths.'+sid] = { ...OWN(), ...(was ? { was } : {}) }; }
  function stash(s, sid){ // usunięty atut pamiętamy: do cofnięcia i po to, żeby ponowny import go nie przywrócił
    const at = s.card.strengths.findIndex(x=>x.id===sid), R = s.removedStrengths; R[sid] = { item:s.card.strengths[at], at, meta:strengthMeta(s, sid), photos:s.card.photos.filter(p=>p.strength===sid).map(p=>p.key) };
    delete s.fields['strengths.'+sid]; const old = Object.keys(R); if(old.length>20) delete R[old[0]];
  }
  function ownList(s, list){ // cała lista od właściciela (setField): niezmienione atuty zachowują pochodzenie
    s.card.strengths.forEach(x=>{ if(!list.some(y=>y.id===x.id)) stash(s, x.id); });
    list.forEach(y=>{ const x = strengthOf(s.card, y.id); delete s.removedStrengths[y.id]; if(!x || x.title!==y.title || x.why!==y.why) ownStrength(s, y.id, x ? x.title : ''); });
  }
  function openCard(id){ const s = take(id); if(s && !canEdit(s)) fail('locked', 'Tego zgłoszenia nie można teraz zmieniać.'); return s; }
  const needStrength = (s, sid) => strengthOf(s.card, sid) || fail('no_strength', 'Tego atutu nie ma już na liście.');
  function checkTitle(s, title, sid){ if(!title) fail('bad_value', 'Napisz, co jest tym atutem. Wystarczy kilka słów, np. „Sauna z widokiem na jezioro”.'); if(s.card.strengths.some(x=>x.id!==sid && sameTitle(x.title, title))) fail('bad_value', 'Ten atut już jest na liście.'); }
  const doneList = s => { s.fields.strengths = { ...OWN(), ...(s.card.strengths.length ? {} : { cleared:true }) }; arrange(s); return commit(s); };
  function addStrength(id, d){
    const s = openCard(id); if(!s) return null; const c = cleanStrength(isObj(d) ? d : { title:d }); checkTitle(s, c.title);
    if(s.card.strengths.length>=LIMITS.strengths) fail('strengths_full', strengthsFull());
    const sid = freeSid(s); s.card.strengths.push({ id:sid, ...c }); s.fields['strengths.'+sid] = OWN(); return doneList(s);
  }
  function setStrength(id, sid, patch){
    const s = openCard(id); if(!s) return null; const x = needStrength(s, sid), p = isObj(patch) ? patch : {}, c = cleanStrength({ ...x, ...p }); checkTitle(s, c.title, sid);
    const text = c.title!==x.title || c.why!==x.why; if(!text && c.lookFor===x.lookFor) return clone(s);
    if(text) ownStrength(s, sid, x.title); Object.assign(x, c); return text ? doneList(s) : commit(s); // sama podpowiedź do zdjęcia nie zmienia pochodzenia
  }
  function moveStrength(id, sid, dir){
    const s = openCard(id); if(!s) return null; const L = s.card.strengths, i = L.indexOf(needStrength(s, sid)), j = i + (Number(dir)<0 ? -1 : 1); if(j<0 || j>=L.length) return clone(s);
    [L[i], L[j]] = [L[j], L[i]]; return doneList(s);
  }
  function removeStrength(id, sid){ const s = openCard(id); if(!s) return null; const x = needStrength(s, sid); stash(s, sid); s.card.strengths = s.card.strengths.filter(y=>y!==x); return doneList(s); }
  function restoreStrength(id, sid){
    const s = openCard(id); if(!s) return null; const r = s.removedStrengths[sid]; if(!isObj(r) || !isObj(r.item)) return clone(s); checkTitle(s, r.item.title); if(s.card.strengths.length>=LIMITS.strengths) fail('strengths_full', strengthsFull());
    s.card.strengths.splice(Math.min(r.at, s.card.strengths.length), 0, r.item); s.fields['strengths.'+sid] = isObj(r.meta) && r.meta.source ? r.meta : OWN(); s.card.photos.forEach(p=>{ if(!p.strength && (r.photos||[]).includes(p.key)) p.strength = sid; });
    delete s.removedStrengths[sid]; return doneList(s);
  }
  function setPhotoStrength(id, key, sid){
    const s = openCard(id); if(!s) return null; const p = s.card.photos.find(x=>x.key===key) || fail('no_photo', 'Tego zdjęcia nie ma już w zgłoszeniu.'), to = sid ? needStrength(s, sid).id : null, show = !!to && p.use===false;
    if(p.strength===to && !show) return clone(s);
    if(show && onCard(s.card.photos).length>=LIMITS.cardPhotos) fail('photos_limit', photosLimit());
    p.strength = to; if(show) p.use = true; // zdjęcie atutu ma być widoczne na karcie
    if(show || (s.fields.photos||{}).source!=='portal') s.fields.photos = OWN(); // samo przypisanie zdjęć, które już są w portalu, nie wymaga nowych zgód
    arrange(s); return commit(s);
  }
  const shortTitle = x => { const h = x.title.split(/:\s/)[0]; return x.title.length<=60 ? x.title : h.length<=60 ? h : ''; };
  // atuty z importu: nowa lista zastępuje poprzednią, a po zmianach właściciela tylko dokłada to, czego nie zna. Zwraca { id z importu: id w zgłoszeniu }
  function applyStrengths(s, list, F){
    const inc = cleanStrengths(list), map = {}; if(!inc.length) return map;
    const cur = s.card.strengths, mine = (s.fields.strengths||{}).source==='owner', gone = Object.values(s.removedStrengths).filter(r=>isObj(r) && isObj(r.item)), next = mine ? cur : [], busy = new Set([...cur.map(x=>x.id), ...Object.keys(s.removedStrengths)]);
    const isSame = (x, title, m) => sameTitle(x.title, title) || sameTitle((m||{}).was, title);
    for(const x of inc){
      const old = cur.find(y=>isSame(y, x.title, strengthMeta(s, y.id))), meta = () => cleanMeta(F['strengths.'+x.id]);
      if(old){ map[x.id] = old.id; if(strengthMeta(s, old.id).source!=='owner'){ Object.assign(old, { why:x.why, lookFor:x.lookFor }); s.fields['strengths.'+old.id] = meta(); } if(!mine) next.push(old); continue; }
      if(mine && (gone.some(r=>isSame(r.item, x.title, r.meta)) || next.length>=LIMITS.strengths)) continue;
      const id = busy.has(x.id) ? freeSid(s, [...busy, ...inc.map(y=>y.id)]) : x.id; busy.add(id); map[x.id] = id; next.push({ ...x, id }); s.fields['strengths.'+id] = meta();
    }
    if(!mine){ // poprzednie propozycje znikają, chyba że właściciel przypisał im zdjęcie
      cur.filter(x=>!next.includes(x)).forEach(x=>{ if(next.length<LIMITS.strengths && (s.fields.photos||{}).source==='owner' && s.card.photos.some(p=>p.strength===x.id)) next.push(x); else delete s.fields['strengths.'+x.id]; });
      const M = next.map(x=>strengthMeta(s, x.id)), worst = ['low','medium','high'].find(c=>M.some(m=>m.confidence===c)) || 'low'; s.fields.strengths = { ...M[0], quote:'', confidence:worst }; delete s.fields.strengths.was; }
    s.card.strengths = next; return map;
  }
  function importPhotos(list, map){ // najwyżej jedna propozycja na atut i nie więcej, niż mieści karta
    const seen = new Set(); let n = 0;
    return cleanPhotos(list).map(p=>{ p.strength = map[p.strength] || null; if(p.use && ((p.strength && seen.has(p.strength)) || n>=LIMITS.cardPhotos)){ p.use = false; delete p.suggested; } if(p.use){ n++; if(p.strength) seen.add(p.strength); } return p; });
  }

  /* ───────── zdjęcia właściciela ───────── */
  const dataSize = l => (l||[]).reduce((n, p)=>n + (/^data:/.test(p.src||'') ? p.src.length : 0) + (/^data:/.test(p.srcS||'') ? p.srcS.length : 0), 0);
  const photosUsed = exceptId => Object.values(read().items).reduce((n, s)=>n + (s.id===exceptId ? 0 : dataSize(s.card.photos)) + dataSize([(s.manual||{}).photo||{}]), 0);
  const photosSize = () => ({ used:photosUsed(), limit:LIMITS.photosBytes });
  const PHOTOS_FULL = 'Zdjęcia zajęły już całe miejsce w tej przeglądarce (około 3 MB). Usuń któreś z wgranych zdjęć i spróbuj jeszcze raz.';
  function checkPhotos(id, l){ if(dataSize(l) && photosUsed(id) + dataSize(l) > LIMITS.photosBytes && dataSize(l) > dataSize(((mem.items[id]||{}).card||{}).photos)) fail('photos_full', PHOTOS_FULL); }
  async function shrink(file){ // → {src, w, h}; EXIF (obrót) uwzględnia przeglądarka
    const url = W.URL.createObjectURL(file);
    try{
      const img = await new Promise((ok, no)=>{ const i = new W.Image(); i.onload = ()=>ok(i); i.onerror = ()=>no(new Error('unreadable')); i.src = url; });
      const k = Math.min(1, LIMITS.photoPx/Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth*k)), h = Math.max(1, Math.round(img.naturalHeight*k));
      const c = W.document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      let src = ''; for(const q of [.8, .68, .55]){ src = c.toDataURL('image/webp', q); if(!/^data:image\/webp/.test(src)) src = c.toDataURL('image/jpeg', q); if(src.length < 420*1024) break; }
      return { src, w, h };
    } finally { W.URL.revokeObjectURL(url); }
  }
  async function readPhoto(id, file){ // wspólne dla zdjęć karty i zdjęcia szyldu: { s, r } albo { bad: gotowa odpowiedź }
    const no = (code, msg) => ({ bad:{ ok:false, code, msg } }), LOCKED = 'Tego zgłoszenia nie można teraz zmieniać.', s0 = take(id);
    if(!s0) return no('not_found', 'Nie znaleźliśmy tego szkicu.'); if(!canEdit(s0)) return no('locked', LOCKED);
    if(!file || !/^image\/(?!svg)/.test(file.type||'')) return no('not_image', 'To nie jest zdjęcie. Wybierz plik JPG, PNG albo WebP.');
    let r; if(far){ r = await far.upload(file, id); if(!r.ok) return no(r.code||'upload', r.msg); const s = take(id); return s && canEdit(s) ? { s, r } : no('locked', LOCKED); }
    try{ r = file.dataURL ? { src:file.dataURL, w:file.w, h:file.h } : await shrink(file); }catch(e){ r = null; }
    if(!r || !okImg(r.src)) return no('unreadable', 'Nie udało się otworzyć tego zdjęcia. Zapisz je jako JPG i wgraj jeszcze raz.');
    const s = take(id); if(!s || !canEdit(s)) return no('locked', LOCKED); if(photosUsed() + r.src.length > LIMITS.photosBytes) return no('photos_full', PHOTOS_FULL);
    return { s, r };
  }
  function storePhoto(id, s){ // gdy przeglądarka nie ma już miejsca, wracamy do stanu sprzed dodania
    const prev = mem.items[id]; commit(s); if(!(dirty && problem && problem.code==='full')) return null;
    mem.items[id] = prev; write(); emit('save', id); return { ok:false, code:'photos_full', msg:PHOTOS_FULL };
  }
  async function addPhoto(id, file, opts){
    const { s, r, bad } = await readPhoto(id, file); if(bad) return bad;
    const x = strengthOf(s.card, (opts||{}).strength), cap = x ? shortTitle(x) : '', old = x && (opts||{}).replace ? strengthPhoto(s, x.id) : null, room = !!old || onCard(s.card.photos).length<LIMITS.cardPhotos;
    const photo = { key:rid('own'), src:r.src, ...(r.srcS ? { srcS:r.srcS } : {}), w:r.w, h:r.h, page:'', alt:cap, cap, pos:'50% 50%', posM:'50% 50%', strength:x ? x.id : null, use:room, own:true };
    if(old){ old.use = false; s.card.photos.splice(s.card.photos.indexOf(old), 0, photo); } else s.card.photos.push(photo); // wymiana: nowe wchodzi na miejsce starego, a stare czeka poza kartą
    s.fields.photos = OWN(); arrange(s); const full = storePhoto(id, s); if(full) return full;
    return { ok:true, photo:clone(photo), ...(!room ? { msg:`Zdjęcie jest zapisane, ale nie na karcie. ${photosLimit()}` } : r.warn ? { msg:r.warn } : {}) };
  }
  async function addProof(id, file){ // zdjęcie szyldu albo wejścia do sprawdzenia przez administratora; nie trafia na kartę
    const { s, r, bad } = await readPhoto(id, file); if(bad) return bad;
    s.manual.photo = { src:r.src, w:r.w, h:r.h }; return storePhoto(id, s) || { ok:true, photo:clone(s.manual.photo) };
  }
  function setPhotoCaption(id, key, v){ // podpis czyta też czytnik ekranu, więc zmienia oba teksty; podpis zdjęcia, które już jest w portalu, nie wymaga nowych zgód
    const s = openCard(id); if(!s) return null; const p = s.card.photos.find(x=>x.key===key) || fail('no_photo', 'Tego zdjęcia nie ma już w zgłoszeniu.'), t = oneLine(v, 120); if(p.cap===t) return clone(s);
    p.cap = p.alt = t; if((s.fields.photos||{}).source!=='portal') s.fields.photos = OWN(); return commit(s);
  }
  const used = card => (card.photos||[]).filter(p=>p.use!==false && okImg(p.src));

  /* ───────── import ───────── */
  function applyTo(s, result){
    const R = isObj(result) ? result : {}, C = isObj(R.card) ? R.card : {}, F = isObj(R.fields) ? R.fields : {}, changed = new Set();
    const was = { strengths:clone(s.card.strengths), photos:clone(s.card.photos) }, keep = ['owner','portal'].includes((s.fields.photos||{}).source), found = importPhotos(C.photos, applyStrengths(s, C.strengths, F)); let askPools = false;
    for(const key of [...BASE_KEYS, ...Object.keys(isObj(C.f) ? C.f : {}).map(k=>'f.'+k)]){
      if(!isKey(key) || key==='strengths' || (s.fields[key]||{}).source==='owner') continue;
      if(key==='photos' && (s.fields.photos||{}).source==='portal') continue; // przejęcie: obecne zdjęcia zostają, nowe dokładamy niżej
      let v = key==='photos' ? found : cleanValue(key, readCard(C, key)), sure = true; if(isEmpty(key, v)) continue;
      if(key==='f.pools' && v===true && weakPools(F[key])){ askPools = true; if(s.fields[key] && s.fields[key].source!=='portal'){ writeCard(s.card, key, null); delete s.fields[key]; } continue; }
      if(key==='saunas'){ const x = splitSaunas(v); sure = !!x.n && !x.guess; if(x.n) v = joinSaunas(x.n, x.d); } // bez liczby albo z liczbą odgadniętą z opisu: do sprawdzenia
      if(key!=='photos' && !same(v, readCard(s.card, key))) changed.add(sectionOf(key));
      writeCard(s.card, key, v); s.fields[key] = cleanMeta(F[key]); if(!sure) s.fields[key].confidence = 'low';
      if(key==='geo'){ s.geoStart = { ...v, source:s.fields.geo.source }; s.pinMovedM = 0; }
    }
    if(keep && found.length){ // zdjęcia już wybrane: nowe dokładamy niezaznaczone
      const have = new Set(s.card.photos.map(p=>p.src)); s.card.photos = cleanPhotos([...s.card.photos, ...found.filter(p=>!have.has(p.src)).map(p=>({ ...p, use:false }))]); }
    arrange(s); if(!same(was.strengths, s.card.strengths)) changed.add('strengths'); if(!keep && !same(was.photos, s.card.photos)) changed.add('photos');
    if(!s.card.flag) s.card.flag = okFlag(C.flag); if(str(C.lang)) s.card.lang = okLang(C.lang);
    fillFromInput(s);
    changed.forEach(k=>{ delete s.reviewed[k]; });
    s.import = cleanImport(R); if(askPools && s.import.warnings.length<60) s.import.warnings.push({ code:'check_feature', field:'f.pools', msg:POOLS_ASK });
  }
  const weakPools = m => { const q = [toObj(m).quote, ...toArr(toObj(m).quotes)].map(x=>str(x, 400)).filter(Boolean).join(' '); return !!q && !POOLS_OK.test(q); }; // bez cytatu nie ma czego oceniać
  function fillFromInput(s){ // czego nie znalazł import, bierzemy z pierwszego kroku (to wpisał właściciel)
    const i = s.input;
    for(const [key, raw] of [['name',i.name],['city',i.city],['website',i.website],['fb',i.facebook],['ig',i.instagram]]){
      if(s.fields[key] || !isEmpty(key, readCard(s.card, key))) continue;
      const v = cleanValue(key, raw); if(isEmpty(key, v)) continue; writeCard(s.card, key, v); s.fields[key] = { source:'owner', url:null, quote:'', confidence:'high' }; }
  }
  function finishImport(s, st){ const back = (s.importState||{}).back; s.importState = { ...(s.importState||{}), ...st, finishedAt:iso() }; if(s.status==='importing') move(s, back==='changes' ? 'changes' : 'draft'); }
  function applyImport(id, result){
    const s = take(id); if(!s) return null; if(!canEdit(s)) fail('locked', 'Tego zgłoszenia nie można teraz zmieniać.');
    if(!isObj(result) || !isObj(result.card)) fail('bad_import', 'Wynik importu jest niepełny. Uruchom zbieranie informacji jeszcze raz.');
    applyTo(s, result);
    const n = Object.keys(isObj(result.fields) ? result.fields : {}).length, stt = ['done','partial','failed'].includes(result.status) ? result.status : 'done';
    finishImport(s, { status:stt, step:'done', label:'Gotowe', sources:cleanSources(result.sources), msg:'' });
    hist(s, 'system', stt==='failed' ? 'Import nie powiódł się' : 'Import zakończony', n ? `Uzupełnione pola: ${n}` : '');
    return commit(s, 'import');
  }
  const samples = () => (Array.isArray(W.AUFGUSS_IMPORT_SAMPLES) ? W.AUFGUSS_IMPORT_SAMPLES : []).filter(r=>isObj(r) && isObj(r.card) && isObj(r.demo));
  function sampleFor(input, key){
    const L = samples(); if(key) return L.find(r=>r.demo.key===key) || null;
    const i = input||{}, site = siteParts(i.website), adr = r => siteParts((r.input||{}).website || r.card.website || r.demo.host);
    if(site){ const exact = L.find(r=>{ const a = adr(r); return a && a.host===site.host && a.path===site.path; }); if(exact) return exact;
      const loose = L.filter(r=>{ const a = adr(r); return a && registrable(a.host)===registrable(site.host); }).filter(r=>siteKind(i.website, { skipIds:[r.demo.pretendMissing] }).kind!=='chain'); if(loose.length) return loose[0]; return null; }
    const fb = socialKey(i.facebook), ig = socialKey(i.instagram);
    if(fb || ig){ const r = L.find(x=>(fb && fb===socialKey(x.card.fb)) || (ig && ig===socialKey(x.card.ig))); if(r) return r; }
    return null;
  }
  const SRC0 = [['website','website'],['facebook','facebook'],['instagram','instagram'],['google_profile',null]];
  const STEP = { queued:'Czekamy w kolejce', start:'Zaczynamy', fetch:'Czytamy stronę obiektu', discover:'Czytamy stronę obiektu', website:'Czytamy stronę obiektu', structured:'Szukamy adresu i godzin', ai:'Układamy informacje w kartę', select:'Wybieramy fragmenty o saunach', facts:'Układamy informacje w kartę', extract:'Układamy informacje w kartę', describe:'Piszemy krótki opis', plan:'Odczytujemy plan ceremonii', photos:'Wybieramy zdjęcia', done:'Gotowe' };
  const stepLabel = s => STEP[s] || 'Zbieramy informacje';
  function progress(id, st){ const s = take(id); if(!s || s.status!=='importing') return false; s.importState = { ...(s.importState||{}), ...st }; commit(s, 'import'); return true; }
  function failImport(id, status, msg){ const s = take(id); if(!s) return null; fillFromInput(s); finishImport(s, { status, step:'done', label:'', msg }); hist(s, 'system', status==='failed' ? 'Import nie powiódł się' : 'Import pominięty', msg); return commit(s, 'import'); }
  const isLocal = () => { const h = (W.location||{}).hostname || ''; return h==='localhost' || h==='127.0.0.1' || h==='[::1]'; };
  async function call(path, opts, ms){
    const c = typeof AbortController!=='undefined' ? new AbortController() : null, t = c ? setTimeout(()=>c.abort(), ms) : null;
    try{ const r = await W.fetch(config.server + path, { ...(opts||{}), ...(c ? { signal:c.signal } : {}) }); const j = await r.json().catch(()=>null); return { ok:r.ok, status:r.status, data:j }; }
    catch(e){ return { ok:false, status:0, data:null }; } finally { if(t) clearTimeout(t); }
  }
  // Pytamy program na tym komputerze tylko z localhost: na opublikowanej stronie przeglądarka pokazałaby gościowi okno o dostęp do sieci lokalnej.
  async function serverReady(){ if(!config.server || !isLocal() || typeof W.fetch!=='function') return false; const r = await call('/health', {}, config.healthTimeoutMs); return !!(r.ok && r.data && r.data.ok); }
  function photoUrls(res, job){ const base = `${config.server}/imports/${encodeURIComponent(job)}/photos/`, fix = s => typeof s!=='string' || /^(https?:|data:)/i.test(s) || s.startsWith('../') ? s : s.startsWith('/imports/') ? config.server+s : base+encodeURIComponent(s.split(/[\\/]/).pop());
    const r = clone(res); if(isObj(r.card) && Array.isArray(r.card.photos)) r.card.photos.forEach(p=>{ if(isObj(p)){ p.src = fix(p.src); if(p.srcS) p.srcS = fix(p.srcS); } }); return r; }

  async function runServer(id, jobId){
    if(!jobId){
      const s = take(id), i = s.input;
      const r = await call('/imports', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ website:safeUrl(i.website), facebook:socialUrl(i.facebook,'fb'), instagram:socialUrl(i.instagram,'ig'), name:i.name, city:i.city, targetLang:'pl' }) }, 15000);
      if(!r.ok || !r.data || !r.data.id) return failImport(id, 'failed', r.status===429 || r.status===503 ? 'Program importu ma teraz pełną kolejkę. Spróbuj za kilka minut.' : 'Nie udało się uruchomić importu. Sprawdź adres strony i spróbuj jeszcze raz.');
      jobId = String(r.data.id); progress(id, { jobId });
    }
    const until = clock() + config.maxWaitMs; let misses = 0;
    while(clock() < until){
      const r = await call(`/imports/${encodeURIComponent(jobId)}`, {}, 15000);
      if(r.status===404 || (!r.ok && ++misses>4)) return failImport(id, 'failed', 'Straciliśmy połączenie z programem importu. Uruchom zbieranie informacji jeszcze raz.');
      if(r.ok && r.data){ misses = 0; const d = r.data;
        if(['done','partial','failed'].includes(d.status)){ if(isObj(d.result) && isObj(d.result.card)) return applyImport(id, photoUrls(d.result, jobId)); return failImport(id, 'failed', 'Nie udało się przeczytać tej strony. Uzupełnij kartę ręcznie albo spróbuj później.'); }
        if(!progress(id, { step:d.step||d.status, label:stepLabel(d.step||d.status), ...(Array.isArray(d.sources) ? { sources:cleanSources(d.sources) } : {}) })) return take(id); }
      await wait(config.pollMs);
    }
    return failImport(id, 'failed', 'Import trwa zbyt długo. Uzupełnij kartę ręcznie albo spróbuj później.');
  }
  async function runSample(id, smp){
    const src = clone(smp.sources||[]), web = src.find(x=>x.id==='website'), pages = web ? (web.pages||[]) : [], ms = config.sampleStepMs;
    const s = take(id); if(!s) return null; s.demo = { key:smp.demo.key||null, title:smp.demo.title||'', note:smp.demo.note||'', host:smp.demo.host||'', pretendMissing:smp.demo.pretendMissing!=null ? smp.demo.pretendMissing : null }; if(smp.demo.osm) s.demo.osm = clone(smp.demo.osm); commit(s, 'import');
    const show = (n, status) => src.map(x=>x.id==='website' ? { ...x, status, code:null, pages:pages.slice(0, n) } : x);
    for(let i=0; i<=pages.length; i++){ if(!progress(id, { step:'fetch', label:stepLabel('fetch'), sources:show(i, 'reading') })) return take(id); await wait(ms); }
    for(const step of pages.length ? ['facts','photos'] : []){ if(!progress(id, { step, label:stepLabel(step), sources:src })) return take(id); await wait(ms); }
    const cur = take(id); if(!cur || cur.status!=='importing') return cur;
    const r = clone(smp); delete r.demo; return applyImport(id, r);
  }
  function startImport(id, opts){
    if(active.has(id)) return active.get(id);
    const o = opts||{};
    const p = (async ()=>{
      const s = take(id); if(!s) return null;
      if(s.status==='importing' && s.importState && s.importState.jobId && await serverReady()) return runServer(id, s.importState.jobId); // powrót na stronę w trakcie importu
      const back = s.status==='importing' ? (s.importState||{}).back||'draft' : s.status==='changes' ? 'changes' : 'draft', i = s.input;
      if(s.status!=='importing') move(s, 'importing');
      s.importState = { mode:null, status:'running', step:'start', label:stepLabel('start'), msg:'', back, startedAt:iso(), sources:SRC0.map(([sid, k])=>({ id:sid, url:k ? i[k]||null : null, status:k && i[k] ? (k==='website' ? 'waiting' : 'not_connected') : k ? 'not_given' : 'not_connected', code:null, pages:[] })) };
      hist(s, 'system', 'Rozpoczęto zbieranie informacji'); commit(s, 'import');
      if(i.offline || !(i.website || i.facebook || i.instagram || o.sample)) return failImport(id, 'skipped', 'Nie podano adresu strony ani profilu, więc kartę uzupełnisz ręcznie.');
      if(!o.sample && await serverReady()){ progress(id, { mode:'server' }); return runServer(id); }
      const smp = sampleFor(i, o.sample);
      progress(id, { mode:'sample' });
      return smp ? runSample(id, smp) : failImport(id, 'no_sample', 'Wersja pokazowa czyta tylko przykładowe strony. Wybierz jeden z przykładów albo uzupełnij kartę ręcznie.');
    })().finally(()=>active.delete(id));
    active.set(id, p); return p;
  }

  /* ───────── sieć obiektów: właściciel wskazuje swoją lokalizację i czytamy ją od nowa ───────── */
  const locationsOf = sub => (((sub.import||{}).sources||[]).find(x=>x.id==='website')||{}).locations;
  const locations = sub => cleanPlaces(locationsOf(sub));
  // miejscowość z nazwy albo adresu podstrony („Saunia LETMO Brno”, /letmo-brno/): tylko taka, którą portal już zna; obiekt z tą samą stroną wie to na pewno
  function townOf(x){
    const a = siteParts(x.url), o = a && objects().find(y=>{ const b = siteParts(y.website); return b && b.host===a.host && b.path===a.path; }); if(o) return { city:o.city, country:o.country };
    const t = ` ${norm(x.title)} ${norm((a||{}).path)} `; let best = null, len = 0; objects().forEach(y=>{ cityNames(y.city, y.country).forEach(c=>{ if(c.length>2 && c.length>len && t.includes(` ${c} `)){ best = { city:y.city, country:y.country }; len = c.length; } }); }); return best;
  }
  async function useLocation(id, url){
    const s = openCard(id); if(!s) return null; if(s.status==='importing') fail('busy', 'Poczekaj, aż skończymy czytać stronę.');
    const u = safeUrl(url), a = siteParts(u), L = locations(s), pick = a && L.find(x=>{ const b = siteParts(x.url); return b.host===a.host && b.path===a.path; });
    if(!a || !(pick || registrable(a.host)===registrable(hostOf(s.input.website||s.card.website)))) fail('bad_value', 'Wybierz lokalizację z listy albo wklej adres jej podstrony.');
    // to, co przeczytaliśmy ze wspólnej strony sieci, dotyczy innych miejsc: zostają tylko dane właściciela i obecnej karty
    const mine = m => ['owner','portal'].includes((m||{}).source);
    s.card.strengths = s.card.strengths.filter(x=>mine(strengthMeta(s, x.id))); if(s.type!=='claim') s.card.photos = s.card.photos.filter(p=>p.own);
    if(!mine(s.fields.strengths) && !s.card.strengths.length) delete s.fields.strengths; if(!s.card.photos.length) delete s.fields.photos;
    for(const k of Object.keys(s.fields)){ if(mine(s.fields[k]) || k==='strengths' || k==='photos') continue; if(!k.startsWith('strengths.')) writeCard(s.card, k, null); delete s.fields[k]; if(k==='geo'){ s.geoStart = null; s.pinMovedM = 0; s.pinFarOk = false; } }
    s.input.website = u; s.card.website = u; s.fields.website = OWN(); s.import = null; s.reviewed = {}; arrange(s);
    // wskazany obiekt przestaje być przykładem, który czytaliśmy ze wspólnej strony: nazwa próbki i „udawany brak” dotyczyły innego miejsca
    if(s.demo) s.demo = isSeed(s) ? { ...s.demo, key:null, title:'', host:'', pretendMissing:null, osm:null } : null;
    if(pick){ const t = townOf(pick), put1 = (k, v) => { if(!v || !isEmpty(k, readCard(s.card, k))) return; writeCard(s.card, k, v); s.fields[k] = { source:'page', url:u, quote:pick.title, confidence:'medium' }; }; put1('name', pick.title); if(t){ put1('city', t.city); put1('country', t.country); } } // od razu widać, który to obiekt; import może to jeszcze doprecyzować
    hist(s, 'owner', 'Wybrano lokalizację', pick ? pick.title : u); commit(s);
    return startImport(id);
  }
  // pinezka zapisana na stronie zwykłym tekstem: propozycja, nie wartość. Przyjęcie: setField(id, 'geo', {lat,lng}, {source:'page', url, quote})
  // always:true zwraca ją także wtedy, gdy pinezka już stoi (ekran sam ocenia, czy warto ją pokazać: distanceM = odległość od obecnej)
  function suggestedGeo(sub, opts){ const g = ((sub.import||{}).suggest||{}).geo, now = (sub.card||{}).geo; if(!okGeo(g) || (now && !(opts||{}).always)) return null;
    return { ...cleanValue('geo', g), url:/^https?:/i.test(g.url||'') ? safeUrl(g.url) : null, quote:str(g.quote, 200)||'', distanceM:now ? distance(now, g) : null }; }

  /* ───────── braki i sekcje ───────── */
  function missing(sub){
    const imp = ((sub.import||{}).missing||[]).filter(isKey), base = ['name','geo','city','country','strengths'], empty = k => isEmpty(k, k==='photos' ? used(sub.card) : readCard(sub.card, k));
    const top = ((sub.card||{}).strengths||[]).slice(0, 2).map(x=>x.id), gaps = strengthGaps(sub).filter(g=>top.includes(g.id)).map(g=>'photo:'+g.id); // zdjęcia dwóch najważniejszych atutów
    return [...base.filter(empty), ...gaps, ...[...new Set([...imp, ...MISSING])].filter(k=>!base.includes(k) && empty(k))];
  }
  function sectionState(sub, sid){
    const sec = SECTIONS.find(x=>x.id===sid); if(!sec) return null;
    const filled = [], empty = [], toCheck = [];
    sec.fields.forEach(k=>{ if(isEmpty(k, readCard(sub.card, k))) empty.push(k); else { filled.push(k); if(k==='strengths' ? sub.card.strengths.some(x=>strengthMeta(sub, x.id).source!=='owner') : (sub.fields[k]||{}).source!=='owner') toCheck.push(k); } });
    return { id:sec.id, name:sec.name, filled, empty, toCheck, reviewed:!!sub.reviewed[sid] };
  }
  /* Uwagi z importu dla właściciela. Kod wskazuje, czego dotyczą; nieznany kod pokazujemy tak samo. Uwaga jest aktualna, dopóki pole wygląda tak, jak zostawił je import,
     a właściciel nie oznaczył sekcji jako sprawdzonej. */
  const NOTE_ALL = ['site_blocked','site_partial','no_text','chain','ai_off','budget']; // o całej stronie, więc nad sekcjami
  const NOTE_OWN = /_differs$|^(site_error|not_a_website|bad_facebook|bad_instagram|contact_removed)$/; // dotyczą także tego, co właściciel sam podał w kroku 1
  const INPUT_OF = { name:'name', city:'city', website:'website', fb:'facebook', ig:'instagram' };
  function noteLive(sub, w){
    const k = w.field, sec = sectionState(sub, sectionOf(k)); if(sec && sec.reviewed) return false; if(strengthKey(k)) return true;
    const now = readCard(sub.card, k), left = readCard(sub.import.card || blank({}).card, k), had = !isEmpty(k, left);
    if(w.code==='check_feature') return isEmpty(k, now) && !(sub.fields[k]||{}).cleared; // pytanie o cechę czeka, aż ktoś ją zaznaczy
    if(isEmpty(k, now)) return !had && !(sub.fields[k]||{}).cleared; // właściciel wyczyścił pole: uwaga nie ma już czego dotyczyć
    if(k==='photos' || k==='strengths') return had; // listy się układa i uzupełnia: uwaga zostaje do sprawdzenia sekcji
    if(NOTE_OWN.test(w.code)) return same(now, left) || (INPUT_OF[k] ? same(now, cleanValue(k, sub.input[INPUT_OF[k]])) : false);
    return had && same(now, left) && (sub.fields[k]||{}).source!=='owner';
  }
  function importNotes(sub){
    return ((sub.import||{}).warnings||[]).filter(w=>w && w.msg && w.code!=='chain_pick_location').map(w=>({ code:w.code, field:w.field||null, section:!w.field || NOTE_ALL.includes(w.code) ? null : sectionOf(w.field), msg:w.msg }))
      .filter(n=>!n.section || noteLive(sub, n));
  }

  /* ───────── duble ───────── */
  const GENERIC = new Set('sauna saunas sauny saun saunowa saunowy saunowe saunove saunovy saunapark saunarium saunaria saunadorf saunawelt saunaland saunaworld spa wellness hotel hotelu resort aquapark aqua park parku wodny wodne centrum center centre zentrum terme termy term terma therme thermen thermal bad bath baths bathhouse svet swiat strefa world und and the der die das la le of w we i a z na nad pod by oy klub club residence basen baseny basenow przyklad beach relax'.split(' '));
  function lev1(a, b){ // czy różnią się najwyżej jedną literą
    if(Math.abs(a.length-b.length)>1) return false; let i = 0, j = 0, d = 0;
    while(i<a.length && j<b.length){ if(a[i]===b[j]){ i++; j++; continue; } if(++d>1) return false; if(a.length>b.length) i++; else if(b.length>a.length) j++; else { i++; j++; } }
    return d + (a.length-i) + (b.length-j) <= 1;
  }
  function nameSim(a, b){
    const A = norm(a).split(' ').filter(Boolean), B = norm(b).split(' ').filter(Boolean); if(!A.length || !B.length) return 0;
    if(A.join(' ')===B.join(' ')) return 1;
    const x = [...new Set(A.filter(t=>!GENERIC.has(t)))], y = [...new Set(B.filter(t=>!GENERIC.has(t)))]; if(!x.length || !y.length) return 0; // same słowa ogólne („Sauna Spa”) nic nie mówią
    const left = [...y]; let m = 0;
    x.forEach(t=>{ const i = left.findIndex(u=>u===t || (Math.min(u.length, t.length)>=5 && (lev1(u, t) || u.startsWith(t) || t.startsWith(u)))); if(i>=0){ m++; left.splice(i, 1); } });
    return 2*m/(x.length+y.length);
  }
  function siteHit(mine, other, single){ // 'strong' ten sam adres, 'weak' ta sama domena, null brak
    if(!mine || !other || mine.host!==other.host) return null;
    if(under(mine.host, ['facebook.com','instagram.com'])) return null; // profile porównujemy osobno (numer strony jest w parametrach)
    if(mine.path===other.path) return 'strong';
    if(under(mine.host, PLATFORMS)) return null;
    if(single) return 'weak';
    return mine.path && other.path && (mine.path.startsWith(other.path+'/') || other.path.startsWith(mine.path+'/')) ? 'weak' : null;
  }
  function duplicates(q){
    const o = q || {}, skip = new Set([].concat(o.exceptId==null ? [] : o.exceptId, o.pretendMissing==null ? [] : o.pretendMissing).map(String));
    const L = objects().filter(x=>!skip.has(String(x.id))), site = siteParts(o.website), geo = okGeo(o.geo) ? o.geo : null, city = cityKey(o.city, o.country), fb = socialKey(isFb(o.website) ? o.website : o.fb), CT = W.AUFGUSS_VENUE_CONTENT||{};
    const single = !!site && !CHAINS.has(registrable(site.host)) && objects().filter(x=>hostOf(x.website)===site.host).length===1, out = [];
    L.forEach(x=>{
      const dist = geo ? distance(geo, x) : null, sim = o.name ? nameSim(o.name, x.name) : 0, hits = [];
      const w = (fb && (socialKey(isFb(x.website) ? x.website : '')===fb || socialKey((CT[x.id]||{}).fb)===fb) ? 'strong' : null) || siteHit(site, siteParts(x.website), single);
      if(w) hits.push({ reason:'website', strength:w });
      if(dist!=null && dist < LIMITS.nearM) hits.push({ reason:'near', strength:sim>=.5 ? 'strong' : 'weak' });
      const around = dist!=null ? dist<=3000 : city ? cityKey(x.city, x.country)===city : true;
      if((sim>=.66 && around) || (sim>=.99 && (dist==null || dist<=50000))) hits.push({ reason:'name', strength:'weak' });
      if(!hits.length) return;
      hits.sort((a,b)=>(a.strength==='strong'?0:1)-(b.strength==='strong'?0:1));
      out.push({ obj:clone(x), reason:hits[0].reason, strength:hits[0].strength, distanceM:dist });
    });
    return out.sort((a,b)=>(a.strength==='strong'?0:1)-(b.strength==='strong'?0:1) || (a.distanceM==null?1e9:a.distanceM)-(b.distanceM==null?1e9:b.distanceM));
  }
  const siteOf = sub => sub.card.website || sub.input.website || '';
  const pretend = sub => (sub.demo||{}).pretendMissing!=null ? [sub.demo.pretendMissing] : [];
  const duplicatesOf = sub => duplicates({ name:sub.card.name || sub.input.name, geo:sub.card.geo, website:siteOf(sub), fb:sub.card.fb || sub.input.facebook, city:(sub.card.address||{}).city || sub.input.city, exceptId:sub.venueId, pretendMissing:pretend(sub) });
  function answerDuplicate(id, objId, answer){ const s = take(id), o = objById(objId); if(!s) return null; if(!canEdit(s)) fail('locked', 'Tego zgłoszenia nie można teraz zmieniać.'); s.duplicateAnswers[objId] = answer==='same' ? 'same' : 'other';
    hist(s, 'owner', answer==='same' ? 'Wskazano ten sam obiekt' : 'Zaznaczono, że to inny obiekt', o ? o.name : ''); return commit(s); }

  /* ───────── weryfikacja (projekt, rozdz. 6) ─────────
     Dowodem są dane, które już znamy. Przy przejęciu porównujemy WYŁĄCZNIE z AUFGUSS_OBJECTS / AUFGUSS_VENUE_CONTENT. */
  const METHODS = { domain_email:'E-mail w domenie obiektu', facebook:'Strona obiektu na Facebooku', contact_code:'Kod na adres kontaktowy obiektu', manual:'Sprawdzenie przez administratora' };
  // ta sama osoba to to samo konto albo ten sam e-mail: właściciel poprawia swoją kartę także po zmianie adresu
  const isManaged = sub => sub.venueId!=null && Object.values(read().items).some(s=>s.id!==sub.id && s.status==='approved' && s.venueId===sub.venueId && !(s.ownerKey && s.ownerKey===sub.ownerKey) && s.owner.email.toLowerCase()!==String(sub.owner.email||'').toLowerCase());
  // adres kontaktowy, któremu wolno zaufać: tylko z importu (nie wpisany ręcznie) i tylko ze strony `site`
  function contactMail(sub, site){
    const I = sub.import || {}, mail = (I.card||{}).email, m = (I.fields||{}).email || {};
    if(!mailDomain(mail) || !['structured','page'].includes(m.source)) return null;
    const a = hostOf(m.url), b = hostOf(site); return a && b && (under(b, BUILDERS) ? a===b : registrable(a)===registrable(b)) ? mail : null;
  }
  function verifyOptions(sub){
    const claim = sub.type==='claim', obj = claim ? objById(sub.venueId) : null, C = claim ? (W.AUFGUSS_VENUE_CONTENT||{})[sub.venueId]||{} : {};
    const base = claim ? (sub.before ? sub.before.website : (obj||{}).website) || '' : siteOf(sub), city = claim ? (obj||{}).city : (sub.card.address||{}).city;
    const K = siteKind(base, { city, skipIds:sub.venueId!=null ? [sub.venueId, ...pretend(sub)] : pretend(sub) }), mail = sub.owner.email, md = mailDomain(mail);
    const R = {}; const no = (m, why, x) => { R[m] = { method:m, available:false, why, ...(x||{}) }; }, yes = (m, why, x) => { R[m] = { method:m, available:true, why, ...(x||{}) }; };
    const known = claim ? 'zapisanej w portalu' : 'podanej w zgłoszeniu';

    // powody, dla których decyduje tylko człowiek
    let only = '';
    if(claim && !obj) only = 'Nie znaleźliśmy tego obiektu na mapie.';
    else if(claim && isManaged(sub)) only = 'Tą wizytówką zarządza już ktoś inny. Administrator wyjaśni, kto powinien ją prowadzić.';
    else if(claim){ const other = [sub.input.website, sub.card.website].filter(Boolean).find(u=>{ const a = siteParts(u), b = siteParts(base); return !b || !a || (K.kind==='own' ? registrable(a.host)!==registrable(b.host) : a.host!==b.host); });
      if(other) only = `Podana strona (${hostOf(other) || other}) jest inna niż ta w portalu${hostOf(base) ? ` (${hostOf(base)})` : ''}. Zgłoszenie sprawdzi administrator.`; }
    if(!only && K.kind==='chain') only = `Strona ${K.domain} obsługuje kilka obiektów, więc zgłoszenie sprawdzi administrator.`;
    if(!only && K.kind==='municipal') only = K.guess ? `Adres ${K.domain} brzmi jak nazwa miejscowości, więc może należeć do gminy. Jeśli to strona Twojego obiektu, wyślij zgłoszenie: administrator potwierdzi to ręcznie.` : `Strona ${K.domain} należy do miasta albo gminy, więc zgłoszenie sprawdzi administrator.`;

    if(only) ['domain_email','facebook','contact_code'].forEach(m=>no(m, only));
    else {
      // 1. e-mail w domenie obiektu
      if(K.kind==='none') no('domain_email', claim ? 'W portalu nie ma strony www tego obiektu.' : 'Obiekt nie ma podanej strony www.');
      else if(K.kind==='platform' || K.kind==='builder') no('domain_email', `Adres ${K.host} należy do serwisu, a nie do obiektu, więc e-mail go nie potwierdzi.`);
      else if(!md) no('domain_email', `Wpisz swój adres kończący się na @${K.domain}. Wyślemy na niego kod.`, { domain:K.domain });
      else if(isFreeMail(md)) no('domain_email', `Twój e-mail jest w darmowej poczcie (${md}). Potrzebny jest adres w domenie ${K.domain}.`, { domain:K.domain });
      else if(registrable(md)!==K.domain) no('domain_email', `Twój e-mail jest w domenie ${md}, a strona obiektu to ${K.domain}.`, { domain:K.domain });
      else yes('domain_email', `Twój e-mail jest w domenie strony obiektu (${K.domain}). Wyślemy na niego kod.`, { domain:K.domain, masked:maskEmail(mail) });

      // 2. strona obiektu na Facebooku
      const fb = claim ? C.fb || (isFb(base) ? base : '') : sub.card.fb || socialUrl(sub.input.facebook, 'fb') || (isFb(base) ? base : ''), fk = socialKey(fb);
      const shared = fk && Object.entries(W.AUFGUSS_VENUE_CONTENT||{}).some(([i, c])=>String(i)!==String(sub.venueId) && !pretend(sub).map(String).includes(i) && socialKey(c.fb)===fk);
      const web = ((sub.import||{}).sources||[]).find(x=>x.id==='website'), read_ = web && ['ok','partial'].includes(web.status), linked = socialKey(((sub.import||{}).card||{}).fb);
      if(!fk) no('facebook', claim ? 'W portalu nie ma zapisanej strony obiektu na Facebooku.' : 'Nie podano strony obiektu na Facebooku.');
      else if(shared) no('facebook', 'Ta strona na Facebooku jest wspólna dla kilku obiektów.');
      else if(!claim && read_ && linked!==fk) no('facebook', 'Strona obiektu nie prowadzi do tego profilu na Facebooku, więc nie możemy na nim polegać.');
      else yes('facebook', `Zaloguj się kontem, które ma pełne uprawnienia do strony ${known} (facebook.com/${fk}). Sama rola moderatora albo redaktora nie wystarczy.`, { page:fb });

      // 3. kod na adres kontaktowy ze strony obiektu
      const cm = K.kind==='platform' || K.kind==='none' ? null : contactMail(sub, base);
      if(cm) yes('contact_code', `Wyślemy kod na adres kontaktowy ze strony obiektu: ${maskEmail(cm)}.`, { masked:maskEmail(cm) });
      else no('contact_code', K.kind==='none' || K.kind==='platform' ? 'Obiekt nie ma własnej strony z adresem kontaktowym.' : 'Na stronie obiektu nie znaleźliśmy adresu e-mail.');
    }
    yes('manual', 'Poszukamy numeru obiektu w publicznych źródłach i zadzwonimy. Zwykle trwa to dłużej niż kod.');
    return ['domain_email','facebook','contact_code','manual'].map(m=>R[m]);
  }
  function startVerification(id, method){
    const s = take(id); if(!s) return { ok:false, msg:'Nie znaleźliśmy tego szkicu.' };
    if(!['draft','verifying','changes'].includes(s.status)) return { ok:false, msg:'Tego zgłoszenia nie można teraz potwierdzać.' };
    const o = verifyOptions(s).find(x=>x.method===method); if(!o) return { ok:false, msg:'Nieznany sposób potwierdzenia.' };
    if(!o.available) return { ok:false, msg:o.why };
    if(method==='manual'){
      const why = verifyOptions(s).filter(x=>!x.available).map(x=>x.why)[0] || '';
      s.verification = { method, status:'manual', detail:why }; hist(s, 'owner', 'Poproszono o sprawdzenie przez administratora', why); commit(s, 'status'); return { ok:true, msg:'Administrator sprawdzi zgłoszenie po jego wysłaniu.' };
    }
    if(method==='facebook'){
      const page = ((s.connections||{}).facebook||{}).page; if(!page) return { ok:false, msg:'Najpierw połącz konto z Facebookiem i wybierz stronę obiektu.' };
      if(socialKey(page)!==socialKey(o.page)) return { ok:false, msg:`Połączona strona to nie jest strona ${s.type==='claim' ? 'zapisana w portalu' : 'podana w zgłoszeniu'} (${o.page}).` };
      s.verification = { method, status:'confirmed', detail:o.page, at:iso() }; if(s.status!=='verifying') move(s, 'verifying'); hist(s, 'system', 'Potwierdzono przez stronę na Facebooku', o.page); commit(s, 'status'); return { ok:true, msg:'Potwierdzone. Zarządzasz stroną obiektu na Facebooku.' };
    }
    const venue = s.type==='claim' ? 'v'+s.venueId : hostOf(siteOf(s)) || s.id, me = s.owner.email.toLowerCase(), recent = mem.codes.filter(c=>Date.parse(c.at) > clock()-DAY);
    if(recent.filter(c=>c.venue===venue).length>=LIMITS.codesPerVenue || (me && recent.filter(c=>c.who===me).length>=LIMITS.codesPerAccount)) return { ok:false, msg:'Wysłaliśmy już dziś maksymalną liczbę kodów. Spróbuj jutro albo poproś o sprawdzenie przez administratora.' };
    mem.codes = [...recent, { at:iso(), venue, who:me }];
    s.verification = { method, status:'sent', detail:o.masked, sentAt:iso(), attempts:0 }; if(s.status!=='verifying') move(s, 'verifying'); hist(s, 'system', 'Wysłano kod (symulacja)', o.masked); commit(s, 'status');
    return { ok:true, masked:o.masked, demoCode:DEMO_CODE, msg:`Kod poszedł na ${o.masked}. ${DEMO_CODE_NOTE}` };
  }
  function confirmCode(id, code){
    const s = take(id); if(!s) return { ok:false, msg:'Nie znaleźliśmy tego szkicu.' };
    const v = s.verification; if(v.status==='confirmed') return { ok:true, msg:'Obiekt jest już potwierdzony.' };
    if(v.status!=='sent' || s.status!=='verifying') return { ok:false, msg:'Najpierw wyślij kod.' };
    if((v.attempts||0) >= LIMITS.codeAttempts) return { ok:false, msg:'Za dużo prób. Wyślij nowy kod.' };
    if(String(code||'').replace(/\s/g,'')!==DEMO_CODE){ v.attempts = (v.attempts||0)+1; commit(s); return { ok:false, msg:v.attempts>=LIMITS.codeAttempts ? 'Za dużo prób. Wyślij nowy kod.' : 'Ten kod się nie zgadza. Sprawdź go i wpisz jeszcze raz.' }; }
    s.verification = { method:v.method, status:'confirmed', detail:v.detail, at:iso() }; hist(s, 'system', 'Potwierdzono obiekt', `${METHODS[v.method]}: ${v.detail}`); commit(s, 'status');
    return { ok:true, msg:'Potwierdzone. Możesz wysłać zgłoszenie.' };
  }

  /* ───────── wysłanie i decyzja ───────── */
  function validate(sub){
    const e = [], add = (field, msg) => e.push({ field, msg }), c = sub.card, v = sub.verification || {};
    if(!str(c.name) || c.name.trim().length<2) add('name', 'Wpisz nazwę obiektu.');
    if(!okGeo(c.geo)) add('geo', 'Ustaw pinezkę na wejściu do strefy saun.');
    if(!(c.address||{}).country) add('country', 'Wybierz kraj. Od niego zależy, kto sprawdzi zgłoszenie.');
    if(used(c).length && (sub.fields.photos||{}).source!=='portal'){ /* zdjęć już opublikowanych w portalu nie potwierdzamy drugi raz */ if(!sub.photoRights) add('photoRights', 'Potwierdź, że masz prawo do publikacji tych zdjęć.'); if(!sub.photoConsent) add('photoConsent', 'Potwierdź, że osoby rozpoznawalne na zdjęciach zgodziły się na publikację.'); }
    if(!mailDomain(sub.owner.email)) add('owner.email', 'Podaj swój e-mail. Na ten adres napiszemy o decyzji.');
    if(v.status==='manual' && !okPhone((sub.manual||{}).phone)) add('manual.phone', 'Podaj swój telefon. Zadzwonimy, jeśli nie znajdziemy numeru obiektu.');
    if(!['confirmed','manual'].includes(v.status)) add('verification', v.status==='sent' ? 'Wpisz kod, który wysłaliśmy, albo wybierz inny sposób potwierdzenia.' : 'Potwierdź, że reprezentujesz obiekt.');
    else if(v.status==='confirmed' && !(verifyOptions(sub).find(x=>x.method===v.method)||{}).available) add('verification', 'Po potwierdzeniu zmieniła się strona, profil albo e-mail. Potwierdź obiekt jeszcze raz.');
    return e;
  }
  const okPhone = v => { const n = (String(v||'').match(/\d/g)||[]).length; return n>=7 && n<=15; };

  /* „Do poprawy”: przy decyzji zapisujemy odcisk wskazanych pól i całej karty, więc wiadomo, co zgłaszający naprawdę zmienił */
  const isSentBack = s => canEdit(s) && (s.decision||{}).result==='changes';
  function stamp(s, k){
    let v = k==='verification' ? [s.verification.method, s.verification.status, s.manual, s.owner.email] : readCard(s.card, k);
    if(k==='photos') v = onCard(v).map(p=>[p.key, p.cap, p.strength]); else if(k.startsWith('photo:')) v = v && [v.key, v.cap];
    const t = JSON.stringify(v==null ? null : v); let h = 0; for(let i=0; i<t.length; i++) h = (h*31 + t.charCodeAt(i))|0; return `${t.length}.${h}`;
  }
  const stampAll = s => { const t = [...BASE_KEYS, ...Object.keys(s.card.f||{}).sort().map(k=>'f.'+k), 'verification'].map(k=>stamp(s, k)).join(); let h = 0; for(let i=0; i<t.length; i++) h = (h*31 + t.charCodeAt(i))|0; return `${t.length}.${h}`; };
  const fixBase = s => ({ at:s.decision.at, all:stampAll(s), v:Object.fromEntries(s.fixFields.map(k=>[k, stamp(s, k)])) });
  const cleanResend = r => isObj(r) && okDate(r.at, null) ? { at:okDate(r.at, null), any:!!r.any, note:text(r.note, 1000), fields:toArr(r.fields).filter(x=>isObj(x) && cleanFix([x.key]).length).slice(0, 80).map(x=>({ key:x.key, changed:!!x.changed })) } : null;
  function fixState(sub){ // null, gdy zgłoszenie nie czeka na poprawki
    if(!sub || !isSentBack(sub)) return null; const b = sub.fixStart||{}, items = sub.fixFields.map(key=>({ key, changed:!!(b.v||{})[key] && b.v[key]!==stamp(sub, key) })), any = !!b.all && b.all!==stampAll(sub);
    return { items, left:items.filter(x=>!x.changed).map(x=>x.key), any, ready:items.length ? items.every(x=>x.changed) : any };
  }
  function submit(id, opts){
    const s = take(id); if(!s) return { ok:false, errors:[{ field:'status', msg:'Nie znaleźliśmy tego szkicu.' }] };
    if(!['draft','verifying','changes'].includes(s.status)) return { ok:false, errors:[{ field:'status', msg:s.status==='pending' ? 'Zgłoszenie jest już wysłane.' : s.status==='importing' ? 'Poczekaj, aż zbierzemy informacje.' : 'Tego zgłoszenia nie można wysłać.' }] };
    const errors = validate(s); if(errors.length) return { ok:false, errors };
    const fx = fixState(s), why = str((opts||{}).note, 1000) || '';
    if(fx && !fx.ready && !why) return { ok:false, errors:[{ field:'fix', keys:fx.left, msg:fx.left.length ? `Nie zmieniono: ${fx.left.map(k=>low(fieldLabel(k, s))).join(', ')}. Uzupełnij albo napisz, dlaczego zostaje tak, jak jest.` : 'Od decyzji nic się tu nie zmieniło. Popraw kartę albo napisz, dlaczego zostaje tak, jak jest.' }] };
    if(fx) s.resend = { at:iso(), any:fx.any, note:fx.ready ? '' : why, fields:fx.items };
    move(s, 'pending'); s.submittedAt = iso(); s.decision = null; s.fixFields = []; s.fixStart = null; hist(s, 'owner', fx ? 'Wysłano ponownie' : 'Wysłano do akceptacji', [METHODS[s.verification.method], fx && !fx.ready ? `Wyjaśnienie: ${why}` : ''].filter(Boolean).join('. ')); commit(s, 'status');
    return { ok:true, errors:[] };
  }
  const low = t => /^(Facebook|Instagram|E-mail)/.test(t) ? t : t.replace(/^./, x=>x.toLowerCase());
  // poza polami karty administrator może wskazać samo potwierdzenie obiektu ('verification', krok 5 kreatora)
  const cleanFix = l => [...new Set((Array.isArray(l) ? l : []).filter(k=>typeof k==='string' && (isKey(k) || strengthKey(k) || k==='verification')))].slice(0, 80);
  const DECIDED = { approved:'Przyjęto zgłoszenie', changes:'Odesłano do poprawy', rejected:'Odrzucono zgłoszenie' };
  function decide(id, d){
    const s = take(id), o = d || {}, bad = (field, msg) => ({ ok:false, errors:[{ field, msg }] }); if(!s) return bad('status', 'Nie znaleźliśmy tego zgłoszenia.');
    if(!['approved','changes','rejected'].includes(o.result)) return bad('result', 'Wybierz decyzję.');
    if(s.status!=='pending') return bad('status', 'To zgłoszenie nie czeka na decyzję.');
    const note = str(o.note, 2000) || ''; if(o.result!=='approved' && !note) return bad('note', o.result==='changes' ? 'Napisz, co zgłaszający ma poprawić.' : 'Napisz uzasadnienie. Zgłaszający je zobaczy.');
    const by = str(o.by, 120) || 'Administrator', back = { decision:clone(s.decision), verification:clone(s.verification), venueId:s.venueId, before:s.before ? clone(s.before) : null, fixFields:clone(s.fixFields), resend:clone(s.resend) };
    if(o.result==='approved'){
      if(s.type==='claim'){ const b = cardFromVenue(s.venueId); if(!b) return bad('venueId', 'Obiektu nie ma już na mapie.'); s.before = b.card; }
      else { s.venueId = okNumber(s.heldId) || mem.nextId++; delete s.heldId; }
      if(s.verification.status==='manual'){ s.verification = { ...s.verification, status:'confirmed', detail:'Sprawdzone przez administratora', at:iso() }; }
    }
    move(s, o.result); s.decision = { by, at:iso(), result:o.result, note };
    s.fixFields = o.result!=='changes' ? [] : Array.isArray(o.fields) ? cleanFix(o.fields) : s.fixFields;
    hist(s, 'admin', DECIDED[o.result], note); if(s.fixFields.length) s.history[s.history.length-1].fields = clone(s.fixFields); s.undo = back; s.resend = null; s.fixStart = o.result==='changes' ? fixBase(s) : null; commit(s, 'status', true);
    return { ok:true, errors:[] };
  }
  // ile milisekund zostało na cofnięcie ostatniej decyzji (0 = nie można)
  const undoLeft = sub => { const d = (sub||{}).decision; return d && sub.undo && sub.status===d.result ? Math.max(0, Date.parse(d.at) + LIMITS.undoMs - clock()) : 0; };
  function undoDecide(id, by){
    const s = take(id), bad = msg => ({ ok:false, errors:[{ field:'status', msg }] }); if(!s) return bad('Nie znaleźliśmy tego zgłoszenia.');
    const d = s.decision; if(!d) return bad(s.status==='pending' ? 'To zgłoszenie nadal czeka na decyzję.' : 'Nie ma decyzji do cofnięcia.');
    if(!s.undo || s.status!==d.result) return bad(d.result==='approved' ? 'Tej decyzji nie można już cofnąć.' : 'Zgłaszający już zaczął poprawki, więc tej decyzji nie można cofnąć.');
    if(!undoLeft(s)) return bad(`Minęło ${LIMITS.undoMs/60e3} minut od decyzji, więc nie można jej już cofnąć.`);
    const u = s.undo, shown = s.venueId, e = [...s.history].reverse().find(h=>h.who==='admin' && h.what===DECIDED[d.result]);
    if(e) e.what += ' (cofnięte)'; // żeby nikt nie uznał, że zgłoszenie wróciło już raz z poprawkami
    Object.assign(s, { status:'pending', decision:u.decision||null, verification:u.verification||s.verification, venueId:u.venueId==null ? null : u.venueId, fixFields:cleanFix(u.fixFields), fixStart:null, resend:u.resend||null, undo:null }); if(u.before) s.before = u.before; else delete s.before;
    if(d.result==='approved' && s.type!=='claim') s.heldId = shown; // numer czeka na to zgłoszenie, żadne inne go nie dostanie
    hist(s, 'admin', `Cofnięto decyzję: ${DECIDED[d.result].toLowerCase()}`, str(by, 120)||'Administrator'); commit(s, 'status', true);
    if(d.result==='approved') unput(shown);
    return { ok:true, errors:[] };
  }
  function escalate(id, d){ // sprawa sporna: decyduje administrator główny
    const s = take(id), o = d || {}, bad = (field, msg) => ({ ok:false, errors:[{ field, msg }] }); if(!s) return bad('status', 'Nie znaleźliśmy tego zgłoszenia.');
    if(s.status!=='pending') return bad('status', 'To zgłoszenie nie czeka na decyzję.'); if(s.escalation) return bad('status', 'Ta sprawa jest już u administratora głównego.');
    const reason = str(o.reason, 2000); if(!reason) return bad('reason', 'Napisz, co trzeba rozstrzygnąć.');
    s.escalation = { at:iso(), by:str(o.by, 120)||'Administrator', reason }; hist(s, 'admin', 'Przekazano administratorowi głównemu', reason); commit(s, 'status'); return { ok:true, errors:[] };
  }
  function clearEscalation(id, by){ const s = take(id); if(!s || !s.escalation) return { ok:false, errors:[{ field:'status', msg:'Ta sprawa nie jest przekazana.' }] }; s.escalation = null; hist(s, 'admin', 'Cofnięto przekazanie sprawy', str(by, 120)||''); commit(s, 'status'); return { ok:true, errors:[] }; }

  /* na co administrator ma zwrócić uwagę */
  function flags(sub){
    const out = [], add = (code, level, msg, x) => out.push({ code, level, msg, ...(x||{}) }), site = siteOf(sub), md = mailDomain(sub.owner.email), v = sub.verification||{};
    const K = siteKind(site, { city:(sub.card.address||{}).city, skipIds:sub.type==='claim' ? [sub.venueId] : [...pretend(sub), ...(sub.venueId!=null ? [sub.venueId] : [])] });
    if(md && ['own','municipal'].includes(K.kind) && registrable(md)!==K.domain) add('email_mismatch', isFreeMail(md) ? 'info' : 'warn', isFreeMail(md) ? `E-mail zgłaszającego jest w darmowej poczcie (${md}).` : `E-mail zgłaszającego (${md}) nie pasuje do strony obiektu (${K.domain}).`);
    if(v.status==='manual') add('manual', 'warn', 'Trzeba potwierdzić, że zgłaszający reprezentuje obiekt: telefon albo e-mail z publicznego źródła.');
    if(sub.type==='claim'){ const o = objById(sub.venueId), was = sub.before ? sub.before.website : (o||{}).website; if(was && site && hostOf(was)!==hostOf(site)) add('website_changed', 'warn', `Zgłaszający podał inną stronę (${hostOf(site)}) niż zapisana w portalu (${hostOf(was)}).`);
      if(isManaged(sub)) add('managed', 'warn', 'Tą wizytówką zarządza już ktoś inny.'); }
    const far = { distanceM:sub.pinMovedM };
    if(sub.pinMovedM>LIMITS.pinM && sub.pinFarOk) add('pin', 'warn', `Pinezka jest ${fmtM(sub.pinMovedM)} od adresu, ale zgłaszający potwierdził, że stoi dobrze. Sprawdź adres i miejsce na mapie.`, { ...far, confirmed:true, short:`Pinezka ${fmtM(sub.pinMovedM)} od adresu, potwierdzona przez zgłaszającego` });
    else if(sub.pinMovedM>LIMITS.pinM) add('pin', 'warn', `Pinezka jest ${fmtM(sub.pinMovedM)} od adresu, to więcej niż dozwolone 2 km.`, far);
    else if(sub.pinMovedM>=300) add('pin', sub.pinMovedM>=1000 ? 'warn' : 'info', `Zgłaszający przesunął pinezkę o ${fmtM(sub.pinMovedM)} od adresu.`, far);
    if(sub.type!=='claim') duplicatesOf(sub).forEach(d=>{ const a = sub.duplicateAnswers[d.obj.id], say = a==='other' ? ' Zgłaszający twierdzi, że to inny obiekt.' : '';
      add('duplicate', d.strength==='strong' || !a || (d.reason==='near' && d.distanceM<50) ? 'warn' : 'info', (d.reason==='website' ? `Ta sama strona www co ${d.obj.name}.` : d.reason==='near' ? `${fmtM(d.distanceM)} obok jest ${d.obj.name}.` : `Podobna nazwa: ${d.obj.name}${d.distanceM!=null ? `, ${fmtM(d.distanceM)} stąd` : ''}.`) + say); });
    if(K.kind==='chain') add('chain', 'info', `Domena ${K.domain} obsługuje kilka obiektów.`);
    if(K.kind==='municipal') add('municipal', 'info', `Domena ${K.domain} ${K.guess ? 'to nazwa miejscowości, może należeć do gminy' : 'należy do miasta albo gminy'}.`);
    if(((sub.import||{}).sources||[]).some(x=>x.id==='website' && x.status==='blocked')) add('site_blocked', 'info', 'Strona obiektu nie wpuszcza automatów, więc dane wpisał zgłaszający.');
    const main = (sub.card.strengths||[])[0]; if(main && !strengthPhoto(sub, main.id)) add('main_strength_no_photo', 'warn', `Główny atut bez zdjęcia: ${main.title}`.replace(/[.!]?$/, '.'), { short:'Główny atut bez zdjęcia', note:'To podpowiedź, nie powód odmowy.', strength:main.id });
    if(!used(sub.card).length) add('no_photos', 'info', 'Karta nie ma zdjęć.');
    if(!sub.card.lead && !(sub.card.about||[]).length) add('no_description', 'info', 'Karta nie ma opisu.');
    const un = SECTIONS.filter(x=>{ const st = sectionState(sub, x.id); return st.toCheck.some(k=>(sub.fields[k]||{}).source!=='portal') && !st.reviewed; }).map(x=>x.name); if(un.length) add('unreviewed', 'info', `Zgłaszający nie sprawdził sekcji: ${un.join(', ')}.`);
    return out.sort((a,b)=>(a.level==='warn'?0:1)-(b.level==='warn'?0:1));
  }
  const forCompare = (key, v) => key==='photos' ? (v||[]).filter(p=>p.use!==false).map(p=>[p.src, p.cap||'']) : key==='strengths' ? (v||[]).map(x=>[x.title, x.why||'']) : key==='plan' && v ? v.days : v;
  function compare(sub){
    if(!sub || sub.type!=='claim') return [];
    const base = sub.before || (cardFromVenue(sub.venueId)||{}).card || blank({}).card, out = [];
    [...BASE_KEYS, ...new Set([...Object.keys(base.f||{}), ...Object.keys(sub.card.f||{})].map(k=>'f.'+k))].forEach(key=>{
      const cur = readCard(base, key), prop = readCard(sub.card, key), e1 = isEmpty(key, cur), e2 = isEmpty(key, prop), m = sub.fields[key]||{};
      if(e1 && e2) return;
      const kind = e2 ? (m.cleared ? 'removed' : 'same') : e1 ? 'added' : same(forCompare(key, cur), forCompare(key, prop)) ? 'same' : 'changed', shown = e2 && !m.cleared ? cur : prop;
      out.push({ key, label:fieldLabel(key), current:e1 ? null : clone(cur), proposed:isEmpty(key, shown) ? null : clone(shown), currentText:formatField(key, cur), proposedText:formatField(key, shown), kind });
    });
    return out;
  }

  /* ───────── kształty dla karty obiektu i mapy ───────── */
  // karta wynikowa: przy przejęciu obecne dane + zmiany (pole świadomie wyczyszczone znika)
  function effective(sub){
    if(sub.type!=='claim') return sub.card;
    const b = sub.before || (cardFromVenue(sub.venueId)||{}).card; if(!b) return sub.card;
    const c = clone(b); [...BASE_KEYS, ...Object.keys(sub.card.f||{}).map(k=>'f.'+k), ...Object.keys(sub.fields).filter(k=>k.startsWith('f.'))].forEach(k=>{ const v = readCard(sub.card, k); if(!isEmpty(k, v)) writeCard(c, k, clone(v)); else if((sub.fields[k]||{}).cleared) writeCard(c, k, null); });
    if(sub.card.flag) c.flag = sub.card.flag; return c;
  }
  const shownId = sub => sub.venueId!=null ? sub.venueId : PREVIEW_ID;
  const cardDate = sub => String((sub.decision && sub.decision.result==='approved' ? sub.decision.at : sub.updatedAt) || '').slice(0, 10) || today();
  const sources = sub => [...new Set(Object.values(sub.fields).map(m=>m && m.url).filter(u=>/^https?:/.test(u||'')))].slice(0, 6);
  function toObject(sub){
    const c = effective(sub), a = c.address||{};
    return { id:shownId(sub), name:c.name || 'Obiekt bez nazwy', city:a.city||'', country:a.country||'', flag:c.flag || flagOf(a.country), lat:c.geo ? c.geo.lat : null, lng:c.geo ? c.geo.lng : null, tags:[], next:'Brak danych o wydarzeniach', website:c.website||'', submissionId:sub.id };
  }
  function toContent(sub){
    const c = effective(sub), o = { verified:cardDate(sub), by:'venue' };
    if(c.lead) o.lead = c.lead; if((c.about||[]).length) o.about = clone(c.about);
    const facts = Object.entries(FACT).filter(([k])=>(c.facts||{})[k]).map(([k, n])=>[n, c.facts[k]]); if(facts.length) o.facts = facts;
    ['fb','ig','phone','email'].forEach(k=>{ if(c[k]) o[k] = c[k]; }); if((c.address||{}).street || (c.address||{}).postal) o.address = { street:c.address.street, postal:c.address.postal };
    o.src = sources(sub);
    const ph = used(c).map(p=>({ src:p.src, srcS:p.srcS||p.src, w:p.w||1200, h:p.h||800, pos:p.pos, posM:p.posM, alt:p.alt, cap:p.cap, page:p.page })); if(ph.length) o.photos = ph;
    const st = (c.strengths||[]).map(x=>{ const i = used(c).findIndex(p=>p.strength===x.id); return { title:x.title, ...(x.why ? { text:x.why } : {}), ...(i>=0 ? { photo:i } : {}) }; }); if(st.length) o.strengths = st; // photo: numer w o.photos
    if(sub.cerText) o.ceremonyInfo = { text:sub.cerText, src:sub.cerSrc||'', ...(sub.cerUntil ? { until:sub.cerUntil } : {}) }; // zdanie o ceremoniach ma tylko karta z bazy
    return o;
  }
  function toFeatures(sub){
    const c = effective(sub), b = sub.type==='claim' ? (W.AUFGUSS_VENUE_FEATURES||{})[sub.venueId]||{} : {}, on = (c.f||{}).benefit_cards||[];
    return { ...clone(b), f:clone(c.f||{}), cards:Object.fromEntries(Object.entries(b.cards||{}).filter(([k])=>on.includes(k)).map(([k, v])=>[k, clone(v)])), src:sources(sub).slice(0, 4), verified:cardDate(sub), by:'venue', notes:'' };
  }
  function toPlan(sub){ const p = effective(sub).plan; if(!p) return null; const o = { base:clone(p.days), note:p.note||'', src:p.src||'', valid:p.valid||'', assign:false }; if(p.until) o.until = p.until; return o; }

  const original = new Map(); // dane strony sprzed pierwszego wpisu, do cofnięcia przyjęcia
  function unput(id){ // cofnięte przyjęcie: karta wraca do danych z plików (i do wcześniejszych przyjętych zmian tego obiektu)
    const b = original.get(id); if(!b) return; const O = W.AUFGUSS_OBJECTS, i = O.findIndex(x=>x.id===id), back = (T, v)=>{ if(!T) return; if(v===undefined) delete T[id]; else T[id] = v; };
    if(i>=0){ if(b.obj){ Object.keys(O[i]).forEach(k=>delete O[i][k]); Object.assign(O[i], b.obj); } else O.splice(i, 1); }
    back(W.AUFGUSS_VENUE_CONTENT, b.content); back(W.AUFGUSS_VENUE_FEATURES, b.features); back(W.AUFGUSS_DAYPLANS_VENUES, b.plan); original.delete(id);
    if(registered) approvedSubs().filter(s=>s.venueId===id).forEach(s=>put(clone(s)));
  }
  function put(sub){ // wpis do danych tej strony (w pamięci, nie w plikach)
    if(sub.venueId===DEMO_ID) demoVenue();
    const id = shownId(sub), O = W.AUFGUSS_OBJECTS = W.AUFGUSS_OBJECTS || [], o = toObject(sub), c = toContent(sub), f = toFeatures(sub), p = toPlan(sub), i = O.findIndex(x=>x.id===id);
    const CT = W.AUFGUSS_VENUE_CONTENT = W.AUFGUSS_VENUE_CONTENT || {}, FT = W.AUFGUSS_VENUE_FEATURES = W.AUFGUSS_VENUE_FEATURES || {}, P = W.AUFGUSS_DAYPLANS_VENUES = W.AUFGUSS_DAYPLANS_VENUES || {};
    if(!original.has(id)) original.set(id, { obj:i>=0 ? clone(O[i]) : null, content:clone(CT[id]), features:clone(FT[id]), plan:clone(P[id]) });
    const claim = sub.type==='claim', gone = k => (sub.fields[k]||{}).cleared;
    if(claim){ delete o.tags; delete o.next; } // tych pól zgłoszenie nie dotyczy
    if(i>=0) Object.assign(O[i], o); else O.push(o);
    if(claim){ // dopisujemy zmiany do obecnej karty; znika tylko to, co zgłaszający świadomie wyczyścił
      CT[id] = { ...(CT[id]||{}), ...c }; ['lead','about','fb','ig','phone','email','address','photos','strengths'].forEach(k=>{ if(gone(k) && !c[k]) delete CT[id][k]; }); if(sub.cerText==='') delete CT[id].ceremonyInfo;
      f.f = { ...((FT[id]||{}).f||{}), ...f.f }; Object.keys(f.f).forEach(k=>{ if(gone('f.'+k)) delete f.f[k]; });
    } else CT[id] = c;
    FT[id] = f;
    if(claim && p && P[id]){ if((sub.fields.plan||{}).source!=='portal') P[id] = { ...p, ...(P[id].special ? { special:P[id].special } : {}) }; } // plan bez zmian zostaje taki, jaki jest; nowy plan tygodnia nie kasuje świąt i innych dni wyjątkowych
    else if(p) P[id] = p; else if(!claim || gone('plan')) delete P[id];
    return id;
  }
  let registered = false;
  const approvedSubs = () => Object.values(read().items).filter(s=>s.status==='approved' && s.venueId!=null).sort((a,b)=>String((a.decision||{}).at).localeCompare(String((b.decision||{}).at)));
  function registerApproved(opts){
    const o = opts||{}; registered = true; if(!o.replaceDemo && Object.values(read().items).some(s=>s.venueId===DEMO_ID)) demoVenue(); // zmyślony obiekt z kolejki pokazowej; na mapie widać go dopiero po przyjęciu
    return approvedSubs().map(s=>{ const id = put(clone(s));
      if(o.replaceDemo && s.type==='new') pretend(s).forEach(x=>{ const i = W.AUFGUSS_OBJECTS.findIndex(y=>String(y.id)===String(x)); if(i>=0) W.AUFGUSS_OBJECTS.splice(i, 1); });
      return id; });
  }
  function previewDraft(id){ const s = take(id); return s ? put(s) : null; }

  /* Podgląd zmian, których nie ma jeszcze nigdzie poza otwartą stroną: kreator zostawia je na chwilę w tej przeglądarce, object.html?draft=live je pokazuje.
     Same treści karty, bez danych kontaktowych. back = adres, na który wraca przycisk na podglądzie. */
  const LOOK = 'aw_preview_v1';
  function sharePreview(sub, back){ const s = sub||{}; try{ W.localStorage.setItem(LOOK, JSON.stringify({ at:clock(), back:String(back||''), sub:{ type:s.type, venueId:s.venueId, status:'draft', card:s.card, fields:s.fields, cerText:s.cerText, cerSrc:s.cerSrc, cerUntil:s.cerUntil } })); return true; }catch(e){ return false; } }
  function takePreview(){
    let x = null; try{ x = JSON.parse(W.localStorage.getItem(LOOK)); }catch(e){} if(!isObj(x) || !isObj(x.sub) || !(clock()-Number(x.at) < DAY)) return null;
    const s = fixSub(x.sub, 'live'); return s ? { sub:clone(s), objId:put(s), back:/^add-venue\.html(\?[\w=&-]*)?$/.test(x.back) ? x.back : 'add-venue.html' } : null;
  }

  /* ───────── powiadomienia o decyzjach ───────── */
  function notices(){
    return list(isMine).filter(s=>s.decision && (s.status===s.decision.result || isSentBack(s))).map(s=>{
      const name = s.card.name || s.input.name || 'Obiekt bez nazwy', q = encodeURIComponent(s.id), kind = s.decision.result, claim = s.type==='claim';
      const T = { changes:['Zgłoszenie do poprawy', `Administrator prosi o poprawki w zgłoszeniu „${name}”.`, `add-venue.html?id=${q}&step=4`, 'Popraw zgłoszenie'],
        approved:claim ? ['Wizytówka jest Twoja', `Wizytówka „${name}” należy do Ciebie. Możesz ją prowadzić w panelu.`, `venue-panel.html?id=${s.venueId}`, 'Otwórz panel obiektu'] : ['Obiekt jest na mapie', `Obiekt „${name}” jest już na mapie. Możesz go prowadzić w panelu.`, `venue-panel.html?id=${s.venueId}`, 'Otwórz panel obiektu'],
        rejected:['Zgłoszenie odrzucone', `Zgłoszenie „${name}” nie zostało przyjęte.`, 'account.html#zgloszenia', 'Przeczytaj uzasadnienie'] }[kind];
      return { id:`sub:${s.id}:${s.decision.at}`, subId:s.id, venueId:s.venueId, kind, name, title:T[0], text:T[1], note:s.decision.note||'', at:s.decision.at, href:T[2], label:T[3] };
    }).sort((a, b)=>b.at.localeCompare(a.at));
  }

  /* ───────── obiekt, który otwierają strony właściciela ───────── */
  const who1 = () => { try{ const u = W.AufgussAuth && W.AufgussAuth.current(); return u && u.persona!=='guest' && u.loggedIn!==false ? u : null; }catch(e){ return null; } };
  const panel = {
    own:() => who1() ? [...new Set(approvedSubs().filter(isMine).reverse().map(s=>Number(s.venueId)))] : [],
    account(){ const u = who1(), a = W.AW && W.AW.account; return panel.own()[0] || (u && a && a.venue ? Number(a.venue(u))||0 : 0); },
    pick:(wanted, fallback) => W.AW.venueIdFrom(wanted, panel.account() || fallback),
    label:() => panel.account() ? 'Obiekt' : 'Obiekt (wybór na potrzeby prezentacji)',
    mine:id => id!=null && (panel.own().includes(Number(id)) || (panel.account()===Number(id) && !!Number(id))),
    options(objs, id, by){
      const L = [...objs].sort((a, b)=>a.name.localeCompare(b.name, 'pl')), O = o => `<option value="${o.id}"${o.id===id ? ' selected' : ''}>${esc(o.name)}${o[by||'city'] ? `, ${esc(o[by||'city'])}` : ''}</option>`, my = L.filter(o=>panel.mine(o.id)), rest = L.filter(o=>!panel.mine(o.id));
      return my.length ? `<optgroup label="${my.length>1 ? 'Twoje obiekty' : 'Twój obiekt'}">${my.map(O).join('')}</optgroup><optgroup label="Inne obiekty (wybór na potrzeby prezentacji)">${rest.map(O).join('')}</optgroup>` : rest.map(O).join('');
    },
    note(id, page, key){
      const u = who1(), a = panel.account(), o = objById(a); if(panel.mine(id)) return 'To Twój obiekt. Inne obiekty na liście to wybór na potrzeby prezentacji.';
      if(!u) return 'Oglądasz przykład bez logowania. Po zalogowaniu otworzy się tu Twój obiekt.';
      if(!a) return 'Na tym koncie nie ma jeszcze obiektu, więc oglądasz przykład. <a class="aw-link" href="add-venue.html">Dodaj swój obiekt</a>';
      return `Oglądasz cudzy obiekt na potrzeby prezentacji. <a class="aw-link" href="${esc(page)}?${key||'id'}=${a}">Wróć do swojego${o ? `: ${esc(o.name)}` : ''}</a>`;
    },
    follow(id, page, key){ // sesja bywa gotowa dopiero po starcie strony
      if(new URLSearchParams(W.location.search).get(key||'id')) return; W.document.addEventListener('aufguss:session', ()=>{ const a = panel.account(); if(a && a!==id && objById(a)) W.location.replace(`${page}?${key||'id'}=${a}${W.location.hash}`); });
    },
  };

  /* ───────── znaczniki HTML (style: aw-submissions.css) ───────── */
  const P = d => `<svg class="aws-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = { check:P('<path d="M4.5 12.5l5 5 10-11"/>'), clock:P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), pencil:P('<path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z"/><path d="M13.5 7l3.5 3.5"/>'), close:P('<path d="M6 6l12 12M18 6L6 18"/>'), eye:P('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    globe:P('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.6 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.6-3.4-8.5s1-6.1 3.4-8.5z"/>'), file:P('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>'), image:P('<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="8.5" cy="10" r="1.5"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4"/>'),
    user:P('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6"/>'), pin:P('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'), people:P('<path d="M4 5h16v10.5H10L5.5 19.5V15.5H4z"/><path d="M8 9h8M8 12h5"/>'), house:P('<path d="M3.5 20.5h17M5.5 20.5V9.5l6.5-5 6.5 5v11M10 20.5v-5h4v5"/>'), refresh:P('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3.5V8H15"/>'), key:P('<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12h9M17 12v3M20 12v2"/>'),
    up:P('<path d="M12 19.5V5M6 11l6-6 6 6"/>'), down:P('<path d="M12 4.5V19M6 13l6 6 6-6"/>'), plus:P('<path d="M12 5v14M5 12h14"/>'), trash:P('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.5 11v5M13.5 11v5"/>'), undo:P('<path d="M8.5 5L4.5 9l4 4"/><path d="M4.5 9h9a5 5 0 0 1 0 10H9"/>') };
  const SRC_ICON = { structured:'globe', page:'globe', pdf:'file', image:'image', facebook:'people', instagram:'people', google_profile:'house', osm:'pin', owner:'user', portal:'house' };
  const ST_ICON = { draft:'pencil', importing:'refresh', verifying:'key', pending:'clock', approved:'check', changes:'pencil', rejected:'close', expired:'clock' };
  const html = {
    source(meta, o){ const m = meta||{}; if(!m.source) return ''; const low = m.confidence==='low' && m.source!=='owner'; return `<span class="aws-src aws-src--${esc(m.source)}${low ? ' is-low' : ''}">${ICON[SRC_ICON[m.source]||'globe']}<span>${esc(sourceLabel(m.source, o))}${low ? ', niepewne' : ''}</span></span>`; },
    status(st){ return STATUS[st] ? `<span class="aws-status aws-status--${st}"><span class="aws-status__sq" aria-hidden="true">${ICON[ST_ICON[st]]}</span><span>${esc(STATUS[st].name)}</span></span>` : ''; },
    note(msg){ // uwaga z importu; adres strony albo pliku zamieniamy na krótki link
      return String(msg==null ? '' : msg).split(/(https?:\/\/[^\s„”"'<>]+)/i).map((t, i)=>{ if(!(i%2)) return esc(t); const end = (/[.,;:!?)]+$/.exec(t)||[''])[0], u = safeUrl(t.slice(0, t.length-end.length), 2000); if(!u) return esc(t);
        const h = hostOf(u), full = u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), name = /\.pdf($|[?#])/i.test(u) ? `plik PDF (${h})` : full.length<=40 ? full : h; return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(name)}<span class="aw-sr"> (nowa karta)</span></a>${esc(end)}`; }).join(''); },
    review(ok){ return ok ? `<span class="aws-review is-ok">${ICON.check}<span>Sprawdzone</span></span>` : `<span class="aws-review">${ICON.eye}<span>Do sprawdzenia</span></span>`; },
    strengthsEdit(sub, opts){ // kreator: lista atutów do poprawiania i układania
      const o = opts||{}, L = sub.card.strengths||[], R = o.removed && (sub.removedStrengths||{})[o.removed], full = L.length>=LIMITS.strengths, bad = id => o.err && (o.editing===id || (id==='new' && o.adding)) ? o.err : '';
      const add = o.adding ? `<div class="aws-str__new"><p class="aws-str__t">Nowy atut</p>${strengthForm('new', o.values||{}, bad('new'), 'str-add', 'Dodaj do listy')}</div>`
        : full ? `<p class="aws-str__hint">${esc(strengthsFull())}</p>` : `<button type="button" class="aw-btn aw-btn--secondary aw-btn--sm" data-act="str-new">${ICON.plus}<span>${L.length ? 'Dodaj atut' : 'Dodaj pierwszy atut'}</span></button>`;
      return `<div class="aws-strbox">${o.intro===false ? '' : `<p class="aws-str__intro">${L.length ? 'Ułóż atuty od najważniejszego. Zdjęcie pierwszego otwiera kartę.' : 'Z czego jesteście najbardziej dumni? Co goście wspominają po wizycie? Napisz to jednym zdaniem i dodaj zdjęcie, które to pokazuje.'}</p>`}${
        L.length ? `<ol class="aws-strs">${L.map((x, i)=>strengthRow(sub, x, i, o.editing===x.id ? { form:strengthForm(x.id, o.values||x, bad(x.id), 'str-done', 'Zapisz') } : { edit:true, last:i===L.length-1 })).join('')}</ol>` : ''}${
        R && isObj(R.item) ? `<p class="aws-str__undo" role="status"><span>Usunięto atut „${esc(R.item.title)}”.</span><button type="button" class="aws-link" data-act="str-undo" data-sid="${esc(o.removed)}">${ICON.undo}<span>Cofnij</span></button></p>` : ''}${add}</div>`; },
    strengths(sub, opts){ // akceptacja i podsumowanie: atut obok swojego zdjęcia, bez przycisków
      const L = sub.card.strengths||[]; return L.length ? `<div class="aws-strbox"><ol class="aws-strs">${L.map((x, i)=>strengthRow(sub, x, i, { admin:!!(opts||{}).admin })).join('')}</ol></div>` : ''; },
    photoStrength(sub, p){ // kreator: „który atut pokazuje to zdjęcie”, pod kafelkiem zdjęcia
      const L = sub.card.strengths||[]; if(!L.length || !p) return '';
      return `<label class="aws-photo__str"><span>Który atut pokazuje?</span><select class="aw-input" data-photo-strength="${esc(p.key)}"><option value="">Żaden z listy</option>${L.map((x, i)=>`<option value="${esc(x.id)}"${p.strength===x.id ? ' selected' : ''}>${i+1}. ${esc(x.title)}</option>`).join('')}</select></label>`; },
  };
  function strengthForm(id, v, err, act, label){ const e = err ? `aws-str-e-${id}` : '';
    return `<div class="aws-str__f" role="group" aria-label="${id==='new' ? 'Nowy atut' : 'Popraw atut'}"><label>Co jest atutem<input class="aw-input" type="text" data-str-f="title" maxlength="140" value="${esc(v.title||'')}"${err ? ` aria-invalid="true" aria-describedby="${e}"` : ''}></label>${err ? `<p class="aws-err" id="${e}">${ICON.close}<span>${esc(isObj(err) ? err.message || err.msg : err)}</span></p>` : ''}<label><span>Dlaczego goście to pamiętają <span class="aws-str__opt">(nieobowiązkowe)</span></span><textarea class="aw-input" data-str-f="why" rows="3" maxlength="400">${esc(v.why||'')}</textarea></label><div class="aws-str__a"><button type="button" class="aw-btn aw-btn--sm" data-act="${act}"${id==='new' ? '' : ` data-sid="${esc(id)}"`}>${label}</button><button type="button" class="aws-link" data-act="str-cancel">Anuluj</button></div></div>`; }
  function strengthRow(sub, x, i, o){
    const id = esc(x.id), nm = `<span class="aw-sr">: ${esc(x.title)}</span>`, m = (sub.fields||{})['strengths.'+x.id]||{}, p = strengthPhoto(sub, x.id), wait = p ? null : (sub.card.photos||[]).find(q=>q.strength===x.id), want = (x.lookFor||x.title).replace(/[.\s]+$/, ''), url = safeUrl(m.url);
    const v = p || (o.admin ? null : wait), pic = `<div class="aws-str__ph${p ? '' : v ? ' is-off' : ' is-empty'}"><span class="aws-str__n" aria-hidden="true">${i+1}</span>${v ? `<img src="${esc(v.srcS||v.src)}" alt="${esc(v.alt||v.cap||'Zdjęcie: '+x.title)}" width="320" height="240" loading="lazy" style="object-position:${esc(v.pos||'50% 50%')}">` : ICON.image}</div>`;
    if(o.form) return `<li class="aws-str is-editing" data-sid="${id}">${pic}<div class="aws-str__b">${o.form}</div></li>`;
    const gap = p ? '' : o.edit ? `<div class="aws-str__gap"><p>${wait ? 'Zdjęcie tego atutu jest wgrane, ale nie ma go na karcie.' : `<b>Nie mamy zdjęcia:</b> ${esc(want)}.`}</p>${
        wait ? `<button type="button" class="aw-btn aw-btn--secondary aw-btn--sm" data-act="str-show" data-sid="${id}" data-key="${esc(wait.key)}">${ICON.eye}<span>Pokaż na karcie</span>${nm}</button>` : `<span class="aws-up"><span class="aw-btn aw-btn--secondary aw-btn--sm" aria-hidden="true">${ICON.image}<span>Dodaj zdjęcie</span></span><input type="file" accept="image/jpeg,image/png,image/webp" data-str-photo="${id}" aria-label="Dodaj zdjęcie do atutu: ${esc(x.title)}"></span>`}</div>`
      : `<p class="aws-str__gap">${i===0 ? '<b>Główny atut bez zdjęcia.</b>' : 'Bez zdjęcia.'}${o.admin && wait ? ' Zgłaszający ma zdjęcie, ale nie wybrał go na kartę.' : ''}${o.admin && i===0 ? ' To podpowiedź, nie powód odmowy.' : ''}</p>`;
    return `<li class="aws-str${i===0 ? ' is-main' : ''}" data-sid="${id}">${pic}<div class="aws-str__b">${i===0 ? '<p class="aws-str__k">Główny atut</p>' : ''}<p class="aws-str__t">${esc(x.title)}</p>${x.why ? `<p class="aws-str__w">${esc(x.why)}</p>` : ''}${html.source(m, { admin:o.admin })}${o.edit && p ? `<span class="aws-up aws-up--link"><span class="aws-link" aria-hidden="true">${ICON.image}<span>Zmień zdjęcie</span></span><input type="file" accept="image/jpeg,image/png,image/webp" data-str-photo="${id}" data-replace="1" aria-label="Zmień zdjęcie atutu: ${esc(x.title)}"></span>` : ''}${o.admin && m.quote ? `<p class="aws-quote"><q>${esc(m.quote)}</q>${url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">otwórz stronę<span class="aw-sr"> (nowa karta)</span></a>` : ''}</p>` : ''}${gap}</div>${
      o.edit ? `<div class="aws-str__a"><button type="button" class="aw-iconbtn" data-act="str-up" data-sid="${id}" aria-label="Wyżej: ${esc(x.title)}"${i===0 ? ' aria-disabled="true"' : ''}>${ICON.up}</button><button type="button" class="aw-iconbtn" data-act="str-down" data-sid="${id}" aria-label="Niżej: ${esc(x.title)}"${o.last ? ' aria-disabled="true"' : ''}>${ICON.down}</button><button type="button" class="aws-link" data-act="str-edit" data-sid="${id}">Popraw${nm}</button><button type="button" class="aws-link" data-act="str-del" data-sid="${id}">Usuń${nm}</button></div>` : ''}</li>`;
  }

  /* stan źródła importu jako tekst dla właściciela: { name, text, tone:'ok'|'busy'|'warn'|'off' } */
  const SRC_NAME = { website:'Strona obiektu', facebook:'Facebook', instagram:'Instagram', google_profile:'Profil Firmy w Google' };
  const BY_HAND = 'Wgraj zdjęcia i plan ręcznie albo połącz Facebooka.', AGAIN = 'Spróbuj jeszcze raz za kilka minut.';
  // kod: [co się stało, dlaczego, co zrobić, act]; act: 'manual' uzupełnia ręcznie, 'retry' próbuje jeszcze raz, 'fix_url' poprawia adres
  const SRC_ERR = {
    robots:['Twoja strona nie wpuszcza automatów', 'W ustawieniach strony jest zapisane, że programy mają jej nie czytać. Szanujemy to.', BY_HAND, 'manual'],
    http_401:['Ta strona wymaga hasła', 'Pod tym adresem trzeba się zalogować, więc nie możemy go przeczytać.', 'Podaj adres, który otwiera się bez logowania.', 'fix_url'],
    http_403:['Twoja strona nie wpuszcza automatów', 'Serwer strony odmówił naszemu programowi dostępu.', BY_HAND, 'manual'],
    http_404:['Pod tym adresem nic nie ma', 'Podstrona mogła zmienić adres albo jest w nim literówka.', 'Sprawdź adres albo podaj stronę główną.', 'fix_url'],
    http_410:['Tej strony już nie ma', 'Serwer odpowiada, że została usunięta na stałe.', 'Podaj nowy adres strony obiektu.', 'fix_url'],
    http_429:['Twoja strona prosi o przerwę', 'Dostała za dużo zapytań w krótkim czasie i na razie nie odpowiada.', 'Spróbuj jeszcze raz za godzinę albo uzupełnij kartę ręcznie.', 'retry'],
    http_451:['Strona jest zablokowana z powodów prawnych', 'Serwer nie pokazuje jej na przykład w części krajów.', BY_HAND, 'manual'],
    http_5xx:['Strona ma teraz awarię', 'Jej serwer zgłosił błąd. To nie jest problem po Twojej stronie kreatora.', 'Spróbuj jeszcze raz później.', 'retry'],
    challenge:['Twoja strona nie wpuszcza automatów', 'Najpierw pokazuje ekran, który sprawdza, czy wchodzi człowiek. Nie obchodzimy takich zabezpieczeń.', BY_HAND, 'manual'],
    dns:['Nie znaleźliśmy strony pod tym adresem', 'W adresie może być literówka albo domena wygasła.', 'Sprawdź adres i wpisz go jeszcze raz.', 'fix_url'],
    timeout:['Strona nie odpowiada', 'Czekaliśmy, ale nie otworzyła się na czas.', AGAIN, 'retry'],
    network:['Połączenie ze stroną się urwało', 'Mogła to być chwilowa przerwa.', 'Sprawdź, czy strona otwiera się u Ciebie, i spróbuj jeszcze raz.', 'retry'],
    tls:['Strona ma problem z certyfikatem', 'Bezpieczne połączenie (https) nie działa, więc jej nie czytamy. Goście też mogą widzieć ostrzeżenie.', 'Powiedz o tym osobie, która prowadzi stronę. Kartę możesz uzupełnić ręcznie.', 'manual'],
    bad_response:['Strona odpowiedziała niezrozumiale', 'Serwer przysłał uszkodzoną odpowiedź.', AGAIN, 'retry'],
    too_many_redirects:['Ten adres przekierowuje w kółko', 'Odsyłał nas dalej tyle razy, że przerwaliśmy.', 'Otwórz stronę w przeglądarce i wklej adres, który widzisz na końcu.', 'fix_url'],
    too_large:['Strona jest zbyt duża', 'Ma więcej treści, niż możemy przeczytać za jednym razem.', 'Podaj adres podstrony o saunach albo uzupełnij kartę ręcznie.', 'fix_url'],
    not_html:['Pod tym adresem nie ma strony www', 'Jest tam plik innego rodzaju, na przykład zdjęcie albo dokument.', 'Podaj adres strony obiektu.', 'fix_url'],
    not_a_website:['To adres profilu, a nie strona obiektu', 'Portale i serwisy rezerwacyjne nie są stroną obiektu.', 'Profil wpisz w polu Facebook albo Instagram. Jeśli obiekt nie ma strony, zostaw to pole puste.', 'fix_url'],
    unsafe_address:['Tego adresu nie możemy otworzyć', 'Prowadzi do prywatnej sieci albo ma nietypowy zapis.', 'Podaj publiczny adres, np. https://twojastrona.pl.', 'fix_url'],
    limit:['Przeczytaliśmy tylko część strony', 'Ma więcej podstron, niż czytamy za jednym razem.', 'Sprawdź, czego brakuje, i dopisz to ręcznie.', 'manual'],
    aborted:['Czytanie strony zostało przerwane', 'Nie dotarliśmy do końca.', 'Uruchom zbieranie informacji jeszcze raz.', 'retry'] };
  const SRC_OTHER = ['Nie udało się otworzyć strony', 'Nie znamy dokładnej przyczyny.', 'Sprawdź adres albo spróbuj później. Kartę możesz też uzupełnić ręcznie.', 'retry'];
  function sourceProblem(code){ const k = String(code||''), [title, text, action, act] = SRC_ERR[Object.prototype.hasOwnProperty.call(SRC_ERR, k) ? k : /^http_5\w\w$/.test(k) ? 'http_5xx' : ''] || SRC_OTHER; return { title, text, action, act }; }
  function describeSource(x){
    const s = x||{}, n = (s.pages||[]).length, pg = `${n} ${plural(n, 'podstronę', 'podstrony', 'podstron')}`, name = SRC_NAME[s.id] || 'Źródło', r = (text, tone) => ({ name, text, tone });
    switch(s.status){
      case 'waiting': return r('Czeka na swoją kolej.', 'busy');
      case 'reading': return r(n ? `Czytamy, na razie ${pg}.` : 'Otwieramy stronę.', 'busy');
      case 'ok': if(Array.isArray(s.locations) && s.locations.length>1) return r(`Ta strona prowadzi kilka obiektów (${s.locations.length}). Wybierz swój.`, 'warn'); return r(n ? `Przeczytano ${pg}.` : 'Przeczytano.', 'ok');
      case 'partial': return r(n ? `Przeczytano ${pg}. Część strony się nie otworzyła.` : 'Część strony się nie otworzyła.', 'warn');
      case 'blocked': case 'error': { const p = sourceProblem(s.code || (s.status==='blocked' ? 'robots' : '')); return { ...r(`${p.title}. ${p.action}`, 'warn'), problem:p }; }
      case 'not_connected': return r(s.id==='website' ? 'Nie czytaliśmy tej strony.' : s.id==='google_profile' ? 'Połącz konto, żeby pobrać godziny, telefon i zdjęcia.' : 'Połącz konto, żeby pobrać zdjęcia i opis.', 'off');
      default: return r('Nie podano adresu.', 'off');
    }
  }

  /* ───────── wersja pokazowa ───────── */
  /* ───────── kolejka pokazowa ─────────
     Wszystkie obiekty są tu zmyślone: nazwa z dopiskiem „(przykład)”, adresy w domenie .example, poglądowe zdjęcia portalu. Prawdziwym obiektom nie dopisujemy zgłoszeń, potwierdzeń
     ani zmian, których nie było; ich karty z importu pokazuje kreator (demo.samples). Obiekt do przejęcia (DEMO_VENUE) trafia do danych strony tylko wtedy, gdy kolejka jest wczytana. */
  const PIC = (file, w, h, cap, strength) => ({ src:`../assets/photos/${file}`, srcS:`../assets/photos/${file}`, w, h, alt:cap, cap, pos:'50% 50%', use:true, strength:strength||null });
  const PICS = { lake:x=>PIC('demo-kelo-jezioro.jpg', 558, 357, 'Sauna z bali na brzegu jeziora', x), show:x=>PIC('demo-szkolenie.jpg', 558, 357, 'Ceremonia w dużej saunie', x), bench:x=>PIC('demo-lawa-recznik.jpg', 538, 353, 'Ława w saunie z oknem', x), bucket:x=>PIC('demo-recznik-wiadro.jpg', 558, 357, 'Ręcznik i wiadro na ławie', x), window:x=>PIC('hero-h4-lato-1440.webp', 1440, 617, 'Sauna z dużymi oknami i widokiem na wodę', x) };
  const DEMO_ID = 89999, DEMO_SITE = 'https://www.sauna-nad-rzeka.example/', DEMO_VENUE = {
    obj:{ id:DEMO_ID, name:'Sauna nad rzeką (przykład)', city:'Praga', country:'Czechy', flag:'cz', lat:50.0321, lng:14.4059, tags:[], next:'Brak danych o wydarzeniach', website:DEMO_SITE },
    content:{ verified:'2026-12-01', lead:'Sauny przy bulwarze nad rzeką, z ceremoniami każdego wieczoru.', about:['Obiekt zmyślony na potrzeby pokazu. Prawdziwa sauna o tej nazwie i pod tym adresem nie istnieje.'], facts:[['Liczba saun','3 sauny'],['Godziny strefy saun','codziennie 12–22'],['Bilet do strefy saun','2 godziny 390 Kč'],['Wiek','od 16 lat']],
      email:'info@sauna-nad-rzeka.example', address:{ street:'Nábřeží 1 (przykład)', postal:'140 00' }, photos:[PICS.show(), PICS.window(), PICS.bench()].map(({ use:_, strength:__, ...p })=>p), src:[DEMO_SITE] },
    features:{ f:{ ceremonies:'daily', textile_free:'saunas', cooling:['tub'], sauna_types:['finnish','steam'], kids:true }, cards:{}, src:[DEMO_SITE], verified:'2026-12-01', notes:'' } };
  function demoVenue(){ const O = W.AUFGUSS_OBJECTS = W.AUFGUSS_OBJECTS || []; if(O.some(o=>o.id===DEMO_ID)) return; O.push(clone(DEMO_VENUE.obj)); (W.AUFGUSS_VENUE_CONTENT = W.AUFGUSS_VENUE_CONTENT || {})[DEMO_ID] = clone(DEMO_VENUE.content); (W.AUFGUSS_VENUE_FEATURES = W.AUFGUSS_VENUE_FEATURES || {})[DEMO_ID] = clone(DEMO_VENUE.features); }
  // wynik czytania zmyślonej strony, w kształcie zwykłego importu. from: { klucz: [cytat, podstrona, pewność] }; bez wpisu = dane uporządkowane na stronie
  function demoResult(site, card, from, extra){
    const keys = [...Object.keys(card).filter(k=>!['address','facts','f'].includes(k)), ...Object.keys(card.address||{}).filter(k=>k==='city' || k==='country'), ...(card.address && card.address.street ? ['address'] : []), ...Object.keys(card.facts||{}), ...Object.keys(card.f||{}).map(k=>'f.'+k), ...(card.strengths||[]).map(x=>'strengths.'+x.id)];
    return { version:1, status:'done', input:{ website:site, facebook:card.fb||null, instagram:null, name:null, city:null }, card, missing:[], warnings:[],
      fields:Object.fromEntries(keys.map(k=>{ const q = from[k]; return [k, { source:q ? 'page' : 'structured', url:site+(q ? q[1]||'' : ''), quote:q ? q[0] : '', confidence:q ? q[2]||'high' : 'high' }]; })),
      sources:[{ id:'website', url:site, status:'ok', pages:[...new Set(['', ...Object.values(from).map(q=>q[1]||'')])].map(p=>({ url:site+p, title:'', kind:'other', type:'html', lang:null, chars:900 })) }, { id:'facebook', url:card.fb||null, status:card.fb ? 'not_connected' : 'not_given', pages:[] }, { id:'instagram', url:null, status:'not_given', pages:[] }], ...(extra||{}) };
  }

  const demo = {
    samples: () => samples().map(r=>({ key:r.demo.key||null, title:r.demo.title||r.card.name||'', note:r.demo.note||'', host:r.demo.host||hostOf((r.input||{}).website), website:(r.input||{}).website||r.card.website||null, facebook:(r.input||{}).facebook||null, instagram:(r.input||{}).instagram||null, name:(r.input||{}).name||null, city:(r.input||{}).city||null })),
    reset(){ const next = read().nextId; mem = blankStore(); mem.nextId = next; dirty = false; memRaw = null; problem = null; try{ W.localStorage.removeItem(KEY); W.localStorage.removeItem(KEY+'_broken'); }catch(e){}
      if(next>FIRST_ID) write(); dropPanelData(); [...original.keys()].forEach(unput); // zostaje tylko licznik numerów
      const O = W.AUFGUSS_OBJECTS || [], i = O.findIndex(o=>o.id===DEMO_ID); if(i>=0) O.splice(i, 1); [W.AUFGUSS_VENUE_CONTENT, W.AUFGUSS_VENUE_FEATURES, W.AUFGUSS_DAYPLANS_VENUES].forEach(T=>{ if(T) delete T[DEMO_ID]; }); original.delete(DEMO_ID); emit('reset'); },
    seedQueue(){
      Object.values(read().items).filter(isSeed).forEach(s=>{ delete mem.items[s.id]; unput(s.venueId); }); demoVenue(); // także karty przyjęte z poprzedniego pokazu
      const now = clock(), H = 36e5, owner = (email, role) => ({ name:role==='staff' ? 'Pracownik obiektu (przykład)' : 'Właściciel obiektu (przykład)', email, role:role||'owner' });
      const all = SECTIONS.reduce((o, s)=>({ ...o, [s.id]:true }), {}), NOTE = 'Obiekt i zgłoszenie są zmyślone, przygotowane na potrzeby pokazu.';
      const mk = (n, hoursAgo, d) => { const s = blank({ ...d, id:'sub_demo_'+n }); s.createdAt = iso(now-(hoursAgo+26)*H); s.demo = { key:null, title:'', note:NOTE, pretendMissing:null, seed:true }; s.step = 5; s.history = [{ at:s.createdAt, who:'owner', what:s.type==='claim' ? 'Rozpoczęto przejęcie wizytówki' : 'Utworzono szkic', note:'' }]; return s; };
      const ev = (s, hoursAgo, who, what, note) => s.history.push({ at:iso(now-hoursAgo*H), who, what, note:note||'' });
      const own = (s, key, v) => { writeCard(s.card, key, cleanValue(key, v)); s.fields[key] = { source:'owner', url:null, quote:'', confidence:'high' }; };
      const imp = (s, hoursAgo, R) => { applyTo(s, R); s.input = { ...s.input, website:R.input.website, facebook:R.input.facebook, name:s.card.name }; s.importState = { mode:'sample', status:R.status, step:'done', label:'Gotowe', msg:'', sources:cleanSources(R.sources) }; ev(s, hoursAgo, 'system', 'Import zakończony', `Uzupełnione pola: ${Object.keys(R.fields).length}`); };
      const pin = (s, g, awayM) => { s.geoStart = { lat:g.lat + (awayM||0)/111320, lng:g.lng, source:'osm' }; own(s, 'geo', g); s.pinMovedM = distance(s.geoStart, g) || 0; };
      const end = (s, status, hoursAgo, method, vStatus, detail) => { s.verification = { method, status:vStatus, detail:detail||'' }; s.status = status; s.submittedAt = iso(now-hoursAgo*H); s.photoRights = s.photoConsent = used(s.card).length>0; ev(s, hoursAgo, 'owner', 'Wysłano do akceptacji', METHODS[method]); s.updatedAt = s.submittedAt; s.expiresAt = null; return s; };
      const proud = (s, L) => { L.forEach(([title, why, img], i)=>{ const id = 's'+(i+1), p = img && s.card.photos.find(x=>x.src.includes(img)); s.card.strengths.push({ id, title, why, lookFor:'' }); s.fields['strengths.'+id] = OWN(); if(p) p.strength = id; }); s.fields.strengths = OWN(); arrange(s); };
      const out = [];

      { // 1. nowy obiekt, komplet: karta przeczytana ze strony, obiekt potwierdzony e-mailem (Niemcy)
        const s = mk(1, 5, { type:'new' }), site = 'https://www.saunapark.example/';
        imp(s, 30, demoResult(site, { name:'Saunapark nad jeziorem (przykład)', address:{ street:'Uferweg 1 (przykład)', postal:'17268', city:'Templin', country:'Niemcy' }, phone:'+49 000 000000', email:'info@saunapark.example', website:site, lang:'de',
          strengths:[{ id:'s1', title:'Sauna z bali na brzegu jeziora, z pomostem do kąpieli', why:'Z ławy schodzi się prosto na pomost i do wody.', lookFor:'sauna z bali i pomost' }, { id:'s2', title:'Ceremonie trzy razy dziennie, w sobotę pięć razy', why:'Największa ma miejsce dla 40 osób.', lookFor:'ceremonia w dużej saunie' }, { id:'s3', title:'Cicha sauna z oknem na las', why:'Bez rozmów i bez ceremonii.', lookFor:'ława przy oknie' }],
          lead:'Pięć saun nad jeziorem, z pomostem do kąpieli i ceremoniami każdego dnia.', about:['Największa sauna mieści 40 osób i to w niej odbywają się ceremonie. Mniejsza, z bali, stoi na brzegu jeziora.', 'Obok jest sauna ciszy z oknem na las, łaźnia parowa i sauna ziołowa. Po seansie można zejść po pomoście prosto do wody.'],
          facts:{ saunas:'5 saun, jedna na brzegu jeziora', hours:'codziennie 10–22', price:'3 godziny 29 €, cały dzień 39 €', age:'od 16 lat', extra:'ręcznik i szlafrok do wypożyczenia' },
          f:{ ceremonies:'daily', textile_free:'zone', cooling:['natural','tub'], sauna_types:['finnish','bio','steam'], outdoor_area:true, restaurant:'bar', parking_free:true },
          plan:{ src:site+'aufguss', valid:'plan stały', note:'', days:{ weekday:[{ t:'14:00', n:'Aufguss cytrusowy', s:'Duża sauna', tmp:'90°C' }, { t:'17:00', n:'Aufguss ziołowy', s:'Duża sauna', tmp:'85°C' }, { t:'20:00', n:'Wieczorny aufguss z muzyką', s:'Duża sauna', tmp:'90°C' }], sat:[{ t:'12:00', n:'Peeling solny', s:'Łaźnia parowa' }, { t:'14:00', n:'Aufguss cytrusowy', s:'Duża sauna', tmp:'90°C' }, { t:'16:00', n:'Aufguss ziołowy', s:'Duża sauna', tmp:'85°C' }, { t:'18:00', n:'Aufguss miętowy', s:'Duża sauna', tmp:'90°C' }, { t:'20:00', n:'Wieczorny aufguss z muzyką', s:'Duża sauna', tmp:'90°C' }] } },
          photos:[PICS.lake('s1'), PICS.show('s2'), PICS.bench('s3')] },
          { 'strengths.s1':['Blockhaussauna direkt am Ufer mit Badesteg','sauna'], 'strengths.s2':['Aufguss täglich um 14, 17 und 20 Uhr, samstags fünf Aufgüsse','aufguss'], 'strengths.s3':['Ruhesauna mit Blick in den Wald','sauna'], strengths:['Blockhaussauna direkt am Ufer mit Badesteg','sauna'], lead:['Fünf Saunen am See','sauna'], about:['Die große Aufgusssauna bietet 40 Plätze','sauna'], saunas:['Fünf Saunen, eine davon direkt am See','sauna'], hours:['Täglich von 10 bis 22 Uhr geöffnet','preise'], price:['3 Stunden 29 €, Tageskarte 39 €','preise','medium'], age:['Zutritt ab 16 Jahren','preise'], extra:['Handtuch und Bademantel zum Ausleihen','preise'],
            'f.ceremonies':['Aufguss täglich um 14, 17 und 20 Uhr','aufguss'], 'f.textile_free':['Der gesamte Saunabereich ist textilfrei','sauna'], 'f.cooling':['Badesteg am See und Tauchbecken','sauna'], 'f.sauna_types':['Finnische Sauna, Kräutersauna, Dampfbad','sauna'], 'f.restaurant':['Saunabar','preise'], 'f.parking_free':['Kostenlose Parkplätze','preise'], 'f.outdoor_area':['Saunagarten am See','sauna'], plan:['14 Uhr Zitrus-Aufguss, 17 Uhr Kräuter-Aufguss, 20 Uhr Abendaufguss','aufguss'], photos:['','sauna'] },
          { warnings:[{ code:'check_scope', field:'price', msg:'Pole „Ceny”: strona nie mówi wprost, że to dane strefy saun. Sprawdź, czy nie dotyczą całego obiektu albo basenów.' }] }));
        pin(s, { lat:53.1296, lng:13.4838 }, 12); s.owner = owner('recepcja@saunapark.example'); s.reviewed = { ...all }; ev(s, 5.2, 'system', 'Potwierdzono obiekt', METHODS.domain_email);
        out.push(end(s, 'pending', 5, 'domain_email', 'confirmed', maskEmail(s.owner.email))); }
      { // 2. kameralny, jedna sauna, bez stałego planu; pinezka daleko od adresu, potwierdzenie przez Facebooka, a na pierwszym miejscu atut, którego nikt nie sfotografował (Polska)
        const s = mk(2, 20, { type:'new' }), site = 'https://www.lesna-sauna.example/', page = 'https://www.facebook.com/lesna.sauna.przyklad.aufguss';
        imp(s, 40, demoResult(site, { name:'Leśna sauna (przykład)', address:{ street:'Leśna 1 (przykład)', postal:'22-470', city:'Zwierzyniec', country:'Polska' }, website:site, fb:page, lang:'pl',
          strengths:[{ id:'s1', title:'Jedna sauna opalana drewnem, tylko dla Twojej grupy', why:'Rezerwujesz całość na trzy godziny.', lookFor:'wnętrze sauny z wiadrem i ręcznikiem' }, { id:'s2', title:'Kąpiel w strumieniu kilka kroków od sauny', why:'Woda jest zimna także latem.', lookFor:'strumień obok sauny' }],
          lead:'Jedna sauna opalana drewnem w środku lasu, wynajmowana na wyłączność.', about:['Sauna mieści osiem osób. Gospodarze rozpalają piec przed przyjazdem i pokazują drogę przez las.'], facts:{ saunas:'1 sauna opalana drewnem', price:'250 zł za 3 godziny, cała sauna' }, f:{ ceremonies:'events', cooling:['natural'], sauna_types:['finnish'], open_air:true }, photos:[PICS.bucket('s1')] },
          { 'strengths.s1':['Jedna sauna opalana drewnem, wynajmowana w całości'], 'strengths.s2':['Obok płynie strumień, w którym można się schłodzić'], strengths:['Jedna sauna opalana drewnem'], lead:['Sauna w środku lasu'], about:['Sauna mieści 8 osób'], saunas:['Jedna sauna opalana drewnem'], price:['250 zł za 3 godziny','cennik'], 'f.ceremonies':['Ceremonie organizujemy podczas nocy saunowych'], 'f.cooling':['Obok płynie strumień'], 'f.sauna_types':['Sauna fińska'], 'f.open_air':['Sauna stoi w lesie'], fb:['Znajdź nas na Facebooku'], photos:[''] }));
        s.owner = owner('lesna.sauna@poczta.example'); s.reviewed = { place:true, contact:true, strengths:true, description:true, saunas:true, photos:true };
        const A = s.card.strengths; A.unshift(A.splice(1, 1)[0]); s.fields.strengths = OWN(); arrange(s); ev(s, 20.5, 'owner', 'Zmieniono kolejność atutów');
        pin(s, { lat:50.6086, lng:22.9605 }, 2600); s.pinFarOk = true; ev(s, 20.4, 'owner', 'Potwierdzono pinezkę daleko od adresu', 'Adres to dom gospodarzy, a sauna stoi w lesie.');
        s.connections.facebook = { page, import:true, publish:false }; ev(s, 20.3, 'system', 'Potwierdzono przez stronę na Facebooku', page);
        out.push(end(s, 'pending', 20, 'facebook', 'confirmed', page)); }
      { // 3. przejęcie z propozycją zmian (Czechy)
        const v = DEMO_VENUE.obj, s = mk(3, 30, { type:'claim', venueId:DEMO_ID, input:{ website:v.website, name:v.name, city:v.city } }), b = cardFromVenue(DEMO_ID); s.card = b.card; s.fields = b.fields; s.geoStart = { ...b.card.geo, source:'portal' };
        own(s, 'lead', 'Sauny nad rzeką, kilka minut od centrum: ceremonie w saunie z oknem na wodę i tematyczne wieczory.');
        own(s, 'hours', 'codziennie 10–23, latem 12–23:30'); own(s, 'extra', 'wejście od strony rzeki, przy ścieżce rowerowej'); own(s, 'f.kids', false); own(s, 'f.sauna_types', [...s.card.f.sauna_types, 'bio']);
        proud(s, [['Sauna z oknami od podłogi po sufit i widokiem na rzekę', 'To w niej odbywają się ceremonie, 80–90°C.', 'hero-h4-lato'], ['Ceremonie od spokojnych po teatralne', 'Trwają 10–15 minut, czasem z kostiumami i opowieścią.', 'demo-szkolenie'], ['Tematyczne wieczory w cenie zwykłego wejścia', 'Trzy ceremonie jednego wieczoru.', null]]);
        s.owner = owner('przyklad@sauna-nad-rzeka.example', 'staff'); s.reviewed = { ...all }; ev(s, 30.2, 'system', 'Potwierdzono obiekt', METHODS.domain_email);
        out.push(end(s, 'pending', 30, 'domain_email', 'confirmed', maskEmail(s.owner.email))); }
      { // 4. podejrzane: e-mail spoza strony, pinezka 1,8 km od adresu, 20 m obok obiekt z przykładu 3 (Czechy)
        const at = DEMO_VENUE.obj, site = 'https://www.sauna-na-nabrezi.example/', s = mk(4, 3, { type:'new', input:{ website:site, name:'Sauna na nabřeží (przykład)', city:'Praga' } });
        const F = { name:'Sauna na nabřeží (przykład)', city:'Praga', country:'Czechy', website:site, lead:'Mała sauna nad rzeką z ceremoniami w weekendy.', saunas:'2 sauny', price:'90 min 300 Kč' };
        Object.entries(F).forEach(([k, v])=>own(s, k, v)); pin(s, { lat:at.lat - 20/111320, lng:at.lng }, 1800);
        s.owner = owner('biuro@inna-firma.example'); duplicatesOf(s).forEach(d=>{ s.duplicateAnswers[d.obj.id] = 'other'; }); ev(s, 4, 'owner', 'Zaznaczono, że to inny obiekt', at.name); s.reviewed = { place:true };
        s.manual = { phone:'+420 000 000 000', where:site+'kontakt', photo:null };
        out.push(end(s, 'pending', 3, 'manual', 'manual', 'E-mail zgłaszającego nie pasuje do strony obiektu.')); }
      { // 5. odesłany do poprawy: strona przestała odpowiadać, więc karta jest prawie pusta (Słowacja)
        const s = mk(5, 74, { type:'new' }), site = 'https://www.aqua-svet.example/';
        imp(s, 80, demoResult(site, { name:'Aquapark ze światem saun (przykład)', address:{ street:'Kúpeľná 1 (przykład)', postal:'069 01', city:'Snina', country:'Słowacja' }, phone:'+421 000 000 000', website:site, lang:'sk' }, {}, { status:'partial',
          warnings:[{ code:'site_partial', field:null, msg:'Strona przestała odpowiadać w trakcie czytania, więc mogliśmy nie dotrzeć do wszystkich informacji. Sprawdź, czego brakuje.' }, { code:'photos_none', field:'photos', msg:'Nie znaleźliśmy na stronie zdjęć, które nadają się do karty. Wgraj własne.' }], sources:[{ id:'website', url:site, status:'partial', code:'timeout', pages:[{ url:site, title:'', kind:'home', type:'html', lang:'sk', chars:400 }] }] }));
        pin(s, { lat:48.988, lng:22.156 }, 0); s.owner = owner('przyklad@aqua-svet.example', 'staff'); s.reviewed = { place:true }; end(s, 'pending', 74, 'domain_email', 'confirmed', maskEmail(s.owner.email));
        const note = 'Dodaj co najmniej jedno zdjęcie strefy saun i krótki opis. Teraz karta jest prawie pusta.';
        s.status = 'changes'; s.decision = { by:'Administrator (przykład)', at:iso(now-50*H), result:'changes', note }; s.fixFields = ['photos','lead']; ev(s, 50, 'admin', 'Odesłano do poprawy', note); s.history[s.history.length-1].fields = [...s.fixFields]; s.updatedAt = s.decision.at; s.expiresAt = iso(now-50*H + LIMITS.draftDays*DAY); out.push(s); }

      out.forEach(s=>{ mem.items[s.id] = fixSub(s, s.id); }); write(); dropPanelData(); emit('reset');
      return out.map(s=>s.id);
    },
  };

  if(W.addEventListener) W.addEventListener('storage', e=>{ if(!far && (e.key===KEY || e.key===null)){ if(!dirty){ mem = null; read(); } emit('storage'); } });

  W.AWSub = {
    list, get:guard(maySee, get), create, save:guard(mayEdit, save), remove:guard(mayEdit, remove), reopen:guard(mayEdit, reopen), log:guard(maySee, log), canEdit, isMine, access, storageError:()=>{ if(far) return far.problem(); read(); return problem ? { ...problem } : null; },
    onChange(cb){ subs.add(cb); return ()=>subs.delete(cb); },
    startImport:guard(mayEdit, startImport), applyImport:guard(mayEdit, applyImport), useLocation:guard(mayEdit, useLocation), locations, suggestedGeo, setField:guard(mayEdit, setField), getField, fieldLabel, formatField,
    addPhoto:guard(mayEdit, addPhoto), addProof:guard(mayEdit, addProof), setPhotoCaption:guard(mayEdit, setPhotoCaption), photosSize, missing, sectionState, importNotes,
    addStrength:guard(mayEdit, addStrength), setStrength:guard(mayEdit, setStrength), moveStrength:guard(mayEdit, moveStrength), removeStrength:guard(mayEdit, removeStrength), restoreStrength:guard(mayEdit, restoreStrength), setPhotoStrength:guard(mayEdit, setPhotoStrength), strengthPhoto, strengthGaps,
    duplicates, duplicatesOf, answerDuplicate:guard(mayEdit, answerDuplicate), verifyOptions, startVerification:guard(mayEdit, startVerification), confirmCode:guard(mayEdit, confirmCode), validate, fixState, submit:guard(mayEdit, submit),
    decide:guard(maySee, decide), undoDecide:guard(maySee, undoDecide), undoLeft, escalate:guard(maySee, escalate), clearEscalation:guard(maySee, clearEscalation), flags, compare,
    toObject, toContent, toFeatures, toPlan, registerApproved, previewDraft:guard(maySee, previewDraft), sharePreview, takePreview, cardFromVenue, notices, panel, saunas:{ split:splitSaunas, join:joinSaunas },
    sourceLabel, describeSource, sourceProblem, html, ICON, distance, maskEmail, SECTIONS, STATUS, METHODS, LIMITS, DEMO_CODE, DEMO_CODE_NOTE, PREVIEW_ID, FIRST_ID, demo, config,
    // do testów i drobnych porównań: normalizacja adresów i domen
    _:{ siteParts, registrable, siteKind, socialKey, nameSim, isFreeMail, setClock(fn){ clock = fn || (()=>Date.now()); }, forget(){ mem = null; memRaw = null; dirty = false; problem = null; },
      // dla assets/aw-submissions-live.js: away podłącza bazę, load wstawia zgłoszenie bez zapisywania, clean zwraca je w postaci, w jakiej trzyma je ten plik
      away(x){ far = x; mem = blankStore(); dirty = false; problem = null; }, load(s, id){ const o = fixSub(s, id); mem.items[id] = o; return clone(o); }, clean:(s, id)=>fixSub(s, id), drop(id){ delete mem.items[id]; }, same, plural },
  };
})(typeof window!=='undefined' ? window : globalThis);
