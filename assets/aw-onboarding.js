/* AWOnboarding: pierwsza plansza po zalogowaniu „Kim jesteś w świecie saun?” i kroki, które z niej wynikają. Wygląd: aw.css i aw-person-claim.css (część „Pierwsza plansza”).

     AWOnboarding.ask()              pokazuje planszę nowemu kontu; woła ją aw.js, gdy baza mówi needed:true
     AWOnboarding.open({ edit })     to samo na życzenie, z zaznaczonymi wcześniejszymi odpowiedziami (konto)
     AWOnboarding.steps(stan, moje)  co zostało do zrobienia: [{ id, title, text, state:'todo'|'wait'|'done', href?, cta? }]; korzysta z tego też konto
     AWOnboarding.stepsHTML(kroki)   ta sama lista na stronie konta, formHTML(krok) sam formularz; obsługę podłącza AWOnboarding.bind(element, po zmianie)
     AWOnboarding.labels(odpowiedzi) odpowiedzi słowami

   Stan (baza, 0020): AW.mine.start = { needed, who, venue, venue_name, organizer, reviewer }.
   Zasady: nic nie jest zaznaczone za osobę i nic nie daje uprawnień. Zamknięcie bez odpowiedzi wraca po tygodniu (klucz aw-onboarding: konto i data).
   Wszystko, co przychodzi z konta, z pola albo z bazy, wypisujemy jako tekst (esc). */
