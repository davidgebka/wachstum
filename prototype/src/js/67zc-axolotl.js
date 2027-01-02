// ---------- Gast im klaren Kanal (REG.schlamm.gast): zeigt sich nur, solange das Wasser klar ist, und wird nie gefangen ----------
// Er schwebt unter den Seerosen zwischen den hinteren Streifen und schwimmt ab und zu ein Stück. Je klarer der Kanal, desto öfter ist er da.
const AXO = { klar: 0.34, u: 0, u1: 0, t0: 0, tag: -1, an: false, g: null };
const axoGast = () => (schlammAn() && REG.schlamm.gast) || null;
const axoTag = (d) => { const v = kanalZu(d); if (!axoGast() || v >= AXO.klar) return false; let q = (tagNr(st.year, d) * 48271 + 11) % 2147483647; q = (q * 16807) % 2147483647; return q / 2147483647 < 0.9 - v; };
const axoBau = () => {
  const G = new THREE.Group(), T = bauTeile(G), c = TOPF.bronze, k = TOPF.zinnober; // die wilden sind braun, rosa sind nur die in Aquarien
  T.geo(new THREE.SphereGeometry(0.1, 10, 7), c, 0.26, 0, 0, 0, 0, 0); T.rund(0.075, 0.05, 0.34, 9, c, 0.07, 0, 0, 0, 0, -Math.PI / 2); T.geo(new THREE.ConeGeometry(0.05, 0.36, 8), c, -0.26, 0, 0, 0, 0, Math.PI / 2); T.kasten(0.3, 0.012, 0.03, k, -0.2, 0.04, 0);
  [-1, 1].forEach((s) => { [0.17, 0.2, 0.23].forEach((x, i) => T.stab([x, 0.02, s * 0.07], [x - 0.1 + i * 0.03, 0.03, s * (0.2 - i * 0.015)], 0.014, k, 5)); [0.14, -0.05].forEach((x) => T.stab([x, -0.01, s * 0.05], [x + 0.04, -0.01, s * 0.15], 0.014, c, 5)); T.geo(new THREE.SphereGeometry(0.016, 6, 5), TOPF.tinte, 0.31, 0.06, s * 0.055); });
  T.fertig(); G.scale.setScalar(0.85); G.visible = false; faunaG.add(G); return G;
};
// Bahn: im Kanal vor dem letzten Streifen, u von 0 bis 1 nach Süden
const axoOrt = (u) => { const S = kanalPlan().streifen, q = S[S.length - 1]; return { x: q.x0 - KAN.kanal / 2, z: q.z0 + (q.z1 - q.z0) * (0.12 + 0.3 * u) }; };
const axoTick = (t) => {
  if (!axoGast()) return; const d = today(), n = tagNr(st.year, d); if (AXO.tag !== n + kanalZu(d)) { AXO.tag = n + kanalZu(d); AXO.an = axoTag(d); }
  const an = AXO.an && st.lvl === 'garden'; if (!an) { if (AXO.g) AXO.g.visible = false; return; } if (!AXO.g) AXO.g = axoBau(); const G = AXO.g; G.visible = true;
  if (t - AXO.t0 > 9000 && !REDUCE) { AXO.t0 = t; AXO.u = AXO.u1; AXO.u1 = Math.random(); }
  const k = Math.min(1, (t - AXO.t0) / 5000), s = k * k * (3 - 2 * k), u = AXO.u + (AXO.u1 - AXO.u) * s, o = axoOrt(u), geh = k < 1 && !REDUCE ? 1 : 0;
  G.position.set(o.x + 0.06 * Math.sin(t / 900), -KANT + 0.03, o.z); G.rotation.y = (AXO.u1 > AXO.u ? -1 : 1) * Math.PI / 2 + (REDUCE ? 0 : 0.14 * Math.sin(t / (geh ? 260 : 1300)));
};
