/* aufguss.world: program brany wprost ze strony obiektu (ekran właściciela) i jedno miejsce „Skąd portal bierze wydarzenia”.
   Właściciel wskazuje adres, ogląda, co odczytaliśmy, i daje zgodę. Dalej portal sprawdza stronę sam.
   Wymaga: assets/aw-ics.js, assets/aw-program-diff.js (porównanie, hamulce, treść zgody). Style: aw.css (.aw-cal…) i aw-program-source.css.

   AWProgramSource.hub(element, { venueId, name, onChange })      trzy sposoby obok siebie: wpisuję sam, plik albo kalendarz, moja strona.
                                                                  Te same ustawienia co AWCalendarImport.mount, więc wystarczy podmienić wywołanie.
                                                                  Adres strony: ?source=sam|plik|strona otwiera wskazany sposób.
   AWProgramSource.mount(element, { venueId, name, onChange })    sam ekran „Program z Twojej strony”
   AWProgramSource.wizard(element, { draft, website })            kreator: zapamiętuje adres, zgodę właściciel daje dopiero w panelu
   AWProgramSource.card(element, { venueId })                     karta na stronie integracji
   AWProgramSource.status({ venueId })                            { connected, shown, waiting, hold, stale, todo }
   AWProgramSource.register()                                     dopisuje program do AUFGUSS_PROGRAMS (kształt: data/venue-program-data.js), przed AWProgram.
                                                                  Zastępuje program spisany przez nas, a gdy obiekt go zdjął, usuwa też jego wydarzenia

   Dane pokazowe leżą w localStorage (aw_program_v1), docelowo w tabelach z supabase/migrations/0012_program_sources.sql: te same zasady i słowa.
   Przykład (program Saunowego Stawu z AUFGUSS_PROGRAMS) widać tylko w panelu: na kartę obiektu nie trafia nigdy.
   Adresu z tajnym kluczem nie zapisujemy: żyje tylko w pamięci tej strony. */
