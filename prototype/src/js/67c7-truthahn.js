// ---------- Truthühner: Zeichnung, Unterstand, Verhalten ----------
NBILD.truthahn = {
  w: 0.62, h: 0.54, zaun: 'rohr', laut: [[520, 380, 0.06, 'triangle', 1], [500, 360, 0.06, 'triangle', 1], [480, 340, 0.06, 'triangle', 0.9], [460, 320, 0.06, 'triangle', 0.8], [430, 300, 0.1, 'triangle', 0.7]],
  key: () => Math.min(5, SIM && SIM.nutz ? nutzLiegt('putenei') : 0),
  // farben im Paket: [Leib, Schwanz]; der Hahn (f = 0) schlägt manchmal ein Rad
  zeichne(g, f, pose, i, D) {
    const [c0, c1] = D.farben[f] || D.farben[0], leib = FT[c0], schw = FT[c1], dk = nDunkel(leib, 0.2), rand = FT.papier, rot = FT.zinnober, blau = FT.schieferblau || FT.meer, auge = FT.tinte, bein = FT.altrosa;
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), sw = Math.sin(i / 4 * Math.PI * 2) * 5, ox = ang === 'q' || ang === 'qb' ? 10 : 0;
      const fan = () => { for (let q = -4; q <= 4; q++) { const a = (-90 + q * 19) * Math.PI / 180, x = 64 + Math.cos(a) * 36, y = 58 + Math.sin(a) * 36; fL(g, q % 2 ? schw : dk, 11, [[64, 60], [x, y]]); fE(g, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 6, 5, rand); fE(g, x, y, 5, 4, schw); } };
      [[56, sw * 0.4], [72, -sw * 0.4]].forEach(([x, s]) => fL(g, bein, 4.4, [[x, 82], [x + s, 103]]));
      if (ang === 'f' || ang === 'q') {
        fan(); fE(g, 64, 68, 24, 22, leib); fE(g, 42, 68, 7, 14, dk, 0.2); fE(g, 86, 68, 7, 14, dk, -0.2);
        fL(g, blau, 9.5, [[64 + ox * 0.4, 52], [64 + ox, 28]]); fE(g, 64 + ox, 26, 8.5, 8, blau); fE(g, 64 + ox, 36, 4.2, 8, rot);
        fP(g, FT.ocker, [[61 + ox, 26], [67 + ox, 26], [64 + ox, 33]]);
        [[60 + ox, 24], [68 + ox, 24]].forEach(([ex, ey]) => { fE(g, ex, ey, 1.9, 2.1, auge); fE(g, ex + 0.5, ey - 0.6, 0.65, 0.65, rand); });
      } else { fE(g, 64, 68, 24, 22, leib); fan(); }
      return;
    }
    const ruh = pose === 'ruh', pick = pose === 'pick', rad = pose === 'rad', y0 = ruh ? 14 : 0, geh = pose === 'geh' ? [7, 0, -7, 0][i % 4] : 0;
    if (rad) { for (let q = -4; q <= 4; q++) { const a = (-90 + q * 19) * Math.PI / 180, x = 50 + Math.cos(a) * 34, y = 62 + Math.sin(a) * 36; fL(g, q % 2 ? schw : dk, 13, [[50, 64], [x, y]]); fE(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 7, 6, rand); fE(g, x + Math.cos(a) * 1, y + Math.sin(a) * 1, 6, 4.5, schw); } }
    if (!ruh) [[54, geh], [66, -geh]].forEach(([x, s]) => { fL(g, bein, 4.4, [[x, 82], [x + s, 103]]); fL(g, bein, 3, [[x + s - 6, 106], [x + s, 103], [x + s + 9, 106]]); });
    if (!rad) { fP(g, schw, [[34, 58 + y0], [6, 74 + y0], [4, 84 + y0], [16, 88 + y0], [40, 78 + y0]]); fL(g, rand, 3.4, [[6, 74 + y0], [15, 88 + y0]]); }
    g.fillStyle = leib; g.beginPath(); g.moveTo(24, 66 + y0); g.quadraticCurveTo(30, 40 + y0, 64, 44 + y0); g.quadraticCurveTo(94, 48 + y0, 92, 70 + y0); g.quadraticCurveTo(84, 93 + y0, 56, 92 + y0); g.quadraticCurveTo(30, 90 + y0, 24, 66 + y0); g.fill();
    fE(g, 50, 68 + y0, 21, 13, dk, 0.15);
    const wingL = nDunkel(leib, 0.28);
    [[37, 65], [32, 70], [39, 75]].forEach(([fx, fy]) => fE(g, fx, fy + y0, 6.8, 3.8, wingL, 0.2));
    [0, 1, 2].forEach((q) => fL(g, rand, 1.8, [[36 + q * 9, 74 + y0], [40 + q * 9, 80 + y0]]));
    const kx = pick ? 106 : 92, ky = pick ? 88 : (ruh ? 40 : 24) + (pose === 'geh' && i % 2 ? 1 : 0); g.strokeStyle = blau; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 56 + y0); if (pick) g.quadraticCurveTo(100, 56, kx - 2, ky - 6); else g.quadraticCurveTo(92, 46 + y0 * 0.6, kx, ky + 3); g.stroke();
    fE(g, kx, ky, 8, 7.4, blau);
    fP(g, FT.ocker, pick ? [[kx + 1, ky + 5], [kx + 7, ky + 3], [kx + 7, ky + 15]] : [[kx + 6, ky - 2], [kx + 17, ky + 3], [kx + 6, ky + 4]]);
    fL(g, nHell(FT.ocker, 0.25), 1.2, pick ? [[kx + 4, ky + 5], [kx + 6.5, ky + 11]] : [[kx + 8, ky - 0.8], [kx + 14.5, ky + 1.8]]);
    fE(g, kx + 3, ky + 10, 3.4, 7, rot); fE(g, kx + 7, ky - 6, 2.4, 4.4, rot, 0.5);
    if (ruh && i) fL(g, auge, 1.8, [[kx, ky - 1], [kx + 5, ky - 1]]);
    else { fE(g, kx + 2, ky - 1.5, 2.1, 2.3, auge); fE(g, kx + 2.7, ky - 2.3, 0.75, 0.75, rand); }
  },
  stall(T, o, D) { // offener Unterstand: vier Pfähle, Rückwand aus Rohr, Strohdach, Sitzstange
    const F = FT, W = 0.92, L = 0.76, h = 0.86; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.rund(0.035, 0.04, b < 0 ? h : h + 0.12, 6, F.dunkelholz, a * (W / 2 - 0.04), (b < 0 ? h : h + 0.12) / 2, b * (L / 2 - 0.04)));
    for (let i = 0; i < 9; i++) T.kasten(0.05, h - 0.06, 0.03, i % 2 ? F.ocker : F.zinnober, -W / 2 + 0.09 + i * 0.092, h / 2, -L / 2 + 0.04); T.rund(0.02, 0.02, W - 0.08, 6, F.terrakotta, 0, 0.42, 0.02, 0, 0, Math.PI / 2);
    [0, 1, 2].forEach((i) => T.kasten(W + 0.24, 0.07, 0.42, i % 2 ? F.zinnober : F.papier, 0, h + 0.03 + i * 0.05, -0.3 + i * 0.29, -0.16)); T.rund(0.17, 0.14, 0.09, 10, F.stroh, 0.24, 0.05, -0.16);
  },
  extra(G, o) {
    const T = bauTeile(G), x = -o.ex * (o.b / 2 - 0.35), z = o.ez * (o.t / 2 - 0.4); T.rund(0.17, 0.11, 0.1, 12, FT.terrakotta, x, 0.05, z); T.rund(0.15, 0.15, 0.01, 12, FT.indigo, x, 0.095, z); T.rund(0.15, 0.1, 0.08, 12, FT.zinnober, x + o.ex * 0.42, 0.04, z); T.rund(0.13, 0.13, 0.01, 12, FT.ocker, x + o.ex * 0.42, 0.078, z);
    const n = NBILD.truthahn.key(o); if (n) { const t = nTor(o), kx = t.x - o.x + 0.42, kz = t.z - o.z + o.ez * 0.22; T.rund(0.16, 0.12, 0.11, 10, FT.stroh, kx, 0.06, kz); for (let i = 0; i < n; i++) { const e = new THREE.IcosahedronGeometry(0.046, 1); e.scale(1, 1.25, 1); T.geo(e, FT.papier, kx + Math.cos(i * 1.26) * 0.075 * (i ? 1 : 0), 0.135, kz + Math.sin(i * 1.26) * 0.075 * (i ? 1 : 0)); } }
    T.fertig();
  },
  anim(o, H, t, dt, schnell) {
    const d = Math.floor(st.day), raus = !inSnow() && WX.rain[dI(d)] < 6 && !eveOn && puteFrei(d), wo = eveOn ? 'stall' : raus ? 'frei' : 'hof';
    if (H.wo !== wo) { H.wo = wo; H.t.forEach((P, i) => { P.next = t + i * 350; if (P.st === 'ruh') P.st = 'steh'; if (eveOn && !P.neu && !schnell && P.m.visible) nGeh(o, P, ...nStallOrt(o)); }); }
    H.t.forEach((P, i) => {
      if (i >= o.tiere.length) return; const a = o.tiere[i];
      if (P.neu) { P.neu = false; [P.x, P.z] = nHofPunkt(o); P.path = []; P.st = 'steh'; P.next = t + 600 + i * 500; P.m.userData.face = i % 2 ? 1 : -1; }
      let pose = 'steh', f = 0;
      if (eveOn && (schnell || !P.path.length)) { [P.x, P.z] = nStallOrt(o); P.x += (i - 1) * 0.24; pose = 'ruh'; f = 1; }
      else if (schnell) { P.path = []; pose = i % 3 === 1 ? 'pick' : i % 3 === 2 ? 'ruh' : 'steh'; }
      else if (P.path.length) { nLauf(P, dt, wo === 'hof' ? 0.26 : 0.42); pose = nGehPose(P); f = Math.floor(P.walk / 0.06) % 4; if (!P.path.length) { P.st = frnd() < 0.2 && !a.f ? 'rad' : 'pick'; P.t0 = t; P.next = t + 2400 + frnd() * 2600; } }
      else if (P.st === 'froh') { pose = a.f ? (Math.floor((t - P.t0) / 260) % 2 ? 'steh' : 'ruh') : 'rad'; if (t > P.heartT) { P.heartT = t + 700; popAt(P.x, 0.5, P.z, heartSm); } if (t - P.t0 > 2600) P.st = 'steh'; }
      else {
        pose = P.st === 'ruh' || P.st === 'rad' ? P.st : P.st === 'pick' && Math.floor((t - P.t0) / 420) % 3 !== 2 ? 'pick' : 'steh'; f = pose === 'ruh' && (t + i * 900) % 5200 > 1500 ? 1 : 0;
        if (t > P.next) {
          const r = frnd(); P.next = t + 2500 + frnd() * 4500; P.t0 = t;
          if (wo !== 'frei') { if (Math.abs(P.x - o.x) > o.b / 2 || Math.abs(P.z - o.z) > o.t / 2) nGeh(o, P, ...nHofPunkt(o)); else if (r < 0.6) P.path = [nHofPunkt(o)]; else P.st = r < 0.75 ? 'ruh' : r < 0.85 && !a.f ? 'rad' : 'pick'; }
          else if (r < 0.75) { const s = freeSpot(null, 0, [o.x, o.z, 5]); if (s) nGeh(o, P, s[0], s[1]); } else P.st = 'pick';
        }
      }
      if (!schnell && i === 0 && !eveOn && frnd() < dt * 0.04) nutzLaut('truthahn');
      P.m.visible = true; showFlat(P.m, P.x, groundY(P.x, P.z) + 0.004, P.z, nutzTex('truthahn', a.f, pose, f));
    });
  }
};
