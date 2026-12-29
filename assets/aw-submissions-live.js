/* aufguss.world: kreator „Dodaj swój obiekt” na prawdziwym koncie (window.AWSubLive). Używa go tylko new/add-venue.html.
   Wymaga: aw-submissions.js (AWSub), aw-api.js (AWApi), aw-owner.js (AWOwner: te same reguły porównywania i łączenia kart, co w panelu).

   Kreator dalej rozmawia z AWSub. Ten plik podstawia mu bazę zamiast pamięci przeglądarki i zmienia tylko te metody, o których decyduje serwer:
     drafts({ me, subs, onState, onStale })    nowy obiekt i przejęcie: szkice z venue_submissions, zapis sam co chwilę, tylko zmienione kolumny
                                               AWSub.create, remove, reopen, startVerification, confirmCode i submit zwracają wtedy obietnicę
     edit(L, { onStale })                      poprawianie własnej karty (L z AWOwner.start): nic nie zapisuje się samo, job() podaje różnicę do L.save
       job() → { card, keys, clear } albo null · settle() po udanym zapisie · fresh(force) po cudzej zmianie · newPhotos() ile zdjęć wymaga zgód
     state() → { busy, dirty }  ·  flush(id) zapisuje od razu i zwraca { ok, msg }  ·  photo(ścieżka z bazy) → adres dla tej strony
   Zasada obu trybów: do bazy idzie karta z bazy z podmienionymi tylko tymi polami, które ktoś zmienił. Pól, których kreator nie zna, nie da się tu zgubić. */
