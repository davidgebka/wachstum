// ---------- Langes Gedächtnis (E49, L7): Moos, silbernes Holz, ausgetretene Wege, dunkler Boden ----------
// Alles nur Bild: Nichts geht kaputt, keine Ernte ändert sich. Erste Spuren im zweiten Gartenjahr, deutlich ab dem fünften, voll ab dem zehnten.
// st.pflege = { Ziel: [Holz seit, Moos seit, fehlt seit] } in Gartentagen (tagNr). Beim ersten Mal zählt alles ab Beginn des Gartens (st.t0), was später dazukommt, ab dem Tag.
const ALTERK = [[0.5, 0], [1, 0.12], [4, 0.6], [9, 1]]; // Alter in Jahren → Stärke
const alterKurve = (a) => { for (let i = 1; i < ALTERK.length; i++) { const [a0, k0] = ALTERK[i - 1], [a1, k1] = ALTERK[i]; if (a <= a1) return a <= a0 ? k0 : k0 + (k1 - k0) * (a - a0) / (a1 - a0); } return 1; };
const gartenTag0 = () => (Array.isArray(st.t0) ? tagNr(st.t0[0], st.t0[1]) : tagNr(Y0, TODAY)), jetztNr = () => tagNr(st.year, st.day);
const gartenAlter = () => Math.max(0, (jetztNr() - gartenTag0()) / 365);
// Wie gern Moos und Flechten hier wachsen (REG.patina), sonst Mittelwerte
const patina = () => Object.assign({ moos: 0.7, flechte: 0.5 }, REG.patina);
const pflegeTag = (z, w) => { const e = st.pflege && st.pflege[z]; return e ? e[w === 'moos' ? 1 : 0] : gartenTag0(); };
const altK = (z, w) => Math.round(alterKurve(Math.max(0, (jetztNr() - pflegeTag(z, w)) / 365)) * 20) / 20;
// Was es im Garten gibt. Die Hütte trägt ihren Anstrich im Namen: neu gestaltet heißt neu gestrichen
const alterDa = () => ['rand', 'haus', 'hang', 'wege', 'kompost', 'tonne', 'laube'].concat(GIBT.huette ? ['shed:' + (({ stil, wall, roof, cover, col }) => [stil, wall, roof, cover, JSON.stringify(col || {})].join())(kitOf())] : [], BEDS.map((b) => 'beet:' + b.id), (Array.isArray(GARD.deko) ? GARD.deko : []).map((o) => 'deko:' + o.id));
const pflegeMerk = () => {
  const t = jetztNr(), L = alterDa(); if (!st.pflege) { const a = gartenTag0(); st.pflege = {}; L.forEach((z) => { st.pflege[z] = [a, a]; }); return; }
  const P = st.pflege, S = new Set(L); L.forEach((z) => { const e = P[z]; if (!e || (e[2] != null && e[2] !== t)) P[z] = [t, t]; else if (e[2] != null) e.length = 2; });
  Object.keys(P).forEach((z) => { if (S.has(z)) return; if (P[z][2] == null) P[z][2] = t; else if (P[z][2] !== t) delete P[z]; }); // am selben Tag zurückgeholt (Rückgängig): bleibt so alt, wie es war
};
const sanPflege = (p) => { if (!p || typeof p !== 'object' || Array.isArray(p)) return null; const o = {}; Object.entries(p).slice(0, 200).forEach(([k, v]) => { if (k.length < 600 && Array.isArray(v) && v.length >= 2 && v.length <= 3 && v.every(Number.isFinite)) o[k] = v.map(Math.round); }); return o; };
// Boden: Jahre, in denen ein Beet Kompost oder eine Decke bekommen hat. Nur Bild, der Ertrag rechnet Kompost im selben Jahr wie immer
const HUMUST = ['comp', 'gmulch', 'cover'];
const humusJahre = (b) => new Set(ACTS.filter((e) => e.b === b.id && HUMUST.includes(e.t)).map((e) => e.y || Y0)).size + (b.cells.filter((c) => c.mulch).length > b.cells.length / 2 ? Math.floor(gartenAlter()) : 0);
const humusK = (b) => { const n = humusJahre(b); return n < 1 ? 0 : Math.min(1, 0.08 + (n - 1) * 0.13); };
// Tritt: wie ausgetreten eine Stelle über die Jahre ist (0–1). Zählt erst, wenn der Garten selbst alt genug ist
const TRITT = { zu: 0.003, ab: 0.0004 };
const trittDeckel = () => alterKurve(gartenAlter());
let TRITTM = null; // die Wiese (93-wiese.js) merkt sich die Schritte und meldet sich hier an
const trittAt = (x, z) => { const MEAD = TRITTM; if (!MEAD) return 0; if (!MEAD.alt) return 0.5 * trittDeckel(); /* ohne Wiese merkt sich niemand die Schritte */ const i = Math.round((x - MEAD.x0) / MEAD.s), j = Math.round((z - MEAD.z0) / MEAD.s); return i < 0 || j < 0 || i >= MEAD.nx || j >= MEAD.nz ? 0 : Math.min(MEAD.alt[j * MEAD.nx + i], trittDeckel()); };
// Gärten von früher haben sich nicht gemerkt, wo jemand ging: Spuren von der Tür zu jedem Beet und von Beet zu Beet, dazu was gerade platt ist
const trittAnfang = () => {
  const k = trittDeckel(), A = MEAD.alt; if (k <= 0) return; for (let q = 0; q < A.length; q++) A[q] = Math.min(1, MEAD.wear[q] * k);
  buildGrid(); if (!GRID.free) return; const L = BEDS.slice().sort((a, b) => a.z - b.z || a.x - b.x), T = shedVorn(), von = nearestFree(T.x, T.z), P = L.map((b) => nearestFree(b.x, b.z + b.d / 2 + 0.3));
  const geh = (a, b, s) => { const p = a >= 0 && b >= 0 ? astar(a, b) : null; if (p) p.forEach((c, n) => { const d = p[n + 1] || c; for (let u = 0; u < 1; u += 0.34) mAround(c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u, 0.16, (q, r) => { A[q] = Math.min(1, Math.max(A[q], k * s * (r < 0.09 ? 1 : 0.6))); }); }); };
  P.forEach((b, i) => { geh(von, b, 0.75); if (i) geh(P[i - 1], b, 0.4); });
};
const trittWeg = (p) => { let s = 0, n = 0; const l = p.w >= p.d; for (let u = -0.45; u <= 0.46; u += 0.1) { s += trittAt(p.x + (l ? u * p.w : 0), p.z + (l ? 0 : u * p.d)); n++; } return s / n; }; // Mittel über einen Weg
