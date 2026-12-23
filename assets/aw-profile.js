/* aufguss.world: profil saunamistrza i jego szkolenia (window.AWProfile).
   Ładować po data/people-data.js, assets/aw-events.js i assets/aw.js; używają go account.html (formularze) i saunamaster.html (profil publiczny).

   Profil. Jedno źródło treści: window.AUFGUSS_PROFILES (data/people-data.js) z naniesionymi zmianami właściciela konta, które zapisuje
   AW.account (localStorage 'aw-accounts-local'). Konto i profil czytają to samo:
     AWProfile.of(nazwa)            → { …pola profilu, name, bio, quote, style, aromas, photo, social:{fb,ig,www} }
     AWProfile.paragraphs(tekst)    → akapity (rozdzielone pustą linią)
     AWProfile.socialUrl(rodzaj, x) → { url } albo { msg }; strona główna serwisu to nie jest adres konta
     AWProfile.photoFrom(plik)      → Promise z pomniejszonym zdjęciem (data URL), mieści się w pamięci przeglądarki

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
     AWProfile.trainRow(e, akcje)   → wiersz terminu, ten sam na profilu i w koncie (styl .aw-train w aw.css)
     AWProfile.saveTraining(dane, u, id?), cancelTraining(id), restoreTraining(id), removeTraining(id) → { ok }
     AWProfile.asking(id obiektu)   → szkolenia, które czekają na zgodę tego obiektu
     AWProfile.consentTraining(id, zgoda) → { ok }: decyzja obiektu (sekcja „Panel obiektu” na koncie); zgoda uruchamia sprzedaż */
