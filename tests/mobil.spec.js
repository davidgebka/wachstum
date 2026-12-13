// Handy: Tabs, Chips in einer Zeile, Dialoge passen auf den Bildschirm
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test('Handy-Ansicht: Tabs und Zeit-Bereich', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('.tabs')).toBeVisible();
  const tops = await page.evaluate(() => [...document.querySelectorAll('.chip')].filter((c) => c.offsetParent).map((c) => Math.round(c.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await page.locator('#tTime').click();
  await expect(page.locator('#wheel')).toBeVisible();
  await page.locator('#tPlant').click();
  await page.evaluate(() => { window.__st.day = 110; window.__api.open('sill'); });
  const box = await page.locator('#dlg').boundingBox();
  expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

test('Handy im Cozy-Modus: Panel, Jahreszeiten, Figuren-Editor passen', async ({ page }) => {
  const errors = await open(page);
  await page.click('#modeSeg [data-m=cozy]');
  await page.click('[data-act=chrEdit]');
  await page.waitForSelector('#chrPrev');
  const box = await page.locator('#dlg').boundingBox();
  expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
  await page.click('#dlg [data-x=close]');
  // Frage nach dem Gießen passt ebenfalls aufs Handy
  await page.evaluate(() => { window.__st.wAsk = 0; for (let d = 120; d < 300; d++) { window.__api.czNewDay(d); if (window.__st.wAsk) break; } });
  await page.waitForSelector('#dlg [data-w=self]');
  expect((await page.locator('#dlg').boundingBox()).width).toBeLessThanOrEqual(page.viewportSize().width);
  await page.click('#dlg [data-w=self]');
  // Werkzeuge, Korb und Anleitung passen neben die Bühne
  for (const s of ['#czTools', '#czKorb']) { const b = await page.locator(s).boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(page.viewportSize().width); }
  await expect(page.locator('#czNav')).toBeVisible();
  await expect(page.locator('.czCards, .czCalm').first()).toBeVisible();
  const wide = await page.evaluate(() => document.querySelector('#secPlant').scrollWidth - document.querySelector('#secPlant').clientWidth);
  expect(wide).toBeLessThanOrEqual(1);
  await page.locator('#tTime').click();
  await expect(page.locator('#czBar')).toBeVisible();
  await page.click('.czTempo [data-cs="1"]');
  expect(await page.evaluate(() => window.__st.speed)).toBe(1);
  expect(errors).toEqual([]);
});

test('Handy: Säen ohne Scrollen, Samentüten und Leiste im Bild', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; const x = document.querySelector('#coachX'); if (x) x.click(); });
  const f = await page.evaluate(() => window.__api.tx((o) => { const d = Math.floor(window.__st.day); const c = o.cells.find((c) => !o.phaseOf(c, d)); return { k: c.k, b: c.b.n }; }));
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(500);
  await page.locator('[data-act=czPick]').scrollIntoViewIfNeeded();
  await page.click('[data-act=czPick]');
  const vp = page.viewportSize();
  const inView = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return b && b.y >= 0 && b.y + b.height <= vp.height && b.x >= 0 && b.x + b.width <= vp.width + 1; };
  expect(await inView('#seedSheet .pk')).toBe(true);
  expect(await inView('#seedSheet .ssX')).toBe(true);
  await page.locator('#seedSheet .pk').first().click();
  for (const s of ['#brushRow', '#brushAll', '#brushOff']) expect(await inView(s)).toBe(true);
  expect(await inView('#backG')).toBe(true);
  expect(errors).toEqual([]);
});
