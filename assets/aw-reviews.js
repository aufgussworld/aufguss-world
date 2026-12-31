/* AWReviews: prawdziwe recenzje blogerów i vlogerów. Dane: data/reviews-data.js (window.AUFGUSS_REVIEWS), wygląd: assets/aw-reviews.css. Wymaga aw.js.
     card(numer obiektu[, dane])   dział „Recenzje blogerów i vlogerów” na kartę obiektu (tylko wyróżnieni, od ostatniej recenzji) albo '' bez recenzji
     profile(slug[, dane])         { name, top, body }: strona recenzenta w blog.html?blog=<slug> albo null
     people([dane])                lista recenzentów na stronę bloga albo ''
     dates(recenzja)               „14–15 marca 2026”, „sierpień 2013”
   Treści recenzji nie pokazujemy, tylko datę, wydarzenie i odnośnik do autora. Zdjęcia ani odtwarzacza z cudzych stron nie ładujemy. Test: tools/testy/reviews-page.js */
(function(){
  'use strict';
  const A = window.AW, esc = A.esc, own = d => d===undefined ? window.AUFGUSS_REVIEWS : d, SHOW = 3, num = v => Math.max(0, Math.round(Number(v)) || 0), NEW = '<span class="aw-sr"> (nowa karta)</span>';
  const GEN = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'], NOM = ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
  function dates(r){
    const [y, m, d] = String(r.d).split('-').map(Number); if(!d) return `${NOM[m-1]} ${y}`;
    const [Y, M, D] = String(r.to||'').split('-').map(Number); if(!D) return `${d} ${GEN[m-1]} ${y}`;
    return Y!==y ? `${d} ${GEN[m-1]} ${y} – ${D} ${GEN[M-1]} ${Y}` : M!==m ? `${d} ${GEN[m-1]} – ${D} ${GEN[M-1]} ${y}` : `${d}–${D} ${GEN[m-1]} ${y}`;
  }
  const last = r => r.to || r.d, newest = (a, b) => last(a)<last(b) ? 1 : last(a)>last(b) ? -1 : 0;
  const http = u => { const s = A.safeUrl(u); return /^https?:/i.test(s||'') ? s : ''; };
  const films = w => (w.kinds||[]).includes('vlog') && !(w.kinds||[]).includes('blog');
  const badge = w => w.featured ? `<span class="rv-badge">${films(w) ? 'Wyróżniony vloger' : 'Wyróżniony bloger'}</span>` : '';
  const count = l => { const f = l.filter(r => r.film).length, t = l.length-f; return [t ? `${t} ${A.plural(t,'recenzja','recenzje','recenzji')}` : '', f ? `${f} ${A.plural(f,'film','filmy','filmów')}` : ''].filter(Boolean).join(' i '); };
  const sum = l => `${count(l)}, ${l[0].pub ? `${l.length>1 ? 'ostatni ' : ''}opublikowany` : 'ostatnia wizyta'} ${dates(l[0])}`;
  function row(r, i){
    const u = http(r.u), what = esc(r.film ? r.t||'Film' : r.e||'Wizyta');
    const inner = `<span class="rv-date">${dates(r)}${r.pub ? '<small> opublikowano</small>' : ''}</span> <span class="rv-what">${what}</span>`;
    return `<li${i>=SHOW ? ' hidden' : ''}>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${inner} <span class="rv-go"><span>${r.film ? 'Obejrzyj film' : 'Czytaj na blogu'}</span>${r.film ? A.ICON.play : A.ICON.ext}</span>${NEW}</a>` : `<span class="rv-plain">${inner}</span>`}</li>`;
  }
  const rated = (slug, data) => (window.AWScorecard ? window.AWScorecard.rated(slug, data) : 0), ratedText = n => (n ? `${n} ${A.plural(n,'oceniony obiekt','ocenione obiekty','ocenionych obiektów')}` : '');   // karty oceny: assets/aw-scorecard.js
  const list = (l, all) => `<ul class="rv-list">${l.map((r, i) => row(r, all ? 0 : i)).join('')}</ul>${!all && l.length>SHOW ? `<button type="button" class="aw-btn aw-btn--secondary aw-btn--sm rv-more">Pokaż wszystkie (${l.length})</button>` : ''}`;

  function card(id, data){
    const R = own(data); if(!R || !R.reviews || !R.reviewers) return '';
    const by = new Map(); R.reviews.forEach(r => { const w = R.reviewers[r.by]; if(String(r.v)===String(id) && w && w.featured) by.set(r.by, [...(by.get(r.by)||[]), r]); }); if(!by.size) return '';
    const rows = [...by].map(([k, l]) => [k, R.reviewers[k], l.sort(newest)]).sort((a, b) => newest(a[2][0], b[2][0])), all = rows.flatMap(x => x[2]), f = all.some(r => r.film), t = all.some(r => !r.film);
    return `<div class="rv"><h3 class="rv-h">${f && t ? 'Recenzje blogerów i vlogerów' : f ? 'Recenzje vlogerów' : 'Recenzje blogerów'}</h3>
      ${rows.map(([k, w, l]) => `<section class="rv-who" aria-label="${esc(w.name)}"><div class="rv-head"><a class="rv-name" href="blog.html?blog=${encodeURIComponent(k)}">${esc(w.name)}</a>${badge(w)}</div><p class="rv-sum">${sum(l)}</p>${list(l)}</section>`).join('')}</div>`;
  }

  function profile(slug, data){
    const R = own(data), w = R && R.reviewers && Object.hasOwn(R.reviewers, slug) ? R.reviewers[slug] : null; if(!w) return null;
    const V = new Map((window.AUFGUSS_OBJECTS||[]).map(o => [o.id, o])), by = new Map(), off = (R.off||[]).filter(x => x.by===slug), u = http(w.url);
    R.reviews.forEach(r => { if(r.by===slug && V.has(r.v)) by.set(r.v, [...(by.get(r.v)||[]), r]); });
    const places = [...by].map(([id, l]) => [V.get(id), l.sort(newest)]).sort((a, b) => newest(a[1][0], b[1][0])), n = places.length+off.length, cards = ratedText(rated(slug, data));
    const top = `<div class="rv-head"><h1 class="aw-display-xl">${esc(w.name)}</h1>${badge(w)}</div>
      <p class="bl-intro">${u ? `${w.blog ? `${films(w) ? 'Kanał' : 'Blog'} „${esc(w.blog)}”.` : ''} Recenzje są na stronie autora. Tu widać, gdzie i kiedy powstały.` : 'Ocenia całe obiekty, nie pojedyncze seanse: w 18 kategoriach, od różnorodności saun po parking.'}</p>
      <p class="rv-stat">${n || !cards ? `${num(w.total)} ${A.plural(num(w.total),'recenzja','recenzje','recenzji')} z ${n} ${n===1 ? 'miejsca' : 'miejsc'}, ${places.length} z nich mamy na mapie${cards ? '. ' : ''}` : ''}${cards}</p>
      ${u ? `<p class="rv-out"><a class="aw-btn rv-blog" href="${esc(u)}" target="_blank" rel="noopener">${A.ICON.ext}<span>${films(w) ? 'Otwórz kanał' : 'Otwórz blog'}</span>${NEW}</a></p>` : ''}`;
    const body = !n ? '' : `<div class="aw-wrap rv-body"><h2 class="aw-display-l">Odwiedzone obiekty</h2><p class="aw-head__sub">Od ostatniej wizyty</p>
      <div class="rv-places">${places.map(([o, l]) => `<div class="rv-place"><div class="rv-place__top">${A.flag(o.flag,'')}<a class="rv-card" href="${esc(A.objectHref(o.name, o.id))}">${esc(o.name)}</a><span class="aw-meta">${esc(o.city||'')}</span></div><details><summary>${sum(l)}</summary>${list(l, true)}</details></div>`).join('')}</div>
      ${off.length ? `<h2 class="aw-display-l rv-offh">Miejsca, których nie mamy jeszcze na mapie</h2><ul class="rv-off">${off.map(x => `<li>${esc(x.place)} <span class="aw-meta">${num(x.n)} ${A.plural(num(x.n),'recenzja','recenzje','recenzji')}</span></li>`).join('')}</ul>` : ''}</div>`;
    return { name:w.name, top, body };
  }

  function people(data){
    const R = own(data), L = Object.entries((R && R.reviewers)||{}).sort((a, b) => (b[1].featured===true)-(a[1].featured===true) || b[1].total-a[1].total); if(!L.length) return '';
    return `<section class="aw-section--tight rv-people" aria-labelledby="rvPeopleH"><div class="aw-wrap"><h2 class="aw-display-l" id="rvPeopleH">Blogerzy i vlogerzy</h2><ul>${L.map(([k, w]) => `<li><a class="rv-person" href="blog.html?blog=${encodeURIComponent(k)}"><span class="rv-head"><span class="rv-name">${esc(w.name)}</span>${badge(w)}</span><span class="aw-meta">${w.blog ? `${esc(w.blog)}, ` : ''}${[num(w.total) || !rated(k, data) ? `${num(w.total)} ${A.plural(num(w.total),'recenzja','recenzje','recenzji')}` : '', ratedText(rated(k, data))].filter(Boolean).join(', ')}</span></a></li>`).join('')}</ul></div></section>`;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.rv-more'); if(!b) return;
    const hidden = [...b.previousElementSibling.querySelectorAll('li[hidden]')]; hidden.forEach(li => { li.hidden = false; }); b.hidden = true;
    const a = hidden[0] && hidden[0].querySelector('a'); if(a) a.focus({ preventScroll:true });
  });
  window.AWReviews = { card, profile, people, dates };
})();
