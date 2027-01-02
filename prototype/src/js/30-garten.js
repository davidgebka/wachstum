// ---------- Garten und Beete ----------
// Der Garten ist ein Datensatz (GARD): Rasenfläche, Standort, Obstbäume, Schuppen, Kompost und Beete mit ihren Feldern.
// Daraus entstehen BEDS und cells; Bearbeiten ändert GARD und baut neu.
// Teiche des Gartens (42-teich.js): der erste in GARD.pond, weitere in GARD.ponds
const TEICHMAX = 3, TEICHIDS = ['pond', 'pond2', 'pond3'], teiche = () => [GARD.pond].concat(GARD.ponds || []).filter(Boolean), teichId = (p) => p.id || 'pond', teichVon = (id) => teiche().find((p) => teichId(p) === id) || null;
const CELL = 0.3, RD = 1.15;
const SOIL = {
  hoch: { lbl: 'Hochbeet', wc: 40, n0: 12, minr: 0.11, h: 0.4, note: 'Kompostfüllung: viel Stickstoff, trocknet schnell' },
  boden: { lbl: 'Bodenbeet', wc: 58, n0: 8, minr: 0.065, h: 0.1, note: 'Gartenboden: speichert mehr Wasser' }
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
// Standardgarten nach der Skizze: Norden ist −z, Osten +x. Langes Beet am Westrand, zwei Beete im Norden,
// ein Weg als Schleife um die Zwetschge mit einem langen Stiel nach Osten, Apfel im Nordosten, zwei Kompostkisten im Südwesten.
// Wege: [x, z, Länge in x, Länge in z, Drehung in Grad von +x nach +z]
// Der Standardgarten kommt aus dem Paket der Region (REG.g0); fehlt es, gilt dieser hier.
const G00 = () => ({
  lawn: { w: 14, d: 9 }, loc: REG.loc0,
  trees: [Object.assign(tree0(), { x: 0.6, z: -2.7 })], shed: { x: 4.4, z: -2.2 }, heap: { x: -6.1, z: 3.3 },
  paths: [[-1.9, 0.1, 0.7, 4.6], [1.45, 0.1, 6.1, 0.7]],
  beds: [
    { id: 'I', name: 'Gemüsebeet', x: -3.6, z: -1.6, type: 'boden', h: 0.14, rows: ['SS.ZC', 'BB.KK', 'TT.bb'] },
    { id: 'II', name: 'Erdbeeren & Lauch', x: -3.6, z: 0.9, type: 'boden', h: 0.14, wc: 55, n0: 7, minr: 0.07, rows: ['RR.RR', 'LL.MM', 'PP..Q'] }
  ],
  deko: [
    { id: 'dk_sued1', k: 'holzbank', x: 3.2, z: 1.9, r: 0 }
  ]
});
// ---------- Maßstab (Etappe F2) ----------
// GARD.mass sagt, nach welchem Maßstab ein Garten angelegt ist. Bis v0.31 (ohne mass) waren Figur, Schuppen und Möbel auf ein Drittel
// verkleinert. Solche Gärten wachsen beim Laden einmal mit: Das Grundstück wird etwa anderthalbmal so lang und breit, alles rückt im
// gleichen Verhältnis auseinander, Beete, Bäume und Pflanzen selbst bleiben, wie sie sind. Was mit dem großen Schuppen kollidiert, weicht aus.
const MASS = 3, LAWNMAX = 20; // 2: Maßstab aus Etappe F2; 3: Terrassen, Veranda und Bach aus Etappe F5 (umbauF5 in 29-gelaende.js)
// Freie Plätze beim Umbau: Jedes Stück nimmt den Platz, der seinem alten am nächsten liegt. Beete und Bäume stehen fest (leer = nichts steht fest).
const platzFinder = (g, W, D, n1, kante, leer) => {
  const r2 = (v) => Math.round(v * 20) / 20, box = (o, hw, hd) => [o.x - hw, o.x + hw, o.z - hd, o.z + hd], at = (b, x, z) => [x + b[0], x + b[1], z + b[2], z + b[3]];
  const hit = (a, b, m) => a[0] < b[1] + m && a[1] > b[0] - m && a[2] < b[3] + m && a[3] > b[2] - m;
  const fest = leer ? [] : g.beds.map((b) => box(b, (b.nx || (b.rows ? b.rows[0].length : 4)) * CELL / 2, (b.nz || (b.rows ? b.rows.length : 3)) * CELL / 2)).concat(g.trees.map((t) => box(t, 0.3, 0.3)));
  const wege = (g.paths || []).filter((p) => !p[4]).map((p) => [p[0] - p[2] / 2, p[0] + p[2] / 2, p[1] - p[3] / 2, p[1] + p[3] / 2]), h = leer && GEL.bach, xa = -W / 2 + (leer ? westRand() : 0), xe = W / 2, bm = h ? W / 2 - (g.ost || OST0) : 0;
  const setzen = (o, b, m, frei, unten) => { // b: Umriss um den Mittelpunkt, m: Mindestabstand, frei: Wege freihalten, unten: nicht auf die obere Terrasse
    if (!o) return; let best = null, bv = Infinity;
    const wert = (x, z) => { const q = at(b, x, z);
      if (h && q[1] > bm - BACHZ && q[0] < bm + BACHZ) return Infinity; // im Bach
      if (q[0] < xa + 0.1 || q[1] > xe - 0.1 || q[2] < n1 + 0.1 || q[3] > n1 + D - 0.1) return Infinity;
      if (kante != null && q[2] < kante + 0.3 && (unten || q[3] > kante - 0.2)) return Infinity; // nicht auf der Mauerkante
      return fest.some((f) => hit(q, f, m)) ? Infinity : Math.hypot(x - o.x, z - o.z) + (frei && wege.some((w) => hit(q, w, 0)) ? 2.5 : 0); };
    if (wert(o.x, o.z) > 0) { for (let x = -W / 2; x <= W / 2; x += 0.25) for (let z = n1; z <= n1 + D; z += 0.25) { const v = wert(x, z); if (v < bv) { bv = v; best = [x, z]; } } if (best) { o.x = r2(best[0]); o.z = r2(best[1]); } }
    fest.push(at(b, o.x, o.z));
  };
  return { setzen, weg: (o) => { const i = fest.findIndex((f) => Math.abs((f[0] + f[1]) / 2 - o.x) < 0.01 && Math.abs((f[2] + f[3]) / 2 - o.z) < 0.01); if (i >= 0) fest.splice(i, 1); } };
};
const growGard = (g) => {
  const W0 = g.lawn.w, D0 = g.lawn.d, h5 = (v) => Math.round(v * 2) / 2, r2 = (v) => Math.round(v * 20) / 20;
  const W = Math.max(W0, Math.min(LAWNMAX, h5(Math.max(7, W0 * 1.46)))), D = Math.max(D0, Math.min(LAWNMAX, h5(Math.max(6, D0 * 1.5))));
  const lig = !!GEL.terrasse, n0 = -0.2 - D0 / 2, n1 = -0.2 - D / 2, t0 = lig ? 1.7 : 0, t1 = lig ? 2.4 : 0; // Terrassentiefe von F2, tiefer wird sie erst in umbauF5
  // Nord-Süd: in Ligurien wird die Terrasse am Nordrand für sich gestreckt, damit oben oben bleibt
  const mz = (z) => { const u = z - n0; return r2(t0 && u <= t0 ? n1 + u * t1 / t0 : n1 + t1 + (u - t0) * (D - t1) / (D0 - t0)); }, mx = (x) => r2(x * W / W0);
  const mv = (o) => { if (o) { o.x = mx(o.x); o.z = mz(o.z); } };
  g.beds.concat(g.trees, [g.shed, g.heap, g.heap2, g.pond, g.bath, g.dogCorner, g.scare]).forEach(mv);
  const deko = Array.isArray(g.deko) ? g.deko.filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.z)) : [];
  deko.forEach((o) => { if (!lig && o.y > 0) { o.x = mx(o.x); o.z = r2(n1 + (o.z - n0) * 1.75); o.y = r2(o.y * 1.75); } else mv(o); }); // auf der Veranda (Japan)
  if (g.paths) g.paths = g.paths.map((p) => { const lang = p[2] >= p[3], q = [mx(p[0]), mz(p[1]), r2(p[2] * (lang ? W / W0 : 1.25)), r2(p[3] * (lang ? 1.25 : D / D0))]; if (p[4]) q.push(p[4]); return q; });
  g.lawn = { w: W, d: D };
  // Platz schaffen: Schuppen zuerst, dann der Rest.
  const POND0 = { klein: [1.4, 1.0], mittel: [2.0, 1.4], gross: [2.6, 1.8] }, DR = { holzbank: 0.8, brunnen: 0.6, metalltisch: 0.55 }, S = SHEDSIZE[(g.shed.kit || {}).size] || SHEDSIZE.mittel;
  const { setzen } = platzFinder(g, W, D, n1, t1 ? n1 + t1 : null), ub = g.ups || {};
  setzen(g.shed, [-S.w / 2 - (ub.bench ? 0.75 : 0.15), S.w / 2 + (ub.tank500 ? 1.15 : 1.05), -S.d / 2 - 0.15, S.d / 2 + 0.7], 0.3, true); // vor der Tür bleibt Platz
  const rund = (r, r1) => [-r, r, -(r1 || r), r1 || r];
  if (g.pond) setzen(g.pond, rund(POND0[g.pond.size][0] / 2, POND0[g.pond.size][1] / 2), 0.2, true);
  setzen(g.heap, g.pile ? [-0.45, 1.1, -0.45, 0.45] : rund(0.45), 0.2, true); setzen(g.heap2, rund(0.45), 0.2, true);
  [g.scare, g.bath].forEach((o) => setzen(o, rund(0.25), 0.15, true)); setzen(g.dogCorner, rund(0.42), 0.1, true);
  deko.forEach((o) => { if (!(o.y > 0)) setzen(o, rund(DR[o.k] || 0.42, o.k === 'holzbank' && !(o.r % 2) ? 0.4 : 0), 0.05, true); });
};
// Tests können für Süddeutschland einen festen Garten vorgeben (tests/helpers.js), damit ein neuer Startgarten keine Rechenwerte verschiebt.
const G0 = () => (window.__testGarten && REGK === 'sued' ? structuredClone(window.__testGarten) : Object.assign(REG.g0 ? REG.g0(G00) : G00(), { mass: MASS }));
const HOT = window.claude?.hot?.data || {};
let GARD = HOT.gard ? structuredClone(HOT.gard) : neuerGarten();
const BEDS = [], cells = [];
let AREA = 0, planVer = 0;
const nmK = (k) => (k.slice(0, 2) === 'n:' ? (NWARE[k.slice(2)] || { n: k }).n : k.slice(0, 2) === 'h:' ? (haltDef(k.slice(2)) || { n: k }).n : k.slice(0, 2) === 'r:' ? ((REG.recipes || []).find((r) => r[0] === k.slice(2)) || ['', k])[1] : CROP[k] ? CROP[k].n.split(' ‚')[0] : NM2[k] || k);
// geladene oder importierte Daten prüfen: nur erwartete Formen, Namen ohne Markup
// Ein Beet heißt überall so wie auf seinem Schild. beetN: der Name allein (bei Namen in anderer Sprache die deutsche Bedeutung aus dem Paket, sie steht klein mit auf dem Schild),
// beetQ: im Satz, Beet „Gemüsebeet“; die Nummer nur noch, wenn ein Name fehlt oder doppelt ist
const beetDe = (t) => (REG.beetDe || {})[t] || '';
const beetVon = (b) => (b && b.id ? b : BEDS.find((q) => q.id === b)) || { id: b };
// Ohne eigenen Namen heißt ein Beet nach dem, was darin wächst („Tomate & Basilikum“), leer nach seiner Nummer
const NAMENLOS = ['', 'Beet', 'Eigenes Beet', 'Neues Beet'];
const beetInhalt = (b) => { if (!b.cells) return ''; const N = {}; b.cells.forEach((c) => c.plan.forEach((p) => { if (p.k !== '.' && !(st.day > p.e)) N[p.k] = (N[p.k] || 0) + 1; })); const L = Object.keys(N).sort((a, c) => N[c] - N[a]).slice(0, 2).map(nmK); return L.join(' & '); };
const beetEigen = (b) => !NAMENLOS.includes(String(b.title || '').trim());
const beetN = (x) => { const b = beetVon(x), eig = beetEigen(b), t = eig ? String(b.title).replace(/[<>"]/g, '') : beetInhalt(b); if (!eig) return !t ? 'Beet ' + b.id : t + (BEDS.some((q) => q !== b && !beetEigen(q) && beetInhalt(q) === t) ? ' ' + b.id : ''); return !t ? 'Beet ' + b.id : (beetDe(b.title) || t) + (BEDS.some((q) => q !== b && q.title === b.title) ? ' ' + b.id : ''); };
const beetQ = (x) => { const b = beetVon(x); const n = beetN(b); return /^Beet /.test(n) ? n : 'Beet „' + n + '“'; };
const beetQs = (L) => L.map((x) => beetQ(x)).map((s, i) => (i ? s.replace(/^Beet (?=„)/, '') : s)).join(', ');
const cleanTxt = (v, n) => String(v == null ? '' : v).replace(/[<>"'`]/g, '').slice(0, n);
const fin = (v, a, b, def) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : def);
const sanGard = () => {
  const g = GARD && typeof GARD === 'object' ? GARD : G0(), d = G0();
  g.name = g.name != null ? cleanTxt(g.name, 40) : (typeof REG !== 'undefined' && REG.gardenName ? REG.gardenName : undefined);
  g.loc = typeof g.loc === 'string' && /^[a-z]{2,12}$/.test(g.loc) ? g.loc : REG.loc0 || 'ulm';
  g.lawn = { w: fin(g.lawn && g.lawn.w, 3, LANDW, d.lawn.w), d: fin(g.lawn && g.lawn.d, 3, LANDD, d.lawn.d) }; // größer als landMax() und LAWNMAX nur nach einer Erweiterung
  const kit0 = g.shed && g.shed.kit, rot0 = g.shed && g.shed.rot;
  ['shed', 'heap'].forEach((k) => { const o = g[k] || d[k]; g[k] = { x: fin(o.x, -16, 16, d[k].x), z: fin(o.z, -16, 16, d[k].z) }; });
  if (kit0) g.shed.kit = sanKit(kit0);
  if ([90, 180, 270].includes(rot0)) g.shed.rot = rot0;
  { const u = sanUps(g.ups); if (Object.keys(u).length) g.ups = u; else delete g.ups; g.build = sanBuild(g.build); if (!g.build) delete g.build; } if (g.hose !== 'tonne' || !(g.ups && g.ups.hahn)) delete g.hose;
  if (g.heap2 && typeof g.heap2 === 'object') { const h2 = d.heap2 || d.heap || { x: 0, z: 0 }; g.heap2 = { x: fin(g.heap2.x, -12, 12, h2.x), z: fin(g.heap2.z, -12, 12, h2.z) }; } else delete g.heap2; // zweite Kompostkiste
  sanTrees(g);
  g.pile = !!g.pile;
  if (g.feeder) g.feeder = true; else delete g.feeder;
  if (g.tank2) g.tank2 = true; else delete g.tank2;
  sanNutz(g); // 28n-nutztiere.js
  { const r = KAN ? sanStege(g.stege) : []; if (r.length) g.stege = r; else delete g.stege; } // Brücken: 29k-kanal.js
  { const r = sanRobo(g.robo); if (r) g.robo = r; else delete g.robo; } // 28r-roboter.js
  sanSchutt(g); // 28s-schutt.js
  { const w = sanWand(g.wandbild); if (w) g.wandbild = w; else delete g.wandbild; } // 85z5-wandbild.js
  sanWege(g); // selbst angelegte Wege: 29w-wege.js
  sanWildnis(g); // wilde Ecke: 29y-wildnis.js
  sanZweck(g); // Zweck der Ernte: 28ta-zweck.js
  if (g.pacht) g.pacht = true; else delete g.pacht;
  sanBomben(g); if (g.kabel) g.kabel = true; else delete g.kabel; // 28t-nachbarn.js
  sanVorh(g); // 28v-vorhaben.js
  sanUnkraut(g); // 28c-unkraut.js
  sanSpeicher(g); // Bauart von Regenspeicher und Kompost
  if (g.crack) g.crack = Math.round(fin(g.crack, 2000, 2200, 0)) || undefined; else delete g.crack; // Regentonne im Frost gerissen (Jahr)
  // Haustiere (16-haustiere.js, 67-hund.js, 67-haustiere.js), Buddelecke, Vogelscheuche (85c-vogelscheuche.js): Ort, Jahr und Tag des Aufstellens oder Umsetzens, Kleidung
  // Haustiere: GARD.pets; ein alter Stand mit GARD.dog bringt seinen Hund als erstes Tier mit, „kein Hund“ (false) wird zur leeren Liste
  sanPetsGard(g);
  // Teich (42-teich.js): Lage, Größe, Art und seit wann
  { const teich = (p, i) => (p && typeof p === 'object' ? Object.assign({ x: fin(p.x, -16, 16, 0), z: fin(p.z, -16, 16, 0), size: ['klein', 'mittel', 'gross'].includes(p.size) ? p.size : 'mittel', kind: p.kind === 'fisch' ? 'fisch' : 'natur', y: Math.round(fin(p.y, 2000, 2200, 2026)), d: Math.round(fin(p.d, 1, 366, 1)), ky: Math.round(fin(p.ky, 2000, 2200, fin(p.y, 2000, 2200, 2026))), kd: Math.round(fin(p.kd, 1, 366, fin(p.d, 1, 366, 1))), fountain: !!p.fountain }, TEICHIDS.indexOf(p.id) > 0 || i ? { id: TEICHIDS.includes(p.id) ? p.id : TEICHIDS[i] } : {}) : null), da = {};
    const T = [g.pond].concat(Array.isArray(g.ponds) ? g.ponds : []).slice(0, TEICHMAX).map(teich).filter((p) => p && !da[teichId(p)] && (da[teichId(p)] = 1)); g.pond = T[0] || null; if (T.length > 1) g.ponds = T.slice(1); else delete g.ponds; }
  { const seen = {}; g.hedges = (Array.isArray(g.hedges) ? g.hedges : []).filter((H) => H && ['N', 'W', 'O', 'S'].includes(H.s) && !seen[H.s] && (seen[H.s] = 1)).map((H) => ({ s: H.s, k: HEDGE[H.k] ? H.k : 'wild', y: Math.round(fin(H.y, 2000, 2200, 2026)), d: Math.round(fin(H.d, 1, 366, 1)) })); if (!g.hedges.length) delete g.hedges; }
  if (GEL.bach && g.ost != null) g.ost = fin(g.ost, 1.1, Math.max(1.1, g.lawn.w - 8), OST0); else delete g.ost; // Abstand des Bachs vom Ostrand (29-gelaende.js)
  if (g.zaun && typeof g.zaun === 'object') g.zaun = { y: Math.round(fin(g.zaun.y, 2000, 2200, 2026)), d: Math.round(fin(g.zaun.d, 1, 366, 1)) }; else delete g.zaun; // Zaun gegen wilde Gäste (67b-wildschwein.js)
  if (g.wildAb && typeof g.wildAb === 'object') g.wildAb = { y: Math.round(fin(g.wildAb.y, 2000, 2200, 2026)), d: Math.round(fin(g.wildAb.d, 1, 366, 1)) }; else delete g.wildAb; // seit wann Kaninchen oder Makaken kommen (41-schaeden.js)
  if (g.wald) { g.wald = sanWald(g.wald); if (!g.wald.length) delete g.wald; } // Bäume ohne Obst (28m-wald.js)
  if (g.wurm) { g.wurm = sanWurm(g.wurm); if (!g.wurm) delete g.wurm; } // 28d-kompost.js
  if (g.jauche) { g.jauche = sanJauche(g.jauche); if (!g.jauche) delete g.jauche; } // 28j-form.js
  if (g.power) g.power = sanPower(g.power); umbauStrom(g, kit0);
  g.bath = g.bath && typeof g.bath === 'object' ? { x: fin(g.bath.x, -16, 16, 0), z: fin(g.bath.z, -16, 16, 0) } : null;
  g.dogCorner = g.dog && g.dogCorner && typeof g.dogCorner === 'object' ? { x: fin(g.dogCorner.x, -16, 16, 0), z: fin(g.dogCorner.z, -16, 16, 0) } : null;
  g.scare = g.scare && typeof g.scare === 'object' ? { x: fin(g.scare.x, -16, 16, 0), z: fin(g.scare.z, -16, 16, 0), y: Math.round(fin(g.scare.y, 2000, 2200, 2026)), d: Math.round(fin(g.scare.d, 1, 366, 100)), hat: Math.round(fin(g.scare.hat, 0, 3, 0)), coat: Math.round(fin(g.scare.coat, 0, 3, 0)) } : null;
  if (g.made && g.made.scare) g.made = { scare: true }; else delete g.made; // an der Werkbank gebaut, noch nicht aufgestellt
  if (g.nest) g.nest = Math.round(fin(g.nest, 2000, 2200, 0)) || undefined; else delete g.nest; // Nistkasten: ab diesem Jahr wohnen Meisen darin
  if (g.paths) g.paths = Array.isArray(g.paths) ? g.paths.slice(0, 8).filter((q) => Array.isArray(q) && (q.length === 4 || q.length === 5)).map((q) => q.map((v, i) => fin(v, i === 4 ? -180 : -LANDW, i === 4 ? 180 : LANDW, 0))) : undefined;
  const seen = {};
  g.beds = (Array.isArray(g.beds) ? g.beds : d.beds).slice(0, 12).filter((b) => b && typeof b === 'object').map((b, n) => {
    let id = typeof b.id === 'string' && /^[A-Za-z0-9]{1,5}$/.test(b.id) ? b.id : ROMAN[n];
    if (seen[id]) id = ROMAN.find((r) => !seen[r]); seen[id] = 1;
    const o = { id, name: cleanTxt(b.name, 30) || 'Beet', x: fin(b.x, -16, 16, 0), z: fin(b.z, -16, 16, 0), type: SOIL[b.type] ? b.type : 'boden', h: fin(b.h, 0.05, 0.9, 0.15) };
    ['wc', 'n0', 'minr'].forEach((k) => { if (b[k] != null) o[k] = fin(b[k], 0.01, 100, undefined); });
    if (['stein', 'holz', 'ziegel', 'bretter'].includes(b.border)) o.border = b.border; if (b.roof) o.roof = true; if (b.collar) o.collar = true; if (b.twigs) o.twigs = true; if (b.net) o.net = true; if (b.schutz) o.schutz = true; { const rk = sanRank(b.rank); if (rk) o.rank = rk; const hu = sanHuelle(b.huelle); if (hu) o.huelle = hu; const fo = sanForm(b.form); if (fo) o.form = fo; if (THAUS && THAUS.arm && b.arm) o.arm = 1; }
    if (Array.isArray(b.rows) && b.rows.length && b.rows.every((r) => typeof r === 'string' && r.length)) o.rows = b.rows.slice(0, 24).map((r) => r.slice(0, 24));
    if (Array.isArray(b.cells)) { o.nx = Math.round(fin(b.nx, 1, 24, 4)); o.nz = Math.round(fin(b.nz, 1, 24, 4)); o.cells = b.cells.slice(0, o.nx * o.nz).map((c) => (Array.isArray(c) ? [typeof c[0] === 'string' ? c[0].slice(0, 1) : '.', c[1] ? 1 : 0, Array.isArray(c[2]) ? c[2].filter((p) => Array.isArray(p) && CROP[p[0]] && Number.isFinite(+p[1])).map((p) => { const s2 = p[2] != null && Number.isFinite(+p[2]) ? +p[2] : null, v = varOf(p[0], p[3]) ? p[3] : null; if (+p[8] > 0 && +p[1] < 1) return [p[0], fin(p[1], -900, 0, 0), s2, v, Object.hasOwn(ABST, p[4]) ? p[4] : null, null, 0, sanHerk(p[0], p[7]) ? p[7] : null, fin(p[8], 0, 900, 0), fin(p[9], 0.01, 1, 1)]; if (BLUEHT[p[0]] && Array.isArray(p[11]) && p[11].length === 2 && p[11].every(Number.isFinite)) return [p[0], +p[1], s2, v, Object.hasOwn(ABST, p[4]) ? p[4] : null, null, 0, sanHerk(p[0], p[7]) ? p[7] : null, 0, 1, v && Number.isFinite(p[10]) ? fin(p[10], 0, 366, 0) : null, [fin(p[11][0], 1, 366, 1), fin(p[11][1], 0, 1, 0)]]; if (v && Number.isFinite(p[10]) && SAMREIF[p[0]] != null) return [p[0], +p[1], s2, v, Object.hasOwn(ABST, p[4]) ? p[4] : null, null, 0, sanHerk(p[0], p[7]) ? p[7] : null, 0, 1, fin(p[10], 0, 366, 0)]; if (sanHerk(p[0], p[7])) return [p[0], +p[1], s2, v, Object.hasOwn(ABST, p[4]) ? p[4] : null, null, 0, p[7]]; if (Number.isFinite(p[5]) || (typeof p[4] === 'string' && Object.hasOwn(ABST, p[4]))) return [p[0], +p[1], s2, v, Object.hasOwn(ABST, p[4]) ? p[4] : null].concat(Number.isFinite(p[5]) ? [Math.round(fin(p[5], 2000, 2200, Y0)), Math.round(fin(p[6], 0, 2, 0))] : []); return v ? [p[0], +p[1], s2, v] : s2 != null ? [p[0], +p[1], s2] : [p[0], +p[1]]; }) : [], Array.isArray(c[3]) ? c[3].map((v) => (v == null ? null : fin(v, 1, 366, null))) : 0] : ['.', 0, [], 0])); }
    if (!o.rows && !o.cells) { o.nx = 4; o.nz = 3; o.cells = []; }
    return o;
  });
  if (!g.beds.length) { g.beds = d.beds; if (d.mass) g.mass = d.mass; }
  if (!(g.mass >= 2)) growGard(g); if (!(g.mass >= 3)) umbauF5(g); g.mass = MASS; sanLand(g, d);
  GARD = g; hofBreiter(); zugSetz(); if (amHaus()) schuppenAnsHaus();
};
const buildModel = () => {
  sanGard();
  BEDS.length = 0; cells.length = 0;
  GARD.beds.forEach((s, n) => {
    const sp = SOIL[s.type] || SOIL.boden;
    const nx = s.nx || s.rows[0].length, nz = s.nz || s.rows.length;
    const b = { id: s.id, title: s.name, name: s.name || 'Beet ' + s.id, x: s.x, z: s.z, h: s.h != null ? s.h : sp.h, y0: 0, hh: 0, type: s.type, wc: s.wc || sp.wc, n0: s.n0 || sp.n0, minr: s.minr || sp.minr, roof: !!s.roof, collar: !!s.collar, twigs: !!s.twigs, net: !!s.net, schutz: !!s.schutz, rank: s.rank || null, huelle: hRaum(s) || s.huelle || null, arm: s.arm || null, form: s.form || null, border: s.border || (REG.altboden && s.type === 'hoch' && !s.form ? 'ziegel' : null), n, nx, nz, w: nx * CELL, d: nz * CELL, cells: [], spec: s };
    b.y0 = terraceY(b.x, b.z); b.hh = b.h; b.h += b.y0; // y0: Boden unter dem Beet, hh: Höhe des Beetes, h: Oberkante der Erde in der Welt
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = j * nx + i, sv = s.cells && s.cells[q];
      const ch = sv ? sv[0] : (s.rows && s.rows[j] && s.rows[j][i]) || '.';
      const c = { b, i, j, ch, cut: [null, null, null], x: b.x + (i - (nx - 1) / 2) * CELL, z: b.z + ((nz - 1) / 2 - j) * CELL, k: cells.length, mulch: sv ? !!sv[1] : ch === '.' || ch === 'R', dh: 0, wc: b.wc, fn: 0, fr: 1, get h() { return this.b.h + this.dh; } };
      c.plan = sv ? unpackPlan(sv[2]) : defPlan(ch);
      if (sv && sv[3]) c.cut = sv[3];
      cells.push(c); b.cells.push(c);
    }
    formFelder(b); BEDS.push(b);
  });
  cells.forEach((c) => { c.nb = []; c.b.cells.forEach((o) => { const di = Math.abs(o.i - c.i), dj = Math.abs(o.j - c.j); if (o !== c && di <= 1 && dj <= 1) c.nb.push([o, di && dj ? 1.41 : 1]); }); });
  AREA = BEDS.reduce((s, b) => s + b.w * b.d, 0);
  planVer++;
};
// Felder zurück in den Datensatz schreiben (vor dem Speichern und vor Größenänderungen)
const packGarden = () => { BEDS.forEach((b) => { b.spec.nx = b.nx; b.spec.nz = b.nz; b.spec.cells = b.cells.map((c) => [c.ch, c.mulch ? 1 : 0, packPlan(c.plan), c.cut.some((v) => v != null) ? c.cut : 0]); delete b.spec.rows; }); return GARD; };
buildModel();
// Momentaufnahmen: Garten fest, Beete aus ihren Pflanzungen
const EVG = REG.momente || []; // Anlässe im Zeitstreifen: jede Region nennt ihre eigenen
const evCache = {};
const evOfBed = (b) => {
  const key = b.id + '|' + planVer; if (evCache[key]) return evCache[key];
  const seen = {}, out = [];
  b.cells.forEach((c) => c.plan.forEach((p) => {
    const id = p.k + p.a; if (seen[id]) return; seen[id] = 1; const nm = nmK(p.k);
    if (isPerennial(p.k)) { if (p.a <= 1) { out.push([PERBL[p.k] ? PERBL[p.k][0] : 118, nm + (PERBL[p.k] ? ' blüht' : 'blüte')]); out.push([(p.hw || [p.m])[0] + 8, nm + (PERBL[p.k] ? ': erster Schnitt' : 'ernte')]); } return; } // junge Pflanzen tragen erst nächstes Jahr
    out.push([p.a, nm + (SOWN[p.k] ? ' gesät' : VERB[p.k] ? ' gelegt' : ' gepflanzt')]);
    if (!NOHARV[p.k]) out.push([Math.min(endOf(p) - 2, (p.hw || [p.m])[0] + 6), nm + ' reif']);
    else out.push([Math.min(endOf(p) - 2, p.m), nm + ' blüht']);
  }));
  out.sort((x, y) => x[0] - y[0]);
  const thin = []; out.forEach((e) => { if (!thin.length || e[0] - thin[thin.length - 1][0] >= 11) thin.push(e); });
  let res = thin; if (thin.length > 7) { res = []; for (let q = 0; q < 7; q++) res.push(thin[Math.round(q * (thin.length - 1) / 6)]); }
  return (evCache[key] = res);
};
// Aufgaben aus den Pflanzungen ableiten
let taskCache = null;
const genTasks = () => {
  if (taskCache && taskCache.v === planVer) return taskCache.t;
  const out = [{ a: seas('eisVon'), e: seas('eisBis'), b: -1, t: 'Eisheiligen: ' + VLIES + ' für die Nacht bereitlegen' }, { a: 70, e: 100, b: -1, t: 'Komposthaufen umsetzen: lockert, bringt Luft, die Rotte geht schneller', act: 'turn', heap: 1 }].filter((t) => (t.heap ? GIBT.kompost : t.a > 0)), seen = {};
  const add = (t) => { const id = t.b + t.t + Math.round(t.a / 5); if (seen[id]) return; seen[id] = 1; out.push(t); };
  BEDS.forEach((b) => b.cells.forEach((c) => c.plan.forEach((p, pi) => {
    const nm = nmK(p.k), anc = { a: p.a, m: p.m, null: 0 };
    if (!isPerennial(p.k)) add({ a: p.a - 4, e: p.a + 3, b: b.n, c: p.k, t: nm + ' ' + (VERB[p.k] || (SOWN[p.k] ? 'säen' : 'pflanzen')) });
    (TT[p.k] || []).forEach(([a0, o0, a1, o1, t, x]) => add(Object.assign({ a: anc[a0] + o0, e: Math.min(endOf(p), anc[a1] + o1), b: b.n, c: p.k, t }, x || {})));
    if (!NOHARV[p.k]) { const [h0, h1] = p.hw || [p.m, p.e]; add({ a: h0, e: Math.min(h1, endOf(p)), b: b.n, c: p.k, h: 1, t: HARV[p.k] || nm + ' ernten' }); }
    if (p.hk === 'j' || p.hk === 'v') add({ a: p.a - 5, e: p.a - 1, b: -1, c: p.k, pre: 1, t: nm + (ANZ.wuerfel ? ' beim Nachbarn holen' : ' in der Gärtnerei holen') + (GEL.innen || ANZ.wuerfel ? '' : ' und ein paar Tage abhärten') });
    if (preOf(p) && p.a - PRE[p.k] >= 1) { // Vorkultur im Haus
      const s = p.a - PRE[p.k];
      add({ a: s - 3, e: s + 3, b: -1, c: p.k, pre: 1, t: p.k === 'P' ? 'Pflanzkartoffeln hell und kühl vorkeimen' : nm + ' ' + ANZ.auf + ' säen' });
      if (PIK[p.k]) add({ a: s + 14, e: s + 21, b: -1, c: p.k, pre: 1, t: nm + '-Sämlinge pikieren' });
      if (HARDEN[p.k] && !GEL.innen) add({ a: p.a - 8, e: p.a - 1, b: -1, c: p.k, pre: 1, t: nm + ' abhärten: tagsüber nach draußen' });
    }
    const nx = c.plan[pi + 1], e = endOf(p);
    if ((p.k === 'B' || p.k === 'P' || p.k === 'K' || p.k === 'Z') && e < seas('nachkulturBis') && (!nx || nx.a - e > 25)) add({ a: e - 4, e: e + 8, b: b.n, c: p.k, t: 'Nach ' + (p.k === 'B' ? 'den Bohnen' : p.k === 'P' ? 'den Kartoffeln' : p.k === 'Z' ? 'den Zwiebeln' : 'dem Kohlrabi') + ' ist Platz: Nachkultur oder Gründüngung säen' });
  })));
  taskCache = { v: planVer, t: out };
  return out;
};
