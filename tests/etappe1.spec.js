// Etappe 1a: Lichterkette folgt dem Schuppen, Leiter am Stamm, Standardtiere Süddeutschland (Wolle, Willy/Bo/Nala/Luna)
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test('Lichterkette: der Schuppen wird versetzt und gedreht, das Kettenende hängt am neuen Befestigungspunkt', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('power', undefined);
    A.tx((o) => { const k = JSON.parse(JSON.stringify(o.kitOf())); k.solar = 2; o.GARD.shed.kit = k; });
    A.tx((o) => { const P = o.GARD.power || (o.GARD.power = {}); P.on = Object.assign({}, P.on, { lights: true }); });
    const sx = A.tx((o) => [o.GARD.shed.x, o.GARD.shed.z]);
    const e0 = A.lightsEnds();
    A.shedTo(sx[0] + 1.3, sx[1] - 0.9, 0);
    const e1 = A.lightsEnds();
    A.shedTo(sx[0] + 1.3, sx[1] - 0.9, 90);
    const e2 = A.lightsEnds();
    return { sx, e0, e1, e2 };
  });
  expect(r.e0).not.toBeNull();
  // verschoben: beide Enden wandern um denselben Versatz mit
  expect(r.e1[0][0] - r.e0[0][0]).toBeCloseTo(1.3, 1); expect(r.e1[0][2] - r.e0[0][2]).toBeCloseTo(-0.9, 1);
  expect(r.e1[1][0] - r.e0[1][0]).toBeCloseTo(1.3, 1);
  // gedreht um 90 Grad: die Kette läuft nun entlang z statt entlang x
  expect(Math.abs(r.e1[1][0] - r.e1[0][0])).toBeGreaterThan(0.5);
  expect(Math.abs(r.e2[1][2] - r.e2[0][2])).toBeGreaterThan(0.5); expect(Math.abs(r.e2[1][0] - r.e2[0][0])).toBeLessThan(0.1);
  expect(errors).toEqual([]);
});

test('Leiter: die Spitze liegt am Stamm (Abstand zur Achse gleich Stammradius), bei jungem und altem Baum', async ({ page }) => {
  const errors = await open(page);
  const out = [];
  for (const [age, ul] of [[1, 'm9'], [25, 'saem']]) {
    const r = await page.evaluate(([age, ul]) => {
      const A = window.__api, ok = A.tx((o) => { if (!o.GARD.trees.length) return false; const t = o.GARD.trees[0]; t.s.age = age; if (o.ulOf(t.art, ul) && o.ulOf(t.art, ul).id === ul) t.ul = ul; o.runSim(); return true; });
      if (!ok) return null; return A.ladderAt(0);
    }, [age, ul]);
    out.push(r);
  }
  for (const r of out) {
    expect(r).not.toBeNull();
    expect(Math.abs(r.rTop - r.rStem)).toBeLessThan(0.005); // berührt, ohne einzudringen
    expect(r.dBase).toBeGreaterThan(r.rStem + 0.3); expect(r.dBase).toBeLessThan(r.rStem + 1.0); // Fuß nah davor, nicht an der Krone
  }
  expect(out[1].rStem).toBeGreaterThan(out[0].rStem); // alter Stamm dicker
  expect(errors).toEqual([]);
});

test('Standardwerte Süd: Hund Wolle schwarz-weiß, Besuchskatzen Willy, Bo, Nala, Luna, eigene Katze Minka', async ({ page }) => {
  const errors = await open(page, { before: (p) => p.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* egal */ } }) });
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('pets', []); const leer = A.tx((o) => o.GARD.pets.length);
    return { cats: A.tx((o) => o.CATS.map((c) => c.n)), leer, texte: A.tx((o) => o.CATS.map((c) => c.t).join(' ')) };
  });
  expect(r.cats).toEqual(['Willy', 'Luna', 'Bo', 'Nala']);
  expect(r.texte).not.toMatch(/Mimi|Karlo|Paula/);
  const n = await page.evaluate(() => { const A = window.__api; A.cmd('petAdd', 'hund'); A.cmd('petAdd', 'katze'); return A.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + p.fur)); });
  expect(n).toEqual(['hund:Wolle:schwarzweiss', 'katze:Minka:weiss']);
  expect(errors).toEqual([]);
});

