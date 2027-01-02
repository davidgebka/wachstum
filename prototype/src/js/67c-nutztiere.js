// ---------- Nutztiere: Ställe, Zäune und Bewegung ----------
// Was die Tiere bringen, rechnen 28n-nutztiere.js und die Dateien der Arten; hier wird es gezeigt. Eine Art beschreibt ihr Bild in NBILD[k]:
// stall(T, o, def) baut den Stall (vorn = +z), zeichne(g, tier, pose, f, def) malt ein Tier (128 × 112, Blick nach rechts), dazu Größe und Tempo.
const NBILD = {};
const nutzG = new THREE.Group(); scene.add(nutzG);
const NHERDE = {}; // je Art die laufenden Tiere
let nutzGK = '';
const nStallOrt = (o) => { const S = NUTZ[o.k].stall; return S ? [o.x + o.ex * (o.b / 2 - S[0] / 2), o.z + o.ez * (o.t / 2 - S[1] / 2)] : [o.x, o.z]; };
const nTor = (o) => ({ x: o.x - o.ex * o.b * 0.15, z: o.z - o.ez * (o.t / 2 + 0.42) }); // hier steht die Figur
// Zaun aus gleichen Feldern; das Tor sitzt gegenüber dem Stall
const nZaun = (T, art, b, t, tor) => {
  const F = FT, h = art === 'steck' ? 0.5 : art === 'weide' ? 0.95 : 0.85, seite = (x0, z0, x1, z1, mitTor) => {
    if (mitTor) { const t = x0 + (x1 - x0) * tor; seite(x0, z0, t - 0.32, z1); seite(t + 0.32, z0, x1, z1); return; } // das Tor bekommt eine Lücke
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / (art === 'bambus' ? 0.9 : 1.1))), P = (u) => [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u];
    const pf = art === 'draht' || art === 'weide' ? F.holz : art === 'rohr' ? F.dunkelholz : F.bronze;
    for (let i = 0; i <= n; i++) { const [x, z] = P(i / n); T.rund(0.028, 0.032, h + 0.08, 6, pf, x, h / 2, z); }
    const q = (y, r, c) => T.stab([x0, y, z0], [x1, y, z1], r, c, 4);
    if (art === 'draht') { [0.06, 0.24, 0.42, 0.6].forEach((y) => q(y, 0.007, F.schiefer)); q(h, 0.02, F.holz); for (let i = 1; i < L / 0.22; i++) { const [x, z] = P(i * 0.22 / L); T.rund(0.005, 0.005, h, 3, F.schiefer, x, h / 2, z); } }
    else if (art === 'weide') [0.3, 0.6, 0.9].forEach((y) => q(y, 0.008, F.papier));
    else if (art === 'rohr') { [0.25, 0.65].forEach((y) => q(y, 0.014, F.holz)); for (let i = 1; i < L / 0.09; i++) { const [x, z] = P(i * 0.09 / L); T.rund(0.014, 0.017, h * (0.92 + 0.12 * ((i * 7) % 5) / 5), 5, i % 3 ? F.lehm : F.stroh, x, h * 0.47, z); } }
    else { (art === 'steck' ? [0.14, 0.42] : [0.2, 0.48, 0.76]).forEach((y) => q(y, 0.016, F.ocker + '|0.85')); for (let i = 1; i < L / 0.3; i++) { const [x, z] = P(i * 0.3 / L); T.rund(0.015, 0.015, h, 6, F.ocker, x, h / 2, z); } }
  };
  const x = b / 2, z = t / 2; seite(-x, z, x, z, true); seite(-x, -z, x, -z); seite(-x, -z, -x, z); seite(x, -z, x, z);
  return { x: -x + b * tor, z, h, c: art === 'draht' || art === 'weide' ? F.holz : art === 'rohr' ? F.dunkelholz : F.bronze };
};
// Torflügel mit Angel links; auf und zu macht ihn tuerTick (60b-schuppen.js)
const nTorBau = (G, V, q) => {
  const g = new THREE.Group(), T = bauTeile(g), P = new THREE.Vector3(q.x - 0.31, 0, q.z).applyMatrix4(V), A = new THREE.Group(); A.position.copy(P); A.rotation.setFromRotationMatrix(V); g.userData.tuer = { dreh: -1.45 };
  T.kasten(0.62, q.h + 0.02, 0.035, q.c + '|1.12', 0.31, q.h / 2 + 0.02, 0); T.kasten(0.5, q.h - 0.16, 0.05, q.c + '|0.85', 0.31, q.h / 2 + 0.02, 0); T.kasten(0.05, 0.04, 0.07, FT.kohle, 0.53, q.h * 0.6, 0);
  T.fertig(); A.add(g); G.add(A); G.userData.tor = g;
};
const nutzBaue = () => {
  while (nutzG.children.length) { const c = nutzG.children[0]; nutzG.remove(c); c.children.forEach((q) => { if (q.userData.hit) q.geometry.dispose(); }); teileWeg(c); }
  const st0 = st.roots; nutzG.visible = !st0; if (st0) return;
  const eins = (o, bau) => {
    const B = NBILD[o.k], D = nutzDef(o.k), G = new THREE.Group(); G.position.set(o.x, terraceY(o.x, o.z), o.z); G.userData.nutz = o.k; nutzG.add(G);
    const T = bauTeile(G), kante = -o.ez; // Seite mit dem Tor
    if (bau) { // Baustelle: Pfosten und Bretterstapel
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.rund(0.03, 0.03, 0.7, 6, FT.holz, a * o.b / 2, 0.35, b * o.t / 2));
      const [sx, sz] = nStallOrt(o); for (let i = 0; i < 5; i++) T.kasten(0.9, 0.04, 0.12, i % 2 ? FT.holz : FT.bronze, sx - o.x, 0.03 + i * 0.042, sz - o.z + (i % 2) * 0.03, 0, 0.1 * (i % 3 - 1)); T.kasten(0.3, 0.2, 0.22, FT.terrakotta, sx - o.x - 0.2 * o.ex, 0.1, sz - o.z - 0.45 * o.ez);
      T.fertig(); return;
    }
    if (B.zaun !== null) { const V = new THREE.Matrix4().makeRotationY(kante < 0 ? Math.PI : 0); T.vor = V; const q = nZaun(T, (D && D.zaun) || B.zaun || 'draht', o.b, o.t, 0.5 - 0.15 * o.ex * kante); T.vor = null; nTorBau(G, V, q); }
    const [sx, sz] = nStallOrt(o); T.vor = new THREE.Matrix4().makeRotationY(kante < 0 ? Math.PI : 0).setPosition(sx - o.x, 0, sz - o.z); B.stall(T, o, D); if (B.klappe) { const kg = new THREE.Group(), K = bauTeile(kg, T.vor); B.klappe(K, D); K.fertig(); kg.visible = false; G.add(kg); G.userData.klappe = kg; } T.vor = null;
    T.fertig(); if (B.extra) B.extra(G, o, D);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(o.b, o.t), nutzHitM); hit.rotation.x = -Math.PI / 2; hit.position.y = 0.012; hit.userData.hit = 1; G.add(hit); // Tipp ins Gehege
  };
  nutzAlle().forEach((o) => eins(o)); const b = nutzBau(); if (b) eins(b, true);
  BEDS.forEach((b) => { if (!b.schutz) return; const G = new THREE.Group(); G.position.set(b.x, b.y0, b.z); nutzG.add(G); const T = bauTeile(G), x = b.w / 2 + 0.05, z = b.d / 2 + 0.05, h = b.hh + 0.42; // Hühnerzaun am Beet: Haselstecken mit Draht
    [[-x, z, x, z], [-x, -z, x, -z], [-x, -z, -x, z], [x, -z, x, z]].forEach(([x0, z0, x1, z1]) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.6)); for (let i = 0; i <= n; i++) T.rund(0.013, 0.015, h, 5, FT.holz, x0 + (x1 - x0) * i / n, h / 2, z0 + (z1 - z0) * i / n); [0.1, 0.24, 0.38].forEach((y) => T.stab([x0, b.hh + y, z0], [x1, b.hh + y, z1], 0.006, FT.schiefer, 3)); }); T.fertig(); });
};
const nutzKey = () => JSON.stringify([GARD.nutz ? GARD.nutz.map((o) => [o.k, o.x, o.z, o.b, o.t, o.ex, o.ez, NBILD[o.k].key ? NBILD[o.k].key(o) : 0]) : 0, nutzBau(), st.roots, BEDS.map((b) => (b.schutz ? [b.x, b.z, b.w, b.d, b.h] : 0)), REGK]);

