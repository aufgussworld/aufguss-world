/* aufguss.world: plan ceremonii dnia (window.AWDay)
   Wymaga: aw.js (window.AW), data/dayplan-data.js. Style: assets/aw-dayplan.css.
   Zmiany z panelu obiektu (manage-plan.html) są w localStorage 'aw-dayplan-v1' i mają pierwszeństwo przed danymi demo. */
(function(){
  const A = window.AW;
  const DATA = window.AUFGUSS_DAYPLANS || {};
  const EXTRA_FLAGS = window.AUFGUSS_DAYPLAN_FLAGS || {};
  const STORE = 'aw-dayplan-v1';
  const esc = A.esc;
  const DOW = ['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'];
  const DOW_SHORT = ['nd','pn','wt','śr','czw','pt','sob'];
  const MON_GEN = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const SCOPE_KEY = { miedzynarodowe:'intl', krajowe:'nat', lokalne:'local' };

  /* ── daty (czas lokalny, bez UTC) ── */
  const pad = n => String(n).padStart(2,'0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const fromIso = s => new Date(s+'T12:00:00');
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate()+n); return iso(d); };
  const diffDays = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
  function dayName(s, opts={}){
    const d = fromIso(s), rel = diffDays(today(), s);
    const long = `${DOW[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}`;
    if(opts.short) return rel===0 ? 'Dziś' : rel===1 ? 'Jutro' : `${DOW_SHORT[d.getDay()]} ${d.getDate()}`;
    return rel===0 ? `Dziś, ${long}` : rel===1 ? `Jutro, ${long}` : long.charAt(0).toUpperCase()+long.slice(1);
  }
  // minuty od północy; seanse po północy (00:00–04:59) należą do tego samego dnia planu
  const mins = t => { const [h,m] = String(t).split(':').map(Number); return ((h < 5 ? h+24 : h) * 60) + (m||0); };
  const nowMins = () => { const d = new Date(); return d.getHours()*60 + d.getMinutes(); };

  /* ── dane: demo + zmiany z panelu ── */
  function overrides(){ try{ return JSON.parse(localStorage.getItem(STORE)) || {}; }catch(e){ return {}; } }
  function saveOverride(objId, patch){
    const all = overrides(); all[objId] = Object.assign({}, all[objId]||{}, patch);
    localStorage.setItem(STORE, JSON.stringify(all));
  }
  function clearOverride(objId){ const all = overrides(); delete all[objId]; localStorage.setItem(STORE, JSON.stringify(all)); }
  /* Przykładowy plan (prototyp) dla obiektu, który nie podał własnego: stały dla danego id, bez nazwisk.
     Nie trafia do planIds(), więc nie pojawia się w „Dziś w saunie" ani w profilach saunamistrzów. */
  const SAUNAS = [['Sauna fińska','90°C'],['Sauna ziołowa','80°C'],['Bania','70°C'],['Sauna panoramiczna','85°C'],['Sauna ogrodowa','90°C']];
  const NAMES = ['Aufguss klasyczny','Aufguss ziołowy','Aufguss cytrusowy','Aufguss miodowy z peelingiem','Rytuał z wenikiem','Aufguss leśny','Aufguss eukaliptusowy','Aufguss lodowy','Aufguss wieczorny ze świecami','Aufguss pokazowy'];
  function demoPlan(objId){
    const o = (window.AUFGUSS_OBJECTS||[]).find(x => x.id===objId); if(!o) return null;
    let seed = objId * 7919 + 17; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const sau = SAUNAS.slice().sort(() => rnd() - .5).slice(0, 2 + Math.floor(rnd()*2));
    const first = 11 + Math.floor(rnd()*3), last = 20 + Math.floor(rnd()*2), step = rnd() < .5 ? 1 : 1.5;
    const rows = (from, to) => { const out = []; let k = 0;
      for(let h = from; h <= to; h += step){ const [sn, tmp] = sau[k % sau.length];
        out.push({ t:`${pad(Math.floor(h))}:${h%1 ? '30' : '00'}`, n: NAMES[Math.floor(rnd()*NAMES.length)], s:sn, tmp }); k++; }
      return out; };
    return { demo:true, assign:false, base:{ weekday: rows(first, last), sat: rows(first-1, last+1) }, special:[], days:{},
      note:'Przykładowy plan w prototypie portalu. Obiekt nie opublikował jeszcze swojego planu ceremonii.' };
  }
  function plan(objId){
    const o = overrides()[objId];
    const base = DATA[objId] || (o ? null : demoPlan(objId));
    if(!base && !o) return null;
    const P = Object.assign({ assign:true, base:{ weekday:[] }, special:[], days:{} }, JSON.parse(JSON.stringify(base||{})));
    if(o){ if(o.base) P.base = o.base; if('assign' in o) P.assign = o.assign; if(o.note!=null) P.note = o.note;
      if(o.duty) P.duty = o.duty; if(o.dutyDefault) P.dutyDefault = o.dutyDefault; P.days = Object.assign({}, P.days, o.days||{}); }
    return P;
  }
  const planIds = () => [...new Set([...Object.keys(DATA), ...Object.keys(overrides())])].map(Number);
  function pickBase(B, dow){
    if(dow===6) return B.sat || B.weekday || [];
    if(dow===0) return B.sun || B.sat || B.weekday || [];
    return B.weekday || [];
  }
  const rowKey = r => `${r.t}|${r.n}`;
  const uniq = a => [...new Set(a.filter(Boolean))];

  /* Plan konkretnego dnia: { mode:'base'|'plus'|'only', rows, duty, label, scope, eventId, tournament, note, assign } */
  function resolve(objId, day){
    const P = plan(objId); if(!P) return null;
    const dow = fromIso(day).getDay();
    const spec = (P.days && P.days[day]) || (P.special||[]).find(s => (s.date && s.date===day) || (s.offset!=null && addDays(today(), s.offset)===day)) || null;
    const mode = spec ? (spec.mode || 'base') : 'base';
    const baseDuty = (P.duty && P.duty[dow]) || P.dutyDefault || [];
    const duty = spec && spec.dutyAll ? spec.dutyAll.slice() : uniq([...(mode==='only' ? [] : baseDuty), ...((spec && spec.duty) || [])]);
    let rows = mode==='only' ? [] : pickBase(P.base, dow).map(r => ({ ...r, m: r.m ? r.m.slice() : [] }));
    if(P.assign && mode!=='only' && baseDuty.length){ // demo: rotacja dyżurnych po seansach
      let i = 0; rows.forEach(r => { if(!r.quiet && !r.m.length){ r.m = [baseDuty[i % baseDuty.length]]; i++; } });
    }
    if(!P.assign) rows.forEach(r => { r.m = []; });
    if(spec && spec.assignMap) rows.forEach(r => { if(spec.assignMap[rowKey(r)]) r.m = spec.assignMap[rowKey(r)].slice(); });
    const extras = ((spec && spec.rows) || []).map(r => ({ ...r, m:(r.m||[]).slice(), extra:true }));
    rows = rows.concat(extras).sort((a,b) => mins(a.t) - mins(b.t));
    return { objId, day, mode, rows, duty, assign:P.assign, demo:!!P.demo,
      label: spec && spec.label, scope: spec && spec.scope, eventId: spec && spec.eventId, tournament: spec && spec.tournament,
      note: (spec && spec.note) || P.note || '' };
  }

  /* ── osoby ── */
  let PIDX = null;
  function person(name){
    if(!PIDX){ PIDX = new Map(); Object.values(window.AUFGUSS_PEOPLE||{}).flat().forEach(p => { if(!PIDX.has(p.name) || p.rank) PIDX.set(p.name, p); }); }
    const p = PIDX.get(name) || {};
    return { name, flag: p.flag || EXTRA_FLAGS[name] || '', rank: p.rank || null, country: p.country || '' };
  }
  const personLink = n => { const p = person(n); return `<a class="dp-person" href="${A.masterHref(n)}">${A.flag(p.flag, '')}<span>${esc(n)}</span></a>`; };

  /* ── obiekt ── */
  const nice = n => (n && n.length > 6 && n === n.toUpperCase() && /[A-Z]/.test(n)) ? n.toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (m,a,b)=>a+b.toUpperCase()) : (n||'');
  const objectOf = id => (window.AUFGUSS_OBJECTS||[]).find(o => o.id === Number(id)) || null;

  /* ── stan „teraz" ── */
  function states(D){
    const out = new Map();
    if(D.day !== today()) return out;
    const now = nowMins();
    let nextSet = false;
    D.rows.forEach((r, i) => {
      const s = mins(r.t), dur = r.end ? (mins(r.end) - s) : (r.d || 15);
      if(now >= s && now < s + dur) out.set(i, { k:'now', txt: r.quiet ? 'Teraz' : 'Teraz trwa' });
      else if(now >= s + dur) out.set(i, { k:'past' });
      else if(!nextSet && !r.quiet){ nextSet = true; const left = s - now;
        out.set(i, { k:'next', txt: left < 60 ? `Za ${left} min` : `Za ${Math.floor(left/60)} h${left%60 ? ` ${left%60} min` : ''}` }); }
    });
    return out;
  }

  function specialBanner(D){
    if(D.mode === 'base') return '';
    const sk = SCOPE_KEY[D.scope] || 'local';
    const scopeLbl = { intl:'Międzynarodowe', nat:'Krajowe', local:'W obiekcie' }[sk];
    let link = '';
    if(D.tournament) link = `<a class="aw-link" href="tournaments.html?t=${encodeURIComponent(D.tournament)}">Strona turnieju</a>`;
    else if(D.eventId) link = `<a class="aw-link" href="calendar.html?event=${D.eventId}">Wydarzenie w kalendarzu</a>`;
    const modeTxt = D.mode === 'only' ? 'Tylko plan specjalny. Zwykłych ceremonii tego dnia nie ma.' : 'Zwykły plan dnia i ceremonie dodatkowe.';
    return `<div class="dp-special dp-special--${sk}">
      <span class="dp-special__sq" aria-hidden="true"></span>
      <div><div class="dp-special__t">${esc(D.label || 'Dzień specjalny')}</div>
      <div class="dp-special__s">${scopeLbl}. ${modeTxt}</div></div>
      ${link}
    </div>`;
  }

  /* Plan dnia jako HTML. opts: { showDuty:true, hidePast:true, idp:'dp' } */
  function render(D, opts={}){
    if(!D) return `<p class="aw-empty">Obiekt nie podał planu ceremonii.</p>`;
    const st = states(D);
    const pastN = [...st.values()].filter(s => s.k==='past').length;
    const hidePast = opts.hidePast !== false && pastN > 0 && pastN < D.rows.length;
    const sk = SCOPE_KEY[D.scope] || 'local';
    const duty = opts.showDuty === false || D.demo ? '' : `<div class="dp-duty">
        <span class="dp-duty__k">${D.day === today() ? 'Dziś prowadzą' : 'Prowadzą'}</span>
        ${D.duty.length ? `<span class="dp-duty__v">${D.duty.map(personLink).join('')}</span>` : `<span class="dp-duty__none">Obiekt nie podał jeszcze saunamistrzów na ten dzień.</span>`}
      </div>`;
    const rows = D.rows.map((r, i) => {
      const s = st.get(i) || {};
      const cls = ['dp-row', r.quiet && 'is-quiet', r.extra && `is-extra is-${sk}`, s.k && `is-${s.k}`].filter(Boolean).join(' ');
      const meta = [r.s, r.tmp].filter(Boolean).join(', ');
      const people = (r.m && r.m.length) ? r.m.map(personLink).join('') : '';
      return `<li class="${cls}"${s.k==='past' && hidePast ? ' data-past hidden' : s.k==='past' ? ' data-past' : ''}>
        <span class="dp-t">${esc(r.t)}${r.end ? `<span class="dp-t__end">do ${esc(r.end)}</span>` : ''}</span>
        <span class="dp-main">
          <span class="dp-n">${esc(r.n)}</span>
          ${meta ? `<span class="dp-s">${esc(meta)}</span>` : ''}
          ${r.extra && D.mode!=='only' ? `<span class="dp-x"><span class="dp-x__sq" aria-hidden="true"></span>${esc(D.label ? (D.mode==='only' ? D.label : `Dodatkowo: ${D.label}`) : 'Ceremonia dodatkowa')}</span>` : ''}
        </span>
        <span class="dp-m">${people}</span>
        <span class="dp-state">${s.txt ? `<span class="dp-state__t dp-state__t--${s.k}">${s.txt}</span>` : s.k==='past' ? '<span class="aw-sr">Zakończone</span>' : ''}</span>
      </li>`;
    }).join('');
    const pastBtn = hidePast ? `<button type="button" class="dp-pastbtn" aria-expanded="false" data-dp-past>Pokaż wcześniejsze seanse (${pastN})</button>` : '';
    return `${specialBanner(D)}${duty}
      ${pastBtn}
      <ol class="dp-list${D.assign ? '' : ' no-assign'}">${rows || '<li class="dp-empty">Brak ceremonii w tym dniu.</li>'}</ol>
      ${!D.assign && !D.demo && D.rows.length ? `<p class="dp-note">Obiekt podaje dyżur dnia bez przypisania saunamistrzów do konkretnych seansów.</p>` : ''}
      ${D.note ? `<p class="dp-note">${esc(D.note)}${D.demo ? ` <a class="aw-link" href="manage-plan.html?id=${D.objId}">Prowadzisz ten obiekt? Dodaj prawdziwy plan i saunamistrzów</a>` : ''}</p>` : ''}`;
  }

  /* Pasek 7 dni (role=tablist) + plan. opts: { days:7, start:iso } */
  function mount(el, objId, opts={}){
    const n = opts.days || 7, start = opts.start || today();
    const days = Array.from({length:n}, (_, i) => addDays(start, i));
    const uid = 'dp' + Math.random().toString(36).slice(2,7);
    let cur = opts.day && days.includes(opts.day) ? opts.day : days[0];
    const tab = d => { const D = resolve(objId, d); const sk = D && D.mode!=='base' ? (SCOPE_KEY[D.scope]||'local') : '';
      return `<button type="button" role="tab" class="dp-tab" id="${uid}-t-${d}" aria-controls="${uid}-p" aria-selected="${d===cur}" tabindex="${d===cur?0:-1}" data-day="${d}">
        <span class="dp-tab__d">${dayName(d,{short:true})}</span>${sk ? `<span class="dp-tab__sq dp-tab__sq--${sk}" aria-hidden="true"></span><span class="aw-sr"> (dzień specjalny)</span>` : ''}</button>`; };
    el.innerHTML = `<div class="dp-tabs" role="tablist" aria-label="Dzień planu">${days.map(tab).join('')}</div>
      <div class="dp-panel" role="tabpanel" id="${uid}-p" tabindex="0"></div>`;
    const panel = el.querySelector('.dp-panel');
    const show = d => {
      cur = d;
      el.querySelectorAll('.dp-tab').forEach(b => { const on = b.dataset.day===d; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', `${uid}-t-${d}`);
      panel.innerHTML = `<h3 class="dp-day">${esc(dayName(d))}</h3>` + render(resolve(objId, d), opts);
      bindPast(panel);
      if(opts.onChange) opts.onChange(d);
    };
    el.querySelector('.dp-tabs').addEventListener('click', e => { const b = e.target.closest('.dp-tab'); if(b) show(b.dataset.day); });
    el.querySelector('.dp-tabs').addEventListener('keydown', e => {
      const list = [...el.querySelectorAll('.dp-tab')], i = list.findIndex(b => b.dataset.day===cur);
      let j = null;
      if(e.key==='ArrowRight') j = Math.min(list.length-1, i+1); else if(e.key==='ArrowLeft') j = Math.max(0, i-1);
      else if(e.key==='Home') j = 0; else if(e.key==='End') j = list.length-1;
      if(j!=null){ e.preventDefault(); show(list[j].dataset.day); list[j].focus(); }
    });
    show(cur);
    return { show, get day(){ return cur; } };
  }
  function bindPast(root){
    const b = root.querySelector('[data-dp-past]'); if(!b) return;
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      root.querySelectorAll('[data-past]').forEach(li => { li.hidden = !open; });
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Ukryj wcześniejsze seanse' : `Pokaż wcześniejsze seanse (${root.querySelectorAll('[data-past]').length})`;
    });
  }

  /* Gdzie prowadzi saunamistrz danego dnia: [{ objId, name, href, flag, city, D, rows, dutyOnly }] */
  function forMaster(name, day){
    return planIds().map(id => {
      const D = resolve(id, day); if(!D) return null;
      const rows = D.rows.filter(r => (r.m||[]).includes(name));
      const onDuty = D.duty.includes(name);
      if(!rows.length && !onDuty) return null;
      const o = objectOf(id) || {};
      return { objId:id, name: nice(o.name) || `Obiekt ${id}`, href: A.objectHref(o.name, id) + '#plan-dnia', flag: o.flag || A.flagOfCountry(o.country), country: o.country || '', D, rows, dutyOnly: !rows.length };
    }).filter(Boolean);
  }

  window.AWDay = { DATA, today, addDays, dayName, mins, resolve, render, mount, forMaster, planIds, plan, overrides, saveOverride, clearOverride, person, personLink, objectOf, nice, rowKey, pickBase, SCOPE_KEY, states, bindPast };
})();
