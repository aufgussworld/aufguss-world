// Generator feedbacku: „Ocena seansu zawodnika X — punkt widzenia sędziego Y”.
// Szkic powstaje z ocen, uwag do pozycji i dodatkowych uwag sędziego, a sędzia poprawia go przed zapisem.
// Wersja demonstracyjna używa wbudowanego generatora tekstu. Po podłączeniu serwera ustawienie
// window.TTS_CONFIG.feedbackEndpoint przekieruje te same dane do modelu AI (klucz API zostaje na serwerze).

import { html, useState } from './lib.js';
import { DISCIPLINES, fmt, fullName, entryStats, getEntry, cardMax, startOf, fmtDate } from './model.js';
import { setFeedback } from './store.js';
import { Icon, Modal, DiscBadge, Avatar, toast } from './ui.js';
import { contestantFeedbackPDF } from './pdf.js';

// ---------- dane wejściowe ----------

export function feedbackContext(t, disc, cid, jid) {
  const card = t.cards[disc];
  const c = t.contestants.find((x) => x.id === cid);
  const j = t.judges.find((x) => x.id === jid);
  const e = getEntry(t, disc, cid, jid) || {};
  const st = entryStats(card, e);
  return {
    tournament: t.name,
    final: t.type === 'final',
    discipline: DISCIPLINES[disc].label,
    contestant: fullName(c),
    judge: fullName(j),
    start: startOf(c, disc),
    total: st.total,
    max: cardMax(card),
    complete: st.complete,
    categories: card.categories.map((cat, i) => ({
      id: cat.id,
      name: cat.name,
      sum: st.cats[i].sum,
      max: st.cats[i].max,
      note: e.n?.[cat.id] || '',
      items: cat.items.map((it) => ({
        id: it.id, label: it.label, kind: it.kind,
        max: Math.round(it.max * 10), value: e.v?.[it.id] ?? null, note: e.ni?.[it.id] || '',
      })),
    })),
  };
}

// ---------- wbudowany generator ----------

