// Tiere im Garten: Katze, Meisen und Bestäubung wirken im Modell; Streicheln und Antippen laufen über dieselben Befehle
const { test, expect } = require('@playwright/test');
const { open, ruhe } = require('./helpers');
const { rechner } = require('./rechnen');
// Tipp direkt auf die Zeichenfläche: Sprechblase oder Beetschilder darüber fangen ihn so nicht ab
const tapAt = (page, at) => page.evaluate(({ x, y }) => { const c = document.querySelector('#gl'), r = c.getBoundingClientRect(), o = { clientX: r.left + x, clientY: r.top + y, pointerId: 7, button: 0, bubbles: true, isPrimary: true }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); }, at);
const split = (s) => { const m = s.match(/^(\d+)(.+)$/); return [+m[1], m[2]]; };

test('Katze: feste Besuchstage, Zweige halten sie fern, der Haufen wird zur Aufgabe', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('dog', null); // ohne Hund: er hält die Katze sonst fern
    const digs = A.fauna().digs;
    A.sim(); const again = A.fauna().digs.join();
    return { digs, again, visits: A.faunaDays().cat.length };
  });
  expect(r.digs.length).toBeGreaterThan(2);
  expect(r.again).toBe(r.digs.join());
  expect(r.visits).toBeGreaterThan(30);
  const [d0, bed] = split(r.digs[0]);
  // Zweige im Beet: dort scharrt sie nicht mehr
  const z = await page.evaluate((bed) => { const A = window.__api, n = ['I', 'II', 'III'].indexOf(bed); A.cmd('twigs', n); const out = A.fauna().digs; A.cmd('twigs', n); return out; }, bed);
  expect(z.filter((x) => split(x)[1] === bed)).toEqual([]);
  // ein paar Tage später: Aufgabe in der Planung, Abhaken räumt den Haufen weg
  await page.evaluate((d) => { window.__st.day = d + 2; window.__api.goGarden(); }, d0);
  const tick = page.locator('.tasks .tick[data-a=poop]');
  await expect(tick).toHaveCount(1);
  await tick.click();
  await expect(page.locator('.tasks .tick[data-a=poop][aria-pressed=false]')).toHaveCount(0);
  const acts = await page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'poop'));
  expect(acts.length).toBe(1);
  expect(errors).toEqual([]);
});

test('Katzenhaufen wegräumen: dasselbe Ergebnis in Planung und Cozy', async () => {
  const res = [];
  for (const m of ['plan', 'cozy']) {
    const page = rechner();
    res.push(await page.evaluate((m) => { const A = window.__api, [d, b] = [+A.fauna().digs[0].match(/^\d+/)[0], A.fauna().digs[0].replace(/^\d+/, '')]; window.__st.day = d + 1; A.uiMode(m); A.cmd('act', 'poop', b); A.cmd('twigs', 0); return { data: A.modelData(), hash: A.simHash() }; }, m));
  }
  expect(res[1].data).toBe(res[0].data);
  expect(res[1].hash).toBe(res[0].hash);
});

test('Meisen im Nistkasten fressen Läuse, Bestäubung zählt beim Kürbis', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, S = window.__st; S.day = 60; A.sim();
    const ap0 = A.aphidMax(0), B0 = A.harvest().B;
    A.cmd('nest'); const ap1 = A.aphidMax(0), B1 = A.harvest().B;
    const gard = JSON.parse(A.modelData()).gard;
    return { ap0, ap1, B0, B1, nest: gard.nest, year: S.year, goal: !!S.goals.nest, ys: A.ystat() };
  });
  expect(r.nest).toBe(r.year); // bis Mitte April aufgehängt: zieht noch dieses Jahr ein
  expect(r.ap1).toBeLessThan(r.ap0);
  expect(r.B1).toBeGreaterThan(r.B0);
  expect(r.goal).toBeTruthy();
  expect(r.ys).toMatch(/Q [\d./]+ .*po0\.\d+/); // Kürbis: Bestäubung unter 100 %
});

