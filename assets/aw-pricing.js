/* aufguss.world: ceny wejściówek i usług SPA (window.AWPrice). Jedno źródło prawdy dla karty obiektu,
   zakupu (ticket.html), kreatora obiektu (venue-panel.html), widżetu na stronie obiektu, skanera recepcji i mapy.
   Dane: data/venue-tickets-data.js (AUFGUSS_VENUE_TICKETS) + nadpisania z panelu obiektu w localStorage (aw-venue-cfg-<id>).
   Model: design-refresh-2026/08-sprzedaz-biletow.md (pkt 3 i 10). Model sprzedaży: pośrednik, pieniądze do obiektu.

   API:
     get(objId) → cfg | null           save(objId, cfg), editable(cfg) → ten sam cennik do poprawiania, bez cen na daty; reset(objId), isLive(objId), liveIds()
     dayType(cfg, iso, time) → {id,name}       hoursOf(cfg, iso) → ['HH:MM','HH:MM'] | null       openAt(cfg, iso, 'HH:MM') → true, gdy wtedy można wejść
     dayInfo(cfg, iso) → {ranges:[[od,do]]|null, label, special}: godziny dnia. Dni nieczynne i skrócone zawsze z karty obiektu (plan: special i zmiany z „Planu ceremonii”,
       potem święta wpisane w godzinach na karcie). Zwykłe godziny tygodnia: z cennika obiektu, a w cenniku przykładowym (source 'demo' albo 'research') z karty.
       Strona, która sprzedaje, ładuje więc venue-content-data.js i dayplan-venues-data.js; bez nich liczą się godziny z cennika.
     weekText(cfg) → „pn–pt 15–22, sb i nd 10–22”     specialDays(cfg, od, ile) → [{iso, ranges, label}] dni nieczynne i z innymi godzinami
     cardHours(objId) → godziny z karty w kształcie cfg.hours | null       cardTickets(objId, waluta) → {products, dayTypes} z cen na karcie | null
     cfg.hours: { def:[od,do], byDow:{0–6:[od,do] albo [[od,do],…]}, off:[dni tygodnia, gdy zamknięte], closed:['RRRR-MM-DD'] }
     cfg.status: 'draft' (roboczy), 'ready' (sprawdzony przez obiekt, czeka na potwierdzenie płatności), 'live' (w sprzedaży). save() ustawia source:'venue'
     isTrial(cfg) → cennik przykładowy        separate(cfg, iso) → nazwa wieczoru z osobnym biletem (np. sylwester) albo '': tego dnia zwykłych biletów na pokaz nie sprzedajemy
     Cennik z polem program:true bierze ceny na konkretny dzień i godziny dnia z programu obiektu (data/venue-program-data.js): get() dopisuje je biletom jako byDate.
     product: { …, byDate:{ 'RRRR-MM-DD': cena|null }, seasons:[{from, to, prices}] }: cena dnia wygrywa z ceną sezonu, a ta ze zwykłą
     products(cfg, iso, time) → produkty dostępne o tej porze      priceOf(cfg, prod, catId, iso, time, buyISO) → liczba | null
     quote(cfg, {date, time, items:[{kind:'product'|'bundle'|'addon', id, cat, qty, adults, kids}], buyDate}) → {lines, total, dayType, notes, errors}
     fromPrice(cfg) → najniższa cena normalna        fmt(n, cur) (= AWMoney.fmt, waluty: aw-currency.js)        durLabel(prod)
     slots(cfg, serviceId, iso) → [{time, staff:[ids]}]     book(rec) / bookings(objId)
     orders.add(order), orders.all(), orders.find(code) → {order, ticket}, orders.markUsed(code)
     newCode(pre) bez znaków, które łatwo pomylić (O, 0, Q, I, 1); codeKey(code) = kod do porównań, w którym O i 0 oraz I i 1 to to samo
     draft(szablon, objId, waluta) → cennik do uzupełnienia: godziny, ceny i wiek z karty obiektu. Czego na karcie nie ma, zostaje puste, a usług i dodatków nie dopisuje.
     TEMPLATES (strefy i bilety na start), TEMPLATE_NAMES, SUGGEST (dodatki i usługi, które obiekt może dołączyć jednym kliknięciem) */
