// Spielbarkeit am Handy und im Tutorial (v0.43): Fehler, die beim großen Durchspielen aufgefallen sind.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
test.use({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true });

test('Handy: die Stufenwahl bleibt in allen Stufen und bei zugeklappter Leiste an derselben Stelle; quer bleibt Platz für den Inhalt', async ({ page }) => {
  const errors = await open(page), ort = async () => { const b = await page.locator('#modeSeg').boundingBox(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width)]; };
  const start = await ort();
  for (const zu of [0, 1]) for (const m of ['cozy', 'hilf', 'watch', 'plan']) {
    await page.tap('#modeSeg [data-m=' + m + ']'); await expect(page.locator('#modeSeg [data-m=' + m + ']')).toHaveAttribute('aria-pressed', 'true');
    if (zu && m === 'cozy') { const g = await page.locator('#sheetTog').boundingBox(); await page.mouse.move(g.x + 150, g.y + 10); await page.mouse.down(); await page.mouse.move(g.x + 150, g.y + 90); await page.mouse.up(); await expect(page.locator('body')).toHaveClass(/sheetMin/); await expect.poll(() => page.evaluate(() => document.querySelector('aside').offsetHeight)).toBeLessThan(60); /* kein leerer Rest unter dem Griff */ }
    expect(await ort(), m + zu).toEqual(start);
  }
  // Wetter und Datum oben dürfen den Garten nicht verschieben
  const mitte = (d) => page.evaluate((t) => { window.__st.day = t; window.__api.tx((o) => o.refresh(true)); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { const p = window.__api.xyOf(0, 0); r([Math.round(p.x), Math.round(p.y)]); }))); }, d);
  let m0; await expect.poll(async () => { const m = await mitte(20), g = String(m) === String(m0); m0 = m; return g; }, { intervals: [500] }).toBe(true); // die Kamera ist angekommen
  for (const d of [100, 171, 262, 340]) expect(await mitte(d), 'Tag ' + d).toEqual(m0);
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
  // Etappe X (X2): erst darf man der Figur zusehen, dann kommt das Wetter und danach das Gießen an einem trockenen Tag
  await expect(page.locator('#coach')).toContainText('2 von 8', { timeout: 20000 }); await page.locator('#coachOk').tap();
  await expect(page.locator('#coach')).toContainText('3 von 8', { timeout: 60000 });
  await page.locator('.czBed.kennZeig').tap(); await expect(page.locator('.czAct[data-t=water]')).toHaveClass(/kennZeig/);
  expect(errors).toEqual([]);
});

test('Platzwahl: Vorschlag liegt da, Griff ändert die Größe, Ziehen verschiebt, ein Tipp in die grüne Fläche findet immer Platz', async ({ page }) => {
  const errors = await open(page), pick = () => page.evaluate(() => window.__api.tx((o) => o.treePlace() && o.treePlace().pick)), zug = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); };
  const ruhig = async () => { let a; await expect.poll(async () => { const b = JSON.stringify(await page.locator('.griff').first().boundingBox()), g = a === b; a = b; return g; }, { intervals: [400] }).toBe(true); };
  await page.evaluate(() => window.__api.tx((o) => o.nutzPlaceStart('huhn'))); await expect(page.locator('#placeGo')).toBeVisible(); await ruhig();
  const p0 = await pick(); let fl = p0.b * p0.t;
  for (const i of [0, 1, 2, 3]) { // mindestens eine Ecke hat Luft nach außen
    const q = await page.locator('.griff').nth(i).boundingBox(), m = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), await pick()), x = q.x + 22, y = q.y + 22; await zug(x, y, (x - m.x) * 0.8, (y - m.y) * 0.8);
  }
  const p1 = await pick(); expect(p1.b * p1.t).toBeGreaterThan(fl + 0.5);
  // die Ecken nach innen ziehen: nie kleiner als erlaubt
  await ruhig(); const g = await page.locator('.griff').nth(2).boundingBox(), m = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), p1); await zug(g.x + 22, g.y + 22, m.x - g.x - 22, m.y - g.y - 22);
  const p2 = await pick(); expect(p2.b * p2.t).toBeLessThan(p1.b * p1.t); expect(p2.b).toBeGreaterThanOrEqual(await page.evaluate(() => window.__api.tx((o) => o.NUTZ.huhn.mass[0])));
  // verschieben: jeder grüne Platz ist mit einem Tipp erreichbar, die Größe bleibt
  const fehl = await page.evaluate(() => window.__api.tx((o) => { const L = o.treePlace().liste; return L.filter((q, i) => i % 7 === 0 && !o.pzNahe(q.x, q.z)).length + (L.length ? 0 : 999); })); expect(fehl).toBe(0);
  await ruhig(); const m2 = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), p2); await zug(m2.x, m2.y, 25, 12); const p3 = await pick(); expect([p3.b, p3.t]).toEqual([p2.b, p2.t]);
  await page.tap('#placeOff'); await expect(page.locator('#griffe')).toBeHidden(); expect(errors).toEqual([]);
});

