// ---------- Permakultur im Bild (28j-form.js): Erde mit Höhen, Trockenmauern, Korb, Totholzhecke, Jauchefass ----------
// Oberfläche der Erde als Netz: Hügel und Schlüssellochbeet glatt, die Spirale mit einer Stufe je Feld. Lage wie eine PlaneGeometry (x, y = −z, z = Höhe).
const formErdeGeo = (b) => {
  const a = formAlter(b, st.year), W = b.w, D = b.d, pos = [], uv = [], quad = (x0, x1, y0, y1, H) => { const p = [[x0, y0, H[0]], [x1, y0, H[1]], [x1, y1, H[2]], [x0, y0, H[0]], [x1, y1, H[2]], [x0, y1, H[3]]]; p.forEach((q) => { pos.push(...q); uv.push((q[0] + W / 2) / W, (q[1] + D / 2) / D); }); };
  if (b.form.k === 'rinne') for (let j = 0; j < b.nz; j++) { const y = -D / 2 + (j + 0.5) * CELL, g = CELL * 0.27; quad(-W / 2 + 0.03, W / 2 - 0.03, y - g, y + g, [RINNEH, RINNEH, RINNEH, RINNEH]); } // je Reihe eine schmale Rinne
  else if (b.form.k === 'spirale') { const R = spiralRang(b.nx, b.nz, b.form.r); for (let j = 0; j < b.nz; j++) for (let i = 0; i < b.nx; i++) { const h = 0.6 * R[j * b.nx + i], x = -W / 2 + i * CELL, y = -D / 2 + j * CELL; quad(x, x + CELL, y, y + CELL, [h, h, h, h]); } } else {
    const n = 4, nx = b.nx * n, nz = b.nz * n, s = CELL / n, h = (x, y) => formDh(b, x, -y, a);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = -W / 2 + i * s, y = -D / 2 + j * s; quad(x, x + s, y, y + s, [h(x, y), h(x + s, y), h(x + s, y + s), h(x, y + s)]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
};
// Quader als ein Netz je Farbe: [x, y, z, Breite, Höhe, Tiefe, Drehung um y, Neigung um z]
const formQuader = (G, L, farbe) => {
  if (!L.length) return; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(farbe), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  L.forEach(([x, y, z, w, h, d, r, n], i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(0, r || 0, n || 0)), new THREE.Vector3(w, h, d)))); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; G.add(m);
};
const formRund = (G, L, farbe) => { // Äste und Stämme: [Anfang, Ende, Radius]
  if (!L.length) return; const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 7), lam(farbe), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  L.forEach(([a, b, r], i) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length(); m.setMatrixAt(i, M.compose(A.add(D.clone().multiplyScalar(0.5)), Q.setFromUnitVectors(Y, D.normalize()), new THREE.Vector3(r, l, r))); }); m.castShadow = true; m.frustumCulled = false; G.add(m);
};
const formStein = () => { const W = (REG.props && REG.props.wallStones) || [TOPF.sand, TOPF.lehm, TOPF.schiefer]; return W.slice(0, 3); };
const formRng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// Steine, Hölzer und Korb um die Erde; Ursprung ist die Mitte des Beets auf dem Boden, hb = Höhe der Beetkante
const formTeile = (b, hb) => {
  const G = new THREE.Group(), k = b.form.k, W = b.w / 2, D = b.d / 2, r = formRng(41 + b.nx * 7 + b.nz), F = formStein(), S = F.map(() => []), stein = (...q) => S[Math.floor(r() * F.length)].push(q), T = STYLE.topf;
  const mauer = (x0, z0, x1, z1, y0, y1, dick) => { const laengs = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), rows = Math.max(1, Math.round((y1 - y0) / 0.13)), rh = (y1 - y0) / rows; for (let q = 0; q < rows; q++) { const n = Math.max(1, Math.round(len / 0.2)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, l = len / n * (0.88 + 0.1 * r()); stein(x0 + (x1 - x0) * t, y0 + rh * (q + 0.5), z0 + (z1 - z0) * t, laengs ? l : dick * (0.9 + 0.2 * r()), rh * (0.86 + 0.12 * r()), laengs ? dick * (0.9 + 0.2 * r()) : l, (r() - 0.5) * 0.12); } } };
  if (k === 'rinne') { // Gestell mit Rinnen, Schläuchen, Tank und Pumpe
    const y = hb + RINNEH, P = [], R = [], Rl = []; for (let j = 0; j < b.nz; j++) { const z = D - (j + 0.5) * CELL, g = CELL * 0.29; [-1, 1].forEach((s) => P.push([0, y - 0.025, z + s * g, b.w - 0.02, 0.09, 0.018])); [-1, 1].forEach((s) => P.push([s * (W - 0.02), y - 0.025, z, 0.018, 0.09, 2 * g])); P.push([0, y - 0.065, z, b.w - 0.02, 0.012, 2 * g]); Rl.push([[-W - 0.05, y - 0.02, z], [-W + 0.03, y - 0.02, z], 0.012], [[W - 0.03, y - 0.04, z], [W + 0.05, y - 0.04, z], 0.012]); }
    [-1, 1].forEach((s) => { const x = s * W * 0.82; [-1, 1].forEach((q) => R.push([[x, 0, q * D * 0.86], [x, y - 0.07, q * D * 0.86], 0.016])); R.push([[x, y - 0.085, -D * 0.92], [x, y - 0.085, D * 0.92], 0.014]); Rl.push([[s * (W + 0.05), s > 0 ? 0.28 : y - 0.02, -D * 0.8], [s * (W + 0.05), y - (s > 0 ? 0.04 : 0.02), D * 0.8], 0.013]); });
    Rl.push([[W * 0.62, 0.12, 0], [-W - 0.05, 0.12, 0], 0.012], [[-W - 0.05, 0.12, 0], [-W - 0.05, y, 0], 0.012]); formQuader(G, P, T.papier); formRund(G, R, T.schiefer); formRund(G, Rl, T.meer); formQuader(G, [[W * 0.62, 0.15, 0, 0.42, 0.26, 0.34]], T.schieferblau); formQuader(G, [[W * 0.62, 0.3, 0, 0.12, 0.06, 0.1]], T.kohle); return G;
  }
  if (k === 'ring') { // zwei Ringe aus Ziegeln auf der Hochkante, außen herum niedrige Ecken
    [[RINGR[0], 0.36], [RINGR[1], 0.18]].forEach(([f, y], q) => { const rx = W * f, n = Math.round(2 * Math.PI * rx / 0.125), u = q ? 0 : 0.18; for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) { const a = (i + l * 0.5) / n * 2 * Math.PI, h = (hb + y - u + 0.04) / 2; stein(Math.cos(a) * rx, u + h * (l + 0.5), Math.sin(a) * D * f, 0.1, h * 0.94, 0.105, -a + 0.04 * (r() - 0.5)); } });
  } else if (k === 'auto') { // halbe Limousine: Karosserie ohne Dach, Motorhaube und Kofferraum bleiben, innen Erde
    const A = bauTeile(G), y = hb + AUTOH, q = b.nx >= b.nz, l = (q ? W : D), t = (q ? D : W), C = T.ocker, V = new THREE.Matrix4().makeRotationY(q ? 0 : Math.PI / 2); A.vor = V;
    [-1, 1].forEach((s) => { A.kasten(2 * l + 0.7, 0.3, 0.05, C, 0, y - 0.12, s * (t + 0.03)); A.kasten(2 * l + 0.9, 0.03, 0.02, T.schnee, 0, y - 0.13, s * (t + 0.06)); A.kasten(0.02, 0.3, 0.01, C + '|0.7', 0.25, y - 0.12, s * (t + 0.058)); A.kasten(0.12, 0.02, 0.02, T.schnee, 0.08, y - 0.06, s * (t + 0.065));
      [-1, 1].forEach((e) => { const x = e * (l - 0.12); A.rund(0.23, 0.23, 0.13, 16, T.tinte, x, 0.19, s * (t + 0.0), Math.PI / 2); A.rund(0.11, 0.11, 0.14, 12, T.schiefer, x, 0.19, s * (t + 0.005), Math.PI / 2); A.kasten(0.6, 0.06, 0.07, C + '|0.9', x, y - 0.245 + 0.03, s * (t + 0.045)); }); });
    [-1, 1].forEach((e) => { A.kasten(0.4, 0.3, 2 * t + 0.1, C, e * (l + 0.2), y - 0.12, 0); A.kasten(0.38, 0.02, 2 * t + 0.02, C + '|1.08', e * (l + 0.2), y + 0.04, 0, 0, 0, -e * 0.05); A.kasten(0.09, 0.09, 2 * t + 0.16, T.schnee, e * (l + 0.44), y - 0.27, 0); [-1, 1].forEach((s) => (e > 0 ? A.rund(0.065, 0.065, 0.03, 12, T.papier, l + 0.41, y - 0.1, s * (t - 0.12), 0, 0, Math.PI / 2) : A.kasten(0.02, 0.09, 0.18, T.zinnober, -l - 0.41, y - 0.1, s * (t - 0.12)))); });
    A.kasten(0.02, 0.1, 2 * t * 0.5, T.kohle, l + 0.405, y - 0.1, 0); A.stab([l - 0.05, y, -t], [l - 0.22, y + 0.34, -t + 0.06], 0.016, T.schiefer, 5); A.stab([l - 0.05, y, t], [l - 0.22, y + 0.34, t - 0.06], 0.016, T.schiefer, 5); A.stab([l - 0.22, y + 0.34, -t + 0.06], [l - 0.22, y + 0.34, t - 0.06], 0.016, T.schiefer, 5); A.vor = null; A.fertig(); G.children.forEach((m) => { m.castShadow = true; }); return G;
  } else if (k === 'spirale') {
    const R = spiralRang(b.nx, b.nz, b.form.r), h = (i, j) => (i < 0 || j < 0 || i >= b.nx || j >= b.nz ? -hb : 0.6 * R[j * b.nx + i]);
    for (let j = 0; j < b.nz; j++) for (let i = 0; i < b.nx; i++) { const o = h(i, j), x = -W + (i + 0.5) * CELL, z = D - (j + 0.5) * CELL, c = CELL / 2; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, e]) => { const u = h(i + a, j + e); if (o - u < 0.05) return; const px = x + a * c, pz = z - e * c; mauer(a ? px : x - c, a ? z - c : pz, a ? px : x + c, a ? z + c : pz, Math.max(0, hb + u - 0.03), hb + o + 0.035, 0.07); }); }
  } else if (k === 'keyhole') {
    const y1 = hb + 0.07, luecke = 0.3; mauer(-W - 0.04, -D - 0.04, W + 0.04, -D - 0.04, 0, y1, 0.12); mauer(-W - 0.04, -D, -W - 0.04, D, 0, y1, 0.12); mauer(W + 0.04, -D, W + 0.04, D, 0, y1, 0.12); mauer(-W - 0.04, D + 0.04, -luecke, D + 0.04, 0, y1, 0.12); mauer(luecke, D + 0.04, W + 0.04, D + 0.04, 0, y1, 0.12);
    formQuader(G, [[0, 0.02, D + 0.16, 0.5, 0.04, 0.34, 0.05]], F[F.length - 1]); // Trittstein vor der Lücke
    const L = [], y0 = hb + 0.1, y2 = hb + 0.62, n = 12, rr = 0.16, P = (i, y) => [Math.cos(i * 2 * Math.PI / n) * rr, y, Math.sin(i * 2 * Math.PI / n) * rr]; for (let i = 0; i < n; i++) { L.push([P(i, y0), P(i, y2), 0.013]); [0.25, 0.5, 0.75, 1].forEach((f) => L.push([P(i, y0 + (y2 - y0) * f - 0.02), P(i + 1, y0 + (y2 - y0) * f - 0.02), 0.014])); } formRund(G, L, T.holz);
    const korb = new THREE.Mesh(new THREE.CylinderGeometry(rr - 0.02, rr - 0.02, y2 - y0 - 0.1, 12), lam(T.dunkelholz)); korb.position.y = (y0 + y2) / 2 - 0.05; G.add(korb);
    formQuader(G, [[0.05, y2 - 0.09, 0.03, 0.1, 0.03, 0.05, 0.6], [-0.06, y2 - 0.09, -0.04, 0.08, 0.03, 0.06, 2]], T.blattgruen); formQuader(G, [[-0.03, y2 - 0.085, 0.07, 0.07, 0.03, 0.04, 1.2]], T.ocker);
  } else { // Hügelbeet: an den Enden schauen in den ersten Jahren die Äste heraus
    const a = formAlter(b, st.year), quer = b.nx >= b.nz, L = []; if (a < 4) [-1, 1].forEach((s) => [[-0.22, 0.07], [0.02, 0.09], [0.24, 0.06], [-0.09, 0.2]].slice(0, a < 2 ? 4 : 3).forEach(([q, y], i) => { const e = (quer ? W : D) + 0.05 + 0.07 * r(), f = e - 0.4, w = (y0) => (quer ? [s * y0, y, q] : [q, y, s * y0]); L.push([w(f), w(e), 0.045 + 0.018 * (i % 3)]); })); formRund(G, L, T.dunkelholz);
  }
  F.forEach((f, i) => formQuader(G, S[i], f)); if (k === 'keyhole') G.children.forEach((m) => { const V = new THREE.Group(); V.rotation.y = (b.form.r || 0) * Math.PI / 2; G.add(V); V.add(m); }); return G;
};
// Baustelle: Schnur an vier Pflöcken und daneben das Material
const formBaustelle = (b, art, stufe) => {
  const G = new THREE.Group(), W = b.w / 2 + 0.08, D = b.d / 2 + 0.08, L = [], T = STYLE.topf; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], i, R) => { const n = R[(i + 1) % 4]; L.push([[x * W, 0, z * D], [x * W, 0.36, z * D], 0.02], [[x * W, 0.3, z * D], [n[0] * W, 0.3, n[1] * D], 0.007]); }); formRund(G, L, T.holz);
  const r = formRng(9), M = []; if (art === 'huegel') { for (let i = 0; i < 5 + 4 * stufe; i++) { const x = (r() - 0.5) * b.w * 0.7, z = (r() - 0.5) * b.d * 0.5, y = b.hh + 0.05 + 0.03 * Math.floor(i / 4), a = r() * 0.6 - 0.3, l = 0.3 + 0.2 * r(); M.push([[x - l, y, z - a * l], [x + l, y, z + a * l], 0.03 + 0.02 * r()]); } formRund(G, M, T.dunkelholz); } else { for (let i = 0; i < 8 + 6 * stufe; i++) M.push([(r() - 0.5) * b.w * 0.8, b.hh + 0.06, (r() - 0.5) * b.d * 0.8, 0.16, 0.1, 0.11, r() * 3]); formQuader(G, M, formStein()[0]); }
  return G;
};
// Kleines Modell fürs Auswahlfenster
const formModell = (k, q9) => {
  const F = FORM[k], b = { nx: k === 'huegel' ? 7 : F.nx, nz: F.nz, form: { k, y: st.year, r: q9 } }; b.w = b.nx * CELL; b.d = b.nz * CELL; const hb = 0.1, G = formTeile(b, hb), e = new THREE.Mesh(formErdeGeo(b), lam(SZC.wurzelSeite)); e.rotation.x = -Math.PI / 2; e.position.y = hb; G.add(e);
  const gr = [], r = formRng(5); for (let q = 0; q < (k === 'spirale' ? 16 : 18); q++) { const i = Math.floor(r() * b.nx), j = Math.floor(r() * b.nz), x = (i + 0.5) * CELL - b.w / 2, z = b.d / 2 - (j + 0.5) * CELL, y = hb + (k === 'rinne' ? RINNEH : k === 'spirale' ? 0.6 * spiralRang(b.nx, b.nz, b.form.r)[j * b.nx + i] : formDh(b, x, z, 0)); if (k === 'keyhole' && Math.hypot(x, z) < 0.3) continue; gr.push([x, y + 0.06, z, 0.13, 0.13, 0.13, r() * 3, 0.5]); }
  formQuader(G, gr, STYLE.topf.blattgruen); return G;
};
// Totholzhecke: zwei Reihen Pfähle, dazwischen Äste, nach oben dünner; Länge entlang x
const totModell = (L, h) => {
  const G = new THREE.Group(), r = formRng(Math.round(L * 100) + 7), P = [], A = [], B = [], T = STYLE.topf, n = Math.max(2, Math.round(L / 1.1)); for (let i = 0; i <= n; i++) [-0.24, 0.24].forEach((z) => P.push([[-L / 2 + L * i / n, -0.1, z], [-L / 2 + L * i / n + 0.03 * (r() - 0.5), h + 0.16, z], 0.032]));
  const m = Math.min(260, Math.round(L * h * 17)); for (let i = 0; i < m; i++) { const y = 0.04 + (h - 0.04) * (i / m), x = (r() - 0.5) * L * 0.96, l = 0.35 + 0.45 * r(), z = (r() - 0.5) * 0.34; (i % 3 ? A : B).push([[Math.max(-L / 2 - 0.1, x - l), y + (r() - 0.5) * 0.1, z + (r() - 0.5) * 0.12], [Math.min(L / 2 + 0.1, x + l), y + (r() - 0.5) * 0.12, z + (r() - 0.5) * 0.12], 0.034 - 0.02 * (i / m) + 0.008 * r()]); }
  formRund(G, P, T.holz); formRund(G, A, T.dunkelholz); formRund(G, B, T.bronze); return G;
};
// Jauchefass neben dem Kompost: offenes Holzfass mit Rührstock, daran sieht man, was darin steht
const jaucheG = new THREE.Group(); let jaucheK = '';
const jaucheBild = () => {
  const j = GARD.jauche, key = j && !st.roots ? j.k + GARD.heap.x + ',' + GARD.heap.z : ''; if (key === jaucheK) return; jaucheK = key; if (!jaucheG.parent) scene.add(jaucheG);
  jaucheG.children.slice().forEach((o) => { jaucheG.remove(o); if (o.geometry) o.geometry.dispose(); }); if (!key) return; const T = STYLE.topf, zyl = (r0, r1, h, y, f) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 14), lam(f)); m.position.y = y; m.castShadow = true; jaucheG.add(m); };
  zyl(0.2, 0.17, 0.44, 0.22, T.holz); zyl(0.205, 0.205, 0.03, 0.34, T.schiefer); zyl(0.19, 0.19, 0.03, 0.1, T.schiefer); zyl(0.175, 0.175, 0.012, 0.443, j.k === 'b' ? T.oliv : T.waldgruen); formRund(jaucheG, [[[0.05, 0.1, 0], [-0.17, 0.78, 0.05], 0.014]], T.dunkelholz);
  jaucheG.position.set(GARD.heap.x + (GARD.heap.x > 0 ? -0.72 : 0.72), terraceY(GARD.heap.x, GARD.heap.z), GARD.heap.z + 0.3); jaucheG.userData.jauche = 1;
};
// Einmal je Bild: ist ein Beet fertig, ein Jahr älter oder eine Baustelle weiter, wird es neu gebaut
const formBau = (b) => { const B = GARD.build; return B && B.k === 'form' && B.bed === b.id && !b.form ? [B.art, Math.min(2, buildAt(B, Math.floor(st.day)).step)] : null; };
const formSigB = (b) => { const B = formBau(b); return B ? 'bau' + B : b.form ? b.formSig : ''; };
// Wurmfarm auf der anderen Seite des Komposts, kleiner als eine ganze Kompostkiste
const wurmG = new THREE.Group(); let wurmK = '';
const wurmBild = () => {
  const key = GARD.wurm && wurmGibt() && !st.roots ? GARD.heap.x + ',' + GARD.heap.z : ''; if (key === wurmK) return; wurmK = key; if (!wurmG.parent) scene.add(wurmG);
  wurmG.children.slice().forEach((o) => { wurmG.remove(o); if (o.geometry) o.geometry.dispose(); }); if (!key) return;
  kompostModell(wurmG, 'wurm'); wurmG.scale.setScalar(0.72); wurmG.position.set(GARD.heap.x + (GARD.heap.x > 0 ? -0.85 : 0.85), terraceY(GARD.heap.x, GARD.heap.z), GARD.heap.z - 0.4);
};
const formTick = () => { jaucheBild(); wurmBild(); if (BEDS.some((b) => formSigB(b) !== b.formGez)) { rebuildScene(); refresh(true); } };

