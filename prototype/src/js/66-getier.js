// ---------- Getier: Katze, Vögel, Hummeln, Schmetterlinge, Schnecken, Regenwürmer ----------
// Flach gezeichnet wie Figur und Pflanzen. Was ein Tier im Modell bewirkt (die Katze scharrt in frischer Saat,
// Meisen fressen Läuse, Bienen und Hummeln bestäuben), rechnet die Simulation; hier wird es nur gezeigt.
// Antippen erklärt ein Tier, streichelt die Katze oder sammelt Schnecken ab (derselbe Befehl wie der Knopf im Beet).
const faunaG = new THREE.Group(); scene.add(faunaG);
const hiTex = (w, h, draw) => spriteTex(w * 2, h * 2, (g) => { g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; draw(g); });
const flatGeo = new THREE.PlaneGeometry(1, 1); flatGeo.translate(0, 0.5, 0);
const mkFlat = (w, h) => { const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.userData.w = w; m.userData.h = h; m.visible = false; faunaG.add(m); return m; };
// Zeichenhilfen
const fE = (g, x, y, a, b, col, r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, Math.PI * 2); g.fill(); };
const fP = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const fL = (g, col, w, pts) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const fQ = (g, col, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };

// ---------- Katze (128 × 96, Boden unten, Blick nach rechts) ----------
const CATC = { fur: '#e3913f', dark: '#c2692a', light: '#f8e3c2', pink: '#ec9a92', eye: '#4b5d24', ink: '#5a3418' };
const catHead = (g, x, y, mood) => {
  const C = CATC;
  fP(g, C.fur, [[x - 14, y - 3], [x - 11, y - 23], [x - 1, y - 12]]); fP(g, C.pink, [[x - 11.5, y - 7], [x - 10, y - 17], [x - 4, y - 11]]);
  fP(g, C.fur, [[x + 1, y - 12], [x + 11, y - 24], [x + 14, y - 3]]); fP(g, C.pink, [[x + 4, y - 11], [x + 10, y - 19], [x + 11.5, y - 7]]);
  fE(g, x, y, 15, 13.5, C.fur);
  fL(g, C.dark, 2.4, [[x - 4, y - 13], [x - 3, y - 7]]); fL(g, C.dark, 2.4, [[x + 1.5, y - 13.5], [x + 2, y - 7.5]]); fL(g, C.dark, 2.4, [[x - 14, y + 1], [x - 9, y + 1]]);
  fE(g, x + 8, y + 5, 8.5, 6.5, C.light);
  g.strokeStyle = C.ink; g.lineWidth = 1.8;
  if (mood === 'open') { fE(g, x + 0.5, y - 1.5, 2.6, 3.6, C.eye); fE(g, x + 10, y - 1.5, 2.3, 3.4, C.eye); fE(g, x + 1.3, y - 2.8, 0.9, 0.9, '#fff'); fE(g, x + 10.7, y - 2.8, 0.9, 0.9, '#fff'); }
  else if (mood === 'happy') { [x + 0.5, x + 10].forEach((ex) => { g.beginPath(); g.arc(ex, y + 0.5, 3, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }); fE(g, x - 4, y + 5, 3, 2, 'rgba(236,120,120,.45)'); }
  else { [x + 0.5, x + 10].forEach((ex) => { g.beginPath(); g.arc(ex, y - 2.5, 3, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }); }
  fP(g, C.pink, [[x + 12, y + 1.5], [x + 16.5, y + 1.5], [x + 14.3, y + 4.5]]);
  g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 14.3, y + 4.5); g.lineTo(x + 14.3, y + 6.5); g.quadraticCurveTo(x + 12, y + 8.5, x + 10.5, y + 7); g.stroke();
  fL(g, 'rgba(90,52,24,.5)', 0.9, [[x + 15, y + 6], [x + 27, y + 3.5]]); fL(g, 'rgba(90,52,24,.5)', 0.9, [[x + 15, y + 7.5], [x + 27, y + 8.5]]);
};
const catTail = (g, x0, y0, cx, cy, x1, y1) => { fQ(g, CATC.fur, 7.5, x0, y0, cx, cy, x1, y1); const t = 0.8, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1; fQ(g, CATC.dark, 7.5, px, py, (px + x1) / 2, (py + y1) / 2, x1, y1); };
const catLeg = (g, x, y0, dx, col) => { fL(g, col, 7.5, [[x, y0], [x + dx * 0.5, y0 + 12], [x + dx, 89]]); fE(g, x + dx + 2, 90.5, 5.2, 3, CATC.light); };
const catStripes = (g, xs, y, len, tilt) => xs.forEach((x) => fQ(g, CATC.dark, 3, x, y, x + 2 + (tilt || 0), y + len * 0.5, x - 1, y + len));
const drawCat = (g, pose, f) => {
  const C = CATC;
  if (pose === 'walk') {
    const ph = f / 4 * Math.PI * 2, s = Math.sin(ph), by = 58 - Math.abs(Math.cos(ph)) * 1.5;
    catTail(g, 33, by - 4, 12, by - 8 + s * 2, 15, by - 34);
    catLeg(g, 41, by + 6, -s * 8, C.dark); catLeg(g, 78, by + 6, s * 8, C.dark);
    fE(g, 59, by, 30, 14, C.fur); fE(g, 61, by + 8, 21, 5, C.light); catStripes(g, [44, 54, 64], by - 13, 9);
    catLeg(g, 47, by + 6, s * 8, C.fur); catLeg(g, 84, by + 6, -s * 8, C.fur);
    catHead(g, 95, by - 16, 'open');
  } else if (pose === 'sit' || pose === 'blink') {
    fE(g, 50, 77, 19, 15, C.fur); catStripes(g, [40, 48], 66, 12);
    fE(g, 63, 62, 17, 25, C.fur, -0.12); catStripes(g, [52], 46, 14); fE(g, 71, 64, 9, 16, C.light, -0.12);
    fL(g, C.fur, 7.5, [[67, 70], [67, 89]]); fL(g, C.fur, 7.5, [[76, 70], [77, 89]]); fE(g, 69, 90.5, 5.2, 3, C.light); fE(g, 79, 90.5, 5.2, 3, C.light);
    catTail(g, 36, 86, 50, 94, 92, 89);
    catHead(g, 70, 33, pose === 'blink' ? 'closed' : 'open');
  } else if (pose === 'sleep') {
    catTail(g, 28, 76, 30, 93, 70, 88);
    fE(g, 60, 73, 36, 16 + f * 0.8, C.fur); catStripes(g, [40, 51, 62], 58, 10); fE(g, 66, 83, 24, 4, C.light);
    g.save(); g.translate(92, 72); g.scale(0.86, 0.86); catHead(g, 0, 0, 'closed'); g.restore();
    if (f) { g.fillStyle = 'rgba(80,90,130,.75)'; g.font = '800 13px sans-serif'; g.fillText('z', 106, 46); g.font = '800 9px sans-serif'; g.fillText('z', 116, 36); }
  } else if (pose === 'dig') {
    catTail(g, 34, 58, 20, 44, 26, 20);
    fE(g, 42, 79, 15, 12, C.fur); catStripes(g, [36, 44], 68, 10); fE(g, 48, 90.5, 6, 3, C.light);
    fE(g, 62, 66, 25, 13, C.fur, 0.35); catStripes(g, [56, 64], 54, 10, 3);
    catLeg(g, 74, 72, f ? -10 : 4, C.dark); fL(g, C.fur, 7.5, [[82, 74], [86 + (f ? 6 : -2), f ? 80 : 86]]); fE(g, 88 + (f ? 6 : -2), f ? 82 : 88, 5, 3, C.light);
    catHead(g, 92, 62, 'closed');
    if (f) [[18, 74], [24, 66], [14, 82], [28, 80], [20, 58]].forEach(([x, y], i) => fE(g, x, y, 2.2 - i * 0.2, 2 - i * 0.2, '#6b4a30'));
  } else { // belly: auf dem Rücken, gestreichelt
    catTail(g, 28, 82, 8, 86 + f * 4, 8, 66 - f * 5);
    fL(g, C.dark, 7, [[40, 78], [32, 68], [27 + f * 2, 60]]); fE(g, 27 + f * 2, 58.5, 4.8, 3.6, C.light);
    fE(g, 58, 79, 31, 13, C.fur, -0.06); catStripes(g, [44, 54, 64], 66, 7); fE(g, 60, 83, 23, 6.5, C.light, -0.06);
    fL(g, C.fur, 7, [[48, 78], [46, 66], [42, 59 - f]]); fE(g, 42, 57.5 - f, 4.8, 3.6, C.light);
    fL(g, C.fur, 7, [[72, 76], [78, 66], [85, 64 - f * 2]]); fE(g, 86, 63 - f * 2, 4.6, 3.6, C.light);
    g.save(); g.translate(97, 79); g.rotate(0.35); catHead(g, 0, 0, 'happy'); g.restore();
    fL(g, C.fur, 7, [[80, 80], [88, 73], [93, 76]]); fE(g, 94, 76.5, 4.6, 3.6, C.light);
  }
};
const CATT = {}; [['walk', 4], ['sit', 1], ['blink', 1], ['sleep', 2], ['dig', 2], ['belly', 2]].forEach(([p, n]) => { for (let f = 0; f < n; f++) CATT[p + f] = hiTex(128, 96, (g) => drawCat(g, p, f)); });
// eingerollter Igel: Stachelkugel, nur die Nasenspitze schaut heraus
const ballT = hiTex(80, 60, (g) => {
  fE(g, 40, 56, 22, 3.5, 'rgba(60,45,30,.35)');
  for (let q = 0; q < 40; q++) { const a = Math.PI * 0.8 + q / 39 * Math.PI * 1.4, x = 40 + Math.cos(a) * 17, y = 36 + Math.sin(a) * 16; fL(g, '#4b3a2c', 2.6, [[x, y], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]]); }
  fE(g, 40, 37, 19, 18, '#6d5440'); for (let q = 0; q < 18; q++) { const a = Math.PI * 0.9 + q / 17 * Math.PI * 1.2; fL(g, '#4b3a2c', 2, [[40 + Math.cos(a) * 8, 37 + Math.sin(a) * 8], [40 + Math.cos(a) * 15, 37 + Math.sin(a) * 14]]); }
  fE(g, 52, 48, 6, 4.5, '#c9a77f', -0.4); fE(g, 56.5, 46.5, 1.8, 1.8, '#222');
});

