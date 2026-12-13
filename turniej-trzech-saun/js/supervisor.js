// Panel supervisora: wyniki na żywo, karty wszystkich sędziów, porównania „oczami sędziego”,
// historia zmian, głosy publiczności oraz przygotowanie turnieju.

import { html, useEffect, useRef, useState } from './lib.js';
import {
  DISCIPLINES, TYPES, STATUS, FINAL_ORDER, disciplinesOf, fullName, fmt, fmtAvg, fmtDate, fmtRange, fmtStamp,
  entryStats, getEntry, contestantDisc, disciplineResults, finalResults, audienceStats, audienceRanking, orderedContestants,
  startOf, findItem, parseScore, cardMax, excludedKey, dqKey, toCSV, download, prettyCode, plural, feedbackState, fbApproved, approvedFeedback,
} from './model.js';

// Kopie z model.js trzymane lokalnie (a nie importowane) — wdrożenie w trakcie turnieju nie może dać białego ekranu,
// gdy przeglądarka połączy nowy supervisor.js ze starym model.js z pamięci.
const isAbsent = (c) => !!(c && c.absent);
const panelOf = (c, disc) => {
  const p = c && c.panel && c.panel[disc];
  return Array.isArray(p) && p.length ? p : null;
};
import { store, updateT, deleteTournament, LIVE } from './store.js';
import { Icon, Avatar, DiscBadge, StatusIcon, Segmented, Modal, Empty, LiveDot, toast } from './ui.js';
import { ScoreCard, CompareView } from './judge.js';
import { resultsPDF, audiencePDF, contestantFeedbackPDF, feedbackZip } from './pdf.js';
import { FeedbackModal } from './feedback.js';
import { FeedbackExportDialog } from './feedback-export.js';
import { ContestantsEditor, JudgesEditor, CardEditor, QualifierImport } from './editors.js';
import {
  toSnapshot, fromSnapshot, downloadJSON, backupWorkbook, stamp, autoBackupEnabled, setAutoBackup, lastAutoBackup,
} from './backup.js';

const discOptions = (t, withAll) => [
  ...disciplinesOf(t).map((d) => ({ value: d, label: DISCIPLINES[d].label, icon: DISCIPLINES[d].icon, disc: d })),
  ...(withAll ? [{ value: 'all', label: 'Klasyfikacja łączna', icon: 'trophy' }] : []),
];

function StatusBadge({ status }) {
  return html`<span class=${'badge st-' + status}>${status === 'live' ? html`<i class="dot"></i>` : status === 'closed' ? html`<${Icon} name="lock" size=${12} />` : null}${STATUS[status].label}</span>`;
}

function progressOf(t) {
  let done = 0, expected = 0;
  for (const d of disciplinesOf(t)) {
    for (const c of t.contestants) {
      expected += t.panelSize;
      done += Math.min(t.panelSize, contestantDisc(t, d, c.id).complete);
    }
  }
  return { done, expected };
}

// ---------- lista turniejów ----------

