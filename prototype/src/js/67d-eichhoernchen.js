// ---------- Eichhörnchen: Gast an großen Bäumen mit Eicheln, Nüssen oder Zapfen (28m-wald.js) ----------
// Nur Bild, keine Wirkung im Modell. Es hält keinen Winterschlaf und versteckt im Herbst Vorräte im Boden.
const EHOERN = { m: mkFlat(0.3, 0.225), x: 0, z: 0, st: 'sit', path: [], walk: 0, t0: 0, next: 0, da: -1, baum: null };
const drawEich = (g, pose, f) => {
  const F = STYLE.topf, c = F.terrakotta, dk = F.bronze, geh = pose === 'walk', b = geh ? (f % 2 ? 4 : 0) : 0, grab = pose === 'eat' && f % 2 ? 3 : 0;
  if (pose.startsWith('walk_')) {
    const ang = pose.slice(5), wb = f % 2 ? 4 : 0, ox = ang === 'q' ? 8 : 0;
    const bushy = (cx, cy, fl) => {
      g.save(); g.translate(cx, cy); if (fl) g.scale(-1, 1);
      g.fillStyle = dk; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, 0, -30, -34, -17, -52); g.bezierCurveTo(-28, -63, -7, -74, 2, -58); g.bezierCurveTo(8, -39, -3, -24, 13, -14); g.closePath(); g.fill();
      g.fillStyle = c; g.beginPath(); g.moveTo(-2, -5); g.bezierCurveTo(-24, -5, -23, -31, -13, -48); g.bezierCurveTo(-20, -58, -8, -65, -2, -54); g.bezierCurveTo(2, -38, -5, -26, 8, -16); g.closePath(); g.fill();
      g.restore();
    };
    if (ang === 'f' || ang === 'q') {
      bushy(52, 82 - wb, false);
      fE(g, 64, 70 - wb, 16, 19, c); fE(g, 64 + ox * 0.4, 72 - wb, 10, 14, F.stroh);
      fE(g, 56, 88 - wb, 7, 4.5, dk); fE(g, 72, 88 - wb, 7, 4.5, dk);
      fP(g, dk, [[56 + ox, 34 - wb], [53 + ox, 16 - wb], [62 + ox, 31 - wb]]); fP(g, c, [[68 + ox, 34 - wb], [75 + ox, 16 - wb], [78 + ox, 31 - wb]]);
      fE(g, 64 + ox, 42 - wb, 13, 11, c);
      [[59 + ox, 41 - wb], [69 + ox, 41 - wb]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.4, 2.6, F.tinte); fE(g, ex + 0.8, ey - 0.8, 0.85, 0.85, F.papier); });
      fE(g, 64 + ox, 45 - wb, 2.1, 1.8, F.tinte);
    } else {
      fE(g, 64, 70 - wb, 16, 19, c);
      fP(g, dk, [[54, 34 - wb], [51, 16 - wb], [60, 31 - wb]]); fP(g, dk, [[68, 34 - wb], [75, 16 - wb], [78, 31 - wb]]);
      fE(g, 64, 42 - wb, 13, 11, c);
      bushy(ang === 'qb' ? 56 : 70, 82 - wb, ang === 'b');
    }
    return;
  }
  // Zwei-lagiger buschiger Schwanz (dunkler Rand + warme innere Fahne)
  g.fillStyle = dk; g.beginPath();
  if (geh) { g.moveTo(44, 72 - b); g.bezierCurveTo(22, 71 - b, 5, 59 - b, 5, 42 - b); g.bezierCurveTo(16, 31 - b, 35, 47 - b, 51, 60 - b); }
  else { g.moveTo(44, 84); g.bezierCurveTo(12, 84, 12, 50, 25, 32); g.bezierCurveTo(14, 21, 35, 10, 44, 26); g.bezierCurveTo(50, 45, 39, 60, 55, 70); }
  g.closePath(); g.fill();
  g.fillStyle = c; g.beginPath();
  if (geh) { g.moveTo(43, 69 - b); g.bezierCurveTo(26, 67 - b, 11, 56 - b, 12, 45 - b); g.bezierCurveTo(20, 39 - b, 34, 51 - b, 48, 61 - b); }
  else { g.moveTo(42, 79); g.bezierCurveTo(18, 79, 19, 53, 29, 36); g.bezierCurveTo(22, 26, 34, 19, 40, 30); g.bezierCurveTo(44, 46, 37, 58, 50, 68); }
  g.closePath(); g.fill();
  if (geh) {
    fE(g, 60, 68 - b, 22, 12.2, c, -0.1);
    fL(g, dk, 6, [[46, 76 - b], [40 + b * 2, 90]]); fL(g, dk, 6, [[76, 74 - b], [84 - b * 2, 90]]);
    fE(g, 88, 56 - b, 11.2, 9.2, c);
    fP(g, dk, [[82, 50 - b], [82, 35 - b], [89, 48 - b]]);
    fE(g, 62, 75 - b, 14, 5.2, F.stroh);
    fE(g, 92, 54 - b, 2.3, 2.5, F.tinte); fE(g, 92.8, 53.1 - b, 0.85, 0.85, F.papier);
    fE(g, 99, 58 - b, 2.1, 1.8, F.tinte);
    return;
  }
  fE(g, 58, 70, 15.5, 19, c, 0.15); fE(g, 65.5, 70, 8.2, 13.5, F.stroh, 0.1); fE(g, 54, 86, 15, 6, dk);
  fE(g, 70, 42 + grab, 12.2, 10.6, c);
  fP(g, dk, [[62, 36 + grab], [60.5, 18 + grab], [70, 32 + grab]]);
  fP(g, c, [[70, 33 + grab], [73.5, 18 + grab], [78, 34 + grab]]);
  fE(g, 74, 41 + grab, 2.5, 2.7, F.tinte); fE(g, 74.9, 40.0 + grab, 0.9, 0.9, F.papier);
  fE(g, 82, 45 + grab, 2.1, 1.8, F.tinte);
  fL(g, dk, 5, [[62, 60], [76, 57 + grab]]);
  if (pose === 'eat') { fE(g, 79, 56 + grab, 4.6, 5.2, F.holz); fE(g, 79, 52 + grab, 5.0, 2.5, dk); }
};
const EHT = {}, ehTex = (pose, f) => EHT[pose + f] || (EHT[pose + f] = hiTex(128, 96, (g) => drawEich(g, pose, f)));
// kommt ab vier Metern Baumhöhe, im Herbst öfter; fester Zufall je Tag
const ehBaum = (d) => { const t = waldListe().find((q) => WALD[q.k].nuss && waldH(q.k, waldAlt(q, d)) >= 4); if (!t) return null; const u = ((st.year * 7919 + Math.floor(d) * 104729) % 1000) / 1000; return u < (d > 240 && d < 330 ? 0.6 : 0.3) ? t : null; };
const animEich = (t, dt) => {
  const E = EHOERN, d = Math.floor(st.day); if (E.da !== d) { E.da = d; E.baum = ehBaum(d); }
  if (!E.baum || !isCozy() || st.roots || wxNow.rain > 0) { E.m.visible = false; return; }
  const B = E.baum; if (!E.m.visible) { const q = nearestFree(B.x + 0.4, B.z + 0.5); [E.x, E.z] = q >= 0 ? gPos(q) : [B.x + 0.4, B.z + 0.5]; E.path = []; E.st = 'sit'; E.next = t + 1500; }
  let pose = 'sit', f = 0;
  if (st.speed >= 0.9 || czSkip) { E.path = []; E.st = 'sit'; }
  else if (E.st === 'go') { if (E.path.length && typeof tierWinkel === 'function') E.ang = tierWinkel(E.path[0][0] - E.x, E.path[0][1] - E.z).angle; if (!pcatStep(E, dt, 0.55)) { E.st = 'eat'; E.t0 = t; E.next = t + 2500 + Math.random() * 3500; } pose = 'walk' + (E.ang && E.ang !== 's' ? '_' + E.ang : ''); f = Math.floor(E.walk / 0.07) % 2; }
  else { if (E.st === 'eat') { pose = 'eat'; f = Math.floor(t / 180) % 2; if (t > E.t0 + 2400) E.st = 'sit'; } if (t > E.next && E.st === 'sit') { const a = Math.random() * 6.28, r = 0.4 + Math.random() * 1.5; E.next = t + 3000; if (pcatGo(E, B.x + Math.cos(a) * r, B.z + Math.sin(a) * r) && E.path.length) E.st = 'go'; } }
  showFlat(E.m, E.x, terraceY(E.x, E.z) + 0.004, E.z, ehTex(pose, f));
};
