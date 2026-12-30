// ---------- Ruhiger ca. 5-m-Rand rund um den Garten (Point 152, gelaende.umgebung) ----------
// Keine neue Umgebung, sondern ein leiser Rahmen in gedämpften TOPF-Tönen, der weich ausläuft und sich beim Erweitern mitbewegt.
// Kamera-Rahmen (homeView / fitGarden) bleibt streng am Garten verankert.
const umgG = new THREE.Group(); umgG.userData.ruhig = 1; scene.add(umgG);
const umgDynG = new THREE.Group(); umgDynG.userData.ruhig = 1; scene.add(umgDynG);
let umgK = '', umgZug = null, umgNbFig = null, umgGrasMat = null, umgSideMat = null, umgDammMat1 = null, umgDammMat2 = null, umgNBTag = -1;
const umgClip = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 100), new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100)];
const umgApplyClip = (G) => G.traverse((q) => {
  if (!q.isMesh || !q.material) return;
  const ms = Array.isArray(q.material) ? q.material : [q.material];
  const nm = ms.map((m) => { const c = m.clone(); c.clippingPlanes = umgClip; return c; });
  q.material = Array.isArray(q.material) ? nm : nm[0];
});

const umgSchatten = (G) => G.traverse((q) => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; q.userData.stilSchatten = 1; } });
const umgFadeTex = (() => {
  let tx = null;
  return () => {
    if (tx) return tx;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 62, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,0.42)');
    gr.addColorStop(0.7, 'rgba(255,255,255,0.28)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    tx = new THREE.CanvasTexture(c);
    return tx;
  };
})();

// Einheitlicher, abgerundeter Sockel für die gesamte sichtbare Landschaft einer Region (wie LAWN mit rrect + ExtrudeGeometry)
const landAktiv = () => {
  const E = typeof landDef === 'function' ? landDef() : null;
  if (!E || typeof landFertig !== 'function' || landFertig()) return null;
  const aktiv = (typeof landStand === 'function' && landStand() > 0) || (GARD.build && GARD.build.k === 'land');
  return aktiv ? E : null;
};
const UMG_BOX = { x0: 0, x1: 0, z0: 0, z1: 0, on: false };
const umgPlatte = (G, x0, x1, z0, z1, r, h, yTop, topCol, sideCol) => {
  Object.assign(UMG_BOX, { x0, x1, z0, z1, on: true });
  const w = Math.max(1, x1 - x0), d = Math.max(1, z1 - z0), rr = Math.min(r || 1.0, w / 2 - 0.05, d / 2 - 0.05);
  const sh = rrect(w, d, rr), geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 10 });
  const m = new THREE.Mesh(geo, [matFarbe(topCol), matFarbe(sideCol || topCol)]);
  m.rotation.x = Math.PI / 2;
  m.position.set((x0 + x1) / 2, yTop, (z0 + z1) / 2);
  m.castShadow = false; m.receiveShadow = true; m.userData.own = 1;
  G.add(m);
  return m;
};
// Rechteck mit abgerundeten Nordecken und gerader Südkante (für Hangterrassen bündig auf dem runden Sockel)
const rrectN = (w, d, r) => {
  const hw = w / 2, hd = d / 2, rr = Math.min(r || 0.9, hw - 0.05, d - 0.05);
  const sh = new THREE.Shape();
  sh.moveTo(-hw, hd); sh.lineTo(hw, hd);
  sh.lineTo(hw, -hd + rr); sh.quadraticCurveTo(hw, -hd, hw - rr, -hd);
  sh.lineTo(-hw + rr, -hd); sh.quadraticCurveTo(-hw, -hd, -hw, -hd + rr);
  sh.closePath();
  return sh;
};
// Gemeinsames Außenmaß für Ligurien-Sockel, Steinfuß und Hangterrassen (keine Stufen, bündige senkrechte Kante mit Rundung bis oben)
const ligMass = () => {
  const L = LAWN, x0 = -L.w / 2 - 0.25, x1 = L.w / 2 + 0.25, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const t3 = typeof t3Tiefe === 'function' ? t3Tiefe() : 0;
  const da = typeof landG !== 'undefined' && landG.children.length > 0;
  const hMauer = typeof mauernAn === 'function' && mauernAn() && REG.mauern && Array.isArray(REG.mauern.stufen);
  let zNorth = zN;
  if (hMauer) {
    const S = REG.mauern.stufen;
    let z = -0.2 - L.d / 2 - 0.4;
    for (let i = t3 ? 1 : 0; i <= S.length; i++) {
      const streifen = i === 0 && da;
      const tief = streifen ? (typeof landDef === 'function' && landDef() ? landDef().m + 0.02 : 1.7) : i === S.length ? 0.9 : (typeof HANGT === 'number' ? HANGT : 1.7);
      z -= tief;
    }
    zNorth = z;
  } else {
    const E = landAktiv(), nordBau = E && E.seite === 'N' ? E.m : 0;
    zNorth = zN - nordBau - 0.4;
  }
  const hatKlippe = !!(GEL.mauer && GEL.mauer.S === 'klippe');
  return { x0, x1, w: x1 - x0, zN, zS, zStart: zNorth, zEnd: zS + (hatKlippe ? 4.35 : 0.65), r: hMauer ? 0.85 : 1.05, hatKlippe, hMauer };
};

