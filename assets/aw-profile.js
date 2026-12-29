/* aufguss.world: profil saunamistrza i jego szkolenia (window.AWProfile).
   Ładować po data/people-data.js, assets/aw-events.js i assets/aw.js; używają go account.html (formularze) i saunamaster.html (profil publiczny).

   Profil. Jedno źródło treści: window.AUFGUSS_PROFILES (data/people-data.js) z naniesionymi zmianami właściciela konta, które zapisuje
   AW.account (localStorage 'aw-accounts-local'). Konto i profil czytają to samo:
     AWProfile.of(nazwa)            → { …pola profilu, name, bio, quote, style, aromas, photo, social:{fb,ig,www} }
     AWProfile.of(nazwa, zmiany)    → to samo z podanymi zmianami zamiast zapisu z przeglądarki;  AWProfile.fromCard(karta z bazy) → takie zmiany
     AWProfile.paragraphs(tekst)    → akapity (rozdzielone pustą linią)
     AWProfile.socialUrl(rodzaj, x) → { url } albo { msg }; strona główna serwisu to nie jest adres konta
     AWProfile.photoFrom(plik, { max, info }) → Promise z pomniejszonym zdjęciem (data URL), mieści się w pamięci przeglądarki; info:true oddaje { src, w, h, natural }
     AWProfile.keyOf(tekst)         → klucz osoby dla każdej znanej pisowni nazwiska (aliases), np. „Róbert Židek” → 'Robert Zídek'
     AWProfile.firstScreen(X)       → 'A' szeroki kadr, 'B' portret, 'C' samo nazwisko

   Styl i aromaty. Listy do wyboru: data/saunamaster-lists.js. Kolejność czytania: nowy zapis właściciela (pusta lista = wyczyścił), jego stary tekst,
   dane portalu, stary tekst z danych portalu.
     AWProfile.stylesOf(nazwa) → [{ id, name, desc, own, photo, favorite }]      AWProfile.aromasOf(nazwa) → [{ name, scent, desc, favorite, productId }]
     AWProfile.parse(tekst, 'styles'|'scents')                                    zdanie z przecinkami → pozycje z listy albo własne nazwy
     AWProfile.scentProduct(aromat) → { p, by:'owner'|'portal' } | null           produkt wybrał właściciel albo portal dobrał go po zapachu (tylko prawdziwe)
     AWProfile.partnerOf(nazwa, produkt) → współpraca z marką tego produktu | null      AWProfile.partnerLabel(współpraca) → „Współpraca reklamowa z marką …”
   Kalendarz. AWProfile.publicHtml(nazwa) → blok „Poza seansami” z wpisami, które osoba upubliczniła; AWProfile.agenda(nazwa) → wszystkie terminy osoby [{ e, kind:'wystep'|'turniej'|'szkolenie', role }] po kolei
   Osiągnięcia. AWProfile.awards(nazwa) → nagrody bez miejsca; AWProfile.topPlaces(nazwa, ile międzynarodowych, ile krajowych) → najważniejsze miejsca z latami
     AWProfile.ranked(nazwa, wyniki) → kolejność na liście: wynik z nagłówka profilu, potem międzynarodowe, krajowe i dalsze miejsca; AWProfile.shortOf(wynik) → krótka nazwa turnieju
   Tekst. AWProfile.tie(element) → „w”, „a”, „do” i inne krótkie słowa nie zostają na końcu wiersza, także w treści dorysowanej później

   Obserwowani. Jedna lista dla konta i przycisku „Obserwuj” na profilu (localStorage 'aw-saved'):
     AWProfile.saved.read() / write(lista) / has('mst', nazwa) / toggle('mst', nazwa) → { on, ok }
   Wyniki. AWProfile.results(nazwa) → miejsca z archiwum turniejów (także drużynowe) i osiągnięcia z profilu, od najnowszych; demo: turniej przykładowy

   Szkolenia. Szkolenie to zwykłe wydarzenie z kalendarza: type:'szkolenie' w AUFGUSS_EVENTS, a dodane i zmienione na koncie zapisuje
   AWEvents.save ('aw-events-local'). Dzięki temu kalendarz, karta obiektu, profil i konto mają jedną listę.
     training:{ level, price, currency, seats, left, signup:{ kind:'url'|'contact', value } }   zapisy poza portalem
     training:{ level } + tickets:{ portal:true, types:[{n,p}], left, limit }                    zapisy i płatność w portalu
     training:{ …jak wyżej, signup:{ kind:'portal' }, consent:'pending'|'no', consentAt }        saunamistrz chce sprzedawać w portalu. Miejsca sprzedaje obiekt,
                                                                                                 więc bilety (tickets) powstają dopiero po jego zgodzie
     cancelled:true + tytuł „Odwołane: …”                                                        termin odwołany (widać go wszędzie)
     AWProfile.trainings(nazwa)     → lista terminów prowadzonych przez tę osobę, od najbliższego
     AWProfile.trainRow(e, akcje)   → wiersz terminu w koncie (styl .aw-train w aw.css)
     AWProfile.trainBar(e, bezZapisów) → pasek pod wierszem kalendarza: cena, miejsca, poziom i zapisy (styl .aw-tbar)
     AWProfile.ticketBar(e, bezZakupu) → taki sam pasek przy wydarzeniu z biletami w portalu: „Kup bilet od …” i kończące się miejsca
     AWProfile.saveTraining(dane, u, id?), cancelTraining(id), restoreTraining(id), removeTraining(id) → { ok }
     AWProfile.asking(id obiektu)   → szkolenia, które czekają na zgodę tego obiektu
     AWProfile.consentTraining(id, zgoda) → { ok }: decyzja obiektu (sekcja „Panel obiektu” na koncie); zgoda uruchamia sprzedaż */
