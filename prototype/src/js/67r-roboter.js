// ---------- Roboter: Bild, Ladestation und Fahren (Etappe R) ----------
// Katalog und Wirkung: 28r-roboter.js. Gefahren wird auf dem Laufraster der Figur (buildGrid, astar in 64-figur.js), also um alles herum, was im Weg steht.
// Der Mähroboter fährt wie ein echter: geradeaus bis zum Hindernis, dann in eine neue Richtung. Der Helfer nimmt den kürzesten Weg.
const RB = { G: null, S: null, T: null, sig: '', x: 0, z: 0, ry: 0, path: [], walk: 0, st: 'heim', t0: 0, next: 0, figT: 0, heartT: 0, popT: 0, job: null, hoch: 0 };
const rbTeil = (G, geo, f, x, y, z) => { const m = new THREE.Mesh(geo, typeof f === 'string' ? lam(TOPF[f]) : f); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
const rbBox = (G, a, b, c, f, x, y, z) => rbTeil(G, new THREE.BoxGeometry(a, b, c), f, x, y, z), rbZyl = (G, r0, r1, h, f, x, y, z, n) => rbTeil(G, new THREE.CylinderGeometry(r0, r1, h, n || 16), f, x, y, z);
const rbRad = (G, r, b, x, y, z) => { const m = rbZyl(G, r, r, b, 'kohle', x, y, z, 14); m.rotation.z = Math.PI / 2; const n = rbZyl(G, r * 0.45, r * 0.45, b + 0.01, 'schiefer', x, y, z, 10); n.rotation.z = Math.PI / 2; };
// Korb mit der Ernte von heute; y: Boden des Korbs
const rbKorb = (G, T, y, z, r = 1) => {
  rbZyl(G, 0.19 * r, 0.15 * r, 0.17 * r, 'lehm', 0, y + 0.085 * r, z, 16); rbZyl(G, 0.2 * r, 0.2 * r, 0.025, 'bronze', 0, y + 0.165 * r, z, 16); rbZyl(G, 0.17 * r, 0.17 * r, 0.01, 'dunkelholz', 0, y + 0.174 * r, z, 16);
  [[0, 0], [0.09, 0.02], [-0.08, 0.04], [0.03, -0.09], [-0.05, -0.07], [0.02, 0.09]].forEach(([a, b]) => { const m = rbTeil(G, new THREE.SphereGeometry(0.052 * r, 10, 8), lam(TOPF.terrakotta), a * r, y + 0.2 * r, z + b * r); m.visible = false; T.korb.push(m); });
};
// Bildschirmgesicht: Augen und Mund vor einer dunklen Scheibe
const rbGesicht = (K, T, b, h, y, z) => {
  rbBox(K, b, h, 0.02, 'indigo', 0, y, z); const am = new THREE.MeshBasicMaterial({ color: TOPF.creme }); [-1, 1].forEach((s) => { T.augen.push(rbBox(K, b / 6, h * 0.41, 0.012, am, s * b * 0.23, y + h * 0.12, z + 0.013)); }); T.mund = rbBox(K, b * 0.26, 0.014, 0.012, am, 0, y - h * 0.26, z + 0.013);
};
const ROBOBAU = {
  hund(G, T, c) { // Laufroboter: kantiger Rumpf, vier Beine mit Knie, Korb auf dem Rücken
    rbBox(G, 0.2, 0.15, 0.5, c, 0, 0.42, 0); rbBox(G, 0.21, 0.03, 0.42, 'schnee', 0, 0.345, 0); rbBox(G, 0.17, 0.03, 0.2, 'schiefer', 0, 0.5, -0.12); rbKorb(G, T, 0.5, -0.13, 0.78); T.beine = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => { const B = new THREE.Group(); B.position.set(sx * 0.125, 0.4, sz * 0.19); G.add(B); const h = rbZyl(B, 0.05, 0.05, 0.05, 'schiefer', 0, 0, 0, 14); h.rotation.z = Math.PI / 2;
      const o = rbBox(B, 0.045, 0.22, 0.06, c, 0, -0.09, -0.03); o.rotation.x = 0.35; const u = rbBox(B, 0.035, 0.22, 0.04, 'schiefer', 0, -0.265, -0.025); u.rotation.x = -0.4; rbTeil(B, new THREE.SphereGeometry(0.03, 10, 8), 'kohle', 0, -0.37, 0.015); T.beine.push([B, i === 0 || i === 3 ? 1 : -1]); });
    const K = new THREE.Group(); K.position.set(0, 0.5, 0.27); G.add(K); T.kopf = K; rbZyl(K, 0.04, 0.05, 0.12, 'schiefer', 0, 0, -0.02, 10); rbBox(K, 0.24, 0.18, 0.18, c, 0, 0.13, 0.03); rbGesicht(K, T, 0.2, 0.13, 0.13, 0.125);
    [-1, 1].forEach((s) => { const e = rbBox(K, 0.05, 0.1, 0.03, 'schnee', s * 0.085, 0.25, 0); e.rotation.z = -s * 0.15; }); const S = new THREE.Group(); S.position.set(0, 0.48, -0.25); G.add(S); T.schwanz = S; const s = rbZyl(S, 0.012, 0.018, 0.2, 'schiefer', 0, 0.08, -0.05, 8); s.rotation.x = -0.6; rbTeil(S, new THREE.SphereGeometry(0.026, 10, 8), c, 0, 0.165, -0.107);
  },
  wagen(G, T, c) { // Geländewagen: vier große Räder, Ladefläche mit Korb, vorn ein Kopf und zwei Greifarme
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => rbRad(G, 0.14, 0.09, sx * 0.24, 0.14, sz * 0.21)); rbBox(G, 0.36, 0.07, 0.66, 'schiefer', 0, 0.21, 0); rbBox(G, 0.36, 0.09, 0.6, c, 0, 0.28, 0); [-1, 1].forEach((s) => rbBox(G, 0.03, 0.09, 0.34, 'schnee', s * 0.17, 0.36, -0.13)); rbBox(G, 0.36, 0.09, 0.03, 'schnee', 0, 0.36, -0.29); rbKorb(G, T, 0.32, -0.13, 0.8);
    const K = new THREE.Group(); K.position.set(0, 0.32, 0.19); G.add(K); T.kopf = K; rbZyl(K, 0.04, 0.05, 0.14, 'schiefer', 0, 0.06, 0, 10); rbBox(K, 0.27, 0.18, 0.16, c, 0, 0.21, 0); rbBox(K, 0.29, 0.025, 0.18, 'schnee', 0, 0.31, 0); rbGesicht(K, T, 0.22, 0.13, 0.21, 0.085); T.arme = [];
    [-1, 1].forEach((s) => { const A = new THREE.Group(); A.position.set(s * 0.21, 0.36, 0.24); G.add(A); const j = rbZyl(A, 0.04, 0.04, 0.05, 'schiefer', 0, 0, 0, 12); j.rotation.z = Math.PI / 2; const o = rbBox(A, 0.035, 0.2, 0.035, c, 0, 0.08, 0.04); o.rotation.x = 0.5; const u = rbBox(A, 0.03, 0.2, 0.03, 'schnee', 0, 0.12, 0.17); u.rotation.x = 1.9; [-1, 1].forEach((q) => rbBox(A, 0.014, 0.02, 0.07, 'kohle', q * 0.022, 0.085, 0.28)); T.arme.push(A); });
  },
  drohne(G, T, c) { // Drohne: runder Rumpf, vier Rotoren, der Korb hängt an drei Seilen darunter
    rbKorb(G, T, 0.02, 0, 0.85); [0, 1, 2].forEach((i) => { const a = i * 2.094 + 0.5, l = rbZyl(G, 0.006, 0.006, 0.3, 'kohle', Math.sin(a) * 0.115, 0.3, Math.cos(a) * 0.115, 5); l.rotation.set(-Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); });
    const K = new THREE.Group(); K.position.set(0, 0.5, 0); G.add(K); T.kopf = K; const r = rbTeil(K, new THREE.SphereGeometry(0.17, 18, 12), c, 0, 0.02, 0); r.scale.y = 0.62; rbZyl(K, 0.172, 0.172, 0.025, 'schnee', 0, 0.01, 0, 20); rbBox(K, 0.21, 0.13, 0.08, c, 0, 0.02, 0.135); rbGesicht(K, T, 0.18, 0.105, 0.02, 0.18); T.rotor = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => { const b = rbBox(K, 0.03, 0.025, 0.24, 'schiefer', sx * 0.17, 0.05, sz * 0.17); b.rotation.y = sx * sz * Math.PI / 4; rbZyl(K, 0.03, 0.035, 0.06, c, sx * 0.25, 0.07, sz * 0.25, 12); const R = new THREE.Group(); R.position.set(sx * 0.25, 0.108, sz * 0.25); K.add(R); rbBox(R, 0.23, 0.008, 0.03, 'kohle', 0, 0, 0); rbBox(R, 0.03, 0.008, 0.23, 'kohle', 0, 0, 0); T.rotor.push(R); });
  }
};
// vorn ist +z
const roboModell = (k, c, f) => {
  const G = new THREE.Group(), T = { augen: [], korb: [] }; G.userData.T = T;
  if (k === 'maeher') { // flache Haube, vorn abgeschrägt, zwei große Räder hinten, ein Auge vorn
    const h = rbTeil(G, new THREE.SphereGeometry(0.3, 18, 10, 0, 6.3, 0, 1.57), c, 0, 0.11, 0); h.scale.set(0.82, 0.62, 1.12); rbZyl(G, 0.26, 0.25, 0.07, 'kohle', 0, 0.09, 0, 18).scale.z = 1.28;
    const st0 = rbBox(G, 0.13, 0.02, 0.3, 'schnee', 0, 0.292, -0.02); st0.rotation.x = 0.03; rbRad(G, 0.11, 0.07, -0.25, 0.11, -0.14); rbRad(G, 0.11, 0.07, 0.25, 0.11, -0.14);
    T.licht = rbBox(G, 0.05, 0.025, 0.05, new THREE.MeshBasicMaterial({ color: TOPF.maigruen }), 0, 0.305, 0.07); [-0.07, 0.07].forEach((x) => { const a = rbTeil(G, new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: TOPF.kohle }), x, 0.2, 0.27); T.augen.push(a); });
    return G;
  }
  if (ROBOBAU[f]) { ROBOBAU[f](G, T, c); return G; }
  rbRad(G, 0.15, 0.06, -0.2, 0.15, 0.03); rbRad(G, 0.15, 0.06, 0.2, 0.15, 0.03); rbRad(G, 0.06, 0.05, 0, 0.06, -0.26);
  rbZyl(G, 0.16, 0.19, 0.34, c, 0, 0.33, 0.03, 18); rbZyl(G, 0.195, 0.195, 0.035, 'schnee', 0, 0.2, 0.03, 18); rbBox(G, 0.16, 0.04, 0.3, 'schiefer', 0, 0.23, -0.2);
  // Korb auf dem Gepäckträger, darin die Ernte von heute
  rbKorb(G, T, 0.255, -0.31);
  // Kopf mit Bildschirmgesicht, auf dem Kopf ist Platz für die Katze
  const K = new THREE.Group(); K.position.set(0, 0.52, 0.03); G.add(K); T.kopf = K; rbZyl(K, 0.045, 0.05, 0.1, 'schiefer', 0, 0.02, 0, 10); rbBox(K, 0.34, 0.24, 0.24, c, 0, 0.18, 0); rbBox(K, 0.36, 0.03, 0.26, 'schnee', 0, 0.305, 0); rbGesicht(K, T, 0.27, 0.17, 0.18, 0.125);
  [-1, 1].forEach((s) => { const m = rbZyl(K, 0.04, 0.04, 0.03, 'schnee', s * 0.185, 0.18, 0, 12); m.rotation.z = Math.PI / 2; });
  return G;
};
// Ladestation; bau: im Bau, erst die Platte
const roboStation = (k, c, bau) => {
  const G = new THREE.Group(); rbBox(G, 0.5, 0.03, 0.62, 'schiefer', 0, 0.015, 0.02); if (bau) { rbBox(G, 0.3, 0.12, 0.2, 'bronze', 0.05, 0.09, 0); return G; }
  if (k === 'maeher') { rbBox(G, 0.42, 0.3, 0.09, 'kohle', 0, 0.17, -0.34); rbBox(G, 0.5, 0.035, 0.34, c, 0, 0.42, -0.24); [-0.2, 0.2].forEach((x) => rbBox(G, 0.035, 0.24, 0.035, 'schiefer', x, 0.3, -0.34)); } else { rbBox(G, 0.24, 0.92, 0.07, 'schiefer', 0, 0.47, -0.52); rbBox(G, 0.28, 0.05, 0.12, c, 0, 0.95, -0.5); rbBox(G, 0.06, 0.04, 0.12, 'kohle', 0, 0.24, -0.45); }
  G.userData.led = rbBox(G, 0.05, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: TOPF.maigruen }), 0.1, k === 'maeher' ? 0.24 : 0.82, k === 'maeher' ? -0.29 : -0.478); return G;
};
const roboWeg = () => { [RB.G, RB.S].forEach((o) => { if (o) { scene.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } }); RB.G = RB.S = null; };
const roboHeim = (o) => { const an = Math.hypot(RB.x - o.x, RB.z - o.z) < 0.05; if (an) { RB.st = 'heim'; RB.path = []; return; } if (RB.st !== 'heimweg') { pcatGo(RB, o.x, o.z); RB.path.push([o.x, o.z]); RB.st = 'heimweg'; } };
const rbFahr = (dt, v) => {
  if (!RB.path.length) return false; const [tx, tz] = RB.path[0], dx = tx - RB.x, dz = tz - RB.z, L = Math.hypot(dx, dz); if (L < 0.02) { RB.path.shift(); return true; }
  const w = Math.atan2(dx, dz); let q = w - RB.ry; q = Math.atan2(Math.sin(q), Math.cos(q)); RB.ry += Math.sign(q) * Math.min(Math.abs(q), 3.4 * dt); if (Math.abs(q) > 0.45) return true; // erst drehen, dann fahren
  const s = Math.min(L, v * dt); RB.x += dx / L * s; RB.z += dz / L * s; RB.walk += s; if (s >= L - 1e-6) RB.path.shift(); return true;
};
// Gerade bis kurz vor das nächste Hindernis oder die wilde Ecke; von mehreren Richtungen die erste, die weit genug reicht
const maehZiel = () => {
  buildGrid(); const q0 = gIdx(RB.x, RB.z); if (q0 < 0 || !GRID.free[q0] || roboWild(RB.x, RB.z)) { const q = nearestFree(RB.x, RB.z, (x, z) => (roboWild(x, z) ? 50 : 0)); if (q >= 0) { pcatGo(RB, ...gPos(q)); if (!RB.path.length) RB.path = [gPos(q)]; } return; }
  let best = null; for (let n = 0; n < 14; n++) { const a = RB.ry + (n ? 0.6 + Math.random() * 5 : 0), sx = Math.sin(a), sz = Math.cos(a); let l = 0; for (let r = 0.1; r < 7; r += 0.1) { const x = RB.x + sx * r, z = RB.z + sz * r, g = gIdx(x, z); if (g < 0 || !GRID.free[g] || roboWild(x, z)) break; l = r; } if (!best || l > best[2]) best = [RB.x + sx * l, RB.z + sz * l, l]; if (l > 1.2) break; }
  if (best && best[2] > 0.15) RB.path = [[best[0], best[1]]];
};
const animMaeher = (o, t, dt, d, ruhe) => {
  const f = st.day - d, zeit = st.speed > 0 && !st.realCal ? f > 0.12 && f < 0.82 : (t / 1000) % 200 < 110; // steht die Zeit, fährt er ab und zu eine Runde
  if (ruhe || !roboMaeht(d) || eveOn || !zeit || wxNow.rain > 0) { roboHeim(o); rbFahr(dt, 0.5); return; }
  if (RB.st !== 'maeht') { RB.st = 'maeht'; RB.path = []; } if (!RB.path.length) maehZiel(); rbFahr(dt, 0.42);
  if (MEAD.mesh && MEAD.cut) { const now = absDay(); mAround(RB.x, RB.z, 0.3, (q) => { if (MEAD.ok[q] && now - MEAD.cut[q] > 0.4 && !roboWild(MEAD.x0 + (q % MEAD.nx) * MEAD.s, MEAD.z0 + Math.floor(q / MEAD.nx) * MEAD.s)) { MEAD.cut[q] = now; MEAD.dirty = true; } }); }
};
const roboAnBeet = (b) => {
  if (!b) return false;
  const spots = [
    [b.x + (Math.random() - 0.5) * b.w * 0.5, b.z + b.d / 2 + 0.35],
    [b.x, b.z - b.d / 2 - 0.35],
    [b.x - b.w / 2 - 0.35, b.z],
    [b.x + b.w / 2 + 0.35, b.z]
  ];
  for (const [tx, tz] of spots) { if (pcatGo(RB, tx, tz) && RB.path.length) return true; }
  return false;
};
const animHelfer = (o, t, dt, d, ruhe) => {
  if (ruhe || !roboWach(d)) { RB.job = null; roboHeim(o); rbFahr(dt, 0.6); return; }
  if (!RB.figT) RB.figT = t;
  if (RB.st === 'gruss') { RB.path = []; if (t > RB.heartT) { RB.heartT = t + 800; popAt(RB.x, 1 + RB.hoch * 0.6, RB.z, heartSm); } if (t - RB.t0 > 3600) RB.st = 'da'; return; }
  if (RB.job) { // zum Beet: gießen oder Bescheid sagen
    const b = BEDS.find((q) => q.id === RB.job.b); if (!b) { RB.job = null; return; }
    if (RB.st !== 'job') { RB.st = 'job'; RB.t0 = 0; roboAnBeet(b); } if (rbFahr(dt, 0.7)) return;
    if (!RB.t0) RB.t0 = t; RB.ry += (Math.atan2(b.x - RB.x, b.z - RB.z) - RB.ry) * Math.min(1, dt * 5); if (t > RB.popT) { RB.popT = t + 900; popAt(RB.x, 0.95 + RB.hoch * 0.6, RB.z, RB.job.ico); } if (t - RB.t0 > 6000) { RB.job = null; RB.st = 'da'; } return;
  }
  if (o.art === 'ruhig') { roboHeim(o); rbFahr(dt, 0.6); return; }
  if (o.art === 'beete') { if (rbFahr(dt, 0.6)) return; if (t > RB.next) { RB.next = t + 10000 + Math.random() * 8000; const M = roboMeldung(d), L = M.durst.concat(M.reif), b = L.length && Math.random() < 0.7 ? L[Math.floor(Math.random() * L.length)] : BEDS[Math.floor(Math.random() * BEDS.length)]; RB.st = 'da'; roboAnBeet(b); } return; }
  if (FIG.path.length || FIG.act) RB.figT = t; const w = Math.hypot(FIG.x - RB.x, FIG.z - RB.z);
  if (!chr.visible) { roboHeim(o); rbFahr(dt, 0.6); return; }
  // Steht die Figur länger still, schaut der Helfer zwischendurch nach einem Beet statt an der Station stehen zu bleiben
  if (t - RB.figT > 20000) {
    if (rbFahr(dt, 0.6)) return;
    if (t > RB.next) {
      RB.next = t + 12000 + Math.random() * 9000;
      const M = roboMeldung(d), L = M.durst.concat(M.reif);
      const b = L.length && Math.random() < 0.7 ? L[Math.floor(Math.random() * L.length)] : BEDS[Math.floor(Math.random() * BEDS.length)];
      RB.st = 'da'; roboAnBeet(b);
    }
    return;
  }
  if (w > 1.5 && t > RB.next) { RB.next = t + 900; const L = w || 1; RB.st = 'da'; pcatGo(RB, FIG.x + (RB.x - FIG.x) / L * 0.9, FIG.z + (RB.z - FIG.z) / L * 0.9); }
  if (w < 0.8) RB.path = []; rbFahr(dt, w > 3 ? 1.1 : 0.75);
};
const animRobo = (t, dt) => {
  const o = GARD.robo, B = GARD.build && GARD.build.k === 'robo' ? GARD.build.robo : null, w = o || B, sig = w ? JSON.stringify([w.k, w.c, w.x, w.z, !o, w.f]) : '';
  if (sig !== RB.sig) { RB.sig = sig; const alt = RB.G && o ? [RB.x, RB.z] : null; roboWeg(); if (w) { RB.S = roboStation(w.k, w.c, !o); RB.S.position.set(w.x, terraceY(w.x, w.z), w.z); scene.add(RB.S); } if (o) { RB.G = roboModell(o.k, o.c, o.f); scene.add(RB.G); [RB.x, RB.z] = alt || [o.x, o.z]; RB.path = []; RB.st = 'da'; RB.figT = t; } }
  if (RB.S) RB.S.visible = !st.roots; if (!RB.G) return; RB.G.visible = !st.roots; if (st.roots) return;
  const d = Math.floor(st.day), wach = roboWach(d), schnell = !isCozy() || st.speed > 1.5 || !!czSkip || REDUCE;
  if (schnell) { RB.x = o.x; RB.z = o.z; RB.path = []; RB.st = 'heim'; RB.job = null; } else (o.k === 'maeher' ? animMaeher : animHelfer)(o, t, Math.min(0.1, dt), d, !!treePlace);
  if (RB.st === 'heim') { const q = Math.atan2(Math.sin(-RB.ry), Math.cos(-RB.ry)); RB.ry += q * Math.min(1, schnell ? 1 : dt * 3); }
  const T = RB.G.userData.T; RB.G.position.set(RB.x, terraceY(RB.x, RB.z) + (Math.hypot(RB.x - o.x, RB.z - o.z) < 0.3 ? 0.03 : 0), RB.z); RB.G.rotation.y = RB.ry; roboLeben(o, T, t, dt, wach);
  RB.S.userData.led.material.color.set(wach ? TOPF.maigruen : TOPF.kohle);
  if (o.k === 'maeher') { T.licht.material.color.set(!wach ? TOPF.kohle : RB.st === 'maeht' ? TOPF.maigruen : TOPF.ocker); return; }
  const zu = !wach || t % 4600 < 150; T.augen.forEach((m) => { m.scale.y = zu ? 0.15 : RB.st === 'gruss' ? 0.55 : 1; }); T.kopf.rotation.x = wach || o.f === 'drohne' ? 0 : 0.32; T.mund.visible = wach; if (wach && !RB.path.length && !REDUCE) T.kopf.rotation.y = 0.35 * Math.sin(t / 2300); else T.kopf.rotation.y = 0;
  const E = ownPicks().filter((p) => p.y === st.year && p.d === d); T.korb.forEach((m, i) => { const p = E[Math.floor(i * E.length / T.korb.length)]; m.visible = !!p && i < E.length * 2; if (m.visible) m.material.color.set(COL[p.k] || TOPF.terrakotta); });
};
// Bewegung je Form: Beine, Greifarme, Rotoren; die Drohne steigt an der Station auf und landet dort wieder
const roboLeben = (o, T, t, dt, wach) => {
  const F = roboForm(o), faehrt = RB.path.length > 0;
  if (T.beine) T.beine.forEach(([B, s]) => { B.rotation.x = faehrt ? 0.42 * s * Math.sin(RB.walk * 11) : B.rotation.x * 0.8; });
  if (T.schwanz) T.schwanz.rotation.z = wach && !REDUCE ? (RB.st === 'gruss' ? 0.7 : 0.2) * Math.sin(t / (RB.st === 'gruss' ? 80 : 420)) : 0;
  if (T.arme) T.arme.forEach((A, i) => { A.rotation.x = wach && !REDUCE && !faehrt && (RB.st === 'job' || RB.st === 'gruss') ? -0.35 + 0.35 * Math.sin(t / 260 + i * 3) : 0; });
  if (!F.hoch) { RB.hoch = 0; return; }
  const fliegt = wach && RB.st !== 'heim', ziel = fliegt ? F.hoch : 0; RB.hoch = REDUCE ? ziel : RB.hoch + (ziel - RB.hoch) * Math.min(1, dt * 2.2); if (Math.abs(ziel - RB.hoch) < 0.004) RB.hoch = ziel;
  RB.G.position.y += RB.hoch + (RB.hoch > 0.2 && !REDUCE ? 0.025 * Math.sin(t / 520) : 0); if (RB.hoch > 0.02) T.rotor.forEach((R, i) => { R.rotation.y += (i % 2 ? 1 : -1) * dt * 26; }); RB.G.rotation.x = faehrt && RB.hoch > 0.3 ? 0.1 : 0;
};
// Platz für die Katze: nur auf dem wachen Helfer, nie auf der Drohne
const roboSitz = () => { const o = roboVon('helfer'); return o && roboForm(o).sitz && RB.G && RB.G.visible && isCozy() && roboWach(Math.floor(st.day)) ? [RB.x, RB.z] : null; };