(function(){
  'use strict';
  const W = window, A = W.AW, E = W.AWEvents, esc = A.esc;
  const EVENTS = W.AUFGUSS_EVENTS || [], BASE = W.AUFGUSS_PROFILES || {};

  /* ═════════ profil ═════════ */
  const TEXT = ['bio','quote','style','aromas'];
  function of(name){
    const b = BASE[name] || {}, r = A.account.byName(name), out = { ...b, name:r.name || name, photo:r.photo || '', social:{ ...(b.social||{}), ...(r.social||{}) }, edited:!!r.base };
    TEXT.forEach(k => { out[k] = r[k]!=null ? r[k] : b[k] || ''; });
    return out;
  }
  const paragraphs = t => String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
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
  function photoFrom(file){
    return new Promise((res, rej)=>{
      if(!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return rej(new Error('Wybierz zdjęcie w formacie JPG, PNG albo WebP.'));
      if(file.size > 20e6) return rej(new Error('Zdjęcie jest za duże. Wybierz plik do 20 MB.'));
      const img = new Image(), url = URL.createObjectURL(file);
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Nie udało się odczytać tego pliku. Wybierz inne zdjęcie.')); };
      img.onload = () => {
        const k = Math.min(1, 800/Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth*k)); c.height = Math.max(1, Math.round(img.naturalHeight*k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        try{ res(c.toDataURL('image/jpeg', .82)); }catch(e){ rej(new Error('Nie udało się przygotować zdjęcia. Wybierz inne.')); }
      };
      img.src = url;
    });
  }

  /* ═════════ obserwowani ═════════ */
  const SKEY = 'aw-saved', SKIND = ['obj','mst','blog','tour'];
  const SAMPLE = { obj:[55,14,13,105], mst:['Maciej Piczura','Robert Zídek'], blog:['wojciech-kadz'], tour:['battle-of-gladiators','mp-pts-classic'] };   // przykład na koncie pokazowym
  const saved = {
    read(){
      let s = null; try{ s = JSON.parse(localStorage.getItem(SKEY)); }catch(e){}
      const u = W.AufgussAuth && W.AufgussAuth.isLoggedIn() ? W.AufgussAuth.current() : null, src = s && typeof s==='object' && !Array.isArray(s) ? s : u && !u.live ? SAMPLE : {};
      const out = Object.fromEntries(SKIND.map(k => [k, Array.isArray(src[k]) ? src[k].slice() : []])); if(u) out.mst = out.mst.filter(n => n!==u.name); return out;
    },
    write(v){ try{ const x = JSON.stringify(v); localStorage.setItem(SKEY, x); return localStorage.getItem(SKEY)===x; }catch(e){ return false; } },
    has:(kind, k) => saved.read()[kind].includes(k),
    toggle(kind, k){ const s = saved.read(), on = !s[kind].includes(k); s[kind] = on ? [...s[kind], k] : s[kind].filter(x => x!==k); const ok = saved.write(s); return { ok, on:ok ? on : !on }; },
  };

  /* ═════════ wyniki ═════════ */
  function results(name){
    const L = [], seen = new Set(), put = (r, team) => { const k = `${r.tId || r.title}|${r.year}|${team ? 1 : 0}`; if(seen.has(k)) return; seen.add(k); L.push(r); };
    (W.AUFGUSS_TOURNAMENTS||[]).forEach(t => (t.archive||[]).forEach(ed => {
      (ed.cats && ed.cats.length ? ed.cats : [{ podium:ed.podium||[] }]).forEach(c => (c.podium||[]).forEach(p => {   // w drużynie kilka nazwisk: „A, B i C”
        const names = String(p.name||'').split(/, | i /); if(!names.includes(name)) return; const team = names.length>1;
        put({ year:ed.year, title:t.name, tId:t.id, sub:[ed.city, team ? 'w drużynie' : ''].filter(Boolean).join(', '), place:p.place, points:p.points, demo:A.isDemo(t), ...(team ? {} : { country:p.country, flag:p.flag }) }, team);
      }));
    }));
    ((BASE[name]||{}).extraResults||[]).forEach(r => put(r, !!r.team));
    return L.sort((a, b)=>b.year-a.year || a.place-b.place);
  }

  /* ═════════ szkolenia ═════════ */
  const LEVELS = ['Każdy poziom','Podstawowy','Średnio zaawansowany','Zaawansowany','Turniejowy'];
  const OFF = 'Odwołane: ';
  const cleanTitle = e => String(e.title||'').replace(OFF, '');
  const leads = (e, name) => (e.masters||[]).some(m => m.name===name && !m.guest && /^prowadz/i.test(m.role||''));
  const trainings = name => EVENTS.filter(e => e.type==='szkolenie' && leads(e, name)).sort((a, b)=>a.start.localeCompare(b.start) || String(a.time||'').localeCompare(String(b.time||'')));
  const CUR = { PLN:'zł', EUR:'€', CZK:'Kč', CHF:'CHF' };
  const curOf = country => ({ Polska:'PLN', Czechy:'CZK', Szwajcaria:'CHF' })[country] || 'EUR';
  const money = (n, cur) => W.AWMoney ? W.AWMoney.fmt(n, cur) : `${Number(n).toLocaleString('pl-PL')} ${CUR[cur]||cur}`;
  function info(e){
    const T = e.training || {}, K = e.tickets || {}, portal = !!(K.portal && (K.types||[]).length), cur = K.currency || T.currency || curOf((e.venue||{}).country);
    const price = portal ? Math.min(...K.types.map(t=>Number(t.p))) : T.price, seats = portal ? K.limit : T.seats, left = portal ? K.left : T.left, S = T.signup || {};
    const past = (e.end||e.start) < A.todayISO(), out = left!=null && left<=0;
    const ask = !portal && S.kind==='portal' ? (T.consent==='no' ? 'no' : 'pending') : '';          // sprzedaż w portalu bez zgody obiektu
    let signup = null;
    if(!e.cancelled && !past){
      if(portal) signup = out ? null : { href:`ticket.html?event=${encodeURIComponent(e.id)}`, label:'Zapisz się', note:'' };
      else if(S.kind==='url' && S.value) signup = { href:S.value, label:'Zapisz się', ext:true, note:'Na stronie organizatora' };
      else if(S.kind==='contact' && S.value) signup = /@/.test(S.value) ? { href:`mailto:${S.value}?subject=${encodeURIComponent('Szkolenie: '+cleanTitle(e))}`, label:'Napisz e-mail', note:S.value } : { href:`tel:${S.value.replace(/[^\d+]/g,'')}`, label:'Zadzwoń', note:S.value };
    }
    return { level:T.level||'', price, cur, priceText:price===0 ? 'Bezpłatne' : price!=null && isFinite(price) ? money(price, cur) : '', seats, left, out, past, portal, ask, signup, seatsText:left!=null && seats ? `Wolne miejsca: ${Math.max(0, left)} z ${seats}` : '' };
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
        <p class="aw-train__m">${A.flag(v.flag, '')}<a href="${A.objectHref(v.name, e.objId)}">${esc(v.name)}</a>${v.city ? `<span>${esc(v.city)}</span>` : ''}</p>
        ${x.level ? `<p class="aw-train__m"><span>${esc(levelText(x.level))}</span></p>` : ''}
        ${e.desc ? `<p class="aw-train__d">${esc(e.desc)}</p>` : ''}
      </div>
      <div class="aw-train__s">${x.priceText ? `<span class="aw-plate aw-plate--price">${esc(x.priceText)}</span>` : ''}${x.seatsText && !e.cancelled && !x.past ? `<span class="aw-train__n">${x.seatsText}</span>` : ''}${cta}</div>
      ${acts ? `<div class="aw-train__a">${acts}</div>` : ''}
    </li>`;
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

  W.AWProfile = { of, saved, results, paragraphs, socialUrl, photoFrom, LEVELS, trainings, info, trainRow, cleanTitle, byId, own, saveTraining, cancelTraining, restoreTraining, removeTraining, asking, consentTraining, adoptOld, money };
})();
