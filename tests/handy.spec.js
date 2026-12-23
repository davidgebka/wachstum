// Spielbarkeit am Handy und im Tutorial (v0.43): Fehler, die beim großen Durchspielen aufgefallen sind.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
test.use({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true });

test('Handy: die Stufenwahl bleibt in allen Stufen und bei zugeklappter Leiste an derselben Stelle; quer bleibt Platz für den Inhalt', async ({ page }) => {
  const errors = await open(page), ort = async () => { const b = await page.locator('#modeSeg').boundingBox(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width)]; };
  const start = await ort();
  for (const zu of [0, 1]) for (const m of ['cozy', 'hilf', 'watch', 'plan']) {
    await page.tap('#modeSeg [data-m=' + m + ']'); await expect(page.locator('#modeSeg [data-m=' + m + ']')).toHaveAttribute('aria-pressed', 'true');
    if (zu && m === 'cozy') { const g = await page.locator('#sheetTog').boundingBox(); await page.mouse.move(g.x + 150, g.y + 10); await page.mouse.down(); await page.mouse.move(g.x + 150, g.y + 90); await page.mouse.up(); await expect(page.locator('body')).toHaveClass(/sheetMin/); }
    expect(await ort(), m + zu).toEqual(start);
  }
  // Wetter und Datum oben dürfen den Garten nicht verschieben
  const mitte = (d) => page.evaluate((t) => { window.__st.day = t; window.__api.tx((o) => o.refresh(true)); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { const p = window.__api.xyOf(0, 0); r([Math.round(p.x), Math.round(p.y)]); }))); }, d);
  const m0 = await mitte(20); for (const d of [100, 171, 262, 340]) expect(await mitte(d), 'Tag ' + d).toEqual(m0);
  await page.setViewportSize({ width: 800, height: 360 });
  await expect.poll(() => page.evaluate(() => document.querySelector('#secPlant').clientHeight)).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test('Karte: ein Tipp daneben schließt eine Information, eine Frage bleibt stehen', async ({ page }) => {
  const errors = await open(page), karte = (h) => page.evaluate((x) => window.__api.tx((o) => o.karte(x)), h);
  await karte('<h2 id="awayT">Info</h2>'); await expect(page.locator('#away')).toBeVisible();
  await page.touchscreen.tap(200, 700); await expect(page.locator('#away')).toBeHidden();
  await karte('<h2 id="awayT">Frage</h2><button data-w="self">Ja</button>');
  await page.touchscreen.tap(200, 700); await page.waitForTimeout(200); await expect(page.locator('#away')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Tutorial: auch eine mehrjährige Pflanze zählt als gesät, danach zeigt es auf „Gießen“', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.locator('#tour [data-m=cozy]').tap(); await page.locator('#tour button').first().tap();
  await page.locator('.czBed.kennZeig').tap(); await page.locator('[data-act=czPick].kennZeig').tap();
  if (!(await page.locator('.pk[data-ch=t]').count())) await page.locator('#seedSheet button', { hasText: 'Alle' }).tap();
  await page.locator('.pk[data-ch=t]').first().tap(); // Thymian
  await expect(page.locator('#coach')).toContainText('2 von 8'); await expect(page.locator('.czAct[data-t=water]')).toHaveClass(/kennZeig/);
  expect(errors).toEqual([]);
});

test('Planen: jede Kultur lässt sich in jedem Alter öffnen', async () => {
  for (const region of ['sued', 'lig', 'jp']) {
    const p = rechner(region === 'sued' ? {} : { region });
    expect(await p.evaluate(() => window.__api.tx((o) => { // plWerte rechnet beim Zeichnen des Panels
      const s = window.__st, c = o.cells[0], bad = []; s.mode = 'plan'; s.lvl = 'plant'; s.sel = 0; s.bed = 0;
      Object.keys(o.WIN).forEach((k) => { const a = Math.max(1, o.WIN[k][0]); c.plan = []; if (!window.__api.cmd('plant', 0, k, a)) return; const q = c.plan[0]; if (!q) return; [1, 8, 20, 45, 90].forEach((n) => { s.day = Math.min(365, q.a + n); try { o.refresh(true); } catch (e) { bad.push(k + n + ' ' + e.message); } }); });
      return bad; })), region).toEqual([]);
  }
});