(function(){
  'use strict';
  const W = window;
  const DATA = W.AUFGUSS_VENUE_TICKETS || {};
  /* Cenniki z pliku służą do pokazu zakupu. W zwykłym portalu (AW.preview) wyjmujemy je razem z ustawieniami sprzedaży i zostaje tylko to, co zapisał obiekt.
     AW.preview.has('bilety:55') mówi, że obiekt ma taki pokaz w podglądzie. Widżet na stronie obiektu działa bez aw.js, więc niczego tu nie traci. */
  if(W.AW && W.AW.preview) [DATA, W.AUFGUSS_TICKETING].forEach(d => W.AW.preview.clean(d, () => true, 'bilety:'));
  const SELF = document.currentScript && document.currentScript.src;
  /* waluty: strona zwykle ładuje aw-currency.js sama; gdy go nie ma, dociągamy go przed następnym skryptem strony */
  if(!W.AWMoney && SELF && document.readyState==='loading') document.write(`<script src="${SELF.replace('aw-pricing.js', 'aw-currency.js')}"><\/script>`);
  const M = () => W.AWMoney;
  const KEY = id => `aw-venue-cfg-${id}`;
  const clone = o => JSON.parse(JSON.stringify(o));
  const ls = {
    get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v==null ? d : v; }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } },
    list(k){ const v = this.get(k, []); return Array.isArray(v) ? v.filter(x=>x && typeof x==='object') : []; },   // uszkodzony zapis = pusta lista
  };

  /* ── konfiguracja obiektu ── */
  function get(objId){
    if(objId==null) return null;
    const local = ls.get(KEY(objId), null);
    if(local && typeof local==='object' && !Array.isArray(local)) return local;
    return DATA[objId] ? fromProgram(clone(DATA[objId])) : null;
  }
  /* program obiektu na najbliższe tygodnie: osobne bilety na pory dnia, każdy dzień z własną ceną */
  const programDay = (objId, iso) => { const p = (W.AUFGUSS_PROGRAMS||{})[objId]; return p && (p.days||[]).find(d=>d.date===iso) || null; };
  const programDays = objId => { const p = (W.AUFGUSS_PROGRAMS||{})[objId]; return p && p.days || []; };
  function fromProgram(cfg){
    if(!cfg.program) return cfg; const days = programDays(cfg.objId);
    (cfg.products||[]).forEach(p=>{ if(!p.block) return; p.byDate = {}; days.forEach(d=>{ const b = (d.blocks||[]).find(x=>x.k===p.block && x.ok!==false && x.price>0); p.byDate[d.date] = b ? b.price : null; }); });
    return cfg;
  }
  /* cennik do poprawiania przez obiekt: jedna cena na rodzaj dnia. Ceny na daty i sezon znikają (sezon, który trwa albo zaczyna się w tym miesiącu, staje się ceną zwykłą) */
  function editable(cfg){
    const now = localISO(0), soon = localISO(31); delete cfg.program; delete cfg.checked;
    (cfg.products||[]).forEach(p=>{ const s = (p.seasons||[]).find(x=>x.from<=soon && x.to>=now); if(s) p.prices = s.prices; delete p.seasons; delete p.byDate; delete p.block; }); return cfg;
  }
  const localISO = plus => { const d = new Date(); d.setDate(d.getDate()+plus); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  // zapisany przez obiekt cennik przestaje być przykładem (source); false = w przeglądarce nie ma miejsca
  function save(objId, cfg){ editable(cfg); cfg.objId = Number(objId); cfg.source = 'venue'; cfg.edited = new Date().toISOString(); return ls.set(KEY(objId), cfg); }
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
  /* ── karta obiektu: godziny, dni nieczynne i ceny ──
     Ten sam zapis widzi gość na karcie („codziennie 15–22, w soboty także 10–14; w Wigilię zamknięte”). Czytamy go ostrożnie: czego nie rozumiemy, tego nie zgadujemy. */
  const plain = s => String(s||'').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[–—−]/g, '-').replace(/\u00a0/g, ' ');
  const cardFact = (objId, name) => { const c = (W.AUFGUSS_VENUE_CONTENT||{})[objId], f = c && (c.facts||[]).find(x=>x[0]===name); return f ? String(f[1]) : ''; };
  const DAY_RE = [[1,/^(pn|pon|poniedzial\w*)$/],[2,/^(wt|wtor\w*)$/],[3,/^(sr|srod\w*)$/],[4,/^(cz|czw|czwart\w*)$/],[5,/^(pt|piat\w*)$/],[6,/^(sb|sob|sobot\w*)$/],[0,/^(nd|ndz|niedz|niedziel\w*)$/]];
  const MONTH = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','wrzesnia','pazdziernika','listopada','grudnia'];
  const FEAST = [[/^wigili\w*$/,'12-24'],[/^sylwest\w*$/,'12-31']];
  const OKWORD = /^(i|oraz|w|we|a|takze|rowniez|czynne|czynny|czynna|otwarte|otwarty|otwarta|jestesmy|godz|godziny|godzinach|sauna|sauny|saun|saunarium|saunowa|saunowy|strefa|swiat|saunawelt|wellness|spa|park|obiekt|dni|dzien|r|rok|panstwowe|naszej|nasza|saunovy|svet|szaunavilag)$/;
  const hm = (h, m) => +h>24 || (+h===24 && +(m||0)) ? null : `${String(+h).padStart(2,'0')}:${m||'00'}`;
  const T1 = '(\\d{1,2})(?::([0-5]\\d)|\\.(00|15|20|30|40|45|50|55))?';
  const span = (a, b) => b && toMin(b)<=toMin(a) ? [a, '24:00', b] : [a, b];   // „9–1:00” kończy się po północy: dzień wizyty zamykamy o 24:00, a prawdziwą godzinę trzymamy do napisów
  function parseHours(text){
    const out = { week:{}, dates:{}, clean:true, any:false }; let s = plain(text); if(!s.trim()) return out;
    s = s.replace(/\(/g, ' ;~ ').replace(/\)/g, ' ; ').replace(/([a-z])\./g, '$1 ').replace(/\s+/g, ' ');
    let main = null;   // ostatnie zwykłe dni z godzinami: do nich odnosi się dopisek „(sauny do 21:45)”
    for(const clause of s.split(';')){ if(!clause.trim()) continue;
      const aside = clause[0]==='~'; let rest = clause.replace(/^~/, '').trim(), T = [], m;   // aside: dopisek w nawiasie
      while((rest = rest.replace(/^[\s:&]+/, ''))){
        if((m = new RegExp(`^${T1}\\s*-\\s*${T1}(?![\\d]|\\.\\d)`).exec(rest)) && hm(m[1], m[2]||m[3]) && hm(m[4], m[5]||m[6])) T.push(+m[4]<=8 && /^\s*godz/.test(rest.slice(m[0].length)) ? { k:'word' } : { k:'time', a:hm(m[1], m[2]||m[3]), b:hm(m[4], m[5]||m[6]) });   // „3–5 godz.” to czas trwania
        else if((m = /^((?:\d{1,2}\s*(?:,|i|-)\s*)*\d{1,2})\.(0[1-9]|1[0-2])(?:\.\d{4})?(?!\d)/.exec(rest)) || (m = new RegExp(`^((?:\\d{1,2}\\s*(?:,|i|-)\\s*)*\\d{1,2})\\s+(${MONTH.join('|')})(?:\\s+\\d{4})?`).exec(rest))){
          const mm = /\d/.test(m[2]) ? m[2] : String(MONTH.indexOf(m[2])+1).padStart(2,'0'), days = [];
          m[1].split(/\s*(?:,|i)\s*/).forEach(p=>{ const [a, b] = p.split('-').map(Number); for(let d=a; d<=(b||a) && days.length<40; d++) days.push(`${mm}-${String(d).padStart(2,'0')}`); });
          T.push({ k:'date', d:days });
        }
        else if(m = /^(\d{1,2})\s+i\s+(\d{1,2})\s+(swiat\w*)/.exec(rest)) T.push({ k:'word' });
        else if((m = new RegExp(`^do\\s+${T1}(?![\\d]|\\.\\d)`).exec(rest)) && hm(m[1], m[2]||m[3])) T.push({ k:'to', b:hm(m[1], m[2]||m[3]) });
        else if((m = new RegExp(`^od\\s+${T1}(?![\\d]|\\.\\d)`).exec(rest)) && hm(m[1], m[2]||m[3])) T.push({ k:'from', a:hm(m[1], m[2]||m[3]) });
        else if(m = /^-/.exec(rest)) T.push({ k:'-' });
        else if(m = /^,/.exec(rest)) T.push({ k:',' });
        else if(m = /^(co dzien\w*|codzien\w*|caly tydzien)/.exec(rest)) T.push({ k:'day', d:[1,2,3,4,5,6,0], all:true });
        else if(m = /^(nowy rok|nowym roku)/.exec(rest)) T.push({ k:'date', d:['01-01'] });
        else if(m = /^(dni )?(robocz\w*|powszedni\w*)/.exec(rest)) T.push({ k:'day', d:[1,2,3,4,5] });
        else if(m = /^[a-z]+/.exec(rest)){ const w = m[0], d = DAY_RE.find(x=>x[1].test(w)), f = FEAST.find(x=>x[0].test(w));
          if(d) T.push({ k:'day', d:[d[0]] }); else if(/^weekend/.test(w)) T.push({ k:'day', d:[6,0] }); else if(/^swiet|^swieto$/.test(w)) T.push({ k:'holi' }); else if(f) T.push({ k:'date', d:[f[1]] });
          else if(/^(zamkni|nieczyn)/.test(w)) T.push({ k:'off' }); else if(w==='od' || w==='do') T.push({ k:w }); else if(w==='takze' || w==='rowniez') T.push({ k:'also' }); else if(!OKWORD.test(w)) T.push({ k:'word' }); }
        else { m = [rest[0]]; T.push({ k:'word' }); }
        rest = rest.slice(m[0].length);
      }
      // „od poniedziałku do piątku” to samo co „pn–pt”; „pn–pt” zamieniamy na listę dni
      T = T.filter((t, i)=>!(t.k==='od' && (T[i+1]||{}).k==='day')).map((t, i, L)=>t.k==='do' && (L[i+1]||{}).k==='day' ? { k:'-' } : t);
      for(let i=1; i<T.length-1; i++) if(T[i].k==='-' && T[i-1].k===T[i+1].k){
        if(T[i-1].k==='day'){ const L = [...T[i-1].d]; for(let d = L[L.length-1], end = T[i+1].d[0], n = 0; d!==end && n<7; n++){ d = (d+1)%7; if(!L.includes(d)) L.push(d); } T.splice(i-1, 3, { k:'day', d:[...L, ...T[i+1].d.slice(1)] }); i--; }
        else if(T[i-1].k==='date'){ const D = [...T[i-1].d], end = T[i+1].d[0], c = new Date(Date.UTC(2027, +D[D.length-1].slice(0,2)-1, +D[D.length-1].slice(3))); for(let n=0; n<60 && D[D.length-1]!==end; n++){ c.setUTCDate(c.getUTCDate()+1); D.push(c.toISOString().slice(5,10)); } T.splice(i-1, 3, { k:'date', d:D }); i--; } }
      // zdanie po kawałku: dni, potem godziny; nieznane słowo unieważnia kawałek, w którym stoi, a gdy stało przed dniami, także dalsze dni tygodnia
      let days = [], dates = [], holi = false, also = false, bad = false, taint = false, val = null, last = null, lastBad = false;
      const flush = () => {
        const D = dates.length ? dates : days, onDates = dates.length>0;
        if(!val && !D.length && !holi) { if(bad) taint = true; bad = false; return; }
        if(val && !(taint && !onDates) && !bad){
          const tgt = D.length ? { D, onDates } : holi ? null : last && !lastBad ? { ...last, more:true } : aside ? (val.b && !val.a ? main : null) : { D:[1,2,3,4,5,6,0], onDates:false };
          if(tgt){ const box = tgt.onDates ? out.dates : out.week;
            tgt.D.forEach(d=>{ const old = box[d]; if(val.off) box[d] = null;
              else if(val.b && !val.a){ let from = Array.isArray(old) && old[0] && old[0][0]; if(!from && !tgt.onDates){ const all = [...new Set(Object.values(out.week).filter(Boolean).map(r=>r[0][0]))]; if(all.length===1) from = all[0]; }   // „pn–czw 10–22, pt–sb do 23”
                if(from || tgt.onDates) box[d] = [span(from || null, val.b)]; else out.clean = false; }
              else if(val.a && !val.b){ const to = Array.isArray(old) && old.length && old[old.length-1][1]; if(to) box[d] = [span(val.a, to)]; else out.clean = false; }
              else box[d] = (also || tgt.more) && Array.isArray(old) ? [...old, span(val.a, val.b)].sort((x, y)=>toMin(x[0])-toMin(y[0])) : [span(val.a, val.b)]; });
            out.any = true; last = tgt; lastBad = false; if(!tgt.onDates) main = { D:tgt.D, onDates:false }; } }
        else if(val || days.length){ out.clean = false; lastBad = true; if(bad) taint = true; }
        days = []; dates = []; holi = false; also = false; bad = false; val = null;
      };
      T.forEach((t, i)=>{
        if(['time','to','from','off'].includes(t.k)){ if(val) flush(); val = t.k==='time' ? { a:t.a, b:t.b } : t.k==='to' ? { b:t.b } : t.k==='from' ? { a:t.a } : { off:true }; if((T[i+1]||{}).k==='to' && t.k==='from'){ val.b = T[i+1].b; T[i+1].k = 'skip'; } }
        else if(t.k==='day' || t.k==='date' || t.k==='holi'){ if(val && !(val.off && !days.length && (!dates.length || t.k==='date') && !holi)) flush(); if(t.k==='day'){ if(!(t.all && dates.length)) days.push(...t.d); } else if(t.k==='date') dates.push(...t.d); else holi = true; }
        else if(t.k===','){ if(val) flush(); else if(bad){ taint = true; } }
        else if(t.k==='also'){ if(val) flush(); also = true; }
        else if(t.k==='word' || t.k==='od' || t.k==='do') bad = true;
      });
      flush();
    }
    // „piątek i sobota 16–22”: w pozostałe dni zamknięte, o ile cały tekst był zrozumiały
    if(out.clean && Object.keys(out.week).length) for(let d=0; d<7; d++) if(!(d in out.week)) out.week[d] = null;
    out.full = [0,1,2,3,4,5,6].every(d=>d in out.week) && Object.values(out.week).some(Boolean);
    return out;
  }
  const cardWeek = objId => { const t = cardFact(objId, 'Godziny strefy saun'); if(!cardWeek.memo || cardWeek.memo.t!==t) cardWeek.memo = { t, r:parseHours(t) }; return cardWeek.memo.r; };
  const SHUT = /nieczynn|zamkni/, OPEN_IN = new RegExp(`(?:^|[^e])czynn\\w*\\s+${T1}\\s*-\\s*${T1}`);
  /* dzień z datą: najpierw zmiany właściciela i dni specjalne z planu, potem święta wpisane w godzinach na karcie. null = zwykły dzień */
  function cardDay(objId, iso){
    if(objId==null) return null; let sp = null;
    const ov = (toObj(ls.get('aw-dayplan-v1', {}))[objId]||{}).days, own = ov && ov[iso], pub = (toObj((W.AUFGUSS_DAYPLANS_VENUES||{})[objId]).special||[]).find(x=>x.date===iso);
    sp = own && own.mode!=='base' ? own : own ? null : pub;
    if(sp){ const label = String(sp.label||''), t = plain(label), m = OPEN_IN.exec(t);
      if(sp.mode==='hours' && sp.from && sp.to) return { ranges:[span(sp.from, sp.to)], label };
      if(m && hm(m[1]) && hm(m[4])) return { ranges:[span(hm(m[1], m[2]||m[3]), hm(m[4], m[5]||m[6]))], label };
      if(sp.mode==='only' && !(sp.rows||[]).length && SHUT.test(t)) return { ranges:null, label };
      if(sp.mode==='only' && (sp.rows||[]).length){ const r = own ? null : programRanges(objId, iso); return r ? { ranges:r, label, program:true } : { label, program:true }; } }
    if(own) return null;
    const c = cardWeek(objId), md = iso.slice(5); if(!(md in c.dates)) return null;
    if(!c.dates[md]) return { ranges:null, label:'' };
    const wk = c.week[dowOf(iso)]; return { ranges:c.dates[md].map(([a, b])=>[a || (wk && wk[0][0]) || '09:00', b]), label:'' };
  }
  const toObj = x => x && typeof x==='object' && !Array.isArray(x) ? x : {};
  // godziny dnia z programu: pory dnia złączone, gdy się stykają. Nocka po północy ma osobny bilet, więc nie wydłuża dnia
  function programRanges(objId, iso){
    const d = programDay(objId, iso), L = ((d && d.blocks)||[]).filter(b=>b.k!=='night' && toMin(b.to)>toMin(b.from)).map(b=>[b.from, b.to]).sort((a, b)=>toMin(a[0])-toMin(b[0])), out = [];
    L.forEach(([a, b])=>{ const l = out[out.length-1]; if(l && toMin(a)<=toMin(l[1])){ if(toMin(b)>toMin(l[1])) l[1] = b; } else out.push([a, b]); }); return out.length ? out : null;
  }
  const isTrial = cfg => !!cfg && ['demo','research'].includes(cfg.source);
  // godziny jednego dnia tygodnia według cennika: [[od, do], …] albo null
  function weekRanges(cfg, d){
    const h = cfg.hours || {};
    if(isTrial(cfg)){ const c = cardWeek(cfg.objId); if(c.full) return c.week[d]; }            // cennik przykładowy nie może przeczyć karcie
    if((h.off||[]).includes(d)) return null;
    const own = h.byDow && h.byDow[d]; return (own ? (Array.isArray(own[0]) ? own : [own]) : [h.def || ['09:00','22:00']]).map(([a, b])=>span(a, b));
  }
  function dayInfo(cfg, iso){ // { ranges:[[od,do]]|null, label, special }
    const h = cfg.hours || {}; if((h.closed||[]).includes(iso)) return { ranges:null, label:'', special:true };
    const c = cardDay(cfg.objId, iso); if(c && 'ranges' in c) return { ...c, special:true };
    return { ranges:weekRanges(cfg, dowOf(iso)), label:c ? c.label : '', special:!!c, program:!!(c && c.program) };
  }
  // wieczór z osobnym biletem (sylwester, noc saunowa): w pokazie zakupu tego dnia nic nie sprzedajemy, bo obiekt ma na niego inny bilet
  function separate(cfg, iso){
    if(!isTrial(cfg) || cfg.objId==null) return ''; const own = (toObj(toObj(ls.get('aw-dayplan-v1', {}))[cfg.objId]).days||{})[iso]; if(own) return '';
    const sp = (toObj((W.AUFGUSS_DAYPLANS_VENUES||{})[cfg.objId]).special||[]).find(x=>x.date===iso), pd = programDay(cfg.objId, iso); if(!sp && !pd) return '';
    const text = plain([sp && sp.label, ...((sp && sp.rows)||[]).map(r=>r.n)].join(' ')), eve = pd && (pd.blocks||[]).some(b=>b.k==='evening' && toMin(b.to)<=toMin(b.from));
    return /osobn\w* bilet/.test(text) || eve ? (pd && pd.title) || (/sylwest/.test(text) ? 'Sylwester' : 'Noc saunowa') : '';
  }
  function hoursOf(cfg, iso){ const r = dayInfo(cfg, iso).ranges; return r && r.length ? [r[0][0], r[r.length-1][1]] : null; }
  // godziny z karty w kształcie cennika; null, gdy tekstu z karty nie da się odczytać na pewno
  function cardHours(objId){
    const c = cardWeek(objId); if(!c.full) return null;
    const n = {}, open = [1,2,3,4,5,6,0].filter(d=>c.week[d]); open.forEach(d=>{ const k = JSON.stringify(c.week[d]); n[k] = (n[k]||0)+1; });
    const top = Object.keys(n).sort((a, b)=>n[b]-n[a])[0], two = ([a, b, next]) => [a, next||b], simple = w => w.length===1 ? two(w[0]) : w.map(two), best = JSON.parse(top).map(two), h = { def:best.length===1 ? best[0] : [best[0][0], best[best.length-1][1]] };
    const by = {}; open.forEach(d=>{ if(JSON.stringify(c.week[d])!==top || best.length>1) by[d] = simple(c.week[d]); }); if(Object.keys(by).length) h.byDow = by;
    const off = [1,2,3,4,5,6,0].filter(d=>!c.week[d]); if(off.length) h.off = off;
    return h;
  }
  function specialDays(cfg, from, n){
    const out = [], d = new Date(from+'T12:00:00Z'); for(let i=0; i<n; i++, d.setUTCDate(d.getUTCDate()+1)){ const iso = d.toISOString().slice(0,10), x = dayInfo(cfg, iso), wk = weekRanges(cfg, dowOf(iso));
      if(x.special && (x.program || JSON.stringify(x.ranges)!==JSON.stringify(wk))) out.push({ iso, ranges:x.ranges, label:x.label, program:!!x.program }); } return out;
  }
  const hmShort = t => String(t).replace(/^0(?=\d)/, '').replace(/:00$/, '');
  // short: bez „następnego dnia” (małe przyciski dni)
  const rangesText = (r, short) => r && r.length ? r.map(([a, b, next])=>`${hmShort(a)}–${hmShort(next||b)}${next && !short && toMin(next)>=300 ? ' następnego dnia' : ''}`).join(' i ') : 'zamknięte';
  const DN = ['nd','pn','wt','śr','czw','pt','sb'];
  // cały tydzień słowami: „pn–pt 15–22, sb i nd 10–22”
  function weekText(cfg){
    const G = []; [1,2,3,4,5,6,0].forEach((d, i)=>{ const t = rangesText(weekRanges(cfg, d)), g = G.find(x=>x.t===t); g ? g.d.push(i) : G.push({ t, d:[i] }); });
    if(G.length===1) return G[0].t==='zamknięte' ? 'zamknięte cały tydzień' : `codziennie ${G[0].t}`;
    const nm = i => DN[(i+1)%7], days = L => { const P = []; L.forEach(i=>{ const p = P[P.length-1]; p && p[1]===i-1 ? p[1] = i : P.push([i, i]); }); return P.map(([a, b])=>a===b ? nm(a) : b-a===1 ? `${nm(a)}, ${nm(b)}` : `${nm(a)}–${nm(b)}`).join(', ').replace(/, ([^,]+)$/, ' i $1'); };
    return G.map(g=>`${days(g.d)} ${g.t}`).join('; ');
  }
  /* bilety z karty: „1 h 67 zł, 2 h 81 zł, cały dzień 145 zł” albo „pn–czw 2 godz. 39 zł; pt–nd 2 godz. 49 zł”.
     Zwraca { products, dayTypes } albo null. To propozycja do sprawdzenia przez właściciela, nie cennik do sprzedaży. */
  const CUR_SIGN = [['PLN',/^(zl|pln)/],['EUR',/^(€|eur|euro)/],['CZK',/^(kc|czk)/],['HUF',/^(ft|huf)/],['CHF',/^chf/],['RON',/^(ron|lei)/],['NOK',/^nok/],['SEK',/^sek/],['DKK',/^dkk/],['GBP',/^(£|gbp)/]];
  function cardTickets(objId, cur){
    const all = plain(cardFact(objId, 'Bilet do strefy saun')), raw = all.replace(/\([^)]*\)/g, ' '), G = new Map(), P = new Map(); if(!raw.trim()) return null;
    const DAYS = /\b(pn|pon\w*|wt|wtor\w*|sr|srod\w*|czw\w*|pt|piat\w*|sb|sob|sobot\w*|nd|niedz\w*|weekend\w*|robocz\w*|powszedn\w*|swiet\w*|swiat|drozej|sezon\w*|wynajem|rytual)\b/;
    if(/(\+|plus)\s*\d|\bod\s+\d+(?:[.,]\d+)?\s*(?:zl|€|kc|czk|chf|eur|ft)/.test(all)) return null;   // dopłaty i „od …” to nie są pełne ceny
    let left = (all.match(/\([^)]*\)/g)||[]).join(' ');
    const LAB = /(?:(\d+(?:[.,]5)?)\s*(?:h\b|godz\w*\.?)|(\d+)\s*min\w*\.?|(caly dzien|calodzienn\w*|bilet dzienny|karta dzienna|dzien)|(bez limitu(?: czasu)?|open)|(wstep|wejscie|wejsciowka|bilet))\s*:?\s*(\d{1,3}(?: \d{3})+|\d+(?:[.,]\d{1,2})?)\s*(zl|pln|€|eur\w*|kc|czk|ft|huf|chf|ron|lei|nok|sek|dkk|£|gbp)/g;
    for(const part of raw.split(';')){
      if(/ulgow|senior|dziec|dziecko|student|mlodziez|hotelow|doplat|seans|voucher|karnet|\bnoc\b/.test(part.replace(LAB, ''))) continue;
      left += ' '+(part.search(LAB)<0 ? part : part.slice(part.search(LAB)).replace(LAB, ' '));
      const head = part.slice(0, Math.max(0, part.search(LAB))); LAB.lastIndex = 0; const dh = parseHours(`${head} 1-2`), dd = /\bpn|\bpon|\bwt|\bsr|\bcz|\bpt|\bpiat|\bsb|\bsob|\bnd|\bniedz|weekend|robocz|powszedn/.test(head) ? Object.keys(dh.week).filter(d=>dh.week[d]).map(Number) : null;
      if(dd && (!dd.length || !dh.clean)) continue;
      const key = dd ? dd.sort().join('') : 'all'; let m;
      while((m = LAB.exec(part))){ const sign = (CUR_SIGN.find(x=>x[1].test(m[7]))||[])[0]; if(sign!==cur) return null;
        const price = Number(m[6].replace(/ /g, '').replace(',', '.')), min = m[1] ? Math.round(Number(m[1].replace(',', '.'))*60) : m[2] ? Number(m[2]) : 0;
        const id = min ? `m${min}` : m[3] ? 'day' : m[4] ? 'open' : 'entry'; if(!(price>0)) continue;
        G.set(key, dd); const p = P.get(id) || { id, min, prices:{} }; if(p.prices[key]==null) p.prices[key] = price; P.set(id, p); }
      LAB.lastIndex = 0;
    }
    if(!P.size || DAYS.test(left)) return null;   // inne ceny w inne dni, których nie umiemy przypisać: niech wpisze je obiekt
    const keys = [...G.keys()], days = keys.filter(k=>k!=='all').flatMap(k=>G.get(k)); if(new Set(days).size!==days.length || (keys.includes('all') && keys.length>1)) return null;   // dni zachodzą na siebie: nie zgadujemy
    const rest = keys[0]==='all' ? [] : [0,1,2,3,4,5,6].filter(d=>!days.includes(d)), order = [1,2,3,4,5,6,0], long = ['Niedziela','Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota'];
    const nameOf = L => { const I = L.map(d=>order.indexOf(d)).sort((a, b)=>a-b), run = I.every((x, i)=>!i || x===I[i-1]+1), nm = i => long[order[i]]; return run && I.length>1 ? `${nm(I[0])}–${nm(I[I.length-1]).toLowerCase()}` : I.map((i, n)=>n ? nm(i).toLowerCase() : nm(i)).join(', '); };
    const dayTypes = keys[0]==='all' ? [{ id:'all', name:'Codziennie', rules:[{ dow:[0,1,2,3,4,5,6] }] }]
      : [...keys.map(k=>({ id:'d'+k, name:nameOf(G.get(k)), rules:[{ dow:G.get(k) }, ...(G.get(k).includes(0) ? [{ holiday:true }] : [])] })), ...(rest.length ? [{ id:'d'+rest.join(''), name:nameOf(rest), rules:[{ dow:rest }] }] : [])];
    const products = [...P.values()].map(p=>({ id:p.id, name:p.min ? `Sauny ${durLabel({ duration:{ type:'fixed', min:p.min } })}` : p.id==='day' ? 'Cały dzień' : p.id==='open' ? 'Bez limitu czasu' : 'Wejście',
      duration:p.min ? { type:'fixed', min:p.min } : { type:p.id==='day' ? 'day' : 'unlimited' }, prices:{ n:keys[0]==='all' ? p.prices.all : Object.fromEntries(Object.entries(p.prices).map(([k, v])=>['d'+k, v])) } }));
    return { products, dayTypes };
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
    if(separate(cfg, iso)) return false;
    const R = dayInfo(cfg, iso).ranges; if(!R || !R.length) return false;
    const m = toMin(time||R[0][0]), r = R.find(([a, b])=>m>=toMin(a) && m<toMin(b)); if(!r) return false;
    if(p.days && !p.days.includes(dayType(cfg, iso, time).id)) return false;
    if(p.entryWindow){ if(p.entryWindow.from && m < toMin(p.entryWindow.from)) return false; if(p.entryWindow.to && m > toMin(p.entryWindow.to)) return false; }
    if(p.duration && p.duration.type==='fixed' && m + p.duration.min > toMin(r[1]) + 1) return 'late';
    return true;
  }
  const openAt = (cfg, iso, time) => { const m = toMin(time); return (dayInfo(cfg, iso).ranges||[]).some(([a, b])=>m>=toMin(a) && m<toMin(b)); };
  const products = (cfg, iso, time) => (cfg.products||[]).filter(p => available(cfg, p, iso, time) === true);
  function rawPrice(v, dt){ if(v==null) return null; if(typeof v==='number') return v; return v[dt]!=null ? v[dt] : (v.all!=null ? v.all : null); }
  const daysBetween = (a,b) => Math.round((new Date(b+'T12:00:00Z') - new Date(a+'T12:00:00Z'))/864e5);
  function priceOf(cfg, p, catId, iso, time, buyISO){
    const dt = dayType(cfg, iso, time).id, dated = p.byDate && iso in p.byDate, season = !dated && (p.seasons||[]).find(s=>iso>=s.from && iso<=s.to);
    let v = dated ? (catId===((cfg.categories||[])[0]||{}).id ? p.byDate[iso] : null) : rawPrice(((season ? season.prices : p.prices)||{})[catId], dt);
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
    if(b.perPerson!=null){ const v = rawPrice(b.perPerson, dt); return v==null ? null : (adults+kids) * v; }
    return null;
  }
  const perPersonOf = (cfg, b, iso, time) => rawPrice(b.perPerson, dayType(cfg, iso, time).id);   // cena za osobę w tym dniu
  function fromPrice(cfg){
    if(!cfg) return null;
    const vals = [];
    (cfg.products||[]).forEach(p=>{ const v = (p.prices||{})[(cfg.categories||[])[0]?.id || 'n']; if(v==null) return; if(typeof v==='number') vals.push(v); else Object.values(v).forEach(x=>vals.push(x)); });
    return vals.length ? Math.min(...vals) : null;
  }
  const fmt = (n, cur) => M().fmt(n, cur);
  function durLabel(p){
    const d = p.duration || {};
    if(d.type==='fixed') return !d.min ? '' : d.min % 60 ? `${d.min} min` : `${d.min/60} h`;
    if(d.type==='block') return `${hmShort(d.from)}–${hmShort(d.to)}`;
    if(d.type==='from') return `od ${d.from} do zamknięcia`;
    if(d.type==='day') return 'cały dzień';
    if(d.type==='unlimited') return 'bez limitu czasu';
    return '';
  }

  const plural = (n, one, few, many) => n===1 ? one : n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14) ? few : many;
  function quote(cfg, q){
    const out = { lines:[], total:0, notes:[], errors:[], dayType:null };
    if(!cfg || !q.date){ out.errors.push('Wybierz dzień wizyty.'); return out; }
    const hrs = hoursOf(cfg, q.date);
    if(!hrs){ out.closed = true; out.errors.push('Obiekt jest zamknięty w tym dniu. Wybierz inny dzień.'); return out; }
    const eve = separate(cfg, q.date); if(eve){ out.closed = true; out.errors.push(`${eve}: na ten dzień obiekt ma osobny bilet. Wybierz inny dzień.`); return out; }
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
        if(b.minPeople && a+k < b.minPeople){ out.errors.push(`„${b.name}”: minimum ${b.minPeople} ${plural(b.minPeople,'osoba','osoby','osób')}.`); return; }
        if(b.maxAdults && a > b.maxAdults){ out.errors.push(`„${b.name}”: najwyżej ${b.maxAdults} ${plural(b.maxAdults,'dorosły','dorosłych','dorosłych')}.`); return; }
        if(b.minKids && k < b.minKids){ out.errors.push(`„${b.name}”: co najmniej ${b.minKids} ${plural(b.minKids,'dziecko','dzieci','dzieci')}.`); return; }
        const unit = bundlePrice(cfg, b, q.date, time, a, k);
        if(unit==null){ out.errors.push(`Tego dnia nie ma w sprzedaży pakietu „${b.name}”.`); return; }
        adultsIn += a*n;
        out.lines.push({ kind:'bundle', id:b.id, label:`${b.name} (${a} ${a===1?'dorosły':'dorosłych'} + ${k} ${k===1?'dziecko':'dzieci'})`, qty:n, unit, total:unit*n, people:(a+k)*n });
      } else if(it.kind==='addon'){
        const ad = (cfg.addons||[]).find(x=>x.id===it.id); if(!ad) return;
        const price = Number(ad.price)||0; out.lines.push({ kind:'addon', id:ad.id, label:ad.name, qty:it.qty, unit:price, total:price*it.qty });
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
  const bookings = objId => ls.list(BK).filter(b => shown(b) && (objId==null || b.objId===Number(objId)));
  function book(rec){ const all = ls.list(BK); all.push(mark(rec)); ls.set(BK, all); }
  function slots(cfg, serviceId, iso, step){
    const s = (cfg.services||[]).find(x=>x.id===serviceId); if(!s) return [];
    const R = dayInfo(cfg, iso).ranges; if(!R) return [];
    const d = dowOf(iso), need = s.staffNeeded || 1, len = s.min + (s.brk||0);
    const staff = (cfg.staff||[]).filter(p => p.skills.includes(s.skill) && p.days.includes(d));
    const taken = bookings(cfg.objId).filter(b=>b.date===iso);
    const busy = (sid, a, b) => taken.some(t => (t.staff||[]).includes(sid) && toMin(t.time) < b && toMin(t.time) + t.len > a);
    const res = [];
    const st = step || 30;
    for(const [from, to] of R) for(let m = toMin(from), close = toMin(to); m + s.min <= close; m += st){
      const free = staff.filter(p => m >= toMin(p.from) && m + s.min <= toMin(p.to) && !busy(p.id, m, m+len)).map(p=>p.id);
      if(free.length >= need) res.push({ time:fromMin(m), staff:free.slice(0,need) });
    }
    return res;
  }

  /* ── kupione bilety (wspólne z ticket.html i skanerem recepcji) ── */
  const OK = 'aw-tickets-bought';
  const bare = c => String(c||'').toUpperCase().replace(/[^A-Z0-9]/g, ''), codeKey = c => bare(c).replace(/[OQ]/g, '0').replace(/I/g, '1');
  // najpierw kod co do znaku, potem z pomylonym O i 0 albo I i 1 (starsze kody mają te znaki)
  function pick(list, code){ for(const f of [bare, codeKey]){ const c = f(code); if(c) for(const o of list) for(const t of (Array.isArray(o.tickets) ? o.tickets : [])) if(t && f(t.code)===c) return { order:o, ticket:t }; } return null; }
  /* zakup zrobiony w podglądzie jest na pokaz (demo:true): poza podglądem i kontem pokazowym nie ma go w sprzedaży, rezerwacjach ani w skanerze */
  const PV = W.AW && W.AW.preview, shown = x => !x.demo || !PV || PV.samples, mark = x => PV && PV.on ? Object.assign(x, { demo:true }) : x;
  const orders = {
    all: () => ls.list(OK).filter(shown),
    add(o){ const a = ls.list(OK); a.unshift(mark(o)); ls.set(OK, a.slice(0,200)); return o; },
    find(code){ return pick(orders.all(), code); },
    markUsed(code){ const a = ls.list(OK), hit = pick(a, code); if(!hit || hit.ticket.used) return null; hit.ticket.used = new Date().toISOString(); ls.set(OK, a); return hit; },
  };
  const CODE = 'ABCDEFGHJKLMNPRSTUVWXYZ23456789';   // bez O, 0, Q, I, 1
  const signs = n => { const a = new Uint32Array(n); if(W.crypto && W.crypto.getRandomValues) W.crypto.getRandomValues(a); else a.forEach((_, i)=>{ a[i] = Math.random()*4294967296; }); return [...a].map(x=>CODE[x % CODE.length]).join(''); };
  const newCode = pre => `${pre}-${signs(4)}-${signs(2)}`;

  /* ── szablony dla kreatora: strefy i nazwy biletów na start. Ceny, godziny i zasady bierzemy z karty obiektu albo wpisuje je obiekt ── */
  const WD = [{ id:'wd', name:'Poniedziałek–czwartek', rules:[{ dow:[1,2,3,4] }] }, { id:'we', name:'Piątek–niedziela i święta', rules:[{ dow:[5,6,0] }, { holiday:true }] }];
  const TEMPLATES = {
    aquapark:{ zones:[{ id:'baseny', name:'Baseny' }, { id:'sauny', name:'Strefa saun' }],
      categories:[{ id:'n', name:'Normalny' }, { id:'u', name:'Ulgowy', doc:'Legitymacja' }],
      products:[{ id:'b2', name:'Baseny 2 h', zones:['baseny'], duration:{ type:'fixed', min:120 } }, { id:'bs3', name:'Baseny i sauny 3 h', zones:['baseny','sauny'], duration:{ type:'fixed', min:180 } }] },
    termy:{ zones:[{ id:'termy', name:'Baseny termalne' }, { id:'sauny', name:'Strefa saun' }], categories:[{ id:'n', name:'Normalny' }],
      products:[{ id:'t3', name:'Termy 3 h', zones:['termy'], duration:{ type:'fixed', min:180 } }, { id:'o4', name:'Termy i sauny 4 h', zones:['termy','sauny'], duration:{ type:'fixed', min:240 } }] },
    sauna:{ zones:[{ id:'sauny', name:'Sauny' }], categories:[{ id:'n', name:'Normalny' }],
      products:[{ id:'s3', name:'Saunowanie 3 h', zones:['sauny'], duration:{ type:'fixed', min:180 } }, { id:'sx', name:'Saunowanie bez limitu', zones:['sauny'], duration:{ type:'unlimited' } }] },
  };
  // polskie święta ustawowe na rok od dziś: szablon ma dzień „i święta”, więc lista nie może być pusta
  function plHolidays(from){
    const Y = Number(from.slice(0, 4)), out = []; for(const y of [Y, Y+1]){
      const a = y%19, b = Math.floor(y/100), c = y%100, h = (19*a + b - Math.floor(b/4) - Math.floor((b - Math.floor((b+8)/25) + 1)/3) + 15)%30, l = (32 + 2*(b%4) + 2*Math.floor(c/4) - h - c%4)%7, m = Math.floor((a + 11*h + 22*l)/451), n = h + l - 7*m + 114;
      const easter = Date.UTC(y, Math.floor(n/31)-1, n%31+1), plus = d => new Date(easter + d*86400000).toISOString().slice(0, 10);
      out.push(...['01-01','01-06','05-01','05-03','08-15','11-01','11-11','12-24','12-25','12-26'].map(x=>`${y}-${x}`), plus(0), plus(1), plus(49), plus(60)); }
    return out.filter(d=>d>=from && d<`${Y+1}${from.slice(4)}`).sort();
  }
  function draft(k, objId, cur){
    const T = clone(TEMPLATES[k]), hours = cardHours(objId), tix = cardTickets(objId, cur), F = toObj((toObj((W.AUFGUSS_VENUE_FEATURES||{})[objId])).f), z = T.zones.find(x=>x.id==='sauny'), age = /(?:^|\D)od (\d{1,2}) (?:lat|roku)/.exec(plain(cardFact(objId, 'Wiek')));
    if(age && !/,|;| i /.test(cardFact(objId, 'Wiek'))) z.minAge = Number(age[1]);
    if(F.textile_free==='saunas' || F.textile_free==='all') z.textileFree = true;
    return { objId:Number(objId), status:'draft', source:'venue', template:k, currency:cur, hours:hours || { def:['10:00','22:00'] }, zones:T.zones, dayTypes:tix ? tix.dayTypes : clone(WD), holidays:cur==='PLN' ? plHolidays(W.AW && W.AW.todayISO ? W.AW.todayISO() : new Date().toISOString().slice(0, 10)) : [], categories:tix ? [{ id:'n', name:'Normalny' }] : T.categories,
      products:tix ? tix.products.map(p=>({ ...p, zones:['sauny'] })) : T.products.map(p=>({ ...p, prices:{} })), bundles:[], addons:[], overtime:[], reservation:{ mode:'none' }, validity:'Bilet ważny w wybranym dniu.', guestData:['email'], services:[], staff:[],
      check:{ hours:!!hours, prices:!!tix } };   // check: co wzięliśmy z karty; panel mówi o tym właścicielowi
  }
  const SUGGEST = { addons:['Ręcznik','Szlafrok i ręcznik'], service:{ cat:'Masaż', name:'Masaż 60 min', min:60, people:1, skill:'masaż', requiresEntry:'separate', brk:15 } };
  const TEMPLATE_NAMES = { aquapark:'Aquapark z saunami', termy:'Termy', sauna:'Sauna / saunarium' };

  W.AWPrice = { get, save, editable, reset, isLive, liveIds, dayType, hoursOf, dayInfo, openAt, weekText, specialDays, separate, rangesText, cardHours, cardTickets, isTrial, products, available, priceOf, bundlePrice, perPersonOf, quote, fromPrice, rawPrice, fmt, durLabel,
    slots, book, bookings, orders, newCode, codeKey, draft, TEMPLATES, TEMPLATE_NAMES, SUGGEST, plural, parseHours, toMin, fromMin, dowOf };
})();