export function SupervisorHome({ go }) {
  const s = store.get();
  const groups = [
    ['live', 'W trakcie'],
    ['draft', 'Szkice'],
    ['closed', 'Zakończone'],
  ];
  return html`<div class="page">
    <div class="page-head row">
      <div><h1>Turnieje</h1><p class="muted">Sommer Hot, Sommer Relax, Sommer Banya i Finał Turnieju Trzech Saun.</p></div>
      <div class="actions">
        <button class="btn lg" onClick=${() => go('#/s/system')}><${Icon} name="history" />Kopie zapasowe i kod dostępu</button>
        <button class="btn primary lg" onClick=${() => go('#/s/new')}><${Icon} name="plus" />Nowy turniej</button>
      </div>
    </div>
    ${!s.tournaments.length ? html`<div class="panel empty-start">
      <${Icon} name="trophy" size=${30} />
      <h2>Brak turniejów</h2>
      <p class="muted">Załóż pierwszy turniej: wybierz rodzaj (Relax, HOT, Banya albo Finał), dodaj zawodników, rozpisz starty, dodaj sędziów i wydrukuj im kody logowania.</p>
      <button class="btn primary lg" onClick=${() => go('#/s/new')}><${Icon} name="plus" />Nowy turniej</button>
    </div>` : null}
    ${groups.map(([st, label]) => {
      const list = s.tournaments.filter((t) => t.status === st).sort((a, b) => (b.dateFrom || '').localeCompare(a.dateFrom || ''));
      if (!list.length) return null;
      return html`<section class="t-group" key=${st}>
        <h2 class="section-title">${label}</h2>
        <div class="t-grid">
          ${list.map((t) => {
            const p = progressOf(t);
            return html`<button class=${'t-card type-' + t.type} key=${t.id} onClick=${() => go(`#/s/t/${t.id}/wyniki`)}>
              <span class="t-stripe" aria-hidden="true">${disciplinesOf(t).map((d) => html`<i class=${'d-' + d}></i>`)}</span>
              <span class="t-top"><${DiscBadge} disc=${t.type} small /><${StatusBadge} status=${t.status} /></span>
              <span class="t-name">${t.name}</span>
              <span class="t-meta"><${Icon} name="calendar" size=${14} />${fmtRange(t.dateFrom, t.dateTo)}</span>
              <span class="t-stats">
                <span><b>${t.contestants.length}</b> zawodników</span>
                <span><b>${t.judges.length}</b> sędziów</span>
                <span><b>${p.done}</b>/${p.expected} kart</span>
              </span>
              <span class="bar"><i style=${{ width: (p.expected ? (p.done / p.expected) * 100 : 0) + '%' }}></i></span>
            </button>`;
          })}
        </div>
      </section>`;
    })}
  </div>`;
}

// ---------- widok turnieju ----------

const NAV = [
  ['wyniki', 'Wyniki na żywo', 'trophy'],
  ['karty', 'Karty sędziów', 'grid'],
  ['porownanie', 'Porównanie', 'columns'],
  ['historia', 'Historia zmian', 'history'],
  ['publicznosc', 'Głosy publiczności', 'megaphone'],
  ['feedback', 'Feedback zawodników', 'message'],
  null,
  ['zawodnicy', 'Zawodnicy i starty', 'users'],
  ['obsada', 'Obsada i obecność', 'user'],
  ['sedziowie', 'Sędziowie i kody', 'gavel'],
  ['karta', 'Karta oceny', 'clipboard'],
  ['ustawienia', 'Ustawienia', 'sliders'],
];

export function TournamentView({ t, tab = 'wyniki', go }) {
  const update = (fn) => updateT(t.id, fn);
  const warnings = disciplinesOf(t).reduce((a, d) => a + t.contestants.filter((c) => contestantDisc(t, d, c.id).warnings.some((w) => w.type === 'over')).length, 0);
  return html`<div class="sup-layout">
    <nav class="sidenav" aria-label="Sekcje turnieju">
      <button class="back-link" onClick=${() => go('#/s')}><${Icon} name="chevron-left" size=${16} />Wszystkie turnieje</button>
      <div class="sn-head">
        <span class="t-stripe" aria-hidden="true">${disciplinesOf(t).map((d) => html`<i class=${'d-' + d}></i>`)}</span>
        <h1>${t.name}</h1>
        <p class="muted small">${fmtRange(t.dateFrom, t.dateTo)}</p>
        <div class="sn-badges"><${DiscBadge} disc=${t.type} small /><${StatusBadge} status=${t.status} /></div>
      </div>
      <ul>
        ${NAV.map((n, i) => n
          ? html`<li key=${n[0]}><a href=${`#/s/t/${t.id}/${n[0]}`} class=${tab === n[0] ? 'on' : ''} aria-current=${tab === n[0] ? 'page' : undefined}>
              <${Icon} name=${n[2]} size=${17} />${n[1]}${n[0] === 'wyniki' && warnings ? html`<span class="count warn">${warnings}</span>` : null}</a></li>`
          : html`<li class="sn-sep" key=${'sep' + i}>Przygotowanie</li>`)}
        <li class="sn-sep">System</li>
        <li><a href="#/s/system"><${Icon} name="history" size=${17} />Kopie i przywracanie</a></li>
      </ul>
    </nav>
    <main class="sup-main" id="main">
      ${tab === 'wyniki' ? html`<${ResultsTab} t=${t} />` : null}
      ${tab === 'karty' ? html`<${MatrixTab} t=${t} />` : null}
      ${tab === 'porownanie' ? html`<${CompareTab} t=${t} />` : null}
      ${tab === 'historia' ? html`<${HistoryTab} t=${t} />` : null}
      ${tab === 'publicznosc' ? html`<${AudienceTab} t=${t} />` : null}
      ${tab === 'feedback' ? html`<${FeedbackTab} t=${t} />` : null}
      ${tab === 'zawodnicy' ? html`<div class="page"><div class="page-head"><h1>Zawodnicy i starty</h1>
          <p class="muted">Po losowaniu ustal kolejność oraz dzień i godzinę startu — sędziowie zobaczą zawodników w tej kolejności, ze zdjęciem i godziną.</p></div>
          ${t.type === 'final' ? html`<${QualifierImport} t=${t} update=${update} />` : null}
          <${ContestantsEditor} t=${t} update=${update} mode="full" /></div>` : null}
      ${tab === 'obsada' ? html`<${PanelTab} t=${t} update=${update} />` : null}
      ${tab === 'sedziowie' ? html`<div class="page"><div class="page-head"><h1>Sędziowie i kody logowania</h1>
          <p class="muted">Każdy sędzia loguje się własnym kodem i widzi wyłącznie swoje karty.</p></div>
          <${JudgesEditor} t=${t} update=${update} /></div>` : null}
      ${tab === 'karta' ? html`<div class="page"><div class="page-head"><h1>Karta oceny</h1>
          <p class="muted">Kategorie, pozycje i zakresy punktów. Punkty karne sędzia wpisuje bez minusa — system je odejmuje.</p></div>
          <${CardEditor} t=${t} update=${update} /></div>` : null}
      ${tab === 'ustawienia' ? html`<${SettingsTab} t=${t} go=${go} />` : null}
    </main>
  </div>`;
}

// ---------- wyniki ----------

function Kpi({ label, value, sub, tone }) {
  return html`<div class=${'kpi ' + (tone || '')}><span class="kpi-l">${label}</span><span class="kpi-v">${value}</span>${sub ? html`<span class="kpi-s">${sub}</span>` : null}</div>`;
}

function rankCell(r, isFinal, isQual) {
  if (r.dq) return html`<span class="rank dq" title=${r.dq}>DSQ</span>`;
  if (!r.rank) return html`<span class="rank none">—</span>`;
  return html`<span class=${`rank ${isFinal && r.rank <= 3 ? 'podium p' + r.rank : ''}`}>${r.rank}${r.tie ? html`<small>ex aequo</small>` : null}</span>`;
}

function resultsCSV(t, disc) {
  const rows = [];
  if (disc === 'all') {
    rows.push(['Miejsce', 'Zawodnik', ...FINAL_ORDER.map((d) => DISCIPLINES[d].label), 'Suma', 'Uwagi']);
    finalResults(t).forEach((r) => rows.push([r.rank ?? (r.dq ? 'DSQ' : ''), r.name, ...FINAL_ORDER.map((d) => fmt(r.per[d].total, true)), fmt(r.total, true), r.dq || '']));
  } else {
    const card = t.cards[disc];
    rows.push(['Miejsce', 'Zawodnik', 'Start', ...card.categories.map((c) => c.name), 'Suma', 'Liczone karty', 'Uwagi']);
    disciplineResults(t, disc).forEach((r) => {
      const st = startOf(r.c, disc);
      rows.push([r.rank ?? (r.dq ? 'DSQ' : ''), r.name, `${st.date || ''} ${st.time || ''}`.trim(), ...r.cats.map((c) => fmt(c.sum, true)), fmt(r.total, true), r.counted.length, r.dq || '']);
    });
  }
  download(`wyniki-${t.id}-${disc}.csv`, toCSV(rows));
}

// ---------- obsada seansów i obecność ----------

// Supervisor z góry ustala, którzy sędziowie oceniają seans danego zawodnika (osobno dla każdej konkurencji),
// i zaznacza zawodników, którzy nie dotarli (cały turniej naraz). Obsada to informacja dla sędziów — zielona /
// czerwona obwódka przy awatarze; nie blokuje kart i nie zmienia liczenia wyników (nadmiarowe karty wyklucza się
// jak dotąd w „Wynikach”). Nieobecny zawodnik jest u sędziów nieaktywny (karta zablokowana) i wyszarzony.
// Dane: contestant.absent = true, contestant.panel = { [disc]: [idSędziego, …] } — w danych turnieju (widzą je sędziowie).
function PanelTab({ t, update }) {
  const discs = disciplinesOf(t);
  const [disc, setDisc] = useState(discs[0]);
  const list = orderedContestants(t, disc);
  const editC = (cid, fn) => update((x) => { const c = x.contestants.find((y) => y.id === cid); if (c) fn(c); });
  const setAbsent = (c, on) => {
    const cards = disciplinesOf(t).reduce((a, d) => a + Object.keys(t.scores?.[d]?.[c.id] || {}).length, 0);
    if (on && cards && !confirm(`${fullName(c)} ma już ${cards} ${plural(cards, 'kartę', 'karty', 'kart')} ocen. Oznaczyć jako nieobecnego? Oceny zostaną w bazie, ale sędziowie nie będą mogli ich zmieniać, a zawodnik spadnie na koniec wyników bez miejsca.`)) return false;
    editC(c.id, (x) => { if (on) x.absent = true; else delete x.absent; });
    return true;
  };
  const setPanel = (cid, ids) => editC(cid, (x) => {
    const p = { ...(x.panel || {}) };
    if (ids.length) p[disc] = ids; else delete p[disc];
    if (Object.keys(p).length) x.panel = p; else delete x.panel;
  });
  const toggle = (c, jid) => {
    const cur = panelOf(c, disc) || [];
    setPanel(c.id, t.judges.map((j) => j.id).filter((id) => (id === jid ? !cur.includes(id) : cur.includes(id))));
  };
  const absentN = t.contestants.filter(isAbsent).length;

  return html`<div class="page">
    <div class="page-head"><h1>Obsada i obecność</h1>
      <p class="muted">Zaznacz sędziów, którzy oceniają seans danego zawodnika — sędziowie zobaczą przy jego zdjęciu lub inicjałach <b class="ok-text">zieloną</b> obwódkę (oceniasz) albo <b class="neg-text">czerwoną</b> (nie oceniasz). Bez zaznaczeń obwódek nie ma.
        Obsada nie blokuje kart i nie zmienia liczenia wyników. „Nie dotarł(a)” wyłącza zawodnika u sędziów we wszystkich dniach turnieju.</p></div>
    <div class="toolbar">
      ${discs.length > 1 ? html`<${Segmented} label="Konkurencja" value=${disc} onChange=${setDisc}
        options=${discs.map((d) => ({ value: d, label: DISCIPLINES[d].label, icon: DISCIPLINES[d].icon, disc: d }))} />` : null}
      <span class="muted">Sędziów na seans: <b>${t.panelSize}</b>${absentN ? ` · nie dotarło: ${absentN}` : ''}</span>
    </div>
    <div class="table-wrap"><table class="panel-table">
      <thead><tr>
        <th class="num w-pos">Nr</th><th>Zawodnik</th><th class="center w-abs">Nie dotarł(a)</th>
        ${t.judges.map((j) => html`<th class="center pj" key=${j.id}>${fullName(j)}</th>`)}
        <th class="center w-cards">Obsada</th>
      </tr></thead>
      <tbody>
        ${list.map((c, i) => {
          const p = panelOf(c, disc) || [];
          const absent = isAbsent(c);
          const st = startOf(c, disc);
          return html`<tr key=${c.id} class=${absent ? 'is-absent' : ''}>
            <td class="num w-pos"><span class="muted">${i + 1}</span></td>
            <td><div class="who"><${Avatar} c=${c} size=${32} muted=${absent} /><span><b>${fullName(c)}</b>
              <small>${absent ? 'nie dotarł(a) na turniej' : st.date ? `${fmtDate(st.date)}, ${st.time || ''}` : ''}</small></span></div></td>
            <td class="center"><input type="checkbox" class="chk abs" checked=${absent} aria-label=${'Nie dotarł(a): ' + fullName(c)}
              onChange=${(e) => { const on = e.currentTarget.checked; if (!setAbsent(c, on)) e.currentTarget.checked = !on; }} /></td>
            ${t.judges.map((j) => html`<td class="center" key=${j.id}><input type="checkbox" class="chk" checked=${p.includes(j.id)} disabled=${absent}
              aria-label=${`${fullName(j)} ocenia seans: ${fullName(c)}`} onChange=${() => toggle(c, j.id)} /></td>`)}
            <td class="center w-cards">${p.length
              ? html`<span class=${'cards-n ' + (p.length !== t.panelSize ? 'warn-text' : '')}>${p.length}/${t.panelSize}</span>
                <button class="btn icon ghost xs" title="Wyczyść obsadę tego seansu" aria-label=${'Wyczyść obsadę: ' + fullName(c)} onClick=${() => setPanel(c.id, [])}><${Icon} name="x" size=${14} /></button>`
              : html`<span class="muted">—</span>`}</td>
          </tr>`;
        })}
      </tbody>
    </table></div>
  </div>`;
}

function ResultsTab({ t }) {
  const isFinal = t.type === 'final';
  const [disc, setDisc] = useState(isFinal ? 'all' : t.type);
  const [view, setView] = useState('order');
  const [open, setOpen] = useState(null);
  const discs = disc === 'all' ? FINAL_ORDER : [disc];
  const ranked = disc === 'all' ? finalResults(t) : disciplineResults(t, disc);
  // kolejność startowa; w klasyfikacji łącznej finału — z pierwszego dnia (Relax)
  const startPos = new Map(orderedContestants(t, disc === 'all' ? FINAL_ORDER[0] : disc).map((c, i) => [c.id, i + 1]));
  const rows = view === 'rank' ? ranked : [...ranked].sort((a, b) => startPos.get(a.c.id) - startPos.get(b.c.id));
  let done = 0, expected = 0, scoredFully = 0, over = [];
  for (const d of discs) {
    for (const c of t.contestants) {
      if (isAbsent(c)) continue; // nie dotarł — nie czekamy na jego karty
      const r = contestantDisc(t, d, c.id);
      expected += t.panelSize;
      done += Math.min(t.panelSize, r.complete);
      if (r.complete >= t.panelSize) scoredFully++;
      r.warnings.filter((w) => w.type === 'over').forEach((w) => over.push({ c, d, w }));
    }
  }
  const last = (t.history || []).length ? t.history[t.history.length - 1] : null;
  const lastJ = last && t.judges.find((j) => j.id === last.j);
  const card = disc !== 'all' ? t.cards[disc] : null;
  const isQual = !isFinal;

  return html`<div class="page">
    <div class="page-head row">
      <div><h1>Wyniki ${t.status === 'live' ? html`<${LiveDot} />` : null}</h1>
        <p class="muted">${t.status === 'live' ? 'Tabela aktualizuje się sama, gdy sędziowie wpisują oceny — bez przeładowania strony.' : STATUS[t.status].hint}</p></div>
      <div class="actions">
        <button class="btn" onClick=${() => resultsCSV(t, disc)}><${Icon} name="download" />Eksport CSV</button>
        <button class="btn" onClick=${() => resultsPDF(t, disc).catch(() => toast('Nie udało się przygotować pliku PDF — sprawdź połączenie z internetem', 'err'))}>
          <${Icon} name="file-text" />Wyniki PDF</button>
      </div>
    </div>
    <div class="toolbar">
      ${isFinal ? html`<${Segmented} label="Konkurencja" value=${disc} onChange=${setDisc} options=${discOptions(t, true)} />` : null}
      <${Segmented} label="Kolejność wierszy" value=${view} onChange=${setView}
        options=${[{ value: 'order', label: 'Kolejność startowa', icon: 'clock' }, { value: 'rank', label: 'Ranking', icon: 'ranking' }]} />
      ${view === 'order' && disc === 'all' ? html`<span class="muted small">Kolejność z pierwszego dnia finału (Relax)</span>` : null}
    </div>

    <div class="kpis">
      <${Kpi} label="Kompletne karty (liczone)" value=${`${done} / ${expected}`} sub=${`${t.panelSize} sędziów na ceremonię`} />
      <${Kpi} label="Zawodnicy w pełni ocenieni" value=${`${scoredFully} / ${t.contestants.length * discs.length}`} sub=${disc === 'all' ? 'występy w trzech konkurencjach' : 'występy'} />
      <${Kpi} label="Do rozstrzygnięcia" value=${over.length} sub=${over.length ? 'więcej kart niż sędziów w panelu' : 'brak konfliktów'} tone=${over.length ? 'warn' : ''} />
      <${Kpi} label="Ostatni wpis" value=${last ? fmtStamp(last.ts, false).split(' ')[1] : '—'} sub=${last ? `${fmtStamp(last.ts, false).split(' ')[0]} · ${lastJ ? fullName(lastJ) : ''}` : 'brak wpisów'} />
    </div>

    ${over.length ? html`<div class="alert warn stack" role="status">
      <${Icon} name="alert" />
      <div><b>Więcej ocen niż przewiduje regulamin</b>
        <ul>${over.map(({ c, d, w }) => html`<li key=${c.id + d}>${fullName(c)}${isFinal ? ` (${DISCIPLINES[d].label})` : ''}: ${w.text}
          <button class="link-btn" onClick=${() => setOpen({ cid: c.id, disc: d })}>Rozstrzygnij</button></li>`)}</ul></div>
    </div>` : null}

    <div class="table-wrap">
      <table class=${'results ' + (disc !== 'all' ? 'd-' + disc : '')}>
        <thead><tr>
          ${view === 'order' ? html`<th class="num w-pos">Nr</th>` : null}
          <th class="w-rank">Miejsce</th><th>Zawodnik</th>
          ${disc === 'all'
            ? FINAL_ORDER.map((d) => html`<th class="num" key=${d}><${DiscBadge} disc=${d} small /></th>`)
            : card.categories.map((c) => html`<th class="num" key=${c.id}>${c.name}</th>`)}
          <th class="num total-col">Suma</th>
          <th class="w-cards">Karty</th>
        </tr></thead>
        <tbody>
          ${rows.map((r) => {
            const st = disc !== 'all' ? startOf(r.c, disc) : null;
            const qualifies = isQual && r.rank && r.rank <= 5;
            return html`<tr key=${r.c.id} class=${`${r.dq ? 'is-dq' : ''} ${!r.scored ? 'is-pending' : ''} ${r.absent ? 'is-absent' : ''} ${qualifies ? 'qual' : ''}`}
              onClick=${() => setOpen({ cid: r.c.id, disc })} tabindex="0" onKeyDown=${(e) => e.key === 'Enter' && setOpen({ cid: r.c.id, disc })}>
              ${view === 'order' ? html`<td class="num w-pos"><span class="muted">${startPos.get(r.c.id)}</span></td>` : null}
              <td class="w-rank">${rankCell(r, isFinal, isQual)}</td>
              <td><div class="who"><${Avatar} c=${r.c} size=${36} muted=${r.absent} /><span><b>${r.name}</b>
                <small>${r.absent ? html`<span>nie dotarł(a) na turniej</span>` : r.dq ? html`<span class="neg-text">Dyskwalifikacja: ${r.dq}</span>` : st && st.date ? `${fmtDate(st.date)}, ${st.time || ''}${!r.scored ? ' · czeka na start' : disc !== 'all' && r.complete < t.panelSize && t.status === 'live' ? ' · oceny w toku' : ''}` : ''}</small></span>
                ${qualifies ? html`<span class="badge qual-b" title="Miejsca 1–5 kwalifikują do finału">Finał</span>` : null}</div></td>
              ${disc === 'all'
                ? FINAL_ORDER.map((d) => html`<td class="num" key=${d}>${r.per[d].counted.length ? fmt(r.per[d].total, true) : '—'}</td>`)
                : r.cats.map((c) => html`<td class="num" key=${c.id}>${r.scored ? fmt(c.sum, true) : '—'}</td>`)}
              <td class="num total-col"><b>${r.scored ? fmt(r.total, true) : '—'}</b></td>
              <td class="w-cards">${disc === 'all'
                ? html`<span class="cards-n">${r.complete}/${t.panelSize * 3}</span>`
                : html`<span class=${'cards-n ' + (r.counted.length > t.panelSize ? 'warn-text' : '')}>${r.complete}/${t.panelSize}</span>`}
                ${r.warnings.some((w) => w.type === 'over') ? html`<${Icon} name="alert" size=${15} cls="warn-text" label="Do rozstrzygnięcia" />` : null}</td>
            </tr>`;
          })}
        </tbody>
      </table>
    </div>
    ${isQual ? html`<p class="muted small legend"><span class="badge qual-b">Finał</span> miejsca 1–5 (z remisami) — automatyczna kwalifikacja do finału. Kliknij wiersz, aby zobaczyć oceny poszczególnych sędziów.</p>` : null}
    ${open ? html`<${ContestantModal} t=${t} cid=${open.cid} disc=${open.disc} onClose=${() => setOpen(null)} />` : null}
  </div>`;
}

// Szczegóły zawodnika: oceny każdego sędziego, decyzja „liczy się / nie liczy się”, dyskwalifikacja.
function ContestantModal({ t, cid, disc, onClose }) {
  const c = t.contestants.find((x) => x.id === cid);
  const [card, setCard] = useState(null);
  const discs = disc === 'all' ? FINAL_ORDER : [disc];
  if (!c) return null;
  return html`<${Modal} title=${fullName(c)} onClose=${onClose} wide>
    <div class="cm-head"><${Avatar} c=${c} size=${64} /><div><h3>${fullName(c)}</h3>
      <p class="muted">${discs.map((d) => { const s = startOf(c, d); return s.date ? `${DISCIPLINES[d].label}: ${fmtDate(s.date)}, ${s.time || ''}` : ''; }).filter(Boolean).join(' · ')}</p></div></div>
    ${discs.map((d) => html`<${JudgeBreakdown} key=${d} t=${t} c=${c} disc=${d} showTitle=${discs.length > 1} onOpenCard=${(jid) => setCard({ d, jid })} />`)}
    ${card ? html`<${CardModal} t=${t} disc=${card.d} cid=${cid} jid=${card.jid} onClose=${() => setCard(null)} />` : null}
  </${Modal}>`;
}

function JudgeBreakdown({ t, c, disc, showTitle, onOpenCard }) {
  const r = contestantDisc(t, disc, c.id);
  const card = t.cards[disc];
  const dq = t.dq?.[dqKey(disc, c.id)];
  const [dqOpen, setDqOpen] = useState(!!dq);
  const toggleEx = (jid) => updateT(t.id, (x) => {
    const k = excludedKey(disc, c.id, jid);
    x.excluded ||= {};
    if (x.excluded[k]) delete x.excluded[k];
    else x.excluded[k] = true;
  });
  const setDq = (reason) => updateT(t.id, (x) => {
    x.dq ||= {};
    if (reason == null) delete x.dq[dqKey(disc, c.id)];
    else x.dq[dqKey(disc, c.id)] = reason;
  });
  const aud = audienceStats(t.audience?.[disc]?.[c.id]);
  const all = t.judges.map((j) => r.judges.find((x) => x.judge.id === j.id) || { judge: j, stats: entryStats(card, null), excluded: false, counted: false });
  return html`<section class=${'breakdown d-' + disc}>
    ${showTitle ? html`<h4><${DiscBadge} disc=${disc} /></h4>` : null}
    ${r.warnings.filter((w) => w.type === 'over').map((w) => html`<div class="alert warn"><${Icon} name="alert" />${w.text} Odznacz „Liczy się” przy sędziach, których głosy mają zostać pominięte.</div>`)}
    <div class="table-wrap"><table class="results compact">
      <thead><tr><th>Sędzia</th>${card.categories.map((k) => html`<th class="num" key=${k.id}>${k.name}</th>`)}<th class="num total-col">Suma</th><th>Karta</th><th>Liczy się</th></tr></thead>
      <tbody>
        ${all.map((x) => html`<tr key=${x.judge.id} class=${!x.stats.started ? 'is-pending' : x.excluded ? 'is-excluded' : ''}>
          <td><b>${fullName(x.judge)}</b></td>
          ${x.stats.cats.map((cs) => html`<td class="num" key=${cs.id}>${x.stats.started ? fmt(cs.sum, true) : '—'}</td>`)}
          <td class="num total-col"><b>${x.stats.started ? fmt(x.stats.total, true) : '—'}</b></td>
          <td>${x.stats.started
            ? html`<button class="link-btn" onClick=${() => onOpenCard(x.judge.id)}><${StatusIcon} status=${x.stats.status} size=${15} />Otwórz</button>`
            : html`<span class="muted small">brak karty</span>`}</td>
          <td>${x.stats.started ? html`<label class="switch"><input type="checkbox" checked=${!x.excluded} onChange=${() => toggleEx(x.judge.id)} /><span></span><em class="sr">Liczy się</em></label>` : null}</td>
        </tr>`)}
      </tbody>
      <tfoot><tr class="total-row"><th>Wynik (liczone karty: ${r.counted.length})</th>
        ${r.cats.map((k) => html`<td class="num" key=${k.id}>${fmt(k.sum, true)}</td>`)}
        <td class="num total-col"><b>${fmt(r.total, true)}</b></td><td colspan="2"></td></tr></tfoot>
    </table></div>
    <div class="bd-foot">
      <span class="muted small"><${Icon} name="megaphone" size=${14} /> Publiczność: ${aud.score != null ? html`<b>${fmt(aud.score)}</b> pkt (${aud.count} głosów; średnia bez skrajnych ${fmtAvg(aud.avg)} × 10)` : 'brak głosów'}</span>
      <span class="grow"></span>
      <label class="check"><input type="checkbox" checked=${!!dq || dqOpen} onChange=${(e) => { if (e.currentTarget.checked) { setDqOpen(true); setDq('Decyzja sędziego technicznego'); } else { setDqOpen(false); setDq(null); } }} />Dyskwalifikacja</label>
      ${dq != null ? html`<input type="text" class="dq-reason" value=${dq} aria-label="Powód dyskwalifikacji" onInput=${(e) => setDq(e.currentTarget.value)} />` : null}
    </div>
  </section>`;
}

function CardModal({ t, disc, cid, jid, onClose }) {
  const j = t.judges.find((x) => x.id === jid);
  const card = t.cards[disc];
  const hist = (t.history || []).filter((h) => h.c === cid && h.j === jid && h.d === disc).slice().reverse();
  const excluded = !!t.excluded?.[excludedKey(disc, cid, jid)];
  return html`<${Modal} title=${`Karta: ${fullName(j)}`} onClose=${onClose} wide>
    <div class="card-modal">
      <div class="cm-card">
        ${excluded ? html`<div class="alert warn"><${Icon} name="ban" />Ta karta nie jest wliczana do wyniku (decyzja supervisora).</div>` : null}
        <${ScoreCard} t=${t} disc=${disc} cid=${cid} jid=${jid} readOnly judgeName=${fullName(j)} />
      </div>
      <aside class="cm-hist">
        <h4><${Icon} name="history" size=${16} />Historia tej karty</h4>
        ${!hist.length ? html`<p class="muted small">Brak wpisów.</p>` : html`<ol class="hist-mini">
          ${hist.map((h, i) => {
            const fi = findItem(card, h.i);
            return html`<li key=${i} class=${h.f != null ? 'corr' : ''}>
              <time>${fmtStamp(h.ts)}</time>
              <span>${fi ? fi.item.label : 'usunięta pozycja'}</span>
              <span class="chg">${h.f != null ? html`<s>${fmt(h.f)}</s> → ` : null}<b>${h.t == null ? 'wyczyszczono' : fmt(h.t)}</b></span>
            </li>`;
          })}
        </ol>`}
      </aside>
    </div>
  </${Modal}>`;
}

// ---------- karty sędziów (macierz) ----------

function MatrixTab({ t }) {
  const discs = disciplinesOf(t);
  const [disc, setDisc] = useState(discs[0]);
  const [open, setOpen] = useState(null);
  const card = t.cards[disc];
  const list = orderedContestants(t, disc);
  const perJudge = t.judges.map((j) => list.filter((c) => entryStats(card, getEntry(t, disc, c.id, j.id)).complete).length);
  return html`<div class="page">
    <div class="page-head"><h1>Karty sędziów</h1>
      <p class="muted">Każda komórka to karta jednego sędziego dla jednego zawodnika. Kliknij, aby zobaczyć ją tak, jak widzi ją sędzia, razem z historią zmian.</p></div>
    ${discs.length > 1 ? html`<div class="toolbar"><${Segmented} label="Konkurencja" value=${disc} onChange=${setDisc} options=${discOptions(t)} /></div>` : null}
    <div class="table-wrap">
      <table class=${'matrix d-' + disc}>
        <thead><tr><th>Zawodnik</th>
          ${t.judges.map((j, i) => html`<th key=${j.id} class="mx-j"><span>${fullName(j)}</span><small>${perJudge[i]}/${list.length} kompletnych</small></th>`)}
          <th class="num total-col">Wynik</th></tr></thead>
        <tbody>
          ${list.map((c) => {
            const r = contestantDisc(t, disc, c.id);
            const st = startOf(c, disc);
            return html`<tr key=${c.id}>
              <th scope="row"><div class="who"><${Avatar} c=${c} size=${30} /><span><b>${fullName(c)}</b><small>${st.date ? `${fmtDate(st.date)}, ${st.time || ''}` : ''}</small></span></div></th>
              ${t.judges.map((j) => {
                const e = getEntry(t, disc, c.id, j.id);
                const s = entryStats(card, e);
                const ex = !!t.excluded?.[excludedKey(disc, c.id, j.id)];
                return html`<td key=${j.id} class="mx-cell">
                  ${s.started
                    ? html`<button class=${`mx-btn s-${s.status} ${ex ? 'ex' : ''}`} onClick=${() => setOpen({ cid: c.id, jid: j.id })}
                        aria-label=${`${fullName(j)} — ${fullName(c)}: ${fmt(s.total, true)} pkt${ex ? ', nie liczy się' : ''}${e?.fb ? (e.fb.approved ? ', feedback zatwierdzony' : ', szkic feedbacku') : ''}`}>
                        <${StatusIcon} status=${s.status} size=${15} /><span>${fmt(s.total, true)}</span>
                        ${e?.fb ? html`<${Icon} name=${e.fb.approved ? 'file-text' : 'pencil'} size=${14} cls=${'mx-fb ' + (e.fb.approved ? 'ok' : 'draft')} />` : null}</button>`
                    : html`<span class="mx-empty" aria-label="brak karty">·</span>`}
                </td>`;
              })}
              <td class="num total-col"><b>${r.counted.length ? fmt(r.total, true) : '—'}</b>
                ${r.warnings.some((w) => w.type === 'over') ? html`<${Icon} name="alert" size=${14} cls="warn-text" label="Do rozstrzygnięcia" />` : null}</td>
            </tr>`;
          })}
        </tbody>
      </table>
    </div>
    <p class="legend muted small">
      <${StatusIcon} status="complete" size=${14} withLabel /> <${StatusIcon} status="partial" size=${14} withLabel />
      <span class="lg-ex">12,5</span> nie liczy się do wyniku
      <span class="lg-fb"><${Icon} name="file-text" size=${14} /> feedback zatwierdzony</span>
      <span class="lg-fb draft"><${Icon} name="pencil" size=${14} /> szkic feedbacku</span>
    </p>
    ${open ? html`<${CardModal} t=${t} disc=${disc} cid=${open.cid} jid=${open.jid} onClose=${() => setOpen(null)} />` : null}
  </div>`;
}

// ---------- feedback dla zawodników ----------

// Sędziowie zatwierdzają feedback na swoich kartach; supervisor pobiera dla każdego zawodnika jeden PDF
// z opiniami wszystkich sędziów (każda na osobnej stronie). Szkice niezatwierdzone nie trafiają do pliku.
function FeedbackTab({ t }) {
  const discs = disciplinesOf(t);
  const [disc, setDisc] = useState(discs[0]);
  const [open, setOpen] = useState(null); // { cid, jid }
  const [busy, setBusy] = useState(null); // id zawodnika albo 'zip'
  const [progress, setProgress] = useState('');
  const card = t.cards[disc];
  const list = orderedContestants(t, disc);
  const inPdf = new Map(t.contestants.map((c) => [c.id, approvedFeedback(t, c.id).length]));
  const ready = [...inPdf.values()].filter((n) => n > 0).length;
  let approved = 0, drafts = 0, missing = 0;
  for (const d of discs) {
    for (const c of t.contestants) {
      for (const j of t.judges) {
        const e = getEntry(t, d, c.id, j.id);
        if (!entryStats(t.cards[d], e).started) continue;
        if (fbApproved(e)) approved++;
        else if (feedbackState(e) === 'draft') drafts++;
        else missing++;
      }
    }
  }
  // „PDF” / „ZIP” najpierw pytają o źródło: zatwierdzone opinie („z kreatora”) albo same komentarze sędziów
  const [exp, setExp] = useState(undefined); // undefined — zamknięte, null — wszyscy (ZIP), id — jeden zawodnik
  const one = (c) => setExp(c.id);
  const all = () => setExp(null);

  return html`<div class="page">
    <div class="page-head row">
      <div><h1>Feedback dla zawodników</h1>
        <p class="muted">Sędziowie przygotowują feedback na swoich kartach i go zatwierdzają. Zbiorczy PDF zawodnika (każdy sędzia na osobnej stronie) możesz przygotować z dwóch źródeł: „Feedback z kreatora” — zatwierdzone opinie sędziów (szkice nie trafiają do pliku), albo „Z komentarzy sędziów” — wyłącznie komentarze z kart oceny, niezależnie od tego, co sędziowie zatwierdzili.</p></div>
      <div class="actions">
        <button class="btn primary" onClick=${all} disabled=${!!busy}>
          <${Icon} name="download" />${busy === 'zip' ? `Przygotowuję ${progress}…` : 'Pobierz wszystkie — ZIP'}</button>
      </div>
    </div>
    <div class="kpis">
      <${Kpi} label="Zatwierdzone opinie" value=${approved} sub="trafią do plików PDF" />
      <${Kpi} label="Szkice" value=${drafts} sub=${drafts ? 'czekają na zatwierdzenie przez sędziów' : 'brak'} tone=${drafts ? 'warn' : ''} />
      <${Kpi} label="Karty bez feedbacku" value=${missing} sub="oceniona karta, brak opinii" />
      <${Kpi} label="Zawodnicy z plikiem" value=${`${ready} / ${t.contestants.length}`} sub="co najmniej jedna zatwierdzona opinia" />
    </div>
    ${discs.length > 1 ? html`<div class="toolbar"><${Segmented} label="Konkurencja" value=${disc} onChange=${setDisc} options=${discOptions(t)} />
      <span class="muted small">Plik PDF zawodnika obejmuje opinie ze wszystkich trzech dni finału — przy pobieraniu można zaznaczyć tylko wybrane ceremonie (Relax, HOT, Banya).</span></div>` : null}
    <div class="table-wrap">
      <table class=${'matrix fbm d-' + disc}>
        <thead><tr><th>Zawodnik</th>
          ${t.judges.map((j) => html`<th key=${j.id} class="mx-j"><span>${fullName(j)}</span></th>`)}
          <th class="num">Opinie w PDF</th><th class="w-act"><span class="sr">Plik</span></th></tr></thead>
        <tbody>
          ${list.map((c) => {
            const st = startOf(c, disc);
            const n = inPdf.get(c.id) || 0;
            return html`<tr key=${c.id}>
              <th scope="row"><div class="who"><${Avatar} c=${c} size=${30} /><span><b>${fullName(c)}</b><small>${st.date ? `${fmtDate(st.date)}, ${st.time || ''}` : ''}</small></span></div></th>
              ${t.judges.map((j) => {
                const e = getEntry(t, disc, c.id, j.id);
                if (!entryStats(card, e).started) return html`<td key=${j.id} class="mx-cell"><span class="mx-empty" aria-label="nie oceniał">·</span></td>`;
                const s = fbApproved(e) ? 'ok' : feedbackState(e) === 'draft' ? 'draft' : 'none';
                return html`<td key=${j.id} class="mx-cell">${s === 'none'
                  ? html`<span class="fbx none" title="Sędzia ocenił, ale nie przygotował feedbacku">—</span>`
                  : html`<button class=${'fbx ' + s} onClick=${() => setOpen({ cid: c.id, jid: j.id })}
                      aria-label=${`${fullName(j)} — ${fullName(c)}: ${s === 'ok' ? 'feedback zatwierdzony' : 'szkic feedbacku'}`}
                      title=${s === 'ok' ? 'Zatwierdzony — kliknij, aby przeczytać' : 'Szkic niezatwierdzony — kliknij, aby przeczytać'}>
                      <${Icon} name=${s === 'ok' ? 'check' : 'pencil'} size=${15} /></button>`}</td>`;
              })}
              <td class="num"><span class="fb-n">${n}</span></td>
              <td class="w-act"><button class="btn sm" onClick=${() => one(c)} disabled=${!!busy}>
                <${Icon} name="file-text" size=${15} />${busy === c.id ? 'Przygotowuję…' : 'PDF'}</button></td>
            </tr>`;
          })}
        </tbody>
      </table>
    </div>
    <p class="legend muted small">
      <span class="fbx ok"><${Icon} name="check" size=${14} />zatwierdzony</span> trafi do PDF
      <span class="fbx draft"><${Icon} name="pencil" size=${14} />szkic</span> nie trafi do PDF, dopóki sędzia go nie zatwierdzi
      <span class="fbx none">—</span> sędzia ocenił, ale nie przygotował feedbacku · <b>·</b> sędzia nie oceniał. Kliknij opinię, aby ją przeczytać.
    </p>
    ${open ? html`<${FeedbackModal} t=${t} disc=${disc} cid=${open.cid} jid=${open.jid} readOnly onClose=${() => setOpen(null)} />` : null}
    ${exp !== undefined ? html`<${FeedbackExportDialog} t=${t} cid=${exp} onClose=${() => setExp(undefined)} />` : null}
  </div>`;
}


// ---------- porównanie oczami sędziego ----------

function CompareTab({ t }) {
  const [jid, setJid] = useState(t.judges[0]?.id || '__sum');
  const discs = disciplinesOf(t);
  const [disc, setDisc] = useState(discs[0]);
  const j = t.judges.find((x) => x.id === jid);
  return html`<div class="page">
    <div class="page-head"><h1>Porównanie</h1>
      <p class="muted">Wybierz sędziego, aby zobaczyć porównanie dokładnie tak, jak widzi je on. Opcja „Suma liczonych kart” zestawia łączne noty.</p></div>
    <div class="toolbar">
      <label class="inline-field"><${Icon} name="eye" size=${16} />Oczami:
        <select value=${jid} onChange=${(e) => setJid(e.currentTarget.value)}>
          ${t.judges.map((x) => html`<option value=${x.id} key=${x.id}>${fullName(x)}</option>`)}
          <option value="__sum">Suma liczonych kart (wszyscy sędziowie)</option>
        </select></label>
      ${j ? html`<span class="badge">Widok sędziego: ${fullName(j)}</span>` : null}
    </div>
    <${CompareView} key=${jid} t=${t} jid=${jid} disc=${disc} isFinal=${t.type === 'final'} onDisc=${setDisc} />
  </div>`;
}

// ---------- historia zmian ----------

function HistoryTab({ t }) {
  const [fj, setFj] = useState('');
  const [fc, setFc] = useState('');
  const [fd, setFd] = useState('');
  const [kind, setKind] = useState('all');
  const [limit, setLimit] = useState(150);
  const hist = t.history || [];
  const name = (list, id) => { const x = list.find((y) => y.id === id); return x ? fullName(x) : '—'; };
  const filtered = hist.filter((h) => (!fj || h.j === fj) && (!fc || h.c === fc) && (!fd || h.d === fd) &&
    (kind === 'all' || (kind === 'corr' ? h.f != null : h.f == null))).slice().reverse();
  const summary = t.judges.map((j) => {
    const mine = hist.filter((h) => h.j === j.id);
    return { j, entries: mine.filter((h) => h.f == null).length, corr: mine.filter((h) => h.f != null).length, last: mine.length ? mine[mine.length - 1].ts : null };
  });
  const maxCorr = Math.max(1, ...summary.map((s) => s.corr));
  const exportCSV = () => {
    const rows = [['Czas', 'Sędzia', 'Zawodnik', 'Konkurencja', 'Kategoria', 'Pozycja', 'Było', 'Jest', 'Rodzaj']];
    hist.forEach((h) => {
      const fi = findItem(t.cards[h.d], h.i);
      rows.push([fmtStamp(h.ts), name(t.judges, h.j), name(t.contestants, h.c), DISCIPLINES[h.d].label, fi?.cat.name || '', fi?.item.label || '', h.f == null ? '' : fmt(h.f), h.t == null ? '' : fmt(h.t), h.f == null ? 'wpis' : 'korekta']);
    });
    download(`historia-${t.id}.csv`, toCSV(rows));
  };
  return html`<div class="page">
    <div class="page-head row"><div><h1>Historia zmian</h1>
      <p class="muted">Każdy wpis i każda poprawka sędziego z dokładnym czasem — materiał do analizy po turnieju.</p></div>
      <div class="actions"><button class="btn" onClick=${exportCSV}><${Icon} name="download" />Eksport CSV</button></div></div>

    <div class="judge-sum">
      ${summary.map((s) => html`<button key=${s.j.id} class=${'js-card ' + (fj === s.j.id ? 'on' : '')} onClick=${() => setFj(fj === s.j.id ? '' : s.j.id)} aria-pressed=${fj === s.j.id}>
        <b>${fullName(s.j)}</b>
        <span><em>${s.entries}</em> wpisów · <em class=${s.corr ? 'warn-text' : ''}>${s.corr}</em> korekt</span>
        <span class="bar warn"><i style=${{ width: (s.corr / maxCorr) * 100 + '%' }}></i></span>
        <small class="muted">${s.last ? 'ostatnio ' + fmtStamp(s.last, false) : 'brak aktywności'}</small>
      </button>`)}
    </div>

    <div class="toolbar filters">
      <label class="inline-field">Sędzia<select value=${fj} onChange=${(e) => setFj(e.currentTarget.value)}>
        <option value="">wszyscy</option>${t.judges.map((j) => html`<option value=${j.id}>${fullName(j)}</option>`)}</select></label>
      <label class="inline-field">Zawodnik<select value=${fc} onChange=${(e) => setFc(e.currentTarget.value)}>
        <option value="">wszyscy</option>${t.contestants.map((c) => html`<option value=${c.id}>${fullName(c)}</option>`)}</select></label>
      ${t.type === 'final' ? html`<label class="inline-field">Konkurencja<select value=${fd} onChange=${(e) => setFd(e.currentTarget.value)}>
        <option value="">wszystkie</option>${FINAL_ORDER.map((d) => html`<option value=${d}>${DISCIPLINES[d].label}</option>`)}</select></label>` : null}
      <${Segmented} label="Rodzaj" value=${kind} onChange=${setKind} options=${[{ value: 'all', label: 'Wszystko' }, { value: 'corr', label: 'Tylko korekty' }, { value: 'first', label: 'Pierwsze wpisy' }]} />
      <span class="muted small">${filtered.length} pozycji</span>
    </div>

    ${!filtered.length ? html`<${Empty} icon="history" title="Brak wpisów dla wybranych filtrów" />` : html`
    <div class="table-wrap"><table class="history">
      <thead><tr><th>Czas</th><th>Sędzia</th><th>Zawodnik</th>${t.type === 'final' ? html`<th>Konk.</th>` : null}<th>Pozycja karty</th><th class="num">Zmiana</th><th>Rodzaj</th></tr></thead>
      <tbody>
        ${filtered.slice(0, limit).map((h, i) => {
          const fi = findItem(t.cards[h.d], h.i);
          const neg = fi?.item.kind === 'minus';
          const show = (x) => (x == null ? '∅' : neg && x ? '−' + fmt(x) : fmt(x));
          return html`<tr key=${i} class=${h.f != null ? 'corr' : ''}>
            <td class="mono">${fmtStamp(h.ts)}</td>
            <td>${name(t.judges, h.j)}</td>
            <td>${name(t.contestants, h.c)}</td>
            ${t.type === 'final' ? html`<td><${DiscBadge} disc=${h.d} small /></td>` : null}
            <td><span class="muted small">${fi?.cat.name || ''} › </span>${fi?.item.label || 'usunięta pozycja'}</td>
            <td class="num chg">${h.f != null ? html`<s>${show(h.f)}</s> → ` : null}<b>${show(h.t)}</b></td>
            <td>${h.f != null ? html`<span class="badge warn">Korekta</span>` : html`<span class="muted small">wpis</span>`}</td>
          </tr>`;
        })}
      </tbody>
    </table></div>
    ${filtered.length > limit ? html`<button class="btn ghost add-row" onClick=${() => setLimit(limit + 300)}>Pokaż kolejne (${filtered.length - limit})</button>` : null}`}
  </div>`;
}

// ---------- głosy publiczności ----------

const VOTE_ITEM = { kind: 'plus', max: 10 };

function VoteCell({ value, onSet, label, mode, dropped }) {
  const [txt, setTxt] = useState(value == null ? '' : fmt(value));
  const [err, setErr] = useState(null);
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setTxt(value == null ? '' : fmt(value)); }, [value]);
  return html`<input type="text" inputmode="decimal" class=${`vote ${err ? 'invalid' : ''} ${dropped ? 'dropped' : ''}`} value=${txt}
    aria-label=${label + (dropped ? ' (odrzucony)' : '')} title=${err || (dropped ? 'Głos odrzucony jako skrajny' : '')} aria-invalid=${err ? 'true' : 'false'}
    onFocus=${(e) => { focused.current = true; e.currentTarget.select(); }}
    onBlur=${() => { focused.current = false; const r = parseScore(txt, VOTE_ITEM, mode); if (!r.ok) setErr(r.error); else setTxt(r.value == null ? '' : fmt(r.value)); }}
    onKeyDown=${(e) => { if (e.key === 'Enter') { e.preventDefault(); const all = [...document.querySelectorAll('input.vote')]; all[all.indexOf(e.currentTarget) + 1]?.focus(); } }}
    onInput=${(e) => {
      const v = e.currentTarget.value;
      setTxt(v);
      const r = parseScore(v, VOTE_ITEM, mode);
      if (r.ok) { setErr(null); if (r.value !== value) onSet(r.value); }
      else if (r.immediate || err) setErr(r.error.replace('Wpisz liczbę bez minusa — punkty karne system odejmie sam.', 'Ocena nie może być ujemna.'));
    }} />`;
}

