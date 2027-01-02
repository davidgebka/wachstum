// ---------- Zeichen unten, das Blatt erst auf Tippen, dazu eine Karte (S2, v0.69) ----------
// Unten liegt nur die Navigation. Darüber steht im Garten die nächste Aufgabe, an einem Beet oder Baum das Wichtigste zum Tun.
// Alles Weitere öffnet das Blatt (die Seitenleiste, 69-leiste-info.js). Die Knöpfe der Karte sind dieselben wie im Blatt, mit derselben Wirkung.
const kurzEl = $('#kurz');
const navTipp = (k) => {
  if (blattAuf() && st.sideTab === k && !nahDran() && !st.gedit) { setSheet(SH_MIN); return; }
  if (st.gedit) st.gedit = false;
  if (nahDran()) goGarden();
  if (typeof ctxOrtNeu === 'function') ctxOrtNeu(null, null);
  tab(k); setSheet(SH_HALF); $('#secPlant').scrollTop = $('#secTime').scrollTop = 0;
};
const kurzGarten = () => {
  if (st.tut != null && !['ernten', 'kompost'].includes(tutS().k)) return ''; // im Tutorial nur, wenn es gerade darum geht
  const T = czTasks(Math.floor(st.day)), V = st.hilf && GARD.vorh && GARD.vorh.frage, n = T.length + (V ? 1 : 0); if (!n) return '';
  const t = T[0], knopf = V ? tunKnopf('Ansehen', 'data-act="kurzAuf"') : tunKnopf(t.btn, 'data-act="czDo" data-a="' + esc(t.act || '') + '" data-k="' + esc(t.key) + '"');
  return '<div class="kzA"><button class="kzT" data-act="kurzAuf">' + moodSVG(V ? 'ok' : t.icon, 30) + '<span>' + esc(V ? figN() + ' schlägt vor: ' + vorhN(V) : t.line) + '</span></button>' + (n > 1 ? '<button class="kzN" data-act="kurzAuf" aria-label="Alle ' + n + ' Aufgaben zeigen">+' + (n - 1) + '</button>' : '') + knopf + '</div>';
};
const kurzNah = () => {
  const tr = st.lvl === 'garden' ? treeSel() : null, c = cells[st.sel], d = st.day, p = !tr && phaseOf(c, d), m = !tr && moodOf(c, d);
  const da = (q) => [...document.querySelectorAll('#secPlant ' + q)].filter((b) => !b.disabled), ernte = da('.czBig.pickb'), saat = p || tr ? [] : da('[data-act=czPick]');
  const pflege = da('.czAct').sort((a, b) => b.classList.contains('need') - a.classList.contains('need')).slice(0, 3);
  const text = tr ? '' : p ? nmK(p.k) + ': ' + MOODS[m.k][0] : 'freies Feld';
  const kopie = (b) => { const c = b.cloneNode(true); c.removeAttribute('id'); return c.outerHTML; };
  return '<div class="kzH">' + (tr ? '' : moodSVG(m.k, 34)) + '<p><b>' + esc(tr ? treeName(tr) : beetN(c.b)) + '</b>' + (text ? '<small>' + esc(text) + '</small>' : '') + '</p><button class="kzM" data-act="kurzAuf" aria-label="' + (tr ? 'Alles zum Baum' : 'Alles zum Beet') + '">Mehr' + zeichen('winkelR', { g: 16 }) + '</button></div>'
    + [...ernte.slice(0, 1), ...saat.slice(0, 1)].map(kopie).join('') + (pflege.length ? '<div class="kzR">' + pflege.map(kopie).join('') + '</div>' : '');
};
let kurzWar = '';
const kurzBau = '<div class="kzH"><p><b>Garten bearbeiten</b><small>Ziehe ein Beet an seinen neuen Platz</small></p><button class="kzM" data-act="kurzAuf" aria-label="Größe und mehr">Mehr' + zeichen('winkelR', { g: 16 }) + '</button><button class="kzM" data-act="geditEnde">Fertig</button></div>';
const kurzZeig = () => {
  const an = isCozy() && !st.watch && st.sheetMin === SH_MIN && !czPick && !toolArm && !treePlace && !objAt && !eveOn && tourI < 0 && introI < 0;
  const h = !an ? '' : st.gedit ? kurzBau : nahDran() ? kurzNah() : kurzGarten();
  if (h !== kurzWar) { kurzWar = h; kurzEl.innerHTML = h; kurzEl.hidden = !h; if (st.tut != null) kennApply(); }
  blattMess();
};
ACT.kurzAuf = () => { if (!nahDran()) tab('heute'); setSheet(SH_HALF); };
kurzEl.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && ACT[b.dataset.act]) { ACT[b.dataset.act](b); kurzZeig(); } });
// Wie viel unten verdeckt ist: Der Garten reicht unter Navigation und Blatt, die Kamera zentriert auf den freien Teil.
// Ob im Garten gerade eine Karte steht, ändert nichts, sonst rutschte das Bild bei jeder erledigten Aufgabe.
const blattMess = () => {
  if (pzZug && pzZug.hand) return; // mit der Maus gegriffen: Der Garten bleibt unter ihr liegen, auch wenn die Leisten weichen
  const br = !mq.matches, tueten = $('#seedSheet').offsetHeight, a = br ? (tueten ? tueten + 16 : reiterEl.offsetHeight ? reiterEl.offsetHeight + 16 : 0) : aside.offsetHeight ? aside.offsetHeight + (parseFloat(getComputedStyle(aside).bottom) || 0) : 0, k = kurzEl.hidden ? 0 : kurzEl.offsetHeight + 8, S = document.body.style;
  S.setProperty('--blatt', a + 'px'); S.setProperty('--kurz', k + 'px');
  const z = br ? a : nahDran() || blattAuf() ? a + k : a ? reiterEl.offsetHeight + 62 : 0; // Breit: das Blatt verdeckt rechts etwas
  const feld = $('#secPlant').offsetWidth || $('#secTime').offsetWidth, s = br && blattAuf() && feld ? feld + 16 : 0, seit = Math.abs(s - vp.zs) > 2, daheim = seit && st.lvl === 'garden' && !treeSel() && !anim && Math.abs(curPPM() / homeView().ppm - 1) < 0.02; vp.zs = s;
  if (Math.abs(z - blattB) < 2 && !seit) return;
  blattB = z; layoutBars();
  if (daheim) animTo(homeView(), 350); // wer den ganzen Garten sah, sieht ihn weiter ganz
  if (st.lvl === 'bed') { const b = BEDS[st.bed]; if (b) animTo({ tx: b.x, ty: b.h + 0.05, tz: b.z, ppm: fitBed(b) }, 350); }
};
const blattRO = new ResizeObserver(() => blattMess()); blattRO.observe(aside); blattRO.observe(reiterEl); blattRO.observe($('#seedSheet')); blattRO.observe(kurzEl);
let kurzT = 0;
const kurzTick = (t) => {
  if (Math.abs(vp.zb - vp.b) > 0.5 || Math.abs(vp.zs - vp.s) > 0.5) { const k = window.__testBild || REDUCE ? 1 : 0.22; vp.b += (vp.zb - vp.b) * k; vp.s += (vp.zs - vp.s) * k; applyCam(); }
  if (t > kurzT) { kurzT = t + 200; kurzZeig(); }
};
setSheet(SH_MIN, true); // jeder Besuch beginnt mit dem Garten
mq.addEventListener('change', () => { setSheet(SH_MIN, true); layoutBars(); kurzZeig(); });
