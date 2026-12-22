// ---------- Unkraut im Bild (28c-unkraut.js): kleine Papierbüschel zwischen den Pflanzen, je Wuchsform ein Netz ----------
const ukG = new THREE.Group(); scene.add(ukG);
const UKFORM = (() => {
  // Blätter als flache Dreiecke [Fuß, Fuß, Spitze], Normalen nach oben wie bei den Wiesenbüscheln (93-wiese.js)
  const geo = (list) => {
    const pos = [], nrm = [], col = [];
    list.forEach(([x, y, z, a, len, up, w, hell]) => {
      const c = Math.cos(a), s = Math.sin(a), m = [x + c * len * 0.55, y + up * 0.8, z + s * len * 0.55], L = [m[0] - s * w, m[1], m[2] + c * w], R = [m[0] + s * w, m[1], m[2] - c * w], F = [x, y, z], T = [x + c * len, y + up, z + s * len];
      [[F, L, R], [L, T, R]].forEach((t, k) => { [t, [t[0], t[2], t[1]]].forEach((q) => q.forEach((p) => { pos.push(...p); nrm.push(0, 1, 0); const h = hell * (k ? 1.08 : 0.86); col.push(h, h, h); })); });
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  };
  const ring = (n, a0, f) => Array.from({ length: n }, (_, i) => f(a0 + i * 2 * Math.PI / n, i));
  return {
    teppich: geo(ring(7, 0, (a, i) => [0, 0.02, 0, a, 0.85 + 0.15 * (i % 2), 0.1, 0.2, 1]).concat(ring(5, 0.5, (a) => [0, 0.08, 0, a, 0.45, 0.14, 0.16, 1.15]))),
    kraut: geo([0, 1, 2].flatMap((e) => ring(4, e * 0.8, (a) => [0, 0.1 + e * 0.32, 0, a, 0.7 - e * 0.16, 0.16, 0.19 - e * 0.03, 0.92 + e * 0.12])).concat([[0, 0, 0, 0.4, 0.05, 0.9, 0.03, 0.8]])),
    gras: geo(ring(9, 0, (a, i) => [0, 0, 0, a, 0.55 + 0.3 * (i % 3) / 2, 0.95 - 0.25 * (i % 3), 0.05, 0.9 + 0.1 * (i % 2)])),
    schaft: geo([0, 1, 2, 3].flatMap((e) => ring(7, e * 0.45, (a) => [0, 0.2 + e * 0.24, 0, a, 0.42 - e * 0.07, 0.14, 0.025, 0.95 + e * 0.05])).concat([[0, 0, 0, 0, 0.03, 1.15, 0.035, 0.85], [0, 0, 0, 1.57, 0.03, 1.15, 0.035, 0.85]]))
  };
})();
const ukMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const UKPLATZ = [[-0.33, -0.3], [0.32, 0.3], [0.3, -0.33], [-0.31, 0.32], [0.02, -0.4]]; // am Rand des Felds, die Kultur steht in der Mitte
const ukBild = (d, solo) => {
  ukG.children.slice().forEach((m) => { ukG.remove(m); m.dispose(); });
  if (solo) return;
  const arten = ukArten(d); if (!arten.length) return;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), je = arten.map(() => []);
  cells.forEach((c) => {
    const u = ukAt(c, d); if (u < 0.06) return; const s0 = Math.sqrt(CELLA);
    UKPLATZ.forEach(([ax, az], i) => {
      const r = (k) => { const v = Math.sin((c.k * 7.31 + i * 3.7 + k) * 12.9898) * 43758.5453; return v - Math.floor(v); };
      const g = Math.min(1, (u - i * 0.12) / 0.5); if (g <= 0.05) return;
      je[Math.floor(r(1) * arten.length)].push([c.x + (ax + 0.14 * (r(2) - 0.5)) * s0, c.b.h, c.z + (az + 0.14 * (r(3) - 0.5)) * s0, (0.05 + 0.1 * Math.sqrt(g)) * (0.8 + 0.4 * r(4)), r(5) * 6.3]);
    });
  });
  arten.forEach((a, n) => {
    if (!je[n].length) return; const m = new THREE.InstancedMesh(UKFORM[a.form], ukMat, je[n].length), f = new THREE.Color(STYLE.topf[a.c]);
    je[n].forEach(([x, y, z, s, w], i) => { m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, w), S.set(s, s, s))); m.setColorAt(i, f); });
    m.frustumCulled = false; m.receiveShadow = true; m.userData.unkraut = a.n; ukG.add(m);
  });
};