function audienceCSV(t, disc) {
  const { byRank, size } = audienceRanking(t, disc);
  const head = ['Miejsce', 'Zawodnik', 'Nr startowy', 'Dzień startu', 'Godzina', ...Array.from({ length: size }, (_, i) => `Głos ${i + 1}`),
    'Odrzucona najniższa', 'Odrzucona najwyższa', 'Liczba głosów', 'Suma pozostałych', 'Średnia pozostałych', 'Wynik (średnia × 10)'];
  const rows = byRank.map((r) => {
    const st = startOf(r.c, disc);
    return [
      r.rank ? `${r.rank}${r.tie ? ' ex aequo' : ''}` : '', r.name, r.order, st.date || '', st.time || '',
      ...Array.from({ length: size }, (_, i) => (r.votes[i] == null ? '' : fmt(r.votes[i]))),
      r.s.low != null ? fmt(r.s.low) : '', r.s.high != null ? fmt(r.s.high) : '', r.s.count,
      r.s.sum != null ? fmt(r.s.sum) : '', r.s.avg != null ? fmtAvg(r.s.avg) : '', r.s.score != null ? fmt(r.s.score) : '',
    ];
  });
  download(`nagroda-publicznosci-${t.id}-${disc}.csv`, toCSV([head, ...rows]));
}

