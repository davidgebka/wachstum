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
