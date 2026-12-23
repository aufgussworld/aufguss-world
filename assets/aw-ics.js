/* aufguss.world: czytnik kalendarzy w formacie iCal (.ics). Jeden dla przeglądarki i programu importu.
   Przeglądarka: window.AWIcs, Node: require('../assets/aw-ics.js'). Bez zależności, bez sieci, bez zapisu.

   AWIcs.parse(tekst albo bajty, { from, to, tz }) → { ok, error, name, tz, sourceTz, from, to, partial, unsure, events, warnings }
     from, to   'RRRR-MM-DD' (włącznie), Date albo milisekundy; domyślnie od wczoraj do 12 miesięcy naprzód
     tz         strefa, w której podajemy godziny; domyślnie Europe/Warsaw (patrz AWIcs.zoneOf)
     events     [{ uid, key, title, start:'RRRR-MM-DDTHH:mm', end, allDay, location, url:null, private, cancelled, recurring }]
                całodniowe: start o 00:00 pierwszego dnia, end o 23:59 OSTATNIEGO dnia
     key        uid + '|' + data powtórzenia ('uid|2027-01-05'); przy wydarzeniu bez powtórzeń po kresce nie ma nic.
                Data to pierwotny dzień tego terminu, więc przesunięcie jednego spotkania nie zmienia klucza.
     warnings   [{ code, text, count? }], teksty gotowe do pokazania
     error      { code, text }, gdy z pliku nic się nie da odczytać: not_calendar | html_page | too_large
     partial    true, gdy lista jest niepełna: nie wolno z niej wnioskować, że coś odwołano
     unsure     [uid] wydarzeń, których terminów nie umieliśmy policzyć: ich brak też nie oznacza odwołania
   AWIcs.readFile(plik z <input type=file>, opcje) → Promise z tym samym wynikiem
   AWIcs.portalDates(wydarzenie) → { start, end, time, endTime }   daty jak w data/events-data.js; noc 20:00–2:00 to jeden dzień
   AWIcs.maskAddress(adres) → 'calendar.google.com/…/basic.ics'    jedyna postać adresu, którą wolno pokazać i zapisać
   AWIcs.baseUid(uid)       → Google po zmianie „tego i następnych” dodaje do uid końcówkę _R…; ta funkcja ją zdejmuje
   AWIcs.zoneOf('lt')       → strefa kraju obiektu (kod flagi)
   AWIcs.titleKind(tytuł)   → 'sauna' | 'private' | 'back' | 'none' | 'other': saunowe, prywatna sprawa, sprawa wewnętrzna obiektu, brak tytułu, inne
   AWIcs.hasContact(tytuł)  → true, gdy w tytule jest telefon albo e-mail

   Prywatność: opisów, uczestników, organizatora, załączników i linków w ogóle nie zapamiętujemy przy czytaniu,
   a adresy stron i e-maile wycinamy także z tytułu i miejsca. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AWIcs = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_BYTES = 5 * 1024 * 1024;
  const MAX_EVENTS = 3000;          // po rozwinięciu powtórzeń
  const MAX_COLLECT = 20000;        // tyle najwyżej zbieramy, zanim wybierzemy 3000 najbliższych
  const MAX_STEPS = 600000;         // praca przy powtórzeniach na cały plik: złośliwa reguła niczego nie zawiesi
  const MAX_STEPS_RULE = 150000;    // i na jedną regułę
  const MAX_CHANGES = 2000;         // tyle zmienionych terminów jednej serii czytamy
  const MAX_ZONES = 200;            // i tyle różnych nazw stref w pliku
  const DAY = 86400000, MIN = 60000;
  const DEFAULT_TZ = 'Europe/Warsaw';

  const TEXTS = {
    not_calendar: 'To nie jest plik kalendarza. Potrzebny jest plik z końcówką .ics.',
    html_page: 'To jest strona internetowa, a nie kalendarz w formacie iCal.',
    too_large: 'Kalendarz jest za duży. Przyjmujemy pliki do 5 MB.',
    no_events: 'W tym kalendarzu nie ma wydarzeń w wybranym okresie.',
    truncated: 'Plik kalendarza jest ucięty. Pokazujemy to, co udało się odczytać. Najlepiej pobierz go jeszcze raz.',
    too_many_events: 'W kalendarzu jest bardzo dużo wydarzeń. Pokazujemy 3000 najbliższych.',
    rule_too_long: 'Nie wszystkie powtarzające się wydarzenia udało się rozpisać na terminy.',
    rule_unsupported: 'Część wydarzeń powtarza się w sposób, którego nie umiemy odczytać. Pokazujemy tylko ich pierwszy termin.',
    tz_unknown: 'Nie rozpoznaliśmy strefy czasowej części wydarzeń. Sprawdź ich godziny.',
    bad_event: 'Część wydarzeń ma błędną datę, więc je pominęliśmy.',
    duplicate_uid: 'Kilka wydarzeń ma w kalendarzu ten sam identyfikator. Pokazujemy najnowsze z nich.',
  };

  /* ───────────── bajty i linie ───────────── */

  /** Bajty → tekst. Długie linie bywają łamane w środku litery „ż”, dlatego sklejamy je przed odczytem znaków. */
  function decode(input) {
    if (typeof input === 'string') return input;
    let b = input instanceof Uint8Array ? input : new Uint8Array(input.buffer ? input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength) : input);
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
    if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
    const out = new Uint8Array(b.length); let n = 0;
    for (let i = 0; i < b.length; i++) {
      const nl = b[i] === 13 && b[i + 1] === 10 ? 2 : b[i] === 10 || b[i] === 13 ? 1 : 0;
      if (nl && (b[i + nl] === 32 || b[i + nl] === 9)) { i += nl; continue; }
      out[n++] = b[i];
    }
    b = out.subarray(0, n);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1250').decode(b); }
  }

  const linesOf = (text) => text.replace(/^\uFEFF/, '').replace(/(?:\r\n|\n|\r)[ \t]/g, '').split(/\r\n|\n|\r/);

  /** „DTSTART;TZID="Europe/Warsaw":20270105T180000” → { name, params, value }. Jedno przejście, bez wyrażeń regularnych. */
  function parseLine(line) {
    let i = 0, quoted = false;
    const cut = [];                               // miejsca średników poza cudzysłowem
    for (; i < line.length; i++) {
      const c = line.charCodeAt(i);
      if (c === 34) quoted = !quoted;
      else if (!quoted && c === 58) break;
      else if (!quoted && c === 59) cut.push(i);
    }
    if (i >= line.length) return null;
    const head = cut.length ? line.slice(0, cut[0]) : line.slice(0, i), params = {};
    for (let k = 0; k < cut.length && k < 20; k++) {
      const part = line.slice(cut[k] + 1, k + 1 < cut.length ? cut[k + 1] : i), eq = part.indexOf('=');
      if (eq > 0) params[part.slice(0, eq).trim().toUpperCase()] = part.slice(eq + 1).trim().replace(/^"([^"]*)"$/, '$1');
    }
    return { name: head.trim().toUpperCase(), params, value: line.slice(i + 1) };
  }

  const unescapeText = (v) => v.replace(/\\([nN,;:"\\])/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c));

  /** Tekst do pokazania: jedna linia, bez znaków sterujących, adresów stron i e-maili. Poza tym bez zmian. */
  function cleanText(v, joiner, max) {
    const text = unescapeText(String(v || '').slice(0, 1000)).split(/[\r\n]+/).map((x) => x.trim()).filter(Boolean).join(joiner)
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
    let out = text
      .replace(/<[^<>\s]{1,300}>/g, (m) => (/https?:\/\/|mailto:|@/i.test(m) ? ' ' : m))
      .replace(/\b(?:https?|webcals?|ftp|tel|sip|mailto|zoommtg|msteams):[^\s,;)>\]]+/gi, ' ')
      .replace(/\b(?:www\.|meet\.google\.com|(?:[\w-]{1,60}\.)?zoom\.us|teams\.(?:microsoft|live)\.com)[^\s,;)>\]]*/gi, ' ')
      .replace(/[^\s@,;<>()]{1,64}@[^\s@,;<>()]{1,190}\.[a-z]{2,24}\b/gi, ' ');
    if (out !== text) {                                    // sprzątamy tylko po wycięciu, żeby nie zmieniać zwykłych tytułów
      out = out.replace(/\s+/g, ' ').replace(/\( ?\)|\[ ?\]|< ?>/g, '').replace(/ ?[,;|](?: ?[,;|])+/g, ',');
      let a = 0, b = out.length;
      while (a < b && ' ,;:|–-'.includes(out[a])) a++;
      while (b > a && ' ,;:|–-'.includes(out[b - 1])) b--;
      out = out.slice(a, b).replace(/\s+/g, ' ');
    }
    return out.slice(0, max).trim();
  }

  /* ───────────── daty: czas zegarowy zapisany jako milisekundy „jakby UTC” ───────────── */

  const pad = (n, w) => String(n).padStart(w || 2, '0');
  const dayText = (wall) => { const d = new Date(wall); return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
  const wallText = (wall) => { const d = new Date(wall); return `${dayText(wall)}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const dayOf = (wall) => Math.floor(wall / DAY) * DAY;
  const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

  /** „20270105”, „20270105T180000”, „…Z” → { wall, dateOnly, utc } albo null. */
  function parseStamp(text) {
    const m = /^(\d{4})-?(\d{2})-?(\d{2})(?:T(\d{2}):?(\d{2})(?::?(\d{2}))?(?:\.\d{1,9})?(Z)?)?$/i.exec(String(text).trim());
    if (!m) return null;
    const y = +m[1], mo = +m[2] - 1, d = +m[3], h = +(m[4] || 0), mi = +(m[5] || 0);
    if (y < 1600 || mo < 0 || mo > 11 || d < 1 || d > daysIn(y, mo) || h > 24 || mi > 59 || (h === 24 && mi)) return null;
    return { wall: Date.UTC(y, mo, d, h, mi), dateOnly: m[4] === undefined, utc: !!m[7] };
  }

  /** „P1DT2H30M” → { days, ms } albo null; ujemne pomijamy. */
  function parseDuration(text) {
    const m = /^\+?P(?:(\d{1,5})W)?(?:(\d{1,5})D)?(?:T(?:(\d{1,6})H)?(?:(\d{1,7})M)?(?:(\d{1,8})S)?)?$/i.exec(String(text).trim());
    if (!m || !m.slice(1).some(Boolean)) return null;
    return { days: 7 * (m[1] || 0) + +(m[2] || 0), ms: (3600 * (m[3] || 0) + 60 * (m[4] || 0) + +(m[5] || 0)) * 1000 };
  }

  /* ───────────── strefy czasowe ───────────── */

  // Nazwy używane przez Outlooka i Exchange (CLDR windowsZones, Europa w całości i częste spoza niej).
  const WINDOWS = {
    'central european standard time': 'Europe/Warsaw', 'central europe standard time': 'Europe/Budapest', 'w. europe standard time': 'Europe/Berlin',
    'romance standard time': 'Europe/Paris', 'gmt standard time': 'Europe/London', 'greenwich standard time': 'Atlantic/Reykjavik', 'fle standard time': 'Europe/Kiev',
    'gtb standard time': 'Europe/Bucharest', 'e. europe standard time': 'Europe/Chisinau', 'turkey standard time': 'Europe/Istanbul', 'kaliningrad standard time': 'Europe/Kaliningrad',
    'russian standard time': 'Europe/Moscow', 'belarus standard time': 'Europe/Minsk', 'russia time zone 3': 'Europe/Samara', 'azores standard time': 'Atlantic/Azores',
    'morocco standard time': 'Africa/Casablanca', 'egypt standard time': 'Africa/Cairo', 'south africa standard time': 'Africa/Johannesburg', 'israel standard time': 'Asia/Jerusalem',
    'arabian standard time': 'Asia/Dubai', 'arab standard time': 'Asia/Riyadh', 'georgian standard time': 'Asia/Tbilisi', 'india standard time': 'Asia/Kolkata',
    'se asia standard time': 'Asia/Bangkok', 'china standard time': 'Asia/Shanghai', 'singapore standard time': 'Asia/Singapore', 'tokyo standard time': 'Asia/Tokyo',
    'korea standard time': 'Asia/Seoul', 'aus eastern standard time': 'Australia/Sydney', 'new zealand standard time': 'Pacific/Auckland',
    'eastern standard time': 'America/New_York', 'central standard time': 'America/Chicago', 'mountain standard time': 'America/Denver', 'pacific standard time': 'America/Los_Angeles',
    'atlantic standard time': 'America/Halifax', 'e. south america standard time': 'America/Sao_Paulo', 'utc': 'UTC', 'coordinated universal time': 'UTC',
  };
  // Kraje portalu poza czasem środkowoeuropejskim.
  const COUNTRY_ZONES = { gb: 'Europe/London', ie: 'Europe/Dublin', pt: 'Europe/Lisbon', is: 'Atlantic/Reykjavik', lt: 'Europe/Vilnius', lv: 'Europe/Riga', ee: 'Europe/Tallinn', fi: 'Europe/Helsinki', ro: 'Europe/Bucharest', bg: 'Europe/Sofia', gr: 'Europe/Athens', ua: 'Europe/Kiev', tr: 'Europe/Istanbul' };
  const zoneOf = (flag) => COUNTRY_ZONES[String(flag || '').toLowerCase()] || DEFAULT_TZ;

  const UTC = { id: 'UTC', offsetAt: () => 0 };
  const zones = new Map();
  /** Strefa z bazy przeglądarki albo null, gdy takiej nie zna. */
  function ianaZone(id) {
    if (!/^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(id) || id.length > 60) return null;
    if (/^(?:utc|gmt|etc\/utc|etc\/gmt|zulu)$/i.test(id)) return UTC;
    if (zones.has(id)) return zones.get(id);
    let zone = null;
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: id, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
      const cache = new Map();                    // przesunięcie zmienia się najwyżej o pełny kwadrans, więc wystarcza klucz co 15 minut
      zone = { id, offsetAt(utc) {
        const slot = Math.floor(utc / (15 * MIN));
        let off = cache.get(slot);
        if (off === undefined) {
          const p = {}; for (const x of f.formatToParts(new Date(slot * 15 * MIN))) p[x.type] = +x.value;
          off = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - slot * 15 * MIN;
          if (cache.size > 50000) cache.clear();
          cache.set(slot, off);
        }
        return off;
      } };
    } catch (e) { /* nieznana nazwa */ }
    if (zones.size > 500) zones.clear();
    zones.set(id, zone);
    return zone;
  }

  /** Strefa opisana w samym pliku (VTIMEZONE), potrzebna przy nazwach w rodzaju „Customized Time Zone”. */
  function fileZone(id, parts, untilWall, budget) {
    const steps = [];
    const off = (t) => { const m = /^([+-])(\d{2}):?(\d{2})(?:\d{2})?$/.exec(String(t || '').trim()); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) * MIN : null; };
    for (const p of parts) {
      const at = p.DTSTART && parseStamp(p.DTSTART.value), to = off(p.TZOFFSETTO && p.TZOFFSETTO.value), from = off(p.TZOFFSETFROM && p.TZOFFSETFROM.value);
      if (!at || to === null) continue;
      const add = (wall) => steps.push({ utc: wall - (from === null ? to : from), to, before: from === null ? to : from });
      add(at.wall);
      if (p.RRULE) {
        const rule = parseRule(p.RRULE.value, (s) => s.wall);
        if (rule) expand(rule, at.wall, Date.UTC(1990, 0, 1), untilWall, budget, add);
      }
      for (const r of p.RDATE || []) for (const v of r.value.split(',').slice(0, 300)) { const s = parseStamp(v); if (s) add(s.wall); }
    }
    if (!steps.length) return null;
    steps.sort((a, b) => a.utc - b.utc);
    return { id, offsetAt(utc) {
      let lo = 0, hi = steps.length;                       // ostatnia zmiana przed tą chwilą
      while (lo < hi) { const mid = (lo + hi) >> 1; if (steps[mid].utc <= utc) lo = mid + 1; else hi = mid; }
      return lo ? steps[lo - 1].to : steps[0].before;
    } };
  }

  /** Czas zegarowy w strefie → chwila. Godzina, której nie ma (marzec), przesuwa się o godzinę naprzód; podwójna (październik) to ta pierwsza. */
  function toUtc(zone, wall) {
    const before = zone.offsetAt(wall - DAY), a = wall - before;
    if (zone.offsetAt(a) === before) return a;
    const after = zone.offsetAt(wall + DAY), b = wall - after;
    return zone.offsetAt(b) === after ? b : a;
  }
  const toWall = (zone, utc) => utc + zone.offsetAt(utc);

  /* ───────────── powtórzenia (RRULE) ───────────── */

  const DAYS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
  const HANDLED = new Set(['FREQ', 'INTERVAL', 'COUNT', 'UNTIL', 'BYDAY', 'BYMONTHDAY', 'BYMONTH', 'BYSETPOS', 'WKST']);

  /** Reguła albo null, gdy zawiera coś, czego nie umiemy policzyć: wtedy nie zgadujemy terminów. */
  function parseRule(text, untilWall) {
    const r = { freq: '', interval: 1, count: null, until: null, days: [], monthDays: [], months: [], setPos: [], wkst: 1 };
    const ints = (v, lo, hi) => { const a = v.split(',').map(Number); return a.length <= 400 && a.every((n) => Number.isInteger(n) && n !== 0 && n >= lo && n <= hi) ? [...new Set(a)] : null; };
    for (const part of String(text).trim().toUpperCase().split(';')) {
      if (!part) continue;
      const eq = part.indexOf('='), k = part.slice(0, eq), v = part.slice(eq + 1).trim();
      if (eq < 1 || !v) return null;
      if (!HANDLED.has(k)) { if (k.startsWith('X-')) continue; return null; }
      if (k === 'FREQ') r.freq = v;
      else if (k === 'INTERVAL') { r.interval = /^\d{1,6}$/.test(v) ? +v : 0; if (!r.interval) return null; }
      else if (k === 'COUNT') { if (!/^\d+$/.test(v) || !+v) return null; r.count = Math.min(+v, 1e9); }
      else if (k === 'UNTIL') { const s = parseStamp(v); if (!s) return null; r.until = s.dateOnly ? s.wall + DAY - 1 : untilWall(s); }
      else if (k === 'WKST') { if (!(v in DAYS)) return null; r.wkst = DAYS[v]; }
      else if (k === 'BYDAY') {
        for (const d of v.split(',').slice(0, 60)) { const m = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(d.trim()); if (!m || (m[1] && !+m[1])) return null; r.days.push({ n: m[1] ? +m[1] : 0, d: DAYS[m[2]] }); }
      } else {
        const list = k === 'BYMONTH' ? ints(v, 1, 12) : ints(v, k === 'BYSETPOS' ? -366 : -31, k === 'BYSETPOS' ? 366 : 31);
        if (!list) return null;
        r[k === 'BYMONTH' ? 'months' : k === 'BYMONTHDAY' ? 'monthDays' : 'setPos'] = list;
      }
    }
    if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(r.freq)) return null;
    if (r.days.some((x) => x.n) && (r.freq === 'DAILY' || r.freq === 'WEEKLY')) return null;       // numer dnia ma sens tylko w miesiącu i roku
    if (r.freq === 'WEEKLY' && r.monthDays.length) return null;
    return r;
  }

  /**
   * Terminy reguły w czasie zegarowym, po kolei; add(wall) dostaje tylko te z przedziału [lo, hi]. Pierwszy termin
   * (start) dokłada wywołujący. Zwraca false, gdy skończył się budżet pracy i lista jest niepełna.
   */
  function expand(rule, start, lo, hi, budget, add) {
    const time = start - dayOf(start), s = new Date(start), sy = s.getUTCFullYear(), sm = s.getUTCMonth(), sd = s.getUTCDate(), sw = s.getUTCDay();
    const last = Math.min(hi, rule.until === null ? hi : rule.until);
    let left = rule.count === null ? Infinity : rule.count - 1, steps = MAX_STEPS_RULE;
    const monthOk = (m) => !rule.months.length || rule.months.includes(m + 1);
    const dayOk = (y, m, d) => !rule.monthDays.length || rule.monthDays.includes(d) || rule.monthDays.includes(d - daysIn(y, m) - 1);
    const plainDays = rule.days.map((x) => x.d);

    // Dni w miesiącu: z BYMONTHDAY i BYDAY (gdy są oba, liczy się część wspólna), a bez nich dzień pierwszego terminu.
    const inMonth = (y, m) => {
      const n = daysIn(y, m), out = [], first = new Date(Date.UTC(y, m, 1)).getUTCDay();
      if (!rule.monthDays.length && !rule.days.length) return sd <= n ? [Date.UTC(y, m, sd)] : [];
      for (let d = 1; d <= n; d++) {
        const w = (first + d - 1) % 7;
        if (dayOk(y, m, d) && (!rule.days.length || rule.days.some((x) => x.d === w && (!x.n || x.n === Math.ceil(d / 7) || x.n === -Math.ceil((n - d + 1) / 7))))) out.push(Date.UTC(y, m, d));
      }
      return out;
    };
    // Dni w roku przy BYDAY bez miesiąca: „20MO” to dwudziesty poniedziałek roku.
    const inYear = (y) => {
      const a = Date.UTC(y, 0, 1), n = (Date.UTC(y + 1, 0, 1) - a) / DAY, first = new Date(a).getUTCDay(), out = [];
      for (let i = 0; i < n; i++) if (rule.days.some((x) => x.d === (first + i) % 7 && (!x.n || x.n === Math.floor(i / 7) + 1 || x.n === -(Math.floor((n - 1 - i) / 7) + 1)))) out.push(a + i * DAY);
      return out;
    };

    const weekStart = dayOf(start) - ((sw - rule.wkst + 7) % 7) * DAY;
    const period = {
      DAILY: (k) => { const t = dayOf(start) + k * rule.interval * DAY, d = new Date(t); return { at: t, cost: 1, list: () => (monthOk(d.getUTCMonth()) && dayOk(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) && (!plainDays.length || plainDays.includes(d.getUTCDay())) ? [t] : []) }; },
      WEEKLY: (k) => { const t = weekStart + k * 7 * rule.interval * DAY; return { at: t, cost: 7, list: () => { const out = []; for (let i = 0; i < 7; i++) { const x = new Date(t + i * DAY), w = x.getUTCDay(); if ((plainDays.length ? plainDays.includes(w) : w === sw) && monthOk(x.getUTCMonth())) out.push(t + i * DAY); } return out; } }; },
      MONTHLY: (k) => { const n = sy * 12 + sm + k * rule.interval, y = Math.floor(n / 12), m = n % 12; return { at: Date.UTC(y, m, 1), cost: 31, list: () => (monthOk(m) ? inMonth(y, m) : []) }; },
      YEARLY: (k) => {
        const y = sy + k * rule.interval;
        return { at: Date.UTC(y, 0, 1), cost: 366, list: () => {
          if (rule.days.length && !rule.months.length && !rule.monthDays.length) return inYear(y);
          const months = rule.months.length ? rule.months.map((m) => m - 1).sort((a, b) => a - b) : rule.monthDays.length ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [sm];
          return [].concat(...months.map((m) => inMonth(y, m)));
        } };
      },
    }[rule.freq];

    // Bez licznika COUNT można od razu przeskoczyć do interesującego nas okresu.
    let k = 0;
    const span = { DAILY: DAY, WEEKLY: 7 * DAY, MONTHLY: 31 * DAY, YEARLY: 366 * DAY }[rule.freq] * rule.interval;
    const simpleDaily = rule.freq === 'DAILY' && !rule.months.length && !rule.monthDays.length && !rule.days.length && !rule.setPos.length;
    if ((left === Infinity || simpleDaily) && lo > start) {
      k = Math.max(0, Math.floor((lo - start) / span) - 1);
      if (simpleDaily && k > 0) left -= k - 1;             // terminy od 1 do k-1 już minęły
    }
    for (; left > 0; k++) {
      const p = period(k);
      if (p.at > last || !Number.isFinite(p.at)) return true;
      steps -= p.cost; budget.steps -= p.cost;
      if (steps < 0 || budget.steps < 0) return false;
      let list = p.list();
      if (rule.setPos.length) { const all = list; list = all.filter((_, i) => rule.setPos.includes(i + 1) || rule.setPos.includes(i - all.length)); }
      for (const d of list) {
        const wall = d + time;
        if (wall <= start) continue;                       // pierwszy termin już policzony
        if (wall > last || left <= 0) return true;
        left--;
        if (wall >= lo) add(wall);
      }
    }
    return true;
  }

  /* ───────────── plik → wydarzenia ───────────── */

  // Tylko te pola zapamiętujemy. Opisu, uczestników, organizatora, adresu www i załączników nie ma tu celowo.
  const KEEP = new Set(['UID', 'SUMMARY', 'DTSTART', 'DTEND', 'DURATION', 'LOCATION', 'STATUS', 'CLASS', 'RRULE', 'RECURRENCE-ID', 'SEQUENCE', 'LAST-MODIFIED', 'DTSTAMP', 'X-CALENDARSERVER-ACCESS', 'X-MICROSOFT-CDO-ALLDAYEVENT']);
  const KEEP_LISTS = new Set(['EXDATE', 'RDATE']);
  const KEEP_ZONE = new Set(['DTSTART', 'TZOFFSETTO', 'TZOFFSETFROM', 'RRULE']);

  function readComponents(text) {
    const cal = { name: '', zone: '', method: '', events: [], zones: new Map(), open: false, seen: false };
    const stack = [];
    let ev = null, tz = null, part = null;
    for (const line of linesOf(text)) {
      if (!line) continue;
      const p = parseLine(line);
      if (!p) continue;
      if (p.name === 'BEGIN') {
        const what = p.value.trim().toUpperCase();
        if (what === 'VCALENDAR') { cal.seen = true; stack.length = 0; ev = tz = part = null; }
        if (!cal.seen) continue;
        if (stack.length < 50) stack.push(what);
        if (what === 'VEVENT') { ev = { EXDATE: [], RDATE: [] }; cal.events.push(ev); }
        else if (what === 'VTIMEZONE') tz = { id: '', parts: [] };
        else if (tz && (what === 'STANDARD' || what === 'DAYLIGHT')) { part = { RDATE: [] }; tz.parts.push(part); }
        continue;
      }
      if (p.name === 'END') {
        const what = p.value.trim().toUpperCase(), at = stack.lastIndexOf(what);
        if (at < 0) continue;
        stack.length = at;
        if (what === 'VEVENT') ev = null;
        else if (what === 'STANDARD' || what === 'DAYLIGHT') part = null;
        else if (what === 'VTIMEZONE') { if (tz && tz.id && !cal.zones.has(tz.id)) cal.zones.set(tz.id, tz.parts); tz = null; }
        continue;
      }
      const top = stack[stack.length - 1];
      if (top === 'VEVENT' && ev) {
        if (KEEP.has(p.name)) { if (!(p.name in ev)) ev[p.name] = { value: p.value, params: p.params }; }
        else if (KEEP_LISTS.has(p.name)) ev[p.name].push({ value: p.value, params: p.params });
      } else if (part && (top === 'STANDARD' || top === 'DAYLIGHT')) {
        if (KEEP_ZONE.has(p.name)) part[p.name] = { value: p.value, params: p.params };
        else if (p.name === 'RDATE') part.RDATE.push({ value: p.value, params: p.params });
      } else if (top === 'VTIMEZONE' && tz) {
        if (p.name === 'TZID') tz.id = p.value.trim();
      } else if (top === 'VCALENDAR') {
        if ((p.name === 'X-WR-CALNAME' || p.name === 'NAME') && !cal.name) cal.name = p.value;
        else if ((p.name === 'X-WR-TIMEZONE' || p.name === 'TIMEZONE-ID') && !cal.zone) cal.zone = p.value.trim();
        else if (p.name === 'METHOD') cal.method = p.value.trim().toUpperCase();
      }
    }
    cal.open = stack.length > 0;
    return cal;
  }

  function hash(text) {                                    // skrót do wydarzeń bez UID; nie służy do niczego tajnego
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  /** 'RRRR-MM-DD', Date albo milisekundy → czas zegarowy w strefie wyniku. */
  function limitWall(v, zone, end) {
    if (typeof v === 'string') { const s = parseStamp(v); if (!s) throw new TypeError(`Zły zakres dat: ${v.slice(0, 30)}`); return s.dateOnly && end ? s.wall + DAY : s.wall; }
    const ms = v instanceof Date ? v.getTime() : v;
    if (typeof ms !== 'number' || !Number.isFinite(ms)) throw new TypeError('Zły zakres dat.');
    return toWall(zone, ms);
  }

  const looksLikePage = (text) => /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]{0,2000}?-->\s*)*<(?:!doctype\s+html|html|head|body|script|meta|title)\b/i.test(text.slice(0, 6000).replace(/^\uFEFF/, ''));

  function parse(input, options) {
    const opts = options || {}, tzId = opts.tz || DEFAULT_TZ, out = ianaZone(tzId);
    if (!out) throw new TypeError(`Nieznana strefa czasowa: ${String(tzId).slice(0, 60)}`);
    const today = dayOf(toWall(out, Date.now())), t = new Date(today);
    const from = opts.from === undefined || opts.from === null ? today - DAY : limitWall(opts.from, out, false);
    const to = opts.to === undefined || opts.to === null ? Math.min(Date.UTC(t.getUTCFullYear() + 1, t.getUTCMonth(), t.getUTCDate()), Date.UTC(t.getUTCFullYear() + 1, t.getUTCMonth() + 1, 0)) + DAY : limitWall(opts.to, out, true);
    if (!(to > from)) throw new TypeError('Zakres dat jest pusty.');

    const warnings = [];
    const warn = (code, n) => { const w = warnings.find((x) => x.code === code); if (w) { if (n) w.count += n; } else warnings.push(n ? { code, text: TEXTS[code], count: n } : { code, text: TEXTS[code] }); };
    const result = { ok: true, error: null, name: '', tz: tzId, sourceTz: null, from: dayText(from), to: dayText(to - 1), partial: false, unsure: [], events: [], warnings };
    const refuse = (code) => { result.ok = false; result.error = { code, text: TEXTS[code] }; result.partial = true; warnings.unshift({ code, text: TEXTS[code] }); return result; };

    const size = typeof input === 'string' ? input.length : input ? input.byteLength : 0;
    if (size > MAX_BYTES) return refuse('too_large');
    const text = size ? decode(input) : '';
    if (looksLikePage(text)) return refuse('html_page');
    const cal = readComponents(text);
    if (!cal.seen) return refuse('not_calendar');
    if (cal.open) { warn('truncated'); result.partial = true; }
    result.name = cleanText(cal.name, ' ', 120);

    /* strefy: nazwa z bazy, nazwa Windows, końcówka „/…/Europe/Warsaw”, a na końcu opis w samym pliku */
    const budget = { steps: MAX_STEPS };
    const known = new Map();
    const findZone = (id) => {
      const name = String(id || '').trim();
      if (!name || name.length > 200) return null;
      if (known.has(name)) return known.get(name);
      if (known.size >= MAX_ZONES) { result.partial = true; return null; }      // sprawdzenie nieznanej nazwy jest wolne, a prawdziwy kalendarz ma ich kilka
      const tail = /(?:^|\/)([A-Za-z_]+\/(?:[A-Za-z_]+\/)?[A-Za-z_+-]+)$/.exec(name);
      const zone = ianaZone(name) || (WINDOWS[name.toLowerCase()] && ianaZone(WINDOWS[name.toLowerCase()])) || (tail && (ianaZone(tail[1]) || ianaZone(tail[1].split('/').slice(-2).join('/'))))
        || (cal.zones.has(name) ? fileZone(name, cal.zones.get(name), to + 400 * DAY, budget) : null);
      known.set(name, zone);
      return zone;
    };
    const calZone = findZone(cal.zone);
    result.sourceTz = calZone ? calZone.id : null;

    /** Wartość daty z jej strefą: { wall, zone, dateOnly }. Bez strefy i bez „Z” obowiązuje czas miejscowy, czyli godzina tak, jak ją zapisano. */
    const stampOf = (prop, value) => {
      const s = parseStamp(value === undefined ? prop.value : value);
      if (!s) return null;
      if (s.dateOnly || prop.params.VALUE === 'DATE') return { wall: dayOf(s.wall), zone: out, dateOnly: true };
      if (s.utc) return { wall: s.wall, zone: UTC, dateOnly: false };
      if (!prop.params.TZID) return { wall: s.wall, zone: out, dateOnly: false };
      const zone = findZone(prop.params.TZID);
      if (!zone) warn('tz_unknown');
      return { wall: s.wall, zone: zone || calZone || out, dateOnly: false };
    };
    const instant = (s) => (s.dateOnly ? s.wall : toUtc(s.zone, s.wall));
    // Dzień, po którym rozpoznajemy powtórzenie: w strefie samego wydarzenia, a nie wyniku, żeby zmiana ustawień go nie ruszyła.
    const homeZone = (s) => (s.zone === UTC ? calZone || out : s.zone);

    /* 1. zebranie wydarzeń po UID: seria i jej wyjątki */
    const groups = new Map();
    let bad = 0, twins = 0, crowded = false;
    const unsure = new Set(), lost = (p) => { bad++; const id = cleanUid(p.UID && p.UID.value); if (id) unsure.add(id); };
    for (const p of cal.events) {
      const start = p.DTSTART && stampOf(p.DTSTART);
      if (!start) { lost(p); continue; }
      const title = cleanText(p.SUMMARY && p.SUMMARY.value, ' ', 200);
      let days = 0, ms = 0;
      const end = p.DTEND && stampOf(p.DTEND), dur = !p.DTEND && p.DURATION && parseDuration(p.DURATION.value);
      let allDay = start.dateOnly;
      if (allDay) days = Math.max(1, end ? Math.round((dayOf(end.wall) - start.wall) / DAY) : dur ? dur.days : 1);
      else if (end && !end.dateOnly) ms = Math.max(0, instant(end) - instant(start));
      else if (dur) ms = dur.days * DAY + dur.ms;
      // Exchange zapisuje całodniowe jako „od północy do północy” z dopiskiem.
      if (!allDay && p['X-MICROSOFT-CDO-ALLDAYEVENT'] && /^true$/i.test(p['X-MICROSOFT-CDO-ALLDAYEVENT'].value.trim()) && start.zone !== UTC && start.wall === dayOf(start.wall)) { allDay = true; days = Math.max(1, Math.round(ms / DAY)); ms = 0; start.dateOnly = true; start.zone = out; }
      const access = [p.CLASS, p['X-CALENDARSERVER-ACCESS']].filter(Boolean);
      const rid = p['RECURRENCE-ID'] && stampOf(p['RECURRENCE-ID']);
      const item = {
        p, start, allDay, days, ms, title, rid,
        uid: cleanUid(p.UID && p.UID.value) || `bez-uid-${hash(title + '|' + p.DTSTART.value + '|' + (rid ? p['RECURRENCE-ID'].value : ''))}`,
        location: cleanText(p.LOCATION && p.LOCATION.value, ', ', 300),
        private: access.some((x) => !/^\s*public\s*$/i.test(x.value)),      // wystarczy, że jedno z pól nie mówi „publiczne”
        marked: access.length > 0,
        cancelled: cal.method === 'CANCEL' || !!p.STATUS && /^\s*cancell?ed\s*$/i.test(p.STATUS.value),
        future: !!rid && /^THISANDFUTURE$/i.test(p['RECURRENCE-ID'].params.RANGE || ''),
        age: [+(p.SEQUENCE && /^\d{1,9}$/.test(p.SEQUENCE.value.trim()) ? p.SEQUENCE.value : 0), stampMs(p['LAST-MODIFIED']) || stampMs(p.DTSTAMP)],
      };
      if (p['RECURRENCE-ID'] && !rid) { lost(p); continue; }
      if (!groups.has(item.uid)) groups.set(item.uid, { master: null, changes: new Map() });
      const g = groups.get(item.uid), newer = (a, b) => a.age[0] - b.age[0] || a.age[1] - b.age[1];
      if (rid) {
        const at = (rid.dateOnly ? 'd' : 't') + instant(rid), was = g.changes.get(at);
        if (!was && g.changes.size >= MAX_CHANGES) { crowded = true; unsure.add(item.uid); continue; }
        if (!was || newer(item, was) >= 0) g.changes.set(at, item);
      } else {
        if (g.master && newer(item, g.master) === 0 && instant(g.master.start) !== instant(start)) twins++;
        if (!g.master || newer(item, g.master) >= 0) g.master = item;
      }
    }

    /* 2. rozwinięcie na terminy */
    const found = [];
    let odd = 0, cut = false;
    const push = (item, day, origin, wall, zone, extra) => {
      if (found.length >= MAX_COLLECT) { cut = true; return; }
      let a, b;                                             // początek i koniec w strefie wyniku
      if (item.allDay) { a = wall; b = wall + item.days * DAY; }
      else { const utc = toUtc(zone, wall); a = toWall(out, utc); b = toWall(out, utc + item.ms); if (b < a) b = a; }
      if (!(a < to && (b > from || (a === b && a >= from)))) return;
      found.push({ item, uid: item.uid, day, origin, a, b, recurring: extra });
    };

    for (const g of groups.values()) {
      const m = g.master, changes = [...g.changes.values()];
      if (m && m.private) for (const c of changes) if (!c.marked) c.private = true;      // zmieniony termin bez własnego oznaczenia dziedziczy je po serii
      const homeDay = (item, s) => (s.dateOnly ? dayText(s.wall) : dayText(toWall(homeZone(m && !m.start.dateOnly ? m.start : s), instant(s))));
      if (m) {
        const p = m.p, repeats = !!p.RRULE || p.RDATE.length > 0, len = m.allDay ? m.days * DAY : m.ms;
        if (!repeats) push(m, '', 0, m.start.wall, m.start.zone, false);
        else {
          // Luz dwóch dni: porównujemy czas zegarowy w różnych strefach, dokładnie sprawdza dopiero push().
          const lo = from - len - 2 * DAY, hi = to + 2 * DAY, near = (w) => w >= lo && w <= hi;
          const gone = new Set(), goneDays = new Set(), spent = () => --budget.steps < 0;      // daty z list też zużywają wspólny limit pracy
          for (const x of p.EXDATE) for (const v of x.value.split(',')) {
            if (spent()) break;
            const q = parseStamp(v); if (!q || !near(q.wall)) continue;
            const s = stampOf(x, v); if (s.dateOnly && !m.allDay) goneDays.add(dayText(s.wall)); else gone.add(m.allDay ? dayOf(s.wall) : instant(s));
          }
          for (const c of changes) { if (c.rid.dateOnly && !m.allDay) goneDays.add(dayText(c.rid.wall)); else gone.add(m.allDay ? dayOf(c.rid.dateOnly ? c.rid.wall : toWall(homeZone(c.rid), instant(c.rid))) : instant(c.rid)); }
          const later = changes.filter((c) => c.future).map((c) => ({ c, at: instant(c.rid) })).sort((a, b) => a.at - b.at);
          const lastBefore = (at) => { let a = 0, b = later.length; while (a < b) { const mid = (a + b) >> 1; if (later[mid].at <= at) a = mid + 1; else b = mid; } return a ? later[a - 1].c : null; };
          const seen = new Set(), zone = m.start.zone;
          const one = (wall, own) => {
            const at = m.allDay ? wall : toUtc(zone, wall);
            if (seen.has(at) || gone.has(at)) return;
            seen.add(at);
            const day = m.allDay ? dayText(wall) : dayText(toWall(homeZone(m.start), at));
            if (goneDays.has(day)) return;
            const c = lastBefore(at);
            if (c && c.start.zone === zone) push({ ...c, uid: m.uid }, day, at, wall + (c.start.wall - (c.rid.dateOnly || c.rid.zone === zone ? c.rid.wall : toWall(zone, instant(c.rid)))), zone, true);
            else push(own ? { ...m, ms: own } : m, day, at, wall, zone, true);
          };
          if (near(m.start.wall)) one(m.start.wall);
          if (p.RRULE) {
            const rule = parseRule(p.RRULE.value, (s) => (s.utc && zone !== UTC ? toWall(zone, s.wall) : s.wall));
            if (!rule) { odd++; unsure.add(m.uid); }
            else if (!expand(rule, m.start.wall, lo, hi, budget, (w) => one(w))) { warn('rule_too_long'); unsure.add(m.uid); }
          }
          for (const x of p.RDATE) for (const v of x.value.split(',')) {
            if (spent()) break;
            const [a, b] = v.split('/'), q = parseStamp(a); if (!q || !near(q.wall)) continue;
            const s = stampOf(x, a), d = b ? parseDuration(b) : null, e = b && !d ? parseStamp(b) : null;
            const own = m.allDay ? 0 : d ? d.days * DAY + d.ms : e ? Math.max(0, instant(stampOf(x, b)) - instant(s)) : 0;
            one(m.allDay ? dayOf(s.wall) : toWall(zone, instant(s)), own);
          }
        }
      }
      for (const c of changes) {
        if (m && m.cancelled) c.cancelled = true;
        push(c, homeDay(c, c.rid), instant(c.rid), c.start.wall, c.start.zone, true);
      }
    }

    if (bad) warn('bad_event', bad);
    if (odd) warn('rule_unsupported', odd);
    if (twins) warn('duplicate_uid', twins);
    if (budget.steps < 0 || crowded) { warn('rule_too_long'); result.partial = true; }

    result.unsure = [...unsure];

    /* 3. klucze: dwa terminy tego samego dnia dostają jeszcze godzinę, żeby się nie zlały */
    found.sort((x, y) => (x.uid < y.uid ? -1 : x.uid > y.uid ? 1 : x.origin - y.origin));
    const used = new Set();
    for (const f of found) {
      let key = `${f.uid}|${f.day}`;
      if (used.has(key)) key += `T${wallText(f.item.allDay ? f.a : toWall(homeZone(f.item.start), f.origin)).slice(11)}`;
      for (let i = 2, base = key; used.has(key); i++) key = `${base}#${i}`;
      used.add(key); f.key = key;
    }
    found.sort((x, y) => x.a - y.a || x.b - y.b || (x.key < y.key ? -1 : 1));
    if (cut || found.length > MAX_EVENTS) { warn('too_many_events'); result.partial = true; found.length = Math.min(found.length, MAX_EVENTS); }

    result.events = found.map((f) => ({
      uid: f.uid, key: f.key, title: f.item.title || 'Bez tytułu', start: wallText(f.a), end: wallText(f.item.allDay ? f.b - MIN : f.b), allDay: f.item.allDay,
      location: f.item.location, url: null, private: f.item.private, cancelled: f.item.cancelled, recurring: f.recurring,
    }));
    if (!result.events.length && !result.partial) warn('no_events');
    return result;

    function stampMs(prop) { const s = prop && parseStamp(prop.value); return s ? s.wall : 0; }
    function cleanUid(v) { return unescapeText(String(v || '')).replace(/[\u0000-\u0020\u007f|]+/g, '').slice(0, 300); }
  }

  /* ───────────── co to za wydarzenie: po samym tytule ─────────────
     Z góry zaznaczamy i pokazujemy bez pytania tylko to, co wygląda na saunowe. Pomyłka w tę stronę kosztuje jedno kliknięcie,
     w drugą odsłania cudzą wizytę u lekarza, dlatego sprawy prywatne wygrywają ze słowem „sauna”.
     Te same wzory są w supabase/migrations/0011_calendar_sources.sql (calendar_title_kind); zgodność sprawdza supabase/test. */
  const starts = (list) => `(?:^| )(?:${list.join('|')})`;
  const TITLES = {
    // seans aromaterapii i saunoterapia to nie wizyta u lekarza
    fine: '(?:aroma|sauno|sauna) ?(?:terap|therap)[a-z]*',
    // prywatne zawsze: zdrowie, rodzina, praca, pieniądze i urzędy; część słów szukamy także w środku wyrazu
    private: ['terapi|terapeu|therap|psych(?!ed|od)|fizjo|fyzio|physio|rehabil|hipno|hypno|arzt(?:in|termin|besuch)?(?: |$)|gesprach|geburtstag', starts([
      'lekar|doktor|doctor|zubar|dentyst|dentist|stomatolog|ortodon|okulist|pediatr|chirurg|internist|logoped|surgery|emdr(?: |$)',
      '(?:gin|gyn)[aeo]*[kc]olog|[ok]n[kc]olog|[kc]ardiolog|neurolog|dermatolog|urolog|endokr[iy]nolog|laryngolog|gastro(?:log|enterolog|skop)|proktolog|al+ergolog|pulmonolog|diabetolog|reumatolog|radiolog|hematolog|nefrolog|androlog|seksuolog|podolog|ortop|orthop',
      'szpital|hospital|krankenhaus|nemocnic|klini[ck]|clinic|przychodni|poliklinik|operacj|kolonoskop|mammograf|cytolog|rezonans|tomograf|morfologi|badani|badan(?: |$)|krwi(?: |$)|usg(?: |$)|rtg(?: |$)|ekg(?: |$)|l4(?: |$)',
      'untersuchung|vysetren|szczepi|ockovan|vaccin|impf|ciaz|porod|pregnan|schwanger|tehoten|chorob|krank|nemocensk|neschopenk|sick(?: |$)|checkup|check up|blood test',
      'zwolnieni|nieobecn|rozmow|rekrutac|kandydat|dyzur|reklama[ct]|skarg|umow[aye](?: |$)|wyplat|wynagrodz|podwyzk|ksiegow|podatk|zus(?: |$)|kredyt|komornik|windykac|adwokat|prawni|notari|rozprawa|rozwod|aliment|policj',
      'interview|salary|payroll|resignation|complaint|lawyer|attorney|appointment|phone call|call with|date with|date night|divorce',
      'bewerbung|kundigung|gehalt(?: |$)|beschwerde|dienstplan|notdienst|bereitschaft|anwalt|rechtsanwalt|scheidung|steuer',
      'pohovor|vypoved|stiznost|smlouv|ucetni|rozvod|rande(?: |$)|schuzk[auy] s ',
      'randk|pogrzeb|funeral|beerdigung|pohreb|chrzest|chrzcin|christening|taufe(?: |$)|krtin|komuni(?!k)|slub|wedding|hochzeit|svatb|wesel|zareczyn|panienski|kawalersk|osiemnastk|(?:18|[3-9]0) ?(?:tk|stk|nastk)|urodzin|birthday|narozenin|imienin',
      'prywatn|privat|soukrom|na wylacznosc|zamknieta impreza|geschlossene gesellschaft',
      'wynajet|zaliczk|(?:impreza|event|spotkanie|wigilia) firmow|firmow[aey] (?:impreza|event|spotkanie|wigilia)|firmenfeier|betriebsfeier|junggesell|company party|corporate event|team ?building|hen (?:party|do(?: |$))|stag (?:party|do(?: |$))|bachelor|anzahlung|deposit paid|firemni (?:akc|vecir)|rozlucka se svobod|zaloha(?: |$)',
    ])].join('|'),
    // termin zajęty przez konkretne osoby; tych zwrotów szukamy także w opisie terminu ze strony obiektu (aw-program-diff.js)
    booked: starts([
      '(?:zarezerwowan|rezerwacj)[a-z]* (?:przez (?!internet|stron|telefon|formularz|sklep|aplikacj|portal|mail|e mail|whatsapp|facebook|messenger|nas(?: |$)|obiekt|recepcj|cal[aey]|system|booksy|link)|dla (?!pan(?: |$)|panow|kobiet|mezczyzn|dorosl|rodzin|dzieci|gosci|klub|poczatkujac|mors|[0-9]|dw(?:oj|och)|osob|grup|par(?:y|(?: |$))|kazd|wszystk|student|senior))|wynajet[a-z]* (?:przez|dla)|panstw[oa] [a-z]+(?:owie|ow|scy|ccy|skich|ckich)(?: |$)|zaliczk[a-z]* (?:wplac|zaplac|przyj)',
      'reserviert fur|vermietet an|anzahlung (?:bezahlt|geleistet)|reserved for|rented (?:to|by)|deposit paid|rezervovan[a-z]* pro|pronajat[a-z]* (?:pro|firm)',
    ]),
    // sprawy wewnętrzne obiektu, też zawsze
    back: ['^(?:rezerwac|reserv|rezervac|booking|wynajem|wolne$)', starts([
      'serwis|servis|przeglad|remont|napraw|awari|sprzatan|konserwac|montaz|inwentary|sanepid|kontrol|hydraulik|elektryk|zebrani|odpraw|nieczynn|zamkniet|faktur|urlop|dzien wolny|zakup|dostaw|odbior|grafik(?: |$)',
      'wartung|reparatur|reinigung|besprechung|teamsitzung|geschlossen|urlaub|ruhetag|maintenance|cleaning|closed|vacation|day off|(?:team|staff) ?meeting|udrzba|uklid|zavren|dovolen|porada(?: |$)',
    ])].join('|'),
    sauna: 'saun|aufgu[sz]|naparzani|opgiet|loyly|(?:^| )ban(?:ia|ja|ya)(?: |$)',
    // „seans” i „ceremonia” znaczą saunę tylko wtedy, gdy obok nie ma żadnego z tych słów
    soft: starts([
      'kin[aeo](?: |$)|film|cinema|movie|teatr|theat|divadl|joga|yoga|kaw[ay](?: |$)|kav[ay](?: |$)|coffee|kaffee|herbat|jubileusz|rocznic|dyplom|rozdani|wreczeni|zakonczeni|egzamin',
      'masaz|massag|wizyt|visit(?: |$)|navstev|spotkani|treffen|meeting|schuzk|kolacj|obiad|sniadani|lunch|dinner|abendessen|vecere(?: |$)|fryzj|friseur|kadernic|kosmety|manicur|pedicur|tatua|tattoo|solari|depilac|laser|akupunkt|foto|zdjec',
      'silowni|gym(?: |$)|fitness|trening|dziec|przedszkol|wywiadowk|wakacj|holiday|wyjazd|lot(?: |$)|flug(?: |$)|flight|pociag',
    ]),
    weak: starts(['seans|ceremoni|ceremony|zeremoni|rytual|ritual|parzeni|obrad(?!y|ach|om|ami|uj|ow)']),      // czeskie „obřad”, ale nie polskie „obrady”
    date: '(?:^|[^0-9])(?:[0-9]{1,2}[./-][0-9]{1,2}[./-][0-9]{2,4}|[0-9]{4}-[0-9]{2}-[0-9]{2}|[0-9]{1,2}[:.][0-9]{2})(?![0-9])',      // daty i godziny to nie telefon
    contact: '[^ @]+@[^ @]+[.][a-z]|[0-9](?:[ .()/-]{0,2}[0-9]){8,}',
  };
  const RE = {};
  for (const k of Object.keys(TITLES)) RE[k] = new RegExp(TITLES[k], k === 'fine' || k === 'date' ? 'gi' : 'i');

  const FOLD = { 'ł': 'l', 'ß': 'ss', 'ø': 'o', 'đ': 'd', 'æ': 'ae', 'œ': 'oe' };
  const plain = (v) => String(v === undefined || v === null ? '' : v).toLowerCase().replace(/[łßøđæœ]/g, (c) => FOLD[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function titleKind(title) {
    const t = plain(title);
    if (!t || t === 'bez tytulu') return 'none';
    if (RE.private.test(t.replace(RE.fine, ' ')) || RE.booked.test(t)) return 'private';
    if (RE.back.test(t)) return 'back';
    if (RE.sauna.test(t)) return 'sauna';
    if (RE.soft.test(t)) return 'private';
    return RE.weak.test(t) ? 'sauna' : 'other';
  }
  const hasContact = (title) => RE.contact.test(String(title || '').replace(/\s+/g, ' ').replace(RE.date, '#'));

  /* ───────────── dodatki dla ekranów ───────────── */

  function readFile(file, options) {
    if (!file || typeof file.arrayBuffer !== 'function') return Promise.reject(new TypeError('Brak pliku.'));
    if (file.size > MAX_BYTES) return Promise.resolve(parse({ byteLength: file.size }, options));      // nie wczytujemy go wcale
    return file.arrayBuffer().then((b) => parse(new Uint8Array(b), options));
  }

  /** Daty w kształcie data/events-data.js. Noc saunowa kończąca się przed 6 rano to wydarzenie jednego dnia. */
  function portalDates(ev) {
    const start = ev.start.slice(0, 10), endDay = ev.end.slice(0, 10), endTime = ev.end.slice(11);
    if (ev.allDay) return { start, end: endDay, time: null, endTime: null };
    const nights = Math.round((Date.parse(`${endDay}T00:00Z`) - Date.parse(`${start}T00:00Z`)) / DAY);
    const last = nights > 0 && endTime < '06:00' ? dayText(Date.parse(`${endDay}T00:00Z`) - DAY) : endDay;
    return { start, end: last < start ? start : last, time: ev.start.slice(11), endTime: ev.end > ev.start ? endTime : null };
  }

  // Ogólne nazwy plików. Każda inna końcówka może być tajnym kluczem (tak robi np. iCloud), więc jej nie pokazujemy.
  const PLAIN_FILES = new Set(['basic.ics', 'calendar.ics', 'reachcalendar.ics', 'full.ics', 'public.ics', 'events.ics', 'feed.ics', 'ical.ics', 'kalendarz.ics']);
  function maskAddress(address) {
    let u;
    try { u = new URL(String(address).trim().replace(/^webcals?:/i, 'https:')); } catch (e) { return ''; }
    const host = u.hostname.replace(/^www\./, '').split('.').map((x) => (x.length > 24 ? '…' : x)).join('.');
    if (!host) return '';
    const file = u.pathname.split('/').pop().toLowerCase();
    return host + (PLAIN_FILES.has(file) ? (u.pathname.lastIndexOf('/') > 0 ? '/…/' : '/') + file : u.pathname.length > 1 || u.search ? '/…' : '');
  }

  const baseUid = (uid) => String(uid || '').replace(/_R\d{8}(?:T\d{6}Z?)?(?=@google\.com$)/i, '');

  return { parse, readFile, portalDates, maskAddress, baseUid, zoneOf, titleKind, hasContact, plain, looksLikePage, TITLES, TEXTS, LIMITS: { bytes: MAX_BYTES, events: MAX_EVENTS }, DEFAULT_TZ };
});
