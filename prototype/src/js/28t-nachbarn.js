// ---------- Nachbarn, Hydrant, Samenbomben (New York, Phase 3): Regeln und Spielstand; Bedienung in 85z4-nachbarn.js ----------
// REG.nachbarn: feste Leute mit Namen. ab: So viele Beete braucht der Garten, bis sie sich ans Tor trauen. mag: Kulturen, die sie sich wünschen.
// dank: was sie nach 1, 3 und 6 Geschenken mitbringen, { art: 'mat', z, b } | { art: 'karren', n } | { art: 'samen', k } | { art: 'kabel' }.
// st.nb = { id: { f: Geschenke, l: Tagnummer, ab der wieder ein Wunsch kommt, w: { k, kg, y, d } | null } }. Es wünscht sich immer nur einer etwas,
// und immer etwas, das im Garten wächst. Ein Wunsch, der liegen bleibt, vergeht ohne Folgen.
// Wandbild (85z5-wandbild.js): h Farben, m drei Motive, a Aufbau, g Hintergrund, s Stil, t Schriftzug ('' = keiner). Der erste Wert von a, g, s und t gilt, wenn das Feld fehlt (alte Bilder)
const WANDK = { h: ['tag', 'abend', 'nacht', 'markt', 'park', 'plakat'], a: ['drei', 'gross', 'viele', 'muster'], g: ['huegel', 'haeuser', 'wasser', 'strahlen', 'uni'], s: ['flach', 'umriss', 'schablone'], t: ['', 'block', 'jardin', 'grow', 'paz', 'love', 'tierra'],
  m: ['sonne', 'blume', 'taube', 'tomate', 'hand', 'conga', 'herz', 'falter', 'mais', 'hahn', 'hydrant', 'leiter', 'skyline', 'schirm', 'gitarre', 'tanz', 'katze', 'kuerbis', 'paprika'] };
const sanWand = (w) => (w && typeof w === 'object' && WANDK.h.includes(w.h) && Array.isArray(w.m) && w.m.length === 3 && w.m.every((k) => WANDK.m.includes(k)) ? Object.assign({ h: w.h, m: w.m.slice() }, ...['a', 'g', 's', 't'].map((k) => ({ [k]: WANDK[k].includes(w[k]) ? w[k] : WANDK[k][0] }))) : null);
const SPERR = 14; // alle zwei Wochen steht Sperrmüll am Bordstein, sobald der eigene Schutt weg ist
const NBWUNSCH = 24, NBPAUSE = 9, NBDANK = [1, 3, 6], NBHILF = 10; // Tage, die ein Wunsch gilt; Ruhe danach; Geschenke je Dank; Tage zwischen zwei Hilfen
const nbListe = () => REG.nachbarn || [], nbVon = (id) => nbListe().find((q) => q.id === id), nbSt = (id) => (st.nb && st.nb[id]) || { f: 0, l: 0, w: null };
const nbDa = (q) => GARD.beds.length >= (q.ab || 0) || nbSt(q.id).f > 0;
const nbWunsch = () => { const q = nbListe().find((x) => nbSt(x.id).w); return q ? Object.assign({ q }, nbSt(q.id).w) : null; };
const sanNb = (s) => {
  const v = s.nb, o = {}; if (v && typeof v === 'object') nbListe().forEach((q) => { const e = v[q.id]; if (!e || typeof e !== 'object') return; const w = e.w;
    const g = e.g; o[q.id] = { g: g && typeof g.k === 'string' && g.y > 0 ? { k: g.k.slice(0, 24), y: Math.round(g.y) } : undefined, f: Math.round(fin(e.f, 0, 999, 0)), l: fin(e.l, 0, 1e6, 0), w: w && typeof w.k === 'string' && (CROP[w.k] || (w.k.slice(0, 2) === 'r:' && REG.tisch && essbar(w.k))) && +w.kg > 0 ? { k: w.k, kg: fin(w.kg, 0.05, 9, 0.3), y: Math.round(fin(w.y, 2000, 2200, s.year)), d: Math.round(fin(w.d, 1, 366, 1)) } : null }; });
  if (Object.keys(o).length) s.nb = o; else delete s.nb;
};
// Was der Nachbar sich wünschen kann: seine Lieblinge, soweit sie gerade tragen oder in den nächsten zwei Wochen reif werden
const nbKann = (q, d) => { const da = harvestByK(cells, Math.max(1, d - 20), Math.min(366, d + 14)); return q.mag.filter((k) => (da[k] || 0) > 0.1); };
const nbMenge = (k) => ((YLD[k] || 0.3) >= 2 ? 1 : (YLD[k] || 0.3) >= 0.6 ? 0.5 : (YLD[k] || 0.3) >= 0.25 ? 0.3 : 0.1);
// ---- Hydrant: ein Eingriff wie Gießen (ACTS 'hydrant', b 'tonne'). An dem Tag ist der Speicher voll. ----
const hydDa = () => wasserQ('hydrant'), hydTage = (y) => (hydDa() ? new Set(actsOf('hydrant', 'tonne', y).map((e) => e.d)) : null);
const hydOk = (d) => hydDa() && WX.tmin[dI(d)] > -2; // bei Frost stellt die Stadt ihn ab
// ---- Samenbomben: GARD.bomben = [{ x, z, y, d }], Blumen auf dem kahlen Streifen am Zaun. Sie blühen jedes Jahr und locken Bestäuber an. ----
const BOMBMAX = 6, BOMBE = 0.02; // je Stelle zwei Prozent mehr Bestäuber, geschätzt
const bombZeit = (d) => (d >= jt(60, 's') && d <= jt(150, 'm')) || (d >= jt(260, 'm') && d <= jt(320, 'a'));
const bombListe = () => (Array.isArray(GARD.bomben) ? GARD.bomben : []);
const bombBlueht = (o, d) => { const a = (st.year - o.y) * 365 + d - o.d; return a >= 45 && d >= jt(130, 's') && d <= jt(290, 'a'); };
const bombBonus = (d) => 1 + BOMBE * bombListe().filter((o) => bombBlueht(o, d)).length;
const sanBomben = (g) => { if (!GEL.strasse || !Array.isArray(g.bomben)) { delete g.bomben; return; } g.bomben = g.bomben.filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.z)).slice(0, BOMBMAX).map((o) => ({ x: fin(o.x, -16, 16, 0), z: fin(o.z, -16, 20, 0), y: Math.round(fin(o.y, 2000, 2200, 2026)), d: Math.round(fin(o.d, 1, 366, 1)) })); if (!g.bomben.length) delete g.bomben; };
