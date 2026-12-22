// Etappe F6 (docs/11-roadmap.md): Unkraut
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open } = require('./helpers');

for (const reg of ['sued', 'lig', 'jp']) test('F6 Unkraut ' + reg + ': nie rückwirkend, kostet nur an gelebten Tagen, Jäten und Mulch helfen, ein sauberes Jahr zahlt sich aus', async () => {
  const r = await rechner({ region: reg }).evaluate(() => window.__api.tx((o) => {
    const sum = () => o.cells.reduce((a, c) => a + (c.yf || []).reduce((t, v) => t + v, 0), 0), mittel = (d) => o.BEDS.reduce((s, b) => s + o.ukBeet(b, d), 0) / o.BEDS.length, y = o.st.year, tag = Math.floor(o.st.day), out = {};
    out.seit = [o.GARD.unkraut.y === y, o.GARD.unkraut.d === tag]; out.vorher = mittel(tag - 5); out.start = sum();
    o.GARD.unkraut = { y, d: 80 }; o.st.day = 80; o.runSim(); out.vorschau = sum(); out.sichtbar = mittel(220); // die Vorschau zeigt den Bewuchs, rechnet ihn aber nicht als Verlust
    o.st.day = 365; o.runSim(); out.nie = sum(); out.wild = mittel(240); out.aufgabe = o.BEDS.filter((b) => o.ukTask(b, 240)).length;
    o.ukJahr(); out.bankWild = Math.max(...o.BEDS.map((b) => o.ukBank(b))); o.GARD.unkraut = { y, d: 80 };
    const n = o.ACTS.length; for (let d = 100; d < 320; d += 21) o.BEDS.forEach((b) => o.ACTS.push({ t: 'weed', b: b.id, d, y })); o.runSim(); out.gejaetet = sum(); out.sauber = mittel(240); o.ukJahr(); out.bankSauber = Math.max(...o.BEDS.map((b) => o.ukBank(b)));
    o.ACTS.length = n; o.GARD.unkraut = { y, d: 80 }; for (let d = 100; d < 320; d += 28) o.BEDS.forEach((b) => o.ACTS.push({ t: 'gmulch', b: b.id, d, y, l: 10 })); o.runSim(); out.mulch = mittel(240); o.ACTS.length = n;
    return out;
  }));
  expect(r.seit).toEqual([true, true]); expect(r.vorher).toBe(0);
  expect(r.vorschau).toBeCloseTo(r.start, 6); expect(r.sichtbar).toBeGreaterThan(0.2);
  expect(r.nie).toBeLessThan(r.start * 0.95); expect(r.gejaetet).toBeGreaterThan(r.start * 0.95); expect(r.gejaetet).toBeGreaterThan(r.nie);
  expect(r.wild).toBeGreaterThan(0.35); expect(r.aufgabe).toBeGreaterThan(0); expect(r.sauber).toBeLessThan(r.wild * 0.7); expect(r.mulch).toBeLessThan(r.wild * 0.6);
  expect(r.bankSauber).toBeLessThan(1); expect(r.bankWild).toBeGreaterThan(r.bankSauber);
});

test('F6 Unkraut im Spiel: Büschel stehen im Beet, die Aufgabe meldet sich, „Jäten“ räumt sie weg und bleibt nach dem Laden eingetragen', async ({ page }) => {
  const errs = await open(page);
  const vor = await page.evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 100 }; o.st.day = 200; o.runSim(); window.__api.uiMode('cozy'); const b = o.BEDS.slice().sort((x, y) => o.ukBeet(y, 200) - o.ukBeet(x, 200))[0]; window.__b = b.id; window.__api.focusBed(b.n, b.cells[0].k); return o.ukBeet(b, 200); }));
  expect(vor).toBeGreaterThan(0.3);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.ukMeshes().reduce((s, m) => s + m.count, 0)))).toBeGreaterThan(20);
  const knopf = page.locator('[data-act="czAct"][data-t="weed"]'); await expect(knopf).toContainText('Jäten'); await knopf.click();
  await expect(knopf).toContainText('Gejätet');
  const nach = await page.evaluate(() => window.__api.tx((o) => [o.ukBeet(o.BEDS.find((b) => b.id === window.__b), 200), o.ACTS.filter((e) => e.t === 'weed').length]));
  expect(nach[0]).toBeLessThan(0.05); expect(nach[1]).toBe(1); expect(errs).toEqual([]);
});

