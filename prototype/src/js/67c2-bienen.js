// ---------- Bienen: Beuten, Flugverkehr und Schwarm ----------
const BIENB = { n: 14, m: [], schw: null, ort: 0, tag: 0 };
const bienTex = [0, 1].map((f) => spriteTex(24, 20, (g) => { const k = FT.tinte; fE(g, 11, 6 - f, 6, f ? 2.4 : 4.4, FT.papier, -0.5); fE(g, 12, 12, 7, 4.4, FT.ocker); fL(g, k, 1.8, [[9, 8.5], [9, 15.5]]); fL(g, k, 1.8, [[13, 8], [13, 16]]); fE(g, 18.5, 11.5, 2.8, 2.8, k); }));
const traubeTex = (() => { let t = null; return () => t || (t = hiTex(96, 112, (g) => { let q = 5; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; fE(g, 48, 50, 30, 40, nDunkel(FT.bronze, 0.25)); fP(g, nDunkel(FT.bronze, 0.25), [[24, 66], [72, 66], [50, 108]]); for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()), x = 48 + Math.cos(a) * d * 28, y = 50 + Math.sin(a) * d * 40; fE(g, x, y, 4.4, 2.8, i % 3 ? FT.ocker : FT.bronze, a); if (i % 3 === 0) fE(g, x - 4, y - 3, 3.4, 1.7, FT.papier, a); } })); })();
// Wo sich der Schwarm niederlässt: an Bäumen, sonst am Kompost und am Schuppen
const schwarmOrte = () => { const L = GARD.trees.map((t) => ({ x: t.x, z: t.z, y: terraceY(t.x, t.z) + 1.05, n: OBST[t.art].baum })); const s = shedVorn(); return L.concat([{ x: GARD.heap.x, z: GARD.heap.z + 0.35, y: 0.95, n: 'Komposthaufen' }, { x: s.x, z: s.z, y: 1.5, n: SHN().n }]); };
const beuteOrt = (o, i) => { const n = o.kol, s = -o.ez; return [o.x + (n > 1 ? (i ? 0.37 : -0.37) : 0), o.z, s]; }; // s: Seite des Fluglochs
NBILD.biene = {
  w: 0.05, h: 0.042, zaun: null, laut: [[180, 190, 0.5, 'sawtooth', 0.35]],
  key: (o) => [o.kol, SIM && SIM.nutz && SIM.nutz.biene ? (nutzTage('nraum', 'biene').some((d) => d <= today()) && today() < 262 ? 1 : 0) : 0].join('|'),
  bild(g, f, p, i, D) { // Beute für Menüs, dazu eine große Biene
    const c = D.kasten === 'juubako' ? [FT.holz, FT.bronze, FT.holz] : D.kasten === 'bunt' ? [FT.meer, FT.papier, FT.ocker] : [FT.papier, FT.ocker, FT.papier];
    c.forEach((q, j) => { const y = 78 - j * 22; g.fillStyle = q; g.fillRect(18, y, 56, 21); g.fillStyle = nDunkel(q, 0.16); g.fillRect(18, y + 17, 56, 4); g.fillRect(38, y + 6, 16, 3.5); }); g.fillStyle = FT.kohle; g.fillRect(34, 92, 24, 4); g.fillStyle = D.kasten === 'juubako' ? FT.dunkelholz : FT.schiefer; g.fillRect(12, 26, 68, 8); [[22, 99], [66, 99]].forEach(([x, y]) => { g.fillStyle = FT.dunkelholz; g.fillRect(x, y, 6, 9); });
    g.save(); g.translate(98, 40); g.rotate(-0.25); fE(g, -4, -11, 7, 12, nHell(FT.papier, 0.2), -0.6); fE(g, 5, -12, 6, 11, FT.papier, 0.3); fE(g, 0, 0, 17, 10, FT.ocker); [-8, -1, 6].forEach((x) => fL(g, FT.tinte, 4, [[x, -8], [x, 8]])); fE(g, 16, -1, 7, 7, FT.tinte); fE(g, 18, -3, 1.6, 1.6, FT.papier); g.restore();
  },
  stall(T, o, D) {
    const F = FT, jp = D.kasten === 'juubako', bunt = D.kasten === 'bunt', ein = (x, i) => {
      const hoch = NBILD.biene.key(o).split('|')[1] === '1', w = jp ? 0.28 : 0.44, t = jp ? 0.28 : 0.46, h = jp ? 0.17 : 0.24, n = jp ? 4 : hoch ? 4 : 2, y0 = 0.3, C = jp ? [F.holz, F.bronze] : bunt ? [[F.meer, F.papier], [F.ocker, F.papier]][i] : [[F.papier, F.papier], [F.ocker, F.papier]][i];
      if (jp) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => T.kasten(0.15, y0, 0.15, F.schiefer, x + a * 0.11, y0 / 2, b * 0.11)); else { [-1, 1].forEach((a) => { T.kasten(0.06, 0.06, 0.62, F.dunkelholz, x + a * 0.16, y0 - 0.05, 0); [-1, 1].forEach((b) => T.kasten(0.06, y0 - 0.08, 0.06, F.dunkelholz, x + a * 0.16, (y0 - 0.08) / 2, b * 0.24)); }); }
      T.kasten(w + 0.02, 0.05, t + 0.14, F.holz, x, y0 + 0.025, 0.05); T.kasten(w * 0.6, 0.022, 0.012, F.kohle, x, y0 + 0.064, t / 2 + 0.006); // Boden mit Anflugbrett, Flugloch
      for (let k = 0; k < n; k++) { const y = y0 + 0.05 + h * (k + 0.5), c = C[k > 1 ? 1 : 0] + (k % 2 ? '|0.95' : ''); T.kasten(w, h - 0.008, t, c, x, y, 0); T.kasten(w + 0.004, 0.012, t + 0.004, C[k > 1 ? 1 : 0] + '|0.72', x, y - h / 2 + 0.004, 0); if (!jp) { T.kasten(0.12, 0.03, 0.012, C[k > 1 ? 1 : 0] + '|0.6', x, y + 0.03, t / 2 + 0.003); T.kasten(0.012, 0.03, 0.12, C[k > 1 ? 1 : 0] + '|0.6', x + w / 2 + 0.003, y + 0.03, 0); } else T.stab([x - w / 2 - 0.02, y, t / 2 + 0.004], [x + w / 2 + 0.02, y, t / 2 + 0.004], 0.006, F.stroh, 4); }
      const y1 = y0 + 0.05 + h * n; if (jp) { T.kasten(w + 0.2, 0.03, t + 0.24, F.dunkelholz, x, y1 + 0.05, 0, 0.12); T.rund(0.07, 0.09, 0.08, 7, F.schiefer, x + 0.03, y1 + 0.1, 0); } else { T.kasten(w + 0.05, 0.06, t + 0.05, F.schiefer, x, y1 + 0.03, 0); T.kasten(w + 0.05, 0.012, t + 0.05, F.schiefer + '|1.2', x, y1 + 0.064, 0); T.kasten(0.17, 0.07, 0.1, bunt ? F.sand : F.terrakotta, x + 0.05, y1 + 0.1, 0); } // Blechdeckel mit Stein
    };
    for (let i = 0; i < o.kol; i++) ein(o.kol > 1 ? (i ? 0.37 : -0.37) : 0, i);
  },
  tick(o, t) {
    const d = Math.floor(st.day), q = dI(d), E = SIM.nutz.biene, flug = E && nutzDa(o, d) && !eveOn && !inSnow() && WX.rain[q] < 2 ? flyDay(d) : 0, n = isCozy() || st.lvl === 'garden' ? Math.round(BIENB.n * flug * Math.min(1, E.V[q] / 25)) : 0;
    while (BIENB.m.length < BIENB.n) BIENB.m.push(mkFlat(NBILD.biene.w, NBILD.biene.h));
    BIENB.m.forEach((m, i) => { // vom Flugloch in zwei Bahnen zu den Blüten im Garten oder über den Zaun, und zurück
      if (i >= n) { m.visible = false; return; }
      const [hx, hz, s] = beuteOrt(o, i % o.kol), per = 5200 + i * 430, k = Math.floor(t / per + i * 0.37), u = (t / per + i * 0.37) % 1, raus = u < 0.5, v = raus ? u * 2 : 2 - u * 2, f = flowers.length && i % 2 ? flowers[(k * 5 + i * 3) % flowers.length] : null;
      const y0 = terraceY(o.x, o.z), sx = hx, sz = hz + s * 0.3, a = i * 2.4 + k, zx = f ? f.x : hx + Math.cos(a) * 6, zz = f ? f.z : hz + s * 2 + Math.sin(a) * 5, zy = f ? flowerY(f) : 3.2, w = SS(0, 1, v), x = sx + (zx - sx) * w + Math.sin(t * 0.006 + i) * 0.06, z = sz + (zz - sz) * w + s * Math.sin(v * Math.PI) * 0.5, y = y0 + 0.37 + (zy - y0 - 0.37) * w + Math.sin(v * Math.PI) * 0.45 + Math.sin(t * 0.017 + i) * 0.03;
      faceTo(m, raus ? zx - sx : sx - zx, raus ? zz - sz : sz - zz); showFlat(m, x, y, z, bienTex[Math.floor(t / 40 + i) % 2]);
    });
    if (!BIENB.schw) BIENB.schw = mkFlat(0.42, 0.49);
    if (schwarmJetzt(d)) { if (BIENB.tag !== E.schwarm) { BIENB.tag = E.schwarm; BIENB.ort = 0; } const L = schwarmOrte(), p = L[(BIENB.ort + E.schwarm) % L.length], c = camDir(st.az, st.el), l = 0.3 / Math.max(0.2, Math.hypot(c.x, c.z)); showFlat(BIENB.schw, p.x + c.x * l, p.y - 0.25 + Math.sin(t / 500) * 0.01, p.z + c.z * l, traubeTex()); } else BIENB.schw.visible = false;
  }
};
