// ---------- Wind einer Gegend (kleine Idee I17): kalter, trockener Wind an einzelnen Tagen ----------
// Der Standort sagt, wie oft (KLIMA…wind: Windlagen je Monat), das Paket, wie er heißt und woher er weht (REG.wind).
// An Windtagen ist es klar, kühler und trockener: Der Boden verliert mehr Wasser, dafür trocknet das Laub und Pilze haben es schwer.
// Mauer oder Hecke auf der Windseite halten ihn ab, unter Glas weht nichts. Die Monatsmittel des Klimas bleiben dabei genau gleich.
// Belegt (docs/modell.md): Jahreszeit und Art der Tramontana, Hecken senken die Verdunstung einige Heckenhöhen weit. Geschätzt: Häufigkeit und alle Zahlen hier.
const WIND = { et: 1.4, tx: 3.5, tn: 3, tage: [2, 4], mauer: 0.7, hecke: 0.7, weit: 10 };
// Beispielwetter mit Windtagen: eigener Zufall, damit Regen und Temperaturen der übrigen Rechnung gleich bleiben
const windWetter = (w, je, saat) => {
  let s = saat % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }, V = w.wind = new Uint8Array(368), mo = (d) => Math.min(11, Math.floor((d - 1) / 30.5)); for (let k = 0; k < 4; k++) r();
  je.forEach((n, m) => { for (let k = Math.floor(n + r()); k > 0; k--) { const a = Math.floor(m * 30.5 + 1 + r() * 28), L = WIND.tage[0] + Math.floor(r() * (WIND.tage[1] - WIND.tage[0] + 1)); for (let d = a; d < a + L && d <= 366; d++) { if (w.rain[d] >= 0.5) break; V[d] = 1; } } });
  for (let m = 0; m < 12; m++) {
    const T = []; for (let d = 1; d <= 366; d++) if (mo(d) === m) T.push(d); const wi = T.filter((d) => V[d]), st0 = T.filter((d) => !V[d]); if (!wi.length || !st0.length) continue;
    const e0 = st0.reduce((q, d) => q + w.et0[d], 0), mehr = wi.reduce((q, d) => q + w.et0[d], 0) * (WIND.et - 1), f = Math.max(0.5, 1 - mehr / Math.max(0.01, e0)), k = wi.length / st0.length;
    wi.forEach((d) => { w.et0[d] *= WIND.et; w.tmax[d] -= WIND.tx; w.tmin[d] = Math.min(w.tmin[d] - WIND.tn, w.tmax[d] - 1); w.hum[d] = 0; });
    st0.forEach((d) => { w.et0[d] *= f; w.tmax[d] += WIND.tx * k; w.tmin[d] += WIND.tn * k; });
  }
  return w;
};
const windAm = (d) => !!(REG.wind && WX.wind && WX.wind[dI(d)]);
// Schutz eines Beets 0–1: Trockenmauer im Rücken oder eine Hecke auf der Windseite, bis zehn Heckenhöhen weit
const windSchutz = (b, d) => {
  const H = REG.wind && hedgeOf(REG.wind.aus); let s = REG.wind && REG.wind.aus === 'N' && mauerW(b) > 0 ? WIND.mauer : 0; if (!H) return s;
  const h = hedgeH(H, st.year, d) * (hedgeLeaf(H, d) > 0.4 ? 1 : 0.5), g = hedgeSeg(H.s), weg = Math.abs(g.dir === 'x' ? b.z - g.az : b.x - g.ax); return h > 0.3 && weg < h * WIND.weit ? Math.max(s, WIND.hecke * Math.min(1, h / 1.2)) : s;
};
const windF = (b, d) => (WX.wind && WX.wind[d] && !b._hd ? 1 - (1 - 1 / WIND.et) * windSchutz(b, d) : 1);
// Nächster angesagter Windtag
const windBald = (d) => { if (!REG.wind || !WX.wind) return 0; const h = Math.min(3, frostHorizon(d)); for (let q = Math.floor(d); q <= Math.min(365, d + h); q++) if (WX.wind[q]) return q; return 0; };
// Ein Beet, das Wind abbekommt und dabei austrocknen würde
const windTrocken = (b, d) => { const q = windBald(d); return q && !b._hd && windSchutz(b, q) < 0.5 && !actsOf('water', b.id, st.year).some((e) => e.d <= d && e.d > d - 4) && b.cells.some((c) => phaseOf(c, d) && wstressAt(c, Math.min(365, q + 3), 3) < 0.85) ? q : 0; };
