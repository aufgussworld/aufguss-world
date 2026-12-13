// Pliki PDF (feedback dla zawodnika, wyniki) z logo Sommer Residence.
// pdfmake ładujemy dopiero przy pierwszym eksporcie — wbudowana czcionka Roboto obsługuje polskie znaki.

import { DISCIPLINES, TYPES, disciplinesOf, approvedFeedback, orderedContestants, download, fmt, fmtAvg, fmtDate, fmtRange, fullName, startOf, disciplineResults, finalResults, FINAL_ORDER, entryStats, cardMax, audienceRanking } from './model.js';

const PDFMAKE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.12/pdfmake.min.js';
const FONTS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.12/vfs_fonts.min.js';
export const BRAND = '#8D2732';
const DISC_COLOR = { hot: '#C2410C', relax: '#1D4ED8', banya: '#15803D', final: '#1B1A17' };
const PAGE_W = 595.28 - 2 * 46;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Nie udało się wczytać ' + src));
    document.head.appendChild(s);
  });
}

let lib = null;
export function loadPdfMake() {
  if (!lib) {
    lib = loadScript(PDFMAKE_URL).then(() => loadScript(FONTS_URL)).then(() => window.pdfMake);
    lib.catch(() => (lib = null));
  }
  return lib;
}

// Logo Sommer Residence jest białe (na ciemne tło) — do PDF i wydruków przebarwiamy je na bordo.
const logoCache = {};
export function logoDataURL(color = BRAND) {
  if (!logoCache[color]) {
    logoCache[color] = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = img.naturalWidth;
        cv.height = img.naturalHeight;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = new URL('../assets/logo-sommer-residence.png', import.meta.url).href;
    });
  }
  return logoCache[color];
}

export const slug = (s) => String(s || '')
  .replace(/ł/g, 'l').replace(/Ł/g, 'L')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function base(t, logo, { title, right, rightColor }) {
  return {
    pageSize: 'A4',
    pageMargins: [46, 100, 46, 58],
    info: { title, author: 'Turniej Trzech Saun — Sommer Residence', creator: 'System sędziowski Turnieju Trzech Saun' },
    header: () => ({
      margin: [46, 24, 46, 0],
      stack: [
        {
          columns: [
            { image: logo, width: 60 },
            {
              width: '*',
              margin: [14, 13, 0, 0],
              stack: [
                { text: 'TURNIEJ TRZECH SAUN', style: 'brandName' },
                { text: `${t.name} · ${fmtRange(t.dateFrom, t.dateTo)}`, style: 'brandSub' },
              ],
            },
            right ? { width: 'auto', text: right, color: rightColor || BRAND, bold: true, fontSize: 10, margin: [0, 20, 0, 0] } : { width: 'auto', text: '' },
          ],
        },
        { canvas: [{ type: 'line', x1: 0, y1: 10, x2: PAGE_W, y2: 10, lineWidth: 1.2, lineColor: BRAND }] },
      ],
    }),
    footer: (page, pages) => ({
      margin: [46, 22, 46, 0],
      columns: [
        { text: 'Sommer Residence Spa & Wellness · Kuniów 101a, 46-200 Kluczbork', style: 'foot' },
        { text: `${page} / ${pages}`, alignment: 'right', style: 'foot', width: 'auto' },
      ],
    }),
    defaultStyle: { font: 'Roboto', fontSize: 10.5, lineHeight: 1.32, color: '#1B1A17' },
    styles: {
      brandName: { fontSize: 11, bold: true, color: BRAND, characterSpacing: 1.4 },
      brandSub: { fontSize: 9, color: '#6B655C', margin: [0, 2, 0, 0] },
      eyebrow: { fontSize: 9, bold: true, characterSpacing: 1.6, margin: [0, 0, 0, 4] },
      h1: { fontSize: 22, bold: true, margin: [0, 0, 0, 2] },
      sub: { fontSize: 11.5, color: '#45413A', margin: [0, 0, 0, 14] },
      h2: { fontSize: 12.5, bold: true, color: BRAND, margin: [0, 14, 0, 5] },
      th: { fontSize: 9, bold: true, color: '#6B655C' },
      metaL: { fontSize: 8.5, color: '#6B655C', characterSpacing: 0.6 },
      metaV: { fontSize: 11, bold: true },
      foot: { fontSize: 8, color: '#8A8378' },
      muted: { color: '#6B655C' },
    },
  };
}

const tableLayout = {
  hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0 : i === 1 || i === node.table.body.length - 1 ? 0.9 : 0.4),
  vLineWidth: () => 0,
  hLineColor: (i, node) => (i === 1 || i === node.table.body.length - 1 ? '#1B1A17' : '#E7E1D7'),
  paddingTop: () => 5,
  paddingBottom: () => 5,
  paddingLeft: () => 4,
  paddingRight: () => 4,
};

const listLayout = {
  ...tableLayout,
  hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0 : i === 1 ? 0.9 : 0.4),
  hLineColor: (i) => (i === 1 ? '#1B1A17' : '#E7E1D7'),
};

