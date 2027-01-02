// ---------- Katzen, Vögel und Schwalben in Papierschnitt (C3-4 Teil B) ----------
// Eigene Zeichenfunktionen, die dieselbe Pose-Schnittstelle bedienen wie drawBird und drawAir in 66-getier.js
// (Pose und Bildnummer, gleiche Tafelgröße, Boden unten, Blick nach rechts). Regeln (Regelwerk 3):
// flache Flächen, keine Umrisslinien, Linien nur als gefüllte Flächen (Bänder, Sicheln), Fell als zwei bis drei Flächen (Grundton, Bauch hell, Abzeichen dunkel),
// ferne Teile in der dunklen Stufe, großer Kopf, runde Augen mit Glanzpunkt. Farben kommen aus den Gruppen `getier` und `haustiere` (Rollen der Palette), die Stufen
// d und l werden wie in der Palette gemischt (dunkel 32 % zu MISCH.schatten, hell 30 % zu MISCH.licht).
const PZ = (() => {
  const TAU = Math.PI * 2, cm = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const dk = (c) => cm(c, MISCH.schatten, 0.32), lt = (c) => cm(c, MISCH.licht, 0.3);
  const ell = (g, x, y, a, b, col, r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
  const poly = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  // geschlossene weiche Fläche durch Punkte (Catmull-Rom als Bézier)
  const blob = (g, col, p) => { const n = p.length; g.fillStyle = col; g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } g.closePath(); g.fill(); };
  // Band entlang eines Linienzugs, Breite w0 am Anfang bis w1 am Ende (gefüllte Fläche statt Linie)
  const band = (g, col, pts, w0, w1) => { const L = [], R = []; pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)]; let dx = q[0] - o[0], dy = q[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2; L.push([p[0] - dy * w, p[1] + dx * w]); R.push([p[0] + dy * w, p[1] - dx * w]); }); poly(g, col, L.concat(R.reverse())); };
  const curve = (x0, y0, cx, cy, x1, y1, n) => { const o = []; for (let i = 0; i <= (n || 10); i++) { const t = i / (n || 10); o.push([(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1]); } return o; };
  // Sichel (Bogen mit Dicke): Mitte, Radius, von, bis, Dicke
  const sichel = (g, col, cx, cy, r, a0, a1, t) => { const o = [], u = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; o.push([cx + Math.cos(a) * (r + t / 2), cy + Math.sin(a) * (r + t / 2)]); u.unshift([cx + Math.cos(a) * (r - t / 2), cy + Math.sin(a) * (r - t / 2)]); } poly(g, col, o.concat(u)); };
  return { ell, poly, blob, band, curve, sichel, dk, lt, cm };
})();

// ---------- Katze (128 × 96) ----------

