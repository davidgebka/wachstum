// Etappe Z (docs/11-roadmap.md): Punkte aus dem Spieltest
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open } = require('./helpers');
const { REGIONEN } = require('./pruefregionen');

test('Figur: Bart aus Teilen und mehrere Accessoires, alte Figuren bleiben gleich', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, bart = E('(b) => bartVon(bartTeile(b))'), san = E('sanChr'), C0 = E('CHR0'), mit = (o) => { const c = san(Object.assign({}, C0, o)); return [c.beard, c.extra, c.glasses, !!c.freckles]; };
    return { alt: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'].map(bart), neu: bart('wangen+kinn'), unsinn: bart('zopf'), sprossen: mit({ extra: 'sommersprossen' }), brille: mit({ extra: 'brille' }), zwei: mit({ extra: ['guertel', 'halstuch', 'x'] }), eins: mit({ extra: 'halstuch' }) };
  });
  expect(r).toEqual({ alt: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'], neu: 'kinn+wangen', unsinn: 'keiner', sprossen: ['keiner', 'keins', 'keine', true], brille: ['keiner', 'keins', 'rund', false], zwei: ['keiner', ['guertel', 'halstuch'], 'keine', false], eins: ['keiner', 'halstuch', 'keine', false] });
});

test('Umsetzen: Beet, Baum und Schuppen wandern samt Drehung, Rückgängig stellt sie zurück', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, C = E('CMD'), G = () => E('GARD'), out = [], ort = (o) => [o.x, o.z];
    const b = G().beds[0].id, b0 = ort(G().beds[0]); C.bedMove(b, b0[0] + 0.2, b0[1]); out.push(G().beds.find((q) => q.id === b).x !== b0[0]); E('undo')(); out.push(JSON.stringify(ort(G().beds.find((q) => q.id === b))) === JSON.stringify(b0));
    const t = G().trees[0].id, t0 = ort(G().trees[0]); C.treeMove(t, t0[0] + 0.3, t0[1]); out.push(G().trees.find((q) => q.id === t).x !== t0[0]); E('undo')(); out.push(JSON.stringify(ort(G().trees.find((q) => q.id === t))) === JSON.stringify(t0));
    C.shedMove({ x: G().shed.x, z: G().shed.z, rot: 90 }); out.push(G().shed.rot === 90, E('shedHalb()[0]') === E('SHED.d / 2')); E('undo')(); out.push(!G().shed.rot); return out;
  });
  expect(r).toEqual(Array(7).fill(true));
});

test('Schneemann bleibt gespeichert, der Wintergast frisst nichts', async () => {
  for (const region of REGIONEN) {
    const g = rechner({ region }), r = await g.evaluate(() => { const E = window.__E, v = E('SIM.boar'); window.__st.sm = { x: 1, z: 1, y: window.__st.year, d: 1 }; E('wxNow').cover = 0.8; const d = [...Array(60).keys()].map((q) => q + 1).find((q) => E('winterGast')(q)); const w = d && E('winterGast')(d); window.__api.save(); return [!E('REG').wild || (!!w && !w.dig.length), v === E('SIM.boar')]; });
    expect(r, region).toEqual([true, true]); expect(await g.neuLaden(() => {}).evaluate(() => window.__st.sm && window.__st.sm.x), region).toBe(1);
  }
});

