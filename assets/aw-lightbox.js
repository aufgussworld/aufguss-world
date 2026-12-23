/* aufguss.world — pełnoekranowy podgląd zdjęć (galeria obiektu i inne zestawy zdjęć).
   AWLightbox.open(items, index, opener)
   items: [{ src, alt, cap, page }] — src w pełnej rozdzielczości; page = strona źródłowa zdjęcia.
   AWLightbox.bind(root, items): każdy [data-lb="<index>"] w root otwiera podgląd od tego zdjęcia.
   Klawiatura: strzałki, Home/End, Esc. Dotyk: przesunięcie w bok. Fokus wraca na element, który otworzył podgląd. */
(function(){
  const A = window.AW || {};
  const esc = A.esc || (s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
  const IC = A.ICON || {};
  let dlg, items = [], cur = 0, opener = null;

  function build(){
    dlg = document.createElement('dialog');
    dlg.className = 'aw-lb';
    dlg.setAttribute('aria-label', 'Podgląd zdjęć');
    dlg.innerHTML = `
      <div class="aw-lb__top">
        <p class="aw-lb__count" aria-live="polite"></p>
        <button type="button" class="aw-lb__btn aw-lb__close" aria-label="Zamknij podgląd">${IC.close || '×'}</button>
      </div>
      <div class="aw-lb__stage">
        <button type="button" class="aw-lb__btn aw-lb__nav aw-lb__prev" aria-label="Poprzednie zdjęcie">${IC.prev || '‹'}</button>
        <figure class="aw-lb__fig"><img class="aw-lb__img" alt=""><figcaption class="aw-lb__cap"></figcaption></figure>
        <button type="button" class="aw-lb__btn aw-lb__nav aw-lb__next" aria-label="Następne zdjęcie">${IC.next || '›'}</button>
      </div>
      <ol class="aw-lb__thumbs" aria-label="Miniatury"></ol>`;
    document.body.appendChild(dlg);
    dlg.querySelector('.aw-lb__close').addEventListener('click', close);
    dlg.querySelector('.aw-lb__prev').addEventListener('click', ()=>go(cur-1));
    dlg.querySelector('.aw-lb__next').addEventListener('click', ()=>go(cur+1));
    dlg.addEventListener('close', done);
    dlg.addEventListener('cancel', e=>{ e.preventDefault(); close(); });
    dlg.addEventListener('keydown', e=>{
      if(e.key==='ArrowRight'){ e.preventDefault(); go(cur+1); }
      else if(e.key==='ArrowLeft'){ e.preventDefault(); go(cur-1); }
      else if(e.key==='Home'){ e.preventDefault(); go(0); }
      else if(e.key==='End'){ e.preventDefault(); go(items.length-1); }
    });
    // klik w tło (poza zdjęciem i przyciskami) zamyka
    dlg.addEventListener('click', e=>{ if(e.target===dlg || e.target.classList.contains('aw-lb__stage')) close(); });
    // przesunięcie palcem
    let x0 = null, y0 = null;
    const st = dlg.querySelector('.aw-lb__stage');
    st.addEventListener('touchstart', e=>{ const t=e.touches[0]; x0=t.clientX; y0=t.clientY; }, {passive:true});
    st.addEventListener('touchend', e=>{ if(x0===null) return; const t=e.changedTouches[0], dx=t.clientX-x0, dy=t.clientY-y0; x0=null;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) go(cur + (dx<0?1:-1)); }, {passive:true});
  }

  function go(i){
    if(!items.length) return;
    cur = (i + items.length) % items.length;
    const it = items[cur], img = dlg.querySelector('.aw-lb__img');
    img.src = it.src; img.alt = it.alt || it.cap || '';
    const src = it.page ? ` Zdjęcie: <a href="${esc(it.page)}" target="_blank" rel="noopener">${esc(it.credit || 'materiały obiektu')}<span class="aw-sr"> (nowa karta)</span></a>` : '';
    dlg.querySelector('.aw-lb__cap').innerHTML = (it.cap ? esc(it.cap) + '.' : '') + src;
    dlg.querySelector('.aw-lb__count').textContent = `Zdjęcie ${cur+1} z ${items.length}`;
    const one = items.length < 2;
    dlg.querySelectorAll('.aw-lb__nav').forEach(b=>b.hidden = one);
    dlg.querySelector('.aw-lb__thumbs').hidden = one;
    const strip = dlg.querySelector('.aw-lb__thumbs'), th = [...strip.querySelectorAll('button')];
    th.forEach((b,k)=>b.setAttribute('aria-current', k===cur ? 'true' : 'false'));
    if(th[cur] && !one){ const a = th[cur].getBoundingClientRect(), s = strip.getBoundingClientRect(); strip.scrollBy({ left:a.left + a.width/2 - s.left - s.width/2, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); }   // pasek jedzie za zdjęciem
    // wstępne pobranie sąsiednich zdjęć
    [cur+1, cur-1].forEach(k=>{ const n = items[(k+items.length)%items.length]; if(n){ const p = new Image(); p.src = n.src; } });
  }

  function open(list, index, from){
    if(!list || !list.length) return;
    if(!dlg) build();
    items = list; opener = from || document.activeElement;
    dlg.querySelector('.aw-lb__thumbs').innerHTML = items.map((it,k)=>
      `<li><button type="button" data-k="${k}" aria-label="Zdjęcie ${k+1}${it.cap ? ': ' + esc(it.cap) : ''}"><img src="${esc(it.thumb || it.src)}" alt="" loading="lazy"></button></li>`).join('');
    dlg.querySelectorAll('.aw-lb__thumbs button').forEach(b=>b.addEventListener('click', ()=>go(+b.dataset.k)));
    document.documentElement.classList.add('aw-lb-open');
    dlg.showModal();
    go(index || 0);
    dlg.querySelector('.aw-lb__close').focus();
  }

  // sprzątanie wprost (zdarzenie close bywa opóźnione), idempotentne
  function done(){ document.documentElement.classList.remove('aw-lb-open'); const o = opener; opener = null; if(o && o.focus && document.contains(o)) o.focus(); }
  function close(){ if(dlg && dlg.open) dlg.close(); done(); }

  function bind(root, list){
    if(!root) return;
    root.addEventListener('click', e=>{ const b = e.target.closest('[data-lb]'); if(!b || !root.contains(b)) return; e.preventDefault(); open(list, +b.dataset.lb, b); });
  }

  window.AWLightbox = { open, close, bind };
})();
