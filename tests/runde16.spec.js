// Runde 16: Datenprüfung und offene Punkte aus Phase 3 bis 6
// neue Kulturen, Läuse mit Ameisen und Leimring, Hund (braune Spitzen, Schwanz), Schatten von Hecke und Schuppen,
// Schuppen umsetzen, Werkbank, Pumpe mit Schlauch, Nachtfalter, Igel in der Wildhecke
const { test, expect } = require('@playwright/test');
const { open, bauen } = require('./helpers');

const startTake = async (page) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; window.__st.chrAuto = false; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  return errors;
};
const tapAt = async (page, x, z, y) => { const xy = await page.evaluate(([x, z, y]) => window.__api.xyOf(x, z, y), [x, z, y]); await page.mouse.click(xy.x, xy.y); };
const tapFor = async (page, x, z, y, txt) => { for (let i = 0; i < 6; i++) { await tapAt(page, x + (i % 3) * 0.12, z - (i % 3) * 0.1, y); await page.waitForTimeout(i < 3 ? 250 : 600); const m = page.locator('#objMenu'), t = (await m.isVisible()) ? await m.innerText().catch(() => '') : ''; if (t.includes(txt)) return; } };

test('Neue Kulturen: wachsen, blühen, tragen; Minze wuchert, Erbse bringt Stickstoff', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const b0 = o.BEDS[0], b1 = o.BEDS[1], A = ['A', 'H', 'V', 'I'], B = ['c', 't', 's', 'm'];
    b0.cells.forEach((c, i) => { const k = A[i % 4]; c.plan = [o.mkPhase(k, o.WIN[k][0] + 5)]; c.mulch = false; });
    b1.cells.forEach((c, i) => { const k = B[i % 4]; c.plan = [o.mkPhase(k, o.WIN[k][0] + 5)]; c.mulch = false; });
    o.resim();
    const kg = o.harvestByK(b0.cells.concat(b1.cells), 1, 366), keys = {};
    [b0, b1].forEach((b) => b.cells.forEach((c) => { const p = c.plan[0], k = p.k; for (let d = 100; d <= 300; d += 5) { const lk = o.lookOf(c, d); if (lk) (keys[k] = keys[k] || new Set()).add(lk.key.replace(/[nwhu]$/, '')); } }));
    const ks = {}; Object.keys(keys).forEach((k) => { ks[k] = [...keys[k]].join(' '); });
    return { kg, ks, legum: !!o.LEGUM.H, peren: ['c', 't', 's', 'm'].every((k) => o.PEREN[k]) };
  }));
  ['A', 'H', 'V', 'I', 'c', 't', 's', 'm'].forEach((k) => expect(r.kg[k], k).toBeGreaterThan(0.02));
  expect(r.ks.H).toMatch(/Hf/); expect(r.ks.H).toMatch(/Hf?p/); // Erbse blüht, dann Hülsen
  expect(r.ks.I).toMatch(/Ir/); // Paprika wird rot
  ['c', 't', 's', 'm'].forEach((k) => expect(r.ks[k], k).toMatch(new RegExp(k + 'f'))); // Kräuter blühen
  expect(r.legum && r.peren).toBe(true);
  // Minze erobert im neuen Jahr ein freies Nachbarfeld im selben Beet
  const sp = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[2]; b.cells.forEach((c) => { c.plan = []; }); const c0 = b.cells[0]; c0.plan = [o.mkPhase('m', 1)]; o.resim();
    const n0 = b.cells.filter((c) => c.plan.some((p) => p.k === 'm')).length; o.mintSpread(o.st.year);
    return [n0, b.cells.filter((c) => c.plan.some((p) => p.k === 'm')).length, o.JOUR.some((j) => /Minze/.test(j.txt || ''))];
  }));
  expect(sp[1]).toBe(sp[0] + 1); expect(sp[2]).toBe(true);
  // Panel und Erklärung kennen die neuen Kulturen
  expect(await page.evaluate(() => window.__api.tx((o) => o.CROP.H.n + '|' + o.CROP.c.n))).toMatch(/Erbse.*\|Schnittlauch/);
  expect(errors).toEqual([]);
});

