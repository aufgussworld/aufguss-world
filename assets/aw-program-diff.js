/* aufguss.world: program obiektu czytany z jego strony. Porównanie dwóch odczytów, hamulce, zakres zgody i poprawki właściciela.
   Same czyste funkcje: bez sieci, bez zapisu, bez ekranu. Ten sam plik działa w przeglądarce (window.AWProgramDiff, po assets/aw-ics.js)
   i w Node (require('../assets/aw-program-diff.js')). Kształt terminu i odczytu: importer/CONTRACT.md, rozdz. 7.

   AWProgramDiff.compare(poprzedni, nowy, { today, skip, scope, rising, marks, recent }) → {
       first, partial,
       hold:    [{ code, text, count?, of? }]                     powody wstrzymania CAŁEGO odczytu; pusta lista = można publikować
       added:   [termin]
       changed: [{ key, before, after, fields, lines }]           lines: gotowe zdania „Cena: 100 zł → 110 zł”
       gone:    [{ key, item, code: 'cancelled'|'missing', text }]
       held:    [{ key, kind: 'added'|'changed', item, before, fields, lines, code, text, needsTitle }]   te pojedyncze terminy czekają na właściciela
       quiet:   [termin]                                          zmiana bez znaczenia dla gościa (wyprzedane, adres), bez wpisu w dzienniku
       same:    liczba, skipped: liczba,
       prices:  liczba                                            przy ilu terminach zmieniła się sama cena, a nie pytamy o to (tylko rising)
       risen:   [klucze]                                          terminy, które podrożały od poprzedniego odczytu
       rises:   liczba }                                          ceny tylko rosły, a źródło ma ceny stałe: zapytaj właściciela, czy rosną wraz ze sprzedażą
     poprzedni  { source, items } ostatniej opublikowanej wersji albo null (pierwszy odczyt)
     nowy       wynik POST /program/read
     skip       decyzje „nie pokazuj”: 'klucz' (nigdy), 'klucz@podpis' (tej wersji; podpis z sign()), 'klucz@gone' (zostaw mimo zniknięcia)
     rising     właściciel zaznaczył „Ceny zmieniają się w trakcie sprzedaży”: nowa cena wchodzi po cichu, bez wpisu, pytania i hamulca.
                Zatrzymuje ją tylko 0 zł, wzrost ponad trzykrotny i inna waluta
     marks      [{ key, date, title }]: terminy, które właściciel ukrył albo poprawił, także te, których nie ma już na stronie
     recent     ile terminów zniknęło w ostatnich trzech dniach bez decyzji właściciela (hamulec powolnego znikania)
   AWProgramDiff.settle(poprzedni, porównanie, { mode: 'auto'|'ask', accept: 'all'|[klucze], edits, today }) → { items, waiting, applied }
       items to nowa opublikowana lista. Przy hold albo mode 'ask' bez accept zostaje stara, a wszystko czeka w waiting.
   AWProgramDiff.carry(poprzednie, nowe)      dokłada godziny seansów i prowadzących, których tym razem nie doczytaliśmy (detail: false), gdy termin się nie zmienił
   AWProgramDiff.busy(terminy, { today, risen }) → true, gdy przy zmiennych cenach warto zajrzeć na stronę już za godzinę, a nie za sześć
   AWProgramDiff.known(terminy)               { klucz: podpis } do pola known w żądaniu: tych podstron robot nie otwiera drugi raz
   AWProgramDiff.limit(terminy, zakres)       zostawia tylko to, na co jest zgoda: zakres z ['prices','texts','hosts'], daty i godziny zawsze
   AWProgramDiff.withEdits(terminy, poprawki) poprawki właściciela { klucz: { title, text, from, to, price, hosts, blocks, hidden } } wygrywają zawsze
   AWProgramDiff.toDays(terminy) → dni        jak w data/venue-program-data.js (pole days), dla kalendarza programu na karcie
   AWProgramDiff.fromProgram(program) → { source, items }   z AUFGUSS_PROGRAMS[id], do pokazania przykładu bez serwera
   AWProgramDiff.freshness(ostatniUdany, teraz) → { days, stale, text }   po 7 dniach bez udanego odczytu stale = true
   AWProgramDiff.stillOn(termin, dzień, 'GG:MM')   czy termin jeszcze trwa; ten, który kończy się po północy, trwa do godziny końca
   AWProgramDiff.summary({ added, changed, gone, waiting }) → „2 nowe terminy, 1 zmieniony. 1 czeka na Twoją decyzję.”
   AWProgramDiff.CONSENT = { version, text, hosts }   treść zgody i osobnego potwierdzenia dla imion; ta sama jest w bazie (0012)
   AWProgramDiff.KINDS, SCOPES, HOLD, HELD, LIMITS */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(() => require('./aw-ics.js'));
  else root.AWProgramDiff = factory(() => root.AWIcs);
})(typeof self !== 'undefined' ? self : this, function (ics) {
  'use strict';

  const LIMITS = { aheadDays: 400, spanDays: 31, staleDays: 7, priceJump: 3, flood: 30, items: 500, recentDays: 3, nearDays: 3, hotDays: 21, common: 3 };
  // Bilet droższy niż tu podano to raczej pomyłka w sklepie. Waluta spoza listy: jak złoty.
  const TOP_PRICE = { PLN: 5000, EUR: 1200, CHF: 1200, GBP: 1000, CZK: 30000, HUF: 500000, SEK: 13000, NOK: 13000, DKK: 9000, RON: 6000 };
  const KINDS = {
    woocommerce: 'Sklep z biletami', events_calendar: 'Kalendarz wydarzeń na stronie', schema_org: 'Wydarzenia opisane dla wyszukiwarek',
    ics: 'Kalendarz iCal', feed: 'Kanał RSS', page: 'Lista albo tabela na stronie',
  };
  const SCOPES = { times: 'Terminy, godziny i nazwy', prices: 'Ceny', texts: 'Opisy', hosts: 'Imiona i nazwiska prowadzących' };
  // Nowa treść to nowa wersja, tu i w tabeli program_consent_texts. Starej wersji nie poprawiamy, bo wskazują na nią zgody.
  const CONSENT = {
    version: '2026-12',
    text: 'Zgadzam się, żeby aufguss.world regularnie odczytywał program z podanego adresu i pokazywał go w portalu aufguss.world: na karcie obiektu, w kalendarzu i w „Dziś w saunie”. Mam prawo udzielić tej zgody w imieniu obiektu. Mogę ją w każdej chwili wycofać.',
    hosts: 'Potwierdzam, że prowadzący, których imiona i nazwiska są w programie, wiedzą o tym i zgadzają się na pokazywanie ich na portalu.',
  };
  const HOLD = {
    address: 'Podany adres prowadzi teraz na inną stronę niż dotąd.',
    empty: 'Nie widzimy już na stronie żadnego przyszłego terminu.',
    layout: 'Strona zmieniła układ i nie mamy pewności, czy dobrze ją czytamy.',
    vanished: 'Zniknęła co najmniej połowa przyszłych terminów.',
    vanishing: 'W ciągu ostatnich trzech dni zniknęła co najmniej połowa przyszłych terminów.',
    dates: 'Wiele terminów ma datę, która wygląda na pomyłkę.',
    prices: 'Ponad połowa cen zmieniła się tak mocno, że wygląda to na pomyłkę.',
    flood: 'Nagle przybyło bardzo dużo terminów.',
  };
  const HELD = {
    date: 'Data albo godzina wygląda na pomyłkę.',
    two_dates: 'Nazwa podaje inną datę niż adres strony z biletem.',
    weekday: 'Dzień tygodnia nie zgadza się z datą.',
    price: 'Cena wygląda na pomyłkę.',
    private: 'Tytuł wygląda na sprawę prywatną. Wpisz nazwę, pod którą mamy pokazać ten termin.',
    back: 'Tytuł wygląda na sprawę wewnętrzną obiektu. Wpisz nazwę, pod którą mamy pokazać ten termin.',
    contact: 'W tytule jest telefon albo e-mail. Wpisz nazwę, pod którą mamy pokazać ten termin.',
    none: 'Ten termin nie ma nazwy. Wpisz ją.',
    person: 'W tytule jest imię prowadzącego, a zgoda nie obejmuje imion. Wpisz inną nazwę albo rozszerz zgodę.',
    maybe_person: 'W tytule może być czyjeś imię, a zgoda nie obejmuje imion prowadzących. Jeśli to nie imię, możesz pokazać ten termin.',
    details: 'W nazwie biletu, dodatku albo w opisie jest coś, co wygląda na sprawę prywatną, telefon albo e-mail. Sprawdź, czy goście mogą to zobaczyć.',
    same_term: 'Czy to ten sam termin? Tego dnia był inny, który został ukryty albo poprawiony, a na stronie już go nie ma.',
  };
  const GONE = { cancelled: 'Na stronie obiektu ten termin jest odwołany.', missing: 'Tego terminu nie ma już na stronie obiektu: mógł zostać odwołany albo wyprzedany.' };
  const NEEDS_TITLE = new Set(['private', 'back', 'contact', 'none', 'person']);

  /* ───────────── drobiazgi ───────────── */

  const DAY = 86400000;
  const pad = (n) => String(n).padStart(2, '0');
  const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
  const isDate = (s) => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(ms(s)) && new Date(ms(s)).toISOString().slice(0, 10) === s;
  const isTime = (s) => s === null || s === undefined || (typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s));
  const lastDay = (it) => it.end || it.date;
  const list = (v) => (Array.isArray(v) ? v : []);
  // Sylwester i nocka kończą się po północy: do godziny końca następnego dnia termin nadal trwa, więc nie znika z karty w połowie wieczoru.
  const clockNow = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  function endsNextDay(it) {
    return [it, ...list(it.blocks)].map((b) => (b.from && b.to && b.to < b.from ? b.to : '')).reduce((a, b) => (b > a ? b : a), '');
  }
  const stillOn = (it, today, now) => lastDay(it) >= today || (isDate(lastDay(it)) && !!now && ms(today) - ms(lastDay(it)) === DAY && now < endsNextDay(it));
  const nowFor = (opts, today) => (opts.now !== undefined ? opts.now : today === localDay(new Date()) ? clockNow() : '');
  const FOLD = { 'ł': 'l', 'ß': 'ss', 'ø': 'o', 'đ': 'd', 'æ': 'ae', 'œ': 'oe' };
  const plain = (v) => String(v === undefined || v === null ? '' : v).toLowerCase().replace(/[łßøđæœ]/g, (c) => FOLD[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function hash(text) {                                       // skrót do rozpoznania zmiany; nie służy do niczego tajnego
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }
  const SIGNS = { PLN: 'zł', EUR: '€', GBP: '£', CZK: 'Kč', HUF: 'Ft' };
  const money = (n, cur) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')} ${SIGNS[cur] || cur || 'zł'}`;
  const priceText = (p) => (!p ? 'brak' : p.max > p.min ? `${money(p.min, p.currency)} – ${money(p.max, p.currency)}` : p.min === 0 ? 'bezpłatnie' : money(p.min, p.currency));
  const hoursText = (x) => (!x.from ? 'bez godziny' : x.to ? `${x.from}–${x.to}` : x.from);
  const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  const dayText = (iso) => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1]}`;
  const daysText = (it) => (lastDay(it) > it.date ? `${dayText(it.date)} – ${dayText(lastDay(it))}` : dayText(it.date));

  /* ───────────── pojedynczy termin ───────────── */

  /** Co jest nie tak z tytułem. Na publicznej stronie obiektu joga, masaż czy kolacja to zwykły punkt programu, więc tych słów nie wstrzymujemy. */
  function titleProblem(title) {
    const I = ics();
    if (!I) throw new Error('Najpierw wczytaj assets/aw-ics.js.');
    if (I.hasContact(title)) return 'contact';
    const kind = I.titleKind(title);
    if (kind === 'none' || kind === 'back') return kind;
    if (kind !== 'private') return null;
    const t = plain(title);
    return new RegExp(I.TITLES.private).test(t.replace(new RegExp(I.TITLES.fine, 'g'), ' ')) || new RegExp(I.TITLES.booked).test(t) ? 'private' : null;
  }
  /** Dlaczego nazwa ze strony nie może wyjść na portal, albo null. „Nieczynne” w dniu zamkniętym jest w porządku. */
  function nameProblem(it) {
    if (!it.closed) return it.person ? 'person' : titleProblem(it.title);
    const why = titleProblem(it.title);
    return why === 'private' || why === 'contact' ? why : null;
  }
  /** Nazwa, którą zastępuje własna nazwa właściciela. Gdy ktoś świadomie przepisał nazwę ze strony, nie ma czego ukrywać. */
  const covered = (it, own) => !!nameProblem(it) && (it.person || plain(own) !== plain(it.title));

  /* Bilety, dodatki, kategorie i opis: ta sama ostrożność co przy tytule. „Rezerwacja” czy „wynajem” na początku nazwy biletu to zwykły bilet,
     a w długim opisie „terapia” czy „urodziny” nic nie znaczą, więc tam szukamy tylko kontaktu i terminu zajętego przez konkretne osoby. */
  const namesIn = (it) => [...list(it.blocks).map((b) => b.title), ...list(it.extras).map((x) => x.title), ...list(it.labels)].filter(Boolean);
  function detailLines(it, old, usual) {
    const I = ics(), had = new Set(old ? namesIn(old) : []), out = [];
    const bad = (name, back) => {
      if (!name || had.has(name)) return false;
      if (I.hasContact(name)) return true;
      if (usual && usual.has(plain(name))) return false;      // to samo przy wielu terminach jest stałą ofertą, a nie czyjąś sprawą
      const why = titleProblem(`bilet ${name}`);
      return why === 'private' || (back && why === 'back');
    };
    for (const b of list(it.blocks)) if (bad(b.title, true)) out.push(`Bilet: „${b.title}”`);
    for (const x of list(it.extras)) if (bad(x.title)) out.push(`Dodatek: „${x.title}”`);
    for (const l of list(it.labels)) if (bad(l)) out.push(`Kategoria: „${l}”`);
    if (it.text && !(old && old.text === it.text) && (I.hasContact(it.text) || new RegExp(I.TITLES.booked).test(plain(it.text)))) out.push('Opis terminu');
    return out;
  }
  /** Nazwy, które powtarzają się przy co najmniej trzech terminach albo są już na portalu. */
  function usualNames(items, was) {
    const n = new Map(), put = (it, k) => { if (!nameProblem(it)) for (const x of new Set(namesIn(it).map(plain))) n.set(x, (n.get(x) || 0) + k); };
    for (const it of items) put(it, 1);
    for (const it of was) put(it, LIMITS.common);
    return new Set([...n].filter(([, k]) => k >= LIMITS.common).map(([x]) => x));
  }

  function dateProblem(it, today) {
    if (!isDate(it.date) || !isDate(lastDay(it)) || !isTime(it.from) || !isTime(it.to)) return true;
    if (list(it.blocks).some((b) => !isTime(b.from) || !isTime(b.to) || list(b.times).some((t) => !isTime(t)))) return true;
    return lastDay(it) < it.date || ms(lastDay(it)) - ms(it.date) > LIMITS.spanDays * DAY || ms(it.date) - ms(today) > LIMITS.aheadDays * DAY;
  }

  const amounts = (it) => [...(it.price ? [it.price.min, it.price.max] : []), ...list(it.blocks).map((b) => b.price), ...list(it.extras).map((x) => x.price)].filter((n) => n !== null && n !== undefined);
  const currencyOf = (it) => (it.price && it.price.currency) || 'PLN';
  const jump = (a, b, k) => a > 0 && (b / a >= k || b / a <= 1 / k);
  /** Te same bilety w obu wersjach: po nazwie i godzinie rozpoczęcia. */
  function blockPairs(before, after) {
    const left = list(before.blocks).slice(), out = [];
    for (const b of list(after.blocks)) {
      let i = left.findIndex((x) => plain(x.title) === plain(b.title) && x.from === b.from);
      if (i < 0) i = left.findIndex((x) => plain(x.title) === plain(b.title));
      if (i < 0 && b.from) i = left.findIndex((x) => x.from === b.from && x.to === b.to && !list(after.blocks).some((y) => plain(y.title) === plain(x.title)));
      out.push([i < 0 ? null : left.splice(i, 1)[0], b]);
    }
    return out.concat(left.map((x) => [x, null]));
  }
  const known2 = (n) => n !== null && n !== undefined;
  const pricePairs = (before, after) => (list(before.blocks).length && list(after.blocks).length
    ? blockPairs(before, after).filter(([a, b]) => a && b && known2(a.price) && known2(b.price)).map(([a, b]) => [a.price, b.price])
    : before.price && after.price ? [[before.price.min, after.price.min], ...(before.price.max !== before.price.min || after.price.max !== after.price.min ? [[before.price.max, after.price.max]] : [])] : []);
  const swapped = (before, after) => !!(before.price && after.price && currencyOf(before) !== currencyOf(after));
  /** Przy cenach zmiennych podejrzane jest tylko 0 zł i wzrost ponad trzykrotny. */
  const wild = (a, b) => a > 0 && (b === 0 || b / a > LIMITS.priceJump);

  function priceProblem(it, before, rising) {
    const top = TOP_PRICE[currencyOf(it)] || TOP_PRICE.PLN;
    if (amounts(it).some((n) => typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > top)) return true;
    const free = !!it.price && it.price.max === 0;           // „dziecko do lat 3: 0 zł” obok zwykłych biletów to nie pomyłka
    if (!before) return !!rising && free;
    if (blockPairs(before, it).some(([a, b]) => a && b && a.price > 0 && b.zero)) return true;
    if (swapped(before, it) || (rising && free && before.price && before.price.max > 0)) return true;
    return pricePairs(before, it).some(([a, b]) => (rising ? wild(a, b) : jump(a, b, LIMITS.priceJump)));
  }
  /** Ten sam termin z cenami z innej wersji. Bilety i dodatki, których tam nie ma, zostają ze swoją ceną. */
  function withPrices(it, from) {
    const blocks = blockPairs(from, it).filter(([, b]) => b).map(([a, b]) => (a ? { ...b, price: a.price } : b)), paid = blocks.map((b) => b.price).filter(known2);
    const extras = list(it.extras).map((x) => { const o = list(from.extras).find((y) => plain(y.title) === plain(x.title)); return o ? { ...x, price: o.price } : x; });
    const cur = currencyOf(from.price ? from : it);
    return { ...it, blocks, extras, price: blocks.length && paid.length ? { min: Math.min(...paid), max: Math.max(...paid), currency: cur } : blocks.length && list(from.blocks).length ? null : from.price || null };
  }
  /** O ile łącznie podrożały bilety, których cenę znamy z obu odczytów. */
  const climb = (before, after) => pricePairs(before, after).reduce((s, [a, b]) => s + b - a, 0);

  /** Powód, dla którego ten termin czeka na właściciela, albo null. Tego, co już jest na portalu, nie sprawdzamy drugi raz. */
  function itemProblem(it, before, today, more) {
    const { rising, usual } = more || {};
    if (dateProblem(it, today)) return 'date';
    if (it.doubt && !(before && before.doubt === it.doubt && before.date === it.date)) return HELD[it.doubt] ? it.doubt : 'date';
    if (priceProblem(it, before, rising)) return 'price';
    const why = nameProblem(it), old = before && !nameProblem(before) ? before : null;      // zakryta nazwa: bilety i opis też nie były jeszcze widoczne
    if (why && !(before && before.title === it.title)) return why;
    if (!why && it.maybe && !(before && before.title === it.title)) return 'maybe_person';
    return !why && detailLines(it, old, usual).length ? 'details' : null;
  }

  /* ───────────── różnice ───────────── */

  // Baza oddaje pola obiektu w innej kolejności niż czytnik, więc przed porównaniem je układamy.
  const orderly = (v) => (Array.isArray(v) ? v.map(orderly) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, orderly(v[k])])) : v === undefined ? null : v);
  const sameJson = (a, b) => JSON.stringify(orderly(a)) === JSON.stringify(orderly(b));
  const names = (v) => list(v).join(', ') || 'nie podano';
  const blockKey = (b) => [b.from, b.to, plain(b.title), b.price === undefined ? null : b.price];

  function blockLines(before, after) {
    const cur = currencyOf(after), out = [], cost = (p) => (p === null || p === undefined ? 'bez ceny' : p === 0 ? 'bezpłatnie' : money(p, cur));
    const label = (b) => (b.title ? `„${b.title}”` : hoursText(b));
    for (const [a, b] of blockPairs(before, after)) {
      if (!a) out.push(`Nowy bilet: ${label(b)}${b.from && b.title ? `, ${hoursText(b)}` : ''}, ${cost(b.price)}`);
      else if (!b) out.push(`Nie ma już biletu: ${label(a)}`);
      else {
        if (plain(a.title) !== plain(b.title)) out.push(`Bilet: ${label(a)} → ${label(b)}`);
        if (a.from !== b.from || a.to !== b.to) out.push(`${label(b)}: ${hoursText(a)} → ${hoursText(b)}`);
        if (!sameJson(a.price, b.price)) out.push(`${label(b)}: ${cost(a.price)} → ${cost(b.price)}`);
        if (a.times && b.times && !sameJson(a.times, b.times)) out.push(`${label(b)}, seanse: ${a.times.join(', ')} → ${b.times.join(', ')}`);
      }
    }
    return out;
  }

  /** Różnice widoczne dla gościa: { fields, lines }. Puste fields = nic, o czym warto pisać w dzienniku. */
  function differences(before, after) {
    const fields = [], lines = [];
    const put = (field, line) => { if (!fields.includes(field)) fields.push(field); if (line) lines.push(line); };
    if (before.date !== after.date || lastDay(before) !== lastDay(after)) put('date', `Termin: ${daysText(before)} → ${daysText(after)}`);
    if (before.from !== after.from || (before.to || null) !== (after.to || null)) put('hours', `Godziny: ${hoursText(before)} → ${hoursText(after)}`);
    if (String(before.title).trim() !== String(after.title).trim()) put('title', `Nazwa: „${before.title}” → „${after.title}”`);
    if (!!before.closed !== !!after.closed) put('closed', after.closed ? 'Ten dzień jest teraz nieczynny' : 'Ten dzień jest znowu czynny');
    if (list(before.blocks).length || list(after.blocks).length) {
      const L = blockLines(before, after);
      if (L.length) { put('tickets'); lines.push(...L); }
    } else if (!sameJson(before.price, after.price)) put('price', `Cena: ${priceText(before.price)} → ${priceText(after.price)}`);
    if (list(before.blocks).length + list(after.blocks).length && swapped(before, after)) put('price', `Waluta: ${currencyOf(before)} → ${currencyOf(after)}`);
    if (!sameJson(list(before.hosts), list(after.hosts))) put('hosts', `Prowadzący: ${names(before.hosts)} → ${names(after.hosts)}`);
    if ((before.text || '') !== (after.text || '')) put('text', 'Zmieniony opis');
    if (!sameJson(list(before.extras).map((x) => [plain(x.title), x.price]), list(after.extras).map((x) => [plain(x.title), x.price]))) put('extras', 'Zmienione dodatki do biletu');
    return { fields, lines };
  }

  /** Podpis wersji terminu: inny, gdy zmieniło się coś, co widzi gość. Z quiet = true (ceny zmienne) sama cena podpisu nie zmienia. */
  const sign = (it, quiet) => (quiet ? '~' : '') + hash(JSON.stringify([it.date, lastDay(it), it.from || null, it.to || null, it.title, !!it.closed, it.price && !quiet ? [it.price.min, it.price.max, it.price.currency] : null, list(it.hosts), it.text || '', list(it.blocks).map((b) => blockKey(quiet ? { ...b, price: null } : b)), list(it.extras).map((x) => [x.title, quiet ? null : x.price])]));

  /* ───────────── dwa odczyty ───────────── */

  /** Pary [było, jest]. Najpierw po kluczu, potem ten sam dzień i godzina, a na końcu ta sama, niepowtarzalna nazwa w innym terminie. */
  function pairUp(was, now) {
    const pairs = [], left = new Map(was.map((x) => [x.key, x])), rest = [];
    for (const n of now) { const w = left.get(n.key); if (w) { left.delete(n.key); pairs.push([w, n]); } else rest.push(n); }
    const count = (items, f) => { const m = new Map(); for (const x of items) { const k = f(x); if (k !== null) m.set(k, (m.get(k) || 0) + 1); } return m; };
    const pass = (f, wasPool, nowPool) => {
      const a = count(wasPool || [...left.values()], f), b = count(nowPool || rest, f);
      for (const w of [...left.values()]) {
        const k = f(w); if (k === null || a.get(k) !== 1 || b.get(k) !== 1) continue;
        const i = rest.findIndex((n) => f(n) === k); if (i < 0) continue;
        if (wasPool && Math.abs(ms(w.date) - ms(rest[i].date)) > 45 * DAY) continue;
        pairs.push([w, rest[i]]); left.delete(w.key); rest.splice(i, 1);
      }
    };
    pass((x) => `${x.date}|${x.from || ''}|${plain(x.title)}`);
    pass((x) => `${x.date}|${x.from || ''}`);
    pass((x) => (plain(x.title) ? `${x.date}|${plain(x.title)}` : null));
    pass((x) => plain(x.title) || null, was, now);
    return { pairs, missing: [...left.values()], fresh: rest };
  }

  function compare(prev, next, options) {
    const opts = options || {}, today = opts.today || localDay(new Date()), skip = new Set(opts.skip || []), scope = opts.scope, rising = !!opts.rising && (!scope || scope.includes('prices'));
    const clock = nowFor(opts, today), ahead = (it) => stillOn(it, today, clock) || !isDate(lastDay(it));
    const was = prev ? list(prev.items).filter(ahead) : [], read = prev ? carry(was, next.items) : list(next.items), all = twins(was, (scope ? limit(read, scope) : read).filter(ahead));
    let now = all.filter((x) => !x.cancelled); const marked = new Set(all.filter((x) => x.cancelled).map((x) => x.key)), unsure = new Set(next.unsure || []);
    if (prev && next.noPrices) now = keepPrices(was, now);
    const { pairs, missing, fresh } = comeBack(pairUp(was, now), opts.marks);
    const more = { rising, usual: usualNames(now, was) };
    const out = { first: !prev, partial: !!next.partial, hold: [], added: [], changed: [], gone: [], held: [], quiet: [], same: 0, skipped: 0, prices: 0, risen: [], rises: 0 }, moves = [];
    const hold = (code, count, of) => out.hold.push({ code, text: HOLD[code], ...(count === undefined ? {} : { count, of }) });
    let odd = 0;
    const wait = (kind, code, item, extra) => { const x = { lines: [], ...extra }; out.held.push({ key: item.key, kind, item, before: null, fields: [], ...x, lines: code === 'details' ? [...x.lines, ...detailLines(item, x.before && !nameProblem(x.before) ? x.before : null, more.usual).filter((l) => !x.lines.some((y) => y.includes(l.replace(/^[^„]*/, '')) && l.includes('„')))] : x.lines, code, text: HELD[code], needsTitle: NEEDS_TITLE.has(code) }); };
    const refused = (key, it) => skip.has(key) || skip.has(`${key}@${sign(it)}`) || (rising && skip.has(`${key}@${sign(it, true)}`));

    for (const { it, ask } of fresh) {
      const code = itemProblem(it, null, today, more) || (ask ? 'same_term' : null);
      if (code === 'date' || it.doubt) odd++;
      if (refused(it.key, it)) { out.skipped++; continue; }
      if (code) wait('added', code, it); else out.added.push(it);
    }
    for (const [before, found] of pairs) {
      const moved = found.key === before.key ? found : { ...found, key: before.key }, after = next.noPrices && moved !== found ? keepPrices([before], [moved])[0] : moved;      // stary klucz zostaje, bo trzymają się go poprawki właściciela
      const d = differences(before, after), calm = differences(before, withPrices(after, before)), onlyPrice = d.fields.length > 0 && !calm.fields.length && !swapped(before, after), move = onlyPrice ? climb(before, after) : 0;
      if (!d.fields.length) { out.same++; if (!sameJson(before, after)) out.quiet.push(after); continue; }
      if (move) moves.push(move);
      if (move > 0) out.risen.push(before.key);
      const oddPrice = priceProblem(after, before, rising);
      if (rising && !oddPrice && !dateProblem(after, today)) {
        if (onlyPrice) { out.same++; out.prices++; out.quiet.push(after); continue; }
        const fresher = withPrices(before, after);            // reszta zmian może czekać na właściciela, a cena ma być aktualna od razu
        if (!sameJson(before, fresher)) out.quiet.push(fresher);
      }
      const code = itemProblem(after, before, today, more), shown = rising && !oddPrice ? calm : d;
      if (code === 'date' || code === 'weekday' || code === 'two_dates') odd++;
      if (refused(before.key, after)) { out.skipped++; continue; }
      if (code) wait('changed', code, after, { before, ...shown }); else out.changed.push({ key: before.key, before, after, ...shown });
    }
    if (!rising && moves.length && moves.every((n) => n > 0)) out.rises = moves.length;

    /* zniknięte: tylko od jutra (dzisiejsze bilety sklepy często zdejmują przed początkiem), tylko w odczytanym okresie i tylko przy pełnym odczycie */
    const within = (it) => it.date > today && (!next.from || it.date >= next.from) && (!next.to || it.date <= next.to);
    const lost = missing.filter((it) => within(it) && (marked.has(it.key) || !(unsure.has(it.key) || next.partial)));
    for (const it of missing) if (marked.has(it.key) && !lost.includes(it)) lost.push(it);
    const kept = lost.filter((it) => skip.has(`${it.key}@gone`)).length;          // właściciel kazał je zostawić, więc nie liczą się do hamulca
    for (const it of lost) {
      if (skip.has(`${it.key}@gone`)) { out.skipped++; continue; }
      const code = marked.has(it.key) ? 'cancelled' : 'missing';
      out.gone.push({ key: it.key, item: it, code, text: GONE[code] });
    }

    /* hamulce na cały odczyt */
    if (odd > Math.max(2, now.length * 0.2)) hold('dates', odd, now.length);
    if (prev && was.length) {
      const future = was.filter(within), hostOf = (r) => String((r.source && r.source.host) || '').replace(/^www\./, '');
      if (hostOf(prev) && hostOf(next) && hostOf(prev) !== hostOf(next)) hold('address');
      const n = lost.length - kept, lately = Math.max(0, Math.floor(opts.recent) || 0), half = (k, of) => k * 2 > of || (k > 1 && k * 2 === of);
      if (!now.length && !next.partial) { if (future.length) hold('empty'); } else {
        if (n && future.length && half(n, future.length)) hold('vanished', n, future.length);
        else if (n && lately && n + lately > 2 && half(n + lately, future.length + lately)) hold('vanishing', n + lately, future.length + lately);
        if (now.length && layoutChanged(prev, next, was, now, pairs.length)) hold('layout');
      }
      const priced = pairs.flatMap(([a, b]) => { const p = pricePairs(a, b); return p.length ? [swapped(a, b) || p.filter(([x, y]) => (rising ? wild(x, y) : jump(x, y, 2))).length * 2 > p.length] : []; });
      if (priced.length >= 4 && priced.filter(Boolean).length * 2 > priced.length) hold('prices', priced.filter(Boolean).length, priced.length);
      if (fresh.length > LIMITS.flood && fresh.length > 3 * was.length) hold('flood', fresh.length, was.length);
    }
    return out;
  }

  function layoutChanged(prev, next, was, now, paired) {
    if (was.length < 4) return false;
    const kind = (r) => (r.source && r.source.kind) || '', share = (items, f) => items.filter(f).length / items.length;
    if (kind(prev) && kind(next) && kind(prev) !== kind(next) && paired < was.length * 0.8) return true;
    const lostField = (f) => share(was, f) >= 0.6 && share(now, f) < 0.3;
    if (lostField((x) => !!x.from) || lostField((x) => !!x.price) || lostField((x) => list(x.blocks).some((b) => known2(b.price)))) return true;
    const titles = (items) => new Set(items.map((x) => plain(x.title))).size;
    return now.length >= 4 && titles(was) >= 3 && titles(now) === 1;
  }

  /** „ODWOŁANE: Rytuał solny” dostaje na liście inny klucz niż „Rytuał solny”. Łączymy je po dniu, godzinie i nazwie, żeby napisać „odwołane”, a nie „zniknął”. */
  function twins(was, all) {
    if (!was.length || !all.some((x) => x.cancelled)) return all;
    const at = (x) => `${x.date}|${x.from || ''}|${plain(x.title)}`, old = new Set(was.map((x) => x.key)), open = new Set(all.filter((x) => !x.cancelled).map((x) => x.key));
    const by = new Map(was.filter((x) => !open.has(x.key)).map((x) => [at(x), x.key]));
    return all.map((x) => (x.cancelled && !old.has(x.key) && by.has(at(x)) ? { ...x, key: by.get(at(x)) } : x));
  }

  /** Termin wrócił pod innym kluczem w dniu, w którym właściciel coś ukrył albo poprawił. Ta sama nazwa: to ten termin, więc zachowuje klucz i poprawki. Inna nazwa: pytamy. */
  function comeBack({ pairs, missing, fresh }, marks) {
    const here = new Set(pairs.flatMap(([a, b]) => [a.key, b.key])), away = list(marks).filter((m) => m && isDate(m.date) && !here.has(m.key) && !fresh.some((f) => f.key === m.key)), rest = [], left = new Map(missing.map((x) => [x.key, x]));
    for (const it of fresh) {
      const day = away.filter((m) => m.date === it.date), named = day.filter((m) => plain(m.title) && plain(m.title) === plain(it.title));
      if (named.length !== 1 || fresh.filter((f) => f.date === it.date && plain(f.title) === plain(it.title)).length !== 1) { rest.push({ it, ask: day.length > 0 }); continue; }
      const key = named[0].key; away.splice(away.indexOf(named[0]), 1);
      if (left.has(key)) { pairs.push([left.get(key), it]); left.delete(key); } else rest.push({ it: { ...it, key }, ask: false });
    }
    return { pairs, missing: [...left.values()], fresh: rest };
  }

  /** Sklep pokazał terminy, ale nie ceny biletów: zostają ceny i dostępność z poprzedniego odczytu. */
  function keepPrices(was, now) {
    const old = new Map(was.map((x) => [x.key, x]));
    return now.map((it) => {
      const o = old.get(it.key); if (!o) return it;
      if (list(it.blocks).length < list(o.blocks).length || (!list(o.blocks).length && list(it.blocks).length)) return { ...it, blocks: o.blocks, extras: o.extras, from: o.from, to: o.to, price: o.price, soldOut: o.soldOut };
      const x = withPrices(it, o);
      return { ...x, extras: list(x.extras).length < list(o.extras).length ? o.extras : x.extras, soldOut: o.soldOut, blocks: x.blocks.map((b) => { const y = list(o.blocks).find((q) => q.from === b.from && plain(q.title) === plain(b.title)); return y ? { ...b, soldOut: y.soldOut } : b; }) };
    });
  }

  /** Najbliższe dni oraz te, na które bilety się kończą albo właśnie podrożały, sprawdzamy co godzinę. Ma to sens tylko przy cenach zmiennych. */
  function busy(items, options) {
    const { today = localDay(new Date()), risen } = options || {}, up = new Set(risen || []), upto = (n) => new Date(ms(today) + n * DAY).toISOString().slice(0, 10), near = upto(LIMITS.nearDays), hot = upto(LIMITS.hotDays);
    return list(items).some((x) => !x.closed && !x.cancelled && lastDay(x) >= today && (x.date <= near || (x.date <= hot && (x.soldOut || up.has(x.key) || list(x.blocks).some((b) => b.soldOut)))));
  }

  /* ───────────── co trafia na portal ───────────── */

  function settle(prev, diff, options) {
    const opts = options || {}, today = opts.today || localDay(new Date()), edits = opts.edits || {};
    const all = opts.accept === 'all', yes = new Set(Array.isArray(opts.accept) ? opts.accept : []);
    const auto = opts.mode !== 'ask' && !diff.hold.length;
    const items = new Map(list(prev && prev.items).filter((x) => stillOn(x, today, nowFor(opts, today))).map((x) => [x.key, x])), waiting = [], applied = [];
    const go = (key) => auto || all || yes.has(key), why = diff.hold.length ? 'hold' : 'ask';
    for (const it of diff.quiet) if (items.has(it.key) && !diff.hold.length) items.set(it.key, it);
    for (const it of diff.added) { if (go(it.key)) { items.set(it.key, it); applied.push({ key: it.key, kind: 'added' }); } else waiting.push({ key: it.key, kind: 'added', item: it, why }); }
    for (const c of diff.changed) { if (go(c.key)) { items.set(c.key, c.after); applied.push({ key: c.key, kind: 'changed' }); } else waiting.push({ key: c.key, kind: 'changed', item: c.after, before: c.before, lines: c.lines, why }); }
    for (const g of diff.gone) { if (go(g.key)) { items.delete(g.key); applied.push({ key: g.key, kind: 'gone' }); } else waiting.push({ key: g.key, kind: 'gone', item: g.item, text: g.text, why }); }
    for (const h of diff.held) {                              // te przechodzą tylko po decyzji właściciela, a gdy trzeba, z jego nazwą
      const named = !h.needsTitle || !!String((edits[h.key] || {}).title || '').trim();
      if ((all || yes.has(h.key)) && named && h.code !== 'date') { items.set(h.key, h.item); applied.push({ key: h.key, kind: h.kind }); }
      else waiting.push({ key: h.key, kind: h.kind, item: h.item, before: h.before, lines: h.lines, why: h.code, text: h.text, needsTitle: h.needsTitle });
    }
    return { items: [...items.values()].sort(byTime), waiting, applied };
  }
  const byTime = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.from || '') < (b.from || '') ? -1 : (a.from || '') > (b.from || '') ? 1 : a.key < b.key ? -1 : 1);

  function carry(before, after) {
    const old = new Map(list(before).map((x) => [x.key, x]));
    return list(after).map((it) => {
      const o = old.get(it.key);
      if (it.detail !== false || !o || !o.stamp || o.stamp !== it.stamp) return it;
      const people = [...new Set([...list(it.names), ...list(o.names)])];      // imię prowadzącego znamy z opisu biletu, którego teraz nie czytaliśmy
      return { ...it, ...(people.length ? { names: people } : {}), ...(o.person ? { person: true } : {}), ...(o.maybe ? { maybe: true } : {}), detail: o.detail, text: it.text || o.text || null, hosts: list(it.hosts).length ? it.hosts : list(o.hosts), blocks: list(it.blocks).map((b) => { const x = list(o.blocks).find((y) => y.from === b.from && plain(y.title) === plain(b.title)); return b.times || !x || !x.times ? b : { ...b, times: x.times, ...(x.split ? { split: x.split } : {}) }; }) };
    });
  }
  const known = (items) => Object.fromEntries(list(items).filter((x) => x.stamp && x.detail).map((x) => [x.key, x.stamp]));

  function limit(items, scope) {
    const has = (k) => list(scope).includes(k);
    return list(items).map((it) => {
      const x = { ...it, blocks: list(it.blocks).map((b) => ({ ...b })), extras: list(it.extras).slice() }, named = list(it.names);
      if (!has('prices')) { x.price = null; x.extras = []; for (const b of x.blocks) b.price = null; }
      if (!has('texts')) x.text = null;
      if (!has('hosts')) {
        x.hosts = [];
        if (named.includes('text')) x.text = null;
        if (named.includes('blocks')) for (const b of x.blocks) b.title = '';
        if (named.includes('blocks') || named.includes('extras')) x.extras = [];        // sama cena bez nazwy dodatku nic nie mówi
        if (named.includes('blocks') || named.includes('labels')) x.labels = [];
        if (named.includes('title')) x.person = true;
        else if (named.includes('title?')) x.maybe = true;
      }
      return x;
    });
  }

  /** Gdy właściciel wpisał godziny albo cenę całego terminu: jeden bilet dostaje je wprost, a kilka biletów ustępuje jego wersji. Pole blocks zastępuje całą listę biletów. */
  function ownBlocks(it, x, own) {
    if (own.includes('blocks') || !own.some((k) => ['from', 'to', 'price'].includes(k)) || !list(it.blocks).length) return x;
    const b = it.blocks[0];
    return { ...x, blocks: it.blocks.length > 1 ? [] : [{ ...b, from: own.includes('from') ? x.from : b.from, to: own.includes('to') ? x.to : b.to, price: own.includes('price') ? x.price.min : b.price }] };
  }
  const EDITABLE = ['title', 'text', 'from', 'to', 'price', 'hosts', 'blocks'];
  /** Nazwy ze strony nie wolno pokazać, więc razem z nią znikają nazwy biletów, dodatki, opis i adres: w nich zwykle stoi to samo. */
  const cover = (it) => ({ ...it, text: null, url: null, extras: [], labels: [], blocks: list(it.blocks).map((b) => ({ ...b, title: '' })) });
  /** Czy bez własnej nazwy właściciela tego terminu nie wolno pokazać. */
  const needsName = (it) => !!nameProblem(it);
  function withEdits(items, edits) {
    const of = (it) => (edits || {})[it.key] || {}, named = (it) => String(of(it).title || '').trim();
    return list(items).filter((it) => !of(it).hidden && (named(it) || !needsName(it))).map((it) => {
      const e = of(it), own = EDITABLE.filter((k) => e[k] !== undefined && e[k] !== null && e[k] !== ''), src = own.includes('title') && covered(it, e.title) ? cover(it) : it;
      return own.length ? { ...ownBlocks(src, { ...src, ...Object.fromEntries(own.map((k) => [k, e[k]])) }, own), edited: own } : src;
    });
  }

  /* ───────────── dzień po dniu, dla kalendarza na karcie ───────────── */

  const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3), late = (t) => (mins(t) < 360 ? mins(t) + 1440 : mins(t));
  function partOfDay(b) {
    if (/rodzin|dziec|famil|kinder|rodin/.test(plain(b.title))) return 'family';
    if (mins(b.from) >= 21 * 60 + 30 || mins(b.from) < 360) return 'night';
    if (mins(b.from) >= 17 * 60) return 'evening';
    if (b.to && late(b.to) - mins(b.from) >= 6 * 60) return 'day';
    return mins(b.from) < 13 * 60 ? 'early' : 'afternoon';
  }
  const web = (u) => (/^https?:\/\/[^\s"<>]+$/i.test(u || '') ? u : '');      // „javascript:” i podobne nie trafią do odnośnika
  function toDays(items) {
    const days = new Map();
    for (const it of list(items)) { if (!days.has(it.date)) days.set(it.date, []); days.get(it.date).push(it); }
    return [...days].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([date, group]) => {
      const open = group.filter((x) => !x.closed);
      if (!open.length) return { date, closed: true, title: group[0].title || 'Nieczynne', blocks: [], hosts: [] };
      const main = open.slice().sort((a, b) => list(b.blocks).length - list(a.blocks).length || byTime(a, b))[0], blocks = [], extras = [], starts = [];
      for (const it of [main, ...open.filter((x) => x !== main)]) {
        const same = (b) => it !== main && blocks.find((x) => x.from === b.from && x.to === b.to);
        const rows = list(it.blocks).length ? it.blocks : [{ from: it.from, to: it.to, title: it.title, price: it.price ? it.price.min : null, soldOut: it.soldOut }];
        for (const b of rows) {
          const name = (it !== main && rows.length === 1 && it.title) || b.title || it.title;
          const twin = same(b);                               // ta sama pora sprzedawana też osobno, np. nocka
          if (twin) { if (twin.price === null && b.price !== undefined) twin.price = b.price; continue; }
          if (b.from && !b.to) { starts.push({ t: b.from, n: name, price: b.price === undefined ? null : b.price }); continue; }
          if (!b.from) { extras.push({ n: name, price: b.price === undefined ? null : b.price }); continue; }
          blocks.push({ k: partOfDay({ ...b, title: name }), from: b.from, to: b.to, name, price: b.price === undefined ? null : b.price, ok: !b.soldOut, ...(b.times ? { times: b.times } : {}), ...(b.split ? { split: b.split } : {}), ...(it !== main && web(it.url) ? { url: web(it.url) } : {}) });
        }
        extras.push(...list(it.extras).filter((x) => x.title).map((x) => ({ n: x.title, price: x.price })));
      }
      // same godziny rozpoczęcia: przy kilku to plan ceremonii, przy jednej zwykła linijka
      starts.sort((a, b) => late(a.t) - late(b.t));
      if (starts.length > 1) { const paid = [...new Set(starts.map((s) => s.price))], from = starts[0].t, to = starts[starts.length - 1].t; blocks.push({ k: partOfDay({ from, to, title: '' }), from, to, name: 'Ceremonie', price: paid.length === 1 ? paid[0] : null, ok: true, rows: starts.map((s) => ({ t: s.t, n: s.n })) }); }
      else for (const s of starts) extras.push({ n: `${s.n}, godz. ${s.t}`, price: s.price });
      for (const b of blocks) if (b.k === 'day' && blocks.some((x) => x !== b && x.times)) { delete b.times; delete b.split; }        // te same seanse stoją już przy popołudniu i wieczorze
      blocks.sort((a, b) => mins(a.from) - mins(b.from) || late(a.to) - late(b.to));
      return { date, special: open.some((x) => list(x.labels).some((l) => /specjal|special|event|sylwest/.test(plain(l)))), title: main.title, text: main.text || '', hosts: [...new Set(open.flatMap((x) => list(x.hosts)))], guests: [], blocks, extras, url: web(main.url) };
    });
  }

  function fromProgram(P) {
    const items = list(P && P.days).map((d) => {
      const blocks = list(d.blocks).map((b) => ({ from: b.from, to: b.to, title: b.name || '', price: b.price === undefined ? null : b.price, soldOut: b.ok === false, times: list(b.times).length ? b.times : null, ...(b.split ? { split: b.split } : {}) }));
      const paid = blocks.map((b) => b.price).filter((n) => typeof n === 'number'), starts = blocks.map((b) => b.from).sort(), ends = blocks.map((b) => b.to).sort((a, b) => late(a) - late(b));
      return {
        key: `dzien:${d.date}`, date: d.date, end: d.date, from: starts[0] || null, to: ends[ends.length - 1] || null, title: d.title, text: d.text || null, hosts: [...list(d.guests), ...list(d.hosts)],
        price: paid.length ? { min: Math.min(...paid), max: Math.max(...paid), currency: 'PLN' } : null, blocks, extras: list(d.extras).map((x) => ({ title: x.n, price: x.price })), url: d.url || null,
        labels: d.special ? ['Wieczór specjalny'] : [], soldOut: false, cancelled: false, closed: !!d.closed, doubt: null, names: [], detail: true,
      };
    });
    const shop = (P && (P.shop || P.busy)) || '', host = (/^https?:\/\/(?:www\.)?([^/]+)/.exec(shop) || [])[1] || '';
    return { source: { kind: 'woocommerce', label: KINDS.woocommerce, name: (P && P.name) || '', host, shown: shop.replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, ''), pages: 0 }, items, readAt: (P && P.checked) || null };
  }

  function freshness(okAt, now) {
    const at = okAt ? new Date(okAt) : null;
    if (!at || Number.isNaN(at.getTime())) return { days: null, stale: true, text: 'Tego programu jeszcze nie sprawdziliśmy.' };
    const days = Math.max(0, Math.floor(((now === undefined ? Date.now() : +new Date(now)) - at) / DAY)), date = `${at.getDate()}.${pad(at.getMonth() + 1)}.${at.getFullYear()}`;
    return days >= LIMITS.staleDays ? { days, stale: true, text: `Program może być nieaktualny. Ostatnio sprawdziliśmy go ${date}.` } : { days, stale: false, text: `Program ze strony obiektu, sprawdzony ${date}. Może się zmienić.` };
  }

  const form = (n, one, few, many) => (n === 1 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  /** Wynik sprawdzenia jednym zdaniem. Przyjmuje porównanie albo same liczby. */
  function summary(r) {
    const n = (v) => (Array.isArray(v) ? v.length : v || 0), added = n(r.added), changed = n(r.changed), gone = n(r.gone), left = n(r.waiting === undefined ? r.held : r.waiting);
    const parts = [[added, ['nowy', 'nowe', 'nowych']], [changed, ['zmieniony', 'zmienione', 'zmienionych']], [gone, ['zdjęty', 'zdjęte', 'zdjętych']]].filter(([k]) => k).map(([k, w], i) => `${k} ${form(k, ...w)}${i ? '' : ` ${form(k, 'termin', 'terminy', 'terminów')}`}`);
    const wait = left ? `${left}${parts.length ? '' : ` ${form(left, 'termin', 'terminy', 'terminów')}`} ${form(left, 'czeka', 'czekają', 'czeka')} na Twoją decyzję.` : '';
    return [parts.length ? `${parts.join(', ')}.` : '', wait].filter(Boolean).join(' ') || 'Bez zmian.';
  }

  return { compare, settle, carry, known, busy, limit, withEdits, needsName, toDays, fromProgram, freshness, summary, stillOn, sign, hash, plain, titleProblem, priceText, hoursText, daysText, KINDS, SCOPES, CONSENT, HOLD, HELD, GONE, LIMITS };
});