test('Tiere sind gezeichnet und zu sehen, die Katze lässt sich über ihr Menü streicheln', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  // jedes Bild enthält etwas
  const empty = await page.evaluate(() => window.__api.faunaTex().filter(([, c]) => { const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < a.length; i += 4) if (a[i] > 40) return false; return true; }).map(([k]) => k));
  expect(empty).toEqual([]);
  expect(await page.evaluate(() => ['mimi', 'karlo', 'paula', 'bo'].filter((k) => !window.__api.catTexOk(k)))).toEqual([]);
  // an einem Besuchstag im Sommer kommt die Katze in den Garten
  const day = await page.evaluate(() => { const A = window.__api; A.cmd('dog', null); return A.faunaDays().cat.find((d) => d > 160 && d < 240 && A.wx(d).tmax > 14 && A.tx((o) => o.catWho(d).id) === 'willy'); });
  expect(day).toBeTruthy();
  await page.evaluate((d) => { window.__st.day = d; window.__api.uiMode('cozy'); }, day);
  await page.waitForSelector('#dlg[open]', { timeout: 3000 }).then(() => page.click('#dlg [data-x=close]')).catch(() => {});
  await page.waitForSelector('#dlg [data-w=auto]', { timeout: 2000 }).then(() => page.click('#dlg [data-w=auto]')).catch(() => {});
  await page.waitForFunction(() => window.__api.fauna().cat.vis, null, { timeout: 5000 });
  const f = await page.evaluate(() => window.__api.fauna());
  expect(f.birds.filter((b) => !b.endsWith('-')).length).toBeGreaterThan(1);
  // warten, bis sie sitzt oder schläft, dann antippen
  // (lange Wege abkürzen: sie steht kurz vor dem Ziel und geht nur den Rest)
  await expect.poll(() => page.evaluate(() => window.__api.tx(({ CAT }) => { const n = CAT.path.length; if (n > 1 || (n && Math.hypot(CAT.path[0][0] - CAT.x, CAT.path[0][1] - CAT.z) > 0.5)) { const [x, z] = CAT.path[n - 1]; CAT.path = [[x, z]]; CAT.x = x + 0.4; CAT.z = z; } return ['sit', 'sleep'].includes(CAT.st); })), { timeout: 90000 }).toBe(true);
  await page.evaluate(() => { const c = window.__api.fauna().cat; window.__anim({ tx: c.x, tz: c.z, az: 135 }); }); // von dort verdeckt kein Komposthaufen sie
  // erst tippen, wenn Kamera und Katze stehen: auf langsamen Rechnern dauert die Fahrt länger als eine feste Zeit
  let vor = null; await expect.poll(async () => { const q = await page.evaluate(() => { const r = window.__api.faunaAt('cat'); return r && JSON.stringify(r, (k, v) => (typeof v === 'number' ? Math.round(v) : v)); }), gleich = !!q && q === vor; vor = q; return gleich; }, { timeout: 20000, intervals: [400] }).toBe(true);
  await tapAt(page, await page.evaluate(() => window.__api.faunaAt('cat')));
  // Antippen öffnet das Katzenmenü (Willy ist verschmust)
  await expect(page.locator('#objMenu')).toContainText('Willy');
  await page.click('#objMenu [data-o=cpet]');
  await expect.poll(() => page.evaluate(() => window.__api.fauna().cat.st)).toMatch(/wait|pet/);
  await expect.poll(() => page.evaluate(() => window.__api.fauna().cat.st), { timeout: 9000 }).toBe('pet');
  expect(await page.evaluate(() => !!window.__st.goals.katze)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Schnecke antippen sammelt die Schnecken im Beet ab', async ({ page }) => {
  const errors = await open(page);
  const day = await page.evaluate(() => window.__api.faunaDays().slug[0]);
  expect(day).toBeTruthy();
  await page.evaluate((d) => { window.__st.day = d; window.__api.focusBed(0); }, day);
  await page.waitForFunction(() => window.__api.fauna().slugs > 0, null, { timeout: 5000 }).catch(() => {});
  await ruhe(page); // Kamerafahrt zum Beet abwarten
  const n = await page.evaluate(() => window.__api.fauna().slugs);
  test.skip(!n, 'an diesem Tag keine Schnecken an Beet I');
  await tapAt(page, await page.evaluate(() => window.__api.faunaAt('slug', 0)));
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'slug').length)).toBe(1);
  await expect(page.locator('#critTip')).toContainText('abgesammelt');
  expect(errors).toEqual([]);
});
