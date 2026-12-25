// ---------- Bild von Ufer, Beetstreifen und Kanälen (gelaende.kanal, Maße: 29k-kanal.js) ----------
// Farben: das Paket nennt sie beim Namen (gelaende.kanal.farben), sonst Holz und Erde
const KANF = Object.assign({ land: 'dunkelholz', pfahl: 'dunkelholz', ruten: ['bronze', 'holz'], steg: ['lehm', 'bronze'], glanz: 'schieferblau', boot: 'holz', innen: 'dunkelholz', bug: 'bronze' }, KAN && KAN.farben), kf = (n) => TOPF[n];
const kanuG = new THREE.Group(); let glanz = null;
// Land als Platten mit geflochtenem Rand, darunter das Wasser über die ganze Fläche
const kanalBoden = (G) => {
  const K = kanalPlan(), L = LAWN, rund = (q, r) => { const s = rrect(q.x1 - q.x0, q.z1 - q.z0, r); s.userData = q; return s; };
  const platte = (sh, x, z, y, h, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 6 }), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y - h, z); G.add(m); return m; };
  const ganz = rrect(L.w, L.d, L.r), bodenM = lam(kf(KANF.land)), tief = (REG.props && REG.props.slabBot) || STYLE.palette.rolle('K');
  platte(ganz, L.x, L.z, -KANT, 0.1, lam(STYLE.topf[REG.farben.ui.wasser])).userData.wasser = 1; platte(ganz, L.x, L.z, -KANT - 0.1, 0.26, lam(/^#(?!ff00ff)/.test(tief) ? tief : TOPF.tinte));
  K.land.forEach((q) => { const x = (q.x0 + q.x1) / 2, z = (q.z0 + q.z1) / 2; platte(rund(q, q.ufer ? 0.3 : 0.22), x, z, 0, 0.07, q.ufer ? lawnMats : [bodenM, lawnMats[1]]); platte(rund(q, q.ufer ? 0.3 : 0.22), x, z, -0.07, KANT + 0.05, lawnMats[1]); });
  const T = bauTeile(G), pf = kf(KANF.pfahl), ru = KANF.ruten.map(kf), r = kroneRnd(57);
  // Pfähle alle halbe Meter, dazwischen Ruten im Wechsel vor und hinter den Pfählen
  const rand = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 0.5)), ux = (bx - ax) / l, uz = (bz - az) / l, a = Math.atan2(-uz, ux);
    for (let i = 0; i <= n; i++) { const u = l * i / n, h = KANT + 0.1 + r() * 0.1; T.rund(0.04, 0.05, h, 6, pf, ax + ux * u, h / 2 - KANT - 0.02, az + uz * u); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const u = l * (i + 0.5) / n, s = (i + k) % 2 ? 0.02 : -0.02; T.kasten(l / n + 0.03, 0.096, 0.045, ru[(KANF.muster ? Math.abs((i % 6) - 3) + k : i + k) % ru.length], ax + ux * u - uz * s, -KANT + 0.06 + k * 0.095, az + uz * u + ux * s, 0, a, 0); } };
  K.land.forEach((q) => { const e = 0.02; rand(q.x0 + 0.15, q.z1 + e, q.x1 - 0.15, q.z1 + e); if (q.ufer) return; rand(q.x0 + 0.15, q.z0 - e, q.x1 - 0.15, q.z0 - e); rand(q.x0 - e, q.z0 + 0.15, q.x0 - e, q.z1 - 0.15); rand(q.x1 + e, q.z0 + 0.15, q.x1 + e, q.z1 - 0.15); });
  // Stege aus halben Stämmen
  K.stege.forEach((s) => { const n = 5; for (let i = 0; i < n; i++) T.rund(0.085, 0.085, s.z1 - s.z0 + (i % 2) * 0.12, 7, kf(KANF.steg[i % KANF.steg.length]), s.x + (i - (n - 1) / 2) * 0.165, 0.02, (s.z0 + s.z1) / 2, Math.PI / 2, 0, 0); [s.z0 + 0.1, s.z1 - 0.1].forEach((z) => T.rund(0.05, 0.05, 2 * STEGB, 6, pf, s.x, 0.0, z, 0, 0, Math.PI / 2)); });
  // Seerosen und Schilf an ruhigen Stellen
  const N = K.streifen, wo = N.slice(1).map((q) => [(q.x0 + N[N.indexOf(q) - 1].x1) / 2, q]).concat([[N[0].x0 - KAN.rand / 2, N[0]]]);
  wo.slice(1).forEach(([x, q], i) => { for (let k = 0; k < 7; k++) { const z = q.z0 + (q.z1 - q.z0) * (0.45 + 0.08 * k), px = x + (r() - 0.5) * (i < wo.length - 2 ? 0.8 : 0.3), g = 0.1 + r() * 0.07; T.rund(g, g, 0.012, 9, k % 3 ? TOPF.waldgruen : TOPF.blattgruen, px, -KANT + 0.012, z); if (k % 4 === 1) { T.geo(new THREE.IcosahedronGeometry(0.055, 0), TOPF.papier, px, -KANT + 0.05, z); T.geo(new THREE.IcosahedronGeometry(0.025, 0), TOPF.ocker, px, -KANT + 0.1, z); } } });
  const schilf = (x, z) => { for (let k = 0; k < 13; k++) { const h = 0.7 + r() * 0.7, a = r() * 6.3, d = r() * 0.2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; T.geo(new THREE.ConeGeometry(0.022, h, 4), k % 3 ? TOPF.oliv : TOPF.maigruen, px, h / 2 - KANT, pz, (r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25); if (k % 4 === 0) T.rund(0.03, 0.03, 0.16, 6, TOPF.dunkelholz, px, h - KANT, pz); } };
  schilf(L.x - L.w / 2 + 0.35, K.u + 0.5); schilf(L.x + L.w / 2 - 0.35, K.streifen[0].z1 - 0.4); schilf(L.x - L.w / 2 + 0.35, K.streifen[0].z1 + 0.2);
  T.fertig();
  // Lichtstreifen auf dem Wasser
  const P = []; for (let i = 0; i < 700 && P.length < 60; i++) { const x = L.x + (r() - 0.5) * (L.w - 1.2), z = L.z + (r() - 0.5) * (L.d - 1); if (imWasser(x, z, -0.12)) P.push([x, z, 0.12 + r() * 0.3, r() * 6.3]); }
  glanz = new THREE.InstancedMesh(TPGPLANE, matFarbe(kf(KANF.glanz)), P.length); glanz.frustumCulled = false; glanz.userData.P = P; G.add(glanz); glanzSetz(0);
  kanuBau(); kanuG.position.set(...kanuOrt()); G.add(kanuG);
};
const TPGPLANE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const glanzSetz = (t) => { if (!glanz) return; const P = glanz.userData.P; bQ.identity(); P.forEach(([x, z, l, f], i) => { const a = 0.5 + 0.5 * Math.sin(t / 1100 + f); glanz.setMatrixAt(i, bM.compose(bP.set(x + 0.05 * Math.sin(t / 2300 + f), -KANT + 0.006, z), bQ, bS.set(l * (0.35 + 0.65 * a), 1, 0.022))); }); glanz.instanceMatrix.needsUpdate = true; };
// Einbaum: flacher Boden, gerade Wände, vorn und hinten angehoben. Länge in x
const kanuBau = (G = kanuG, fremd) => { // fremd: Boot eines Nachbarn in anderen Farben, ohne Schöpfstange
  const F = fremd ? { boot: KANF.bug, innen: KANF.innen, bug: KANF.boot } : KANF; teileWeg(G); const T = bauTeile(G), n = 12, l = 3.3, quer = (s) => { const e = Math.pow(Math.abs(s), 4), w = 0.4 - 0.2 * e, y0 = 0.02 + 0.2 * e, y1 = 0.27 + 0.13 * e; return [w, y0, y1]; };
  const flaeche = (f, c) => { const pos = []; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, A = f(a), B = f(b); for (let k = 0; k < A.length - 1; k++) pos.push(...A[k], ...B[k], ...A[k + 1], ...B[k], ...B[k + 1], ...A[k + 1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); T.geo(g, c); };
  const x = (s) => s * l / 2, d = 0.05;
  flaeche((s) => { const [w, a, b] = quer(s); return [[x(s), b, w], [x(s), a, w * 0.8], [x(s), a, -w * 0.8], [x(s), b, -w]]; }, kf(F.boot));
  flaeche((s) => { const [w, a, b] = quer(s); return [[x(s), b, -w + d], [x(s), a + d, -w * 0.8 + d], [x(s), a + d, w * 0.8 - d], [x(s), b, w - d]]; }, kf(F.innen));
  flaeche((s) => { const [w, , b] = quer(s); return [[x(s), b, w - d], [x(s), b, w]]; }, kf(F.bug)); flaeche((s) => { const [w, , b] = quer(s); return [[x(s), b, -w], [x(s), b, -w + d]]; }, kf(F.bug));
  [-1, 1].forEach((s) => { const [w, a, b] = quer(1); T.kasten(0.12, b - a, 2 * w, kf(F.bug), s * (l / 2 - 0.02), (a + b) / 2, 0); });
  // Korb und die Schöpfstange mit Beutel
  T.rund(0.22, 0.17, 0.2, 12, TOPF.stroh, -0.75, 0.2, 0); T.rund(0.225, 0.225, 0.03, 12, TOPF.bronze, -0.75, 0.3, 0); T.rund(0.19, 0.19, 0.02, 12, TOPF.dunkelholz, -0.75, 0.29, 0);
  if (!fremd) { T.stab([-1.2, 0.36, 0.2], [1.5, 0.42, -0.12], 0.022, TOPF.lehm, 6); T.geo(new THREE.TorusGeometry(0.14, 0.018, 5, 12), TOPF.dunkelholz, 1.5, 0.42, -0.12, Math.PI / 2); T.geo(new THREE.ConeGeometry(0.13, 0.22, 8), TOPF.sand, 1.5, 0.31, -0.12, Math.PI); }
  T.fertig();
};
// Liegeplatz: im Kanal vor dem Ufer, zwischen den ersten beiden Stegen
const kanuOrt = () => { const K = kanalPlan(), s = K.stege; return [s.length > 1 ? (s[0].x + s[1].x) / 2 : s[0].x + 2.4, -KANT - 0.06, K.u + KAN.kanal / 2]; };
const kanalTick = (t) => { if (!KAN || REDUCE) return; glanzSetz(t); };
// Strohhütte: Wände aus Rohr, unten mit Lehm beworfen, dickes Walmdach aus Strohlagen, eine Matte als Tür
const xacalliBuild = (G, kit, S) => {
  const W = S.w, D = S.d, H = S.h * 0.86, T = bauTeile(G), fz = D / 2, r = kroneRnd(23), lehm = kit.col.wall || TOPF.lehm, stroh = kit.col.roof || TOPF.stroh, matte = kit.col.door, pf = kit.col.frame, dach2 = KANF.dach && kf(KANF.dach), tb = 0.8, th = 1.5, tx = -0.18 * W;
  T.kasten(W + 0.5, 0.1, D + 0.5, TOPF.bronze, 0, 0.05, 0); T.kasten(W - 0.06, H - 0.1, D - 0.06, TOPF.dunkelholz, 0, 0.1 + (H - 0.1) / 2, 0);
  // Wände: senkrechte Rohre, darüber der Lehm bis Brusthöhe; vorn bleibt die Tür frei
  const wand = (l, x, z, ry, tuer) => { const c = Math.cos(ry), s = Math.sin(ry), an = (u, v) => [x + u * c + v * s, z - u * s + v * c], n = Math.round(l / 0.085), auf = (u) => tuer && Math.abs(u - tx) < tb / 2 + 0.03;
    for (let i = 0; i <= n; i++) { const u = -l / 2 + l * i / n; if (auf(u)) continue; const [px, pz] = an(u, 0.01); T.rund(0.034, 0.036, H - 0.1, 5, i % 3 ? TOPF.sand : TOPF.stroh, px, 0.1 + (H - 0.1) / 2, pz); }
    (tuer ? [[-l / 2, tx - tb / 2 - 0.05], [tx + tb / 2 + 0.05, l / 2]] : [[-l / 2, l / 2]]).forEach(([a, b]) => { if (b - a < 0.05) return; const [px, pz] = an((a + b) / 2, 0.03); T.kasten(b - a, 0.95, 0.075, lehm, px, 0.1 + 0.475, pz, 0, ry, 0); [0.98, H - 0.2].forEach((y) => { const [qx, qz] = an((a + b) / 2, 0.06); T.kasten(b - a, 0.045, 0.05, pf, qx, 0.1 + y, qz, 0, ry, 0); }); }); };
  wand(W, 0, fz, 0, true); wand(W, 0, -fz, Math.PI); wand(D, W / 2, 0, Math.PI / 2); wand(D, -W / 2, 0, -Math.PI / 2);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.rund(0.075, 0.085, H + 0.05, 8, pf, a * W / 2, H / 2 + 0.05, b * fz));
  [-1, 1].forEach((s) => T.rund(0.05, 0.05, th, 7, pf, tx + s * (tb / 2 + 0.03), 0.1 + th / 2, fz + 0.03)); T.kasten(tb + 0.2, 0.09, 0.1, pf, tx, 0.1 + th + 0.03, fz + 0.03);
  T.rund(0.075, 0.075, tb + 0.06, 10, matte, tx, 0.1 + th - 0.08, fz + 0.1, 0, 0, Math.PI / 2); T.kasten(tb, 0.24, 0.02, matte, tx, 0.1 + th - 0.24, fz + 0.1); // hochgerollte Matte
  // Dach: Walm aus Lagen, jede steht ein Stück über die nächste hinaus
  const lagen = 7, ue = 0.42, hd = D * 0.72, f = (k) => { const v = k / lagen; return [W / 2 + ue - v * (W * 0.32 + ue), D / 2 + ue - v * (D / 2 + ue - 0.05), H - 0.12 + v * (hd + 0.12)]; };
  for (let k = 0; k < lagen; k++) { const [a, b, y0] = f(k), [a1, b1, y1] = f(k + 1), e = 0.055, y = y0 - 0.05, pos = [], P0 = [[-a - e, b + e], [a + e, b + e], [a + e, -b - e], [-a - e, -b - e]], P1 = [[-a1, b1], [a1, b1], [a1, -b1], [-a1, -b1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, A = [P0[i][0], y, P0[i][1]], B = [P0[j][0], y, P0[j][1]], C = [P1[j][0], y1, P1[j][1]], E = [P1[i][0], y1, P1[i][1]], U = [P0[i][0] * 0.96, y - 0.09, P0[i][1] * 0.96], V = [P0[j][0] * 0.96, y - 0.09, P0[j][1] * 0.96]; pos.push(...A, ...B, ...C, ...A, ...C, ...E, ...U, ...V, ...B, ...U, ...B, ...A); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); T.geo(g, dach2 ? (k % 3 === 1 ? dach2 : stroh) : k % 2 ? stroh : stroh + '|0.93');
    // einzelne Halme am Saum
    for (let i = 0; i < 26; i++) { const s = i % 4, u = (r() - 0.5) * 2, q = s % 2 ? [(s === 1 ? 1 : -1) * (a + e), u * b] : [u * a, (s ? -1 : 1) * (b + e)]; T.kasten(0.03, 0.14 + r() * 0.08, 0.03, stroh + '|0.82', q[0], y - 0.08, q[1]); } }
  const [fa, , fy] = f(lagen); T.rund(0.11, 0.11, 2 * fa + 0.3, 9, stroh + '|0.85', 0, fy, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 6; i++) T.kasten(0.04, 0.27, 0.27, pf, -fa + (i + 0.5) * fa / 3, fy, 0);
  T.fertig(); G.userData.top = fy + 0.1; G.userData.solar = []; return { W, D, H, top: fy + 0.1 };
};