// Tekst sekcji: linie zaczynające się od „• ” stają się listą punktowaną.
function richText(text) {
  const out = [];
  let list = null;
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!line) { list = null; continue; }
    if (/^[•\-–]\s+/.test(line)) {
      if (!list) out.push((list = { ul: [], margin: [0, 0, 0, 6] }));
      list.ul.push({ text: line.replace(/^[•\-–]\s+/, ''), margin: [0, 0, 0, 2] });
    } else {
      list = null;
      out.push({ text: line, margin: [0, 0, 0, 6] });
    }
  }
  return out;
}

// Zbiorczy feedback dla zawodnika (przygotowuje supervisor): strona tytułowa, potem każda opinia
// sędziego na osobnej stronie. Tylko feedback zatwierdzony przez sędziego (approvedFeedback w model.js).
export const feedbackFileName = (t, c) => `ocena-seansu-${slug(fullName(c))}-${slug(t.name)}.pdf`;

// Tryb „z komentarzy sędziów” (mode: 'comments', od 2026-12-11; supervisor i przewodniczący sędziów): dla każdego sędziego
// i konkurencji wyłącznie jego uwagi z karty — do pozycji („• Pozycja: treść”) i „Dodatkowe uwagi” kategorii — bez względu
// na to, czy sędzia zatwierdził feedback i czy zrobił go kreatorem. Domyślnie (mode: 'approved') — zatwierdzone opinie.
export function commentFeedback(t, cid) {
  const out = [];
  for (const d of disciplinesOf(t)) {
    const card = t.cards[d];
    if (!card) continue;
    for (const j of t.judges) {
      const e = t.scores?.[d]?.[cid]?.[j.id];
      if (!e) continue;
      const sections = card.categories.map((cat) => {
        const lines = cat.items.filter((it) => (e.ni?.[it.id] || '').trim()).map((it) => `• ${it.label}: ${e.ni[it.id].trim()}`);
        if ((e.n?.[cat.id] || '').trim()) lines.push(e.n[cat.id].trim());
        return lines.length ? { id: 'cat-' + cat.id, title: cat.name, text: lines.join('\n') } : null;
      }).filter(Boolean);
      if (sections.length) out.push({ disc: d, judge: j, fb: { sections, updatedAt: e.u }, stats: { ...entryStats(card, e), max: cardMax(card) } });
    }
  }
  return out;
}

// ---------- wygląd zbiorczego feedbacku (od 2026-12-11 wg wzoru organizatora) ----------
// Strona tytułowa: bordowy baner z łukami, ramka z konkurencją / startem / liczbą opinii, spis sędziów z numerami stron.
// Strona sędziego: nazwisko i kafelek z oceną (kolor konkurencji), punktacja kategorii z paskami, wynik całkowity,
// komentarz w ramkach z akcentem, podpis. Pozostałe PDF-y (karta, wyniki, ranking) korzystają dalej z base().
const FB_MUTED = '#6B655C';
const FB_LINE = '#E7E1D7';
const FB_PANEL = '#F5F3EF';
const FB_WARN = '#B3261E'; // „Na co zwrócić uwagę…” — odcień czerwieni
const FB_WARN_TINT = '#FBF0EE';
const FB_HERO = '#74232F';
const DISC_DEEP = { hot: '#B8430F', relax: '#1D4ED8', banya: '#1F6B40', final: BRAND };
const DISC_TINT = { hot: '#FDEEE4', relax: '#EAF0FD', banya: '#E7F2EA', final: '#F8EDEE' };
const HERO_TOP = 110; // pageMargins[1] + 6 — baner jest pierwszym elementem strony tytułowej
const HERO_H = 176;
const pad2 = (n) => String(n).padStart(2, '0');

function fbBase(t, logo, { title, disc, pill }) {
  const col = DISC_DEEP[disc] || BRAND;
  const tint = DISC_TINT[disc] || DISC_TINT.final;
  const pillW = Math.max(54, pill.length * 6.4 + 26);
  return {
    pageSize: 'A4',
    pageMargins: [46, 104, 46, 64],
    info: { title, author: 'Turniej Trzech Saun — Sommer Residence', creator: 'System sędziowski Turnieju Trzech Saun' },
    background: () => ({ canvas: [{ type: 'rect', x: 0, y: 0, w: 595.28, h: 5, color: BRAND }] }),
    header: () => ({
      margin: [46, 22, 46, 0],
      stack: [
        {
          columns: [
            { image: logo, width: 54 },
            {
              width: '*',
              margin: [14, 9, 0, 0],
              stack: [
                { text: 'TURNIEJ TRZECH SAUN', fontSize: 9.5, bold: true, color: BRAND, characterSpacing: 1.2 },
                { text: `${t.name} · ${fmtRange(t.dateFrom, t.dateTo)}`, fontSize: 9.5, color: FB_MUTED, margin: [0, 3, 0, 0] },
              ],
            },
            {
              width: pillW,
              margin: [0, 7, 0, 0],
              stack: [
                { canvas: [{ type: 'rect', x: 0, y: 0, w: pillW, h: 21, r: 10.5, color: tint }] },
                { text: pill, alignment: 'center', bold: true, fontSize: 8.5, color: col, characterSpacing: 0.8, margin: [0, -16, 0, 0] },
              ],
            },
          ],
        },
        { canvas: [{ type: 'line', x1: 0, y1: 12, x2: PAGE_W, y2: 12, lineWidth: 0.6, lineColor: FB_LINE }] },
      ],
    }),
    footer: (page, pages) => ({
      margin: [46, 16, 46, 0],
      stack: [
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: PAGE_W, y2: 0, lineWidth: 0.6, lineColor: FB_LINE }] },
        {
          margin: [0, 9, 0, 0],
          columns: [
            { text: 'Sommer Residence Spa & Wellness · Kuniów 101a, 46-200 Kluczbork', fontSize: 8, color: '#8A8378' },
            { text: `${pad2(page)} / ${pad2(pages)}`, width: 'auto', fontSize: 8.5, bold: true, color: BRAND },
          ],
        },
      ],
    }),
    defaultStyle: { font: 'Roboto', fontSize: 10.5, lineHeight: 1.3, color: '#1B1A17' },
    styles: {
      label: { fontSize: 7.5, bold: true, color: FB_MUTED, characterSpacing: 1 },
      value: { fontSize: 10.5, bold: true },
      secHead: { fontSize: 8.5, bold: true, color: BRAND, characterSpacing: 1 },
    },
  };
}

