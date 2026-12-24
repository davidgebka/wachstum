// Handy: Tabs, Chips in einer Zeile, Dialoge passen auf den Bildschirm
const { test, expect } = require('@playwright/test');
const { open, reiter, menue, stufe } = require('./helpers');

test('Handy-Ansicht: Tabs und Zeit-Bereich', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('.sideTabs')).toBeVisible();
  const tops = await page.evaluate(() => [...document.querySelectorAll('.chip')].filter((c) => c.offsetParent).map((c) => Math.round(c.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await page.locator('#tTime').click();
  await expect(page.locator('#wheel')).toBeVisible();
  await reiter(page, 'heute');
  await page.evaluate(() => { window.__st.day = 110; window.__api.open('sill'); });
  const box = await page.locator('#dlg').boundingBox();
  expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

test('Handy im Cozy-Modus: Panel, Jahreszeiten, Figuren-Editor passen', async ({ page }) => {
  const errors = await open(page);
  await stufe(page, 'cozy');
  await menue(page, 'chrEdit');
  await page.waitForSelector('#chrPrev');
  const box = await page.locator('#dlg').boundingBox();
  expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
  await page.click('#dlg [data-x=close]');
  // Frage nach dem Gießen passt ebenfalls aufs Handy
  await page.evaluate(() => { window.__st.wAsk = 0; for (let d = 120; d < 300; d++) { window.__api.czNewDay(d); if (window.__st.wAsk) break; } });
  await page.waitForSelector('#away [data-w=self]');
  expect((await page.locator('#away').boundingBox()).width).toBeLessThanOrEqual(page.viewportSize().width);
  await page.click('#away [data-w=self]');
  // Navigation, Korb und Anleitung passen ins Bild
  for (const s of ['.sideTabs']) { const b = await page.locator(s).boundingBox(); expect(b.x + b.width).toBeLessThanOrEqual(page.viewportSize().width); }
  await expect(page.locator('#czNav')).toBeVisible();
  await reiter(page, 'heute'); await expect(page.locator('.czCards, .czCalm').first()).toBeVisible();
  const wide = await page.evaluate(() => document.querySelector('#secPlant').scrollWidth - document.querySelector('#secPlant').clientWidth);
  expect(wide).toBeLessThanOrEqual(1);
  await page.locator('#tTime').click();
  await expect(page.locator('#czBar')).toBeVisible();
  await page.click('.tempo [data-s="1"]');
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
  await page.click('#kurz [data-act=czPick]');
  const vp = page.viewportSize();
  const inView = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return b && b.y >= 0 && b.y + b.height <= vp.height && b.x >= 0 && b.x + b.width <= vp.width + 1; };
  expect(await inView('#seedSheet .pk')).toBe(true);
  expect(await inView('#seedSheet .ssX')).toBe(true);
  await page.locator('#seedSheet .pk').first().click();
  for (const s of ['#brushRow', '#brushAll', '#brushOff']) expect(await inView(s)).toBe(true);
  expect(await inView('#backG')).toBe(true);
  expect(errors).toEqual([]);
});

test('Handy: das Blatt lässt sich mit dem Griff ziehen, die Zeit läuft dabei weiter', async ({ page }) => {
  const errors = await open(page), griff = page.locator('#sheetTog'), wisch = async (dy) => { const g = await griff.boundingBox(); await page.mouse.move(g.x + g.width / 2, g.y + 12); await page.mouse.down(); await page.mouse.move(g.x + g.width / 2, g.y + 12 + dy, { steps: 4 }); await page.mouse.up(); };
  await expect(griff).toBeHidden(); await reiter(page, 'garten'); await expect(griff).toHaveAttribute('data-sheet', 'half');
  await wisch(-70); await expect(griff).toHaveAttribute('data-sheet', 'full'); await wisch(70); await expect(griff).toHaveAttribute('data-sheet', 'half');
  await wisch(70); await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('#modeBtn')).toBeVisible();
  await page.evaluate(() => { window.__st.speed = 1; }); const d0 = await page.evaluate(() => window.__st.day);
  await expect.poll(() => page.evaluate(() => window.__st.day)).toBeGreaterThan(d0);
  expect(errors).toEqual([]);
});

// Etappe 2: der Stufen-Umschalter und das Tutorial passen aufs Handy
test('Handy: Modus-Knopf und Tutorial-Hinweis passen', async ({ page }) => {
  const errors = await open(page, { keepTour: true, before: (p) => p.addInitScript(() => { if (sessionStorage.getItem('e2m')) return; sessionStorage.setItem('e2m', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } }) });
  const sp = '/tmp/claude-0/s/558714341856/scratchpad/';
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=fresh]');
  await page.waitForTimeout(500);
  const w = page.viewportSize().width;
  const r = await page.locator('#modeBtn').boundingBox(); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(w); expect(r.height).toBeGreaterThanOrEqual(44); await expect(page.locator('#modeBtn')).toHaveAttribute('aria-label', /Gärtnern/); await expect(page.locator('#infoBtn')).toBeVisible(); // Menü bleibt auch in der Einführung erreichbar
  await page.screenshot({ path: sp + 'e2-umschalter-handy.png' });
  // gesperrt: ein Tipp auf „Planen“ tut nichts und sagt, woran es liegt
  await page.locator('#modeBtn').click({ force: true });
  await expect(page.locator('#toast')).toContainText('kommt im Tutorial');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy');
  const c = await page.locator('#coach').boundingBox();
  expect(c.x).toBeGreaterThanOrEqual(0); expect(c.x + c.width).toBeLessThanOrEqual(w);
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen', 'giessen', 'wetter', 'rast', 'ernten', 'kompost', 'baeume', 'planen'] }; document.body.appendChild(document.createElement('i')); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: sp + 'e2-tutorial-handy-planen.png' });
  await page.locator('#modeBtn').click(); await expect.poll(() => page.evaluate(() => [window.__api.stufe(), window.__api.tut().tut])).toEqual(['plan', null]);
  expect(errors).toEqual([]);
});

test('Handy (X11): die erste Aufgabe ist ganz zu sehen, die Zeichen stehen in einer Reihe, „Zeit“ zeigt, was ansteht', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { window.__st.chrAuto = 0; window.__st.speed = 0; });
  await reiter(page, 'heute'); await page.waitForTimeout(600);
  const [panel, karte] = [await page.locator('#secPlant').boundingBox(), await page.locator('#secPlant .czCard').first().boundingBox()];
  expect(karte.y + karte.height).toBeLessThanOrEqual(panel.y + panel.height + 1);
  const ys = await page.evaluate(() => [...document.querySelectorAll('.sideTabs button')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width)]; }));
  expect(new Set(ys.map((y) => y[0])).size).toBe(1); ys.forEach((y) => expect(y[1]).toBeGreaterThanOrEqual(44));
  await reiter(page, 'zeit'); await expect(page.locator('#zeitAnst')).toBeVisible();
  const tempo = await page.locator('.tempo').boundingBox(), leiste = await page.locator('#secTime').boundingBox(); expect(tempo.y + tempo.height).toBeLessThanOrEqual(leiste.y + leiste.height);
  await page.click('#zeitAnst'); await expect(page.locator('.sideTabs [data-st=heute]')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});
