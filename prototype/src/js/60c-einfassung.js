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
    if (st.roots || (kind !== 'trockenmauer' && kind !== 'bambus')) return;
    const rp = (typeof REG !== 'undefined' && REG && REG.props) || {};
    const baseCol = rp.wallBase || (EINC.kantenSockel != null ? EINC.kantenSockel : GRD.soil[0]);
    const sides = ['N', 'W', 'O', 'S'].filter((s) => !hs.includes(s)), soilM = lam(baseCol);
    sides.forEach((s) => {
      const G = edgeSide(kind, s); scene.add(G); EDGE3[s] = G;
      // Erd-/Steinstreifen unter der Einfassung (knapp unter dem Rasen), damit sie sauber aufsitzt
      const g = edgeSeg(s), w = g.dir === 'x' ? Math.abs(g.bx - g.ax) : EDGEW + 0.3, d = g.dir === 'x' ? EDGEW + 0.3 : Math.abs(g.bz - g.az);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), soilM); m.position.set((g.ax + g.bx) / 2, -0.09, (g.az + g.bz) / 2); EDGESOIL.add(m);
    });
    // die Ecken des Rasens sind rund: Sockel dahinter füllen
    const e = GARD.lawn, cx = e.w / 2, cz = e.d / 2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.8), soilM); m.position.set(sx * (cx - 0.3), -0.09, -0.2 + sz * (cz - 0.3)); EDGESOIL.add(m); });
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
  const w = pg.w || 2.1, d = pg.d || 1.6, h = pg.h || 1.85, y0 = pg.y || 0;
  const woodM = lam(pg.wood || '#7d6245'), leafM = lam(pg.leaf || '#637e4a'), leafL = lam(pg.leaf2 || '#7c9660');
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), woodM);
    post.position.set(pg.x + sx * (w / 2 - 0.06), y0 + h / 2, pg.z + sz * (d / 2 - 0.06));
    pergolaG.add(post);
  });
  [-1, 1].forEach((sz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.08, 0.07), woodM);
    beam.position.set(pg.x, y0 + h, pg.z + sz * (d / 2 - 0.06)); pergolaG.add(beam);
  });
  const n = Math.max(5, Math.round(w / 0.52));
  for (let i = 0; i < n; i++) {
    const rx = pg.x - w / 2 + (w / (n - 1)) * i;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, d + 0.22), woodM);
    slat.position.set(rx, y0 + h + 0.05, pg.z); pergolaG.add(slat);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), i % 2 ? leafM : leafL);
    bush.scale.set(1.1, 0.34, 1.8); bush.position.set(rx, y0 + h + 0.11, pg.z + (i % 2 ? -0.25 : 0.25));
    pergolaG.add(bush);
  }
};
buildPergola();

