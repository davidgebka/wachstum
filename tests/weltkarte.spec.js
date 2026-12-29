// Weltkarte und „Meine Gärten“: Orte, Jahre, was heute heißt
const { test, expect } = require('@playwright/test');
const { open, openCozy } = require('./helpers');
const { rechner } = require('./rechnen');

const HANDY = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };

test('Karte (E31): jeder Garten heißt nach seiner Region, die Infokarte nennt deutsch Region und Land', async () => {
  const n = await rechner().evaluate(() => window.__api.tx((o) => Object.fromEntries(o.WELT_REG.map((r) => [r.k, o.weltDe(r)]))));
  expect(n).toMatchObject({ sued: 'Deutschland', lig: 'Ligurien, Italien', jp: 'Tōhoku, Japan', is: 'Südisland, Island', nyc: 'USA', xoc: 'Mexiko' });
});

test('Der Gartenname führt zum eigenen Garten, umbenennen gilt sofort, von dort geht es zur Weltkarte', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.click('#weltBtn'); await page.click('#dlg [data-gt="garten"]'); await expect(page.locator('#dlg #gdName')).toBeVisible();
  await page.fill('#gdName', 'Hinterm Haus'); await page.press('#gdName', 'Enter');
  await expect(page.locator('#dlgT')).toHaveText('Hinterm Haus'); await expect(page.locator('#ortN')).toHaveText('Hinterm Haus');
  await page.click('#dlg [data-x=close]'); await page.click('#weltBtn'); await page.click('#gdWelt');
  await expect(page.locator('.wkMap')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Weltkarte zeigt genau die spielbaren Gärten in Landessprache, keine geplanten', async ({ page }) => {
  await openCozy(page);
  await page.evaluate(() => window.__api.open('welt'));
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('.wkMap')).toBeVisible();
  const labels = await page.locator('.wkPin .wkLbl').allTextContents();
  expect([...new Set(labels)].sort()).toEqual(['Süddeutschland', 'Liguria', '東北', 'Suðurland', 'New York', 'Xochimilco'].sort());
  await expect(page.locator('.wkZ-lush')).toHaveCount(1);
  await expect(page.locator('.wkZ-dry')).toHaveCount(1);
  await expect(page.locator('.wkZ-ice')).toHaveCount(1);
  await expect(page.locator('.wkBerge > g').first()).toHaveCount(1);
  await expect(page.locator('.wkInfoPop .wkKlima')).toBeVisible();
  for (const k of ['lig', 'jp', 'is', 'nyc', 'xoc']) { await page.locator('.wkPin[data-wk="' + k + '"] .wkLbl').click(); await expect(page.locator('#wkGo')).toBeVisible(); await expect(page.locator('.wkInfoPop .wkKlima')).toBeVisible(); }
});

test('Ein ruhender Garten (wip) steht in keiner Karte und keiner Liste, auch wenn er angefangen ist; sein Spielstand bleibt, und wer dort ist, kommt weg', () => {
  const orte = "JSON.stringify(weltListe().map((r) => r.k))", listen = "gartenListe('sued') + nbKarte()";
  const dort = rechner({ region: 'wid' }), lies = (p, x) => p.jetzt((q) => window.__E(q), x);
  expect(JSON.parse(lies(dort, orte))).toContain('wid'); expect(lies(dort, listen)).toContain('Du bist hier'); expect(lies(dort, listen)).toContain('data-geh="sued"');
  const alt = JSON.stringify({ st: { year: 2020, day: 200 }, day: 200, gard: { beds: [{}] } }), p = rechner({ speicher: { 'wachstum-garten-wid': alt } });
  expect(JSON.parse(lies(p, orte))).toEqual(['sued', 'lig', 'jp', 'is', 'nyc', 'xoc']); expect(lies(p, listen)).not.toContain('Widou');
  lies(p, 'save()'); expect(lies(p, "store.getItem('wachstum-garten-wid')")).toBe(alt);
});

test('Heute ist der Tag, bis zu dem gespielt wurde; nur wer vorausschaut, sieht eine Vorschau', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), schild = page.locator('#badge');
  await page.evaluate(() => { window.__st.day = 237; window.__st.speed = 0.01; }); await page.waitForTimeout(400);
  await page.evaluate(() => { window.__st.speed = 0; window.__api.uiMode('plan'); }); await expect(schild).toBeHidden();
  await page.evaluate(() => { window.__st.day = 247; }); await expect(schild).toHaveText('Vorschau · 10 Tage voraus');
  await page.evaluate(() => document.querySelector('#toToday').click()); await expect(schild).toBeHidden(); expect(await page.evaluate(() => Math.floor(window.__st.day))).toBe(237);
  expect(errors).toEqual([]);
});

test('Jede Region hat ihr Startjahr, ein Garten von früher behält Tag und Gartenjahr und zeigt das neue Jahr', () => {
  const jahre = { sued: 2020, lig: 1990, jp: 1980, nyc: 1970, is: 2030, xoc: 1490 };
  for (const [region, j] of Object.entries(jahre)) {
    const page = rechner({ region }), lies = () => JSON.parse(page.jetzt(() => window.__E('JSON.stringify([jahrZ(st.year), gartenJahr(), Math.floor(st.day), weltJahr(WELT_REG.find((r) => r.k === REGK))])')));
    expect(lies().filter((_, i) => i !== 2)).toEqual([j, 1, j]);
    page.jetzt(() => { window.__E('st.year += 2; st.day = 140; save()'); }); page.neuLaden();
    expect(lies()).toEqual([j + 2, 3, 140, j + 2]);
  }
});

test.describe('Weltkarte am Handy', () => {
  test.use(HANDY);
  test('Passt auf einen Bildschirm, läuft ohne Ende rundum, kein „bald“; in „Meine Gärten“ rollt nur die Liste', async ({ page }) => {
    const errors = await open(page, { stufe: 'cozy' }), D = page.locator('#dlg'), roll = () => page.evaluate(() => { const w = document.querySelector('.wkRoll'); return [w.scrollLeft, w.scrollWidth / 3]; });
    const passt = () => page.evaluate(() => ['#dlg', '#dlgIn'].every((s) => { const e = document.querySelector(s); return e.scrollHeight <= e.clientHeight + 1; }));
    await page.evaluate(() => { window.__api.open('welt'); }); await expect(D.locator('.wkInfoPop')).toBeInViewport({ ratio: 1 });
    expect(await passt()).toBe(true); await expect(D).not.toContainText(/bald/i); await expect(D.locator('[data-wk][tabindex="0"]')).toHaveCount(6);
    for (let i = 0; i < 6; i++) { await page.evaluate(() => { document.querySelector('.wkRoll').scrollLeft -= 700; }); await page.waitForTimeout(120); const [x, w] = await roll(); expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(2 * w + 1); }
    await page.tap('#wkMineBtn'); await expect(page.locator('#dlgT')).toHaveText('Meine Gärten'); expect(await passt()).toBe(true);
    await expect(D.locator('.wkCard').first()).toContainText('2020'); await expect(D.getByText('Meine Gärten')).toHaveCount(1); expect(errors).toEqual([]);
  });
});
