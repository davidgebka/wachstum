// ---------- Bienen ----------
// Ein Volk über das Jahr: Bienen (in Tausend), Vorrat im Brutraum, Honig im Honigraum, Milben. Die Tracht der Landschaft steht im Paket (nutz.biene.tracht),
// dazu kommt, was im Garten blüht. Richtwerte: 7 bis 11 kg Frühjahrshonig je Volk, 15 bis 20 kg Winterfutter, Behandlung gegen Milben nach der letzten Ernte
// (Bieneninstitute Mayen, Veitshöchheim, Hohenheim). Die Japanische Honigbiene bringt nur wenige Kilo im Jahr und wird mit Milben selbst fertig.
// Ein Volk stirbt nie: Es kommt nur schwach aus dem Winter.
const BIENE = { platz: 12, ohne: 3, winter: 17, bestaeuben: 0.4, obst: 0.12, schwarmTage: 3 };
NWARE.honig = { n: 'Honig', e: 'Honig', art: 'biene', z: (n) => kg(n) + ' kg Honig' };
NZIEL.push(['nt_biene', 'Imkern', 'Ein Bienenvolk ist eingezogen', 'biene'], ['nt_w_honig', 'Süße Ernte', 'Den ersten eigenen Honig geerntet', 'biene'], ['nt_schwarm', 'Schwarmfänger', 'Einen Bienenschwarm eingefangen', 'biene'], ['nt_winter', 'Stark in den Frühling', 'Ein Volk gut durch den Winter gebracht', 'biene']);
const bieneTage = () => { const D = nutzDef('biene'), v = D.frueh || 0; return { raum: [105 - v, 135 - v], schwarm: [132 - v, 158 - v], ernte: D.ernte, milben: D.milben ? [D.ernte[D.ernte.length - 1][1] - 20, 262] : null, futter: [225, 282] }; };
// Blüte im Garten: Felder und Obstbäume, 0 bis 1
const bieneGarten = (d) => { let n = 0; cells.forEach((c) => { if (blooms(c, d)) n++; }); GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (r && r.bloom && Math.abs(d - r.bloom) < 6) n += 5; }); n += waldBluete(d); return Math.min(1, n / 16); };
NUTZ.biene = {
  n: 'Bienen', ein: 'Volk', jahr: 1, mass: [1.5, 1, 1.5, 1], start: [1.5, 1], stall: [1.4, 0.9], ohneRunde: true, bau: 'Bienenstand',
  platz: () => 2,
  schritte: [['any', 1, 'Ständer ausrichten'], ['any', 2, 'Beute zimmern'], ['any', 1, 'Rähmchen einhängen, auf das Volk warten']],
  // Flugloch vorn: davor bleiben zwei Meter frei von Beeten und Wegen
  platzOk: () => true,
  san(o, q) { const c = o.c && typeof o.c === 'object' ? o.c : null; q.kol = Math.round(fin(o.kol, 1, 2, 1)); if (c) q.c = { y: Math.round(fin(c.y, 2000, 2200, q.y)), v: fin(c.v, 2, 45, 9), r: fin(c.r, 0, 25, 10), m: fin(c.m, 0, 1, 0.03) }; },
  sim(o) {
    const D = nutzDef('biene'), T = bieneTage(), F = () => new Float32Array(368), V = F(), R = F(), H = F(), M = F(), tr = F(), geholt = F(), r = nutzRnd(3), an = o.y === st.year ? o.d : 1, c = o.c && o.c.y === st.year ? o.c : null;
    const A = { raum: nutzTage('nraum', 'biene'), honig: nutzTage('nhonig', 'biene'), milben: nutzTage('nmilben', 'biene'), futter: nutzTage('nfutter', 'biene'), fang: nutzTage('nschwarm', 'biene') };
    let v = o.y === st.year ? 14 : c ? c.v : 9, res = o.y === st.year ? 6 : c ? c.r : 8, h = 0, m = c ? c.m : 0.03, raum = false, letzt = 0;
    const s0 = Math.round(T.schwarm[0] + r() * (T.schwarm[1] - T.schwarm[0])), lust = r(), frueh = A.raum.some((d) => d <= s0), schwarm = s0 > an + 20 && v > 5 && lust < (frueh ? D.schwarm[0] : D.schwarm[1]) ? s0 : 0, fang = schwarm ? A.fang.find((d) => d >= schwarm && d < schwarm + BIENE.schwarmTage) || 0 : 0;
    for (let d = 1; d <= 366; d++) {
      if (d < an) continue; if (A.raum.includes(d)) raum = true;
      const flug = flyDay(d), saison = Math.max(0, Math.min(1, (taglicht(d) - 9.5) / 5)), ziel = (6 + 32 * saison) * D.kraft * (1 - 0.5 * Math.max(0, m - 0.35)) * (res < 0.5 ? 0.55 : 1); // Milben und Hunger schwächen
      v += (ziel - v) * (ziel > v ? 0.024 : 0.03); if (d === schwarm) v *= 0.55;
      const land = D.tracht.reduce((s, [a, b, w]) => (d >= a && d <= b ? Math.max(s, w * Math.min(1, (d - a + 1) / 6, (b - d + 1) / 6)) : s), 0.04), g = bieneGarten(d) * rasenBluete(d);
      tr[d] = Math.min(1.3, land + 0.35 * g); const ein = v / 38 * tr[d] * flug * 0.85 * D.fleiss, weg = (0.028 + v * 0.0035) * Math.min(1, D.kraft);
      let plus = ein - weg; if (plus > 0) { const inR = Math.min(plus, Math.max(0, 13 * D.kraft - res)); res += inR * (raum ? 0.5 : 1); plus -= inR * (raum ? 0.5 : 1); h = Math.min(raum ? BIENE.platz * 1.6 : BIENE.ohne, h + plus); } else { const aus = Math.min(res, -plus); res -= aus; h = Math.max(0, h + plus + aus); }
      if (A.futter.includes(d)) res = Math.min(BIENE.winter + 2, res + 5);
      if (d > 285 && h > 0) { const q = Math.min(h, 0.3); h -= q; res = Math.min(20, res + q); } // Rest im Honigraum tragen sie um
      m = Math.min(1, m * (D.milben ? (saison > 0.15 ? 1.0125 : 1.002) : 1)); if (A.milben.includes(d)) m *= 0.12;
      if (A.honig.includes(d)) { geholt[d] = h * (1 + (o.kol > 1 ? 0.8 : 0)); h = 0; letzt = d; }
      V[d] = v; R[d] = res; H[d] = h * (o.kol > 1 ? 1.8 : 1); M[d] = m;
    }
    for (const X of [V, R, H, M]) X[367] = X[366];
    return { V, R, H, M, tr, schwarm, fang, raum: A.raum[0] || 0, letzt, waren: { honig: { da: H, geholt } } };
  },
  wirk(o, W) { const E = NUTZ.biene.sim(o); W.po = (d) => 1 + BIENE.bestaeuben * Math.min(1, E.V[d] / 26); },
  jahr1(o, E) { return { kol: E.fang && o.kol < 2 ? 2 : o.kol, c: { y: st.year + 1, v: Math.max(3, E.V[366] * (E.M[366] > 0.4 ? 0.6 : 1)), r: E.R[366], m: Math.max(0.02, E.M[366] * 0.3) } }; },
  // von allein, wenn niemand selbst imkert: [Tag, Handgriff, zählt als erledigt von … bis]
  kalender: () => { const T = bieneTage(); return [[T.raum[0] + 7, 'nraum', T.raum[0] - 15, T.raum[1] + 10]].concat(T.ernte.map(([a, b]) => [Math.round((a + b) / 2), 'nhonig', a, b]), T.milben ? [[T.milben[0] + 12, 'nmilben', T.milben[0], T.milben[1]]] : [], [[232, 'nfutter', 225, 240], [246, 'nfutter', 241, 254], [260, 'nfutter', 255, 282]]); }
};
const bieneDa = () => !!nutzVon('biene') && nutzDa(nutzVon('biene'), 110);
const schwarmJetzt = (d) => { const E = SIM && SIM.nutz && SIM.nutz.biene; return !!(E && E.schwarm && d >= E.schwarm && d < E.schwarm + BIENE.schwarmTage && !E.fang); };
