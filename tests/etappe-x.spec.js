// Etappe X „Erste Stunde“: was ein neuer Spieler in den ersten Minuten sieht. Schrittfolge des Tutorials: etappe2.spec.js, spass.spec.js.
const { test, expect } = require('@playwright/test');
const { open, reiter, amZiel } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

test('X8: jedes Ziel jeder Region sagt, wie man es erreicht, und „reif“ heißt nirgends „geerntet“', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => window.__api.tx((o) => ({ ohne: o.GOALS.filter((g) => { const w = o.zielWeg(g[0]); return !w || !w[0] || (w[1] && !o.ZIELHIN[w[1]]); }).map((g) => g[0]), ernte1: o.GOALS.find((g) => g[0] === 'ernte1') })));
    expect(r.ohne, region).toEqual([]);
    if (region !== 'is') expect(r.ernte1[1], region).toBe('Erntereif'); /* Island: „Grün unter Glas“ */ expect(r.ernte1[2], region).toMatch(/reif$/);
  }
});

test('Karte (E31): jeder Garten heißt nach seiner Region, die Infokarte nennt deutsch Region und Land', async () => {
  const n = await rechner().evaluate(() => window.__api.tx((o) => Object.fromEntries(o.WELT_REG.map((r) => [r.k, o.weltDe(r)]))));
  expect(n).toMatchObject({ sued: 'Deutschland', lig: 'Ligurien, Italien', jp: 'Tōhoku, Japan', is: 'Südisland, Island', nyc: 'USA', ke: 'Zentralkenia, Kenia', aot: 'Neuseeland' });
});

test('X6: Begrüßung nennt Ziel und Jahr, die Uhr steht bei den Fragen, das Tutorial endet in „Gärtnern“', async ({ page }) => {
  const errors = await open(page, { keepTour: true, startgarten: true });
  await expect(page.locator('#tour')).toBeVisible(); await expect(page.locator('#tourBox')).toContainText('Verlieren kannst du nicht');
  await page.evaluate(() => { window.__st.speed = 1; }); const d0 = await page.evaluate(() => window.__st.day);
  await page.waitForTimeout(1200); expect(await page.evaluate(() => window.__st.day)).toBe(d0);
  await page.click('.tourPick [data-m=cozy]'); await expect(page.locator('#tourX')).toContainText('nur Mehrjähriges bleibt stehen');
  await page.click('[data-g=take]');
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen'] }; });
  await expect(page.locator('#coach')).toContainText('der Garten gehört dir'); await expect(page.locator('#coachX')).toHaveCount(0);
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toBeHidden();
  expect(await page.evaluate(() => [window.__st.tut, window.__st.mode])).toEqual([null, 'cozy']);
  expect(errors).toEqual([]);
});

