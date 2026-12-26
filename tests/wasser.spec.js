// Wasser und Strom: Speicher, Hahn, Sprenkler, Tropfschlauch, Pumpe, Solar, Winterfestes Wasser
const { test, expect } = require('@playwright/test');
const { open, ruhe, reiter, startTake, tapFor, amZiel } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const tick = (page, txt) => page.locator('.tasks li', { hasText: txt }).locator('.tick').first().click();

test('Wasserhahn gebaut, Gießen ohne Tonnenwasser, Leitungswasser getrennt gezählt', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, stat = () => A.tx((o) => { o.runSim(); return { from: o.SIM.from[366], tap: o.SIM.tap[366] }; });
    const a = stat(); A.cmd('ups', { hahn: true }); const b = stat(); A.cmd('hose', 'tonne'); const c = stat(); A.cmd('hose', 'hahn');
    const s = A.tx((o) => ({ hahn: o.hahnOn(), hose: o.hoseTap() }));
    A.cmd('ups', {}); const d = stat();
    return { a, b, c, s, d };
  });
  expect(r.a.from).toBeGreaterThan(50); // ohne Hahn: erst die Tonne
  expect(r.b.from).toBe(0); // mit Hahn: der Schlauch nimmt Leitungswasser, die Tonne bleibt unberührt
  expect(r.b.tap).toBeCloseTo(r.a.from + r.a.tap, 0); // dieselbe Wassermenge, nur anders gezählt
  expect(r.c.from).toBeCloseTo(r.a.from, 3); expect(r.c.tap).toBeCloseTo(r.a.tap, 3); // Schalter „erst Tonne“ gibt das alte Verhalten
  expect(r.s).toEqual({ hahn: true, hose: true });
  expect(r.d.from).toBe(r.a.from); expect(r.d.tap).toBe(r.a.tap); // Hahn abgebaut: wie vorher
});

test('Sprenkler braucht mehr Wasser als Gießen von Hand und als der Tropfschlauch, Krautfäule etwas stärker', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, tot = () => A.tx((o) => { o.runSim(); return o.SIM.from[366] + o.SIM.tap[366]; }), tom = () => A.harvest().T || 0;
    const hand = tot(), tomHand = tom();
    A.cmd('ups', { hahn: true, sprinkler: true }); const spr = tot(), tomSpr = tom(), tage = A.tx((o) => o.SIM.spr.map((a) => a.reduce((s, v) => s + v, 0)));
    A.cmd('ups', { hahn: true }); const hahn = tot(), tomHahn = tom();
    // Tropfschlauch: Module aufs Dach, Verbraucher an
    A.cmd('ups', {}); A.tx((o) => { const k = JSON.parse(JSON.stringify(o.kitOf())); k.solar = 3; o.GARD.shed.kit = k; });
    A.cmd('power', { order: ['vork', 'drip', 'pump', 'fountain', 'lights', 'lamp'], on: { vork: true, drip: true, pump: true, fountain: true, lights: true, lamp: false }, lights: { where: 'schuppen', col: 'warm', timer: true } });
    const drip = tot();
    return { hand, spr, hahn, drip, tomHand, tomSpr, tomHahn, tage };
  });
  expect(r.hahn).toBeCloseTo(r.hand, 0); // Hahn allein ändert die Menge nicht
  expect(r.spr).toBeGreaterThan(r.hand * 1.1); expect(r.spr).toBeLessThan(r.hand * 1.25); // 1,17 gegenüber der Kanne
  expect(r.drip).toBeLessThan(r.hand); // Tropfschlauch spart
  expect(r.spr).toBeGreaterThan(r.drip);
  expect(r.tage.some((n) => n > 0)).toBe(true);
  expect(r.tomSpr).toBeLessThan(r.tomHahn); expect(r.tomSpr).toBeGreaterThan(r.tomHahn * 0.9); // leicht, nicht dramatisch
});

test('Ohne Hahn und Sprenkler bleibt die Rechnung genau wie vorher (Vergleichsstand, Schalter ändern nichts)', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, h0 = A.simHash();
    A.cmd('ups', { hahn: true, sprinkler: true }); const h1 = A.simHash();
    A.cmd('ups', {}); const h2 = A.simHash();
    A.cmd('ups', { bench: true }); A.cmd('ups', {}); const h3 = A.simHash();
    return { h0, h1, h2, h3 };
  });
  expect(r.h1).not.toBe(r.h0); expect(r.h2).toBe(r.h0); expect(r.h3).toBe(r.h0);
});

