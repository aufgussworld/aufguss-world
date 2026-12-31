/* AWMyReviews: „Moje recenzje” na koncie blogera albo vlogera. Dane i zapis: AWApi.reviews (baza, 0020). Wygląd: aw-reviews.css, formularz adresu: aw-onboarding.js.
     AWMyReviews.mount(element)      rysuje dział i sam go odświeża po zmianach; zwraca { reload(), scored(ile widocznych kart oceny) }
   Każde miejsce z bloga („Termy Maltańskie Poznań”) wskazuje się raz; potem wszystkie jego recenzje trafiają na kartę obiektu. Podpowiedzi liczy serwis, decyduje człowiek.
   Tytuły i adresy pochodzą z cudzych stron, więc wypisujemy je jako tekst (esc), a odnośniki tylko http(s) (AW.safeUrl). Test: tools/testy/my-reviews.js */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A.esc, SHOW = 12, NEW = '<span class="aw-sr"> (nowa karta)</span>', api = () => W.AWApi.reviews, start = () => A.mine.start || {};
  const WHY = { no_feed:'Ten blog nie ma kanału RSS, więc sami go nie przeczytamy. Napisz do nas, a znajdziemy inny sposób.', robots:'Ta strona nie pozwala robotom jej czytać, więc recenzji nie pobierzemy. Możesz to zmienić w jej ustawieniach.', moved:'Ten blog ma już nowy adres. Dodaj go, a ten usuń.' };
  const http = u => { const s = A.safeUrl(u); return /^https?:/i.test(s||'') ? s : ''; }, host = u => String(u||'').replace(/^https?:\/\/(www\.)?/i, ''), why = r => (r && r.msg) || 'Nie udało się połączyć. Spróbuj jeszcze raz.';
  const venue = id => (W.AUFGUSS_OBJECTS||[]).find(o => o.id===Number(id)), full = v => (v ? v.city && !A.norm(v.name).includes(A.norm(v.city)) ? `${v.name}, ${v.city}` : v.name : 'Obiekt spoza listy');
  const btn = (act, label, more='', cls=' aw-btn--secondary') => `<button type="button" class="aw-btn aw-btn--sm${cls}" data-mr="${act}"${more}>${esc(label)}</button>`, txt = (act, label, more='') => `<button type="button" class="mr-text" data-mr="${act}"${more}>${esc(label)}</button>`;
  const num = v => Math.max(0, Math.round(Number(v)) || 0);
  const count = p0 => { const p = { ...p0, n:num(p0.n) }; return (p.film ? p.n===1 ? 'film' : `${p.n} ${A.plural(p.n, 'film', 'filmy', 'filmów')}` : `${p.n} ${A.plural(p.n, 'recenzja', 'recenzje', 'recenzji')}`)+(p.last ? `, ${p.n>1 ? 'ostatnia ' : ''}${W.AWReviews.dates({ d:p.last })}`.replace('ostatnia', p.film ? 'ostatni' : 'ostatnia') : ''); };

  function mount(box){
    let R = null, all = false, add = false, seq = 0, scored = 0; box.innerHTML = '<div data-body><p class="ac-empty">Wczytuję.</p></div><p class="mr-say" data-say role="status" tabindex="-1"></p>';
    const body = box.querySelector('[data-body]'), say = (t, bad) => { const e = box.querySelector('[data-say]'); e.textContent = t||''; e.classList.toggle('is-bad', !!bad); }, find = k => R.places.find(p => `${p.source}|${p.place}`===k);

    const form = () => { const [s] = W.AWOnboarding.steps({ who:['reviewer'] }); return W.AWOnboarding.formHTML(s); };
    const source = s => { const u = http(s.url), wait = s.approved===false && R.status==='approved', off = !['pending', 'approved'].includes(R.status), t = off ? '' : s.status==='new' ? 'Czytamy ten adres. Recenzje pokażą się tutaj, gdy skończymy.' : s.status==='waiting_key' ? 'Adres kanału mamy. Filmy włączymy wkrótce.' : s.status==='error' ? WHY[s.error] || 'Nie udało się przeczytać tego adresu. Jutro spróbujemy jeszcze raz.' : `Znalezione: ${num(s.total)}. Sprawdzamy raz dziennie${s.checked_at ? `, ostatnio ${A.dateLong(String(s.checked_at).slice(0, 10))}` : ''}.`;
      return `<li data-src="${Number(s.id)}"${s.status==='error' ? ' data-bad' : ''}><div>${u ? `<a class="mr-t" href="${esc(u)}" target="_blank" rel="noopener">${esc(host(s.url))}${NEW}</a>` : `<span class="mr-t">${esc(host(s.url))}</span>`}${t ? `<p class="mr-m">${esc(t)}</p>` : ''}${wait ? '<p class="mr-m">Sprawdzimy, czy to Twój adres. Recenzje z niego pokażą się na kartach, gdy go przyjmiemy.</p>' : ''}</div><div class="mr-acts">${txt('del', 'Usuń', ` aria-label="Usuń adres: ${esc(host(s.url))}"`)}</div></li>`; };
    const line = p => { const u = http(p.url), n = p.title || p.place; return `<div><p class="mr-t">${esc(p.film ? n : p.place || n)}</p><p class="mr-m">${esc(count(p))}${u ? ` <a href="${esc(u)}" target="_blank" rel="noopener">${p.film ? 'Obejrzyj' : 'Czytaj'}<span class="aw-sr">: ${esc(n)} (nowa karta)</span></a>` : ''}</p>`; };
    const key = p => ` data-place="${esc(`${p.source}|${p.place}`)}"`;
    const todo = p => { const v = venue(p.sure); return `<li${key(p)}>${line(p)}</div><div class="mr-acts">${v ? btn('to', `To ${full(v)}`, ` data-v="${v.id}"`, '') : ''}${btn('pick', v ? 'Inny obiekt' : 'Wskaż obiekt', ' aria-expanded="false"')}${txt('off', 'Nie ma go na mapie')}</div><div class="mr-pick" hidden></div></li>`; };
    const done = p => `<li${key(p)}>${line(p)}${p.venues.length ? `<p class="mr-to">${p.venues.map(id => `<a href="object.html?id=${Number(id)}#opinie">${esc(full(venue(id)))}</a>`).join(', ')}</p>` : ''}</div><div class="mr-acts">${txt('undo', 'Zmień', ` aria-label="Zmień: ${esc(p.title || p.place)}"`)}</div></li>`;
    const fold = (t, L, open) => (L.length ? `<details class="mr-fold"${open ? ' open' : ''}><summary>${t} (${L.length})</summary><ul class="mr-list">${L.map(done).join('')}</ul></details>` : '');

    function html(){
      const st = start().reviewer; if(!R) return st==='waiting' ? '<p class="ac-desc">Ten blog jest już na portalu. Sprawdzimy, czy to Ty, i damy znać.</p>' : `<p class="ac-desc">Prowadzisz bloga o saunach albo kanał na YouTubie? Podaj adres, a sami odnajdziemy recenzje i podpowiemy, których obiektów dotyczą.</p>${form()}`;
      const T = R.places.filter(p => !p.decided), on = R.places.filter(p => p.decided && p.venues.length), off = R.places.filter(p => p.decided && !p.venues.length), sure = T.filter(p => venue(p.sure)).length, was = [...body.querySelectorAll('details')].map(d => d.open);
      if(R.status==='approved' && !R.sources.length) return `<p class="ac-desc">Masz też bloga albo kanał o saunach? Dodaj adres, a sami odnajdziemy recenzje.${scored ? ` <a class="aw-link" href="blog.html?blog=${encodeURIComponent(R.slug)}">Twoja strona recenzenta</a>` : ''}</p>${add ? `<div class="mr-add">${form()}</div>` : btn('add', 'Dodaj adres')}`;   // osoba bez bloga: tylko karty oceny (aw-score-form.js); jej strona istnieje dopiero z widoczną kartą
      const head = R.status==='approved' ? `<p class="ac-desc">Przypisane recenzje widać na kartach obiektów. <a class="aw-link" href="blog.html?blog=${encodeURIComponent(R.slug)}">Twoja strona recenzenta</a></p>` : R.status==='pending' ? '<p class="ac-desc">Sprawdzamy Twoje zgłoszenie. Recenzje pokażą się na kartach obiektów, gdy je zatwierdzimy, ale przypisać je możesz już teraz.</p>'
        : `<p class="ac-desc">Nie pokazujemy tych recenzji na portalu.${R.note ? ` Powód: ${esc(R.note)}` : ''}${R.status==='rejected' ? ' Jeśli to pomyłka, podaj adres jeszcze raz.' : ''}</p>`;
      return `${head}${R.status==='pending' || R.status==='approved' ? `${T.length ? `<div data-todo><h3>Które to obiekty? <span class="mr-n">${T.length}</span></h3><p class="mr-m">Każde miejsce wskazujesz raz. Następne recenzje z niego przypiszemy sami.</p>${sure>1 ? `<div class="ac-actions">${btn('sure', `Przypisz wszystkie pewne (${sure})`, '', '')}</div>` : ''}<ul class="mr-list">${(all ? T : T.slice(0, SHOW)).map(todo).join('')}</ul>${!all && T.length>SHOW ? btn('all', `Pokaż wszystkie (${T.length})`) : ''}</div>`
          : R.places.length ? '<p class="mr-m">Wszystkie miejsca są przypisane.</p>' : ''}<div data-done>${fold('Przypisane', on, was[0])}${fold('Poza mapą', off, was[on.length ? 1 : 0])}</div>` : ''}
        <h3>Twoje adresy</h3><ul class="mr-list">${R.sources.map(source).join('')}</ul>${add ? `<div class="mr-add">${form()}</div>` : R.status==='rejected' ? btn('add', 'Podaj adres jeszcze raz') : R.sources.length<5 ? btn('add', 'Dodaj kolejny adres') : ''}`;
    }
    const draw = focus => { body.innerHTML = html(); if(focus){ const f = body.querySelector(focus) || box.querySelector('[data-say]'); f.focus({ preventScroll:true }); } };
    async function load(){ const my = ++seq; if(!start().reviewer || start().reviewer==='waiting'){ R = null; return draw(); } const r = await api().mine(); if(my!==seq || !box.isConnected) return;
      if(!r.ok){ body.innerHTML = `<p class="ac-empty">Nie udało się wczytać recenzji.</p>${btn('reload', 'Spróbuj ponownie')}`; return; } R = r.reviewer; draw(); }
    const ok = () => (R.status==='approved' ? 'Zapisano. Na karcie obiektu pokaże się za chwilę.' : 'Zapisano.');
    async function decide(li, venues){ const p = find(li.dataset.place), b = [...li.querySelectorAll('button')]; if(li.dataset.busy) return; li.dataset.busy = '1'; b.forEach(x => x.setAttribute('aria-disabled', 'true')); const r = await api().place(p.source, p.place, venues);
      if(!r.ok){ delete li.dataset.busy; b.forEach(x => x.removeAttribute('aria-disabled')); return say(why(r), true); } p.decided = venues!==null; p.venues = venues||[]; p.auto = false; say(venues===null ? 'Wskaż obiekt jeszcze raz.' : ok()); draw(venues===null ? `[data-place="${CSS.escape(li.dataset.place)}"] button` : '[data-todo] [data-place] button'); }

    /* „Inny obiekt”: tropy z serwisu od razu, reszta z wyszukiwarki */
    function results(li){ const p = find(li.dataset.place), q = li.querySelector('input').value, L = A.norm(q).replace(/ /g, '').length>=2 ? A.findVenues(q) : p.hints.map(venue).filter(Boolean); li.querySelector('[data-res]').innerHTML = L.length ? `<ul class="ws-res">${L.map(v => `<li><button type="button" data-mr="to" data-v="${Number(v.id)}"><b>${esc(v.name)}</b><span class="mr-m">${v.flag ? A.flag(v.flag, '') : ''}${esc(v.city||'')}</span></button></li>`).join('')}</ul>` : q.trim() ? '<p class="mr-m">Nie mamy takiego obiektu na mapie.</p>' : ''; }
    function pick(li, b){ const d = li.querySelector('.mr-pick'), on = d.hidden; d.hidden = !on; b.setAttribute('aria-expanded', String(on)); if(!on){ d.innerHTML = ''; return; } const id = `mrQ${++seq}`; d.innerHTML = `<div class="aw-field"><label for="${id}">Nazwa albo miejscowość</label><input class="aw-input" id="${id}" type="search" maxlength="80" autocomplete="off"></div><div data-res></div>`; results(li); d.querySelector('input').focus({ preventScroll:true }); }

    box.addEventListener('input', e => { const li = e.target.closest('[data-place]'); if(li) results(li); });
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-mr]'); if(!b) return; const a = b.dataset.mr, li = b.closest('[data-place]'), src = b.closest('[data-src]'); say('');
      if(a==='to') return decide(li, [Number(b.dataset.v)]); if(a==='off') return decide(li, []); if(a==='undo') return decide(li, null); if(a==='pick') return pick(li, b);
      if(a==='all'){ all = true; return draw(`[data-todo] li:nth-child(${SHOW+1}) button`); } if(a==='add'){ add = true; return draw('.mr-add input'); } if(a==='reload') return load();
      if(a==='del'){ src.querySelector('.mr-acts').innerHTML = `<span class="mr-m">Usunąć razem z recenzjami?</span>${btn('delYes', 'Tak, usuń')}${txt('delNo', 'Nie')}`; return src.querySelector('[data-mr=delNo]').focus(); } if(a==='delNo') return draw(`[data-src="${src.dataset.src}"] [data-mr=del]`);
      b.setAttribute('aria-disabled', 'true'); if(b.dataset.busy) return; b.dataset.busy = '1';
      if(a==='delYes'){ const id = Number(src.dataset.src), r = await api().removeSource(id); if(!r.ok){ draw(); return say(why(r), true); } R.sources = R.sources.filter(s => s.id!==id); R.places = R.places.filter(p => p.source!==id); say('Adres usunięty.'); return draw('[data-mr=add]'); }
      if(a==='sure'){ let n = 0, bad = null; for(const id of [...new Set(R.places.filter(p => !p.decided && venue(p.sure)).map(p => p.source))]){ const r = await api().sure(id); if(r.ok) n += r.places||0; else bad = r; } await load(); say(bad ? why(bad) : `Przypisane miejsca: ${n}. ${R && R.status==='approved' ? 'Na kartach pokażą się za chwilę.' : ''}`.trim(), !!bad); const f = body.querySelector('[data-todo] [data-place] button') || box.querySelector('[data-say]'); f.focus({ preventScroll:true }); }
    });
    W.AWOnboarding.bind(box, async () => { add = false; await load(); const f = box.querySelector('[data-say]'); say('Dziękujemy. Adres zapisany.'); f.focus({ preventScroll:true }); });
    // ile widocznych kart oceny ma ta osoba (mówi aw-score-form.js); otwartego formularza adresu nie przerysowujemy
    const setScored = n => { if(n===scored) return; scored = n; if(R && R.status==='approved' && !R.sources.length && !add) draw(); };
    load(); return { reload:load, scored:setScored };
  }
  W.AWMyReviews = { mount };
})();
