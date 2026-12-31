/* aufguss.world: jedyna droga stron do bazy i do serwisu (window.AWApi). Klienta bazy bierze z AufgussAuth (assets/auth.js), własnych kluczy nie ma.
   O prawach decyduje baza. Tu tylko tłumaczymy odpowiedzi na jeden kształt i na zwykły polski.

   Każda metoda zwraca obietnicę, która się nie urywa: { ok:true, … } albo { ok:false, code, msg, errors?, version? }.
     code: demo (konto pokazowe) · auth (trzeba się zalogować) · email (konto bez potwierdzonego adresu) · denied · conflict (ktoś zmienił kartę wcześniej)
           limit · invalid (powody w errors:[{ field, msg }]) · check · dup · gone · missing · unavailable · bad_token · offline · other, a przy zdjęciach kod serwisu
   Listy są w polu rows. „Zapisano” wolno pokazać dopiero przy ok:true.

     ready(ms)                                       'live' | 'demo' | 'guest' | 'offline': kto jest zalogowany, gdy konto już się wczyta
     me()                                            { uid, email, name, roles, confirmed }
     myVenues()                                      rows:[{ venue_id, portal_id, name, role }]; venue_id idzie do funkcji niżej, portal_id do adresu strony
     editState(venueId)                              { card, version, website_approved }; version to tekst z bazy, odsyłamy go bez przerabiania na datę
     saveCard(venueId, karta, { keys, clear, version })     savePlan(venueId, ustawienia, version)     restore(numer z historii, version)
                                                     { version, published }: published to obietnica, true = zmiana jest już na portalu, false = pojawi się później
     history(venueId)                                rows:[{ id, at, me, source, keys }], od najnowszej
     uploadPhoto(plik, { venueId | submissionId | claimId | personId })     { path, src, srcS, w, h, warn? }; ścieżki bez „../”
     submission.create · update(id, zmiany, wersja) · get · mine · submit(id, ręcznie) · requestCode(id, sposób) · confirmCode(id, kod) · reopen(id) · remove(id)
                                                     wersja to updated_at z ostatniego odczytu: gdy szkic zmienił się na innym urządzeniu, zapis nic nie robi i oddaje „gone”
     submission.venue(numer portalu)                 { id, portal_id, name }: numer obiektu w bazie, potrzebny przy przejęciu
     person.state · start · saveDraft · submit · cancel · dismiss · requestLink · saveCard · domainVenues · mine      (kształty: assets/aw-person-claim.js)
                                                     po udanym start, saveDraft, submit, cancel i dismiss leci zdarzenie document 'aw:claim' { op }: AW.mine czyta wtedy stan od nowa
     person.own()                                    { person }: potwierdzony profil tego konta { id, key, name, kinds, card, version, … } albo null
     person.claims()                                 rows: zgłoszenia „to ja”, od najnowszego      person.dismissed()     rows: klucze osób i obiektów, o które mamy już nie pytać
     person.history(id osoby) · restore(numer z historii)     jak history i restore obiektu; historia od przejęcia profilu
     onboarding.state() · save([odpowiedzi], numer obiektu z portalu, nazwa obiektu) · organizer(nazwa turnieju)     pierwsza plansza po zalogowaniu: { needed, who, venue, venue_name, organizer, reviewer }
     reviews.mine() · add(adres, podpis) · removeSource(id) · place(id źródła, miejsce, [numery] | [] | null) · sure(id źródła) · hide(id recenzji, tak)     recenzent; rodzaj adresu poznajemy sami
     scores.mine()                                   { scores }: { can, slug, name, cards, own, visits } albo null. scores.save({ id, v, d, ver, p, best, improve }) → { card } · scores.hide(id karty, tak)     karty oceny
     notes.list() · notes.read([numery])             powiadomienia: 30 ostatnich, { at } po oznaczeniu jako przeczytane
     saveAccount({ name, country, city })            dane konta (tabela profiles); puste czyści, pominięte zostają. Potem AufgussAuth.refresh()
     adminCountries()                                rows: kody krajów, którymi opiekuje się to konto
     team.list(venueId) · invite(venueId, e-mail, rola) · invitations() · respond(id, zgoda) · remove(venueId, { profileId } albo { invitationId }) · setRole(venueId, profileId, 'admin' | 'editor')
     claimInfo(token) · redeem(token) · optout(token)     link z wiadomości; pierwszy i trzeci działają bez logowania
     refresh()                                       prosi serwis o nowy plik zmian */