test('Regenspeicher: Inhalt je Art, fremde erst ab Jahr 2, freier Ring verdunstet und bleibt nach dem Laden stehen', async () => {
  const gesperrt = { 'wachstum-profil': JSON.stringify({ v: 1, reg: 'sued', st: {}, stufen: true, unlocks: { allFree: false, items: {} } }) }, r = rechner({ speicher: gesperrt });
  const a = await r.evaluate(() => { const A = window.__api, L = () => A.tx((o) => [o.tankArtK(), o.tankKap()]), l = { start: L(), zu: A.cmd('tankArt', 'fass'), ohnePlatz: A.cmd('tankArt', 'ring') }; l.ibc = [A.cmd('tankArt', 'ibc'), ...L()]; window.__st.year++; l.fass = [A.cmd('tankArt', 'fass'), ...L()]; return l; });
  expect(a.start).toEqual(['tonne', 300]); expect(a.zu).toBe(false); expect(a.ohnePlatz).toBe(false); expect(a.ibc).toEqual([true, 'ibc', 1000]); expect(a.fass).toEqual([true, 'fass', 300]);
  const lig = rechner({ region: 'lig' });
  const b = await lig.evaluate(() => window.__api.tx((o) => { let sp = null; for (let x = -7; x <= 7 && !sp; x += 0.25) for (let z = 4; z >= -4 && !sp; z -= 0.25) sp = o.tankSpotAt(x, z, 'ring');
    const beet = o.GARD.beds[0], aufBeet = o.tankSpotAt(beet.x, beet.z, 'ring'), ok = window.__api.cmd('tankArt', 'ring', sp); window.__api.cmd('tank2'); window.__api.save(); return { sp, aufBeet, ok, zwei: !!o.GARD.tank2, kap: o.tankKap(), max: Math.max(...o.SIM.tank), min: Math.min(...o.SIM.tank) }; }));
  expect(b.ok).toBe(true); expect(b.aufBeet).toBeNull(); expect(b.zwei).toBe(false); expect(b.kap).toBe(1800); expect(b.max).toBeLessThanOrEqual(1800); expect(b.min).toBeGreaterThanOrEqual(0);
  expect(await lig.neuLaden().evaluate(() => window.__api.tx((o) => [o.tankArtK(), o.GARD.tankAt.x, o.GARD.tankAt.z]))).toEqual(['ring', b.sp.x, b.sp.z]);
  expect(await lig.neuLaden((g) => { g.gard.tankAt = { x: 'quatsch' }; g.gard.kompArt = '<b>'; }).evaluate(() => window.__api.tx((o) => [o.tankArtK(), o.kompArtK()]))).toEqual(['zisterne', 'draht']);
});

test('Wasser je Region: Ligurien fängt den Überlauf im Becken auf, Japan schöpft aus dem Bach, Süd bleibt bei Tonne und Leitung', async () => {
  const f = () => window.__api.tx((o) => {
    o.runSim(); const S = o.SIM, a = (x) => Array.from(x).slice(80, 366), out = { zweit: o.zweitW(), beck: S.beck ? [Math.max(...a(S.beck)), Math.min(...a(S.beck))] : null, tap: S.tap[366], von: S.from[366] };
    const q = o.beckenQ(); if (q) { const k = q.becken; q.becken = { kap: 0, offen: 0 }; o.runSim(); out.ohne = o.SIM.from[366]; q.becken = k; o.runSim(); } return out;
  });
  const [s, l, j] = await Promise.all(['sued', 'lig', 'jp'].map((region) => rechner({ region }).evaluate(f)));
  expect(s.beck).toBeNull(); expect(s.zweit).toBe('Leitungswasser');
  expect(j.beck).toBeNull(); expect(j.zweit).toBe('Bachwasser');
  expect(l.tap).toBe(0); expect(l.beck[0]).toBeLessThanOrEqual(350); expect(l.beck[0]).toBeGreaterThan(100); expect(l.beck[1]).toBeLessThan(60); expect(l.von).toBeGreaterThanOrEqual(l.ohne);
});

