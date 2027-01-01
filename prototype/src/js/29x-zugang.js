// ---------- Zugang zum Garten (Punkt 234): ein Weg von der Bildkante bis zum Hauptweg, dort steht auch der Besuch ----------
// gelaende.zugang = { s: Seite, aus: Meter bis zur Bildkante, bei: Abstand vom Anfang des Hauptwegs, tor: 'latten' | 'pfeiler' }. An der Straße liegt er
// immer am Tor, im See führt er vom Land zum mittleren Steg; in Island übernimmt das der Hof (hofWeg, 29t-treibhaus.js).
// GARD.zug = { a: Mitte quer zum Weg, i: inneres Ende }, in Metern. Der Weg bleibt frei: darauf lässt sich nichts bauen. In älteren Gärten
// liegt er da, wo am meisten Platz ist, und endet vor dem, was schon steht. Verrückt wird nichts.
const ZUG = GEL.zugang || null, ZUGB = 0.36; // halbe Breite
// So viel breiter ist der Block aus Hang, Mauern und unterer Terrasse im Westen, damit der Weg vor dem Tor dazugehört (Ligurien)
const blockWest = () => (ZUG && ZUG.s === 'W' ? ZUG.aus - 0.25 : 0);
const zugRand = () => (ZUG.s === 'S' ? -0.2 + GARD.lawn.d / 2 : ZUG.s === 'N' ? -0.2 - GARD.lawn.d / 2 : -GARD.lawn.w / 2);
const zugBox = (a, v0, v1) => (ZUG.s === 'W' ? { x0: Math.min(v0, v1), x1: Math.max(v0, v1), z0: a - ZUGB, z1: a + ZUGB } : { x0: a - ZUGB, x1: a + ZUGB, z0: Math.min(v0, v1), z1: Math.max(v0, v1) });
const zugang = () => { if (!ZUG || !GARD.zug) return null; const r = zugRand(), n = ZUG.s === 'S' ? 1 : -1, i = n * (r - GARD.zug.i) > 0 ? GARD.zug.i : r; return { s: ZUG.s, a: GARD.zug.a, r, n, innen: zugBox(GARD.zug.a, i, r), bild: zugBox(GARD.zug.a, i, r + n * ZUG.aus) }; };
const zugIn = (x, z, hw, hd) => { const q = zugang(), b = q && q.innen; return !!b && x + hw > b.x0 && x - hw < b.x1 && z + hd > b.z0 && z - hd < b.z1; };
// Ort am Zugang, v Meter nach außen (negativ: im Garten)
const zugOrt = (v) => { const q = zugang(); if (!q) return null; return q.s === 'W' ? { x: q.r + q.n * v, z: q.a } : { x: q.a, z: q.r + q.n * v }; };
const zugSetz = () => {
  if (!ZUG) { delete GARD.zug; return; } const o = GARD.zug; if (o && Number.isFinite(o.a) && Number.isFinite(o.i)) { GARD.zug = { a: fin(o.a, -LANDW, LANDW, 0), i: fin(o.i, -LANDW, LANDW, 0) }; return; }
  const W = ZUG.s === 'W', r = zugRand(), n = ZUG.s === 'S' ? 1 : -1, p = (GARD.paths || []).filter((q) => q[2] >= q[3] && !q[4]).sort((a, b) => b[2] - a[2])[0], L = GARD.lawn;
  const S = shedDim(), sr = Math.max(S.w, S.d) / 2 + 0.2, um = (q, hw, hd) => [q.x - hw, q.x + hw, q.z - (hd || hw), q.z + (hd || hw)];
  const H = GARD.beds.map((b) => um(b, (b.nx || b.rows[0].length) * CELL / 2, (b.nz || b.rows.length) * CELL / 2)).concat(GARD.trees.map((t) => um(t, 0.35)), (GARD.wald || []).map((t) => um(t, 0.35)), (GARD.schutt || []).map((q) => um(q, 0.5)), (GARD.deko || []).map((q) => um(q, 0.5)), (GARD.nutz || []).filter((q) => q.x != null).map((q) => um(q, (q.b || 2) / 2, (q.t || 2) / 2)),
    [GARD.heap, GARD.heap2, GARD.robo, GARD.scare, GARD.bath].filter(Boolean).map((q) => um(q, 0.5)), [GARD.pond].concat(GARD.ponds || []).filter(Boolean).map((q) => um(q, 1)), amHaus() || KAN ? [] : [um(GARD.shed, sr)]);
  const ziel = KAN ? kanalPlan().u - 0.2 : !p ? r - n * 1.5 : W ? p[0] - p[2] / 2 : p[1] + n * p[3] / 2;
  // bis wohin ist die Spur a vom Rand her frei?
  const bis = (a) => { let e = ziel; H.forEach((h) => { const q = W ? [h[2], h[3], h[0], h[1]] : h; if (q[0] < a + ZUGB + 0.05 && q[1] > a - ZUGB - 0.05) { const k = n > 0 ? q[3] + 0.1 : q[2] - 0.1; if (n * (k - e) > 0 && n * (r - (n > 0 ? q[2] : q[3])) > 0) e = k; } }); return n * (e - r) > 0 ? r : e; };
  const x0 = p ? p[0] - p[2] / 2 : -L.w / 2, x1 = p ? p[0] + p[2] / 2 : L.w / 2, lieb = STR ? strX('tor') : KAN ? kanalPlan().stege[Math.min(1, kanalPlan().stege.length - 1)].x : W ? wegZ() : x0 + (ZUG.bei || 0.4);
  let a = lieb, e = bis(a); if (!STR && !KAN && !W) for (let q = Math.max(-L.w / 2 + 0.6, x0 + 0.35); q <= Math.min(L.w / 2 - 0.6, x1 - 0.35); q += 0.1) { const k = bis(q), d = n * (e - k); if (d > 0.05 || (d > -0.05 && Math.abs(q - lieb) < Math.abs(a - lieb))) { a = q; e = k; } }
  GARD.zug = { a: r2w(a), i: r2w(e) };
};
// Anleger im See: hier macht das Boot der Nachbarn fest (67zb-boot.js)
const anlegerX = () => { const S = KAN ? kanalPlan().streifen : []; return S.length > 2 ? (S[1].x1 + S[2].x0) / 2 : null; };
// Bild: Tor am Weg und Anleger. T: Teileliste des Bodens (buildGround, 60-szene.js)
const ZAUNH = TOPF.holz + '|1', ZAUND = TOPF.dunkelholz + '|1', zaunTeil = (m) => m.userData.c === ZAUNH || m.userData.c === ZAUND; // Holz von Tor und Zaun für sich, damit es mitaltert (85zh-alter.js)
const zugBau = (T) => {
  const q = zugang(); if (!q) return; const put = (w, h, t, c, u, v, y, rot) => { const o = zugOrt(v); if (q.s === 'W') T.kasten(t, h, w, c, o.x, y, q.a + u, 0, rot || 0, 0); else T.kasten(w, h, t, c, q.a + u, y, o.z, 0, rot || 0, 0); };
  if (ZUG.tor === 'latten') {
    const h = 0.8, v = 0.14, b = ZUGB + 0.1; [-1, 1].forEach((s) => {
      put(0.11, h + 0.12, 0.11, ZAUNH, s * b, v, h / 2 + 0.05); put(0.15, 0.04, 0.15, ZAUND, s * b, v, h + 0.12);
      put(0.07, h * 0.86, 0.07, ZAUNH, s * (b + 1.05), v, h * 0.43); [0.2, 0.52].forEach((y) => put(1.05, 0.05, 0.035, ZAUNH, s * (b + 0.52), v, y)); for (let k = 0; k < 6; k++) put(0.075, 0.66, 0.025, ZAUNH, s * (b + 0.14 + k * 0.16), v + 0.03, 0.36); });
    const fl = 2 * b - 0.14, o = [-b + 0.07, v - 0.06]; for (let k = 0; k < 5; k++) put(0.025, 0.62, 0.085, ZAUNH, o[0], o[1] - 0.08 - k * (fl - 0.1) / 4, 0.37); [0.2, 0.52].forEach((y) => put(0.035, 0.05, fl, ZAUND, o[0] + 0.02, o[1] - fl / 2, y)); // Flügel steht offen, nach innen
  }
  if (ZUG.tor === 'pfeiler') {
    [-1, 1].forEach((s) => { for (let k = 0; k < 4; k++) put(0.36 - k * 0.01, 0.19, 0.36 - k * 0.01, k % 2 ? TOPF.schiefer : TOPF.sand, s * (ZUGB + 0.26), 0.2, 0.1 + k * 0.195); put(0.46, 0.07, 0.46, TOPF.sand, s * (ZUGB + 0.26), 0.2, 0.82); });
  }
  const ax = anlegerX(); if (ax != null) { const u = kanalPlan().u, f = (GEL.kanal.farben || {}).steg || ['lehm']; for (let k = 0; k < 6; k++) T.kasten(1.3, 0.06, 0.135, TOPF[f[k % f.length]], ax, 0.05, u - 0.3 + k * 0.15); [-0.58, 0.58].forEach((s) => T.rund(0.055, 0.065, 1.05, 7, TOPF.tinte, ax + s, 0.1, u + 0.46)); }
};
