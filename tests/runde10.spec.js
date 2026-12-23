// Runde 10: Sprüche mit Varianten, Gesten im Stand, Regenkleidung, Wiese mit Mähen und Trampelpfaden,
// Kamera folgt, Zuschauen, Musik und Geräusche
const { test, expect } = require('@playwright/test');
const { open, ansicht, stufe } = require('./helpers');
const { rechner } = require('./rechnen');

const cozy = async (page, pre) => {
  await page.evaluate((pre) => { Object.assign(window.__st, { guide: null }, pre || {}); window.__api.uiMode('cozy'); }, pre || null);
  await page.waitForTimeout(150);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
};
const life = (page) => page.evaluate(() => window.__api.life());
const until = async (page, fn, ms, arg) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn, arg); if (v) return v; if (Date.now() - t0 > ms) return v; await page.waitForTimeout(250); } };

test('Sprüche: jede Handlung hat zehn Varianten, nie zweimal hintereinander derselbe Satz', async () => {
  const page = rechner();
  const n = await page.evaluate(() => window.__api.says());
  ['poop', 'twigs', 'nest', 'water', 'spray', 'comp', 'leaf', 'slug', 'fleece', 'turn', 'roof', 'cut', 'plant', 'clear', 'pile', 'done', 'pre', 'pick', 'pet',
    'Tcut', 'Tthin', 'TwaterT', 'TfleeceT', 'Tband', 'Tfall', 'Trake', 'Tmumien', 'Tmonilia', 'Tgraft', 'Treiser', 'Tleim',
    'tool_leiter', 'tool_spaten', 'tool_gabel', 'tool_rechen', 'tool_vlies', 'tool_kasten', 'tool_kanne', 'tool_schirm', 'tool_maeher', 'tool_schlauch'].forEach((k) => expect(n[k], k).toBeGreaterThanOrEqual(10));
  const seq = await page.evaluate(() => Array.from({ length: 40 }, () => window.__api.sayV('slug')));
  expect(new Set(seq).size).toBeGreaterThanOrEqual(6);
  for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
});

test('Gesten im Stand und Gedanken zwischendurch', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 160 });
  const ia = await until(page, () => window.__api.life().ia, 80000); // C3-6: in papier startet das Spiel rund 3 s später und die Gärtnerin läuft vorher eine Runde: mehr Zeit
  expect(['look', 'scrape', 'stretch', 'phone', 'buch', 'notiz', 'werkzeug', 'ferne']).toContain(ia);
  const th = await until(page, () => { window.__api.think(); return window.__api.life().thought; }, 40000);
  expect(th.length).toBeGreaterThan(3);
  expect(errors).toEqual([]);
});

test('Regen: die Figur holt den Schirm oder zieht die Regenjacke an', async ({ page }) => {
  const errors = await open(page);
  const rd = await page.evaluate(() => window.__api.faunaDays().worm.find((d) => d > 150));
  await cozy(page, { day: rd + 0.3 });
  const w = (await life(page)).rainWear; expect(['schirm', 'jacke']).toContain(w);
  const ok = await until(page, () => { const l = window.__api.life(); return l.carry === 'schirm' || l.jacket; }, 80000);
  expect(ok).toBe(true);
  expect(errors).toEqual([]);
});

test('Wiese wächst, Mähen kürzt sie, Laufen tritt Pfade, die Rechnung bleibt gleich', async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page);
  await cozy(page, { day: 160 });
  await page.waitForTimeout(1800);
  expect((await life(page)).grass).toBeGreaterThan(100);
  await page.evaluate(() => window.__api.meadowSet(40)); await page.waitForTimeout(200);
  await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(200);
  const h0 = await page.evaluate(() => window.__api.simHash());
  const m0 = (await life(page)).meadow; expect(m0).toBeGreaterThan(0.55);
  await expect(page.locator('.czCard.mow [data-act=czMow]')).toBeVisible();
  await page.click('.czCard.mow [data-act=czMow]');
  expect((await life(page)).mow).toBeGreaterThan(2);
  // Die Figur mäht in Echtzeit, die ganze Wiese dauert Minuten: hier bleibt nur ein Streifen hoch (die ersten Bahnen), der Rest gilt als gemäht
  const hoch = await page.evaluate(() => window.__api.tx((o) => {
    const M = o.MEAD, now = window.__st.year * 366 + window.__st.day, zs = [...new Set(o.FIG.mow.map((p) => p[1]))].sort((a, b) => a - b), z = zs[1];
    o.FIG.mow = o.FIG.mow.filter((p) => p[1] <= z);
    for (let q = 0; q < M.cut.length; q++) if (M.z0 + Math.floor(q / M.nx) * M.s > z + 0.25) M.cut[q] = now;
    return window.__api.meadowTall(0.55).length;
  }));
  expect(hoch).toBeGreaterThan(50);
  // bis zum Ende: gerade Bahnen, Reste nachgemäht, Ecken geschnitten, nichts bleibt hoch stehen
  const done = await until(page, () => window.__api.life().mow === null, 110000);
  expect(done).toBe(true);
  expect(await page.evaluate(() => window.__api.meadowTall(0.4).length)).toBe(0);
  const l = await life(page);
  expect(l.wear).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__api.simHash())).toBe(h0);
  expect(errors).toEqual([]);
});

test('Kamera folgt der Figur; Zuschauen: sie arbeitet allein', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 160 });
  await ansicht(page);
  await page.click('#czFollow');
  await expect(page.locator('#czFollow')).toHaveAttribute('aria-pressed', 'true');
  let l; await expect.poll(async () => { l = await life(page); return Math.hypot(l.cam[0] - l.fig[0], l.cam[1] - l.fig[1]); }, { timeout: 10000 }).toBeLessThan(0.6);
  const w0 = await page.evaluate(() => Object.keys(window.__st.done).length + window.__st.pick.length);
  await page.click('#modeSeg [data-m=watch]');
  await expect(page.locator('#modeSeg [data-m=watch]')).toHaveAttribute('aria-pressed', 'true');
  const did = await until(page, (w0) => Object.keys(window.__st.done).length + window.__st.pick.length > w0, 90000, w0);
  expect(did).toBeTruthy();
  expect(await page.evaluate(() => window.__st.speed)).toBeGreaterThan(0);
  await stufe(page, 'cozy');
  l = await life(page); expect(l.watch).toBe(false);
  expect(errors).toEqual([]);
});

test('Klang: Musik und Geräusche getrennt schalten, Einstellung bleibt gespeichert', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 160 });
  await ansicht(page);
  await page.click('#czSnd');
  await expect(page.locator('#czSndPop')).toBeVisible();
  await page.check('#sndMusic');
  await page.waitForTimeout(1200);
  let l = await life(page);
  expect(l.music).toBe(true); expect(l.sound).toBe(false); expect(l.step).toBeGreaterThan(0);
  await page.check('#sndAmb'); await page.locator('#volM').fill('0.3');
  l = await life(page); expect(l.sound).toBe(true);
  await page.evaluate(() => window.__api.save && window.__api.save());
  await page.waitForTimeout(5500);
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => [window.__st.music, window.__st.sound, window.__st.vol.m])).toEqual([true, true, 0.3]);
  // in der Planung keine Cozy-Knöpfe
  await page.evaluate(() => window.__api.uiMode('plan')); await page.waitForTimeout(200);
  await expect(page.locator('#czNav2')).toBeHidden();
  expect(errors).toEqual([]);
});
