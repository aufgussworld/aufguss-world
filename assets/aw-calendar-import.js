/* aufguss.world: wydarzenia z kalendarza Google, Outlook albo Apple w portalu (konto saunamistrza i panel obiektu).
   Saunamistrz i obiekt prowadzą kalendarz u siebie, a portal pokazuje z niego to, co sami zaznaczą.

   Ekran:   AWCalendarImport.mount(element, { owner:'saunamaster'|'venue', id, name, venueId?, roles?, onChange? })
            roles: role konta; bez nich bierzemy role zalogowanej osoby. onChange(stan) po każdej zmianie, stan jak ze status().
   Strony:  AWCalendarImport.register() przed aw.js dopisuje wydarzenia do AUFGUSS_EVENTS
            AWCalendarImport.publicEvents()                        wszystkie, w kształcie jak data/events-data.js
            AWCalendarImport.eventsFor({ saunamasterId } | { venueId })
            AWCalendarImport.atVenue(wydarzenie, idObiektu)        czy pokazać je na karcie tego obiektu
            AWCalendarImport.status({ owner, id })                 { connected, shown, waiting, needs, todo }

   Pola, których nie ma w events-data.js: objId (obiekt z bazy albo null), imported:true, byVenue (z kalendarza obiektu), venue.free (miejsce spoza mapy).
   Pełny adres kalendarza daje wgląd we wszystko, co w nim jest. Nie ma go w localStorage, na ekranie ani w błędach:
   żyje tylko w zmiennej tej strony. Wydarzeń niezaznaczonych nie zapisujemy; pamiętamy skrót, żeby nie pytać o nie drugi raz.

   Co może trafić na portal bez pytania (te same zasady co w supabase/migrations/0011_calendar_sources.sql, opis w importer/CONTRACT.md, 6.4):
     - nowy termin zaznaczonej serii, ale tylko z tym samym tytułem; pod regułą „cały kalendarz” i „ze słowem” to, co do niej pasuje;
     - nigdy tytuł z telefonem lub e-mailem, bez treści albo wyglądający na sprawę prywatną czy wewnętrzną (AWIcs.titleKind): czeka na decyzję;
     - gdy zmieni się tytuł pokazanego wydarzenia, sprawdzamy go od nowa. Nie przechodzi: znika z portalu i czeka na decyzję.
   Wydarzenia, które czekają, nigdy nie są zaznaczone z góry. Czytnik plików i rozpoznawanie tytułów: assets/aw-ics.js. */
