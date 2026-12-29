/* aufguss.world: strony właściciela na prawdziwym koncie (window.AWOwner). Używają go venue-panel.html, manage-plan.html i add-venue.html.
   Wymaga: auth.js, aw-api.js (AWApi), aw-live.js (AWLive), aw-submissions.js (nazwy i opisy pól). Style: aw-owner.css.

     AWOwner.start({ page:'venue-panel.html', after:'.vp-head', demo(){ … }, live(L){ … } })
   Gość i konto pokazowe: demo() rusza od razu i nic się dla nich nie zmienia. Prawdziwe konto: najpierw czytamy z bazy jego obiekty i kartę, potem live(L).
   Obiektu, którego konto nie prowadzi, strona nie otworzy: zamiast panelu pokazuje własne obiekty albo drogę do ich dodania.
   Kreator dokłada: key:'edit' (nazwa numeru w adresie zamiast id) · wait:'tekst przy wczytywaniu' · draft(x) zamiast live(L), gdy w adresie nie ma numeru:
     x = { me, rows, dirty(fn), trouble(odpowiedź), open() }: konto, jego obiekty, pytanie o niezapisane zmiany, ekran błędu i odsłonięcie strony

   L: venueId (numer w bazie) · portalId (numer w adresie) · name · role · lead (może zapraszać) · rows (wszystkie obiekty konta) · card · version
     save({ card, keys, clear, box, again, drop, own })      zapis pól karty; own: cudza zmiana innego pola dołącza się sama, bez pytania
     savePlan({ change, mine, box, again, drop })       zapis planu: change(ustawienia) zwraca całe nowe ustawienia (z base tylko wtedy, gdy zmienia się plan tygodnia),
        mine: które części zmieniam (base · day:RRRR-MM-DD · duty · who · assign …), lista albo funkcja. Cudze zmiany w innych częściach dołączają się same.
        Zwraca odpowiedź AWApi. Przy code:'conflict' w elemencie box stoi już pytanie, co zrobić: again() zapisuje jeszcze raz to, co jest na ekranie,
        drop() ma wczytać do formularza L.card. Nic nie zostaje nadpisane bez tej decyzji.
     note(element, tekst, odpowiedź)      „Zapisano.” i kiedy zmiana będzie na portalu; wolno wołać tylko po ok:true
     onCard(fn(force))      karta na stronie zmieniła się nie przez ten formularz; force = porzuć też niezapisane zmiany
     dirty(fn)              fn() mówi, czy formularz ma niezapisane zmiany
     history(element) · team(element)      sekcje „Historia zmian” i „Zespół”; zwracają { load } */
