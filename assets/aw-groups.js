/* aufguss.world — moduł Grupy (new/groups.html, group.html). Wspólne pomocniki i stan lokalny.
   Ładowany po ../assets/aw.js i ../data/groups-data.js. Stan prototypu w localStorage (klucze aw-groups-*):
   członkostwo, założone grupy, zmiany właściciela (opis, zasady, moderatorzy), powiadomienia per kanał, wyciszenia, przeczytane kanały, nowe wątki i odpowiedzi,
   zmiany statusu na giełdzie, zgłoszenia treści, rola demonstracyjna. Docelowo wszystko z backendu.
   Właściciel (isOwner): zalogowany saunamistrz, obiekt albo organizator, do którego należy grupa, i osoba, która założyła ją w tej
   przeglądarce. Zawsze należy do swojej grupy i ma rolę „owner”. Zależy od konta z auth.js, dlatego strony rysują grupy ponownie
   po zdarzeniach document 'aufguss:session' i 'aw:mine' (wiadomo już, kim jest prawdziwe konto). */
(function(){
  'use strict';
  const W = window, A = W.AW;
  const BASE = W.AUFGUSS_GROUPS || [];
  const DEMO_MEMBER = W.AUFGUSS_GROUPS_DEMO_MEMBER || [];
  const TEMPLATES = W.AUFGUSS_GROUP_TEMPLATES || [];
  const EVENTS = W.AUFGUSS_EVENTS || [];
  const esc = A.esc;

  /* ── localStorage ── */
  const LS = {
    get(k, d){ try{ const v = localStorage.getItem(k); const x = v==null ? null : JSON.parse(v); return x==null ? d : x; }catch(e){ return d; } },
    set(k, v){ try{ const x = JSON.stringify(v); localStorage.setItem(k, x); return localStorage.getItem(k)===x; }catch(e){ return false; } },
  };
  const K = { joined:'aw-groups-joined', created:'aw-groups-created', notif:'aw-groups-notif', muted:'aw-groups-muted',
    read:'aw-groups-read', posts:'aw-groups-posts', reports:'aw-groups-reports', role:'aw-groups-role', edits:'aw-groups-edits' };

  /* ── Ikony (obrys 1.5 px, siatka 24) ── */
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const BELL = '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>';
  const ICO = {
    announce: P('<path d="M4 10v4h3l6.5 4.5v-13L7 10z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>'),
    forum: P('<path d="M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z"/><path d="M8 9.5h8M8 12.5h5"/>'),
    question: P('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.7a2.4 2.4 0 1 1 3.7 2c-.9.6-1.3 1-1.3 1.9"/><path d="M12 16.4v.1"/>'),
    tickets: P('<path d="M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3z"/><path d="M14.5 8.5v1.5M14.5 11.5v1M14.5 14v1.5"/>'),
    photos: P('<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8.5 8"/>'),
    all: P(BELL),
    mine: P('<circle cx="12" cy="12" r="3.3"/><path d="M15.3 12v1.4a2.4 2.4 0 0 0 4.8 0V12a8.1 8.1 0 1 0-3.3 6.5"/>'),
    daily: P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    weekly: A.ICON.calendar,
    none: P(BELL + '<path d="M4 4l16 16"/>'),
    pin: P('<path d="M9 4.5h6M10 4.5v5l-3 3.5h10l-3-3.5v-5M12 13v6.5"/>'),
    lock: P('<rect x="5.5" y="10.5" width="13" height="9" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    report: P('<path d="M5.5 20.5v-16M5.5 4.5h11l-2 4 2 4h-11"/>'),
    check: P('<path d="M4.5 12.5l5 5 10-11"/>'),
    clock: P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    dash: P('<path d="M6 12h12"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'),
    mute: P('<path d="M4 10v4h3l6.5 4.5v-13L7 10z"/><path d="M16.5 9.5l4 5M20.5 9.5l-4 5"/>'),
    unmute: P('<path d="M4 10v4h3l6.5 4.5v-13L7 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
    edit: P('<path d="M5 19h3.5L19 8.5 15.5 5 5 15.5z"/><path d="M13 7.5l3.5 3.5"/>'),
    group: P('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c0-3.5 2.9-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 14.3c2.1.6 3.5 2.3 3.5 5.2"/>'),
  };

  /* ── Słowniki ── */
  const OWNER_TYPES = [
    ['obiekt','Obiekt'], ['saunamistrz','Saunamistrz'], ['turniej','Organizator turnieju'], ['szkolenie','Organizator szkolenia'], ['spolecznosc','Społeczność'],
  ];
  const ownerTypeLabel = k => (OWNER_TYPES.find(x=>x[0]===k)||[,''])[1];
  const NOTIF = [
    { k:'all', t:'Wszystko', d:'Każdy nowy wątek i każda odpowiedź w kanale.' },
    { k:'mine', t:'Moje wątki i wzmianki', d:'Tylko odpowiedzi w wątkach, w których piszesz, i wzmianki @.' },
    { k:'daily', t:'Skrót dzienny', d:'Jedna wiadomość wieczorem z nowościami z kanału.' },
    { k:'weekly', t:'Skrót tygodniowy', d:'Jedno podsumowanie w poniedziałek rano.' },
    { k:'none', t:'Nic', d:'Bez powiadomień. Zaglądasz, kiedy chcesz.' },
  ];
  const notifInfo = k => NOTIF.find(n=>n.k===k) || NOTIF[4];
  const STATUS = [
    { k:'aktualne', t:'Aktualne', ico:'check' }, { k:'zarezerwowane', t:'Zarezerwowane', ico:'clock' }, { k:'nieaktualne', t:'Nieaktualne', ico:'dash' },
  ];
  const statusInfo = k => STATUS.find(s=>s.k===k) || STATUS[0];
  const KIND_LABEL = { announce:'kanał ogłoszeń', forum:'forum wątków', tickets:'giełda', photos:'galeria zdjęć' };
  // domyślne ustawienia demonstracyjnego konta (grupy, do których „należy" zalogowany)
  const DEMO_NOTIF = { 'saunowy-staw':{ ogloszenia:'all', gielda:'daily', wydarzenia:'mine' }, 'akademia-saunamistrza':{ ogloszenia:'all', pytania:'mine' } };
  const ME = 'Ty';

  const pl = (n, one, few, many) => {
    const a = Math.abs(n), d = a%10, h = a%100;
    if(a===1) return one;
    if(d>=2 && d<=4 && !(h>=12 && h<=14)) return few;
    return many;
  };
  const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ── Czas („dziś" = dzień demonstracyjny portalu) ── */
  const TODAY = A.todayISO();
  const YDAY = A.addDays(TODAY, -1);
  const MON = ['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
  function nowStamp(){ const d = new Date(); return `${TODAY}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }
  function relTime(iso){
    if(!iso) return '';
    const [d, t=''] = iso.split('T'); const hm = t.slice(0,5);
    if(d===TODAY) return `dziś, ${hm}`;
    if(d===YDAY) return `wczoraj, ${hm}`;
    const [y,m,dd] = d.split('-').map(Number);
    return `${dd} ${MON[m-1]}${y!==Number(TODAY.slice(0,4))?` ${y}`:''}${hm && d>=A.addDays(TODAY,-6)?`, ${hm}`:''}`;
  }
  const timeTag = iso => `<time datetime="${esc(iso)}">${relTime(iso)}</time>`;

  /* ── Grupy ── */
  const obj = x => x && typeof x==='object' && !Array.isArray(x) ? x : {};
  const created = () => { const l = LS.get(K.created, []); return Array.isArray(l) ? A.tidy(l.filter(g => g && g.id && g.owner)) : []; };
  const edits = () => A.tidy(obj(LS.get(K.edits, {})));                                  // zmiany zapisane przez właściciela
  const allGroups = () => { const E = edits(); return [...BASE, ...created()].map(g => E[g.id] ? { ...g, ...E[g.id] } : g); };
  function saveEdits(id, patch){ const E = edits(); E[id] = { ...obj(E[id]), ...patch }; return LS.set(K.edits, E); }
  const getGroup = id => allGroups().find(g=>g.id===id) || null;
  const channelsOf = g => (g.categories||[]).flatMap(c=>c.channels);
  const ownerName = g => g.owner.display || (g.ownerType==='saunamistrz' && A.shownName ? A.shownName(g.owner.name) : g.owner.name);
  function ownerHref(g){
    if(g.ownerType==='obiekt') return A.objectHref(g.owner.name, g.owner.objectId);
    if(g.ownerType==='saunamistrz') return A.masterHref(g.owner.name);
    return A.safeUrl(g.owner.href);
  }
  const PEOPLE = new Map(A.allPeople().map(p=>[p.name, p]));
  const personHref = name => { const p = PEOPLE.get(name); return p ? (p.href || A.masterHref(name)) : ''; };

  /* ── Członkostwo i rola ── */
  const viewer = () => { const Au = W.AufgussAuth; return Au && Au.isLoggedIn() ? Au.current() : null; };
  function isOwner(g){
    if(!g) return false; const u = viewer(), key = A.account.key(u);
    if(g.createdByMe) return !g.by || g.by===key;
    return !!u && (g.ownerType==='obiekt' ? !!g.owner.objectId && g.owner.objectId===A.account.venue(u) : A.mine.owns(g.owner.name));   // prawdziwe konto: tylko potwierdzona osoba, sama zgodna nazwa nic nie daje
  }
  const owned = () => allGroups().filter(isOwner);
  /* Grupy z data/groups-data.js są przykładowe: podpis „Przykład” w nagłówku grupy, na liście grup, we wspólnym bloku i przy wątkach.
     Grupa założona w portalu i wpisy dodane przez użytkownika (id od „l-”) podpisu nie mają. */
  const isSample = g => !!g && BASE.some(x => x.id===g.id) && (!!g.sample || A.isDemo(g));
  const sampleTag = (g, t) => isSample(g) && !(t && String(t.id||'').startsWith('l-')) ? A.demoTag() : '';
  const SAMPLE_BY = { obiekt:'obiektu', saunamistrz:'saunamistrza', turniej:'organizatora', szkolenie:'organizatora', spolecznosc:'prawdziwych osób' };
  const sampleNote = g => isSample(g) ? `Grupa jest przykładowa. Wpisy pokazują, jak będzie działać, i nie pochodzą od ${SAMPLE_BY[g.ownerType]||'prawdziwych osób'}.` : '';
  const meAs = g => isOwner(g) ? [ownerName(g), g.flag || 'pl'] : [ME, 'pl'];     // właściciel pisze pod nazwą, pod którą prowadzi grupę
  const isMe = (g, a) => a[0]===ME || (isOwner(g) && (a[0]===ownerName(g) || a[0]===g.owner.name));
  const joined = () => { const l = LS.get(K.joined, null); return Array.isArray(l) ? l : signed() ? DEMO_MEMBER.slice() : []; };   // przykładowe członkostwo ma tylko konto, gość bez konta do niczego nie należy
  const isMember = id => joined().includes(id) || isOwner(getGroup(id));
  function join(id, prefs){
    const j = joined(); if(!j.includes(id)) j.push(id); LS.set(K.joined, j);
    if(prefs){ const all = LS.get(K.notif, {}); all[id] = prefs; LS.set(K.notif, all); }
  }
  function leave(id){ LS.set(K.joined, joined().filter(x=>x!==id)); }
  function role(g){
    if(isOwner(g)) return 'owner';
    if(!isMember(g.id)) return 'guest';
    return obj(LS.get(K.role, {}))[g.id] || 'member';
  }
  function setRole(id, r){ const all = LS.get(K.role, {}); all[id] = r; LS.set(K.role, all); }
  const canAnnounce = g => ['owner','mod'].includes(role(g));

  /* ── Powiadomienia per kanał ── */
  function defaultPrefs(g){
    const o = {}; channelsOf(g).forEach(c=>{ o[c.id] = c.kind==='announce' ? 'all' : 'none'; }); return o;
  }
  function prefs(g){
    const saved = LS.get(K.notif, {})[g.id];
    return Object.assign(defaultPrefs(g), DEMO_NOTIF[g.id] && !saved ? DEMO_NOTIF[g.id] : {}, saved || {});
  }
  function setPref(g, cid, level){ const all = LS.get(K.notif, {}); all[g.id] = Object.assign(prefs(g), { [cid]:level }); LS.set(K.notif, all); }
  const isMuted = (g, cid) => !!(LS.get(K.muted, {})[g.id]||{})[cid];
  function setMuted(g, cid, on){ const all = LS.get(K.muted, {}); all[g.id] = all[g.id] || {}; if(on) all[g.id][cid] = true; else delete all[g.id][cid]; LS.set(K.muted, all); }

  /* ── Nieprzeczytane ── */
  const isRead = (g, cid) => !!(LS.get(K.read, {})[g.id]||{})[cid];
  function markRead(g, cid){ const all = LS.get(K.read, {}); all[g.id] = all[g.id] || {}; all[g.id][cid] = true; LS.set(K.read, all); }
  const unread = (g, c) => (isMember(g.id) && !isMuted(g, c.id) && !isRead(g, c.id)) ? (c.unread||0) : 0;
  const unreadTotal = g => channelsOf(g).reduce((s,c)=>s+unread(g,c), 0);

  /* ── Treści lokalne (nowe wątki, odpowiedzi, status giełdy) ── */
  const store = () => LS.get(K.posts, {});
  function local(gid){ const s = store(); return s[gid] || { threads:{}, replies:{}, status:{} }; }
  function saveLocal(gid, data){ const s = store(); s[gid] = data; return LS.set(K.posts, s); }   // false: pamięć przeglądarki pełna albo wyłączona
  function threadsOf(g, c){
    const loc = local(g.id);
    const list = [...(loc.threads[c.id]||[]), ...(c.threads||[])].map(t=>{
      const replies = [...(t.replies||[]), ...(loc.replies[t.id]||[])];
      const ticket = t.ticket ? Object.assign({}, t.ticket, loc.status[t.id] ? { status:loc.status[t.id] } : {}) : null;
      const last = replies.length ? replies[replies.length-1].at : t.at;
      return Object.assign({}, t, { replies, ticket, last });
    });
    return list.sort((a,b)=> (b.pinned?1:0)-(a.pinned?1:0) || b.last.localeCompare(a.last));
  }
  function addThread(g, c, t){ const loc = local(g.id); loc.threads[c.id] = [t, ...(loc.threads[c.id]||[])]; return saveLocal(g.id, loc); }
  function addReply(g, tid, r){ const loc = local(g.id); loc.replies[tid] = [...(loc.replies[tid]||[]), r]; return saveLocal(g.id, loc); }
  function setStatus(g, tid, st){ const loc = local(g.id); loc.status[tid] = st; saveLocal(g.id, loc); }
  function photosOf(g, c){ return (c.photos||[]).filter(p => A.safePic(p.src)); }
  const lastActive = g => {
    let best = g.lastActive || g.created || '';
    const loc = local(g.id);
    Object.values(loc.threads).flat().forEach(t=>{ if(t.at>best) best = t.at; });
    Object.values(loc.replies).flat().forEach(r=>{ if(r.at>best) best = r.at; });
    return best;
  };

  /* ── Zgłoszenia ── */
  const reports = () => LS.get(K.reports, []);
  const isReported = key => reports().some(r=>r.key===key);
  function report(key, reason, note){ const r = reports(); r.push({ key, reason, note, at:nowStamp() }); LS.set(K.reports, r); }

  /* ── Zakładanie grupy ── */
  const slug = s => A.norm(s).replace(/\s+/g,'-').slice(0,40) || 'grupa';
  function createGroup(f){
    const tpl = TEMPLATES.find(t=>t.id===f.template) || TEMPLATES[0];
    const id = `${slug(f.name)}-${Date.now().toString(36).slice(-4)}`;
    const now = nowStamp();
    const owner = { name:f.ownerName };
    let country = 'Polska', flag = 'pl';
    if(f.ownerType==='obiekt' && f.object){ owner.objectId = f.object.id; owner.name = f.object.name; owner.display = f.ownerName; country = f.object.country || country; flag = f.object.flag || flag; }
    if(f.ownerType==='saunamistrz'){ const p = PEOPLE.get(f.ownerName); if(p){ country = p.country; flag = p.flag; } }
    if(f.ownerType==='turniej'){ const tr = (W.AUFGUSS_TOURNAMENTS||[]).find(x=>x.name===f.ownerName); owner.href = tr ? `tournaments.html?t=${tr.id}` : 'tournaments.html'; if(tr){ country = tr.host.country; flag = tr.host.flag; } }
    if(f.ownerType==='szkolenie'){ const ev = EVENTS.find(e=>e.type==='szkolenie' && e.title===f.ownerName); owner.href = ev ? `calendar.html?event=${ev.id}` : ''; if(ev){ country = ev.venue.country; flag = ev.venue.flag; } }
    if(f.ownerType==='spolecznosc'){ const h = personHref(f.ownerName); if(h) owner.href = h; }
    const g = {
      id, name:f.name, ownerType:f.ownerType, owner, country, flag, members:1, created:TODAY, lastActive:now, createdByMe:true, by:A.account.key(viewer()),
      desc: f.desc || 'Nowa grupa. Opis uzupełnisz w ustawieniach grupy.',
      rules: ['Piszemy w kanale, do którego temat pasuje.', 'Szanujemy się nawzajem. Spam i reklamy usuwamy.'],
      moderators: [],
      categories: tpl.categories.map(([name, chs])=>({ name, channels: chs.map(([cid, cname, kind])=>({
        id:cid, name:cname, kind, desc:'', threads: kind==='photos' ? undefined : [], photos: kind==='photos' ? [] : undefined,
      })) })),
    };
    const ann = channelsOf(g).find(c=>c.kind==='announce');
    if(ann) ann.threads.push({ id:`${id}-w`, pinned:true, title:`Witamy w grupie ${f.name}`, a:[ownerName({ owner }), flag], at:now,
      body:'Grupa jest gotowa. Członkowie po dołączeniu dostają powiadomienia tylko z tego kanału, pozostałe kanały włączają sami.', replies:[] });
    const list = created(); list.push(g); if(!LS.set(K.created, list)) return null;   // pamięć przeglądarki pełna albo wyłączona
    join(id, defaultPrefs(g));
    return g;
  }

  /* ── HTML: autor, treść, tabliczki ── */
  function authorRole(g, name){
    if(name===ME) return role(g)==='owner' ? 'Właściciel' : role(g)==='mod' ? 'Moderator' : '';
    if(name===ownerName(g) || name===g.owner.name) return g.ownerType==='obiekt' ? 'Obiekt' : 'Właściciel';
    if((g.moderators||[]).some(m=>m[0]===name)) return 'Moderator';
    return '';
  }
  function authorHTML(g, a, opts={}){
    const [name, fl] = a;
    let href = '';
    if(name!==ME){
      if(name===ownerName(g) || name===g.owner.name) href = ownerHref(g);
      if(!href) href = personHref(name);
    }
    const r = authorRole(g, name);
    const nm = (href && !opts.plain) ? `<a class="gr-who__nm" href="${href}">${esc(name)}</a>` : `<span class="gr-who__nm">${esc(name)}</span>`;
    return `<span class="gr-who">${A.flag(fl, '')}${nm}${r?`<span class="gr-role">${esc(r)}</span>`:''}</span>`;
  }
  function bodyHTML(text){
    return String(text||'').split(/\n{2,}/).map(par=>{
      let h = esc(par).replace(/\n/g,'<br>');
      h = h.replace(/@([A-ZĄĆĘŁŃÓŚŹŻ][\p{L}]+(?: [A-ZĄĆĘŁŃÓŚŹŻ][\p{L}]+)?)/gu, (m, n)=>{
        const href = personHref(n);
        return href ? `<a class="aw-link" href="${href}">@${n}</a>` : `<strong>@${n}</strong>`;
      });
      return `<p>${h}</p>`;
    }).join('');
  }
  // etykieta „nowe" zależna od rodzaju kanału
  const newLabel = (kind, n) => kind==='photos' ? pl(n,'nowe zdjęcie','nowe zdjęcia','nowych zdjęć')
    : kind==='tickets' ? pl(n,'nowe ogłoszenie','nowe ogłoszenia','nowych ogłoszeń') : pl(n,'nowy wątek','nowe wątki','nowych wątków');
  const countPlate = (n, cls='') => `<span class="aw-plate aw-plate--count ${cls}" aria-hidden="true">${num(n)}</span>`;

  /* ── Wspólny blok grupy (karta obiektu, profil saunamistrza, kalendarz, blog) ──
     Jedno źródło wyglądu: zmiana tutaj i w .aw-grpc (aw.css) działa we wszystkich widokach. */
  function findFor(ctx){
    return allGroups().filter(g => (ctx.objectId && g.ownerType==='obiekt' && g.owner.objectId===ctx.objectId)
      || (ctx.master && g.ownerType==='saunamistrz' && g.owner.name===ctx.master)
      || (ctx.href && g.owner.href===ctx.href));
  }
  /* Gość bez konta nie ma przykładowego członkostwa ani nieprzeczytanych wpisów; jeśli sam dołączył w tej przeglądarce, widzi je normalnie.
     Skrypt konta wczytuje się na końcu strony, dlatego do tego czasu patrzymy na zapisaną sesję, a potem odświeżamy blok (niżej). */
  const signed = () => { if(W.AufgussAuth) return W.AufgussAuth.isLoggedIn(); const s = obj(LS.get('aufguss_session', {})); return !!s.persona && s.persona!=='guest'; };
  const shownMember = g => isMember(g.id) && (isOwner(g) || signed() || LS.get(K.joined, null)!==null);
  ['aufguss:session', 'aw:mine'].forEach(n => document.addEventListener(n, () => document.querySelectorAll('.aw-grpc[data-grpc]').forEach(el => {
    const g = getGroup(el.dataset.grpc); if(!g) return; const d = document.createElement('div'); d.innerHTML = promo(g, JSON.parse(el.dataset.opts||'{}'));
    if(d.firstElementChild.innerHTML!==el.innerHTML) el.innerHTML = d.firstElementChild.innerHTML;
  })));
  const PROMO_LABEL = { obiekt:'Grupa sympatyków obiektu', saunamistrz:'Grupa saunamistrza', turniej:'Grupa turnieju', szkolenie:'Grupa szkolenia', spolecznosc:'Grupa społeczności' };
  const KIND_ICO = { announce:'announce', tickets:'tickets', photos:'photos' };
  const chanIcon = c => ICO[KIND_ICO[c.kind] || (/^pytani/i.test(c.name||c.id) ? 'question' : /^wydarzeni/i.test(c.name||c.id) ? 'weekly' : 'forum')];
  /* zdanie o kanałach: tylko te rodzaje, które grupa naprawdę ma */
  function kindsText(chans){
    const W1 = { announce:'ogłoszenia', forum:'rozmowy', tickets:'giełda biletów', photos:'zdjęcia' }, L = Object.keys(W1).filter(k => chans.some(c => c.kind===k)).map(k => W1[k]);
    if(L.length<2) return 'Powiadomienia ustawiasz osobno dla każdego kanału.'; const t = `${L.slice(0, -1).join(', ')} i ${L[L.length-1]}`;
    return `${t[0].toUpperCase()}${t.slice(1)} są w osobnych kanałach. Powiadomienia ustawiasz osobno dla każdego.`;
  }
  const bit = (s, n) => { const t = String(s||'').replace(/\s+/g, ' ').trim(); return t.length<=n ? t : `${t.slice(0, n).replace(/\s+\S*$/, '')}…`; };
  function talkHtml({ t, c }, href){
    const say = (a, body, cls) => `<span class="aw-grpc__say${cls}"><span class="who">${esc(a[0])}</span><span class="tx">${esc(bit(body, 150))}</span></span>`, r = t.replies[t.replies.length-1], n = t.replies.length;
    return `<a class="aw-grpc__talk" href="${href}&amp;c=${encodeURIComponent(c.id)}&amp;t=${encodeURIComponent(t.id)}"><span class="tt">${esc(t.title)}</span>${say(t.a, t.body, '')}${r ? say(r.a, r.body, ' is-re') : ''}<span class="cm">${esc(c.name)}, ${n ? `${n} ${pl(n,'odpowiedź','odpowiedzi','odpowiedzi')}, ` : ''}${relTime(t.last)}</span></a>`;
  }
  /* uczestnicy rozmów, inicjałami: bez właściciela, redakcji portalu i osób, które mają w portalu profil (nikogo prawdziwego nie podstawiamy) */
  function facesHtml(g, all){
    const skip = new Set([ME, ownerName(g), g.owner.name, 'Redakcja aufguss.world']), L = [...new Set(all.flatMap(({ t }) => [t.a, ...t.replies.map(r => r.a)]).map(a => a[0]))].filter(n => !skip.has(n) && !personHref(n)).slice(0, 5);
    return L.length>1 ? `<span class="aw-grpc__faces" aria-hidden="true">${L.map(n => `<span title="${esc(n)}">${esc(A.initials ? A.initials(n) : n[0])}</span>`).join('')}</span>` : '';
  }
  /* ostatnie zdjęcia z kanału „Zdjęcia”; od dwóch, bo jedno wygląda jak pomyłka */
  function shotsHtml(g, chans, href){
    const c = chans.find(x => x.kind==='photos'), L = c ? photosOf(g, c).slice(0, 4) : []; if(L.length<2) return '';
    return `<a class="aw-grpc__shots is-${L.length}" href="${href}&amp;c=${encodeURIComponent(c.id)}" aria-label="Kanał ${esc(c.name)}: ostatnie zdjęcia uczestników">${L.map(p => `<img src="${esc(p.src)}" alt="" title="${esc(p.cap||'')}" loading="lazy" decoding="async">`).join('')}</a>`;
  }
  function promo(g, opts={}){
    if(!g) return '';
    const mine = isOwner(g), member = shownMember(g), chans = channelsOf(g), href = `group.html?g=${encodeURIComponent(g.id)}`;
    /* fragmenty ostatnich rozmów: pytanie i najświeższa odpowiedź; gdy nikt jeszcze nie odpowiedział, ostatni wpis. Karta obiektu i profil pokazują dwie */
    const full = !opts.compact && opts.channels && chans.length>0, all = opts.compact ? [] : chans.flatMap(c => threadsOf(g, c).map(t => ({ t, c }))).sort((a,b) => b.t.last.localeCompare(a.t.last));
    const best = x => x.c.kind==='forum' && x.t.replies.length ? 0 : x.t.replies.length ? 1 : 2, talks = all.slice().sort((a, b) => best(a)-best(b)).slice(0, full ? 2 : 1);
    const hid = esc(`grpc-${g.id}-${opts.idSuffix||'x'}`);
    const H = opts.h || 'h2';
    const top = `<p class="aw-grpc__k">${ICO.group}<span>${esc(mine ? 'Twoja grupa' : opts.label || PROMO_LABEL[g.ownerType] || 'Grupa')}</span>${sampleTag(g)}</p>
      <${H} class="aw-grpc__name" id="${hid}"><a href="${href}">${esc(g.name)}</a></${H}>
      <div class="aw-grpc__meta">${full ? facesHtml(g, all) : ''}<span class="aw-plate aw-plate--count">${num(g.members)}</span><span>${pl(g.members,'członek','członków','członków')}${full ? '' : `, ${chans.length} ${pl(chans.length,'kanał','kanały','kanałów')}`}. Ostatnio: ${relTime(lastActive(g))}</span></div>
      ${g.desc ? `<p class="aw-grpc__desc">${esc(g.desc)}</p>` : ''}`;
    const say = talks.length ? `<p class="aw-grpc__h3">${talks.length>1 ? 'Ostatnie rozmowy' : 'Ostatnia rozmowa'}</p>${talks.map(x => talkHtml(x, href)).join('')}` : '';
    const acts = `<div class="aw-grpc__acts">${mine
        ? `<a class="aw-btn" href="${href}">Otwórz grupę</a><a class="aw-btn aw-btn--secondary" href="${href}&amp;new=1">${ICO.plus}<span>Nowe ogłoszenie</span></a><a class="aw-btn aw-btn--secondary" href="${href}&amp;manage=1">Zarządzaj grupą</a>`
        : member
        ? `<a class="aw-btn" href="${href}">Otwórz grupę</a>${unreadTotal(g)
            ? `<span class="aw-grpc__new"><span class="aw-grpbadge" aria-hidden="true">${num(unreadTotal(g))}</span>${pl(unreadTotal(g),'nieprzeczytany wpis','nieprzeczytane wpisy','nieprzeczytanych wpisów')} w niewyciszonych kanałach</span>`
            : `<span class="aw-grpc__in">${ICO.check}Należysz do grupy, wszystko przeczytane</span>`}`
        : `<a class="aw-btn" href="${href}&amp;join=1">${ICO.plus}<span>Dołącz do grupy</span></a><a class="aw-btn aw-btn--secondary" href="${href}">Zobacz rozmowy</a>`}</div>`;
    /* pełny blok: grupa i jej zdjęcia obok dwóch rozmów, pod przyciskami kanały jako rząd etykiet. Bez listy kanałów: jeden słupek ze zdaniem o tym, co jest w środku */
    const body = full
      ? `<div class="aw-grpc__cols"><div>${top}${shotsHtml(g, chans, href)}${acts}
      <ul class="aw-grpc__chips" aria-label="Kanały grupy">${chans.map(c => `<li><a href="${href}&amp;c=${encodeURIComponent(c.id)}">${chanIcon(c)}<span>${esc(c.name)}</span></a></li>`).join('')}</ul></div>${say ? `<div class="aw-grpc__say2">${say}</div>` : ''}</div>`
      : `${top}${say}${acts}${member ? '' : `<p class="aw-grpc__why">${kindsText(chans)}</p>`}`;
    return `<section class="aw-grpc${opts.compact?' aw-grpc--compact':''}${full ? ' aw-grpc--full' : ''}"${opts.id?` id="${opts.id}"`:''} data-grpc="${esc(g.id)}" data-opts="${esc(JSON.stringify(opts))}" aria-labelledby="${hid}">${body}</section>`;
  }

  /* Przycisk w nagłówku karty/profilu prowadzący do bloku grupy (#grupa): liczba członków, a dla członka nieprzeczytane */
  function headerBtn(g, label){
    if(!g) return '';
    const mine = isOwner(g), member = shownMember(g), n = member ? unreadTotal(g) : 0;
    const badge = n ? `<span class="aw-grpbadge">${num(n)}</span><span class="aw-sr"> ${pl(n,'nieprzeczytany wpis','nieprzeczytane wpisy','nieprzeczytanych wpisów')}</span>`
      : member ? `<span class="aw-grpbtn__k">Należysz</span>`
      : `<span class="aw-grpbtn__k">${num(g.members)}<span class="aw-sr"> ${pl(g.members,'członek','członków','członków')}</span></span>`;
    return `<a class="aw-btn aw-btn--secondary aw-grpbtn" href="#grupa">${ICO.group}<span>${esc(mine ? 'Twoja grupa' : label || PROMO_LABEL[g.ownerType] || 'Grupa')}</span>${mine && !n ? '' : badge}</a>`;
  }

  /* Gdy grupy nie ma: jedno zdanie zamiast pustej sekcji (karta obiektu, profil saunamistrza) */
  const NONE = { obiekt:'Obiekt nie prowadzi jeszcze grupy.', saunamistrz:'Ta osoba nie prowadzi jeszcze grupy.' };
  const none = type => `<p class="aw-grpnone">${ICO.group}<span><strong>${NONE[type] || 'Nie ma tu jeszcze grupy.'}</strong> Kiedy powstanie, znajdziesz tu ogłoszenia, pytania i rozmowy gości. <a class="aw-link" href="groups.html">Do czego służą grupy</a></span></p>`;

  W.AWG = {
    findFor, promo, none, headerBtn, kindsText, chanIcon,
    LS, K, ICO, OWNER_TYPES, ownerTypeLabel, NOTIF, notifInfo, STATUS, statusInfo, KIND_LABEL, TEMPLATES, ME,
    pl, num, TODAY, relTime, timeTag, nowStamp,
    allGroups, getGroup, channelsOf, ownerName, ownerHref, personHref, PEOPLE,
    viewer, isOwner, owned, meAs, isMe, saveEdits, isSample, sampleTag, sampleNote,
    joined, isMember, join, leave, role, setRole, canAnnounce,
    defaultPrefs, prefs, setPref, isMuted, setMuted,
    isRead, markRead, unread, unreadTotal,
    threadsOf, addThread, addReply, setStatus, photosOf, lastActive,
    reports, isReported, report, createGroup,
    authorHTML, bodyHTML, countPlate, newLabel,
  };
})();
