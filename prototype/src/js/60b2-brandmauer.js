// ---------- Bild der Brandmauern (MAUERART brand, Schatten: 29s-strasse.js) ----------
// Sie stehen außen am Rand. Liegt eine zwischen Kamera und Garten, bleibt nur ihr Sockel stehen, damit der Blick frei ist.
const BRANDS = {}; // Seite -> Gruppe
const ziegelBild = (() => { let T = null; return () => {
  if (T) return T; const c = document.createElement('canvas'), W = 512, H = 512, g0 = [c.width = W, c.height = H], g = c.getContext('2d'), r = zufall(91), F = [TOPF.terrakotta, TOPF.holz, TOPF.terrakotta, TOPF.bronze];
  g.fillStyle = TOPF.holz; g.fillRect(0, 0, g0[0], g0[1]); g.globalAlpha = 0.5; g.fillStyle = TOPF.terrakotta; g.fillRect(0, 0, W, H);
  const rh = H / 24, bw = W / 10; for (let y = 0; y < 24; y++) for (let x = -1; x < 11; x++) { const n = r(); g.globalAlpha = 0.16 + 0.22 * n; g.fillStyle = F[Math.floor(r() * 4)]; g.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 1.5, y * rh + 1.5, bw - 3, rh - 3); }
  g.globalAlpha = 1; T = new THREE.CanvasTexture(c); T.wrapS = T.wrapT = THREE.RepeatWrapping; return T; }; })();
const ziegelM = (l, h) => { const t = ziegelBild().clone(); t.needsUpdate = true; t.repeat.set(l / 2.4, h / 2); return new THREE.MeshLambertMaterial({ map: t }); };
const brandmauer = (s) => {
  const L = GARD.lawn, quer = s !== 'N', l = quer ? L.d + 0.5 : L.w + 1.1, H = BRANDH, d = 0.5, G = new THREE.Group(), Z = new THREE.Group(), T = bauTeile(Z);
  // Koordinaten der Gruppe: x längs, +z zum Garten
  G.position.set(quer ? (s === 'W' ? -1 : 1) * (L.w / 2 + 0.05 + d / 2) : 0, 0, quer ? -0.2 + 0.25 : -0.2 - L.d / 2 - 0.05 - d / 2); G.rotation.y = { N: 0, W: Math.PI / 2, O: -Math.PI / 2 }[s];
  const seite = lam(TOPF.holz), wand = new THREE.Mesh(new THREE.BoxGeometry(l, H + 0.46, d), [ziegelM(d, H), ziegelM(d, H), seite, seite, ziegelM(l, H), seite]); wand.position.y = H / 2 - 0.23; wand.receiveShadow = true; G.add(wand);
  const krone = new THREE.Mesh(new THREE.BoxGeometry(l + 0.06, 0.12, d + 0.14), lam(TOPF.schiefer)); krone.position.y = H + 0.06; G.add(krone, Z); G.userData.zier = Z;
  // heller Putzrest vom abgerissenen Haus: Abdruck der Decken und ein zugemauertes Fenster je Feld
  const f = d / 2 + 0.012; [1.25, 2.55].forEach((y) => T.kasten(l * 0.98, 0.09, 0.03, TOPF.lehm, 0, y, f));
  const n = Math.max(2, Math.round(l / 3.4)); for (let i = 0; i < n; i++) { const x = -l / 2 + l * (i + 0.5) / n, hoch = s === 'N' ? 1.62 : 1.7; T.kasten(0.86, 0.1, 0.12, TOPF.lehm, x, hoch, f + 0.03); T.kasten(0.7, 0.72, 0.02, i % 2 ? TOPF.schiefer : TOPF.holz, x, hoch + 0.42, f); T.kasten(0.86, 0.1, 0.06, TOPF.lehm, x, hoch + 0.82, f + 0.01); }
  if (s === 'N') feuerleiter(T, l * 0.27, f);
  T.fertig(); BRANDS[s] = G; gelG.add(G);
};
// Feuerleiter: zwei Absätze mit Geländer, dazwischen eine schräge Leiter
const feuerleiter = (T, x, z) => {
  const c = TOPF.tinte, w = 1.7, t = 0.55; [1.42, 2.72].forEach((y) => { T.kasten(w, 0.04, t, c, x, y, z + t / 2); [-w / 2, 0, w / 2].forEach((a) => T.kasten(0.03, 0.5, 0.03, c, x + a, y + 0.25, z + t)); T.kasten(w, 0.03, 0.03, c, x, y + 0.5, z + t); T.kasten(w, 0.02, 0.02, c, x, y + 0.27, z + t); [-w / 2, w / 2].forEach((a) => T.kasten(0.03, 0.03, t, c, x + a, y + 0.5, z + t / 2)); });
  [-0.12, 0.12].forEach((o) => { T.stab([x - 0.5, 1.44, z + 0.3 + o], [x + 0.45, 2.72, z + 0.3 + o], 0.016, c, 5); T.stab([x - 0.6 + o, 0.62, z + t], [x - 0.6 + o, 1.44, z + t], 0.016, c, 5); }); for (let i = 1; i < 7; i++) T.kasten(0.12, 0.018, 0.24, c, x - 0.5 + 0.95 * i / 7, 1.44 + 1.28 * i / 7, z + 0.3);
  for (let i = 0; i < 4; i++) T.kasten(0.24, 0.018, 0.02, c, x - 0.6, 0.7 + i * 0.2, z + t);
};
const brandTick = () => { const cd = camDir(st.az, st.el); Object.entries(BRANDS).forEach(([s, G]) => { const v = HNORM[s][0] * cd.x + HNORM[s][1] * cd.z > 0.05; const y = v ? 0.09 : 1; if (G.scale.y !== y) { G.scale.y = y; G.userData.zier.visible = !v; } }); };