// ---------- Vögel (48 × 40, Boden unten, Blick nach rechts) ----------
const BIRD = {
  amsel: { n: 'Amsel', body: '#2c2926', back: '#252220', belly: '#36312d', head: '#2c2926', beak: '#efa21b', ring: '#efa21b', tail: '#1f1d1b', w: 0.2 },
  rotk: { n: 'Rotkehlchen', body: '#8a7556', back: '#7c6a4c', belly: '#efe7d8', head: '#8a7556', face: '#e8743a', breast: '#e8743a', beak: '#3a2e24', tail: '#6f5d44', w: 0.15, round: 1 },
  meise: { n: 'Kohlmeise', body: '#8aa35a', back: '#7d9a4f', belly: '#f1d33a', head: '#22211f', cheek: '#fbfbf6', beak: '#2a2622', tail: '#5f7590', wing: '#6f86a3', stripe: '#22211f', w: 0.14 }
};
const drawBird = (g, k, pose, f) => {
  const C = BIRD[k], rnd = C.round ? 1.15 : 1;
  if (pose === 'fly') {
    fP(g, C.tail, [[15, 21], [2, 17], [3, 24], [15, 24]]);
    if (!f) fP(g, C.wing || C.back, [[17, 19], [10, 3], [20, 4], [29, 19]]);
    fE(g, 24, 22, 11 * rnd, 6.5 * rnd, C.body); fE(g, 26, 25, 8, 3.5, C.belly); if (C.breast) fE(g, 30, 22, 5, 4.5, C.breast);
    if (f) fP(g, C.wing || C.back, [[17, 23], [11, 37], [21, 35], [29, 23]]);
    fE(g, 35, 19, 6, 5.5, C.head); if (C.face) fE(g, 37, 21, 4, 3.5, C.face); if (C.cheek) fE(g, 36, 20.5, 3, 2.4, C.cheek);
    fP(g, C.beak, [[40, 17], [45.5, 19.5], [40, 21]]); fE(g, 37.5, 17.5, 1.3, 1.3, '#111');
    return;
  }
  const peck = pose === 'peck', tilt = peck ? 0.55 : -0.22;
  fL(g, '#6a5240', 1.6, [[21, 29], [20, 38]]); fL(g, '#6a5240', 1.6, [[26, 29], [27, 38]]); fL(g, '#6a5240', 1.4, [[18, 38], [23, 38]]); fL(g, '#6a5240', 1.4, [[25, 38], [30, 38]]);
  fP(g, C.tail, peck ? [[15, 21], [3, 9], [7, 7], [18, 17]] : [[15, 25], [3, 33], [7, 36], [18, 27]]);
  g.save(); g.translate(23, peck ? 25 : 23); g.rotate(tilt);
  fE(g, 0, 0, 12 * rnd, 8.2 * rnd, C.body); fE(g, 3, 3.5, 8.5, 5, C.belly); if (C.breast) fE(g, 6, 0, 6.5, 6.5, C.breast);
  fE(g, -3, -1.5, 8, 4.6, C.wing || C.back, -0.15); fL(g, 'rgba(0,0,0,.18)', 1, [[-9, 0], [2, -2]]);
  g.restore();
  const hx = peck ? 34 : 32, hy = peck ? 31 + f * 1.5 : 14 - f;
  fE(g, hx, hy, 6.8, 6.2, C.head); if (C.face) fE(g, hx + 2, hy + 2.5, 4.8, 4, C.face); if (C.cheek) fE(g, hx + 1, hy + 1.5, 3.6, 2.8, C.cheek);
  if (C.stripe && !peck) fL(g, C.stripe, 2.2, [[29, 21], [30, 31]]);
  fP(g, C.beak, peck ? [[hx + 4, hy + 1], [hx + 8, hy + 7], [hx + 2, hy + 4]] : [[hx + 5, hy - 1.5], [hx + 11, hy + 0.5], [hx + 5, hy + 1.8]]);
  fE(g, hx + 2.6, hy - 1.6, 1.4, 1.4, '#111'); if (C.ring) { g.strokeStyle = C.ring; g.lineWidth = 0.9; g.beginPath(); g.arc(hx + 2.6, hy - 1.6, 2.1, 0, 7); g.stroke(); }
};
const BIRDT = {}; Object.keys(BIRD).forEach((k) => { [['stand', 2], ['peck', 2], ['fly', 2]].forEach(([p, n]) => { for (let f = 0; f < n; f++) BIRDT[k + p + f] = hiTex(48, 40, (g) => drawBird(g, k, p, f)); }); });
// Schwalbe im Flug (56 × 28)
const swalT = [0, 1].map((f) => hiTex(56, 28, (g) => {
  fP(g, '#1d2b52', [[18, 13], [2, 8], [12, 14], [2, 20], [18, 16]]);
  if (!f) fP(g, '#22305a', [[22, 12], [10, 1], [16, 1], [33, 11]]);
  fE(g, 28, 14, 12, 4.5, '#203058'); fE(g, 30, 16.5, 8, 2.4, '#f3efe6'); fE(g, 39, 15, 3, 2.6, '#b8432e'); fE(g, 40, 13, 4.6, 4.2, '#203058');
  fP(g, '#111', [[44, 12], [47.5, 13.5], [44, 14.5]]); fE(g, 41.5, 12, 0.9, 0.9, '#fff');
  if (f) fP(g, '#22305a', [[22, 15], [12, 27], [18, 27], [33, 16]]);
}));
// ---------- Insekten, Schnecken, Würmer ----------
const humT = [0, 1].map((f) => hiTex(40, 36, (g) => {
  fE(g, 18, f ? 9 : 11, 7, 4.5, 'rgba(255,255,255,.75)', f ? -0.7 : -0.3); fE(g, 25, f ? 9 : 11, 6, 4, 'rgba(255,255,255,.65)', f ? 0.7 : 0.3);
  fL(g, '#222', 1.2, [[16, 27], [14, 32]]); fL(g, '#222', 1.2, [[21, 28], [21, 33]]); fL(g, '#222', 1.2, [[26, 27], [28, 32]]);
  for (let q = 0; q < 26; q++) { const a = q / 26 * Math.PI * 2; fE(g, 20 + Math.cos(a) * 11, 21 + Math.sin(a) * 8.5, 2.3, 2.3, '#262320'); }
  fE(g, 20, 21, 11, 8.5, '#262320'); fE(g, 25, 21, 3.2, 8, '#f2c53a'); fE(g, 15, 21, 2.6, 7.5, '#f2c53a'); fE(g, 10, 21, 3, 6, '#f4efe6');
  fE(g, 32, 21, 4.5, 4.5, '#1d1b19'); fL(g, '#1d1b19', 1, [[34, 18], [37, 13]]);
}));
const BFLY = { zitron: ['#f3df48', '#e9cf2c', null, 'Zitronenfalter'], pfau: ['#c4432e', '#a8372a', '#3b6fb0', 'Tagpfauenauge'], kohl: ['#f6f4ee', '#e9e6dc', '#2b2b2b', 'Kohlweißling'] };
const bflyT = {}; Object.keys(BFLY).forEach((k) => { [0, 1].forEach((f) => { bflyT[k + f] = hiTex(44, 36, (g) => {
  const [c1, c2, sp] = BFLY[k]; g.save(); g.translate(22, 18); g.scale(f ? 0.3 : 1, 1);
  [-1, 1].forEach((s) => { fE(g, s * 10, -5, 10, 8, c1, s * 0.35); fE(g, s * 8, 7, 7, 6, c2, -s * 0.4);
    if (k === 'pfau') { fE(g, s * 13, -7, 3.6, 3.6, '#f2d05a'); fE(g, s * 13, -7, 2.4, 2.4, sp); fE(g, s * 13, -7, 1, 1, '#111'); fE(g, s * 9, 8, 2.4, 2.4, '#2a2a2a'); }
    if (k === 'kohl') { fE(g, s * 16, -10, 3.4, 2.6, sp, s * 0.4); fE(g, s * 10, -3, 1.6, 1.6, sp); }
    if (k === 'zitron') fE(g, s * 9, -4, 1.3, 1.3, '#e07a2a'); });
  g.restore(); fE(g, 22, 19, 1.8, 8, '#2b2520'); fL(g, '#2b2520', 0.9, [[21, 11], [18, 4]]); fL(g, '#2b2520', 0.9, [[23, 11], [26, 4]]);
}); }); });
const slugT = [0, 1].map((f) => hiTex(56, 22, (g) => {
  const L = f ? 4 : 0; g.fillStyle = '#c0622c'; g.beginPath(); g.moveTo(3 - L, 19); g.quadraticCurveTo(12, 9, 28, 8); g.quadraticCurveTo(44, 7, 48 + L * 0.3, 14); g.lineTo(51 + L * 0.3, 19); g.closePath(); g.fill();
  fE(g, 32, 11, 11, 5, '#a9521f'); for (let q = 0; q < 6; q++) fE(g, 25 + q * 3, 10 + (q % 2), 0.9, 0.9, '#8f4419');
  fE(g, 20, 11, 6, 1.4, 'rgba(255,230,200,.45)', -0.15); fL(g, '#9a4a1c', 1.6, [[45, 11], [50, 3 - f]]); fL(g, '#9a4a1c', 1.4, [[43, 11], [45, 5]]); fE(g, 50, 3 - f, 1.4, 1.4, '#7a3814');
}));
const wormT = [0, 1].map((f) => hiTex(44, 16, (g) => {
  fE(g, 8, 12, 7, 2.6, '#4e3a2a'); g.strokeStyle = '#d98d88'; g.lineWidth = 3.6; g.beginPath();
  for (let x = 8; x <= 38; x += 2) { const y = 11 - Math.sin((x - 8) / 30 * Math.PI) * (f ? 6 : 3) + Math.sin(x * 0.35 + f * 2) * 1.6; x === 8 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  fE(g, 18, f ? 7.5 : 9, 2.4, 2.1, '#c46f6b');
}));
const poopT = hiTex(36, 30, (g) => {
  fE(g, 18, 26, 16, 3.6, '#5a4130'); [[8, 25], [27, 24], [12, 27.5], [25, 27.5]].forEach(([x, y]) => fE(g, x, y, 2, 1.4, '#6e523b'));
  fE(g, 18, 23, 9, 4, '#6f4a2d'); fE(g, 18, 19.5, 6.6, 3.4, '#7b5434'); fE(g, 18.5, 16.4, 4.2, 2.6, '#86603d'); fE(g, 19, 14, 2, 1.6, '#86603d'); fE(g, 15.5, 18.5, 1.8, 0.9, 'rgba(255,255,255,.3)');
  [12, 18, 24].forEach((x, i) => { g.strokeStyle = 'rgba(120,140,90,.8)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, 11 - i % 2); g.bezierCurveTo(x - 2.5, 8, x + 2.5, 6, x, 2 + i % 2); g.stroke(); });
});

// ---------- Nistkasten und Zweige (echte Körper, vom Modell gesteuert) ----------
const nestBox = new THREE.Group(); propsG.add(nestBox); nestBox.visible = false;
{ const wood = lam(0xa8794e), dark = lam(0x7a5636);
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.13), wood); bx.position.y = 0.11; nestBox.add(bx);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.18), dark); rf.position.set(0, 0.235, 0.015); rf.rotation.x = 0.25; nestBox.add(rf);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.027, 16), new THREE.MeshBasicMaterial({ color: 0x2a1d12 })); hole.position.set(0, 0.15, 0.0655); nestBox.add(hole);
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), dark); perch.rotation.x = Math.PI / 2; perch.position.set(0, 0.1, 0.085); nestBox.add(perch); }
// Nistkasten hängt am Baum mit Wicklern, sonst am ersten Baum, ohne Baum am Schuppen
const nestTree = () => GARD.trees.find((q) => OBST[q.art].wick) || GARD.trees[0];
const NEST = { x: 0, y: 0, z: 0, nx: 0, nz: 1 }; // Einflugloch und Blickrichtung
const placeNest = () => {
  nestBox.visible = !!GARD.nest;
  const t = nestTree();
  if (t) { const a = Math.atan2(1, -1), r = Math.min(0.16, 0.035 + 0.009 * t.s.age) + 0.05, y = Math.max(0.6, ulOf(t.art, t.ul).stem * 0.8); nestBox.position.set(t.x + Math.sin(a) * r, y, t.z + Math.cos(a) * r); nestBox.rotation.set(0, a, 0); }
  else { nestBox.position.set(SHED.x + 0.26, 0.72, SHED.z + 0.47); nestBox.rotation.set(0, 0, 0); }
  const r = nestBox.rotation.y; NEST.nx = Math.sin(r); NEST.nz = Math.cos(r); NEST.x = nestBox.position.x + NEST.nx * 0.09; NEST.y = nestBox.position.y + 0.12; NEST.z = nestBox.position.z + NEST.nz * 0.09;
};
const twigG = new THREE.Group(); propsG.add(twigG); let twigKey = '';
const twigM = lam(0x8a6a48), twigGeo = new THREE.CylinderGeometry(0.005, 0.007, 1, 5); twigGeo.translate(0, 0.5, 0);
const placeTwigs = () => {
  const key = BEDS.map((b) => (b.twigs ? b.id + b.x + ',' + b.z + ',' + b.nx + ',' + b.nz : '')).join('|'); if (key === twigKey) return; twigKey = key;
  while (twigG.children.length) twigG.remove(twigG.children[0]);
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  BEDS.forEach((b) => { if (!b.twigs) return; b.cells.forEach((c) => { for (let q = 0; q < 2; q++) { const m = new THREE.Mesh(twigGeo, twigM), hgt = 0.16 + r() * 0.1; m.scale.set(1, hgt, 1); m.position.set(c.x + (r() - 0.5) * 0.22, b.h, c.z + (r() - 0.5) * 0.22); m.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); twigG.add(m); } }); });
};
const poopM = []; for (let q = 0; q < 6; q++) { const m = mkFlat(0.1, 0.083); m.material.map = poopT; poopM.push(m); }

