/* aufguss.world: cechy obiektów, karty sportowe, oceny gości (window.AWVenue). Jedno źródło dla mapy (filtry),
   karty obiektu (silne strony, „Co znajdziesz”, karty sportowe, oceny), panelu obiektu (uzupełnianie cech) i panelu
   administratora (nowe cechy). Projekt: design-refresh-2026/09-mapa-jak-booking.md.
   Wymaga: aw.js (AW), data/features-data.js, data/venue-features-data.js; opcjonalnie aw-pricing.js (bilet od ręki).
   Styl: assets/aw-venue.css (dołącza się sam).

   Dane obiektu: AUFGUSS_VENUE_FEATURES[id] = { f:{cecha:wartość}, cards:{program:{variants,excluded,gives,limits,surcharge,checkin}}, src[], verified, by }
   + nadpisania obiektu z panelu (localStorage aw-venue-feat-<id>) + cechy dodane przez administratora (aw-features-extra). */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A ? A.esc : (s=>String(s));
  const ls = {
    get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  };
  const SELF = document.currentScript && document.currentScript.src;
  if(SELF && !document.querySelector('link[href*="aw-venue.css"]')){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = SELF.replace(/aw-venue\.js(\?.*)?$/, 'aw-venue.css'); document.head.appendChild(l);
  }

  /* ── słownik (z cechami dodanymi przez administratora) ── */
  const CATS = W.AUFGUSS_FEATURE_CATS || [];
  const BENEFITS = W.AUFGUSS_BENEFITS || [];
  const FEATURES = () => [...(W.AUFGUSS_FEATURES || []), ...ls.get('aw-features-extra', [])];
  const feat = id => FEATURES().find(f=>f.id===id);
  const optName = (f, v) => ((f.options||[]).find(o=>o.v===v)||{}).n || v;
  const benefit = id => BENEFITS.find(b=>b.id===id) || { id, name:id };

  /* ── ikony (SVG, bez emoji) ── */
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    aufguss: P('<path d="M4 15c2.5-1.5 4.5-1.5 7 0s4.5 1.5 9 0"/><path d="M8 11c0-2 1.5-2.5 1.5-4.5M12 11c0-2 1.5-2.5 1.5-4.5M16 11c0-2 1.5-2.5 1.5-4.5"/><path d="M4 19h16"/>'),
    tree: P('<path d="M12 3l-5 7h3l-4 6h12l-4-6h3z"/><path d="M12 16v5"/>'),
    music: P('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    towel: P('<path d="M6 4h12v16H6z"/><path d="M6 8h12M10 4v4"/>'),
    water: P('<path d="M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M3 18.5c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M12 3.5c2 2.6 3 4.3 3 5.7a3 3 0 0 1-6 0c0-1.4 1-3.1 3-5.7z"/>'),
    sauna: P('<path d="M4 20V9l8-5 8 5v11z"/><path d="M8 20v-5h8v5M9 11.5h6"/>'),
    moon: P('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'),
    card: P('<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h4"/>'),
    food: P('<path d="M7 3.5v7a2 2 0 0 0 2 2v8M7 3.5v4M11 3.5v4M9 3.5v4"/><path d="M16.5 20.5V3.5c-2 1.5-3 4-3 7h3"/>'),
    bottle: P('<path d="M10 3.5h4v3l1.5 2.5v11h-7V9L10 6.5z"/><path d="M8.5 13h7"/>'),
    bed: P('<path d="M3.5 18.5v-10M3.5 15h17v3.5M20.5 15v-3a2.5 2.5 0 0 0-2.5-2.5h-7v5.5"/><circle cx="7" cy="12" r="1.8"/>'),
    key: P('<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12h9M17 12v3M20 12v2"/>'),
    pool: P('<path d="M3 17c2 1.3 4 1.3 6 0s4-1.3 6 0 4 1.3 6 0"/><path d="M8 14V6a2 2 0 0 1 4 0M14 14V6a2 2 0 0 1 4 0M8 9h6M8 12h6"/>'),
    hands: P('<path d="M7 20c-2-2-3-4-3-7l2-4 2 2v-5l2-1 1 6"/><path d="M17 20c2-2 3-4 3-7l-2-4-2 2v-5l-2-1-1 6"/>'),
    kids: P('<circle cx="12" cy="6" r="2.5"/><path d="M8 21l1-7-2-3 5-2 5 2-2 3 1 7"/>'),
    adult: P('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10.5h1.5V16M13 11.5a1.5 1.5 0 1 1 3 0c0 1-1.5 1.3-1.5 2.2h0a1.6 1.6 0 1 0 1.6 1.6"/>'),
    parking: P('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M10 16.5V8h3a2.5 2.5 0 0 1 0 5h-3"/>'),
    clock: P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    access: P('<circle cx="11" cy="4.5" r="1.8"/><path d="M11 7.5v6h5l2 5"/><path d="M8 10.5a5 5 0 1 0 6.5 7"/>'),
    ticket: P('<path d="M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3z"/><path d="M14.5 8.5v1.5M14.5 11.5v1M14.5 14v1.5"/>'),
    star: P('<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>'),
    check: P('<path d="M4.5 12.5l5 5 10-11"/>'),
    dash: P('<path d="M6 12h12"/>'),
    help: P('<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.4M12 16.5v.1"/>'),
    bell: P('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  };
  const icon = f => ICON[(f && f.icon) || ''] || ICON.check;

  /* ── wartości cech ── */
  const DATA = () => W.AUFGUSS_VENUE_FEATURES || {};
  function record(objId){
    const base = DATA()[objId] || {};
    const local = ls.get(`aw-venue-feat-${objId}`, null);
    if(!local) return { f:{ ...(base.f||{}) }, cards:{ ...(base.cards||{}) }, tx:base.tx||null, src:base.src||[], verified:base.verified||null, by:base.by||null, notes:base.notes||'' };
    return { f:{ ...(base.f||{}), ...(local.f||{}) }, cards:{ ...(base.cards||{}), ...(local.cards||{}) }, tx:local.tx||base.tx||null, src:base.src||[], verified:local.verified||base.verified, by:'venue', notes:base.notes||'' };
  }
  function saveRecord(objId, rec){ ls.set(`aw-venue-feat-${objId}`, { f:rec.f, cards:rec.cards, verified:new Date().toISOString().slice(0,10) }); }
  const val = (objId, fid) => record(objId).f[fid];
  const known = (objId, fid) => { const v = val(objId, fid); return v!==undefined && v!==null && !(Array.isArray(v) && !v.length && fid!=='benefit_cards'); };

  /* czy obiekt spełnia filtr cechy: want = true | [wartości] */
  function hasFeat(objId, fid, want){
    const f = feat(fid); const v = val(objId, fid);
    if(v===undefined || v===null) return false;
    if(f && f.type==='bool') return v===true;
    if(want===true || want==null){
      if(f && f.filterValues) return [].concat(v).some(x=>f.filterValues.includes(x));
      if(Array.isArray(v)) return v.length>0;
      return v!=='none' && v!==false;
    }
    const arr = [].concat(want);
    return [].concat(v).some(x=>arr.includes(x));
  }

  /* ── oceny gości (skala 1–10, jak Booking) ── */
  const RCATS = [ ['ceremonie','Ceremonie'], ['czystosc','Czystość'], ['zasady','Zasady saunowania'], ['atmosfera','Cisza i atmosfera'], ['obsluga','Obsługa'], ['cena','Stosunek ceny do jakości'] ];
  /* Ocena główna = ocena Google (1–5) × 2, z liczbą opinii Google (data/google-ratings-data.js).
     Oceny w kategoriach wystawiają goście aufguss.world po wizycie (localStorage aw-ratings w prototypie). */
  const GOOGLE = () => W.AUFGUSS_GOOGLE_RATINGS || {};
  function rating(objId){
    const g = GOOGLE()[objId] || null;
    const mine = ls.get('aw-ratings', []).filter(r=>r.objId===Number(objId));
    if(!g && !mine.length) return null;
    const own = mine.length ? { n:mine.length, avg:mine.reduce((a,r)=>a+r.score,0)/mine.length, cats:{} } : null;
    if(own) RCATS.forEach(([k])=>{ const l = mine.filter(r=>r.cats && r.cats[k]); if(l.length) own.cats[k] = l.reduce((a,r)=>a+r.cats[k],0)/l.length; });
    return g ? { avg:Math.min(10, g.g*2), n:g.n, google:g, own } : { avg:own.avg, n:own.n, google:null, own };
  }
  const ratingWord = a => a>=9 ? 'Znakomity' : a>=8.5 ? 'Wspaniały' : a>=8 ? 'Bardzo dobry' : a>=7 ? 'Dobry' : 'Przyzwoity';
  const fmtScore = a => a.toFixed(1).replace('.', ',');
  const fmtN = n => Number(n).toLocaleString('pl-PL');
  function ratingBadge(objId, opts={}){
    const r = rating(objId);
    if(!r) return opts.empty ? `<span class="awv-score is-none">Brak ocen</span>` : '';
    const cnt = `${fmtN(r.n)} ${plural(r.n,'opinia','opinie','opinii')}${r.google?' Google':''}`;
    const sr = r.google ? `Ocena ${fmtScore(r.avg)} na 10, czyli ${fmtScore(r.google.g)} na 5 w Google, ${cnt}` : `Ocena ${fmtScore(r.avg)} na 10, ${cnt}`;
    return `<span class="awv-score${opts.lg?' awv-score--lg':''}"><span class="awv-score__n" aria-hidden="true">${fmtScore(r.avg)}</span><span class="awv-score__t" aria-hidden="true"><span class="w">${ratingWord(r.avg)}</span><span class="c">${cnt}</span></span><span class="aw-sr">${sr}</span></span>`;
  }
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  function addRating(rec){ const all = ls.get('aw-ratings', []); all.push({ ...rec, objId:Number(rec.objId), at:new Date().toISOString() }); ls.set('aw-ratings', all); }

  /* ── bilet od ręki ── */
  const P$ = () => W.AWPrice;
  const hasTickets = objId => !!(P$() && P$().isLive(objId));
  function ticketFrom(objId){ const p = P$(); if(!p) return null; const c = p.get(objId); if(!c || !p.isLive(objId)) return null; const v = p.fromPrice(c); return v==null ? null : p.fmt(v, c.currency); }
  function ticketBadge(objId, opts={}){
    if(!hasTickets(objId)) return '';
    const from = ticketFrom(objId);
    return `<span class="awv-tix${opts.sm?' awv-tix--sm':''}">${ICON.ticket}<span>Bilet od ręki${from?` <span class="from">od ${esc(from)}</span>`:''}</span></span>`;
  }

  /* ── silne strony (plakietki) ── */
  function strengths(objId){
    const rec = record(objId), out = [];
    FEATURES().forEach(f=>{
      if(!f.strong) return;
      const v = rec.f[f.id]; if(v===undefined || v===null) return;
      if(f.id==='outdoor_area' && rec.f.open_air===true) return;
      if(f.type==='bool'){ if(v===true) out.push({ id:f.id, label:f.strongLabel || f.name, icon:icon(f) }); return; }
      if(f.type==='cards'){ const l = (v||[]).map(p=>benefit(p).name); if(l.length) out.push({ id:'cards', label: l.length>3 ? `Karty: ${l.slice(0,3).join(', ')} +${l.length-3}` : `Karty: ${l.join(', ')}`, icon:ICON.card, card:true }); return; }
      const vals = [].concat(v).filter(x=>Array.isArray(f.strong) ? f.strong.includes(x) : true);
      if(!vals.length) return;
      if(f.id==='cooling'){ const best = vals.map(x=>(f.options||[]).find(o=>o.v===x)).sort((a,b)=>b.rank-a.rank)[0]; out.push({ id:f.id, label:`Schładzanie: ${best.n.split(':')[0].toLowerCase()}`, icon:icon(f) }); return; }
      if(f.id==='textile_free'){ out.push({ id:f.id, label:vals[0]==='naturist' ? 'Obiekt naturystyczny' : 'Sauny bez strojów kąpielowych', icon:icon(f), rule:true }); return; }
      if(f.id==='ceremonies'){ out.push({ id:f.id, label: vals[0]==='daily' ? 'Ceremonie codziennie' : 'Ceremonie w weekendy', icon:icon(f) }); return; }
      if(f.id==='spa_in_lodging'){ out.push({ id:f.id, label:'Strefa saun w cenie noclegu', icon:icon(f) }); return; }
      if(f.id==='own_food'){ out.push({ id:f.id, label:'Własne jedzenie i picie dozwolone', icon:icon(f) }); return; }
      if(f.id==='restaurant'){ out.push({ id:f.id, label:'Restauracja', icon:icon(f) }); return; }
      const shortL = vals.map(x=>((f.options||[]).find(o=>o.v===x)||{}).s).filter(Boolean);
      if(shortL.length){ out.push({ id:f.id, label:shortL.join(', '), icon:icon(f) }); return; }
      out.push({ id:f.id, label:`${f.name}: ${vals.map(x=>optName(f,x)).join(', ')}`, icon:icon(f) });
    });
    // kolejność: zasady saunowania, ceremonie, karty, reszta
    const order = ['textile_free','ceremonies','ceremonies_music','cooling'];
    return out.sort((a,b)=> (order.indexOf(a.id)+1 || (a.card?5:9)) - (order.indexOf(b.id)+1 || (b.card?5:9)));
  }
  function strengthsHtml(objId, opts={}){
    const s = strengths(objId); const lim = opts.limit || s.length;
    if(!s.length) return '';
    return `<ul class="awv-strong${opts.sm?' awv-strong--sm':''}" aria-label="Silne strony obiektu">${s.slice(0,lim).map(x=>`<li class="${x.card?'is-card':''}${x.rule?' is-rule':''}">${x.icon}<span>${esc(x.label)}</span></li>`).join('')}${s.length>lim?`<li class="is-more"><span>+${s.length-lim}</span></li>`:''}</ul>`;
  }

  /* ── „Co znajdziesz w obiekcie”: wszystkie cechy w kategoriach, brak danych jawnie ── */
  function featuresSection(objId, opts={}){
    const rec = record(objId); const lv = opts.level || 2;
    const groups = CATS.map(c=>({ c, list:FEATURES().filter(f=>f.cat===c.id && f.type!=='cards') })).filter(g=>g.list.length);
    const row = f => {
      const v = rec.f[f.id];
      if(f.dependsOn && rec.f[f.dependsOn]!==true) return '';
      if(v===undefined || v===null) return `<li class="is-unknown" data-fid="${esc(f.id)}">${ICON.help}<span><span class="k">${esc(f.name)}</span><span class="v">Brak informacji</span></span><button type="button" class="awv-hint" data-hint="${esc(f.id)}">Wiesz? Podpowiedz</button></li>`;
      const ord = x => { const i = (f.options||[]).findIndex(o=>o.v===x); return i<0 ? 99 : i; };
      let txt; if(f.type==='bool') txt = v ? 'Tak' : 'Nie'; else txt = [].concat(v).slice().sort((a,b)=>ord(a)-ord(b)).map(x=>optName(f,x)).join(', ');
      const neg = (f.type==='bool' && !v) || v==='none' || v==='banned' || v==='textile' || (f.id==='cooling' && [].concat(v).length===1 && v[0]==='shower');
      return `<li class="${neg?'is-no':'is-yes'}">${neg?ICON.dash:icon(f)}<span><span class="k">${esc(f.name)}</span><span class="v">${esc(txt)}</span></span></li>`;
    };
    const tx = rec.tx || {};
    const txRow = (k, v, no) => v ? `<li class="${no?'is-no':'is-yes'}">${no?ICON.dash:ICON.towel}<span><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></span></li>`
      : `<li class="is-unknown">${ICON.help}<span><span class="k">${esc(k)}</span><span class="v">Brak informacji</span></span></li>`;
    const rent = (yes, price) => yes===true ? ('Do wypożyczenia' + (price ? ', ' + price : '')) : yes===false ? 'Nie ma wypożyczenia' : '';
    const txRows = txRow('Ręcznik', rent(tx.towel_rent, tx.towel_price), tx.towel_rent===false)
      + txRow('Szlafrok', rent(tx.robe_rent, tx.robe_price), tx.robe_rent===false)
      + (tx.included ? txRow('W cenie biletu', tx.included) : '')
      + (tx.slippers ? txRow('Klapki', { rent:'Do wypożyczenia', buy:'Do kupienia na miejscu', yes:'Dostępne na miejscu' }[tx.slippers]) : '');
    const txGroup = `<div class="awv-feat__grp"><h${lv+1} class="awv-feat__h">Ręczniki i szlafroki</h${lv+1}><ul>${txRows}</ul></div>`;
    const src = rec.by==='venue' ? `Dane uzupełnione przez obiekt${rec.verified?`, ${esc(rec.verified)}`:''}.` : rec.by==='research' ? `Dane zebrane przez redakcję ze strony i regulaminu obiektu${rec.verified?`, ${esc(rec.verified)}`:''}.` : 'Obiekt nie uzupełnił jeszcze cech.';
    return `<section class="awv-feat" id="${opts.id||'cechy'}" aria-labelledby="awvFeatH">
      <h${lv} class="aw-display-l" id="awvFeatH">Co znajdziesz w obiekcie</h${lv}>
      <p class="awv-sub">${src} ${rec.src && rec.src.length ? `<a class="aw-link" href="${esc(rec.src[0])}" target="_blank" rel="noopener">Źródło<span class="aw-sr"> (nowa karta)</span></a>` : ''}</p>
      <div class="awv-feat__grid">${groups.map(g=>{ const rows = g.list.map(row).join(''); return rows ? `<div class="awv-feat__grp"><h${lv+1} class="awv-feat__h">${esc(g.c.name)}</h${lv+1}><ul>${rows}</ul></div>` : ''; }).join('')}${txGroup}</div>
      <p class="awv-hint-msg" role="status" id="awvHintMsg"></p>
    </section>`;
  }
  function bindHints(root, objId){
    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-hint]'); if(!b) return;
      const f = feat(b.dataset.hint); if(!f) return;
      const opts = f.type==='bool' ? [{v:true,n:'Tak'},{v:false,n:'Nie'}] : (f.options||[]);
      const li = b.closest('li');
      li.insertAdjacentHTML('beforeend', `<span class="awv-hint-pick" role="group" aria-label="Podpowiedz: ${esc(f.name)}">${opts.map(o=>`<button type="button" class="aw-chip" data-hv="${esc(JSON.stringify(o.v))}">${esc(o.n)}</button>`).join('')}</span>`);
      b.remove(); li.querySelector('[data-hv]').focus();
    });
    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-hv]'); if(!b) return;
      const li = b.closest('li'); const fid = li.dataset.fid;
      const all = ls.get('aw-feat-suggest', []); all.push({ objId:Number(objId), fid, v:JSON.parse(b.dataset.hv), at:new Date().toISOString() }); ls.set('aw-feat-suggest', all);
      li.querySelector('.awv-hint-pick').outerHTML = `<span class="awv-hint-done">Dziękujemy. Obiekt potwierdzi informację.</span>`;
      const m = root.querySelector('#awvHintMsg'); if(m) m.textContent = 'Podpowiedź zapisana. Obiekt zobaczy ją w swoim panelu.';
    });
  }

  /* ── karty sportowe ── */
  const MYK = 'aw-my-cards';
  const myCards = () => ls.get(MYK, []);
  const setMyCards = list => ls.set(MYK, list);
  function myCardHere(objId){
    const rec = record(objId); const mine = myCards(); if(!mine.length) return null;
    for(const m of mine){
      const c = rec.cards[m.program]; const listed = (rec.f.benefit_cards||[]).includes(m.program);
      if(!listed && !c) continue;
      const excluded = c && c.excluded && m.variant && c.excluded.includes(m.variant);
      const okVar = !c || !c.variants || !c.variants.length || !m.variant || c.variants.includes(m.variant);
      return { mine:m, card:c||{}, ok:!excluded && okVar, excluded:!!excluded };
    }
    return { none:true, mine:mine[0] };
  }
  function cardsSection(objId, opts={}){
    const rec = record(objId); const list = rec.f.benefit_cards;
    const lv = opts.level || 2;
    const me = myCardHere(objId);
    const meHtml = !me ? '' : me.none
      ? `<div class="awv-mycard is-no">${ICON.card}<p>${list===undefined ? `Nie wiemy jeszcze, czy Twoja karta <strong>${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}</strong> jest tu honorowana.` : `<strong>Twoja karta ${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}</strong> nie jest tu honorowana.`}</p></div>`
      : `<div class="awv-mycard${me.ok?'':' is-no'}">${ICON.card}<p><strong>Twoja karta ${esc(benefit(me.mine.program).name)}${me.mine.variant?` ${esc(me.mine.variant)}`:''}:</strong> ${me.excluded ? 'ten wariant nie jest honorowany w obiekcie.' : esc(me.card.gives || 'honorowana w obiekcie')}${me.card.limits?`, ${esc(me.card.limits)}`:''}${me.card.surcharge?`. Dopłata: ${esc(me.card.surcharge)}`:''}.</p></div>`;
    if(list===undefined) return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH"><h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      ${meHtml}<p class="awv-sub">Obiekt nie podał, czy honoruje karty sportowe (Multisport, Medicover Sport, PZU Sport…).</p></section>`;
    if(!list.length) return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH"><h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      ${meHtml}<p class="awv-sub">Obiekt nie honoruje kart sportowych.</p></section>`;
    return `<section class="awv-cards" id="${opts.id||'karty'}" aria-labelledby="awvCardsH">
      <h${lv} class="aw-display-l" id="awvCardsH">Karty sportowe</h${lv}>
      <p class="awv-sub">Kartę sprawdza kasa przy wejściu: zabierz kartę albo aplikację i dokument tożsamości. Kart nie da się użyć do zakupu w portalu, bo operator rozlicza wizytę bezpośrednio z obiektem.</p>
      ${meHtml}
      <div class="awv-tablewrap"><table class="awv-table">
        <thead><tr><th scope="col">Karta</th><th scope="col">Co daje</th><th scope="col">Limity</th><th scope="col">Dopłata</th></tr></thead>
        <tbody>${list.map(p=>{ const c = rec.cards[p] || {}; const b = benefit(p);
          return `<tr><th scope="row"><span class="awv-cardname">${ICON.card}${esc(b.name)}</span>${c.variants&&c.variants.length?`<span class="awv-var">${esc(c.variants.join(', '))}</span>`:''}${c.excluded&&c.excluded.length?`<span class="awv-var is-no">nie: ${esc(c.excluded.join(', '))}</span>`:''}</th>
            <td>${esc(c.gives||'Honorowana, szczegóły w kasie obiektu')}</td><td>${esc(c.limits||'–')}</td><td>${esc(c.surcharge||'–')}</td></tr>`; }).join('')}</tbody>
      </table></div>
      ${rec.verified?`<p class="awv-meta">Warunki programów często się zmieniają. Stan na ${esc(rec.verified)}${rec.by==='venue'?', według obiektu':', według regulaminu obiektu'}.</p>`:''}
      <p class="awv-meta"><a class="aw-link" href="account.html?view=karty">${myCards().length?'Zmień swoje karty':'Masz kartę sportową? Dodaj ją do profilu'}</a>, a przy każdym obiekcie zobaczysz, co dokładnie Ci daje.</p>
    </section>`;
  }

  /* ── kompletność profilu (panel obiektu, powiadomienia o nowych cechach) ── */
  function completeness(objId){
    const rec = record(objId); const list = FEATURES().filter(f=>!(f.dependsOn && rec.f[f.dependsOn]!==true));
    const missing = list.filter(f=>{ const v = rec.f[f.id]; return v===undefined || v===null; });
    return { pct: Math.round(100*(list.length-missing.length)/(list.length||1)), missing, total:list.length };
  }
  const SEEN = id => `aw-feat-seen-${id}`;
  function newFeatures(objId){ const seen = ls.get(SEEN(objId), null); return FEATURES().filter(f=> f.added && (!seen || f.added > seen) && !known(objId, f.id)); }
  const markSeen = objId => ls.set(SEEN(objId), new Date().toISOString());
  // popularność filtrów (do komunikatu „N osób filtrowało po…”); dane przykładowe + realne kliknięcia z mapy
  function filterStats(fid){ const own = ls.get('aw-filter-stats', {})[fid] || 0; let x = 0; for(const ch of fid) x = (x*31 + ch.charCodeAt(0))>>>0; return 300 + (x % 2400) + own; }
  function countFilter(fid){ const s = ls.get('aw-filter-stats', {}); s[fid] = (s[fid]||0)+1; ls.set('aw-filter-stats', s); }

  /* ── „Powiadom mnie, gdy bilety będą w portalu” ── */
  const NK = 'aw-notify-tickets';
  const notifyOn = objId => ls.get(NK, []).includes(Number(objId));
  function notifyToggle(objId){ const a = ls.get(NK, []); const i = a.indexOf(Number(objId)); if(i<0) a.push(Number(objId)); else a.splice(i,1); ls.set(NK, a); return i<0; }
  const notifyCount = objId => { let x = (Number(objId)*40503)>>>0; return 12 + (x % 180) + (notifyOn(objId)?1:0); };

  W.AWVenue = { CATS, BENEFITS, FEATURES, feat, optName, benefit, ICON, icon, record, saveRecord, val, known, hasFeat,
    RCATS, rating, ratingBadge, ratingWord, fmtScore, fmtN, addRating, hasTickets, ticketFrom, ticketBadge,
    strengths, strengthsHtml, featuresSection, bindHints, myCards, setMyCards, myCardHere, cardsSection,
    completeness, newFeatures, markSeen, filterStats, countFilter, notifyOn, notifyToggle, notifyCount, plural };
})();
