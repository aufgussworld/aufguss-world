/* aufguss.world: bilety na wydarzenia (window.AWTickets). NIE są częścią sklepu ani koszyka.
   Każdy obiekt ma własne ustawienia sprzedaży (data/ticketing-data.js): forma biletu, odczyt w obiekcie, Portfel Google,
   operator płatności dzielonej (pieniądze trafiają do obiektu, portal pobiera prowizję).
   Wymaga: aw.js (window.AW), aw-events.js (window.AWEvents), data/ticketing-data.js. Styl: assets/aw-tickets.css (dołącza się sam).
   Waluty i ich zapis: aw-currency.js (AWMoney, dołącza się sam). Waluta biletu: event.tickets.currency, a gdy jej nie ma, waluta kraju obiektu.

   API: AWTickets.config(e) → ustawienia obiektu wydarzenia
        AWTickets.box(e, {compact})   → blok „Bilety" przy wydarzeniu (kalendarz, karta obiektu); po wydarzeniu zamiast zakupu „Wydarzenie się odbyło”
        AWTickets.section(objId)      → sekcja „Bilety na wydarzenia" w karcie obiektu ('' gdy brak)
        AWTickets.isPast(e)           → true, gdy wydarzenie już się skończyło (biletów nie sprzedajemy)
        AWTickets.count(objId)        → liczba nadchodzących wydarzeń z biletami
        AWTickets.href(e)             → ticket.html?event=ID (zakup)
        AWTickets.price(n, cur), currency(e), minPrice(e), MODE_LABEL, ICON */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A.esc;
  const CFG = W.AUFGUSS_TICKETING || {}, DEF = W.AUFGUSS_TICKETING_DEFAULT || { mode:'portal-qr', wallet:true };

  const SELF = document.currentScript && document.currentScript.src;
  if(SELF && !document.querySelector('link[href*="aw-tickets.css"]')){
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = SELF.replace(/aw-tickets\.js(\?.*)?$/, 'aw-tickets.css'); document.head.appendChild(l);
  }
  /* waluty: strona zwykle ładuje aw-currency.js sama; gdy go nie ma, dociągamy go przed następnym skryptem strony */
  if(!W.AWMoney && SELF && document.readyState==='loading') document.write(`<script src="${SELF.replace('aw-tickets.js', 'aw-currency.js')}"><\/script>`);
  const M = () => W.AWMoney;
  const P = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    ticket: P('<path d="M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3z"/><path d="M14.5 8.5v1.5M14.5 11.5v1M14.5 14v1.5"/>'),
    qr: P('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
    wallet: P('<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 10h17M16 14.5h2"/>'),
    shield: P('<path d="M12 3.5l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9v-5z"/><path d="M9 12l2 2 4-4"/>'),
  };
  const MODE_LABEL = {
    'portal-qr':  'Bilet z kodem QR z portalu, skanowany w recepcji aplikacją aufguss.world',
    'venue-code': 'Kod z systemu kasowego obiektu, odczytywany jak bilet z kasy',
  };
  const plural = (n, one, few, many) => n===1 ? one : (n%10>=2 && n%10<=4 && (n%100<12 || n%100>14)) ? few : many;
  const objectOf = e => W.AWEvents ? W.AWEvents.objectOf(e) : A.findObject(e.venue && e.venue.name);
  const config = e => { const o = objectOf(e); return Object.assign({}, DEF, (o && CFG[o.id]) || {}, { objId: o ? o.id : null, custom: !!(o && CFG[o.id]) }); };
  const currency = e => (e.tickets||{}).currency || M().ofCountry((objectOf(e)||{}).country || (e.venue||{}).country);
  const price = (n, cur) => M().fmt(n, cur);
  const minPrice = e => Math.min(...((e.tickets||{}).types||[]).map(t=>t.p));
  const href = e => `ticket.html?event=${encodeURIComponent(e.id)}`;
  const isPortal = e => !!(e && e.tickets && e.tickets.portal && (e.tickets.types||[]).length);

  const isPast = e => (e.end||e.start) < A.todayISO();

  // „Zostało 1 miejsce”, „Zostały 2 miejsca”, „Zostało 5 miejsc”
  const leftText = n => `${plural(n,'Zostało','Zostały','Zostało')} ${n} ${plural(n,'miejsce','miejsca','miejsc')}`;

  function box(e, opts={}){
    const T = e && e.tickets; if(!T) return '';
    const cur = currency(e);
    if(isPortal(e)){
      const left = T.left!=null ? T.left : 999, past = isPast(e), out = left<=0, few = !out && !past && left<=10, c = config(e);
      return `<div class="awt-box${opts.compact?' awt-box--compact':''}${out||past?' is-out':''}">
        <div class="awt-box__main">
          <span class="awt-box__k">${ICON.ticket}Bilety przez aufguss.world</span>
          <span class="awt-box__price">${T.types.length>1?'<span class="awt-from">od</span>':''}<span class="aw-plate aw-plate--price">${price(minPrice(e), cur)}</span></span>
          ${opts.compact ? '' : `<ul class="awt-types">${T.types.map(t=>`<li><span>${esc(t.n)}</span><span>${price(t.p, cur)}</span></li>`).join('')}</ul>
          <p class="awt-box__how">${ICON.qr}<span>${esc(MODE_LABEL[c.mode]||'')}${c.wallet?'. Dodasz go do Portfela Google lub Apple Wallet.':'.'}</span></p>`}
          ${(opts.compact && !few) || past ? '' : `<span class="awt-box__left${few?' is-low':''}">${out ? 'Wyprzedane' : few ? leftText(left) : 'Płatność trafia bezpośrednio do obiektu'}</span>`}
        </div>
        ${past || out ? `<span class="aw-btn aw-btn--secondary is-disabled" aria-disabled="true">${past ? 'Wydarzenie się odbyło' : 'Wyprzedane'}</span>` : `<a class="aw-btn" href="${href(e)}">Kup bilet</a>`}
      </div>`;
    }
    return '';
  }
  function upcoming(objId){
    return (W.AUFGUSS_EVENTS||[]).filter(e => isPortal(e) && !isPast(e) && (objectOf(e)||{}).id===objId)
      .sort((a,b)=>a.start.localeCompare(b.start));
  }
  const count = objId => upcoming(objId).length;
  function section(objId, opts={}){
    const evs = upcoming(objId); if(!evs.length) return '';
    const c = Object.assign({}, DEF, CFG[objId]||{});
    const lv = opts.level || 2;
    return `<section class="awt-sec" id="${opts.id||'bilety'}" aria-labelledby="awtSecH">
      <div class="aw-head"><div><h${lv} class="aw-display-l" id="awtSecH">Bilety na wydarzenia</h${lv}>
        <div class="aw-head__sub">${evs.every(A.isDemo) ? 'To wydarzenia przykładowe. Pokazują, jak będzie działać sprzedaż biletów w portalu.' : `Płacisz w portalu, pieniądze trafiają bezpośrednio do obiektu.${evs.some(A.isDemo) ? ' Wydarzenia z podpisem „Przykład” pokazują, jak działa sprzedaż.' : ''}`}</div></div></div>
      <ul class="awt-list">${evs.map(e=>`<li class="awt-row">
          ${A.datePlate(e,'aw-plate--sm')}
          <span class="awt-row__t"><a class="awt-row__name" href="${A.eventHref(e)}">${esc(e.title)}</a>${A.isDemo(e) ? ` ${A.demoTag()}` : ''}<span class="awt-row__s">${esc([A.TYPE[e.type]?.label, e.time?`od ${e.time}`:''].filter(Boolean).join(', '))}</span></span>
          ${box(e, { compact:true })}
        </li>`).join('')}</ul>
      ${evs.some(isPortal) ? `<div class="awt-how">
        <p>${ICON.qr}<span><strong>Forma biletu:</strong> ${esc(MODE_LABEL[c.mode]||'')}.</span></p>
        ${c.wallet ? `<p>${ICON.wallet}<span><strong>Portfel w telefonie:</strong> bilet dodasz do Portfela Google lub Apple Wallet.</span></p>` : ''}
        <p>${ICON.shield}<span><strong>Zwroty:</strong> ${esc(c.refund||'zgodnie z regulaminem obiektu')}</span></p>
      </div>` : ''}
    </section>`;
  }

  W.AWTickets = { config, box, section, count, upcoming, href, price, currency, minPrice, isPortal, isPast, MODE_LABEL, ICON, plural, leftText };
})();