// ---------- Hilfen: Boden, freie Plätze, Blickrichtung ----------
const bedAt = (x, z) => BEDS.find((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2);
const groundY = (x, z) => { const b = bedAt(x, z); return b ? b.h : 0; };
const camRight = new THREE.Vector3();
const faceTo = (m, dx, dz) => { const s = dx * camRight.x + dz * camRight.z; if (Math.abs(s) > 0.002) m.userData.face = s > 0 ? 1 : -1; };
const showFlat = (m, x, y, z, tex) => {
  if (tex && m.material.map !== tex) { m.material.map = tex; m.material.needsUpdate = true; }
  const cd = camDir(st.az, st.el), k = 1 / Math.max(0.5, Math.cos(st.el * Math.PI / 180));
  m.position.set(x, y, z); m.rotation.set(0, Math.atan2(cd.x, cd.z), 0); m.scale.set((m.userData.face || 1) * m.userData.w, m.userData.h * k, 1); m.visible = true;
};
let fSeed = 7; const frnd = () => { fSeed = (fSeed * 16807) % 2147483647; return fSeed / 2147483647; };
const freeSpot = (avoid, minD, near) => {
  buildGrid(); let best = null;
  for (let q = 0; q < 40; q++) {
    const i = Math.floor(frnd() * GRID.free.length); if (!GRID.free[i]) continue; const [x, z] = gPos(i);
    if (near && Math.hypot(x - near[0], z - near[1]) > near[2]) continue;
    if ((avoid || []).every(([ax, az]) => Math.hypot(x - ax, z - az) > (minD || 0))) { best = [x, z]; break; }
  }
  return best;
};
const threats = () => { const o = []; if (chr.visible) o.push([FIG.x, FIG.z, 'fig']); if (CAT.m.visible) o.push([CAT.x, CAT.z, 'cat']); return o; };
const inSnow = () => wxNow.cover > 0.4;

// ---------- Katze ----------
const CAT = { m: mkFlat(0.38, 0.285), x: 0, y: 0, z: 0, st: 'off', path: [], walk: 0, day: -1, dug: -1, t0: 0, until: 0, rest: null, dig: null, hop: null, heartT: 0 };
const sightRay = new THREE.Raycaster();
const seenFromCam = (x, z) => { sightRay.set(new THREE.Vector3(x, 0.15, z), camDir(st.az, st.el)); return !sightRay.intersectObjects([heap, shedG, barrel].concat(Object.values(TREES3).map((T) => T.g.children[0]).filter(Boolean), BEDS.map((b) => b.box)), true).length; };
const catEntry = () => { buildGrid(); const q = nearestFree(LAWN.x - LAWN.w / 2 + 0.1, LAWN.z - LAWN.d / 2 + 0.3 + frnd() * LAWN.d * 0.5); return q >= 0 ? gPos(q) : [LAWN.x - LAWN.w / 2 + 0.3, LAWN.z]; };
const catGo = (x, z) => { buildGrid(); let a = gIdx(CAT.x, CAT.z); if (a < 0 || !GRID.free[a]) a = nearestFree(CAT.x, CAT.z); const b = nearestFree(x, z), p = astar(a, b); CAT.path = p ? p.slice(1) : []; return !!p; };
const catToday = (d) => SIM && SIM.cat ? SIM.cat.find((e) => e.d === d) : null;
const catHere = (d) => !!SIM && !st.roots && catDays().v[dI(d)] && !inSnow();
const catPlanDay = (d, t, fast) => {
  CAT.day = d; const dig = catToday(d), c = dig && cells[dig.k];
  CAT.dig = c && CAT.dug !== d ? c : null;
  // Ruheplatz in der Sonne, den man von der Kamera aus sieht (nicht hinter Schuppen, Kompost oder Beet)
  buildGrid(); const pk = catDays().pick[dI(d)], cand = [];
  for (let q = 0; q < 24; q++) { const i = Math.floor(((pk * 7919 + q * 0.6180339) % 1) * GRID.free.length); if (GRID.free[i]) { const [x, z] = gPos(i); if (seenFromCam(x, z)) cand.push([x, z]); } }
  CAT.rest = cand.length ? cand[0] : gPos(nearestFree(LAWN.x, LAWN.z + LAWN.d * 0.3));
  if (fast) { if (CAT.dig) CAT.dug = d; CAT.dig = null; [CAT.x, CAT.z] = CAT.rest; CAT.y = 0; CAT.path = []; CAT.st = 'sleep'; CAT.t0 = t; return; }
  if (CAT.dig) { catGo(c.x, c.z); CAT.st = 'toDig'; } else { catGo(CAT.rest[0], CAT.rest[1]); CAT.st = 'toRest'; }
};
const catStep = (dt, speed) => {
  if (!CAT.path.length) return false; const [tx, tz] = CAT.path[0], dx = tx - CAT.x, dz = tz - CAT.z, dist = Math.hypot(dx, dz), step = speed * dt;
  faceTo(CAT.m, dx, dz); CAT.walk += Math.min(step, dist);
  if (dist <= step) { CAT.x = tx; CAT.z = tz; CAT.path.shift(); } else { CAT.x += dx / dist * step; CAT.z += dz / dist * step; }
  return true;
};
const animCat = (t, dt) => {
  const d = Math.floor(st.day), fast = st.speed >= 0.9 || !!czSkip;
  if (!catHere(d)) {
    if (CAT.st === 'off') { CAT.m.visible = false; return; }
    if (fast || CAT.st === 'gone') { CAT.st = 'off'; CAT.m.visible = false; return; }
    if (CAT.st !== 'out') { CAT.hop = null; CAT.y = 0; const [ex, ez] = catEntry(); catGo(ex, ez); CAT.st = 'out'; }
  } else if (CAT.st === 'off' || CAT.st === 'out' || CAT.day !== d) {
    if (CAT.st === 'off') { [CAT.x, CAT.z] = catEntry(); CAT.y = 0; }
    catPlanDay(d, t, fast && CAT.st === 'off');
  }
  let pose = 'sit0', moving = false;
  if (CAT.hop) { // auf das Beet springen oder herunter
    const u = Math.min(1, (t - CAT.hop.t0) / 450); CAT.x = CAT.hop.x0 + (CAT.hop.x1 - CAT.hop.x0) * u; CAT.z = CAT.hop.z0 + (CAT.hop.z1 - CAT.hop.z0) * u; CAT.y = CAT.hop.y0 + (CAT.hop.y1 - CAT.hop.y0) * u + Math.sin(u * Math.PI) * 0.18;
    faceTo(CAT.m, CAT.hop.x1 - CAT.hop.x0, CAT.hop.z1 - CAT.hop.z0); pose = 'walk1';
    if (u >= 1) { const nx = CAT.hop.next; CAT.hop = null; nx(); }
  } else if (CAT.st === 'toDig' || CAT.st === 'toRest' || CAT.st === 'out') {
    moving = catStep(dt, 0.42); pose = 'walk' + (Math.floor(CAT.walk / 0.06) % 4);
    if (!moving) {
      if (CAT.st === 'out') { CAT.st = 'gone'; CAT.m.visible = false; return; }
      if (CAT.st === 'toDig' && CAT.dig) { const c = CAT.dig, b = c.b; CAT.hop = { t0: t, x0: CAT.x, z0: CAT.z, y0: 0, x1: c.x, z1: c.z, y1: b.h, next: () => { CAT.st = 'dig'; CAT.t0 = t; } }; }
      else { CAT.st = 'sit'; CAT.t0 = t; }
    }
  } else if (CAT.st === 'dig') {
    pose = 'dig' + (Math.floor((t - CAT.t0) / 230) % 2);
    if (t - CAT.t0 > 3200) { CAT.dug = d; const c = CAT.dig; CAT.dig = null; buildGrid(); const q = nearestFree(c.x, c.z), [ox, oz] = q >= 0 ? gPos(q) : [c.x, c.z + 0.6];
      CAT.hop = { t0: t, x0: CAT.x, z0: CAT.z, y0: CAT.y, x1: ox, z1: oz, y1: 0, next: () => { catGo(CAT.rest[0], CAT.rest[1]); CAT.st = 'toRest'; } }; }
  } else if (CAT.st === 'wait') { // wartet auf die Figur, die sie streicheln will
    pose = 'sit0'; faceTo(CAT.m, FIG.x - CAT.x, FIG.z - CAT.z);
    if ((!FIG.path.length && Math.hypot(FIG.x - CAT.x, FIG.z - CAT.z) < 0.7) || t - CAT.t0 > 6000) { CAT.st = 'pet'; CAT.t0 = t; purr(3); }
  } else if (CAT.st === 'pet') {
    pose = 'belly' + (Math.floor((t - CAT.t0) / 380) % 2);
    if (t > CAT.heartT) { CAT.heartT = t + 650; popAt(CAT.x, CAT.y + 0.32, CAT.z, heartSm); }
    if (t - CAT.t0 > 3600) { CAT.st = 'sleep'; CAT.t0 = t; }
  } else if (CAT.st === 'sit') { pose = (t % 4200) < 160 ? 'blink0' : 'sit0'; if (t - CAT.t0 > 7000) { CAT.st = 'sleep'; CAT.t0 = t; } }
  else if (CAT.st === 'sleep') pose = 'sleep' + (REDUCE ? 0 : Math.floor(t / 1300) % 2);
  if (!CAT.hop && CAT.st !== 'dig') CAT.y = 0;
  showFlat(CAT.m, CAT.x, CAT.y + 0.004, CAT.z, CATT[pose]);
};
// streicheln: in Cozy läuft die Figur hin und kniet sich dazu
const petCat = () => {
  if (CAT.st === 'dig' || CAT.hop) return 'Die Katze ist gerade beschäftigt. Gleich!';
  CAT.path = []; goal('katze');
  if (isCozy() && chr.visible) {
    const dx = FIG.x - CAT.x, dz = FIG.z - CAT.z, L = Math.hypot(dx, dz) || 1;
    walkTo(CAT.x + dx / L * 0.36, CAT.z + dz / L * 0.36); FIG.look = { x: CAT.x, z: CAT.z }; FIG.slow = false; FIG.queue = { pose: 'kneel', line: 'Na du? Wer ist hier so flauschig?', fx: heartSm };
    CAT.st = 'wait'; CAT.t0 = performance.now(); return '';
  }
  CAT.st = 'pet'; CAT.t0 = performance.now(); purr(3); return 'Prrr. Die Nachbarskatze lässt sich gern kraulen.';
};
// Schnurren: gefiltertes Rauschen, 26-mal in der Sekunde gepulst (nur mit eingeschaltetem Ton)
const purr = (sec) => {
  if (!st.sound || !AC) return; const n = Math.floor(AC.sampleRate * sec), buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) { const t = i / AC.sampleRate, env = Math.min(1, t * 3, (sec - t) * 3), br = 0.55 + 0.45 * Math.sin(2 * Math.PI * t / 1.4); ch[i] = (Math.random() * 2 - 1) * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 26 * t), 3) * env * br; }
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain(); src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 380; gn.gain.value = 0.5; src.connect(f); f.connect(gn); gn.connect(AC.destination); src.start();
};
const heartSm = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21l-8.2-8a5 5 0 0 1 8.2-6 5 5 0 0 1 8.2 6z" fill="#e0603f"/></svg>';
const popAt = (x, y, z, html) => { const [sx, sy] = proj(x, y, z); if (sx < 0 || sx > vp.w || sy < 0 || sy > vp.h) return; const el = document.createElement('div'); el.className = 'fx'; el.innerHTML = html; el.style.left = sx + 'px'; el.style.top = sy + 'px'; $('#stage').appendChild(el); setTimeout(() => el.remove(), 1500); };