const umgBahnBuild = () => {
  const L = LAWN, x0 = -L.w / 2, x1 = L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const E = landAktiv(), ostBau = E && E.seite === 'O' ? E.m : 0;
  const sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(411);
  const grasC = sn ? F.schnee + '|0.95' : F.maigruen + '|0.88';
  // Ein sauberer, abgerundeter Gesamtsockel rund um Garten, Nachbargarten, Erweiterung und Bahndamm
  // pz0 weit genug nördlich (-5.15), damit die abgerundeten Ecken (r=1.1) hinter dem Schotter (zN - 4.025) enden
  const px0 = x0 - 4.9, px1 = x1 + ostBau + 1.0, pz0 = zN - 5.15, pz1 = zS + 0.6;
  const bl = px1 - px0 + 0.8, bcx = (px0 + px1) / 2;
  if (typeof R !== 'undefined' && R) R.localClippingEnabled = true;
  umgClip[0].constant = -px0;
  umgClip[1].constant = px1;
  const plM = umgPlatte(umgG, px0, px1, pz0, pz1, 1.1, 0.24, -0.025, grasC, sn ? F.schiefer + '|0.9' : F.holz + '|0.82');
  // Punkt 167: Umgebungswiese erbt die saisonale Farbe der Gartenwiese
  if (typeof lawnMats !== 'undefined' && lawnMats[0] && plM && Array.isArray(plM.material)) {
    umgGrasMat = plM.material[0];
    umgSideMat = plM.material[1];
    umgGrasMat.color.copy(lawnMats[0].color);
    umgSideMat.color.copy(lawnMats[1].color);
  }
  // Ton-in-Ton Böschungsmaterialien (passen sich laufend der Gartenwiese an)
  umgDammMat1 = new THREE.MeshLambertMaterial({ color: lawnMats[0] ? lawnMats[0].color.clone().multiplyScalar(0.86) : F.waldgruen, clippingPlanes: umgClip });
  umgDammMat2 = new THREE.MeshLambertMaterial({ color: lawnMats[0] ? lawnMats[0].color.clone().multiplyScalar(0.95) : F.maigruen, clippingPlanes: umgClip });
  // Punkt 181: dichter Gras-Übergangsstreifen unter dem nördlichen Gartenrand, damit kein schwarzer Spalt entsteht
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 - 0.1, 0.08, 1.25), umgGrasMat || matFarbe(grasC));
  skirt.position.set(bcx, -0.052, zN - 0.45);
  skirt.castShadow = false; skirt.receiveShadow = true;
  umgG.add(skirt);
  // Bahndamm im Norden (hinter dem Jägerzaun), bis über den Rand gebaut und sauber am geraden Sockelrand abgeschnitten (Punkt 199)
  const bahnG = new THREE.Group(), TB = bauTeile(bahnG);
  const bz = zN - 2.85;
  const slope1 = new THREE.Mesh(new THREE.BoxGeometry(bl, 0.24, 1.85), umgDammMat1);
  slope1.position.set(bcx, -0.015, zN - 0.72); slope1.rotation.x = 0.14; slope1.receiveShadow = true; bahnG.add(slope1);
  const slope2 = new THREE.Mesh(new THREE.BoxGeometry(bl, 0.24, 1.35), umgDammMat2);
  slope2.position.set(bcx, 0.06, zN - 1.55); slope2.rotation.x = 0.22; slope2.receiveShadow = true; bahnG.add(slope2);
  if (!sn) for (let i = 0; i < 12; i++) {
    const gx = px0 + 0.6 + i * (px1 - px0 - 1.2) / 11 + (rnd() - 0.5) * 0.3;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + rnd() * 0.06, 0).scale(1.3, 0.7, 1.0), i % 2 ? umgDammMat1 : umgDammMat2);
    tuft.position.set(gx, 0.12, zN - 1.15 - rnd() * 0.45); tuft.rotation.y = rnd() * 6; tuft.receiveShadow = true; bahnG.add(tuft);
  }
  TB.kasten(bl, 0.28, 2.35, sn ? F.schnee + '|0.88' : F.schiefer + '|0.94', bcx, 0.02, bz);
  TB.kasten(bl, 0.14, 1.65, sn ? F.schnee + '|0.9' : F.sand + '|0.9', bcx, 0.17, bz);
  const schN = Math.round(bl / 0.58);
  for (let i = 0; i < schN; i++) TB.kasten(0.11, 0.05, 1.25, F.holz + '|0.86', bcx - bl / 2 + 0.3 + i * 0.58, 0.26, bz);
  [-0.42, 0.42].forEach((rz) => TB.kasten(bl, 0.06, 0.055, F.schiefer + '|0.72', bcx, 0.31, bz + rz));
  // Kleine warme Steinhaufen am Schotterfuß (Eidechsen-Streifen)
  for (let i = 0; i < 6; i++) {
    const sx = x0 + 0.8 + i * (L.w - 1.6) / 5 + (rnd() - 0.5) * 0.4;
    TB.geo(new THREE.DodecahedronGeometry(0.14 + rnd() * 0.06, 0).scale(1.3, 0.55, 1), (sn ? F.schnee : F.sand) + '|0.9', sx, 0.1, zN - 1.4, 0, rnd() * 6, 0);
  }
  TB.fertig(); umgSchatten(bahnG); umgApplyClip(bahnG);
  // Geschlossene Stirnseiten genau an px0 / px1, damit der Bahndamm wie sauber abgeschnitten wirkt
  const capMat = matFarbe(sn ? F.schiefer + '|0.9' : F.holz + '|0.84');
  const schCapMat = matFarbe(sn ? F.schnee + '|0.9' : F.schiefer + '|0.92');
  [px0, px1].forEach((cx) => {
    const c1 = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.28), schCapMat);
    c1.rotation.y = cx === px0 ? -Math.PI / 2 : Math.PI / 2;
    c1.position.set(cx + (cx === px0 ? 0.002 : -0.002), 0.02, bz);
    umgG.add(c1);
    const c2 = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.14), matFarbe(sn ? F.schnee + '|0.9' : F.sand + '|0.9'));
    c2.rotation.y = cx === px0 ? -Math.PI / 2 : Math.PI / 2;
    c2.position.set(cx + (cx === px0 ? 0.002 : -0.002), 0.17, bz);
    umgG.add(c2);
    const c3 = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.26), capMat);
    c3.rotation.y = cx === px0 ? -Math.PI / 2 : Math.PI / 2;
    c3.position.set(cx + (cx === px0 ? 0.002 : -0.002), -0.02, zN - 0.8);
    umgG.add(c3);
  });
  umgG.add(bahnG);
  // Nachbargarten im Westen (bewegt sich nicht bei Ost-Erweiterung): liebevoller Schrebergarten (liegt auf dem runden Gesamtsockel)
  const nx = x0 - 2.7;
  // Schmaler Kies- und Trittsteinweg von der Laube nach Süden
  T.kasten(0.58, 0.025, L.d - 2.1, sn ? F.schnee + '|0.92' : F.sand + '|0.88', nx - 0.55, 0.006, L.z + 0.6);
  for (let i = 0; i < 6; i++) {
    T.kasten(0.36, 0.032, 0.24, sn ? F.schnee + '|0.96' : F.schiefer + '|0.88', nx - 0.55 + (i % 2 ? 0.05 : -0.05), 0.012, zN + 2.4 + i * 0.92);
  }
  // Zwei eingefasste Beete mit Holzrand, Eckpfosten, Erde und echten Pflanzenreihen
  const beet = (cx, cz, w, len, art) => {
    T.kasten(w, 0.16, len, F.holz + '|0.88', cx, 0.08, cz);
    T.kasten(w - 0.18, 0.15, len - 0.18, sn ? F.schnee + '|0.95' : F.dunkelholz + '|0.9', cx, 0.095, cz);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
      T.kasten(0.08, 0.22, 0.08, F.dunkelholz + '|0.86', cx + sx * (w / 2 - 0.04), 0.11, cz + sz * (len / 2 - 0.04))
    );
    if (sn) return; // im Winter liegen die Beete unter Schnee
    const useSpr = typeof texFor === 'function' && typeof flatGeo !== 'undefined';
    const mkPfl = (k, px, py, pz, s) => {
      try {
        const tex = texFor({ k, key: 'umg:' + k, o: { fr: k === 'T' ? 1 : 0, fl: 0 } }, false);
        if (!tex || !tex.t) return false;
        const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ map: tex.t, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
        m.scale.set(s, s, 1);
        m.position.set(px, py + s * 0.48, pz);
        umgG.add(m);
        umgPflSprites.push(m);
        return true;
      } catch (err) { console.error('umgPfl:', err); return false; }
    };
    const cols = 3, rows = 4;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const px = cx - (w / 2 - 0.36) + c * (w - 0.72) / (cols - 1);
      const pz = cz - (len / 2 - 0.34) + r * (len - 0.68) / (rows - 1);
      if (art === 'salat') {
        if (!(useSpr && mkPfl('S', px, 0.14, pz, 0.38))) {
          T.geo(new THREE.DodecahedronGeometry(0.11 + (r % 2) * 0.02, 0).scale(1.15, 0.65, 1.1), (c + r) % 2 ? F.blattgruen + '|0.9' : F.maigruen + '|0.9', px, 0.21, pz, 0, rnd() * 3, 0);
        }
      } else {
        if (r < 2) {
          T.rund(0.018, 0.022, 0.72, 5, F.holz + '|0.86', px, 0.48, pz);
          if (!(useSpr && mkPfl('T', px, 0.14, pz, 0.62))) {
            T.geo(new THREE.DodecahedronGeometry(0.12, 0).scale(0.95, 1.3, 0.95), F.waldgruen + '|0.86', px, 0.44, pz, 0, rnd() * 3, 0);
            if ((r + c) % 2 === 0) T.geo(new THREE.SphereGeometry(0.036, 6, 5), F.zinnober + '|0.88', px + 0.09, 0.46, pz + 0.06);
          }
        } else {
          if (!(useSpr && mkPfl('H', px, 0.14, pz, 0.36))) {
            T.geo(new THREE.DodecahedronGeometry(0.085, 0).scale(1.1, 0.7, 1.1), F.blattgruen + '|0.88', px, 0.2, pz, 0, rnd() * 3, 0);
            if ((r + c) % 2) T.geo(new THREE.SphereGeometry(0.035, 6, 5), (c === 1 ? F.ocker : F.terrakotta) + '|0.9', px, 0.28, pz);
          }
        }
      }
    }
  };
  beet(nx + 0.78, L.z - 0.85, 1.55, 2.0, 'tomate');
  beet(nx + 0.78, L.z + 1.55, 1.55, 1.9, 'salat');
  // Gemütliche Schrebergarten-Laube im Norden mit Satteldach, Tür, Fenster, Blumenkasten & Regenfass
  const lx = nx - 0.68, lz = zN + 1.45, lw = 2.05, ld = 1.65, lh = 1.35;
  T.kasten(lw, lh, ld, F.holz + '|0.88', lx, lh / 2, lz);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
    T.kasten(0.1, lh + 0.06, 0.1, F.dunkelholz + '|0.86', lx + sx * (lw / 2 - 0.03), lh / 2, lz + sz * (ld / 2 - 0.03))
  );
  // Satteldach aus zwei geneigten Ziegel-Hälften + Firstbalken (im Winter verschneit)
  [-1, 1].forEach((s) =>
    T.kasten(lw + 0.36, 0.09, ld * 0.66, (sn ? F.schnee : F.terrakotta) + '|0.9', lx, lh + 0.24, lz + s * ld * 0.26, s * 0.46)
  );
  T.kasten(lw + 0.4, 0.1, 0.12, sn ? F.schnee + '|0.94' : F.dunkelholz + '|0.84', lx, lh + 0.47, lz);
  // Tür (nach Süden zum Weg) + Fenster (nach Osten zum Garten) + Blumenkasten
  T.kasten(0.56, 1.05, 0.05, F.dunkelholz + '|0.88', lx - 0.28, 0.54, lz + ld / 2 + 0.01);
  T.kasten(0.66, 0.08, 0.09, F.sand + '|0.86', lx - 0.28, 1.1, lz + ld / 2 + 0.03);
  T.kasten(0.05, 0.48, 0.52, F.schieferblau + '|0.78', lx + lw / 2 + 0.01, 0.82, lz + 0.08);
  T.kasten(0.08, 0.07, 0.62, F.sand + '|0.88', lx + lw / 2 + 0.03, 0.55, lz + 0.08);
  T.kasten(0.16, 0.13, 0.56, F.terrakotta + '|0.86', lx + lw / 2 + 0.1, 0.52, lz + 0.08);
  if (!sn) [-0.14, 0.08, 0.3].forEach((oz, i) => T.geo(new THREE.SphereGeometry(0.055, 6, 5), (i % 2 ? F.ocker : F.zinnober) + '|0.9', lx + lw / 2 + 0.1, 0.64, lz + oz));
  // Regenfass neben der Laube
  T.rund(0.24, 0.26, 0.58, 10, F.schieferblau + '|0.88', lx + lw / 2 + 0.32, 0.29, lz - 0.52);
  T.rund(0.25, 0.25, 0.04, 10, (sn ? F.schnee : F.kohle) + '|0.9', lx + lw / 2 + 0.32, 0.58, lz - 0.52);
  // Kleine Holzbank + Tontopf am Weg
  T.kasten(0.36, 0.05, 0.96, (sn ? F.schnee : F.holz) + '|0.92', nx - 1.38, 0.32, L.z + 0.8);
  [-0.36, 0.36].forEach((oz) => T.kasten(0.28, 0.3, 0.07, F.dunkelholz + '|0.88', nx - 1.38, 0.15, L.z + 0.8 + oz));
  T.rund(0.11, 0.08, 0.18, 7, F.terrakotta + '|0.88', nx - 1.38, 0.09, L.z + 1.48);
  T.geo(new THREE.DodecahedronGeometry(0.1, 0), (sn ? F.schnee : F.blattgruen) + '|0.9', nx - 1.38, 0.24, L.z + 1.48);
  // Kleiner Apfelbaum in der Südwestecke (jahreszeitlich: Blüte, Früchte, Schnee)
  const tx = nx - 1.28, tz = zS - 1.15, springB = !sn && today() >= seas('spring') - 10 && today() <= seas('spring') + 35;
  T.rund(0.08, 0.12, 1.05, 7, F.holz + '|0.86', tx, 0.52, tz);
  T.geo(new THREE.DodecahedronGeometry(0.68, 0).scale(1.12, 0.88, 1.05), (sn ? F.schnee : F.waldgruen) + '|0.88', tx, 1.38, tz, 0, 0.7, 0);
  T.geo(new THREE.DodecahedronGeometry(0.46, 0), (sn ? F.schnee : springB ? F.kirschbluete : F.blattgruen) + '|0.9', tx + 0.26, 1.56, tz - 0.18, 0, 1.4, 0);
  T.geo(new THREE.DodecahedronGeometry(0.38, 0), (sn ? F.schnee : springB ? F.papier : F.maigruen) + '|0.88', tx - 0.28, 1.5, tz + 0.16, 0, 2.1, 0);
  if (!sn && !springB) [[0.36, 1.42, 0.28], [-0.28, 1.52, 0.34], [0.06, 1.72, -0.22]].forEach(([ax, ay, az]) =>
    T.geo(new THREE.SphereGeometry(0.052, 6, 5), F.zinnober + '|0.88', tx + ax, ay, tz + az)
  );
  // Kompostkiste in der Nordostecke (neben der Laube)
  T.kasten(0.76, 0.52, 0.76, F.holz + '|0.86', nx + 1.18, 0.26, zN + 0.88);
  T.kasten(0.64, 0.48, 0.64, sn ? F.schnee + '|0.94' : F.dunkelholz + '|0.92', nx + 1.18, 0.28, zN + 0.88);
  // Jägerzaun (passend zum Nordzaun): zwischen eigenem und Nachbargarten + am Nordrand des Nachbarn zur Bahn; Westrand bleibt offen
  const jaeger = (ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx), ux = dx / len, uz = dz / len;
    const h = 0.72, nP = Math.max(2, Math.round(len / 1.6));
    for (let i = 0; i <= nP; i++) {
      const u = len * i / nP, px = ax + ux * u, pz = az + uz * u;
      T.kasten(0.075, h + 0.08, 0.075, F.holz, px, h / 2 + 0.04, pz, 0, ang, 0);
      T.kasten(0.095, 0.03, 0.095, F.holz, px, h + 0.095, pz, 0, ang, 0);
    }
    [0.2, 0.56].forEach((y) => T.kasten(len, 0.05, 0.035, F.holz, (ax + bx) / 2, y, (az + bz) / 2, 0, ang, 0));
    const pSp = 0.24, nS = Math.floor(len / pSp);
    for (let i = 0; i <= nS; i++) {
      const u = i * pSp + (len - nS * pSp) / 2;
      if (u <= 0.08 || u >= len - 0.08) continue;
      [0.48, -0.48].forEach((azR) =>
        T.kasten(0.042, h * 1.06, 0.02, F.holz, ax + ux * u, h * 0.5, az + uz * u, 0, ang, azR)
      );
    }
  };
  jaeger(x0 - 0.12, zN - 0.04, x0 - 0.12, zS - 0.06); // Trennzaun zwischen unserem Garten und Nachbargarten
  jaeger(px0 + 0.6, zN - 0.04, x0 - 0.12, zN - 0.04); // Nordzaun des Nachbarn zur Bahnlinie
  T.fertig(); umgSchatten(umgG);

  // Dezenter Regionalzug (Lok + 2 Wagen), fährt ruhig alle ~70 s vorbei
  teileWeg(umgDynG);
  const Z = new THREE.Group(), TZ = bauTeile(Z);
  TZ.kasten(2.2, 0.85, 0.92, F.zinnober + '|0.84', 0, 0.72, 0);
  TZ.kasten(2.25, 0.12, 0.96, F.schiefer + '|0.88', 0, 1.18, 0);
  [-1, 1].forEach((side) => TZ.kasten(1.5, 0.28, 0.02, F.papier + '|0.9', 0, 0.86, side * 0.465));
  [-2.6, -5.0].forEach((wx) => {
    TZ.kasten(2.1, 0.8, 0.88, F.schieferblau + '|0.84', wx, 0.7, 0);
    TZ.kasten(2.16, 0.1, 0.92, F.schiefer + '|0.9', wx, 1.13, 0);
    [-1, 1].forEach((side) => TZ.kasten(1.4, 0.25, 0.02, F.papier + '|0.86', wx, 0.84, side * 0.445));
  });
  TZ.fertig(); umgSchatten(Z); umgApplyClip(Z); Z.position.set(-bl, 0, bz); umgDynG.add(Z); umgZug = Z;
  // Punkt 176: Nachbar/in im Nachbargarten (bei Tageslicht und trockenem Wetter zu sehen)
  const NF = new THREE.Group(), TN = bauTeile(NF);
  TN.rund(0.11, 0.12, 0.34, 7, F.schieferblau + '|0.9', 0, 0.17, 0); // Hose
  TN.rund(0.13, 0.11, 0.38, 7, F.terrakotta + '|0.9', 0, 0.52, 0); // Hemd/Jacke
  TN.geo(new THREE.SphereGeometry(0.12, 8, 7), F.sand + '|0.92', 0, 0.84, 0); // Kopf
  TN.rund(0.19, 0.19, 0.035, 9, F.stroh + '|0.9', 0, 0.93, 0); // Strohhut Krempe
  TN.rund(0.1, 0.12, 0.09, 8, F.stroh + '|0.88', 0, 0.98, 0); // Strohhut Krone
  TN.kasten(0.06, 0.28, 0.06, F.terrakotta + '|0.9', 0.17, 0.58, 0.04, 0, 0, -0.35); // winkender Arm
  TN.kasten(0.06, 0.26, 0.06, F.terrakotta + '|0.9', -0.17, 0.48, 0, 0, 0, 0.2);
  TN.fertig(); umgSchatten(NF);
  NF.position.set(nx - 0.12, 0.0, L.z - 0.1);
  NF.rotation.y = Math.PI * 0.45;
  umgDynG.add(NF); umgNbFig = NF;
  // Stiller Südrand: nur weiche Ausblendung
  void zS;
};

