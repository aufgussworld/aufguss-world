/* aufguss.world: silnik cen wejściówek i usług SPA (window.AWPrice). Jedno źródło prawdy dla karty obiektu,
   zakupu (ticket.html), kreatora obiektu (venue-panel.html), widżetu na stronie obiektu, skanera recepcji i mapy.
   Dane: data/venue-tickets-data.js (AUFGUSS_VENUE_TICKETS) + nadpisania z panelu obiektu w localStorage (aw-venue-cfg-<id>).
   Model: design-refresh-2026/08-sprzedaz-biletow.md (pkt 3 i 10). Model sprzedaży: pośrednik, pieniądze do obiektu.

   API:
     get(objId) → cfg | null           save(objId, cfg), reset(objId), isLive(objId), liveIds()
     dayType(cfg, iso, time) → {id,name}       hoursOf(cfg, iso) → ['HH:MM','HH:MM'] | null
     products(cfg, iso, time) → produkty dostępne o tej porze      priceOf(cfg, prod, catId, iso, time, buyISO) → liczba | null
     quote(cfg, {date, time, items:[{kind:'product'|'bundle'|'addon', id, cat, qty, adults, kids}], buyDate}) → {lines, total, dayType, notes, errors}
     fromPrice(cfg) → najniższa cena normalna        fmt(n, cur) (= AWMoney.fmt, waluty: aw-currency.js)        durLabel(prod)
     slots(cfg, serviceId, iso) → [{time, staff:[ids]}]     book(rec) / bookings(objId)
     orders.add(order), orders.all(), orders.find(code) → {order, ticket}, orders.markUsed(code)
     TEMPLATES: { aquapark, termy, sauna } → funkcja(objId, waluta) zwracająca szkielet cfg do kreatora, z cenami przykładowymi w tej walucie */
