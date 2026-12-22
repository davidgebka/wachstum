// ---------- Einfassung des Gartens (R7): Trockenmauer und Bambuszaun ----------
// Das Paket der Region nennt in REG.edge, was am Gartenrand steht ('keine', 'holzzaun', 'trockenmauer', 'bambus'; den Holzzaun gibt es
// noch nicht als Bild). Die Einfassung läuft außen um den Rasen auf einem Erdstreifen, wie die Hecken (43-hecke.js). Auf einer Seite mit
// Hecke fehlt sie, dort ist die Hecke die Einfassung. Alles ist niedrig genug, um keine Beete, Wege oder den Blick zu verdecken; Seiten
// zur Kamera hin werden wie bei den Hecken durchscheinend. Eigener Zufall, damit das übrige Bild gleich bleibt.
const EDGEOFF = 0.28, EDGEW = 0.4; // Mitte der Einfassung 0,28 m außerhalb des Rasens, 0,4 m dick
const EDGE3 = { N: null, W: null, O: null, S: null }, EDGESOIL = new THREE.Group(); scene.add(EDGESOIL);
const edgeSeg = (s) => { // Strecke in der Mitte der Einfassung; N und S laufen über die Ecken, W und O stoßen innen an
  const w = GARD.lawn.w, dd = GARD.lawn.d, z0 = -0.2 - dd / 2, z1 = -0.2 + dd / 2, x0 = -w / 2, x1 = w / 2, o = EDGEOFF, e = o + EDGEW / 2;
  if (s === 'N') return { ax: x0 - e, az: z0 - o, bx: x1 + e, bz: z0 - o, dir: 'x' };
  if (s === 'S') return { ax: x0 - e, az: z1 + o, bx: x1 + e, bz: z1 + o, dir: 'x' };
  if (s === 'W') return { ax: x0 - o, az: z0 - o + EDGEW / 2, bx: x0 - o, bz: z1 + o - EDGEW / 2, dir: 'z' };
  return { ax: x1 + o, az: z0 - o + EDGEW / 2, bx: x1 + o, bz: z1 + o - EDGEW / 2, dir: 'z' };
};
// Teile eines Bauwerks nach Farbe zu je einem Mesh zusammenfassen: items = [Geometrie, Matrix4, Farbe]
const edgeMesh = (items, mats) => {
  const by = {};
  items.forEach(([geo, M, c]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M); const o = by[c] || (by[c] = { pos: [], nor: [] }); o.pos.push(...g.attributes.position.array); o.nor.push(...g.attributes.normal.array); g.dispose(); });
  return Object.keys(by).map((c) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(by[c].pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(by[c].nor, 3)); const m = new THREE.Mesh(geo, mats[c]); return m; });
};
const EINC = STYLE.g('bauten'); // Farben der Einfassungen im Stil-Paket (00d-stil-bauten.js)
const EDGESTONE = EINC.kantenStein, EDGEBAMBOO = EINC.kantenBambus;
const edgeBox = new THREE.BoxGeometry(1, 1, 1), edgeCyl = new THREE.CylinderGeometry(1, 1, 1, 6);
const edgeSide = (kind, s, soilCol) => {
  const g = edgeSeg(s), L = Math.hypot(g.bx - g.ax, g.bz - g.az), ux = (g.bx - g.ax) / L, uz = (g.bz - g.az) / L, nx = uz, nz = -ux, ang = Math.atan2(-uz, ux);
  let q = 311 + s.charCodeAt(0) * 17; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const items = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // Stück setzen: u entlang der Strecke, v quer dazu (nach außen), Mitte in der Höhe y, Maße l (längs), h (hoch), t (quer), Drehung um die Hochachse
  const put = (geo, c, u, v, y, l, h, t, rot, tilt) => { P.set(g.ax + ux * u + nx * v, y, g.az + uz * u + nz * v); Q.setFromEuler(E.set(tilt || 0, ang + (rot || 0), 0, 'YXZ')); S.set(l, h, t); items.push([geo, M.clone().compose(P, Q, S), c]); };
  let mats;
  if (kind === 'trockenmauer') {
    // Regionale Bruchsteinmauer (muro a secco): warme, harmonische Naturtöne statt harter Kontraste
    const wp = (typeof REG !== 'undefined' && REG && REG.props && Array.isArray(REG.props.wallStones) && REG.props.wallStones.length) ? REG.props.wallStones : EDGESTONE;
    mats = wp.map((c) => lam(c));
    const hScale = 0.72; // angenehme Terrassen-Mauerhöhe (~0,52 m)
    let y0 = 0;
    for (let c = 0; c < 3; c++) {
      const hc = (0.16 + 0.015 * (c === 1 ? 1 : 0)) * hScale, dep = EDGEW - 0.035 * c;
      for (let u = c % 2 ? -0.14 : 0; u < L;) {
        const l0 = 0.28 + 0.28 * r(), l = Math.min(l0, L - Math.max(0, u)), u0 = Math.max(0, u), h = hc * (0.9 + 0.16 * r());
        if (l > 0.08) put(edgeBox, Math.floor(r() * mats.length), u0 + l / 2, (r() - 0.5) * 0.025, y0 + h / 2, l - 0.008, h, dep * (0.95 + 0.08 * r()), (r() - 0.5) * 0.05);
        u += l0;
      }
      y0 += hc;
    }
    for (let u = 0; u < L;) { const l0 = 0.36 + 0.28 * r(), l = Math.min(l0, L - u), h = 0.055; if (l > 0.08) put(edgeBox, Math.floor(r() * mats.length), u + l / 2, (r() - 0.5) * 0.015, y0 + h / 2 - 0.004, l - 0.006, h, EDGEW * 1.04, (r() - 0.5) * 0.03); u += l0; }
  } else if (kind === 'jaegerzaun') {
    // Klassischer deutscher Jägerzaun (Scherenzaun): Holzpfosten, zwei Querriegel und gekreuzte Diagonal-Latten
    mats = [lam(TOPF.holz), lam(TOPF.holz), lam(TOPF.holz), lam(TOPF.holz)];
    const h = 0.72, postSp = 1.6, nPosts = Math.max(2, Math.round(L / postSp));
    for (let i = 0; i <= nPosts; i++) {
      const u = (L / nPosts) * i;
      put(edgeBox, 0, u, 0, h / 2 + 0.04, 0.075, h + 0.08, 0.075, 0, 0);
      put(edgeBox, 3, u, 0, h + 0.095, 0.095, 0.03, 0.095, 0, 0);
    }
    // Zwei waagerechte Riegel
    [0.2, 0.56].forEach((y) => put(edgeBox, 1, L / 2, -0.02, y, L, 0.05, 0.035, 0, 0));
    // Gekreuzte Diagonal-Latten (Scherenzaun-Muster in der Zaunebene)
    const pSp = 0.24, nP = Math.floor(L / pSp);
    for (let i = 0; i <= nP; i++) {
      const u = i * pSp + (L - nP * pSp) / 2;
      if (u > 0.08 && u < L - 0.08) {
        [0.48, -0.48].forEach((angZ, k) => {
          P.set(g.ax + ux * u + nx * (k ? 0.034 : 0.016), h * 0.5, g.az + uz * u + nz * (k ? 0.034 : 0.016));
          Q.setFromEuler(E.set(0, ang, angZ, 'YXZ'));
          S.set(0.042, h * 1.06, 0.02);
          items.push([edgeBox, M.clone().compose(P, Q, S), k ? 3 : 2]);
        });
      }
    }
  } else {
    // Bambuszaun: dicht gestellte Stangen verschiedener Länge, außen und innen zwei Querstangen mit dunklen Bindungen
    mats = EDGEBAMBOO.map((c) => lam(c)); mats.push(lam(EINC.bambusBand), lam(EINC.bambusLaub));
    const sp = 0.085, n = Math.floor(L / sp);
    for (let i = 0; i <= n; i++) { const u = i * sp + (L - n * sp) / 2, h = 0.92 + 0.14 * r(), rad = 0.019 + 0.006 * r(); put(edgeCyl, Math.floor(r() * 3), u, (r() - 0.5) * 0.02, h / 2, rad, h, rad, 0, 0); }
    [0.26, 0.7].forEach((y) => [-1, 1].forEach((f) => {
      const v = f * 0.045;
      P.set(g.ax + ux * L / 2 + nx * v, y, g.az + uz * L / 2 + nz * v); Q.setFromEuler(E.set(0, ang, Math.PI / 2, 'YXZ')); S.set(0.026, L, 0.026); items.push([edgeCyl, M.clone().compose(P, Q, S), 4]);
      for (let i = 1; i < n; i += 3) put(edgeBox, 3, i * sp + (L - n * sp) / 2, v + f * 0.012, y, 0.04, 0.045, 0.03, 0, 0);
    }));
  }
  const G = new THREE.Group(); G.userData.mats = mats;
  edgeMesh(items, mats).forEach((m) => G.add(m));
  return G;
};
let edgeK = '';
const edgeTick = () => {
    const kind = REG.edge, hs = (GARD.hedges || []).map((H) => H.s).join(''), key = [kind, GARD.lawn.w, GARD.lawn.d, hs, st.roots, (typeof REGK !== 'undefined' ? REGK : 'sued')].join('|');
    if (typeof pergolaG !== 'undefined') pergolaG.visible = !st.roots;
    if (typeof houseG !== 'undefined') { houseG.visible = !st.roots; if (!st.roots && typeof houseSeasonTick === 'function') houseSeasonTick(); }
  if (key !== edgeK) {
    edgeK = key;
    Object.keys(EDGE3).forEach((s) => { const G = EDGE3[s]; if (!G) return; scene.remove(G); G.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); (G.userData.mats || []).forEach((m) => m.dispose()); EDGE3[s] = null; });
    while (EDGESOIL.children.length) { const o = EDGESOIL.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    if (st.roots || (kind !== 'trockenmauer' && kind !== 'bambus' && kind !== 'jaegerzaun')) return;
    const rp = (typeof REG !== 'undefined' && REG && REG.props) || {};
    const baseCol = rp.wallBase || (EINC.kantenSockel != null ? EINC.kantenSockel : GRD.soil[0]);
    const baseSides = Array.isArray(REG.edgeSides) ? REG.edgeSides : ['N', 'W', 'O', 'S'];
    const sides = baseSides.filter((s) => !hs.includes(s)), soilM = lam(baseCol);
    sides.forEach((s) => {
      const G = edgeSide(kind, s); scene.add(G); EDGE3[s] = G;
      // Erd-/Steinstreifen unter der Einfassung (knapp unter dem Rasen), damit sie sauber aufsitzt
      const g = edgeSeg(s), w = g.dir === 'x' ? Math.abs(g.bx - g.ax) : EDGEW + 0.3, d = g.dir === 'x' ? EDGEW + 0.3 : Math.abs(g.bz - g.az);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), soilM); m.position.set((g.ax + g.bx) / 2, -0.09, (g.az + g.bz) / 2); EDGESOIL.add(m);
    });
    // die Ecken des Rasens sind rund: Sockel dahinter nur an belegten Seiten füllen
    if (sides.length) {
      const e = GARD.lawn, cx = e.w / 2, cz = e.d / 2;
      [[-1, -1, 'N', 'W'], [1, -1, 'N', 'O'], [-1, 1, 'S', 'W'], [1, 1, 'S', 'O']].forEach(([sx, sz, s1, s2]) => {
        if (!sides.includes(s1) && !sides.includes(s2)) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.8), soilM); m.position.set(sx * (cx - 0.3), -0.09, -0.2 + sz * (cz - 0.3)); EDGESOIL.add(m);
      });
    }
  }
  // Seiten zwischen Kamera und Garten werden als saubere niedrige Terrassenkante abgesenkt (keine durchscheinende Klötzchen-Suppe)
  const cd = camDir(st.az, st.el), L = Math.hypot(cd.x, cd.z) || 1;
  Object.keys(EDGE3).forEach((s) => {
    const G = EDGE3[s]; if (!G) return;
    const f = (HNORM[s][0] * cd.x + HNORM[s][1] * cd.z) / L, front = f > 0.3 && st.el < 70;
    if (kind === 'trockenmauer') {
      const sy = front ? 0.24 : 1;
      if (G.scale.y !== sy) G.scale.y = sy;
      return;
    }
    const op = front ? 0.3 : 1;
    if (G.userData.op === op) return;
    G.userData.op = op; G.userData.mats.forEach((m) => { m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1; m.needsUpdate = true; });
  });
};
// Regionale Pergola (REG.pergola = { x, z, w, d, h }, z. B. Wein-/Olivenlaube über der Piazza in Ligurien)
const pergolaG = new THREE.Group(); scene.add(pergolaG);
const buildPergola = () => {
  while (pergolaG.children.length) { const c = pergolaG.children.pop(); if (c.geometry) c.geometry.dispose(); }
  const pg = typeof REG !== 'undefined' && REG && REG.pergola;
  if (!pg || st.roots) return;
  const w = pg.w || 2.1, d = pg.d || 1.6, h = pg.h || 2.3, y0 = pg.y || 0, pz = -0.2 - GARD.lawn.d / 2 + t3Tiefe() + pg.zN; // zN: Abstand der Mitte vom Nordrand
  const woodM = lam(pg.wood || TOPF.holz), leafM = lam(pg.leaf || TOPF.waldgruen), leafL = lam(pg.leaf2 || TOPF.schiefer);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), woodM);
    post.position.set(pg.x + sx * (w / 2 - 0.06), y0 + h / 2, pz + sz * (d / 2 - 0.06));
    pergolaG.add(post);
  });
  [-1, 1].forEach((sz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.08, 0.07), woodM);
    beam.position.set(pg.x, y0 + h, pz + sz * (d / 2 - 0.06)); pergolaG.add(beam);
  });
  const n = Math.max(5, Math.round(w / 0.52));
  for (let i = 0; i < n; i++) {
    const rx = pg.x - w / 2 + (w / (n - 1)) * i;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, d + 0.22), woodM);
    slat.position.set(rx, y0 + h + 0.05, pz); pergolaG.add(slat);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), i % 2 ? leafM : leafL);
    bush.scale.set(1.1, 0.34, 1.8); bush.position.set(rx, y0 + h + 0.11, pz + (i % 2 ? -0.25 : 0.25));
    pergolaG.add(bush);
  }
};
buildPergola();

