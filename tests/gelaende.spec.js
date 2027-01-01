// Grundstück: Maßstab, Startgärten, Terrassen, Bach, neues Land, Wiese
const { test, expect } = require('@playwright/test');
const { open, inRegion, gaertnern, reiter, amZiel } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, GEMISCHT, jeRegion } = require('./pruefregionen');
const ALT = require('./garten-v36.json'); // Startgarten und voll ausgebauter Garten aus v0.36, je Region

// Überlappungen im Grundriss: Beete, Bäume, Schuppen, Kompost, Teich und Möbel (Möbel auf der Terrasse zählen nur untereinander)
const PRUEFE = `(o) => {
  const G = o.GARD, [sw, sd] = o.shedHalb(), B = [];
  o.BEDS.forEach((b) => B.push(['Beet ' + b.id, b.x, b.z, b.w / 2, b.d / 2]));
  G.trees.forEach((t, i) => B.push(['Baum ' + i, t.x, t.z, 0.2, 0.2]));
  B.push(['Schuppen', G.shed.x, G.shed.z, sw, sd], ['Kompost', G.heap.x, G.heap.z, 0.4, 0.4]);
  if (G.heap2) B.push(['Kompost 2', G.heap2.x, G.heap2.z, 0.4, 0.4]);
  if (G.pond) { const [w, d] = { klein: [1.4, 1], mittel: [2, 1.4], gross: [2.6, 1.8] }[G.pond.size]; B.push(['Teich', G.pond.x, G.pond.z, w / 2, d / 2]); }
  const out = [], L = G.lawn;
  B.forEach((a, i) => {
    if (Math.abs(a[1]) + a[3] > L.w / 2 + 0.01 || Math.abs(a[2] + 0.2) + a[4] > L.d / 2 + 0.01) out.push(a[0] + ' ragt hinaus');
    B.slice(i + 1).forEach((b) => { if (Math.abs(a[1] - b[1]) < a[3] + b[3] - 0.01 && Math.abs(a[2] - b[2]) < a[4] + b[4] - 0.01) out.push(a[0] + ' / ' + b[0]); });
  });
  return out;
}`;
// Grundriss prüfen: nichts überlappt oder ragt hinaus, nichts steht auf Mauer, Veranda oder im Bach, alles ist zu Fuß erreichbar
const GRUNDRISS = `(o) => {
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
  o.BEDS.map((b) => ['Beet ' + b.id, b.x, b.z, Math.max(b.w, b.d) / 2 + 0.7]).concat(G.trees.map((t, i) => ['Baum ' + i, t.x, t.z, 0.9]), [['Kompost', G.heap.x, G.heap.z, 1.1], ['Schuppen', s.x, s.z, 0.6]], tr ? [['oben', 1.5, tr.z0 + 1.8, 0.5], ['unten', 0, 2, 0.8]] : [], v ? [['Werkbankplatz', ...o.shedW(o.shedDim().w / 2 - 1.05, 0.3), 0.5]] : []).forEach(([n, x, z, m]) => {
    const q = o.nearestFree(x, z), p = o.astar(von, q), e = p && p[p.length - 1]; if (!p || Math.hypot(e[0] - x, e[1] - z) > m) out.push(n + ' ist nicht erreichbar'); });
  return out;
}`;
const kern = (G) => ({ beete: G.beds.map((b) => b.id + ':' + (b.name || '')), baeume: G.trees.map((t) => t.id + t.art), deko: (G.deko || []).map((d) => d.k).sort() });

test('Ligurien hat keinen Rasen, sondern eine Trockenwiese (F5): kein Mäher, nirgends „Rasen mähen“', async ({ page }) => {
  await inRegion(page, 'lig');
  const errors = await open(page);
  await gaertnern(page, 182); await page.waitForTimeout(2000);
  const r = await page.evaluate(() => window.__api.tx((o) => { o.st.speed = 1; const a = o.startMow(); o.st.speed = 0; o.FIG.mow = null; return { rasen: o.regCan('lawn'), kraut: o.kraut(), wiese: !!o.MEAD.mesh, start: a !== false }; }));
  expect(r).toEqual({ rasen: false, kraut: true, wiese: true, start: true });
  // gemähte Kräuter lassen sich wie Grasschnitt verwenden; auch dieser Dialog spricht nicht von Rasen
  await expect(page.locator('#dlg')).toBeVisible(); expect(await page.locator('#dlg').innerText()).not.toMatch(/Rasen/); await page.keyboard.press('Escape'); await expect(page.locator('#dlg')).toBeHidden();
  await expect(page.locator('.czCard.mow', { hasText: 'Rasen' })).toHaveCount(0);
  await reiter(page, 'garten'); await page.click('#secPlant [data-act=bauen]');
  await expect(page.locator('#secPlant .tourPick button').first()).toBeVisible();
  await expect(page.locator('#secPlant', { hasText: 'Rasen mähen' })).toHaveCount(0);
  await page.evaluate(() => window.__api.save()); // Speichern geht auch ohne Wiese
  expect(errors).toEqual([]);
});