(function(){
  'use strict';
  const W = window, KEY = 'aw_program_v1', HERE = (document.currentScript||{}).src || '';
  const config = { server:'http://127.0.0.1:8130', healthTimeoutMs:1500, readTimeoutMs:100000, checkEveryMs:300000, addresses:3, help:3, sampleVenue:2 };
  const A = () => W.AW, D = () => W.AWProgramDiff, Ics = () => W.AWIcs;
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x), list = v => Array.isArray(v) ? v : [];
  const str = (s, n) => typeof s==='string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '', cut = (s, n) => typeof s==='string' && s ? s.slice(0, n) : null;
  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const same = (a, b) => a!=null && b!=null && String(a)===String(b), E = (code, text, help) => Object.assign(new Error(text), { code, text, help:!!help });
  const form = (n, one, few, many) => n===1 ? one : n%10>1 && n%10<5 && (n%100<12 || n%100>14) ? few : many, terms = n => `${n} ${form(n, 'termin', 'terminy', 'terminów')}`;
  const cap = t => t.charAt(0).toUpperCase()+t.slice(1);
  const objById = id => id==null ? null : (W.AUFGUSS_OBJECTS||[]).find(o=>same(o.id, id)) || null;

  /* ═════════ daty ═════════ */
  const pad = n => String(n).padStart(2, '0'), dayOf = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`, today = () => dayOf(new Date());
  const shiftDay = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0, 10); };
  const WEEK = ['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'], weekday = iso => WEEK[new Date(`${iso}T12:00:00Z`).getUTCDay()];
  const MONTHS = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const dayText = (iso, year=true) => `${+iso.slice(8, 10)} ${MONTHS[+iso.slice(5, 7)-1]}${year ? ' '+iso.slice(0, 4) : ''}`;
  const okDay = s => typeof s==='string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s), okTime = s => typeof s==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : null;
  const okAt = s => typeof s==='string' && s.length<40 && !isNaN(Date.parse(s)) ? s : null;
  function stamp(iso){ if(!okAt(iso)) return ''; if(okDay(iso)) return dayText(iso); const t = new Date(iso), d = dayOf(t), h = `${t.getHours()}:${pad(t.getMinutes())}`; return d===today() ? `dziś o ${h}` : d===shiftDay(today(), -1) ? `wczoraj o ${h}` : `${dayText(d)}, ${h}`; }
  const lastDay = it => it.end || it.date, ahead = it => { const n = new Date(); return D().stillOn(it, today(), `${pad(n.getHours())}:${pad(n.getMinutes())}`); };
  const byTime = (a, b) => a.date.localeCompare(b.date) || String(a.from||'').localeCompare(String(b.from||'')) || String(a.key).localeCompare(String(b.key));

  /* ═════════ magazyn w tej przeglądarce: wszystko, co z niego czytamy, sprawdzamy od nowa ═════════ */
  const num = n => typeof n==='number' && isFinite(n) && n>=0 ? n : null, texts = (L, n, len) => list(L).map(x=>str(x, len||200)).filter(Boolean).slice(0, n), SCOPE = ['prices','texts','hosts'];
  const cleanPrice = p => isObj(p) && num(p.min)!=null ? { min:p.min, max:num(p.max)!=null && p.max>=p.min ? p.max : p.min, currency:/^[A-Z]{3}$/.test(p.currency) ? p.currency : 'PLN' } : null;
  const cleanBlock = b => ({ from:okTime(b.from), to:okTime(b.to), title:str(b.title, 200), price:num(b.price), soldOut:!!b.soldOut, times:list(b.times).filter(okTime).length ? list(b.times).filter(okTime).slice(0, 40) : null, ...(okTime(b.split) ? { split:b.split } : {}), ...(b.zero===true ? { zero:true } : {}) });
  function cleanItem(x){
    if(!isObj(x) || !cut(x.key, 300) || !okDay(x.date)) return null;
    return { key:x.key.slice(0, 300), date:x.date, end:okDay(x.end) && x.end>=x.date ? x.end : x.date, from:okTime(x.from), to:okTime(x.to), title:str(x.title, 300), text:cut(x.text, 4000), hosts:texts(x.hosts, 30, 120), price:cleanPrice(x.price),
      blocks:list(x.blocks).filter(isObj).map(cleanBlock).slice(0, 40), extras:list(x.extras).filter(isObj).map(e=>({ title:str(e.title, 200), price:num(e.price) })).slice(0, 40), labels:texts(x.labels, 10, 60), url:/^https?:\/\/\S+$/i.test(x.url||'') ? x.url.slice(0, 600) : null,
      soldOut:!!x.soldOut, cancelled:!!x.cancelled, closed:!!x.closed, doubt:cut(x.doubt, 40), names:texts(x.names, 8, 20), ...(x.person ? { person:true } : {}), ...(x.maybe ? { maybe:true } : {}), detail:x.detail!==false, ...(cut(x.stamp, 100) ? { stamp:x.stamp.slice(0, 100) } : {}) };
  }
  const cleanItems = L => { const K = new Set(); return list(L).map(cleanItem).filter(x=>x && !K.has(x.key) && K.add(x.key)).slice(0, 500); };
  function cleanEdits(o){ const r = {}; if(isObj(o)) Object.keys(o).slice(0, 500).forEach(k=>{ const e = o[k], x = {}; if(!isObj(e)) return;
    if(str(e.title, 200)) x.title = str(e.title, 200); if(cut(e.text, 2000)) x.text = e.text.slice(0, 2000); if(okTime(e.from)) x.from = e.from; if(okTime(e.to)) x.to = e.to; if(cleanPrice(e.price)) x.price = cleanPrice(e.price); if(texts(e.hosts, 30, 120).length) x.hosts = texts(e.hosts, 30, 120); if(e.hidden) x.hidden = true;
    if(Object.keys(x).length) r[k] = x; }); return r; }
  const cleanMarks = L => list(L).filter(m=>isObj(m) && cut(m.key, 300) && okDay(m.date)).map(m=>({ key:m.key.slice(0, 300), date:m.date, title:str(m.title, 300) })).slice(-200);
  const cleanWait = w => { const item = isObj(w) && cleanItem(w.item); return item && ['added','changed','gone'].includes(w.kind) ? { key:cut(w.key, 300) || item.key, kind:w.kind, item, before:cleanItem(w.before), lines:texts(w.lines, 20, 400), why:str(w.why, 20) || 'ask', text:str(w.text, 300), needsTitle:!!w.needsTitle } : null; };
  const cleanConsent = c => isObj(c) && okAt(c.at) && c.venueId!=null ? { venueId:String(c.venueId), source:str(c.source, 40), action:c.action==='withdrawn' ? 'withdrawn' : 'given', at:c.at, by:str(c.by, 120), version:str(c.version, 20), shown:str(c.shown, 200), scope:list(c.scope).filter(k=>SCOPE.includes(k)), hosts:!!c.hosts, ...(c.keep!=null ? { keep:!!c.keep } : {}), ...(c.show ? { show:true } : {}) } : null;
  function cleanSource(s){
    if(!isObj(s) || !str(s.id, 40) || s.venueId==null || !['address','sample'].includes(s.kind)) return null; const S = isObj(s.source) ? s.source : {}, H = D().HOLD, hold = list(s.hold).filter(h=>isObj(h) && Object.prototype.hasOwnProperty.call(H, h.code)).map(h=>({ code:h.code, text:H[h.code], ...(num(h.count)!=null ? { count:h.count, of:num(h.of) } : {}) }));
    return { id:str(s.id, 40), venueId:String(s.venueId), kind:s.kind, url:/^https?:\/\/\S+$/i.test(s.url||'') ? s.url.slice(0, 1000) : '', shown:str(s.shown, 200), host:str(s.host, 200), nextHost:str(s.nextHost, 200), source:{ kind:str(S.kind, 40), label:str(S.label, 100), name:str(S.name, 200) }, state:s.state==='waiting' ? 'waiting' : 'ok',
      scope:list(s.scope).filter(k=>SCOPE.includes(k)), was:Array.isArray(s.was) ? s.was.filter(k=>SCOPE.includes(k)) : null, mode:s.mode==='ask' ? 'ask' : 'auto', rising:!!s.rising, suggest:num(s.suggest)||0, noHint:!!s.noHint, marks:cleanMarks(s.marks), items:cleanItems(s.items), waiting:list(s.waiting).map(cleanWait).filter(Boolean), hold, edits:cleanEdits(s.edits), skip:texts(s.skip, 600, 400),
      since:okAt(s.since), checkedAt:okAt(s.checkedAt), okAt:okAt(s.okAt), pricesAt:okAt(s.pricesAt), goneOkAt:okAt(s.goneOkAt), error:isObj(s.error) && str(s.error.text, 500) ? { text:str(s.error.text, 500), help:!!s.error.help } : null, seen:isObj(s.seen) ? s.seen : null, step:num(s.step)||1, notes:texts(s.notes, 10, 300),
      log:list(s.log).filter(x=>isObj(x) && okAt(x.at)).map(x=>({ at:x.at, kind:['added','changed','cancelled','missing'].includes(x.kind) ? x.kind : 'changed', title:str(x.title, 300), day:okDay(x.day) ? x.day : null, text:str(x.text, 600) })).slice(0, 80) };
  }
  const cleanKept = k => isObj(k) && k.venueId!=null && okAt(k.at) ? { id:str(k.id, 40), venueId:String(k.venueId), host:str(k.host, 200), shown:str(k.shown, 200), at:k.at, okAt:okAt(k.okAt), pricesAt:okAt(k.pricesAt), rising:!!k.rising, sample:!!k.sample, scope:list(k.scope).filter(x=>SCOPE.includes(x)), items:cleanItems(k.items) } : null;
  const EMPTY = () => ({ v:1, sources:[], consents:[], kept:[], help:[], wishes:{}, off:{} });
  let cache = null, cacheRaw;
  function load(){
    let raw = null; try{ raw = W.localStorage.getItem(KEY); }catch(e){ /* zablokowany magazyn: działamy bez zapisu */ }
    if(cache && raw===cacheRaw) return cache;
    let x = null; try{ x = JSON.parse(raw); }catch(e){ x = null; } if(!isObj(x)) x = {};
    const st = EMPTY(), wish = isObj(x.wishes) ? x.wishes : {}, gone = isObj(x.off) ? x.off : {}, put = (k, L, f, n) => { st[k] = list(L).map(v=>{ try{ return f(v); }catch(e){ return null; } }).filter(Boolean).slice(0, n); };
    put('sources', x.sources, cleanSource, 60); put('consents', x.consents, cleanConsent, 300); put('kept', x.kept, cleanKept, 60);
    put('help', x.help, h=>isObj(h) && okAt(h.at) && h.venueId!=null ? { venueId:String(h.venueId), at:h.at, shown:str(h.shown, 200), note:str(h.note, 600) } : null, 60);
    Object.keys(wish).slice(0, 60).forEach(k=>{ const w = wish[k]; if(isObj(w) && /^https?:\/\/\S+$/i.test(w.url||'') && okAt(w.at)) st.wishes[k] = { url:w.url.slice(0, 1000), at:w.at }; });
    Object.keys(gone).slice(0, 60).forEach(k=>{ if(/^\d+$/.test(k) && okAt(gone[k])) st.off[k] = gone[k]; });   // obiekty, które zdjęły program spisany przez nas
    cache = st; cacheRaw = raw; return cache;
  }
  function write(fn){
    const st = JSON.parse(JSON.stringify(load())), r = fn(st);
    try{ W.localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){ throw E('storage', 'Przeglądarka nie zapisała programu, bo skończyło się w niej miejsce albo zapis jest zablokowany.'); }
    emit('self'); return r;
  }
  const subs = new Set(), emit = src => subs.forEach(f=>f(src));
  W.addEventListener('storage', e=>{ if(e.key===KEY || e.key===null) emit('storage'); });
  const own = (st, venueId) => st.sources.filter(s=>same(s.venueId, venueId)), find = (st, id) => st.sources.find(s=>s.id===id) || null;

  /* ═════════ adres ═════════ */
  const GOOGLE = /^(?:(?:calendar|docs|sheets|drive|forms|script)\.google\.com|forms\.gle|calendar\.app\.google)$/, FACEBOOK = /(?:^|\.)(?:facebook\.com|fb\.com|fb\.me|fb\.watch|instagram\.com)$/;
  const bare = h => String(h||'').toLowerCase().replace(/^www\./, '');
  const GOOGLE_NO = 'Google nie pozwala innym programom czytać swoich arkuszy, dokumentów ani kalendarzy spod adresu, więc na razie to nie działa. Kalendarz pobierz jako plik i wgraj w „Plik albo kalendarz”. Zamiast arkusza wskaż stronę, na której są te same terminy. Grafik prowadzących dodasz osobno, w planie ceremonii.';
  const FACEBOOK_NO = 'Facebooka i Instagrama jeszcze nie czytamy, to będzie wkrótce. Wskaż stronę obiektu, na której są te same terminy.';
  function parseAddress(text){                                                 // { url } albo { error }: Google i Facebook rozpoznajemy bez łączenia się z siecią
    let t = String(text||'').trim(); if(!t) return { error:'Wklej adres strony, na której podajesz program.' };
    if(/^webcals?:/i.test(t)) t = t.replace(/^webcals?:/i, 'https:'); if(!/^[a-z][a-z\d+.-]*:/i.test(t) || /^[\w.-]+\.[a-z]{2,}:\d/i.test(t)) t = `https://${t}`;
    let u; try{ u = new URL(t); }catch(e){ u = null; } const bad = { error:'To nie wygląda na adres strony. Otwórz stronę z programem i skopiuj adres z paska przeglądarki.' };
    if(!u || !/^https?:$/.test(u.protocol) || u.username || u.password || /\s/.test(t)) return bad; const h = bare(u.hostname); if(!/\./.test(h) && !(h==='localhost' && isLocal())) return bad;
    if(GOOGLE.test(h) || (/^google\.[a-z.]{2,6}$/.test(h) && /^\/(?:calendar|sheets|docs)/.test(u.pathname))) return { error:GOOGLE_NO }; if(FACEBOOK.test(h)) return { error:FACEBOOK_NO };
    if(/\.pdf$/i.test(u.pathname)) return { error:'Plików PDF jeszcze nie czytamy. Wskaż zwykłą stronę z listą terminów.' };
    u.hash = ''; return { url:u.href };
  }
  const secret = url => { let u; try{ u = new URL(url); }catch(e){ return true; } return /\.ics$/i.test(u.pathname) || /[?&](?:key|token|secret|auth|sig|hash|pass\w*|access\w*)=/i.test(u.search) || [...u.pathname.split('/'), ...u.searchParams.values()].some(x=>x.length>24 && /\d/.test(x) && /[a-z]/i.test(x) && !/-/.test(x)); };
  const shownOf = url => { if(secret(url)) return Ics().maskAddress(url); const u = new URL(url); let p = u.pathname; try{ p = decodeURIComponent(p); }catch(e){} p = p.replace(/\/$/, ''); return `${bare(u.hostname)}${p.length>80 ? p.slice(0, 79)+'…' : p}`; };
  function ownDomain(url, venueId){                                            // adres w domenie strony obiektu; inny potwierdza administrator portalu
    const o = objById(venueId), S = W.AWSub && W.AWSub._, reg = h => S && S.registrable ? S.registrable(h) : h.split('.').slice(-2).join('.'); let a, b; try{ a = bare(new URL(url).hostname); b = bare(new URL(o.website).hostname); }catch(e){ return false; }
    if(FACEBOOK.test(b)) return false; const shared = S && S.siteKind ? ['platform','builder'].includes(S.siteKind(o.website, { skipIds:[venueId] }).kind) : false; return shared ? a===b : reg(a)===reg(b);
  }

  /* ═════════ program, który czyta strony (importer/server.js) ═════════ */
  const isLocal = () => ['localhost','127.0.0.1','[::1]'].includes((W.location||{}).hostname);
  async function call(path, opts, ms, stop){
    const k = new AbortController(), t = setTimeout(()=>k.abort(), ms); if(stop) stop.addEventListener('abort', ()=>k.abort());
    try{ const r = await W.fetch(config.server+path, { ...opts, signal:k.signal, referrerPolicy:'no-referrer', credentials:'omit' }); return { ok:r.ok, status:r.status, data:await r.json().catch(()=>null) }; }
    catch(e){ return { ok:false, status:0, data:null }; } finally { clearTimeout(t); }
  }
  // z opublikowanej strony nie pytamy programu na tym komputerze: przeglądarka pokazałaby gościowi okno o dostęp do sieci lokalnej
  async function serverReady(){ if(!config.server || typeof W.fetch!=='function' || (/\/\/(localhost|127\.0\.0\.1)/.test(config.server) && !isLocal())) return false; const r = await call('/health', {}, config.healthTimeoutMs); return !!(r.ok && r.data && r.data.ok); }
  const OFFLINE = 'W wersji pokazowej nie odczytujemy stron na żywo.';
  async function readAddress(url, { tz, seen, known }={}, stop){
    if(!await serverReady()) throw E('offline', OFFLINE);
    const r = await call('/program/read', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ url, ...(tz ? { tz } : {}), ...(seen ? { seen } : {}), ...(known && Object.keys(known).length ? { known } : {}) }) }, config.readTimeoutMs, stop);
    if(r.ok && isObj(r.data) && (r.data.unchanged || Array.isArray(r.data.items))) return cleanRead(r.data);
    if(!r.status) throw E('offline', OFFLINE); const x = isObj(r.data) ? r.data : {}; throw E(str(x.code, 40) || 'failed', str(x.error, 500) || 'Nie udało się odczytać tej strony. Spróbuj za kilka minut.', x.help || !x.error);
  }
  function cleanRead(r){ const S = isObj(r.source) ? r.source : {}; return { unchanged:!!r.unchanged, source:{ kind:str(S.kind, 40), label:str(S.label, 100), name:str(S.name, 200), host:str(S.host, 200), shown:str(S.shown, 200) }, items:cleanItems(r.items), from:okDay(r.from) ? r.from : null, to:okDay(r.to) ? r.to : null,
    partial:!!r.partial, noPrices:!!r.noPrices, unsure:list(r.unsure).filter(k=>typeof k==='string').slice(0, 500), notes:list(r.warnings).filter(isObj).map(w=>str(w.text, 300)).filter(Boolean).slice(0, 10), seen:isObj(r.seen) ? r.seen : null, readAt:okAt(r.readAt) || new Date().toISOString() }; }

  /* ═════════ przykład: prawdziwy program Saunowego Stawu, a kolejne sprawdzenia z wymyślonymi zmianami ═════════ */
  let sampleP = null;                                                           // zanim register() podmieni dane tego obiektu na odczytane z adresu
  const keepSample = () => { const P = (W.AUFGUSS_PROGRAMS||{})[config.sampleVenue]; if(!sampleP && P && !P.owner) sampleP = P; return sampleP; };
  let loading = null;
  const programs = () => keepSample() ? Promise.resolve() : loading || (loading = new Promise((ok, no)=>{ const s = document.createElement('script'); s.src = new URL(`../data/venue-program-data.js${(/\?.*$/.exec(HERE)||[''])[0]}`, HERE || W.location.href).href; s.onload = ok; s.onerror = ()=>{ loading = null; no(E('sample', 'Nie udało się wczytać przykładu. Odśwież stronę i spróbuj jeszcze raz.')); }; document.head.append(s); }));
  const builtIn = venueId => { const P = same(venueId, config.sampleVenue) ? keepSample() : (W.AUFGUSS_PROGRAMS||{})[venueId]; return P && !P.owner && list(P.days).some(d=>d.date>=today()) ? P : null; };   // program, który spisaliśmy sami, zanim obiekt wskazał stronę
  async function readSample(step){
    await programs(); const P = keepSample(); if(!P) throw E('sample', 'Nie udało się wczytać przykładu. Odśwież stronę i spróbuj jeszcze raz.');
    const r = D().fromProgram(P), end = r.items.reduce((m, x)=>x.date>m ? x.date : m, ''), late = Math.ceil((Date.parse(shiftDay(today(), 21))-Date.parse(end))/6048e5);
    let items = cleanItems(r.items), notes = []; if(late>0){ items = items.map(x=>({ ...x, key:x.key.replace(x.date, shiftDay(x.date, late*7)), date:shiftDay(x.date, late*7), end:shiftDay(x.end, late*7) })); notes = [`Daty w przykładzie przesunęliśmy o ${late} ${form(late, 'tydzień', 'tygodnie', 'tygodni')}, żeby było co oglądać.`]; }
    if(step>1){
      const next = items.filter(x=>x.date>today() && !x.closed), N = new Map(next.map((x, i)=>[x.key, i])), bump = p => p==null ? p : p+15, last = L => L.length-1;
      items = items.map(x=>{ const i = N.get(x.key); if(i==null) return x;
        if(i<3) return { ...x, price:x.price && { ...x.price, min:bump(x.price.min), max:bump(x.price.max) }, blocks:x.blocks.map(b=>({ ...b, price:bump(b.price) })) };                                         // bilety podrożały wraz ze sprzedażą
        if(i===4) return { ...x, to:'23:00', blocks:x.blocks.map((b, k)=>k===last(x.blocks) ? { ...b, to:'23:00' } : b) };
        return i===6 ? { ...x, cancelled:true } : x; });
      if(step===3) items = items.filter((x, i)=>i<items.length*.4);                                                                                                                                  // hamulec: strona pokazała tylko część
      const at = next[Math.min(9, last(next))]; if(at) items.push(cleanItem({ key:'przyklad:nowy', date:at.date, from:'12:00', to:'14:00', title:'Urodziny pani Basi', price:null, blocks:[], detail:true }));
    }
    return { unchanged:false, source:{ kind:r.source.kind, label:r.source.label, name:P.name, host:r.source.host, shown:r.source.shown }, items:items.sort(byTime), from:today(), to:null, partial:false, unsure:[], notes, seen:null, readAt:step>1 ? new Date().toISOString() : okAt(P.checked) || today() };
  }

  /* ═════════ zgoda, odczyt, decyzje ═════════ */
  // Właściciel dołożył do zgody ceny, opisy albo prowadzących: uzupełniamy je bez wpisu „zmienione” przy każdym terminie.
  function widen(prev, next, was, scope){
    const N = new Map(next.map(x=>[x.key, x])), d = D();
    return prev.map(p=>{ const n = N.get(p.key); return n && d.sign(d.limit([n], was)[0])===d.sign(p) && !d.compare(null, { items:[n] }, { today:today(), scope }).held.length ? d.limit([n], scope)[0] : p; });
  }
  const marksOf = s => { const M = new Map(s.marks.map(m=>[m.key, m])); s.items.forEach(x=>{ if(s.edits[x.key]) M.set(x.key, { key:x.key, date:x.date, title:x.title }); }); return [...M.values()].filter(m=>m.date>=today() && s.edits[m.key]); };   // ukryte i poprawione terminy: gdy strona poda je pod innym kluczem, nie wracają same
  const lately = s => { const from = Math.max(Date.now()-D().LIMITS.recentDays*864e5, s.goneOkAt ? Date.parse(s.goneOkAt) : 0); return s.log.filter(x=>['missing','cancelled'].includes(x.kind) && Date.parse(x.at)>from && x.day>today()).length; };
  /* Porównanie, hamulce i reguły cen są w aw-program-diff.js, te same, których używa robot. Tu tylko zapisujemy wynik. */
  function sync(s, r, first){
    const d = D(), t = today(), none = { added:0, changed:0, gone:0, waiting:0, hold:false, prices:0 }; s.checkedAt = r.readAt; s.error = null; s.seen = r.seen; if(r.notes.length || !r.unchanged) s.notes = r.notes;
    if(r.unchanged){ if(!s.hold.length){ s.okAt = r.readAt; s.pricesAt = r.readAt; } return none; }
    const rising = s.rising && s.scope.includes('prices'), real = first ? null : { source:{ host:s.host, kind:s.source.kind }, items:s.items }, base = real && s.was ? { ...real, items:widen(real.items, r.items, s.was, s.scope) } : real; s.marks = marksOf(s);
    const diff = d.compare(base, r, { today:t, skip:s.skip, scope:s.scope, rising, marks:s.marks, recent:lately(s) }), hold = diff.hold.length>0;
    const out = d.settle(hold ? real : base, diff, { mode:s.mode, accept:first && !hold ? diff.added.map(x=>x.key) : [], edits:s.edits, today:t }), known = new Set(s.waiting.map(w=>w.key));
    if(!s.rising && !s.noHint && !hold && s.scope.includes('prices') && diff.rises) s.suggest = diff.rises;                         // robot sam podpowiada „ceny zmieniają się w trakcie sprzedaży”
    if(!first){ const by = new Map([...diff.added.map(x=>[x.key, { kind:'added', it:x, text:whenText(x) }]), ...diff.changed.map(c=>[c.key, { kind:'changed', it:c.after, text:c.lines.join('. ') }]), ...diff.gone.map(g=>[g.key, { kind:g.code, it:g.item, text:g.text }])]); note(s, out.applied.map(a=>by.get(a.key)).filter(Boolean), r.readAt); }
    s.items = cleanItems(out.items); s.waiting = out.waiting.map(cleanWait).filter(Boolean); s.hold = diff.hold; s.nextHost = hold ? r.source.host : ''; s.source = { kind:r.source.kind || s.source.kind, label:r.source.label || s.source.label, name:r.source.name || s.source.name };
    if(!hold){ s.okAt = r.readAt; if(!r.noPrices) s.pricesAt = r.readAt; s.was = null; s.host = r.source.host || s.host; }
    const n = k => out.applied.filter(a=>a.kind===k).length; return { added:n('added'), changed:n('changed'), gone:n('gone'), waiting:s.waiting.filter(w=>!known.has(w.key)).length, hold, prices:hold ? 0 : diff.prices };
  }
  const whenText = it => it.closed ? `${weekday(it.date)}${/nieczynn|zamkni/i.test(it.title) ? '' : ', nieczynne'}` : `${lastDay(it)>it.date ? D().daysText(it) : weekday(it.date)}, ${D().hoursText(it)}`;
  function note(s, L, at){ s.log = [...L.map(x=>({ at, kind:x.kind, title:x.it.title || 'Termin bez nazwy', day:x.it.date, text:x.text })), ...s.log].slice(0, 80); }
  /* Nazwy ze strony, której nie wolno pokazać: ma telefon, wygląda na sprawę prywatną albo podaje imię bez zgody na prowadzących. Termin z taką nazwą
     jest na portalu tylko pod nazwą właściciela, więc nie da się jej skasować, a po zawężeniu zgody czeka na nową. */
  const NOT_YOURS = { person:'jest w niej imię i nazwisko, a zgoda nie obejmuje prowadzących', contact:'jest w niej telefon albo e-mail', private:'wygląda na sprawę prywatną', back:'wygląda na sprawę wewnętrzną obiektu', none:'termin nie ma tam nazwy' };
  function badTitle(it){ const p = D().titleProblem(it.title); return it.closed ? (p==='private' || p==='contact' ? p : '') : it.person ? 'person' : p || ''; }
  function askNames(s, lost){                                                         // zwraca, ile terminów zeszło z portalu i czeka na nazwę albo decyzję; lost = właśnie zniknęła zgoda na imiona
    const need = it => it && (it.person || (lost && it.maybe)) && !it.closed && !(s.edits[it.key]||{}).title, out = s.items.filter(need), K = new Set(out.map(x=>x.key)), ask = it => { const why = it.person ? 'person' : 'maybe_person'; return { why, text:D().HELD[why], needsTitle:!!it.person }; };
    s.items = s.items.filter(x=>!K.has(x.key));
    s.waiting = [...s.waiting.filter(w=>!K.has(w.key)).map(w=>w.kind!=='gone' && need(w.item) ? { ...w, ...ask(w.item) } : w), ...out.map(item=>({ key:item.key, kind:'added', item, before:null, lines:[], ...ask(item) }))];
    return { all:out.length, named:out.filter(x=>x.person).length };
  }
  const can = (s, w) => w.why!=='date' && (!w.needsTitle || !!(s.edits[w.key]||{}).title);
  const versionOf = w => w.kind==='gone' ? 'gone' : D().sign(w.item);
  // seen: podpisy wersji, które były na ekranie. Gdy druga karta przeglądarki zapisała w międzyczasie inną wersję, termin zostaje w kolejce.
  function decide(s, keys, yes, whole, seen){                                   // zwraca, ile terminów załatwiliśmy; data do poprawy i termin bez nazwy zostają
    const K = new Set(keys), at = new Date().toISOString(), done = [];
    s.waiting = s.waiting.filter(w=>{ if(!K.has(w.key) || (yes && !can(s, w)) || (seen && seen[w.key]!==versionOf(w))) return true;
      if(!yes) s.skip.push(w.kind==='gone' ? `${w.key}@gone` : `${w.key}@${D().sign(w.item, s.rising)}`);
      else { s.items = s.items.filter(x=>x.key!==w.key); if(w.kind!=='gone') s.items = [...s.items, w.item].sort(byTime); else s.goneOkAt = at; }
      done.push({ kind:w.kind==='gone' ? 'missing' : w.kind, it:{ ...w.item, title:(s.edits[w.key]||{}).title || w.item.title }, text:w.kind==='changed' ? w.lines.join('. ') : w.kind==='gone' ? w.text : whenText(w.item) }); return false; });
    if(yes){ note(s, done, at); if(whole && s.hold.length && !s.waiting.some(w=>w.why==='hold')){ s.hold = []; s.okAt = s.checkedAt; s.host = s.nextHost || s.host; s.nextHost = ''; } }
    s.skip = s.skip.slice(-600); return done.length;
  }
  function who(){ let u = null; try{ u = W.AufgussAuth && W.AufgussAuth.current(); }catch(e){} return u && u.persona!=='guest' && u.loggedIn!==false ? str(u.name || u.email, 120) || 'zalogowana osoba' : 'osoba bez logowania'; }
  const mayConsent = venueId => { const p = W.AWSub && W.AWSub.panel; return !p || typeof p.mine!=='function' || p.mine(Number(venueId)); };
  const consent = (st, s, action, more={}) => st.consents.unshift({ venueId:s.venueId, source:s.id, action, at:new Date().toISOString(), by:who(), version:D().CONSENT.version, shown:s.shown, scope:s.scope.slice(), hosts:s.scope.includes('hosts'), ...(s.kind==='sample' || !mayConsent(s.venueId) ? { show:true } : {}), ...more });

  function status(q){
    const every = own(load(), (q||{}).venueId), real = every.filter(s=>s.kind==='address'), L = real.length ? real : every, shown = L.reduce((n, s)=>n+published(s).length, 0), hold = L.filter(s=>s.hold.length).length, waiting = L.reduce((n, s)=>n+s.waiting.filter(w=>!(s.hold.length && w.why==='hold')).length, 0);
    return { connected:L.length>0, sample:L.length>0 && !real.length, shown, waiting, hold, pending:real.some(s=>s.state==='waiting'), stale:real.some(s=>s.state==='ok' && D().freshness(s.okAt).stale), todo:waiting+hold };
  }
  const published = s => D().withEdits(s.items.filter(ahead), s.edits||{});

  /* ═════════ karta obiektu ═════════ */
  /* Program ze strony obiektu zastępuje ten, który spisaliśmy sami, także wtedy, gdy po decyzjach właściciela nic z niego nie zostało.
     Wieczory specjalne z naszego spisu mają w opisach imiona, więc bez zgody na prowadzących znikają również z wydarzeń. */
  function register(){
    if(!D() || !Ics()) return 0; keepSample(); const P = W.AUFGUSS_PROGRAMS = W.AUFGUSS_PROGRAMS || {}, st = load(), by = new Map(), add = (id, x) => { if(!by.has(id)) by.set(id, []); by.get(id).push(x); };
    const drop = id => { const L = W.AUFGUSS_EVENTS; if(Array.isArray(L)) for(let i = L.length-1; i>=0; i--) if(L[i] && L[i].planDay && !L[i].imported && same(L[i].objId, id)) L.splice(i, 1); };
    st.sources.filter(s=>s.kind==='address' && s.state==='ok').forEach(s=>add(s.venueId, { items:published(s), okAt:s.okAt, pricesAt:s.pricesAt || s.okAt, rising:s.rising, names:s.scope.includes('hosts'), url:s.url, shop:s.source.kind==='woocommerce' }));
    st.kept.filter(k=>!k.sample).forEach(k=>add(k.venueId, { items:k.items.filter(ahead), okAt:k.okAt, pricesAt:k.pricesAt || k.okAt, rising:k.rising, names:k.scope.includes('hosts'), url:'', shop:false }));
    Object.keys(st.off).filter(id=>!by.has(id)).forEach(id=>{ if(P[id] && !P[id].owner) delete P[id]; drop(id); });
    const oldest = L => L.filter(Boolean).sort((a, b)=>Date.parse(a)-Date.parse(b))[0], dayAt = at => at ? (okDay(at) ? at : dayOf(new Date(at))) : today();
    let n = 0; by.forEach((L, id)=>{
      if(!L.every(x=>x.names)) drop(id); const items = L.flatMap(x=>x.items).sort(byTime), old = P[id] || {}; if(!items.length){ delete P[id]; return; } const theme = new Map(list(old.days).filter(d=>d.theme).map(d=>[`${d.date}|${D().plain(d.title)}`, d.theme]));
      const at = oldest(L.map(x=>x.pricesAt)), days = D().toDays(items).map(d=>theme.has(`${d.date}|${D().plain(d.title)}`) ? { ...d, theme:theme.get(`${d.date}|${D().plain(d.title)}`) } : d); if(!days.length){ delete P[id]; return; }
      P[id] = { ...old, id:Number(id), name:old.name || (objById(id)||{}).name || '', owner:true, checked:dayAt(oldest(L.map(x=>x.okAt))), from:days[0].date, until:days[days.length-1].date, shop:(L.find(x=>x.url)||{}).url || old.shop || (objById(id)||{}).website || '', online:!!old.online || L.some(x=>x.shop), days };
      if(L.some(x=>x.rising)){ P[id].priceMode = 'rising'; P[id].priceChecked = dayAt(at); if(at && !okDay(at)) P[id].priceAt = at; else delete P[id].priceAt; } else ['priceMode','priceChecked','priceAt'].forEach(k=>delete P[id][k]); n++; });
    return n;
  }

  /* ═════════ ekran ═════════ */
  let seq = 0; const mounted = new WeakMap(), secrets = new Map();              // adresy z tajnym kluczem: tylko w pamięci tej strony
  const btn = (act, text, cls='', more='') => `<button type="button" class="aw-btn ${cls}" data-act="${act}"${more}>${text}</button>`, link = (act, text, more='') => `<button type="button" class="aw-cal-link" data-act="${act}"${more}>${text}</button>`;
  const plate = it => A().datePlate({ start:it.date, end:lastDay(it), scope:'lokalne' }, 'aw-plate--sm'), TAG = ' <span class="aw-smv-tag">przykład</span>', NEW = '<span class="aw-sr"> (nowa karta)</span>';
  const SHOW = 'W tej wersji pokazowej terminy widać tylko w tej przeglądarce.', RISING = 'Ceny zmieniają się w trakcie sprzedaży';
  const scopeText = s => cap(['terminy, godziny i nazwy', ...SCOPE.filter(k=>s.scope.includes(k)).map(k=>D().SCOPES[k].toLowerCase())].join(', '));

  function mount(root, opts){
    const venueId = opts && (opts.venueId!=null ? opts.venueId : opts.id); if(!root || venueId==null || !D() || !Ics() || !A()) return null;
    if(mounted.has(root)) mounted.get(root).destroy();
    const vid = String(venueId), u = `awsrc${++seq}`, off = new AbortController(), on = (t, f, el=root) => el.addEventListener(t, f, { signal:off.signal });
    const S = { view:'', id:null, fresh:null, url:'', sample:false, form:null, err:null, rep:null, msg:'', stop:null, turn:0, open:'', all:false, wide:false, typed:null, sig:null, saved:false };
    root.classList.add('aw-cal','aw-src'); root.innerHTML = '<p class="aw-sr" role="status" data-say></p><div data-body></div>';
    const $ = (q, el=root) => el.querySelector(q), $$ = (q, el=root) => [...el.querySelectorAll(q)], body = $('[data-body]'), say = t => { const p = $('[data-say]'); p.textContent = ''; setTimeout(()=>{ p.textContent = t; }, 60); };
    const all = () => own(load(), vid), src = () => { const L = all(); return L.find(s=>s.id===S.id) || L[0] || null; }, zone = () => Ics().zoneOf((objById(vid)||{}).flag || 'pl');
    const tell = () => { if(opts && typeof opts.onChange==='function') opts.onChange(status({ venueId:vid })); }, h = (text, extra='') => `<h3 class="aw-cal__h" tabindex="-1" data-h>${esc(text)}${extra}</h3>`;
    function go(name, focus=true){ S.view = name; body.removeAttribute('aria-busy'); body.innerHTML = VIEW[name](); if(AFTER[name]) AFTER[name](); if(focus){ const x = $('[data-h]'); x.focus({ preventScroll:true }); const y = x.getBoundingClientRect().top; if(y<80 || y>W.innerHeight*.7) x.scrollIntoView({ block:'start', behavior:'instant' }); } }
    const errorBox = () => S.err ? `<div class="aw-cal-note is-err" role="alert"><p>${esc(S.err.text)}</p>${S.err.help ? `<div>${btn('help', 'Zgłoś nam, ustawimy to ręcznie', 'aw-btn--secondary aw-btn--sm')}</div>` : ''}</div>` : '';
    const wish = () => { const w = load().wishes, mine = w[`v${vid}`]; if(mine) return { id:`v${vid}`, url:mine.url, own:true }; try{ const x = W.AWSub.list({ venueId:Number(vid) }).find(s=>w[s.id]); return x ? { id:x.id, url:w[x.id].url } : null; }catch(e){ return null; } };   // adres z kreatora

    /* ── wiersze z terminami ── */
    const pricesText = n => `Ceny się zmieniły przy ${n} ${form(n, 'terminie', 'terminach', 'terminach')}.`;
    const priceOf = (it, rising) => !it.price ? '' : rising && it.price.min>0 ? `od ${D().priceText({ ...it.price, max:it.price.min })}` : D().priceText(it.price);
    const soldOut = it => it.soldOut || (it.blocks.length>0 && it.blocks.every(b=>b.soldOut));
    function lineOf(it, rising){ const n = it.blocks.length; return cap([whenText(it), priceOf(it, rising), n>1 ? `${n} ${form(n, 'rodzaj biletu', 'rodzaje biletów', 'rodzajów biletów')}` : '', soldOut(it) ? 'wyprzedane przy ostatnim sprawdzeniu' : ''].filter(Boolean).join(', ')); }
    function moreOf(it){ const T = [...new Set(it.blocks.flatMap(b=>b.times||[]))].sort(); return [T.length ? `Seanse: ${T.slice(0, 12).join(', ')}` : '', it.hosts.length ? `${it.hosts.length===1 ? 'Prowadzi' : 'Prowadzą'}: ${it.hosts.join(', ')}` : ''].filter(Boolean).map(t=>`<span class="s">${esc(t)}</span>`).join(''); }
    const row = (it, { rising, side='', under='', cls='' }={}) => `<li class="aw-src-row ${cls}"><span aria-hidden="true">${plate(it)}</span><div class="aw-src-row__m"><span class="aw-sr">${esc(lastDay(it)>it.date ? D().daysText(it) : dayText(it.date))}: </span><span class="t">${esc(it.title || 'Termin bez nazwy')}</span><span class="s">${esc(lineOf(it, rising))}</span>${moreOf(it)}</div>${side}${under}</li>`;
    function months(L, f){ let m = ''; return L.map(it=>{ const k = it.date.slice(0, 7), head = k!==m ? `${m ? '</ul>' : ''}<h5 class="aw-src-month">${esc(A().monthLabel(k+'-01'))}</h5><ul class="aw-src-list">` : ''; m = k; return head+f(it); }).join('')+(m ? '</ul>' : ''); }

    const VIEW = {
      /* ── 1. adres ── */
      start(){
        const kept = load().kept.filter(k=>same(k.venueId, vid) && k.items.some(ahead)), more = all().some(s=>s.kind==='address');
        return `${h(more ? 'Dodaj drugie miejsce' : 'Program z Twojej strony')}
          <p class="aw-cal__p">Podajesz program na stronie obiektu albo w sklepie z biletami? Wskaż to miejsce, a portal sam będzie stamtąd brał terminy, godziny i nazwy. Niczego nie trzeba wpisywać drugi raz.</p>
          <p class="aw-cal__p"><strong>Portal zacznie czytać tę stronę dopiero po Twojej zgodzie.</strong> Najpierw zobaczysz, co odczytaliśmy.</p>
          <div data-already></div>
          ${kept.map(k=>{ const n = k.items.filter(ahead).length; return `<div class="aw-cal-todo"><span class="aw-plate aw-plate--count">${n}</span><p>${form(n, 'termin został', 'terminy zostały', 'terminów zostało')} na portalu po wycofaniu zgody (${esc(k.shown)}). Nikt ich już nie sprawdza.${k.sample ? TAG : ''}</p>${btn('unkeep', 'Zdejmij z portalu', 'aw-btn--secondary aw-btn--sm', ` data-id="${esc(k.id)}"`)}</div>`; }).join('')}
          ${S.err && S.err.code!=='offline' ? errorBox() : ''}
          <div class="aw-cal-ways">
            <section class="aw-cal-way" aria-labelledby="${u}w1"><h4 id="${u}w1">Wskaż stronę z programem</h4><div data-address></div></section>
            <section class="aw-cal-way" aria-labelledby="${u}w2"><h4 id="${u}w2">Co umiemy odczytać</h4>
              <ul class="aw-src-can"><li>sklep z biletami na konkretne dni</li><li>kalendarz wydarzeń na stronie</li><li>zwykłą listę albo tabelę z datami</li><li>kalendarz pod adresem, który kończy się na .ics</li></ul>
              <p><strong>Jeszcze nie działa:</strong></p>
              <ul class="aw-src-can is-no"><li>Arkusz i Kalendarz Google. Kalendarz możesz wgrać jako plik.</li><li>Facebook i Instagram: wkrótce.</li><li>Plakat, zdjęcie albo PDF.</li></ul></section>
          </div>
          ${more || (S.err && S.err.code==='offline') ? '' : `<div class="aw-cal-more"><p>Chcesz najpierw zobaczyć, jak to działa?</p>${btn('sample', 'Zobacz na przykładzie', 'aw-btn--secondary')}<p class="aw-cal-more__s">Pokażemy prawdziwy program Saunowego Stawu. Przykład nie zmienia karty żadnego obiektu.</p></div>`}
          ${all().length ? `<div class="aw-cal-act">${btn('home', 'Wróć', 'aw-btn--secondary')}</div>` : history(load().consents.filter(c=>same(c.venueId, vid)))}`;
      },
      reading(){ return `${h('Odczytujemy program')}<p class="aw-cal__p">Zwykle trwa to kilkanaście sekund, przy dużym sklepie do półtorej minuty. Czytamy powoli, żeby nie obciążać Twojej strony.</p><div class="aw-src-wait" aria-hidden="true"><i></i></div><div class="aw-cal-act">${btn('stop', 'Przerwij', 'aw-btn--secondary')}</div>`; },

      /* ── 2. co odczytaliśmy ── */
      preview(){
        const r = S.fresh, d = look(), L = r.items.filter(ahead), show = S.all ? L : L.slice(0, 7), held = new Map(d.held.map(x=>[x.key, x])), names = r.items.some(x=>x.hosts.length), first = L[0], end = L[L.length-1];
        return `${h('Tyle odczytaliśmy', S.sample ? TAG : '')}
          <p class="aw-cal__p">${L.length ? `${terms(L.length)}, od ${esc(dayText(first.date))} do ${esc(dayText(end.date))}. Sprawdź, czy daty, godziny i nazwy się zgadzają.` : 'Na tej stronie nie ma teraz żadnego przyszłego terminu.'}</p>
          <dl class="aw-cal-facts"><div><dt>Strona</dt><dd>${esc(r.source.shown || S.shown)}</dd></div><div><dt>Co czytamy</dt><dd>${esc(r.source.label || 'Strona z programem')}</dd></div><div><dt>Sprawdzona</dt><dd>${esc(stamp(r.readAt))}</dd></div></dl>
          ${r.notes.length ? `<div class="aw-cal-note"><ul>${r.notes.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
          ${d.hold.length ? `<div class="aw-cal-note is-err"><p><strong>Coś tu wygląda na pomyłkę.</strong> ${d.hold.map(x=>esc(x.text)).join(' ')} Po Twojej zgodzie i tak nic nie pokażemy, dopóki tego nie potwierdzisz.</p></div>` : ''}
          ${held.size ? `<p class="aw-cal__p">${terms(held.size)} ${form(held.size, 'poczeka', 'poczekają', 'poczeka')} na Twoją decyzję. Powód jest przy każdym.</p>` : ''}
          ${names ? '<p class="aw-cal__p">W programie są imiona prowadzących. Czy je pokazać, zdecydujesz w następnym kroku.</p>' : ''}
          ${errorBox()}
          <div class="aw-src-terms">${months(show, it=>row(it, { rising:S.form.rising, under:held.has(it.key) ? `<p class="aw-src-why">${esc(held.get(it.key).text)}</p>` : '' }))}</div>
          ${L.length>show.length ? `<div class="aw-cal-act">${link('all', `Pokaż wszystkie (${L.length})`)}</div>` : ''}
          <div class="aw-cal-bar"><p>${L.length ? 'Zgadza się?' : ''}</p><div>${L.length ? btn('agree', 'Tak, dalej') : ''}${btn('restart', L.length ? 'Nie, wróć' : 'Wróć', 'aw-btn--secondary')}</div></div>
          <p class="aw-cal__s">Czegoś brakuje albo coś jest pomylone? ${link('help', 'Zgłoś nam, ustawimy to ręcznie')}</p>`;
      },

      /* ── 3. zgoda, a później te same ustawienia ── */
      consent(){ return consentView(null); },
      settings(){ return consentView(src()); },

      /* ── zgłoszenie do ręcznego ustawienia ── */
      help(){
        const n = load().help.filter(x=>same(x.venueId, vid)).length; if(n>=config.help) return `${h('Mamy już Twoje zgłoszenia')}<p class="aw-cal__p">Czekają u nas ${n} ${form(n, 'zgłoszenie', 'zgłoszenia', 'zgłoszeń')}. Odezwiemy się, gdy je sprawdzimy.</p><div class="aw-cal-act">${btn('back', 'Wróć', 'aw-btn--secondary')}</div>`;
        return `${h('Zgłoś nam tę stronę')}<p class="aw-cal__p">Obejrzymy ją i ustawimy odczyt ręcznie. Napisz, gdzie na stronie jest program i co się nie zgadza.</p>
          <form data-help novalidate>${helpUrl() ? `<dl class="aw-cal-facts"><div><dt>Strona</dt><dd>${esc(helpUrl())}</dd></div></dl>` : ''}<div class="aw-field aw-src-note"><label for="${u}n">Uwagi (możesz pominąć)</label><textarea class="aw-input" id="${u}n" rows="4" maxlength="600"></textarea></div>
          ${errorBox()}<div class="aw-cal-act"><button type="submit" class="aw-btn">Wyślij zgłoszenie</button>${btn('back', 'Wróć', 'aw-btn--secondary')}</div></form><p class="aw-cal__s">W tej wersji pokazowej zgłoszenie zapisze się tylko w tej przeglądarce.</p>`;
      },
      helped(){ return `${h('Zgłoszenie zapisane')}<p class="aw-cal__p">Gdy ustawimy odczyt, napiszemy do Ciebie i zobaczysz tu program do sprawdzenia. Zgoda nadal będzie należała do Ciebie.</p><p class="aw-cal__p">Do tego czasu terminy możesz wpisywać samodzielnie albo wgrać plik z kalendarza.</p><div class="aw-cal-act">${btn('back', 'Wróć', 'aw-btn--secondary')}</div>`; },

      /* ── 4. stan „połączony” ── */
      home(){
        const s = src(), L = all(), P = published(s), hidden = Object.values(s.edits).filter(e=>e.hidden).length, sample = s.kind==='sample', hold = s.hold.length>0, R = S.rep, F = D().freshness(s.okAt), wait = s.waiting.filter(w=>!(hold && w.why==='hold')), easy = wait.filter(w=>can(s, w)).length;
        const title = s.state==='waiting' ? 'Adres czeka na potwierdzenie' : hold ? 'Wstrzymaliśmy zmiany' : 'Portal czyta Twój program', first = hold ? s.waiting.filter(w=>w.why==='hold') : [];
        const news = !R || R.hold ? '' : R.added+R.changed+R.gone+R.waiting ? `Strona sprawdzona. ${D().summary(R)}${R.prices ? ` ${pricesText(R.prices)}` : ''}` : R.prices ? `${pricesText(R.prices)} Poza tym bez zmian.` : 'Bez zmian. Na portalu jest to samo co na stronie.';
        S.sig = Object.fromEntries(s.waiting.map(w=>[w.key, versionOf(w)]));
        return `${h(title, sample ? TAG : '')}
          ${L.length>1 ? `<div class="aw-cal-chips aw-src-pick" role="group" aria-label="Wybierz miejsce">${L.map(x=>`<button type="button" class="aw-chip" data-act="pick" data-id="${esc(x.id)}" aria-pressed="${x===s}">${esc(x.shown)}</button>`).join('')}</div>` : ''}
          ${s.state==='waiting' ? `<p class="aw-cal__p">Ten adres jest na innej stronie niż strona obiektu w portalu, więc administrator sprawdzi najpierw, czy należy do obiektu. Do tego czasu niczego nie pokazujemy.</p>` : ''}
          <dl class="aw-cal-facts"><div><dt>Strona</dt><dd>${s.url && !sample ? `<a class="aw-link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.shown)}${NEW}</a>` : esc(s.shown)}</dd></div><div><dt>Co czytamy</dt><dd>${esc(s.source.label || 'Strona z programem')}</dd></div><div><dt>Ostatnio sprawdzona</dt><dd>${esc(stamp(s.checkedAt))}</dd></div></dl>
          <div class="aw-cal-act">${btn('check', 'Sprawdź teraz')}${btn('settings', 'Ustawienia i zgoda', 'aw-btn--secondary')}${link('off', 'Wycofaj zgodę', ` aria-expanded="false" aria-controls="${u}off"`)}</div>
          <p class="aw-cal__s">${sample ? 'Naciśnij „Sprawdź teraz”, a zobaczysz, co się dzieje, gdy program na stronie się zmieni. Zmiany w przykładzie są wymyślone.' : `Docelowo portal zagląda na stronę co 6 godzin${s.rising && s.scope.includes('prices') ? ', a ceny na najbliższe i prawie wyprzedane dni sprawdza co godzinę' : ''}. W tej wersji pokazowej robi to wtedy, gdy naciśniesz „Sprawdź teraz”.`}</p>
          <div id="${u}off" class="aw-cal-ask" hidden><p><strong>Wycofać zgodę?</strong> Portal od razu przestanie czytać ten adres. ${P.length ? `Zdecyduj, co zrobić z ${P.length===1 ? 'terminem, który jest' : `${P.length} terminami, które są`} już na portalu.` : ''}</p><div>${btn('withdraw', P.length ? 'Wycofaj i zdejmij terminy' : 'Wycofaj zgodę', 'aw-btn--sm', ' data-keep="0"')}${P.length ? btn('withdraw', 'Wycofaj, ale zostaw terminy', 'aw-btn--secondary aw-btn--sm', ' data-keep="1"') : ''}${btn('off', 'Anuluj', 'aw-btn--secondary aw-btn--sm')}</div></div>
          <div data-again></div>${errorBox()}${S.msg ? `<p class="aw-cal__p is-news" role="status">${esc(S.msg)}</p>` : ''}
          ${s.error && !S.err ? `<div class="aw-cal-note is-err"><p><strong>Ostatnie sprawdzenie się nie udało.</strong> ${esc(s.error.text)}</p>${s.error.help ? `<div>${btn('help', 'Zgłoś nam, ustawimy to ręcznie', 'aw-btn--secondary aw-btn--sm')}</div>` : ''}</div>` : ''}
          ${hold ? `<div class="aw-cal-note is-err"><p><strong>${s.hold.map(x=>esc(x.count!=null && x.of ? x.text.replace(/\.$/, ` (${x.count}\u00a0z\u00a0${x.of}).`) : x.text)).join(' ')}</strong></p><p>Mogła to być zwykła przerwa na stronie, więc niczego nie zmieniliśmy. ${s.okAt && P.length ? `Na portalu zostaje wersja sprawdzona ${esc(stamp(s.okAt))}.` : 'Na portalu nic się nie pojawi, dopóki tego nie potwierdzisz.'}</p>${first.length ? `<details><summary>Co by się zmieniło (${first.length})</summary><ul>${first.slice(0, 40).map(w=>`<li>${WHAT[w.kind]}: ${esc(dayText(w.item.date, false))}, ${esc(w.item.title || 'termin bez nazwy')}</li>`).join('')}</ul>${first.length>40 ? `<p>I jeszcze ${first.length-40}.</p>` : ''}</details>` : ''}<div>${btn('force', 'Wszystko się zgadza, opublikuj', 'aw-btn--sm')}${btn('leave', 'Zostaw, jak było', 'aw-btn--secondary aw-btn--sm')}</div></div>` : ''}
          ${!sample && !hold && s.state==='ok' && s.okAt && F.stale ? `<div class="aw-cal-note"><p>${esc(F.text)} Tak samo widzą to goście.</p></div>` : ''}
          ${news ? `<p class="aw-cal__p is-news">${news}</p>` : ''}
          ${s.suggest && !s.rising ? `<div class="aw-cal-ask"><p><strong>Czy u Ciebie ceny rosną wraz ze sprzedażą?</strong> Między dwoma sprawdzeniami ${form(s.suggest, 'podrożał', 'podrożały', 'podrożało')} ${terms(s.suggest)}. Możemy pokazywać ceny jako „od” i nie ogłaszać każdej podwyżki.</p><div>${btn('rising', 'Tak, pokazuj „od”', 'aw-btn--sm')}${btn('norising', 'Nie', 'aw-btn--secondary aw-btn--sm')}</div></div>` : ''}
          ${wait.length ? `<section class="aw-cal-next" aria-labelledby="${u}hw"><h4 id="${u}hw">Czeka na Twoją decyzję <span class="aw-plate aw-plate--count is-wait">${wait.length}</span></h4><ul class="aw-src-list is-first">${wait.slice(0, S.wide ? 500 : 8).map(w=>waitRow(s, w)).join('')}</ul>
            <div class="aw-cal-act">${easy>1 ? btn('yes-all', `Zatwierdź ${easy===wait.length ? 'wszystkie' : 'gotowe'} (${easy})`, 'aw-btn--secondary aw-btn--sm') : ''}${wait.length>8 && !S.wide ? link('wide', `Pokaż wszystkie (${wait.length})`) : ''}</div></section>` : ''}
          ${logHtml(s)}
          <section class="aw-cal-next" aria-labelledby="${u}hp"><h4 id="${u}hp">${s.state==='waiting' ? 'Trafi na portal po potwierdzeniu' : sample ? 'Tak wyglądałoby na portalu' : 'Na portalu'} <span class="aw-plate aw-plate--count">${P.length}</span></h4>
            ${s.rising && s.scope.includes('prices') && P.length ? `<p class="aw-cal__s">Ceny pokazujemy jako „od”, sprawdzone ${esc(stamp(s.pricesAt || s.okAt || s.checkedAt))}. Mogły się zmienić.</p>` : ''}
            ${P.length ? `<div class="aw-src-terms">${months((S.all ? s.items.filter(ahead) : s.items.filter(x=>ahead(x)).slice(0, 5)), it=>termRow(s, it))}</div>` : `<p class="aw-cal__p">${hidden ? 'Wszystkie terminy są ukryte.' : 'Na razie nic.'}</p>`}
            <p class="aw-cal-links">${!S.all && s.items.filter(ahead).length>5 ? link('all', `Pokaż wszystkie (${s.items.filter(ahead).length})`) : ''}${!sample && s.state==='ok' ? `<a class="aw-link aw-src-tap" href="object.html?id=${encodeURIComponent(vid)}">Zobacz na karcie obiektu</a>` : ''}</p>
            <p class="aw-cal__s">${sample ? 'To przykład, więc karty obiektu nie zmienia.' : SHOW}</p></section>
          <section class="aw-cal-next" aria-labelledby="${u}hz"><h4 id="${u}hz">Zgoda i ustawienia</h4>
            <dl class="aw-src-set"><div><dt>Pokazujemy</dt><dd>${esc(scopeText(s))}</dd></div><div><dt>Gdy program się zmieni</dt><dd>${s.mode==='ask' ? 'Najpierw pytamy Ciebie' : 'Publikujemy zmiany od razu'}</dd></div>${s.scope.includes('prices') ? `<div><dt>Ceny</dt><dd>${s.rising ? 'Zmieniają się w trakcie sprzedaży, pokazujemy „od”' : 'Stałe'}</dd></div>` : ''}</dl>
            ${history(load().consents.filter(c=>c.source===s.id))}
            <div class="aw-cal-act">${sample ? btn('add', 'Wskaż swoją stronę', 'aw-btn--secondary aw-btn--sm') : L.filter(x=>x.kind==='address').length<config.addresses ? link('add', 'Dodaj drugie miejsce') : ''}</div>
            <p class="aw-cal__s">Wkrótce: obłożenie na żywo, czyli ile miejsc zostało na dziś. Będzie wymagało osobnej zgody.</p></section>`;
      } };
    const AFTER = { start(){ address(); already(); }, consent(){ widened(); }, settings(){ widened(); }, home(){} };
    const WHAT = { added:'Nowy', changed:'Zmiana', gone:'Zniknął' }, KIND = { added:'Nowe', changed:'Zmienione', cancelled:'Odwołane', missing:'Zdjęte' };

    /* ── lista: decyzje, poprawki, dziennik, historia zgód ── */
    const key = k => ` data-key="${esc(k)}"`, about = it => `<span class="aw-sr">: ${esc(it.title || 'termin bez nazwy')}, ${esc(dayText(it.date, false))}</span>`;
    function waitRow(s, w){
      const it = w.item, e = s.edits[w.key]||{}, id = `${u}t${D().hash(w.key)}`, gone = w.kind==='gone', only = w.why==='date', typed = S.typed && S.typed.key===w.key ? S.typed : null;
      const why = only ? `${w.text} Popraw ją na swojej stronie, a przy następnym sprawdzeniu odczytamy ją jeszcze raz.` : w.text;
      return row(it, { rising:s.rising, cls:'is-wait', under:`<div class="aw-src-ask"><p><strong>${gone ? 'Zniknął ze strony' : w.kind==='added' ? 'Nowy termin' : 'Zmiana w terminie'}.</strong> ${esc(why)}</p>${w.lines.length ? `<ul>${w.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>` : ''}
        ${w.needsTitle ? `<div class="aw-field"><label for="${id}">Nazwa, którą zobaczą goście</label><input class="aw-input" id="${id}" maxlength="200" autocomplete="off" value="${esc(typed ? typed.text : e.title||'')}" aria-describedby="${id}e"${typed ? ' aria-invalid="true"' : ''} data-title><p class="aw-cal-err" id="${id}e" role="alert">${typed ? esc(typed.error) : ''}</p></div>` : ''}
        <div>${only ? '' : btn('yes', `${gone ? 'Zdejmij z portalu' : 'Pokaż na portalu'}${about(it)}`, 'aw-btn--sm', key(w.key))}${btn('no', `${gone ? 'Zostaw na portalu' : w.kind==='changed' ? 'Zostaw, jak było' : 'Pomiń'}${about(it)}`, 'aw-btn--secondary aw-btn--sm', key(w.key))}</div></div>` });
    }
    function termRow(s, it){
      const e = s.edits[it.key]||{}, x = e.hidden ? it : D().withEdits([it], s.edits)[0], own = Object.keys(e).length>0;
      const tag = e.hidden ? '<span class="s is-own">Ukryty przez Ciebie, nie ma go na portalu.</span>' : own ? '<span class="s is-own">Poprawiony przez Ciebie. Twoja wersja ma pierwszeństwo.</span>' : '';
      const open = S.open===it.key; return row(x, { rising:s.rising, cls:e.hidden ? 'is-hidden' : '', side:open ? '' : link('edit', `Popraw${about(x)}`, key(it.key)), under:`${tag ? `<div class="aw-src-tag">${tag}</div>` : ''}${open ? editForm(s, it, x, e) : ''}` });
    }
    function editForm(s, it, x, e){
      const f = `${u}e`, many = it.blocks.length>1, val = v => esc(v==null ? '' : v), P = s.scope.includes('prices');
      return `<form class="aw-src-edit" data-edit="${esc(it.key)}" novalidate>
        <div class="aw-field is-wide"><label for="${f}1">Nazwa</label><input class="aw-input" id="${f}1" name="title" maxlength="200" autocomplete="off" value="${val(x.title)}" aria-describedby="${f}x"></div>
        ${it.closed ? '' : `<div class="aw-field"><label for="${f}2">Od</label><input class="aw-input" id="${f}2" name="from" type="time" value="${val(x.from)}"></div><div class="aw-field"><label for="${f}3">Do</label><input class="aw-input" id="${f}3" name="to" type="time" value="${val(x.to)}"></div>
        ${P ? `<div class="aw-field"><label for="${f}4">Cena${x.price && x.price.currency!=='PLN' ? ` (${esc(x.price.currency)})` : ' (zł)'}</label><input class="aw-input" id="${f}4" name="price" inputmode="decimal" autocomplete="off" value="${x.price ? val(String(x.price.min).replace('.', ',')) : ''}"></div>` : ''}
        ${many ? `<p class="aw-cal__s is-wide">Ten dzień ma ${it.blocks.length} ${form(it.blocks.length, 'rodzaj biletu', 'rodzaje biletów', 'rodzajów biletów')}. Gdy zmienisz tu godziny albo cenę, pokażemy tylko Twoją wersję, bez podziału na bilety.</p>` : ''}`}
        <div class="aw-field is-wide"><label for="${f}5">Opis</label><textarea class="aw-input" id="${f}5" name="text" rows="3" maxlength="2000">${val(x.text)}</textarea></div>
        <label class="aw-check is-wide"><input type="checkbox" name="hidden"${e.hidden ? ' checked' : ''}><span><span class="t">Nie pokazuj tego terminu</span></span></label>
        <p class="aw-cal-err is-wide" id="${f}x" role="alert"></p>
        <div class="aw-cal-act is-wide"><button type="submit" class="aw-btn aw-btn--sm">Zapisz</button>${Object.keys(e).length ? btn('undo', 'Przywróć wersję ze strony', 'aw-btn--secondary aw-btn--sm', key(it.key)) : ''}${btn('close', 'Anuluj', 'aw-btn--secondary aw-btn--sm')}</div></form>`;
    }
    function logHtml(s){
      if(!s.log.length) return ''; const at = s.log[0].at, L = s.log.filter(x=>x.at===at), old = s.log.filter(x=>x.at!==at), li = (x, when) => `<li class="is-${x.kind}"><span class="k">${KIND[x.kind]}</span><span><strong>${esc(x.title)}${x.day ? `, ${esc(dayText(x.day, false))}` : ''}</strong> ${esc(x.text)}${when ? ` <span class="w">${esc(cap(stamp(x.at)))}</span>` : ''}</span></li>`;
      return `<section class="aw-cal-log"><h4>Co się zmieniło <span>${esc(stamp(at))}</span></h4><ul>${L.slice(0, 8).map(x=>li(x)).join('')}</ul>${L.length>8 || old.length ? `<details class="aw-src-old"><summary>Wcześniejsze i pozostałe zmiany (${L.length-Math.min(8, L.length)+old.length})</summary><ul>${[...L.slice(8), ...old].slice(0, 40).map(x=>li(x, true)).join('')}</ul></details>` : ''}</section>`;
    }
    function history(L){
      if(!L.length) return '';
      return `<details class="aw-src-old"><summary>Historia zgód</summary><ul class="aw-src-hist">${L.map(c=>`<li><strong>${esc(cap(stamp(c.at)))}, ${esc(c.by)}: ${c.action==='withdrawn' ? 'zgoda wycofana' : 'zgoda'}</strong> ${esc(c.shown)}. ${c.action==='withdrawn' ? c.keep ? 'Terminy zostały na portalu.' : 'Terminy zdjęte z portalu.' : `${esc(scopeText(c))}. Treść zgody: wersja ${esc(c.version)}.`}${c.show ? ' Zapis pokazowy, bez mocy prawnej.' : ''}</li>`).join('')}</ul></details>`;
    }

    /* ── zgoda ── */
    function look(){ return D().compare(null, S.fresh, { today:today(), scope:S.form ? S.form.scope : ['prices','texts'], skip:[], rising:!!(S.form && S.form.rising) }); }
    function consentView(s){
      const F = S.form, C = D().CONSENT, sample = s ? s.kind==='sample' : S.sample, names = s ? true : S.fresh.items.some(x=>x.hosts.length), shown = s ? s.shown : S.fresh.source.shown || S.shown, alien = !sample && !s && !ownDomain(S.url, vid), show = !sample && !mayConsent(vid);
      const check = (k, t, d, extra='') => `<label class="aw-check"><input type="checkbox" data-f="${k}"${(k==='rising' ? F.rising : F.scope.includes(k)) ? ' checked' : ''}${extra}><span><span class="t">${t}</span><span class="d">${d}</span></span></label>`;
      const radio = (v, t, d) => `<label class="aw-check"><input type="radio" name="${u}mode" value="${v}" data-f="mode"${F.mode===v ? ' checked' : ''}><span><span class="t">${t}</span><span class="d">${d}</span></span></label>`;
      return `${h(s ? 'Ustawienia i zgoda' : 'Co i jak pokazywać', sample ? TAG : '')}
        <dl class="aw-cal-facts"><div><dt>Strona</dt><dd>${esc(shown)}</dd></div></dl>
        <fieldset class="aw-cal-rule"><legend>Co pokazać na portalu</legend><p class="aw-cal__s">Terminy, godziny i nazwy pokazujemy zawsze. Resztę wybierasz Ty.</p>
          ${check('prices', 'Ceny', 'Bierzemy je z Twojej strony razem z terminami.')}
          <div class="aw-src-sub" data-sub="prices">${check('rising', RISING, 'Na przykład im wcześniej, tym taniej. Pokażemy cenę jako „od” z godziną sprawdzenia, a podwyżki nie ogłosimy jako zmiany programu.')}</div>
          ${check('texts', 'Opisy', 'Krótki opis dnia albo wydarzenia.')}
          ${names ? `${check('hosts', 'Imiona i nazwiska prowadzących', 'Tylko wtedy, gdy te osoby o tym wiedzą.')}
          <div class="aw-src-sub" data-sub="hosts"><label class="aw-check"><input type="checkbox" data-f="hostsOk" aria-describedby="${u}he"${F.hostsOk ? ' checked' : ''}><span><span class="t">Prowadzący się zgadzają</span><span class="d">${esc(C.hosts)}</span></span></label><p class="aw-cal-err" id="${u}he" role="alert"></p></div>` : ''}</fieldset>
        <fieldset class="aw-cal-rule"><legend>Gdy program na stronie się zmieni</legend>
          ${radio('auto', 'Publikuj zmiany od razu', 'Zapytamy tylko wtedy, gdy coś wygląda na pomyłkę, na przykład zniknie co najmniej połowa terminów.')}
          ${radio('ask', 'Najpierw mi pokaż', 'Każda zmiana poczeka w tym panelu na Twoją decyzję. Same ceny „od” odświeżamy bez pytania.')}</fieldset>
        ${s ? '' : `<section class="aw-src-then" aria-labelledby="${u}th"><h4 id="${u}th">Co się stanie potem</h4><ul class="aw-src-can"><li data-then="when"></li><li data-then="what"></li><li>Gdy coś wygląda na pomyłkę, zostaje poprzednia wersja, a pytanie czeka w tym panelu. Powiadomienia pocztą dodamy wkrótce.</li></ul><p class="aw-cal__s">W wersji pokazowej stronę sprawdzamy wtedy, gdy naciśniesz „Sprawdź teraz”.</p></section>`}
        <fieldset class="aw-cal-rule aw-src-yes" data-yes><legend>Zgoda</legend>${s ? '<p class="aw-cal__s">Dokładasz coś do tego, co pokazujemy, więc potrzebujemy nowej zgody.</p>' : ''}
          <label class="aw-check"><input type="checkbox" data-f="yes" aria-describedby="${u}ye"${F.yes ? ' checked' : ''}><span><span class="t">${esc(C.text)}</span></span></label><p class="aw-cal-err" id="${u}ye" role="alert"></p>
          <p class="aw-cal__s">Zapiszemy, kto i kiedy dał zgodę, na jaki adres i na co. Wycofasz ją jednym przyciskiem.</p></fieldset>
        ${show ? '<div class="aw-cal-note"><p>Oglądasz cudzy obiekt na potrzeby prezentacji, więc ta zgoda nic nie znaczy i zostaje w tej przeglądarce. W działającym portalu da ją tylko potwierdzony właściciel obiektu albo osoba z jego zespołu.</p></div>' : ''}
        ${alien ? '<div class="aw-cal-note"><p>Ten adres jest na innej stronie niż strona obiektu w portalu. Zanim pokażemy program, administrator portalu sprawdzi, czy należy do obiektu.</p></div>' : ''}
        ${errorBox()}<div class="aw-cal-act">${s ? btn('save', 'Zapisz') : btn('connect', 'Włącz')}${btn(s ? 'home' : 'preview', s ? 'Anuluj' : 'Wróć', 'aw-btn--secondary')}</div>
        ${s ? '' : `<p class="aw-cal__s">${sample ? 'To tylko przykład: karty obiektu nie zmieni.' : SHOW}</p>`}`;
    }
    const wider = () => { const s = S.view==='settings' ? src() : null; return !s || S.form.scope.some(k=>!s.scope.includes(k)); };
    function widened(){ $$('[data-sub]').forEach(x=>{ x.hidden = !S.form.scope.includes(x.dataset.sub); }); const y = $('[data-yes]'); if(y) y.hidden = !wider();
      const F = S.form, put = (k, t) => { const x = $(`[data-then="${k}"]`); if(x) x.textContent = t; }; put('when', `Portal zagląda na tę stronę co 6 godzin${F.rising && F.scope.includes('prices') ? ', a ceny na najbliższe i prawie wyprzedane dni sprawdza co godzinę' : ''}.`); put('what', F.mode==='ask' ? 'Każda zmiana czeka w tym panelu na Twoją decyzję.' : 'Zmiany same trafiają na kartę obiektu.'); }
    function allowed(){                                                          // brak zgody blokuje: mówimy, czego brakuje, i prowadzimy do pola
      const F = S.form, bad = (q, id, text) => { const f = $(q), e = $(`#${id}`); e.textContent = text; f.setAttribute('aria-invalid', 'true'); f.focus(); return false; };
      if(wider()){ if(F.scope.includes('hosts') && !F.hostsOk && !(S.view==='settings' && src().scope.includes('hosts'))) return bad('[data-f="hostsOk"]', `${u}he`, 'Potwierdź, że prowadzący się zgadzają, albo odznacz ich imiona.'); if(!F.yes) return bad('[data-f="yes"]', `${u}ye`, 'Zaznacz zgodę. Bez niej nie możemy pokazać programu.'); }
      return true;
    }

    /* ── adres i odczyt ── */
    function already(){                                                          // program, który spisaliśmy sami, zanim obiekt wskazał stronę
      programs().catch(()=>{}).then(()=>{ const box = $('[data-already]'), P = builtIn(vid); if(!box || off.signal.aborted || !P || all().some(s=>s.kind==='address') || load().kept.some(k=>same(k.venueId, vid) && !k.sample)) return; const gone = load().off[vid], n = P.days.filter(d=>!d.closed && d.date>=today()).length;
        box.innerHTML = gone ? `<div class="aw-cal-todo is-plain"><p>Program, który sami spisaliśmy z Twojej strony, jest zdjęty z karty obiektu, z kalendarza i z „Dziś w saunie”.</p>${btn('built', 'Przywróć', 'aw-btn--secondary aw-btn--sm')}</div>`
          : `<div class="aw-cal-todo"><span class="aw-plate aw-plate--count">${n}</span><p><strong>Na karcie jest już program, który sami spisaliśmy z Twojej strony${okDay(P.checked) ? ` ${esc(dayText(P.checked))}` : ''}.</strong> Połącz stronę, żeby portal pilnował zmian. Jeśli go nie chcesz, zdejmij go jednym przyciskiem.</p>${btn('built', 'Zdejmij z portalu', 'aw-btn--secondary aw-btn--sm')}</div>`; }); }
    function address(){
      const box = $('[data-address]'); if(!box) return; const w = wish(), demo = S.err && S.err.code==='offline', o = objById(vid), site = o && o.website && !parseAddress(o.website).error ? o.website : '', val = S.url || (w && !all().length ? w.url : '');
      box.innerHTML = `<form data-form novalidate><div class="aw-field"><label for="${u}a">Adres strony, na której jest program</label><input class="aw-input" id="${u}a" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(`np. ${site ? shownOf(site) : 'twojobiekt.pl'}/program`)}" value="${esc(val)}" aria-describedby="${u}ae ${u}as" data-url><p class="aw-cal-err" id="${u}ae" role="alert"></p></div>
          <button type="submit" class="aw-btn">Odczytaj program</button></form><p class="aw-cal-way__s" id="${u}as">${w && val===w.url && !demo ? w.own ? 'To adres, który tu ostatnio podano. ' : 'Ten adres podano w kreatorze obiektu. ' : ''}Otwórz stronę z programem i skopiuj adres z paska przeglądarki. Najlepiej podstronę z terminami albo sklep z biletami, nie stronę główną.</p>${demo ? `<div class="aw-cal-note aw-src-demo" data-demo tabindex="-1"><p><strong>${esc(OFFLINE)}</strong> Zobacz to na przykładzie Saunowego Stawu.${S.saved ? ' Twój adres zapamiętaliśmy w tej przeglądarce.' : ''}</p><div>${btn('sample', 'Zobacz na przykładzie')}</div></div>` : ''}`;
    }
    const FORM = r => ({ scope:['prices','texts'], hostsOk:false, rising:!!r, mode:'auto', yes:false });
    async function read(job, after, slow=true){                                  // jeden odczyt naraz; spóźniony wynik przerwanego odczytu odpada
      const turn = ++S.turn, back = S.view; S.err = null; S.rep = null; S.msg = ''; S.stop = new AbortController(); if(slow) go('reading'); else body.setAttribute('aria-busy', 'true');
      try{ const r = await job(S.stop.signal); if(turn!==S.turn || off.signal.aborted) return; after(r); }
      catch(e){ if(turn!==S.turn || off.signal.aborted) return; const x = { code:e.code || 'failed', text:e.text || 'Coś poszło nie tak. Spróbuj jeszcze raz.', help:e.help }; failed(x, back); go(['reading','preview'].includes(back) ? 'start' : back); const demo = $('[data-demo]'); if(demo){ demo.focus({ preventScroll:true }); demo.scrollIntoView({ block:'nearest', behavior:'instant' }); } }
    }
    function failed(x, back){ S.err = x; const s = back==='home' ? src() : null; if(s && s.kind==='address' && x.code!=='offline' && x.code!=='storage'){ try{ write(st=>{ const y = find(st, s.id); if(y) y.error = { text:x.text, help:x.help }; }); }catch(e){} } }
    function useAddress(input){
      const err = $(`#${u}ae`), bad = t => { err.textContent = t; input.setAttribute('aria-invalid', 'true'); input.focus(); }, p = parseAddress(input.value); if(p.error) return bad(p.error);
      const L = all().filter(s=>s.kind==='address'), again = S.again && find(load(), S.again), shown = shownOf(p.url);
      if(again){ if(shown!==again.shown) return bad(`To inny adres niż ${again.shown}. Żeby go zmienić, wycofaj zgodę i wskaż nowy.`); secrets.set(again.id, p.url); S.again = null; return check(); }
      if(L.some(s=>s.url ? s.url===p.url : s.shown===shown)) return bad('Ten adres już jest połączony.'); if(L.length>=config.addresses) return bad(`Możesz wskazać najwyżej ${config.addresses} miejsca.`);
      S.url = p.url; S.shown = shown; S.sample = false; S.all = false; S.saved = !secret(p.url) && tryWrite(st=>{ st.wishes[`v${vid}`] = { url:p.url, at:new Date().toISOString() }; });   // gdy odczyt się nie uda, adresu nie trzeba wklejać drugi raz
      read(stop=>readAddress(p.url, { tz:zone() }, stop), r=>{ S.fresh = r; S.form = FORM(false); go('preview'); say(`Odczytaliśmy ${terms(r.items.filter(ahead).length)}.`); });
    }
    const useSample = () => { S.sample = true; S.all = false; read(()=>readSample(1), r=>{ S.fresh = r; S.shown = r.source.shown; S.form = FORM((keepSample()||{}).priceMode==='rising'); go('preview'); say(`Odczytaliśmy ${terms(r.items.filter(ahead).length)}.`); }, false); };
    function connect(){
      if(!allowed()) return; const F = S.form, r = S.fresh, id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const s = { id, venueId:vid, kind:S.sample ? 'sample' : 'address', url:S.sample || secret(S.url) ? '' : S.url, shown:r.source.shown || S.shown, host:r.source.host, nextHost:'', source:{ ...r.source }, state:S.sample || ownDomain(S.url, vid) ? 'ok' : 'waiting', scope:F.scope.slice(), was:null, mode:F.mode, rising:F.rising && F.scope.includes('prices'), suggest:0,
        items:[], waiting:[], hold:[], edits:{}, skip:[], marks:[], noHint:false, since:new Date().toISOString(), checkedAt:null, okAt:null, pricesAt:null, goneOkAt:null, error:null, seen:null, step:1, notes:[], log:[] };
      const from = S.sample ? null : wish(); sync(s, r, true); if(!S.sample && !s.url) secrets.set(id, S.url);
      try{ write(st=>{ st.sources = st.sources.filter(x=>!(same(x.venueId, vid) && x.kind==='sample')); st.kept = st.kept.filter(k=>!(same(k.venueId, vid) && (k.sample || (k.host===s.host && s.kind==='address')))); st.sources.push(s); consent(st, s, 'given'); if(from) delete st.wishes[from.id]; if(s.kind==='address'){ delete st.wishes[`v${vid}`]; delete st.off[vid]; } }); }
      catch(e){ S.err = { text:e.text || 'Nie udało się zapisać.' }; go(S.view, false); return; }
      S.id = id; S.fresh = null; S.url = ''; S.err = null; S.rep = null; S.all = false; S.msg = s.hold.length || s.state==='waiting' ? '' : `Gotowe. ${s.kind==='sample' ? 'W przykładzie' : 'Na karcie obiektu'}: ${terms(s.items.length)}.`; tell(); go('home'); say(S.msg || 'Zapisane.');
    }
    function save(){
      const s0 = src(), F = S.form, wide = wider(); if(!allowed()) return; const old = s0.scope.slice(), narrow = old.some(k=>!F.scope.includes(k));
      let named = { all:0, named:0 }; const ok = tryWrite(st=>{ const s = find(st, s0.id); if(s.mode!==F.mode || wide) s.seen = null; s.mode = F.mode; s.scope = F.scope.slice(); s.rising = F.rising && F.scope.includes('prices'); if(s.rising) s.suggest = 0; if(s.rising!==s0.rising) s.seen = null;
        if(narrow){ s.items = cleanItems(D().limit(s.items, s.scope)); s.waiting = s.waiting.map(w=>({ ...w, item:D().limit([w.item], s.scope)[0], before:w.before ? D().limit([w.before], s.scope)[0] : null })); named = askNames(s, old.includes('hosts') && !s.scope.includes('hosts')); } if(wide){ s.was = old.filter(k=>F.scope.includes(k)); consent(st, s, 'given'); } });
      if(!ok) return go('settings', false); const n = named.all; S.msg = n ? `Zapisane. ${cap(terms(n))} z imieniem w nazwie ${form(n, 'zszedł z karty i czeka', 'zeszły z karty i czekają', 'zeszło z karty i czeka')} na Twoją ${named.named===n ? 'nazwę' : 'decyzję'}.` : 'Zapisane.'; tell(); if(wide) return check(true); go('home'); say(S.msg);
    }
    function check(keep){                                                        // keep: to samo, co było, tylko z szerszą zgodą
      const s = src(); if(!s) return; const url = s.url || secrets.get(s.id);
      if(s.kind==='address' && !url){ S.again = s.id; const box = $('[data-again]'); if(!box){ go('home'); return check(keep); } box.innerHTML = `<form class="aw-cal-ask" data-form novalidate><div class="aw-field"><label for="${u}a">Wklej ten adres jeszcze raz</label><input class="aw-input" id="${u}a" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="${u}ae ${u}ah" data-url><p class="aw-cal__s" id="${u}ah">Ma w sobie tajny klucz, więc go nie zapamiętaliśmy.</p><p class="aw-cal-err" id="${u}ae" role="alert"></p></div><div><button type="submit" class="aw-btn aw-btn--sm">Sprawdź</button></div></form>`; $('[data-url]').focus(); return; }
      const left = s.kind==='address' && !keep && s.checkedAt ? config.checkEveryMs-Math.max(0, Date.now()-Date.parse(s.checkedAt)) : 0; if(left>0){ const m = Math.ceil(left/6e4); S.err = null; S.rep = null; S.msg = `Sprawdzaliśmy przed chwilą. Następny raz możesz za ${m} ${form(m, 'minutę', 'minuty', 'minut')}.`; go('home'); return; }
      const step = keep===true ? s.step : s.step>=4 ? 4 : s.step+1, msg = keep===true ? S.msg : ''; S.view = 'home';
      read(stop=>s.kind==='sample' ? readSample(step) : readAddress(url, { tz:zone(), seen:s.seen, known:D().known(s.items) }, stop), r=>{
        let rep = null; const ok = tryWrite(st=>{ const x = find(st, s.id); if(!x) return; if(x.kind==='sample') x.step = step; rep = sync(x, r); }); S.rep = ok && keep!==true ? rep : null; S.msg = msg; tell(); go(src() ? 'home' : 'start');
        say(!rep ? '' : rep.hold ? 'Wstrzymaliśmy zmiany. Sprawdź, co się nie zgadza.' : `Strona sprawdzona. ${rep.prices ? pricesText(rep.prices) : D().summary(rep)}`);
      }, s.kind==='address');
    }
    function tryWrite(fn){ S.err = null; try{ write(fn); return true; }catch(e){ S.err = { text:e.text || 'Nie udało się zapisać. Spróbuj jeszcze raz.' }; return false; } }
    const helpUrl = () => S.shown && S.fresh ? S.shown : S.url && S.view!=='home' ? S.shown : (src()||{}).shown || S.shown || '';

    /* ── przyciski ── */
    function answer(keys, yes, whole){ let n = 0; const id = src().id, sig = S.sig || {}, ok = tryWrite(st=>{ n = decide(find(st, id), keys, yes, whole, sig); }), late = ok ? src().waiting.filter(w=>keys.includes(w.key) && sig[w.key]!==versionOf(w)).length : 0; S.rep = null; S.typed = null; S.msg = [ok && n ? yes ? `Gotowe: ${terms(n)}.` : `${n===1 ? 'Nie zmieniamy tego terminu' : 'Nie zmieniamy tych terminów'}.` : '', late ? `${cap(terms(late))} ${form(late, 'zmienił', 'zmieniły', 'zmieniło')} się w międzyczasie. Sprawdź jeszcze raz.` : ''].filter(Boolean).join(' '); tell(); go('home', false); const x = $('.aw-src-ask .aw-btn') || $('[data-h]'); x.focus({ preventScroll:x.matches('[data-h]') }); say(S.msg); }
    function yes(el){
      const k = el.dataset.key, s = src(), w = s.waiting.find(x=>x.key===k); if(!w) return go('home', false);
      if(w.needsTitle){ const input = $('[data-title]', el.closest('.aw-src-ask')), text = str(input.value, 200), prob = text ? D().titleProblem(text) : null, error = !text ? 'Wpisz nazwę, którą zobaczą goście.' : prob==='contact' ? 'Nie wpisuj telefonu ani e-maila, zobaczą je wszyscy.' : text===w.item.title && prob ? 'Wpisz inną nazwę niż na stronie.' : '';
        if(error){ input.nextElementSibling.textContent = error; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
        if(!tryWrite(st=>{ const x = find(st, s.id); x.edits[k] = { ...x.edits[k], title:text }; })) return go('home', false); }
      answer([k], true);
    }
    const ACT = {
      sample(){ S.err = null; useSample(); }, stop(){ S.turn++; if(S.stop) S.stop.abort(); S.fresh = null; go(src() && !S.url ? 'home' : 'start'); },
      built(){ let gone = false; const ok = tryWrite(st=>{ gone = !st.off[vid]; if(gone) st.off[vid] = new Date().toISOString(); else delete st.off[vid]; }); go('start', false); already(); setTimeout(()=>{ const x = $('[data-act="built"]'); if(x) x.focus(); }, 0); if(ok) say(gone ? 'Zdjęte. Nie ma go już na karcie obiektu, w kalendarzu ani w „Dziś w saunie”.' : 'Program wrócił na portal.'); },
      agree(){ go('consent'); }, preview(){ S.err = null; go('preview'); }, restart(){ S.fresh = null; S.err = null; S.sample = false; go('start'); }, connect, save, check(){ check(); }, home(){ S.err = null; S.url = ''; S.fresh = null; go('home'); }, add(){ S.err = null; S.url = ''; S.msg = ''; go('start'); },
      settings(){ const s = src(); S.form = { scope:s.scope.slice(), hostsOk:s.scope.includes('hosts'), rising:s.rising, mode:s.mode, yes:false }; S.err = null; S.msg = ''; go('settings'); },
      off(){ const x = $(`#${u}off`), b = $('[data-act="off"][aria-controls]'); x.hidden = !x.hidden; b.setAttribute('aria-expanded', String(!x.hidden)); (x.hidden ? b : $('.aw-btn', x)).focus(); },
      withdraw(el){ const id = src().id, keep = el.dataset.keep==='1'; const ok = tryWrite(st=>{ const s = find(st, id); consent(st, s, 'withdrawn', { keep }); const L = published(s); st.sources = st.sources.filter(x=>x!==s); if(keep && L.length && s.state==='ok') st.kept.unshift({ id:s.id, venueId:s.venueId, host:s.host, shown:s.shown, at:new Date().toISOString(), okAt:s.okAt, pricesAt:s.pricesAt, rising:s.rising, sample:s.kind==='sample', scope:s.scope, items:L }); else if(s.kind==='address' && !own(st, vid).some(x=>x.kind==='address')) st.off[vid] = new Date().toISOString(); });   // zdejmujemy też program, który sami spisaliśmy wcześniej
        if(!ok) return go('home', false); secrets.delete(id); S.id = null; S.rep = null; S.msg = ''; S.url = ''; S.shown = ''; tell(); go(src() ? 'home' : 'start'); say(keep ? 'Zgoda wycofana. Terminy zostały na portalu.' : 'Zgoda wycofana. Programu nie ma już na karcie obiektu, w kalendarzu ani w „Dziś w saunie”.'); },
      unkeep(el){ tryWrite(st=>{ const k0 = st.kept.find(k=>k.id===el.dataset.id); st.kept = st.kept.filter(k=>k!==k0); if(k0 && !k0.sample && !st.kept.some(k=>same(k.venueId, vid) && !k.sample) && !own(st, vid).some(x=>x.kind==='address')) st.off[vid] = new Date().toISOString(); }); tell(); go('start'); say('Terminy zniknęły z portalu.'); },
      pick(el){ S.id = el.dataset.id; S.rep = null; S.err = null; S.msg = ''; S.all = false; go('home', false); $('[data-act="pick"][aria-pressed="true"]').focus(); },
      all(){ S.all = true; go(S.view, false); const x = $$('.aw-src-terms .aw-src-row')[S.view==='home' ? 5 : 7]; if(x){ x.tabIndex = -1; x.focus({ preventScroll:true }); } }, wide(){ S.wide = true; go('home', false); $('.aw-src-ask .aw-btn').focus(); },
      yes, no(el){ answer([el.dataset.key], false); }, 'yes-all'(){ const s = src(); answer(s.waiting.filter(w=>can(s, w) && !(s.hold.length && w.why==='hold')).map(w=>w.key), true); },
      force(){ answer(src().waiting.map(w=>w.key), true, true); },
      leave(){ const id = src().id; tryWrite(st=>{ const s = find(st, id); s.hold = []; s.nextHost = ''; s.waiting = s.waiting.filter(w=>w.why!=='hold'); }); S.rep = null; S.msg = 'Zostało, jak było. Przy następnym sprawdzeniu strony porównamy program jeszcze raz.'; tell(); go('home'); say(S.msg); },
      rising(){ const id = src().id; if(tryWrite(st=>{ const s = find(st, id); s.rising = true; s.suggest = 0; s.seen = null; })) S.msg = 'Zapisane. Ceny pokazujemy teraz jako „od”.'; tell(); go('home'); say(S.msg); }, norising(){ const id = src().id; tryWrite(st=>{ const s = find(st, id); s.suggest = 0; s.noHint = true; }); go('home'); },
      edit(el){ S.open = el.dataset.key; S.msg = ''; S.rep = null; go('home', false); const x = $('[data-edit] input'); if(x) x.focus(); }, close(){ const k = S.open; S.open = ''; go('home', false); back(k); }, undo(el){ const id = src().id, k = el.dataset.key, it = src().items.find(x=>x.key===k), stays = it && badTitle(it);   // nazwy ze strony, której nie wolno pokazać, nie przywracamy
        const ok = tryWrite(st=>{ const e = find(st, id).edits, title = (e[k]||{}).title; if(stays && title) e[k] = { title }; else delete e[k]; });
        S.open = ''; S.msg = ok && stays ? `Wróciła wersja ze strony, ale nazwa zostaje Twoja: na stronie ${NOT_YOURS[stays]}.` : ''; tell(); go('home', false); back(k); if(ok) say(S.msg || 'Wróciła wersja ze strony.'); },
      help(){ S.from = S.view; S.err = null; go('help'); }, back(){ S.err = null; const v = S.from || 'start'; S.from = null; go(v==='preview' && S.fresh ? 'preview' : v==='home' && src() ? 'home' : 'start'); } };
    const back = k => { const x = $$('[data-act="edit"]').find(b=>b.dataset.key===k); if(x) x.focus(); };
    function saveEdit(f){
      const k = f.dataset.edit, s = src(), it = s.items.find(x=>x.key===k), v = n => f.elements[n] ? f.elements[n].value.trim() : null, bad = (n, t) => { $(`#${u}ex`).textContent = t; f.elements[n].setAttribute('aria-invalid', 'true'); f.elements[n].focus(); }, e = {}; if(!it) return go('home');
      const title = str(v('title'), 200); if(!title) return bad('title', 'Wpisz nazwę terminu.'); if(title===it.title && badTitle(it)) return bad('title', `Wpisz inną nazwę niż na stronie, bo ${NOT_YOURS[badTitle(it)]}.`);
      if(title!==it.title){ if(D().titleProblem(title)==='contact') return bad('title', 'Nie wpisuj telefonu ani e-maila, zobaczą je wszyscy.'); e.title = title; }
      if(!it.closed){ ['from','to'].forEach(n=>{ if(okTime(v(n)) && v(n)!==it[n]) e[n] = v(n); }); const p = v('price'); if(p!=null && p!==''){ const n = Number(p.replace(/\s|zł/g, '').replace(',', '.')); if(!isFinite(n) || n<0 || n>100000) return bad('price', 'Wpisz cenę liczbą, na przykład 75.'); if(!it.price || n!==it.price.min) e.price = { min:n, max:n, currency:it.price ? it.price.currency : 'PLN' }; } }
      if((v('text')||'')!==(it.text||'').trim() && v('text')) e.text = v('text'); if(f.elements.hidden.checked) e.hidden = true;
      if(!tryWrite(st=>{ const x = find(st, s.id); if(Object.keys(e).length) x.edits[k] = e; else delete x.edits[k]; })) return go('home', false); S.open = ''; S.msg = ''; tell(); go('home', false); back(k); say(e.hidden ? 'Zapisane. Terminu nie ma już na portalu.' : 'Zapisane.');
    }
    on('click', e=>{ const el = e.target.closest('[data-act]'); if(!el || !root.contains(el)) return; if(ACT[el.dataset.act]) ACT[el.dataset.act](el); });
    on('submit', e=>{ const f = e.target; if(f.matches('[data-form]')){ e.preventDefault(); useAddress($('[data-url]', f)); } else if(f.matches('[data-edit]')){ e.preventDefault(); saveEdit(f); }
      else if(f.matches('[data-help]')){ e.preventDefault(); if(tryWrite(st=>{ st.help.unshift({ venueId:vid, at:new Date().toISOString(), shown:helpUrl(), note:str($('textarea', f).value, 600) }); })) go('helped'); else go('help', false); } });
    on('input', e=>{ const el = e.target; if(el.getAttribute('aria-invalid')){ el.removeAttribute('aria-invalid'); const x = [...(el.getAttribute('aria-describedby')||'').split(' ')].map(i=>i && document.getElementById(i)).find(x=>x && x.classList.contains('aw-cal-err')) || $(`#${u}ex`); if(x) x.textContent = ''; } });
    on('change', e=>{ const k = e.target.dataset.f; if(!k || !S.form) return; const F = S.form, v = e.target.checked; if(SCOPE.includes(k)) F.scope = SCOPE.filter(x=>x===k ? v : F.scope.includes(x)); else if(k==='mode') F.mode = e.target.value; else F[k] = v; widened(); });
    const seen = src0 => { if(off.signal.aborted) return; tell(); if(src0!=='storage' || S.view==='reading' || body.contains(document.activeElement) && document.activeElement.matches('input,textarea')) return; if(S.view==='home' && !src()) go('start', false); else if(S.view==='home') go('home', false); };
    subs.add(seen);
    const api = { refresh(){ if(S.view==='home' || S.view==='start') go(src() ? 'home' : 'start', false); }, status:()=>status({ venueId:vid }), destroy(){ off.abort(); subs.delete(seen); mounted.delete(root); root.innerHTML = ''; root.classList.remove('aw-cal','aw-src'); } };
    mounted.set(root, api); go(src() ? 'home' : 'start', false); tell(); return api;
  }

  /* ═════════ jedno miejsce: skąd portal bierze wydarzenia ═════════ */
  const WAYS = [['sam', 'Wpisuję sam', 'Plan ceremonii układasz w portalu, dzień po dniu.'], ['plik', 'Plik albo kalendarz', 'Google, Outlook albo Apple. Wybierasz, które wydarzenia pokazać.'], ['strona', 'Moja strona', 'Portal czyta program z Twojej strony, a Ty nie wpisujesz niczego drugi raz.']];
  function hub(root, opts){
    const venueId = opts && (opts.venueId!=null ? opts.venueId : opts.id); if(!root || venueId==null) return null; if(mounted.has(root)) mounted.get(root).destroy();
    const u = `awhub${++seq}`, off = new AbortController(), C = W.AWCalendarImport, st = { plik:{}, strona:{} }, api = {}; let cur = '';
    root.classList.add('aw-src-hub'); root.innerHTML = `<p class="aw-cal__p">Wybierz, jak chcesz podawać wydarzenia. Możesz korzystać z kilku sposobów naraz.</p>
      <div class="aw-src-ways" role="tablist" aria-label="Skąd portal bierze wydarzenia">${WAYS.map(([k, t, d])=>`<button type="button" role="tab" id="${u}${k}" aria-controls="${u}p${k}" data-way="${k}"><span class="t">${t}</span><span class="d">${d}</span><span class="n" data-n="${k}"></span></button>`).join('')}</div>
      ${WAYS.map(([k])=>`<div role="tabpanel" id="${u}p${k}" aria-labelledby="${u}${k}" tabindex="-1" class="aw-src-panel" hidden></div>`).join('')}`;
    const tab = k => root.querySelector(`[data-way="${k}"]`), pane = k => root.querySelector(`#${u}p${k}`);
    function select(k, focus){ cur = k; WAYS.forEach(([x])=>{ const on = x===k; tab(x).setAttribute('aria-selected', String(on)); tab(x).tabIndex = on ? 0 : -1; pane(x).hidden = !on; }); if(focus) tab(k).focus(); }
    function paint(){
      const P = st.strona, K = st.plik, left = n => `Do sprawdzenia: ${n}`, on = n => `Połączone, na portalu: ${n}`, n = k => root.querySelector(`[data-n="${k}"]`), put = (k, t, wait) => { n(k).textContent = t; n(k).classList.toggle('is-wait', !!wait); };
      put('plik', !K.connected ? '' : K.todo ? left(K.todo) : on(K.shown||0), K.todo); put('strona', !P.connected ? '' : P.todo ? left(P.todo) : P.sample ? 'Włączony przykład' : P.pending ? 'Adres czeka na potwierdzenie' : on(P.shown), P.todo);
      if(opts && typeof opts.onChange==='function') opts.onChange({ ...K, shown:(K.shown||0)+(P.sample ? 0 : P.shown||0), todo:(K.todo||0)+(P.todo||0), connected:!!(K.connected || P.connected), calendar:K, program:P });
    }
    pane('sam').classList.add('aw-cal'); pane('sam').innerHTML = `<h3 class="aw-cal__h">Wpisuję sam</h3><p class="aw-cal__p">Godziny, nazwy i prowadzących wpisujesz w planie ceremonii. Możesz ułożyć stały tydzień i osobno zmienić wybrany dzień.</p><p class="aw-cal__p">Pojedyncze wydarzenie, na przykład noc saunową, dodasz na razie z pliku albo kalendarza.</p><div class="aw-cal-act"><a class="aw-btn" href="manage-plan.html?id=${encodeURIComponent(venueId)}">Otwórz plan ceremonii</a></div>`;
    const cal = C ? C.mount(pane('plik'), { owner:'venue', id:venueId, venueId, name:opts.name, onChange:s=>{ st.plik = s; paint(); } }) : null; if(!cal) pane('plik').innerHTML = '<p class="aw-cal__p">Kalendarz połączysz, gdy obiekt będzie już na mapie.</p>'; else st.plik = cal.status();
    const prog = mount(pane('strona'), { venueId, name:opts.name, onChange:s=>{ st.strona = s; paint(); } }); if(prog) st.strona = prog.status(); else pane('strona').innerHTML = '<p class="aw-cal__p">Tego sposobu nie da się teraz użyć. Odśwież stronę.</p>';
    root.addEventListener('click', e=>{ const b = e.target.closest('[data-way]'); if(b) select(b.dataset.way); }, { signal:off.signal });
    root.addEventListener('keydown', e=>{ if(!e.target.matches('[data-way]')) return; const K = WAYS.map(w=>w[0]), i = K.indexOf(cur), j = { ArrowRight:i+1, ArrowDown:i+1, ArrowLeft:i-1, ArrowUp:i-1, Home:0, End:K.length-1 }[e.key]; if(j==null) return; e.preventDefault(); select(K[(j+K.length)%K.length], true); }, { signal:off.signal });
    const want = new URLSearchParams(W.location.search).get('source'); paint();
    select(WAYS.some(w=>w[0]===want) ? want : st.strona.todo ? 'strona' : st.plik.todo ? 'plik' : st.strona.connected || !st.plik.connected ? 'strona' : 'plik');
    Object.assign(api, { select, status:()=>({ calendar:st.plik, program:st.strona }), refresh(){ if(cal) cal.refresh(); if(prog) prog.refresh(); }, destroy(){ off.abort(); if(cal) cal.destroy(); if(prog) prog.destroy(); mounted.delete(root); root.innerHTML = ''; root.classList.remove('aw-src-hub'); } }); mounted.set(root, api); return api;
  }

  /* ═════════ kreator obiektu: nieobowiązkowy krok ═════════
     Zgodę może dać dopiero potwierdzony właściciel, więc tu zapisujemy sam adres. Panel obiektu podpowie go po zatwierdzeniu karty. */
  function wizard(root, opts){
    if(!root || !opts || !opts.draft || !D() || !Ics()) return null; if(mounted.has(root)) mounted.get(root).destroy(); const u = `awwiz${++seq}`, off = new AbortController(), id = String(opts.draft), get = () => load().wishes[id]; let edit = false, err = '';
    root.classList.add('aw-cal','aw-src-wiz');
    function draw(focus){ const w = get(), site = opts.website && !parseAddress(opts.website).error ? shownOf(opts.website) : '';
      root.innerHTML = `<h3 class="aw-title" id="${u}h">Masz program na swojej stronie?</h3>${w && !edit ? `<p class="aw-cal__p">Zapamiętaliśmy adres: <strong class="aw-src-url">${esc(shownOf(w.url))}</strong>. Gdy karta będzie zatwierdzona, w panelu obiektu zobaczysz odczytany program i zdecydujesz, co pokazać.</p><div class="aw-cal-act">${btn('change', 'Zmień adres', 'aw-btn--secondary aw-btn--sm')}${link('drop', 'Usuń')}</div>`
        : `<p class="aw-cal__p">Ten krok możesz pominąć. Jeśli podajesz terminy na stronie obiektu albo w sklepie z biletami, wskaż to miejsce. Portal będzie sam brał stamtąd program, a Ty niczego nie wpiszesz drugi raz.</p>
          <form class="aw-src-wizform" novalidate><div class="aw-field"><label for="${u}a">Adres strony, na której jest program</label><input class="aw-input" id="${u}a" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(`np. ${site || 'twojobiekt.pl'}/program`)}" value="${esc(w ? w.url : '')}" aria-describedby="${u}e ${u}s"><p class="aw-cal-err" id="${u}e" role="alert">${esc(err)}</p></div><button type="submit" class="aw-btn aw-btn--secondary">Zapisz adres</button></form>
          <p class="aw-cal__s" id="${u}s">Na razie tylko go zapamiętamy. Zgodę na pokazywanie programu dasz później, w panelu obiektu.</p>`}`; err = '';
      if(focus) (root.querySelector('input') || root.querySelector('.aw-btn')).focus(); }
    const put = fn => { try{ write(fn); return true; }catch(e){ err = e.text || 'Nie udało się zapisać.'; return false; } };
    root.addEventListener('submit', e=>{ e.preventDefault(); const f = root.querySelector('input'), p = parseAddress(f.value), t = p.error || (secret(p.url) ? 'Ten adres ma w sobie tajny klucz, więc go nie zapiszemy. Podasz go w panelu obiektu.' : ''); if(t){ root.querySelector('.aw-cal-err').textContent = t; f.setAttribute('aria-invalid', 'true'); f.focus(); return; } edit = !put(st=>{ st.wishes[id] = { url:p.url, at:new Date().toISOString() }; }); draw(true); }, { signal:off.signal });
    root.addEventListener('input', e=>{ e.target.removeAttribute('aria-invalid'); root.querySelector('.aw-cal-err').textContent = ''; }, { signal:off.signal });
    root.addEventListener('click', e=>{ const b = e.target.closest('[data-act]'); if(!b) return; if(b.dataset.act==='change') edit = true; else { put(st=>{ delete st.wishes[id]; }); edit = false; } draw(true); }, { signal:off.signal });
    const api = { destroy(){ off.abort(); mounted.delete(root); root.innerHTML = ''; root.classList.remove('aw-cal','aw-src-wiz'); } }; mounted.set(root, api); draw(false); return api;
  }

  /* ═════════ strona integracji ═════════ */
  function card(root, opts){
    const id = opts && opts.venueId; if(!root || !D()) return null; const s = id==null || !id ? null : status({ venueId:id }), on = s && s.connected && !s.sample, href = `venue-panel.html?${id ? `id=${encodeURIComponent(id)}&amp;` : ''}tab=kalendarz&amp;source=strona`;
    const state = !on ? 'Niepołączone' : s.todo ? `Połączone, do sprawdzenia: ${s.todo}` : s.pending ? 'Adres czeka na potwierdzenie' : `Połączone, na portalu: ${s.shown}`;
    const check = '<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>', u = `awsrcc${++seq}`;
    root.innerHTML = `<article class="ig-card ig-conn" aria-labelledby="${u}"><div class="ig-conn__main">
        <div class="ig-card__head"><span class="ig-card__ico">${A().ICON.globe}</span><div><h3 id="${u}">Strona obiektu albo sklep z biletami</h3><p class="ig-state${on ? ' is-on' : ''}"><span class="sq" aria-hidden="true"></span>${esc(state)}</p></div></div>
        <p class="ig-card__d">Wskazujesz stronę z terminami, a portal przenosi je na kartę obiektu. Na razie sprawdzasz stronę jednym przyciskiem, sprawdzanie co 6 godzin włączymy wkrótce. Zmiany możesz najpierw obejrzeć.</p>
        <div class="ig-actions"><a class="aw-btn${on ? ' aw-btn--secondary' : ''}" href="${href}">${on ? 'Zobacz program' : 'Wskaż stronę z programem'}</a></div></div>
      <div class="ig-conn__side"><h4>Czego potrzebujesz</h4><ul class="ig-facts"><li>${check}<span>Strony z terminami, którą każdy może otworzyć bez logowania.</span></li><li>${check}<span>Twojej zgody. Dajesz ją, gdy zobaczysz, co odczytaliśmy, i wycofasz jednym przyciskiem.</span></li></ul></div></article>`;
    return s;
  }

  W.AWProgramSource = { mount, hub, wizard, card, status, register, serverReady, config, KEY, _:{ parseAddress, shownOf, secret, ownDomain, sync, decide, load, readSample, cleanItems, cleanSource, builtIn, forget(){ cache = null; } } };
})();