function AudienceTab({ t }) {
  const discs = disciplinesOf(t);
  const [disc, setDisc] = useState(discs[0]);
  const [view, setView] = useState('order');
  const [busy, setBusy] = useState(false);
  const n = t.audienceSize || 12;
  const { byOrder, byRank, voted } = audienceRanking(t, disc);
  const rows = view === 'rank' ? byRank : byOrder;
  const podium = byRank.filter((r) => r.rank && r.rank <= 3);
  const setVote = (cid, i, v) => updateT(t.id, (x) => {
    x.audience ||= {};
    x.audience[disc] ||= {};
    const arr = (x.audience[disc][cid] ||= Array(n).fill(null));
    arr[i] = v;
  });
  const pdf = async () => {
    setBusy(true);
    try { await audiencePDF(t, disc); } catch (e) { console.error(e); toast('Nie udało się przygotować pliku PDF — sprawdź połączenie z internetem', 'err'); } finally { setBusy(false); }
  };

  return html`<div class="page">
    <div class="page-head row">
      <div><h1>Głosy publiczności</h1>
        <p class="muted">Głosuje ${n} wylosowanych osób, skala 0–10. Odrzucamy jedną najwyższą i jedną najniższą ocenę, a średnią pozostałych mnożymy przez 10 — przy niepełnym komplecie głosów braki nie obniżają wyniku. Punkty publiczności nie liczą się do wyniku turnieju — wyłaniają laureata Nagrody Publiczności.</p></div>
      <div class="actions">
        <button class="btn" onClick=${() => audienceCSV(t, disc)}><${Icon} name="download" />Ranking CSV</button>
        <button class="btn" onClick=${pdf} disabled=${busy}><${Icon} name="file-text" />${busy ? 'Przygotowuję…' : 'Ranking PDF'}</button>
      </div>
    </div>
    <div class="toolbar">
      ${discs.length > 1 ? html`<${Segmented} label="Konkurencja" value=${disc} onChange=${setDisc} options=${discOptions(t)} />` : null}
      <${Segmented} label="Kolejność wierszy" value=${view} onChange=${setView}
        options=${[{ value: 'order', label: 'Kolejność występów', icon: 'clock' }, { value: 'rank', label: 'Ranking głosów', icon: 'ranking' }]} />
      <span class="muted small">Ocenieni: <b>${voted}</b> z ${byOrder.length}</span>
    </div>

    <section class="panel aud-podium" aria-label="Nagroda Publiczności — czołówka">
      <h3><${Icon} name="trophy" size=${16} />Nagroda Publiczności</h3>
      ${!podium.length ? html`<p class="muted small">Brak głosów — czołówka pojawi się po wpisaniu głosów pierwszego zawodnika.</p>` : html`
      <ol class="podium">
        ${podium.map((r) => html`<li key=${r.c.id} class=${'pod p' + r.rank}>
          <span class="pod-rank">${r.rank}</span>
          <${Avatar} c=${r.c} size=${r.rank === 1 ? 52 : 42} />
          <span class="pod-name">${r.name}${r.tie ? html`<small>ex aequo</small>` : null}</span>
          <span class="pod-score"><b>${fmt(r.s.score)}</b><small>średnia ${fmtAvg(r.s.avg)}</small></span>
        </li>`)}
      </ol>`}
    </section>

    ${view === 'rank' ? html`<p class="hint-line"><${Icon} name="info" size=${14} />W widoku rankingu głosy są tylko do odczytu, żeby wiersze nie zmieniały miejsca w trakcie wpisywania. Głosy wpisuj w widoku „Kolejność występów”.</p>` : null}
    <div class="table-wrap"><table class="audience">
      <thead><tr>
        <th class="num w-pos">${view === 'rank' ? 'Miejsce' : 'Nr'}</th>
        <th>Zawodnik</th>
        ${Array.from({ length: n }, (_, i) => html`<th class="num" key=${i}>${i + 1}</th>`)}
        <th class="num">Odrzucone</th><th class="num" title="Średnia pozostałych głosów">Średnia</th><th class="num total-col" title="Średnia pozostałych głosów × 10">Wynik</th>
        ${view === 'order' ? html`<th class="num w-pos">Miejsce</th>` : null}
      </tr></thead>
      <tbody>
        ${rows.map((r) => {
          const st = startOf(r.c, disc);
          const rankCell = r.rank ? html`<span class=${'aud-rank-n ' + (r.rank <= 3 ? 'top p' + r.rank : '')}>${r.rank}</span>${r.tie ? html`<small>ex aequo</small>` : null}` : html`<span class="muted">—</span>`;
          return html`<tr key=${r.c.id} class=${r.rank === 1 ? 'leader' : ''}>
            <td class="num w-pos">${view === 'rank' ? rankCell : html`<span class="muted">${r.order}</span>`}</td>
            <th scope="row"><div class="who"><${Avatar} c=${r.c} size=${28} /><span><b>${r.name}</b><small>${st.date ? `${fmtDate(st.date)}, ${st.time || ''}` : ''}</small></span></div></th>
            ${Array.from({ length: n }, (_, i) => html`<td key=${i}>${view === 'rank'
              ? html`<span class=${'vote-ro ' + (r.dropped.includes(i) ? 'dropped' : '')}>${r.votes[i] == null ? '' : fmt(r.votes[i])}</span>`
              : html`<${VoteCell} value=${r.votes[i] ?? null} mode=${t.decimalMode} dropped=${r.dropped.includes(i)}
                  label=${`${r.name}, głos ${i + 1}`} onSet=${(x) => setVote(r.c.id, i, x)} />`}</td>`)}
            <td class="num muted small">${r.s.sum != null ? `${fmt(r.s.low)} / ${fmt(r.s.high)}` : ''}</td>
            <td class="num">${r.s.avg != null ? fmtAvg(r.s.avg) : '—'}</td>
            <td class="num total-col"><b>${r.s.score != null ? fmt(r.s.score) : '—'}</b>${r.s.count && r.s.count < n ? html`<small class="warn-text" title="Niepełny komplet głosów — wynik ze średniej pozostałych × 10">${r.s.count}/${n}</small>` : null}</td>
            ${view === 'order' ? html`<td class="num w-pos">${rankCell}</td>` : null}
          </tr>`;
        })}
      </tbody>
    </table></div>
    <p class="legend muted small"><span class="vote-ro dropped">7</span> głos odrzucony jako skrajny (jedna najniższa i jedna najwyższa ocena zawodnika). Wynik = średnia pozostałych głosów × 10.</p>
  </div>`;
}

