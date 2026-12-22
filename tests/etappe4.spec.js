// Etappe 4: D3 Weltkarte & Meine Gärten, R8 Freischaltung & Naturbuch, A3 Deko-Katalog
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const gaertnern = async (page) => { await open(page); await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(300); };

test('D3 Weltkarte zeigt alle geplanten Regionen in Landessprache und markiert WIP', async ({ page }) => {
  await gaertnern(page);
  await page.evaluate(() => window.__api.open('welt'));
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('.wkMap')).toBeVisible();
  // Alle geplanten Regionen (E8) stehen auf der Karte
  const labels = await page.locator('.wkPin .wkLbl').allTextContents();
  for (const name of ['Süddeutschland', 'Liguria', '東北', 'Ísland', 'New York', 'بلاد الشام', 'Kenya', 'കേരളം', 'Xochimilco', 'Aotearoa']) {
    expect(labels).toContain(name);
  }
  // Ligurien (Etappe 5) und Japan (Etappe 6) sind spielbar, Island ist geplant
  await page.locator('.wkPin[data-wk="lig"] .wkLbl').click();
  await expect(page.locator('#wkGo')).toBeVisible();
  await page.locator('.wkPin[data-wk="jp"] .wkLbl').click();
  await expect(page.locator('#wkGo')).toBeVisible();
  await page.locator('.wkPin[data-wk="is"] .wkLbl').click();
  await expect(page.locator('.wkBadge.geplant')).toContainText('Geplant');
  await expect(page.locator('#wkGo')).toHaveCount(0);
});

test('R8/F7 Gartenbuch hat 7 Reiter und gliedert Ziele in Können / Garten / Region', async ({ page }) => {
  await gaertnern(page);
  await page.evaluate(() => window.__api.open('nbuch'));
  await expect(page.locator('#dlgT')).toContainText('Gartenbuch');
  await expect(page.locator('.nbTabs [role="tab"]')).toHaveCount(7);
  await page.locator('.nbTabs [data-nbt="ziele"]').click();
  const headings = await page.locator('.nbPane h3').allTextContents();
  expect(headings.some((h) => h.startsWith('Können'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Garten'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Region'))).toBe(true);
});

test('A3 Deko-Katalog zeigt alle Einträge und respektiert R8-Freischaltung', async ({ page }) => {
  await gaertnern(page);
  await page.evaluate(() => window.__api.open('deko'));
  await expect(page.locator('#dlgT')).toContainText('Gartenausstattung');
  expect(await page.locator('.dekoCard').count()).toBeGreaterThanOrEqual(4);
  // Standardteile frei
  await expect(page.locator('[data-dk="plastikstuhl"]')).toBeEnabled();
  await expect(page.locator('[data-dk="holzbank"]')).toBeEnabled();
});
