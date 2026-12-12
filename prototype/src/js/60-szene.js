// ---------- three.js ----------
const canvas = $('#gl'), stageEl = $('#stage');
let R;
try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { R = null; }
if (!R) { $('#nogl').style.display = 'flex'; return; }
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 60);
const hemi = new THREE.HemisphereLight(0xffffff, 0xa89878, 0.62); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xfff3dc, 0.5); scene.add(sunL); scene.add(sunL.target);
const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
// Rasen, Wege, Kompass
const groundG = new THREE.Group(); scene.add(groundG);
const LAWN = { x: 0, z: -0.2, w: GARD.lawn.w, d: GARD.lawn.d, r: 0.7 };
const rrect = (w, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const pathMat = lam(0xe8dcc3), lawnMats = [lam(0xb9d39a), lam(0x8fa970)];
const letter = (txt) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.88)'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#2b3a30'; g.font = '800 68px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 68); return new THREE.CanvasTexture(c); };
const letterT = {}; ['N', 'O', 'S', 'W'].forEach((t) => { letterT[t] = new THREE.MeshBasicMaterial({ map: letter(t), transparent: true }); });
const clearG = (g) => { while (g.children.length) { const o = g.children.pop(); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } };
const buildGround = () => {
  clearG(groundG); LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d; LAWN.z = -0.2;
  const lawn = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(LAWN.w, LAWN.d, LAWN.r), { depth: 0.14, bevelEnabled: false, curveSegments: 10 }), lawnMats);
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(LAWN.x, -0.14, LAWN.z); groundG.add(lawn);
  const fx = LAWN.w / 7.8, fz = LAWN.d / 5.6;
  (GARD.paths || [[0.4, -0.13, 6.4, 0.55], [0, 1.15, 0.55, 2.55]]).forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * (w > d ? fx : 1), d * (d > w ? fz : 1)), pathMat); m.rotation.x = -Math.PI / 2; m.position.set(x * fx, 0.003, LAWN.z + (z - LAWN.z) * fz); groundG.add(m); });
  const x0 = LAWN.x - LAWN.w / 2, x1 = LAWN.x + LAWN.w / 2, z0 = LAWN.z - LAWN.d / 2, z1 = LAWN.z + LAWN.d / 2;
  [['N', LAWN.x + 0.9, z0 + 0.3], ['O', x1 - 0.35, LAWN.z + 0.07], ['S', LAWN.x, z1 - 0.35], ['W', x0 + 0.35, LAWN.z - 1.7 * fz]].forEach(([t, x, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), letterT[t]); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); groundG.add(m); });
};
// Holz
const woodCv = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); ['#c99f72', '#bf9468', '#c6996c'].forEach((col, q) => { g.fillStyle = col; g.fillRect(0, q * 43, 512, 43); g.fillStyle = 'rgba(80,50,25,0.35)'; g.fillRect(0, q * 43 + 41, 512, 2); }); g.strokeStyle = 'rgba(120,80,40,0.18)'; for (let q = 0; q < 14; q++) { g.beginPath(); const y = 6 + q * 9; g.moveTo(0, y); g.bezierCurveTo(140, y + 4, 300, y - 4, 512, y + 2); g.stroke(); } return c; })();
const woodT = new THREE.CanvasTexture(woodCv); woodT.wrapS = THREE.RepeatWrapping;
const wallM = lam(0xffffff, { map: woodT }), wallTopM = lam(0xd9b88a);
// Requisiten: Apfelbaum, Kompost, Regentonne
const propsG = new THREE.Group(); scene.add(propsG);
const TREE = { x: GARD.tree.x, z: GARD.tree.z, cy: TCY, r: TR };
const treeG = new THREE.Group(); treeG.position.set(TREE.x, 0, TREE.z); propsG.add(treeG);
const barkM = lam(0x8a6a4e);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.65, 10), barkM); trunk.position.y = 0.82; treeG.add(trunk);
const crownM = new THREE.MeshPhongMaterial({ color: 0x6e9e58, flatShading: true, shininess: 0, specular: 0x000000 });
const crown = new THREE.Group(); crown.position.y = TREE.cy; treeG.add(crown);
[[0, 0, 0, 0.84], [0.5, -0.16, 0.3, 0.62], [-0.48, -0.1, -0.26, 0.64], [0.1, 0.38, -0.1, 0.6], [-0.18, -0.22, 0.46, 0.55]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), crownM); m.position.set(x, y, z); crown.add(m); });
const branches = new THREE.Group(); branches.position.y = 1.6; treeG.add(branches);
[[0.5, 0.2, 0.9], [-0.55, -0.3, 0.85], [0.1, 0.6, 1.0], [-0.2, -0.7, 0.8], [0.0, 0.0, 1.1]].forEach(([ax, az, l]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, l, 6), barkM); m.position.set(ax * l * 0.45, l * 0.42, az * l * 0.45); m.rotation.set(az * 0.9, 0, -ax * 0.9); branches.add(m); });
const appleM = lam(0xd8402e); const apples = new THREE.Group(); crown.add(apples);
seed = 31; for (let q = 0; q < 14; q++) { const th = rnd() * Math.PI * 2, ph = 0.3 + rnd() * 1.6, v = new THREE.Vector3(Math.cos(th) * Math.sin(ph), Math.cos(ph) * 0.8, Math.sin(th) * Math.sin(ph)).multiplyScalar(0.9); const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), appleM); m.position.copy(v); apples.add(m); }
const compM = lam(0xffffff, { map: woodT }), heap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), [compM, compM, lam(0x5a4331), compM, compM, compM]); heap.position.set(GARD.heap.x, 0.325, GARD.heap.z); propsG.add(heap);
// Füllstand: ein Hügel über dem Kasten, frisch grünbraun, reif fast schwarz
const heapMound = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6b5a34 })); heapMound.position.set(0, 0.325, 0); heap.add(heapMound);
const SHED = { x: GARD.shed.x, z: GARD.shed.z }, BARREL = { x: GARD.shed.x + 0.82, z: GARD.shed.z + 0.1 };
const shedG = new THREE.Group(); shedG.position.set(SHED.x, 0, SHED.z); propsG.add(shedG);
const shedM = lam(0xffffff, { map: woodT });
const shedBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.8), shedM); shedBox.position.y = 0.575; shedG.add(shedBox);
const roofS = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, 0.42)]);
const roofGeo = new THREE.ExtrudeGeometry(roofS, { depth: 0.96, bevelEnabled: false }); roofGeo.translate(0, 1.15, -0.48);
const roof = new THREE.Mesh(roofGeo, lam(0x9c5b45)); shedG.add(roof);
const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.85, 0.02), lam(0x7d5a3c)); door.position.set(-0.18, 0.43, 0.41); shedG.add(door);
const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), lam(0x8a8f8c)); pipe.position.set(0.62, 1.0, 0.1); shedG.add(pipe);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.8, 20), [lam(0x5f8790), lam(0x3f5f68), lam(0x5f8790)]); barrel.position.set(BARREL.x, 0.4, BARREL.z); propsG.add(barrel);
const barrelTop = new THREE.Mesh(new THREE.CircleGeometry(0.23, 20), lam(0x3c6c8a)); barrelTop.rotation.x = -Math.PI / 2; barrelTop.position.set(BARREL.x, 0.79, BARREL.z); propsG.add(barrelTop);
const treeLook = (d) => {
  if (d < 100 || d > 318) return null;
  const C = [[100, '#c3d6a0'], [110, '#f4e3ea'], [126, '#f2e6ea'], [140, '#7aa860'], [262, '#6e9e58'], [292, '#cf9f45'], [318, '#bd7238']];
  let i = 0; while (i < C.length - 2 && d > C[i + 1][0]) i++;
  return { col: lerpC(C[i][1], C[i + 1][1], (d - C[i][0]) / (C[i + 1][0] - C[i][0])), sc: d < 112 ? 0.75 + 0.25 * SS(100, 112, d) : d > 300 ? 1 - 0.3 * SS(300, 318, d) : 1, apples: d > 200 && d < 285 };
};
// ---------- Beete ----------
const faceColsOf = (b) => {
  const at = (i, j) => b.cells[j * b.nx + i], I = [...Array(b.nx).keys()], J = [...Array(b.nz).keys()], Ir = [...I].reverse(), Jr = [...J].reverse();
  return [J.map((j) => Ir.map((i) => at(i, j))), Jr.map((j) => I.map((i) => at(i, j))), I.map((i) => J.map((j) => at(i, j))), Ir.map((i) => Jr.map((j) => at(i, j)))];
};
const bedObjs = [];
const buildBedMeshes = () => {
  bedObjs.forEach((o) => { scene.remove(o); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }); bedObjs.length = 0;
  BEDS.forEach((b) => {
    b.fadeMats = [lam(0xffffff, { map: woodT }), lam(b.type === 'hoch' ? 0xcfa979 : 0xd9b88a)]; b.fade = 1;
    b.box = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.08, b.h, b.d + 0.08), [0, 0, 1, 0, 0, 0].map((q) => b.fadeMats[q]));
    b.box.position.set(b.x, b.h / 2 - 0.002, b.z); b.box.userData.bed = b; scene.add(b.box);
    b.soilCv = document.createElement('canvas'); b.soilCv.width = b.nx * 128; b.soilCv.height = b.nz * 128;
    b.soilT = new THREE.CanvasTexture(b.soilCv); b.soilT.anisotropy = 4;
    b.top = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.d), lam(0xffffff, { map: b.soilT })); b.fadeMats.push(b.top.material);
    b.top.rotation.x = -Math.PI / 2; b.top.position.set(b.x, b.h + 0.001, b.z); b.top.userData.bed = b; scene.add(b.top);
    b.rootCv = [0, 1, 2, 3].map((q) => { const c = document.createElement('canvas'); c.width = (q < 2 ? b.nz : b.nx) * 128; c.height = 512; return c; });
    b.rootT = b.rootCv.map((c) => new THREE.CanvasTexture(c));
    const rm = b.rootT.map((t) => lam(0xffffff, { map: t }));
    b.rootBox = new THREE.Mesh(new THREE.BoxGeometry(b.w, RD, b.d), [rm[0], rm[1], lam(0x6b4e38), lam(0x8a6d4b), rm[2], rm[3]]);
    b.rootBox.position.set(b.x, b.h - RD / 2 - 0.003, b.z); b.rootBox.visible = false; scene.add(b.rootBox);
    // Regendach über Tomaten und Schneckenkragen als sichtbare Zeichen
    b.roofM = new THREE.Group(); b.roofM.visible = b.roof; scene.add(b.roofM);
    const pm = lam(0xd8dde0, { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), postM = lam(0xb08a62);
    const rp = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 0.1, b.d * 0.7), pm); rp.rotation.x = -Math.PI / 2 + 0.12; rp.position.set(b.x, b.h + 1.75, b.z - b.d * 0.1); b.roofM.add(rp);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.75, 0.03), postM); m.position.set(b.x + sx * (b.w / 2 + 0.02), b.h + 0.87, b.z + sz * b.d * 0.33 - b.d * 0.1); b.roofM.add(m); });
    const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(b.w + 0.12, 0.05, b.d + 0.12)), new THREE.LineBasicMaterial({ color: 0x7c868c })); ring.position.set(b.x, b.h + 0.025, b.z); b.collarRing = ring; ring.visible = b.collar; scene.add(ring);
    bedObjs.push(b.box, b.top, b.rootBox, ring, b.roofM);
    b.faceCols = faceColsOf(b);
  });
};
let sunHours = null, shadeNow = null;
const drawSoil = (b, big) => {
  const g = b.soilCv.getContext('2d'), w = 128;
  b.cells.forEach((c) => {
    const x = c.i * w, y = (b.nz - 1 - c.j) * w;
    let f = (c.i + c.j) % 2 ? '#7a5b42' : '#83634a';
    if (c.mulch) f = (c.i + c.j) % 2 ? '#c8ad74' : '#cfb47b';
    if (st.sun && sunHours) { const h = sunHours[c.k]; f = lerpC('#5b4a3e', '#e7b443', cl01((h - 6) / 8)); }
    if (st.soil) f = nCol(nAt(c, st.day));
    if (st.water) f = wCol(wAt(c, st.day));
    if (st.health) f = hCol(Math.max(c.hs[dI(st.day)], c.sd[dI(st.day)] * 0.9));
    g.fillStyle = f; g.fillRect(x, y, w, w);
    if (c.mulch && !(st.sun && sunHours) && !st.soil && !st.water && !st.health) { g.strokeStyle = 'rgba(150,115,60,0.55)'; g.lineWidth = 3; seed = 3 + c.k; for (let q = 0; q < 14; q++) { const px = x + rnd() * w, py = y + rnd() * w, a = rnd() * Math.PI; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * 22, py + Math.sin(a) * 22); g.stroke(); } }
    if (st.sun && shadeNow && shadeNow[c.k]) { g.fillStyle = 'rgba(30,30,50,0.38)'; g.fillRect(x, y, w, w); }
    g.strokeStyle = 'rgba(255,240,220,0.16)'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, w - 3, w - 3);
    if (st.water && big) { const v = wAt(c, st.day); g.fillStyle = v > 0.55 ? 'rgba(255,255,255,0.92)' : 'rgba(30,40,30,0.8)'; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(Math.round(v * 100) + ' %', x + 10, y + w - 12); }
    if (st.soil && big) { const v = nAt(c, st.day); g.fillStyle = v > 9 ? 'rgba(255,255,255,0.92)' : 'rgba(30,40,30,0.8)'; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(v.toFixed(1).replace('.', ','), x + 10, y + w - 12); }
    if (st.sun && sunHours && big) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(sunHours[c.k].toFixed(1).replace('.', ',') + ' h', x + 10, y + w - 12); }
  });
  b.soilT.needsUpdate = true;
};
// Wurzeln
const drawRoot = (g, k, p, d, x0, cw, pxm, col, a, sel) => {
  const dep = (p.root[0] + (p.root[1] - p.root[0]) * SS(p.a, p.m + 25, d)) / 100 * pxm, gr = SS(p.a, p.m, d);
  g.globalAlpha = a; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  const w = (v) => v * (sel ? 1.35 : 1);
  if (k === 'C') { g.fillStyle = '#f08a35'; const r = 0.03 * pxm * gr + 3; g.beginPath(); g.moveTo(x0 - r, 0); g.quadraticCurveTo(x0 - r * 0.8, dep * 0.25, x0, dep * 0.5); g.quadraticCurveTo(x0 + r * 0.8, dep * 0.25, x0 + r, 0); g.closePath(); g.fill(); g.lineWidth = w(2); g.beginPath(); g.moveTo(x0, dep * 0.48); g.lineTo(x0 + 2, dep); g.stroke(); for (let s = 0; s < 5; s++) { const y = dep * (0.55 + s * 0.09), sd = s % 2 ? 1 : -1; g.lineWidth = w(1.2); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sd * 12, y + 10); g.stroke(); } g.globalAlpha = 1; return; }
  if (k === 'P') { // Kartoffel: Büschelwurzeln plus Knollen an Stolonen
    g.lineWidth = w(2); for (let s = 0; s < 9; s++) { const t = s / 8 - 0.5; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + t * cw * 0.3, dep * 0.5, x0 + t * cw * 0.7, dep * (0.75 + 0.25 * Math.cos(t * 2.6))); g.stroke(); }
    const tub = SS(p.a + 50, p.m, d); if (tub > 0.05) { g.fillStyle = '#e2c48a'; [[-0.32, 0.22], [0.3, 0.26], [-0.12, 0.36], [0.16, 0.16], [0.02, 0.3]].forEach(([fx, fy]) => { g.beginPath(); g.ellipse(x0 + fx * cw, fy * pxm * 0.6, 4 + 13 * tub, 3 + 9 * tub, 0.3, 0, 7); g.fill(); }); }
    g.globalAlpha = 1; return;
  }
  if (k === 'Z' || k === 'G' || k === 'S' || k === 'F' || k === 'b' || k === 'R' || k === 'L') { const n = k === 'Z' || k === 'L' ? 13 : 10; g.lineWidth = w(k === 'Z' || k === 'L' ? 2.2 : 2); for (let s = 0; s < n; s++) { const t = s / (n - 1) - 0.5, ex = x0 + t * cw * (k === 'Z' || k === 'L' ? 0.5 : 0.85), ey = dep * (0.7 + 0.3 * Math.cos(t * 2.6)); g.beginPath(); g.moveTo(x0 + t * 6, 0); g.bezierCurveTo(x0 + t * cw * 0.15, ey * 0.35, ex - t * 8, ey * 0.7, ex, ey); g.stroke(); } g.globalAlpha = 1; return; }
  const wide = k === 'T' ? 0.42 : k === 'Q' ? 0.5 : k === 'B' || k === 'B2' || k === 'B2p' ? 0.2 : 0.16, spr = wide * pxm * (0.45 + 0.55 * gr);
  g.lineWidth = w(k === 'T' || k === 'Q' ? 5 : 3.6); g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + 7, dep * 0.3, x0 - 6, dep * 0.65, x0 + 2, dep); g.stroke();
  const n2 = k === 'T' || k === 'Q' ? 9 : 6;
  for (let s = 0; s < n2; s++) {
    const f = (s + 0.7) / (n2 + 0.5), sd = s % 2 ? 1 : -1, sp = spr * (1 - f * 0.6), y = dep * f * 0.9, ex = x0 + sd * sp, ey = y + dep * 0.22;
    g.lineWidth = w(k === 'T' ? 2.8 : 2.2); g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + sd * sp * 0.55, y + 3, ex, ey); g.stroke();
    g.lineWidth = w(1.3); g.beginPath(); g.moveTo(x0 + sd * sp * 0.6, y + dep * 0.06); g.quadraticCurveTo(x0 + sd * sp * 0.7, y + dep * 0.14, x0 + sd * sp * 0.5, y + dep * 0.24); g.stroke();
  }
  if ((k === 'B' || k === 'B2' || k === 'B2p') && d > 160) { g.fillStyle = '#f2c3a8'; for (let s = 0; s < 8; s++) { g.beginPath(); g.arc(x0 + (s % 2 ? 1 : -1) * (8 + s * 5), dep * (0.18 + s * 0.08), 4.5, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
};
const drawRoots = (b, d) => {
  b.rootCv.forEach((c, q) => {
    const g = c.getContext('2d'), W = c.width, H = c.height, pxm = H / RD, cols = b.faceCols[q], cw = W / cols.length;
    [[0, 0.25, '#4a3527'], [0.25, 0.55, '#5a4130'], [0.55, 0.85, '#6c5038'], [0.85, RD, '#7d6043']].forEach(([a, bb, col]) => { g.fillStyle = col; g.fillRect(0, a * pxm, W, (bb - a) * pxm + 1); });
    seed = 7 + q; for (let s = 0; s < 90; s++) { g.fillStyle = 'rgba(255,235,200,0.08)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 2 + rnd() * 4, 1.4 + rnd() * 2, 0, 0, 7); g.fill(); }
    const depth = cols[0].length;
    for (let k = depth - 1; k >= 0; k--) cols.forEach((col, n) => {
      const cell = col[k], p = phaseOf(cell, d); if (!p) return;
      const sel = st.sel === cell.k, a = k === 0 ? 1 : Math.max(0.1, 0.34 - k * 0.06);
      drawRoot(g, p.k, p, d, (n + 0.5) * cw, cw, pxm, sel ? '#ffc46b' : k === 0 ? '#f6e9cf' : '#e9d6b2', sel ? 1 : a, sel);
    });
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = '700 22px Manrope, sans-serif'; g.textAlign = 'left';
    [30, 60, 90].forEach((cmv) => { const y = cmv / 100 * pxm; g.fillRect(0, y - 1, 18, 3); g.fillText(cmv + ' cm', 24, y + 8); });
    b.rootT[q].needsUpdate = true;
  });
};
// Pflanzen
const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(30,20,10,0.38)'); gr.addColorStop(1, 'rgba(30,20,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const plantG = new THREE.Group(); scene.add(plantG);
const stakeGeo = new THREE.BoxGeometry(0.022, 1.5, 0.022), stakeM = lam(0xd3ab7c), unitPlane = new THREE.PlaneGeometry(1, 1);
const buildCellMeshes = () => {
  while (plantG.children.length) plantG.remove(plantG.children[0]);
  cells.forEach((c) => {
    const y = c.b.h;
    c.spr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false }));
    c.spr.position.set(c.x, y, c.z); c.spr.userData.cell = c; plantG.add(c.spr);
    c.topm = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false }));
    c.topm.rotation.x = -Math.PI / 2; c.topm.position.set(c.x, y + 0.004, c.z); plantG.add(c.topm);
    c.blob = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }));
    c.blob.rotation.x = -Math.PI / 2; c.blob.position.set(c.x + 0.02, y + 0.002, c.z + 0.02); plantG.add(c.blob);
    c.stake = new THREE.Mesh(stakeGeo, stakeM); c.stake.position.set(c.x - 0.06, y + 0.75, c.z + 0.04); c.stake.visible = false; plantG.add(c.stake);
    c.shadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2a2620, transparent: true, opacity: 0.2, depthWrite: false }));
    c.shadow.visible = false; plantG.add(c.shadow);
  });
};
const selRing = (() => { const o = CELL / 2 - 0.006, i = o - 0.018, sh = new THREE.Shape([new THREE.Vector2(-o, -o), new THREE.Vector2(o, -o), new THREE.Vector2(o, o), new THREE.Vector2(-o, o)]); sh.holes.push(new THREE.Path([new THREE.Vector2(-i, -i), new THREE.Vector2(-i, i), new THREE.Vector2(i, i), new THREE.Vector2(i, -i)])); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0xf06a3f, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; })();
scene.add(selRing);
// Platzbedarf der gewählten Pflanze als Kreis (Fläche wie empfohlener Abstand)
const spaceRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 56), new THREE.MeshBasicMaterial({ color: 0x2f7a3f, transparent: true, opacity: 0.8, depthWrite: false }));
spaceRing.rotation.x = -Math.PI / 2; spaceRing.visible = false; scene.add(spaceRing);
// Sonne
const sunVec = (s) => new THREE.Vector3(Math.sin(s.az) * Math.cos(s.el), Math.sin(s.el), -Math.cos(s.az) * Math.cos(s.el));
const sunG = new THREE.Group(); scene.add(sunG); sunG.visible = false;
const arcLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe9a91c })); sunG.add(arcLine);
const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#f2b632'; g.lineWidth = 7; for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); } g.fillStyle = '#f6c13d'; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })(), depthTest: false }));
sunG.add(sunDisc);
const treeShadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2a2620, transparent: true, opacity: 0.22, depthWrite: false })); treeShadow.rotation.x = -Math.PI / 2; treeShadow.position.y = 0.005; treeShadow.visible = false; scene.add(treeShadow);
let treeNow = null;
// Polygon auf das Rasenrechteck zuschneiden (Sutherland-Hodgman), Punkte als (x, -z)
const clipLawn = (pts) => {
  const x0 = LAWN.x - LAWN.w / 2 + 0.05, x1 = LAWN.x + LAWN.w / 2 - 0.05, y0 = -(LAWN.z + LAWN.d / 2 - 0.05), y1 = -(LAWN.z - LAWN.d / 2 + 0.05);
  const edges = [[(p) => p.x >= x0, (a, b) => new THREE.Vector2(x0, a.y + (b.y - a.y) * (x0 - a.x) / (b.x - a.x))], [(p) => p.x <= x1, (a, b) => new THREE.Vector2(x1, a.y + (b.y - a.y) * (x1 - a.x) / (b.x - a.x))], [(p) => p.y >= y0, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y0 - a.y) / (b.y - a.y), y0)], [(p) => p.y <= y1, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y1 - a.y) / (b.y - a.y), y1)]];
  let out = pts;
  edges.forEach(([inside, cut]) => { const inp = out; out = []; inp.forEach((cur, i) => { const prev = inp[(i + inp.length - 1) % inp.length]; if (inside(cur)) { if (!inside(prev)) out.push(cut(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cut(prev, cur)); }); });
  return out;
};
const treeBlocks = (px, py, pz, ex, ey, ez) => { if (!treeNow) return false; const cx = TREE.x - px, cy = TREE.cy - py, cz = TREE.z - pz, t = cx * ex + cy * ey + cz * ez; if (t <= 0) return false; const r = TREE.r * treeNow.sc; return cx * cx + cy * cy + cz * cz - t * t < r * r; };
// Ausblenden, was in Beet- und Pflanzenansicht vor dem Beet steht
const fadeMats = (obj) => { const out = []; obj.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!out.includes(m)) out.push(m); }); }); return out; };
const FADERS = [
  { c: new THREE.Vector3(), r: 1.25, mats: fadeMats(treeG), f: 1 },
  { c: heap.position, r: 0.6, mats: fadeMats(heap), f: 1 },
  { c: new THREE.Vector3(), r: 0.45, mats: fadeMats(barrel).concat(fadeMats(barrelTop)), f: 1 },
  { c: new THREE.Vector3(), r: 1.0, mats: fadeMats(shedG), f: 1 }
];
const placeProps = () => {
  TREE.x = GARD.tree.x; TREE.z = GARD.tree.z; treeG.position.set(TREE.x, 0, TREE.z); treeG.visible = GARD.tree.on;
  heap.position.set(GARD.heap.x, 0.325, GARD.heap.z);
  SHED.x = GARD.shed.x; SHED.z = GARD.shed.z; BARREL.x = SHED.x + 0.82; BARREL.z = SHED.z + 0.1;
  shedG.position.set(SHED.x, 0, SHED.z); barrel.position.set(BARREL.x, 0.4, BARREL.z); barrelTop.position.set(BARREL.x, 0.79, BARREL.z);
  FADERS[0].c.set(TREE.x, 1.5, TREE.z); FADERS[2].c.set(BARREL.x, 0.4, BARREL.z); FADERS[3].c.set(SHED.x, 1.0, SHED.z);
};
// Garten neu aufbauen (nach Bearbeiten, Laden, Zurücksetzen)
const rebuildScene = () => { buildGround(); placeProps(); buildBedMeshes(); buildCellMeshes(); };
rebuildScene();
const updFade = () => {
  const dir = camDir(st.az, st.el), on = st.lvl !== 'garden';
  const occ = (c, r, f) => { if (!on) return 1; const b = f, d = c.clone().sub(new THREE.Vector3(b.x, b.h + 0.3, b.z)), t = d.dot(dir); if (t <= 0) return 1; const perp = d.sub(dir.clone().multiplyScalar(t)).length(); return perp < r + Math.hypot(b.w, b.d) * 0.42 + 0.1 ? 0.16 : 1; };
  const fb = BEDS[st.bed];
  FADERS.forEach((F) => { const f = occ(F.c, F.r, fb); if (f !== F.f) { F.f = f; F.mats.forEach((m) => { m.opacity = f; m.transparent = f < 1; m.depthWrite = f > 0.5; m.needsUpdate = true; }); } });
  BEDS.forEach((b) => { const f = b === fb ? 1 : occ(new THREE.Vector3(b.x, b.h + 0.2, b.z), Math.hypot(b.w, b.d) * 0.42, fb); if (f !== b.fade) { b.fade = f; b.fadeMats.forEach((m) => { m.opacity = f; m.transparent = f < 1; m.depthWrite = f > 0.5; m.needsUpdate = true; }); } });
};
