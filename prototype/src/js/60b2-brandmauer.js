// ---------- Bild der Nachbarhäuser um eine Baulücke (MAUERART brand und rueck, Schatten: 29s-strasse.js) ----------
// brand: Wand, an der früher ein Haus lehnte. Sie hat keine Fenster, dafür die Spuren der alten Zimmer. rueck: Rückseite eines bewohnten Hauses mit
// Fenstern und Feuerleiter. Zwischen zwei Häusern bleibt eine Gasse frei. Liegt eins zwischen Kamera und Garten, bleibt nur sein Sockel stehen.
const BRANDS = {}; // Seite -> Gruppe
const FENS = { L: [], G: null, leiter: null }; // Fenster der Rückseite und Weg der Katze, in Koordinaten der Hausgruppe (67s2-nachbarhaus.js)
const RUECKH = 4.7, FENB = 0.86, FENH = 1.08, STOCK = [1.2, 3]; // Höhe des Hauses, Fenstermaße, Fensterbänke
const ziegelBild = (() => { const TT = {}; return (hell) => {
  const id = hell ? 'h' : 'r'; if (TT[id]) return TT[id]; const c = document.createElement('canvas'), W = 512, H = 512, g = (c.width = W, c.height = H, c.getContext('2d')), r = zufall(hell ? 57 : 91), F = hell ? [TOPF.sand, TOPF.papier, TOPF.lehm, TOPF.sand] : [TOPF.terrakotta, TOPF.holz, TOPF.terrakotta, TOPF.bronze];
  g.fillStyle = hell ? TOPF.sand : TOPF.holz; g.fillRect(0, 0, W, H); if (!hell) { g.globalAlpha = 0.5; g.fillStyle = TOPF.terrakotta; g.fillRect(0, 0, W, H); }
  const rh = H / 24, bw = W / 10; for (let y = 0; y < 24; y++) for (let x = -1; x < 11; x++) { const n = r(); g.globalAlpha = (hell ? 0.25 : 0.16) + 0.22 * n; g.fillStyle = hell && n > 0.93 ? TOPF.terrakotta : F[Math.floor(r() * 4)]; g.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 1.5, y * rh + 1.5, bw - 3, rh - 3); }
  g.globalAlpha = 1; const T = new THREE.CanvasTexture(c); T.wrapS = T.wrapT = THREE.RepeatWrapping; return (TT[id] = T); }; })();
