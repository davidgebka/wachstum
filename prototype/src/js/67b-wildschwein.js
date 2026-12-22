// ---------- Wildschwein (Regionsfeld wild, Etappe F5) ----------
// Wann es kommt und was es umgräbt, steht in 41-schaeden.js (boarVisits). Hier: die Wühlstellen (zwei Wochen sichtbar), das Tier selbst und der Zaun.
const BOARC = { fell: STYLE.topf.dunkelholz, borste: STYLE.topf.kohle, bauch: STYLE.topf.holz, schnauze: STYLE.topf.bronze, hauer: STYLE.topf.papier };
const BOAR = { m: mkFlat(1.15, 0.86), x: 0, z: 0, st: 'off', path: [], walk: 0, t0: 0, key: '', v: null, tex: {} };
const drawBoar = (g, p, f) => { // 128 × 96, Blick nach rechts
  const C = BOARC, s = p === 'walk' ? [0, 5, 0, -5][f] : 0, wuehl = p === 'dig', dy = wuehl ? 9 + f * 3 : 0;
  [[38, -s], [48, s], [82, s], [91, -s]].forEach(([x, o], i) => fL(g, i % 2 ? C.fell : C.borste, 7, [[x, 66], [x + o, 90]]));
  fL(g, C.borste, 3, [[25, 47], [17, 55], [19, 63]]);
  fE(g, 60, 53, 37, 22, C.fell); fE(g, 82, 48, 21, 22, C.fell); fE(g, 58, 64, 27, 9, C.bauch);
  fP(g, C.borste, [[34, 36], [44, 28], [52, 32], [62, 25], [70, 29], [80, 22], [88, 28], [96, 33], [70, 38], [44, 40]]); // Borstenkamm
  g.save(); g.translate(0, dy); fP(g, C.fell, [[90, 34], [104, 42], [121, 56], [121, 65], [104, 66], [88, 64]]); fE(g, 121, 60.5, 3.4, 5.4, C.schnauze); fL(g, C.hauer, 2.6, [[111, 64], [113, 57]]);
  fE(g, 103, 48, 2.2, 2.4, C.borste); fP(g, C.borste, [[88, 38], [90, 21], [99, 36]]); g.restore();
};
const boarTex = (p, f) => BOAR.tex[p + f] || (BOAR.tex[p + f] = hiTex(128, 96, (g) => drawBoar(g, p, f)));
const boarG = new THREE.Group(); scene.add(boarG);
const wuehlM = lam(STYLE.topf.dunkelholz), wuehlL = lam(STYLE.topf.holz);
const updBoar = (d) => {
  const ds = SIM && SIM.boar ? SIM.boar.flatMap((v) => (v.d <= d && d - v.d < 14 ? v.dig : [])) : [], key = ds.map((e) => e.k + ':' + e.d).join() + st.roots; if (key === BOAR.key) return; BOAR.key = key;
  boarG.children.slice().forEach((m) => { boarG.remove(m); m.geometry.dispose(); }); if (st.roots) return;
  ds.forEach((e) => { const c = cells[e.k]; if (!c) return; const r = e.s > 0.4 ? 0.15 : 0.1, h = new THREE.Mesh(new THREE.CircleGeometry(r, 9), wuehlM); h.rotation.x = -Math.PI / 2; h.position.set(c.x, c.b.h + 0.007, c.z); boarG.add(h);
    for (let i = 0; i < 5; i++) { const a = i * 1.31 + e.k, m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.03 + 0.012 * (i % 3), 0), i % 2 ? wuehlM : wuehlL); m.position.set(c.x + Math.cos(a) * r * 1.15, c.b.h + 0.012, c.z + Math.sin(a) * r * 1.15); m.rotation.set(a, i, 0); boarG.add(m); } });
};
// Auftritt am Tag des Besuchs: kommt vom Südrand, wühlt und trottet wieder davon. Am Zaun oder vor dem Hund dreht es um.
const animBoar = (t, dt) => {
  const d = Math.floor(st.day), v = SIM && SIM.boar ? SIM.boar.find((q) => q.d === d) : null, B = BOAR, id = v ? st.year * 400 + d : 0;
  if (!v || st.roots || !isCozy() || st.speed >= 0.9) { B.st = 'off'; B.m.visible = false; return; }
  if (B.st === 'off' && B.v !== id) {
    B.v = id; const c = v.dig[0] && cells[v.dig[0].k], sx = c ? c.x : LAWN.x + LAWN.w * 0.2; B.x = sx; B.z = LAWN.z + LAWN.d / 2 - 0.1;
    if (v.ab) { B.z += 1; B.st = 'steh'; } else { pcatGo(B, c.x, c.z + 0.2); B.st = 'hin'; }
    B.t0 = t; if (t > sayUntil && !dlg.open) say(sayV(v.ab ? 'boar_weg' : 'boar_schaden'), 3600);
  }
  if (B.st === 'off') { B.m.visible = false; return; }
  let p = 'walk', f = Math.floor(B.walk / 0.09) % 4;
  if (B.st === 'hin') { if (!pcatStep(B, dt, 0.9)) { B.st = 'dig'; B.t0 = t; } }
  else if (B.st === 'dig') { p = 'dig'; f = REDUCE ? 0 : Math.floor(t / 260) % 2; if (t - B.t0 > 6000) { pcatGo(B, B.x, LAWN.z + LAWN.d / 2 - 0.1); B.st = 'weg'; } }
  else if (B.st === 'steh') { p = 'dig'; f = 0; if (t - B.t0 > 3500) { B.st = 'flieh'; B.t0 = t; } }
  else if (B.st === 'flieh') { B.x += dt * 1.8; B.walk += dt * 1.8; faceTo(B.m, 1, 0); if (t - B.t0 > 2600) { B.st = 'off'; B.m.visible = false; return; } }
  else if (!pcatStep(B, dt, 1.1)) { B.st = 'off'; B.m.visible = false; return; }
  showFlat(B.m, B.x, terraceY(B.x, B.z) + 0.004, B.z, boarTex(p, f));
};
// Zaun: Kastanienpfosten mit drei Drähten an den offenen Seiten, der unterste dicht am Boden. Im Norden steht die Mauer.
const zaunG = new THREE.Group(); scene.add(zaunG); let zaunK = '';
const zaunTick = () => {
  const key = GARD.zaun ? [LAWN.w, LAWN.d, st.roots, t3Tiefe()].join() : ''; if (key === zaunK) return; zaunK = key; zaunG.children.slice().forEach((m) => { zaunG.remove(m); m.geometry.dispose(); }); if (!key || st.roots) return;
  const tr = ligTerrace(), x0 = LAWN.x - LAWN.w / 2 - 0.12, x1 = LAWN.x + LAWN.w / 2 + 0.12, z0 = LAWN.z - LAWN.d / 2, z1 = LAWN.z + LAWN.d / 2 + 0.12, H = 0.95, holz = lam(STYLE.topf.holz), draht = lam(STYLE.topf.schiefer);
  const strecke = (ax, az, bx, bz, y) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.6)), a = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i <= n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, H + 0.1, 6), holz); m.position.set(ax + (bx - ax) * i / n, y + H / 2 - 0.05, az + (bz - az) * i / n); m.castShadow = true; zaunG.add(m); }
    [0.12, 0.42, 0.78].forEach((h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, L), draht); m.position.set((ax + bx) / 2, y + h, (az + bz) / 2); m.rotation.y = a; zaunG.add(m); }); };
  [x0, x1].forEach((x) => { if (tr) { if (tr.t3) strecke(x, z0, x, tr.z0, tr.ty3); strecke(x, tr.z0, x, tr.zEdge, tr.ty); strecke(x, tr.zEdge, x, z1, 0); } else strecke(x, z0, x, z1, 0); }); strecke(x0, z1, x1, z1, 0);
};
