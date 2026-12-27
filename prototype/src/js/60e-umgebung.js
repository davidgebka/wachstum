// ---------- Ruhiger ca. 5-m-Rand rund um den Garten (Point 152, gelaende.umgebung) ----------
// Keine neue Umgebung, sondern ein leiser Rahmen in gedämpften TOPF-Tönen, der weich ausläuft und sich beim Erweitern mitbewegt.
// Kamera-Rahmen (homeView / fitGarden) bleibt streng am Garten verankert.
const umgG = new THREE.Group(); umgG.userData.ruhig = 1; scene.add(umgG);
const umgDynG = new THREE.Group(); umgDynG.userData.ruhig = 1; scene.add(umgDynG);
let umgK = '', umgZug = null, umgNBTag = -1;

const umgSchatten = (G) => G.traverse((q) => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });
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

const umgBahnBuild = () => {
  const L = LAWN, M = 5, x0 = -L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(411);
  // Ruhiger Grundrahmen mit weichem Randverlauf
  const skirt = new THREE.Mesh(
    new THREE.PlaneGeometry(L.w + 2 * M + 2, L.d + 2 * M + 2),
    new THREE.MeshBasicMaterial({ map: umgFadeTex(), color: F.maigruen || F.oliv, transparent: true, opacity: 0.45, depthWrite: false })
  );
  skirt.rotation.x = -Math.PI / 2; skirt.position.set(0, -0.04, L.z); umgG.add(skirt);
  // Bahndamm im Norden (hinter dem Jägerzaun): Schotterbett, Holzschwellen, Doppelschiene
  const bz = zN - 2.9, bl = L.w + 2 * M + 4;
  T.kasten(bl, 0.22, 2.5, F.schiefer + '|0.94', 0, -0.02, bz);
  T.kasten(bl, 0.14, 1.7, F.sand + '|0.9', 0, 0.12, bz);
  const schN = Math.round(bl / 0.58);
  for (let i = 0; i < schN; i++) T.kasten(0.11, 0.05, 1.25, F.holz + '|0.86', -bl / 2 + 0.3 + i * 0.58, 0.21, bz);
  [-0.42, 0.42].forEach((rz) => T.kasten(bl, 0.06, 0.055, F.schiefer + '|0.72', 0, 0.26, bz + rz));
  // Kleine warme Steinhaufen am Schotterfuß (Eidechsen-Streifen)
  for (let i = 0; i < 6; i++) {
    const sx = x0 + 0.8 + i * (L.w - 1.6) / 5 + (rnd() - 0.5) * 0.4;
    T.geo(new THREE.DodecahedronGeometry(0.14 + rnd() * 0.06, 0).scale(1.3, 0.55, 1), F.sand + '|0.88', sx, 0.04, zN - 1.4, 0, rnd() * 6, 0);
  }
  // Nachbargarten im Westen (bewegt sich nicht bei Ost-Erweiterung): kleine Beete, Laube-Andeutung & Zaun
  const nx = x0 - 2.7;
  T.kasten(4.2, 0.06, L.d + 0.6, F.maigruen + '|0.86', nx, -0.03, L.z);
  [[-1.6, 2.2], [0.8, 2.2]].forEach(([cz, len]) => {
    T.kasten(2.4, 0.16, len, F.holz + '|0.86', nx, 0.06, L.z + cz);
    T.kasten(2.2, 0.18, len - 0.2, F.dunkelholz + '|0.84', nx, 0.07, L.z + cz);
  });
  // Kleines gedämpftes Nachbarlauben-Dach im Hintergrund
  T.kasten(1.8, 1.35, 1.5, F.holz + '|0.84', nx - 0.9, 0.65, zN + 1.2);
  T.kasten(2.05, 0.14, 1.75, F.terrakotta + '|0.82', nx - 0.9, 1.38, zN + 1.2, 0.12);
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
  TZ.fertig(); umgSchatten(Z); Z.position.set(-bl, 0, bz); umgDynG.add(Z); umgZug = Z;
  // Stiller Südrand: nur weiche Ausblendung
  void zS;
};

