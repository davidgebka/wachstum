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
// so tun, als hätte der Garten schon Jahre hinter sich
const ALT = (jahre) => `st.t0 = [st.year - ${jahre}, Math.floor(st.day)]; st.pflege = null;`;
test('Langes Gedächtnis: erste Spuren im zweiten Jahr, voll ab dem zehnten, neue Dinge fangen neu an und gepflegte wieder von vorn', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), o = E(r, `const k = (j) => { st.t0 = [st.year - j, Math.floor(st.day)]; st.pflege = null; pflegeMerk(); return altK('wege', 'moos'); }, K = [0, 1, 4, 9, 20].map(k); ${ALT(12)} pflegeMerk(); const z = 'beet:' + BEDS[0].id, alt = altK(z, 'holz'); CMD.dekoAdd('holzbank', 0, 0); const neu = 'deko:' + GARD.deko[GARD.deko.length - 1].id; pflegeMerk(); const frisch = altK(neu, 'holz'); st.pflege[z] = [st.pflege[z][0], jetztNr()]; const moos = altK(z, 'moos'), holz = altK(z, 'holz'); save(); return { K, alt, frisch, moos, holz, n: Object.keys(st.pflege).length }`);
    expect(o.K[0], region).toBe(0); expect(o.K[1], region).toBeGreaterThan(0); expect(o.K[1], region).toBeLessThan(0.3); expect(o.K[2], region).toBeGreaterThan(0.5); expect(o.K.slice(3), region).toEqual([1, 1]);
    expect(o, region).toMatchObject({ alt: 1, frisch: 0, moos: 0, holz: 1 });
    expect(E(r.neuLaden(), "return { n: Object.keys(st.pflege).length, moos: altK('beet:' + BEDS[0].id, 'moos'), holz: altK('beet:' + BEDS[0].id, 'holz') }"), region).toEqual({ n: o.n, moos: 0, holz: 1 });
  });
});
test('Langes Gedächtnis: Alter und dunkler Boden ändern keine Zahl, Kompostjahre zählen einzeln', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), o = E(r, `const ern = () => { runSim(); return JSON.stringify([cells.map((c) => c.ys), GARD.trees.map((t) => TSIM[t.id].kg), Array.from(SIM.tank)]); }, a = ern(); ${ALT(15)} pflegeMerk(); const b = ern(), B = BEDS[0], H = [humusK(B)]; [1, 2, 3, 3].forEach((j) => { ACTS.push({ t: 'comp', b: B.id, d: 90, y: st.year - j }); H.push(humusJahre(B)); }); return { gleich: a === b, H }`);
    expect(o.gleich, region).toBe(true); expect(o.H[4], region).toBe(o.H[3]); expect(o.H[3], region).toBe(o.H[1] + 2);
  });
});
for (const region of REGIONEN) {
  test('Langes Gedächtnis: ein alter Garten zeigt Moos, silbernes Holz und ausgetretene Wege, und beides lässt sich auffrischen (' + region + ')', async ({ page }) => {
    await mitE(page); await inRegion(page, region); const log = await openCozy(page, { startgarten: true, blatt: false }); const z = (x) => page.evaluate((q) => window.__E(q), x);
    await z(`st.speed = 0; ${ALT(12)} st.meadow = null; MEAD.key = ''; MEAD.altS = 0; alterTag = null; GARD.trees.forEach((t) => { t.s.age = 30; }); meadowBuild(); refresh(true)`);
    const LES = `(() => { const Z = alterZiele(), moos = Z.reduce((a, [, GG]) => a + GG.reduce((q, G) => q + G.children.filter((c) => c.userData.alt).reduce((s, c) => s + c.count, 0), 0), 0), W = { h: 0, m: 0 }; new Set(Z.map((q) => q[0])).forEach((k) => { const w = pflegeWas(k); W.h += w.holz ? 1 : 0; W.m += w.moos ? 1 : 0; }); return { moos, W, pfad: MEAD.alt ? Array.from(MEAD.alt).filter((v) => v > 0.3).length : -1 }; })()`;
    await expect.poll(async () => (await z(LES)).moos).toBeGreaterThan(20); const o = await z(LES); expect(o.W.h).toBeGreaterThan(0); expect(o.W.m).toBeGreaterThan(0); if (o.pfad >= 0) expect(o.pfad).toBeGreaterThan(10);
    await expect.poll(() => z("GARD.trees.every((t) => OBST[t.art].staude || t.s.age < HOEHLE || !TREES3[t.id] || TREES3[t.id].g.children.some((c) => c.isInstancedMesh && c.geometry === moosGeo))")).toBe(true);
    // ein Stück mit beidem über die Knöpfe im Menü auffrischen
    const k = await z("['shed', 'tonne', 'heap', 'mauern', 'alterHaus', 'alterRandN', 'alterRandS'].find((k) => pflegeActs(k).length)"); expect(k).toBeTruthy();
    for (let i = 0; i < 2; i++) { const a = await z(`(pflegeActs('${k}')[0] || [])[0] || ''`); if (!a) break; await z(`objOpen('${k}', { shed: shedG, tonne: barrel, heap, mauern: mauerG, alterHaus: houseG }['${k}'] || EDGE3['${k}'.slice(-1)])`); await page.locator('#objMenu [data-o="' + a + '"]').click(); await expect.poll(() => z(`pflegeActs('${k}').some((q) => q[0] === '${a}')`)).toBe(false); }
    expect(await z('pondErr + lifeErr')).toBe(0); expect(log).toEqual([]);
  });
}
test('Alter Baum ohne Nistkasten: Meisen brüten in der Höhle', () => {
  const r = rechner({ region: 'sued', startgarten: true }), o = E(r, "delete GARD.nest; const t = GARD.trees[0]; t.s.age = 12; const jung = meiseDa(); t.s.age = 30; return { jung, alt: meiseDa(), rechnet: titsOn() }"); expect(o).toEqual({ jung: false, alt: true, rechnet: false });
});