// ---------- Vögel ----------
// Amseln und Rotkehlchen hüpfen über den Rasen und fliehen vor Katze und Figur; das Rotkehlchen ist zutraulich
// und kommt, sobald die Figur kniet und in der Erde arbeitet. Meisen fliegen zwischen Nistkasten und Beeten hin und her.
const mkBird = (k) => ({ k, m: mkFlat(BIRD[k].w, BIRD[k].w * 40 / 48), x: 0, y: 0, z: 0, st: 'off', t0: 0, next: 0, fl: null, pose: 'stand', on: false });
const BIRDS = [mkBird('amsel'), mkBird('amsel'), mkBird('rotk'), mkBird('meise'), mkBird('meise')];
const perches = () => {
  const o = [[BARREL.x + 0.12, 0.8, BARREL.z], [SHED.x, 1.57, SHED.z + 0.15], [GARD.heap.x - 0.3, 0.655, GARD.heap.z + 0.41], [GARD.heap.x + 0.3, 0.655, GARD.heap.z + 0.41]];
  BEDS.forEach((b) => o.push([b.x + b.w * 0.3, b.h + 0.02, b.z + b.d / 2 + 0.035], [b.x - b.w * 0.35, b.h + 0.02, b.z - b.d / 2 - 0.035]));
  if (GARD.nest) o.push([nestBox.position.x, nestBox.position.y + 0.25, nestBox.position.z]);
  return o;
};
const flyTo = (B, t, x, y, z, then) => { const dist = Math.hypot(x - B.x, y - B.y, z - B.z); B.fl = { t0: t, dur: Math.max(500, dist / 1.9 * 1000), x0: B.x, y0: B.y, z0: B.z, x1: x, y1: y, z1: z, then }; B.st = 'fly'; };
const landSpot = (B, near) => { const s = freeSpot(threats().map(([x, z]) => [x, z]), B.k === 'rotk' ? 0.3 : 1.1, near); return s; };
const birdActive = (B, d, dd) => {
  if (st.roots) return false;
  if (B.k === 'meise') { const i = BIRDS.indexOf(B) - 3; return titsOn() ? true : (d < 85 || d > 290) && i === 0; }
  if (B.k === 'amsel') return BIRDS.indexOf(B) === 0 || (d > 60 && d < 300);
  return true;
};
let robinT = 0;
const animBird = (B, t, dt, d, dd) => {
  const on = birdActive(B, d, dd);
  if (!on) { B.m.visible = false; B.st = 'off'; return; }
  if (B.st === 'off') { const p = perches(), q = p[Math.floor(frnd() * p.length)]; [B.x, B.y, B.z] = q; B.st = 'perch'; B.t0 = t; B.next = t + 1500 + frnd() * 5000; B.m.userData.face = frnd() < 0.5 ? 1 : -1; }
  let tex = 'stand0';
  const lure = B.k === 'rotk' && t < robinT && chr.visible, th = threats(), near = (r) => th.some(([x, z, w]) => (B.k !== 'rotk' || w === 'cat' || r < 0.3) && Math.hypot(B.x - x, B.z - z) < r);
  if (B.st === 'fly') {
    const u = Math.min(1, (t - B.fl.t0) / B.fl.dur), e = u * u * (3 - 2 * u);
    const nx = B.fl.x0 + (B.fl.x1 - B.fl.x0) * e, nz = B.fl.z0 + (B.fl.z1 - B.fl.z0) * e; faceTo(B.m, nx - B.x, nz - B.z);
    B.x = nx; B.z = nz; B.y = B.fl.y0 + (B.fl.y1 - B.fl.y0) * e + Math.sin(u * Math.PI) * 0.4;
    tex = 'fly' + (Math.floor(t / 85) % 2);
    if (u >= 1) { const f = B.fl.then; B.fl = null; B.st = 'ground'; B.t0 = t; B.next = t + 400; if (f) f(t); }
  } else if (B.k === 'meise' && titsOn() && d >= 105 && d <= 185) {
    // Brutzeit: Nistkasten → Pflanze → Nistkasten, im Kasten kurz verschwinden
    if (B.st === 'inbox') { B.m.visible = false; if (t > B.next) { [B.x, B.y, B.z] = [NEST.x, NEST.y, NEST.z]; const gc = cells.filter((c) => c.show && c.look && heightOf(c.look) > 0.1); const c = gc.length ? gc[Math.floor(frnd() * gc.length)] : null; if (c) flyTo(B, t, c.x + (frnd() - 0.5) * 0.1, c.b.h + heightOf(c.look) * 0.85, c.z + (frnd() - 0.5) * 0.1, (tt) => { B.st = 'forage'; B.t0 = tt; B.next = tt + 1800 + frnd() * 1800; }); } return; }
    if (B.st === 'forage') { tex = 'peck' + (Math.floor(t / 260) % 2); if (t > B.next) flyTo(B, t, NEST.x, NEST.y, NEST.z, (tt) => { B.st = 'inbox'; B.next = tt + 1200 + frnd() * 1500; }); }
    else if (B.st !== 'fly') { B.st = 'inbox'; B.next = t + frnd() * 2500; }
  } else if (B.st === 'perch') {
    tex = 'stand' + (Math.floor(t / 900) % 2);
    if (lure) { const s = landSpot(B, [FIG.x, FIG.z, 0.65]); if (s) flyTo(B, t, s[0], 0, s[1]); }
    else if (t > B.next) { const s = landSpot(B); if (s) flyTo(B, t, s[0], 0, s[1]); else B.next = t + 3000; }
  } else { // am Boden: hüpfen, picken, schauen
    if (near(B.k === 'rotk' ? 0.6 : 0.75)) { const p = perches(), q = p[Math.floor(frnd() * p.length)]; flyTo(B, t, q[0], q[1], q[2], (tt) => { B.st = 'perch'; B.next = tt + 4000 + frnd() * 6000; }); }
    else if (lure && Math.hypot(B.x - FIG.x, B.z - FIG.z) > 0.75) { const s = landSpot(B, [FIG.x, FIG.z, 0.65]); if (s) flyTo(B, t, s[0], 0, s[1]); }
    else if (t > B.next) {
      const r = frnd();
      if (r < 0.45) { // hüpfen
        const a = frnd() * Math.PI * 2, L = 0.06 + frnd() * 0.12, nx = B.x + Math.cos(a) * L, nz = B.z + Math.sin(a) * L, gi = gIdx(nx, nz);
        if (gi >= 0 && GRID.free[gi]) { B.hop = { t0: t, x0: B.x, z0: B.z, x1: nx, z1: nz }; faceTo(B.m, nx - B.x, nz - B.z); }
        B.next = t + 300 + frnd() * 700;
      } else if (r < 0.8) { B.peck = t + 400 + frnd() * 700; B.next = B.peck + 200; }
      else if (r < 0.86 && B.k !== 'meise') { const p = perches(), q = p[Math.floor(frnd() * p.length)]; flyTo(B, t, q[0], q[1], q[2], (tt) => { B.st = 'perch'; B.next = tt + 3000 + frnd() * 8000; }); }
      else B.next = t + 800 + frnd() * 1600;
    }
    if (B.hop) { const u = Math.min(1, (t - B.hop.t0) / 220); B.x = B.hop.x0 + (B.hop.x1 - B.hop.x0) * u; B.z = B.hop.z0 + (B.hop.z1 - B.hop.z0) * u; B.y = Math.sin(u * Math.PI) * 0.04; if (u >= 1) { B.hop = null; B.y = 0; } }
    else if (B.st === 'ground') B.y = groundY(B.x, B.z);
    if (B.peck && t < B.peck) tex = 'peck' + (Math.floor(t / 140) % 2); else tex = 'stand' + (Math.floor(t / 700) % 2);
  }
  showFlat(B.m, B.x, B.y + 0.003, B.z, BIRDT[B.k + tex]);
};
// Schwalben: im Sommer hoch über dem Garten, vor Regen tief (die alte Wetterregel stimmt: Insekten fliegen dann tief)
const SWAL = [0, 1, 2].map((i) => ({ m: mkFlat(0.22, 0.11), i, px: 0, pz: 0 }));
const swalLow = (dd) => WX.rain[Math.min(366, dd + 1)] >= 2;
const animSwal = (t, d, dd) => {
  const on = !st.roots && d >= 110 && d <= 255 && WX.rain[dd] < 2 && WX.tmax[dd] > 12, low = swalLow(dd);
  SWAL.forEach((S) => {
    if (!on) { S.m.visible = false; return; }
    const k = t / 1000, i = S.i, x = LAWN.x + Math.sin(k * (0.31 + i * 0.07) + i * 2.1) * LAWN.w * 0.45, z = LAWN.z + Math.sin(k * (0.47 + i * 0.05) + i) * LAWN.d * 0.42;
    const y = (low ? 0.45 + i * 0.1 : 2.6 + i * 0.25) + Math.sin(k * 1.3 + i) * 0.12;
    faceTo(S.m, x - S.px, z - S.pz); S.px = x; S.pz = z;
    showFlat(S.m, x, y, z, swalT[(Math.floor(t / 110) + i) % 5 < 2 ? 1 : 0]);
  });
};
// ---------- Hummeln und Schmetterlinge ----------
const HUM = [0, 1, 2].map(() => mkFlat(0.075, 0.068)), BFL = [0, 1, 2, 3].map(() => mkFlat(0.1, 0.082));
let bflyKinds = [];
const flowerY = (f) => f.b.h + Math.max(0.12, heightOf(f.look) * 0.8);
const animInsects = (t, d, dd) => {
  const ok = !st.roots && !inSnow() && WX.rain[dd] < 4, nh = ok && flowers.length && WX.tmax[dd] > 8 && d > 65 && d < 295 ? Math.min(3, 1 + Math.floor(flowers.length / 7)) : 0;
  HUM.forEach((m, i) => {
    if (i >= nh) { m.visible = false; return; }
    const per = 5200 + i * 610, k = Math.floor(t / per + i * 0.53), u = (t / per + i * 0.53) % 1;
    const f0 = flowers[(k * 5 + i * 4) % flowers.length], f1 = flowers[((k + 1) * 5 + i * 4) % flowers.length], e = u < 0.62 ? 0 : SS(0.62, 1, u);
    const x = f0.x + (f1.x - f0.x) * e + Math.sin(t * 0.007 + i) * 0.025, z = f0.z + (f1.z - f0.z) * e + Math.cos(t * 0.009 + i) * 0.025;
    m.userData.face = f1.x - f0.x > 0 ? 1 : -1; faceTo(m, f1.x - f0.x, f1.z - f0.z);
    showFlat(m, x, flowerY(f0) + (flowerY(f1) - flowerY(f0)) * e + Math.sin(e * Math.PI) * 0.25 + Math.sin(t * 0.013 + i) * 0.012 - 0.03, z, humT[Math.floor(t / 45) % 2]);
  });
  const fly = ok && WX.tmax[dd] > 14 && WX.rain[dd] < 1 && d > 75 && d < 285;
  if (fly) { const kohl = cells.some((c) => { const p = phaseOf(c, d); return p && p.k === 'K'; }); bflyKinds = []; if (d <= 150) bflyKinds.push('zitron'); if (d > 150) bflyKinds.push('pfau'); if (kohl && d > 120 && d < 265) bflyKinds.push('kohl'); if (d > 150 && d < 200 && !kohl) bflyKinds.push('zitron'); }
  const nb = fly && bflyKinds.length ? Math.min(bflyKinds.length + (flowers.length > 6 ? 1 : 0), 4) : 0, spots = flowers.length ? flowers : cells.filter((c) => c.show && c.look);
  BFL.forEach((m, i) => {
    if (i >= nb || !spots.length) { m.visible = false; return; }
    const kind = bflyKinds[i % bflyKinds.length], per = 9000 + i * 1700, k = Math.floor(t / per + i * 0.31), u = (t / per + i * 0.31) % 1;
    const f0 = spots[(k * 3 + i * 7) % spots.length], f1 = spots[((k + 1) * 3 + i * 7) % spots.length], sit = u < 0.35, e = sit ? 0 : SS(0.35, 1, u);
    const y0 = f0.b.h + Math.max(0.1, heightOf(f0.look) * 0.9), y1 = f1.b.h + Math.max(0.1, heightOf(f1.look) * 0.9);
    const x = f0.x + (f1.x - f0.x) * e + (sit ? 0 : Math.sin(t * 0.004 + i) * 0.12), z = f0.z + (f1.z - f0.z) * e + (sit ? 0 : Math.cos(t * 0.003 + i) * 0.1);
    faceTo(m, f1.x - f0.x, f1.z - f0.z); m.userData.kind = kind;
    const wing = sit ? (Math.floor(t / 900 + i) % 3 === 0 ? 1 : 0) : Math.floor(t / 120 + i) % 2;
    showFlat(m, x, (sit ? y0 : y0 + (y1 - y0) * e + Math.sin(e * Math.PI) * 0.5 + Math.abs(Math.sin(t * 0.009 + i)) * 0.08) - 0.02, z, bflyT[kind + wing]);
  });
};
// ---------- Schnecken und Regenwürmer am Boden ----------
const SLUGM = [0, 1, 2, 3, 4, 5].map(() => mkFlat(0.12, 0.047)), WORMM = [0, 1, 2, 3, 4, 5, 6].map(() => mkFlat(0.1, 0.036));
let slugAt = [], wormAt = [];
// wo Schnecken zu sehen sind: aus dem Modell (Schneckenwetter), nur an Beeten mit jungen Pflanzen, die sie mögen
const updGround = (d) => {
  const dd = dI(d), sp = SIM.sp[dd]; slugAt = []; wormAt = [];
  if (st.roots || inSnow()) return;
  if (sp > 1.2 && d >= 90 && d <= 290) {
    const want = Math.min(6, Math.round((sp - 1) * 2.5 * (st.hedgehog ? 0.6 : 1)));
    const spotsS = []; BEDS.forEach((b) => { if (recent('slug', b, d, 3)) return; b.cells.forEach((c) => { const p = phaseOf(c, d); if (p && SLUG[p.k] && d - p.a < 40) spotsS.push(c); }); });
    for (let q = 0; q < want && spotsS.length; q++) slugAt.push({ c: spotsS[(q * 7 + d) % spotsS.length], ph: q * 1.9 });
  }
  const wet = WX.rain[dd] >= 3 || WX.rain[Math.max(1, dd - 1)] >= 6;
  if (wet && d >= 60 && d <= 330 && WX.tmax[dd] > 3) {
    const spotsW = []; BEDS.forEach((b) => { const rich = actsOf('comp', b.id, st.year).some((e) => e.d <= d && e.d > d - 60); b.cells.forEach((c) => { if (rich || c.mulch || !phaseOf(c, d)) spotsW.push(c); }); });
    const want = Math.min(7, 2 + Math.round(WX.rain[dd] / 4) + Math.floor(spotsW.length / 12));
    for (let q = 0; q < want && spotsW.length; q++) wormAt.push({ c: spotsW[(q * 11 + d * 3) % spotsW.length], ph: q * 2.3 });
  }
};
const animGround = (t) => {
  SLUGM.forEach((m, i) => {
    const s = slugAt[i]; if (!s) { m.visible = false; return; }
    const a = t * 0.00012 + s.ph, x = s.c.x + Math.cos(a) * 0.09, z = s.c.z + Math.sin(a * 0.7) * 0.09; faceTo(m, -Math.sin(a), Math.cos(a * 0.7) * 0.7);
    m.userData.cell = s.c; showFlat(m, x, s.c.b.h + 0.002, z, slugT[Math.floor(t / 900 + i) % 2]);
  });
  WORMM.forEach((m, i) => {
    const w = wormAt[i]; if (!w) { m.visible = false; return; }
    const cyc = (t / 7000 + w.ph) % 1; if (cyc > 0.8) { m.visible = false; return; } // gräbt sich kurz ein
    const j = Math.floor(t / 7000 + w.ph), x = w.c.x + Math.sin(j * 2.7 + i) * 0.1, z = w.c.z + Math.cos(j * 1.9 + i) * 0.1;
    m.userData.face = j % 2 ? 1 : -1; m.userData.cell = w.c; showFlat(m, x, w.c.b.h + 0.002, z, wormT[Math.floor(t / 420 + i) % 2]);
  });
};

