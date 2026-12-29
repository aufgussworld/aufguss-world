/* aufguss.world: „Mój kalendarz”, widok na stronie kalendarza (window.AWMyCalView). Dane i zapis: assets/aw-mycal.js, projekt: design-refresh-2026/12-kalendarze.md.
     AWMyCalView.mount(element, { onState() })   element to #calMine; onState po zmianie widoku albo miesiąca (strona zapisuje to w adresie)
     AWMyCalView.enter(URLSearchParams) / leave()   wejście z ustawieniami z adresu i wyjście; poza widokiem nic się nie rysuje
     AWMyCalView.query() → { view, month }           to, co ma trafić do adresu
     AWMyCalView.windows → [okno]                     strona obsługuje je tak jak swoje (przycisk Wstecz)
     AWMyCalView.addButton(wydarzenie) → „Dodaj” / „W moim”; AWMyCalView.mineHTML(wydarzenie) → wybór roli albo ustawienia wpisu do okna wydarzenia; AWMyCalView.keep(element, html) podmienia treść bez gubienia fokusu
     AWMyCalView.refocus()                            fokus na wpis, z którego otwarto okno, gdy lista w tym czasie się przerysowała
   Od 1024 px lista kalendarzy stoi obok wydarzeń, niżej jest w oknie pod przyciskiem „Kalendarze (n)”. */