test('Solarstrom nach PVGIS je Standort', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    // eine Datenquelle: LOCS[k].pvm (40-simulation.js), für alle Standorte mit PVGIS, 15° nach Süden
    const PV = Object.fromEntries(Object.entries(o.LOCS).filter(([, l]) => l.pvm).map(([k, l]) => [k, l.pvm]));
    const sum = (k) => PV[k].reduce((a, v, m) => a + v * [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 0);
    return { ulm: sum('ulm'), n: Object.keys(PV).length, all: Object.keys(PV).map(sum), jun: PV.ulm[5], dec: PV.ulm[11], cur: o.pvmOf()[5] };
  }));
  expect(r.n).toBeGreaterThanOrEqual(9);
  expect(r.ulm).toBeGreaterThan(1000); expect(r.ulm).toBeLessThan(1120);
  r.all.forEach((v) => { expect(v).toBeGreaterThan(850); expect(v).toBeLessThan(1450); });
  expect(r.jun / r.dec).toBeGreaterThan(4);
  expect(r.cur).toBeCloseTo(r.jun, 5);
  expect(errors).toEqual([]);
});

test('Obstbaum: Läuse mit Ameisen, Leimring hält sie unten; Ameisenstraße und Ring im Bild', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const t = o.GARD.trees.find((t) => t.art === 'apfel'), y = o.st.year, wx = o.wxYear(y, o.GARD.loc), wxp = o.wxYear(y - 1, o.GARD.loc);
    const a = o.treeYear(t, { y, wx, wxp, ev: [], donors: [] }), b = o.treeYear(t, { y, wx, wxp, ev: [{ t: 'leim', d: 70, y, tr: t.id }], donors: [] });
    return { id: t.id, a: [a.lausMax, a.ants, a.kg], b: [b.lausMax, b.ants, b.kg], can: [o.treeCan('leim', t.id, {}, 80), o.treeCan('leim', t.id, {}, 220)], kirsche: o.LAUSK.kirsche };
  }));
  expect(r.a[0]).toBeGreaterThan(0.3); // ohne Ring hüten Ameisen die Läuse
  expect(r.b[0]).toBeLessThan(r.a[0] / 2);
  expect(r.b[1]).toBe(0);
  expect(r.b[2]).toBeGreaterThan(r.a[2]);
  expect(r.can[0]).toBe(''); expect(r.can[1]).not.toBe('');
  // Vorschlag im Frühjahr, Ameisen am Stamm sichtbar, nach dem Ring nicht mehr
  const tasks = await page.evaluate(() => { window.__st.day = 100; return window.__api.tx((o) => { o.treesRun(true); return o.treeTasks(100).filter((x) => x.act === 'T:leim').length; }); });
  expect(tasks).toBeGreaterThan(0);
  await page.evaluate(() => { window.__st.day = 165; }); await page.waitForTimeout(700);
  const ants = () => page.evaluate((id) => window.__api.tx((o) => [o.stG.children.filter((m) => m.userData.ant === id).reduce((n, m) => n + (m.count || 1), 0), o.stG.children.filter((m) => m.userData.leim === id).length]), r.id);
  expect((await ants())[0]).toBeGreaterThan(5);
  await page.evaluate((id) => { window.__st.day = 90; window.__api.cmd('tact', 'leim', id, {}); window.__st.day = 165; }, r.id); await page.waitForTimeout(700);
  expect(await ants()).toEqual([0, 1]);
  expect(errors).toEqual([]);
});