const umgDampf = [], umgSchafe = [], umgPflSprites = [];
const umgLavaBuild = () => {
  const L = LAWN, M = 5, x0 = -L.w / 2, x1 = L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(503); umgDampf.length = 0; umgSchafe.length = 0;
  const E = landAktiv(), ostBau = E && E.seite === 'O' ? E.m : 0;
  const px0 = x0 - 4.5, px1 = x1 + ostBau + 4.8, pz0 = zN - 5.0, pz1 = zS + 0.6;
  const topC = sn ? F.schnee + '|0.94' : F.oliv + '|0.86';
  // Ein einziger abgerundeter Basalt-Sockel unter Schafweide, Garten, Erweiterung und Lavafeld (keine Gräben mehr)
  umgPlatte(umgG, px0, px1, pz0, pz1, 1.1, 0.24, -0.025, topC, F.schiefer + '|0.9');
  // Bemooste Lavabrocken fest auf dem Sockel (Osten und Norden)
  for (let i = 0; i < 20; i++) {
    const east = i < 12, px = east ? x1 + ostBau + 0.9 + rnd() * 3.1 : px0 + 0.8 + rnd() * (px1 - px0 - 1.6);
    const pz = east ? pz0 + 0.9 + rnd() * (pz1 - pz0 - 1.8) : zN - 0.9 - rnd() * (M - 1.8);
    const r = 0.32 + rnd() * 0.36;
    T.geo(new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.55 + rnd() * 0.28, 1.0), (i % 2 ? F.kohle : F.schiefer) + '|0.9', px, r * 0.2, pz, 0, rnd() * 6, 0);
    T.geo(new THREE.DodecahedronGeometry(r * 0.85, 0).scale(1.05, 0.24, 0.95), topC, px, r * 0.44, pz, 0, rnd() * 6, 0);
  }
  // Schafweide im Westen: Gras-Fläche auf dem gemeinsamen Sockel, Holzzaun, Tränke & 2 echte Schafe (NBILD.schaf)
  const wx = x0 - 2.35, pw = 3.7, pd = L.d - 0.2, pzC = L.z;
  const weideM = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.03, pd), new THREE.MeshLambertMaterial({ color: sn ? F.schnee : (typeof lawnMats !== 'undefined' && lawnMats[0] ? lawnMats[0].color : F.maigruen) }));
  weideM.position.set(wx, -0.008, pzC); weideM.receiveShadow = true; umgG.add(weideM);
  if (!sn) umgGrasMat = weideM.material;
  const zP0 = pzC - pd / 2 + 0.45, zP1 = pzC + pd / 2 - 0.35;
  for (let i = 0; i <= 3; i++) {
    const pz = zP0 + i * (zP1 - zP0) / 3;
    T.kasten(0.08, 0.68, 0.08, F.holz + '|0.86', wx + pw / 2 - 0.12, 0.34, pz);
    T.kasten(0.08, 0.68, 0.08, F.holz + '|0.86', wx - pw / 2 + 0.12, 0.34, pz);
  }
  [0.24, 0.5].forEach((oy) => {
    T.kasten(0.04, 0.05, zP1 - zP0, F.holz + '|0.86', wx + pw / 2 - 0.12, oy, pzC);
    T.kasten(0.04, 0.05, zP1 - zP0, F.holz + '|0.86', wx - pw / 2 + 0.12, oy, pzC);
    T.kasten(pw - 0.24, 0.05, 0.04, F.holz + '|0.86', wx, oy, zP0);
  });
  T.kasten(0.95, 0.28, 0.42, F.dunkelholz + '|0.88', wx - 0.85, 0.16, zP0 + 0.65);
  T.kasten(0.82, 0.06, 0.3, (sn ? F.schnee : F.schieferblau) + '|0.92', wx - 0.85, 0.29, zP0 + 0.65);
  if (typeof NBILD !== 'undefined' && NBILD.schaf && typeof nutzTex === 'function' && typeof flatGeo !== 'undefined') {
    const B = NBILD.schaf;
    [[wx - 0.35, pzC - 0.35, 0, 'steh', 1], [wx + 0.55, pzC + 1.15, 1, 'pick', -1]].forEach(([sx, sz, f, pose, dir]) => {
      const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ map: nutzTex('schaf', f, pose, 0), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }));
      m.scale.set(B.w * dir, B.h, 1);
      m.position.set(sx, B.h * 0.48, sz);
      m.userData.dir = dir;
      umgDynG.add(m);
      umgSchafe.push(m);
    });
  }
  T.fertig(); umgSchatten(umgG);
  if (typeof glowTex !== 'undefined') {
    [[x1 + ostBau + 2.2, zN + 2.4], [x1 + ostBau + 3.1, zS - 3.0], [x0 + 3.0, zN - 2.4]].forEach(([dx, dz], i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: F.schnee, transparent: true, depthWrite: false, opacity: 0 }));
      sp.position.set(dx, 0.4, dz); sp.scale.setScalar(1.2); sp.userData = { x: dx, z: dz, ph: i * 0.33 }; umgDynG.add(sp); umgDampf.push(sp);
    });
  }
};

