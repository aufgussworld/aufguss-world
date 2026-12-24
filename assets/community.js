/* Opinie, recenzje i komentarze (karta obiektu, profil saunamistrza, turniej, wpis na blogu).
   AufgussComments.render(element, {
     type:       'object' | 'master' | 'tournament' | 'post',
     id:         id obiektu, turnieju albo wpisu; imię i nazwisko saunamistrza. Bez id bierzemy je z adresu strony (?id=, ?t=, ?name=),
     replyLabel: podpis odpowiedzi, np. 'Odpowiedź obiektu', sampleReply:false = bez przykładowej odpowiedzi (profil prawdziwej osoby),
     comments:   własna lista komentarzy zamiast przykładowych (np. pasujących do wpisu),
     own:        true = właściciel ogląda swój profil: bez formularza i zachęty do pisania opinii,
     h:          'h2' | 'h3', poziom nagłówków (domyślnie h3)
   })
   Zasady:
   - recenzja blogera pokazuje się tylko tam, gdzie jest jej temat (wpisy „Recenzja” z posts-data.js po objId albo nazwie; REVIEWS niżej),
   - zwykły portal nie pokazuje żadnych przykładów, tylko „Nie ma jeszcze komentarzy” i pole do napisania pierwszego (SHOW niżej),
   - w podglądzie (AW.preview w aw.js) opinie gości są przykładowe: neutralne zestawy bez nazw i szczegółów miejsca, dobierane po id, każda z dopiskiem;
     prawdziwej osobie nie dopisujemy ich także tam,
   - formularz stoi obok opinii, gdy blok ma co najmniej 960 px szerokości, a na węższym pod nimi,
   - wpisy użytkownika zostają w tej przeglądarce (localStorage aw_opinions).
   Styl jest tylko tutaj; strony nie nadpisują klas .cmt i .crit. */
