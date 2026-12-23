// Etappe F5 (docs/archiv/roadmap-bis-v0.45.md): Ligurien mit zwei Ebenen, Trockenwiese und Wildschwein; Japan mit Veranda statt Schuppen, Bach und Brücke; Schneedecke.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open, amZiel } = require('./helpers');
const ALT = require('./garten-v36.json'); // Startgarten und voll ausgebauter Garten aus v0.36, je Region
const { REGIONEN, GEMISCHT } = require('./pruefregionen');

// Grundriss prüfen: nichts überlappt oder ragt hinaus, nichts steht auf Mauer, Veranda oder im Bach, alles ist zu Fuß erreichbar
const PRUEFE = `(o) => {
  const G = o.GARD, B = [], out = [], L = G.lawn, tr = o.terrasse(), v = o.veranda(), T = { klein: [1.4, 1], mittel: [2, 1.4], gross: [2.6, 1.8] };
  o.BEDS.forEach((b) => B.push(['Beet ' + b.id, b.x, b.z, b.w / 2, b.d / 2])); G.trees.forEach((t, i) => B.push(['Baum ' + i, t.x, t.z, 0.2, 0.2]));
  B.push(['Kompost', G.heap.x, G.heap.z, 0.4, 0.4]); if (G.heap2) B.push(['Kompost 2', G.heap2.x, G.heap2.z, 0.4, 0.4]);
  if (G.pond) { const [w, d] = T[G.pond.size]; B.push(['Teich', G.pond.x, G.pond.z, w / 2, d / 2]); }
  B.forEach((a) => {
    if (tr && a[2] - a[4] < tr.zEdge && a[2] + a[4] > tr.zEdge) out.push(a[0] + ' liegt auf der Mauer');
    if (v && a[1] - a[3] < v.x1) out.push(a[0] + ' liegt auf der Veranda');
    if (o.GEL.bach && Math.abs(a[1] - o.bachX(a[2])) < 0.34 + a[3]) out.push(a[0] + ' liegt im Bach');
  });
  const [hw, hd] = o.shedHalb(); B.push(['Schuppen', G.shed.x, G.shed.z, hw, hd]);
  B.forEach((a, i) => {
    if (Math.abs(a[1]) + a[3] > L.w / 2 + 0.01 || Math.abs(a[2] + 0.2) + a[4] > L.d / 2 + 0.01) out.push(a[0] + ' ragt hinaus');
    B.slice(i + 1).forEach((b) => { if (Math.abs(a[1] - b[1]) < a[3] + b[3] - 0.01 && Math.abs(a[2] - b[2]) < a[4] + b[4] - 0.01) out.push(a[0] + ' / ' + b[0]); });
  });
  o.buildGrid(); const s = o.shedVorn(), von = o.nearestFree(s.x, s.z);
  o.BEDS.map((b) => ['Beet ' + b.id, b.x, b.z, Math.max(b.w, b.d) / 2 + 0.7]).concat(G.trees.map((t, i) => ['Baum ' + i, t.x, t.z, 0.9]), [['Kompost', G.heap.x, G.heap.z, 1.1], ['Schuppen', s.x, s.z, 0.6]], tr ? [['oben', 1.5, tr.z0 + 1.8, 0.5], ['unten', 0, 2, 0.8]] : [], v ? [['jenseits des Bachs', L.w / 2 - 1, -2.5, 0.8], ['Werkbankplatz', ...o.shedW(o.shedDim().w / 2 - 1.05, 0.3), 0.5]] : []).forEach(([n, x, z, m]) => {
    const q = o.nearestFree(x, z), p = o.astar(von, q), e = p && p[p.length - 1]; if (!p || Math.hypot(e[0] - x, e[1] - z) > m) out.push(n + ' ist nicht erreichbar'); });
  return out;
}`;
const kern = (G) => ({ beete: G.beds.map((b) => b.id + ':' + (b.name || '')), baeume: G.trees.map((t) => t.id + t.art), deko: (G.deko || []).map((d) => d.k).sort() });

// Wie auf dem Handy: der alte Garten liegt im Speicher und wird beim Start umgebaut (v0.40 blieb hier für Japan leer, weil der Schuppen keine Dachdeckung hatte)
for (const reg of ['lig', 'jp']) test('Gespeicherter Garten aus v0.36 lädt beim Start: ' + reg, async () => {
  const r = rechner({ region: reg }); await r.evaluate(() => window.__api.save());
  for (const n of ['std', 'voll']) {
    const k = await r.neuLaden((g) => { g.gard = JSON.parse(JSON.stringify(ALT[reg][n])); }).evaluate(() => window.__api.tx((o) => { window.__api.save(); return { kit: o.GARD.shed.kit, mass: o.GARD.mass, beete: o.GARD.beds.length }; }));
    expect(k.mass).toBe(3); expect(k.beete).toBe(ALT[reg][n].beds.length); expect(k.kit).toEqual(expect.objectContaining({ cover: reg === 'jp' ? 'kawara' : 'ziegel', wall: expect.any(String), roof: expect.any(String) }));
  }
});