(function(){
  'use strict';
  const W = window, D = document, SELF = new URL((D.currentScript||{}).src || 'assets/aw-onboarding.js', D.baseURI), KEY = 'aw-onboarding', WEEK = 7*864e5, PERSON = ['master', 'trainer', 'judge'];
  const A = () => W.AW, Mi = () => A().mine, Api = () => W.AWApi, esc = s => A().esc(s==null ? '' : s), now = () => (W.AufgussAuth && W.AufgussAuth.current()) || {};
  const WHO = [['venue', 'Prowadzę obiekt z saunami', 'Albo opiekuję się jego stroną i planem.'], ['master', 'Prowadzę ceremonie', 'Jako saunamistrz albo saunamistrzyni.'], ['trainer', 'Prowadzę szkolenia', ''], ['judge', 'Sędziuję zawody', ''],
    ['reviewer', 'Recenzuję sauny', 'Piszę bloga albo nagrywam filmy.'], ['organizer', 'Organizuję turnieje albo wydarzenia', ''], ['guest', 'Odwiedzam sauny jako gość', '']];
  let bg = null, box = null, S = null, view = null, back = null, asked = '', owner = '', domain = null;   // owner: konto, dla którego otwarto okno

  const mem = () => { try{ const v = JSON.parse(localStorage.getItem(KEY)||'{}'); return v && typeof v==='object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } };
  const rest = () => { const m = mem(); m[now().uid] = Date.now()+WEEK; try{ localStorage.setItem(KEY, JSON.stringify(m)); }catch(e){} };
  const css = () => new Promise(ok => { if([...D.querySelectorAll('link[rel="stylesheet"]')].some(l => /\/aw-person-claim\.css(\?|$)/.test(l.href))) return ok(); const l = Object.assign(D.createElement('link'), { rel:'stylesheet', href:new URL('aw-person-claim.css'+SELF.search, SELF).href }); l.onload = l.onerror = () => ok(); D.head.append(l); });
  const busyPage = () => !!D.querySelector('.aw-modal-bg.is-open, dialog[open], .auth-overlay.open') || [...D.querySelectorAll('.auth-modal')].some(x => x.offsetParent!==null);
  const quiet = () => /(^|\/)(claim|add-venue)(\.html)?$/.test(W.location.pathname);   // ktoś właśnie przejmuje albo dodaje obiekt

  /* ── obiekty portalu ── */
  const venues = () => (W.AUFGUSS_OBJECTS||[]).filter(o => o && o.id && o.name), hit = o => ({ id:o.id, name:o.name, city:o.city||'', flag:o.flag||'' });
  function search(q){ if(A().norm(q).replace(/ /g, '').length<2) return (domain||[]).map(v => hit({ id:Number(v.portal_id), name:v.name, city:v.city }));
    return A().findVenues(q).map(hit); }

  /* ── kroki ── */
  function steps(st, mine={}){
    const L = [], who = (st && st.who) || [], V = mine.venues||[], open = mine.open;
    if(who.includes('venue')){ const v = st.venue, has = v ? V.some(x => Number(x.portal_id)===Number(v.portal_id)) : V.length>0;
      L.push(has ? { id:'venue', state:'done', title:v ? v.name : 'Twój obiekt', text:'Masz dostęp do karty.' } : v ? { id:'venue', state:'todo', title:v.name, text:'Potwierdzisz, że to Twój obiekt, a potem od razu poprawisz kartę, zdjęcia i plan ceremonii.', href:`add-venue.html?claim=${encodeURIComponent(v.portal_id)}`, cta:'Przejmij kartę' }
        : { id:'venue', state:'todo', title:st.venue_name || 'Twój obiekt', text:'Nie ma go jeszcze na mapie. Dodasz go w kilku krokach, wystarczy jedna sauna.', href:'add-venue.html', cta:'Dodaj obiekt' }); }
    if(who.some(x => PERSON.includes(x))) L.push(mine.person ? { id:'profile', state:'done', title:'Twój profil', text:'Profil jest połączony z Twoim kontem.' } : open && open.status==='pending' ? { id:'profile', state:'wait', title:'Twój profil', text:'Czekamy na potwierdzenie, że to Ty.' }
      : { id:'profile', state:'todo', title:'Twój profil', text:'Mamy na portalu wiele osób, więc najpierw sprawdź, czy już tu jesteś. Jeśli nie, założysz nowy profil.', act:'profile', cta:open ? 'Dokończ zgłoszenie' : 'Sprawdź, czy już tu jesteś' });
    if(who.includes('reviewer') && st.reviewer!=='rejected' && st.reviewer!=='hidden') L.push(st.reviewer==='approved' ? { id:'reviews', state:'done', title:'Twoje recenzje', text:'Recenzje są połączone z Twoim kontem.' }
      : st.reviewer ? { id:'reviews', state:'wait', title:'Twoje recenzje', text:st.reviewer==='waiting' ? 'Ten blog jest już na portalu. Sprawdzimy, czy to Ty, i damy znać.' : 'Dziękujemy. Sprawdzimy adres i damy znać.' }
      : { id:'reviews', state:'todo', title:'Twoje recenzje', text:'Podaj adres, a sami odnajdziemy recenzje i podpowiemy, których obiektów dotyczą.', field:{ id:'wsUrl', label:'Adres bloga albo kanału na YouTubie', hint:'Na przykład twojblog.pl albo youtube.com/@twojkanal', mode:'url' }, act:'url', cta:'Dodaj' });
    if(who.includes('organizer')) L.push(['active', 'approved'].includes(st.organizer) ? { id:'organizer', state:'done', title:'Turnieje i wydarzenia', text:'Masz konto organizatora.' } : st.organizer && st.organizer!=='rejected' ? { id:'organizer', state:'wait', title:'Turnieje i wydarzenia', text:'Prośba wysłana. Odpowiemy na Twój e-mail.' }
      : { id:'organizer', state:'todo', title:'Turnieje i wydarzenia', text:st.organizer ? 'Nie udało nam się potwierdzić tego wydarzenia. Opisz je dokładniej, najlepiej z adresem strony, a sprawdzimy jeszcze raz.' : 'Napisz, co organizujesz, a włączymy Ci dodawanie turniejów.', field:{ id:'wsOrg', label:'Nazwa turnieju albo wydarzenia', hint:'', mode:'text' }, act:'org', cta:'Wyślij prośbę' });
    return L;
  }
  const LAB = { wait:'Czeka na nas', done:'Gotowe' };
  const stepHTML = s => `<li class="ws-step" data-step="${s.id}" data-state="${s.state}"><h3>${esc(s.title)}${LAB[s.state] ? ` <span class="ws-tag">${LAB[s.state]}</span>` : ''}</h3><p class="pc-note">${esc(s.text)}</p>${s.state!=='todo' ? '' : s.field ? formHTML(s)
    : s.href ? `<a class="aw-btn" href="${esc(s.href)}">${esc(s.cta)}<span class="aw-sr">: ${esc(s.title)}</span></a>` : `<button type="button" class="aw-btn aw-btn--secondary" data-ws="${s.act}">${esc(s.cta)}</button>`}</li>`;
  const formHTML = s => `<form novalidate data-ws="${s.act}"><div class="aw-field"><label for="${s.field.id}">${esc(s.field.label)}</label><input class="aw-input" id="${s.field.id}" maxlength="300" autocomplete="off"${s.field.mode==='url' ? ' inputmode="url" autocapitalize="none" spellcheck="false"' : ''} aria-describedby="${s.field.id}_h ${s.field.id}_e">${s.field.hint ? `<p class="pc-hint" id="${s.field.id}_h">${esc(s.field.hint)}</p>` : ''}<p class="pc-err" id="${s.field.id}_e" role="alert"></p></div><button type="submit" class="aw-btn aw-btn--secondary">${esc(s.cta)}</button></form>`;
  const stepsHTML = L => `<ul class="ws-steps">${L.map(stepHTML).join('')}</ul>`, mineNow = () => ({ person:Mi().person, open:Mi().open, venues:Mi().venues }), left = () => steps(Mi().start, mineNow());
  const why = r => (r && r.msg) || 'Nie udało się połączyć. Spróbuj jeszcze raz.';

  /* formularze i przyciski kroków działają tak samo w oknie i na koncie */
  function bind(el, changed){
    const lock = (f, on) => f.querySelectorAll('button').forEach(b => { on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); });
    el.addEventListener('input', e => { if(e.target.getAttribute('aria-invalid') && e.target.closest('[data-ws]')){ e.target.removeAttribute('aria-invalid'); const x = el.querySelector(`#${e.target.id}_e`); if(x) x.textContent = ''; } });
    el.addEventListener('submit', async e => {
      const f = e.target.closest('form[data-ws]'); if(!f) return; e.preventDefault(); if(f.dataset.busy) return; const i = f.querySelector('.aw-input'), v = i.value.trim(), url = f.dataset.ws==='url';
      const bad = m => { i.setAttribute('aria-invalid', 'true'); el.querySelector(`#${i.id}_e`).textContent = m; i.focus(); }; if(!v) return bad(url ? 'Wklej adres swojego bloga albo kanału.' : 'Wpisz nazwę turnieju albo wydarzenia.');
      f.dataset.busy = '1'; lock(f, true); const r = url ? await Api().reviews.add(v) : await Api().onboarding.organizer(v); delete f.dataset.busy; lock(f, false); if(!f.isConnected) return; if(!r.ok) return bad(why(r));
      Mi().setStart({ ...Mi().start, ...(url ? { reviewer:r.waiting ? 'waiting' : ['approved', 'hidden'].includes(Mi().start.reviewer) ? Mi().start.reviewer : 'pending' } : { organizer:'pending' }) }); changed(url ? 'reviews' : 'organizer');
    });
    el.addEventListener('click', e => { const b = e.target.closest('button[data-ws=profile]'); if(!b) return; const c = Mi().open; shut(); (async () => { if(!(c && c.key && await Mi().find({ key:c.key }))) await Mi().find({ auto:true }); })(); });
  }

  /* ── okno ── */
  function build(){
    bg = D.createElement('div'); bg.className = 'aw-modal-bg'; bg.id = 'wsDlg';
    bg.innerHTML = `<div class="aw-modal pc-dlg" role="dialog" aria-modal="true" aria-labelledby="wsT"><div class="pc-top"><button type="button" class="aw-modal__close" data-do="later">${A().ICON.close}<span>Zamknij</span></button></div><div id="wsBody"></div></div>`;
    D.body.append(bg); box = bg.querySelector('#wsBody'); const m = bg.firstElementChild; m.addEventListener('scroll', () => m.classList.toggle('is-down', m.scrollTop>4), { passive:true });
    bg.addEventListener('click', e => { if(e.target===bg){ e.stopPropagation(); return leave(); } const b = e.target.closest('[data-do]'); if(b && !S.busy) act(b.dataset.do, b); });
    box.addEventListener('change', e => { if(e.target.name==='ws') toggle(e.target); }); box.addEventListener('input', e => { if(e.target.id==='wsQ'){ S.q = e.target.value; results(); } else if(e.target.id==='wsName'){ S.name = e.target.value; fail(''); } });
    box.addEventListener('submit', e => { if(e.target.id!=='wsForm') return; e.preventDefault(); if(!S.busy) save(); });
    D.addEventListener('keydown', e => { if(e.key==='Escape' && view){ e.preventDefault(); e.stopImmediatePropagation(); if(!S.busy) leave(); } }, true);
    bind(box, id => { draw(); const x = box.querySelector(`[data-step="${id}"]`); if(x){ x.tabIndex = -1; x.focus({ preventScroll:true }); } });
  }
  const fail = m => { const e = box.querySelector('#wsErr'); if(e) e.textContent = m; };
  const VIEWS = {
    who:() => `<h2 id="wsT" tabindex="-1">Kim jesteś w świecie saun?</h2><p class="aw-modal__sub">Możesz zaznaczyć kilka odpowiedzi. Dzięki temu dostaniesz właściwe narzędzia.</p>
      <form id="wsForm" novalidate><fieldset class="pc-ways"><legend class="aw-sr">Twoje role</legend>${WHO.map(([id, t, d]) => `<label class="aw-check"><input type="checkbox" name="ws" value="${id}"${S.who.has(id) ? ' checked' : ''}><span><span class="t">${t}</span>${d ? `<span class="d">${d}</span>` : ''}</span></label>${id==='venue' ? '<div id="wsV"></div>' : ''}`).join('')}</fieldset>
      <p class="pc-err" id="wsErr" role="alert"></p><div class="pc-foot"><button type="button" class="pc-text" data-do="later">${S.edit ? 'Anuluj' : 'Później'}</button><button type="submit" class="aw-btn">${S.edit ? 'Zapisz' : 'Dalej'}</button></div></form>`,
    steps(){ const L = left(), todo = L.some(s => s.state==='todo'); return `<h2 id="wsT" tabindex="-1">Co dalej?</h2><p class="aw-modal__sub">${todo ? 'Możesz zrobić to teraz albo później. Kroki czekają na Twoim koncie.' : 'To wszystko z Twojej strony.'}</p>${stepsHTML(L)}<div class="pc-foot">${todo ? '<span></span><button type="button" class="aw-btn aw-btn--secondary" data-do="shut">Zrobię to później</button>' : '<span></span><button type="button" class="aw-btn" data-do="shut">Gotowe</button>'}</div>`; },
  };
  function draw(){ box.innerHTML = VIEWS[view](); if(view==='who') venue(); }
  function show(name){ if(!bg) build(); const was = view; view = name; draw(); bg.firstElementChild.scrollTop = 0; if(was===null){ back = D.activeElement; A().openModal(bg, { initialFocus:'#wsT' }); } else box.querySelector('#wsT').focus({ preventScroll:true }); }
  function shut(){ if(!view) return; view = null; A().closeModal(bg); if(back && back.isConnected && back.focus) back.focus({ preventScroll:true }); }
  function leave(){ if(view==='who' && !S.edit) rest(); shut(); }

  /* pytanie o obiekt pod pierwszą odpowiedzią */
  const line = v => `<span><b>${esc(v.name)}</b>${v.city ? `<span class="pc-note">${v.flag ? A().flag(v.flag, '') : ''}${esc(v.city)}</span>` : ''}</span>`;
  function venue(focus){
    const v = box.querySelector('#wsV'); if(!S.who.has('venue')){ v.innerHTML = ''; return; }
    v.innerHTML = `<div class="pc-in ws-venue">${S.venue ? `<div class="ws-picked">${line(S.venue)}<button type="button" class="pc-text" data-do="change">Zmień</button></div>`
      : S.none ? `<div class="aw-field"><label for="wsName">Nazwa obiektu i miejscowość</label><input class="aw-input" id="wsName" maxlength="160" autocomplete="off" value="${esc(S.name)}"></div><button type="button" class="pc-text" data-do="change">Wróć do listy</button>`
      : `<div class="aw-field"><label for="wsQ">Który obiekt?</label><input class="aw-input" id="wsQ" type="search" maxlength="80" autocomplete="off" placeholder="Nazwa albo miejscowość" value="${esc(S.q)}"></div><p class="aw-sr" id="wsN" role="status"></p><div id="wsR"></div><button type="button" class="pc-text" data-do="none">Nie ma go na liście</button>`}</div>`;
    results(); if(focus){ const f = v.querySelector(focus); if(f) f.focus({ preventScroll:true }); }
  }
  function results(){ const r = box.querySelector('#wsR'); if(!r) return; const long = A().norm(S.q).replace(/ /g, '').length>=2; S.res = search(S.q); fail('');
    r.innerHTML = S.res.length ? `<ul class="ws-res">${S.res.map((v, i) => `<li><button type="button" data-do="pick" data-i="${i}">${line(v)}</button></li>`).join('')}</ul>` : long ? '<p class="pc-note">Nie mamy takiego obiektu. Sprawdź pisownię albo wybierz „Nie ma go na liście”.</p>' : '';
    box.querySelector('#wsN').textContent = long ? (S.res.length ? `Znalezione: ${S.res.length}` : 'Nic nie znaleźliśmy') : ''; }
  function toggle(el){ el.checked ? S.who.add(el.value) : S.who.delete(el.value); fail(''); if(el.value!=='venue') return; venue(); if(el.checked && domain===null) Api().person.domainVenues().then(r => { domain = (r.ok && r.rows) || []; if(view==='who' && !S.q) results(); }, () => {}); }

  async function save(){
    if(!S.who.size) return fail('Zaznacz co najmniej jedną odpowiedź.'); const has = S.who.has('venue'), name = S.name.trim();
    if(has && !S.venue && !S.none){ fail('Wybierz obiekt z listy albo zaznacz, że go tam nie ma.'); return box.querySelector('#wsQ').focus(); } if(has && S.none && name.length<2){ fail('Wpisz nazwę obiektu.'); return box.querySelector('#wsName').focus(); }
    const s = S, uid = owner; if(now().uid!==uid) return shut(); const b = box.querySelector('[type=submit]'); s.busy = true; b.setAttribute('aria-disabled', 'true'); const r = await Api().onboarding.save([...s.who], has && s.venue ? s.venue.id : null, has && s.none ? name : null); s.busy = false; b.removeAttribute('aria-disabled');
    if(S!==s || view!=='who' || now().uid!==uid) return; if(!r.ok) return fail(why(r)); Mi().setStart(r); if(s.edit || D.querySelector('[data-ws-here]')){ shut(); return A().toast('Zapisano odpowiedzi.'); }   // na koncie kroki stoją już na stronie
    const L = left().filter(x => x.state==='todo'); if(!L.length){ shut(); return A().toast('Gotowe. Zapisane obiekty i kalendarz znajdziesz na swoim koncie.', { label:'Moje konto', href:'account.html' }); }
    if(L.length===1 && L[0].id==='profile'){ shut(); if(await Mi().find({ auto:true })) return; S = s; } show('steps');
  }
  function act(name, el){ ({ later:leave, shut, pick(){ S.venue = S.res[el.dataset.i]; S.none = false; venue('[data-do=change]'); }, change(){ S.venue = null; S.none = false; venue('#wsQ'); }, none(){ S.none = true; S.name = S.name || S.q; venue('#wsName'); } }[name] || (() => {}))(); }

  /* ── wejścia ── */
  const fresh = (st, edit) => ({ who:new Set(edit ? st.who||[] : []), venue:edit && st.venue ? hit({ ...st.venue, id:Number(st.venue.portal_id), flag:(venues().find(o => o.id===Number(st.venue.portal_id))||{}).flag }) : null, none:!!(edit && !st.venue && st.venue_name), name:(edit && st.venue_name) || '', q:'', res:[], edit:!!edit, busy:false });
  async function ask(){
    const u = now(), st = Mi().start; if(!u.live || !st || !st.needed || quiet() || view || asked===u.uid || mem()[u.uid]>Date.now()) return false; asked = u.uid; await css();
    for(let i=0; busyPage() && i<600; i++) await new Promise(r => setTimeout(r, 300)); if(now().uid!==u.uid || !Mi().start || !Mi().start.needed || view || busyPage()) return false; S = fresh(st); owner = u.uid; show('who'); return true;
  }
  async function open({ edit }={}){ const st = Mi().start; if(!now().live || !st || view) return false; const u = now().uid; await css(); if(now().uid!==u) return false; S = fresh(st, edit); owner = u; show('who'); return true; }
  D.addEventListener('aufguss:session', e => { const u = e.detail; if(!u || !u.live || (asked && u.uid!==asked) || (view && u.uid!==owner)){ asked = ''; domain = null; shut(); } });
  W.AWOnboarding = { ask, open, steps, stepsHTML, formHTML, bind, labels:who => WHO.filter(x => (who||[]).includes(x[0])).map(x => x[1]), close:shut };
})();