// ---- Beetrand aus dem Schutt: „ziegel“ gemauert mit Brettern obendrauf, „bretter“ aus gestrichenen Brettern vom Sperrmüll ----
const RANDT = {};
const randBild = (art) => {
  if (RANDT[art]) return RANDT[art]; const c = document.createElement('canvas'), W = 512, H = 256, g = (c.width = W, c.height = H, c.getContext('2d')), r = ((z) => () => { z = (z * 16807) % 2147483647; return z / 2147483647; })(art === 'ziegel' ? 23 : 41);
  if (art === 'ziegel') { // vier Lagen im Läuferverband, helle Fugen; das Bild ist 1 m breit
    g.fillStyle = TOPF.lehm; g.fillRect(0, 0, W, H); const F = [TOPF.terrakotta, TOPF.terrakotta, TOPF.terrakotta, TOPF.bronze, TOPF.holz, TOPF.sand];
    for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { g.fillStyle = F[Math.floor(r() * F.length)]; g.fillRect(x * 128 + (y % 2 ? 64 : 0) + 4, y * 64 + 4, 120, 56); }
  } else { const F = [TOPF.meer, TOPF.lehm, TOPF.zinnober, TOPF.sand, TOPF.ocker, TOPF.holz]; let i = Math.floor(r() * 6); for (let y = 0; y < 3; y++) for (let x = 0; x < W;) { const l = 170 + r() * 200; g.fillStyle = F[i++ % 6]; g.fillRect(x, y * 86 + 3, l - 5, 80); x += l; } }
  const T = new THREE.CanvasTexture(c); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.anisotropy = 4; return (RANDT[art] = T);
};
const beetRand = (b) => {
  const G = new THREE.Group(), w = b.w + 0.2, d = b.d + 0.2, h = b.hh + 0.03, D = 0.11;
  const wand = (l, x, z, quer) => {
    const t = randBild(b.border).clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(l * 2) / 2), 1); t.offset.x = Math.abs(x * 3 + z * 7) % 1; const m = lam(SZC.ohneTon, { map: t }), k = lam(TOPF.holz); b.fadeMats.push(m, k);
    const q = new THREE.Mesh(new THREE.BoxGeometry(quer ? D : l, h, quer ? l : D), quer ? [m, m, k, k, k, k] : [k, k, k, k, m, m]); q.position.set(b.x + x, b.y0 + h / 2, b.z + z); q.userData.bed = b; G.add(q);
    const p = new THREE.Mesh(new THREE.BoxGeometry(quer ? D + 0.03 : l + 0.04, 0.03, quer ? l : D + 0.03), lam(b.border === 'ziegel' ? (quer ? TOPF.sand : TOPF.lehm) : TOPF.holz)); b.fadeMats.push(p.material); p.position.set(b.x + x, b.y0 + h + 0.012, b.z + z); p.userData.bed = b; G.add(p);
  };
  wand(w, 0, -(b.d + D) / 2, false); wand(w, 0, (b.d + D) / 2, false); wand(b.d, -(b.w + D) / 2, 0, true); wand(b.d, (b.w + D) / 2, 0, true);
  return G;
};
