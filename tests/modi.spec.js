// Planungs- und Cozy-Modus teilen sich dieselbe Simulation: gleiche Befehle, gleiche Daten, gleiche Rechnung
const { test, expect } = require('@playwright/test');
const { open, stufe, ruhe, cozy, ansicht } = require('./helpers');
const { rechner } = require('./rechnen');

const life = (page) => page.evaluate(() => window.__api.life());
const until = async (page, fn, ms, arg) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn, arg); if (v) return v; if (Date.now() - t0 > ms) return v; await page.waitForTimeout(250); } };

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

test('Gleiche Befehle in beiden Modi ergeben dieselben Daten und dieselbe Simulation', async () => {
  const res = [];
  for (const seq of [['plan'], ['cozy'], ['plan', 'cozy', 'cozy', 'plan']]) {
    res.push(await play(rechner(), seq));
  }
  expect(res[0].hash).not.toBe(res[0].before); // die Eingriffe wirken
  expect(res[1].data).toBe(res[0].data);
  expect(res[2].data).toBe(res[0].data);
  expect(res[1].hash).toBe(res[0].hash);
  expect(res[2].hash).toBe(res[0].hash);
});

test('Drei Stufen: Umschalter, Abbildung auf Modus und Zuschauen, Modelldaten bleiben gleich', async ({ page }) => {
  const errors = await open(page);
  await page.click('#modeBtn'); await expect(page.locator('.mdB b')).toHaveText(['Zuschauen', 'Mithilfe', 'Gärtnern', 'Planen']); await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  const d0 = await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()]);
  const gezeigt = () => page.evaluate(() => document.querySelector('#modeBtn').dataset.k);
  expect(await gezeigt()).toBe('plan');
  await stufe(page, 'cozy');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['cozy', false, 'cozy']);
  expect(await gezeigt()).toBe('cozy');
  // In Zuschauen arbeitet die Figur von selbst und ändert so den Garten. Hier geht es nur um das Umschalten:
  // hin und zurück ohne ein Bild dazwischen, damit sie nichts anfängt. Der Schalter bleibt auch in Zuschauen stehen.
  const hinUndZurueck = (ziel) => page.evaluate((z) => { window.__api.stufe('watch'); const r = [window.__st.mode, window.__st.watch, window.__api.stufe(), document.querySelector('#modeBtn').dataset.k]; window.__api.stufe(z); return r; }, ziel);
  expect(await hinUndZurueck('cozy')).toEqual(['cozy', true, 'watch', 'watch']);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy'); expect(await gezeigt()).toBe('cozy');
  await hinUndZurueck('plan');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['plan', false, 'plan']);
  // nur Ansicht: Modelldaten und Simulation sind nach allen Wechseln dieselben
  expect(await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()])).toEqual(d0);
  expect(errors).toEqual([]);
});

test('Drei Stufen: alte Spielstände werden abgebildet (Planung, Cozy mit Zuschauen, Cozy)', async () => {
  const page = rechner(); await page.evaluate(() => window.__api.save());
  for (const [mode, watch, stufe] of [['plan', true, 'plan'], ['cozy', true, 'watch'], ['cozy', false, 'cozy'], ['plan', false, 'plan']]) {
    const alt = page.neuLaden((g) => { g.st.mode = mode; g.st.watch = watch; delete g.st.tut; return false; });
    expect(await alt.evaluate(() => window.__api.stufe()), mode + '/' + watch).toBe(stufe);
    expect(await alt.evaluate(() => window.__api.tut().tut)).toBeNull(); // alter Stand: alles frei
  }
});

