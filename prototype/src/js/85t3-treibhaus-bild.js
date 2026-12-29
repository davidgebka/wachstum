// ---------- Beheiztes Glashaus im Bild: Lampen, Rohre, Wandanzeige, Hummelkasten, Roboterarm, heißer Topf, Kerzen, 2030-Technik & Windrad (85t2-treibhaus.js) ----------
const thG = new THREE.Group(); scene.add(thG);
const THB = { key: '', lampen: [], arme: {}, dampf: [], kerzen: [], balken: [], anzeige: null, klimaSchirm: null, klimaTex: null, klimaK: '', kasten: null, topf: null, rohrM: null, warm: [],
  turbine: null, turbineRot: null, turbineLed: null, wetterMast: null, anemo: null, fahne: null, sensoren: [], luefter: [], co2: null, nebel: [], krautTurm: null, krautLed: [], saatTresor: null, saatLed: null, akku: null, akkuLed: null };
// Orte: Anzeige an der Wand, Klima-Bildschirm daneben, Hummelkasten an der Nordwand; vor: dort steht die Figur
const thHausAb = () => (REG.house && REG.house.seite === 'O' ? 1 : -1);
const anzeigeOrt = () => { const s = thHausAb(), x = s * (GARD.lawn.w / 2 - 0.1), z = -0.2 - GARD.lawn.d / 2 + 1.7; return { x, z, s, vor: { x: x - s * 0.6, z } }; };
const hummelOrt = () => { const s = thHausAb(), x = s * (GARD.lawn.w / 2 - 1.1), z = -0.2 - GARD.lawn.d / 2 + 0.22; return { x, z, vor: { x, z: z + 0.7 } }; };
const turbineOrt = () => { const L = GARD.lawn; return { x: -L.w / 2 - 1.65, z: -0.2 - L.d / 2 + 1.25 }; };
const wetterOrt = () => { const L = GARD.lawn; return { x: -L.w / 2 - 1.35, z: hofZ() + 1.15 }; };
const thWindMs = (d) => { const dd = dI(d); if (WX && Array.isArray(WX.wind) && WX.wind[dd] != null) return Math.max(0.5, WX.wind[dd]); return thAus(d) ? 18 : 5 + 3.5 * Math.sin(dd * 0.43 + 1.2) + 2 * Math.cos(dd * 1.1); };
const thPolarlicht = (d) => { const dd = dI(d); return thSonne(dd) < 9 && !thAus(d) && (Math.sin(dd * 0.77 + st.year) > 0.15 || eveOn); };
const LAMPH = 1.75, lilaF = () => new THREE.Color(TOPF.kirschbluete).offsetHSL(-0.1, 0.45, -0.18) /* kräftiges Pinkviolett aus dem Topf */, hellM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
// Roboterarm: Schiene unter dem Dach neben der Lampe, daran Schlitten, Säule nach unten, zwei Glieder und eine Hand; Ursprung in der Beetmitte
const armModell = (w, d) => {
  const G = new THREE.Group(), F = TOPF, box = (P, a, b, c, f, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), lam(f)); m.position.set(x, y, z); m.castShadow = true; P.add(m); return m; }, rund = (P, r, l, f, x, y, z, quer) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14), lam(f)); if (quer) m.rotation.z = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; P.add(m); return m; };
  const z0 = d / 2 + 0.06, y0 = 1.98; box(G, w + 0.3, 0.05, 0.07, F.kohle, 0, y0, z0); [-1, 1].forEach((s) => box(G, 0.02, RAUMH - y0, 0.02, F.kohle, s * w * 0.46, (RAUMH + y0) / 2, z0));
  const S = new THREE.Group(); S.position.set(0, y0 - 0.06, z0); G.add(S); box(S, 0.24, 0.1, 0.16, F.papier, 0, 0, 0); rund(S, 0.045, 0.3, F.papier, 0, -0.2, 0);
  const A = new THREE.Group(); A.position.y = -0.37; S.add(A); rund(A, 0.07, 0.14, F.ocker, 0, 0, 0, true); box(A, 0.07, 0.6, 0.07, F.papier, 0, -0.3, 0);
  const B = new THREE.Group(); B.position.y = -0.6; A.add(B); rund(B, 0.055, 0.12, F.ocker, 0, 0, 0, true); box(B, 0.055, 0.5, 0.055, F.papier, 0, -0.25, 0);
  const H = new THREE.Group(); H.position.y = -0.5; B.add(H); [-1, 1].forEach((s) => box(H, 0.02, 0.12, 0.04, F.kohle, s * 0.036, -0.06, 0)); const auge = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: F.maigruen })); auge.position.set(0, 0, 0.04); H.add(auge);
  G.userData = { S, A, B, H, auge, w }; return G;
};
// Klima- und Polarlicht-Minidisplay als scharfe Leinwandtextur
const thKlimaDraw = (d, aus) => {
  if (!THB.klimaTex) return; const cv = THB.klimaTex.image, g = cv.getContext('2d'), W = cv.width, H = cv.height, dd = dI(d), w = thWaermeAt(d);
  const K = (thHaus().find((b) => !thKuehl(b)) || {})._hk, ti = K ? K.tx[dd] : thLuft(WX, dd, w, false)[0], to = WX.tmax[dd], aur = thPolarlicht(d);
  g.fillStyle = aus ? TOPF.kohle : TOPF.indigo; g.fillRect(0, 0, W, H);
  if (!aus) {
    // dezentes Polarlicht-Band im Hintergrund
    if (aur) { g.strokeStyle = TOPF.maigruen; g.globalAlpha = 0.35; g.lineWidth = 8; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, 28 + Math.sin(x * 0.045) * 9); g.stroke(); g.globalAlpha = 1; }
    // Rasterlinie
    g.strokeStyle = TOPF.schiefer; g.globalAlpha = 0.35; g.lineWidth = 1; g.beginPath(); g.moveTo(8, H * 0.62); g.lineTo(W - 8, H * 0.62); g.stroke(); g.globalAlpha = 1;
    // Sparkline Außen (eisig) vs Innen (warm)
    const drawCurve = (val, col, yOff) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 10; i++) { const x = 10 + (W - 20) * (i / 10), y = yOff + Math.sin(i * 0.6 + dd * 0.25) * 6 - val * 0.6; if (!i) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); };
    drawCurve(to, TOPF.meer, H * 0.72);
    drawCurve(ti, TOPF.ocker, H * 0.54);
    g.fillStyle = TOPF.schnee; g.font = 'bold 17px sans-serif'; g.fillText(Math.round(ti) + '°', 10, 24);
    g.fillStyle = TOPF.meer; g.font = 'bold 14px sans-serif'; g.fillText(Math.round(to) + '°', W - 36, 23);
    g.fillStyle = aur ? TOPF.maigruen : TOPF.sand; g.font = '11px sans-serif'; g.fillText(aur ? 'AURORA' : 'KLIMA', 10, H - 8);
  }
  THB.klimaTex.needsUpdate = true;
};
const thWeg = () => {
  thG.children.slice().forEach((o) => { thG.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material && !Array.isArray(q.material)) q.material.dispose(); }); });
  if (THB.klimaTex) { THB.klimaTex.dispose(); THB.klimaTex = null; }
  THB.klimaK = ''; THB.lampen = []; THB.arme = {}; THB.dampf = []; THB.kerzen = []; THB.balken = []; THB.warm = []; THB.warmM = THB.warmB = null;
  THB.topf = THB.kasten = THB.anzeige = THB.klimaSchirm = null;
  THB.turbine = THB.turbineRot = THB.turbineLed = THB.wetterMast = THB.anemo = THB.fahne = null;
  THB.sensoren = []; THB.luefter = []; THB.co2 = null; THB.nebel = []; THB.krautTurm = null; THB.krautLed = []; THB.saatTresor = THB.saatLed = THB.akku = THB.akkuLed = null;
};
const thBaue = () => {
  thWeg(); const L = GARD.lawn, x0 = -L.w / 2, x1 = L.w / 2, z0 = -0.2 - L.d / 2, z1 = hofZ(), F = TOPF, s = thHausAb();
  // Rohre an den Glaswänden, ihre Farbe zeigt, wie viel heißes Wasser gerade für die Luft fließt
  THB.rohrM = lam(F.zinnober); const rohr = (a, b, y) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, D.length(), 8), THB.rohrM); m.position.copy(A.add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()); m.position.y = y; thG.add(m); };
  const xa = s < 0 ? x1 - 0.1 : x0 + 0.1; [0.36, 0.48, 0.6].forEach((y) => { rohr([x0 + 0.15, 0, z0 + 0.1], [x1 - 0.1, 0, z0 + 0.1], y); rohr([xa, 0, z0 + 0.1], [xa, 0, z1 - 0.1], y); });
  // Warme Hängelampen in zwei Reihen unter den Bindern, dazu ein warmer Schein am Boden: abends und an dunklen Tagen an
  if (THAUS.leuchten) { const n = Math.max(2, Math.round(L.w / 2.4)), zm = (z0 + z1) / 2, dz = (z1 - z0) * 0.25; THB.warmM = new THREE.MeshBasicMaterial({ color: F.sand });
    for (let i = 0; i < n; i++) [i % 2 ? -1 : 1].forEach((q) => { const G = new THREE.Group(), y = RAUMH - 0.34, sch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.17, 0.14, 14, 1, true), lam(F.kohle)), k = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), THB.warmM), s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 4), lam(F.kohle)), g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: MOESC.lichtWarm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); sch.material.side = THREE.DoubleSide; sch.position.y = y; k.position.y = y - 0.09; s1.position.y = y + 0.2; g.position.y = y - 0.08; g.scale.setScalar(1.7); G.position.set(-L.w / 2 + L.w * (i + 0.5) / n, 0, zm + q * dz); G.add(sch, k, s1, g); thG.add(G); THB.warm.push(g); });
    THB.warmB = new THREE.MeshBasicMaterial({ map: glowTex, color: MOESC.lichtWarm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }); const b = new THREE.Mesh(new THREE.PlaneGeometry(L.w * 1.25, (z1 - z0) * 1.35), THB.warmB); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.05, zm); b.renderOrder = 4; thG.add(b); }
  // Wandanzeige: Bildschirm mit drei Balken (Luft, Boden, Topf)
  { const o = anzeigeOrt(), G = new THREE.Group(); G.position.set(o.x, 1.25, o.z); G.rotation.y = -s * Math.PI / 2; const box = (a, b, c, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); q.position.set(x, y, z); G.add(q); return q; };
    box(0.66, 0.46, 0.05, lam(F.kohle), 0, 0, 0); THB.schirm = box(0.58, 0.38, 0.02, new THREE.MeshBasicMaterial({ color: F.indigo }), 0, 0, 0.03); [F.zinnober, F.ocker, F.meer].forEach((c, i) => { const m = box(0.1, 0.26, 0.01, new THREE.MeshBasicMaterial({ color: c }), -0.17 + i * 0.17, 0, 0.045); THB.balken.push(m); }); thG.add(G); THB.anzeige = G;
    // Mini-Klima- & Polarlicht-Anzeige direkt daneben
    const K = new THREE.Group(); K.position.set(o.x, 1.25, o.z + 0.72); K.rotation.y = -s * Math.PI / 2;
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.045), lam(F.kohle)); K.add(kb);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; THB.klimaTex = new THREE.CanvasTexture(cv);
    const ks = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.28), new THREE.MeshBasicMaterial({ map: THB.klimaTex })); ks.position.z = 0.025; K.add(ks);
    thG.add(K); THB.klimaSchirm = K; }
  // Hummelkasten auf einem Wandbrett
  { const o = hummelOrt(), G = new THREE.Group(), box = (a, b, c, f, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), lam(f)); m.position.set(x, y, z); m.castShadow = true; G.add(m); return m; }; G.position.set(o.x, 0, o.z); box(0.5, 0.03, 0.34, F.holz, 0, 1.0, 0.05); [-0.18, 0.18].forEach((x) => box(0.03, 0.98, 0.03, F.dunkelholz, x, 0.5, 0.16)); const K = [box(0.36, 0.22, 0.26, F.stroh, 0, 1.13, 0.05), box(0.4, 0.025, 0.3, F.ocker, 0, 1.25, 0.05), box(0.05, 0.04, 0.02, F.kohle, 0, 1.09, 0.185), box(0.16, 0.09, 0.01, F.creme, 0.06, 1.18, 0.183)]; thG.add(G); THB.kasten = G; THB.kastenT = K; }
  // Nährstoff- & CO₂-Verteiler an der Rohrewand mit Schläuchen und Manometer
  { const G = new THREE.Group(), rot = s < 0 ? -Math.PI / 2 : Math.PI / 2; G.position.set(xa + (s < 0 ? -0.05 : 0.05), 0.96, z0 + 1.4); G.rotation.y = rot;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.06), lam(F.papier)); panel.castShadow = true; G.add(panel);
    [-0.14, -0.02].forEach((ox, i) => { const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 12), lam(i ? F.meer : F.schiefer)); cyl.position.set(ox, -0.08, 0.06); cyl.castShadow = true; G.add(cyl); });
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16), lam(F.creme)); gauge.rotation.x = Math.PI / 2; gauge.position.set(0.13, 0.06, 0.04); G.add(gauge);
    const nadel = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.042, 0.01), new THREE.MeshBasicMaterial({ color: F.zinnober })); nadel.position.set(0.13, 0.072, 0.056); nadel.rotation.z = -0.5; G.add(nadel);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 6), lam(F.kohle)); tube.position.set(-0.08, -0.44, 0.05); G.add(tube);
    thG.add(G); THB.co2 = G; }
  // Kompakter vertikaler LED-Kräuterturm an der Nordwand
  { const G = new THREE.Group(); G.position.set(s * (L.w / 2 - 2.3), 0, z0 + 0.46);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.24, 16), lam(F.schiefer)); base.position.y = 0.12; base.castShadow = true; G.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.55, 12), lam(F.papier)); col.position.y = 1.0; col.castShadow = true; G.add(col);
    [0.58, 0.98, 1.38].forEach((yy) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.12, 12), lam(F.schnee)); pot.position.y = yy; pot.castShadow = true; G.add(pot);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, lf = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), lam(i % 2 ? F.maigruen : F.blattgruen)); lf.scale.set(1.2, 0.75, 1); lf.position.set(Math.cos(a) * 0.18, yy + 0.08, Math.sin(a) * 0.18); G.add(lf); }
      const lm = new THREE.MeshBasicMaterial({ color: F.kirschbluete }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 18), lm); ring.rotation.x = Math.PI / 2; ring.position.y = yy + 0.24; G.add(ring); THB.krautLed.push(lm);
    });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), lam(F.schiefer)); cap.position.y = 1.79; G.add(cap);
    thG.add(G); THB.krautTurm = G; }
  // Isolierter Saatgut-Tresor (kühle Metallbox mit Frost-LED)
  { const G = new THREE.Group(); G.position.set(-s * (L.w / 2 - 1.2), 0, z0 + 0.48);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.38), lam(F.papier)); body.position.y = 0.34; body.castShadow = true; G.add(body);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.4), lam(F.schiefer)); trim.position.y = 0.7; G.add(trim);
    const griff = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.04), lam(F.kohle)); griff.position.set(0, 0.56, 0.2); G.add(griff);
    const ledM = new THREE.MeshBasicMaterial({ color: F.meer }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), ledM); led.position.set(0.2, 0.56, 0.2); G.add(led);
    thG.add(G); THB.saatTresor = G; THB.saatLed = ledM; }
  // Automatisch kippbare First-Lüftungsklappen
  { const n = Math.max(3, Math.round(L.w / 2.8)), zm = (z0 + z1) / 2;
    for (let i = 0; i < n; i++) {
      const piv = new THREE.Group(); piv.position.set(x0 + L.w * (i + 0.5) / n, RAUMH + 0.05, zm);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.52), lam(F.schiefer)); fr.position.set(0, 0, 0.26); piv.add(fr);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.02, 0.44), new THREE.MeshBasicMaterial({ color: F.schnee, transparent: true, opacity: 0.48 })); gl.position.set(0, 0.015, 0.26); piv.add(gl);
      thG.add(piv); THB.luefter.push(piv);
    } }
  // Feine Sprühnebel-Schiene unterm First
  { const zm = (z0 + z1) / 2, rail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, L.w - 0.8, 6), lam(F.schiefer)); rail.rotation.z = Math.PI / 2; rail.position.set(0, RAUMH - 0.16, zm); thG.add(rail);
    for (let i = 0; i < 6; i++) { const xx = x0 + 1.2 + (L.w - 2.4) * (i / 5), tip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.008, 0.05, 6), lam(F.kohle)); tip.position.set(xx, RAUMH - 0.19, zm); thG.add(tip);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: F.schnee, transparent: true, depthWrite: false, opacity: 0 })); sp.userData = { x: xx, y: RAUMH - 0.24, z: zm, p: i / 6 }; thG.add(sp); THB.nebel.push(sp); } }
  // Solar-/Akku-Statusbox neben der Roboterstation
  if (GARD.robo || THAUS) { const rx = GARD.robo ? GARD.robo.x + 0.62 : s * (L.w / 2 - 0.75), rz = GARD.robo ? GARD.robo.z : z1 - 0.7;
    const G = new THREE.Group(); G.position.set(rx, 0, rz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.52, 8), lam(F.schiefer)); post.position.y = 0.26; G.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.14), lam(F.papier)); box.position.y = 0.66; box.castShadow = true; G.add(box);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.02), new THREE.MeshBasicMaterial({ color: F.indigo })); glass.position.set(0, 0.7, 0.075); G.add(glass);
    const ledM = new THREE.MeshBasicMaterial({ color: F.maigruen }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), ledM); led.position.set(0, 0.54, 0.078); G.add(led);
    thG.add(G); THB.akku = G; THB.akkuLed = ledM; }
  // Vertikale helikale Windturbine (3 geschwungene Flügel, wie im Foto)
  { const o = turbineOrt(), G = new THREE.Group(); G.position.set(o.x, 0, o.z);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.2, 18), lam(F.schiefer)); plinth.position.y = 0.1; plinth.castShadow = true; plinth.receiveShadow = true; G.add(plinth);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.11, 2.55, 16), lam(F.schnee)); mast.position.y = 1.45; mast.castShadow = true; G.add(mast);
    const ledM = new THREE.MeshBasicMaterial({ color: F.maigruen }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), ledM); led.position.set(0, 0.52, 0.1); G.add(led); THB.turbineLed = ledM;
    const rot = new THREE.Group(); rot.position.y = 2.75; G.add(rot);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.45, 14), lam(F.schiefer)); shaft.position.y = 1.15; rot.add(shaft);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.2, 16), lam(F.schiefer)); hub.position.y = 0.02; rot.add(hub);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 12), lam(F.schiefer)); topCap.position.y = 2.38; rot.add(topCap);
    const hRot = 2.25, rMax = 0.88, twist = Math.PI * 0.78;
    for (let bi = 0; bi < 3; bi++) {
      const a0 = bi * Math.PI * 2 / 3, pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, y = 0.1 + u * hRot, r = 0.26 + Math.sin(u * Math.PI) * (rMax - 0.26), a = a0 + u * twist;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.042, 7, false), lam(F.schnee)); blade.castShadow = true; rot.add(blade);
      const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.018, 5, false), lam(F.schiefer)); rot.add(edge);
      // schmale Querstreben unten und oben zur Nabe
      [0.18, 0.82].forEach((u) => {
        const y = 0.1 + u * hRot, r = 0.26 + Math.sin(u * Math.PI) * (rMax - 0.26), a = a0 + u * twist;
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, r, 6), lam(F.schiefer));
        strut.rotation.z = Math.PI / 2; strut.rotation.y = -a;
        strut.position.set(Math.cos(a) * r * 0.5, y, Math.sin(a) * r * 0.5); rot.add(strut);
      });
    }
    thG.add(G); THB.turbine = G; THB.turbineRot = rot; }
  // Außen-Mikrowettermast (Anemometer + Windfahne)
  { const o = wetterOrt(), G = new THREE.Group(); G.position.set(o.x, 0, o.z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.12, 12), lam(F.schiefer)); foot.position.y = 0.06; G.add(foot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 2.25, 10), lam(F.schnee)); pole.position.y = 1.2; pole.castShadow = true; G.add(pole);
    const sol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.22), lam(F.indigo)); sol.position.set(0, 1.48, 0.12); sol.rotation.x = 0.55; G.add(sol);
    const an = new THREE.Group(); an.position.set(0, 2.34, 0); G.add(an);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 5), lam(F.kohle)); arm.rotation.z = Math.PI / 2; arm.rotation.y = a; arm.position.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17); an.add(arm); const cup = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), lam(F.zinnober)); cup.position.set(Math.cos(a) * 0.34, 0, -Math.sin(a) * 0.34); an.add(cup); }
    const fh = new THREE.Group(); fh.position.set(0, 2.08, 0); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.014), lam(F.kohle)); fh.add(bar); const fin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.012), lam(F.ocker)); fin.position.set(-0.2, 0, 0); fh.add(fin); G.add(fh);
    thG.add(G); THB.wetterMast = G; THB.anemo = an; THB.fahne = fh; }
  // Lampen über jedem Beet + kleine Bodensensoren mit Status-LED
  thHaus().forEach((b) => { const G = new THREE.Group(), lang = b.w >= b.d, l = Math.max(b.w, b.d) * 0.92, n = Math.min(b.w, b.d) > 1.25 ? 2 : 1, y = b.hh + LAMPH; G.position.set(b.x, 0, b.z); G.rotation.y = lang ? 0 : Math.PI / 2; const off = Math.min(b.w, b.d) * 0.24, M = new THREE.MeshBasicMaterial({ color: F.papier });
    for (let i = 0; i < n; i++) { const z = n === 1 ? 0 : (i ? 1 : -1) * off; const k = new THREE.Mesh(new THREE.BoxGeometry(l, 0.045, 0.1), lam(F.schiefer)); k.position.set(0, y, z); G.add(k); const r = new THREE.Mesh(new THREE.BoxGeometry(l * 0.96, 0.016, 0.07), M); r.position.set(0, y - 0.03, z); G.add(r); [-1, 1].forEach((q) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, RAUMH - y, 4), lam(F.kohle)); m.position.set(q * l * 0.42, (RAUMH + y) / 2, z); G.add(m); }); }
    const sm = hellM(lilaF(), 0), sc = new THREE.Mesh(new THREE.PlaneGeometry(b.w * 1.12, b.d * 1.2), sm); sc.rotation.x = -Math.PI / 2; if (!lang) sc.rotation.z = Math.PI / 2; sc.position.y = b.hh + 0.05; sc.renderOrder = 5; G.add(sc);
    const km = hellM(lilaF(), 0), B = [[l * 0.48, 0.05 + (n > 1 ? off : 0), y - 0.04], [Math.max(b.w, b.d) * 0.55, Math.min(b.w, b.d) * 0.58, b.hh + 0.06]], P = (q, a, c) => [a * q[0], q[2], c * q[1]], ke = hFlaeche([[1, 1, -1, 1], [1, -1, 1, 1], [-1, -1, 1, -1], [-1, 1, -1, -1]].map(([a, c, e, f]) => [P(B[0], a, c), P(B[0], e, f), P(B[1], e, f), P(B[1], a, c)]), km); ke.renderOrder = 7; G.add(ke);
    thG.add(G); THB.lampen.push({ b: b.id, G, M, sm, km });
    // Sensor-Stab in der vorderen Beetecke
    const SG = new THREE.Group(); SG.position.set(b.x - b.w / 2 + 0.16, b.hh, b.z + b.d / 2 - 0.16);
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), lam(F.kohle)); stake.position.y = 0.14; SG.add(stake);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.04), lam(F.schiefer)); head.position.y = 0.29; SG.add(head);
    const lm = new THREE.MeshBasicMaterial({ color: F.maigruen }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), lm); led.position.set(0, 0.3, 0.024); SG.add(led);
    thG.add(SG); THB.sensoren.push({ b, lm }); });
  BEDS.filter((b) => b.arm).forEach((b) => { const G = armModell(b.w, b.d); G.position.set(b.x, 0, b.z); G.userData.arm = b.id; thG.add(G); THB.arme[b.id] = G; });
  if (GARD.build && GARD.build.k === 'arm') { const b = BEDS.find((q) => q.id === GARD.build.bed); if (b) { const n = Math.min(2, buildAt(GARD.build, today()).step), T = new THREE.Group(); T.position.set(b.x, b.y0, b.z); const M = armModell(b.w, b.d); M.userData.S.visible = false; if (n > 0) T.add(M); [[0, 0.09], [0.24, 0.06], [-0.2, 0.05]].forEach(([x, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, h * 2, 0.16), lam(F.stroh)); m.position.set(x + b.w / 2 - 0.2, h, b.d / 2 + 0.3); T.add(m); }); thG.add(T); } }
  // Kerzen für den Stromausfall
  thHaus().slice(0, 5).map((b) => [b.x + b.w / 2 + 0.14, b.z + b.d / 2 + 0.14]).concat([[anzeigeOrt().vor.x, anzeigeOrt().z + 0.5]]).forEach(([x, z]) => { const G = new THREE.Group(), k = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), lam(F.creme)), f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: F.ocker })), g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: MOESC.lichtWarm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.6 })); k.position.y = 0.06; f.position.y = 0.145; f.scale.y = 1.7; g.position.y = 0.16; g.scale.setScalar(0.9); G.position.set(x, 0, z); G.add(k, f, g); G.visible = false; thG.add(G); THB.kerzen.push(G); });
  const T = topfOrt(); if (T) { // heißer Topf: Holzrand, Wasser, Stufe; daneben der Brotplatz in der heißen Erde
    const G = new THREE.Group(), zyl = (r0, r1, h, f, y, n) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n || 28, 1, false), lam(f)); m.position.y = y; m.castShadow = true; m.receiveShadow = true; G.add(m); return m; }; G.position.set(T.x, 0, T.z);
    zyl(T.r, T.r, 0.4, F.holz, 0.2); const rand = new THREE.Mesh(new THREE.TorusGeometry(T.r - 0.05, 0.06, 8, 32), lam(F.lehm)); rand.rotation.x = Math.PI / 2; rand.position.y = 0.41; G.add(rand); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.38, 0.03), lam(F.dunkelholz)); m.position.set(Math.cos(a) * (T.r + 0.003), 0.2, Math.sin(a) * (T.r + 0.003)); m.rotation.y = -a; G.add(m); }
    const w = new THREE.Mesh(new THREE.CircleGeometry(T.r - 0.08, 32), lam(F.meer)); w.rotation.x = -Math.PI / 2; w.position.y = 0.405; G.add(w); const st1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.28), lam(F.holz)); st1.position.set(T.r + 0.05, 0.09, -0.3); st1.rotation.y = -0.4; G.add(st1); thG.add(G); THB.topf = G;
    const o = brotOrt(), B = new THREE.Group(); B.position.set(o.x, 0, o.z); const erde = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 8, 0, 6.3, 0, 1.5), lam(F.dunkelholz)); erde.scale.y = 0.34; const dk = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.035, 16), lam(F.holz)), gr = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), lam(F.dunkelholz)); dk.position.y = 0.13; gr.position.y = 0.165; B.add(erde, dk, gr); thG.add(B); THB.brot = B;
    [[T.x, 0.45, T.z, 0.45, 9], [o.x, 0.18, o.z, 0.1, 4]].forEach(([x, y, z, r, n], q) => { for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: F.schnee, transparent: true, depthWrite: false, opacity: 0 })); m.userData = { x, y, z, r, p: i / n, a: i * 2.4, q }; thG.add(m); THB.dampf.push(m); } });
  }
};
const thBildTick = (t) => {
  if (!THAUS) return; thG.visible = !st.roots; if (st.roots) return; const d = today(), dd = dI(d), B = GARD.build;
  const key = JSON.stringify([GARD.lawn, landStand(), BEDS.map((b) => [b.id, b.x, b.z, b.w, b.d, b.hh, b.arm ? 1 : 0]), B && B.k === 'arm' ? [B.bed, Math.min(2, buildAt(B, d).step)] : 0, GARD.robo ? [GARD.robo.x, GARD.robo.z] : 0]); if (key !== THB.key) { THB.key = key; thBaue(); }
  const w = thWaermeAt(d), aus = thAus(d), L = thLicht(), nacht = Math.max(eveK, thSonne(dd) < 6 ? 0.85 : 0.55), wind = thWindMs(d);
  if (THB.warmM) { const v = aus ? 0 : eveOn ? 1 : eveK * 0.7; THB.warmM.color.set(TOPF.sand); if (v) THB.warmM.color.set(MOESC.lichtWarm).lerp(new THREE.Color(TOPF.schnee), 0.3); THB.warm.forEach((g) => { g.visible = v > 0; g.material.opacity = 0.55 * v; }); THB.warmB.opacity = 0.5 * v; glasSch.forEach((m) => { m.color.set(TOPF.schnee); if (v) m.color.lerp(new THREE.Color(MOESC.lichtWarm), v); m.opacity = (GLASNAH + (GLASFERN - GLASNAH) * glasWeit(m.userData.s)) * (eveOn ? 0.5 : 1) + 0.09 * (eveOn ? v : 0); }); }
  THB.rohrM.color.set(TOPF.schnee).lerp(new THREE.Color(TOPF.zinnober), 0.05 + 0.35 * w[0] / THW.max[0]); THB.balken.forEach((m, i) => { const v = Math.max(0.06, w[i] / THW.max[i]); m.scale.y = v; m.position.y = -0.13 + 0.13 * v; m.visible = !aus; }); THB.schirm.material.color.set(aus ? TOPF.kohle : TOPF.indigo);
  // Klima- & Polarlicht-Schirm aktualisieren, wenn sich Tag/Wärme/Strom/Abend ändert
  const kk = [dd, aus ? 1 : 0, w.join(), eveOn ? 1 : 0].join('|'); if (kk !== THB.klimaK) { THB.klimaK = kk; thKlimaDraw(d, aus); }
  // Windturbine & Mikrowettermast drehen sich passend zum Wind
  if (THB.turbineRot && !REDUCE) THB.turbineRot.rotation.y = (t / 1000) * (0.55 + Math.min(2.6, wind * 0.14));
  if (THB.turbineLed) THB.turbineLed.color.set(aus ? TOPF.zinnober : wind > 3 ? TOPF.maigruen : TOPF.ocker);
  if (THB.anemo && !REDUCE) THB.anemo.rotation.y = (t / 1000) * (1.2 + Math.min(5, wind * 0.25));
  if (THB.fahne) THB.fahne.rotation.y = Math.sin(t / 3200 + dd) * 0.28 + 0.4;
  // First-Lüftungsklappen kippen bei Wärme auf und bei Frost/Sturm zu
  const K0 = (thHaus().find((b) => !thKuehl(b)) || {})._hk, tin = K0 ? K0.tx[dd] : thLuft(WX, dd, w, false)[0];
  const openA = aus || WX.tmin[dd] < 0 || wind > 14 ? 0 : tin > 20 ? -0.45 : tin > 16 ? -0.22 : 0;
  THB.luefter.forEach((p) => { p.rotation.x += (openA - p.rotation.x) * 0.05; });
  // Sprühnebel nur an warmen, trockenen Momenten
  const nebelAn = !aus && tin > 19 && wind < 12;
  THB.nebel.forEach((sp) => { if (!nebelAn) { sp.visible = false; return; } sp.visible = true; const u = sp.userData, v = REDUCE ? 0.4 : (t / 2800 + u.p) % 1; sp.position.set(u.x + Math.sin(t / 900 + u.p * 6) * 0.05, u.y - v * 0.9, u.z); sp.scale.setScalar(0.18 + v * 0.55); sp.material.opacity = 0.28 * Math.sin(Math.PI * v); });
  // LEDs: Kräuterturm, Saatgut-Tresor, Akku-Box, Beet-Sensoren
  THB.krautLed.forEach((m) => m.color.set(aus ? TOPF.schiefer : F_KRAUT_ON()));
  if (THB.saatLed) THB.saatLed.color.set(aus ? TOPF.zinnober : TOPF.meer);
  if (THB.akkuLed) THB.akkuLed.color.set(aus ? TOPF.zinnober : wind > 6 ? TOPF.maigruen : TOPF.ocker);
  THB.sensoren.forEach(({ b, lm }) => { if (aus) { lm.color.set(TOPF.schiefer); return; } const dry = b.cells.some((c) => phaseOf(c, d) && wstressAt(c, d, 1) < 0.72); const cold = tin < 11; lm.color.set(cold ? TOPF.zinnober : dry ? TOPF.ocker : TOPF.maigruen); });
  THB.lampen.forEach((l) => { const an = !aus && L.std[l.b] && L.std[l.b][dd] > 0.3, k = an ? (0.45 + 0.55 * Math.min(1, L.std[l.b][dd] / 14)) * nacht : 0; l.M.color.set(TOPF.papier); if (an) l.M.color.copy(lilaF()).lerp(new THREE.Color(TOPF.schnee), 0.35); l.sm.opacity = 0.42 * k; l.km.opacity = 0.16 * k; l.G.visible = st.lvl === 'garden' || BEDS[st.bed].id === l.b; });
  { const an = hummelBis(d) >= d; THB.kastenT.forEach((m) => { m.visible = an; }); } THB.kerzen.forEach((g, i) => { g.visible = aus; if (aus) g.children[2].material.opacity = 0.5 + 0.12 * Math.sin(t / 170 + i * 2); });
  const heiss = topfOrt() && w[2] > 0 && !aus; THB.dampf.forEach((m) => { const u = m.userData, an = u.q ? true : heiss; if (!an) { m.visible = false; return; } m.visible = true; const v = REDUCE ? u.p : (t / 4600 + u.p) % 1; m.position.set(u.x + Math.cos(u.a) * u.r + Math.sin(t / 1700 + u.a) * 0.06, u.y + v * (u.q ? 0.55 : 1), u.z + Math.sin(u.a) * u.r); m.scale.setScalar((u.q ? 0.22 : 0.5) * (0.6 + v)); m.material.opacity = (u.q ? 0.3 : 0.4) * Math.sin(Math.PI * Math.min(1, v * 1.02)); });
  Object.entries(THB.arme).forEach(([id, G]) => { const U = G.userData, T = ARMTUT[id], an = T && t - T.t0 < 9000 && !aus, u = an ? (t - T.t0) / 9000 : 0, zx = an ? Math.sin(u * Math.PI * 3) * U.w * 0.4 : -U.w * 0.42, k = 0.06, tief = an ? 0.5 + 0.5 * Math.sin(u * Math.PI * 10) : 0;
    U.S.position.x += (zx - U.S.position.x) * k; const a = an ? 0.9 - 0.5 * tief : aus ? 0 : 1.1, b = an ? 0.1 + 0.5 * tief : aus ? 0 : -2.5; U.A.rotation.x += (a - U.A.rotation.x) * k; U.B.rotation.x += (b - U.B.rotation.x) * k; U.auge.material.color.set(aus ? TOPF.schiefer : an ? TOPF.ocker : TOPF.maigruen); });
};
const F_KRAUT_ON = () => lilaF().lerp(new THREE.Color(TOPF.schnee), 0.3);
// ---- Antippen ----
if (THAUS) {
  OBJX.push({ k: 'thanzeige', mesh: () => THB.anzeige, def: () => { const w = thWaermeAt(today()); return { t: 'Anzeige', i: thAus(today()) ? 'Kein Strom, der Bildschirm ist dunkel.' : 'Luft ' + w[0] + ', Boden ' + w[1] + (topfOrt() ? ', heißer Topf ' + w[2] : '') + ' von ' + thEinheiten() + ' Einheiten heißem Wasser.', a: [['thlicht', 'Wärme und Licht einteilen', true]] }; }, run: (a) => { objClose(); if (a === 'thlicht') thDialog(); } });
  OBJX.push({ k: 'thklima', mesh: () => THB.klimaSchirm, def: () => { const d = today(), dd = dI(d), aur = thPolarlicht(d); return { t: 'Klima & Polarlicht', i: thAus(d) ? 'Kein Strom – Sensor läuft über Pufferakku.' : 'Draußen ' + thGrad(WX.tmax[dd]) + ' · Wind ' + Math.round(thWindMs(d)) + ' m/s.' + (aur ? ' Gute Chancen auf Polarlicht heute Nacht.' : ' Heute kein Polarlicht erwartet.'), a: [['thlicht', 'Wärme und Licht einteilen', true]] }; }, run: () => { objClose(); thDialog(); } });
  OBJX.push({ k: 'thturbine', mesh: () => THB.turbine, def: () => { const d = today(), v = thWindMs(d), kw = (Math.min(4.2, v * v * 0.032)).toFixed(1).replace('.', ','); return { t: 'Windrad', i: thAus(d) ? 'Sturm-Abschaltung aktiv. Die Bremse hält den Rotor fest.' : 'Vertikale Helikalturbine · ' + Math.round(v) + ' m/s Wind · liefert rund ' + kw + ' kW für Lampen und Akku.', a: [] }; }, run: () => { objClose(); } });
  OBJX.push({ k: 'thwetter', mesh: () => THB.wetterMast, def: () => { const d = today(), dd = dI(d), aur = thPolarlicht(d); return { t: 'Wettermast', i: 'Außen ' + thGrad(WX.tmin[dd]) + ' bis ' + thGrad(WX.tmax[dd]) + ' · Wind ' + Math.round(thWindMs(d)) + ' m/s' + (WX.tmin[dd] < 0 ? ' · Frostgefahr' : '') + (aur ? ' · Polarlicht möglich' : '') + '.', a: [] }; }, run: () => { objClose(); } });
  OBJX.push({ k: 'thsaat', mesh: () => THB.saatTresor, def: () => ({ t: 'Saatgut-Tresor', i: 'Kühl und trocken gelagert bei 4 °C. Deine gesammelten Samen und Sorten bleiben hier keimfähig.', a: [['sam', 'Sammlung öffnen', true]] }), run: () => { objClose(); if (typeof ACT.coll === 'function') ACT.coll(); else if (typeof samDialog === 'function') samDialog(); } });
  OBJX.push({ k: 'thkasten', mesh: () => THB.kasten, def: () => { const n = hummelBis(today()) - today(); return { t: 'Hummelkasten', i: n >= 0 ? 'Das Volk bestäubt noch etwa ' + Math.max(1, Math.round(n / 7)) + ' Wochen.' : 'Das Brett ist leer. Ohne Hummeln tragen Tomaten und Gurken wenig.', a: n >= 0 ? [] : [['neu', 'Neuen Kasten aufstellen', true]] }; }, run: () => { objClose(); hummelNeu(); } });
  OBJX.push({ k: 'thtopf', mesh: () => THB.topf, def: () => ({ t: 'Heißer Topf', i: 'Das Wasser hat ' + topfGrad(today()) + ' °C.' + (WASSER.topf() ? '' : ' Zum Baden braucht er eine Einheit heißes Wasser.'), a: [['bad', 'Baden', !!WASSER.topf() && isCozy()], ['thlicht', 'Wärme einteilen', true]] }), run: (a) => { objClose(); if (a === 'bad') CMD.spass('topf'); else thDialog(); } });
  if (REG.haltbar && REG.haltbar.sachen.some((s) => s.art === 'erde')) OBJX.push({ k: 'thbrot', mesh: () => THB.brot, def: () => ({ t: 'Heiße Erde', i: (st.darre || []).some((e) => haltArt(haltDef(e.id)) === 'erde') ? 'Unter dem Deckel backt etwas.' : 'Einen Spaten tief ist die Erde fast so heiß wie ein Ofen.', a: [['trocknen', 'Etwas eingraben', true]] }), run: (a) => { objClose(); haltDialog(); } });
}