test('Strom: Süden Solar nach Neigung und Ausrichtung, Ligurien ohne, Japan am Hausanschluss', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const A = window.__api, da = o.stromDa(), jahr = (solar, roof, rot) => { o.GARD.shed.rot = rot; A.cmd('shedKit', { roof, solar }); return o.pvFaktor().reduce((s, f, m) => s + f * o.pvmOf()[m] * [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 0); };
    const j = [jahr(2, 'pult', 0), jahr(2, 'pult', 90), jahr(2, 'flach', 0)], solar = o.solarN();
    A.cmd('ups', { pump: true, gefaelle: true }); A.cmd('power', Object.assign({ netz: 1 }, o.PWR0(), { on: { drip: true, pump: true, lights: true } }));
    return { art: o.stromArt(), da, j, solar, drip: o.dripOn(200), pump: o.pumpOn(200), licht: o.powOk('lights', 200), ups: Object.keys(o.UPS).filter(o.upFrei) };
  }));
  const s = await lies('sued'), l = await lies('lig'), j = await lies('jp');
  expect([s.art, l.art, j.art]).toEqual(['solar', 'ohne', 'netz']); expect([s.da, l.da, j.da]).toEqual([false, false, true]); expect([s.solar, l.solar, j.solar]).toEqual([2, 0, 0]);
  expect(Math.abs(s.j[2] - 1027)).toBeLessThan(15); // PVGIS für Ulm, 10° nach Süden
  expect(s.j[1]).toBeLessThan(s.j[0] * 0.92); // nach Osten gedreht weniger
  expect([l.drip, l.pump, l.licht]).toEqual([true, false, false]); expect([j.drip, j.pump, j.licht]).toEqual([true, true, true]);
  expect(l.ups).not.toContain('pump'); expect(l.ups).toContain('gefaelle'); expect(s.ups).not.toContain('gefaelle');
});

test('Strom: alte Gärten behalten ihr Verhalten (Japan ohne Module bleibt aus, Ligurien wechselt auf Gefälle)', async () => {
  const alt = (region, solar) => rechner({ region }).evaluate((n) => window.__api.tx((o) => {
    const g = JSON.parse(JSON.stringify(o.GARD)); g.shed.kit = Object.assign({}, o.kitOf(), { solar: n }); g.ups = { pump: true, bench: true }; g.power = Object.assign(o.PWR0(), { on: { vork: true, drip: true, pump: true, fountain: true, lights: true, lamp: false } });
    const r = JSON.parse(JSON.stringify(o.gardSet(g))), z = o.gardSet(JSON.parse(JSON.stringify(r))); return { on: r.power && r.power.on, ups: r.ups, solar: r.shed.kit.solar, fest: JSON.stringify(r) === JSON.stringify(z) };
  }), solar);
  const a = await alt('jp', 0), b = await alt('jp', 2), c = await alt('lig', 2);
  expect(a.on.lights).toBe(false); expect(b.on.lights).toBe(true); expect(b.solar).toBe(0);
  expect(c.on).toBeUndefined(); expect(c.ups).toEqual({ bench: true, gefaelle: true }); expect([a.fest, b.fest, c.fest]).toEqual([true, true, true]);
});

