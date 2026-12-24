/* aufguss.world: galeria osoby (window.AWGallery). Mozaika bez przycinania: rzędy o wspólnej wysokości, każde zdjęcie w swojej proporcji.
   Style: .aw-mosaic w aw.css. Podgląd: assets/aw-lightbox.js. Używają jej strona saunamistrza i karta obiektu.

   AWGallery.mount(root, photos, { albums, last, more, rowsM }) → { open(id, opener) } albo null
     photos   [{ id, src, srcS, w, h, alt, cap, credit, page, album, sw }]; w i h są potrzebne do ułożenia rzędów, sw to szerokość pliku srcS, gdy nie jest to zwykła miniatura 720
     albums   { ceremonie:'Ceremonie', … } w kolejności filtrów; filtry pojawiają się od dwóch albumów i ośmiu zdjęć
     last     id zdjęć, które strona pokazała już wyżej: idą na koniec, reszta zachowuje kolejność
     more     podpis przycisku, który rozwija galerię; domyślnie „Pokaż całą galerię”
     rowsM    ile rzędów widać na telefonie przed rozwinięciem; domyślnie 2, na komputerze zawsze 3
     open     otwiera podgląd od zdjęcia o tym id (kadr na górze strony, zdjęcie stylu ceremonii)
   AWGallery.item(zdjęcie) → wpis dla AWLightbox; AWGallery.srcset(zdjęcie) → atrybuty src i srcset */
(function(){
  'use strict';
  const A = window.AW, esc = A.esc, GAP = 8;
  const small = p => p.w>=p.h ? Math.min(720, p.w) : Math.round(Math.min(720, p.h)*p.w/p.h);                // szerokość pliku -s (dłuższy bok 720)
  const srcset = p => p.srcS ? `src="${esc(p.srcS)}" srcset="${esc(p.srcS)} ${p.sw || small(p)}w, ${esc(p.src)} ${p.w}w"` : `src="${esc(p.src)}"`;
  const item = p => ({ src:p.src, thumb:p.srcS || p.src, alt:p.alt || '', cap:p.cap || p.alt || '', credit:p.credit || 'archiwum saunamistrza', page:p.page || '' });

  /* Podział na rzędy: ze wszystkich możliwych wybieramy ten, w którym wysokości rzędów są najbliżej docelowych, a ostatni rząd jest pełny.
     Kolejność zdjęć się nie zmienia. best[i] to najlepsze ułożenie zdjęć od i do końca (osobno dla rzędu pierwszego, który jest wyższy). */
  function rows(list, width, goal){
    const n = list.length, memo = new Map(), ratio = p => p.w/p.h;
    const best = (i, k) => {
      if(i===n) return { cost:0, out:[] }; const key = `${i}|${Math.min(k, 1)}`; if(memo.has(key)) return memo.get(key);
      let win = null, sum = 0;
      for(let j = i; j<n; j++){
        sum += ratio(list[j]); const h = (width - GAP*(j-i))/sum, want = goal(k), last = j===n-1, loose = last && h>1.3*want;
        const own = loose ? 1.5 + (1 - 1.3*want/h) : Math.log(h/want)**2, rest = best(j+1, k+1), cost = own + rest.cost;
        if(!win || cost<win.cost) win = { cost, out:[{ row:list.slice(i, j+1), sum, last }, ...rest.out] };
        if(h<want*.45) break;                                                                               // dalej rząd byłby już tylko niższy
      }
      memo.set(key, win); return win;
    };
    return best(0, 0).out;
  }

  function mount(root, photos, opts={}){
    const ok = (photos||[]).filter(p => p && p.src && p.w && p.h), seen = new Set(opts.last||[]), all = [...ok.filter(p => !seen.has(p.id)), ...ok.filter(p => seen.has(p.id))]; if(!root || !all.length) return null;
    const names = opts.albums || {}, used = Object.keys(names).filter(k => all.some(p => p.album===k));
    let album = '', open = false, narrow = null, list = all;
    root.innerHTML = `${used.length>1 && all.length>=8 ? `<div class="aw-chips aw-mosaic__f" role="group" aria-label="Albumy">${[['','Wszystkie',all.length], ...used.map(k => [k, names[k], all.filter(p => p.album===k).length])].map(([k, l, n]) => `<button type="button" class="aw-chip" data-album="${esc(k)}" aria-pressed="${!k}">${esc(l)} <span class="n">${n}</span></button>`).join('')}</div>` : ''}
      <div class="aw-mosaic"></div><button type="button" class="aw-btn aw-btn--secondary aw-mosaic__more" aria-expanded="false"></button>`;
    const box = root.querySelector('.aw-mosaic'), more = root.querySelector('.aw-mosaic__more');
    const show = (i, opener) => window.AWLightbox && window.AWLightbox.open(list.map(item), i, opener);

    function draw(){
      narrow = !matchMedia('(min-width:768px)').matches; list = album ? all.filter(p => p.album===album) : all;
      const width = box.clientWidth || 1280, goal = i => narrow ? (i ? 150 : 220) : (i ? 260 : 400), L = rows(list, width, goal), max = narrow ? opts.rowsM || 2 : 3; let i = 0;
      box.innerHTML = L.map((x, k) => {
        const lim = x.last ? 1.3*goal(k) : 0, w = lim ? Math.round(x.sum*lim + GAP*(x.row.length-1)) : 0;                                   // niepełny rząd nie rozciąga się ponad miarę
        return `<div class="aw-mosaic__row"${w && w<width ? ` style="max-width:${w}px"` : ''}${k>=max && !open ? ' hidden' : ''}>${x.row.map(p => `<button type="button" class="aw-mosaic__i" data-i="${i++}" style="flex-grow:${(p.w/p.h).toFixed(4)};aspect-ratio:${p.w}/${p.h}" aria-label="Powiększ zdjęcie: ${esc(p.alt || p.cap)}"><img ${srcset(p)} sizes="${Math.round(width*(p.w/p.h)/x.sum)}px" width="${p.w}" height="${p.h}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>`;
      }).join('');
      more.hidden = L.length<=max; more.setAttribute('aria-expanded', String(open)); more.innerHTML = open ? 'Zwiń galerię' : `${esc(opts.more || 'Pokaż całą galerię')} <span class="n">${list.length}</span>`;
    }
    root.addEventListener('click', e => {
      const c = e.target.closest('[data-album]'), t = e.target.closest('.aw-mosaic__i');
      if(c){ album = c.dataset.album; open = false; root.querySelectorAll('[data-album]').forEach(b => b.setAttribute('aria-pressed', String(b===c))); draw(); }
      else if(t) show(+t.dataset.i, t);
      else if(e.target.closest('.aw-mosaic__more')){ open = !open; draw(); if(!open) root.scrollIntoView({ block:'nearest' }); more.focus({ preventScroll:true }); }
    });
    draw();
    addEventListener('resize', () => { if(root.isConnected && narrow!==!matchMedia('(min-width:768px)').matches) draw(); });
    return { open(id, opener){ const i = all.findIndex(p => p.id===id); if(album){ album = ''; root.querySelectorAll('[data-album]').forEach(b => b.setAttribute('aria-pressed', String(!b.dataset.album))); draw(); } show(Math.max(0, i), opener); } };
  }

  window.AWGallery = { mount, item, srcset, small };
})();