(function(){
  'use strict';
  const W = window, D = document, $ = (s, r=D) => r.querySelector(s), esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x), copy = v => (v===undefined ? undefined : JSON.parse(JSON.stringify(v))), LIVE = 'aw-owner-live';
  const cur = () => (W.AufgussAuth && W.AufgussAuth.current()) || {}, asked = W.location.search, leave = url => { state.leaving = true; W.location.assign(url); }, state = { leaving:false };
  const when = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.toLocaleDateString('pl-PL', { day:'numeric', month:'long', ...(d.getFullYear()===new Date().getFullYear() ? {} : { year:'numeric' }) })}, ${d.toLocaleTimeString('pl-PL', { hour:'2-digit', minute:'2-digit' })}`; };

  /* ── porównanie kart: te same pola, które zna baza (card_fields w 0007) ── */
  const FACTS = ['saunas', 'hours', 'price', 'age', 'extra'], PLAIN = ['name', 'geo', 'phone', 'email', 'website', 'fb', 'ig', 'lead', 'about', 'strengths', 'plan', 'plan_panel', 'photos', 'ceremonyInfo', 'operating', 'opening', 'pricelist'];
  /* puste wartości i kolejność kluczy nic nie znaczą */
  function canon(v){
    if(Array.isArray(v)) return v.length ? v.map(x => { const c = canon(x); return c===undefined ? null : c; }) : undefined; if(!isObj(v)) return v===null || v==='' ? undefined : typeof v==='string' ? v.trim() : v;
    const o = {}; Object.keys(v).sort().forEach(k => { const c = canon(v[k]); if(c!==undefined) o[k] = c; }); return Object.keys(o).length ? o : undefined;
  }
  function fields(card){
    const c = card || {}, a = c.address || {}, o = {}, put = (k, v) => { const x = canon(v); if(x!==undefined) o[k] = x; };
    PLAIN.forEach(k => put(k, c[k])); FACTS.forEach(k => put(k, (c.facts||{})[k])); put('address', { street:a.street, postal:a.postal }); put('city', a.city);
    Object.entries(c.f||{}).forEach(([k, v]) => { if(k!=='benefit_cards') put('f.'+k, v); }); const b = (c.f||{}).benefit_cards; if(Array.isArray(b)) o['f.benefit_cards'] = { on:b, cards:canon(Object.fromEntries(Object.entries(c.cards||{}).filter(([k]) => b.includes(k)))) };
    return o;
  }
  const changed = (a, b) => { const x = fields(a), y = fields(b); return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => JSON.stringify(x[k])!==JSON.stringify(y[k])); };
  const raw = (c, k) => (k.startsWith('f.') ? (c.f||{})[k.slice(2)] : FACTS.includes(k) ? (c.facts||{})[k] : k==='city' ? (c.address||{}).city : c[k]);
  const LABEL = { plan_panel:'Dyżury i zmiany na wybrane dni', ceremonyInfo:'Kiedy są ceremonie', operating:'Czy obiekt działa', opening:'Godziny otwarcia', pricelist:'Cennik', base:'Plan bazowy', duty:'Dyżury w tygodniu', dutyDefault:'Dyżury w tygodniu', who:'Grafik prowadzących', assign:'Przypisanie do seansów', holidaysOk:'Święta według zwykłego planu', note:'Uwaga do planu', status:'Status w portalu', source_locale:'Język opisu', google_place_id:'Miejsce w Mapach Google' };
  const label = k => LABEL[k] || (/^day:/.test(k) ? (W.AWDay ? W.AWDay.dayName(k.slice(4)) : k.slice(4)) : (W.AWSub && W.AWSub.fieldLabel(k)) || k);
  const names = keys => keys.map(label).join(', ');
  function value(c, k){
    if(/^day:/.test(k)){ const d = ((c.plan_panel||{}).days||{})[k.slice(4)]; return d ? String(d.label || '') : 'bez zmian na ten dzień'; } if(k in LABEL) return (k==='ceremonyInfo' && c.ceremonyInfo || {}).text || ''; let t = ''; try{ t = W.AWSub ? W.AWSub.formatField(k, raw(c, k)) : ''; }catch(e){} if(!(k in fields(c))) return 'usunięte'; t = String(t||'').replace(/\s+/g, ' ').trim(); return t.length>140 ? t.slice(0, 137).trimEnd()+'…' : t;
  }
  /* to samo, co zrobi baza: do sprawdzenia, czy mój zapis już tam jest */
  function mergeCard(card, job){
    const n = copy(card), P = job.card || {}, set = (k, v) => { if(k.startsWith('f.')){ n.f = n.f || {}; if(v===undefined) delete n.f[k.slice(2)]; else n.f[k.slice(2)] = v; } else if(FACTS.includes(k)) n.facts = { ...n.facts, [k]:v===undefined ? null : v }; else if(k==='city') n.address = { ...n.address, city:v }; else if(k==='address') n.address = { ...n.address, street:null, postal:null, ...(v ? { street:v.street, postal:v.postal } : {}) }; else n[k] = v===undefined ? null : v; };
    (job.keys||[]).forEach(k => set(k, k==='plan' ? { ...n.plan, ...copy(P.plan) } : copy(raw(P, k)))); (job.clear||[]).forEach(k => set(k, undefined)); if([...(job.keys||[]), ...(job.clear||[])].includes('f.benefit_cards') && P.cards) n.cards = copy(P.cards); return n;
  }
  const hours = b => isObj(b) && Object.values(b).some(d => Array.isArray(d) && d.length);
  function mergePlan(card, panel){
    const n = copy(card), { base, ...rest } = copy(panel) || {}; n.plan_panel = Object.keys(rest).length ? rest : null; if(!('base' in (panel||{}))) return n;
    const was = n.plan || {}, days = hours(base) ? base : {}; delete was.until; n.plan = hours(days) || (was.special||[]).length ? { ...was, days } : null; return n;
  }
  /* części planu, osobno każdy zmieniony dzień. Pusta lista to odpowiedź („w sobotę nic”), więc różni się od braku. */
  const exact = v => (Array.isArray(v) ? v.map(exact) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k]!=null).map(k => [k, exact(v[k])])) : v), key = v => JSON.stringify(exact(v));
  function parts(card){ const { days, ...P } = card.plan_panel || {}, B = card.plan || {}, o = {}; if(hours(B.days)) o.base = key([B.days, B.until]); Object.keys(P).forEach(k => { if(P[k]!=null) o[k] = key(P[k]); }); Object.keys(days||{}).forEach(d => { o['day:'+d] = key(days[d]); }); return o; }
  const planDiff = (a, b) => { const x = parts(a), y = parts(b); return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => x[k]!==y[k]); };

  /* ── zasłona: dopóki nie wiemy, co otworzyć, strona nie pokazuje przykładu ── */
  const main = () => $('#tresc');
  function gate(html, busy){
    const m = main(); let g = $('#owGate'); if(!g){ g = D.createElement('div'); g.id = 'owGate'; g.className = 'aw-wrap ow-gate'; m.prepend(g); } m.classList.add('is-gated'); if(busy) m.setAttribute('aria-busy', 'true'); else m.removeAttribute('aria-busy');
    g.innerHTML = html; const h = !busy && g.querySelector('h1'); if(h){ h.tabIndex = -1; h.focus({ preventScroll:true }); } return g;
  }
  function open(){ const m = main(), g = $('#owGate'); if(g) g.remove(); m.classList.remove('is-gated'); m.removeAttribute('aria-busy'); }
  const btn = (act, text, second) => `<button type="button" class="aw-btn${second ? ' aw-btn--secondary' : ''}" data-ow="${act}">${text}</button>`;
  D.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ow]'); if(!b) return; if(b.dataset.ow==='again'){ state.leaving = true; W.location.reload(); } if(b.dataset.ow==='login') W.AufgussAuth.openLogin('login'); });

  /* ── kto wchodzi ── */
  const mark = on => { try{ if(on) localStorage.setItem(LIVE, '1'); else localStorage.removeItem(LIVE); return true; }catch(e){ return false; } };
  /* ślad po prawdziwym koncie w tej przeglądarce; bez niego strona dla gościa rusza od razu */
  function hint(){
    if(cur().live || /[#&]access_token=/.test(W.location.hash)) return true;
    try{ if(localStorage.getItem(LIVE)) return true; for(let i = 0; i<localStorage.length; i++) if(/^sb-.+-auth-token$/.test(localStorage.key(i))) return true; }catch(e){} return false;
  }
  function start(o){
    const demo = () => { D.addEventListener('aufguss:session', () => { if(cur().live && !state.leaving && mark(true)){ state.leaving = true; setTimeout(() => W.location.replace(W.location.pathname+asked)); } }); o.demo(); };   // ktoś zalogował się na otwartej stronie
    if(!hint()) return demo();
    gate(`<p class="ow-wait" role="status">${esc(o.wait || 'Wczytujemy Twój obiekt…')}</p>`, true);
    W.AWApi.ready().then(who => { if(who==='live') return boot(o); if(who==='offline') return trouble({ code:'offline', msg:'Sprawdź internet i spróbuj jeszcze raz.' }); mark(false); open(); demo(); })
      .catch(e => { console.error(e); trouble({ code:'other', msg:'Coś poszło nie tak. Spróbuj jeszcze raz.' }); });
  }
  function trouble(r){
    const T = { offline:['Brak połączenia', r.msg.replace(/^Brak połączenia\.\s*/, '')], auth:['Zaloguj się ponownie', 'Sesja wygasła.'] }[r.code] || ['Nie udało się wczytać obiektu', r.msg];
    gate(`<h1 class="aw-display-l">${esc(T[0])}</h1><p class="ow-lead">${esc(T[1])}</p><div class="ow-acts">${r.code==='auth' ? btn('login', 'Zaloguj się') : btn('again', 'Spróbuj jeszcze raz')}</div>`);
  }
  const url = (o, id) => `${o.page}?${o.key || 'id'}=${encodeURIComponent(id)}`;
  async function boot(o){
    const [mine, me, inv] = await Promise.all([W.AWApi.myVenues(), W.AWApi.me(), W.AWApi.team.invitations()]); if(mine.code==='missing'){ open(); o.demo(); return; } if(!mine.ok) return trouble(mine); watch(me.uid);   // baza bez nowych funkcji (przed jej aktualizacją): przykład, tak jak dotąd
    const rows = mine.rows.filter(v => Number.isSafeInteger(v.portal_id) && v.portal_id>0), want = new URLSearchParams(asked).get(o.key || 'id'), hit = want ? rows.find(v => String(v.portal_id)===want) : rows[0], calls = inv.ok ? inv.rows : [];
    if(o.draft && !want) return o.draft({ me, rows, dirty:f => dirty.push(f), trouble, open });
    if(!hit){
      const g = gate(rows.length ? `<h1 class="aw-display-l">To konto nie prowadzi tego obiektu</h1><p class="ow-lead">${rows.length>1 ? 'Wybierz jeden ze swoich obiektów:' : 'Twój obiekt:'}</p><ul class="ow-list">${rows.map(v => `<li><a class="ow-text" href="${esc(url(o, v.portal_id))}">${esc(v.name)}</a></li>`).join('')}</ul>`
        : mine.rows.length ? '<h1 class="aw-display-l">Obiekt czeka na publikację</h1><p class="ow-lead">Karta nie jest jeszcze na portalu. Zajrzyj tu, gdy już ją zobaczysz na mapie.</p>'
        : '<h1 class="aw-display-l">To konto nie ma jeszcze obiektu</h1><p class="ow-lead">Dodaj swój obiekt albo przejmij kartę, która już jest w portalu.</p><div class="ow-acts"><a class="aw-btn" href="add-venue.html">Dodaj swój obiekt</a></div><p class="ow-note">Masz od nas wiadomość z linkiem? Kliknij go, a karta trafi na to konto.</p>'); invites(g, calls, o, true); return;
    }
    const st = await W.AWApi.editState(hit.venue_id); if(!st.ok) return trouble(st);
    const L = desk(o, hit, rows, me, st); L.put(); open(); main().classList.add('is-live'); o.live(L); const slot = D.createElement('div'); slot.id = 'owSlot'; $(o.after).after(slot);
    if(!me.confirmed) slot.insertAdjacentHTML('beforeend', '<p class="ow-bar" role="note">Potwierdź swój e-mail: kliknij link w wiadomości, którą wysłaliśmy przy zakładaniu konta. Do tego czasu nie da się zapisać zmian.</p>'); invites(slot, calls, o);
  }

  /* zmiana konta przy otwartym panelu. Niezapisanych zmian nie kasujemy: czekają, aż wróci to samo konto. */
  const dirty = []; const unsaved = () => dirty.some(f => f());
  function watch(uid){
    D.addEventListener('aufguss:session', () => {
      const u = cur(), now = u.live ? u.uid : '', bar = $('#owAway'); if(state.leaving) return; if(now===uid){ if(bar) bar.remove(); return; } if(!now) mark(false);
      if(now || !unsaved()){ state.leaving = true; W.location.reload(); return; } if(bar) return;
      const b = D.createElement('div'); b.id = 'owAway'; b.className = 'ow-bar ow-bar--act'; b.setAttribute('role', 'alert'); b.innerHTML = `<p>Sesja się skończyła. Zaloguj się ponownie na to samo konto, żeby zapisać zmiany z tej strony.</p>${btn('login', 'Zaloguj się')}`; ($('#owSlot') || main()).prepend(b);
    });
    W.addEventListener('beforeunload', e => { if(!state.leaving && unsaved()){ e.preventDefault(); e.returnValue = ''; } });
  }

  /* ── zaproszenia do zespołu ── */
  function invites(box, list, o, last){
    list.forEach(i => {
      const el = D.createElement('div'); el.className = 'ow-bar ow-bar--act ow-invite'; el.innerHTML = `<p><b>Zaproszenie do zespołu: ${esc(i.name || 'obiekt')}</b><span>${i.role==='admin' ? 'Możesz prowadzić ten obiekt i zapraszać innych.' : 'Możesz edytować kartę i plan tego obiektu.'}</span></p><div class="ow-bar__act"><button type="button" class="aw-btn" data-inv="yes">Przyjmij</button><button type="button" class="aw-btn aw-btn--secondary" data-inv="no">Odrzuć</button></div><p class="ow-err" role="alert"></p>`;
      el.addEventListener('click', async e => {
        const b = e.target.closest('[data-inv]'); if(!b) return; const on = b.dataset.inv==='yes', all = [...el.querySelectorAll('button')]; if(on && unsaved() && !W.confirm('Masz niezapisane zmiany. Otworzyć inny obiekt bez zapisywania?')) return; all.forEach(x => { x.disabled = true; }); const r = await W.AWApi.team.respond(i.id, on);
        if(!r.ok){ all.forEach(x => { x.disabled = false; }); $('.ow-err', el).textContent = r.msg; return; } if(on) return leave(i.portalId ? url(o, i.portalId) : o.page); el.remove();
      }); if(last) box.append(el); else box.prepend(el);
    });
  }

  /* ── otwarty obiekt ── */
  function desk(o, hit, rows, me, st){
    const Api = W.AWApi, subs = [], L = { venueId:hit.venue_id, portalId:hit.portal_id, name:(st.card||{}).name || hit.name, role:hit.role, lead:hit.role==='admin', rows, me, card:st.card || {}, version:st.version, page:o.page };
    L.put = () => { W.AWLive.venue(L.portalId, copy(L.card), copy(L.card.plan_panel) || null, { owned:true }); if(W.AWVenue) W.AWVenue.hold(L.portalId); if(W.AWDay) W.AWDay.hold(L.portalId, copy(L.card.plan_panel) || {}); };
    L.onCard = f => subs.push(f); L.dirty = f => dirty.push(f); L.unsaved = unsaved; L.leave = leave; L.url = id => url(o, id);
    L.adopt = (f, force) => { L.card = f.card; L.version = f.version; L.put(); subs.forEach(s => s(!!force)); };
    L.note = (el, text, r) => { const first = `${text} Na portalu pojawi się za chwilę.`; el.classList.remove('is-err'); el.textContent = first; Promise.resolve(r.published).then(ok => { if(el.textContent===first) el.textContent = text+(ok ? ' Zmiana jest już na portalu.' : ' Na portalu pojawi się w ciągu kilku minut.'); }); };

    async function send(job, round=0){
      if(job.box) job.box.innerHTML = ''; const r = await job.call(L.version), diff = job.diff || changed;
      if(r.ok){ L.version = r.version; L.card = job.merge(L.card); L.put(); Api.editState(L.venueId).then(f => { if(f.ok && f.version===L.version){ L.card = f.card; L.put(); } }); return r; }
      if(r.code==='auth') W.AufgussAuth.openLogin('login'); if(r.code!=='conflict') return r;
      const f = await Api.editState(L.venueId); if(!f.ok) return f; const left = diff(job.merge(f.card), f.card);
      if(!left.length){ L.card = f.card; L.version = f.version; L.put(); return { ok:true, version:f.version, published:Api.refresh().then(x => x.ok, () => false) }; }   // mój zapis już tam jest: poprzednim razem zginęła tylko odpowiedź
      const other = diff(L.card, f.card).filter(k => (job.mine(k) ? left.includes(k) : !job.diff && !job.own));
      if(!other.length){ if(round>1) return { ok:false, code:'other', msg:'Ktoś właśnie zmienia tę kartę. Spróbuj zapisać za chwilę.' }; L.adopt(f); return send(job, round+1); }
      await ask(job, f, other); return r;
    }
    async function ask(job, f, other){
      const h = await Api.history(L.venueId), x = h.ok && h.rows[0], both = other.filter(job.mine), who = !x ? 'Ktoś zmienił kartę' : x.me ? 'Ta karta zmieniła się w innym oknie na Twoim koncie' : x.source==='admin' ? 'Administrator portalu zmienił kartę' : 'Ktoś z zespołu zmienił kartę';
      job.box.innerHTML = `<div class="ow-clash" role="group" aria-labelledby="owClashH"><h3 id="owClashH" tabindex="-1">${who}, gdy ta strona była otwarta</h3>${x ? `<p class="ow-clash__at">${esc(when(x.at))}</p>` : ''}
        <ul>${other.map(k => { const v = value(f.card, k); return `<li><b>${esc(label(k))}</b>${v ? `<span>${esc(v)}</span>` : ''}${both.includes(k) ? '<em>Ty też to zmieniasz</em>' : ''}</li>`; }).join('')}</ul>
        <p>Twoje zmiany są nadal na ekranie. Nic nie zostało nadpisane.</p><div class="ow-acts">${btn('keep', both.length ? 'Zapisz moją wersję' : 'Zapisz też moje zmiany')}${btn('take', 'Porzuć moje zmiany', 1)}</div></div>`;
      $('#owClashH', job.box).focus();
      job.box.onclick = e => { const b = e.target.closest('[data-ow="keep"],[data-ow="take"]'); if(!b) return; const keep = b.dataset.ow==='keep'; job.box.innerHTML = ''; L.adopt(f); if(keep) job.again(); else job.drop(); };
    }
    let last = Promise.resolve(); const line = f => { const p = last.then(f); last = p.catch(() => {}); return p; };   // zapisy idą po kolei, żeby jeden nie był konfliktem dla drugiego
    L.save = j => { const M = [...(j.keys||[]), ...(j.clear||[])]; return line(() => send({ ...j, mine:k => M.includes(k), call:v => Api.saveCard(L.venueId, j.card, { keys:j.keys, clear:j.clear, version:v }), merge:c => mergeCard(c, j) })); };
    L.savePlan = j => {
      const panel = c => j.change(copy(c.plan_panel) || {}), mine = typeof j.mine==='function' ? j.mine : k => (j.mine||[]).includes(k);
      const call = v => { const p = panel(L.card), B = L.card.plan || {}; return 'base' in p && B.until && key(p.base)===key(B.days) ? Api.saveCard(L.venueId, { plan:{ days:p.base, until:null } }, { keys:['plan'], clear:[], version:v }) : Api.savePlan(L.venueId, p, v); };   // te same godziny: właściciel przedłuża plan po terminie, a save_venue_plan zdejmuje termin tylko przy zmianie
      return line(() => send({ ...j, mine, diff:planDiff, call, merge:c => mergePlan(c, panel(c)) }));
    };
    L.history = el => history(el, L); L.team = el => team(el, L, me); return L;
  }

  /* ── historia zmian ── */
  function history(el, L){
    let rows = [], version = '', turn = 0, busy = false; const WHO = x => (x.source==='claim' ? 'Przejęcie karty' : x.source==='restore' ? (x.me ? 'Przywrócenie, Ty' : 'Przywrócenie') : x.me ? 'Ty' : x.source==='admin' ? 'Administrator portalu' : 'Osoba z zespołu');
    el.innerHTML = '<h2 class="vp-h2">Historia zmian</h2><p class="vp-lead">Każdą zmianę możesz cofnąć. „Przywróć” wraca do karty sprzed tej zmiany.</p><p class="vp-msg" role="status" id="owHistMsg" tabindex="-1"></p><div id="owHistList"></div>';
    const list = $('#owHistList', el), msg = $('#owHistMsg', el), say = (t, bad) => { msg.classList.toggle('is-err', !!bad); msg.textContent = t; };
    const row = x => `<li data-rev="${esc(x.id)}"><div class="ow-row__t"><b>${esc(when(x.at))}</b><span>${esc(WHO(x))}</span><p>${esc(x.keys.length ? names(x.keys.slice(0, 6))+(x.keys.length>6 ? ` i jeszcze ${x.keys.length-6}` : '') : 'Bez zmian w treści')}</p></div><div class="ow-row__a"><button type="button" class="aw-btn aw-btn--secondary" data-hist="ask" aria-label="Przywróć kartę sprzed zmiany: ${esc(when(x.at))}">Przywróć</button></div></li>`;
    async function load(){
      const my = ++turn; if(!rows.length) list.innerHTML = '<p class="vp-help">Wczytujemy…</p>'; const [h, st] = await Promise.all([W.AWApi.history(L.venueId), W.AWApi.editState(L.venueId)]); if(my!==turn) return;
      if(!h.ok || !st.ok){ list.innerHTML = `<p class="ow-err">${esc((h.ok ? st : h).msg)}</p><div class="ow-acts"><button type="button" class="aw-btn aw-btn--secondary" data-hist="load">Spróbuj jeszcze raz</button></div>`; return; }
      rows = h.rows; version = st.version; list.innerHTML = rows.length ? `<ul class="ow-rows">${rows.map(row).join('')}</ul>` : '<p class="vp-help">Nie ma jeszcze żadnych zmian.</p>';
    }
    list.addEventListener('click', async e => {
      const b = e.target.closest('[data-hist]'); if(!b || busy) return; const act = b.dataset.hist; if(act==='load') return load(); const li = b.closest('[data-rev]'), x = rows.find(r => String(r.id)===li.dataset.rev), a = $('.ow-row__a', li);
      if(act==='ask'){ list.querySelectorAll('[data-hist="no"]').forEach(n => n.click()); say(''); a.innerHTML = `<p>Późniejsze zmiany też się cofną.${L.unsaved() ? ' Niezapisane zmiany z tej strony przepadną.' : ''} W każdej chwili możesz to odwrócić.</p><button type="button" class="aw-btn" data-hist="yes">Tak, przywróć</button><button type="button" class="aw-btn aw-btn--secondary" data-hist="no">Nie</button>`; $('[data-hist="yes"]', a).focus(); return; }
      if(act==='no'){ li.outerHTML = row(x); const n = list.querySelector(`[data-rev="${CSS.escape(String(x.id))}"] [data-hist="ask"]`); if(e.isTrusted && n) n.focus(); return; }
      busy = true; a.querySelectorAll('button').forEach(n => { n.disabled = true; }); say('Przywracamy…'); const r = await W.AWApi.restore(x.id, version); busy = false;
      if(r.ok){ const f = await W.AWApi.editState(L.venueId); if(f.ok) L.adopt(f, true); await load(); const skip = (r.skipped||[]).length ? ` Tego nie dało się przywrócić: ${names(r.skipped)}.` : ''; L.note(msg, `Przywrócono kartę sprzed zmiany: ${when(x.at)}.${skip}`, r); msg.focus(); return; }
      say(r.code==='conflict' ? 'Karta zmieniła się w międzyczasie, więc niczego nie przywracamy. Lista jest już aktualna: sprawdź ją i spróbuj jeszcze raz.' : r.msg, true); if(r.code==='conflict') await load(); else a.querySelectorAll('button').forEach(n => { n.disabled = false; }); msg.focus();
    });
    return { load };
  }

  /* ── zespół ──
     Kto prowadzi obiekt, zaprasza, usuwa i przekazuje prowadzenie. Ostatnia osoba prowadząca zostaje, dopóki nie przekaże go komuś innemu (pilnuje tego baza). */
  function team(el, L, me){
    let T = { rows:[], invited:[] }, turn = 0, busy = false, asked = null, list, msg; const ROLE = r => (r==='admin' ? 'Prowadzi obiekt i zaprasza innych' : 'Edytuje kartę i plan'), say = (t, bad) => { msg.classList.toggle('is-err', !!bad); msg.textContent = t; };
    /* przycisk, pytanie, zgoda */
    const ACT = {
      out:['Opuść zespół', 'Stracisz dostęp do tego obiektu. Wrócisz tylko przez nowe zaproszenie.', 'Tak, opuść'], ask:['Usuń', 'Ta osoba straci dostęp do obiektu.', 'Tak, usuń'],
      give:['Przekaż prowadzenie', 'Ta osoba poprowadzi obiekt razem z Tobą: będzie też zapraszać i usuwać osoby z zespołu.', 'Tak, przekaż'], take:['Odbierz prowadzenie', 'Ta osoba będzie dalej edytować kartę i plan, ale nie zaprosi ani nie usunie nikogo z zespołu.', 'Tak, odbierz'],
      drop:['Zrezygnuj z prowadzenia', 'Będziesz dalej edytować kartę i plan, ale nie zaprosisz ani nie usuniesz nikogo z zespołu. Prowadzenie odda Ci tylko osoba, która prowadzi obiekt.', 'Tak, rezygnuję'] };
    const leads = () => T.rows.filter(m => m.role==='admin').length, name = m => m.name || 'osoba bez nazwy', does = m => (!m.me ? (L.lead ? [m.role==='admin' ? 'take' : 'give', 'ask'] : []) : m.role!=='admin' ? ['ask'] : leads()>1 ? ['drop', 'ask'] : []), says = (m, what) => ACT[m.me && what==='ask' ? 'out' : what];
    const button = (m, what) => `<button type="button" class="aw-btn aw-btn--secondary" data-team="${what}"${m.me ? '' : ` aria-label="${what==='ask' ? 'Usuń z zespołu' : says(m, what)[0]}: ${esc(name(m))}"`}>${says(m, what)[0]}</button>`;
    const act = m => does(m).map(x => button(m, x)).join('') || (m.me && L.lead ? `<p>${T.rows.length>1 ? 'Żeby opuścić zespół, najpierw przekaż prowadzenie komuś z listy.' : 'Żeby opuścić zespół, zaproś najpierw drugą osobę i przekaż jej prowadzenie.'}</p>` : '');
    const rowOf = m => [...list.querySelectorAll('[data-member]')].find(x => x.dataset.member===m.profileId);
    const draw = () => { asked = null; list.innerHTML = `<ul class="ow-rows">${T.rows.map(m => `<li data-member="${esc(m.profileId)}"><div class="ow-row__t"><b>${esc(m.name || 'Osoba bez nazwy')}${m.me ? ' (Ty)' : ''}</b><span>${ROLE(m.role)}</span></div><div class="ow-row__a">${act(m)}</div></li>`).join('')}${T.invited.map(i => `<li data-inv-id="${esc(i.id)}"><div class="ow-row__t"><b>${esc(i.email)}</b><span>Zaproszenie czeka do ${esc(when(i.until).split(',')[0])}. ${ROLE(i.role)}.</span></div><div class="ow-row__a">${L.lead ? `<button type="button" class="aw-btn aw-btn--secondary" data-team="cancel" aria-label="Wycofaj zaproszenie: ${esc(i.email)}">Wycofaj</button>` : ''}</div></li>`).join('')}</ul>`; };
    async function load(){
      const my = ++turn; if(!T.rows.length) list.innerHTML = '<p class="vp-help">Wczytujemy…</p>'; const r = await W.AWApi.team.list(L.venueId); if(my!==turn) return;
      if(!r.ok){ list.innerHTML = `<p class="ow-err">${esc(r.msg)}</p><div class="ow-acts"><button type="button" class="aw-btn aw-btn--secondary" data-team="load">Spróbuj jeszcze raz</button></div>`; return; }
      T = r; const mine = r.rows.find(m => m.me); if(mine && (mine.role==='admin')!==L.lead){ L.role = mine.role; L.lead = mine.role==='admin'; frame(); } draw();   // rola mogła się zmienić od wczytania strony
    }
    async function click(e){
      const b = e.target.closest('[data-team]'); if(!b || busy) return; const what = b.dataset.team; if(what==='load') return load(); const li = b.closest('li'), m = T.rows.find(x => x.profileId===li.dataset.member);
      if(ACT[what]){ draw(); asked = what; const box = $('.ow-row__a', rowOf(m)), x = says(m, what); box.innerHTML = `<p>${x[1]}</p><button type="button" class="aw-btn" data-team="yes">${x[2]}</button><button type="button" class="aw-btn aw-btn--secondary" data-team="no">Nie</button>`; $('[data-team="yes"]', box).focus(); return; }
      if(what==='no'){ const was = asked; draw(); const k = $(`[data-team="${was}"]`, rowOf(m)); if(k) k.focus(); return; }
      const job = what==='cancel' ? 'cancel' : asked; busy = true; li.querySelectorAll('button').forEach(n => { n.disabled = true; });
      const r = await (job==='cancel' ? W.AWApi.team.remove(L.venueId, { invitationId:li.dataset.invId }) : job==='ask' ? W.AWApi.team.remove(L.venueId, { profileId:m.profileId }) : W.AWApi.team.setRole(L.venueId, m.profileId, job==='give' ? 'admin' : 'editor')); busy = false;
      if(!r.ok){ if(/^(last_admin|gone|denied)$/.test(r.code)) await load(); else draw(); say(r.msg, true); msg.focus(); return; }   // ktoś był szybszy: od razu aktualna lista
      if(job==='ask' && m.me) return leave(L.page); await load();
      say(job==='cancel' ? 'Zaproszenie wycofane.' : job==='ask' ? 'Ta osoba nie jest już w zespole.' : job==='give' ? `${m.name || 'Ta osoba'} prowadzi teraz obiekt razem z Tobą.` : job==='take' ? `${m.name || 'Ta osoba'} nie prowadzi już obiektu, dalej edytuje kartę i plan.` : 'Nie prowadzisz już tego obiektu. Dalej edytujesz kartę i plan.'); msg.focus();
    }
    async function invite(e){
      e.preventDefault(); if(busy) return; const form = e.currentTarget, mail = $('#owInvMail', el), err = $('#owInvErr', el), v = mail.value.trim(), bad = t => { err.textContent = t; mail.setAttribute('aria-invalid', 'true'); mail.focus(); }; err.textContent = ''; mail.removeAttribute('aria-invalid'); say('');
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) return bad('Wpisz pełny adres e-mail, np. imie@poczta.pl.'); if(v.toLowerCase()===String(me.email||'').toLowerCase()) return bad('To adres Twojego konta. Wpisz adres drugiej osoby.');
      busy = true; const b = $('[type=submit]', form); b.disabled = true; const r = await W.AWApi.team.invite(L.venueId, v, $('#owInvRole', el).value); busy = false; b.disabled = false; if(!r.ok) return r.hint==='bad_email' ? bad(r.msg) : say(r.msg, true); mail.value = ''; say(`Zaproszenie dla ${v.toLowerCase()} czeka 14 dni.`); await load();
    }
    function frame(){
      el.innerHTML = `<h2 class="vp-h2">Zespół</h2><p class="vp-lead">Osoby, które mogą zmieniać kartę i plan obiektu.</p><p class="vp-msg" role="status" id="owTeamMsg" tabindex="-1"></p><div id="owTeamList"></div>${L.lead ? `<form class="ow-form" id="owInvite" novalidate><h3 class="vp-h3">Zaproś do zespołu</h3>
      <div class="ow-form__r"><div class="aw-field"><label for="owInvMail">Adres e-mail</label><input class="aw-input" type="email" id="owInvMail" autocomplete="off" inputmode="email" aria-describedby="owInvErr"><p class="ow-err" id="owInvErr"></p></div><div class="aw-field"><label for="owInvRole">Co może robić</label><select class="aw-input" id="owInvRole"><option value="editor">${ROLE('editor')}</option><option value="admin">${ROLE('admin')}</option></select></div><button type="submit" class="aw-btn">Zaproś</button></div>
      <p class="vp-help">Ta osoba przyjmie zaproszenie po zalogowaniu się kontem z tym adresem.</p></form>` : '<p class="vp-help">Nowe osoby zaprasza ktoś, kto prowadzi obiekt.</p>'}`;
      list = $('#owTeamList', el); msg = $('#owTeamMsg', el); list.addEventListener('click', click); const form = $('#owInvite', el); if(form) form.addEventListener('submit', invite);
    }
    frame(); return { load };
  }

  W.AWOwner = { start, _:{ fields, changed, canon, mergeCard, mergePlan, planDiff, unsaved } };
})();