test('F6 Kompost: Umsetzen und die richtige Mischung bringen mehr, zu viel Gras fault, Trockenheit bremst, Wasser hilft, alte Stände laufen weiter', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => {
    const y = o.st.year, n = o.ACTS.length, lauf = (f) => { o.ACTS.length = n; f((t, d, x) => o.ACTS.push(Object.assign({ t, b: 'heap', d, y }, x))); o.runSim(); return o.SIM.heap; }, reif = (H) => H.mat[300], tage = (a, b, s, f) => { for (let d = a; d < b; d += s) f(d); }, out = {};
    out.ohne = reif(lauf(() => {})); out.um = reif(lauf((p) => tage(75, 300, 45, (d) => p('turn', d))));
    const gras = (p) => tage(100, 280, 14, (d) => p('grass', d, { l: 40 })); let H = lauf(gras); out.gras = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0], (o.heapTask(200) || {}).act];
    H = lauf((p) => { gras(p); tage(100, 280, 14, (d) => p('braun', d)); tage(110, 290, 45, (d) => p('turn', d)); }); out.misch = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0]];
    H = lauf(() => {}); const f0 = H.feucht[202]; H = lauf((p) => p('kwasser', 200)); out.nass = [f0, H.feucht[202]];
    o.st.heap0 = [y, 200, 50]; H = lauf(() => {}); out.alt = [H.raw[1], H.mat[1], Number.isFinite(H.mat[366])]; o.st.heap0 = null;
    out.arten = Object.keys(o.KPART).map((k) => { o.GARD.kompArt = k; return reif(lauf(() => {})); }); return out;
  }));
  expect(r.um).toBeGreaterThan(r.ohne * 1.05);
  expect(r.gras[1]).toBe('faul'); expect(r.gras[2]).toBe('braun'); expect(r.misch[1]).not.toBe('faul'); expect(r.misch[0]).toBeGreaterThan(r.gras[0]);
  expect(r.nass[1]).toBeGreaterThan(r.nass[0] + 0.05); expect(Math.round(r.alt[0] / 10)).toBe(20); expect(Math.round(r.alt[1] / 10)).toBe(5); expect(r.alt[2]).toBe(true);
  expect(new Set(r.arten.map((v) => Math.round(v))).size).toBeGreaterThan(3);
});

test('F6 Wasser je Region: Ligurien fängt den Überlauf im Becken auf, Japan schöpft aus dem Bach, Süd bleibt bei Tonne und Leitung', async () => {
  const f = () => window.__api.tx((o) => {
    o.runSim(); const S = o.SIM, a = (x) => Array.from(x).slice(80, 366), out = { zweit: o.zweitW(), beck: S.beck ? [Math.max(...a(S.beck)), Math.min(...a(S.beck))] : null, tap: S.tap[366], von: S.from[366] };
    const q = o.beckenQ(); if (q) { const k = q.becken; q.becken = { kap: 0, offen: 0 }; o.runSim(); out.ohne = o.SIM.from[366]; q.becken = k; o.runSim(); } return out;
  });
  const [s, l, j] = await Promise.all(['sued', 'lig', 'jp'].map((region) => rechner({ region }).evaluate(f)));
  expect(s.beck).toBeNull(); expect(s.zweit).toBe('Leitungswasser');
  expect(j.beck).toBeNull(); expect(j.zweit).toBe('Bachwasser');
  expect(l.tap).toBe(0); expect(l.beck[0]).toBeLessThanOrEqual(350); expect(l.beck[0]).toBeGreaterThan(100); expect(l.beck[1]).toBeLessThan(60); expect(l.von).toBeGreaterThanOrEqual(l.ohne);
});

