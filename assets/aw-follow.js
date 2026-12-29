/* aufguss.world: obserwowanie (window.AWFollow). Jedna lista dla karty obiektu, profili, turniejów, konta i „Mojego kalendarza”.
   Ładować zaraz po aw-events.js, przed aw.js. AWProfile.saved i AWProfile.followBtn to te same funkcje.
     AWFollow.saved.read()              { obj:[numer], mst:[nazwa osoby], org:[id z data/organizers-data.js], blog:[…], tour:[…] }
     AWFollow.saved.has(rodzaj, klucz)
     AWFollow.saved.toggle(rodzaj, klucz) → { ok, on }; ok:false = przeglądarka nie zapisała i stan się nie zmienił
     AWFollow.btn(rodzaj, klucz, { sm, name }) → przycisk „Obserwuj”/„Obserwujesz”; kliknięcie obsługuje ten plik
   Zmiana, także w innej karcie przeglądarki: zdarzenie document 'aw:saved' { kind, key, on }. Docelowo tabela follows. */
(function(){
  'use strict';
  const W = window, KEY = 'aw-saved', ACC = 'aw-saved-acc', KINDS = ['obj','mst','org','blog','tour'];
  const SAMPLE = { obj:[55,14,13,105], mst:['Maciej Piczura','Robert Zídek'], org:['pts'], blog:['wojciech-kadz'], tour:['battle-of-gladiators','mp-pts-classic'] };   // przykład na koncie pokazowym
  const FULL = 'Nie udało się zapisać. Pamięć przeglądarki jest pełna albo wyłączona.';
  const isObj = x => !!x && typeof x==='object' && !Array.isArray(x);
  const tell = (kind, key, on) => document.dispatchEvent(new CustomEvent('aw:saved', { detail:{ kind, key, on } }));
  const user = () => W.AufgussAuth && W.AufgussAuth.isLoggedIn() ? W.AufgussAuth.current() : null;
  const acc = () => { const u = user(); return u ? u.live ? 'u:'+(u.uid||u.email) : 'p:'+u.persona : ''; };
  const get = k => { try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
  const put = (k, v) => { try{ const x = JSON.stringify(v); localStorage.setItem(k, x); return localStorage.getItem(k)===x; }catch(e){ return false; } };
  const saved = {
    /* 'aw-saved' = lista gościa, 'aw-saved-acc' = osobna lista każdego konta; konto bez własnej listy zaczyna od tej, którą widać bez logowania */
    read(){
      const k = acc(), own = k ? get(ACC) : null, s = own && isObj(own[k]) ? own[k] : get(KEY);
      const u = user(), demo = !!u && !u.live, src = isObj(s) ? s : demo ? SAMPLE : {};
      const out = Object.fromEntries(KINDS.map(k => [k, Array.isArray(src[k]) ? src[k].slice() : k==='org' && demo ? SAMPLE.org.slice() : []]));   // lista sprzed organizatorów: na koncie pokazowym dochodzi przykład
      if(u){ const me = W.AW && W.AW.mine ? W.AW.mine.who(u).name : u.name; out.mst = out.mst.filter(n => n!==me); } return out;
    },
    write(v){ const k = acc(); if(!k) return put(KEY, v); const A = get(ACC); return put(ACC, { ...(isObj(A) ? A : {}), [k]:v }); },
    has:(kind, k) => saved.read()[kind].includes(k),
    toggle(kind, k){ const s = saved.read(), on = !s[kind].includes(k); s[kind] = on ? [...s[kind], k] : s[kind].filter(x => x!==k); const ok = saved.write(s); if(ok) tell(kind, k, on); return { ok, on:ok ? on : !on }; },
  };
  W.addEventListener('storage', e => { if(!e.key || e.key===KEY || e.key===ACC) tell(null, null, null); });

  /* ── przycisk ── */
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLUS = P('M12 5v14M5 12h14'), CHECK = P('M5 12.5l4.5 4.5L19 7.5');
  const keyOf = (kind, k) => kind==='obj' ? Number(k) : String(k);
  function nameOf(kind, k){
    if(kind==='obj') return ((W.AUFGUSS_OBJECTS||[]).find(o => o.id===Number(k)) || {}).name || '';
    if(kind==='org') return ((W.AUFGUSS_ORGANIZERS||[]).find(o => o.id===k) || {}).name || '';
    return kind==='mst' && W.AW ? W.AW.shownName(k) : String(k);
  }
  const inner = on => `${on ? CHECK : PLUS}<span>${on ? 'Obserwujesz' : 'Obserwuj'}</span>`;
  function btn(kind, k, o={}){
    const on = saved.has(kind, keyOf(kind, k)), nm = o.name || nameOf(kind, k), esc = W.AW.esc;
    return `<button type="button" class="aw-btn aw-btn--secondary${o.sm ? ' aw-btn--sm' : ''} aw-follow" data-follow-kind="${kind}" data-follow-key="${esc(k)}" data-follow-name="${esc(nm)}" aria-pressed="${on}" aria-label="${on ? 'Obserwujesz' : 'Obserwuj'}: ${esc(nm)}">${inner(on)}</button>`;
  }
  /* wszystkie przyciski tej samej osoby, obiektu albo organizatora na stronie zmieniają się razem; fokus zostaje na miejscu */
  function paint(){
    document.querySelectorAll('[data-follow-kind]').forEach(b => { const on = saved.has(b.dataset.followKind, keyOf(b.dataset.followKind, b.dataset.followKey)); if(b.getAttribute('aria-pressed')===String(on)) return;
      b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${on ? 'Obserwujesz' : 'Obserwuj'}: ${b.dataset.followName}`); b.innerHTML = inner(on); });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-follow-kind]'); if(!b) return;
    const r = saved.toggle(b.dataset.followKind, keyOf(b.dataset.followKind, b.dataset.followKey)), nm = b.dataset.followName;
    if(!r.ok) return W.AW.toast(FULL);
    const mine = b.dataset.followQuiet!=null || /[?&]mine=1/.test(location.search);                          // w samym „Moim kalendarzu” odsyłacz do niego byłby zbędny
    W.AW.toast(r.on ? `Obserwujesz: ${nm}.` : `Nie obserwujesz już: ${nm}.`, r.on && !mine ? { label:'Otwórz mój kalendarz', href:'calendar.html?mine=1' } : null);
  });
  document.addEventListener('aw:saved', paint);
  document.addEventListener('aufguss:session', paint);
  document.addEventListener('aw:mine', paint);

  W.AWFollow = { KEY, saved, btn, nameOf, paint, FULL };
})();
