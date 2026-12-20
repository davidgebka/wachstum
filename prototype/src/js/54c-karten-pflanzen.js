// ---------- Karten in Papierschnitt (C3-5b): Bäume, Hecke, Wiese ----------
// Die alten Körper (Kronenballen, Äste, Früchte; Hecke; Grasbüschel) bleiben als unsichtbare Träger auf Ebene 1 (nur die Schattenkarte zeichnet sie,
// sie tragen Treffer, Lage und Schatten); gezeichnet werden Karten, die zur Kamera stehen (Ortho: Drehen der Ansicht kippt nichts).
// Detailstufen nach Gerätepixeln (Stilwerte `karten.*.stufen`, Hysterese `hyst`).
const kStufe = (cur, v, T, H) => { // Stufe 0..T.length nach Wert v mit Hysterese
  let i = cur == null || cur < 0 ? 0 : cur; const h = cur == null || cur < 0 ? 1 : H;
  while (i < T.length && v > T[i] * h) i++; while (i > 0 && v < T[i - 1] / h) i--; return i;
};
// ---------- Bäume ----------
const baumKarten = () => {
  if (STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].baum3d) { baumAus(); return; }
  const KB = KPAR.baum, ids = Object.keys(TREES3);
  Object.keys(K.G).forEach((k) => { if (k.slice(0, 5) === 'baum:' && !TREES3[k.slice(5)]) kGrWeg(k); });
  ids.forEach((id) => {
    const T = TREES3[id]; if (!T || !T.t || !T.balls) return;
    if (T.kKey !== T.key) { kTraeger(T.g); T.kKey = T.key; T.kSig = ''; }
    const gp = T.g.position, g0 = treeGeoAt(T.t, st.day), pxm = kPxM(), rpx = Math.max(0.2, g0.r) * pxm;
    T.kS = kStufe(T.kS, rpx, KB.stufen, KB.hyst);
    const sc = T.balls.length && T.balls[0].visible ? 1 : 0, ci = (c) => c.getHex();
    const sig = [T.key, T.kS, T.balls.map((b) => (b.visible ? Math.round(b.scale.x * 400) : 0)).join(','), ci(T.crownM.color), ci(T.blosM.color), ci(T.fruitM.color), T.blosI.visible ? T.blosI.count : 0, T.fruitN || 0, sc, g0.cy.toFixed(2)].join('|');
    const gr = kGr('baum:' + id);
    if (sig !== T.kSig || kStale(gr)) { T.kSig = sig; baumBauen(T, gr, KB, rpx, g0); }
    kDeck(gr, T.shown == null ? 1 : T.shown); kSicht(gr, gr.op > 0.01);
  });
};
const baumBauen = (T, gr, KB, rpx, g0) => {
  const L = [], gp = T.g.position, S = T.kS, rb = kImgBand(), rs = kImgScheibe(), rbl = kImgBluete(), cd = kCamPush(1), px1 = 1 / kPxM();
  const tb = kTint(T.barkM.color), tw = kTint(T.wsM.color), tc = kTint(T.crownM.color), tf = kTint(T.fruitM.color), tbl = kTint(T.blosM.color), tpf = kTint(OBSTK.pfahl);
  const push = (m) => [gp.x + cd[0] * m, cd[1] * m, gp.z + cd[2] * m];
  const lauf = T.balls.some((b) => b.visible);
  // Stamm und Äste als Bänder (Mindestbreite 1,6 Pixel)
  const minW = 1.6 * px1;
  T.segs.forEach((q, i) => {
    if (S === 0 && i > 0) return; if (S === 1 && q[8] !== 'b') return; if (S === 1 && i > 0 && lauf) return;
    const t = q[8] === 'w' ? tw : q[8] === 'p' ? tpf : tb;
    L.push({ r: rb, p: [gp.x + q[0], q[1], gp.z + q[2]], e: [gp.x + q[3], q[4], gp.z + q[5]], w0: Math.max(minW, 2 * q[6]), w1: Math.max(minW, 2 * q[7]), tint: t, lit: 0 });
  });
  // kahle Zweige (Winterbild): je Ast ein paar dünne Bänder
  if (!lauf && S >= 2) { const rnd = kRng(31 + (+T.t.id.slice(1))); T.segs.forEach((q, i) => { if (i === 0 || q[8] !== 'b') return; const dx = q[3] - q[0], dy = q[4] - q[1], dz = q[5] - q[2], len = Math.hypot(dx, dy, dz) || 1;
    for (let k = 0; k < 4; k++) { const u = 0.4 + 0.2 * k, bx = q[0] + dx * u, by = q[1] + dy * u, bz = q[2] + dz * u, a = rnd() * 6.28, l = len * (0.28 + 0.18 * rnd()) * (1.1 - u * 0.4); L.push({ r: rb, p: [gp.x + bx, by, gp.z + bz], e: [gp.x + bx + Math.cos(a) * l * 0.8 + dx / len * l * 0.4, by + l * (0.35 + 0.4 * rnd()), gp.z + bz + Math.sin(a) * l * 0.8 + dz / len * l * 0.4], w0: Math.max(minW, 0.02), w1: Math.max(minW * 0.8, 0.006), tint: tb, lit: 0 }); } }); }
  // Krone
  if (S === 0 && lauf) { const R = Math.max(0.25, g0.r * 1.05), W = R * 2 / 0.76, p = push(0.1); p[1] = g0.cy; L.push({ r: kImgLaub(0), p, b: [-W / 2, -W / 2, W / 2, W / 2], tint: tc, lit: 0 }); }
  else if (lauf) {
    T.balls.forEach((b, i) => { if (!b.visible) return; const s = b.scale.x, W = s * KB.kartenBreite, m = KB.schub + KB.schubS * s, p = push(m); p[0] += b.position.x; p[1] = b.position.y; p[2] += b.position.z; L.push({ r: kImgLaub(i % 3), p, b: [-W / 2, -W / 2 - W * 0.02, W / 2, W / 2 - W * 0.02], tint: tc, lit: 0 }); });
  }
  // Blüten
  if (T.blosI.visible && S >= 1) T.balls.forEach((b) => { if (!b.visible) return; const s = b.scale.x; b.userData.blos.forEach(([x, y, z, r], k) => { if (S === 1 && k % 3) return; const W = Math.max(r * s * KB.blueteBreite, 3.4 * px1), p = push(KB.schub + KB.schubS * s + KB.schubF); p[0] += b.position.x + x * s; p[1] = b.position.y + y * s; p[2] += b.position.z + z * s; L.push({ r: rbl, p, b: [-W / 2, -W / 2, W / 2, W / 2], tint: tbl, lit: 0 }); }); });
  // Früchte als Papierscheiben
  const nf = Math.min(T.fruitN || 0, T.fruits.length);
  for (let i = 0; i < nf; i++) { const f = T.fruits[i], w = Math.max(f.m.scale.x * 2 * KB.fruchtBreite, 3.4 * px1), h = Math.max(f.m.scale.y * 2 * KB.fruchtBreite, 3.4 * px1), p = push(KB.schub + KB.schubF + KB.schubS * 0.4); p[0] += f.p.x; p[1] = f.p.y; p[2] += f.p.z; L.push({ r: rs, p, b: [-w / 2, -h / 2, w / 2, h / 2], tint: tf, lit: 0 }); }
  kSetze(gr, L);
};
const baumAus = () => { Object.keys(TREES3).forEach((id) => { const T = TREES3[id]; T.g.traverse((m) => { if (m.isMesh) m.layers.set(0); }); T.kKey = null; kGrWeg('baum:' + id); }); };