// łuki w prawym dolnym rogu banera (ćwiartki okręgów; canvas nie przycina, więc promień ≤ wysokość banera)
function heroArcs(w, h) {
  const out = [];
  for (let r = 26; r <= h - 6; r += 25) {
    const points = [];
    for (let a = 180; a <= 270; a += 5) {
      const rad = (a * Math.PI) / 180;
      points.push({ x: w + r * Math.cos(rad), y: h + r * Math.sin(rad) });
    }
    out.push({ type: 'polyline', points, lineWidth: 0.6, lineColor: '#9A4652' });
  }
  return out;
}

const bar = (ratio, w, col, h = 7) => ({
  canvas: [
    { type: 'rect', x: 0, y: 0, w, h, r: h / 2, color: '#EAE6DF' },
    ...(ratio > 0 ? [{ type: 'rect', x: 0, y: 0, w: Math.max(h, w * Math.min(1, ratio)), h, r: h / 2, color: col }] : []),
  ],
});

const noLines = { hLineWidth: () => 0, vLineWidth: () => 0 };

// Wersja „bez punktacji sędziów”: z tekstu opinii znikają punkty wpisane przez kreator (np. „40,1 z 44 pkt (91%)”,
// „(9,5 z 10)”, „(−0,5 pkt)”) i zdania, w których zostały liczby punktów. Reszta tekstu sędziego bez zmian.
const NUM = '[−-]?\\d+(?:[,.]\\d+)?';
export function stripScores(txt) {
  return String(txt || '').split('\n').map((line) => {
    let l = line
      .replace(new RegExp(` — ${NUM} z ${NUM} pkt \\(\\d+%\\) w konkurencji [^.]*\\.`, 'g'), '.')
      .replace(new RegExp(`^${NUM} z ${NUM} pkt \\(\\d+%\\) w konkurencji [^.]*\\.\\s*`), '')
      .replace(new RegExp(` — ${NUM} z ${NUM}(?: pkt)?`, 'g'), '')
      .replace(new RegExp(`\\s*\\((?:${NUM} z ${NUM}|${NUM})(?: pkt)?\\)`, 'g'), '')
      .replace(/\s*\(\d+%\)/g, '');
    const bullet = /^\s*[•\-–]\s+/.test(l);
    const pts = new RegExp(`${NUM}\\s*(?:z ${NUM}\\s*)?pkt|${NUM} z ${NUM}`);
    if (!bullet) l = (l.match(/[^.!?]+[.!?]*(?:\s+|$)/g) || [l]).filter((x) => !pts.test(x)).join('').trim();
    else if (pts.test(l)) l = l.replace(new RegExp(`\\s*[—–-]?\\s*${NUM}\\s*(?:z ${NUM}\\s*)?pkt\\.?`, 'g'), '');
    return l.charAt(0).toUpperCase() + l.slice(1);
  }).filter((l, i, a) => l.trim() || (i > 0 && a[i - 1].trim())).join('\n').trim();
}

// Wybór ceremonii w finale (od 2026-12-13): discs — np. ['relax', 'hot'] albo null (wszystkie trzy). Zwraca listę
// w kolejności finału tylko wtedy, gdy wybrano część konkurencji; poza finałem zawsze null.
const pickDiscs = (t, discs) => (t.type === 'final' && Array.isArray(discs) && discs.length && discs.length < FINAL_ORDER.length
  ? FINAL_ORDER.filter((d) => discs.includes(d)) : null);
const discSuffix = (sub) => (sub ? '-' + sub.join('-') : '');
const discList = (sub) => sub.map((d) => DISCIPLINES[d].label).join(' i ');
const feedbackItems = (t, cid, fromComments, sub) =>
  (fromComments ? commentFeedback(t, cid) : approvedFeedback(t, cid)).filter((x) => !sub || sub.includes(x.disc));

