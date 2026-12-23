/* aufguss.world: wspólne okno zapytania (window.AWAsk). Jedno dla wszystkich przycisków, które obiecują kontakt: „Zapytaj o spodnie”, „Zapytaj o szkolenie”,
   „Zapytaj o ręcznik”, „Napisz”. Style: .aw-ask w aw.css.

   Przycisk na stronie: <button type="button" data-ask="Spodnie na miarę" data-ask-to="Maciej Piczura">Zapytaj o spodnie</button>
     data-ask      temat, wpisany z góry i widoczny w oknie
     data-ask-to   do kogo jest wiadomość
   AWAsk.open({ subject, to, opener }) otwiera to samo okno z kodu.

   Wersja pokazowa: nic nie jest nigdzie wysyłane ani zapisywane w przeglądarce. Po „Wyślij” okno mówi to wprost. Docelowo tutaj trafi wysłanie wiadomości na serwer.
   Szkic zostaje w pamięci strony, więc zamknięcie okna przez pomyłkę nie kasuje tekstu. Adres e-mail podpowiada sesja (AufgussAuth), jeśli konto go ma. */
(function(){
  'use strict';
  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, NOTE = 'Wersja pokazowa: wiadomość nie została wysłana.';
  const drafts = new Map();
  let dlg = null, opener = null, now = null, mail = '';

  function sessionMail(){
    try{ const Au = window.AufgussAuth, u = Au && Au.isLoggedIn() ? Au.current() : null; if(!u) return ''; const own = window.AW && AW.account && AW.account.read ? AW.account.read(u) : null; return u.email || (own && own.email) || ''; }catch(e){ return ''; }
  }
  const field = (id, label, input) => `<div class="aw-field"><label for="${id}">${label}</label>${input}<p class="aw-ask__err" id="${id}Err"></p></div>`;
  function formHtml(d){
    return `<h2 id="askH">Napisz wiadomość</h2><p class="aw-modal__sub">${now.to ? `Do: <b>${esc(now.to)}</b>` : 'Odpowiedź przyjdzie na Twój adres e-mail.'}</p>
      <form novalidate>
        ${field('askSubject', 'Temat', `<input class="aw-input" id="askSubject" name="subject" type="text" maxlength="120" autocomplete="off" value="${esc(d.subject)}" aria-describedby="askSubjectErr">`)}
        ${field('askText', 'Wiadomość', `<textarea class="aw-input aw-ask__area" id="askText" name="text" rows="5" maxlength="2000" aria-describedby="askTextErr">${esc(d.text)}</textarea>`)}
        ${field('askMail', 'Twój e-mail do odpowiedzi', `<input class="aw-input" id="askMail" name="email" type="email" inputmode="email" autocomplete="email" value="${esc(d.email)}" aria-describedby="askMailErr">`)}
        <button type="submit" class="aw-btn aw-ask__go">Wyślij</button>
        <p class="aw-ask__note">Wersja pokazowa. Wiadomość nie zostanie wysłana.</p>
      </form>`;
  }
  const doneHtml = v => `<h2 id="askH" tabindex="-1">Podgląd wiadomości</h2>
      <p class="aw-ask__demo">${NOTE}</p>
      <p class="aw-ask__sum">Po uruchomieniu portalu taka wiadomość trafi${now.to ? ` do: <b>${esc(now.to)}</b>` : ' do adresata'}, a odpowiedź przyjdzie na adres <b>${esc(v.email)}</b>.</p>
      <dl class="aw-ask__dl"><div><dt>Temat</dt><dd>${esc(v.subject)}</dd></div><div><dt>Wiadomość</dt><dd>${esc(v.text).replace(/\n/g, '<br>')}</dd></div></dl>
      <button type="button" class="aw-btn aw-ask__go" data-ask-close>Zamknij</button>`;

  function build(){
    dlg = document.createElement('dialog'); dlg.className = 'aw-modal aw-ask'; dlg.setAttribute('aria-labelledby', 'askH');
    dlg.innerHTML = '<button type="button" class="aw-modal__close" data-ask-close>Zamknij</button><div class="aw-ask__in"></div>'; document.body.appendChild(dlg);
    dlg.addEventListener('click', e => {
      if(e.target.closest('[data-ask-close]')) return close();
      if(e.target===dlg){ const b = dlg.getBoundingClientRect(); if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) close(); }   // klik w tło
    });
    dlg.addEventListener('input', e => { keep(); if(e.target.getAttribute('aria-invalid')) mark(e.target, ''); });
    dlg.addEventListener('submit', e => { e.preventDefault(); send(); });
    dlg.addEventListener('close', done);                                                     // także po Escape
  }
  const inner = () => dlg.querySelector('.aw-ask__in'), key = () => `${now.to}|${now.asked}`;
  const values = () => { const f = dlg.querySelector('form'); return f && { subject:f.subject.value.trim(), text:f.text.value.trim(), email:f.email.value.trim() }; };
  function keep(){ const v = values(); if(!v) return; mail = v.email; drafts.set(key(), v); }
  function mark(el, msg){ const p = document.getElementById(`${el.id}Err`); p.textContent = msg; if(msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
  function send(){
    const v = values(), f = dlg.querySelector('form'); if(!v) return;
    const errs = [[f.subject, v.subject ? '' : 'Wpisz temat.'], [f.text, v.text.length>=3 ? '' : 'Napisz, o co chcesz zapytać.'],
      [f.email, !v.email ? 'Wpisz adres e-mail, na który ma przyjść odpowiedź.' : MAIL.test(v.email) ? '' : 'Sprawdź adres e-mail, np. imie@poczta.pl.']];
    errs.forEach(([el, msg]) => mark(el, msg)); const bad = errs.find(x => x[1]); if(bad) return bad[0].focus();
    drafts.delete(key()); mail = v.email;
    inner().innerHTML = doneHtml(v); dlg.scrollTop = 0; dlg.querySelector('#askH').focus();
  }

  function open(o={}){
    if(!dlg) build(); if(dlg.open) return;
    now = { asked:o.subject || '', to:o.to || '' }; opener = o.opener || document.activeElement;
    const d = drafts.get(key()) || { subject:now.asked, text:'', email:'' }; inner().innerHTML = formHtml({ ...d, email:d.email || mail || sessionMail() });
    document.documentElement.classList.add('aw-lb-open'); dlg.showModal(); dlg.scrollTop = 0;
    dlg.querySelector(now.asked ? '#askText' : '#askSubject').focus({ preventScroll:true });
  }
  /* fokus wraca do przycisku, od którego się zaczęło; jeśli strona zdążyła się przerysować, do takiego samego */
  function done(){
    if(!now) return; const o = opener, n = now; opener = now = null; document.documentElement.classList.remove('aw-lb-open');
    const back = o && o.isConnected ? o : [...document.querySelectorAll('[data-ask]')].find(b => b.dataset.ask===n.asked && (b.dataset.askTo||'')===n.to); if(back && back.focus) back.focus({ preventScroll:true });
  }
  function close(){ if(dlg && dlg.open) dlg.close(); done(); }

  document.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if(!b) return; e.preventDefault(); open({ subject:b.dataset.ask, to:b.dataset.askTo || '', opener:b }); });
  window.AWAsk = { open, close };
})();
