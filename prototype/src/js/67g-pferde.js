// ---------- Islandpferde auf der Nachbarweide (Spieletest 17, Punkt 228) ----------
// Eine kleine Herde des Nachbarhofs, nur Bild und Begegnung: Sie gehört nicht in GARD, lässt sich nicht kaufen, schieben oder abgeben.
// Die Weide baut 60e-umgebung.js (pferdWeide), Name und Text stehen in TIER_ARTEN (00-neu-tiere.js). Gezeichnet im Papierschnitt mit PZ (65b).
// Tafel 160 × 128, Boden y = 122, Blick nach rechts. Blickrichtung f, q, s, qb, b wie tierWinkel, bezogen auf die Kamera.
const PFERDE = [
  { n: 'Skjóni', farbe: 'Schecke (skjóttur)', fell: 'bronze', maehne: 'dunkelholz', fleck: 'schnee' },
  { n: 'Hrafn', farbe: 'Rappe (brúnn)', fell: 'kohle', maehne: 'tinte' },
  { n: 'Blesi', farbe: 'Fuchs mit Blesse (rauðblesóttur)', fell: 'terrakotta', maehne: 'bronze', blesse: 1 },
  { n: 'Ljúfa', farbe: 'isabellfarben (leirljós)', fell: 'sand', maehne: 'papier' }
];
const PFPOSE = { steh: 1, pick: 1, geh: 6, toelt: 6, lieg: 1, does: 1, putz: 2 }; // Pose → Zahl der Bilder
const PFTUT = { steh: 'schaut herüber', pick: 'grast', geh: 'zieht gemächlich über die Weide', toelt: 'töltet am Zaun entlang', lieg: 'liegt im Gras und ruht', does: 'döst im Stehen, ein Hinterbein entlastet', putz: 'knabbert einem anderen Pferd den Mähnenkamm, das hält Freundschaften frisch', wind: 'dreht dem Sturm den Rücken zu und wartet ihn ab', zaun: 'steht am Zaun und lässt sich gern die Stirn kraulen' };
const drawPferd = (g, C, pose, f, ang, winter) => {
  if (!PFPOSE[pose]) { console.error('Islandpferd: unbekannte Haltung', pose); return; }
  const { ell, blob, band, poly } = PZ, F = TOPF, fe = F[C.fell], ma = F[C.maehne], hell = STYLE.mische(fe, F.papier, 0.16), fern = STYLE.mische(fe, F.tinte, 0.26), huf = F.schiefer, nase = STYLE.mische(fe, F.tinte, 0.34), w = winter ? 2.5 : 0, fleck = C.fleck && F[C.fleck];
  const auge = (x, y, zu, r) => { if (zu) band(g, F.tinte, [[x - 3, y], [x, y + 1.4], [x + 3, y]], 1.8, 1.8); else { ell(g, x, y, r || 2.6, (r || 2.6) * 1.15, F.tinte); ell(g, x + 0.9, y - 1, 0.9, 0.9, F.papier); } };
  const bein = (pts, c) => { band(g, c, pts, 12, 8); const [x, y] = pts[pts.length - 1]; if (winter) poly(g, c, [[x - 6, y - 9], [x + 5, y - 9], [x + 6, y - 2], [x, y - 4], [x - 7, y - 1]]); poly(g, huf, [[x - 4.5, y - 4], [x + 4, y - 4], [x + 6, y + 1], [x - 5, y + 1]]); };
  const gang = pose === 'geh' || pose === 'toelt', tl = pose === 'toelt', zu = pose === 'does' || (pose === 'lieg' && f);
  // Viertakt in der Folge hinten links, vorn links, hinten rechts, vorn rechts: Beim Tölt ist immer ein Huf am Boden, die Vorderhand hebt hoch
  const tritt = (ph) => { const p = (f / PFPOSE[pose] + ph) % 1, A = tl ? 15 : 10; if (p < 0.6) return [A - 2 * A * p / 0.6, 0]; const q = (p - 0.6) / 0.4; return [-A + 2 * A * q, Math.sin(q * Math.PI)]; };
  if (ang === 'f' || ang === 'q' || ang === 'b' || ang === 'qb') {
    const vorn = ang === 'f' || ang === 'q', sch = ang === 'q' || ang === 'qb', lg = pose === 'lieg', y = lg ? 30 : 0, s = gang ? Math.sin(f / PFPOSE[pose] * Math.PI * 2) * (tl ? 9 : 5) : 0, cx = 80;
    const beine = (x, c, v) => { if (!lg) [[-11, 1], [11, -1]].forEach(([d, q]) => bein([[x + d, 84], [x + d, 104], [x + d + (sch ? q * s * 0.6 : 0), 121 - Math.max(0, q * v * s)]], c)); };
    if (vorn) {
      if (sch) { blob(g, fe, [[44, 62 + y], [60, 53 + y], [92, 56 + y], [96, 84 + y], [72, 94 + y], [46, 88 + y], [38, 74 + y]]); band(g, ma, [[42, 62 + y], [33, 80 + y], [36, 106 + y * 0.5]], 9, 13); if (fleck) blob(g, fleck, [[52, 58 + y], [70, 55 + y], [72, 76 + y], [56, 84 + y]]); beine(54, fern, -1); }
      else { ell(g, cx, 72 + y, 25 + w, 24, fern); beine(cx, fern, -1); }
      const bx = sch ? 92 : cx; beine(bx, fe, 1); ell(g, bx, 74 + y, 21 + w, 24 + w, fe); ell(g, bx, 80 + y, 12, 15, hell); if (lg) { ell(g, bx - 13, 116, 12, 5.5, fe); ell(g, bx + 13, 116, 12, 5.5, fern); }
      const tief = pose === 'pick' ? 52 : pose === 'does' ? 16 : pose === 'putz' ? 10 : 0, hx = bx + (sch ? 8 : 0), hy = 34 + y + tief;
      band(g, fe, [[bx, 72 + y], [(bx + hx) / 2, 56 + y + tief * 0.5], [hx, hy]], 32, 22);
      [-1, 1].forEach((q) => poly(g, q < 0 ? fern : fe, [[hx + q * 4, hy - 10], [hx + q * 12, hy - 23], [hx + q * 14, hy - 7]]));
      blob(g, fe, [[hx - 13, hy - 9], [hx, hy - 15], [hx + 13, hy - 9], [hx + 11, hy + 8], [hx + 8, hy + 23], [hx, hy + 28], [hx - 8, hy + 23], [hx - 11, hy + 8]]);
      if (C.blesse || fleck) blob(g, F.schnee, [[hx - 3, hy - 8], [hx + 3, hy - 8], [hx + 4, hy + 14], [hx, hy + 20], [hx - 4, hy + 14]]);
      ell(g, hx, hy + 22, 8.5, 6.5, nase); ell(g, hx - 3.6, hy + 21, 1.3, 1.9, F.tinte); ell(g, hx + 3.6, hy + 21, 1.3, 1.9, F.tinte); auge(hx - 9, hy + 1, zu); auge(hx + 9, hy + 1, zu);
      blob(g, ma, [[hx - 9, hy - 12], [hx, hy - 19], [hx + 9, hy - 13], [hx + 7, hy + 2], [hx + 1, hy + 8], [hx - 3, hy + 1], [hx - 8, hy + 4]]); // Stirnschopf
      band(g, ma, [[hx - 12, hy - 9], [hx - 17, hy + 12], [hx - 15, hy + 34 - tief * 0.3]], 7, 11);
    } else {
      const kx = sch ? 108 : cx, tief = pose === 'pick' ? 50 : pose === 'does' ? 14 : 0;
      if (sch) { band(g, fern, [[92, 66 + y], [104, 50 + y + tief * 0.6], [kx, 36 + y + tief]], 30, 20); blob(g, fe, [[kx - 10, 26 + y + tief], [kx + 6, 24 + y + tief], [kx + 20, 40 + y + tief], [kx + 16, 50 + y + tief], [kx - 4, 46 + y + tief]]); ell(g, kx + 16, 45 + y + tief, 6, 5.5, nase); poly(g, fe, [[kx - 8, 28 + y + tief], [kx - 9, 14 + y + tief], [kx + 1, 25 + y + tief]]); band(g, ma, [[kx - 4, 23 + y + tief], [kx - 14, 40 + y + tief * 0.9], [94, 62 + y]], 13, 15); blob(g, fe, [[62, 56 + y], [96, 54 + y], [108, 70 + y], [102, 90 + y], [76, 94 + y]]); if (fleck) blob(g, fleck, [[80, 56 + y], [96, 56 + y], [100, 78 + y], [86, 84 + y]]); beine(96, fern, 1); }
      else if (tief < 40) { [-1, 1].forEach((q) => poly(g, fe, [[cx + q * 4, 26 + y + tief], [cx + q * 11, 10 + y + tief], [cx + q * 13, 28 + y + tief]])); ell(g, cx, 28 + y + tief, 13, 9, fe); band(g, fe, [[cx, 64 + y], [cx, 30 + y + tief]], 34, 25); band(g, ma, [[cx, 20 + y + tief], [cx, 62 + y]], 16, 20); }
      const bx = sch ? 66 : cx; beine(bx, fe, -1); ell(g, bx, 72 + y, 26 + w, 25, fe); ell(g, bx, 62 + y, 17, 10, hell); if (fleck) ell(g, bx - 12, 66 + y, 9, 11, fleck); if (lg) { ell(g, bx - 15, 116, 13, 5.5, fe); ell(g, bx + 15, 116, 13, 5.5, fern); }
      band(g, ma, [[bx, 56 + y], [bx + s * 0.3, 80 + y], [bx + s * 0.6, 112 + y * 0.2]], 10, 17); // Schweif
    }
    return;
  }
  // Von der Seite
  const lg = pose === 'lieg', y = lg ? 31 : tl ? -Math.abs(Math.sin(f / 6 * Math.PI * 2)) * 1.5 : 0;
  const stand = [[38, 0], [47, 0], [98, 0], [106, 0]], ph = [0.5, 0, 0.75, 0.25];
  const lauf = (i, c) => { const vorn = i > 1, x = stand[i][0]; if (!gang) { const ruht = pose === 'does' && i === 1; bein(vorn ? [[x, 82], [x, 102], [x, 121]] : [[x, 80], [x - (ruht ? 1 : 4), 101], [x + (ruht ? 5 : 0), ruht ? 119 : 121]], c); return; } const [dx, h] = tritt(ph[i]), hoch = h * (tl && vorn ? 24 : 10); bein([[x, 82 + y], [x + dx * 0.55 + (vorn ? h * 7 : -3 - h * 2), 102 - hoch * 0.8], [x + dx - (vorn ? 0 : h * 3), 121 - hoch]], c); };
  if (!lg) { lauf(0, fern); lauf(2, fern); } else { band(g, fern, [[96, 104], [112, 114], [124, 118]], 11, 8); poly(g, huf, [[120, 114], [129, 115], [128, 121], [120, 121]]); }
  const schweif = tl ? [[31, 60 + y], [14, 70 + y], [8, 92 + y]] : [[31, 58 + y], [22, 78 + y], [24 + (f % 2) * 2, lg ? 118 : 110]]; band(g, ma, schweif, 11, 17);
  const K = { pick: [132, 96, 0.95], does: [131, 50, 0.45], lieg: [126, 36 + 31, 0.25], putz: [129, 44 + f * 2, 0.15], toelt: [125, 24, -0.05] }[pose] || [128, 32, 0.15], [kx, ky, kr] = K;
  band(g, fe, [[98, 66 + y], [(98 + kx) / 2 + 2, (62 + y + ky) / 2 + (pose === 'pick' ? -6 : 2)], [kx - 2, ky + 2]], 37, 21); // Hals
  blob(g, fe, [[29, 62 + y], [42, 51 + y - w * 0.3], [66, 55 + y], [92, 50 + y], [110, 60 + y], [113, 76 + y], [100, 89 + y + w], [70, 93 + y + w], [44, 88 + y + w], [30, 78 + y]]); // kompakter Rumpf
  ell(g, 44, 69 + y, 16, 17, fe); ell(g, 67, 88 + y + w * 0.6, 25, 4.5, fern); blob(g, hell, [[42, 54 + y], [66, 57 + y], [90, 53 + y], [70, 62 + y]]);
  if (fleck) { blob(g, fleck, [[56, 55 + y], [76, 55 + y], [80, 72 + y], [70, 84 + y], [58, 78 + y]]); blob(g, fleck, [[34, 60 + y], [44, 56 + y], [46, 70 + y], [36, 76 + y]]); blob(g, fleck, [[98, 60 + y], [108, 66 + y], [104, 78 + y]]); }
  if (winter && !lg) for (let i = 0; i < 9; i++) { const x = 42 + i * 7.5; poly(g, i % 2 ? fe : fern, [[x - 4, 90 + y], [x + 5, 90 + y], [x - 1, 99 + y + (i % 3) * 1.5]]); } // Zotteln am Bauch
  if (!lg) { lauf(1, fe); lauf(3, fe); } else { band(g, fe, [[46, 108], [60, 117], [74, 118]], 15, 8); poly(g, huf, [[71, 114], [79, 115], [78, 121], [71, 121]]); band(g, fe, [[100, 106], [112, 117], [98, 119]], 11, 8); }
  g.save(); g.translate(kx, ky); g.rotate(kr); // Kopf: gerade Nase, breite Stirn, dicker Schopf
  poly(g, fern, [[-2, -9], [3, -22], [8, -8]]); poly(g, fe, [[-8, -8], [-5, -22], [2, -9]]);
  blob(g, fe, [[-11, -6], [0, -12], [12, -7], [26, 5], [29, 13], [22, 18], [8, 13], [-6, 14], [-13, 6]]); if (C.blesse) blob(g, F.schnee, [[9, -8], [17, -3], [26, 6], [18, 2]]); if (fleck) blob(g, fleck, [[8, -8], [26, 5], [24, 14], [14, 4]]);
  ell(g, 23.5, 12, 6.4, 6, nase); ell(g, 26, 10, 1.3, 1.7, F.tinte); auge(6, -1, zu, 2.8); blob(g, ma, [[-8, -12], [1, -15], [9, -9], [8, 0], [3, -3], [-4, -2]]); if (winter) poly(g, fe, [[-4, 11], [10, 12], [4, 20]]);
  g.restore();
  const c = Math.cos(kr), s = Math.sin(kr), P = (a, b) => [kx + a * c - b * s, ky + a * s + b * c], weht = tl ? -9 : 0, [a0, b0] = P(-7, -11), [a1, b1] = P(-13, 12); // dichte Mähne, fällt zur Seite
  blob(g, ma, [[a0, b0], [(a0 + 92) / 2 - 2 + weht * 0.4, (b0 + 51 + y) / 2 - (pose === 'pick' ? 9 : 4)], [91, 50 + y], [93 + weht, 68 + y], [(a1 + 98) / 2 + weht, (b1 + 74 + y) / 2 + 3], [a1 + weht * 0.3, b1 + 3]]);
};
// Tafeln auf Abruf; es bleiben höchstens PFTAFELN im Speicher
const PFTAFELN = 90, pfTafeln = new Map();
const pferdTex = (i, pose, f, ang, winter) => {
  const key = [i, pose, f, ang, winter ? 1 : 0].join('|'); let t = pfTafeln.get(key); if (t) { pfTafeln.delete(key); pfTafeln.set(key, t); return t; }
  t = hiTex(160, 128, (g) => { drawPferd(g, PFERDE[i], pose, f, ang, winter); if (TIER_AN) PSC.tafel(g.canvas, g.getTransform().a); }); pfTafeln.set(key, t);
  if (pfTafeln.size > PFTAFELN) { const [k, a] = pfTafeln.entries().next().value; a.dispose(); pfTafeln.delete(k); } return t;
};
// Wo sie laufen dürfen: innerhalb des Zauns und nicht durch Windrad, Wettermast und Tränke
const pferdWeide = () => { const L = GARD.lawn, x1 = -L.w / 2 - 0.16; return { x0: x1 - PFWEIDE, x1, z0: -0.2 - L.d / 2 + 0.1, z1: -0.2 + L.d / 2 - 0.1, hof: GEL.hof ? hofZ() : -0.2 }; };
const PFWEIDE = 4.8, pferdTrog = () => { const W = pferdWeide(); return { x: W.x0 + 1, z: W.z0 + 3.2 }; };
const pferdFest = () => [pferdTrog()].concat(THAUS ? [turbineOrt(), wetterOrt()] : []);
const pferdFrei = (x0, z0, x1, z1) => pferdFest().every((o) => { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz, u = l ? cl01(((o.x - x0) * dx + (o.z - z0) * dz) / l) : 0; return Math.hypot(x0 + dx * u - o.x, z0 + dz * u - o.z) > 0.85; });
const pferdAn = () => GEL.umgebung === 'lava' && !st.roots;
const pferdL = []; let pferdKey = '', pferdTollT = 0;
const pferdOrt = (P) => { const W = pferdWeide(); for (let q = 0; q < 30; q++) { const x = W.x0 + 1 + frnd() * (W.x1 - W.x0 - 2), z = W.z0 + 0.8 + frnd() * (W.z1 - W.z0 - 1.6); if (pferdFrei(P.x, P.z, x, z) && pferdL.every((o) => o === P || Math.hypot(o.x - x, o.z - z) > 1.9 && (!o.ziel || Math.hypot(o.ziel[0] - x, o.ziel[1] - z) > 1.9))) return [x, z]; } return null; };
const pferdGeh = (P, ziel, art, dann) => { if (!ziel) return; P.ziel = ziel; P.art = art || 'geh'; P.dann = dann || 'pick'; };
const pferdBau = () => {
  const W = pferdWeide(), key = [GARD.lawn.w, GARD.lawn.d, W.hof].join(); if (key === pferdKey) return; pferdKey = key;
  PFERDE.forEach((C, i) => { const P = pferdL[i] || (pferdL[i] = { i, m: mkFlat(2.6, 2.08) }); Object.assign(P, { x: W.x0 + [1.4, 3.1, 1.7, 3.2][i], z: W.z1 - [1.6, 3.9, 6.1, 1.5][i], h: [0.4, 2.6, -1.9, -2.3][i], ziel: null, st: ['pick', 'steh', 'pick', 'steh'][i], next: 0, walk: 0 }); });
};
const pferdSturm = (d) => (WX.rain[dI(d)] || 0) >= 9 || (!!THAUS && thAus(d));
const pferdWinter = (d) => { const w = WX.tmax[dI(d)] < 7; return w; };
const pferdTick = (t, dt) => {
  if (!pferdAn()) { pferdL.forEach((P) => { P.m.visible = false; }); return; }
  pferdBau(); const d = Math.floor(st.day), sturm = pferdSturm(d), winter = pferdWinter(d), ruhig = REDUCE || st.speed >= 0.9 || !!czSkip, cd = camDir(st.az, st.el), cl = Math.hypot(cd.x, cd.z) || 1;
  pferdL.forEach((P) => {
    if (!P.next) P.next = t + 2500 + P.i * 1700 + frnd() * 3000;
    if (sturm && !P.zaun) { P.ziel = null; P.h = -0.9 + P.i * 0.12; } // Hinterhand zum Wind, der hier meist von Südosten kommt
    else if (P.ziel && !ruhig) {
      const dx = P.ziel[0] - P.x, dz = P.ziel[1] - P.z, l = Math.hypot(dx, dz), v = P.art === 'toelt' ? 1.9 : 0.55, s = Math.min(l, v * dt); if (l > 0.02) { P.h = Math.atan2(dx, dz); P.x += dx / l * s; P.z += dz / l * s; P.walk += s; }
      if (l < 0.03) { P.ziel = null; P.st = P.dann; if (P.dh != null) { P.h = P.dh; P.dh = null; } P.next = t + 5000 + frnd() * 8000; }
    } else if (t > P.next && !ruhig) {
      P.next = t + 6000 + frnd() * 9000; P.zaun = false; const r = frnd(), tags = !eveOn;
      if (!tags) P.st = r < 0.45 ? 'lieg' : r < 0.9 ? 'does' : 'pick';
      else if (t > pferdTollT && r < 0.3) { pferdTollT = t + 90000 + frnd() * 60000; const W = pferdWeide(), z = P.z > (W.z0 + W.z1) / 2 ? W.z0 + 2.6 : W.z1 - 1.2, x = W.x0 + 2.6; if (pferdFrei(P.x, P.z, x, z)) pferdGeh(P, [x, z], 'toelt', 'steh'); } // ab und zu packt es eins
      else if (r < 0.42) { const Q = pferdL.find((o) => o !== P && !o.ziel && !o.zaun && o.st !== 'lieg' && o.st !== 'putz'), ort = Q && [Q.x + 0.25, Q.z + 0.95], W = pferdWeide(); if (Q && ort[1] < W.z1 - 0.5 && pferdFrei(P.x, P.z, ...ort)) { pferdGeh(P, ort, 'geh', 'putz'); P.dh = Math.PI / 2; Q.st = 'putz'; Q.h = -Math.PI / 2; Q.next = t + 16000; } }
      else if (r < 0.66) pferdGeh(P, pferdOrt(P)); else P.st = r < 0.86 ? 'pick' : r < 0.93 ? 'steh' : r < 0.97 ? 'does' : 'lieg';
    }
    P.tut = sturm && !P.zaun ? 'wind' : P.zaun && !P.ziel ? 'zaun' : P.ziel ? P.art : P.st;
    let pose = P.tut === 'wind' ? 'does' : P.tut === 'zaun' ? 'steh' : P.tut; if (ruhig && P.ziel) pose = 'steh'; if (pose === 'pick' && !ruhig && Math.floor((t + P.i * 2700) / 2200) % 5 === 4) pose = 'steh'; // zwischendurch aufschauen
    const n = PFPOSE[pose], f = pose === 'geh' ? Math.floor(P.walk / 0.13) % n : pose === 'toelt' ? Math.floor(P.walk / 0.2) % n : n > 1 && !ruhig ? Math.floor(t / 420) % n : 0;
    const hx = Math.sin(P.h), hz = Math.cos(P.h), W = tierWinkel((hx * cd.z - hz * cd.x) / cl, (hx * cd.x + hz * cd.z) / cl); P.m.userData.face = W.flip ? -1 : 1;
    showFlat(P.m, P.x, 0.01, P.z, pferdTex(P.i, pose, f, W.angle, winter));
    if (P.herz && t > P.herz[0]) { popAt(P.x + 0.5, 1.25, P.z, heartSm); P.herz = P.herz[1] > 1 ? [t + 700, P.herz[1] - 1] : null; }
  });
};
