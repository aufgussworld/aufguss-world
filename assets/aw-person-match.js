/* AWPersonMatch: czy portal zna już osobę, która właśnie się zalogowała, i co o niej wie.
   Liczy wyłącznie z publicznych plików portalu (data/*.js), więc z definicji nie pokaże niczego, czego nie ma na stronie.
   Zgodna nazwa niczego nie potwierdza i nie daje: to tylko powód, żeby zapytać „Czy to Ty?” (okno: assets/aw-person-claim.js).

     await AWPersonMatch.ready()      wczytuje brakujące dane; dopiero potem działa reszta (wcześniej wszystko jest puste)
     key(nazwa)       slug osoby, taki sam jak key() w supabase/generate-seed.js, czyli saunamasters.slug
     find(nazwa)      najwyżej 3 osoby od 60 pkt: { key, name, portalName, score, why, country, flag, kinds, venues, photo, focus, note, social, hasProfile }
                      100 same   ta sama nazwa, alias albo aka: dowolna kolejność, bez znaków, wielkości liter i pseudonimu w cudzysłowie
                       90 short  to samo nazwisko i zdrobnienie (data/given-names.js)
                       80 part   dodatkowe imię albo człon nazwiska
                       60 close  ta sama litera imienia albo jedna literówka
     search(tekst)    „Znajdź siebie”: od 3 liter, do 10 wyników. partial:true = zapis bez pełnej nazwy osoby, team:true = zapis zespołowy.
                      Takich zapisów nie przypisujemy nikomu sami, dlatego nie ma ich w find() ani w facts() żadnej osoby.
     facts(klucz)     { events, results, duties, venues, trainings }, pozycja: { id, text, date, href, source, … }. Numery id są stałe:
                      event:<nr>, result:<turniej>:<rok>:<kategoria>, duty:<obiekt>, venue:<obiekt>; w zapisach partial z dopiskiem ~<zapis>.
     card(klucz)      to samo co w find(), bez punktów      url(adres)  adres z portalu działający na tej stronie
     people(), partials()   wszystkie osoby i wszystkie zapisy niepełne (do testów i panelu)      missing  czego nie udało się wczytać

   Dociąga (pełne ścieżki, bo po nich tools/publikacja/deps.js układa listę plików do publikacji): ../data/objects-data.js, ../data/events-data.js,
   ../data/people-data.js, ../data/tournaments-data.js, ../data/dayplan-venues-data.js, ../data/given-names.js
   Moduł nie zależy od aw.js ani aw-profile.js. Przykładów, osób wymyślonych i wpisów zrobionych w tej przeglądarce nie bierze pod uwagę. */
