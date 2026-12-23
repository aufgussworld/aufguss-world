/* aufguss.world: widżet sprzedaży biletów na stronę obiektu (pkt 9 w design-refresh-2026/08-sprzedaz-biletow.md).
   Obiekt wkleja na swoją stronę:
     <script src="https://…/assets/aw-widget.js" data-venue="ID" data-mode="button|list|shop" data-color="#hex" data-label="Kup bilet" async></script>
   Widżet rysuje się w miejscu skryptu:
     button = przycisk, który otwiera zakup w okienku na stronie obiektu
     list   = zwarty cennik produktów obiektu (window.AWPrice; gdy go nie ma, widżet sam dociąga dane, waluty i silnik cen)
     shop   = zakup osadzony w stronie (iframe)
   Zakup: new/ticket.html?obj=ID&embed=1&ch=widget (adres liczony względem adresu tego skryptu).
   Strona zakupu wysyła postMessage { type:'aw-ticket-height', h } i { type:'aw-ticket-done', order }.
   Po zakupie widżet zgłasza na elemencie <script> i na document zdarzenie 'aw-ticket-done' (detail: { venue, order }).
   Shadow DOM: style strony obiektu nie psują widżetu. Bez zależności zewnętrznych. Model: pośrednik, pieniądze idą do obiektu. */
