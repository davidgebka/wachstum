// ---------- Bild: Kisten für den Ort neben der Tür des Glashauses (28z-kisten.js) ----------
// In der dunklen Zeit steht ein flaches Regal da; was gepackt ist, steht darin, bis es am nächsten Tag abgeholt wird.
const kistenG = new THREE.Group(); scene.add(kistenG); let kistenK = '';
const kistenOrt = () => ({ x: hofTuer() + 1.05, z: hofZ() + 0.75 });
const kistenTick = () => {
  const an = kistenAn() && !!GEL.hof && !st.roots && dunkel(st.year, Math.floor(st.day)) != null, h = an && GARD.kisten && GARD.kisten.h, n = h && h[0] === st.year && st.day - h[1] >= 0 && st.day - h[1] < 2 ? Math.min(6, h[2]) : 0, key = an ? n + '|' + GARD.lawn.w + '|' + GARD.lawn.d : ''; if (key === kistenK) return; kistenK = key;
  teileWeg(kistenG); kistenG.children.slice().forEach((m) => { kistenG.remove(m); m.geometry.dispose(); }); if (!an) return;
  const T = bauTeile(kistenG), F = STYLE.topf, x0 = hofTuer() + 1.05, z = hofZ() + 0.32, B = 1.02, holz = F.holz, hell = F.stroh;
  [-1, 1].forEach((s) => { T.kasten(0.04, 0.72, 0.3, holz, x0 + s * B / 2, 0.36, z); }); [0.1, 0.42].forEach((y) => T.kasten(B, 0.03, 0.3, holz, x0, y, z)); T.kasten(B + 0.08, 0.035, 0.34, F.dunkelholz, x0, 0.735, z);
  for (let i = 0; i < n; i++) { // Kiste: Boden, vier Leisten, Grün darin
    const x = x0 + ((i % 3) - 1) * 0.32, y = i < 3 ? 0.44 : 0.12; T.kasten(0.27, 0.02, 0.21, hell, x, y, z); [-1, 1].forEach((s) => { T.kasten(0.27, 0.09, 0.015, hell, x, y + 0.055, z + s * 0.1); T.kasten(0.015, 0.09, 0.2, hell, x + s * 0.13, y + 0.055, z); });
    for (let j = 0; j < 6; j++) T.geo(new THREE.IcosahedronGeometry(0.045, 0), [F.maigruen, F.laub || F.maigruen, F.maigruen][j % 3], x - 0.08 + (j % 3) * 0.08, y + 0.1, z - 0.045 + (j > 2 ? 0.09 : 0)); T.geo(new THREE.IcosahedronGeometry(0.03, 0), F.zinnober, x + 0.05, y + 0.125, z + 0.03);
  }
  T.fertig();
};