export async function contestantFeedbackPDF(t, cid, { blob = false, mode = 'approved', scores = true, discs = null } = {}) {
  const c = t.contestants.find((x) => x.id === cid);
  const fromComments = mode === 'comments';
  const sub = pickDiscs(t, discs);
  const items = feedbackItems(t, cid, fromComments, sub);
  if (!items.length) {
    const where = sub ? ` (${discList(sub)})` : '';
    throw new Error(fromComments
      ? `Sędziowie nie zostawili jeszcze komentarzy dla zawodnika ${fullName(c)}${where}.`
      : `Żaden sędzia nie zatwierdził jeszcze feedbacku dla zawodnika ${fullName(c)}${where}.`);
  }
  const [pdfMake, logo] = await Promise.all([loadPdfMake(), logoDataURL()]);
  const isFinal = t.type === 'final';
  const tDisc = isFinal ? 'final' : t.type;
  const one = sub && sub.length === 1 ? sub[0] : null; // finał, jedna wybrana ceremonia
  const doc = fbBase(t, logo, {
    title: `${fromComments ? 'Komentarze sędziów' : 'Feedback sędziów'} — ${fullName(c)}`,
    disc: tDisc,
    pill: isFinal ? (one ? `FINAŁ · ${DISCIPLINES[one].label.toUpperCase()}` : 'FINAŁ') : DISCIPLINES[t.type].label.toUpperCase(),
  });
  const startText = (d) => {
    const st = startOf(c, d);
    return st.date ? `${fmtDate(st.date, true)}${st.time ? ', ' + st.time : ''}` : '—';
  };
  const opinions = (n) => `${n} ${n === 1 ? 'opinia' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'opinie' : 'opinii'}`;
  const meta = (label, value) => ({ stack: [{ text: label.toUpperCase(), style: 'label' }, { text: value, style: 'value', margin: [0, 5, 0, 0] }] });

  // ---- strona tytułowa
  const nameSize = fullName(c).length > 24 ? 24 : 30;
  const metaCols = one
    ? [meta('Konkurencja', `${DISCIPLINES[one].label} · Finał`), meta('Start', startText(one)), meta('Opinie sędziów', opinions(items.length))]
    : sub
      ? [meta('Turniej', 'Finał Turnieju Trzech Saun'), meta('Konkurencje', discList(sub)), meta('Opinie sędziów', opinions(items.length))]
      : isFinal
        ? [meta('Turniej', 'Finał Turnieju Trzech Saun'), meta('Termin', fmtRange(t.dateFrom, t.dateTo)), meta('Opinie sędziów', opinions(items.length))]
        : [meta('Konkurencja', `${DISCIPLINES[t.type].label} · ${DISCIPLINES[t.type].cup}`), meta('Start', startText(t.type)), meta('Opinie sędziów', opinions(items.length))];
  const tint = DISC_TINT[tDisc];
  const cover = [
    {
      canvas: [{ type: 'rect', x: 0, y: 0, w: PAGE_W, h: HERO_H, r: 10, color: FB_HERO }, ...heroArcs(PAGE_W, HERO_H)],
      absolutePosition: { x: 46, y: HERO_TOP },
    },
    {
      margin: [0, 6, 0, 0],
      table: {
        widths: ['*'],
        heights: [HERO_H],
        body: [[{
          margin: [28, 26, 150, 0],
          stack: [
            { text: 'OCENA SEANSU', fontSize: 8.5, bold: true, color: '#E7C6CB', characterSpacing: 1.3 },
            { text: fromComments ? 'Komentarze sędziów' : 'Feedback sędziów', fontSize: 19, bold: true, color: '#FFFFFF', margin: [0, 6, 0, 9] },
            { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 46, y2: 0, lineWidth: 2, lineColor: '#D38893' }] },
            { text: fullName(c), fontSize: nameSize, bold: true, color: '#FFFFFF', margin: [0, 12, 0, 8], lineHeight: 1.1 },
            { text: t.name, fontSize: 11.5, color: '#F0DADD' },
          ],
        }]],
      },
      layout: noLines,
    },
    {
      margin: [0, 16, 0, 0],
      table: {
        widths: ['*', '*', '*'],
        body: [metaCols.map((m) => ({ ...m, fillColor: FB_PANEL, margin: [12, 10, 8, 10] }))],
      },
      layout: {
        hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0.6 : 0),
        vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length ? 0.6 : 0.6),
        hLineColor: () => '#E2DDD4',
        vLineColor: (i, node) => (i === 0 || i === node.table.widths.length ? '#E2DDD4' : '#DCD5CA'),
        paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 0, paddingBottom: () => 0,
      },
    },
    {
      text: isFinal
        ? `W tym dokumencie znajdziesz opinie sędziów o ${one ? `Twoim seansie ${DISCIPLINES[one].label}` : sub ? `Twoich seansach ${discList(sub)}` : 'Twoich seansach'} w finale. Każda opinia to osobny punkt widzenia jednego sędziego — razem pokazują, co szczególnie się udało i nad czym warto popracować przed kolejnym startem.`
        : 'W tym dokumencie znajdziesz opinie sędziów, którzy oceniali Twój seans. Każda opinia to osobny punkt widzenia jednego sędziego — razem pokazują, co szczególnie się udało i nad czym warto popracować przed kolejnym startem.',
      fontSize: 11, lineHeight: 1.4, margin: [0, 18, 0, 20],
    },
    { columns: [{ text: 'OPINIE SĘDZIÓW W TYM DOKUMENCIE', style: 'secHead' }, { text: 'STRONA', width: 'auto', style: 'label' }], margin: [0, 0, 0, 8] },
    {
      table: {
        widths: [30, '*', 40],
        body: items.map((x, i) => [
          { text: pad2(i + 1), fillColor: tint, color: DISC_DEEP[tDisc], bold: true, fontSize: 9, alignment: 'center', margin: [0, 5, 0, 5] },
          {
            stack: [
              { text: fullName(x.judge), fontSize: 13, bold: true },
              ...(isFinal ? [{ text: `${DISCIPLINES[x.disc].label} · start ${startText(x.disc)}`, fontSize: 9, color: DISC_DEEP[x.disc], margin: [0, 1, 0, 0] }] : []),
            ],
            margin: [10, 3, 0, 3],
          },
          { pageReference: 'fb-op-' + i, alignment: 'right', bold: true, color: FB_MUTED, fontSize: 11, margin: [0, 5, 0, 5] },
        ]),
      },
      layout: {
        hLineWidth: () => 0.6, vLineWidth: () => 0, hLineColor: () => FB_LINE,
        paddingLeft: (i) => (i === 0 ? 0 : 4), paddingRight: () => 4, paddingTop: () => 8, paddingBottom: () => 8,
      },
    },
  ];

  // ---- strona sędziego
  const chapter = (x, i) => {
    const col = DISC_DEEP[x.disc];
    const ratio = x.stats.max > 0 ? Math.max(0, x.stats.total) / x.stats.max : 0;
    const date = new Date(x.fb.approvedAt || x.fb.updatedAt || Date.now()).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
    const sectionText = (raw) => {
      const txt = scores ? raw : stripScores(raw);
      return fromComments
      ? String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => ({ text: l.replace(/^[•\-–]\s+/, ''), margin: [0, 0, 0, 5] }))
      : richText(txt);
    };
    return [
      {
        pageBreak: 'before',
        columns: [
          {
            width: '*',
            stack: [
              { id: 'fb-op-' + i, text: `${DISCIPLINES[x.disc].label.toUpperCase()} · ${fromComments ? 'KOMENTARZE SĘDZIEGO' : 'OPINIA SĘDZIEGO'}`, fontSize: 8.5, bold: true, color: col, characterSpacing: 1.1 },
              { text: fullName(x.judge), fontSize: 25, bold: true, margin: [0, 6, 0, 4], lineHeight: 1.1 },
              { text: `punkt widzenia sędziego — seans zawodnika: ${fullName(c)}`, fontSize: 9.5, color: FB_MUTED, margin: [0, 0, 0, 12] },
              {
                columns: [
                  meta('Konkurencja', `${DISCIPLINES[x.disc].label} · ${isFinal ? 'Finał' : DISCIPLINES[x.disc].cup}`),
                  meta('Start', startText(x.disc)),
                ],
                columnGap: 14,
              },
            ],
          },
          scores && {
            width: 176,
            table: {
              widths: ['*'],
              body: [[{
                fillColor: DISC_TINT[x.disc],
                margin: [10, 10, 10, 10],
                stack: [
                  { text: 'OCENA TEGO SĘDZIEGO', style: 'label', color: col },
                  { text: [{ text: fmt(x.stats.total, true), fontSize: 30, bold: true, color: col }, { text: `  / ${fmt(x.stats.max)} pkt`, fontSize: 11, bold: true, color: col }], margin: [0, 4, 0, 6] },
                  bar(ratio, 146, col, 6),
                  { text: `${Math.round(ratio * 100)}% maks. punktów`, fontSize: 8.5, color: col, margin: [0, 6, 0, 0] },
                ],
              }]],
            },
            layout: noLines,
          },
        ].filter(Boolean),
        columnGap: 16,
        margin: [0, 6, 0, 18],
      },
      ...(scores ? [{ columns: [{ text: 'PUNKTACJA WEDŁUG KATEGORII', style: 'secHead' }, { text: 'PUNKTY', width: 'auto', style: 'label' }], margin: [0, 0, 0, 6] },
      {
        table: {
          widths: ['*', 150, 80],
          body: x.stats.cats.map((k) => [
            { text: k.name, fontSize: 11 },
            { ...bar(k.max > 0 ? Math.max(0, k.sum) / k.max : 0, 150, col), margin: [0, 4, 0, 0] },
            { text: `${fmt(k.sum, true)} / ${fmt(k.max)}`, bold: true, alignment: 'right', fontSize: 11 },
          ]),
        },
        layout: {
          hLineWidth: (j) => (j === 0 ? 0.9 : 0.6), vLineWidth: () => 0,
          hLineColor: (j) => (j === 0 ? '#D5CCBE' : FB_LINE),
          paddingLeft: (j) => (j === 0 ? 2 : 6), paddingRight: () => 2, paddingTop: () => 7, paddingBottom: () => 7,
        },
      },
      {
        margin: [0, 8, 0, 0],
        table: {
          widths: ['*', 'auto'],
          body: [[
            { text: 'Wynik całkowity', bold: true, fontSize: 11.5, fillColor: FB_PANEL, margin: [10, 8, 0, 8] },
            { text: `${fmt(x.stats.total, true)} / ${fmt(x.stats.max)}`, bold: true, fontSize: 15, color: BRAND, alignment: 'right', fillColor: FB_PANEL, margin: [0, 5, 10, 5] },
          ]],
        },
        layout: noLines,
      }] : []),
      { text: fromComments ? 'KOMENTARZ SĘDZIEGO' : 'FEEDBACK SĘDZIEGO', style: 'secHead', margin: [0, scores ? 20 : 4, 0, 8] },
      ...(x.fb.sections || []).filter((s) => (scores ? s.text || '' : stripScores(s.text)).trim()).map((s) => {
        // „Na co zwrócić uwagę przed kolejnym startem” — w odcieniu czerwieni (wzór organizatora), reszta w kolorze konkurencji
        const warn = s.id === 'improve' || /zwróci/i.test(s.title || '');
        const sc = warn ? FB_WARN : col;
        const line = warn ? '#EDCFCB' : '#E2DDD4';
        return {
          margin: [0, 0, 0, 10],
          table: {
            widths: ['*'],
            dontBreakRows: true, // ramka komentarza nie dzieli się między strony
            body: [[{
              fillColor: warn ? FB_WARN_TINT : FB_PANEL,
              margin: [12, 10, 12, 6],
              stack: [{ text: s.title, bold: true, fontSize: 12, color: sc, margin: [0, 0, 0, 6] }, ...sectionText(s.text)],
            }]],
          },
          layout: {
            hLineWidth: () => 0.6, vLineWidth: (j) => (j === 0 ? 3 : 0.6),
            hLineColor: () => line, vLineColor: (j) => (j === 0 ? sc : line),
            paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0,
          },
        };
      }),
      {
        margin: [0, 18, 0, 0],
        unbreakable: true,
        stack: [
          { canvas: [{ type: 'line', x1: 0, y1: 0, x2: PAGE_W, y2: 0, lineWidth: 0.6, lineColor: FB_LINE }] },
          {
            margin: [0, 10, 0, 0],
            columns: [
              { stack: [{ text: fullName(x.judge), bold: true }, { text: `sędzia · ${t.name}`, fontSize: 9, color: FB_MUTED }] },
              { text: date, width: 'auto', fontSize: 9.5, color: FB_MUTED },
            ],
          },
        ],
      },
    ];
  };

  doc.content = [...cover, ...items.flatMap(chapter)];
  const name = feedbackFileName(t, c).replace(/\.pdf$/, `${discSuffix(sub)}${fromComments ? '-komentarze' : ''}${scores ? '' : '-bez-punktacji'}.pdf`);
  if (blob) return { name, blob: await new Promise((res) => pdfMake.createPdf(doc).getBlob(res)) };
  pdfMake.createPdf(doc).download(name);
  return { name };
}

