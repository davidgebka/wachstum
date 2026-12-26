// ---------- Vogelbuch ----------
// Jede Art, die man im Garten antippt, kommt ins Vogelbuch, mit Tag und Jahr. Jede Art zählt einmal im Jahr;
// seltene bringen mehr Punkte (aus dem Regionen-Paket). Nur Darstellung und Ziele, keine Wirkung auf die Rechnung.
const vbYear = (y) => REG.birds.filter((b) => (st.vb[b.k] || []).some((e) => e[0] === y));
const vbPts = (y) => vbYear(y).reduce((s, b) => s + b.pt, 0);
// wann eine Art da ist, aus der Häufigkeit je Monat: „ganzjährig“, „Apr–Sep“, „Nov–Mär“
const birdMonths = (b) => {
  const on = b.p.map((v) => v >= 0.1); if (on.every(Boolean)) return 'ganzjährig';
  const a = on.findIndex((v, m) => v && !on[(m + 11) % 12]), e = on.findIndex((v, m) => v && !on[(m + 1) % 12]);
  return a < 0 ? '' : monG(MON, a) + '–' + monG(MON, e);
};
const updVogel = () => { const n = $('#czVogelN'); if (n) n.textContent = vbYear(st.year).length; };
const sawBird = (k, txt) => {
  const b = birdOf(k); if (!b) return txt;
  const e = st.vb[k] || (st.vb[k] = []); if (e.some((q) => q[0] === st.year)) return txt;
  const first = !e.length; e.push([st.year, Math.floor(st.day)]); if (e.length > 30) e.shift();
  const n = vbYear(st.year).length;
  const neu = (first ? 'Neu im Vogelbuch: ' : 'Dieses Jahr zum ersten Mal: ') + b.n + ' · +' + b.pt + (b.pt > 1 ? ' Punkte' : ' Punkt'); if (toastUndo) toast(neu); else { toast(neu, () => birdBook(), 'Ansehen', 6000); const cv = document.createElement('canvas'); cv.width = 96; cv.height = 80; cv.className = 'toastV'; $('#toast').prepend(cv); drawVb(cv, k, true); }
  if (n >= 5) goal('vogel5'); if (n >= 12) goal('vogel12'); if (b.wg) goal('wintergast'); if (vbPts(st.year) >= 25) goal('vogel25');
  updVogel(); save();
  return txt;
};
// Futterhaus antippen: im Winter nachfüllen (die Figur geht hin), sonst erklären
const feederTap = (d) => {
  if (feedFull(d)) return 'Das Futterhaus ist voll. Finken, Sperlinge und Meisen kommen gern, im Winter auch seltene Gäste.';
  if (!feedSeason(d)) return mj('Das Futterhaus wartet auf den Winter. Gefüttert wird von November bis März, im Sommer finden Vögel genug.');
  CMD.feed();
  if (isCozy()) { figDo({ x: FEED.x + 0.3, z: FEED.z + 0.3 }, 'basket', sayV('feed'), heartSm); return ''; }
  return 'Futter nachgefüllt. Es reicht etwa eine Woche.';
};
// Bild einer Art; noch nie gesehen: nur der Umriss
const drawVb = (cv, k, seen) => {
  const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save();
  if (AIR[k]) { g.translate(0, 12); g.scale(cv.width / 56, cv.width / 56); drawAir(g, AIR[k], 0); }
  else { g.scale(cv.width / 48, cv.height / 40); drawBird(g, k, 'stand', 0); }
  g.restore();
  if (!seen) { g.globalCompositeOperation = 'source-in'; g.fillStyle = UIC.unbekannt; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
};
const birdBook = () => naturBuch('voegel');
ACT.vbook = () => birdBook();
ACT.feeder = () => CMD.feeder();
ACT.feed = () => CMD.feed();
$('#czVogel').onclick = () => birdBook();
updVogel();
