/* AWScorecard: wynik kart oceny. Liczenie i kategorie: data/scorecard-data.js, karty: AUFGUSS_REVIEWS.scores (z bazy, przez live/reviews.js), wygląd: assets/aw-scorecard.css. Wymaga aw.js.
     venue(numer obiektu[, dane])    blok „Ocena recenzentów” na kartę obiektu albo '' bez kart
     ranking(slug[, dane, kraj])     ranking obiektów na stronę recenzenta albo ''
     rated(slug[, dane])             ile obiektów ma kartę tej osoby
     result(karta, { head, state })  jedna karta tak, jak zobaczy ją gość: podgląd w formularzu (aw-score-form.js); punktów może jeszcze brakować
   Test: tools/testy/scorecard-page.js */
(function(){
  'use strict';
  const W = window, A = W.AW, S = W.AUFGUSS_SCORECARD, esc = A.esc, own = d => (d===undefined ? W.AUFGUSS_REVIEWS : d), num = v => Math.max(0, Math.round(Number(v)) || 0), href = slug => `blog.html?blog=${encodeURIComponent(slug)}`;
  if(!S) return;   // słownik kategorii się nie wczytał: AWScorecard nie powstaje, a strony działają jak bez kart oceny
  const cards = R => (R && R.reviewers && Array.isArray(R.scores) ? R.scores.filter(c => c && Object.hasOwn(R.reviewers, c.by)) : []);
  const WAVE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 9c2.500-2.400 4.500-2.400 7 0s4.500 2.400 7 0 3.600-2 6-.6M2 16c2.500-2.400 4.500-2.400 7 0s4.500 2.400 7 0 3.600-2 6-.6"/></svg>';
  const points = (g, m) => `${num(g)} z ${num(m)} ${A.plural(num(m), 'punktu', 'punktów', 'punktów')}`, OUT = { skip:'Poza średnią: za dużo „nie wiem”', old:'Poza średnią: wizyta sprzed ponad dwóch lat' };
  const bars = L => `<ul class="sc-bars">${L.map(b => `<li><div><span>${esc(b.n)}</span><span>${b.pct===null ? b.x===false ? '–' : 'nie sprawdzono' : `${num(b.pct)}%`}</span></div><i aria-hidden="true"><u style="width:${b.pct===null ? 0 : num(b.pct)}%"></u></i></li>`).join('')}</ul>`;
  const notes = c => { const L = [['Najlepsze', c.best], ['Do poprawy', c.improve]].filter(x => x[1]); return L.length ? `<ul class="sc-notes">${L.map(([t, v]) => `<li><b>${t}:</b> ${esc(v)}</li>`).join('')}</ul>` : ''; };
  const missed = p => S.cats.flatMap(c => c.rows.filter(r => p[r.k]==='x').map(r => (r.t ? r.t.split(':')[0] : c.n).toLowerCase())), miss = p => { const L = missed(p); return L.length ? `<p class="sc-miss">Niesprawdzone: ${esc(L.join(', '))}</p>` : ''; };
  const lake = '<p class="sc-lake">'+WAVE+'Kąpiel w naturalnym akwenie</p>';
  const panel = ({ pct, of, by='', points:pts='', water, list, state='' }) => `<div class="sc-res"><div class="sc-sum">${of ? `<p class="sc-of">${of}</p>` : ''}<p class="sc-pct">${pct===null ? '–' : `${num(pct)}%`}</p>${pts ? `<p class="sc-num">${pts}</p>` : ''}${by ? `<p class="sc-by">${by}</p>` : ''}${water ? lake : ''}${state}</div>${bars(list)}</div>`;

  function result(c, { head='', state='' }={}){ const r = S.calc(c.p); return `${panel({ pct:r.pct, of:head, points:r.max ? points(r.sum, r.max) : '', water:Number(c.p.wod)>=2, list:S.bars(r.cats), state })}${miss(c.p)}${notes(c)}`; }

  const HOW = `<details class="sc-how"><summary>Jak powstaje ocena</summary><div><p>Recenzenci wyznaczeni przez portal oceniają cały obiekt, nie jeden seans. Karta ma 18 kategorii, razem 100 punktów. Najwięcej ważą sauny, higiena, ceremonie, strefa zewnętrzna i kultura saunowania.</p><p>Czego recenzent nie sprawdził, wypada z sumy. Dlatego wynik jest w procentach i można porównywać obiekty.</p><p>Do średniej liczy się najnowsza karta każdej osoby z ostatnich dwóch lat. Nikt nie ocenia obiektu, w którym pracuje.</p></div></details>`;
  function venue(id, data){
    const R = own(data), V = S.venue(cards(R), id, A.todayISO()); if(!V) return ''; const who = p => R.reviewers[p.by].name, day = c => A.dateLong(c.d), solo = V.people.length===1 && V.n===1 && V.people[0].card===V.people[0].used, first = V.people[0];
    const earlier = p => (p.older.length ? `<p class="sc-miss">${p.older.length===1 ? 'Wcześniejsza wizyta' : 'Wcześniejsze wizyty'}: ${p.older.map(c => `${day(c)}, ${S.calc(c.p).pct}%`).join('; ')}</p>` : '');
    const head = V.n ? panel({ pct:V.pct, of:V.n===1 ? '1 ocena' : `Średnia z ${V.n} ocen`, by:solo ? `<a href="${href(first.by)}">${esc(who(first))}</a>, ${day(first.card)}` : '', points:solo ? points(S.calc(first.card.p).sum, S.calc(first.card.p).max) : '', water:V.water, list:V.cats }) : '<p class="sc-none">Średniej jeszcze nie ma. Żadna karta się do niej nie liczy.</p>';
    const person = p => { const r = S.calc(p.card.p); return `<li><details><summary><span><b>${esc(who(p))}</b>, ${day(p.card)}${p.why ? `<small>${OUT[p.why]}</small>` : ''}</span><span class="sc-p">${num(r.pct)}%</span></summary><div class="sc-one"><p class="sc-num">${points(r.sum, r.max)}</p>${bars(S.bars(r.cats))}${miss(p.card.p)}${notes(p.card)}${earlier(p)}<p><a class="aw-link" href="${href(p.by)}">Wszystkie oceny tej osoby</a></p></div></details></li>`; };
    return `<section class="sc" aria-labelledby="scH"><h3 class="sc-h" id="scH">Ocena recenzentów</h3>${head}${solo ? `${miss(first.card.p)}${notes(first.card)}${earlier(first)}` : `<ul class="sc-people">${V.people.map(person).join('')}</ul>`}${HOW}</section>`;
  }

  /* ── ranking recenzenta ── */
  const place = c => (W.AUFGUSS_OBJECTS||[]).find(o => o.id===Number(c.v));
  const mine = (slug, R) => { const L = cards(R).filter(c => c.by===slug && place(c)), K = S.ranking(L, slug); return { rows:K.rows.map(x => ({ ...x, o:place(x.card) })), out:K.out.map(x => ({ ...x, o:place(x.card) })) }; };
  const rated = (slug, data) => { const K = mine(slug, own(data)); return K.rows.length+K.out.length; };
  const link = o => `<a href="${esc(A.objectHref(o.name, o.id))}#opinie">${esc(o.name)}</a><div class="c">${A.flag(o.flag, '')}<span>${esc(o.country||'')}${o.city ? `, ${esc(o.city)}` : ''}</span></div>`;
  function table(rows, country){
    const L = country ? S.places(rows.filter(r => r.o.country===country).map(({ pos, ...r }) => ({ ...r, world:pos }))) : rows, n = L.length, lands = new Set(rows.map(r => r.o.country)).size;
    return `<p class="aw-head__sub">${n} ${A.plural(n, 'obiekt', 'obiekty', 'obiektów')}${country ? ` w kraju: ${esc(country)}` : lands>1 ? ` w ${lands} krajach` : ''}</p>
      <table class="bl-rank"><caption class="aw-sr">Ranking obiektów${country ? `, ${esc(country)}` : ''}, od najwyższej oceny</caption><thead><tr><th scope="col">Miejsce</th><th scope="col">Obiekt</th><th scope="col">Ocena</th></tr></thead><tbody>${L.map(r => `<tr>
        <td class="pos"><span class="n">${r.pos}</span>${country ? `<span class="g">(${r.world}. w całym rankingu)</span>` : ''}</td><td class="obj">${link(r.o)}${r.card.best ? `<p class="rk-note">${esc(r.card.best)}</p>` : ''}<p class="sc-day">Wizyta ${A.dateLong(r.card.d)}</p></td><td class="sc-p">${num(r.pct)}%</td></tr>`).join('')}</tbody></table>`;
  }
  function ranking(slug, data, country){
    const K = mine(slug, own(data)); if(!K.rows.length && !K.out.length) return ''; const by = new Map(); K.rows.forEach(r => by.set(r.o.country, { n:((by.get(r.o.country)||{}).n||0)+1, flag:r.o.flag })); const lands = [...by].sort((a, b) => b[1].n-a[1].n || a[0].localeCompare(b[0], 'pl')), on = by.has(country) ? country : '';
    const chip = (c, label, n, flag) => `<button type="button" class="aw-chip" data-sc-land="${esc(c)}" aria-pressed="${c===on}">${flag ? A.flag(flag, '') : ''}${esc(label)} <span class="n">${n}</span></button>`;
    return `<section class="sc-rank" data-sc-rank="${esc(slug)}" aria-labelledby="scRankH"><div class="aw-wrap"><h2 class="aw-display-l" id="scRankH">Ranking obiektów</h2>${lands.length>1 ? `<div class="sc-chips" role="group" aria-label="Kraj">${chip('', 'Wszystkie kraje', K.rows.length)}${lands.map(([c, x]) => chip(c, c, x.n, x.flag)).join('')}</div>` : ''}${K.rows.length ? `<div data-sc-table>${table(K.rows, on)}</div>` : ''}
      ${K.out.length ? `<p class="sc-out">Poza rankingiem, bo karta ma za dużo „nie wiem”: ${K.out.map(x => `<a href="${esc(A.objectHref(x.o.name, x.o.id))}#opinie">${esc(x.o.name)}</a>`).join(', ')}</p>` : ''}${HOW}</div></section>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sc-land]'); if(!b) return; const box = b.closest('[data-sc-rank]'), c = b.dataset.scLand;
    box.querySelectorAll('[data-sc-land]').forEach(x => x.setAttribute('aria-pressed', String(x===b))); box.querySelector('[data-sc-table]').innerHTML = table(mine(box.dataset.scRank, own()).rows, c);
    const u = new URL(location.href); if(c) u.searchParams.set('kraj', c); else u.searchParams.delete('kraj'); history.replaceState(null, '', u);
  });
  W.AWScorecard = { venue, ranking, rated, result, bars, points };
})();
