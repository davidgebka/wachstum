// Etappe F7 (docs/11-roadmap.md): Gartenbuch und Freundschaftsbuch
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open } = require('./helpers');

test('Gartenbuch: jede Pflanze und jeder Baum jeder Region hat einen Steckbrief', async () => {
  for (const region of ['sued', 'lig', 'jp']) expect(await rechner({ region }).evaluate(() => window.__api.tx((o) => o.kultListe().concat(o.baumArten(), Object.keys(o.REG.gaeste).filter((k) => typeof o.REG.gaeste[k] !== 'string')).filter((k) => !(o.PFLBUCH[k] && o.PFLBUCH[k].l && o.PFLBUCH[k].h && o.PFLBUCH[k].t.length > 60))))).toEqual([]);
});

test('Freundschaftsbuch: neue Figur, Wechsel zurück, Aussehen bleibt bei der Figur, übersteht Neuladen und Regionswechsel', async () => {
  const r = rechner({}), eins = await r.evaluate(() => { const st = window.__st, A = window.__api; st.chr = Object.assign({}, st.chr, { name: 'Alma', own: true, hair: 1 }); A.save(); const a = st.figId; A.cmd('figNeu'); st.chr.name = 'Bruno'; A.save(); const b = st.figId; A.cmd('figWechsel', a); return { a, b, name: st.chr.name, hair: st.chr.hair, figs: st.figs.map((f) => f.c.name), selbst: A.cmd('figWeg', a) }; });
  expect(eins).toEqual({ a: 1, b: 2, name: 'Alma', hair: 1, figs: ['Alma', 'Bruno'], selbst: false });
  const zwei = await r.neuLaden((g, p) => { p.reg = 'jp'; }).evaluate(() => { const st = window.__st, A = window.__api, v = [st.figs.map((f) => f.c.name), st.chr.name]; A.cmd('figWeg', 2); return v.concat([st.figs.length]); });
  expect(zwei).toEqual([['Alma', 'Bruno'], 'Alma', 1]);
});

test('Gartenbuch: alle Reiter, Steckbrief, Plan im Kalender, Figur wechseln', async ({ page }) => {
  const errors = await open(page), tab = (k) => page.click('[data-nbt="' + k + '"]'), T = page.locator('#dlg');
  await page.evaluate(() => window.__api.open('nbuch')); await expect(T.locator('h2')).toHaveText('Gartenbuch');
  await page.click('[data-nbk="T"]'); await expect(T).toContainText('Solanum lycopersicum'); await expect(T).toContainText('Schlechte Nachbarn');
  await tab('tiere'); await expect(T).toContainText('Mauerbiene'); await tab('rezepte'); await expect(T).toContainText('Rezepten freigeschaltet');
  await tab('kalender'); expect(await page.locator('.nbKal rect').count()).toBeGreaterThan(3); await page.click('[aria-label="Monat vor"]'); await expect(T).toContainText('Säen und pflanzen');
  await tab('karte'); await expect(T).toContainText('Hier bist du gerade'); await tab('ziele'); await expect(T).toContainText('Zielen erreicht');
  await tab('freunde'); await page.click('[data-nbneu]'); await expect(T.locator('h2')).toHaveText('Figur anpassen'); await page.keyboard.press('Escape');
  await page.evaluate(() => window.__api.open('nbuch')); await tab('freunde'); await expect(page.locator('.nbFr')).toHaveCount(2); await page.click('[data-nbf="1"]'); await expect(page.locator('.nbFr.yes canvas')).toHaveAttribute('data-fig', '1');
  expect(errors).toEqual([]);
});
