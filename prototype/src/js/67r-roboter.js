// ---------- Roboter: Bild, Ladestation und Fahren (Etappe R) ----------
// Katalog und Wirkung: 28r-roboter.js. Gefahren wird auf dem Laufraster der Figur (buildGrid, astar in 64-figur.js), also um alles herum, was im Weg steht.
// Der Mähroboter fährt wie ein echter: geradeaus bis zum Hindernis, dann in eine neue Richtung. Der Helfer nimmt den kürzesten Weg.
const ROBOSITZ = 0.86; // Höhe, in der die Katze auf dem Helfer sitzt
const RB = { G: null, S: null, T: null, sig: '', x: 0, z: 0, ry: 0, path: [], walk: 0, st: 'heim', t0: 0, next: 0, figT: 0, heartT: 0, popT: 0, job: null };
const rbTeil = (G, geo, f, x, y, z) => { const m = new THREE.Mesh(geo, typeof f === 'string' ? lam(TOPF[f]) : f); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
const rbBox = (G, a, b, c, f, x, y, z) => rbTeil(G, new THREE.BoxGeometry(a, b, c), f, x, y, z), rbZyl = (G, r0, r1, h, f, x, y, z, n) => rbTeil(G, new THREE.CylinderGeometry(r0, r1, h, n || 16), f, x, y, z);
const rbRad = (G, r, b, x, y, z) => { const m = rbZyl(G, r, r, b, 'kohle', x, y, z, 14); m.rotation.z = Math.PI / 2; const n = rbZyl(G, r * 0.45, r * 0.45, b + 0.01, 'schiefer', x, y, z, 10); n.rotation.z = Math.PI / 2; };
// vorn ist +z
const roboModell = (k, c) => {
  const G = new THREE.Group(), T = { augen: [], korb: [] }; G.userData.T = T;
  if (k === 'maeher') { // flache Haube, vorn abgeschrägt, zwei große Räder hinten, ein Auge vorn
    const h = rbTeil(G, new THREE.SphereGeometry(0.3, 18, 10, 0, 6.3, 0, 1.57), c, 0, 0.11, 0); h.scale.set(0.82, 0.62, 1.12); rbZyl(G, 0.26, 0.25, 0.07, 'kohle', 0, 0.09, 0, 18).scale.z = 1.28;
    const st0 = rbBox(G, 0.13, 0.02, 0.3, 'schnee', 0, 0.292, -0.02); st0.rotation.x = 0.03; rbRad(G, 0.11, 0.07, -0.25, 0.11, -0.14); rbRad(G, 0.11, 0.07, 0.25, 0.11, -0.14);
    T.licht = rbBox(G, 0.05, 0.025, 0.05, new THREE.MeshBasicMaterial({ color: TOPF.maigruen }), 0, 0.305, 0.07); [-0.07, 0.07].forEach((x) => { const a = rbTeil(G, new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: TOPF.kohle }), x, 0.2, 0.27); T.augen.push(a); });
    return G;
  }
  rbRad(G, 0.15, 0.06, -0.2, 0.15, 0.03); rbRad(G, 0.15, 0.06, 0.2, 0.15, 0.03); rbRad(G, 0.06, 0.05, 0, 0.06, -0.26);
  rbZyl(G, 0.16, 0.19, 0.34, c, 0, 0.33, 0.03, 18); rbZyl(G, 0.195, 0.195, 0.035, 'schnee', 0, 0.2, 0.03, 18); rbBox(G, 0.16, 0.04, 0.3, 'schiefer', 0, 0.23, -0.2);
  // Korb auf dem Gepäckträger, darin die Ernte von heute
  rbZyl(G, 0.19, 0.15, 0.17, 'lehm', 0, 0.34, -0.31, 16); rbZyl(G, 0.2, 0.2, 0.025, 'bronze', 0, 0.42, -0.31, 16); rbZyl(G, 0.17, 0.17, 0.01, 'dunkelholz', 0, 0.429, -0.31, 16);
  [[0, 0], [0.09, 0.02], [-0.08, 0.04], [0.03, -0.09], [-0.05, -0.07], [0.02, 0.09]].forEach(([x, z]) => { const m = rbTeil(G, new THREE.SphereGeometry(0.052, 10, 8), lam(TOPF.terrakotta), x, 0.455, -0.31 + z); m.visible = false; T.korb.push(m); });
  // Kopf mit Bildschirmgesicht, auf dem Kopf ist Platz für die Katze
  const K = new THREE.Group(); K.position.set(0, 0.52, 0.03); G.add(K); T.kopf = K; rbZyl(K, 0.045, 0.05, 0.1, 'schiefer', 0, 0.02, 0, 10); rbBox(K, 0.34, 0.24, 0.24, c, 0, 0.18, 0); rbBox(K, 0.36, 0.03, 0.26, 'schnee', 0, 0.305, 0); rbBox(K, 0.27, 0.17, 0.02, 'indigo', 0, 0.18, 0.125);
  const am = new THREE.MeshBasicMaterial({ color: TOPF.creme }); [-0.062, 0.062].forEach((x) => { T.augen.push(rbBox(K, 0.045, 0.07, 0.012, am, x, 0.2, 0.138)); }); T.mund = rbBox(K, 0.07, 0.014, 0.012, am, 0, 0.135, 0.138);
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
const roboAnBeet = (b) => { pcatGo(RB, b.x + (Math.random() - 0.5) * b.w * 0.5, b.z + b.d / 2 + 0.35); };
const animHelfer = (o, t, dt, d, ruhe) => {
  if (ruhe || !roboWach(d)) { RB.job = null; roboHeim(o); rbFahr(dt, 0.6); return; }
  if (RB.st === 'gruss') { RB.path = []; if (t > RB.heartT) { RB.heartT = t + 800; popAt(RB.x, 1, RB.z, heartSm); } if (t - RB.t0 > 3600) RB.st = 'da'; return; }
  if (RB.job) { // zum Beet: gießen oder Bescheid sagen
    const b = BEDS.find((q) => q.id === RB.job.b); if (!b) { RB.job = null; return; }
    if (RB.st !== 'job') { RB.st = 'job'; RB.t0 = 0; roboAnBeet(b); } if (rbFahr(dt, 0.7)) return;
    if (!RB.t0) RB.t0 = t; RB.ry += (Math.atan2(b.x - RB.x, b.z - RB.z) - RB.ry) * Math.min(1, dt * 5); if (t > RB.popT) { RB.popT = t + 900; popAt(RB.x, 0.95, RB.z, RB.job.ico); } if (t - RB.t0 > 6000) { RB.job = null; RB.st = 'da'; } return;
  }
  if (o.art === 'ruhig') { roboHeim(o); rbFahr(dt, 0.6); return; }
  if (o.art === 'beete') { if (rbFahr(dt, 0.6)) return; if (t > RB.next) { RB.next = t + 14000 + Math.random() * 9000; const M = roboMeldung(d), L = M.durst.concat(M.reif), b = L.length && Math.random() < 0.7 ? L[Math.floor(Math.random() * L.length)] : BEDS[Math.floor(Math.random() * BEDS.length)]; RB.st = 'da'; roboAnBeet(b); } return; }
  if (FIG.path.length || FIG.act) RB.figT = t; const w = Math.hypot(FIG.x - RB.x, FIG.z - RB.z);
  if (!chr.visible || t - RB.figT > 25000) { roboHeim(o); rbFahr(dt, 0.6); return; }
  if (w > 1.5 && t > RB.next) { RB.next = t + 900; const L = w || 1; RB.st = 'da'; pcatGo(RB, FIG.x + (RB.x - FIG.x) / L * 0.9, FIG.z + (RB.z - FIG.z) / L * 0.9); }
  if (w < 0.8) RB.path = []; rbFahr(dt, w > 3 ? 1.1 : 0.75);
};
const animRobo = (t, dt) => {
  const o = GARD.robo, B = GARD.build && GARD.build.k === 'robo' ? GARD.build.robo : null, w = o || B, sig = w ? JSON.stringify([w.k, w.c, w.x, w.z, !o]) : '';
  if (sig !== RB.sig) { RB.sig = sig; const alt = RB.G && o ? [RB.x, RB.z] : null; roboWeg(); if (w) { RB.S = roboStation(w.k, w.c, !o); RB.S.position.set(w.x, terraceY(w.x, w.z), w.z); scene.add(RB.S); } if (o) { RB.G = roboModell(o.k, o.c); scene.add(RB.G); [RB.x, RB.z] = alt || [o.x, o.z]; RB.path = []; RB.st = 'da'; } }
  if (RB.S) RB.S.visible = !st.roots; if (!RB.G) return; RB.G.visible = !st.roots; if (st.roots) return;
  const d = Math.floor(st.day), wach = roboWach(d), schnell = !isCozy() || st.speed >= 0.9 || !!czSkip || REDUCE;
  if (schnell) { RB.x = o.x; RB.z = o.z; RB.path = []; RB.st = 'heim'; RB.job = null; } else (o.k === 'maeher' ? animMaeher : animHelfer)(o, t, Math.min(0.1, dt), d, !!treePlace);
  if (RB.st === 'heim') { const q = Math.atan2(Math.sin(-RB.ry), Math.cos(-RB.ry)); RB.ry += q * Math.min(1, schnell ? 1 : dt * 3); }
  const T = RB.G.userData.T; RB.G.position.set(RB.x, terraceY(RB.x, RB.z) + (Math.hypot(RB.x - o.x, RB.z - o.z) < 0.3 ? 0.03 : 0), RB.z); RB.G.rotation.y = RB.ry;
  RB.S.userData.led.material.color.set(wach ? TOPF.maigruen : TOPF.kohle);
  if (o.k === 'maeher') { T.licht.material.color.set(!wach ? TOPF.kohle : RB.st === 'maeht' ? TOPF.maigruen : TOPF.ocker); return; }
  const zu = !wach || t % 4600 < 150; T.augen.forEach((m) => { m.scale.y = zu ? 0.15 : RB.st === 'gruss' ? 0.55 : 1; }); T.kopf.rotation.x = wach ? 0 : 0.32; T.mund.visible = wach; if (wach && !RB.path.length && !REDUCE) T.kopf.rotation.y = 0.35 * Math.sin(t / 2300); else T.kopf.rotation.y = 0;
  const E = ownPicks().filter((p) => p.y === st.year && p.d === d); T.korb.forEach((m, i) => { const p = E[Math.floor(i * E.length / T.korb.length)]; m.visible = !!p && i < E.length * 2; if (m.visible) m.material.color.set(COL[p.k] || TOPF.terrakotta); });
};
// Platz für die Katze: nur auf dem wachen Helfer
const roboSitz = () => { const o = roboVon('helfer'); return o && RB.G && RB.G.visible && isCozy() && roboWach(Math.floor(st.day)) ? [RB.x, RB.z] : null; };