// ---------- Hecke ----------
// buildHedge (85f-hecke.js) ruft heckeKarte auf, wenn Karten an sind: der Körper wird Träger (Schatten), die Karten kommen in die Gruppe 'hecke:<Seite>'
const heckeKarte = (H, d, G, lk, h, wide, g, L, K0, bloom, berry) => {
  const KH = KPAR.hecke, gr = kGr('hecke:' + H.s), ux = (g.bx - g.ax) / L, uz = (g.bz - g.az) / L, art = (H.k === 'wild' || h > K0.cut + 0.1) ? 'wild' : 'schnitt';
  const rnd = kRng(77 + H.s.charCodeAt(0)), px1 = 1 / kPxM(), out = [], cdp = kCamPush(1);
  const tL = kTint(lk.leaf, lk.thin < 0.7 ? 0.8 : 1), tT = kTint(lk.top, lk.thin < 0.7 ? 0.8 : 1), S = G.userData.kS = 1;
  const W = Math.max(0.8, wide * 1.7), Hh = h * (art === 'wild' ? 1.12 : 1.04), yb = -0.04 * h, step = 0.36, n2 = Math.max(3, Math.ceil(L / step));
  for (let i = 0; i <= n2; i++) {
    const u = i / n2, cx = g.ax + (g.bx - g.ax) * u, cz = g.az + (g.bz - g.az) * u, v = i % 3, jh = art === 'wild' ? 1 + (rnd() - 0.5) * 0.14 : 1;
    const m = KH.schub + 0.025 * (i % 2);
    out.push({ r: kImgHecke(art, false, v), p: [cx + cdp[0] * m, yb + cdp[1] * m, cz + cdp[2] * m], b: [-W / 2, 0, W / 2, Hh * jh], tint: tL, lit: 0 });
    out.push({ r: kImgHecke(art, true, v), p: [cx + cdp[0] * (m + 0.03), yb + Hh * jh * 0.5 + cdp[1] * (m + 0.03), cz + cdp[2] * (m + 0.03)], b: [-W * 0.38, 0, W * 0.38, Hh * jh * 0.42], tint: tT, lit: 0 });
  }
  if (bloom || berry) {
    const nD = Math.min(150, Math.round(L * (bloom ? 16 : 12))), col = bloom ? (H.k === 'wild' ? MOEHC.wildBluete : MOEHC.weissBluete) : H.k === 'liguster' ? MOEHC.ligusterBeere : MOEHC.wildBeere, t = kTint(col), r0 = bloom ? kImgBluete() : kImgScheibe(), w = bloom ? 0.075 : 0.055;
    for (let q = 0; q < nD; q++) { const u = rnd(), cx = g.ax + (g.bx - g.ax) * u, cz = g.az + (g.bz - g.az) * u, y = h * (0.28 + 0.66 * rnd()), m = KH.schub + 0.12; out.push({ r: r0, p: [cx + cdp[0] * m, y + cdp[1] * m, cz + cdp[2] * m], b: [-Math.max(w, 3.4 * px1) / 2, -Math.max(w, 3.4 * px1) / 2, Math.max(w, 3.4 * px1) / 2, Math.max(w, 3.4 * px1) / 2], tint: t, lit: 0 }); }
  }
  kSetze(gr, out); G.userData.gr = gr; return gr;
};
const heckeKarten = () => { // je Bild: Durchsichtigkeit der Hecke (hedgeFade) auf die Karten übertragen, Karten nach Tafeltausch neu setzen
  if (STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].hecke3d) { heckeAus(); return; }
  Object.keys(HEDGE3).forEach((s) => { const G = HEDGE3[s], gr = K.G['hecke:' + s]; if (!G || !gr) return; if (kStale(gr)) { hedgeK = ''; return; } kDeck(gr, G.userData.op == null ? 1 : G.userData.op); kSicht(gr, true); });
  Object.keys(K.G).forEach((k) => { if (k.slice(0, 6) === 'hecke:' && !HEDGE3[k.slice(6)]) kGrWeg(k); });
};
const heckeAus = () => { Object.keys(K.G).filter((k) => k.slice(0, 6) === 'hecke:').forEach(kGrWeg); Object.keys(HEDGE3).forEach((s) => { const G = HEDGE3[s]; if (G) G.traverse((m) => { if (m.isMesh) m.layers.set(0); }); }); };

