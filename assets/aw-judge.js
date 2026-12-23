/* aufguss.world: prosty profil sędziego (window.AWJudge). Styl: .aw-judge w aw.css.
   Ładować po data/people-data.js, assets/aw.js i assets/aw-profile.js; używa go saunamaster.html.

   Dla prawdziwej osoby z listy sędziów, która nie ma jeszcze pełnego profilu. Pokazujemy wyłącznie role i zawody z podanym źródłem
   (AUFGUSS_JUDGES w data/people-data.js) oraz prawdziwe wydarzenia z kalendarza. Bez rangi, opinii, obserwujących, dyżurów i treści przykładowych.
     AWJudge.of(nazwa)           → wpis z AUFGUSS_PEOPLE.sedziowie albo null, gdy osoba ma pełny profil (jest też na liście saunamistrzów
                                   albo sama uzupełniła profil w koncie) lub nie jest prawdziwym sędzią (real:true)
     AWJudge.mount(el, nazwa)    → rysuje profil w podanym elemencie; false, gdy to nie jest osoba dla tego widoku */
(function(){
  'use strict';
  const W = window, A = W.AW, esc = A.esc, PEOPLE = W.AUFGUSS_PEOPLE || {}, NEW = '<span class="aw-sr"> (nowa karta)</span>';

  function of(name){
    const key = A.norm(name), same = p => A.norm(p.name)===key, p = (PEOPLE.sedziowie||[]).find(same);
    if(!p || !p.real || (PEOPLE.saunamistrzowie||[]).some(same)) return null;
    return W.AWProfile && W.AWProfile.of(p.name).edited ? null : p;
  }

  /* „aufguss-wm.com” albo „aufguss-wm.com, kopia z 26 lutego 2026”, gdy strona zostawiła ślad tylko w archiwum */
  function srcLabel(u){
    const a = /^https?:\/\/web\.archive\.org\/web\/(\d{4})(\d\d)(\d\d)\d*\/(.+)$/.exec(u), host = x => { try{ return new URL(x).hostname.replace(/^www\./, ''); }catch(e){ return 'źródło'; } };
    return a ? `${host(a[4])}, kopia z ${A.dateLong(`${a[1]}-${a[2]}-${a[3]}`)}` : host(u);
  }
  const srcHtml = src => { const L = [].concat(src||[]), names = L.map(srcLabel), label = i => { const k = names.slice(0, i).filter(x=>x===names[i]).length; return k ? `${names[i]} (${k+1})` : names[i]; }; return L.length ? `<span class="aw-judge__src">${L.length>1 ? 'Źródła' : 'Źródło'}: ${L.map((u, i)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label(i))}${NEW}</a>`).join('; ')}</span>` : ''; };
  const place = x => !x.place ? '' : x.id ? `<a class="aw-link" href="object.html?id=${x.id}">${esc(x.place)}</a>` : esc(x.place);

  const section = (id, title, rows) => rows.length ? `<section class="aw-judge__sec" aria-labelledby="${id}"><h2 class="aw-display-l" id="${id}">${title}</h2><ul class="aw-judge__list">${rows.join('')}</ul></section>` : '';
  const roleRow = r => `<li><div><h3 class="aw-title">${esc(r.t)}</h3>${r.d ? `<p>${esc(r.d)}</p>` : ''}${srcHtml(r.src)}</div></li>`;
  const venueRow = v => `<li><div><h3 class="aw-title"><a href="object.html?id=${v.id}">${esc(v.name)}</a></h3><p class="aw-judge__c">${A.flag(v.flag, '')}<span>${esc(v.city)}</span></p>${v.d ? `<p>${esc(v.d)}</p>` : ''}${srcHtml(v.src)}</div></li>`;
  const eventRow = (e, i, L) => { const again = i && L[i-1].y===e.y;      // rok stoi raz, przy pierwszych zawodach z tego roku
    return `<li class="has-y${again ? ' is-same' : ''}"><span class="aw-judge__y">${again ? `<span class="aw-sr">${esc(e.y)}</span>` : esc(e.y)}</span><div><h3 class="aw-title">${esc(e.t)}</h3><p>${[esc(e.role), e.d ? esc(e.d) : '', place(e)].filter(Boolean).join(', ')}</p>${srcHtml(e.src)}</div></li>`; };

  function html(p){
    const J = (W.AUFGUSS_JUDGES||{})[p.name] || {}, key = A.norm(p.name), site = J.www;
    const up = (W.AUFGUSS_EVENTS||[]).filter(e => !A.isDemo(e) && !A.isPast(e) && (e.masters||[]).some(m => !m.guest && A.norm(m.name)===key)).sort((a, b) => a.start.localeCompare(b.start));
    const roles = J.roles && J.roles.length ? J.roles : [{ t:p.badge, src:p.src }];
    return `<article class="aw-judge">
      <header>
        <h1 class="aw-display-xl">${esc(p.name)}</h1>
        <p class="aw-judge__role">${esc(p.badge)}</p>
        <p class="aw-judge__c">${A.flag(p.flag, '')}<span>${esc(p.country)}</span></p>
        ${J.bio ? `<p class="aw-judge__bio">${esc(J.bio)}</p>` : ''}
        ${site ? `<p class="aw-judge__www"><a class="aw-link" href="${esc(site)}" target="_blank" rel="noopener">${esc(srcLabel(site))}${NEW}</a></p>` : ''}
      </header>
      <aside class="aw-judge__wait" aria-label="Stan profilu">
        <p><strong>Profil czeka na uzupełnienie.</strong> Na razie są tu tylko role i zawody, które podali organizatorzy, obiekty albo ta osoba.</p>
        <p>To Twój profil? <a class="aw-link" href="account.html">Zaloguj się i złóż wniosek o rolę sędziego</a>.</p>
      </aside>
      ${section('jdRoles', 'Funkcje', roles.map(roleRow))}
      ${section('jdVenues', (J.venues||[]).length>1 ? 'Obiekty' : 'Obiekt', (J.venues||[]).map(venueRow))}
      ${up.length ? `<section class="aw-judge__sec" aria-labelledby="jdCal"><h2 class="aw-display-l" id="jdCal">W kalendarzu</h2><div class="aw-plan aw-judge__plan">${A.groupByMonth(up, e => A.planRow(e, {}))}</div></section>` : ''}
      ${section('jdEvents', 'Zawody', (J.events||[]).map(eventRow))}
    </article>`;
  }

  function mount(el, name){
    const p = of(name); if(!el || !p) return false;
    document.title = `${p.name}, ${p.badge}, aufguss.world`; el.innerHTML = html(p); return true;
  }

  W.AWJudge = { of, html, mount };
})();