// Wszystkie zbiorcze PDF-y turnieju w jednym pliku ZIP (do rozesłania zawodnikom mailem).
const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
export async function feedbackZip(t, onProgress, mode = 'approved', { scores = true, discs = null } = {}) {
  const fromComments = mode === 'comments';
  const sub = pickDiscs(t, discs);
  const list = orderedContestants(t, disciplinesOf(t)[0]).filter((c) => feedbackItems(t, c.id, fromComments, sub).length);
  if (!list.length) {
    const where = sub ? ` (${discList(sub)})` : '';
    throw new Error(fromComments ? `Sędziowie nie zostawili jeszcze komentarzy${where}.` : `Żaden sędzia nie zatwierdził jeszcze feedbacku${where}.`);
  }
  if (!window.JSZip) await loadScript(JSZIP_URL);
  const zip = new window.JSZip();
  let i = 0;
  for (const c of list) {
    if (onProgress) onProgress(++i, list.length);
    const { name, blob } = await contestantFeedbackPDF(t, c.id, { blob: true, mode, scores, discs: sub });
    zip.file(name, blob);
  }
  const out = await zip.generateAsync({ type: 'blob' });
  download(`feedback-zawodnicy-${slug(t.name)}${discSuffix(sub)}${fromComments ? '-komentarze' : ''}${scores ? '' : '-bez-punktacji'}.zip`, out, 'application/zip');
  return list.length;
}

