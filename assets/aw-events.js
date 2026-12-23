/* aufguss.world: wspólna warstwa wydarzeń i biletów (window.AWEvents).
   Ładować na KAŻDEJ stronie design-v2 po plikach data/*.js (events, objects, shop), a PRZED aw.js i aw-shop.js.

   1) Wydarzenia dodane w portalu (import z Facebooka/Instagrama, panel obiektu) są w localStorage 'aw-events-local'
      i dołączane do window.AUFGUSS_EVENTS, więc kalendarz, karta obiektu, profile saunamistrzów, mapa
      i „Dziś w saunie" widzą je bez osobnego kodu. Docelowo: tabela events w Supabase.
   2) „Mój kalendarz” (AWEvents.myCal): jedna lista dla kalendarza, konta i powiadomień.
   3) Bilety NIE są produktami sklepu: każdy obiekt ma własną sprzedaż (assets/aw-tickets.js, data/ticketing-data.js).

   Pola wydarzenia (oprócz standardowych id, title, type, scope, start, end, venue, masters):
     objIds:[41, 122], venue.net:'Nazwa sieci'   ← sieć: jeden wpis w kalendarzu, widoczny na karcie każdego oddziału (zamiast objId)
     titleOrig:'Weihnachtssauna'                  ← nazwa ze strony obiektu, gdy title jest jej polskim tłumaczeniem
     priceNote:'89 CHF', checked:'2026-12-23'     ← cena słowami i dzień, w którym sprawdziliśmy wpis u źródła (false: nie sprawdzony drugi raz)
     time:'19:00', endTime?, desc, photo, objId, features:['Goście specjalni', ...], tournament:'id-turnieju',
     source:{ kind:'fb'|'ig', url }, local:true,
     tickets:{ portal:true, types:[{ n:'Bilet normalny', p:149 }], left:24, limit:60, note }   ← sprzedaż przez portal
     tickets:{ portal:false, url:'https://…', from:120 }                                       ← sprzedaż u obiektu */
