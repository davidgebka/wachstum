// ---------- Garten und Beete ----------
// Der Garten ist ein Datensatz (GARD): Rasenfläche, Standort, Obstbäume, Schuppen, Kompost und Beete mit ihren Feldern.
// Daraus entstehen BEDS und cells; Bearbeiten ändert GARD und baut neu.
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
  lawn: { w: 9.6, d: 6 }, loc: REG.loc0,
  trees: [Object.assign(tree0(), { x: 3, z: -1.7 }), plum0()], shed: { x: 2.1, z: 0.35 }, heap: { x: -4.05, z: 2.05 }, heap2: { x: -2.4, z: 2.05 },
  paths: [[-3.1, -0.225, 0.5, 3.15], [-1.725, -1.55, 3.25, 0.5], [0.725, 1.1, 8.15, 0.5], [0.7, -0.225, 3.4, 0.5, 58.9]],
  beds: [
    { id: 'I', name: 'Gemüsebeet West', x: -4.05, z: -0.8, type: 'boden', h: 0.15, rows: ['SSMS', 'SMSS', 'ZCZC', 'CZCZ', 'BBBB', 'BBBB', 'KKKK'].concat(ROWS[0].split('').map((_, i) => ROWS.map((r) => r[i]).join(''))) },
    { id: 'II', name: 'Erdbeeren & Lauch', x: -2.35, z: -2.45, type: 'boden', h: 0.15, wc: 55, n0: 7, minr: 0.07, rows: ['RRRRRR', 'LLLLLL', 'RMRRMR', 'RRRRRR'] },
    { id: 'III', name: 'Kartoffeln & Kürbis', x: -0.05, z: -2.45, type: 'boden', h: 0.1, wc: 60, n0: 8, minr: 0.06, rows: ['...MPPPP', '.Q..PPPP', '....PPPP', '..M.PPPP'] }
  ],
  deko: [
    { id: 'dk_sued1', k: 'holzbank', x: 3.3, z: 1.85, r: 0 }
  ]
});
const G0 = () => (REG.g0 ? REG.g0(G00) : G00());
const HOT = window.claude?.hot?.data || {};
let GARD = HOT.gard ? JSON.parse(JSON.stringify(HOT.gard)) : G0();
const BEDS = [], cells = [];
let AREA = 0, planVer = 0;
const nmK = (k) => (CROP[k] ? CROP[k].n.split(' ‚')[0] : NM2[k] || k);
// geladene oder importierte Daten prüfen: nur erwartete Formen, Namen ohne Markup
const cleanTxt = (v, n) => String(v == null ? '' : v).replace(/[<>"'`]/g, '').slice(0, n);
const fin = (v, a, b, def) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : def);
const sanGard = () => {
  const g = GARD && typeof GARD === 'object' ? GARD : G0(), d = G0();
  g.name = g.name != null ? cleanTxt(g.name, 40) : (typeof REG !== 'undefined' && REG.gardenName ? REG.gardenName : undefined);
  g.loc = typeof g.loc === 'string' && /^[a-z]{2,12}$/.test(g.loc) ? g.loc : REG.loc0 || 'ulm';
  g.lawn = { w: fin(g.lawn && g.lawn.w, 3, 20, d.lawn.w), d: fin(g.lawn && g.lawn.d, 3, 20, d.lawn.d) };
  const kit0 = g.shed && g.shed.kit;
  ['shed', 'heap'].forEach((k) => { const o = g[k] || d[k]; g[k] = { x: fin(o.x, -10, 10, d[k].x), z: fin(o.z, -10, 10, d[k].z) }; });
  if (kit0) g.shed.kit = sanKit(kit0);
  { const u = sanUps(g.ups); if (Object.keys(u).length) g.ups = u; else delete g.ups; g.build = sanBuild(g.build); if (!g.build) delete g.build; } if (g.hose !== 'tonne' || !(g.ups && g.ups.hahn)) delete g.hose;
  if (g.heap2 && typeof g.heap2 === 'object') g.heap2 = { x: fin(g.heap2.x, -10, 10, d.heap2.x), z: fin(g.heap2.z, -10, 10, d.heap2.z) }; else delete g.heap2; // zweite Kompostkiste
  sanTrees(g);
  g.pile = !!g.pile;
  if (g.feeder) g.feeder = true; else delete g.feeder;
  if (g.tank2) g.tank2 = true; else delete g.tank2; // Futterhaus
  if (g.crack) g.crack = Math.round(fin(g.crack, 2000, 2200, 0)) || undefined; else delete g.crack; // Regentonne im Frost gerissen (Jahr)
  // Haustiere (16-haustiere.js, 67-hund.js, 67-haustiere.js), Buddelecke, Vogelscheuche (85c-vogelscheuche.js): Ort, Jahr und Tag des Aufstellens oder Umsetzens, Kleidung
  // Haustiere: GARD.pets; ein alter Stand mit GARD.dog bringt seinen Hund als erstes Tier mit, „kein Hund“ (false) wird zur leeren Liste
  sanPetsGard(g);
  // Teich (42-teich.js): Lage, Größe, Art und seit wann
  { const p = g.pond; g.pond = p && typeof p === 'object' ? { x: fin(p.x, -10, 10, 0), z: fin(p.z, -10, 10, 0), size: ['klein', 'mittel', 'gross'].includes(p.size) ? p.size : 'mittel', kind: p.kind === 'fisch' ? 'fisch' : 'natur', y: Math.round(fin(p.y, 2000, 2200, 2026)), d: Math.round(fin(p.d, 1, 366, 1)), ky: Math.round(fin(p.ky, 2000, 2200, fin(p.y, 2000, 2200, 2026))), kd: Math.round(fin(p.kd, 1, 366, fin(p.d, 1, 366, 1))), fountain: !!p.fountain } : null; }
  { const seen = {}; g.hedges = (Array.isArray(g.hedges) ? g.hedges : []).filter((H) => H && ['N', 'W', 'O', 'S'].includes(H.s) && !seen[H.s] && (seen[H.s] = 1)).map((H) => ({ s: H.s, k: ['wild', 'hainbuche', 'liguster'].includes(H.k) ? H.k : 'wild', y: Math.round(fin(H.y, 2000, 2200, 2026)), d: Math.round(fin(H.d, 1, 366, 1)) })); if (!g.hedges.length) delete g.hedges; }
  if (g.power) g.power = sanPower(g.power);
  g.bath = g.bath && typeof g.bath === 'object' ? { x: fin(g.bath.x, -10, 10, 0), z: fin(g.bath.z, -10, 10, 0) } : null;
  g.dogCorner = g.dog && g.dogCorner && typeof g.dogCorner === 'object' ? { x: fin(g.dogCorner.x, -10, 10, 0), z: fin(g.dogCorner.z, -10, 10, 0) } : null;
  g.scare = g.scare && typeof g.scare === 'object' ? { x: fin(g.scare.x, -10, 10, 0), z: fin(g.scare.z, -10, 10, 0), y: Math.round(fin(g.scare.y, 2000, 2200, 2026)), d: Math.round(fin(g.scare.d, 1, 366, 100)), hat: Math.round(fin(g.scare.hat, 0, 3, 0)), coat: Math.round(fin(g.scare.coat, 0, 3, 0)) } : null;
  if (g.made && g.made.scare) g.made = { scare: true }; else delete g.made; // an der Werkbank gebaut, noch nicht aufgestellt
  if (g.nest) g.nest = Math.round(fin(g.nest, 2000, 2200, 0)) || undefined; else delete g.nest; // Nistkasten: ab diesem Jahr wohnen Meisen darin
  if (g.paths) g.paths = Array.isArray(g.paths) ? g.paths.slice(0, 8).filter((q) => Array.isArray(q) && (q.length === 4 || q.length === 5)).map((q) => q.map((v, i) => fin(v, i === 4 ? -180 : -20, i === 4 ? 180 : 20, 0))) : undefined;
  const seen = {};
  g.beds = (Array.isArray(g.beds) ? g.beds : d.beds).slice(0, 12).filter((b) => b && typeof b === 'object').map((b, n) => {
    let id = typeof b.id === 'string' && /^[A-Za-z0-9]{1,5}$/.test(b.id) ? b.id : ROMAN[n];
    if (seen[id]) id = ROMAN.find((r) => !seen[r]); seen[id] = 1;
    const o = { id, name: cleanTxt(b.name, 30) || 'Beet', x: fin(b.x, -10, 10, 0), z: fin(b.z, -10, 10, 0), type: SOIL[b.type] ? b.type : 'boden', h: fin(b.h, 0.05, 0.9, 0.15) };
    ['wc', 'n0', 'minr'].forEach((k) => { if (b[k] != null) o[k] = fin(b[k], 0.01, 100, undefined); });
    if (b.roof) o.roof = true; if (b.collar) o.collar = true; if (b.twigs) o.twigs = true; if (b.net) o.net = true;
    if (Array.isArray(b.rows) && b.rows.length && b.rows.every((r) => typeof r === 'string' && r.length)) o.rows = b.rows.slice(0, 24).map((r) => r.slice(0, 24));
    if (Array.isArray(b.cells)) { o.nx = Math.round(fin(b.nx, 1, 24, 4)); o.nz = Math.round(fin(b.nz, 1, 24, 4)); o.cells = b.cells.slice(0, o.nx * o.nz).map((c) => (Array.isArray(c) ? [typeof c[0] === 'string' ? c[0].slice(0, 1) : '.', c[1] ? 1 : 0, Array.isArray(c[2]) ? c[2].filter((p) => Array.isArray(p) && CROP[p[0]] && Number.isFinite(+p[1])).map((p) => { const s2 = p[2] != null && Number.isFinite(+p[2]) ? +p[2] : null, v = varOf(p[0], p[3]) ? p[3] : null; return v ? [p[0], +p[1], s2, v] : s2 != null ? [p[0], +p[1], s2] : [p[0], +p[1]]; }) : [], Array.isArray(c[3]) ? c[3].map((v) => (v == null ? null : fin(v, 1, 366, null))) : 0] : ['.', 0, [], 0])); }
    if (!o.rows && !o.cells) { o.nx = 4; o.nz = 3; o.cells = []; }
    return o;
  });
  if (!g.beds.length) g.beds = d.beds;
  GARD = g;
};
const buildModel = () => {
  sanGard();
  BEDS.length = 0; cells.length = 0;
  GARD.beds.forEach((s, n) => {
    const sp = SOIL[s.type] || SOIL.boden;
    const nx = s.nx || s.rows[0].length, nz = s.nz || s.rows.length;
    const b = { id: s.id, title: s.name, name: 'Beet ' + s.id + ' · ' + s.name, x: s.x, z: s.z, h: s.h != null ? s.h : sp.h, type: s.type, wc: s.wc || sp.wc, n0: s.n0 || sp.n0, minr: s.minr || sp.minr, roof: !!s.roof, collar: !!s.collar, twigs: !!s.twigs, net: !!s.net, n, nx, nz, w: nx * CELL, d: nz * CELL, cells: [], spec: s };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = j * nx + i, sv = s.cells && s.cells[q];
      const ch = sv ? sv[0] : (s.rows && s.rows[j] && s.rows[j][i]) || '.';
      const c = { b, i, j, ch, cut: [null, null, null], x: b.x + (i - (nx - 1) / 2) * CELL, z: b.z + ((nz - 1) / 2 - j) * CELL, k: cells.length, mulch: sv ? !!sv[1] : ch === '.' || ch === 'R' };
      c.plan = sv ? unpackPlan(sv[2]) : defPlan(ch);
      if (sv && sv[3]) c.cut = sv[3];
      cells.push(c); b.cells.push(c);
    }
    BEDS.push(b);
  });
  cells.forEach((c) => { c.nb = []; c.b.cells.forEach((o) => { const di = Math.abs(o.i - c.i), dj = Math.abs(o.j - c.j); if (o !== c && di <= 1 && dj <= 1) c.nb.push([o, di && dj ? 1.41 : 1]); }); });
  AREA = BEDS.reduce((s, b) => s + b.w * b.d, 0);
  planVer++;
};
// Felder zurück in den Datensatz schreiben (vor dem Speichern und vor Größenänderungen)
const packGarden = () => { BEDS.forEach((b) => { b.spec.nx = b.nx; b.spec.nz = b.nz; b.spec.cells = b.cells.map((c) => [c.ch, c.mulch ? 1 : 0, packPlan(c.plan), c.cut.some((v) => v != null) ? c.cut : 0]); delete b.spec.rows; }); return GARD; };
buildModel();
// Momentaufnahmen: Garten fest, Beete aus ihren Pflanzungen
const EVG = [[105, 'Aussaat im Freien'], [136, 'Eisheiligen vorbei'], [172, 'Sommeranfang'], [210, 'Haupternte'], [252, 'Kürbisse reifen'], [300, 'Nachkulturen']];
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
  const out = [{ a: 128, e: 135, b: -1, t: 'Eisheiligen: Vlies für die Nacht bereitlegen' }, { a: 70, e: 100, b: -1, t: 'Komposthaufen umsetzen: lockert, bringt Luft, die Rotte geht schneller', act: 'turn', heap: 1 }], seen = {};
  const add = (t) => { const id = t.b + t.t + Math.round(t.a / 5); if (seen[id]) return; seen[id] = 1; out.push(t); };
  BEDS.forEach((b) => b.cells.forEach((c) => c.plan.forEach((p, pi) => {
    const nm = nmK(p.k), anc = { a: p.a, m: p.m, null: 0 };
    if (!isPerennial(p.k)) add({ a: p.a - 4, e: p.a + 3, b: b.n, c: p.k, t: nm + ' ' + (VERB[p.k] || (SOWN[p.k] ? 'säen' : 'pflanzen')) });
    (TT[p.k] || []).forEach(([a0, o0, a1, o1, t, x]) => add(Object.assign({ a: anc[a0] + o0, e: Math.min(endOf(p), anc[a1] + o1), b: b.n, c: p.k, t }, x || {})));
    if (!NOHARV[p.k]) { const [h0, h1] = p.hw || [p.m, p.e]; add({ a: h0, e: Math.min(h1, endOf(p)), b: b.n, c: p.k, h: 1, t: HARV[p.k] || nm + ' ernten' }); }
    if (PRE[p.k] && !isPerennial(p.k) && p.a - PRE[p.k] >= 1) { // Vorkultur im Haus
      const s = p.a - PRE[p.k];
      add({ a: s - 3, e: s + 3, b: -1, c: p.k, pre: 1, t: p.k === 'P' ? 'Pflanzkartoffeln hell und kühl vorkeimen' : nm + ' auf der Fensterbank säen' });
      if (PIK[p.k]) add({ a: s + 14, e: s + 21, b: -1, c: p.k, pre: 1, t: nm + '-Sämlinge pikieren' });
      if (HARDEN[p.k]) add({ a: p.a - 8, e: p.a - 1, b: -1, c: p.k, pre: 1, t: nm + ' abhärten: tagsüber nach draußen' });
    }
    const nx = c.plan[pi + 1], e = endOf(p);
    if ((p.k === 'B' || p.k === 'P' || p.k === 'K' || p.k === 'Z') && e < 245 && (!nx || nx.a - e > 25)) add({ a: e - 4, e: e + 8, b: b.n, c: p.k, t: 'Nach ' + (p.k === 'B' ? 'den Buschbohnen' : p.k === 'P' ? 'den Kartoffeln' : p.k === 'Z' ? 'den Zwiebeln' : 'dem Kohlrabi') + ' ist Platz: Nachkultur oder Gründüngung säen' });
  })));
  taskCache = { v: planVer, t: out };
  return out;
};
