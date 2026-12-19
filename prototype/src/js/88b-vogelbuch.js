// ---------- Vogelbuch ----------
// Jede Art, die man im Garten antippt, kommt ins Vogelbuch, mit Tag und Jahr. Jede Art zählt einmal im Jahr;
// seltene bringen mehr Punkte (aus dem Regionen-Paket). Nur Darstellung und Ziele, keine Wirkung auf die Rechnung.
const MON3 = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const vbYear = (y) => REG.birds.filter((b) => (st.vb[b.k] || []).some((e) => e[0] === y));
const vbPts = (y) => vbYear(y).reduce((s, b) => s + b.pt, 0);
// wann eine Art da ist, aus der Häufigkeit je Monat: „ganzjährig“, „Apr–Sep“, „Nov–Mär“
const birdMonths = (b) => {
  const on = b.p.map((v) => v >= 0.1); if (on.every(Boolean)) return 'ganzjährig';
  const a = on.findIndex((v, m) => v && !on[(m + 11) % 12]), e = on.findIndex((v, m) => v && !on[(m + 1) % 12]);
  return a < 0 ? '' : MON3[a] + '–' + MON3[e];
};
const updVogel = () => { const n = $('#czVogelN'); if (n) n.textContent = vbYear(st.year).length; };
const sawBird = (k, txt) => {
  const b = birdOf(k); if (!b) return txt;
  const e = st.vb[k] || (st.vb[k] = []); if (e.some((q) => q[0] === st.year)) return txt;
  const first = !e.length; e.push([st.year, Math.floor(st.day)]); if (e.length > 30) e.shift();
  const n = vbYear(st.year).length;
  toast((first ? 'Neu im Vogelbuch: ' : 'Dieses Jahr zum ersten Mal: ') + b.n + ' · +' + b.pt + (b.pt > 1 ? ' Punkte' : ' Punkt'));
  if (n >= 5) goal('vogel5'); if (n >= 12) goal('vogel12'); if (b.wg) goal('wintergast'); if (vbPts(st.year) >= 25) goal('vogel25');
  updVogel(); save();
  return txt;
};
// Futterhaus antippen: im Winter nachfüllen (die Figur geht hin), sonst erklären
const feederTap = (d) => {
  if (feedFull(d)) return 'Das Futterhaus ist voll. Finken, Sperlinge und Meisen kommen gern, im Winter auch seltene Gäste.';
  if (!feedSeason(d)) return 'Das Futterhaus wartet auf den Winter. Gefüttert wird von November bis März, im Sommer finden Vögel genug.';
  CMD.feed();
  if (isCozy()) { figDo({ x: FEED.x + 0.3, z: FEED.z + 0.3 }, 'basket', 'Frisches Futter für die Vögel.', heartSm); return ''; }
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
const birdBook = () => {
  const y = st.year, list = REG.birds, seen = vbYear(y);
  let h = '<div class="kicker">' + REG.n + ' · ' + seen.length + ' von ' + list.length + ' Arten in ' + y + ' · ' + vbPts(y) + ' Punkte</div><h2 id="dlgT">Vogelbuch</h2>';
  h += '<div class="note">Tippe Vögel im Garten an, um sie einzutragen. Jede Art zählt einmal im Jahr, seltene bringen mehr Punkte. '
    + (GARD.feeder ? 'Ein volles Futterhaus lockt von November bis März Finken, Meisen und Wintergäste an.' : 'Mit einem Futterhaus kommen im Winter mehr Arten.') + '</div>';
  h += '<div class="vbGrid">' + list.map((b) => {
    const e = st.vb[b.k] || [], ey = e.find((q) => q[0] === y), ever = e.length > 0;
    return '<div class="vb' + (ey ? ' yes' : '') + '"><canvas width="96" height="80" data-k="' + b.k + '" data-s="' + (ever ? 1 : 0) + '" aria-hidden="true"></canvas><b>' + (ever ? b.n : '?') + '</b><small>'
      + (ey ? 'gesehen am ' + fmt(ey[1]) : ever ? 'zuletzt ' + e[e.length - 1][0] : birdMonths(b)) + ' · ' + b.pt + ' P.' + (b.wg ? ' · Wintergast' : '') + '</small></div>';
  }).join('') + '</div>';
  if (!GARD.feeder) h += '<div class="btnrow"><button class="btn ghost" id="vbFeeder">Futterhaus aufhängen</button></div>';
  modal(h, (el) => {
    dlg.classList.add('wide');
    el.querySelectorAll('canvas[data-k]').forEach((cv) => drawVb(cv, cv.dataset.k, cv.dataset.s === '1'));
    const fb = el.querySelector('#vbFeeder'); if (fb) fb.onclick = () => { CMD.feeder(); dlg.close(); };
  }, () => dlg.classList.remove('wide'));
};
ACT.vbook = () => birdBook();
ACT.feeder = () => CMD.feeder();
ACT.feed = () => CMD.feed();
$('#czVogel').onclick = () => birdBook();
updVogel();
