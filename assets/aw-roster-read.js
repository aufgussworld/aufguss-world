/* aufguss.world: odczyt grafiku prowadzących z pliku obiektu (Excel .xlsx, .csv, .tsv albo tabela wklejona ze schowka).
   Obiekt nie zmienia swojego arkusza: rozpoznajemy układ sami. Wszystko dzieje się w przeglądarce, plik nigdzie nie jest wysyłany.

   AWRosterRead.file(File)            → [{ name, grid }]             arkusze pliku; komórka to tekst, daty jako RRRR-MM-DD, godziny jako GG:MM
   AWRosterRead.text('…')             → [{ name:'', grid }]          tekst rozdzielony tabulatorami, średnikami albo przecinkami
   AWRosterRead.parse(sheets, { today, monday })  →
       { ok, kind, sheet, week, days:[{ date, duty:[osoby], at:[[godzina, osoby, sauna]] }], people, unread:[{ where, text }] }   albo { ok:false, text }
   Układy (kind): 'cols' daty w nagłówku, 'rows' dzień w wierszu, 'people' osoby kontra dni ze znacznikami. week: tabela ma same dni tygodnia, bez dat.
   Bez zgadywania: czego nie umiemy przypisać, tego nie pokazujemy, tylko wymieniamy w unread. */
