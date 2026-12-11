// Zbiorczy feedback zawodnika (supervisor i przewodniczący sędziów, od 2026-12-11): po kliknięciu „PDF” albo „ZIP”
// wybór źródła — „Feedback z kreatora” (zatwierdzone opinie sędziów) albo „Z komentarzy sędziów” (wyłącznie uwagi
// z kart oceny, bez opisów, niezależnie od tego, co sędziowie zatwierdzili). Osobny plik: nowy moduł nie może trafić
// do przeglądarki w starej wersji z pamięci, więc wdrożenie w trakcie turnieju nie grozi białym ekranem.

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

// cid — jeden zawodnik (PDF); bez cid — wszyscy zawodnicy (ZIP)
export function FeedbackExportDialog({ t, cid = null, onClose }) {
  const [busy, setBusy] = useState(null);
  const c = cid ? t.contestants.find((x) => x.id === cid) : null;
  const ids = cid ? [cid] : t.contestants.map((x) => x.id);
  const approvedN = cid ? approvedFeedback(t, cid).length : ids.filter((id) => approvedFeedback(t, id).length).length;
  const commentsN = cid ? commentCards(t, cid) : ids.filter((id) => commentCards(t, id)).length;
  const unit = cid ? 'opinii' : 'zawodników';

  const run = async (mode) => {
    setBusy(mode === 'comments' ? 'Przygotowuję plik z komentarzy…' : 'Przygotowuję plik…');
    try {
      if (cid) await contestantFeedbackPDF(t, cid, { mode });
      else {
        const n = await feedbackZip(t, (i, total) => setBusy(`Przygotowuję ${i} z ${total}…`), mode);
        toast(`Gotowe — ${n} plików PDF w archiwum ZIP`);
      }
      onClose();
    } catch (e) {
      console.error(e);
      toast(e.message || 'Nie udało się przygotować pliku — sprawdź połączenie z internetem', 'err');
      setBusy(null);
    }
  };

  return html`<${Modal} title=${cid ? `Zbiorczy feedback — ${fullName(c)}` : 'Zbiorczy feedback — wszyscy zawodnicy (ZIP)'} onClose=${onClose}>
    <p class="muted fb-choice-q">Z czego ma powstać ${cid ? 'plik PDF dla zawodnika' : 'archiwum z plikami PDF dla zawodników'}?</p>
    <div class="fb-opts fb-export-opts">
      <button type="button" class="fb-opt" onClick=${() => run('approved')} disabled=${!!busy || !approvedN}>
        <${Icon} name="sparkles" size=${22} /><b>Feedback z kreatora</b>
        <span>Zatwierdzone opinie sędziów — tekst przygotowany przez sędziego (kreatorem albo z komentarzy) i zatwierdzony. Szkice nie trafiają do pliku.</span>
        <small class=${approvedN ? 'ok-text' : 'muted'}>${approvedN ? `${cid ? 'Zatwierdzone opinie' : 'Zawodnicy z zatwierdzonym feedbackiem'}: ${approvedN}` : 'Brak zatwierdzonych opinii'}</small></button>
      <button type="button" class="fb-opt" onClick=${() => run('comments')} disabled=${!!busy || !commentsN}>
        <${Icon} name="note-text" size=${22} /><b>Z komentarzy sędziów</b>
        <span>Wyłącznie komentarze sędziów z kart oceny (uwagi do pozycji i „Dodatkowe uwagi”), pogrupowane według kategorii — bez opisów z kreatora, niezależnie od tego, co sędziowie zatwierdzili.</span>
        <small class=${commentsN ? 'ok-text' : 'muted'}>${commentsN ? `${cid ? 'Karty z komentarzami' : 'Zawodnicy z komentarzami'}: ${commentsN}` : `Brak komentarzy (${unit})`}</small></button>
    </div>
    ${busy ? html`<p class="muted small"><${Icon} name="refresh" size=${14} /> ${busy}</p>` : null}
  </${Modal}>`;
}