// ---------- Vogel (48 × 40) ----------
const drawBirdP = (g, C, G, pose, f) => {
  const { ell, poly, blob, band, dk } = PZ, rnd = C.round ? 1.15 : 1, sl = C.slim ? 0.8 : 1, kr = C.slim ? 0.84 : 1, tl = C.tl || 1, long = tl > 1.3, leg = C.leg || G.vogelBein;
  const tailP = (pts) => pts.map(([x, y], i) => (i === 1 || i === 2 ? [pts[0][0] + (x - pts[0][0]) * tl, pts[0][1] + (y - pts[0][1]) * tl] : [x, y]));
  const beak = (hx, hy, peck) => { const b = peck ? (C.bk === 'lang' ? [[hx + 4, hy + 1], [hx + 10, hy + 10], [hx + 2, hy + 4]] : [[hx + 4, hy + 1], [hx + 8, hy + 7], [hx + 2, hy + 4]])
      : C.bk === 'dick' ? [[hx + 4.5, hy - 2.8], [hx + 10, hy + 0.4], [hx + 4.5, hy + 3]] : C.bk === 'lang' ? [[hx + 5, hy - 1.4], [hx + 14, hy + 0.6], [hx + 5, hy + 1.8]] : [[hx + 5, hy - 1.5], [hx + 11, hy + 0.5], [hx + 5, hy + 1.8]]; poly(g, C.beak, b); };
  const kopf = (hx, hy, r) => {
    if (C.crest) poly(g, C.crest, [[hx - 6, hy - 3], [hx - 10, hy - 12], [hx - 4, hy - 10], [hx - 1, hy - 13], [hx + 3, hy - 9], [hx + 2, hy - 3]]);
    ell(g, hx, hy, 6.9 * r, 6.4 * r, C.head);
    if (C.cap) { g.save(); g.beginPath(); g.ellipse(hx, hy, 6.9 * r, 6.4 * r, 0, 0, 7); g.clip(); g.fillStyle = C.cap; g.fillRect(hx - 8, hy - 8, 16, 7.2); g.restore(); }
    if (C.nape) ell(g, hx - 5, hy - 1.5, 2.4, 2.2, C.nape);
    if (C.face) ell(g, hx + 2, hy + 2.5, 4.8, 4, C.face); if (C.cheek) ell(g, hx + 1, hy + 1.5, 3.6, 2.8, C.cheek);
    if (C.dot) ell(g, hx + 0.5, hy + 2, 1.7, 1.5, C.dot);
    if (C.mask) ell(g, hx + 4.2, hy + 0.6, 3.6, 3.6, C.mask);
    if (C.eye) band(g, C.eye, [[hx - 4.5, hy - 1.6], [hx + 5.5, hy - 1.4]], 1.6, 1.4);
    if (C.neck) ell(g, hx - 2.5, hy + 5.5, 2.6, 1.7, C.neck);
  };
  const auge = (x, y) => { if (C.ring) ell(g, x, y, 2.3, 2.3, C.ring); ell(g, x, y, 1.5, 1.5, G.vogelAuge); ell(g, x + 0.5, y - 0.5, 0.5, 0.5, G.luftGlanz || MISCH.weiss); };
  const bar = (col, p, w) => band(g, col, p, w, w * 0.8);
  g.save(); if (long) { g.translate(7, 5.5); g.scale(0.85, 0.85); }
  if (pose === 'fly') {
    poly(g, dk(C.tail), tailP([[15, 21], [2, 17], [3, 24], [15, 24]]));
    const fl = (up) => blob(g, C.wing || C.back, up ? [[17, 20], [11, 5], [15, 2.5], [21, 4.5], [29, 19]] : [[17, 22], [11, 36], [15, 38], [21, 36], [29, 23]]);
    const fern = (up) => blob(g, dk(C.wing || C.back), up ? [[18, 20], [13, 7], [19, 6], [27, 19]] : [[18, 22], [13, 34], [19, 34], [27, 23]]);
    fern(!!f); if (!f) fl(true);
    ell(g, 24, 22, 11.5 * rnd, 6.8 * rnd * sl, C.body); ell(g, 26, 22 + 3 * sl, 8.4, 3.6 * sl, C.belly); if (C.breast) ell(g, 30, 22, 5, 4.6, C.breast);
    if (f) fl(false);
    if (C.bar) bar(C.bar, f ? [[19, 27], [26, 26]] : [[18, 15.5], [26, 15.5]], 1.9);
    kopf(35, 19, 0.86 * kr); beak(35, 19.5, false); auge(37.5, 17.5);
    g.restore(); return;
  }
  const peck = pose === 'peck', tilt = peck ? 0.55 : -0.22;
  if (C.reiher) { // hohe Beine, langer Hals; beim Fischen kippt der Hals nach vorn
    [[17, 24, 16, 38], [21, 24, 22, 38]].forEach(([x0, y0, x1, y1], i) => band(g, i ? leg : dk(leg), [[x0, y0], [x1, y1]], 1.4, 1.2)); poly(g, leg, [[14, 37.4], [19, 37.4], [19, 39], [14, 39]]); poly(g, leg, [[20, 37.4], [25, 37.4], [25, 39], [20, 39]]);
    poly(g, dk(C.tail), [[11, 20], [3, 25], [6, 28], [14, 24]]); g.save(); g.translate(18, 20); g.rotate(-0.3); ell(g, 0, 0, 10, 5.6, C.body); ell(g, 2, 2.4, 6.6, 3, C.belly); blob(g, C.wing || C.back, [[-10, 1], [-5, -4], [2, -4], [4, -1], [-1, 2.6], [-8, 3]]); g.restore();
    const hx = peck ? 37 : 30, hy = peck ? 27 + f * 2 : 6 - f; band(g, C.neck || C.head, peck ? [[25, 17], [31, 14], [35, 19], [hx - 1, hy - 1]] : [[25, 17], [29, 14], [25.5, 10], [hx - 2, hy + 0.5]], 4, 2.8);
    ell(g, hx, hy, 3.8, 3, C.head); if (C.cap) band(g, C.cap, peck ? [[hx - 1, hy - 3.6], [hx + 2, hy - 1.6]] : [[hx - 6, hy - 1], [hx + 2, hy - 2.2]], 2, 1.2);
    poly(g, C.beak, peck ? [[hx - 0.4, hy + 2.4], [hx + 4.4, hy + 10], [hx + 2.8, hy + 0.6]] : [[hx + 2.6, hy - 1.4], [hx + 12.5, hy + 1], [hx + 2.6, hy + 1.7]]); ell(g, hx + 1.4, hy - 0.6, 0.9, 0.9, G.vogelAuge); g.restore(); return;
  }
  [[21, 29, 20, 38.2], [26, 29, 27, 38.2]].forEach(([x0, y0, x1, y1], i) => { band(g, i ? leg : dk(leg), [[x0, y0], [x1, y1]], 1.8, 1.5); });
  poly(g, leg, [[17.5, 37.4], [23.2, 37.4], [23.2, 39], [17.5, 39]]); poly(g, leg, [[24.5, 37.4], [30.2, 37.4], [30.2, 39], [24.5, 39]]);
  poly(g, dk(C.tail), tailP(peck ? [[15, 21], [3, 9], [7, 7], [18, 17]] : long ? [[15, 25], [3, 30], [7, 33], [18, 27]] : [[15, 25], [3, 33], [7, 36], [18, 27]]));
  if (C.vent) ell(g, peck ? 15 : 16, peck ? 22 : 28, 3.5, 2.6, C.vent);
  g.save(); g.translate(23, peck ? 25 : 23); g.rotate(tilt);
  ell(g, 0, 0, 12.4 * rnd, 8.6 * rnd * sl, C.body); ell(g, 3, 3.6 * sl, 8.8, 5.2 * sl, C.belly); if (C.breast) ell(g, 6, 0, 6.8, 6.8, C.breast);
  if (C.spots) [[-5, -3], [-1, -5], [3, -2], [6, 2], [1, 3], [-4, 1], [8, -2], [-8, -1]].forEach(([x, y]) => ell(g, x, y, 1, 1, C.spots));
  blob(g, C.wing || C.back, [[-10, 0], [-6, -5], [1, -5.2], [4, -1], [-1, 3.4], [-8, 3]]);
  band(g, dk(C.wing || C.back), [[-9, 1.2], [2, -1.2]], 1.4, 1.1);
  if (C.bar) bar(C.bar, [[-7, -2.5], [1, -3.6]], 1.8); if (C.bar2) bar(C.bar2, [[-8, 0.4], [-1, -0.6]], 1.6);
  g.restore();
  const hx = peck ? 34 : 32, hy = peck ? 31 + f * 1.5 : 14 - f;
  if (C.slim && !peck) poly(g, C.head, [[25, 19], [hx - 4, hy], [hx + 4, hy + 2], [32, 24]]); // schlanker Hals
  kopf(hx, hy, kr);
  if (C.bib && !peck) ell(g, hx + 2.5, hy + 6.5, 2.8, 3.6, C.bib);
  if (C.stripe && !peck) band(g, C.stripe, [[29, 21], [30, 31]], 2.4, 2);
  beak(hx, hy, peck); auge(hx + 2.6, hy - 1.6);
  g.restore();
};

