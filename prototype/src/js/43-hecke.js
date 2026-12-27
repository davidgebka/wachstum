// ---------- Hecke und Wasserschale (Roadmap Phase 6.1): Modell ----------
// GARD.hedges = [{ s: 'N' | 'W' | 'O' | 'S', k: 'wild' | 'hainbuche' | 'liguster', y, d }]: je Seite eine Hecke auf einem
// Pflanzstreifen außen am Rasen. Gepflanzt wird als kleine Heckenpflanze (60–80 cm), sie wächst vor allem im Mai und Juni.
// Ein Formschnitt (ACTS 'hedgecut', b = 'h' + Seite) hält die Höhe. Starke Schnitte sind nach dem Naturschutzgesetz
// vom 1. März bis 30. September verboten; ein schonender Formschnitt ist ab Ende Juni erlaubt, wenn keine Vögel mehr brüten.
// Eine Wildhecke wird nur im Winter ausgelichtet. Im Westen nimmt eine Hecke den Beeten abends Sonne, im Osten morgens,
// im Süden den ganzen Tag; im Norden nur früh und spät im Sommer. Heckenbrüter und Beerenfresser kommen öfter als Gäste.
const HEDGE = kat('HEDGE', {
  wild: { n: 'Wildhecke', h0: 0.8, rate: 0.5, max: 3.0, cut: 2.0, cutW: true, leaf: [105, 300], bloom: [110, 140], berry: [245, 320], winter: 0,
    t: 'Weißdorn, Hundsrose, Schlehe, Holunder und Hasel. Blüht im Frühjahr für Wildbienen, im Herbst hängen Beeren für Vögel. Wird nur im Winter ausgelichtet. Im Laub darunter überwintert gern ein Igel.' },
  hainbuche: { n: 'Hainbuchenhecke', h0: 0.8, rate: 0.45, max: 3.5, cut: 1.8, leaf: [110, 295], winter: 0.7,
    t: 'Dicht und schnittverträglich. Das braune Laub bleibt bis zum Frühjahr hängen, so ist die Hecke auch im Winter Sichtschutz und Unterschlupf.' },
  liguster: { n: 'Ligusterhecke', h0: 0.6, rate: 0.4, max: 3.0, cut: 1.6, leaf: [100, 330], bloom: [165, 195], berry: [260, 350], winter: 0.5,
    t: mj('Wintergrün, im Juni duftende weiße Blüten für Bienen, im Herbst schwarze Beeren für Vögel (für Menschen giftig).') },
  kamelie: { n: 'Kamelienhecke (Tsubaki)', h0: 0.7, rate: 0.35, max: 3.2, cut: 1.8, leaf: [1, 365], bloom: [60, 120], winter: 1,
    t: 'Immergrüne japanische Kamelie (Tsubaki) mit leuchtenden Blüten im zeitigen Frühjahr. Dichter Windschutz für Tohoku.' },
  tee: { n: 'Teehecke (Cha)', h0: 0.6, rate: 0.3, max: 1.8, cut: 1.2, leaf: [1, 365], bloom: [285, 325], winter: 1,
    t: 'Kompakter Teestrauch, traditionell in niedrigen runden Hecken geschnitten. Blüht weiß im Spätherbst.' },
  azalee: { n: 'Azaleenhecke (Tsutsuji)', h0: 0.55, rate: 0.32, max: 1.6, cut: 1.0, leaf: [1, 365], bloom: [120, 165], winter: 0.9,
    t: mj('Formgeschnittene japanische Garten-Azalee mit dichter rosa-roter Mai-Blüte.') },
  rosmarin: { n: 'Rosmarinhecke', h0: 0.55, rate: 0.35, max: 1.5, cut: 1.1, leaf: [1, 365], bloom: [80, 150], winter: 1,
    t: 'Trockenheitsfeste, duftende Hecke entlang der ligurischen Trockenmauer. Beliebt bei Wildbienen.' },
  oleander: { n: 'Oleanderhecke', h0: 0.75, rate: 0.45, max: 2.8, cut: 1.8, leaf: [1, 365], bloom: [155, 255], winter: 1,
    t: 'Mediterraner Dauerblüher für sonnige Terrassenkanten (alle Pflanzenteile giftig).' },
  zypresse: { n: 'Zypressenhecke', h0: 1.0, rate: 0.5, max: 4.0, cut: 2.4, leaf: [1, 365], winter: 1,
    t: 'Hoher, schlanker Windschutz gegen die Tramontana, typisch für ligurische Hänge.' }
});
HEDGE.tot = { n: 'Totholzhecke (Benjeshecke)', h0: 1.1, rate: 0, max: 1.1, cut: 1.1, leaf: [367, 367], winter: 1, tot: 1,
  t: 'Äste und Zweige zwischen zwei Reihen Pfählen. Igel, Zaunkönig, Kröten und Wildbienen finden darin sofort Platz. Sie sackt jedes Jahr ein Stück zusammen, dann legst du Äste nach.' };