(function(){
  'use strict';
  const W = window;
  const DATA = W.AUFGUSS_VENUE_TICKETS || {};
  const SELF = document.currentScript && document.currentScript.src;
  /* waluty: strona zwykle ładuje aw-currency.js sama; gdy go nie ma, dociągamy go przed następnym skryptem strony */
  if(!W.AWMoney && SELF && document.readyState==='loading') document.write(`<script src="${SELF.replace('aw-pricing.js', 'aw-currency.js')}"><\/script>`);
  const M = () => W.AWMoney;
  const KEY = id => `aw-venue-cfg-${id}`;
  const clone = o => JSON.parse(JSON.stringify(o));
  const ls = {
    get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  };

  /* ── konfiguracja obiektu ── */
  function get(objId){
    if(objId==null) return null;
    const local = ls.get(KEY(objId), null);
    if(local) return local;
    return DATA[objId] ? clone(DATA[objId]) : null;
  }
  function save(objId, cfg){ cfg.objId = Number(objId); cfg.edited = new Date().toISOString(); ls.set(KEY(objId), cfg); }
  function reset(objId){ try{ localStorage.removeItem(KEY(objId)); }catch(e){} }
  const isLive = objId => { const c = get(objId); return !!(c && c.status==='live' && ((c.products||[]).length || (c.bundles||[]).length || (c.services||[]).length)); };
  function liveIds(){
    const ids = new Set(Object.keys(DATA).map(Number));
    try{ for(let i=0;i<localStorage.length;i++){ const m = /^aw-venue-cfg-(\d+)$/.exec(localStorage.key(i)); if(m) ids.add(Number(m[1])); } }catch(e){}
    return [...ids].filter(isLive);
  }

  /* ── czas i dni ── */
  const toMin = t => { if(!t) return null; const [h,m] = String(t).split(':').map(Number); return h*60 + (m||0); };
  const fromMin = m => `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
  const dowOf = iso => new Date(iso+'T12:00:00Z').getUTCDay();
  function hoursOf(cfg, iso){
    const h = cfg.hours || {}; const d = dowOf(iso);
    if(h.closed && h.closed.includes(iso)) return null;
    return (h.byDow && h.byDow[d]) || h.def || ['09:00','22:00'];
  }
  function dayType(cfg, iso, time){
    const types = cfg.dayTypes || [];
    const by = id => types.find(t=>t.id===id);
    if(cfg.dateOverrides && cfg.dateOverrides[iso] && by(cfg.dateOverrides[iso])) return by(cfg.dateOverrides[iso]);
    const hol = (cfg.holidays||[]).includes(iso);
    if(hol){ const t = types.find(t=>(t.rules||[]).some(r=>r.holiday)); if(t) return t; }
    if(cfg.seasons){ const s = cfg.seasons.find(s=>iso>=s.from && iso<=s.to && s.dayType && by(s.dayType)); if(s) return by(s.dayType); }
    const d = dowOf(iso), m = toMin(time||'12:00');
    for(const t of types){
      for(const r of (t.rules||[])){
        if(r.holiday) continue;
        if(r.dow && !r.dow.includes(d)) continue;
        if(r.from && m < toMin(r.from)) continue;
        if(r.until && m >= toMin(r.until)) continue;
        return t;
      }
    }
    return types[0] || { id:'all', name:'Codziennie' };
  }

  /* ── produkty i ceny ── */
  function available(cfg, p, iso, time){
    const hrs = hoursOf(cfg, iso); if(!hrs) return false;
    const m = toMin(time||hrs[0]);
    if(m < toMin(hrs[0]) || m >= toMin(hrs[1])) return false;
    if(p.days && !p.days.includes(dayType(cfg, iso, time).id)) return false;
    if(p.entryWindow){ if(p.entryWindow.from && m < toMin(p.entryWindow.from)) return false; if(p.entryWindow.to && m > toMin(p.entryWindow.to)) return false; }
    if(p.duration && p.duration.type==='fixed' && m + p.duration.min > toMin(hrs[1]) + 1) return 'late';
    return true;
  }
  const products = (cfg, iso, time) => (cfg.products||[]).filter(p => available(cfg, p, iso, time) === true);
  function rawPrice(v, dt){ if(v==null) return null; if(typeof v==='number') return v; return v[dt]!=null ? v[dt] : (v.all!=null ? v.all : null); }
  const daysBetween = (a,b) => Math.round((new Date(b+'T12:00:00Z') - new Date(a+'T12:00:00Z'))/864e5);
  function priceOf(cfg, p, catId, iso, time, buyISO){
    const dt = dayType(cfg, iso, time).id;
    let v = rawPrice((p.prices||{})[catId], dt);
    if(v==null) return null;
    if(v > 1 && cfg.leadTime && buyISO){
      const ahead = daysBetween(buyISO, iso);
      const tier = [...cfg.leadTime].sort((a,b)=>b.days-a.days).find(t=>ahead>=t.days);
      if(tier) v = Math.max(1, v - tier.off);
    }
    return v;
  }
  function bundlePrice(cfg, b, iso, time, adults, kids){
    const dt = dayType(cfg, iso, time).id;
    if(b.fixed!=null) return rawPrice(b.fixed, dt);
    if(b.perPerson!=null) return (adults+kids) * rawPrice(b.perPerson, dt);
    return null;
  }
  function fromPrice(cfg){
    if(!cfg) return null;
    const vals = [];
    (cfg.products||[]).forEach(p=>{ const v = (p.prices||{})[(cfg.categories||[])[0]?.id || 'n']; if(v==null) return; if(typeof v==='number') vals.push(v); else Object.values(v).forEach(x=>vals.push(x)); });
    return vals.length ? Math.min(...vals) : null;
  }
  const fmt = (n, cur) => M().fmt(n, cur);
  function durLabel(p){
    const d = p.duration || {};
    if(d.type==='fixed') return d.min % 60 ? `${d.min} min` : `${d.min/60} h`;
    if(d.type==='from') return `od ${d.from} do zamknięcia`;
    if(d.type==='day') return 'cały dzień';
    if(d.type==='unlimited') return 'bez limitu czasu';
    return '';
  }

  function quote(cfg, q){
    const out = { lines:[], total:0, notes:[], errors:[], dayType:null };
    if(!cfg || !q.date){ out.errors.push('Wybierz dzień wizyty.'); return out; }
    const hrs = hoursOf(cfg, q.date);
    if(!hrs){ out.errors.push('Obiekt jest zamknięty w tym dniu.'); return out; }
    const time = q.time || hrs[0];
    const dt = dayType(cfg, q.date, time); out.dayType = dt;
    const cats = Object.fromEntries((cfg.categories||[]).map(c=>[c.id,c]));
    let adultsIn = 0, freeIn = 0, adultOnly = false;
    (q.items||[]).forEach(it=>{
      if(!it.qty && it.kind!=='bundle') return;
      if(it.kind==='product'){
        const p = (cfg.products||[]).find(x=>x.id===it.id); if(!p) return;
        const ok = available(cfg, p, q.date, time);
        if(ok===false){ out.errors.push(`„${p.name}” nie jest dostępny o ${time}.`); return; }
        if(ok==='late') out.notes.push(`„${p.name}” trwa ${durLabel(p)}, a obiekt zamyka o ${hrs[1]}.`);
        const unit = priceOf(cfg, p, it.cat, q.date, time, q.buyDate);
        if(unit==null){ out.errors.push(`Brak ceny „${p.name}” dla kategorii „${cats[it.cat]?.name||it.cat}”.`); return; }
        const c = cats[it.cat] || {};
        if(c.free) freeIn += it.qty; else adultsIn += it.qty;
        if(p.adultsOnly || p.minAge) adultOnly = true;
        out.lines.push({ kind:'product', id:p.id, cat:it.cat, label:`${p.name}, ${c.name||''}`.replace(/, $/,''), qty:it.qty, unit, total:unit*it.qty, doc:c.doc||'' });
      } else if(it.kind==='bundle'){
        const b = (cfg.bundles||[]).find(x=>x.id===it.id); if(!b) return;
        const a = b.adults!=null ? b.adults : (it.adults||0), k = b.kids!=null ? b.kids : (it.kids||0);
        if(!it.qty && !(a+k)) return;
        const n = it.qty || 1;
        if(b.minPeople && a+k < b.minPeople){ out.errors.push(`„${b.name}”: minimum ${b.minPeople} osoby.`); return; }
        if(b.maxAdults && a > b.maxAdults){ out.errors.push(`„${b.name}”: najwyżej ${b.maxAdults} dorosłych.`); return; }
        if(b.minKids && k < b.minKids){ out.errors.push(`„${b.name}”: co najmniej ${b.minKids} dziecko.`); return; }
        const unit = bundlePrice(cfg, b, q.date, time, a, k);
        if(unit==null) return;
        adultsIn += a*n;
        out.lines.push({ kind:'bundle', id:b.id, label:`${b.name} (${a} ${a===1?'dorosły':'dorosłych'} + ${k} ${k===1?'dziecko':'dzieci'})`, qty:n, unit, total:unit*n, people:(a+k)*n });
      } else if(it.kind==='addon'){
        const ad = (cfg.addons||[]).find(x=>x.id===it.id); if(!ad) return;
        out.lines.push({ kind:'addon', id:ad.id, label:ad.name, qty:it.qty, unit:ad.price, total:ad.price*it.qty });
      }
    });
    const freeCat = (cfg.categories||[]).find(c=>c.free);
    if(freeIn && adultsIn===0) out.errors.push(`${freeCat?.name||'Dziecko'} wchodzi tylko z dorosłym.`);
    if(freeIn > adultsIn*2 && adultsIn>0) out.errors.push('Najwyżej 2 bezpłatnych dzieci na jednego dorosłego.');
    if(adultOnly) out.notes.push('Część biletów obejmuje strefę z ograniczeniem wieku. Recepcja może poprosić o dokument.');
    out.total = out.lines.reduce((s,l)=>s+l.total, 0);
    if(cfg.leadTime && q.buyDate){ const ahead = daysBetween(q.buyDate, q.date); const tier = [...cfg.leadTime].sort((a,b)=>b.days-a.days).find(t=>ahead>=t.days); if(tier) out.notes.push(`${tier.name}: −${fmt(tier.off, cfg.currency)} na bilet.`); }
    return out;
  }

  /* ── usługi SPA: wolne terminy ── */
  const BK = 'aw-bookings';
  const bookings = objId => ls.get(BK, []).filter(b => objId==null || b.objId===Number(objId));
  function book(rec){ const all = ls.get(BK, []); all.push(rec); ls.set(BK, all); }
  function slots(cfg, serviceId, iso, step){
    const s = (cfg.services||[]).find(x=>x.id===serviceId); if(!s) return [];
    const hrs = hoursOf(cfg, iso); if(!hrs) return [];
    const d = dowOf(iso), need = s.staffNeeded || 1, len = s.min + (s.brk||0);
    const staff = (cfg.staff||[]).filter(p => p.skills.includes(s.skill) && p.days.includes(d));
    const taken = bookings(cfg.objId).filter(b=>b.date===iso);
    const busy = (sid, a, b) => taken.some(t => (t.staff||[]).includes(sid) && toMin(t.time) < b && toMin(t.time) + t.len > a);
    const res = [];
    const st = step || 30;
    const open = toMin(hrs[0]), close = toMin(hrs[1]);
    for(let m = open; m + s.min <= close; m += st){
      const free = staff.filter(p => m >= toMin(p.from) && m + s.min <= toMin(p.to) && !busy(p.id, m, m+len)).map(p=>p.id);
      if(free.length >= need) res.push({ time:fromMin(m), staff:free.slice(0,need) });
    }
    return res;
  }

  /* ── kupione bilety (wspólne z ticket.html i skanerem recepcji) ── */
  const OK = 'aw-tickets-bought';
  const orders = {
    all: () => ls.get(OK, []),
    add(o){ const a = ls.get(OK, []); a.unshift(o); ls.set(OK, a.slice(0,200)); return o; },
    find(code){ const c = String(code||'').trim().toUpperCase(); for(const o of ls.get(OK, [])) for(const t of (o.tickets||[])) if(String(t.code).toUpperCase()===c) return { order:o, ticket:t }; return null; },
    markUsed(code){ const a = ls.get(OK, []); const c = String(code).trim().toUpperCase(); let hit = null;
      a.forEach(o=>(o.tickets||[]).forEach(t=>{ if(String(t.code).toUpperCase()===c && !t.used){ t.used = new Date().toISOString(); hit = { order:o, ticket:t }; } }));
      ls.set(OK, a); return hit; },
  };
  const newCode = pre => `${pre}-${Math.random().toString(36).slice(2,6).toUpperCase()}-${Math.random().toString(36).slice(2,4).toUpperCase()}`;

  /* ── szablony dla kreatora ── */
  const WD = [{ id:'wd', name:'Poniedziałek–czwartek', rules:[{ dow:[1,2,3,4] }] }, { id:'we', name:'Piątek–niedziela i święta', rules:[{ dow:[5,6,0] }, { holiday:true }] }];
  // Kwoty w szablonach są w złotych; dla innej waluty zamieniamy je na okrągłe ceny przykładowe (AWMoney.sample).
  function inCurrency(c, cur){
    c.currency = cur;
    if(cur===M().BASE) return c;
    const conv = v => typeof v==='number' ? M().sample(v, cur) : v && Object.fromEntries(Object.entries(v).map(([k,x])=>[k, conv(x)]));
    c.products.forEach(p=>{ p.prices = conv(p.prices); });
    c.bundles.forEach(b=>{ if(b.fixed!=null) b.fixed = conv(b.fixed); if(b.perPerson!=null) b.perPerson = conv(b.perPerson); });
    [...c.addons, ...c.services].forEach(x=>{ x.price = conv(x.price); });
    return c;
  }
  const perMin = (zl, cur) => [{ zone:'all', text:`${fmt(M().sample(zl, cur), cur)} za każdą minutę ponad czas biletu` }];
  const TEMPLATES = {
    aquapark: (objId, cur=M().BASE) => inCurrency({ objId, status:'draft', source:'venue', template:'aquapark', hours:{ def:['08:00','22:00'] },
      zones:[{ id:'baseny', name:'Baseny' }, { id:'sauny', name:'Strefa saun', minAge:16, textileFree:true }],
      dayTypes:clone(WD), holidays:[], categories:[{ id:'n', name:'Normalny' }, { id:'u', name:'Ulgowy', doc:'Legitymacja' }, { id:'free', name:'Dziecko do 3 lat', free:true }],
      products:[
        { id:'b2', name:'Baseny 2 h', zones:['baseny'], duration:{ type:'fixed', min:120 }, prices:{ n:{ wd:50, we:60 }, u:{ wd:40, we:50 }, free:0 } },
        { id:'bs3', name:'Baseny + sauny 3 h', zones:['baseny','sauny'], duration:{ type:'fixed', min:180 }, prices:{ n:{ wd:80, we:95 } }, adultsOnly:true },
        { id:'w18', name:'Wieczorny od 18:00', zones:['baseny','sauny'], duration:{ type:'from', from:'18:00' }, entryWindow:{ from:'18:00' }, prices:{ n:{ wd:60, we:70 } } },
      ], bundles:[{ id:'r22', name:'Rodzinny 2+2, 3 h', zones:['baseny'], duration:{ type:'fixed', min:180 }, fixed:{ wd:150, we:180 }, adults:2, kids:2 }],
      addons:[], overtime:perMin(1, cur), reservation:{ mode:'none' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email'], services:[], staff:[] }, cur),
    termy: (objId, cur=M().BASE) => inCurrency({ objId, status:'draft', source:'venue', template:'termy', hours:{ def:['09:00','22:00'] },
      zones:[{ id:'termy', name:'Baseny termalne' }, { id:'sauny', name:'Saunarium', minAge:18, textileFree:true }],
      dayTypes:clone(WD), holidays:[], categories:[{ id:'n', name:'Normalny' }, { id:'s', name:'Senior 60+', doc:'Dokument ze zdjęciem' }],
      products:[
        { id:'t3', name:'Termy 3 h', zones:['termy'], duration:{ type:'fixed', min:180 }, prices:{ n:{ wd:90, we:110 }, s:{ wd:70, we:90 } } },
        { id:'o4', name:'Termy + saunarium 4 h', zones:['termy','sauny'], duration:{ type:'fixed', min:240 }, prices:{ n:{ wd:130, we:150 } }, adultsOnly:true },
        { id:'od', name:'Cały dzień, wszystkie strefy', zones:['termy','sauny'], duration:{ type:'day' }, prices:{ n:{ wd:160, we:180 } }, adultsOnly:true },
      ], bundles:[], addons:[{ id:'szl', name:'Szlafrok i ręcznik', price:20 }], overtime:perMin(0.5, cur),
      reservation:{ mode:'none' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email'], services:[], staff:[] }, cur),
    sauna: (objId, cur=M().BASE) => inCurrency({ objId, status:'draft', source:'venue', template:'sauna', hours:{ def:['15:00','22:00'], byDow:{ 6:['11:00','23:00'], 0:['11:00','21:00'] } },
      zones:[{ id:'sauny', name:'Sauny', minAge:16, textileFree:true }],
      dayTypes:clone(WD), holidays:[], categories:[{ id:'n', name:'Normalny' }],
      products:[
        { id:'s3', name:'Saunowanie 3 h', zones:['sauny'], duration:{ type:'fixed', min:180 }, prices:{ n:{ wd:60, we:70 } } },
        { id:'sx', name:'Saunowanie bez limitu', zones:['sauny'], duration:{ type:'unlimited' }, prices:{ n:{ wd:80, we:90 } } },
      ], bundles:[], addons:[{ id:'recz', name:'Ręcznik', price:10 }], overtime:[], reservation:{ mode:'required', capacity:30 }, validity:'Bilet na wybrany dzień.', guestData:['email','name'],
      services:[{ id:'m60', cat:'Masaż', name:'Masaż 60 min', min:60, price:170, people:1, skill:'masaz', requiresEntry:'separate', brk:15 }],
      staff:[{ id:'a', name:'Masażysta', skills:['masaz'], days:[4,5,6,0], from:'15:00', to:'21:00' }] }, cur),
  };
  const TEMPLATE_NAMES = { aquapark:'Aquapark z saunami', termy:'Termy', sauna:'Sauna / saunarium' };

  W.AWPrice = { get, save, reset, isLive, liveIds, dayType, hoursOf, products, available, priceOf, bundlePrice, quote, fromPrice, fmt, durLabel,
    slots, book, bookings, orders, newCode, TEMPLATES, TEMPLATE_NAMES, toMin, fromMin, dowOf };
})();
