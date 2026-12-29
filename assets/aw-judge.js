/* aufguss.world: strona sędziego i szkoleniowca bez pełnego profilu (window.AWJudge). Styl: .aw-judge w aw.css, reszta to wspólne części profilu.
   Ładować po data/people-data.js, data/trainers-data.js, assets/aw.js, aw-profile.js, aw-secnav.js, aw-trainers.js, aw-lightbox.js i aw-gallery.js; używa go saunamaster.html.

   Mała strona onepage z tych samych części co profil saunamistrza: zdjęcie, pas pod nazwiskiem, menu sekcji. Pokazujemy wyłącznie dane z podanym
   źródłem (AUFGUSS_JUDGES, AUFGUSS_TRAINERS) i prawdziwe wydarzenia z kalendarza. Bez rangi, opinii, dyżurów i treści przykładowych.
   Sędziowie mają własne zdjęcia (AUFGUSS_JUDGES: cover, portrait, photos), szkoleniowcy w AUFGUSS_TRAINER_PHOTOS (pierwsze to portret), w tych samych układach co profil saunamistrza: szerokie zdjęcie albo portret obok nazwiska,
   a od trzech zdjęć także galeria. Kto własnych zdjęć jeszcze nie ma, dostaje zdjęcie miejsca, zawsze podpisane jako miejsce.
     AWJudge.of(nazwa)         → { p, judge, trainer } albo null, gdy osoba ma pełny profil (jest na liście saunamistrzów albo sama uzupełniła profil
                                 w koncie) lub nie jest prawdziwym sędzią ani szkoleniowcem (real:true)
     AWJudge.mount(el, nazwa)  → rysuje stronę w podanym elemencie; false, gdy to nie jest osoba dla tego widoku
   Każda sekcja powstaje tylko wtedy, gdy są do niej dane. */
