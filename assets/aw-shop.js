/* aufguss.world, moduł sklepu (marketplace) dla design-v2: window.AWShop.
   Wymaga: ../data/shop-data.js (window.AUFGUSS_SHOP). Korzysta z window.AW (aw.js), jeśli jest załadowany
   wcześniej (flagi, linki do obiektów i profili); bez niego działa na prostych zamiennikach.
   Sam dołącza arkusz ../assets/aw-shop.css (obok tego pliku), jeśli strona go nie ma. Waluty i ich zapis: aw-currency.js (AWMoney), też dołącza się sam.

   API (skrót):
     AWShop.productCard(p, {hideSeller, hideWhere}) → HTML karty produktu (<a> na całą kartę). hideWhere: bez „Kupisz na stronie…”, gdy mówi to już nagłówek sekcji
     AWShop.media(p, {alt, index, full, tag})          → kadr produktu: zdjęcie (photos), a bez niego tabliczka z nazwą. full: duży kadr na stronę produktu, bez niego kwadrat 800 px
        Używaj go wszędzie, gdzie widać produkt. Produktów nie rysujemy.
     AWShop.photos(p)                             → [{ n, cap, alt }]
     AWShop.isExternal(p)                         → produkt kupuje się na stronie sprzedawcy (link), nie trafia do koszyka portalu
     AWShop.hasPrice(p)                           → false, gdy marka nie podaje ceny: „Cena w sklepie marki”, poza filtrem ceny
     AWShop.personOf(s) / personHref(s)           → właściciel marki (type:'marka', person:'slug') jako osoba z portalu i adres jego profilu
     AWShop.sellerStrip(key, {title, limit, level, sub, exclude, more}) → HTML sekcji „Sklep obiektu" / „Kolekcja saunamistrza"
        key: id sprzedawcy ('satama'), id obiektu z objects-data (55 albo '55'), nazwa obiektu lub nazwisko saunamistrza.
        Zwraca '' gdy sprzedawca nie ma produktów (można wstawiać bez warunku).
     AWShop.cart.add(id, variant, qty) / setQty(key, qty) / remove(key) / clear() / count() / lines() / bySeller() / totals()
        totals() → { sums:[['PLN',268],['CZK',1250]], shipping:{…}, items, sellers, approxPLN, text }: osobna suma na każdą walutę
        Koszyk w localStorage 'aw-shop-cart'; każda zmiana wysyła zdarzenie document 'aw:cart'.
     AWShop.mountHeaderCart()                      → przycisk koszyka z licznikiem i mini-koszykiem w nagłówku (robi się sam).
     AWShop.seller(key), product(id), productsOf(key), price(amount, cur), priceOf(p, sel), stockOf(p, sel), sellerHref(s) */
