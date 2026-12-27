// Musik (T4, v0.82): Jede Region spielt gleich laut, und jede Weise passt in ihren Takt. Gerechnet wird im Browser, ohne Lautsprecher (klangProbe in 92-klang.js)
const { test, expect } = require('@playwright/test');
const { open, cozy, ansicht, ruhe } = require('./helpers');
const { REGIONEN } = require('./pruefregionen');

const life = (page) => page.evaluate(() => window.__api.life());

test('Musik: alle Regionen sind gleich laut und übersteuern nicht', async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page), db = {};
  await page.evaluate(() => { window.__st.day = 190; });
  for (const k of REGIONEN) { const [d, s] = await page.evaluate(async (r) => { const x = await window.__api.klangProbe(20, 8000, r); return [x.db, x.spitze]; }, k); db[k] = +d.toFixed(1); expect(s, k).toBeLessThan(0.9); }
  const W = Object.values(db); expect(Math.max(...W) - Math.min(...W), JSON.stringify(db)).toBeLessThan(4); // der Zufall in der Musik macht etwa 1,5 dB aus; New York lag früher 6 dB zurück
  for (const w of W) expect(Math.abs(w + 31), JSON.stringify(db)).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test('Klang: Musik und Geräusche getrennt schalten, Einstellung bleibt gespeichert', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 160 });
  await ansicht(page);
  await page.click('#czSnd');
  await expect(page.locator('#czSndPop')).toBeVisible();
  await page.check('#sndMusic');
  await expect.poll(async () => (await life(page)).step).toBeGreaterThan(0);
  let l = await life(page);
  expect(l.music).toBe(true); expect(l.sound).toBe(false); expect(l.step).toBeGreaterThan(0);
  await page.check('#sndAmb'); await page.locator('#volM').fill('0.3');
  l = await life(page); expect(l.sound).toBe(true);
  await page.evaluate(() => window.__api.save && window.__api.save());
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => [window.__st.music, window.__st.sound, window.__st.vol.m])).toEqual([true, true, 0.3]);
  // in der Planung keine Cozy-Knöpfe
  await page.evaluate(() => window.__api.uiMode('plan')); await ruhe(page);
  await expect(page.locator('#czNav2')).toBeHidden();
  expect(errors).toEqual([]);
});
