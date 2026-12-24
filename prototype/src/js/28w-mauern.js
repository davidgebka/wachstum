// ---------- Die Mauern am Hang (Roadmap S4, Ligurien): Regeln und Stand; Bedienung in 85z8-mauern.js, Bild in 67y-mauern.js ----------
// REG.mauern = { n, t, stufen: [[Meter, was dann wieder steht, ein Satz]], say, richten }.
// Samstags kommen Leute zum Helfen und essen die Vesper, die der Garten hergibt. Jeder setzt HELFM Meter Mauer am Tag, ein Meter braucht eine Tonne Stein.
// Fehlt Stein, sammeln sie welchen am Hang. Bei Regen wird auf den nächsten trockenen Tag verschoben. Leerer Korb: Es kommt niemand, verloren geht nichts.
// Maß: Meter Mauer. Grenze: Steine und Helfer. Abwechslung im Korb, Stammhelfer und jede fertige Terrasse bringen mehr Leute.
// Belegt (docs/modell.md): 12 Freiwillige schaffen 4 bis 6 m am Tag, rund eine Tonne Stein je Meter. Der Rest sind Spielwerte.
// GARD.mauer = { m: Meter, s: Tonnen Stein, L: [[Zutat oder 'r:Rezept', Teller]], v: Samstage mit Helfern, auf: verschoben, c: Tag der letzten Steinfuhre, z: [Tag, Helfer] zuletzt }
const HELFM = 0.4, HELFSTEIN = 0.5, STEINFUHRE = 2, STEINVOLL = 12, STEINTAGE = 3, KORBVOLL = 24, MAUERREGEN = 3;
const mauernAn = () => !!REG.mauern, mauerNeu = () => ({ m: 0, s: 4, L: [], v: 0, auf: 0, c: 0, z: [0, 0] }), mauerV = () => GARD.mauer || (GARD.mauer = mauerNeu());
const sanMauern = (g) => {
  if (!REG.mauern) { delete g.mauer; return; } const o = g.mauer; if (!o || typeof o !== 'object') { delete g.mauer; return; } const z = Array.isArray(o.z) ? o.z : [];
  g.mauer = { m: +fin(o.m, 0, 9999, 0).toFixed(1), s: +fin(o.s, 0, STEINVOLL, 0).toFixed(1), L: sanTafel(o.L, KORBVOLL), v: Math.round(fin(o.v, 0, 9999, 0)), auf: o.auf ? 1 : 0, c: fin(o.c, 0, 1e7, 0), z: [fin(z[0], 0, 1e7, 0), Math.round(fin(z[1], 0, 99, 0))] };
};
const mauerStufe = () => zweckStufe(REG.mauern.stufen, mauerV().m);
// So viele kommen höchstens: zwei immer, dazu je verschiedenes Gericht (bis vier), Stammhelfer (bis vier) und je zwei für Öl und Wein von den eigenen Terrassen
const mauerLeute = () => { const M = mauerV(), i = mauerStufe().i; return 2 + Math.min(4, M.L.length) + Math.min(4, Math.floor(M.v / 4)) + (i > 1 ? 2 : 0) + (i > 2 ? 2 : 0); };
const mauerHelfer = () => Math.min(mauerLeute(), tafelN(mauerV().L));
const samstag = (d) => wdOf(st.year, d) === WDN[6];
const mauerNaechst = (d) => { for (let i = d; i < d + 7 && i <= 365; i++) if (samstag(i)) return i; return null; };
const steinNein = (d) => (mauerV().s > STEINVOLL - STEINFUHRE ? 'Es liegen genug Steine bereit.' : tagNr(st.year, d) - mauerV().c < STEINTAGE ? 'Der Rücken braucht noch eine Pause.' : '');
ZWECK.mauern = { an: mauernAn, san: sanMauern, akt: ['vesper', 'steine'] };
