// Runde 11: Auswahl hervorheben, schönerer Schuppen mit Regenrinne, zweite Regentonne
const { test, expect } = require('@playwright/test');
const { open, reiter } = require('./helpers');

test('Aufgabe in der Liste zeigt ihr Ziel: der Rest des Gartens wird blasser', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 320; window.__api.uiMode('plan'); });
  await page.waitForTimeout(300);
  const f0 = await page.evaluate(() => window.__api.dims());
  expect(f0.beds.every((b) => !b.dim) && f0.trees.every((t) => t.f === 1)).toBe(true);
  // Baumaufgabe: der Baum bleibt kräftig, Beete, andere Bäume und die Tonne werden blasser
  const tree = page.locator('.tasks li', { hasText: 'Apfelbaum:' }).first();
  await tree.hover();
  await expect(tree).toHaveClass(/hl/);
  const f1 = await page.evaluate(() => window.__api.dims());
  const apple = f1.trees.find((t) => t.apple);
  expect(apple.f).toBe(1);
  expect(f1.trees.filter((t) => !t.apple).every((t) => t.f < 1)).toBe(true);
  expect(f1.beds.every((b) => b.dim)).toBe(true);
  expect(f1.tonne).toBeLessThan(1);
  await expect(page.locator('.bedLbl.dim')).toHaveCount(f1.beds.length);
  // Tonnenaufgabe: nur die Tonne bleibt
  await page.locator('.tasks li', { hasText: 'Regentonne vor dem ersten' }).hover();
  const f2 = await page.evaluate(() => window.__api.dims());
  expect(f2.tonne).toBe(1); expect(f2.trees.every((t) => t.f < 1)).toBe(true);
  // weg von der Liste: alles wieder normal
  await page.mouse.move(300, 400);
  await page.waitForTimeout(100);
  const f3 = await page.evaluate(() => window.__api.dims());
  expect(f3.beds.every((b) => !b.dim) && f3.trees.every((t) => t.f === 1) && f3.tonne === 1).toBe(true);
  // ein gewähltes Beet hebt sich ebenso ab
  await page.click('.bedLbl[data-bed="1"]');
  await page.waitForTimeout(800);
  const f4 = await page.evaluate(() => window.__api.dims());
  expect(f4.beds.map((b) => b.dim)).toEqual(f4.beds.map((b, i) => i !== 1));
  expect(errors).toEqual([]);
});

test('Zweite Regentonne: doppelt so viel Platz, steht im Garten, bleibt gespeichert, lässt sich abbauen', async ({ page }) => {
  const errors = await open(page);
  const t0 = await page.evaluate(() => window.__api.tonne());
  expect(Math.max(...t0.cap)).toBe(300);
  await page.evaluate(() => { window.__st.day = 250; window.__api.uiMode('plan'); });
  await page.waitForTimeout(200);
  await reiter(page, 'garten');
  await page.click('[data-act=tank2]');
  const t1 = await page.evaluate(() => window.__api.tonne());
  expect(t1.cap[200]).toBe(600);
  expect(Math.max(...t1.tank)).toBeGreaterThan(300);
  // weniger Leitungswasser, weil mehr Regen aufgefangen wird
  expect(t1.tap[366]).toBeLessThanOrEqual(t0.tap[366]);
  expect(await page.evaluate(() => [window.__api.tank2Visible(), !!window.__st.goals.tonne2])).toEqual([true, true]);
  await expect(page.locator('[data-act=tank2]')).toContainText('wieder abbauen');
  // nach dem Laden noch da
  await page.waitForTimeout(5500);
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect((await page.evaluate(() => window.__api.tonne())).cap[200]).toBe(600);
  // abbauen
  await page.evaluate(() => { window.__st.day = 250; window.__api.uiMode('plan'); });
  await reiter(page, 'garten');
  await page.click('[data-act=tank2]');
  expect((await page.evaluate(() => window.__api.tonne())).cap[200]).toBe(300);
  expect(await page.evaluate(() => window.__api.tank2Visible())).toBe(false);
  expect(errors).toEqual([]);
});
