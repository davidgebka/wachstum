// Runde 13 (Roadmap Phase 5): Arbeit sichtbar machen, Kronen-Entwürfe
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

const startTake = async (page) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; window.__st.chrAuto = false; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  return errors;
};
const actIs = (page, p) => page.waitForFunction((p) => window.__api.tx((o) => o.FIG.act && o.FIG.act.pose === p), p, { timeout: 90000 }); // C3-6: in papier unter Last langsamere Bilder (Wegzeit der Figur)

test('Werkzeuge: Spaten mit dem Fuß, Rechen, Gießkanne mit Strahl, alle Bilder gezeichnet', async ({ page }) => {
  const errors = await startTake(page);
  // jedes Arbeitsbild enthält etwas, auch Grabgabel und Leiterposen
  const empty = await page.evaluate(() => window.__api.tx((o) => {
    const out = []; [['dig', { tool: 'spaten' }], ['dig', { tool: 'gabel' }], ['rake', {}], ['water', {}], ['climb', {}], ['reach', {}], ['reach', { tool: 'pick' }]].forEach(([p, ex]) => { for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas'); c.width = 200; c.height = 240; const g = c.getContext('2d'); o.drawChr(g, o.chrWorn(), p, f, p === 'climb' || p === 'reach', false, ex);
      const a = g.getImageData(0, 0, 200, 240).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 40) n++; if (n < 2000) out.push(p + f); } });
    return out; }));
  expect(empty).toEqual([]);
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[0]), 'kneel', 'Kompost', null, 'comp')));
  await actIs(page, 'dig');
  expect(await page.evaluate(() => window.__api.tx((o) => o.FIG.carry))).toBe('spaten');
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[1]), 'kneel', 'Rechen', null, 'cover')));
  await actIs(page, 'rake');
  expect(errors).toEqual([]);
});

test('Leiter: an den Baum lehnen, hochsteigen, in der Krone schneiden, wieder herunter', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.treeSpot(o.GARD.trees[0]), 'kneel', 'Schneiden', null, 'Tcut')));
  await actIs(page, 'climb');
  // oben: die Füße stehen über dem Boden, die Krone wird halb durchsichtig
  await page.waitForTimeout(2600);
  const top = await page.evaluate(() => window.__api.tx((o) => ({ h: o.FIG.climb && o.FIG.climb.h, up: o.chrY(), fade: Object.values(o.TREES3).map((T) => T.fw)[0] })));
  expect(top.h).toBeGreaterThan(0.15);
  expect(top.up).toBeGreaterThan(0.1);
  expect(top.fade).toBeLessThan(0.9);
  // nach gut sechs Sekunden wieder unten, Leiter weg
  await page.waitForFunction(() => window.__api.tx((o) => !o.FIG.climb && o.chrY() < 0.01), null, { timeout: 9000 });
  expect(errors).toEqual([]);
});

test('Kronen aus Low-Poly-Büscheln: ein Mesh je Ballen, Blüten nur in der Blütezeit', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const t = o.GARD.trees[0], T = () => o.TREES3[t.id], bloom = o.TSIM[t.id].bloom, at = (d) => { window.__st.day = d; o.resim(); return { n: T().blosI.count, vis: T().blosI.visible, balls: T().balls.length, kids: T().g.children.length }; };
    return { b: at(bloom + 1), s: at(200) };
  }));
  expect(r.b.vis).toBe(true);
  expect(r.b.n).toBeGreaterThan(50);
  expect(r.s.vis).toBe(false);
  expect(r.s.kids).toBeLessThan(120); // Stamm, Äste, Ballen, Früchte, Blüten: keine Hunderte Einzelteile
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
