/* aufguss.world, moduł sklepu (marketplace) dla design-v2: window.AWShop.
   Wymaga: ../data/shop-data.js (window.AUFGUSS_SHOP). Korzysta z window.AW (aw.js), jeśli jest załadowany
   wcześniej (flagi, linki do obiektów i profili); bez niego działa na prostych zamiennikach.
   Sam dołącza arkusz ../assets/aw-shop.css (obok tego pliku), jeśli strona go nie ma. Waluty i ich zapis: aw-currency.js (AWMoney), też dołącza się sam.

   API (skrót):
     AWShop.productCard(p, {hideSeller})          → HTML karty produktu (<a> na całą kartę)
     AWShop.media(p, {alt, index})                → kadr produktu: zdjęcie sprzedawcy, a bez niego rysunek rodzaju produktu (pole art); bon ma tabliczkę
        Używaj go wszędzie, gdzie widać produkt. Nie wstawiaj plików demo-* z assets/photos: mają po 124 px i rozmywają się w większej ramce.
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
  const SELLERS = DATA.sellers || [], PRODUCTS = DATA.products || [], CATS = DATA.categories || [];
  const CART_KEY = 'aw-shop-cart';
  const PHOTO_BASE = '../assets/photos/';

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
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ł/g,'l').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const flag = (code, label='') => AW() ? AW().flag(code, label)
    : (code ? `<img class="aw-flag" src="https://flagcdn.com/20x15/${code}.png" width="20" height="15" alt="${esc(label)}" loading="lazy">` : '');
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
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
  const typeLabel = s => s.type==='obiekt' ? 'Obiekt' : 'Saunamistrz';
  function sellerHref(s){
    s = seller(s); if(!s) return 'shop.html';
    if(s.type==='obiekt') return AW() ? AW().objectHref(s.name, s.objectId) : `object.html?id=${s.objectId}`;
    return AW() ? AW().masterHref(s.name) : `saunamaster.html?name=${encodeURIComponent(s.name)}`;
  }
  const photoSrc = name => /[\/.]/.test(name) ? name : `${PHOTO_BASE}${name}.jpg`;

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
    let st = p.stock; chosenOpts(p, sel).forEach(o=>{ if(o.stock!=null) st = Math.min(st, o.stock); }); return st;
  }
  function priceRange(p){
    const ps = (p.variants||[]).flatMap(v=>v.options.filter(o=>typeof o==='object' && o.price!=null).map(o=>o.price));
    return ps.length ? { min:Math.min(...ps), max:Math.max(...ps) } : { min:p.price, max:p.price };
  }
  const minPLN = p => toPLN(priceRange(p).min, currencyOf(p));
  function pricePlate(p, sel, opts={}){
    const cur = currencyOf(p);
    const r = priceRange(p);
    const from = !sel && r.min!==r.max;
    const amount = sel ? priceOf(p, sel) : r.min;
    return `<span class="aw-plate aw-plate--price aws-price${opts.lg?' is-lg':''}">${from?'<span class="aws-from">od</span>':''}${price(amount, cur)}</span>`
      + (cur!==M().BASE && opts.approx!==false ? `<span class="aws-approx">ok. ${price(Math.round(toPLN(amount,cur)), M().BASE)}</span>` : '');
  }
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const productsWord = n => `${n} ${plural(n,'produkt','produkty','produktów')}`;

  function stockNote(p, sel){
    const s = sellerOf(p) || { ship:{} };
    const st = stockOf(p, sel);
    if(st<=0) return { out:true, text:'Chwilowo niedostępny' };
    if(p.digital) return { text:'Bon PDF, wysyłka e-mailem' };
    if(st<=5) return { low:true, text:`Ostatnie ${st} szt., wysyłka w ${s.ship.days}` };
    return { text:`Wysyłka w ${s.ship.days}` };
  }

  /* ── Rysunki rodzajów produktów: jeden zestaw, pole 200×200, kolory z klas k (kształt), l (linia), d (detal) w aw-shop.css ── */
  const G = {
    k: d => `<path class="k" d="${d}"/>`, l: d => `<path class="l" d="${d}"/>`, d: d => `<path class="d" d="${d}"/>`,
    drop: (x, y, s=1) => `<path class="d" d="M${x} ${y}c${5*s} ${8*s} ${8*s} ${11*s} ${8*s} ${16*s}a${8*s} ${8*s} 0 0 1-${16*s} 0c0-${5*s} ${3*s}-${8*s} ${8*s}-${16*s}z"/>`,
    bottle: (x, y, w, h) => { const c = x + w/2; return `<path class="k" d="M${c-w*.2} ${y}h${w*.4}v${h*.14}c0 ${h*.1} ${w*.3} ${h*.1} ${w*.3} ${h*.24}v${h*.54}a6 6 0 0 1-6 6h-${w-12}a6 6 0 0 1-6-6v-${h*.54}c0-${h*.14} ${w*.3}-${h*.14} ${w*.3}-${h*.24}z"/><path class="d" d="M${c-w*.26} ${y-h*.12}h${w*.52}v${h*.12}h-${w*.52}z"/><path class="l" d="M${x} ${y+h*.5}h${w}M${x} ${y+h*.8}h${w}"/>`; },
    fan: d => `<path class="k" d="M100 150L32 96a88 88 0 0 1 136 0z"/><path class="l" d="M100 150L50 78M100 150L74 66M100 150V62M100 150l26-84M100 150l50-72"/>${d}`,
  };
  const ART = {
    recznik: G.k('M60 44h80v112H60z') + G.d('M60 126h80v10H60z') + G.l('M40 44h120M60 116h80M66 156v8M78 156v8M90 156v8M102 156v8M114 156v8M126 156v8M134 156v8'),
    kilt: G.k('M58 56h84l16 92H42z') + G.d('M57 56h86l3 16H54z') + G.l('M112 72l8 76M74 92h24v24H72z'),
    bluza: G.k('M74 58c8-20 44-20 52 0l26 14 14 66-20 5-10-41v56H64v-56l-10 41-20-5 14-66z') + G.d('M74 58c4 18 18 26 26 26s22-8 26-26c-8-20-44-20-52 0z') + G.l('M76 118h48l8 26H68zM92 82v18M108 82v18'),
    koszulka: G.k('M76 50c8 14 40 14 48 0l36 20-12 32-14-6v64H66V96l-14 6-12-32z') + G.d('M76 50c8 14 40 14 48 0l-6-3c-6 9-30 9-36 0z') + G.l('M84 92h32M88 102h24'),
    szlafrok: G.k('M82 38h36l30 20 10 66-20 4-6-30v68H68V98l-6 30-20-4 10-66z') + G.l('M82 38l18 50 18-50M100 88v78') + G.d('M68 102h64v10H68zM102 112h8l4 28h-8z'),
    ponczo: G.k('M72 76l-36 74h128l-36-74z') + G.k('M66 84c0-30 14-50 34-50s34 20 34 50c-10 10-22 14-34 14s-24-4-34-14z') + G.d('M82 78c0-18 8-28 18-28s18 10 18 28c-5 6-11 9-18 9s-13-3-18-9z') + G.l('M42 138h116M94 98v16M106 98v16'),
    czapka: G.k('M54 128c2-50 22-84 46-84s44 34 46 84z') + G.d('M40 126h120a8 8 0 0 1 0 18H40a8 8 0 0 1 0-18z') + G.l('M100 44v-8M84 126c0-34 6-60 16-82M116 126c0-34-6-60-16-82'),
    olejek: G.bottle(70, 56, 60, 100) + G.drop(150, 60),
    olejki: G.bottle(30, 84, 40, 68) + G.bottle(80, 68, 40, 84) + G.bottle(130, 84, 40, 68),
    peeling: G.k('M56 82h88v62a10 10 0 0 1-10 10H66a10 10 0 0 1-10-10z') + G.d('M50 62h100v20H50z') + G.l('M56 104h88M56 132h88M88 118h24'),
    wiadro: G.k('M52 78h96l-10 78H62z') + G.d('M54 94h92l-2 10H56zM60 136h80l-2 10H62z') + G.l('M56 78c0-50 88-50 88 0M76 78l4 78M100 78v78M124 78l-4 78M120 78l36-46M150 26l12 10'),
    chochla: G.k('M46 116h56c0 26-10 40-28 40s-28-14-28-40z') + G.d('M96 110L152 38l8 6-54 76z') + G.l('M40 116h68M56 130h36'),
    wachlarz: G.fan(G.d('M100 158a8 8 0 1 0 0-16 8 8 0 0 0 0 16z')),
    'wachlarz-raczka': G.k('M100 122c-34 0-54-18-54-46s24-44 54-44 54 16 54 44-20 46-54 46z') + G.d('M94 122h12v46H94z') + G.l('M100 122V46M100 122C80 104 70 82 70 58M100 122c20-18 30-40 30-64'),
    klepsydra: G.k('M68 52h64c0 28-22 34-22 48s22 20 22 48H68c0-28 22-34 22-48S68 80 68 52z') + G.d('M56 40h88v12H56zM56 148h88v12H56zM80 148c2-14 12-20 20-20s18 6 20 20z') + G.l('M62 52v96M138 52v96M100 104v18'),
  };
  // sprzedawca wgrywa zdjęcie: ścieżka albo adres. Pliki demo-* to stare zdjęcia poglądowe, za małe do pokazywania
  const ownPhotos = p => (p.photos||[]).filter(n=>n && !/(^|\/)demo-/.test(n));

  /* ── Komponenty HTML ── */
  function media(p, opts={}){
    const ph = ownPhotos(p)[opts.index||0], art = !ph && !p.digital && ART[p.art];
    if(ph) return `<span class="aws-media"><img src="${esc(photoSrc(ph))}" alt="${esc(opts.alt||'')}" loading="lazy"></span>`;
    if(art) return `<span class="aws-media is-art"${opts.alt ? ` role="img" aria-label="${esc(opts.alt)}"` : ''}><svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${art}</svg></span>`;
    const s = sellerOf(p);   // bon albo produkt bez rysunku: neutralna tabliczka z nazwą
    return `<span class="aws-media is-voucher"><span class="aws-voucher"><span class="aws-voucher__k${p.digital?'':' is-name'}">${p.digital ? 'Bon' : esc(p.name)}</span><span class="aws-voucher__s">${esc(s?s.name:'')}</span></span></span>`;
  }
  // podpis „Przykład”: wszystkie produkty są na razie wymyślone; prawdziwy produkt dostanie real:true
  const isDemo = p => !p.real;
  const demoTag = () => AW() && AW().demoTag ? AW().demoTag() : '<span class="aw-demo">Przykład</span>';
  function productCard(p, opts={}){
    if(typeof p==='string') p = product(p);
    if(!p) return '';
    const s = sellerOf(p) || {};
    const note = stockNote(p);
    return `<a class="aws-card${note.out?' is-out':''}" href="product.html?id=${encodeURIComponent(p.id)}">
      ${media(p)}
      <span class="aws-card__body">
        <span class="aws-card__name">${esc(p.name)}</span>
        ${opts.hideSeller ? '' : `<span class="aws-card__seller">${flag(s.flag,'')}<span>${esc(s.name)}</span></span>`}
        <span class="aws-card__price">${pricePlate(p)}</span>
        <span class="aws-card__meta${note.out?' is-out':''}">${esc(note.text)}</span>
      </span>
    </a>`;
  }
  let stripSeq = 0;
  function sellerStrip(key, opts={}){
    const s = seller(key); if(!s) return '';
    const total = productsOf(s.id).length;
    const all = productsOf(s.id).filter(p=>p.id!==opts.exclude);
    if(!all.length) return '';
    const limit = opts.limit || 4, lv = Math.min(Math.max(opts.level||2, 2), 4);
    const title = opts.title || (s.type==='obiekt' ? 'Sklep obiektu' : 'Kolekcja saunamistrza');
    const hid = `aws-strip-${s.id}-${++stripSeq}`;
    const cur = `ceny ${M().words(curOfSeller(s))}`;
    const sub = opts.sub!=null ? opts.sub : `${productsWord(total)}, ${cur}, wysyłka w ${s.ship.days}`;
    const more = opts.more!==false ? `<a class="aw-link" href="shop.html?seller=${encodeURIComponent(s.id)}">Wszystkie produkty (${total})</a>` : '';
    return `<section class="aws-strip" aria-labelledby="${hid}" data-seller="${esc(s.id)}">
      <div class="aw-head">
        <div><h${lv} class="aw-display-l" id="${hid}">${esc(title)}</h${lv}><div class="aw-head__sub">${esc(sub)}${all.some(isDemo) ? ` ${demoTag()}` : ''}</div></div>
        ${more}
      </div>
      <div class="aws-grid">${all.slice(0, limit).map(p=>productCard(p, { hideSeller: opts.hideSeller!==false })).join('')}</div>
    </section>`;
  }

  /* ── Koszyk (localStorage, podział na sprzedawców) ── */
  const lineKey = (id, variant) => id + '|' + Object.entries(variant||{}).map(([k,v])=>`${k}=${v}`).join(';');
  function read(){
    try{ const a = JSON.parse(localStorage.getItem(CART_KEY)||'[]'); return Array.isArray(a) ? a.filter(l=>l && productById[l.id] && l.qty>0) : []; }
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
      const p = product(id); if(!p) return null;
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
        return `<li><a href="product.html?id=${encodeURIComponent(l.id)}"><span class="aws-mini__n">${esc(l.product.name)}</span><span class="aws-mini__v">${l.qty} szt.${l.variantText?`, ${esc(l.variantText)}`:''}</span></a><span class="aws-mini__p">${price(l.total, l.currency)}</span></li>`;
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
      btn.setAttribute('aria-label', n ? `Koszyk, ${n} ${plural(n,'sztuka','sztuki','sztuk')}` : 'Koszyk, pusty');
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
    document.addEventListener('aw:cart', sync);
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
    seller, product, productsOf, sellerOf, currencyOf, sellerHref, typeLabel,
    price, toPLN, priceOf, stockOf, priceRange, minPLN, pricePlate, stockNote, plural, productsWord,
    photoSrc, ownPhotos, media, productCard, sellerStrip, isDemo, demoTag,
    cart, lineKey, mountHeaderCart, peekMini, miniHTML,
  };

  const auto = ()=>{ if(document.body && document.body.dataset.shopCart!=='off') mountHeaderCart(); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
