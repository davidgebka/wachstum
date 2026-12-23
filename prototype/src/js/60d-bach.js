// ---------- Bach mit Brücke (gelaende.bach, Etappe F5) und Schneedecke ----------
// Lauf, Breite und Brückenplatz stehen in 29-gelaende.js (bachX, BACHB, wegZ). Reines Bild, das Wasser geht nicht in die Rechnung ein.
const bachG = new THREE.Group(); scene.add(bachG); let bachK = ''; const BACHW = [];
const bachBuild = () => {
  const key = GEL.bach ? gelKey() + GARD.lawn.d + st.roots : ''; if (key === bachK) return; bachK = key; teileWeg(bachG); BACHW.length = 0; if (!key || st.roots) return;
  const L = LAWN, z0 = bachAb(), z1 = L.z + L.d / 2, T = bauTeile(bachG), n = Math.ceil((z1 - z0) / 0.2), F = STYLE.topf, rnd = kroneRnd(73);
  const band = (hb, y, c) => { const pos = [], idx = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, x = bachX(z); pos.push(x - hb, y, z, x + hb, y, z); if (i) { const a = 2 * i - 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, matFarbe(c)); m.userData.own = 1; bachG.add(m); };
  band(BACHB + 0.1, 0.005, F.holz); band(BACHB, 0.009, F.schieferblau); band(BACHB * 0.5, 0.012, F.schieferblau + '|1.12');
  for (let z = z0 + 0.1; z < z1; z += 0.24 + rnd() * 0.1) [-1, 1].forEach((s) => { if (Math.abs(z - wegZ()) < BRUECKE + 0.05) return; const r = 0.08 + rnd() * 0.07; T.geo(new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.7, 1), rnd() < 0.3 ? F.schiefer + '|0.85' : F.schiefer, bachX(z) + s * (BACHB + 0.06 + rnd() * 0.05), r * 0.25, z, 0, rnd() * 6, 0); });
  for (let z = z0 + 0.5; z < z1; z += 0.9 + rnd() * 0.7) { if (Math.abs(z - wegZ()) < 0.8) continue; const s = rnd() < 0.5 ? -1 : 1, x = bachX(z) + s * (BACHB + 0.2); for (let i = 0; i < 6; i++) { const a = i * 1.05, h = 0.2 + rnd() * 0.16; T.kasten(0.018, h, 0.018, i % 2 ? F.waldgruen : F.maigruen, x + Math.cos(a) * 0.05, h / 2, z + Math.sin(a) * 0.05, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); } } // Farne und Seggen
  // Brücke: zwei gebogene Balken, Bohlen quer
  const bz = wegZ(), xm = bachX(bz), hb = BACHB + 0.45, hy = (u) => 0.14 * (1 - u * u);
  for (let i = 0; i < 11; i++) { const u = -1 + (i + 0.5) * 2 / 11, a = Math.atan(-0.28 * u / hb); T.kasten(2 * hb / 11 - 0.012, 0.045, 2 * BRUECKE, i % 3 ? F.bronze : F.bronze + '|0.9', xm + u * hb, hy(u) - 0.012, bz, 0, 0, a); }
  [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) { const u0 = -1 + i / 3, u1 = u0 + 1 / 3; T.stab([xm + u0 * hb, hy(u0) - 0.03, bz + s * (BRUECKE - 0.03)], [xm + u1 * hb, hy(u1) - 0.03, bz + s * (BRUECKE - 0.03)], 0.045, F.dunkelholz); } });
  T.fertig();
  const hell = matFarbe(F.schieferblau + '|1.75'); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.014 + 0.008 * (i % 3), 0.09 + 0.05 * (i % 4)), hell); m.rotation.x = -Math.PI / 2; m.userData.own = 1; m.userData.u = rnd(); m.userData.s = (rnd() - 0.5) * 1.6 * BACHB; bachG.add(m); BACHW.push(m); }
};
// Oberes Ende des Bachs: am Nordrand oder am Fuß der Terrassenmauer, an der er entspringt
const bachAb = () => (GEL.terrasse ? nordKante() + 0.12 : LAWN.z - LAWN.d / 2);
const bachTick = (t) => { bachBuild(); if (!BACHW.length) return; const z0 = bachAb(), lang = LAWN.z + LAWN.d / 2 - z0, eis = wxNow.cover > 0.6 && WX.tmax[dI(st.day)] < 0; BACHW.forEach((m) => { const u = REDUCE || eis ? m.userData.u : (m.userData.u + t / 26000) % 1, z = z0 + 0.3 + u * (lang - 0.6); m.position.set(bachX(z) + m.userData.s, 0.015, z); m.rotation.z = -Math.atan(0.16 * Math.cos(z * 1.05 + 0.6)); }); };
// Schneedecke (wxNow.cover, 63-wetter.js): liegt auf Rasen und Wegen, Beeten, Kompost und allen Dächern und wächst mit der Schneemenge
const schneeG = new THREE.Group(); scene.add(schneeG); const schneeM = new THREE.MeshLambertMaterial({ color: STYLE.topf.schnee, transparent: true, opacity: 0, depthWrite: false }); let schneeK = '';
const schneeTick = () => {
  const c = st.roots ? 0 : wxNow.cover, an = c > 0.12; shedBody.children.forEach((m) => { if (m.userData.schnee) m.visible = an; }); schneeG.visible = an; if (!an) return; schneeM.opacity = Math.min(0.92, 0.25 + 0.75 * c);
  const key = JSON.stringify([LAWN.w, LAWN.d, BEDS.map((b) => [b.x, b.z, b.w, b.d, b.h, !!b.roof || !!b.huelle, b.formSig || 0]), gelKey()]); if (key === schneeK) return; schneeK = key; schneeG.children.slice().forEach((m) => { schneeG.remove(m); m.geometry.dispose(); });
  const flaeche = (x, y, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), schneeM); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; schneeG.add(m); };
  BEDS.forEach((b) => { if (b.roof || b.huelle) return; if (b.form) { const m = new THREE.Mesh(b.top.geometry.clone(), schneeM); m.rotation.x = -Math.PI / 2; m.position.set(b.x, b.h + 0.014, b.z); m.renderOrder = 1; schneeG.add(m); return; } flaeche(b.x, b.h + 0.012, b.z, b.w - 0.04, b.d - 0.04); });
  PATHR.forEach((p) => { flaeche(p.x, terraceY(p.x, p.z) + 0.026, p.z, p.w + 0.04, p.d + 0.04); schneeG.children[schneeG.children.length - 1].rotation.z = -p.a * Math.PI / 180; });
};