// ---------- Schwalbe, Segler im Flug (56 × 28) ----------
const drawAirP = (g, A, G, f) => {
  const { ell, poly, blob, dk } = PZ;
  poly(g, dk(A.back), A.fork ? [[18, 13], [2, 7.5], [12, 14], [2, 20.5], [18, 16]] : [[18, 13], [7, 10], [11, 14.5], [7, 19], [18, 16]]);
  const wing = (up) => (A.sickle ? (up ? [[22, 12], [3, 3], [10, 2], [33, 11]] : [[22, 15], [3, 26], [10, 27], [33, 16]]) : (up ? [[22, 12], [10, 1], [16, 1], [33, 11]] : [[22, 15], [12, 27], [18, 27], [33, 16]]));
  blob(g, dk(A.wing), wing(!f).map(([x, y]) => [x + 1.5, y + (f ? -1 : 1)]));   // ferner Flügel, dunkel
  if (!f) poly(g, A.wing, wing(true));
  ell(g, 28, 14, 12.4, 4.8, A.back); ell(g, 30, 16.6, 8.4, 2.6, A.belly); if (A.rump) ell(g, 19, 14, 3.6, 2.7, A.rump); if (A.throat) ell(g, 39, 15, 3.1, 2.7, A.throat); ell(g, 40, 13, 4.8, 4.4, A.back);
  poly(g, G.luftSchnabel, [[44, 12], [47.5, 13.5], [44, 14.5]]); ell(g, 41.5, 12, 1.1, 1.1, G.luftGlanz);
  if (f) poly(g, A.wing, wing(false));
};
