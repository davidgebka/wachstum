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

const umgTick = (t) => {
  const art = GEL.umgebung || '';
  if (!art || st.roots) {
    if (umgK) { teileWeg(umgG); teileWeg(umgDynG); umgZug = null; umgK = ''; }
    return;
  }
  const key = [art, LAWN.w, LAWN.d, st.roots, REGK].join('|');
  if (key !== umgK) {
    umgK = key; teileWeg(umgG); teileWeg(umgDynG); umgZug = null;
    if (art === 'bahn') umgBahnBuild();
  }
  if (art === 'bahn' && umgZug) {
    if (REDUCE) { umgZug.visible = false; return; }
    const cyc = 70000, u = (t % cyc) / 14000; // 14 s Durchfahrt, dann Pause
    umgZug.visible = u >= 0 && u <= 1;
    if (umgZug.visible) {
      const span = LAWN.w + 26;
      umgZug.position.x = -span / 2 + u * span;
    }
  }
};

// Leichte Alltags-Begegnung am Nachbargarten (keine neue Währung, kein Eingriff in vergleich-sued.json)
const umgNbHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(umgNbHit);
if (typeof setTimeout === 'function') setTimeout(() => {
  if (typeof OBJX === 'undefined') return;
  OBJX.push({ k: 'nachbarZaun', mesh: () => { if (GEL.umgebung !== 'bahn' || st.roots) return null; umgNbHit.position.set(-LAWN.w / 2 - 2.4, 0.22, LAWN.z - 1.4); umgNbHit.updateMatrixWorld(); return umgNbHit; },
    def: () => {
      const d = today(), ok = umgNBTag !== tagNr(st.year, d);
      return { t: 'Nachbargarten', i: ok ? 'Über den Zaun tauscht du gern ein paar Samen oder einen guten Tipp.' : 'Heute habt ihr schon kurz geplaudert.', a: [['swap', ok ? 'Kurz rüberwinken' : 'Schon geplaudert', ok, '']] };
    },
    run: () => { objClose(); umgNBTag = tagNr(st.year, today()); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Über den Zaun mit dem Nachbargarten geplaudert.' }); toast('Schönen Tag noch aus dem Nachbargarten!'); } });
}, 0);
