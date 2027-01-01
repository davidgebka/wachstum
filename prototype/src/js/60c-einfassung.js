// ---------- Einfassung, Mauern und Haus: was am Rand des Gartens steht ----------
// REG.edge nennt je Seite, was am Gartenrand steht: { N: 'jaegerzaun' }, Bauarten in EINFASSUNG; eine Seite ohne Eintrag bleibt offen.
// Die Einfassung läuft außen um den Rasen auf einem Erdstreifen, wie die Hecken (43-hecke.js). Auf einer Seite mit Hecke oder Haus
// fehlt sie. Alles ist niedrig genug, um keine Beete, Wege oder den Blick zu verdecken; Seiten zur Kamera hin werden wie bei den
// Hecken durchscheinend, Mauern niedriger (tief). Eigener Zufall, damit das übrige Bild gleich bleibt.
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
// Seiten mit dieser Bauart
const edgeSeiten = (kind) => Object.keys(REG.edge || {}).filter((s) => REG.edge[s] === kind);
const edgeSide = (kind, s) => {
  const g = edgeSeg(s), L = Math.hypot(g.bx - g.ax, g.bz - g.az), ux = (g.bx - g.ax) / L, uz = (g.bz - g.az) / L, nx = uz, nz = -ux, ang = Math.atan2(-uz, ux);
  let q = 311 + s.charCodeAt(0) * 17; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const items = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // Stück setzen: u entlang der Strecke, v quer dazu (nach außen), Mitte in der Höhe y, Maße l (längs), h (hoch), t (quer), Drehung um die Hochachse
  const put = (geo, c, u, v, y, l, h, t, rot, tilt) => { P.set(g.ax + ux * u + nx * v, y, g.az + uz * u + nz * v); Q.setFromEuler(E.set(tilt || 0, ang + (rot || 0), 0, 'YXZ')); S.set(l, h, t); items.push([geo, M.clone().compose(P, Q, S), c]); };
  const mats = EINFASSUNG[kind].bau({ g, L, ux, uz, nx, nz, ang, r, items, M, Q, E, P, S, put });
  const G = new THREE.Group(); G.userData.mats = mats;
  edgeMesh(items, mats).forEach((m) => G.add(m));
  return G;
};
// Bauarten: bau setzt die Teile und gibt die Farben zurück; tief: Seiten zur Kamera hin werden niedriger statt durchscheinend
const EINFASSUNG = kat('EINFASSUNG', {
  trockenmauer: { n: 'Trockenmauer', tief: 1, bau: ({ L, r, put }) => {
    // Regionale Bruchsteinmauer (muro a secco): warme, harmonische Naturtöne statt harter Kontraste
    const wp = (typeof REG !== 'undefined' && REG && REG.props && Array.isArray(REG.props.wallStones) && REG.props.wallStones.length) ? REG.props.wallStones : EDGESTONE;
    const mats = wp.map((c) => lam(c));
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
    return mats;
  } },
  lavawall: { n: 'Lavasteine mit Moos', tief: 1, lose: 1, bau: ({ g, L, r, put }) => { // lose Reihe aus Lavabrocken, oben Moos
    const brocken = new THREE.DodecahedronGeometry(0.5, 0), mats = [lam(TOPF.kohle), lam(TOPF.schiefer), lam(TOPF.oliv)];
    const weg = g.dir === 'x' && hofWeg(), luecke = (u, l) => weg && Math.abs(g.ax + u + l / 2 - weg.x) < weg.hw + 0.12 + l / 2; // am Weg zur Tür bleibt die Reihe offen
    for (let u = 0.1; u < L - 0.1;) { const l = 0.34 + 0.3 * r(), q = Math.min(1, 0.3 + (L - u) / 3.2), h = (0.26 + 0.2 * r()) * q; if (luecke(u, l) || r() > q + 0.25) { u += luecke(u, l) ? 0.1 : l; continue; } /* zum freien Ende hin kleiner und lockerer */ put(brocken, r() < 0.62 ? 0 : 1, u + l / 2, (r() - 0.5) * 0.1, h * 0.36, l * 1.15 * q, h, EDGEW * (0.8 + 0.25 * r()) * q, r() * 0.8, r() * 0.5); if (r() < 0.45) put(brocken, 2, u + l / 2, 0, h * 0.72, l * 0.8 * q, h * 0.4, EDGEW * 0.62 * q, r() * 3); u += l * 0.92; }
    return mats;
  } },
  maschendraht: { n: 'Maschendrahtzaun mit Tor', bau: ({ g, L, ux, uz, nx, nz, ang, items, M, Q, E, P, S, put }) => { // Rohrpfosten, gekreuzter Draht; vor einer Straße bleibt das Tor offen
    const mats = [lam(TOPF.schiefer), lam(TOPF.schiefer), lam(TOPF.schiefer)], h = 1.15, tor = STR && g.dir === 'x' ? strX('tor') - g.ax : -9, frei = (u) => Math.abs(u - tor) < 0.55, n = Math.max(2, Math.round(L / 1.9));
    const pf = Array.from({ length: n + 1 }, (_, i) => L * i / n).filter((u) => Math.abs(u - tor) > 0.8).concat(tor > 0 ? [tor - 0.55, tor + 0.55] : []); pf.forEach((u) => put(edgeCyl, 0, u, 0, h / 2, 0.026, h, 0.026));
    const st0 = tor > 0 ? [[0, tor - 0.55], [tor + 0.55, L]] : [[0, L]]; st0.forEach(([a, b]) => put(edgeBox, 0, (a + b) / 2, 0, h - 0.02, b - a, 0.035, 0.035));
    const sp = 0.16; for (let u = sp / 2; u < L; u += sp) if (!frei(u - 0.3) && !frei(u + 0.3) && !frei(u)) [0.62, -0.62].forEach((a, k) => { P.set(g.ax + ux * u, h * 0.5, g.az + uz * u); Q.setFromEuler(E.set(0, ang, a, 'YXZ')); S.set(0.011, h * 1.2, 0.011); items.push([edgeBox, M.clone().compose(P, Q, S), 1 + k]); });
    return mats;
  } },
  jaegerzaun: { n: 'Jägerzaun', bau: ({ g, L, ux, uz, nx, nz, ang, items, M, Q, E, P, S, put }) => {
    // Klassischer deutscher Jägerzaun (Scherenzaun): Holzpfosten, zwei Querriegel und gekreuzte Diagonal-Latten
    const mats = [lam(TOPF.holz), lam(TOPF.holz), lam(TOPF.holz), lam(TOPF.holz)];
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
    return mats;
  } },
  bambus: { n: 'Bambuszaun', bau: ({ g, L, ux, uz, nx, nz, ang, r, items, M, Q, E, P, S, put }) => {
    // Bambuszaun: dicht gestellte Stangen verschiedener Länge, außen und innen zwei Querstangen mit dunklen Bindungen
    const mats = EDGEBAMBOO.map((c) => lam(c)); mats.push(lam(EINC.bambusBand), lam(EINC.bambusLaub));
    const sp = 0.085, n = Math.floor(L / sp);
    for (let i = 0; i <= n; i++) { const u = i * sp + (L - n * sp) / 2, h = 0.92 + 0.14 * r(), rad = 0.019 + 0.006 * r(); put(edgeCyl, Math.floor(r() * 3), u, (r() - 0.5) * 0.02, h / 2, rad, h, rad, 0, 0); }
    [0.26, 0.7].forEach((y) => [-1, 1].forEach((f) => {
      const v = f * 0.045;
      P.set(g.ax + ux * L / 2 + nx * v, y, g.az + uz * L / 2 + nz * v); Q.setFromEuler(E.set(0, ang, Math.PI / 2, 'YXZ')); S.set(0.026, L, 0.026); items.push([edgeCyl, M.clone().compose(P, Q, S), 4]);
      for (let i = 1; i < n; i += 3) put(edgeBox, 3, i * sp + (L - n * sp) / 2, v + f * 0.012, y, 0.04, 0.045, 0.03, 0, 0);
    }));
    return mats;
  } }
});
let edgeK = '';
const edgeTick = () => {
    const hs = (GARD.hedges || []).map((H) => H.s).join(''), key = [GARD.lawn.w, GARD.lawn.d, hs, st.roots, REGK].join('|');
    if (typeof pergolaG !== 'undefined') pergolaG.visible = !st.roots;
    if (typeof houseG !== 'undefined') { houseG.visible = !st.roots; if (!st.roots && typeof houseSeasonTick === 'function') houseSeasonTick(); gelG.visible = !st.roots; }
  if (key !== edgeK) {
    edgeK = key;
    Object.keys(EDGE3).forEach((s) => { const G = EDGE3[s]; if (!G) return; scene.remove(G); G.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); (G.userData.mats || []).forEach((m) => m.dispose()); EDGE3[s] = null; });
    while (EDGESOIL.children.length) { const o = EDGESOIL.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    if (st.roots) return;
    const rp = (typeof REG !== 'undefined' && REG && REG.props) || {};
    const baseCol = rp.wallBase || (EINC.kantenSockel != null ? EINC.kantenSockel : GRD.soil[0]);
    const sides = Object.keys(REG.edge || {}).filter((s) => EDGE3[s] !== undefined && EINFASSUNG[REG.edge[s]] && !hs.includes(s) && s !== hausSeite()); if (!sides.length) return;
    const soilM = lam(baseCol);
    sides.forEach((s) => {
      const G = edgeSide(REG.edge[s], s); scene.add(G); EDGE3[s] = G;
      if (EINFASSUNG[REG.edge[s]].lose) return; // lose Steine liegen im Gras, ohne Erdsockel
      // Erd-/Steinstreifen unter der Einfassung (knapp unter dem Rasen), damit sie sauber aufsitzt
      const g = edgeSeg(s), w = g.dir === 'x' ? Math.abs(g.bx - g.ax) : EDGEW + 0.3, d = g.dir === 'x' ? EDGEW + 0.3 : Math.abs(g.bz - g.az);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), soilM); m.position.set((g.ax + g.bx) / 2, -0.09, (g.az + g.bz) / 2); EDGESOIL.add(m);
    });
    // die Ecken des Rasens sind rund: Sockel dahinter nur an belegten Seiten füllen
    if (sides.length) {
      const e = GARD.lawn, cx = e.w / 2, cz = e.d / 2;
      [[-1, -1, 'N', 'W'], [1, -1, 'N', 'O'], [-1, 1, 'S', 'W'], [1, 1, 'S', 'O']].forEach(([sx, sz, s1, s2]) => {
        if (![s1, s2].some((s) => sides.includes(s) && !EINFASSUNG[REG.edge[s]].lose)) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.8), soilM); m.position.set(sx * (cx - 0.3), -0.09, -0.2 + sz * (cz - 0.3)); EDGESOIL.add(m);
      });
    }
  }
  // Seiten zwischen Kamera und Garten werden als saubere niedrige Terrassenkante abgesenkt (keine durchscheinende Klötzchen-Suppe)
  const cd = camDir(st.az, st.el), L = Math.hypot(cd.x, cd.z) || 1;
  Object.keys(EDGE3).forEach((s) => {
    const G = EDGE3[s]; if (!G) return;
    const f = (HNORM[s][0] * cd.x + HNORM[s][1] * cd.z) / L, front = f > 0.3 && st.el < 70;
    if (EINFASSUNG[REG.edge[s]].tief) {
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

// ---- Wohnhaus (REG.house) ----
// { bild, seite, w, d, col }: Bauart aus HAUSBILD, Seite des Gartens ('W', 'N' oder 'O'), Länge und Tiefe in Bastelgröße (mal HOUSEM), Farben.
// Es steht außerhalb am Rand, die Längsseite zum Garten. Eine Veranda davor (gelaende.veranda) entsteht in 60b-schuppen.js (engawaBuild).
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
const hausLeer = (G) => { while (G.children.length) {
  const c = G.children.pop();
  c.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m && m.dispose()); } });
} };
const buildHouse = () => {
  const h = REG.house, key = [GARD.lawn.w, GARD.lawn.d, t3Tiefe(), REGK, st.roots, GEL.hof ? landStand() + JSON.stringify((GARD.nutz || []).map((o) => [o.x, o.z, o.b, o.t])) : ''].join('|');
  if (key === houseKey) return;
  houseKey = key; hausLeer(houseG); hausLeer(gelG); houseHoshi = null; houseSnow = null;
  if (st.roots) return;
  buildGelaende(); if (!h || !HAUSBILD[h.bild]) return;
  const tr = terrasse(), n = h.seite === 'N', o = h.seite === 'O';
  houseG.position.set(n ? 0 : (o ? 1 : -1) * GARD.lawn.w / 2, n && tr ? (tr.t3 ? tr.ty3 : tr.ty) : 0, n ? -0.2 - GARD.lawn.d / 2 : -0.2); houseG.rotation.y = n ? 0 : (o ? -1 : 1) * Math.PI / 2; houseG.scale.setScalar(HOUSEM);
  HAUSBILD[h.bild].bau(h); houseSeasonTick();
};
// Bauarten der Häuser. bau zeichnet in houseG: Fassade bei z = 0 zum Garten hin, x längs, in Bastelgröße
const HAUSBILD = kat('HAUSBILD', {
  bauernhaus: { n: 'Bauernhaus (Tōhoku)', bau: (h) => hausBauernhaus(h) },
  einfach: { n: 'Schlichtes Haus mit Satteldach', bau: (h) => hausEinfach(h) }
});
const hausEinfach = (h) => {
  const c = Object.assign({ wall: TOPF.papier, roof: TOPF.terrakotta, frame: TOPF.holz, glass: TOPF.schieferblau, stone: TOPF.schiefer }, h.col || {}), w = h.w, d = h.d, T = bauTeile(houseG), H = 1.45, f = 0.8, a = Math.atan2(f, d / 2 + 0.15), l = Math.hypot(f, d / 2 + 0.15) + 0.05, zm = -0.03 - d / 2;
  T.kasten(w + 0.08, 0.16, d + 0.08, c.stone, 0, 0.08, zm); T.kasten(w, H, d, c.wall, 0, 0.16 + H / 2, zm);
  [-1, 1].forEach((s) => { const G = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, f - 0.08)]), { depth: 0.06, bevelEnabled: false }); G.rotateY(Math.PI / 2); T.geo(G, c.wall, s * (w / 2 - 0.03) - 0.03, 0.16 + H, zm); T.kasten(w + 0.3, 0.07, l, c.roof, 0, 0.16 + H + f / 2, zm + s * (d / 4 + 0.075), s * a); });
  T.kasten(0.42, 0.95, 0.05, c.frame, 0, 0.16 + 0.475, -0.02);
  const n = Math.max(1, Math.floor((w / 2 - 0.4) / 0.9)); [-1, 1].forEach((s) => { for (let i = 0; i < n; i++) { const x = s * (0.75 + i * 0.9); T.kasten(0.44, 0.54, 0.04, c.frame, x, 0.95, -0.02); const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.03), lam(c.glass)); m.position.set(x, 0.95, 0.005); m.userData.winGlow = 1; houseG.add(m); } });
  T.fertig();
  houseSnow = new THREE.Group(); [-1, 1].forEach((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.05, l), lam(TOPF.schnee)); m.position.set(0, 0.16 + H + f / 2 + 0.05, zm + s * (d / 4 + 0.075)); m.rotation.x = s * a; houseSnow.add(m); }); houseSnow.visible = false; houseG.add(houseSnow);
};
const hausBauernhaus = (h) => {
  const hx = 0;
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


  // Ohne Veranda davor (dort sitzen die Schiebetüren) bekommt das Erdgeschoss selbst Tür und Fenster
  if (!GEL.veranda) { addBox(houseG, 0.5, 0.94, 0.05, col.frame, hx, 0.65, zWall + 0.01); [-1, 1].forEach((sx) => { const x = hx + sx * w * 0.28; addBox(houseG, 0.66, 0.5, 0.04, col.frame, x, 0.92, zWall + 0.01); addBox(houseG, 0.58, 0.42, 0.03, col.glass, x, 0.92, zWall + 0.025).userData.winGlow = 1; }); }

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
};
// ---- Terrasse, Mauern und Glasdach (REG.gelaende) ----
// Mauern je Seite. hang: hohe Trockenmauer, die einen Hang zurückhält; klippe: der Garten endet an einer Kante, Mauer nach unten mit niedriger Brüstung
const MAUERART = kat('MAUERART', { hang: { n: 'Hangmauer', aussen: -1 }, klippe: { n: 'Mauer am Abhang', aussen: 1 }, brand: { n: 'Brandwand des Nachbarhauses, ohne Fenster', aussen: 0 }, rueck: { n: 'Rückseite des Nachbarhauses, mit Fenstern und Feuerleiter', aussen: 0 } });
const gelG = new THREE.Group(); scene.add(gelG);
const buildGelaende = () => {
  const h = GEL.terrasse, W = GEL.mauer || {}; if (GEL.innen) raumBau(); if (!h && !Object.keys(W).length) return;
  const lw = GARD.lawn.w, ld = GARD.lawn.d;
  const t3 = t3Tiefe(), zN = -0.2 - ld / 2, z0 = zN + t3, z1 = -0.2 + ld / 2; // z0: Nordkante der zweiten Terrasse; dahinter liegt nach der Erweiterung die dritte
  const ty = h ? h.y : 0, tD = h ? h.d : 0, kx = lw / 10.2; // kx: Büschel und Becken wandern mit der Breite des Gartens
  const zEdge = z0 + tD; // Front edge of upper fascia
  const TG = bauTeile(gelG);
  const addBox = (T, bw, bh, bd, col, x, y, z, rx, rz, ry) => T.kasten(bw, bh, bd, col, x, y, z, rx, ry, rz);
  const stones = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones) || [TOPF.sand, TOPF.sand, TOPF.sand, TOPF.lehm, TOPF.sand, TOPF.lehm];
  let q = 421; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const addStoneRow = (T, xA, xB, zFace, yBot, rowH, depth) => {
    for (let x = xA; x < xB;) {
      const bw = Math.min(0.42 + rr() * 0.42, xB - x);
      if (bw < 0.08) break;
      const col = stones[Math.floor(rr() * stones.length)];
      addBox(T, bw - 0.012, rowH * (0.88 + rr() * 0.14), depth * (0.94 + rr() * 0.12), col, x + bw / 2, yBot + rowH / 2, zFace + (rr() - 0.5) * 0.02);
      x += bw;
    }
  };
  const addTuft = (T, x, y, z, col, s) => {
    const g = new THREE.IcosahedronGeometry(0.11 * (s || 1), 0); g.scale(1.3, 0.72, 0.95);
    T.geo(g, col, x, y, z, rr(), rr(), rr());
  };
  const addPot = (T, x, y, z, s) => {
    const sc = s || 1;
    T.rund(0.18 * sc, 0.12 * sc, 0.28 * sc, 10, TOPF.bronze, x, y + 0.14 * sc, z);
    T.rund(0.20 * sc, 0.19 * sc, 0.05 * sc, 10, TOPF.holz, x, y + 0.27 * sc, z);
    const leaf = new THREE.IcosahedronGeometry(0.21 * sc, 0); leaf.scale(1, 0.92, 1);
    T.geo(leaf, TOPF.waldgruen, x, y + 0.44 * sc, z);
    // Winzige Zitronen im Laub
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + rr() * 0.5;
      T.geo(new THREE.IcosahedronGeometry(0.036 * sc, 0), TOPF.ocker, x + Math.cos(a) * 0.15 * sc, y + 0.42 * sc + (i % 2) * 0.06, z + Math.sin(a) * 0.15 * sc);
    }
  };

  // Treppe: Lücke in der Stützmauer
  const stX = -0.15, stW = TERR.st;
  if (h) {
  // 1. Obere Terrasse (fascia alta) mit warmem Schotter/Erde-Belag & Ardesia-Randplatten
  addBox(TG, lw, ty, tD, TOPF.sand, 0, ty / 2, z0 + tD / 2);
  // Schiefer-/Ardesia-Bodenplatten unter der Pergola-Sitzecke im Osten
  { const pg = REG.pergola || { x: 2.55 * kx, w: 2.9, d: 1.5 }; addBox(TG, pg.w + 0.2, 0.025, Math.min(tD - 0.3, pg.d + 0.1), TOPF.lehm, pg.x, ty + 0.012, z0 + tD / 2 + 0.05); }
  // Niedrige Trockenmauer-Stützkante vorn an der oberen Terrasse (mit Lücke für die Steintreppe)
  addStoneRow(TG, -lw / 2, stX - stW / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(TG, -lw / 2, stX - stW / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  addStoneRow(TG, stX + stW / 2, lw / 2, zEdge, 0, ty * 0.54, 0.24);
  addStoneRow(TG, stX + stW / 2, lw / 2, zEdge, ty * 0.52, ty * 0.5, 0.22);
  // Flache Stein-Deckplatten (Kopfsteine)
  addBox(TG, (stX - stW / 2) - (-lw / 2), 0.045, 0.28, TOPF.sand, (-lw / 2 + (stX - stW / 2)) / 2, ty + 0.02, zEdge);
  addBox(TG, (lw / 2) - (stX + stW / 2), 0.045, 0.28, TOPF.sand, (lw / 2 + (stX + stW / 2)) / 2, ty + 0.02, zEdge);

  // 2. Flache, rustikale Naturstein-Trittstufen (scaletta) hinunter zur unteren Arbeits-Terrasse
  for (let s = 0; s < 3; s++) {
    const sy = ty * ((3 - s) / 3);
    const sz = zEdge + 0.1 + s * 0.28;
    const sc = TOPF.schiefer;
    // Unterbau (trocken verlegte Steinkante) + flache überstehende Trittplatte
    addBox(TG, stW - 0.04, sy - 0.03, 0.22, TOPF.schiefer, stX, (sy - 0.03) / 2, sz);
    addBox(TG, stW + 0.06, 0.045, 0.30, sc, stX, sy - 0.015, sz, 0, 0, (s - 1) * 0.012);
  }
  // Rosmarin- & Kapernbüschel an der inneren Stützmauer
  [-3.8, -2.6, -1.2, 0.9, 2.2, 3.6].forEach((tx, i) => {
    tx *= kx; addTuft(TG, tx, ty - 0.04, zEdge + 0.14, TOPF.waldgruen, 0.85 + rr() * 0.35);
    if (i % 2 === 0) addTuft(TG, tx + 0.18, ty - 0.12, zEdge + 0.15, TOPF.papier, 0.28); // kleine weiße Kapernblüte
  });

  }

  // 3. Hohe Trockenmauer (muro a secco) als Rückhalt für einen Hang: l lang, Fuß bei by, Lage bz; dazwischen: was vor dem Bewuchs entsteht
  const hang = (T, l, by, bz, dazwischen) => {
    const nwH = 1.25, kx = l / 10.2;
    for (let r = 0; r < 5; r++) addStoneRow(T, -l / 2 - 0.25, l / 2 + 0.25, bz, by + r * (nwH / 5), nwH / 5, 0.42 - r * 0.025);
    addBox(T, l + 0.6, 0.07, 0.38, TOPF.sand, 0, by + nwH + 0.03, bz);
    if (dazwischen) dazwischen();
    // Überhängender Rosmarin und Kapern, zuletzt Polster in der Mitte
    [-4.4, -3.5, -2.4, 1.8, 3.2, 4.3].forEach((tx) => addTuft(T, tx * kx, by + nwH + 0.06, bz + 0.15, TOPF.waldgruen, 1.1 + rr() * 0.35));
    [-1.25, -0.35, 0.55].forEach((tx, i) => { addTuft(T, tx, by + nwH + 0.06, bz + 0.16, TOPF.waldgruen, 1.05 + rr() * 0.3); if (i === 1) addTuft(T, tx + 0.12, by + nwH * 0.58, bz + 0.22, TOPF.papier, 0.3); });
  };
  // Tiefe Schürze an einer Kliffkante (zeigt den steilen Hang) mit niedriger Brüstung, die den Blick freilässt
  const klippe = (T, l, z) => {
    const skH = 0.92, kx = l / 10.2; for (let r = 0; r < 4; r++) addStoneRow(T, -l / 2, l / 2, z, -skH + r * (skH / 4), skH / 4, 0.28);
    addBox(T, l + 0.06, 0.12, 0.26, TOPF.sand, 0, 0.06, z);
    [-4.2, -2.5, -0.6, 1.4, 3.3, 4.4].forEach((tx, i) => addTuft(T, tx * kx, 0.02, z + 0.12, i % 2 ? TOPF.waldgruen : TOPF.schiefer, 0.8 + rr() * 0.35));
  };
  const by = t3 ? ty + T3H : ty;
  const ebene3 = () => {
  if (t3) { // dritte Terrasse: Boden, Stützmauer mit Lücke und Treppe
    addBox(TG, lw, by, t3, TOPF.sand, 0, by / 2, zN + t3 / 2);
    [[-lw / 2, stX - stW / 2], [stX + stW / 2, lw / 2]].forEach(([a, b]) => { for (let r = 0; r < 3; r++) addStoneRow(TG, a, b, z0, ty + r * T3H / 3, T3H / 3, 0.24 - r * 0.01); addBox(TG, b - a, 0.045, 0.28, TOPF.sand, (a + b) / 2, by + 0.02, z0); });
    for (let s = 0; s < 4; s++) { const sy = T3H * (4 - s) / 4, sz = z0 + 0.12 + s * 0.26; addBox(TG, stW - 0.04, sy - 0.03, 0.24, TOPF.schiefer, stX, ty + (sy - 0.03) / 2, sz); addBox(TG, stW + 0.06, 0.045, 0.3, TOPF.schiefer, stX, ty + sy - 0.015, sz, 0, 0, (s % 2 - 0.5) * 0.02); }
    [-4.1, -1.9, 1.5, 3.9].forEach((tx, i) => addTuft(TG, tx * kx, by - 0.05, z0 + 0.15, TOPF.waldgruen, 0.8 + (i % 2) * 0.3));
  }
  };
  const bw = blockWest(), seit = (bau) => { const G = new THREE.Group(); G.position.x = -bw / 2; gelG.add(G); const T = bauTeile(G); bau(T); T.fertig(); };
  if (W.N === 'hang') seit((T) => hang(T, lw + bw, by, zN - 0.18, ebene3)); else ebene3();
  if (h) {
  // 5. Eingebaute steinerne Vasca (Wasserbecken an der Nordmauer westlich der Treppe)
  if (h.becken) {
  const vx = -2.95 * kx, vz = (z0 - 0.18) + 0.55, vw = 1.48, vd = 0.78, vh = 0.52;
  addBox(TG, vw, vh, vd, TOPF.sand, vx, ty + vh / 2, vz);
  addBox(TG, vw + 0.06, 0.06, vd + 0.06, TOPF.sand, vx, ty + vh + 0.02, vz);
  const vascaW = new THREE.Mesh(new THREE.BoxGeometry(vw - 0.18, 0.04, vd - 0.18), lam(TOPF.schieferblau));
  vascaW.position.set(vx, ty + vh + 0.032, vz);
  vascaW.material.roughness = 0.25; vascaW.userData.vasca = 1; // leer ist es ohne Wasserspiegel (63-wetter.js)
  gelG.add(vascaW);
  }
  // 6. Terrakotta-Zitronentöpfe (conche) an Vasca, Treppe & Pergola
  if (h.toepfe) {
  addPot(TG, -1.75 * kx, ty, (z0 - 0.18) + 0.45, 0.98);
  addPot(TG, 0.72, ty, (z0 - 0.18) + 0.45, 0.92);
  addPot(TG, stX - stW / 2 - 0.26, ty, zEdge - 0.16, 0.85);
  addPot(TG, stX + stW / 2 + 0.26, ty, zEdge - 0.16, 0.85);
  }
  }
  if (W.S === 'klippe') {
    seit((T) => klippe(T, lw + bw, z1 + 0.04));
    // Sichtbare tiefere Terrasse (Fascia) unterhalb der Südkante — ruhig & gedämpft, ohne Schattenwurf auf den Garten
    const LG = new THREE.Group(); LG.userData.ruhig = 1; LG.position.x = -bw / 2; gelG.add(LG);
    const TL = bauTeile(LG), lW = lw + bw, lD = 3.8, lTop = -0.92, lZ = z1 + lD / 2;
    addBox(TL, lW, 0.72, lD, 'wiese', 0, lTop - 0.36, lZ);
    // Seitliche Trockenmauer-Kanten an West & Ost schließen sauber an die obere Klippe an
    for (let r = 0; r < 3; r++) addStoneRow(TL, -lW / 2, lW / 2, z1 + lD, lTop - 0.72 + r * 0.24, 0.24, 0.26);
    addBox(TL, lW + 0.06, 0.08, 0.24, TOPF.sand + '|0.88', 0, lTop + 0.04, z1 + lD);
    // Schmale seitliche Decksteine, die beide Terrassen als einen Block rahmen
    [-lW / 2 + 0.12, lW / 2 - 0.12].forEach((sx) => addBox(TL, 0.24, 0.07, lD + 0.08, TOPF.sand + '|0.88', sx, lTop + 0.035, lZ));
    // Dezente Oliven-Tupfer an den Seiten, damit die Sichtachse zum Meer frei bleibt
    [-lW / 2 + 1.0, -lW / 2 + 2.4, lW / 2 - 2.4, lW / 2 - 1.0].forEach((ox, i) => {
      addTuft(TL, ox, lTop + 0.05, z1 + 1.05 + (i % 2) * 1.2, (i % 2 ? TOPF.oliv : TOPF.waldgruen) + '|0.84', 0.9 + rr() * 0.25);
      TL.geo(new THREE.IcosahedronGeometry(0.42, 0).scale(1.2, 0.65, 1.0), TOPF.oliv + '|0.82', ox + (i < 2 ? -0.25 : 0.25), lTop + 0.62, z1 + 2.25, 0, rr() * 6, 0);
    });
    TL.fertig(); LG.traverse((q) => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });
  }
  TG.fertig();
  // Alle anderen Seiten: dieselben Mauern in einer gedrehten Gruppe, Hang nach außen, Schürze nach außen
  Object.keys(W).forEach((s) => {
    const A = MAUERART[W[s]]; if (A && !A.aussen) { brandmauer(s, W[s]); return; } if (!A || (s === 'N' && W[s] === 'hang') || (s === 'S' && W[s] === 'klippe')) return; const quer = s === 'W' || s === 'O', l = quer ? ld : lw, G = new THREE.Group(), TS = bauTeile(G);
    G.position.set(0, 0, -0.2); G.rotation.y = { S: 0, O: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[s] + (A.aussen < 0 ? Math.PI : 0); gelG.add(G);
    const r = (quer ? lw : ld) / 2; if (A.aussen < 0) hang(TS, l, 0, -r - 0.18); else klippe(TS, l, r + 0.04);
    TS.fertig();
  });
};
// Glasdach über dem ganzen Garten (gelaende.innen): Rahmen und First über den Beeten, die Scheiben fast unsichtbar, damit der Blick frei bleibt
const RAUMH = 3.4;
// Wetter auf dem Glas (nur Bild): Regen perlt und läuft in Bahnen herab, Schnee liegt an Traufe und Sprossen und lässt in der Mitte frei
const GLASW = { regen: null, schnee: null }, glasNass = [], glasWeiss = [], glasSch = []; // glasSch: Scheiben, abends warm von innen (85t3)
const glasBild = (art) => {
  if (GLASW[art]) return GLASW[art]; const c = document.createElement('canvas'), N = 256; c.width = c.height = N; const g = c.getContext('2d'); let z = art === 'regen' ? 11 : 23; const R = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  g.fillStyle = TOPF.schnee;
  if (art === 'regen') for (let i = 0; i < 46; i++) { const x = R() * N, y = R() * N, l = 8 + R() * 46, b = 0.9 + R() * 1.3; [0, -N].forEach((o) => { g.globalAlpha = 0.3; g.fillRect(x, y + o, b, l); g.globalAlpha = 0.7; g.beginPath(); g.arc(x + b / 2, y + o + l, b * 1.35, 0, 7); g.fill(); }); }
  else for (let i = 0; i < 420; i++) { const x = R() * N, tief = R() * R(), y = N - tief * N * 0.42, r = 4 + 13 * (1 - tief) * R(); g.globalAlpha = 0.5 * (1 - tief * 0.8); [0, -N, N].forEach((o) => { g.beginPath(); g.arc(x + o, y, r, 0, 7); g.fill(); }); }
  g.globalAlpha = 1; const T = new THREE.CanvasTexture(c); T.wrapS = THREE.RepeatWrapping; T.wrapT = art === 'regen' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return (GLASW[art] = T);
};
// Seiten des Glashauses: Was vom Betrachter wegzeigt, trägt Scheiben, Sprossen und Ranken und liest sich als Wand; was davor liegt, bleibt offen
const glasSeite = { N: [], S: [], W: [], O: [] }, GLASFERN = 0.3, GLASNAH = 0.05, glasSparren = []; // Sparren je Dachseite
const glasWink = (s) => { const w = st.az * Math.PI / 180, x = Math.sin(w), z = Math.cos(w); return s === 'N' ? -z : s === 'S' ? z : s === 'W' ? x : -x; };
const glasFern = (s) => glasWink(s) > 0;
// 0: Seite zeigt zum Betrachter, 1: abgewandt; dazwischen weich, damit beim Drehen nichts umspringt
const glasWeit = (s) => Math.max(0, Math.min(1, glasWink(s) / 0.4 + 0.5));
const glasTick = (t) => {
  if (!GEL.innen || !glasNass.length) return; const A = wxNow.aus, zu = st.roots ? 0 : 1, r = A.rain * zu, s = Math.max(A.cover, A.snow * 0.35) * zu;
  Object.entries(glasSeite).forEach(([k, L]) => { const f = glasFern(k); L.forEach((m) => { m.visible = f; }); });
  glasNass.forEach((m) => { m.visible = r > 0; m.material.opacity = (0.35 + 0.4 * r) * (glasFern(m.userData.s) ? 1 : 0.45); }); glasWeiss.forEach((m) => { const v = Math.min(0.8, 0.25 + 0.6 * s) * glasWeit(m.userData.s); m.visible = s > 0.05 && v > 0.01; m.material.opacity = v; });
  // Zum Betrachter hin liegt kein Schnee, die Sparren werden durchscheinend; im Beet ist das nahe Dach ganz weg
  const nah = st.lvl === 'garden' ? 1 : 0;
  glasSparren.forEach(([k, M, G]) => { const w = glasWeit(k), v = w + (1 - w) * 0.28 * nah; G.visible = v > 0.01; M.opacity = v; M.depthWrite = v > 0.95; });
  if (r && !REDUCE) GLASW.regen.offset.y = (t / 5200) % 1;
};
const hofBodenM = lam(TOPF.oliv); let hofBodenC = null; // Boden im Hof, Schnee darauf: 63-wetter.js
// Laub als flache Blätter: L = [x, y, z, Größe, Drehung, Neigung]
const BLATTG = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.quadraticCurveTo(0.42, -0.1, 0, 0.5); s.quadraticCurveTo(-0.42, -0.1, 0, -0.5); return new THREE.ShapeGeometry(s, 5); })();
const laub = (G, L, farbe) => { if (!L.length) return; const M = lam(farbe); M.side = THREE.DoubleSide; const m = new THREE.InstancedMesh(BLATTG, M, L.length), A = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); L.forEach(([x, y, z, g, ry, rz, rx], i) => m.setMatrixAt(i, A.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx || 0, ry, rz, 'YXZ')), new THREE.Vector3(g * 0.8, g, g)))); m.frustumCulled = false; m.userData.own = 1; G.add(m); return m; };
const zufall = (z) => () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
// Ranken an den Wänden: je Feld eine Pflanze, die vom Sockel zur Traufe klettert, dazu Töpfe am Fuß
const ranken = (n, x, z0, z1, H) => {
  const r = zufall(77), farben = [TOPF.waldgruen, TOPF.blattgruen, TOPF.oliv];
  [['N', 2 * x, (u) => [-x + u, z0 + 0.1], 0], ['W', z1 - z0, (u) => [-x + 0.1, z0 + u], Math.PI / 2], ['O', z1 - z0, (u) => [x - 0.1, z0 + u], -Math.PI / 2]].forEach(([k, l, ort, dreh]) => {
    const G = new THREE.Group(), B = [[], [], []], bl = [], T = bauTeile(G), m = Math.max(2, Math.round(l / 1.35)); for (let i = 0; i < m; i++) { const u0 = l * (i + 0.5) / m + (r() - 0.5) * 0.5, hoch = 1.5 + r() * 1.7; if (u0 < 0.5 || u0 > l - 0.5) continue;
      const [tx, tz] = ort(u0), ab = 0.12, qx = tx + Math.sin(dreh) * ab, qz = tz + Math.cos(dreh) * ab; T.rund(0.15, 0.11, 0.24, 14, i % 3 ? TOPF.terrakotta : TOPF.schieferblau, qx, 0.12, qz);
      [-1.5, -0.7, 0, 0.7, 1.5].forEach((s) => { const h = hoch * (s ? 0.62 + 0.3 * r() : 1); let u = u0; for (let y = 0.26; y < h; y += 0.08) { u += s * 0.045 + (r() - 0.5) * 0.09; const [a, b] = ort(Math.max(0.1, Math.min(l - 0.1, u))), d = 0.03 + r() * 0.09; B[Math.floor(r() * 3)].push([a + Math.sin(dreh) * d, y, b + Math.cos(dreh) * d, 0.2 + 0.15 * r(), dreh + (r() - 0.5) * 0.9, (r() - 0.5) * 2.6]); if (y > 0.9 && r() < 0.07) bl.push([a + Math.sin(dreh) * 0.15, y, b + Math.cos(dreh) * 0.15, 0.1, dreh, r() * 3]); } });
    }
    T.fertig(); B.forEach((L, i) => laub(G, L, farben[i])); laub(G, bl, TOPF.ocker); G.userData.ruhig = 1; gelG.add(G); glasSeite[k].push(G);
  });
};
// Was im Hof wächst und liegt: Trittsteine von der Tür zum heißen Topf und zum Brotplatz, Grasbüschel, Lavabrocken mit Moos, Blütenkerzen. Unter Gehegen wächst nichts
const HOFAUS = 1.5; // so weit läuft der Weg über den Gartenrand hinaus, bis zum Ende der Bodenplatte (60e-umgebung.js)
const hofW = { G: null, gras: [], blueten: null, key: '' };
const hofWuchs = (L, H, z1, tx) => {
  const r = zufall(41), G = new THREE.Group(), w = L.w / 2, z2 = z1 + H.d, P = topfOrt(), o = brotOrt(), T = bauTeile(G), weg = [], B = [[], []], K = [[], []];
  const linie = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(1, Math.round(l / 0.55)); for (let i = 1; i <= q; i++) weg.push([a[0] + (b[0] - a[0]) * i / q + (r() - 0.5) * 0.1, a[1] + (b[1] - a[1]) * i / q + (r() - 0.5) * 0.1]); };
  const vw = hofWeg(); if (P) { if (!vw) linie([tx, z1 + 0.55], [tx + 0.1, P.z]); linie([tx + (vw ? vw.hw : 0.1), P.z], [P.x - P.r - 0.3, P.z]); linie([P.x + 0.3, P.z + P.r + 0.35], [o.x + 0.2, o.z + 0.7]); }
  if (vw) { const e = z2 + HOFAUS, zl = e - z1 - 0.7; T.kasten(vw.hw * 2, 0.05, zl, TOPF[H.weg], tx, 0.004, e - zl / 2); [-1, 1].forEach((s) => T.kasten(0.07, 0.07, zl, TOPF.schiefer, tx + s * vw.hw, 0.006, e - zl / 2)); for (let b = z1 + 1.1, i = 0; b < e - 0.3; b += 0.56, i++) T.rund(0.21, 0.23, 0.05, 7, i % 3 ? TOPF.schiefer : TOPF.sand, tx + (i % 2 ? 0.09 : -0.09), 0.03, b, 0, r() * 3, 0); } // Weg von der Tür bis genau an die Bildkante
  weg.forEach(([a, b], i) => T.rund(0.23, 0.25, 0.05, 7, i % 3 ? TOPF.schiefer : TOPF.sand, a, 0.03, b, 0, r() * 3, 0));
  const frei = (a, b, m) => Math.abs(a) < w - 0.12 && b > z1 + 0.28 && b < z2 - 0.3 && !(P && Math.hypot(a - P.x, b - P.z) < P.r + 0.22 + m) && !(o && Math.hypot(a - o.x, b - o.z) < 0.42 + m) && !(Math.abs(a - tx) < 0.65 && (b < z1 + 0.95 || (vw && Math.abs(a - tx) < vw.hw + 0.1 + m))) && weg.every(([c, d]) => Math.hypot(a - c, b - d) > 0.27 + m) && !(GARD.nutz || []).some((q) => q.x != null && Math.abs(a - q.x) < q.b / 2 + 0.1 + m && Math.abs(b - q.z) < q.t / 2 + 0.1 + m);
  const horst = (a, b, g, Z, q) => { for (let i = 0; i < q; i++) { const y = r() * 6.3; Z[i % 2].push([a + Math.cos(y) * 0.05 * g, 0.075 * g, b + Math.sin(y) * 0.05 * g, (0.17 + 0.08 * r()) * g, y, (r() - 0.5) * 0.7]); } };
  for (let i = 0; i < Math.round(L.w * H.d * 3.4); i++) { const a = -w + r() * 2 * w, b = z1 + r() * H.d; if (frei(a, b, 0)) horst(a, b, 0.55 + r() * 0.55, B, 4); }
  const stein = new THREE.DodecahedronGeometry(0.5, 0), wurf = (a, b, g) => { [[TOPF.kohle, 1, 0], [TOPF.oliv, 0.66, 0.34]].forEach(([f, k, y]) => { const m = new THREE.Mesh(stein, lam(f)); m.scale.set(g * k * 1.2, g * 0.62 * (y ? 0.5 : 1), g * k); m.position.set(a, g * (0.2 + y * 0.7), b); m.rotation.y = r() * 6; m.castShadow = !y; m.receiveShadow = true; m.userData.own = 1; G.add(m); }); };
  for (let i = 0, q = 0; i < 60 && q < Math.round(L.w / 2.2); i++) { const a = -w + r() * 2 * w, b = r() < 0.6 ? z2 - 0.42 - r() * 0.25 : z1 + 0.42 + r() * 0.2, g = 0.22 + r() * 0.3; if (frei(a, b, g * 0.5)) { wurf(a, b, g); if (r() < 0.6) wurf(a + g * 0.75, b + 0.06, g * 0.55); q++; } }
  // Blütenkerzen (in Island die Alaska-Lupine): Laubschopf und darüber eine Kerze aus kleinen Blüten
  const bl = H.bluete ? [] : null; if (bl) for (let i = 0, q = 0; i < 60 && q < Math.round(L.w / 1.5); i++) { const a = -w + r() * 2 * w, b = z1 + 0.4 + r() * (H.d - 0.8); if (!frei(a, b, 0.12) || (Math.abs(a - tx) < 1 && b < z1 + 1.4)) continue; q++; horst(a, b, 1.25, K, 9); for (let j = 0; j < 3 + 2 * r(); j++) { const c = a + (r() - 0.5) * 0.22, d = b + (r() - 0.5) * 0.22, h = 0.26 + r() * 0.12; for (let y = 0; y < 6; y++) bl.push([c, h + y * 0.045, d, 0.09 - y * 0.009, y * 1.9, 1.2]); } }
  T.fertig(); hofW.gras = [laub(G, B[0], TOPF.oliv), laub(G, B[1], TOPF.maigruen), laub(G, K[0], TOPF.blattgruen), laub(G, K[1], TOPF.waldgruen)].filter(Boolean); hofW.kerzen = bl && bl.length ? laub(G, bl, TOPF[H.bluete.c]) : null; G.userData.ruhig = 1; gelG.add(G);
};
// Jahreslauf im Hof: Gras im Winter fahl und unter Schnee verschwunden, Blütenkerzen nur zu ihrer Zeit
const hofTick = (d, schnee) => { if (!hofW.gras.length) return; const f = SS(105, 140, d) * (1 - SS(262, 300, d)), G = [TOPF.oliv, TOPF.maigruen, TOPF.blattgruen, TOPF.waldgruen]; hofW.gras.forEach((m, i) => { m.visible = schnee < 0.55 && (i < 2 || f > 0.2); m.material.color.set(i % 2 ? TOPF.lehm : TOPF.sand).lerp(new THREE.Color(G[i]), f); }); if (hofW.kerzen) hofW.kerzen.visible = d >= GEL.hof.bluete.von && d <= GEL.hof.bluete.bis; };
const ohneSchatten = (o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; o.userData.stilSchatten = 1; } };
const raumBau = () => {
  const L = GARD.lawn, H = GEL.hof, x = L.w / 2 + 0.06, z0 = -0.2 - L.d / 2 - 0.06, z1 = H ? hofZ() : -0.2 + L.d / 2 + 0.06, zm = (z0 + z1) / 2, tief = z1 - z0, F = RAUMH + tief * 0.16, T = bauTeile(gelG), n = Math.max(2, Math.round(L.w / 2.4)), c = TOPF[GEL.rahmen || 'papier'];
  // Vorn liegt entweder der Rand des Grundstücks oder der Hof: Dort hat die Wand eine Tür (a, e: Stücke links und rechts davon)
  const tx = H ? hofTuer() : 0, vorn = H ? [[-x, tx - 0.5], [tx + 0.5, x]] : [[-x, x]];
  const SH = 0.36, sockel = (w, d, px, pz) => { T.kasten(w, SH, d, TOPF.schiefer, px, SH / 2, pz); T.kasten(w + 0.04, 0.05, d + 0.05, c, px, SH + 0.02, pz); };
  sockel(2 * x + 0.2, 0.2, 0, z0); vorn.forEach(([a, e]) => sockel(e - a, 0.2, (a + e) / 2, z1)); [-x, x].forEach((a) => sockel(0.2, tief, a, zm));
  // Rahmen: Pfosten, Sparren, Traufen und First, alles kräftig; keine Streben im Raum, damit Beete und Pflanzen frei stehen
  const RG = new THREE.Group(), R = bauTeile(RG); gelG.add(RG); // eigene Teile ohne Schatten: Der Boden bleibt ruhig
  for (let i = 0; i <= n; i++) { const a = -x + 2 * x * i / n, rand = i === 0 || i === n; [z0, z1].forEach((z) => { if (!(H && z === z1 && Math.abs(a - tx) < 0.5)) R.stab([a, SH, z], [a, RAUMH, z], rand ? 0.055 : 0.036, c, 8); if (rand) R.stab([a, RAUMH, z], [a, F, zm], 0.05, c, 8); }); }
  glasSparren.length = 0; [['N', z0], ['S', z1]].forEach(([k, z]) => { const G = new THREE.Group(), Q = bauTeile(G); for (let i = 1; i < n; i++) { const a = -x + 2 * x * i / n; Q.stab([a, RAUMH, z], [a, F, zm], 0.03, c, 8); } Q.fertig(); G.userData.ruhig = 1; G.traverse(ohneSchatten); gelG.add(G); G.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; glasSparren.push([k, m.material, G]); } }); });
  [z0, z1].forEach((z) => R.stab([-x, RAUMH, z], [x, RAUMH, z], 0.055, c, 8)); R.stab([-x, F, zm], [x, F, zm], 0.055, c, 8); [-x, x].forEach((a) => R.stab([a, RAUMH, z0], [a, RAUMH, z1], 0.045, c, 8));
  // Sprossen je Seite, sichtbar nur auf der abgewandten
  const sp = 4, neu = (k, f) => { const G = new THREE.Group(), Q = bauTeile(G); f(Q); Q.fertig(); G.userData.ruhig = 1; gelG.add(G); glasSeite[k].push(G); }; Object.keys(glasSeite).forEach((k) => { glasSeite[k] = []; });
  [['N', z0], ['S', z1]].forEach(([k, z]) => neu(k, (Q) => { for (let i = 0; i <= n * sp; i++) { const a = -x + 2 * x * i / (n * sp); if (!(i % sp)) continue; Q.stab([a, RAUMH, z], [a, F, zm], 0.013, c, 4); if (!(H && k === 'S' && Math.abs(a - tx) < 0.52)) Q.stab([a, SH, z], [a, RAUMH, z], 0.013, c, 4); } if (k === 'N') Q.stab([-x, 1.95, z], [x, 1.95, z], 0.02, c, 6); Q.stab([-x, (RAUMH + F) / 2, (z + zm) / 2], [x, (RAUMH + F) / 2, (z + zm) / 2], 0.02, c, 6); }));
  [['W', -x], ['O', x]].forEach(([k, a]) => neu(k, (Q) => { const m = 10; for (let i = 1; i < m; i++) { const z = z0 + tief * i / m, y = RAUMH + (F - RAUMH) * (1 - Math.abs(z - zm) / (tief / 2)); Q.stab([a, SH, z], [a, y, z], i === m / 2 ? 0.03 : 0.013, c, 4); } Q.stab([a, 1.95, z0], [a, 1.95, z1], 0.02, c, 6); }));
  // Trennrahmen zum kühlen Haus (fertige Erweiterung nach Osten oder Westen): offener Durchgang, drüben helle Steinplatten
  { const E = THAUS && landDef(); if (E && landFertig() && (E.seite === 'O' || E.seite === 'W')) { const q = E.seite === 'O' ? 1 : -1, a = q * (x - E.m), mitte = 0.7; [z0, zm - mitte, zm + mitte, z1].forEach((z) => { const y = RAUMH + (F - RAUMH) * (1 - Math.abs(z - zm) / (tief / 2)); R.stab([a, 0, z], [a, y, z], 0.045, c, 8); }); [z0, z1].forEach((z) => R.stab([a, RAUMH, z], [a, F, zm], 0.045, c, 8)); R.stab([a, RAUMH, z0], [a, RAUMH, z1], 0.045, c, 8);
    [[z0, zm - mitte], [zm + mitte, z1]].forEach(([u, v]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(v - u, RAUMH), new THREE.MeshBasicMaterial({ color: TOPF.schnee, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); m.position.set(a, RAUMH / 2, (u + v) / 2); m.rotation.y = Math.PI / 2; gelG.add(m); });
    const P = bauTeile(RG), nx = Math.round((E.m - 0.2) / 0.62), nz = Math.round((tief - 0.3) / 0.62), dx = (E.m - 0.2) / nx, dz = (tief - 0.3) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) P.kasten(dx - 0.03, 0.016, dz - 0.03, TOPF.sand, a + q * (0.08 + (i + 0.5) * dx), 0.008, z0 + 0.15 + (j + 0.5) * dz); P.fertig(); } }
  R.fertig();
  if (hofT.g) hofT.g = null; if (H) { // Tür nach draußen mit eigener Angel (tuerTick, 60b-schuppen.js), davor eine Trittplatte
    [-0.5, 0.5].forEach((a) => T.stab([tx + a, 0, z1], [tx + a, 2.1, z1], 0.035, c)); T.stab([tx - 0.5, 2.1, z1], [tx + 0.5, 2.1, z1], 0.035, c);
    { const g = new THREE.Group(), Q = bauTeile(g), b = -0.94; g.position.set(tx + 0.47, 0, z1); g.userData.tuer = { dreh: 1.6 }; [0.05, 1.05, 2.05].forEach((y) => Q.stab([0, y, 0], [b, y, 0], y === 1.05 ? 0.018 : 0.024, c)); [0, b].forEach((q) => Q.stab([q, 0.05, 0], [q, 2.05, 0], 0.026, c)); Q.kasten(-b - 0.04, 0.34, 0.02, TOPF.schiefer, b / 2, 0.23, 0); Q.kasten(0.03, 0.14, 0.07, TOPF.zinnober, b + 0.07, 1.05, 0);
      Q.fertig(); const m = new THREE.Mesh(new THREE.PlaneGeometry(-b - 0.05, 1.62), new THREE.MeshBasicMaterial({ color: TOPF.schnee, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); m.userData.own = 1; m.position.set(b / 2, 1.23, 0); g.add(m); gelG.add(g); hofT.g = g; tuerSetz([g], TUERST.hof); }
    T.kasten(1.1, 0.05, 0.6, TOPF.schiefer, tx, 0.025, z1 + 0.42);
    hofBodenC = new THREE.Color(TOPF[H.boden || 'oliv']); hofBodenM.color.copy(hofBodenC); const m = new THREE.Mesh(new THREE.PlaneGeometry(L.w + 0.04, H.d + 0.02), hofBodenM); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.012, z1 + H.d / 2); m.receiveShadow = true; gelG.add(m);
  }
  if (THAUS && landDef() && landFertig() && landDef().seite === 'O') { const a = L.w / 2 - landDef().m, dz = 0.7; [[z0, zm - dz], [zm + dz, z1]].forEach(([p, q]) => { T.kasten(0.1, 0.2, q - p, TOPF.schiefer, a, 0.1, (p + q) / 2); T.stab([a, 0, p === z0 ? q : p], [a, RAUMH, p === z0 ? q : p], 0.03, c); }); T.stab([a, RAUMH, z0], [a, RAUMH, z1], 0.03, c); } // Wand zum kühlen Haus
  T.kasten(2 * x, 0.04, tief, TOPF.schiefer, 0, -0.024, zm); // Bodenplatte bis in die Ecken
  T.fertig();
  if (GEL.gruen) ranken(n, x, z0, z1, H);
  RG.traverse(ohneSchatten); Object.values(glasSeite).forEach((L) => L.forEach((G) => G.traverse(ohneSchatten)));
  if (H) hofWuchs(L, H, z1, tx);
  glasSch.length = 0; const glas = (k) => { const M = new THREE.MeshBasicMaterial({ color: TOPF.schnee, transparent: true, opacity: GLASNAH, depthWrite: false, side: THREE.DoubleSide }); M.userData = { s: k }; glasSch.push(M); return M; }, sch = (k, w, h, px, py, pz, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glas(k)); m.position.set(px, py, pz); m.rotation.y = ry || 0; gelG.add(m); };
  glasNass.length = glasWeiss.length = 0; // Dach: je Seite eine Fläche mit der Unterkante an der Traufe
  const lage = (k, art, w, h, setze) => { const T = glasBild(art), q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / (art === 'regen' ? 2.4 : h), uv.getY(i) * (art === 'regen' ? h / 2.4 : 1));
    const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: T, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 6; m.userData.s = k; setze(m); gelG.add(m); (art === 'regen' ? glasNass : glasWeiss).push(m); };
  const halb = tief / 2, lang = Math.hypot(halb, F - RAUMH), neig = Math.atan2(halb, F - RAUMH);
  const dach = (s) => (m) => { m.rotation.order = 'YXZ'; m.position.set(0, (RAUMH + F) / 2 + 0.02, zm + s * halb / 2); m.rotation.set(-neig, s > 0 ? 0 : Math.PI, 0); };
  [[1, 'S'], [-1, 'N']].forEach(([s, k]) => { ['regen', 'schnee'].forEach((art) => lage(k, art, 2 * x, lang, dach(s))); const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * x, lang), glas(k)); dach(s)(m); gelG.add(m); });
  lage('N', 'regen', 2 * x, RAUMH, (m) => m.position.set(0, RAUMH / 2, z0)); vorn.forEach(([a, e]) => { lage('S', 'regen', e - a, RAUMH, (m) => m.position.set((a + e) / 2, RAUMH / 2, z1)); sch('S', e - a, RAUMH, (a + e) / 2, RAUMH / 2, z1); });
  [['W', -x], ['O', x]].forEach(([k, a]) => lage(k, 'regen', tief, RAUMH, (m) => { m.position.set(a, RAUMH / 2, zm); m.rotation.y = Math.PI / 2; }));
  sch('N', 2 * x, RAUMH, 0, RAUMH / 2, z0); [['W', -x], ['O', x]].forEach(([k, a]) => { sch(k, tief, RAUMH, a, RAUMH / 2, zm, Math.PI / 2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, RAUMH, z0, a, RAUMH, z1, a, F, zm], 3)); gelG.add(new THREE.Mesh(g, glas(k))); });
};
buildHouse();