(function(){
  'use strict';
  const W = window, A = W.AW, G = W.AWGallery, TR = W.AWTrainers, esc = A.esc, PEOPLE = W.AUFGUSS_PEOPLE || {}, NEW = '<span class="aw-sr"> (nowa karta)</span>';
  const D = { photos:{}, judges:{}, contests:{}, people:{}, names:{}, ...(W.AUFGUSS_TRAINERS||{}) };
  const P_PHOTOS = '<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="14" height="13" rx="1.5"/><path d="M7 6V4.5A1.5 1.5 0 0 1 8.500 3h11A1.500 1.500 0 0 1 21 4.500v9a1.500 1.500 0 0 1-1.500 1.500H17"/></svg>', P_PLUS = '<svg class="aw-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', P_CHECK = '<svg class="aw-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

  function of(name){
    const key = A.norm(name), same = p => A.norm(p.name)===key || (p.aka||[]).some(a => A.norm(a)===key), pick = g => (PEOPLE[g]||[]).find(p => p.real && same(p));
    const judge = pick('sedziowie') || null, trainer = pick('szkoleniowcy') || null, p = judge || trainer;
    if(!p || (PEOPLE.saunamistrzowie||[]).some(x => A.norm(x.name)===A.norm(p.name)) || (W.AUFGUSS_PROFILES||{})[p.name]) return null;
    return W.AWProfile && W.AWProfile.of(p.name).edited ? null : { p, judge, trainer };
  }

  /* ═════════ źródła: jedna zwijana lista na końcu sekcji ═════════ */
  const host = u => { try{ return new URL(u).hostname.replace(/^www\./, ''); }catch(e){ return 'źródło'; } };
  function srcLabel(u){                                                        // „aufguss-wm.com, kopia z 26 lutego 2026”, gdy strona zostawiła ślad tylko w archiwum
    const a = /^https?:\/\/web\.archive\.org\/web\/(\d{4})(\d\d)(\d\d)\d*\/(.+)$/.exec(u);
    return a ? `${host(a[4])}, kopia z ${A.dateLong(`${a[1]}-${a[2]}-${a[3]}`)}` : host(u);
  }
  /* items: [{ t: czego dotyczy, src: adres albo lista }] */
  function sources(items){
    const L = items.map(x => ({ t:x.t, src:[...new Set([].concat(x.src||[]))] })).filter(x => x.src.length), n = new Set(L.flatMap(x => x.src)).size; if(!n) return '';
    return `<details class="aw-judge__src"><summary>Źródła (${n})</summary><ul>${L.map(x => { const names = x.src.map(srcLabel); return `<li>${x.t ? `<span>${esc(x.t)}: </span>` : ''}${x.src.map((u, i) => { const k = names.slice(0, i).filter(y => y===names[i]).length; return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k ? `${names[i]} (${k+1})` : names[i])}${NEW}</a>`; }).join(', ')}</li>`; }).join('')}</ul></details>`;
  }
  const head = (id, title, sub, link) => `<div class="aw-head"><div><h2 class="aw-display-l" id="h-${id}">${title}</h2>${sub ? `<div class="aw-head__sub">${sub}</div>` : ''}</div>${link||''}</div>`;
  const section = (id, title, body, o={}) => body ? `<section class="sm-sec" id="${id}" aria-labelledby="h-${id}">${o.band ? '<div class="aw-band">' : ''}${head(id, title, o.sub, o.link)}${body}${o.src||''}${o.band ? '</div>' : ''}</section>` : '';

  /* ═════════ zdjęcia miejsc ═════════ */
  const imgSet = x => x.srcS && x.srcS!==x.src ? `src="${esc(x.srcS)}" srcset="${esc(x.srcS)} 800w, ${esc(x.src)} ${x.w}w"` : `src="${esc(x.src)}"`;
  /* zdjęcia przy zawodach i obiektach: każde najwyżej raz na stronie, w kolejności z pola thumbs; gdy się skończą, wiersz jest bez zdjęcia */
  function picker(V){ const used = {}; return id => { const n = ((V.thumbs||{})[id]||[])[used[id] = (used[id]==null ? 0 : used[id]+1)]; return n ? TR.photoOf({ id, n }) : null; }; }
  const objOf = id => (W.AUFGUSS_OBJECTS||[]).find(o => o.id===id) || null;
  const nameOf = TR.nameOf;

  /* ═════════ sędzia: liczby z listy zawodów ═════════ */
  const IN = { Polska:'w Polsce', 'Słowacja':'na Słowacji', Niemcy:'w Niemczech', Austria:'w Austrii', Holandia:'w Holandii', Rumunia:'w Rumunii', Finlandia:'w Finlandii', Czechy:'w Czechach', 'Węgry':'na Węgrzech', Dania:'w Danii', Belgia:'w Belgii', 'Włochy':'we Włoszech', Szwajcaria:'w Szwajcarii' };
  const contest = e => D.contests[e.t] || {}, { land, onJury, tally } = TR;
  function tallyText(J){
    const t = tally(J); if(!t) return '';
    const where = t.lands.map(c => IN[c]).filter(Boolean), join = where.length>1 ? `${where.slice(0, -1).join(', ')} i ${where[where.length-1]}` : where[0]||'';
    const n = `${t.n} ${A.plural(t.n, 'razem', 'razy', 'razy')}`.replace('1 razem', 'jeden raz');
    const only = t.n===1;   // jeden raz: zwykły rok zamiast „od roku”
    return `W ogłoszonym składzie jury co najmniej ${n} ${only ? 'w' : 'od'} ${t.since} roku${join ? `${t.all ? ':' : ', między innymi'} ${join}` : ''}.`.replace(/ (w|we|na|i|od) /g, ' $1\u00a0').replace(/ (w|we|na) /g, ' $1\u00a0').replace(/(\d) (razy|roku)/g, '$1\u00a0$2');
  }

  /* ═════════ sekcje sędziego ═════════ */
  function axisHtml(J, pic){
    const L = J.events||[]; if(!L.length) return '';
    const years = [];
    L.forEach(e => { const y = years[years.length-1]; if(y && y.y===e.y) y.list.push(e); else years.push({ y:e.y, list:[e] }); });
    const rowHtml = e => { const c = contest(e), x = e.id ? pic(e.id) : null, o = e.id ? objOf(e.id) : null, country = land(e);
      const place = e.place && e.place!==country ? (e.id ? `<a href="object.html?id=${e.id}">${esc(e.place)}</a>` : esc(e.place)) : '', day = e.d && e.d!==country ? `<span${/^\d/.test(e.d) && e.d.length<24 ? ' class="dt"' : ''}>${esc(e.d)}</span>` : '';
      return `<li class="aw-axis__i${x ? '' : ' is-noph'}"><div class="aw-axis__b"><h3>${c.t ? `<a href="tournaments.html?t=${c.t}">${esc(e.t)}</a>` : esc(e.t)}</h3>
          <p class="r">${esc(e.role)}</p>
          ${place || country || day ? `<p class="w">${country ? A.flag((o||{}).flag || A.flagOfCountry(country), '') : ''}<span>${[place || esc(country), day].filter(Boolean).join(', ')}</span></p>` : ''}</div>
        ${x ? `<a class="aw-axis__ph" href="object.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img ${imgSet(x)} sizes="(max-width:767px) 112px, 280px" width="${x.w}" height="${x.h}" alt="" loading="lazy" decoding="async" style="object-position:${esc(x.pos)}"></a>` : ''}</li>`; };
    return `<ol class="aw-axis">${years.map(y => `<li class="aw-axis__y"><p class="aw-axis__n${y.y.length>4 ? ' is-long' : ''}">${esc(y.y)}</p><ul>${y.list.map(rowHtml).join('')}</ul></li>`).join('')}</ol>
      ${L.some(e => D.photos[e.id]) ? '<p class="aw-judge__note">Na zdjęciach są obiekty, w których odbywały się zawody.</p>' : ''}`;
  }
  /* Trzy najbliższe edycje turniejów z listy tej osoby: najpierw w obiektach i krajach z listy oraz finały, potem reszta po dacie */
  function nextContests(J){
    const L = (J.events||[]).filter(onJury), cycles = new Set(L.map(e => contest(e).t).filter(Boolean)), ids = new Set([...L.map(e => e.id), ...(J.venues||[]).map(v => v.id)].filter(Boolean)), lands = new Set(L.map(land));
    const score = e => (ids.has(e.objId) ? 4 : 0) + (/finał (światowy|mistrzostw świata)/i.test(e.title) ? 3 : 0) + (lands.has((e.venue||{}).country) ? 2 : 0) + (/finał/i.test(e.title) ? 1 : 0);
    return (W.AUFGUSS_EVENTS||[]).filter(e => e.type==='turniej' && cycles.has(e.tournament) && !A.isDemo(e) && !A.isPast(e)).sort((a, b) => score(b)-score(a) || a.start.localeCompare(b.start)).slice(0, 3).sort((a, b) => a.start.localeCompare(b.start));
  }
  function placesHtml(J, pic){
    const V = J.venues||[], roles = (J.roles||[]);
    const venue = v => { const x = pic(v.id); return `<a class="sm-vhome${x ? '' : ' is-noph'}" href="object.html?id=${v.id}">${x ? `<img ${imgSet(x)} sizes="(max-width:767px) 100vw, 520px" alt="" loading="lazy" decoding="async" style="object-position:${esc(x.pos)}">` : ''}
        <span class="sm-vhome__b"><span class="sm-vhome__n">${esc(v.name)}</span><span class="sm-venue__s">${A.flag(v.flag, '')}<span>${esc(v.city)}</span></span>${v.d ? `<span class="sm-vhome__k">${esc(v.d)}</span>` : ''}</span></a>`; };
    return `${V.map(venue).join('')}${roles.length ? `<ul class="aw-bill${roles.length===1 ? ' aw-bill--one' : ''}">${roles.map(r => `<li><span class="t">${esc(r.t)}</span>${r.d ? `<span class="d">${esc(r.d)}</span>` : ''}</li>`).join('')}</ul>` : ''}`;
  }

  /* ═════════ sekcje szkoleniowca ═════════ */
  const teachHtml = X => `<ul class="aw-bill${X.teaches.length===1 ? ' aw-bill--one' : ''}">${X.teaches.map(t => { const i = t.indexOf(': '), head = i>0 && i<48 ? t.slice(0, i) : t, rest = i>0 && i<48 ? t.slice(i+2) : ''; return `<li><span class="t">${esc(head)}</span>${rest ? `<span class="d">${esc(rest.charAt(0).toUpperCase()+rest.slice(1))}</span>` : ''}</li>`; }).join('')}</ul>`;
  const schoolsOf = X => (X.schools||[]).map(n => TR.schoolList().find(s => s.name===n)).filter(Boolean);
  function datesHtml(p, X){
    const own = TR.trainings(p.name), schools = schoolsOf(X), school = [...new Map(schools.flatMap(TR.schoolTrainings).map(e => [e.id, e])).values()].filter(e => !own.includes(e)).sort((a, b) => a.start.localeCompare(b.start));
    const seen = new Set(), once = k => { const was = !k || seen.has(k); seen.add(k); return !was; };      // opis i poziom powtarzalnego kursu stoją raz, przy pierwszym terminie
    const rows = (L, max) => `<ul class="aw-trains">${L.map((e, i) => { const h = TR.row({ ...e, desc:once(e.desc) ? e.desc : '', training:{ ...(e.training||{}), level:once(`t:${e.title}`) ? (e.training||{}).level : '' } }, p.name); return i>=max ? h.replace('<li ', '<li hidden ') : h; }).join('')}</ul>${L.length>max ? `<p class="sm-more"><button type="button" class="aw-btn aw-btn--secondary" data-jdmore>Pokaż wszystkie terminy (${L.length})</button></p>` : ''}`;
    if(!own.length && !school.length) return { n:0, html:`<div class="aw-judge__none"><p>Na razie nie ma ogłoszonego terminu na 2027 rok. Aktualne informacje podaje szkoła.</p><a class="aw-btn aw-btn--secondary" href="${esc(X.www)}" target="_blank" rel="noopener">Strona szkoły${NEW}</a></div>` };
    const none = school.every(e => !(e.masters||[]).length);
    return { n:own.length, html:`${own.length ? rows(own, 5) : `<p class="sm-intro">${none ? 'Szkoła nie podaje, kto poprowadzi poszczególne terminy.' : `Na razie nie ma terminu z tym nazwiskiem. Poniżej są terminy ${schools.length>1 ? 'tych szkół' : 'szkoły'}.`}</p>`}${school.length ? `${own.length ? `<h3 class="sm-h3 aw-judge__h3">Inne terminy ${schools.length>1 ? 'tych szkół' : 'szkoły'}</h3>${none ? '<p class="aw-judge__note">Szkoła nie podaje przy nich prowadzących.</p>' : ''}` : ''}${rows(school, own.length ? 3 : 5)}` : ''}` };
  }
  function schoolHtml(X, p){
    return schoolsOf(X).map(s => `<article class="aw-judge__school"><div><h3>${esc(s.name)}</h3><p class="aw-judge__c">${A.flag(s.flag, '')}<span>${esc(s.country)}</span></p></div>
      <div><p>${esc([s.desc, s.more].filter(Boolean).join(' '))}</p>
        ${(s.people||[]).filter(n => A.norm(n)!==A.norm(p.name)).length ? `<p class="aw-judge__team">Uczą tu też: ${s.people.filter(n => A.norm(n)!==A.norm(p.name)).map(TR.person).join(', ')}</p>` : ''}
        <p><a class="aw-link aw-judge__out" href="${esc(s.www)}" target="_blank" rel="noopener">${esc(host(s.www))}${NEW}</a></p></div></article>`).join('');
  }
  function winsHtml(p, X){
    const R = (W.AWProfile.results ? W.AWProfile.results(p.name) : []).filter(r => r.tId && !r.demo), links = [...new Map(R.map(r => [`${r.title} ${r.year}`, r])).entries()].slice(0, 6);
    if(!X.wins.length && !links.length) return '';
    return `${X.wins.length ? `<ul class="aw-judge__wins">${X.wins.map(w => `<li>${esc(w.t)}</li>`).join('')}</ul>` : ''}${links.length ? `<p class="aw-judge__arch">Wyniki w archiwum portalu: ${links.map(([t, r]) => `<a href="tournaments.html?t=${encodeURIComponent(r.tId)}">${esc(t)}</a>`).join(', ')}</p>` : ''}`;
  }
  /* najbliższy termin tuż pod nazwiskiem */
  function nextHtml(p){
    const e = TR.trainings(p.name)[0]; if(!e) return '';
    const T = e.training||{}, url = T.signup && T.signup.kind==='url' ? T.signup.value : typeof e.source==='string' ? e.source : e.src, I = W.AWProfile.info(e), note = I.priceNote || e.priceNote || I.priceText, price = note && note.charAt(0).toUpperCase() + note.slice(1), out = T.left===0;
    return `<div class="aw-judge__next"><span class="aw-judge__plate">${A.datePlate(e)}</span><div><p class="k">Najbliższe szkolenie</p><p class="t"><a href="${A.eventHref(e)}">${esc(TR.title(e))}</a></p><p class="d">${esc(TR.place(e))}</p>${price ? `<p class="d is-price">${esc(price)}</p>` : ''}</div>
      ${out ? '<span class="aw-train__off">Brak miejsc</span>' : url ? `<a class="aw-btn${TR.signup(e)[1] ? ' aw-btn--secondary' : ''}" href="${esc(url)}" target="_blank" rel="noopener">${TR.signup(e)[0]}<span class="aw-sr">: ${esc(e.title)}</span>${NEW}</a>` : ''}</div>`;
  }

  /* ═════════ cała strona ═════════ */
  const followHtml = on => `${on ? P_CHECK : P_PLUS}<span>${on ? 'Obserwujesz' : 'Obserwuj'}</span>`;
  function followBtn(p, o={}){ const on = W.AWProfile.saved.has('mst', p.name); return `<button type="button" class="aw-btn${o.sm ? ' aw-btn--sm' : ''}${on || o.quiet ? ' aw-btn--secondary' : ''}" data-follow${o.quiet ? ' data-quiet' : ''} aria-pressed="${on}">${followHtml(on)}</button>`; }

  function build(w){
    const { p, judge, trainer } = w, J = judge ? (W.AUFGUSS_JUDGES||{})[p.name] || {} : {}, V = judge ? D.judges[p.name] || {} : {}, X = trainer ? D.people[p.name] || null : null, shown = TR.shown(trainer || p);
    const own = J.photos || (trainer && (W.AUFGUSS_TRAINER_PHOTOS||{})[p.name]) || [], ownBy = id => own.find(x => x.id===id) || null, wide = ownBy(J.cover), face = wide ? null : ownBy(J.portrait) || own[0] || null;          // własne zdjęcia tej osoby
    const cover = own.length ? null : (X && X.cover) || null, ph = TR.photoOf(cover), pic = picker(V), top = V.top || (X && X.role) || p.badge, line = V.line || p.teach || '', www = J.www || (X && X.www) || '', schools = X ? schoolsOf(X) : [], next = X ? nextHtml(p) : '';
    const h1 = `<h1 class="aw-cover__name" id="smName">${esc(shown)}</h1>`;
    const role = `<p class="aw-cover__role">${esc(top)}</p>`;
    const focus = x => `${x.focus ? `--focus:${esc(x.focus)};` : ''}${x.focusM ? `--focus-m:${esc(x.focusM)};` : ''}`, bg = x => `--cover-bg:url('${new URL(x.srcS || x.src, document.baseURI).href.replace(/['"()\\]/g, c => '%'+c.charCodeAt(0).toString(16))}');`;
    const many = own.length>=3 ? `<button type="button" class="aw-cover__n" data-photo="${esc((wide||face).id)}">${P_PHOTOS}<span>${own.length} ${A.plural(own.length,'zdjęcie','zdjęcia','zdjęć')}</span></button>` : '';
    const coverHtml = wide ? `<section class="aw-cover" aria-labelledby="smName"><button type="button" class="aw-cover__ph" data-photo="${esc(wide.id)}" style="${bg(wide)}${focus(wide)}" aria-label="Powiększ zdjęcie: ${esc(wide.alt)}"><img ${G.srcset(wide)} sizes="100vw" width="${wide.w}" height="${wide.h}" alt="" fetchpriority="high" decoding="async"></button><div class="aw-wrap aw-cover__in"><div class="aw-cover__who">${h1}${role}</div>${many}</div></section>`
      : ph ? `<section class="aw-cover" aria-labelledby="smName"><div class="aw-cover__ph" style="--focus:${esc(ph.pos)};--focus-m:${esc(ph.posM)};cursor:default"><img ${imgSet(ph)} sizes="100vw" width="${ph.w}" height="${ph.h}" alt="" fetchpriority="high" decoding="async"></div><div class="aw-wrap aw-cover__in"><div class="aw-cover__who">${h1}${role}</div></div></section>` : '';
    const sub = [`<span class="f">${A.flag(p.flag, '')}<span>${esc(p.country)}</span></span>`, ph ? `<span>${cover.sample ? 'Zdjęcie poglądowe' : 'Na zdjęciu'}: <a href="object.html?id=${cover.id}">${esc(nameOf(cover.id))}</a>, ${esc(cover.what)}</span>` : ''].join('');
    const belt = `<div class="aw-belt is-norank"><div class="aw-belt__tx">${face ? `<p class="aw-belt__t">${esc(top)}</p>${line ? `<p class="aw-belt__s">${esc(line)}</p>` : ''}` : line ? `<p class="aw-belt__t">${esc(line)}</p>` : ''}<p class="aw-belt__s">${sub}</p></div>
      <div class="aw-belt__a">${followBtn(p, { quiet:!!next })}${www ? `<a class="aw-btn aw-btn--secondary" href="${esc(www)}" target="_blank" rel="noopener">${trainer && !judge ? 'Strona szkoły' : 'Strona WWW'}${NEW}</a>` : ''}</div></div>`;

    const count = judge ? tallyText(J) : '', bio = J.bio || (X ? X.lead : ''), roles = J.roles||[], EV = J.events||[], up = judge ? nextContests(J) : [], dates = X ? datesHtml(p, X) : null;
    const faceHtml = face ? `<section class="aw-cover-b" aria-labelledby="smName"><div class="aw-cover-b__tx"><div>${h1}${belt}</div>${bio ? `<div class="aw-cover-b__lead"><p>${esc(bio)}</p></div>` : ''}</div>
      <div class="aw-cover-b__ph" style="${focus(face)}"><button type="button" data-photo="${esc(face.id)}" aria-label="Powiększ zdjęcie: ${esc(face.alt)}"><img ${G.srcset(face)} sizes="(max-width:767px) 100vw, 42vw" width="${face.w}" height="${face.h}" alt="" fetchpriority="high" decoding="async"></button>${many}</div></section>` : '';   // portret obok nazwiska: opis stoi od razu przy zdjęciu
    const listNote = count && EV.length ? '<p class="aw-judge__note">Liczymy składy jury ogłoszone przez organizatorów i obiekty. Lista może być niepełna.</p>' : '', bioLow = face ? '' : bio, also = W.AWProfile.publicHtml(p.name);
    const leadHtml = !count && !bioLow ? '' : `<section class="sm-lead aw-judge__lead${count && bioLow ? '' : ' is-one'}" id="skrot" aria-label="W skrócie">${count ? `<p class="aw-judge__count">${esc(count)}</p>${bioLow ? '' : listNote}` : ''}${bioLow ? `<div class="sm-lead__t"><p>${esc(bioLow)}</p>${listNote}</div>` : ''}</section>`;
    const cal = `<a class="aw-link" href="calendar.html?type=szkolenie&amp;period=all${dates && dates.n ? `&amp;master=${encodeURIComponent(p.name)}` : ''}">Zobacz w kalendarzu</a>`;
    const jobs = judge && (roles.length || (J.venues||[]).length) && { id:'funkcje', label:(J.venues||[]).length ? 'Obiekty i funkcje' : 'Funkcje' }, contests = EV.length && { id:'zawody', label:'Zawody', html:section('zawody', 'Zawody', axisHtml(J, pic), { src:sources(EV.map(e => ({ t:`${e.y}, ${e.t}`, src:e.src }))) }) };   // zdjęcia rozdajemy w kolejności strony
    if(jobs) jobs.html = section('funkcje', jobs.label, placesHtml(J, pic), { src:sources([...(J.venues||[]).map(v => ({ t:v.name, src:v.src })), ...roles.map(r => ({ t:r.t, src:r.src }))]) });
    const S = [
      contests, jobs,
      X && { id:'czego-uczy', label:'Czego uczy', html:section('czego-uczy', 'Czego uczy', teachHtml(X)) },
      X && { id:'szkolenia', label:'Szkolenia', html:section('szkolenia', dates.n ? 'Najbliższe szkolenia' : 'Szkolenia', dates.html, { sub:dates.n ? 'Zapisy prowadzi organizator na swojej stronie.' : '', link:/aw-trains/.test(dates.html) ? cal : '' }) },
      X && schools.length && { id:'szkola', label:schools.length>1 ? 'Szkoły' : 'Szkoła', html:section('szkola', schools.length>1 ? 'Szkoły' : 'Szkoła', schoolHtml(X, p), { src:sources([...schools.map(s => ({ t:s.name, src:s.src })), { t:shown, src:X.src }]) }) },
      X && { id:'osiagniecia', label:'Osiągnięcia', html:section('osiagniecia', 'Osiągnięcia', winsHtml(p, X), { src:sources(X.wins.map(x => ({ t:x.t, src:x.src }))) }) },
      also && { id:'wystepy', label:'Kalendarz', html:section('wystepy', 'Kalendarz', also) },
      up.length && { id:'kolejne', label:'Kolejne edycje', html:section('kolejne', 'Kolejne edycje tych turniejów', `<div class="aw-plan aw-judge__plan">${A.groupByMonth(up, e => A.planRow(e, {}))}</div>`, { band:true, sub:'Skład jury na te edycje poda organizator.', link:'<a class="aw-link" href="calendar.html?type=turniej">Wszystkie turnieje</a>' }) },
      own.length>=3 && { id:'galeria', label:'Galeria', html:section('galeria', 'Galeria', '<div id="smGal"></div>') },
    ].filter(x => x && x.html);
    const claim = `<section class="sm-owner" aria-labelledby="ownH"><div><h2 id="ownH">To Twój profil?</h2><p>Zebraliśmy tu tylko informacje zawodowe ze stron organizatorów, szkół i obiektów. Zaloguj się, żeby je poprawić, dodać zdjęcie i własny opis.</p></div><div class="sm-owner__a"><a class="aw-btn aw-btn--secondary" href="account.html">Przejdź do konta</a></div></section>`;
    return { shown, top, own:[wide || face, ...own.filter(x => x!==(wide || face))].filter(Boolean), nav:[...(leadHtml ? [{ id:'skrot', label:'W skrócie' }] : []), ...S.map(({ id, label }) => ({ id, label }))],
      html:`${coverHtml}<div class="aw-wrap aw-judge">${face ? `${faceHtml}${next}` : wide || ph ? `${belt}${next}` : `<section class="aw-cover-c" aria-labelledby="smName">${h1}${next}</section>${belt}`}<p class="sm-msg" id="smMsg" role="status"></p><div id="smNav"></div>${leadHtml}${S.map(x => x.html).join('')}${claim}</div>` };
  }

  function mount(el, name){
    const w = of(name); if(!el || !w) return false;
    const { p } = w, B = build(w); document.title = `${B.shown}, ${B.top}, aufguss.world`; el.innerHTML = B.html;
    const nav = W.AWSecNav && W.AWSecNav.mount(document.getElementById('smNav'), B.nav, { label:'Sekcje strony', name:B.shown, action:() => followBtn(p, { sm:true }) });
    /* galeria i zdjęcie na górze: ten sam podgląd, zaczyna się od klikniętego */
    if(document.getElementById('smGal')) G.mount(document.getElementById('smGal'), B.own, { albums:{}, last:B.own.slice(0, 1).map(x => x.id) });
    el.onclick = e => {
      const f = e.target.closest('[data-follow]'), m = e.target.closest('[data-jdmore]'), z = e.target.closest('[data-photo]');
      if(z) W.AWLightbox.open(B.own.map(G.item), Math.max(0, B.own.findIndex(x => x.id===z.dataset.photo)), z);
      else if(f){ // ta sama lista co „Obserwowane i zapisane” w koncie
        const r = W.AWProfile.saved.toggle('mst', p.name), inNav = !!f.closest('.aw-secnav');
        el.querySelectorAll('[data-follow]').forEach(b => { b.setAttribute('aria-pressed', String(r.on)); b.classList.toggle('aw-btn--secondary', r.on || b.hasAttribute('data-quiet')); b.innerHTML = followHtml(r.on); });
        if(nav){ nav.refresh(); if(inNav){ const b = el.querySelector('.aw-secnav [data-follow]'); if(b) b.focus({ preventScroll:true }); } }
        document.getElementById('smMsg').textContent = !r.ok ? 'Nie udało się zapisać. Pamięć przeglądarki jest pełna albo wyłączona.' : r.on ? `Obserwujesz: ${B.shown}. Listę masz w koncie, w dziale „Obserwowane i zapisane”.` : `Nie obserwujesz już: ${B.shown}.`;
      } else if(m){ const L = [...m.parentElement.previousElementSibling.children].filter(x => x.hidden); L.forEach(x => { x.hidden = false; }); m.parentElement.remove(); const a = L[0] && L[0].querySelector('a'); if(a) a.focus({ preventScroll:true }); }
    };
    if(location.hash){ const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if(t){ const go = () => t.scrollIntoView({ behavior:'instant' }); go(); addEventListener('load', go, { once:true }); } }
    return true;
  }

  W.AWJudge = { of, mount };
})();