// Regionales Wohnhaus (REG.house), in Japan am Westrand mit der Veranda davor
// Ermöglicht z. B. das Tōhoku-Bauernhaus (Little Forest) mit Engawa, Schuppen-Holz, Wellblech-Vordach,
// festgestampfter Erde davor, Feuerholz, Eimern, saisonalen Hoshigaki (Kaki) und Waldrand im Rücken,
// während West-, Ost- und Südrand offen zu den Hügeln bleiben.
const houseG = new THREE.Group(); scene.add(houseG);
const HOUSEM = 1.75;
let houseHoshi = null, houseSnow = null, houseKey = '';
const houseSeasonTick = () => {
  if (!houseG.children.length) return;
  const d = typeof st !== 'undefined' ? st.day : 150;
  if (houseHoshi) houseHoshi.visible = (d >= 265 && d <= 345);
  if (houseSnow) {
    let cov = 0;
    try { cov = (typeof wxNow !== 'undefined' && wxNow) ? wxNow.cover : 0; } catch (e) { cov = 0; }
    houseSnow.visible = cov > 0.12;
  }
};
const buildHouse = () => {
  const h = typeof REG !== 'undefined' && REG && REG.house;
  const key = [h ? 1 : 0, GARD.lawn.w, GARD.lawn.d, t3Tiefe(), (typeof REGK !== 'undefined' ? REGK : 'sued'), st.roots].join('|');
  if (key === houseKey) return;
  houseKey = key;
  while (houseG.children.length) {
    const c = houseG.children.pop();
    c.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m && m.dispose()); } });
  }
  houseHoshi = null; houseSnow = null;
  if (!h || st.roots) return;
  houseG.position.set(0, 0, 0); houseG.rotation.y = 0; houseG.scale.setScalar(1);
  if (h.kind === 'lig') { buildLigTerrace(h); return; }
  if (h.kind === 'sued') { buildSuedBackdrop(); return; }
  // Das Haus steht am Westrand, die Längsseite zum Garten (Etappe F5). Es ist in Bastelgröße gezeichnet; die Gruppe streckt es auf echte Maße.
  // Die Veranda davor ist der Schuppen der Region und entsteht in 60b-schuppen.js (engawaBuild).
  const hx = 0;
  houseG.position.set(-GARD.lawn.w / 2, 0, -0.2); houseG.rotation.y = Math.PI / 2; houseG.scale.setScalar(HOUSEM);
  const w = h.w || 4.6, d = h.d || 1.55, pD = 0.6, pY = 0.18;
  const zWall = -0.03; // Fassade direkt am Rand des Gartens
  const zBody = zWall - d / 2;
  const addBox = (parent, bw, bh, bd, col, x, y, z, rx, rz, ry, extra) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), lam(col, extra));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  };
  const col = Object.assign({
    wall: TOPF.dunkelholz, upper: TOPF.sand, roof: TOPF.holz, porchRoof: TOPF.schieferblau,
    porchWood: TOPF.holz, post: TOPF.dunkelholz, frame: TOPF.creme, glass: TOPF.sand,
    stone: TOPF.schiefer, dirt: TOPF.holz, bucket: TOPF.ocker, kaki: TOPF.terrakotta,
    cedar: TOPF.dunkelholz, cedarDark: TOPF.kohle, bush: TOPF.waldgruen, bushLight: TOPF.waldgruen
  }, h.col || {});


  // Hauptkörper Erdgeschoss (schlankeres, leichteres Bauernhaus) + Sockel
  const h1 = 1.25, h2 = 0.52;
  addBox(houseG, w + 0.12, 0.18, d + 0.12, col.stone, hx, 0.09, zBody);
  addBox(houseG, w, h1, d, col.wall, hx, 0.18 + h1 / 2, zBody);
  // Niedriges Obergeschoss / Dachgaube (helleres Grau-Salbei, deutlich dezenter)
  const w2 = w * 0.78, d2 = d * 0.82;
  addBox(houseG, w2, h2, d2, col.upper, hx + 0.04, 0.18 + h1 + h2 / 2, zBody - 0.06);
  // Dunkle Eckpfosten
  [-1, 1].forEach((sx) => {
    addBox(houseG, 0.085, h1 + 0.04, 0.085, col.post, hx + sx * (w / 2), 0.18 + h1 / 2, zWall - 0.02);
  });


  // Schmales oberes Fensterband
  const uWinW = w2 * 0.48, uWinY = 0.18 + h1 + 0.26, uWinZ = zBody - 0.06 + d2 / 2 + 0.02;
  addBox(houseG, uWinW + 0.06, 0.34, 0.04, col.frame, hx + 0.04, uWinY, uWinZ);
  addBox(houseG, uWinW, 0.26, 0.028, col.glass, hx + 0.04, uWinY, uWinZ + 0.014).userData.winGlow = 1;
  [-uWinW * 0.17, uWinW * 0.17].forEach((ox) => addBox(houseG, 0.025, 0.28, 0.04, col.frame, hx + 0.04 + ox, uWinY, uWinZ + 0.022));

  // Flaches, leichteres Hauptdach
  const rY = 0.18 + h1 + h2, rPeak = 0.68, rHalfD = d2 / 2 + 0.42, slLen = Math.hypot(rHalfD, rPeak), slAng = Math.atan2(rPeak, rHalfD);
  const rW = w2 + 0.55;
  [-1, 1].forEach((sz) => {
    addBox(houseG, rW, 0.065, slLen + 0.05, col.roof, hx + 0.04, rY + rPeak / 2 - 0.02, zBody - 0.06 + sz * (rHalfD / 2), sz * slAng, 0, 0);
  });
  addBox(houseG, rW + 0.03, 0.08, 0.13, TOPF.holz, hx + 0.04, rY + rPeak + 0.01, zBody - 0.06);
  // Giebelfüllung links/rechts
  [-1, 1].forEach((sx) => {
    const gs = new THREE.Shape([new THREE.Vector2(-d2 / 2, 0), new THREE.Vector2(d2 / 2, 0), new THREE.Vector2(0, rPeak - 0.05)]);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.07, bevelEnabled: false });
    gg.rotateY(Math.PI / 2);
    const gm = new THREE.Mesh(gg, lam(col.upper));
    gm.position.set(hx + 0.04 + sx * (w2 / 2 - 0.035) - 0.035, rY, zBody - 0.06);
    houseG.add(gm);
  });

  const prY = 0.18 + h1 - 0.1; // unter dem Vordach der Veranda
  // Saisonale Hoshigaki (aufgehängte orange Kakis unter dem Vordach im Herbst)
  houseHoshi = new THREE.Group();
  for (let s = 0; s < 5; s++) {
    const sx = hx - 0.6 + s * 0.3;
    addBox(houseHoshi, 0.01, 0.36, 0.01, TOPF.sand, sx, prY - 0.28, zWall + pD);
    for (let k = 0; k < 3; k++) {
      const fruit = new THREE.Mesh(new THREE.IcosahedronGeometry(0.038, 0), lam(col.kaki));
      fruit.position.set(sx, prY - 0.21 - k * 0.09, zWall + pD);
      houseHoshi.add(fruit);
    }
  }
  houseG.add(houseHoshi);

  // Schnee auf beiden Seiten des Hausdachs (Vordach: dachSchnee in 60b-schuppen.js)
  houseSnow = new THREE.Group();
  [-1, 1].forEach((sz) => addBox(houseSnow, rW + 0.03, 0.05, slLen + 0.05, TOPF.schnee, hx + 0.04, rY + rPeak / 2 + 0.038, zBody - 0.06 + sz * rHalfD / 2, sz * slAng, 0, 0));
  addBox(houseSnow, rW + 0.05, 0.05, 0.16, TOPF.schnee, hx + 0.04, rY + rPeak + 0.07, zBody - 0.06);
  houseSnow.children.forEach((m) => m.material.color.set(STYLE.topf.schnee)); houseSnow.visible = false;
  houseG.add(houseSnow);

  houseSeasonTick();
};
const buildLigTerrace = (h) => {
  const lw = GARD.lawn.w, ld = GARD.lawn.d;
  const t3 = t3Tiefe(), zN = -0.2 - ld / 2, z0 = zN + t3, z1 = -0.2 + ld / 2; // z0: Nordkante der zweiten Terrasse; dahinter liegt nach der Erweiterung die dritte
  const ty = h.terraceY || 0.34;
  const tD = h.terraceD || 2.4, kx = lw / 10.2; // kx: Büschel und Becken wandern mit der Breite des Gartens
  const zEdge = z0 + tD; // Front edge of upper fascia
  const addBox = (parent, bw, bh, bd, col, x, y, z, rx, rz, ry) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), lam(col));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; if (ry) m.rotation.y = ry;
    parent.add(m); return m;
  };
  const stones = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones) || [TOPF.sand, TOPF.sand, TOPF.sand, TOPF.lehm, TOPF.sand, TOPF.lehm];
  let q = 421; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const addStoneRow = (parent, xA, xB, zFace, yBot, rowH, depth) => {
    for (let x = xA; x < xB;) {
      const bw = Math.min(0.42 + rr() * 0.42, xB - x);
      if (bw < 0.08) break;
      const col = stones[Math.floor(rr() * stones.length)];
      addBox(parent, bw - 0.012, rowH * (0.88 + rr() * 0.14), depth * (0.94 + rr() * 0.12), col, x + bw / 2, yBot + rowH / 2, zFace + (rr() - 0.5) * 0.02);
      x += bw;
    }
  };
  const addTuft = (parent, x, y, z, col, s) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 * (s || 1), 0), lam(col));
    m.scale.set(1.3, 0.72, 0.95);
    m.position.set(x, y, z);
    m.rotation.set(rr(), rr(), rr());
    parent.add(m);
  };
  const addPot = (parent, x, y, z, s) => {
    const sc = s || 1;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.12 * sc, 0.28 * sc, 10), lam(TOPF.bronze));
    pot.position.set(x, y + 0.14 * sc, z); parent.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * sc, 0.19 * sc, 0.05 * sc, 10), lam(TOPF.holz));
    rim.position.set(x, y + 0.27 * sc, z); parent.add(rim);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.21 * sc, 0), lam(TOPF.waldgruen));
    leaf.scale.set(1, 0.92, 1); leaf.position.set(x, y + 0.44 * sc, z); parent.add(leaf);
    // Winzige Zitronen im Laub
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + rr() * 0.5;
      const lm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.036 * sc, 0), lam(TOPF.ocker));
      lm.position.set(x + Math.cos(a) * 0.15 * sc, y + 0.42 * sc + (i % 2) * 0.06, z + Math.sin(a) * 0.15 * sc);
      parent.add(lm);
    }
  };

  // 1. Obere Terrasse (fascia alta) auf y = +0.34 m mit warmem Schotter/Erde-Belag & Ardesia-Randplatten
  addBox(houseG, lw, ty, tD, TOPF.sand, 0, ty / 2, z0 + tD / 2);
  // Schiefer-/Ardesia-Bodenplatten unter der Pergola-Sitzecke im Osten
  { const pg = REG.pergola || { x: 2.55 * kx, w: 2.9, d: 1.5 }; addBox(houseG, pg.w + 0.2, 0.025, Math.min(tD - 0.3, pg.d + 0.1), TOPF.lehm, pg.x, ty + 0.012, z0 + tD / 2 + 0.05); }
  // Niedrige Trockenmauer-Stützkante vorn an der oberen Terrasse (mit Lücke für die Steintreppe bei x = -0.35)
  const stX = -0.15, stW = 1.1;
  addStoneRow(houseG, -lw / 2, stX - stW / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(houseG, -lw / 2, stX - stW / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  addStoneRow(houseG, stX + stW / 2, lw / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(houseG, stX + stW / 2, lw / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  // Flache Stein-Deckplatten (Kopfsteine)
  addBox(houseG, (stX - stW / 2) - (-lw / 2), 0.045, 0.28, TOPF.sand, (-lw / 2 + (stX - stW / 2)) / 2, ty + 0.02, zEdge);
  addBox(houseG, (lw / 2) - (stX + stW / 2), 0.045, 0.28, TOPF.sand, (lw / 2 + (stX + stW / 2)) / 2, ty + 0.02, zEdge);

  // 2. Flache, rustikale Naturstein-Trittstufen (scaletta) hinunter zur unteren Arbeits-Terrasse
  for (let s = 0; s < 3; s++) {
    const sy = ty * ((3 - s) / 3);
    const sz = zEdge + 0.1 + s * 0.28;
    const sc = s % 2 ? TOPF.schiefer : TOPF.schiefer;
    // Unterbau (trocken verlegte Steinkante) + flache überstehende Trittplatte
    addBox(houseG, stW - 0.04, sy - 0.03, 0.22, TOPF.schiefer, stX, (sy - 0.03) / 2, sz);
    addBox(houseG, stW + 0.06, 0.045, 0.30, sc, stX, sy - 0.015, sz, 0, 0, (s - 1) * 0.012);
  }
  // Rosmarin- & Kapernbüschel an der inneren Stützmauer
  [-3.8, -2.6, -1.2, 0.9, 2.2, 3.6].forEach((tx, i) => {
    tx *= kx; addTuft(houseG, tx, ty - 0.04, zEdge + 0.14, i % 2 ? TOPF.waldgruen : TOPF.waldgruen, 0.85 + rr() * 0.35);
    if (i % 2 === 0) addTuft(houseG, tx + 0.18, ty - 0.12, zEdge + 0.15, TOPF.papier, 0.28); // kleine weiße Kapernblüte
  });

  // 3. Hohe nördliche Trockenmauer (muro a secco) als Rückhalt für den Berghang
  const nwZ = z0 - 0.18, nwH = 1.25, by = t3 ? ty + T3H : ty, bz = zN - 0.18; // by, bz: Fuß und Lage der hohen Mauer am Hang
  for (let r = 0; r < 5; r++) {
    addStoneRow(houseG, -lw / 2 - 0.25, lw / 2 + 0.25, bz, by + r * (nwH / 5), nwH / 5, 0.42 - r * 0.025);
  }
  addBox(houseG, lw + 0.6, 0.07, 0.38, TOPF.sand, 0, by + nwH + 0.03, bz);
  if (t3) { // dritte Terrasse: Boden, Stützmauer mit Lücke und Treppe
    addBox(houseG, lw, by, t3, TOPF.sand, 0, by / 2, zN + t3 / 2);
    [[-lw / 2, stX - stW / 2], [stX + stW / 2, lw / 2]].forEach(([a, b]) => { for (let r = 0; r < 3; r++) addStoneRow(houseG, a, b, z0, ty + r * T3H / 3, T3H / 3, 0.24 - r * 0.01); addBox(houseG, b - a, 0.045, 0.28, TOPF.sand, (a + b) / 2, by + 0.02, z0); });
    for (let s = 0; s < 4; s++) { const sy = T3H * (4 - s) / 4, sz = z0 + 0.12 + s * 0.26; addBox(houseG, stW - 0.04, sy - 0.03, 0.24, TOPF.schiefer, stX, ty + (sy - 0.03) / 2, sz); addBox(houseG, stW + 0.06, 0.045, 0.3, TOPF.schiefer, stX, ty + sy - 0.015, sz, 0, 0, (s % 2 - 0.5) * 0.02); }
    [-4.1, -1.9, 1.5, 3.9].forEach((tx, i) => addTuft(houseG, tx * kx, by - 0.05, z0 + 0.15, TOPF.waldgruen, 0.8 + (i % 2) * 0.3));
  }
  // Überhängender Rosmarin & Kapern oben auf der Nordmauer
  [-4.4, -3.5, -2.4, 1.8, 3.2, 4.3].forEach((tx, i) => {
    tx *= kx; addTuft(houseG, tx, by + nwH + 0.06, bz + 0.15, i % 2 ? TOPF.waldgruen : TOPF.waldgruen, 1.1 + rr() * 0.35);
  });

  // 4. Offen gehaltene obere Terrasse außerhalb des Dorfs (kein Wohnhaus/Rustico — nur Pergola, Vasca & Schuppen):
  // Zusätzliche überhängende Rosmarin- & Kapernpolster in der Mitte der Trockenmauer
  [-1.25, -0.35, 0.55].forEach((tx, i) => {
    addTuft(houseG, tx, by + nwH + 0.06, bz + 0.16, i % 2 ? TOPF.waldgruen : TOPF.waldgruen, 1.05 + rr() * 0.3);
    if (i === 1) addTuft(houseG, tx + 0.12, by + nwH * 0.58, bz + 0.22, TOPF.papier, 0.3);
  });

  // 5. Eingebaute steinerne Vasca (Wasserbecken an der Nordmauer westlich der Treppe)
  const vx = -2.95 * kx, vz = nwZ + 0.55, vw = 1.48, vd = 0.78, vh = 0.52;
  addBox(houseG, vw, vh, vd, TOPF.sand, vx, ty + vh / 2, vz);
  addBox(houseG, vw + 0.06, 0.06, vd + 0.06, TOPF.sand, vx, ty + vh + 0.02, vz);
  const vascaW = addBox(houseG, vw - 0.18, 0.04, vd - 0.18, TOPF.schieferblau, vx, ty + vh + 0.032, vz);
  vascaW.material.roughness = 0.25; vascaW.userData.vasca = 1; // leer ist es ohne Wasserspiegel (63-wetter.js)

  // 6. Terrakotta-Zitronentöpfe (conche) an Vasca, Treppe & Pergola
  addPot(houseG, -1.75 * kx, ty, nwZ + 0.45, 0.98);
  addPot(houseG, 0.72, ty, nwZ + 0.45, 0.92);
  addPot(houseG, stX - stW / 2 - 0.26, ty, zEdge - 0.16, 0.85);
  addPot(houseG, stX + stW / 2 + 0.26, ty, zEdge - 0.16, 0.85);

  // 7. Tiefe Trockenmauer-Schürze an der Süd-Kliffkante (zeigt deutlich den steilen Küstenhang!)
  const skH = 0.92;
  for (let r = 0; r < 4; r++) {
    addStoneRow(houseG, -lw / 2, lw / 2, z1 + 0.04, -skH + r * (skH / 4), skH / 4, 0.28);
  }
  // Niedrige südliche Steinbrüstung (lässt freien Blick auf das Meer!)
  addBox(houseG, lw + 0.06, 0.12, 0.26, TOPF.sand, 0, 0.06, z1 + 0.04);
  [-4.2, -2.5, -0.6, 1.4, 3.3, 4.4].forEach((tx, i) => {
    tx *= kx; addTuft(houseG, tx, 0.02, z1 + 0.16, i % 2 ? TOPF.waldgruen : TOPF.schiefer, 0.8 + rr() * 0.35);
  });

};
const buildSuedBackdrop = () => {};
buildHouse();

