/* AWPersonClaim: okno „Czy to Ty?” po zalogowaniu. Osobę rozpoznaje assets/aw-person-match.js, wygląd: aw.css i aw-person-claim.css.

     AWPersonClaim.use(api)       podłącza zapis; bez niego okno się nie pojawia. Gdy jest window.AWApi.person, bierze je samo.
     AWPersonClaim.open({ find:true })                 „Znajdź siebie” (konto)
     AWPersonClaim.open({ auto:true })                 po planszy „Kim jesteś”: pasujące osoby, a gdy ich nie ma, szukanie z nazwą konta
     AWPersonClaim.open({ key:'arek-dan' })            „To Ty?” (publiczny profil)
     AWPersonClaim.open({ candidates:['…', '…'] })     wskazane osoby
     Wystarczy dołączyć ten jeden skrypt: ../assets/aw-person-claim.css i ../assets/aw-person-match.js dociąga sam, gdy strona ich nie ma. Wymaga aw.js.
     AWPersonClaim.reset()                             zapomina, że na tej stronie już pytaliśmy (testy)

   api: funkcje zwracają Promise. Kształt jak w bazie (0017): { ok:true, … } albo { ok:false, msg, code?, errors?:[{ field, msg }] }.
     state(keys)                                → [{ key, taken, mine, dismissed }]
     start(kind, key, message)                  → { ok, id, code, draft?, items?, status? }     kind: link | new | remove. Otwarte zgłoszenie do tej samej osoby
                                                  baza oddaje zamiast zakładać nowe; code w odmowie: 'taken', 'email'
     saveDraft(id, draft, items, evidence)      draft { name, bio, social:{ fb, ig, www }, photo }, items { mine:[id], notMine:[id] }, evidence { link, code, known }
     submit(id), cancel(id), dismiss(key, on)
     requestLink(id)                            odpowiedź zawsze ta sama; wołane dopiero przy wysyłce
     nieobowiązkowe: mine() → otwarte zgłoszenie tego konta { status, … } albo null (póki czeka, o nic nie pytamy); domainVenues() → [{ portal_id, name, city }]; uploadPhoto(plik, { claimId }) → { ok, path } (bez niej nie ma pola na zdjęcie)

   Zasady: tylko prawdziwe konto, nigdy na claim.html. Zgodna nazwa niczego nie daje. Do potwierdzenia zapisujemy wyłącznie szkic zgłoszenia.
   Nic nie jest zaznaczone za osobę. Wszystko, co przychodzi z konta, z pola albo z bazy, wypisujemy jako tekst (esc).
   W przeglądarce zostaje tylko: do kiedy nie pytać to konto i o które obiekty już nie pytać (klucz aw-person-claim, bez nazwisk). */
