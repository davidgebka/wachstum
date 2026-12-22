// Die Rechentests laufen ohne Browser (rechnen.js). Dieser Test hält fest, dass Node und Browser dasselbe rechnen.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');

test('Rechnen ohne Browser ergibt dasselbe wie im Browser', async ({ page }) => {
  const errors = await open(page);
  const f = () => {
    const A = window.__api, r = { start: A.simHash(), daten: A.modelData() };
    A.cmd('ups', { hahn: true, sprinkler: true }); A.cmd('act', 'comp', 'I'); A.cmd('act', 'water', 'II'); A.cmd('pets', []);
    r.danach = A.simHash(); r.katzen = A.faunaDays().cat;
    // letzte Nachkommastelle darf zwischen den JavaScript-Versionen abweichen
    r.ertrag = ['ulm', 'hamburg', 'genua', 'tokio'].map((l) => Object.entries(A.yieldAt(l, 2026)).map(([k, v]) => k + v.toFixed(9)));
    return r;
  };
  expect(await rechner().evaluate(f)).toEqual(await page.evaluate(f));
  expect(errors).toEqual([]);
});