const umgDampf = [];
const umgLavaBuild = () => {
  const L = LAWN, M = 5, x0 = -L.w / 2, x1 = L.w / 2, zN = L.z - L.d / 2, zS = L.z + L.d / 2;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(503); umgDampf.length = 0;
  // Weiche, gedämpfte Basalt- und Moosfläche (ca. 5 m Rand)
  const skirt = new THREE.Mesh(
    new THREE.PlaneGeometry(L.w + 2 * M + 2, L.d + 2 * M + 2),
    new THREE.MeshBasicMaterial({ map: umgFadeTex(), color: F.oliv || F.schiefer, transparent: true, opacity: 0.42, depthWrite: false })
  );
  skirt.rotation.x = -Math.PI / 2; skirt.position.set(0, -0.04, L.z); umgG.add(skirt);
  // Bemooste Lavabrocken im Osten und Norden (verschiebt sich mit Erweiterung nach außen)
  for (let i = 0; i < 18; i++) {
    const east = i < 11, px = east ? x1 + 0.9 + rnd() * (M - 1.3) : x0 + rnd() * L.w;
    const pz = east ? zN + rnd() * L.d : zN - 0.9 - rnd() * (M - 1.4);
    const r = 0.35 + rnd() * 0.4;
    T.geo(new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.55 + rnd() * 0.3, 1.0), (i % 2 ? F.kohle : F.schiefer) + '|0.9', px, r * 0.22, pz, 0, rnd() * 6, 0);
    T.geo(new THREE.DodecahedronGeometry(r * 0.85, 0).scale(1.05, 0.25, 0.95), F.oliv + '|0.86', px, r * 0.48, pz, 0, rnd() * 6, 0);
  }
  // Schafweide-Andeutung im Westen: einfacher Holzzaun & 2 ruhige Schaf-Silhouetten
  const wx = x0 - 2.6;
  T.kasten(4.2, 0.05, L.d * 0.65, F.maigruen + '|0.82', wx, -0.025, L.z + 1.0);
  [-1.8, 0.2, 2.2, 4.2].forEach((oz) => T.kasten(0.08, 0.68, 0.08, F.holz + '|0.85', x0 - 0.65, 0.34, L.z + oz));
  [0.24, 0.5].forEach((oy) => T.kasten(0.04, 0.05, 6.2, F.holz + '|0.85', x0 - 0.65, oy, L.z + 1.2));
  [[wx - 0.4, L.z + 0.6, 0.4], [wx + 0.45, L.z + 2.2, -0.6]].forEach(([sx, sz, ry]) => {
    T.geo(new THREE.DodecahedronGeometry(0.28, 0).scale(1.3, 0.85, 0.85), F.schnee + '|0.92', sx, 0.36, sz, 0, ry, 0);
    T.kasten(0.14, 0.14, 0.14, F.kohle + '|0.9', sx + 0.34 * Math.cos(ry), 0.42, sz - 0.34 * Math.sin(ry));
  });
  T.fertig(); umgSchatten(umgG);
  // 3 langsame Erdwärme-Dampfwolken über dem Lavafeld
  if (typeof glowTex !== 'undefined') {
    [[x1 + 2.2, zN + 2.4], [x1 + 3.1, zS - 3.0], [x0 + 3.0, zN - 2.4]].forEach(([dx, dz], i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: F.schnee, transparent: true, depthWrite: false, opacity: 0 }));
      sp.position.set(dx, 0.4, dz); sp.scale.setScalar(1.2); sp.userData = { x: dx, z: dz, ph: i * 0.33 }; umgDynG.add(sp); umgDampf.push(sp);
    });
  }
};

