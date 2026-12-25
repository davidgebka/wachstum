// ---------- Bäume ohne Obst (Etappe W, I11): Modell ----------
// GARD.wald = [{ id: 'W1', k, x, z, y, d }]: gepflanzt als junger Baum von gut zwei Metern, danach wächst er Jahr für Jahr. Welche Arten es gibt, steht im
// Regionen-Paket (`wald`). Wirkung: Schatten und Wurzeln wie beim Obstbaum (40-simulation.js), Herbstlaub für den Kompost (28d-kompost.js), Linde für die
// Bienen, Eichelhäher, Specht und Eichhörnchen. Walnuss hemmt Tomaten und Verwandte über den Wurzeln.
// rate: Zuwachs in m je Jahr, max: Endhöhe, breit: Kronenradius je Meter Höhe, stamm: Anteil des Stamms, dicht: wie viel Licht die Krone nimmt,
// laub: Tage von Austrieb und Laubfall (ohne = immergrün), streu: 1 rottet gut, 0 rottet langsam. Zuwachs und Dichte sind geschätzt (docs/modell.md).
const WALD = kat('WALD', {
  linde: { n: 'Linde', rate: 0.35, max: 25, breit: 0.29, stamm: 0.28, dicht: 1, wurzel: 1.1, laub: [112, 296], streu: 1, bluete: [168, 188], farbe: 'blattgruen', herbst: 'ocker', t: mj('Blüht im Juni und Juli, dann summt der ganze Baum. Ihr Laub gibt guten Kompost.') },
  birke: { n: 'Birke', rate: 0.6, max: 20, breit: 0.2, stamm: 0.3, dicht: 0.75, wurzel: 1.35, laub: [100, 290], streu: 1, rinde: 'papier', farbe: 'maigruen', herbst: 'ocker', t: 'Wächst schnell und lässt viel Licht durch. Ihre flachen Wurzeln trinken den Beeten das Wasser weg.' },
  eiche: { n: 'Eiche', rate: 0.35, max: 30, breit: 0.34, stamm: 0.26, dicht: 1, wurzel: 0.9, laub: [122, 312], streu: 0, farbe: 'waldgruen', herbst: 'bronze', nuss: 1, t: 'Ein Baum für Generationen. Eichelhäher und Eichhörnchen kommen wegen der Eicheln. Das Laub rottet langsam.' },
  walnuss: { n: 'Walnuss', rate: 0.45, max: 22, breit: 0.36, stamm: 0.28, dicht: 1, wurzel: 1.1, laub: [128, 285], streu: 0, hemmt: 1, farbe: 'oliv', herbst: 'ocker', nuss: 1, t: 'Breite, kühle Krone. Tomaten, Kartoffeln und Paprika wachsen über ihren Wurzeln schlechter. Das Laub rottet langsam.' },
  kiefer: { n: 'Kiefer', rate: 0.4, max: 25, breit: 0.22, stamm: 0.42, dicht: 0.8, wurzel: 0.9, streu: 0, rinde: 'terrakotta', farbe: 'waldgruen', nuss: 1, t: 'Immergrün, wirft auch im Winter Schatten. Die Nadeln rotten langsam und sind ein guter Mulch für Wege und Erdbeeren.' },
  ahorn: { n: 'Fächerahorn', rate: 0.22, max: 7, breit: 0.4, stamm: 0.24, dicht: 0.85, wurzel: 0.8, laub: [105, 318], streu: 1, farbe: 'blattgruen', herbst: 'zinnober', t: 'Bleibt klein, wächst langsam und leuchtet im Herbst rot. Das Laub gibt guten Kompost.' },
  pinie: { n: 'Pinie', rate: 0.4, max: 22, breit: 0.34, stamm: 0.6, dicht: 0.9, wurzel: 0.9, streu: 0, rinde: 'bronze', farbe: 'waldgruen', nuss: 1, t: 'Der Schirm sitzt hoch auf dem Stamm: Darunter bleibt Platz, und mittags ist es schattig. Die Nadeln rotten langsam.' },
  zypresse: { n: 'Zypresse', rate: 0.45, max: 18, breit: 0.085, stamm: 0.05, dicht: 1, wurzel: 0.6, streu: 0, farbe: 'waldgruen', t: 'Schlank und dunkel, braucht kaum Platz und wirft nur einen schmalen Schatten.' },
  steineiche: { n: 'Steineiche', rate: 0.25, max: 18, breit: 0.33, stamm: 0.25, dicht: 1, wurzel: 0.9, streu: 0, farbe: 'oliv', nuss: 1, t: 'Die immergrüne Eiche des Mittelmeers. Trockenheit macht ihr nichts, ihr Laub rottet langsam.' }
});
const WALDMAX = REG.waldMax || 3, WALDH0 = 2.2, WALDFEST = 3; // höchstens so viele Bäume, Höhe beim Pflanzen (m), nach so vielen Jahren lässt er sich nicht mehr umsetzen
const HEMMT = kat('HEMMT', { T: 1, P: 1, I: 1, e: 1 }); // empfindlich gegen den Hemmstoff der Walnuss (Juglon)
const waldListe = () => GARD.wald || [], waldById = (id) => waldListe().find((t) => t.id === id), waldArten = () => Object.keys(REG.wald || {}).filter((k) => WALD[k]);
const waldName = (k) => ((REG.wald || {})[k] || {}).n || WALD[k].n;
const waldAlt = (t, d) => Math.max(0, st.year - t.y + (Math.min(1, Math.max(0, (d - jt(110, 's')) / 90)) - (t.d > jt(200, 'm') ? 1 : 0))); // Jahrestriebe bis Tag d: Wuchs von Mai bis Juli
const waldH = (k, a) => Math.min(10, WALD[k].max, WALDH0 + WALD[k].rate * Math.max(0, a - 1) + 0.12 * Math.min(1, a)); // im ersten Jahr wächst er vor allem an; über zehn Meter sprengt er den Garten, dann bleibt er stehen
const waldLaub = (k, d) => { const L0 = WALD[k].laub, L = L0 && [jt(L0[0], 's'), jt(L0[1], 'a')]; return L ? SS(L[0] - 8, L[0] + 18, d) * (1 - SS(L[1] - 22, L[1] + 8, d)) : 1; };
const waldGeo = (t, d) => { const W = WALD[t.k], H = waldH(t.k, waldAlt(t, d)), R = Math.max(0.3, W.breit * H), s = W.stamm * H; return { R, H, cy: (s + H) / 2, r: Math.min(R, (H - s) / 2), leaf: waldLaub(t.k, d) }; };
// Krone als Kugeln für das Licht: [x, z, Höhe, Halbmesser]; schmale und hohe Kronen aus mehreren
const waldKugeln = (d) => waldListe().flatMap((t) => { const g = waldGeo(t, d), W = WALD[t.k]; if (g.leaf < 0.03) return [[t.x, t.z, g.cy, 0]]; const r = g.R * Math.sqrt(W.dicht) * (0.75 + 0.25 * g.leaf), y0 = W.stamm * g.H, n = Math.max(1, Math.min(8, Math.round((g.H - y0) / (2.4 * g.R)))); return Array.from({ length: n }, (_, i) => [t.x, t.z, y0 + (g.H - y0) * (i + 0.5) / n, r * (n > 2 && i === n - 1 ? 0.6 : 1)]); });
const waldWurzel = (t, c) => cl01(1 - Math.hypot(c.x - t.x, c.z - t.z) / (1.25 * waldGeo(t, 200).R + 0.6)) * WALD[t.k].wurzel * Math.min(1, (waldAlt(t, 200) + 2) / 6);
let waldLc = {};
const waldLauf = (k) => waldLc[k] || (waldLc[k] = Float32Array.from({ length: 368 }, (_, d) => (WALD[k].laub ? waldLaub(k, d) : 0.6)));
const waldRootsOf = (c) => waldListe().map((t) => [waldWurzel(t, c), waldLauf(t.k)]).filter((q) => q[0] > 0.01);
const waldHemm = (c, p) => (HEMMT[p.k] ? waldListe().reduce((f, t) => (WALD[t.k].hemmt ? f * (1 - 0.35 * Math.min(1, waldWurzel(t, c))) : f), 1) : 1);
// Herbstlaub und Nadeln für den Kompost: Liter am Tag d, [alles, davon langsam]
const waldStreu = (d) => { let a = 0, z = 0; waldListe().forEach((t) => { const W = WALD[t.k], g = waldGeo(t, 250), v = 110 * Math.pow(g.R / 1.1, 2) * W.dicht, q = W.laub ? (d > jt(200, 'm') + 50 ? v * Math.max(0, waldLaub(t.k, d - 1) - waldLaub(t.k, d)) : 0) : d > 240 && d < 300 ? v * 0.3 / 60 : 0; a += q; if (!W.streu) z += q; }); return [a, z]; };
const waldBluete = (d) => waldListe().reduce((n, t) => { const b = WALD[t.k].bluete; return b && d >= jt(b[0], 's') && d <= jt(b[1], 's') ? n + Math.min(6, waldH(t.k, waldAlt(t, d))) : n; }, 0);
// Vögel: Eichen locken den Eichelhäher, hohe Bäume den Specht
const waldVogel = (k, d) => { const L = waldListe(); if (!L.length) return 1; const hoch = L.some((t) => waldH(t.k, waldAlt(t, d)) > 4); return k === 'haeher' && L.some((t) => WALD[t.k].nuss) ? (d > 240 ? 2 : 1.4) : k === 'specht' && hoch ? 1.7 : 1; };
// steht ein Stamm im Weg?
const waldNah = (x, z, r) => waldListe().some((t) => Math.hypot(t.x - x, t.z - z) < r + 0.3);
const waldSig = () => (waldListe().length ? JSON.stringify([GARD.wald, st.year, SEAS().sh]) : '');
const sanWald = (L) => (Array.isArray(L) ? L : []).filter((t) => t && typeof t === 'object' && Object.hasOwn(WALD, t.k)).slice(0, WALDMAX).map((t, i) => ({ id: 'W' + (i + 1), k: t.k, x: fin(t.x, -16, 16, 0), z: fin(t.z, -16, 16, 0), y: Math.round(fin(t.y, 1990, 2200, 2026)), d: Math.round(fin(t.d, 1, 366, 100)) }));