(function(){
  'use strict';
  const W = window, S = W.AWSub, X = S._, same = X.same, O = () => W.AWOwner._, copy = v => (v==null ? v : JSON.parse(JSON.stringify(v)));
  const FACTS = ['saunas', 'hours', 'price', 'age', 'extra'], PLAIN = ['name', 'geo', 'phone', 'email', 'website', 'fb', 'ig', 'lead', 'about'], CER = ['cerText', 'cerSrc', 'cerUntil'], MAX = 15*1024*1024, DELAY = 600, RETRY = 15000;
  const photo = p => (p ? '../'+p : ''), path = p => String(p||'').replace(/^(\.\.\/)+/, ''), alike = (a, b) => same(O().canon(a), O().canon(b)), onCard = L => (L||[]).filter(p => p.use!==false);
  const fail = (code, msg, more) => Object.assign(new Error(msg), { code }, more);

  /* ── karta z bazy → karta kreatora ── */
  function fromCard(raw){
    const c = copy(raw) || {}, i = c.ceremonyInfo || {}, photos = (c.photos||[]).map((p, n) => ({ ...p, key:'p'+(n+1), src:photo(p.src), srcS:photo(p.srcS || p.src), use:p.use!==false, own:/^venue-photos\//.test(p.src||''), strength:null }));
    (c.strengths||[]).forEach((x, n) => { const p = x.photo && photos.find(q => q.use && !q.strength && q.src===photo(x.photo)); if(p) p.strength = 's'+(n+1); });
    return { card:{ ...c, photos, strengths:(c.strengths||[]).map((x, n) => ({ id:'s'+(n+1), title:x.title, why:x.text || '' })) }, photoOrder:'manual', cerText:i.text || '', cerSrc:i.src || '', cerUntil:i.until || '' };
  }
  function marks(raw, source){   // skąd jest pole; tylko do podpisów na ekranie i pytania o zgody
    const o = {}; [...Object.keys(O().fields(raw)), 'country'].forEach(k => { o[k] = { source:source(k), confidence:'high' }; }); (raw.strengths||[]).forEach((x, n) => { o['strengths.s'+(n+1)] = { source:source('strengths'), confidence:'high' }; }); return o;
  }

  /* ── i z powrotem: raw = karta w bazie, was = zgłoszenie takie, jakie wyszło z raw, now = zgłoszenie po zmianach ── */
  const listed = c => (c.strengths||[]).map(x => ({ id:x.id, title:x.title, text:x.why || '', photo:path((onCard(c.photos).find(p => p.strength===x.id)||{}).src) }));
  function toCard(raw, was, now){
    const out = copy(raw) || {}, a = was.card, b = now.card, A = a.address || {}, B = b.address || {}, moved = k => !alike(a[k], b[k]);
    PLAIN.forEach(k => { if(moved(k)) out[k] = copy(b[k]) ?? null; });
    FACTS.forEach(k => { const v = (b.facts||{})[k]; if(!alike((a.facts||{})[k], v)){ out.facts = { ...out.facts }; if(v==null) delete out.facts[k]; else out.facts[k] = v; } });
    ['street', 'postal', 'city', 'country'].forEach(k => { if(!alike(A[k], B[k])) out.address = { ...out.address, [k]:B[k] ?? null }; }); if(!alike(A.country, B.country)) out.flag = b.flag || null;
    new Set([...Object.keys(a.f||{}), ...Object.keys(b.f||{})]).forEach(k => { const v = (b.f||{})[k]; if(same((a.f||{})[k], v)) return; out.f = { ...out.f }; if(v==null) delete out.f[k]; else out.f[k] = copy(v); if(k==='benefit_cards') out.cards = Object.fromEntries(Object.entries(out.cards||{}).filter(([id]) => (v||[]).includes(id))); });
    if(moved('plan')) out.plan = b.plan ? { ...copy(b.plan), ...((out.plan||{}).special ? { special:out.plan.special } : {}) } : null;   // dni wyjątkowych kreator nie pokazuje, więc nie może ich skasować
    if(CER.some(k => (was[k]||'')!==(now[k]||''))) out.ceremonyInfo = now.cerText ? { text:now.cerText, src:now.cerSrc || '', ...(now.cerUntil ? { until:now.cerUntil } : {}) } : null;
    const P = p => [p.src, p.cap, p.alt, p.pos, p.posM, p.use!==false];
    if(!same((a.photos||[]).map(P), (b.photos||[]).map(P))) out.photos = (b.photos||[]).map(p => {
      const old = (raw.photos||[]).find(r => photo(r.src)===p.src), had = (a.photos||[]).find(q => q.src===p.src), o = old ? copy(old) : { src:path(p.src), srcS:path(p.srcS || p.src), w:p.w, h:p.h, pos:p.pos, posM:p.posM, alt:p.alt, cap:p.cap };
      if(had) ['cap', 'alt', 'pos', 'posM'].forEach(k => { if(had[k]!==p[k]) o[k] = p[k]; }); o.use = p.use!==false; return o; });
    const La = listed(a), Lb = listed(b); if(!same(La.map(({ id, ...x }) => x), Lb.map(({ id, ...x }) => x))) out.strengths = Lb.map(x => {
      const had = La.find(y => y.id===x.id), old = had && (raw.strengths||[]).find(r => r.title===had.title), keep = !x.photo && old && old.photo && !had.photo && onCard(b.photos).some(p => path(p.src)===old.photo) ? old.photo : x.photo;   // jedno zdjęcie przy dwóch atutach: kreator pokazuje je przy pierwszym, drugi go nie traci
      return { title:x.title, ...(x.text ? { text:x.text } : {}), ...(keep ? { photo:keep } : {}) }; });
    return out;
  }
  const diff = (raw, out) => { const keys = O().changed(raw, out), has = O().fields(out); return { card:out, keys:keys.filter(k => k in has), clear:keys.filter(k => !(k in has)) }; };
  /* moje zmiany nałożone na nowszą kartę */
  function onto(raw, mine){ const d = diff(raw.old, mine), next = O().mergeCard(raw.next, d), A = (raw.old||{}).address || {}, B = (mine||{}).address || {}; if(!alike(A.country, B.country)){ next.address = { ...next.address, country:B.country }; next.flag = mine.flag; } return next; }

  /* ── zdjęcia od razu na serwer ── */
  async function upload(file, to){
    if(file.size>MAX) return { ok:false, code:'too_large', msg:'To zdjęcie ma więcej niż 15 MB. Zmniejsz je i wgraj jeszcze raz.' };
    const r = await W.AWApi.uploadPhoto(file, to); if(r.code==='auth') W.AufgussAuth.openLogin('login'); return r.ok ? { ok:true, src:photo(r.src), srcS:photo(r.srcS || r.src), w:r.w, h:r.h, ...(r.warn ? { warn:r.warn } : {}) } : r;
  }

  /* ── wspólne dla obu trybów ── */
  function common(){
    Object.assign(S.LIMITS, { strengths:5, cardPhotos:20 });
    /* komplet karty: te same punkty, co w data/check-venue-complete.js, bez tych, których właściciel nie wpisuje (lifehack, źródła) */
    S.missing = s => { const c = s.card, v = k => S.getField(s, k), no = k => { const x = v(k); return x==null || x==='' || (Array.isArray(x) && !x.length); }, few = (L, n) => L.length<n;
      return ['name', 'country', 'city', 'geo', 'strengths', 'photos', 'lead', 'about', 'hours', 'price', 'f.ceremonies', 'website', 'plan'].filter(k => (k==='strengths' ? few(c.strengths, 3) : k==='photos' ? few(onCard(c.photos), 3) : k==='f.ceremonies' ? !Object.keys(c.f||{}).length : k==='plan' ? !c.plan && !s.cerText : no(k))); };
    S.startImport = () => Promise.resolve(null);   // czytanie stron jest na start wyłączone
  }
  const T = { mode:'', busy:0, state:() => ({ busy:T.busy>0, dirty:false }) };

  /* ───────── poprawianie własnej karty ───────── */
  function edit(L, o){
    let raw = copy(L.card), was = null; const ID = 'edit', all = Object.fromEntries(S.SECTIONS.map(x => [x.id, true])), now = () => S.get(ID);
    const model = c => ({ ...fromCard(c), ownerKey:'edit', type:'claim', venueId:L.portalId, status:'draft', step:4, stepMax:5, reviewed:all, fields:marks(c, () => 'owner'), geoStart:c.geo ? { ...c.geo, source:'portal' } : null });
    common(); X.away({ key:'edit', write:() => {}, upload:f => upload(f, { venueId:L.venueId }), problem:() => null });
    const load = (c, keep) => { raw = copy(L.card); was = X.clean(model(raw), ID); X.load({ ...model(c), ...(keep||{}) }, ID); };
    const out = () => { const n = now(), c = toCard(raw, was, n); if(Array.isArray(c.photos)) c.photos = onCard(c.photos); return c; };
    const job = () => { const d = diff(raw, out()); return d.keys.length || d.clear.length ? d : null; };
    /* to, co ktoś zmienił w trakcie zapisu albo przed cudzą zmianą, zostaje na ekranie */
    let sent = null; const settle = () => { const n = now(), mine = toCard(sent.card, sent.sub, n), late = diff(sent.card, mine); load(late.keys.length || late.clear.length ? onto({ old:sent.card, next:L.card }, mine) : L.card, { photoRights:false, photoConsent:false }); sent = null; };
    const fresh = force => { const n = now(), mine = out(); load(force ? L.card : onto({ old:raw, next:L.card }, mine), force ? {} : { photoRights:n.photoRights, photoConsent:n.photoConsent, pinFarOk:n.pinFarOk }); if(o.onStale) o.onStale(force); };
    load(raw); L.onCard(fresh); L.dirty(() => !!job());
    Object.assign(T, { mode:'edit', id:ID, state:() => ({ busy:T.busy>0, dirty:!!job() }), job, settle, fresh, send:() => { const d = job(); if(d) sent = { card:d.card, sub:now() }; return d; }, newPhotos:() => { const old = new Set((raw.photos||[]).map(p => photo(p.src))); return onCard(now().card.photos).filter(p => !old.has(p.src)).length; } });
    S.fixState = () => null; return ID;
  }

  /* ───────── szkice: nowy obiekt i przejęcie ───────── */
  function drafts(o){
    const Api = W.AWApi.submission, me = o.me, R = {}, was = {}, timer = {}, run = {}, ids = {}, portal = {}; let trouble = null, retry = 0;
    const orig = { options:S.verifyOptions, validate:S.validate, save:S.save }, tell = () => { if(o.onState) o.onState(); };
    const problem = p => { trouble = p; clearTimeout(retry); if(p && p.code==='offline') retry = setTimeout(() => flushAll(), RETRY); tell(); };

    function fromRow(r){
      const i = r.input || {}, F = r.field_sources || {}, claim = r.kind==='claim', src = k => ((F[k]||{}).source==='portal' || (!F[k] && claim) ? 'portal' : 'owner'), start = r.geo_start || (claim && (r.card||{}).geo ? { ...r.card.geo, source:'portal' } : null), geo = (r.card||{}).geo;
      const v = r.verification_status==='confirmed' || (r.verification_status!=='none' && !i.manual) ? { method:r.verification_method, status:r.verification_status, detail:r.verification_detail || '' } : i.manual ? { method:'manual', status:'manual' } : null, fields = marks(r.card || {}, src); Object.keys(F).forEach(k => { if(F[k] && F[k].cleared) fields[k] = { source:'owner', cleared:true }; });
      const base = fromCard(r.card || {}), step = Math.min(5, Math.max(1, r.step || 1));
      return { ...base, ownerKey:'u:'+me.uid, type:r.kind, venueId:(r.venue||{}).portal_id ?? portal[r.venue_id] ?? null, status:r.status==='importing' ? 'draft' : r.status, owner:{ name:r.contact_name || '', email:r.contact_email || '', role:r.submitter_role }, input:i, createdAt:r.created_at, updatedAt:r.updated_at, submittedAt:r.submitted_at, expiresAt:r.expires_at, step, stepMax:step,
        fields, reviewed:r.reviewed || {}, geoStart:start, pinMovedM:start && geo ? S.distance(start, geo) || 0 : 0, pinFarOk:!!i.pinFarOk, photoRights:r.photo_rights, photoConsent:r.photo_consent, duplicateAnswers:i.other || {}, verification:v, manual:{ phone:r.contact_phone || '' }, decision:['changes', 'rejected', 'approved'].includes(r.status) ? { by:'Administrator', at:r.decided_at, result:r.status, note:r.decision_note } : null };
    }
    const load = r => { if(r.venue && r.venue_id!=null) portal[r.venue_id] = r.venue.portal_id; const { ok, ...row } = r; R[r.id] = { ...R[r.id], ...row }; was[r.id] = X.load(fromRow(R[r.id]), r.id); return was[r.id]; };
    async function again(id){ const r = await Api.get(id); if(r.ok) load(r); return r; }

    /* kolumny, które różnią się od wiersza w bazie */
    async function patch(id, s){
      const r = R[id], i = { ...(r.input||{}), website:s.input.website, facebook:s.input.facebook, instagram:s.input.instagram, name:s.input.name, city:s.input.city, offline:s.input.offline }, flag = (k, on) => { if(on) i[k] = true; else delete i[k]; }; flag('offline', s.input.offline); flag('pinFarOk', s.pinFarOk); flag('manual', s.verification.status==='manual'); i.other = s.duplicateAnswers;
      const answers = {}; for(const k of Object.keys(s.duplicateAnswers)){ if(!(k in ids)){ const v = await Api.venue(k); if(v.ok) ids[k] = v.id; else if(v.code==='gone') ids[k] = null; } if(ids[k]) answers[ids[k]] = s.duplicateAnswers[k]; }
      const next = { step:Math.max(s.stepMax || 1, s.step || 1, r.step || 1), contact_name:s.owner.name || null, contact_email:s.owner.email || null, contact_phone:s.manual.phone || null, input:i, card:toCard(r.card, was[id], s), reviewed:s.reviewed, geo_start:s.geoStart, duplicate_answers:answers, photo_rights:s.photoRights, photo_consent:s.photoConsent };
      return Object.fromEntries(Object.entries(next).filter(([k, v]) => !alike(v, r[k])));
    }
    async function once(id, round=0){
      if(!R[id] || !S.get(id)) return { ok:true }; const s = S.get(id); if(!S.canEdit(s)) return { ok:true }; const p = await patch(id, s); if(!Object.keys(p).length){ if(trouble) problem(null); return { ok:true }; }
      const r = await Api.update(id, p, R[id].updated_at);
      if(r.ok){ const { ok, ...row } = r; R[id] = { ...R[id], ...row }; was[id] = s; const v = fromRow(R[id]).verification, w = (S.get(id)||{}).verification || {}; if(['sent', 'confirmed'].includes(w.status) && (v||{}).status!==w.status){ put(id, { verification:v, status:R[id].status }); if(o.onStale) o.onStale(id, 'verification'); } if(trouble) problem(null); return { ok:true }; }
      if(r.code==='gone' && round<3){   // szkic zmienił się na innym urządzeniu: moje zmiany nakładamy na nowszy
        const f = await Api.get(id); if(f.ok && f.updated_at!==R[id].updated_at){ const mine = { ...S.get(id) }, own = await patch(id, mine), old = R[id].card; load(f); if(S.canEdit(S.get(id))){ const { card, ...cols } = own, m = fromRow({ ...R[id], ...cols, input:own.input ? { ...f.input, ...own.input } : f.input, card:card ? onto({ old, next:f.card }, card) : f.card }); X.load({ ...m, step:mine.step, stepMax:Math.max(mine.stepMax||1, m.stepMax) }, id); } if(o.onStale) o.onStale(id, 'other'); return once(id, round+1); }
        if(f.ok || f.code!=='gone') return bad(f.ok ? r : f); X.drop(id); delete R[id]; if(o.onStale) o.onStale(id, 'gone'); return { ok:false, code:'gone', msg:'Tego szkicu już nie ma.' };
      }
      return bad(r);
    }
    function bad(r){ if(r.code==='auth') W.AufgussAuth.openLogin('login'); problem({ code:r.code, msg:r.code==='offline' ? 'Nie ma połączenia, więc ostatnie zmiany nie są jeszcze zapisane. Nie zamykaj tej strony.' : r.code==='auth' ? 'Sesja wygasła. Zaloguj się ponownie, żeby zapisać ostatnie zmiany.' : `Nie udało się zapisać ostatnich zmian. ${r.msg}` }); return r; }
    const put = (id, part) => { const s = { ...S.get(id), ...part }; X.load(s, id); };
    function flush(id){ clearTimeout(timer[id]); delete timer[id]; T.busy++; tell(); const job = (run[id] || Promise.resolve()).then(() => once(id)).catch(e => { console.error(e); return bad({ ok:false, code:'other', msg:'Coś poszło nie tak. Spróbuj jeszcze raz.' }); }); run[id] = job; job.then(() => { T.busy--; if(run[id]===job) delete run[id]; tell(); }); return job; }
    const flushAll = () => Promise.all(Object.keys(R).filter(id => timer[id] || trouble).map(flush));

    common(); o.subs.forEach(r => { if(r.venue && r.venue_id!=null) portal[r.venue_id] = r.venue.portal_id; });
    X.away({ key:'u:'+me.uid, upload:(f, id) => upload(f, { submissionId:id }), problem:() => trouble, write:items => { Object.keys(items).forEach(id => { if(!R[id] || same(items[id], was[id])) return; clearTimeout(timer[id]); timer[id] = setTimeout(() => flush(id), DELAY); }); } });
    o.subs.forEach(load); W.document.addEventListener('visibilitychange', () => { if(W.document.visibilityState==='hidden') flushAll(); });
    const unsaved = () => !!(trouble || T.busy || Object.keys(timer).length);

    S.create = async d => {
      const claim = d.type==='claim', i = d.input || {}; let v = null; if(claim){ v = await Api.venue(d.venueId); if(!v.ok) throw fail(v.code, v.code==='gone' ? 'Nie znaleźliśmy tego obiektu na mapie. Odśwież stronę i wybierz go jeszcze raz.' : v.msg); }
      let row = { kind:claim ? 'claim' : 'new', submitter_role:(d.owner||{}).role==='staff' ? 'staff' : 'owner', contact_name:(d.owner||{}).name || me.name || null, contact_email:(d.owner||{}).email || me.email || null, step:2, input:i };
      if(claim) row = { ...row, venue_id:v.id, input:{} };
      else { const s = X.clean({ card:{ name:i.name, address:{ city:i.city }, website:i.website, fb:i.facebook, ig:i.instagram, lang:'pl' }, input:i, type:'new' }, 'nowy'), c = s.card; row.card = O().canon({ name:c.name, address:c.address, website:c.website, fb:c.fb, ig:c.ig, lang:c.lang }) || {}; }
      let r = await Api.create(row);
      if(r.ok){ load({ ...r, venue:claim ? { portal_id:v.portal_id, name:v.name } : null }); if(claim && (r.card||{}).geo) S.save(r.id, { geoStart:{ ...r.card.geo, source:'portal' } }); return S.get(r.id); }
      if(r.code==='auth') W.AufgussAuth.openLogin('login'); if(r.code==='dup' || r.hint==='draft_limit'){ const all = await Api.mine(); if(all.ok) all.rows.forEach(x => { if(!R[x.id]) load(x); }); const hit = claim && Object.values(R).find(x => x.kind==='claim' && x.venue_id===v.id && !['approved', 'rejected', 'expired'].includes(x.status)); if(r.code==='dup' && hit) throw fail('dup', r.msg, { existing:hit.id }); }
      throw fail(r.hint || r.code, r.msg);
    };
    S.remove = async id => { clearTimeout(timer[id]); delete timer[id]; await run[id]; const r = await Api.remove(id); if(!r.ok && r.code!=='gone') throw fail(r.code, r.msg); X.drop(id); delete R[id]; delete was[id]; if(trouble) problem(null); return true; };
    S.reopen = async id => { const r = await Api.reopen(id); if(!r.ok) throw fail(r.code, r.msg); const f = await again(id); if(!f.ok) throw fail(f.code, f.msg); return S.get(id); };

    /* ── potwierdzenie: kod i wysłanie należą do serwera ── */
    S.DEMO_CODE_NOTE = 'Kod jest ważny 24 godziny. Nie widzisz wiadomości? Sprawdź folder ze spamem.';
    S.verifyOptions = s => {
      const x = copy(s), claim = s.type==='claim'; x.owner.email = me.email; if(claim && s.card.website && (s.fields.website||{}).source==='portal') x.before = { website:s.card.website };
      return orig.options(x).filter(w => w.method!=='facebook').map(w => { const c = { ...w, why:w.why.replace(/^Twój e-mail/, 'E-mail Twojego konta') }; if(w.method==='contact_code' && !w.available){ if(!claim) c.why = 'Ten sposób działa dla obiektów, które są już na mapie.'; else if(!/^(Podana strona|Nie znaleźliśmy)/.test(w.why)) Object.assign(c, { available:true, why:'Jeśli znamy adres kontaktowy obiektu, wyślemy na niego kod.' }); } return c; });
    };
    S.validate = s => { const x = copy(s), today = new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0, 10); if(!x.owner.email) x.owner.email = me.email; const E = orig.validate(x).filter(e => !(e.field==='verification' && x.verification.status==='confirmed'));
      if(s.cerText && !/^https:\/\/[^\s"<>/]+\.[^\s"<>]+$/i.test(s.cerSrc||'')) E.push({ field:'cerSrc', msg:'Podaj adres strony z godzinami ceremonii. Musi zaczynać się od https://.' }); if(s.cerText && s.cerUntil && s.cerUntil<today) E.push({ field:'cerUntil', msg:'Ta data już minęła, więc goście nie zobaczą tekstu. Wybierz późniejszą albo ją usuń.' }); return E; };
    S.fixState = s => (S.canEdit(s) && (s.decision||{}).result==='changes' ? { items:[], left:[], any:true, ready:true } : null);   // baza przechowuje samą wiadomość od administratora, bez listy pól
    S.startVerification = async (id, method) => {
      if(method==='manual'){ S.save(id, {}); put(id, { verification:{ method, status:'manual', detail:'' } }); flush(id); return { ok:true, msg:'Administrator sprawdzi zgłoszenie po jego wysłaniu.' }; }
      const f = await flush(id); if(!f.ok) return f; const r = await Api.requestCode(id, method); if(!r.ok){ if(r.code==='auth') W.AufgussAuth.openLogin('login'); return r; } const g = await again(id); return g.ok ? { ok:true, msg:`Kod wysłaliśmy na adres ${R[id].verification_detail || r.masked || ''}.`, masked:r.masked } : g;
    };
    S.confirmCode = async (id, code) => { const f = await flush(id); if(!f.ok) return f; const r = await Api.confirmCode(id, code); if(!r.ok) return r; const g = await again(id); return g.ok ? { ok:true, msg:r.msg || 'Potwierdzone. Możesz wysłać zgłoszenie.' } : g; };
    S.submit = async id => {
      const s = S.get(id), E = S.validate(s); if(E.length) return { ok:false, errors:E }; const f = await flush(id); if(!f.ok) return { ok:false, errors:[{ field:'status', msg:f.msg }] };
      const r = await Api.submit(id, S.get(id).verification.status==='manual'); if(r.ok || (r.errors||[]).some(e => e.field==='status')){ const g = await again(id); if(r.ok || (g.ok && g.status==='pending')) return { ok:true, errors:[] }; } return { ok:false, errors:(r.errors||[]).length ? r.errors : [{ field:'status', msg:r.msg }] };
    };
    S.save = (id, p) => { if(p && p.verification && p.verification.status==='none'){ const { verification, ...rest } = p; if(Object.keys(rest).length) orig.save(id, rest); put(id, { verification:{ method:null, status:'none', detail:'' } }); return S.get(id); } return orig.save(id, p); };   // „wybierz inny sposób” dotyczy tylko ekranu: wysłany kod dalej jest ważny
    Object.assign(T, { mode:'draft', state:() => ({ busy:T.busy>0, dirty:unsaved() }), flush, retry:flushAll, unsaved });
  }

  W.AWSubLive = Object.assign(T, { edit, drafts, photo, _:{ fromCard, toCard } });
})();
