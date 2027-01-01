// ---------- Altern im Bild (Regeln: 29z-alter.js): ein Durchgang über ein fertiges Modell ----------
// altern(G, { holz, moos, seed, fade, dicht }) verwittert Holz zu Silbergrau und setzt Moos und Flechten auf Flächen, die nach oben zeigen. Jeder Aufruf
// fängt bei den ursprünglichen Farben an, ein Modell kann also auch wieder neu aussehen. Anstrich: Auch bunte Farbe wird mit den Jahren blasser.
const moosGeo = new THREE.IcosahedronGeometry(1, 1), flechtGeo = new THREE.CircleGeometry(1, 7); moosGeo.scale(1, 0.5, 1); flechtGeo.rotateX(-Math.PI / 2);
const ALTC = { a: new THREE.Color(), b: new THREE.Color(), silber: new THREE.Color(TOPF.schiefer), hell: new THREE.Color(TOPF.papier) };
const holzTon = (() => { let S = null; return (c) => { if (!S) S = new Set([TOPF.holz, TOPF.dunkelholz, TOPF.bronze, TOPF.lehm, SZC.hochbeetHolz, SZC.wandHolz].map((h) => new THREE.Color(typeof palSnap === 'function' ? palSnap(h) : h).getHex())); return S.has(c); }; })();
const gruenTon = (m) => { const c = ALTC.b.set(m.userData.ton != null ? m.userData.ton : altGrund(m)); return c.g > c.r * 1.03 && c.g > c.b * 1.25; }; // auf Büschen wächst kein Moos
const altGrund = (m) => { if (m.userData.neu == null) m.userData.neu = m.color.getHex(); return m.userData.neu; };
const silbern = (m, k, farbig) => {
  const neu = altGrund(m), c = ALTC.a.set(neu); if (k <= 0) { m.color.copy(c); return; }
  if (holzTon(m.userData.ton != null ? m.userData.ton : neu)) { const l = (c.r + c.g + c.b) / 3; c.lerp(ALTC.b.copy(ALTC.silber).multiplyScalar(0.72 + 0.75 * l), 0.78 * k); } // dunkle Bretter bleiben die dunkleren
  else if (farbig) { const l = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; c.lerp(ALTC.b.setRGB(l, l, l), 0.22 * k).lerp(ALTC.hell, 0.2 * k); }
  m.color.copy(c);
};
const altWeg = (G) => G.children.filter((o) => o.userData.alt).forEach((o) => { G.remove(o); o.material.dispose(); o.dispose(); });
const altFest = (m) => m && m.color && !m.map && !m.userData.glas && !(m.emissive && m.emissive.getHex()) && m !== lawnMats[0] && m !== lawnMats[1];
// Höhenkarte von oben (Raster 12 cm): Moos wächst nur, wo es hinregnet, nicht unter dem Dach. Seitenflächen zählen nur ganz außen
const HKR = 0.12, hkS = (x, z) => Math.round(x / HKR) * 4096 + Math.round(z / HKR), moosHoch = (H, v, sk, a) => { const n = Math.min(40, Math.max(1, Math.ceil(Math.sqrt(a) / HKR * 2))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, w = j / n, t = 1 - u - w, x = (v[0].x * t + v[1].x * u + v[2].x * w) * sk, y = (v[0].y * t + v[1].y * u + v[2].y * w) * sk, z = (v[0].z * t + v[1].z * u + v[2].z * w) * sk, s = hkS(x, z), q = H.get(s); if (q == null || y > q) H.set(s, y); } };
const moosFrei = (H, x, y, z, oben) => { const q = H.get(hkS(x, z)); if (q == null || y > q - 0.07) return true; if (oben) return false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!H.has(hkS(x + a * HKR, z + b * HKR))) return true; return false; };
const altern = (G, o) => {
  if (o.moos != null) altWeg(G); G.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), M = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), F = [], H = new Map(), sk = G.getWorldScale(new THREE.Vector3()).x || 1; let sum = 0;
  G.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || (o.nur && !o.nur(m)) || m.userData.schnee || m.userData.winGlow || !m.geometry || !m.geometry.attributes.position) return; for (let p = m; p && p !== G; p = p.parent) if (!p.visible || p.userData.schnee) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material]; if (o.holz != null) mats.forEach((q) => { if (altFest(q)) silbern(q, o.holz, o.farbig); });
    if (!o.moos || !altFest(mats[0]) || gruenTon(mats[0])) return; const holz = holzTon(mats[0].userData.ton != null ? mats[0].userData.ton : altGrund(mats[0])), P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count; M.multiplyMatrices(inv, m.matrixWorld);
    for (let i = 0; i < n; i += 3) {
      for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(P, I ? I.getX(i + q) : i + q).applyMatrix4(M); e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); e1.cross(e2); const a = e1.length() / 2 * sk * sk; if (a < 1e-5) continue; moosHoch(H, v, sk, a); const ny = e1.y / (2 * a / sk / sk), y = (v[0].y + v[1].y + v[2].y) / 3 * sk;
      const g = a * (ny > 0.5 ? 1 : ny > -0.1 && y < 0.35 ? 0.3 : 0) * (holz ? 0.3 : 1); if (g <= 0) continue; sum += g; F.push([sum, v.map((q) => q.toArray()), ny, [e1.x, e1.y, e1.z].map((q) => q / (2 * a / sk / sk))]);
    }
  });
  if (!F.length) return; const pa = patina(), N = { m: Math.min(o.max || 420, Math.round(sum * (o.je || 34) * pa.moos * o.moos)), f: Math.min((o.max || 420) / 2, Math.round(sum * (o.je || 34) * 0.55 * pa.flechte * o.moos)) };
  const Q = new THREE.Quaternion(), D = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), P = new THREE.Vector3(), nv = new THREE.Vector3();
  [['m', moosGeo, [TOPF.oliv, TOPF.waldgruen]], ['f', flechtGeo, [TOPF.sand, TOPF.stroh]]].forEach(([art, geo, C], ai) => {
    if (!N[art]) return; let s = (o.seed || 7) * 31 + ai * 977 + 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; r();
    const I = new THREE.InstancedMesh(geo, lam(0xffffff), N[art]), col = C.map((c) => new THREE.Color(c)); let k = 0, mitte = null;
    for (let i = 0; i < N[art]; i++) {
      // Polster stehen in Gruppen: jedes dritte sucht sich eine neue Stelle, die anderen rücken daneben
      if (i % 3 === 0 || !mitte) { const z = r() * sum; let a = 0, b = F.length - 1; while (a < b) { const m = (a + b) >> 1; if (F[m][0] < z) a = m + 1; else b = m; } mitte = F[a]; } const [, T, , n] = mitte; let u = r(), w = r(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
      P.set(...[0, 1, 2].map((q) => T[0][q] + (T[1][q] - T[0][q]) * u + (T[2][q] - T[0][q]) * w)); const gr = r(), c1 = r(), c2 = r(), dr = r(); if (!moosFrei(H, P.x * sk, P.y * sk, P.z * sk, n[1] > 0.5)) continue; if (o.dicht && gr > o.dicht(P.x, P.z)) continue;
      const R = (art === 'm' ? 0.022 + 0.05 * gr * gr : 0.014 + 0.032 * gr) * (0.55 + 0.45 * o.moos) * (o.gross || 1) / sk; nv.set(...n); Q.setFromUnitVectors(U, nv); D.setFromAxisAngle(U, dr * 6.28); Q.multiply(D); if (art === 'f') P.addScaledVector(nv, 0.004 / sk);
      M.compose(P, Q, S.set(R * (0.8 + 0.5 * c2), R, R)); I.setMatrixAt(k, M); I.setColorAt(k, ALTC.b.copy(col[c1 < 0.62 ? 0 : 1]).multiplyScalar(0.85 + 0.3 * c2)); k++;
    }
    I.count = k; I.userData.alt = 1; I.receiveShadow = true; I.frustumCulled = false; I.raycast = () => {}; G.add(I); if (o.fade) o.fade(I.material);
  });
};
const trittM = (k) => new THREE.MeshLambertMaterial({ color: TOPF.papier, transparent: true, opacity: 0.45 * k, depthWrite: false }); // ausgetretene Mitte eines Kieswegs
// Bretter der Beete tragen ein gemaltes Holzbild: dasselbe Bild in fünf Stufen Silber
const woodAlt = (() => { const L = {}; return (k) => { const q = Math.round(k * 5); if (!q) return woodT; if (L[q]) return L[q]; const c = document.createElement('canvas'); c.width = woodCv.width; c.height = woodCv.height; const g = c.getContext('2d'); g.drawImage(woodCv, 0, 0); g.globalAlpha = 0.72 * q / 5; g.fillStyle = TOPF.schiefer; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 0.5; g.strokeStyle = SZC.holzFuge; g.lineWidth = 2; [42, 85].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return (L[q] = t); }; })();
// Alter Stamm: Flechten und Moos auf der Wetterseite, ab HOEHLE Jahren ein Astloch, in das Meisen einziehen (T: Modell aus buildTree3)
const stammAlter = (T, t, stem, rT) => {
  const a = t.s.age, k = Math.max(0, Math.min(1, (a - 6) / 20)); if (k > 0) { let s = 41 + (+t.id.slice(1) || 1) * 53; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, pa = patina(), n = Math.round(26 * k); r();
    const mk = (ton, teil, dick) => { const m = Math.round(n * teil); if (!m) return; const I = new THREE.InstancedMesh(moosGeo, lam(ton), m), X = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0); for (let i = 0; i < m; i++) { const u = Math.pow(r(), 1.5), w = Math.PI + (r() - 0.5) * 2.6 + 0.4, R = rT * (1 - 0.45 * u) * 0.97, nx = Math.sin(w), nz = Math.cos(w), g = (0.018 + 0.03 * r()) * (0.7 + 2.2 * rT); X.compose(new THREE.Vector3(nx * R, 0.02 + u * stem, nz * R), Q.setFromUnitVectors(U, new THREE.Vector3(nx, 0, nz)), new THREE.Vector3(g, g * dick, g * 1.5)); I.setMatrixAt(i, X); } I.frustumCulled = false; T.g.add(I); };
    mk(TOPF.oliv, pa.moos, 0.9); mk(TOPF.sand, pa.flechte, 0.45); }
  if (a < HOEHLE || rT < 0.1) return; const p = hoehleLoch(t), m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), lam(TOPF.dunkelholz)), l = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), lam(TOPF.tinte)); // Wulst und Loch
  [[m, 0.055, 0.03, 0], [l, 0.036, 0.022, 0.016]].forEach(([q, g, d, v]) => { q.scale.set(g, g * 1.15, d); q.position.set(p.x - t.x + p.nx * (v - 0.012), p.y, p.z - t.z + p.nz * (v - 0.012)); q.rotation.y = Math.atan2(p.nx, p.nz); T.g.add(q); });
};
const hoehleLoch = (t) => { const a = Math.PI * 0.75, y = Math.max(0.35, Math.min(1.5, ulOf(t.art, t.ul).stem * 0.72)), r = trunkR(t, y); return { x: t.x + Math.sin(a) * r, y, z: t.z + Math.cos(a) * r, nx: Math.sin(a), nz: Math.cos(a) }; };
