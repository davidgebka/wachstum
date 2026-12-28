// ---------- Hühner: Zeichnung, Stall, Verhalten ----------
NBILD.huhn = {
  w: 0.46, h: 0.4, zaun: 'draht', laut: [[420, 330, 0.07], [430, 320, 0.07, 'sawtooth', 0.8], [560, 380, 0.2, 'sawtooth', 1.1]],
  key: (o) => Math.min(5, SIM && SIM.nutz ? nutzLiegt('ei') : 0),
  // farben im Paket: [Leib, Hals und Schwanz, Beine]
  zeichne(g, f, pose, i, D) {
    const [c0, c1, c2, c3] = D.farben[f] || D.farben[0], leib = FT[c0], hals = FT[c1], bein = FT[c2 || 'ocker'], dk = nDunkel(leib, 0.16), rot = FT.zinnober, schn = FT.ocker, auge = FT.tinte;
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), sw = Math.sin(i / 4 * Math.PI * 2) * 5, wL = nDunkel(leib, 0.24), ox = ang === 'q' || ang === 'qb' ? 8 : 0;
      [[56, sw * 0.4], [72, -sw * 0.4]].forEach(([x, s]) => { fL(g, bein, 4, [[x, 82], [x + s, 103]]); fL(g, bein, 3, [[x + s - 5, 106], [x + s, 103], [x + s + 6, 106]]); });
      if (ang === 'f' || ang === 'q') {
        fP(g, FT[c3 || c1], [[52, 54], [64 - ox * 2, 28], [76, 54]]);
        fE(g, 64, 70, 22, 22, leib); fE(g, 43, 70, 6.5, 14, wL, 0.2); fE(g, 85, 70, 6.5, 14, dk, -0.2);
        fE(g, 64 + ox, 34, 11, 10, hals); fP(g, rot, [[58 + ox, 25], [61 + ox, 15], [65 + ox, 21], [68 + ox, 14], [71 + ox, 25]]);
        fE(g, 64 + ox, 44, 3.8, 5.5, rot); fP(g, schn, [[60 + ox, 34], [68 + ox, 34], [64 + ox, 42]]);
        [[59 + ox, 31], [69 + ox, 31]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.0, 2.2, auge); fE(g, ex + 0.6, ey - 0.7, 0.7, 0.7, FT.papier); });
      } else {
        fE(g, 64, 70, 22, 22, leib); fE(g, 43, 70, 6.5, 14, wL, 0.2); fE(g, 85, 70, 6.5, 14, wL, -0.2);
        fE(g, 64 + ox, 34, 11, 10, hals); fP(g, rot, [[59 + ox, 25], [64 + ox, 15], [69 + ox, 25]]);
        fP(g, FT[c3 || c1], [[50, 62], [64, 24], [78, 62]]);
      }
      return;
    }
    const ruh = pose === 'ruh', pick = pose === 'pick', y0 = ruh ? 14 : 0, geh = pose === 'geh' ? [7, 0, -7, 0][i % 4] : 0;
    if (!ruh) [[54, geh], [66, -geh]].forEach(([x, s]) => { fL(g, bein, 4, [[x, 80], [x + s, 103]]); fL(g, bein, 3, [[x + s - 5, 106], [x + s, 103], [x + s + 8, 106]]); });
    fP(g, FT[c3 || c1], [[34, 62 + y0], [8, 30 + y0], [17, 27 + y0], [22, 20 + y0], [31, 25 + y0], [38, 24 + y0], [52, 52 + y0]]); // Schwanz
    g.fillStyle = leib; g.beginPath(); g.moveTo(26, 52 + y0); g.quadraticCurveTo(30, 92 + y0, 62, 92 + y0); g.quadraticCurveTo(92, 90 + y0, 92, 58 + y0); g.quadraticCurveTo(74, 46 + y0, 52, 55 + y0); g.quadraticCurveTo(36, 58 + y0, 26, 52 + y0); g.fill(); // Leib
    const kx = pick ? 104 : 88, ky = pick ? 86 : (ruh ? 44 : 26) + (pose === 'geh' && i % 2 ? 1 : 0);
    g.fillStyle = hals; g.beginPath(); g.moveTo(68, 58 + y0); g.quadraticCurveTo(76, (pick ? 62 : 30) + y0 * 0.6, kx - 8, ky - 4); g.lineTo(kx + 8, ky + 6); g.quadraticCurveTo(100, (pick ? 78 : 60) + y0, 90, 72 + y0); g.quadraticCurveTo(76, 74 + y0, 68, 58 + y0); g.fill();
    const wingL = nDunkel(leib, 0.24);
    fE(g, 54, 68 + y0, 20, 12, dk, 0.12);
    fE(g, 48, 70 + y0, 14, 7.5, wingL, 0.16);
    [[39, 64], [34, 69], [41, 74]].forEach(([fx, fy]) => fE(g, fx, fy + y0, 7.5, 4.2, wingL, 0.2));
    fP(g, rot, [[kx - 9, ky - 7], [kx - 8, ky - 17], [kx - 3, ky - 12], [kx + 1, ky - 19], [kx + 4, ky - 12], [kx + 9, ky - 15], [kx + 8, ky - 5]]); // Kamm
    fE(g, kx, ky, 10, 9.5, hals === FT.tinte && leib !== FT.tinte ? leib : nHell(hals, 0.08));
    fP(g, schn, pick ? [[kx + 3, ky + 7], [kx + 9, ky + 4], [kx + 9, ky + 17]] : [[kx + 8, ky - 3], [kx + 19, ky + 2], [kx + 8, ky + 5]]);
    fL(g, nHell(schn, 0.25), 1.3, pick ? [[kx + 6, ky + 6], [kx + 8, ky + 12]] : [[kx + 9, ky - 1.4], [kx + 15.5, ky + 0.8]]);
    fE(g, kx + 5, ky + 10, 3.4, 5.4, rot);
    if (ruh && i) fL(g, auge, 1.8, [[kx, ky - 1], [kx + 5, ky - 1]]);
    else { fE(g, kx + 3, ky - 2, 2.2, 2.4, auge); fE(g, kx + 3.7, ky - 2.9, 0.8, 0.8, FT.papier); }
  },
  stall(T, o, D) {
    const F = FT, W = 1.0, L = 0.78, y0 = 0.32, h = 0.55, stein = D.stall === 'stein', jp = D.stall === 'brett', wand = stein ? F.sand : jp ? F.dunkelholz : F.schieferblau, rand = stein ? F.schiefer : jp ? F.holz : F.papier;
    if (stein) { // gemauerter Unterstand mit Ziegeldach
      T.kasten(W, 0.86, L, wand, 0, 0.43, 0); [[-0.36, 0.2, 0.2], [0.3, 0.12, 0.26], [0.36, 0.5, 0.18], [-0.32, 0.62, 0.24], [0.02, 0.76, 0.2]].forEach(([x, y, b], i) => T.kasten(b, 0.13, 0.02, i % 2 ? F.schiefer : wand + '|0.88', x, y, L / 2 + 0.004)); T.kasten(0.02, 0.14, 0.24, F.schiefer, W / 2 + 0.004, 0.3, 0.1); T.kasten(0.02, 0.13, 0.2, wand + '|0.88', W / 2 + 0.004, 0.6, -0.15);
      for (let i = 0; i < 7; i++) T.rund(0.085, 0.085, L + 0.24, 6, i % 2 ? F.terrakotta : F.terrakotta + '|0.86', -W / 2 + 0.02 + i * 0.16, 0.93 + i * 0.02, 0, Math.PI / 2);
      T.kasten(0.26, 0.3, 0.03, F.kohle, -0.12, 0.17, L / 2 + 0.01); T.kasten(0.28, 0.3, 0.025, F.holz, 0.17, 0.18, L / 2 + 0.03);
    } else {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.kasten(0.06, y0 + 0.02, 0.06, jp ? F.dunkelholz : F.holz, a * (W / 2 - 0.05), y0 / 2, b * (L / 2 - 0.05)));
      T.kasten(W, h, L, wand, 0, y0 + h / 2, 0); for (let i = 1; i < 6; i++) T.kasten(0.012, h, L + 0.012, wand + '|0.82', -W / 2 + i * W / 6, y0 + h / 2, 0); T.kasten(W + 0.03, 0.05, L + 0.03, rand, 0, y0 + 0.01, 0);
      [-1, 1].forEach((a) => { T.kasten(0.045, h, 0.03, rand, a * (W / 2 - 0.02), y0 + h / 2, L / 2 + 0.008); });
      if (jp) { T.kasten(W + 0.26, 0.035, L + 0.3, F.schiefer, 0, y0 + h + 0.09, 0, 0.13); for (let i = 0; i < 10; i++) T.kasten(0.03, 0.02, L + 0.3, F.schiefer + '|0.82', -W / 2 - 0.09 + i * 0.131, y0 + h + 0.115, 0, 0.13); T.kasten(W, 0.1, 0.03, wand, 0, y0 + h + 0.03, -L / 2 + 0.02); }
      else { [-1, 1].forEach((s) => T.kasten(W + 0.2, 0.035, 0.58, s > 0 ? F.terrakotta : F.terrakotta + '|0.85', 0, y0 + h + 0.13, s * 0.23, s * 0.6)); T.kasten(W, 0.13, 0.42, wand + '|0.94', 0, y0 + h + 0.05, 0); T.kasten(W, 0.1, 0.18, wand + '|0.94', 0, y0 + h + 0.14, 0); T.kasten(W + 0.22, 0.04, 0.07, rand, 0, y0 + h + 0.29, 0); }
      T.kasten(0.26, 0.32, 0.02, F.kohle, -0.16, y0 + 0.2, L / 2 + 0.008); T.kasten(0.28, 0.1, 0.03, rand, -0.16, y0 + 0.42, L / 2 + 0.016); // Klappe, hochgezogen
      T.kasten(0.24, 0.025, 0.62, F.bronze, -0.16, y0 / 2 + 0.03, L / 2 + 0.25, 0.52); for (let i = 0; i < 5; i++) T.kasten(0.24, 0.02, 0.025, F.holz, -0.16, y0 - 0.02 - i * 0.062, L / 2 + 0.05 + i * 0.11, 0.52); // Leiter
      T.kasten(0.2, 0.18, 0.2, F.kohle, 0.26, y0 + 0.34, L / 2 - 0.09); T.kasten(0.24, 0.025, 0.03, rand, 0.26, y0 + 0.44, L / 2 + 0.01); T.kasten(0.24, 0.025, 0.03, rand, 0.26, y0 + 0.24, L / 2 + 0.01); T.kasten(0.025, 0.2, 0.03, rand, 0.26, y0 + 0.34, L / 2 + 0.012); // Fenster
      T.kasten(0.24, 0.24, 0.6, wand + '|0.92', W / 2 + 0.12, y0 + 0.16, 0); T.kasten(0.3, 0.03, 0.68, rand, W / 2 + 0.13, y0 + 0.3, 0, 0, 0, -0.18); // Legenest
    }
  },
  extra(G, o, D) { // Tränke, Futtertrog und das Körbchen am Tor, wenn Eier im Nest liegen
    const T = bauTeile(G), x = -o.ex * (o.b / 2 - 0.35), z = o.ez * (o.t / 2 - 0.4); T.rund(0.13, 0.15, 0.04, 12, FT.zinnober, x, 0.03, z); T.rund(0.085, 0.1, 0.2, 12, FT.papier, x, 0.14, z); T.rund(0.02, 0.085, 0.05, 12, FT.papier + '|0.92', x, 0.265, z);
    T.kasten(0.5, 0.07, 0.14, FT.holz, x + o.ex * 0.55, 0.05, z); T.kasten(0.44, 0.02, 0.09, FT.ocker, x + o.ex * 0.55, 0.085, z);
    const n = NBILD.huhn.key(o); if (n) { const t = nTor(o), kx = t.x - o.x + 0.42, kz = t.z - o.z + o.ez * 0.22; T.rund(0.15, 0.11, 0.11, 10, FT.stroh, kx, 0.06, kz); T.rund(0.155, 0.155, 0.02, 10, FT.lehm, kx, 0.115, kz); for (let i = 0; i < n; i++) { const e = new THREE.IcosahedronGeometry(0.04, 1); e.scale(1, 1.25, 1); T.geo(e, FT[D.ei], kx + Math.cos(i * 1.26) * 0.075 * (i ? 1 : 0), 0.135, kz + Math.sin(i * 1.26) * 0.075 * (i ? 1 : 0)); } }
    T.fertig();
  },
  anim(o, H, t, dt, schnell) {
    const d = Math.floor(st.day), q = dI(d), kalt = inSnow(), putz = putzJetzt(d), ev = SIM.nutzEv && SIM.nutzEv.find((e) => e.wer === 'huhn' && e.d === d), raus = !kalt && WX.rain[q] < 4 && !eveOn && (putz || huhnFrei(d)), nacht = eveOn;
    const wo = nacht || kalt ? 'stall' : putz ? 'putz' + putz.id : raus ? 'frei' : 'hof'; if (H.wo !== wo) { H.wo = wo; H.t.forEach((P, i) => { P.next = t + i * 350; if (P.st === 'ruh') P.st = 'steh'; if (nacht && !P.neu && !schnell && P.m.visible) nGeh(o, P, ...nStallOrt(o)); }); }
    H.t.forEach((P, i) => {
      if (i >= o.tiere.length) return; const a = o.tiere[i];
      if (P.neu) { P.neu = false; [P.x, P.z] = nHofPunkt(o); if (putz) { P.x = putz.x + (frnd() - 0.5) * putz.w * 0.7; P.z = putz.z + (frnd() - 0.5) * putz.d * 0.7; } P.path = []; P.st = 'steh'; P.next = t + 600 + i * 500; P.m.userData.face = i % 2 ? 1 : -1; }
      if ((nacht && (schnell || !P.path.length)) || (kalt && i % 2)) { P.m.visible = false; return; } // im Stall
      let pose = 'steh', f = 0;
      if (schnell) { P.path = []; pose = i % 3 === 1 ? 'pick' : i % 3 === 2 ? 'ruh' : 'steh'; }
      else if (P.path.length) { nLauf(P, dt, wo === 'hof' ? 0.32 : 0.55); pose = nGehPose(P); f = Math.floor(P.walk / 0.05) % 4; if (!P.path.length) { P.st = 'pick'; P.t0 = t; P.next = t + 1800 + frnd() * 2600; } }
      else if (P.st === 'froh') { pose = Math.floor((t - P.t0) / 260) % 2 ? 'steh' : 'ruh'; if (t > P.heartT) { P.heartT = t + 700; popAt(P.x, 0.4, P.z, heartSm); } if (t - P.t0 > 2600) P.st = 'steh'; }
      else {
        pose = P.st === 'ruh' ? 'ruh' : P.st === 'pick' && Math.floor((t - P.t0) / 420) % 3 !== 2 ? 'pick' : 'steh'; f = pose === 'ruh' && (t + i * 900) % 5200 > 1500 ? 1 : 0;
        if (t > P.next) {
          const r = frnd(); P.next = t + 2500 + frnd() * 4500;
          if (wo === 'hof') { if (r < 0.7) { const [x, z] = nHofPunkt(o); P.path = [[x, z]]; } else P.st = r < 0.85 ? 'ruh' : 'pick'; if (Math.abs(P.x - o.x) > o.b / 2 || Math.abs(P.z - o.z) > o.t / 2) nGeh(o, P, ...nHofPunkt(o)); }
          else if (putz) { if (bedAt(P.x, P.z) === putz) P.path = [[putz.x + (frnd() - 0.5) * putz.w * 0.8, putz.z + (frnd() - 0.5) * putz.d * 0.8]]; else { nGeh(o, P, putz.x, putz.z + putz.d / 2 + 0.3); P.path.push([putz.x + (frnd() - 0.5) * putz.w * 0.6, putz.z + (frnd() - 0.5) * putz.d * 0.6]); } }
          else { const c = ev && i === 0 && !hasAct('nhusch', 'huhn', d) ? cells[ev.k] : null; if (c) { nGeh(o, P, c.x, c.z); P.path.push([c.x, c.z]); } else if (r < 0.75) { const s = freeSpot(null, 0, [o.x, o.z, 4.5]); if (s) nGeh(o, P, s[0], s[1]); } else P.st = 'pick'; }
          P.t0 = t;
        }
      }
      if (!schnell && i === 0 && frnd() < dt * 0.05) nutzLaut('huhn');
      showFlat(P.m, P.x, groundY(P.x, P.z) + 0.004, P.z, nutzTex('huhn', a.f, (a.jung ? 'kueken_' : '') + pose, f));
    });
  }
};
