// ---------- Dauerkulturen und Beerensträucher: Aufbau über Jahre und Schnitt (Etappe W, I10) ----------
// Rhabarber, Johannisbeere und Himbeere tragen erst nach und nach. Eine Pflanzung merkt sich dafür ihr Pflanzjahr (p.y);
// ohne Jahr steht sie schon lange. ug: so viele Jahre hintereinander blieb das alte Holz stehen.
const AUFBAU = kat('AUFBAU', { h: [0, 0.4, 0.8, 1], j: [0, 0.35, 0.75, 1], q: [0, 0.7, 1] });
const RUTE = kat('RUTE', { j: 1, q: 1 }), RUTE_BIS = 335;
const dauerF = (p) => { const A = AUFBAU[p.k]; if (!A) return 1; const n = p.y ? Math.max(0, st.year - p.y) : 99; return A[Math.min(A.length - 1, n)] * Math.max(0.55, 1 - 0.2 * (p.ug || 0)); };
// Tag, ab dem geschnitten wird: zwei Tage nach dem Ende der Ernte
const ruteAb = (b) => { let m = 0; b.cells.forEach((c) => c.plan.forEach((p) => { if (RUTE[p.k] && p.stop == null && p.hw && p.hw[1] < 366) m = Math.max(m, Math.floor(p.hw[1]) + 2); })); return m; };
const ruteDa = (b, y) => { const ab = ruteAb(b); return !ab || ACTS.some((e) => e.t === 'rute' && e.b === b.id && (e.y || Y0) === y && e.d >= ab - 2); };
const ruteTask = (b, d) => { const ab = ruteAb(b); if (!ab || d < ab || d > RUTE_BIS || ruteDa(b, st.year)) return null; const ks = Object.keys(RUTE).filter((k) => b.cells.some((c) => c.plan.some((p) => p.k === k && p.stop == null))); return { act: 'rute', n: false, e: RUTE_BIS, t: listK(ks.map((k) => (k === 'j' ? 'Johannisbeeren auslichten' : 'abgetragene Himbeerruten abschneiden'))) }; };
// Jahreswechsel: Pflanzjahr festhalten, versäumten Schnitt zählen. War das Spiel zu (still), hat die Figur geschnitten.
const dauerNeu = (p, b, y, still) => {
  if (!AUFBAU[p.k]) return undefined; const o = {}; if (p.y || p.a > 1) o.y = p.y || y;
  const ug = RUTE[p.k] && p.a <= 1 && !still && !ruteDa(b, y) ? Math.min(2, (p.ug || 0) + 1) : 0; if (ug) { o.ug = ug; o.y = o.y || y - 5; } return o.y ? o : undefined;
};
// ---------- Stadien und Bild ----------
const DAUERTEXT = kat('DAUERTEXT', { h: 'Stangen', u: 'Knollen', j: 'Beeren', q: 'Beeren' });
const dauerStufe = (p, d) => {
  const w = PERBL[p.k], k = p.k, jung = p.hw && p.hw[0] > 366;
  if (d < jt(k === 'u' ? 105 : k === 'h' ? 78 : 88, 's')) return k === 'u' && !jung && d < jt(90, 's') ? 'Knollen liegen im Boden' : 'Winterruhe';
  if (d >= w[0] && d < w[1]) return k === 'h' ? 'schiebt Blütenstiele: ausbrechen' : 'Blüte · Bienenweide';
  if (jung) return d < jt(290, 'a') ? 'wächst ein, trägt nächstes Jahr' : 'zieht ein, Winterruhe';
  if (d < p.hw[0]) return k === 'u' && d > jt(275, 'a') ? 'Knollen werden dick' : k === 'j' || k === 'q' ? (d < w[0] ? 'treibt aus' : 'Beeren wachsen') : 'treibt aus';
  if (d <= p.hw[1]) return k === 'u' ? 'Knollen nach Bedarf ausgraben' : 'Erntezeit: ' + DAUERTEXT[k] + ' ' + (k === 'h' ? 'herausdrehen' : 'pflücken');
  return d < 300 ? (k === 'h' ? 'Schonzeit: sammelt Kraft fürs nächste Jahr' : 'junge Triebe wachsen für das nächste Jahr') : 'zieht ein, Winterruhe';
};
const dauerLook = (p, d, sc) => {
  const k = p.k, w = PERBL[k], jung = p.hw && p.hw[0] > 366, n = p.y ? st.year - p.y : jung ? 0 : 9, gr = n <= 0 ? 0.6 : n === 1 ? 0.8 : 1;
  const fl = d >= w[0] && d < w[1], o = { fl: k === 'h' && jung ? false : fl };
  if (k === 'h') { o.ph = d < 78 || d > 318 ? 'k' : d < 98 ? 'a' : d > 285 ? 'w' : ''; sc = 1.5 * (o.ph === 'k' ? 0.8 : o.ph === 'a' ? 0.75 : 0.75 + 0.25 * SS(98, 135, d)); }
  else if (k === 'u') { o.ph = d < 105 ? 'k' : d < 140 ? 'a' : d > 300 ? 'w' : ''; sc = o.ph === 'k' ? 0.7 : 0.45 + 1.65 * SS(105, 225, d); }
  else { o.ph = d < jt(88, 's') || d > jt(312, 'a') ? 'k' : d < jt(108, 's') ? 'a' : d > jt(285, 'a') ? 'w' : ''; sc = 1.45; o.fr = !jung && d >= w[1] + 6 && d <= p.hw[1] ? (d < p.hw[0] - 5 ? 'g' : 'r') : ''; }
  sc *= gr; return { key: k + o.ph + (o.fl ? 'f' : '') + (o.fr ? 'b' + o.fr : ''), k, p, sc, wx: k === 'u' || k === 'q' ? 1 + (sc - 1) * 0.45 : sc, o, ov: o.ph === 'w' ? OVER.Py : null };
};
const beereRispe = (m, x, y, fr) => { for (let q = 0; q < 4; q++) m.F(fr === 'r' ? 'berry' : 'berryG', circ(x + (q % 2 ? 1.2 : -1.2), y + q * 2.3, 1.7 - q * 0.15)); };
const himbeere = (m, x, y, fr) => { m.F(fr === 'r' ? 'berry' : 'berryG', ell(x, y, 2.3, 2.7)); m.F('leaf3', petals(x, y - 2.4, 1.4, 5)); };
const JZWEIG = [[-20, -40], [-12, -52], [-3, -58], [7, -55], [15, -47], [21, -36]], QRUTE = [[-9, -66], [-2, -76], [5, -72], [11, -60]];
const SHDAUER = kat('SHDAUER', {
  h: (o) => {
    const m = mk();
    if (o.ph === 'k') { [[-5, 0], [1, 0], [6, 0]].forEach(([x], i) => m.F('chard', ell(x, -1.5, 2.6, i === 1 ? 4 : 3))); return m.s; }
    if (o.ph === 'a') { [[-120, 12], [-92, 15], [-62, 12]].forEach(([a, l], i) => { const e = pol(a, l); m.S('chard', 'M0 0L' + P(e[0], e[1]), 2.4); m.L(i % 2 ? 'leaf3' : 'leaf2', e[0], e[1], a, 9, 6.5); }); return m.s; }
    if (o.fl) { m.S('stem', 'M1 -2C0 -18 2 -30 1 -40', 2); [[-3, -34], [5, -36], [-2, -40], [3, -42]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.6, 5))); }
    [[-158, 19], [-22, 19], [-135, 23], [-45, 23], [-112, 25], [-68, 25], [-90, 22]].forEach(([a, l], i) => { const e = pol(a, l * 0.72); m.S('chard', 'M0 0Q' + P(e[0] * 0.4, e[1] * 0.75) + ' ' + P(e[0], e[1]), 2.8); m.L(i % 2 ? 'leaf' : 'leaf2', e[0], e[1], a * 0.8 - 18, 18, 14); });
    return m.s;
  },
  u: (o) => {
    const m = mk();
    if (o.ph === 'k') { m.S('thymeS', 'M-3 0V-8M4 0V-6', 1.8); return m.s; }
    if (o.ph === 'a') { m.S('stem', 'M0 0V-24', 1.8); [-8, -15, -22].forEach((y, i) => [-1, 1].forEach((s) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, y, s > 0 ? -35 : -145, 11, 5.4))); return m.s; }
    [[-7, -62], [1, -72], [8, -58]].forEach(([x, h], j) => { m.S('stem', 'M' + P(x * 0.4, 0) + 'L' + P(x, h), 1.5); for (let y = -8, i = 0; y > h + 4; y -= 9, i++) [-1, 1].forEach((s) => m.L((i + j) % 2 ? 'leaf' : 'leaf2', x * (0.4 + 0.6 * y / h), y, s > 0 ? -18 : -162, 11 - 3 * y / h, 4.6)); if (o.fl) { m.F('flower', petals(x, h - 2, 5, 9)); m.F('flowerC', circ(x, h - 2, 1.7)); } });
    return m.s;
  },
  j: (o) => {
    const m = mk();
    JZWEIG.forEach(([x, y], i) => { m.S('twig', 'M' + P(x * 0.12, 0) + 'Q' + P(x * 0.8, y * 0.4) + ' ' + P(x, y), 1.8); m.S('twig', 'M' + P(x * 0.75, y * 0.6) + 'l' + P(i % 2 ? 6 : -6, -9), 1); });
    if (o.ph === 'k') return m.s;
    JZWEIG.forEach(([x, y], i) => [0.4, 0.58, 0.78, 1].forEach((f, q) => { const s = (i + q) % 2 ? 1 : -1, r = o.ph === 'a' ? 2.6 : 5.6; m.F((i + q) % 3 ? 'leaf' : 'leaf2', petals(x * f + s * 4, y * f, r, 5)); }));
    if (o.fl) JZWEIG.forEach(([x, y], i) => [0.5, 0.8].forEach((f) => { for (let q = 0; q < 3; q++) m.F('berryG', circ(x * f + (i % 2 ? 4 : -4), y * f + 4 + q * 2.4, 1.3)); }));
    if (o.fr) JZWEIG.forEach(([x, y], i) => [0.42, 0.66, 0.88].forEach((f, q) => beereRispe(m, x * f + ((i + q) % 2 ? -3 : 3), y * f + 3, o.fr)));
    return m.s;
  },
  q: (o) => {
    const m = mk();
    QRUTE.forEach(([x, y], i) => m.S(i % 2 ? 'twig' : 'thymeS', 'M' + P(x * 0.5, 0) + 'Q' + P(x * 0.6, y * 0.6) + ' ' + P(x, y), 1.5));
    if (o.ph === 'k') return m.s;
    QRUTE.forEach(([x, y], i) => { for (let f = 0.25, q = 0; f <= 1.01; f += 0.15, q++) { const s = (i + q) % 2 ? 1 : -1, r = o.ph === 'a' ? 4 : 8, X = x * (0.5 + 0.5 * f), Y = y * f; [-32, 0, 32].forEach((w) => m.L(w ? 'leaf2' : 'leaf', X, Y, (s > 0 ? -28 : -152) + w, r, r * 0.45)); } });
    const F = [[-10, -44], [3, -52], [8, -38], [-5, -62], [12, -52], [-3, -34], [7, -64]];
    if (o.fl) F.forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.2, 5)));
    if (o.fr) F.forEach(([x, y]) => himbeere(m, x, y, o.fr));
    return m.s;
  }
});
const TOPDAUER = kat('TOPDAUER', {
  h: (o) => { const m = mk(); if (o.ph === 'k') { [[-4, 0], [3, -2], [1, 4]].forEach(([x, y]) => m.F('chard', circ(x, y, 2.6))); return m.s; } for (let q = 0; q < 8; q++) { const a = q * 45 + 12, r = o.ph === 'a' ? 6 : 15, e = pol(a, r); m.S('chard', 'M0 0L' + P(e[0], e[1]), 2.4); m.L(q % 2 ? 'leaf' : 'leaf2', e[0] * 0.8, e[1] * 0.8, a, o.ph === 'a' ? 8 : 18, o.ph === 'a' ? 6 : 13); } if (o.fl) [[-2, -2], [3, 1], [0, 4]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 3, 5))); return m.s; },
  u: (o) => { const m = mk(); if (o.ph === 'k') { m.F('thymeS', circ(-3, 0, 1.6)); m.F('thymeS', circ(4, 2, 1.6)); return m.s; } for (let q = 0; q < 10; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 36, q % 2 ? 18 : 13, 5); if (o.fl) [[-6, -5], [7, -2], [0, 8]].forEach(([x, y]) => { m.F('flower', petals(x, y, 5, 9)); m.F('flowerC', circ(x, y, 1.7)); }); return m.s; },
  j: (o) => { const m = mk(); for (let q = 0; q < 9; q++) { const e = pol(q * 40, 24); m.S('twig', 'M0 0L' + P(e[0], e[1]), 1.6); } if (o.ph === 'k') return m.s; for (let q = 0; q < 26; q++) { const e = pol(q * 137.5, 4.6 * Math.sqrt(q)); m.F(q % 3 ? 'leaf' : 'leaf2', petals(e[0], e[1], o.ph === 'a' ? 3 : 6, 5)); } if (o.fr) for (let q = 0; q < 12; q++) { const e = pol(q * 137.5 + 40, 7 * Math.sqrt(q)); m.F(o.fr === 'r' ? 'berry' : 'berryG', circ(e[0], e[1], 1.9)); m.F(o.fr === 'r' ? 'berry' : 'berryG', circ(e[0] + 2, e[1] + 1.8, 1.7)); } return m.s; },
  q: (o) => { const m = mk(); for (let q = 0; q < 6; q++) { const e = pol(q * 60 + 10, 14); m.S('twig', 'M0 0L' + P(e[0], e[1]), 1.3); } if (o.ph === 'k') return m.s; for (let q = 0; q < 9; q++) { const e = pol(q * 137.5, 5 * Math.sqrt(q)); [-34, 0, 34].forEach((w) => m.L(w ? 'leaf2' : 'leaf', e[0], e[1], q * 137.5 + w, o.ph === 'a' ? 5 : 10, o.ph === 'a' ? 2.4 : 4.6)); } if (o.fl || o.fr) [[-9, 3], [7, -7], [3, 10], [11, 5], [-5, -11]].forEach(([x, y]) => (o.fr ? himbeere(m, x, y, o.fr) : m.F('flowerW', petals(x, y, 2.4, 5)))); return m.s; }
});