// ---------- Igel einrollen ----------
let hogBall = 0;
const hogTex = hog.material.map;

// ---------- Aktualisieren (bei jedem neuen Tag oder geänderten Daten) und in jedem Bild ----------
const updFauna = (d) => {
  d = Math.floor(d);
  placeNest(); placeTwigs(); updGround(d);
  const ps = st.roots ? [] : catPoops(d);
  poopM.forEach((m, i) => { const e = ps[i]; if (!e) { m.visible = false; m.userData.e = null; return; } const c = cells[e.k]; m.userData.e = e; m.userData.cell = c; m.userData.face = e.d % 2 ? 1 : -1; m.userData.x = c.x + ((e.d * 7) % 5 - 2) * 0.025; m.userData.z = c.z + ((e.d * 3) % 5 - 2) * 0.02; });
  twigG.visible = !st.roots;
};
let faunaErr = 0;
const animFauna = (t, dt) => {
  if (!SIM) return;
  camRight.setFromMatrixColumn(cam.matrixWorld, 0);
  faunaG.visible = !st.roots;
  const d = Math.floor(st.day), dd = dI(d);
  if (isCozy() && FIG.act && FIG.act.pose === 'kneel') robinT = t + 7000; // das Rotkehlchen kommt, wenn jemand in der Erde arbeitet
  animCat(t, dt);
  BIRDS.forEach((B) => animBird(B, t, dt, d, dd));
  animSwal(t, d, dd); animInsects(t, d, dd); animGround(t);
  // Katzenhaufen: der von heute erst, wenn die Katze fertig gescharrt hat
  poopM.forEach((m) => { const e = m.userData.e; if (!e) return; const c = m.userData.cell; if (e.d === d && CAT.dug !== d && CAT.day === d && CAT.m.visible) { m.visible = false; return; } showFlat(m, m.userData.x, c.b.h + 0.002, m.userData.z); });
  if (hog.visible) { const ball = t < hogBall; if ((hog.material.map === ballT) !== ball) { hog.material.map = ball ? ballT : hogTex; hog.material.needsUpdate = true; if (ball) hog.scale.y = 0.21; } }
  updTip(t);
};