let umgBoot = null;
const umgChinampaBuild = () => {
  const L = LAWN, M = 5, x0 = -L.w / 2, x1 = L.w / 2, zS = L.z + L.d / 2, K = typeof KANT === 'number' ? KANT : 0.42;
  const T = bauTeile(umgG), F = STYLE.topf, rnd = kroneRnd(607);
  // Weiterlaufender See mit weicher Ausblendung
  const wCol = (REG.farben && REG.farben.ui && F[REG.farben.ui.wasser]) || F.schieferblau;
  const see = new THREE.Mesh(
    new THREE.PlaneGeometry(L.w + 2 * M + 2, L.d + M + 4),
    new THREE.MeshBasicMaterial({ map: umgFadeTex(), color: wCol, transparent: true, opacity: 0.5, depthWrite: false })
  );
  see.rotation.x = -Math.PI / 2; see.position.set(0, -K + 0.01, L.z + 1.5); umgG.add(see);
  // Nachbar-Chinampas im Osten und Süden (gedämpfte Blumenbeete & Ahuejote-Grün)
  const blume = [F.ocker + '|0.86', F.terrakotta + '|0.84', F.altrosa + '|0.88', F.zinnober + '|0.8'];
  const insel = (cx, cz, w, d) => {
    T.kasten(w, K + 0.14, d, F.tinte + '|0.9', cx, -K / 2 - 0.05, cz);
    T.kasten(w - 0.18, 0.08, d - 0.18, F.dunkelholz + '|0.88', cx, 0.02, cz);
    const cols = Math.max(2, Math.floor((w - 0.4) / 0.85));
    for (let i = 0; i < cols; i++) {
      T.kasten(0.55, 0.12, d - 0.7, blume[(i + Math.abs(Math.round(cx))) % blume.length], cx - (w - 0.8) / 2 + i * (w - 0.8) / Math.max(1, cols - 1), 0.12, cz);
    }
    T.geo(new THREE.ConeGeometry(0.42, 1.4, 6), F.waldgruen + '|0.82', cx + w / 2 - 0.35, 0.75, cz - d / 2 + 0.4, 0, rnd() * 6, 0);
  };
  insel(x1 + 3.0, L.z + 1.4, 2.8, 7.6);
  insel(x0 - 2.9, L.z + 1.8, 2.4, 6.2);
  T.fertig(); umgSchatten(umgG);
  // Bunte Trajinera (Marktboot) im südlichen Außenkanal
  if (typeof kanuBau === 'function') {
    const B = new THREE.Group(); kanuBau(B, true);
    const TB = bauTeile(B);
    TB.kasten(1.6, 0.08, 0.96, F.zinnober + '|0.92', 0, 0.92, 0);
    [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([px, pz]) => TB.kasten(0.05, 0.72, 0.05, F.holz, px, 0.56, pz));
    TB.kasten(1.62, 0.18, 0.06, F.ocker, 0, 0.98, 0.48);
    TB.kasten(1.62, 0.18, 0.06, F.altrosa, 0, 0.98, -0.48);
    TB.fertig(); umgSchatten(B);
    B.position.set(0, -K + 0.05, zS + 1.65); umgDynG.add(B); umgBoot = B;
  }
};

const umgTick = (t) => {
  const art = GEL.umgebung || '';
  if (!art || st.roots) {
    if (umgK) { teileWeg(umgG); teileWeg(umgDynG); umgZug = null; umgBoot = null; umgDampf.length = 0; umgK = ''; }
    return;
  }
  const key = [art, LAWN.w, LAWN.d, st.roots, REGK].join('|');
  if (key !== umgK) {
    umgK = key; teileWeg(umgG); teileWeg(umgDynG); umgZug = null; umgBoot = null; umgDampf.length = 0;
    if (art === 'bahn') umgBahnBuild();
    else if (art === 'lava') umgLavaBuild();
    else if (art === 'chinampa') umgChinampaBuild();
  }
  if (art === 'bahn' && umgZug) {
    if (REDUCE) { umgZug.visible = false; return; }
    const cyc = 70000, u = (t % cyc) / 14000; // 14 s Durchfahrt, dann Pause
    umgZug.visible = u >= 0 && u <= 1;
    if (umgZug.visible) {
      const span = LAWN.w + 26;
      umgZug.position.x = -span / 2 + u * span;
    }
  } else if (art === 'lava' && umgDampf.length) {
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
      const span = LAWN.w + 18;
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
  OBJX.push({ k: 'nachbarZaun', mesh: () => { if (GEL.umgebung !== 'bahn' || st.roots) return null; umgNbHit.position.set(-LAWN.w / 2 - 2.4, 0.22, LAWN.z - 1.4); umgNbHit.updateMatrixWorld(); return umgNbHit; },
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
