/* aufguss.world: wspólna warstwa wydarzeń i biletów (window.AWEvents).
   Ładować na KAŻDEJ stronie design-v2 po plikach data/*.js (events, objects, shop), a PRZED aw.js i aw-shop.js.

   1) Wydarzenia dodane w portalu (import z Facebooka/Instagrama, panel obiektu) są w localStorage 'aw-events-local'
      i dołączane do window.AUFGUSS_EVENTS, więc kalendarz, karta obiektu, profile saunamistrzów, mapa
      i „Dziś w saunie" widzą je bez osobnego kodu. Docelowo: tabela events w Supabase.
   2) Bilety NIE są produktami sklepu: każdy obiekt ma własną sprzedaż (assets/aw-tickets.js, data/ticketing-data.js).

   Pola wydarzenia (oprócz standardowych id, title, type, scope, start, end, venue, masters):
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
  const read = () => { try{ const a = JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
  const write = list => { try{ localStorage.setItem(KEY, JSON.stringify(list)); }catch(e){} };

  /* obiekt z mapy dla wydarzenia (bez aw.js: proste dopasowanie nazwy) */
  function objectOf(e){
    if(e.objId) return OBJECTS.find(o=>o.id===e.objId) || null;
    const n = norm(e.venue && e.venue.name); if(!n) return null;
    return OBJECTS.find(o=>norm(o.name)===n) || OBJECTS.find(o=>{ const m = norm(o.name); return n.length>=5 && (m.startsWith(n) || n.startsWith(m)); }) || null;
  }

  /* ── 1. wydarzenia lokalne → wspólny zbiór ── */
  const local = read();
  local.forEach(e=>{ const i = EVENTS.findIndex(x=>String(x.id)===String(e.id)); if(i>=0) EVENTS[i] = e; else EVENTS.push(e); });
  function nextId(){ return Math.max(1000, ...EVENTS.map(e=>Number(e.id)||0)) + 1; }
  function save(ev){
    const list = read(); const i = list.findIndex(x=>String(x.id)===String(ev.id));
    if(i>=0) list[i] = ev; else list.push(ev);
    write(list); return ev;
  }
  function remove(id){ write(read().filter(x=>String(x.id)!==String(id))); }

  W.AWEvents = { KEY, read, save, remove, nextId, objectOf, norm,
    hasPortalTickets: e => !!(e && e.tickets && e.tickets.portal && (e.tickets.types||[]).length),
    hasTickets: e => !!(e && e.tickets && e.tickets.portal && (e.tickets.types||[]).length) };
})();
