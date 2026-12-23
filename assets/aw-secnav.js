/* aufguss.world: wspólne menu sekcji (window.AWSecNav). Jeden pasek dla karty obiektu (object.html) i strony saunamistrza (saunamaster.html).
   Style: .aw-secnav w aw.css.

   AWSecNav.mount(spot, items, { label, name, action }) → { nav, refresh() } albo null
     spot    element, w którego miejsce wchodzi menu; jego rodzic musi obejmować wszystkie sekcje, bo pasek przykleja się w jego granicach
     items   [{ id, label }] w kolejności strony; pozycja bez elementu o tym id na stronie wypada, a przy mniej niż 3 pozycjach menu nie powstaje
     label   opis dla czytnika ekranu, np. 'Sekcje profilu'
     name    krótka nazwa pokazywana po przyklejeniu; prowadzi na górę strony
     action  () => HTML jednego małego przycisku, np. „Obserwuj”; obsługa kliknięcia należy do strony
   refresh() rysuje przycisk od nowa i mierzy miejsce. Wołać po zmianie stanu albo po przerysowaniu sekcji.

   Kliknięcie: sekcja staje zawsze w tym samym miejscu pod menu, także gdy po drodze doczytały się zdjęcia (land). Zdjęcia na stronie i tak mają mieć
   zarezerwowane miejsce: szerokość i wysokość albo stałe proporcje.

   Miejsce: najpierw lista, potem przycisk, potem nazwa. Gdy brakuje szerokości, znika nazwa, potem przycisk, a na końcu lista jeździ w bok.
   Na <html> zapisuje --secnav-h (wysokość paska), z której korzystają odstępy kotwic (scroll-margin-top). */
