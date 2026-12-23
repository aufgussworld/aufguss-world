/* aufguss.world, moduł sklepu (marketplace) dla design-v2: window.AWShop.
   Wymaga: ../data/shop-data.js (window.AUFGUSS_SHOP), a zaraz po nim ../data/shop-brands-data.js (kolekcje marek, dopisują się do tych samych danych). Korzysta z window.AW (aw.js), jeśli jest załadowany
   wcześniej (flagi, linki do obiektów i profili); bez niego działa na prostych zamiennikach.
   Sam dołącza arkusz ../assets/aw-shop.css (obok tego pliku), jeśli strona go nie ma. Waluty i ich zapis: aw-currency.js (AWMoney), też dołącza się sam.

   API (skrót):
     AWShop.productCard(p, {hideSeller, want})    → HTML karty produktu (<a> na całą kartę); want = wybrane filtry: karta pokazuje cenę, zdjęcie i adres pasującego wariantu
        Karta nie mówi, gdzie się kupuje (to jedno zdanie stoi nad listą albo w nagłówku sekcji), tylko o wyjątkach: brak, ostatnie sztuki, tylko na miejscu, własny stockNote. Dlatego hideWhere niczego już nie zmienia.
     AWShop.media(p, {alt, index, full, tag})          → kadr produktu: zdjęcie (photos), a bez niego tabliczka z nazwą. full: duży kadr na stronę produktu, bez niego kwadrat 800 px
        Używaj go wszędzie, gdzie widać produkt. Produktów nie rysujemy.
     AWShop.photos(p)                             → [{ n, cap, alt }]
     AWShop.rows(p) / matchRows(p, want)          → wszystkie wersje produktu [{ i, sel, price, ok, photo, link, f, scents, onsite }] i te, które pasują do filtrów (cena, zapach, rozmiar, dostępność)
     AWShop.linkOf(p, sel)                        → adres wybranego wariantu w sklepie sprzedawcy
     AWShop.isExternal(p)                         → produkt kupuje się w sklepie obiektu albo marki (link), nie trafia do koszyka portalu
     AWShop.isBrand(x)                            → sprzedawca (albo sprzedawca produktu) jest marką (type:'marka')
     AWShop.salesMode() / setSalesMode('link'|'cart') → pokaz sprzedaży marek: w sklepie marki (domyślnie) albo w koszyku portalu; pamięta przeglądarka ('aw-shop-sales')
     AWShop.shopHref(s)                           → adres listy albo kolekcji sprzedawcy (marka: shop.html?marka=<id>)
     AWShop.hasPrice(p) / asksPrice(p) / noPriceText(p) → produkt bez ceny ma price:null i nic więcej. Tekst zależy od marki: ask:true (przy marce albo produkcie) = „Cena na zapytanie”,
        bez ask = „Marka nie podaje ceny”. Taki produkt stoi na końcu sortowania po cenie, nie wchodzi do filtra ceny ani do koszyka. Nie sprawdzaj p.price na stronach.
     AWShop.shownSeller(s)                        → nazwa sprzedawcy do pokazania (nazwisko saunamistrza w pisowni z profilu); s.series = nazwa jego własnej serii
     AWShop.isMasters(s) / ofType(s, typ)         → rzeczy saunamistrza (także jego marka) / czy sprzedawca należy do typu z filtra „Kto sprzedaje”
     AWShop.personOf(s) / personHref(s)           → właściciel marki (type:'marka', person:'slug') jako osoba z portalu i adres jego profilu
     AWShop.movedHref(id)                         → nowy adres dawnego sprzedawcy albo produktu, którego już nie ma: dział na profilu (madeToOrder.was) albo kolekcja marki (was przy sprzedawcy); inaczej ''
     AWShop.sellerStrip(key, {title, limit, level, sub, exclude, more, prefer}) → HTML sekcji „Sklep obiektu" / „Kolekcja saunamistrza"
        key: id sprzedawcy ('satama'), id obiektu z objects-data (55 albo '55'), nazwa obiektu, marki lub nazwisko saunamistrza (gdy ma własną markę, trafi na jej kolekcję).
        Zwraca '' gdy sprzedawca nie ma produktów (można wstawiać bez warunku).
     AWShop.cart.add(id, variant, qty) / setQty(key, qty) / remove(key) / clear() / count() / lines() / bySeller() / totals()
        totals() → { sums:[['PLN',268],['CZK',1250]], shipping:{…}, items, sellers, approxPLN, text }: osobna suma na każdą walutę
        Koszyk w localStorage 'aw-shop-cart'; każda zmiana wysyła zdarzenie document 'aw:cart'.
     Na stronach sklepu (body data-page="shop") moduł sam dokłada cienki pasek „Wersja pokazowa” z przełącznikiem podglądu i pozycję „Sklep” w dolnym pasku telefonu.
     AWShop.mountHeaderCart()                      → przycisk koszyka z licznikiem i mini-koszykiem w nagłówku (robi się sam).
     AWShop.seller(key), product(id), productsOf(key), price(amount, cur), priceOf(p, sel), stockOf(p, sel), sellerHref(s) */