test('Echter Maßstab: Figur etwa 1,70 m, Schuppen und Krähe in echten Größen', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => ({ fig: o.CHRH * 210 / 240, S: o.SHEDSIZE.mittel, kraehe: o.BIRD.hashibuto.w, amsel: o.BIRD.amsel.w })));
  expect(r.fig).toBeGreaterThan(1.62); expect(r.fig).toBeLessThan(1.78);
  expect(r.S.w).toBeGreaterThan(2.5); expect(r.S.h).toBeGreaterThan(1.9);
  expect(r.kraehe).toBeLessThan(0.5); expect(r.amsel).toBeLessThan(0.3);
});

for (const reg of REGIONEN) {
  test('Startgarten ' + reg + ': größer, nichts überlappt', async () => {
    const r = await rechner({ region: reg }).evaluate(new Function('return window.__api.tx((o) => { if (o.REG === o.REGIONS.sued) { delete window.__testGarten; o.gardSet({ mass: 0, beds: [] }); } return { lawn: o.GARD.lawn, mass: o.GARD.mass, x: (' + PRUEFE + ')(o) }; });'));
    expect(r.x).toEqual([]); expect(r.mass).toBe(3); expect(r.lawn.w).toBeGreaterThanOrEqual(13); expect(r.lawn.d).toBeGreaterThanOrEqual(8);
  });
}

test('Alter Garten wächst einmal mit: Beete bleiben gleich groß, nichts überlappt, danach bleibt er stehen', async () => {
  const r = await rechner().evaluate(new Function(`return window.__api.tx((o) => {
    const alt = JSON.parse(JSON.stringify(window.__testGarten));
    alt.pond = { x: -1.2, z: 1.7, size: 'mittel', kind: 'natur', y: 2026, d: 100, ky: 2026, kd: 100 }; alt.deko = [{ id: 'b', k: 'holzbank', x: 3.15, z: 1.85, r: 0 }];
    const f = ${PRUEFE}, a = JSON.parse(JSON.stringify(o.gardSet(alt))), x = f(o), n = o.BEDS.map((b) => [b.id, b.nx, b.nz]), b = JSON.parse(JSON.stringify(o.gardSet(a)));
    const zahl = (B) => (B.rows ? [B.id, B.rows[0].length, B.rows.length] : [B.id, B.nx, B.nz]);
    return { x, lawn: a.lawn, mass: a.mass, alt: alt.beds.map(zahl), n, a, b, deko: a.deko.length };
  });`));
  expect(r.x).toEqual([]); expect(r.lawn).toEqual({ w: 14, d: 9 }); expect(r.mass).toBe(3);
  expect(r.n).toEqual(r.alt); expect(r.deko).toBe(1);
  expect(r.b.beds.map((b) => [b.x, b.z])).toEqual(r.a.beds.map((b) => [b.x, b.z])); expect(r.b.lawn).toEqual(r.a.lawn);
});

// Wie auf dem Handy: der alte Garten liegt im Speicher und wird beim Start umgebaut (v0.40 blieb hier für Japan leer, weil der Schuppen keine Dachdeckung hatte)
for (const reg of ['lig', 'jp']) test('Gespeicherter Garten aus v0.36 lädt beim Start: ' + reg, async () => {
  const r = rechner({ region: reg }); await r.evaluate(() => window.__api.save());
  for (const n of ['std', 'voll']) {
    const k = await r.neuLaden((g) => { g.gard = JSON.parse(JSON.stringify(ALT[reg][n])); }).evaluate(() => window.__api.tx((o) => { window.__api.save(); return { kit: o.GARD.shed.kit, mass: o.GARD.mass, beete: o.GARD.beds.length }; }));
    expect(k.mass).toBe(3); expect(k.beete).toBe(ALT[reg][n].beds.length); expect(k.kit).toEqual(expect.objectContaining({ cover: reg === 'jp' ? 'kawara' : 'ziegel', wall: expect.any(String), roof: expect.any(String) }));
  }
});

