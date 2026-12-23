// ---------- Frühbeet, Folientunnel, Gewächshaus im Bild (28h-huelle.js); dasselbe Modell auch im Auswahlfenster ----------
const huelleG = new THREE.Group(); scene.add(huelleG);
const HBOX = new THREE.BoxGeometry(1, 1, 1);
const hGlasM = (art) => new THREE.MeshLambertMaterial({ color: STYLE.topf.schnee, transparent: true, opacity: art === 'glas' ? 0.2 : 0.42, side: THREE.DoubleSide, depthWrite: false });
// Fläche aus Vierecken [a, b, c, d]
const hFlaeche = (Q, m) => { const pos = []; Q.forEach(([a, b, c, d]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.renderOrder = 4; return o; };
// Leisten [Anfang, Ende, Dicke, Breite] als ein Netz
const hLeisten = (L, farbe) => {
  const m = new THREE.InstancedMesh(HBOX, lam(STYLE.topf[farbe]), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  L.forEach(([a, b, r, br], i) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), l = D.length(); m.setMatrixAt(i, M.compose(A.add(B).multiplyScalar(0.5), Q.setFromUnitVectors(Y, D.normalize()), new THREE.Vector3(r, l + r * 0.5, br || r))); });
  m.castShadow = true; m.frustumCulled = false; return m;
};
// w, d: Maß des Beets, hb: Höhe des Beets, s: 0 zu, 1 gelüftet, 2 abgedeckt, tuer: Seite, stufe: 0 abgesteckt, 1 Grund, 2 Rahmen, 3 fertig
const huelleModell = (k, o) => {
  const G = new THREE.Group(), D = (REG.huelle && REG.huelle[k]) || {}, H = HUELLE[k], m = H.rand, W = o.w / 2 + m, T = o.d / 2 + m, farbe = D.farbe || 'holz', st0 = o.stufe == null ? 3 : o.stufe, auf = o.s > 0;
  if (st0 === 0) { const L = []; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i, R) => { L.push([[a * W, 0, b * T], [a * W, 0.34, b * T], 0.05]); const n = R[(i + 1) % 4]; L.push([[a * W, 0.27, b * T], [n[0] * W, 0.27, n[1] * T], 0.022]); }); G.add(hLeisten(L, 'holz')); return G; }
  if (k === 'kasten') { // Pult: hinten höher, Fenster hängen an der hinteren Kante
    const y0 = o.hb - 0.02, hv = o.hb + 0.2, hh = o.hb + 0.4, L = [[[-W, (y0 + hv) / 2, T], [W, (y0 + hv) / 2, T], hv - y0, 0.04], [[-W, (y0 + hh) / 2, -T], [W, (y0 + hh) / 2, -T], hh - y0, 0.04]];
    [-W, W].forEach((x) => { L.push([[x, y0 + 0.1, -T], [x, y0 + 0.1, T], 0.04, 0.2], [[x, hh - 0.06, -T], [x, hv - 0.06, T], 0.04, 0.14]); }); const R = hLeisten(L, farbe); G.add(R); if (st0 < 3) return G;
    const n = Math.max(1, Math.round(2 * W / 0.95)), b = 2 * W / n, l = Math.hypot(2 * T, hh - hv), neig = Math.atan2(hh - hv, 2 * T);
    for (let i = 0; i < n; i++) { const F = new THREE.Group(); F.position.set(-W + b * (i + 0.5), hh + 0.025, -T); F.rotation.x = neig - (o.s === 2 ? 1.95 : auf ? 0.42 : 0); const x = b / 2 - 0.02;
      F.add(hLeisten([[[-x, 0, 0], [x, 0, 0], 0.045], [[-x, 0, l], [x, 0, l], 0.045], [[-x, 0, 0], [-x, 0, l], 0.045], [[x, 0, 0], [x, 0, l], 0.045], [[0, 0, 0], [0, 0, l], 0.025]], farbe), hFlaeche([[[-x, 0, 0], [-x, 0, l], [x, 0, l], [x, 0, 0]]], hGlasM('glas'))); G.add(F);
      if (o.s === 1) G.add(hLeisten([[[-W + b * (i + 0.5), hv, T - 0.02], [-W + b * (i + 0.5), hh + 0.02 - Math.sin(neig - 0.42) * l, -T + Math.cos(neig - 0.42) * l], 0.022]], 'holz')); }
    return G;
  }
  const quer = W >= T, LL = quer ? W : T, B = quer ? T : W, P = (u, y, v) => (quer ? [u, y, v] : [v, y, u]); // u längs des Firsts, v quer
  const tq = HSEITE[o.tuer || 0], giebel = quer ? tq[0] !== 0 : tq[1] !== 0, sgn = quer ? (giebel ? tq[0] : tq[1]) : giebel ? tq[1] : tq[0];
  if (k === 'tunnel' || D.form === 'rohr') { // Bögen quer, Folie längs darüber; gelüftet: Seiten hochgerollt, vorn offen
    const h = H.h, N = 12, n = Math.max(2, Math.round(2 * LL / 0.75)), bog = (i) => { const a = Math.PI * i / N, c = Math.cos(a), q = Math.sin(a); return [-B * Math.sign(c) * Math.pow(Math.abs(c), 0.55), h * Math.pow(q, 0.62)]; }, L = [], us = Array.from({ length: n + 1 }, (_, i) => -LL + 2 * LL * i / n);
    if (st0 === 1) us.forEach((u) => [-B, B].forEach((v) => L.push([P(u, 0, v), P(u, 0.7, v), 0.03])));
    else { us.forEach((u) => { for (let i = 0; i < N; i++) { const a = bog(i), b = bog(i + 1); L.push([P(u, a[1], a[0]), P(u, b[1], b[0]), 0.028]); } }); L.push([P(-LL, h, 0), P(LL, h, 0), 0.028]); if (k === 'haus') [-1, 1].forEach((e) => L.push([P(-LL, h * 0.62, e * B * 0.985), P(LL, h * 0.62, e * B * 0.985), 0.022])); }
    const te = giebel ? sgn : 1; if (st0 > 1) [-0.4, 0.4].forEach((v) => L.push([P(te * LL, 0, v), P(te * LL, 1.72, v), 0.035])); if (st0 > 1) L.push([P(te * LL, 1.72, -0.4), P(te * LL, 1.72, 0.4), 0.035]);
    const rand = auf ? 0.62 : 0; if (st0 > 2 && auf) [-1, 1].forEach((e) => L.push([P(-LL, rand, e * B * 1.01), P(LL, rand, e * B * 1.01), 0.075]));
    { const R = hLeisten(L, farbe); R.castShadow = false; R.userData.stilSchatten = 1; G.add(R); } if (st0 < 3) return G; // dünne Bögen werfen sonst nur Kringel
    const pr = Array.from({ length: N + 1 }, (_, i) => bog(i)).map(([v, y]) => [v, Math.max(rand, y)]), Q = [];
    for (let i = 0; i < N; i++) { const a = pr[i], b = pr[i + 1]; if (a[1] === b[1] && a[1] === rand && auf) continue; Q.push([P(-LL, a[1], a[0]), P(LL, a[1], a[0]), P(LL, b[1], b[0]), P(-LL, b[1], b[0])]); }
    [-1, 1].forEach((e) => { for (let i = 0; i < N; i++) { const a = bog(i), b = bog(i + 1), v0 = a[0], v1 = b[0]; if (e === te) { const c0 = Math.min(v0, v1), c1 = Math.max(v0, v1); if (c0 > -0.42 && c1 < 0.42) { Q.push([P(e * LL, 1.72, v0), P(e * LL, a[1], v0), P(e * LL, b[1], v1), P(e * LL, 1.72, v1)]); if (!auf) Q.push([P(e * LL, 0, v0), P(e * LL, 1.72, v0), P(e * LL, 1.72, v1), P(e * LL, 0, v1)]); continue; } } Q.push([P(e * LL, 0, v0), P(e * LL, a[1], v0), P(e * LL, b[1], v1), P(e * LL, 0, v1)]); } });
    G.add(hFlaeche(Q, hGlasM('folie'))); return G;
  }
  // Glashaus: Sockel, Sprossen, Satteldach, Tür, Dachfenster
  const tr = 1.75, fi = H.h, so = 0.14, L = [], S = [], n = Math.max(2, Math.round(2 * LL / 0.7)), nb = Math.max(2, 2 * Math.round(B / 0.7)), dv = (v) => fi - (fi - tr) * Math.abs(v) / B;
  const tuerAn = (sx, u) => (sx ? 0 : 1) && Math.abs(u) < 0.36; // Türöffnung in der Mitte der Türseite
  [[P(-LL, so / 2, -B), P(LL, so / 2, -B)], [P(-LL, so / 2, B), P(LL, so / 2, B)], [P(-LL, so / 2, -B), P(-LL, so / 2, B)], [P(LL, so / 2, -B), P(LL, so / 2, B)]].forEach(([a, b], i) => {
    const hier = giebel ? i === (sgn > 0 ? 3 : 2) : i === (sgn > 0 ? 1 : 0); if (!hier) { S.push([a, b, so, 0.12]); return; } const A = new THREE.Vector3(...a), E = new THREE.Vector3(...b), M = A.clone().add(E).multiplyScalar(0.5), R = E.clone().sub(A).normalize().multiplyScalar(0.4); S.push([a, M.clone().sub(R).toArray(), so, 0.12], [M.clone().add(R).toArray(), b, so, 0.12]); });
  G.add(hLeisten(S, D.sockel || 'schiefer')); if (st0 === 1) return G;
  for (let i = 0; i <= n; i++) { const u = -LL + 2 * LL * i / n, r = i === 0 || i === n ? 0.05 : 0.026; [-1, 1].forEach((e) => { if (giebel || e !== sgn || !tuerAn(0, u)) L.push([P(u, so, e * B), P(u, tr, e * B), r]); L.push([P(u, tr, e * B), P(u, fi, 0), r]); }); }
  for (let i = 1; i < nb; i++) { const v = -B + 2 * B * i / nb; [-1, 1].forEach((e) => { if (!(giebel && e === sgn && Math.abs(v) < 0.36)) L.push([P(e * LL, so, v), P(e * LL, dv(v), v), 0.026]); }); }
  L.push([P(-LL, fi, 0), P(LL, fi, 0), 0.05]); [-1, 1].forEach((e) => { L.push([P(-LL, tr, e * B), P(LL, tr, e * B), 0.045], [P(e * LL, tr, -B), P(e * LL, tr, B), 0.03]); });
  const te = giebel ? P(sgn * LL, 0, 0) : P(0, 0, sgn * B), tv = giebel ? P(0, 0, 1) : P(1, 0, 0), tp = (x, y) => [te[0] + tv[0] * x, y, te[2] + tv[2] * x], th = 1.7; [-0.38, 0.38].forEach((x) => L.push([tp(x, 0), tp(x, th), 0.05])); L.push([tp(-0.38, th), tp(0.38, th), 0.05]);
  G.add(hLeisten(L, farbe)); if (st0 < 3) return G;
  const Q = [], wand = (e, laengs) => (laengs ? [P(-LL, so, e * B), P(LL, so, e * B), P(LL, tr, e * B), P(-LL, tr, e * B)] : null); [-1, 1].forEach((e) => {
    if (giebel || e !== sgn) Q.push(wand(e, true)); else Q.push([P(-LL, so, e * B), P(-0.38, so, e * B), P(-0.38, tr, e * B), P(-LL, tr, e * B)], [P(0.38, so, e * B), P(LL, so, e * B), P(LL, tr, e * B), P(0.38, tr, e * B)]);
    Q.push([P(-LL, tr, e * B), P(LL, tr, e * B), P(LL, fi, 0), P(-LL, fi, 0)]);
    const g = (v0, v1, y0) => [P(e * LL, y0, v0), P(e * LL, dv(v0), v0), P(e * LL, dv(v1), v1), P(e * LL, y0, v1)];
    if (giebel && e === sgn) Q.push(g(-B, -0.38, so), g(0.38, B, so), g(-0.38, 0, th), g(0, 0.38, th)); else Q.push(g(-B, 0, so), g(0, B, so)); });
  G.add(hFlaeche(Q, hGlasM('glas')));
  const fl = (b, h, unten) => { const F = new THREE.Group(); F.add(hLeisten([[[0, unten, 0], [0, h, 0], 0.04], [[b, unten, 0], [b, h, 0], 0.04], [[0, unten, 0], [b, unten, 0], 0.04], [[0, h, 0], [b, h, 0], 0.04]], farbe), hFlaeche([[[0, unten, 0], [b, unten, 0], [b, h, 0], [0, h, 0]]], hGlasM('glas'))); return F; };
  const T0 = fl(0.72, th - 0.03, 0.04), q0 = tp(-0.36, 0); T0.position.set(q0[0], 0, q0[2]); const aus = giebel ? (quer ? [sgn, 0] : [0, sgn]) : quer ? [0, sgn] : [sgn, 0], zu = Math.atan2(-tv[2], tv[0]), offen = Math.atan2(-aus[1], aus[0]); T0.rotation.y = auf ? offen : zu; G.add(T0);
  const nf = LL > 1.6 ? 2 : 1, sl = Math.hypot(B, fi - tr), a0 = Math.atan2(fi - tr, B); for (let i = 0; i < nf; i++) { // Dachfenster hängen am First
    const F = fl(0.62, sl * 0.45, 0), u = nf === 1 ? 0 : (i ? 1 : -1) * LL / 2, A = new THREE.Group(), p = P(u, fi + 0.02, 0); A.position.set(...p); const vz = 1; A.rotation.y = quer ? 0 : Math.PI / 2; F.position.set(-0.31, 0, 0); const K = new THREE.Group(); K.rotation.x = Math.PI / 2 + a0 * vz - (auf ? 0.62 : 0); K.add(F); A.add(K); G.add(A); }
  return G;
};
const hWeg = (G) => G.traverse((o) => { if (o.dispose) o.dispose(); if (o.geometry && o.geometry !== HBOX) o.geometry.dispose(); if (o.material) o.material.dispose(); });
let hBildKey = '';
const huelleBild = (d, solo) => {
  const B = GARD.build && GARD.build.k === 'huelle' && GARD.build.art !== 'auto' ? GARD.build : null, r = B ? buildNow() : null, L = [];
  if (!solo) BEDS.forEach((b) => { const K = b.huelle && b.huelle.raum ? null : hAn(b, d); if (K) L.push([b, b.huelle.k, K.s[dI(d)], b.huelle.s, 3]); else if (B && B.bed === b.id) L.push([b, B.art, 0, B.s, Math.min(2, r ? r.step : 0)]); });
  const key = JSON.stringify([REGK, STYLE.topf.schnee, L.map(([b, ...q]) => [b.x, b.z, b.y0, b.w, b.d, b.hh, ...q])]); if (key === hBildKey) return; hBildKey = key;
  huelleG.children.slice().forEach((m) => { huelleG.remove(m); hWeg(m); });
  L.forEach(([b, k, s, tuer, stufe]) => {
    const G = huelleModell(k, { w: b.w, d: b.d, hb: b.hh, s, tuer, stufe }); G.position.set(b.x, b.y0, b.z); G.userData.huelle = k; huelleG.add(G); if (k === 'kasten') return;
    const H = HUELLE[k], T = new THREE.Mesh(new THREE.BoxGeometry(b.w + 2 * H.rand, H.h, b.d + 2 * H.rand), new THREE.MeshBasicMaterial()); T.material.visible = false; T.position.y = H.h / 2; T.userData.tipp = b.n; G.add(T); // Tippfläche: das Haus führt zum Beet
  });
};
const huelleTreffer = (rc) => { const T = []; huelleG.traverse((o) => { if (o.userData.tipp != null) T.push(o); }); const h = rc.intersectObjects(T)[0]; return h ? { b: h.object.userData.tipp, d: h.distance } : null; };