(function(){
  'use strict';
  const W = window;
  const DATA = W.AUFGUSS_SHOP || { categories:[], sellers:[], products:[] };
  const SELLERS = DATA.sellers || [], PRODUCTS = DATA.products || [], CATS = DATA.categories || [];
  /* Zwykły sklep pokazuje tylko prawdziwe produkty. Wymyślone sklepy i rzeczy (fake, bez real:true) widać wyłącznie w podglądzie z przykładami
     (?preview=community, wybór w localStorage aw_preview; ten sam przełącznik co grupy i komentarze w aw.js). */
  const SAMPLES = W.AW && W.AW.preview ? !!W.AW.preview.samples : (() => { try{ return new URLSearchParams(location.search).get('preview')==='community' || localStorage.getItem('aw_preview')==='community'; }catch(e){ return false; } })();
  if(!SAMPLES){
    for(let i = PRODUCTS.length-1; i>=0; i--) if(!PRODUCTS[i].real) PRODUCTS.splice(i, 1);
    for(let i = SELLERS.length-1; i>=0; i--) if(SELLERS[i].fake) SELLERS.splice(i, 1);
  }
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
  const ALIAS = {};   // dawne id i nazwisko właściciela prowadzą do jego marki
  SELLERS.forEach(s=>(s.aliases||[]).forEach(a=>{ ALIAS[norm(a)] = s; ALIAS[a] = s; }));
  const isBrand = x => { const s = x && x.seller ? sellerById[x.seller] : x; return !!s && s.type==='marka'; };
  const SALES_KEY = 'aw-shop-sales';
  const salesMode = () => { try{ return localStorage.getItem(SALES_KEY)==='cart' ? 'cart' : 'link'; }catch(e){ return 'link'; } };
  const setSalesMode = m => { try{ m==='cart' ? localStorage.setItem(SALES_KEY, 'cart') : localStorage.removeItem(SALES_KEY); }catch(e){} document.dispatchEvent(new CustomEvent('aw:sales', { detail:m })); };
  // ?sprzedaz=koszyk albo ?sprzedaz=sklep: ten sam wybór z adresu (telefon nie pokazuje przełącznika podglądu)
  { const m = new URLSearchParams(location.search).get('sprzedaz'); if(m) setSalesMode(m==='koszyk' ? 'cart' : 'link'); }
  function seller(key){
    if(key==null || key==='') return null;
    if(typeof key==='object') return key.id && sellerById[key.id] ? sellerById[key.id] : null;
    const k = String(key);
    if(sellerById[k]) return sellerById[k];
    if(/^\d+$/.test(k)) return SELLERS.find(s=>s.objectId===+k) || null;
    const n = norm(k);
    if(ALIAS[k] || ALIAS[n]) return ALIAS[k] || ALIAS[n];
    let hit = SELLERS.find(s=>norm(s.name)===n || (s.series && norm(s.series)===n));
    if(!hit && AW() && AW().findObject){ const o = AW().findObject(k); if(o) hit = SELLERS.find(s=>s.objectId===o.id); }
    if(!hit) hit = SELLERS.find(s=>s.type==='obiekt' && n.length>=4 && (norm(s.name).startsWith(n) || n.startsWith(norm(s.name))));
    return hit || null;
  }
  const product = id => productById[id] || null;
  const productsOf = key => { const s = seller(key); return s ? PRODUCTS.filter(p=>p.seller===s.id) : []; };
  const sellerOf = p => sellerById[p.seller] || null;
  const curOfSeller = s => s ? (s.currency || M().ofCountry(s.country)) : M().BASE;
  const currencyOf = p => curOfSeller(sellerOf(p));
  const typeLabel = s => s.typeName || ({ marka:'Marka', obiekt:'Obiekt' })[s.type] || 'Saunamistrz';   // typeName: forma żeńska, gdy jest w nazwie sprzedawcy
  const shopHref = s => `shop.html?${s.type==='marka' ? 'marka' : 'seller'}=${encodeURIComponent(s.id)}`;
  const slugOf = n => norm(n).replace(/ /g,'-');
  const profileHref = name => AW() ? AW().masterHref(name) : `saunamaster.html?name=${encodeURIComponent(name)}`;
  const personOf = s => s && s.person ? Object.values(W.AUFGUSS_PEOPLE||{}).flat().find(p=>slugOf(p.name)===s.person) || null : null;
  const personHref = s => { const p = personOf(s); return p ? profileHref(p.name) : ''; };
  const shownSeller = s => s && s.type==='saunamistrz' && !s.fake && AW() && AW().shownName ? AW().shownName(s.name) : (s||{}).name || '';
  /* dawny adres: rzecz robiona na zamówienie ma dział na profilu, a wymyślone produkty osoby z prawdziwą marką ustąpiły jej kolekcji */
  function movedHref(key){
    const k = String(key||''); if(!k) return '';
    const made = Object.entries(W.AUFGUSS_PROFILES||{}).find(([, x]) => x.madeToOrder && (x.madeToOrder.was||[]).includes(k)); if(made) return `${profileHref(made[0])}#kolekcja`;
    const s = SELLERS.find(x=>(x.was||[]).includes(k)); return s ? shopHref(s) : '';
  }
  function sellerHref(s){
    s = seller(s); if(!s) return 'shop.html';
    if(s.type==='marka' || s.fake) return shopHref(s);     // przykład z nazwą zmyśloną nie ma karty ani profilu
    if(s.type==='obiekt') return AW() ? AW().objectHref(s.name, s.objectId) : `object.html?id=${s.objectId}`;
    return profileHref(s.name);
  }
  const photoSrc = (name, full) => /^brands\//.test(name) ? `../assets/${name}${full ? '' : '-s'}.webp` : /^\.\.\/assets\/people\/.+\.webp$/.test(name) ? (full ? name : name.replace(/\.webp$/, '-s.webp')) : /[\/.]/.test(name) ? name : `${PHOTO_BASE}${name}${full ? '' : '-s'}.webp`;
  const photos = p => (p.photos||[]).filter(Boolean).map(x=>typeof x==='string' ? { n:x } : x);
  const isExternal = p => !!p.link && !(isBrand(p) && hasPrice(p) && salesMode()==='cart');

  /* ── Ceny ── */
  const price = (amount, cur) => M().fmt(amount, cur);
  const toPLN = (amount, cur) => M().toBase(amount, cur);      // kurs poglądowy: filtr ceny, sortowanie, dopisek „ok. … zł”
  const optLabel = o => typeof o==='string' ? o : o.label;
  function chosenOpts(p, sel={}){
    return (p.variants||[]).map(v=>{ const o = v.options.find(x=>optLabel(x)===sel[v.name]); return o && typeof o==='object' ? o : null; }).filter(Boolean);
  }
  // kilka cech naraz: cena i dostępność należą do całego zestawu (combos: [[indeksy opcji], cena, 1|0])
  function comboOf(p, sel){
    if(!p.combos || !sel) return null;
    const ix = p.variants.map(v=>v.options.findIndex(o=>optLabel(o)===sel[v.name]));
    return p.combos.find(c=>c[0].every((x,i)=>x===ix[i])) || [ix, null, 0];
  }
  function priceOf(p, sel){
    const c = comboOf(p, sel); if(c) return c[1]!=null ? c[1] : p.price;
    let pr = p.price; chosenOpts(p, sel).forEach(o=>{ if(o.price!=null) pr = o.price; }); return pr;
  }
  function stockOf(p, sel){
    const c = comboOf(p, sel); if(c && !c[2]) return 0;
    let st = p.stock==null ? Infinity : p.stock; chosenOpts(p, sel).forEach(o=>{ if(o.stock!=null) st = Math.min(st, o.stock); }); return st;
  }
  // „od” na karcie to cena, za którą da się coś kupić: warianty, których brak, liczą się tylko wtedy, gdy brakuje wszystkich
  function priceRange(p){
    const all = p.combos ? p.combos.filter(c=>c[1]!=null).map(c=>[c[1], c[2]]) : (p.variants||[]).flatMap(v=>v.options.filter(o=>typeof o==='object' && o.price!=null).map(o=>[o.price, o.stock==null || o.stock>0])), live = all.filter(x=>x[1]);
    const ps = (live.length ? live : all).map(x=>x[0]);
    return ps.length ? { min:Math.min(...ps), max:Math.max(...ps) } : { min:p.price, max:p.priceTo||p.priceMax||p.price };
  }
  // bez ceny: price:null. Tekst jest jeden na sklep i zależy tylko od tego, czy marka wycenia na zapytanie (ask)
  function hasPrice(p){ return priceRange(p).min!=null; }
  const asksPrice = p => !hasPrice(p) && !!(p.ask || (sellerOf(p)||{}).ask);
  const noPriceText = p => asksPrice(p) ? 'Cena na zapytanie' : `${(sellerOf(p)||{}).type==='obiekt' ? 'Obiekt' : 'Marka'} nie podaje ceny`;
  // kupujący widzi wszędzie cenę z VAT, w euro i w złotych; kwota netto ze sklepu marki stoi obok jako dopisek
  const gross = (amount, s) => s && s.net && amount!=null ? Math.round(amount*(100 + (s.vat||0)))/100 : amount;
  const plnOf = (p, amount) => toPLN(gross(amount, sellerOf(p)), currencyOf(p));
  const minPLN = p => hasPrice(p) ? plnOf(p, priceRange(p).min) : null;
  // opts.row = wersja pasująca do filtrów, opts.from = czy pasuje kilka cen
  function pricePlate(p, sel, opts={}){
    if(!hasPrice(p)) return `<span class="aws-ask${opts.lg?' is-lg':''}">${noPriceText(p)}</span>`;
    const cur = currencyOf(p), s = sellerOf(p);
    const r = priceRange(p);
    const from = opts.row ? opts.from : r.min!==r.max && (!sel || !!p.priceTo);   // priceTo: dokładną cenę ustala wybór w sklepie obiektu
    const amount = opts.row ? opts.row.price : sel ? priceOf(p, sel) : r.min;
    const net = s && s.net, side = [cur!==M().BASE ? `<span>ok. ${price(Math.round(plnOf(p, amount)), M().BASE)}</span>` : '', net ? `<span class="aws-net">netto ${price(amount, cur)}</span>` : ''].filter(Boolean);
    return `<span class="aw-plate aw-plate--price aws-price${opts.lg?' is-lg':''}">${from?'<span class="aws-from">od</span>':''}${price(gross(amount, s), cur)}</span>`
      + (side.length ? `<span class="aws-approx">${side.join(' ')}</span>` : '');
  }

  /* ── Wersje produktu: każdy zestaw wariantów z ceną, dostępnością, zdjęciem i adresem ── */
  const ROWS = {};
  function rows(p){
    if(ROWS[p.id]) return ROWS[p.id];
    const vs = p.variants||[], st0 = p.stock==null ? Infinity : p.stock;
    const mk = (ix, c) => {
      const os = ix.map((x,k)=>vs[k].options[x]), ob = os.filter(o=>typeof o==='object'), get = k => (ob.find(o=>o[k]!=null)||{})[k];
      const sel = Object.fromEntries(vs.map((v,k)=>[v.name, optLabel(os[k])]));
      return { sel, price:c ? (c[1]!=null ? c[1] : p.price) : priceOf(p, sel), ok:st0>0 && (c ? !!c[2] : stockOf(p, sel)>0), photo:c && c[3]!=null ? c[3] : get('photo'), link:(c && c[4]) || get('link') || p.link,
        f:Object.assign({}, p.f, ...ob.map(o=>o.f), c && c[5]), scents:ob.flatMap(o=>o.scents||[]), onsite:get('onsite') };
    };
    let out;
    if(p.combos) out = p.combos.map(c=>mk(c[0], c));
    else if(vs.length && !vs.some(v=>v.swatches) && vs.reduce((n,v)=>n*v.options.length, 1)<=200) out = vs.reduce((acc,v)=>acc.flatMap(a=>v.options.map((o,i)=>[...a, i])), [[]]).map(ix=>mk(ix));
    else out = [{ sel:null, price:p.price, ok:stockOf(p)>0, link:p.link, f:p.f||{}, scents:[] }];
    return ROWS[p.id] = out.map((r,i)=>({ ...r, i }));
  }
  // want: { scents:Set, f:{ s:Set, g:Set, o:Set }, min, max (w złotych, z VAT), avail }
  function matchRows(p, want){
    const all = rows(p); if(!want) return all;
    const sc = want.scents && want.scents.size ? want.scents : null, own = all.some(r=>r.scents.length), F = Object.entries(want.f||{}).filter(([,set])=>set.size);
    const lo = want.min==='' || want.min==null ? null : +want.min, hi = want.max==='' || want.max==null ? null : +want.max;
    if(sc && !(p.scents||[]).some(x=>sc.has(x))) return [];
    if((lo!=null || hi!=null) && !hasPrice(p)) return [];       // bez ceny nie wiemy, czy mieści się w zakresie
    return all.filter(r=>{
      if(sc && own && !r.scents.some(x=>sc.has(x))) return false;
      if(!F.every(([k,set])=>set.has(r.f[k]))) return false;
      if(lo!=null || hi!=null){ const a = Math.round(plnOf(p, r.price)), b = !p.variants && (p.priceTo||p.priceMax) ? Math.round(plnOf(p, p.priceTo||p.priceMax)) : a; if((lo!=null && b<lo) || (hi!=null && a>hi)) return false; }
      return !want.avail || r.ok;
    });
  }
  // zdjęcie wybranej wersji: { index, exact }; exact:false = sprzedawca pokazuje na zdjęciach tylko inne wersje
  function photoFor(p, sel){
    if(!sel || !(p.variants||[]).length) return { index:0, exact:true };
    const c = comboOf(p, sel); if(c && c[3]!=null) return { index:c[3], exact:true };
    const own = p.variants.filter(v=>v.options.some(o=>o.photo!=null)), hit = chosenOpts(p, sel).find(o=>o.photo!=null);
    return { index:hit ? hit.photo : 0, exact:!own.length || !!hit };
  }
  function linkOf(p, sel){
    const c = comboOf(p, sel); if(c && c[4]) return c[4];
    const o = chosenOpts(p, sel||{}).find(x=>x.link); return o ? o.link : p.link;
  }
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const productsWord = n => `${n} ${plural(n,'produkt','produkty','produktów')}`;

  function stockNote(p, sel){
    const s = sellerOf(p) || { ship:{} };
    const st = stockOf(p, sel);
    if(st<=0) return { out:true, text:'Chwilowo niedostępny' };
    if(p.stockNote) return { own:true, text:p.stockNote };       // np. sklep marki w przebudowie: jedyna notka, którą pokazuje karta
    if(isBrand(s)) return { text:!hasPrice(p) ? 'Zamówisz u marki' : !isExternal(p) ? 'Kupisz w koszyku portalu' : 'Kupisz w sklepie marki' };
    if(isExternal(p)) return { text:s.type==='obiekt' ? 'Kupisz w sklepie obiektu' : 'Kupisz w sklepie marki' };
    if(p.digital) return { text:'Bon PDF, wysyłka e-mailem' };
    if(st<=5) return { low:true, text:`Ostatnie ${st} szt., wysyłka w ${s.ship.days}` };
    return { text:`Wysyłka w ${s.ship.days}` };
  }

  /* ── Komponenty HTML ── */
  function media(p, opts={}){
    const ph = photos(p)[opts.index||0], tag = opts.tag && MIXED && isDemo(p) ? demoTag() : '';   // tag: znak „Przykład” w rogu kadru
    if(ph) return `<span class="aws-media${ph.pack ? ' is-pack' : ''}${opts.cls ? ' '+opts.cls : ''}"><img src="${esc(photoSrc(ph.n, opts.full))}" alt="${esc(opts.alt||'')}" loading="lazy">${tag}</span>`;
    const s = sellerOf(p);   // bez zdjęcia: tabliczka z nazwą, nigdy rysunek
    return `<span class="aws-media is-voucher"><span class="aws-voucher"><span class="aws-voucher__k${p.digital?'':' is-name'}">${p.digital ? 'Bon' : esc(p.name)}</span><span class="aws-voucher__s">${esc(shownSeller(s))}</span></span>${tag}</span>`;
  }
  // podpis „Przykład”: produkty wymyślone; prawdziwe mają real:true
  const isDemo = p => !p.real;
  // rzeczy saunamistrzów: sprzedawca-saunamistrz albo marka, którą prowadzi (person); marka zostaje przy tym marką
  const isMasters = s => !!s && (s.type==='saunamistrz' || !!s.person);
  const ofType = (s, t) => t==='saunamistrz' ? isMasters(s) : !!s && s.type===t;
  const isDemoSeller = s => !PRODUCTS.some(p=>p.seller===s.id && p.real);
  const demoTag = () => AW() && AW().demoTag ? AW().demoTag() : '<span class="aw-demo">Przykład</span>';
  const MIXED = PRODUCTS.some(p=>p.real) && PRODUCTS.some(isDemo);   // obok prawdziwych produktów każdy przykładowy ma własny podpis
  function productCard(p, opts={}){
    if(typeof p==='string') p = product(p);
    if(!p) return '';
    const s = sellerOf(p) || {};
    // przy włączonych filtrach karta pokazuje wersję, która do nich pasuje, i do niej prowadzi
    const all = rows(p), hit = opts.want ? matchRows(p, opts.want) : all, cut = hit.length>0 && hit.length<all.length, live = hit.filter(r=>r.ok), pool = live.length ? live : hit;
    const best = cut ? pool.reduce((a,b)=>b.price<a.price ? b : a, pool[0]) : null, from = cut && new Set(pool.map(r=>r.price)).size>1;
    const note = stockNote(p), out = cut ? !live.length : note.out, onsite = cut && best.onsite, up = t => t.charAt(0).toUpperCase()+t.slice(1);
    const which = cut ? Object.keys(best.sel).filter(k=>pool.every(r=>r.sel[k]===best.sel[k]) && all.some(r=>r.sel[k]!==best.sel[k])).map(k=>best.sel[k]).join(', ') : '';
    const meta = [out ? '<span class="is-out">Chwilowo niedostępny</span>' : onsite ? '<span class="is-out">Tylko na miejscu</span>' : note.low || note.own ? `<span>${esc(note.text)}</span>` : '', p.useNote ? `<span>${esc(up(p.useNote))}</span>` : ''].filter(Boolean);
    return `<a class="aws-card${out?' is-out':''}" href="product.html?id=${encodeURIComponent(p.id)}${best ? `&w=${best.i}` : ''}">
      ${media(p, { tag:true, index:best && best.photo!=null ? best.photo : 0 })}
      <span class="aws-card__body">
        ${opts.hideSeller ? '' : `<span class="aws-card__seller${isBrand(s) ? ' is-brand' : ''}">${flag(s.flag,'')}<span>${esc(shownSeller(s))}</span></span>`}
        <span class="aws-card__name">${sizeKept(esc(p.name))}${[which, p.sub, p.cardNote].filter(Boolean).map(t=>`<span class="aws-card__sub">${esc(t)}</span>`).join('')}</span>
        <span class="aws-card__price">${pricePlate(p, null, best ? { row:best, from } : {})}</span>
        <span class="aws-card__meta">${meta.join('')}</span>
      </span>
    </a>`;
  }
  const shipText = s => isBrand(s) ? (s.ask ? `zamówienie na stronie ${s.site}` : `zakup w sklepie ${s.site}`) : s.site ? `zakup na stronie ${s.site}` : `wysyłka w ${s.ship.days}`;
  let stripSeq = 0;
  function sellerStrip(key, opts={}){
    const s = seller(key); if(!s || (s.fake && key!==s.id)) return '';   // wymyślonego sklepu nie pokazujemy na karcie prawdziwego obiektu ani na profilu prawdziwej osoby
    const total = productsOf(s.id).length;
    const all = productsOf(s.id).filter(p=>p.id!==opts.exclude);
    if(!all.length) return '';
    if(opts.prefer) all.sort((a,b)=>!!opts.prefer(b)-!!opts.prefer(a));   // np. najpierw ta sama linia marki
    const limit = opts.limit || 4, lv = Math.min(Math.max(opts.level||2, 2), 4);
    const title = opts.title || (s.type==='obiekt' ? 'Sklep obiektu' : isBrand(s) ? `Kolekcja marki ${s.name}` : s.series || 'Kolekcja saunamistrza');
    const hid = `aws-strip-${s.id}-${++stripSeq}`;
    const cur = s.ask ? 'ceny na zapytanie' : !all.some(hasPrice) ? noPriceText(all[0]).toLowerCase() : `ceny ${M().words(curOfSeller(s))}${s.net ? ' z VAT' : ''}`;
    const sub = opts.sub!=null ? opts.sub : `${productsWord(total)}, ${cur}, ${shipText(s)}`;
    const more = opts.more!==false ? `<a class="aw-link" href="${shopHref(s)}">${isBrand(s) ? 'Cała kolekcja' : 'Wszystkie produkty'} (${total})</a>` : '';
    return `<section class="aws-strip" aria-labelledby="${hid}" data-seller="${esc(s.id)}">
      <div class="aw-head">
        <div><h${lv} class="aw-display-l" id="${hid}">${esc(title)}</h${lv}><div class="aw-head__sub">${esc(sub)}${all.some(isDemo) && !MIXED ? ` ${demoTag()}` : ''}</div></div>
        ${more}
      </div>
      <div class="aws-grid">${all.slice(0, limit).map(p=>productCard(p, { hideSeller: opts.hideSeller!==false })).join('')}</div>
    </section>`;
  }

  /* ── Koszyk (localStorage, podział na sprzedawców) ── */
  const MAX = 99, capped = n => Math.min(n, MAX);   // marki nie podają zapasu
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
      const max = capped(stockOf(p, variant)); if(max<=0) return null;
      const list = read(), key = lineKey(id, variant);
      let l = list.find(x=>x.key===key);
      if(l) l.qty = Math.min(max, l.qty + qty); else { l = { key, id, variant, qty:Math.min(max, qty) }; list.push(l); }
      write(list); return l;
    },
    setQty(key, qty){
      const list = read(); const l = list.find(x=>x.key===key); if(!l) return;
      const max = capped(stockOf(product(l.id), l.variant));
      l.qty = Math.max(0, Math.min(max, Math.round(qty)||0));
      write(list.filter(x=>x.qty>0));
    },
    remove(key){ write(read().filter(x=>x.key!==key)); },
    clear(){ write([]); },
    count(){ return read().reduce((s,l)=>s+l.qty,0); },
    lines(){
      return read().map(l=>{
        const p = product(l.id), s = sellerOf(p), unit = gross(priceOf(p, l.variant), s);   // z VAT, jak na karcie produktu
        return { ...l, product:p, seller:s, unit, total:unit*l.qty, currency:curOfSeller(s), max:capped(stockOf(p, l.variant)),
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
        g.shipUnknown = g.physical && !g.seller.ship;     // koszt dostawy marki zależy od kraju i paczki: nie zgadujemy
        g.shipping = !g.physical ? 0 : (ship.free && g.subtotal>=ship.free ? 0 : (ship.cost||0));
        g.missing = g.physical && ship.free && g.subtotal<ship.free ? ship.free - g.subtotal : 0;
        g.total = g.subtotal + g.shipping;
        g.count = g.lines.reduce((s,l)=>s+l.qty,0);
      });
      return groups;
    },
    totals(){
      const t = { items:0, sellers:0, shipping:{}, shipUnknown:false, net:false }, by = {};
      cart.bySeller().forEach(g=>{
        by[g.currency] = (by[g.currency]||0) + g.total; t.shipping[g.currency] = (t.shipping[g.currency]||0) + g.shipping;
        t.items += g.count; t.sellers++; t.shipUnknown = t.shipUnknown || g.shipUnknown; t.net = t.net || !!g.seller.net;
      });
      t.sums = M().inOrder(by);
      t.approxPLN = cart.bySeller().reduce((s,g)=>s + toPLN(g.total, g.currency), 0);
      t.text = t.sums.map(([c,v])=>price(v, c)).join(' + ') || price(0);
      return t;
    },
  };

  /* ── Mini-koszyk w nagłówku ── */
  function miniHTML(){
    const groups = cart.bySeller();
    if(!groups.length) return `<p class="aws-mini__empty">Koszyk jest pusty</p><a class="aw-btn aw-btn--secondary aws-mini__btn" href="shop.html">Przejdź do sklepu</a>`;
    const t = cart.totals();
    let shown = 0;
    const body = groups.map(g=>{
      const rows = g.lines.map(l=>{
        if(shown>=5) return ''; shown++;
        return `<li><a href="product.html?id=${encodeURIComponent(l.id)}"><span class="aws-mini__n">${esc(l.product.name)}</span><span class="aws-mini__v">${MIXED && isDemo(l.product) ? `${demoTag()} ` : ''}${l.qty} szt.${l.variantText?`, ${esc(l.variantText)}`:''}</span></a><span class="aws-mini__p">${price(l.total, l.currency)}</span></li>`;
      }).join('');
      return rows ? `<div class="aws-mini__grp"><div class="aws-mini__s">${flag(g.seller.flag,'')}<span>${esc(shownSeller(g.seller))}</span></div><ul>${rows}</ul></div>` : '';
    }).join('');
    const hidden = cart.lines().length - shown;
    return `${body}${hidden>0?`<p class="aws-mini__more">i ${hidden} ${plural(hidden,'pozycja','pozycje','pozycji')} więcej</p>`:''}
      <div class="aws-mini__sum"><span>${t.shipUnknown ? 'Razem bez dostawy marek' : 'Razem z wysyłką'}, ${t.sellers} ${plural(t.sellers,'sprzedawca','sprzedawców','sprzedawców')}</span><strong>${t.sums.map(([c,v])=>`<span style="display:block;text-align:right">${price(v, c)}</span>`).join('')}</strong></div>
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
      wrap.querySelector('[data-cart-count]').hidden = !n; wrap.classList.toggle('is-empty', !n);   // pusty koszyk nie konkuruje z menu: na telefonie znika, na komputerze jest spokojniejszy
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

  /* ── Strony sklepu: cienki pasek „Wersja pokazowa” (z miejscem na przełącznik podglądu z auth.js) ── */
  function mountShopPage(){
    if(document.body.dataset.page!=='shop') return;
    const main = document.querySelector('main');
    if(main && !document.querySelector('.aws-demo')) main.insertAdjacentHTML('beforebegin', `<div class="aws-demo"><div class="aw-wrap"><p><strong>Wersja pokazowa.</strong> <span class="is-long">${salesMode()==='cart' ? 'Koszyk dla marek to pokaz, marki nie sprzedają jeszcze przez portal.' : 'Kupujesz na stronach marek i obiektów, ceny sprawdziliśmy w ich sklepach.'}</span><span class="is-short">${salesMode()==='cart' ? 'Koszyk to pokaz.' : 'Kupujesz u marek.'}</span></p><div data-demo-slot></div></div></div>`);
  }

  W.AWShop = {
    data: DATA, CATS, SELLERS, PRODUCTS, catById, ICON,
    seller, product, productsOf, sellerOf, currencyOf, sellerHref, shopHref, movedHref, typeLabel, shownSeller, personOf, personHref, isBrand, salesMode, setSalesMode, optLabel,
    hasPrice, asksPrice, noPriceText,
    SCENTS:DATA.scents || [], USES:DATA.uses || [], TOWEL:DATA.towel || {}, FEATURED:DATA.featured || [], rows, matchRows, linkOf, photoFor, plnOf, gross,
    price, toPLN, priceOf, comboOf, chosenOpts, stockOf, priceRange, minPLN, pricePlate, stockNote, plural, productsWord,
    photoSrc, photos, media, productCard, sellerStrip, shipText, isDemo, isDemoSeller, isMasters, ofType, isExternal, demoTag,
    cart, lineKey, mountHeaderCart, peekMini, miniHTML,
  };

  const auto = ()=>{ if(!document.body) return; if(document.body.dataset.shopCart!=='off') mountHeaderCart(); mountShopPage(); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
