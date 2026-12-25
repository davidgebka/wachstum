// ---------- Truthühner ----------
// Das Geflügel Amerikas. Sie legen nur vom Frühjahr bis zum Ende der Regenzeit, rund 60 bis 80 Eier im Jahr, und lassen im Spätsommer die Schwungfedern fallen.
// Laufen sie frei, picken sie Heuschrecken und Schnecken von den Beeten; sie scharren kaum. Wirkung, Eier und Federn sind geschätzt.
const PUTE = { hof: 1.3, feder: 0.35, schnecke: 0.7, nest: 6 };
const puteFenster = (k, std) => nutzDef('truthahn')[k] || std, puteLegt = (d) => { const f = puteFenster('legen', [70, 250]); return d > f[0] && d < f[1]; }, puteMauser = (d) => { const f = puteFenster('mauser', [225, 300]); return d >= f[0] && d <= f[1]; };
NWARE.putenei = { n: 'Truthuhneier', e: 'Truthuhnei', art: 'truthahn', z: (n) => n + (n === 1 ? ' Truthuhnei' : ' Truthuhneier') };
NWARE.feder = { n: 'Federn', e: 'Feder', art: 'truthahn', z: (n) => n + (n === 1 ? ' Feder' : ' Federn') };
NZIEL.push(['nt_truthahn', 'Kollern am Kanal', 'Truthühner sind eingezogen', 'truthahn'], ['nt_w_putenei', 'Gesprenkeltes Ei', 'Die ersten Eier aus dem Nest geholt', 'truthahn'], ['nt_feder', 'Federschmuck', 'Zwanzig Federn in einem Jahr aufgesammelt', 'truthahn']);
NUTZ.truthahn = {
  n: 'Truthühner', ein: 'Truthuhn', jahr: 1, mass: [1.9, 1.7, 4, 3.4], start: [2.3, 2.1], zahl: [2, 4], stall: [0.95, 0.8], mist: [0.16, 0.08],
  platz: (o) => Math.max(2, Math.min(4, Math.floor(o.b * o.t / PUTE.hof))),
  schritte: [['any', 1, 'Unterstand aus Rohr bauen'], ['any', 2, 'Zaun flechten, Nest einstreuen']],
  sim(o, P) {
    const F = () => new Float32Array(368), ei = F(), da = F(), geholt = F(), fda = F(), fgeholt = F(), r = nutzRnd(8), frei = nutzSchalter('nfrei', 'truthahn'), enge = o.tiere.length > NUTZ.truthahn.platz(o) ? 0.8 : 1; let nest = [], fl = 0;
    for (let d = 1; d <= 366; d++) {
      const zahl = o.tiere.map(() => r()), fz = r(); if (d < P.an) continue;
      const p = puteLegt(d) ? 0.42 * P.satt[d] * enge * (frei[d] ? 1.08 : 1) : 0; zahl.forEach((v) => { if (v < p) ei[d]++; });
      nest.push(ei[d]); if (nest.length > PUTE.nest) nest.shift(); da[d] = nest.reduce((s, v) => s + v, 0);
      if (puteMauser(d) && fz < PUTE.feder * o.tiere.length * 0.5) fl = Math.min(12, fl + 1); fda[d] = fl;
      if (P.runde[d]) { geholt[d] = da[d]; da[d] = 0; nest = []; fgeholt[d] = fl; fda[d] = fl = 0; }
    }
    return { pflege: P, ei, frei, waren: { putenei: { da, geholt }, feder: { da: fda, geholt: fgeholt } } };
  },
  wirk(o, W) { const frei = nutzSchalter('nfrei', 'truthahn'), an = o.y === st.year ? o.d : 0; W.schnecken((b, d) => (d >= an && frei[d] ? PUTE.schnecke : 1)); }
};
const puteFrei = (d) => !!(SIM && SIM.nutz && SIM.nutz.truthahn && SIM.nutz.truthahn.frei[dI(d)]);