// ---------- Antippen ----------
// Kurzer Text am Tier; bei Katze und Schnecken auch eine Handlung
const tipEl = $('#critTip'); let tipObj = null, tipUntil = 0;
const showTip = (obj, txt) => { tipObj = { o: obj }; tipEl.textContent = txt; tipEl.hidden = false; tipUntil = performance.now() + 4200; };
const updTip = (t) => {
  if (!tipObj) return; const o = tipObj.o;
  if (t > tipUntil || !o.visible || !faunaG.visible) { tipEl.hidden = true; tipObj = null; return; }
  const p = o.position, [sx, sy] = proj(p.x, p.y + (o.userData.h || 0.1) * 1.15, p.z);
  if (sx < 0 || sx > vp.w || sy < 0 || sy > vp.h) { tipEl.hidden = true; return; }
  tipEl.hidden = false; tipEl.style.left = Math.max(110, Math.min(vp.w - 110, sx)) + 'px'; tipEl.style.top = sy + 'px';
};
const birdLine = (B) => (B.k === 'amsel' ? (wormAt.length ? 'Eine Amsel. Nach Regen kommen die Regenwürmer hoch, da lohnt sich das Suchen.' : 'Eine Amsel sucht im Rasen nach Würmern und Larven.')
  : B.k === 'rotk' ? 'Ein Rotkehlchen. Es kommt gern, wenn jemand gräbt: Dann springen Würmer und Käfer heraus.'
  : titsOn() && st.day >= 105 && st.day <= 185 ? 'Eine Kohlmeise füttert ihre Jungen im Nistkasten, viele hundert Mal am Tag, auch mit Blattläusen und Raupen.' : 'Eine Kohlmeise. Mit einem Nistkasten bleibt sie zum Brüten.');
