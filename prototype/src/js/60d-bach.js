// ---------- Bach mit Brücke (gelaende.bach, Etappe F5) und Schneedecke ----------
// Lauf, Breite und Brückenplatz stehen in 29-gelaende.js (bachX, BACHB, wegZ). Reines Bild, das Wasser geht nicht in die Rechnung ein.
const bachG = new THREE.Group(); scene.add(bachG); let bachK = ''; const BACHW = [];
const bachRandG = new THREE.Group(); bachRandG.userData.ruhig = 1; scene.add(bachRandG); let bachRandK = '';
const bachBuild = () => {
  const inBau = !!(GARD.build && GARD.build.k === 'land' && typeof landStand === 'function' && landStand() === 0);
  const bDa = brueckeDa(), key = GEL.bach ? gelKey() + GARD.lawn.d + st.roots + '|' + (bDa ? 1 : 0) + (inBau ? 'b' : '') : ''; if (key === bachK) return; bachK = key; teileWeg(bachG); BACHW.length = 0; if (!key || st.roots) return;
  const L = LAWN, z0 = bachAb(), z1 = L.z + L.d / 2, T = bauTeile(bachG), n = Math.ceil((z1 - z0) / 0.2), F = STYLE.topf, rnd = kroneRnd(73);
  const band = (hb, y, c) => { const pos = [], idx = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, x = bachX(z); pos.push(x - hb, y, z, x + hb, y, z); if (i) { const a = 2 * i - 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, matFarbe(c)); m.userData.own = 1; bachG.add(m); };
  band(BACHB + 0.1, 0.005, F.holz); band(BACHB, 0.009, F.schieferblau); band(BACHB * 0.5, 0.012, F.schieferblau + '|1.12');
  for (let z = z0 + 0.1; z < z1; z += 0.24 + rnd() * 0.1) [-1, 1].forEach((s) => { if (Math.abs(z - wegZ()) < BRUECKE + 0.05) return; const r = 0.08 + rnd() * 0.07; T.geo(new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.7, 1), rnd() < 0.3 ? F.schiefer + '|0.85' : F.schiefer, bachX(z) + s * (BACHB + 0.06 + rnd() * 0.05), r * 0.25, z, 0, rnd() * 6, 0); });
  for (let z = z0 + 0.5; z < z1; z += 0.9 + rnd() * 0.7) { if (Math.abs(z - wegZ()) < 0.8) continue; const s = rnd() < 0.5 ? -1 : 1, x = bachX(z) + s * (BACHB + 0.2); for (let i = 0; i < 6; i++) { const a = i * 1.05, h = 0.2 + rnd() * 0.16; T.kasten(0.018, h, 0.018, i % 2 ? F.waldgruen : F.maigruen, x + Math.cos(a) * 0.05, h / 2, z + Math.sin(a) * 0.05, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); } } // Farne und Seggen
  // Vor Bauschritt 1: nur ein einzelnes, schlichtes Holzbrett über dem Bach; erst danach die volle Bogenbrücke
  const bz = wegZ(), xm = bachX(bz), hb = BACHB + 0.45, hy = (u) => 0.14 * (1 - u * u);
  if (bDa) {
    for (let i = 0; i < 11; i++) { const u = -1 + (i + 0.5) * 2 / 11, a = Math.atan(-0.28 * u / hb); T.kasten(2 * hb / 11 - 0.012, 0.045, 2 * BRUECKE, i % 3 ? F.bronze : F.bronze + '|0.9', xm + u * hb, hy(u) - 0.012, bz, 0, 0, a); }
    [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) { const u0 = -1 + i / 3, u1 = u0 + 1 / 3; T.stab([xm + u0 * hb, hy(u0) - 0.03, bz + s * (BRUECKE - 0.03)], [xm + u1 * hb, hy(u1) - 0.03, bz + s * (BRUECKE - 0.03)], 0.045, F.dunkelholz); } });
  } else {
    // Einzelnes altes Brett (leicht schräg), eindeutig noch keine Brücke
    T.kasten(2 * hb + 0.15, 0.036, 0.24, F.holz + '|0.84', xm, 0.042, bz, 0, 0.07, 0);
    if (inBau) {
      // Bau-Pflöcke am Ufer während Schritt 1 (Brückenbau läuft)
      [-1, 1].forEach((s) => [-0.42, 0.42].forEach((oz) => T.kasten(0.06, 0.42, 0.06, F.dunkelholz + '|0.9', xm + s * (BACHB + 0.28), 0.21, bz + oz)));
      T.kasten(0.56, 0.04, 0.12, F.bronze + '|0.86', xm - BACHB - 0.34, 0.36, bz - 0.42, 0, 0.3, 0);
    }
  }
  T.fertig();
  const hell = matFarbe(F.schieferblau + '|1.75'); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.014 + 0.008 * (i % 3), 0.09 + 0.05 * (i % 4)), hell); m.rotation.x = -Math.PI / 2; m.userData.own = 1; m.userData.u = rnd(); m.userData.s = (rnd() - 0.5) * 1.6 * BACHB; bachG.add(m); BACHW.push(m); }
};
// Satoyama-Rand (~5 m, ruhig & blasser): im Norden Wald mit Bachquelle, im Süden Reisfelder (tanbo) mit Jahreszeiten
// Ränder des Sockels in x; am Südrand läuft der Feldweg (農道) von Rand zu Rand, breit genug für einen kleinen Pritschenwagen
const FELDW = { b: 1.5, m: 0.92, streif: 1.85 };
const bachRandX = () => { const E = landAktiv(), L = LAWN; return [-L.w / 2 - (GEL.veranda ? 4.4 : 1.0), L.w / 2 + (E && E.seite === 'O' ? E.m : 0) + 0.5]; };
const bachRandBuild = () => {
  const sn = wxNow.cover > 0.18 ? 1 : 0, d = Math.floor(st.day), pz = sn ? 'win' : d < 145 ? 'spr' : d < 245 ? 'sum' : d < 278 ? 'aut' : d < 312 ? 'dry' : 'win';
  const E = typeof landAktiv === 'function' ? landAktiv() : null, ostBau = E && E.seite === 'O' ? E.m : 0;
  const key = GEL.bach && !GEL.terrasse ? [LAWN.w, LAWN.d, GARD.ost || 0, ostBau, pz, st.roots].join('|') : '';
  if (key === bachRandK) return; bachRandK = key; teileWeg(bachRandG); if (!key || st.roots) return;
  const L = LAWN, F = STYLE.topf, M = 5, W = GEL.veranda ? 4.4 : 1.0, x0 = -L.w / 2, x1 = L.w / 2, z0 = L.z - L.d / 2, z1 = L.z + L.d / 2;
  const px0 = x0 - W, px1 = x1 + ostBau + 0.5, pz0 = z0 - M, pz1 = z1 + M + FELDW.streif - 0.85;
  const xMin = px0 + 0.4, xMax = px1 - 0.4, spanW = xMax - xMin, cxAll = (xMin + xMax) / 2;
  const T = bauTeile(bachRandG), rnd = kroneRnd(319);
  // Ein einziger abgerundeter Gesamtsockel rund um Bauernhaus, Garten, Erweiterung, Nordwald und Reisfelder
  if (typeof umgPlatte === 'function') umgPlatte(bachRandG, px0, px1, pz0, pz1, 1.1, 0.24, -0.025, 'wiese', sn ? F.schiefer + '|0.9' : F.holz + '|0.82');
  // Fester Steinplatz unter dem Bauernhaus (Westseite) bündig innerhalb des Sockels
  if (GEL.veranda) {
    T.kasten(W - 0.5, 0.03, L.d - 0.2, (sn ? F.schnee : F.schiefer) + '|0.84', x0 - W / 2 + 0.15, -0.012, L.z);
  }
  // Nordrand: ruhiger Waldboden, Zeder-/Buchen-Silhouetten und weiterlaufendes Bachbett
  for (let i = 0; i < 20; i++) {
    const zA = z0 - M + 0.35 + (M - 0.35) * i / 20, zB = z0 - M + 0.35 + (M - 0.35) * (i + 1) / 20, xm = (bachX(zA) + bachX(zB)) / 2;
    T.kasten(BACHB * 2.1, 0.02, (M - 0.35) / 20 + 0.04, F.schieferblau + '|0.92', xm, -0.012, (zA + zB) / 2);
  }
  const kiefer = (px, pzN, h, r, cIdx) => {
    T.rund(0.08, 0.12, h * 0.5, 6, F.holz + '|0.82', px, h * 0.25 - 0.02, pzN);
    T.geo(new THREE.ConeGeometry(r, h, 7), (sn ? F.schnee : (cIdx % 3 ? F.waldgruen : F.maigruen)) + '|0.84', px, h * 0.55, pzN, 0, rnd() * 6, 0);
  };
  // Innerer, ruhiger Waldbereich
  for (let i = 0; i < 18; i++) {
    const px = xMin + 0.5 + (spanW - 1.0) * (i + rnd() * 0.5) / 18, pzN = z0 - 1.1 - rnd() * 2.1;
    if (Math.abs(px - bachX(pzN)) < 1.1) continue;
    kiefer(px, pzN, 1.55 + rnd() * 1.25, 0.5 + rnd() * 0.3, i);
  }
  // Dichterer Kiefern-/Zedern-Saum direkt am nördlichen Sockelrand
  const nEdge = 24;
  for (let i = 0; i < nEdge; i++) {
    const px = xMin + 0.45 + (spanW - 0.9) * (i + rnd() * 0.45) / (nEdge - 1), pzN = z0 - M + 0.7 + rnd() * 1.35;
    if (Math.abs(px - bachX(pzN)) < 0.95) continue;
    kiefer(px, pzN, 2.0 + rnd() * 1.55, 0.58 + rnd() * 0.34, i + 1);
  }
  // Südrand: erst Grünstreifen mit Feldweg, dann Bewässerungsgraben (yōsuiro), dann zwei gestufte Reisfelder (tanbo)
  const pSt = sn ? 'win' : d < 145 ? 'spr' : d < 245 ? 'sum' : d < 278 ? 'aut' : d < 312 ? 'dry' : 'win';
  const paddyC = pSt === 'spr' ? F.schieferblau + '|1.05' : pSt === 'sum' ? F.maigruen + '|0.9' : pSt === 'aut' ? F.ocker + '|0.88' : pSt === 'dry' ? F.dunkelholz + '|0.84' : sn ? F.schnee + '|0.96' : F.schiefer + '|0.92';
  const bundC = sn ? F.schnee + '|0.9' : F.holz + '|0.84';
  const waterC = (sn ? F.schnee : F.schieferblau) + '|0.96';
  const grasS = 'wiese';
  const wegS = sn ? F.schnee + '|0.96' : F.sand + '|0.86';
  const bx = bachX(z1);
  // Grünstreifen mit Feldweg zwischen Grundstücksgrenze und Rinne: zwei Fahrspuren, dazwischen Gras
  const gD = FELDW.streif, gM = gD + M - 0.85;
  T.kasten(spanW, 0.04, gD, grasS, cxAll, -0.015, z1 + gD / 2);
  T.kasten(spanW, 0.024, FELDW.b, wegS, cxAll, 0.008, z1 + FELDW.m); if (!sn) { T.kasten(spanW, 0.01, 0.2, 'wiese', cxAll, 0.019, z1 + FELDW.m); for (let i = 0, n = Math.round(spanW / 0.3); i < n; i++) T.kasten(0.3 + rnd() * 0.3, 0.01, 0.1 + rnd() * 0.1, 'wiese', xMin + 0.4 + (i + rnd() * 0.6) * (spanW - 0.8) / n, 0.0195, z1 + FELDW.m + (rnd() < 0.5 ? 0.1 : -0.1)); }
  // Bach-Durchlass unter dem Pfad (kleine flache Steinbrücke) zum Bewässerungsgraben
  T.kasten(BACHB * 2.0, 0.05, gD + 0.26, waterC, bx, -0.012, z1 + gD / 2 + 0.04);
  T.kasten(BACHB * 2.4, 0.045, FELDW.b + 0.1, sn ? F.schnee + '|0.95' : F.schiefer + '|0.9', bx, 0.018, z1 + FELDW.m);
  [-BACHB - 0.08, BACHB + 0.08].forEach((ox) => T.kasten(0.08, 0.26, 0.12, F.dunkelholz + '|0.9', bx + ox, 0.06, z1 + gD + 0.02)); // Holz-Wehrpfosten am Einlauf
  // Voller Bewässerungsgraben (yōsuiro) sauber außerhalb des Grünstreifens
  const rz = z1 + gD + 0.2, rD = 0.4;
  T.kasten(spanW, 0.03, rD - 0.04, waterC, cxAll, -0.014, rz);
  // Zwei dicht anschließende Reisfeld-Terrassen (innen im abgerundeten Sockel) mit jahreszeitlicher Vegetation
  const zP0 = z1 + gD + rD, dT = (gM - gD - rD - 0.45) / 2;
  [0, 1].forEach((ti) => {
    const cz = zP0 + ti * dT + dT / 2, wT = ti === 1 ? Math.max(2, spanW - 0.9) : spanW, yy = -0.015 - ti * 0.025;
    const innerW = wT - 0.4, innerD = dT - 0.24, xL = cxAll - innerW / 2, zF = cz - innerD / 2;
    T.kasten(wT, 0.05, dT, bundC, cxAll, yy, cz);
    T.kasten(innerW, 0.04, innerD, paddyC, cxAll, yy + 0.014, cz);
    for (let k = 0; k <= 5; k++) {
      T.kasten(0.16, 0.055, dT - 0.04, bundC, xL + k * innerW / 5, yy + 0.018, cz);
      if (k === 5 || pSt === 'win') continue;
      // Pflanzenreihen je Parzelle (Bachlauf frei halten)
      const px0P = xL + k * innerW / 5 + 0.16, px1P = xL + (k + 1) * innerW / 5 - 0.16, pwP = px1P - px0P;
      if (pwP < 0.25) continue;
      const baseY = yy + 0.034;
      if (pSt === 'dry') {
        // Typische Iwate/Tōhoku-Reisgarben zum Trocknen (kuigake / kleine Strohkegel)
        const cols = Math.max(2, Math.floor(pwP / 0.56)), rows = 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const sx = px0P + (c + 0.5) * pwP / cols + (rnd() - 0.5) * 0.05;
          if (Math.abs(sx - bx) < BACHB + 0.34) continue;
          const sz = zF + (r + 0.5) * innerD / rows + (rnd() - 0.5) * 0.04;
          const sh = 0.34 + rnd() * 0.07;
          T.geo(new THREE.ConeGeometry(0.145, sh, 6), (c + r) % 2 ? F.stroh : F.ocker + '|0.9', sx, baseY + sh * 0.48, sz, 0, rnd() * 6, 0);
          T.rund(0.06, 0.065, 0.045, 6, F.dunkelholz + '|0.9', sx, baseY + sh * 0.72, sz);
          T.rund(0.016, 0.018, sh + 0.1, 5, F.dunkelholz, sx, baseY + (sh + 0.1) * 0.48, sz);
        }
      } else {
        // Saubere Reihen: Frühling (junge Setzlinge), Sommer (dichtes Grün), Frühherbst (goldene Ähren)
        const rows = pSt === 'spr' ? 4 : 5, h = pSt === 'spr' ? 0.13 : pSt === 'sum' ? 0.29 : 0.31;
        const cA = pSt === 'spr' ? F.maigruen : pSt === 'sum' ? F.blattgruen : F.ocker;
        const cB = pSt === 'spr' ? F.blattgruen : pSt === 'sum' ? F.maigruen : F.stroh;
        const segParts = (px0P < bx - BACHB - 0.26 && px1P > bx + BACHB + 0.26)
          ? [[px0P, bx - BACHB - 0.24], [bx + BACHB + 0.24, px1P]]
          : (px1P > bx - BACHB - 0.24 && px0P < bx + BACHB + 0.24 ? [] : [[px0P, px1P]]);
        segParts.forEach(([sa, sb]) => {
          const sw = sb - sa - 0.04; if (sw < 0.18) return;
          for (let r = 0; r < rows; r++) {
            const sz = zF + (r + 0.5) * innerD / rows;
            const stripH = h * (0.88 + rnd() * 0.2);
            T.kasten(sw, stripH, pSt === 'spr' ? 0.045 : 0.075, (r + k) % 2 ? cA : cB, (sa + sb) / 2, baseY + stripH * 0.48, sz, (rnd() - 0.5) * 0.12, 0, pSt === 'aut' ? (rnd() - 0.5) * 0.14 : 0);
          }
        });
      }
    }
  });
  // Durchlaufender Bach nach Süden bis zum Sockelrand (speist Rinne & Felder, verschwindet nicht darin)
  const sZ0 = rz - 0.1, sZ1 = pz1 - 0.08, sL = sZ1 - sZ0, sZC = (sZ0 + sZ1) / 2;
  T.kasten(BACHB * 2.0, 0.055, sL, waterC, bx, 0.008, sZC);
  [-BACHB - 0.08, BACHB + 0.08].forEach((ox) => T.kasten(0.11, 0.075, sL, sn ? F.schnee + '|0.9' : F.schiefer + '|0.88', bx + ox, 0.015, sZC));
  // Holz-Wehrpfosten an beiden Zuflüssen zu den Terrassen
  [zP0 + 0.18, zP0 + dT + 0.18].forEach((wz) => {
    [-BACHB - 0.12, BACHB + 0.12].forEach((ox) => T.kasten(0.07, 0.22, 0.09, F.dunkelholz + '|0.9', bx + ox, 0.05, wz));
  });
  // Ländlicher japanischer Strommast (denchū) mit durchhängender Leitung zum Bauernhaus
  if (GEL.veranda) {
    const pxP = x0 - W + 0.82, pzP = z1 + 0.48, pH = 4.05;
    T.rund(0.11, 0.13, 0.72, 8, F.schiefer + '|0.9', pxP, 0.34, pzP); // Betonsockel
    T.rund(0.072, 0.098, pH, 8, F.dunkelholz + '|0.9', pxP, pH / 2 - 0.02, pzP); // Holzmast
    T.kasten(0.95, 0.075, 0.075, F.dunkelholz + '|0.92', pxP, 3.62, pzP); // Querträger
    [-0.36, 0, 0.36].forEach((ox) => T.rund(0.036, 0.04, 0.09, 8, F.papier + '|0.95', pxP + ox, 3.7, pzP)); // Isolatoren
    T.rund(0.14, 0.14, 0.34, 9, F.schiefer + '|0.88', pxP + 0.18, 3.16, pzP + 0.04); // kleiner Trafo
    // Durchhängende Leitung zum Dachvorsprung des Bauernhauses
    const cWire = new THREE.CatmullRomCurve3([
      new THREE.Vector3(pxP + 0.36, 3.7, pzP),
      new THREE.Vector3((pxP + x0 - 2.3) / 2, 2.88, (pzP + z1 - 0.9) / 2),
      new THREE.Vector3(x0 - 2.3, 2.95, z1 - 0.9)
    ]);
    T.geo(new THREE.TubeGeometry(cWire, 14, 0.015, 5, false), F.tinte, 0, 0, 0);
  }
  T.fertig();
  bachRandG.traverse((q) => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });
};
// Sammeln am Nordwald (Frühling: Sansai) und am Bachufer (Brunnenkresse), ohne neue Währung
let sansaiTag = -1, kresseTag = -1;
const sansaiHit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(sansaiHit);
const kresseHit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 1.0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(kresseHit);
if (typeof setTimeout === 'function') setTimeout(() => {
  if (typeof OBJX === 'undefined') return;
  OBJX.push({ k: 'sansai', mesh: () => { if (!GEL.bach || GEL.terrasse || st.roots) return null; sansaiHit.position.set(-1.5, 0.2, LAWN.z - LAWN.d / 2 - 0.6); sansaiHit.updateMatrixWorld(); return sansaiHit; },
    def: () => { const d = today(), ok = d >= 90 && d <= 155 && sansaiTag !== tagNr(st.year, d); return { t: 'Waldrand (Sansai)', i: ok ? 'Am kühlen Nordrand sprießen Wildkräuter.' : d < 90 || d > 155 ? 'Wildgemüse wächst hier vor allem im Frühling.' : 'Heute schon gesammelt.', a: [['pick', ok ? 'Wildgemüse sammeln' : 'Schon gesammelt', ok, '']] }; },
    run: () => { objClose(); const t = tagNr(st.year, today()); sansaiTag = t; JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Frisches Wildgemüse (Sansai) am Waldrand im Norden gesammelt.' }); toast('Frisches Sansai vom Waldrand im Norden.'); } });
  OBJX.push({ k: 'bachkresse', mesh: () => { if (!GEL.bach || GEL.terrasse || st.roots) return null; const z = Math.max(bachAb() + 1, wegZ() - 1.6); kresseHit.position.set(bachX(z) - BACHB - 0.2, 0.15, z); kresseHit.updateMatrixWorld(); return kresseHit; },
    def: () => { const d = today(), eis = wxNow.cover > 0.6 && WX.tmax[dI(d)] < 0, ok = !eis && kresseTag !== tagNr(st.year, d); return { t: 'Brunnenkresse am Bach', i: eis ? 'Das Wasser ist gefroren.' : ok ? 'Am klaren Bachufer wächst frische Kresse.' : 'Heute schon gepflückt.', a: [['pick', ok ? 'Kresse pflücken' : eis ? 'Zugefroren' : 'Schon gepflückt', ok, '']] }; },
    run: () => { objClose(); const t = tagNr(st.year, today()); kresseTag = t; JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Frische Brunnenkresse am Bachufer gepflückt.' }); toast('Frische Brunnenkresse vom Bachufer.'); } });
}, 0);
// Oberes Ende des Bachs: am Nordrand oder am Fuß der Terrassenmauer, an der er entspringt
const bachAb = () => (GEL.terrasse ? nordKante() + 0.12 : LAWN.z - LAWN.d / 2);
const bachTick = (t) => { bachBuild(); bachRandBuild(); if (!BACHW.length) return; const z0 = bachAb(), lang = LAWN.z + LAWN.d / 2 - z0, eis = wxNow.cover > 0.6 && WX.tmax[dI(st.day)] < 0; BACHW.forEach((m) => { const u = REDUCE || eis ? m.userData.u : (m.userData.u + t / 26000) % 1, z = z0 + 0.3 + u * (lang - 0.6); m.position.set(bachX(z) + m.userData.s, 0.015, z); m.rotation.z = -Math.atan(0.16 * Math.cos(z * 1.05 + 0.6)); }); };
// Schneedecke (wxNow.cover, 63-wetter.js): liegt auf Rasen und Wegen, Beeten, Kompost und allen Dächern und wächst mit der Schneemenge
const schneeG = new THREE.Group(); scene.add(schneeG); const schneeM = new THREE.MeshLambertMaterial({ color: STYLE.topf.schnee, transparent: true, opacity: 0, depthWrite: false }); let schneeK = '';
const schneeTick = () => {
  const c = st.roots ? 0 : wxNow.cover, an = c > 0.12; shedBody.children.forEach((m) => { if (m.userData.schnee) m.visible = an; }); schneeG.visible = an; if (!an) return; schneeM.opacity = Math.min(0.92, 0.25 + 0.75 * c);
  const key = JSON.stringify([LAWN.w, LAWN.d, BEDS.map((b) => [b.x, b.z, b.w, b.d, b.h, !!b.roof || !!b.huelle, b.formSig || 0]), gelKey()]); if (key === schneeK) return; schneeK = key; schneeG.children.slice().forEach((m) => { schneeG.remove(m); m.geometry.dispose(); });
  const flaeche = (x, y, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), schneeM); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; schneeG.add(m); };
  BEDS.forEach((b) => { if (b.roof || b.huelle) return; if (b.form) { const m = new THREE.Mesh(b.top.geometry.clone(), schneeM); m.rotation.x = -Math.PI / 2; m.position.set(b.x, b.h + 0.014, b.z); m.renderOrder = 1; schneeG.add(m); return; } flaeche(b.x, b.h + 0.012, b.z, b.w - 0.04, b.d - 0.04); });
  PATHR.forEach((p) => { flaeche(p.x, terraceY(p.x, p.z) + 0.026, p.z, p.w + 0.04, p.d + 0.04); schneeG.children[schneeG.children.length - 1].rotation.z = -p.a * Math.PI / 180; });
};