// Karta jednego sędziego dla jednego zawodnika — kopia „na papierze” z miejscem na podpis.
export async function cardPDF(t, disc, cid, jid) {
  const [pdfMake, logo] = await Promise.all([loadPdfMake(), logoDataURL()]);
  const c = t.contestants.find((x) => x.id === cid);
  const j = t.judges.find((x) => x.id === jid);
  const card = t.cards[disc];
  const e = t.scores?.[disc]?.[cid]?.[jid] || {};
  const st = entryStats(card, e);
  const d = DISCIPLINES[disc];
  const s = startOf(c, disc);
  const range = (it) => (it.kind === 'minus' ? `0 do −${fmt(Math.round(it.max * 10))}` : it.kind === 'bin' ? `0 / ${fmt(Math.round(it.max * 10))}` : `0–${fmt(Math.round(it.max * 10))}`);
  const value = (it) => {
    const v = e.v?.[it.id];
    if (v == null) return '—';
    return it.kind === 'minus' ? (v ? '−' + fmt(v) : '0') : fmt(v);
  };
  const doc = base(t, logo, { title: `Karta sędziego: ${fullName(c)}`, right: d.label.toUpperCase(), rightColor: DISC_COLOR[disc] });
  const meta = (label, val) => ({ stack: [{ text: label.toUpperCase(), style: 'metaL' }, { text: val, style: 'metaV' }] });
  doc.content = [
    { text: 'KARTA SĘDZIEGO', style: 'eyebrow', color: DISC_COLOR[disc] },
    { text: fullName(c), style: 'h1' },
    { text: `sędzia: ${fullName(j)}`, style: 'sub' },
    {
      columns: [
        meta('Konkurencja', `${d.label}${card.duration ? ` · ${card.duration}` : ''}`),
        meta('Start', s.date ? `${fmtDate(s.date, true)}${s.time ? ', ' + s.time : ''}` : '—'),
        meta('Wynik', `${fmt(st.total, true)} / ${fmt(cardMax(card))} pkt`),
      ],
      columnGap: 14,
      margin: [0, 0, 0, 12],
    },
    ...card.categories.flatMap((cat, ci) => [
      {
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ['*', 58, 48],
          body: [
            [{ text: cat.name.toUpperCase(), bold: true, color: BRAND, fontSize: 9.5 }, { text: 'ZAKRES', style: 'th', alignment: 'right' }, { text: 'OCENA', style: 'th', alignment: 'right' }],
            ...cat.items.map((it) => [
              {
                stack: [
                  { text: [{ text: it.label }, it.kind === 'minus' ? { text: '  KARA', color: '#B42318', fontSize: 7.5, bold: true } : ''] },
                  e.ni?.[it.id] ? { text: `Uwaga: ${e.ni[it.id]}`, italics: true, color: '#6B655C', fontSize: 9 } : null,
                ].filter(Boolean),
              },
              { text: range(it), alignment: 'right', color: it.kind === 'minus' ? '#B42318' : '#6B655C', fontSize: 9 },
              { text: value(it), alignment: 'right', bold: true, color: it.kind === 'minus' && e.v?.[it.id] ? '#B42318' : '#1B1A17' },
            ]),
            [{ text: 'Suma kategorii', bold: true }, { text: `maks. ${fmt(st.cats[ci].max)}`, alignment: 'right', fontSize: 9, color: '#6B655C' }, { text: fmt(st.cats[ci].sum, true), alignment: 'right', bold: true }],
          ],
        },
        layout: tableLayout,
        unbreakable: true,
        fontSize: 9.8,
        margin: [0, 0, 0, e.n?.[cat.id] ? 3 : 10],
      },
      e.n?.[cat.id] ? { text: [{ text: 'Dodatkowe uwagi: ', bold: true }, e.n[cat.id]], fontSize: 9.5, margin: [0, 0, 0, 10] } : null,
    ].filter(Boolean)),
    {
      unbreakable: true,
      margin: [0, 8, 0, 0],
      columns: [
        { stack: [{ text: 'WYNIK CAŁKOWITY', style: 'metaL' }, { text: `${fmt(st.total, true)} / ${fmt(cardMax(card))} pkt`, fontSize: 16, bold: true }] },
        {
          width: 220,
          stack: [
            { text: ' ', margin: [0, 14, 0, 0] },
            { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 220, y2: 0, lineWidth: 0.7, lineColor: '#8A8378' }] },
            { text: `podpis sędziego (${fullName(j)})`, style: 'muted', fontSize: 8.5, margin: [0, 3, 0, 0] },
          ],
        },
      ],
    },
    { text: `Wygenerowano z systemu sędziowskiego: ${new Date().toLocaleString('pl-PL')} · ${st.filled} z ${st.required} ocen`, style: 'muted', fontSize: 8, margin: [0, 16, 0, 0] },
  ];
  pdfMake.createPdf(doc).download(`karta-${slug(d.label)}-${slug(fullName(c))}-${slug(fullName(j))}.pdf`);
}

