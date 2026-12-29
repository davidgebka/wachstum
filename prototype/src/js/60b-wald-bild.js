// ---------- Bäume ohne Obst im Bild (28m-wald.js) ----------
// Gleicher Aufbau wie ein Obstbaum (TREES3 in 60-szene.js): Stamm, Äste und Laubkörper. Ausblenden, Antippen und Papierkarten laufen dadurch mit.
// Körper der Krone: [x, z, unten, oben, Halbmesser, Form], Ort und Breite in Kronenradien, Höhe als Anteil der Krone
const WALDKRONE = {
  linde: [[0, 0, 0, 1, 1, 'oval']],
  birke: [[0, 0, 0.3, 1, 0.8, 'oval'], [-0.42, 0.2, 0.02, 0.56, 0.62, 'haenge'], [0.45, -0.18, 0.06, 0.62, 0.6, 'haenge']],
  eiche: [[0, 0, 0.28, 1, 0.78, 'rund'], [-0.55, 0.18, 0.04, 0.66, 0.52, 'busch'], [0.56, 0.1, 0.08, 0.7, 0.5, 'busch'], [0.05, -0.55, 0.05, 0.64, 0.5, 'busch']],
  walnuss: [[0, 0, 0.1, 1, 0.92, 'rund'], [0.5, 0.35, 0, 0.6, 0.5, 'schirm']],
  kiefer: [[0, 0, 0.7, 1, 0.75, 'schirm'], [-0.5, 0.1, 0.42, 0.68, 0.62, 'schirm'], [0.5, -0.15, 0.24, 0.5, 0.62, 'schirm'], [0.05, 0.5, 0.02, 0.26, 0.5, 'schirm']],
  ahorn: [[0, 0, 0.6, 1, 0.8, 'schirm'], [-0.45, 0.12, 0.28, 0.66, 0.66, 'schirm'], [0.48, -0.1, 0.12, 0.5, 0.64, 'schirm']],
  pinie: [[0, 0, 0.36, 1, 1, 'schirm'], [-0.5, 0.2, 0.1, 0.62, 0.5, 'schirm'], [0.5, -0.15, 0.16, 0.66, 0.5, 'schirm']],
  zypresse: [[0, 0, 0, 0.4, 0.9, 'busch'], [0, 0, 0.24, 0.66, 1, 'busch'], [0, 0, 0.5, 0.86, 0.82, 'busch'], [0, 0, 0.72, 1, 0.52, 'kegel']],
  goetterbaum: [[0, 0, 0.42, 1, 0.8, 'schirm'], [-0.48, 0.2, 0.1, 0.62, 0.58, 'schirm'], [0.5, -0.16, 0.2, 0.72, 0.56, 'schirm']],
  gleditschie: [[0, 0, 0.35, 1, 0.85, 'schirm'], [-0.5, -0.1, 0.05, 0.5, 0.6, 'haenge'], [0.5, 0.2, 0.1, 0.55, 0.6, 'haenge']],
  ahuejote: [[0, 0, 0, 0.42, 0.95, 'busch'], [0, 0, 0.26, 0.7, 1, 'busch'], [0, 0, 0.54, 0.9, 0.86, 'oval'], [0, 0, 0.76, 1, 0.5, 'kegel']],
  steineiche: [[0, 0, 0, 1, 1, 'kugel']],
  gummiakazie: [[0, 0, 0.55, 1, 0.9, 'schirm'], [-0.52, 0.14, 0.34, 0.68, 0.64, 'schirm'], [0.48, -0.16, 0.4, 0.72, 0.6, 'schirm']],
  wuestendattel: [[0, 0, 0.25, 1, 0.82, 'rund'], [-0.46, 0.18, 0.1, 0.62, 0.56, 'busch'], [0.48, -0.12, 0.14, 0.66, 0.54, 'busch']],
  schirmakazie: [[0, 0, 0.68, 1, 1.0, 'schirm'], [-0.6, 0.12, 0.56, 0.86, 0.72, 'schirm'], [0.58, -0.14, 0.58, 0.88, 0.7, 'schirm']],
  baobab: [[0, 0, 0.58, 1, 1.05, 'rund'], [-0.62, 0.12, 0.44, 0.82, 0.68, 'schirm'], [0.6, -0.15, 0.48, 0.86, 0.66, 'schirm'], [0.05, 0.5, 0.42, 0.76, 0.58, 'busch']],
  moringa: [[0, 0, 0.48, 1, 0.82, 'oval'], [-0.42, 0.14, 0.28, 0.72, 0.56, 'haenge'], [0.42, -0.14, 0.3, 0.74, 0.54, 'haenge']],
  sakura: [[0, 0, 0.45, 1, 0.92, 'schirm'], [-0.52, 0.14, 0.26, 0.7, 0.68, 'schirm'], [0.5, -0.16, 0.3, 0.74, 0.64, 'schirm'], [0.04, 0.46, 0.2, 0.62, 0.56, 'busch']]
};
const waldKoerper = (T, t, H) => {
  const W = WALD[t.k], s0 = W.stamm * H, R = Math.max(0.3, W.breit * H), rT = 0.018 + 0.017 * H, rnd = kroneRnd(131 + (+t.id.slice(1) || 1) * 977), oben = s0 + (H - s0) * 0.45, base = new THREE.Vector3(0, s0 * 0.85, 0);
  T.g.add(stick(T.barkM, new THREE.Vector3(0, 0, 0), UP, oben, rT)); T.segs.push([0, 0, 0, 0, oben, 0, rT, rT * 0.55, 'b']);
  WALDKRONE[t.k].forEach(([x, z, a, b, f, F], i) => {
    const y0 = s0 + (H - s0) * a, y1 = s0 + (H - s0) * b, K = kroneKoerper(KRONE[F], () => R * f, y0, y1, rnd, 11); kroneMesh(T, K, x * R, z * R, W.bluete ? 90 : 0, rnd);
    if (x || z) { const e = new THREE.Vector3(x * R, (y0 + y1) / 2, z * R), v = e.clone().sub(base), l = v.length(); T.g.add(stick(T.barkM, base, v, l, rT * 0.5)); T.segs.push([base.x, base.y, base.z, e.x, e.y, e.z, rT * 0.5, rT * 0.25, 'b']); }
  });
  if (W.laub) { const n = 7; for (let i = 0; i < n; i++) { const a = i * 2.4, h = 0.3 + 0.6 * i / n, p = new THREE.Vector3(0, s0 * 0.7 + (oben - s0 * 0.7) * h, 0), v = new THREE.Vector3(Math.cos(a) * 0.8, 0.9, Math.sin(a) * 0.8).normalize(), l = Math.min(R * 1.05, (H - p.y) * 0.8); T.g.add(stick(T.barkM, p, v, l, rT * 0.35)); T.segs.push([p.x, p.y, p.z, p.x + v.x * l, p.y + v.y * l, p.z + v.z * l, rT * 0.35, rT * 0.15, 'b']); } }
  if (t.k === 'birke') [0.16, 0.34, 0.55, 0.8].forEach((f, i) => { const m = stick(T.wsM, new THREE.Vector3(0, s0 * f, 0), UP, 0.035, rT * (1.03 - 0.4 * s0 * f / oben)); m.rotation.y = i; T.g.add(m); T.segs.push([0, s0 * f, 0, 0, s0 * f + 0.04, 0, rT * 0.95, rT * 0.95, 'w']); });
};
const waldMat = (T, k) => { const W = WALD[k]; T.barkM.color.set(W.rinde ? STYLE.topf[W.rinde] : OBSTK.rinde); T.wsM.color.set(STYLE.topf.kohle); T.blosM.color.set(W.bluetenFarbe ? STYLE.topf[W.bluetenFarbe] : STYLE.topf.stroh); };
const waldLook = (T, k, d) => {
  const W = WALD[k], lf = waldLaub(k, d), base = STYLE.topf[W.farbe], jung = W.laub ? 1 - SS(jt(W.laub[0], 's'), jt(W.laub[0], 's') + 35, d) : 0, col = W.laub && d > jt(200, 'm') + 50 ? lerpC(STYLE.topf[W.herbst], base, SS(0.75, 1, waldLaub(k, d + 14))) : lerpC(base, OBSTK.laubJung, 0.6 * jung), sc = lf < 0.05 ? 0 : W.laub ? 0.6 + 0.4 * lf : 1;
  T.crownM.color.set(col); T.lightM.color.set(col).multiplyScalar(1.18); T.balls.forEach((b) => { b.visible = sc > 0; b.scale.setScalar(b.userData.s * sc); });
  const bl = W.bluete && d >= jt(W.bluete[0], 's') && d <= jt(W.bluete[1], 's'); T.blosI.visible = !!bl; if (bl) placeBlos(T);
};
const waldBau = (T, t, H) => {
  while (T.g.children.length) T.g.remove(T.g.children[0]); if (T.geos) T.geos.forEach((g) => g.dispose()); if (T.blosI) T.blosI.dispose();
  Object.assign(T, { balls: [], fruits: [], ws: [], geos: [], segs: [], wunden: null }); waldMat(T, t.k); waldKoerper(T, t, H);
  if (t.y != null && st.year - t.y < 3) { const p = stick(lam(OBSTK.pfahl), new THREE.Vector3(0.12, 0, 0.04), UP, 1.3, 0.02); T.g.add(p); T.segs.push([0.12, 0, 0.04, 0.12, 1.3, 0.04, 0.02, 0.02, 'p']); }
  T.blosI = new THREE.InstancedMesh(blosGeo, T.blosM, Math.max(1, T.balls.reduce((n, b) => n + b.userData.blos.length, 0))); T.blosI.count = 0; T.blosI.visible = false; T.blosI.frustumCulled = false; T.g.add(T.blosI);
};
const waldZeigen = (d) => waldListe().flatMap((t) => {
  const T = TREES3[t.id] || baumTraeger(t), H = waldGeo(t, d).H, key = [t.k, Math.round(H * 20), st.year - t.y < 3].join(); T.t = t; T.g.position.set(t.x, terraceY(t.x, t.z), t.z);
  if (key !== T.key) { waldBau(T, t, H); T.key = key; } waldLook(T, t.k, d);
  return waldKugeln(d).filter((q) => q[0] === t.x && q[1] === t.z).map(([x, z, cy, r]) => ({ x, z, cy, r, H, T }));
});
// Modell für das Auswahlfenster
const waldModell = (k) => { const m = () => new THREE.MeshPhongMaterial({ flatShading: true, shininess: 0, specular: SZC.ohneGlanz }), T = { g: new THREE.Group(), barkM: lam(OBSTK.rinde), wsM: lam(OBSTK.rinde), crownM: m(), lightM: m(), blosM: lam(OBSTK.rinde) }; waldBau(T, { id: 'W5', k }, 6); waldLook(T, k, 200); T.g.scale.setScalar(0.2); return T.g; };
