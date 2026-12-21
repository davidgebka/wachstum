// C3-8: Menü „Darstellung“ (Stil, Palette, Papierschnitt) und Zugang zum Charakter-Editor über die Figur
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const gaertnern = async (page, opt) => { const e = await open(page, opt); await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(300); return e; };
const darst = async (page) => { await page.evaluate(() => window.__api.open('darst')); await expect(page.locator('#dlg .dsMenu')).toBeVisible(); };
const neu = async (page) => { await page.waitForLoadState('load'); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(600); };

test('Menü öffnet über „Mehr“ und schließt', async ({ page }) => {
  const errors = await gaertnern(page);
  await page.locator('[data-act=czMehr]').first().click();
  await page.locator('#dlg [data-m=darst]').click();
  await expect(page.locator('#dlg .dsMenu')).toBeVisible();
  await expect(page.locator('#dsPal .dsPalBtn').first()).toBeVisible();
  expect((await page.locator('#dsPal .dsPalBtn').first().boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#dsStil')).toHaveCount(0);
  await expect(page.locator('#dsSchnitt')).toHaveCount(0);
  await page.click('#dlg [data-x=close]');
  await expect(page.locator('#dlg')).not.toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('Palette wählen hält die Palette, Standard stellt zurück', async ({ page }) => {
  const errors = await gaertnern(page);
  await darst(page);
  await Promise.all([page.waitForNavigation(), page.click('#dsPal [data-v=acht]')]);
  await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('acht');
  await page.reload(); await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('acht');
  await page.evaluate(() => window.__api.uiMode('cozy')); await darst(page);
  await expect(page.locator('#dsPal [data-v=acht]')).toHaveAttribute('aria-pressed', 'true');
  await Promise.all([page.waitForNavigation(), page.click('#dsPal [data-v=standard]')]);
  await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('standard');
  expect(errors).toEqual([]);
});

test('Figur antippen öffnet das Objektmenü, „Aussehen ändern“ den Editor; „Figur anpassen“ in Mehr', async ({ page }) => {
  const errors = await gaertnern(page);
  await page.evaluate(() => { window.__api.figAt(0, 1.8); window.__st.follow = false; });
  await page.waitForTimeout(250);
  const xy = await page.evaluate(() => window.__api.tx((o) => { const [x, y] = o.proj(o.FIG.x, 0.45, o.FIG.z), r = document.querySelector('#stage').getBoundingClientRect(); return { x: x + r.left, y: y + r.top }; }));
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#objMenu')).toBeVisible();
  await expect(page.locator('#objMenu [data-o=chr]')).toHaveText('Aussehen ändern');
  expect(await page.locator('#objMenu .omB').first().getAttribute('data-o')).toBe('chr');
  await page.click('#objMenu [data-o=chr]');
  await expect(page.locator('#dlg .chrEd')).toBeVisible();
  await page.click('#dlg [data-x=close]');
  await page.locator('[data-act=czMehr]').first().click();
  await page.locator('#dlg [data-m=chrEdit]').click();
  await expect(page.locator('#dlg .chrEd')).toBeVisible();
  expect(errors).toEqual([]);
});