const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const pct = (a, b) => (b > 0 ? a / b : 0);
const listPl = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} i ${arr[arr.length - 1]}`);
const seedOf = (s) => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 3);
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];

// Wskazówki dopasowywane po słowach w nazwie pozycji (kolejność ma znaczenie).
const HINTS = [
  ['czas', 'Pilnuj ram czasowych — zarówno samej ceremonii, jak i przygotowania oraz sprzątania sauny.'],
  ['wykazu', 'Pamiętaj o dostarczeniu wykazu zapachów, tematu i historii najpóźniej 15 minut przed ceremonią.'],
  ['bezpiecz', 'Bezpieczeństwo jest zawsze na pierwszym miejscu — warto przeanalizować, co można zrobić inaczej.'],
  ['głośna reakcja', 'Prowadź publiczność tak, by zachowała spokój i ciszę przez cały seans.'],
  ['głośn', 'Pracuj ciszej i spokojniej — w Relaksie każdy dźwięk ma znaczenie.'],
  ['nuda', 'Urozmaicaj tempo i dynamikę, żeby uniknąć monotonii.'],
  ['przedmiot', 'Wykorzystaj co najmniej trzy różne przedmioty do rozprowadzania ciepła.'],
  ['reakcja publiczności', 'Obserwuj sygnały publiczności i reaguj, zanim zrobi się za gorąco.'],
  ['przedawkowan', 'Dawkuj zapachy tak, by były wyraźne, ale nie przytłaczały.'],
  ['relaksu', 'Postaw na spokojne tempo, ciszę i płynne przejścia — w Relaksie liczy się poczucie odprężenia.'],
  ['przygotow', 'Przygotuj saunę i akcesoria z wyprzedzeniem — dobra organizacja przekłada się na płynność seansu.'],
  ['otwarci', 'Dopracuj wejście i zamknięcie ceremonii — to pierwsze i ostatnie wrażenie publiczności.'],
  ['wykonanie', 'Przećwicz przejścia między rundami, żeby ceremonia płynęła bez przestojów.'],
  ['czystoś', 'Zadbaj o porządek i higienę przed seansem, w jego trakcie i po nim.'],
  ['muzyk', 'Zadbaj, by muzyka, strój i historia tworzyły jedną, spójną opowieść.'],
  ['atrakcj', 'Dodatkowe atrakcje powiązane z tematem potrafią wyraźnie podnieść odbiór seansu.'],
  ['emocj', 'Zbuduj wyraźną kulminację — publiczność chce poczuć narastanie emocji.'],
  ['specjaln', 'Wplataj techniki specjalne tam, gdzie wzmacniają historię, a nie tylko efekt.'],
  ['machani', 'Popracuj nad płynnością, precyzją i różnorodnością technik machania.'],
  ['kreatyw', 'Poszukaj własnego, zaskakującego elementu, który wyróżni ceremonię na tle innych.'],
  ['wzrost temperatury', 'Buduj ciepło stopniowo, z wyraźnym przyrostem w kolejnych rundach.'],
  ['dystrybuc', 'Zadbaj o równomierne rozprowadzenie ciepła w całej saunie — także na niższych ławkach.'],
  ['komfort', 'Obserwuj publiczność i dopasuj intensywność do jej komfortu.'],
  ['minimum', 'Dobierz co najmniej trzy wyraźnie wyczuwalne, rozpoznawalne zapachy.'],
  ['sposób podania', 'Spróbuj ciekawszego sposobu podania zapachów — forma też buduje wrażenie.'],
  ['dopasowanie zapachów', 'Dobieraj zapachy tak, by opowiadały tę samą historię co muzyka i strój.'],
  ['więcej niż', 'Rozważ wykorzystanie więcej niż trzech zapachów lub kompozycji.'],
];
const hintFor = (label) => {
  const l = label.toLowerCase();
  const h = HINTS.find(([k]) => l.includes(k));
  return h ? h[1] : 'Warto przyjrzeć się temu elementowi przy przygotowaniach do kolejnego startu.';
};

const TIERS = [
  [0.85, (x) => `To był seans na najwyższym poziomie — ${x} Całość tworzyła spójną, przemyślaną ceremonię, którą zapamiętuje się na długo.`],
  [0.72, (x) => `Bardzo dobry, dojrzały seans — ${x} Widać doświadczenie i pomysł na ceremonię, a do pełni brakowało niewiele.`],
  [0.6, (x) => `Dobry seans z wyraźnymi atutami — ${x} Fundament jest solidny, kilka elementów warto jeszcze dopracować.`],
  [0.45, (x) => `Seans poprawny, z momentami, które się bronią — ${x} Jest kilka obszarów, w których łatwo zyskać punkty.`],
  [-1, (x) => `${x.charAt(0).toUpperCase() + x.slice(1)} Ten seans pokazał przede wszystkim, nad czym warto popracować przed kolejnym startem — poniżej konkretne wskazówki.`],
];

const CAT_LEVEL = [
  [0.85, ['To jedna z najmocniejszych stron tego seansu.', 'Tutaj ceremonia naprawdę błyszczała.']],
  [0.7, ['Wysoki poziom, z niewielkim zapasem do maksimum.', 'Bardzo solidnie — do pełni brakowało niewiele.']],
  [0.55, ['Solidna podstawa, choć jest tu jeszcze sporo do zyskania.', 'Poprawnie, z wyraźnym potencjałem na więcej.']],
  [-1, ['Ta część wymaga jeszcze sporo pracy.', 'Tu kryje się duża rezerwa punktów.']],
];

const CLOSING = [
  [0.72, 'Dziękuję za seans, który był prawdziwą przyjemnością do oceniania. Trzymam kciuki za kolejne starty — z takim poziomem walka o najwyższe miejsca jest jak najbardziej realna.'],
  [0.5, 'Dziękuję za udział w Turnieju Trzech Saun i za seans, który pozwolił mi przyjrzeć się Twojej pracy z bliska. Mam nadzieję, że te uwagi pomogą w przygotowaniach do kolejnych startów.'],
  [-1, 'Dziękuję za odwagę i zaangażowanie. Każdy start to doświadczenie, które procentuje — wierzę, że te wskazówki pomogą zrobić duży krok naprzód.'],
];

export function draftFeedback(ctx) {
  const seed = seedOf(ctx.contestant + ctx.judge);
  const ratio = pct(ctx.total, ctx.max);
  const items = ctx.categories.flatMap((cat) => cat.items.map((it) => ({ ...it, cat: cat.name })));
  const scored = items.filter((it) => it.kind !== 'minus' && it.value != null && it.max > 0)
    .map((it) => ({ ...it, r: pct(it.value, it.max) }));
  const penalties = items.filter((it) => it.kind === 'minus' && it.value > 0);
  const penaltySum = penalties.reduce((a, it) => a + it.value, 0);

  // Podsumowanie
  const head = `${fmt(ctx.total, true)} z ${fmt(ctx.max)} pkt (${Math.round(ratio * 100)}%) w konkurencji ${ctx.discipline}${ctx.final ? ' podczas finału' : ''}.`;
  const summary = [TIERS.find(([min]) => ratio >= min)[1](head)];
  const cats = ctx.categories.filter((c) => c.max > 0).map((c) => ({ ...c, r: pct(c.sum, c.max) }));
  if (cats.length > 1) {
    const best = [...cats].sort((a, b) => b.r - a.r)[0];
    const worst = [...cats].sort((a, b) => a.r - b.r)[0];
    if (best.id !== worst.id && best.r - worst.r > 0.05) {
      summary.push(`Najmocniejszą częścią była kategoria „${best.name}” (${fmt(best.sum, true)} z ${fmt(best.max)}), a najwięcej do zyskania jest w kategorii „${worst.name}” (${fmt(worst.sum, true)} z ${fmt(worst.max)}).`);
    } else {
      summary.push('Wszystkie kategorie stały na podobnym poziomie — to dobra baza do dalszego rozwoju.');
    }
  }
  if (penaltySum > 0) summary.push(`Punkty karne obniżyły wynik o ${fmt(penaltySum)} pkt.`);

  const sections = [{ id: 'summary', title: 'Podsumowanie', text: summary.join(' ') }];

  // Kategorie
  ctx.categories.forEach((cat, i) => {
    const r = pct(cat.sum, cat.max);
    const lines = [pick(CAT_LEVEL.find(([min]) => r >= min)[1], seed + i)];
    const own = scored.filter((it) => it.cat === cat.name);
    const strong = own.filter((it) => it.r >= 0.8 && it.kind === 'plus').sort((a, b) => b.r - a.r).slice(0, 3);
    const weak = own.filter((it) => it.r <= 0.5 && it.kind === 'plus').sort((a, b) => a.r - b.r).slice(0, 3);
    if (strong.length) lines.push(`Szczególnie dobrze wypadły: ${listPl(strong.map((it) => lc(it.label)))}.`);
    if (weak.length) lines.push(`Najwięcej do poprawy: ${listPl(weak.map((it) => `${lc(it.label)} (${fmt(it.value)} z ${fmt(it.max)})`))}.`);
    if (!strong.length && !weak.length && own.length) lines.push('Wszystkie elementy na równym, przyzwoitym poziomie.');
    const pen = penalties.filter((it) => it.cat === cat.name);
    if (pen.length) lines.push(`Punkty karne: ${listPl(pen.map((it) => `${lc(it.label)} (−${fmt(it.value)})`))}.`);
    let text = lines.join(' ');
    const notes = cat.items.filter((it) => it.note);
    if (notes.length) text += '\nMoje notatki:\n' + notes.map((it) => `• ${it.label}: ${it.note}`).join('\n');
    if (cat.note) text += `\nDodatkowo: ${cat.note}`;
    sections.push({ id: 'cat-' + cat.id, title: cat.name, text });
  });

  // Mocne strony i obszary do pracy
  const best = scored.filter((it) => it.kind === 'plus' && it.r >= 0.7).sort((a, b) => b.r - a.r).slice(0, 3);
  sections.push({
    id: 'strengths',
    title: 'Mocne strony',
    text: best.length
      ? best.map((it) => `• ${it.label} — ${fmt(it.value)} z ${fmt(it.max)} pkt${it.note ? `. ${it.note}` : ''}`).join('\n')
      : '• Zaangażowanie i odwaga — start w turnieju to zawsze cenne doświadczenie, na którym można budować.',
  });
  const worst = [...scored].sort((a, b) => a.r - b.r).filter((it) => it.r < 0.7).slice(0, 4);
  const improve = [
    ...worst.map((it) => `• ${it.label} (${fmt(it.value)} z ${fmt(it.max)}) — ${hintFor(it.label)}`),
    ...penalties.map((it) => `• ${it.label} (−${fmt(it.value)} pkt) — ${hintFor(it.label)}`),
  ];
  sections.push({
    id: 'improve',
    title: 'Na co zwrócić uwagę przed kolejnym startem',
    text: improve.length ? improve.join('\n') : '• Utrzymaj obecny poziom i szukaj detali, które zrobią różnicę w walce o najwyższe miejsca.',
  });
  sections.push({ id: 'closing', title: 'Na zakończenie', text: CLOSING.find(([min]) => ratio >= min)[1] });
  return sections;
}

// „Tylko komentarze” (od 2026-12-11): wyłącznie uwagi sędziego z karty — do pozycji („• Pozycja: treść”) i „Dodatkowe
// uwagi” kategorii — jedna sekcja na kategorię z komentarzami, bez generowanych opisów.
function commentsFeedback(ctx) {
  return ctx.categories.map((cat) => {
    const lines = cat.items.filter((it) => it.note.trim()).map((it) => `• ${it.label}: ${it.note.trim()}`);
    if (cat.note.trim()) lines.push(cat.note.trim());
    return lines.length ? { id: 'cat-' + cat.id, title: cat.name, text: lines.join('\n') } : null;
  }).filter(Boolean);
}
const commentCount = (ctx) => ctx.categories.reduce((a, cat) => a + (cat.note.trim() ? 1 : 0) + cat.items.filter((it) => it.note.trim()).length, 0);

export async function generateFeedback(ctx) {
  const endpoint = window.TTS_CONFIG && window.TTS_CONFIG.feedbackEndpoint;
  if (endpoint) {
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ctx) });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.sections) && data.sections.length) return { sections: data.sections, source: 'ai' };
      }
    } catch (e) {
      console.warn('Generator AI niedostępny — używam wbudowanego', e);
    }
  }
  return { sections: draftFeedback(ctx), source: 'local' };
}

// ---------- okno feedbacku ----------

const rowsFor = (text) => Math.min(16, Math.max(3, String(text || '').split('\n').reduce((a, l) => a + Math.ceil((l.length || 1) / 92), 0) + 1));
const clone = (x) => JSON.parse(JSON.stringify(x));

const fbWhen = (ts) => (ts ? new Date(ts).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' }) : '');

// Stan feedbacku sędziego — znaczek w oknie i w panelu supervisora.
export function FeedbackBadge({ fb }) {
  if (!fb) return null;
  return fb.approved
    ? html`<span class="fb-badge ok"><${Icon} name="check" size=${13} />Zatwierdzony${fb.approvedAt ? ` ${fbWhen(fb.approvedAt)}` : ''}</span>`
    : html`<span class="fb-badge draft"><${Icon} name="pencil" size=${13} />Szkic — niezatwierdzony</span>`;
}

// Sędzia przygotowuje feedback, zapisuje szkic, zatwierdza ostateczną wersję albo usuwa feedback.
// PDF dla zawodnika przygotowuje supervisor — zbiorczo, z zatwierdzonych opinii wszystkich sędziów.
export function FeedbackModal({ t, disc, cid, jid, readOnly = false, onClose }) {
  const c = t.contestants.find((x) => x.id === cid);
  const j = t.judges.find((x) => x.id === jid);
  const card = t.cards[disc];
  const entry = getEntry(t, disc, cid, jid);
  const stats = entryStats(card, entry);
  const saved = entry?.fb;
  const [secs, setSecs] = useState(() => (saved?.sections ? clone(saved.sections) : null));
  const [source, setSource] = useState(saved?.source || null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [choose, setChoose] = useState(false); // wybór: kreator albo tylko komentarze
  const st = startOf(c, disc);
  const hasText = !!secs && secs.some((s) => (s.text || '').trim());
  const nComments = readOnly ? 0 : commentCount(feedbackContext(t, disc, cid, jid));

  // „Stwórz feedback” → wybór; przy istniejącym tekście najpierw pytanie, bo nowa wersja go zastąpi
  const startChoice = () => {
    if (secs && !confirm('Stworzyć feedback od nowa? Twoje poprawki w obecnym tekście zostaną zastąpione.')) return;
    setChoose(true);
  };
  const create = async (kind) => {
    setBusy(true);
    try {
      const ctx = feedbackContext(t, disc, cid, jid);
      if (kind === 'comments') {
        setSecs(commentsFeedback(ctx));
        setSource('comments');
      } else {
        const r = await generateFeedback(ctx);
        setSecs(r.sections);
        setSource(r.source);
      }
      setDirty(true);
      setChoose(false);
    } finally {
      setBusy(false);
    }
  };
  const saveDraft = () => {
    setFeedback(t.id, disc, cid, jid, { sections: secs, source, approved: false });
    setDirty(false);
    toast('Szkic zapisany. Do pliku dla zawodnika trafi dopiero po zatwierdzeniu.');
  };
  const approve = () => {
    if (!hasText) return toast('Feedback jest pusty — uzupełnij treść przed zatwierdzeniem.', 'err');
    setFeedback(t.id, disc, cid, jid, { sections: secs, source, approved: true, approvedAt: Date.now() });
    toast('Feedback zatwierdzony — supervisor dołączy go do pliku dla zawodnika.');
    onClose();
  };
  // Zatwierdzony feedback wraca do szkiców (treść zostaje) — do pliku dla zawodnika trafi po ponownym zatwierdzeniu.
  const unapprove = () => {
    setFeedback(t.id, disc, cid, jid, { sections: secs, source, approved: false });
    setDirty(false);
    toast('Zatwierdzenie cofnięte — feedback jest szkicem. Popraw treść i zatwierdź go ponownie.');
  };
  const remove = () => {
    if (!confirm('Usunąć feedback dla tego zawodnika? Tej operacji nie można cofnąć.')) return;
    setFeedback(t.id, disc, cid, jid, null);
    toast('Feedback usunięty');
    onClose();
  };
  const groupPDF = async () => {
    setBusy(true);
    try {
      await contestantFeedbackPDF(t, cid);
    } catch (e) {
      console.error(e);
      toast(e.message || 'Nie udało się przygotować pliku PDF — sprawdź połączenie z internetem', 'err');
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    if (dirty && !confirm('Masz niezapisane zmiany w feedbacku. Zamknąć bez zapisywania?')) return;
    onClose();
  };
  const edit = (i, field, value) => {
    setSecs((s) => s.map((x, k) => (k === i ? { ...x, [field]: value } : x)));
    setDirty(true);
  };

  const state = dirty ? 'Niezapisane zmiany' : saved?.approved ? '' : saved?.updatedAt ? `Szkic zapisany ${fbWhen(saved.updatedAt)}` : '';
  const choicePanel = html`<div class="fb-choice">
    <p class="fb-choice-q">Jak chcesz stworzyć feedback?</p>
    <div class="fb-opts">
      <button type="button" class="fb-opt" onClick=${() => create('wizard')} disabled=${busy}>
        <${Icon} name="sparkles" size=${22} /><b>Kreator feedbacku</b>
        <span>Szkic z Twoich ocen i komentarzy: podsumowanie, opisy kategorii, mocne strony i wskazówki. Potem możesz wszystko poprawić.</span></button>
      <button type="button" class="fb-opt" onClick=${() => create('comments')} disabled=${busy || !nComments}>
        <${Icon} name="note-text" size=${22} /><b>Tylko komentarze</b>
        <span>${nComments
          ? `Wyłącznie Twoje komentarze z karty (${nComments}) — uwagi do pozycji i „Dodatkowe uwagi”, pogrupowane według kategorii, bez żadnych dodatkowych opisów.`
          : 'Na tej karcie nie ma jeszcze komentarzy — dodaj uwagi do pozycji (ikona notatnika) albo „Dodatkowe uwagi”.'}</span></button>
    </div>
    <button type="button" class="link-btn" onClick=${() => setChoose(false)}>Anuluj</button>
  </div>`;
  const footer = readOnly
    ? html`<span class="grow"></span>
      <button class="btn primary" onClick=${groupPDF} disabled=${busy}><${Icon} name="download" size=${16} />${busy ? 'Przygotowuję…' : 'Zbiorczy PDF zawodnika'}</button>`
    : secs ? html`
      <button class="btn ghost" onClick=${startChoice} disabled=${busy || choose}><${Icon} name="sparkles" size=${16} />Stwórz od nowa</button>
      ${saved ? html`<button class="btn ghost danger" onClick=${remove} disabled=${busy}><${Icon} name="trash" size=${16} />Usuń feedback</button>` : null}
      <span class="grow"></span>
      <span class="muted small fb-state">${state}</span>
      ${saved?.approved && !dirty
        ? html`<button class="btn" onClick=${unapprove} disabled=${busy}><${Icon} name="undo" size=${16} />Cofnij zatwierdzenie</button>`
        : html`<button class="btn" onClick=${saveDraft} disabled=${busy || !dirty}><${Icon} name="pencil" size=${16} />Zapisz szkic</button>`}
      <button class="btn primary" onClick=${approve} disabled=${busy || !hasText || (!dirty && !!saved?.approved)}>
        <${Icon} name="check" size=${16} />${!dirty && saved?.approved ? 'Zatwierdzony' : saved?.approved ? 'Zatwierdź zmiany' : 'Zatwierdź feedback'}</button>`
    : null;

  return html`<${Modal} title="Feedback dla zawodnika" onClose=${close} wide footer=${footer}>
    <div class=${'fb d-' + disc}>
      <header class="fb-head">
        <${Avatar} c=${c} size=${56} />
        <div>
          <p class="eyebrow">Ocena seansu zawodnika</p>
          <h3>${fullName(c)}</h3>
          <p class="muted">punkt widzenia sędziego: <b>${fullName(j)}</b></p>
          ${saved ? html`<p class="fb-status"><${FeedbackBadge} fb=${saved} /></p>` : null}
        </div>
        <div class="fb-score">
          <${DiscBadge} disc=${disc} />
          <span class="big">${fmt(stats.total, true)}<small> / ${fmt(cardMax(card))}</small></span>
          <span class="muted small">${st.date ? `${fmtDate(st.date)}${st.time ? ', ' + st.time : ''}` : ''}</span>
        </div>
      </header>
      ${!secs ? html`<div class="fb-empty">
        ${readOnly
          ? html`<p class="muted">Sędzia nie przygotował jeszcze feedbacku dla tego zawodnika.</p>`
          : html`
            <${Icon} name="sparkles" size=${30} />
            <h4>Feedback na podstawie Twojej karty</h4>
            <p class="muted">Wybierz kreator (gotowy opis z ocen i komentarzy) albo same Twoje komentarze. Potem możesz wszystko poprawić i zatwierdzić — zatwierdzony feedback supervisor dołączy do pliku PDF, który dostanie zawodnik.</p>
            ${!stats.complete ? html`<div class="alert warn"><${Icon} name="alert" />Karta nie jest jeszcze kompletna (${stats.filled} z ${stats.required} ocen) — feedback może pominąć część elementów.</div>` : null}
            ${choose ? choicePanel : html`<button class="btn primary lg" onClick=${() => setChoose(true)} disabled=${busy}><${Icon} name="sparkles" />Stwórz feedback</button>`}`}
      </div>` : html`
        ${choose && !readOnly ? choicePanel : null}
        ${readOnly
          ? html`<p class="hint-line"><${Icon} name="info" size=${14} />${saved?.approved
              ? 'Feedback zatwierdzony przez sędziego — trafi do zbiorczego pliku PDF dla zawodnika.'
              : 'Szkic niezatwierdzony — nie trafi do pliku PDF dla zawodnika, dopóki sędzia go nie zatwierdzi.'}</p>`
          : saved?.approved
            ? html`<p class="hint-line fb-edit-hint"><${Icon} name="pencil" size=${14} />Feedback jest zatwierdzony${saved.approvedAt ? ` (${fbWhen(saved.approvedAt)})` : ''}, ale nadal możesz go poprawić: zmień tekst poniżej i kliknij „Zatwierdź zmiany”. „Cofnij zatwierdzenie” zamienia go z powrotem w szkic.</p>`
            : html`<p class="hint-line"><${Icon} name="info" size=${14} />${source === 'local' && !saved ? 'Szkic przygotowany automatycznie z Twoich ocen i notatek — przeczytaj go i popraw. ' : source === 'comments' && !saved ? 'Feedback zawiera wyłącznie Twoje komentarze z karty — możesz je jeszcze poprawić. ' : ''}Gdy treść będzie gotowa, kliknij „Zatwierdź feedback”. „Zapisz szkic” zachowuje tekst bez zatwierdzania — szkic nie trafia do pliku dla zawodnika.</p>`}
        <div class="fb-sections">
          ${secs.map((s, i) => html`<section class="fb-sec" key=${s.id || i}>
            ${readOnly
              ? html`<h4>${s.title}</h4><p class="fb-ro">${s.text}</p>`
              : html`
                <input type="text" class="fb-title" value=${s.title} aria-label="Tytuł sekcji" onInput=${(e) => edit(i, 'title', e.currentTarget.value)} />
                <textarea class="fb-text" rows=${rowsFor(s.text)} value=${s.text} aria-label=${'Treść: ' + s.title}
                  onInput=${(e) => edit(i, 'text', e.currentTarget.value)}></textarea>`}
          </section>`)}
        </div>
        ${!readOnly ? html`<p class="muted small">Linie zaczynające się od „• ” w pliku PDF zamienią się w listę punktowaną.</p>` : null}`}
    </div>
  </${Modal}>`;
}