// ---------- ustawienia ----------

function SettingsTab({ t, go }) {
  const update = (fn) => updateT(t.id, fn);
  const field = (k) => (e) => update((x) => (x[k] = e.currentTarget.value));
  const del = () => {
    if (!confirm(`Usunąć turniej „${t.name}” razem ze wszystkimi ocenami? Tej operacji nie można cofnąć (chyba że z kopii zapasowej).`)) return;
    deleteTournament(t.id);
    go('#/s');
    toast('Turniej usunięty');
  };
  return html`<div class="page narrow">
    <div class="page-head"><h1>Ustawienia turnieju</h1></div>

    <section class="panel form">
      <h3>Dane podstawowe</h3>
      <div class="form-grid">
        <label class="span2">Nazwa turnieju<input type="text" value=${t.name} onInput=${field('name')} /></label>
        <label>Rodzaj<input type="text" value=${TYPES[t.type].long} disabled /></label>
        <label>Miejsce<input type="text" value=${t.place || ''} onInput=${field('place')} /></label>
        <label>Od<input type="date" value=${t.dateFrom || ''} onInput=${field('dateFrom')} /></label>
        <label>Do<input type="date" value=${t.dateTo || ''} onInput=${field('dateTo')} /></label>
      </div>
    </section>

    <section class="panel form">
      <h3>Status turnieju</h3>
      <div class="radio-cards">
        ${Object.entries(STATUS).map(([k, s]) => html`<label class=${'radio-card ' + (t.status === k ? 'on' : '')} key=${k}>
          <input type="radio" name="status" checked=${t.status === k} onChange=${() => update((x) => (x.status = k))} />
          <b><${StatusBadge} status=${k} /></b><span class="muted small">${s.hint}</span></label>`)}
      </div>
    </section>

    <section class="panel form">
      <h3>Zasady oceniania</h3>
      <div class="form-grid">
        <label>Sędziów oceniających jedną ceremonię<input type="number" min="1" max="15" value=${t.panelSize}
          onInput=${(e) => { const n = parseInt(e.currentTarget.value, 10); if (n > 0) update((x) => (x.panelSize = n)); }} />
          <small class="muted">Jeśli kart jest więcej, wyniki pokażą ostrzeżenie do rozstrzygnięcia.</small></label>
        <label>Liczba głosujących z publiczności<input type="number" min="3" max="30" value=${t.audienceSize || 12}
          onInput=${(e) => { const n = parseInt(e.currentTarget.value, 10); if (n >= 3) update((x) => (x.audienceSize = n)); }} /></label>
      </div>
      <fieldset class="radio-cards">
        <legend>Separator dziesiętny w kartach sędziów</legend>
        <label class=${'radio-card ' + (t.decimalMode !== 'comma' ? 'on' : '')}><input type="radio" name="dec" checked=${t.decimalMode !== 'comma'} onChange=${() => update((x) => (x.decimalMode = 'both'))} />
          <b>Przecinek i kropka (zalecane)</b><span class="muted small">„1,3” i „1.3” to zawsze 1,3 pkt — sędzia nie musi niczego poprawiać.</span></label>
        <label class=${'radio-card ' + (t.decimalMode === 'comma' ? 'on' : '')}><input type="radio" name="dec" checked=${t.decimalMode === 'comma'} onChange=${() => update((x) => (x.decimalMode = 'comma'))} />
          <b>Tylko przecinek</b><span class="muted small">Wpis z kropką zostanie odrzucony z prośbą o poprawkę.</span></label>
      </fieldset>
    </section>

    <section class="panel form">
      <h3>Eksport i kopie</h3>
      <div class="row-actions left">
        <button class="btn" onClick=${() => resultsCSV(t, t.type === 'final' ? 'all' : t.type)}><${Icon} name="download" />Wyniki (CSV)</button>
        <button class="btn" onClick=${() => backupWorkbook([t], `${t.name}_${stamp()}.xlsx`).catch(() => toast('Nie udało się przygotować pliku Excel', 'err'))}><${Icon} name="download" />Turniej w Excelu</button>
        <button class="btn" onClick=${() => go('#/s/system')}><${Icon} name="history" />Kopie zapasowe i przywracanie</button>
      </div>
    </section>

    <section class="panel form danger-zone">
      <h3>Usunięcie turnieju</h3>
      <p class="muted small">Usuwa turniej, zawodników, kody sędziów, wszystkie karty i historię.</p>
      <div class="row-actions left"><button class="btn danger" onClick=${del}><${Icon} name="trash" />Usuń turniej</button></div>
    </section>
  </div>`;
}

