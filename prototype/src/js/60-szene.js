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
const PATHR = []; // Wege in Weltkoordinaten (für die Wiese)
const buildGround = () => {
  clearG(groundG); LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d; LAWN.z = -0.2;
  const lawn = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(LAWN.w, LAWN.d, LAWN.r), { depth: 0.14, bevelEnabled: false, curveSegments: 10 }), lawnMats);
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(LAWN.x, -0.14, LAWN.z); groundG.add(lawn);
  // eigene Wege stehen in Metern im Datensatz; die alten Standardwege wachsen mit dem Rasen mit
  const own = !!GARD.paths, fx = own ? 1 : LAWN.w / 7.8, fz = own ? 1 : LAWN.d / 5.6;
  PATHR.length = 0;
  (GARD.paths || [[0.4, -0.13, 6.4, 0.55], [0, 1.15, 0.55, 2.55]]).forEach(([x, z, w, d, a]) => { PATHR.push({ x: x * fx, z: LAWN.z + (z - LAWN.z) * fz, w: w * (w > d ? fx : 1), d: d * (d > w ? fz : 1), a: a || 0 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * (w > d ? fx : 1), d * (d > w ? fz : 1)), pathMat); m.rotation.x = -Math.PI / 2; if (a) m.rotation.z = -a * Math.PI / 180; m.position.set(x * fx, 0.003, LAWN.z + (z - LAWN.z) * fz); groundG.add(m); });
  const x0 = LAWN.x - LAWN.w / 2, x1 = LAWN.x + LAWN.w / 2, z0 = LAWN.z - LAWN.d / 2, z1 = LAWN.z + LAWN.d / 2;
  // Himmelsrichtungen am Rand, aber nicht unter Beeten, Kompost oder Schuppen: sonst die nächste freie Stelle
  const hid = (x, z) => BEDS.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.2 && Math.abs(z - b.z) < b.d / 2 + 0.2) || [GARD.heap, GARD.heap2].some((h) => h && Math.abs(x - h.x) < 0.6 && Math.abs(z - h.z) < 0.6) || (Math.abs(x - GARD.shed.x) < 1.5 && Math.abs(z - GARD.shed.z) < 0.7);
  const spot = (x, z) => { if (!hid(x, z)) return [x, z]; let best = [x, z], bd = 1e9; for (let px = x0 + 0.35; px <= x1 - 0.35; px += 0.1) for (let pz = z0 + 0.35; pz <= z1 - 0.35; pz += 0.1) { const dd = Math.hypot(px - x, pz - z); if (dd < bd && !hid(px, pz)) { bd = dd; best = [px, pz]; } } return best; };
  [['N', LAWN.x + 0.9, z0 + 0.3], ['O', x1 - 0.35, LAWN.z + 0.07], ['S', LAWN.x, z1 - 0.35], ['W', x0 + 0.35, LAWN.z - 1.7 * fz]].forEach(([t, x, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), letterT[t]); m.rotation.x = -Math.PI / 2; const [px, pz] = spot(x, z); m.position.set(px, 0.006, pz); groundG.add(m); });
};
// Holz
const woodCv = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); ['#c99f72', '#bf9468', '#c6996c'].forEach((col, q) => { g.fillStyle = col; g.fillRect(0, q * 43, 512, 43); g.fillStyle = 'rgba(80,50,25,0.35)'; g.fillRect(0, q * 43 + 41, 512, 2); }); g.strokeStyle = 'rgba(120,80,40,0.18)'; for (let q = 0; q < 14; q++) { g.beginPath(); const y = 6 + q * 9; g.moveTo(0, y); g.bezierCurveTo(140, y + 4, 300, y - 4, 512, y + 2); g.stroke(); } return c; })();
const woodT = new THREE.CanvasTexture(woodCv); woodT.wrapS = THREE.RepeatWrapping;
const wallM = lam(0xffffff, { map: woodT }), wallTopM = lam(0xd9b88a);
// Requisiten: Obstbäume, Kompost, Regentonne
const propsG = new THREE.Group(); scene.add(propsG);
// Obstbäume: je Baum Stamm, Äste, Laubballen, Wasserschosse und Früchte, gebaut aus den Astgruppen des Modells
const unitCyl = new THREE.CylinderGeometry(0.55, 1, 1, 7); unitCyl.translate(0, 0.5, 0);
const unitBall = new THREE.IcosahedronGeometry(1, 1), unitFruit = new THREE.SphereGeometry(1, 8, 6);
const treesG = new THREE.Group(); propsG.add(treesG);
const TREES3 = {};
const UP = new THREE.Vector3(0, 1, 0);
const stick = (m, from, dir, len, r) => { const o = new THREE.Mesh(unitCyl, m); o.position.copy(from); o.scale.set(r, len, r); o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); return o; };
const gDir = (g) => { const a = g.a * Math.PI / 180, az = g.az * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.sin(az), Math.cos(a), -Math.sin(a) * Math.cos(az)); };
// Kronen-Entwürfe (Roadmap Phase 5.2): kugel = bisher (eckige Kugeln); buschel = Blattkarten; blob = weiche Ballen; lowpoly = kleine Büschel, oben heller
let CROWN = 'kugel';
const leafTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const leaf = (x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.28, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.28, 0, 0); g.fill(); g.strokeStyle = 'rgba(40,70,30,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(2, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };
  let r = 5; const rn = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let k = 0; k < 16; k++) { const a = rn() * Math.PI * 2, d = 8 + rn() * 26; leaf(64 + Math.cos(a) * d * 0.6, 64 + Math.sin(a) * d * 0.6, a + (rn() - 0.5) * 0.8, 26 + rn() * 14, ['#ffffff', '#e4efd9', '#cddfbe', '#f2f7ec'][k % 4]); }
  const t = new THREE.CanvasTexture(c); return t; })();
