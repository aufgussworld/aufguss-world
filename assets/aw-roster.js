/* aufguss.world: grafik prowadzących wgrany przez obiekt (window.AWRoster). Wymaga: aw.js, aw-dayplan.js, aw-roster-read.js. Style: „grafik obiektu” w aw.css.
   AWRoster.mount(element, { id:()=>numer obiektu, save:(zmiana, dyżury)=>true|false|tekst błędu, ask, changed })      zmiana(grafik) zwraca nowy grafik; save może oddać obietnicę, a null znaczy „nic nie rób”
     saved: inny tekst po zapisie grafiku · said(element): wołane, gdy tekst o zapisie już stoi
   Trzy drogi, żadna nie wymaga zmiany arkusza, który obiekt już prowadzi: plik Excela albo CSV, tabela wklejona ze schowka, link do arkusza Google albo OneDrive.
   Link w makiecie tylko zapisujemy (z zgodą): odczyt przez oficjalne połączenia Google i Microsoftu ruszy razem z portalem i strona mówi to wprost. */
(function(){
  'use strict';
  const A = window.AW, W = window.AWDay, R = window.AWRosterRead, esc = A.esc, plural = (n, a, b, c) => n===1 ? a : n%10>1 && n%10<5 && (n%100<12 || n%100>14) ? b : c;
  const MON = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'], day = d => `${+d.slice(8)} ${MON[+d.slice(5, 7)-1]}`, DOWN = ['Niedziela','Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota'];
  const NOSPACE = 'Nie zapisano: w tej przeglądarce brakuje miejsca albo zapis jest zablokowany. Zwolnij miejsce i spróbuj ponownie.', SHOW = 7;

  /* adres arkusza: tylko Google i Microsoft; każdy inny odsyłamy tam, gdzie zadziała */
  function link(v){
    let u; if(!v.trim()) return { error:'Wklej link do arkusza.' }; try{ u = new URL(/^https?:\/\//i.test(v.trim()) ? v.trim() : 'https://'+v.trim()); }catch(e){ return { error:'To nie wygląda na adres. Skopiuj cały link do arkusza.' }; } const h = u.hostname.toLowerCase(), p = u.pathname;
    if(!h.includes('.')) return { error:'To nie wygląda na adres. Skopiuj cały link do arkusza.' };
    if(h==='docs.google.com' && /^\/(?:spreadsheets|document)\//.test(p)) return { kind:p.startsWith('/spreadsheets') ? 'arkusz Google' : 'dokument Google', by:'google', url:'https://docs.google.com'+p+(/[?#&]gid=(\d+)/.test(u.href) ? '#gid='+/[?#&]gid=(\d+)/.exec(u.href)[1] : '') };
    if(h==='drive.google.com') return { error:'To link do folderu albo pliku na Dysku. Otwórz sam arkusz i skopiuj jego adres.' };
    if(h==='1drv.ms' || h==='onedrive.live.com' || h==='excel.cloud.microsoft' || /\.sharepoint\.com$/.test(h)) return { kind:'arkusz OneDrive', by:'microsoft', url:u.href };
    if(/(^|\.)(facebook|instagram)\.com$/.test(h)) return { error:'Facebooka i Instagrama jeszcze nie czytamy. Wgraj plik albo wklej tabelę.' };
    return { error:'Tu podajesz link do arkusza Google albo OneDrive. Jeśli grafik jest na stronie obiektu, wgraj plik albo wklej tabelę.' };
  }

  function mount(el, opts){
    let draft = null, all = false, err = '', done = '', busy = false, seq = 0; const $ = s => el.querySelector(s);
    const cur = () => { const o = W.overrides()[opts.id()]; return o && o.who || { days:{} }; }, future = d => d>=W.today();
    const names = () => cur().names || {};

    /* ── widok ── */
    function paint(focus){
      const c = cur(), D = Object.keys(c.days).filter(future).sort();
      el.innerHTML = `<h2 id="rosH" tabindex="-1">Grafik prowadzących</h2><p class="mp-saved aw-ros-done" role="status" data-done>${esc(done)}</p>${draft ? preview() : `${D.length ? saved(c, D) : `<p class="mp-hint">Prowadzisz grafik w Excelu albo w arkuszu Google? Dodaj go tak, jak wygląda. Sami znajdziemy w nim dni i imiona, a goście zobaczą na karcie obiektu, kto prowadzi seanse danego dnia.</p>`}${ways(c, D.length)}`}`;
      done = ''; const f = focus && $(focus); if(f) f.focus();
    }
    const saved = (c, D) => `<div class="aw-ros-now"><p><strong>${c.by==='paste' ? 'Grafik z wklejonej tabeli' : `Grafik z pliku ${esc(c.name||'')}`}</strong>, dodany ${typeof c.at==='string' ? day(c.at) : ''}. Goście widzą prowadzących ${D.length===1 ? `na ${day(D[0])}` : `od ${day(D[0])} do ${day(D[D.length-1])}`} (${D.length} ${plural(D.length, 'dzień', 'dni', 'dni')}).</p>
      <div class="aw-ros-b"><a class="aw-btn aw-btn--secondary" href="${A.objectHref((W.objectOf(opts.id())||{}).name, opts.id())}&day=${D[0]}#plan-dnia">Zobacz na karcie</a><button type="button" class="aw-cal-link" data-drop>Usuń grafik</button></div></div>`;
    const ways = (c, has) => `<div class="aw-ros-ways" data-ways>
        <div class="aw-ros-way"><h3>${has ? 'Dodaj nowszy grafik' : 'Plik z grafikiem'}</h3><p>Excel (.xlsx) albo CSV. Plik czytamy tylko w Twojej przeglądarce, do portalu trafiają same dni, godziny i imiona.</p>
          <div class="aw-ros-b"><label class="aw-btn aw-cal-file"><input type="file" class="aw-sr" data-file accept=".xlsx,.xlsm,.csv,.tsv,.txt"${busy ? ' disabled' : ''}><span>${busy ? 'Czytamy plik' : 'Wybierz plik'}</span></label></div>
          <details data-paste-box><summary>Wolę wkleić tabelę</summary><p>Zaznacz grafik w Excelu albo w arkuszu Google razem z datami, skopiuj i wklej tutaj.</p><div class="aw-field"><label for="rosPaste">Skopiowana tabela</label><textarea class="aw-input aw-ros-ta" id="rosPaste" rows="4" spellcheck="false" autocomplete="off"></textarea></div><button type="button" class="aw-btn aw-btn--secondary" data-paste>Odczytaj tabelę</button></details>
          <p class="aw-cal-err" role="alert" data-err>${esc(err)}</p></div>
        ${linkBox(c)}</div>`;
    const linkBox = c => c.link ? `<div class="aw-ros-way"><h3>Link do arkusza</h3><p><strong>Zapisano ${esc(c.link.kind)}.</strong> Zaczniemy go czytać, gdy portal ruszy, i wtedy każda zmiana w arkuszu trafi na kartę sama. Do tego czasu dodawaj grafik z pliku.</p><p class="aw-ros-url">${esc(c.link.url)}</p><div class="aw-ros-b"><button type="button" class="aw-cal-link" data-unlink>Usuń link</button></div></div>`
      : `<form class="aw-ros-way" data-link novalidate><h3>Link do arkusza</h3><p>Podaj go raz, a dalej prowadź arkusz jak dotąd. Zaczniemy go czytać, gdy portal ruszy.</p>
          <div class="aw-field"><label for="rosLink">Adres arkusza Google albo OneDrive</label><input class="aw-input" id="rosLink" type="url" inputmode="url" autocomplete="off" aria-describedby="rosLinkH rosLinkE"></div>
          <p class="aw-ros-s" id="rosLinkH">W arkuszu wybierz „Udostępnij” i ustaw dostęp dla każdej osoby z linkiem, tylko do odczytu. Jeśli w arkuszu są telefony albo stawki, zrób dla nas osobny, z samymi dyżurami.</p>
          ${consent('rosOkL')}<p class="aw-cal-err" role="alert" id="rosLinkE" data-lerr></p><button class="aw-btn aw-btn--secondary">Zapisz link</button></form>`;
    const consent = id => `<label class="aw-check"><input type="checkbox" id="${id}"><span><span class="t">Zgadzam się na pokazywanie tego grafiku w portalu</span><span class="d">Osoby z grafiku wiedzą, że ich imiona będą widoczne dla gości.</span></span></label>`;

    /* ── podgląd przed zapisem ── */
    const shown = n => (draft.map[n] ?? n).trim(), listed = L => [...new Set(L.map(shown).filter(Boolean))];   // puste pole: wpis nie jest osobą i go nie pokazujemy
    function days(){                                                            // dni do zapisania, z imionami po poprawkach właściciela
      const o = {}; draft.r.days.forEach(d => { const k = draft.r.week && draft.when==='next' ? W.addDays(d.date, 7) : d.date; if(!future(k)) return; const at = d.at.map(([t, who, room]) => ({ t, ...(room ? { s:room } : {}), m:listed(who) })).filter(x => x.m.length), L = listed(d.duty); if(L.length) o[k] = { d:L, ...(at.length ? { at } : {}) }; }); return o; }
    const weekly = () => { const o = {}; draft.r.covered.forEach(k => { o[new Date(k+'T12:00:00').getDay()] = []; }); draft.r.days.forEach(d => { o[new Date(d.date+'T12:00:00').getDay()] = listed(d.duty); }); return o; };
    function hits(D){                                                           // ile seansów z planu dostanie prowadzącego: to samo liczenie co na karcie
      let n = 0, m = 0; Object.keys(D).forEach(k => { const P = W.resolve(opts.id(), k, { [k]:D[k] }); (P ? P.rows : []).forEach(r => { if(r.quiet) return; n++; if(r.m.length) m++; }); }); return { n, m }; }
    const sum = () => { const K = Object.keys(days()), n = listed(draft.r.people).length; return draft.r.week && draft.when==='always' ? 'Tak będzie co tydzień. Dyżury w dniach, których nie ma w tabeli, zostają bez zmian.' : `Mamy ${K.length} ${plural(K.length, 'dzień', 'dni', 'dni')} i ${n} ${plural(n, 'osobę', 'osoby', 'osób')}. Sprawdź, czy wszystko się zgadza.`; };
    function table(){
      const r = draft.r, wk = r.week && draft.when==='always', D = days(), K = Object.keys(D).sort(), L = all ? K : K.slice(0, SHOW), rows = wk ? [1,2,3,4,5,6,0].map(i => [DOWN[i], { d:weekly()[i] || [] }]).filter(x => x[1].d.length) : L.map(k => [`${DOWN[new Date(k+'T12:00:00').getDay()]}, ${day(k)}`, D[k]]);
      const line = x => x.at ? x.at.map(({ t, s, m:w }) => `<span class="aw-ros-at"><b>${t}</b> ${esc(w.join(', '))}${s ? ` <span class="aw-ros-s">${esc(s)}</span>` : ''}</span>`).join('') : esc(x.d.join(', '));
      return `<table class="aw-ros-t"><caption class="aw-sr">Prowadzący w kolejnych dniach</caption><tbody>${rows.map(([a, x]) => `<tr><th scope="row">${a}</th><td>${line(x)}</td></tr>`).join('')}</tbody></table>`;
    }
    function preview(){
      const r = draft.r, wk = r.week && draft.when==='always', D = days(), K = Object.keys(D).sort(), H = !wk && K.some(k => D[k].at) ? hits(D) : null;
      return `<p class="aw-ros-lead" data-sum>${sum()}</p>
        ${r.week ? `<fieldset class="aw-ros-when"><legend>W tabeli nie ma dat. Którego tygodnia dotyczy?</legend>${[['this', `Tego, od ${day(r.days[0].date)}`], ['next', `Następnego, od ${day(W.addDays(r.days[0].date, 7))}`], ['always', 'Tak jest co tydzień']].map(([k, t]) => `<label class="aw-check"><input type="radio" name="rosWhen" value="${k}"${draft.when===k ? ' checked' : ''}><span class="t">${t}</span></label>`).join('')}</fieldset>` : ''}
        ${r.sheets && r.sheets.filter(Boolean).length>1 ? `<p class="mp-hint">Połączyliśmy arkusze: ${esc(r.sheets.join(', '))}.</p>` : ''}${(r.skipped||[]).length || r.more ? `<p class="aw-cal-note">${(r.skipped||[]).length ? `Pominęliśmy ${r.skipped.length===1 ? 'arkusz' : 'arkusze'} ${esc(r.skipped.join(', ') || 'bez nazwy')}, bo ${r.week ? 'nie wiemy, którego tygodnia dotyczy' : 'powtarza te same dni'}.` : ''} ${r.more ? `W arkuszu jest więcej tabel${r.week ? ' bez dat, bierzemy pierwszą' : ' z tymi samymi dniami, bierzemy pierwszą'}.` : ''} Jeśli czegoś brakuje, wklej tę część osobno.</p>` : ''}
        ${r.wrong ? `<p class="aw-cal-note">${r.wrong===1 ? 'Przy jednej dacie' : `Przy ${r.wrong} datach`} dzień tygodnia nie zgadza się z kalendarzem. ${r.wrong===1 ? 'Ten dzień pomijamy' : 'Te dni pomijamy'}, popraw arkusz i dodaj go jeszcze raz.</p>` : ''}
        <div data-table>${table()}</div>
        ${!wk && K.length>SHOW ? `<button type="button" class="aw-cal-link" data-all aria-expanded="${all}">${all ? 'Pokaż mniej dni' : `Pokaż wszystkie dni (${K.length})`}</button>` : ''}
        ${H && H.n ? `<p class="mp-hint aw-ros-hit">${H.m ? `Prowadzącego dostanie ${H.m} z ${H.n} seansów w Twoim planie.` : 'Godziny z grafiku nie pokrywają się z planem ceremonii.'} ${H.m<H.n ? 'Pozostałe zostaną bez nazwiska, a lista prowadzących i tak będzie widoczna nad planem dnia.' : ''}</p>` : ''}
        <h3>Jak podpisać prowadzących</h3><p class="mp-hint">Możesz dopisać nazwisko albo wybrać osobę z listy. Kto ma profil w portalu, dostanie do niego odnośnik. Jeśli wpis nie jest osobą, np. to nazwa wieczoru albo ekipy, wyczyść pole, a go nie pokażemy. Zapamiętamy to przy następnym grafiku.</p>
        <div class="aw-ros-who">${r.people.map((n, i) => `<div class="aw-field"><label for="rosN${i}">${esc(n)}</label><input class="aw-input" id="rosN${i}" data-n="${esc(n)}" list="mpPeople" value="${esc(draft.map[n] ?? n)}" autocomplete="off" maxlength="60"></div>`).join('')}</div>
        ${r.unread.length ? `<details class="aw-ros-un"><summary>Pominęliśmy ${r.unread.length} ${plural(r.unread.length, 'wpis', 'wpisy', 'wpisów')}</summary><p>To chyba nie są osoby, więc goście tego nie zobaczą.</p><ul>${r.unread.slice(0, 40).map(u => `<li>${day(u.where)}: ${esc(u.text)}</li>`).join('')}</ul></details>` : ''}
        ${consent('rosOk')}<p class="aw-cal-err" role="alert" data-err></p>
        <div class="mp-actions"><button type="button" class="aw-btn" data-save>${wk ? 'Zapisz jako stałe dyżury' : 'Pokaż grafik na karcie'}</button><button type="button" class="aw-btn aw-btn--secondary" data-cancel>Anuluj</button></div>`;
    }

    /* ── działania ── */
    let saving = false;   // zapis w bazie trwa chwilę: drugie kliknięcie niczego nie wysyła
    async function put(change, week, fail, good, shows){
      if(saving) return; saving = true; let r; try{ r = await opts.save(change, week); }finally{ saving = false; } if(r==null) return; if(r!==true){ fail(r || NOSPACE); return; }
      draft = null; done = good; paint('#rosH'); if(opts.said) opts.said($('[data-done]'), shows); if(shows && opts.changed) opts.changed();
    }
    function take(sheets, by, name){
      const r = R.parse(sheets, { today:W.today() }); if(!r.ok) return fail(r.text); if(!r.week && !r.days.some(d => future(d.date))) return fail('Wszystkie dni w tym grafiku już minęły. Dodaj nowszy.'); if(!r.people.length) return fail('Widzimy dni, ale nie ma przy nich imion prowadzących.');
      const m = names(), P = A.allPeople(); draft = { r, by, name, when:r.week && !r.days.some(d => future(d.date)) ? 'next' : 'this', map:{} }; r.people.forEach(n => { if(Object.prototype.hasOwnProperty.call(m, n)) draft.map[n] = m[n]; else{ const p = / /.test(n) && P.find(x => A.norm(x.name)===A.norm(n) || A.norm(x.name)===A.norm(n.split(' ').reverse().join(' '))); if(p) draft.map[n] = p.name; } }); all = false; err = ''; paint('#rosH');
    }
    function fail(t){ draft = null; err = t; paint(); const f = $('[data-file]'); if(f) f.focus(); }
    async function read(f){ if(!f || busy) return; const my = ++seq, id = opts.id(); busy = true; err = ''; paint(); try{ const S = await R.file(f); if(my!==seq || id!==opts.id()) return; busy = false; take(S, 'file', f.name.slice(0, 80)); }catch(e){ if(my!==seq || id!==opts.id()) return; busy = false; fail(e && e.code ? e.text : 'Nie udało się odczytać tego pliku. Zapisz arkusz jeszcze raz jako .xlsx albo wklej tabelę.'); } }
    function store(){
      if(!$('#rosOk').checked){ $('[data-err]').textContent = 'Zaznacz zgodę, żeby pokazać grafik gościom.'; $('#rosOk').focus(); return; }
      const map = Object.assign({}, names()); draft.r.people.forEach(n => { if(shown(n)!==n) map[n] = shown(n); else delete map[n]; });
      const bad = t => { $('[data-err]').textContent = t; };
      if(draft.r.week && draft.when==='always') return put(w => Object.assign({}, w, { names:map }), weekly(), bad, 'Zapisano stałe dyżury. Znajdziesz je niżej, w dyżurach w tygodniu.', true);
      const D = days(), K = Object.keys(D).sort(); if(!K.length){ $('[data-err]').textContent = listed(draft.r.people).length ? 'Ten tydzień już minął. Wybierz następny.' : 'Nie ma kogo pokazać: wszystkie pola z prowadzącymi są puste.'; return; } const S = new Set(draft.r.covered.map(k => draft.r.week && draft.when==='next' ? W.addDays(k, 7) : k)); const by = draft.by, name = draft.name;
      return put(w => { const keep = {}; Object.keys(w.days).forEach(k => { if(future(k) && !S.has(k)) keep[k] = w.days[k]; }); return Object.assign({}, w, { by, name, at:W.today(), names:map, days:Object.assign(keep, D) }); }, null, bad, opts.saved || 'Zapisano. Prowadzących widać już na karcie obiektu.', true);   // nowszy grafik zastępuje tylko dni, które są w tabeli; pozostałe zostają
    }
    el.addEventListener('change', e => { const t = e.target; if(t.matches('[data-file]')) read(t.files[0]); else if(t.name==='rosWhen'){ draft.when = t.value; const on = $('#rosOk').checked; paint(`[name="rosWhen"][value="${t.value}"]`); $('#rosOk').checked = on; } else if(t.dataset.n!=null && draft){ draft.map[t.dataset.n] = t.value; $('[data-table]').innerHTML = table(); $('[data-sum]').textContent = sum(); } });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; const D = b.dataset;
      if('paste' in D){ const v = $('#rosPaste').value; if(!v.trim()){ $('[data-err]').textContent = 'Najpierw wklej skopiowaną tabelę.'; $('#rosPaste').focus(); return; } take(R.text(v), 'paste', ''); if(!draft){ $('[data-paste-box]').open = true; $('#rosPaste').value = v; $('#rosPaste').focus(); } }
      else if('all' in D){ all = !all; const on = $('#rosOk').checked; paint('[data-all]'); $('#rosOk').checked = on; } else if('save' in D) store(); else if('cancel' in D){ draft = null; paint('#rosH'); }
      else if('drop' in D) opts.ask('Usunąć grafik z karty?', 'Goście przestaną widzieć prowadzących z tego grafiku. Twój plik zostaje bez zmian, możesz go dodać ponownie.', [['Usuń grafik', () => { put(w => { const c = Object.assign({}, w, { days:{} }); ['by','name','at'].forEach(k => delete c[k]); return c; }, null, t => { done = t; paint('#rosH'); }, 'Usunięto grafik.', true); }]], 'Zostaw grafik');
      else if('unlink' in D) put(w => { const c = Object.assign({}, w); delete c.link; return c; }, null, t => { done = t; paint('#rosH'); }, 'Usunięto link.'); });
    el.addEventListener('submit', e => { e.preventDefault(); const f = $('#rosLink'), L = link(f.value), bad = L.error || ($('#rosOkL').checked ? '' : 'Zaznacz zgodę, żeby zapisać link.'); f.toggleAttribute('aria-invalid', !!L.error); if(L.error) f.setAttribute('aria-invalid', 'true');
      if(bad){ $('[data-lerr]').textContent = bad; (L.error ? f : $('#rosOkL')).focus(); return; } put(w => Object.assign({}, w, { link:{ url:L.url, kind:L.kind, by:L.by, at:W.today() } }), null, t => { $('[data-lerr]').textContent = t; }, 'Zapisano link.'); });
    ['dragover','dragleave','drop'].forEach(k => el.addEventListener(k, e => { const w = $('[data-ways]'); if(!w || !e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return; e.preventDefault(); w.classList.toggle('is-over', k==='dragover'); if(k==='drop') read(e.dataTransfer.files[0]); }));
    const load = () => { seq++; draft = null; err = done = ''; busy = false; paint(); }; load(); return { load, dirty:() => !!draft };
  }
  window.AWRoster = { mount, link };
})();