(function(){
  'use strict';
  const W = window;
  const DATA = W.AUFGUSS_SHOP || { categories:[], sellers:[], products:[] };
  /* Marka prawdziwej osoby (type:'marka', person:'slug') zastępuje jej dawny sklep przykładowy o tym samym id: tamten sprzedawca i jego produkty
     znikają z portalu, a stare adresy ?seller= prowadzą do marki. Wpisów w shop-data.js nie ruszamy. */
  const TAKEN = new Map((DATA.sellers||[]).filter(s => s.type==='marka' && s.person && (DATA.sellers||[]).some(x => x.id===s.person && x.type==='saunamistrz')).map(s => [s.person, s.id]));
  const SELLERS = (DATA.sellers||[]).filter(s => !TAKEN.has(s.id)), PRODUCTS = (DATA.products||[]).filter(p => !TAKEN.has(p.seller)), CATS = DATA.categories || [];
  const CART_KEY = 'aw-shop-cart';
  const PHOTO_BASE = '../assets/photos/shop/';

  /* ── Arkusz stylów modułu ── */
  const SELF = document.currentScript && document.currentScript.src;
  if(SELF && !document.querySelector('link[href*="aw-shop.css"]')){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = SELF.replace(/aw-shop\.js(\?.*)?$/, 'aw-shop.css');
    document.head.appendChild(l);
  }
  /* waluty: strona zwykle ładuje aw-currency.js sama; gdy go nie ma, dociągamy go przed następnym skryptem strony */
  if(!W.AWMoney && SELF && document.readyState==='loading') document.write(`<script src="${SELF.replace('aw-shop.js', 'aw-currency.js')}"><\/script>`);
  const M = () => W.AWMoney;

  /* ── Pomocniki (z AW, gdy dostępne) ── */
  const AW = () => W.AW || null;
  const sizeKept = t => t.replace(/(\d) ?[×x] ?(\d+)(?: cm)?/g, m => m.replace(/ /g, '\u00a0'));   // „100 × 150 cm” zostaje w jednym wierszu
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ł/g,'l').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const flag = (code, label='') => AW() ? AW().flag(code, label)
    : (code ? `<img class="aw-flag" src="https://flagcdn.com/20x15/${code}.png" width="20" height="15" alt="${esc(label)}" loading="lazy">` : '');
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    ext: '<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    bag: P('<path d="M5 8.5h14l-1.1 12H6.1z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    minus: P('<path d="M6 12h12"/>'),
    plus: P('<path d="M12 6v12M6 12h12"/>'),
    trash: P('<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5"/>'),
    truck: P('<path d="M3 6.5h11v10H3zM14 10h4l3 3.5v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>'),
    back: P('<path d="M9 7l-5 5 5 5M4.5 12h15"/>'),
    close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    next: P('<path d="M9 5l7 7-7 7"/>'),
    check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  };

  /* ── Dane ── */
  const sellerById = Object.fromEntries(SELLERS.map(s=>[s.id, s]));
  const productById = Object.fromEntries(PRODUCTS.map(p=>[p.id, p]));
  const catById = Object.fromEntries(CATS.map(c=>[c.id, c]));
  function seller(key){
    if(key==null || key==='') return null;
    if(typeof key==='object') return key.id && sellerById[key.id] ? sellerById[key.id] : null;
    const k = String(key);
    if(sellerById[k]) return sellerById[k];
    if(TAKEN.has(k)) return sellerById[TAKEN.get(k)] || null;
    if(/^\d+$/.test(k)) return SELLERS.find(s=>s.objectId===+k) || null;
    const n = norm(k);
    let hit = SELLERS.find(s=>norm(s.name)===n);
    if(!hit && AW() && AW().findObject){ const o = AW().findObject(k); if(o) hit = SELLERS.find(s=>s.objectId===o.id); }
    if(!hit) hit = SELLERS.find(s=>s.type==='obiekt' && n.length>=4 && (norm(s.name).startsWith(n) || n.startsWith(norm(s.name))));
    return hit || null;
  }
  const product = id => productById[id] || null;
  const productsOf = key => { const s = seller(key); return s ? PRODUCTS.filter(p=>p.seller===s.id) : []; };
  const sellerOf = p => sellerById[p.seller] || null;
  const curOfSeller = s => s ? (s.currency || M().ofCountry(s.country)) : M().BASE;
  const currencyOf = p => curOfSeller(sellerOf(p));
  const typeLabel = s => ({ obiekt:'Obiekt', marka:'Marka' })[s.type] || 'Saunamistrz';
  const slugOf = n => norm(n).replace(/ /g,'-');
  const personOf = s => s && s.person ? Object.values(W.AUFGUSS_PEOPLE||{}).flat().find(p=>slugOf(p.name)===s.person) || null : null;
  const personHref = s => { const p = personOf(s); return p ? (AW() ? AW().masterHref(p.name) : `saunamaster.html?name=${encodeURIComponent(p.name)}`) : ''; };
  function sellerHref(s){
    s = seller(s); if(!s) return 'shop.html';
    if(s.type==='obiekt') return AW() ? AW().objectHref(s.name, s.objectId) : `object.html?id=${s.objectId}`;
    if(s.type==='marka') return `shop.html?seller=${encodeURIComponent(s.id)}`;   // strona marki w portalu
    return AW() ? AW().masterHref(s.name) : `saunamaster.html?name=${encodeURIComponent(s.name)}`;
  }
  /* Dawny sprzedawca albo produkt, który przeszedł na profil jako rzeczy na zamówienie (madeToOrder.was): adres działu na profilu, inaczej '' */
  function movedHref(key){
    const hit = key && Object.entries(W.AUFGUSS_PROFILES||{}).find(([, x]) => x.madeToOrder && (x.madeToOrder.was||[]).includes(String(key)));
    return hit ? `${AW() ? AW().masterHref(hit[0]) : `saunamaster.html?name=${encodeURIComponent(hit[0])}`}#kolekcja` : '';
  }
  const shownSeller = s => s.type==='saunamistrz' && AW() && AW().shownName ? AW().shownName(s.name) : s.name||'';
  const photoSrc = (name, full) => /^\.\.\/assets\/(people|brands)\/.+\.webp$/.test(name) ? (full ? name : name.replace(/\.webp$/, '-s.webp')) : /[\/.]/.test(name) ? name : `${PHOTO_BASE}${name}${full ? '' : '-s'}.webp`;
  const photos = p => (p.photos||[]).filter(Boolean).map(x=>typeof x==='string' ? { n:x } : x);
  const isExternal = p => !!p.link;

  /* ── Ceny ── */
  const price = (amount, cur) => M().fmt(amount, cur);
  const toPLN = (amount, cur) => M().toBase(amount, cur);      // kurs poglądowy: filtr ceny, sortowanie, dopisek „ok. … zł”
  const optLabel = o => typeof o==='string' ? o : o.label;
  function chosenOpts(p, sel={}){
    return (p.variants||[]).map(v=>{ const o = v.options.find(x=>optLabel(x)===sel[v.name]); return o && typeof o==='object' ? o : null; }).filter(Boolean);
  }
  function priceOf(p, sel){
    let pr = p.price; chosenOpts(p, sel).forEach(o=>{ if(o.price!=null) pr = o.price; }); return pr;
  }
  function stockOf(p, sel){
    let st = p.stock==null ? Infinity : p.stock; chosenOpts(p, sel).forEach(o=>{ if(o.stock!=null) st = Math.min(st, o.stock); }); return st;
  }
  function priceRange(p){
    const ps = (p.variants||[]).flatMap(v=>v.options.filter(o=>typeof o==='object' && o.price!=null).map(o=>o.price));
    return ps.length ? { min:Math.min(...ps), max:Math.max(...ps) } : { min:p.price, max:p.priceTo||p.price };
  }
  const hasPrice = p => priceRange(p).min!=null;
  const minPLN = p => hasPrice(p) ? toPLN(priceRange(p).min, currencyOf(p)) : Infinity;
  function pricePlate(p, sel, opts={}){
    if(!hasPrice(p)) return `<span class="aws-noprice">${esc(p.priceNote || 'Cena w sklepie marki').replace(/\.$/, '')}</span>`;
    const cur = currencyOf(p);
    const r = priceRange(p);
    const from = r.min!==r.max && (!sel || !!p.priceTo);   // priceTo: dokładną cenę ustala wybór w sklepie obiektu
    const amount = sel ? priceOf(p, sel) : r.min;
    return `<span class="aw-plate aw-plate--price aws-price${opts.lg?' is-lg':''}">${from?'<span class="aws-from">od</span>':''}${price(amount, cur)}</span>${p.priceNet ? '<span class="aws-approx">netto</span>' : ''}`
      + (cur!==M().BASE && opts.approx!==false ? `<span class="aws-approx">ok. ${price(Math.round(toPLN(amount,cur)), M().BASE)}</span>` : '');
  }
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const productsWord = n => `${n} ${plural(n,'produkt','produkty','produktów')}`;

  function stockNote(p, sel){
    const s = sellerOf(p) || { ship:{} };
    const st = stockOf(p, sel);
    if(st<=0) return { out:true, text:'Chwilowo niedostępny' };
    if(p.stockNote) return { text:p.stockNote };
    if(isExternal(p)) return { text:s.type==='obiekt' || !s.site ? 'Kupisz w sklepie obiektu' : `Kupisz na stronie ${s.site}` };
    if(p.digital) return { text:'Bon PDF, wysyłka e-mailem' };
    if(st<=5) return { low:true, text:`Ostatnie ${st} szt.${s.ship ? `, wysyłka w ${s.ship.days}` : ''}` };
    return { text:s.ship ? `Wysyłka w ${s.ship.days}` : 'Dostawa na stronie sprzedawcy' };
  }

  /* ── Komponenty HTML ── */
  function media(p, opts={}){
    const ph = photos(p)[opts.index||0], tag = opts.tag && MIXED && isDemo(p) ? demoTag() : '';   // tag: znak „Przykład” w rogu kadru
    if(ph) return `<span class="aws-media"><img src="${esc(photoSrc(ph.n, opts.full))}" alt="${esc(opts.alt||'')}" loading="lazy">${tag}</span>`;
    const s = sellerOf(p);   // bez zdjęcia: tabliczka z nazwą, nigdy rysunek
    return `<span class="aws-media is-voucher"><span class="aws-voucher"><span class="aws-voucher__k${p.digital?'':' is-name'}">${p.digital ? 'Bon' : esc(p.name)}</span><span class="aws-voucher__s">${esc(s?s.name:'')}</span></span>${tag}</span>`;
  }
  // podpis „Przykład”: produkty wymyślone; prawdziwe mają real:true
  const isDemo = p => !p.real;
  const isDemoSeller = s => !PRODUCTS.some(p=>p.seller===s.id && p.real);
  const demoTag = () => AW() && AW().demoTag ? AW().demoTag() : '<span class="aw-demo">Przykład</span>';
  const MIXED = PRODUCTS.some(p=>p.real) && PRODUCTS.some(isDemo);   // obok prawdziwych produktów każdy przykładowy ma własny podpis
  function productCard(p, opts={}){
    if(typeof p==='string') p = product(p);
    if(!p) return '';
    const s = sellerOf(p) || {};
    const note = stockNote(p), where = !(opts.hideWhere && isExternal(p) && !note.out && !p.stockNote);
    return `<a class="aws-card${note.out?' is-out':''}" href="product.html?id=${encodeURIComponent(p.id)}">
      ${media(p, { tag:true })}
      <span class="aws-card__body">
        <span class="aws-card__name">${sizeKept(esc(p.name))}</span>
        ${opts.hideSeller ? '' : `<span class="aws-card__seller">${flag(s.flag,'')}<span>${esc(shownSeller(s))}</span></span>`}
        <span class="aws-card__price">${pricePlate(p)}</span>
        ${where ? `<span class="aws-card__meta${note.out?' is-out':''}">${esc(note.text)}</span>` : ''}
      </span>
    </a>`;
  }
  const shipText = s => s.site ? `zakup na stronie ${s.site}` : s.ship ? `wysyłka w ${s.ship.days}` : 'dostawa na stronie sprzedawcy';
  let stripSeq = 0;
  function sellerStrip(key, opts={}){
    const s = seller(key); if(!s) return '';
    const total = productsOf(s.id).length;
    const all = productsOf(s.id).filter(p=>p.id!==opts.exclude);
    if(!all.length) return '';
    const limit = opts.limit || 4, lv = Math.min(Math.max(opts.level||2, 2), 4);
    const title = opts.title || (s.type==='obiekt' ? 'Sklep obiektu' : s.type==='marka' ? s.name : s.series || 'Kolekcja saunamistrza');
    const hid = `aws-strip-${s.id}-${++stripSeq}`;
    const cur = `ceny ${M().words(curOfSeller(s))}`;
    const sub = opts.sub!=null ? opts.sub : `${productsWord(total)}, ${cur}, ${shipText(s)}`;
    const more = opts.more!==false ? `<a class="aw-link" href="shop.html?seller=${encodeURIComponent(s.id)}">Wszystkie produkty (${total})</a>` : '';
    return `<section class="aws-strip" aria-labelledby="${hid}" data-seller="${esc(s.id)}">
      <div class="aw-head">
        <div><h${lv} class="aw-display-l" id="${hid}">${esc(title)}</h${lv}><div class="aw-head__sub">${esc(sub)}${all.some(isDemo) && !MIXED ? ` ${demoTag()}` : ''}</div></div>
        ${more}
      </div>
      <div class="aws-grid">${all.slice(0, limit).map(p=>productCard(p, { hideSeller: opts.hideSeller!==false, hideWhere: opts.sub==null })).join('')}</div>
    </section>`;
  }

  /* ── Koszyk (localStorage, podział na sprzedawców) ── */
  const lineKey = (id, variant) => id + '|' + Object.entries(variant||{}).map(([k,v])=>`${k}=${v}`).join(';');
  function read(){
    try{ const a = JSON.parse(localStorage.getItem(CART_KEY)||'[]'); return Array.isArray(a) ? a.filter(l=>l && productById[l.id] && !isExternal(productById[l.id]) && l.qty>0) : []; }
    catch(e){ return []; }
  }
  function write(list){
    try{ localStorage.setItem(CART_KEY, JSON.stringify(list)); }catch(e){}
    document.dispatchEvent(new CustomEvent('aw:cart', { detail:{ count: list.reduce((s,l)=>s+l.qty,0) } }));
  }
  const cart = {
    KEY: CART_KEY,
    raw: read,
    add(id, variant={}, qty=1){
      const p = product(id); if(!p || isExternal(p)) return null;
      const max = stockOf(p, variant); if(max<=0) return null;
      const list = read(), key = lineKey(id, variant);
      let l = list.find(x=>x.key===key);
      if(l) l.qty = Math.min(max, l.qty + qty); else { l = { key, id, variant, qty:Math.min(max, qty) }; list.push(l); }
      write(list); return l;
    },
    setQty(key, qty){
      const list = read(); const l = list.find(x=>x.key===key); if(!l) return;
      const max = stockOf(product(l.id), l.variant);
      l.qty = Math.max(0, Math.min(max, Math.round(qty)||0));
      write(list.filter(x=>x.qty>0));
    },
    remove(key){ write(read().filter(x=>x.key!==key)); },
    clear(){ write([]); },
    count(){ return read().reduce((s,l)=>s+l.qty,0); },
    lines(){
      return read().map(l=>{
        const p = product(l.id), s = sellerOf(p), unit = priceOf(p, l.variant);
        return { ...l, product:p, seller:s, unit, total:unit*l.qty, currency:curOfSeller(s), max:stockOf(p, l.variant),
          variantText:Object.entries(l.variant||{}).map(([k,v])=>`${k}: ${v}`).join(', ') };
      });
    },
    bySeller(){
      const groups = [];
      cart.lines().forEach(l=>{
        let g = groups.find(x=>x.seller.id===l.seller.id);
        if(!g){ g = { seller:l.seller, currency:l.currency, lines:[] }; groups.push(g); }
        g.lines.push(l);
      });
      groups.forEach(g=>{
        const ship = g.seller.ship || {};
        g.subtotal = g.lines.reduce((s,l)=>s+l.total,0);
        g.physical = g.lines.some(l=>!l.product.digital);
        g.shipping = !g.physical ? 0 : (ship.free && g.subtotal>=ship.free ? 0 : (ship.cost||0));
        g.missing = g.physical && ship.free && g.subtotal<ship.free ? ship.free - g.subtotal : 0;
        g.total = g.subtotal + g.shipping;
        g.count = g.lines.reduce((s,l)=>s+l.qty,0);
      });
      return groups;
    },
    totals(){
      const t = { items:0, sellers:0, shipping:{} }, by = {};
      cart.bySeller().forEach(g=>{
        by[g.currency] = (by[g.currency]||0) + g.total; t.shipping[g.currency] = (t.shipping[g.currency]||0) + g.shipping;
        t.items += g.count; t.sellers++;
      });
      t.sums = M().inOrder(by);
      t.approxPLN = t.sums.reduce((s,[c,v])=>s + toPLN(v, c), 0);
      t.text = t.sums.map(([c,v])=>price(v, c)).join(' + ') || price(0);
      return t;
    },
  };

  /* ── Mini-koszyk w nagłówku ── */
  function miniHTML(){
    const groups = cart.bySeller();
    if(!groups.length) return `<p class="aws-mini__empty">Koszyk jest pusty.</p><a class="aw-btn aw-btn--secondary aws-mini__btn" href="shop.html">Przejdź do sklepu</a>`;
    const t = cart.totals();
    let shown = 0;
    const body = groups.map(g=>{
      const rows = g.lines.map(l=>{
        if(shown>=5) return ''; shown++;
        return `<li><a href="product.html?id=${encodeURIComponent(l.id)}"><span class="aws-mini__n">${esc(l.product.name)}</span><span class="aws-mini__v">${MIXED && isDemo(l.product) ? `${demoTag()} ` : ''}${l.qty} szt.${l.variantText?`, ${esc(l.variantText)}`:''}</span></a><span class="aws-mini__p">${price(l.total, l.currency)}</span></li>`;
      }).join('');
      return rows ? `<div class="aws-mini__grp"><div class="aws-mini__s">${flag(g.seller.flag,'')}<span>${esc(g.seller.name)}</span></div><ul>${rows}</ul></div>` : '';
    }).join('');
    const hidden = cart.lines().length - shown;
    return `${body}${hidden>0?`<p class="aws-mini__more">i ${hidden} ${plural(hidden,'pozycja','pozycje','pozycji')} więcej</p>`:''}
      <div class="aws-mini__sum"><span>Razem z wysyłką, ${t.sellers} ${plural(t.sellers,'sprzedawca','sprzedawców','sprzedawców')}</span><strong>${t.sums.map(([c,v])=>`<span style="display:block;text-align:right">${price(v, c)}</span>`).join('')}</strong></div>
      <a class="aw-btn aws-mini__btn" href="cart.html">Przejdź do koszyka</a>`;
  }
  let headerMounted = false;
  function mountHeaderCart(){
    if(headerMounted) return true;
    const right = document.querySelector('.aw-header .aw-header__right');
    if(!right) return false;
    headerMounted = true;
    const wrap = document.createElement('div'); wrap.className = 'aws-hcart-wrap';
    wrap.innerHTML = `<button type="button" class="aws-hcart" aria-expanded="false" aria-controls="awsMini">${ICON.bag}<span class="aws-hcart__l">Koszyk</span><span class="aws-hcart__n" data-cart-count></span></button>
      <div class="aws-mini" id="awsMini" role="region" aria-label="Mini-koszyk" hidden></div>`;
    right.insertBefore(wrap, right.querySelector('.acct-area') || null);
    const btn = wrap.querySelector('.aws-hcart'), pop = wrap.querySelector('.aws-mini');
    const sync = ()=>{
      const n = cart.count();
      wrap.querySelector('[data-cart-count]').textContent = n ? String(n) : '';
      wrap.querySelector('[data-cart-count]').hidden = !n;
      const pl = (document.documentElement.lang||'pl')==='pl', name = AW().t('cart');                             // nazwa w języku menu; polska odmiana tylko po polsku
      wrap.querySelector('.aws-hcart__l').textContent = name;
      btn.setAttribute('aria-label', !pl ? `${name}: ${n}` : n ? `${name}, ${n} ${plural(n,'sztuka','sztuki','sztuk')}` : `${name}, pusty`);
      if(!pop.hidden) pop.innerHTML = miniHTML();
    };
    const close = (focus)=>{ pop.hidden = true; btn.setAttribute('aria-expanded','false'); if(focus) btn.focus(); };
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      if(pop.hidden){ pop.innerHTML = miniHTML(); pop.hidden = false; btn.setAttribute('aria-expanded','true'); }
      else close();
    });
    document.addEventListener('click', e=>{ if(!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape' && !pop.hidden) close(true); });
    document.addEventListener('aw:cart', sync); document.addEventListener('aw:lang', sync);
    W.addEventListener('storage', e=>{ if(e.key===CART_KEY){ sync(); document.dispatchEvent(new CustomEvent('aw:cart-external')); } });
    sync();
    return true;
  }
  /* odświeża sam mini-koszyk (np. po dodaniu produktu) i na chwilę go pokazuje */
  function peekMini(){
    const pop = document.getElementById('awsMini'); const btn = document.querySelector('.aws-hcart');
    if(!pop || !btn) return;
    pop.innerHTML = miniHTML(); pop.hidden = false; btn.setAttribute('aria-expanded','true');
  }

  W.AWShop = {
    data: DATA, CATS, SELLERS, PRODUCTS, catById, ICON,
    seller, product, productsOf, sellerOf, currencyOf, sellerHref, movedHref, typeLabel, shownSeller, personOf, personHref, hasPrice,
    price, toPLN, priceOf, chosenOpts, stockOf, priceRange, minPLN, pricePlate, stockNote, plural, productsWord,
    photoSrc, photos, media, productCard, sellerStrip, shipText, isDemo, isDemoSeller, isExternal, demoTag,
    cart, lineKey, mountHeaderCart, peekMini, miniHTML,
  };

  const auto = ()=>{ if(document.body && document.body.dataset.shopCart!=='off') mountHeaderCart(); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