test('X7: einmalige Hinweise, immer nur einer, und nie ein zweites Mal', async ({ page }) => {
  const errors = await open(page, { keepTour: true, startgarten: true });
  await page.click('.tourPick [data-m=cozy]'); await page.click('[data-g=take]'); await page.click('#coachX');
  await page.evaluate(() => { const st = window.__st; st.chrAuto = 0; st.speed = 0; document.querySelector('#toast').classList.remove('on'); window.__api.tx((o) => { o.BIRDS.forEach((B) => { B.m.visible = true; }); }); });
  // reifes Beet geht vor; ohne reifes Beet kommt der Vogel
  const karte = page.locator('#away [data-einmal]');
  await expect(karte).toHaveCount(1, { timeout: 20000 }); const erste = await karte.getAttribute('data-einmal');
  expect(['ernte', 'vogel']).toContain(erste);
  expect(await page.evaluate((k) => !!window.__st.gloss['x_' + k], erste)).toBe(true);
  await page.keyboard.press('Escape'); await page.evaluate(() => { const b = document.querySelector('#away [data-x], #away .x'); if (b) b.click(); });
  await expect(page.locator('#away')).toBeHidden();
  await page.waitForTimeout(2500); await expect(page.locator('#away [data-einmal="' + erste + '"]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('X8: ein Ziel antippen zeigt den Weg und springt dorthin', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }); await reiter(page, 'heute');
  const li = page.locator('#secPlant li[data-ziel=nest]');
  await expect(li.locator('.zielB')).toHaveAttribute('aria-expanded', 'false');
  await li.locator('.zielB').click();
  await expect(li).toContainText('unter „Bauen“'); await expect(li.locator('.zielB')).toBeFocused();
  await li.locator('[data-zielhin]').click();
  await expect(page.locator('#dlg')).toContainText('Nistkasten aufhängen');
  expect(errors).toEqual([]);
});

test('X9: Gartenname und Ort führen zum eigenen Garten, umbenennen gilt sofort, von dort geht es zur Weltkarte', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.locator('#dateLine .ortT').click(); await expect(page.locator('#dlg #gdName')).toBeVisible();
  await page.fill('#gdName', 'Hinterm Haus'); await page.press('#gdName', 'Enter');
  await expect(page.locator('#dlgT')).toHaveText('Hinterm Haus'); await expect(page.locator('#ortN')).toHaveText('Hinterm Haus');
  await page.click('#dlg [data-x=close]'); await page.click('#weltBtn'); await page.click('#gdWelt');
  await expect(page.locator('.wkMap')).toBeVisible();
  expect(errors).toEqual([]);
});

test('X9: Sterne haben eine Erklärung, Warnung und Rezepttipp tragen verschiedene Zeichen, Fachwörter im Ziel sind erklärt', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  // im Testgarten ist alles belegt: ein Feld im Mai frei machen
  await page.evaluate(() => window.__api.focus(0)); await page.locator('.czCell').first().click(); await page.click('#secPlant [data-act=czClear]');
  await page.click('#secPlant [data-act=czPick]'); await expect(page.locator('#seedSheet .pkLeg')).toContainText('trägt hier reichlich');
  const all = page.locator('#seedSheet [data-act=czAll]'); if (await all.count()) await all.click();
  const [b, r] = await page.evaluate(() => ['.pkB', '.pkR'].map((q) => { const e = document.querySelector('#seedSheet ' + q); return e && { z: e.querySelector('path').getAttribute('d'), f: getComputedStyle(e).color }; }));
  if (b && r) { expect(b.z).not.toBe(r.z); expect(b.f).not.toBe(r.f); }
  await page.click('#seedSheet .ssX'); await page.evaluate(() => window.__api.tx((o) => o.ACT.collAll()));
  await page.locator('#dlg li[data-ziel=folgefrei] .zielB').click(); await expect(page.locator('#dlg li[data-ziel=folgefrei]')).toContainText('laugt den Boden');
  expect(errors).toEqual([]);
});

test('X10: der Rundgang lässt Ernten und Säen übrig und mäht mit; in „Planen“ erledigt er wie bisher alles', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { const st = window.__st; st.chrAuto = 0; st.day = 175; st.speed = 0; });
  const arten = () => page.evaluate(() => window.__api.rg().map((t) => t.act || (t.saat ? 'saat' : 'sonst')));
  await expect.poll(async () => (await arten()).length).toBeGreaterThan(1);
  const g = await arten(); expect(g.filter((a) => /^harvest|saat/.test(a))).toEqual([]);
  // hohe Wiese: gehört dazu und wird nach den anderen Stationen gemäht
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(-400); }));
  await expect(page.locator('.czCard.mow')).toBeVisible({ timeout: 15000 });
  await page.click('.czRund'); await expect(page.locator('#toast')).toContainText('wird gemäht');
  await amZiel(page, () => window.__api.life().mow != null); // erst die anderen Stationen, dann das Gras
  await page.evaluate(() => window.__api.uiMode('plan'));
  expect((await arten()).some((a) => /^harvest/.test(a))).toBe(true);
  expect(errors).toEqual([]);
});

test('X10: Vorspulen meldet den Grund zuerst und nichts Überholtes, der Jahresrückblick führt weiter', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { window.__st.chrAuto = 0; o.toast('Ziel erreicht: Probe'); o.toast('Apfelbaum: Äpfel sind reif'); o.toast('Ziel erreicht: Zweite Probe'); }));
  await page.evaluate(() => { document.querySelector('.tempo [data-skip]').click(); });
  await expect.poll(() => page.evaluate(() => window.__st.speed), { timeout: 40000 }).toBe(0);
  await expect(page.locator('#toast')).not.toContainText('Ziel erreicht'); await expect(page.locator('#toast')).not.toContainText('Äpfel sind reif');
  await page.evaluate(() => window.__api.tx((o) => { o.neuesJahr(); o.ACT.czYear; }));
  await page.evaluate(() => { window.__st.day = 360; }); await page.locator('[data-act=czYear]').click();
  await expect(page.locator('#dlg .btn:not(.ghost)')).toHaveText('Weiter ins neue Jahr');
  await page.click('#dlg [data-weiter]'); await expect(page.locator('#dlg')).toBeHidden();
  expect(errors).toEqual([]);
});
