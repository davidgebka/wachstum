// ---------- Kaninchen: Zeichnung, Stall, Verhalten ----------
NBILD.kaninchen = {
  w: 0.42, h: 0.3675, zaun: 'draht', laut: [[180, 140, 0.05, 'triangle', 0.5], [170, 130, 0.05, 'triangle', 0.4]],
  key: () => (SIM && SIM.nutz && hasAct('ngruen', 'kaninchen', today()) ? 1 : 0),
  // farben im Paket: [Fell, Bauch und Blume, Fleck]; ohr: „haenge“ für Widder. Posen: steh, geh (hoppeln), pick (frisst), ruh (liegt), froh (Luftsprung)
  zeichne(g, f, pose, i, D) {
    const [c0, c1, c2] = D.farben[f] || D.farben[0], fell = FT[c0], hell = FT[c1], dk = nDunkel(fell, 0.16), rosa = FT.altrosa, auge = FT.tinte;
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), hop = [0, -8, -11, -4][i % 4], haeng = D.ohr === 'haenge', ox = ang === 'q' || ang === 'qb' ? 6 : 0;
      const ohr5 = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); fE(g, 0, haeng ? 11 : -14, 5.2, 15.5, c); if (!haeng) fE(g, 0.4, -13, 2.3, 11, rosa); g.restore(); };
      if (ang === 'f' || ang === 'q') {
        fE(g, 64, 79 + hop, 22, 18, fell); fE(g, 64 + ox * 0.5, 82 + hop, 13, 12, hell);
        fE(g, 52, 95 + hop, 7, 4.2, dk); fE(g, 76, 95 + hop, 7, 4.2, hell);
        ohr5(64 + ox - (haeng ? 14 : 9), 56 + hop - (haeng ? 5 : 11), haeng ? 0.28 : -0.28, dk);
        ohr5(64 + ox + (haeng ? 14 : 8), 56 + hop - (haeng ? 5 : 11), haeng ? -0.22 : 0.22, fell);
        fE(g, 64 + ox, 56 + hop, 16, 13.5, fell); fE(g, 64 + ox * 1.2, 60.5 + hop, 9.5, 6.5, hell);
        fE(g, 64 + ox * 1.3, 58.5 + hop, 2.5, 1.9, rosa); fE(g, 64 + ox * 1.3 + 0.6, 58.0 + hop, 0.8, 0.6, FT.papier);
        [[58 + ox, 53.5 + hop], [71 + ox, 53.5 + hop]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.6, 3.0, D.auge ? FT[D.auge] : auge); fE(g, ex + 0.9, ey - 1.1, 0.9, 0.9, FT.papier); });
      } else {
        fE(g, 64, 78 + hop, 22, 18, fell); ohr5(55, 45 + hop, haeng ? 0.28 : -0.28, dk); ohr5(73, 45 + hop, haeng ? -0.28 : 0.28, dk);
        fE(g, 64 + ox, 56 + hop, 15.5, 13, fell);
        fE(g, 64 - ox, 83 + hop, 11.5, 11, hell); fE(g, 62 - ox, 81 + hop, 6, 5.5, FT.papier);
      }
      return;
    }
    if (pose === 'sit_q') { // Phase 4: Dreiviertel-Ansicht von vorn
      fE(g, 64, 79, 22, 18, fell); fE(g, 66, 82, 13, 12, hell);
      fE(g, 52, 95, 7, 4.2, dk); fE(g, 76, 95, 7, 4.2, hell);
      const haeng = D.ohr === 'haenge', kx = 65, ky = 56;
      const ohrQ = (x, a, c) => { g.save(); g.translate(x, ky - 11); g.rotate(a); fE(g, 0, -14, 5.2, 16, c); fE(g, 0.4, -13, 2.3, 11, rosa); g.restore(); };
      if (haeng) {
        g.save(); g.translate(kx - 14, ky - 5); g.rotate(0.28); fE(g, 0, 11, 5.8, 15, dk); g.restore();
        g.save(); g.translate(kx + 14, ky - 5); g.rotate(-0.22); fE(g, 0, 11, 5.8, 15, fell); g.restore();
      } else { ohrQ(kx - 9, -0.28, dk); ohrQ(kx + 8, 0.22, fell); }
      fE(g, kx, ky, 16, 13.5, fell); fE(g, kx + 1, ky + 4.5, 9.5, 6.5, hell);
      fE(g, kx + 1, ky + 2.5, 2.5, 1.9, rosa); fE(g, kx + 1.6, ky + 2.0, 0.8, 0.6, FT.papier);
      [[kx - 6, ky - 2.5], [kx + 7.5, ky - 2.5]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.6, 3.0, D.auge ? FT[D.auge] : auge); fE(g, ex + 0.9, ey - 1.1, 0.9, 0.9, FT.papier); });
      return;
    }
    const ruh = pose === 'ruh', hop = pose === 'geh' ? [0, -9, -13, -5][i % 4] : pose === 'froh' ? [0, -20][i % 2] : 0, lang = pose === 'geh' && i % 4 ? 1 : 0, y = hop + (ruh ? 5 : 0);
    fE(g, 24, 82 + y, 9.5, 9.5, hell); fE(g, 22, 80 + y, 5, 5, FT.papier); // Blume mit Lichtpunkt
    if (lang) { fE(g, 26, 100 + y * 0.5, 13, 4.5, dk, 0.5); fE(g, 92, 99 + y * 0.6, 11, 4, dk, -0.5); } else if (!ruh) { fE(g, 48, 103 + hop, 16, 4.6, dk); fE(g, 84, 104 + hop, 9, 4, dk); }
    g.fillStyle = fell; g.beginPath(); g.moveTo(24, 88 + y); g.quadraticCurveTo(22, 54 + y, 54, 54 + y); g.quadraticCurveTo(80, 54 + y, 94, 72 + y); g.quadraticCurveTo(98, 103 + y - (ruh ? 3 : 0), 76, 103 + y - (ruh ? 3 : 0)); g.lineTo(38, 103 + y - (ruh ? 3 : 0)); g.quadraticCurveTo(25, 101 + y, 24, 88 + y); g.fill();
    if (c2) { fE(g, 50, 64 + y, 13, 8, FT[c2], -0.2); fE(g, 70, 74 + y, 6, 5, FT[c2]); }
    fE(g, 45, 88 + y, 17, 14, dk, 0.1); fE(g, 86, 92 + y, 9.5, 8.2, hell);
    const kx = 94, ky = (pose === 'pick' ? 82 + (i % 2) * 2 : ruh ? 72 : 62) + y, ohr = (x, a, c) => { g.save(); g.translate(x, ky - 9); g.rotate(a); fE(g, 0, -15, 5.4, 17, c); fE(g, 0.6, -14, 2.4, 12, rosa); g.restore(); };
    const haeng = D.ohr === 'haenge'; if (!haeng) { ohr(kx - 7, lang ? -1 : -0.42, dk); }
    fE(g, kx, ky, 14.5, 12.5, fell); fE(g, kx + 8, ky + 4, 7.5, 6.4, hell); if (c2) fE(g, kx - 2, ky - 7, 6, 4.5, FT[c2]);
    if (haeng) { g.save(); g.translate(kx - 6, ky - 6); g.rotate(lang ? 0.7 : 0.18); fE(g, 0, 11, 6, 16, dk); g.restore(); } else ohr(kx - 2, lang ? -0.8 : -0.12, fell);
    fE(g, kx + 14, ky + 2, 2.4, 1.9, rosa); fE(g, kx + 14.5, ky + 1.5, 0.8, 0.6, FT.papier);
    if (ruh && i) fL(g, auge, 1.9, [[kx + 2, ky - 2], [kx + 7, ky - 2]]); else { fE(g, kx + 5, ky - 2.5, 2.7, 3.1, D.auge ? FT[D.auge] : auge); fE(g, kx + 6.0, ky - 3.7, 0.95, 0.95, FT.papier); }
    if (pose === 'pick') { fL(g, FT.blattgruen, 2.6, [[kx + 14, ky + 6], [kx + 22, ky + 1 + (i % 2) * 3]]); fE(g, kx + 23, ky + (i % 2) * 3, 4.4, 2.6, FT.maigruen, -0.5); }
  },
  stall(T, o, D) { // Holzstall auf Beinen: links Drahtfront, rechts die geschlossene Schlafkammer, davor eine Rampe
    const F = FT, W = 1.06, L = 0.6, y0 = 0.26, h = 0.46, wand = F[D.wand || 'holz'], rand = F[D.rand || 'papier'];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.kasten(0.05, y0, 0.05, F.dunkelholz, a * (W / 2 - 0.04), y0 / 2, b * (L / 2 - 0.04)));
    T.kasten(W, 0.04, L, F.dunkelholz, 0, y0, 0); T.kasten(W, h, 0.03, wand, 0, y0 + h / 2, -L / 2 + 0.02); [-1, 1].forEach((a) => T.kasten(0.03, h, L, wand, a * (W / 2 - 0.015), y0 + h / 2, 0));
    T.kasten(W * 0.42, h, 0.03, wand, W * 0.29, y0 + h / 2, L / 2 - 0.015); T.kasten(0.2, 0.24, 0.02, F.kohle, W * 0.29, y0 + 0.17, L / 2 + 0.004); T.kasten(W * 0.55, 0.03, L * 0.8, F.stroh, -W * 0.2, y0 + 0.04, 0);
    for (let i = 0; i <= 7; i++) T.kasten(0.007, h - 0.04, 0.007, F.schiefer, -W / 2 + 0.05 + i * 0.075, y0 + h / 2, L / 2 - 0.01); for (let i = 0; i < 4; i++) T.kasten(W * 0.54, 0.007, 0.007, F.schiefer, -W * 0.22, y0 + 0.1 + i * 0.1, L / 2 - 0.01);
    [[-W / 2 + 0.02, h], [W * 0.075, h], [W / 2 - 0.02, h]].forEach(([x, b]) => T.kasten(0.045, b, 0.045, rand, x, y0 + b / 2, L / 2)); T.kasten(W, 0.045, 0.045, rand, 0, y0 + h - 0.01, L / 2);
    T.kasten(W + 0.16, 0.035, L + 0.24, F[D.dach || 'schiefer'], 0, y0 + h + 0.06, 0.02, 0.14); T.kasten(0.2, 0.02, 0.42, F.bronze, W * 0.29, y0 / 2 + 0.02, L / 2 + 0.19, 0.55);
  },
  extra(G, o) { // Wassernapf, Heuraufe und, wenn es heute welches gab, ein Haufen Grünfutter
    const T = bauTeile(G), x = -o.ex * (o.b / 2 - 0.4), z = o.ez * (o.t / 2 - 0.45); T.rund(0.12, 0.1, 0.07, 12, FT.schieferblau, x, 0.04, z); T.rund(0.1, 0.1, 0.01, 12, FT.meer, x, 0.074, z);
    T.kasten(0.34, 0.05, 0.16, FT.holz, x + o.ex * 0.5, 0.05, z); T.kasten(0.3, 0.14, 0.11, FT.stroh, x + o.ex * 0.5, 0.13, z); [-1, 1].forEach((a) => T.kasten(0.02, 0.24, 0.16, FT.holz, x + o.ex * 0.5 + a * 0.17, 0.12, z));
    if (NBILD.kaninchen.key() === 1) for (let i = 0; i < 7; i++) { const q = new THREE.IcosahedronGeometry(0.06, 0); q.scale(1.3, 0.45, 0.8); T.geo(q, i % 3 ? FT.blattgruen : FT.maigruen, Math.cos(i * 2.4) * 0.11, 0.04 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.09, 0, i); }
    T.fertig();
  },
  anim(o, H, t, dt, schnell) {
    const wo = eveOn ? 'stall' : 'hof', nass = WX.rain[dI(Math.floor(st.day))] > 6 && wxNow.rain > 0, zahm = !!st.goals.nt_zahm && chr.visible && !schnell && Math.hypot(FIG.x - o.x, FIG.z - o.z) < Math.max(o.b, o.t) / 2 + 1.1;
    if (H.wo !== wo) { H.wo = wo; H.t.forEach((P, i) => { P.next = t + i * 300; if (P.st === 'ruh') P.st = 'steh'; if (eveOn && !P.neu && !schnell && P.m.visible) nGeh(o, P, ...nStallOrt(o)); }); }
    H.t.forEach((P, i) => {
      if (i >= o.tiere.length) return; const a = o.tiere[i];
      if (P.neu) { P.neu = false; [P.x, P.z] = nHofPunkt(o); P.path = []; P.st = 'steh'; P.next = t + 500 + i * 700; P.m.userData.face = i % 2 ? 1 : -1; }
      let pose = 'steh', f = 0;
      if (eveOn && (schnell || !P.path.length)) { P.m.visible = false; return; } // nachts in der Schlafkammer
      if (schnell) { P.path = []; pose = i % 2 ? 'ruh' : 'pick'; }
      else if (P.path.length) { nLauf(P, dt, 0.5); pose = nGehPose(P); f = Math.floor(P.walk / 0.07) % 4; if (!P.path.length) { P.st = frnd() < 0.65 ? 'pick' : 'steh'; P.t0 = t; P.next = t + 2200 + frnd() * 3800; } }
      else if (P.st === 'froh') { const el = t - P.t0; pose = el < 900 ? 'froh' : 'pick'; f = Math.floor(el / 170) % 2; if (t > P.heartT) { P.heartT = t + 900; popAt(P.x, 0.4, P.z, heartSm); } if (el > 4200) P.st = 'steh'; }
      else {
        const nah = chr.visible && Math.hypot(FIG.x - P.x, FIG.z - P.z) < 2.0;
        pose = P.st === 'ruh' || P.st === 'pick' ? P.st : (nah ? 'sit_q' : 'steh'); f = pose === 'ruh' ? ((t + i * 900) % 5200 > 1700 ? 1 : 0) : Math.floor(t / 210) % 2;
        if (t > P.next) {
          const r = frnd(); P.next = t + 2600 + frnd() * 5200; P.t0 = t;
          if (zahm && !P.nah) { P.nah = 1; P.path = [[Math.max(o.x - o.b / 2 + 0.25, Math.min(o.x + o.b / 2 - 0.25, FIG.x + (i - 0.5) * 0.34)), Math.max(o.z - o.t / 2 + 0.25, Math.min(o.z + o.t / 2 - 0.25, FIG.z))]]; }
          else if (r < 0.5 && !nass) { P.nah = 0; P.path = [nHofPunkt(o)]; } else P.st = r < 0.72 ? 'ruh' : 'pick';
        }
      }
      P.m.visible = true; showFlat(P.m, P.x, groundY(P.x, P.z) + 0.004, P.z, nutzTex('kaninchen', a.f, pose, f));
    });
  }
};