const ziegelM = (l, h, hell) => { const t = ziegelBild(hell).clone(); t.needsUpdate = true; t.repeat.set(l / 2.4, h / 2); return new THREE.MeshLambertMaterial({ map: t }); };
const brandmauer = (s, art) => {
  const L = GARD.lawn, quer = s !== 'N', rueck = art === 'rueck', H = rueck ? RUECKH : BRANDH, d = rueck ? 1 : 0.6, G = new THREE.Group(), Z = new THREE.Group(), T = bauTeile(Z);
  // a, b: Enden längs der Wand in Weltkoordinaten. Die Rückseite hört vor der Gasse auf, die Brandwand läuft an der Gasse entlang nach hinten weiter
  const nW = gasse('W'), nO = gasse('O'), n = Object.values(GEL.mauer || {}).includes('rueck');
  const a = quer ? -0.2 - L.d / 2 - (n ? 1.9 : 0.1) : -L.w / 2 - 0.55 + nW, b = quer ? -0.2 + L.d / 2 + 0.4 : L.w / 2 + 0.55 - nO, l = b - a;
  // Koordinaten der Gruppe: x längs, +z zum Garten
  G.position.set(quer ? (s === 'W' ? -1 : 1) * (L.w / 2 + 0.05 + d / 2) : (a + b) / 2, 0, quer ? (a + b) / 2 : -0.2 - L.d / 2 - 0.05 - d / 2); G.rotation.y = { N: 0, W: Math.PI / 2, O: -Math.PI / 2 }[s];
  const hell = !rueck, seite = lam(TOPF.holz), wand = new THREE.Mesh(new THREE.BoxGeometry(l, H + 0.46, d), [ziegelM(d, H, hell), ziegelM(d, H, hell), seite, seite, ziegelM(l, H, hell), seite]); wand.position.y = H / 2 - 0.23; wand.receiveShadow = true; G.add(wand, Z); G.userData.zier = Z; G.userData.wand = wand; G.userData.mass = { l, f: d / 2 + 0.012 };
  const f = d / 2 + 0.012; if (rueck) rueckseite(T, Z, l, H, d, f); else brandspuren(T, l, H, d, f, s);
  if (s === 'W' && typeof STR !== 'undefined' && STR) nachbarTreppe(T, l, H, d, f);
  T.fertig(); BRANDS[s] = G; gelG.add(G); if (!quer && nW + nO) gasseBild(nW ? 'W' : 'O');
};
// Hauseingang mit Treppe (Stoop) am Straßenende des linken Nachbarhauses — auf voller Hauswand statt schwebender Fassade, frei vom Mural (+f)
const nachbarTreppe = (T, l, H, d, f) => {
  const stepC = TOPF.sand + '|0.9', cheekC = TOPF.schiefer + '|0.92', railC = TOPF.tinte, wallC = TOPF.terrakotta + '|0.86', trimC = TOPF.sand + '|0.94';
  const ox = -l / 2; // Südende an der Straße (Welt: +z Bürgersteig)
  const wW = 2.65, cz = -d / 2 - wW / 2; // Westlich außerhalb der Brandwand (Welt: -x, frei von +f Mural)
  const houseD = Math.min(l, 5.4); // volles Eckhaus-Volumen hinter dem Stoop
  const hcx = ox + houseD / 2;
  // Vollständige Nachbarhaus-Ecke (Wand, Dachkante, Gesims)
  T.kasten(houseD, H + 0.46, wW, wallC, hcx, H / 2 - 0.23, cz);
  T.kasten(houseD + 0.14, 0.14, wW + 0.16, cheekC, hcx - 0.04, H + 0.07, cz);
  T.kasten(0.14, 0.12, wW + 0.12, trimC, ox - 0.03, H - 0.18, cz); // Gesimsband vorn
  // Flachdach (Teer & Kies), niedrige Brüstung (Parapet) und Dachausstieg (Bulkhead)
  T.kasten(houseD - 0.18, 0.08, wW - 0.18, TOPF.kohle + '|0.9', hcx, H + 0.11, cz);
  const pH = 0.34, pT = 0.18;
  T.kasten(houseD, pH, pT, wallC, hcx, H + 0.14 + pH / 2, cz - wW / 2 + pT / 2);
  T.kasten(houseD, pH, pT, wallC, hcx, H + 0.14 + pH / 2, cz + wW / 2 - pT / 2);
  T.kasten(pT, pH, wW, wallC, ox + pT / 2, H + 0.14 + pH / 2, cz);
  T.kasten(pT, pH, wW, wallC, ox + houseD - pT / 2, H + 0.14 + pH / 2, cz);
  // Helle Abdeckkappe auf der Brüstung
  T.kasten(houseD + 0.04, 0.06, pT + 0.04, trimC, hcx, H + 0.14 + pH + 0.03, cz - wW / 2 + pT / 2);
  T.kasten(houseD + 0.04, 0.06, pT + 0.04, trimC, hcx, H + 0.14 + pH + 0.03, cz + wW / 2 - pT / 2);
  T.kasten(pT + 0.04, 0.06, wW + 0.04, trimC, ox + pT / 2, H + 0.14 + pH + 0.03, cz);
  T.kasten(pT + 0.04, 0.06, wW + 0.04, trimC, ox + houseD - pT / 2, H + 0.14 + pH + 0.03, cz);
  // Kleiner Dachausstieg / Treppenhaus-Aufbau
  const bx = ox + houseD - 1.05, bz = cz + 0.55;
  T.kasten(1.05, 0.92, 0.95, TOPF.schiefer + '|0.92', bx, H + 0.15 + 0.46, bz);
  T.kasten(1.13, 0.08, 1.03, TOPF.kohle, bx, H + 0.15 + 0.96, bz);
  T.kasten(0.05, 0.68, 0.42, TOPF.dunkelholz, bx - 0.53, H + 0.15 + 0.36, bz);
  // Ikonischer hölzerner New-York-Wasserturm auf dem Dach (Zedernholz-Fass, Eisenreifen, Stahlgerüst)
  const tx = ox + 1.95, tz = cz - 0.25, ty0 = H + 0.15, legH = 1.45, tankH = 1.38, tankR = 0.66;
  const legs = [[-0.44, -0.44], [0.44, -0.44], [0.44, 0.44], [-0.44, 0.44]];
  legs.forEach(([lx, lz]) => {
    T.stab([tx + lx, ty0, tz + lz], [tx + lx * 0.8, ty0 + legH, tz + lz * 0.8], 0.045, TOPF.tinte, 6);
  });
  // Querverstrebungen am Stahlgestell
  for (let i = 0; i < 4; i++) {
    const [ax, az] = legs[i], [cxL, czL] = legs[(i + 1) % 4];
    T.stab([tx + ax * 0.9, ty0 + legH * 0.5, tz + az * 0.9], [tx + cxL * 0.9, ty0 + legH * 0.5, tz + czL * 0.9], 0.022, TOPF.kohle, 5);
    T.stab([tx + ax, ty0 + 0.08, tz + az], [tx + cxL * 0.8, ty0 + legH - 0.06, tz + czL * 0.8], 0.016, TOPF.kohle, 5);
  }
  // Fassboden + Zedernholz-Dauben-Zylinder + 3 Eisenreifen + Kegeldach aus Blech
  T.kasten(1.18, 0.1, 1.18, TOPF.dunkelholz, tx, ty0 + legH, tz);
  T.rund(tankR, tankR, tankH, 14, TOPF.holz + '|0.92', tx, ty0 + legH + 0.05 + tankH / 2, tz);
  [0.24, 0.66, 1.12].forEach((hy) => T.rund(tankR + 0.018, tankR + 0.018, 0.045, 14, TOPF.tinte, tx, ty0 + legH + 0.05 + hy, tz));
  T.geo(new THREE.ConeGeometry(tankR + 0.12, 0.68, 14), TOPF.kohle + '|0.92', tx, ty0 + legH + 0.05 + tankH + 0.34, tz);
  T.rund(0.03, 0.03, 0.18, 6, TOPF.tinte, tx, ty0 + legH + 0.05 + tankH + 0.72, tz);
  // Obergeschoss-Fenster mit Sturz, Bank & dunkler Scheibe
  if (H > 3.2) {
    T.kasten(0.06, 0.92, 0.72, TOPF.kohle + '|0.9', ox - 0.01, 3.02, cz);
    T.kasten(0.14, 0.1, 0.88, trimC, ox - 0.04, 3.52, cz);
    T.kasten(0.16, 0.09, 0.9, trimC, ox - 0.05, 2.52, cz);
    // Seitenfenster nach Westen (Straßenfront)
    [ox + 1.55, ox + 3.55].forEach((fx) => {
      T.kasten(0.72, 0.92, 0.06, TOPF.kohle + '|0.9', fx, 3.02, cz - wW / 2 - 0.01);
      T.kasten(0.88, 0.1, 0.14, trimC, fx, 3.52, cz - wW / 2 - 0.04);
      T.kasten(0.9, 0.09, 0.16, trimC, fx, 2.52, cz - wW / 2 - 0.05);
    });
  }
  // Sockelband unten
  T.kasten(0.1, 0.78, wW + 0.04, cheekC, ox - 0.02, 0.39, cz);
  // Eingangstür + Rahmen + Sturz + Briefkasten/Hausnummer
  T.kasten(0.1, 1.84, 0.94, TOPF.dunkelholz + '|0.92', ox - 0.03, 1.68, cz);
  T.kasten(0.08, 1.64, 0.78, TOPF.holz + '|0.9', ox - 0.05, 1.62, cz);
  T.kasten(0.16, 0.13, 1.12, trimC, ox - 0.05, 2.66, cz);
  T.kasten(0.05, 0.18, 0.24, TOPF.ocker + '|0.92', ox - 0.06, 1.9, cz - 0.62); // Hausnummer-Schild
  T.kasten(0.06, 0.24, 0.16, TOPF.schiefer + '|0.92', ox - 0.06, 1.56, cz + 0.58); // Briefkasten
  // Podest (sauber vor der Tür) + Fußmatte
  T.kasten(0.88, 0.72, 1.62, stepC, ox - 0.44, 0.36, cz);
  T.kasten(0.42, 0.025, 0.68, TOPF.holz + '|0.86', ox - 0.36, 0.73, cz);
  // 4 saubere Stufen ohne Z-Fighting
  for (let i = 0; i < 4; i++) {
    const h = 0.16 * (i + 1), dd = 0.28;
    T.kasten(dd, h, 1.32, stepC, ox - 0.88 - (3 - i) * dd - dd / 2, h / 2, cz);
  }
  // Seitliche Wangen und schmiedeeisernes Geländer mit sauberen Pfosten
  [-0.72, 0.72].forEach((oz) => {
    // niedrige Wangenmauer bündig bis zur untersten Stufe
    T.kasten(1.18, 0.56, 0.1, cheekC, ox - 1.45, 0.28, cz + oz);
    T.kasten(0.14, 0.78, 0.14, cheekC, ox - 1.98, 0.39, cz + oz); // unterer Pfosten
    T.kasten(0.14, 0.94, 0.14, cheekC, ox - 0.88, 0.47, cz + oz); // oberer Pfosten
    // Handlauf sauber von Pfosten zu Pfosten
    T.stab([ox - 1.98, 0.78, cz + oz], [ox - 0.88, 1.18, cz + oz], 0.028, railC, 6);
    T.stab([ox - 0.88, 1.18, cz + oz], [ox - 0.12, 1.18, cz + oz], 0.028, railC, 6);
    T.stab([ox - 1.98, 0.78, cz + oz], [ox - 1.98, 0.56, cz + oz], 0.024, railC, 6);
    T.stab([ox - 0.88, 1.18, cz + oz], [ox - 0.88, 0.82, cz + oz], 0.024, railC, 6);
  });
  // Lokaler Flair: Blumentopf auf der linken Podest-Ecke
  T.rund(0.13, 0.09, 0.22, 8, TOPF.terrakotta + '|0.92', ox - 0.48, 0.83, cz + 0.62);
  T.geo(new THREE.DodecahedronGeometry(0.14, 0), TOPF.waldgruen + '|0.9', ox - 0.48, 1.02, cz + 0.62, 0, 0.5, 0);
  T.geo(new THREE.SphereGeometry(0.045, 6, 5), TOPF.zinnober + '|0.92', ox - 0.54, 1.08, cz + 0.68);
  // Warme Ziegelrahmung an der Hausecke
  T.kasten(0.18, H + 0.1, d + 0.06, wallC, ox + 0.09, H / 2, 0);
};
// Brandwand: Abdruck des abgerissenen Hauses, Decken, Zimmer mit Resten von Farbe und Tapete, der Kaminzug und eine verblasste Reklame
const brandspuren = (T, l, H, d, f, s) => {
  T.kasten(l + 0.06, 0.12, d + 0.12, TOPF.schiefer, 0, H + 0.06, 0); const z = s === 'W' ? 1 : -1, x0 = -l / 2, zi = [[0.2, 0.42, 0, TOPF.meer], [0.43, 0.62, 0, TOPF.ocker], [0.2, 0.36, 1, TOPF.lehm], [0.37, 0.62, 1, TOPF.terrakotta]];
  zi.forEach(([a, b, o, c]) => T.kasten(l * (b - a) - 0.1, 1.24, 0.012, c + '|0.94', z * -(x0 + l * (a + b) / 2), 0.98 + o * 1.42, f));
  [0.3, 1.68, 3.1].forEach((y) => T.kasten(l * 0.45, 0.08, 0.03, TOPF.holz, z * -(x0 + l * 0.41), y, f)); T.kasten(0.34, H, 0.04, TOPF.schiefer, z * -(x0 + l * 0.425), H / 2, f); T.kasten(0.34, 0.5, 0.42, TOPF.terrakotta, z * -(x0 + l * 0.425), H + 0.36, 0);
  T.kasten(0.62, 0.44, 0.016, TOPF.kohle, z * -(x0 + l * 0.3), 0.66, f + 0.004); // zugemauerter Ofen
};
// Rückseite: zwei Geschosse Fenster. Eins davon gehört zur Feuerleiter; Vorhänge, Töpfe und wer herausschaut: 67s2-nachbarhaus.js
const rueckseite = (T, Z, l, H, d, f) => {
  T.kasten(l + 0.16, 0.16, d + 0.2, TOPF.holz, 0, H + 0.08, 0); T.kasten(l + 0.06, 0.1, d + 0.1, TOPF.sand, 0, H - 0.12, 0); const n = Math.max(3, Math.round(l / 2.05)); FENS.L = []; FENS.G = Z;
  for (let o = 0; o < 2; o++) for (let i = 0; i < n; i++) FENS.L.push({ i, o, x: -l / 2 + l * (i + 0.5) / n, y: STOCK[o], z: f });
  FENS.L.forEach((q, k) => { const { x, y } = q; q.k = k; T.kasten(FENB + 0.22, 0.09, 0.16, TOPF.sand, x, y - 0.045, f + 0.05); T.kasten(FENB + 0.18, 0.13, 0.06, TOPF.sand, x, y + FENH + 0.065, f + 0.01); [-1, 1].forEach((s) => T.kasten(0.06, FENH, 0.07, TOPF.papier, x + s * FENB / 2, y + FENH / 2, f + 0.02)); });
  const m = Math.min(n - 1, Math.round(n * 0.62)), x = FENS.L[m].x; FENS.oma = n + m; feuerleiter(T, x, f);
};
// Feuerleiter: zwei Absätze mit Geländer unter den Fenstern, dazwischen eine Stiege, unten eine Leiter
const feuerleiter = (T, x, z) => {
  const c = TOPF.tinte, w = 1.9, t = 0.6, [y0, y1] = STOCK.map((y) => y - 0.08); [y0, y1].forEach((y) => { T.kasten(w, 0.04, t, c, x, y, z + t / 2); [-w / 2, 0, w / 2].forEach((a) => T.kasten(0.03, 0.5, 0.03, c, x + a, y + 0.25, z + t)); T.kasten(w, 0.03, 0.03, c, x, y + 0.5, z + t); T.kasten(w, 0.02, 0.02, c, x, y + 0.27, z + t); [-w / 2, w / 2].forEach((a) => T.kasten(0.03, 0.03, t, c, x + a, y + 0.5, z + t / 2)); });
  const h = y1 - y0; [-0.12, 0.12].forEach((o) => { T.stab([x - 0.6, y0, z + 0.4 + o], [x + 0.62, y1, z + 0.4 + o], 0.016, c, 5); T.stab([x - 0.7 + o, 0.12, z + t], [x - 0.7 + o, y0, z + t], 0.016, c, 5); }); for (let i = 1; i < 9; i++) T.kasten(0.13, 0.018, 0.24, c, x - 0.6 + 1.22 * i / 9, y0 + h * i / 9, z + 0.4);
  for (let i = 0; i < 5; i++) T.kasten(0.24, 0.018, 0.02, c, x - 0.7, 0.24 + i * 0.2, z + t);
  FENS.leiter = [[x - 0.7, 0, z + t + 0.12], [x - 0.7, y0 + 0.02, z + t], [x - 0.55, y0 + 0.02, z + 0.4], [x + 0.62, y1 + 0.02, z + 0.4], [x + 0.36, y1 + 0.02, z + 0.36]];
};
// Gasse zwischen zwei Häusern: Pflaster, Lattentor, Mülltonnen, oben eine Wäscheleine (deren Wäsche: 67s2-nachbarhaus.js)
const gasseBild = (s) => {
  const L = GARD.lawn, k = s === 'W' ? -1 : 1, x = k * (L.w / 2 + 0.05 - GASSE / 2 + 0.22), z0 = -0.2 - L.d / 2 - 0.05, T = bauTeile(gelG), b = GASSE - 0.42;
  T.kasten(b + 0.3, 0.3, 1.9, TOPF.schiefer, x, -0.18, z0 - 0.95); const n = Math.round(b / 0.17); for (let i = 0; i < n; i++) { const h = 0.78 + 0.08 * ((i * 7) % 3); T.kasten(0.13, h, 0.03, [TOPF.meer, TOPF.papier, TOPF.meer, TOPF.lehm][i % 4], x - b / 2 + 0.1 + i * 0.17, h / 2, z0 - 0.5); } [0.24, 0.6].forEach((y) => T.kasten(b, 0.07, 0.03, TOPF.holz, x, y, z0 - 0.53));
  [[-0.24, -1.05], [0.24, -1.3]].forEach(([a, c]) => { T.rund(0.2, 0.17, 0.56, 14, TOPF.schiefer + '|1.1', x + a, 0.26, z0 + c); T.rund(0.22, 0.22, 0.05, 14, TOPF.schiefer, x + a, 0.56, z0 + c); T.rund(0.04, 0.04, 0.05, 8, TOPF.kohle, x + a, 0.6, z0 + c); }); T.fertig();
};
const brandTick = () => { const cd = camDir(st.az, st.el); Object.entries(BRANDS).forEach(([s, G]) => { const v = HNORM[s][0] * cd.x + HNORM[s][1] * cd.z > 0.05; const y = v ? 0.09 : 1; if (G.scale.y !== y) { G.scale.y = y; G.userData.zier.visible = !v; } }); };
// Wasserturm auf dem Eckhaus als kleines Stück Stadtgeschichte (anklickbar in New York)
let turmTag = -1;
const turmHit = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(turmHit);
if (typeof setTimeout === 'function') setTimeout(() => {
  if (typeof OBJX === 'undefined') return;
  OBJX.push({ k: 'wasserturm', mesh: () => {
    const G = BRANDS.W; if (typeof STR === 'undefined' || !STR || st.roots || !G || !G.userData.zier || !G.userData.zier.visible) return null;
    const L = GARD.lawn, H = BRANDH, bz = -0.2 + L.d / 2 + 0.4;
    turmHit.position.set(-L.w / 2 - 2.23, H + 1.9, bz - 1.95); turmHit.updateMatrixWorld(); return turmHit;
  },
  def: () => {
    const d = today(), ok = turmTag !== tagNr(st.year, d);
    return { t: 'Alter Wasserturm', i: 'Zedernholz und Eisenreifen über der Lower East Side. Seit fast hundert Jahren speichert er den Druck für das Eckhaus — und wacht still über die Baulücke daneben.', a: [['note', ok ? 'Im Tagebuch notieren' : 'Heute schon bewundert', ok, '']] };
  },
  run: () => { objClose(); turmTag = tagNr(st.year, today()); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Den alten Zedernholz-Wasserturm über dem Eckhaus bewundert — ein stilles Wahrzeichen des Blocks.' }); toast('Der alte Wasserturm wacht über den Block.'); } });
}, 0);