test('Winterfest: Regentonne leeren schützt vor dem Frostriss, gerissen hält sie weniger, bis sie geflickt ist', async ({ page }) => {
  const errors = await open(page);
  // Modellwetter: irgendwann ab November die erste Nacht unter −7 °C, dann reißt die volle Tonne
  const t0 = await page.evaluate(() => window.__api.tonne());
  const frost = t0.tmin.findIndex((v, d) => d >= 300 && v <= -7 && t0.tank[d - 1] > 150);
  expect(frost).toBeGreaterThan(300);
  expect(t0.crack).toBe(frost);
  expect(t0.cap[frost]).toBe(120); expect(t0.cap[frost - 1]).toBe(300);
  // die Aufgabe steht in der Planung; abhaken leert die Tonne, dann reißt nichts
  await page.evaluate(() => { window.__st.day = 300; window.__api.uiMode('plan'); });
  await ruhe(page);
  await expect(page.locator('.tasks li', { hasText: 'Regentonne vor dem ersten starken Frost leeren' })).toHaveCount(1);
  await tick(page, 'Regentonne vor dem ersten starken Frost leeren');
  const t1 = await page.evaluate(() => window.__api.tonne());
  expect(t1.crack).toBeNull(); expect(t1.tank[302]).toBe(0); expect(t1.cap[366]).toBe(300);
  // ohne Leeren reißt sie, man sieht den Riss, und im neuen Jahr hält sie nur 120 l, bis sie geflickt ist
  await expect(page.locator('.tasks li', { hasText: 'Regentonne vor dem ersten starken Frost leeren' })).toHaveCount(0);
  await page.evaluate(() => window.__api.cmd('unact', 'empty', 'tonne', 300));
  expect((await page.evaluate(() => window.__api.tonne())).crack).toBe(frost);
  await page.evaluate((d) => { window.__st.day = d + 2; }, frost);
  await page.waitForFunction(() => window.__api.cracked(), null, { timeout: 3000 });
  await page.evaluate(() => { window.__api.newYear(true); window.__st.day = 100; });
  const t2 = await page.evaluate(() => window.__api.tonne());
  expect(t2.gcrack).toBeGreaterThan(2000); expect(t2.cap[150]).toBe(120);
  await ruhe(page);
  await page.evaluate(() => window.__api.uiMode('plan'));
  await tick(page, 'einen Riss bekommen');
  const t3 = await page.evaluate(() => window.__api.tonne());
  expect(t3.cap[99]).toBe(120); expect(t3.cap[150]).toBe(300);
  expect(errors).toEqual([]);
});

test('Zweite Regentonne: doppelt so viel Platz, steht im Garten, bleibt gespeichert, lässt sich abbauen', async ({ page }) => {
  const errors = await open(page);
  const t0 = await page.evaluate(() => window.__api.tonne());
  expect(Math.max(...t0.cap)).toBe(300);
  await page.evaluate(() => { window.__st.day = 250; window.__api.uiMode('plan'); });
  await ruhe(page);
  await reiter(page, 'garten');
  await page.click('[data-act=tank2]');
  const t1 = await page.evaluate(() => window.__api.tonne());
  expect(t1.cap[200]).toBe(600);
  expect(Math.max(...t1.tank)).toBeGreaterThan(300);
  // weniger Leitungswasser, weil mehr Regen aufgefangen wird
  expect(t1.tap[366]).toBeLessThanOrEqual(t0.tap[366]);
  expect(await page.evaluate(() => [window.__api.tank2Visible(), !!window.__st.goals.tonne2])).toEqual([true, true]);
  await expect(page.locator('[data-act=tank2]')).toContainText('wieder abbauen');
  // nach dem Laden noch da
  await page.evaluate(() => window.__api.save());
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect((await page.evaluate(() => window.__api.tonne())).cap[200]).toBe(600);
  // abbauen
  await page.evaluate(() => { window.__st.day = 250; window.__api.uiMode('plan'); });
  await reiter(page, 'garten');
  await page.click('[data-act=tank2]');
  expect((await page.evaluate(() => window.__api.tonne())).cap[200]).toBe(300);
  expect(await page.evaluate(() => window.__api.tank2Visible())).toBe(false);
  expect(errors).toEqual([]);
});

