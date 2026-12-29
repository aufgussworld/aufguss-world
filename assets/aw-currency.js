/* aufguss.world: waluty portalu (window.AWMoney). JEDYNE miejsce, w którym portal zna waluty, ich zapis i kursy.
   Korzystają: sklep (aw-shop.js), bilety na wydarzenia (aw-tickets.js), wejściówki i panel obiektu (aw-pricing.js, venue-panel.html), widżet (aw-widget.js).

   NOWA WALUTA = jeden wpis w TABLE. Reszta (zapis ceny, wybór w panelu obiektu, waluta domyślna kraju, sortowanie i filtr ceny,
   osobna suma w koszyku, wklejanie z Excela, metody płatności) działa z tabeli. Gotowe przykłady do odkomentowania są pod CHF.

   Pola wpisu:
     sign       znak przy kwocie ('zł', 'Kč'); before:true = znak przed kwotą ('CHF 45')
     name       nazwa w mianowniku; words = „ceny ___”, np. 'w koronach czeskich'
     decimals   0 = bez groszy (kwoty zaokrąglamy do pełnych), 2 = grosze, gdy cena nie jest okrągła
     rate       KURS POGLĄDOWY: ile złotych za 1 jednostkę. Służy tylko do sortowania, filtra ceny, dopisku „ok. … zł”
                i podpowiedzi cen w szablonach. Nic nie jest po nim rozliczane: każdy płaci w walucie sprzedawcy.
     per        w opisie kursu pokazujemy cenę za tyle jednostek („100 Kč = 17 zł”); domyślnie 1
     countries  kraje (nazwy jak w objects-data.js), w których to waluta domyślna; reszta krajów dostaje DEFAULT
     pay        metody płatności przy bilecie; domyślnie karta, Google Pay, Apple Pay

   API: fmt(n, kod) → '1 290 Kč'      round(n, kod)        ofCountry('Czechy') → 'CZK'      codes(), get(kod), label(kod), words(kod), pay(kod)
        toBase(n, kod) → w złotych     fromBase(n, kod)     sample(zł, kod) → okrągła cena przykładowa w tej walucie
        parse('1 290 Kč') → 1290 | null (puste) | NaN      strip('1 290 Kč') → '1 290'
        rateNote(['EUR','CZK']) → '1 € = 4,25 zł, 100 Kč = 17 zł'        inOrder({CZK:…, PLN:…}) → [['PLN',…],['CZK',…]] bez zer */