test('Unter Glas: Schnee und Regen bleiben draußen und auf den Scheiben, kein Schneemann, kein Wintergast, keine Regenjacke', async () => {
  const r = await rechner({ region: 'prpolar', pruef: true }).evaluate(() => {
    const E = window.__E, st = window.__st, n = { schnee: 0, regen: 0, drinnen: 0, dach: 0, nass: 0 }; E('glasTick')(0);
    for (let d = 1; d <= 365; d++) { st.day = d; E('updWeather')(d); E('glasTick')(0); const W = E('wxNow'); if (W.aus.cover > 0.12) n.schnee++; if (W.aus.rain) n.regen++; if (W.rain || W.snow || W.cover || E('winterGast')(d) || E('spassMenue()').some((q) => q[0] === 'schneemann') || E('wearOf')(d).w) n.drinnen++; if (W.aus.cover > 0.12 && E('glasWeiss').some((m) => m.visible) && E('glasWeiss').every((m) => m.visible || E('glasWeit')(m.userData.s) < 0.05)) n.dach++ /* die Seite zum Betrachter bleibt frei (Spieletest 4, 76) */; if (W.aus.rain && E('glasNass').every((m) => m.visible)) n.nass++; }
    return n;
  });
  expect(r.schnee).toBeGreaterThan(20); expect(r).toMatchObject({ drinnen: 0, dach: r.schnee, nass: r.regen });
});

test('Im Browser: Merkmal in „Planen“ wählt die Pflanze, „Zentrieren“ bleibt beim Zuschauen stehen, Schneemann wird gebaut', async ({ page }) => {
  const errors = await open(page, { raffer: 4 }), tx = (f) => page.evaluate((s) => window.__api.tx(new Function('o', 'return ' + s)), f);
  await page.evaluate(() => { window.__st.day = 100; window.__api.focusCell(2); });
  await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plAlle]');
  const karte = page.locator('.plK.wahl:not(.on)').nth(1), art = await karte.getAttribute('data-ch'); await karte.locator('.plC').first().click(); await expect(page.locator('.plK.wahl.on')).toHaveAttribute('data-ch', art); await expect(page.locator('.plK.on .plI')).toBeVisible();
  await page.evaluate(() => { window.__api.uiMode('cozy'); }); await tx('o.watchSet(true), o.folgePause(), o.figDo({ x: 0, z: 0 }, "kneel")'); await expect(page.locator('#zentr')).toBeVisible(); await tx('o.watchSet(false)');
  await tx('(o.wxNow.cover = 1, o.SPASS.next = 1e12, o.CMD.spass("schneemann"))'); await expect.poll(() => page.evaluate(() => { window.__api.tx((o) => { o.wxNow.cover = 1; }); return !!window.__st.sm && window.__api.tx((o) => !o.SPASS.k && o.smG.visible); }), { timeout: 25000 }).toBe(true);
  expect(errors).toEqual([]);
});

test('Badesachen: eigene Wahl, getrennt vom Alltag; ohne Wahl wie früher', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, san = E('sanChr'), bk = E('badeKleid'), C0 = E('CHR0'), an = (o) => { const c = san(Object.assign({}, C0, o)), b = bk(c); return [b.topArt, b.pants, b.top, c.topArt, c.pants]; };
    return { frei: an({ top: 2 }), bart: an({ beard: 'vollbart' }), wahl: an({ beard: 'vollbart', bade: 'zweiteiler', badeC: 3 }), hose: an({ bade: 'badehose', topArt: 'pulli' }), unsinn: an({ bade: 'x', badeC: 'y' }) };
  });
  expect(r).toEqual({ frei: ['badeanzug', 'bade', 2, 'tee', 'latz'], bart: ['ohne', 'bade', 1, 'tee', 'latz'], wahl: ['zweiteiler', 'bade', 3, 'tee', 'latz'], hose: ['ohne', 'bade', 1, 'pulli', 'latz'], unsinn: ['badeanzug', 'bade', 1, 'tee', 'latz'] });
});

test('Dunkelheit: Regionen mit fester Uhrzeit folgen dem Sonnenstand, alle anderen zeigen immer Tag', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => { const E = window.__E; return { uhr: (E('REG').scene || {}).uhr, k: [172, 290, 350].map((d) => { E('st').day = d; return E('dunkelK()'); }) }; });
    if (r.uhr == null) expect(r.k).toEqual([0, 0, 0]);
    else { expect(r.k[0]).toBe(0); expect(r.k[1]).toBeGreaterThan(0.2); expect(r.k[1]).toBeLessThan(r.k[2]); }
  }
});
