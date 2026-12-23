/* aufguss.world, kolekcje marek w sklepie: window.AWBrand. Używa go shop.html.
   Wymaga: shop-data.js, shop-brands-data.js, aw.js, aw-currency.js, aw-shop.js. Style: aw-shop.css (klasy awb-).
     AWBrand.BRANDS              → marki w kolejności z danych
     AWBrand.collections()       → kafle wszystkich marek (góra sklepu)
     AWBrand.tiles(list)         → mały rząd kafli marek
     AWBrand.top(marka)          → strona marki, część nad listą: zdjęcie, logo, historia, linie, najważniejsze produkty
     AWBrand.end(marka)          → strona marki, część pod listą: saunamistrzowie, obiekty, pozostałe marki
     AWBrand.shownAbove(marka)   → id produktów pokazanych nad listą (kafle działów i „Od tego zacznij”): shop.html daje je na koniec listy
     AWBrand.note(marka)         → podpis, że to pokaz i skąd są ceny
   Linie produktów mają data-line="<id>": shop.html ustawia nimi filtr. Treści pochodzą z danych marek, nic nie jest tu dopisane. */
(function(){
  'use strict';
  const A = window.AW, S = window.AWShop, esc = A.esc;
  const BRANDS = S.SELLERS.filter(S.isBrand);
  const seller = x => typeof x==='string' ? S.seller(x) : x;
  const total = s => S.productsOf(s.id).length;
  const dmy = iso => String(iso||'').split('-').reverse().join('.');
  const where = s => [s.city, s.country].filter(Boolean).join(', ');
  // o.sizes: ile miejsca zajmie zdjęcie; na telefon idzie wtedy wersja 800 px (ph.m), a mały kafel (o.small) bierze 480 px
  const img = (ph, o={}) => `<img src="${esc(S.photoSrc(ph.n, !o.small))}"${ph.m && !o.small ? ` srcset="${esc(S.photoSrc(ph.n+'-m', true))} 800w, ${esc(S.photoSrc(ph.n, true))} ${ph.w}w" sizes="${o.sizes||'100vw'}"` : ''} alt="${esc(ph.alt||'')}"${ph.w ? ` width="${ph.w}" height="${ph.h}"` : ''}${ph.focus ? ` style="object-position:${esc(ph.focus)}"` : ''}${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  const ext = (href, label, cls='aw-link') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
  const logo = s => `<span class="awb-logo${s.logo.dark ? ' is-dark' : ''}"><img src="${esc(s.logo.src)}" alt="Logo ${esc(s.name)}" width="${s.logo.w}" height="${s.logo.h}"></span>`;

  /* ── Kafle ── */
  const tile = (s, cls='', sizes='33vw') => `<a class="awb-tile ${cls}" href="${S.shopHref(s)}">
      <span class="awb-tile__ph">${img(s.card, { sizes:`(max-width:767px) 78vw, (max-width:1023px) 50vw, ${sizes}` })}<span class="awb-tile__nm">${esc(s.name)}</span></span>
      <span class="awb-tile__tag">${esc(s.about)}</span>
      <span class="awb-tile__m">${A.flag(s.flag,'')}<span>${esc(s.country)}, ${S.productsWord(total(s))}</span></span>
    </a>`;
  // na telefonie rząd przewija się palcem, a przycisk rozwija wszystkie marki pod sobą
  const collections = () => `<div class="awb-mosaic">${BRANDS.map((s,i)=>i===0 ? tile(s, 'is-wide', '58vw') : i===1 ? tile(s, 'is-mid', '42vw') : tile(s)).join('')}</div>
    <button type="button" class="aw-btn aw-btn--secondary awb-all" data-allbrands="Wszystkie marki (${BRANDS.length})" aria-expanded="false">Wszystkie marki (${BRANDS.length})</button>`;
  const tiles = list => `<div class="awb-row">${list.map(s=>`<a class="awb-mini" href="${S.shopHref(s)}"><span class="awb-mini__ph">${img({ ...s.card, alt:'' }, { small:true })}</span><span class="awb-mini__nm">${esc(s.name)}</span><span class="awb-mini__m">${S.productsWord(total(s))}</span></a>`).join('')}</div>`;

  /* ── Strona marki ── */
  const note = s => S.salesMode()==='cart' && !s.ask
    ? `Kolekcja pokazowa. Tak wyglądałaby sprzedaż ${esc(s.name)} przez koszyk portalu. Marka nie sprzedaje jeszcze w aufguss.world, a produkty i ceny pochodzą z ${ext(s.shop, esc(s.site))}, stan z ${dmy(s.checked)}.`
    : `Kolekcja pokazowa. ${esc(s.name)} nie sprzedaje jeszcze w aufguss.world. Produkty${s.ask ? '' : ' i ceny'} pochodzą z ${ext(s.shop, esc(s.site))}, stan z ${dmy(s.checked)}.`;
  function facts(s){
    const cur = S.price(1, s.currency).replace(/[\d\s\u00a0]/g, ''), rows = [
      ['Skąd', esc(where(s))],
      s.since && ['Działa od', esc(s.since)+' roku'],
      ['Kolekcja', S.productsWord(total(s))],
      ['Ceny', s.ask ? 'na zapytanie' : `z VAT${s.net ? ` ${s.vat}%` : ''}, w ${cur==='zł' ? 'złotych' : 'euro'}${s.net ? '. Sklep marki pokazuje kwoty netto' : ''}`],
      ['Dostawa', esc(s.shipText)],
    ].filter(Boolean);
    return `<dl class="awb-facts">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  const intro = s => `${logo(s)}
      <h1 class="aw-display-xl awb-h1">${esc(s.name)}</h1>
      <p class="awb-lead">${esc(s.about)}</p>
      <div class="awb-acts"><a class="aw-btn" href="#lista" data-tolist>Zobacz produkty</a>${ext(s.shop, `${S.ICON.ext}<span>${esc(s.site)}</span>`, 'aw-btn aw-btn--secondary')}</div>`;
  function hero(s){
    const crumb = `<nav class="awb-crumb" aria-label="Okruszki"><a href="shop.html">Sklep</a>${A.ICON.next}<span aria-current="page">${esc(s.name)}</span></nav>`;
    if(s.hero.split) return `<div class="aw-wrap">${crumb}</div>
      <section class="aw-wrap awb-split" aria-label="${esc(s.name)}">
        <div class="awb-split__t">${intro(s)}</div>
        <div class="awb-split__ph"${s.hero.w>s.hero.h*1.5 ? ` style="aspect-ratio:${s.hero.w}/${s.hero.h}"` : ''}>${img(s.hero, { eager:true, sizes:'(max-width:1023px) 100vw, 58vw' })}</div>
      </section>
      <div class="aw-wrap awb-under">${facts(s)}<p class="awb-note">${note(s)}</p></div>`;
    return `<div class="aw-wrap">${crumb}</div>
      <div class="awb-hero">${img(s.hero, { eager:true })}</div>
      <section class="aw-wrap awb-intro" aria-label="${esc(s.name)}">
        <div class="awb-intro__t">${intro(s)}</div>
        <div class="awb-intro__f">${facts(s)}<p class="awb-note">${note(s)}</p></div>
      </section>`;
  }
  function story(s){
    const ph = s.story.photos, own = s.owner ? `<a class="aw-link" href="${S.personHref(s) || A.masterHref(s.owner.name)}">Profil: ${esc(A.shownName(s.owner.name))}</a>` : '';
    return `<section class="aw-wrap awb-sec awb-story${ph.length>1 ? '' : ' is-one'}" aria-labelledby="awbStory">
      <div class="awb-story__t"><h2 class="aw-display-l" id="awbStory">${esc(s.story.title)}</h2>${s.story.text.map(t=>`<p>${esc(t)}</p>`).join('')}${own}</div>
      <div class="awb-story__ph">${ph.map((x,i)=>`<span>${img(x, { sizes:ph.length<2 ? '(max-width:1023px) 100vw, 58vw' : i ? '(max-width:1023px) 40vw, 24vw' : '(max-width:1023px) 60vw, 35vw' })}</span>`).join('')}</div>
    </section>`;
  }
  function lines(s){
    if(s.lines.length<3) return '';
    return `<section class="aw-wrap awb-sec" aria-labelledby="awbLines">
      <div class="aw-head"><h2 class="aw-display-l" id="awbLines">Co jest w kolekcji</h2></div>
      <div class="awb-lines" style="--n:${s.lines.length}">${s.lines.map(l=>{
        const p = S.product(l.tile), n = S.productsOf(s.id).filter(x=>x.line===l.id).length;
        return `<a class="awb-line" href="${S.shopHref(s)}&line=${l.id}" data-line="${l.id}">${S.media(p)}<span class="awb-line__nm">${esc(l.name)}</span><span class="awb-line__d">${esc(l.desc)}</span><span class="awb-line__n">${S.productsWord(n)}</span></a>`;
      }).join('')}</div>
    </section>`;
  }
  const big = s => total(s)>20;                       // małą kolekcję widać od razu w całości, więc „Od tego zacznij” byłoby powtórką
  const bestOf = s => s.top.map(S.product).filter(Boolean).slice(0, 4);
  const shownAbove = x => { const s = seller(x); return big(s) ? [...s.lines.map(l=>l.tile), ...bestOf(s).map(p=>p.id)] : []; };
  function best(s){
    const list = bestOf(s);
    return `<section class="aw-wrap awb-sec" aria-labelledby="awbTop">
      <div class="aw-head"><h2 class="aw-display-l" id="awbTop">Od tego zacznij</h2><a class="aw-link" href="#lista" data-tolist>Cała kolekcja (${total(s)})</a></div>
      <div class="aws-grid">${list.map(p=>S.productCard(p, { hideSeller:true })).join('')}</div>
    </section>`;
  }
  const top = x => { const s = seller(x); return hero(s) + story(s) + lines(s) + (big(s) ? best(s) : ''); };

  /* ── Pod listą: osoby i obiekty z potwierdzeniem, rzeczy dla obiektów, reszta oferty ── */
  const who = (href, name, role, more='') => `<li><span class="awb-who__n">${href ? `<a href="${href}">${esc(name)}</a>` : esc(name)}</span><span class="awb-who__r">${esc(role)}</span>${more}</li>`;
  function relations(s){
    const people = s.people||[], venues = s.venues||[], orgs = s.orgs||[];
    if(!people.length && !venues.length && !orgs.length) return '';
    const group = (title, html) => html ? `<div class="awb-who"><h3>${esc(title)}</h3>${html}</div>` : '';
    const parts = [
      group('Saunamistrzowie', people.length && `<ul>${people.map(p=>{ const pr = p.product && S.product(p.product); return who(p.portal && A.masterHref(p.name), p.name, p.role, pr ? `<a class="aw-link" href="product.html?id=${encodeURIComponent(pr.id)}">${esc(pr.name)}</a>` : ''); }).join('')}</ul>`),
      group(s.venuesTitle || 'Obiekty', venues.length && `<ul>${venues.map(v=>who(v.objectId && A.objectHref(v.name, v.objectId), v.name, v.role)).join('')}</ul>`),
      ...orgs.map(g=>group(g.title, `<ul class="is-plain">${g.items.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`)),
    ].filter(Boolean);
    return `<section class="aw-wrap awb-sec" aria-labelledby="awbWho">
      <div class="aw-head"><div><h2 class="aw-display-l" id="awbWho">${esc(s.whoTitle || 'Saunamistrzowie i obiekty')}</h2><div class="aw-head__sub">Tylko to, co potwierdza strona marki albo obiektu. Stan z ${dmy(s.checked)}.</div></div></div>
      <div class="awb-whos${parts.length===1 ? ' is-one' : ''}" style="--n:${parts.length}">${parts.join('')}</div>
    </section>`;
  }
  function made(s){
    if(!(s.collections||[]).length) return '';
    return `<section class="aw-wrap awb-sec" aria-labelledby="awbMade">
      <div class="aw-head"><h2 class="aw-display-l" id="awbMade">Zrobione dla obiektów</h2></div>
      <div class="awb-made">${s.collections.map(c=>{
        const p = c.product && S.product(c.product), ph = p && (S.photos(p)[2] || S.photos(p)[0]);
        const src = ph ? S.photoSrc(ph.n, true) : A.venuePhoto(c.objectId), alt = ph ? ph.alt : `Zdjęcie obiektu ${c.name}`;
        return `<div class="awb-made__i"><img src="${esc(src)}" alt="${esc(alt||'')}" loading="lazy"><div><h3>${esc(c.name)}</h3><p>${esc(c.what)}</p><span class="awb-made__l">${p ? `<a class="aw-link" href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a>` : ''}<a class="aw-link" href="${A.objectHref(c.name, c.objectId)}">Karta obiektu</a></span></div></div>`;
      }).join('')}</div>
    </section>`;
  }
  function more(s){
    if(!(s.more||[]).length) return '';
    return `<section class="aw-wrap awb-sec" aria-labelledby="awbMore">
      <div class="aw-head"><div><h2 class="aw-display-l" id="awbMore">Także w sklepie marki</h2><div class="aw-head__sub">Tych produktów nie pokazujemy na zdjęciach, zobaczysz je w sklepie marki.</div></div></div>
      <ul class="awb-more">${s.more.map(p=>`<li>${ext(p.link, esc(p.name))}<span class="aw-plate aw-plate--price aws-price">${S.price(p.price, s.currency)}</span></li>`).join('')}</ul>
    </section>`;
  }
  function end(x){
    const s = seller(x), rest = BRANDS.filter(b=>b!==s);
    return more(s) + relations(s) + made(s) + `<section class="aw-wrap awb-sec" aria-labelledby="awbRest">
      <div class="aw-head"><h2 class="aw-display-l" id="awbRest">Inne kolekcje</h2><a class="aw-link" href="shop.html">Cały sklep</a></div>${tiles(rest)}</section>`;
  }

  window.AWBrand = { BRANDS, collections, tiles, top, end, note, logo, shownAbove };
})();
