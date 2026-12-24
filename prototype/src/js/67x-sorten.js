// ---------- Bild: Stecken mit rotem Band an den Samenträgern (28x-sorten.js); der Samenkasten ist ein Möbelstück (00-neu-sued.js) ----------
const samB = new THREE.Group(); scene.add(samB); let samK = '';
const samTick = () => {
  const L = sortenAn() && !st.roots ? samTraeger().filter((e) => e.p.sa <= st.day && st.day < endOf(e.p)) : [], key = L.map((e) => e.c.k + ':' + e.c.b.x + ',' + e.c.b.z).join(); if (key === samK) return; samK = key;
  teileWeg(samB); samB.children.slice().forEach((m) => { samB.remove(m); m.geometry.dispose(); }); if (!L.length) return; const T = bauTeile(samB);
  L.forEach(({ c }) => { const y = (c.b.h || 0.1) + (typeof terraceY === 'function' ? terraceY(c.x, c.z) : 0), x = c.x + 0.09, z = c.z + 0.09, h = 0.62; T.stab([x, y - 0.05, z], [x, y + h, z], 0.011, TOPF.lehm, 5); T.rund(0.02, 0.02, 0.035, 8, TOPF.zinnober, x, y + h - 0.1, z); T.kasten(0.075, 0.028, 0.006, TOPF.zinnober, x + 0.045, y + h - 0.12, z + 0.012, 0, -0.35); T.kasten(0.06, 0.028, 0.006, TOPF.zinnober, x + 0.032, y + h - 0.15, z + 0.018, 0, -0.7); });
  T.fertig();
};
