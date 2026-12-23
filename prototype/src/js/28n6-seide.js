// ---------- Seidenraupen ----------
// Rund 300 Raupen auf Tabletts unter dem Verandadach, dazu ein Maulbeerbaum im Garten. Eine Raupe frisst 20 bis 25 g Laub, vier Fünftel davon in den letzten acht Tagen.
// 28 Tage bis zum Kokon; Frühjahrszucht ab Mai, Herbstzucht ab Mitte August. Nasses Laub macht sie krank: vor Regen auf Vorrat pflücken.
const SEIDE = { raupen: 300, tage: 28, gramm: 70, fenster: [[125, 152], [225, 245]], reicht: 1, vorrat: 4, nass: 3, warten: 9, schal: 40, laterne: 25 };
NWARE.seide = { n: 'Seidenfaden', e: 'Seide', art: 'seide', rest: 1, z: (n) => Math.round(n) + ' g Seide' };
NZIEL.push(['nt_seide', 'Leises Rascheln', 'Ein Maulbeerbaum für Seidenraupen steht', 'seide'], ['nt_w_seide', 'Vom Blatt zum Faden', 'Die erste eigene Seide', 'seide'], ['nt_schal', 'Weich wie Seide', 'Ein Tuch aus eigener Seide', 'seide'], ['nt_laterne', 'Warmes Licht', 'Eine Seidenlaterne für den Garten', 'seide']);
// Zuchten dieses Jahres: Starttage aus den Handgriffen
const seideZucht = () => nutzTage('nraupe', 'seide').filter((d) => SEIDE.fenster.some(([a, b]) => d >= a && d <= b)).sort((a, b) => a - b).filter((d, i, L) => !i || d - L[i - 1] > SEIDE.tage);
const seideAn = (d) => { const s = seideZucht().find((q) => d >= q && d < q + SEIDE.tage); return s == null ? 0 : s; };
NUTZ.seide = {
  n: 'Seidenraupen', ein: 'Zucht', jahr: 2, mass: [1.3, 1.3, 1.3, 1.3], start: [1.3, 1.3], stall: null, mist: [0.03, 0.02], bau: 'Maulbeerbaum',
  platz: () => 300,
  schritte: [['frost', 1, 'Maulbeerbaum pflanzen'], ['any', 2, 'Tabletts aus Bambus flechten']],
  ruht: (o, d) => !seideAn(d), eilig: (o, d) => !!seideAn(d),
  sim(o, P) {
    const F = () => new Float32Array(368), da = F(), geholt = F(), gut = F(), Z = [], vor = nutzTage('nlaub', 'seide'), hol = nutzTage('nkokon', 'seide');
    seideZucht().filter((s) => s >= P.an).forEach((s) => {
      let q = 0, w = 0, trocken = true; for (let i = 0; i < SEIDE.tage; i++) { const d = s + i, g = i >= SEIDE.tage - 8 ? 3 : 1; if (P.runde[d]) trocken = WX.rain[d] < SEIDE.nass || vor.some((v) => d >= v && d < v + SEIDE.vorrat); const f = i && P.lucke[d] > SEIDE.reicht && d <= P.heute ? 0.25 : trocken ? 1 : 0.55; q += f * g; w += g; gut[d] = q / w; }
      const ende = s + SEIDE.tage, n = Math.round(SEIDE.raupen * (0.35 + 0.65 * q / w)), gr = SEIDE.gramm * n / SEIDE.raupen, h = hol.find((d) => d >= ende && d <= ende + SEIDE.warten); Z.push({ s, ende, n, gr, h: h || 0 });
      for (let d = ende; d <= Math.min(366, h ? h - 1 : ende + SEIDE.warten); d++) da[d] = gr; if (h) geholt[h] += gr;
    });
    nutzTage('nschal', 'seide').forEach((d) => { geholt[d] -= SEIDE.schal; }); nutzTage('nlampe', 'seide').forEach((d) => { geholt[d] -= SEIDE.laterne; });
    return { pflege: P, zucht: Z, gut, waren: { seide: { da, geholt } } };
  },
  kalender: () => { const L = [[132, 'nraupe', 125, 152], [230, 'nraupe', 225, 245]]; seideZucht().forEach((s) => { const e = s + SEIDE.tage; if (e + 2 <= 366) L.push([e + 2, 'nkokon', e, e + SEIDE.warten]); }); return L; }
};
const seideStufe = (d) => { const s = seideAn(d); if (!s) return 0; const i = d - s; return i < 5 ? 1 : i < 9 ? 2 : i < 14 ? 3 : i < 20 ? 4 : 5; }; // fünf Larvenstadien
const seideKokon = (d) => { const E = SIM && SIM.nutz && SIM.nutz.seide; return E ? E.zucht.find((z) => d >= z.ende && d <= z.ende + SEIDE.warten && !(z.h && d >= z.h)) || null : null; };