test('Drei Stufen: die Stufe gilt im Profil, also auch in einer zweiten Region', async ({ page }) => {
  const errors = await open(page);
  await stufe(page, 'watch');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('watch');
  await page.evaluate(() => { window.__api.save(); window.__api.switchRegion('lig'); });
  await page.waitForFunction(() => window.__api && window.__st && window.__api.profilReg() === 'lig');
  await ruhe(page);
  expect(await page.evaluate(() => window.__api.pkg().k)).toBe('lig');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('watch');
  await expect(page.locator('#modeBtn')).toHaveAttribute('data-k', 'watch');
  await expect(page.locator('#coach')).toContainText('1 von 3'); await page.click('#coachX'); // Begrüßung beim ersten Besuch der Region
  // und umgekehrt: in der zweiten Region gewählt, gilt es auch im Süden
  await stufe(page, 'plan');
  await page.evaluate(() => { window.__api.save(); window.__api.switchRegion('sued'); });
  await page.waitForFunction(() => window.__api && window.__st && window.__api.profilReg() === 'sued');
  await ruhe(page);
  expect(await page.evaluate(() => [window.__api.pkg().k, window.__api.stufe()])).toEqual(['sued', 'plan']);
  expect(errors).toEqual([]);
});

test('Autonomie: Mithilfe pflegt, sät und erntet aber nicht; Zuschauen sät leere Felder; Stufe bleibt gespeichert', async () => {
  const p = rechner({}), r = await p.evaluate(() => window.__api.tx((o) => {
    const st = window.__st; window.__api.stufe("hilf"); const stufe = window.__api.stufe();
    const ja = ['water', 'slug', 'comp', 'T:rake:x'].every((a) => o.HILFT.test(a)), nein = ['harvest', 'harvestT', 'follow', 'nest', 'feeder', 'pile', 'zaun', 'cut', 'T:cut:x', 'T:graft', ''].some((a) => o.HILFT.test(a));
    const d = 120; st.day = d; const c = o.cells[0], b = c.b.cells; b.forEach((q) => { q.plan = []; }); o.neuRechnen(); const bau = JSON.stringify([o.GARD.deko, o.GARD.build, o.BEDS.length]);
    const x = o.watchSaat(d), n = o.cells.filter((q) => q.plan.some((p) => p.a >= d && p.a <= d + 2 && p.k === x)).length; window.__api.save();
    return { stufe, ja, nein, sat: !!x && n > 0, bau: bau === JSON.stringify([o.GARD.deko, o.GARD.build, o.BEDS.length]) };
  }));
  expect(r).toEqual({ stufe: 'hilf', ja: true, nein: false, sat: true, bau: true });
  expect(await p.neuLaden(() => {}).evaluate(() => window.__api.stufe())).toBe('hilf');
});

test('Kamera folgt der Figur; Zuschauen: sie arbeitet allein', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  await cozy(page, { day: 160 });
  await ansicht(page);
  await page.click('#czFollow');
  await expect(page.locator('#czFollow')).toHaveAttribute('aria-pressed', 'true');
  let l; await expect.poll(async () => { l = await life(page); return Math.hypot(l.cam[0] - l.fig[0], l.cam[1] - l.fig[1]); }, { timeout: 10000 }).toBeLessThan(0.6);
  const w0 = await page.evaluate(() => Object.keys(window.__st.done).length + window.__st.pick.length);
  await stufe(page, 'watch');
  await expect(page.locator('#modeBtn')).toHaveAttribute('data-k', 'watch');
  const did = await until(page, (w0) => Object.keys(window.__st.done).length + window.__st.pick.length > w0, 90000, w0);
  expect(did).toBeTruthy();
  expect(await page.evaluate(() => window.__st.speed)).toBeGreaterThan(0);
  await stufe(page, 'cozy');
  l = await life(page); expect(l.watch).toBe(false);
  expect(errors).toEqual([]);
});

test('Planen am Rechner: ein offenes Beet lässt das Blatt rechts stehen, das × verdeckt keinen Schritt', async ({ page }) => {
  const errors = await open(page); await stufe(page, 'plan');
  await page.evaluate(() => window.__api.focus(0)); await ruhe(page);
  const r = await page.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); return { blatt: b('#secPlant').left, oben: b('#secPlant').top, wann: b('#secPlant .plS button:last-child').right, x: b('#sheetTog').left }; });
  expect(r.blatt).toBeGreaterThan(640); expect(r.oben).toBeLessThan(120); expect(r.wann).toBeLessThanOrEqual(r.x + 1);
  expect(errors).toEqual([]);
});
