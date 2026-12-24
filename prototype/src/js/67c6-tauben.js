// ---------- Tauben: Zeichnung, Schlag auf Stelzen, kreisender Schwarm ----------
const TFLUG = { an: 0, bis: 0, next: 0 }, TAUBH = 1.02; // Höhe des Schlagbodens
const taubenLos = () => { const t = performance.now(); TFLUG.an = t; TFLUG.bis = t + 42000; };
NBILD.taube = {
  w: 0.3, h: 0.2625, zaun: null, laut: [[330, 290, 0.22, 'sine', 0.8], [300, 340, 0.18, 'sine', 0.9], [340, 260, 0.3, 'sine', 0.8]],
  zeichne(g, f, pose, i, D) {
    const [c0, c1] = D.farben[f] || D.farben[0], leib = FT[c0], hals = FT[c1], dk = nDunkel(leib, 0.22), hl = nHell(leib, 0.3), rot = FT.zinnober;
    if (pose === 'flug') { // zwei Flügelstellungen, Blick nach rechts
      fP(g, leib, [[16, 60], [40, 54], [40, 68], [18, 72]]); fE(g, 60, 60, 27, 12, leib, -0.06); fE(g, 86, 53, 11, 9, hals); fP(g, FT.tinte, [[95, 50], [106, 54], [95, 57]]); fE(g, 90, 51, 1.9, 1.9, rot);
      if (i % 2) { fP(g, dk, [[48, 58], [74, 56], [60, 6], [38, 16]]); fP(g, leib, [[52, 60], [80, 57], [78, 10], [58, 14]]); } else { fP(g, dk, [[46, 58], [72, 58], [46, 98], [30, 90]]); fP(g, leib, [[50, 58], [80, 58], [64, 104], [46, 96]]); } return;
    }
    const pick = pose === 'pick', ruh = pose === 'ruh', geh = pose === 'geh' ? [5, 0, -5, 0][i % 4] : 0, y0 = ruh ? 10 : 0;
    if (!ruh) [[54, geh], [64, -geh]].forEach(([x, s]) => { fL(g, rot, 4, [[x, 86], [x + s, 104]]); fL(g, rot, 3, [[x + s - 4, 105], [x + s + 8, 105]]); });
    fP(g, dk, [[34, 66 + y0], [6, 82 + y0], [8, 90 + y0], [42, 86 + y0]]); g.fillStyle = leib; g.beginPath(); g.moveTo(30, 74 + y0); g.quadraticCurveTo(44, 48 + y0, 74, 50 + y0); g.quadraticCurveTo(94, 58 + y0, 86, 78 + y0); g.quadraticCurveTo(68, 98 + y0, 44, 92 + y0); g.closePath(); g.fill();
    const kx = pick ? 104 : 86, ky = pick ? 88 : 32 + y0; g.strokeStyle = hals; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(78, 62 + y0); g.lineTo(kx - 3, ky + 5); g.stroke(); fE(g, kx, ky, 11, 10, hals);
    fP(g, FT.tinte, pick ? [[kx + 2, ky + 8], [kx + 9, ky + 5], [kx + 9, ky + 18]] : [[kx + 9, ky - 3], [kx + 20, ky + 3], [kx + 8, ky + 5]]); if (ruh && i) fL(g, FT.tinte, 1.8, [[kx + 1, ky - 1], [kx + 6, ky - 1]]); else { fE(g, kx + 4, ky - 2, 2.8, 2.8, rot); fE(g, kx + 4, ky - 2, 1.3, 1.3, FT.tinte); }
    fE(g, 50, 72 + y0, 23, 12, hl, 0.18); fL(g, dk, 3.6, [[40, 62 + y0], [36, 80 + y0]]); fL(g, dk, 3.6, [[51, 62 + y0], [47, 83 + y0]]);
  },
  stall(T, o) { // Kiste auf vier Pfosten: vorn Gitter, Einfluglöcher und ein Brett zum Landen, bemalt mit Resten
    const F = FT, W = 1.24, L = 0.86, h = 0.78, y0 = TAUBH;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.kasten(0.08, y0, 0.08, F.dunkelholz, a * (W / 2 - 0.06), y0 / 2, b * (L / 2 - 0.06))); T.stab([-W / 2 + 0.06, 0.2, L / 2 - 0.06], [W / 2 - 0.06, y0 - 0.1, L / 2 - 0.06], 0.02, F.holz, 5);
    T.kasten(W, 0.06, L, F.holz, 0, y0, 0); T.kasten(W, h, 0.05, F.meer, 0, y0 + h / 2, -L / 2 + 0.03); [-1, 1].forEach((s) => T.kasten(0.05, h, L, F.meer + '|0.9', s * (W / 2 - 0.025), y0 + h / 2, 0)); T.kasten(W - 0.08, h - 0.04, L - 0.12, F.kohle, 0, y0 + h / 2, -0.03);
    T.kasten(W, 0.3, 0.04, F.ocker, 0, y0 + 0.18, L / 2 - 0.02); [-0.38, 0, 0.38].forEach((x) => { T.kasten(0.17, 0.2, 0.02, F.tinte, x, y0 + 0.2, L / 2 + 0.004); T.kasten(0.21, 0.03, 0.03, F.papier, x, y0 + 0.315, L / 2 + 0.008); }); for (let i = 0; i < 9; i++) T.rund(0.007, 0.007, h - 0.3, 4, F.schiefer, -W / 2 + 0.1 + i * (W - 0.2) / 8, y0 + 0.3 + (h - 0.3) / 2, L / 2 - 0.02);
    T.kasten(W + 0.1, 0.03, 0.26, F.holz, 0, y0 + 0.04, L / 2 + 0.13); T.kasten(W + 0.24, 0.035, L + 0.24, F.schiefer, 0, y0 + h + 0.06, 0, 0.1); T.stab([-W / 2 - 0.06, y0 + h + 0.2, 0], [W / 2 + 0.06, y0 + h + 0.2, 0], 0.014, F.holz, 5); [-1, 1].forEach((s) => T.rund(0.014, 0.014, 0.16, 5, F.holz, s * W / 2, y0 + h + 0.13, 0));
  },
  anim(o, H, t, dt, schnell) {
    const d = Math.floor(st.day), q = dI(d), nacht = eveOn, gut = !inSnow() && WX.rain[q] < TAUBE.regen, n = o.tiere.length, [sx, sz] = nStallOrt(o), s = -o.ez, L = GARD.lawn;
    if (!nacht && gut && !schnell && !REDUCE && t > TFLUG.next) { if (TFLUG.next && t > TFLUG.bis) { TFLUG.an = t; TFLUG.bis = t + 24000; } TFLUG.next = t + 90000; } // zwischendurch drehen sie von selbst eine Runde
    const flug = !nacht && !schnell && t < TFLUG.bis;
    H.t.forEach((P, i) => {
      if (i >= n) return; P.neu = false; if (nacht) { P.m.visible = false; return; }
      const reihe = i % 3, u = (Math.floor(i / 3) - 1.4) * 0.3 + reihe * 0.09, sitz = reihe === 0 ? [u, TAUBH + 1.0, 0] : reihe === 1 ? [u, TAUBH + 0.055, 0.56] : [u * 1.5, 0, 0.85], X = sx + sitz[0], Z = sz + sitz[2] * s, Y = terraceY(o.x, o.z) + sitz[1];
      let x = X, y = Y, z = Z, pose = 'steh', f = 0;
      if (flug) { // Ellipse über Garten und Dächern; beim Start und zur Landung läuft die Bahn auf den Sitzplatz zu
        const e = Math.max(0, Math.min(1, (t - TFLUG.an - i * 130) / 3200, (TFLUG.bis - t - i * 110) / 3200)), w = e * e * (3 - 2 * e), a = (t - TFLUG.an) / 2300 + i * 0.13 + Math.sin(i * 7) * 0.12, r = 0.3 + 0.045 * (i % 4), fx = Math.cos(a) * L.w * r, fz = -0.6 + Math.sin(a) * L.d * r * 0.8, fy = 3.3 + 0.35 * Math.sin(a * 2) + 0.17 * (i % 3);
        x += (fx - x) * w; y += (fy - y) * w; z += (fz - z) * w; if (e > 0) { pose = 'flug'; f = Math.floor(t / 95 + i * 0.6) % 2; faceTo(P.m, -Math.sin(a) * L.w, Math.cos(a) * L.d); }
      }
      if (pose === 'steh') { const k = Math.floor((t + i * 1900) / 2600) % 5; pose = reihe === 2 ? (k % 2 ? 'pick' : 'steh') : k > 2 ? 'ruh' : 'steh'; f = pose === 'ruh' && k === 4 ? 1 : 0; P.m.userData.face = (i + Math.floor((t + i * 3100) / 9000)) % 2 ? 1 : -1; }
      if (P.st === 'froh') { if (t > P.heartT) { P.heartT = t + 700; popAt(x, y + 0.35, z, heartSm); } if (t - P.t0 > 2600) P.st = 'steh'; }
      P.x = x; P.z = z; if (!i && frnd() < dt * 0.05) nutzLaut('taube'); showFlat(P.m, x, y, z, nutzTex('taube', o.tiere[i].f, pose, f));
    });
  }
};
