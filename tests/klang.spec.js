// Musik (T4, v0.82): Jede Region spielt gleich laut, und jede Weise passt in ihren Takt. Gerechnet wird im Browser, ohne Lautsprecher (klangProbe in 92-klang.js)
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { REGIONEN } = require('./pruefregionen');

test('Musik: alle Regionen sind gleich laut und übersteuern nicht', async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page), db = {};
  await page.evaluate(() => { window.__st.day = 190; });
  for (const k of REGIONEN) { const [d, s] = await page.evaluate(async (r) => { const x = await window.__api.klangProbe(45, 16000, r); return [x.db, x.spitze]; }, k); db[k] = +d.toFixed(1); expect(s, k).toBeLessThan(0.9); }
  const W = Object.values(db); expect(Math.max(...W) - Math.min(...W), JSON.stringify(db)).toBeLessThan(4); // der Zufall in der Musik macht etwa 1,5 dB aus; New York lag früher 6 dB zurück
  for (const w of W) expect(Math.abs(w + 31), JSON.stringify(db)).toBeLessThan(3);
  expect(errors).toEqual([]);
});