(function(){
  'use strict';
  const W = window, LIMIT = 30000, isObj = x => !!x && typeof x==='object' && !Array.isArray(x), wait = ms => new Promise(r => setTimeout(r, ms));
  const no = (code, msg, more) => ({ ok:false, code, msg, ...(more||{}) });
  const TEXT = { demo:'To konto pokazowe. Prawdziwe zmiany zapisuje tylko własne konto.', auth:'Zaloguj się, żeby kontynuować.', expired:'Sesja wygasła. Zaloguj się ponownie, żeby kontynuować.', offline:'Brak połączenia. Sprawdź internet i spróbuj jeszcze raz.',
    unsure:'Połączenie zostało przerwane i nie wiadomo, czy zmiana się zapisała. Sprawdź internet i spróbuj jeszcze raz.', missing:'Ta część portalu jeszcze nie działa. Spróbuj za kilka dni.', denied:'Nie masz uprawnień do tej zmiany.', busy:'Serwer ma chwilowy problem. Spróbuj za kilka minut.',
    check:'Jedna z wartości jest nieprawidłowa. Sprawdź pola i spróbuj jeszcze raz.', dup:'Taki wpis już istnieje.', gone:'Tego wpisu już nie ma albo nie można go teraz zmienić.', other:'Coś poszło nie tak. Spróbuj jeszcze raz.', token:'Ten link jest niepełny. Wróć do wiadomości i kliknij go jeszcze raz.' };

  /* ── kto jest zalogowany ── */
  const auth = () => W.AufgussAuth || null, client = () => (auth() && auth().client) || null, now = () => (auth() && auth().current()) || {};
  const isDemo = u => !u.live && !!u.persona && u.persona!=='guest' && u.loggedIn!==false;
  const session = async () => { try{ return ((await client().auth.getSession()).data||{}).session || null; }catch(e){ return null; } };
  async function ready(ms=12000){
    const end = Date.now()+ms, left = () => Date.now()<end; while(!client() && left()) await wait(50); if(!client()) return isDemo(now()) ? 'demo' : 'offline';
    if(!now().live && await session()) while(!now().live && left()) await wait(50);   // sesja już jest, nazwa i role jeszcze się czytają
    return now().live ? 'live' : isDemo(now()) ? 'demo' : 'guest';
  }
  /* null = można iść dalej. open: link z wiadomości działa też bez logowania */
  async function stop(open, ms){
    let who = now().live && client() ? 'live' : isDemo(now()) && !client() ? 'demo' : await ready(ms);
    if(who==='demo') return no('demo', TEXT.demo); if(who==='offline') return no('offline', TEXT.offline); return who==='live' || open ? null : no('auth', TEXT.auth);
  }

  /* ── baza ── */
  function fail(e, status, write){
    const code = String((e && e.code) || ''), m = String((e && e.message) || ''), raw = /permission denied|row-level security|violates|duplicate key|invalid input|syntax|does not exist|could not find/i.test(m);   // komunikaty bazy po polsku pokazujemy, technicznych nie
    if(/^(PGRST20[0245]|42P01|42703|42883)$/.test(code)) return no('missing', TEXT.missing);
    if(/^PGRST30[123]$/.test(code) || status===401 || /\bJWT\b/.test(m)) return no('auth', TEXT.expired);
    if((!code && !status) || (!code && /fetch|network|load failed|abort|timeout/i.test(m))) return no('offline', write ? TEXT.unsure : TEXT.offline);
    if(code==='42501') return no('denied', raw || !m ? TEXT.denied : m); if(code==='23505') return no('dup', raw || !m ? TEXT.dup : m); if(code==='23503') return no('gone', TEXT.gone);
    if(/^(23514|P0001|P0002)$/.test(code)) return no('check', raw || !m ? TEXT.check : m, e.hint ? { hint:e.hint } : null); if(/^22/.test(code)) return no('check', TEXT.check);
    return status>=500 ? no('offline', TEXT.busy) : no('other', TEXT.other);
  }
  async function run(make, { write=false, open=false, ms }={}){
    const halt = await stop(open, ms); if(halt) return halt; let t;
    try{ const r = await Promise.race([make(client()), new Promise((_, bad) => { t = setTimeout(() => bad(new Error('timeout')), LIMIT); })]); return r.error ? fail(r.error, r.status, write) : { ok:true, data:r.data }; }
    catch(e){ return fail({ message:'network' }, 0, write); } finally{ clearTimeout(t); }
  }
  const CODE = { version:'conflict', limit:'limit', account:'email' };
  function answer(d){   // odpowiedź funkcji bazy: { ok, errors, msg, … }, lista albo sama wartość
    if(Array.isArray(d)) return { ok:true, rows:d }; if(!isObj(d)) return { ok:true, ...(d==null ? {} : { value:d }) }; if(d.ok!==false) return { ...d, ok:true };
    const E = Array.isArray(d.errors) ? d.errors.filter(isObj) : []; return { ...d, ok:false, code:d.code || (d.conflict ? 'conflict' : CODE[(E[0]||{}).field] || 'invalid'), msg:d.msg || E.map(x => x.msg).filter(Boolean).join(' ') || TEXT.other, errors:E };
  }
  const rpc = async (name, args, o) => { const r = await run(db => db.rpc(name, args||{}), o); return r.ok ? answer(r.data) : r; };
  /* zgłoszenie osoby się zmieniło */
  const claimed = async (op, job) => { const r = await job; if(r.ok && W.document && W.CustomEvent) W.document.dispatchEvent(new W.CustomEvent('aw:claim', { detail:{ op } })); return r; };
  const rows = async (make, o) => { const r = await run(make, o); return r.ok ? { ok:true, rows:Array.isArray(r.data) ? r.data : [] } : r; };
  const single = async (make, o) => { const r = await run(make, o); return !r.ok ? r : isObj(r.data) ? { ...r.data, ok:true } : no('gone', TEXT.gone); };

  /* ── serwis (server/) ── */
  async function service(path, { body, type, ms=LIMIT }={}){
    const halt = await stop(); if(halt) return halt; const s = await session(); if(!s) return no('auth', TEXT.expired);
    const c = typeof AbortController==='function' ? new AbortController() : null, t = c && setTimeout(() => c.abort(), ms); let r, d = null;
    try{ r = await W.fetch('/api/'+path, { method:'POST', headers:{ Authorization:'Bearer '+s.access_token, ...(type ? { 'Content-Type':type } : {}) }, ...(body!==undefined ? { body } : {}), ...(c ? { signal:c.signal } : {}) }); try{ d = await r.json(); }catch(e){} }
    catch(e){ return no('offline', TEXT.offline); } finally{ if(t) clearTimeout(t); }
    if(isObj(d) && typeof d.ok==='boolean') return d.ok && r.ok ? d : no(d.code || 'other', d.msg || TEXT.other); return r.status===404 || r.status===405 ? no('unavailable', TEXT.missing) : no('offline', TEXT.busy);
  }
  const refresh = () => service('refresh');
  /* zapis jest zapisem, gdy potwierdziła go baza; plik zmian odświeża się osobno */
  const saved = async job => { const r = await job; if(r.ok) r.published = refresh().then(x => x.ok, () => false); return r; };

  async function uploadPhoto(file, to){
    const halt = await stop(); if(halt) return halt; const T = { venueId:'venue', submissionId:'submission', claimId:'claim', personId:'person' }, k = Object.keys(T).find(x => (to||{})[x]!=null);
    if(!k || !(file && typeof file.size==='number' && typeof file.type==='string')) return no('invalid', 'Wybierz plik ze zdjęciem.');
    const r = await service(`photos?kind=${T[k]}&id=${encodeURIComponent(to[k])}`, { body:file, type:file.type || 'application/octet-stream', ms:120000 }); if(!r.ok) return r;
    return { ok:true, path:r.src, src:r.src, srcS:r.srcS, w:r.w, h:r.h, ...(r.warn ? { warn:r.warn } : {}) };
  }

  /* ── zgłoszenia obiektów: resztę kolumn wypełnia baza ── */
  const NEW = ['kind', 'venue_id', 'submitter_role'], EDIT = ['contact_name', 'contact_email', 'contact_phone', 'share_contact', 'step', 'input', 'card', 'reviewed', 'google_place_id', 'geo_start', 'duplicate_answers', 'photo_rights', 'photo_consent'];
  const only = (o, keys) => Object.fromEntries(keys.filter(k => o && o[k]!==undefined).map(k => [k, o[k]])), SUB = '*, venue:venues(portal_id, name)', SUBS = 'venue_submissions';
  const submission = {
    create:row => single(db => db.from(SUBS).insert(only(row, [...NEW, ...EDIT])).select().single(), { write:true }),
    update:(id, patch, seen) => single(db => { const q = db.from(SUBS).update(only(patch, EDIT)).eq('id', id); return (seen ? q.eq('updated_at', seen) : q).select().maybeSingle(); }, { write:true }),
    get:id => single(db => db.from(SUBS).select(SUB).eq('id', id).maybeSingle()),
    mine:async () => { const u = now(); return rows(db => db.from(SUBS).select(SUB).eq('profile_id', u.uid || now().uid).order('updated_at', { ascending:false }).limit(20)); },
    submit:(id, manual) => rpc('submit_venue_submission', { p_id:id, p_manual:!!manual }, { write:true }),
    requestCode:(id, method) => service('claim-code', { body:JSON.stringify({ submission:id, method }), type:'application/json' }),
    confirmCode:(id, code) => rpc('confirm_contact_code', { p_id:id, p_code:String(code||'').replace(/\s+/g, '') }, { write:true }),
    reopen:id => rpc('reopen_venue_submission', { p_id:id }, { write:true }),
    async remove(id){ const r = await rows(db => db.from(SUBS).delete().eq('id', id).select('id'), { write:true }); return !r.ok || r.rows.length ? r : no('gone', TEXT.gone); },
    async venue(portalId){ const halt = await stop(); if(halt) return halt; const n = Number(portalId); return Number.isInteger(n) && n>0 ? single(db => db.from('venues').select('id, portal_id, name').eq('portal_id', n).maybeSingle()) : no('gone', TEXT.gone); },
  };

  /* ── historia karty i profilu: bez treści, od najnowszej ── */
  const past = async (table, col, id) => { const r = await rows(db => db.from(table).select('id, created_at, created_by, source, keys').eq(col, id).order('id', { ascending:false }).limit(60)), uid = now().uid; return r.ok ? { ok:true, rows:r.rows.map(x => ({ id:x.id, at:x.created_at, me:!!x.created_by && x.created_by===uid, source:x.source, keys:x.keys || [] })) } : r; };
  const column = async (table, col) => { const u = now(), r = await rows(db => db.from(table).select(col).eq('profile_id', u.uid || now().uid)); return r.ok ? { ok:true, rows:r.rows.map(x => x[col]).filter(Boolean) } : r; };

  /* ── osoby ── */
  const person = {
    state:keys => rpc('person_state', { p_keys:keys||[] }), start:(kind, key, message) => claimed('start', rpc('start_person_claim', { p_kind:kind, p_key:key==null ? null : key, p_message:message || null }, { write:true })),
    saveDraft:(id, draft, items, evidence) => claimed('saveDraft', rpc('save_person_draft', { p_claim:id, p_draft:draft||{}, p_items:items||null, p_evidence:evidence||null }, { write:true })),
    submit:id => claimed('submit', rpc('submit_person_claim', { p_claim:id }, { write:true })), cancel:id => claimed('cancel', rpc('cancel_person_claim', { p_claim:id }, { write:true })), dismiss:(key, on) => claimed('dismiss', rpc('dismiss_person', { p_key:key, p_on:on!==false }, { write:true })),
    async own(){ const r = await run(db => db.rpc('my_person', {})); return r.ok ? { ok:true, person:isObj(r.data) && r.data.key ? r.data : null } : r; }, claims:() => rows(db => db.rpc('my_person_claims', {})), dismissed:() => column('person_dismissals', 'person_key'),
    history:personId => past('person_revisions', 'saunamaster_id', personId), restore:revisionId => saved(rpc('restore_person_revision', { p_id:revisionId }, { write:true })),
    requestLink:id => rpc('request_person_link', { p_claim:id }, { write:true }),
    saveCard:(card, o) => saved(rpc('save_person_card', { p_card:card||{}, p_keys:(o||{}).keys||[], p_clear:(o||{}).clear||[], p_version:(o||{}).version||null }, { write:true })),
    domainVenues:() => rpc('my_domain_venues'),
    /* otwarte zgłoszenie tego konta albo null */
    mine:async () => { const r = await run(db => db.from('person_claims').select('id, kind, person_key, status, code, draft, items').eq('profile_id', now().uid).in('status', ['draft', 'pending']).limit(1).maybeSingle()); return r.ok ? (isObj(r.data) ? { ...r.data, ok:true } : null) : r; },
  };

  /* ── pierwsza plansza i recenzje ── */
  const onboarding = {
    state:() => rpc('onboarding_state'), save:(who, venue, name) => rpc('save_onboarding', { p_who:who||[], p_venue:venue||null, p_venue_name:name||null, p_country:null }, { write:true }), organizer:text => rpc('request_organizer', { p_message:String(text||'').trim() }, { write:true }),
  };
  /* adres z pola: dopisujemy https:// i poznajemy, czy to kanał, Google Sites czy zwykły blog; resztę sprawdza baza */
  function site(value){ let v = String(value||'').trim(), h = ''; if(v && !/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://'+v; try{ const u = new URL(v); h = u.hostname.toLowerCase().replace(/^(www|m)\./, ''); if(/[^!-~]/.test(v)) v = u.href; }catch(e){} return { p_kind:h==='youtube.com' || h==='youtu.be' ? 'youtube' : h==='sites.google.com' ? 'sites' : 'blog', p_url:v }; }
  const reviews = {
    async mine(){ const r = await run(db => db.rpc('my_reviewer', {})); return r.ok ? { ok:true, reviewer:isObj(r.data) && r.data.id ? r.data : null } : r; },
    add:(url, name) => rpc('add_review_source', { ...site(url), p_name:String(name||'').trim() || null }, { write:true }), removeSource:id => saved(rpc('remove_review_source', { p_source:id }, { write:true })),
    place:(source, place, venues) => saved(rpc('decide_review_place', { p_source:source, p_place:place, p_venues:Array.isArray(venues) ? venues : null }, { write:true })), sure:source => saved(rpc('decide_sure_places', { p_source:source }, { write:true })), hide:(id, on) => saved(rpc('hide_review', { p_id:id, p_hidden:!!on }, { write:true })),
  };

  /* karty oceny obiektów (0021): punkty i prawo do oceniania sprawdza baza, wynik też liczy ona */
  const line = v => String(v||'').trim() || null;
  const scores = {
    async mine(){ const r = await run(db => db.rpc('my_scorecards', {})); return r.ok ? { ok:true, scores:isObj(r.data) ? r.data : null } : r; },
    save:c => saved(rpc('save_scorecard', { p_id:c.id || null, p_venue:c.v || null, p_visited:c.d || null, p_version:c.ver, p_points:c.p, p_best:line(c.best), p_improve:line(c.improve) }, { write:true })),
    hide:(id, on) => saved(rpc('hide_scorecard', { p_id:id, p_hidden:!!on }, { write:true })),
  };

  /* ── powiadomienia i dane konta ── */
  const notes = {
    list:async () => { const u = now(); return rows(db => db.from('notifications').select('id, kind, title, text, href, created_at, read_at').eq('profile_id', u.uid || now().uid).order('id', { ascending:false }).limit(30)); },
    async read(ids){ const at = new Date().toISOString(), L = [].concat(ids==null ? [] : ids), r = L.length ? await run(db => db.from('notifications').update({ read_at:at }).in('id', L), { write:true }) : await stop() || { ok:true }; return r.ok ? { ok:true, at } : r; },
  };
  async function saveAccount(o){
    const halt = await stop(); if(halt) return halt; const set = {}, F = { name:'display_name', country:'country', city:'city' }; Object.keys(F).forEach(k => { if(o && o[k]!==undefined) set[F[k]] = String(o[k]==null ? '' : o[k]).trim() || null; });
    if('display_name' in set && !set.display_name) return no('invalid', 'Wpisz imię i nazwisko albo pseudonim.'); const r = await rows(db => db.from('profiles').update(set).eq('id', now().uid).select('display_name'), { write:true }); return !r.ok ? r : r.rows.length ? { ok:true } : no('denied', TEXT.denied);   // baza nie zgłasza błędu, tylko nic nie zmienia
  }

  /* ── zespół obiektu ── */
  const invite = i => ({ id:i.id, ...(i.email ? { email:i.email } : {}), role:i.role, until:i.expires_at, ...(i.venue ? { name:i.venue.name, portalId:i.venue.portal_id } : {}) }), today = () => new Date().toISOString();
  const team = {
    async list(venueId){
      const a = await rows(db => db.from('venue_members').select('profile_id, role, created_at, profile:profiles(display_name)').eq('venue_id', venueId).order('created_at', { ascending:true })); if(!a.ok) return a;
      const b = await rows(db => db.from('venue_invitations').select('id, email, role, expires_at').eq('venue_id', venueId).eq('status', 'pending').gt('expires_at', today()).order('created_at', { ascending:true })), uid = now().uid;
      return { ok:true, rows:a.rows.map(m => ({ profileId:m.profile_id, role:m.role, name:(m.profile||{}).display_name || '', me:m.profile_id===uid })), invited:b.ok ? b.rows.map(invite) : [] };
    },
    invite:(venueId, email, role) => rpc('invite_venue_member', { p_venue:venueId, p_email:String(email||'').trim().toLowerCase(), p_role:role==='admin' ? 'admin' : 'editor' }, { write:true }),
    async invitations(){ const r = await rows(db => db.from('venue_invitations').select('id, role, expires_at, venue:venues(name, portal_id)').eq('email', String(now().email||'').toLowerCase()).eq('status', 'pending').gt('expires_at', today())); return r.ok ? { ok:true, rows:r.rows.map(invite) } : r; },
    respond:(id, accept) => rpc('respond_venue_invitation', { p_id:id, p_accept:!!accept }, { write:true }),
    /* usunięcie i odejście. Odmowy: last_admin (ostatnia osoba, która prowadzi), gone (tej osoby już nie ma) */
    async remove(venueId, who){
      const w = who || {}; if(w.profileId) return rpc('remove_venue_member', { p_venue:venueId, p_profile:w.profileId }, { write:true }); const halt = await stop(); if(halt) return halt; if(!w.invitationId) return no('invalid', TEXT.other);
      const r = await rows(db => db.from('venue_invitations').delete().eq('venue_id', venueId).eq('id', w.invitationId).select('id'), { write:true }); return !r.ok ? r : r.rows.length ? { ok:true } : no('denied', TEXT.denied);   // baza nie zgłasza błędu, tylko nic nie usuwa
    },
    /* przekazanie i odebranie prowadzenia: 'admin' (prowadzi) albo 'editor'. Odmowy jak wyżej i invalid (nieznana rola) */
    setRole:(venueId, profileId, role) => rpc('set_venue_member_role', { p_venue:venueId, p_profile:profileId, p_role:['admin', 'editor'].includes(role) ? role : null }, { write:true }),
  };

  /* ── link z wiadomości. Tokenu nigdzie nie wypisujemy. ── */
  const linked = (name, o) => async (token, ms) => { const halt = await stop(o.open, ms); return halt || (/^[A-Za-z0-9_-]{20,200}$/.test(typeof token==='string' ? token : '') ? rpc(name, { p_token:token }, o) : no('bad_token', TEXT.token)); };

  W.AWApi = {
    ready, uploadPhoto, refresh, submission, person, team, notes, onboarding, reviews, scores, saveAccount, adminCountries:() => column('country_admins', 'country_code'),
    async me(){ const halt = await stop(); if(halt) return halt; const u = now(), s = await session(), a = (s && s.user) || {}; return { ok:true, uid:u.uid, email:u.email, name:u.name, roles:u.roles || [], confirmed:!!(a.email_confirmed_at || a.confirmed_at) }; },
    myVenues:() => rpc('my_venues'), editState:venueId => rpc('venue_edit_state', { p_venue:venueId }),
    saveCard:(venueId, card, o) => saved(rpc('save_venue_card', { p_venue:venueId, p_card:card||{}, p_keys:(o||{}).keys||[], p_clear:(o||{}).clear||[], p_version:(o||{}).version||null }, { write:true })),
    savePlan:(venueId, panel, version) => saved(rpc('save_venue_plan', { p_venue:venueId, p_panel:panel||{}, p_version:version||null }, { write:true })),
    restore:(revisionId, version) => saved(rpc('restore_venue_revision', { p_revision:revisionId, p_version:version||null }, { write:true })),
    history:venueId => past('venue_revisions', 'venue_id', venueId),
    claimInfo:linked('claim_link_info', { open:true }), redeem:linked('redeem_claim_link', { write:true }), optout:linked('optout_contact', { open:true, write:true }),
  };
})();
