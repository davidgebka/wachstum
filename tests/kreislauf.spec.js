// Lebendiger Kreislauf und langes Gedächtnis: wilde Ecke, wer im Garten wohnt, Alterung (E49, L6 und L7)
const fs = require('fs'), path = require('path');
const { test, expect } = require('@playwright/test');
const { inRegion, openCozy, ruhe } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const E = (r, x) => JSON.parse(r.jetzt((s) => window.__E(s), 'JSON.stringify((() => { ' + x + ' })())'));
const mitE = (page) => page.route(/index\.html|\/$/, (r) => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8').replace('window.__api = {', () => 'window.__E = (s) => eval(s);\nwindow.__api = {') }));
// alle freien Felder nah beieinander, höchstens n
const ANLEGEN = (n, jahre) => `buildGrid(); const P = []; for (let x = -LAWN.w / 2; x < LAWN.w / 2; x += WEGC) for (let z = LAWN.z - LAWN.d / 2; z < LAWN.z + LAWN.d / 2; z += WEGC) { const F = wildFeld(), a = F.x(F.i(x)), b = F.z(F.j(z)); if (wildGeht(a, b) && !P.some((p) => p[0] === a && p[1] === b)) P.push([a, b]); } const ok = CMD.wild(P.slice(0, ${n})); GARD.wildnis = GARD.wildnis.map((w) => [w[0], w[1], w[2] - ${Math.round(jahre * 365)}]);`;

test('Wilde Ecke: in jedem Garten ist Platz, sie bleibt nach dem Neuladen und lässt sich wieder mähen', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), a = E(r, ANLEGEN(20, 1) + ' save(); return { ok, n: GARD.wildnis.length, ganz: wildAlter(st.year, st.day), robo: roboWild(GARD.wildnis[0][0], GARD.wildnis[0][1]) }');
    expect(a, region).toMatchObject({ ok: true, robo: true }); expect(a.n, region).toBe(20); expect(a.ganz, region).toBeCloseTo(1, 1);
    const b = E(r.neuLaden(), 'const n = GARD.wildnis.length; CMD.wildSetz([]); return { n, weg: GARD.wildnis === undefined, k: wildKraft(st.year, st.day) }'); expect(b, region).toEqual({ n: a.n, weg: true, k: 0 });
  });
});
test('Bewohner ziehen ein, wenn man ihnen ein Zuhause lässt', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), o = E(r, `const wer = () => bewohner().filter((b) => wohnHeim(b.id)).map((b) => b.id), vor = wer(); wohnTag(Math.floor(st.day)); ${ANLEGEN(25, 2.5)} const nach = wer(), n0 = JOUR.length; wohnTag(Math.floor(st.day)); return { alle: bewohner().length, vor, nach, neu: JOUR.slice(n0).map((q) => q.txt), texte: bewohner().map((b) => bwName(b) + '|' + b.frei + '|' + b.hilft + '|' + wohnSatz(b.id)) }`);
    expect(o.nach.length, region).toBeGreaterThan(o.vor.length); expect(o.nach, region).toContain('falter'); expect(o.neu.length, region).toBe(1); expect(o.neu[0], region).toMatch(/^Eingezogen: /); o.texte.forEach((t) => expect(t, region).not.toMatch(/undefined|null/));
  });
});
for (const region of REGIONEN) {
  test('Wilde Ecke: über das Bau-Menü mit dem Finger aufziehen, im Gras bleibt sie ungemäht, das Gartenbuch nennt die Bewohner (' + region + ')', async ({ page }) => {
    await mitE(page);
    await inRegion(page, region); await openCozy(page, { startgarten: true, blatt: false });
    await page.evaluate(() => window.__E("st.speed = 0; ACT.bauen('Bäume & Natur')")); const n = await page.evaluate(() => window.__E('REG.wildnis.n'));
    await page.getByRole('button', { name: new RegExp('^' + n.replace(/[()]/g, '\\$&')) }).first().click();
    const o = await page.evaluate(() => window.__E("(() => { const g = treePlace.gen, L = treePlace.liste; let p = null; for (let x = -LAWN.w / 2; x < LAWN.w / 2 && !p; x += 0.4) for (let z = LAWN.z - LAWN.d / 2; z < LAWN.z + LAWN.d / 2; z += 0.4) if (g.spotAt(x, z) && g.spotAt(x + 0.8, z) && g.spotAt(x + 0.4, z + 0.4)) { p = { x, z }; break; } g.mal(p, { x: p.x + 0.8, z: p.z }); const k = treePlace.pick.L.length, t = g.text(treePlace.pick); g.done(treePlace.pick); treePlace = null; tpBuild(); refresh(true); wildTick(1e6); const w = GARD.wildnis; let wiese = 0; if (MEAD.mesh) { meadowBuild(); w.forEach(([a, b]) => mAround(a, b, 0.05, (q) => { wiese += MEAD.ok[q]; })); } return { reg: REGK, k, t, n: w.length, wiese, bild: wildG.children.length, def: OBJX.find((q) => q.k === 'wildnis').def() }; })()"));
    expect(o.reg).toBe(region); expect(o.k, region).toBeGreaterThan(4); expect(o.n, region + JSON.stringify(o)).toBe(o.k); expect(o.wiese, region).toBe(0); expect(o.bild, region).toBeGreaterThan(0); expect(o.def.t, region).toBe(n);
    await page.evaluate(() => window.__E("GARD.wildnis = GARD.wildnis.map((w) => [w[0], w[1], w[2] - 300]); naturBuch('tiere')")); await expect(page.getByRole('heading', { name: 'Wer wohnt hier?' })).toBeVisible(); await expect(page.locator('#dlg')).toContainText(/Plätzen (ist|sind) bewohnt/);
  });
}
test('Wirkung der wilden Ecke: klein und nur zum Guten, ohne sie rechnet der Garten genau wie vorher', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), o = E(r, `const ern = () => { runSim(); return { beet: cells.reduce((a, c) => a + (c.ys || []).reduce((q, y) => q + (y ? ['a', 'po', 's', 'h', 'n', 'w', 'bi', 'l'].reduce((f, k) => f * (y[k] == null ? 1 : y[k]), 1) : 0), 0), 0), obst: GARD.trees.reduce((a, t) => a + TSIM[t.id].kg, 0) }; }, a = ern(); ${ANLEGEN(40, 3)} const b = ern(); CMD.wildSetz([]); return { a, b, c: ern(), kraft: WILDK }`);
    expect(o.c, region).toEqual(o.a); ['beet', 'obst'].forEach((k) => { expect(o.b[k], region + ' ' + k).toBeGreaterThanOrEqual(o.a[k]); expect(o.b[k] / o.a[k], region + ' ' + k).toBeLessThan(1.08); });
  });
});