// ---------- kod dostępu i kopie zapasowe ----------

const KIND_LABEL = { auto: 'automatyczna', manual: 'ręczna', 'before-restore': 'sprzed przywrócenia' };
const sizeLabel = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} kB`);
function nextHalfHour() {
  const d = new Date();
  if (d.getMinutes() >= 30) d.setHours(d.getHours() + 1);
  return `${String(d.getHours()).padStart(2, '0')}:30`;
}

function HandoverForm({ remote }) {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [rep, setRep] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!open) {
    return html`<div class="row-actions left"><button class="btn" onClick=${() => setOpen(true)}><${Icon} name="key" size=${16} />Przekaż dostęp…</button></div>`;
  }
  const submit = async (e) => {
    e.preventDefault();
    if (next.length < 8) return setErr('Kod do przekazania musi mieć co najmniej 8 znaków.');
    if (next !== rep) return setErr('Powtórzony kod nie jest taki sam.');
    if (next === cur) return setErr('Kod do przekazania musi być inny niż Twój obecny kod.');
    if (!confirm('Przekazać dostęp? Zostaniesz wylogowany, a Twój obecny kod przestanie działać. Do panelu wejdzie tylko osoba, która dostanie kod do przekazania.')) return;
    setBusy(true);
    try {
      await remote.handoverCode(cur, next);
      window.dispatchEvent(new CustomEvent('tts-handover-done'));
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };
  const field = (setter) => (e) => { setter(e.currentTarget.value); setErr(null); };
  return html`<form class="code-form" onSubmit=${submit}>
    <label>Twój obecny kod<input type="password" autocomplete="current-password" value=${cur} onInput=${field(setCur)} /></label>
    <label>Kod dla następcy (min. 8 znaków)<input type="password" autocomplete="new-password" value=${next} onInput=${field(setNext)} /></label>
    <label>Powtórz kod dla następcy<input type="password" autocomplete="new-password" value=${rep} onInput=${field(setRep)} /></label>
    ${err ? html`<p class="err" role="alert"><${Icon} name="alert" size=${14} />${err}</p>` : null}
    <div class="row-actions left">
      <button class="btn primary" type="submit" disabled=${busy}><${Icon} name="key" size=${16} />${busy ? 'Przekazuję…' : 'Przekaż dostęp i wyloguj'}</button>
      <button class="btn ghost" type="button" onClick=${() => setOpen(false)} disabled=${busy}>Anuluj</button>
    </div>
  </form>`;
}

// Przywrócenie kopii zastępuje wszystkie turnieje — wymaga wpisania kodu supervisora,
// żeby nikt nie zrobił tego przypadkowym kliknięciem.
function RestoreDialog({ item, remote, onRestore, onClose }) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return setErr(LIVE ? 'Wpisz kod supervisora.' : 'Wpisz PIN supervisora.');
    setBusy(true);
    try {
      if (LIVE) await remote.verifySupervisorCode(code);
      else if (code.trim() !== store.get().supervisorPin) throw new Error('Nieprawidłowy PIN.');
      await onRestore(item);
      onClose();
    } catch (x) {
      setErr(x.message || 'Przywracanie nie powiodło się');
      setBusy(false);
    }
  };
  return html`<${Modal} title="Przywróć dane z kopii" onClose=${() => !busy && onClose()}>
    <form class="code-form restore-form" onSubmit=${submit}>
      <p>Przywracasz stan systemu z <b>${item.label}</b>${item.sub ? html` <span class="muted">(${item.sub})</span>` : null}.</p>
      <ol class="steps-list small">
        <li>Wszystkie obecne turnieje, karty, historia i głosy publiczności zostaną zastąpione zawartością tej kopii.</li>
        <li>${LIVE ? 'Najpierw system sam zapisze kopię bieżącego stanu („sprzed przywrócenia”) — przywrócenie można więc cofnąć.' : 'W wersji demonstracyjnej bieżący stan nie jest zapisywany — w razie potrzeby pobierz wcześniej kopię JSON.'}</li>
        ${LIVE ? html`<li>Sędziowie zostaną wylogowani i zalogują się ponownie tymi samymi kodami. Oceny, które czekały u nich na wysłanie, dotrą po zalogowaniu.</li>` : null}
      </ol>
      <label>${LIVE ? 'Kod supervisora (ten sam co przy logowaniu)' : 'PIN supervisora'}
        <input type="password" autocomplete="current-password" data-autofocus value=${code} onInput=${(e) => { setCode(e.currentTarget.value); setErr(null); }} /></label>
      ${err ? html`<p class="err" role="alert"><${Icon} name="alert" size=${14} />${err}</p>` : null}
      <div class="row-actions">
        <button class="btn ghost" type="button" onClick=${onClose} disabled=${busy}>Anuluj</button>
        <button class="btn danger" type="submit" disabled=${busy || !code}><${Icon} name="history" size=${16} />${busy ? 'Przywracam…' : 'Przywróć ten stan'}</button>
      </div>
    </form>
  </${Modal}>`;
}

function snapshotStats(t) {
  if (!t) return null;
  let cards = 0, votes = 0;
  for (const byC of Object.values(t.scores || {})) {
    for (const byJ of Object.values(byC || {})) for (const e of Object.values(byJ || {})) if (e && e.v && Object.keys(e.v).length) cards++;
  }
  for (const byC of Object.values(t.audience || {})) for (const arr of Object.values(byC || {})) votes += (arr || []).filter((v) => v != null).length;
  return { cards, votes, history: (t.history || []).length, contestants: t.contestants.length };
}

// Podgląd kopii: wyniki z wybranej godziny obok obecnych. Strzałkami przechodzi się do kopii wcześniejszej
// i późniejszej — tak znajdziesz moment, w którym coś się popsuło, zanim cokolwiek przywrócisz.
export function BackupPreview({ items, start = 0, onRestore, onClose }) {
  const [idx, setIdx] = useState(start);
  const [state, setState] = useState({});
  const [tid, setTid] = useState(null);
  const [disc, setDisc] = useState(null);
  const [busy, setBusy] = useState(false);
  const cache = useRef(new Map());
  const item = items[idx];

  useEffect(() => {
    let alive = true;
    if (cache.current.has(item.key)) { setState({ key: item.key, data: cache.current.get(item.key) }); return undefined; }
    setState({ key: item.key, loading: true });
    Promise.resolve()
      .then(() => item.fetch())
      .then((d) => {
        const list = fromSnapshot(d);
        cache.current.set(item.key, list);
        if (alive) setState({ key: item.key, data: list });
      })
      .catch((e) => alive && setState({ key: item.key, error: e.message || 'Nie udało się wczytać kopii' }));
    return () => { alive = false; };
  }, [item.key]);

  const list = state.key === item.key && state.data ? state.data : null;
  const t = list ? list.find((x) => x.id === tid) || list[0] || null : null;
  const now = t ? store.get().tournaments.find((x) => x.id === t.id) || null : null;
  const discs = t ? (t.type === 'final' ? ['all', ...FINAL_ORDER] : [t.type]) : [];
  const d = discs.includes(disc) ? disc : discs[0];
  const results = (x) => {
    if (!x) return [];
    if (d === 'all') return finalResults(x);
    return x.cards && x.cards[d] ? disciplineResults(x, d) : [];
  };
  const rows = t ? results(t) : [];
  const nowRows = new Map(results(now).map((r) => [r.c.id, r]));
  const changed = rows.filter((r) => {
    const n = nowRows.get(r.c.id);
    return !n || n.total !== r.total || n.scored !== r.scored || !!n.dq !== !!r.dq;
  }).length;
  const s = snapshotStats(t), sn = snapshotStats(now);
  const cmp = (a, b) => (b == null ? '' : a === b ? ' (teraz tyle samo)' : ` (teraz ${b})`);
  const xlsx = async () => {
    setBusy(true);
    try { await backupWorkbook(list, `turniej-trzech-saun_kopia_${item.stamp || stamp()}.xlsx`); } catch (e) { toast(e.message || 'Nie udało się przygotować pliku', 'err'); } finally { setBusy(false); }
  };

  return html`<${Modal} title="Podgląd kopii zapasowej" wide onClose=${onClose}
    footer=${html`
      <button class="btn" onClick=${xlsx} disabled=${!list || busy}><${Icon} name="download" />Pobierz tę kopię — Excel</button>
      <button class="btn danger" onClick=${() => onRestore(item)} disabled=${!list}><${Icon} name="history" size=${16} />Przywróć ten stan…</button>`}>
    <div class="bk-nav">
      <button class="btn sm" onClick=${() => setIdx(idx + 1)} disabled=${idx >= items.length - 1}><${Icon} name="chevron-left" size=${16} />Wcześniejsza</button>
      <div class="bk-when"><b>${item.label}</b>${item.sub ? html`<small>${item.sub}</small>` : null}
        ${items.length > 1 ? html`<small>kopia ${items.length - idx} z ${items.length} (od najstarszej)</small>` : null}</div>
      <button class="btn sm" onClick=${() => setIdx(idx - 1)} disabled=${idx <= 0}>Późniejsza<${Icon} name="chevron-right" size=${16} /></button>
    </div>
    ${state.error ? html`<div class="alert err"><${Icon} name="alert" />${state.error}</div>`
      : !list ? html`<p class="muted">Wczytywanie kopii…</p>`
      : !t ? html`<p class="empty-line">Ta kopia nie zawiera żadnego turnieju.</p>`
      : html`
      <div class="toolbar">
        ${list.length > 1 ? html`<label class="inline-select">Turniej
          <select value=${t.id} onChange=${(e) => setTid(e.currentTarget.value)}>
            ${list.map((x) => html`<option key=${x.id} value=${x.id}>${x.name}</option>`)}
          </select></label>` : html`<b>${t.name}</b>`}
        ${discs.length > 1 ? html`<${Segmented} label="Konkurencja" value=${d} onChange=${setDisc}
          options=${discs.map((x) => ({ value: x, label: x === 'all' ? 'Łącznie' : DISCIPLINES[x].label }))} />` : null}
      </div>
      <p class="bk-stats small">
        <span>Status: <b>${STATUS[t.status]?.label || t.status}</b>${now && now.status !== t.status ? ` (teraz ${STATUS[now.status]?.label || now.status})` : ''}</span>
        <span>Karty z ocenami: <b>${s.cards}</b>${cmp(s.cards, sn && sn.cards)}</span>
        <span>Zmiany w historii: <b>${s.history}</b>${cmp(s.history, sn && sn.history)}</span>
        <span>Głosy publiczności: <b>${s.votes}</b>${cmp(s.votes, sn && sn.votes)}</span>
      </p>
      ${!now ? html`<div class="alert warn"><${Icon} name="alert" />Tego turnieju nie ma w obecnym stanie systemu — przywrócenie kopii go odtworzy.</div>`
        : html`<p class=${'bk-verdict ' + (changed ? 'diff' : 'same')}><${Icon} name=${changed ? 'alert' : 'check'} size=${16} />
          ${changed ? `Wyniki różnią się od obecnych u ${changed} ${plural(changed, 'zawodnika', 'zawodników', 'zawodników')} — zaznaczone poniżej.` : 'Wyniki w tej kopii są takie same jak obecnie.'}</p>`}
      <div class="table-wrap"><table class="results compact bk-table">
        <thead><tr><th class="w-rank">Miejsce</th><th>Zawodnik</th><th class="num">Wynik w kopii</th>
          ${now ? html`<th class="num">Teraz</th><th class="num">Zmiana od kopii</th>` : null}
          <th class="num">Karty w kopii</th></tr></thead>
        <tbody>${rows.map((r) => {
          const n = nowRows.get(r.c.id);
          const diff = n && n.scored && r.scored ? n.total - r.total : null;
          const isChanged = now && (!n || n.total !== r.total || n.scored !== r.scored || !!n.dq !== !!r.dq);
          return html`<tr key=${r.c.id} class=${isChanged ? 'changed' : ''}>
            <td class="w-rank">${r.dq ? 'DSQ' : r.rank ? `${r.rank}${r.tie ? ' ex aequo' : ''}` : '—'}</td>
            <td><b>${r.name}</b></td>
            <td class="num">${r.scored ? fmt(r.total, true) : '—'}</td>
            ${now ? html`<td class="num">${!n ? html`<span class="muted">brak</span>` : n.scored ? fmt(n.total, true) : '—'}</td>
              <td class="num">${diff ? html`<b class=${diff < 0 ? 'neg-text' : ''}>${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff), true)}</b>`
                : !isChanged ? ''
                : html`<span class="warn-text">${!n ? 'brak zawodnika teraz' : !!n.dq !== !!r.dq ? 'inna dyskwalifikacja' : r.scored ? 'brak ocen teraz' : 'brak ocen w kopii'}</span>`}</td>` : null}
            <td class="num muted">${d === 'all' ? `${r.complete}/${t.panelSize * 3}` : `${r.complete}/${t.panelSize}`}</td>
          </tr>`;
        })}</tbody>
      </table></div>`}
  </${Modal}>`;
}

export function SystemPage({ go, remote, ChangeCodeForm }) {
  const [backups, setBackups] = useState(null);
  const [auto, setAuto] = useState(autoBackupEnabled());
  const [codeOpen, setCodeOpen] = useState(false);
  const [busy, setBusy] = useState(null);
  const [preview, setPreview] = useState(null); // { items, start }
  const [toRestore, setToRestore] = useState(null);
  const who = LIVE && remote ? remote.getSessionInfo() : null;
  const live = store.get().tournaments.some((t) => t.status === 'live');

  const loadBackups = async () => {
    if (!LIVE || !remote) return;
    try {
      setBackups(await remote.listBackups());
    } catch (e) {
      toast(e.message, 'err');
      setBackups([]);
    }
  };
  useEffect(() => { loadBackups(); }, []);

  const run = async (key, fn) => {
    setBusy(key);
    try { await fn(); } catch (e) { console.error(e); toast(e.message || 'Operacja nie powiodła się', 'err'); } finally { setBusy(null); }
  };
  const nowXLSX = () => run('xlsx', () => backupWorkbook(store.get().tournaments));
  const nowJSON = () => downloadJSON(toSnapshot(store.get().tournaments));
  const make = () => run('make', async () => {
    const id = await remote.makeBackup();
    toast(id ? 'Kopia zapisana w bazie danych' : 'Brak turniejów do zapisania');
    await loadBackups();
  });
  const fetchBackup = (b, kind) => run(`${kind}${b.id}`, async () => {
    const d = await remote.getBackup(b.id);
    const name = `turniej-trzech-saun_kopia_${stamp(new Date(b.created_at))}`;
    if (kind === 'json') downloadJSON(d, `${name}.json`);
    else await backupWorkbook(fromSnapshot(d), `${name}.xlsx`);
  });
  // kopie z bazy jako pozycje podglądu (od najnowszej); stan wczytuje się dopiero przy oglądaniu
  const backupItems = (backups || []).map((b) => ({
    key: `b${b.id}`,
    id: b.id,
    stamp: stamp(new Date(b.created_at)),
    label: new Date(b.created_at).toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' }),
    sub: `kopia ${KIND_LABEL[b.kind] || b.kind} · karty: ${b.entries}`,
    fetch: () => remote.getBackup(b.id),
  }));
  const doRestore = async (item) => {
    if (item.id != null) {
      await remote.restoreBackup(item.id);
    } else {
      const list = fromSnapshot(item.data);
      if (LIVE) await remote.restoreSnapshot(item.data.format === 'tts-backup-1' ? item.data : toSnapshot(list));
      else store.replace({ ...store.get(), tournaments: list });
    }
    toast(`Przywrócono stan z kopii: ${item.label}`);
    setPreview(null);
    if (LIVE) await loadBackups();
  };
  const previewFile = (file) => {
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      let data;
      try { data = JSON.parse(fr.result); fromSnapshot(data); } catch (_) { toast('Ten plik nie jest kopią zapasową systemu sędziowskiego (JSON).', 'err'); return; }
      const created = data.createdAt ? new Date(data.createdAt) : null;
      setPreview({
        start: 0,
        items: [{
          key: `file:${file.name}:${file.size}:${file.lastModified}`,
          data,
          stamp: created ? stamp(created) : undefined,
          label: created ? created.toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' }) : file.name,
          sub: `plik ${file.name}`,
          fetch: () => data,
        }],
      });
    };
    fr.readAsText(file);
  };
  const toggleAuto = (on) => { setAutoBackup(on); setAuto(on); };
  const last = lastAutoBackup();

  return html`<div class="page narrow">
    <div class="page-head row"><div><h1>Kopie zapasowe i kod dostępu</h1>
      <p class="muted">Przywracanie danych z wybranej godziny, kopie na tym komputerze oraz kod dostępu supervisora.</p></div>
      <button class="btn ghost" onClick=${() => go('#/s')}><${Icon} name="chevron-left" />Turnieje</button></div>

    ${LIVE ? html`<section class="panel form">
      <h3><${Icon} name="history" size=${17} />Przywracanie danych z kopii w bazie</h3>
      <p class="muted small">Baza zapisuje kopię całego systemu co godzinę o :30, jeśli od poprzedniej coś się zmieniło (automatyczne — przez tydzień, ręczne — na stałe).
        Gdy coś się popsuło: otwórz <b>Podgląd</b> i przechodź strzałkami między godzinami — podgląd pokazuje wyniki z kopii obok obecnych i zaznacza różnice.
        Przywrócenie wybranego stanu wymaga wpisania kodu supervisora.</p>
      <div class="row-actions left">
        <button class="btn primary" onClick=${make} disabled=${busy === 'make'}><${Icon} name="check" />${busy === 'make' ? 'Zapisuję…' : 'Zrób kopię teraz'}</button>
        <button class="btn ghost" onClick=${loadBackups}><${Icon} name="refresh" size=${16} />Odśwież listę</button>
      </div>
      ${backups == null ? html`<p class="muted small">Wczytywanie listy…</p>` : !backups.length ? html`<p class="empty-line">Brak kopii — pierwsza powstanie automatycznie o najbliższej :30 albo po kliknięciu „Zrób kopię teraz”.</p>` : html`
      <div class="table-wrap"><table class="history backups">
        <thead><tr><th>Data i godzina</th><th>Rodzaj</th><th class="num">Turnieje</th><th class="num">Karty</th>
          <th class="num" title="Ile kart przybyło lub ubyło od poprzedniej kopii">Zmiana</th><th class="num">Rozmiar</th><th class="w-act"><span class="sr">Akcje</span></th></tr></thead>
        <tbody>${backups.map((b, i) => {
          const prev = backups[i + 1];
          const delta = prev ? b.entries - prev.entries : null;
          return html`<tr key=${b.id}>
          <td class="mono">${new Date(b.created_at).toLocaleString('pl-PL')}</td>
          <td>${KIND_LABEL[b.kind] || b.kind}</td>
          <td class="num">${b.tournaments}</td><td class="num">${b.entries}</td>
          <td class="num">${delta == null ? html`<span class="muted">—</span>` : delta === 0 ? html`<span class="muted">0</span>`
            : html`<b class=${delta < 0 ? 'neg-text' : ''} title=${delta < 0 ? 'Ubyło kart — sprawdź w podglądzie' : ''}>${delta > 0 ? '+' : '−'}${Math.abs(delta)}</b>`}</td>
          <td class="num">${sizeLabel(b.size_bytes || 0)}</td>
          <td class="w-act">
            <button class="btn sm primary" onClick=${() => setPreview({ items: backupItems, start: i })} disabled=${!!busy}><${Icon} name="eye" size=${14} />Podgląd</button>
            <button class="btn sm" onClick=${() => fetchBackup(b, 'xlsx')} disabled=${!!busy}>Excel</button>
            <button class="btn sm" onClick=${() => fetchBackup(b, 'json')} disabled=${!!busy}>JSON</button>
            <button class="btn sm danger" onClick=${() => setToRestore(backupItems[i])} disabled=${!!busy}>Przywróć…</button>
          </td></tr>`;
        })}</tbody>
      </table></div>`}
    </section>` : null}

    <section class="panel form">
      <h3><${Icon} name="upload" size=${17} />Przywróć z pliku</h3>
      <p class="muted small">Wczytaj plik JSON z kopii (np. zapisanej automatycznie na tym komputerze). Najpierw zobaczysz podgląd — dane zostaną zastąpione dopiero po potwierdzeniu
        ${LIVE ? 'kodem supervisora, a system wcześniej sam zapisze kopię bieżącego stanu' : 'PIN-em supervisora'}.</p>
      <div class="row-actions left">
        <label class="btn"><${Icon} name="upload" />Wybierz plik kopii (.json)<input type="file" accept="application/json,.json" class="sr"
          onChange=${(e) => { previewFile(e.currentTarget.files[0]); e.currentTarget.value = ''; }} /></label>
      </div>
    </section>

    <section class="panel form">
      <h3><${Icon} name="download" size=${17} />Kopia na tym komputerze</h3>
      <label class="check big"><span class="switch"><input type="checkbox" checked=${auto} onChange=${(e) => toggleAuto(e.currentTarget.checked)} /><span></span></span>
        Zapisuj kopię automatycznie co godzinę o :30 (11:30, 12:30, 13:30…)</label>
      <p class="muted small">Działa, gdy trwa turniej i panel supervisora jest otwarty. Przeglądarka zapisze w folderze „Pobrane” dwa pliki:
        Excel (wyniki, wszystkie karty i historia zmian — do czytania) oraz JSON (do przywrócenia systemu). Przy pierwszej kopii przeglądarka może zapytać o zgodę na pobieranie wielu plików — zezwól.</p>
      <p class="small">${auto ? (live ? html`Następna kopia: <b>${nextHalfHour()}</b>` : 'Żaden turniej nie trwa — kopie ruszą po otwarciu turnieju.') : 'Automatyczne kopie są wyłączone.'}
        ${last ? ` · ostatnia: ${last.replace('_', ' ').replace(/-(\d\d)$/, ':$1')}` : ''}</p>
      <div class="row-actions left">
        <button class="btn" onClick=${nowXLSX} disabled=${busy === 'xlsx'}><${Icon} name="download" />Pobierz teraz — Excel</button>
        <button class="btn" onClick=${nowJSON}><${Icon} name="file-json" />Pobierz teraz — JSON</button>
      </div>
    </section>

    <section class="panel form">
      <h3><${Icon} name="key" size=${17} />Kod dostępu supervisora</h3>
      ${LIVE ? html`
        <p>Kod ustawiony przez supervisora${who && who.codeChangedAt ? ` — ${new Date(who.codeChangedAt).toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' })}` : ''}.
          Administrator systemu go nie zna i nie ma wglądu w dane turnieju.</p>
        <p class="muted small">Zmiana kodu wyloguje wszystkie inne urządzenia zalogowane jako supervisor.</p>
        ${codeOpen
          ? html`<${ChangeCodeForm} onDone=${() => setCodeOpen(false)} onCancel=${() => setCodeOpen(false)} />`
          : html`<div class="row-actions left"><button class="btn" onClick=${() => setCodeOpen(true)}><${Icon} name="pencil" size=${16} />Zmień kod</button></div>`}`
        : html`<p class="muted small">W wersji demonstracyjnej PIN supervisora to 2026. W wersji produkcyjnej administrator nadaje pierwszy kod, a supervisor przy pierwszym logowaniu ustawia własny — od tej chwili administrator nie ma dostępu do panelu.</p>`}
    </section>

    <section class="panel form handover">
      <h3><${Icon} name="users" size=${17} />Przekaż dostęp kolejnemu supervisorowi</h3>
      <p>Po turnieju ustaw kod dla następcy i przekaż go organizatorowi. Kolejny supervisor przy pierwszym logowaniu będzie musiał ustawić własny kod —
        dopóki tego nie zrobi, z kodem przekazanym nie widać żadnych danych.</p>
      <ol class="steps-list small">
        <li>System zapisze kopię zapasową całego stanu.</li>
        <li>Twój dotychczasowy kod przestanie działać, a wszystkie urządzenia supervisora zostaną wylogowane — także to.</li>
        <li>Kod do przekazania działa tylko do chwili, gdy następca ustawi własny.</li>
      </ol>
      ${LIVE ? html`<${HandoverForm} remote=${remote} />`
        : html`<p class="muted small">W wersji demonstracyjnej przekazanie dostępu jest wyłączone — działa w wersji produkcyjnej.</p>`}
    </section>

    <section class="panel safety">
      <h3><${Icon} name="info" size=${17} />Co się dzieje przy awarii</h3>
      <ul>
        <li><b>Brak internetu u sędziego:</b> oceny zapisują się w jego przeglądarce i wysyłają same, gdy połączenie wróci. Pasek u góry pokazuje, ile zmian czeka.</li>
        <li><b>Po każdym seansie</b> sędzia może pobrać swoją kartę do PDF (z miejscem na podpis) albo do Excela.</li>
        <li><b>Co godzinę o :30</b> baza zapisuje kopię całego systemu, a komputer supervisora — pliki Excel i JSON.</li>
        <li><b>Coś się popsuło w danych:</b> w podglądzie kopii przejdź godzina po godzinie i przywróć ostatni dobry stan.</li>
        <li><b>Awaria bazy:</b> po jej przywróceniu wczytaj ostatnią kopię (z bazy albo z pliku) — oceny, które nie zdążyły się wysłać, dośle przeglądarka sędziego.</li>
      </ul>
    </section>

    ${preview ? html`<${BackupPreview} items=${preview.items} start=${preview.start} onRestore=${setToRestore} onClose=${() => setPreview(null)} />` : null}
    ${toRestore ? html`<${RestoreDialog} item=${toRestore} remote=${remote} onRestore=${doRestore} onClose=${() => setToRestore(null)} />` : null}
  </div>`;
}