// Ranking Nagrody Publiczności — z wszystkimi głosami; odrzucone (skrajne) w nawiasach.
export async function audiencePDF(t, disc) {
  const [pdfMake, logo] = await Promise.all([loadPdfMake(), logoDataURL()]);
  const d = DISCIPLINES[disc];
  const { byRank, voted, size } = audienceRanking(t, disc);
  const doc = base(t, logo, { title: `Nagroda Publiczności — ${t.name}`, right: d.label.toUpperCase(), rightColor: DISC_COLOR[disc] });
  const votesText = (r) => r.votes.map((v, i) => (v == null ? null : r.dropped.includes(i) ? `(${fmt(v)})` : fmt(v))).filter(Boolean).join('  ');
  const leader = byRank.filter((r) => r.rank === 1);
  const body = [
    ['MIEJSCE', 'ZAWODNIK', 'GŁOSY (odrzucone w nawiasach)', 'ŚREDNIA', 'WYNIK'].map((h, i) => ({ text: h, style: 'th', alignment: i > 2 ? 'right' : 'left' })),
    ...byRank.map((r) => [
      { text: r.rank ? `${r.rank}${r.tie ? ' ex aequo' : ''}` : '—', bold: true },
      { stack: [{ text: r.name, bold: true }, { text: startOf(r.c, disc).time ? `${fmtDate(startOf(r.c, disc).date)}, ${startOf(r.c, disc).time}` : '', fontSize: 8.5, color: '#6B655C' }] },
      { text: r.s.count ? `${votesText(r)}${r.s.count < size ? `  · ${r.s.count} z ${size} głosów` : ''}` : 'brak głosów', fontSize: 9, color: r.s.count ? '#1B1A17' : '#8A8378' },
      { text: r.s.avg != null ? fmtAvg(r.s.avg) : '—', alignment: 'right' },
      { text: r.s.score != null ? fmt(r.s.score) : '—', alignment: 'right', bold: true },
    ]),
  ];
  doc.content = [
    { text: `NAGRODA PUBLICZNOŚCI · ${d.label.toUpperCase()}`, style: 'eyebrow', color: BRAND },
    { text: 'Ranking głosów publiczności', style: 'h1' },
    { text: `Głosuje ${size} osób, skala 0–10; odrzucamy jedną najwyższą i jedną najniższą ocenę, a wynik to średnia pozostałych głosów × 10. Ocenionych zawodników: ${voted} z ${byRank.length}. Punkty publiczności nie liczą się do wyniku turnieju. Stan na ${new Date().toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' })}.`, style: 'sub' },
    leader.length ? {
      margin: [0, 0, 0, 10],
      table: { widths: ['*'], body: [[{
        text: [
          { text: `${leader.length > 1 ? 'PROWADZĄ EX AEQUO' : 'PROWADZI'}   `, style: 'metaL' },
          { text: leader.map((r) => r.name).join(', '), fontSize: 13, bold: true },
          { text: `   ${fmt(leader[0].s.score)} pkt · średnia ${fmtAvg(leader[0].s.avg)}`, style: 'muted' },
        ],
        fillColor: '#F8EDEE', margin: [10, 6, 10, 6],
      }]] },
      layout: 'noBorders',
    } : null,
    { table: { headerRows: 1, widths: ['auto', 130, '*', 'auto', 'auto'], body }, layout: listLayout, fontSize: 9.8 },
  ].filter(Boolean);
  pdfMake.createPdf(doc).download(`nagroda-publicznosci-${slug(t.name)}-${slug(d.label)}.pdf`);
}

