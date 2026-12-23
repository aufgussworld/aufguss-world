/* aufguss.world: dział „na zamówienie, zapytaj” (window.AWMade). Dla rzeczy, które powstają dla jednej osoby: spodnie na miarę, kolekcja dla obiektu.
   To nie jest produkt ze sklepu: nie ma ceny, rozmiarów, stanu, terminu ani koszyka, a przycisk prowadzi do rozmowy. Style: .aw-made w aw.css.

   AWMade.html(dane, { photo, zoom, ask, headId, level }) → HTML wnętrza działu albo ''
     dane     { label, intro, fact, steps:[[nazwa, opis]], ask:'Zapytaj o spodnie', photo, photos:[id], desktopOnly:[id], details:[id], detailsCap }
              label   nazwa działu, taka sama w menu strony       intro    czym te rzeczy się wyróżniają
              fact    najważniejsze zdanie, dużym pismem          steps    kolejne kroki zamówienia
              photo   zdjęcie główne                              photos   zdjęcia pod zdaniem; desktopOnly pomija je na telefonie
              details drobne ujęcia ze wspólnym podpisem detailsCap, w jednym rzędzie z najważniejszym zdaniem
     photo    (id) → zdjęcie { src, srcS, w, h, alt, cap, credit } albo null
     zoom     (zdjęcie, klasa, sizes) → HTML zdjęcia, które da się powiększyć; daje je strona, bo to ona otwiera podgląd
     ask      { to, subject } otwiera wspólne okno zapytania (assets/aw-ask.js) z wpisanym tematem; { href } prowadzi pod adres; bez tego przycisku nie ma
   AWMade.photoIds(dane) → id zdjęć działu w kolejności podglądu */
(function(){
  'use strict';
  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const photoIds = M => [M.photo, ...(M.details||[]), ...(M.photos||[])].filter(Boolean);
  function html(M, o={}){
    if(!M || !M.label) return '';
    const h = Math.min(Math.max(o.level||2, 2), 4), get = id => (id && o.photo ? o.photo(id) : null), pic = (p, sizes) => o.zoom(p, 'aw-made__ph', sizes);
    const cap = p => `<figcaption>${esc([p.cap, p.credit ? `Zdjęcie: ${p.credit}` : ''].filter(Boolean).join('. '))}</figcaption>`;
    const main = get(M.photo), rest = (M.photos||[]).map(get).filter(Boolean), det = (M.details||[]).map(get).filter(Boolean), wide = id => (M.desktopOnly||[]).includes(id);
    const q = M.ask && o.ask, btn = !q ? '' : q.href ? `<a class="aw-btn" href="${esc(q.href)}">${esc(M.ask)}</a>` : `<button type="button" class="aw-btn" data-ask="${esc(q.subject || M.label)}" data-ask-to="${esc(q.to || '')}">${esc(M.ask)}</button>`;
    const factHtml = M.fact ? `<p class="aw-made__fact">${esc(M.fact)}</p>` : '';
    const detHtml = det.length ? `<figure class="aw-made__det"><div>${det.map(p => pic(p, '(max-width:767px) 45vw, 260px')).join('')}</div>${M.detailsCap ? `<figcaption>${esc(M.detailsCap)}. ${esc([...new Set(det.map(p => p.credit).filter(Boolean))].map(c => `Zdjęcia: ${c}`).join(', '))}</figcaption>` : ''}</figure>` : '';
    return `<div class="aw-head"><h${h} class="aw-display-l"${o.headId ? ` id="${esc(o.headId)}"` : ''}>${esc(M.label)}</h${h}></div>
      <div class="aw-made">
        <div class="aw-made__top${main ? '' : ' is-noph'}">${main ? `<figure class="aw-made__main">${pic(main, '(max-width:767px) 100vw, 720px')}${cap(main)}</figure>` : ''}
          <div class="aw-made__tx">${M.intro ? `<p class="aw-made__in">${esc(M.intro)}</p>` : ''}
            ${(M.steps||[]).length ? `<ol class="aw-made__st">${M.steps.map(([t, d]) => `<li><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}</li>`).join('')}</ol>` : ''}${btn}</div></div>
        ${factHtml && detHtml ? `<div class="aw-made__mid">${factHtml}${detHtml}</div>` : factHtml}
        ${rest.length ? `<div class="aw-made__ps" style="--cols:${rest.map(p => `minmax(0,${(p.w/p.h).toFixed(3)}fr)`).join(' ')}">${rest.map(p => `<figure${wide(p.id) ? ' class="is-desk"' : ''}>${pic(p, '(max-width:767px) 100vw, 760px')}${cap(p)}</figure>`).join('')}</div>` : ''}
        ${factHtml ? '' : detHtml}
      </div>`;
  }
  window.AWMade = { html, photoIds };
})();
