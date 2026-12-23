// Etappe W (docs/11-roadmap.md): Frühbeet, Folientunnel, Gewächshaus
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');

test('I9 Unter Glas: früher pflanzen, trockene Blätter, mehr Ernte; wer nicht lüftet, verliert, der Öffner und eine Pause schaden nicht', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], c = b.cells[0], y = st.year - 1; b.cells.forEach((q) => { q.plan = []; }); st.day = 225;
    const miss = (h) => { b.huelle = b.spec.huelle = h; const p = o.unpackPlan([['T', 130]])[0]; c.plan = [p]; o.neuRechnen(); return { yf: c.yf[0], h: c.ys[0].h, s: c.ys[0].s }; }, w = (h) => { b.huelle = h; return o.winIn('T', b)[0]; };
    const H = (z) => Object.assign({ k: 'haus', y, d: 1, s: 0 }, z), out = { win: [w(null), ...['kasten', 'tunnel', 'haus'].map((k) => w({ k, y, d: 1, s: 0 }))] };
    out.ohne = miss(null); out.auto = miss(H({ auto: 1 })); o.ACTS.push({ t: 'hzu', b: b.id, d: 100, y: st.year }); out.zu = miss(H()); out.warm = Math.max(...o.hKlima(b).tx);
    o.hFuell(100, 225); out.pause = miss(H()); return out; }));
  expect(r.win.slice(1).every((d) => d <= r.win[0] - 14)).toBe(true); expect(r.auto.h).toBeGreaterThan(r.ohne.h); expect(r.auto.yf).toBeGreaterThan(r.ohne.yf);
  expect(r.warm).toBeGreaterThan(38); expect(r.zu.s).toBeLessThan(r.auto.s * 0.7); expect(r.pause.s).toBeGreaterThan(r.auto.s * 0.95);
});

test('I9 Bauen: das Beet rückt bei Platzmangel, nach den Bautagen steht das Haus, bleibt nach dem Laden, und Abbauen räumt alles weg', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const C = (...a) => window.__api.cmd(...a), n = 0, vor = [o.BEDS[n].x, o.BEDS[n].z], p = o.hPasst(o.BEDS[n], 'haus'), an = C('huelleBau', n, 'haus'), nach = [o.BEDS[n].x, o.BEDS[n].z];
    o.buildFinish(); const b = o.BEDS[n]; window.__api.save(); return { vor, nach, weg: p.weg || 0, an, k: b.huelle && b.huelle.k, auto: !!b.huelle.auto, zweimal: C('huelleBau', n, 'tunnel'), frei: !!o.GARD.build }; }));
  expect(r.an).toBe(true); expect(Math.hypot(r.nach[0] - r.vor[0], r.nach[1] - r.vor[1])).toBeCloseTo(r.weg, 1); expect(r.k).toBe('haus'); expect(r.auto).toBe(false); expect(r.zweimal).toBe(false); expect(r.frei).toBe(false);
  const l = await s.neuLaden().evaluate(() => window.__api.tx((o) => { const k = o.BEDS[0].huelle.k; window.__api.cmd('huelle', 0, null); return [k, o.BEDS[0].huelle, o.BEDS[0].spec.huelle === undefined]; }));
  expect(l).toEqual(['haus', null, true]);
});

test('I9 Im Bild: Beet antippen, bauen; das Fenster zum Haus lüftet, der Knopf im Beet auch', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.hPlaceStart('tunnel'))); await expect(page.locator('#placeGo')).toBeVisible(); await page.locator('#placeGo').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && [o.GARD.build.k, o.GARD.build.art]))).toEqual(['huelle', 'tunnel']);
  await page.evaluate(() => window.__api.tx((o) => { o.buildFinish(); o.hInfo(o.BEDS.find((q) => q.huelle)); }));
  const regel = () => page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS.find((q) => q.huelle); return b && o.hRegel(b, Math.floor(window.__st.day)); })), vor = await regel();
  await page.locator('[data-hx="luft"]').click(); expect(await regel()).not.toBe(vor);
});