export async function resultsPDF(t, disc) {
  const [pdfMake, logo] = await Promise.all([loadPdfMake(), logoDataURL()]);
  const all = disc === 'all';
  const label = all ? 'Klasyfikacja łączna' : DISCIPLINES[disc].label;
  const doc = base(t, logo, { title: `Wyniki — ${t.name}`, right: label.toUpperCase(), rightColor: DISC_COLOR[all ? 'final' : disc] });
  const rows = all ? finalResults(t) : disciplineResults(t, disc);
  const card = all ? null : t.cards[disc];
  const head = ['MIEJSCE', 'ZAWODNIK', ...(all ? FINAL_ORDER.map((d) => DISCIPLINES[d].label.toUpperCase()) : card.categories.map((c) => c.name.toUpperCase())), 'SUMA'];
  const body = [
    head.map((h, i) => ({ text: h, style: 'th', alignment: i > 1 ? 'right' : 'left' })),
    ...rows.map((r) => [
      { text: r.dq ? 'DSQ' : r.rank ? `${r.rank}${r.tie ? ' ex aequo' : ''}` : '—', bold: true, color: r.dq ? '#B42318' : '#1B1A17' },
      { stack: [{ text: r.name, bold: true }, r.dq ? { text: `Dyskwalifikacja: ${r.dq}`, fontSize: 8.5, color: '#B42318' } : null].filter(Boolean) },
      ...(all
        ? FINAL_ORDER.map((d) => ({ text: r.per[d].counted.length ? fmt(r.per[d].total, true) : '—', alignment: 'right' }))
        : r.cats.map((x) => ({ text: r.scored ? fmt(x.sum, true) : '—', alignment: 'right' }))),
      { text: r.scored ? fmt(r.total, true) : '—', alignment: 'right', bold: true },
    ]),
  ];
  doc.content = [
    { text: TYPES[t.type].long.toUpperCase(), style: 'eyebrow', color: BRAND },
    { text: `Wyniki — ${label}`, style: 'h1' },
    { text: `${t.place || 'Sommer Residence'} · stan na ${new Date().toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' })}`, style: 'sub' },
    { table: { headerRows: 1, widths: ['auto', '*', ...head.slice(2).map(() => 'auto')], body }, layout: listLayout, fontSize: 9.5 },
    t.type !== 'final' ? { text: 'Miejsca 1–5 (z remisami) — automatyczna kwalifikacja do finału.', style: 'muted', fontSize: 9, margin: [0, 10, 0, 0] } : null,
  ].filter(Boolean);
  pdfMake.createPdf(doc).download(`wyniki-${slug(t.name)}-${slug(label)}.pdf`);
}
