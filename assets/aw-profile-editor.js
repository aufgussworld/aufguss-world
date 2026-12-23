/* aufguss.world: edycja stylów, aromatów, współprac i szerokiego zdjęcia w formularzu „Profil publiczny” na koncie.
   Wymaga data/saunamaster-lists.js, aw.js, aw-shop.js, aw-profile.js. Wygląd: klasy .ac-pe w account.html.

   AWProfileEditor.cover(X)  → HTML bloku „Szerokie zdjęcie na górę strony” (#pCover)
   AWProfileEditor.craft(X)  → HTML bloku „Styl i aromaty” (#pStyles, #pAromaList, #pPartners)
   AWProfileEditor.bind({ u, X, setErr }) → { check(), patch() }
     check()  sprawdza braki i pokazuje je przy polach; zwraca true, gdy można zapisać
     patch()  tylko te grupy, które właściciel zmienił: { styles, style, aromaList, aromas, partnerships, cover }.
              Nietkniętych nie zapisujemy, bo wtedy nadal czytają się z danych portalu.
   X to wynik AWProfile.of(nazwa). Współpraca, za którą są pieniądze albo produkty, zawsze ma na profilu podpis „Współpraca reklamowa”. */
(function(){
  'use strict';
  const W = window, A = W.AW, Pr = W.AWProfile, Shop = W.AWShop, esc = A.esc, norm = A.norm, LISTS = Pr.LISTS;
  const MAX = { styles:5, fav:3, aromas:6, partners:8, products:4, line:160, own:40, desc:200 };
  const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)], clone = x => JSON.parse(JSON.stringify(x||[]));
  const WARN = '<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>';
  const errBox = id => `<p class="ac-err" id="${id}-err" hidden>${WARN}<span></span></p>`;
  const says = id => `<p class="ac-pe__say" id="${id}Say" role="status"></p>`;

  /* ═════════ HTML ═════════ */
  const combo = (id, label, hint, listLabel) => `<div class="aw-field ac-vadd ac-pe__add"><label for="${id}">${label}</label>
      <div class="aw-ts"><input class="aw-input" id="${id}" type="text" role="combobox" autocomplete="off" spellcheck="false" maxlength="80" aria-expanded="false" aria-controls="${id}Opts" aria-autocomplete="list" aria-describedby="${hint ? `${id}-hint ` : ''}${id}-err">
        <div class="aw-ts__res" id="${id}Res"><div role="listbox" id="${id}Opts" aria-label="${listLabel}"></div><p class="aw-ts__empty" id="${id}None" hidden></p></div></div>
      ${hint ? `<p class="ac-hint" id="${id}-hint">${hint}</p>` : ''}${errBox(id)}</div>`;
  const cover = () => `<section class="ac-pe" id="pCover" aria-labelledby="pCoverH"><h3 class="ac-pe__h" id="pCoverH">Szerokie zdjęcie na górę strony</h3>
      <p class="ac-hint" id="pCoverF-hint">Poziome, co najmniej 1400 px szerokości, JPG, PNG albo WebP. Bez niego na górze jest zdjęcie profilowe albo samo nazwisko.</p>
      <div id="pCoverBox"></div>
      <div class="ac-photo__a"><label class="aw-btn aw-btn--secondary aw-btn--sm ac-pe__file"><span id="pCoverLbl">Wybierz zdjęcie</span><input class="aw-sr" type="file" id="pCoverF" accept="image/jpeg,image/png,image/webp" aria-describedby="pCoverF-hint pCoverF-err"></label>
        <button type="button" class="aw-btn aw-btn--secondary aw-btn--sm" id="pCoverRm" hidden>Usuń z góry strony</button><button type="button" class="aw-btn aw-btn--secondary aw-btn--sm" id="pCoverUndo" hidden>Przywróć poprzednie</button></div>${errBox('pCoverF')}
      ${says('pCover')}</section>`;
  const craft = () => `<h3 class="ac-pe__big" id="pCraft">Styl i aromaty</h3>
    <section class="ac-pe" id="pStyles" aria-labelledby="pStylesH"><h4 class="ac-pe__h" id="pStylesH">Style ceremonii</h4>
      <p class="ac-hint">Najwyżej ${MAX.styles}. Na profilu idą w tej kolejności, a największy jest pierwszy styl ze zdjęciem.</p><div id="pStylesList"></div>${says('pStyles')}
      <fieldset class="ac-pe__pick" id="pStylesPick"><legend>Wybierz styl</legend><div class="ac-pe__grid">${(LISTS.styles||[]).map(s => `<label class="aw-check"><input type="checkbox" data-style="${s.id}"><span><span class="t">${esc(s.name)}</span><span class="d">${esc(s.desc)}</span></span></label>`).join('')}</div>${errBox('pStylesPick')}</fieldset>
      <div class="aw-field ac-pe__add"><label for="pStyleOwn">Dodaj własny styl</label><div class="ac-pe__row"><input class="aw-input" id="pStyleOwn" type="text" maxlength="${MAX.own}" autocomplete="off" aria-describedby="pStyleOwn-hint pStyleOwn-err"><button type="button" class="aw-btn aw-btn--secondary" id="pStyleOwnAdd">Dodaj</button></div><p class="ac-hint" id="pStyleOwn-hint">Do ${MAX.own} znaków.</p>${errBox('pStyleOwn')}</div></section>
    <section class="ac-pe" id="pAromaList" aria-labelledby="pAromaH"><h4 class="ac-pe__h" id="pAromaH">Ulubione aromaty</h4>
      <p class="ac-hint">Najwyżej ${MAX.aromas}. Możesz dodać produkt ze sklepu portalu, którego używasz.</p><div id="pAromaItems"></div>${says('pAroma')}
      ${combo('pAromaQ', 'Dodaj aromat', 'Wybierz z listy albo wpisz własny, na przykład „jałowiec”.', 'Zapachy')}</section>
    <section class="ac-pe" id="pPartners" aria-labelledby="pPartnersH"><h4 class="ac-pe__h" id="pPartnersH">Współprace z markami</h4>
      <p class="ac-hint">Pokaż tu markę, z którą stale pracujesz. Własnego sklepu tu nie wpisuj, ma osobną część profilu.</p><div id="pPartnerItems"></div>${says('pPartner')}
      ${combo('pPartnerQ', 'Dodaj markę', 'Wybierz markę ze sklepu portalu albo wpisz jej nazwę.', 'Marki')}</section>`;

  /* ═════════ działanie ═════════ */
  function bind({ u, X, setErr }){
    const S = {
      styles:clone(X.styles).map(s => ({ id:s.id, name:s.id ? '' : s.name, desc:s.own ? s.desc : '', favorite:!!s.favorite, photo:s.photo||'', src:s.src })),
      aromas:clone(X.aromaList), partners:clone(X.partnerships),
      cover:undefined,                                                 // undefined = bez zmian, null = bez zdjęcia, obiekt = nowe
    };
    const dirty = { styles:false, aromas:false, partners:false, cover:false };
    const oneLine = t => t.replace(/\s+/g, ' ').trim();
    const say = (id, t) => { const el = $(`#${id}Say`); if(el) el.textContent = t; };
    const swap = (L, i, d) => { const j = i+d; if(j<0 || j>=L.length) return i; [L[i], L[j]] = [L[j], L[i]]; return j; };
    const mine = s => !!s && (s.id===X.brand || norm((Shop.personOf && Shop.personOf(s)||{}).name)===norm(u.name) || norm(s.name)===norm(u.name));   // własna marka saunamistrza to nie współpraca

    /* przyciski kolejności i usuwania, wspólne dla trzech list */
    const moves = (n, i, len) => `<span class="ac-pi__mv">${len>1 ? `<button type="button" class="ac-x is-up" data-mv="-1" aria-label="Wyżej: ${n}"${i ? '' : ' disabled'}>${A.ICON.chev}</button><button type="button" class="ac-x" data-mv="1" aria-label="Niżej: ${n}"${i<len-1 ? '' : ' disabled'}>${A.ICON.chev}</button>` : ''}<button type="button" class="ac-x" data-rm aria-label="Usuń: ${n}">${A.ICON.close}</button></span>`;
    function onList(box, key, draw, sayId, nameOf, backId){
      box.addEventListener('click', e => {
        const li = e.target.closest('.ac-pi'), b = e.target.closest('button'); if(!li || !b) return; const i = +li.dataset.i, L = S[key], n = nameOf(L[i]);
        if(b.dataset.mv){ const d = +b.dataset.mv, j = swap(L, i, d); dirty[key] = true; draw(); const row = $$('.ac-pi', box)[j], same = $(`[data-mv="${d}"]`, row); (same.disabled ? $(`[data-mv="${-d}"]`, row) : same).focus(); say(sayId, `${n}: miejsce ${j+1} z ${L.length}.`); }
        else if('rm' in b.dataset){ L.splice(i, 1); dirty[key] = true; draw(); const row = $$('.ac-pi', box)[Math.min(i, L.length-1)]; (row ? $('[data-rm]', row) : document.getElementById(backId)).focus({ preventScroll:!row }); say(sayId, `Usunięto: ${n}.`); }
      });
    }

    /* ── pole z podpowiedziami ── */
    function wire(id, { search, pick, min=1, none='' }){
      const q = document.getElementById(id), res = document.getElementById(id+'Res'), opts = document.getElementById(id+'Opts'), no = document.getElementById(id+'None'); let found = [], act = -1;
      const shut = () => { res.classList.remove('is-open'); q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); act = -1; };
      const mark = i => { act = i; $$('[role=option]', opts).forEach((b, k) => { b.classList.toggle('is-active', k===i); b.setAttribute('aria-selected', String(k===i)); if(k===i) b.scrollIntoView({ block:'nearest' }); }); if(i<0) q.removeAttribute('aria-activedescendant'); else q.setAttribute('aria-activedescendant', `${id}O${i}`); };
      function run(){
        const t = q.value.trim(); setErr(id, ''); if(norm(t).length<min) return shut(); found = search(t);
        opts.innerHTML = found.map((f, i) => `<button type="button" class="aw-ts__item" role="option" tabindex="-1" id="${id}O${i}" aria-selected="false" data-i="${i}"${f.off ? ' aria-disabled="true"' : ''}><b>${esc(f.label)}</b>${f.sub ? `<span class="s">${esc(f.sub)}</span>` : ''}</button>`).join('');
        no.hidden = !!found.length || !none; no.textContent = none; if(!found.length && !none) return shut();
        res.classList.add('is-open'); q.setAttribute('aria-expanded', 'true'); mark(-1);
      }
      const take = f => { if(!f || f.off) return; q.value = ''; shut(); pick(f); };
      q.addEventListener('input', run); q.addEventListener('focus', () => { if(norm(q.value).length>=min) run(); });
      q.addEventListener('keydown', e => {
        const open = res.classList.contains('is-open'), n = found.length;
        if((e.key==='ArrowDown' || e.key==='ArrowUp') && open && n){ e.preventDefault(); mark(e.key==='ArrowDown' ? (act+1)%n : (act<=0 ? n : act)-1); }
        else if(e.key==='Escape' && open){ e.preventDefault(); shut(); }
        else if(e.key==='Enter'){ e.preventDefault(); if(!q.value.trim()) return; if(!open) run(); const t = norm(q.value), f = act>=0 ? found[act] : found.find(x => norm(x.label)===t) || (found.length===1 ? found[0] : found.find(x => x.free)); if(f && !f.off) take(f); else setErr(id, f && f.off ? 'Ta pozycja jest już na liście.' : 'Wybierz pozycję z podpowiedzi.'); }
      });
      opts.addEventListener('mousedown', e => e.preventDefault());                                   // pole nie traci fokusu przed wyborem
      opts.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if(b && !b.hasAttribute('aria-disabled')) take(found[+b.dataset.i]); });
      const wrap = q.closest('.aw-ts'); wrap.addEventListener('focusout', e => { if(!e.relatedTarget || !wrap.contains(e.relatedTarget)) setTimeout(() => { if(!wrap.contains(document.activeElement)) shut(); }, 120); });
      return q;
    }
    const match = (text, L) => { const w = norm(text).split(' ').filter(Boolean); return L.filter(x => w.every(k => x.hay.includes(k))).sort((a, b) => (norm(b.label).startsWith(w[0]))-(norm(a.label).startsWith(w[0])) || a.label.localeCompare(b.label, 'pl')); };
    const products = (Shop ? Shop.PRODUCTS : []).map(p => { const s = Shop.sellerOf(p); return { p, s, label:p.name, sub:s ? Shop.shownSeller(s) : '', hay:norm(`${p.name} ${s ? s.name : ''}`) }; });
    const findProducts = (t, only, taken) => match(t, products.filter(x => !only || x.s && x.s.id===only)).slice(0, 7).map(x => ({ ...x, off:taken.includes(x.p.id), sub:x.sub + (taken.includes(x.p.id) ? ', już dodany' : '') }));
    const productRow = (p, note) => `<div class="ac-pi__p"><span class="ac-pi__ph">${p.media}</span><span><b>${esc(p.name)}</b><span class="s">${esc(note)}</span></span><button type="button" class="ac-x" data-prm="${esc(p.id)}" aria-label="Usuń produkt: ${esc(p.name)}">${A.ICON.close}</button></div>`;
    const shopProduct = id => { const p = Shop && Shop.product(id); return p ? { id, name:p.name, media:Shop.media(p), s:Shop.sellerOf(p) } : null; };

    /* ═════ style ═════ */
    const stBox = $('#pStylesList'), stName = s => s.id ? Pr.styleName(s.id) : s.name, stHint = s => ((LISTS.styles||[]).find(x => x.id===s.id)||{}).desc || '';
    const FULL_ST = `Możesz wybrać najwyżej ${MAX.styles} stylów. Usuń jeden, żeby dodać kolejny.`;
    function drawStyles(){
      const L = S.styles, favs = L.filter(s => s.favorite).length;
      stBox.innerHTML = L.length ? `<ol class="ac-pe__list">${L.map((s, i) => { const n = esc(stName(s)); return `<li class="ac-pi" data-i="${i}"><div class="ac-pi__top"><p class="ac-pi__t">${n}</p>
          <label class="ac-pi__fav"><input type="checkbox" data-fav${s.favorite ? ' checked' : ''}${!s.favorite && favs>=MAX.fav ? ' disabled' : ''}>Ulubiony<span class="aw-sr">: ${n}</span></label>${moves(n, i, L.length)}</div>
          <div class="aw-field"><label for="pStyleD${i}">Jedno zdanie od siebie<span class="aw-sr">: ${n}</span></label><textarea class="aw-input ac-pe__line" rows="1" id="pStyleD${i}" data-desc maxlength="${MAX.line}" placeholder="${esc(stHint(s))}">${esc(s.desc)}</textarea></div></li>`; }).join('')}</ol>${favs>=MAX.fav ? `<p class="ac-hint">Najwyżej ${MAX.fav} style mogą być ulubione.</p>` : ''}` : '<p class="ac-empty">Nie masz jeszcze wybranego stylu.</p>';
      $$('#pStylesPick [data-style]').forEach(c => { c.checked = L.some(s => s.id===c.dataset.style); });
    }
    onList(stBox, 'styles', drawStyles, 'pStyles', stName, 'pStyleOwn');
    stBox.addEventListener('input', e => { const li = e.target.closest('.ac-pi'); if(!li || !e.target.matches('[data-desc]')) return; const s = S.styles[+li.dataset.i]; s.desc = oneLine(e.target.value); delete s.src; dirty.styles = true; });
    stBox.addEventListener('change', e => { if(!e.target.matches('[data-fav]')) return; const i = +e.target.closest('.ac-pi').dataset.i; S.styles[i].favorite = e.target.checked; dirty.styles = true; drawStyles(); $$('.ac-pi', stBox)[i].querySelector('[data-fav]').focus(); });
    $('#pStylesPick').addEventListener('change', e => {
      const c = e.target.closest('[data-style]'); if(!c) return; const id = c.dataset.style, n = Pr.styleName(id);
      if(c.checked && S.styles.length>=MAX.styles){ e.stopPropagation(); c.checked = false; setErr('pStylesPick', FULL_ST); return; }   // zdarzenie nie idzie do formularza, bo ten od razu zdjąłby komunikat
      setErr('pStylesPick', ''); dirty.styles = true;
      if(c.checked){ const b = (X.styles||[]).find(s => s.id===id); S.styles.push({ id, name:'', desc:b && b.own ? b.desc : '', favorite:false, photo:b ? b.photo||'' : '', src:b ? b.src : undefined }); } else S.styles = S.styles.filter(s => s.id!==id);
      drawStyles(); say('pStyles', c.checked ? `Dodano: ${n}. Miejsce ${S.styles.length} z ${S.styles.length}.` : `Usunięto: ${n}.`);
    });
    function addOwnStyle(){
      const q = $('#pStyleOwn'), t = q.value.trim(); if(!t){ setErr('pStyleOwn', 'Wpisz nazwę stylu.'); q.focus(); return; }
      const L = Pr.inList('styles', t), dup = S.styles.some(s => L ? s.id===L.id : norm(stName(s))===norm(t));
      const msg = dup ? 'Ten styl jest już na liście.' : S.styles.length>=MAX.styles ? FULL_ST : ''; if(msg){ setErr('pStyleOwn', msg); q.focus(); return; }
      S.styles.push(L ? { id:L.id, name:'', desc:'', favorite:false, photo:'' } : { name:t, desc:'', favorite:false, photo:'' }); dirty.styles = true; q.value = ''; setErr('pStyleOwn', ''); drawStyles(); say('pStyles', `Dodano: ${L ? L.name : t}.`); q.focus();
    }
    $('#pStyleOwnAdd').addEventListener('click', addOwnStyle); $('#pStyleOwn').addEventListener('keydown', e => { if(e.key==='Enter'){ e.preventDefault(); addOwnStyle(); } });
    drawStyles();

    /* ═════ aromaty ═════ */
    const arBox = $('#pAromaItems'), partnerFor = s => s && S.partners.find(x => x.brandId===s.id || norm(x.brand)===norm(s.name)), FULL_AR = `Możesz dodać najwyżej ${MAX.aromas} aromatów. Usuń jeden, żeby dodać kolejny.`;
    const asks = a => { const p = a.productId && shopProduct(a.productId), s = p && p.s; return s && !mine(s) && !partnerFor(s) ? s : null; };   // produkt cudzej marki bez współpracy: pytamy, skąd się tu wziął
    let picking = -1;
    function drawAromas(){
      const L = S.aromas;
      arBox.innerHTML = L.length ? `<ol class="ac-pe__list">${L.map((a, i) => { const n = esc(a.name), p = a.productId ? shopProduct(a.productId) : null, ask = asks(a), w = p && partnerFor(p.s);
          return `<li class="ac-pi" data-i="${i}"><div class="ac-pi__top"><p class="ac-pi__t">${n}</p>${moves(n, i, L.length)}</div>
          <div class="aw-field"><label for="pAromaD${i}">Za co go lubisz<span class="aw-sr">: ${n}</span></label><textarea class="aw-input ac-pe__line" rows="1" id="pAromaD${i}" data-desc maxlength="${MAX.line}">${esc(a.desc||'')}</textarea></div>
          ${p ? productRow(p, w ? Pr.partnerLabel(w) : p.s ? Shop.shownSeller(p.s) : '') : picking===i ? combo('pAromaP', `Produkt ze sklepu portalu<span class="aw-sr">: ${n}</span>`, 'Wpisz nazwę produktu albo marki.', 'Produkty') : `<button type="button" class="aw-link ac-pe__btn" data-pick>Dodaj produkt<span class="aw-sr">: ${n}</span></button>`}
          ${ask ? `<fieldset class="ac-pe__ask" id="pAromaR${i}" aria-describedby="pAromaR${i}-err"><legend>Czy łączy Cię z marką ${esc(ask.name)} umowa albo dostajesz od niej produkty lub pieniądze?</legend>
            <label class="aw-check"><input type="radio" name="pAromaR${i}" value="none"${a.relation==='none' ? ' checked' : ''}><span class="t">Nie, po prostu go lubię</span></label><label class="aw-check"><input type="radio" name="pAromaR${i}" value="partner"><span class="t">Tak</span></label>${errBox(`pAromaR${i}`)}</fieldset>` : ''}</li>`; }).join('')}</ol>` : '<p class="ac-empty">Nie masz jeszcze żadnego aromatu.</p>';
      if(picking>=0 && document.getElementById('pAromaP')) wire('pAromaP', { min:2, none:'Nie ma takiego produktu w sklepie portalu.', search:t => findProducts(t, '', []), pick:f => {
        const i = picking, a = S.aromas[i]; a.productId = f.p.id; delete a.relation; picking = -1; dirty.aromas = true; drawAromas(); const row = $$('.ac-pi', arBox)[i]; ($('.ac-pe__ask input', row) || $('[data-prm]', row)).focus(); say('pAroma', `Dodano produkt: ${f.p.name}.`); } });
    }
    onList(arBox, 'aromas', () => { picking = -1; drawAromas(); }, 'pAroma', a => a.name, 'pAromaQ');
    arBox.addEventListener('click', e => {
      const li = e.target.closest('.ac-pi'); if(!li) return; const i = +li.dataset.i;
      if(e.target.closest('[data-pick]')){ picking = i; drawAromas(); $('#pAromaP').focus(); }
      const x = e.target.closest('[data-prm]'); if(x){ const a = S.aromas[i]; delete a.productId; delete a.relation; dirty.aromas = true; drawAromas(); $('[data-pick]', $$('.ac-pi', arBox)[i]).focus(); say('pAroma', 'Usunięto produkt.'); }
    });
    arBox.addEventListener('input', e => { if(!e.target.matches('[data-desc]')) return; const a = S.aromas[+e.target.closest('.ac-pi').dataset.i]; a.desc = oneLine(e.target.value); delete a.src; dirty.aromas = true; });
    arBox.addEventListener('change', e => {
      if(!e.target.matches('.ac-pe__ask input')) return; const a = S.aromas[+e.target.closest('.ac-pi').dataset.i], s = asks(a); dirty.aromas = true; if(!s) return;
      if(e.target.value==='none'){ a.relation = 'none'; return; }
      if(S.partners.length>=MAX.partners){ e.stopPropagation(); e.target.checked = false; setErr(e.target.name, `Masz już ${MAX.partners} współprac. Usuń jedną z nich, żeby dodać tę markę.`); return; }
      a.relation = 'partner'; addPartner({ brand:s.name, brandId:s.id, url:/^https?:/.test(s.url||'') ? s.url : s.site ? `https://${s.site}/` : '', productIds:[a.productId] }, `Dodano współpracę z marką ${s.name}. Napisz, na czym polega.`);
    });
    wire('pAromaQ', {
      search:t => { const has = n => S.aromas.some(a => norm(a.name)===norm(n)), hit = match(t, (LISTS.scents||[]).map(s => ({ scent:s.id, label:s.name, hay:norm([s.name, ...s.alias].join(' ')), sub:has(s.name) ? 'już na liście' : '', off:has(s.name) }))).slice(0, 6); return hit.some(h => norm(h.label)===norm(t)) ? hit : [...hit, { free:true, label:t, off:has(t), sub:has(t) ? 'już na liście' : 'dodaj własny' }]; },
      pick:f => { if(S.aromas.length>=MAX.aromas){ setErr('pAromaQ', FULL_AR); return; } const x = f.scent || (Pr.inList('scents', f.label)||{}).id; S.aromas.push({ name:f.label, ...(x ? { scent:x } : {}), desc:'' }); dirty.aromas = true; picking = -1; drawAromas(); say('pAroma', `Dodano: ${f.label}.`); $(`#pAromaD${S.aromas.length-1}`).focus(); },
    });
    drawAromas();

    /* ═════ współprace ═════ */
    const paBox = $('#pPartnerItems'); let adding = -1;
    const partProduct = (x, id) => shopProduct(id) || (p => p ? { id, name:p.name, media:p.photo ? `<img src="${esc(p.photo)}" alt="">` : '' } : null)((x.products||[]).find(p => p.id===id));
    const caption = x => x.paid==null ? 'Podpis pokaże się, gdy odpowiesz na pytanie.' : `Na profilu zobaczą: „${Pr.partnerLabel(x)}”.`;
    function drawPartners(){
      const L = S.partners;
      paBox.innerHTML = L.length ? `<ol class="ac-pe__list">${L.map((x, i) => { const n = esc(x.brand), ps = (x.productIds||[]).map(id => partProduct(x, id)).filter(Boolean);
          return `<li class="ac-pi" data-i="${i}"><div class="ac-pi__top"><p class="ac-pi__t">${n}</p>${moves(n, i, L.length)}</div>
          <div class="aw-field"><label for="pPartD${i}">Na czym polega współpraca <span class="ac-req">(wymagane)</span><span class="aw-sr">: ${n}</span></label><textarea class="aw-input ac-pe__ta" id="pPartD${i}" data-desc maxlength="${MAX.desc}" aria-required="true" aria-describedby="pPartD${i}-err">${esc(x.desc||'')}</textarea>${errBox(`pPartD${i}`)}</div>
          <div class="aw-field"><label for="pPartU${i}">Strona marki<span class="aw-sr">: ${n}</span></label><input class="aw-input" type="text" inputmode="url" id="pPartU${i}" data-url value="${esc(x.url||'')}" placeholder="stronamarki.pl" aria-describedby="pPartU${i}-err">${errBox(`pPartU${i}`)}</div>
          ${ps.map(p => productRow(p, 'Produkt tej marki')).join('')}
          ${adding===i ? combo('pPartP', `Produkt ze sklepu portalu<span class="aw-sr">: ${n}</span>`, 'Wpisz nazwę produktu.', 'Produkty') : ps.length<MAX.products && Shop ? `<button type="button" class="aw-link ac-pe__btn" data-pick>Dodaj produkt<span class="aw-sr">: ${n}</span></button>` : ''}
          <fieldset class="ac-pe__ask" id="pPartR${i}" aria-describedby="pPartR${i}-err"><legend>Czy dostajesz za to pieniądze albo produkty? <span class="ac-req">(wymagane)</span><span class="aw-sr">: ${n}</span></legend>
            <label class="aw-check"><input type="radio" name="pPartR${i}" value="yes"${x.paid===true ? ' checked' : ''}><span class="t">Tak</span></label><label class="aw-check"><input type="radio" name="pPartR${i}" value="no"${x.paid===false ? ' checked' : ''}><span class="t">Nie</span></label>${errBox(`pPartR${i}`)}</fieldset>
          <p class="ac-pe__cap" data-cap role="status">${esc(caption(x))}</p></li>`; }).join('')}</ol>` : '<p class="ac-empty">Nie masz wpisanej współpracy.</p>';
      if(adding>=0 && document.getElementById('pPartP')){
        const x = S.partners[adding], only = x.brandId && products.some(k => k.s && k.s.id===x.brandId) ? x.brandId : '';
        wire('pPartP', { min:2, none:only ? 'Nie ma takiego produktu tej marki w sklepie portalu.' : 'Nie ma takiego produktu w sklepie portalu.', search:t => findProducts(t, only, x.productIds||[]), pick:f => { const i = adding; (x.productIds = x.productIds||[]).push(f.p.id); adding = -1; dirty.partners = true; drawPartners(); const row = $$('.ac-pi', paBox)[i]; $(`[data-prm="${f.p.id}"]`, row).focus(); say('pPartner', `Dodano produkt: ${f.p.name}.`); } });
      }
    }
    function addPartner(x, msg){
      S.partners.push({ paid:null, desc:'', productIds:[], ...x }); dirty.partners = true; adding = -1; drawPartners(); drawAromas(); say('pPartner', msg || `Dodano: ${x.brand}.`); $(`#pPartD${S.partners.length-1}`).focus();
    }
    onList(paBox, 'partners', () => { adding = -1; drawPartners(); drawAromas(); }, 'pPartner', x => x.brand, 'pPartnerQ');
    paBox.addEventListener('click', e => {
      const li = e.target.closest('.ac-pi'); if(!li) return; const i = +li.dataset.i;
      if(e.target.closest('[data-pick]')){ adding = i; drawPartners(); $('#pPartP').focus(); }
      const b = e.target.closest('[data-prm]'); if(b){ const x = S.partners[i]; x.productIds = (x.productIds||[]).filter(k => k!==b.dataset.prm); dirty.partners = true; drawPartners(); $('[data-pick]', $$('.ac-pi', paBox)[i]).focus(); say('pPartner', 'Usunięto produkt.'); }
    });
    paBox.addEventListener('input', e => { const li = e.target.closest('.ac-pi'); if(!li) return; const x = S.partners[+li.dataset.i]; if(e.target.matches('[data-desc]')){ x.desc = oneLine(e.target.value); delete x.src; } else if(e.target.matches('[data-url]')) x.url = e.target.value.trim(); else return; dirty.partners = true; });
    paBox.addEventListener('change', e => { if(!e.target.matches('.ac-pe__ask input')) return; const li = e.target.closest('.ac-pi'), x = S.partners[+li.dataset.i]; x.paid = e.target.value==='yes'; dirty.partners = true; $('[data-cap]', li).textContent = caption(x); drawAromas(); });
    wire('pPartnerQ', {
      search:t => { const has = n => S.partners.some(x => norm(x.brand)===norm(n)), B = (Shop ? Shop.SELLERS : []).filter(s => s.type==='marka' && !mine(s) && !(Shop.isDemoSeller && Shop.isDemoSeller(s))).map(s => ({ s, label:s.name, hay:norm(s.name), sub:has(s.name) ? 'już na liście' : 'w sklepie portalu', off:has(s.name) }));
        const hit = match(t, B).slice(0, 6); return hit.some(h => norm(h.label)===norm(t)) ? hit : [...hit, { free:true, label:t, off:has(t), sub:has(t) ? 'już na liście' : 'dodaj tę markę' }]; },
      pick:f => { if(S.partners.length>=MAX.partners){ setErr('pPartnerQ', `Możesz dodać najwyżej ${MAX.partners} współprac.`); return; } addPartner(f.s ? { brand:f.s.name, brandId:f.s.id, url:/^https?:/.test(f.s.url||'') ? f.s.url : f.s.site ? `https://${f.s.site}/` : '' } : { brand:f.label, url:'' }); },
    });
    drawPartners();

    /* ═════ szerokie zdjęcie ═════ */
    const cvBox = $('#pCoverBox'), start = X.coverPhoto, portal = Pr.baseCover(u.name), now = () => S.cover===undefined ? start : S.cover, AT = [['left','Po lewej','20%'],['center','Pośrodku','50%'],['right','Po prawej','80%']];
    function drawCover(){
      const c = now(), own = !!c && !!c.own, x = c ? String(c.focusM||c.focus||'50% 30%') : '';
      cvBox.innerHTML = c ? `<div class="ac-cov"><figure><img src="${esc(c.own ? c.src : c.srcS||c.src)}" alt="" style="object-position:${esc(c.focus||'50% 30%')}"><figcaption>Komputer</figcaption></figure><figure class="is-m"><img src="${esc(c.own ? c.src : c.srcS||c.src)}" alt="" style="object-position:${esc(x)}"><figcaption>Telefon</figcaption></figure></div>
        ${own ? `<fieldset class="ac-pe__ask is-row" id="pCoverAt"><legend>Gdzie jest twarz?</legend>${AT.map(([v, l, p]) => `<label class="aw-check"><input type="radio" name="pCoverAt" value="${v}"${x.startsWith(p) ? ' checked' : ''}><span class="t">${l}</span></label>`).join('')}</fieldset>` : ''}` : '';
      $('#pCoverLbl').textContent = c ? 'Zmień zdjęcie' : 'Wybierz zdjęcie'; $('#pCoverRm').hidden = !c; $('#pCoverUndo').hidden = !(S.cover!==undefined && start) && !(!c && portal);
    }
    $('#pCoverF').addEventListener('change', async e => {
      const f = e.target.files[0]; if(!f) return; setErr('pCoverF', ''); say('pCover', 'Przygotowuję zdjęcie.');
      try{
        const p = await Pr.photoFrom(f, { max:1600, info:true }), n = p.natural, also = ' Możesz ustawić je jako zdjęcie profilowe.';
        if(n.w<n.h*1.33) throw new Error(`To zdjęcie nie jest poziome. Na górę strony potrzebny jest szeroki kadr.${also}`);
        if(n.w<1400) throw new Error(`To zdjęcie ma ${n.w} px szerokości. Na górę strony potrzebne jest co najmniej 1400 px.${also}`);
        S.cover = { src:p.src, w:p.w, h:p.h, focus:'50% 30%', focusM:'50% 30%', own:true }; dirty.cover = true; drawCover(); say('pCover', 'Zdjęcie gotowe. Zaznacz, gdzie jest twarz, i zapisz profil.');
      }catch(err){ say('pCover', ''); setErr('pCoverF', err.message); }
      e.target.value = '';
    });
    cvBox.addEventListener('change', e => { if(e.target.name!=='pCoverAt') return; const v = e.target.value, p = AT.find(a => a[0]===v)[2], c = { ...now(), focus:`${p} 30%`, focusM:`${p} 30%` }; S.cover = c; dirty.cover = true; drawCover(); $(`[name=pCoverAt][value=${v}]`).focus(); });
    $('#pCoverRm').addEventListener('click', () => { S.cover = null; dirty.cover = true; setErr('pCoverF', ''); drawCover(); $('#pCoverF').focus(); say('pCover', 'Zdjęcie zdjęte z góry strony. Zapisz profil, żeby potwierdzić.'); });
    $('#pCoverUndo').addEventListener('click', () => { if(start){ S.cover = undefined; dirty.cover = false; } else { S.cover = { ...portal, base:true }; dirty.cover = true; } setErr('pCoverF', ''); drawCover(); $('#pCoverF').focus(); say('pCover', 'Wróciło poprzednie zdjęcie.'); });
    drawCover();

    /* ═════ zapis ═════ */
    const url = v => Pr.socialUrl('www', v);
    function check(){
      let ok = true; const bad = (id, msg) => { setErr(id, msg); if(msg) ok = false; };
      ['pStylesPick','pStyleOwn','pAromaQ','pPartnerQ','pCoverF'].forEach(id => setErr(id, ''));   // podpowiedzi o limitach nie blokują zapisu
      if(dirty.aromas || dirty.partners) S.aromas.forEach((a, i) => { if(asks(a)) bad(`pAromaR${i}`, a.relation==='none' ? '' : 'Zaznacz odpowiedź. Goście muszą wiedzieć, czy to współpraca.'); });
      if(dirty.partners) S.partners.forEach((x, i) => { bad(`pPartD${i}`, x.desc ? '' : 'Napisz jednym zdaniem, na czym polega współpraca.'); bad(`pPartU${i}`, x.url ? (url(x.url).msg ? 'Wpisz pełny adres strony marki, np. stronamarki.pl.' : '') : ''); bad(`pPartR${i}`, x.paid==null ? 'Zaznacz odpowiedź. Od niej zależy podpis na profilu.' : ''); });
      return ok;
    }
    function patch(){
      const out = {}, bare = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v!=='' && v!==undefined && v!==false));
      if(dirty.styles){ out.styles = S.styles.map(s => bare({ id:s.id, name:s.name, desc:s.desc, favorite:s.favorite, photo:s.photo, src:s.src })); out.style = S.styles.map(stName).join(', '); }
      if(dirty.aromas){ out.aromaList = S.aromas.map(a => bare({ ...a, favorite:true })); out.aromas = S.aromas.map(a => a.name).join(', '); }   // lista nazywa się „Ulubione aromaty”, więc wybór właściciela to ulubione
      if(dirty.partners) out.partnerships = S.partners.map(x => ({ ...x, url:x.url ? url(x.url).url : '', ...(x.products ? { products:x.products.filter(p => (x.productIds||[]).includes(p.id)) } : {}) }));
      if(dirty.cover) out.cover = S.cover && S.cover.base ? undefined : S.cover;                                 // powrót do zdjęcia z portalu kasuje własny zapis
      return out;
    }
    return { check, patch };
  }

  W.AWProfileEditor = { cover, craft, bind, MAX };
})();