const HSIDE = { N: 'Norden', W: 'Westen', O: 'Osten', S: 'Süden' }, HNORM = { N: [0, -1], S: [0, 1], W: [-1, 0], O: [1, 0] };
// Strecke einer Hecke: Mitte des Pflanzstreifens 0,3 m außerhalb des Rasens; Rasen ist um (0, −0,2) zentriert
const hedgeSeg = (s) => {
  const w = GARD.lawn.w, dd = GARD.lawn.d, z0 = -0.2 - dd / 2, z1 = -0.2 + dd / 2, x0 = -w / 2, x1 = w / 2;
  if (s === 'N') return { ax: x0 + 0.45, az: z0 - 0.3, bx: x1 - 0.45, bz: z0 - 0.3, dir: 'x' };
  if (s === 'W') return { ax: x0 - 0.3, az: z0 + 0.45, bx: x0 - 0.3, bz: z1 - 0.45, dir: 'z' };
  if (s === 'S') return { ax: x0 + 0.45, az: z1 + 0.3, bx: x1 - 0.45, bz: z1 + 0.3, dir: 'x' };
  return { ax: x1 + 0.3, az: z0 + 0.45, bx: x1 + 0.3, bz: z1 - 0.45, dir: 'z' };
};
// Wuchs im Jahr: Anteil des Jahrestriebs bis Tag d (Mai bis Anfang Juli, kleiner Johannistrieb im August)
const hedgeGrow = (d) => 0.85 * Math.max(0, Math.min(1, (d - jt(110, 's')) / 75)) + 0.15 * Math.max(0, Math.min(1, (d - jt(205, 'm')) / 30));
const hedgeCuts = (H, y) => ACTS.filter((e) => e.t === 'hedgecut' && e.b === 'h' + H.s && (e.y || Y0) === y).map((e) => e.d).sort((a, b) => a - b);
// Höhe in Metern am Tag d des Jahres y (vor der Pflanzung 0)
const hedgeH = (H, y, d) => {
  if (y < H.y || (y === H.y && d < H.d)) return 0;
  const K = HEDGE[H.k] || HEDGE.wild; let h = K.h0;
  if (K.tot) { for (let yy = H.y; yy <= y; yy++) { if (yy > H.y) h = Math.max(0.4, h - 0.14); if (hedgeCuts(H, yy).some((c) => yy < y || c <= d)) h = K.h0; } return h; }
  for (let yy = H.y; yy <= y; yy++) {
    const end = yy === y ? d : 366; let last = yy === H.y ? hedgeGrow(H.d) : 0;
    hedgeCuts(H, yy).filter((c) => c <= end && (yy > H.y || c >= H.d)).forEach((c) => { h = Math.min(K.max, h + K.rate * Math.max(0, hedgeGrow(c) - last)); h = Math.min(h, K.cut); last = hedgeGrow(c); });
    h = Math.min(K.max, h + K.rate * Math.max(0, hedgeGrow(end) - last));
  }
  return h;
};
// Laub 0–1: voll belaubt 1, kahl 0, im Winter je nach Art (Hainbuche hält braunes Laub, Liguster ist wintergrün)
const heckTag = (L, i) => (L[0] <= 1 && L[1] >= 365 ? L[i] : jt(L[i], i ? 'a' : 's')); // Laubtage der Hecke am Standort, immergrün bleibt immergrün
const hedgeLeaf = (H, d) => { const K = HEDGE[H.k] || HEDGE.wild; return d >= heckTag(K.leaf, 0) && d <= heckTag(K.leaf, 1) ? 1 : K.winter; };
const hedgeOf = (s) => (GARD.hedges || []).find((H) => H.s === s) || null;
// Wann darf geschnitten werden? Formhecken ab Johanni (24. Juni) bis Ende Februar, Wildhecken nur Oktober bis Februar
const hedgeCutOk = (H, d) => (H.k === 'wild' || H.k === 'tot' ? d >= seas('heckeWildVon') || d < seas('heckeSchnittBis') : d >= seas('heckeSchnittVon') || d < seas('heckeSchnittBis'));
const hedgeNest = (d) => d >= seas('heckeBrutVon') && d < seas('heckeBrutBis'); // Brutzeit in Hecken: März bis Ende Juni
// Schattenwürfe für das Lichtmodell: je Lichttag die Strecken mit Höhe (kahle Hecken werfen kaum Schatten)
const hedgeAt = (y, d, extra) => (GARD.hedges || []).concat(extra || []).map((H) => { const g = hedgeSeg(H.s); return [g.ax, g.az, g.bx, g.bz, H.fix != null ? H.fix : hedgeH(H, y, d) * (hedgeLeaf(H, d) > 0.4 ? 1 : 0)]; }).filter((q) => q[4] > 0.1);
// Trifft der Strahl von (px, py, pz) Richtung Sonne (ex, ey, ez) eine Hecke?
const hedgeHit = (HS, px, py, pz, ex, ey, ez) => {
  for (let u = 0; u < HS.length; u++) {
    const s = HS[u], ax = s[0], az = s[1], bx = s[2], bz = s[3], h = s[4];
    if (az === bz) { if (Math.abs(ez) < 1e-4) continue; const t = (az - pz) / ez; if (t <= 0) continue; const x = px + ex * t; if (x >= ax && x <= bx && py + ey * t < h) return true; }
    else { if (Math.abs(ex) < 1e-4) continue; const t = (ax - px) / ex; if (t <= 0) continue; const z = pz + ez * t; if (z >= az && z <= bz && py + ey * t < h) return true; }
  }
  return false;
};
// Der Schuppen wirft auch Schatten: im Lichtmodell als vier Wände in Traufhöhe plus halbe Dachhöhe (Maße wie im Bild)
const shedWalls = (px, pz, rot) => { const s = GARD.shed; if (!s) return hausWand();
  const H = hausWand(); if (amHaus()) return H; // die Veranda ist offen, Schatten wirft das Haus dahinter
  const S = shedDim(), { x0, x1, z0, z1 } = shedRect(-S.w / 2, S.w / 2, -S.d / 2, S.d / 2, px != null ? px : s.x, pz != null ? pz : s.z, rot), h = S.h + 0.45; return [[x0, z0, x1, z0, h], [x0, z1, x1, z1, h], [x0, z0, x0, z1, h], [x1, z0, x1, z1, h]].concat(H); };