(function(root){
  'use strict';
  const E = (code, text) => Object.assign(new Error(text), { code, text }), pad = n => String(n).padStart(2, '0'), iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const LIMIT = { bytes:8*1024*1024, part:40*1024*1024, rows:1500, cols:400, sheets:24 };
  const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').trim();
  const addDays = (d, n) => new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0, 10), dow = d => new Date(d+'T00:00:00Z').getUTCDay();
  const real = (y, m, d) => { const x = new Date(Date.UTC(y, m-1, d)); return x.getUTCMonth()===m-1 && x.getUTCDate()===d; };

  /* ── dni i miesiące w językach portalu ── */
  const DOW = [['niedziela','niedz','nd','ndz','sunday','sun','sonntag','so.','nedele','ne','zondag','zo','vasarnap'],['poniedzialek','pon','pn','monday','mon','montag','mo','pondeli','po','maandag','ma','hetfo'],['wtorek','wt','tuesday','tue','dienstag','di','utery','ut','dinsdag','kedd'],['sroda','sr','wednesday','wed','mittwoch','mi','streda','st','woensdag','wo','szerda'],
    ['czwartek','czw','cz','thursday','thu','donnerstag','do','ctvrtek','ct','donderdag','csutortok'],['piatek','pt','friday','fri','freitag','fr','patek','pa','vrijdag','vr','pentek'],['sobota','sob','sb','saturday','sat','samstag','sa','zaterdag','za','szombat']];
  const MON = [['stycz','jan','led'],['lut','feb','uno'],['marz','mar','brez'],['kwi','apr','dub'],['maj','may','mai','kvet','mei'],['czerw','jun','cervn'],['lip','jul','cervenc'],['sier','aug','srp'],['wrze','sep','zari'],['paz','okt','oct','rij'],['list','nov'],['gru','dez','dec','pros']];
  const dowIn = s => { for(const w of flat(s).split(/[\s,()/|]+/)){ const x = w.replace(/\.$/, ''); const i = DOW.findIndex(L=>L.includes(x) || L.includes(w)); if(i>=0) return i; } return -1; };
  const monIn = s => { const f = flat(s); let m = -1; f.split(/[^a-z]+/).forEach(w=>{ if(m<0 && w.length>2) m = MON.findIndex(L=>L.some(k=>w.startsWith(k))); }); return m; };
  // tytuł miesiąca: pełna nazwa albo skrót z rokiem; samo „Jan”, „Marek” czy „Maja” to imiona, nie miesiące
  const FULL = [['styczen','january','januar','januari','leden'],['luty','february','februar','februari','unor'],['marzec','march','marz','maart','brezen','marcius'],['kwiecien','duben','aprilis'],['maj','kveten','majus'],['czerwiec','juni','cerven','junius'],['lipiec','july','juli','cervenec','julius'],['sierpien','srpen','augustus','augusztus'],['wrzesien','september','zari','szeptember'],['pazdziernik','october','oktober','rijen'],['listopad','november'],['grudzien','december','dezember','prosinec']];
  function monthIn(s){ const y = /\b(20\d\d)\b/.exec(s), W = flat(s).split(/[^a-z]+/), k = FULL.findIndex(L=>W.some(w=>L.includes(w))), m = k>=0 ? k : y ? monIn(s) : -1; if(m>=0) return { m:m+1, y:y ? +y[1] : 0 }; const n = /^\s*(\d{1,2})[./-](20\d\d)\s*$/.exec(s); return n && +n[1]>=1 && +n[1]<=12 ? { m:+n[1], y:+n[2] } : null; }

  // data w komórce; month: miesiąc z tytułu, gdy w nagłówku są same numery dni
  function dateIn(cell, o){
    const s = String(cell).replace(/\s+/g, ' ').trim(); if(!s || s.length>40) return ''; let m, y = 0, d, mo;
    if((m = /\b(20\d\d)-(\d\d)-(\d\d)\b/.exec(s))) return real(+m[1], +m[2], +m[3]) ? m[0] : '';
    if((m = /(?:^|[^\d:])(\d{1,2})[./](\d{1,2})(?:[./]\s?(20\d\d|\d\d))?\.?(?![\d:])/.exec(s))){ d = +m[o.us ? 2 : 1]; mo = +m[o.us ? 1 : 2]; y = m[3] ? +(m[3].length===2 ? '20'+m[3] : m[3]) : 0; }
    else if((m = /(?:^|\D)(\d{1,2})\.? (\p{L}{3,})\.?(?: (20\d\d))?/u.exec(s)) && monIn(m[2])>=0){ d = +m[1]; mo = monIn(m[2])+1; y = +(m[3]||0); }
    else if(o.month && (m = /^(?:\p{L}+[.,]? ?)?(\d{1,2})\.?(?: ?[/|(]? ?\p{L}+\.?\)?)?$/u.exec(s)) && (/^\d{1,2}\.?$/.test(s) || dowIn(s)>=0)){ d = +m[1]; mo = o.month.m; y = o.month.y; }
    else return '';
    if(mo<1 || mo>12 || d<1) return ''; if(!y && o.month && o.month.m===mo) y = o.month.y;
    if(!y){ const Y = +o.today.slice(0, 4), t = Date.parse(o.today); y = [Y-1, Y, Y+1].sort((a, b)=>Math.abs(Date.UTC(a, mo-1, d)-t)-Math.abs(Date.UTC(b, mo-1, d)-t))[0]; }
    if(!real(y, mo, d)) return ''; const r = iso(y, mo, d), w = dowIn(s); return w>=0 && w!==dow(r) ? '!'+r : r;   // „!” = dzień tygodnia nie zgadza się z datą
  }
  // godziny w komórce: „16:20”, „16.20”, „16:00–17:00” (początek), „16/17/18”, „17”
  function timesIn(cell, axis){
    const s = String(cell).trim(); if(!s || s.length>40) return []; const P = [...s.matchAll(/(?:^|[^\d:.])(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))?\s?([ap])\.?m\b/gi)].map(m=>`${pad(+m[1]%12+(/p/i.test(m[3]) ? 12 : 0))}:${m[2]||'00'}`); if(P.length) return /[-–—]/.test(s) && P.length===2 ? [P[0]] : P;
    const L = [...s.matchAll(/(?:^|[^\d:.])([01]?\d|2[0-4])[:.]([0-5]\d)(?![\d.])/g)].map(m=>`${pad(m[1])}:${m[2]}`);
    if(L.length) return /[-–—]/.test(s) && L.length===2 ? [L[0]] : L; if(!axis) return [];
    if(/^(?:godz\.? ?)?([01]?\d|2[0-4])(?: ?[/,;] ?([01]?\d|2[0-4]))*$/i.test(s)) return s.match(/\d{1,2}/g).map(h=>`${pad(h)}:00`); return [];
  }

  /* ── osoby ── */
  const NOT = /^(?:platn[yae]|zamkni\w+|nieczynn\w+|zapraszamy|przerwa|wolne?|urlop|brak|swieto|sauna|seans\w*|ceremoni\w*|peeling|grafik|harmonogram|godzin\w*|razem|suma|uwagi|kierownik|zmiana|dyzur\w*|obsluga|rezerwacja|turniej|noc|wieczor|closed|geschlossen|frei|zavreno|gesloten|event|tba|dzien|data|osoba|saunamistrz\w*|prowadz\w*|imie|nazwisko|sprzatanie|szkolenie|chor\w*|l4|am|pm|vip|premium|extra|gosc\w*)$/;
  // nagłówki kolumn w liście „jeden wiersz = jeden seans”
  const H_WHO = /prowadz|saunamistrz|saunamaster|sauner|aufgie|aufgussmeister|imie|nazwisk|osob|^kto$|dyzur|obsluga|saunova|host/, H_ROOM = /saun|miejsce|sala|laznia|pomieszcz|room|raum/, H_SKIP = /temat|rodzaj|seans|ceremoni|tytul|nazwa|uwag|cena|koszt|opis|muzyka|aromat|zapach|intensyw|temperat|miejsc|zapis|program/;
  const MARK = /^(?:x|v|✓|✔|●|•|\+|1|tak|yes|ja|d|n|r|p|dn|i|ii|iii|\d{1,2}(?:[:.]\d\d)?\s*[-–—]\s*\d{1,2}(?:[:.]\d\d)?)$/i;
  function nice(w){ return w===w.toUpperCase() && w.length>2 ? w.toLowerCase().replace(/(^|[-'’ ])(\p{L})/gu, (m, a, b)=>a+b.toUpperCase()) : w; }
  function peopleIn(cell){                                                      // { names, rest }: rest = to, czego nie umiemy uznać za osobę
    const names = [], rest = []; String(cell).slice(0, 300).replace(/[ \t\u00a0]+/g, ' ').replace(/\([^)]*\)/g, ' ').split(/\s*(?:[,;&+|/\n]|\s[-–—]\s|\s(?:i|oraz|a|and|und|en|og|és)\s)\s*/u).forEach(x=>{ const s = x.replace(/\s+/g, ' ').replace(/^[^\p{L}]+|[^\p{L}.]+$/gu, '').trim(); if(!s) return;
      const w = s.split(' '); if(w.length<=3 && w.every((q, i)=>/^\p{Lu}[\p{L}'’-]*\.?$/u.test(q) && !NOT.test(flat(q).replace(/\.$/, '')) && (i>0 || q.replace('.', '').length>1)) && dowIn(s)<0 && s.length<=40) names.push(w.map(nice).join(' ')); else rest.push(s); });
    return { names:[...new Set(names)], rest };
  }

  // „18:00 Anna, 19:00 Jan” albo „Anna 18:00, Jan 19:00”: każda osoba dostaje swoją godzinę; gdy się nie da, osoby zostają bez godzin
  function pairs(cell){
    const s = String(cell).slice(0, 300), T = '(\\d{1,2}[:.][0-5]\\d)(?:\\s?[-–—]\\s?\\d{1,2}[:.][0-5]\\d)?', n = (s.match(/\d{1,2}[:.][0-5]\d(?!\s?[-–—]\s?\d)/g)||[]).length; if(n<2) return null; const first = /^\s*\d/.test(s), M = [...s.matchAll(new RegExp(first ? T+'([^\\d]*)' : '([^\\d]+)'+T, 'g'))].map(m=>[timesIn(first ? m[1] : m[2], false)[0], peopleIn(first ? m[2] : m[1]).names, new RegExp('[-–—]\\s?\\d').test(m[0])]);
    const all = peopleIn(s.replace(/\d{1,2}[:.][0-5]\d/g, ',')).names; if(!all.length) return null; return M.length>1 && M.every(m=>m[0] && m[1].length) ? M.map(m=>[m[2] ? '' : m[0], m[1]]) : [['', all]];
  }

  /* ── plik ── */
  async function inflate(raw){ if(typeof DecompressionStream!=='function') throw E('old', 'Ta przeglądarka jest za stara, żeby otworzyć plik Excela. Zapisz arkusz jako CSV i wgraj go jeszcze raz.');
    const r = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), P = []; let n = 0; for(;;){ const { done, value } = await r.read(); if(done) break; n += value.length; if(n>LIMIT.part){ r.cancel(); throw E('big', 'Ten plik jest za duży. Zapisz sam grafik w osobnym pliku.'); } P.push(value); }
    const out = new Uint8Array(n); let o = 0; P.forEach(b=>{ out.set(b, o); o += b.length; }); return out; }
  async function zip(buf){                                                      // spis plików z końca archiwum
    const v = new DataView(buf), n = buf.byteLength, bad = () => E('zip', 'Nie udało się otworzyć tego pliku. Otwórz go w Excelu, zapisz jeszcze raz jako .xlsx i spróbuj ponownie.'); let e = n-22; while(e>=0 && e>n-65600 && v.getUint32(e, true)!==0x06054b50) e--; if(e<0 || v.getUint32(e, true)!==0x06054b50) throw bad();
    const F = new Map(), dec = new TextDecoder(); let p = v.getUint32(e+16, true); for(let i = v.getUint16(e+10, true); i>0; i--){ if(p+46>n || v.getUint32(p, true)!==0x02014b50) throw bad();
      const a = v.getUint16(p+28, true), b = v.getUint16(p+30, true), c = v.getUint16(p+32, true), name = dec.decode(new Uint8Array(buf, p+46, a)); F.set(name, { m:v.getUint16(p+10, true), size:v.getUint32(p+20, true), at:v.getUint32(p+42, true) }); p += 46+a+b+c; }
    return { has:k=>F.has(k), async xml(k){ const x = F.get(k); if(!x) return null; const h = x.at+30+v.getUint16(x.at+26, true)+v.getUint16(x.at+28, true); if(h+x.size>n) throw bad(); const raw = new Uint8Array(buf, h, x.size), t = dec.decode(x.m ? await inflate(raw) : raw); return t; } };
  }
  const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([\da-f]+);/gi, (m, x, n)=>{ const c = parseInt(n, x ? 16 : 10); return c>0 && c<0x110000 ? String.fromCodePoint(c) : ''; }).replace(/_x000D_/g, '').replace(/&amp;/g, '&');
  const texts = s => un([...s.replace(/<(?:\w+:)?rPh[\s\S]*?<\/(?:\w+:)?rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(m=>m[1]).join('')), attr = (s, k) => { const m = new RegExp(`(?:^|\\s)${k}="([^"]*)"`).exec(s); return m ? un(m[1]) : ''; };
  const colOf = r => { let n = 0; for(const c of r.replace(/\d+/g, '')) n = n*26+c.charCodeAt(0)-64; return n-1; };
  async function xlsx(buf){
    const z = await zip(buf), wb = await z.xml('xl/workbook.xml'); if(!wb) throw E('xls', 'To nie jest arkusz Excela. Wgraj plik .xlsx albo .csv.');
    const SS = [...(await z.xml('xl/sharedStrings.xml') || '').matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)].map(m=>texts(m[1]||'')), st = await z.xml('xl/styles.xml') || '', FM = {}; for(const m of st.matchAll(/<(?:\w+:)?numFmt\s([^>]*)>/g)) FM[attr(m[1], 'numFmtId')] = attr(m[1], 'formatCode');
    const xf = [...((/<(?:\w+:)?cellXfs[\s\S]*?<\/(?:\w+:)?cellXfs>/.exec(st)||[''])[0]).matchAll(/<(?:\w+:)?xf\s([^>]*)>/g)].map(m=>{ const id = +attr(m[1], 'numFmtId'), f = (FM[id]||'').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); return id>=14 && id<=17 || id===22 || /[dy]/i.test(f) && !/^general$/i.test(f) ? 'd' : id>=18 && id<=21 || id>=45 && id<=47 || /h/i.test(f) ? 't' : ''; });
    const y1904 = /date1904="(?:1|true)"/.test(wb), rel = {}; for(const m of (await z.xml('xl/_rels/workbook.xml.rels') || '').matchAll(/<(?:\w+:)?Relationship\s([^>]*)>/g)) rel[attr(m[1], 'Id')] = attr(m[1], 'Target'); const out = [];
    for(const m of [...wb.matchAll(/<(?:\w+:)?sheet\s([^>]*)>/g)].slice(0, LIMIT.sheets)){ if(/hidden/i.test(attr(m[1], 'state'))) continue; const t = rel[attr(m[1], 'r:id')] || '', x = await z.xml(t.startsWith('/') ? t.slice(1) : 'xl/'+t); if(!x) continue; const G = [];
      for(const r of x.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)){ if(!r[2]) continue; let ri = +attr(r[1], 'r')-1, ci = -1; if(!(ri>=0)) ri = G.length; if(ri>=LIMIT.rows) break; const R = G[ri] = G[ri] || [];
        for(const c of r[2].matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)){ const ref = attr(c[1], 'r'); ci = ref ? colOf(ref) : ci+1; if(ci>=LIMIT.cols || !c[2]) continue; const ty = attr(c[1], 't'), val = (/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(c[2])||[])[1]; let s = '';
          if(ty==='s') s = SS[+val]||''; else if(ty==='inlineStr') s = texts(c[2]); else if(ty==='str') s = un(val||''); else if(ty==='b' || ty==='e') s = ''; else if(val!=null){ const n = +val, k = xf[+attr(c[1], 's')||0];
            if(k==='d' && n>=1){ const T = new Date(Math.round((n+(y1904 ? 1462 : 0)-25569)*864e5)); s = T.toISOString().slice(0, 10); } else if(k==='t' || (k==='d' && n<1)){ const q = Math.round((n%1)*1440); s = `${pad(Math.floor(q/60)%24)}:${pad(q%60)}`; } else s = String(+n.toFixed(6)); }
          R[ci] = s.trim(); } }
      const mg = [...x.matchAll(/<(?:\w+:)?mergeCell\s([^>]*)>/g)].map(q=>attr(q[1], 'ref').split(':')).filter(q=>q.length===2);                // scalone komórki: treść dostaje każda z nich
      mg.forEach(([a, b])=>{ const r1 = +a.replace(/\D/g, '')-1, r2 = Math.min(+b.replace(/\D/g, '')-1, LIMIT.rows-1), c1 = colOf(a), c2 = Math.min(colOf(b), LIMIT.cols-1), v = (G[r1]||[])[c1]; if(!v || (r2-r1+1)*(c2-c1+1)>600) return; for(let r = r1; r<=r2; r++) for(let c = c1; c<=c2; c++){ (G[r] = G[r]||[])[c] = v; } });
      out.push({ name:attr(m[1], 'name'), grid:tidy(G) }); }
    return out;
  }
  const tidy = G => { const n = Math.max(0, ...Array.from(G, r=>r ? r.length : 0)); return Array.from(G, r=>Array.from({ length:n }, (_, i)=>r && r[i]!=null ? String(r[i]) : '')); };
  function text(t){
    t = String(t).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); const first = t.split('\n').slice(0, 12).join('\n'), n = c => first.split(c).length-1, sep = n('\t') ? '\t' : n(';')>=n(',') ? ';' : ',', G = []; let R = [], c = '', q = false;
    for(let i = 0; i<t.length && G.length<LIMIT.rows; i++){ const x = t[i]; if(q){ if(x==='"'){ if(t[i+1]==='"'){ c += '"'; i++; } else q = false; } else c += x; } else if(x==='"' && !c) q = true; else if(x===sep){ R.push(c.trim()); c = ''; } else if(x==='\n'){ R.push(c.trim()); G.push(R); R = []; c = ''; } else c += x; } if(c || R.length){ R.push(c.trim()); G.push(R); }
    return [{ name:'', grid:tidy(G.map(r=>r.slice(0, LIMIT.cols))) }];
  }
  async function file(f){
    if(!f || !f.size) throw E('empty', 'Ten plik jest pusty.'); if(f.size>LIMIT.bytes) throw E('big', 'Ten plik jest za duży. Zapisz sam grafik w osobnym pliku (do 8 MB).'); const buf = await f.arrayBuffer(), h = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    if(h[0]===0x50 && h[1]===0x4b) return xlsx(buf); if(h[0]===0xd0 && h[1]===0xcf) throw E('xls', 'To stary format Excela (.xls) albo plik z hasłem. Otwórz go i zapisz jako „Skoroszyt programu Excel (.xlsx)”.'); if(h[0]===0x25 && h[1]===0x50) throw E('pdf', 'Plików PDF jeszcze nie czytamy. Wgraj arkusz, z którego powstał ten plik.');
    let s; try{ s = new TextDecoder('utf-8', { fatal:true }).decode(buf); }catch(e){ s = new TextDecoder('windows-1250').decode(buf); } if(/\u0000/.test(s.slice(0, 2000))) throw E('kind', 'Tego pliku nie umiemy otworzyć. Wgraj plik .xlsx albo .csv.'); return text(s);
  }

  /* ── układ ── */
  function parse(sheets, o){
    const today = o.today, monday = o.monday || addDays(today, -((dow(today)+6)%7)), R = (sheets||[]).flatMap(s=>join(split(s, today).map(q=>one(q, { today, monday })))).filter(r=>r.days.length); if(!R.length) return { ok:false, text:'Nie widzimy tu grafiku. Potrzebujemy tabeli, w której są dni (daty albo dni tygodnia) i imiona prowadzących.' };
    const future = r => r.days.filter(d=>d.date>=today).length; R.sort((a, b)=>future(b)-future(a) || b.days.length-a.days.length); const best = R[0]; best.sheets = [best.sheet]; best.skipped = [];
    R.slice(1).filter(future).forEach(r=>{ if(best.week || r.week || r.covered.some(d=>best.covered.includes(d))) best.skipped.push(r.sheet); else{ best.sheets.push(r.sheet); add(best, r); } }); return best;
  }
  const add = (a, b) => { a.days = a.days.concat(b.days).sort((x, y)=>x.date.localeCompare(y.date)); a.covered = [...new Set(a.covered.concat(b.covered))].sort(); a.unread = a.unread.concat(b.unread); a.wrong += b.wrong; a.people = [...new Set(a.people.concat(b.people))].sort((x, y)=>x.localeCompare(y, 'pl')); return a; };
  // tabele z jednego arkusza łączymy, gdy mówią o różnych dniach; tygodni bez dat nie zgadujemy, zostaje pierwszy
  function join(L){ const K = L.filter(r=>r.days.length); if(K.length<2) return K; const a = K[0]; if(a.week){ a.more = K.length-1; return [a]; } K.slice(1).forEach(r=>{ if(!r.week && !r.covered.some(d=>a.covered.includes(d))) add(a, r); else a.more = (a.more||0)+1; }); return [a]; }
  /* kilka tabel jedna pod drugą: nowa zaczyna się od wiersza z rosnącymi datami (albo z dniami tygodnia); miesiąc z tytułu obowiązuje do następnego tytułu */
  function split(sheet, today){
    const G = sheet.grid, us = american(G), at = []; let month = titleMonth(sheet.name, today), start = 0, top = 0; const base = month;
    G.forEach((r, i)=>{ const F = r.filter(Boolean), t = F.length && F.length<4 && F.map(c=>c.length<60 && !/\d{1,2}[./ ]+\p{L}*\d*/u.test(c.replace(/20\d\d/, '')) ? titleMonth(c, today) : null).find(Boolean); if(t){ month = t; start = i; return; }
      const D = r.map(c=>dateIn(c, { today, month, us }).replace('!', '')).filter(Boolean), U = [...new Set(D)], up = U.every((d, k)=>!k || d>U[k-1] && Date.parse(d)-Date.parse(U[k-1])<=7*864e5), W = new Set(r.map(c=>c && c.length<24 ? dowIn(c) : -1).filter(x=>x>=0)).size, full = r.filter(c=>/\d[./-]\d|\p{L}{3}/u.test(c) && dateIn(c, { today, month:null, us })).length;
      if(up && D.length>=F.length*.6 && (U.length>2 || U.length===2 && full>1)) at.push([start>top ? start : i, month, 'd']); else if(!U.length && W>3) at.push([start>top ? start : i, month, 'w']); else return; top = i; });
    const H = at.some(a=>a[2]==='d') ? at.filter(a=>a[2]==='d') : at; if(H.length<2) return [Object.assign({}, sheet, { us })];
    return H.map((a, k)=>({ name:sheet.name, us, month:a[1] || base, grid:G.slice(k ? a[0] : 0, k+1<H.length ? H[k+1][0] : G.length) }));
  }
  const titleMonth = (s, today) => { const m = monthIn(s); return m && { m:m.m, y:m.y || +(dateIn(`15.${m.m}`, { today })||'0').slice(0, 4) }; };
  // 12/29/2026: druga liczba większa niż 12, a pierwsza nigdy
  const american = G => { let a = 0, b = 0; G.forEach(r=>r.forEach(c=>{ const m = /(?:^|\D)(\d{1,2})\/(\d{1,2})(?:\/|$|\D)/.exec(c); if(m){ if(+m[1]>12) a++; if(+m[2]>12) b++; } })); return b>0 && !a; };
  function one(sheet, o){
    const G = sheet.grid, H = G.length, N = H ? G[0].length : 0, out = { ok:true, kind:'', sheet:sheet.name, week:false, days:[], people:[], unread:[], wrong:0, covered:[] }; if(!H || !N) return out;
    let month = sheet.month || monthIn(sheet.name); for(let r = 0; r<Math.min(8, H) && !month; r++) for(let c = 0; c<N && !month; c++){ const s = G[r][c]; if(s && s.length<60 && !/\d{1,2}[./ ]+\p{L}*\d*/u.test(s.replace(/20\d\d/, ''))) month = monthIn(s); } if(month && !month.y) month.y = +(dateIn(`15.${month.m}`, { today:o.today })||'0').slice(0, 4);
    const opt = { today:o.today, month, us:sheet.us }, D = G.map(r=>r.map(c=>dateIn(c, opt))), W = G.map(r=>r.map(c=>c && c.length<24 ? dowIn(c) : -1));
    const uniq = L => new Set(L.filter(Boolean)).size, rowBest = D.map((r, i)=>[uniq(r), i]).sort((a, b)=>b[0]-a[0] || a[1]-b[1])[0], colBest = Array.from({ length:N }, (_, c)=>[uniq(D.map(r=>r[c])), c]).sort((a, b)=>b[0]-a[0] || a[1]-b[1])[0];
    let axis, at; const dates = Math.max(rowBest[0], colBest[0]);
    if(dates>=2){ axis = rowBest[0]>=colBest[0] ? 'cols' : 'rows'; at = axis==='cols' ? rowBest[1] : colBest[1]; }
    else{ const wk = L => new Set(L.filter(x=>x>=0)).size, rw = W.map((r, i)=>[wk(r), i]).sort((a, b)=>b[0]-a[0] || a[1]-b[1])[0], cw = Array.from({ length:N }, (_, c)=>[wk(W.map(r=>r[c])), c]).sort((a, b)=>b[0]-a[0] || a[1]-b[1])[0]; if(Math.max(rw[0], cw[0])<4) return out; out.week = true; axis = rw[0]>=cw[0] ? 'cols' : 'rows'; at = axis==='cols' ? rw[1] : cw[1]; }
    // zawsze pracujemy na tabeli „dni w nagłówku”: wiersze z dniami obracamy
    const T = axis==='cols' ? G : Array.from({ length:N }, (_, c)=>G.map(r=>r[c])), hd = axis==='cols' ? (out.week ? W : D)[at] : (out.week ? W : D).map(r=>r[at]), day = hd.map(x=>out.week ? (x>=0 ? addDays(o.monday, (x+6)%7) : '') : x);
    const wrong = day.filter(x=>x && x[0]==='!').length; if(wrong){ out.wrong = wrong; day.forEach((x, i)=>{ if(x && x[0]==='!') day[i] = ''; }); }
    if(axis==='rows') for(let i = 1; i<day.length; i++) if(!day[i] && hd[i]!==undefined && !String(T[at][i]||'').trim() && day[i-1] && T.some((r, k)=>k!==at && r[i])) day[i] = day[i-1];   // data tylko przy pierwszym wierszu dnia
    const first = day.findIndex(Boolean), by = new Map(), add2 = (d, t, L, room='') => { const x = by.get(d) || { date:d, duty:[], at:[] }; L.forEach(n=>{ if(!x.duty.includes(n)) x.duty.push(n); }); if(t.length) t.forEach(h=>{ const e = x.at.find(a=>a[0]===h && (a[2]||'')===room); if(e) L.forEach(n=>{ if(!e[1].includes(n)) e[1].push(n); }); else x.at.push(room ? [h, L.slice(), room] : [h, L.slice()]); }); by.set(d, x); };
    const cells = i => day.map((d, c)=>d && i!==at ? T[i][c] : ''), label = i => T[i].slice(0, first).filter(Boolean);
    // wiersz z godzinami dla poszczególnych dni (lista: data | godzina | osoba)
    const timeRow = axis==='rows' ? T.findIndex((r, i)=>{ if(i===at) return false; const L = cells(i).filter(Boolean); return L.length>1 && L.filter(x=>timesIn(x, true).length && !peopleIn(x).names.length).length>=L.length*.7; }) : -1; const role = T.map((r, i)=>{ if(axis!=='rows' || i===at || i===timeRow) return ''; const h = flat(label(i).join(' ')); return !h ? '' : H_WHO.test(h) ? 'who' : H_ROOM.test(h) && !/\d/.test(h) ? 'room' : H_SKIP.test(h) ? 'skip' : ''; }), hasWho = role.includes('who'), roomRow = hasWho ? role.indexOf('room') : -1, off = i => i===at || i===timeRow || (hasWho ? role[i]!=='who' && label(i).length>0 : role[i]==='skip' && role.some(x=>x!=='skip'));
    let marks = 0, named = 0;
    T.forEach((r, i)=>{ if(off(i)) return; const L = cells(i).filter(Boolean), who = label(i).flatMap(x=>peopleIn(x).names); if(who.length && L.length && L.filter(x=>MARK.test(x)).length>=L.length*.6) marks++; else if(L.some(x=>peopleIn(x).names.length)) named++; });
    out.kind = marks>named ? 'people' : axis;
    T.forEach((r, i)=>{ if(off(i)) return; const lab = label(i), who = lab.flatMap(x=>peopleIn(x).names), hours = lab.flatMap(x=>timesIn(x, true)).filter((x, k, a)=>a.indexOf(x)===k);
      day.forEach((d, c)=>{ const s = d ? r[c] : ''; if(!s) return;
        if(out.kind==='people'){ if(who.length && MARK.test(s)) add2(d, [], who.slice(0, 1)); else if(who.length && s.length<30 && !NOT.test(flat(s)) && !/^[-–—]+$/.test(s) && !/^(?:w|u|uw|l4|0)$/i.test(s)) out.unread.push({ where:d, text:`${who[0]}: ${s}` }); return; }
        const Q = pairs(s); if(Q){ Q.forEach(([h, L])=>add2(d, h ? [h] : [], L)); return; }
        const p = peopleIn(s), t = timeRow>=0 ? timesIn(T[timeRow][c], true) : hours.length ? hours : /\d[:.]\d\d\s*[-–—]\s*\d/.test(s) ? [] : timesIn(s, false); if(p.names.length) add2(d, t, p.names, roomRow>=0 ? String(T[roomRow][c]||'').slice(0, 60) : '');
        p.rest.forEach(x=>{ if(/\p{L}{3}/u.test(x) && !NOT.test(flat(x.split(' ')[0])) && dowIn(x)<0 && !timesIn(x, true).length) out.unread.push({ where:d, text:x.slice(0, 80) }); }); }); });
    out.covered = [...new Set(day.filter(Boolean))].sort(); out.days = [...by.values()].sort((a, b)=>a.date.localeCompare(b.date)); out.days.forEach(d=>d.at.sort((a, b)=>a[0].localeCompare(b[0]))); out.people = [...new Set(out.days.flatMap(d=>d.duty))].sort((a, b)=>a.localeCompare(b, 'pl')); return out;
  }
  const api = { file, text, parse, dateIn, timesIn, peopleIn, addDays, LIMIT }; root.AWRosterRead = api; if(typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window!=='undefined' ? window : globalThis);