(function(){
  'use strict';
  const W = window, A = W.AW, C = W.AWMyCal, esc = A.esc, STEP = 60, FOLD = 'aw-cal-fold', big = W.matchMedia('(min-width:1024px)');
  const GROUPS = [['obj','Obiekty'], ['mst','Saunamistrzowie'], ['org','Organizatorzy turniejów'], ['trn','Szkoleniowcy']];
  const COLORS = ['zielony','lawendowy','żółty','szary','ceglasty','niebieski','różowy','oliwkowy'];
  const fmt = o => new Intl.DateTimeFormat('pl-PL', o), at = iso => new Date(iso+'T12:00:00');
  const DAY = fmt({ weekday:'long', day:'numeric', month:'long' }), DAYY = fmt({ weekday:'long', day:'numeric', month:'long', year:'numeric' }), SHORT = fmt({ day:'numeric', month:'short' }), MONTH = fmt({ month:'long', year:'numeric' });
  const S = { view:'list', month:'', days:STEP }; let el = null, dlg = null, on = false, opt = {}, open = '', cal = '', asking = '', lastI = -1, who = '', dutyBad = false, quiet = false, last = '';
  const DOTS = '<svg class="aw-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="19" cy="12" r="1.75"/></svg>';
  const $ = s => el.querySelector(s), today = () => A.todayISO();
  const fold = { read(){ try{ const x = JSON.parse(localStorage.getItem(FOLD)); return x && typeof x==='object' ? x : {}; }catch(e){ return {}; } }, flip(k){ const x = fold.read(); if(x[k]) delete x[k]; else x[k] = 1; try{ localStorage.setItem(FOLD, JSON.stringify(x)); }catch(e){} } };

  /* ═════════ dni i godziny ═════════ */
  const dayName = d => { const t = today(), s = (d.slice(0, 4)===t.slice(0, 4) ? DAY : DAYY).format(at(d)); return d===t ? 'Dziś, '+s : d===A.addDays(t, 1) ? 'Jutro, '+s : s[0].toUpperCase()+s.slice(1); };
  /* noc, która kończy się nad ranem, należy do dnia, w którym się zaczęła */
  const lastDay = x => !x.twoDays && x.end===A.addDays(x.start, 1) && x.time && x.endTime && x.endTime<x.time && x.endTime<='12:00' ? x.start : x.end;
  const hours = x => { const many = lastDay(x)>x.start, h = x.time ? x.time+(x.endTime && !many ? '–'+x.endTime : '') : ''; return many ? `${SHORT.format(at(x.start))} – ${SHORT.format(at(x.end))}${h ? ', '+h : ''}` : h; };

  /* ═════════ lista kalendarzy ═════════ */
  const cals = () => C.calendars();
  const foldBtn = (k, label, F) => `<button type="button" class="mc-fold" data-fold="${k}" data-f="fold:${k}" aria-expanded="${!F[k]}">${label}${A.ICON.chev}</button>`;
  const calRow = c => `<li class="mc-cal mc-c${c.color}" data-cal="${esc(c.key)}"><label class="mc-cal__l"><input type="checkbox"${c.on ? ' checked' : ''} data-f="cal:${esc(c.key)}"><span class="mc-cal__x"><span class="mc-cal__n">${esc(c.name)}</span>${c.public ? '<span class="mc-cal__t">publiczny</span>' : ''}</span></label><span class="mc-cal__c" aria-label="${A.plural(c.count, 'nadchodzące wydarzenie', 'nadchodzące wydarzenia', 'nadchodzących wydarzeń')}: ${c.count}">${c.count}</span><button type="button" class="mc-cal__o" data-mc="cal" data-key="${esc(c.key)}" data-f="opt:${esc(c.key)}" aria-label="Ustawienia kalendarza: ${esc(c.name)}">${DOTS}</button></li>`;
  function calsHTML(L){
    const F = fold.read(), my = L.filter(c => c.section==='my'), other = L.filter(c => c.section==='other');
    const groups = GROUPS.map(([k, n]) => { const g = other.filter(c => c.group===k); return g.length ? `<h3 class="mc-grp">${foldBtn(k, n, F)}</h3>${F[k] ? '' : `<ul>${g.map(calRow).join('')}</ul>`}` : ''; }).join('');
    return `<div class="mc-cals"><section data-section="my"><h2 class="mc-sec">${foldBtn('my', 'Moje kalendarze', F)}</h2>${F.my ? '' : `<ul>${my.map(calRow).join('')}</ul><button type="button" class="aw-btn aw-btn--secondary aw-btn--sm mc-add" data-mc="new-cal" data-f="new-cal">Nowy kalendarz</button>`}</section>
      <section data-section="other"><h2 class="mc-sec">${foldBtn('other', 'Inne kalendarze', F)}</h2>${F.other ? '' : `${groups || '<p class="mc-hint">Obserwuj obiekty, saunamistrzów i organizatorów, a ich wydarzenia pojawią się tutaj.</p>'}<button type="button" class="aw-btn aw-btn--secondary aw-btn--sm mc-add" data-mc="find" data-f="find">Znajdź kalendarze</button>`}</section></div>`;
  }

  /* ═════════ dodawanie i ustawienia wpisu: te same na liście, w oknie wpisu i w oknie wydarzenia ═════════ */
  const AS = { guest:'Idę jako gość', lead:'Prowadzę', start:'Startuję', learn:'Biorę udział' }, MARK = { me:'tylko ja', cal:'prywatne', all:'publiczne' }, WHO = { guest:'jako gość', start:'startuje', learn:'bierze udział', lead:'prowadzi' };
  const VIS = [['me','Tylko ja','nawet osoby, którym udostępniasz kalendarz, zobaczą samo „zajęte”'], ['cal','Prywatne','Ty i osoby, którym udostępniasz ten kalendarz'], ['all','Publiczne','widać to też na Twoim profilu']];
  const visFor = () => VIS.filter(([v]) => v!=='all' || C.me().pro), nameOf = k => (C.myCals().find(c => c.key===k) || { name:'Prywatny' }).name;
  const addButton = e => { const x = C.entry(e.id); if(!x && (!C.choices(e).length || e.cancelled || A.isPast(e))) return ''; return `<button type="button" class="aw-btn aw-btn--secondary aw-btn--sm mc-btn" data-mc-add="${esc(e.id)}" data-f="add:${esc(e.id)}" aria-pressed="${!!x}">${x ? 'W moim' : 'Dodaj'}<span class="aw-sr">: ${esc(e.title)}</span></button>`; };
  const asHTML = (e, ask) => `${ask ? '<h4 tabindex="-1" data-f="ask">Jak bierzesz udział?</h4>' : ''}<div class="mc-as" role="group" aria-label="Jak bierzesz udział?">${C.choices(e).map(a => `<button type="button" class="aw-btn aw-btn--secondary" data-mc-as="${a}" data-id="${esc(e.id)}" data-f="as:${a}">${AS[a]}</button>`).join('')}</div>${C.choices(e).includes('lead') ? '<p class="mc-hint">„Prowadzę” zobaczą wszyscy: przy wydarzeniu i na Twoim profilu.</p>' : ''}`;
  const radio = (n, v, on, l, d) => `<label class="mc-r"><input type="radio" name="${n}" value="${esc(v)}" data-f="${n}:${esc(v)}"${on ? ' checked' : ''}><span><b>${esc(l)}</b>${d ? `<span>${esc(d)}</span>` : ''}</span></label>`, set = (l, h) => `<fieldset class="mc-set"><legend>${l}</legend>${h}</fieldset>`;
  const targets = () => C.myCals().filter(c => !c.role);
  function editorHTML(id){
    const x = C.entry(id), e = C.find(id), L = e ? C.choices({ ...e, masters:(e.masters||[]).filter(m => !m.byCal) }) : []; if(!x) return '';
    return `<div class="mc-ed" data-ed="${esc(id)}">${L.length>1 ? set('Jak bierzesz udział?', L.map(a => radio('mce-as', a, x.as===a, AS[a])).join('')) : ''}${x.as==='lead' ? '<p class="mc-hint">To wydarzenie stoi w Twoim publicznym kalendarzu „Saunamistrz” i widać je na profilu.</p>' : `${set('Kalendarz', targets().map(c => radio('mce-cal', c.key, x.cal===c.key, c.name)).join(''))}${set('Kto to widzi?', visFor().map(([v, l, d]) => radio('mce-vis', v, x.vis===v, l, d)).join(''))}`}</div>`;
  }
  /* w oknie wydarzenia: nic, wybór roli albo ustawienia dodanego wpisu */
  const mineHTML = e => C.entry(e.id) ? editorHTML(e.id) : asking===String(e.id) ? asHTML(e, true) : '';
  function added(r, e){ if(!r.ok) return A.toast(C.FULL); asking = ''; if(isOpen() && open==='as') A.closeModal(dlg); A.toast(`Dodano do: ${nameOf(r.cal)}`, dlg && on ? { label:'Zmień', run:() => { last = 'ed:'+e.id; show('where', e.id); } } : null); }
  /* dodaje od razu albo, gdy jest z czego wybrać, pyta: na liście w oknie, w oknie wydarzenia na miejscu */
  function toggle(id, inline){
    const e = C.find(id); if(C.entry(id)){ const r = C.remove(id); return A.toast(r.ok ? `Usunięto z kalendarza: ${e ? e.title : 'wpis'}.` : C.FULL); }
    if(!e) return; if(C.choices(e).length>1){ asking = String(id); if(!inline) return show('as', id); inline(); const h = document.querySelector('[data-f="ask"]'); if(h) h.focus({ preventScroll:true }); return; } added(C.add(id), e);
  }
  const keep = (node, html) => { const a = document.activeElement, k = node.contains(a) && a.dataset ? a.dataset.f : ''; node.innerHTML = html; const x = k && [...node.querySelectorAll('[data-f]')].find(n => n.dataset.f===k); if(x) x.focus({ preventScroll:true }); };
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-mc-add]'), a = ev.target.closest && ev.target.closest('[data-mc-as]');
    if(b) toggle(b.dataset.mcAdd); if(a){ const e = C.find(a.dataset.id); added(C.add(a.dataset.id, a.dataset.mcAs), e); }
  });
  /* publikowanie wymaga osobnego przycisku: sama strzałka na klawiaturze nie może pokazać wpisu światu */
  const PUB = { all:['Zobaczą to wszyscy, także na Twoim profilu.','Upublicznij'], lead:['Dopiszemy Cię do prowadzących i zobaczą to wszyscy.','Tak, prowadzę'] };
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-mc-pub]'); if(!b) return; const i = [...b.closest('[data-ed]').querySelectorAll('input')].find(n => n.name===b.dataset.name && n.value===b.dataset.mcPub); i.focus({ preventScroll:true }); commit(i, i.closest('[data-ed]')); });
  document.addEventListener('change', ev => {
    const i = ev.target, w = i.closest && i.closest('[data-ed]'); if(!w || !/^mce-/.test(i.name)) return; const old = w.querySelector('.mc-ask'), x = C.entry(w.dataset.ed) || {}; if(old) old.remove();
    if(PUB[i.value] && x[i.name.slice(4)]!==i.value) return i.closest('fieldset').insertAdjacentHTML('beforeend', `<div class="mc-ask" role="status"><span>${PUB[i.value][0]}</span><button type="button" class="aw-btn aw-btn--sm" data-mc-pub="${i.value}" data-name="${i.name}">${PUB[i.value][1]}</button></div>`);
    commit(i, w);
  });
  function commit(i, w){
    const id = w.dataset.ed, r = i.name==='mce-as' ? C.add(id, i.value) : i.name==='mce-cal' ? C.move(id, i.value) : C.setVis(id, i.value);
    if(!r.ok){ A.toast(C.FULL); const x = C.entry(id), now = x && { 'mce-as':x.as, 'mce-cal':x.cal, 'mce-vis':x.vis }[i.name]; w.querySelectorAll(`[name="${i.name}"]`).forEach(n => { n.checked = n.value===now; }); }
  }

  /* ═════════ własny wpis ═════════ */
  const field = (id, l, v, type='text', x='') => `<div class="aw-field"><label for="${id}">${l}</label><input class="aw-input" id="${id}" type="${type}" value="${esc(v||'')}" aria-describedby="${id}-err" ${x}><p class="mc-err" id="${id}-err" role="alert"></p></div>`;
  function ownForm(id){
    const x = id ? C.own.get(id) : null, o = x || { start:S.view==='month' && S.month>today().slice(0, 7) ? S.month+'-01' : today(), vis:C.me().pro ? 'me' : 'cal', cal:'my:priv' }, T = targets();
    return `${title(x ? 'Twój wpis' : 'Nowy wpis')}<form id="mcOwn" novalidate>${field('ownTitle', 'Nazwa', o.title, 'text', 'maxlength="120" autocomplete="off"')}<div class="mc-two">${field('ownStart', 'Początek', o.start, 'date')}${field('ownEnd', 'Koniec', o.end && o.end!==o.start ? o.end : '', 'date')}${field('ownTime', 'Od godziny', o.time, 'time')}${field('ownEndTime', 'Do godziny', o.endTime, 'time')}</div>${field('ownPlace', 'Miejsce', o.place, 'text', 'maxlength="120"')}<div class="aw-field"><label for="ownNote">Notatka</label><textarea class="aw-input mc-note-in" id="ownNote" maxlength="1000" rows="3">${esc(o.note||'')}</textarea></div>${T.length>1 ? set('Kalendarz', T.map(c => radio('own-cal', c.key, o.cal===c.key, c.name)).join('')) : ''}${set('Kto to widzi?', visFor().map(([v, l, d]) => radio('own-vis', v, o.vis===v, l, d)).join(''))}<div class="mc-act"><button type="submit" class="aw-btn" id="ownSave">Zapisz</button>${x ? '<button type="button" class="aw-btn aw-btn--secondary" data-mc="own-rm">Usuń wpis</button>' : ''}</div></form>`;
  }
  function saveOwn(){
    const v = n => dlg.querySelector('#own'+n).value, pick = n => (dlg.querySelector(`[name="own-${n}"]:checked`)||{}).value; dlg.querySelectorAll('.mc-err').forEach(p => { p.textContent = ''; }); dlg.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    const r = C.own.save({ id:cal || undefined, title:v('Title'), start:v('Start'), end:v('End'), time:v('Time'), endTime:v('EndTime'), place:v('Place'), note:v('Note'), vis:pick('vis'), cal:pick('cal') }); if(r.ok){ const o = C.own.get(r.id), seen = S.view==='month' ? o.start.slice(0, 7)<=S.month && o.end.slice(0, 7)>=S.month : o.end>=today() && o.start<=A.addDays(today(), S.days-1); last = 'it:own:'+r.id; A.closeModal(dlg); return A.toast('Zapisano wpis.', seen ? null : { label:'Pokaż', run:() => { S.view = 'month'; S.month = o.start.slice(0, 7); state(); land(); } }); } if(!r.field) return A.toast(C.FULL);
    const i = dlg.querySelector('#own'+r.field[0].toUpperCase()+r.field.slice(1)); dlg.querySelector(`#${i.id}-err`).textContent = r.error; i.setAttribute('aria-invalid', 'true'); i.focus();
  }

  /* ═════════ wpisy ═════════ */
  const D2 = d => `${Number(d.slice(8))}.${d.slice(5, 7)}`, WD = fmt({ weekday:'short' });
  function stateHTML(x){
    if(x.state==='cancelled') return '<p class="mc-st"><strong>Odwołane</strong></p>';
    if(x.state==='gone') return `<p class="mc-st"><strong>Nie ma już tego wydarzenia w portalu</strong> <button type="button" class="aw-link" data-mc="rm" data-id="${esc(x.eventId)}" data-f="st:${esc(x.eventId)}">Usuń</button></p>`;
    if(x.state!=='moved') return ''; const w = x.was, when = ['start','end','time','endTime'].some(k => w[k]!==x[k]), day = d => `${WD.format(at(d)).replace('.', '')} ${D2(d)}`, many = lastDay(w)>w.start;
    const old = `${day(w.start)}${many ? ` – ${day(w.end)}` : ''}${w.time ? `, ${w.time}${w.endTime ? '–'+w.endTime : ''}` : ''}`;
    return `<p class="mc-st">${when ? `<span><strong>Nowy termin.</strong> Było: ${esc(old)}</span>` : ''}${w.place!==x.place ? `<span><strong>Nowe miejsce.</strong> Było: ${esc(w.place)}</span>` : ''}<button type="button" class="aw-link" data-mc="ok" data-id="${esc(x.eventId)}" data-f="st:${esc(x.eventId)}">W porządku</button></p>`;
  }
  const markHTML = x => x.mine && x.vis ? `<span class="mc-mark">${MARK[x.vis]}</span>${x.pending ? '<span>czeka na potwierdzenie konta</span>' : ''}` : '';
  const toolsHTML = x => { if(x.eventId==null || x.state==='gone') return ''; const e = C.find(x.eventId), b = e ? addButton(e) : '', ed = C.entry(x.eventId) ? `<button type="button" class="aw-link" data-mc="edit" data-id="${esc(x.eventId)}" data-f="ed:${esc(x.eventId)}">Zmień<span class="aw-sr">: ${esc(x.title)}</span></button>` : ''; return b ? `<div class="mc-item__x">${b}${ed}</div>` : ''; };
  function itemHTML(x, by){
    const c = x.cals.map(k => by.get(k)).filter(Boolean), f = `data-f="it:${esc(x.key)}"`, id = esc(x.eventId);
    const t = x.eventId!=null && x.state!=='gone' ? `<a class="mc-item__t" href="calendar.html?event=${id}" data-ev="${id}" ${f}>${esc(x.title)}</a>` : x.duty ? `<a class="mc-item__t" href="object.html?id=${encodeURIComponent(x.objId)}&amp;day=${encodeURIComponent(x.start)}#plan-dnia" ${f}>${esc(x.title)}</a>` : x.ownId ? `<button type="button" class="mc-item__t" data-own="${esc(x.ownId)}" ${f}>${esc(x.title)}</button>` : `<span class="mc-item__t">${esc(x.title)}</span>`;
    return `<li class="mc-item mc-c${c[0] ? c[0].color : 3}${x.mine ? ' is-mine' : ''}" data-item="${esc(x.key)}"><span class="mc-item__h">${esc(hours(x))}</span><div class="mc-item__b"><div class="mc-item__m">${stateHTML(x)}${t}${x.place ? `<span class="mc-item__p">${esc(x.place)}</span>` : ''}<span class="mc-item__c">${c.map(k => `<span class="mc-tag mc-c${k.color}">${esc(k.name)}</span>`).join('')}${x.who.map(w => `<span>${esc(A.shownName(w.name))} ${WHO[w.as] || ''}</span>`).join('')}${markHTML(x)}</span></div>${toolsHTML(x)}</div></li>`;
  }
  const byKey = L => new Map(L.map(c => [c.key, c]));
  const LINKS = [['map.html','Obserwuj obiekt','na mapie saun'], ['index.html#spolecznosc','Obserwuj saunamistrza','wśród ludzi z portalu'], ['tournaments.html','Obserwuj turnieje','i ich organizatorów'], ['calendar.html?type=szkolenie','Znajdź szkolenie','w kalendarzu portalu']];
  function listHTML(L){
    const from = today(), to = A.addDays(from, S.days-1), X = C.items(from, to), by = byKey(L), D = new Map();
    if(!X.length && !L.some(c => c.count)) return `<div class="mc-empty"><p>Tu zbiorą się Twoje wydarzenia oraz terminy obiektów i osób, które obserwujesz. Od czego zacząć:</p><ul>${LINKS.map(([h, a, b]) => `<li><a class="aw-link" href="${h}">${a}</a> <span>${b}</span></li>`).join('')}</ul></div>`;
    X.forEach(x => { const d = x.start>from ? x.start : from; if(!D.has(d)) D.set(d, []); D.get(d).push(x); });
    const none = L.some(c => c.on) ? `Do ${A.dateLong(to)} nic tu nie ma.` : 'Wszystkie kalendarze są odznaczone. Zaznacz te, które chcesz widzieć.';
    return `<h2 class="aw-sr">Lista wydarzeń</h2>${X.length ? [...D].map(([d, xs]) => `<section class="mc-day"><h3>${esc(dayName(d))}</h3><ul>${xs.map(x => itemHTML(x, by)).join('')}</ul></section>`).join('') : `<p class="aw-empty">${none}</p>`}
      ${S.days<STEP*9 ? `<div class="mc-more"><p class="aw-meta">Pokazane do ${A.dateLong(to)}</p><button type="button" class="aw-btn aw-btn--secondary" data-mc="more" data-f="more">Pokaż kolejne ${STEP} dni</button></div>` : ''}`;
  }
  const TAG = { cancelled:'Odwołane: ', gone:'Nieaktualne: ', moved:'Zmiana: ' };      // w miesiącu nie ma miejsca na zdanie, więc stan stoi przed nazwą
  const inDay = (X, d) => X.filter(x => x.start<=d && lastDay(x)>=d);
  function monthHTML(L){
    const m = S.month, first = m+'-01', n = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate(), lead = (at(first).getDay()+6)%7, X = C.items(first, `${m}-${n}`), by = byKey(L), t = today(), cells = [];
    for(let i = 0; i<lead; i++) cells.push('<td class="is-out"></td>');
    for(let i = 1; i<=n; i++){
      const d = `${m}-${String(i).padStart(2, '0')}`, xs = inDay(X, d).sort((a, b) => b.mine-a.mine), name = DAY.format(at(d));
      cells.push(`<td class="${d===t ? 'is-today' : ''}${xs.length ? ' has' : ''}">${xs.length ? `<button type="button" class="mc-num" data-day-open="${d}" data-f="d:${d}" aria-label="${name}, ${xs.length} ${A.plural(xs.length, 'wpis', 'wpisy', 'wpisów')}">${i}</button>` : `<span class="mc-num">${i}</span>`}${xs.length ? `<ul>${xs.slice(0, 3).map(x => { const c = by.get(x.cals[0]), nm = esc((TAG[x.state] || '') + x.title); return `<li class="mc-chip mc-c${c ? c.color : 3}${x.mine ? ' is-mine' : ''}${x.state==='cancelled' || x.state==='gone' ? ' is-off' : ''}" data-item="${esc(x.key)}">${x.ownId ? `<button type="button" data-own="${esc(x.ownId)}" data-f="m:${d}:${esc(x.key)}" title="${nm}">${nm}</button>` : x.eventId!=null && x.state!=='gone' ? `<a href="calendar.html?event=${esc(x.eventId)}" data-ev="${esc(x.eventId)}" data-f="m:${d}:${esc(x.key)}" title="${nm}">${nm}</a>` : `<span title="${nm}">${nm}</span>`}</li>`; }).join('')}</ul>${xs.length>3 ? `<button type="button" class="mc-rest" data-day-open="${d}" data-f="r:${d}">+${xs.length-3} więcej</button>` : ''}` : ''}</td>`);
    }
    while(cells.length%7) cells.push('<td class="is-out"></td>'); const rows = []; for(let i = 0; i<cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i+7).join('')}</tr>`);
    const wd = [['Pon','Poniedziałek'],['Wt','Wtorek'],['Śr','Środa'],['Czw','Czwartek'],['Pt','Piątek'],['Sob','Sobota'],['Ndz','Niedziela']], lab = MONTH.format(at(first)), cap = lab[0].toUpperCase()+lab.slice(1);
    return `<div class="mc-mnav"><button type="button" class="aw-iconbtn" id="mcPrev" data-f="prev" aria-label="Poprzedni miesiąc">${A.ICON.prev}</button><h2 class="aw-display-l" id="mcLabel" aria-live="polite">${cap}</h2><button type="button" class="aw-iconbtn" id="mcNext" data-f="next" aria-label="Następny miesiąc">${A.ICON.next}</button></div>
      <table class="mc-grid"><caption class="aw-sr">${cap}</caption><thead><tr>${wd.map(([s, l]) => `<th scope="col" abbr="${l}">${s}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }

  /* ═════════ okno: jedno, z różną treścią ═════════ */
  const title = t => `<h2 id="mcDlgT" tabindex="-1">${t}</h2>`;
  const newForm = c => `${title(c ? 'Ustawienia kalendarza' : 'Nowy kalendarz')}<form id="mcForm" novalidate>${!c || c.custom ? `<div class="aw-field"><label for="mcName">Nazwa</label><input class="aw-input" id="mcName" maxlength="40" autocomplete="off" aria-describedby="mcName-err" value="${c ? esc(c.name) : ''}"><p class="mc-err" id="mcName-err" role="alert"></p></div>` : `<p class="mc-who">${esc(c.name)}${c.public ? '. Ten kalendarz widzą wszyscy na Twoim profilu.' : ''}</p>`}
      <fieldset class="mc-cols"><legend>Kolor</legend><div>${COLORS.map((n, i) => `<label class="mc-col mc-c${i}"><input type="radio" name="mcCol" value="${i}"${c && c.color===i ? ' checked' : ''}><span class="aw-sr">${n}</span></label>`).join('')}</div></fieldset>
      <div class="mc-act"><button type="submit" class="aw-btn" id="mcSave">Zapisz</button>${c && c.custom ? '<button type="button" class="aw-btn aw-btn--secondary" data-mc="del-cal">Usuń kalendarz</button>' : ''}${c && c.section==='my' && !c.public ? '<button type="button" class="aw-btn aw-btn--secondary" data-mc="share">Udostępnij</button>' : ''}${c && c.section==='other' ? `<button type="button" class="aw-btn aw-btn--secondary" data-mc="unfollow">Przestań obserwować</button>${c.href ? `<a class="aw-link" href="${esc(c.href)}">Otwórz stronę</a>` : ''}` : ''}</div>${c && c.custom ? '<p class="mc-hint">Po usunięciu wpisy wracają do kalendarza „Prywatny”.</p>' : ''}</form>`;
  const PEOPLE = () => { const P = W.AUFGUSS_PEOPLE || {}, M = new Map(); [['saunamistrzowie','saunamistrz'], ['szkoleniowcy','szkoleniowiec']].forEach(([k, r]) => (P[k]||[]).forEach(p => { if(A.preview.has(p.name) || p.name===C.me().name) return; if(!M.has(p.name)) M.set(p.name, []); M.get(p.name).push(r); })); return [...M].map(([n, r]) => ({ kind:'mst', key:n, name:A.shownName(n), sub:r.join(', ') })); };
  let POOL = null;
  function foundHTML(q){
    const t = A.norm(q).split(/\s+/).filter(Boolean); if(!t.length) return '<p class="mc-hint">Wpisz nazwę obiektu, miasto, nazwisko albo organizatora.</p>';
    POOL = POOL || [...(W.AUFGUSS_OBJECTS||[]).map(o => ({ kind:'obj', key:o.id, name:o.name, sub:[o.city, o.country].filter(Boolean).join(', ') })), ...PEOPLE(), ...(W.AUFGUSS_ORGANIZERS||[]).map(o => ({ kind:'org', key:o.id, name:o.name, sub:o.group==='trn' ? 'organizator szkoleń' : 'organizator turniejów' }))].map(x => ({ ...x, a:A.norm(x.name), b:A.norm(`${x.name} ${x.sub} ${x.kind==='mst' ? x.key : ''}`) }));
    const L = POOL.filter(x => t.every(w => x.b.includes(w))).sort((a, b) => b.a.startsWith(t[0])-a.a.startsWith(t[0]) || a.name.localeCompare(b.name, 'pl'));
    return L.length ? `<ul class="mc-res">${L.slice(0, 12).map(x => `<li><span><b>${esc(x.name)}</b><span>${esc(x.sub)}</span></span>${W.AWFollow.btn(x.kind, x.key, { sm:true, name:x.name })}</li>`).join('')}</ul>${L.length>12 ? `<p class="mc-hint">Pokazane 12 z ${L.length}. Dopisz kolejne słowo.</p>` : ''}` : '<p class="mc-hint">Nic nie pasuje. Sprawdź pisownię albo wpisz samo miasto.</p>';
  }
  const BODY = {
    cals:() => `${title('Kalendarze')}${calsHTML(cals())}`,
    cal:() => newForm(cal ? cals().find(c => c.key===cal) : null),
    find:() => `${title('Znajdź kalendarze')}<div class="aw-field"><label for="mcFind">Obiekt, osoba albo organizator</label><input class="aw-input" id="mcFind" type="search" autocomplete="off"></div><div id="mcFound" aria-live="polite">${foundHTML('')}</div>`,
    day:() => { const X = inDay(C.items(cal, cal), cal), by = byKey(cals()); return `${title(esc(dayName(cal)))}<ul class="mc-dayl">${X.map(x => itemHTML(x, by)).join('')}</ul>`; },
  };
  BODY.own = () => ownForm(cal);
  BODY.as = () => { const e = C.find(cal); return `${title('Jak bierzesz udział?')}<p class="mc-who">${esc(e.title)}</p>${asHTML(e)}`; };
  BODY.where = () => { const x = C.entry(cal); return x ? `${title('W moim kalendarzu')}<p class="mc-who">${esc((C.find(cal) || x.snap || {}).title || '')}</p>${editorHTML(cal)}<div class="mc-act"><button type="button" class="aw-btn" data-close-modal>Gotowe</button><button type="button" class="aw-btn aw-btn--secondary" data-mc="rm" data-id="${esc(cal)}">Usuń z kalendarza</button></div>` : ''; };
  /* udostępnianie: na razie sam podgląd, więc adresu nie zapisujemy nigdzie */
  const LEVEL = [['busy','Tylko zajęte terminy','widać, kiedy masz coś w planach, bez nazw i miejsc'], ['full','Wszystkie szczegóły','nazwy, miejsca i notatki; przy wpisach „tylko ja” zostaje „Zajęte”']];
  BODY.share = () => { const c = cals().find(x => x.key===cal); return `${title(`Udostępnij: ${esc(c.name)}`)}<p class="mc-hint">To podgląd. Wpisy zapisują się tylko w tej przeglądarce i nikt inny ich jeszcze nie zobaczy.</p><form id="mcShare" novalidate>${field('shWho', 'Osoba z portalu albo adres e-mail', '', 'text', 'autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="120"')}<div id="shHint" aria-live="polite"></div><fieldset class="mc-set"><legend>Co zobaczy?</legend>${LEVEL.map(([v, l, d], i) => `<label class="mc-r" data-level="${v}"><input type="radio" name="shLevel" value="${v}"${i ? '' : ' checked'}><span><b>${l}</b><span>${d}</span></span></label>`).join('')}</fieldset><div class="mc-act"><button type="submit" class="aw-btn" id="shShow">Pokaż, jak to zobaczy</button></div></form><div id="shPrev" aria-live="polite"></div>`; };
  const shWho = () => dlg.querySelector('#shWho').value.trim(), person = q => PEOPLE().find(x => A.norm(x.name)===A.norm(q));
  function shHint(){ const q = A.norm(shWho()), L = q.length<2 || q.includes('@') || person(q) ? [] : PEOPLE().filter(x => q.split(/\s+/).every(w => A.norm(`${x.name} ${x.key}`).includes(w))).slice(0, 5); dlg.querySelector('#shHint').innerHTML = L.length ? `<div class="mc-as mc-sug">${L.map(x => `<button type="button" class="aw-chip" data-mc-who>${esc(x.name)}</button>`).join('')}</div>` : ''; dlg.querySelector('#shPrev').innerHTML = ''; }
  function shPreview(){
    const i = dlg.querySelector('#shWho'), q = shWho(), who = person(q), bad = !who && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q); dlg.querySelector('#shWho-err').textContent = bad ? 'Wpisz pełny adres e-mail albo wybierz osobę z portalu.' : ''; i.toggleAttribute('aria-invalid', bad); if(bad){ i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    const X = C.shared(cal, dlg.querySelector('[name="shLevel"]:checked').value), box = dlg.querySelector('#shPrev');
    box.innerHTML = `<h3>Tak zobaczy to ${esc(who ? who.name : q)}</h3>${X.length ? `<ul class="mc-prev">${X.slice(0, 20).map(x => `<li${x.busy ? ' class="is-busy"' : ''}><span>${esc(dayName(x.start))}${x.end!==x.start ? ` – ${esc(A.dateLong(x.end))}` : ''}${x.time ? `, ${esc(x.time)}${x.endTime ? '–'+esc(x.endTime) : ''}` : ''}</span><b>${esc(x.title)}</b>${x.place ? `<span>${esc(x.place)}</span>` : ''}${x.note ? `<span>${esc(x.note)}</span>` : ''}</li>`).join('')}</ul>${X.length>20 ? `<p class="mc-hint">I jeszcze ${X.length-20}.</p>` : ''}` : '<p class="mc-hint">W tym kalendarzu nie ma jeszcze terminów.</p>'}`;
  }
  const FOCUS = { share:'#shWho', cals:'#mcDlgT', cal:'#mcForm input', find:'#mcFind', day:'#mcDlgT', own:'#ownTitle', as:'#mcDlgT', where:'#mcDlgT' };
  const isOpen = () => dlg.classList.contains('is-open');
  function show(name, arg){ const old = document.getElementById('toast'); if(old) old.classList.remove('is-on'); open = name; cal = arg || ''; dlg.querySelector('#mcDlgBody').innerHTML = BODY[name](); if(isOpen()) setTimeout(() => dlg.querySelector(FOCUS[name]).focus(), 30); else { if(opt.onOpen) opt.onOpen(); A.openModal(dlg, { initialFocus:FOCUS[name] }); } }
  /* na telefonie po zapisie wracamy do listy kalendarzy, na komputerze lista stoi obok */
  const back = () => big.matches ? A.closeModal(dlg) : show('cals');

  /* ═════════ rysowanie ═════════ */
  const key = () => { const a = document.activeElement; return a && a.closest && (el.contains(a) || dlg.contains(a)) && a.dataset ? a.dataset.f || '' : ''; };
  const focus = k => { const x = k && [...(isOpen() ? dlg : el).querySelectorAll('[data-f]')].find(n => n.dataset.f===k); if(x && x!==document.activeElement) x.focus({ preventScroll:true }); return !!x; };
  /* po zmianie konta nic z poprzedniego nie może zostać na ekranie */
  function account(){ const k = C.account(); if(who && k!==who){ asking = last = cal = ''; lastI = -1; if(isOpen()) A.closeModal(dlg); dlg.querySelector('#mcDlgBody').innerHTML = ''; } who = k; }
  /* fokus po działaniu: ten sam przycisk, a gdy go już nie ma, następny wpis albo pierwszy przycisk widoku */
  const itemsOf = () => [...el.querySelectorAll('.mc-item')];
  function land(){ if(last && focus(last)) return; const L = itemsOf(), it = lastI>=0 ? L[Math.min(lastI, L.length-1)] : null, x = it && it.querySelector('a,button') || [...el.querySelectorAll('[data-f]')].find(n => n.offsetParent); if(x) x.focus({ preventScroll:true }); }
  function render(){
    if(!on || !W.AufgussAuth) return; const k = key(), had = el.contains(document.activeElement), L = cals(), guest = !W.AufgussAuth.isLoggedIn();
    let duty = ''; if(C.needsDuty()){ if(dutyBad) duty = '<p class="mc-note" role="status">Nie udało się wczytać dyżurów. <button type="button" class="aw-link" data-mc="duty">Spróbuj ponownie</button></p>'; else { duty = '<p class="mc-note" role="status">Wczytuję dyżury…</p>'; C.loadDuty().catch(() => { dutyBad = true; render(); }); } }
    const side = $('.mc-side'), bar = $('.mc-bar'); side.hidden = !big.matches; if(!quiet) side.innerHTML = big.matches ? calsHTML(L) : '';
    bar.innerHTML = `${big.matches ? '' : `<button type="button" class="aw-btn aw-btn--secondary" id="mcOpen" data-mc="cals" data-f="cals">Kalendarze (${L.length})</button>`}<div class="mc-views" role="group" aria-label="Widok kalendarza">${[['list','Lista'],['month','Miesiąc']].map(([v, n]) => `<button type="button" class="aw-chip" data-mc-view="${v}" data-f="v:${v}" aria-pressed="${S.view===v}">${n}</button>`).join('')}</div><button type="button" class="aw-btn mc-own" data-mc="own" data-f="own">Dodaj wpis</button>`;
    const left = C.guest.count(), moveIn = left ? `<p class="mc-note" role="status">Wpisy dodane w tej przeglądarce bez konta: ${left}. Przenieść je do Twojego kalendarza? <button type="button" class="aw-link" data-mc="take" data-f="take">Przenieś</button> <button type="button" class="aw-link" data-mc="skip" data-f="skip">Nie, zostaw</button></p>` : '';
    $('.mc-notes').innerHTML = moveIn + (guest ? '<p class="mc-note">Zaloguj się, żeby mieć własny kalendarz. Bez konta wpisy widzi każdy, kto korzysta z tej przeglądarki. <button type="button" class="aw-link" data-mc="login">Zaloguj się</button></p>' : '') + duty;
    $('.mc-body').innerHTML = S.view==='month' ? monthHTML(L) : listHTML(L);
    if(!quiet && isOpen() && /^(cals|day|where)$/.test(open)){ const h = BODY[open](); if(h) keep(dlg.querySelector('#mcDlgBody'), h); else A.closeModal(dlg); }
    if(!focus(k) && had && !isOpen()) land();
  }
  const state = () => { render(); if(opt.onState) opt.onState(); };
  const goMonth = n => { const d = new Date(Number(S.month.slice(0, 4)), Number(S.month.slice(5))-1+n, 15); S.month = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}`; state(); };

  function click(e){
    const t = e.target, fx = t.closest('[data-f]'); if(fx && el.contains(fx)) { last = fx.dataset.f; lastI = itemsOf().indexOf(fx.closest('.mc-item')); } const b = t.closest('[data-mc]'), f = t.closest('[data-fold]'), v = t.closest('[data-mc-view]'), d = t.closest('[data-day-open]'), ow = t.closest('[data-own]');
    if(f){ fold.flip(f.dataset.fold); return render(); } if(v){ S.view = v.dataset.mcView; return state(); } if(d) return show('day', d.dataset.dayOpen); if(ow) return show('own', ow.dataset.own);
    if(t.closest('#mcPrev')) return goMonth(-1); if(t.closest('#mcNext')) return goMonth(1);
    const w = t.closest('[data-mc-who]'); if(w){ const i = dlg.querySelector('#shWho'); i.value = w.textContent; shHint(); i.focus(); return; }
    if(!b) return; const a = b.dataset.mc;
    if(a==='cals' || a==='find') show(a); else if(a==='new-cal') show('cal'); else if(a==='cal') show('cal', b.dataset.key); else if(a==='share') show('share', cal);
    else if(a==='take' || a==='skip'){ const n = C.guest.count(), r = C.guest[a](); A.toast(!r.ok ? C.FULL : a==='take' ? `Przeniesione wpisy: ${n}.` : 'Wpisy zostają poza Twoim kontem.'); }
    else if(a==='own') show('own'); else if(a==='edit') show('where', b.dataset.id); else if(a==='ok'){ if(!C.confirmChange(b.dataset.id).ok) A.toast(C.FULL); }
    else if(a==='rm'){ if(C.remove(b.dataset.id).ok) A.toast('Usunięto z kalendarza.'); else A.toast(C.FULL); } else if(a==='own-rm'){ if(C.own.remove(cal).ok){ A.closeModal(dlg); A.toast('Usunięto wpis.'); } else A.toast(C.FULL); }
    else if(a==='more'){ const n = el.querySelectorAll('.mc-item').length; S.days += STEP; render(); const x = el.querySelectorAll('.mc-item')[n]; if(x) (x.querySelector('a,button')||b).focus({ preventScroll:true }); }
    else if(a==='login') W.AufgussAuth.openLogin('login'); else if(a==='duty'){ dutyBad = false; render(); }
    else if(a==='del-cal'){ const c = cals().find(x => x.key===cal); if(C.cal.remove(cal).ok){ back(); A.toast(`Usunięto kalendarz: ${c.name}.`); } else A.toast(C.FULL); }
    else if(a==='unfollow'){ const i = cal.indexOf(':'), g = cal.slice(0, i), k = cal.slice(i+1), c = cals().find(x => x.key===cal), r = W.AWFollow.saved.toggle(g==='trn' ? 'mst' : g, g==='obj' ? Number(k) : k); if(r.ok){ back(); A.toast(`Nie obserwujesz już: ${c.name}.`); } else A.toast(C.FULL); }
  }
  function change(e){
    if(e.target.name==='shLevel' && dlg.querySelector('#shPrev').innerHTML) return shPreview();
    const c = e.target.closest('.mc-cal input'); if(!c) return; const want = c.checked; quiet = true; const r = C.setOn(c.closest('[data-cal]').dataset.cal, want); quiet = false;
    if(!r.ok){ c.checked = !want; A.toast(C.FULL); }
  }
  function submit(e){
    e.preventDefault(); if(e.target.id==='mcOwn') return saveOwn(); if(e.target.id==='mcShare') return shPreview(); const n = dlg.querySelector('#mcName'), r = dlg.querySelector('[name="mcCol"]:checked'), color = r ? Number(r.value) : undefined, c = cal && cals().find(x => x.key===cal);
    const out = c && !c.custom ? C.setColor(cal, color) : C.cal.save({ key:cal || undefined, name:n.value, color });
    if(out.ok) return back(); if(!n || out.error===C.FULL || !out.error) return A.toast(C.FULL);
    dlg.querySelector('#mcName-err').textContent = out.error; n.setAttribute('aria-invalid', 'true'); n.focus();
  }

  function mount(node, o={}){
    el = node; opt = o; S.month = today().slice(0, 7);
    el.innerHTML = '<div class="mc"><aside class="mc-side" aria-label="Kalendarze"></aside><div class="mc-main"><div class="mc-bar"></div><div class="mc-notes"></div><div class="mc-body"></div></div></div>';
    dlg = document.createElement('div'); dlg.className = 'aw-modal-bg'; dlg.id = 'mcDlg'; dlg.innerHTML = `<div class="aw-modal mc-dlg" role="dialog" aria-modal="true" aria-labelledby="mcDlgT"><button type="button" class="aw-modal__close" data-close-modal>${A.ICON.close}<span>Zamknij</span></button><div id="mcDlgBody"></div></div>`; document.body.appendChild(dlg);
    [el, dlg].forEach(x => { x.addEventListener('click', click); x.addEventListener('change', change); }); dlg.addEventListener('submit', submit);
    dlg.addEventListener('input', e => { if(e.target.id==='mcFind') dlg.querySelector('#mcFound').innerHTML = foundHTML(e.target.value); if(e.target.id==='shWho') shHint(); });
    document.addEventListener('aufguss:session', account); ['aw:mycal','aw:saved','aufguss:session'].forEach(n => document.addEventListener(n, render)); document.addEventListener('DOMContentLoaded', render); big.addEventListener('change', () => { if(isOpen() && open==='cals') A.closeModal(dlg); render(); });
  }
  const V = W.AWMyCalView = {
    mount, render, addButton, mineHTML, keep, toggle, windows:[],
    enter(q){ on = true; if(q){ S.view = q.get('view')==='month' ? 'month' : 'list'; const m = q.get('month') || ''; if(/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) S.month = m; } render(); }, leave(){ on = false; },
    query:() => S.view==='month' ? { view:'month', month:S.month } : { view:'', month:'' },
    refocus(){ const a = document.activeElement; if(on && !isOpen() && (last || lastI>=0) && (!a || a===document.body || dlg.contains(a) || !a.offsetParent)) land(); },
  };
  Object.defineProperty(V, 'windows', { get:() => dlg ? [dlg] : [] });
})();
