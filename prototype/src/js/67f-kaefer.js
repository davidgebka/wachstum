// ---------- Nashornkäfer im Glaskasten (I15, Japan) ----------
// Kabutomushi sind in Japan seit Langem ein Sommertier der Kinder. Der Käfer lebt nur einen Sommer, die Larven wachsen den Rest des Jahres in feuchter Laub- und Holzerde.
// Der Kasten steht auf der Veranda, ohne Veranda auf einem Hocker am Rasenrand. Nur Bild und Pflege (67e-tierpflege.js), keine Wirkung im Beet.
const KAEFZEIT = [172, 250]; // Tage, an denen der Käfer oben ist (Ende Juni bis Anfang September)
const kaefDa = (d) => dI(d) >= jt(KAEFZEIT[0], 'm') && dI(d) <= jt(KAEFZEIT[1], 'm');
const ownKaef = () => pflegeTier('kaefer');
const kaefOrt = () => { const v = veranda(); if (v) return { x: v.x1 - 0.42, y: v.y, z: v.z0 + 0.62, hock: 0 }; const x = LAWN.x + LAWN.w / 2 - 0.5, z = LAWN.z - LAWN.d / 2 + 0.6; return { x, y: terraceY(x, z), z, hock: 0.34 }; };
const drawKaef = (g, o, f) => { // 128 × 96, Blick nach rechts
  const [c, h] = (KAEFERC[o.panzer] || KAEFERC.rot).map((q) => FT[q]), dk = nDunkel(c, 0.28), b = f % 2 ? 2 : -2;
  [[40, -b], [58, b], [76, -b]].forEach(([x, a]) => fL(g, dk, 4, [[x, 76], [x - 7 + a, 84], [x - 13 + a, 91]])); [[46, b], [64, -b], [82, b]].forEach(([x, a]) => fL(g, dk, 4, [[x, 76], [x + 5 + a, 84], [x + 9 + a, 91]]));
  g.fillStyle = c; g.beginPath(); g.moveTo(16, 76); g.quadraticCurveTo(20, 42, 52, 42); g.quadraticCurveTo(72, 42, 74, 78); g.quadraticCurveTo(44, 88, 16, 76); g.fill(); // Flügeldecken
  g.fillStyle = dk; g.beginPath(); g.moveTo(68, 80); g.quadraticCurveTo(66, 46, 82, 48); g.quadraticCurveTo(96, 54, 94, 78); g.quadraticCurveTo(82, 86, 68, 80); g.fill();
  fL(g, h, 3, [[28, 56], [40, 50], [54, 49]]); fL(g, dk, 1.8, [[20, 74], [46, 78], [72, 76]]);
  fE(g, 98, 74, 8, 7, dk); fL(g, dk, 5, [[102, 70], [114, 56], [116, 40]]); fL(g, dk, 4, [[116, 41], [109, 33]]); fL(g, dk, 4, [[116, 41], [123, 34]]); fL(g, dk, 4, [[86, 52], [94, 42]]); // großes Horn mit Gabel, kleines auf dem Rücken
  fE(g, 101, 73, 1.6, 1.6, FT.papier);
};
PETSP.kaefer.draw = (g, p) => drawKaef(g, p, 0);
const KAEF = { G: null, m: mkFlat(0.2, 0.15), key: '', x: 0, dir: 1, tex: {}, frohBis: 0 };
const kaefGlas = new THREE.MeshLambertMaterial({ color: FT.schieferblau, transparent: true, opacity: 0.16, depthWrite: false });
const kaefBau = (O, d) => {
  const G = new THREE.Group(), T = bauTeile(G), F = FT, B = 0.62, L = 0.36, H = 0.36, y = O.hock, eck = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  if (y) { T.kasten(0.7, 0.03, 0.42, F.holz, 0, y - 0.015, 0); eck.forEach(([a, b]) => T.kasten(0.04, y, 0.04, F.dunkelholz, a * 0.3, y / 2, b * 0.16)); }
  T.kasten(B, 0.02, L, F.dunkelholz, 0, y + 0.01, 0); T.kasten(B - 0.02, 0.12, L - 0.02, F.dunkelholz + '|0.8', 0, y + 0.08, 0); eck.forEach(([a, b]) => T.kasten(0.018, H, 0.018, F.dunkelholz, a * (B / 2 - 0.009), y + H / 2, b * (L / 2 - 0.009)));
  T.kasten(B, 0.018, 0.018, F.dunkelholz, 0, y + H, L / 2 - 0.009); T.kasten(B, 0.018, 0.018, F.dunkelholz, 0, y + H, -L / 2 + 0.009); [-1, 1].forEach((a) => T.kasten(0.018, 0.018, L, F.dunkelholz, a * (B / 2 - 0.009), y + H, 0)); for (let i = 1; i < 8; i++) T.kasten(0.006, 0.006, L, F.schiefer, -B / 2 + i * B / 8, y + H, 0);
  T.stab([-0.24, y + 0.15, -0.08], [0.2, y + 0.27, -0.1], 0.022, F.bronze, 6); [[-0.2, 0.1], [0.18, 0.05], [0.06, -0.05]].forEach(([x, z], i) => { const q = new THREE.IcosahedronGeometry(0.035, 0); q.scale(1.4, 0.2, 1); T.geo(q, i ? F.bronze : F.ocker, x, y + 0.145, z, 0, i); });
  if (kaefDa(d) && d - pflegeZuletzt('kaefer', d) < 3) { const q = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10, 1, false, 0, Math.PI); T.geo(q, F.zinnober, 0.17, y + 0.16, 0.08, 0.4, 0.4); T.geo(new THREE.CylinderGeometry(0.056, 0.056, 0.026, 10, 1, false, 0, Math.PI), F.blattgruen, 0.17, y + 0.157, 0.076, 0.4, 0.4); }
  if (!kaefDa(d)) [[-0.17, 0.06], [0.05, 0.1], [0.19, 0.05]].forEach(([x, h], i) => { const q = new THREE.TorusGeometry(0.03, 0.013, 6, 10, Math.PI * 1.35); T.geo(q, F.papier, x, y + h, L / 2 + 0.002, 0, 0, i * 1.7); T.kasten(0.014, 0.014, 0.012, F.bronze, x + 0.03 * Math.cos(i * 1.7), y + h + 0.03 * Math.sin(i * 1.7), L / 2 + 0.006); }); // Larven an der Scheibe
  T.fertig(); const gl = new THREE.Mesh(new THREE.BoxGeometry(B - 0.01, H - 0.01, L - 0.01), kaefGlas); gl.position.y = y + H / 2; gl.renderOrder = 4; G.add(gl); return G;
};
const kaefZeig = () => { const O = kaefOrt(); KAEF.frohBis = performance.now() + 2600; popAt(O.x, O.y + O.hock + 0.5, O.z, heartSm); if (isCozy()) figDo({ x: O.x + 0.75, z: O.z + 0.1 }, 'kneel', null, heartSm, 'ppflege'); };
const animKaef = (t) => {
  const p = ownKaef(), an = !!p && tierDa(), d = Math.floor(st.day), O = an ? kaefOrt() : null, key = an ? [O.x, O.z, kaefDa(d), d - pflegeZuletzt('kaefer', d) < 3].join('|') : '';
  if (key !== KAEF.key) { KAEF.key = key; if (KAEF.G) { scene.remove(KAEF.G); KAEF.G.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); KAEF.G = null; } if (an) { KAEF.G = kaefBau(O, d); KAEF.G.position.set(O.x, O.y, O.z); scene.add(KAEF.G); } }
  if (!an || !kaefDa(d)) { KAEF.m.visible = false; return; }
  const ruhig = REDUCE || st.speed >= 0.9 || !!czSkip, wach = eveOn || t < KAEF.frohBis, u = ruhig ? 0.6 : (Math.sin(t / (wach ? 2400 : 9000)) + 1) / 2, dir = Math.cos(t / (wach ? 2400 : 9000)) >= 0 ? 1 : -1, f = ruhig || !wach ? 0 : Math.floor(t / 180) % 2, k = p.panzer + f;
  KAEF.m.userData.face = dir; showFlat(KAEF.m, O.x - 0.16 + u * 0.32, O.y + O.hock + 0.14, O.z + 0.07, KAEF.tex[k] || (KAEF.tex[k] = hiTex(128, 96, (g) => drawKaef(g, p, f))));
};