(function(){
  'use strict';
  const W = window, A = W.AW, E = W.AWEvents, esc = A.esc;
  const EVENTS = W.AUFGUSS_EVENTS || [], BASE = W.AUFGUSS_PROFILES || {};

  /* Profile piszą ludzie: adresy czyścimy raz, zanim ktokolwiek je weźmie. Zmiany z konta czyści AW.account */
  Object.keys(BASE).forEach(n => { BASE[n] = A.tidy(BASE[n]); });

  /* ═════════ profil ═════════ */
  const TEXT = ['bio','quote','style','aromas'], isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const LISTS = W.AUFGUSS_LISTS || { styles:[], scents:[] };
  /* klucz osoby: dokładny zapis, a potem każda znana pisownia (bez znaków diakrytycznych i z aliases) */
  function keyOf(name){
    const t = String(name||'').trim(); if(BASE[t] || !t) return t; const n = A.norm(t);
    const hit = Object.keys(BASE).find(k => [k, BASE[k].displayName, ...(BASE[k].aliases||[])].some(x => x && A.norm(x)===n)); if(hit) return hit;
    const p = A.allPeople().find(x => x.name===t) || A.allPeople().find(x => A.norm(x.name)===n); return p ? p.name : t;
  }
  const asPhoto = (v, w) => { const p = typeof v==='string' ? { src:v } : isObj(v) && v.src ? { ...v } : null, at = s => (!s || /^(https?:|data:|blob:|\/|\.\.\/)/.test(s) ? s : '../'+s); return p && { ...p, src:at(p.src), srcS:at(p.srcS||p.src), w:p.w||w, h:p.h||Math.round(w*.5) }; };   // ścieżki w bazie są od katalogu głównego
  /* karta osoby z bazy (0017) → pola tego formularza i tego profilu; pole, którego w karcie nie ma, zostaje jak w danych portalu */
  const fromCard = c => Object.fromEntries(Object.entries({ name:c.name, bio:c.bio, quote:c.quote, social:c.social, styles:c.styles, aromaList:c.aromaList, partnerships:c.partnerships, photo:c.photo===undefined ? undefined : (asPhoto(c.photo, 800)||{}).src||'', cover:c.cover===undefined ? undefined : c.cover ? asPhoto(c.cover, 1600) : null }).filter(([, v]) => v!==undefined).map(([k, v]) => [k, v===null && k!=='cover' ? (['styles', 'aromaList', 'partnerships'].includes(k) ? [] : k==='social' ? {} : '') : v]));
  function of(name, own){
    const b = BASE[name] || {}, r = own || A.account.byName(name), out = { ...b, name:r.name && r.name!==name ? r.name : b.displayName || name, photo:r.photo || '', social:{ ...(b.social||{}), ...(r.social||{}) }, edited:!!r.base };
    TEXT.forEach(k => { out[k] = r[k]!=null ? r[k] : b[k] || ''; });
    const byId = id => (b.photos||[]).find(p => p.id===id) || null;
    out.photos = b.photos || [];
    out.coverPhoto = isObj(r.cover) && r.cover.src ? { ...r.cover, own:true } : r.cover===null ? null : byId(b.cover);       // null = właściciel zdjął szerokie zdjęcie
    out.portraitPhoto = r.photo ? { src:r.photo, own:true, focus:'50% 25%' } : byId(b.portrait);
    out.styles = stylesOf(name, own); out.aromaList = aromasOf(name, own); out.partnerships = Array.isArray(r.partnerships) ? r.partnerships : b.partnerships || [];
    out.quoteSrc = r.quote!=null && r.quote!==b.quote ? null : isObj(b.quoteSrc) ? b.quoteSrc : null;                        // własny cytat nie ma źródła z sieci
    return out;
  }
  const baseCover = name => { const b = BASE[name] || {}; return (b.photos||[]).find(p => p.id===b.cover) || null; };       // szerokie zdjęcie z danych portalu, także gdy właściciel je zdjął
  /* 'A' szeroki kadr (od 1400 px, co najmniej 4:3), 'B' portret, 'C' samo nazwisko */
  const firstScreen = X => X.coverPhoto && X.coverPhoto.w>=1400 && X.coverPhoto.w/X.coverPhoto.h>=1.33 ? 'A' : X.portraitPhoto || X.fallbackPhoto ? 'B' : 'C';

  /* ═════════ styl i aromaty ═════════ */
  const inList = (kind, t) => { const n = A.norm(t); return (LISTS[kind]||[]).find(x => x.id===t || A.norm(x.name)===n || (x.alias||[]).some(a => A.norm(a)===n)) || null; };
  const parse = (text, kind) => String(text||'').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(t => { const x = inList(kind, t); return kind==='styles' ? (x ? { id:x.id } : { name:t }) : { name:t, ...(x ? { scent:x.id } : {}) }; });
  const pick = (name, list, text, kind, own) => { const r = own || A.account.byName(name), b = BASE[name] || {}; return Array.isArray(r[list]) ? r[list] : r[text]!=null ? parse(r[text], kind) : Array.isArray(b[list]) ? b[list] : parse(b[text], kind); };
  const stylesOf = (name, own) => pick(name, 'styles', 'style', 'styles', own).filter(isObj).map(s => {
    const L = s.id ? (LISTS.styles||[]).find(x => x.id===s.id) : null, base = ((BASE[name]||{}).styles||[]).find(x => s.id && x.id===s.id);   // zdjęcie stylu zostaje, gdy właściciel zmieni opis
    return { ...s, name:s.name || (L ? L.name : ''), own:!!s.desc, desc:s.desc || (L ? L.desc : ''), photo:s.photo || (base ? base.photo : '') || '' };
  }).filter(s => s.name);
  const aromasOf = (name, own) => pick(name, 'aromaList', 'aromas', 'scents', own).filter(a => isObj(a) && a.name);
  const styleName = id => ((LISTS.styles||[]).find(x => x.id===id) || {}).name || '';
  function scentProduct(a){
    const S = W.AWShop; if(!S) return null; const own = a.productId ? S.product(a.productId) : null; if(own) return { p:own, by:'owner' };
    const p = a.scent && S.PRODUCTS.find(x => x.real && (x.scents||[]).includes(a.scent)); return p ? { p, by:'portal' } : null;
  }
  function partnerOf(name, p){
    const S = W.AWShop, s = p && S ? S.sellerOf(p) : null; if(!p) return null; const same = (a, b) => !!a && !!b && A.norm(a)===A.norm(b);
    return of(name).partnerships.find(x => (x.productIds||[]).includes(p.id) || (s && (x.brandId===s.id || same(x.brand, s.name)))) || null;
  }
  const partnerLabel = x => `${x.paid===true ? 'Współpraca reklamowa' : 'Współpraca'} z marką ${x.brand}`;                              // pieniądze albo produkty: zawsze „reklamowa”
  const paragraphs = t => String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  /* Krótkie spójniki i przyimki nie zostają na końcu wiersza: w tekstach pod elementem root dostają twardą spację, także w tym, co strona dorysuje później */
  const SHORTW = /(^|[\s\u00a0(„])(a|i|o|u|w|z|do|na|od|po|za|ze|we|ku|że|bo) (?=\S)/gi;
  function tie(root){
    const no = 'script,style,textarea,input,select,option,[contenteditable]', bind = s => s.replace(SHORTW, '$1$2\u00a0').replace(SHORTW, '$1$2\u00a0').replace(/Aufguss Trainer/g, 'Aufguss\u00a0Trainer').replace(/Sauna & Spa/g, 'Sauna\u00a0&\u00a0Spa');   // drugi raz: „a w tym”
    const text = n => { const s = n.nodeValue; if(s.length<4 || (n.parentElement && n.parentElement.closest(no))) return; const t = bind(s); if(t!==s) n.nodeValue = t; };
    const walk = el => { if(el.nodeType===3) return text(el); if(el.nodeType!==1) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while((n = w.nextNode())) text(n); };
    walk(root); new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(walk))).observe(root, { childList:true, subtree:true });
  }
  const SOC = { fb:{ name:'Facebooka', hosts:/(^|\.)(facebook\.com|fb\.com)$/i, ph:'facebook.com/twoj.profil' }, ig:{ name:'Instagrama', hosts:/(^|\.)instagram\.com$/i, ph:'instagram.com/twoj.profil' }, www:{ name:'strony', hosts:/\.[a-z]{2,}$/i, ph:'twojastrona.pl' } };
  function socialUrl(kind, value){
    const S = SOC[kind]; let v = String(value||'').trim(); if(!v) return { url:'' };
    if(kind==='ig' && /^@?[a-z0-9._]{2,30}$/i.test(v) && !/\.(com|pl)$/i.test(v)) v = 'instagram.com/' + v.replace('@','');
    const bad = { msg:`Wpisz pełny adres ${S.name}, np. ${S.ph}.` }; let u;
    try{ u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://'+v); }catch(e){ return bad; }
    if(!/^https?:$/.test(u.protocol) || u.username || !S.hosts.test(u.hostname)) return bad;
    if(kind!=='www' && u.pathname.replace(/\//g,'').length<2 && !u.search) return { msg:`To strona główna serwisu. Wpisz adres swojego konta, np. ${S.ph}.` };
    u.protocol = 'https:'; return { url:u.href };
  }
  /* zdjęcie z telefonu ma kilka megabajtów, a przeglądarka mieści około pięciu na cały portal: zapisujemy pomniejszone */
  function photoFrom(file, opts={}){
    return new Promise((res, rej)=>{
      if(!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return rej(new Error('Wybierz zdjęcie w formacie JPG, PNG albo WebP.'));
      if(file.size > 20e6) return rej(new Error('Zdjęcie jest za duże. Wybierz plik do 20 MB.'));
      const img = new Image(), url = URL.createObjectURL(file);
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Nie udało się odczytać tego pliku. Wybierz inne zdjęcie.')); };
      img.onload = () => {
        const k = Math.min(1, (opts.max||800)/Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth*k)); c.height = Math.max(1, Math.round(img.naturalHeight*k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        try{ const src = c.toDataURL('image/jpeg', opts.max>800 ? .78 : .82); res(opts.info ? { src, w:c.width, h:c.height, natural:{ w:img.naturalWidth, h:img.naturalHeight } } : src); }catch(e){ rej(new Error('Nie udało się przygotować zdjęcia. Wybierz inne.')); }
      };
      img.src = url;
    });
  }

  /* ═════════ obserwowani ═════════ */
  const { saved, btn:followBtn } = W.AWFollow;   // assets/aw-follow.js: ta sama lista na każdej stronie

  /* ═════════ wyniki ═════════ */
  function results(name){
    /* ten sam turniej, rok i tryb (solo albo drużyna) to jeden wynik; dwie konkurencje w jednym roku rozróżnia catKey.
       Wpis z profilu, który jest już w archiwum, dokłada do niego szczegóły: seans, z kim, punkty, źródło.
       notMine: wyniki, o których właściciel profilu powiedział „to nie ja” (numery jak w aw-person-match.js) */
    const b = BASE[name] || {}, mine = new Set([name, b.displayName, ...(b.aliases||[])].filter(Boolean)), skip = new Set((b.notMine||[]).filter(x => String(x).startsWith('result:'))), slug = (A.mine||{}).slug || A.norm, scopeOf = id => ((W.AUFGUSS_TOURNAMENTS||[]).find(t => t.id===id) || {}).scope || '';
    const L = [], seen = new Map(), put = (r, team) => {
      const k = `${r.tId || r.title}|${r.year}|${team ? 1 : 0}|${r.catKey||''}`, was = seen.get(k);
      if(was){ ['show','with','points','src','cat','scope'].forEach(f => { if((was[f]==null || was[f]==='') && r[f]!=null) was[f] = r[f]; }); return; }
      if(r.place==null) return; const x = { ...r, team:!!team, scope:r.scope || scopeOf(r.tId) }; seen.set(k, x); L.push(x);
    };
    (W.AUFGUSS_TOURNAMENTS||[]).forEach(t => (t.archive||[]).forEach(ed => {
      (ed.cats && ed.cats.length ? ed.cats : [{ podium:ed.podium||[] }]).forEach(c => { if(skip.size && skip.has(`result:${t.id}:${ed.year}:${slug(c.label)||'wynik'}`)) return; (c.podium||[]).forEach(p => {   // w drużynie kilka nazwisk: „A, B i C”
        const names = String(p.name||'').split(/, | i /); if(!names.some(n => mine.has(n))) return; const team = names.length>1;
        put({ year:ed.year, title:t.name, tId:t.id, cat:team ? 'drużyna' : '', sub:ed.city || '', place:p.place, ...(team ? { with:names.filter(n => !mine.has(n)).join(', ') } : {}), points:p.points, demo:A.isDemo(t), ...(team ? {} : { country:p.country, flag:p.flag }) }, team);
      }); });
    }));
    (b.extraResults||[]).filter(r => !r.award && !(r.tId && !L.some(x => x.tId===r.tId && x.year===r.year) && [...skip].some(id => id.startsWith(`result:${r.tId}:${r.year}:`)))).forEach(r => put({ ...r, title:r.title || ((W.AUFGUSS_TOURNAMENTS||[]).find(t => t.id===r.tId) || {}).name || '' }, !!r.team));
    return L.map(r => ({ ...r, title:FULL[r.tId] && r.title===nameOf(r.tId) ? FULL[r.tId] : r.title, cat:r.cat || (r.tId==='aufguss-wm' ? 'solo' : '') })).sort((a, b)=>b.year-a.year || a.place-b.place);
  }
  const nameOf = id => ((W.AUFGUSS_TOURNAMENTS||[]).find(t => t.id===id) || {}).name || '';
  /* ranga zawodów w nazwie: The Battle of Gladiators wszędzie nazywa się tak samo */
  const FULL = { 'battle-of-gladiators':'Mistrzostwa świata The Battle of Gladiators' };
  /* krótkie nazwy na tabliczki lat; wynik z własnym tytułem ma ją w danych (short) */
  const SHORT = { 'battle-of-gladiators':'Gladiators', 'aufguss-wm':'Aufguss WM', 'mp-pts-classic':'PTS Classic', 'deutsche-meisterschaft':'Mistrz. Niemiec', 'mistrzostwa-czech':'Mistrz. Czech', 'puchar-polski-aufguss':'Puchar PTS', 'nocne-mistrzostwa-slaska':'Mistrz. Śląska',
    'dutch-aufguss-open':'Mistrz. Holandii', 'turniej-trzech-saun':'Trzy Sauny', 'mp-aufguss-wm':'MP Aufguss WM', 'modern-classic-cup':'Modern Classic', 'masters-freestyle-aufguss':'Masters Freestyle',
    'The Battle of Gladiators: Mistrzostwa Polski':'MP Gladiators', 'The Battle of Gladiators: Mistrzostwa Polski, kwalifikacje':'Kwalifikacje MP', 'The Battle of Gladiators: play-offy':'Gladiators play-offy', 'The Towel Masters Show':'Towel Masters', 'Mistrzostwa Polski Freestyle':'MP Freestyle', 'Mistrzostwa Słowacji Aufguss':'Mistrz. Słowacji', 'Masters Freestyle Aufguss':'Masters Freestyle' };   // klucz to id turnieju albo pełny tytuł wyniku
  const shortOf = r => r.short || SHORT[r.title] || SHORT[r.tId] || r.title;
  /* Kolejność osiągnięć: najpierw wynik z nagłówka profilu (title), potem podium zawodów międzynarodowych, krajowych i pozostałych, a dalsze miejsca na końcu.
     Pozycja to jeden wynik (year) albo ten sam turniej z kilku lat (years) */
  function ranked(name, L){
    const T = A.norm((BASE[name]||{}).title||''), ys = g => g.years || [g.year], tier = g => g.place>3 ? 4 : { miedzynarodowe:1, krajowe:2 }[g.scope] || 3;
    const pin = (BASE[name]||{}).titleResult, pinned = g => pin && g.tId===pin.tId && g.title===(FULL[pin.tId] || nameOf(pin.tId)) && !!(g.team || g.cat==='drużyna')===!!pin.team && ys(g).includes(pin.year);   // titleResult: tytuł profilu skraca nazwę turnieju
    const hits = g => { if(pinned(g)) return 9; const t = A.norm(nameOf(g.tId) || g.title); return g.place<=3 && t && T.includes(t) ? ys(g).filter(y => T.includes(String(y))).length : 0; };
    const S = L.slice().sort((a, b)=>tier(a)-tier(b) || a.place-b.place || ys(b).length-ys(a).length || Math.max(...ys(b))-Math.max(...ys(a)));
    const top = S.filter(hits).sort((a, b)=>hits(b)-hits(a))[0]; return top ? [top, ...S.filter(g => g!==top)] : S;
  }
  const awards = name => ((BASE[name]||{}).extraResults||[]).filter(r => r.award).sort((a, b)=>(b.year||0)-(a.year||0));
  /* najważniejsze miejsca na podium: ten sam turniej i konkurencja razem, z latami, w kolejności ranked(). Najwyżej world międzynarodowych i home krajowych,
     żeby krajowe nie zniknęły za międzynarodowymi. Wynik bez publicznego źródła (unsure) nie trafia między najważniejsze */
  function topPlaces(name, world=3, home=2){
    const G = new Map();
    results(name).filter(r => !r.demo && !r.unsure).forEach(r => { const k = `${r.title}|${r.team ? 'drużyna' : r.cat}`, g = G.get(k); if(!g) G.set(k, { title:r.title, tId:r.tId, cat:r.team ? 'drużyna' : r.cat, scope:r.scope, place:r.place, years:[r.year] }); else if(r.place<g.place){ g.place = r.place; g.years = [r.year]; } else if(r.place===g.place && !g.years.includes(r.year)) g.years.push(r.year); });
    const L = ranked(name, [...G.values()].filter(g => g.place<=3)), intl = g => g.scope==='miedzynarodowe', W3 = L.filter(intl).slice(0, world), H2 = L.filter(g => !intl(g)).slice(0, Math.max(home, world - W3.length));
    const also = g => ((BASE[name]||{}).titleAlso||[]).some(t => t.tId===g.tId && !!t.team===(g.cat==='drużyna') && g.years.includes(t.year));   // titleAlso: wyniki, które stoją na liście mimo limitu
    L.forEach(g => g.years.sort((a, b)=>a-b)); return L.filter(g => W3.includes(g) || H2.includes(g) || also(g));
  }

  /* ═════════ kalendarz osoby ═════════ */
  function agenda(name){
    const seen = new Set();
    return EVENTS.filter(e => { const m = (e.masters||[]).find(x => x.name===name && !x.guest); if(!m || seen.has(String(e.id))) return false; seen.add(String(e.id)); return true; })   // guest: obiekt dopisał, osoba nie potwierdziła
      .sort((a, b)=>a.start.localeCompare(b.start) || String(a.time||'').localeCompare(String(b.time||'')))
      .map(e => ({ e, kind:e.type==='turniej' ? 'turniej' : e.type==='szkolenie' ? 'szkolenie' : 'wystep', role:(e.masters.find(x => x.name===name)||{}).role || '', when:(e.masters.find(x => x.name===name)||{}).when || '' }));   // when: własny dzień i godzina w wielodniowych zawodach
  }

  /* wpisy, które osoba sama upubliczniła w „Mój kalendarz”: jako gość, zawodnik albo uczestnik, i jej własne wpisy; osobno od występów */
  const ASWHO = { guest:'jako gość', start:'startuje', learn:'bierze udział' };
  function publicHtml(name){
    const M = W.AWMyCal, t = A.todayISO(), L = M ? M.publicOf(name).filter(x => x.end>=t && !x.cancelled) : []; if(!L.length) return '';
    return `<div class="mc-pub"><h3>Poza seansami</h3><ul>${L.map(x => `<li><span class="mc-pub__d">${esc(A.dateLong(x.start, x.end))}${x.time ? `, ${esc(x.time)}` : ''}</span><span>${x.eventId!=null ? `<a class="mc-pub__t" href="calendar.html?event=${esc(x.eventId)}">${esc(x.title)}</a>` : `<b class="mc-pub__t">${esc(x.title)}</b>`}<span class="mc-pub__p">${esc([x.place, ASWHO[x.as]].filter(Boolean).join(', '))}</span></span></li>`).join('')}</ul></div>`;
  }

  /* ═════════ szkolenia ═════════ */
  const LEVELS = ['Każdy poziom','Podstawowy','Średnio zaawansowany','Zaawansowany','Turniejowy'];
  const OFF = 'Odwołane: ';
  const cleanTitle = e => String(e.title||'').replace(OFF, '');
  const leads = (e, name) => (e.masters||[]).some(m => m.name===name && !m.guest && /^prowadz/i.test(m.role||''));
  const trainings = name => EVENTS.filter(e => e.type==='szkolenie' && leads(e, name)).sort((a, b)=>a.start.localeCompare(b.start) || String(a.time||'').localeCompare(String(b.time||'')));
  const CUR = { PLN:'zł', EUR:'€', CZK:'Kč', CHF:'CHF', GBP:'£' };
  const curOf = country => ({ Polska:'PLN', Czechy:'CZK', Szwajcaria:'CHF', 'Wielka Brytania':'GBP' })[country] || 'EUR';
  const money = (n, cur) => W.AWMoney ? W.AWMoney.fmt(n, cur) : `${Number(n).toLocaleString('pl-PL')} ${CUR[cur]||cur}`;
  function info(e){
    const T = e.training || {}, K = e.tickets || {}, portal = !!(K.portal && (K.types||[]).length), cur = K.currency || T.currency || curOf((e.venue||{}).country);
    const price = portal ? Math.min(...K.types.map(t=>Number(t.p))) : T.price, seats = portal ? K.limit : T.seats, left = portal ? K.left : T.left, S = T.signup || {};
    const past = A.isPast(e), out = left!=null && left<=0;
    const ask = !portal && S.kind==='portal' ? (T.consent==='no' ? 'no' : 'pending') : '';          // sprzedaż w portalu bez zgody obiektu
    let signup = null;
    if(!e.cancelled && !past){
      if(portal) signup = out ? null : { href:`ticket.html?event=${encodeURIComponent(e.id)}`, label:'Zapisz się', note:'' };
      else if(S.kind==='url' && S.value) signup = { href:S.value, label:e.signupState==='full' ? 'Lista oczekujących' : 'Zapisz się', ext:true, note:'Na stronie organizatora' };   // komplet: organizator prowadzi listę rezerwową
      else if(S.kind==='contact' && S.value) signup = /@/.test(S.value) ? { href:`mailto:${S.value}?subject=${encodeURIComponent('Szkolenie: '+cleanTitle(e))}`, label:'Napisz e-mail', note:S.value } : { href:`tel:${S.value.replace(/[^\d+]/g,'')}`, label:'Zadzwoń', note:S.value };
    }
    return { level:T.level||'', price, cur, priceText:price===0 ? 'Bezpłatne' : price!=null && isFinite(price) ? money(price, cur) : '', priceNote:price==null ? String(T.priceNote || '').replace(/^Cena po kontakcie z organizatorem$/, 'Cena u organizatora') : '', with:T.with || '', seats, left, out, past, portal, ask, signup, seatsText:left!=null && seats ? `Wolne miejsca: ${Math.max(0, left)} z ${seats}` : '' };
  }
  const levelText = l => !l ? '' : l==='Każdy poziom' ? 'Dla każdego poziomu' : `Poziom ${l.toLowerCase()}`;
  function trainRow(e, acts=''){
    const x = info(e), v = e.venue || {}, t = cleanTitle(e), hour = !e.time ? '' : e.endTime && e.endTime!==e.time ? `${e.time}–${e.endTime}` : `od ${e.time}`;
    const wait = !x.ask ? '' : `<span class="aw-train__n">${x.ask==='pending' ? 'Zapisy w portalu: czeka na zgodę obiektu' : acts ? 'Obiekt nie zgodził się na sprzedaż w portalu. Wybierz „Zmień” i podaj inny sposób zapisów.' : 'Zapisy jeszcze nie ruszyły'}</span>`;
    const cta = e.cancelled ? '<span class="aw-train__off">Odwołane</span>' : x.past ? '<span class="aw-train__n">Zakończone</span>' : x.out ? '<span class="aw-train__off">Brak miejsc</span>'
      : acts ? wait : x.signup ? `<a class="aw-btn aw-btn--sm" href="${esc(x.signup.href)}"${x.signup.ext ? ' target="_blank" rel="noopener"' : ''}>${x.signup.label}<span class="aw-sr">: ${esc(t)}${x.signup.ext ? ' (nowa karta)' : ''}</span></a>${x.signup.note ? `<span class="aw-train__n">${esc(x.signup.note)}</span>` : ''}`
      : `${wait}<a class="aw-btn aw-btn--secondary aw-btn--sm" href="calendar.html?event=${encodeURIComponent(e.id)}">Szczegóły<span class="aw-sr">: ${esc(t)}</span></a>`;
    return `<li class="aw-train${e.cancelled || x.past ? ' is-off' : ''}" data-tr="${esc(e.id)}">
      ${A.datePlate(e)}
      <div class="aw-train__b">
        <h3 class="aw-train__t"><a href="calendar.html?event=${encodeURIComponent(e.id)}">${esc(t)}</a>${A.isDemo(e) ? ` ${A.demoTag()}` : ''}</h3>
        <p class="aw-train__m"><span>${esc([A.dateLong(e.start, e.end), hour].filter(Boolean).join(', '))}</span></p>
        <p class="aw-train__m">${A.flag(v.flag, '')}${v.free ? `<span class="aw-train__v">${esc(v.name)}</span>` : `<a href="${A.objectHref(v.name, e.objId)}">${esc(v.name)}</a>`}${v.city ? `<span>${esc(v.city)}</span>` : ''}</p>
        ${x.with ? `<p class="aw-train__m"><span>Razem z: ${esc(x.with)}</span></p>` : ''}
        ${x.level ? `<p class="aw-train__m"><span>${esc(levelText(x.level))}</span></p>` : ''}
        ${e.desc ? `<p class="aw-train__d">${esc(e.desc)}</p>` : ''}
      </div>
      <div class="aw-train__s">${x.priceText ? `<span class="aw-plate aw-plate--price">${esc(x.priceText)}</span>` : x.priceNote && !e.cancelled && !x.past ? `<span class="aw-train__n">${esc(x.priceNote)}</span>` : ''}${x.seatsText && !e.cancelled && !x.past ? `<span class="aw-train__n">${x.seatsText}</span>` : ''}${cta}</div>
      ${acts ? `<div class="aw-train__a">${acts}</div>` : ''}
    </li>`;
  }
  /* pasek pod wierszem wydarzenia z biletami w portalu; przycisk stoi tam, gdzie „Zapisz się” przy szkoleniu */
  function ticketBar(e, quiet){
    const K = e.tickets || {}, min = Math.min(...(K.types||[]).map(t => Number(t.p))); if(!K.portal || e.cancelled || A.isPast(e) || !isFinite(min)) return '';
    const n = K.left, out = n!=null && n<=0, left = n!=null && n>0 && n<=10 ? `${A.plural(n, 'Został', 'Zostały', 'Zostało')} ${n} ${A.plural(n, 'bilet', 'bilety', 'biletów')}` : '';
    const cta = out ? '<span class="aw-train__off">Bilety wyprzedane</span>' : quiet ? '' : `<a class="aw-btn aw-btn--sm" href="ticket.html?event=${encodeURIComponent(e.id)}">Kup bilet od ${esc(money(min, K.currency || curOf((e.venue||{}).country)))}<span class="aw-sr">: ${esc(cleanTitle(e))}</span></a>`;
    return left || cta ? `<div class="aw-tbar"><div class="aw-tbar__f">${left ? `<span>${left}</span>` : ''}</div>${cta}</div>` : '';
  }
  /* to samo co w trainRow, ale jako jeden pasek: data, tytuł i miejsce są w wierszu kalendarza nad nim */
  /* self: czyj to profil. Gdy pole training.with wskazuje właśnie tę osobę, „Razem z” podaje pozostałych prowadzących */
  function trainBar(e, quiet, self){
    const x = info(e), t = cleanTitle(e), me = self && x.with && A.norm(x.with)===A.norm(self), mate = me ? (e.masters||[]).filter(m => A.norm(m.name)!==A.norm(self)).map(m => ((W.AUFGUSS_PROFILES||{})[m.name]||{}).displayName || m.name).join(', ') : x.with; if(e.cancelled) return '<div class="aw-tbar"><span class="aw-train__off">Odwołane</span></div>'; if(x.past) return '';
    const price = x.priceText ? `<span class="aw-plate aw-plate--price">${esc(x.priceText)}</span>` : x.priceNote ? `<span>${esc(x.priceNote)}</span>` : '', facts = [x.seatsText, levelText(x.level), mate ? `Razem z: ${mate}` : ''].filter(Boolean);
    const cta = quiet ? '' : x.out ? '<span class="aw-train__off">Brak miejsc</span>' : x.signup ? `<a class="aw-btn aw-btn--sm" href="${esc(x.signup.href)}"${x.signup.ext ? ' target="_blank" rel="noopener"' : ''}>${x.signup.label}${x.signup.ext ? A.ICON.ext || '' : ''}<span class="aw-sr">: ${esc(t)}${x.signup.ext ? ' (nowa karta)' : ''}</span></a>` : x.ask ? '<span>Zapisy jeszcze nie ruszyły</span>' : '';
    return price || facts.length || cta ? `<div class="aw-tbar"><div class="aw-tbar__f">${price}${facts.map(f => `<span>${esc(f)}</span>`).join('')}</div>${cta}</div>` : '';
  }
  function put(ev){                                                             // zapis i ta sama zmiana na otwartej stronie
    ev.local = true; ev.updatedAt = new Date().toISOString(); E.save(ev);
    if(!E.read().some(x => String(x.id)===String(ev.id) && x.updatedAt===ev.updatedAt)) return { ok:false };   // pamięć pełna albo wyłączona
    const i = EVENTS.findIndex(x => String(x.id)===String(ev.id)); if(i>=0) EVENTS[i] = ev; else EVENTS.push(ev);
    A.refreshAccount(); return { ok:true, ev };
  }
  const byId = id => EVENTS.find(e => String(e.id)===String(id)) || null;
  const own = id => Number(id) >= 1000;                                         // dodane na koncie; niższe numery to przykłady z plików danych
  function saveTraining(d, u, id){
    const was = id!=null ? byId(id) : null, o = A.findObject(d.venue), known = o && EVENTS.find(e => e.objId===o.id && e.venue);
    const nice = s => s===s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu, (m, a, b)=>a+b.toUpperCase()) : s;
    const venue = known ? { ...known.venue } : { name:nice(o.name), city:o.city, country:o.country, flag:o.flag }, cur = d.currency || curOf(o.country), left = Math.max(0, Math.min(d.seats, d.left));
    const ev = { ...(was||{}), id:was ? was.id : E.nextId(), title:d.title, type:'szkolenie', scope:was ? was.scope : 'lokalne', start:d.start, end:d.end || d.start, time:d.time, endTime:d.endTime || '', venue, objId:o.id, desc:d.desc,
      masters:was ? was.masters : [{ name:u.name, role:'prowadzący' }], rankingPoints:0, by:was && was.by || A.account.key(u) };
    delete ev.cancelled; delete ev.was; delete ev.tickets;
    ev.training = { level:d.level, price:d.price, currency:cur, seats:d.seats, left };
    /* miejsca w portalu sprzedaje obiekt, więc sprzedaż rusza dopiero po jego zgodzie. Zgoda zostaje, gdy zmieniasz termin, który już się sprzedaje w tym samym obiekcie,
       a we własnym obiekcie (przyjętym z kreatora) nikogo nie trzeba pytać */
    const agreed = A.account.venue(u)===o.id || !!(was && was.objId===o.id && ((was.tickets && was.tickets.portal) || (was.was && was.was.tickets && was.was.tickets.portal)));
    if(d.signup==='portal' && agreed) sell(ev);
    else {
      ev.training.signup = { kind:d.signup, ...(d.signup==='portal' ? {} : { value:d.signupValue }) }; if(d.signup==='portal') ev.training.consent = 'pending';
      ev.features = [levelText(d.level), d.price ? `Cena: ${money(d.price, cur)}` : 'Bezpłatne', `Wolne miejsca: ${left} z ${d.seats}`, ...(d.signup==='portal' ? ['Zapisy ruszą po zgodzie obiektu'] : [])].filter(Boolean);
    }
    return put(ev);
  }
  function sell(ev){                                                            // sprzedaż w portalu: cena i miejsca przechodzą do biletów
    const T = ev.training; ev.tickets = { portal:true, currency:T.currency, types:[{ n:'Miejsce na szkoleniu', p:T.price }], left:T.left, limit:T.seats };
    ev.training = { level:T.level, price:T.price, currency:T.currency, seats:T.seats, left:T.left, consent:'ok', ...(T.consentAt ? { consentAt:T.consentAt } : {}) }; ev.features = [levelText(T.level)].filter(Boolean); return ev;
  }
  const asking = vid => EVENTS.filter(e => e.type==='szkolenie' && vid && String(e.objId)===String(vid) && !e.cancelled && info(e).ask==='pending' && !info(e).past).sort((a, b)=>a.start.localeCompare(b.start));
  function consentTraining(id, yes){
    const e = byId(id); if(!e || info(e).ask!=='pending') return { ok:false }; const n = { ...e, training:{ ...e.training, consent:yes ? 'ok' : 'no', consentAt:new Date().toISOString() } };
    if(yes) sell(n); else n.features = (e.features||[]).filter(f => !/zgodzie obiektu/.test(f)); return put(n);
  }
  function cancelTraining(id){ const e = byId(id); if(!e || e.cancelled) return { ok:false }; const n = { ...e, cancelled:true, title:OFF + cleanTitle(e), was:{ tickets:e.tickets || null, features:e.features || null }, features:['Termin odwołany'] }; delete n.tickets; return put(n); }
  function restoreTraining(id){ const e = byId(id); if(!e || !e.cancelled) return { ok:false }; const n = { ...e, title:cleanTitle(e) }; const w = e.was || {}; delete n.cancelled; delete n.was; delete n.features; if(w.tickets) n.tickets = w.tickets; if(w.features) n.features = w.features; return put(n); }
  function removeTraining(id){ if(!own(id)) return { ok:false }; E.remove(id); if(E.read().some(x => String(x.id)===String(id))) return { ok:false }; const i = EVENTS.findIndex(x => String(x.id)===String(id)); if(i>=0) EVENTS.splice(i, 1); A.refreshAccount(); return { ok:true }; }
  /* terminy dodane przed tą wersją portalu leżały pod osobnym kluczem i nie było ich w kalendarzu: przenosimy je raz */
  function adoptOld(u){
    let L; try{ L = JSON.parse(localStorage.getItem('aw-trainings')); }catch(e){} if(!Array.isArray(L)) return;
    const demo = ['Aufguss od podstaw|2026-09-12','Choreografia i storytelling|2026-10-04'];
    const all = L.filter(t => t && t.title && /^\d{4}-\d\d-\d\d$/.test(t.date) && !demo.includes(`${t.title}|${t.date}`) && A.findObject(t.venue))
      .every(t => saveTraining({ title:String(t.title), start:t.date, time:'', level:'', seats:Number(t.seats)||1, left:(Number(t.seats)||1)-(Number(t.taken)||0), price:null, venue:t.venue, desc:'', signup:'contact', signupValue:'' }, u).ok);
    if(all) try{ localStorage.removeItem('aw-trainings'); }catch(e){}
  }

  W.AWProfile = { of, fromCard, keyOf, baseCover, firstScreen, stylesOf, aromasOf, parse, styleName, inList, scentProduct, partnerOf, partnerLabel, agenda, publicHtml, awards, topPlaces, ranked, shortOf, tie, LISTS, saved, followBtn, results, paragraphs, socialUrl, photoFrom, LEVELS, trainings, info, trainRow, trainBar, ticketBar, cleanTitle, byId, own, saveTraining, cancelTraining, restoreTraining, removeTraining, asking, consentTraining, adoptOld, money };
})();
