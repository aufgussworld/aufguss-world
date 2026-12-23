/* aufguss.world: mały miesiąc z tabliczkami (window.AWMonth). Jeden miesiąc, dni z terminem są tabliczkami w kolorze zasięgu, a termin kilkudniowy
   to tabliczki stykające się bokami. Style: .aw-mon w aw.css (klasa .aw-month to nagłówek miesiąca w listach, dlatego nazwa jest inna).

   AWMonth.mount(root, events, { onPick(dzień, wydarzenia), onMonth(miesiąc), label }) → { show('2027-02'), mark(numer wydarzenia | null), day(dzień), month }
     onMonth  po strzałkach miesięcy; show() go nie wywołuje, więc lista może przestawiać miesiąc bez pętli
     events   wydarzenia z kalendarza portalu: { id, title, scope, start, end }
   Strzałki miesięcy przeskakują do najbliższego miesiąca z terminem. Klawiatura: strzałki po dniach, Home i End w tygodniu, PageUp i PageDown po miesiącach. */
(function(){
  'use strict';
  const A = window.AW, esc = A.esc, DOW = ['pn','wt','śr','czw','pt','sob','nd'], DOWL = ['poniedziałek','wtorek','środa','czwartek','piątek','sobota','niedziela'];
  const RANK = ['miedzynarodowe','krajowe','lokalne'], NAME = { miedzynarodowe:'Międzynarodowe', krajowe:'Krajowe', lokalne:'Lokalne' };
  const mon = d => d.slice(0, 7), shift = (m, n) => { const d = new Date(`${m}-01T12:00:00Z`); d.setUTCMonth(d.getUTCMonth()+n); return d.toISOString().slice(0, 7); };
  const wday = d => (new Date(`${d}T12:00:00Z`).getUTCDay()+6)%7, days = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();

  function mount(root, events, opts={}){
    const L = (events||[]).slice(), today = A.todayISO(); if(!root || !L.length) return null;
    const on = d => L.filter(e => e.start<=d && (e.end||e.start)>=d).sort((a, b)=>RANK.indexOf(a.scope)-RANK.indexOf(b.scope));
    const busy = m => L.some(e => mon(e.start)<=m && mon(e.end||e.start)>=m), first = L.map(e => mon(e.start)).sort()[0], last = L.map(e => mon(e.end||e.start)).sort().pop();
    const near = (m, dir) => { for(let x = shift(m, dir); dir>0 ? x<=last : x>=first; x = shift(x, dir)) if(busy(x)) return x; return null; };
    let cur = busy(mon(today)) || mon(today)>last ? mon(today) : near(mon(today), 1) || first, focus = null, picked = null;

    function cell(d){
      const E = on(d), e = E[0], n = Number(d.slice(8)), w = wday(d);
      const L1 = e && e.start<d && w>0, R1 = e && (e.end||e.start)>d && w<6;                                                             // łączy się z sąsiednim dniem tego samego terminu
      const label = `${A.dateLong(d, d)}, ${DOWL[w]}, ${E.length ? `${E.length} ${A.plural(E.length,'termin','terminy','terminów')}: ${E.map(x => `${x.title}, ${NAME[x.scope]||''}`.replace(/, $/,'')).join('; ')}` : 'bez terminu'}${d===today ? ', dzisiaj' : ''}`;
      return `<button type="button" role="gridcell" class="aw-mon__d${e ? ` is-on ${A.SCOPE[e.scope] ? A.SCOPE[e.scope].cls : 'aw-plate--local'}` : ''}${L1 ? ' is-l' : ''}${R1 ? ' is-r' : ''}${d===today ? ' is-today' : ''}${d<today ? ' is-past' : ''}${picked===d ? ' is-picked' : ''}" data-d="${d}" data-ids="${E.map(x => esc(x.id)).join(' ')}" tabindex="${d===focus ? 0 : -1}" aria-label="${esc(label)}"${e ? '' : ' aria-disabled="true"'}>${n}${E.length>1 ? `<span class="aw-mon__more" aria-hidden="true">+${E.length-1}</span>` : ''}</button>`;
    }
    function draw(){
      const n = days(cur), pad = wday(`${cur}-01`), all = Array.from({ length:n }, (_, i) => `${cur}-${String(i+1).padStart(2, '0')}`);
      if(!focus || mon(focus)!==cur) focus = all.find(d => on(d).length && d>=today) || all.find(d => on(d).length) || all[0];
      const prev = near(cur, -1), next = near(cur, 1), scopes = RANK.filter(s => L.some(e => e.scope===s)), cells = [...Array(pad).fill(''), ...all.map(cell)];
      root.innerHTML = `<div class="aw-mon__top"><p class="aw-mon__t" aria-live="polite">${A.monthLabel(`${cur}-01`)}</p>
          ${prev || next ? `<button type="button" class="aw-iconbtn" data-go="-1" aria-label="${prev ? `Poprzedni miesiąc z terminem: ${A.monthLabel(`${prev}-01`)}` : 'Wcześniej nie ma terminów'}"${prev ? '' : ' disabled'}>${A.ICON.prev}</button>
          <button type="button" class="aw-iconbtn" data-go="1" aria-label="${next ? `Następny miesiąc z terminem: ${A.monthLabel(`${next}-01`)}` : 'Później nie ma terminów'}"${next ? '' : ' disabled'}>${A.ICON.next}</button>` : ''}</div>
        <div class="aw-mon__g" role="grid" aria-label="${esc(`${opts.label || 'Terminy'}, ${A.monthLabel(`${cur}-01`)}`)}">
          <div class="aw-mon__w" role="row">${DOW.map((d, i) => `<span role="columnheader" aria-label="${DOWL[i]}">${d}</span>`).join('')}</div>
          ${Array.from({ length:Math.ceil(cells.length/7) }, (_, k) => `<div class="aw-mon__w" role="row">${cells.slice(k*7, k*7+7).map(x => x || '<span></span>').join('')}</div>`).join('')}
        </div>
        <ul class="aw-mon__k" aria-label="Zasięg">${scopes.map(s => `<li><span class="aw-mon__s ${A.SCOPE[s].cls}" aria-hidden="true"></span>${NAME[s]}</li>`).join('')}</ul>`;
    }
    const focusOn = d => { focus = d; if(mon(d)!==cur) cur = mon(d); draw(); const b = root.querySelector(`[data-d="${d}"]`); if(b) b.focus(); };
    root.classList.add('aw-mon');
    root.addEventListener('click', e => {
      const g = e.target.closest('[data-go]'), b = e.target.closest('[data-d]');
      if(g){ const dir = +g.dataset.go, m = near(cur, dir); if(!m) return; cur = m; focus = null; picked = null; draw(); const x = root.querySelector(`[data-go="${dir}"]:not([disabled])`) || root.querySelector('[data-go]:not([disabled])'); if(x) x.focus(); if(opts.onMonth) opts.onMonth(cur); }
      else if(b){ const d = b.dataset.d, E = on(d); focus = d; if(!E.length) return; picked = d; draw(); const x = root.querySelector(`[data-d="${d}"]`); if(x) x.focus({ preventScroll:true }); if(opts.onPick) opts.onPick(d, E); }
    });
    root.addEventListener('keydown', e => {
      const b = e.target.closest('[data-d]'); if(!b) return; const d = b.dataset.d, K = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7 }[e.key]; let to = null;
      if(K) to = A.addDays(d, K); else if(e.key==='Home') to = A.addDays(d, -wday(d)); else if(e.key==='End') to = A.addDays(d, 6-wday(d));
      else if(e.key==='PageUp' || e.key==='PageDown'){ const m = shift(mon(d), e.key==='PageUp' ? -1 : 1); to = `${m}-${String(Math.min(Number(d.slice(8)), days(m))).padStart(2, '0')}`; }
      if(!to) return; e.preventDefault(); focusOn(to);
    });
    draw();
    return {
      show(m){ if(m && m!==cur){ cur = m; focus = null; draw(); } },
      mark(id){ root.querySelectorAll('.aw-mon__d.is-on').forEach(b => b.classList.toggle('is-mark', id!=null && b.dataset.ids.split(' ').includes(String(id)))); },
      day:d => on(d), get month(){ return cur; },
    };
  }
  window.AWMonth = { mount };
})();