(function(){
  'use strict';
  const W = window;
  const KEY = 'aw-events-local';
  const EVENTS = W.AUFGUSS_EVENTS = W.AUFGUSS_EVENTS || [];
  const OBJECTS = W.AUFGUSS_OBJECTS || [];

  const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  // local:true: wydarzenie dodał użytkownik, więc jego daty są prawdziwe (aw.js ich nie przesuwa i nie podpisuje „Przykład”)
  const read = () => { try{ const a = JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(a) ? a.filter(e=>e && typeof e==='object' && e.start && e.venue).map(e=>Object.assign(e, { local:true, masters:Array.isArray(e.masters) ? e.masters : [] })) : []; }catch(e){ return []; } };
  const write = list => { try{ const s = JSON.stringify(list); localStorage.setItem(KEY, s); return localStorage.getItem(KEY)===s; }catch(e){ return false; } };   // false = przeglądarka nie zapisała

  /* obiekt z mapy dla wydarzenia (bez aw.js: proste dopasowanie nazwy) */
  function objectOf(e){
    if(e.objId) return OBJECTS.find(o=>o.id===e.objId) || null;
    const n = norm(e.venue && e.venue.name); if(!n) return null;
    return OBJECTS.find(o=>norm(o.name)===n) || OBJECTS.find(o=>{ const m = norm(o.name); return n.length>=5 && (m.startsWith(n) || n.startsWith(m)); }) || null;
  }

  /* Obiekty wydarzenia: jedno dopasowanie dla karty obiektu, mapy, filtrów kalendarza i paneli.
       AWEvents.idsOf(e)     numery kart: oddziały sieci (objIds), objId albo obiekt rozpoznany po nazwie; miejsce spoza mapy (venue.free) nie ma karty
       AWEvents.at(e, id)    czy wydarzenie ma być widoczne w obiekcie o tym numerze
       AWEvents.atHome(e)    czy jest w Polsce; homeFirst: do sortowania, tego samego dnia najpierw Polska */
  const named = new Map();
  function idsOf(e){
    if(!e) return []; if(Array.isArray(e.objIds)) return e.objIds; if(e.objId) return [Number(e.objId)];
    const n = e.venue && !e.venue.free && e.venue.name; if(!n) return [];
    if(!named.has(n)){ const o = W.AW ? W.AW.findObject(n) : objectOf(e); if(!W.AW) return o ? [o.id] : []; named.set(n, o ? [o.id] : []); }
    return named.get(n);
  }
  const at = (e, id) => id!=null && id!=='' && idsOf(e).includes(Number(id));
  const atHome = e => !!(e && e.venue && e.venue.country==='Polska'), homeFirst = (a, b) => atHome(b) - atHome(a);

  /* ── 1. wydarzenia lokalne → wspólny zbiór ── */
  const local = read();
  local.forEach(e=>{ const i = EVENTS.findIndex(x=>String(x.id)===String(e.id)); if(i>=0) EVENTS[i] = e; else EVENTS.push(e); });
  // od 100000: numery 1200–99999 mają wydarzenia ze stron obiektów (data/events-data.js), więc nowe dane nie trafią na czyjś zapis
  function nextId(){ return Math.max(100000, ...EVENTS.map(e=>Number(e.id)||0)) + 1; }
  /* AWEvents.store(ev) dodaje albo podmienia wydarzenie i mówi, czy przeglądarka je zapisała (false = brak miejsca albo zablokowany zapis).
     AWEvents.save(ev) robi to samo, ale zwraca samo wydarzenie. AWEvents.remove(id) zwraca true, gdy zapis się udał. */
  function store(ev){
    const list = read(); const i = list.findIndex(x=>String(x.id)===String(ev.id));
    if(i>=0) list[i] = ev; else list.push(ev);
    return write(list);
  }
  const save = ev => { store(ev); return ev; };
  const remove = id => write(read().filter(x=>String(x.id)!==String(id)));

  /* ── 2. „Mój kalendarz”: jedna lista dla kalendarza, konta i powiadomień ──
     localStorage 'aufguss_user' → myCal: { '9':true, … } (obok reminders). Starsza lista z konta ('aw-mycal') jest przenoszona raz.
       AWEvents.myCal.ids()          numery wydarzeń, także takich, których nie ma już w zbiorze
       AWEvents.myCal.list()         wydarzenia ze zbioru, od najbliższego
       AWEvents.myCal.has(id)        czy wydarzenie jest na liście
       AWEvents.myCal.toggle(id)     dodaje albo usuwa; zwraca { on, saved } (saved:false = przeglądarka nie zapisała, np. brak miejsca)
       AWEvents.myCal.remove(id)     usuwa; zwraca to samo
     Zmiana, także w innej karcie przeglądarki: zdarzenie document 'aw:mycal'.
     Konta przykładowe zaczynają z trzema przykładowymi wydarzeniami, gość i prawdziwe konto z pustą listą. */
  const USER = 'aufguss_user', OLD = 'aw-mycal', SAMPLE = [9, 3, 20];
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const get = k => { try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
  const put = (k, v) => { try{ const s = JSON.stringify(v); localStorage.setItem(k, s); return localStorage.getItem(k)===s; }catch(e){ return false; } };
  const userData = () => { const x = get(USER); return isObj(x) ? x : {}; };
  const asMap = ids => Object.fromEntries(ids.map(id=>[String(id), true]));
  const sampleAccount = () => { const s = get('aufguss_session'), p = isObj(s) ? s.persona : ''; return !!p && p!=='guest' && p!=='live'; };
  const calMap = () => { const u = userData(); return isObj(u.myCal) ? u.myCal : sampleAccount() ? asMap(SAMPLE) : {}; };
  (function moveOld(){
    const old = get(OLD); if(!Array.isArray(old)) return;
    const u = userData(); u.myCal = Object.assign({}, isObj(u.myCal) ? u.myCal : {}, asMap(old));
    if(put(USER, u)) try{ localStorage.removeItem(OLD); }catch(e){}
  })();
  const calChanged = (id, on) => document.dispatchEvent(new CustomEvent('aw:mycal', { detail:{ id, on } }));
  function setCal(id, on){
    const u = userData(), m = Object.assign({}, calMap()); if(on) m[id] = true; else delete m[id];
    u.myCal = m; const saved = put(USER, u); if(saved) calChanged(id, on);
    return { on: saved ? on : !on, saved };
  }
  const myCal = {
    ids: () => Object.entries(calMap()).filter(([, on])=>on).map(([id])=>id),
    has: id => !!calMap()[id],
    list: () => { const m = calMap(); return EVENTS.filter(e=>m[e.id]).sort((a,b)=>String(a.start).localeCompare(String(b.start)) || String(a.time||'').localeCompare(String(b.time||''))); },
    toggle: id => setCal(id, !myCal.has(id)),
    remove: id => setCal(id, false),
  };
  W.addEventListener('storage', e=>{ if(!e.key || e.key===USER) calChanged(null, null); });

  W.AWEvents = { KEY, read, save, store, remove, nextId, objectOf, idsOf, at, atHome, homeFirst, norm, myCal,
    hasPortalTickets: e => !!(e && e.tickets && e.tickets.portal && (e.tickets.types||[]).length),
    hasTickets: e => !!(e && e.tickets && e.tickets.portal && (e.tickets.types||[]).length) };
})();