for (const reg of ['lig', 'jp']) test('Umbau ' + reg + ': Startgarten und Gärten aus v0.36 passen zum neuen Gelände, nichts geht verloren, danach bleibt alles stehen', async () => {
  const r = await rechner({ region: reg }).evaluate(new Function('A', 'return window.__api.tx((o) => { const f = ' + GRUNDRISS + `, k = (x) => JSON.parse(JSON.stringify(x)), out = { neu: f(o), mass: o.GARD.mass };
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

test('Ligurien: auf der oberen Terrasse trocknet ein Beet schneller, ist in Frostnächten milder, und Überschuss sickert nach unten', async () => {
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

test('Wildschwein: kommt in Ligurien, wühlt Beete um; Zaun hält es ab, ein Hund oft', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const out = { tage: 0, gewuehlt: 0, hund: 0, zaun: 0 }, st = window.__st, y0 = st.year, hund = o.GARD.dog;
    for (let y = 0; y < 14; y++) { st.year = y0 + y; o.WX._boar = null; out.tage += o.boarDays().length; delete o.GARD.dog; delete o.GARD.zaun; const v = o.boarVisits(); out.gewuehlt += v.filter((e) => e.dig.length).length;
      o.GARD.dog = { n: 'Bello' }; out.hund += o.boarVisits().filter((e) => e.ab === 'hund').length; o.GARD.zaun = { y: y0 - 1, d: 1 }; const z = o.boarVisits(); out.zaun += z.filter((e) => e.ab === 'zaun' && !e.dig.length).length; }
    st.year = y0; o.WX._boar = null; o.GARD.dog = hund; delete o.GARD.zaun; return out; }));
  const l = await lies('lig'); // Süddeutschland und Japan haben eigene Gäste (tiere.spec.js)
  expect(l.tage).toBeGreaterThan(5); expect(l.gewuehlt).toBeGreaterThan(3);
  expect(l.hund).toBeGreaterThan(0); expect(l.hund).toBeLessThan(l.tage); expect(l.zaun).toBe(l.tage);
  const d = await rechner({ region: 'lig' }).evaluate(() => { const A = window.__api; A.cmd('zaun', true); const an = A.tx((o) => !!o.GARD.zaun); A.cmd('zaun', false); return { an, aus: A.tx((o) => !!o.GARD.zaun) }; });
  expect(d.an).toBe(true); expect(d.aus).toBe(false);
  const e = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => { const y = () => { o.runSim(); return o.cells.reduce((s, c) => s + (c.yf || []).reduce((a, v) => a + v, 0), 0); }; delete o.GARD.dog; o.WX._boar = [{ on: 1, d: 150, pick: 0.4, hund: 1 }]; const ohne = y(); o.GARD.zaun = { y: 2000, d: 1 }; return [ohne, y()]; }));
  expect(e[0]).toBeLessThan(e[1]); // ohne Zaun kostet ein Besuch Ertrag
});

test('Trockenwiese: Ligurien hat Kräuter statt Rasen und mäht erst nach der Blüte; die anderen Regionen behalten Rasen', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => { let n = 0, da = 0; for (let x = -6; x < 6; x += 0.31) for (let z = -4; z < 4; z += 0.29) { n++; if (o.wieseOk(x, z, ((n * 7919) % 101) / 101)) da++; } return { k: o.kraut(), wiese: o.hasLawn(), anteil: da / n, rasen: o.regCan('lawn') }; }));
  const [l, s] = await Promise.all(['lig', 'sued'].map(lies));
  expect(l).toMatchObject({ k: true, wiese: true, rasen: false }); expect(l.anteil).toBeGreaterThan(0.25); expect(l.anteil).toBeLessThan(0.75);
  expect(s).toMatchObject({ k: false, wiese: true, rasen: true }); expect(s.anteil).toBe(1);
});

test('Bach: im Startgarten bildet er die Ostgrenze; ein größeres Grundstück wächst dahinter, der Bach bleibt an seiner Stelle', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const L = o.GARD.lawn, m = o.bachMitte(), frei = (x) => o.gelBeet(x, -0.3, 0.6, 0.45), haus = -L.w / 2, d0 = m - haus, b0 = o.GARD.beds[0].x - haus, u0 = L.w / 2 - m;
    const a = { diesseits: frei(m - 2), bach: frei(m), jenseitsVorher: frei(m + 2.2), ostVorher: u0 };
    o.GARD.land.w = L.w + 4; for (let i = 0; i < 8; i++) o.ACT.lawn({ dataset: { id: 'w', dl: 1 } });
    const h1 = -o.GARD.lawn.w / 2, m1 = o.bachMitte();
    return Object.assign(a, { dw: o.GARD.lawn.w + 2 * haus, d0, d1: m1 - h1, b0, b1: o.GARD.beds[0].x - h1, u: o.GARD.lawn.w / 2 - m1 - u0, jenseitsNachher: frei(m1 + 2.2), breit: o.GARD.lawn.w / 2 - m1 - o.BACHZ });
  }));
  expect(r).toMatchObject({ diesseits: true, bach: false, jenseitsVorher: false, jenseitsNachher: true });
  expect(r.ostVorher).toBeCloseTo(1.1, 2); expect(r.breit).toBeGreaterThan(3);
  expect(r.dw).toBe(4); expect(r.d1).toBeCloseTo(r.d0, 5); expect(r.b1).toBeCloseTo(r.b0, 5); expect(r.u).toBeCloseTo(4, 5);
});

test('Japan im Browser: Figur steigt auf die Veranda, Menü und Baukasten passen, Schnee deckt Dach und Beete zu', async ({ page }) => {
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

for (const reg of REGIONEN.concat(GEMISCHT)) test('Startgärten würfeln ' + reg + ': jeder Grundriss passt zu den Regeln der Region, nichts überlappt, alles ist erreichbar', async () => {
  const r = await rechner({ region: reg }).evaluate(new Function('return window.__api.tx((o) => { const f = ' + GRUNDRISS + `, k = JSON.stringify, S = o.REG.start, out = [], n = new Set(); let fehl = 0;
    if (k(o.wuerfeln(7)) !== k(o.wuerfeln(7))) out.push('gleiche Zahl, anderer Garten');
    for (let i = 0; i < 40; i++) { const g = o.wuerfeln(i * 31 + 5); if (!g) { fehl++; continue; } n.add(k(g.beds.map((b) => [b.x, b.z]))); const in2 = (v, s) => v >= s[0] && v <= s[1];
      if (!in2(g.lawn.w, S.w) || !in2(g.lawn.d, S.d) || !in2(g.beds.length, S.beete) || !in2(g.trees.length, S.baeume)) out.push('Spanne ' + i);
      o.gardSet(g); window.__E('LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d'); o.placeProps(); f(o).forEach((x) => out.push(i + ': ' + x)); if (o.BEDS.some((b) => o.GARD.trees.some((t) => t.z > b.z && Math.abs(t.x - b.x) < b.w / 2 + 1))) out.push(i + ': Baum südlich vor einem Beet'); if (o.BEDS.some((b) => !o.gelBeet(b.x, b.z, b.w / 2, b.d / 2))) out.push(i + ': Beet am falschen Platz'); }
    return { out, fehl, n: n.size }; });`));
  expect(r.out).toEqual([]); expect(r.fehl).toBe(0); expect(r.n).toBeGreaterThan(35);
});

for (const [region, seite] of jeRegion({ sued: ['O'], lig: ['N'], jp: ['O'], is: ['O'], nyc: ['O'], xoc: ['O'] })) test('Neues Land ' + region + ': erst ab Stufe Selbstversorger, vier Abschnitte Arbeit, danach größer und alles an seinem Platz', async () => {
  const r = await rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: region, st: {}, stufen: true }) } }).evaluate(() => window.__api.tx((o) => {
    const G = () => o.GARD, k = (x) => JSON.parse(JSON.stringify(x)), A = window.__api, s = window.__st, out = { vorher: o.landOffen(), gesperrt: A.cmd('land') };
    s.t0 = [s.year - 2, 100]; s.day = 150;
    // Abstände aller Dinge zum ersten Beet: Nach der Erweiterung sind sie dieselben
    const nT0 = G().trees.length;
    const lage = () => { const b = G().beds[0], q = G().beds.concat(G().trees.slice(0, nT0), [G().heap], o.amHaus() ? [] : [G().shed], (G().deko || []).filter((d) => !(d.y > 0))); return q.map((d) => [Math.round((d.x - b.x) * 100), Math.round((d.z - b.z) * 100)]); };
    const L0 = k(G().lawn), l0 = lage(), h0 = o.BEDS.map((b) => b.y0); out.offen = o.landOffen(); out.tage = [];
    window.__E("if (schlammAn()) { [140, 142, 144, 146].forEach((d) => ACTS.push({ t: 'schoepf', b: 'gabe', d, y: st.year })); resim(); }"); // im See kostet das Auffüllen Schlamm
    for (let i = 0; i < 4; i++) { A.cmd('land'); out.tage.push(o.buildAt(G().build, 366).doneDay - s.day); if (i === 0) out.halb = o.buildAt(G().build, s.day + 1).done; o.buildFinish(); if (i < 3 && JSON.stringify(G().lawn) !== JSON.stringify(L0)) out.zufrueh = i; }
    const c = k(G()); o.gardSet(k(c)); o.buildGrid(); const v = o.shedVorn(), von = o.nearestFree(v.x, v.z), L = G().lawn, ziel = o.landDef().seite === 'O' ? [L.w / 2 - 1.5, -0.2] : [2, -0.2 - L.d / 2 + 1.8], q = o.nearestFree(...ziel), p = o.astar(von, q), e = p && p[p.length - 1];
    return Object.assign(out, { L0, L: k(L), da: Math.abs(Math.max(...l0.map((a, i) => Math.hypot(a[0] - lage()[i][0], a[1] - lage()[i][1])))) , h0, h: o.BEDS.map((b) => b.y0), fest: JSON.stringify(k(G())) === JSON.stringify(c), weg: e ? Math.hypot(e[0] - ziel[0], e[1] - ziel[1]) : 99, ende: o.landOffen(), n: G().land.n });
  }));
  expect(r.vorher).toBe(false); expect(r.gesperrt).toBeFalsy(); expect(r.offen).toBe(true); expect(r.halb).toBe(false); expect(r.zufrueh).toBeUndefined();
  r.tage.forEach((t) => expect(t).toBeGreaterThanOrEqual(2)); expect([r.n, r.ende]).toEqual(region === 'xoc' ? [0, true] : [4, false]); /* im See geht es weiter: noch zwei Inseln */ expect(r.fest).toBe(true);
  expect(seite === 'O' ? [r.L.d, r.L.w > r.L0.w * 1.25] : [r.L.w, r.L.d > r.L0.d * 1.4]).toEqual([seite === 'O' ? r.L0.d : r.L0.w, true]);
  expect(r.da).toBeLessThanOrEqual(2); expect(r.h).toEqual(r.h0); expect(r.weg).toBeLessThan(0.6);
});

test('Im See: drei neue Inseln nacheinander, eigene Brücken von Streifen zu Streifen, kürzerer Weg, abbaubar und im Spielstand', async () => {
  const r = await rechner({ region: 'xoc' }).evaluate(() => window.__api.tx((o) => {
    const E = (s) => window.__E(s), out = {}; E("st.t0 = [st.year - 2, 100]; st.day = 150; st.speed = 0");
    const lang = () => { o.buildGrid(); const B = o.BEDS.slice().sort((a, b) => a.x - b.x), v = (b) => o.nearestFree(b.x, b.z + b.d / 2 + 0.6), p = o.astar(v(B[0]), v(B[1])); return p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0); };
    out.vorher = lang(); const q = E('(() => { const S = kanalPlan().streifen; for (let v = 6; v > 1; v -= 0.25) { const p = stegPlatzAt((S[0].x1 + S[1].x0) / 2, S[0].z0 + v); if (p) return p; } return null; })()');
    out.los = E('CMD.steg')({ i: q.i, v: q.v }); out.zuVoll = E('CMD.steg')({ i: 1, v: 3 }); out.tage = o.buildAt(o.GARD.build, 366).doneDay - 150; o.buildFinish(); out.n = o.GARD.stege.length; out.nachher = lang();
    out.zuNah = E('CMD.steg')({ i: q.i, v: q.v - 0.5 }); E('GARD = JSON.parse(JSON.stringify(GARD)); applyGarden(false)'); out.fest = o.GARD.stege; out.q = { i: q.i, v: q.v };
    out.breit = [o.GARD.lawn.w]; for (let k = 0; k < 3; k++) { window.__st.day += 20; [8, 6, 4, 2].forEach((d) => o.ACTS.push({ t: 'schoepf', b: 'gabe', d: window.__st.day - d, y: window.__st.year })); o.runSim(); for (let i = 0; i < 4; i++) { E('CMD.land')(); if (o.GARD.build) o.buildFinish(); } out.breit.push(o.GARD.lawn.w); }
    out.inseln = E('kanalPlan().streifen.length'); out.voll = o.landOffen(); out.danach = lang(); out.weg = E('CMD.stegWeg')(0); out.ohne = o.GARD.stege; out.zurueck = lang(); return out; }));
  expect(r).toMatchObject({ los: true, zuVoll: false, tage: 2, n: 1, zuNah: false, inseln: 6, voll: false, weg: true }); expect(r.fest).toEqual([r.q]); expect(r.ohne).toBeUndefined();
  expect(r.breit).toEqual([0, 1, 2, 3].map((n) => r.breit[0] + n * 4.8)); expect(r.nachher).toBeLessThan(r.vorher * 0.6); expect(r.danach).toBeCloseTo(r.nachher, 0); expect(r.zurueck).toBeGreaterThan(r.nachher * 1.5);
});

test('Dritte Terrasse: Beete stehen oben auf eigener Höhe, Überschuss sickert zur mittleren Terrasse', async () => {
  const r = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => {
    window.__st.t0 = [window.__st.year - 1, 100]; window.__st.day = 150; for (let i = 0; i < 4; i++) { window.__api.cmd('land'); o.buildFinish(); }
    const tr = o.terrasse(), g = JSON.parse(JSON.stringify(o.GARD)), b = g.beds[0], n = (id, z) => Object.assign({}, b, { id, x: 3.2, z });
    o.gardSet(Object.assign(g, { trees: [], beds: [n('I', tr.zN + 2), n('II', tr.z0 + 1.6), n('III', tr.zEdge + 1.2)] })); const B = o.BEDS;
    return { y: B.map((q) => q.y0), zu: B.map((q) => o.sickerZiel(q).map((z) => z.id)), ok: B.map((q) => o.gelBeet(q.x, q.z, q.w / 2, q.d / 2)), kante: o.gelBeet(3.2, tr.z0, 0.6, 0.45), ty: [tr.ty3, tr.ty, 0] };
  }));
  expect(r.y).toEqual(r.ty); expect(r.zu).toEqual([['II'], ['III'], []]); expect(r.ok).toEqual([true, true, true]); expect(r.kante).toBe(false);
});

test('Pflanzen mitnehmen: nur was dort geerntet ist und hier ins Klima passt; es bleibt nach dem Neuladen wählbar und wächst', async () => {
  const lig = JSON.stringify({ v: 2, st: { year: 2027, seeds: { e: '2027', p: '2027', T: '2027' } }, gard: { trees: [{ art: 'feige' }, { art: 'olive' }] } });
  const r = rechner({}), eins = await r.evaluate((lig) => { localStorage.setItem('wachstum-garten-lig', lig); return window.__api.tx((o) => {
    const A = window.__api, st = window.__st, D = window.__st; D.glas = { origano: 1 }; const nimm = (k) => A.cmd('mitnehmen', 'lig', k);
    const x = { e: nimm('e'), nochmal: nimm('e'), f: nimm('f'), p: nimm('p'), feige: nimm('feige'), olive: nimm('olive'), T: nimm('T'), kult: o.kultListe().includes('e'), wahl: o.CANDS.includes('e') && o.CANDS[o.CANDS.length - 1] === '.', baum: o.baumArten().includes('feige'), fenster: o.WIN.e };
    A.save && A.save(); return x; }); }, lig);
  expect(eins).toEqual({ e: true, nochmal: false, f: false, p: false, feige: true, olive: false, T: false, kult: true, wahl: true, baum: true, fenster: [142, 165] });
  const zwei = await r.neuLaden().evaluate(() => window.__api.tx((o) => ({ mit: window.__st.mit, kult: o.kultListe().includes('e'), wahl: o.CANDS.includes('e'), fenster: o.WIN.e, baum: o.baumArten().includes('feige'), glas: window.__st.glas })));
  expect(zwei).toEqual({ mit: { e: 'lig', feige: 'lig' }, kult: true, wahl: true, fenster: [142, 165], baum: true, glas: { origano: 1 } });
});

// Spieletest 7, Punkt 116: Ein Auftrag reicht, die Schritte folgen aufeinander
test('Grundstück erweitern: Nach jedem Schritt geht es von selbst weiter, bis das Land fertig ist', () => {
  for (const region of REGIONEN) {
    const a = rechner({ region }).jetzt((s) => window.__E(s), `(() => { if (!landDef() || KAN) return null; packGarden(); st.day = 105; delete GARD.build; const L = []; // Kanalgarten: eigener Test, die Schritte warten auf Schlamm
      if (!CMD.land()) return null;
      for (let i = 0; i < 4; i++) { L.push([landStand(), !!(GARD.build && GARD.build.k === 'land')]); let d = st.day; while (d < 366 && !buildAt(GARD.build, d).done) d++; st.day = Math.min(d, 300); delete GARD.build; landSchritt(); }
      return [L, landFertig()]; })()`);
    if (a) expect(a, region).toEqual([[[0, true], [1, true], [2, true], [3, true]], true]);
  }
});

test('Baustelle: Restzeit am Schild, bei den Aufgaben und im Fenster; das neue Land zeigt den ganzen Weg, gesperrtes Land sagt, worauf man wartet', async ({ page }) => {
  for (const region of REGIONEN) {
    const r = JSON.parse(rechner({ region, stufen: true }).jetzt((s) => window.__E(s), `(() => { const o = {}; st.mode = 'cozy'; st.tut = null; if (!landDef()) return 'null';
      PROFILE.stufen = true; PROFILE.gs = 0; PROFILE.erf = {}; st.goals = {}; o.zu = landWarum(); PROFILE.stufen = false; PROFILE.allesFrei = true;
      st.day = 141; resim(); if (schlammAn()) GARD.kanal = { y: st.year, v: 0, m: REG.schlamm.max }; resim(); o.los = CMD.land(); const P = landPlan(); o.plan = P.every((d, i) => d > (i ? P[i - 1] : 141));
      // Tag für Tag durchspielen: Das Land ist genau an dem Tag fertig, den der Plan am Anfang nennt
      let d = 141; for (; d < 366 && !landFertig() && landDa() < 1; d++) { st.day = d; resim(); buildTick(); if (!GARD.build && !landFertig() && landDa() < 1) { ACTS.push({ t: 'schoepf', b: 'ufer', d, y: st.year }, { t: 'schoepf', b: 'ufer', d, y: st.year }); resim(); CMD.land(); } } o.ab = [d - 1 - P[3]]; return JSON.stringify(o); })()`));
    if (!r) continue; expect([region, r.zu, r.los, r.plan]).toEqual([region, 'Frei ab Stufe Selbstversorger: noch 15 Ziele, spätestens im 3. Gartenjahr.', true, true]); if (region !== 'xoc') expect([region, ...r.ab]).toEqual([region, 0]); // dort kann Schlamm fehlen
  }
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { window.__st.speed = 0; window.__st.day = 150; o.refresh(true); o.CMD.build({ k: 'craft', item: 'scare', steps: [['any', 1, 'Kreuz aus Latten'], ['any', 1, 'Alte Kleider und Hut']] }); o.refresh(true); }));
  const schild = page.locator('.bauLbl'); await expect(schild).toHaveText('noch 2 Tage'); await expect(page.locator('#secPlant .bauK, .bauK').first()).toContainText('noch 2 Tage');
  await schild.click(); await expect(page.locator('#dlg')).toContainText('Fertig etwa am'); await page.click('#dlg [data-bs]'); await expect(schild).toBeHidden();
  await page.evaluate(() => window.__api.tx((o) => o.landDialog())); await expect(page.locator('#dlg .bSteps li')).toHaveCount(4); expect(errors).toEqual([]);
});

test('Obstbäume stehen im Kanalgarten nur am Ufer, die Weiden dürfen auf die Beetinseln', () => {
  const r = rechner({ region: 'xoc', startgarten: true }).jetzt(() => window.__E(`(() => { const ins = (p) => !(landStueck(p.x, p.z, 0) || {}).ufer, L = REG.trees.flatMap((a) => treeSpots(a, ulOf(a).id));
    return { platz: L.length, insel: L.filter(ins).length, weiden: GARD.wald.filter(ins).length }; })()`));
  expect(r.platz).toBeGreaterThan(0); expect(r.insel).toBe(0); expect(r.weiden).toBeGreaterThan(3);
});

test('Lose Lavasteine liegen ohne dunklen Erdsockel im Gras', () => {
  const r = rechner({ region: 'is', startgarten: true }).jetzt(() => window.__E("(() => { edgeK = ''; edgeTick(); return [!!EDGE3.S, EDGESOIL.children.length]; })()")); expect(r).toEqual([true, 0]);
});

// Punkt 234: In jeden Garten führt ein Weg von draußen, er ist frei und bleibt es
for (const region of REGIONEN) test(`Zugang ${region}: Weg von draußen ist frei, wandert beim Erweitern mit, alte Gärten behalten ihren Platz`, () => {
  const r = rechner({ region, startgarten: true }).jetzt(() => window.__E(`(() => { const out = []; if (GEL.hof) return hofWeg() ? out : ['kein Weg'];
    const frei = (was) => { const q = zugang(); if (!q) { out.push(was + ': kein Zugang'); return; } const b = q.innen, hit = (x, z, m) => x + m > b.x0 && x - m < b.x1 && z + m > b.z0 && z - m < b.z1;
      BEDS.forEach((o) => { if (o.x + o.w / 2 > b.x0 && o.x - o.w / 2 < b.x1 && o.z + o.d / 2 > b.z0 && o.z - o.d / 2 < b.z1) out.push(was + ': Beet ' + o.id); });
      GARD.trees.concat(GARD.deko || [], GARD.schutt || [], [GARD.heap]).forEach((o) => { if (hit(o.x, o.z, 0.2)) out.push(was + ': Ding im Weg ' + (o.art || o.k || '')); }); };
    for (let i = 0; i < 12; i++) { const g = wuerfeln(i * 17 + 3); if (!g) continue; GARD = JSON.parse(JSON.stringify(g)); buildModel(); frei('Garten ' + i); const q = zugang(), L = q.s === 'W' ? q.innen.x1 - q.innen.x0 : q.innen.z1 - q.innen.z0; if (L < 0.5) out.push('Garten ' + i + ': Weg nur ' + L); }
    const q = zugang(), m = zugOrt(-0.2); if (!onPath(m.x, m.z) || !hofWegIn(m.x, m.z, 0.1, 0.1)) out.push('Weg wird nicht erkannt'); if (dekoSpotAt(m.x, m.z, 'holzbank', 0)) out.push('Bank auf dem Weg erlaubt');
    const b0 = BEDS[0], rel = [q.a - (q.s === 'W' ? b0.z : b0.x), q.i]; landDazu(); buildModel(); const n = zugang(), b1 = BEDS[0]; if (Math.abs(n.a - (n.s === 'W' ? b1.z : b1.x) - rel[0]) > 0.02) out.push('Zugang wandert beim Erweitern nicht mit');
    if (!STR && !KAN) { const B = GARD.beds[0]; if (n.s === 'S') { B.x = n.a; B.z = (n.innen.z0 + n.innen.z1) / 2; } const vor = JSON.stringify(GARD.beds.map((b) => [b.x, b.z])); delete GARD.zug; buildModel(); if (JSON.stringify(GARD.beds.map((b) => [b.x, b.z])) !== vor) out.push('Beete verrückt'); frei('alter Garten'); }
    return out; })()`));
  expect(r).toEqual([]);
});

// Punkt 230: ruhiger Anfang in jeder Region
for (const region of REGIONEN) test(`Startgarten ${region}: höchstens 3 Beete, 8 Kulturen, 3 Aufgaben am ersten Tag, Deko nur, wo sie den Ort ausmacht`, () => {
  const r = rechner({ region, startgarten: true }).jetzt(() => window.__E(`(() => { const k = new Set(); cells.forEach((c) => c.plan.forEach((p) => k.add(p.k))); st.t0 = [st.year, Math.floor(st.day)]; st.tut = null;
    const d = today(), erst = czTasks(d), t = erst.find((q) => q.b >= 0 && ['comp', 'harvest', 'slug'].includes(q.act)), sig = new Set(erst.map((q) => q.sig)); if (t) CMD.task(t.key, t.t || t.line, t.b); const nach = czTasks(d).filter((q) => !sig.has(q.sig)).length; st.day += 1; const morgen = czLimit();
    return { beete: BEDS.length, kulturen: k.size, deko: dekoList().length, erlaubt: !!REG.start.deko, aufgaben: erst.length, nach, morgen }; })()`));
  expect(r.beete).toBeLessThanOrEqual(3); expect(r.kulturen).toBeLessThanOrEqual(8); expect(r.aufgaben).toBeLessThanOrEqual(3); expect(r.nach).toBe(0); if (!r.erlaubt) expect(r.deko).toBe(0);
});

test('Ligurien: Der Hang liegt von jeder Seite oberhalb der Gartenmauer und ist so breit wie der Sockel', () => {
  const r = rechner({ region: 'lig', startgarten: true }).jetzt(() => window.__E(`(() => { const M = ligMass(), out = [], um = (g) => new THREE.Box3().setFromObject(g); st.lvl = 'garden';
    for (const az of [45, 180, 315]) { st.az = az; mauerTick(0); mauerG.updateMatrixWorld(true); mauerF.updateMatrixWorld(true); const b = um(mauerG), f = um(mauerF);
      if (b.max.y <= mauerY) out.push(az + ': Hang liegt unter der Mauer'); if (mauerG.scale.y < 1 && !(mauerF.visible && f.max.y > mauerY - 0.1)) out.push(az + ': unter dem Hang fehlt die Erde');
      if (Math.abs(b.min.x - M.x0) > 0.25 || Math.abs(b.max.x - M.x1) > 0.25) out.push(az + ': Hang ' + [b.min.x, b.max.x] + ', Sockel ' + [M.x0, M.x1]); }
    return out; })()`));
  expect(r).toEqual([]);
});
