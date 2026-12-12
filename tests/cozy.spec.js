// Cozy-Modus: eigene Bedienung, aber dieselben Befehle und dieselbe Simulation wie die Planung
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
// in den Cozy-Modus; der Figuren-Editor beim ersten Mal wird geschlossen
const cozy = async (page, pre) => {
  await page.evaluate((pre) => { if (pre) Object.assign(window.__st, pre); window.__api.uiMode('cozy'); }, pre || null);
  await page.waitForSelector('#chrPrev', { timeout: 3000 }).catch(() => {});
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
};

test('Start fragt nach dem Modus, Cozy-Tour und Figur', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await expect(page.locator('#czNav')).toBeVisible();
  await expect(page.locator('#cubeBox')).toBeHidden();
  await expect(page.locator('#tourT')).toHaveText('Das ist dein Garten');
  for (let i = 0; i < 5; i++) await page.click('#tourNext');
  // nach der Tour: Figur gestalten
  await page.waitForSelector('#chrPrev');
  await page.click('.chrOpts [data-k=hat][data-v=muetze]');
  await page.fill('#chrName', 'Mila');
  await page.click('#dlg [data-x=close]');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).st);
  expect(saved.mode).toBe('cozy'); expect(saved.chr.hat).toBe('muetze'); expect(saved.chr.name).toBe('Mila');
  expect(await page.evaluate(() => window.__fig().vis)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Kamera: feste Iso-Ansicht in 90-Grad-Schritten', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  await page.click('#czR'); await page.waitForTimeout(700);
  let cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(135); expect(Math.round(cam[1])).toBe(30);
  // Ziehen verschiebt nur, dreht nicht
  const box = await page.locator('#gl').boundingBox();
  await page.mouse.move(box.x + 300, box.y + 400); await page.mouse.down(); await page.mouse.move(box.x + 420, box.y + 460, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(400);
  cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(135); expect(Math.round(cam[1])).toBe(30);
  expect(errors).toEqual([]);
});

test('Aufgabe im Cozy-Modus wirkt wie das Abhaken in der Planung', async ({ browser }) => {
  const res = [];
  for (const mode of ['cozy', 'plan']) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    const errors = await open(page);
    if (mode === 'cozy') await cozy(page, { day: 180 }); else await page.evaluate(() => { window.__st.day = 180; window.__api.uiMode('plan'); });
    await page.waitForTimeout(300);
    if (mode === 'cozy') { await page.click('.czCard .czGo >> nth=0'); }
    else { await page.click('.tasks .tick >> nth=0'); }
    await page.waitForTimeout(200);
    res.push(await page.evaluate(() => ({ data: window.__api.modelData(), hash: window.__api.simHash(), path: window.__fig().n })));
    expect(errors).toEqual([]);
    await ctx.close();
  }
  expect(res[0].data).toBe(res[1].data);
  expect(res[0].hash).toBe(res[1].hash);
});

test('Samentüten mit Sternen, Pflanzen und Folgekultur', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 130 }); await page.evaluate(() => window.__api.focusBed(1));
  await page.waitForTimeout(700);
  // ein freies Feld wählen
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]');
  await expect(page.locator('.pks .pk').first()).toBeVisible();
  expect(await page.locator('.pks .stars').count()).toBeGreaterThan(5);
  const before = await page.evaluate(() => window.__api.modelData());
  await page.click('.pk[data-ch=K]');
  await expect(page.locator('.czPlant b')).toHaveText('Kohlrabi');
  // nach dem Kohlrabi noch etwas anhängen
  await page.click('[data-act=czPick]');
  await expect(page.locator('.pk[data-act=czFollow]').first()).toBeVisible();
  await page.locator('.pk[data-act=czFollow]').first().click();
  await expect(page.locator('.czPlan span')).toHaveCount(1);
  expect(await page.evaluate(() => window.__api.modelData())).not.toBe(before);
  expect(errors).toEqual([]);
});

test('Figur läuft zum gewählten Beet', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  const p0 = await page.evaluate(() => window.__fig());
  await page.click('.czBed[data-bed="2"]');
  await page.waitForTimeout(300);
  expect((await page.evaluate(() => window.__fig())).n).toBeGreaterThan(0);
  await page.waitForFunction(() => window.__fig().n === 0, null, { timeout: 15000 });
  const p1 = await page.evaluate(() => window.__fig());
  expect(Math.hypot(p1.x - p0.x, p1.z - p0.z)).toBeGreaterThan(0.5);
  expect(errors).toEqual([]);
});