test('Strom vom Schuppendach: Ertrag nach Monat und Ausrichtung, Baumschatten, Tropfschlauch spart Leitungswasser, Reihenfolge', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const A = window.__api, mean = (a, d0, d1) => { let s = 0; for (let d = d0; d <= d1; d++) s += a[d]; return s / (d1 - d0 + 1); };
    A.cmd('shedKit', { roof: 'pult', solar: 2 });
    const jun = mean(o.POWER.gen, 152, 181), dec = mean(o.POWER.gen, 335, 365);
    A.cmd('shedKit', { roof: 'sattel', solar: 2 }); const junS = mean(o.POWER.gen, 152, 181), decS = mean(o.POWER.gen, 335, 365);
    A.cmd('shedKit', { roof: 'pult', solar: 2 });
    // ein hoher Baum direkt südlich vor dem Schuppen beschattet das Dach (2,5 m hoch, ein kleiner Apfelbaum bleibt darunter)
    const sh = o.GARD.shed; o.GARD.trees.push(Object.assign(JSON.parse(JSON.stringify(o.GARD.trees[0])), { id: 'tz', x: sh.x, z: sh.z + 2.2 })); { const T = o.GARD.trees[o.GARD.trees.length - 1]; T.ul = 'saem'; T.s.G.forEach((g) => { g.L *= 2; }); } o.resim();
    const shade = o.roofShade(250), junT = mean(o.POWER.gen, 152, 181); o.GARD.trees.pop(); o.resim();
    // Tropfschlauch: weniger Leitungswasser
    const tap = () => o.SIM.tap.reduce((a, b) => a + b, 0) || Math.max(...o.SIM.tap);
    const p0 = JSON.parse(JSON.stringify(o.GARD.power || {})); const off = tap();
    A.cmd('power', Object.assign({}, p0, { on: Object.assign({}, (o.GARD.power || {}).on, { drip: true }) })); const on = tap(), dripDay = o.powOk('drip', 200);
    // ohne Module läuft nichts
    A.cmd('shedKit', { roof: 'pult', solar: 0 }); const none = o.powOk('drip', 200);
    return { jun, dec, junS, decS, shade, junT, off, on, dripDay, none };
  }));
  // PVGIS für Ulm, zwei Module: Juni gut 3,5 kWh am Tag, Dezember knapp 1 kWh (gut ein Viertel vom Juni)
  expect(r.jun).toBeGreaterThan(3); expect(r.jun).toBeLessThan(4.5);
  expect(r.dec).toBeLessThan(r.jun * 0.4);
  // Ost-West bringt weniger: im Juni bei hoher Sonne wenig, im Dezember fast ein Drittel (Neigung und Ausrichtung je Monat, F6)
  expect(r.junS).toBeLessThan(r.jun * 0.96); expect(r.decS).toBeLessThan(r.dec * 0.8);
  expect(r.shade).toBeLessThan(0.95); expect(r.junT).toBeLessThan(r.jun);
  expect(r.dripDay).toBe(true); expect(r.on).toBeLessThan(r.off);
  expect(r.none).toBe(false);
});

test('Stromkarte: Verbraucher umstellen, Lichterkette und Abend im Garten', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__api.cmd('shedKit', { roof: 'pult', solar: 2 }); window.__st.day = 200; window.__st.follow = false; window.__api.uiMode('plan'); });
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await page.evaluate((s) => window.__anim({ tx: s.x, tz: s.z, ty: 0, el: 80 }), sh);
  await ruhe(page);
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=power]');
  await expect(page.locator('#pwrBox')).toContainText('heute erzeugt');
  await page.click('#pwrBox [data-on=drip]');
  await page.click('#pwrBox [data-up=lights]');
  await page.click('#pwrBox [data-lc=bunt]');
  const pw = await page.evaluate(() => window.__api.tx((o) => o.GARD.power));
  expect(pw.on.drip).toBe(true); expect(pw.lights.col).toBe('bunt');
  expect(pw.order.indexOf('lights')).toBeLessThan(4);
  await page.click('#pwrBox [data-pw=eve]');
  await expect(page.locator('#eveBtn')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.eveK)), { timeout: 15000 }).toBeGreaterThan(0.8);
  await page.click('#eveBtn');
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.eveK)), { timeout: 15000 }).toBeLessThan(0.2);
  expect(errors).toEqual([]);
});