let umgBoot = null;
const umgChinampaBuild = () => {
  const L = LAWN, x0 = -L.w / 2, x1 = L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2, K = typeof KANT === 'number' ? KANT : 0.42;
  const sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  const E = landAktiv(), ostBau = E && E.seite === 'O' ? E.m : 0;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(607);
  const wCol = (REG.farben && REG.farben.ui && F[REG.farben.ui.wasser]) || F.schieferblau;
  // Ein einziger abgerundeter See-Sockel rund um Chinampas, Erweiterung und Marktboot
  const px0 = x0 - 4.4, px1 = x1 + ostBau + 4.4, pz0 = zN - 0.8, pz1 = zS + 2.6;
  umgPlatte(umgG, px0, px1, pz0, pz1, 1.1, 0.24, -K - 0.01, wCol, F.tinte + '|0.9');
  // Durchgehendes gelbes Festland-Ufer über die gesamte Breite (keine schwebende Insel mehr!)
  const ufer = typeof KAN === 'object' && KAN ? KAN.ufer : 3.2;
  const uC = TOPF[REG.farben && REG.farben.abstrakt && REG.farben.abstrakt.rasen] || F.ocker;
  const uS = (typeof KANF === 'object' && KANF && TOPF[KANF.ruten && KANF.ruten[0]]) || F.terrakotta;
  const uW = px1 - px0, uD = (zN + ufer) - pz0, rr = 1.1;
  // Shape in lokalen Koordinaten (Extrude nach -z nach Rotation +PI/2): runde Nordecken, gerade Südkante zum Kanal
  const shU = new THREE.Shape();
  shU.moveTo(-uW / 2, uD / 2); // Südwest (gerade)
  shU.lineTo(uW / 2, uD / 2);  // Südost (gerade)
  shU.lineTo(uW / 2, -uD / 2 + rr);
  shU.quadraticCurveTo(uW / 2, -uD / 2, uW / 2 - rr, -uD / 2); // Nordost (rund)
  shU.lineTo(-uW / 2 + rr, -uD / 2);
  shU.quadraticCurveTo(-uW / 2, -uD / 2, -uW / 2, -uD / 2 + rr); // Nordwest (rund)
  shU.closePath();
  const uMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shU, { depth: K + 0.012, bevelEnabled: false, curveSegments: 10 }),
    [matFarbe(uC), matFarbe(uS)]
  );
  uMesh.rotation.x = Math.PI / 2;
  uMesh.position.set((px0 + px1) / 2, -0.002, (pz0 + zN + ufer) / 2);
  uMesh.castShadow = false; uMesh.receiveShadow = true; uMesh.userData.own = 1;
  umgG.add(uMesh);
  // Geflochtener Uferrand links und rechts anschließend an den bestehenden Garten-Rand
  const pf = (typeof KANF === 'object' && KANF && TOPF[KANF.pfahl]) || F.dunkelholz;
  const ru = (typeof KANF === 'object' && KANF && KANF.ruten ? KANF.ruten : ['bronze', 'holz']).map((n) => TOPF[n] || F.bronze);
  const randSeg = (ax, bx) => {
    const l = bx - ax; if (l < 0.2) return;
    const n = Math.max(1, Math.round(l / 0.5)), uz = zN + ufer + 0.02;
    for (let i = 0; i <= n; i++) {
      const ux = ax + l * i / n, h = K + 0.1 + rnd() * 0.08;
      T.rund(0.04, 0.05, h, 6, pf, ux, h / 2 - K - 0.02, uz);
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const ux = ax + l * (i + 0.5) / n, s = (i + k) % 2 ? 0.02 : -0.02;
      T.kasten(l / n + 0.03, 0.096, 0.045, ru[(i + k) % ru.length], ux, -K + 0.06 + k * 0.095, uz + s);
    }
  };
  randSeg(px0 + 0.1, x0 + 0.05);
  randSeg(x1 - 0.05, px1 - 0.1);
  // Nachbar-Chinampas im offenen Wasser (sauber innerhalb des runden See-Sockels)
  const blume = [F.ocker + '|0.86', F.terrakotta + '|0.84', F.altrosa + '|0.88', F.zinnober + '|0.8'];
  const useSpr = typeof texFor === 'function' && typeof flatGeo !== 'undefined';
  const mkInselSpr = (k, px, pz, s) => {
    try {
      const tex = texFor({ k, key: 'umg:' + k, o: { fr: k === 'T' ? 1 : 0, fl: 0 } }, false);
      if (!tex || !tex.t) return false;
      const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ map: tex.t, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
      m.scale.set(s, s, 1); m.position.set(px, 0.06 + s * 0.45, pz);
      umgG.add(m); umgPflSprites.push(m); return true;
    } catch (_) { return false; }
  };
  const insel = (cx, cz, w, d) => {
    T.kasten(w, K + 0.14, d, F.tinte + '|0.9', cx, -K / 2 - 0.05, cz);
    T.kasten(w - 0.18, 0.08, d - 0.18, (sn ? F.schnee : F.dunkelholz) + '|0.9', cx, 0.02, cz);
    const cols = Math.max(2, Math.floor((w - 0.4) / 0.85));
    for (let i = 0; i < cols; i++) {
      const ix = cx - (w - 0.8) / 2 + i * (w - 0.8) / Math.max(1, cols - 1);
      T.kasten(0.55, 0.06, d - 0.7, sn ? F.schnee + '|0.94' : blume[(i + Math.abs(Math.round(cx))) % blume.length], ix, 0.09, cz);
      if (!sn && useSpr) {
        const ck = i % 2 === 0 ? 'S' : 'H';
        for (let r = 0; r < 3; r++) mkInselSpr(ck, ix, cz - (d - 1.2) / 2 + r * (d - 1.2) / 2, 0.42);
      }
    }
    // Weide (Ahuejote): Stamm + mehrteilige Krone statt einfachem Kegel
    const wx = cx + w / 2 - 0.35, wz = cz - d / 2 + 0.4;
    T.rund(0.06, 0.09, 0.9, 6, F.dunkelholz + '|0.86', wx, 0.45, wz);
    T.geo(new THREE.DodecahedronGeometry(0.42, 0).scale(0.92, 1.35, 0.92), (sn ? F.schnee : F.waldgruen) + '|0.86', wx, 1.15, wz, 0, rnd() * 6, 0);
    T.geo(new THREE.DodecahedronGeometry(0.28, 0), (sn ? F.schnee : F.maigruen) + '|0.88', wx + 0.16, 1.38, wz - 0.1, 0, rnd() * 6, 0);
  };
  const zW = zN + ufer + 1.0, insD = Math.max(3.6, zS - zW), czW = zW + insD / 2;
  insel(x1 + ostBau + 2.4, czW, 2.2, insD);
  insel(x0 - 2.4, czW + 0.2, 2.2, Math.max(3.4, insD - 0.4));
  T.fertig(); umgSchatten(umgG);
  if (typeof kanuBau === 'function') {
    const B = new THREE.Group(); kanuBau(B, true);
    const TB = bauTeile(B);
    TB.kasten(1.6, 0.08, 0.96, F.zinnober + '|0.92', 0, 0.92, 0);
    [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([px, pz]) => TB.kasten(0.05, 0.72, 0.05, F.holz, px, 0.56, pz));
    TB.kasten(1.62, 0.18, 0.06, F.ocker, 0, 0.98, 0.48);
    TB.kasten(1.62, 0.18, 0.06, F.altrosa, 0, 0.98, -0.48);
    TB.fertig(); umgSchatten(B);
    B.position.set(0, -K + 0.05, zS + 1.55); umgDynG.add(B); umgBoot = B;
  }
};