test('Rangfolge: Menü deckt die Schublade ab, Meldung steht oben, feste Knöpfe und Sprechblase sind so lange weg', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), r = (s) => page.locator(s).boundingBox();
  // eine Karte, die gerade offen ist, wartet hinter dem Menü und kommt danach wieder
  await page.evaluate(() => { document.querySelector('#awayIn').innerHTML = '<h2>Ein Vogel ist da</h2>'; const k = document.querySelector('#away'); if (!k.open) k.show(); window.__api.objOpen('shed'); window.__api.tx((o) => o.toast('Ziel erreicht: Test', null, null, 60000, true)); });
  await expect(page.locator('#objMenu')).toBeVisible(); await expect(page.locator('#toast')).toHaveClass(/on/);
  const m = await r('#objMenu'), a = await r('aside'), f = await r('#app > .asHead'), n = await r('#weltBtn');
  expect(m.y).toBeLessThanOrEqual(a.y + 2); expect(Math.abs(m.y + m.height - f.y)).toBeLessThan(3); expect([m.x, m.width]).toEqual([0, 393]);
  for (const s of ['#schnell', '#bubble', '#zentr', '#away']) await expect(page.locator(s)).toBeHidden();
  await expect.poll(async () => { const t = await r('#toast'); return t.y > n.y + n.height && t.y + t.height < m.y; }).toBe(true);
  await page.tap('#objMenu .omX'); await expect(page.locator('#schnell')).toBeVisible(); await expect(page.locator('#away')).toBeVisible(); expect(errors).toEqual([]);
});
test('Oben am Handy: Name in einer Reihe mit den runden Knöpfen, darunter Tempo und Wetter; der Tempo-Knopf geht Pause, Spielen, Schnell durch', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), r = (s) => page.locator(s).boundingBox(), tempo = () => page.evaluate(() => window.__st.speed), b = page.locator('#tempoBtn');
  const n = await r('#weltBtn'), h = await r('#czHome'), t = await r('#tempoBtn'), w = await r('#dateLine');
  expect(Math.abs(n.y + n.height / 2 - h.y - h.height / 2)).toBeLessThan(2); expect(n.x + n.width).toBeLessThan(h.x); expect(t.y).toBeGreaterThanOrEqual(n.y + n.height); expect(w.x).toBeGreaterThan(t.x + t.width);
  await expect(b).toHaveClass('steht'); const war = [];
  for (let q = 0; q < 3; q++) { await b.tap(); war.push(await tempo()); } expect(war).toEqual([0.05, 1, 0]);
  // auch beim Zuschauen bleibt die Zeit stehen, wenn man sie anhält
  await page.click('#modeSeg [data-m=watch]'); await expect.poll(tempo).toBe(0.05); await b.tap(); await b.tap(); await page.waitForTimeout(4000); expect(await tempo()).toBe(0);
  await page.click('#czViewTog'); const az = () => page.evaluate(() => window.__st.az), a = await az(); await page.tap('#vLinks'); await expect.poll(az).not.toBe(a); expect(errors).toEqual([]);
});
