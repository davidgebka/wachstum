// Runde 15 (Roadmap Phase 7): Info-Knopf mit Version, Neuerungen und Plan
const { test, expect } = require('@playwright/test');
const { open, menue } = require('./helpers');

test('Info-Knopf: Version, Neues, frühere Versionen, Geplantes; Punkt nur bei einer neuen Version', async ({ page }) => {
  const errors = await open(page);
  // erster Besuch: kein Punkt
  await expect(page.locator('#infoBtn')).toBeVisible();
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  // Am Rechner schließt der Griff das Blatt, und ein Zeichen unten holt es zurück
  await page.click('#sheetTog'); await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('#sheetTog')).toBeHidden();
  await page.click('#tHeute'); await expect(page.locator('#secPlant')).toBeVisible();
  await menue(page, 'info');
  const ver = await page.evaluate(() => window.__api.tx((o) => o.INFO.version));
  await expect(page.locator('#dlg')).toContainText('Wachstum ' + ver);
  await expect(page.locator('#dlg')).toContainText('Neu in dieser Version');
  await expect(page.locator('#dlg')).toContainText('Geplant');
  await page.click('#dlg .infoOld summary');
  await expect(page.locator('#dlg .infoOld')).toContainText('Version 0.14');
  await page.click('#dlg [data-x=close]');
  // ein Spielstand, der eine ältere Version gesehen hat, bekommt den Punkt; Öffnen löscht ihn und bleibt gespeichert
  await page.evaluate(() => { window.__st.infoSeen = '0.14'; window.__api.tx((o) => o.infoDot()); });
  await expect(page.locator('#infoBtn')).toHaveClass(/neu/);
  await menue(page, 'info'); await page.click('#dlg [data-x=close]');
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(500);
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  expect(await page.evaluate(() => window.__st.infoSeen)).toBe(ver);
  expect(errors).toEqual([]);
});
