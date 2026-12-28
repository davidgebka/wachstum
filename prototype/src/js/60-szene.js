// ---------- three.js ----------
const SZC = STYLE.g('szene'); // Farben der Szene im Stil-Paket (00d-stil-bauten.js)
const LIC = STYLE.g('licht'), NAC = STYLE.g('nach'); // Renderer, Licht und Nachbearbeitung (00g-stil-licht.js)
const canvas = $('#gl'), stageEl = $('#stage');
let R;
try { R = new THREE.WebGLRenderer({ canvas, antialias: LIC.antialias, alpha: true }); } catch (e) { R = null; }
if (!R) { $('#nogl').style.display = 'flex'; return; }
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, STYLE.handy && LIC.pixelMaxHandy ? Math.min(LIC.pixelMax, LIC.pixelMaxHandy) : LIC.pixelMax));
if (LIC.toneMapping) R.toneMapping = LIC.toneMapping;
if (LIC.ausgabe !== 3000) R.outputEncoding = LIC.ausgabe;
if (NAC.an) STYLE.nachAn(R, NAC);
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 60);
const SCN = regF('scene'), GRD = regF('ground');
// Horizont (#2): eine Fläche in einer Farbe der Regionspalette, mit dem Überdruck der Jahreszeit (jahrTick). In der dunklen Oberfläche dieselbe Farbe, stark abgedunkelt.
const skyAlt = !STYLE.stile[STYLE.akt].palette && SCN.sky; // klassisch (archiviert) behält den Himmel des Pakets
const skyBase = skyAlt ? skyAlt[0] : horizontFarbe(), skyN = skyAlt ? skyAlt[1] : STYLE.mische(skyBase, '#14121a', 0.82);
const himmelSetzen = (c) => stageEl.style.setProperty('--scene', 'light-dark(' + c + ', ' + skyN + ')');
himmelSetzen(skyBase);
// Überdruck: Jahreszeit als deckende Schicht (Farbe, Deckkraft), Tageszeit additiv; beides liest der Shader (00g, 54)
let jahrK = -1;
const jahrTick = (d, hoch) => {
  const U = STYLE.nachU; if (!U) return; const L = STYLE.ueberdruck, J = L.jahr, k = Math.round(d);
  if (k !== jahrK) {
    jahrK = k; let i = J.findIndex((x) => x[0] > k); if (i < 0) i = 0;
    const b = J[i], a = J[(i + J.length - 1) % J.length], span = (b[0] - a[0] + 366) % 366, t = ((k - a[0] + 366) % 366) / span, f = t * t * (3 - 2 * t);
    const c = new THREE.Color(a[1]).lerp(new THREE.Color(b[1]), f), o = (a[2] + (b[2] - a[2]) * f) * (STYLE.abstrakt ? 0.5 : 1);
    U.uJahr.value.set(c.r, c.g, c.b, o); himmelSetzen('#' + new THREE.Color(skyBase).lerp(c, o).getHexString());
  }
  const w = Math.max(0, 1 - Math.max(0, hoch) / 0.45) * (1 - eveL); // tiefe Sonne wärmt, der Abend kühlt
  U.uTag.value.set(L.tief[0] * w + L.abend[0] * eveL, L.tief[1] * w + L.abend[1] * eveL, L.tief[2] * w + L.abend[2] * eveL);
};
let bgHills = null, bgHillPaths = [];
const hemi = new THREE.HemisphereLight(SCN.hemi ? SCN.hemi[0] : STYLE.c('hemiOben'), SCN.hemi ? SCN.hemi[1] : STYLE.c('hemiUnten'), STYLE.c('hemiStaerke')); scene.add(hemi);
const sunL = new THREE.DirectionalLight(SCN.sun || STYLE.c('sonneLicht'), STYLE.c('sonneStaerke')); scene.add(sunL); scene.add(sunL.target);
if (LIC.schattenArt === 'karte') STYLE.karteAn(R, sunL, LIC, scene);
let eveK = 0, eveL = 0; // Abendstimmung 0–1: Himmel und Lichter, Licht auf dem Garten (85h-strom.js)
const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: typeof c === 'string' && c.startsWith('#') && typeof palSnap === 'function' ? palSnap(c) : c }, o || {}));
// Rasen, Wege, Kompass
const groundG = new THREE.Group(); scene.add(groundG);
const LAWN = { x: 0, z: -0.2, w: GARD.lawn.w, d: GARD.lawn.d, r: 0.7 };
const rrect = (w, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const pathMat = STYLE.mat('weg', { color: GRD.path || STYLE.c('weg') }), lawnMats = [lam(GRD.lawn.sum || STYLE.c('rasenSommer')), lam(GRD.lawn.side || STYLE.c('rasenRand'))];
const letter = (txt) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = STYLE.c('kompassGrund'); g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = STYLE.c('kompassSchrift'); g.font = '800 68px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 68); return new THREE.CanvasTexture(c); };
const letterT = {}; ['N', 'O', 'S', 'W'].forEach((t) => { letterT[t] = new THREE.MeshBasicMaterial({ map: letter(t), transparent: true }); });
const clearG = (g) => { while (g.children.length) { const o = g.children.pop(); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } };
const PATHR = []; // Wege in Weltkoordinaten (für die Wiese)
const buildGround = () => {
  clearG(groundG); LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d; LAWN.z = -0.2;
  const schicht = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].bodenSchichten);
  const sh = rrect(LAWN.w, LAWN.d, LAWN.r);
  const hatSockel = !KAN && !!(GEL.umgebung || GEL.strasse || (GEL.bach && !GEL.terrasse) || (GEL.terrasse && !GEL.bach));
  if (KAN) kanalBoden(groundG);
  else if (hatSockel) {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(LAWN.w, LAWN.d), lawnMats[0]);
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(LAWN.x, 0, LAWN.z); lawn.receiveShadow = true; groundG.add(lawn);
  } else if (schicht) {
    const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false, curveSegments: 10 }), lawnMats);
    cap.rotation.x = -Math.PI / 2; cap.position.set(LAWN.x, -0.06, LAWN.z); groundG.add(cap);
    const mid = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false, curveSegments: 10 }), lawnMats[1]);
    mid.rotation.x = -Math.PI / 2; mid.position.set(LAWN.x, -0.22, LAWN.z); groundG.add(mid);
    const deepC = (typeof REG !== 'undefined' && REG && REG.props && REG.props.slabBot) || STYLE.palette.rolle('K');
    const bot = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 10 }), lam(deepC && deepC !== '#ff00ff' ? deepC : 0x1c1716));
    bot.rotation.x = -Math.PI / 2; bot.position.set(LAWN.x, -0.46, LAWN.z); groundG.add(bot);
  } else {
    const lawn = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false, curveSegments: 10 }), lawnMats);
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(LAWN.x, -0.14, LAWN.z); groundG.add(lawn);
  }
  // eigene Wege stehen in Metern im Datensatz; die alten Standardwege wachsen mit dem Rasen mit
  const own = !!GARD.paths, fx = own ? 1 : LAWN.w / 7.8, fz = own ? 1 : LAWN.d / 5.6;
  PATHR.length = 0;
  const TG = bauTeile(groundG);
  (GARD.paths || [[0.4, -0.13, 6.4, 0.55], [0, 1.15, 0.55, 2.55]]).forEach(([x, z, w, d, a]) => {
    const px = x * fx, pz = LAWN.z + (z - LAWN.z) * fz, pw = w * (w > d ? fx : 1), pd = d * (d > w ? fz : 1);
    PATHR.push({ x: px, z: pz, w: pw, d: pd, a: a || 0 });
    if (!regCan('lawn')) {
      // Rustikale flache Naturstein-Trittplatten mit Zwischenraum auf karger Erde
      const stones = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones) || [TOPF.schiefer, TOPF.schiefer, TOPF.schiefer, TOPF.schiefer];
      let q = Math.round(Math.abs(px * 97 + pz * 53)) + 17; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      const dielen = REG.props && REG.props.dielen; // Bohlenweg quer zur Laufrichtung (Glashaus)
      if (dielen) { const quer = pw >= pd, l = quer ? pw : pd, nd = Math.max(2, Math.round(l / 0.2)); for (let i = 0; i < nd; i++) { const p = ((i + 0.5) / nd - 0.5) * l, b = l / nd - 0.018; TG.kasten(quer ? b : pw, 0.03, quer ? pd : b, dielen[Math.floor(rr() * dielen.length)], px + (quer ? p : 0), 0.015, pz + (quer ? 0 : p)); } return; }
      const horiz = pw >= pd, step = horiz ? 0.56 : 0.44, n = Math.max(2, Math.floor((horiz ? pw : pd) / step));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n - 0.5, sw = horiz ? step * (0.72 + rr() * 0.14) : pw * (0.68 + rr() * 0.18), sd = horiz ? pd * (0.68 + rr() * 0.18) : step * (0.72 + rr() * 0.14);
        const sx = px + (horiz ? t * pw : (rr() - 0.5) * 0.08), sz = pz + (horiz ? (rr() - 0.5) * 0.08 : t * pd);
        TG.kasten(sw, 0.022, sd, stones[Math.floor(rr() * stones.length)], sx, 0.011, sz, 0, (rr() - 0.5) * 0.16, 0);
      }
    } else {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), pathMat); m.rotation.x = -Math.PI / 2; if (a) m.rotation.z = -a * Math.PI / 180; m.position.set(px, 0.003, pz); groundG.add(m);
    }
  });
  if (!regCan('lawn') && !KAN) {
    // Flache Steine & Geröll locker auf der kargen Terrasse verteilt
    const rocks = [TOPF.schiefer, TOPF.schiefer, TOPF.sand, TOPF.schiefer];
    let qr = 313; const rrn = () => { qr = (qr * 16807) % 2147483647; return qr / 2147483647; };
    for (let i = 0; i < 18; i++) {
      const rx = LAWN.x + (rrn() - 0.5) * (LAWN.w - 0.8), rz = LAWN.z + (rrn() - 0.35) * (LAWN.d - 0.8);
      if (BEDS.some((b) => Math.abs(rx - b.x) < b.w / 2 + 0.25 && Math.abs(rz - b.z) < b.d / 2 + 0.25)) continue;
      if (rz < LAWN.z - LAWN.d / 2 + 1.8) continue;
      const g = new THREE.DodecahedronGeometry(0.055 + rrn() * 0.065, 0); g.scale(1.25, 0.42, 0.95);
      TG.geo(g, rocks[Math.floor(rrn() * rocks.length)], rx, 0.016, rz, 0, rrn() * 6, 0);
    }
  }
  TG.fertig();
  groundG.children.forEach((m) => { if (m.userData.own) m.receiveShadow = true; });
  const x0 = LAWN.x - LAWN.w / 2, x1 = LAWN.x + LAWN.w / 2, z0 = LAWN.z - LAWN.d / 2, z1 = LAWN.z + LAWN.d / 2;
  // Himmelsrichtungen am Rand, aber nicht unter Beeten, Kompost oder Schuppen: sonst die nächste freie Stelle
  const hid = (x, z) => imWasser(x, z, 0.2) || BEDS.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.2 && Math.abs(z - b.z) < b.d / 2 + 0.2) || tankNah(x, z, 0.1) || [GARD.heap, GARD.heap2].some((h) => h && Math.abs(x - h.x) < 0.6 && Math.abs(z - h.z) < 0.6) || (amHaus() ? x < gRect().x0 || imBach(x, z, 0.15) : Math.abs(x - GARD.shed.x) < (GARD.shed.rot % 180 ? 0.7 : 1.5) && Math.abs(z - GARD.shed.z) < (GARD.shed.rot % 180 ? 1.5 : 0.7));
  const spot = (x, z) => { if (!hid(x, z)) return [x, z]; let best = [x, z], bd = 1e9; for (let px = x0 + 0.35; px <= x1 - 0.35; px += 0.1) for (let pz = z0 + 0.35; pz <= z1 - 0.35; pz += 0.1) { const dd = Math.hypot(px - x, pz - z); if (dd < bd && !hid(px, pz)) { bd = dd; best = [px, pz]; } } return best; };
  [['N', LAWN.x + 0.9, z0 + 0.3], ['O', x1 - 0.35, LAWN.z + 0.07], ['S', LAWN.x, z1 - 0.35], ['W', x0 + 0.35, LAWN.z - 1.7 * fz]].forEach(([t, x, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), letterT[t]); m.rotation.x = -Math.PI / 2; const [px, pz] = spot(x, z); m.position.set(px, 0.006, pz); groundG.add(m); });
};
// Holz (im flachen Siebdruck-Stil ohne verrauschte Maserung)
const woodCv = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); [SZC.holzBrett1, SZC.holzBrett2, SZC.holzBrett3].forEach((col, q) => { g.fillStyle = col; g.fillRect(0, q * 43, 512, 43); g.fillStyle = SZC.holzFuge; g.fillRect(0, q * 43 + 41, 512, 2); }); g.strokeStyle = SZC.holzMaser; for (let q = 0; q < 14; q++) { g.beginPath(); const y = 6 + q * 9; g.moveTo(0, y); g.bezierCurveTo(140, y + 4, 300, y - 4, 512, y + 2); g.stroke(); } return c; })();
const woodT = new THREE.CanvasTexture(woodCv); woodT.wrapS = THREE.RepeatWrapping;
// Requisiten: Obstbäume, Kompost, Regentonne
const propsG = new THREE.Group(); scene.add(propsG);
// Obstbäume: je Baum Stamm, Äste, Laubballen, Wasserschosse und Früchte, gebaut aus den Astgruppen des Modells
const unitCyl = new THREE.CylinderGeometry(0.55, 1, 1, 7); unitCyl.translate(0, 0.5, 0);
const unitFruit = new THREE.SphereGeometry(1, 8, 6);
const treesG = new THREE.Group(); propsG.add(treesG);
const TREES3 = {};
const UP = new THREE.Vector3(0, 1, 0);
const stick = (m, from, dir, len, r) => { const o = new THREE.Mesh(unitCyl, m); o.position.copy(from); o.scale.set(r, len, r); o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); return o; };
const gDir = (g) => { const a = g.a * Math.PI / 180, az = g.az * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.sin(az), Math.cos(a), -Math.sin(a) * Math.cos(az)); };
// Baumkronen: Umriss je Art aus dem Katalog KRONE (59-bauteile.js). Blüten: helle Tupfen auf der Oberfläche, als Instanzen je Baum.
const lowBall = new THREE.IcosahedronGeometry(1, 0), blosGeo = new THREE.IcosahedronGeometry(1, 0);
const mergeGeo = (parts) => { // parts: [Geometrie, Matrix4, Materialgruppe]
  const pos = [], nor = [], grp = [];
  [0, 1].forEach((mi) => { const a = pos.length / 3; parts.filter((p) => p[2] === mi).forEach(([geo, M]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } g.dispose(); }); grp.push([a, pos.length / 3 - a, mi]); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); grp.forEach(([a, n, m]) => out.addGroup(a, n, m)); return out;
};
const bP = new THREE.Vector3(), bQ = new THREE.Quaternion(), bS = new THREE.Vector3(), bM = new THREE.Matrix4();
// Einen Laubkörper als Mesh in die Krone setzen; nB = Zahl der Blütentupfen, blos und frucht sind Punkte auf der Oberfläche (Maßstab 1)
const kroneMesh = (T, K, x, z, nB, rnd) => {
  const m = new THREE.Mesh(K.geo, [T.crownM, T.lightM]); T.geos.push(K.geo); m.position.set(x, K.mid, z); m.scale.setScalar(K.s); m.userData.s = K.s;
  m.userData.blos = Array.from({ length: nB }, () => [...K.punkt(0.15, 1), (0.03 + 0.018 * rnd()) / K.s]); m.userData.frucht = Array.from({ length: 36 }, () => K.punkt(0.02, 0.62));
  T.g.add(m); T.balls.push(m);
};
const kroneBauen = (T, t, G, stem) => {
  const F = KRONE[OBST[t.art].krone] || KRONE.rund, rnd = kroneRnd(131 + (+t.id.slice(1) || 1) * 977);
  // Astspitzen: Ort, Reichweite und wie dicht das Laub dort sitzt (Schnitt und Auslichten machen es schmaler)
  const A = G.map((g) => { if (g.L <= 0.03) return null; const d = gDir(g); return { d, L: g.L, a: Math.atan2(d.x, d.z), re: Math.hypot(d.x, d.z) * g.L, y: stem + d.y * g.L, sz: (0.16 + 0.2 * Math.min(1.6, g.d)) * Math.min(1, 0.45 + g.L / 1.4) }; }).filter(Boolean);
  if (!A.length) return;
  if (F.art === 'blatt') { kroneMesh(T, blattKrone(F, stem, Math.max(...A.map((q) => q.L)) * 0.75 + 0.45, rnd), 0, 0, 14, rnd); return; }
  if (F.art === 'polster') { A.forEach((q, i) => F.orte.forEach(([f, k], j) => { if (j && q.L < 0.5) return; const r = q.sz * k * 1.12, cy = stem + q.d.y * q.L * f, K = kroneKoerper(F, () => r, cy - r * F.flach, cy + r * F.flach, rnd, 9); kroneMesh(T, K, q.d.x * q.L * f, q.d.z * q.L * f, j ? 12 : 22, rnd); })); return; }
  const mitte = Math.max(...A.map((q) => q.re + q.sz)), breit = (a) => { let r = mitte * 0.5; A.forEach((q) => { r = Math.max(r, q.re * Math.pow(Math.max(0, Math.cos(a - q.a)), 0.6) + q.sz * 0.95); }); return r * (F.breit || 1); };
  let yt = Math.max(...A.map((q) => q.y + q.sz * 0.85)), yb = Math.min(...A.map((q) => q.y - q.sz * 0.75), stem + 0.45); yb = Math.max(yb, stem * 0.86); const h = yt - yb; yt += h * (F.hoch || 0); yb = Math.max(0.22, yb - Math.min(h * (F.tief || 0), stem * 0.4));
  kroneMesh(T, kroneKoerper(F, breit, yb, yt, rnd, 12), 0, 0, 150, rnd);
};
// Blüten an die Ballen setzen (nur in der Blütezeit, die Ballen wachsen mit dem Laub)
const placeBlos = (T) => { let n = 0; T.balls.forEach((b) => { if (!b.visible) return; const s = b.scale.x; b.userData.blos.forEach(([x, y, z, r]) => { bP.set(b.position.x + x * s, b.position.y + y * s, b.position.z + z * s); bS.setScalar(r * s); bQ.identity(); T.blosI.setMatrixAt(n++, bM.compose(bP, bQ, bS)); }); }); T.blosI.count = n; T.blosI.instanceMatrix.needsUpdate = true; };
// Stammradius unten (wächst mit dem Alter) und in Höhe y über dem Boden: der Stamm läuft nach oben auf 55 % zu (unitCyl); die Leiter (64-figur.js) lehnt sich an diese Fläche
const trunkR0 = (t) => Math.min(0.16, 0.035 + 0.009 * t.s.age);
const trunkR = (t, y) => trunkR0(t) * (1 - 0.45 * Math.max(0, Math.min(1, y / (ulOf(t.art, t.ul).stem + 0.12))));
const OBSTK = STYLE.g('obst'); // Farben des Baums im Stil-Paket (00a-stil-pflanzen.js)
const baumTraeger = (t) => { const T = TREES3[t.id] = { g: new THREE.Group(), barkM: lam(OBSTK.rinde), wsM: lam(OBSTK.wasserschoss), crownM: lam(OBSTK.laub), lightM: lam(OBSTK.kroneHell), blosM: lam(OBSTK.blueteStart), fruitM: lam(OBSTK.fruchtStart), shadow: new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: SZC.schattenBaum, transparent: true, opacity: 0.22, depthWrite: false })), key: '' }; T.shadow.rotation.x = -Math.PI / 2; T.shadow.position.y = 0.005; T.shadow.visible = false; scene.add(T.shadow); T.g.userData.tree = t.id; treesG.add(T.g); T.fade = 1; return T; };
const buildTree3 = (t, G) => {
  let T = TREES3[t.id];
  if (!T) T = baumTraeger(t);
  const ul = ulOf(t.art, t.ul), stem = ul.stem, tag = Math.floor(st.day), W = schnittstellen(t, G, tag), key = JSON.stringify([G.map((g) => [Math.round(g.L * 20), Math.round(g.a / 3), Math.round(g.d * 10), Math.round(g.ws), g.az, altZahl(g)]), stem, t.s.age, ul.pfahl, W.map((q) => q.k + q.g + (q.d === tag ? 'h' : ''))]);
  T.g.position.set(t.x, 0, t.z); T.t = t;
  if (key === T.key) return T; T.key = key;
  while (T.g.children.length) T.g.remove(T.g.children[0]);
  const age = t.s.age, rT = trunkR0(t), base = new THREE.Vector3(0, stem, 0);
  T.g.add(stick(T.barkM, new THREE.Vector3(0, 0, 0), UP, stem + 0.12, rT));
  if (T.geos) T.geos.forEach((g) => g.dispose()); if (T.blosI) T.blosI.dispose(); if (T.fruitI) T.fruitI.dispose();
  T.balls = []; T.fruits = []; T.ws = []; T.geos = []; T.segs = [[0, 0, 0, 0, stem + 0.12, 0, rT, rT * 0.55, 'b']]; // Segmente für die Papierkarten (54c): Anfang, Ende, Radien, Art
  seed = 97 + (+t.id.slice(1)) * 13;
  const staude = OBST[t.art].staude; T.barkM.color.set(staude ? TOPF.oliv : OBSTK.rinde);
  G.forEach((g, i) => {
    if (g.L <= 0.03 || staude) return; const dir = gDir(g), r = Math.max(0.012, rT * (i === 0 ? 0.7 : i === 4 ? 0.45 : 0.55) * Math.min(1, 0.4 + g.L));
    T.g.add(stick(T.barkM, base, dir, g.L, r)); T.segs.push([base.x, base.y, base.z, base.x + dir.x * g.L, base.y + dir.y * g.L, base.z + dir.z * g.L, r, r * 0.45, 'b']);
    for (let k = 0; k < Math.min(Math.round(g.ws), 4); k++) { const p = base.clone().add(dir.clone().multiplyScalar(g.L * (0.35 + 0.15 * k))); const wd = new THREE.Vector3((rnd() - 0.5) * 0.15, 1, (rnd() - 0.5) * 0.15), wl = 0.32 + 0.1 * (k % 2) + 0.04 * g.ws, w = stick(T.wsM, p, wd, wl, 0.012); T.g.add(w); T.ws.push(w); wd.normalize(); T.segs.push([p.x, p.y, p.z, p.x + wd.x * wl, p.y + wd.y * wl, p.z + wd.z * wl, 0.012, 0.006, 'w']); }
  });
  // Seitenäste, Fruchtholz, Triebe nach innen und die Wunden der Schnitte (58-astwerk.js), je ein Netz
  { const S = (staude ? [] : astwerk(t, G, tag)).filter((q) => ['seite', 'innen', 'alt', 'spiess'].includes(q.art)), von = new THREE.Vector3(), rw = new THREE.Vector3();
    if (S.length) { const m = new THREE.InstancedMesh(unitCyl, T.barkM, S.length); S.forEach((q, i) => { von.set(...q.a); rw.set(...q.b).sub(von); const l = rw.length(); m.setMatrixAt(i, bM.compose(von, bQ.setFromUnitVectors(UP, rw.normalize()), bS.set(q.r, l, q.r))); T.segs.push([...q.a, ...q.b, q.r, q.r * 0.6, 's']); }); m.frustumCulled = false; m.userData.zweige = S.length; T.g.add(m); }
    if (W.length) { const m = new THREE.InstancedMesh(unitFruit, lam(STYLE.topf.stroh), W.length); bQ.identity(); W.forEach((q, i) => m.setMatrixAt(i, bM.compose(von.set(...q.p), bQ, bS.setScalar(q.r * 1.5)))); m.frustumCulled = false; m.userData.wunden = W.length; T.g.add(m); T.wunden = m; } else T.wunden = null; }
  kroneBauen(T, t, G, stem);
  if (age < 3 || ul.pfahl) { const p = stick(lam(OBSTK.pfahl), new THREE.Vector3(0.09, 0, 0.04), UP, stem + 0.45, 0.018); T.g.add(p); T.segs.push([0.09, 0, 0.04, 0.09, stem + 0.45, 0.04, 0.018, 0.018, 'p']); }
  // Früchte auf der unteren Hälfte der Krone
  const sp = OBST[t.art], fr = sp.fruitS || (t.art === 'kirsche' ? 0.026 : t.art === 'zwetschge' ? 0.036 : 0.052);
  for (let q = 0; q < 36 && T.balls.length; q++) { const b = T.balls[(q * 7) % T.balls.length], v = new THREE.Vector3(...b.userData.frucht[q]).multiplyScalar(b.userData.s * 0.99); const m = new THREE.Mesh(unitFruit, T.fruitM); m.position.copy(b.position).add(v); m.visible = false; T.g.add(m); T.fruits.push({ p: m.position.clone(), b: b.position.clone(), v, s: fr, m }); }
  // Früchte: solange der Baum voll sichtbar ist, zeichnet eine InstancedMesh alle in einem Aufruf (statt bis zu 36). Ist der Baum durchscheinend
  // (Figur oder Beet davor), kommen die Einzelkugeln zum Zug: halbdurchsichtige Teile müssen einzeln nach Tiefe sortiert werden, sonst ändert sich das Bild.
  T.fruitI = new THREE.InstancedMesh(unitFruit, T.fruitM, Math.max(1, T.fruits.length)); T.fruitI.count = 0; T.fruitI.frustumCulled = false; T.g.add(T.fruitI);
  T.blosI = new THREE.InstancedMesh(blosGeo, T.blosM, Math.max(1, T.balls.reduce((n, b) => n + b.userData.blos.length, 0))); T.blosI.count = 0; T.blosI.visible = false; T.blosI.frustumCulled = false; T.g.add(T.blosI);
  T.sp = sp;
  return T;
};
const dropTrees3 = () => { Object.keys(TREES3).forEach((id) => { if (!GARD.trees.some((t) => t.id === id) && !waldById(id)) { treesG.remove(TREES3[id].g); scene.remove(TREES3[id].shadow); delete TREES3[id]; } }); };
// Aussehen am Tag: kahl, Austrieb, Blüte, Laub, Schorf, Herbstfarben, Früchte vom Ansatz bis zur Ernte
const fruitMode = (T) => { const tr = T.fruitM.transparent; T.fruitI.visible = !tr; T.fruits.forEach((f, i) => { f.m.visible = tr && i < T.fruitN; }); };
const treeLook3 = (t, d) => {
  const T = TREES3[t.id], r = TSIM[t.id]; if (!T || !r) return null;
  const q = Math.max(1, Math.min(366, Math.floor(d))), lf = r.leaf[q], sp = OBST[t.art];
  const tLeafBase = sp.leafCol || (typeof REG !== 'undefined' && REG && REG.props && REG.props.treeLeaf) || OBSTK.laub;
  let col = tLeafBase, sc = 0;
  const bl = q >= r.bloom - 3 && q <= r.bloom + 7 && r.grp.some((g) => g.surv > 0.05);
  if (bl) sc = Math.max(0.7, lf);
  else if (lf > 0.01) {
    if (sp.evergreen) { col = tLeafBase; sc = 0.86 + 0.14 * lf; }
    else { col = q < seas('laubJungBis') ? lerpC(OBSTK.laubJung, tLeafBase, SS(r.bloom, r.bloom + 30, q)) : q > seas('laubHerbstVon') ? lerpC(OBSTK.laubHerbst1, OBSTK.laubHerbst2, 1 - lf) : tLeafBase; sc = 0.55 + 0.45 * lf; }
    if (r.scab[q] > 0.12 && q > seas('schorfFleckVon')) col = lerpC(col, OBSTK.schorf, Math.min(0.6, r.scab[q]));
  }
  T.crownM.color.set(col); T.lightM.color.set(col).multiplyScalar(1.18); T.balls.forEach((b) => { b.visible = sc > 0.01; b.scale.setScalar(b.userData.s * sc); });
  T.blosI.visible = bl; if (bl) { const k = SS(r.bloom - 6, r.bloom - 1, q) * (1 - SS(r.bloom + 4, r.bloom + 8, q)); T.crownM.color.set(lerpC(OBSTK.blueteKrone, sp.blos, k * 0.2)); T.lightM.color.set(lerpC(OBSTK.blueteKroneHell, sp.blos, k * 0.3)); T.blosM.color.set(sp.blos); placeBlos(T); }
  // Früchte
  let n = 0, ripe = 0; r.grp.forEach((g) => { if (q < r.bloom + 25 || q > g.hw[1]) return; const left = 1 - cl01((q - g.hw[0]) / Math.max(1, g.hw[1] - g.hw[0])); n += g.n * Math.max(0, left - g.weg.reduce((a, w) => a + (w.d <= q ? w.f : 0), 0)); ripe = Math.max(ripe, SS(g.hw[0] - 30, g.hw[0], q)); });
  const show = n > 0 ? Math.min(36, Math.max(1, Math.round(n > 36 ? 12 + Math.sqrt(n) : n))) : 0, grow = SS(r.bloom + 25, r.bloom + 25 + 0.7 * (r.grp[0].hw[0] - r.bloom - 25), q);
  T.fruitM.color.set(lerpC(sp.unripe, sp.col, ripe));
  { const fk = Math.max(0.55, sc); T.fruits.forEach((f) => { f.p.copy(f.b).addScaledVector(f.v, fk); f.m.position.copy(f.p); }); } // im Herbst wird die Krone kleiner, die Früchte bleiben an ihr
  { const nf = Math.min(show, T.fruits.length), fsy = sp.fruitSy || (t.art === 'birne' ? 1.3 : 1); if (nf > 0 || T.fruitN !== 0) { bQ.identity(); for (let i = 0; i < nf; i++) { const f = T.fruits[i], s2 = f.s * (0.35 + 0.65 * grow), s3 = s2 * fsy; bS.set(s2, s3, s2); T.fruitI.setMatrixAt(i, bM.compose(f.p, bQ, bS)); f.m.scale.set(s2, s3, s2); } T.fruitI.count = nf; T.fruitI.instanceMatrix.needsUpdate = true; } T.fruitN = nf; fruitMode(T); }
  T.ws.forEach((w) => { w.visible = true; });
  const g = treeGeoAt(t, q); return { x: t.x, z: t.z, cy: g.cy, r: g.r * (lf > 0.02 ? 0.75 + 0.25 * lf : 0), H: g.H, T };
};
// Komposthaufen und zweite Kiste (falls angelegt: links rottet es, rechts liegt der reife Kompost). Die Bauart kommt aus dem Katalog KOMPART (59-bauteile.js).
// heapMound zeigt den Füllstand als Hügel, frisch grünbraun, reif fast schwarz; in geschlossenen Kompostern ist er nicht zu sehen.
const heap = new THREE.Group(), heap2 = new THREE.Group(), heapMoundG = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const heapTeil = (G, farbe) => { const body = new THREE.Group(), halt = new THREE.Group(), m = new THREE.Mesh(heapMoundG, new THREE.MeshLambertMaterial({ color: STYLE.c(farbe) })); halt.add(m); G.add(body); G.add(halt); propsG.add(G); G.userData.teil = { body, halt }; return m; };
const heapMound = heapTeil(heap, 'kompostRoh'), heapMound2 = heapTeil(heap2, 'kompostReif');
const heapBau = () => { const art = kompArtK(); heap.visible = GIBT.kompost; if (!art || heap.userData.art === art) return false; heap.userData.art = art; [heap, heap2].forEach((G) => { const { body, halt } = G.userData.teil, m = kompostModell(body, art); halt.position.y = m.y; halt.visible = m.r > 0; halt.scale.setScalar(m.r || 0.01); }); return true; };
// Drehung des Schuppens in Grad um die Hochachse (GARD.shed.rot, Standard 0); Befestigungspunkte: shedPt in 60b-schuppen.js
const shedAngle = () => ((GARD.shed && GARD.shed.rot) || 0) * Math.PI / 180;
const SHED = { x: GARD.shed.x, z: GARD.shed.z, w: 3, d: 2.4, h: 2.07, top: 2.9 }, BARREL = { x: GARD.shed.x + 2.15, z: GARD.shed.z + 0.3 };
const shedG = new THREE.Group(); shedG.position.set(SHED.x, 0, SHED.z); propsG.add(shedG);
// Der Schuppen selbst entsteht in 60b-schuppen.js aus dem Baukasten (GARD.shed.kit)
// Topf mit Pflanze neben der Tür
const potG = new THREE.Group(); { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 12), lam(SZC.topf)); pot.position.y = 0.06; potG.add(pot); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), lam(SZC.topfPflanze)); bush.position.y = 0.19; potG.add(bush); potG.scale.setScalar(2); shedG.add(potG); }
// Nisthilfe für Mauerbienen am Schuppen: Kasten mit hohlen Stängeln
const hotelM = new THREE.Group(); { const bx = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.08), lam(SZC.hotelKasten)); hotelM.add(bx); const tube = lam(SZC.hotelRoehre); for (let q = 0; q < 9; q++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), tube); c.position.set(-0.08 + (q % 3) * 0.08, -0.06 + Math.floor(q / 3) * 0.06, 0.041); hotelM.add(c); } } hotelM.scale.setScalar(1.6); hotelM.visible = false; propsG.add(hotelM);
// Regenspeicher: Bauart aus dem Katalog TANKART (28b-speicher.js), gebaut in 59-bauteile.js; der zweite steht dahinter an der Schuppenwand, unten verbunden
const barrel = new THREE.Group(), barrel2 = new THREE.Group(), barrelB = new THREE.Group(), barrelB2 = new THREE.Group(); barrel.add(barrelB); barrel2.add(barrelB2); propsG.add(barrel); propsG.add(barrel2);
// Riss in der Tonne (vier Seiten, damit man ihn aus jeder Richtung sieht); Breite 1, wird auf den Speicher gestreckt
const crackM = new THREE.Group(); { const m = new THREE.LineBasicMaterial({ color: SZC.fassRing }); [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((a) => { const pts = [[0, 0.9], [0.11, 0.78], [-0.04, 0.65], [0.09, 0.52], [-0.02, 0.4]].map(([u, v]) => new THREE.Vector3(Math.sin(a) + Math.cos(a) * u, v, Math.cos(a) - Math.sin(a) * u)); crackM.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); }); }
crackM.visible = false; barrel.add(crackM);
const hose2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), lam(SZC.fassSchlauch)); hose2.rotation.x = Math.PI / 2; propsG.add(hose2);
const BARREL2 = { x: 0, z: 0 };
const tankBau = () => { barrel.visible = GIBT.speicher; if (!GIBT.speicher) return false; const M = tankMass(), key = M.k + M.h; if (barrel.userData.art === key) return false; barrel.userData.art = key; tankModell(barrelB, M.k); tankModell(barrelB2, M.k); crackM.scale.set(M.hw * 1.01, M.h, M.hd * 1.01); return true; };
// Füllstand zeigen, wo man ihn sieht (IBC, Schauglas, offener Ring)
const tankStand = (f) => [barrelB, barrelB2].forEach((G) => { if (G.userData.stand) G.userData.stand(f); });
// ---------- Beete ----------
const faceColsOf = (b) => {
  const at = (i, j) => b.cells[j * b.nx + i], I = [...Array(b.nx).keys()], J = [...Array(b.nz).keys()], Ir = [...I].reverse(), Jr = [...J].reverse();
  return [J.map((j) => Ir.map((i) => at(i, j))), Jr.map((j) => I.map((i) => at(i, j))), I.map((i) => J.map((j) => at(i, j))), Ir.map((i) => Jr.map((j) => at(i, j)))];
};
const bedObjs = [];
const buildBedMeshes = () => {
  bedObjs.forEach((o) => { scene.remove(o); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }); bedObjs.length = 0;
  BEDS.forEach((b) => {
    const isStein = b.border === 'stein';
    const stoneTop = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones && REG.props.wallStones[0]) || TOPF.sand;
    b.fadeMats = isStein ? [lam(TOPF.schiefer), lam(stoneTop)] : [lam(SZC.ohneTon, { map: woodT }), lam(b.type === 'hoch' ? SZC.hochbeetHolz : SZC.wandHolz)]; b.fade = 1;
    b.box = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.08, b.hh, b.d + 0.08), [0, 0, 1, 0, 0, 0].map((q) => b.fadeMats[q]));
    b.box.position.set(b.x, b.y0 + b.hh / 2 - 0.002, b.z); b.box.userData.bed = b; scene.add(b.box);
    if (isStein) {
      const rockCols = (typeof REG !== 'undefined' && REG && REG.props && REG.props.wallStones) || [TOPF.sand, TOPF.lehm, TOPF.sand, TOPF.schiefer];
      const rimG = new THREE.Group(), TR = bauTeile(rimG);
      const rh = b.type === 'hoch' ? b.hh : Math.max(0.075, b.hh + 0.02);
      const rows = b.type === 'hoch' ? Math.max(2, Math.round(b.hh / 0.14)) : 1;
      let qb = Math.round(Math.abs(b.x * 131 + b.z * 71)) + 9;
      const rrb = () => { qb = (qb * 16807) % 2147483647; return qb / 2147483647; };
      const putRow = (x0, z0, x1, z1, y0, rH) => {
        const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
        const cnt = Math.max(2, Math.round(len / 0.28));
        for (let i = 0; i < cnt; i++) {
          const t = (i + 0.5) / cnt, stL = len / cnt * (0.86 + rrb() * 0.12);
          const sx = x0 + (x1 - x0) * t, sz = z0 + (z1 - z0) * t;
          TR.kasten(horiz ? stL : 0.11, rH * (0.84 + rrb() * 0.24), horiz ? 0.11 : stL, rockCols[Math.floor(rrb() * rockCols.length)], sx, y0 + rH * 0.48, sz, 0, (rrb() - 0.5) * 0.1, 0);
        }
      };
      for (let ry = 0; ry < rows; ry++) {
        const rH = rh / rows, y0 = b.y0 + ry * rH;
        putRow(b.x - b.w / 2 - 0.04, b.z - b.d / 2 - 0.04, b.x + b.w / 2 + 0.04, b.z - b.d / 2 - 0.04, y0, rH);
        putRow(b.x - b.w / 2 - 0.04, b.z + b.d / 2 + 0.04, b.x + b.w / 2 + 0.04, b.z + b.d / 2 + 0.04, y0, rH);
        putRow(b.x - b.w / 2 - 0.04, b.z - b.d / 2, b.x - b.w / 2 - 0.04, b.z + b.d / 2, y0, rH);
        putRow(b.x + b.w / 2 + 0.04, b.z - b.d / 2, b.x + b.w / 2 + 0.04, b.z + b.d / 2, y0, rH);
      }
      TR.fertig();
      scene.add(rimG); bedObjs.push(rimG);
    }
    if (!b.form && (b.border === 'ziegel' || b.border === 'bretter')) { const R = beetRand(b); scene.add(R); bedObjs.push(R); }
    b.soilCv = document.createElement('canvas'); b.soilCv.width = b.nx * 128; b.soilCv.height = b.nz * 128;
    b.soilT = new THREE.CanvasTexture(b.soilCv); b.soilT.anisotropy = 4;
    b.top = new THREE.Mesh(b.form ? formErdeGeo(b) : new THREE.PlaneGeometry(b.w, b.d), bedFeld(b, 'erde') === false ? lam(STYLE.topf.papier) : lam(SZC.ohneTon, { map: b.soilT })); b.fadeMats.push(b.top.material);
    b.top.rotation.x = -Math.PI / 2; b.top.position.set(b.x, b.h + 0.001, b.z); b.top.userData.bed = b; scene.add(b.top);
    b.rootCv = null; b.rootT = null; b.rootBox = null;
    // Regendach über Tomaten und Schneckenkragen als sichtbare Zeichen
    b.roofM = new THREE.Group(); b.roofM.visible = b.roof; scene.add(b.roofM);
    const pm = lam(SZC.beetScheibe, { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), postM = lam(SZC.beetPfosten);
    const rp = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 0.1, b.d * 0.7), pm); rp.rotation.x = -Math.PI / 2 + 0.12; rp.position.set(b.x, b.h + 1.75, b.z - b.d * 0.1); b.roofM.add(rp);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.75, 0.03), postM); m.position.set(b.x + sx * (b.w / 2 + 0.02), b.h + 0.87, b.z + sz * b.d * 0.33 - b.d * 0.1); b.roofM.add(m); });
    const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(b.w + 0.12, 0.05, b.d + 0.12)), new THREE.LineBasicMaterial({ color: SZC.beetLinie })); ring.position.set(b.x, b.h + 0.025, b.z); b.collarRing = ring; ring.visible = b.collar; scene.add(ring);
    // Hügelbeet, Kräuterspirale, Schlüssellochbeet (59c-form-bild.js): Steine und Hölzer statt Bretterrahmen
    { const B = b.form ? null : formBau(b); b.formGez = b.form ? b.formSig : B ? 'bau' + B : ''; b.formM = b.form ? formTeile(b, b.hh) : B ? formBaustelle(b, B[0], B[1]) : new THREE.Group(); b.formM.position.set(b.x, b.y0, b.z); scene.add(b.formM); if (b.form) b.box.material = lam(bedFeld(b, 'erde') === false ? TOPF.schiefer : SZC.wurzelSeite); }
    bedObjs.push(b.box, b.top, ring, b.roofM, b.formM);
    b.faceCols = faceColsOf(b);
  });
};
let sunHours = null, shadeNow = null;
// Laubdecke: ab dem Abdecken bis Jahresende, und im neuen Jahr bis Anfang April, solange das Feld noch leer ist
const winterCover = (c, d) => !phaseOf(c, d) && (actsOf('cover', c.b.id, st.year).some((e) => e.d <= d) || (d < seas('laubdeckeBis') && !!(CARRY[cellKey(c)] || [])[2] && CARRY[cellKey(c)][0] === st.year - 1));
const BEETK = STYLE.g('beet'); // Farben der Beetfläche, Auswahl und Wurzelansicht (00a-stil-pflanzen.js)
const KRANK = 0.15, krankAt = (c) => Math.max(c.hs[dI(st.day)], c.sd[dI(st.day)] * 0.9);
const drawSoil = (b, big) => {
  const g = b.soilCv.getContext('2d'), w = 128;
  b.cells.forEach((c) => {
    const x = c.i * w, y = (b.nz - 1 - c.j) * w;
    let f = (c.i + c.j) % 2 ? GRD.soil[0] : GRD.soil[1];
    if (c.mulch) f = BEETK.mulchA; // eine Farbe je Beet, kein Schachbrett: Felder trennt nur die feine Linie
    if (st.sun && sunHours) { const h = sunHours[c.k]; f = lerpC(BEETK.lichtDunkel, BEETK.lichtHell, cl01((h - 6) / 8)); }
    if (st.soil) f = nCol(nAt(c, st.day));
    if (st.water) f = wCol(wAt(c, st.day));
    if (st.health) f = hCol(krankAt(c));
    g.fillStyle = f; g.fillRect(x, y, w, w);
    if (winterCover(c, st.day) && !(st.sun && sunHours) && !st.soil && !st.water && !st.health) { seed = 7 + c.k; for (let q = 0; q < 26; q++) { const px = x + rnd() * w, py = y + rnd() * w; g.fillStyle = BEETK.laubdecke[q % 4]; g.beginPath(); g.ellipse(px, py, 11, 6, rnd() * Math.PI, 0, 7); g.fill(); } }
    // nasser Boden dunkler, trockener heller und rissig, frischer Kompost als dunkle Krümel (nur in der normalen Ansicht)
    if (!c.mulch && !(st.sun && sunHours) && !st.soil && !st.water && !st.health && cells.length && c.ws) { const sm = soilMood(c, st.day); if (sm.wet) { g.fillStyle = 'rgba(' + BEETK.nass + ',' + (0.28 * sm.wet).toFixed(2) + ')'; g.fillRect(x, y, w, w); } if (sm.dry) { g.fillStyle = 'rgba(' + BEETK.trocken + ',' + (0.3 * sm.dry).toFixed(2) + ')'; g.fillRect(x, y, w, w); if (sm.dry > 0.5) { g.strokeStyle = BEETK.riss; g.lineWidth = 2; seed = 11 + c.k; for (let q = 0; q < 4; q++) { let px = x + rnd() * w, py = y + rnd() * w; g.beginPath(); g.moveTo(px, py); for (let s2 = 0; s2 < 3; s2++) { px += (rnd() - 0.5) * 40; py += (rnd() - 0.5) * 40; g.lineTo(px, py); } g.stroke(); } } } if (sm.comp) { seed = 19 + c.k; g.fillStyle = BEETK.kompost; for (let q = 0; q < 30; q++) { g.beginPath(); g.arc(x + rnd() * w, y + rnd() * w, 2 + rnd() * 3, 0, 6.3); g.fill(); } } }
    if (c.mulch && !(st.sun && sunHours) && !st.soil && !st.water && !st.health) { g.strokeStyle = BEETK.mulchStrich; g.lineWidth = 3; seed = 3 + c.k; for (let q = 0; q < 14; q++) { const px = x + rnd() * w, py = y + rnd() * w, a = rnd() * Math.PI; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * 22, py + Math.sin(a) * 22); g.stroke(); } }
    if (st.sun && shadeNow && shadeNow[c.k]) { g.fillStyle = BEETK.schattenZelle; g.fillRect(x, y, w, w); }
    g.strokeStyle = BEETK.zellRand; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, w - 3, w - 3);
    if (phaseOf(c, st.day) && ((st.health && krankAt(c) > KRANK) || (st.water && wAt(c, st.day) < 0.45))) { g.strokeStyle = BEETK.schriftDunkel; g.lineWidth = 9; g.strokeRect(x + 10, y + 10, w - 20, w - 20); } // hier fehlt etwas
    // Punkt 159: kleines Stecketikett auf leeren Feldern mit vorgemerkter Pflanze (bei gleichen Nachbarn links nur eins je Gruppe)
    if (!phaseOf(c, st.day) && !(st.sun && sunHours) && !st.soil && !st.water && !st.health) {
      const nx = c.plan && c.plan.find((q) => q.a > st.day);
      if (nx) {
        const left = b.cells.find((o) => o.i === c.i - 1 && o.j === c.j);
        const lnx = left && !phaseOf(left, st.day) && left.plan && left.plan.find((q) => q.a > st.day);
        if (!lnx || lnx.k !== nx.k || lnx.a !== nx.a) {
          const stk = BEETK.stab || TOPF.holz;
          const card = TOPF.papier;
          const mx = x + w * 0.5, my = y + w * 0.58;
          g.save();
          g.strokeStyle = stk; g.lineWidth = 5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(mx, my + 24); g.lineTo(mx, my - 4); g.stroke();
          g.fillStyle = card; g.strokeStyle = TOPF.tinte; g.lineWidth = 2.5;
          g.beginPath(); g.roundRect(mx - 17, my - 26, 34, 24, 4); g.fill(); g.stroke();
          g.fillStyle = (typeof COL !== 'undefined' && COL[nx.k]) || TOPF.oliv;
          g.beginPath(); g.arc(mx, my - 14, 7, 0, Math.PI * 2); g.fill();
          g.restore();
        }
      }
    }
    if (st.water && big) { const v = wAt(c, st.day); g.fillStyle = v > 0.55 ? BEETK.schriftHell : BEETK.schriftDunkel; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(Math.round(v * 100) + ' %', x + 10, y + w - 12); }
    if (st.soil && big) { const v = nAt(c, st.day); g.fillStyle = v > 9 ? BEETK.schriftHell : BEETK.schriftDunkel; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(v.toFixed(1).replace('.', ','), x + 10, y + w - 12); }
    if (st.sun && sunHours && big) { g.fillStyle = BEETK.schriftHell; g.font = '700 26px Manrope, sans-serif'; g.textAlign = 'left'; g.fillText(sunHours[c.k].toFixed(1).replace('.', ',') + ' h', x + 10, y + w - 12); }
  });
  b.soilT.needsUpdate = true;
};
// Wurzeln
const drawRoot = (g, k, p, d, x0, cw, pxm, col, a, sel) => {
  const dep = (p.root[0] + (p.root[1] - p.root[0]) * SS(p.a, p.m + 25, d)) / 100 * pxm, gr = SS(p.a, p.m, d);
  g.globalAlpha = a; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  const w = (v) => v * (sel ? 1.35 : 1);
  if (k === 'C') { g.fillStyle = BEETK.wurzelMoehre; const r = 0.03 * pxm * gr + 3; g.beginPath(); g.moveTo(x0 - r, 0); g.quadraticCurveTo(x0 - r * 0.8, dep * 0.25, x0, dep * 0.5); g.quadraticCurveTo(x0 + r * 0.8, dep * 0.25, x0 + r, 0); g.closePath(); g.fill(); g.lineWidth = w(2); g.beginPath(); g.moveTo(x0, dep * 0.48); g.lineTo(x0 + 2, dep); g.stroke(); for (let s = 0; s < 5; s++) { const y = dep * (0.55 + s * 0.09), sd = s % 2 ? 1 : -1; g.lineWidth = w(1.2); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sd * 12, y + 10); g.stroke(); } g.globalAlpha = 1; return; }
  if (k === 'P' || k === 'u') { // Kartoffel, Topinambur: Büschelwurzeln plus Knollen an Stolonen
    g.lineWidth = w(2); for (let s = 0; s < 9; s++) { const t = s / 8 - 0.5; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + t * cw * 0.3, dep * 0.5, x0 + t * cw * 0.7, dep * (0.75 + 0.25 * Math.cos(t * 2.6))); g.stroke(); }
    const tub = SS(p.a + 50, p.m, d); if (tub > 0.05) { g.fillStyle = BEETK.wurzelKnolle; [[-0.32, 0.22], [0.3, 0.26], [-0.12, 0.36], [0.16, 0.16], [0.02, 0.3]].forEach(([fx, fy]) => { g.beginPath(); g.ellipse(x0 + fx * cw, fy * pxm * 0.6, 4 + 13 * tub, 3 + 9 * tub, 0.3, 0, 7); g.fill(); }); }
    g.globalAlpha = 1; return;
  }
  if (k === 'Z' || k === 'G' || k === 'S' || k === 'F' || k === 'b' || k === 'R' || k === 'L') { const n = k === 'Z' || k === 'L' ? 13 : 10; g.lineWidth = w(k === 'Z' || k === 'L' ? 2.2 : 2); for (let s = 0; s < n; s++) { const t = s / (n - 1) - 0.5, ex = x0 + t * cw * (k === 'Z' || k === 'L' ? 0.5 : 0.85), ey = dep * (0.7 + 0.3 * Math.cos(t * 2.6)); g.beginPath(); g.moveTo(x0 + t * 6, 0); g.bezierCurveTo(x0 + t * cw * 0.15, ey * 0.35, ex - t * 8, ey * 0.7, ex, ey); g.stroke(); } g.globalAlpha = 1; return; }
  const wide = k === 'T' ? 0.42 : k === 'Q' || k === 'Y' ? 0.5 : k === 'B' || k === 'B2' || k === 'B2p' ? 0.2 : 0.16, spr = wide * pxm * (0.45 + 0.55 * gr);
  g.lineWidth = w(k === 'T' || k === 'Q' ? 5 : 3.6); g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + 7, dep * 0.3, x0 - 6, dep * 0.65, x0 + 2, dep); g.stroke();
  const n2 = k === 'T' || k === 'Q' ? 9 : 6;
  for (let s = 0; s < n2; s++) {
    const f = (s + 0.7) / (n2 + 0.5), sd = s % 2 ? 1 : -1, sp = spr * (1 - f * 0.6), y = dep * f * 0.9, ex = x0 + sd * sp, ey = y + dep * 0.22;
    g.lineWidth = w(k === 'T' ? 2.8 : 2.2); g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + sd * sp * 0.55, y + 3, ex, ey); g.stroke();
    g.lineWidth = w(1.3); g.beginPath(); g.moveTo(x0 + sd * sp * 0.6, y + dep * 0.06); g.quadraticCurveTo(x0 + sd * sp * 0.7, y + dep * 0.14, x0 + sd * sp * 0.5, y + dep * 0.24); g.stroke();
  }
  if ((k === 'B' || k === 'B2' || k === 'B2p') && d > 160) { g.fillStyle = BEETK.wurzelBohne; for (let s = 0; s < 8; s++) { g.beginPath(); g.arc(x0 + (s % 2 ? 1 : -1) * (8 + s * 5), dep * (0.18 + s * 0.08), 4.5, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
};
const ensureRootBox = (b) => {
  if (b.rootBox) return;
  b.rootCv = [0, 1, 2, 3].map((q) => { const c = document.createElement('canvas'); c.width = (q < 2 ? b.nz : b.nx) * 128; c.height = 512; return c; });
  b.rootT = b.rootCv.map((c) => new THREE.CanvasTexture(c));
  const rm = b.rootT.map((t) => lam(SZC.ohneTon, { map: t }));
  b.rootBox = new THREE.Mesh(new THREE.BoxGeometry(b.w, RD, b.d), [rm[0], rm[1], lam(SZC.wurzelSeite), lam(SZC.wurzelBoden), rm[2], rm[3]]);
  b.rootBox.position.set(b.x, b.h - RD / 2 - 0.003, b.z); b.rootBox.visible = false; scene.add(b.rootBox);
  bedObjs.push(b.rootBox);
};
const drawRoots = (b, d) => {
  ensureRootBox(b);
  b.rootCv.forEach((c, q) => {
    const g = c.getContext('2d'), W = c.width, H = c.height, pxm = H / RD, cols = b.faceCols[q], cw = W / cols.length;
    [[0, 0.25, BEETK.erde0], [0.25, 0.55, BEETK.erde1], [0.55, 0.85, BEETK.erde2], [0.85, RD, BEETK.erde3]].forEach(([a, bb, col]) => { g.fillStyle = col; g.fillRect(0, a * pxm, W, (bb - a) * pxm + 1); });
    seed = 7 + q; for (let s = 0; s < 90; s++) { g.fillStyle = BEETK.erdeKruemel; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 2 + rnd() * 4, 1.4 + rnd() * 2, 0, 0, 7); g.fill(); }
    const depth = cols[0].length;
    for (let k = depth - 1; k >= 0; k--) cols.forEach((col, n) => {
      const cell = col[k], p = phaseOf(cell, d); if (!p) return;
      const sel = st.sel === cell.k, a = k === 0 ? 1 : Math.max(0.1, 0.34 - k * 0.06);
      drawRoot(g, p.k, p, d, (n + 0.5) * cw, cw, pxm, sel ? BEETK.wurzelWahl : k === 0 ? BEETK.wurzelOben : BEETK.wurzel, sel ? 1 : a, sel);
    });
    g.fillStyle = BEETK.tiefeSchrift; g.font = '700 22px Manrope, sans-serif'; g.textAlign = 'left';
    [30, 60, 90].forEach((cmv) => { const y = cmv / 100 * pxm; g.fillRect(0, y - 1, 18, 3); g.fillText(cmv + ' cm', 24, y + 8); });
    b.rootT[q].needsUpdate = true;
  });
};
// Pflanzen
const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, SZC.schattenKern); gr.addColorStop(1, SZC.schattenAus); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const plantG = new THREE.Group(); scene.add(plantG);
const stakeGeo = new THREE.BoxGeometry(0.022, 1.5, 0.022), stakeM = lam(BEETK.stab), unitPlane = new THREE.PlaneGeometry(1, 1);
const buildCellMeshes = () => {
  plantG.children.forEach((o) => STYLE.brettWeg(o)); // Schattenwerfer der alten Tafeln aufräumen
  while (plantG.children.length) plantG.remove(plantG.children[0]);
  cells.forEach((c) => {
    const y = c.h;
    c.spr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false }));
    c.spr.position.set(c.x, y, c.z); c.spr.userData.cell = c; plantG.add(c.spr);
    c.topm = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, depthWrite: false }));
    c.topm.rotation.x = -Math.PI / 2; c.topm.position.set(c.x, y + 0.004, c.z); plantG.add(c.topm);
    STYLE.brett(c.spr, { art: 'sprite', schatten: true, alt: c.topm, fest: true }); STYLE.brett(c.topm); // Bildtafeln im Licht (nur papier)
    c.blob = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }));
    c.blob.rotation.x = -Math.PI / 2; c.blob.position.set(c.x + 0.02, y + 0.002, c.z + 0.02); plantG.add(c.blob);
    c.stake = new THREE.Mesh(stakeGeo, stakeM); c.stake.position.set(c.x - 0.06, y + 0.75, c.z + 0.04); c.stake.visible = false; plantG.add(c.stake); if (THAUS && c.b.huelle && c.b.huelle.raum) { c.stake.scale.set(0.35, 1.15, 0.35); c.stake.position.y = y + 0.86; } // Schnur statt Stab
    c.shadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: SZC.schattenZelle, transparent: true, opacity: 0.2, depthWrite: false }));
    c.shadow.visible = false; plantG.add(c.shadow);
  });
  // C3-5 (nur papier): Pflanzen und Fußschatten zeichnet das gemeinsame Netz (54-pflanzen-papier.js); die Einzeltafeln bleiben als unsichtbare Träger für Größe, Lage, Treffer und Schattenwerfer
  if (pbInit()) cells.forEach((c) => { [c.spr, c.topm, c.blob].forEach((o) => { o.material.visible = false; }); });
};
const selRing = (() => { const o = CELL / 2 - 0.006, i = o - 0.018, sh = new THREE.Shape([new THREE.Vector2(-o, -o), new THREE.Vector2(o, -o), new THREE.Vector2(o, o), new THREE.Vector2(-o, o)]); sh.holes.push(new THREE.Path([new THREE.Vector2(-i, -i), new THREE.Vector2(-i, i), new THREE.Vector2(i, i), new THREE.Vector2(i, -i)])); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: SZC.markeRot, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; })();
scene.add(selRing);
// Platzbedarf der gewählten Pflanze als Kreis (Fläche wie empfohlener Abstand)
const spaceRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 56), new THREE.MeshBasicMaterial({ color: SZC.ringGut, transparent: true, opacity: 0.8, depthWrite: false }));
// Zu eng: derselbe Kreis gestrichelt, damit er nicht nur an der Farbe zu erkennen ist
const ringGanz = spaceRing.geometry, ringStrich = ringGanz.clone(); ringStrich.setIndex([...ringGanz.index.array].filter((_, i) => Math.floor(i / 6) % 4 < 2));
spaceRing.rotation.x = -Math.PI / 2; spaceRing.visible = false; scene.add(spaceRing);
// Sonne
const sunVec = (s) => new THREE.Vector3(Math.sin(s.az) * Math.cos(s.el), Math.sin(s.el), -Math.cos(s.az) * Math.cos(s.el));
const sunG = new THREE.Group(); scene.add(sunG); sunG.visible = false;
const arcLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: STYLE.c('sonnenbahn') })); sunG.add(arcLine);
const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = STYLE.c('sonneStrahl'); g.lineWidth = 7; for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); } g.fillStyle = STYLE.c('sonneScheibe'); g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })(), depthTest: false }));
sunG.add(sunDisc);
let treeNow = []; // Kronen heute: Mitte, Radius mit Laub
// Schatten von Hecken und Schuppen auf dem Rasen (nur in der Sonnenansicht)
const wallShadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: STYLE.c('schatten'), transparent: true, opacity: 0.22, depthWrite: false })); wallShadow.rotation.x = -Math.PI / 2; wallShadow.position.y = 0.004; wallShadow.visible = false; scene.add(wallShadow);
// Polygon auf das Rasenrechteck zuschneiden (Sutherland-Hodgman), Punkte als (x, -z)
const clipLawn = (pts) => {
  const x0 = LAWN.x - LAWN.w / 2 + 0.05, x1 = LAWN.x + LAWN.w / 2 - 0.05, y0 = -(LAWN.z + LAWN.d / 2 - 0.05), y1 = -(LAWN.z - LAWN.d / 2 + 0.05);
  const edges = [[(p) => p.x >= x0, (a, b) => new THREE.Vector2(x0, a.y + (b.y - a.y) * (x0 - a.x) / (b.x - a.x))], [(p) => p.x <= x1, (a, b) => new THREE.Vector2(x1, a.y + (b.y - a.y) * (x1 - a.x) / (b.x - a.x))], [(p) => p.y >= y0, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y0 - a.y) / (b.y - a.y), y0)], [(p) => p.y <= y1, (a, b) => new THREE.Vector2(a.x + (b.x - a.x) * (y1 - a.y) / (b.y - a.y), y1)]];
  let out = pts;
  edges.forEach(([inside, cut]) => { const inp = out; out = []; inp.forEach((cur, i) => { const prev = inp[(i + inp.length - 1) % inp.length]; if (inside(cur)) { if (!inside(prev)) out.push(cut(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cut(prev, cur)); }); });
  return out;
};
const treeBlocks = (px, py, pz, ex, ey, ez) => treeNow.some((tr) => { if (tr.r <= 0) return false; const cx = tr.x - px, cy = tr.cy - py, cz = tr.z - pz, t = cx * ex + cy * ey + cz * ez; return t > 0 && cx * cx + cy * cy + cz * cz - t * t < tr.r * tr.r; });
// Ausblenden, was in Beet- und Pflanzenansicht vor dem Beet steht
const fadeMats = (obj) => { const out = []; obj.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!out.includes(m)) out.push(m); }); }); return out; };
const FADERS = [
  { k: 'heap', c: new THREE.Vector3(), r: 0.6, mats: [], fade: 1 },
  { k: 'heap2', c: new THREE.Vector3(), r: 0.6, mats: [], fade: 1 },
  { k: 'tonne', c: new THREE.Vector3(), r: 0.55, mats: [], fade: 1 },
  { k: 'shed', c: new THREE.Vector3(), r: 1.9, mats: fadeMats(shedG), fade: 1 }
];
const placeProps = () => {
  dropTrees3(); GARD.trees.forEach((t) => buildTree3(t, groupsAt(t, st.day)));
  if (heapBau()) [[0, heap], [1, heap2]].forEach(([i, G]) => { FADERS[i].mats = fadeMats(G); FADERS[i].shown = null; });
  heap.position.set(GARD.heap.x, 0, GARD.heap.z); FADERS[0].c.set(GARD.heap.x, 0.35, GARD.heap.z);
  heap2.visible = !!GARD.heap2; if (GARD.heap2) { heap2.position.set(GARD.heap2.x, 0, GARD.heap2.z); FADERS[1].c.set(GARD.heap2.x, 0.35, GARD.heap2.z); }
  if (tankBau()) { FADERS[2].mats = fadeMats(barrel).concat(fadeMats(barrel2), fadeMats(hose2)); FADERS[2].shown = null; }
  const Tk = tankMass(), frei = Tk.frei && GARD.tankAt, paar = !!GARD.tank2 && !Tk.frei, ab = 2 * Tk.hd + (Tk.k === 'zisterne' ? 0.16 : 0.06);
  SHED.x = GARD.shed.x; SHED.z = GARD.shed.z; const am = shedW(SHED.w / 2 + Tk.off, 0.3), zwei = shedW(SHED.w / 2 + Tk.off, 0.3 - ab); BARREL.x = frei ? GARD.tankAt.x : am[0]; BARREL.z = frei ? GARD.tankAt.z : am[1];
  shedG.position.set(SHED.x, 0, SHED.z); shedG.rotation.y = shedAngle(); barrel.position.set(BARREL.x, 0, BARREL.z); barrel.rotation.y = barrel2.rotation.y = amHaus() || frei ? 0 : shedAngle();
  BARREL2.x = zwei[0]; BARREL2.z = zwei[1]; barrel2.visible = hose2.visible = paar; barrel2.position.set(BARREL2.x, 0, BARREL2.z);
  { const [hx, hz] = shedW(SHED.w / 2 + Tk.off + Tk.hw * 0.75, 0.3 - ab / 2); hose2.position.set(hx, 0.12, hz); hose2.rotation.z = shedAngle(); } hose2.scale.y = ab * 0.8; FADERS[2].r = Math.max(0.55, Tk.hw);
  FADERS[2].c.set(BARREL.x, Tk.h / 2, BARREL.z); if (amHaus()) { FADERS[3].c.set(SHED.x + 0.3, 2.2, SHED.z); FADERS[3].r = SHED.w / 2; } else FADERS[3].c.set(SHED.x, 1.3, SHED.z); hotelM.visible = !!GARD.hotel; { const [hx, hz] = amHaus() ? shedW(-SHED.w / 2 + 1.15, -SHED.d / 2 + 0.1) : shedW(0.18 * SHED.w, SHED.d / 2 + 0.08); hotelM.position.set(hx, GIBT.huette ? SHED.h - 0.5 : SHED.h + 0.17, hz); hotelM.rotation.y = shedAngle(); }
};
// Garten neu aufbauen (nach Bearbeiten, Laden, Zurücksetzen)
const rebuildScene = () => { buildGround(); placeProps(); buildBedMeshes(); buildCellMeshes(); };
rebuildScene();
// Ausblenden, zwei Gründe: fade = steht vor dem gewählten Beet (Beet- und Pflanzenansicht, sofort, fast ganz);
// fw = verdeckt im Cozy-Modus Figur oder Katze (gleitet weich, nur halb: der Umriss bleibt zu sehen). Gezeigt wird das Kleinere.
const FADEW = 0.4;
const treeMats = (T) => [T.barkM, T.wsM, T.crownM, T.fruitM, T.lightM, T.blosM];
// Schnee auf einem durchscheinenden Dach: Er wird zuerst gezeichnet und merkt sich seine Fläche (Stencil), Ziegel und Wände lassen sie frei
const schneeDeckt = (m, an) => { m.stencilWrite = an; m.stencilRef = 1; m.stencilFunc = m.userData.schnee ? THREE.AlwaysStencilFunc : THREE.NotEqualStencilFunc; m.stencilZPass = m.userData.schnee ? THREE.ReplaceStencilOp : THREE.KeepStencilOp; };
const showFade = (o, mats) => { const f = Math.min(o.fade, o.fw == null ? 1 : o.fw); if (f === o.shown) return; o.shown = f; const tr = f < 1, sn = mats.some((m) => m.userData.schnee); mats.forEach((m) => { if (sn) schneeDeckt(m, tr); m.opacity = f; m.depthWrite = f > 0.5; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } }); };
// Auswahl hervorheben: ist ein Beet, ein Baum oder ein Ding im Garten gewählt (oder zeigt man in der Aufgabenliste darauf),
// wird alles andere etwas blasser. Ziel: { b: Beet-ID } | { bs: [Beet-IDs] } | { tr: Baum-ID } | { x: 'tonne' | 'heap' | 'heap2' | 'shed' }
const SELDIM = 0.55;
let hoverT = null, selOff = false; // selOff: Vorschaubilder im Zeitstreifen ohne Hervorhebung
const selTarget = () => selOff ? null : hoverT || (toolArm ? { bs: toolZug && toolZug.bs.length ? toolZug.bs.map((b) => b.id) : BEDS.filter((b) => toolGeht(toolArm, b)).map((b) => b.id) } : st.watch || (isCozy() && st.roots) ? null : st.tsel ? { tr: st.tsel } : st.lvl !== 'garden' && BEDS[st.bed] ? { b: BEDS[st.bed].id } : null);
const setHover = (t) => { if (JSON.stringify(t) === JSON.stringify(hoverT)) return; hoverT = t; applyCam(); };
const updFade = () => {
  const dir = camDir(st.az, st.el), on = st.lvl !== 'garden', sel = selTarget(), dim = (hit) => (sel && !hit ? SELDIM : 1);
  const occ = (c, r, f) => { if (!on) return 1; const b = f, d = c.clone().sub(new THREE.Vector3(b.x, b.h + 0.3, b.z)), t = d.dot(dir); if (t <= 0) return 1; const perp = d.sub(dir.clone().multiplyScalar(t)).length(); return perp < r + Math.hypot(b.w, b.d) * 0.42 + 0.1 ? 0.16 : 1; };
  const fb = BEDS[st.bed];
  Object.values(TREES3).forEach((T) => { const g = treeGeoAt(T.t, st.day); T.fade = Math.min(occ(new THREE.Vector3(T.t.x, g.cy, T.t.z), g.r * 1.1, fb), dim(sel && sel.tr === T.t.id)); showFade(T, treeMats(T)); if (T.fruitN != null) fruitMode(T); });
  FADERS.forEach((F) => { F.fade = Math.min(occ(F.c, F.r, fb), dim(sel && sel.x === F.k)); showFade(F, F.mats); });
  BEDS.forEach((b) => { const sd = dim(sel && (sel.b === b.id || (sel.bs && sel.bs.includes(b.id)))), f = Math.min(b === fb ? 1 : occ(new THREE.Vector3(b.x, b.h + 0.2, b.z), Math.hypot(b.w, b.d) * 0.42, fb), sd); b.sdim = sd < 1; if (f !== b.fade) { b.fade = f; b.fadeMats.forEach((m) => { m.opacity = f; m.transparent = f < 1; m.depthWrite = f > 0.5; m.needsUpdate = true; }); } });
};
// verdeckt die Kugel (Mitte c, Radius r) den Punkt p von der Kamera aus? m: halbe Breite dessen, was dahinter steht
const hides = (c, r, p, dir, m) => { const d = c.clone().sub(p), t = d.dot(dir); return t > 0 && d.sub(dir.clone().multiplyScalar(t)).length() < r + m; };
let fwT = 0, fadeErr = 0;
const fadeTick = (t, dt) => {
  if (t > fwT) {
    fwT = t + 120;
    const dir = camDir(st.az, st.el), ps = (isCozy() ? threats() : []).map(([x, z, k]) => (k === 'fig' ? [new THREE.Vector3(x, CHRH * 0.5, z), 0.3] : [new THREE.Vector3(x, 0.12, z), 0.12]));
    const want = (c, r) => (ps.some(([p, m]) => hides(c, r, p, dir, m)) ? FADEW : 1);
    const up = isCozy() && FIG.climb ? nearTree(FIG.climb.x, FIG.climb.z) : null; // auf der Leiter: die Figur steckt in der Krone
    Object.values(TREES3).forEach((T) => { const g = treeGeoAt(T.t, st.day), stem = Math.max(0.25, (g.cy - g.r) / 2);
      T.fwT = T.t === up ? FADEW : Math.min(want(new THREE.Vector3(T.t.x, g.cy, T.t.z), g.r), want(new THREE.Vector3(T.t.x, stem, T.t.z), 0.1)); });
    FADERS.forEach((F) => { F.fwT = want(F.c, F.r); });
  }
  const k = REDUCE ? 1 : Math.min(1, dt * 5);
  const glide = (o) => { const to = o.fwT == null ? 1 : o.fwT, cur = o.fw == null ? 1 : o.fw; if (cur === to) return; const n = cur + (to - cur) * k; o.fw = Math.abs(n - to) < 0.02 ? to : n; };
  Object.values(TREES3).forEach((T) => { glide(T); showFade(T, treeMats(T)); });
  FADERS.forEach((F) => { glide(F); showFade(F, F.mats); });
};