test('F6 Unkraut meldet sich nur, solange es wächst: im Winter keine Aufgabe', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 80 }; o.st.day = 365; o.runSim(); const n = (d) => o.BEDS.filter((b) => o.ukTask(b, d)).length; return [n(230), n(345), o.ukBeet(o.BEDS[0], 345)]; }));
  expect(r[0]).toBeGreaterThan(0); expect(r[1]).toBe(0); expect(r[2]).toBeGreaterThan(0.35);
});

test('F6 Strom: Süden Solar nach Neigung und Ausrichtung, Ligurien ohne, Japan am Hausanschluss', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const A = window.__api, da = o.stromDa(), jahr = (solar, roof, rot) => { o.GARD.shed.rot = rot; A.cmd('shedKit', { roof, solar }); return o.pvFaktor().reduce((s, f, m) => s + f * o.pvmOf()[m] * [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 0); };
    const j = [jahr(2, 'pult', 0), jahr(2, 'pult', 90), jahr(2, 'flach', 0)], solar = o.solarN();
    A.cmd('ups', { pump: true, gefaelle: true }); A.cmd('power', Object.assign({ netz: 1 }, o.PWR0(), { on: { drip: true, pump: true, lights: true } }));
    return { art: o.stromArt(), da, j, solar, drip: o.dripOn(200), pump: o.pumpOn(200), licht: o.powOk('lights', 200), ups: Object.keys(o.UPS).filter(o.upFrei) };
  }));
  const s = await lies('sued'), l = await lies('lig'), j = await lies('jp');
  expect([s.art, l.art, j.art]).toEqual(['solar', 'ohne', 'netz']); expect([s.da, l.da, j.da]).toEqual([false, false, true]); expect([s.solar, l.solar, j.solar]).toEqual([2, 0, 0]);
  expect(Math.abs(s.j[2] - 1027)).toBeLessThan(15); // PVGIS für Ulm, 10° nach Süden
  expect(s.j[1]).toBeLessThan(s.j[0] * 0.92); // nach Osten gedreht weniger
  expect([l.drip, l.pump, l.licht]).toEqual([true, false, false]); expect([j.drip, j.pump, j.licht]).toEqual([true, true, true]);
  expect(l.ups).not.toContain('pump'); expect(l.ups).toContain('gefaelle'); expect(s.ups).not.toContain('gefaelle');
});

test('F6 Strom: alte Gärten behalten ihr Verhalten (Japan ohne Module bleibt aus, Ligurien wechselt auf Gefälle)', async () => {
  const alt = (region, solar) => rechner({ region }).evaluate((n) => window.__api.tx((o) => {
    const g = JSON.parse(JSON.stringify(o.GARD)); g.shed.kit = Object.assign({}, o.kitOf(), { solar: n }); g.ups = { pump: true, bench: true }; g.power = Object.assign(o.PWR0(), { on: { vork: true, drip: true, pump: true, fountain: true, lights: true, lamp: false } });
    const r = JSON.parse(JSON.stringify(o.gardSet(g))), z = o.gardSet(JSON.parse(JSON.stringify(r))); return { on: r.power && r.power.on, ups: r.ups, solar: r.shed.kit.solar, fest: JSON.stringify(r) === JSON.stringify(z) };
  }), solar);
  const a = await alt('jp', 0), b = await alt('jp', 2), c = await alt('lig', 2);
  expect(a.on.lights).toBe(false); expect(b.on.lights).toBe(true); expect(b.solar).toBe(0);
  expect(c.on).toBeUndefined(); expect(c.ups).toEqual({ bench: true, gefaelle: true }); expect([a.fest, b.fest, c.fest]).toEqual([true, true, true]);
});