test('Standardgarten: ein neuer Garten hat den Hund Wolle, schwarz-weiß', async ({ page }) => {
  const errors = await open(page);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.filter((p) => p.sp === 'hund').map((p) => p.n + ':' + p.fur)))).toEqual(['Wolle:schwarzweiss']);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.dog.fur))).toBe('schwarzweiss');
  expect(errors).toEqual([]);
});

test('alter Spielstand mit Hund Fiete und Katzen-ID mimi lädt ohne Fehler und behält Fiete', async ({ page }) => {
  await page.addInitScript(() => {
    const a = sessionStorage.getItem('alt1'); if (a == null) return; sessionStorage.removeItem('alt1');
    const g = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); delete g.gard.pets; g.gard.dog = { n: 'Fiete', fur: 'braun', size: 'mittel', ears: 'schlapp' }; g.gard.catWho = 'mimi';
    localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(g));
  });
  const errors = await open(page);
  await page.evaluate(() => { window.__api.save(); sessionStorage.setItem('alt1', '1'); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  const r = await page.evaluate(() => ({ pets: window.__api.tx((o) => o.GARD.pets.map((p) => p.n + ':' + p.fur)), mimi: window.__api.catTexOk('mimi'), karlo: window.__api.catTexOk('karlo'), paula: window.__api.catTexOk('paula'), bo: window.__api.catTexOk('bo') }));
  expect(r.pets).toEqual(['Fiete:braun']);
  expect(r.mimi && r.karlo && r.paula && r.bo).toBe(true);
  expect(errors).toEqual([]);
});

// ---------------------------------------------------------------------------------------------------------------------
// Etappe 1b: Wasserquellen (Paketfeld water, Wasserhahn, Sprenkler) und Pause (Vesper, Paketfeld pause, Figur rast)
// ---------------------------------------------------------------------------------------------------------------------
test('Etappe 1b: Süd-Paket hat water und pause, Ligurien und Japan übernehmen sie', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api, S = A.tx((o) => o.REG);
    return { w: S.water.quellen.map((q) => q.k), g: S.water.geraete.map((q) => q.k + ':' + q.eff), p: S.pause.n, sp: S.pause.sprueche.length, ort: S.pause.ort, eff: A.tx((o) => [o.waterEff('kanne'), o.waterEff('tropf'), o.waterEff('sprenkler')]) };
  });
  expect(r.w).toEqual(expect.arrayContaining(['tonne', 'teich', 'hahn']));
  expect(r.g).toEqual(expect.arrayContaining(['kanne:1', 'tropf:0.78']));
  expect(r.eff[2]).toBeGreaterThan(r.eff[0]); expect(r.eff[0]).toBeGreaterThan(r.eff[1]); // Sprenkler > Hand > Tropf
  expect(r.p).toBe('Vesper'); expect(r.sp).toBeGreaterThanOrEqual(8); expect(r.sp).toBeLessThanOrEqual(10);
  expect(r.ort).toEqual(expect.arrayContaining(['bank', 'stuhl'])); // Platzhalter für A3
  const alle = await page.evaluate(() => window.__api.tx((o) => ['lig', 'jp'].map((k) => o.REGIONS[k] && o.REGIONS[k].water === o.REGIONS.sued.water && o.REGIONS[k].pause === o.REGIONS.sued.pause)));
  expect(alle).toEqual([true, true]); // Gerüst (wip): Ligurien und Japan nehmen vorerst das Süd-Paket
  expect(errors).toEqual([]);
});

test('Etappe 1b: Wasserhahn gebaut, Gießen ohne Tonnenwasser, Leitungswasser getrennt gezählt', async ({ page }) => {
  const errors = await open(page);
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
  expect(errors).toEqual([]);
});

test('Etappe 1b: Sprenkler braucht mehr Wasser als Gießen von Hand und als der Tropfschlauch, Krautfäule etwas stärker', async ({ page }) => {
  const errors = await open(page);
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
  expect(errors).toEqual([]);
});

test('Etappe 1b: ohne Hahn und Sprenkler bleibt die Rechnung genau wie vorher (Vergleichsstand, Schalter ändern nichts)', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api, h0 = A.simHash();
    A.cmd('ups', { hahn: true, sprinkler: true }); const h1 = A.simHash();
    A.cmd('ups', {}); const h2 = A.simHash();
    A.cmd('ups', { bench: true }); A.cmd('ups', {}); const h3 = A.simHash();
    return { h0, h1, h2, h3 };
  });
  expect(r.h1).not.toBe(r.h0); expect(r.h2).toBe(r.h0); expect(r.h3).toBe(r.h0);
  expect(errors).toEqual([]);
});
