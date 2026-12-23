/* aufguss.world, wyszukiwarka sklepu: window.AWShopSearch. Używa jej shop.html, działa też w node (testy).
     const szukaj = AWShopSearch.create({ products, sellerOf, norm });
     szukaj('mięta do polewania') → {
       main:[produkt…],                 najpierw trafienia w nazwie, potem w podtytule, marce, kategorii i wariantach
       also:{ title, items:[…] }|null,  ten sam zapach, ale do czego innego (np. na lód zamiast do polewania)
       more:[produkt…],                 słowo jest tylko w opisie albo parametrach: osobna grupa pod wynikami
       scents:Set|null,                 zapach, o który chodzi: karta pokazuje wtedy właściwy wariant
       phrase:true|false }              cały wpisany tekst naprawdę jest w opisie albo parametrach produktów z „more”
     szukaj.suggest('wachlaz') → 'wachlarz' (najbliższe słowo ze sklepu, gdy to literówka) albo ''
   Słowa porównujemy bez polskich znaków i końcówek. „Ręcznik” nie pasuje do „ręcznie”, a kolor miętowy to nie zapach mięty.
   Zdania o sposobie użycia (pole how) nie biorą udziału w szukaniu. */
(function(W){
  'use strict';
  const STOP = new Set('do na z ze w we i dla o od po u a oraz lub albo the for of mit fur van voor'.split(' '));
  const END = ['iami','iach','iego','iemu','ami','ach','ego','emu','iem','ymi','imi','ych','ich','em','ym','im','om','ow','ej','ia','ie','iu','y','i','a','e','u','o'];
  function stem(w){
    if(w.length<4 || /\d/.test(w)) return w;
    const e = END.find(x=>w.endsWith(x) && w.length-x.length>=(x.length>2 ? 4 : 3)), s = e ? w.slice(0, -e.length) : w;
    return s.length>=5 && s.endsWith('ek') ? s.slice(0,-2)+'k' : s;      // olejek → olejk, czapek → czapk
  }
  // inne nazwy tych samych rzeczy, także ze stron marek
  const SAME = { poncho:'ponczo', ponchos:'ponczo', solny:'sol', solna:'sol', solne:'sol', hamam:'hammam', peling:'peeling', facher:'wachlarz', faecher:'wachlarz', waaier:'wachlarz', fan:'wachlarz', wiaderko:'wiadro', cebrzyk:'wiadro', kubel:'wiadro', emmer:'wiadro', lyzka:'chochla', kelle:'chochla', lepel:'chochla', ladle:'chochla',
    voucher:'bon', kapelusz:'czapka', hat:'czapka', muts:'czapka', mutze:'czapka', oil:'olejek', aroma:'olejek', aromat:'olejek', eteryczny:'olejek', eteryczne:'olejek', eterycznych:'olejek', badjas:'szlafrok', skirt:'kilt', lodowa:'lod', lodowe:'lod', lodowy:'lod', lodowych:'lod', lodowej:'lod' };
  const ROOT = [[/^welnian/,'welna'],[/^lnian/,'len'],[/^bawelnian/,'bawelna'],[/^drewnian/,'drewno'],[/^waflow/,'wafel'],[/^filcow/,'filc'],[/^frott/,'frotte'],[/^miedzian/,'miedz']];   // „wełniane” to rzeczy z wełny
  const same = w => SAME[w] || (ROOT.find(([re])=>re.test(w))||[])[1] || w;
  // zapach po rdzeniu słowa: ten sam zestaw co filtr „Zapach”
  const SCENT = [['mieta', /^(miet|mint|menthol|mentol|munt|minz|pfefferminz)/], ['eukaliptus', /^(eukal|eucal)/], ['cytrusy', /^(cytrus|citrus)/], ['iglaste', /^(iglast|iglak|lesn)/], ['kwiaty', /^kwiat/], ['ziola', /^ziol/], ['drewno', /^(drzewn|zywic)/], ['slodkie', /^slodk/], ['korzenne', /^korzen/], ['dym', /^(dymn|dymu|dym$|kadzidl)/]];
  const NOTE = /^(miet|mint|menthol|mentol|eukal|cytr|pomarancz|mandaryn|limonk|yuzu|bergamot|sosn|swierk|limb|jodl|jalow|modrzew|kosodrzew|sandal|cedr|hinoki|kadzid|paczul|lawend|roz[aey]|rozan|jasmin|ylang|rozmaryn|tymian|szalw|wanili|karmel|miod|cynamon|gozdzik|kardamon|imbir)/;   // nuta w składzie: szukamy po niej, nie po całej grupie zapachów
  const USE = [['polewanie', /^(polewan|polewac|polewk)/], ['okadzanie', /^(okadz|kadzeni)/], ['dom', /^(dyfuzor|diffuser)/]];
  // „ręcznik do aufgussu”, „do wachlowania”, Aufguss Towel, Waving Towel, Wedeltuch i wapperdoek to jedna kategoria
  const TOWEL = /\b(recznik\w*|towel\w*|handtuch|handdoek) (do |dla |na )?(aufgus\w*|wachlowan\w*|machan\w*|naparz\w*|ceremoni\w*|saunamistrz\w*)|\b(aufguss|waving|wafting|wedel|sauna master) ?(towel|recznik|tuch|handtuch)\w*|\b(wapperdoek|wedeltuch|wedelhandtuch|aufgusstuch|opgiethanddoek)\w*/;
  const CAT = { olejki:['olejk','zapach'], reczniki:['recznik'], wachlarze:['wachlarz'], czapki:['czapk'], kilty:['kilt'], odziez:['odziez','ubran'], kosmetyki:['kosmetyk'], akcesoria:['akcesori'], bony:['bon','podarunk','podarunek','prezent'] };   // słowo, które oznacza całą kategorię
  const NEAR = { chochle:['chochl','wiadr','lod'], hammam:['hammam','pestemal'] };                                     // kategorie z różnymi rzeczami: podnoszą trafienie, ale same go nie dają

  function create({ products, sellerOf, norm }){
    const words = (...t) => norm(t.flat(4).filter(Boolean).join(' ')).split(' ').filter(Boolean).map(same).map(w=>({ w, s:stem(w) }));
    const IX = products.map((p, order)=>{
      const s = sellerOf(p), spec = (re, neg) => (p.specs||[]).filter(([k])=>re.test(k)!==!!neg).map(x=>x[1]);
      const line = ((s.lines||[]).find(l=>l.id===p.line)||{}).name;
      return { p, order, full:norm(p.name), first:norm(p.name).split(' ')[0], brand:s.type==='marka' ? words(s.name) : [], scented:!!(p.scents||[]).length || p.cat==='olejki' || p.cat==='kosmetyki',
        name:words(p.name), sub:words(p.sub, s.name, (s.owner||{}).name, s.series, s.type==='marka' ? 'marka' : '', spec(/^Nazwa u marki$/)),
        mid:words(line, (p.variants||[]).flatMap(v=>v.options.map(o=>o.label||o)), spec(/^(Nuty|Zapach|Zapachy|W kompozycji|Materiał|Surowiec|Drewno)$/), p.useNote, p.gift ? 'prezent podarunek upominek' : '', s.city, s.country),
        said:norm([p.desc, p.specs].flat(3).filter(Boolean).join(' ')),
        text:words(p.desc, spec(/^(Nazwa u marki|Nuty|Zapach|Zapachy|W kompozycji|Materiał|Surowiec|Drewno)$/, true)) };
    });
    // słowo do trzech liter musi być całym słowem: „fit” to nie „fitness”
    const hit = (list, t) => list.some(x=>x.s===t.s || (t.s.length>=4 ? x.w.startsWith(t.s) : t.w.length>=4 && x.w.startsWith(t.w)));

    /* ── Literówki: najbliższe słowo z nazw, marek, wariantów i kategorii. Krótkie słowa mogą się różnić o jedną literę, od ośmiu liter o dwie. ── */
    const VOCAB = new Map(), learn = (t, n) => String(t||'').split(/[\s,.;:()„”"/×+]+/).forEach(o=>{ const w = norm(o); if(w.length>=4 && !/[\d ]/.test(w)){ const x = VOCAB.get(w); if(x) x.n += n; else VOCAB.set(w, { o:o.toLowerCase(), n }); } });
    'wachlarz wachlarze ręcznik ręczniki olejek olejki zapach chochla wiadro czapka czapki kilt kilty ponczo szlafrok spodnie peeling mydło hammam mięta eukaliptus lawenda cytryna pomarańcza sosna limba świerk kadzidło akcesoria bon bony'.split(' ').forEach(w=>learn(w, 50));
    products.forEach(p=>{ const s = sellerOf(p); learn(p.name, 3); learn(p.sub, 2); if(s.type==='marka') learn(s.name, 5); (p.variants||[]).forEach(v=>v.options.forEach(o=>learn(o.label||o, 1))); });
    function away(a, b, max){                                                   // odległość z zamianą sąsiednich liter; przerywa po przekroczeniu max
      if(Math.abs(a.length-b.length)>max) return max+1;
      let two = [], one = Array.from({ length:b.length+1 }, (_, i)=>i);
      for(let i=1; i<=a.length; i++){
        const now = [i]; let low = i;
        for(let j=1; j<=b.length; j++){ const c = a[i-1]===b[j-1] ? 0 : 1; let v = Math.min(one[j]+1, now[j-1]+1, one[j-1]+c); if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) v = Math.min(v, two[j-2]+1); now[j] = v; if(v<low) low = v; }
        if(low>max) return max+1; two = one; one = now;
      }
      return one[b.length];
    }
    function suggest(q){
      let changed = false;
      const out = String(q||'').trim().split(/\s+/).map(o=>{
        const w = norm(o); if(w.length<4 || /[\d ]/.test(w) || STOP.has(w) || VOCAB.has(w) || IX.some(d=>[d.brand, d.name, d.sub, d.mid, d.text].some(l=>hit(l, { w, s:stem(w) })))) return o;
        const max = w.length>=8 ? 2 : 1; let best = null;
        VOCAB.forEach((x, v)=>{ if(v[0]!==w[0] && v[1]!==w[1]) return; if(w.length<5 && x.n<50) return; const d = away(w, v, max); if(d<=max && (!best || d<best.d || (d===best.d && x.n>best.n))) best = { d, n:x.n, o:x.o }; });
        if(!best) return o; changed = true; return best.o;
      }).join(' ');
      return changed ? out : '';
    }
    // ile warte jest jedno słowo w tym produkcie; 0 = nie ma go w nazwie, podtytule, marce, kategorii ani wariantach
    function score(d, t, alone){
      let n = hit(d.brand, t) ? 130 : hit(d.name, t) ? 100 + (stem(d.first)===t.s ? 10 : 0) : 0;
      if(!n && hit(d.sub, t)) n = 60;
      if(!n && hit(d.mid, t) && !(alone && t.note && !d.scented)) n = 40;     // sama „pomarańcza” to zapach, nie kolor wachlarza
      if((CAT[d.p.cat]||[]).includes(t.s) || (n && (NEAR[d.p.cat]||[]).includes(t.s))) n += 80;
      if(n && t.note && d.p.cat==='olejki') n += 70;      // kto wpisuje zapach, szuka najpierw olejku, a nie peelingu
      return n;
    }
    const find = function(q){
      let text = norm(String(q||'').replace(/(\d)\s*[x×]\s*(\d)/gi, '$1 $2')), cats = null, towel = false;
      const whole = text;
      if(TOWEL.test(text)){ towel = true; cats = new Set(['reczniki']); text = text.replace(TOWEL, ' ').replace(/\s+/g, ' ').trim(); }
      const all = text.split(' ').filter(w=>w && !STOP.has(w)).map(same).map(w=>{ const n = NOTE.exec(w); return { w, s:n ? n[0].replace(/^roz[aey]$/, 'roza') : stem(w), note:!!n }; });
      const want = new Set(), use = new Set(); let smell = false, oil = false, rest = [];
      all.forEach(t=>{
        const sc = SCENT.find(([, re])=>re.test(t.w)), u = USE.find(([, re])=>re.test(t.w));
        if(sc){ want.add(sc[0]); t.scent = 1; } else if(u){ use.add(u[0]); t.use = 1; }
        else if(/^zapach/.test(t.s)) smell = t.smell = true; else if(t.s==='olejk') oil = t.oil = true;
        else rest.push(t);
      });
      if(/\b(lod|lodu|lodzie|lodowa|lodowe)\b/.test(text) && (want.size || oil || smell)){ use.add('lod'); rest = rest.filter(t=>!/^(lod|lodu|lodzie|kul[aei])$/.test(t.w)); }
      if(!towel && all.length===1 && /^wachlowan/.test(all[0].w)){ cats = new Set(['reczniki','wachlarze']); rest = []; }
      // „do sauny” i „do aufgussu” pasuje tu do wszystkiego: liczą się dopiero, gdy nie ma innych słów
      const strict = rest.filter(t=>!/^(saun(a|y|e|ie|owy|owa|owe|owych|owego|owej)?|aufgussu|wachlowania)$/.test(t.w)); if(strict.length || want.size || use.size || cats || oil || smell) rest = strict;

      const rank = (list, toks) => list.map(d=>{ const sc = toks.map(t=>score(d, t, toks.length===1)); return { d, ok:sc.every(Boolean), n:sc.reduce((a,b)=>a+b, 0) + (whole.includes(' ') && d.full.includes(whole) ? 50 : 0) }; });
      const sorted = list => list.sort((a,b)=>b.n-a.n || a.d.order-b.d.order).map(x=>x.d.p);
      // sam napis: wszystkie słowa w nazwie, podtytule, marce, kategorii albo wariantach; reszta, jeśli słowo jest w opisie, trafia niżej
      const plain = toks => {
        const r = rank(IX, toks), main = r.filter(x=>x.ok);
        const more = r.filter(x=>!x.ok && toks.every(t=>score(x.d, t) || hit(x.d.text, t)) && !(toks.length===1 && toks[0].note && !x.d.scented));
        return { main:sorted(main), also:null, more:more.map(x=>x.d.p), scents:null, phrase:more.some(x=>x.d.said.includes(whole)) };
      };
      if(!all.length && !cats) return { main:[], also:null, more:[], scents:null };
      const meaning = want.size || use.size || cats || oil || smell;
      if(!meaning) return plain(rest);

      const inScent = p => !want.size || (p.scents||[]).some(x=>want.has(x)), inUse = p => !use.size || (p.use||[]).some(x=>use.has(x)), inCat = p => (!cats || cats.has(p.cat)) && (!oil || p.cat==='olejki') && (!(smell && !want.size) || p.cat==='olejki');
      const pick = f => rank(IX.filter(d=>f(d.p)), rest).filter(x=>x.ok).map(x=>({ ...x, n:x.n + (want.size && x.d.p.cat==='olejki' ? 60 : 0) + all.filter(t=>t.scent && hit(x.d.name, t)).length*40 }));
      let main = pick(p=>inScent(p) && inUse(p) && inCat(p)), also = null;
      if(main.length && want.size && (use.size || oil || rest.length)){
        const has = new Set(main.map(x=>x.d.p)), other = sorted(rank(IX.filter(d=>inScent(d.p) && !has.has(d.p)), []).map(x=>({ ...x, n:x.d.p.cat==='olejki' ? 60 : 0 })));
        if(other.length) also = { title:use.has('polewanie') ? 'Ten sam zapach, ale nie do polewania' : 'Inne produkty z tym zapachem', items:other };
      }
      // „miętowa chusta”, „chochla do polewania”: znaczenie nic nie dało, więc szukamy samych słów
      if(!main.length){
        const toks = all.filter(t=>!t.use || !rest.length), soft = plain(toks.filter(t=>!t.smell || toks.length===1));
        return soft.main.length || !rest.length ? soft : plain(rest);
      }
      return { main:sorted(main), also, more:[], scents:want.size ? want : null };
    };
    find.suggest = suggest;
    return find;
  }
  W.AWShopSearch = { create, stem };
  if(typeof module!=='undefined') module.exports = W.AWShopSearch;
})(typeof window!=='undefined' ? window : globalThis);
