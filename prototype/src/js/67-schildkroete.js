// ---------- Landschildkröte: eigenes Haustier in Ligurien (Etappe F4, R2-2.2) ----------
// Art, Name und Panzerfarben stehen in 16-haustiere.js. Nur Bild, keine Wirkung im Modell. Griechische Landschildkröte (Testudo hermanni):
// Sie lebt in Ligurien wild und im Garten, läuft etwa 8 cm in der Sekunde, sonnt sich vormittags und schläft von November bis März eingegraben.
const TORTWACH = [75, 315]; // Tage im Jahr, an denen sie wach ist
const drawTort = (g, o, pose, f) => {
  const [pz, dk, hell] = HAUSC.schildPanzer[o.panzer] || HAUSC.schildPanzer.oliv, h = HAUSC.schildHaut, hd = HAUSC.schildHautDunkel, zu = pose === 'sleep', geh = pose === 'walk' ? [0, 3, 0, -3][f % 4] : 0, y = zu ? 4 : 0;
  if (!zu) { fE(g, 27, 79, 7, 3, hd, 0.3); [[38, geh], [82, -geh]].forEach(([x, a]) => { fE(g, x + a + 7, 82, 6.5, 7, hd); }); [[33, -geh], [77, geh]].forEach(([x, a]) => { fE(g, x + a, 83, 7.5, 7.5, h); fE(g, x + a + 2, 89, 6.5, 2.6, hd); }); }
  // Kopf: gestreckt beim Gehen und Fressen, sonst halb eingezogen
  if (!zu) {
    const kx = pose === 'eat' ? 107 : pose === 'walk' ? 106 : 102, ky = pose === 'eat' ? 80 + (f % 2) * 3 : 66;
    fL(g, h, 11.5, [[88, 76], [kx - 5, ky + 2]]);
    fE(g, kx, ky, 9.8, 7.6, h);
    fE(g, kx + 5.2, ky + 2.4, 4.6, 3.6, hell);
    if (pose === 'blink') fL(g, HAUSC.hundTinte, 1.5, [[kx, ky - 1.5], [kx + 4, ky - 1.5]]);
    else { fE(g, kx + 2.4, ky - 1.8, 2.0, 2.3, HAUSC.hundTinte); fE(g, kx + 3.1, ky - 2.6, 0.8, 0.8, hell); }
  }
  // Panzer: hohe Kuppel mit gestuften sechseckigen Platten und warmem Lichtsaum
  g.fillStyle = pz; g.beginPath(); g.moveTo(20, 80 + y); g.bezierCurveTo(22, 36 + y, 48, 32 + y, 59, 32 + y); g.bezierCurveTo(74, 32 + y, 95, 40 + y, 96, 80 + y); g.closePath(); g.fill();
  [
    [[45, 40], [70, 40], [76, 56], [58, 63], [39, 56]],
    [[33, 47], [36, 57], [31, 72], [24, 72], [27, 57]],
    [[82, 46], [89, 58], [92, 72], [85, 72], [79, 57]],
    [[39, 62], [56, 68], [55, 74], [35, 74]],
    [[61, 68], [77, 62], [81, 74], [61, 74]]
  ].forEach((p, idx) => {
    fP(g, dk, p.map(([a, b]) => [a, b + y]));
    if (idx === 0) fP(g, pz, [[49, 44 + y], [66, 44 + y], [70, 54 + y], [58, 59 + y], [45, 54 + y]]);
  });
  fL(g, hell, 1.8, [[47, 42 + y], [68, 42 + y]]);
  fL(g, hell, 1.4, [[42, 65 + y], [54, 69 + y]]);
  fL(g, hell, 1.4, [[63, 69 + y], [75, 65 + y]]);
  g.fillStyle = hell; g.beginPath(); g.moveTo(17, 77 + y); g.lineTo(99, 77 + y); g.quadraticCurveTo(98, 85 + y, 90, 85 + y); g.lineTo(26, 85 + y); g.quadraticCurveTo(18, 85 + y, 17, 77 + y); g.closePath(); g.fill();
  [30, 42, 54, 66, 78, 89].forEach((x) => fL(g, dk, 1.4, [[x, 78 + y], [x - 1, 84 + y]]));
  if (zu) fE(g, 94, 80 + y, 6, 4.2, hd); // eingezogener Kopf im Schatten
};
PETSP.schildkroete.draw = (g, p) => drawTort(g, p, 'sit', 0);
const TORTT = {};
const tortTex = (o, pose, f) => { const k = o.panzer + pose + f; return TORTT[k] || (TORTT[k] = hiTex(128, 96, (g) => drawTort(g, o, pose, f))); };
const TORT = { m: mkFlat(0.3, 0.225), x: 0, z: 0, st: 'sit', path: [], walk: 0, t0: 0, next: 0, heartT: 0 };
const ownTort = () => (GARD.pets || []).find((p) => p.sp === 'schildkroete') || null;
const tortWach = (d) => dI(d) >= TORTWACH[0] && dI(d) <= TORTWACH[1];
const animTort = (t, dt) => {
  const o = ownTort(), T = TORT, d = Math.floor(st.day);
  if (!o || !tierDa() || !tortWach(d)) { T.m.visible = false; return; }
  if (!T.m.visible) { const q = nearestFree(LAWN.x + LAWN.w * 0.12, LAWN.z + LAWN.d * 0.1); [T.x, T.z] = q >= 0 ? gPos(q) : [LAWN.x, LAWN.z]; T.path = []; T.st = 'sit'; T.next = t + 2500; }
  let pose = 'sit', f = 0;
  if (st.speed >= 0.9 || czSkip) { T.path = []; T.st = 'sit'; }
  else if (T.st === 'go') { if (!pcatStep(T, dt, 0.08)) { T.st = Math.random() < 0.6 ? 'eat' : 'sit'; T.t0 = t; T.next = t + 9000 + Math.random() * 9000; } pose = 'walk'; f = Math.floor(T.walk / 0.018) % 4; }
  else {
    if (T.st === 'pet' && t > T.heartT) { T.heartT = t + 900; popAt(T.x, 0.24, T.z, heartSm); }
    if (T.st === 'eat' || T.st === 'pet') { pose = 'eat'; f = Math.floor(t / 420) % 2; if (t - T.t0 > 4200) T.st = 'sit'; } else if (wxNow.rain > 0) pose = 'sleep'; else if (t % 5200 < 170) pose = 'blink';
    if (t > T.next && T.st === 'sit' && !(wxNow.rain > 0)) { const a = Math.random() * 6.28, r = 0.5 + Math.random() * 0.9; T.next = t + 8000; if (pcatGo(T, T.x + Math.cos(a) * r, T.z + Math.sin(a) * r) && T.path.length) T.st = 'go'; }
  }
  showFlat(T.m, T.x, terraceY(T.x, T.z) + 0.004, T.z, tortTex(o, pose, f));
};
const petTort = (salat) => {
  const T = TORT, o = ownTort(); if (!o) return;
  if (isCozy() && chr.visible) { const dx = FIG.x - T.x, dz = FIG.z - T.z, L = Math.hypot(dx, dz) || 1; walkTo(T.x + dx / L * 0.4, T.z + dz / L * 0.4); FIG.look = { x: T.x, z: T.z }; FIG.queue = { pose: 'kneel', line: sayV('pet_own', o.n), fx: salat ? null : heartSm }; }
  T.path = []; T.st = salat ? 'eat' : 'pet'; T.t0 = performance.now() + 1500; T.heartT = 0;
};