for (const reg of ['lig', 'jp']) test('F5 Umbau ' + reg + ': Startgarten und Gärten aus v0.36 passen zum neuen Gelände, nichts geht verloren, danach bleibt alles stehen', async () => {
  const r = await rechner({ region: reg }).evaluate(new Function('A', 'return window.__api.tx((o) => { const f = ' + PRUEFE + `, k = (x) => JSON.parse(JSON.stringify(x)), out = { neu: f(o), mass: o.GARD.mass };
    ['std', 'voll'].forEach((n) => { const a = k(o.gardSet(A[n])), x = f(o), l = o.BEDS.map((b) => [b.id, b.nx, b.nz, b.type]), t = o.SIM.tank.length, b = k(o.gardSet(a)); out[n] = { x, a, l, t, gleich: JSON.stringify(a) === JSON.stringify(b) }; }); return out; });`), ALT[reg]);
  expect(r.neu).toEqual([]); expect(r.mass).toBe(3);
  for (const n of ['std', 'voll']) {
    expect(r[n].x, n).toEqual([]); expect(r[n].gleich, n).toBe(true); expect(kern(r[n].a)).toEqual(kern(ALT[reg][n]));
    // Ausbauten bleiben; seit F6 (Strom) gibt es in beiden Regionen keine Module, und in Ligurien wird die Pumpe zum Tropfschlauch mit Gefälle
    const ups = Object.assign({}, ALT[reg][n].ups); if (reg === 'lig' && (ups.pump || ups.sprinkler)) { delete ups.pump; delete ups.sprinkler; ups.gefaelle = true; }
    if (reg === 'lig' && ALT[reg][n].shed.kit.solar && ALT[reg][n].power && ALT[reg][n].power.on && ALT[reg][n].power.on.drip) ups.gefaelle = true;
    expect(r[n].a.ups || {}).toEqual(ups); expect(r[n].a.shed.kit.solar).toBe(0);
  }
  expect(r.voll.l.find((b) => b[0] === 'IV')).toEqual(['IV', 6, 3, 'boden']);
});

test('F5 Ligurien: auf der oberen Terrasse trocknet ein Beet schneller, ist in Frostnächten milder, und Überschuss sickert nach unten', async () => {
  const r = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => {
    const tr = o.terrasse(), g = JSON.parse(JSON.stringify(o.GARD)), b0 = JSON.parse(JSON.stringify(g.beds[0]));
    const mit = (beete) => { o.gardSet(Object.assign({}, g, { trees: [], beds: beete.map(([id, x, z]) => Object.assign({}, b0, { id, x, z })) })); o.runSim(); return o.BEDS.map((b) => ({ id: b.id, y: b.y0, warm: o.mauerWarm(b), zu: o.sickerZiel(b).map((q) => q.id), W: b.cells.reduce((s, c) => { let t = 0; for (let d = 100; d < 250; d++) t += c.ws[d]; return s + t; }, 0) })); };
    const beide = mit([['I', 3.2, tr.zEdge - 0.9], ['II', 3.2, tr.zEdge + 1.2]]), allein = mit([['II', 3.2, tr.zEdge + 1.2]]), fern = mit([['II', 3.2, tr.zEdge + 3.6]]);
    return { ty: tr.ty, beide, allein, fern, kante: o.gelBeet(3.2, tr.zEdge, 0.9, 0.5), regen: o.WX.rain.reduce((s, v) => s + v, 0) }; }));
  const [oben, unten] = r.beide;
  expect(oben.y).toBeCloseTo(r.ty, 3); expect(unten.y).toBe(0); expect(oben.warm).toBeGreaterThan(unten.warm); expect(r.fern[0].warm).toBe(0);
  expect(oben.zu).toEqual(['II']); expect(unten.zu).toEqual([]);
  expect(oben.W).toBeLessThan(r.fern[0].W); expect(unten.W).toBeGreaterThanOrEqual(r.allein[0].W);
});

