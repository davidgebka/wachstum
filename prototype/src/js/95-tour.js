// ---------- Erste Schritte: kurze Tour ----------
const TOUR = [
  ['#stage', 'Das ist dein Garten', 'Ziehen dreht und kippt die Ansicht, Mausrad oder zwei Finger zoomen. Ein Beet antippen geht hinein, doppelt tippen geht ganz nah an eine Pflanze.'],
  ['.chips', 'Ansichten', 'Wurzeln, Licht, Stickstoff, Wasser und Gesundheit färben Boden und Beete. So siehst du, wer wem Licht oder Nährstoffe wegnimmt.'],
  ['#czNav', 'Kamera', 'Mit dem Pfeil drehst du den Garten, das Haus zeigt ihn ganz. Hinter dem Auge findest du „Von oben“ und weitere Ansichten.'],
  ['#secTime', 'Zeit', 'Das Jahresrad stellt das Datum. Die Zeit läuft im gewählten Tempo weiter, auch wenn du weg bist.', 'time'],
  ['#secPlant', 'Was zu tun ist', 'Hier stehen die Aufgaben der Woche, die Beete und die Ernte. In einem Beet planst du in drei Schritten: Fläche, Was, Wann.', 'plant'],
  ['#modeSeg', 'Vier Stufen, ein Garten', 'Zuschauen, Mithilfe, Gärtnern und Planen zeigen denselben Garten, nur mit mehr oder weniger Handarbeit. Die Rechnung dahinter ist genau dieselbe. Die Stufe gilt für alle deine Gärten.', 'plant']
];
// „Selbst anlegen“ räumt nur Einjähriges ab: Was stehen bleibt, sagt der Text
const leerText = () => { const L = [...new Set(cells.flatMap((c) => c.plan.filter((p) => isPerennial(p.k)).map((p) => nmK(p.k))))]; return L.length ? 'Die Beete sind leer, nur Mehrjähriges bleibt stehen (' + esc(listK(L)) + ').' : 'Die Beete sind leer.'; };
const tourList = () => TOUR;
let tourAsk = false;
let tourI = -1;
const tourShow = () => {
  const ov = $('#tour'), TL = tourList(); if (tourI < 0 || tourI >= TL.length) { ov.hidden = true; return; }
  if (tourAsk) { // erste Fragen: wie spielen, und im Cozy-Modus: wie anfangen?
    ov.hidden = false; const hole = $('#tourHole'); Object.assign(hole.style, { left: '50%', top: '50%', width: '0px', height: '0px' });
    $('#tourN').textContent = ''; $('#tourNext').hidden = true;
    if (tourAsk === 'start') {
      $('#tourT').textContent = 'Wie fängst du an?';
      $('#tourX').innerHTML = mj('<span class="tourPick"><button data-g="take"><b>Garten übernehmen</b><span>Mitte Mai. Die Beete sind bepflanzt, bald gibt es die erste Ernte. Du lernst Schritt für Schritt, was jetzt zu tun ist.</span></button><button data-g="fresh"><b>Selbst anlegen</b><span>Ende März. ') + leerText() + ' Du säst und pflanzt alles selbst, neue Handgriffe kommen nach und nach dazu.</span></button></span>';
      $('#tourX').querySelectorAll('button').forEach((b) => { b.onclick = () => { tourAsk = false; tourI = -1; $('#tourNext').hidden = false; ov.hidden = true; st.tour = 1; einmalMerken('neu'); tutBegin(b.dataset.g === 'fresh'); }; });
    } else {
      $('#tourT').textContent = 'Willkommen im Garten';
      $('#tourX').innerHTML = 'Du säst, pflegst und erntest, Tag für Tag durchs Gartenjahr. Verlieren kannst du nicht, und gespeichert wird von selbst.<b class="tourFrage">Wie möchtest du gärtnern?</b><span class="tourPick"><button data-m="cozy"><b>Gärtnern</b><span>Du machst die Handgriffe selbst, mit Hinweisen</span></button><button data-m="hilf"><b>Mithilfe</b><span>Die Figur pflegt und macht Vorschläge. Du säst, erntest und entscheidest</span></button><button data-m="watch"><b>Zuschauen</b><span>Die Figur macht alles allein, baut auch und stellt um</span></button><button data-m="plan"><b>Planen</b><span>Beetplan, erwartete Ernte, alle Zahlen und Werkzeuge</span></button></span><span class="note">Umschalten geht jederzeit, der Garten bleibt derselbe.</span>';
      $('#tourX').querySelectorAll('button').forEach((b) => { b.onclick = () => {
        if (b.dataset.m === 'cozy') { tourAsk = 'start'; tourShow(); return; }
        if (b.dataset.m === 'watch' || b.dataset.m === 'hilf') { tourAsk = false; tourI = -1; $('#tourNext').hidden = false; ov.hidden = true; st.tour = 1; tourPrev = null; einmalMerken('neu'); setStufe(b.dataset.m); save(); return; }
        tourAsk = false; $('#tourNext').hidden = false; setUiMode('plan'); if (tourPrev) Object.assign(st, tourPrev.cam); applyCam(); tourI = 0; setTimeout(tourShow, 400); }; });
    }
    const bx = $('#tourBox'), bw = Math.min(innerHeight < 500 ? 640 : 380, innerWidth - 24); bx.style.width = bw + 'px'; bx.style.left = (innerWidth - bw) / 2 + 'px'; bx.style.top = Math.max(12, innerHeight / 2 - bx.offsetHeight / 2) + 'px'; $('#tourX button').focus(); return;
  }
  const [sel, t, txt, tb] = TL[tourI]; if (mq.matches) { if (tb) tab(tb); setSheet(tb && sel !== '#modeSeg' ? SH_HALF : SH_MIN); }
  const el = sel === '#modeSeg' && mq.matches ? $('#modeBtn') : $(sel) && $(sel).offsetHeight ? $(sel) : $('#czViewTog'), r = el ? el.getBoundingClientRect() : { left: 20, top: 20, width: 100, height: 60 };
  ov.hidden = false; const hole = $('#tourHole'); hole.style.left = (r.left - 6) + 'px'; hole.style.top = (r.top - 6) + 'px'; hole.style.width = (r.width + 12) + 'px'; hole.style.height = (r.height + 12) + 'px';
  $('#tourT').textContent = t; $('#tourX').textContent = txt; $('#tourN').textContent = (tourI + 1) + ' von ' + TL.length; $('#tourNext').textContent = tourI === TL.length - 1 ? 'Los geht’s' : 'Weiter';
  const bx = $('#tourBox'), bw = Math.min(340, innerWidth - 24); bx.style.width = bw + 'px';
  let x = r.left + r.width / 2 - bw / 2; x = Math.max(12, Math.min(innerWidth - bw - 12, x));
  const below = r.top + r.height + 14, h = bx.offsetHeight || 170; let y = below + h < innerHeight - 8 ? below : r.top - h - 14; if (y < 8) y = Math.max(8, Math.min(innerHeight - h - 8, r.top + 20));
  bx.style.left = x + 'px'; bx.style.top = y + 'px'; $('#tourNext').focus();
};
// Beim ersten Start steht hinter der Frage schon der ruhige Cozy-Garten; „Überspringen“ lässt alles wie vorher
let tourPrev = null;
const tourStart = (ask) => {
  tourAsk = ask === true; tourI = 0;
  if (tourAsk) { tourPrev = { m: st.mode, cam: { az: st.az, el: st.el, ppm: st.ppm, tx: st.tx, ty: st.ty, tz: st.tz } }; if (!isCozy()) setUiMode('cozy'); }
  tourShow();
};
const tourEnd = () => {
  const asked = tourAsk; tourI = -1; tourAsk = false; $('#tourNext').hidden = false; tourShow(); st.tour = 1;
  // wer die Frage überspringt, landet in „Gärtnern“: Das steht schon dahinter und ist der einfachste Anfang
  if (asked) einmalMerken('neu'); tourPrev = null; save(); if (mq.matches) { tab('plant'); setSheet(SH_MIN); }
};
$('#tourNext').onclick = () => { tourI++; if (tourI >= tourList().length) tourEnd(); else tourShow(); };
$('#tourSkip').onclick = tourEnd;
addEventListener('keydown', (e) => { if (tourI >= 0 && e.key === 'Escape') tourEnd(); });
addEventListener('resize', () => { if (tourI >= 0) tourShow(); });
ACT.tour = () => (isCozy() ? tutBegin(false) : tourStart(false)); // Gärtnern: das Tutorial; Planen: die kurze Tour
