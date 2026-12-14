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

test('Handy: untere Leiste wegklappen zum Zuschauen, bleibt gespeichert, Beet antippen holt sie zurück', async ({ page }) => {
  const errors = await open(page);
  const stageH = () => page.evaluate(() => document.querySelector('#stage').getBoundingClientRect().height);
  const h0 = await stageH();
  await expect(page.locator('#sheetTog')).toBeVisible();
  await expect(page.locator('#sheetTog')).toHaveAttribute('aria-expanded', 'true');
  await page.click('#sheetTog');
  await expect(page.locator('#sheetTog')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#modeSeg')).toBeHidden();
  await expect(page.locator('#secPlant')).toBeHidden();
  await expect(page.locator('#sheetTog')).toContainText('Leiste zeigen');
  await page.waitForTimeout(300);
  expect(await stageH()).toBeGreaterThan(h0 + 150); // der Garten bekommt den Platz
  // die Zeit läuft weiter
  await page.evaluate(() => { window.__st.speed = 1; }); const d0 = await page.evaluate(() => window.__st.day);
  await page.waitForTimeout(600); expect(await page.evaluate(() => window.__st.day)).toBeGreaterThan(d0);
  await page.evaluate(() => { window.__st.speed = 0; });
  // nach dem Neuladen bleibt sie eingeklappt
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(500);
  await expect(page.locator('#sheetTog')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#modeSeg')).toBeHidden();
  // nach oben wischen klappt aus, nach unten wieder ein
  const b = await page.locator('#sheetTog').boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx, cy - 60, { steps: 4 }); await page.mouse.up();
  await expect(page.locator('#modeSeg')).toBeVisible();
  const b2 = await page.locator('#sheetTog').boundingBox();
  await page.mouse.move(b2.x + b2.width / 2, b2.y + 8); await page.mouse.down(); await page.mouse.move(b2.x + b2.width / 2, b2.y + 80, { steps: 4 }); await page.mouse.up();
  await expect(page.locator('#modeSeg')).toBeHidden();
  // ein Beet antippen heißt: etwas tun wollen, die Leiste geht auf
  await page.evaluate(() => window.__api.focus(0, 0));
  await expect(page.locator('#modeSeg')).toBeVisible();
  await expect(page.locator('#sheetTog')).toHaveAttribute('aria-expanded', 'true');
  expect(errors).toEqual([]);
});
