// ---------- Nebel am Morgen (E49, L2): an kühlen, klaren Herbsttagen nach feuchtem Wetter ----------
// Nur ein Bild, die Rechnung kennt ihn nicht. Er liegt flach über dem Boden, treibt langsam und löst sich bis zum Mittag auf.
// Steht die Zeit, löst er sich nach NEBELZEIT trotzdem, damit niemand in einem ewigen Morgen hängen bleibt.
const NEBELZEIT = 90000;
const nebelTag = (d) => {
  if (GEL.innen || d < 4 || WX.rain[d] >= 0.3) return false; if (KAN) return WX.tmin[d] <= 5 && WX.tmax[d] - WX.tmin[d] >= 12 && d % 2 === 0; // über dem warmen Kanal dampft jede kalte, klare Nacht
  const S = SEAS(), nass = WX.rain[d - 1] + WX.rain[d - 2] + WX.rain[d - 3];
  return d >= S.rasenHerbstVon && d <= S.rasenWinterBis && nass >= 1.5 && WX.tmin[d] >= -1 && WX.tmin[d] <= 11 && WX.tmax[d] - WX.tmin[d] >= 6;
};
const nebelG = new THREE.Group(); nebelG.visible = false; scene.add(nebelG);
const NEBEL = { k: 0, tag: -1, t0: 0, L: [] };
const nebelT = spriteTex(128, 64, (g) => { [[64, 32, 60, 0.55], [40, 34, 34, 0.45], [88, 30, 36, 0.45]].forEach(([x, y, r, a]) => { const v = g.createRadialGradient(x, y, 0, x, y, r); [[0, a], [0.45, a * 0.55], [1, 0]].forEach(([p, q]) => v.addColorStop(p, 'rgba(255,255,255,' + q + ')')); g.save(); g.translate(0, y * 0.5); g.scale(1, 0.5); g.fillStyle = v; g.fillRect(0, 0, 128, 128); g.restore(); }); });
const nebelStaerke = (t) => {
  const d = Math.floor(st.day), tag = tagNr(st.year, d); if (st.roots || eveOn || st.speed >= 0.9 || !nebelTag(dI(d))) return 0;
  if (NEBEL.tag !== tag) { NEBEL.tag = tag; NEBEL.t0 = t; }
  return Math.min(1 - SS(0.3, 0.75, st.day % 1), 1 - SS(0.6, 1, (t - NEBEL.t0) / NEBELZEIT));
};
const nebelTick = (t, dt) => {
  const ziel = nebelStaerke(t); NEBEL.k += (ziel - NEBEL.k) * Math.min(1, dt * 1.2); if (Math.abs(ziel - NEBEL.k) < 0.004) NEBEL.k = ziel;
  nebelG.visible = NEBEL.k > 0.01; if (!nebelG.visible) return;
  if (!NEBEL.L.length) for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: nebelT, color: TOPF.schnee, transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 6; m.userData = { u: (i * 0.618) % 1, v: (i * 7 % 30) / 29, w: 5 + (i % 4) * 1.1, d: 3.2 + (i % 3) * 0.8, y: 0.14 + (i % 5) * 0.13, s: 0.05 + (i % 3) * 0.03 }; nebelG.add(m); NEBEL.L.push(m); }
  const U = UMG_BOX.on ? UMG_BOX : { x0: LAWN.x - LAWN.w / 2, x1: LAWN.x + LAWN.w / 2, z0: LAWN.z - LAWN.d / 2, z1: LAWN.z + LAWN.d / 2 }, B = U.x1 - U.x0, T = U.z1 - U.z0;
  NEBEL.L.forEach((m) => {
    const q = m.userData, w = Math.min(q.w, B * 0.7), d = Math.min(q.d, T * 0.5), u = (q.u + (REDUCE ? 0 : t * 0.001 * q.s / B)) % 1, rand = Math.min(1, 5 * Math.min(u, 1 - u)); // am Rand weich auftauchen und vergehen
    m.scale.set(w, d, 1); const x = U.x0 + w / 2 + u * (B - w), z = U.z0 + d / 2 + q.v * (T - d); m.position.set(x, terraceY(x, z) + q.y, z); m.material.opacity = 0.95 * NEBEL.k * rand;
  });
};