const tapList = () => {
  const o = [], d = Math.floor(st.day), dd = dI(d);
  if (CAT.m.visible) o.push([CAT.m, 0.2, 0.28, () => { const msg = petCat(); return msg; }]);
  if (hog.visible) o.push([hog, 0.08, 0.22, () => { hogBall = performance.now() + 3500; return 'Der Igel rollt sich ein. Nachts frisst er Schnecken; im Laubhaufen überwintert er.'; }]);
  BIRDS.forEach((B) => { if (B.m.visible) o.push([B.m, 0.06, 0.12, () => birdLine(B)]); });
  SWAL.forEach((S) => { if (S.m.visible) o.push([S.m, 0.05, 0.14, () => (swalLow(dd) ? 'Schwalben fliegen tief: Morgen regnet es. Die Insekten, die sie jagen, fliegen vor Regen niedrig.' : 'Schwalben jagen hoch oben Mücken. Das Wetter bleibt schön.')]); });
  HUM.forEach((m) => { if (m.visible) o.push([m, 0.03, 0.06, () => 'Eine Hummel. Sie fliegt schon ab etwa 8 °C und bestäubt Kürbis, Tomaten und Erdbeeren.']); });
  BEES.forEach((m) => { if (m.visible) o.push([m, 0.0, 0.06, () => 'Eine Honigbiene. Sie fliegt ab gut 12 °C und bestäubt, was blüht.']); });
  BFL.forEach((m) => { if (m.visible) o.push([m, 0.04, 0.08, () => (m.userData.kind === 'kohl' ? 'Ein Kohlweißling. Er legt seine Eier an Kohl und Kohlrabi; Meisen fressen die Raupen.' : m.userData.kind === 'pfau' ? 'Ein Tagpfauenauge. Seine Raupen leben an Brennnesseln, die Falter trinken Nektar.' : 'Ein Zitronenfalter, einer der ersten Schmetterlinge im Jahr.')]); });
  LADY.forEach((m) => { if (m.visible) o.push([m, 0.0, 0.05, () => 'Ein Marienkäfer. Er und seine Larven fressen Blattläuse, Dutzende am Tag.']); });
  SLUGM.forEach((m) => { if (m.visible) o.push([m, 0.02, 0.08, () => collectSlug(m.userData.cell)]); });
  WORMM.forEach((m) => { if (m.visible) o.push([m, 0.01, 0.06, () => 'Ein Regenwurm. Er zieht Laub und Kompost in die Erde und lockert den Boden.']); });
  poopM.forEach((m) => { if (m.visible) o.push([m, 0.03, 0.07, () => { const b = m.userData.cell.b; CMD.act('poop', b.id); if (isCozy()) { figDo(bedSpot(b), 'kneel', 'Igitt. Weg damit, aber nicht auf den Kompost.', heartSm); return ''; } return 'Katzenhaufen weggeräumt.'; }]); });
  return o;
};
// Schnecken antippen: derselbe Eingriff wie „Schnecken sammeln“ im Beet
const collectSlug = (c) => { const b = c.b; if (!hasAct('slug', b.id, Math.floor(st.day))) CMD.act('slug', b.id); if (isCozy()) { figDo(c, 'kneel', 'Ab mit euch, Schnecken.', heartSm); return ''; } return 'Schnecken in Beet ' + b.id + ' abgesammelt. Das hilft ein paar Tage.'; };
const faunaTap = (sx, sy) => {
  if (!faunaG.visible || st.roots) return false;
  const ppm = curPPM(); let best = null, bd = 1e9;
  tapList().forEach(([m, cy, size, fn]) => { const p = m.position, [px, py] = proj(p.x, p.y + cy + (m.userData.h || 0) * 0.35, p.z), r = Math.max(16, size * ppm * 0.6), dist = Math.hypot(px - sx, py - sy); if (dist < r && dist < bd) { bd = dist; best = [m, fn]; } });
  if (!best) return false;
  const txt = best[1](); if (txt) showTip(best[0], txt);
  return true;
};