test('Hund: markiert Pflanzen am Beetrand, abspülen verhindert braune Spitzen; Schwanzform wählbar', async ({ page }) => {
  const errors = await startTake(page);
  const m = await page.evaluate(() => window.__api.tx((o) => { o.resim(); return o.SIM.mark.find((e) => !e.rin) || null; }));
  expect(m).not.toBeNull();
  const r = await page.evaluate((m) => window.__api.tx((o) => { const c = o.cells[m.k]; window.__st.day = m.d + 0.3; return { mood: o.moodOf(c, m.d).k, look: o.lookOf(c, m.d + 4).key, why: o.yieldWhy(c, c.plan.indexOf(o.phaseOf(c, m.d))) }; }), m);
  expect(r.mood).toBe('pee'); expect(r.look).toMatch(/u$/); expect(r.why).toMatch(/Tiere/);
  // abspülen über das Hundemenü (Gießen am selben Tag)
  await page.evaluate((m) => window.__api.cmd('act', 'water', m.b), m);
  const r2 = await page.evaluate((m) => window.__api.tx((o) => { const e = o.SIM.mark.find((x) => x.k === m.k && x.d === m.d); return [e.rin, o.lookOf(o.cells[m.k], m.d + 4).key]; }), m);
  expect(r2[0]).toBe('abgespült'); expect(r2[1]).not.toMatch(/u$/);
  // Schwanz: vier Formen, gespeichert und gezeichnet
  const t = await page.evaluate(() => window.__api.tx((o) => {
    const px = (tail) => { const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d'); o.drawDog(g, { fur: 'braun', ears: 'steh', tail }, 'walk', 0); return c.toDataURL(); };
    return { diff: new Set(['rute', 'ringel', 'buschig', 'stummel'].map(px)).size, san: o.sanDog({ tail: 'ringel' }).tail, bad: o.sanDog({ tail: 'x' }).tail };
  }));
  expect(t).toEqual({ diff: 4, san: 'ringel', bad: 'rute' });
  expect(errors).toEqual([]);
});

test('Schatten von Hecke und Schuppen: im Lichtmodell und als Fläche in der Sonnenansicht', async ({ page }) => {
  const errors = await open(page, { path: 'index.html?stil=klassisch' });
  // C3-6: die gemalte Schattenfläche (wallShadow) gibt es nur in klassisch; papier zeichnet die Schattenkarte
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[0], near = o.shedShadeEst(b.x, b.z + b.d / 2 + 0.7).length, far = o.shedShadeEst(b.x, b.z + b.d / 2 + 6).length;
    return { near, far, walls: o.shedWalls().length, sh: o.shadeAt(o.st.year, 172).length };
  }));
  expect(r.near).toBeGreaterThan(0); expect(r.far).toBe(0); expect(r.walls).toBe(4); expect(r.sh).toBeGreaterThanOrEqual(4);
  // Sonnenansicht am Abend mit Westhecke: die Schattenfläche ist zu sehen
  await page.evaluate(() => { window.__api.cmd('hedge', 'W', 'wild'); window.__api.tx((o) => { o.GARD.hedges.forEach((H) => { H.y = o.st.year - 6; }); o.resim(); }); const s = window.__st; s.day = 172; s.sun = true; s.hour = 18; });
  await page.waitForTimeout(900);
  const vis = await page.evaluate(() => window.__api.tx((o) => [o.wallShadow.visible, o.wallShadow.geometry.attributes.position ? o.wallShadow.geometry.attributes.position.count : 0]));
  expect(vis[0]).toBe(true); expect(vis[1]).toBeGreaterThan(6);
  await page.evaluate(() => { window.__st.sun = false; }); await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__api.tx((o) => o.wallShadow.visible))).toBe(false);
  expect(errors).toEqual([]);
});

