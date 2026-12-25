// Aus dem dritten Spieletest (docs/spieletest-3.md, Etappe T): Knöpfe in Fenstern, Editor am Handy, Modi, „heute“
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const HANDY = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };

test('65: Jeder data-act im Quelltext hat eine Wirkung', async () => {
  const js = path.join(__dirname, '..', 'prototype', 'src', 'js'), ids = new Set();
  fs.readdirSync(js).forEach((f) => [...fs.readFileSync(path.join(js, f), 'utf8').matchAll(/data-act="([A-Za-z]\w*)"/g)].forEach((m) => ids.add(m[1])));
  expect(ids.size).toBeGreaterThan(60);
  expect(await rechner({ region: 'nyc' }).evaluate((L) => L.filter((k) => typeof window.__E('ACT')[k] !== 'function'), [...ids])).toEqual([]);
});
test.describe('am Handy', () => {
  test.use(HANDY);
  test('65, 67, 68: Knöpfe in Fenstern wirken, der Beet-Editor ist zu sehen, jeder Modus sagt seinen Namen', async ({ page }) => {
    const errors = await open(page, { stufe: 'cozy', before: (p) => p.addInitScript(() => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'nyc', st: {} }))) });
    const titel = page.locator('#dlgT');
    await page.evaluate(() => { window.__api.open('tisch'); }); await expect(titel).toHaveText(/Tisch/);
    await page.tap('#dlgIn [data-act=coll]'); await expect(titel).toHaveText(/Vorratskorb|Rezepte/);
    await page.tap('#dlgIn [data-act=trocknen]'); await expect(titel).not.toHaveText(/Vorratskorb/);
    await page.evaluate(() => { window.__st.rcp = Object.fromEntries(['sofrito'].map((k) => [k, 1])); window.__api.open('coll'); });
    await page.locator('#dlgIn [data-act=rezept]').first().tap(); await expect(page.locator('#dlgIn')).toContainText('So geht es');
    await page.tap('#dlgIn [data-act=coll]'); await expect(titel).toHaveText(/Vorratskorb|Rezepte/); await page.keyboard.press('Escape');
    // Hammer, dann der Eintrag: Der Editor muss wirklich im Bild sein, ein zweites Mal schaltet nicht aus
    for (let i = 0; i < 2; i++) { await page.evaluate(() => document.querySelector('#tBauen').click()); await page.locator('#dlg button', { hasText: 'Gartengröße bearbeiten' }).tap(); await expect(page.locator('#gName')).toBeInViewport(); }
    await page.tap('[data-act=geditEnde]'); await expect(page.locator('#gName')).toHaveCount(0);
    const L = []; for (let i = 0; i < 4; i++) { await page.tap('#modeBtn'); L.push((await page.textContent('#toast')).split(':')[0]); await page.waitForFunction(() => !document.querySelector('#modeBtn').classList.contains('wartet')); }
    expect(L.sort()).toEqual(['Gärtnern', 'Mithilfe', 'Planen', 'Zuschauen']); expect(errors).toEqual([]);
  });
});
test('69: Heute ist der Tag, bis zu dem gespielt wurde; nur wer vorausschaut, sieht eine Vorschau', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), schild = page.locator('#badge');
  await page.evaluate(() => { window.__st.day = 237; window.__st.speed = 0.01; }); await page.waitForTimeout(400);
  await page.evaluate(() => { window.__st.speed = 0; window.__api.uiMode('plan'); }); await expect(schild).toBeHidden();
  await page.evaluate(() => { window.__st.day = 247; }); await expect(schild).toHaveText('Vorschau · 10 Tage voraus');
  await page.evaluate(() => document.querySelector('#toToday').click()); await expect(schild).toBeHidden(); expect(await page.evaluate(() => Math.floor(window.__st.day))).toBe(237);
  expect(errors).toEqual([]);
});
test('60: Jede Region hat ihr Startjahr, ein Garten von früher behält Tag und Gartenjahr und zeigt das neue Jahr', () => {
  const jahre = { sued: 2020, lig: 1990, jp: 1980, nyc: 1970, is: 2030 };
  for (const [region, j] of Object.entries(jahre)) {
    const page = rechner({ region }), lies = () => JSON.parse(page.jetzt(() => window.__E('JSON.stringify([jahrZ(st.year), gartenJahr(), Math.floor(st.day), weltJahr(WELT_REG.find((r) => r.k === REGK))])')));
    expect(lies().filter((_, i) => i !== 2)).toEqual([j, 1, j]);
    page.jetzt(() => { window.__E('st.year += 2; st.day = 140; save()'); }); page.neuLaden();
    expect(lies()).toEqual([j + 2, 3, 140, j + 2]);
  }
});
test.describe('Weltkarte am Handy', () => {
  test.use(HANDY);
  test('56 bis 59: passt auf einen Bildschirm, läuft ohne Ende rundum, kein „bald“; in „Meine Gärten“ rollt nur die Liste', async ({ page }) => {
    const errors = await open(page, { stufe: 'cozy' }), D = page.locator('#dlg'), roll = () => page.evaluate(() => { const w = document.querySelector('.wkRoll'); return [w.scrollLeft, w.scrollWidth / 3]; });
    const passt = () => page.evaluate(() => ['#dlg', '#dlgIn'].every((s) => { const e = document.querySelector(s); return e.scrollHeight <= e.clientHeight + 1; }));
    await page.evaluate(() => { window.__api.open('welt'); }); await expect(D.locator('.wkInfoPop')).toBeInViewport({ ratio: 1 });
    expect(await passt()).toBe(true); await expect(D).not.toContainText(/bald/i); await expect(D.locator('[data-wk][tabindex="0"]')).toHaveCount(10);
    for (let i = 0; i < 6; i++) { await page.evaluate(() => { document.querySelector('.wkRoll').scrollLeft -= 700; }); await page.waitForTimeout(120); const [x, w] = await roll(); expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(2 * w + 1); }
    await page.tap('#wkMineBtn'); await expect(page.locator('#dlgT')).toHaveText('Meine Gärten'); expect(await passt()).toBe(true);
    await expect(D.locator('.wkCard').first()).toContainText('2020'); await expect(D.getByText('Meine Gärten')).toHaveCount(1); expect(errors).toEqual([]);
  });
});
