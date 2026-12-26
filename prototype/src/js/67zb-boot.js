// ---------- Das Boot unterwegs (Kanal, 59e-kanal.js): Schlamm schöpfen, zum Markt fahren, Besuch im Boot; dazu der Schlammplatz am Ufer ----------
// Das Boot liegt vor dem Ufer und fährt in den Kanal zwischen den ersten beiden Streifen. Die Figur steht darin: FIG.x/z folgen dem Boot, solange KANU.st gilt.
const KANU = { st: '', t0: 0, ms: 0, act: null, u: 0, voll: 0 };
const kanuPlatz = () => { const o = kanuOrt(), z = kanalPlan().u; return { x: o[0], z: z - 0.4, look: { x: o[0], z: z + 0.6 } }; }; // hier steigt man ein
// Lage auf der Strecke u in Metern: erst dreht es in den Kanal, dann gleitet es hinaus. Ganz draußen (kanuEnde) ist es außer Sicht
const kanuLage = (u) => { const o = kanuOrt(), k = Math.min(1, u / 2.4), s = k * k * (3 - 2 * k), a = s * Math.PI / 2; return { x: o[0] - 0.75 * Math.sin(Math.PI * s) * (1 - s), z: o[2] + (u <= 2.4 ? 1.95 * Math.sin(a) * s : 1.95 + u - 2.4), a: -a, y: o[1] }; };
const kanuEnde = () => LAWN.z + LAWN.d / 2 - kanuOrt()[2] - 1.95 + 2.4 - 1.5;
const kanuSetz = (u) => { const p = kanuLage(u); KANU.u = u; kanuG.position.set(p.x, p.y, p.z); kanuG.rotation.y = p.a; const e = kanuEnde(); kanuG.visible = u < e + 0.4; const k = Math.max(0.01, Math.min(1, (e + 0.4 - u) / 0.4)); kanuG.scale.setScalar(k); return p; };
const kanuFrei = () => !KANU.st && !!KAN && st.speed < 1 && isCozy() && st.lvl === 'garden' && !REDUCE;
// art 'schoepf' (in den Kanal und zurück) oder 'markt' (hinaus und zurück); danach() kommt, wenn das Boot wieder am Ufer liegt
const kanuFahrt = (art, satz, danach) => {
  if (!kanuFrei()) { if (danach) danach(); return false; } const p = kanuPlatz(), ms = art === 'markt' ? 13000 : 11000;
  figDo(p, 'kneel', satz, null, art); if (!FIG.queue) { if (danach) danach(); return false; }
  Object.assign(FIG.queue, { ms, tun: (t) => { Object.assign(KANU, { st: art, t0: t, ms, act: FIG.act, danach }); } }); return true;
};
const kanuHalt = () => { if (!KANU.st) return; const p = kanuPlatz(), f = KANU.danach; KANU.st = ''; KANU.danach = null; if (FIG.act === KANU.act) FIG.act = null; FIG.tief = 0; FIG.weg = false; FIG.x = p.x; FIG.z = p.z; FIG.look = p.look; KANU.u = 0; kanuSetz(0); if (f) f(); };
const KANUSTELL = { schoepf: 4.6 }; // so weit draußen wird geschöpft
const kanuTick = (t) => {
  if (!KAN) return; schlammTick(); stegTick(t); besuchTick(t);
  if (!KANU.st) { const o = kanuOrt(); kanuG.position.set(o[0], o[1] + (REDUCE ? 0 : 0.012 * Math.sin(t / 900)), o[2]); kanuG.rotation.set(0, 0, REDUCE ? 0 : 0.012 * Math.sin(t / 1300)); kanuG.scale.setScalar(1); kanuG.visible = true; return; }
  if (FIG.act !== KANU.act || t > KANU.act.until - 60 || st.speed >= 1 || st.lvl !== 'garden') { const p = FIG.path, q = FIG.queue; kanuHalt(); if (q || p.length) FIG.queue = q; return; } // fertig, oder ein Auftrag geht vor
  const e = (t - KANU.t0) / KANU.ms, w = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); }, L = KANU.st === 'markt' ? kanuEnde() + 0.4 : KANUSTELL.schoepf, h = KANU.st === 'markt' ? [0.4, 0.55] : [0.28, 0.74];
  const u = e < h[0] ? L * w(e / h[0]) : e < h[1] ? L : L * w((1 - e) / (1 - h[1])), da = e >= h[0] && e < h[1], p = kanuSetz(u); FIG.x = p.x; FIG.z = p.z; FIG.tief = 0.13 + p.y; FIG.weg = !kanuG.visible || kanuG.scale.x < 0.6;
  KANU.act.pose = 'rake'; const v = Math.floor((t - KANU.t0) / 1700); if (da && KANU.st === 'schoepf' && v !== KANU.v) { KANU.v = v; popFx(FIG.x, FIG.z, drop); }
};
// ---- Schlammplatz am Ufer: flache Grube mit geflochtenem Rand, der Hügel wächst mit dem Vorrat ----
const schlammG = new THREE.Group(); scene.add(schlammG); let schlammK = '';
const schlammTick = () => {
  const an = schlammAn() && !st.roots, n = an ? Math.round(5 * heapLeft(st.day) / REG.schlamm.max) : 0, key = an ? [GARD.heap.x, GARD.heap.z, n].join() : ''; if (key === schlammK) return; schlammK = key; teileWeg(schlammG); if (!an) return;
  const T = bauTeile(schlammG), x = GARD.heap.x, z = GARD.heap.z, ru = KANF.ruten.map(kf); T.rund(0.56, 0.56, 0.03, 18, TOPF.dunkelholz, x, 0.012, z);
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, b = a + Math.PI / 14; T.rund(0.03, 0.035, 0.3, 6, kf(KANF.pfahl), x + 0.58 * Math.cos(a), 0.14, z + 0.58 * Math.sin(a)); for (let k = 0; k < 2; k++) T.kasten(0.27, 0.085, 0.035, ru[(i + k) % ru.length], x + 0.575 * Math.cos(b), 0.06 + k * 0.09, z + 0.575 * Math.sin(b), 0, -b - Math.PI / 2, 0); }
  if (n) T.geo(new THREE.SphereGeometry(1, 14, 7, 0, 6.3, 0, 1.57).scale(0.5, 0.06 + 0.055 * n, 0.5), kf(KANF.land), x, 0.03, z); T.fertig();
};
// ---- Besuch: Nachbarn kommen mit dem eigenen Boot in den zweiten Kanal, bleiben eine Weile, grüßen und fahren wieder ----
const BESUCH = { st: '', next: 15000, t0: 0, p: null, tex: {}, G: null, m: null };
const besuchX = () => { const S = kanalPlan().streifen; return S.length > 2 ? (S[1].x1 + S[2].x0) / 2 : null; };
const besuchPlatz = () => { const x = KAN && BESUCH.st ? besuchX() : null; return x == null ? null : { x, z: kanalPlan().u - 0.4, look: { x, z: kanalPlan().u + 0.6 } }; }; // hier reicht man etwas ins Boot
const besuchWeg = () => { const B = BESUCH; B.st = ''; if (B.G) B.G.visible = false; if (B.m) B.m.visible = false; Object.values(B.tex).forEach((t) => t.dispose()); B.tex = {}; B.next = performance.now() + 30000 + Math.random() * 50000; };
const besuchTick = (t) => {
  const B = BESUCH, x = nbListe().length ? besuchX() : null; if (x == null) return;
  if (!B.st) {
    if (t < B.next || st.roots || eveL || !isCozy() || st.lvl !== 'garden' || (wxNow && wxNow.rain > 0.6) || REDUCE) return;
    const L = nbListe().filter(nbDa), w = nbWunsch(), q = w && L.includes(w.q) ? w.q : L[Math.floor(Math.random() * L.length)]; if (!q) { B.next = t + 20000; return; }
    if (!B.G) { B.G = new THREE.Group(); scene.add(B.G); kanuBau(B.G, 1); B.m = mkFlat(1, 1); } B.p = { nb: q, m: B.m, tex: B.tex, ch: Object.assign({}, nbChr(q)), tool: 'stake' }; B.st = 'da'; B.t0 = t; B.gruss = false; B.ms = w && w.q === q ? 42000 : 26000;
  }
  const e = t - B.t0, S = kanalPlan().streifen[1], z1 = S.z1 + 0.6, z0 = S.z0 + 2.3, hin = 7000, w = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); }, k = e < hin ? w(e / hin) : e < B.ms - hin ? 1 : w((B.ms - e) / hin);
  if (e > B.ms || st.roots) { besuchWeg(); return; } const z = z1 + (z0 - z1) * k, g = Math.min(1, k * 8 + 0.02), y = -KANT - 0.06 + 0.012 * Math.sin(t / 870); B.G.visible = true; B.G.position.set(x, y, z); B.G.rotation.y = Math.PI / 2; B.G.scale.setScalar(g);
  const faehrt = k < 1, tx = passantTex(B.p, faehrt ? 'rake' : 'idle', Math.floor(t / (faehrt ? 420 : 520)) % (faehrt ? 4 : 2), 'q'), h = CHRH * (B.p.nb.klein ? 0.78 : 0.98) * g; B.m.userData.w = h * CW / CH; B.m.userData.h = h; B.m.userData.face = 1; showFlat(B.m, x, y + 0.13, z + 0.25, tx); B.m.visible = g > 0.5;
  if (!faehrt && !B.gruss) { B.gruss = true; const u = nbWunsch(); ruf(B.m, wahl(u && u.q === B.p.nb ? B.p.nb.say.wunsch : B.p.nb.say.gruss)); }
};
