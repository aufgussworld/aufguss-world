/* aufguss.world: szkoleniowcy, szkoły i karty sędziów (window.AWTrainers). Styl: .aw-tr…, .aw-pc… i .aw-camp na końcu aw.css.
   Ładować po data/people-data.js, data/trainers-data.js, data/events-data.js i assets/aw.js. Używają go index.html (zakładki „Sędziowie”, „Szkoleniowcy”
   i „Projekty szkoleniowe”) oraz saunamaster.html (Camp Bułgara na profilu i strony sędziów i szkoleniowców z aw-judge.js).

   Osoby i szkoły: AUFGUSS_PEOPLE.szkoleniowcy, .sedziowie i .projekty, tylko prawdziwe (real:true). Terminów nie ma w danych osoby: najbliższy termin
   zawsze pochodzi z kalendarza, więc po zmianie wydarzenia karta i kolejność zmieniają się same.
     AWTrainers.list(), schoolList()     prawdziwe osoby i szkoły w kolejności z danych
     AWTrainers.trainings(nazwa)         nadchodzące szkolenia, które prowadzi ta osoba
     AWTrainers.schoolTrainings(szkoła)  nadchodzące szkolenia szkoły: training.organizer, nazwa szkoły w tytule, jej obiekt (objId) albo sami jej prowadzący
     AWTrainers.where(e), when(e)        „10–14 marca, Rzeka Miodu”; kurs w kilku częściach ma wszystkie dni w training.days
     AWTrainers.row(e, nazwa)            wiersz .aw-train z zapisami; „Razem z” podaje pozostałych prowadzących
     AWTrainers.cards(), schools(), judges()   HTML zakładek na stronie głównej; po wstawieniu wywołać AWTrainers.wire(element)
     AWTrainers.tally(J)                 ile razy sędzia był w ogłoszonym składzie jury (AUFGUSS_JUDGES)
     AWTrainers.mountCamp(el, X)         Camp Bułgara na profilu (pole camp w AUFGUSS_PROFILES): pasek pod nazwiskiem i sekcja przed kalendarzem
     AWTrainers.mountCourse(el, X, L)    pas z najbliższym szkoleniem z listy L (pole courseNext): ten sam wygląd co przy Campie; courseOf(X, L) → { e, url } albo null */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A.esc, EVENTS = W.AUFGUSS_EVENTS || [], PEOPLE = W.AUFGUSS_PEOPLE || {}, NEW = '<span class="aw-sr"> (nowa karta)</span>';
  const D = { photos:{}, judges:{}, contests:{}, people:{}, schools:{}, names:{}, topics:{}, ...(W.AUFGUSS_TRAINERS||{}) };
  const byDate = (a, b) => a.start.localeCompare(b.start) || String(a.time||'').localeCompare(String(b.time||''));
  const list = () => (PEOPLE.szkoleniowcy||[]).filter(p => p.real), schoolList = () => (PEOPLE.projekty||[]).filter(s => s.real);
  const shown = p => p.show || A.shownName(p.name), leads = m => !m.guest && /^prowadz/i.test(m.role||'');
  const open = () => EVENTS.filter(e => e.type==='szkolenie' && !A.isDemo(e) && !A.isPast(e) && !e.cancelled);

  function trainings(name){ const k = A.norm(name); return open().filter(e => (e.masters||[]).some(m => leads(m) && A.norm(m.name)===k)).sort(byDate); }
  function schoolTrainings(s){
    const k = A.norm(s.name), people = new Set((s.people||[]).map(A.norm));
    return open().filter(e => { const org = (e.training||{}).organizer; if(org) return A.norm(org)===k;
      return A.norm(e.title).includes(k) || (s.objId && e.objId===s.objId) || ((e.masters||[]).some(leads) && e.masters.filter(leads).every(m => people.has(A.norm(m.name)))); }).sort(byDate);
  }
  /* miejsce spoza mapy podajemy z miastem; gdy organizator nie podał jeszcze miejsca, zostaje kraj */
  const venueName = e => { const v = e.venue || {}; return v.name==='Miejsce poda organizator' ? v.city || v.country : e.objId && D.names[e.objId] ? D.names[e.objId] : v.free && v.city && !v.name.includes(v.city) ? `${v.name}, ${v.city}` : v.name; };
  /* „10–14 marca, Rzeka Miodu”; rok tylko wtedy, gdy to nie najbliższe dwanaście miesięcy. Kurs w kilku częściach: wszystkie dni, nie sam początek */
  const full = e => (e.training||{}).days || A.dateLong(e.start, e.end);
  function when(e){ const y = Number(e.start.slice(0, 4)), near = (new Date(e.start) - new Date(A.todayISO())) / 864e5 < 330; return near ? full(e).replace(new RegExp(`\\s*${y}(?: r\\.| roku)?$`), '') : full(e); }
  const where = e => [when(e), venueName(e)].filter(Boolean).join(', ');
  const place = e => (e.training||{}).days || /\d{4}/.test(when(e)) ? where(e) : venueName(e);   // obok tabliczki z datą: samo miejsce, chyba że tabliczka nie mówi wszystkiego (kurs w kilku częściach, dalszy rok)
  /* „Aufguss Roots: Sauna Herbal” → „Sauna Herbal”, gdy szkoła stoi obok */
  function title(e){
    const i = e.title.indexOf(': '), pre = i>2 && i<45 ? A.norm(e.title.slice(0, i)) : '', org = (e.training||{}).organizer; if(!pre) return e.title;
    const same = org ? A.norm(org).includes(pre) : schoolList().some(s => A.norm(s.name).includes(pre)); if(!same) return e.title;
    const t = e.title.slice(i+2); return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* zapisy zamknięte albo komplet (pole signupState przy wydarzeniu): przycisk mówi, co naprawdę da się tam zrobić */
  const signup = e => e.signupState==='closed' ? ['Strona organizatora', true] : e.signupState==='full' ? ['Lista oczekujących', true] : ['Zapisz się', false];

  /* wiersz szkolenia z kalendarza. Zaimportowane wpisy mają cenę i adres poza polem training, więc je tu dokładamy */
  function row(e, name){
    const T = e.training || {}, k = A.norm(name||''), rest = (e.masters||[]).filter(m => leads(m) && A.norm(m.name)!==k).map(m => m.name), names = rest.map(n => { const p = A.personOf(n); return p ? shown(p) : n; }).join(', ');
    const own = k && (e.masters||[]).some(m => A.norm(m.name)===k), src = typeof e.source==='string' ? e.source : e.src;
    const v = e.venue || {}, days = (T.days||'').replace(/\s+\d{4}(?: r\.| roku)?$/, ''), desc = days && (e.desc||'').includes(days) ? e.desc.split(/(?<=\.)\s+/).filter(x => !x.includes(days)).join(' ') : e.desc;   // dni kursu stoją już w wierszu z datą
    let h = W.AWProfile.trainRow({ ...e, title:title(e), desc, training:{ ...T, priceNote:T.priceNote || e.priceNote || '', with:names, signup:T.signup || (src ? { kind:'url', value:src } : null) } });
    const [label, quiet] = signup(e); if(quiet) h = h.replace(/<a class="aw-btn aw-btn--sm"([^>]*)>[^<]+</, `<a class="aw-btn aw-btn--secondary aw-btn--sm"$1>${label}<`).replace('<span class="aw-train__n">Na stronie organizatora</span>', '');
    if(v.city) h = h.replace(`</span><span>${esc(v.city)}</span></p>`, () => `${v.name.includes(v.city) ? '' : `, ${esc(v.city)}`}</span></p>`).replace(/(<a href="[^"]*">[^<]*<\/a>)<span>([^<]*)<\/span><\/p>/, '<span>$1, $2</span></p>');
    if(T.days) h = h.replace(`<span>${esc(A.dateLong(e.start, e.end))}`, () => `<span>${esc(T.days)}`);
    if(rest.length) h = h.replace(`<span>Razem z: ${esc(names)}</span>`, () => `<span>${own ? 'Razem z' : rest.length>1 ? 'Prowadzą' : 'Prowadzi'}: ${rest.map(person).join(', ')}</span>`);
    return h;
  }

  /* ═════════ zdjęcia miejsc i karty: jedna karta dla szkoleniowców, sędziów i szkół ═════════ */
  const photoOf = c => c && (D.photos[c.id]||[]).find(x => x.n===c.n) || null;
  const nameOf = id => D.names[id] || ((W.AUFGUSS_OBJECTS||[]).find(o => o.id===id)||{}).name || '';
  const capOf = c => `${c.sample ? 'Zdjęcie poglądowe' : 'Na zdjęciu'}: ${nameOf(c.id)}`;
  const pic = c => { const x = photoOf(c); return x ? `<img src="${esc(x.srcS||x.src)}" alt="" width="${x.w}" height="${x.h}" loading="lazy" decoding="async" style="object-position:${esc(x.pos)}">` : ''; };
  const attrs = (c, t, cut) => ` data-it data-c="${esc(c)}" data-t="${esc(t||'')}"${cut ? ' data-cut' : ''}`;
  const opts = (L, all) => `<option value="">${all}</option>${L.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}`;
  function countries(L){ const n = {}; L.forEach(x => { n[x.country] = (n[x.country]||0)+1; }); return Object.keys(n).sort((a, b) => n[b]-n[a] || a.localeCompare(b, 'pl')).map(c => [c, `${c} (${n[c]})`]); }
  const select = (k, label, html) => `<label class="aw-trf__s"><span>${label}</span><select class="aw-input" data-f="${k}">${html}</select></label>`;
  const filters = (...x) => `<div class="aw-trf">${x.join('')}<p class="aw-trf__n" role="status"></p></div>`;
  const more = (n, all, label) => all>n ? `<p class="aw-tr__more"><button type="button" class="aw-btn aw-btn--secondary" data-trmore>${label}</button></p>` : '';
  const country = (x, t) => `<span class="aw-tr__c">${A.flag(x.flag, '')}<span>${esc([x.country, t].filter(Boolean).join(', '))}</span></span>`;

  /* ═════════ zakładka „Szkoleniowcy” ═════════ */
  /* gdy przy żadnym terminie nie ma nazwiska tej osoby, karta podaje termin jej szkoły bez wskazanych prowadzących i mówi, że to termin szkoły */
  function schoolDate(p){ const k = A.norm(p.name); return schoolList().filter(s => (s.people||[]).some(n => A.norm(n)===k)).flatMap(schoolTrainings).filter(e => !(e.masters||[]).some(leads)).sort(byDate)[0]; }
  function card(p, own, e){
    const X = D.people[p.name] || {}, c = X.cover;
    return `<li class="aw-pc"${attrs(p.country, p.topics || X.topics, 1)}><a class="aw-pc__a" href="${A.masterHref(p.name)}">
      <span class="aw-pc__ph">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy" decoding="async"${p.focus ? ` style="object-position:${esc(p.focus)}"` : ''}>` : pic(c)}${e ? A.datePlate(e) : ''}</span>
      <span class="aw-pc__b"><span class="aw-pc__n">${esc(shown(p))}</span>${country(p, p.badge)}
        <span class="aw-pc__t">${esc(own ? title(own) : p.teach||'')}</span>
        <span class="aw-pc__d">${e ? `<span class="aw-sr">Najbliższy termin: </span>${own ? '' : 'Termin szkoły: '}${esc(where(e))}` : 'Terminu na 2027 rok jeszcze nie ma'}</span>
        ${!p.photo && photoOf(c) ? `<span class="aw-pc__cap">${esc(capOf(c))}</span>` : ''}</span></a></li>`;
  }
  /* pierwsza osoba z listy: większa karta ze zdjęciem i najbliższymi terminami */
  function lead(p){
    const X = (W.AUFGUSS_PROFILES||{})[p.name] || {}, C = X.camp, up = trainings(p.name), camp = C && up.find(e => e.id===C.eventId), first = camp || up[0], rest = up.filter(e => e!==first).slice(0, 4);
    const photo = (X.photos||[]).find(x => x.id===X.portrait) || {}, src = photo.src || p.photo;
    return `<article class="aw-tr1"${attrs(p.country, p.topics)}>
      ${src ? `<a class="aw-tr1__ph" href="${A.masterHref(p.name)}" tabindex="-1" aria-hidden="true"><img src="${esc(src)}" alt="" loading="lazy"${photo.focus ? ` style="object-position:${esc(photo.focus)}"` : ''}></a>` : ''}
      <div class="aw-tr1__b"><h3 class="aw-tr1__n"><a href="${A.masterHref(p.name)}">${esc(shown(p))}</a></h3>
        <p class="aw-tr__c">${A.flag(p.flag, '')}<span>${esc([p.country, p.badge].join(', '))}</span></p>
        ${first ? `<div class="aw-tr1__e">${A.datePlate(first)}<div><p class="t"><a href="${A.eventHref(first)}">${esc(first.title)}</a></p><p class="d">${esc(where(first))}</p></div></div>` : ''}
        ${camp ? `<p class="aw-tr1__p">${esc([C.lead, C.edition].filter(Boolean).join(' '))}</p>` : `<p class="aw-tr1__p">${esc(p.teach||'')}</p>`}
        <div class="aw-tr1__a">${camp ? `<a class="aw-btn" href="${esc(C.url)}" target="_blank" rel="noopener">Zapisz się na Camp${NEW}</a>` : ''}<a class="aw-btn aw-btn--secondary" href="${A.masterHref(p.name)}">Zobacz profil</a></div></div>
      ${rest.length ? `<div class="aw-tr1__r"><h4>Inne terminy</h4><ul>${rest.map(e => `<li><a href="${A.eventHref(e)}">${A.datePlate(e, 'aw-plate--sm')}<span>${esc(e.title)}<small>${esc(where(e))}</small></span></a></li>`).join('')}</ul></div>` : ''}
    </article>`;
  }
  function cards(){
    const L = list(); if(!L.length) return '';
    const far = '9999', rest = L.slice(1).map((p, i) => { const own = trainings(p.name)[0], e = own || schoolDate(p); return { p, own, e, i, k:e ? e.start : far }; }).sort((a, b) => a.k.localeCompare(b.k) || a.i-b.i), T = Object.entries(D.topics);
    return `${filters(select('c', 'Kraj', opts(countries(L), 'Wszystkie kraje')), select('t', 'Czego chcesz się nauczyć?', opts(T, 'Wszystko')))}
      ${lead(L[0])}<ul class="aw-pcs" data-limit="12">${rest.map(x => card(x.p, x.own, x.e)).join('')}</ul>${more(12, rest.length, `Pokaż wszystkich szkoleniowców (${L.length})`)}
      <p class="aw-tr__note">Daty i miejsca pochodzą ze stron szkół i organizatorów, sprawdzone 23 grudnia 2026. <a class="aw-link" href="calendar.html?type=szkolenie&amp;period=all">Wszystkie szkolenia w kalendarzu</a></p>`;
  }

  /* ═════════ zakładka „Projekty szkoleniowe”: szkoły ze zdjęciem swojego miejsca na kartach, pozostałe w wierszach ═════════ */
  function person(n){ const p = A.personOf(n), real = p && list().some(x => x.name===p.name); return real ? `<a href="${A.masterHref(p.name)}">${esc(shown(p))}</a>` : esc(n); }
  function schoolParts(s, e){
    const L = s.people||[], few = L.slice(0, 3);
    return { who:L.length ? `<p class="aw-pc__p"><span>${L.length>1 ? 'Uczą' : 'Uczy'}:</span> ${few.map(person).join(', ')}${L.length>3 ? ` i ${L.length-3} ${A.plural(L.length-3,'osoba','osoby','osób')} więcej` : ''}</p>` : '',
      next:e ? `<p class="aw-pc__e"><a href="${A.eventHref(e)}"><span class="aw-sr">Najbliższy termin: </span>${esc(title(e))}</a><span>${esc(where(e))}</span></p>` : '',
      www:`<a class="aw-link" href="${esc(s.www)}" target="_blank" rel="noopener">Strona szkoły<span class="aw-sr">: ${esc(s.name)}</span>${NEW}</a>` };
  }
  function schoolCard({ s, e }){
    const x = schoolParts(s, e), c = D.schools[s.name];
    return `<li class="aw-pc is-school"${attrs(s.country, '', 1)}><div class="aw-pc__a"><span class="aw-pc__ph">${pic(c)}${e ? A.datePlate(e) : ''}</span>
      <div class="aw-pc__b"><h3 class="aw-pc__n">${esc(s.name)}</h3>${country(s)}<p class="aw-pc__s">${esc(s.desc)}</p>${x.who}${x.next}<p class="aw-pc__l">${x.www}</p>${s.objId ? '' : `<p class="aw-pc__cap">${esc(capOf(c))}</p>`}</div></div></li>`;
  }
  function schoolRow({ s, e }){
    const x = schoolParts(s, e);
    return `<li class="aw-schr"${attrs(s.country, '', 1)}><div><h3 class="aw-schr__n">${esc(s.name)}</h3>${country(s)}</div><div><p class="aw-pc__s">${esc(s.desc)}</p>${x.who}</div>
      <div class="aw-schr__e">${e ? A.datePlate(e, 'aw-plate--sm') : ''}<div>${x.next}<p class="aw-pc__l">${x.www}</p></div></div></li>`;
  }
  function schools(){
    const all = schoolList(); if(!all.length) return '';
    const L = all.map((s, i) => { const e = schoolTrainings(s)[0]; return { s, e, i, k:i===0 ? '0' : e ? e.start : '9999' }; }).sort((a, b) => a.k.localeCompare(b.k) || a.i-b.i), ph = L.filter(x => photoOf(D.schools[x.s.name])), rows = L.filter(x => !ph.includes(x));
    return `${filters(select('c', 'Kraj', opts(countries(all), 'Wszystkie kraje')))}<ul class="aw-pcs" data-limit="9">${ph.map(schoolCard).join('')}</ul>${rows.length ? `<div data-rows><h3 class="sm-h3 aw-schrs__h">Pozostałe szkoły</h3><ul class="aw-schrs">${rows.map(schoolRow).join('')}</ul></div>` : ''}${more(9, all.length, `Pokaż wszystkie szkoły (${all.length})`)}`;
  }

  /* ═════════ sędziowie ═════════ */
  const objOf = id => (W.AUFGUSS_OBJECTS||[]).find(o => o.id===id) || null;
  const land = e => (e.id && (objOf(e.id)||{}).country) || (D.contests[e.t]||{}).country || '';
  const onJury = e => !/organizacyjn|start w zawodach|zapowiedzian/i.test(e.role||'');                                   // komitet, start i zapowiedź to nie sędziowanie
  function tally(J){
    const L = ((J||{}).events||[]).filter(onJury); if(!L.length) return null;
    const years = L.flatMap(e => { const m = /^(\d{4})(?:–(\d{4}))?$/.exec(e.y); return m[2] ? Array.from({ length:m[2]-m[1]+1 }, (_, i) => +m[1]+i) : [+m[1]]; }), lands = [...new Set(L.map(land).filter(Boolean))];
    return { n:years.length, since:Math.min(...years), lands, all:L.every(land) };                                       // „cztery edycje z rzędu” liczą się jako cztery zawody
  }
  function judgeCard(p){
    const V = D.judges[p.name] || {}, t = tally((W.AUFGUSS_JUDGES||{})[p.name]);
    return `<li class="aw-pc is-face"><a class="aw-pc__a" href="${A.masterHref(p.name)}"><span class="aw-pc__ph">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy" decoding="async"${p.focus ? ` style="object-position:${esc(p.focus)}"` : ''}>` : ''}</span>
      <span class="aw-pc__b"><span class="aw-pc__n">${esc(A.shownName(p.name))}</span>${country(p)}
        <span class="aw-pc__t">${esc(V.top || p.badge)}</span>
        ${V.line || t ? `<span class="aw-pc__d">${esc(t && t.n===1 ? `W ogłoszonym składzie jury w ${t.since} roku` : t ? `Co najmniej ${t.n} ${A.plural(t.n, 'raz', 'razy', 'razy')} w ogłoszonym składzie jury, od ${t.since} roku` : V.line)}</span>` : ''}</span></a></li>`;
  }
  function judges(){
    const L = (PEOPLE.sedziowie||[]).filter(p => p.real); if(!L.length) return '';
    return `<ul class="aw-pcs is-faces">${L.map(judgeCard).join('')}</ul>`;
  }

  /* filtry i „Pokaż wszystkie”: bez filtra widać pierwsze karty, z filtrem wszystkie pasujące */
  function wire(el){
    const box = el && el.querySelector('[data-limit]'); if(!box) return;
    const items = [...el.querySelectorAll('[data-it]')], limit = Number(box.dataset.limit), f = [...el.querySelectorAll('[data-f]')], btn = el.querySelector('[data-trmore]'), note = el.querySelector('.aw-trf__n'), rows = el.querySelector('[data-rows]'), school = !!el.querySelector('.is-school');
    let all = false;
    const run = () => {
      const v = Object.fromEntries(f.map(s => [s.dataset.f, s.value])), any = f.some(s => s.value); let n = 0, k = 0;
      items.forEach(x => { const ok = (!v.c || x.dataset.c===v.c) && (!v.t || x.dataset.t.includes(v.t)); if(ok) n++; x.hidden = !ok || (!any && !all && x.hasAttribute('data-cut') && ++k>limit); });
      if(btn) btn.parentElement.hidden = any || all;
      if(rows) rows.hidden = !rows.querySelector('li:not([hidden])');
      if(note) note.textContent = !any ? '' : n ? `${n} ${school ? A.plural(n, 'szkoła', 'szkoły', 'szkół') : A.plural(n, 'osoba', 'osoby', 'osób')}` : 'Nikt nie pasuje do obu filtrów. Zmień kraj albo temat.';
    };
    f.forEach(s => s.addEventListener('change', run));
    if(btn) btn.addEventListener('click', () => { const was = items.filter(x => x.hidden); all = true; run(); const a = was[0] && was[0].querySelector('a'); if(a) a.focus({ preventScroll:true }); });
    run();
  }

  /* ═════════ Camp Bułgara na profilu ═════════ */
  const campOf = X => { const C = X && X.camp, e = C && EVENTS.find(x => x.id===C.eventId); return e && !A.isPast(e) && !e.cancelled ? { C, e } : null; };
  /* pasek tuż pod nazwiskiem, taki sam jak „Najbliższe szkolenie” na stronach pozostałych szkoleniowców */
  function campNext(X){
    const c = campOf(X); if(!c) return '';
    return nextStrip(c.e, (c.C.edition || 'Najbliższy Camp').replace(/\.$/, ''), '#camp', c.C.url);
  }
  const nextStrip = (e, k, href, url, price) => `<div class="aw-judge__next">${A.datePlate(e)}<div><p class="k">${esc(k)}</p><p class="t"><a href="${esc(href)}">${esc(e.title)}</a></p><p class="d">${esc(place(e))}</p>${price ? `<p class="d is-price">${esc(price)}</p>` : ''}</div><a class="aw-btn" href="${esc(url)}" target="_blank" rel="noopener">Zapisz się<span class="aw-sr">: ${esc(e.title)}</span>${NEW}</a></div>`;
  function campHtml(X){
    const c = campOf(X); if(!c) return ''; const { C, e } = c;
    const v = e.venue || {}, own = (X.photos||[]).find(x => x.id===C.photo), ph = own ? own.src : e.objId ? A.venuePhoto(e.objId) : '', cap = own ? [own.cap, own.credit ? `zdjęcie: ${own.credit}` : ''].filter(Boolean).join(', ') : `${v.name}, miejsce Campu`;
    return `<section class="sm-sec aw-camp" id="camp" data-secnav="${esc(C.name)}" aria-labelledby="hCamp"><div class="aw-band"><div class="aw-camp__g">
      <div class="aw-camp__b"><h2 class="aw-camp__h" id="hCamp">${esc(e.title)}</h2>
        <div class="aw-camp__w">${A.datePlate(e)}<p><b>${esc(A.dateLong(e.start, e.end))}</b><span>${A.flag(v.flag, '')}<span><a href="${A.objectHref(v.name, e.objId)}">${esc(v.name)}</a>, ${esc(v.city)}</span></span></p></div>
        <p class="aw-camp__l">${esc(C.lead)}</p>
        <div class="aw-camp__a"><a class="aw-btn" href="${esc(C.url)}" target="_blank" rel="noopener">Zapisz się na Camp${NEW}</a><a class="aw-btn aw-btn--secondary" href="${A.eventHref(e)}">Zobacz w kalendarzu</a></div>
        <p class="aw-camp__s">Zapisy i cena na stronie Akademii Bułgara, ${esc(host(C.url))}</p></div>
      ${ph ? `<figure class="aw-camp__ph"><img src="${esc(ph)}" alt="${esc(own ? own.alt : '')}" loading="lazy" decoding="async"><figcaption>${esc(cap)}</figcaption></figure>` : ''}
      <div class="aw-camp__t"><h3 class="sm-h3">Kto uczy</h3><dl>${C.team.map(t => `<div><dt>${esc(t.t)}</dt><dd>${t.who.map(person).join(', ')}</dd></div>`).join('')}</dl><p>${esc(C.pack)}</p>${C.past ? `<h3 class="sm-h3 aw-camp__h3">Poprzednie Campy</h3><p>${esc(C.past)}</p>` : ''}</div>
    </div></div></section>`;
  }
  /* wstawia oba bloki do gotowego profilu; wołać przed AWSecNav.mount, bo sekcja sama dopisuje się do menu (data-secnav) */
  function mountCamp(el, X){
    const msg = el && el.querySelector('#smMsg'), next = campNext(X); if(!msg || !next || el.querySelector('#camp')) return;
    msg.insertAdjacentHTML('beforebegin', next);
    const at = el.querySelector('#wystepy') || el.querySelector('#opinie'); if(at) at.insertAdjacentHTML('beforebegin', campHtml(X));
  }
  /* najbliższe szkolenie z zapisami na stronie organizatora (pole courseNext w AUFGUSS_PROFILES): ten sam pas co Camp, sam znika po terminie */
  const courseOf = (X, L) => { if(!X || !X.courseNext) return null; const e = (L||[]).find(x => !x.cancelled && !A.isPast(x) && !/^(closed|full)$/.test(x.signupState||'') && ((x.training||{}).signup||{}).kind==='url'); return e ? { e, url:e.training.signup.value } : null; };
  function mountCourse(el, X, L){
    const msg = el && el.querySelector('#smMsg'), c = courseOf(X, L); if(!msg || !c || el.querySelector('.aw-judge__next')) return;
    msg.insertAdjacentHTML('beforebegin', nextStrip(c.e, X.courseNext.label || 'Najbliższe szkolenie', '#szkolenia', c.url, (c.e.training||{}).priceNote));
  }
  const host = u => { try{ return new URL(u).hostname.replace(/^www\./, ''); }catch(e){ return ''; } };

  W.AWTrainers = { signup, list, schoolList, trainings, schoolTrainings, title, where, place, when, row, cards, schools, judges, wire, tally, land, onJury, photoOf, nameOf, campHtml, mountCamp, courseOf, mountCourse, person, shown };
})();