(function(){
  'use strict';
  if(window.AWMoney) return;

  const TABLE = {
    PLN:{ sign:'zł',  name:'złoty',             words:'w złotych',                 decimals:2, rate:1,    countries:['Polska'], pay:['BLIK','Karta','Szybki przelew'] },
    EUR:{ sign:'€',   name:'euro',              words:'w euro',                    decimals:2, rate:4.25 },
    CZK:{ sign:'Kč',  name:'korona czeska',     words:'w koronach czeskich',       decimals:0, rate:0.17, per:100, countries:['Czechy'] },
    CHF:{ sign:'CHF', name:'frank szwajcarski', words:'we frankach szwajcarskich', decimals:2, rate:4.5,  before:true, countries:['Szwajcaria'] },
    GBP:{ sign:'£',   name:'funt szterling',    words:'w funtach szterlingach',    decimals:2, rate:5,    countries:['Wielka Brytania'] },
    // HUF:{ sign:'Ft',  name:'forint',           words:'w forintach',               decimals:0, rate:0.011, per:1000, countries:['Węgry'] },
    // RON:{ sign:'lei', name:'lej rumuński',     words:'w lejach',                  decimals:2, rate:0.85, countries:['Rumunia'] },
    // SEK:{ sign:'kr',  name:'korona szwedzka',  words:'w koronach szwedzkich',     decimals:0, rate:0.38, per:100, countries:['Szwecja'] },
    // NOK:{ sign:'kr',  name:'korona norweska',  words:'w koronach norweskich',     decimals:0, rate:0.36, per:100, countries:['Norwegia'] },
    // DKK:{ sign:'kr.', name:'korona duńska',    words:'w koronach duńskich',       decimals:0, rate:0.57, per:100, countries:['Dania'] },
  };
  const BASE = 'PLN';       // waluta filtra ceny i sortowania
  const DEFAULT = 'EUR';    // kraj bez własnego wpisu w tabeli
  const PAY = ['Karta','Google Pay','Apple Pay'];
  const NB = '\u00a0';      // twarda spacja: kwota i znak waluty nie rozchodzą się do dwóch wierszy

  const codes = () => Object.keys(TABLE);
  // brak kodu = złote (starsze zapisy bez waluty); nieznany kod pokazujemy wprost, np. „1 200 HUF”; coś, co kodem nie jest, znika (kwoty trafiają prosto do HTML)
  const get = code => { const c = String(code || BASE); if(Object.hasOwn(TABLE, c)) return TABLE[c]; const x = /^[a-z]{3}$/i.test(c) ? c : ''; return { sign:x, name:x, words:`w ${x}`, decimals:2, rate:1 }; };
  const ofCountry = country => codes().find(c => (TABLE[c].countries||[]).includes(country)) || DEFAULT;

  function round(n, code){ const k = get(code).decimals ? 100 : 1; return Math.round(Number(n)*k)/k; }
  function fmt(n, code){
    if(n==null || n==='' || isNaN(n)) return '';
    const c = get(code), v = round(n, code);
    const s = v.toLocaleString('pl-PL', { useGrouping:'always', minimumFractionDigits: v%1 ? 2 : 0, maximumFractionDigits:2 });
    return c.before ? `${c.sign}${NB}${s}` : `${s}${NB}${c.sign}`;
  }

  const toBase = (n, code) => n * get(code).rate;
  const fromBase = (n, code) => n / get(code).rate;
  // okrągła kwota przykładowa (szablony, podpowiedzi): 50 zł → 290 Kč, 12 €; w złotych bez zmian
  function sample(zl, code){
    if(!zl || !code || code===BASE) return zl;
    const v = fromBase(zl, code), mag = Math.floor(Math.log10(v));
    const step = v<1 ? Math.pow(10, mag) : v<10 ? 0.5 : Math.max(Math.pow(10, mag-1), get(code).decimals ? 1 : 10);
    return round(Math.round(v/step)*step, code) || 1;
  }
  function rateNote(list){
    return codes().filter(c => c!==BASE && (!list || list.includes(c)))
      .map(c => { const per = TABLE[c].per || 1; return `${fmt(per, c)}${NB}=${NB}${fmt(toBase(per, c), BASE)}`; }).join(', ');
  }

  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const SIGNS = new RegExp([...new Set(codes().flatMap(c => [c, TABLE[c].sign]))].sort((a,b)=>b.length-a.length).map(rx).join('|'), 'gi');
  const strip = s => String(s==null ? '' : s).replace(SIGNS, '').replace(/,[-–]+\s*$/, '').trim();     // „290,-” to zapis czeski
  function parse(s){
    let t = strip(s).replace(/\s/g, '');
    if(/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');     // „1.290,50”: kropka dzieli tysiące (zapis czeski i niemiecki)
    t = t.replace(',', '.'); return t==='' ? null : Number(t);
  }

  const label = code => { const c = get(code); return `${code}, ${c.name}${c.sign!==code ? ` (${c.sign})` : ''}`; };
  const words = code => get(code).words;
  const pay = code => get(code).pay || PAY;
  const inOrder = sums => Object.entries(sums).filter(([,v]) => v)
    .sort(([a],[b]) => { const o = codes(), i = o.indexOf(a), j = o.indexOf(b); return (i<0?99:i) - (j<0?99:j); });

  window.AWMoney = { TABLE, BASE, DEFAULT, codes, get, ofCountry, round, fmt, toBase, fromBase, sample, rateNote, strip, parse, label, words, pay, inOrder };
})();
