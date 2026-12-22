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
