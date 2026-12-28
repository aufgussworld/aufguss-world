/* aufguss.world: program obiektu na kolejne tygodnie (window.AWProgram)
   Dla obiektów, które podają program na każdy dzień z wyprzedzeniem. Nie ma tu nazw obiektów: działa dla każdego wpisu w AUFGUSS_PROGRAMS.
   Wymaga: aw.js (AW), aw-dayplan.js (AWDay), data/venue-program-data.js. Style: assets/aw-program.css. Ceny: AWMoney, gdy jest na stronie.

     AWProgram.has(id)               czy obiekt ma program choć na jeden dzień od dziś
     AWProgram.mount(el, id, {day})  sekcja „Plan ceremonii”: pasek 7 dni z planem wybranego dnia, a pod nim kalendarz całego programu.
                                     Jeden wybór dnia steruje oboma. Zwraca { show(dzień), open(dzień), day }; open przewija też do planu
     AWProgram.prices(id, dzień)     { rising, stale, day }: czy ceny rosną razem ze sprzedażą i czy są sprawdzone zbyt dawno, żeby je podawać.
                                     dzień: kiedy sprawdzono cenę podaną gdzie indziej na karcie
     AWProgram.adopt(id)             program połączony ze strony obiektu (owner) zastępuje w AWDay plan wpisany wcześniej do portalu; bez id: wszystkie.
                                     has() robi to samo dla swojego obiektu
     AWProgram.eventsFor(id)         wieczory specjalne i saunowanie rodzinne jako wydarzenia portalu (kształt jak w data/events-data.js)

   Dane (data/build-venue-program.js): days[{ date, closed, theme, special, title, text, hosts, guests, blocks, extras, tip, url }], themes, checked, until, shop, busy, online, owner.
     blocks[{ k, from, to, name, topic, calm, incl[], price, ok, times[], rows[{t,n}], count, split, note, url }]; „to” wcześniejsze niż „from” = blok kończy się po północy.
     topic: nazwa bloku, którego dotyczy temat dnia; calm: blok bez programu wieczoru; incl: co poza seansami jest w cenie („sauny”, „gorąca balia”);
     count: ile seansów obiekt zapowiada, gdy podał godziny tylko części; tip: jedno zdanie pod biletami.
   Dzień w zakresie programu, którego w programie nie ma: zwykły plan tygodnia, gdy obiekt go ma, a gdy nie, „Tego dnia obiekt nie zapowiada wydarzeń”.
   Ceny zmienne (priceMode:'rising'): rosną razem ze sprzedażą, więc pokazujemy je tylko jako „od”, z datą sprawdzenia (priceChecked, a z godziną: priceAt).
     Sprawdzone dawniej niż 2 dni temu znikają. Obłożenia nie pokazujemy wcale, jest tylko link do strony obiektu.
   Program niesprawdzany od 7 dni ma nad planem ostrzeżenie zamiast podpisu.
   Dzień zmieniony przez obiekt w panelu (AWDay.overrides) jest ważniejszy niż program ze strony: pokazujemy wtedy plan z panelu. */
