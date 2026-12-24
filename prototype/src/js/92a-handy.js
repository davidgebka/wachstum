// ---------- Handy: Zeichen unten, das Blatt erst auf Tippen, dazu eine Karte (S2, v0.69) ----------
// Unten liegt nur die Navigation. Darüber steht im Garten die nächste Aufgabe, an einem Beet oder Baum das Wichtigste zum Tun.
// Alles Weitere öffnet das Blatt (die Seitenleiste, 69-leiste-info.js). Die Knöpfe der Karte sind dieselben wie im Blatt, mit derselben Wirkung.
const kurzEl = $('#kurz');
const navTipp = (k) => {
  if (blattAuf() && st.sideTab === k && !nahDran()) { setSheet(SH_MIN); return; }
  if (nahDran()) goGarden();
  tab(k); setSheet(SH_HALF); $('#secPlant').scrollTop = $('#secTime').scrollTop = 0;
};
// Der Knopf der Karte zeigt sein Zeichen statt des Worts; das Wort bleibt für Vorleseprogramme und langes Drücken. Gießen ist ein Tropfen, die Kanne steht oben schon für „Gärtnern“
const TUNZ = {
  korb: ['<path d="M3 10h18l-2 10H5zM8 10c0-7 8-7 8 0M9.500 13.500v3M14.500 13.500v3"/>', 'Ernten Aufsammeln Holen'],
  tropfen: ['<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>', 'Gießen Abspritzen Leeren Füllen Hinführen'],
  spross: ['<path d="M12 21v-9M12 12c0-4.500 3-7.500 8-7.500 0 4.500-3 7.500-8 7.500zM12 15.500c0-3.500-2.500-6-7-6 0 3.500 2.500 6 7 6z"/>', 'Säen Pflanzen Stecken Veredeln'],
  schere: ['<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.100 15.900M14.500 14.500L20 20M8.100 8.100L12 12"/>', 'Schneiden Ausdünnen Ausgeizen'],
  schaufel: ['<path d="M9 3h6M12 3v10M7 13h10v3c0 2.500-2 4-5 5.500-3-1.500-5-3-5-5.500z"/>', 'Düngen Umsetzen Untermischen Mulchen Räumen Freihalten Wegräumen Rechen'],
  haube: ['<path d="M3 19c0-14 18-14 18 0zM12 8.500V19"/>', 'Auflegen Abdecken Zumachen Unterlegen Lüften'],
  hammer: ['<path d="M12.500 9.500L4 18l2 2 8.500-8.500M9.500 6.500L13 3l8 8-3 3-3-3-1 .5-2-2z"/>', 'Bauen Flicken Aufhängen Anlegen Aufsetzen Stützen Anbinden'],
  napf: ['<path d="M3 12h18c0 5-3 8-6 8H9c-3 0-6-3-6-8zM12 4v4M8 5.500V8M16 5.500V8"/>', 'Versorgen Füttern Nachfüllen Käse_machen'],
  geschenk: ['<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-6 0-5-5-2-4 1.500.5 2 4 2 4zM12 7c6 0 5-5 2-4-1.500.5-2 4-2 4z"/>', 'Schenken'],
  hand: ['<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.500V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.9-6-2.300l-3.600-3.600a2 2 0 0 1 2.800-2.800L7 15"/>', 'Abzupfen Abnehmen Sammeln Jäten Verscheuchen Zurücklocken Einfangen Behandeln Pflegen'],
  auge: ['<path d="M2.500 12c5-8.500 14-8.500 19 0-5 8.500-14 8.500-19 0z"/><circle cx="12" cy="12" r="3"/>', 'Ansehen'],
  haken: ['<path d="M4.500 12.500l5 5 10-11"/>', 'Verstanden Erledigen Los']
};
const tunZ = (wort) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (Object.values(TUNZ).find((z) => z[1].split(' ').includes(wort.replace(' ', '_'))) || TUNZ.haken)[0] + '</svg>';
const tunKnopf = (wort, attr) => '<button class="czGo" ' + attr + ' aria-label="' + esc(wort) + '" data-tip="' + esc(wort) + '">' + tunZ(wort) + '</button>';
const kurzGarten = () => {
  if (st.tut != null && !['ernten', 'kompost'].includes(tutS().k)) return ''; // im Tutorial nur, wenn es gerade darum geht
  const T = czTasks(Math.floor(st.day)), V = st.hilf && GARD.vorh && GARD.vorh.frage, n = T.length + (V ? 1 : 0); if (!n) return '';
  const t = T[0], knopf = V ? tunKnopf('Ansehen', 'data-act="kurzAuf"') : tunKnopf(t.btn, 'data-act="czDo" data-a="' + esc(t.act || '') + '" data-k="' + esc(t.key) + '"');
  return '<div class="kzA"><button class="kzT" data-act="kurzAuf">' + moodSVG(V ? 'ok' : t.icon, 30) + '<span>' + esc(V ? figN() + ' schlägt vor: ' + vorhN(V) : t.line) + '</span></button>' + knopf + (n > 1 ? '<button class="kzN" data-act="kurzAuf" aria-label="Alle ' + n + ' Aufgaben zeigen">+' + (n - 1) + '</button>' : '') + '</div>';
};
const kurzNah = () => {
  const tr = st.lvl === 'garden' ? treeSel() : null, c = cells[st.sel], d = st.day, p = !tr && phaseOf(c, d), m = !tr && moodOf(c, d);
  const da = (q) => [...document.querySelectorAll('#secPlant ' + q)].filter((b) => !b.disabled), ernte = da('.czBig.pickb'), saat = p || tr ? [] : da('[data-act=czPick]');
  const pflege = da('.czAct').sort((a, b) => b.classList.contains('need') - a.classList.contains('need')).slice(0, 3);
  const text = tr ? '' : p ? nmK(p.k) + ': ' + MOODS[m.k][0] : 'freies Feld';
  return '<div class="kzH">' + (tr ? '' : moodSVG(m.k, 34)) + '<p><b>' + esc(tr ? treeName(tr) : beetN(c.b)) + '</b>' + (text ? '<small>' + esc(text) + '</small>' : '') + '</p><button class="kzM" data-act="kurzAuf" aria-label="' + (tr ? 'Alles zum Baum' : 'Alles zum Beet') + '">Mehr ›</button></div>'
    + [...ernte.slice(0, 1), ...saat.slice(0, 1)].map((b) => b.outerHTML).join('') + (pflege.length ? '<div class="kzR">' + pflege.map((b) => b.outerHTML).join('') + '</div>' : '');
};
let kurzWar = '';
const kurzZeig = () => {
  const an = mq.matches && isCozy() && !st.watch && st.sheetMin === SH_MIN && !st.gedit && !czPick && !toolArm && !treePlace && !objAt && !eveOn && tourI < 0 && introI < 0;
  const h = !an ? '' : nahDran() ? kurzNah() : kurzGarten();
  if (h !== kurzWar) { kurzWar = h; kurzEl.innerHTML = h; kurzEl.hidden = !h; if (st.tut != null) kennApply(); }
  blattMess();
};
ACT.kurzAuf = () => { if (!nahDran()) tab('heute'); setSheet(SH_HALF); };
kurzEl.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && ACT[b.dataset.act]) { ACT[b.dataset.act](b); kurzZeig(); } });
$('#tBauen').onclick = () => { setSheet(SH_MIN); ACT.bauen(); };
// Wie viel unten verdeckt ist: Der Garten reicht unter Navigation und Blatt, die Kamera zentriert auf den freien Teil.
// Ob im Garten gerade eine Karte steht, ändert nichts, sonst rutschte das Bild bei jeder erledigten Aufgabe.
const blattMess = () => {
  const a = mq.matches && aside.offsetHeight ? aside.offsetHeight + (parseFloat(getComputedStyle(aside).bottom) || 0) : 0, k = kurzEl.hidden ? 0 : kurzEl.offsetHeight + 8, S = document.body.style;
  S.setProperty('--blatt', a + 'px'); S.setProperty('--kurz', k + 'px');
  const z = !mq.matches ? 0 : nahDran() || blattAuf() ? a + k : a ? reiterEl.offsetHeight + 62 : 0; if (Math.abs(z - blattB) < 2) return;
  blattB = z; layoutBars();
  if (mq.matches && st.lvl === 'bed') { const b = BEDS[st.bed]; if (b) animTo({ tx: b.x, ty: b.h + 0.05, tz: b.z, ppm: fitBed(b) }, 350); }
};
const blattRO = new ResizeObserver(() => blattMess()); blattRO.observe(aside); blattRO.observe(kurzEl);
let kurzT = 0;
const kurzTick = (t) => {
  if (!mq.matches) return;
  if (Math.abs(vp.zb - vp.b) > 0.5) { vp.b += (vp.zb - vp.b) * (window.__testBild || REDUCE ? 1 : 0.22); applyCam(); }
  if (t > kurzT) { kurzT = t + 200; kurzZeig(); }
};
if (mq.matches) setSheet(SH_MIN, true); // jeder Besuch beginnt mit dem Garten
mq.addEventListener('change', () => { setSheet(mq.matches ? SH_MIN : SH_HALF, true); kurzZeig(); });
