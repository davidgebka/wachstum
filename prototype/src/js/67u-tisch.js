// ---------- Bild: der Tisch am Zaun mit Töpfen, Schüsseln und Kisten (28u-tisch.js) ----------
const tischB = new THREE.Group(); scene.add(tischB); let tischK = '';
const tischZ = () => strZ() + 0.45;
const tischTick = () => {
  const T0 = STR && !st.roots ? tischDa() : null, B = STR && !st.roots && GARD.build && GARD.build.k === 'tisch' && !T0, key = JSON.stringify([!!B, T0 && [T0.s, T0.L.map(([k, n]) => [k, Math.ceil(n / 2)])], GARD.lawn.w, GARD.lawn.d]); if (key === tischK) return; tischK = key;
  teileWeg(tischB); tischB.children.slice().forEach((m) => { tischB.remove(m); m.geometry.dispose(); }); if (!T0 && !B) return;
  const T = bauTeile(tischB), x0 = tischX(), z = tischZ(), y = -0.02, C = TOPF;
  if (B) { for (let i = 0; i < 4; i++) T.kasten(1.2, 0.035, 0.13, C.holz, x0 + (i % 2) * 0.06, y + 0.03 + i * 0.037, z, 0, i * 0.05); T.fertig(); return; }
  const G = TISCHG[T0.s], l = G.l, h = y + 0.68; // Böcke, Platte, Wachstuch mit Karo
  [-1, 1].forEach((s) => [-1, 1].forEach((q) => { T.stab([x0 + s * (l / 2 - 0.16), h, z], [x0 + s * (l / 2 - 0.16) + 0.0, y, z + q * 0.24], 0.022, C.holz, 5); })); T.kasten(l, 0.04, 0.56, C.holz, x0, h, z);
  T.kasten(l + 0.02, 0.012, 0.58, C.schnee, x0, h + 0.026, z); T.kasten(l + 0.02, 0.14, 0.01, C.schnee, x0, h - 0.045, z + 0.29); const n = Math.round(l / 0.18);
  for (let i = 0; i < n; i++) { const x = x0 - l / 2 + (i + 0.5) * l / n; if (i % 2) continue; T.kasten(l / n, 0.004, 0.58, C.zinnober, x, h + 0.033, z); T.kasten(l / n, 0.14, 0.004, C.zinnober, x, h - 0.045, z + 0.296); }
  // Gerichte in Töpfen und Schüsseln, Rohes in flachen Kisten, von links nach rechts
  const P = T0.L.flatMap(([k, m]) => Array.from({ length: Math.min(3, Math.ceil(m / 4)) }, () => k)).slice(0, Math.floor(l / 0.3)), t = h + 0.036, st0 = Math.min(0.34, l / Math.max(1, P.length));
  P.forEach((k, i) => { const x = x0 + (i - (P.length - 1) / 2) * st0, r = zufall(i * 131 + k.charCodeAt(k.length - 1) * 7 + 3), dish = k.slice(0, 2) === 'r:', kz = dish ? Object.keys(rcpVon(k.slice(2))[2])[0] : k, c = COL[kz] || C.ocker;
    if (dish) { const topf = i % 2 === 0; T.rund(topf ? 0.13 : 0.14, topf ? 0.12 : 0.08, topf ? 0.15 : 0.08, 14, topf ? C.schieferblau : C.papier, x, t + (topf ? 0.075 : 0.04), z - 0.06); T.rund(0.118, 0.118, 0.02, 14, c, x, t + (topf ? 0.148 : 0.078), z - 0.06); for (let q = 0; q < 5; q++) T.geo(new THREE.DodecahedronGeometry(0.026, 0), q % 2 ? c : C.maigruen, x + (r() - 0.5) * 0.15, t + (topf ? 0.165 : 0.095), z - 0.06 + (r() - 0.5) * 0.15); if (topf) T.stab([x + 0.04, t + 0.14, z - 0.06], [x + 0.13, t + 0.33, z - 0.13], 0.009, C.holz, 4); }
    else { T.kasten(0.26, 0.09, 0.26, C.lehm, x, t + 0.045, z - 0.06); for (let q = 0; q < 9; q++) T.geo(new THREE.IcosahedronGeometry(0.042, 1), kz === 'n:ei' ? C.schnee : c, x - 0.08 + (q % 3) * 0.08, t + 0.1, z - 0.14 + Math.floor(q / 3) * 0.08); } });
  // Stapel leerer Teller vorn und das Schild an der Seite
  for (let i = 0; i < 4; i++) T.rund(0.085, 0.06, 0.012, 14, C.schnee, x0 + l / 2 - 0.12, t + 0.008 + i * 0.014, z + 0.18);
  if (T0.s > 2) { [-1, 1].forEach((s) => T.stab([x0 + s * l / 2, y, z - 0.3], [x0 + s * l / 2, 1.95, z - 0.3], 0.02, C.papier, 6)); const m = 10; for (let i = 0; i < m; i++) T.kasten((l + 0.2) / m, 0.02, 0.8, i % 2 ? C.zinnober : C.schnee, x0 - (l + 0.2) / 2 + (i + 0.5) * (l + 0.2) / m, 1.86, z + 0.02, 0.2); }
  T.fertig(); const sm = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(0.9, l * 0.7), 0.2), nySchrift(0.9, 0.2, C.waldgruen, REG.tisch.schild, C.schnee)); sm.position.set(x0, h - 0.24, z + 0.3); tischB.add(sm);
};