(function(){
  'use strict';
  const W = window, A = W.AW, DP = W.AWDay; if(!A || !DP) return;
  const esc = A.esc, I = A.ICON, NEW = '<span class="aw-sr"> (nowa karta)</span>';
  const DOW = ['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'], DOW2 = ['nd','pn','wt','śr','czw','pt','sob'];
  const MON = ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
  const ORDER = ['early','family','afternoon','evening','day','night'];   // „Cały dzień” po blokach, które obejmuje
  const EXTRA = { night:'nocka', family:'rodzinne' };                      // dopisek w kalendarzu
  const url = u => /^https?:\/\//i.test(u || '') ? u : '';
  const plural = (n, a, b, c) => n===1 ? a : n%10>=2 && n%10<=4 && (n%100<12 || n%100>14) ? b : c;
  const and = L => L.length<2 ? L.join('') : `${L.slice(0, -1).join(', ')} i ${L[L.length-1]}`;
  const up = s => s.charAt(0).toUpperCase() + s.slice(1), isDay = s => /^\d{4}-\d\d-\d\d$/.test(s||'');
  const nb = s => String(s||'').replace(/(\bgrupa) (?=\S{1,2}\)?$)/i, '$1\u00a0');   // „grupa A” w jednym wierszu

  /* ── daty i godziny (czas lokalny) ── */
  const dt = iso => new Date(iso+'T12:00:00'), dow = iso => dt(iso).getDay(), monday = iso => A.addDays(iso, -((dow(iso)+6)%7));
  const diff = (a, b) => Math.round((dt(b)-dt(a))/864e5), numDate = iso => { const [y, m, d] = iso.split('-'); return `${+d}.${m}.${y}`; };
  const dayText = iso => `${DOW[dow(iso)]}, ${A.dateShort(iso)}`;
  const min = t => { const [h, m] = t.split(':').map(Number); return h*60+m; }, nowMin = () => { const d = new Date(); return d.getHours()*60+d.getMinutes(); };
  const at = t => min(t) + (min(t)<300 ? 1440 : 0);                        // seans po północy należy do dnia, w którym wieczór się zaczął (tak samo liczy aw-dayplan.js)
  const endOf = b => min(b.to) + (min(b.to)<=min(b.from) ? 1440 : 0);
  const lastEnd = d => Math.max(0, ...(d.blocks||[]).map(endOf));

  /* ── program ── */
  const programOf = id => { const P = (W.AUFGUSS_PROGRAMS||{})[id]; return P && Array.isArray(P.days) && P.days.length ? P : null; };
  // sylwester albo nocka: po północy wczorajszy dzień jest widoczny, dopóki się nie skończy
  function firstDay(P){ const t = A.todayISO(), y = A.addDays(t, -1), d = P.days.find(x=>x.date===y); return d && lastEnd(d)>nowMin()+1440 ? y : t; }
  const daysOf = P => { const f = firstDay(P); return P.days.filter(d=>d.date>=f).sort((a, b)=>a.date.localeCompare(b.date)); };
  const lastOf = P => P.days.reduce((m, d)=>d.date>m ? d.date : m, '');
  const has = id => { adopt(id); const P = programOf(id); return !!P && daysOf(P).some(d=>!d.closed); };

  const sessions = b => (b.rows && b.rows.length ? b.rows : (b.times||[]).map(t=>({ t, n:'' }))).slice().sort((x, y)=>at(x.t)-at(y.t));
  const blocksOf = d => (d.blocks||[]).slice().sort((a, b)=>{ const i = ORDER.indexOf(a.k), j = ORDER.indexOf(b.k); return i<0 || j<0 ? min(a.from)-min(b.from) : i-j; });
  // blok, w którym odbywa się wieczór specjalny: ostatni poza biletem całodziennym i nocką
  const mainOf = d => blocksOf(d).filter(b=>b.k!=='day' && b.k!=='night').pop() || blocksOf(d)[0];
  const GROUP = /[,\s]*\(?\bgrupa\s+[A-Z0-9]\)?$/i;                         // „łaźnia parowa, grupa A” i „grupa B” to jeden seans w dwóch turach
  const countOf = b => { const L = sessions(b), g = L.filter(r=>GROUP.test(r.n||'')); return L.length - g.length + new Set(g.map(r=>r.n.replace(GROUP, ''))).size; };
  const seanse = (n, calm) => `${n} ${calm ? plural(n, 'spokojny seans', 'spokojne seanse', 'spokojnych seansów') : plural(n, 'seans', 'seanse', 'seansów')}`;
  const WORD = ['','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem'], OF = ['','jednego','dwóch','trzech','czterech','pięciu','sześciu','siedmiu'];

  /* ── program połączony ze strony obiektu a plan wpisany wcześniej do portalu ──
     Obiekt sam wskazał, skąd brać program, więc w AWDay zastępuje on dawny plan w całości: w pasku dni, w „najbliższych ceremoniach” i w „Dziś w saunie”.
     Zostaje tylko zwykły plan tygodnia, w dni, o których program milczy, i zmiany z panelu. */
  const taken = new Map();
  function rowsOf(d){                                                      // seanse z godzinami, a gdy obiekt ich nie podał, początek i koniec bloku
    const main = mainOf(d), L = blocksOf(d).filter(b=>b.k!=='day' || (d.blocks||[]).length===1);
    return L.flatMap(b=>{ const S = sessions(b), n = b.topic || (b===main ? d.title : b.name); return S.length ? S.map(r=>({ t:r.t, n:nb(r.n) || n })) : [{ t:b.from, ...(b.to>b.from || b.to<'05:00' ? { end:b.to } : {}), n }]; });
  }
  function adopt(id){
    if(id==null) return void Object.keys(W.AUFGUSS_PROGRAMS||{}).forEach(k=>adopt(k));
    const P = programOf(id), key = String(id); if(!P || !P.owner || taken.get(key)===P) return; taken.set(key, P);
    const was = DP.plan(id), week = was && !was.noBase && !was.demoBase && !was.demo && !was.expired ? was.base : null, last = lastOf(P), by = new Map(P.days.map(d=>[d.date, d])), special = [];
    for(let d = A.addDays(A.todayISO(), -1); d<=last; d = A.addDays(d, 1)){
      const x = by.get(d), who = x ? [...(x.guests||[]), ...(x.hosts||[])] : [];
      if(x) special.push({ date:d, mode:'only', label:x.title, src:url(x.url) || url(P.shop), rows:x.closed ? [] : rowsOf(x), note:who.length ? `${who.length>1 ? 'Prowadzą' : 'Prowadzi'}: ${who.join(', ')}.`.replace('..', '.') : '' });
      else if(!week || !DP.pickBase(week, dow(d)).length) special.push({ date:d, mode:'only', label:'Bez ceremonii w programie', rows:[] });
    }
    const N = Object.assign({}, DP.DATA[key], { base:week || {}, special, assign:false, demo:false, demoBase:false, src:url(P.shop) || (was && was.src) || '', valid:`program do ${numDate(last)}` });
    ['duty','dutyDefault','dutyDemo'].forEach(k=>delete N[k]); if(!week){ N.until = last; N.note = ''; } DP.DATA[key] = N;
  }

  // dzień do kalendarza; zmiana z panelu obiektu ma pierwszeństwo przed programem ze strony
  function view(id, P, d, G){
    const T = (P.themes||{})[d.theme], o = (DP.overrides()[id]||{}).days, D = o && o[d.date] ? DP.resolve(id, d.date) : null;
    if(D){ const closed = !D.rows.length, title = D.label || (closed ? 'Nieczynne' : 'Plan zmieniony przez obiekt');
      return { d, D, own:true, closed, special:false, theme:'', title, short:closed ? 'Nieczynne' : D.label || 'Inny plan', plus:[] }; }
    const g = G && !d.closed && G[d.date]; if(g){ const L = g.d.filter(n=>!(d.guests||[]).includes(n)); if(L.length) d = Object.assign({}, d, { hosts:L, given:typeof g.mine==='string' ? g.mine : '', lead:t=>{ const x = (g.at||[]).filter(r=>r[0]===t), n = blocksOf(d).filter(b=>b.k!=='day').flatMap(sessions).filter(r=>r.t===t).length; return x.length===1 && n<2 ? x[0][2] : []; } }); }   // grafik prowadzących, który obiekt sam dodał w panelu
    return { d, own:false, closed:!!d.closed, special:!!d.special, theme:d.special || d.closed ? '' : d.theme || '', title:d.title,
      short:d.closed ? 'Nieczynne' : !d.special && T && T.short || d.title.split(': ')[0], plus:(d.blocks||[]).map(b=>EXTRA[b.k]).filter(Boolean) };
  }
  // czy tego dnia można jeszcze na coś przyjść
  function alive(v){
    if(v.closed) return false; const t = A.todayISO(); if(v.d.date!==t) return v.d.date>t;
    return v.own ? v.D.rows.some(r=>at(r.t)>nowMin()) : (v.d.blocks||[]).some(b=>{ const S = sessions(b); return S.length ? at(S[S.length-1].t)>nowMin() : endOf(b)>nowMin(); });
  }

  function money(id){
    const o = DP.objectOf(id) || {}, M = W.AWMoney;
    return v => (M ? M.fmt(v, M.ofCountry(o.country)) : `${v} ${o.country==='Polska' ? 'zł' : '€'}`).replace(/ /g, '\u00a0');
  }
  // ceny zmienne: rising = rosną razem ze sprzedażą, stale = sprawdzone zbyt dawno, żeby je podawać
  const PRICE_DAYS = 2, OLD_DAYS = 7;
  function prices(id, P, seen){
    const rising = P.priceMode==='rising', T = P.priceAt && !isNaN(new Date(P.priceAt)) ? new Date(P.priceAt) : null, own = String(P.priceChecked || P.checked).slice(0, 10), day = isDay(seen) && seen<own ? seen : own;
    const stale = rising && !(diff(day, A.todayISO())<=PRICE_DAYS), f = money(id);
    return { rising, stale, day, hour:T && day===own ? `${T.getHours()}:${String(T.getMinutes()).padStart(2, '0')}` : '', tag:v=>v==null || stale ? '' : `${rising ? 'od\u00a0' : ''}${f(v)}` };
  }
  // link tylko do kogoś, kto ma profil w portalu; „Łukasz M.” to zwykły tekst
  function person(name){
    const n = A.norm(name), p = n.includes(' ') && !/\.$/.test(name.trim()) ? A.allPeople().find(x=>A.norm(x.name)===n) : null;
    return p ? `<a class="aw-link" href="${esc(p.href || A.masterHref(p.name))}">${esc(name)}</a>` : esc(name);
  }

  /* ── wydarzenia portalu ── */
  function eventsFor(id){
    const P = programOf(id); if(!P) return [];
    const o = DP.objectOf(id) || {}, venue = () => ({ name:DP.nice(o.name) || P.name, city:o.city || '', country:o.country || '', flag:o.flag || '' }), out = [];
    const add = (d, b, x) => out.push({ id:`program-${id}-${d.date}${x.key||''}`, real:true, title:x.title, type:x.type, scope:'lokalne', start:d.date, end:d.date, time:b.from, endTime:b.to,
      venue:venue(), objId:Number(id), src:url(b.url) || url(d.url), masters:[...(x.guests||[]).map(name=>({ name, role:'gość specjalny', free:true })), ...(x.hosts||[]).filter(n=>(P.people||{})[n]).map(name=>({ name, role:P.people[name] }))], rankingPoints:0, planDay:true, desc:x.desc });
    const sales = (P.online ? 'Bilety kupuje się przez internet, na stronie obiektu.' : 'Bilety na stronie obiektu.') + (P.priceMode==='rising' ? ' Im wcześniej, tym taniej.' : '');
    P.days.filter(d=>!d.closed).forEach(d=>{
      const main = mainOf(d);
      (d.blocks||[]).filter(b=>b.k==='family').forEach(b=>add(d, b, { key:'-family', title:b.name, type:'ceremonia', desc:[b.note, sales].filter(Boolean).join(' ') }));
      if(d.special && main) add(d, main, { title:d.title, type:'noc-aufguss', guests:d.guests, hosts:d.hosts,   // people: prowadzący ze stroną w portalu i ich rola
        desc:[d.text, d.hosts && d.hosts.length ? `${(d.guests||[]).length ? 'Z zespołu obiektu' : d.hosts.length>1 ? 'Prowadzą' : 'Prowadzi'}: ${d.hosts.join(', ')}.`.replace('..', '.') : '', sales].filter(Boolean).join(' ') });
    });
    return out;
  }

  /* ── plan wybranego dnia ── */
  function blockHtml(d, b, st, fmt){
    const S = sessions(b), n = countOf(b), late = S.filter(r=>min(r.t)<300), named = S.some(r=>r.n), state = r => st.get(r.t) || {};
    const mark = r => { const s = state(r); return s.k==='past' ? '<span class="aw-sr"> (zakończony)</span>' : s.txt ? `<span class="aw-prog__st">${s.txt}</span>` : ''; };
    const lead = r => { const L = d.lead ? d.lead(r.t) : []; return L.length ? `<span class="aw-prog__m">${esc(L.join(', '))}</span>` : ''; };
    const cls = r => state(r).k ? ` class="is-${state(r).k}"` : '';
    const more = b.count>n ? b.count : 0, price = [...(b.incl||[]).map(esc)];   // more: obiekt zapowiada więcej seansów, niż podał godzin
    const inside = b.k!=='day' ? [] : blocksOf(d).filter(x=>x!==b && !['day','night','family'].includes(x.k) && min(x.from)>=min(b.from) && endOf(x)<=endOf(b));   // bilet całodzienny obejmuje krótsze bloki
    if(inside.length) price.push(`wszystkie seanse w tych godzinach${inside.some(x=>x.count>countOf(x)) ? '' : `, razem ${inside.reduce((a, x)=>a+countOf(x), 0)}`}`); else if(more || n) price.push(seanse(more || n, b.calm));
    const what = price.length ? `W cenie ${and(price)}${b.calm && blocksOf(d).some(x=>x.topic) ? '. Bez programu wieczoru' : ''}.` : '';
    const notes = [more ? `Obiekt zapowiada ${WORD[more] || more} ${plural(more, 'seans', 'seanse', 'seansów')}, na razie podał godziny ${OF[n] || n}.` : '',b.split ? `Przy podziale na grupy ostatni seans także o ${esc(b.split)}.` : '', S.length>n ? 'Seans z dopiskiem „grupa” odbywa się w turach, wchodzisz na jedną z nich.' : '',
      late.length ? `Po północy, czyli już ${A.dateShort(A.addDays(d.date, 1))}: ${and(late.map(r=>esc(r.t)))}.` : '', esc(b.note||'')].filter(Boolean);
    const own = url(b.url) && b.url!==d.url ? `<a class="aw-link" href="${esc(b.url)}" target="_blank" rel="noopener">Bilety: ${esc(b.name.toLowerCase())}${NEW}</a>` : '';
    return `<li class="aw-prog__b"><span class="aw-prog__h">${esc(b.from)}–${esc(b.to)}</span>
      <div class="aw-prog__in"><h5 class="aw-prog__n">${esc(b.topic || b.name)}</h5>${what ? `<p class="aw-prog__w">${what}</p>` : ''}
        ${S.length ? named ? `<ol class="aw-prog__rows">${S.map(r=>`<li${cls(r)}><span class="t">${esc(r.t)}</span><span>${esc(nb(r.n))}${lead(r)}${mark(r)}</span></li>`).join('')}</ol>`
          : `<ol class="aw-prog__times">${S.map(r=>`<li${cls(r)}><span class="t">${esc(r.t)}</span>${lead(r)}${mark(r)}</li>`).join('')}</ol>` : ''}
        ${notes.length ? `<p class="aw-prog__bn">${notes.join(' ')}</p>` : ''}${own}</div>
      <span class="aw-prog__p">${b.ok===false ? 'wyprzedane' : fmt(b.price)}</span></li>`;
  }
  function dayHtml(id, P, v, next, uid){
    const d = v.d, t = A.todayISO(), pr = prices(id, P), fmt = pr.tag, day = `<button type="button" class="aw-prog__go" data-go="cal">${I.calendar}<span>Kalendarz programu</span></button>`;
    const head = `<div class="aw-prog__top"><h3 class="dp-day" id="${uid}-day" tabindex="-1">${esc(DP.dayName(d.date))}</h3>${day}</div>`;
    const near = next ? `<p class="aw-prog__next">Najbliższy dzień z seansami: <button type="button" class="dp-go" data-pick="${next}">${esc(dayText(next))}</button>.</p>` : '';
    if(v.gap) return `${head}<p class="aw-prog__t">Tego dnia obiekt nie zapowiada wydarzeń</p>${near}`;
    if(v.closed) return `${head}<p class="aw-prog__t">${esc(v.title)}</p><p class="aw-prog__txt">Tego dnia obiekt jest nieczynny.</p>${near}`;
    const over = d.date===t && !alive(v), night = d.date<t, topic = blocksOf(d).find(b=>b.topic), late = topic && blocksOf(d).some(b=>b.calm) ? topic.from : '';   // late: temat dnia zaczyna się dopiero wieczorem
    // godziny seansów na dziś: „Teraz trwa”, „Za 40 min” liczy wspólny plan dnia
    const rows = blocksOf(d).flatMap(sessions).filter((r, i, L)=>L.findIndex(x=>x.t===r.t)===i).sort((a, b)=>at(a.t)-at(b.t)), st = new Map();
    DP.states({ day:d.date, rows }).forEach((s, i)=>st.set(rows[i].t, s));
    const who = [[d.hosts, L=>L.length>1 ? 'Prowadzą' : 'Prowadzi'], [d.guests, L=>L.length>1 ? 'Goście specjalni' : 'Gość specjalny']].filter(([L])=>L && L.length)
      .map(([L, k])=>`<div><dt>${k(L)}</dt><dd>${L.map(person).join(', ')}</dd></div>`).join('');
    const extras = (d.extras||[]).filter(x=>x && x.n), buy = url(d.url) || url(P.shop), out = (d.blocks||[]).filter(b=>b.ok===false).length, sold = out>0 && out===d.blocks.length, when = `${numDate(P.checked)}${pr.hour ? `, godz. ${pr.hour}` : ''}`;
    return `${head}
      <p class="aw-prog__t${v.special ? ' is-special' : ''}"><span>${esc(d.title)}${late ? ` <span class="aw-prog__at">od ${esc(late)}</span>` : ''}</span>${v.special ? '<span class="aw-prog__tag">Wieczór specjalny</span>' : ''}</p>
      ${d.text ? `<p class="aw-prog__txt">${esc(d.text)}</p>` : ''}
      ${who ? `<dl class="aw-prog__who">${who}</dl>${d.given ? `<p class="aw-prog__w">Grafik podany przez obiekt, stan na ${numDate(d.given)}. Skład może się zmienić.</p>` : ''}` : ''}
      ${night ? `<p class="aw-prog__alert">Ten wieczór jeszcze trwa, do ${esc((d.blocks||[]).slice().sort((a, b)=>endOf(b)-endOf(a))[0].to)}.</p>` : over ? `<p class="aw-prog__alert">Dzisiejsze seanse już się skończyły.</p>${near}` : ''}
      <h4 class="aw-prog__sub">Seanse i bilety</h4>
      ${pr.rising && !sold ? `<p class="aw-prog__pr">${pr.stale ? 'Ceny rosną razem ze sprzedażą, więc aktualną sprawdzisz tylko na stronie obiektu.' : `Ceny z ${numDate(pr.day)}${pr.hour ? `, godz. ${pr.hour}` : ''}. Rosną razem ze sprzedażą, więc dziś mogą być wyższe.`}</p>` : ''}
      <ul class="aw-prog__blocks">${blocksOf(d).map(b=>blockHtml(d, b, st, fmt)).join('')}</ul>
      ${out && !sold ? `<p class="aw-prog__pr">Część biletów była wyprzedana przy ostatnim sprawdzeniu (${when}).</p>` : ''}
      ${d.tip ? `<p class="aw-prog__tip">${esc(d.tip)}</p>` : ''}
      ${extras.length ? `<h4 class="aw-prog__sub">Dopłaty i pakiety</h4><ul class="aw-prog__ex">${extras.map(x=>`<li><span>${esc(up(x.n))}</span>${fmt(x.price) ? `<b>${fmt(x.price)}</b>` : ''}</li>`).join('')}</ul>` : ''}
      ${over || night ? '' : actions(P, buy, sold, when)}`;
  }
  function actions(P, buy, sold, when){
    const busy = url(P.busy);
    return `<div class="aw-prog__buy">${P.online && !sold ? '<p><b>Bilety są praktycznie tylko w internecie.</b> Kup bilet przed przyjazdem, bo na miejscu prawie się ich nie sprzedaje.</p>' : ''}
      ${P.priceMode==='rising' && !sold ? '<p>Im wcześniej kupisz, tym taniej. Aktualna cena jest na stronie obiektu.</p>' : ''}
      ${sold ? `<p><b>Wyprzedane przy ostatnim sprawdzeniu</b> (${when}). Czasem ktoś oddaje bilet, więc możesz zajrzeć na stronę obiektu.</p>` : ''}
      <div class="aw-prog__acts">${buy ? `<a class="aw-btn" href="${esc(buy)}" target="_blank" rel="noopener">${sold ? 'Sprawdź bilety na stronie obiektu' : 'Kup bilet na stronie obiektu'}${NEW}</a>` : ''}
      ${busy ? `<a class="aw-link" href="${esc(busy)}" target="_blank" rel="noopener">Sprawdź obłożenie na żywo${NEW}</a>` : ''}</div></div>`;
  }

  /* ── sekcja: pasek 7 dni, plan dnia, kalendarz programu ── */
  let seq = 0;
  const live = new Map();                                                  // element → odrysowanie po zmianie dnia
  document.addEventListener('aw:day', ()=>live.forEach((f, el)=>el.isConnected ? f() : live.delete(el)));

  function mount(el, id, opts={}){
    const P = programOf(id), uid = `prog${++seq}`, phone = W.matchMedia('(max-width:767px)'), calm = W.matchMedia('(prefers-reduced-motion: reduce)');
    if(!P || !has(id)) return DP.mount(el, id, opts);                      // program się skończył: zwykły plan dnia sam mówi, gdzie szukać nowego
    let V, byDate, first, cur, filter = 'all', all = false, note = '';
    const load = () => {
      const D = daysOf(P), t = A.todayISO(), own = Object.keys((DP.overrides()[id]||{}).days||{}).filter(d=>isDay(d) && d>=t && d<=last && !D.some(x=>x.date===d)).map(date=>({ date, blocks:[] }));   // dzień wpisany w panelu, choć nie ma go w programie
      const G = DP.rosterOf(id); V = [...D, ...own].sort((a, b)=>a.date.localeCompare(b.date)).map(d=>view(id, P, d, G)); byDate = new Map(V.map(v=>[v.d.date, v])); first = V[0].d.date<t ? V[0].d.date : t; };
    // dzień, o którym program milczy: true, gdy obiekt ma na niego zwykły plan tygodnia
    const weekly = d => { const D = byDate.has(d) ? null : DP.resolve(id, d); return !!D && D.mode==='base' && D.rows.length>0 && !D.demo && !(DP.plan(id)||{}).demoBase; };
    const nextAlive = from => { const v = V.find(x=>x.d.date>=from && alive(x)); return v ? v.d.date : ''; };
    const $ = s => el.querySelector(s), last = lastOf(P), chipsOf = () => {
      const themes = Object.entries(P.themes||{}).map(([k, T])=>[k, T.short || T.name, V.filter(v=>v.theme===k).length]).filter(x=>x[2]), n = V.filter(v=>v.special).length;
      return [['all', 'Wszystkie dni', 0], ...(n ? [['special', 'Wieczory specjalne', n]] : []), ...themes]; };
    const fits = v => filter==='all' || (filter==='special' ? v.special : v.theme===filter);

    load();
    const ask = isDay(opts.day) ? opts.day : '', here = d => d>=first && d<=last;
    if(ask && !here(ask)) note = ask>last ? `Programu na ${A.dateLong(ask)} jeszcze nie ma. Obiekt podał go do ${A.dateLong(last)}.` : `${up(A.dateLong(ask))} już za nami. Pokazujemy najbliższy dzień.`;
    const start = () => { const t = A.todayISO(), n = weekly(t) ? DP.nearest(id, t, 1) : null; return n ? t : nextAlive(first) || first; };
    cur = here(ask) ? ask : start();

    el.classList.add('aw-prog');
    const src = url(P.shop) || url((DP.objectOf(id)||{}).website);
    const old = diff(P.checked, A.todayISO())>=OLD_DAYS, site = text => src ? `<a class="aw-link" href="${esc(src)}" target="_blank" rel="noopener">${text}${NEW}</a>` : text;
    el.innerHTML = `${old ? `<p class="aw-prog__alert is-old">Program może być nieaktualny. Ostatnio sprawdziliśmy go ${numDate(P.checked)}. Przed wizytą zajrzyj na ${site('stronę obiektu')}.</p>` : `<p class="aw-prog__src">Program ze ${site('strony obiektu')}, sprawdzony ${numDate(P.checked)}. Może się zmienić.</p>`}
      ${note ? `<p class="aw-prog__alert" role="status">${esc(note)}</p>` : ''}
      <div class="aw-prog__day" id="${uid}-plan"></div>
      <section class="aw-prog__cal" aria-labelledby="${uid}-h"><h3 class="aw-prog__calh" id="${uid}-h">Program na kolejne tygodnie</h3>
        <div class="aw-prog__chips" role="group" aria-label="Pokaż w kalendarzu"></div><p class="aw-prog__about" role="status"></p><div class="aw-prog__view"></div>
        <p class="aw-prog__end">Program sięga ${A.dateLong(last)}. Dalsze dni pokażemy, gdy obiekt je ogłosi.</p></section>`;
    const host = $('.aw-prog__day'), box = $('.aw-prog__view'), toc = document.querySelector('.aw-secnav');
    let shown = '';                                                        // pierwszy dzień paska

    /* pasek 7 dni: ten sam co na innych kartach (AWDay.mount). Gdy wybrany dzień jest dalej, pasek przeskakuje o pełne tygodnie; po końcu programu nie ma pustych zakładek */
    function strip(){
      shown = A.addDays(first, 7*Math.floor(diff(first, cur)/7));
      DP.mount(host, id, { start:shown, days:Math.min(7, diff(shown, last)+1), day:cur, onChange:d=>{ const by = shown && d!==cur; cur = d; paint(); if(by){ marks(); address(); } } });
      host.querySelectorAll('.dp-tab').forEach(b=>{ const v = byDate.get(b.dataset.day); if(v ? v.own : weekly(b.dataset.day)) return;
        b.querySelectorAll('.dp-tab__sq,.aw-sr').forEach(x=>x.remove()); b.classList.toggle('is-none', !v || v.closed);
        if(!v){ b.insertAdjacentHTML('beforeend', '<span class="aw-sr"> (bez wydarzeń)</span>'); return; }
        b.insertAdjacentHTML('beforeend', `${v.special || v.closed ? `<span class="dp-tab__sq dp-tab__sq--${v.closed ? 'off' : 'local'}" aria-hidden="true"></span>` : ''}<span class="aw-sr"> (${esc(v.title)}${v.special ? ', wieczór specjalny' : ''})</span>`); });
      const on = host.querySelector('.dp-tab[aria-selected="true"]'), row = host.querySelector('.dp-tabs'); if(on && row) row.scrollLeft = Math.max(0, on.offsetLeft-row.offsetLeft-16);
    }
    function paint(){
      const v = byDate.get(cur); let p = host.querySelector('.dp-panel'); if(!p){ host.innerHTML = '<div class="dp-panel"></div>'; p = host.firstChild; }
      const next = nextAlive(A.addDays(cur, 1));
      if(!v && !weekly(cur)) p.innerHTML = dayHtml(id, P, { gap:true, d:{ date:cur } }, next, uid);
      else if(v && !v.own) p.innerHTML = dayHtml(id, P, v, next, uid);
      else { const h = p.querySelector('.dp-day'); if(h){ h.id = `${uid}-day`; h.tabIndex = -1; }             // plan z panelu obiektu zostaje bez zmian, dopisujemy tylko bilety
        if(v && !v.closed && alive(v) && !p.querySelector('.aw-prog__buy')) p.insertAdjacentHTML('beforeend', actions(P, url(v.d.url) || url(P.shop), false)); }
    }
    function address(){ try{ const u = new URL(location.href); u.searchParams.set('day', cur); history.replaceState(history.state, '', u); }catch(e){} }
    function go(node, focus){                                              // przewija tylko wtedy, gdy celu nie widać
      if(focus) focus.focus({ preventScroll:true });
      if(!node) return; const r = node.getBoundingClientRect(), top = parseFloat(getComputedStyle(node).scrollMarginTop) || 72;   // tyle zajmują przyklejone paski
      if(r.top<top || r.top>W.innerHeight*.55) node.scrollIntoView({ block:'start', behavior:calm.matches ? 'auto' : 'smooth' });
    }
    function show(d, by){
      if(!isDay(d) || !here(d)) return; const a = $('.aw-prog__alert[role=status]'); if(a && by) a.remove();
      cur = d; if(diff(shown, d)<0 || diff(shown, d)>6 || !host.querySelector(`.dp-tab[data-day="${d}"]`)) strip(); else host.querySelector(`.dp-tab[data-day="${d}"]`).click();
      paint(); marks(); if(by) address();
    }

    /* kalendarz: na komputerze siatka miesięcy, na telefonie lista dni */
    const label = v => `${dayText(v.d.date)}: ${v.title}${v.special ? ', wieczór specjalny' : ''}${v.plus.length ? `, także ${v.plus.map(x=>x==='nocka' ? 'saunowa nocka' : 'saunowanie rodzinne').join(' i ')}` : ''}`;
    const from = v => { const p = v.own ? [] : (v.special ? [mainOf(v.d)] : v.d.blocks||[]).filter(b=>b && b.ok!==false && b.price!=null).map(b=>b.price); return p.length && !prices(id, P).stale ? `od ${money(id)(Math.min(...p))}` : ''; };
    function grid(){
      const t = A.todayISO(), months = [...new Set(V.map(v=>v.d.date.slice(0, 7)))];
      return months.map(m=>{
        const L = V.filter(v=>v.d.date.startsWith(m)), a = monday(L[0].d.date), z = L[L.length-1].d.date, weeks = Math.floor(diff(a, z)/7)+1, name = `${up(MON[+m.slice(5)-1])} ${m.slice(0, 4)}`;
        const cell = d => { if(!d.startsWith(m) || d<first) return '<td></td>'; const v = byDate.get(d), n = +d.slice(8), num = `<span class="aw-prog__d${d===t ? ' is-today' : ''}">${n}</span>`;
          if(!v || !fits(v)) return `<td class="is-off">${num}</td>`;
          return `<td aria-selected="${d===cur}"><button type="button" class="aw-prog__c${v.special ? ' is-special' : ''}${v.closed ? ' is-closed' : ''}" data-day="${d}" tabindex="-1"${d===t ? ' aria-current="date"' : ''} aria-label="${esc(label(v))}">${num}<span class="aw-prog__s">${esc(v.short)}</span>${v.plus.map(x=>`<span class="aw-prog__x">+ ${x}</span>`).join('')}</button></td>`; };
        return `<h4 class="aw-prog__mh" id="${uid}-m${m}">${name}</h4><table class="aw-prog__m" role="grid" aria-labelledby="${uid}-m${m}" aria-describedby="${uid}-keys"><thead><tr>${[1,2,3,4,5,6,0].map(i=>`<th scope="col" abbr="${DOW[i]}">${DOW2[i]}</th>`).join('')}</tr></thead>
          <tbody>${Array.from({ length:weeks }, (_, w)=>`<tr>${Array.from({ length:7 }, (_, i)=>cell(A.addDays(a, w*7+i))).join('')}</tr>`).join('')}</tbody></table>`;
      }).join('') + `<p class="aw-sr" id="${uid}-keys">Między dniami przechodzisz strzałkami. Enter pokazuje plan dnia.</p>`;
    }
    function list(){
      const t = A.todayISO(), L = V.filter(fits), cut = filter==='all' && !all, lim = A.addDays(monday(first), 13);
      const weeks = new Map(); L.filter(v=>!cut || v.d.date<=lim).forEach(v=>{ const k = monday(v.d.date); if(!weeks.has(k)) weeks.set(k, []); weeks.get(k).push(v); });
      return [...weeks].map(([k, W_])=>{ const z = A.addDays(k, 6);
        return `<div class="aw-prog__wk"><h4 class="aw-prog__wh">${A.dateShort(k<first ? first : k, z>last ? last : z)}</h4><ul>${W_.map(v=>{ const d = v.d.date;
          return `<li><button type="button" class="aw-prog__li${v.special ? ' is-special' : ''}${v.closed ? ' is-closed' : ''}" data-day="${d}" aria-pressed="${d===cur}"${d===t ? ' aria-current="date"' : ''} aria-label="${esc(label(v))}${from(v) ? `, ${from(v)}` : ''}">
            <span class="aw-prog__ld"><b>${+d.slice(8)}</b><span>${d===t ? 'dziś' : DOW2[dow(d)]}</span></span><span class="aw-prog__lt"><b>${esc(v.special ? v.title : v.short)}</b>${v.plus.length ? `<span>+ ${v.plus.join(', ')}</span>` : ''}</span><span class="aw-prog__lp">${from(v)}</span></button></li>`; }).join('')}</ul></div>`; }).join('')
        + (cut && L.some(v=>v.d.date>lim) ? `<button type="button" class="aw-btn aw-btn--secondary aw-prog__more" data-go="all">Pokaż cały program do ${A.dateShort(last)}</button>` : '');
    }
    function about(){
      const L = V.filter(fits), near = L.find(alive), when = near ? ` Najbliższy: <button type="button" class="dp-go" data-pick="${near.d.date}">${esc(dayText(near.d.date))}</button>.` : '', T = (P.themes||{})[filter];
      $('.aw-prog__about').innerHTML = filter==='all' ? (Object.keys(P.themes||{}).length ? 'Wieczory mają swoje tematy. Wybierz temat, a powiemy, na czym polega i kiedy wypada.' : '')
        : filter==='special' ? `Wieczory z osobnym programem albo z gośćmi.${when}` : T ? `<b>${esc(T.name)}.</b> ${esc(T.text||'')}${when}` : '';
    }
    function draw(){
      const chips = chipsOf(); if(!chips.some(c=>c[0]===filter)) filter = 'all';
      if(phone.matches && !all && diff(monday(first), cur)>13) all = true;   // dzień z adresu musi być na liście
      $('.aw-prog__chips').innerHTML = chips.length>1 ? chips.map(([k, n, c])=>`<button type="button" class="aw-chip" data-f="${esc(k)}" aria-pressed="${k===filter}">${k==='special' ? '<span class="aw-prog__sq" aria-hidden="true"></span>' : ''}${esc(n)}${c ? ` (${c})` : ''}</button>`).join('') : '';
      about(); box.className = `aw-prog__view ${phone.matches ? 'is-list' : 'is-grid'}`; box.innerHTML = phone.matches ? list() : grid();
      if(toc) el.style.setProperty('--prog-top', `${toc.offsetHeight}px`);
      marks();
    }
    const cells = () => [...box.querySelectorAll('[data-day]')];
    function marks(){                                                      // zaznaczenie i jedno miejsce fokusu w siatce
      const L = cells(), hold = L.find(b=>b.dataset.day===cur) || L[0];
      L.forEach(b=>{ const on = b.dataset.day===cur; if(b.closest('td')){ b.closest('td').setAttribute('aria-selected', String(on)); b.tabIndex = b===hold ? 0 : -1; } else b.setAttribute('aria-pressed', String(on)); });
    }
    function focusCell(b){ if(!b) return; cells().forEach(x=>{ if(x.closest('td')) x.tabIndex = x===b ? 0 : -1; }); b.focus(); }

    el.onclick = e=>{                                                      // onclick: ponowny mount nie dokłada drugiej obsługi
      const f = e.target.closest('[data-f]'), g = e.target.closest('[data-go]'), pick = e.target.closest('[data-pick]'), c = e.target.closest('.aw-prog__view [data-day]');
      if(f){ filter = f.dataset.f; draw(); $(`[data-f="${filter}"]`).focus(); }
      else if(g && g.dataset.go==='all'){ const was = cells().length; all = true; draw(); const b = cells()[was]; if(b) b.focus(); }
      else if(g){ const d = byDate.has(cur) ? cur : (V.find(v=>v.d.date>cur) || V[V.length-1]).d.date, cell = () => box.querySelector(`[data-day="${d}"]`);   // dnia bez programu nie ma w kalendarzu: najbliższy po nim
        if(!cell()){ filter = 'all'; if(phone.matches) all = true; draw(); } go(phone.matches ? cell() : $('.aw-prog__calh'), cell()); }
      else if(pick || c){ show((pick || c).dataset[pick ? 'pick' : 'day'], true); go(host, $(`#${uid}-day`)); }
    };
    box.onkeydown = e=>{
      const b = e.target.closest('td [data-day]'); if(!b || e.ctrlKey || e.metaKey || e.altKey) return;
      const L = cells(), i = L.indexOf(b), d = b.dataset.day, K = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, PageUp:-28, PageDown:28 }[e.key]; let to = null;
      if(K && Math.abs(K)===1) to = L[i+K];                                // w filtrze: następny pasujący dzień
      else if(K){ const goal = A.addDays(d, K), S = L.filter(x=>K>0 ? x.dataset.day>d : x.dataset.day<d); to = S.sort((x, y)=>Math.abs(diff(x.dataset.day, goal))-Math.abs(diff(y.dataset.day, goal)))[0]; }
      else if(e.key==='Home' || e.key==='End'){ const w = L.filter(x=>monday(x.dataset.day)===monday(d)); to = e.key==='Home' ? w[0] : w[w.length-1]; }
      else return;
      e.preventDefault(); focusCell(to);
    };
    const turn = () => { if(el.isConnected) draw(); else phone.removeEventListener('change', turn); };
    phone.addEventListener('change', turn);

    strip(); paint(); draw();
    live.set(el, ()=>{ if(!has(id)) return DP.mount(el, id, {}); load(); if(!here(cur)) cur = start(); strip(); paint(); draw(); });
    return { show:d=>show(d), open(d){ if(!isDay(d) || !here(d)) return false; show(d, true); go(host, $(`#${uid}-day`)); return true; }, get day(){ return cur; } };
  }

  W.AWProgram = { has, mount, eventsFor, adopt, prices:(id, seen)=>{ const P = programOf(id); if(!P) return { rising:false, stale:false, day:'' }; const { rising, stale, day } = prices(id, P, seen); return { rising, stale, day }; } };
})();
