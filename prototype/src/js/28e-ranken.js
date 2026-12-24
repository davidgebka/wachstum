// ---------- Rankhilfen (Etappe F6, #23): was klettert, trägt am Gerüst mehr ----------
// Je Beet steht höchstens eine Rankhilfe: spec.rank = { k: Bauart, y, d: seit wann }. Ohne Rankhilfe rechnet das Beet wie bisher
// (Gurken haben ihr einfaches Netz, Tomaten ihren Stab), eine Rankhilfe kommt obendrauf. Die Mehrerträge sind geschätzt (plausibel):
// mehr Licht an den Blättern, saubere, trockene Früchte, weniger Bruch im Sturm.
const RANKART = kat('RANKART', {
  bambus: { n: 'Bambus-Gerüst', t: 'Gekreuzte Stangen mit Querstange, in Japan Gasshō genannt. Trägt auch schwere Ranken.', wirk: { T: 0.9, U: 1, B: 1, H: 0.8, Y: 0.9, W: 0.9 } },
  canne: { n: 'Schilfrohr-Zaun', t: 'Canne vom Bachrand, zu Rauten gebunden, wie man sie in Ligurien zieht.', wirk: { T: 1, U: 0.9, B: 1, H: 0.9, Y: 0.8, W: 0.7 } },
  spalier: { n: 'Spalier', t: 'Pfosten mit gespannten Drähten. Hält Melonen und Trompetenzucchini am besten.', wirk: { T: 0.7, U: 1, B: 0.7, H: 1, Y: 1, W: 1 } },
  pyramide: { n: 'Stangen-Pyramide', t: 'Vier Stangen, oben zusammengebunden: das klassische Bohnenzelt.', wirk: { T: 0.4, U: 0.6, B: 1, H: 0.8 } },
  spirale: { n: 'Spiralstäbe', t: 'Gedrehte Metallstäbe. Die Tomate wächst in die Windungen, ganz ohne Anbinden.', wirk: { T: 1 } }
});
const RANKPLUS = kat('RANKPLUS', { T: 0.1, U: 0.2, H: 0.2, W: 0.3 }); // Mehrertrag am Gerüst; Klettersorten (VAR mit rk) tragen umgekehrt ohne Gerüst weniger
Object.entries(RANKART).forEach(([k, A]) => unlockReg('rank:' + k, { cat: 'bau', label: A.n, hint: 'Ab Stufe Beetkenner', defaultFree: false, year: 2 }));
const rankFrei = (k) => regF('rankhilfen').includes(k) || isFrei('rank:' + k);
const sanRank = (r) => (r && RANKART[r.k] ? { k: r.k, y: Math.round(Math.max(2000, Math.min(2200, +r.y || 2026))), d: Math.round(Math.max(1, Math.min(366, +r.d || 1))) } : null);
// Klettert diese Pflanzung überhaupt? Busch-Sorten (Buschbohne, Zucchini) nicht, ihre Klettersorten schon.
const klettert = (p) => !!p && (p.rk != null || !!RANKPLUS[p.k]);
// Wie gut die Rankhilfe des Beets dieser Pflanzung hilft (0 bis 1). Wer sie spät aufstellt, hat weniger davon: Die Pflanze liegt dann schon.
const rankW = (b, p) => {
  const r = b.rank; if (!klettert(p)) return 0; const am = maisStuetze(b, p); if (am) return am; if (!r) return 0; const w = RANKART[r.k].wirk[p.k] || 0; if (!w || r.y > st.year) return 0;
  if (r.y < st.year) return w; const a = p.a + 30, m = Math.max(a + 1, p.m); return w * Math.max(0, Math.min(1, (m - r.d) / (m - a)));
};
const rankErtrag = (b, p) => { if (!klettert(p)) return 1; const w = rankW(b, p); return p.rk != null ? p.rk + (1 - p.rk) * w : 1 + RANKPLUS[p.k] * w; };
// Steht die Pflanze am Gerüst aufrecht? Dann sieht sie anders aus, wirft längeren Schatten und braucht weniger Boden.
const ranktHoch = (b, p) => rankW(b, p) > 0.25 && (p.k !== 'T');
const rankPlatz = (b, p) => { const n = SPC[p.k]; return n > 4 && ranktHoch(b, p) ? 4 : n; };
const rankStand = (b) => (b.rank ? RANKART[b.rank.k].n : '');
