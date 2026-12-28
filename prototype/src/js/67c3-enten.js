// ---------- Laufenten: Zeichnung, Entenhaus, Gänsemarsch ----------
NBILD.ente = {
  w: 0.44, h: 0.52, zaun: 'steck', laut: [[340, 260, 0.09, 'sawtooth', 0.9], [330, 250, 0.09, 'sawtooth', 0.9], [320, 220, 0.14, 'sawtooth', 0.8]],
  zeichne(g, f, pose, i, D) { // aufrecht wie eine Flasche; im Wasser liegt der Leib waagrecht
    const [c0, c1, c2] = D.farben[f] || D.farben[0], leib = FT[c0], kopf = FT[c1], dk = nDunkel(leib, 0.16), bein = FT.ocker, sn = FT[c2 || 'ocker'], auge = FT.tinte;
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), sw = Math.sin(i / 4 * Math.PI * 2) * 5, wL = nDunkel(leib, 0.24), ox = ang === 'q' || ang === 'qb' ? 8 : 0;
      [[56, sw * 0.4], [72, -sw * 0.4]].forEach(([x, s]) => { fL(g, bein, 4.4, [[x, 86], [x + s, 103]]); fP(g, bein, [[x + s - 7, 105], [x + s + 7, 105], [x + s, 100]]); });
      fE(g, 64, 70, 20, 23, leib); fL(g, leib, 14, [[64, 54], [64 + ox, 22]]);
      fE(g, 45, 72, 6, 14, wL, 0.15); fE(g, 83, 72, 6, 14, ang === 'f' || ang === 'q' ? dk : wL, -0.15);
      fE(g, 64 + ox, 18, 11, 10, kopf);
      if (ang === 'f' || ang === 'q') {
        fE(g, 64 + ox, 23, 6.2, 4.2, sn);
        [[59 + ox, 15], [69 + ox, 15]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.1, 2.3, auge); fE(g, ex + 0.6, ey - 0.7, 0.75, 0.75, FT.papier); });
      } else fP(g, dk, [[52, 82], [64, 96], [76, 82]]);
      return;
    }
    if (pose === 'schwimm') {
      fP(g, leib, [[14, 78], [28, 88], [50, 84]]);
      g.fillStyle = leib; g.beginPath(); g.moveTo(22, 88); g.quadraticCurveTo(36, 72, 70, 78); g.quadraticCurveTo(92, 82, 90, 96); g.quadraticCurveTo(80, 104, 52, 104); g.quadraticCurveTo(26, 104, 22, 88); g.fill();
      const wingL = nDunkel(leib, 0.24);
      fE(g, 54, 89, 19, 8, dk, 0.1);
      fE(g, 48, 91, 13, 5.2, wingL, 0.14);
      fL(g, leib, 13, [[80, 90], [84, 62]]);
      fE(g, 86, 54, 11, 10, kopf);
      fP(g, sn, [[94, 49], [112, 57], [94, 60]]);
      fL(g, nHell(sn, 0.28), 1.4, [[96, 51.5], [107, 56]]);
      fE(g, 89, 52, 2.2, 2.4, auge); fE(g, 89.7, 51.1, 0.8, 0.8, FT.papier);
      fL(g, nHell(FT.meer, 0.5), 3, [[12, 105], [104, 105]]);
      return;
    }
    const pick = pose === 'pick', ruh = pose === 'ruh', geh = pose === 'geh' ? [8, 0, -8, 0][i % 4] : 0, y0 = ruh ? 16 : 0, k = pose === 'geh' ? [2, 0, -2, 0][i % 4] : 0;
    if (!ruh) [[50, geh], [60, -geh]].forEach(([x, s]) => { fL(g, bein, 4.4, [[x, 88], [x + s, 103]]); fP(g, bein, [[x + s - 3, 102], [x + s + 12, 107], [x + s - 5, 107]]); });
    fP(g, leib, [[34, 78 + y0], [18, 90 + y0], [24, 96 + y0], [48, 92 + y0]]);
    g.fillStyle = leib; g.beginPath(); g.moveTo(30, 82 + y0); g.quadraticCurveTo(32, 54 + y0, 58 + k, 42 + y0); g.quadraticCurveTo(80 + k, 46 + y0, 76, 74 + y0); g.quadraticCurveTo(68, 96 + y0, 46, 95 + y0); g.quadraticCurveTo(32, 93 + y0, 30, 82 + y0); g.fill();
    const kx = pick ? 98 : 74 + k, ky = pick ? 88 : 14 + y0; g.strokeStyle = leib; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 56 + y0); if (pick) g.quadraticCurveTo(92, 48, kx - 2, ky - 6); else g.quadraticCurveTo(72 + k, 36 + y0, kx, ky + 4); g.stroke();
    const wingL = nDunkel(leib, 0.24);
    fE(g, 50, 73 + y0, 11, 20, dk, 0.5);
    [[42, 74], [38, 80], [45, 84]].forEach(([fx, fy]) => fE(g, fx, fy + y0, 5.2, 7.2, wingL, 0.45));
    fE(g, kx + (pick ? 0 : 2), ky, 11, 9.5, kopf);
    fP(g, sn, pick ? [[kx + 1, ky + 7], [kx + 9, ky + 2], [kx + 12, ky + 19]] : [[kx + 9, ky - 4], [kx + 29, ky + 5], [kx + 9, ky + 6]]);
    fL(g, nHell(sn, 0.28), 1.4, pick ? [[kx + 4, ky + 6], [kx + 10, ky + 14]] : [[kx + 11, ky - 1.5], [kx + 24, ky + 3.5]]);
    if (ruh && i) fL(g, auge, 1.8, [[kx + 3, ky], [kx + 8, ky]]);
    else { fE(g, kx + 5, ky - 2, 2.2, 2.4, auge); fE(g, kx + 5.7, ky - 2.9, 0.8, 0.8, FT.papier); }
  },
  stall(T, o, D) { // niedriges Haus mit breiter Rampe
    const F = FT, jp = D.stall === 'brett', wand = jp ? F.dunkelholz : F.waldgruen, rand = jp ? F.holz : F.papier, W = 0.86, L = 0.66, h = 0.44, y0 = 0.12;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.kasten(0.07, y0, 0.07, F.holz, a * (W / 2 - 0.06), y0 / 2, b * (L / 2 - 0.06))); T.kasten(W, h, L, wand, 0, y0 + h / 2, 0); for (let i = 1; i < 4; i++) T.kasten(W + 0.01, 0.012, L + 0.01, wand + '|0.82', 0, y0 + i * h / 4, 0);
    T.kasten(0.36, 0.32, 0.02, F.kohle, 0, y0 + 0.17, L / 2 + 0.006); [-1, 1].forEach((a) => T.kasten(0.035, 0.34, 0.03, rand, a * 0.195, y0 + 0.17, L / 2 + 0.012)); T.kasten(0.43, 0.035, 0.03, rand, 0, y0 + 0.35, L / 2 + 0.012);
    if (jp) { T.kasten(W + 0.2, 0.035, L + 0.22, F.schiefer, 0, y0 + h + 0.07, 0, 0.12); } else [-1, 1].forEach((s) => T.kasten(W + 0.14, 0.035, 0.46, s > 0 ? F.ziegel || F.terrakotta : (F.ziegel || F.terrakotta) + '|0.86', 0, y0 + h + 0.09, s * 0.19, s * 0.5));
    if (!jp) T.kasten(W, 0.12, 0.36, wand + '|0.94', 0, y0 + h + 0.04, 0); T.kasten(0.34, 0.025, 0.4, F.bronze, 0, 0.075, L / 2 + 0.2, 0.32);
  },
  klappe(T, D) { T.kasten(0.36, 0.33, 0.02, D.stall === 'brett' ? FT.holz : FT.bronze, 0, 0.29, 0.345); T.kasten(0.3, 0.03, 0.03, FT.dunkelholz, 0, 0.33, 0.355); },
  extra(G, o) { const T = bauTeile(G), x = -o.ex * (o.b / 2 - 0.5), z = o.ez * (o.t / 2 - 0.5); T.rund(0.3, 0.26, 0.14, 14, FT.schiefer, x, 0.07, z); T.rund(0.26, 0.26, 0.02, 14, FT.meer + '|1.1', x, 0.135, z); T.fertig(); },
  anim(o, H, t, dt, schnell) {
    const d = Math.floor(st.day), q = dI(d), nacht = eveOn, kalt = inSnow(), bt = entenBeet(d), wa = entenWasser(o.x, o.z), offen = !kalt && WX.tmax[q] > 2 && wa, wo = nacht ? 'stall' : bt ? 'beet' + bt.id + d : offen ? (Math.floor(t / 42000) % 3 === 2 ? 'hof' : Math.floor(t / 42000) % 3 ? 'wasser' : 'weg') : 'hof', n = o.tiere.length, V = H.t[0];
    if (H.wo !== wo) { // die Erste sucht den Weg, die anderen folgen ihrer Spur
      const alt = H.wo; H.wo = wo; H.spur = H.spur || []; H.next = t;
      if (alt && nacht && !schnell) H.t.forEach((P, i) => { if (i < n && !P.neu && P.m.visible) nGeh(o, P, ...nStallOrt(o)); });
      if (alt && V && !V.neu && !nacht && !schnell) { let z = null; if (bt) z = [bt.x, bt.z + bt.d / 2 + 0.3]; else if (wo === 'wasser') z = [wa.x + (o.x > wa.x ? 1 : -1) * (wa.rx + 0.55), wa.art === 'teich' ? wa.z : wa.z]; else if (wo === 'weg') { const s = freeSpot(null, 0, [o.x, o.z, 4]); z = s; } else z = nHofPunkt(o); if (z) nGeh(o, V, z[0], z[1]); if (bt) V.path.push([bt.x - bt.w * 0.25, bt.z]); }
    }
    H.spur = H.spur || [];
    H.t.forEach((P, i) => {
      if (i >= n) return; if (P.neu) { P.neu = false; const c = bt || null; [P.x, P.z] = c ? [c.x + (i - n / 2) * 0.22, c.z] : nHofPunkt(o); P.path = []; P.st = 'steh'; P.next = t + 500 + i * 300; P.m.userData.face = 1; H.spur = []; }
      if (nacht && (schnell || !P.path.length)) { P.m.visible = false; return; }
      let pose = 'steh', f = 0, y = groundY(P.x, P.z) + 0.004; const zug = V.path.length > 0;
      if (schnell) { P.path = []; H.spur = []; if (bt) { P.x = bt.x + (i - (n - 1) / 2) * 0.26; P.z = bt.z + (i % 2 ? 0.12 : -0.1); pose = i % 2 ? 'pick' : 'steh'; } }
      else if (P.st === 'froh') { if (t > P.heartT) { P.heartT = t + 700; popAt(P.x, 0.5, P.z, heartSm); } if (t - P.t0 > 2600) P.st = 'steh'; pose = Math.floor((t - P.t0) / 220) % 2 ? 'steh' : 'pick'; }
      else if (i === 0 && P.path.length) { nLauf(P, dt, 0.5); const s = H.spur[0]; if (!s || Math.hypot(s[0] - P.x, s[1] - P.z) > 0.04) H.spur.unshift([P.x, P.z]); if (H.spur.length > 60) H.spur.pop(); pose = nGehPose(P); f = Math.floor(P.walk / 0.06) % 4; }
      else if (i && zug && !nacht) { const s = H.spur[Math.min(H.spur.length - 1, i * 8)]; if (s && Math.hypot(s[0] - P.x, s[1] - P.z) > 0.05) { P.path = [s]; nLauf(P, dt, 0.62); P.path = []; pose = nGehPose(P); f = Math.floor(P.walk / 0.06 + i) % 4; } }
      else if (P.path.length) { nLauf(P, dt, 0.32); pose = nGehPose(P); f = Math.floor(P.walk / 0.05) % 4; }
      else { // angekommen: suchen, schwimmen, ruhen
        const imW = wo === 'wasser' && Math.abs(P.x - wa.x) < wa.rx + 0.12 && Math.abs(P.z - wa.z) < wa.rz + 0.12; pose = imW ? 'schwimm' : P.st === 'ruh' ? 'ruh' : Math.floor((t + i * 700) / 480) % 3 ? 'pick' : 'steh'; f = pose === 'ruh' && (t + i * 800) % 4800 > 1500 ? 1 : 0;
        if (t > P.next) { P.next = t + 1600 + frnd() * 3200; P.st = 'steh'; const e = (r) => (frnd() - 0.5) * r;
          if (bt) P.path = [[bt.x + e(bt.w * 0.8), bt.z + e(bt.d * 0.8)]]; else if (wo === 'wasser') P.path = [[wa.x + e(wa.rx * 2), wa.z + e(wa.rz * 2)]]; else if (wo === 'hof') { if (Math.abs(P.x - o.x) < o.b / 2 && Math.abs(P.z - o.z) < o.t / 2) { if (frnd() < 0.5) P.path = [nHofPunkt(o)]; else P.st = 'ruh'; } else nGeh(o, P, ...nHofPunkt(o)); } else if (i === 0) { const s = freeSpot(null, 0, [o.x, o.z, 4]); if (s) nGeh(o, P, s[0], s[1]); P.next = t + 7000; } }
      }
      if (wo === 'wasser' && Math.abs(P.x - wa.x) < wa.rx + 0.12 && Math.abs(P.z - wa.z) < wa.rz + 0.12) { pose = 'schwimm'; y = (wa.art === 'teich' ? 0.016 : 0.01) - 0.03 + Math.sin(t / 420 + i) * 0.006; }
      if (!schnell && i === 0 && frnd() < dt * 0.04) nutzLaut('ente');
      showFlat(P.m, P.x, y, P.z, nutzTex('ente', o.tiere[i].f, pose, f));
    });
  }
};
