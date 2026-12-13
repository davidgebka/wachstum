// Planungs- und Cozy-Modus teilen sich dieselbe Simulation: gleiche Befehle, gleiche Daten, gleiche Rechnung
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test('Modell und Befehle kennen den Modus nicht', async ({ page }) => {
  for (const f of ['10-datum', '20-kulturen', '25-obst', '30-garten', '40-simulation', '45-baum', '78-befehle']) {
    const r = await page.request.get('src/js/' + f + '.js');
    expect(r.ok(), f).toBeTruthy();
    expect(await r.text(), f).not.toMatch(/st\.mode|isCozy|setUiMode|body\.classList/);
  }
});

// dieselben Eingriffe, jeweils vor dem Befehl in einen Modus geschaltet
const play = (page, seq) => page.evaluate((seq) => {
  const A = window.__api, out = { before: A.simHash() };
  const steps = [
    () => A.cmd('act', 'I', null),
    () => A.cmd('plant', 5, 'R', 'now'),
    () => A.cmd('follow', 6, 'S'),
    () => A.cmd('task', '2026|test', 'Gießen', 'II', 'water'),
    () => A.cmd('turnHeap'),
    () => A.cmd('roof', 1),
    () => A.cmd('unplant', 3, 0),
    () => A.cmd('shift', 6, 0, 3),
    () => A.cmd('collar', 0),
    // Obstbäume: im Winter schneiden, Reiser holen, Laub rechen, Nisthilfe, Aufgabe abhaken, neuen Baum pflanzen
    () => { window.__st.day = 340; A.cmd('tact', 'cut', 'O1', { g: 4, k: 'comp' }); },
    () => A.cmd('tact', 'reiser', 'O1', { v: 'boskoop' }),
    () => A.cmd('tact', 'rake', 'O1', {}),
    () => A.cmd('structure', 'hotel'),
    () => A.cmd('task', '2026|baum', 'Mumien', '', 'T:mumien', 'O1'),
    () => A.cmd('plantTree', 'apfel', 'topaz', 'm26', 2.5, -2.4)
  ];
  steps.forEach((f, i) => { A.uiMode(seq[i % seq.length]); f(); });
  A.uiMode(seq[0]);
  out.data = A.modelData(); out.hash = A.simHash();
  return out;
}, seq);

test('Gleiche Befehle in beiden Modi ergeben dieselben Daten und dieselbe Simulation', async ({ browser }) => {
  const res = [];
  for (const seq of [['plan'], ['cozy'], ['plan', 'cozy', 'cozy', 'plan']]) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    const errors = await open(page);
    res.push(await play(page, seq));
    expect(errors).toEqual([]);
    await ctx.close();
  }
  expect(res[0].hash).not.toBe(res[0].before); // die Eingriffe wirken
  expect(res[1].data).toBe(res[0].data);
  expect(res[2].data).toBe(res[0].data);
  expect(res[1].hash).toBe(res[0].hash);
  expect(res[2].hash).toBe(res[0].hash);
});

test('Umschalten mitten im Jahr ändert nichts an der Simulation', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api, S = window.__st; S.day = 190;
    const h0 = A.simHash(), d0 = A.modelData();
    A.uiMode('cozy'); const h1 = A.simHash(), d1 = A.modelData(), sel = S.sel, day = S.day;
    A.uiMode('plan'); const h2 = A.simHash();
    return { h0, h1, h2, same: d0 === d1, sel, day, saved: JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).st.mode };
  });
  expect(r.h1).toBe(r.h0); expect(r.h2).toBe(r.h0); expect(r.same).toBeTruthy();
  expect(r.day).toBe(190); expect(r.saved).toBe('plan');
  expect(errors).toEqual([]);
});