(function(){
  'use strict';
  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const root = document.documentElement;
  let live = null;                                                             // na stronie jest jedno menu; ponowne mount() sprząta po poprzednim

  /* sekcja dołożona przez inny moduł ma w HTML data-secnav="Nazwa w menu" i sama wchodzi na swoje miejsce w kolejności strony (np. Camp Bułgara) */
  function withExtra(L){
    document.querySelectorAll('[data-secnav][id]').forEach(s => { if(L.some(i => i.id===s.id)) return; const k = L.findIndex(i => s.compareDocumentPosition(document.getElementById(i.id)) & Node.DOCUMENT_POSITION_FOLLOWING); L.splice(k<0 ? L.length : k, 0, { id:s.id, label:s.dataset.secnav }); });
    return L;
  }
  function mount(spot, items, opts={}){
    if(live){ live.off(); live = null; }
    root.style.removeProperty('--secnav-h');
    const L = withExtra((items||[]).filter(i => i && i.id && document.getElementById(i.id)));
    if(!spot || L.length < 3){ if(spot) spot.hidden = true; return null; }

    const nav = document.createElement('nav'); nav.className = 'aw-secnav'; nav.setAttribute('aria-label', opts.label || 'Sekcje strony');
    nav.innerHTML = `${opts.name ? `<a class="aw-secnav__name" href="#" tabindex="-1" aria-hidden="true">${esc(opts.name)}</a>` : ''}
      <ul class="aw-secnav__list">${L.map(i => `<li><a href="#${esc(i.id)}">${esc(i.label)}</a></li>`).join('')}</ul>
      <div class="aw-secnav__act"></div>`;
    spot.replaceWith(nav);
    const list = nav.querySelector('.aw-secnav__list'), links = [...list.querySelectorAll('a')], act = nav.querySelector('.aw-secnav__act'), nm = nav.querySelector('.aw-secnav__name');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    let cur = -1, pin = -1, stuck = false;

    const section = i => document.getElementById(L[i].id);                     // szukamy za każdym razem: blok grupy rysuje się od nowa po zalogowaniu
    function edges(){
      const max = list.scrollWidth - list.clientWidth;
      nav.classList.toggle('is-cut-l', max > 2 && list.scrollLeft > 4); nav.classList.toggle('is-cut-r', max > 2 && list.scrollLeft < max - 4);
    }
    function fit(){                                                            // co zmieści się obok listy
      nav.classList.remove('has-name', 'has-act');
      const box = nav.clientWidth, gap = 28, last = links[links.length-1], w = last.offsetLeft + last.offsetWidth - links[0].offsetLeft;
      const wide = matchMedia('(min-width:768px)').matches, free = box - w;
      nav.classList.add('is-measure'); const wa = act.childElementCount ? act.offsetWidth + gap : 0, wn = nm ? nm.offsetWidth + gap : 0; nav.classList.remove('is-measure');
      const okAct = wide && wa && free >= wa, okName = wide && wn && free >= wn + wa;
      nav.classList.toggle('has-act', !!okAct); nav.classList.toggle('has-name', !!okName);
      root.style.setProperty('--secnav-h', `${nav.offsetHeight}px`); edges();
    }
    function draw(){ act.innerHTML = opts.action ? opts.action() || '' : ''; fit(); }
    function reveal(i){
      const a = links[i]; if(!a || list.scrollWidth <= list.clientWidth + 2) return;
      const l = a.offsetLeft - list.offsetLeft, r = l + a.offsetWidth, pad = 48;
      if(l - pad < list.scrollLeft || r + pad > list.scrollLeft + list.clientWidth) list.scrollTo({ left:Math.max(0, l - pad), behavior:calm.matches ? 'auto' : 'smooth' });
    }
    function mark(i){
      if(i === cur) return; cur = i;
      links.forEach((a, k) => k===i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      reveal(i);
    }
    /* Po kliknięciu przeglądarka jedzie do sekcji, a w tym czasie mogą się wczytać zdjęcia i kroje pisma. Gdy strona stanie, sprawdzamy, czy sekcja jest
       na swoim miejscu, i w razie potrzeby poprawiamy pozycję. Pilnujemy jej jeszcze chwilę; pierwszy ruch użytkownika kończy pilnowanie. */
    function land(i){
      const until = performance.now() + 4000; let y0 = -1, still = 0;
      const tick = () => {
        if(pin !== i || !nav.isConnected) return; const y = window.scrollY, s = section(i); still = y === y0 ? still + 1 : 0; y0 = y;
        if(still >= 5 && s){
          const d = s.getBoundingClientRect().top - (parseFloat(getComputedStyle(s).scrollMarginTop) || 0), left = root.scrollHeight - window.innerHeight - y;
          if(Math.abs(d) > 2 && !(d > 0 && left < 2)){ window.scrollTo({ top:y + d, behavior:'instant' }); still = 0; }
        }
        if(performance.now() < until) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    function spy(){
      if(!nav.isConnected) return;
      const box = nav.getBoundingClientRect(), top = parseFloat(getComputedStyle(nav).top) || 0, now = box.top <= top + 1;
      if(now !== stuck){ stuck = now; nav.classList.toggle('is-stuck', now); if(nm){ nm.tabIndex = now ? 0 : -1; if(now) nm.removeAttribute('aria-hidden'); else nm.setAttribute('aria-hidden', 'true'); } edges(); }
      if(pin >= 0){ mark(pin); return; }                                       // po kliknięciu trzyma wybraną pozycję, także gdy sekcja jest za nisko, żeby dojechać pod pasek
      let k = 0; const line = box.bottom + 40;                                 // na górze strony podkreślona jest pierwsza pozycja, tak samo na karcie obiektu i na profilu
      L.forEach((x, i) => { const s = section(i); if(s && s.getBoundingClientRect().top <= line) k = i; });
      if(window.innerHeight + window.scrollY >= root.scrollHeight - 4 && window.scrollY > 0) k = L.length - 1;
      mark(k);
    }
    let raf = 0; const onScroll = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; spy(); }); };
    const onSize = () => { fit(); spy(); }, free = () => { pin = -1; };
    const keys = e => { if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End|Tab| )$/.test(e.key)) free(); };
    list.addEventListener('scroll', edges, { passive:true });
    nav.addEventListener('click', e => {
      const a = e.target.closest('a'); if(!a) return;
      if(a === nm){ e.preventDefault(); pin = -1; window.scrollTo({ top:0, behavior:calm.matches ? 'instant' : 'smooth' }); history.replaceState(null, '', location.pathname + location.search); const h = document.querySelector('main'); if(h) h.focus({ preventScroll:true }); return; }
      const i = links.indexOf(a); if(i >= 0 && !(e.ctrlKey || e.metaKey || e.shiftKey)){ pin = i; mark(i); land(i); }
    });
    window.addEventListener('scroll', onScroll, { passive:true }); window.addEventListener('resize', onSize);
    ['wheel','touchmove'].forEach(t => window.addEventListener(t, free, { passive:true })); window.addEventListener('keydown', keys); window.addEventListener('mousedown', free);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(nav.isConnected) onSize(); });

    live = { off(){ window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onSize);
      ['wheel','touchmove'].forEach(t => window.removeEventListener(t, free)); window.removeEventListener('keydown', keys); window.removeEventListener('mousedown', free); } };
    draw(); spy();
    return { nav, refresh(){ draw(); spy(); } };
  }

  window.AWSecNav = { mount };
})();