// Einheitlicher, bündiger Sockel für Ligurien (keine Stufen: senkrechte Außenwand rundum bis zu den oberen Hangterrassen)
const umgLigBuild = () => {
  const M = ligMass(), F = STYLE.topf, sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  const yTop = M.hatKlippe ? -1.64 : -0.22;
  umgPlatte(umgG, M.x0, M.x1, M.zStart, M.zEnd, M.r, 0.32, yTop, sn ? F.schnee + '|0.9' : F.sand + '|0.86', F.holz + '|0.84');
  if (M.hatKlippe) {
    // Solider Steinsockel mit identischem Außenmaß (rrectN für runde Nordecken, gerade Südkante unter der Klippe)
    const dG = M.zS - M.zStart, sh = rrectN(M.w, dG, M.r);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.62, bevelEnabled: false, curveSegments: 10 });
    const baseCol = matFarbe(F.sand + '|0.82');
    const base = new THREE.Mesh(geo, [baseCol, baseCol]);
    base.rotation.x = Math.PI / 2;
    base.position.set((M.x0 + M.x1) / 2, -0.02, (M.zStart + M.zS) / 2);
    base.castShadow = false; base.receiveShadow = true; base.userData.own = 1;
    umgG.add(base);
  }
  const T = bauTeile(umgG), sy = M.hatKlippe ? 0.0 : -0.06;
  // Ruhige Trockenmauer-Steine & Oliven-/Busch-Akzente am äußeren Rand
  [[M.x0 + 1.1, M.zStart + 1.2], [M.x1 - 1.1, M.zStart + 1.2]].forEach(([ox, oz]) => {
    T.kasten(0.9, 0.24, 0.42, F.sand + '|0.88', ox, sy + 0.12, oz);
    T.geo(new THREE.DodecahedronGeometry(0.32, 0).scale(1.15, 0.72, 1.0), (sn ? F.schnee : F.oliv) + '|0.86', ox, sy + 0.32, oz + 0.04, 0, 0.6, 0);
  });
  T.fertig(); umgSchatten(umgG);
};
const umgNycBuild = () => {
  const L = LAWN, x0 = -L.w / 2, x1 = L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const E = landAktiv(), ostBau = E && E.seite === 'O' ? E.m : 0;
  const F = STYLE.topf, B = STR.gehweg, Fa = STR.fahrbahn, sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  umgPlatte(umgG, x0 - 3.6, x1 + ostBau + 2.0, zN - 2.0, zS + B + 0.16 + Fa + 1.25, 1.0, 0.26, -0.14, F.schiefer + '|0.9', F.kohle + '|0.92');
  // Zwei ruhige Pflanzkübel am äußeren Gehwegrand (vorhandene Farbpalette)
  const T = bauTeile(umgG);
  [[x0 - 1.8, zS + 0.55], [x1 + ostBau + 1.1, zS + 0.55]].forEach(([px, pz]) => {
    T.kasten(0.58, 0.34, 0.58, F.terrakotta + '|0.88', px, 0.17, pz);
    T.kasten(0.48, 0.06, 0.48, F.dunkelholz + '|0.9', px, 0.32, pz);
    T.geo(new THREE.DodecahedronGeometry(0.28, 0).scale(1.05, 0.9, 1.05), (sn ? F.schnee : F.waldgruen) + '|0.86', px, 0.52, pz, 0, 0.9, 0);
  });
  T.fertig(); umgSchatten(umgG);
};