(function(){
  'use strict';
  const W = window, D = document;
  const script = D.currentScript || [...D.querySelectorAll('script[src*="aw-widget.js"]')].find(s=>!s.dataset.awDone);
  if(!script || script.dataset.awDone) return;
  script.dataset.awDone = '1';

  const SRC = script.src;
  const venue = String(script.dataset.venue || '').trim();
  const mode = ['button','list','shop'].includes(script.dataset.mode) ? script.dataset.mode : 'button';
  const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(script.dataset.color || '') ? script.dataset.color : '#15191A';
  const label = (script.dataset.label || 'Kup bilet').slice(0, 40);
  const shared = W.__awWidget = W.__awWidget || { n:0 };
  const uid = 'aww' + (++shared.n);

  const url = (p) => new URL(p, SRC).href;
  const ticketUrl = (extra) => {
    const u = new URL('../new/ticket.html', SRC);
    u.searchParams.set('obj', venue); if(extra && extra.service) u.searchParams.set('service', extra.service);
    u.searchParams.set('embed', '1'); u.searchParams.set('ch', 'widget');
    return u.href;
  };
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* kolor tekstu na kolorze obiektu: biały albo ciemny, wg kontrastu */
  function onColor(hex){
    let h = hex.slice(1); if(h.length===3) h = h.split('').map(c=>c+c).join('');
    const ch = [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=> v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4));
    const L = .2126*ch[0] + .7152*ch[1] + .0722*ch[2];
    return (1.05/(L+.05)) >= ((L+.05)/.05) ? '#FFFFFF' : '#15191A';
  }
  const fg = onColor(color);

  const P = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICON = {
    ticket: P('<path d="M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3z"/><path d="M14.5 8.5v1.5M14.5 11.5v1M14.5 14v1.5"/>'),
    close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    ok: P('<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>'),
    next: P('<path d="M9 5l7 7-7 7"/>'),
  };

  /* wspólne style (każdy shadow root dostaje swoją kopię) */
  const BASE = `
    :host{all:initial;display:block;font-family:inherit;font-size:16px;line-height:1.5;color:#15191A;}
    *,*::before,*::after{box-sizing:border-box;}
    svg{display:block;flex-shrink:0;}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 22px;border:0;border-radius:6px;background:${color};color:${fg};font-family:inherit;font-size:17px;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;transition:filter .18s;}
    .btn:hover{filter:brightness(.92);}
    .btn:active{transform:translateY(1px);}
    .btn:focus-visible,.row:focus-visible,.x:focus-visible,a:focus-visible{outline:2px solid #15191A;outline-offset:2px;box-shadow:0 0 0 4px #fff;}
    .by{margin:8px 0 0;font-size:12px;line-height:1.4;color:#5A625F;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;}
    .by a{color:inherit;}
  `;

  function mount(){
    const host = D.createElement('div');
    host.className = 'aufguss-widget';
    host.setAttribute('data-aw-venue', venue);
    host.setAttribute('data-aw-mode', mode);
    if(script.parentNode && script.parentNode!==D.head) script.parentNode.insertBefore(host, script.nextSibling); else D.body.appendChild(host);
    const root = host.attachShadow({ mode:'open' });
    if(!venue){ root.innerHTML = `<style>${BASE}</style><p class="by">Widżet aufguss.world: brak atrybutu data-venue.</p>`; return; }
    if(mode==='button') renderButton(root);
    else if(mode==='list') renderList(root);
    else renderShop(root);
  }

  /* ── tryb: przycisk ── */
  function renderButton(root){
    root.innerHTML = `<style>${BASE}</style>
      <button type="button" class="btn" aria-haspopup="dialog">${ICON.ticket}<span>${esc(label)}</span></button>
      <p class="by">Sprzedaż obsługuje aufguss.world</p>`;
    const b = root.querySelector('button');
    b.addEventListener('click', ()=>openModal({ opener:b }));
  }

  /* ── tryb: cennik ── */
  function loadScript(src){
    return new Promise((res, rej)=>{ const s = D.createElement('script'); s.src = src; s.async = false; s.onload = res; s.onerror = ()=>rej(new Error(src)); D.head.appendChild(s); });
  }
  function ensurePricing(){
    if(W.AWPrice) return Promise.resolve(W.AWPrice);
    if(!shared.loading){
      shared.loading = (W.AUFGUSS_VENUE_TICKETS ? Promise.resolve() : loadScript(url('../data/venue-tickets-data.js')))
        .then(()=> W.AWMoney ? null : loadScript(url('aw-currency.js')))
        .then(()=> W.AWPrice ? null : loadScript(url('aw-pricing.js')))
        .then(()=> W.AWPrice);
    }
    return shared.loading;
  }
  function priceRange(cfg, prices){
    const catId = ((cfg.categories||[])[0]||{}).id || 'n';
    const v = (prices||{})[catId];
    if(v==null) return null;
    const vals = typeof v==='number' ? [v] : Object.values(v).filter(x=>typeof x==='number');
    if(!vals.length) return null;
    return { min:Math.min(...vals), max:Math.max(...vals) };
  }
  function renderList(root){
    root.innerHTML = `<style>${BASE}${LIST_CSS}</style><div class="card" aria-busy="true"><p class="muted">Wczytywanie cennika…</p></div>`;
    ensurePricing().then(PR=>{
      const cfg = PR && PR.get(venue);
      const card = root.querySelector('.card');
      card.removeAttribute('aria-busy');
      if(!cfg || !PR.isLive(venue)){
        card.innerHTML = `<p class="muted">Cennik online jest w przygotowaniu.</p><button type="button" class="btn">${ICON.ticket}<span>${esc(label)}</span></button><p class="by">Sprzedaż obsługuje aufguss.world</p>`;
        card.querySelector('button').addEventListener('click', e=>openModal({ opener:e.currentTarget }));
        return;
      }
      const cur = cfg.currency, trial = PR.isTrial && PR.isTrial(cfg), sample = trial && cfg.source==='demo';   // cennik, którego obiekt jeszcze nie podał ani nie zatwierdził
      const priceTxt = r => !r ? '' : r.min===r.max ? PR.fmt(r.min, cur) : `od ${PR.fmt(r.min, cur)}`;
      const rows = [];
      (cfg.products||[]).forEach(p=>{ const r = priceRange(cfg, p.prices); if(r){ const dl = PR.durLabel(p); rows.push({ name:p.name, sub: dl && !p.name.includes(dl) ? dl : '', price:priceTxt(r) }); } });
      (cfg.bundles||[]).forEach(b=>{
        const fx = b.fixed!=null ? (typeof b.fixed==='number' ? [b.fixed] : Object.values(b.fixed)) : null;
        const pp = b.perPerson!=null ? (typeof b.perPerson==='number' ? [b.perPerson] : Object.values(b.perPerson)) : null;
        const vals = fx || pp; if(!vals) return;
        rows.push({ name:b.name, sub: pp ? 'cena za osobę' : 'cena za pakiet', price: `${Math.min(...vals)===Math.max(...vals) ? '' : 'od '}${PR.fmt(Math.min(...vals), cur)}` });
      });
      (cfg.services||[]).forEach(s=>rows.push({ name:s.name, sub:(s.cat || 'usługa') + (trial && (sample || s.demo) ? ', przykład' : ''), price:PR.fmt(s.price, cur), service:s.id }));
      const catName = ((cfg.categories||[])[0]||{}).name;
      card.innerHTML = `
        <div class="head"><h2 class="h">Cennik</h2>${catName ? `<span class="muted">${esc(catName)}</span>` : ''}</div>
        <ul class="rows">${rows.map((r,i)=>`<li><button type="button" class="row" data-i="${i}" aria-haspopup="dialog">
          <span class="n"><span class="t">${esc(r.name)}</span>${r.sub ? `<span class="s">${esc(r.sub)}</span>` : ''}</span>
          <span class="p">${esc(r.price)}</span><span class="go">${ICON.next}<span class="sr">${r.service ? 'Zarezerwuj' : 'Kup'}: ${esc(r.name)}</span></span>
        </button></li>`).join('')}</ul>
        <div class="foot"><button type="button" class="btn" data-all aria-haspopup="dialog">${ICON.ticket}<span>${esc(label)}</span></button>
        ${trial ? `<p class="by">${sample ? 'To przykładowy cennik, obiekt go jeszcze nie podał.' : 'Ceny ze strony obiektu. Obiekt jeszcze ich tu nie potwierdził.'}</p>` : ''}<p class="by">Ceny ${cfg.dayTypes && cfg.dayTypes.length>1 ? 'zależą od dnia. ' : ''}Sprzedaż obsługuje aufguss.world</p></div>`;
      card.addEventListener('click', ev=>{
        const r = ev.target.closest('.row'), all = ev.target.closest('[data-all]');
        if(r){ const row = rows[+r.dataset.i]; openModal({ opener:r, service:row.service }); }
        else if(all) openModal({ opener:all });
      });
    }).catch(()=>{
      root.querySelector('.card').innerHTML = `<p class="muted">Nie udało się wczytać cennika.</p><button type="button" class="btn">${ICON.ticket}<span>${esc(label)}</span></button><p class="by">Sprzedaż obsługuje aufguss.world</p>`;
      root.querySelector('.card .btn').addEventListener('click', e=>openModal({ opener:e.currentTarget }));
    });
  }
  const LIST_CSS = `
    .card{max-width:560px;padding:20px;border-radius:8px;background:#fff;color:#15191A;box-shadow:0 1px 2px rgba(21,25,26,.10),0 6px 20px rgba(21,25,26,.10);}
    .head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:8px;}
    .h{margin:0;font-size:22px;line-height:1.2;font-weight:700;font-family:inherit;}
    .muted{margin:0;font-size:14px;color:#5A625F;}
    .card > .muted + .btn{margin-top:12px;}
    .rows{list-style:none;margin:0;padding:0;border-top:1px solid #CDD4D2;}
    .rows li{border-bottom:1px solid #CDD4D2;}
    .row{display:grid;grid-template-columns:minmax(0,1fr) auto 24px;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 4px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;border-radius:4px;}
    .row:hover{background:#F2F4F3;}
    .row:hover .go{color:#15191A;}
    .t{display:block;font-weight:600;}
    .s{display:block;font-size:14px;color:#5A625F;}
    .p{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;}
    .go{color:#5A625F;}
    .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}
    .foot{margin-top:16px;}
    @media (max-width:420px){ .card{padding:16px;} .foot .btn{width:100%;} }
  `;

  /* ── tryb: sklep w stronie ── */
  function renderShop(root){
    root.innerHTML = `<style>${BASE}
      .shop{border:1px solid #CDD4D2;border-radius:8px;overflow:hidden;background:#fff;}
      iframe{display:block;width:100%;height:720px;border:0;}
    </style>
    <div class="shop"><iframe src="${esc(ticketUrl())}" title="${esc(label)}: zakup biletów przez aufguss.world" loading="lazy"></iframe></div>
    <p class="by">Sprzedaż obsługuje aufguss.world</p>`;
    const f = root.querySelector('iframe');
    listen(f, {
      height: h => { f.style.height = Math.max(320, Math.min(h, 6000)) + 'px'; },
      done: order => announce(order),
    });
  }

  /* ── okno zakupu (jedno na stronę, wspólne dla wszystkich widżetów) ── */
  const MODAL_CSS = `
    :host{all:initial;font-family:inherit;}
    *,*::before,*::after{box-sizing:border-box;}
    svg{display:block;flex-shrink:0;}
    .bg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(21,25,26,.55);font-family:inherit;color:#15191A;}
    .bg[hidden]{display:none;}
    .dlg{display:flex;flex-direction:column;width:100%;max-width:760px;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);border-radius:12px;background:#F6F7F5;box-shadow:0 24px 64px rgba(21,25,26,.32);overflow:hidden;}
    .top{display:flex;align-items:center;gap:12px;padding:10px 10px 10px 20px;border-bottom:1px solid #CDD4D2;background:#fff;}
    .ttl{flex:1;margin:0;font-size:17px;font-weight:700;line-height:1.3;font-family:inherit;}
    .x{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:0;border-radius:6px;background:none;color:#15191A;font:600 15px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;}
    .x:hover{background:#E4E9E8;}
    .x:focus-visible{outline:2px solid #15191A;outline-offset:2px;}
    .done{display:flex;gap:10px;align-items:flex-start;margin:0;padding:12px 20px;background:#2E7D74;color:#fff;font:600 15px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;}
    .done[hidden]{display:none;}
    .body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;}
    iframe{display:block;width:100%;height:70vh;border:0;background:#F6F7F5;}
    .by{margin:0;padding:8px 20px;border-top:1px solid #CDD4D2;background:#fff;font:12px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;color:#5A625F;}
    .guard{position:absolute;width:1px;height:1px;overflow:hidden;}
    @media (max-width:640px){
      .bg{padding:0;align-items:flex-end;}
      .dlg{max-width:none;max-height:94vh;max-height:94dvh;border-radius:12px 12px 0 0;}
      .by{padding-bottom:calc(8px + env(safe-area-inset-bottom));}
    }
  `;
  function modal(){
    if(shared.modal) return shared.modal;
    const host = D.createElement('div');
    host.className = 'aufguss-widget-modal';
    D.body.appendChild(host);
    const root = host.attachShadow({ mode:'open' });
    root.innerHTML = `<style>${MODAL_CSS}</style>
      <div class="bg" hidden>
        <span class="guard" tabindex="0" data-guard="start"></span>
        <div class="dlg" role="dialog" aria-modal="true" aria-labelledby="awwT">
          <div class="top"><h2 class="ttl" id="awwT">Zakup biletu</h2><button type="button" class="x" data-close>${ICON.close}<span>Zamknij</span></button></div>
          <p class="done" role="status" hidden></p>
          <div class="body"><iframe title="Zakup biletu przez aufguss.world"></iframe></div>
          <p class="by">Sprzedaż obsługuje aufguss.world. Płatność trafia bezpośrednio do obiektu.</p>
        </div>
        <span class="guard" tabindex="0" data-guard="end"></span>
      </div>`;
    const m = { host, root, bg:root.querySelector('.bg'), dlg:root.querySelector('.dlg'), frame:root.querySelector('iframe'),
      close:root.querySelector('[data-close]'), done:root.querySelector('.done'), title:root.querySelector('.ttl'), opener:null, ctx:null, prevOverflow:'' };
    const focusables = () => [...root.querySelectorAll('.dlg button, .dlg iframe, .dlg a[href]')];
    root.querySelectorAll('.guard').forEach(g=>g.addEventListener('focus', ()=>{
      const f = focusables(); (g.dataset.guard==='start' ? f[f.length-1] : f[0]).focus();
    }));
    m.bg.addEventListener('click', ev=>{ if(ev.target===m.bg) closeModal(); if(ev.target.closest('[data-close]')) closeModal(); });
    m.bg.addEventListener('keydown', ev=>{
      if(ev.key==='Escape'){ ev.preventDefault(); closeModal(); return; }
      if(ev.key!=='Tab') return;
      const f = focusables(), a = root.activeElement;
      if(ev.shiftKey && a===f[0]){ ev.preventDefault(); f[f.length-1].focus(); }
      else if(!ev.shiftKey && a===f[f.length-1]){ ev.preventDefault(); f[0].focus(); }
    });
    /* Esc wewnątrz ramki zakupu: działa, gdy strona zakupu jest w tej samej domenie (prototyp);
       w innej domenie strona zakupu może wysłać { type:'aw-ticket-close' }. */
    m.frame.addEventListener('load', ()=>{
      try{ m.frame.contentWindow.document.addEventListener('keydown', ev=>{ if(ev.key==='Escape') closeModal(); }); }catch(e){}
    });
    listen(m.frame, {
      height: h => { m.frame.style.height = Math.max(320, Math.min(h, 6000)) + 'px'; },
      done: order => {
        const mail = order && order.email ? ` Bilety wysłaliśmy na ${order.email}.` : '';
        m.done.innerHTML = `${ICON.ok}<span>Zakup potwierdzony.${esc(mail)} Potwierdzenie widzisz poniżej, okno możesz zamknąć.</span>`;
        m.done.hidden = false;
        m.body && (m.body.scrollTop = 0);
        if(m.ctx && m.ctx.announce) m.ctx.announce(order, m.ctx);
      },
      close: () => closeModal(),
    });
    m.body = root.querySelector('.body');
    shared.modal = m;
    return m;
  }
  function openModal(opts){
    const m = modal();
    m.opener = opts.opener || D.activeElement;
    m.ctx = { venue, service:opts.service || null, announce };
    m.title.textContent = opts.service ? 'Rezerwacja usługi' : label;
    m.done.hidden = true; m.done.textContent = '';
    m.frame.style.height = '';
    m.frame.src = ticketUrl({ service:opts.service });
    m.bg.hidden = false;
    m.prevOverflow = D.documentElement.style.overflow;
    D.documentElement.style.overflow = 'hidden';
    m.close.focus();
  }
  function closeModal(){
    const m = shared.modal; if(!m || m.bg.hidden) return;
    m.bg.hidden = true;
    m.frame.src = 'about:blank';
    D.documentElement.style.overflow = m.prevOverflow || '';
    const o = m.opener; m.opener = null;
    if(o && o.isConnected && o.focus) o.focus();
  }

  /* ── wiadomości ze strony zakupu ── */
  function listen(frame, h){
    W.addEventListener('message', ev=>{
      if(!frame.contentWindow || ev.source!==frame.contentWindow) return;
      const d = ev.data; if(!d || typeof d!=='object') return;
      if(d.type==='aw-ticket-height' && h.height && isFinite(d.h)) h.height(Number(d.h));
      else if(d.type==='aw-ticket-done' && h.done) h.done(d.order || null);
      else if(d.type==='aw-ticket-close' && h.close) h.close();
    });
  }
  function announce(order, ctx){
    const detail = { venue:Number(venue), order, service:(ctx && ctx.service) || null };
    try{ script.dispatchEvent(new CustomEvent('aw-ticket-done', { detail, bubbles:true })); }catch(e){}
  }

  if(D.body) mount(); else D.addEventListener('DOMContentLoaded', mount);
})();
