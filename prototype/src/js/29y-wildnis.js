// ---------- Wilde Ecke (E49, L6): ein Stück Garten, das sich selbst überlassen bleibt und über die Jahre zuwächst ----------
// GARD.wildnis = [[x, z, t], …]: Felder von 40 cm in Metern, t = Gartentag (tagNr), seit dem niemand mehr eingreift. Was hier wächst, steht im Paket (REG.wildnis).
// Wirkung nur zum Guten und klein (WILDK): etwas mehr Bestäuber, mehr Nützlinge, weniger Schneckenfraß. Ohne wilde Ecke rechnet alles genau wie vorher.
const WILDMAX = 110, WILDVOLL = 4, WILDK = { biene: 0.05, nuetz: 0.3, schnecke: 0.08, baum: 0.008 }; // WILDVOLL: ab so viel m² mehr bringt es nicht mehr
const sanWildnis = (g) => {
  const L = REG.wildnis ? (Array.isArray(g.wildnis) ? g.wildnis : []).filter((w) => Array.isArray(w) && w.length === 3 && w.every(Number.isFinite) && Math.abs(w[0]) < LANDW && Math.abs(w[1]) < LANDW).slice(0, WILDMAX).map((w) => [r2w(w[0]), r2w(w[1]), Math.round(w[2])]) : [];
  if (L.length) g.wildnis = L; else delete g.wildnis;
};
const wildFeld = (() => { let von = null, F = null; return () => {
  const L = GARD.wildnis || null; if (L === von && F) return F; von = L; const m = (v) => ((v % WEGC) + WEGC) % WEGC, px = L ? m(L[0][0]) : 0, pz = L ? m(L[0][1]) : 0, M = new Map();
  F = { i: (x) => Math.round((x - px) / WEGC), j: (z) => Math.round((z - pz) / WEGC), x: (i) => r2w(i * WEGC + px), z: (j) => r2w(j * WEGC + pz), M, t: L ? L.reduce((a, w) => a + w[2], 0) / L.length : 0, n: L ? L.length : 0 }; (L || []).forEach((w) => M.set(F.i(w[0]) + ',' + F.j(w[1]), w)); return F;
}; })();
const wildAn = (x, z) => { if (!GARD.wildnis) return null; const F = wildFeld(); return F.M.get(F.i(x) + ',' + F.j(z)) || null; };
const wildGeht = (x, z) => !drinnen(x, z) && bodenFrei(x, z) && !wegAn(x, z);
// Alter in Jahren und Kraft von 0 bis 1: wächst mit der Fläche und erreicht nach zwei Jahren ihr volles Maß
const wildAlter = (y, d) => (GARD.wildnis ? Math.max(0, (tagNr(y, d) - wildFeld().t) / 365) : 0);
const wildKraft = (y, d) => { if (!GARD.wildnis) return 0; const a = wildAlter(y, d); return Math.min(1, wildFeld().n * WEGC * WEGC / WILDVOLL) * Math.min(1, a / 0.1) * Math.min(1, 0.25 + 0.375 * a); };
const wildSig = () => (GARD.wildnis ? JSON.stringify(GARD.wildnis) : '');
const wildMitte = () => { const L = GARD.wildnis; if (!L) return null; const mx = L.reduce((a, w) => a + w[0], 0) / L.length, mz = L.reduce((a, w) => a + w[1], 0) / L.length, q = L.slice().sort((a, b) => Math.hypot(a[0] - mx, a[1] - mz) - Math.hypot(b[0] - mx, b[1] - mz))[0]; return { x: q[0], z: q[1] }; };