test('Schuppen umsetzen über das Menü; Werkbank baut Vogelscheuche und Nistkasten', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await startTake(page);
  const spots = await page.evaluate(() => window.__api.tx((o) => { const out = []; for (let x = -4; x <= 4; x += 0.5) for (let z = -2.5; z <= 2.5; z += 0.5) { const s = o.shedSpotAt(x, z); if (s && Math.hypot(s.x - o.GARD.shed.x, s.z - o.GARD.shed.z) > 1.5) out.push(s); } return out; }));
  expect(spots.length).toBeGreaterThan(2);
  await page.evaluate(() => { window.__st.day = 140; window.__st.follow = false; });
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=shedMove]');
  await expect(page.locator('#placeBar')).toBeVisible();
  const s = spots[0], xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toHaveText('Hierher umsetzen');
  await expect(page.locator('#placeT')).toContainText(/Schatten|Feldern/);
  await page.click('#placeGo');
  const n = await page.evaluate(() => window.__api.tx((o) => [o.GARD.shed.x, o.GARD.shed.z]));
  expect(Math.hypot(n[0] - s.x, n[1] - s.z)).toBeLessThan(0.3);
  // Werkbank: Vogelscheuche in zwei Tagen, danach aufstellen; Nistkasten hängt fertig am Baum
  await page.evaluate(() => { window.__api.cmd('ups', { bench: true }); window.__api.cmd('craft', 'scare'); });
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && o.GARD.build.item))).toBe('scare');
  await page.evaluate(() => { window.__st.day = 145; });
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build), null, { timeout: 20000 });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, !!(o.GARD.made && o.GARD.made.scare)]))).toEqual([false, true]);
  const sh2 = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await page.evaluate(() => document.querySelector('#objMenu [data-o=x]') && document.querySelector('#objMenu [data-o=x]').click());
  await tapFor(page, sh2.x, sh2.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#dlg .tourPick button', { hasText: 'Vogelscheuche aufstellen' }).click();
  await expect(page.locator('#placeBar')).toBeVisible(); await page.click('#placeOff'); // fertige Scheuche: gleich zur Platzwahl
  await bauen(page, 'Nistkasten aufhängen'); // mit Werkbank wird er dort gebaut
  await page.evaluate(() => { window.__st.day = 150; });
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build), null, { timeout: 20000 });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, o.GARD.nest > 0]))).toEqual([false, true]);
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
  await page.waitForFunction(() => window.__api.tx((o) => o.FIG.act && o.FIG.act.pose === 'water'), null, { timeout: 25000 });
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

test('Igel überwintert unter einer gewachsenen Wildhecke', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    o.GARD.pile = false; const none = o.hogHome();
    window.__api.cmd('hedge', 'W', 'wild'); const young = o.hogHome();
    o.GARD.hedges.forEach((H) => { H.y = o.st.year - 5; }); const old = o.hogHome();
    return [none, young, old && old.k, old && old.t];
  }));
  expect(r[0]).toBeNull(); expect(r[1]).toBeNull();
  expect(r[2]).toBe('hedge'); expect(r[3]).toMatch(/Wildhecke/);
  expect(errors).toEqual([]);
});

// Angepasst an das Tutorial (Interface-Review): Die alte Anleitung (st.guide) gibt es nicht mehr. Die Absicht bleibt: Der Knopf
// „Zuschauen“ ist auch während der ersten Schritte zu sehen; ein Tipp darauf beendet das Tutorial aber nicht ungewollt.
test('Zuschauen ist auch während der ersten Schritte zu sehen; Antippen beendet das Tutorial nicht', async ({ page }) => {
  await page.addInitScript(() => { if (sessionStorage.getItem('r16neu')) return; sessionStorage.setItem('r16neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=fresh]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; });
  await expect(page.locator('#coach')).toBeVisible();
  await expect(page.locator('#modeSeg [data-m=watch]')).toBeVisible();
  await page.click('#modeSeg [data-m=watch]', { force: true });
  await expect(page.locator('#toast')).toContainText('kommt im Tutorial');
  expect(await page.evaluate(() => [window.__st.tut != null, window.__st.watch])).toEqual([true, false]);
  await expect(page.locator('#coach')).toBeVisible();
  expect(errors).toEqual([]);
});