(function(){
  'use strict';
  const W = window, D = document, SELF = new URL((D.currentScript||{}).src || 'assets/aw-person-match.js', D.baseURI), ROOT = new URL('../', SELF);

  /* ── zapis nazw ── */
  /* to samo co AW.norm */
  const norm = s => String(s||'').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[øœ]/g,'o').replace(/æ/g,'ae').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  /* to samo co slug() w supabase/export-venues.js i public.slugify w bazie */
  const slug = s => String(s).replace(/[Łł]/g,'l').replace(/ß/g,'ss').replace(/[Øø]/g,'o').replace(/[Đđ]/g,'d').replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0, 60).replace(/^-+|-+$/g,'');
  /* bez pseudonimu w cudzysłowie i dopisku w nawiasie */
  const bare = s => { const t = String(s||''), b = t.replace(/[„”“‟"«»][^„”“‟"«»]*[„”“‟"«»]/g,' ').replace(/(^|\s)['‘’][^'‘’]+['‘’](?=\s|$)/g,' ').replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim(); return b || t.trim(); };
  const words = s => { const n = norm(bare(s)); return n ? n.split(' ') : []; };
  const bag = w => [...w].sort().join(' ');
  const LINKS = new Set(['van', 'von', 'den', 'der', 'de', 'du', 'di', 'da', 'del', 'la', 'le', 'ter', 'ten', 'zu']);   // „van den Heuvel”: samo „van” to nie nazwisko

  const TEAM = /,| i | & | und |^team\b/i, isTeam = (name, role) => TEAM.test(String(name||'').trim()) || /zesp/i.test(role||'');
  /* zapis, który nie mówi, o kogo dokładnie chodzi: „Marta”, „Ola N.”, „Michał Cz.”, „Koen VDB”, „Saunamistrz Kulens” */
  const isPartial = name => { const w = bare(name).split(/\s+/), first = w[0]||'', last = w[w.length-1]||''; return words(name).length<2 || /^(saunamistrz|sauna)/i.test(first) || /^\p{L}{1,2}\.?$/u.test(first) || /^\p{L}\p{L}?\.$|^\p{L}$|^\p{Lu}{2,3}$/u.test(last); };

  /* ── dane: to, co jest na stronie, a resztę dociągamy ── */
  const FILES = [['objects-data', 'AUFGUSS_OBJECTS'], ['events-data', 'AUFGUSS_EVENTS'], ['people-data', 'AUFGUSS_PEOPLE', 'AUFGUSS_PROFILES', 'AUFGUSS_JUDGES'], ['tournaments-data', 'AUFGUSS_TOURNAMENTS'], ['dayplan-venues-data', 'AUFGUSS_DAYPLANS_VENUES'], ['given-names', 'AUFGUSS_GIVEN_NAMES']];
  /* liczy się znacznik <script>, nie sama zmienna: inne moduły zakładają puste listy, a people-data.js tworzy listę wydarzeń z samymi przykładami */
  const onPage = file => [...D.querySelectorAll('script[src]')].some(s => new URL(s.src, D.baseURI).pathname.endsWith(`/data/${file}.js`));
  const missing = []; let ix = null, job = null;

  /* Brakujące pliki wczytujemy w ukrytej ramce, bo zmieniają nawzajem swoje listy. Dane samej strony zostają bez zmian. */
  async function load(){
    const G = {}, want = [];
    for(const [file, ...vars] of FILES) if(onPage(file)) vars.forEach(v => { G[v] = W[v]; }); else want.push([file, ...vars]);
    if(!want.length) return G;
    const box = D.createElement('iframe'); box.hidden = true; box.tabIndex = -1; box.title = ''; box.setAttribute('aria-hidden', 'true'); D.body.append(box);
    try{
      const w = box.contentWindow, d = box.contentDocument;
      if(G.AUFGUSS_EVENTS) w.AUFGUSS_EVENTS = [...G.AUFGUSS_EVENTS];   // tournaments-data.js bierze stąd terminy, a people-data.js coś dopisuje
      for(const [file, ...vars] of want){
        const ok = await new Promise(r => { const s = d.createElement('script'); s.src = new URL(`data/${file}.js${SELF.search}`, ROOT).href; s.onload = () => r(true); s.onerror = () => r(false); (d.head||d.documentElement).append(s); });
        if(!ok){ missing.push(file); continue; }
      }
      if(W.AWLive) for(const f of ['live/objects.js', 'live/content.js', 'live/people.js', 'assets/aw-live.js']) await new Promise(r => { const s = d.createElement('script'); s.src = new URL(f, ROOT).href; s.onload = s.onerror = r; (d.head||d.documentElement).append(s); });   // te same zmiany z bazy, co na stronie
      want.forEach(([file, ...vars]) => { if(!missing.includes(file)) vars.forEach(v => { G[v] = w[v]===undefined ? undefined : JSON.parse(JSON.stringify(w[v])); }); });
    } finally { box.remove(); }
    return G;
  }
  const ready = () => job || (job = (async () => {
    if(D.readyState==='loading') await new Promise(r => D.addEventListener('DOMContentLoaded', r, { once:true }));
    ix = build(await load());
  })().catch(e => { job = null; throw e; }));

  /* ── spis osób ── */
  function build(G){
    const EVENTS = G.AUFGUSS_EVENTS || [], TOURS = G.AUFGUSS_TOURNAMENTS || [], LISTS = G.AUFGUSS_PEOPLE || {}, PROFILES = G.AUFGUSS_PROFILES || {}, JUDGES = G.AUFGUSS_JUDGES || {}, PLANS = G.AUFGUSS_DAYPLANS_VENUES || {};
    const places = new Map((G.AUFGUSS_OBJECTS || []).map(o => [o.id, o])), names = new Map();   // imię → grupy, w których jest
    (G.AUFGUSS_GIVEN_NAMES || []).forEach((g, i) => g.forEach(x => { const n = norm(x); names.set(n, [...(names.get(n)||[]), i]); }));
    const full = n => { const g = names.get(n); return !!g && g.some(i => norm(G.AUFGUSS_GIVEN_NAMES[i][0])===n); };
    const kin = (a, b) => a!==b && (names.get(a)||[]).some(i => (names.get(b)||[]).includes(i));   // Arek i Arkadiusz

    /* ta sama reguła prawdziwości co w generate-seed.js; do tego bez wpisów z tej przeglądarki */
    const sourced = x => x.demo!==true && !!(x.real || x.source || x.src), own = x => !!(x.local || x.imported || x.sample);
    const isReal = x => !own(x) && (sourced(x) || (x.demo!==true && !!x.tournament && TOURS.some(t => t.id===x.tournament && sourced(t))));
    const srcOf = (...xs) => { for(const x of xs){ const u = x && (x.source || x.src), one = String((Array.isArray(u) ? u[0] : u) || '').trim(); if(/^https?:\/\//.test(one)) return one; } return ''; };

    const alias = new Map(); Object.entries(PROFILES).forEach(([name, p]) => [name, p.displayName, ...(p.aliases||[])].forEach(x => { if(x) alias.set(slug(x), p.key || slug(p.displayName || name)); }));   // key: osoba zmieniona w bazie (aw-live.js), jej klucz nie zależy od nowej nazwy
    const key = name => alias.get(slug(name)) || slug(name);
    const fake = new Set(Object.values(LISTS).flat().filter(p => p && p.demo===true).map(p => key(p.name))), made = n => fake.has(key(n)) || !!(W.AW && W.AW.preview && W.AW.preview.has && W.AW.preview.has(n));

    /* ── podobieństwo dwóch zapisów ── */
    const swap = (a, b, test) => {   // te same słowa poza jedną parą, która spełnia test
      if(a.length!==b.length) return null; const x = [...a], y = [...b]; for(const t of a){ const j = y.indexOf(t); if(j>=0){ y.splice(j, 1); x.splice(x.indexOf(t), 1); } }
      return x.length===1 && test(x[0], y[0]) ? [x[0], y[0]] : null; };
    const typo = (a, b) => {   // jedna litera więcej, mniej, inna albo dwie zamienione miejscami
      if(a===b || Math.abs(a.length-b.length)>1 || Math.max(a.length, b.length)<4) return false; let i = 0; while(i<a.length && a[i]===b[i]) i++; let j = 0; while(j<Math.min(a.length, b.length)-i && a[a.length-1-j]===b[b.length-1-j]) j++;
      const p = a.slice(i, a.length-j), q = b.slice(i, b.length-j); return (p.length<=1 && q.length<=1) || (p.length===2 && q.length===2 && p[0]===q[1] && p[1]===q[0]); };
    const part = (a, b) => {   // krótszy zapis mieści się w dłuższym i ma w sobie imię oraz kawałek nazwiska
      if(a.length===b.length) return false; const [s, l] = a.length<b.length ? [a, b] : [b, a]; if(s.length<2 || l.length-s.length>3) return false;
      const left = [...l]; let short = 0; for(const t of s){ let j = left.indexOf(t); if(j<0 && !short){ j = left.findIndex(x => kin(x, t)); if(j>=0) short++; } if(j<0) return false; left.splice(j, 1); }
      const isName = t => names.has(t) || t===l[0] || t===s[0]; return s.some(isName) && s.some(t => t.length>2 && !LINKS.has(t) && !names.has(t) && t!==l[0]) || (s.length===2 && s===b && s.every(t => t.length>2)); };
    const compare = (q, f) => {
      if(q.length<2 || f.length<2) return 0; if(bag(q)===bag(f)) return 100; if(swap(q, f, kin)) return 90; if(part(q, f)) return 80;
      const initial = swap(q, f, (a, b) => a[0]===b[0] && (a===q[0] || a===q[q.length-1]) && b===f[0]);   // Adam i Arek przy tym samym nazwisku, także samo „A.”
      return initial || swap(q, f, (a, b) => typo(a, b) && !(names.has(a) && names.has(b))) ? 60 : 0; };
    const WHY = { 100:'same', 90:'short', 80:'part', 60:'close' };

    /* ── osoby z list i profili portalu ── */
    const people = new Map(), partials = new Map(), byWord = new Map(), exact = new Map();
    const learn = (p, name) => { const w = words(name); if(!w.length || p.spell.has(bag(w))) return; p.spell.add(bag(w)); p.forms.push(name); p.words.push(w); if(w.length>1){ exact.set(bag(w), p); w.forEach(t => { if(!byWord.has(t)) byWord.set(t, new Set()); byWord.get(t).add(p); }); } };
    const person = (k, name, main) => { const p = { key:k, name, main, forms:[], words:[], spell:new Set(), country:'', flag:'', kinds:[], photo:'', focus:'', note:'', social:{}, venues:new Map(), hasProfile:false, rows:[] }; people.set(k, p); return p; };
    const venueOf = (id, v={}) => { const o = places.get(id) || {}; return { id:id || null, name:o.name || v.name || '', city:o.city || v.city || '', flag:o.flag || v.flag || '' }; };
    const addVenue = (p, id, v) => { const x = venueOf(id, v), k = x.id || norm(x.name); if(x.name && !p.venues.has(k)) p.venues.set(k, x); };
    const KIND = { saunamistrzowie:'saunamistrz', sedziowie:'sedzia', szkoleniowcy:'szkoleniowiec' };
    const listed = (name, x) => { const k = key(name), P = PROFILES[name] || {}, p = people.get(k) || exact.get(bag(words(name))) || person(k, P.displayName || name, name); p.hasProfile = true; [name, P.displayName, ...(P.aliases||[]), ...((x||{}).aka||[])].forEach(n => n && learn(p, n)); return p; };
    Object.entries(PROFILES).forEach(([name, P]) => { if(P.demo===true || made(name)) return; const p = listed(name); ['fb', 'ig', 'www'].forEach(k => { const u = (P.social||{})[k]; if(/^https?:\/\//.test(u||'')) p.social[k] = u; }); (P.venues||[]).forEach(v => { if(v.status!=='unsure') addVenue(p, v.id, v); }); });
    Object.entries(KIND).forEach(([list, kind]) => (LISTS[list]||[]).forEach(x => {
      if(!x || x.demo===true || made(x.name)) return; const p = listed(x.name, x); if(!p.kinds.includes(kind)) p.kinds.push(kind);
      ['country', 'flag', 'photo'].forEach(f => { if(!p[f] && x[f]) p[f] = x[f]; }); if(!p.focus && x.photo===p.photo && x.focus) p.focus = x.focus; if(!p.note) p.note = x.note || x.badge || '';
      [...(x.venues||[]), ...((JUDGES[x.name]||{}).venues||[])].forEach(v => { if(v && v.id && v.status!=='unsure') addVenue(p, v.id, v); }); }));

    /* ── zapisy z wydarzeń, wyników i grafików ── */
    const near = name => { const w = words(name), seen = new Set(); w.forEach(t => { (byWord.get(t)||[]).forEach(p => seen.add(p)); }); return [...seen]; };
    const rate = (w, p) => Math.max(0, ...p.words.map(f => compare(w, f)));
    const raw = [], see = (name, role, where, row) => { if(name && typeof name==='string' && name.trim() && !made(name)) raw.push({ name:name.trim(), role:role||'', where, row }); };
    EVENTS.filter(isReal).forEach(e => (e.masters||[]).forEach(m => { if(!m || m.guest || m.byCal) return;
      const v = e.venue || {}, place = venueOf(e.objId, v), teach = e.type==='szkolenie' && /^prowadz/i.test(m.role||'');
      see(m.name, m.role, { id:e.objId || slug(v.name||'') || 'event-'+e.id, place }, { group:teach ? 'trainings' : 'events', lead:/^(prowadz|rezydent)/i.test(m.role||'') && !!e.objId,
        id:`event:${e.id}`, text:e.title, date:e.start, end:e.end || e.start, role:m.role || '', place, href:hrefOf(e), source:srcOf(e, TOURS.find(t => t.id===e.tournament)) }); }));
    function hrefOf(e){ const t = e.type==='turniej' && (TOURS.find(x => x.id===e.tournament) || TOURS.find(x => (x.stages||[]).some(s => (s.entries||[]).some(n => n.event===e.id)))); return t ? `tournaments.html?t=${t.id}` : `calendar.html?event=${e.id}`; }
    TOURS.filter(isReal).forEach(t => (t.archive||[]).forEach(a => (a.cats || [{ label:'', podium:a.podium||[] }]).forEach(c => (c.podium||[]).forEach(p => {
      see(p.name, '', { id:t.id, place:{ id:null, name:t.name, city:a.city||'', flag:p.flag||'' } }, { group:'results', id:`result:${t.id}:${a.year}:${slug(c.label||'')||'wynik'}`, text:`${p.place}. miejsce: ${t.name} ${a.year}${c.label ? `, ${c.label.toLowerCase()}` : ''}`,
        date:a.date || String(a.year||''), year:a.year, rank:p.place, category:c.label || '', country:p.country||'', flag:p.flag||'', href:`tournaments.html?t=${t.id}`, source:srcOf(p, a, t) }); }))));
    Object.entries(PLANS).forEach(([vid, plan]) => { const id = Number(vid), place = venueOf(id), day = (n, date, source) => see(n, '', { id, place }, { group:'duties', id:`duty:${id}`, day:date, place, href:`object.html?id=${id}`, source });
      const who = plan.who; if(who && who.demo!==true) Object.entries(who.days||{}).forEach(([date, x]) => new Set([...(x.d||[]), x.lead, ...(x.rows||[]).flatMap(r => r.m||[]), ...(x.at||[]).flatMap(r => r[2]||[])]).forEach(n => day(n, date, srcOf(who, plan))));
      (plan.special||[]).forEach(s => { if(s && s.demo!==true && s.date) new Set([...(s.duty||[]), ...(s.rows||[]).flatMap(r => r.m||[])]).forEach(n => day(n, s.date, srcOf(s, plan))); }); });

    /* najpierw osoby, od pełnych imion: „Tomek Kostek” dołącza do „Tomasz Kostek”, a nie odwrotnie */
    const rank = r => (words(r.name).some(full) ? 0 : 1), solo = [];
    const sure = new Set([...people.values()].filter(p => p.venues.size));   // obiekty z profilu ktoś już sprawdził, grafik ich nie zmienia
    raw.forEach(r => { if(isTeam(r.name, r.role)) loose(r, `team:${slug(r.name)}`, true); else if(isPartial(r.name)) loose(r, `${slug(r.name)}@${r.where.id}`, false); else solo.push(r); });
    solo.sort((a, b) => rank(a)-rank(b) || a.name.localeCompare(b.name, 'pl')).forEach(r => {
      const w = words(r.name); let p = exact.get(bag(w)) || people.get(key(r.name)); if(!p) p = near(r.name).find(x => rate(w, x)>=90) || null; if(!p) p = person(key(r.name), r.name, r.name);
      learn(p, r.name); p.rows.push(r.row); if(!sure.has(p) && (r.row.lead || r.row.group==='duties')) addVenue(p, r.where.id, r.where.place); if(!p.country && r.row.country){ p.country = r.row.country; p.flag = r.row.flag; } });
    function loose(r, k, team){ let p = partials.get(k); if(!p){ p = { key:k, name:r.name, main:r.name, forms:[r.name], words:[words(r.name)], country:'', flag:'', kinds:[], photo:'', focus:'', note:'', social:{}, venues:new Map(), hasProfile:false, partial:true, team, tag:slug(r.name), rows:[] }; partials.set(k, p); }
      p.rows.push(r.row); if(!team || r.row.lead) addVenue(p, places.has(r.where.id) ? r.where.id : null, r.where.place); }
    return { key, people, partials, near, rate, WHY, names, kin, exact };
  }

  /* ── odpowiedzi ── */
  const card = p => ({ key:p.key, name:p.name, portalName:p.main, country:p.country, flag:p.flag, kinds:[...p.kinds], venues:[...p.venues.values()].map(v => ({ ...v })), photo:p.photo, focus:p.focus, note:p.note, social:{ ...p.social }, hasProfile:p.hasProfile, partial:!!p.partial, team:!!p.team, forms:[...p.forms] });
  const pick = k => ix && (ix.people.get(k) || ix.partials.get(k) || [...ix.people.values()].find(p => p.forms.some(n => ix.key(n)===k)) || null);
  const key = name => (ix ? ix.key(name||'') : slug(name||''));

  function find(name){
    const w = words(name); if(!ix || w.length<2 || isTeam(String(name).replace(/,/g, ' '))) return [];
    /* literówka w nazwisku zmienia słowo, dlatego przy braku trafień po słowach patrzymy też na resztę */
    return [...ix.people.values()].map(p => ({ p, s:ix.rate(w, p) })).filter(x => x.s>=60).sort((a, b) => b.s-a.s || b.p.hasProfile-a.p.hasProfile || a.p.name.localeCompare(b.p.name, 'pl')).slice(0, 3)
      .map(({ p, s }) => ({ ...card(p), score:s, why:ix.WHY[s] }));
  }

  function search(text){
    const q = norm(text), T = q ? q.split(' ') : []; if(!ix || q.replace(/ /g, '').length<3) return [];
    const same = (t, w) => w.startsWith(t) || ix.kin(t, w), out = [];
    for(const p of [...ix.people.values(), ...ix.partials.values()]){
      const own = [...new Set(p.forms.flatMap(n => norm(n).split(' ')))], where = p.partial ? [...p.venues.values()].flatMap(v => norm(`${v.name} ${v.city}`).split(' ')) : [];
      const hit = T.map(t => (own.some(w => same(t, w)) ? 2 : where.some(w => w.startsWith(t)) ? 1 : 0)); if(hit.includes(0) || !hit.includes(2)) continue;
      out.push({ p, a:p.forms.some(n => bag(words(n))===bag(T)) ? 0 : 1, b:p.hasProfile ? 0 : !p.partial ? 1 : p.team ? 3 : 2 });
    }
    return out.sort((x, y) => x.a-y.a || x.b-y.b || x.p.name.localeCompare(y.p.name, 'pl') || x.p.key.localeCompare(y.p.key)).slice(0, 10).map(x => card(x.p));
  }

  function facts(k){
    const F = { events:[], results:[], duties:[], venues:[], trainings:[] }, p = pick(k); if(!p) return F;
    const tag = p.partial ? `~${p.tag}` : '', got = new Set(), duty = new Map(), work = new Map(), byDate = (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    const name = v => [v.name, v.city && !norm(v.name).includes(norm(v.city)) ? v.city : ''].filter(Boolean).join(', ');
    for(const { group, lead, day, ...r } of p.rows){
      const job = (group==='duties' || lead) && r.place && r.place.id; if(job && !work.has(job)) work.set(job, { id:`venue:${job}${tag}`, text:name(r.place), date:'', place:{ ...r.place }, href:`object.html?id=${job}`, source:r.source });
      if(group==='duties'){ const d = duty.get(r.id) || { ...r, id:r.id+tag, days:[] }; if(!d.days.includes(day)) d.days.push(day); duty.set(r.id, d); continue; }
      const id = r.id+tag; if(got.has(id)) continue; got.add(id); F[group].push({ ...r, ...(r.place ? { place:{ ...r.place } } : {}), id });
    }
    duty.forEach(d => { d.days.sort(); F.duties.push({ ...d, text:`Dyżury w grafiku: ${name(d.place)}`, date:d.days[0], end:d.days[d.days.length-1] }); });
    F.venues = [...work.values()].sort((a, b) => a.text.localeCompare(b.text, 'pl')); ['events', 'duties', 'trainings'].forEach(g => F[g].sort(byDate)); F.results.sort((a, b) => (b.year||0)-(a.year||0) || a.id.localeCompare(b.id));
    return F;
  }

  const list = m => (ix ? [...ix[m].values()].map(card) : []);
  /* adresy w danych portalu są względne wobec folderu ze stronami; poza nim (np. strona próbna) liczymy je od strony głównej makiety */
  const PAGES = (() => { const here = new URL('.', D.baseURI), up = here.pathname.replace(/[^/]+\/$/, ''); return up===ROOT.pathname && !/\/(data|assets|tools|research)\/$/.test(here.pathname) ? here : new URL('new/', ROOT); })();
  const url = p => (p ? new URL(p, PAGES).href : '');

  W.AWPersonMatch = { ready, key, find, search, facts, card:k => { const p = pick(k); return p ? card(p) : null; }, people:() => list('people'), partials:() => list('partials'), url, norm, missing };
})();
