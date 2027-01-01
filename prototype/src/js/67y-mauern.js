// ---------- Bild: der Hang über dem Garten mit vier Terrassen und ihren Mauern, samstags mit Helfern (28w-mauern.js) ----------
const mauerG = new THREE.Group(), mauerF = new THREE.Group(); scene.add(mauerG); scene.add(mauerF); let mauerK = '', mauerY = 0; // mauerF: Erde unter dem Hang, wenn er sich duckt; mauerY: Oberkante der Gartenmauer
const HANGT = 1.7, HANGH = 0.85; // Tiefe und Höhe einer Terrasse am Hang
const mauerBild = () => {
  const M = mauerV(), S = REG.mauern.stufen, L = GARD.lawn, w = L.w + 0.5 + blockWest(), F = TOPF, ty = GEL.terrasse ? GEL.terrasse.y : 0, t3 = t3Tiefe(), da = landG.children.length > 0, steine = (REG.props && REG.props.wallStones) || [F.sand, F.lehm];
  const y0 = (t3 ? ty + T3H : ty) + 1.25, T = bauTeile(mauerG); let q = 211; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  mauerG.position.x = mauerF.position.x = -blockWest() / 2; mauerY = y0; let zA = null;
  let z = -0.2 - L.d / 2 - 0.4, y = y0; const fertig = zweckStufe(S, M.m).i;
  for (let i = t3 ? 1 : 0; i <= S.length; i++) {
    const streifen = i === 0 && da, tief = streifen ? landDef().m + 0.02 : i === S.length ? 0.9 : HANGT, frei = i < fertig || (i === 0 && fertig > 0);
    if (!streifen) {
      if (zA == null) zA = z;
      if (i === S.length && typeof rrectN === 'function') {
        const rr = Math.min(1.05, tief - 0.05), sh = rrectN(w, tief, rr);
        const geo = new THREE.ExtrudeGeometry(sh, { depth: y + 0.14, bevelEnabled: false, curveSegments: 10 });
        const tm = new THREE.Mesh(geo, matFarbe('wiese'));
        tm.rotation.x = Math.PI / 2;
        tm.position.set(0, y, z - tief / 2);
        tm.castShadow = true; tm.receiveShadow = true;
        mauerG.add(tm);
      } else {
        T.kasten(w, y + 0.14, tief, 'wiese', 0, (y - 0.14) / 2, z - tief / 2);
      }
      if (frei) hangPflanzen(T, i, w, y, z - tief / 2, r); else for (let k = 0; k < w * (i === S.length ? 2.2 : 2.6); k++) { const h = 0.16 + r() * 0.3, g = new THREE.IcosahedronGeometry(h, 0); g.scale(1.25, 0.8, 1); T.geo(g, [F.waldgruen, F.oliv, F.waldgruen + '|1.15'][k % 3], (r() - 0.5) * (w - 0.5), y + h * 0.5, z - 0.3 - r() * (tief - 0.6), r(), r() * 3, 0); } }
    z -= tief; if (i === S.length) break;
    const von = i ? S[i - 1][0] : 0, teil = Math.max(0, Math.min(1, (M.m - von) / (S[i][0] - von))), bis = -w / 2 + w * teil, lagen = 4, lh = HANGH / lagen; // Mauer hinter dieser Terrasse: links neu, rechts eingefallen
    T.kasten(w - 0.08, HANGH, 0.3, F.holz, 0, y + HANGH / 2 - 0.03, z - 0.2);
    for (let k = 0; k < lagen; k++) for (let x = -w / 2; x < w / 2;) { const b = Math.min(0.34 + r() * 0.36, w / 2 - x), steht = x + b / 2 < bis || r() < 0.5 - k * 0.28; if (steht) T.kasten(b - 0.015, lh * 0.94, 0.26, steine[Math.floor(r() * steine.length)], x + b / 2, y + lh * (k + 0.5), z + 0.04 + (r() - 0.5) * 0.03); x += b; }
    if (teil > 0) T.kasten(bis + w / 2, 0.05, 0.34, F.sand, (bis - w / 2) / 2, y + HANGH + 0.015, z + 0.02);
    for (let x = bis + 0.2; x < w / 2 - 0.1; x += 0.24) { const g = new THREE.DodecahedronGeometry(0.09 + r() * 0.09, 0); T.geo(g, steine[Math.floor(r() * steine.length)], x, y + 0.06 + r() * 0.12, z + 0.26 + r() * 0.24, r() * 3, r() * 3, 0); }
    y += HANGH;
  }
  { const zE = z, geo = new THREE.ExtrudeGeometry(rrectN(w, zA - zE, 0.85), { depth: y0 + 0.14, bevelEnabled: false, curveSegments: 10 }), m = new THREE.Mesh(geo, matFarbe('wiese')); m.rotation.x = Math.PI / 2; m.position.set(0, y0 - 0.02, (zA + zE) / 2); m.receiveShadow = true; mauerF.add(m); }
  T.fertig(); // Steinhaufen für den nächsten Samstag, am Fuß der Hangmauer
};
// Was auf einer geretteten Terrasse wächst: 1 Oliven, 2 Wein, 3 Zitronen; die unterste gehört dem Garten
const hangPflanzen = (T, i, w, y, z, r) => {
  const F = TOPF, n = Math.floor(w / (i === 2 ? 0.8 : 1.9)); for (let k = 0; k < n; k++) { const x = -w / 2 + (k + 0.5) * w / n;
    if (i === 2) { T.rund(0.025, 0.03, 0.75, 6, F.holz, x, y + 0.37, z); T.kasten(w / n * 0.9, 0.34, 0.16, k % 2 ? F.waldgruen : F.waldgruen + '|1.15', x, y + 0.55, z, 0, 0, (r() - 0.5) * 0.1); }
    else if (i) { T.rund(0.05, 0.08, 0.45, 7, F.holz, x, y + 0.22, z, (r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.3); for (let m = 0; m < 3; m++) { const g = new THREE.IcosahedronGeometry(0.3 + r() * 0.08, 0); g.scale(1.1, 0.8, 1); T.geo(g, i === 1 ? F.oliv : F.waldgruen, x + (m - 1) * 0.22, y + 0.62 + (m % 2) * 0.16, z + (r() - 0.5) * 0.2, 0, r() * 3, 0); } if (i === 3) for (let m = 0; m < 5; m++) T.geo(new THREE.IcosahedronGeometry(0.045, 0), F.ocker, x + (r() - 0.5) * 0.7, y + 0.5 + r() * 0.35, z + 0.32, 0, 0, 0); } }
};
// Helfer: am Arbeitstag stehen und knien sie an der Hangmauer
const HELFER = []; let helfT = -1;
const helferTick = (t) => {
  const M = mauernAn() && !st.roots && st.lvl === 'garden' ? GARD.mauer : null, tag = M ? tagNr(st.year, Math.floor(st.day)) : 0, n = M && M.z[0] === tag ? Math.min(5, M.z[1]) : 0; if (!n && !HELFER.some((p) => p.m.visible)) return;
  if (helfT !== tag) { helfT = tag; HELFER.forEach((p) => { Object.values(p.tex).forEach((x) => x.dispose()); p.tex = {}; }); }
  for (let i = 0; i < Math.max(n, HELFER.length); i++) {
    let p = HELFER[i]; if (!p) { p = HELFER[i] = { m: mkFlat(1, 1), tex: {} }; p.ch = Object.assign(sanChr(chrRandom('')), { wetter: true, extra: 'keins', over: 'keins' }); } if (i >= n) { p.m.visible = false; continue; }
    const f = REDUCE ? 0 : Math.floor(t / 420 + i * 0.7) % 2, pose = i % 3 === 1 ? 'basket' : i % 3 ? 'stand' : 'kneel', h = CHRH * (0.93 + (i % 3) * 0.04), ty = GEL.terrasse ? GEL.terrasse.y : 0, z0 = -0.2 - GARD.lawn.d / 2;
    p.m.userData.w = h * CW / CH; p.m.userData.h = h; p.m.userData.face = i % 2 ? -1 : 1; showFlat(p.m, (i - (n - 1) / 2) * 0.85 - 0.7, t3Tiefe() ? ty + T3H : ty, z0 + 0.55 + (i % 2) * 0.35, passantTex(p, pose, f, 0));
  }
};
const mauerTick = (t) => {
  const an = mauernAn() && !st.roots, S = an && REG.mauern.stufen, key = an ? [Math.floor(mauerV().m * 2), GARD.lawn.w, GARD.lawn.d, t3Tiefe(), landG.children.length > 0, REGK, S.length].join('|') : '';
  if (key !== mauerK) { mauerK = key; teileWeg(mauerG); teileWeg(mauerF); if (an) mauerBild(); }
  // Von hinten gesehen duckt sich der Hang bis knapp über die Gartenmauer: Er bleibt oberhalb der Mauer, verdeckt aber den Garten nicht
  if (an) { const c = camDir(st.az, st.el), s = -c.z > 0.05 ? 0.22 : 1; if (mauerG.scale.y !== s) { mauerG.scale.y = s; mauerG.position.y = mauerY * (1 - s); } mauerF.visible = s < 1; }
  helferTick(t);
};
