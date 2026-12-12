// ---------- Pflanzenbild je Tag ----------
const shootState = (c, d, k, sh) => { const born = 128 + (sh || 0) + k * 4, cut = c.cut[k]; const start = cut != null && d >= cut ? cut : born; const age = d - start; return age < 6 ? 0 : age < 38 ? 1 : 2; };
const OVER = { E: { leaf: '#b5cf62', leaf2: '#93b84a', leaf3: '#e2eda0' }, F: { leaf: '#4f8a4a', leaf2: '#3b7040', leaf3: '#7fb06a' }, Py: { leaf: '#b8b25e', leaf2: '#9b984e', leaf3: '#d8d08a', stem: '#8f8a4a' } };
// Biomasse: Stress während des Wachstums macht die Pflanze kleiner (bis 30 %), Schneckenfraß zusätzlich
const lookOf = (c, d) => {
  const lk = lookOf0(c, d); if (!lk) return lk;
  if (c.vig) { const v = c.vig[dI(d)], f = 0.7 + 0.3 * Math.min(1, v); lk.sc *= f; lk.wx *= f; }
  if (lk.ov) return lk;
  const hv = c.hs ? c.hs[dI(d)] : 0;
  if (hv > 0.25) { lk.ov = BLIGHT; lk.key += 'h'; lk.droop = 0.92; }
  else if (wstressAt(c, d, 6) < 0.6) { lk.ov = DRYPAL; lk.key += 'w'; lk.droop = 0.9; }
  else if (lk.p.k !== 'B' && stressAt(c, d, 12) < 0.72) { lk.ov = NPALE; lk.key += 'n'; }
  return lk;
};
const lookOf0 = (c, d) => {
  const p = phaseOf(c, d); if (!p) return null;
  const k = p.k, g = SS(p.a, p.m, d), sc = p.s0 + (p.s1 - p.s0) * g;
  const d0 = d; d = devDay(p, d); // Stadien nach Entwicklung (Wärmesumme), nicht nach Kalender
  if (k === 'T') {
    const fruit = d < 165 ? 'none' : d < 206 ? 'green' : 'red', mask = [0, 1, 2].map((q) => shootState(c, d0, q, p.sh));
    return { key: 'T' + fruit + mask.join(''), k, p, sc, wx: 1 + (sc - 1) * 0.5, o: { fruit, mask, big: false }, mask };
  }
  if (k === 'B') { const v = d < 160 ? 'B' : d < 186 ? 'B2' : 'B2p'; return { key: v, k: v, p, sc, wx: sc }; }
  if (k === 'P') { const late = d > 198, fl = d >= 165 && d < 194; return { key: 'P' + (late ? 'y' : '') + (fl ? 'f' : ''), k, p, sc, wx: sc, o: { fl }, ov: late ? OVER.Py : null }; }
  if (k === 'Q') { const fl = d >= 185 && d < 238, fr = d < 212 ? '' : d < 242 ? 'g' : 'o'; return { key: 'Q' + (fl ? 'f' : '') + fr, k, p, sc, wx: sc, o: { fl, fr } }; }
  if (k === 'R') { const fl = d >= 115 && d < 152, fr = d >= 145 && d < 194 ? (d < 157 ? 'g' : 'r') : ''; return { key: 'R' + (fl ? 'f' : '') + fr, k, p, sc, wx: sc, o: { fl, fr } }; }
  return { key: k, k, p, sc, wx: sc };
};
const HF = { T: 0.68, P: 0.3, Q: 0.16, L: 0.3, G: 0.24, M: 0.22, R: 0.1 };
const heightOf = (lk) => (lk ? (HF[lk.k] || 0.18) * lk.sc : 0);
// zusätzliche Formen: Kürbis, Erdbeere, Lauch
const SH2 = {
  Q: (o) => {
    const m = mk();
    m.S('stem', 'M0 -1C-8 -3 -18 -2 -31 1', 2); m.S('stem', 'M0 -1C8 -2 17 0 30 2', 2); m.S('stem', 'M0 -1C-3 -6 -8 -9 -14 -11', 1.6);
    [[-29, 0, -150], [-21, -3, -125], [-11, -6, -100], [0, -8, -88], [10, -5, -68], [20, -2, -52], [28, 1, -28], [-14, -10, -112], [14, -9, -74]].forEach(([x, y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', x, y, a, 13, 11));
    if (o.fl) [[-6, -15], [17, -11], [-22, -6]].forEach(([x, y]) => m.F('flower', petals(x, y, 4.5, 5)));
    if (o.fr) [[-12, -1], [14, 0]].forEach(([x, y]) => { m.F(o.fr === 'o' ? 'fruitO' : 'fruitG2', ell(x, y, 7.5, 5.5)); m.S('rib', 'M' + P(x - 2.5, y - 5) + 'q-2 5 0 10M' + P(x + 2.5, y - 5) + 'q2 5 0 10', 0.8); m.S('stem', 'M' + P(x, y - 5) + 'l1 -2.5', 1.6); });
    return m.s;
  },
  R: (o) => {
    const m = mk();
    [[-150, 11], [-118, 13], [-90, 12], [-62, 13], [-30, 11]].forEach(([a, l], i) => { const e = pol(a, l); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1); m.L('leaf2', e[0], e[1], a - 40, 5.5, 3.6); m.L(i % 2 ? 'leaf' : 'leaf2', e[0], e[1], a, 6, 3.8); m.L('leaf', e[0], e[1], a + 40, 5.5, 3.6); });
    if (o.fl) [[-8, -6], [7, -5]].forEach(([x, y]) => { m.F('flowerW', petals(x, y, 2.8, 5)); m.F('flower', circ(x, y, 1)); });
    if (o.fr) [[-9, -2], [8, -1.5], [1, -3]].forEach(([x, y]) => m.F(o.fr === 'r' ? 'berry' : 'berryG', 'M' + P(x, y + 3) + 'C' + P(x - 3.2, y + 1) + ' ' + P(x - 3, y - 2.6) + ' ' + P(x, y - 2.6) + 'C' + P(x + 3, y - 2.6) + ' ' + P(x + 3.2, y + 1) + ' ' + P(x, y + 3) + 'Z'));
    return m.s;
  },
  L: () => {
    const m = mk(); m.F('leekW', 'M-2.4 0L-2.2 -13L2.2 -13L2.4 0Z');
    m.S('leek', 'M-0.5 -12C-3 -19 -8 -25 -14 -29', 3); m.S('leek2', 'M0.5 -12C3 -20 7 -26 12 -31', 3); m.S('leek', 'M0 -13C-1 -21 -3 -28 -5 -35', 2.8); m.S('leek2', 'M0 -13C1 -20 3 -25 7 -28', 2.6);
    return m.s;
  }
};
const PAL2 = Object.assign({}, PAL, { fruitO: '#ec8a2b', fruitG2: '#7fa64a', rib: '#c2651a', berry: '#e2384a', berryG: '#d9e7a6', leek: '#5f9a86', leek2: '#4a826f', leekW: '#eef2dc' });
const SHAPES = {
  T: (o) => B.T(o), b: () => B.b(), M: () => B.M(), B: () => B.B(), B2: () => B.B2({}), B2p: () => B.B2({ pods: true }), K: () => B.K(), C: () => B.C(), Z: () => B.Z(), S: () => B.S(), E: () => B.S(), F: () => B.S(), G: () => B.G(),
  P: (o) => { const s = B.P(); return o.fl ? s : s.filter((q) => q.r !== 'flowerW'); }, Q: (o) => SH2.Q(o), R: (o) => SH2.R(o), L: () => SH2.L()
};
// Draufsicht-Formen
const TOPV = {
  T: (o) => { const m = mk(); for (let i = 0; i < 7; i++) { const a = i * 51 + 10, L = 24 - (i % 3) * 3, e = pol(a, L); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1.2); [0.36, 0.64, 0.9].forEach((f, q) => { const p = pol(a, L * f); m.L(q % 2 ? 'leaf2' : 'leaf', p[0], p[1], a - 60, 6.5, 2.8); m.L('leaf', p[0], p[1], a + 60, 6.5, 2.8); }); m.L('leaf2', e[0], e[1], a, 7, 3); }
    if (o.fruit !== 'none') [[9, 5], [12, 8], [7, 10], [-10, -6], [-13, -3]].forEach(([x, y]) => m.F(o.fruit === 'red' ? 'fruit' : 'fruitG', circ(x, y, 2.6)));
    m.F('flower', petals(-6, 12, 2.4, 5)); m.F('flower', petals(10, -9, 2.4, 5)); m.F('leaf3', circ(0, 0, 3)); return m.s; },
  b: () => { const m = mk(); [0, 90, 180, 270, 45, 135, 225, 315].forEach((a, q) => m.L(q < 4 ? 'leaf2' : 'leaf', 0, 0, a, q < 4 ? 12 : 8, q < 4 ? 6 : 4.5)); m.F('leaf3', circ(0, 0, 3)); return m.s; },
  M: () => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 60, 12, 3.5); [[-5, -3], [5, -2], [0, 6]].forEach(([x, y]) => { m.F('flower2', petals(x, y, 5, 10)); m.F('flowerC', circ(x, y, 1.8)); }); return m.s; },
  B: () => { const m = mk(); m.L('leaf2', 0, 0, 0, 9, 6); m.L('leaf', 0, 0, 180, 9, 6); return m.s; },
  B2: (o) => { const m = mk(); for (let q = 0; q < 5; q++) { const a = q * 72, p = pol(a, 7); [-35, 0, 35].forEach((d, r) => m.L(r === 1 ? 'leaf' : 'leaf2', p[0], p[1], a + d, 8, 5.5)); } if (o && o.pods) [[-4, 3], [5, -3], [2, 7]].forEach(([x, y]) => m.S('pod', 'M' + P(x, y) + 'l5 2', 2)); return m.s; },
  G: () => { const m = mk(); for (let q = 0; q < 8; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 45, 11, 3); [[-4, -3], [4, 1], [-1, 5]].forEach(([x, y]) => m.F('flowerL', circ(x, y, 3))); return m.s; },
  K: () => { const m = mk(); for (let q = 0; q < 6; q++) { const a = q * 60 + 20, e = pol(a, 13); m.S('bulbStem', 'M0 0L' + P(e[0], e[1]), 1.4); m.L('leaf4', e[0], e[1], a, 8, 5.5); } m.F('bulb', circ(0, 0, 7)); return m.s; },
  C: () => { const m = mk(); [20, 140, 260].forEach((a) => { const e = pol(a, 15); m.S('leaf', 'M0 0L' + P(e[0], e[1]), 1); [0.4, 0.7, 1].forEach((f) => { const p = pol(a, 15 * f); m.L('leaf2', p[0], p[1], a - 40, 4, 2.4); m.L('leaf2', p[0], p[1], a + 40, 4, 2.4); }); }); m.F('root', circ(0, 0, 3)); return m.s; },
  Z: () => { const m = mk(); [15, 105, 195, 285].forEach((a, q) => { const e = pol(a, 18); m.S(q % 2 ? 'leaf' : 'leaf2', 'M0 0L' + P(e[0], e[1]), 2.4); }); m.F('bulb2', circ(0, 0, 4.5)); return m.s; },
  S: () => { const m = mk(); m.F('leaf2', circ(0, 0, 14)); for (let q = 0; q < 8; q++) m.L('leaf', 0, 0, q * 45 + 20, 13, 6); m.F('leaf3', circ(0, 0, 6)); return m.s; },
  P: (o) => { const m = mk(); for (let q = 0; q < 7; q++) { const a = q * 51 + 5, e = pol(a, 12); m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, a, 14, 5.5); m.L('leaf2', e[0], e[1], a + 50, 6, 3); m.L('leaf', e[0], e[1], a - 50, 6, 3); } if (o.fl) [[-4, -5], [6, 2], [-2, 7]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.6, 5))); return m.s; },
  Q: (o) => { const m = mk(); for (let q = 0; q < 6; q++) { const a = q * 60 + 15, e = pol(a, 18); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1.6); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], a, 14, 11); } if (o.fl) [[-8, 10], [12, -8]].forEach(([x, y]) => m.F('flower', petals(x, y, 4, 5))); if (o.fr) [[-14, -4], [10, 14]].forEach(([x, y]) => m.F(o.fr === 'o' ? 'fruitO' : 'fruitG2', circ(x, y, 6.5))); return m.s; },
  R: (o) => { const m = mk(); for (let q = 0; q < 5; q++) { const a = q * 72 + 10, e = pol(a, 8); m.L('leaf2', e[0], e[1], a - 40, 6, 4); m.L('leaf', e[0], e[1], a, 6.5, 4.2); m.L('leaf2', e[0], e[1], a + 40, 6, 4); } if (o.fl) [[-6, 3], [5, -5]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.6, 5))); if (o.fr) [[-8, 6], [7, -3], [2, 9]].forEach(([x, y]) => m.F(o.fr === 'r' ? 'berry' : 'berryG', circ(x, y, 2.4))); return m.s; },
  L: () => { const m = mk(); [[12, 18, 'leek'], [192, 16, 'leek2'], [-14, 14, 'leek2'], [168, 15, 'leek']].forEach(([a, l, r]) => { const e = pol(a, l); m.S(r, 'M0 0L' + P(e[0], e[1]), 3); }); m.F('leekW', circ(0, 0, 2.6)); return m.s; }
};
TOPV.E = TOPV.S; TOPV.F = TOPV.S; TOPV.B2p = () => TOPV.B2({ pods: true });
// ---------- Texturen ----------
const VBT = [-34, -82, 68, 88], VBO = [-22, -40, 44, 44], VBQ = [-36, -34, 72, 38], VBTOP = [-28, -28, 56, 56], VBTOPQ = [-34, -34, 68, 68];
const texCache = {};
const drawShapes = (shapes, vb, px) => {
  const c = document.createElement('canvas'); c.width = Math.round(vb[2] * px); c.height = Math.round(vb[3] * px);
  const g = c.getContext('2d'); g.setTransform(px, 0, 0, px, -vb[0] * px, -vb[1] * px); g.lineCap = 'round'; g.lineJoin = 'round';
  shapes.forEach((s) => { const p = new Path2D(s.d); if (s.f && s.f !== 'none') { g.fillStyle = s.f; g.fill(p); } if (s.st && s.st !== 'none' && s.sw) { g.lineWidth = s.sw; g.strokeStyle = s.st; g.stroke(p); } });
  return c;
};
const texFor = (look, top) => {
  const key = (top ? 'top:' : '') + look.key;
  if (texCache[key]) return texCache[key];
  const k = look.k;
  const raw = top ? TOPV[k](look.o || {}) : SHAPES[k](look.o || {});
  const shapes = paint(raw, { pal: PAL2, shade: 'rgba(20,40,20,0.13)', over: Object.assign({ stake: 'none' }, look.ov || OVER[k] || {}) });
  const vb = top ? (k === 'Q' ? VBTOPQ : VBTOP) : (k === 'T' ? VBT : k === 'Q' ? VBQ : VBO);
  const cv = drawShapes(shapes, vb, top ? 6 : 8);
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4;
  const alpha = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  texCache[key] = { t, vb, cv, alpha };
  return texCache[key];
};
runSim();
