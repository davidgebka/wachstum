// Etappe W (docs/11-roadmap.md): Frühbeet, Folientunnel, Gewächshaus; Dauerkulturen und Beerensträucher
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

test('I10 Dauerkulturen: neu gepflanzt trägt erst in den Folgejahren, der Schnitt zählt, Himbeere und Topinambur wandern, der Stand übersteht das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], m = (b.nx >> 1), c = b.cells[b.nx + m], out = { kg: {}, f: [] };
    const jahre = (k, schnitt) => { b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([[k, 100]]); const kg = []; for (let i = 0; i < 5; i++) { o.neuRechnen(); kg.push(c.plan[0].hw[0] > 366 ? 0 : +c.yf[0].toFixed(3)); if (i && schnitt) o.ACTS.push({ t: 'rute', b: b.id, d: 230, y: st.year }); st.day = 366; o.neuesJahr(); } return kg; };
    out.h = jahre('h'); out.j = jahre('j', true); { let p = c.plan[0]; out.jo = [0, 1, 2].map((i) => { Object.assign(p, o.dauerNeu(p, b, st.year + i, false)); return o.dauerF(p); }); } jahre('q', true); out.q = b.cells.filter((q) => q.plan.some((p) => p.k === 'q')).length; jahre('u'); out.u = b.cells.filter((q) => q.plan.some((p) => p.k === 'u')).length;
    b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([['j', 1, null, null, null, st.year - 1, 1]]); out.auf = [o.ruteTask(b, 150), !!o.ruteTask(b, 230)]; out.dauer = o.dauerF(c.plan[0]); b.cells[0].plan = o.unpackPlan([['C', 100, null, null, 'eng']]); window.__api.save(); return out; }));
  expect(r.h[0]).toBe(0); expect(r.h[1]).toBeGreaterThan(0); expect(r.h[2]).toBeGreaterThan(r.h[1] * 1.3); expect(r.h[3]).toBeGreaterThan(r.h[2]);
  expect(r.j[4]).toBeGreaterThan(r.j[1]); expect(r.jo).toEqual([0.8, 0.6, 0.6]); expect(r.q).toBeGreaterThan(1); expect(r.u).toBeGreaterThan(1); expect(r.auf).toEqual([null, true]);
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => { const b = o.BEDS[0], p = b.cells[b.nx + (b.nx >> 1)].plan[0]; return [p.k, p.ug, o.dauerF(p), b.cells[0].plan[0].ab]; }))).toEqual(['j', 1, r.dauer, 'eng']);
});