test('F5 Wildschwein: kommt in Ligurien, wühlt Beete um; Zaun hält es ab, ein Hund oft', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const out = { tage: 0, gewuehlt: 0, hund: 0, zaun: 0 }, st = window.__st, y0 = st.year, hund = o.GARD.dog;
    for (let y = 0; y < 14; y++) { st.year = y0 + y; o.WX._boar = null; out.tage += o.boarDays().length; delete o.GARD.dog; delete o.GARD.zaun; const v = o.boarVisits(); out.gewuehlt += v.filter((e) => e.dig.length).length;
      o.GARD.dog = { n: 'Bello' }; out.hund += o.boarVisits().filter((e) => e.ab === 'hund').length; o.GARD.zaun = { y: y0 - 1, d: 1 }; const z = o.boarVisits(); out.zaun += z.filter((e) => e.ab === 'zaun' && !e.dig.length).length; }
    st.year = y0; o.WX._boar = null; o.GARD.dog = hund; delete o.GARD.zaun; return out; }));
  const l = await lies('lig'); // Süddeutschland und Japan haben eigene Gäste (etappe-v.spec.js)
  expect(l.tage).toBeGreaterThan(5); expect(l.gewuehlt).toBeGreaterThan(3);
  expect(l.hund).toBeGreaterThan(0); expect(l.hund).toBeLessThan(l.tage); expect(l.zaun).toBe(l.tage);
  const d = await rechner({ region: 'lig' }).evaluate(() => { const A = window.__api; A.cmd('zaun', true); const an = A.tx((o) => !!o.GARD.zaun); A.cmd('zaun', false); return { an, aus: A.tx((o) => !!o.GARD.zaun) }; });
  expect(d.an).toBe(true); expect(d.aus).toBe(false);
  const e = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => { const y = () => { o.runSim(); return o.cells.reduce((s, c) => s + (c.yf || []).reduce((a, v) => a + v, 0), 0); }; delete o.GARD.dog; o.WX._boar = [{ on: 1, d: 150, pick: 0.4, hund: 1 }]; const ohne = y(); o.GARD.zaun = { y: 2000, d: 1 }; return [ohne, y()]; }));
  expect(e[0]).toBeLessThan(e[1]); // ohne Zaun kostet ein Besuch Ertrag
});

test('F5 Trockenwiese: Ligurien hat Kräuter statt Rasen und mäht erst nach der Blüte; die anderen Regionen behalten Rasen', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => { let n = 0, da = 0; for (let x = -6; x < 6; x += 0.31) for (let z = -4; z < 4; z += 0.29) { n++; if (o.wieseOk(x, z, ((n * 7919) % 101) / 101)) da++; } return { k: o.kraut(), wiese: o.hasLawn(), anteil: da / n, rasen: o.regCan('lawn') }; }));
  const [l, s] = await Promise.all(['lig', 'sued'].map(lies));
  expect(l).toMatchObject({ k: true, wiese: true, rasen: false }); expect(l.anteil).toBeGreaterThan(0.25); expect(l.anteil).toBeLessThan(0.75);
  expect(s).toMatchObject({ k: false, wiese: true, rasen: true }); expect(s.anteil).toBe(1);
});

test('F5 Veranda: ersetzt in Japan den Schuppen, sitzt fest am Haus, sammelt Regen vom Hausdach und lässt sich in jeder Form bauen', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const A = window.__api, feh = [], x0 = o.GARD.shed.x, dach = [], len = [];
    ['klein', 'mittel', 'gross'].forEach((size) => ['kawara', 'holz', 'well', 'trapez'].forEach((cover) => ['einfach', 'doppel'].forEach((door) => ['kein', 'klein', 'gross'].forEach((win) => {
      const G = new THREE.Group(), q = o.shedBuild(G, Object.assign({}, o.kitOf(), { size, cover, door, win, solar: 2 })), b = new THREE.Box3().setFromObject(G);
      if (b.min.y < -0.2 || b.max.y > 3.2 || G.userData.solar.length !== 2 || !(q.top > q.H)) feh.push([size, cover, door, win, b.min.y, b.max.y].join()); o.teileWeg(G); }))));
    ['klein', 'gross'].forEach((size) => { A.cmd('shedKit', Object.assign({}, o.kitOf(), { size })); const v = o.veranda(); len.push(v.len); dach.push(o.shedDim().area); if (Math.abs(o.GARD.shed.z - (v.z0 + v.z1) / 2) > 0.01 || v.z0 < -0.2 - o.GARD.lawn.d / 2 + 1.2) feh.push('Lage ' + size); });
    A.cmd('shedKit', Object.assign({}, o.kitOf(), { stil: 'naya' })); A.cmd('shedMove', { x: 2, z: 2 });
    return { feh, len, dach, stil: o.stilOf(o.kitOf()), x0, x: o.GARD.shed.x, bank: o.terraceY(...o.shedW(1, 0.2)) }; }));
  expect(r.feh).toEqual([]); expect(r.len[0]).toBe(4); expect(r.len[1]).toBeGreaterThan(6); expect(r.dach[1]).toBeGreaterThan(r.dach[0]);
  expect(r.stil).toBe('engawa'); expect(r.x).toBe(r.x0); expect(r.bank).toBeCloseTo(0.32, 3);
});