const umgTick = (t) => {
  const art = GEL.umgebung || (GEL.strasse ? 'strasse' : GEL.terrasse && !GEL.bach ? 'terrasse' : '');
  if (!art || st.roots) {
    if (umgK) { teileWeg(umgG); teileWeg(umgDynG); umgZug = null; umgNbFig = null; umgGrasMat = null; umgSideMat = null; umgDammMat1 = null; umgDammMat2 = null; umgBoot = null; umgDampf.length = 0; umgSchafe.length = 0; umgPflSprites.length = 0; umgK = ''; if (!GEL.bach || GEL.terrasse) UMG_BOX.on = false; }
    return;
  }
  const sn = typeof wxNow === 'object' && wxNow && wxNow.cover > 0.15 ? 1 : 0;
  const landS = typeof landStand === 'function' ? landStand() + (GARD.build && GARD.build.k === 'land' ? 'b' : '') : '';
  const key = [art, LAWN.w, LAWN.d, st.roots, REGK, landS, sn].join('|');
  if (key !== umgK) {
    umgK = key; teileWeg(umgG); teileWeg(umgDynG); umgZug = null; umgNbFig = null; umgGrasMat = null; umgSideMat = null; umgDammMat1 = null; umgDammMat2 = null; umgBoot = null; umgDampf.length = 0; umgSchafe.length = 0; umgPflSprites.length = 0;
    if (art === 'bahn') umgBahnBuild();
    else if (art === 'lava') umgLavaBuild();
    else if (art === 'chinampa') umgChinampaBuild();
    else if (art === 'terrasse') umgLigBuild();
    else if (art === 'strasse') umgNycBuild();
  }
  // Punkt 167 / 209: Umgebungswiese bleibt in allen Regionen und Modi Ton in Ton mit der Gartenwiese
  if (umgGrasMat && typeof lawnMats !== 'undefined' && lawnMats[0]) {
    umgGrasMat.color.copy(lawnMats[0].color);
    if (umgSideMat && lawnMats[1]) umgSideMat.color.copy(lawnMats[1].color);
    if (umgDammMat1) umgDammMat1.color.copy(lawnMats[0].color).multiplyScalar(0.86);
    if (umgDammMat2) umgDammMat2.color.copy(lawnMats[0].color).multiplyScalar(0.95);
  }
  if (umgPflSprites.length && typeof cam !== 'undefined') {
    umgPflSprites.forEach((m) => { m.lookAt(cam.position.x, m.position.y, cam.position.z); });
  }
  if (art === 'bahn' && umgZug) {
    if (REDUCE) { umgZug.visible = false; }
    else {
      const cyc = 70000, u = (t % cyc) / 16000;
      umgZug.visible = u >= 0 && u <= 1;
      if (umgZug.visible) {
        const xMin = UMG_BOX.x0 - 2.0, xMax = UMG_BOX.x1 + 7.5;
        umgZug.position.x = xMin + u * (xMax - xMin);
      }
    }
  }
  if (art === 'bahn' && umgNbFig) {
    const h = typeof st.hour === 'number' ? st.hour : 12;
    const wet = wxNow && wxNow.rain > 0.35;
    umgNbFig.visible = !nbListe().length && h >= 8 && h < 20 && !wet;
    if (umgNbFig.visible && !REDUCE) umgNbFig.rotation.z = Math.sin(t / 1400) * 0.04;
  } else if (art === 'lava') {
    if (umgSchafe.length && typeof cam !== 'undefined') umgSchafe.forEach((m) => { m.lookAt(cam.position.x, m.position.y, cam.position.z); });
    umgDampf.forEach((sp) => {
      if (REDUCE) { sp.material.opacity = 0.22; return; }
      const v = (t / 7000 + sp.userData.ph) % 1;
      sp.position.y = 0.35 + v * 1.45;
      sp.scale.setScalar(0.8 + v * 1.1);
      sp.material.opacity = 0.34 * Math.sin(Math.PI * v);
    });
  } else if (art === 'chinampa' && umgBoot) {
    if (REDUCE || (wxNow && wxNow.rain > 0.6)) { umgBoot.visible = false; return; }
    const cyc = 52000, u = (t % cyc) / 26000;
    umgBoot.visible = u >= 0 && u <= 1;
    if (umgBoot.visible) {
      const span = LAWN.w + 10;
      umgBoot.position.x = -span / 2 + u * span;
      umgBoot.position.y = -(typeof KANT === 'number' ? KANT : 0.42) + 0.05 + 0.012 * Math.sin(t / 900);
    }
  }
};

