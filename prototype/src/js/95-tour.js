// ---------- Erste Schritte: kurze Tour ----------
const TOUR = [
  ['#stage', 'Das ist dein Garten', 'Ziehen dreht und kippt die Ansicht, Mausrad oder zwei Finger zoomen. Ein Beet antippen geht hinein, doppelt tippen geht ganz nah an eine Pflanze.'],
  ['.chips', 'Ansichten', 'Wurzeln, Licht, Stickstoff, Wasser und Gesundheit färben Boden und Beete. So siehst du, wer wem Licht oder Nährstoffe wegnimmt.'],
  ['#cubeBox', 'Ansichtswürfel', 'Wie in CAD-Programmen: Würfelseite antippen springt zur Ansicht, Pfeile drehen in 90-Grad-Schritten, Oben zeigt den Plan von oben.'],
  ['#secTime', 'Zeit', 'Das Jahresrad stellt das Datum. Die Zeit läuft im gewählten Tempo weiter, auch wenn du weg bist.', 'time'],
  ['#secPlant', 'Was zu tun ist', 'Hier stehen die Aufgaben der Woche, die Beete und die Ernte. In einem Beet: Feld antippen, dann „Pflanzplan“ zum Umplanen.', 'plant'],
  ['#modeSeg', 'Zwei Modi, ein Garten', 'Cozy zeigt denselben Garten gemütlicher: mit Figur, Stimmungen und Samentüten. Die Rechnung dahinter ist genau dieselbe.', 'plant']
];
const TOURC = [
  ['#stage', 'Das ist dein Garten', 'Ein Beet antippen: Deine Figur läuft hin und schaut nach den Pflanzen. Auf den Rasen tippen schickt sie spazieren. Ziehen verschiebt, zwei Finger oder Mausrad zoomen.'],
  ['#czNav', 'Rundherum schauen', 'Die Pfeile drehen den Garten in Vierteln, das Haus zeigt wieder alles.'],
  ['#secPlant', 'Was der Garten braucht', 'Gesichter zeigen, wie es den Pflanzen geht. „Machen“ erledigt eine Arbeit, die Figur zeigt sie dir. Die Lupe erklärt, warum.', 'plant'],
  ['#czTime', 'Jahreszeiten', 'Ziehen wählt den Tag. „Spielen“ lässt die Zeit gemütlich laufen, „Schnell“ einen Tag pro Sekunde. „Vorspulen“ hält an, sobald im Garten etwas zu tun ist.', 'time'],
  ['#modeSeg', 'Planung', 'Die Planung zeigt alle Zahlen, Ansichten und Werkzeuge. Du kannst jederzeit wechseln; der Garten bleibt derselbe.', 'plant']
];
const tourList = () => (isCozy() ? TOURC : TOUR);
let tourAsk = false;
let tourI = -1;
const tourShow = () => {
  const ov = $('#tour'), TL = tourList(); if (tourI < 0 || tourI >= TL.length) { ov.hidden = true; return; }
  if (tourAsk) { // erste Frage: in welchem Modus anfangen?
    ov.hidden = false; const hole = $('#tourHole'); Object.assign(hole.style, { left: '50%', top: '50%', width: '0px', height: '0px' });
    $('#tourT').textContent = 'Wie möchtest du gärtnern?'; $('#tourN').textContent = ''; $('#tourNext').hidden = true;
    $('#tourX').innerHTML = '<span class="tourPick"><button data-m="cozy"><b>Gemütlich</b><span>Mit Figur, Stimmungen und Samentüten</span></button><button data-m="plan"><b>Genau planen</b><span>Alle Zahlen, Ansichten und Werkzeuge</span></button></span><span class="note">Umschalten geht jederzeit, der Garten bleibt derselbe.</span>';
    $('#tourX').querySelectorAll('button').forEach((b) => { b.onclick = () => { tourAsk = false; $('#tourNext').hidden = false; if ((b.dataset.m === 'cozy') !== isCozy()) setUiMode(b.dataset.m); tourI = 0; setTimeout(tourShow, 650); }; });
    const bx = $('#tourBox'), bw = Math.min(380, innerWidth - 24); bx.style.width = bw + 'px'; bx.style.left = (innerWidth - bw) / 2 + 'px'; bx.style.top = Math.max(12, innerHeight / 2 - 150) + 'px'; $('#tourX button').focus(); return;
  }
  const [sel, t, txt, tb] = TL[tourI]; if (tb && mq.matches) tab(tb);
  const el = $(sel), r = el ? el.getBoundingClientRect() : { left: 20, top: 20, width: 100, height: 60 };
  ov.hidden = false; const hole = $('#tourHole'); hole.style.left = (r.left - 6) + 'px'; hole.style.top = (r.top - 6) + 'px'; hole.style.width = (r.width + 12) + 'px'; hole.style.height = (r.height + 12) + 'px';
  $('#tourT').textContent = t; $('#tourX').textContent = txt; $('#tourN').textContent = (tourI + 1) + ' von ' + TL.length; $('#tourNext').textContent = tourI === TL.length - 1 ? 'Los geht’s' : 'Weiter';
  const bx = $('#tourBox'), bw = Math.min(340, innerWidth - 24); bx.style.width = bw + 'px';
  let x = r.left + r.width / 2 - bw / 2; x = Math.max(12, Math.min(innerWidth - bw - 12, x));
  const below = r.top + r.height + 14, h = bx.offsetHeight || 170; let y = below + h < innerHeight - 8 ? below : r.top - h - 14; if (y < 8) y = Math.max(8, Math.min(innerHeight - h - 8, r.top + 20));
  bx.style.left = x + 'px'; bx.style.top = y + 'px'; $('#tourNext').focus();
};
const tourStart = (ask) => { tourAsk = ask === true; tourI = 0; tourShow(); };
const tourEnd = () => { tourI = -1; tourAsk = false; $('#tourNext').hidden = false; tourShow(); st.tour = 1; save(); if (mq.matches) tab('plant'); if (isCozy() && !st.chr) setTimeout(() => chrEdit(true), 300); };
$('#tourNext').onclick = () => { tourI++; if (tourI >= tourList().length) tourEnd(); else tourShow(); };
$('#tourSkip').onclick = tourEnd;
addEventListener('keydown', (e) => { if (tourI >= 0 && e.key === 'Escape') tourEnd(); });
addEventListener('resize', () => { if (tourI >= 0) tourShow(); });
ACT.tour = () => tourStart(false);