// ---- Tiere ----
const NTEX = {};
const nutzTex = (k, f, pose, i) => { const key = k + f + pose + i; return NTEX[key] || (NTEX[key] = hiTex(128, 112, (g) => { NBILD[k].zeichne(g, f, pose, i, nutzDef(k)); PSC.tafel(g.canvas, g.getTransform().a); })); };
const nHell = (c, t) => STYLE.mische(c, FT.papier, t), nDunkel = (c, t) => STYLE.mische(c, FT.tinte, t);
const nutzHerde = (o) => {
  const B = NBILD[o.k], H = NHERDE[o.k] || (NHERDE[o.k] = { t: [], wo: '' });
  const n = B.zeichne ? o.tiere.length : 0;
  while (H.t.length < n) { const i = H.t.length, m = mkFlat(B.w, B.h); m.userData.nutz = o.k; H.t.push({ m, x: 0, z: 0, neu: true, path: [], walk: 0, st: 'steh', t0: 0, next: 0, i }); }
  H.t.forEach((P, i) => { if (i >= n) P.m.visible = false; }); return H;
};
// freier Punkt im Gehege, nicht im Stall
const nHofPunkt = (o) => { const S = NUTZ[o.k].stall || [0, 0], [sx, sz] = nStallOrt(o); for (let q = 0; q < 12; q++) { const x = o.x + (frnd() - 0.5) * (o.b - 0.5), z = o.z + (frnd() - 0.5) * (o.t - 0.5); if (Math.abs(x - sx) > S[0] / 2 + 0.16 || Math.abs(z - sz) > S[1] / 2 + 0.16) return [x, z]; } return [o.x - o.ex * o.b * 0.25, o.z - o.ez * o.t * 0.25]; };
const nLauf = (P, dt, sp) => {
  if (P.path && P.path.length && typeof tierWinkel === 'function') P.ang = tierWinkel(P.path[0][0] - P.x, P.path[0][1] - P.z).angle;
  return pcatStep(P, dt, sp);
};
const nGehPose = (P) => 'geh' + (P.ang && P.ang !== 's' ? '_' + P.ang : '');
// Weg nach draußen und zurück führt durch das Tor
const nGeh = (o, P, x, z) => {
  const drin = (a, b) => Math.abs(a - o.x) < o.b / 2 && Math.abs(b - o.z) < o.t / 2, T = nTor(o), innen = [T.x, o.z - o.ez * (o.t / 2 - 0.2)], a = drin(P.x, P.z), b = drin(x, z);
  if (a && b) { P.path = [[x, z]]; return; }
  buildGrid(); const weg = (x0, z0, x1, z1) => { const p = astar(nearestFree(x0, z0), nearestFree(x1, z1)); return p ? p.slice(1) : []; };
  P.path = a ? [innen, [T.x, T.z]].concat(weg(T.x, T.z, x, z)) : b ? weg(P.x, P.z, T.x, T.z).concat([innen, [x, z]]) : weg(P.x, P.z, x, z);
};
// Hühner, Puten und Kaninchen: Wechselt der Ort (Hof, frei, Stall), sehen sich alle um; in den Stall gehen sie selbst
const nOrt = (o, H, wo, t, heim, schnell, takt = 350) => { if (H.wo === wo) return; H.wo = wo; H.t.forEach((P, i) => { P.next = t + i * takt; if (P.st === 'ruh') P.st = 'steh'; if (heim && !P.neu && !schnell && P.m.visible) nGeh(o, P, ...nStallOrt(o)); }); };
const nNeu = (o, P, i, next) => { P.neu = false; [P.x, P.z] = nHofPunkt(o); P.path = []; P.st = 'steh'; P.next = next; P.m.userData.face = i % 2 ? 1 : -1; };
const animNutz = (t, dt) => {
  const key = nutzKey(); if (key !== nutzGK) { nutzGK = key; nutzBaue(); Object.values(NHERDE).forEach((H) => H.t.forEach((P) => { P.neu = true; })); }
  Object.keys(NHERDE).forEach((k) => { if (!nutzVon(k) || st.roots) NHERDE[k].t.forEach((P) => { P.m.visible = false; }); });
  if (st.roots || !SIM || !SIM.nutz) return;
  nutzAlle().forEach((o) => { const B = NBILD[o.k]; if (B.zeichne) { const H = nutzHerde(o); B.anim(o, H, t, dt, st.speed >= 0.9 || !!czSkip); } if (B.tick) B.tick(o, t, dt); });
};
// Tore: offen, wenn jemand hindurchgeht oder Tiere draußen unterwegs sind; die Klappe am Stall schließt, wenn abends alle drin sind
const nutzTore = (zu, nah) => nutzG.children.forEach((G) => {
  const k = G.userData.nutz, o = k && nutzVon(k); if (!o) return; const T = nTor(o), L = NHERDE[k] ? NHERDE[k].t.filter((P) => P.m.visible) : [];
  if (G.userData.tor) zu('n' + k, [G.userData.tor], nah(T.x, T.z, 0.9) || L.some((P) => Math.hypot(P.x - T.x, P.z - T.z) < 0.7 || (!eveOn && (Math.abs(P.x - o.x) > o.b / 2 || Math.abs(P.z - o.z) > o.t / 2))) ? 1 : 0);
  if (G.userData.klappe) G.userData.klappe.visible = eveOn && !L.length;
});
// Tier streicheln: Figur geht hin, Herz über dem Tier
const nutzStreicheln = (k, i) => {
  const o = nutzVon(k), H = NHERDE[k], P = H && H.t[i], a = o && o.tiere && o.tiere[i]; if (!P || !a) return;
  if (isCozy() && chr.visible) { const drin = Math.abs(P.x - o.x) < o.b / 2 + 0.1 && Math.abs(P.z - o.z) < o.t / 2 + 0.1, T = drin ? nTor(o) : { x: P.x + 0.4, z: P.z + 0.25 }; walkTo(T.x, T.z); FIG.look = { x: P.x, z: P.z }; FIG.queue = { pose: 'kneel', line: sayV('nt_streicheln', a.n), fx: heartSm }; }
  P.path = []; P.st = 'froh'; P.t0 = performance.now(); P.heartT = 0; nutzLaut(k);
};
// kurze Laute, mit den Umgebungsgeräuschen an- und ausgeschaltet
const nutzLaut = (k) => {
  if (!st.sound || !AC || !AMB) return; const L = NBILD[k].laut; if (L) tonFolge(L);
};
const tonFolge = (L) => {
  let t = AC.currentTime + 0.02;
  L.forEach(([f0, f1, len, typ, v]) => { const os = AC.createOscillator(), g = AC.createGain(), bp = AC.createBiquadFilter(); os.type = typ || 'sawtooth'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + len); bp.type = 'bandpass'; bp.frequency.value = Math.max(f0, f1) * 1.6; bp.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * (v || 1), t + len * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + len); os.connect(bp); bp.connect(g); g.connect(AMB); os.start(t); os.stop(t + len + 0.02); t += len + 0.05; });
};
