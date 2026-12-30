// ---------- Wilde Gäste: Wildschwein, Kaninchen, Japanmakak (Regionsfeld wild, Etappen F5 und V) ----------
// Wann es kommt und was es umgräbt, steht in 41-schaeden.js (boarVisits). Hier: die Spuren (zwei Wochen sichtbar), das Tier selbst und der Zaun. Eine Art braucht eine Zeichnung in WILDBILD.
const BOARC = { fell: STYLE.topf.dunkelholz, borste: STYLE.topf.kohle, bauch: STYLE.topf.holz, schnauze: STYLE.topf.bronze, hauer: STYLE.topf.papier };
const drawBoar = (g, p, f) => { // 128 × 96, Blick nach rechts
  const C = BOARC, s = p === 'walk' ? [0, 5, 0, -5][f] : 0, wuehl = p === 'dig', dy = wuehl ? 9 + f * 3 : 0;
  [[38, -s], [48, s], [82, s], [91, -s]].forEach(([x, o], i) => fL(g, i % 2 ? C.fell : C.borste, 7, [[x, 66], [x + o, 90]]));
  fL(g, C.borste, 3, [[25, 47], [17, 55], [19, 63]]);
  fE(g, 60, 53, 37, 22, C.fell); fE(g, 82, 48, 21, 22, C.fell); fE(g, 58, 64, 27, 9, C.bauch);
  fP(g, C.borste, [[34, 36], [44, 28], [52, 32], [62, 25], [70, 29], [80, 22], [88, 28], [96, 33], [70, 38], [44, 40]]); // Borstenkamm
  g.save(); g.translate(0, dy); fP(g, C.fell, [[90, 34], [104, 42], [121, 56], [121, 65], [104, 66], [88, 64]]); fE(g, 121, 60.5, 3.4, 5.4, C.schnauze); fL(g, C.hauer, 2.6, [[111, 64], [113, 57]]);
  fE(g, 103, 48, 2.2, 2.4, C.borste); fP(g, C.borste, [[88, 38], [90, 21], [99, 36]]); g.restore();
};
// Kaninchen: läuft in Sprüngen (gestreckt, geduckt), knabbert aufrecht
const KANC = { fell: STYLE.topf.schiefer, dunkel: STYLE.topf.bronze, bauch: STYLE.topf.papier, ohr: STYLE.topf.altrosa, auge: STYLE.topf.tinte, blatt: STYLE.topf.maigruen };
const drawKaninchen = (g, p, f) => {
  const C = KANC, sprung = p === 'walk' && f % 2, friss = p === 'dig', y = sprung ? -7 : 0, l = sprung ? 6 : 0;
  g.save(); g.translate(0, y);
  fE(g, 34 - l, 70, 7, 6.5, C.bauch); // Blume
  fE(g, 57, 66, 27 + l, 19 - l / 2, C.fell); fE(g, 48 - l, 71, 17, 16, C.fell); fE(g, 62, 77, 18, 7, C.bauch);
  if (sprung) { fL(g, C.fell, 8, [[44, 80], [26, 90]]); fL(g, C.fell, 6, [[78, 76], [96, 86]]); } else { fE(g, 50, 87, 14, 4.5, C.fell); fL(g, C.fell, 6.5, [[78, 74], [80, 89]]); }
  const hx = 88 + l, hy = friss ? 60 + f * 3 : 54;
  fP(g, C.fell, [[hx - 9, hy - 6], [hx - 17, hy - 36], [hx - 9, hy - 38], [hx - 1, hy - 9]]); fP(g, C.dunkel, [[hx - 4, hy - 8], [hx - 5, hy - 39], [hx + 3, hy - 38], [hx + 5, hy - 7]]); fP(g, C.ohr, [[hx - 1, hy - 10], [hx - 2, hy - 33], [hx + 1, hy - 33], [hx + 3, hy - 9]]);
  fE(g, hx, hy, 14, 11.5, C.fell); fE(g, hx + 9, hy + 4, 6, 5, C.bauch); fE(g, hx + 14, hy + 1, 2, 1.7, C.ohr); fE(g, hx + 3, hy - 3, 2.4, 2.6, C.auge); fE(g, hx + 3.8, hy - 3.8, 0.8, 0.8, C.bauch);
  if (friss) { fL(g, C.blatt, 2.6, [[hx + 13, hy + 6], [hx + 22, hy + 11]]); fE(g, hx + 24, hy + 12, 6, 3.4, C.blatt, 0.5); }
  g.restore();
};
// Japanmakak: geht auf allen vieren, sitzt zum Fressen mit einer Frucht in der Hand; rotes Gesicht, kurzer Schwanz
const SARUC = { fell: STYLE.topf.bronze, dunkel: STYLE.topf.holz, hell: STYLE.topf.sand, haut: STYLE.topf.altrosa, auge: STYLE.topf.tinte, frucht: STYLE.topf.terrakotta };
const drawSaru = (g, p, f) => {
  const C = SARUC, sitzt = p === 'dig', s = sitzt ? 0 : [0, 6, 0, -6][f], kopf = (x, y) => { fE(g, x, y, 16, 15.5, C.fell); fE(g, x - 6, y + 2, 4, 4.5, C.haut); fE(g, x + 5, y + 2.5, 10, 10.5, C.haut); fE(g, x + 9, y + 7.5, 6, 4.5, C.hell); [[2.5, 0], [10, 0]].forEach(([a, b]) => fE(g, x + a, y + b, 1.9, 2.1, C.auge)); fL(g, C.dunkel, 1.8, [[x - 1, y - 4], [x + 13, y - 4]]); };
  if (sitzt) {
    fE(g, 42, 86, 5, 4, C.dunkel); fE(g, 58, 68, 20, 25, C.fell); fE(g, 65, 70, 11, 17, C.hell); fE(g, 60, 86, 20, 8, C.fell); fE(g, 80, 91, 8, 3.6, C.haut);
    fL(g, C.dunkel, 8, [[52, 58], [60, 72], [78, 62 - f * 4]]); fE(g, 81, 60 - f * 4, 4.5, 4.5, C.haut); fE(g, 87, 56 - f * 4, 7, 6.6, C.frucht); kopf(65, 38);
  } else {
    [[40, -s], [50, s], [78, s], [87, -s]].forEach(([x, o], i) => { fL(g, i % 2 ? C.fell : C.dunkel, 8.5, [[x, 64], [x + o, 88]]); fE(g, x + o + 2, 90, 6, 3.2, C.haut); });
    fL(g, C.dunkel, 5, [[30, 52], [22, 46]]); fE(g, 60, 55, 33, 17, C.fell); fE(g, 60, 64, 24, 7, C.hell); kopf(97, 42);
  }
};
// Maus: klein, huscht dicht am Boden, knabbert aufrecht
const drawMaus = (g, p, f) => {
  const F = STYLE.topf, frisst = p === 'dig', y = frisst ? f * 2 : 0, l = p === 'walk' && f % 2 ? 4 : 0;
  g.strokeStyle = F.altrosa; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 84); g.quadraticCurveTo(14, 90 - l, 6, 74 + l); g.stroke();
  [[46, -l], [82, l]].forEach(([x, o]) => fL(g, F.altrosa, 4, [[x, 84], [x + o + 4, 91]]));
  fE(g, 58, 74, 27 + l, 16, F.bronze); fE(g, 60, 82, 20, 8, F.sand); fE(g, 88, 70 + y, 14, 11, F.bronze); fP(g, F.bronze, [[94, 62 + y], [110, 73 + y], [94, 80 + y]]);
  fE(g, 80, 58 + y, 8, 8.5, F.bronze); fE(g, 81, 58.5 + y, 5, 5.6, F.altrosa); fE(g, 94, 68 + y, 2.2, 2.4, F.tinte); fE(g, 110, 73 + y, 2.2, 2, F.altrosa);
  if (frisst) { fL(g, F.altrosa, 3, [[92, 82], [106, 80 + y]]); fE(g, 111, 80 + y, 5.5, 5, F.zinnober); }
};
// w, h: Bildgröße in m; v: Gang beim Kommen und Gehen; hupf: Sprunghöhe
const WILDBILD = { cinghiale: { z: drawBoar, w: 1.15, h: 0.86, v: 0.9 }, kaninchen: { z: drawKaninchen, w: 0.5, h: 0.375, v: 1.15, hupf: 0.06 }, saru: { z: drawSaru, w: 0.86, h: 0.645, v: 1, trupp: [[-0.62, 0.3, 0.8], [0.5, 0.42, 0.62]] }, maus: { z: drawMaus, w: 0.24, h: 0.18, v: 1.5 } }; // trupp: weitere Tiere [dx, dz, Größe]
const wildBild = () => WILDBILD[REG.wild && REG.wild.k] || WILDBILD.cinghiale;
const BOAR = { m: mkFlat(wildBild().w, wildBild().h), x: 0, z: 0, st: 'off', path: [], walk: 0, t0: 0, key: '', v: null, tex: {} };
BOAR.trupp = (wildBild().trupp || []).map(([x, z, g]) => ({ m: mkFlat(wildBild().w * g, wildBild().h * g), x, z })); const truppWeg = () => BOAR.trupp.forEach((q) => { q.m.visible = false; });
const boarTex = (p, f) => BOAR.tex[p + f] || (BOAR.tex[p + f] = hiTex(128, 96, (g) => wildBild().z(g, p, f)));
const boarG = new THREE.Group(); scene.add(boarG);
const wuehlM = lam(STYLE.topf.dunkelholz), wuehlL = lam(STYLE.topf.holz), restL = lam(STYLE.topf.maigruen);
const updBoar = (d) => {
  const ds = SIM && SIM.boar ? SIM.boar.flatMap((v) => (v.d <= d && d - v.d < 14 ? v.dig : [])) : [], key = ds.map((e) => e.k + ':' + e.d).join() + st.roots; if (key === BOAR.key) return; BOAR.key = key;
  boarG.children.slice().forEach((m) => { boarG.remove(m); m.geometry.dispose(); }); if (st.roots) return;
  if (wildArt() && wildArt().mag) { // Kaninchen und Makaken: angefressene Blattreste und Krümel, kein Loch
    ds.forEach((e) => { const c = cells[e.k]; if (!c) return; for (let i = 0; i < (e.s > 0.3 ? 7 : 3); i++) { const a = i * 2.4 + e.k, r = 0.05 + 0.02 * i, blatt = i % 3 === 0, m = new THREE.Mesh(blatt ? new THREE.CircleGeometry(0.035, 5) : new THREE.SphereGeometry(0.012, 5, 4), blatt ? restL : wuehlM); if (blatt) m.rotation.set(-Math.PI / 2, 0, a); m.position.set(c.x + Math.cos(a) * r, c.h + (blatt ? 0.014 : 0.01), c.z + Math.sin(a) * r); boarG.add(m); } }); return; }
  ds.forEach((e) => { const c = cells[e.k]; if (!c) return; const r = e.s > 0.4 ? 0.15 : 0.1, h = new THREE.Mesh(new THREE.CircleGeometry(r, 9), wuehlM); h.rotation.x = -Math.PI / 2; h.position.set(c.x, c.h + 0.007, c.z); boarG.add(h);
    for (let i = 0; i < 5; i++) { const a = i * 1.31 + e.k, m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.03 + 0.012 * (i % 3), 0), i % 2 ? wuehlM : wuehlL); m.position.set(c.x + Math.cos(a) * r * 1.15, c.h + 0.012, c.z + Math.sin(a) * r * 1.15); m.rotation.set(a, i, 0); boarG.add(m); } });
};
// Auftritt am Tag des Besuchs: kommt vom Südrand, wühlt und trottet wieder davon. Am Zaun oder vor dem Hund dreht es um.
const animBoar = (t, dt) => {
  const d = Math.floor(st.day), v = SIM && SIM.boar ? SIM.boar.find((q) => q.d === d) || winterGast(d) : null, B = BOAR, id = v ? st.year * 400 + d : 0;
  if (!v || st.roots || !isCozy() || st.speed >= 0.9) { B.st = 'off'; B.m.visible = false; truppWeg(); return; }
  if (B.st === 'off' && B.v !== id) {
    const baum = !v.ab && GARD.trees.find((q) => TSIM[q.id] && TSIM[q.id].affe.some((a) => a.d === d)), c = v.schnee ? (() => { const b = BEDS[d % BEDS.length]; return b && { x: b.x, z: b.z + b.d / 2 + 0.25 }; })() : baum ? { x: baum.x + 0.45, z: baum.z + 0.2 } : v.dig[0] && cells[v.dig[0].k]; if (!c && !v.ab) { B.v = id; return; }
    B.v = id; const sx = c ? c.x : LAWN.x + LAWN.w * 0.2; B.x = sx; B.z = LAWN.z + LAWN.d / 2 - 0.1;
    if (v.ab) { B.z += 1; B.st = 'steh'; } else { pcatGo(B, c.x, c.z + 0.2); B.st = 'hin'; }
    B.t0 = t; if (!v.schnee && t > sayUntil && !dlg.open) say(sayV(v.ab ? 'boar_weg' : 'boar_schaden'), 3600);
  }
  if (B.st === 'off') { B.m.visible = false; truppWeg(); return; }
  if (v.schnee && ['hin', 'dig'].includes(B.st) && wirfBall(t)) { B.st = 'flieh'; B.t0 = t; }
  let p = 'walk', f = Math.floor(B.walk / 0.09) % 4;
  if (B.st === 'hin') { if (!pcatStep(B, dt, wildBild().v)) { B.st = 'dig'; B.t0 = t; } }
  else if (B.st === 'dig') { p = 'dig'; f = REDUCE ? 0 : Math.floor(t / 260) % 2; if (t - B.t0 > 6000) { pcatGo(B, B.x, LAWN.z + LAWN.d / 2 - 0.1); B.st = 'weg'; } }
  else if (B.st === 'steh') { p = 'dig'; f = 0; if (t - B.t0 > 3500) { B.st = 'flieh'; B.t0 = t; } }
  else if (B.st === 'flieh') { B.x += dt * 1.8; B.walk += dt * 1.8; faceTo(B.m, 1, 0); if (t - B.t0 > 2600) { B.st = 'off'; B.m.visible = false; truppWeg(); return; } }
  else if (!pcatStep(B, dt, wildBild().v * 1.2)) { B.st = 'off'; B.m.visible = false; truppWeg(); return; }
  showFlat(B.m, B.x, terraceY(B.x, B.z) + 0.004 + (wildBild().hupf && p === 'walk' && f % 2 ? wildBild().hupf : 0), B.z, boarTex(p, f));
  B.trupp.forEach((q, i) => { q.m.userData.face = i && p === 'dig' ? -(B.m.userData.face || 1) : B.m.userData.face; showFlat(q.m, B.x + q.x, terraceY(B.x + q.x, B.z + q.z) + 0.004, B.z + q.z, boarTex(p, p === 'dig' ? (f + i + 1) % 2 : (f + i + 1) % 4)); });
};
// Zaun an den offenen Seiten, im Norden steht Haus oder Mauer. Wildschwein: Kastanienpfosten mit drei Drähten, der unterste dicht am Boden.
// Kaninchen: niedriges, engmaschiges Drahtgeflecht. Makaken: hohe Pfosten mit fünf Stromlitzen und gelben Isolatoren.
const ZAUNART = kat('ZAUNART', { cinghiale: { h: 0.95, d: [0.12, 0.42, 0.78] }, kaninchen: { h: 0.62, d: [0.05, 0.6], netz: true }, saru: { h: 1.35, d: [0.15, 0.4, 0.68, 0.98, 1.28], iso: true }, maus: { h: 0.3, d: [0.03, 0.28], netz: true } });
const zaunNetz = (L, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(L, h), zaunNetzM), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 0.24, uv.getY(i) * h / 0.24); return m; };
const zaunNetzM = new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = STYLE.topf.schiefer; g.lineWidth = 3; for (let i = 0; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), transparent: true, side: THREE.DoubleSide, depthWrite: false });
const zaunG = new THREE.Group(); scene.add(zaunG); let zaunK = '';
const zaunTick = () => {
  const bachRand = !!(GEL.bach && !(typeof landFertig === 'function' && landFertig()) && (GARD.ost || OST0) < 2);
  const key = GARD.zaun ? [LAWN.w, LAWN.d, st.roots, t3Tiefe(), bachRand ? 1 : 0, brueckeDa() ? 1 : 0, GARD.ost || 0].join() : ''; if (key === zaunK) return; zaunK = key; zaunG.children.slice().forEach((m) => { zaunG.remove(m); m.geometry.dispose(); }); if (!key || st.roots) return;
  const tr = terrasse(), x0 = LAWN.x - LAWN.w / 2 - 0.12, x1 = bachRand ? bachMitte() - BACHZ : LAWN.x + LAWN.w / 2 + 0.12, z0 = LAWN.z - LAWN.d / 2, z1 = GEL.hof ? hofZ() - 0.14 : LAWN.z + LAWN.d / 2 + 0.12, Z = ZAUNART[REG.wild && REG.wild.k] || ZAUNART.cinghiale, H = Z.h, iso = lam(STYLE.topf.ocker), holz = lam(STYLE.topf.holz), draht = lam(STYLE.topf.schiefer);
  const strecke = (ax, az, bx, bz, y) => { const L = Math.hypot(bx - ax, bz - az); if (L < 0.25) return; const n = Math.max(1, Math.round(L / 1.6)), a = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i <= n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, H + 0.1, 6), holz); m.position.set(ax + (bx - ax) * i / n, y + H / 2 - 0.05, az + (bz - az) * i / n); m.castShadow = true; zaunG.add(m);
      if (Z.iso) Z.d.forEach((h) => { const q = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.07), iso); q.position.set(m.position.x, y + h, m.position.z); zaunG.add(q); }); }
    if (Z.netz) { const m = zaunNetz(L, H); m.position.set((ax + bx) / 2, y + H / 2, (az + bz) / 2); m.rotation.y = a + Math.PI / 2; zaunG.add(m); }
    Z.d.forEach((h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, L), draht); m.position.set((ax + bx) / 2, y + h, (az + bz) / 2); m.rotation.y = a; zaunG.add(m); }); };
  const ostLuecke = (x, a, _x, b, y) => { if (bachRand && brueckeDa()) { const bz = wegZ(); if (bz > a + 0.2 && bz < b - 0.2) { strecke(x, a, x, bz - BRUECKE, y); strecke(x, bz + BRUECKE, x, b, y); return; } } strecke(x, a, x, b, y); };
  [x0, x1].forEach((x) => { const fn = x === x1 ? ostLuecke : strecke; if (tr) { if (tr.t3) fn(x, z0, x, tr.z0, tr.ty3); fn(x, tr.z0, x, tr.zEdge, tr.ty); fn(x, tr.zEdge, x, z1, 0); } else fn(x, z0, x, z1, 0); }); strecke(x0, z1, x1, z1, 0);
};
