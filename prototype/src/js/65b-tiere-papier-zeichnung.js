// ---------- Katzen, Vögel und Schwalben in Papierschnitt (C3-4 Teil B) ----------
// Nur in Stilen mit `tierAn` (papier). Eigene Zeichenfunktionen, die dieselbe Pose-Schnittstelle bedienen wie drawCat, drawBird und drawAir in 66-getier.js
// (Pose und Bildnummer, gleiche Tafelgröße, Boden unten, Blick nach rechts); die bestehende Canvas-Zeichnung bleibt für klassisch unverändert. Regeln (Regelwerk 3):
// flache Flächen, keine Umrisslinien, Linien nur als gefüllte Flächen (Bänder, Sicheln), Fell als zwei bis drei Flächen (Grundton, Bauch hell, Abzeichen dunkel),
// ferne Teile in der dunklen Stufe, großer Kopf, runde Augen mit Glanzpunkt. Farben kommen aus den Gruppen `getier` und `haustiere` (Rollen der Palette), die Stufen
// d und l werden wie in der Palette gemischt (dunkel 32 % zu #4a2f52, hell 30 % zu #fff6e0).
const TIER_AN = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].tierAn);
const PZ = (() => {
  const TAU = Math.PI * 2, cm = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const dk = (c) => cm(c, '#4a2f52', 0.32), lt = (c) => cm(c, '#fff6e0', 0.3);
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
const drawCatP = (g, C, G, pose, f) => {
  const { ell, poly, blob, band, curve, sichel, dk } = PZ, far = C.dark || dk(C.fur), PI = Math.PI, TAU = PI * 2;
  const kopf = (x, y, mood) => {
    poly(g, C.fur, [[x - 15, y - 2], [x - 12, y - 25], [x - 1, y - 12]]); poly(g, C.pink, [[x - 12, y - 7], [x - 10.6, y - 18], [x - 4, y - 11]]);
    poly(g, C.fur, [[x + 1, y - 12], [x + 12, y - 25], [x + 15, y - 2]]); poly(g, C.pink, [[x + 4, y - 11], [x + 10.6, y - 19], [x + 12, y - 7]]);
    ell(g, x, y, 16, 14, C.fur);
    if (C.stripe !== false && !C.patch) [[-4, -13.5, -3, -7.5], [1.5, -14, 2, -8], [-15, 1, -9, 1.6]].forEach(([a, b, c, d]) => band(g, far, [[x + a, y + b], [x + c, y + d]], 2.8, 2));
    ell(g, x + 8.5, y + 5.5, 9, 7, C.light);                       // Schnauze und Wange hell
    if (mood === 'open') { [[0.5, 3.2, 3.9], [10.2, 2.9, 3.7]].forEach(([dx, rx, ry]) => { ell(g, x + dx, y - 1.5, rx, ry, C.eye); ell(g, x + dx + 0.2, y - 1.2, 1.1, 2.6, C.ink); ell(g, x + dx + 0.9, y - 2.8, 0.95, 0.95, G.katzeGlanz); }); }
    else if (mood === 'happy') { [0.5, 10.2].forEach((dx) => sichel(g, C.ink, x + dx, y + 1.2, 3.2, PI * 1.12, PI * 1.88, 1.7)); ell(g, x - 3.5, y + 5, 3.4, 2.4, G.katzeWange); }
    else [0.5, 10.2].forEach((dx) => sichel(g, C.ink, x + dx, y - 3, 3.2, PI * 0.12, PI * 0.88, 1.7));
    poly(g, C.pink, [[x + 12, y + 1.5], [x + 17.4, y + 1.5], [x + 14.7, y + 5]]);
    sichel(g, C.ink, x + 12.6, y + 6.2, 2.4, PI * 0.1, PI * 0.95, 1.1);
    poly(g, G.katzeBart, [[x + 16, y + 5.6], [x + 28, y + 3.2], [x + 16, y + 6.8]]); poly(g, G.katzeBart, [[x + 16, y + 7.4], [x + 28, y + 9], [x + 16, y + 8.4]]);
  };
  const schwanz = (x0, y0, cx, cy, x1, y1) => { const p = curve(x0, y0, cx, cy, x1, y1, 12); band(g, C.fur, p, 8, 6); band(g, far, p.slice(9), 6.4, 5.6); };
  const bein = (x, y0, dx, col) => { band(g, col, [[x, y0], [x + dx * 0.5, y0 + 12], [x + dx, 88]], 8, 6.4); ell(g, x + dx + 2, 90, 5.6, 3.1, C.light); };
  const streifen = (xs, y, len, tilt) => xs.forEach((x, i) => (C.patch ? ell(g, x + 1, y + len * 0.55, 6.5, len * 0.55 + 2, C.patch[i % 2], (tilt || 0) * 0.08) : C.stripe === false ? 0 : band(g, far, curve(x, y, x + 2 + (tilt || 0), y + len * 0.5, x - 1, y + len, 4), 3.4, 2)));
  if (pose === 'walk') {
    const ph = f / 4 * TAU, s = Math.sin(ph), by = 58 - Math.abs(Math.cos(ph)) * 1.5;
    schwanz(33, by - 4, 12, by - 8 + s * 2, 15, by - 34);
    bein(41, by + 6, -s * 8, far); bein(78, by + 6, s * 8, far);
    ell(g, 59, by, 31, 15, C.fur); ell(g, 61, by + 9, 22, 5.6, C.light); streifen([44, 54, 64], by - 14, 10);
    bein(47, by + 6, s * 8, C.fur); bein(84, by + 6, -s * 8, C.fur);
    kopf(95, by - 16, 'open');
  } else if (pose === 'sit' || pose === 'blink') {
    ell(g, 50, 77, 20, 16, C.fur); streifen([40, 48], 66, 12);
    schwanz(36, 86, 50, 95, 92, 89);
    ell(g, 63, 62, 18, 26, C.fur, -0.12); streifen([52], 46, 14); ell(g, 71.5, 64, 9.5, 17, C.light, -0.12);
    band(g, C.fur, [[67, 70], [67, 89]], 8, 7); band(g, C.fur, [[76, 70], [77, 89]], 8, 7); ell(g, 69, 90.5, 5.6, 3.1, C.light); ell(g, 79, 90.5, 5.6, 3.1, C.light);
    kopf(70, 33, pose === 'blink' ? 'closed' : 'open');
  } else if (pose === 'sleep') {
    schwanz(28, 76, 30, 94, 70, 88);
    ell(g, 60, 73, 37, 17 + f * 0.8, C.fur); streifen([40, 51, 62], 58, 11); ell(g, 66, 83.5, 25, 4.6, C.light);
    g.save(); g.translate(92, 72); g.scale(0.86, 0.86); kopf(0, 0, 'closed'); g.restore();
    if (f) { g.fillStyle = G.katzeSchlaf; g.font = '800 13px sans-serif'; g.fillText('z', 106, 46); g.font = '800 9px sans-serif'; g.fillText('z', 116, 36); }
  } else if (pose === 'dig') {
    schwanz(34, 58, 20, 44, 26, 20);
    ell(g, 42, 79, 16, 12.5, C.fur); streifen([36, 44], 68, 10); ell(g, 48, 90.5, 6.4, 3.2, C.light);
    ell(g, 62, 66, 26, 14, C.fur, 0.35); streifen([56, 64], 54, 10, 3);
    bein(74, 72, f ? -10 : 4, far); band(g, C.fur, [[82, 74], [86 + (f ? 6 : -2), f ? 80 : 86]], 8, 6.4); ell(g, 88 + (f ? 6 : -2), f ? 82 : 88, 5.6, 3.2, C.light);
    kopf(92, 62, 'closed');
    if (f) [[18, 74], [24, 66], [14, 82], [28, 80], [20, 58]].forEach(([x, y], i) => ell(g, x, y, 2.4 - i * 0.2, 2.1 - i * 0.2, G.katzeKruemel));
  } else { // belly: auf dem Rücken, gestreichelt
    schwanz(28, 82, 8, 86 + f * 4, 8, 66 - f * 5);
    band(g, far, [[40, 78], [32, 68], [27 + f * 2, 60]], 7.6, 6.4); ell(g, 27 + f * 2, 58.5, 5.2, 3.9, C.light);
    ell(g, 58, 79, 32, 14, C.fur, -0.06); streifen([44, 54, 64], 66, 8); ell(g, 60, 83.5, 24, 7, C.light, -0.06);
    band(g, C.fur, [[48, 78], [46, 66], [42, 59 - f]], 7.6, 6.4); ell(g, 42, 57.5 - f, 5.2, 3.9, C.light);
    band(g, C.fur, [[72, 76], [78, 66], [85, 64 - f * 2]], 7.6, 6.4); ell(g, 86, 63 - f * 2, 5, 3.9, C.light);
    g.save(); g.translate(97, 79); g.rotate(0.35); kopf(0, 0, 'happy'); g.restore();
    band(g, C.fur, [[80, 80], [88, 73], [93, 76]], 7.6, 6.4); ell(g, 94, 76.5, 5, 3.9, C.light);
  }
};

// ---------- Vogel (48 × 40) ----------
const drawBirdP = (g, C, G, pose, f) => {
  const { ell, poly, blob, band, curve, dk, lt } = PZ, rnd = C.round ? 1.15 : 1, sl = C.slim ? 0.8 : 1, kr = C.slim ? 0.84 : 1, tl = C.tl || 1, long = tl > 1.3, leg = C.leg || G.vogelBein;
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
  const auge = (x, y) => { if (C.ring) ell(g, x, y, 2.3, 2.3, C.ring); ell(g, x, y, 1.5, 1.5, G.vogelAuge); ell(g, x + 0.5, y - 0.5, 0.5, 0.5, G.luftGlanz || '#fff'); };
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
