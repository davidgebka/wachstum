// ---------- Rankhilfen im Bild (28e-ranken.js): je Beet ein Netz aus Stangen, dasselbe Modell auch im Auswahlfenster ----------
const rankG = new THREE.Group(); scene.add(rankG);
const RANKSTAB = new THREE.CylinderGeometry(1, 1, 1, 5), RANKFARBE = { bambus: 'maigruen', canne: 'stroh', spalier: 'holz', pyramide: 'lehm', spirale: 'schiefer' };
// Felder als [x, z, Spalte, Reihe] rund um die Beetmitte -> Liste von Stangen [Anfang, Ende, Halbmesser]
const rankStangen = (k, F, C) => {
  const L = [], stab = (a, b, r) => L.push([a, b, r]), xs = F.map((f) => f[0]), x0 = Math.min(...xs) - C * 0.35, x1 = Math.max(...xs) + C * 0.35, reihen = {};
  F.forEach((f) => { (reihen[f[3]] = reihen[f[3]] || []).push(f); });
  if (k === 'bambus') { // Gasshō: je zwei Reihen lehnen sich aneinander, obenauf liegt eine Querstange
    const paare = {}; F.forEach((f) => { const p = f[3] >> 1; (paare[p] = paare[p] || []).push(f); });
    Object.values(paare).forEach((P) => {
      const zs = P.map((f) => f[1]), zm = (Math.min(...zs) + Math.max(...zs)) / 2, eine = Math.max(...zs) - Math.min(...zs) < 0.05;
      [...new Set(P.map((f) => f[0]))].forEach((x) => [-1, 1].forEach((s) => { const z = zm + s * (eine ? C * 0.4 : C * 0.55); stab([x, 0, z], [x, 1.72, zm - s * 0.07], 0.012); }));
      stab([x0, 1.63, zm], [x1, 1.63, zm], 0.013); [-1, 1].forEach((s) => stab([x0, 0.8, zm + s * C * (eine ? 0.2 : 0.27)], [x1, 0.8, zm + s * C * (eine ? 0.2 : 0.27)], 0.008));
    });
  } else if (k === 'canne') Object.values(reihen).forEach((R) => { // Rauten: von jedem Fuß nach links und rechts, zwei Querrohre
    const z = R[0][1], n = Math.max(2, Math.round((x1 - x0) / 0.2)), dx = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) [-2, 2].forEach((s) => { const t = Math.max(0, Math.min(n, i + s)), f = Math.abs(t - i) / 2; if (f) stab([x0 + i * dx, 0, z], [x0 + t * dx, 1.6 * f, z + 0.01 * s], 0.009); });
    [0.8, 1.55].forEach((y) => stab([x0, y, z], [x1, y, z], 0.01)); [x0, x1].forEach((x) => stab([x, 0, z], [x, 1.65, z], 0.013));
  });
  else if (k === 'spalier') Object.values(reihen).forEach((R) => { const z = R[0][1]; [x0, x1].forEach((x) => stab([x, 0, z], [x, 1.7, z], 0.022)); stab([x0, 1.68, z], [x1, 1.68, z], 0.016); [0.35, 0.68, 1.01, 1.34].forEach((y) => stab([x0, y, z], [x1, y, z], 0.004)); });
  else if (k === 'pyramide') { const bl = {}; F.forEach((f) => { const id = (f[2] >> 1) + '|' + (f[3] >> 1); (bl[id] = bl[id] || []).push(f); });
    Object.values(bl).forEach((B) => { const m = (i) => B.reduce((s, f) => s + f[i], 0) / B.length, x = m(0), z = m(1); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => stab([x + a * C * 0.62, 0, z + b * C * 0.62], [x - a * 0.05, 1.95, z - b * 0.05], 0.013)); [0, 1, 2, 3].forEach((i) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], a = q[i], b = q[(i + 1) % 4], s = C * 0.62 * 0.64; stab([x + a[0] * s, 0.7, z + a[1] * s], [x + b[0] * s, 0.7, z + b[1] * s], 0.005); }); }); }
  else F.forEach(([x, z]) => { const P = (i) => [x + Math.cos(i * 1.05) * 0.035, 0.06 * i, z + Math.sin(i * 1.05) * 0.035]; for (let i = 0; i < 28; i++) stab(P(i), P(i + 1), 0.007); });
  return L;
};
const rankNetz = (k, F, C) => {
  const L = rankStangen(k, F, C), m = new THREE.InstancedMesh(RANKSTAB, lam(STYLE.topf[RANKFARBE[k]]), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  L.forEach(([a, b, r], i) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), l = D.length(); m.setMatrixAt(i, M.compose(A.add(B).multiplyScalar(0.5), Q.setFromUnitVectors(Y, D.normalize()), new THREE.Vector3(r, l, r))); });
  m.castShadow = true; m.frustumCulled = false; m.userData.rank = k; return m;
};
// Gestellt wird dort, wo dieses Jahr etwas klettert; in einem leeren Beet über alle Felder
const rankFelder = (b) => { const F = b.cells.filter((c) => c.plan.some((p) => klettert(p) && RANKART[b.rank.k].wirk[p.k] && endOf(p) > st.day)); return (F.length ? F : b.cells).map((c) => [c.x - b.x, c.z - b.z, c.i, c.j]); };
let rankKey = '';
const rankBild = (solo) => {
  const an = BEDS.filter((b) => b.rank && (b.rank.y < st.year || (b.rank.y === st.year && b.rank.d <= Math.ceil(st.day)))).map((b) => [b, rankFelder(b)]);
  const key = solo ? 'solo' : JSON.stringify(an.map(([b, F]) => [b.x, b.z, b.h, b.rank.k, F.map((f) => f[2] + ',' + f[3]).join(';')])); if (key === rankKey) return; rankKey = key;
  rankG.children.slice().forEach((m) => { rankG.remove(m); m.dispose(); }); if (solo) return;
  an.forEach(([b, F]) => { const m = rankNetz(b.rank.k, F, CELL); m.position.set(b.x, b.h, b.z); rankG.add(m); });
};
