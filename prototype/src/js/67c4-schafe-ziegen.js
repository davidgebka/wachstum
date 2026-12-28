// ---------- Schafe und Ziegen: Zeichnung, Unterstände, Verhalten ----------
const nBeine = (g, c, geh, i, x0, x1, y0, y1, w, huf) => [[x0, 1], [x0 + 9, -1], [x1, -1], [x1 + 9, 1]].forEach(([x, s], q) => { const v = geh ? [6, 0, -6, 0][i % 4] * s : 0; fL(g, q % 2 ? c : nDunkel(c, 0.2), w, [[x, y0], [x + v, y1]]); fL(g, huf, w, [[x + v, y1 - 3], [x + v, y1]]); });
NBILD.schaf = {
  w: 0.74, h: 0.65, zaun: 'weide', laut: [[330, 300, 0.12, 'sawtooth', 0.8], [310, 330, 0.1, 'sawtooth', 0.9], [300, 260, 0.3, 'sawtooth', 0.8]],
  key: (o) => { const d = today(); return (schafDa(d) ? Math.round((SIM && SIM.nutz && SIM.nutz.schaf ? SIM.nutz.schaf.gras[dI(d)] : 1) * 5) : 9) + '|' + GARD.trees.map((t) => (t.rs ? 1 : 0)).join(''); },
  zeichne(g, f, pose, i, D) {
    const [c0, c1] = D.farben[f % D.farben.length], nackt = f >= D.farben.length || i >= 10, wo = nackt ? nHell(FT[c0], 0.35) : FT[c0], ge = FT[c1], ho = FT.dunkelholz, ruh = pose === 'ruh', y = ruh ? 18 : 0, frisst = pose === 'pick', fr = i % 10;
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), sw = Math.sin(fr / 4 * Math.PI * 2) * 5, ox = ang === 'q' || ang === 'qb' ? 10 : 0;
      [[50, sw * 0.4], [57, -sw * 0.4], [71, -sw * 0.4], [78, sw * 0.4]].forEach(([x, dx]) => fL(g, ge, 6, [[x, 78], [x + dx, 102]]));
      if (ang === 'f' || ang === 'q') {
        fE(g, 64, 68, ang === 'q' ? 28 : 24, 20, wo);
        if (!nackt) [[46, 62, 15], [82, 62, 15], [56, 52, 14], [72, 52, 14]].forEach(([a, b, r]) => fE(g, a, b, r, r * 0.9, wo));
        fE(g, 45 + ox, 52, 7.5, 3.8, nDunkel(ge, 0.18), -0.45); fE(g, 83 + ox, 52, 7.5, 3.8, ge, 0.45);
        fE(g, 64 + ox, 54, 13.5, 13, ge); if (!nackt) fE(g, 64 + ox, 41, 11, 6.5, wo);
        if (D.horn) { g.strokeStyle = ho; g.lineWidth = 4; g.beginPath(); g.arc(49 + ox, 49, 6.5, 1.4, 4.2); g.stroke(); g.beginPath(); g.arc(79 + ox, 49, 6.5, -1.0, 1.8); g.stroke(); }
        [[59 + ox, 53], [69 + ox, 53]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.3, 2.3, FT.papier); fE(g, ex + 0.4, ey, 1.25, 1.25, FT.tinte); fE(g, ex + 0.9, ey - 0.6, 0.5, 0.5, FT.papier); });
      } else {
        fE(g, 46, 51, 7.5, 3.8, nDunkel(ge, 0.18), -0.45); fE(g, 82, 51, 7.5, 3.8, nDunkel(ge, 0.18), 0.45);
        fE(g, 64, 66, ang === 'qb' ? 28 : 24, 20, wo); fE(g, 64 - ox * 0.8, 72, 9.5, 8.5, nDunkel(wo, 0.12));
      }
      return;
    }
    if (pose === 'sit_q') { // Phase 4: Dreiviertel-Ansicht von vorn
      fE(g, 64, 72, 26, 20, wo);
      if (!nackt) {
        [[46, 62, 16], [82, 62, 16], [56, 52, 15], [72, 52, 15], [50, 78, 14], [78, 78, 14]].forEach(([a, b, r]) => fE(g, a, b, r, r * 0.9, wo));
        [[56, 50, 9], [72, 49, 9]].forEach(([a, b, r]) => fE(g, a, b, r, r * 0.72, nHell(wo, 0.14)));
      }
      fE(g, 52, 89, 5.5, 4.5, ge); fE(g, 76, 89, 5.5, 4.5, ge);
      fE(g, 45, 52, 7.5, 3.8, nDunkel(ge, 0.18), -0.45);
      fE(g, 83, 52, 7.5, 3.8, ge, 0.45);
      fE(g, 64, 54, 13.5, 13, ge);
      if (!nackt) { fE(g, 64, 41, 11, 6.5, wo); fE(g, 62, 39, 6.5, 3.5, nHell(wo, 0.14)); }
      if (D.horn) { g.strokeStyle = ho; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(49, 49, 6.5, 1.4, 4.2); g.stroke(); g.beginPath(); g.arc(79, 49, 6.5, -1.0, 1.8); g.stroke(); }
      [[59, 53], [69, 53]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.3, 2.3, FT.papier); fE(g, ex + 0.4, ey, 1.25, 1.25, FT.tinte); fE(g, ex + 0.9, ey - 0.6, 0.5, 0.5, FT.papier); });
      return;
    }
    if (!ruh) nBeine(g, ge, pose === 'geh', fr, 36, 72, 76, 105, 6, FT.tinte);
    if (nackt) { g.fillStyle = wo; g.beginPath(); g.ellipse(56, 66 + y, 32, 17, 0, 0, 7); g.fill(); fE(g, 56, 74 + y, 24, 6, nDunkel(wo, 0.12)); }
    else {
      fE(g, 24, 68 + y, 8, 7, nDunkel(wo, 0.12)); // kleiner Schwanz
      [[34, 62, 17], [48, 54, 18], [64, 54, 18], [78, 60, 17], [40, 74, 17], [58, 76, 19], [75, 74, 16]].forEach(([a, b, r]) => fE(g, a, b + y, r, r * 0.92, wo));
      [[42, 60], [58, 66], [72, 62], [50, 78]].forEach(([a, b]) => { g.strokeStyle = nDunkel(wo, 0.14); g.lineWidth = 2.4; g.beginPath(); g.arc(a, b + y, 6, 0.4, 2.8); g.stroke(); });
      [[48, 52, 9], [64, 51, 9]].forEach(([a, b, r]) => fE(g, a, b + y, r, r * 0.72, nHell(wo, 0.14))); // sanfter Lichtschein oben
    }
    const kx = frisst ? 101 : 97, ky = frisst ? 90 : 46 + y;
    fL(g, nackt ? wo : ge, 13, [[84, 60 + y], [kx - 3, ky - 2]]);
    fP(g, ge, [[kx - 9, ky - 9], [kx + 4, ky - 9], [kx + 17, ky + 6], [kx + 12, ky + 12], [kx - 7, ky + 8]]);
    fE(g, kx - 12, ky - 3, 7, 3.6, nDunkel(ge, 0.18), 0.5);
    if (!nackt) { fE(g, kx - 3, ky - 11, 9.5, 6.2, wo); fE(g, kx - 5, ky - 13, 5.5, 3.5, nHell(wo, 0.14)); }
    if (D.horn) { g.strokeStyle = ho; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.arc(kx - 8, ky - 4, 8, -1.9, 1.7); g.stroke(); }
    if (ruh && fr) fL(g, FT.papier, 1.6, [[kx + 1, ky - 2], [kx + 6, ky - 1]]);
    else { fE(g, kx + 4, ky - 2, 2.4, 2.4, FT.papier); fE(g, kx + 4.5, ky - 2, 1.3, 1.3, FT.tinte); fE(g, kx + 5.0, ky - 2.6, 0.55, 0.55, FT.papier); }
  },
  stall(T, o, D) { // Schäferkarren mit Tonnendach auf vier Rädern
    const F = FT, W = 1.0, L = 0.62, y0 = 0.24, h = 0.5; T.kasten(W, 0.05, L, F.dunkelholz, 0, y0, 0); T.kasten(W - 0.04, h, L - 0.04, F.meer, 0, y0 + h / 2, 0); for (let i = 1; i < 7; i++) T.kasten(0.012, h, L - 0.03, F.meer + '|0.84', -W / 2 + i * W / 7, y0 + h / 2, 0);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 0.5) / 7; T.kasten(W + 0.12, 0.03, 0.17, i % 2 ? F.schiefer : F.schiefer + '|0.9', 0, y0 + h + Math.sin(a) * 0.17, Math.cos(a) * L * 0.56, Math.PI / 2 - a); } [-1, 1].forEach((s) => T.kasten(0.02, 0.15, L - 0.12, F.meer + '|0.92', s * (W / 2 - 0.03), y0 + h + 0.06, 0));
    [[-0.34, 1], [0.34, 1], [-0.34, -1], [0.34, -1]].forEach(([x, s]) => { T.rund(0.15, 0.15, 0.045, 14, F.dunkelholz, x, 0.15, s * (L / 2 + 0.03), Math.PI / 2); T.rund(0.045, 0.045, 0.06, 8, F.ocker, x, 0.15, s * (L / 2 + 0.035), Math.PI / 2); });
    T.kasten(0.28, 0.4, 0.02, F.kohle, -0.18, y0 + 0.23, L / 2); T.kasten(0.03, 0.42, 0.03, F.papier, -0.34, y0 + 0.23, L / 2 + 0.005); T.kasten(0.03, 0.42, 0.03, F.papier, -0.02, y0 + 0.23, L / 2 + 0.005); T.kasten(0.2, 0.18, 0.02, F.papier, 0.25, y0 + 0.3, L / 2); T.kasten(0.15, 0.13, 0.025, F.kohle, 0.25, y0 + 0.3, L / 2 + 0.002); T.kasten(0.28, 0.025, 0.34, F.bronze, -0.18, 0.13, L / 2 + 0.17, 0.55);
  },
  extra(G, o, D) { // Gras je nach Stand der Weide, Tränke, Rindenschutz an Bäumen
    const T = bauTeile(G), g = schafDa(today()) ? +NBILD.schaf.key(o).split('|')[0] / 5 : 1, n = Math.round(g * o.b * o.t * 7); let q = 9; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    if (g < 0.35) T.kasten(o.b * 0.6, 0.004, o.t * 0.55, FT.lehm, -o.ex * 0.2, 0.006, -o.ez * 0.15); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * (o.b - 0.2), z = (r() - 0.5) * (o.t - 0.2), h = 0.05 + 0.1 * g * r(); T.rund(0, 0.02, h, 3, i % 3 ? FT.blattgruen : FT.maigruen, x, h / 2, z, 0, r() * 6); }
    T.kasten(0.5, 0.16, 0.24, FT.schiefer, -o.ex * (o.b / 2 - 0.4), 0.08, o.ez * (o.t / 2 - 0.35)); T.kasten(0.42, 0.02, 0.17, FT.meer, -o.ex * (o.b / 2 - 0.4), 0.155, o.ez * (o.t / 2 - 0.35));
    GARD.trees.forEach((t) => { if (!t.rs || !inGehege(o, t.x, t.z, 0.15)) return; for (let i = 0; i < 9; i++) { const a = i * 0.7; T.kasten(0.03, 0.75, 0.012, FT.holz, t.x - o.x + Math.cos(a) * 0.15, 0.38, t.z - o.z + Math.sin(a) * 0.15, 0, -a + Math.PI / 2); } T.rund(0.158, 0.158, 0.02, 9, FT.schiefer, t.x - o.x, 0.6, t.z - o.z); }); T.fertig();
  },
  anim(o, H, t, dt, schnell) { nVieh('schaf', o, H, t, dt, schnell, schafDa(Math.floor(st.day))); },
  tick(o) { const d = Math.floor(st.day); if (NBILD.schaf.tag === d || !MEAD.cut || !MEAD.nx || !schafDa(d)) return; NBILD.schaf.tag = d; const now = absDay(); for (let q = 0; q < MEAD.cut.length; q++) { const i = q % MEAD.nx, x = MEAD.x0 + i * MEAD.s, z = MEAD.z0 + (q - i) / MEAD.nx * MEAD.s; if (inGehege(o, x, z)) MEAD.cut[q] = Math.max(MEAD.cut[q], now - 1); } } // die Weide ist abgefressen, auch wenn sie weiterziehen
};
NBILD.ziege = {
  w: 0.8, h: 0.7, zaun: 'rohr', laut: [[420, 380, 0.08, 'sawtooth', 0.8], [390, 430, 0.07, 'sawtooth', 0.9], [430, 380, 0.07, 'sawtooth', 0.9], [390, 330, 0.24, 'sawtooth', 0.8]],
  key: () => (nutzLiegt('milch') >= 1 ? 1 : 0) + '|' + (ziegeWeg(today()) ? 1 : 0),
  zeichne(g, f, pose, i, D) {
    const [c0, c1] = D.farben[f] || D.farben[0], fe = FT[c0], fl = FT[c1], dk = nDunkel(fe, 0.18), ho = FT.schiefer, ruh = pose === 'ruh', y = ruh ? 18 : 0, frisst = pose === 'pick';
    if (pose.startsWith('geh_')) {
      const ang = pose.slice(4), sw = Math.sin(i / 4 * Math.PI * 2) * 5, ox = ang === 'q' || ang === 'qb' ? 12 : 0;
      [[52, sw * 0.4], [58, -sw * 0.4], [70, -sw * 0.4], [76, sw * 0.4]].forEach(([x, dx]) => { fL(g, fe, 5.5, [[x, 72], [x + dx, 102]]); fL(g, FT.tinte, 5.5, [[x + dx, 99], [x + dx, 102]]); });
      if (ang === 'f' || ang === 'q') {
        fE(g, 64, 65, ang === 'q' ? 24 : 17, ang === 'q' ? 16 : 20, fe); fE(g, 64, 68, ang === 'q' ? 14 : 10, 13, fl);
        g.strokeStyle = ho; g.lineWidth = 4.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(57 + ox, 30); g.quadraticCurveTo(48 + ox, 16, 42 + ox, 22); g.stroke();
        g.beginPath(); g.moveTo(71 + ox, 30); g.quadraticCurveTo(80 + ox, 16, 86 + ox, 22); g.stroke();
        fE(g, 46 + ox, 39, 8.5, 3.8, dk, -0.35); fE(g, 82 + ox, 39, 8.5, 3.8, fe, 0.35);
        fP(g, fe, [[52 + ox, 32], [76 + ox, 32], [71 + ox, 56], [57 + ox, 56]]); fP(g, fl, [[59 + ox, 44], [69 + ox, 44], [67 + ox, 56], [61 + ox, 56]]);
        fP(g, dk, [[61 + ox, 56], [67 + ox, 56], [64 + ox, 66]]);
        [[58 + ox, 41], [70 + ox, 41]].forEach(([ex, ey]) => { fE(g, ex, ey, 2.2, 2.3, FT.tinte); fE(g, ex + 0.7, ey - 0.7, 0.75, 0.75, FT.papier); });
      } else {
        g.strokeStyle = ho; g.lineWidth = 4.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(57 + ox, 30); g.quadraticCurveTo(48 + ox, 16, 42 + ox, 22); g.stroke();
        g.beginPath(); g.moveTo(71 + ox, 30); g.quadraticCurveTo(80 + ox, 16, 86 + ox, 22); g.stroke();
        fE(g, 46 + ox, 39, 8.5, 3.8, dk, -0.35); fE(g, 82 + ox, 39, 8.5, 3.8, dk, 0.35);
        fE(g, 64 + ox, 38, 13, 12, fe); fE(g, 64, 65, ang === 'qb' ? 24 : 17, ang === 'qb' ? 16 : 20, fe);
        fP(g, nHell(fe, 0.14), [[60, 58], [68, 58], [64, 46]]);
      }
      return;
    }
    if (!ruh) nBeine(g, fe, pose === 'geh', i, 36, 74, 70, 105, 6, FT.tinte); fL(g, fe, 6, [[27, 54 + y], [19, 43 + y]]);
    g.fillStyle = fe; g.beginPath(); g.moveTo(25, 54 + y); g.quadraticCurveTo(56, 44 + y, 88, 50 + y); g.quadraticCurveTo(94, 66 + y, 84, 76 + y); g.quadraticCurveTo(54, 90 + y, 32, 78 + y); g.quadraticCurveTo(22, 68 + y, 25, 54 + y); g.fill();
    fE(g, 56, 51 + y, 20, 4.5, nHell(fe, 0.14), 0.04); // sanfter Rückenlichtsaum
    g.fillStyle = fl; g.beginPath(); g.ellipse(50, 66 + y, 15, 11, 0.2, 0, 7); g.fill();
    if (!ruh) fE(g, 42, 84, 7, 5, FT.kirschbluete);
    const kx = frisst ? 106 : 98, ky = frisst ? 88 : 30 + y; fP(g, fe, frisst ? [[78, 50], [92, 52], [kx + 3, ky - 4], [kx - 9, ky], [80, 72]] : [[74, 50 + y], [kx - 9, ky - 2], [kx + 4, ky + 6], [92, 64 + y], [80, 70 + y]]);
    g.strokeStyle = ho; g.lineWidth = 4.6; g.lineCap = 'round';
    [[-4, 0], [1, 2]].forEach(([a, b], hi) => {
      g.beginPath(); g.moveTo(kx + a, ky - 7); g.quadraticCurveTo(kx + a - 3, ky - 22 + b, kx + a - 15, ky - 24 + b); g.stroke();
      if (hi === 1) [[0.3, -4, -14], [0.55, -8, -20], [0.78, -12, -23]].forEach(([, rx, ry]) => fL(g, nHell(ho, 0.28), 1.4, [[kx + a + rx, ky + b + ry - 1.5], [kx + a + rx + 1.5, ky + b + ry + 1.5]]));
    });
    fP(g, fe, [[kx - 8, ky - 8], [kx + 5, ky - 8], [kx + 19, ky + 6], [kx + 15, ky + 12], [kx - 5, ky + 9]]);
    fP(g, fl, [[kx + 6, ky - 7], [kx + 19, ky + 6], [kx + 16, ky + 10], [kx + 8, ky + 2]]);
    fE(g, kx - 13, ky - 2, 8.2, 4.0, dk, 0.35);
    fP(g, dk, [[kx + 6, ky + 10], [kx + 13.5, ky + 11], [kx + 8, ky + 24], [kx + 5, ky + 19]]); // Ohr, Bart
    if (ruh && i) fL(g, FT.tinte, 1.8, [[kx, ky - 2], [kx + 5, ky - 1]]);
    else { fE(g, kx + 3, ky - 2, 2.2, 2.3, FT.tinte); fE(g, kx + 3.7, ky - 2.8, 0.75, 0.75, FT.papier); }
  },
  stall(T, o, D) { // Unterstand aus Trockenmauer, vorn offen, mit Pultdach aus Ziegeln
    const F = FT, W = 1.1, L = 0.8, h = 0.85; T.kasten(W, h, 0.14, F.sand, 0, h / 2, -L / 2 + 0.07); [-1, 1].forEach((s) => T.kasten(0.14, h - 0.06, L, F.sand + '|0.95', s * (W / 2 - 0.07), h / 2 - 0.03, 0)); let q = 4; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; T.kasten(0.012, 0.09 + 0.05 * r(), 0.14 + 0.1 * r(), i % 3 ? F.schiefer : F.sand + '|0.85', s * (W / 2 + 0.002), 0.1 + 0.62 * r(), (r() - 0.5) * 0.52); }
    for (let i = 0; i < 8; i++) T.rund(0.08, 0.08, L + 0.22, 6, i % 2 ? F.terrakotta : F.terrakotta + '|0.86', -W / 2 + i * W / 7, h + 0.08, 0.02, Math.PI / 2 + 0.12); T.kasten(W, 0.06, 0.07, F.dunkelholz, 0, h - 0.02, L / 2 - 0.02); T.kasten(W - 0.3, 0.05, L - 0.2, F.stroh, 0, 0.025, 0); T.kasten(0.55, 0.22, 0.16, F.holz, 0, 0.3, -L / 2 + 0.22); T.kasten(0.5, 0.1, 0.12, F.ocker, 0, 0.42, -L / 2 + 0.22);
  },
  extra(G, o) { // Kletterfelsen und Milchkanne am Tor
    const T = bauTeile(G), x = -o.ex * (o.b / 2 - 0.65), z = o.ez * (o.t / 2 - 0.62); T.kasten(0.85, 0.2, 0.68, FT.schiefer, x, 0.1, z, 0, 0.2); T.kasten(0.52, 0.2, 0.44, FT.schiefer + '|1.1', x, 0.3, z, 0, -0.15); if (nutzLiegt('milch') >= 1) { const q = nTor(o), a = q.x - o.x + 0.42, b = q.z - o.z + o.ez * 0.22; T.rund(0.1, 0.115, 0.24, 12, FT.schnee, a, 0.12, b); T.rund(0.06, 0.1, 0.06, 12, FT.schnee + '|0.92', a, 0.27, b); T.rund(0.07, 0.07, 0.035, 12, FT.schiefer, a, 0.315, b); } T.fertig();
  },
  anim(o, H, t, dt, schnell) { nVieh('ziege', o, H, t, dt, schnell, true); }
};
// Gemeinsames Verhalten: grasen, gehen, ruhen; Ziegen klettern auf den Felsen, eine reißt manchmal aus
const nVieh = (k, o, H, t, dt, schnell, da) => {
  const d = Math.floor(st.day), q = dI(d), kalt = inSnow(), nacht = eveOn, schaf = k === 'schaf', E = SIM.nutz[k], nackt = schaf && E.schur && d >= E.schur && d < E.schur + 110, flucht = !schaf && ziegeWeg(d), ev = flucht && SIM.nutzEv && SIM.nutzEv.find((e) => e.wer === 'ziege' && e.d === d), ziel = ev ? cells[ev.k] : null, fels = [o.x - o.ex * (o.b / 2 - 0.65), o.z + o.ez * (o.t / 2 - 0.62)], wo = (da ? 1 : 0) + '|' + (flucht ? d : 0) + '|' + o.x + '|' + o.z;
  if (H.wo !== wo) { if (H.wo) H.t.forEach((P, i) => { if (da && P.m.visible && Math.hypot(P.x - o.x, P.z - o.z) < 9 && !schnell && !st.roots) { const [x, z] = i === 0 && ziel ? [ziel.x, ziel.b.z + ziel.b.d / 2 + 0.25] : nHofPunkt(o); if (i === 0 || inGehege(o, P.x, P.z, 0.3)) nGeh(o, P, x, z); else P.path = [[x, z]]; } }); H.wo = wo; }
  H.t.forEach((P, i) => {
    if (i >= o.tiere.length) return; if (!da || ((nacht || kalt) && !(i === 0 && flucht))) { P.m.visible = false; if (!da) P.neu = true; return; }
    if (P.neu) { P.neu = false; [P.x, P.z] = i === 0 && ziel ? [ziel.x, ziel.b.z + ziel.b.d / 2 + 0.25] : nHofPunkt(o); P.path = []; P.st = 'pick'; P.next = t + 1500 + i * 900; P.m.userData.face = i % 2 ? 1 : -1; }
    let pose = 'steh', f = 0, y = groundY(P.x, P.z) + 0.004;
    if (schnell) { P.path = []; pose = i % 2 ? 'steh' : 'pick'; } else if (P.path.length) { nLauf(P, dt, flucht && i === 0 ? 0.8 : 0.3); pose = nGehPose(P); f = Math.floor(P.walk / 0.07) % 4; if (!P.path.length) { P.st = 'pick'; P.t0 = t; P.next = t + 3500 + frnd() * 5000; } }
    else if (P.st === 'froh') { if (t > P.heartT) { P.heartT = t + 700; popAt(P.x, 0.65, P.z, heartSm); } if (t - P.t0 > 2600) P.st = 'steh'; }
    else {
      const nah = schaf && chr.visible && Math.hypot(FIG.x - P.x, FIG.z - P.z) < 2.2;
      pose = P.st; f = pose === 'ruh' && (t + i * 900) % 5200 > 1400 ? 1 : 0; if (pose === 'pick' && Math.floor((t - (P.t0 || 0)) / 1500) % 4 === 3) pose = nah ? 'sit_q' : 'steh'; else if (pose === 'steh' && nah) pose = 'sit_q';
      if (t > P.next && !(i === 0 && flucht)) { const r = frnd(); P.t0 = t; P.next = t + 4000 + frnd() * 6000; if (!schaf && r < 0.25) P.path = [fels]; else if (r < 0.65) P.path = [nHofPunkt(o)]; else P.st = r < 0.8 ? 'ruh' : r < 0.92 ? 'pick' : 'steh'; } }
    if (!schaf && Math.abs(P.x - fels[0]) < 0.24 && Math.abs(P.z - fels[1]) < 0.2) { y += 0.4; if (pose === 'pick') pose = 'steh'; } else if (!schaf && Math.abs(P.x - fels[0]) < 0.42 && Math.abs(P.z - fels[1]) < 0.34) y += 0.2;
    if (!schnell && i === 0 && frnd() < dt * 0.025) nutzLaut(k); showFlat(P.m, P.x, y, P.z, nutzTex(k, o.tiere[i].f, pose, f + (nackt ? 10 : 0)));
  });
};