(function(){
  'use strict';
  const W = window, D = document, SELF = new URL((D.currentScript||{}).src || 'assets/aw-person-claim.js', D.baseURI), KEY = 'aw-person-claim', DAY = 864e5, WEEK = 7*DAY, LOOK = 30*60e3;   // po „Zobacz profil” dajemy pół godziny spokoju
  const M = () => W.AWPersonMatch, A = () => W.AW, esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const CALM = 'Do potwierdzenia na portalu nic się jeszcze nie zmieni.', HELP = 'about.html#kontakt', ACCOUNT = 'account.html';
  let api = null, user = null, asked = '', bg = null, box = null, S = null, view = null, back = null, turn = 0;

  /* ── pamięć przeglądarki ── */
  const mem = () => { try{ const v = JSON.parse(localStorage.getItem(KEY)||'{}'); return v && typeof v==='object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } };
  const note = x => { if(!user) return; const m = mem(); m[user.uid] = { ...(m[user.uid]||{}), ...x }; try{ localStorage.setItem(KEY, JSON.stringify(m)); }catch(e){} };
  const mark = s => { let h = 5381; for(const c of String(s||'')) h = (h*33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };   // żeby po zmianie nazwy konta sprawdzić od nowa
  const rest = ms => note({ next:Date.now()+ms, h:mark(user && user.name) });
  const service = () => api || (W.AWApi && W.AWApi.person ? { ...W.AWApi.person, uploadPhoto:W.AWApi.uploadPhoto } : null);
  const ask = async (fn, ...a) => { const f = (service()||{})[fn]; if(typeof f!=='function') return null; try{ return await f(...a); }catch(e){ return { ok:false }; } };
  const rows = r => (Array.isArray(r) ? r : r && Array.isArray(r.rows) ? r.rows : null);
  const why = r => (r && r.msg) || 'Nie udało się połączyć. Spróbuj jeszcze raz.';

  /* ── własne style i dopasowanie, gdy strona ich nie ma ── */
  const get = (tag, attr, file, more={}) => new Promise((ok, no) => { const e = Object.assign(D.createElement(tag), more); e.onload = ok; e.onerror = () => { e.remove(); no(new Error(file)); }; e[attr] = new URL(file+SELF.search, SELF).href; D.head.append(e); });
  let kit = null; const need = () => kit || (kit = Promise.all([[...D.querySelectorAll('link[rel="stylesheet"]')].some(l => /\/aw-person-claim\.css(\?|$)/.test(l.href)) || get('link', 'href', 'aw-person-claim.css', { rel:'stylesheet' }), M() || get('script', 'src', 'aw-person-match.js')]).then(() => M().ready()).catch(e => { kit = null; throw e; }));

  /* ── kiedy pytać ── */
  const real = u => !!(u && u.live===true && u.uid && u.loggedIn!==false);
  const claiming = () => /(^|\/)claim(\.html)?$/.test(W.location.pathname) || /[#&]t=/.test(W.location.hash);
  const taken = () => !!D.querySelector('.aw-modal-bg.is-open, dialog[open], .auth-overlay.open') || [...D.querySelectorAll('.auth-modal')].some(x => x.offsetParent!==null);
  async function onSession(u){
    if(!real(u)){ user = null; asked = ''; turn++; if(view) shut(); return; }
    if(user && user.uid!==u.uid){ turn++; if(view) shut(); } user = u;
    if(asked===u.uid || claiming() || !service()) return; asked = u.uid;
    const m = mem()[u.uid] || {}; if(m.next>Date.now() && m.h===mark(u.name)) return;
    const my = ++turn; let got; try{ got = await look(u, m); }catch(e){ return; }
    if(my!==turn || !got) return; if(!got.people.length && !got.venues.length){ if(got.sure) rest(WEEK); return; }
    /* nie wchodzimy na inne otwarte okno, np. logowania */
    for(let i=0; taken() && i<600; i++) await new Promise(r => setTimeout(r, 300)); if(my!==turn || view || taken()) return;
    S = fresh(); S.venues = got.venues; got.people.length ? offer(got.people) : show('venue');
  }
  async function look(u, m){
    await need(); const open = await ask('mine'); if(open && open.status==='pending') return { people:[], venues:[], sure:true }; let L = M().find(u.name||''); const strong = L.some(x => x.score>=80); if(strong) L = L.filter(x => x.score>=80);
    let sure = !M().missing.length; if(L.length){ const st = rows(await ask('state', L.map(x => x.key))); if(!st) return null; if(st.some(x => x.mine)) return { people:[], venues:[], sure:true };
      const off = new Set(st.filter(x => x.dismissed).map(x => x.key)); L = L.filter(x => !off.has(x.key)); }
    const v = rows(await ask('domainVenues')) || []; return { people:L, venues:v.filter(x => x && x.portal_id && !(m.off||[]).includes(x.portal_id)).slice(0, 3), sure };
  }

  /* ── okno ── */
  const fresh = () => ({ kind:'', p:null, list:[], venues:[], extra:[], ans:new Map(), draft:{ name:'', bio:'', social:{}, photo:'' }, ev:{}, known:'', claim:null, busy:false, sent:false, adding:false, seen:'' });
  function build(){
    bg = D.createElement('div'); bg.className = 'aw-modal-bg'; bg.id = 'pcDlg';
    bg.innerHTML = `<div class="aw-modal pc-dlg" role="dialog" aria-modal="true" aria-labelledby="pcT"><div class="pc-top"><button type="button" class="aw-modal__close" data-pc="later">${A().ICON.close}<span>Zamknij</span></button></div><div id="pcBody"></div></div>`;
    D.body.append(bg); box = bg.querySelector('#pcBody');
    bg.addEventListener('click', e => { if(e.target===bg){ e.stopPropagation(); if(!S.claim) leave(); return; } const b = e.target.closest('[data-pc]'); if(b && !S.busy) act(b.dataset.pc, b); });   // w połowie zgłoszenia klik obok niczego nie zamyka
    const m = bg.firstElementChild; m.addEventListener('scroll', () => m.classList.toggle('is-down', m.scrollTop>4), { passive:true });
    bg.addEventListener('input', e => typed(e.target)); bg.addEventListener('change', e => changed(e.target));
    bg.addEventListener('submit', e => { e.preventDefault(); const b = box.querySelector('[data-main]'); if(b && !S.busy) act(b.dataset.pc, b); });
    /* zamykanie z klawiatury bierzemy przed wspólnym kodem z aw.js, bo Escape znaczy tu „Później” */
    D.addEventListener('keydown', e => { if(e.key==='Escape' && view){ e.preventDefault(); e.stopImmediatePropagation(); if(!S.busy) leave(); } }, true);
  }
  function show(name, focus='#pcT'){
    if(!bg) build(); const was = view; view = name; const V = VIEWS[name](); box.innerHTML = V; bg.firstElementChild.classList.toggle('is-wide', name==='many' && S.list.length>1); bg.firstElementChild.scrollTop = 0;
    if(was===null){ back = D.activeElement; A().openModal(bg, { initialFocus:focus }); } else { const f = box.querySelector(focus); if(f) f.focus({ preventScroll:true }); }
  }
  function shut(){ view = null; if(bg && bg.classList.contains('is-open')){ A().closeModal(bg); if(back && back.isConnected && back.focus) back.focus({ preventScroll:true }); } }
  /* Escape, „Zamknij”, „Później” i klik obok: to nie odmowa, wrócimy za tydzień. Zaczęte zgłoszenie zapisujemy, żeby nic nie zginęło. */
  function leave(){ const s = S; keep(); rest(WEEK); if(s.claim && !s.sent && ['suggest', 'about', 'preview', 'proof'].includes(view)) ask('saveDraft', s.claim.id, draft(s), items(s), evidence(s)); shut(); }
  const fail = (msg, at='#pcErr') => { const e = box.querySelector(at); if(e) e.textContent = msg; };
  async function busy(fn){ if(S.busy) return; S.busy = true; const my = turn, b = [...box.querySelectorAll('button')]; b.forEach(x => { x.setAttribute('aria-disabled', 'true'); }); fail(''); try{ return await fn(() => my===turn && view); } finally { S.busy = false; b.forEach(x => x.removeAttribute('aria-disabled')); } }

  /* ── cegiełki ── */
  const I = k => A().ICON[k] || '', T = (t, name) => `<h2 id="pcT" tabindex="-1">${esc(t).replace('@', () => `<span class="pc-nb">${esc(name)}.</span>`)}</h2>`   /* nazwisko nie łamie się w środku, dopóki mieści się w wierszu */, ERR = '<p class="pc-err" id="pcErr" role="alert"></p>';
  const btn = (act, label, more='', cls='') => `<button type="button" class="aw-btn${cls}" data-pc="${act}"${more}>${esc(label)}</button>`, sec = (act, label, more='') => btn(act, label, more, ' aw-btn--secondary');
  const txt = (act, label, more='') => `<button type="button" class="pc-text" data-pc="${act}"${more}>${esc(label)}</button>`;
  const web = u => (/^https?:\/\//i.test(u||'') ? u : ''), many = (n, a, b, c) => `${n} ${n===1 ? a : n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14) ? b : c}`;
  const out = (href, label, more='') => `<a class="aw-link pc-out" href="${esc(href)}" target="_blank" rel="noopener"${more}>${esc(label)}${I('ext')}<span class="aw-sr"> (nowa karta)</span></a>`;
  const DOES = { saunamistrz:'prowadzi ceremonie', sedzia:'sędziuje zawody', szkoleniowiec:'szkoli' };
  const does = p => { const L = (p.kinds||[]).map(k => DOES[k]).filter(Boolean), t = L.length>1 ? L.slice(0, -1).join(', ')+' i '+L[L.length-1] : L[0]||''; return t && t[0].toUpperCase()+t.slice(1); };
  const venues = (p, n=3) => { const L = (p.venues||[]).map(v => (v.city && !M().norm(v.name).includes(M().norm(v.city)) ? `${v.name}, ${v.city}` : v.name)); return L.length ? L.slice(0, n).join('; ') + (L.length>n ? ` i ${L.length-n} więcej` : '') : ''; };
  const initials = n => String(n||'').replace(/[„”"][^„”"]*[„”"]/g, ' ').split(/[\s-]+/).filter(x => /^\p{L}/u.test(x)).map(x => x[0]).filter((x, i, l) => i===0 || i===l.length-1).join('').toUpperCase();
  const face = p => `<div class="pc-ph">${p.photo ? `<img src="${esc(M().url(p.photo))}" alt=""${/^[\d.%\s]+$/.test(p.focus||'') ? ` style="object-position:${p.focus}"` : ''}>` : `<span class="aw-person__ini" aria-hidden="true">${esc(initials(p.name))}</span>`}</div>`;
  const facts = p => { const F = M().facts(p.key), W3 = [[F.events, 'wydarzenie', 'wydarzenia', 'wydarzeń'], [F.results, 'wynik', 'wyniki', 'wyników'], [F.duties, 'obiekt w grafiku', 'obiekty w grafiku', 'obiektów w grafiku'], [F.trainings, 'szkolenie', 'szkolenia', 'szkoleń']]; return W3.filter(x => x[0].length).map(([l, ...w]) => many(l.length, ...w)).join(', '); };
  const about = p => [p.country || p.flag ? `<div class="pc-who__m">${p.flag ? A().flag(p.flag, '') : ''}<span>${esc(p.country)}</span></div>` : '', does(p) ? `<div class="pc-who__m">${esc(does(p))}</div>` : '', venues(p) ? `<div class="pc-who__m">${esc(venues(p))}</div>` : '', !p.hasProfile && facts(p) ? `<div class="pc-who__m">${esc(facts(p))}</div>` : ''].join('');
  const profile = p => (p.hasProfile ? out(A().masterHref(p.portalName), 'Zobacz profil', ` data-look aria-label="Zobacz profil: ${esc(p.name)} (nowa karta)"`) : '');
  const step = n => (S.kind==='new' ? `<p class="pc-step">Krok ${n} z 4</p>` : '');

  const GROUPS = [['events', 'Wydarzenia'], ['results', 'Wyniki zawodów'], ['duties', 'Dyżury z grafików'], ['venues', 'Obiekty'], ['trainings', 'Szkolenia']];
  const all = () => { const O = Object.fromEntries(GROUPS.map(([k]) => [k, []])), got = new Set(); [S.p && !S.p.hasProfile ? S.p.key : '', ...S.extra].filter(Boolean).forEach(k => { const F = M().facts(k), c = M().card(k); GROUPS.forEach(([g]) => F[g].forEach(x => { if(!got.has(x.id)){ got.add(x.id); O[g].push(c && c.partial ? { ...x, as:c.name } : x); } })); }); return O; };
  const day = x => (/^\d{4}-\d\d-\d\d$/.test(x.date||'') ? A().dateLong(x.date, x.end && x.end!==x.date ? x.end : x.date) : '');
  const meta = (g, x) => [g==='results' ? day(x) : g==='duties' ? `${many((x.days||[]).length, 'dzień', 'dni', 'dni')}: ${day(x)}` : day(x), g==='events' || g==='trainings' ? [x.place && x.place.name, x.place && x.place.city].filter(Boolean).join(', ') : '', x.role || '', x.as ? `zapis: ${x.as}` : ''].filter(Boolean).join('\u00a0· ');
  const row = (g, x) => `<li>${esc(x.text)}${meta(g, x) ? `<br><span class="pc-note">${esc(meta(g, x))}</span>` : ''}</li>`;
  const items = s => { const pick = v => [...s.ans].filter(x => x[1]===v).map(x => x[0]); return { mine:pick('y'), notMine:pick('n') }; };
  const draft = s => (s.kind==='new' ? { name:s.draft.name, bio:s.draft.bio, social:{ ...s.draft.social }, photo:s.draft.photo } : {});
  const evidence = s => ({ ...(s.ev.link ? { link:true } : {}), ...(s.ev.code ? { code:true } : {}), ...((s.ev.known || s.kind!=='link') && s.known.trim() ? { known:s.known.trim() } : s.ev.known ? { known:'' } : {}) });

  const SOC = { fb:['Facebook', /(^|\.)(facebook\.com|fb\.com)$/i, 'facebook.com/twoj.profil'], ig:['Instagram', /(^|\.)instagram\.com$/i, 'instagram.com/twoj.profil'], www:['Strona www', /\.[a-z]{2,}$/i, 'twojastrona.pl'] };
  function link(kind, value){   // te same zasady co socialUrl() w aw-profile.js, którego nie ma na każdej stronie
    let v = String(value||'').trim(), u; if(!v) return { url:'' }; if(kind==='ig' && /^@?[a-z0-9._]{2,30}$/i.test(v) && !/\.(com|pl)$/i.test(v)) v = 'instagram.com/'+v.replace('@', '');
    const bad = { msg:`Wpisz pełny adres swojej strony, np. ${SOC[kind][2]}.` }; try{ u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://'+v); }catch(e){ return bad; }
    if(!/^https?:$/.test(u.protocol) || u.username || !SOC[kind][1].test(u.hostname)) return bad; if(kind!=='www' && u.pathname.replace(/\//g, '').length<2 && !u.search) return { msg:`To strona główna serwisu. Wpisz adres swojego konta, np. ${SOC[kind][2]}.` };
    u.protocol = 'https:'; return { url:u.href };
  }

  /* ── ekrany ── */
  const later = () => txt('later', 'Później');
  const VIEWS = {
    one(){ const p = S.p, ok = p.hasProfile; return `${T(ok ? 'Mamy na portalu profil: @ Czy to Ty?' : 'Mamy na portalu wpisy o osobie: @ Czy to o Tobie?', p.name)}
      <p class="aw-modal__sub">${ok ? 'Jeśli tak, połączymy ten profil z Twoim kontem i będzie można go dalej edytować.' : 'Jeśli tak, przygotujemy z nich początek Twojego profilu. Ty decydujesz, co się w nim znajdzie.'}</p>
      <div class="pc-who">${face(p)}<div><div class="pc-who__nm">${esc(p.name)}</div>${about(p)}${profile(p)}</div></div>
      ${ERR}<div class="pc-acts">${btn('yes', ok ? 'To ja' : 'Tak, to o mnie')}${sec('no', ok ? 'To nie ja' : 'To nie o mnie')}</div>
      <div class="pc-more">${later()}${ok ? txt('remove', 'To ja, ale nie chcę być na portalu') : ''}</div>${user && user.name ? `<p class="pc-note">Twoje konto: ${esc(user.name)}</p>` : ''}`; },
    many(){ return `${T('Czy któraś z tych osób to Ty?')}<p class="aw-modal__sub">Znaleźliśmy na portalu podobne nazwiska.</p>
      <div class="pc-many">${S.list.map((p, i) => `<div class="pc-one">${face(p)}<div><div class="pc-who__nm">${esc(p.name)}</div>${about(p)}${profile(p)}</div><div class="pc-acts">${btn('pick', 'To ja', ` data-i="${i}" aria-label="To ja: ${esc(p.name)}"`)}</div></div>`).join('')}</div>
      ${ERR}<div class="pc-acts">${sec('none', 'Nikt z nich')}</div><div class="pc-more">${later()}${txt('find', 'Znajdź siebie')}</div>${user && user.name ? `<p class="pc-note">Twoje konto: ${esc(user.name)}</p>` : ''}`; },
    find(){ return `${T(S.adding ? 'Znajdź więcej wpisów' : 'Znajdź siebie')}<p class="aw-modal__sub">${S.adding ? 'Czasem w grafiku jest samo imię, a w wynikach nazwa drużyny.' : 'Sprawdź, czy jesteś już na portalu: na liście osób, w wynikach albo w grafiku obiektu.'}</p>
      <form novalidate><div class="aw-field"><label for="pcQ">Imię i nazwisko albo pseudonim</label><input class="aw-input" id="pcQ" type="search" autocomplete="off" maxlength="80" aria-describedby="pcQh" value="${esc(S.seen)}"><p class="pc-hint" id="pcQh">Wpisz co najmniej 3 litery. Do samego imienia możesz dopisać obiekt, np. Marta Wanga.</p></div></form>
      <p class="aw-sr" id="pcN" role="status"></p><div id="pcR"></div>${S.adding ? `<div class="pc-acts">${sec('suggest', 'Wstecz')}</div>` : `${ERR}<div class="pc-new"><p>Nie ma Cię na liście?</p>${sec('fresh', 'Załóż nowy profil')}</div>`}`; },
    partial(){ const p = S.look; return `${T('Zapis: @ Czy to na pewno o Tobie?', p.name)}<p class="aw-modal__sub">${p.team ? 'To zapis drużyny. Wybierz go tylko wtedy, gdy była to Twoja drużyna.' : 'To niepełny zapis, więc może dotyczyć kogoś innego.'} Każdy wpis potwierdzisz jeszcze osobno.</p>
      <ul class="pc-pre">${GROUPS.flatMap(([g]) => M().facts(p.key)[g].map(x => row(g, x))).slice(0, 6).join('')}</ul>${ERR}<div class="pc-acts">${btn('partialYes', 'Tak, to o mnie')}${sec('find', 'Wstecz')}</div>`; },
    suggest(){ const F = all(), n = GROUPS.reduce((s, [g]) => s+F[g].length, 0); return `${step(1)}${T('Co jest o Tobie?')}<p class="aw-modal__sub">${n ? 'Zaznacz wpisy, które mają trafić na Twój profil. Resztę możesz zostawić bez odpowiedzi.' : 'Nie mamy jeszcze żadnych wpisów. Możesz ich poszukać albo przejść dalej.'}</p>
      ${GROUPS.filter(([g]) => F[g].length).map(([g, label]) => group(g, label, F[g])).join('')}
      <p class="pc-more">${txt('more', 'Brakuje czegoś? Znajdź więcej wpisów')}</p>${ERR}<div class="pc-foot"><p class="pc-note" id="pcCount" role="status">${count()}</p>${btn('toAbout', 'Dalej', ' data-main')}</div>`; },
    about(){ const d = S.draft, up = typeof (service()||{}).uploadPhoto==='function'; return `${step(2)}${T('Kilka słów od Ciebie')}<p class="aw-modal__sub">Wszystko możesz uzupełnić albo poprawić później.</p><form novalidate>
      ${field('name', 'Imię i nazwisko na profilu', `<input class="aw-input" id="pc_name" maxlength="120" autocomplete="name" value="${esc(d.name)}"`)}
      ${up ? `<div class="pc-photo"><div class="pc-ph" id="pcPh">${S.pic ? `<img src="${esc(S.pic)}" alt="Wybrane zdjęcie">` : I('user')}</div><div><span class="aw-btn aw-btn--secondary pc-file">${S.pic ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}<input type="file" id="pc_photo" accept="image/jpeg,image/png,image/webp" aria-label="${S.pic ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}" aria-describedby="pc_photo_h pc_photo_e"></span><p class="pc-hint" id="pc_photo_h">Twoje zdjęcie, do którego masz prawa. JPG, PNG albo WebP, do 20 MB.</p><p class="pc-err" id="pc_photo_e" role="alert"></p></div></div>` : ''}
      ${field('bio', 'Opis', `<textarea class="aw-input pc-area" id="pc_bio" maxlength="1500" rows="4"`, 'Gdzie i od kiedy prowadzisz ceremonie, co lubisz najbardziej. Do 1500 znaków.', esc(d.bio)+'</textarea>')}
      ${Object.entries(SOC).map(([k, s]) => field(k, s[0], `<input class="aw-input" id="pc_${k}" inputmode="url" autocomplete="off" maxlength="300" value="${esc(d.social[k])}"`, k==='www' ? '' : `Na przykład ${s[2]}`)).join('')}</form>
      ${ERR}<div class="pc-foot">${sec('suggest', 'Wstecz')}${btn('toPreview', 'Dalej', ' data-main')}</div>`; },
    preview(){ const d = S.draft, F = all(), soc = Object.keys(SOC).filter(k => web(d.social[k])), body = GROUPS.map(([g, label]) => { const L = F[g].filter(x => S.ans.get(x.id)==='y'); return L.length ? `<h3>${esc(label)}</h3><ul>${L.map(x => row(g, x)).join('')}</ul>` : ''; }).join('');
      return `${step(3)}${T('Podgląd')}<p class="aw-modal__sub">To zobaczą inni, gdy potwierdzimy, że to Ty.</p><div class="pc-pre"><div class="pc-who">${face({ name:d.name, photo:'' }).replace(/<span[\s\S]*<\/span>/, m => (S.pic ? `<img src="${esc(S.pic)}" alt="">` : m))}<div><div class="pc-who__nm">${esc(d.name)}</div>${soc.length ? `<div class="pc-who__m">${esc(soc.map(k => SOC[k][0]).join(', '))}</div>` : ''}</div></div>
      ${d.bio ? `<p class="pc-pre__bio">${esc(d.bio)}</p>` : ''}${body}${!d.bio && !body ? '<p class="pc-pre__bio pc-note">Na razie jest tu tylko imię i nazwisko. Możesz wrócić i coś dodać albo zrobić to później.</p>' : ''}</div>${ERR}<div class="pc-foot">${sec('toAboutBack', 'Wstecz')}${btn('toProof', 'Dalej', ' data-main')}</div>`; },
    proof(){ const p = S.p, soc = ['fb', 'ig'].filter(k => web((p && p.social||{})[k])), known = (hint, lab) => `<div class="aw-field"><label for="pc_known">${lab}</label><textarea class="aw-input pc-area" id="pc_known" maxlength="600" rows="3" aria-describedby="pc_known_h">${esc(S.known)}</textarea><p class="pc-hint" id="pc_known_h">${hint}</p></div>`;
      if(S.kind==='new') return `${step(4)}${T('Skąd mamy wiedzieć, że to Ty?')}<p class="aw-modal__sub">Napisz krótko, żebyśmy mogli to sprawdzić.</p><form novalidate>${known('Na przykład: gdzie pracujesz, kto z portalu Cię zna, adres Twojego konta na Facebooku.', 'Kilka słów do nas')}</form><p class="pc-note">${CALM}</p>${ERR}<div class="pc-foot">${sec('toPreviewBack', 'Wstecz')}${btn('send', 'Wyślij', ' data-main')}</div>`;
      const way = (k, t, d, more) => `<label class="aw-check"><input type="checkbox" data-ev="${k}"${S.ev[k] ? ' checked' : ''} aria-describedby="pcD_${k}"><span><span class="t">${t}</span></span></label><div class="pc-in" id="pcD_${k}"><p class="pc-note">${d}</p>${S.ev[k] ? more : ''}</div>`;
      return `${T('Jak możemy to potwierdzić?')}<p class="aw-modal__sub">Dbamy o to, żeby nikt nie przejął cudzego profilu. Wybierz, co Ci pasuje, może być kilka naraz.</p><form novalidate><fieldset class="pc-ways"><legend class="aw-sr">Sposoby potwierdzenia</legend>
        ${way('link', 'Wyślijcie mi osobisty link', 'Jeśli mamy oficjalny adres tej osoby, wyślemy tam link.', '')}
        ${soc.length ? way('code', `Wpiszę krótki kod na swoim ${soc.map(k => (k==='fb' ? 'Facebooku' : 'Instagramie')).join(' albo ')}`, 'Wystarczy na chwilę, w opisie konta, które jest już na portalu.', `<div class="pc-code"><b>${esc(S.claim && S.claim.code)}</b><p>Po potwierdzeniu możesz go usunąć.</p>${soc.map(k => out(p.social[k], k==='fb' ? 'Otwórz Facebooka' : 'Otwórz Instagram')).join(' ')}</div>`) : ''}
        ${way('known', 'Znacie mnie', 'Napisz, skąd się znamy, a szybciej to sprawdzimy.', known('Na przykład: z zawodów, ze szkolenia, z pracy w obiekcie.', 'Skąd się znamy?'))}
      </fieldset></form><p class="pc-note" style="margin-top:var(--s4)">${CALM}</p>${ERR}<div class="pc-acts">${btn('send', 'Wyślij', ' data-main')}</div><div class="pc-more">${later()}</div>`; },
    wait(){ const rm = S.kind==='remove'; return `${T('Czekamy na potwierdzenie')}<p class="aw-modal__sub">${rm ? 'Dziękujemy. Potwierdzimy, że to Ty, i napiszemy w sprawie profilu. Do tego czasu na portalu nic się nie zmieni.' : 'Dziękujemy. Potwierdzimy, że to Ty, i damy znać. Do tego czasu możesz przygotować zmiany, na portalu nic się jeszcze nie zmieni.'}</p>
      ${S.ev.link ? '<p class="pc-note">Jeśli mamy oficjalny adres tej osoby, wyślemy tam link.</p>' : ''}${S.ev.code && S.claim ? `<p class="pc-note">Kod do wpisania na chwilę w opisie konta: <b>${esc(S.claim.code)}</b></p>` : ''}
      ${ERR}<div class="pc-acts">${rm ? '' : `<a class="aw-btn" href="${ACCOUNT}">Przygotuj zmiany</a>`}${sec('done', 'Gotowe')}</div><div class="pc-more">${txt('cancel', 'Wycofaj zgłoszenie')}</div>`; },
    remove(){ return `${T('Nie chcesz być na portalu?')}<p class="aw-modal__sub">Rozumiemy. Wyślij prośbę, a potwierdzimy, że to Ty, i napiszemy, co dalej z profilem: <b>${esc(S.p.name)}</b>.</p><form novalidate><div class="aw-field"><label for="pc_known">Chcesz coś dodać? (nieobowiązkowe)</label><textarea class="aw-input pc-area" id="pc_known" maxlength="600" rows="3" aria-describedby="pc_known_h">${esc(S.known)}</textarea><p class="pc-hint" id="pc_known_h">Na przykład: skąd się znamy albo co konkretnie ma zniknąć.</p></div></form><p class="pc-note">${CALM}</p>${ERR}<div class="pc-acts">${btn('sendRemove', 'Wyślij prośbę', ' data-main')}${sec('toOne', 'Wstecz')}</div>`; },
    taken(){ return `${T('Ten profil prowadzi już inne konto')}<p class="aw-modal__sub">Jeśli to też Ty, zaloguj się tamtym kontem albo napisz do nas.</p><div class="pc-acts"><a class="aw-btn" href="${HELP}">Napisz do nas</a>${sec('later', 'Rozumiem')}</div>`; },
    mail(){ return `${T('Najpierw potwierdź adres e-mail')}<p class="aw-modal__sub">Na ten adres damy znać, gdy potwierdzimy, że to Ty. Dodasz go na swoim koncie, a potem wróć tutaj.</p><div class="pc-acts"><a class="aw-btn" href="${ACCOUNT}">Przejdź do konta</a>${sec('later', 'Później')}</div>`; },
    venue(){ const one = S.venues.length===1; return `${T(one ? 'Prowadzisz ten obiekt?' : 'Prowadzisz któryś z tych obiektów?')}<p class="aw-modal__sub">Twój adres e-mail jest w tej samej domenie co strona ${one ? 'obiektu' : 'obiektów'}.</p>${S.venues.map(v => `<div class="pc-who"><div class="pc-ph">${I('obiekt')}</div><div><div class="pc-who__nm">${esc(v.name)}</div>${v.city ? `<div class="pc-who__m">${esc(v.city)}</div>` : ''}${out(`object.html?id=${encodeURIComponent(v.portal_id)}`, 'Zobacz kartę', ' data-look')}</div></div>${one ? '' : `<div class="pc-acts"><a class="aw-btn" href="add-venue.html?claim=${encodeURIComponent(v.portal_id)}" aria-label="Tak, to mój obiekt: ${esc(v.name)}">Tak, to mój obiekt</a></div>`}`).join('')}
      <div class="pc-acts">${one ? `<a class="aw-btn" href="add-venue.html?claim=${encodeURIComponent(S.venues[0].portal_id)}">Tak, to mój obiekt</a>` : ''}${sec('venueNo', one ? 'Nie' : 'Żaden z nich')}</div><div class="pc-more">${later()}</div>`; },
  };
  const field = (id, label, open, hint='', end='') => `<div class="aw-field"><label for="pc_${id}">${esc(label)}</label>${open} aria-describedby="${hint ? `pc_${id}_h ` : ''}pc_${id}_e">${end}${hint ? `<p class="pc-hint" id="pc_${id}_h">${esc(hint)}</p>` : ''}<p class="pc-err" id="pc_${id}_e" role="alert"></p></div>`;
  const group = (g, label, L) => { const full = L.every(x => S.ans.get(x.id)==='y'), cut = L.length>8 && !(S.openG||{})[g], shownL = cut ? L.slice(0, 6) : L; return `<fieldset class="pc-grp" data-g="${g}"><legend>${esc(label)}</legend>${L.length>1 ? txt('allIn', full ? 'Odznacz wszystko w tej grupie' : 'Zaznacz wszystko w tej grupie', ` data-g="${g}"`) : ''}
    ${shownL.map(x => { const v = S.ans.get(x.id), n = esc(x.text); return `<div class="pc-it" role="group" aria-label="${n}"><p class="pc-it__t">${n}</p>${meta(g, x) ? `<p class="pc-note">${esc(meta(g, x))}</p>` : ''}<div class="pc-it__l">${out(M().url(x.href), 'Na portalu')}${web(x.source) ? out(x.source, 'Źródło') : ''}</div><div class="pc-ans"><button type="button" class="aw-chip" data-pc="ans" data-id="${esc(x.id)}" data-v="y" aria-pressed="${v==='y'}">To o mnie</button><button type="button" class="aw-chip" data-pc="ans" data-id="${esc(x.id)}" data-v="n" aria-pressed="${v==='n'}">To nie o mnie</button></div></div>`; }).join('')}
    ${cut ? txt('openG', `Pokaż wszystkie (${L.length})`, ` data-g="${g}"`) : ''}</fieldset>`; };
  const count = () => { const i = items(S); return i.mine.length ? `Na profil: ${i.mine.length}` : 'Na razie nic nie jest zaznaczone'; };
  const result = (p, i) => `<li><button type="button" data-pc="res" data-i="${i}">${face(p)}<span><span class="pc-res__n">${esc(p.name)}</span><span class="pc-note">${esc([p.partial ? (p.team ? 'zapis drużyny' : 'samo imię albo skrót') : p.hasProfile ? 'ma profil' : 'bez profilu', venues(p, 1) || (p.partial || !p.hasProfile ? facts(p) : p.country)].filter(Boolean).join('\u00a0· '))}</span></span>${I('next')}</button></li>`;

  /* ── pola ── */
  let wait = 0;
  function typed(el){ if(el.id==='pcQ'){ clearTimeout(wait); wait = setTimeout(hits, 180); } else if(el.getAttribute('aria-invalid')){ el.removeAttribute('aria-invalid'); const e = box.querySelector('#'+el.id+'_e'); if(e) e.textContent = ''; } }
  function hits(){ const q = box.querySelector('#pcQ'), r = box.querySelector('#pcR'), n = box.querySelector('#pcN'); if(!q || view!=='find') return; S.seen = q.value; const long = M().norm(q.value).replace(/ /g, '').length>=3; S.res = long ? M().search(q.value).filter(p => !S.adding || !p.hasProfile) : [];
    r.innerHTML = S.res.length ? `<ul class="pc-res">${S.res.map(result).join('')}</ul>` : long ? `<p class="pc-note">Nie mamy takiego zapisu. Sprawdź pisownię albo <a class="aw-link" href="${HELP}">napisz do nas</a>.</p>` : ''; n.textContent = long ? (S.res.length ? `Znalezione: ${S.res.length}` : 'Brak wyników') : ''; }
  function changed(el){
    if(el.dataset.ev){ keep(); S.ev[el.dataset.ev] = el.checked; const k = el.dataset.ev, top = bg.firstElementChild.scrollTop; box.innerHTML = VIEWS.proof(); bg.firstElementChild.scrollTop = top; box.querySelector(`[data-ev="${k}"]`).focus({ preventScroll:true }); }
    else if(el.id==='pc_photo') photo(el.files[0]);
  }
  /* przepisuje pola do stanu; przy „Dalej” także sprawdza */
  function keep(){ const v = id => { const e = box && box.querySelector('#pc_'+id); return e ? e.value : null; }; if(v('known')!==null) S.known = v('known'); if(view==='about'){ S.draft.name = v('name').trim(); S.draft.bio = v('bio').trim(); Object.keys(SOC).forEach(k => { const t = v(k).trim(); if(t) S.draft.social[k] = t; else delete S.draft.social[k]; }); } }
  function wrong(list){ box.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid')); let first = null; list.forEach(([id, msg]) => { const e = box.querySelector('#pc_'+id); if(!e) return fail(msg); e.setAttribute('aria-invalid', 'true'); fail(msg, `#pc_${id}_e`); first = first || e; }); if(first) first.focus(); return !!list.length; }
  function check(){ keep(); const bad = []; if(M().norm(S.draft.name).length<2) bad.push(['name', 'Wpisz imię i nazwisko albo pseudonim.']); if(S.draft.bio.length>1500) bad.push(['bio', 'Opis może mieć najwyżej 1500 znaków.']); Object.keys(SOC).forEach(k => { const r = link(k, S.draft.social[k]); if(r.msg) bad.push([k, r.msg]); else if(r.url) S.draft.social[k] = r.url; }); return !wrong(bad); }
  async function photo(file){
    const e = m => fail(m, '#pc_photo_e'); e(''); if(!file) return; if(!/^image\/(jpeg|png|webp)$/.test(file.type)) return e('Wybierz zdjęcie w formacie JPG, PNG albo WebP.'); if(file.size>20e6) return e('Zdjęcie jest za duże. Wybierz plik do 20 MB.');
    keep(); await busy(async alive => { const r = await ask('uploadPhoto', file, { claimId:S.claim && S.claim.id }); if(!alive()) return; if(!(r && r.ok)) return e(why(r)); S.draft.photo = r.path || r.url || ''; if(S.pic) URL.revokeObjectURL(S.pic); S.pic = URL.createObjectURL(file); const ph = box.querySelector('#pcPh'); if(ph) ph.innerHTML = `<img src="${esc(S.pic)}" alt="Wybrane zdjęcie">`; });
  }

  /* ── co robią przyciski ── */
  function offer(L){ S.list = L; if(L.length===1 && L[0].score>=80){ S.p = L[0]; show('one'); } else show('many'); }
  const next = () => { if(S.venues.length) show('venue'); else shut(); };   // po „To nie ja” zostaje jeszcze pytanie o obiekt
  async function refuse(L){ await busy(async alive => { for(const p of L){ const r = await ask('dismiss', p.key, true); if(!alive()) return; if(!(r && r.ok)) return fail(why(r)); }
    next(); A().toast(L.length>1 ? 'Dobrze, nie zapytamy więcej o te osoby. Zmienisz to na swoim koncie.' : 'Dobrze, nie zapytamy więcej o tę osobę. Zmienisz to na swoim koncie.', { label:'Cofnij', run:() => { L.forEach(p => ask('dismiss', p.key, false)); } }); }); }
  /* zakłada zgłoszenie albo wraca do otwartego; false = zostajemy tam, gdzie byliśmy, z wyjaśnieniem */
  async function begin(kind, key, message){
    if(!user || !user.email){ show('mail'); return false; } const r = await ask('start', kind, key, message||'');
    if(r && r.ok){ S.kind = kind; S.claim = { id:r.id, code:r.code||'' }; const i = r.items||{}; (i.mine||[]).forEach(x => S.ans.set(x, 'y')); (i.notMine||[]).forEach(x => S.ans.set(x, 'n')); if(r.draft && r.draft.name && kind==='new') S.draft = { name:r.draft.name, bio:r.draft.bio||'', social:{ ...(r.draft.social||{}) }, photo:r.draft.photo||'' }; if(r.status==='pending'){ S.sent = true; rest(WEEK); show('wait'); return false; } return true; }
    if(r && r.code==='taken') show('taken'); else if(r && r.code==='email') show('mail'); else fail(why(r)); return false;
  }
  async function mine(p){ S.p = p; await busy(async alive => { const st = rows(await ask('state', [p.key])); if(!alive()) return; if(!st) return fail(why()); if((st.find(x => x.key===p.key)||{}).taken) return show('taken');
    if(p.hasProfile){ if(await begin('link', p.key) && alive()) show('proof'); } else { if(!S.draft.name) S.draft.name = p.name; if(await begin('new', p.key) && alive()) show('suggest'); } }); }
  const store = async () => { const r = await ask('saveDraft', S.claim.id, draft(S), items(S), evidence(S)); if(r && r.ok) return true; const L = ((r && r.errors)||[]).map(x => [String(x.field||'').replace(/^social\./, ''), x.msg]); if(L.length && view==='about') wrong(L); else fail(L.length ? L.map(x => x[1]).join(' ') : why(r)); return false; };
  const send = () => busy(async alive => { if(!(await store()) || !alive()) return; if(S.ev.link) await ask('requestLink', S.claim.id); const r = await ask('submit', S.claim.id); if(!alive()) return; if(!(r && r.ok)) return fail(why(r)); S.sent = true; rest(WEEK); show('wait'); });

  function act(name, el){
    const go = v => { keep(); show(v); };
    ({
      later:leave, done(){ rest(WEEK); shut(); }, yes:() => mine(S.p), no:() => refuse([S.p]), pick:() => mine(S.list[el.dataset.i]), none:() => refuse(S.list), toOne:() => go('one'), remove:() => go('remove'),
      find(){ S.adding = S.adding && view!=='many'; go('find'); hits(); box.querySelector('#pcQ').focus({ preventScroll:true }); }, more(){ S.adding = true; S.seen = ''; go('find'); },
      res(){ const p = S.res[el.dataset.i]; if(p.partial){ S.look = p; return go('partial'); } if(S.adding){ S.extra.push(p.key); return go('suggest'); } S.p = p; go('one'); },
      partialYes(){ const p = S.look, put = () => { if(!S.extra.includes(p.key)) S.extra.push(p.key); }; if(S.claim){ put(); return go('suggest'); } S.draft.name = S.draft.name || (user && user.name) || ''; busy(async alive => { if(await begin('new', M().key((user && user.name) || p.name)) && alive()){ put(); show('suggest'); } }); },
      fresh:() => busy(async alive => { S.p = null; S.draft.name = S.draft.name || (user && user.name) || ''; if(await begin('new', null) && alive()) show('suggest'); }), suggest:() => go('suggest'), toAbout:() => busy(async alive => { if(await store() && alive()) show('about'); }), toAboutBack:() => go('about'), toPreviewBack:() => go('preview'), toProof:() => go('proof'),
      toPreview(){ if(check()) busy(async alive => { if(await store() && alive()) show('preview'); }); },
      ans(){ const { id, v } = el.dataset; if(S.ans.get(id)===v) S.ans.delete(id); else S.ans.set(id, v); redraw(`[data-id="${CSS.escape(id)}"][data-v="${v}"]`); },
      allIn(){ const g = el.dataset.g, L = all()[g], full = L.every(x => S.ans.get(x.id)==='y'); L.forEach(x => (full ? S.ans.delete(x.id) : S.ans.set(x.id, 'y'))); redraw(`[data-pc="allIn"][data-g="${g}"]`); },
      openG(){ const g = el.dataset.g, i = [...box.querySelectorAll(`[data-g="${g}"] .pc-it`)].length; S.openG = { ...(S.openG||{}), [g]:true }; redraw(`fieldset[data-g="${g}"] .pc-it:nth-of-type(${i+1}) button`); },
      send(){ keep(); if(S.kind==='link' && !(S.ev.link || S.ev.code || S.ev.known)) return fail('Zaznacz przynajmniej jeden sposób.'); if(S.kind==='new' && !S.known.trim()){ fail('Napisz choć jedno zdanie, żebyśmy mogli to sprawdzić.'); return box.querySelector('#pc_known').focus(); } send(); },
      sendRemove(){ keep(); busy(async alive => { if(!(await begin('remove', S.p.key, S.known.trim())) || !alive()) return; const r = await ask('submit', S.claim.id); if(!alive()) return; if(!(r && r.ok)) return fail(why(r)); S.sent = true; rest(WEEK); show('wait'); }); },
      cancel(){ busy(async alive => { const r = await ask('cancel', S.claim.id); if(!alive()) return; if(!(r && r.ok)) return fail(why(r)); shut(); A().toast('Zgłoszenie wycofane.'); }); },
      venueNo(){ const off = [...((mem()[user.uid]||{}).off||[]), ...S.venues.map(v => v.portal_id)]; note({ off:[...new Set(off)] }); shut(); },
    }[name] || (() => {}))();
  }
  /* zmiana odpowiedzi: lista rysuje się na nowo, ale widok i fokus zostają na miejscu */
  function redraw(sel){ const m = bg.firstElementChild, top = m.scrollTop; box.innerHTML = VIEWS.suggest(); m.scrollTop = top; const f = box.querySelector(sel); if(f) f.focus({ preventScroll:true }); }

  async function open({ find, key, candidates, auto }={}){
    if(!real(user) || !service()) return false; turn++; const my = turn; try{ await need(); }catch(e){ return false; } if(my!==turn) return false; const keepClaim = S; S = fresh(); if(keepClaim && keepClaim.pic) URL.revokeObjectURL(keepClaim.pic);
    if(candidates){ S.list = candidates.map(M().card).filter(Boolean).slice(0, 3); if(!S.list.length) return false; show(S.list.length>1 ? 'many' : (S.p = S.list[0], 'one')); return true; }
    if(key){ S.p = M().card(key); if(!S.p || S.p.partial) return false; show('one'); return true; }
    if(auto){ let got = null; try{ got = await look(user, { off:[] }); }catch(e){} if(my!==turn) return false; if(got && got.people.length){ offer(got.people); return true; } S.seen = (user && user.name) || ''; show('find', '#pcQ'); hits(); return true; }
    if(find){ show('find', '#pcQ'); return true; } return false;
  }

  D.addEventListener('click', e => { if(view && e.target.closest && e.target.closest('#pcDlg [data-look]')) rest(LOOK); }, true);
  D.addEventListener('aufguss:session', e => { onSession(e.detail); });
  W.AWPersonClaim = { use(x){ api = x; if(user){ asked = ''; onSession(user); } }, open, reset(){ asked = ''; turn++; shut(); }, close:shut };
  if(W.AufgussAuth && W.AufgussAuth.current) onSession(W.AufgussAuth.current());   // skrypt dołączony po zalogowaniu
})();