(function(W){
  'use strict';
  const D = W.document, KEY = 'aw_calendar_v1';
  const HERE = (D.currentScript||{}).src || '';
  // googleAddress: Google zabrania programom wchodzić na adresy kalendarzy (importer/CONTRACT.md, 6.2). Po decyzji właściciela portalu wystarczy tu true.
  const config = { server:'http://127.0.0.1:8130', healthTimeoutMs:1500, readTimeoutMs:60000, googleAddress:false };
  const TYPES = ['ceremonia','noc-aufguss','szkolenie','turniej'], SCOPES = ['lokalne','krajowe','miedzynarodowe'];
  const TYPE_NAME = { ceremonia:'Ceremonia', 'noc-aufguss':'Noc aufguss', szkolenie:'Szkolenie', turniej:'Turniej' };
  const A = () => W.AW, Ics = () => W.AWIcs;
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const str = (s, n) => typeof s==='string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '';
  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const same = (a, b) => a!=null && b!=null && String(a)===String(b);
  const E = (code, text) => Object.assign(new Error(text), { code, text });
  const form = (n, one, few, many) => n===1 ? one : n%10>1 && n%10<5 && (n%100<12 || n%100>14) ? few : many, count = (n, ...F) => `${n} ${form(n, ...F)}`;
  const events = n => count(n, 'wydarzenie', 'wydarzenia', 'wydarzeń');

  /* ═════════ tekst: porównujemy bez wielkości liter, ogonków i znaków ═════════ */
  const FOLD = { 'ł':'l','ß':'ss','ø':'o','đ':'d','æ':'ae','œ':'oe','ı':'i','þ':'th','ð':'d' };
  const plain = s => String(s==null ? '' : s).toLowerCase().replace(/[łßøđæœıþð]/g, c=>FOLD[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function hash(s){                                                            // 53 bity (cyrb53): skrót do rozpoznania, nie do ochrony
    let a = 0xdeadbeef, b = 0x41c6ce57; for(let i = 0; i<s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a^c, 2654435761); b = Math.imul(b^c, 1597334677); }
    a = Math.imul(a^(a>>>16), 2246822507)^Math.imul(b^(b>>>13), 3266489909); b = Math.imul(b^(b>>>16), 2246822507)^Math.imul(a^(a>>>13), 3266489909);
    return 4294967296*(2097151&b)+(a>>>0);
  }
  const mark = k => hash(k).toString(36);

  /* ═════════ daty ═════════ */
  const pad = n => String(n).padStart(2, '0');
  const dayOf = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const today = () => dayOf(new Date());
  const shiftDay = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0, 10); };
  const WEEK = ['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'], weekday = iso => WEEK[new Date(`${iso}T12:00:00Z`).getUTCDay()];
  const MONTHS = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const dayText = (iso, year=true) => `${+iso.slice(8, 10)} ${MONTHS[+iso.slice(5, 7)-1]}${year ? ' '+iso.slice(0, 4) : ''}`;
  const hours = d => !d.time ? 'cały dzień' : d.endTime && d.endTime!==d.time ? `${d.time}–${d.endTime}` : d.time;
  const whenText = d => d.start===d.end ? `${dayText(d.start, false)}, ${hours(d)}` : `${dayText(d.start, false)} – ${dayText(d.end, false)}`;
  function stamp(iso){ const t = new Date(iso); if(isNaN(t)) return ''; const d = dayOf(t), h = `${t.getHours()}:${pad(t.getMinutes())}`; return d===today() ? `dziś o ${h}` : d===shiftDay(today(), -1) ? `wczoraj o ${h}` : `${dayText(d)}, ${h}`; }

  /* ═════════ magazyn w tej przeglądarce ═════════ */
  let cache = null, cacheRaw;
  const okDay = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s), okTime = s => typeof s==='string' && /^\d{2}:\d{2}$/.test(s) ? s : null;
  function cleanOwn(o){ const r = {}; if(!isObj(o)) return r;
    if(str(o.title, 200)) r.title = str(o.title, 200); if(TYPES.includes(o.type)) r.type = o.type; if(SCOPES.includes(o.scope)) r.scope = o.scope; if(str(o.role, 60)) r.role = str(o.role, 60);
    if(o.venueId!=null && objById(o.venueId)) r.venueId = o.venueId; else if(str(o.place, 200)) r.place = str(o.place, 200);
    // guest: dopisany przez obiekt spoza jego zespołu, free: osoba bez profilu w portalu
    if(Array.isArray(o.masters)) r.masters = o.masters.filter(m=>isObj(m) && str(m.name, 120)).map(m=>({ name:str(m.name, 120), role:str(m.role, 60) || 'gość', ...(m.guest ? { guest:true } : {}), ...(m.free ? { free:true } : {}) })).slice(0, 30);
    return r; }
  function cleanEntry(e){
    if(!isObj(e) || !str(e.key, 600) || !isObj(e.d) || !okDay(e.d.start)) return null; const g = isObj(e.guess) ? e.guess : {};
    return { key:e.key, uid:String(e.uid||''), title:str(e.title, 300), start:String(e.start||''), end:String(e.end||''), allDay:!!e.allDay, location:str(e.location, 300), recurring:!!e.recurring,
      d:{ start:e.d.start, end:okDay(e.d.end) ? e.d.end : e.d.start, time:okTime(e.d.time), endTime:okTime(e.d.endTime) }, state:e.state==='cancelled' ? 'cancelled' : 'active', decision:e.decision==='shown' ? 'shown' : 'waiting', ...(e.held && e.decision!=='shown' ? { held:true } : {}), how:e.how==='rule' ? 'rule' : 'person',
      own:cleanOwn(e.own), guess:{ type:TYPES.includes(g.type) ? g.type : 'ceremonia', venueId:g.venueId!=null && objById(g.venueId) ? g.venueId : null, role:str(g.role, 60) || 'gość' }, pid:Number.isSafeInteger(e.pid) ? e.pid : null }; }
  function cleanSource(s){
    if(!isObj(s) || !['saunamaster','venue'].includes(s.owner) || s.ownerId==null || (s.owner==='venue' && !objById(s.venueId))) return null; const R = isObj(s.rule) ? s.rule : {}, words = cleanWords(R.words);
    return { id:String(s.id||''), owner:s.owner, ownerId:String(s.ownerId), ownerName:str(s.ownerName, 200), venueId:s.owner==='venue' ? s.venueId : null, types:Array.isArray(s.types) ? s.types.filter(t=>TYPES.includes(t)) : TYPES.slice(0, 2),
      kind:['address','file','sample'].includes(s.kind) ? s.kind : 'file', name:str(s.name, 200), masked:str(s.masked, 200), file:str(s.file, 200), tz:str(s.tz, 60), connectedAt:String(s.connectedAt||''), checkedAt:String(s.checkedAt||''), step:+s.step||1,
      rule:{ mode:R.mode==='all' || (R.mode==='words' && words.length) ? R.mode : 'pick', words }, events:(Array.isArray(s.events) ? s.events : []).map(cleanEntry).filter(Boolean), skipped:isObj(s.skipped) ? s.skipped : {}, series:isObj(s.series) ? s.series : {},
      log:(Array.isArray(s.log) ? s.log : []).filter(isObj).map(x=>({ kind:String(x.kind||''), title:str(x.title, 300), text:str(x.text, 300) })).slice(0, 200), logAt:String(s.logAt||'') }; }
  const cleanWords = L => [...new Set((Array.isArray(L) ? L : String(L||'').split(/[,;\n]/)).map(w=>plain(w).slice(0, 60)).filter(w=>w.length>1))].slice(0, 20);
  function load(){
    let raw = null; try{ raw = W.localStorage.getItem(KEY); }catch(e){ /* zablokowany magazyn: działamy bez zapisu */ }
    if(cache && raw===cacheRaw) return cache;
    let x = null; try{ x = JSON.parse(raw); }catch(e){ x = null; }
    cache = { v:1, sources:(isObj(x) && Array.isArray(x.sources) ? x.sources : []).map(cleanSource).filter(Boolean) }; cacheRaw = raw; return cache;
  }
  function write(fn){
    const st = JSON.parse(JSON.stringify(load())), r = fn(st);
    try{ W.localStorage.setItem(KEY, JSON.stringify(st)); }
    catch(e){ throw E('storage', 'Przeglądarka nie zapisała kalendarza, bo skończyło się w niej miejsce albo zapis jest zablokowany.'); }
    emit('self'); return r;
  }
  const subs = new Set(), emit = src => subs.forEach(f=>f(src));
  W.addEventListener('storage', e=>{ if(e.key===KEY || e.key===null) emit('storage'); });
  const mine = (s, c) => s.owner===c.owner && s.ownerId===String(c.id);
  const sourceOf = c => load().sources.find(s=>mine(s, c)) || null;

  /* ═════════ obiekty z bazy: dopasowanie miejsca ═════════
     Pewne jest tylko miejsce podane pełną nazwą, a przy adresie także z miejscowością obiektu. Reszta to najwyżej pytanie „Czy to…?”. */
  const DB = () => W.AUFGUSS_OBJECTS || [];
  let byId = null, byIdN = -1; const objById = id => { if(id==null) return null; const L = DB(); if(byIdN!==L.length){ byId = new Map(L.map(o=>[String(o.id), o])); byIdN = L.length; index.at = null; found.clear(); } return byId.get(String(id)) || null; };
  const COMMON = new Set('sauna saun sauny saunas saunen saunarium saunowa saunowe saunowy saunowanie saunapark saunaworld saunadorf saunalandschaft spa wellness relax hotel resort hotelu park wodny aquapark aqua aquapark termy terma therme thermen terme thermal thermae bath baths baden bad basen centrum center centre strefa zone club klub dom house hof haus gora gory natura dla nad pod the and und der die das les des las los della del'.split(' '));
  function index(){
    const L = DB(); if(index.at===L.length && index.list) return index;
    const list = L.map(o=>({ o, n:plain(o.name), c:plain(String(o.city||'').replace(/\(.*?\)/g, '')) })), freq = new Map(), towns = new Map();
    list.forEach(x=>{ new Set(x.n.split(' ')).forEach(t=>freq.set(t, (freq.get(t)||0)+1)); if(x.c) towns.set(x.c, (towns.get(x.c)||0)+1); });
    list.forEach(x=>{ x.d = [...new Set(x.n.split(' '))].filter(t=>t.length>3 && freq.get(t)<3 && !COMMON.has(t) && !towns.has(t)); });
    Object.assign(index, { at:L.length, list, towns, alone:x=>!list.some(y=>y!==x && ` ${y.n} `.includes(` ${x.n} `)) }); return index;
  }
  const found = new Map(), NOWHERE = { sure:null, maybe:null };
  function matchPlace(text){
    const p = plain(text); if(p.length<3) return NOWHERE; if(found.has(p)) return found.get(p);
    const I = index(), L = ` ${p} `, has = w => !!w && L.includes(` ${w} `);
    const other = x => [...I.towns.keys()].some(t=>t.length>3 && t!==x.c && !` ${x.n} `.includes(` ${t} `) && has(t)) && !has(x.c);   // podano inną miejscowość
    let full = I.list.filter(x=>x.n.length>3 && has(x.n)); full = full.filter(x=>!full.some(y=>y!==x && y.n.length>x.n.length && ` ${y.n} `.includes(` ${x.n} `)));
    let r = NOWHERE;
    if(full.length===1){
      const x = full[0], rest = L.replace(` ${x.n} `, ' ').trim(), town = !!x.c && (` ${rest} `.includes(` ${x.c} `) || ` ${x.n} `.includes(` ${x.c} `));
      if(!other(x)) r = town || (!rest && I.alone(x)) ? { sure:x.o, maybe:null } : { sure:null, maybe:x.o };
    } else if(!full.length){
      const S = I.list.map(x=>({ x, d:x.d.filter(has).length, t:has(x.c) })).filter(z=>(z.d && !other(z.x)) || (z.t && I.towns.get(z.x.c)===1)).map(z=>({ o:z.x.o, s:z.d*2+(z.t ? 1 : 0) })).sort((a, b)=>b.s-a.s);
      if(S.length && (S.length===1 || S[0].s>S[1].s)) r = { sure:null, maybe:S[0].o };
    }
    found.set(p, r); return r;
  }

  /* ═════════ czy to wygląda na wydarzenie saunowe ═════════
     Słowa są w assets/aw-ics.js, wspólne z bazą. Samo miejsce z mapy niczego nie zaznacza: pod tym adresem bywa też basen z dziećmi. */
  const at = list => new RegExp(`(?:^| )(?:${list})`);
  const memo = f => { const M = new Map(); return x => { if(!M.has(x)){ if(M.size>6000) M.clear(); M.set(x, f(x)); } return M.get(x); }; };
  const kindOf = memo(t=>Ics().titleKind(t));                                  // sauna | private | back | none | other
  const doubt = memo(t=>{ if(Ics().hasContact(t)) return 'contact'; const k = Ics().titleKind(t); return k==='private' || k==='back' || k==='none' ? k : null; });   // powód, dla którego o tytuł trzeba zapytać
  const looksSauna = ev => kindOf(ev.title)==='sauna' && !doubt(ev.title);
  // wydarzenie z portalu, które ktoś dodał sobie do kalendarza i teraz wraca
  const already = ev => { const id = (/^event-(\d+)@aufguss\.world$/.exec(ev.uid)||[])[1], t = plain(ev.title), d = ev.start.slice(0, 10); return (W.AUFGUSS_EVENTS||[]).some(e=>!e.imported && (String(e.id)===id || (e.start===d && [e.title, e.titleOrig].some(x=>x && plain(x)===t)))); };
  function guessType(title){
    const t = plain(title);
    if(at('szkoleni|warsztat|kurs(?:y|u|ow)?(?: |$)|workshop|schulung|skoleni|seminar|training|course|ausbildung').test(t)) return 'szkolenie';
    if(at('turniej|mistrzostw|puchar|zawody|championship|meisterschaft|mistrovstv|contest').test(t)) return 'turniej';
    if(/saunanacht|sauna night|aufgussnacht|aufguss night/.test(t) || (at('noc(?: |$)|nocn|nacht|night').test(t) && /saun|aufgu[sz]/.test(t))) return 'noc-aufguss';
    return 'ceremonia';
  }
  const wordHit = (title, words) => { const t = ` ${plain(title)}`; return words.some(w=>t.includes(` ${w}`)); };   // od początku słowa: „saun” znajdzie „saunowa”

  /* ═════════ rola ═════════ */
  const MEN = new Set(['kuba','barnaba','kosma','bonawentura','jarema','luca','andrea','nikita','sasha','misha','mischa','ilja','joshua','nicola','mika','jukka','pekka']);
  const female = memo(name=>{                                                 // wydarzeń portalu jest kilkaset, a pytanie pada przy każdym wierszu
    const n = plain(name), R = (W.AUFGUSS_EVENTS||[]).filter(e=>!e.imported).flatMap(e=>e.masters||[]).filter(m=>plain(m.name)===n).map(m=>m.role);
    if(R.some(r=>/(ka|ąca)$/.test(r))) return true; if(R.some(r=>/(dent|nik|ący)$/.test(r))) return false;
    const first = n.split(' ')[0]||''; return /a$/.test(first) && !MEN.has(first);
  });
  const ROLES = { r:['rezydent','rezydentka'], p:['prowadzący','prowadząca'], o:['organizator','organizatorka'], z:['zawodnik','zawodniczka'], g:['gość','gość'], s:['sędzia','sędzia'] };
  const FITS = { ceremonia:'rgp', 'noc-aufguss':'rgp', szkolenie:'pg', turniej:'ozs' };
  function roleList(type, name, now){ const i = female(name) ? 1 : 0, L = [...FITS[type]].map(k=>ROLES[k][i]), other = [...FITS[type]].map(k=>ROLES[k][1-i]); return [...new Set([...L, ...(now ? [now] : []), ...other])]; }
  function ownPlaces(c){                                                       // obiekty z konta saunamistrza; own.list zna też przykładowy profil bez własnego zapisu
    const S = W.AWSmVenues; if(c.owner!=='saunamaster' || !S) return [];
    const d = S.own.list({ name:c.name }), L = S.ownVenues(c.name) || d.venues.map(v=>({ ...v, is_home:same(v.id, d.home) })); return L.filter(v=>v.status!=='declined' && objById(v.id));
  }
  function guessRole(c, type, venueId){
    const i = female(c.name) ? 1 : 0; if(type==='szkolenie') return ROLES.p[i]; if(type==='turniej') return ROLES.o[i];
    return ownPlaces(c).some(v=>v.is_home && same(v.id, venueId)) ? ROLES.r[i] : 'gość';
  }
  const confirmed = (name, vid) => !!W.AWSmVenues && W.AWSmVenues.team(vid).some(x=>plain(x.name)===plain(name));
  function typesFor(c){ if(c.owner==='venue') return TYPES; const Au = W.AufgussAuth, u = Au && Au.current && Au.current(), R = c.roles || (u && u.roles) || []; return TYPES.filter(t=>t==='szkolenie' ? R.includes('szkoleniowiec') : t==='turniej' ? R.includes('organizator') : true); }

  /* ═════════ wydarzenie z kalendarza i jego wersja dla portalu ═════════ */
  // Google po zmianie „tego i następnych” nadaje reszcie serii nowy uid; bez końcówki poznajemy, że to dalej te same terminy
  const base = uid => Ics() ? Ics().baseUid(uid) : String(uid);
  const keyOf = ev => `${base(ev.uid)}|${ev.key.slice(ev.key.lastIndexOf('|')+1)}`;
  const guessOf = (c, ev) => { const type = guessType(ev.title), venueId = c.owner==='venue' ? null : (matchPlace(ev.location).sure||{}).id; return { type, venueId:venueId==null ? null : venueId, role:'gość' }; };
  function view(s, e){                                                         // s: źródło albo kontekst ekranu; potrzebne: owner, venueId, types
    const o = e.own||{}, g = e.guess||{}, type = o.type || g.type, id = s.owner==='venue' ? s.venueId : o.venueId!=null ? o.venueId : o.place ? null : g.venueId, venue = objById(id), place = venue ? '' : o.place||'', title = o.title || e.title;
    const needs = []; if(!venue && !place) needs.push('place'); if(!s.types.includes(type)) needs.push('type'); if(!title || title==='Bez tytułu') needs.push('title');
    return { title, type, scope:o.scope||'lokalne', venue, place, role:o.role || g.role, needs };
  }
  function toEvent(s, e){
    const v = view(s, e); if(v.needs.length) return null;
    return { id:e.pid, title:v.title, type:v.type, scope:v.scope, start:e.d.start, end:e.d.end, time:e.d.time, endTime:e.d.endTime,
      venue:v.venue ? { name:v.venue.name, city:v.venue.city, country:v.venue.country, flag:v.venue.flag } : { name:v.place, city:'', country:'', flag:'', free:true }, objId:v.venue ? v.venue.id : null,
      masters:s.owner==='saunamaster' ? s.ownerName ? [{ name:s.ownerName, role:v.role }] : [] : (e.own.masters||[]).map(m=>({ ...m })), rankingPoints:0, imported:true, byVenue:s.owner==='venue', source:{ kind:'calendar' },
      ...(s.kind==='sample' ? { desc:'Przykładowe wydarzenie. Widać je tylko w tej przeglądarce.' } : {}) };
  }
  const live = e => e.state==='active' && e.decision==='shown';
  const eventsOf = s => s.events.filter(live).map(e=>toEvent(s, e)).filter(Boolean);
  function publicEvents(){
    // ten sam występ w kalendarzu saunamistrza, drugiej osoby i obiektu to jedno wydarzenie
    const out = new Map();
    load().sources.flatMap(eventsOf).forEach(e=>{
      const k = [plain(e.title), e.start, e.time||'', e.objId!=null ? `#${e.objId}` : plain(e.venue.name)].join('|'), x = out.get(k); if(!x){ out.set(k, e); return; }
      e.masters.forEach(m=>{ if(!x.masters.some(y=>plain(y.name)===plain(m.name))) x.masters.push(m); }); x.byVenue = x.byVenue || e.byVenue;
    });
    return [...out.values()].sort((a, b)=>a.start.localeCompare(b.start) || String(a.time||'').localeCompare(String(b.time||'')) || a.id-b.id);
  }
  const atVenue = (e, vid) => same(e.objId, vid) && (!!e.byVenue || (e.masters||[]).some(m=>confirmed(m.name, vid)));   // cudzy wpis trafia na kartę obiektu dopiero po potwierdzeniu saunamistrza przez obiekt
  function eventsFor(q){
    if(q && q.venueId!=null) return publicEvents().filter(e=>atVenue(e, q.venueId));
    const id = q && q.saunamasterId; if(id==null) return [];
    const ids = new Set(load().sources.filter(s=>s.owner==='saunamaster' && (s.ownerId===String(id) || plain(s.ownerName)===plain(id))).flatMap(eventsOf).map(e=>`${plain(e.title)}|${e.start}|${e.time||''}`));
    const names = load().sources.filter(s=>s.owner==='saunamaster' && s.ownerId===String(id)).map(s=>plain(s.ownerName)).concat(plain(id));
    return publicEvents().filter(e=>ids.has(`${plain(e.title)}|${e.start}|${e.time||''}`) && e.masters.some(m=>names.includes(plain(m.name))));
  }
  let placed;                                                                  // stan magazynu, z którym zbudowano stronę
  function register(){
    const L = W.AUFGUSS_EVENTS = W.AUFGUSS_EVENTS || []; for(let i = L.length-1; i>=0; i--) if(L[i].imported) L.splice(i, 1);
    const E2 = publicEvents(); L.push(...E2); placed = cacheRaw; return E2.length;
  }
  W.addEventListener('pageshow', e=>{ if(!e.persisted || placed===undefined) return; load(); if(cacheRaw!==placed) W.location.reload(); });
  function status(c){
    const s = sourceOf(c); if(!s) return { connected:false, shown:0, waiting:0, needs:0, todo:0 };
    const L = s.events.filter(e=>e.state==='active' && e.d.end>=today()), on = L.filter(live), needs = on.filter(e=>view(s, e).needs.length).length, waiting = L.length-on.length;
    return { connected:true, shown:on.length-needs, waiting, needs, todo:waiting+needs };
  }

  /* ═════════ zapis wyboru i kolejne sprawdzenia ═════════ */
  const pidOf = (c, key) => 1e12+hash(`${c.owner}|${c.id}|${key}`)%2**40;
  const facts = ev => ({ uid:ev.uid, title:str(ev.title, 300), start:ev.start, end:ev.end, allDay:ev.allDay, location:str(ev.location, 300), recurring:!!ev.recurring, d:Ics().portalDates(ev) });
  const withRole = (c, s, e) => { const v = view(s, e); e.guess.role = guessRole(c, v.type, v.venue && v.venue.id); return e; };
  function commit(c, plan){                                                    // plan: { srcId, rows, rule, fresh, meta }
    return write(st=>{
      const now = new Date().toISOString(); let s = st.sources.find(x=>mine(x, c));
      if(!s || s.id!==plan.srcId){ st.sources = st.sources.filter(x=>!mine(x, c)); s = { id:`cal${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, owner:c.owner, ownerId:String(c.id), ownerName:c.name, venueId:c.owner==='venue' ? c.venueId : null, connectedAt:now, checkedAt:now, events:[], skipped:{}, series:{}, log:[], logAt:'', ...plan.meta }; st.sources.push(s); }
      s.types = c.types; s.ownerName = c.name; if(plan.rule) s.rule = plan.rule;
      const was = new Map(s.events.map(e=>[e.key, e])), touched = new Set(plan.rows.map(r=>r.key)), next = s.events.filter(e=>!touched.has(e.key)), sums = new Map();
      plan.rows.forEach(r=>{
        if(r.priv) return; const old = was.get(r.key), m = mark(r.key);
        if(old && old.decision==='waiting' && !r.on && !r.skip){ next.push(withRole(c, s, { ...old, own:cleanOwn(r.own) })); return; }   // brak decyzji to nie „pomiń”: czeka dalej
        if(r.recurring){ const b = mark(base(r.uid)), x = sums.get(b) || [0, 0]; x[r.on ? 0 : 1]++; sums.set(b, x); }
        if(!r.on){ s.skipped[m] = 1; return; }
        delete s.skipped[m];
        next.push(withRole(c, s, { key:r.key, uid:r.uid, title:r.title, start:r.start, end:r.end, allDay:r.allDay, location:r.location, recurring:r.recurring, d:r.d, state:'active', decision:'shown', how:old && old.decision==='shown' ? old.how : 'person', own:cleanOwn(r.own), guess:{ ...r.guess }, pid:pidOf(c, r.key) }));
      });
      sums.forEach(([on, off], b)=>{ if(off) s.series[b] = on ? 'mixed' : 'off'; else if(plan.fresh || !s.series[b]) s.series[b] = 'on'; });
      s.events = next.sort((a, b)=>a.start.localeCompare(b.start)); return s.id;
    });
  }
  // nowe wydarzenie zgodnie z regułą: 'shown', 'waiting' albo null (pomijamy). sib: pokazany termin tej samej serii z tym samym tytułem; passed: pominęła je kiedyś reguła słów
  function decide(c, s, ev, sib, passed){
    const ser = ev.recurring && s.series[mark(base(ev.uid))], why = doubt(ev.title), mode = s.rule.mode;
    if(ser==='on' && sib) return why==='contact' && !sib.own.title ? 'waiting' : 'shown'; if(ser==='off' || already(ev)) return null;
    if(mode==='pick') return kindOf(ev.title)==='sauna' ? 'waiting' : null; if(mode==='words' && !wordHit(ev.title, s.rule.words)) return null;
    return why || passed || !c.types.includes(guessType(ev.title)) ? 'waiting' : 'shown';
  }
  // nowy tytuł pokazanego wydarzenia: powód, żeby zdjąć je z portalu, albo null
  function refused(s, e, title){
    const why = doubt(title), W1 = s.rule.words, words = s.rule.mode==='words', hit = words && wordHit(title, W1); if(why) return why;
    if(words && !hit && (e.how==='rule' || wordHit(e.title, W1))) return 'words'; return kindOf(title)==='sauna' || hit || s.rule.mode==='all' ? null : 'other';
  }
  const HELD = { contact:'W nowym tytule jest telefon albo e-mail.', none:'W kalendarzu nie ma już tytułu.', private:'Nowy tytuł wygląda na sprawę prywatną.', back:'Nowy tytuł wygląda na sprawę wewnętrzną.', words:'W nowym tytule nie ma słowa z Twojej reguły.', other:'Nowy tytuł nie wygląda na saunowy.' };
  function sync(c, res, meta, force){
    const s0 = sourceOf(c); if(!s0) return { gone:true };
    const seen = new Map(); res.events.forEach(ev=>{ const k = keyOf(ev), x = seen.get(k); if(!x || x.cancelled) seen.set(k, ev); });
    const inside = e => e.start.slice(0, 10)>=res.from && e.start.slice(0, 10)<=res.to, known = s0.events.filter(e=>e.state==='active' && inside(e) && e.d.end>=today()), bases = new Set(res.events.map(e=>base(e.uid)));
    if(!force && known.length && !known.some(e=>bases.has(base(e.uid)))) return { other:true, known:known.length };   // nic wspólnego: raczej inny kalendarz niż same odwołania
    const unsure = new Set((res.unsure||[]).map(base)), rep = { added:0, changed:0, cancelled:0, held:0, waiting:0, passed:0, partial:!!res.partial };
    write(st=>{
      const s = st.sources.find(x=>x.id===s0.id); if(!s) return; const log = [], keep = [], say = (kind, title, text) => log.push({ kind, title, text });
      s.types = c.types;
      s.events.forEach(e=>{
        const ev = seen.get(e.key), shown = live(e), title = view(s, e).title; seen.delete(e.key);
        if(ev && ev.private){ if(shown){ say('cancelled', title, 'W kalendarzu oznaczono je jako prywatne, więc zniknęło z portalu.'); rep.cancelled++; } return; }
        if((ev && ev.cancelled) || (!ev && !res.partial && !unsure.has(base(e.uid)) && inside(e))){
          if(e.decision!=='shown') return;                                     // niepokazane znika bez śladu
          if(e.state==='active'){ e.state = 'cancelled'; e.goneAt = today(); if(e.d.end>=today()){ say('cancelled', title, `${whenText(e.d)}. Nie ma go już na portalu.`); rep.cancelled++; } } keep.push(e); return;
        }
        if(!ev){ keep.push(e); return; }
        const f = facts(ev), moved = JSON.stringify(f.d)!==JSON.stringify(e.d), place = plain(f.location)!==plain(e.location), renamed = f.title!==e.title, name = renamed && !e.own.title, back = e.state==='cancelled';
        const bad = name && e.decision==='shown' ? refused(s, e, f.title) : null;
        if(name && e.decision!=='shown' && !e.held && !decide(c, s, ev, null)){ s.skipped[mark(e.key)] = 1; return; }                    // czekało, a teraz to już nic saunowego
        if(bad){ e.decision = 'waiting'; e.held = true; if(f.d.end>=today()){ say('held', title, `${whenText(f.d)}. ${HELD[bad]} Zdjęliśmy je z portalu i czekamy na Twoją decyzję.`); rep.held++; } }
        else if(e.decision==='shown' && f.d.end>=today()){
          if(back){ say('added', title, `${whenText(f.d)}. Wróciło do kalendarza.`); rep.added++; }
          else if(moved || place || name){ const T = []; if(moved) T.push(`Było: ${whenText(e.d)}. Jest: ${whenText(f.d)}.`); if(name) T.push(`Nowy tytuł: ${f.title}.`); if(place) T.push(e.own.venueId!=null || e.own.place || c.owner==='venue' ? `W kalendarzu zmieniło się miejsce${f.location ? ` na: ${f.location}` : ''}. Na portalu zostaje Twój wybór, sprawdź go.` : 'Zmieniło się miejsce.'); say('changed', title, T.join(' ')); rep.changed++; }
        }
        Object.assign(e, f, { state:'active' }); delete e.goneAt; if(renamed || place) e.guess = guessOf(c, ev); keep.push(withRole(c, s, e));
      });
      const placeOf = new Map(); keep.forEach(e=>{ if(e.location && (e.own.venueId!=null || e.own.place)) placeOf.set(plain(e.location), e.own); });
      seen.forEach((ev, key)=>{
        const m = mark(key), was = s.skipped[m]; if(ev.private || ev.cancelled || (was && was!==2)) return; const f = facts(ev); if(f.d.end<today()) return;    // 2: pominęła je reguła słów, więc inna reguła jeszcze je obejrzy
        const sib = keep.filter(e=>e.decision==='shown' && e.title===f.title && base(e.uid)===base(ev.uid)).pop(), what = decide(c, s, ev, sib, was===2 && s.rule.mode==='all');
        if(!what){ const words = s.rule.mode==='words'; s.skipped[m] = words ? 2 : 1; if(!words && !was && !(ev.recurring && s.series[mark(base(ev.uid))]==='off')) rep.passed++; return; }
        delete s.skipped[m];
        const e = { key, ...f, state:'active', decision:what, how:'rule', own:ev.recurring && sib ? { ...sib.own } : {}, guess:guessOf(c, ev), pid:pidOf(c, key) }, known2 = placeOf.get(plain(f.location));
        if(known2 && f.location && e.own.venueId==null && !e.own.place && e.guess.venueId==null) Object.assign(e.own, known2.venueId!=null ? { venueId:known2.venueId } : { place:known2.place });   // to miejsce użytkownik już raz wskazał
        keep.push(withRole(c, s, e)); if(what==='shown'){ rep.added++; say('added', view(s, e).title, `${whenText(f.d)}.`); } else rep.waiting++;
      });
      const old = shiftDay(today(), -30); s.events = keep.filter(e=>!(e.d.end<today() && e.decision==='waiting') && !(e.state==='cancelled' && (e.goneAt||'')<old)).sort((a, b)=>a.start.localeCompare(b.start));
      Object.assign(s, meta, { checkedAt:new Date().toISOString() }); if(log.length){ s.log = log.slice(0, 200); s.logAt = s.checkedAt; }
    });
    return rep;
  }
  const disconnect = c => write(st=>{ st.sources = st.sources.filter(s=>!mine(s, c)); });

  /* ═════════ skąd czytamy: plik, ZIP z Google, adres, przykład ═════════ */
  const isLocal = () => ['localhost','127.0.0.1','[::1]'].includes((W.location||{}).hostname);
  async function call(path, opts, ms, stop){
    const k = new AbortController(), t = setTimeout(()=>k.abort(), ms); if(stop) stop.addEventListener('abort', ()=>k.abort());
    try{ const r = await W.fetch(config.server+path, { ...opts, signal:k.signal, referrerPolicy:'no-referrer', credentials:'omit' }); return { ok:r.ok, status:r.status, data:await r.json().catch(()=>null) }; }
    catch(e){ return { ok:false, status:0, data:null }; } finally { clearTimeout(t); }
  }
  // z opublikowanej strony nie pytamy programu na tym komputerze: przeglądarka pokazałaby gościowi okno o dostęp do sieci lokalnej
  async function serverReady(){ if(!config.server || typeof W.fetch!=='function' || (/\/\/(localhost|127\.0\.0\.1)/.test(config.server) && !isLocal())) return false; const r = await call('/health', {}, config.healthTimeoutMs); return !!(r.ok && r.data && r.data.ok); }
  async function readAddress(url, tz, stop){
    const r = await call('/calendar/read', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ url, tz }) }, config.readTimeoutMs, stop);
    if(r.ok && r.data && Array.isArray(r.data.events)) return { ok:true, res:{ ...r.data, ok:true, name:(r.data.calendar||{}).name||'', warnings:(Array.isArray(r.data.warnings) ? r.data.warnings : []).filter(w=>isObj(w) && Ics().TEXTS[w.code]).map(w=>({ code:w.code, text:Ics().TEXTS[w.code] })) }, meta:{ kind:'address', name:str((r.data.calendar||{}).name, 200), masked:Ics().maskAddress(url), file:'', tz:r.data.tz||tz } };
    const code = r.status ? String((r.data && r.data.code) || 'failed') : 'offline'; throw E(code, Object.prototype.hasOwnProperty.call(ADDRESS_ERR, code) ? ADDRESS_ERR[code] : ADDRESS_ERR.failed);
  }
  // tekstu z serwera nigdy nie pokazujemy: mógłby mieć w sobie kawałek tajnego adresu
  const ICAL = 'Adres w formacie iCal zwykle kończy się na .ics.', ADDRESS_ERR = {
    no_url:'Wklej adres kalendarza.', bad_url:`Ten adres jest niepoprawny. ${ICAL}`, page:`To jest adres strony, a nie kalendarza. ${ICAL}`, not_calendar:`Pod tym adresem nie ma kalendarza. ${ICAL}`,
    not_public:'Pod tym adresem nie ma kalendarza albo nie jest on udostępniony. Sprawdź udostępnianie i skopiuj adres jeszcze raz.', robots:'Serwis z tym kalendarzem nie pozwala programom czytać go spod adresu. Wgraj kalendarz jako plik.',
    insecure:'Serwis z tym kalendarzem kieruje nas na adres bez szyfrowania, więc go nie czytamy. Wgraj kalendarz jako plik.', blocked:'Serwis z tym kalendarzem chwilowo nas nie wpuszcza. Spróbuj za kilka godzin albo wgraj plik.',
    too_large:'Ten kalendarz jest za duży: przyjmujemy do 5 MB. Załóż osobny kalendarz na wydarzenia saunowe i dodaj tylko jego.', unavailable:'Nie udało się połączyć z tym kalendarzem. Spróbuj za kilka minut albo wgraj plik.', busy:'Czytamy teraz inne kalendarze. Spróbuj za chwilę.',
    offline:'Program, który czyta adresy, nie odpowiedział. Spróbuj jeszcze raz albo wgraj plik.', failed:'Nie udało się odczytać tego kalendarza. Sprawdź adres i spróbuj jeszcze raz albo wgraj plik.' };
  const BAD_ZIP = 'Nie umiemy otworzyć tego archiwum. Rozpakuj je na komputerze i wybierz plik z końcówką .ics.', MAX_ZIP = 25*1024*1024;
  async function unzip(file){                                                  // Google pakuje eksport wszystkich kalendarzy do ZIP
    if(file.size>MAX_ZIP) throw E('zip', 'To archiwum jest za duże. Rozpakuj je i wybierz plik z końcówką .ics.');
    const buf = await file.arrayBuffer(), V = new DataView(buf), out = []; let end = -1;
    for(let i = buf.byteLength-22; i>=0 && i>=buf.byteLength-65557; i--) if(V.getUint32(i, true)===0x06054b50){ end = i; break; }
    if(end<0) throw E('zip', BAD_ZIP);
    try{ let p = V.getUint32(end+16, true); const n = V.getUint16(end+10, true);
      for(let i = 0; i<n && i<2000; i++){
        if(V.getUint32(p, true)!==0x02014b50) throw 0; const nl = V.getUint16(p+28, true), name = new TextDecoder().decode(new Uint8Array(buf, p+46, nl)), at0 = V.getUint32(p+42, true);
        if(/\.ics$/i.test(name) && !/^__MACOSX/.test(name)) out.push({ name:name.split('/').pop().replace(/\.ics$/i, ''), locked:!!(V.getUint16(p+8, true)&1), method:V.getUint16(p+10, true), size:V.getUint32(p+20, true), full:V.getUint32(p+24, true), at:at0+30+V.getUint16(at0+26, true)+V.getUint16(at0+28, true) });
        p += 46+nl+V.getUint16(p+30, true)+V.getUint16(p+32, true); }
    }catch(e){ throw E('zip', BAD_ZIP); }
    if(!out.length) throw E('zip', 'W tym archiwum nie ma kalendarza, czyli pliku z końcówką .ics.');
    return out.map(x=>({ name:x.name, open:async()=>{
      const max = Ics().LIMITS.bytes, big = () => E('too_large', Ics().TEXTS && Ics().TEXTS.too_large || 'Ten kalendarz jest za duży.'); if(x.full>max) throw big();
      if(x.locked || ![0, 8].includes(x.method) || x.at+x.size>buf.byteLength) throw E('zip', BAD_ZIP);
      const raw = new Uint8Array(buf, x.at, x.size); if(!x.method) return raw; if(typeof W.DecompressionStream!=='function') throw E('zip', BAD_ZIP);
      try{ const r = new Blob([raw]).stream().pipeThrough(new W.DecompressionStream('deflate-raw')).getReader(), parts = []; let sum = 0;
        for(;;){ const { done, value } = await r.read(); if(done) break; sum += value.length; if(sum>max){ r.cancel(); throw big(); } parts.push(value); }
        const all = new Uint8Array(sum); let o = 0; parts.forEach(b=>{ all.set(b, o); o += b.length; }); return all;
      }catch(e){ throw e.code ? e : E('zip', BAD_ZIP); } } }));
  }
  async function readFile(file, tz, pick){                                     // pick(nazwy): pytanie, który kalendarz z archiwum
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer()); let res, name = file.name;
    if(head[0]===0x50 && head[1]===0x4b){ const L = await unzip(file), i = L.length>1 ? await pick(L.map(x=>x.name)) : 0; if(i==null) throw E('stop', ''); res = Ics().parse(await L[i].open(), { tz }); name = `${L[i].name}.ics`; }
    else res = await Ics().readFile(file, { tz });
    if(!res.ok) throw E(res.error.code, res.error.text);
    return { ok:true, res, meta:{ kind:'file', name:str(res.name, 200), masked:'', file:str(name, 200), tz:res.tz||tz } };
  }
  async function readSample(c, step, tz){
    let text; try{ const r = await W.fetch(new URL('../data/calendar-sample.ics', HERE || W.location.href)); if(!r.ok) throw 0; text = await r.text(); }catch(e){ throw E('sample', 'Nie udało się wczytać przykładu. Odśwież stronę i spróbuj jeszcze raz.'); }
    const t = today(), monday = shiftDay(t, -((new Date(`${t}T12:00:00Z`).getUTCDay()+6)%7)), a = /X-AW-ANCHOR:(\d{4})(\d\d)(\d\d)/.exec(text), by = Math.round((Date.parse(monday)-Date.parse(`${a[1]}-${a[2]}-${a[3]}`))/864e5);
    text = text.replace(/BEGIN:VEVENT[\s\S]*?END:VEVENT\r?\n/g, b=>{
      const own = k => (new RegExp(`^${k}:(.*?)\\r?$`, 'm').exec(b)||[])[1]; if(own('X-AW-FOR')!==c.owner || (own('X-AW-STEP') && +own('X-AW-STEP')!==step)) return '';
      return b.replace(/^(DTSTART|DTEND|RECURRENCE-ID|EXDATE)([^:\r\n]*):(\d{4})(\d\d)(\d\d)/gm, (m, k, p, y, mo, d)=>`${k}${p}:${shiftDay(`${y}-${mo}-${d}`, by).replace(/-/g, '')}`); });
    const res = Ics().parse(text, { tz }); if(!res.ok) throw E(res.error.code, res.error.text);
    return { ok:true, res, meta:{ kind:'sample', name:'Kalendarz pokazowy', masked:'', file:'', tz:res.tz||tz, step } };
  }

  /* ═════════ ekran ═════════ */
  let seq = 0; const mounted = new WeakMap(), secrets = new Map();               // adresy kalendarzy: tylko w pamięci tej strony
  const FILE_STEPS = ['Na komputerze otwórz Kalendarz Google.', 'Po lewej najedź na swój kalendarz, kliknij trzy kropki, a potem „Ustawienia i udostępnianie”.', 'Kliknij „Eksportuj kalendarz” i wybierz tutaj pobrany plik.'];
  const ADDRESS_STEPS = ['Na komputerze otwórz Kalendarz Google i wejdź w „Ustawienia”.', 'Po lewej kliknij swój kalendarz, a potem „Integrowanie kalendarza”.', 'Skopiuj „Tajny adres w formacie iCal” i wklej go tutaj. Jeśli kalendarz jest publiczny, wystarczy adres publiczny.'];
  const SECRET = 'Tajny adres otwiera cały kalendarz, więc traktuj go jak hasło. Gdyby trafił w obce ręce, kliknij obok niego w Google „Resetuj”: stary adres przestanie działać.';
  const SECRET_ANY = 'Taki adres otwiera cały kalendarz, więc traktuj go jak hasło. Gdyby trafił w obce ręce, wyłącz w swoim kalendarzu udostępnianie: stary adres przestanie działać.';
  const GOOGLE_LATER = 'Z Kalendarza Google skorzystasz na razie przez plik. Adres z Google: wkrótce.', GOOGLE = /^(?:https?|webcals?):\/\/(?:[\w-]+\.)*google\.[a-z.]{2,6}(?:[/?#:]|$)/i;
  const steps = L => `<ol class="aw-cal-steps">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
  const fileBtn = (text, cls='') => `<label class="aw-btn aw-cal-file ${cls}"><input type="file" class="aw-sr" data-file accept=".ics,.zip,text/calendar,application/zip">${esc(text)}</label>`;
  const btn = (act, text, cls='', more='') => `<button type="button" class="aw-btn ${cls}" data-act="${act}"${more}>${text}</button>`, link = (act, text, more='') => `<button type="button" class="aw-cal-link" data-act="${act}"${more}>${text}</button>`;
  const plate = (r, scope) => A().datePlate({ start:r.d.start, end:r.d.end, scope }, 'aw-plate--sm');

  function mount(root, opts){
    if(!root || !opts || !['saunamaster','venue'].includes(opts.owner) || opts.id==null) return null;
    if(mounted.has(root)) mounted.get(root).destroy();
    const c = { owner:opts.owner, id:String(opts.id), name:str(opts.name, 200), venueId:opts.owner==='venue' ? (opts.venueId!=null ? opts.venueId : opts.id) : null, roles:opts.roles||null }; c.types = typesFor(c);
    if(c.owner==='venue' && !objById(c.venueId)) return null;
    const u = `awcal${++seq}`, off = new AbortController(), on = (t, f, el=root) => el.addEventListener(t, f, { signal:off.signal }), venue = c.owner==='venue';
    const S = { view:'', srcId:null, rows:[], fresh:null, meta:null, rule:{ mode:'pick', words:[] }, filter:'all', open:-1, dirty:false, left:0, odd:[], err:null, rep:null, server:null, stop:null, ask:null, turn:0 };
    root.classList.add('aw-cal'); root.innerHTML = `<p class="aw-sr" role="status" data-say></p><div data-body></div>`;
    const $ = (q, el=root) => el.querySelector(q), $$ = (q, el=root) => [...el.querySelectorAll(q)], body = $('[data-body]'), say = t => { const p = $('[data-say]'); p.textContent = ''; setTimeout(()=>{ p.textContent = t; }, 60); };
    const src = () => sourceOf(c), zone = () => { const o = venue ? objById(c.venueId) : objById((ownPlaces(c).find(v=>v.is_home)||{}).id); return Ics().zoneOf(o ? o.flag : 'pl'); };
    const tell = () => { if(typeof opts.onChange==='function') opts.onChange(status(c)); };
    const h = (text, extra='') => `<h3 class="aw-cal__h" tabindex="-1" data-h>${esc(text)}${extra}</h3>`;
    function go(name, focus=true){ S.view = name; S.open = -1; root.classList.remove('is-editing'); body.innerHTML = VIEW[name](); if(AFTER[name]) AFTER[name](); if(focus){ const x = $('[data-h]'); x.focus({ preventScroll:true }); const y = x.getBoundingClientRect().top; if(y<80 || y>W.innerHeight*.7) x.scrollIntoView({ block:'start', behavior:'instant' }); } }
    const errorBox = () => S.err ? `<div class="aw-cal-note is-err" role="alert"><p>${esc(S.err.text)}</p>${S.err.file ? fileBtn('Wgraj plik', 'aw-btn--secondary aw-btn--sm') : ''}</div>` : '';
    const warnings = () => S.fresh ? S.fresh.warnings.filter(w=>w.code!=='no_events').map(w=>w.text) : [];

    const VIEW = {
      /* ── krok 1: skąd ── */
      start(){
        return `${h('Połącz swój kalendarz')}
          <p class="aw-cal__p">${venue ? 'Prowadzisz grafik obiektu w Kalendarzu Google, Outlooku albo na iPhonie? Portal weźmie z niego wydarzenia i pokaże je w kalendarzu portalu i na karcie obiektu.' : 'Prowadzisz grafik w Kalendarzu Google, Outlooku albo na iPhonie? Portal weźmie z niego Twoje występy i pokaże je w kalendarzu portalu i na Twoim profilu.'} Niczego nie trzeba wpisywać drugi raz.</p>
          <p class="aw-cal__p"><strong>Nic nie trafia na portal samo.</strong> Najpierw zobaczysz listę i zaznaczysz, co pokazać. Uczestników, notatek i linków do spotkań nie pobieramy.</p>
          ${errorBox()}
          <div class="aw-cal-ways">
            <section class="aw-cal-way" data-drop aria-labelledby="${u}w1"><h4 id="${u}w1">Wgraj plik z kalendarza</h4>
              <p>Tak pobierzesz go z Google:</p>${steps(FILE_STEPS)}
              ${fileBtn('Wybierz plik')}
              <p class="aw-cal-way__s">Plik .ics albo .zip. Czyta go Twoja przeglądarka i nigdzie go nie wysyła.</p>
              <details><summary>Mam kalendarz w Outlooku albo Apple</summary><p>Na Macu zaznacz kalendarz i wybierz „Plik”, „Eksportuj”, „Eksportuj”. W Outlooku na stronie wejdź w „Ustawienia”, „Kalendarz”, „Kalendarze udostępnione”, opublikuj kalendarz i otwórz link ICS: pobierze się plik.</p></details></section>
            <section class="aw-cal-way" aria-labelledby="${u}w2"><h4 id="${u}w2">Wklej adres kalendarza</h4><div data-address><p>Sprawdzamy, czy odczyt z adresu teraz działa.</p></div></section>
          </div>
          <div class="aw-cal-more"><p>Chcesz najpierw zobaczyć, jak to działa?</p>${btn('sample', 'Zobacz na przykładzie', 'aw-btn--secondary')}<p class="aw-cal-more__s">Połączenie przez konto Google, bez plików i adresów: wkrótce.</p></div>`;
      },
      reading(){ return `${h('Odczytujemy kalendarz')}<p class="aw-cal__p">To potrwa najwyżej minutę.</p><div class="aw-cal-act">${btn('stop', 'Przerwij', 'aw-btn--secondary')}</div>`; },
      which(){ return `${h('Który kalendarz?')}<p class="aw-cal__p">W archiwum jest ich kilka. Wybierz ten, w którym są ${venue ? 'wydarzenia obiektu' : 'Twoje występy'}.</p><ul class="aw-cal-which">${S.ask.names.map((n, i)=>`<li><button type="button" data-act="which" data-i="${i}">${esc(n)}</button></li>`).join('')}</ul><div class="aw-cal-act">${btn('stop', 'Wróć', 'aw-btn--secondary')}</div>`; },

      /* ── krok 2: lista ── */
      list(){
        const edit = !!S.srcId, L = S.rows, W2 = warnings(), n = L.filter(r=>r.on).length, months = [];
        L.forEach((r, i)=>{ const m = r.d.start.slice(0, 7); if(!months.length || months[months.length-1].m!==m) months.push({ m, L:[] }); months[months.length-1].L.push(i); }); S.months = months;
        const intro = !L.length ? '' : edit && !S.fresh ? 'Widzisz tylko wydarzenia, które trafiły na portal albo czekają na decyzję. Pozostałych nie zapisaliśmy. Żeby coś dodać, sprawdź kalendarz jeszcze raz.'
          : `${edit ? '' : `Znaleźliśmy ${events(L.length)}. ${n ? `Zaznaczyliśmy ${n===1 ? 'jedno, które wygląda' : `${n}, które wyglądają`} na saunowe.` : 'Żadne nie wygląda na saunowe, więc nic nie zaznaczyliśmy.'} `}Tytuły zaznaczonych zobaczą wszyscy; zmienisz je przyciskiem „Zmień”.`;
        return `${h(edit ? 'Wydarzenia z kalendarza' : 'Zaznacz, co pokazać na portalu')}
          ${intro ? `<p class="aw-cal__p">${intro}</p>` : ''}
          ${W2.length ? `<div class="aw-cal-note"><ul>${W2.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}${errorBox()}
          ${!L.length ? `<div class="aw-cal-none"><p>${edit ? 'Nie ma tu teraz żadnych wydarzeń.' : 'W tym kalendarzu nie ma wydarzeń na najbliższy rok. Sprawdź, czy to na pewno ten kalendarz.'}</p></div>` : `
          <div data-gaps></div>
          <div class="aw-cal-tools"><div class="aw-cal-chips" role="group" aria-label="Pokaż na liście" data-chips></div>
            ${L.length>12 ? `<div class="aw-cal-q"><label class="aw-sr" for="${u}q">Szukaj na liście</label>${A().ICON.search}<input class="aw-input" id="${u}q" type="search" placeholder="Szukaj na liście" autocomplete="off" data-q></div>` : ''}</div>
          <div data-list>${months.map((g, k)=>`<section class="aw-cal-month" style="contain-intrinsic-size:auto ${70+g.L.reduce((h0, i)=>h0+(L[i].on ? 112 : 77), 0)}px" data-m="${k}" aria-labelledby="${u}m${k}"><div class="aw-cal-month__h"><h4 id="${u}m${k}">${esc(A().monthLabel(g.m+'-01'))}</h4>${g.L.some(i=>!L[i].priv) ? `<label><input type="checkbox" data-month="${k}"><span><span class="aw-sr">Zaznacz </span>Cały miesiąc<span class="aw-sr">, ${esc(A().monthLabel(g.m+'-01').toLowerCase())}</span></span></label>` : ''}</div><ul>${g.L.map(rowHtml).join('')}</ul></section>`).join('')}</div>
          <p class="aw-cal-nohit" data-nohit hidden>Nic tu nie pasuje.</p>`}
          <div class="aw-cal-bar"><p data-sum></p><div>${L.length ? btn(edit ? 'save' : 'finish', edit ? 'Zapisz' : 'Dalej') : ''}${btn(edit ? 'home' : 'restart', edit ? 'Anuluj' : 'Wróć', 'aw-btn--secondary')}</div></div>`;
      },

      /* ── krok 3: reguła i podsumowanie ── */
      finish(){
        const L = S.rows.filter(r=>r.on), good = L.filter(r=>!view(c, r).needs.length), gaps = L.length-good.length, rest = S.rows.length-L.length, kinds = TYPES.map(t=>[t, good.filter(r=>view(c, r).type===t).length]).filter(x=>x[1]);
        const K = { ceremonia:['ceremonia','ceremonie','ceremonii'], 'noc-aufguss':['noc aufguss','noce aufguss','nocy aufguss'], szkolenie:['szkolenie','szkolenia','szkoleń'], turniej:['turniej','turnieje','turniejów'] };
        const later = venue ? [] : [...new Map(good.map(r=>view(c, r).venue).filter(o=>o && !confirmed(c.name, o.id)).map(o=>[o.id, o])).values()];
        const line = (n, cls, text) => `<li><span class="aw-plate aw-plate--count ${cls}">${n}</span><span>${text}</span></li>`;
        return `${h('Co pokażemy na portalu')}
          <ul class="aw-cal-sum">${line(good.length, good.length ? 'is-on' : '', good.length ? `na portalu: ${kinds.map(([t, n])=>count(n, ...K[t])).join(', ')}. Pokażemy je w kalendarzu portalu i ${venue ? 'na karcie obiektu' : 'na Twoim profilu'}.` : 'na portalu. Na razie nic się nie pojawi.')}
            ${gaps ? line(gaps, 'is-wait', `do uzupełnienia. Pokażemy je, gdy dopiszesz to, czego brakuje. ${link('gaps', 'Uzupełnij teraz')}`) : ''}
            ${rest ? line(rest, '', `tylko w Twoim kalendarzu. Nie zapisujemy ani tytułów, ani dat.`) : ''}</ul>
          ${publicHtml(good)}
          ${later.length ? `<p class="aw-cal__p">${later.length===1 ? `${esc(later[0].name)} nie ma` : `${count(later.length, '', 'obiekty nie mają', 'obiektów nie ma')}`} Cię jeszcze w swoim zespole. Te wydarzenia widać w kalendarzu portalu i na Twoim profilu, a na karcie obiektu pojawią się, gdy obiekt potwierdzi współpracę.</p>` : ''}
          ${ruleHtml()}
          <p class="aw-cal__p">W tej wersji pokazowej wydarzenia widać tylko w tej przeglądarce.</p>${errorBox()}
          <div class="aw-cal-act">${btn('connect', good.length ? 'Pokaż na portalu' : 'Zapisz')}${btn('back', 'Wróć do listy', 'aw-btn--secondary')}</div>`;
      },
      /* ── to samo pytanie przy późniejszych zmianach, tylko o nowe tytuły ── */
      check(){ return `${h('Te tytuły zobaczą wszyscy')}${publicHtml(newOdd())}${errorBox()}<div class="aw-cal-act">${btn('confirm', 'Pokaż na portalu')}${btn('back', 'Wróć do listy', 'aw-btn--secondary')}</div>`; },

      /* ── stan „połączony” ── */
      home(){
        const s = src(), st = status(c), next = s.events.filter(e=>live(e) && e.d.end>=today()).map(e=>toEvent(s, e)).filter(Boolean), file = s.kind==='file', from = s.kind==='address' ? s.masked : s.kind==='file' ? s.file : '';
        const what = s.name && s.name!==from ? s.name : 'Twój kalendarz', R = S.rep;
        const first = 'O te, które wyglądają na prywatne, najpierw pytamy.', RULE = { pick:'Pytamy Cię o każde nowe wydarzenie, które wygląda na saunowe.', all:`Nowe wydarzenia pokazujemy od razu. ${first}`, words:`Od razu pokazujemy nowe wydarzenia ze słowem: ${s.rule.words.join(', ')}. ${first}` };
        const month = next.length ? `&month=${next[0].start.slice(0, 7)}` : '', held = s.events.some(e=>e.held && e.decision!=='shown' && e.d.end>=today());
        const news = !R ? '' : R.partial ? 'Kalendarz odczytaliśmy tylko częściowo, więc niczego nie zdjęliśmy z portalu.' : R.added+R.changed+R.cancelled+R.held+R.waiting ? '' : 'Bez zmian. Na portalu jest to samo co w kalendarzu.';
        const passed = R && R.passed && S.fresh ? `<p class="aw-cal__p">${R.passed===1 ? 'Jedno nowe wydarzenie nie wygląda na saunowe, więc je pominęliśmy.' : `Pominęliśmy ${count(R.passed, 'nowe wydarzenie', 'nowe wydarzenia', 'nowych wydarzeń')}, bo nie wyglądają na saunowe.`} ${link('edit', 'Zobacz listę')}</p>` : '';
        const waitRow = (n, text, act, label) => n ? `<div class="aw-cal-todo"><span class="aw-plate aw-plate--count is-wait">${n}</span><p>${text}</p>${btn(act, label, 'aw-btn--sm')}</div>` : '';
        const KIND = { added:'Nowe', changed:'Zmienione', cancelled:'Odwołane', held:'Zdjęte' };
        return `${h('Kalendarz połączony', s.kind==='sample' ? ' <span class="aw-smv-tag">przykład</span>' : '')}
          <dl class="aw-cal-facts"><div><dt>Kalendarz</dt><dd>${esc(what)}</dd></div>${from ? `<div><dt>${file ? 'Plik' : 'Adres'}</dt><dd>${esc(from)}</dd></div>` : ''}<div><dt>Ostatnio sprawdzony</dt><dd>${esc(stamp(s.checkedAt))}</dd></div></dl>
          <div class="aw-cal-act">${file ? fileBtn('Wgraj nowszy plik') : btn('check', 'Sprawdź teraz')}${btn('edit', 'Zmień wydarzenia', 'aw-btn--secondary')}${link('off', 'Odłącz', ` aria-expanded="false" aria-controls="${u}off"`)}</div>
          <p class="aw-cal__s">${file ? 'Plik nie odświeża się sam. Gdy zmienisz coś w kalendarzu, pobierz go jeszcze raz i wgraj tutaj.' : s.kind==='address' ? 'Na razie sprawdzamy kalendarz wtedy, gdy naciśniesz „Sprawdź teraz”.' : 'Naciśnij „Sprawdź teraz”, a zobaczysz, co się dzieje, gdy w kalendarzu coś się zmieni.'}</p>
          <div id="${u}off" class="aw-cal-ask" hidden><p>Odłączyć kalendarz? ${st.shown ? `${events(st.shown)} ${form(st.shown, 'zniknie', 'znikną', 'zniknie')} z portalu.` : 'Portal przestanie z niego korzystać.'} W samym kalendarzu nic się nie zmieni.${s.kind==='address' ? ` Jeśli to był tajny adres, możesz go dodatkowo unieważnić ${config.googleAddress ? 'w Google przyciskiem „Resetuj”' : 'w ustawieniach swojego kalendarza'}.` : ''}</p><div>${btn('disconnect', 'Odłącz', 'aw-btn--sm')}${btn('keep', 'Zostaw', 'aw-btn--secondary aw-btn--sm')}</div></div>
          <div data-again></div>${errorBox()}
          ${S.other ? `<div class="aw-cal-note is-err" role="alert"><p>To wygląda na inny kalendarz: nie ma w nim ${S.other.known===1 ? 'wydarzenia, które masz' : `żadnego z ${S.other.known} wydarzeń, które masz`} na portalu. Na razie nic nie zmieniliśmy.</p><div>${btn('replace', 'To inny kalendarz, wybieram od nowa', 'aw-btn--sm')}${btn('force', 'To ten sam, tamte są odwołane', 'aw-btn--secondary aw-btn--sm')}${btn('nothing', 'Zostaw, jak było', 'aw-btn--secondary aw-btn--sm')}</div></div>` : ''}
          ${news ? `<p class="aw-cal__p is-news">${news}</p>` : ''}${passed}
          ${waitRow(st.waiting, `${held ? form(st.waiting, 'wydarzenie czeka', 'wydarzenia czekają', 'wydarzeń czeka') : form(st.waiting, 'nowe wydarzenie czeka', 'nowe wydarzenia czekają', 'nowych wydarzeń czeka')} na Twoją decyzję.`, 'new', 'Zobacz i wybierz')}
          ${waitRow(st.needs, `do uzupełnienia. ${st.needs===1 ? 'Brakuje w nim miejsca albo rodzaju, więc nie ma go' : 'Brakuje w nich miejsca albo rodzaju, więc nie ma ich'} jeszcze na portalu.`, 'needs', 'Uzupełnij')}
          ${s.log.length ? `<section class="aw-cal-log"><h4>Co się zmieniło ${s.logAt ? `<span>${esc(stamp(s.logAt))}</span>` : ''}</h4><ul>${s.log.slice(0, 8).map(x=>`<li class="is-${esc(x.kind)}"><span class="k">${KIND[x.kind]||''}</span><span><strong>${esc(x.title)}</strong> ${esc(x.text)}</span></li>`).join('')}</ul>${s.log.length>8 ? `<p class="aw-cal__s">I jeszcze ${count(s.log.length-8, 'zmiana', 'zmiany', 'zmian')}.</p>` : ''}</section>` : ''}
          <section class="aw-cal-next"><h4>Na portalu <span class="aw-plate aw-plate--count">${next.length}</span></h4>${next.length ? `<div class="aw-plan">${next.slice(0, 4).map(e=>A().planRow(e)).join('')}</div><p class="aw-cal-links"><a class="aw-link" href="calendar.html?${venue ? `object=${encodeURIComponent(c.venueId)}` : `master=${encodeURIComponent(c.name)}`}${month}">Zobacz w kalendarzu portalu</a>${venue ? `<a class="aw-link" href="object.html?id=${encodeURIComponent(c.venueId)}#wydarzenia">Zobacz na karcie obiektu</a>` : ''}</p>` : '<p class="aw-cal__p">Na razie nic. Zaznacz wydarzenia przyciskiem „Zmień wydarzenia”.</p>'}</section>
          <section class="aw-cal-next"><h4>Nowe wydarzenia</h4><div data-rule><p class="aw-cal__p">${esc(RULE[s.rule.mode])} ${link('rule', 'Zmień')}</p></div></section>`;
      } };
    const AFTER = {
      start(){ address(); },
      list(){ refresh(); },
      finish(){ hits(); },
      home(){} };

    /* ── adres ── */
    async function address(){
      if(S.server===null) S.server = await serverReady(); const box = $('[data-address]'); if(!box || off.signal.aborted) return;
      const G = config.googleAddress, later = G ? '' : `<p>${GOOGLE_LATER}</p>`;
      box.innerHTML = S.server ? `<form data-form novalidate>${later}
          <div class="aw-field"><label for="${u}a">${G ? 'Adres kalendarza w formacie iCal' : 'Adres innego kalendarza w formacie iCal'}</label><input class="aw-input" id="${u}a" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="${u}ae ${u}as" data-url><p class="aw-cal-err" id="${u}ae" role="alert"></p></div>
          <button type="submit" class="aw-btn">Odczytaj</button></form><p class="aw-cal-way__s" id="${u}as">${G ? SECRET : SECRET_ANY}</p>${G ? `<details open><summary>Skąd wziąć adres w Google</summary>${steps(ADDRESS_STEPS)}</details>` : ''}`
        : `<p>Adres odczytuje program na serwerze portalu, a ten teraz nie działa. Wgraj plik: pokaże te same wydarzenia.</p>${later}${G ? `<details><summary>Skąd wziąć adres w Google</summary>${steps(ADDRESS_STEPS)}<p>${SECRET}</p></details>` : ''}`;
    }
    function againForm(){                                                       // po ponownym otwarciu strony adresu już nie mamy
      const box = $('[data-again]'); box.innerHTML = `<form class="aw-cal-ask" data-form novalidate><div class="aw-field"><label for="${u}a">Wklej adres kalendarza jeszcze raz</label><input class="aw-input" id="${u}a" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="${u}ae ${u}ah" data-url><p class="aw-cal__s" id="${u}ah">Nie zapamiętaliśmy go, bo daje wgląd w cały kalendarz.</p><p class="aw-cal-err" id="${u}ae" role="alert"></p></div><div><button type="submit" class="aw-btn aw-btn--sm">Sprawdź</button>${fileBtn('Wgraj plik', 'aw-btn--secondary aw-btn--sm')}</div></form>`; $('[data-url]').focus();
    }
    function fail(e){ if(e.code==='stop') return null; return { code:e.code, text:e.text || 'Coś poszło nie tak. Spróbuj jeszcze raz.', file:['robots','offline','blocked','not_public','unavailable','busy','server','insecure','failed','page','bad_url','not_calendar'].includes(e.code) }; }
    // jeden odczyt naraz; spóźniony wynik przerwanego odczytu odpada
    async function read(job, slow){
      const turn = ++S.turn, back = src() ? 'home' : 'start'; S.err = S.rep = S.other = null; S.stop = new AbortController(); if(slow) go('reading'); else body.setAttribute('aria-busy', 'true');
      try{ const r = await job(S.stop.signal); if(turn!==S.turn || off.signal.aborted) return; body.removeAttribute('aria-busy'); took(r); }
      catch(e){ if(turn!==S.turn || off.signal.aborted) return; body.removeAttribute('aria-busy'); S.err = fail(e); go(back); }
    }
    function took(r, force){
      const s = src(); S.fresh = r.res; S.meta = r.meta;
      if(!s){ S.srcId = null; S.rule = { mode:'pick', words:[] }; S.rows = rowsOf(null); S.filter = 'all'; S.dirty = false; go('list'); say(`Odczytaliśmy ${events(S.rows.length)}.`); return; }
      const { kind, name, masked, file, tz, step } = r.meta, rep = sync(c, r.res, { kind, name, masked, file, tz, ...(step ? { step } : {}), from:r.res.from, to:r.res.to }, force);
      if(rep.other){ S.other = rep; S.held = r; S.fresh = null; go('home'); return; }
      S.rep = rep; tell(); go('home'); const T = [[rep.added, 'nowe'], [rep.changed, 'zmienione'], [rep.cancelled, 'odwołane'], [rep.held, 'zdjęte z portalu'], [rep.waiting, 'do decyzji']].filter(x=>x[0]); say(`Kalendarz sprawdzony. ${T.length ? T.map(x=>`${x[1]}: ${x[0]}`).join(', ') : 'Bez zmian'}.`);
    }
    const useFile = f => read(()=>readFile(f, zone(), names=>new Promise(done=>{ S.ask = { names, done }; go('which'); })), false);
    function useAddress(input){
      const url = input.value.trim(), err = $(`#${u}ae`), bad = t => { err.textContent = t; input.setAttribute('aria-invalid', 'true'); input.focus(); };
      if(!url) return bad('Wklej adres kalendarza.'); if(!/^(https?|webcals?):\/\/\S+\.\S+/i.test(url)) return bad('To nie wygląda na adres kalendarza. Powinien zaczynać się od https:// i zwykle kończy się na .ics.');
      input.value = ''; if(!config.googleAddress && GOOGLE.test(url)) return bad(`${GOOGLE_LATER} Pobierz go z Google i wgraj.`);
      secrets.set(root, url); fromAddress(url);
    }
    const fromAddress = url => read(async stop=>{ if(!await serverReady()){ S.server = false; throw E('server', 'Program, który czyta adresy, teraz nie działa. Wgraj plik: pokaże te same wydarzenia.'); } S.server = true; return readAddress(url, zone(), stop); }, true);
    const useSample = step => read(()=>readSample(c, step, zone()), false);
    function check(){ const s = src(); if(s.kind==='sample') return useSample(2); const url = secrets.get(root); if(url) return fromAddress(url); againForm(); }

    /* ── lista ── */
    const teamOf = () => venue && W.AWSmVenues ? W.AWSmVenues.team(c.venueId) : [];
    function rowsOf(s){                                                         // wait: czeka na decyzję, więc nigdy nie jest zaznaczone z góry; pub: tytuł, który już widać na portalu
      const known = new Map((s ? s.events : []).filter(e=>e.state==='active').map(e=>[e.key, e])), rows = [], now = today(), seen = new Set(), team = teamOf(), state = e => ({ on:e.decision==='shown', wait:e.decision==='waiting', held:!!e.held, pub:e.decision==='shown' && !view(s, e).needs.length ? view(s, e).title : null });
      if(S.fresh) S.fresh.events.forEach(ev=>{
        if(ev.cancelled) return; const key = keyOf(ev); if(seen.has(key)) return; seen.add(key); const f = facts(ev); if(f.d.end<now) return;
        if(ev.private){ rows.push({ key, ...f, title:'Wydarzenie prywatne', location:'', priv:true, on:false, own:{}, guess:{ type:'ceremonia', venueId:null, role:'gość' } }); return; }
        const e = known.get(key), guess = guessOf(c, ev), sauna = looksSauna(ev), away = venue ? matchPlace(ev.location).sure : null, elsewhere = away && !same(away.id, c.venueId) ? away : null, there = already(ev);
        const own = e ? { ...e.own } : {}; if(!e && team.length){ const M = team.filter(x=>` ${plain(ev.title)} `.includes(` ${plain(x.name)} `)); if(M.length) own.masters = M.map(x=>({ name:x.name, role:masterRole(x, guess.type) })); }
        rows.push({ key, ...f, on:!s && sauna && !elsewhere && !there, ...(e ? state(e) : {}), there, own, guess, elsewhere, near:!venue && kindOf(f.title)==='other' && guess.venueId!=null });
      });
      known.forEach(e=>{ if(!seen.has(e.key) && e.d.end>=now) rows.push({ ...e, own:{ ...e.own }, guess:{ ...e.guess }, ...state(e) }); });
      rows.forEach(r=>{ r.b = base(r.uid); }); return rows.sort((a, b)=>a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'pl'));
    }
    const masterRole = (x, type) => { const i = female(x.name) ? 1 : 0; return type==='szkolenie' ? ROLES.p[i] : type==='turniej' ? ROLES.s[i] : x.home ? ROLES.r[i] : 'gość'; };
    const lookOf = r => view(c, withRole(c, c, r));
    // tytuł wpisany przez użytkownika sprawdzamy tylko pod kątem telefonu i e-maila: resztę napisał z myślą o portalu
    const odd = r => r.own.title ? doubt(r.own.title)==='contact' ? 'contact' : null : doubt(r.title), strange = r => odd(r) || (!r.own.title && kindOf(r.title)==='other' ? 'other' : null);
    const WHY = { contact:' W tytule jest telefon albo e-mail.', private:' Tytuł wygląda na sprawę prywatną.', back:' Tytuł wygląda na sprawę wewnętrzną.', none:' Nie ma tytułu.' };
    const mates = i => { const r = S.rows[i]; return r.wait && r.recurring ? S.rows.map((x, k)=>k).filter(k=>{ const x = S.rows[k]; return x.wait && !x.on && x.b===r.b && x.title===r.title; }) : [i]; };   // czekające terminy jednej serii: jedna decyzja
    function decision(r, i){
      const L = mates(i), n = L.length, sr = `<span class="aw-sr">: ${esc(lookOf(r).title)}, ${esc(dayText(r.d.start, false))}</span>`; if(L[0]!==i) return `<p class="aw-cal-row__note">${r.skip ? 'Pominiemy' : 'Czeka na decyzję'} razem z terminem ${esc(dayText(S.rows[L[0]].d.start, false))}.</p>`;
      if(r.skip) return `<div class="aw-cal-row__ask is-skip"><p>${n>1 ? `Pominiemy ${count(n, 'termin', 'terminy', 'terminów')}` : 'Pominiemy to wydarzenie'}. Zostaje tylko w Twoim kalendarzu.</p><div>${btn('unskip', `Cofnij${sr}`, 'aw-btn--secondary aw-btn--sm', ` data-i="${i}"`)}</div></div>`;
      return `<div class="aw-cal-row__ask"><p><strong>${r.held ? 'Zmienił się tytuł, czeka na decyzję.' : 'Nowe, czeka na decyzję.'}</strong>${WHY[odd(r)]||''}${n>1 ? ` Zdecydujesz od razu o ${n} terminach.` : ''}</p><div>${btn('show', `Pokaż na portalu${sr}`, 'aw-btn--sm', ` data-i="${i}"`)}${btn('skip', `Pomiń${sr}`, 'aw-btn--secondary aw-btn--sm', ` data-i="${i}"`)}</div></div>`;
    }
    const NEED_TYPE = { szkolenie:'Szkolenia pokazuje konto szkoleniowca.', turniej:'Turnieje pokazuje konto organizatora.' };
    function detail(r, i){                                                      // druga linia wiersza i to, co widać tylko przy zaznaczonych
      const v = lookOf(r), hint = r.location ? matchPlace(r.location) : matchPlace(r.title), maybe = hint.maybe || hint.sure;
      const line = `${r.d.start===r.d.end ? `${esc(weekday(r.d.start))}, ` : ''}${esc(hours(r.d))}${r.location && (!r.on || (!venue && !v.venue)) ? `, ${esc(r.location)}` : ''}`;
      if(!r.on){ const note = r.there ? 'To wydarzenie jest już na portalu.' : r.elsewhere ? 'To inny obiekt.' : r.wait ? '' : odd(r)==='contact' ? 'W tytule jest telefon albo e-mail.' : r.near ? 'To miejsce jest na mapie portalu. Zaznacz, jeśli to Twój występ.' : ''; return { v, line:note ? `${line}. ${note}` : line, more:r.wait ? decision(r, i) : '' }; }
      const who = venue ? (r.own.masters||[]).length ? `${r.own.masters.length>1 ? 'prowadzą' : 'prowadzi'} ${r.own.masters.map(m=>m.name).join(', ')}` : '' : v.role, change = `<button type="button" class="aw-cal-link" data-act="open" data-i="${i}" aria-expanded="false">Zmień<span class="aw-sr">: ${esc(v.title)}, ${esc(dayText(r.d.start, false))}</span></button>`;
      const T = [TYPE_NAME[v.type], who, venue ? '' : v.venue ? v.venue.name : v.place].filter(Boolean).join(', '); let ask = '';
      if(v.needs.includes('place')) ask += maybe ? `<div class="aw-cal-row__ask"><p>Czy to ${esc(maybe.name)}, ${esc(maybe.city)}?</p><div>${btn('yes', `Tak<span class="aw-sr">, ${esc(v.title)}, ${esc(dayText(r.d.start, false))}</span>`, 'aw-btn--sm', ` data-i="${i}" data-v="${esc(maybe.id)}"`)}${btn('place', 'Inne miejsce', 'aw-btn--secondary aw-btn--sm', ` data-i="${i}"`)}</div></div>`
        : `<div class="aw-cal-row__ask"><p>Gdzie to będzie? Bez miejsca nie pokażemy tego na portalu.</p><div>${btn('place', `Wskaż miejsce<span class="aw-sr">: ${esc(v.title)}, ${esc(dayText(r.d.start, false))}</span>`, 'aw-btn--sm', ` data-i="${i}"`)}</div></div>`;
      if(v.needs.includes('type')) ask += `<p class="aw-cal-row__warn">${NEED_TYPE[v.type]} Wybierz inny rodzaj, żeby to pokazać.</p>`;
      if(v.needs.includes('title')) ask += '<p class="aw-cal-row__warn">Dopisz tytuł, żeby to pokazać.</p>';
      if(r.elsewhere) ask += `<p class="aw-cal-row__warn">W kalendarzu jest inne miejsce: ${esc(r.elsewhere.name)}. Na portalu pokażemy ${esc(objById(c.venueId).name)}.</p>`;
      const o = odd(r); if(o && o!=='none') ask += `<p class="aw-cal-row__warn">${o==='contact' ? 'W tytule jest telefon albo e-mail. Zmień go, zanim pokażesz wydarzenie wszystkim.' : `Ten tytuł wygląda na ${o==='back' ? 'sprawę wewnętrzną' : 'prywatny'}, a zobaczą go wszyscy. Zmień go albo odznacz wydarzenie.`}</p>`;
      return { v, line, more:`<div class="aw-cal-row__sum"><span>${esc(T)}</span>${change}</div>${ask}` };
    }
    function rowHtml(i){
      const r = S.rows[i], x = detail(r, i), sr = `<span class="aw-sr">${esc(r.d.start===r.d.end ? dayText(r.d.start) : `${dayText(r.d.start)} – ${dayText(r.d.end)}`)}: </span>`;
      if(r.priv) return `<li class="aw-cal-row is-priv" data-i="${i}"><div class="aw-cal-row__l"><span></span>${plate(r, 'lokalne')}<span class="aw-cal-row__m">${sr}<span class="t">Wydarzenie prywatne</span><span class="s">${r.d.start===r.d.end ? `${esc(weekday(r.d.start))}, ` : ''}${esc(hours(r.d))}. Zostaje tylko w Twoim kalendarzu.</span></span></div></li>`;
      return `<li class="aw-cal-row${r.on ? ' is-on' : r.wait ? ' is-wait' : ''}" data-i="${i}"><label class="aw-cal-row__l"><input type="checkbox" data-row="${i}"${r.on ? ' checked' : ''}><span data-plate aria-hidden="true">${plate(r, x.v.scope)}</span><span class="aw-cal-row__m">${sr}<span class="t">${esc(x.v.title)}</span><span class="s">${x.line}</span></span></label><div class="aw-cal-row__x" data-x>${x.more}</div></li>`;
    }
    const li = i => $(`.aw-cal-row[data-i="${i}"]`);
    function paint(i){ const el = li(i); if(!el) return; const r = S.rows[i], x = detail(r, i); el.classList.toggle('is-on', r.on); el.classList.toggle('is-wait', !!r.wait && !r.on); const k = $('[data-row]', el); if(k) k.checked = r.on; $('[data-plate]', el).innerHTML = plate(r, x.v.scope); $('.t', el).textContent = x.v.title; $('.s', el).innerHTML = x.line; $('[data-x]', el).innerHTML = x.more; }
    const tests = { all:()=>true, on:r=>r.on, off:r=>!r.on, needs:r=>r.on && lookOf(r).needs.length>0, new:r=>!!r.wait };
    function refresh(){                                                         // liczniki, miesiące, pasek; wiersze zostają na miejscu
      const L = S.rows; if(!L.length) return; const n = L.filter(tests.on).length, gaps = L.filter(tests.needs), news = L.filter(r=>r.wait && !r.on && !r.skip).length, left = S.left; S.left = 0;
      const F = [['all', 'Wszystkie', L.length], ...(L.some(tests.new) ? [['new', 'Do decyzji', news]] : []), ['on', 'Zaznaczone', n], ['off', 'Niezaznaczone', L.length-n], ...(gaps.length || S.filter==='needs' ? [['needs', 'Do uzupełnienia', gaps.length]] : [])], chips = $('[data-chips]');
      const focused = D.activeElement && chips.contains(D.activeElement) ? D.activeElement.dataset.f : null;
      chips.innerHTML = F.map(([k, t, m])=>`<button type="button" class="aw-chip" data-f="${k}" aria-pressed="${S.filter===k}">${t}<span class="n">${m}</span></button>`).join(''); if(focused){ const b = $(`[data-f="${focused}"]`, chips); if(b) b.focus(); }
      S.months.forEach((g, k)=>{ const b = $(`[data-month="${k}"]`); if(!b) return; const P = g.L.filter(i=>!L[i].priv && (L[i].on || !odd(L[i]))), m = P.filter(i=>L[i].on).length; b.checked = m>0 && m===P.length; b.indeterminate = m>0 && m<P.length; });
      $('[data-sum]').innerHTML = `<strong>Zaznaczone: ${n} z ${L.length}</strong>${gaps.length ? `<span>${gaps.length} do uzupełnienia</span>` : ''}${news ? `<span>${news} ${form(news, 'czeka', 'czekają', 'czeka')} na decyzję</span>` : ''}${left ? `<span class="is-left">${leftText(left)}</span>` : ''}`;
      const bare = gaps.filter(r=>!r.location && !odd(r) && lookOf(r).needs.includes('place')).length, mineV = ownPlaces(c).slice(0, 4);
      $('[data-gaps]').innerHTML = bare>1 && mineV.length ? `<div class="aw-cal-note"><p>${count(bare, 'zaznaczone wydarzenie nie ma', 'zaznaczone wydarzenia nie mają', 'zaznaczonych wydarzeń nie ma')} w kalendarzu miejsca. Ustaw je wszystkim naraz:</p><div>${mineV.map(v=>btn('bulk', esc(objById(v.id).name), 'aw-btn--secondary aw-btn--sm', ` data-v="${esc(v.id)}"`)).join('')}</div></div>` : '';
    }
    function filter(){
      const q = plain(($('[data-q]')||{}).value), t = tests[S.filter] || tests.all; let any = false; $$('[data-month]').forEach(b=>{ b.closest('label').hidden = S.filter==='new'; });   // o czekających decyduje się pojedynczo
      S.months.forEach((g, k)=>{ let m = false; g.L.forEach(i=>{ const r = S.rows[i], ok = t(r) && (!q || plain(`${r.own.title||''} ${r.title} ${r.location} ${dayText(r.d.start)} ${(lookOf(r).venue||{}).name||''}`).includes(q)); const el = li(i); if(el.hidden===ok) el.hidden = !ok; m = m || ok; }); $(`[data-m="${k}"]`).hidden = !m; any = any || m; });
      $('[data-nohit]').hidden = any;
    }
    // zbiorcze zaznaczanie omija tytuły, o które trzeba zapytać: każdy taki zaznacza się osobno
    const leftText = n => `Bez zaznaczenia: ${count(n, 'wydarzenie, które wygląda', 'wydarzenia, które wyglądają', 'wydarzeń, które wyglądają')} na prywatne. Możesz je zaznaczyć pojedynczo.`;
    function setOn(list, on){ let left = 0; const done = list.filter(i=>{ const r = S.rows[i]; if(r.priv || r.on===on) return false; if(on && odd(r)){ left++; return false; } r.on = on; if(on) r.skip = false; return true; }); (done.some(i=>S.rows[i].wait) ? S.rows.map((r, i)=>i).filter(i=>S.rows[i].wait || done.includes(i)) : done).forEach(i=>paint(i)); S.left = left; S.dirty = true; refresh(); if(left) say(leftText(left)); }
    const series = i => { const r = S.rows[i]; return r.recurring ? S.rows.map((x, k)=>k).filter(k=>!S.rows[k].priv && S.rows[k].b===r.b) : [i]; };
    /* ── co zobaczą wszyscy: tytuły z datami, na początku te, które nie wyglądają na saunowe ── */
    const newOdd = () => S.rows.filter(r=>r.on && strange(r) && !lookOf(r).needs.length && lookOf(r).title!==r.pub);
    function publicHtml(L){
      const G = new Map(); L.forEach(r=>{ const t = lookOf(r).title; if(!G.has(t)) G.set(t, []); G.get(t).push(r); }); const A1 = [...G].map(([t, R])=>({ t, R })), bad = A1.filter(g=>strange(g.R[0])), good = A1.filter(g=>!strange(g.R[0])); S.odd = bad;
      const when = R => R.length===1 ? whenText(R[0].d) : `${count(R.length, 'termin', 'terminy', 'terminów')}, ${dayText(R[0].d.start, false)} – ${dayText(R[R.length-1].d.start, false)}`;
      const item = (g, k) => `<li><span><strong>${esc(g.t)}</strong><span class="s">${esc(when(g.R))}</span></span>${k!=null ? btn('untick', `Odznacz<span class="aw-sr">: ${esc(g.t)}</span>`, 'aw-btn--secondary aw-btn--sm', ` data-k="${k}"`) : ''}</li>`;
      const list = (P, f, what) => `<ul>${P.slice(0, 10).map(f).join('')}</ul>${P.length>10 ? `<details><summary>Pokaż ${count(P.length-10, 'pozostały tytuł', 'pozostałe tytuły', 'pozostałych tytułów')}</summary><ul>${P.slice(10).map((g, k)=>f(g, k+10)).join('')}</ul></details>` : ''}`;
      return `${bad.length ? `<section class="aw-cal-pub is-odd"><h4>${bad.length===1 ? 'Sprawdź ten tytuł' : 'Sprawdź te tytuły'}</h4><p>${bad.length===1 ? 'Nie wygląda na saunowy, a zobaczą go wszyscy.' : 'Nie wyglądają na saunowe, a zobaczą je wszyscy.'} ${bad.length>1 ? link('untickall', 'Odznacz wszystkie') : ''}</p>${list(bad, item)}</section>` : ''}
        ${good.length ? `<section class="aw-cal-pub"><h4>Te tytuły i daty zobaczą wszyscy</h4>${list(good, g=>item(g))}</section>` : ''}`;
    }
    // to samo miejsce w kalendarzu znaczy to samo miejsce na portalu, więc wystarczy wskazać je raz
    function setPlace(i, list, put){
      const r = S.rows[i], L = new Set(list); let more = 0;
      if(r.location) S.rows.forEach((x, k)=>{ if(!L.has(k) && !x.priv && plain(x.location)===plain(r.location) && x.own.venueId==null && !x.own.place && x.guess.venueId==null){ L.add(k); if(x.on) more++; } });
      L.forEach(k=>{ const o = S.rows[k].own; delete o.venueId; delete o.place; Object.assign(o, put); if(k!==S.open) paint(k); }); S.dirty = true; refresh();
      say(`Miejsce zapisane.${more ? ` Ustawiliśmy je też w ${more} innych, bo mają w kalendarzu to samo miejsce.` : ''}`);
    }

    /* ── szczegóły jednego wydarzenia ── */
    function openRow(i, field){
      if(S.open>=0) closeRow(false); S.open = i; root.classList.add('is-editing'); const el = li(i), r = S.rows[i], v = lookOf(r), L = series(i), n = L.length, X = $('[data-x]', el), id = `${u}e`;
      const opt = (val, text, now, dis) => `<option value="${esc(val)}"${val===now ? ' selected' : ''}${dis ? ' disabled' : ''}>${esc(text)}</option>`;
      X.innerHTML = `<div class="aw-cal-edit" role="group" aria-label="${esc(v.title)}, szczegóły">
        ${n>1 ? `<fieldset class="aw-cal-scope"><legend>Zmieniam</legend><label><input type="radio" name="${id}s" value="all" checked>wszystkie ${count(n, 'termin', 'terminy', 'terminów')}</label><label><input type="radio" name="${id}s" value="one">tylko ${esc(dayText(r.d.start, false))}</label></fieldset>` : ''}
        <div class="aw-field aw-cal-edit__w"><label for="${id}t">Tytuł na portalu</label><input class="aw-input" id="${id}t" type="text" maxlength="200" value="${esc(v.title)}" data-e="title"></div>
        <div class="aw-field"><label for="${id}k">Rodzaj</label><select class="aw-input" id="${id}k" data-e="type">${TYPES.map(t=>opt(t, `${TYPE_NAME[t]}${c.types.includes(t) ? '' : t==='szkolenie' ? ' (tylko szkoleniowiec)' : ' (tylko organizator)'}`, v.type, !c.types.includes(t))).join('')}</select></div>
        ${venue ? '' : `<div class="aw-field"><label for="${id}r">Twoja rola</label><select class="aw-input" id="${id}r" data-e="role">${roleList(v.type, c.name, v.role).map(x=>opt(x, x, v.role)).join('')}</select></div>`}
        <div class="aw-field"><label for="${id}g">Zasięg</label><select class="aw-input" id="${id}g" data-e="scope">${SCOPES.map(x=>opt(x, A().SCOPE[x].label(), v.scope)).join('')}</select></div>
        ${venue ? `<div class="aw-cal-edit__w" data-who>${whoHtml(r)}</div>
          <div class="aw-field aw-cal-edit__w"><label for="${id}m">Dopisz gościa</label><div class="aw-ts"><input class="aw-input" id="${id}m" type="text" maxlength="120" role="combobox" autocomplete="off" spellcheck="false" aria-expanded="false" aria-controls="${id}ml" aria-autocomplete="list" aria-describedby="${id}mh" data-ts data-guest><div class="aw-ts__res"><div role="listbox" id="${id}ml" aria-label="Saunamistrzowie z portalu"></div></div></div><p class="aw-cal__s" id="${id}mh">Wpisz imię i nazwisko. Osoby bez profilu w portalu też możesz dopisać.</p></div>`
          : `<div class="aw-field aw-cal-edit__w"><label for="${id}p">Miejsce</label><div class="aw-ts"><input class="aw-input" id="${id}p" type="text" role="combobox" autocomplete="off" spellcheck="false" aria-expanded="false" aria-controls="${id}l" aria-autocomplete="list" aria-describedby="${id}ph" value="${esc(v.venue ? v.venue.name : v.place)}" data-ts data-place><div class="aw-ts__res"><div role="listbox" id="${id}l" aria-label="Obiekty z mapy"></div></div></div><p class="aw-cal__s" id="${id}ph">Wpisz nazwę albo miejscowość i wybierz obiekt z listy.</p></div>`}
        <div class="aw-cal-edit__w">${btn('close', 'Gotowe', 'aw-btn--sm')}</div></div>`;
      const f = field==='place' ? $(`#${id}p`) : $(`#${id}t`); f.focus({ preventScroll:true }); if(field==='place') f.select(); X.scrollIntoView({ block:'nearest', behavior:'instant' });   // od razu: pole ma już fokus, a pisanie w trakcie płynnego przewijania wyrzucało listę podpowiedzi za ekran
    }
    // prowadzący w wydarzeniu obiektu: potwierdzony zespół do zaznaczenia, goście dopisani niżej; każdy z rolą
    function whoHtml(r){
      const team = teamOf(), M = r.own.masters||[], v = lookOf(r), by = n => M.find(m=>plain(m.name)===plain(n)), guests = M.filter(m=>!team.some(x=>plain(x.name)===plain(m.name)));
      const role = m => `<select class="aw-input" data-e="mrole" data-n="${esc(m.name)}" aria-label="Rola: ${esc(m.name)}">${[...new Set([...roleList(v.type, m.name, m.role), 'gość'])].map(x=>`<option${x===m.role ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
      return team.length || guests.length ? `<fieldset class="aw-cal-who"><legend>Kto prowadzi</legend><ul>${team.map((x, k)=>{ const m = by(x.name); return `<li><label><input type="checkbox" data-e="master" value="${k}"${m ? ' checked' : ''}>${esc(x.name)}</label>${m ? role(m) : ''}</li>`; }).join('')}${guests.map(m=>`<li><span class="nm">${esc(m.name)}${m.free ? '<span class="s">bez profilu w portalu</span>' : ''}</span>${role(m)}<button type="button" class="aw-cal-link" data-act="drop" data-n="${esc(m.name)}">Usuń<span class="aw-sr">: ${esc(m.name)}</span></button></li>`).join('')}</ul></fieldset>` : '';
    }
    function leaders(fn, focus){                                                // zmiana prowadzących w wybranych terminach
      const L = chosen(); L.forEach(j=>{ const x = S.rows[j]; x.own.masters = fn((x.own.masters||[]).map(m=>({ ...m })), x); if(!x.own.masters.length) delete x.own.masters; if(j!==S.open) paint(j); });
      S.dirty = true; $('[data-who]').innerHTML = whoHtml(S.rows[S.open]); refresh(); const f = focus && $(focus); if(f) f.focus({ preventScroll:true });
    }
    const without = (M, n) => M.filter(m=>plain(m.name)!==plain(n));
    function addGuest(name, free){                                              // osobę z zespołu po prostu zaznaczamy
      const t = teamOf().find(x=>plain(x.name)===plain(name)); leaders((M, x)=>M.some(m=>plain(m.name)===plain(name)) || M.length>=30 ? M : [...M, t ? { name:t.name, role:masterRole(t, lookOf(x).type) } : { name, role:'gość', guest:true, ...(free ? { free:true } : {}) }]); say(`Dopisano: ${name}.`);
    }
    const typedGuest = () => { const i = $('[data-guest]'), t = i ? str(i.value, 120) : ''; if(t.length<3) return; const p = PORTAL().find(x=>plain(x.name)===plain(t)); i.value = ''; addGuest(p ? p.name : t, !p); };
    function closeRow(focus){ const i = S.open; if(i<0) return; typedGuest(); S.open = -1; root.classList.remove('is-editing'); paint(i); refresh(); if(focus){ const b = $('[data-act="open"], [data-act="yes"], [data-act="place"]', li(i)) || $('[data-row]', li(i)); b.focus({ preventScroll:true }); } }
    const chosen = () => { const one = $(`input[name="${u}es"]:checked`); return one && one.value==='all' ? series(S.open) : [S.open]; };
    function edited(f){
      if(S.open<0) return;                                                      // pole znika razem z zamykanym wierszem i jeszcze zgłasza zmianę
      const i = S.open, k = f.dataset.e, L = chosen(), r = S.rows[i]; if(k==='title' && !str(f.value, 200)){ f.value = lookOf(r).title; return; }
      if(k==='master'){ const t = teamOf()[+f.value]; leaders((M, x)=>f.checked ? [...without(M, t.name), { name:t.name, role:masterRole(t, lookOf(x).type) }] : without(M, t.name), `[data-e="master"][value="${+f.value}"]`); return; }
      if(k==='mrole'){ leaders(M=>M.map(m=>plain(m.name)===plain(f.dataset.n) ? { ...m, role:str(f.value, 60) } : m), `[data-e="mrole"][data-n="${CSS.escape(f.dataset.n)}"]`); return; }
      L.forEach(j=>{ const x = S.rows[j]; x.own[k] = k==='title' ? str(f.value, 200) : f.value; if(k==='title' && x.own.title===x.title) delete x.own.title; if(k==='type'){ delete x.own.role; const T = teamOf(); (x.own.masters||[]).forEach(m=>{ const t = T.find(y=>plain(y.name)===plain(m.name)); m.role = t ? masterRole(t, f.value) : 'gość'; }); } if(j!==i) paint(j); });
      S.dirty = true; const v = lookOf(r), el = li(i); $('.t', el).textContent = v.title; $('[data-plate]', el).innerHTML = plate(r, v.scope); refresh();
      if(k==='type' && venue) $('[data-who]').innerHTML = whoHtml(r);
      if(k==='type'){ const role = $('[data-e="role"]'); if(role) role.innerHTML = roleList(v.type, c.name, v.role).map(x=>`<option${x===v.role ? ' selected' : ''}>${esc(x)}</option>`).join(''); }
    }
    /* wybór obiektu albo osoby: pole z podpowiedziami jak w panelu saunamistrzów */
    let hitsL = [], act = -1, quiet = false;
    const PORTAL = () => { const P = W.AUFGUSS_PEOPLE||{}, G = new Set([...(P.saunamistrzowie||[]), ...(P.szkoleniowcy||[]), ...(P.sedziowie||[])].map(p=>p.name)); return A().allPeople().filter(p=>G.has(p.name)); };
    function people(input){
      const q = plain(input.value), words = q.split(' ').filter(Boolean), M = (S.rows[S.open].own.masters||[]).map(m=>plain(m.name)), all = q.length>1 ? PORTAL().filter(p=>words.every(w=>` ${plain(p.name)}`.includes(` ${w}`))) : [], text = str(input.value, 120);
      hitsL = all.filter(p=>!M.includes(plain(p.name))).slice(0, 8).map(p=>({ p })); if(q.length>2 && !M.includes(q) && !all.some(p=>plain(p.name)===q)) hitsL.push({ who:text });
      return hitsL.map((x, i)=>`<button type="button" class="aw-ts__item" role="option" tabindex="-1" id="${u}o${i}" aria-selected="false" data-pick="${i}">${x.p ? `<b>${esc(x.p.name)}</b><span class="s">${A().flag(x.p.flag, '')}<span>${esc([x.p.country, x.p.rankLabel||x.p.badge].filter(Boolean).join(', '))}</span></span>` : `<b>Dopisz „${esc(x.who)}”</b><span class="s"><span>Nie ma takiego profilu w portalu. Pokażemy samo nazwisko.</span></span>`}</button>`).join('');
    }
    const opened = (input, box) => { act = -1; input.removeAttribute('aria-activedescendant'); $('.aw-ts__res', box).classList.toggle('is-open', !!hitsL.length); input.setAttribute('aria-expanded', String(!!hitsL.length)); if(hitsL.length) $('.aw-ts__res', box).scrollIntoView({ block:'nearest', behavior:'instant' }); };
    function suggest(input){
      const box = input.closest('.aw-ts'), out = $('[role="listbox"]', box), q = plain(input.value), words = q.split(' ').filter(Boolean), mineV = ownPlaces(c).map(v=>objById(v.id));
      if(input.matches('[data-guest]')){ out.innerHTML = people(input); opened(input, box); return; }
      const all = index().list.filter(x=>words.length && words.every(w=>` ${x.n} ${x.c}`.includes(w))).map(x=>({ o:x.o, s:x.n===q ? 0 : x.n.startsWith(q) ? 1 : x.c.startsWith(q) ? 2 : 3 })).sort((a, b)=>a.s-b.s || a.o.name.localeCompare(b.o.name, 'pl')).map(x=>x.o);
      hitsL = (q.length>1 ? all.slice(0, 8) : mineV).map(o=>({ o })); const text = str(input.value, 200); if(q.length>2 && !all.some(o=>plain(o.name)===q)) hitsL.push({ text });
      out.innerHTML = hitsL.map((x, i)=>`<button type="button" class="aw-ts__item" role="option" tabindex="-1" id="${u}o${i}" aria-selected="false" data-pick="${i}">${x.o ? `<b>${esc(x.o.name)}</b><span class="s">${A().flag(x.o.flag, '')}<span>${esc(x.o.city)}, ${esc(x.o.country)}</span></span>` : `<b>Wpisz „${esc(x.text)}” jako miejsce</b><span class="s"><span>Nie ma go na mapie portalu. Dopisz też miejscowość.</span></span>`}</button>`).join('');
      opened(input, box);
    }
    function shut(input){ if(!input) return; $('.aw-ts__res', input.closest('.aw-ts')).classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); act = -1; $('[role="listbox"]', input.closest('.aw-ts')).innerHTML = ''; }
    function move(input, d){ const L = $$('[role="option"]', input.closest('.aw-ts')); if(!L.length) return; act = (act+d+L.length)%L.length; L.forEach((x, i)=>{ x.classList.toggle('is-active', i===act); x.setAttribute('aria-selected', String(i===act)); }); L[act].scrollIntoView({ block:'nearest' }); input.setAttribute('aria-activedescendant', L[act].id); }
    function pick(i){
      const x = hitsL[i], g = $('[data-guest]'), input = $('[data-place]'); if(x && g && (x.p || x.who)){ g.value = ''; shut(g); addGuest(x.p ? x.p.name : x.who, !x.p); quiet = true; g.focus(); quiet = false; return; } if(!x || !input) return; input.value = x.o ? x.o.name : x.text; setPlace(S.open, chosen(), x.o ? { venueId:x.o.id } : { place:x.text }); shut(input); quiet = true; input.focus(); quiet = false; }
    const placeNow = input => { if(!input.matches('[data-place]')) return; const v = lookOf(S.rows[S.open]); input.value = v.venue ? v.venue.name : v.place; };

    /* ── reguła na przyszłość ── */
    function ruleHtml(s){
      const R = s ? s.rule : S.rule, one = (v, t, d) => `<label class="aw-check"><input type="radio" name="${u}rule" value="${v}"${R.mode===v ? ' checked' : ''}><span><span class="t">${t}</span><span class="d">${d}</span></span></label>`;
      return `<fieldset class="aw-cal-rule"><legend>${s ? '' : 'Co robić z nowymi wydarzeniami'}${s ? '<span class="aw-sr">Co robić z nowymi wydarzeniami</span>' : ''}</legend>
        ${one('pick', 'Pytaj mnie za każdym razem', 'Nowe pokażemy dopiero, gdy je zaznaczysz.')}
        ${one('all', 'Cały ten kalendarz jest saunowy', 'Nowe pokażemy od razu. O te, które wyglądają na prywatne, najpierw zapytamy.')}
        <div class="aw-cal-note" data-other hidden></div>
        ${one('words', 'Tylko wydarzenia ze słowem', 'Od razu pokażemy te, które mają je w tytule. O te, które wyglądają na prywatne, najpierw zapytamy.')}
        <div class="aw-cal-rule__w" data-words${R.mode==='words' ? '' : ' hidden'}><div class="aw-field"><label for="${u}rw">Słowa w tytule</label><input class="aw-input" id="${u}rw" type="text" maxlength="300" value="${esc(R.words.join(', '))}" aria-describedby="${u}rh ${u}re" data-rw><p class="aw-cal__s" id="${u}rh">Oddziel je przecinkami, na przykład: aufguss, noc saunowa.</p><p class="aw-cal__s" data-seans hidden>Słowo „seans” pasuje też do kina i wizyt. Lepiej wpisz „aufguss” albo „seans aufguss”.</p><p class="aw-cal-err" id="${u}re" role="alert"></p></div></div>
        <p class="aw-cal__s" data-hits></p></fieldset>`;
    }
    const ruleNow = () => { const m = $(`input[name="${u}rule"]:checked`); return { mode:m ? m.value : 'pick', words:cleanWords(($('[data-rw]')||{}).value) }; };
    // inne sprawy z tego samego kalendarza: najpierw te, które rozpoznajemy jako prywatne albo wewnętrzne
    const others = () => { const L = S.view==='finish' ? S.rows.filter(r=>!r.priv) : S.fresh ? S.fresh.events.filter(e=>!e.private && !e.cancelled) : [], T = [...new Set(L.filter(r=>kindOf(r.title)!=='sauna' && kindOf(r.title)!=='none').map(r=>r.title))]; return T.sort((a, b)=>(doubt(b) ? 1 : 0)-(doubt(a) ? 1 : 0)); };
    const hit = (r, R) => !r.priv && !odd(r) && (R.mode==='all' || wordHit(r.title, R.words));
    function hits(){                                                            // przy pierwszym wyborze: co reguła znaczy dla listy, którą użytkownik właśnie widział
      const p = $('[data-hits]'); if(!p) return; const R = ruleNow(), T = R.mode==='all' ? others() : [], box = $('[data-other]'); $('[data-words]').hidden = R.mode!=='words';
      $('[data-seans]').hidden = !R.words.some(w=>w.length>2 && 'seans'.startsWith(w)); box.hidden = R.mode!=='all' || (!T.length && S.view==='finish');
      box.innerHTML = box.hidden ? '' : `<p>${T.length ? `W tym kalendarzu są też inne sprawy, np. „${esc(T[0])}”.` : 'Wybierz to tylko wtedy, gdy w tym kalendarzu nie ma innych spraw.'} Jeśli nowego wpisu nie rozpoznamy jako prywatnego, od razu zobaczą go wszyscy.</p>`;
      if(S.view!=='finish'){ p.textContent = ''; return; } S.rule = R; const L = S.rows.filter(r=>hit(r, R)), n = L.length, miss = L.filter(r=>!r.on).length;
      p.innerHTML = R.mode==='pick' || (R.mode==='words' && !R.words.length) ? '' : !n ? 'Dziś nic z Twojej listy do tego nie pasuje.' : `Dziś ${form(n, 'pasuje', 'pasują', 'pasuje')} do tego ${events(n)} z Twojej listy.${miss ? ` ${miss===n ? n===1 ? 'Nie jest zaznaczone' : 'Żadne nie jest zaznaczone' : `${miss} z nich nie ${form(miss, 'jest zaznaczone', 'są zaznaczone', 'jest zaznaczonych')}`}. ${link('tick', 'Zaznacz')}` : ''}`;
    }
    function badRule(){ const R = ruleNow(), i = $('[data-rw]'); if(R.mode!=='words' || R.words.length) return false; $(`#${u}re`).textContent = 'Wpisz co najmniej jedno słowo, które ma być w tytule.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return true; }

    /* ── zdarzenia ── */
    function save(rule){
      const n = S.rows.filter(r=>r.on && !lookOf(r).needs.length).length;
      try{ commit(c, { srcId:S.srcId, rows:S.rows, rule, fresh:!!S.fresh, meta:S.srcId ? {} : { kind:S.meta.kind, name:S.meta.name, masked:S.meta.masked, file:S.meta.file, tz:S.meta.tz, step:S.meta.step||1, from:S.fresh.from, to:S.fresh.to } }); }
      catch(e){ S.err = fail(e); go(S.view); return; }
      S.dirty = false; S.err = S.rep = S.other = null; tell(); go('home'); say(`Zapisane. Na portalu: ${events(n)}.`);
    }
    const offOdd = text => { S.dirty = true; if(S.view==='check' && !newOdd().length){ S.filter = 'all'; go('list'); } else { go(S.view, false); const n = $('[data-act="untick"]') || $('[data-act="connect"], [data-act="confirm"]'); n.focus({ preventScroll:true }); } say(text); };
    const drop = (i, yes) => { const L = mates(i); L.forEach(k=>{ S.rows[k].skip = yes; }); L.forEach(k=>paint(k)); S.dirty = true; refresh(); const b = $(`[data-act="${yes ? 'unskip' : 'skip'}"]`, li(i)); if(b) b.focus({ preventScroll:true }); say(yes ? 'Pominięte.' : 'Cofnięte.'); };
    const edit = f => { const s = src(); S.srcId = s.id; S.rows = rowsOf(s); S.filter = f; S.dirty = false; S.err = null; go('list'); filter(); };
    const ACT = {
      sample:()=>useSample(1), check, stop(){ S.turn++; if(S.stop) S.stop.abort(); if(S.ask){ S.ask.done(null); S.ask = null; } S.err = null; go(src() ? 'home' : 'start'); },
      which(b){ const a = S.ask; S.ask = null; a.done(+b.dataset.i); },
      restart(){ S.rows = []; S.fresh = null; S.dirty = false; S.err = null; go('start'); }, home(){ S.dirty = false; S.err = null; go('home'); }, finish(){ S.err = null; go('finish'); }, back(){ S.err = null; S.filter = 'all'; go('list'); }, gaps(){ S.filter = 'needs'; go('list'); filter(); },
      connect(){ if(!badRule()) save(ruleNow()); }, save(){ if(S.open>=0) closeRow(false); if(newOdd().length) go('check'); else save(null); }, confirm(){ save(null); },
      untick(b){ S.odd[+b.dataset.k].R.forEach(r=>{ r.on = false; }); offOdd(`Odznaczone: ${S.odd[+b.dataset.k].t}.`); }, untickall(){ S.odd.forEach(g=>g.R.forEach(r=>{ r.on = false; })); offOdd('Odznaczone.'); },
      show(b){ const i = +b.dataset.i, L = mates(i); L.forEach(k=>{ S.rows[k].on = true; S.rows[k].skip = false; }); L.forEach(k=>paint(k)); S.dirty = true; refresh(); $('[data-act="open"]', li(i)).focus({ preventScroll:true }); say(L.length>1 ? `Pokażemy ${count(L.length, 'termin', 'terminy', 'terminów')} po zapisaniu.` : 'Pokażemy po zapisaniu.'); },
      skip:b=>drop(+b.dataset.i, true), unskip:b=>drop(+b.dataset.i, false), drop(b){ const n = b.dataset.n; leaders(M=>without(M, n), '[data-guest]'); say(`Usunięto: ${n}.`); },
      edit:()=>edit('all'), new:()=>edit('new'), needs:()=>edit('needs'),
      off(b){ const x = $(`#${u}off`); x.hidden = !x.hidden; b.setAttribute('aria-expanded', String(!x.hidden)); if(!x.hidden) $('[data-act="keep"]', x).focus(); }, keep(){ $(`#${u}off`).hidden = true; const b = $('[data-act="off"]'); b.setAttribute('aria-expanded', 'false'); b.focus(); },
      disconnect(){ secrets.delete(root); disconnect(c); Object.assign(S, { srcId:null, rows:[], fresh:null, rep:null, other:null, err:null }); tell(); go('start'); say('Kalendarz odłączony. Jego wydarzeń nie ma już na portalu.'); },
      replace(){ const r = S.held; disconnect(c); S.other = S.held = null; tell(); took(r); }, force(){ const r = S.held; S.other = S.held = null; took(r, true); }, nothing(){ S.other = S.held = null; go('home'); },
      open:b=>openRow(+b.dataset.i), place:b=>openRow(+b.dataset.i, 'place'), close:()=>closeRow(true),
      yes(b){ const i = +b.dataset.i, o = objById(b.dataset.v); setPlace(i, series(i), { venueId:o.id }); const n = $('[data-act="open"]', li(i)); if(n) n.focus({ preventScroll:true }); },
      bulk(b){ const o = objById(b.dataset.v), L = S.rows.map((r, i)=>i).filter(i=>S.rows[i].on && !odd(S.rows[i]) && !S.rows[i].location && lookOf(S.rows[i]).needs.includes('place')); L.forEach(i=>{ S.rows[i].own.venueId = o.id; paint(i); }); S.dirty = true; refresh(); $('[data-chips] button').focus({ preventScroll:true }); say(`Ustawiono miejsce: ${o.name}.`); },
      tick(){ const R = ruleNow(); S.rows.forEach(r=>{ if(hit(r, R)) r.on = true; }); S.dirty = true; S.rule = R; go('finish', false); say('Zaznaczone.'); $('[data-act="connect"]').focus({ preventScroll:true }); },
      rule(){ $('[data-rule]').innerHTML = `${ruleHtml(src())}<div class="aw-cal-act">${btn('rulesave', 'Zapisz', 'aw-btn--sm')}${btn('rulekeep', 'Anuluj', 'aw-btn--secondary aw-btn--sm')}</div>`; hits(); $(`input[name="${u}rule"]:checked`).focus(); },
      rulesave(){ if(badRule()) return; const R = ruleNow(); try{ write(st=>{ const s = st.sources.find(x=>mine(x, c)); if(s) s.rule = R; }); }catch(e){ S.err = fail(e); } go('home', false); $('[data-act="rule"]').focus(); say('Zapisane.'); }, rulekeep(){ go('home', false); $('[data-act="rule"]').focus(); } };
    on('click', e=>{
      const p = e.target.closest('[data-pick]'); if(p){ pick(+p.dataset.pick); return; }
      const f = e.target.closest('[data-f]'); if(f){ if(S.open>=0) closeRow(false); S.filter = f.dataset.f; refresh(); filter(); return; }
      const b = e.target.closest('[data-act]'); if(b && ACT[b.dataset.act]) ACT[b.dataset.act](b);
    });
    on('change', e=>{
      const t = e.target; if(t.matches('[data-file]')){ const f = t.files && t.files[0]; t.value = ''; if(f) useFile(f); return; }
      if(t.matches('[data-row]')){ const i = +t.dataset.row; if(S.open===i){ S.open = -1; root.classList.remove('is-editing'); } const r = S.rows[i], L = r.wait && r.recurring ? S.rows.map((x, k)=>k).filter(k=>S.rows[k].wait && S.rows[k].b===r.b) : [i]; r.on = t.checked; r.skip = false; L.forEach(k=>paint(k)); S.dirty = true; refresh(); return; }
      if(t.matches('[data-month]')){ if(S.open>=0) closeRow(false); setOn(S.months[+t.dataset.month].L.filter(i=>!li(i).hidden), t.checked); return; }   // przy włączonym filtrze: to, co widać
      if(t.matches('[data-e]')){ edited(t); return; } if(t.name===`${u}rule`){ S.dirty = true; hits(); if(t.value==='words') $('[data-rw]').focus(); }
    });
    on('input', e=>{ const t = e.target; if(t.matches('[data-ts]')) suggest(t); else if(t.matches('[data-q]')) filter(); else if(t.matches('[data-rw]')){ t.removeAttribute('aria-invalid'); $(`#${u}re`).textContent = ''; hits(); } else if(t.matches('[data-url]')){ t.removeAttribute('aria-invalid'); $(`#${u}ae`).textContent = ''; } });
    on('submit', e=>{ if(e.target.matches('[data-form]')){ e.preventDefault(); useAddress($('[data-url]', e.target)); } });
    on('focusin', e=>{ if(!quiet && e.target.matches('[data-ts]')) suggest(e.target); });
    on('focusout', e=>{ const t = e.target; if(t.matches('[data-ts]')) setTimeout(()=>{ if(!t.isConnected || S.open<0 || t.closest('.aw-ts').contains(D.activeElement)) return; shut(t); placeNow(t); }, 150); });
    on('keydown', e=>{
      const t = e.target; if(t.matches('[data-ts]')){
        if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); if(t.getAttribute('aria-expanded')!=='true') suggest(t); move(t, e.key==='ArrowDown' ? 1 : -1); return; }
        if(e.key==='Enter'){ e.preventDefault(); if(act>=0) pick(act); else if(hitsL.length===1 && t.getAttribute('aria-expanded')==='true') pick(0); return; }
        if(e.key==='Escape' && t.getAttribute('aria-expanded')==='true'){ e.stopPropagation(); shut(t); placeNow(t); return; } }
      if(e.key==='Escape' && S.open>=0 && t.closest('.aw-cal-edit')){ e.stopPropagation(); closeRow(true); }
      if(e.key==='Enter' && t.matches('[data-e="title"]')){ e.preventDefault(); edited(t); closeRow(true); }
    });
    const zoneEl = e => S.view==='start' ? e.target.closest && e.target.closest('[data-drop]') : null, hasFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    on('dragover', e=>{ if(hasFile(e)){ e.preventDefault(); const z = zoneEl(e); if(z) z.classList.add('is-over'); } }); on('dragleave', e=>{ const z = zoneEl(e); if(z && !z.contains(e.relatedTarget)) z.classList.remove('is-over'); });
    on('drop', e=>{ if(!hasFile(e)) return; e.preventDefault(); const z = zoneEl(e); if(z){ z.classList.remove('is-over'); useFile(e.dataTransfer.files[0]); } });
    on('beforeunload', e=>{ if(S.dirty && ['list','check','finish'].includes(S.view)){ e.preventDefault(); e.returnValue = ''; } }, W);
    const heard = from => { if(from!=='storage') return; tell(); if(S.view==='home' || S.view==='start') go(src() ? 'home' : 'start', false); }; subs.add(heard);
    const api = { refresh(){ go(src() ? 'home' : 'start', false); }, status:()=>status(c), destroy(){ off.abort(); subs.delete(heard); secrets.delete(root); S.turn++; mounted.delete(root); root.innerHTML = ''; } };
    mounted.set(root, api); go(src() ? 'home' : 'start', false); tell(); return api;
  }

  W.AWCalendarImport = { KEY, config, mount, register, publicEvents, eventsFor, atVenue, status, matchPlace, looksSauna, guessType };
})(window);
