// Plausibilität des Modells: Erträge und Krankheiten in Spannen, die zu Hausgarten-Erfahrungen passen
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test('Beispielgarten: Erträge je Kultur in plausiblen Spannen', async ({ page }) => {
  await open(page);
  for (const loc of ['ulm', 'hamburg', 'freiburg', 'berlin']) {
    const h = await page.evaluate((l) => window.__api.yieldAt(l, 2026), loc);
    // 4 Tomaten 1–3 kg je Pflanze (nach Krautfäule), 16 Kartoffeln 0,2–0,6 kg, 1 Kürbis 1–4 kg
    expect(h.T, loc + ' Tomate').toBeGreaterThan(3); expect(h.T).toBeLessThan(13);
    expect(h.P, loc + ' Kartoffel').toBeGreaterThan(3); expect(h.P).toBeLessThan(9);
    expect(h.Q, loc + ' Kürbis').toBeGreaterThan(1); expect(h.Q).toBeLessThan(4);
  }
});

test('Krautfäule: tolerante Sorte und Regendach helfen', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const base = window.__api.yieldAt('freiburg', 2026).T;
    window.__api.roof(true); const roof = window.__api.yieldAt('freiburg', 2026).T; window.__api.roof(false);
    window.__api.setVar('T', 'p'); const phan = window.__api.yieldAt('freiburg', 2026).T;
    return { base, roof, phan };
  });
  expect(r.roof).toBeGreaterThan(r.base * 1.1);
  expect(r.phan).toBeGreaterThan(r.base);
});

test('Simulation bleibt schnell', async ({ page }) => {
  await open(page);
  const ms = await page.evaluate(() => { let s = 0; for (let i = 0; i < 3; i++) s += window.__api.sim(); return s / 3; });
  expect(ms).toBeLessThan(400);
});