test('F5 Bach: am Ufer dahinter ist Platz für Beete und Bäume; ein größeres Grundstück wächst dort, der Bach bleibt an seiner Stelle', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const L = o.GARD.lawn, m = o.bachMitte(), frei = (x) => o.gelBeet(x, -0.3, 0.6, 0.45), haus = -L.w / 2, d0 = m - haus, b0 = o.GARD.beds[0].x - haus, u0 = L.w / 2 - m;
    const a = { diesseits: frei(m - 2), bach: frei(m), jenseits: frei(m + 2.2), breit: u0 - o.BACHZ }; o.GARD.land.w = L.w + 2; for (let i = 0; i < 4; i++) o.ACT.lawn({ dataset: { id: 'w', dl: 1 } });
    const h1 = -o.GARD.lawn.w / 2; return Object.assign(a, { dw: o.GARD.lawn.w + 2 * haus, d0, d1: o.bachMitte() - h1, b0, b1: o.GARD.beds[0].x - h1, u: o.GARD.lawn.w / 2 - o.bachMitte() - u0 }); }));
  expect(r).toMatchObject({ diesseits: true, bach: false, jenseits: true }); expect(r.breit).toBeGreaterThan(3);
  expect(r.dw).toBe(2); expect(r.d1).toBeCloseTo(r.d0, 5); expect(r.b1).toBeCloseTo(r.b0, 5); expect(r.u).toBeCloseTo(2, 5);
});

test('F5 Japan im Browser: Figur steigt auf die Veranda, Menü und Baukasten passen, Schnee deckt Dach und Beete zu', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'jp', st: {}, unlocks: { allFree: false, items: {} } })));
  const errors = await open(page);
  await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.tx((o) => { const [x, z] = o.shedW(0.6, 0.3); o.FIG.x = 0; o.FIG.z = 1.3; o.figDo({ x, z }, 'kneel', ''); }); });
  await amZiel(page, () => window.__api.tx((o) => o.chr.position.y > 0.28), null, 20000);
  await page.evaluate(() => window.__api.open('shedKit')); const txt = await page.evaluate(() => document.querySelector('#dlg').innerText);
  expect(txt).toContain('Veranda gestalten'); expect(txt).toContain('Länge'); expect(txt).not.toContain('Bauart'); await page.keyboard.press('Escape');
  const setze = (d) => page.evaluate((d) => window.__api.tx((o) => { for (let q = d - 6; q <= d; q++) { o.WX.tmax[q] = d < 60 ? -2 : 25; o.WX.rain[q] = d < 60 ? 8 : 0; } window.__st.day = d; }), d);
  const lies = () => page.evaluate(() => window.__api.tx((o) => [o.wxNow.cover > 0.9, o.schneeG.visible && o.schneeG.children.length >= 4, o.shedBody.children.filter((m) => m.userData.schnee && m.visible).length].join()));
  await setze(30); await expect.poll(lies, { timeout: 15000 }).toBe('true,true,1');
  await setze(180); await expect.poll(lies, { timeout: 15000 }).toBe('false,false,0'); expect(errors).toEqual([]);
});

for (const reg of REGIONEN.concat(GEMISCHT)) test('F6 Startgärten würfeln ' + reg + ': jeder Grundriss passt zu den Regeln der Region, nichts überlappt, alles ist erreichbar', async () => {
  const r = await rechner({ region: reg }).evaluate(new Function('return window.__api.tx((o) => { const f = ' + PRUEFE + `, k = JSON.stringify, S = o.REG.start, out = [], n = new Set(); let fehl = 0;
    if (k(o.wuerfeln(7)) !== k(o.wuerfeln(7))) out.push('gleiche Zahl, anderer Garten');
    for (let i = 0; i < 40; i++) { const g = o.wuerfeln(i * 31 + 5); if (!g) { fehl++; continue; } n.add(k(g.beds.map((b) => [b.x, b.z]))); const in2 = (v, s) => v >= s[0] && v <= s[1];
      if (!in2(g.lawn.w, S.w) || !in2(g.lawn.d, S.d) || !in2(g.beds.length, S.beete) || !in2(g.trees.length, S.baeume)) out.push('Spanne ' + i);
      o.gardSet(g); window.__E('LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d'); o.placeProps(); f(o).forEach((x) => out.push(i + ': ' + x)); if (o.BEDS.some((b) => o.GARD.trees.some((t) => t.z > b.z && Math.abs(t.x - b.x) < b.w / 2 + 1))) out.push(i + ': Baum südlich vor einem Beet'); if (o.BEDS.some((b) => !o.gelBeet(b.x, b.z, b.w / 2, b.d / 2))) out.push(i + ': Beet am falschen Platz'); }
    return { out, fehl, n: n.size }; });`));
  expect(r.out).toEqual([]); expect(r.fehl).toBe(0); expect(r.n).toBeGreaterThan(35);
});
