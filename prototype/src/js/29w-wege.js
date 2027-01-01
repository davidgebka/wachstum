// ---------- Eigene Wege (Spieletest 9, Punkt 134): Platten von 40 cm im Raster, gemalt mit Finger oder Maus ----------
// GARD.wege = [[Art, x, z], …] in Metern. Alle Platten liegen im selben Raster; kommt Land dazu, wandern sie gemeinsam mit. Die Wege aus dem Startgarten (GARD.paths) bleiben davon unberührt.
const WEGC = 0.4, WEGMAX = 260, WEGLEICHT = 0.6;
const r2w = (v) => Math.round(v * 100) / 100;
const wegArten = () => REG.wege || [], wegArt = (k) => wegArten().find((w) => w.k === k);
const sanWege = (g) => {
  const L = (Array.isArray(g.wege) ? g.wege : []).filter((w) => Array.isArray(w) && typeof w[0] === 'string' && wegArt(w[0]) && Number.isFinite(w[1]) && Number.isFinite(w[2]) && Math.abs(w[1]) < LANDW && Math.abs(w[2]) < LANDW).slice(0, WEGMAX).map((w) => [w[0], r2w(w[1]), r2w(w[2])]);
  if (L.length) g.wege = L; else delete g.wege;
};
const wegFeld = (() => { let von = null, F = null; return () => { // Nachschlagetafel, neu bei jeder geänderten Liste
  const L = GARD.wege || null; if (L === von && F) return F; von = L; const m = (v) => ((v % WEGC) + WEGC) % WEGC, px = L ? m(L[0][1]) : 0, pz = L ? m(L[0][2]) : 0, M = new Map();
  F = { px, pz, M, i: (x) => Math.round((x - px) / WEGC), j: (z) => Math.round((z - pz) / WEGC), x: (i) => r2w(i * WEGC + px), z: (j) => r2w(j * WEGC + pz) }; (L || []).forEach((w) => M.set(F.i(w[1]) + ',' + F.j(w[2]), w)); return F;
}; })();
const wegAn = (x, z) => { if (!GARD.wege) return null; const F = wegFeld(); return F.M.get(F.i(x) + ',' + F.j(z)) || null; };
// liegt eine Platte im Rechteck? Berühren am Rand ist erlaubt
const wegIn = (x, z, hw, hd) => hofWegIn(x, z, hw, hd) || !!GARD.wege && GARD.wege.some((w) => Math.abs(w[1] - x) < hw + WEGC / 2 - 0.06 && Math.abs(w[2] - z) < hd + WEGC / 2 - 0.06);
// Hier darf eine Platte dieser Art liegen: wo die Figur gehen kann, nicht auf Treppe, Kante und altem Weg
const wegGeht = (x, z, k) => { const A = wegArt(k); return !!A && !(A.wo && drinnen(x, z) !== (A.wo === 'innen')) && bodenFrei(x, z); };
// freier, ebener Boden, auf dem die Figur steht (auch für die wilde Ecke, 29y-wildnis.js)
const bodenFrei = (x, z) => {
  if (!inLawn(x, z, 0.14) || imBach(x, z, 0.1) || aufTreppe(x, z)) return false;
  if (hofWegIn(x, z, 0.12, 0.12)) return false; const q = gIdx(x, z); if (q < 0 || !GRID.free[q]) return false; const y = terraceY(x, z), h = WEGC / 2 - 0.02;
  for (const [a, b] of [[-h, -h], [h, -h], [-h, h], [h, h]]) if (terraceY(x + a, z + b) !== y || !inLawn(x + a, z + b, 0.02)) return false;
  return !PATHR.some((p) => { if (p.a) return Math.hypot(p.x - x, p.z - z) < Math.min(p.w, p.d) / 2; return Math.abs(p.x - x) < p.w / 2 + 0.08 && Math.abs(p.z - z) < p.d / 2 + 0.08; }) && !BEDS.some((b) => Math.abs(b.x - x) < b.w / 2 + h && Math.abs(b.z - z) < b.d / 2 + h) && !gardenThings().some((o) => Math.hypot(o.x - x, o.z - z) < o.r);
};
// zusammenhängendes Stück derselben Art
const wegStueck = (w) => { const F = wegFeld(), S = new Set(), L = [w]; while (L.length) { const q = L.pop(), i = F.i(q[1]), j = F.j(q[2]), k = i + ',' + j; if (S.has(k)) continue; S.add(k); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const n = F.M.get((i + a) + ',' + (j + b)); if (n && n[0] === w[0]) L.push(n); }); } return [...S].map((k) => F.M.get(k)); };
// ---- Die Figur nimmt lieber den Weg ----
const gridWeg = (() => { let von = null, key = '', W = null; return () => { if (!GARD.wege) return null; if (von === GARD.wege && key === GRID.key) return W; von = GARD.wege; key = GRID.key; W = new Uint8Array(GRID.free.length); for (let q = 0; q < W.length; q++) { const [x, z] = gPos(q); W[q] = onPath(x, z) ? 1 : 0; } return W; }; })();
// Glätten nur, wo dadurch kein Wegstück ausgelassen wird
const aufWeg = (W, raw, k, m) => { let weg = false; for (let i = k; i <= m && !weg; i++) weg = !!W[raw[i]]; if (!weg) return true; const [ax, az] = gPos(raw[k]), [bx, bz] = gPos(raw[m]), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (GRID.s * 0.5)); for (let i = 0; i <= n; i++) { const q = gIdx(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (q < 0 || !W[q]) return false; } return true; };
