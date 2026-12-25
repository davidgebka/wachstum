// ---------- Ufer, Kanäle und Beetstreifen (gelaende.kanal) ----------
// Der Garten liegt im See: im Norden das Ufer mit der Hütte, davor schmale Landstreifen (Chinampas) von Nord nach Süd, dazwischen Kanäle, Stege
// führen vom Ufer hinüber. Die Streifen beginnen am Westrand; wächst das Grundstück um einen Streifen und einen Kanal, kommt ein Streifen dazu.
// Was wo stehen darf, folgt aus aufLand; die Figur läuft über Land und Stege (gelSperre). Bild: 59e-kanal.js.
const KAN = GEL.kanal || null; // { ufer: Tiefe des Ufers, streifen, kanal: Breiten in m, rand: Wasser am Außenrand }
const KANT = 0.42; // so weit liegt der Wasserspiegel unter dem Land
const STEGB = 0.42; // halbe Breite eines Stegs
const kanalPlan = (() => { let k = '', P = null; return () => {
  const L = GARD.lawn, s = L.w + '|' + L.d; if (s === k) return P; k = s;
  const x0 = -L.w / 2, z0 = -0.2 - L.d / 2, u = z0 + KAN.ufer, za = u + KAN.kanal, ze = z0 + L.d - KAN.rand, n = Math.max(1, Math.floor((L.w - 2 * KAN.rand + KAN.kanal + 0.01) / (KAN.streifen + KAN.kanal)));
  const S = Array.from({ length: n }, (_, i) => { const x = x0 + KAN.rand + i * (KAN.streifen + KAN.kanal); return { x0: x, x1: x + KAN.streifen, z0: za, z1: ze }; });
  return (P = { u, land: [{ x0, x1: x0 + L.w, z0, z1: u, ufer: 1 }].concat(S), streifen: S, stege: S.map((q) => ({ x: (q.x0 + q.x1) / 2, z0: u - 0.3, z1: za + 0.3 })) });
}; })();
// Landstück, auf dem dieser Punkt mit Abstand m zum Wasser liegt; am Außenrand des Ufers zählt der Abstand nicht, dort ist kein Wasser
const landStueck = (x, z, m) => kanalPlan().land.find((q) => (q.ufer ? z <= q.z1 - m : x >= q.x0 + m && x <= q.x1 - m && z >= q.z0 + m && z <= q.z1 - m)) || null;
const imWasser = (x, z, m) => !!KAN && !landStueck(x, z, m || 0);
const aufSteg = (x, z) => !!KAN && kanalPlan().stege.some((s) => Math.abs(x - s.x) < STEGB && z > s.z0 && z < s.z1);
// Beet (halbe Maße hw, hd) ganz auf das nächste Landstück rücken, auf das es passt
const vonKanal = (o, hw, hd) => {
  if (!KAN) return o; const m = 0.2, L = GARD.lawn; let best = null, bv = Infinity;
  for (const q of kanalPlan().land) {
    const a = q.ufer ? [-L.w / 2, L.w / 2] : [q.x0 + m, q.x1 - m], b = [q.ufer ? q.z0 : q.z0 + m, q.z1 - m]; if (a[1] - a[0] < 2 * hw - 0.001 || b[1] - b[0] < 2 * hd - 0.001) continue;
    const x = Math.max(a[0] + hw, Math.min(a[1] - hw, o.x)), z = Math.max(b[0] + hd, Math.min(b[1] - hd, o.z)), v = Math.hypot(x - o.x, z - o.z); if (v < bv) { bv = v; best = [x, z]; }
  }
  if (best && bv > 0.001) { o.x = Math.round(best[0] * 1000) / 1000; o.z = Math.round(best[1] * 1000) / 1000; } return o;
};
const passtAufLand = (x, z, hw, hd) => { const o = vonKanal({ x, z }, hw, hd); return o.x === x && o.z === z && [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => landStueck(x + a * hw, z + b * hd, 0.1)); };
