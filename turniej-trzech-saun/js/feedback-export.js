// Zbiorczy feedback zawodnika (supervisor i przewodniczący sędziów, od 2026-12-11): po kliknięciu „PDF” albo „ZIP”
// dwa wybory — źródło: „Z komentarzy sędziów” (wersja prosta, wyłącznie uwagi z kart oceny) albo „Feedback z kreatora”
// (wersja rozbudowana, zatwierdzone opinie sędziów) oraz punktacja: „Pokaż punktację sędziów” / „Bez punktacji sędziów”.
// Osobny plik: nowy moduł nie może trafić do przeglądarki w starej wersji z pamięci (bez białego ekranu przy wdrożeniu).

import { html, useState } from './lib.js';
import { fullName, approvedFeedback } from './model.js';
import { Icon, Modal, toast } from './ui.js';
import { contestantFeedbackPDF, feedbackZip } from './pdf.js';

// ilu sędziów (w finale: kart z trzech dni) zostawiło komentarze dla zawodnika
function commentCards(t, cid) {
  let n = 0;
  for (const byC of Object.values(t.scores || {})) {
    for (const e of Object.values(byC[cid] || {})) {
      if (Object.values(e.ni || {}).some((x) => (x || '').trim()) || Object.values(e.n || {}).some((x) => (x || '').trim())) n++;
    }
  }
  return n;
}

// cid — jeden zawodnik (PDF); bez cid — wszyscy zawodnicy (ZIP).
// Dwa wybory: źródło (komentarze / kreator) i punktacja sędziów (pokaż / bez) — dopiero potem „Pobierz”.
export function FeedbackExportDialog({ t, cid = null, onClose }) {
  const [busy, setBusy] = useState(null);
  const c = cid ? t.contestants.find((x) => x.id === cid) : null;
  const ids = cid ? [cid] : t.contestants.map((x) => x.id);
  const approvedN = cid ? approvedFeedback(t, cid).length : ids.filter((id) => approvedFeedback(t, id).length).length;
  const commentsN = cid ? commentCards(t, cid) : ids.filter((id) => commentCards(t, id)).length;
  const unit = cid ? 'opinii' : 'zawodników';
  const [mode, setMode] = useState(commentsN || !approvedN ? 'comments' : 'approved');
  const [scores, setScores] = useState(true);
  const ready = mode === 'comments' ? commentsN : approvedN;

  const run = async () => {
    setBusy('Przygotowuję plik…');
    try {
      if (cid) await contestantFeedbackPDF(t, cid, { mode, scores });
      else {
        const n = await feedbackZip(t, (i, total) => setBusy(`Przygotowuję ${i} z ${total}…`), mode, { scores });
        toast(`Gotowe — ${n} plików PDF w archiwum ZIP`);
      }
      onClose();
    } catch (e) {
      console.error(e);
      toast(e.message || 'Nie udało się przygotować pliku — sprawdź połączenie z internetem', 'err');
      setBusy(null);
    }
  };

  const opt = (value, cur, set, icon, title, desc, extra = null, disabled = false) => html`<button type="button"
    class=${'fb-opt' + (cur === value ? ' on' : '')} aria-pressed=${cur === value} disabled=${!!busy || disabled} onClick=${() => set(value)}>
    <span class="fb-opt-head"><${Icon} name=${cur === value ? 'circle-check' : icon} size=${22} /><b>${title}</b></span>
    <span>${desc}</span>${extra}</button>`;

  const footer = html`<button class="btn" onClick=${onClose} disabled=${!!busy}>Anuluj</button>
    <button class="btn primary" onClick=${run} disabled=${!!busy || !ready}>
      <${Icon} name="download" size=${16} />${busy || (cid ? 'Pobierz PDF' : 'Pobierz ZIP')}</button>`;

  return html`<${Modal} title=${cid ? `Zbiorczy feedback — ${fullName(c)}` : 'Zbiorczy feedback — wszyscy zawodnicy (ZIP)'} onClose=${onClose} footer=${footer}>
    <p class="fb-export-h">1. Z czego ma powstać ${cid ? 'plik PDF' : 'archiwum z plikami PDF'}?</p>
    <div class="fb-opts fb-export-opts">
      ${opt('comments', mode, setMode, 'note-text', 'Z komentarzy sędziów',
        'Wersja prosta: wyłącznie komentarze sędziów z kart oceny (uwagi do pozycji i „Dodatkowe uwagi”), pogrupowane według kategorii — niezależnie od tego, co sędziowie zatwierdzili.',
        html`<small class=${commentsN ? 'ok-text' : 'muted'}>${commentsN ? `${cid ? 'Karty z komentarzami' : 'Zawodnicy z komentarzami'}: ${commentsN}` : `Brak komentarzy (${unit})`}</small>`, !commentsN)}
      ${opt('approved', mode, setMode, 'sparkles', 'Feedback z kreatora',
        'Wersja rozbudowana: opinie przygotowane przez sędziów (kreatorem albo z komentarzy), po ich edycji i zatwierdzeniu. Szkice nie trafiają do pliku.',
        html`<small class=${approvedN ? 'ok-text' : 'muted'}>${approvedN ? `${cid ? 'Zatwierdzone opinie' : 'Zawodnicy z zatwierdzonym feedbackiem'}: ${approvedN}` : 'Brak zatwierdzonych opinii'}</small>`, !approvedN)}
    </div>
    <p class="fb-export-h">2. Punktacja sędziów w pliku</p>
    <div class="fb-opts fb-export-opts">
      ${opt(true, scores, setScores, 'ranking', 'Pokaż punktację sędziów',
        'Przy każdej opinii: ocena sędziego, punkty w kategoriach i wynik całkowity.')}
      ${opt(false, scores, setScores, 'eye', 'Bez punktacji sędziów',
        'Same opinie, bez żadnych punktów — także liczby punktów wpisane w tekst przez kreator zostaną pominięte.')}
    </div>
    ${busy ? html`<p class="muted small"><${Icon} name="refresh" size=${14} /> ${busy}</p>` : null}
  </${Modal}>`;
}