(function(){
  if(window.AufgussComments) return;

  const SHOW = !(window.AW && AW.preview) || AW.preview.samples;          // przykładowe opinie, komentarze i recenzje: tylko w podglądzie
  const fakePerson = n => Object.values(window.AUFGUSS_PEOPLE||{}).some(l => l.some(p => p.demo && p.name===n));

  // rangi użytkowników
  const RANKS = { paz:{label:'Paź'}, giermek:{label:'Giermek'}, rycerz:{label:'Rycerz'}, chorazy:{label:'Chorąży'}, kawaleria:{label:'Kawaleria'}, krytyk:{label:'Bloger'} };
  const svg = d => `<svg class="aw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    fire:svg('<path d="M12 3c1.2 3-2 4.2-2 7a2 2 0 0 0 4 .2c2 1.8 3 3.8 3 5.8a5 5 0 0 1-10 0c0-3.8 3-6 5-9z"/>'),
    heart:svg('<path d="M20.8 8.6c0 5-8.8 10.4-8.8 10.4S3.2 13.6 3.2 8.6A4.4 4.4 0 0 1 12 6.9a4.4 4.4 0 0 1 8.8 1.7z"/>'),
    thumb:svg('<path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM7 11l4-8a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>'),
    reply:svg('<path d="M9 17l-5-5 5-5M4 12h12a4 4 0 0 1 4 4v2"/>'),
    close:svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  };
  const REACTIONS = [{k:'fire',label:'Rewelacja'},{k:'heart',label:'Serce'},{k:'thumb',label:'Popieram'}];

  const css = `
  .cmt{container-type:inline-size;}
  .cmt-cols>*{min-width:0;max-width:820px;}
  .cmt .sec{font-family:var(--f-display);font-weight:700;font-size:32px;line-height:1.05;margin:0;}
  .cmt .sec-sub{margin:var(--s2) 0 0;font-size:15px;color:var(--c-kelo);max-width:62ch;}
  .cmt-part + .cmt-part{margin-top:var(--s8);}
  .cmt-tag{display:inline-flex;align-items:center;min-height:24px;padding:0 8px;border-radius:var(--r-plate);background:var(--c-para);color:var(--c-sadza);font-size:13px;font-weight:600;line-height:1.3;}
  .cmt-tag--demo{background:transparent;box-shadow:inset 0 0 0 1px var(--c-kelo);color:var(--c-kelo);}
  .cmt-av{display:flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;border-radius:var(--r-photo);background:var(--c-para);color:var(--c-sadza);font-size:15px;font-weight:600;}
  .crit-card{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:var(--s2) var(--s4);margin-top:var(--s4);padding:var(--s4) 0;border-top:1px solid var(--c-linia);border-bottom:1px solid var(--c-linia);}
  .crit-who{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s1) var(--s2);font-size:17px;font-weight:600;}
  .crit-card .crit-t{margin:var(--s2) 0 0;font-family:var(--f-text);font-size:20px;font-weight:600;line-height:1.3;}
  .crit-card p{margin:var(--s1) 0 0;font-size:17px;line-height:1.5;}
  .crit-open{display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;font-size:15px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer;}
  .crit-score{align-self:start;display:inline-flex;align-items:baseline;gap:3px;padding:6px 10px;border-radius:var(--r-plate);background:var(--c-para);font-family:var(--f-display);font-weight:600;font-size:28px;line-height:1;font-variant-numeric:tabular-nums;}
  .crit-score .max{font-family:var(--f-text);font-size:13px;color:var(--c-kelo);}
  .cmt-list{list-style:none;margin:var(--s4) 0 0;padding:0;}
  .cmt-item{display:flex;gap:var(--s4);padding:var(--s4) 0;border-top:1px solid var(--c-linia);}
  .cmt-body{flex:1;min-width:0;}
  .cmt-top{display:flex;align-items:center;gap:var(--s1) var(--s2);flex-wrap:wrap;}
  .cmt-top .nm{font-size:17px;font-weight:600;}
  .cmt-top .dt{margin-left:auto;font-size:14px;color:var(--c-kelo);}
  .cmt-text{margin:var(--s1) 0 0;font-size:17px;line-height:1.55;overflow-wrap:anywhere;white-space:pre-line;}
  .cmt-actions{display:flex;align-items:center;gap:var(--s2);flex-wrap:wrap;margin-top:var(--s2);}
  .react,.reply-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 12px;border:0;border-radius:var(--r-control);background:var(--c-para);color:var(--c-sadza);font-size:15px;font-weight:600;cursor:pointer;font-variant-numeric:tabular-nums;}
  .react:hover{box-shadow:inset 0 0 0 1.5px var(--c-sadza);}
  .react.on{background:var(--c-sadza);color:var(--c-biel);}
  .react .aw-ico,.reply-btn .aw-ico{width:18px;height:18px;}
  .reply-btn{background:none;padding:0 8px;}
  .reply-btn:hover{text-decoration:underline;text-underline-offset:3px;}
  .cmt-replies{list-style:none;margin:var(--s3) 0 0;padding:0 0 0 var(--s4);border-left:1px solid var(--c-linia);}
  .cmt-reply + .cmt-reply{margin-top:var(--s3);}
  .cmt-reply.is-venue{padding:var(--s3) var(--s4);border-radius:var(--r-control);background:var(--c-para);}
  .cmt-reply .cmt-tag--demo{background:var(--c-recznik);}
  .reply-form{display:flex;gap:var(--s2);margin-top:var(--s2);}
  .cmt input,.cmt textarea{width:100%;border:0;border-bottom:1.5px solid transparent;border-radius:var(--r-control);background:var(--c-para);font:400 17px/1.5 var(--f-text);color:var(--c-sadza);}
  .cmt input{flex:1;min-width:0;height:44px;padding:0 12px;}
  .cmt textarea{display:block;min-height:96px;padding:12px;resize:vertical;}
  .cmt-add{margin-top:var(--s4);padding-top:var(--s4);border-top:1px solid var(--c-linia);}
  @container (min-width:960px){
    .cmt-cols:not(.is-solo){display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);column-gap:calc(2*var(--gutter));align-items:start;}
    .cmt-cols:not(.is-solo) .cmt-side{padding:var(--s5);border-radius:var(--r-control);background:var(--c-para);}
    .cmt-cols:not(.is-solo) .cmt-add{margin-top:0;padding-top:0;border-top:0;}
    .cmt-cols:not(.is-solo) .cmt-add textarea{min-height:140px;background:var(--c-biel);}
  }
  .cmt-add label{display:block;margin-bottom:var(--s2);font-size:17px;font-weight:600;}
  .cmt-add__a{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2) var(--s4);margin-top:var(--s3);}
  .cmt-add__a p{flex:1 1 260px;margin:0;font-size:14px;color:var(--c-kelo);}
  .cmt-empty{margin:var(--s4) 0 0;padding:var(--s4);border-radius:var(--r-control);background:var(--c-para);font-size:17px;}
  .cmt-none{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s3) var(--s6);padding:var(--s4) 0;border-top:1px solid var(--c-linia);border-bottom:1px solid var(--c-linia);} .cmt-none p{margin:0;font-size:17px;} .cmt .sec + .cmt-none{margin-top:var(--s4);}
  .cmt-status{min-height:1.5em;margin:var(--s2) 0 0;font-size:15px;font-weight:600;}
  .aw-modal.crit-win{max-width:640px;}
  .crit-win .crit-who{padding-right:96px;}
  .crit-win h2{margin-top:var(--s4);} .crit-win h2:focus{outline:none;}
  .crit-win .m-body p{margin-top:var(--s4);font-size:17px;line-height:1.6;}
  .crit-win .m-foot{margin-top:var(--s6);}
  @media(max-width:560px){
    .crit-card{grid-template-columns:minmax(0,1fr) auto;} .crit-card > .cmt-av{display:none;}
    .crit-card > div{display:contents;} .crit-card > div > *{grid-column:1 / -1;} .crit-card > div > .crit-who{grid-column:1;align-self:center;} .crit-score{grid-area:1 / 2;} .crit-open{justify-self:start;}
    .cmt-item{gap:var(--s3);} .cmt-item > .cmt-av{width:36px;height:36px;font-size:14px;}
    .cmt-top .dt{width:100%;margin-left:0;}
    .crit-win .crit-who{padding-right:88px;}
  }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ── przykładowe opinie: bez nazw, jezior, aren i innych szczegółów, które mogłyby przeczyć prawdziwemu miejscu ── */
  const c = (name, rank, date, text, reactions, replies) => ({ name, rank, date, text, reactions:reactions||{}, replies:replies||[] });
  const host = text => ({ venue:true, text });
  const SETS = {
    object:[
      [ c('Marek W.','rycerz','listopad 2026','Spokojna atmosfera i porządek. Wyszedłem wypoczęty, na pewno wrócę.',{fire:4,heart:2},[host('Dziękujemy za miłe słowa. Do zobaczenia!')]),
        c('Anna K.','chorazy','październik 2026','Przyjechałam na dwie godziny, a zostałam pół dnia. Warto zaplanować więcej czasu.',{heart:3,thumb:2}),
        c('Tomasz P.','giermek','wrzesień 2026','Przed pierwszą wizytą przeczytajcie zasady strefy saun. Wtedy wszystko jest jasne.',{thumb:5},[{name:'Kasia',rank:'paz',date:'wrzesień 2026',text:'Zgadzam się. Obsługa odpowiedziała też na wszystkie moje pytania.'}]) ],
      [ c('Ewa L.','rycerz','listopad 2026','Wracam tu regularnie i zawsze trafiam na życzliwą obsługę.',{heart:4,thumb:1}),
        c('Paweł D.','paz','październik 2026','Pierwszy raz w takim miejscu i od razu dobre wrażenie. Dziękuję za cierpliwość do początkujących.',{thumb:3},[host('Cieszymy się i zapraszamy ponownie.')]),
        c('Renata C.','giermek','sierpień 2026','Najlepiej wspominam ciszę. Nikt się nie spieszył, ja też nie.',{heart:2}) ],
      [ c('Natalia S.','chorazy','grudzień 2026','Dobre miejsce, żeby na kilka godzin odłożyć telefon. Tego potrzebowałam.',{heart:6,fire:1}),
        c('Grzegorz M.','rycerz','listopad 2026','Przed wyjazdem zajrzyjcie na stronę obiektu. Reszta jest prosta.',{thumb:7},[{name:'Iza',rank:'paz',date:'listopad 2026',text:'Dzięki, tak zrobię.'}]),
        c('Hubert J.','giermek','październik 2026','Przyjechałem sam, a po godzinie rozmawiałem już z innymi gośćmi. Dobry klimat.',{fire:2,thumb:1},[host('Miło to czytać. Zapraszamy znowu!')]) ],
      [ c('Karol B.','giermek','listopad 2026','Byłem z przyjaciółmi i każdy znalazł coś dla siebie.',{thumb:4}),
        c('Magda Z.','chorazy','październik 2026','Podobało mi się tempo: bez pośpiechu i z czasem na odpoczynek.',{heart:5},[host('Dziękujemy za opinię. Do zobaczenia przy następnej wizycie.')]),
        c('Joanna F.','rycerz','lipiec 2026','Jeśli ktoś lubi spokój, polecam przyjść zaraz po otwarciu.',{thumb:3}) ],
      [ c('Dorota H.','rycerz','grudzień 2026','Dla mnie to najlepszy pomysł na zimowy wieczór. Polecam też osobom, które dopiero zaczynają.',{heart:3,fire:2}),
        c('Łukasz T.','kawaleria','listopad 2026','Wszystko przebiegło sprawnie, od wejścia do wyjścia. Będę wracać.',{thumb:4},[host('Dziękujemy! Czekamy na kolejną wizytę.')]),
        c('Ola R.','paz','wrzesień 2026','Miałam sporo pytań przed pierwszą wizytą i dostałam na nie odpowiedź na miejscu.',{heart:2}) ],
    ],
    tournament:[
      [ c('Bartek S.','chorazy','październik 2026','Czytelny program i punktualne starty. Łatwo było zaplanować cały dzień.',{thumb:6},[host('Dziękujemy za przyjazd i doping!')]),
        c('Nina W.','rycerz','wrzesień 2026','Dobrze, że wyniki pojawiły się od razu po występach.',{thumb:3,heart:1}) ],
      [ c('Michał O.','rycerz','listopad 2026','Świetna publiczność. Każdy występ dostał porządne brawa.',{fire:7,heart:2}),
        c('Sylwia G.','giermek','październik 2026','Byłam pierwszy raz jako widz i szybko zrozumiałam, na co patrzą sędziowie.',{thumb:4},[host('Bardzo nas to cieszy. Zapraszamy na kolejną edycję.')]) ],
      [ c('Adam N.','kawaleria','wrzesień 2026','Dobra organizacja od wejścia po ogłoszenie wyników.',{thumb:5}),
        c('Kasia M.','rycerz','sierpień 2026','Najbardziej lubię to, że po występach można porozmawiać z zawodnikami.',{heart:4},[host('Dziękujemy, właśnie o to nam chodzi.')]) ],
    ],
  };
  /* saunamistrzowie: przykładowe opinie mają tylko osoby wymyślone. Prawdziwej osobie nie dopisujemy żadnej, także w podglądzie: ma puste miejsce i odnośnik do przykładu */
  const M1 = [ c('Ola R.','rycerz','listopad 2026','Spokojne wprowadzenie i dobre tempo. Na seansie był czas i na ciszę, i na muzykę.',{fire:5,heart:3},[host('Dziękuję! Do zobaczenia na kolejnym seansie.')]),
      c('Piotr Z.','giermek','październik 2026','Zasady wyjaśnione prosto, więc nawet za pierwszym razem czułem się pewnie.',{thumb:4}) ],
    M2 = [ c('Justyna M.','chorazy','listopad 2026','Zapachy dobrane z wyczuciem, nic nie przytłaczało. Chętnie przyjdę jeszcze raz.',{heart:6}),
      c('Rafał K.','rycerz','wrzesień 2026','Byłem już trzy razy i za każdym razem seans był trochę inny.',{fire:3,thumb:2},[host('Miło mi to czytać. Zapraszam ponownie!')]) ],
    M3 = [ c('Bartek S.','kawaleria','październik 2026','Widać dobre przygotowanie i uwagę na gości. Nikt nie był pozostawiony sam sobie.',{thumb:5,heart:1}),
      c('Nina W.','paz','sierpień 2026','Mój pierwszy seans i od razu chcę kolejny.',{fire:4},[host('Dziękuję i do zobaczenia!')]) ];
  const MASTER = { 'Hubert Halny':[...M1, ...M2], 'Lukas Weber':M3, 'Sanne de Vries':M2, 'Petra Nováková':M1, 'Tomasz Kowal':M3, 'Andrea Rossi':M2, 'Marek Grzenia':M1 };
  // recenzje spoza bloga: klucz to typ i id tematu
  const REVIEWS = {
    'master:Hubert Halny':[{ name:'Wojciech Kadź', score:'9,0', title:'Showman, który nie zapomina o rzemiośle', lead:'Hubert łączy widowisko z precyzją, a to rzadkie połączenie.', body:['Halny rozumie, że aufguss jest teatrem. Jego seanse mają dramaturgię, ale pod spodem jest solidne rzemiosło: praca temperaturą, aromatami i tempem.','Na dużej arenie potrafi utrzymać uwagę setek osób, a w małej saunie zbudować kameralny nastrój.'] }],
    'tournament:battle-of-gladiators':[{ name:'Ilona Brzoza', score:'8,6', title:'Turniej, który zrobił z aufgussu widowisko', lead:'The Battle of Gladiators to nie tylko rywalizacja, ale i święto społeczności.', body:['Eliminacje w poszczególnych krajach budują napięcie aż do finału. Widz od początku wie, o co toczy się gra.','Organizacja stoi na wysokim poziomie, choć przy takiej frekwencji finał jest dużym wyzwaniem.'] }],
  };
  const BLOG_SLUG = { 'Wojciech Kadź':'wojciech-kadz' };

  const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const plain = s => esc(String(s==null ? '' : s).replace(/\s+—\s+/g, ' – '));
  const plural = (n, one, few, many) => { const a = Math.abs(n)%100, b = a%10; return n===1 ? one : (b>=2 && b<=4 && (a<12 || a>14)) ? few : many; };
  const initials = name => String(name||'').split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join('').toUpperCase();
  const hash = s => { let h = 7; for(const ch of String(s)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
  const today = () => window.AW && AW.todayISO ? AW.todayISO() : new Date().toLocaleDateString('sv-SE');
  const when = iso => iso===today() ? 'dziś' : window.AW && AW.dateLong ? AW.dateLong(iso) : iso;

  /* wpisy użytkownika: tylko w tej przeglądarce; uszkodzony albo pełny zapis niczego nie psuje */
  const STORE = 'aw_opinions';
  function readStore(){ try{ const v = JSON.parse(localStorage.getItem(STORE)||'{}'); return v && typeof v==='object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
  function own(key){ const v = readStore()[key], ok = x => x && typeof x.text==='string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date); return { c:((v&&Array.isArray(v.c)) ? v.c : []).filter(ok), r:((v&&Array.isArray(v.r)) ? v.r : []).filter(x=>ok(x) && Number.isInteger(x.to)) }; }
  function saveOwn(key, v){ try{ const all = readStore(); if(v.c.length || v.r.length) all[key] = v; else delete all[key]; localStorage.setItem(STORE, JSON.stringify(all)); return true; }catch(e){ return false; } }

  function subjectId(cfg){
    if(cfg.id!=null && cfg.id!=='') return String(cfg.id);
    if(cfg.name) return String(cfg.name);
    const q = new URLSearchParams(location.search);
    return String((cfg.type==='tournament' ? q.get('t') : cfg.type==='master' ? q.get('name') || 'Maciej Piczura' : q.get('id') || q.get('name')) || '').trim();
  }
  function reviewsFor(type, id){
    if(!SHOW) return [];
    const out = (REVIEWS[`${type}:${id}`] || []).slice();
    if(type==='object' && id){
      const o = (window.AUFGUSS_OBJECTS||[]).find(x=>String(x.id)===id || x.name===id), P = window.AUFGUSS_POSTS||{}, AU = window.AUFGUSS_POST_AUTHORS||{};
      Object.entries(P).forEach(([slug, p])=>{
        if(p.cat!=='Recenzja' || !p.title) return;
        if(!(p.objId!=null ? String(p.objId)===(o ? String(o.id) : id) : p.obj && p.obj===(o ? o.name : id))) return;
        out.push({ name:(AU[p.author]||{}).name || 'Bloger', href:(AU[p.author]||{}).href, slug, score:p.score, title:p.title, lead:p.lead, body:p.body||[], date:p.date });
      });
    }
    return out;
  }
  function samplesFor(type, id){
    if(!SHOW || (type==='master' && window.AW && !fakePerson(id))) return [];
    if(type==='post') return ((window.AUFGUSS_POSTS||{})[id]||{}).comments || [];   // z danych wpisu, z własną datą; bez nich pusty stan z zaproszeniem
    if(type==='master') return MASTER[id] || [];
    const S = SETS[type] || SETS.object; return S[hash(id) % S.length];
  }

  /* okno recenzji: wspólne okno portalu (aw-modal), zamykane klawiszem Esc, kliknięciem w tło i przyciskiem */
  function openReview(r, from){
    let bg = document.getElementById('critModal');
    if(!bg){ bg = document.createElement('div'); bg.className = 'aw-modal-bg'; bg.id = 'critModal'; bg.innerHTML = '<div class="aw-modal crit-win" role="dialog" aria-modal="true" aria-labelledby="critTitle"></div>'; document.body.appendChild(bg); }
    const box = bg.firstElementChild;
    box.innerHTML = `<button type="button" class="aw-modal__close" data-close-modal>${ICON.close}<span>Zamknij</span></button>
      <div class="crit-who">${author(r)}${TAG_BLOG}</div>
      <h2 id="critTitle" tabindex="-1">${plain(r.title)}</h2>
      <p class="aw-modal__sub">${DEMO('Przykładowa recenzja')} Ocena ${esc(r.score)} na 10${r.date ? `, ${esc(r.date)}` : ''}</p>
      <div class="m-body">${(r.lead ? [r.lead] : []).concat(r.body||[]).map(p=>`<p>${plain(p)}</p>`).join('')}</div>
      ${r.slug ? `<p class="m-foot"><a class="aw-link" href="post.html?id=${encodeURIComponent(r.slug)}">Otwórz wpis na blogu</a></p>` : ''}`;
    if(from) from.focus({ preventScroll:true });
    if(window.AW && AW.openModal) AW.openModal(bg); else bg.classList.add('is-open');
    setTimeout(()=>{ box.scrollTop = 0; box.querySelector('h2').focus({ preventScroll:true }); }, 60);
  }
  const TAG_BLOG = '<span class="cmt-tag">Bloger</span>';
  const DEMO = t => `<span class="cmt-tag cmt-tag--demo">${esc(t)}</span>`;
  const author = r => { const s = BLOG_SLUG[r.name], href = r.href || (s && `blog.html?blog=${s}`); return href ? `<a class="aw-link" href="${esc(href)}">${esc(r.name)}</a>` : `<span>${esc(r.name)}</span>`; };

  let seq = 0;
  function render(mount, cfg){
    if(!mount) return;
    cfg = cfg||{};
    const type = SETS[cfg.type] || ['master','post'].includes(cfg.type) ? cfg.type : 'object', id = subjectId({ ...cfg, type }), key = `${type}:${id}`, post = type==='post', H = cfg.h==='h2' ? 'h2' : 'h3', n0 = `cmt${++seq}`;
    const REVIEW = reviewsFor(type, id), SAMPLES = JSON.parse(JSON.stringify(SHOW && cfg.comments || samplesFor(type, id)));
    if(cfg.sampleReply===false && !fakePerson(id)) SAMPLES.forEach(x => { x.replies = (x.replies||[]).filter(r => !r.venue); });   // prawdziwa osoba niczego nie mówi w przykładach
    const demoWord = post ? 'Przykładowy komentarz' : 'Przykładowa opinia', replyWord = 'Przykładowa ' + lower(cfg.replyLabel || 'Odpowiedź');
    const reacted = {}; // { nr komentarza: Set(reakcje) }

    const rankTag = r => r && RANKS[r] ? `<span class="cmt-tag">${RANKS[r].label}</span>` : '';
    const reactLabel = (ci, r) => { const on = !!(reacted[ci] && reacted[ci].has(r.k)); return { on, n:((SAMPLES[ci].reactions||{})[r.k]||0) + (on ? 1 : 0) }; };
    const reactHTML = ci => REACTIONS.map(r=>{ const { on, n } = reactLabel(ci, r); return `<button type="button" class="react${on ? ' on' : ''}" data-ci="${ci}" data-rk="${r.k}" aria-pressed="${on}" aria-label="${r.label}: ${n}" title="${r.label}">${ICON[r.k]}<span aria-hidden="true">${n}</span></button>`; }).join('');
    const replyHTML = x => x.venue
      ? `<li class="cmt-reply is-venue"><div class="cmt-top">${DEMO(replyWord)}</div><p class="cmt-text">${plain(x.text)}</p></li>`
      : x.mine!=null ? `<li class="cmt-reply"><div class="cmt-top"><span class="nm">Ty</span><span class="dt">${esc(when(x.date))}</span></div><p class="cmt-text">${esc(x.text)}</p><button type="button" class="reply-btn" data-del-reply="${x.mine}">Usuń odpowiedź</button></li>`
      : `<li class="cmt-reply"><div class="cmt-top"><span class="nm">${esc(x.name)}</span>${rankTag(x.rank)}${DEMO('Przykładowa odpowiedź')}<span class="dt">${esc(x.date||'')}</span></div><p class="cmt-text">${plain(x.text)}</p></li>`;
    const itemHTML = (x, ci, mine) => { const replies = (x.replies||[]).concat(mine.r.map((r, i)=>({ ...r, mine:i })).filter(r=>r.to===ci));
      return `<li class="cmt-item"><span class="cmt-av" aria-hidden="true">${esc(initials(x.name))}</span><div class="cmt-body">
        <div class="cmt-top"><span class="nm">${esc(x.name)}</span>${rankTag(x.rank)}${DEMO(demoWord)}${x.date ? `<span class="dt">${esc(x.date)}</span>` : ''}</div>
        <p class="cmt-text">${plain(x.text)}</p>
        <div class="cmt-actions">${reactHTML(ci)}<button type="button" class="reply-btn" data-reply="${ci}" aria-expanded="false" aria-controls="${n0}-r${ci}">${ICON.reply}<span>Odpowiedz<span class="aw-sr">: ${esc(x.name)}</span></span></button></div>
        <div class="reply-slot" id="${n0}-r${ci}"></div>
        ${replies.length ? `<ul class="cmt-replies">${replies.map(replyHTML).join('')}</ul>` : ''}</div></li>`; };
    const mineHTML = (x, i) => `<li class="cmt-item is-mine"><span class="cmt-av" aria-hidden="true">Ty</span><div class="cmt-body"><div class="cmt-top"><span class="nm">Ty</span><span class="dt">${esc(when(x.date))}</span></div><p class="cmt-text">${esc(x.text)}</p>
        <div class="cmt-actions"><button type="button" class="reply-btn" data-del="${i}">Usuń ${post ? 'komentarz' : 'opinię'}</button></div></div></li>`;

    function subText(mine){
      const n = SAMPLES.length, m = mine.c.length;
      const demo = post ? `${n} ${plural(n,'przykładowy komentarz','przykładowe komentarze','przykładowych komentarzy')}` : `${n} ${plural(n,'przykładowa opinia','przykładowe opinie','przykładowych opinii')}`;
      const yours = post ? `${m} ${plural(m,'Twój komentarz','Twoje komentarze','Twoich komentarzy')}` : `${m} ${plural(m,'Twoja opinia','Twoje opinie','Twoich opinii')}`;
      if(!n && !m) return '';
      return `${[m ? yours : '', n ? demo : ''].filter(Boolean).join(' i ')}. ${m ? '' : post ? 'Dołącz do rozmowy.' : 'Dodaj pierwszą prawdziwą i zbieraj rangi, od Pazia do Kawalerii.'}`.trim();
    }
    let form = false;   // pusty dział to jedna linia z przyciskiem; formularz otwiera się dopiero po kliknięciu
    function draw(say, focus){
      const mine = own(key), sub = subText(mine);
      mount.classList.add('cmt');
      if(!form && !post && !cfg.own && !SHOW && !REVIEW.length && !SAMPLES.length && !mine.c.length){
        mount.innerHTML = `<${H} class="sec">Opinie gości</${H}><div class="cmt-none"><p>${esc(cfg.empty || 'Nie ma jeszcze opinii.')}</p><button type="button" class="aw-btn aw-btn--secondary" data-first>Dodaj pierwszą opinię</button></div><p class="cmt-status" role="status"></p>`;
        if(say) setTimeout(()=>{ mount.querySelector('.cmt-status').textContent = say; }, 30);
        return;
      }
      mount.innerHTML = `
        <div class="cmt-cols${cfg.own ? ' is-solo' : ''}"><div>${REVIEW.length ? `<div class="cmt-part"><${H} class="sec">${plural(REVIEW.length,'Recenzja blogera','Recenzje blogerów','Recenzje blogerów')}</${H}>
          ${REVIEW.map((r, i)=>`<article class="crit-card"><span class="cmt-av" aria-hidden="true">${esc(initials(r.name))}</span>
            <div><div class="crit-who">${author(r)}${TAG_BLOG}${DEMO('Przykładowa recenzja')}</div><h3 class="crit-t">${plain(r.title)}</h3><p>${plain(r.lead)}</p>
            <button type="button" class="crit-open" data-crit="${i}" aria-haspopup="dialog">Czytaj całą recenzję<span class="aw-sr">: ${plain(r.title)}</span></button></div>
            ${r.score ? `<span class="crit-score"><span class="aw-sr">Ocena </span>${esc(r.score)}<span class="max">/10</span></span>` : ''}</article>`).join('')}</div>` : ''}
        <div class="cmt-part"><${H} class="sec">${post ? 'Komentarze' : 'Opinie gości'}</${H}>
          ${sub && !cfg.own ? `<p class="sec-sub">${sub}</p>` : ''}
          ${SAMPLES.length || mine.c.length ? `<ul class="cmt-list">${mine.c.map(mineHTML).join('')}${SAMPLES.map((x, i)=>itemHTML(x, i, mine)).join('')}</ul>`
            : `<p class="cmt-empty">${post ? 'Nie ma jeszcze komentarzy. Masz pytanie albo własne doświadczenie? Napisz pierwszy.' : cfg.own ? 'Nie ma jeszcze komentarzy.' : cfg.empty ? esc(cfg.empty) : `Nie ma jeszcze opinii. ${{ master:'Masz wrażenia po seansie?', tournament:'Masz wrażenia z zawodów?' }[type] || 'Masz wrażenia po wizycie?'} Napisz pierwszą.`}${SHOW && type==='master' && !fakePerson(id) ? ' Prawdziwym osobom nie dopisujemy przykładowych opinii. Jak będą wyglądać, zobaczysz na profilu <a class="aw-link" href="saunamaster.html?name=Hubert%20Halny#opinie">Huberta Halnego</a>, który jest osobą wymyśloną.' : ''}</p>`}</div></div>
          <div class="cmt-side">${cfg.own ? '' : `<form class="cmt-add" novalidate><label for="${n0}-t">${post ? 'Twój komentarz' : 'Twoja opinia'}</label>
            <textarea id="${n0}-t" maxlength="2000" aria-describedby="${n0}-n ${n0}-s"></textarea>
            <div class="cmt-add__a"><button type="submit" class="aw-btn">${post ? 'Dodaj komentarz' : 'Dodaj opinię'}</button><p id="${n0}-n">Portal jest w wersji pokazowej: Twój wpis zobaczysz tylko Ty, w tej przeglądarce.</p></div>
          </form>`}
          <p class="cmt-status" id="${n0}-s" role="status"></p></div></div>`;
      const status = mount.querySelector('.cmt-status');
      if(say) setTimeout(()=>{ status.textContent = say; }, 30); // po narysowaniu, żeby czytnik ekranu zauważył zmianę
      if(focus){ const el = mount.querySelector(focus); if(el){ if(!el.matches('button,a,input,textarea')) el.tabIndex = -1; el.focus({ preventScroll:true }); } }
    }
    const fail = 'Nie udało się zapisać. Pamięć przeglądarki jest pełna albo wyłączona.';

    if(!mount.dataset.cmtReady){
      mount.dataset.cmtReady = '1';
      mount.addEventListener('click', e=>{ const b = e.target.closest('button'); if(b && mount.contains(b)) mount._cmt.click(b); });
      mount.addEventListener('submit', e=>{ e.preventDefault(); mount._cmt.submit(e.target); });
      mount.addEventListener('keydown', e=>{ if(e.key==='Escape' && e.target.closest('.reply-form')){ e.stopPropagation(); mount._cmt.closeReply(e.target.closest('.reply-slot')); } });
    }
    mount._cmt = {
      click(b){
        const d = b.dataset;
        if(d.first!=null){ form = true; return draw('', 'textarea'); }
        if(d.crit!=null) return openReview(REVIEW[+d.crit], b);
        if(d.rk){ const ci = +d.ci, S = reacted[ci] = reacted[ci] || new Set(); S.has(d.rk) ? S.delete(d.rk) : S.add(d.rk);
          const r = REACTIONS.find(x=>x.k===d.rk), { on, n } = reactLabel(ci, r); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${r.label}: ${n}`); b.querySelector('span').textContent = n; return; }
        if(d.reply!=null){ const slot = document.getElementById(b.getAttribute('aria-controls')); if(slot.firstChild) return this.closeReply(slot);
          b.setAttribute('aria-expanded', 'true'); slot.innerHTML = `<form class="reply-form" data-to="${d.reply}" novalidate><input type="text" maxlength="1000" aria-label="Twoja odpowiedź" placeholder="Twoja odpowiedź"><button type="submit" class="aw-btn aw-btn--sm">Wyślij</button></form>`; slot.querySelector('input').focus(); return; }
        if(d.del!=null || d.delReply!=null){ const m = own(key), list = d.del!=null ? m.c : m.r; list.splice(+(d.del!=null ? d.del : d.delReply), 1); const ok = saveOwn(key, m); draw(ok ? 'Usunięto.' : fail, '.cmt-part:last-child .sec'); }
      },
      submit(f){
        const reply = f.classList.contains('reply-form'), field = f.querySelector('input,textarea'), text = field.value.trim();
        if(!text){ mount.querySelector('.cmt-status').textContent = reply ? 'Wpisz treść odpowiedzi.' : post ? 'Wpisz treść komentarza.' : 'Wpisz treść opinii.'; field.focus(); return; }
        const m = own(key); if(reply) m.r.push({ to:+f.dataset.to, text, date:today() }); else { m.c.unshift({ text, date:today() }); }
        if(!saveOwn(key, m)){ mount.querySelector('.cmt-status').textContent = fail; return; } // tekst zostaje w polu
        draw(reply ? 'Odpowiedź dodana.' : post ? 'Komentarz dodany.' : 'Opinia dodana.', reply ? `[data-reply="${+f.dataset.to}"]` : '.cmt-item.is-mine');
      },
      closeReply(slot){ slot.innerHTML = ''; const b = mount.querySelector(`[aria-controls="${slot.id}"]`); if(b){ b.setAttribute('aria-expanded', 'false'); b.focus(); } },
    };
    draw();
  }

  window.AufgussComments = { render, RANKS, samples:samplesFor };
})();