// Regionales Wohnhaus mit überdachter Veranda/Engawa am Nordrand (REG.house)
// Ermöglicht z. B. das Tōhoku-Bauernhaus (Little Forest) mit Engawa, Schuppen-Holz, Wellblech-Vordach,
// festgestampfter Erde davor, Feuerholz, Eimern, saisonalen Hoshigaki (Kaki) und Waldrand im Rücken,
// während West-, Ost- und Südrand offen zu den Hügeln bleiben.
const houseG = new THREE.Group(); scene.add(houseG);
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
  const key = [h ? 1 : 0, GARD.lawn.w, GARD.lawn.d, (typeof REGK !== 'undefined' ? REGK : 'sued'), st.roots].join('|');
  if (key === houseKey) return;
  houseKey = key;
  while (houseG.children.length) {
    const c = houseG.children.pop();
    c.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m && m.dispose()); } });
  }
  houseHoshi = null; houseSnow = null;
  if (!h || st.roots) return;
  if (h.kind === 'lig') { buildLigTerrace(h); return; }
  const z0 = -0.2 - GARD.lawn.d / 2;
  const hx = h.x || 0;
  const w = h.w || 5.4, d = h.d || 2.0, pD = h.porchD || 0.9, pY = h.porchY || 0.24;
  const zWall = z0 - 0.15; // Südfassade sitzt direkt am Nordrand des Gartens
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
    wall: '#4a3a2e', upper: '#98a193', roof: '#8c4a38', porchRoof: '#4d615c',
    porchWood: '#7a5c42', post: '#3e3026', frame: '#dfd9c8', glass: '#c9d4d1',
    stone: '#7b786e', dirt: '#6f5946', bucket: '#d9be52', kaki: '#e06c28',
    cedar: '#2f4530', cedarDark: '#233524', bush: '#3e5c38', bushLight: '#527345'
  }, h.col || {});

  // Festgestampfter Erdstreifen (Threshold) direkt vor der Engawa
  addBox(houseG, w + 1.2, 0.016, 0.85, col.dirt, hx, 0.004, zWall + pD + 0.3, 0, 0, 0);
  // Trittstein (Kutsunugi-ishi) vor dem linken/mittleren Aufgang
  addBox(houseG, 0.72, 0.09, 0.42, col.stone, hx - 0.55, 0.045, zWall + pD + 0.22, 0, 0.01, -0.02);

  // Hauptkörper Erdgeschoss (dunkles Zedernholz) + Sockel
  const h1 = 1.65, h2 = 1.05;
  addBox(houseG, w + 0.14, 0.22, d + 0.14, col.stone, hx, 0.11, zBody);
  addBox(houseG, w, h1, d, col.wall, hx, 0.22 + h1 / 2, zBody);
  // Obergeschoss (helleres Grau-Salbei wie im Vorbild)
  const w2 = w * 0.84, d2 = d * 0.86;
  addBox(houseG, w2, h2, d2, col.upper, hx + 0.05, 0.22 + h1 + h2 / 2, zBody - 0.08);
  // Dunkle Eckpfosten
  [-1, 1].forEach((sx) => {
    addBox(houseG, 0.1, h1 + 0.06, 0.1, col.post, hx + sx * (w / 2), 0.22 + h1 / 2, zWall - 0.02);
  });

  // Schiebetüren / Shoji-Fenster an der Südfassade (leuchten abends warm)
  const doorW = w * 0.62, doorH = 1.32, doorY = pY + doorH / 2 + 0.02, doorZ = zWall + 0.02;
  addBox(houseG, doorW + 0.12, doorH + 0.08, 0.06, col.post, hx + 0.1, doorY, doorZ - 0.01);
  const panels = 4, pw = doorW / panels;
  for (let i = 0; i < panels; i++) {
    const px = hx + 0.1 - doorW / 2 + pw * (i + 0.5);
    const gl = addBox(houseG, pw - 0.05, doorH - 0.08, 0.03, col.glass, px, doorY, doorZ + 0.015);
    gl.userData.winGlow = 1;
    addBox(houseG, 0.035, doorH, 0.05, col.frame, px - pw / 2 + 0.015, doorY, doorZ + 0.025);
    addBox(houseG, pw - 0.02, 0.035, 0.05, col.frame, px, doorY - 0.16, doorZ + 0.025);
    addBox(houseG, pw - 0.02, 0.035, 0.05, col.frame, px, doorY + 0.24, doorZ + 0.025);
  }
  addBox(houseG, 0.035, doorH, 0.05, col.frame, hx + 0.1 + doorW / 2, doorY, doorZ + 0.025);
  // Linke Holztür (Genkan / Nebeneingang)
  addBox(houseG, 0.72, 1.32, 0.05, col.post, hx - w / 2 + 0.62, doorY, doorZ + 0.01);
  addBox(houseG, 0.58, 0.52, 0.04, col.glass, hx - w / 2 + 0.62, doorY + 0.28, doorZ + 0.022).userData.winGlow = 1;

  // Oberes Fensterband
  const uWinW = w2 * 0.52, uWinY = 0.22 + h1 + 0.48, uWinZ = zBody - 0.08 + d2 / 2 + 0.02;
  addBox(houseG, uWinW + 0.08, 0.58, 0.05, col.frame, hx + 0.05, uWinY, uWinZ);
  addBox(houseG, uWinW, 0.46, 0.03, col.glass, hx + 0.05, uWinY, uWinZ + 0.015).userData.winGlow = 1;
  [-uWinW * 0.17, uWinW * 0.17].forEach((ox) => addBox(houseG, 0.03, 0.48, 0.05, col.frame, hx + 0.05 + ox, uWinY, uWinZ + 0.025));

  // Steiles Hauptdach (rostbraunes Blech/Ziegel wie im Vorbild)
  const rY = 0.22 + h1 + h2, rPeak = 1.12, rHalfD = d2 / 2 + 0.52, slLen = Math.hypot(rHalfD, rPeak), slAng = Math.atan2(rPeak, rHalfD);
  const rW = w2 + 0.65;
  [-1, 1].forEach((sz) => {
    addBox(houseG, rW, 0.08, slLen + 0.06, col.roof, hx + 0.05, rY + rPeak / 2 - 0.02, zBody - 0.08 + sz * (rHalfD / 2), sz * slAng, 0, 0);
  });
  addBox(houseG, rW + 0.04, 0.1, 0.16, '#5c3125', hx + 0.05, rY + rPeak + 0.02, zBody - 0.08);
  // Giebelfüllung links/rechts (einfache schräge Holzkeile)
  [-1, 1].forEach((sx) => {
    const gs = new THREE.Shape([new THREE.Vector2(-d2 / 2, 0), new THREE.Vector2(d2 / 2, 0), new THREE.Vector2(0, rPeak - 0.06)]);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.08, bevelEnabled: false });
    gg.rotateY(Math.PI / 2);
    const gm = new THREE.Mesh(gg, lam(col.upper));
    gm.position.set(hx + 0.05 + sx * (w2 / 2 - 0.04) - 0.04, rY, zBody - 0.08);
    houseG.add(gm);
  });

  // Überdachte Engawa-Veranda (Südseite zum Garten hin)
  const pZ = zWall + pD / 2;
  // Holzdeck auf Pfosten & Punktfundamenten
  addBox(houseG, w, 0.08, pD, col.porchWood, hx, pY - 0.04, pZ);
  // Einzelne Dielenfugen für subtile Handwerklichkeit
  for (let i = 1; i < 4; i++) addBox(houseG, w - 0.04, 0.006, 0.02, col.post, hx, pY + 0.002, zWall + (pD / 4) * i);
  // Unterbau-Pfosten & Steine
  const postXs = [-w / 2 + 0.14, -w / 6, w / 6, w / 2 - 0.14];
  postXs.forEach((ox) => {
    addBox(houseG, 0.11, pY - 0.08, 0.11, col.post, hx + ox, (pY - 0.08) / 2, zWall + pD - 0.12);
    addBox(houseG, 0.18, 0.06, 0.18, col.stone, hx + ox, 0.03, zWall + pD - 0.12);
  });
  // Dünne Vordach-Stützen
  [-w / 2 + 0.12, w / 2 - 0.12, -w / 4].forEach((ox) => {
    addBox(houseG, 0.075, h1 - pY + 0.02, 0.075, col.post, hx + ox, pY + (h1 - pY) / 2, zWall + pD - 0.06);
  });
  // Tief gezogenes Wellblech-Vordach (grünlich-grau wie auf dem Foto)
  const prD = pD + 0.42, prY = 0.22 + h1 - 0.06;
  addBox(houseG, w + 0.56, 0.055, prD, col.porchRoof, hx, prY, zWall + prD / 2 - 0.14, 0.16, 0, 0);
  // Stirnbrett / Regenrinne vorn
  addBox(houseG, w + 0.56, 0.06, 0.04, col.post, hx, prY - Math.sin(0.16) * (prD / 2), zWall + prD - 0.14);

  // Arbeits-Details unter dem Vordach (wie Little Forest):
  // Gestapelte gelbe Eimer links am Veranda-Eck
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.26, 10), lam(col.bucket));
  b1.position.set(hx - w / 2 - 0.18, 0.13, zWall + 0.42); houseG.add(b1);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.24, 10), lam(col.bucket));
  b2.position.set(hx - w / 2 - 0.16, 0.36, zWall + 0.4); houseG.add(b2);
  // Feuerholzstapel rechts unter dem Vordach
  for (let row = 0; row < 3; row++) for (let c = 0; c < 4; c++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.36, 6), lam(c % 2 ? '#6e5038' : '#573f2c'));
    log.rotation.x = Math.PI / 2;
    log.position.set(hx + w / 2 + 0.08 + c * 0.11, 0.06 + row * 0.1, zWall + 0.18);
    houseG.add(log);
  }
  // Trockenbrett mit Kräutern/Rettich auf der Engawa-Kante
  addBox(houseG, 0.46, 0.025, 0.3, '#b5966d', hx + 1.95, pY + 0.015, zWall + pD - 0.22);
  addBox(houseG, 0.32, 0.03, 0.14, '#7d9e58', hx + 1.95, pY + 0.04, zWall + pD - 0.22);

  // Saisonale Hoshigaki (aufgehängte orange Kakis unter dem Vordach im Herbst)
  houseHoshi = new THREE.Group();
  for (let s = 0; s < 5; s++) {
    const sx = hx - 0.15 + s * 0.24;
    addBox(houseHoshi, 0.012, 0.42, 0.012, '#cbbda3', sx, prY - 0.32, zWall + pD - 0.02);
    for (let k = 0; k < 3; k++) {
      const fruit = new THREE.Mesh(new THREE.IcosahedronGeometry(0.042, 0), lam(col.kaki));
      fruit.position.set(sx, prY - 0.24 - k * 0.1, zWall + pD - 0.02);
      houseHoshi.add(fruit);
    }
  }
  houseG.add(houseHoshi);

  // Schneehauben auf Haupt- und Vordach bei Schneedecke
  houseSnow = new THREE.Group();
  addBox(houseSnow, rW + 0.04, 0.06, slLen + 0.06, '#eef2f0', hx + 0.05, rY + rPeak / 2 + 0.045, zBody - 0.08 + rHalfD / 2, slAng, 0, 0);
  addBox(houseSnow, w + 0.56, 0.05, prD, '#edf1ef', hx, prY + 0.05, zWall + prD / 2 - 0.14, 0.16, 0, 0);
  houseSnow.visible = false;
  houseG.add(houseSnow);

  // Waldrand direkt hinter dem Haus (nur an der Nordseite — West, Ost und Süd bleiben offen zu den Hügeln!)
  let q = 733; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const addCedar = (cx, cz, scale) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * scale, 0.11 * scale, 1.3 * scale, 6), lam('#3d2f24'));
    tr.position.set(cx, 0.65 * scale, cz); houseG.add(tr);
    for (let t = 0; t < 3; t++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((0.95 - t * 0.22) * scale, (1.55 - t * 0.15) * scale, 7), lam(t % 2 ? col.cedarDark : col.cedar));
      cone.position.set(cx, (1.45 + t * 0.92) * scale, cz);
      cone.rotation.y = rr() * 3;
      houseG.add(cone);
    }
  };
  const addBush = (bx, bz, rad, light) => {
    const bm = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 0), lam(light ? col.bushLight : col.bush));
    bm.scale.set(1.25, 0.82, 1.05);
    bm.position.set(bx, rad * 0.55, bz);
    bm.rotation.set(rr(), rr(), rr());
    houseG.add(bm);
  };
  // Zedern im Rücken des Hauses
  [-4.6, -3.5, -2.1, -0.5, 1.4, 2.9, 4.3].forEach((tx, i) => {
    addCedar(hx + tx + (rr() - 0.5) * 0.35, zBody - 1.55 - (i % 2) * 0.65, 0.95 + rr() * 0.55);
  });
  // Dichtes Unterholz / Stauden am Fuß des Waldrands hinter & seitlich neben dem Haus
  [-4.9, -4.1, -3.3, -2.9, 3.0, 3.7, 4.5, 5.1].forEach((bx, i) => {
    addBush(hx + bx, zWall - 0.65 - (i % 2) * 0.55, 0.52 + rr() * 0.28, i % 3 === 0);
  });
  [-4.4, -3.6, 3.5, 4.2].forEach((bx, i) => {
    addBush(hx + bx, zWall + 0.15 + (i % 2) * 0.2, 0.36 + rr() * 0.18, i % 2 === 0);
  });

  houseSeasonTick();
};
const buildLigTerrace = (h) => {
  const lw = GARD.lawn.w, ld = GARD.lawn.d;
  const z0 = -0.2 - ld / 2, z1 = -0.2 + ld / 2;
  const ty = h.terraceY || 0.34;
  const tD = h.terraceD || 1.70;
  const zEdge = z0 + tD; // Front edge of upper fascia (z = -1.10)
  const addBox = (parent, bw, bh, bd, col, x, y, z, rx, rz, ry) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), lam(col));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; if (ry) m.rotation.y = ry;
    parent.add(m); return m;
  };
  const stones = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones) || ['#d6ccb4', '#c7bb9f', '#ddd4be', '#b8ab8e', '#cfc0a2', '#beb39b'];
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
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.12 * sc, 0.28 * sc, 10), lam('#c26842'));
    pot.position.set(x, y + 0.14 * sc, z); parent.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * sc, 0.19 * sc, 0.05 * sc, 10), lam('#a85432'));
    rim.position.set(x, y + 0.27 * sc, z); parent.add(rim);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.21 * sc, 0), lam('#4f6d3d'));
    leaf.scale.set(1, 0.92, 1); leaf.position.set(x, y + 0.44 * sc, z); parent.add(leaf);
    // Winzige Zitronen im Laub
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + rr() * 0.5;
      const lm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.036 * sc, 0), lam('#e5c842'));
      lm.position.set(x + Math.cos(a) * 0.15 * sc, y + 0.42 * sc + (i % 2) * 0.06, z + Math.sin(a) * 0.15 * sc);
      parent.add(lm);
    }
  };

  // 1. Obere Terrasse (fascia alta) auf y = +0.34 m mit warmem Schotter/Erde-Belag & Ardesia-Randplatten
  addBox(houseG, lw, ty, tD, '#c7b89c', 0, ty / 2, z0 + tD / 2);
  // Schiefer-/Ardesia-Bodenplatten unter der Pergola-Sitzecke im Osten
  addBox(houseG, 3.1, 0.025, 1.48, '#5f686e', 2.55, ty + 0.012, z0 + tD / 2 + 0.05);
  // Niedrige Trockenmauer-Stützkante vorn an der oberen Terrasse (mit Lücke für die Steintreppe bei x = -0.35)
  const stX = -0.15, stW = 0.86;
  addStoneRow(houseG, -lw / 2, stX - stW / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(houseG, -lw / 2, stX - stW / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  addStoneRow(houseG, stX + stW / 2, lw / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(houseG, stX + stW / 2, lw / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  // Flache Stein-Deckplatten (Kopfsteine)
  addBox(houseG, (stX - stW / 2) - (-lw / 2), 0.045, 0.28, '#d4cab4', (-lw / 2 + (stX - stW / 2)) / 2, ty + 0.02, zEdge);
  addBox(houseG, (lw / 2) - (stX + stW / 2), 0.045, 0.28, '#d4cab4', (lw / 2 + (stX + stW / 2)) / 2, ty + 0.02, zEdge);

  // 2. Dreistufige Steintreppe (scaletta) hinunter zur unteren Arbeits-Terrasse
  for (let s = 0; s < 3; s++) {
    const sh = ty * ((3 - s) / 3);
    addBox(houseG, stW, sh, 0.24, s % 2 ? '#6b7378' : '#787e82', stX, sh / 2, zEdge + 0.08 + s * 0.23);
  }
  // Rosmarin- & Kapernbüschel an der inneren Stützmauer
  [-3.8, -2.6, -1.2, 0.9, 2.2, 3.6].forEach((tx, i) => {
    addTuft(houseG, tx, ty - 0.04, zEdge + 0.14, i % 2 ? '#5a7852' : '#6c8759', 0.85 + rr() * 0.35);
    if (i % 2 === 0) addTuft(houseG, tx + 0.18, ty - 0.12, zEdge + 0.15, '#e8e2d0', 0.28); // kleine weiße Kapernblüte
  });

  // 3. Hohe nördliche Trockenmauer (muro a secco) als Rückhalt für den Berghang
  const nwZ = z0 - 0.18, nwH = 1.25;
  for (let r = 0; r < 5; r++) {
    addStoneRow(houseG, -lw / 2 - 0.25, lw / 2 + 0.25, nwZ, ty + r * (nwH / 5), nwH / 5, 0.42 - r * 0.025);
  }
  addBox(houseG, lw + 0.6, 0.07, 0.38, '#d4cab4', 0, ty + nwH + 0.03, nwZ);
  // Überhängender Rosmarin & Kapern oben auf der Nordmauer
  [-4.4, -3.5, -2.4, 1.8, 3.2, 4.3].forEach((tx, i) => {
    addTuft(houseG, tx, ty + nwH + 0.06, nwZ + 0.15, i % 2 ? '#58754e' : '#6e8c58', 1.1 + rr() * 0.35);
  });

  // 4. Warmes ligurisches Rustico (Ocker-Putz, grüne Persiane-Läden, Terrakotta-Coppi-Dach)
  const rx = -0.35, rw = 3.55, rd = 1.55, rh = 2.05, rZ = nwZ - rd / 2 + 0.18;
  addBox(houseG, rw, rh, rd, '#e2be86', rx, ty + rh / 2, rZ);
  // Dunkelgrüne Eck-Lisenen / Naturstein-Sockel
  addBox(houseG, rw + 0.08, 0.28, rd + 0.08, '#9e927c', rx, ty + 0.14, rZ);
  // Holztür mit Rundbogen-Sturz & Schwelle
  const dz = nwZ + 0.20;
  addBox(houseG, 0.68, 1.24, 0.06, '#3f6b52', rx - 0.45, ty + 0.62, dz);
  addBox(houseG, 0.80, 0.12, 0.09, '#9e927c', rx - 0.45, ty + 1.28, dz + 0.01);
  // Fenster mit grünen Fensterläden (persiane) — leuchten abends warm
  const winBox = (wx, wy) => {
    addBox(houseG, 0.48, 0.62, 0.05, '#f2ead8', wx, wy, dz);
    const gl = addBox(houseG, 0.38, 0.52, 0.03, '#cdd6d2', wx, wy, dz + 0.02);
    gl.userData.winGlow = 1;
    // Grüne Fensterläden links & rechts
    addBox(houseG, 0.18, 0.60, 0.04, '#3f6b52', wx - 0.31, wy, dz + 0.025);
    addBox(houseG, 0.18, 0.60, 0.04, '#3f6b52', wx + 0.31, wy, dz + 0.025);
  };
  winBox(rx + 0.72, ty + 0.92);
  winBox(rx - 0.45, ty + 1.62);
  // Flaches ligurisches Satteldach aus Terrakotta-Ziegeln (coppi)
  const rTopY = ty + rh, rHalfD = rd / 2 + 0.32, rPeak = 0.58, rSl = Math.hypot(rHalfD, rPeak), rAng = Math.atan2(rPeak, rHalfD);
  [-1, 1].forEach((sz) => {
    addBox(houseG, rw + 0.44, 0.075, rSl + 0.04, '#b55d3a', rx, rTopY + rPeak / 2 - 0.02, rZ + sz * rHalfD / 2, sz * rAng, 0, 0);
  });
  addBox(houseG, rw + 0.46, 0.09, 0.16, '#8f462a', rx, rTopY + rPeak + 0.01, rZ);

  // 5. Eingebaute steinerne Vasca (Wasserbecken an der Nordmauer westlich vom Rustico)
  const vx = -3.35, vz = nwZ + 0.55, vw = 1.38, vd = 0.74, vh = 0.52;
  addBox(houseG, vw, vh, vd, '#c8bea7', vx, ty + vh / 2, vz);
  addBox(houseG, vw + 0.06, 0.06, vd + 0.06, '#d9d0ba', vx, ty + vh + 0.02, vz);
  const vascaW = addBox(houseG, vw - 0.18, 0.04, vd - 0.18, '#538a99', vx, ty + vh + 0.032, vz);
  vascaW.material.roughness = 0.25;

  // 6. Terrakotta-Zitronentöpfe (conche) neben Tür, Treppe & Pergola
  addPot(houseG, rx - 1.15, ty, dz + 0.22, 1.0);
  addPot(houseG, rx + 1.32, ty, dz + 0.22, 0.95);
  addPot(houseG, stX - stW / 2 - 0.26, ty, zEdge - 0.16, 0.85);
  addPot(houseG, stX + stW / 2 + 0.26, ty, zEdge - 0.16, 0.85);

  // 7. Tiefe Trockenmauer-Schürze an der Süd-Kliffkante (zeigt deutlich den steilen Küstenhang!)
  const skH = 0.92;
  for (let r = 0; r < 4; r++) {
    addStoneRow(houseG, -lw / 2, lw / 2, z1 + 0.04, -skH + r * (skH / 4), skH / 4, 0.28);
  }
  // Niedrige südliche Steinbrüstung (lässt freien Blick auf das Meer!)
  addBox(houseG, lw + 0.06, 0.12, 0.26, '#d4cab4', 0, 0.06, z1 + 0.04);
  [-4.2, -2.5, -0.6, 1.4, 3.3, 4.4].forEach((tx, i) => {
    addTuft(houseG, tx, 0.02, z1 + 0.16, i % 2 ? '#607d52' : '#738e5f', 0.8 + rr() * 0.35);
  });

  // 8. Zypressen & Olivenbaum-Silhouetten oben hinter der Nordmauer (mediterraner Horizont)
  const addCypress = (cx, cz, hScale) => {
    addBox(houseG, 0.14 * hScale, 0.7 * hScale, 0.14 * hScale, '#4a3a2d', cx, ty + nwH + 0.3 * hScale, cz);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.42 * hScale, 3.2 * hScale, 7), lam('#2f4a32'));
    body.position.set(cx, ty + nwH + 2.0 * hScale, cz);
    houseG.add(body);
  };
  [-4.35, -3.55, 2.55, 3.45, 4.35].forEach((cx, i) => {
    addCypress(cx + (rr() - 0.5) * 0.2, nwZ - 0.85 - (i % 2) * 0.55, 0.85 + rr() * 0.35);
  });
  [-2.5, 1.5, 3.9].forEach((ox, i) => {
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 + rr() * 0.25, 0), lam(i % 2 ? '#7d9269' : '#6c8258'));
    cr.scale.set(1.25, 0.72, 0.95);
    cr.position.set(ox, ty + nwH + 0.95, nwZ - 0.95);
    houseG.add(cr);
  });
};
buildHouse();

