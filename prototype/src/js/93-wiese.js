// ---------- Wiese: Gras wächst über die Saison, die Figur mäht und tritt Trampelpfade ----------
// Reine Darstellung im Cozy-Modus: die Simulation der Beete kennt die Wiese nicht.
// Raster 0,2 m. Je Zelle: Tag des letzten Mähens (fortlaufend über die Jahre) und Abnutzung 0..1.
const SZWC = STYLE.g('szene'); // Farben der Szene im Stil-Paket (00d-stil-bauten.js)
const MEAD = { s: 0.2, nx: 0, nz: 0, x0: 0, z0: 0, ok: null, cut: null, wear: null, key: '', n: 0, mesh: null, fl: null, ov: null, ovC: null, ovT: null, dirty: true, ovDirty: true, lastD: -1, chk: 0, jit: null };
// Wachstum je Tag: im Winter nichts, im Mai und Juni am meisten
const GROWC = {}; // je Standort und Kalender gemerkt
// Wildkräuter am Mittelmeer (Regionsfeld wiese): treiben von Februar bis Anfang Juni, vertrocknen im Sommer und kommen mit dem Herbstregen etwas nach
const kraut = () => REG.wiese === 'kraeuter';
const KRAUT = { bluete: [75, 165], stroh: [165, 285], dicht: 0.5 }; // Blüte, dürre Zeit (Tag im Jahr), Anteil der bewachsenen Stellen
const krautKurve = (() => { let c = null; return () => { if (c) return c; c = new Float32Array(368); const b = (d, a, e) => (d > a && d < e ? Math.pow(Math.sin(Math.PI * (d - a) / (e - a)), 1.2) : 0); for (let d = 1; d <= 367; d++) c[d] = c[d - 1] + b(d, 30, 160) + 0.35 * b(d, 270, 345); return c; }; })();
const growCurve = () => { if (kraut()) return krautKurve(); const S = SEAS(); if (GROWC.S === S) return GROWC.c; const c = new Float32Array(368), v0 = S.rasenWachsVon, v1 = S.rasenWachsEnde; for (let d = 1; d <= 367; d++) { const u = (d - v0) / (v1 - v0), r = u > 0 && u < 1 ? Math.pow(Math.sin(Math.PI * u), 1.2) * (d < S.rasenWachsMitte ? 1.15 : 0.9) : 0; c[d] = c[d - 1] + r; } GROWC.S = S; GROWC.c = c; return c; };
const growSince = (a, b) => { // Wachstum zwischen zwei fortlaufenden Tagen
  if (b <= a) return 0; const ya = Math.floor(a / 366), yb = Math.floor(b / 366), da = Math.min(366, a - ya * 366), db = Math.min(366, b - yb * 366);
  const GROW = growCurve(), at = (d) => { const i = Math.floor(d); return GROW[i] + (GROW[i + 1] - GROW[i]) * (d - i); };
  return ya === yb ? at(db) - at(da) : GROW[366] - at(da) + (yb - ya - 1) * GROW[366] + at(db);
};
const grassH = (i, now) => 1 - Math.exp(-growSince(MEAD.cut[i], now) / 22); // 0 frisch gemäht, gegen 1 hohe Wiese
const inLawn = (x, z, m) => { const hw = LAWN.w / 2 - m, hd = LAWN.d / 2 - m, r = Math.max(0, LAWN.r - m), dx = Math.abs(x - LAWN.x), dz = Math.abs(z - LAWN.z); if (dx > hw || dz > hd || imWasser(x, z, Math.max(0, m))) return false; if (dx > hw - r && dz > hd - r) return Math.hypot(dx - (hw - r), dz - (hd - r)) <= r; return true; };
const onPath = (x, z) => !!wegAn(x, z) || hofWegIn(x, z, 0.05, 0.05) || PATHR.some((p) => { const a = -p.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - p.x, dz = z - p.z, u = dx * c + dz * s, v = -dx * s + dz * c; return Math.abs(u) < p.w / 2 + 0.05 && Math.abs(v) < p.d / 2 + 0.05; });
// Grashalm-Büschel: drei schmale Halme über Kreuz
const tuftGeo = (() => { // fünf schmale Halme, nach außen geneigt; Normalen nach oben, damit sie wie der Rasen beleuchtet werden; Spitzen heller
  const pos = [], col = [], nrm = []; for (let q = 0; q < 5; q++) { const a = q * 2.4, c = Math.cos(a), s = Math.sin(a), ox = 0.22 * c, oz = 0.22 * s, w = 0.09, lx = 0.35 * c + 0.1, lz = 0.35 * s;
    const A = [ox - w * s, 0, oz + w * c], B = [ox + w * s, 0, oz - w * c], T = [ox + lx, 0.75 + 0.25 * (q % 2), oz + lz]; pos.push(...A, ...B, ...T, ...B, ...A, ...T); col.push(0.78, 0.78, 0.78, 0.78, 0.78, 0.78, 1, 1, 1, 0.78, 0.78, 0.78, 0.78, 0.78, 0.78, 1, 1, 1); for (let k = 0; k < 6; k++) nrm.push(0, 1, 0); } // beide Seiten mit Normale nach oben
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; })();
const tuftMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const flowGeo = new THREE.OctahedronGeometry(0.018, 0), flowMat = new THREE.MeshLambertMaterial({});
const FLC = [SZWC.blumeWeiss, SZWC.blumeGelb, SZWC.blumeLila, SZWC.blumeRosa, SZWC.blumeWeiss];
const KFLC = ['papier', 'ocker', 'terrakotta', 'meer', 'ocker'].map((n) => STYLE.topf[n]); // Kamille, Wucherblume, Mohn, Natternkopf
// Regionen ohne Rasen und ohne Wildkräuter (REG.can.lawn: false, kein Feld wiese): keine Wiese, kein Mähen, kein Schnittgut
const hasLawn = () => regCan('lawn') || kraut();
const WTXT = () => (kraut() ? { tun: 'Wildkräuter sicheln', kurz: 'Sicheln', info: 'Nach der Blüte: Mulch für Beete und Kompost', fertig: 'Wildkräuter gesichelt.', hoch: 'Die Kräuter sind verblüht.', wahl: 'Sicheln oder als Samen für nächstes Jahr stehen lassen', gut: 'Kräuterschnitt', wo: 'im Boden', nach: 'Gesichelt' } : { tun: 'Rasen mähen', kurz: 'Mähen', info: 'Frischer Schnitt für Wiese und Kompost', fertig: 'Rasen gemäht.', hoch: 'Die Wiese ist hoch.', wahl: 'Mähen oder als Blumenwiese stehen lassen', gut: 'Grasschnitt', wo: 'im Rasen', nach: 'Gemäht' });
// wächst hier etwas? Kräuter stehen lückig in Flecken; in Japan bleiben Veranda, Trittsteine, Bach und Brücke frei
// Kein Gras auf Veranda, Treppe und Brücke und im Bach; auf der Terrasse schon
const wieseOk = (x, z, j) => !imBach(x, z, 0.1) && !(terraceY(x, z) > 0 && !(GEL.terrasse && z <= nordKante())) && !aufTreppe(x, z) && (!kraut() || (0.5 + 0.28 * Math.sin(x * 1.9 + 0.7) * Math.sin(z * 2.3) + (j - 0.5) * 0.7 > 1 - KRAUT.dicht && !gelSperre(x, z, gelKey())));
TRITTM = MEAD;
const meadowBuild = () => {
  if (!hasLawn()) return;
  buildGrid(); const bl = blockers(), bd = bareDiscs(Math.floor(st.day)), key = JSON.stringify([LAWN.w, LAWN.d, LAWN.z, bl, PATHR, GARD.wege, GARD.wildnis, bd, gelKey()]); if (key === MEAD.key && MEAD.mesh) return; MEAD.key = key;
  const s = MEAD.s; MEAD.x0 = LAWN.x - LAWN.w / 2 + s / 2; MEAD.z0 = LAWN.z - LAWN.d / 2 + s / 2; MEAD.nx = Math.max(1, Math.floor(LAWN.w / s)); MEAD.nz = Math.max(1, Math.floor(LAWN.d / s));
  const N = MEAD.nx * MEAD.nz; MEAD.ok = new Uint8Array(N); MEAD.cut = new Float64Array(N); MEAD.wear = new Float32Array(N); const altV = MEAD.alt && MEAD.altO && st.meadow && st.meadow === MEAD.altS ? [MEAD.alt, ...MEAD.altO] : null; MEAD.alt = new Float32Array(N); MEAD.altO = [MEAD.x0, MEAD.z0, MEAD.nx, MEAD.nz]; MEAD.jit = new Float32Array(N * 4); MEAD.y = new Float32Array(N);
  let r = 11; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let j = 0; j < MEAD.nz; j++) for (let i = 0; i < MEAD.nx; i++) {
    const q = j * MEAD.nx + i, x = MEAD.x0 + i * s, z = MEAD.z0 + j * s; for (let k = 0; k < 4; k++) MEAD.jit[q * 4 + k] = rnd();
    MEAD.y[q] = terraceY(x, z);
    MEAD.ok[q] = inLawn(x, z, 0.08) && wieseOk(x, z, MEAD.jit[q * 4]) && !onPath(x, z) && !wildAn(x, z) && !bl.some(([t, bx, bz, a, b]) => (t === 'r' ? Math.abs(x - bx) < a - 0.06 && Math.abs(z - bz) < b - 0.06 : Math.hypot(x - bx, z - bz) < a)) && !bd.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r) ? 1 : 0;
  }
  // gespeicherten Stand übernehmen, sonst: vor gut einer Woche zuletzt gemäht, mit etwas Streuung
  const now = absDay(), sv = st.meadow; let got = false;
  if (sv && sv.n === N) { const c = sv.c.split('.'), w = sv.w; if (c.length === N && w.length === N) { for (let q = 0; q < N; q++) { const v = parseInt(c[q], 36), u = parseInt(w[q], 36); MEAD.cut[q] = Number.isFinite(v) ? Math.min(now, sv.a + v / 10) : now - 9; MEAD.wear[q] = Number.isFinite(u) ? Math.min(1, u / 35) : 0; } got = true; } }
  { // ausgetretene Pfade (29z-alter.js): beim Umbau des Gartens an ihrer Stelle behalten, aus dem Spielstand holen oder einem alten Garten anrechnen
    const o = altV || (sv && Array.isArray(sv.o) && typeof sv.l === 'string' && sv.l.length === sv.o[2] * sv.o[3] ? [Float32Array.from(sv.l, (c) => Math.min(1, (parseInt(c, 36) || 0) / 35)), ...sv.o] : null);
    if (o) { const [A, x0, z0, nx, nz] = o; for (let q = 0; q < N; q++) { const i = Math.round((MEAD.x0 + (q % MEAD.nx) * s - x0) / s), j = Math.round((MEAD.z0 + Math.floor(q / MEAD.nx) * s - z0) / s); if (i >= 0 && j >= 0 && i < nx && j < nz) MEAD.alt[q] = A[j * nx + i]; } } else trittAnfang(); MEAD.altS = sv;
  }
  if (!got) for (let q = 0; q < N; q++) MEAD.cut[q] = now - (kraut() ? 150 : 6) - MEAD.jit[q * 4] * 6;
  MEAD.n = 0; for (let q = 0; q < N; q++) MEAD.n += MEAD.ok[q]; MEAD.reach = null;
  if (MEAD.mesh) { scene.remove(MEAD.mesh); MEAD.mesh.dispose(); } if (MEAD.fl) { scene.remove(MEAD.fl); MEAD.fl.dispose(); }
  MEAD.mesh = new THREE.InstancedMesh(tuftGeo, tuftMat, MEAD.n * 2); MEAD.mesh.frustumCulled = false; scene.add(MEAD.mesh);
  MEAD.fl = new THREE.InstancedMesh(flowGeo, flowMat, MEAD.n); MEAD.fl.frustumCulled = false; scene.add(MEAD.fl);
  // Farbpuffer gleich anlegen: Das Material wurde mit Instanzfarben übersetzt, ohne Puffer bricht der erste Frame nach dem Neubau ab
  { const c = new Float32Array(Math.max(1, MEAD.n * 2) * 3); for (let i = 0; i < c.length; i += 3) { c[i] = 0.5; c[i + 1] = 0.66; c[i + 2] = 0.38; } MEAD.mesh.instanceColor = new THREE.InstancedBufferAttribute(c, 3); MEAD.fl.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, MEAD.n) * 3).fill(1), 3); }
  for (let q = 0, k = 0; q < N; q++) if (MEAD.ok[q]) { MEAD.fl.setColorAt(k, new THREE.Color(wFlor()[Math.floor(MEAD.jit[q * 4 + 3] * FLC.length)])); k++; }
  // Trampelpfade: weiche, erdige Flecken unter dem Gras
  if (!MEAD.ovC) { MEAD.ovC = document.createElement('canvas'); MEAD.ovT = new THREE.CanvasTexture(MEAD.ovC); MEAD.ovT.magFilter = THREE.LinearFilter; MEAD.ovT.minFilter = THREE.LinearFilter; }
  MEAD.ovC.width = MEAD.nx; MEAD.ovC.height = MEAD.nz; MEAD.ovT.needsUpdate = true;
  if (MEAD.ov) { scene.remove(MEAD.ov); MEAD.ov.geometry.dispose(); }
  MEAD.ov = new THREE.Mesh(new THREE.PlaneGeometry(MEAD.nx * s, MEAD.nz * s, 1, terrasse() ? MEAD.nz : 1), new THREE.MeshLambertMaterial({ map: MEAD.ovT, transparent: true, depthWrite: false }));
  MEAD.ov.rotation.x = -Math.PI / 2; MEAD.ov.position.set(MEAD.x0 - s / 2 + MEAD.nx * s / 2, 0.0015, MEAD.z0 - s / 2 + MEAD.nz * s / 2); scene.add(MEAD.ov);
  { const tr = terrasse(); if (tr) { const P = MEAD.ov.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const zw = MEAD.ov.position.z - P.getY(i); if (tr.t3 && zw <= tr.z0 + 0.01) P.setZ(i, tr.ty3 + 0.002); else if (zw <= tr.zEdge + 0.01) P.setZ(i, tr.ty + 0.002); } } } // obere Terrasse liegt höher
  MEAD.dirty = true; MEAD.ovDirty = true;
};
const mObj = new THREE.Object3D(), mCol = new THREE.Color(), mGreen = new THREE.Color(SZWC.wieseGruen), mTall = new THREE.Color(SZWC.wieseHoch), mDry = new THREE.Color(SZWC.wieseDuerr);
const mKraut = new THREE.Color(STYLE.topf.oliv), mKrautD = new THREE.Color(STYLE.topf.waldgruen), mStroh = new THREE.Color(STYLE.topf.sand), mStroh2 = new THREE.Color(STYLE.topf.lehm);
const wFlor = () => (kraut() ? KFLC : FLC), wBluete = (dd) => (kraut() ? dd > KRAUT.bluete[0] && dd < KRAUT.bluete[1] : dd > seas('wieseBlueteVon') && dd < seas('wieseBlueteBis'));
// Farbe eines Büschels: Gras hebt sich sanft vom Rasen ab; Kräuter sind im Frühjahr oliv bis dunkelgrün und im Sommer strohig
const wFarbe = (c, base, H, w, j, dd) => {
  if (kraut()) { const u = Math.min(1, Math.max(0, (dd - KRAUT.stroh[0] + 25) / 30)) * (dd < KRAUT.stroh[1] ? 1 : Math.max(0, 1 - (dd - KRAUT.stroh[1]) / 30)); c.copy(j < 0.35 ? mKrautD : mKraut).lerp(j < 0.5 ? mStroh : mStroh2, 0.9 * u); return c; }
  c.copy(base).lerp(mGreen, 0.3 + 0.15 * H).multiplyScalar(0.98 + 0.12 * j); if (H > 0.55) c.lerp(mTall, (H - 0.55) * 0.9); if (w > 0.3) c.lerp(mDry, (w - 0.3) * 0.5); return c;
};
// Größe, Neigung und Farbe aller Büschel neu setzen (nur wenn sich etwas geändert hat)
const trittW = (q) => Math.max(MEAD.wear[q], 0.78 * Math.min(MEAD.alt[q], MEAD.deckel)); // platt getreten oder über die Jahre ausgetreten
const meadowDraw = () => {
  MEAD.deckel = trittDeckel();
  const now = absDay(), dd = Math.floor(st.day), s = MEAD.s, base = lawnMats[0].color, bloom = wBluete(dd), snow = wxNow.cover > 0.3, kr = kraut();
  const ruhig = !kr && !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].wieseRuhig);
  let k = 0, f = 0;
  for (let q = 0; q < MEAD.ok.length; q++) {
    if (!MEAD.ok[q]) continue;
    const i = q % MEAD.nx, j = (q - i) / MEAD.nx, x = MEAD.x0 + i * s, z = MEAD.z0 + j * s, J = MEAD.jit, w = trittW(q), H = grassH(q, now), h = (0.014 + (kr ? 0.2 : 0.12) * H) * (1 - 0.8 * w) * (snow ? 0.4 : 1), y0 = MEAD.y[q];
    const edge = i <= 1 || j <= 1 || i >= MEAD.nx - 2 || j >= MEAD.nz - 2 || !MEAD.ok[q - 1] || !MEAD.ok[q + 1] || !MEAD.ok[q - MEAD.nx] || !MEAD.ok[q + MEAD.nx];
    const edgeFade = Math.max(0, Math.min(1, (H - 0.46) / 0.14));
    const keepTuft = !ruhig || (w < 0.25 && ((edge && H > 0.46) || (H > 0.56 && J[q * 4 + 3] < 0.14)));
    for (let t = 0; t < 2; t++) {
      const jx = (J[q * 4 + t] - 0.5) * s * 0.9, jz = (J[q * 4 + 1 + t] - 0.5) * s * 0.9;
      mObj.position.set(x + jx, y0, z + jz); mObj.rotation.set(w * 0.9 * (J[q * 4 + 2] - 0.5), J[q * 4 + 2] * 6.28 + t, w * 0.9 * (J[q * 4 + 3] - 0.5));
      const useT = !ruhig || t === 0 || (edge && H > MOWH);
      if (keepTuft && useT) {
        const edgeBoost = ruhig && edge ? 1.28 * edgeFade : 1;
        const wSc = (0.1 + 0.045 * H) * (ruhig && edge ? 1.15 : 1);
        mObj.scale.set(wSc, h * (0.8 + 0.4 * J[q * 4 + t]) * edgeBoost, wSc);
      } else mObj.scale.setScalar(0.0001);
      mObj.updateMatrix(); MEAD.mesh.setMatrixAt(k, mObj.matrix);
      wFarbe(mCol, base, H, w, J[q * 4 + 3 - t], dd); MEAD.mesh.setColorAt(k, mCol); k++;
    }
    const on = bloom && H > 0.5 && w < 0.3 && J[q * 4 + 2] < (ruhig ? (edge ? 0.16 : 0.08) : 0.2) + (H - 0.5) * (ruhig ? 0.22 : 0.5);
    mObj.position.set(x + (J[q * 4] - 0.5) * s * 0.9, y0 + h * 0.95, z + (J[q * 4 + 1] - 0.5) * s * 0.9); mObj.rotation.set(0, 0, 0); mObj.scale.setScalar(on ? 0.8 + 0.5 * J[q * 4 + 1] : 0.0001); mObj.updateMatrix(); MEAD.fl.setMatrixAt(f++, mObj.matrix);
  }
  MEAD.mesh.instanceMatrix.needsUpdate = true; if (MEAD.mesh.instanceColor) MEAD.mesh.instanceColor.needsUpdate = true; MEAD.fl.instanceMatrix.needsUpdate = true; if (MEAD.fl.instanceColor) MEAD.fl.instanceColor.needsUpdate = true;
  MEAD.dirty = false; MEAD.kDirty = true;
};
const meadowOverlay = () => {
  MEAD.deckel = trittDeckel();
  const g = MEAD.ovC.getContext('2d'), img = g.createImageData(MEAD.nx, MEAD.nz), D = img.data;
  const cl = grassClip(), ds = dogSpots(Math.floor(st.day)); for (let q = 0; q < MEAD.wear.length; q++) { const w = trittW(q), a = Math.min(0.6, Math.max(0, w - 0.08) * 0.9), hay = cl > 0 && MEAD.ok[q] ? cl * (0.25 + 0.45 * MEAD.jit[q * 4 + 1]) : 0;
    if (ds.length) { const i = q % MEAD.nx, j = (q - i) / MEAD.nx, x = MEAD.x0 + i * MEAD.s, z = MEAD.z0 + j * MEAD.s, sp = ds.find(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r + 0.06); if (sp) { D[q * 4] = 212; D[q * 4 + 1] = 190; D[q * 4 + 2] = 86; D[q * 4 + 3] = Math.round(255 * 0.75 * sp[3]); continue; } }
    if (hay > a) { D[q * 4] = 186; D[q * 4 + 1] = 178; D[q * 4 + 2] = 96; D[q * 4 + 3] = Math.round(255 * hay); } else { D[q * 4] = 150; D[q * 4 + 1] = 126; D[q * 4 + 2] = 84; D[q * 4 + 3] = Math.round(255 * a); } }
  g.putImageData(img, 0, 0); MEAD.ovT.needsUpdate = true; MEAD.ovDirty = false;
};
const mAround = (x, z, r, fn) => { const n = Math.ceil(r / MEAD.s); const i0 = Math.round((x - MEAD.x0) / MEAD.s), j0 = Math.round((z - MEAD.z0) / MEAD.s); for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) { if (i < 0 || j < 0 || i >= MEAD.nx || j >= MEAD.nz) continue; const d = Math.hypot(MEAD.x0 + i * MEAD.s - x, MEAD.z0 + j * MEAD.s - z); if (d <= r) fn(j * MEAD.nx + i, d); } };
// Figur läuft: Gras unter den Füßen wird platt; mit dem Mäher wird gemäht
let mPrev = null, mSave = 0, mDrawT = 0;
const meadowStep = (t) => {
  if (!MEAD.mesh) return; const x = FIG.x, z = FIG.z;
  if (mPrev && st.speed < 1) { const d = Math.hypot(x - mPrev[0], z - mPrev[1]); if (d > 0.002 && d < 0.5) {
    mAround(x, z, 0.13, (q, r) => { MEAD.wear[q] = Math.min(1, MEAD.wear[q] + d * (r < 0.08 ? 1.2 : 0.6)); }); MEAD.ovDirty = true; MEAD.dirty = true;
    if (FIG.carry === 'maeher' && FIG.mow) { const now = absDay(); mAround(x, z, MOWR, (q) => { MEAD.cut[q] = now; }); } } }
  mPrev = [x, z];
};
// neuer Tag: platt getretenes Gras richtet sich langsam wieder auf (im Winter kaum)
const meadowDay = (n) => { const dd = Math.floor(st.day), k = Math.pow(dd > seas('wieseTretVon') && dd < seas('wieseTretBis') ? 0.93 : 0.985, Math.min(60, n)); const r = (1 - Math.pow(k, 1)) ? (1 - k) : 0, m = Math.min(60, n), s = r ? r / (1 - Math.pow(k, 1 / m)) : m; for (let q = 0; q < MEAD.wear.length; q++) { MEAD.alt[q] = Math.min(1, MEAD.alt[q] * Math.pow(1 - TRITT.ab, n) + TRITT.zu * MEAD.wear[q] * s); MEAD.wear[q] *= k; } MEAD.dirty = true; MEAD.ovDirty = true; };
// Mähroboter: Was er an einem Fahrtag nicht vor unseren Augen geschafft hat, ist am nächsten Morgen kurz. Wilde Ecken lässt er stehen.
const roboTagMaehen = (von, bis) => {
  if (!roboVon('maeher')) return; const jetzt = Math.floor(st.day); let letzt = 0; for (let a = bis - 1; a >= von && a > bis - 8; a--) { const d = jetzt - (bis - a); if (d >= 1 && roboMaeht(d)) { letzt = a; break; } } if (!letzt) return;
  for (let q = 0; q < MEAD.ok.length; q++) if (MEAD.ok[q] && MEAD.cut[q] < letzt && !roboWild(MEAD.x0 + (q % MEAD.nx) * MEAD.s, MEAD.z0 + Math.floor(q / MEAD.nx) * MEAD.s)) MEAD.cut[q] = letzt + 0.5; MEAD.dirty = true;
};
const meadowAvg = () => { if (!MEAD.mesh || !MEAD.n) return 0; const now = absDay(); let s = 0; for (let q = 0; q < MEAD.ok.length; q++) if (MEAD.ok[q]) s += grassH(q, now); return s / MEAD.n; };
const meadowWear = () => { if (!MEAD.mesh) return 0; let n = 0; for (let q = 0; q < MEAD.wear.length; q++) if (MEAD.ok[q] && MEAD.wear[q] > 0.3) n++; return n; };
const meadowPack = () => { const N = MEAD.cut.length; let a = Infinity; for (let q = 0; q < N; q++) a = Math.min(a, MEAD.cut[q]); a = Math.floor(a); const c = new Array(N), w = new Array(N); for (let q = 0; q < N; q++) { c[q] = Math.max(0, Math.round((MEAD.cut[q] - a) * 10)).toString(36); w[q] = Math.round(MEAD.wear[q] * 35).toString(36); } st.meadow = { n: N, a, c: c.join('.'), w: w.join(''), o: MEAD.altO, l: Array.from(MEAD.alt, (v) => Math.round(v * 35).toString(36)).join('') }; MEAD.altS = st.meadow; };
const meadowTick = (t) => {
  const on = isCozy(); if (!on) { if (MEAD.mesh) { MEAD.mesh.visible = MEAD.fl.visible = MEAD.ov.visible = false; } return; }
  if (t > MEAD.chk) { MEAD.chk = t + 1500; meadowBuild(); }
  if (!MEAD.mesh) return;
  MEAD.mesh.visible = MEAD.fl.visible = MEAD.ov.visible = !st.roots;
  const d = Math.floor(absDay()); if (MEAD.lastD < 0) MEAD.lastD = d; else if (d !== MEAD.lastD) { if (d > MEAD.lastD) { meadowDay(d - MEAD.lastD); roboTagMaehen(MEAD.lastD, d); } else for (let q = 0; q < MEAD.cut.length; q++) MEAD.cut[q] += d - MEAD.lastD; MEAD.lastD = d; MEAD.dirty = true; } // zurückgedreht: Wiese bleibt, wie sie war
  meadowStep(t);
  if (MEAD.dirty && t > mDrawT) { mDrawT = t + 120; meadowDraw(); }
  if (MEAD.ovDirty) meadowOverlay();
  if (t > mSave) { mSave = t + 4000; meadowPack(); }
};
// Mähen: gerade Bahnen über die begehbaren Stellen (Laufraster), abwechselnd hin und zurück, 0,5 m Abstand.
// Der Mäher schneidet 0,34 m um die Figur, die Bahnen überlappen also.
const MOWR = 0.34;
const mowLanes = () => {
  buildGrid(); const out = [], nx = GRID.nx, nz = GRID.nz, step = Math.max(1, Math.round(0.5 / GRID.s)), rows = [];
  for (let j = 0; j < nz; j += step) rows.push(j); if (rows[rows.length - 1] !== nz - 1) rows.push(nz - 1);
  // Nur Bahnen, an denen noch etwas hoch steht: Wer mittendrin aufhört, macht dort weiter
  const now = absDay(); let hoch = 0; for (let q = 0; q < MEAD.ok.length; q++) if (MEAD.ok[q]) hoch = Math.max(hoch, grassH(q, now));
  const steht = (g) => { const [x, z] = gPos(g); let da = false; mAround(x, z, MOWR, (q) => { if (MEAD.ok[q] && grassH(q, now) > hoch * 0.45) da = true; }); return da; };
  let dir = 1;
  rows.forEach((j) => {
    const runs = []; let a = -1;
    for (let i = 0; i <= nx; i++) { const f = i < nx && GRID.free[j * nx + i] && steht(j * nx + i); if (f && a < 0) a = i; if (!f && a >= 0) { if (i - a >= 2) runs.push([a, i - 1]); a = -1; } }
    if (!runs.length) return;
    (dir > 0 ? runs : runs.slice().reverse()).forEach(([u, v]) => { const p = gPos(j * nx + (dir > 0 ? u : v)), q = gPos(j * nx + (dir > 0 ? v : u)); out.push(p, q); });
    dir = -dir;
  });
  return out;
};
// zweiter Durchgang: was noch hoch steht und erreichbar ist, der Reihe nach nachmähen (nächstgelegene Stelle zuerst)
const mowReach = (q) => { // nächster begehbarer Punkt, von dem aus der Mäher die Zelle erreicht
  if (MEAD.reach && MEAD.reach[q] !== -2) return MEAD.reach[q];
  if (!MEAD.reach || MEAD.reach.length !== MEAD.ok.length) MEAD.reach = new Int32Array(MEAD.ok.length).fill(-2);
  const i = q % MEAD.nx, j = (q - i) / MEAD.nx, x = MEAD.x0 + i * MEAD.s, z = MEAD.z0 + j * MEAD.s, n = Math.ceil(MOWR / GRID.s); let best = -1, bd = 1e9;
  const gi = Math.round((x - GRID.x0) / GRID.s), gj = Math.round((z - GRID.z0) / GRID.s);
  for (let b = gj - n; b <= gj + n; b++) for (let a = gi - n; a <= gi + n; a++) { if (a < 0 || b < 0 || a >= GRID.nx || b >= GRID.nz) continue; const g = b * GRID.nx + a; if (!GRID.free[g]) continue; const [px, pz] = gPos(g), d = Math.hypot(px - x, pz - z); if (d < MOWR - 0.03 && d < bd) { bd = d; best = g; } }
  return (MEAD.reach[q] = best);
};
const mowNext = () => {
  buildGrid(); const now = absDay(); let best = null, bd = 1e9;
  for (let q = 0; q < MEAD.ok.length; q++) { if (!MEAD.ok[q] || grassH(q, now) < 0.25) continue; const g = mowReach(q); if (g < 0 || (FIG.mowSkip && FIG.mowSkip.has(g))) continue; const [px, pz] = gPos(g), d = Math.hypot(px - FIG.x, pz - FIG.z); if (d < bd) { bd = d; best = g; } }
  return best;
};
// Ecken, an die die Figur nicht herankommt (hinter Schuppen und Tonne), schneidet sie zum Schluss mit der Schere
const mowEdges = () => { const now = absDay(); for (let q = 0; q < MEAD.ok.length; q++) if (MEAD.ok[q] && mowReach(q) < 0) MEAD.cut[q] = now; MEAD.dirty = true; };
const mowAll = () => { const now = absDay(); for (let q = 0; q < MEAD.cut.length; q++) MEAD.cut[q] = now; MEAD.dirty = true; };
const startMow = () => {
  if (!hasLawn()) return false;
  // Planen hat keine Figur: dasselbe Ergebnis wie das Schnellmähen (ganze Wiese gemäht, Grasschnitt-Frage), ohne Lauf (B3)
  if (!isCozy()) { if (!MEAD.mesh) meadowBuild(); }
  if (!MEAD.mesh) return false;
  const h0 = meadowAvg();
  if (!isCozy() || st.speed >= 1) { mowAll(); renderPanel(); if (!isCozy()) toast(WTXT().fertig); grassDone(h0); return true; }
  FIG.ia = null; FIG.mow = mowLanes(); FIG.mowH0 = h0; FIG.mowFix = 0; FIG.mowSkip = new Set(); if (MEAD.reach) MEAD.reach.fill(-2); if (st.lvl !== 'garden') goGarden();
  return true;
};
const MOWH = 0.55; // ab dieser mittleren Höhe schlägt die Figur das Mähen vor
const mowCard = () => (isCozy() && MEAD.mesh && !FIG.mow && meadowAvg() > MOWH && (kraut() ? st.day > KRAUT.bluete[1] && st.day < 300 : st.day > jt(100, 's') && st.day < jt(310, 'a')) ? '<div class="czCard mow"><span class="czIco">' + mowIco + '</span><p>' + WTXT().hoch + '<small>' + WTXT().wahl + '</small></p>' + tunKnopf(WTXT().kurz, 'data-act="czMow"') + '</div>' : '');
const mowIco = '<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M4 26c2-6 3-12 3-16M9 26c1-5 3-9 6-12M14 26c0-4 1-8 1-13M19 26c1-5 3-8 6-10M24 26c0-3 1-6 3-8" stroke="' + UIC.iconGras + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="15" cy="12" r="2.4" fill="' + UIC.iconBluete + '"/><circle cx="25" cy="15" r="2" fill="' + UIC.iconWeiss + '"/></svg>';
ACT.czMow = () => { const run = () => { if (startMow()) renderPanel(); }; if (isCozy() && !FIG.mow && typeof forkDialog === 'function') forkDialog('mow', run, () => toast('Die Wiese bleibt wild und blüht weiter.')); else run(); };
