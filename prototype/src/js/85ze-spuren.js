// ---------- Spuren im Schnee (E49, L3): wer heute hier ging und wer nachts da war ----------
// Nur ein Bild. Die Figur, der eigene Hund und die eigene Katze hinterlassen Spuren, wo sie gehen; was nachts da war, ist schon am Morgen zu sehen.
// Kommt neuer Schnee, sind alle alten Spuren zugedeckt. Taut es, verschwinden sie mit dem Schnee.
// Arten: s Schrittlänge, q Abstand zur Mitte, g Größe (m), n Name, form: Ovale eines Abdrucks [x, z, rx, rz] im Feld −1 bis 1, vorn ist −z
const PFOTE = [[0, 0.3, 0.42, 0.36], [-0.52, -0.2, 0.17, 0.26], [-0.19, -0.5, 0.17, 0.27], [0.19, -0.5, 0.17, 0.27], [0.52, -0.2, 0.17, 0.26]];
const SPURART = {
  figur: { s: 0.19, q: 0.05, g: 0.15, form: [[0, -0.32, 0.34, 0.5], [0, 0.55, 0.28, 0.32]] },
  hund: { s: 0.15, q: 0.04, g: 0.085, form: PFOTE },
  katze: { s: 0.12, q: 0.012, g: 0.062, form: PFOTE, n: 'eine Katze' },
  vogel: { s: 0.075, q: 0.02, g: 0.06, form: [[0, -0.35, 0.09, 0.5], [-0.36, -0.28, 0.08, 0.44, 0.62], [0.36, -0.28, 0.08, 0.44, -0.62], [0, 0.45, 0.08, 0.38]], n: 'ein Vogel' },
  kaninchen: { s: 0.34, q: 0, g: 0.16, form: [[-0.42, -0.45, 0.17, 0.42], [0.42, -0.45, 0.17, 0.42], [-0.06, 0.28, 0.13, 0.2], [0.08, 0.72, 0.13, 0.2]], n: 'ein Kaninchen' },
  cinghiale: { s: 0.2, q: 0.05, g: 0.1, form: [[-0.25, -0.15, 0.2, 0.62], [0.25, -0.15, 0.2, 0.62], [-0.4, 0.75, 0.12, 0.16], [0.4, 0.75, 0.12, 0.16]], n: 'ein Wildschwein' },
  saru: { s: 0.2, q: 0.05, g: 0.1, form: [[0, 0.3, 0.3, 0.46], [-0.42, -0.35, 0.1, 0.34], [-0.15, -0.55, 0.1, 0.34], [0.15, -0.55, 0.1, 0.34], [0.44, -0.1, 0.1, 0.3]], n: 'ein Makake' },
  maus: { s: 0.1, q: 0, g: 0.05, form: [[-0.4, -0.4, 0.2, 0.28], [0.4, -0.4, 0.2, 0.28], [-0.15, 0.3, 0.15, 0.2], [0.15, 0.3, 0.15, 0.2], [0, 0.85, 0.05, 0.5]], n: 'eine Maus' }
};
SPURART.waschbaer = Object.assign({}, SPURART.saru, { g: 0.085, n: 'ein Waschbär' }); SPURART.hoernchen = Object.assign({}, SPURART.kaninchen, { s: 0.28, g: 0.09, n: 'ein Hörnchen' });
const SPURMAX = 260, spurG = new THREE.Group(); spurG.visible = false; scene.add(spurG);
const SPUR = { A: {}, tag: -1, letzt: {}, nacht: null, d: new THREE.Object3D() };
const spurNetz = (k) => {
  if (SPUR.A[k]) return SPUR.A[k]; const A = SPURART[k], G = new THREE.PlaneGeometry(1, 1); G.rotateX(-Math.PI / 2);
  const T = spriteTex(64, 64, (g) => { g.fillStyle = '#fff'; A.form.forEach(([x, z, a, b, r]) => { g.beginPath(); g.ellipse(32 + x * 30, 32 + z * 30, a * 30, b * 30, r || 0, 0, 7); g.fill(); }); });
  const m = new THREE.InstancedMesh(G, new THREE.MeshBasicMaterial({ map: T, color: TOPF.schieferblau, transparent: true, opacity: 0.55, depthWrite: false }), SPURMAX); m.count = 0; m.frustumCulled = false; m.renderOrder = 2; m.userData.i = 0; spurG.add(m); return (SPUR.A[k] = m);
};
const spurBoden = (x, z) => { const b = BEDS.find((q) => Math.abs(q.x - x) < q.w / 2 && Math.abs(q.z - z) < q.d / 2); return (b ? b.h + 0.02 : terraceY(x, z) + 0.032); };
// Ein Abdruck; w: Laufrichtung (Bogenmaß, 0 = nach −z). Ist die Liste voll, verweht der älteste
const spurSetz = (k, x, z, w, seite) => {
  const A = SPURART[k], m = spurNetz(k), o = SPUR.d, i = m.userData.i++ % SPURMAX; o.position.set(x + Math.cos(w) * A.q * seite, spurBoden(x, z), z - Math.sin(w) * A.q * seite); o.rotation.set(0, w, 0); o.scale.set(A.g, 1, A.g); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.count = Math.min(SPURMAX, Math.max(m.count, i + 1)); m.instanceMatrix.needsUpdate = true;
};
const spurWeg = () => { Object.values(SPUR.A).forEach((m) => { m.count = 0; m.userData.i = 0; }); SPUR.letzt = {}; SPUR.nacht = null; };
// Jemand geht gerade: alle s Meter ein Abdruck
const spurGeht = (wer, k, x, z) => {
  const l = SPUR.letzt[wer]; if (!l) { SPUR.letzt[wer] = { x, z, n: 0 }; return; } const a = Math.hypot(x - l.x, z - l.z); if (a < SPURART[k].s) return;
  if (a < 1.2) spurSetz(k, x, z, Math.atan2(l.x - x, l.z - z), l.n % 2 ? 1 : -1); SPUR.letzt[wer] = { x, z, n: l.n + 1 };
};
// Eine ganze Fährte entlang der Punkte
const spurZug = (k, P) => { let n = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), w = Math.atan2(ax - bx, az - bz); for (let s = 0; s < l; s += SPURART[k].s) spurSetz(k, ax + (bx - ax) * s / l, az + (bz - az) * s / l, w, n++ % 2 ? 1 : -1); } return n; };
// Wer war nachts da? Der wilde Gast, der laut Rechnung kam; sonst ab und zu eine Katze aus der Nachbarschaft, ein Vogel oder der wilde Gast auf der Durchreise
const nachtGast = (d) => {
  const z = (st.year * 131 + d * 47) % 100, W = REG.wild && SPURART[REG.wild.k] ? REG.wild.k : null, v = SIM && SIM.boar ? SIM.boar.find((q) => q.d === d && !q.ab) : null, zaun = GARD.zaun && (GARD.zaun.y < st.year || GARD.zaun.d <= d);
  if (v && W && v.dig && v.dig[0] && cells[v.dig[0].k]) { const c = cells[v.dig[0].k]; return { k: W, x: c.x, z: c.z, was: 'und war an ' + beetN(c.b) }; }
  const b = BEDS.length ? BEDS[(d * 7) % BEDS.length] : null, am = b ? { x: b.x, z: b.z + b.d / 2 + 0.2, was: 'und hat bei ' + beetN(b) + ' geschnuppert' } : { x: LAWN.x, z: LAWN.z, was: 'und ist wieder gegangen' };
  if (z < 28 && W && !zaun) return Object.assign({ k: W }, am); if (z < 55 && CATS.length) return Object.assign({ k: 'katze' }, am);
  if (z < 80) return Object.assign({ k: 'vogel' }, am, { was: 'und hat nach Körnern gesucht' }); return null;
};
const spurNacht = (d) => {
  const N = nachtGast(d); if (!N) return; buildGrid(); const L = LAWN, s = d % 2 ? 1 : -1, von = nearestFree(L.x + s * (L.w / 2 - 0.1), L.z + L.d / 2 - 0.15), zu = nearestFree(N.x, N.z), raus = nearestFree(L.x - s * (L.w / 2 - 0.1), L.z + L.d * 0.2);
  const A = von >= 0 && zu >= 0 ? astar(von, zu) : null, B = zu >= 0 && raus >= 0 ? astar(zu, raus) : null; if (!A || A.length < 2) return; spurZug(N.k, A); if (B) spurZug(N.k, B); const m = A[Math.floor(A.length * 0.6)];
  SPUR.nacht = { k: N.k, x: m[0], z: m[1], t: 'Heute Nacht war ' + SPURART[N.k].n + ' hier ' + N.was + '.' };
};
const spurTick = () => {
  const d = Math.floor(st.day), tag = tagNr(st.year, d), liegt = !st.roots && wxNow.cover > 0.12 && !GEL.innen; spurG.visible = liegt;
  if (!liegt) { if (SPUR.tag !== -1 && wxNow.cover <= 0.12) { spurWeg(); SPUR.tag = -1; } return; }
  if (SPUR.tag !== tag) { if (wxNow.snow || SPUR.tag === -1 || tag - SPUR.tag > 1 || tag < SPUR.tag) spurWeg(); SPUR.nacht = null; SPUR.tag = tag; if (!wxNow.snow) spurNacht(d); }
  if (wxNow.snow) return; // es schneit: Spuren sind gleich wieder zu
  if (chr.visible && !FIG.climb && !FIG.seat) spurGeht('figur', 'figur', FIG.x, FIG.z); if (DOG.m.visible) spurGeht('hund', 'hund', DOG.x, DOG.z); if (CAT.m.visible && CAT.y < 0.1) spurGeht('katze', 'katze', CAT.x, CAT.z);
};
// Antippen: wer war das?
const spurHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.7), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(spurHit); spurHit.visible = false;
OBJX.push({ k: 'spur', mesh: () => { const N = SPUR.nacht; spurHit.visible = !!N && spurG.visible; if (!spurHit.visible) return null; spurHit.position.set(N.x, spurBoden(N.x, N.z), N.z); spurHit.updateMatrixWorld(); return spurHit; }, def: () => null, tipp: () => { if (!SPUR.nacht) return false; toast('Spuren im Schnee: ' + SPUR.nacht.t); return true; } });
