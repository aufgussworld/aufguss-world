/* AWScoreForm: karty oceny na koncie recenzenta, dział „Moje recenzje”. Kategorie i liczenie: data/scorecard-data.js, zapis: AWApi.scores (baza, 0021), podgląd: aw-scorecard.js, wygląd: aw-scorecard.css.
     AWScoreForm.mount(element, { onForm(otwarty), onCards(ile widocznych kart) })      rysuje listę ocen albo otwartą kartę i sam się odświeża; bez prawa do oceniania i bez kart element zostaje pusty
   Szkic zapisuje się na urządzeniu po każdej zmianie, osobno dla każdego konta (localStorage: aw_scorecard_drafts_v1). Podpowiedzi z kart obiektów (data/scorecard-facts-data.js) wczytują się dopiero z otwartą kartą.
   Test: tools/testy/score-form.js */
(function(){
  'use strict';
  const W = window, A = W.AW, S = W.AUFGUSS_SCORECARD, V = W.AWScorecard, esc = A.esc, KEY = 'aw_scorecard_drafts_v1', SHOW = 5, SELF = (document.currentScript||{}).src||'', api = () => W.AWApi.scores;
  if(!S || !V){   // nie wczytał się słownik kategorii albo widok kart: konto działa dalej, a o ocenach mówimy tylko komuś, kto je wystawia
    const mount = box => { api().mine().then(r => { const x = r.ok && r.scores; if(x && box.isConnected && (x.can || (x.cards||[]).length)) box.innerHTML = '<p class="ac-empty">Nie udało się wczytać ocen. Odśwież stronę.</p>'; }); return { reload(){} }; }; W.AWScoreForm = { mount }; return;
  }
  const num = v => Math.max(0, Math.round(Number(v)) || 0), isDay = v => typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v), day = v => (isDay(v) ? A.dateLong(v) : ''), venue = id => (W.AUFGUSS_OBJECTS||[]).find(o => o.id===Number(id)), why = r => (r && r.msg) || 'Nie udało się połączyć. Spróbuj jeszcze raz.';
  const full = v => (v.city && !A.norm(v.name).includes(A.norm(v.city)) ? `${v.name}, ${v.city}` : v.name), fields = n => `${n} ${A.plural(n, 'pole', 'pola', 'pól')}`, left = p => S.keys.filter(k => p[k]===undefined).length;
  const btn = (act, label, more='', cls=' aw-btn--secondary') => `<button type="button" class="aw-btn aw-btn--sm${cls}" data-sf="${act}"${more}>${esc(label)}</button>`, txt = (act, label, more='') => `<button type="button" class="mr-text" data-sf="${act}"${more}>${esc(label)}</button>`;

  /* ── szkice ── */
  const uid = () => String((W.AufgussAuth.current()||{}).uid||''), all = () => { try{ const x = JSON.parse(localStorage.getItem(KEY)); return x && typeof x==='object' && !Array.isArray(x) ? x : {}; }catch(e){ return {}; } };
  function tidy(d){   // szkic z pamięci urządzenia może być stary albo uszkodzony
    if(!d || typeof d!=='object' || typeof d.k!=='string') return null; const p = {}; S.keys.forEach(k => { const x = (d.p||{})[k]; if(x==='x' || (Number.isInteger(x) && x>=0 && x<=S.maxOf(k))) p[k] = x; });
    const t = v => (typeof v==='string' ? v.slice(0, 160) : ''); return { k:d.k, id:Number.isSafeInteger(d.id) ? d.id : null, v:Number.isSafeInteger(d.v) ? d.v : null, d:isDay(d.d) ? d.d : '', p, best:t(d.best), improve:t(d.improve), at:typeof d.at==='string' ? d.at.slice(0, 40) : '' };
  }
  const drafts = () => { const L = all()[uid()]; return (Array.isArray(L) ? L : []).map(tidy).filter(Boolean); }, some = d => Object.keys(d.p).length>0 || !!d.best || !!d.improve;
  function keep(d, gone){ const X = all(), L = drafts().filter(x => x.k!==d.k); if(!gone && some(d)) L.unshift(d); if(L.length) X[uid()] = L.slice(0, 20); else delete X[uid()]; try{ localStorage.setItem(KEY, JSON.stringify(X)); return true; }catch(e){ return false; } }

  /* ── podpowiedzi z kart obiektów ── */
  let facts = null;
  const loadFacts = () => facts || (facts = new Promise(ok => { if(W.AUFGUSS_SCORECARD_FACTS) return ok(true); const s = document.createElement('script'); s.src = SELF.replace(/assets\/aw-score-form\.js/, 'data/scorecard-facts-data.js'); s.onload = () => ok(true); s.onerror = () => { facts = null; s.remove(); ok(false); }; document.head.append(s); }));

  const level = t => esc(t).replace(/(^| )(\d+):/g, (m, a, n) => `${a}<b>${n}</b>`);
  const cell = (k, x) => `<label><input type="radio" name="sf-${k}" value="${x}"><span>${x==='x' ? 'nie wiem' : x}</span></label>`;
  const item = c => `<div class="sf-it" data-cat="${c.k}"><div class="sf-top"><h5 id="sfn-${c.k}">${esc(c.n)}</h5><span class="sf-of"></span></div>${c.d.map(t => `<p>${level(t)}</p>`).join('')}${c.rows.map(r => `<fieldset class="sf-row"${r.t ? '' : ` aria-labelledby="sfn-${c.k}"`}>${r.t ? `<legend>${esc(r.t)}, do\u00a0${r.max}</legend>` : ''}${r.d ? `<p>${level(r.d)}</p>` : ''}<div class="sf-pts sf-m${r.max}">${[...Array(r.max+1).keys(), 'x'].map(x => cell(r.k, x)).join('')}</div></fieldset>`).join('')}</div>`;
  const RULES = `<details class="sc-how"><summary>Zasady oceniania</summary><div><p><b>Słabszy dzień obsady nie psuje wyniku.</b> Ceremonie dostają punkty za to, ile ich jest i jak są różne. Poziom prowadzenia to najwyżej 2 punkty ze 100.</p><p><b>Czego nie ma, to zero.</b> Obiekt bez restauracji i noclegu może mieć najwyżej 90%.</p><p><b>Nikt nie ocenia w ciemno.</b> Przy „nie wiem” punkty tej kategorii znikają z sumy. Gdy niesprawdzone jest ponad ${S.SKIP} punktów, karta nie liczy się do średniej.</p><p><b>Stroje kąpielowe obniżają kulturę saunowania.</b> Tak samo klapki w saunie i siadanie bez ręcznika. Nawet jeśli takie zasady ustalił obiekt.</p></div></details>`;

  function mount(box, { onForm=() => {}, onCards=() => {} }={}){
    let R = null, cur = null, allVisits = false, note = '', bad = false, busy = false, seq = 0; const $ = s => box.querySelector(s);

    /* ═════════ lista ═════════ */
    const head = c => { const u = venue(c.v); return `<p class="mr-t">${u ? `<a href="${esc(A.objectHref(u.name, u.id))}#opinie">${esc(full(u))}</a>` : esc(c.venue||'Obiekt spoza mapy')}</p>`; };
    const STATE = { admin:'Ukryta przez portal. Jeśli chcesz wiedzieć dlaczego, napisz do nas.', author:'Wycofana, nie widać jej na portalu.' };
    const cardRow = c => { const n = esc(c.venue||''), id = num(c.id); return `<li data-card="${id}"><div>${head(c)}<p class="mr-m">Wizyta ${day(c.d)}${num(c.skip)>S.SKIP ? '. Poza średnią: za dużo „nie wiem”' : ''}</p>${c.hidden ? `<p class="mr-m">${STATE[c.hidden==='admin' ? 'admin' : 'author']}</p>` : ''}</div><div class="mr-acts"><span class="sc-p">${num(c.pct)}%</span>${R.can ? txt('edit', 'Popraw', ` aria-label="Popraw kartę: ${n}, ${day(c.d)}"`) : ''}${c.hidden==='admin' ? '' : c.hidden ? txt('back', 'Przywróć', ` aria-label="Przywróć kartę: ${n}, ${day(c.d)}"`) : txt('off', 'Wycofaj', ` aria-label="Wycofaj kartę: ${n}, ${day(c.d)}"`)}</div></li>`; };
    const draftRow = d => { const u = venue(d.v), n = u ? full(u) : 'Karta bez obiektu', k = left(d.p); return `<li data-draft="${esc(d.k)}"><div><p class="mr-t">${esc(n)}</p><p class="mr-m">${d.d ? `Wizyta ${day(d.d)}, ` : ''}${k ? `zostało ${fields(k)}` : 'wszystkie pola wypełnione'}</p></div><div class="mr-acts">${btn('open', 'Dokończ', ` aria-label="Dokończ kartę: ${esc(n)}"`)}${txt('drop', 'Usuń szkic', ` aria-label="Usuń szkic: ${esc(n)}"`)}</div></li>`; };
    const visitRow = x => { const u = venue(x.v), when = W.AWReviews.dates(x); return `<li data-visit="${Number(x.v)}|${esc(x.d)}"><div>${head(x)}<p class="mr-m">${esc(when)}${x.e ? `, ${esc(x.e)}` : ''}</p></div><div class="mr-acts">${btn('visit', 'Dodaj ocenę', ` aria-label="Dodaj ocenę: ${esc(full(u))}, ${esc(when)}"`)}</div></li>`; };
    const visits = () => (R.visits||[]).filter(x => x && venue(x.v) && /^\d{4}-\d{2}(-\d{2})?$/.test(x.d));
    function list(){
      const D = R.can ? drafts() : [], T = R.can ? visits() : [], C = R.cards||[]; if(!R.can && !C.length){ box.innerHTML = ''; return; }
      box.innerHTML = `<div class="sf"><h3 class="sf-h">Oceny obiektów</h3>${R.can ? `<p class="ac-desc">Oceniasz cały obiekt, nie jeden seans. 18 kategorii, razem 100 punktów. Czego nie udało się sprawdzić, oznaczasz „nie wiem”.</p><div class="ac-actions">${btn('new', 'Oceń obiekt', '', '')}</div>` : '<p class="ac-desc">Nowych kart to konto już nie wystawia. Dotychczasowe są niżej.</p>'}<p class="mr-say${bad ? ' is-bad' : ''}" data-say role="status" tabindex="-1">${esc(note)}</p>
        ${D.length ? `<h4>Zaczęte karty</h4><ul class="mr-list">${D.map(draftRow).join('')}</ul>` : ''}${T.length ? `<h4>Ostatnie wizyty z bloga</h4><ul class="mr-list" data-visits>${(allVisits ? T : T.slice(0, SHOW)).map(visitRow).join('')}</ul>${!allVisits && T.length>SHOW ? btn('visits', `Pokaż wszystkie (${T.length})`) : ''}` : ''}${C.length ? `<h4>Wystawione (${C.length})</h4><ul class="mr-list">${C.map(cardRow).join('')}</ul>` : ''}</div>`;
    }
    // szkic poprawki pamięta wersję karty, z której powstał; gdy karta ma już nowszą (inne urządzenie), szkic ustępuje
    const outdated = () => { const L = drafts().filter(d => { const c = d.id && (R.cards||[]).find(x => x.id===d.id); return c && String(c.updated_at||'')!==d.at; }); L.forEach(d => keep(d, true)); return L.length>0; };
    const take = x => { R = x; if(!R) return; onCards((R.cards||[]).filter(c => !c.hidden).length); if(outdated() && !note) note = 'Ta karta ma już nowszą wersję, więc usunęliśmy szkic poprawki z tego urządzenia.'; };
    const show = (t='', isBad=false, focus=false) => { note = t; bad = isBad; cur = null; onForm(false); list(); if(focus && $('[data-say]')){ $('[data-say]').focus({ preventScroll:true }); box.scrollIntoView({ block:'start' }); } };

    /* ═════════ karta ═════════ */
    const start = (d, month='') => { cur = { k:Math.random().toString(36).slice(2, 9), id:null, v:null, d:'', p:{}, best:'', improve:'', at:'', month, ...d }; cur.p = { ...cur.p }; form(); };
    const picked = () => { const u = venue(cur.v); return `<div class="sf-picked"><div><b>${esc(u ? u.name : cur.name||'Obiekt spoza mapy')}</b>${u ? `<span class="mr-m">${u.flag ? A.flag(u.flag, '') : ''}${esc(u.city||'')}</span>` : ''}</div>${txt('change', 'Zmień', ' aria-label="Zmień obiekt"')}</div>`; };
    const place = () => (cur.v ? `<p class="sf-label">Obiekt</p>${picked()}` : '<label for="sfVenue">Obiekt</label><input class="aw-input" id="sfVenue" type="search" maxlength="80" autocomplete="off" aria-describedby="sfVenueErr" placeholder="Nazwa albo miejscowość"><div data-res></div>');
    function form(){
      onForm(true); const today = A.todayISO();
      box.innerHTML = `<form class="sf" novalidate autocomplete="off">${txt('close', 'Wróć do listy ocen')}<h3 class="sf-h" tabindex="-1">${cur.id ? 'Popraw kartę oceny' : 'Karta oceny'}</h3><p class="ac-desc">Zaznacz punkty albo „nie wiem” w każdej kategorii. Karta zapisuje się na tym urządzeniu, więc możesz dokończyć ją później.</p>${RULES}
        <div class="sf-head"><div class="aw-field"><div data-place>${place()}</div><p class="sf-err" id="sfVenueErr" data-err="venue"></p></div><div class="aw-field"><label for="sfDate">Data wizyty</label><input class="aw-input" id="sfDate" type="date" min="2000-01-01" max="${today}" value="${esc(cur.d)}" aria-describedby="sfDateErr">${cur.month ? `<p class="mr-m">Wizyta z bloga: ${esc(W.AWReviews.dates({ d:cur.month }))}. Wpisz dzień.</p>` : ''}<p class="sf-err" id="sfDateErr" data-err="visited"></p></div></div>
        <div class="sf-bar" aria-hidden="true"><b></b><span></span></div>${S.groups.map((g, i) => `<section class="sf-grp"><header><h4>${esc(g.n)}</h4><span data-grp="${i}"></span></header>${g.cats.map(item).join('')}</section>`).join('')}
        <div class="sf-say"><div class="aw-field"><label for="sfBest">Co było najlepsze?</label><textarea class="aw-input" id="sfBest" rows="2" maxlength="160">${esc(cur.best)}</textarea></div><div class="aw-field"><label for="sfImprove">Co poprawić?</label><textarea class="aw-input" id="sfImprove" rows="2" maxlength="160">${esc(cur.improve)}</textarea></div><p class="mr-m">Po jednym zdaniu, najwyżej 160 znaków. Można zostawić puste.</p></div>
        <section class="sf-see" aria-labelledby="sfSeeH"><h4 id="sfSeeH">Tak zobaczy to gość</h4><div data-see></div></section>
        <p class="mr-say is-bad" data-say role="alert"></p><div class="ac-actions"><button type="submit" class="aw-btn">${cur.id ? 'Zapisz zmiany' : 'Wystaw ocenę'}</button></div></form>`;
      Object.entries(cur.p).forEach(([k, x]) => { const r = $(`input[name="sf-${k}"][value="${x}"]`); if(r) r.checked = true; }); paint(); tips(); loadFacts().then(ok => { if(cur) tips(); });
      const f = $('#sfVenue') || $('.sf-h'); f.focus({ preventScroll:true }); box.scrollIntoView({ block:'start' });
    }
    const err = (k, t) => { const e = $(`[data-err="${k}"]`); if(e) e.textContent = t; }, say = t => { $('[data-say]').textContent = t; };
    function tips(){ const F = cur.v ? (W.AUFGUSS_SCORECARD_FACTS||{})[cur.v]||{} : {}; box.querySelectorAll('.sf-it').forEach(it => { const old = it.querySelector('.sf-fact'), t = F[it.dataset.cat]; if(old) old.remove(); if(t){ const p = document.createElement('p'); p.className = 'sf-fact'; p.textContent = t; it.querySelector('.sf-row').before(p); } }); err('venue', (R.own||[]).includes(cur.v) ? 'Nikt nie ocenia obiektu, w którym pracuje.' : ''); }
    const status = r => (r.left ? `Zostało ${fields(r.left)} z ${S.keys.length}` : r.skip>S.SKIP ? 'Za dużo „nie wiem”, karta nie liczy się do średniej' : 'Karta wypełniona');
    function paint(){
      const r = S.calc(cur.p), at = new Map(r.cats.map(c => [c.k, c])), t = status(r), u = venue(cur.v);
      box.querySelectorAll('.sf-it').forEach(it => { const c = at.get(it.dataset.cat), rows = S.cats.find(x => x.k===c.k).rows; it.querySelector('.sf-of').innerHTML = c.m ? `<b>${c.g}</b> z ${c.m}, ${c.pct}%` : c.x ? 'nie wiem' : `do ${rows.reduce((a, x) => a+x.max, 0)}`; if(rows.every(x => cur.p[x.k]!==undefined)) it.classList.remove('is-missing'); });
      S.groups.forEach((g, i) => { const L = g.cats.map(c => at.get(c.k)), m = L.reduce((a, c) => a+c.m, 0); $(`[data-grp="${i}"]`).innerHTML = m ? `<b>${L.reduce((a, c) => a+c.g, 0)}</b> z ${m}` : `do ${g.cats.flatMap(c => c.rows).reduce((a, x) => a+x.max, 0)}`; });
      $('.sf-bar b').textContent = r.pct===null ? '–' : `${r.pct}%`; $('.sf-bar span').textContent = `${r.max ? `${V.points(r.sum, r.max)}. ` : ''}${t}`; $('[data-see]').innerHTML = V.result(cur, { head:esc(u ? u.name : 'Nazwa obiektu'), state:r.left || r.skip>S.SKIP ? `<p class="sc-num">${t}</p>` : '' });
    }
    const changed = () => { if(!left(cur.p)) say(''); if(!keep({ k:cur.k, id:cur.id, v:cur.v, d:cur.d, p:cur.p, best:cur.best, improve:cur.improve, at:cur.at })) say('To urządzenie nie pozwala zapisać szkicu. Wystaw ocenę, zanim zamkniesz stronę.'); };
    function results(){ const q = $('#sfVenue').value, L = A.norm(q).replace(/ /g, '').length>=2 ? A.findVenues(q) : []; $('[data-res]').innerHTML = L.length ? `<ul class="ws-res">${L.map(v => `<li><button type="button" data-sf="venue" data-id="${Number(v.id)}"><b>${esc(v.name)}</b><span class="mr-m">${v.flag ? A.flag(v.flag, '') : ''}${esc(v.city||'')}</span></button></li>`).join('')}</ul>` : A.norm(q).length>=2 ? '<p class="mr-m">Nie mamy takiego obiektu na mapie.</p>' : ''; }
    const go = e => { e.focus({ preventScroll:true }); e.scrollIntoView({ block:'center' }); };
    async function send(){
      if(busy) return; say(''); ['venue', 'visited'].forEach(k => err(k, '')); const today = A.todayISO(), miss = S.keys.find(k => cur.p[k]===undefined);
      if(!cur.v){ err('venue', 'Wskaż obiekt z listy.'); return go($('#sfVenue')); } if((R.own||[]).includes(cur.v)){ err('venue', 'Nikt nie ocenia obiektu, w którym pracuje.'); return go($('[data-sf=change]')); }
      if(!isDay(cur.d)){ err('visited', 'Podaj dzień wizyty.'); return go($('#sfDate')); } if(cur.d>today){ err('visited', 'Ten dzień jeszcze nie nadszedł. Popraw datę wizyty.'); return go($('#sfDate')); }
      if(miss){ box.querySelectorAll('.sf-it').forEach(it => it.classList.toggle('is-missing', S.cats.find(c => c.k===it.dataset.cat).rows.some(x => cur.p[x.k]===undefined))); say(`Zaznacz punkty albo „nie wiem” w każdej kategorii. Zostało ${fields(left(cur.p))}.`); return go($(`input[name="sf-${miss}"]`)); }
      if(S.keys.every(k => cur.p[k]==='x')) return say('Oceń choć jedną kategorię.');
      // od wysłania do końca odświeżenia listy formularz stoi: nic, co ktoś by jeszcze zaznaczył, nie zginie po cichu
      busy = true; const F = $('form'), b = $('[type=submit]'), mine = cur; F.inert = true; b.setAttribute('aria-disabled', 'true'); const r = await api().save({ id:cur.id, v:cur.v, d:cur.d, ver:S.version, p:cur.p, best:cur.best, improve:cur.improve }); if(!box.isConnected) return;
      if(!r.ok){ if(r.code==='exists'){ const m = await api().mine(); if(!box.isConnected) return; if(m.ok && m.scores) take(m.scores); }   // karta mogła się zapisać mimo zerwanego połączenia: na liście ma być od razu
        busy = false; F.inert = false; b.removeAttribute('aria-disabled'); const f = ((r.errors||[])[0]||{}).field; if(f==='visited' || f==='venue'){ err(f, why(r)); return go(f==='visited' ? $('#sfDate') : $('[data-sf=change]')); } say(why(r)); return b.focus({ preventScroll:true }); }
      keep(mine, true); if(r.card) R.cards = [r.card, ...(R.cards||[]).filter(c => c.id!==r.card.id)]; const u = venue(mine.v), n = u ? u.name : 'obiekt'; note = mine.id ? 'Zmiany zapisane.' : `Ocena wystawiona: ${n}, ${num((r.card||{}).pct)}%. Na karcie obiektu pokaże się za chwilę.`; await load(note, false, true); busy = false;
    }
    async function load(t='', isBad=false, focus=false){ if(busy && !focus) return; const my = ++seq, r = await api().mine(); if(my!==seq || !box.isConnected) return; if(cur && !focus) return;
      note = t; if(r.ok) take(r.scores); else if(!R && r.code!=='missing'){ box.innerHTML = `<div class="sf"><p class="ac-empty">Nie udało się wczytać ocen.</p>${btn('reload', 'Spróbuj ponownie')}</div>`; return; }   // baza bez 0021: działu nie ma
      if(!R){ cur = null; onForm(false); box.innerHTML = ''; return; } show(t || note, isBad, focus); }

    box.addEventListener('submit', e => { e.preventDefault(); send(); });
    box.addEventListener('input', e => { if(!cur) return; const t = e.target; if(t.id==='sfVenue') return results();
      if(t.type==='radio') cur.p[t.name.slice(3)] = t.value==='x' ? 'x' : Number(t.value); else if(t.id==='sfDate'){ cur.d = isDay(t.value) ? t.value : ''; err('visited', ''); } else if(t.id==='sfBest') cur.best = t.value; else if(t.id==='sfImprove') cur.improve = t.value; else return; changed(); paint(); });
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-sf]'); if(!b || busy) return; const a = b.dataset.sf, li = b.closest('li'), card = li && li.dataset.card!==undefined ? R.cards.find(c => num(c.id)===Number(li.dataset.card)) : null;
      if(a==='reload') return load(); if(a==='new') return start({}); if(a==='close') return show('', false, true);
      if(a==='open'){ const d = drafts().find(x => x.k===li.dataset.draft); return d ? start(d) : list(); } if(a==='drop'){ keep({ k:li.dataset.draft }, true); return show('Szkic usunięty.', false, true); }
      if(a==='visits'){ allVisits = true; list(); return $(`[data-visits] li:nth-child(${SHOW+1}) button`).focus({ preventScroll:true }); }
      if(a==='visit'){ const [v, d] = li.dataset.visit.split('|'), at = isDay(d) ? d : '', was = drafts().find(x => !x.id && x.v===Number(v) && (x.d===at || (!at && x.d.startsWith(d)))); return start(was || { v:Number(v), d:at }, at ? '' : d); }
      if(a==='venue'){ cur.v = Number(b.dataset.id); $('[data-place]').innerHTML = place(); tips(); paint(); changed(); return $('#sfDate').focus({ preventScroll:true }); } if(a==='change'){ cur.v = null; $('[data-place]').innerHTML = place(); tips(); paint(); changed(); return $('#sfVenue').focus({ preventScroll:true }); }
      if(!card) return; if(a==='edit') return start(drafts().find(x => x.id===card.id) || { id:card.id, v:card.v, name:card.venue, d:isDay(card.d) ? card.d : '', p:(tidy({ k:'x', p:card.p })||{}).p, best:card.best||'', improve:card.improve||'', at:String(card.updated_at||'') });
      if(a==='off'){ li.querySelector('.mr-acts').innerHTML = `<span class="mr-m">Wycofać kartę z portalu?</span>${btn('offYes', 'Tak, wycofaj')}${txt('offNo', 'Nie')}`; return li.querySelector('[data-sf=offNo]').focus({ preventScroll:true }); } if(a==='offNo'){ list(); return $(`[data-card="${num(card.id)}"] [data-sf=off]`).focus({ preventScroll:true }); }
      if(a==='offYes' || a==='back'){ busy = true; b.setAttribute('aria-disabled', 'true'); const r = await api().hide(card.id, a==='offYes'); busy = false; if(!box.isConnected) return; return r.ok ? load(a==='offYes' ? 'Karta wycofana. Możesz ją przywrócić.' : 'Karta jest znowu na portalu.', false, true) : show(why(r), true, true); }
    });
    load(); return { reload:() => load() };
  }
  W.AWScoreForm = { mount };
})();
