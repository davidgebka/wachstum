// ---------- Pflanzenbild je Tag ----------
const shootState = (c, d, k, sh) => { const born = 128 + (sh || 0) + k * 4, cut = c.cut[k]; const start = cut != null && d >= cut ? cut : born; const age = d - start; return age < 6 ? 0 : age < 38 ? 1 : 2; };
const OVER = PFLC.ueber;
// Biomasse: Stress während des Wachstums macht die Pflanze kleiner (bis 30 %), Schneckenfraß zusätzlich
const lookOf = (c, d) => {
  const lk = lookOf0(c, d); if (!lk) return lk;
  if (GEIZ[lk.p.k] && (lk.k === lk.p.k || lk.k === lk.p.k + 'k') && !lk.mask) { const m = geizMaske(c, lk.p, d); if (m) { lk.mask = m; if (m.some((x) => x)) { lk.o = Object.assign({}, lk.o, { mask: m }); lk.key += 'g' + m.join(''); } } } // 28e2-geiz.js
  if (c.vig) { const v = c.vig[dI(d)], f = 0.7 + 0.3 * Math.min(1, v); lk.sc *= f; lk.wx *= f; }
  if (c.b._hk && c.b._hk.th && (lk.k === 'T' || lk.k === 'U' || istKletter(lk.k))) lk.sc *= 1 + 0.35 * Math.min(1, lk.sc); // im beheizten Glashaus an Schnüren bis unter die Lampen geleitet
  if (lk.ov) return lk;
  const hv = c.hs ? c.hs[dI(d)] : 0;
  if (hv > 0.25) { lk.ov = BLIGHT; lk.key += 'h'; lk.droop = 0.92; }
  else if (SIM && SIM.mark && SIM.mark.some((e) => e.k === c.k && !e.rin && d >= e.d && d - e.d < 24)) { lk.ov = PEEPAL; lk.key += 'u'; }
  else if (wstressAt(c, d, 6) < 0.6) { lk.ov = DRYPAL; lk.key += 'w'; lk.droop = 0.9; }
  else if (!LEGUM[lk.p.k] && stressAt(c, d, 12) < 0.72) { lk.ov = NPALE; lk.key += 'n'; }
  return lk;
};
// E19: vereinfachte, aber biologisch stimmige Keim- & Jugendstadien (Monokotyle, Dikotyle, Knolle, Jungpflanze, Staude; offen überschreibbar je Kultur via p.bio / CROP[k].bio, E18)
const PFL_BIO = kat('PFL_BIO', { Z: 'monokot', L: 'monokot', n: 'monokot', c: 'stauden', P: 'knolle', R: 'stauden', t: 'stauden', s: 'stauden', m: 'stauden', a: 'stauden', r: 'stauden', o: 'stauden', p: 'stauden', T: 'jungpflanze', I: 'jungpflanze', U: 'jungpflanze', W: 'jungpflanze', Y: 'jungpflanze', b: 'jungpflanze', e: 'jungpflanze', h: 'stauden', u: 'stauden', j: 'stauden', q: 'stauden', l: 'monokot' });
const lookOf0 = (c, d) => {
  const p = phaseOf(c, d); if (!p) return null;
  const k = p.k, g = SS(p.a, p.m, d), sc = p.s0 + (p.s1 - p.s0) * g;
  const d0 = d; d = devDay(p, d); // Stadien nach Entwicklung (Wärmesumme), nicht nach Kalender
  if (!(typeof PERBL !== 'undefined' && PERBL[k])) {
    const bio = p.bio || (CROP[k] && CROP[k].bio) || PFL_BIO[k] || 'dikot';
    if (bio !== 'stauden' && g < 0.14) {
      const sk = bio === 'monokot' ? 'keimM' : bio === 'knolle' ? 'jungK' : bio === 'jungpflanze' ? 'jungD' : 'keimD';
      return { key: sk, k: sk, p, sc: Math.max(bio === 'jungpflanze' ? 0.72 : 0.55, sc * (bio === 'jungpflanze' ? 0.9 : 1.4)), wx: Math.max(0.65, sc) };
    }
    if (bio !== 'stauden' && bio !== 'jungpflanze' && g < 0.28) {
      const sk = bio === 'monokot' ? 'jungM' : bio === 'knolle' ? 'jungK' : 'jungD';
      return { key: sk, k: sk, p, sc: Math.max(0.68, sc * 1.2), wx: Math.max(0.68, sc * 1.2) };
    }
  }
  if (k === 'T') {
    const fruit = d < 165 ? 'none' : d < 206 ? 'green' : 'red', mask = [0, 1, 2].map((q) => shootState(c, d0, q, p.sh));
    return { key: 'T' + fruit + mask.join(''), k, p, sc, wx: 1 + (sc - 1) * 0.5, o: { fruit, mask, big: false }, mask };
  }
  if (ranktHoch(c.b, p) && k !== 'H') { const w = BLOOMW[k], fl = w ? d >= w[0] && d < w[1] : d >= 158 && d < 200, fr = d >= CROP[k].m - 8 ? 1 : 0; return { key: k + 'k' + (fl ? 'f' : '') + fr, k: k + 'k', p, sc, wx: 1 + (sc - 1) * 0.5, o: { fl, fr } }; }
  if (k === 'B') { const v = d < 160 ? 'B' : d < 186 ? 'B2' : 'B2p', sen = d0 >= p.m + 24; return { key: v + (sen ? 's' : ''), k: v, p, sc, wx: sc, ov: sen ? OVER.Py : null }; }
  if (k === 'S' && d0 >= p.m + 12) { const bl = bluBlueht(p, d0) ? 'Sb' : 'Ss'; return { key: bl, k: bl, p, sc, wx: sc }; } // schießt erst hoch, Blüten nur, wo er blühen darf
  if (k === 'D' && d0 >= p.m + 8) return { key: 'Db', k: 'Db', p, sc, wx: sc };
  if (k === 'P') { const late = d > 198, fl = d >= 165 && d < 194; return { key: 'P' + (late ? 'y' : '') + (fl ? 'f' : ''), k, p, sc, wx: sc, o: { fl }, ov: late ? OVER.Py : null }; }
  if (k === 'Q') { const fl = d >= 185 && d < 238, fr = d < 212 ? '' : d < 242 ? 'g' : 'o'; return { key: 'Q' + (fl ? 'f' : '') + fr, k, p, sc, wx: sc, o: { fl, fr } }; }
  if (k === 'U' || k === 'Y' || k === 'W') { const w = BLOOMW[k], fl = d >= w[0] && d < w[1], fr = d >= CROP[k].m - 8 ? 1 : 0; return { key: k + (fl ? 'f' : '') + fr, k, p, sc, wx: k === 'U' ? 1 + (sc - 1) * 0.5 : sc, o: { fl, fr } }; }
  if (k === 'X') { const w = BLOOMW.X, fl = d >= w[0] - 6, sd = d >= w[1]; return { key: 'X' + (fl ? 'f' : '') + (sd ? 's' : ''), k, p, sc, wx: sc, o: { fl, sd } }; }
  if (DAUERTEXT[k]) return dauerLook(p, d0, sc);
  if (k === 'l') { const fl = d0 >= p.m - 32, fr = d0 >= p.m - 18, sen = d0 >= p.m + 24; return { key: 'l' + (fl ? 'f' : '') + (fr ? 'k' : '') + (sen ? 's' : ''), k, p, sc, wx: 1 + (sc - 1) * 0.45, o: { fl, fr }, ov: sen ? OVER.Py : null }; }
  if (PERBL[k]) { const w = PERBL[k], fl = d0 >= w[0] && d0 < w[1], dorm = d0 < 80 || d0 > 315; return { key: k + (fl ? 'f' : '') + (dorm ? 'd' : ''), k, p, sc: dorm ? sc * 0.55 : sc, wx: dorm ? sc * 0.55 : sc, o: { fl, dorm } }; }
  if (k === 'H') { const fl = d >= 150 && d < 172, pd = d >= 160; return { key: 'H' + (fl ? 'f' : '') + (pd ? 'p' : ''), k, p, sc, wx: 1 + (sc - 1) * 0.5, o: { fl, pd } }; }
  if (k === 'I') { const fr = d < 195 ? '' : d < 228 ? 'g' : 'r'; return { key: 'I' + fr, k, p, sc, wx: sc, o: { fr } }; }
  if (k === 'R') { const fl = d >= 115 && d < 152, fr = d >= 145 && d < 194 ? (d < 157 ? 'g' : 'r') : '', pk = fr === 'r' && birdLoss(BIRDL.R, c.x, c.z, c.b.net, d0) > 0.08; return { key: 'R' + (fl ? 'f' : '') + fr + (pk ? 'p' : ''), k, p, sc, wx: sc, o: { fl, fr, pk } }; }
  if (NEU[k] && (BLOOMW[k] || HFRUCHT[k])) { const fl = BLOOMW[k] ? bloomX(p, d0) : d0 >= p.m - 45 && d0 < p.m + 40, fr = d0 >= p.m - 6 ? 'r' : d0 >= p.m - 28 ? 'g' : ''; return { key: k + (fl ? 'f' : '') + fr, k, p, sc, wx: sc > 1.6 ? 1 + (sc - 1) * 0.6 : sc, o: { fl, fr } }; }
  return { key: k, k, p, sc, wx: sc };
};
const HF = HF0;
const heightOf = (lk) => (lk ? (HF[lk.k] || 0.18) * lk.sc : 0);
// Triebe, die man ausgeizen kann (28e2-geiz.js): helle kleine Triebe an den Stellen aus GEIZ
const geizTriebe = (m, k, mask) => (mask || []).forEach((x, q) => { if (!x) return; const [y, sd] = GEIZ[k].node[q], a = sd > 0 ? -62 : -118, e = pol(a, 5); m.L('shoot', 0, y - 1, a, 10, 4); m.L('shoot', e[0], y - 1 + e[1], sd > 0 ? -20 : -160, 6, 3); });
// zusätzliche Formen: Kürbis, Erdbeere, Lauch
const SH2 = kat('SH2', {
  Q: (o) => {
    const m = mk();
    m.S('stem', 'M0 -1C-8 -3 -18 -2 -31 1', 2); m.S('stem', 'M0 -1C8 -2 17 0 30 2', 2); m.S('stem', 'M0 -1C-3 -6 -8 -9 -14 -11', 1.6);
    [[-29, 0, -150], [-21, -3, -125], [-11, -6, -100], [0, -8, -88], [10, -5, -68], [20, -2, -52], [28, 1, -28], [-14, -10, -112], [14, -9, -74]].forEach(([x, y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', x, y, a, 13, 11));
    if (o.fl) [[-6, -15], [17, -11], [-22, -6]].forEach(([x, y]) => m.F('flower', petals(x, y, 4.5, 5)));
    [[-31, 1, -165], [30, 2, -15], [-14, -11, -140]].forEach(([x, y, a], q) => { if (o.mask && o.mask[q]) { m.L('shoot', x, y, a, 6, 3); m.L('shoot', x, y, a + 60 * (q === 1 ? -1 : 1), 5, 2.6); } });
    if (o.fr) [[-12, -1], [14, 0]].forEach(([x, y]) => { m.F(o.fr === 'o' ? 'fruitO' : 'fruitG2', ell(x, y, 7.5, 5.5)); m.S('rib', 'M' + P(x - 2.5, y - 5) + 'q-2 5 0 10M' + P(x + 2.5, y - 5) + 'q2 5 0 10', 0.8); m.S('stem', 'M' + P(x, y - 5) + 'l1 -2.5', 1.6); });
    return m.s;
  },
  R: (o) => {
    const m = mk();
    [[-150, 11], [-118, 13], [-90, 12], [-62, 13], [-30, 11]].forEach(([a, l], i) => { const e = pol(a, l); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1); m.L('leaf2', e[0], e[1], a - 40, 5.5, 3.6); m.L(i % 2 ? 'leaf' : 'leaf2', e[0], e[1], a, 6, 3.8); m.L('leaf', e[0], e[1], a + 40, 5.5, 3.6); });
    if (o.fl) [[-8, -6], [7, -5]].forEach(([x, y]) => { m.F('flowerW', petals(x, y, 2.8, 5)); m.F('flower', circ(x, y, 1)); });
    if (o.fr) [[-9, -2], [8, -1.5], [1, -3]].forEach(([x, y]) => m.F(o.fr === 'r' ? 'berry' : 'berryG', 'M' + P(x, y + 3) + 'C' + P(x - 3.2, y + 1) + ' ' + P(x - 3, y - 2.6) + ' ' + P(x, y - 2.6) + 'C' + P(x + 3, y - 2.6) + ' ' + P(x + 3.2, y + 1) + ' ' + P(x, y + 3) + 'Z'));
    if (o.pk) [[-9, -2], [8, -1.5]].forEach(([x, y]) => m.F('bite', circ(x + 1.4, y - 1, 1.5)));
    return m.s;
  },
  L: () => {
    const m = mk(); m.F('leekW', 'M-2.4 0L-2.2 -13L2.2 -13L2.4 0Z');
    m.S('leek', 'M-0.5 -12C-3 -19 -8 -25 -14 -29', 3); m.S('leek2', 'M0.5 -12C3 -20 7 -26 12 -31', 3); m.S('leek', 'M0 -13C-1 -21 -3 -28 -5 -35', 2.8); m.S('leek2', 'M0 -13C1 -20 3 -25 7 -28', 2.6);
    return m.s;
  }
});
// Runde 12: Gurke am Rankgitter, Zucchini, Radieschen, Spinat, Petersilie, Dill
const SH3 = kat('SH3', {
  U: (o) => {
    const m = mk();
    m.S('net', 'M-14 0V-78M14 0V-78', 1.2); for (let y = -10; y > -78; y -= 11) m.S('net', 'M-14 ' + y + 'H14', 0.5); m.S('net', 'M-14 -4L14 -40M14 -4L-14 -40M-14 -40L14 -76M14 -40L-14 -76', 0.5);
    m.S('stem', 'M0 0C-6 -12 6 -24 -2 -36C-8 -48 6 -58 1 -72', 1.6);
    [[-3, -8, -160], [3, -16, -20], [-2, -26, -150], [4, -34, -30], [-4, -44, -165], [3, -52, -15], [-1, -62, -140], [2, -70, -45]].forEach(([x, y, a], i) => { m.S('stem', 'M' + P(x, y) + 'l' + P(Math.cos(a * Math.PI / 180) * 4, Math.sin(a * Math.PI / 180) * 4), 0.8); m.L(i % 2 ? 'leaf' : 'leaf2', x + Math.cos(a * Math.PI / 180) * 3, y + Math.sin(a * Math.PI / 180) * 3, a, 10, 8); });
    [[7, -22], [-8, -50], [8, -60]].forEach(([x, y]) => m.S('tendril', 'M' + P(x, y) + 'c3 -2 4 2 1 3c-2 1 -3 -2 -1 -3', 0.6));
    geizTriebe(m, 'U', o.mask);
    if (o.fl) [[-6, -30], [6, -46], [-5, -64], [5, -20]].forEach(([x, y]) => m.F('flower', petals(x, y, 3, 5)));
    if (o.fr) [[5, -24], [-6, -40], [4, -54]].forEach(([x, y]) => { m.F('cuke', 'M' + P(x - 2, y) + 'C' + P(x - 2.6, y + 5) + ' ' + P(x - 1.6, y + 10) + ' ' + P(x, y + 11) + 'C' + P(x + 1.6, y + 10) + ' ' + P(x + 2.6, y + 5) + ' ' + P(x + 2, y) + 'Z'); m.S('stem', 'M' + P(x, y) + 'l0 -2', 0.9); });
    return m.s;
  },
  Y: (o) => {
    const m = mk();
    [[-150, 22], [-128, 25], [-106, 27], [-84, 28], [-62, 26], [-40, 24], [-20, 20], [-95, 16], [-70, 17]].forEach(([a, l], i) => { const e = pol(a, l); m.S('stem', 'M0 -2Q' + P(e[0] * 0.4, e[1] * 0.7) + ' ' + P(e[0] * 0.75, e[1] * 0.75), 1.4); m.L(i % 2 ? 'leaf' : 'leaf2', e[0] * 0.75, e[1] * 0.75, a, 12, 10); });
    if (o.fl) [[-5, -10], [7, -12]].forEach(([x, y]) => m.F('flower', petals(x, y, 4.5, 5)));
    if (o.fr) [[-14, -2, -18], [11, -2, 15]].forEach(([x, y, a]) => m.L('zucc', x, y, a, 16, 3.2));
    return m.s;
  },
  D: () => { const m = mk(); [[-150, 10], [-115, 12], [-75, 12], [-35, 10]].forEach(([a, l], i) => { const e = pol(a, 3); m.S('stem', 'M0 -2l' + P(e[0], e[1]), 0.9); m.L(i % 2 ? 'leaf' : 'leaf2', e[0], -2 + e[1], a, l, 4.5); }); m.F('radish', ell(0, -1, 3.6, 3.2)); m.S('root2', 'M0 2v4', 0.7); return m.s; },
  N: () => { const m = mk(); [[-160, 11], [-130, 13], [-100, 14], [-75, 14], [-48, 13], [-20, 11], [-115, 9], [-62, 9]].forEach(([a, l], i) => { const e = pol(a, 4); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1); m.F(i % 2 ? 'spin' : 'spin2', leafD(e[0], e[1], a, l, 5.5)); }); return m.s; },
  J: () => { const m = mk(); [[-150, 14], [-125, 16], [-100, 18], [-80, 18], [-55, 16], [-30, 14]].forEach(([a, l], i) => { const e = pol(a, l); m.S('stem', 'M0 0L' + P(e[0], e[1]), 0.9); [[0.55, 3], [0.8, 3.2], [1, 3.6]].forEach(([f, r]) => { const q = pol(a, l * f); m.F(i % 2 ? 'leaf' : 'leaf2', petals(q[0], q[1], r, 5)); }); }); return m.s; },
  X: (o) => {
    const m = mk(), h = o.fl ? 34 : 22;
    m.S('stem', 'M0 0C-1 -' + h * 0.4 + ' 1 -' + h * 0.7 + ' 0 -' + h, 1.1); m.S('stem', 'M0 -' + h * 0.45 + 'C-3 -' + h * 0.6 + ' -6 -' + h * 0.7 + ' -8 -' + h * 0.85, 0.8); m.S('stem', 'M0 -' + h * 0.55 + 'C3 -' + h * 0.7 + ' 5 -' + h * 0.8 + ' 7 -' + h * 0.9, 0.8);
    [[-150, 0.2], [-30, 0.25], [-140, 0.45], [-40, 0.5], [-120, 0.7], [-60, 0.72]].forEach(([a, f]) => { const y = -h * f; for (let q = 0; q < 4; q++) { const e = pol(a + (q - 1.5) * 18, 9); m.S('dill', 'M0 ' + r1(y) + 'l' + P(e[0], e[1]), 0.5); } });
    if (o.fl) [[0, -h], [-8, -h * 0.85], [7, -h * 0.9]].forEach(([x, y], i) => { for (let q = 0; q < 7; q++) { const e = pol(-160 + q * 23, i ? 4 : 6); m.S('stem', 'M' + P(x, y + 2) + 'l' + P(e[0], e[1] * 0.6), 0.4); m.F(o.sd ? 'dillS' : 'dillF', circ(x + e[0], y + 2 + e[1] * 0.6, 1)); } });
    return m.s;
  }
});
// Phase 3, Dezember 2026: Mangold, Erbse, Rote Bete, Paprika, Schnittlauch, Thymian, Salbei, Pfefferminze
const SH4 = kat('SH4', {
  A: () => { const m = mk(); [[-125, 20], [-105, 24], [-88, 26], [-70, 23], [-52, 19], [-140, 15], [-38, 15]].forEach(([a, l], i) => { const e = pol(a, l * 0.45); m.S('chard', 'M0 0L' + P(e[0], e[1]), 1.6); m.F(i % 2 ? 'leaf2' : 'chardL', leafD(e[0], e[1], a, l * 0.6, 7)); }); return m.s; },
  H: (o) => {
    const m = mk(); [[-9, -56], [-2, -60], [7, -54], [12, -46]].forEach(([x, y], i) => m.S('twig', 'M' + P(x * 0.4, 2) + 'L' + P(x, y) + 'M' + P(x * 0.7, y * 0.6) + 'l' + P(i % 2 ? 5 : -5, -6), 0.8));
    m.S('stem', 'M0 0C-3 -14 3 -26 -1 -38C-4 -46 2 -52 0 -58', 1.1);
    [[-1, -8], [1, -16], [-1, -24], [1, -32], [-1, -40], [1, -48]].forEach(([x, y], i) => { [-1, 1].forEach((sd) => m.L(i % 2 ? 'leaf' : 'leaf3', x + sd * 4, y, sd > 0 ? -20 : -160, 5, 3.4)); m.S('tendril', 'M' + P(x, y - 2) + 'c4 -2 5 2 2 3', 0.5); });
    if (o.fl) [[-5, -30], [5, -42], [-4, -50]].forEach(([x, y]) => { m.F('flowerW', petals(x, y, 2.4, 4)); m.F('flowerL', circ(x, y, 0.8)); });
    if (o.pd) [[4, -22], [-5, -34], [4, -40]].forEach(([x, y]) => m.L('peaPod', x, y, 100, 8, 2.2));
    return m.s;
  },
  V: () => { const m = mk(); [[-130, 18], [-108, 21], [-88, 22], [-68, 20], [-48, 17]].forEach(([a, l], i) => { const e = pol(a, 3); m.S('beetV', 'M0 -3l' + P(e[0] * 3, e[1] * 3), 1.2); m.F(i % 2 ? 'leaf2' : 'beetL', leafD(e[0], -3 + e[1], a, l, 6)); m.S('beetV', 'M' + P(e[0], -3 + e[1]) + 'L' + P(pol(a, l * 0.8)[0], -3 + pol(a, l * 0.8)[1]), 0.6); }); m.F('beet', ell(0, -1, 5, 4.4)); m.S('root2', 'M0 3v4', 0.8); return m.s; },
  I: (o) => {
    const m = mk(); m.F('stake', 'M-3.6 2V-38h2V2Z'); m.S('stem', 'M0 0C1 -10 -1 -20 0 -30', 1.8);
    [[-6, -10, -150], [6, -14, -30], [-6, -20, -160], [6, -24, -20], [-5, -29, -140], [5, -32, -40], [0, -34, -90]].forEach(([x, y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', x, y, a, 9, 4.6));
    if (o.mask && o.mask[0]) { m.F('flowerW', petals(0, -25, 4.2, 6)); m.F('flowerC', circ(0, -25, 1.4)); }
    if (o.fr) [[-5, -14], [5, -19], [-3, -24]].forEach(([x, y]) => { m.F(o.fr === 'r' ? 'pepper' : 'pepperG', 'M' + P(x - 2.6, y) + 'C' + P(x - 3, y + 5) + ' ' + P(x - 1, y + 8) + ' ' + P(x, y + 8) + 'C' + P(x + 1, y + 8) + ' ' + P(x + 3, y + 5) + ' ' + P(x + 2.6, y) + 'Z'); m.S('stem', 'M' + P(x, y) + 'l0 -2', 0.8); });
    return m.s;
  },
  c: (o) => { const m = mk(); for (let q = 0; q < 14; q++) { const x = (q - 6.5) * 1.3, h = 22 + (q * 7) % 9; m.S(q % 2 ? 'chive' : 'chive2', 'M' + P(x * 0.4, 0) + 'Q' + P(x * 0.7, -h * 0.5) + ' ' + P(x, -h), 1.1); } if (o.fl) [[-4, -28], [3, -31], [7, -25], [-8, -24]].forEach(([x, y]) => m.F('chiveF', circ(x, y, 2.6))); return m.s; },
  t: (o) => { const m = mk(); for (let q = 0; q < 16; q++) { const a = -170 + q * 10.6, e = pol(a, 9 + (q % 3) * 2); m.S('thymeS', 'M0 0L' + P(e[0], e[1] * 0.8), 0.6); m.F(q % 2 ? 'thyme' : 'thyme2', ell(e[0], e[1] * 0.8, 1.6, 1)); } if (o.fl) for (let q = 0; q < 9; q++) { const e = pol(-160 + q * 17, 11); m.F('thymeF', circ(e[0], e[1] * 0.8 - 1, 1.2)); } return m.s; },
  s: (o) => { const m = mk(); [[-150, 12], [-125, 14], [-100, 15], [-80, 15], [-55, 14], [-30, 12], [-115, 9], [-65, 9]].forEach(([a, l], i) => { const e = pol(a, 5); m.S('thymeS', 'M0 0L' + P(e[0], e[1]), 0.9); m.F(i % 2 ? 'sage' : 'sage2', leafD(e[0], e[1], a, l, 4.2)); }); if (o.fl) [[-4, -18], [3, -20]].forEach(([x, y]) => { m.S('thymeS', 'M' + P(x, y + 6) + 'L' + P(x, y - 6), 0.8); for (let q = 0; q < 5; q++) m.F('sageF', ell(x + (q % 2 ? 1.2 : -1.2), y - 5 + q * 2.4, 1.5, 1)); }); return m.s; },
  m: (o) => { const m = mk(); [[-8, 26], [-2, 30], [5, 27], [10, 22]].forEach(([x, h], j) => { m.S('mintS', 'M' + P(x * 0.5, 0) + 'L' + P(x, -h), 1); for (let y = -5; y > -h; y -= 6) [-1, 1].forEach((sd) => m.F(j % 2 ? 'mint' : 'mint2', leafD(x + sd * 1, y, sd > 0 ? -25 : -155, 6, 3.6))); if (o.fl) for (let q = 0; q < 4; q++) m.F('mintF', ell(x, -h - 1 - q * 1.6, 1.3, 1)); }); return m.s; }
});
Object.assign(SH3, SH4);
const TOP4 = kat('TOP4', {
  A: () => { const m = mk(); for (let q = 0; q < 7; q++) { const a = q * 51, e = pol(a, 6); m.S('chard', 'M0 0L' + P(e[0], e[1]), 1.6); m.F(q % 2 ? 'leaf2' : 'chardL', leafD(e[0], e[1], a, 13, 7)); } return m.s; },
  H: (o) => { const m = mk(); m.S('twig', 'M-18 0H18M-14 -4L14 4', 1); for (let q = 0; q < 6; q++) { const x = -15 + q * 6; m.L(q % 2 ? 'leaf' : 'leaf3', x, (q % 2 ? 3 : -3), q % 2 ? 60 : -60, 5, 3.4); } if (o.pd) [[-8, 4], [6, -3]].forEach(([x, y]) => m.L('peaPod', x, y, 20, 7, 2)); return m.s; },
  V: () => { const m = mk(); for (let q = 0; q < 6; q++) { const a = q * 60 + 15; m.F(q % 2 ? 'leaf2' : 'beetL', leafD(0, 0, a, 12, 5.5)); } m.F('beet', circ(0, 0, 3)); return m.s; },
  I: (o) => { const m = mk(); for (let q = 0; q < 8; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 45 + 10, 12, 5); if (o.fr) [[-5, 4], [6, -3], [1, 7]].forEach(([x, y]) => m.F(o.fr === 'r' ? 'pepper' : 'pepperG', circ(x, y, 2.6))); return m.s; },
  c: (o) => { const m = mk(); for (let q = 0; q < 12; q++) { const e = pol(q * 30, 9); m.S(q % 2 ? 'chive' : 'chive2', 'M0 0L' + P(e[0], e[1]), 1.2); } if (o.fl) [[-4, -3], [4, 2], [0, 6], [-5, 5]].forEach(([x, y]) => m.F('chiveF', circ(x, y, 2.4))); return m.s; },
  t: (o) => { const m = mk(); m.F('thyme2', circ(0, 0, 10)); for (let q = 0; q < 14; q++) { const e = pol(q * 26, 3 + (q % 4) * 2); m.F('thyme', ell(e[0], e[1], 1.6, 1.1)); } if (o.fl) for (let q = 0; q < 8; q++) { const e = pol(q * 45 + 20, 6); m.F('thymeF', circ(e[0], e[1], 1.3)); } return m.s; },
  s: (o) => { const m = mk(); for (let q = 0; q < 8; q++) m.F(q % 2 ? 'sage' : 'sage2', leafD(0, 0, q * 45 + 10, 12, 4.5)); if (o.fl) [[-4, 3], [5, -2]].forEach(([x, y]) => m.F('sageF', circ(x, y, 2.2))); return m.s; },
  m: (o) => { const m = mk(); for (let q = 0; q < 10; q++) { const a = q * 36, e = pol(a, 7 + (q % 2) * 3); m.F(q % 2 ? 'mint' : 'mint2', leafD(e[0] * 0.4, e[1] * 0.4, a, 7, 4)); } if (o.fl) [[-3, -2], [4, 3]].forEach(([x, y]) => m.F('mintF', circ(x, y, 1.8))); return m.s; }
});
const TOP3 = kat('TOP3', {
  U: (o) => { const m = mk(); m.S('net', 'M-22 0H22', 1.6); for (let q = 0; q < 7; q++) { const x = -18 + q * 6, sd = q % 2 ? 1 : -1; m.L(q % 2 ? 'leaf' : 'leaf2', x, 0, sd * 90 + (q - 3) * 6, 10, 8); } if (o.fl) [[-10, 4], [8, -4]].forEach(([x, y]) => m.F('flower', petals(x, y, 2.6, 5))); if (o.fr) [[-4, 6], [12, 5]].forEach(([x, y]) => m.F('cuke', ell(x, y, 1.8, 4.5))); return m.s; },
  Y: (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const a = q * 45 + 10, e = pol(a, 16); m.S('stem', 'M0 0L' + P(e[0], e[1]), 1.4); m.L(q % 2 ? 'leaf' : 'leaf2', e[0] * 0.6, e[1] * 0.6, a, 17, 12); } if (o.fl) m.F('flower', petals(0, 0, 4, 5)); if (o.fr) [[-8, 9, 120], [10, -6, -40]].forEach(([x, y, a]) => m.L('zucc', x, y, a, 14, 3)); return m.s; },
  D: () => { const m = mk(); for (let q = 0; q < 5; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 72, 10, 4.5); m.F('radish', circ(0, 0, 2.4)); return m.s; },
  N: () => { const m = mk(); for (let q = 0; q < 9; q++) m.F(q % 2 ? 'spin' : 'spin2', leafD(0, 0, q * 40, q % 3 ? 13 : 10, 5.5)); return m.s; },
  J: () => { const m = mk(); for (let q = 0; q < 7; q++) { const a = q * 51, e = pol(a, 12); m.S('stem', 'M0 0L' + P(e[0], e[1]), 0.8); m.F(q % 2 ? 'leaf' : 'leaf2', petals(e[0], e[1], 4, 5)); const f = pol(a, 7); m.F('leaf3', petals(f[0], f[1], 2.6, 5)); } return m.s; },
  X: (o) => { const m = mk(); for (let q = 0; q < 10; q++) { const e = pol(q * 36, 11); m.S('dill', 'M0 0L' + P(e[0], e[1]), 0.6); } if (o.fl) [[0, 0], [-6, 5], [6, -4]].forEach(([x, y]) => { for (let q = 0; q < 7; q++) { const e = pol(q * 51, 3); m.F(o.sd ? 'dillS' : 'dillF', circ(x + e[0], y + e[1], 1)); } }); return m.s; }
});
const PAL2 = Object.assign({}, PAL, PFLC.pal2);
const SHAPES = kat('SHAPES', {
  T: (o) => B.T(o), b: () => B.b(), M: () => B.M(), B: () => B.B(), B2: () => B.B2({}), B2p: () => B.B2({ pods: true }), K: () => B.K(), C: () => B.C(), Z: () => B.Z(), S: () => B.S(), E: () => B.S(), F: () => B.S(), G: () => B.G(),
  P: (o) => { const s = B.P(); return o.fl ? s : s.filter((q) => q.r !== 'flowerW'); }, Q: (o) => SH2.Q(o), R: (o) => SH2.R(o), L: () => SH2.L()
});
Object.assign(SHAPES, SH3, SHDAUER, SHMAIS, {
  // E19: Biologische Keim- und Jugendstadien (ohne weiße Kante, kräftige Siebdruck-Silhouetten)
  keimD: () => { const m = mk(); m.S('stem', 'M0 0C-1 -6 0 -10 0 -13', 1.8); m.L('shoot', 0, -12, -148, 8.5, 4.4); m.L('leaf3', 0, -12, -32, 8.5, 4.4); return m.s; },
  jungD: () => { const m = mk(); m.S('stem', 'M0 0C-1 -8 0 -13 0 -19', 2); m.L('leaf3', 0, -11, -152, 7.5, 3.8); m.L('leaf3', 0, -11, -28, 7.5, 3.8); m.L('leaf', 0, -18, -126, 11, 5.8); m.L('leaf2', 0, -18, -54, 11, 5.8); return m.s; },
  keimM: () => { const m = mk(); m.S('shoot', 'M0 0C-2 -7 -4 -14 -7 -19', 2.2); m.S('leaf3', 'M1 0C2 -5 4 -10 6 -13', 1.8); return m.s; },
  jungM: () => { const m = mk(); m.S('leaf', 'M0 0C-3 -9 -8 -17 -13 -22', 2.4); m.S('leaf2', 'M0 0C-1 -10 -1 -19 -2 -26', 2.3); m.S('shoot', 'M1 0C4 -8 9 -15 13 -19', 2.2); return m.s; },
  jungK: () => { const m = mk(); m.S('stem', 'M0 0C-1 -7 -1 -13 0 -19', 2.8); m.L('leaf2', 0, -10, -145, 9, 5); m.L('leaf', 0, -12, -35, 9, 5); m.L('shoot', 0, -19, -115, 8.5, 4.6); m.L('leaf3', 0, -19, -65, 8.5, 4.6); return m.s; },
  // E19: Schossen / Samenstände (Salat, Radieschen)
  Sb: () => { const s = B.S().slice(); const m = mk(); m.S('stem', 'M0 -6C-1 -16 1 -24 0 -34', 1.6); m.L('leaf2', 0, -18, -145, 6.5, 2.8); m.L('leaf', 0, -22, -35, 6.5, 2.8); [[-3, -33], [3, -31], [0, -36]].forEach(([x, y]) => m.F('flower', petals(x, y, 2.2, 5))); return s.concat(m.s); },
  Ss: () => { const s = B.S().slice(); const m = mk(); m.S('stem', 'M0 -6C-1 -16 1 -24 0 -34', 1.6); m.L('leaf2', 0, -18, -145, 6.5, 2.8); m.L('leaf', 0, -22, -35, 6.5, 2.8); [[-3, -33], [3, -31], [0, -36]].forEach(([x, y]) => m.F('leaf3', circ(x, y, 1.3))); return s.concat(m.s); },
  Db: () => { const s = SH3.D().slice(); const m = mk(); m.S('stem', 'M0 -4C-2 -14 2 -24 0 -34', 1.2); m.S('stem', 'M0 -18l-6 -9M0 -22l6 -8', 0.8); [[-6, -27], [6, -30], [0, -35], [-2, -30]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.0, 4))); return s.concat(m.s); },
  a: (o) => { const m = mk(); [[-135, 19, 6.5], [-108, 22, 6], [-72, 22, 6], [-45, 19, 6.5]].forEach(([a, l, w], i) => m.L(i % 2 ? 'sage' : 'sage2', 0, -2, a, l, w)); m.S('stem', 'M0 -2L0 -24', 3); m.F('sage', ell(0, -27, 6.5, 7.5)); if (o && o.fl) m.F('flowerL', petals(0, -32, 4.2, 6)); else m.F('leaf4', ell(0, -26, 4.2, 5.2)); return m.s; },
  f: () => { const m = mk(); m.F('leekW', ell(0, -5, 8.5, 6.5)); [[-18, -10], [-10, -20], [0, -24], [10, -20], [18, -10]].forEach(([x, y], i) => { m.S(i % 2 ? 'dill' : 'leaf', 'M' + P(x * 0.25, -9) + 'Q' + P(x * 0.7, y * 0.8) + ' ' + P(x, y), 1.4); m.S('leaf3', 'M' + P(x * 0.8, y * 0.8) + 'l-3 -3M' + P(x * 0.8, y * 0.8) + 'l3 -3', 1); }); return m.s; },
  e: () => { const m = mk(); m.S('stem', 'M0 0L0 -22', 2.4); [[-10, -14, -145], [10, -16, -35], [-6, -24, -125], [7, -25, -55]].forEach(([x, y, a], i) => m.L(i % 2 ? 'leaf4' : 'leaf2', 0, y + 4, a, 12, 6)); m.F('beet', ell(-7, -9, 4.2, 7.5)); m.F('beet', ell(6, -11, 4.2, 7.2)); m.F('leaf', ell(-7, -16, 3.2, 1.8)); m.F('leaf', ell(6, -18, 3.2, 1.8)); return m.s; },
  r: (o) => { const m = mk(); [-12, -5, 0, 6, 12].forEach((x, i) => { const h = -22 - (i === 2 ? 7 : i % 2 ? 4 : 0); m.S('thymeS', 'M' + P(x * 0.25, 0) + 'Q' + P(x * 0.65, h * 0.5) + ' ' + P(x, h), 1.6); [0.35, 0.55, 0.75, 0.92].forEach((f) => { const px = x * f, py = h * f; m.S(i % 2 ? 'sage' : 'thyme', 'M' + P(px, py) + 'l-4 -3M' + P(px, py) + 'l4 -3', 1.4); }); if (o && o.fl) m.F('flowerL', circ(x * 0.9, h + 3, 1.8)); }); return m.s; },
  o: (o) => { const m = mk(); for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4, h = -10 - (i % 3) * 3; m.S('mintS', 'M' + P(x * 0.3, 0) + 'L' + P(x, h), 1.3); m.L(i % 2 ? 'mint' : 'leaf2', x * 0.8, h * 0.7, -90 + (i - 2.5) * 20, 5.5, 3.4); if (o && o.fl) m.F('mintF', petals(x, h - 1, 2.5, 5)); } return m.s; },
  p: (o) => { const m = mk(); m.L('leaf', 0, -6, -90, 9.5, 6.2); m.L('leaf2', -6.8, -14.5, -122, 8.2, 5.2); m.L('leaf', 6.8, -14.5, -58, 8.2, 5.2); m.L('leaf2', 0, -19.5, -90, 7.6, 5.0); if (o && o.fl) { m.F('flower', petals(-8.5, -21, 2.8, 5)); m.F('flower', petals(0, -26, 3.0, 5)); m.F('flower', petals(8.5, -21, 2.8, 5)); } else { m.F('fruit', 'M-9.5,-22a2.4,3.1 0 1,0 4.8,0a2.4,3.1 0 1,0 -4.8,0'); m.F('fruit', 'M-2.2,-26.5a2.4,3.1 0 1,0 4.8,0a2.4,3.1 0 1,0 -4.8,0'); m.F('fruit', 'M5,-22a2.4,3.1 0 1,0 4.8,0a2.4,3.1 0 1,0 -4.8,0'); } return m.s; },
  d: () => { const m = mk(); m.F('leekW', ell(0, -4, 5.6, 8)); [[-138, 17, 5.5], [-112, 22, 5.2], [-68, 22, 5.2], [-42, 17, 5.5]].forEach(([a, l, w], i) => m.L(i % 2 ? 'leaf3' : 'leaf', 0, -9, a, l, w)); return m.s; },
  y: () => { const m = mk(); m.S('stem', 'M0 0L0 -18', 2.2); [[-140, 11, 5.2], [-108, 12, 5], [-72, 12, 5], [-40, 11, 5.2]].forEach(([a, l, w], i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, -10 - (i % 2) * 5, a, l, w)); [[-6, -9, -15], [6, -11, 15], [-4, -15, -10]].forEach(([x, y]) => m.S('pod', 'M' + P(x - 3, y) + 'Q' + P(x, y + 3) + ' ' + P(x + 3, y + 1), 2.8)); return m.s; },
  i: () => { const m = mk(); m.S('stem', 'M0 0L0 -22', 1.8); [[-9, -9, -145], [9, -10, -35], [-7, -17, -135], [7, -18, -45], [0, -23, -90]].forEach(([x, y, a], j) => m.L(j % 2 ? 'beetV' : 'beet', 0, y + 3, a, 10, 6)); return m.s; },
  n: () => { const m = mk(); m.F('leekW', ell(0, -6, 3.6, 8)); [[-105, 28, 3.4], [-93, 33, 3.2], [-80, 29, 3.2], [-68, 25, 3]].forEach(([a, l, w], j) => m.L(j % 2 ? 'leek' : 'leek2', 0, -11, a, l, w)); return m.s; },
  g: () => { const m = mk(); [[-142, 16, 6.2], [-115, 20, 6.6], [-88, 21, 6.2], [-62, 19, 6.4], [-36, 15, 6]].forEach(([a, l, w], j) => m.L(j % 2 ? 'spin' : 'spin2', 0, -2, a, l, w)); return m.s; },
});
// Draufsicht-Formen
const TOPV = kat('TOPV', {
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
  R: (o) => { const m = mk(); for (let q = 0; q < 5; q++) { const a = q * 72 + 10, e = pol(a, 8); m.L('leaf2', e[0], e[1], a - 40, 6, 4); m.L('leaf', e[0], e[1], a, 6.5, 4.2); m.L('leaf2', e[0], e[1], a + 40, 6, 4); } if (o.fl) [[-6, 3], [5, -5]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.6, 5))); if (o.fr) [[-8, 6], [7, -3], [2, 9]].forEach(([x, y]) => m.F(o.fr === 'r' ? 'berry' : 'berryG', circ(x, y, 2.4))); if (o.pk) [[-8, 6], [7, -3]].forEach(([x, y]) => m.F('bite', circ(x + 1, y - 1, 1.3))); return m.s; },
  L: () => { const m = mk(); [[12, 18, 'leek'], [192, 16, 'leek2'], [-14, 14, 'leek2'], [168, 15, 'leek']].forEach(([a, l, r]) => { const e = pol(a, l); m.S(r, 'M0 0L' + P(e[0], e[1]), 3); }); m.F('leekW', circ(0, 0, 2.6)); return m.s; },
  keimD: () => { const m = mk(); m.L('shoot', 0, 0, -180, 7.5, 4); m.L('leaf3', 0, 0, 0, 7.5, 4); return m.s; },
  jungD: () => { const m = mk(); m.L('leaf3', 0, 0, -180, 7, 3.6); m.L('leaf3', 0, 0, 0, 7, 3.6); m.L('leaf', 0, 0, -90, 9.5, 5); m.L('leaf2', 0, 0, 90, 9.5, 5); return m.s; },
  keimM: () => { const m = mk(); m.S('shoot', 'M-5 0L5 0', 2.4); return m.s; },
  jungM: () => { const m = mk(); [0, 120, 240].forEach((a, i) => { const e = pol(a, 10); m.S(i ? 'leaf' : 'shoot', 'M0 0L' + P(e[0], e[1]), 2.2); }); return m.s; },
  jungK: () => { const m = mk(); [0, 90, 180, 270].forEach((a, i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, 0, a, 9.5, 5.2)); m.F('shoot', circ(0, 0, 2.4)); return m.s; },
});
Object.assign(TOPV, TOP3, TOP4, TOPDAUER, TOPMAIS);
TOPV.E = TOPV.S; TOPV.F = TOPV.S; TOPV.B2p = () => TOPV.B2({ pods: true });
TOPV.Ss = () => TOPV.S();
TOPV.Sb = () => { const s = TOPV.S().slice(); const m = mk(); [[-3, -2], [3, -1], [0, 3]].forEach(([x, y]) => m.F('flower', petals(x, y, 2.6, 5))); return s.concat(m.s); };
TOPV.Db = () => { const s = TOP3.D().slice(); const m = mk(); [[-3, -3], [4, -1], [0, 4]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.2, 4))); return s.concat(m.s); };
TOPV.a = (o) => { const m = mk(); for (let q = 0; q < 7; q++) m.L(q % 2 ? 'sage' : 'sage2', 0, 0, q * 51, 16, 5.5); m.F(o && o.fl ? 'flowerL' : 'leaf4', circ(0, 0, 6.2)); return m.s; };
TOPV.f = () => { const m = mk(); [0, 60, 120, 180, 240, 300].forEach((a, q) => { const e = pol(a, 14); m.S(q % 2 ? 'dill' : 'leaf3', 'M0 0L' + P(e[0], e[1]), 1.6); }); m.F('leekW', circ(0, 0, 5.8)); return m.s; };
TOPV.e = () => { const m = mk(); [0, 72, 144, 216, 288].forEach((a, q) => m.L(q % 2 ? 'leaf4' : 'leaf2', 0, 0, a, 14, 7)); m.F('beet', circ(5, 4, 4.2)); m.F('beet', circ(-6, -3, 3.8)); return m.s; };
TOPV.r = (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const e = pol(q * 45, 13); m.S(q % 2 ? 'sage' : 'thyme', 'M0 0L' + P(e[0], e[1]), 2.6); if (o && o.fl && q % 2 === 0) m.F('flowerL', circ(e[0] * 0.8, e[1] * 0.8, 1.8)); } return m.s; };
TOPV.o = (o) => { const m = mk(); for (let q = 0; q < 8; q++) m.L(q % 2 ? 'mint' : 'leaf2', 0, 0, q * 45, 10, 4.6); if (o && o.fl) [[-4, -3], [5, 2], [0, 5]].forEach(([x, y]) => m.F('mintF', petals(x, y, 2.4, 5))); return m.s; };
TOPV.p = (o) => { const m = mk(); [[20, 12, 6.4], [140, 11, 6], [260, 12, 6.4]].forEach(([a, l, w], q) => m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, a, l, w)); m.L('leaf3', 0, 5, -90, 10, 4.6); [[9, 4], [-7, 7], [-2, -10]].forEach(([x, y]) => (o && o.fl ? m.F('flower', petals(x, y, 2.6, 5)) : m.F('fruit', circ(x, y, 2.3)))); return m.s; };
TOPV.d = () => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'leaf3' : 'leaf', 0, 0, q * 60, 14, 5); m.F('leekW', circ(0, 0, 5)); return m.s; };
TOPV.y = () => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 60 + 15, 11, 5.2); [[-4, 4], [5, -3], [1, 6]].forEach(([x, y]) => m.S('pod', 'M' + P(x - 2, y) + 'l5 2', 2.4)); return m.s; };
TOPV.i = () => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'beetV' : 'beet', 0, 0, q * 60, 11, 6.2); return m.s; };
TOPV.n = () => { const m = mk(); [[15, 18, 'leek'], [195, 17, 'leek2'], [-18, 15, 'leek2'], [165, 16, 'leek']].forEach(([a, l, r]) => { const e = pol(a, l); m.S(r, 'M0 0L' + P(e[0], e[1]), 3.2); }); m.F('leekW', circ(0, 0, 3)); return m.s; };
TOPV.g = () => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'spin' : 'spin2', 0, 0, q * 60 + 12, 13, 6.2); return m.s; };
const VBH = [-20, -64, 40, 68], VBU = [-24, -82, 48, 88], VBY = [-34, -32, 68, 36], VBX = [-16, -40, 32, 44], VBTOPX = { U: [-26, -16, 52, 32], Y: [-32, -32, 64, 64] }, VBT = [-34, -82, 68, 88], VBO = [-22, -40, 44, 44], VBQ = [-36, -34, 72, 38], VBTOP = [-28, -28, 56, 56], VBTOPQ = [-34, -34, 68, 68], VBDAUER = kat('VBDAUER', { h: [-34, -46, 68, 50], u: VBU, j: [-30, -66, 60, 70], q: [-20, -84, 40, 90], l: VBU }); // eigener Bildausschnitt, sonst schneidet VBO hohe Pflanzen ab
// Melone am Boden: Ranken und Blätter wie der Kürbis, kleinere, helle Früchte
SHAPES.W = (o) => { const m = mk(); m.s = SHAPES.Q({ fl: false, fr: '' }).slice(); if (o.fl) [[-6, -12], [15, -9]].forEach(([x, y]) => m.F('flower', petals(x, y, 3, 5))); if (o.fr) [[-13, 0], [12, 1]].forEach(([x, y]) => { m.F('melone', ell(x, y - 1, 5.4, 4.8)); m.S('leaf3', 'M' + P(x - 2, y - 5) + 'q-1.6 4 0 8M' + P(x + 2, y - 5) + 'q1.6 4 0 8', 0.6); }); return m.s; };
TOPV.W = (o) => { const m = mk(); m.s = TOPV.Q({ fl: false, fr: '' }).slice(); if (o.fr) [[-10, 7], [9, -8]].forEach(([x, y]) => m.F('melone', circ(x, y, 5))); return m.s; };
// Kletternd an der Rankhilfe des Beets (28e-ranken.js): die Ranke der Gurke ohne ihr eigenes Netz, mit den Früchten der Kultur
const KFRUCHT = kat('KFRUCHT', {
  U: null,
  B: (m) => [[6, -20], [-7, -33], [5, -45], [-5, -57], [7, -64]].forEach(([x, y]) => { m.S('pod', 'M' + P(x, y) + 'q1.5 6 0 11', 2); m.S('pod', 'M' + P(x + 2.5, y + 1) + 'q1 5 0.5 9', 1.8); }),
  Y: (m) => [[6, -26], [-7, -44], [5, -58]].forEach(([x, y]) => { m.S('zucc', 'M' + P(x, y) + 'q3 9 -1 17', 2.6); m.F('zucc', ell(x - 0.6, y + 18, 2.6, 3.2)); }),
  W: (m) => [[6, -20], [-7, -38], [5, -53]].forEach(([x, y]) => { m.S('stem', 'M' + P(x, y - 6) + 'v3', 0.9); m.F('melone', ell(x, y, 4.4, 4.6)); m.S('net', 'M' + P(x - 4, y - 2) + 'q4 9 8 0', 0.6); })
});
Object.entries(KFRUCHT).forEach(([k, f]) => {
  const ohneNetz = (l) => l.filter((q) => q.r !== 'net');
  SHAPES[k + 'k'] = (o) => { const m = mk(); m.s = ohneNetz(SHAPES.U({ fl: o.fl && k !== 'B', fr: f ? 0 : o.fr, mask: o.mask })); if (f && o.fl && k === 'B') [[-6, -30], [6, -46], [-5, -64]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2, 4))); if (f && o.fr) f(m); return m.s; };
  TOPV[k + 'k'] = (o) => ohneNetz(TOPV.U({ fl: o.fl && k !== 'B', fr: f ? 0 : o.fr }));
  HF[k + 'k'] = 0.68; VBTOPX[k + 'k'] = VBTOPX.U;
});
const istKletter = (k) => /^[UBYW]k$/.test(k);
// ---------- Texturen ----------
const texCache = {};
const drawShapes = (shapes, vb, px) => {
  const c = document.createElement('canvas'); c.width = Math.round(vb[2] * px); c.height = Math.round(vb[3] * px);
  const g = c.getContext('2d'); g.setTransform(px, 0, 0, px, -vb[0] * px, -vb[1] * px); g.lineCap = 'round'; g.lineJoin = 'round';
  shapes.forEach((s) => { const p = new Path2D(s.d); if (s.f && s.f !== 'none') { g.fillStyle = s.f; g.fill(p); } if (s.st && s.st !== 'none' && s.sw) { g.lineWidth = s.sw; g.strokeStyle = s.st; g.stroke(p); } });
  return c;
};
const texFor = (look, top) => {
  if (PB.an) return pflTex(look, top); // papier: Papierschnitt-Maler und gemeinsame Tafel (54-pflanzen-papier.js)
  const key = (top ? 'top:' : '') + look.key;
  if (texCache[key]) return texCache[key];
  const k = look.k;
  const raw = top ? TOPV[k](look.o || {}) : SHAPES[k](look.o || {});
  const shapes = paint(raw, { pal: PAL2, shade: PFLC.formSchatten, over: Object.assign({ stake: 'none' }, look.ov || OVER[k] || {}) });
  const vb = PFL_VB(look, top);
  const cv = drawShapes(shapes, vb, top ? 6 : 8);
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4;
  const alpha = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  texCache[key] = { t, vb, cv, alpha };
  return texCache[key];
};
runSim();