test('Pumpe mit Schlauch: eigenes Teil, die Figur gießt mit dem Schlauch; Nachtfalter am Licht kosten Bestäubung', async ({ page }) => {
  const errors = await startTake(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    window.__st.day = 175;
    const before = o.pumpOn(175); o.GARD.shed.kit = Object.assign({}, o.kitOf(), { solar: 2 }); window.__api.cmd('ups', { pump: true });
    return [before, o.pumpOn(175), !!o.UPS.pump];
  }));
  expect(r).toEqual([false, true, true]);
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[0]), 'water', 'Gießen', null, 'water')));
  await amZiel(page, () => window.__api.tx((o) => o.FIG.act && o.FIG.act.pose === 'water'));
  expect(await page.evaluate(() => window.__api.tx((o) => o.FIG.carry))).toBe('schlauch');
  // Schlauchbild unterscheidet sich vom Kannenbild
  const img = await page.evaluate(() => window.__api.tx((o) => { const px = (ex) => { const c = document.createElement('canvas'); c.width = 200; c.height = 240; o.drawChr(c.getContext('2d'), o.chrWorn(), 'water', 0, false, false, ex); return c.toDataURL(); }; return px({}) !== px({ tool: 'hose' }); }));
  expect(img).toBe(true);
  // Lichterkette kaltweiß die ganze Nacht: Kürbis schlechter bestäubt als mit warmweiß und Zeitschaltuhr
  const po = await page.evaluate(() => window.__api.tx((o) => {
    const q = () => { let s = 0, n = 0; o.cells.forEach((c) => c.plan.forEach((p, i) => { if (c.ys && c.ys[i] && c.ys[i].po != null && c.ys[i].po < 1.01) { s += c.ys[i].po; n++; } })); return n ? s / n : 1; };
    o.GARD.power = { order: ['lights', 'vork', 'drip', 'pump', 'fountain', 'lamp'], on: { lights: true }, lights: { where: 'schuppen', col: 'kalt', timer: false } }; o.resim(); const a = q();
    o.GARD.power.lights = { where: 'schuppen', col: 'warm', timer: true }; o.resim(); const b = q();
    return [a, b, o.mothLoss(180) >= 0];
  }));
  expect(po[0]).toBeLessThan(po[1]);
  expect(errors).toEqual([]);
});

test('„Mehr Wasser“ während einer Baustelle: Grund steht einmal oben, Text und Knopf haben Platz', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { o.CMD.build({ k: 'up', up: 'hahn', on: true, steps: [['frost', 9, 'Leitung']] }); o.ACT.wasserRat(); }));
  await expect(page.locator('#waBox [data-bw]')).toHaveCount(1); await expect(page.locator('#waBox [data-bw]')).toContainText('Gerade wird gebaut: ');
  const Z = await page.evaluate(() => { const D = document.querySelector('#dlgIn').getBoundingClientRect(); return [...document.querySelectorAll('#waBox .act')].filter((z) => z.querySelector('[data-ub]')).map((z) => { const b = z.querySelector('button'), q = b.getBoundingClientRect(), p = z.querySelector('p').getBoundingClientRect(); return { t: b.textContent, zu: b.disabled, p: p.width, frei: q.top >= p.bottom - 1, drin: q.right <= D.right }; }); });
  expect(Z.length).toBeGreaterThan(0);
  for (const z of Z) { expect(z.t).toMatch(/^Bauen, \d+ Tage?$/); expect(z.zu).toBe(true); expect(z.p).toBeGreaterThan(220); expect(z.frei && z.drin).toBe(true); }
  expect(errors).toEqual([]);
});

// Spieletest 8, Punkt 132: Für jeden Platz wurde die Laufkarte neu gebaut, das Spiel stand bis zu zwanzig Sekunden
test('Wasserbehälter verschieben: alle Plätze sind in unter einer Sekunde geprüft, auch im größeren Garten', () => {
  for (const region of REGIONEN) {
    const lang = rechner({ region }).jetzt((s) => window.__E(s), `(() => { const lang = [], alle = (k) => { const o = [], w = LAWN.w / 2, d = LAWN.d / 2; for (let x = -w; x <= w; x += 0.25) for (let z = LAWN.z - d; z <= LAWN.z + d; z += 0.25) { const p = tankSpotAt(x, z, k); if (p) o.push(p); } return o; };
      if (!GIBT.speicher) return lang; for (const m of [0, 4]) { packGarden(); GARD.lawn.w += m; applyGarden(false);
      Object.keys(TANKART).filter((k) => TANKART[k].frei && tankFrei(k)).forEach((k) => { const p = alle(k); if (!p.length) return; const q = p[Math.floor(p.length / 2)]; CMD.tankArt(k, q);
        const t = performance.now(), n = alle(k), ms = performance.now() - t; if (ms > 1000) lang.push(k + ' ' + Math.round(ms) + ' ms'); if (!n.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 0.3)) lang.push(k + ': der eigene Platz gilt als belegt'); }); } return lang; })()`);
    expect(lang, region).toEqual([]);
  }
});