const cardGeo = new THREE.PlaneGeometry(1, 1), softBall = new THREE.SphereGeometry(1, 14, 10), lowBall = new THREE.IcosahedronGeometry(1, 0), blosGeo = new THREE.SphereGeometry(1, 6, 4);
const crownBall = (T, p, sz) => {
  if (CROWN === 'kugel') { const m = new THREE.Mesh(unitBall, T.crownM); m.position.copy(p); m.scale.setScalar(sz); return m; }
  const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(sz);
  if (CROWN === 'buschel') { const core = new THREE.Mesh(lowBall, T.crownM); core.scale.setScalar(0.62); g.add(core); for (let k = 0; k < 34; k++) { const m = new THREE.Mesh(cardGeo, k % 3 ? T.cardM : T.cardL), th = rnd() * 6.28, ph = Math.acos(2 * rnd() - 1), rr = 0.45 + 0.45 * Math.cbrt(rnd()); m.position.set(Math.cos(th) * Math.sin(ph) * rr, Math.cos(ph) * rr * 0.85, Math.sin(th) * Math.sin(ph) * rr); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); m.scale.setScalar(0.85 + rnd() * 0.45); g.add(m); } }
  if (CROWN === 'blob') for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(softBall, k === 3 ? T.lightM : T.softM), th = rnd() * 6.28; m.position.set(Math.cos(th) * 0.4 * rnd(), k === 3 ? 0.3 : (rnd() - 0.4) * 0.35, Math.sin(th) * 0.4 * rnd()); m.scale.setScalar(k === 3 ? 0.55 : 0.62 + rnd() * 0.18); g.add(m); }
  if (CROWN === 'lowpoly') for (let k = 0; k < 6; k++) { const up = k >= 4, m = new THREE.Mesh(lowBall, up ? T.lightM : T.crownM), th = rnd() * 6.28, d = 0.25 + 0.4 * rnd(); m.position.set(Math.cos(th) * d, up ? 0.3 + 0.15 * rnd() : (rnd() - 0.5) * 0.5, Math.sin(th) * d); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); m.scale.setScalar(up ? 0.45 : 0.5 + rnd() * 0.2); g.add(m); }
  // Blüten: helle Tupfen außen an den Zweigspitzen
  T.blos = T.blos || []; for (let k = 0; k < 22; k++) { const m = new THREE.Mesh(blosGeo, T.blosM), th = rnd() * 6.28, ph = 0.2 + rnd() * 1.7; m.position.set(Math.cos(th) * Math.sin(ph) * 0.97, Math.cos(ph) * 0.88, Math.sin(th) * Math.sin(ph) * 0.97); m.scale.setScalar(0.08 + rnd() * 0.04); m.visible = false; g.add(m); T.blos.push(m); }
  return g;
};
const buildTree3 = (t, G) => {
  let T = TREES3[t.id];
  if (!T) { T = TREES3[t.id] = { g: new THREE.Group(), barkM: lam(0x8a6a4e), wsM: lam(0x9c9a52), crownM: new THREE.MeshPhongMaterial({ color: 0x6e9e58, flatShading: true, shininess: 0, specular: 0x000000 }), cardM: new THREE.MeshLambertMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x6e9e58 }), cardL: new THREE.MeshLambertMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x86b46a }), softM: lam(0x6e9e58), lightM: new THREE.MeshPhongMaterial({ color: 0x86b46a, flatShading: true, shininess: 0, specular: 0x000000 }), blosM: lam(0xffffff), fruitM: lam(0xd8402e), shadow: new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2a2620, transparent: true, opacity: 0.22, depthWrite: false })), key: '' }; T.shadow.rotation.x = -Math.PI / 2; T.shadow.position.y = 0.005; T.shadow.visible = false; scene.add(T.shadow); T.g.userData.tree = t.id; treesG.add(T.g); T.fade = 1; }
  const ul = ulOf(t.art, t.ul), stem = ul.stem, key = CROWN + JSON.stringify([G.map((g) => [Math.round(g.L * 20), Math.round(g.a / 3), Math.round(g.d * 10), Math.round(g.ws), g.az]), stem, t.s.age, ul.pfahl]);
  T.g.position.set(t.x, 0, t.z); T.t = t;
  if (key === T.key) return T; T.key = key;
  while (T.g.children.length) T.g.remove(T.g.children[0]);
  const age = t.s.age, rT = Math.min(0.16, 0.035 + 0.009 * age), base = new THREE.Vector3(0, stem, 0);
  T.g.add(stick(T.barkM, new THREE.Vector3(0, 0, 0), UP, stem + 0.12, rT));
  T.balls = []; T.fruits = []; T.ws = []; T.blos = [];
  seed = 97 + (+t.id.slice(1)) * 13;
  G.forEach((g, i) => {
    if (g.L <= 0.03) return; const dir = gDir(g), r = Math.max(0.012, rT * (i === 0 ? 0.7 : i === 4 ? 0.45 : 0.55) * Math.min(1, 0.4 + g.L));
    T.g.add(stick(T.barkM, base, dir, g.L, r));
    const sz = (0.16 + 0.2 * Math.min(1.6, g.d)) * Math.min(1, 0.45 + g.L / 1.4);
    [0.55, 0.98].forEach((f, q) => { const p = base.clone().add(dir.clone().multiplyScalar(g.L * f)), m = crownBall(T, p, sz * (q ? 1 : 1.12) * (i === 0 ? 0.9 : 1)); m.userData.s = m.scale.x; T.g.add(m); T.balls.push(m); });
    for (let k = 0; k < Math.min(Math.round(g.ws), 4); k++) { const p = base.clone().add(dir.clone().multiplyScalar(g.L * (0.35 + 0.15 * k))); const w = stick(T.wsM, p, new THREE.Vector3((rnd() - 0.5) * 0.15, 1, (rnd() - 0.5) * 0.15), 0.32 + 0.1 * (k % 2) + 0.04 * g.ws, 0.012); T.g.add(w); T.ws.push(w); }
  });
  if (age < 3 || ul.pfahl) { const p = stick(lam(0xb08a5c), new THREE.Vector3(0.09, 0, 0.04), UP, stem + 0.45, 0.018); T.g.add(p); }
  // Früchte auf der Unterseite der Laubballen
  const sp = OBST[t.art], fr = t.art === 'kirsche' ? 0.026 : t.art === 'zwetschge' ? 0.036 : 0.052;
  for (let q = 0; q < 36 && T.balls.length; q++) { const b = T.balls[(q * 7) % T.balls.length], th = rnd() * Math.PI * 2, ph = 1.2 + rnd() * 1.4, v = new THREE.Vector3(Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)).multiplyScalar(b.userData.s * 0.95); const m = new THREE.Mesh(unitFruit, T.fruitM); m.position.copy(b.position).add(v); m.scale.set(fr, fr * (t.art === 'birne' ? 1.3 : 1), fr); m.userData.s = fr; T.g.add(m); T.fruits.push(m); }
  T.sp = sp;
  return T;
};
const dropTrees3 = () => { Object.keys(TREES3).forEach((id) => { if (!GARD.trees.some((t) => t.id === id)) { treesG.remove(TREES3[id].g); scene.remove(TREES3[id].shadow); delete TREES3[id]; } }); };
// Aussehen am Tag: kahl, Austrieb, Blüte, Laub, Schorf, Herbstfarben, Früchte vom Ansatz bis zur Ernte
const treeLook3 = (t, d) => {
  const T = TREES3[t.id], r = TSIM[t.id]; if (!T || !r) return null;
  const q = Math.max(1, Math.min(366, Math.floor(d))), lf = r.leaf[q], sp = OBST[t.art];
  let col = '#6e9e58', sc = 0;
  if (q >= r.bloom - 3 && q <= r.bloom + 7 && r.grp.some((g) => g.surv > 0.05)) { col = lerpC('#9cbf6a', sp.blos, SS(r.bloom - 6, r.bloom - 1, q) * (1 - SS(r.bloom + 4, r.bloom + 8, q))); sc = Math.max(0.7, lf); }
  else if (lf > 0.01) { col = q < 200 ? lerpC('#a9cf7a', '#6e9e58', SS(r.bloom, r.bloom + 30, q)) : q > 280 ? lerpC('#cf9f45', '#bd7238', 1 - lf) : '#6e9e58'; if (r.scab[q] > 0.12 && q > 160) col = lerpC(col, '#7f7a3c', Math.min(0.6, r.scab[q])); sc = 0.55 + 0.45 * lf; }
  T.crownM.color.set(col); T.cardM.color.set(col); T.softM.color.set(col); T.lightM.color.set(col).multiplyScalar(1.18); T.cardL.color.copy(T.lightM.color); T.balls.forEach((b) => { b.visible = sc > 0.01; b.scale.setScalar(b.userData.s * sc); });
  if (CROWN !== 'kugel') { const bl = q >= r.bloom - 3 && q <= r.bloom + 8 && r.grp.some((g) => g.surv > 0.05); if (bl) { const k = 0.55 * SS(r.bloom - 6, r.bloom - 1, q) * (1 - SS(r.bloom + 4, r.bloom + 8, q)), c0 = lerpC('#9cbf6a', sp.blos, k * 0.35), c1 = lerpC('#b2d488', sp.blos, k * 0.5); [T.crownM, T.cardM, T.softM].forEach((m) => m.color.set(c0)); T.lightM.color.set(c1); T.cardL.color.set(c1); T.blosM.color.set(sp.blos); } T.blos.forEach((m) => { m.visible = bl; }); }
  // Früchte
  let n = 0, ripe = 0; r.grp.forEach((g) => { if (q < r.bloom + 25 || q > g.hw[1]) return; const left = 1 - cl01((q - g.hw[0]) / Math.max(1, g.hw[1] - g.hw[0])); n += g.n * left; ripe = Math.max(ripe, SS(g.hw[0] - 30, g.hw[0], q)); });
  const show = n > 0 ? Math.min(36, Math.max(1, Math.round(n > 36 ? 12 + Math.sqrt(n) : n))) : 0, grow = SS(r.bloom + 25, r.bloom + 25 + 0.7 * (r.grp[0].hw[0] - r.bloom - 25), q);
  T.fruitM.color.set(lerpC(sp.unripe, sp.col, ripe));
  T.fruits.forEach((m, i) => { m.visible = i < show; const s2 = m.userData.s * (0.35 + 0.65 * grow); m.scale.set(s2, s2 * (t.art === 'birne' ? 1.3 : 1), s2); });
  T.ws.forEach((w) => { w.visible = true; });
  const g = treeGeoAt(t, q); return { x: t.x, z: t.z, cy: g.cy, r: g.r * (lf > 0.02 ? 0.75 + 0.25 * lf : 0), H: g.H, T };
};
const compM = lam(0xffffff, { map: woodT }), heap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), [compM, compM, lam(0x5a4331), compM, compM, compM]); heap.position.set(GARD.heap.x, 0.325, GARD.heap.z); propsG.add(heap);
// Füllstand: ein Hügel über dem Kasten, frisch grünbraun, reif fast schwarz
const heapMound = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6b5a34 })); heapMound.position.set(0, 0.325, 0); heap.add(heapMound);
// zweite Kiste (falls angelegt): links rottet es, rechts liegt der reife Kompost
const heap2 = new THREE.Mesh(heap.geometry, heap.material.map((m) => m.clone())); propsG.add(heap2);
const heapMound2 = new THREE.Mesh(heapMound.geometry, new THREE.MeshLambertMaterial({ color: 0x3a2a1c })); heapMound2.position.set(0, 0.325, 0); heap2.add(heapMound2);
const SHED = { x: GARD.shed.x, z: GARD.shed.z }, BARREL = { x: GARD.shed.x + 0.82, z: GARD.shed.z + 0.1 };
const shedG = new THREE.Group(); shedG.position.set(SHED.x, 0, SHED.z); propsG.add(shedG);
const shedM = lam(0xffffff, { map: woodT });
const shedBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.8), shedM); shedBox.position.y = 0.575; shedG.add(shedBox);
const roofS = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, 0.42)]);
const roofGeo = new THREE.ExtrudeGeometry(roofS, { depth: 0.96, bevelEnabled: false }); roofGeo.translate(0, 1.15, -0.48);
const roof = new THREE.Mesh(roofGeo, lam(0x9c5b45)); shedG.add(roof);
const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.85, 0.02), lam(0x7d5a3c)); door.position.set(-0.18, 0.43, 0.41); shedG.add(door);
// Schuppen: Rahmen, Sockel, Tür mit Z-Strebe und Griff, Fenster, Dachkanten, Regenrinne mit Fallrohr zur Tonne
{ const add = (geo, m, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; shedG.add(o); return o; };
  const trimM = lam(0xd8c4a0), darkM = lam(0x5e4430), stoneM = lam(0x9a968c), zincM = lam(0x9aa3a3), glassM = lam(0x9cc4cf), frameM = lam(0xf1ead8);
  add(new THREE.BoxGeometry(1.06, 0.07, 0.86), stoneM, 0, 0.035, 0); // Sockel
  [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].forEach(([x, z]) => add(new THREE.BoxGeometry(0.06, 1.12, 0.06), trimM, x, 0.6, z)); // Eckbretter
  // Tür: Rahmen, zwei Querriegel, Strebe, Griff
  add(new THREE.BoxGeometry(0.48, 0.05, 0.03), trimM, -0.18, 0.875, 0.41); add(new THREE.BoxGeometry(0.04, 0.85, 0.03), trimM, -0.4, 0.43, 0.41); add(new THREE.BoxGeometry(0.04, 0.85, 0.03), trimM, 0.04, 0.43, 0.41);
  [0.2, 0.68].forEach((y) => add(new THREE.BoxGeometry(0.36, 0.06, 0.015), darkM, -0.18, y, 0.425));
  const br = add(new THREE.BoxGeometry(0.05, 0.56, 0.015), darkM, -0.18, 0.44, 0.425); br.rotation.z = -0.62;
  add(new THREE.SphereGeometry(0.022, 8, 6), lam(0x2f2f2f), -0.03, 0.45, 0.44);
  // Fenster an der Tonnenseite, oberhalb der Tonne
  add(new THREE.BoxGeometry(0.02, 0.24, 0.32), frameM, 0.505, 0.95, -0.2); add(new THREE.BoxGeometry(0.02, 0.19, 0.27), glassM, 0.512, 0.95, -0.2);
  add(new THREE.BoxGeometry(0.015, 0.19, 0.02), frameM, 0.52, 0.95, -0.2); add(new THREE.BoxGeometry(0.015, 0.02, 0.27), frameM, 0.52, 0.95, -0.2);
  add(new THREE.BoxGeometry(0.06, 0.03, 0.36), trimM, 0.52, 0.825, -0.2);
  // Dach: Windbretter an den Giebeln, First, Ziegelreihen
  const sl = Math.hypot(0.62, 0.42), ang = Math.atan2(0.42, 0.62);
  [-1, 1].forEach((sx) => { [-0.49, 0.49].forEach((z) => { const o = add(new THREE.BoxGeometry(sl + 0.04, 0.05, 0.025), trimM, sx * 0.31, 1.15 + 0.21 + 0.015, z); o.rotation.z = -sx * ang; });
    for (let r = 1; r <= 3; r++) { const t = r / 4, o = add(new THREE.BoxGeometry(0.012, 0.012, 0.97), lam(0x7e4636), sx * 0.62 * (1 - t), 1.15 + 0.42 * t + 0.008, 0); o.rotation.z = -sx * ang; } });
  add(new THREE.BoxGeometry(0.06, 0.04, 1.0), lam(0x6e3a2c), 0, 1.575, 0);
  // Regenrinne an beiden Traufen, Fallrohr auf der Tonnenseite
  const gut = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 10, 1, true, 0, Math.PI);
  [-1, 1].forEach((sx) => { const g = add(gut, new THREE.MeshLambertMaterial({ color: 0x9aa3a3, side: THREE.DoubleSide }), sx * 0.655, 1.14, 0); g.rotation.x = Math.PI / 2; g.rotation.y = sx > 0 ? 0 : Math.PI; });
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), zincM, 0.66, 0.99, 0.1);
  const elb = add(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), zincM, 0.7, 0.81, 0.1); elb.rotation.z = 0.6;
  add(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8), zincM, -0.66, 0.6, -0.3); // Fallrohr hinten auf der anderen Seite
}
// Topf mit Pflanze neben der Tür
const potG = new THREE.Group(); { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 12), lam(0xb8643c)); pot.position.y = 0.06; potG.add(pot); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshPhongMaterial({ color: 0x5f8f4e, flatShading: true, shininess: 0 })); bush.position.y = 0.19; potG.add(bush); potG.position.set(-0.48, 0, 0.5); shedG.add(potG); }
// Nisthilfe für Mauerbienen am Schuppen: Kasten mit hohlen Stängeln
const hotelM = new THREE.Group(); { const bx = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.08), lam(0xa8794a)); hotelM.add(bx); const tube = lam(0xd9c08a); for (let q = 0; q < 9; q++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), tube); c.position.set(-0.08 + (q % 3) * 0.08, -0.06 + Math.floor(q / 3) * 0.06, 0.041); hotelM.add(c); } } hotelM.visible = false; propsG.add(hotelM);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.8, 20), [lam(0x5f8790), lam(0x3f5f68), lam(0x5f8790)]); barrel.position.set(BARREL.x, 0.4, BARREL.z); propsG.add(barrel);
const barrelTop = new THREE.Mesh(new THREE.CircleGeometry(0.23, 20), lam(0x3c6c8a));
// Riss in der Tonne (zwei Seiten, damit man ihn aus jeder Richtung sieht)
const crackM = new THREE.Group(); { const m = new THREE.LineBasicMaterial({ color: 0xc9d8d6 }); [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((a) => { const pts = [[0, 0.32], [0.03, 0.22], [-0.01, 0.12], [0.025, 0.02], [-0.005, -0.08]].map(([u, v]) => new THREE.Vector3(Math.sin(a) * 0.268 + Math.cos(a) * u, v, Math.cos(a) * 0.268 - Math.sin(a) * u)); crackM.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); }); }
crackM.visible = false; barrel.add(crackM);
barrelTop.rotation.x = -Math.PI / 2; barrelTop.position.set(BARREL.x, 0.79, BARREL.z); propsG.add(barrelTop);
// zweite Regentonne (Ausbau): steht hinter der ersten an der Schuppenwand, unten mit einem Schlauch verbunden
const barrel2 = new THREE.Mesh(barrel.geometry, barrel.material), barrelTop2 = new THREE.Mesh(barrelTop.geometry, barrelTop.material);
barrelTop2.rotation.x = -Math.PI / 2; propsG.add(barrel2); propsG.add(barrelTop2);
const hose2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), lam(0x3f6a4a)); hose2.rotation.x = Math.PI / 2; propsG.add(hose2);
const BARREL2 = { x: 0, z: 0 };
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
// Laubdecke: ab dem Abdecken bis Jahresende, und im neuen Jahr bis Anfang April, solange das Feld noch leer ist
const winterCover = (c, d) => !phaseOf(c, d) && (actsOf('cover', c.b.id, st.year).some((e) => e.d <= d) || (d < 95 && !!(CARRY[cellKey(c)] || [])[2] && CARRY[cellKey(c)][0] === st.year - 1));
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
    if (winterCover(c, st.day) && !(st.sun && sunHours) && !st.soil && !st.water && !st.health) { seed = 7 + c.k; for (let q = 0; q < 26; q++) { const px = x + rnd() * w, py = y + rnd() * w; g.fillStyle = ['#b5652e', '#c98a3a', '#8f5a2e', '#d3a04a'][q % 4]; g.beginPath(); g.ellipse(px, py, 11, 6, rnd() * Math.PI, 0, 7); g.fill(); } }
    // nasser Boden dunkler, trockener heller und rissig, frischer Kompost als dunkle Krümel (nur in der normalen Ansicht)
    if (!c.mulch && !(st.sun && sunHours) && !st.soil && !st.water && !st.health && cells.length && c.ws) { const sm = soilMood(c, st.day); if (sm.wet) { g.fillStyle = 'rgba(45,28,15,' + (0.28 * sm.wet).toFixed(2) + ')'; g.fillRect(x, y, w, w); } if (sm.dry) { g.fillStyle = 'rgba(214,190,150,' + (0.3 * sm.dry).toFixed(2) + ')'; g.fillRect(x, y, w, w); if (sm.dry > 0.5) { g.strokeStyle = 'rgba(90,62,40,0.5)'; g.lineWidth = 2; seed = 11 + c.k; for (let q = 0; q < 4; q++) { let px = x + rnd() * w, py = y + rnd() * w; g.beginPath(); g.moveTo(px, py); for (let s2 = 0; s2 < 3; s2++) { px += (rnd() - 0.5) * 40; py += (rnd() - 0.5) * 40; g.lineTo(px, py); } g.stroke(); } } } if (sm.comp) { seed = 19 + c.k; g.fillStyle = 'rgba(40,26,16,0.75)'; for (let q = 0; q < 30; q++) { g.beginPath(); g.arc(x + rnd() * w, y + rnd() * w, 2 + rnd() * 3, 0, 6.3); g.fill(); } } }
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
  const wide = k === 'T' ? 0.42 : k === 'Q' || k === 'Y' ? 0.5 : k === 'B' || k === 'B2' || k === 'B2p' ? 0.2 : 0.16, spr = wide * pxm * (0.45 + 0.55 * gr);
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
let treeNow = []; // Kronen heute: Mitte, Radius mit Laub
// Polygon auf das Rasenrechteck zuschneiden (Sutherland-Hodgman), Punkte als (x, -z)
const clipLawn = (pts) => {
  const x0 = LAWN.x - LAWN.w / 2 + 0.05, x1 = LAWN.x + LAWN.w / 2 - 0.05, y0 = -(LAWN.z + LAWN.d / 2 - 0.05), y1 = -(LAWN.z - LAWN.d / 2 + 0.05);
  const edges = [[(p) => p.x >= x0, (a, b) => new THREE.Vector2(x0, a.y + (b.y - a.y) * (x0 - a.x) / (b.x - a.x))], [(p) => p.x <= x1, (a, b) => new THREE.Vector2(x1, a.y + (b.y - a.y) * (x1 - a.x) / (b.x - a.x))], [(p) => p.y >= y0, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y0 - a.y) / (b.y - a.y), y0)], [(p) => p.y <= y1, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y1 - a.y) / (b.y - a.y), y1)]];
  let out = pts;
  edges.forEach(([inside, cut]) => { const inp = out; out = []; inp.forEach((cur, i) => { const prev = inp[(i + inp.length - 1) % inp.length]; if (inside(cur)) { if (!inside(prev)) out.push(cut(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cut(prev, cur)); }); });
  return out;
};
const treeBlocks = (px, py, pz, ex, ey, ez) => treeNow.some((tr) => { if (tr.r <= 0) return false; const cx = tr.x - px, cy = tr.cy - py, cz = tr.z - pz, t = cx * ex + cy * ey + cz * ez; return t > 0 && cx * cx + cy * cy + cz * cz - t * t < tr.r * tr.r; });
// Ausblenden, was in Beet- und Pflanzenansicht vor dem Beet steht
const fadeMats = (obj) => { const out = []; obj.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!out.includes(m)) out.push(m); }); }); return out; };
const FADERS = [
  { k: 'heap', c: heap.position, r: 0.6, mats: fadeMats(heap), fade: 1 },
  { k: 'heap2', c: heap2.position, r: 0.6, mats: fadeMats(heap2), fade: 1 },
  { k: 'tonne', c: new THREE.Vector3(), r: 0.45, mats: fadeMats(barrel).concat(fadeMats(barrelTop), fadeMats(hose2)), fade: 1 },
  { k: 'shed', c: new THREE.Vector3(), r: 1.0, mats: fadeMats(shedG), fade: 1 }
];
const placeProps = () => {
  dropTrees3(); GARD.trees.forEach((t) => buildTree3(t, groupsAt(t, st.day)));
  heap.position.set(GARD.heap.x, 0.325, GARD.heap.z);
  heap2.visible = !!GARD.heap2; if (GARD.heap2) heap2.position.set(GARD.heap2.x, 0.325, GARD.heap2.z);
  SHED.x = GARD.shed.x; SHED.z = GARD.shed.z; BARREL.x = SHED.x + 0.82; BARREL.z = SHED.z + 0.1;
  shedG.position.set(SHED.x, 0, SHED.z); barrel.position.set(BARREL.x, 0.4, BARREL.z); barrelTop.position.set(BARREL.x, 0.79, BARREL.z);
  BARREL2.x = BARREL.x; BARREL2.z = SHED.z - 0.46; [barrel2, barrelTop2, hose2].forEach((o) => { o.visible = !!GARD.tank2; });
  barrel2.position.set(BARREL2.x, 0.4, BARREL2.z); barrelTop2.position.set(BARREL2.x, 0.79, BARREL2.z); hose2.position.set(BARREL.x + 0.2, 0.12, (BARREL.z + BARREL2.z) / 2);
  FADERS[2].c.set(BARREL.x, 0.4, BARREL.z); FADERS[3].c.set(SHED.x, 1.0, SHED.z); hotelM.visible = !!GARD.hotel; hotelM.position.set(SHED.x - 0.3, 0.95, SHED.z + 0.42);
};
// Garten neu aufbauen (nach Bearbeiten, Laden, Zurücksetzen)
const rebuildScene = () => { buildGround(); placeProps(); buildBedMeshes(); buildCellMeshes(); };
rebuildScene();
// Ausblenden, zwei Gründe: fade = steht vor dem gewählten Beet (Beet- und Pflanzenansicht, sofort, fast ganz);
// fw = verdeckt im Cozy-Modus Figur oder Katze (gleitet weich, nur halb: der Umriss bleibt zu sehen). Gezeigt wird das Kleinere.
const FADEW = 0.4;
const treeMats = (T) => [T.barkM, T.wsM, T.crownM, T.fruitM, T.cardM, T.cardL, T.softM, T.lightM, T.blosM];
const showFade = (o, mats) => { const f = Math.min(o.fade, o.fw == null ? 1 : o.fw); if (f === o.shown) return; o.shown = f; const tr = f < 1; mats.forEach((m) => { m.opacity = f; m.depthWrite = f > 0.5; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } }); };
// Auswahl hervorheben: ist ein Beet, ein Baum oder ein Ding im Garten gewählt (oder zeigt man in der Aufgabenliste darauf),
// wird alles andere etwas blasser. Ziel: { b: Beet-ID } | { bs: [Beet-IDs] } | { tr: Baum-ID } | { x: 'tonne' | 'heap' | 'heap2' | 'shed' }
const SELDIM = 0.55;
let hoverT = null, selOff = false; // selOff: Vorschaubilder im Zeitstreifen ohne Hervorhebung
const selTarget = () => selOff ? null : hoverT || (isCozy() ? null : st.tsel ? { tr: st.tsel } : st.lvl !== 'garden' && BEDS[st.bed] ? { b: BEDS[st.bed].id } : null);
const setHover = (t) => { if (JSON.stringify(t) === JSON.stringify(hoverT)) return; hoverT = t; applyCam(); };
const updFade = () => {
  const dir = camDir(st.az, st.el), on = st.lvl !== 'garden', sel = selTarget(), dim = (hit) => (sel && !hit ? SELDIM : 1);
  const occ = (c, r, f) => { if (!on) return 1; const b = f, d = c.clone().sub(new THREE.Vector3(b.x, b.h + 0.3, b.z)), t = d.dot(dir); if (t <= 0) return 1; const perp = d.sub(dir.clone().multiplyScalar(t)).length(); return perp < r + Math.hypot(b.w, b.d) * 0.42 + 0.1 ? 0.16 : 1; };
  const fb = BEDS[st.bed];
  Object.values(TREES3).forEach((T) => { const g = treeGeoAt(T.t, st.day); T.fade = Math.min(occ(new THREE.Vector3(T.t.x, g.cy, T.t.z), g.r * 1.1, fb), dim(sel && sel.tr === T.t.id)); showFade(T, treeMats(T)); });
  FADERS.forEach((F) => { F.fade = Math.min(occ(F.c, F.r, fb), dim(sel && sel.x === F.k)); showFade(F, F.mats); });
  BEDS.forEach((b) => { const sd = dim(sel && (sel.b === b.id || (sel.bs && sel.bs.includes(b.id)))), f = Math.min(b === fb ? 1 : occ(new THREE.Vector3(b.x, b.h + 0.2, b.z), Math.hypot(b.w, b.d) * 0.42, fb), sd); b.sdim = sd < 1; if (f !== b.fade) { b.fade = f; b.fadeMats.forEach((m) => { m.opacity = f; m.transparent = f < 1; m.depthWrite = f > 0.5; m.needsUpdate = true; }); } });
};
// verdeckt die Kugel (Mitte c, Radius r) den Punkt p von der Kamera aus? m: halbe Breite dessen, was dahinter steht
const hides = (c, r, p, dir, m) => { const d = c.clone().sub(p), t = d.dot(dir); return t > 0 && d.sub(dir.clone().multiplyScalar(t)).length() < r + m; };
let fwT = 0, fadeErr = 0;
const fadeTick = (t, dt) => {
  if (t > fwT) {
    fwT = t + 120;
    const dir = camDir(st.az, st.el), ps = (isCozy() ? threats() : []).map(([x, z, k]) => (k === 'fig' ? [new THREE.Vector3(x, CHRH * 0.55, z), 0.16] : [new THREE.Vector3(x, 0.12, z), 0.12]));
    const want = (c, r) => (ps.some(([p, m]) => hides(c, r, p, dir, m)) ? FADEW : 1);
    const up = isCozy() && FIG.climb ? nearTree(FIG.climb.x, FIG.climb.z) : null; // auf der Leiter: die Figur steckt in der Krone
    Object.values(TREES3).forEach((T) => { const g = treeGeoAt(T.t, st.day), stem = Math.max(0.25, (g.cy - g.r) / 2);
      T.fwT = T.t === up ? FADEW : Math.min(want(new THREE.Vector3(T.t.x, g.cy, T.t.z), g.r), want(new THREE.Vector3(T.t.x, stem, T.t.z), 0.1)); });
    FADERS.forEach((F) => { F.fwT = want(F.c, F.r); });
  }
  const k = REDUCE ? 1 : Math.min(1, dt * 5);
  const glide = (o) => { const to = o.fwT == null ? 1 : o.fwT, cur = o.fw == null ? 1 : o.fw; if (cur === to) return; const n = cur + (to - cur) * k; o.fw = Math.abs(n - to) < 0.02 ? to : n; };
  Object.values(TREES3).forEach((T) => { glide(T); showFade(T, treeMats(T)); });
  FADERS.forEach((F) => { glide(F); showFade(F, F.mats); });
};