// ---------- Wiese ----------
// Je Zelle zwei Grasbüschel und eine Blume als Karten; Stufen nach Büschelbreite in Gerätepixeln: 0 fern (nur hohes Gras, einzelne Karten, ruhig),
// 1 mittel (ein Büschel je Zelle und Blumen), 2 nah (zwei Büschel je Zelle). Die Karten werden nur bei Änderung neu geschrieben.
const wieseKarten = () => {
  if (STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].wieseRuhig) { wieseAus(); return; }
  const KW = KPAR.wiese; if (typeof MEAD === 'undefined' || !MEAD.mesh) return;
  const on = isCozy() && !st.roots, gr = kGr('wiese');
  if (!MEAD.kTr) { MEAD.mesh.layers.set(1); MEAD.fl.layers.set(1); MEAD.kTr = MEAD.mesh; MEAD.kFl = MEAD.fl; }
  if (MEAD.mesh !== MEAD.kTr) { MEAD.mesh.layers.set(1); MEAD.fl.layers.set(1); MEAD.kTr = MEAD.mesh; MEAD.kFl = MEAD.fl; MEAD.kSig = ''; }
  if (!on) { kSicht(gr, false); return; }
  const bw = 0.14 * kPxM(); MEAD.kS = kStufe(MEAD.kS, bw, KW.stufen, KW.hyst);
  const sig = MEAD.kS + '|' + MEAD.nx + 'x' + MEAD.nz + '|' + MEAD.n;
  if (MEAD.kDirty !== false || sig !== MEAD.kSig || kStale(gr)) { MEAD.kSig = sig; MEAD.kDirty = false; wieseBauen(gr, KW); }
  kSicht(gr, true);
};
const wieseBauen = (gr, KW) => {
  const S = MEAD.kS, now = absDay(), dd = Math.floor(st.day), s = MEAD.s, base = lawnMats[0].color, bloom = dd > seas('wieseBlueteVon') && dd < seas('wieseBlueteBis'), snow = wxNow.cover > 0.3, px1 = 1 / kPxM(), L = [];
  const rImg = [kImgBuschel(0), kImgBuschel(1), kImgBuschel(2)], rb = kImgBluete(), cc = new THREE.Color(), J = MEAD.jit, cd = kCamPush(0.02);
  for (let q = 0; q < MEAD.ok.length; q++) {
    if (!MEAD.ok[q]) continue;
    const i = q % MEAD.nx, j = (q - i) / MEAD.nx, x = MEAD.x0 + i * s, z = MEAD.z0 + j * s, w = MEAD.wear[q], H = grassH(q, now), h = (0.014 + 0.12 * H) * (1 - 0.8 * w) * (snow ? 0.4 : 1);
    if (S === 0 && H < 0.38) continue; // fern: nur hohes Gras
    const nT = S === 2 ? 2 : 1;
    for (let t = 0; t < nT; t++) {
      const jx = (J[q * 4 + t] - 0.5) * s * 0.9, jz = (J[q * 4 + 1 + t] - 0.5) * s * 0.9, hh = Math.max(h * (0.8 + 0.4 * J[q * 4 + t]) * KW.hoehe, 2.2 * px1), ww = Math.max((0.1 + 0.04 * H) * KW.breite * (S === 0 ? 1.6 : 1), 2.6 * px1);
      cc.copy(base).lerp(mGreen, 0.3 + 0.15 * H).multiplyScalar(0.98 + 0.12 * J[q * 4 + 3 - t]); if (H > 0.55) cc.lerp(mTall, (H - 0.55) * 0.9); if (w > 0.3) cc.lerp(mDry, (w - 0.3) * 0.5);
      L.push({ r: rImg[(q + t) % 3], p: [x + jx + cd[0], 0 + cd[1], z + jz + cd[2]], b: [-ww / 2, 0, ww / 2, hh * (S === 0 ? 1.15 : 1.1)], tint: kTint(cc), lit: 1 });
    }
    if (S >= 1) { const on = bloom && H > 0.5 && w < 0.3 && J[q * 4 + 2] < 0.2 + (H - 0.5) * 0.5; if (on) { const fw = Math.max(0.05 * (0.8 + 0.5 * J[q * 4 + 1]), 3.2 * px1); cc.set(FLC[Math.floor(J[q * 4 + 3] * FLC.length)]); L.push({ r: rb, p: [x + (J[q * 4] - 0.5) * s * 0.9 + cd[0] * 2, h * 0.95 + cd[1] * 2, z + (J[q * 4 + 1] - 0.5) * s * 0.9 + cd[2] * 2], b: [-fw / 2, -fw / 2, fw / 2, fw / 2], tint: kTint(cc), lit: 1 }); } }
  }
  kSetze(gr, L);
};
const wieseAus = () => { kGrWeg('wiese'); if (typeof MEAD !== 'undefined' && MEAD.mesh) { MEAD.mesh.layers.set(0); MEAD.fl.layers.set(0); MEAD.kTr = null; } };
