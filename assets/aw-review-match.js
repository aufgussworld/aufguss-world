/* AWReviewMatch: skąd jest recenzja blogera albo vlogera. Wspólny dla stron, panelu, serwisu i narzędzi (przeglądarka: window.AWReviewMatch, Node: require).
     visit(tytuł)                  „2016.11.05-06 - Silesian Towel Fight 4” → { from:'2016-11-05', to:'2016-11-06', event:'Silesian Towel Fight 4' }; sam miesiąc: from:'2013-08'; bez daty: null
     match(miejsce, obiekty)       „Termy Rzymskie - Czeladź” → { sure: numer obiektu albo null, list:[{ id, score }] }, najwyżej 5 tropów od najlepszego
     film(tytuł, obiekty, opis)    to samo z tytułu filmu, a gdy tytuł nie wystarcza, także z początku opisu
   obiekty: [{ id, name, city }], czyli window.AUFGUSS_OBJECTS. „sure” znaczy, że nazwa się zgadza i drugi trop jest wyraźnie słabszy. Sama miejscowość nigdy nie wystarcza.
   Moduł niczego nie zapisuje. O przypisaniu decyduje człowiek albo wcześniejsza decyzja o tym samym miejscu. Test: tools/testy/reviews.js */
(function(root, make){ const M = make(); if(typeof module==='object' && module.exports) module.exports = M; else root.AWReviewMatch = M; })(typeof self!=='undefined' ? self : this, function(){
  'use strict';
  /* ── data i wydarzenie ── */
  const pad = n => String(n).padStart(2, '0'), real = (y, m, d) => { const t = new Date(Date.UTC(y, m-1, d)); return y>=1990 && y<2100 && t.getUTCMonth()===m-1 && t.getUTCDate()===d; };
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const DAY = /^\s*(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})(?!\d)/, MONTH = /^\s*(\d{4})[.\-/](\d{1,2})(?![\d.\-/])/, COUNTED = /^\.?\s*(urodzin|rocznic|lecie|edycj|turniej|runda|festiwal|geburtstag|jahre|anniversary|birthday)/i;
  const clean = s => String(s||'').replace(/^[\s.,:;|\-–—]+/, '').replace(/\s+/g, ' ').trim();
  function visit(title){
    const s = String(title||''), a = DAY.exec(s);
    if(!a){ const m = MONTH.exec(s); return m && +m[2]>=1 && +m[2]<=12 && +m[1]>=1990 && +m[1]<2100 ? { from:`${m[1]}-${pad(m[2])}`, event:clean(s.slice(m[0].length)) } : null; }
    const [y, mo, d] = [+a[1], +a[2], +a[3]]; if(!real(y, mo, d)) return null;
    const from = iso(y, mo, d); let rest = s.slice(a[0].length), to = '', e;
    if((e = /^\s*[-–]\s*(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})(?!\d)/.exec(rest)) && real(+e[1], +e[2], +e[3])) to = iso(+e[1], +e[2], +e[3]);
    else if((e = /^\s*[-–]\s*(\d{2})[.\-/](\d{2})(?!\d)/.exec(rest)) && real(+e[1]<mo ? y+1 : y, +e[1], +e[2])) to = iso(+e[1]<mo ? y+1 : y, +e[1], +e[2]);
    else if((e = /^\s*[-–]\s*(\d{1,2})(?!\d)/.exec(rest)) && !COUNTED.test(rest.slice(e[0].length)) && real(y, mo, +e[1])) to = iso(y, mo, +e[1]);
    if(to && to>from) rest = rest.slice(e[0].length); else to = '';
    return to ? { from, to, event:clean(rest) } : { from, event:clean(rest) };
  }

  /* ── nazwy ── */
  const STOP = new Set('w i na do k u z pod nad przy the and am an der die das den im in zum und a o of de la le el spa hotel gmbh resort wellness'.split(' '));
  /* nazwy miejscowości i słowa, które portal zapisuje po polsku, a autorzy w swoim języku */
  const SAME = { therme:'termy', thermen:'termy', thermes:'termy', terme:'termy', thermal:'termy', vodny:'wodny', praha:'praga', prag:'praga', prague:'praga', bratislava:'bratyslawa', wien:'wieden', vienna:'wieden', krakau:'krakow', cracow:'krakow', warschau:'warszawa', warsaw:'warszawa', ostrava:'ostrawa', trnava:'trnawa', vilnius:'wilno', copenhagen:'kopenhaga', kobenhavn:'kopenhaga', munchen:'monachium', koln:'kolonia', budapest:'budapeszt', zurich:'zurych', edinburgh:'edynburg', stockholm:'sztokholm', riga:'ryga', milano:'mediolan', milan:'mediolan', bern:'berno', aachen:'akwizgran', debrecen:'debreczyn', ljubljana:'lublana', london:'londyn', karlovy:'karlowe', vary:'wary', ceske:'czeskie', budejovice:'budziejowice', liptovsky:'liptowski', mikulas:'mikulasz', druskininkai:'druskieniki' };
  const SOFT = /^(saun|welln|swiat$|svet$|welt$)/;   // w branży saunowej te słowa nic nie rozróżniają
  const norm = s => String(s||'').replace(/(\p{Ll})(\p{Lu}\p{Ll}{2,})/gu, '$1 $2').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[øœ]/g,'o').replace(/æ/g,'ae').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const words = s => [...new Set(norm(s).split(' ').filter(w => w.length>1 && !STOP.has(w) && !/^\d+$/.test(w)).map(w => SAME[w] || w))];
  /* odmiana: „Maltańskich” i „Maltańskie”, „Poznaniu” i „Poznań”; krótkie słowa po ucięciu końcówki: „Termach” i „Termy”, „Stawie” i „Staw” */
  const stem = w => w.replace(/(ach|ami|iem|em|om|ow|ie|a|e|i|o|u|y)$/, '');
  const alike = (a, b) => { if(a===b) return true; const s = stem(a); if(s.length>=4 && s===stem(b)) return true; const long = Math.max(a.length, b.length); if(Math.min(a.length, b.length)<4) return false; let n = 0; while(n<long && a[n]===b[n]) n++; return n>=long*0.75; };
  const has = (list, w) => list.some(x => alike(x, w));
  const NEAR = /\s+(k\.|koło|kolo|okolice|w okolicach|near|bei|nahe)\s+.*$/i;   // „k. Zakopanego” mówi, co jest obok, a nie gdzie to jest

  const known = new WeakMap();
  function base(venues){
    let b = known.get(venues); if(b) return b;
    const rows = venues.map(v => ({ id:v.id, full:norm(v.name), name:words(v.name), city:words(v.city) })), seen = new Map();
    rows.forEach(r => new Set([...r.name, ...r.city]).forEach(w => seen.set(w, (seen.get(w)||0)+1)));
    const top = Math.log((rows.length+1)/1.5), rare = w => Math.min(top, Math.log((rows.length+1)/((seen.get(w)||0)+0.5)))*(SOFT.test(w) ? 0.2 : 1);
    known.set(venues, b = { rows, rare, strong:top*0.8 }); return b;
  }
  const sum = (list, f) => list.reduce((s, w) => s+f(w), 0);
  function rank(text, B, r){
    const hitName = r.name.filter(w => has(text, w)), city = r.city.length>0 && r.city.filter(w => has(text, w)).length >= Math.min(2, r.city.length);
    const own = hitName.filter(w => !has(r.city, w)), all = [...r.name, ...r.city];
    return { id:r.id, city, inName:r.name.length ? sum(hitName, B.rare)/sum(r.name, B.rare) : 0, inText:text.length ? sum(text.filter(w => has(all, w)), B.rare)/sum(text, B.rare) : 0,
      mark:Math.max(0, ...own.map(B.rare)), long:own.some(w => B.rare(w)>=B.strong && (w.length>=5 || (w.length===4 && r.name.length>1 && hitName.length===r.name.length))) };
  }
  const answer = (list, good, gap) => {
    list = list.filter(x => x.score>0).sort((a, b) => b.score-a.score || a.id-b.id); const [a, b] = list;
    return { sure:a && good(a) && (!b || a.score-b.score>=gap) ? a.id : null, list:list.slice(0, 5).map(x => ({ id:x.id, score:Math.round(x.score*100)/100 })) };
  };
  function match(place, venues){
    if(!venues || !venues.length) return { sure:null, list:[] };
    const B = base(venues), bare = String(place||'').replace(NEAR, ''), text = words(bare); if(!text.length) return { sure:null, list:[] };
    const list = B.rows.map(r => { const x = rank(text, B, r); x.score = x.inText+x.inName+(x.city ? 0.4 : 0); return x; }).filter(x => x.inText>0.15);
    const other = x => Math.max(0, ...list.filter(y => y!==x).map(y => y.inText));   // bez miejscowości „Vabali” pasuje tak samo do Berlina, Hamburga i Düsseldorfu
    return answer(list, x => x.city ? x.mark>=B.strong || x.inName>=0.95 || (x.inText>=0.75 && x.mark>1.5) : x.inName>=0.7 && x.inText>=0.6 && x.mark>=B.strong && x.inText-other(x)>=0.2, 0.25);
  }
  function film(title, venues, about){
    if(!venues || !venues.length) return { sure:null, list:[] };
    const B = base(venues), look = s => { const text = words(s); if(!text.length) return { sure:null, list:[] };
      return answer(B.rows.map(r => { const x = rank(text, B, r); x.score = x.mark>0 ? x.inName*(x.city || x.long ? 1 : 0.5)+(x.city ? 0.5 : 0) : 0; return x; }).filter(x => x.score>0.3), x => x.city ? x.mark>=B.strong || x.inName>=0.9 : x.inName>=0.95 && x.long, 0.2); };
    /* bez miejscowości samo „Termy” to słaby trop: połowa punktów, żeby nie przesłaniał „Term Maltańskich” */
    const first = look(title); if(first.sure!==null || !about) return first;
    const more = look(`${title} ${String(about).slice(0, 500)}`); return more.sure!==null || !first.list.length ? more : first;
  }
  return { visit, match, film };
});