// Leichte Alltags-Begegnungen am Rand (keine neue Währung, kein Eingriff in vergleich-sued.json)
let umgWeideTag = -1, umgBootTag = -1;
const umgNbHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(umgNbHit);
if (typeof setTimeout === 'function') setTimeout(() => {
  if (typeof OBJX === 'undefined') return;
  OBJX.push({ k: 'nachbarZaun', mesh: () => { if (GEL.umgebung !== 'bahn' || st.roots || (typeof ZAUNGAST !== 'undefined' && ZAUNGAST.da && ZAUNGAST.m && ZAUNGAST.m.visible)) return null; umgNbHit.position.set(-LAWN.w / 2 - 2.4, 0.22, LAWN.z - 1.4); umgNbHit.updateMatrixWorld(); return umgNbHit; },
    def: () => {
      const d = today(), ok = umgNBTag !== tagNr(st.year, d);
      return { t: 'Nachbargarten', i: ok ? 'Über den Zaun tauscht du gern ein paar Samen oder einen guten Tipp.' : 'Heute habt ihr schon kurz geplaudert.', a: [['swap', ok ? 'Kurz rüberwinken' : 'Schon geplaudert', ok, '']] };
    },
    run: () => { objClose(); umgNBTag = tagNr(st.year, today()); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Über den Zaun mit dem Nachbargarten geplaudert.' }); toast('Schönen Tag noch aus dem Nachbargarten!'); } });
  OBJX.push({ k: 'nachbarWeide', mesh: () => { if (GEL.umgebung !== 'lava' || st.roots) return null; umgNbHit.position.set(-LAWN.w / 2 - 2.4, 0.22, LAWN.z + 1.0); umgNbHit.updateMatrixWorld(); return umgNbHit; },
    def: () => {
      const d = today(), ok = umgWeideTag !== tagNr(st.year, d);
      return { t: 'Schafweide nebenan', i: ok ? 'Der Nachbarhof teilt gern etwas Wolle oder Mist zum Mulchen.' : 'Heute hast du schon vorbeigeschaut.', a: [['swap', ok ? 'Wolle & Mist holen' : 'Heute schon geholt', ok, '']] };
    },
    run: () => { objClose(); umgWeideTag = tagNr(st.year, today()); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Vom Nachbarhof etwas Schafwolle und Mist zum Mulchen geholt.' }); toast('Etwas Schafwolle und Mist vom Nachbarhof.'); } });
  OBJX.push({ k: 'trajinera', mesh: () => (GEL.umgebung === 'chinampa' && umgBoot && umgBoot.visible && Math.abs(umgBoot.position.x) < LAWN.w / 2 ? umgBoot : null),
    def: () => {
      const d = today(), ok = umgBootTag !== tagNr(st.year, d);
      return { t: 'Trajinera auf dem Kanal', i: ok ? 'Ein buntes Marktboot zieht vorbei — kurz winken oder Setzlinge tauschen.' : 'Heute habt ihr schon getauscht.', a: [['swap', ok ? 'Setzlinge tauschen' : 'Schon getauscht', ok, '']] };
    },
    run: () => { objClose(); umgBootTag = tagNr(st.year, today()); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Am Außenkanal mit der Trajinera ein paar Setzlinge getauscht.' }); toast('Frische Setzlinge von der Trajinera!'); } });
}, 0);
