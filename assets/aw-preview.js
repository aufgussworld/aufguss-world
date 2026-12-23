/* aufguss.world: podgląd „Portal z grupami i komentarzami” na stronie głównej. Sam tryb jest w aw.js (AW.preview).
   Dołącz PO aw.js. Wypełnia element [data-preview-home]:
     zwykły portal  zaproszenie do podglądu,
     podgląd        ostatnie rozmowy w grupach i opinie gości, wszystkie z podpisem „Przykład”.
   Dane grup i moduły grup oraz opinii dociąga dopiero w podglądzie, więc zwykła strona główna nie wczytuje niczego więcej.
   Wygląd: aw.css, klasy .aw-pvinvite i .aw-pvfeed. */
(function(){
  'use strict';
  const W = window, A = W.AW, box = document.querySelector('[data-preview-home]'); if(!A || !box) return;
  const PV = A.preview, esc = A.esc, self = document.currentScript && document.currentScript.src || '', VER = (self.match(/\?.*$/)||[''])[0];
  const cut = (s, n) => { const t = String(s||'').replace(/\s+/g, ' ').trim(); return t.length<=n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

  if(!PV.on){
    box.innerHTML = `<div class="aw-wrap"><div class="aw-pvinvite">
      <div><h2>Grupy i komentarze dopiero ruszają</h2><p>W podglądzie zobaczysz, jak będzie wyglądał portal, kiedy zaczną w nim pisać goście, saunamistrzowie i obiekty. Wszystkie przykłady są podpisane.</p></div>
      <a class="aw-btn aw-btn--secondary" href="preview.html?preview=community" data-preview-on="preview.html" data-i18n="pvLink">${A.t('pvLink')}</a></div></div>`;
    return;
  }

  const load = path => new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../' + path + VER; s.onload = ok; s.onerror = no; document.head.append(s); });
  // po jednej rozmowie z każdego rodzaju grupy (obiekt, saunamistrz, szkolenie, region)
  const talks = () => { const G = W.AWG;
    return G.allGroups().map(g => G.channelsOf(g).filter(c => c.kind==='forum').flatMap(c => G.threadsOf(g, c).filter(t => t.replies.length).map(t => ({ g, c, t }))).sort((a, b) => b.t.last.localeCompare(a.t.last))[0]).filter(Boolean)
      .sort((a, b) => b.t.last.localeCompare(a.t.last)).filter((x, i, all) => all.findIndex(y => y.g.ownerType===x.g.ownerType)===i).slice(0, 4).map(({ g, c, t }) => { const r = t.replies[t.replies.length-1], n = t.replies.length;
        return `<li><a href="group.html?g=${encodeURIComponent(g.id)}&amp;c=${encodeURIComponent(c.id)}&amp;t=${encodeURIComponent(t.id)}"><span class="aw-meta">${esc(g.name)}, ${G.relTime(t.last)} ${G.sampleTag(g, t)}</span><span class="aw-title">${esc(t.title)}</span><span class="tx"><b>${esc(r.a[0])}:</b> ${esc(cut(r.body, 130))}</span><span class="aw-meta">${n} ${G.pl(n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')}</span></a></li>`; }).join(''); };
  const opinions = () => [2, 55, 20, 1].map(id => { const o = (W.AUFGUSS_OBJECTS||[]).find(x => x.id===id), x = o && W.AufgussComments.samples('object', String(id))[0]; if(!x) return '';
    return `<li><a href="object.html?id=${id}#opinie"><span class="aw-meta">${esc(x.name)}, ${esc(A.nice ? A.nice(o.name) : o.name)} ${A.demoTag()}</span><span class="tx">${esc(x.text)}</span></a></li>`; }).join('');

  load('data/groups-data.js').then(() => { A.applyDemoDates(); return load('assets/aw-groups.js'); }).then(() => load('assets/community.js')).then(() => {
    box.innerHTML = `<div class="aw-wrap aw-grid aw-pvfeed">
      <section class="aw-col-7" aria-labelledby="pvTalkH"><div class="aw-head"><h2 class="aw-display-l" id="pvTalkH">Ostatnie rozmowy w grupach</h2><a class="aw-link" href="groups.html">Wszystkie grupy</a></div><ul class="aw-postlist">${talks()}</ul></section>
      <section class="aw-col-5" aria-labelledby="pvOpH"><div class="aw-head"><h2 class="aw-display-l" id="pvOpH">Opinie gości</h2></div><ul class="aw-postlist">${opinions()}</ul></section></div>`;
  }).catch(() => { box.hidden = true; });
})();
