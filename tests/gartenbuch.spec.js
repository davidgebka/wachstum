// Gartenbuch: Steckbriefe, Reiter, Ziele
const { test, expect } = require('@playwright/test');
const { open, openCozy } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

test('Gartenbuch hat 9 Reiter und gliedert Ziele in Können / Garten / Region', async ({ page }) => {
  await openCozy(page);
  await page.evaluate(() => window.__api.open('nbuch'));
  await expect(page.locator('#dlgT')).toContainText('Gartenbuch');
  await expect(page.locator('.nbTabs [role="tab"]')).toHaveCount(9);
  await page.locator('.nbTabs [data-nbt="pilze"]').click();
  await expect(page.locator('.nbPane')).toContainText('Boletus edulis');
  await page.locator('.nbTabs [data-nbt="ziele"]').click();
  const headings = await page.locator('.nbPane h3').allTextContents();
  expect(headings.some((h) => h.startsWith('Können'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Garten'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Region'))).toBe(true);
});

test('Gartenbuch: jede Pflanze und jeder Baum jeder Region hat einen Steckbrief', async () => {
  for (const region of REGIONEN) expect(await rechner({ region }).evaluate(() => window.__api.tx((o) => o.kultListe().concat(o.baumArten(), Object.keys(o.REG.gaeste).filter((k) => typeof o.REG.gaeste[k] !== 'string')).filter((k) => !(o.PFLBUCH[k] && o.PFLBUCH[k].l && o.PFLBUCH[k].h && o.PFLBUCH[k].t.length > 60))))).toEqual([]);
});

test('Gartenbuch: alle Reiter, Steckbrief, Plan im Kalender, Figur wechseln', async ({ page }) => {
  const errors = await open(page), tab = (k) => page.click('[data-nbt="' + k + '"]'), T = page.locator('#dlg');
  await page.evaluate(() => window.__api.open('nbuch')); await expect(T.locator('h2')).toHaveText('Gartenbuch');
  await page.click('[data-nbk="T"]'); await expect(T).toContainText('Solanum lycopersicum'); await expect(T).toContainText('Schlechte Nachbarn');
  await tab('tiere'); await expect(T).toContainText('Mauerbiene'); await tab('rezepte'); await expect(T).toContainText('Rezepten freigeschaltet');
  await tab('kalender'); expect(await page.locator('.nbKal rect').count()).toBeGreaterThan(3); await page.click('[aria-label="Monat vor"]'); await expect(T).toContainText('Säen und pflanzen');
  await tab('karte'); await expect(T).toContainText('Hier bist du gerade'); await tab('ziele'); await expect(T).toContainText('Zielen erreicht');
  await tab('kalender'); await page.click('.nbPane [data-act=jour]'); await expect(T.locator('h2')).toContainText('Tagebuch'); await page.keyboard.press('Escape');
  await page.evaluate(() => window.__api.open('nbuch')); await tab('freunde'); await page.click('[data-nbneu]'); await expect(T.locator('h2')).toHaveText('Figur anpassen'); await page.keyboard.press('Escape');
  await page.evaluate(() => window.__api.open('nbuch')); await tab('freunde'); await expect(page.locator('.nbFr')).toHaveCount(2); await page.click('[data-nbf="1"]'); await expect(page.locator('.nbFr.yes canvas')).toHaveAttribute('data-fig', '1');
  expect(errors).toEqual([]);
});
