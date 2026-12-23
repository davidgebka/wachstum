// ---------- Schafe ----------
// Zwei kleine Landschafe als Sommergäste von Mai bis Mitte Oktober. Die Weide ist nach etwa einer Woche kahl, dann wird umgesteckt.
// Ouessant- und kleine Landschafe geben 0,75 bis 1,5 kg Wolle. Fraß und Nachwachsen sind auf eine Woche für neun Quadratmeter abgestimmt.
const SCHAF = { gast: [121, 288], schur: [140, 190], frass: 0.63, wuchs: 0.05, ring: [0.45, 42, 0.25], muetze: 0.3, rinde: 0.85 };
NWARE.wolle = { n: 'Wolle', e: 'Wolle', art: 'schaf', rest: 1, z: (n) => kg(n) + ' kg Wolle' };
NZIEL.push(['nt_schaf', 'Sommergäste', 'Schafe grasen im Garten', 'schaf'], ['nt_w_wolle', 'Frisch geschoren', 'Die erste Wolle im Korb', 'schaf'], ['nt_muetze', 'Selbst gestrickt', 'Eine Mütze aus eigener Wolle', 'schaf'], ['nt_weide', 'Immer frisches Gras', 'Die Weide in einem Sommer zehnmal umgesteckt', 'schaf']);
const schafDa = (d) => d >= SCHAF.gast[0] && d <= SCHAF.gast[1];
const inGehege = (o, x, z, m) => Math.abs(x - o.x) < o.b / 2 + (m || 0) && Math.abs(z - o.z) < o.t / 2 + (m || 0);
// ohne Rindenschutz knabbern sie an Bäumen, die in der Weide stehen
const rindeOffen = (t) => { const o = nutzVon('schaf'); return !!o && !t.rs && inGehege(o, t.x, t.z, 0.15); };
NUTZ.schaf = {
  n: 'Schafe', ein: 'Schaf', jahr: 2, mass: [2.4, 2.2, 5.5, 4.6], start: [3.2, 2.8], zahl: [2, 3, 2], stall: [1.05, 0.8], mist: [0.1, 0.1], baumOk: true,
  platz: (o) => Math.max(2, Math.min(3, Math.floor(o.b * o.t / 3.4))),
  schritte: [['any', 2, 'Schäferkarren bauen'], ['any', 1, 'Weidezaun stecken']],
  ruht: (o, d) => !schafDa(d),
  sim(o, P) {
    const F = () => new Float32Array(368), G = F(), K = F(), da = F(), geholt = F(), um = new Set(nutzTage('nweide', 'schaf')), schur = nutzTage('nschur', 'schaf').find((d) => d >= SCHAF.schur[0]) || 0, n = o.tiere.length, fl = o.b * o.t; let g = 1, k = 0.7;
    for (let d = 1; d <= 366; d++) {
      const w = Math.max(0, Math.min(1, (WX.tmax[d] - 7) / 12)) * (WX.rain[d] > 0 || WX.tmax[d] < 24 ? 1 : 0.5), hier = d >= P.an && schafDa(d); if (um.has(d)) g = 1;
      g = Math.min(1, g + SCHAF.wuchs * w); if (hier) { g = Math.max(0, g - SCHAF.frass * n / fl); k += ((g > 0.12 ? 1 : 0.35) * P.satt[d] - k) * 0.06; }
      G[d] = g; K[d] = k; if (hier && d >= SCHAF.schur[0] && d <= SCHAF.schur[1] && !schur) da[d] = n * (0.55 + 0.6 * k); if (d === schur) geholt[d] = n * (0.55 + 0.6 * k);
    }
    actsOf('nwolle', null, st.year).forEach((e) => { geholt[e.d] -= SCHAF.ring[2]; }); nutzTage('nstrick', 'schaf').forEach((d) => { geholt[d] -= SCHAF.muetze; });
    return { pflege: P, gras: G, kond: K, schur, waren: { wolle: { da, geholt } } };
  },
  wirk(o, W) { const R = {}; actsOf('nwolle', null, st.year).forEach((e) => { (R[e.b] = R[e.b] || []).push(e.d); }); W.schnecken((b, d) => ((R[b.id] || []).some((q) => d >= q && d < q + SCHAF.ring[1]) ? SCHAF.ring[0] : 1)); },
  kalender: (o) => { const L = [[158, 'nschur', SCHAF.schur[0], SCHAF.schur[1]]]; for (let d = SCHAF.gast[0] + 6; d < SCHAF.gast[1] - 3; d += 6) L.push([d, 'nweide', d - 5, d]); return L; }
};