const shadeAt = (y, d) => hedgeAt(y, d).concat(shedWalls());
// Igel: überwintert im Laubhaufen oder im Laub unter einer Wildhecke, die mindestens ein Jahr steht und 1 m hoch ist (Laub am Boden)
const hogHedge = () => (GARD.hedges || []).find((H) => H.k === 'tot') || (GARD.hedges || []).find((H) => H.k === 'wild' && st.year > H.y && hedgeH(H, st.year, 180) >= 1) || null;
const hogHome = () => { if (GARD.pile) return { k: 'pile', x: GARD.heap.x + 0.75, z: GARD.heap.z + 0.05, t: 'im Laubhaufen' }; const H = hogHedge(); if (!H) return null; const g = hedgeSeg(H.s), L = GARD.lawn, mx = (g.ax + g.bx) / 2, mz = (g.az + g.bz) / 2; return { k: 'hedge', x: mx + (g.dir === 'z' ? (mx < 0 ? 0.75 : -0.75) : 0), z: mz + (g.dir === 'x' ? (mz < -0.2 ? 0.75 : -0.75) : 0), t: H.k === 'tot' ? 'unter der Totholzhecke' : 'unter der Wildhecke' }; };
const hedgeSig = () => (GARD.shed ? 'S' + GARD.shed.x + ',' + GARD.shed.z + shedDim().w + (GARD.shed.rot ? 'r' + GARD.shed.rot : '') + '|' : '') + (GARD.hedges || []).map((H) => H.s + H.k + ':' + LDAYS.map((d) => (hedgeH(H, st.year, d) * (hedgeLeaf(H, d) > 0.4 ? 1 : 0)).toFixed(1)).join(',')).join(';');
// Vögel: Hecken bieten Nistplätze, Beeren im Herbst ziehen Drosseln, Stare, Gimpel und Grasmücken an
const HEDGEBIRD = ['moench', 'gimpel', 'gruenfink', 'rotk', 'buchfink', 'stieglitz'], BERRYBIRD = REG.birds.filter((b) => hasRole(b, 'beere')).map((b) => b.k);
const hedgeBirds = (k, d) => {
  let f = 1; (GARD.hedges || []).forEach((H) => { const h = hedgeH(H, st.year, d); if (h < (H.k === 'tot' ? 0.6 : 1)) return; const K = HEDGE[H.k];
    if (HEDGEBIRD.includes(k)) f = Math.max(f, 1.5);
    if (K.berry && d >= jt(K.berry[0], 'a') && d <= jt(K.berry[1], 'a') && BERRYBIRD.includes(k)) f = Math.max(f, 2); });
  return f;
};
const hedgeBerry = (H, d) => { const K = HEDGE[H.k]; return !!(K.berry && d >= jt(K.berry[0], 'a') && d <= jt(K.berry[1], 'a') && hedgeH(H, st.year, d) >= 1); };
const hedgeBloom = (H, d) => { const K = HEDGE[H.k]; const art = K.bloom && K.bloom[0] > 240 ? 'a' : 's'; return !!(K.bloom && d >= jt(K.bloom[0], art) && d <= jt(K.bloom[1], art) && hedgeH(H, st.year, d) >= 0.9); };

// ---------- Wasserschale ----------
// GARD.bath = { x, z }. Frisches Wasser (ACTS 'bathfill', b = 'bath') hält bei Hitze zwei Tage, sonst vier:
// Dann ist es verdunstet oder verschmutzt (NABU: im Sommer täglich reinigen, damit sich keine Krankheiten ausbreiten).
// Bei Frost friert sie ein. Volle Schale von Mai bis September: Vögel kommen zum Trinken und Baden, ein Gast mehr am Tag.
const bathFills = () => actsOf('bathfill', 'bath', st.year).map((e) => e.d);
const bathFrozen = (d) => WX.tmax[d] < 1 || WX.tmin[d] < -3;
const bathFull = (d) => {
  if (!GARD.bath || bathFrozen(d)) return false;
  if (WX.rain[d] > 4 && d >= seas('traenkeVon') && d <= seas('traenkeBis')) return true; // Regen füllt die Schale nach
  return bathFills().some((f) => f <= d && d - f < (WX.tmax[d] > 25 ? 2 : 4));
};
const bathSeason = (d) => d >= seas('badVon') && d <= seas('badBis');
