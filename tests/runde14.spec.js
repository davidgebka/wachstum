// Runde 14 (Roadmap Phase 6): Gartenelemente – Teich, Hecke, Wasserschale, Schuppen-Baukasten, Strom
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');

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
const tapFor = async (page, x, z, y, txt) => { for (let i = 0; i < 6; i++) { await tapAt(page, x + (i % 3) * 0.12, z - (i % 3) * 0.1, y); await page.waitForTimeout(i < 3 ? 250 : 600); const m = page.locator('#objMenu'), t = (await m.isVisible()) ? await m.innerText().catch(() => '') : ''; if (await page.locator('#objMenu').isVisible() && t.includes(txt)) return; } };
const freeSpot = (page, size) => page.evaluate((size) => window.__api.tx((o) => { const L = o.GARD.lawn, out = []; for (let x = -L.w / 2; x <= L.w / 2; x += 0.25) for (let z = -L.d / 2; z <= L.d / 2; z += 0.25) { const s = o.pondSpotAt(x, z - 0.2, size); if (s) out.push(s); } return out; }), size);

test('Teich anlegen über den Schuppen: Art und Größe wählen, Platz antippen, anlegen', async ({ page }) => {
  const errors = await startTake(page);
  const spots = await freeSpot(page, 'klein');
  expect(spots.length).toBeGreaterThan(3);
  // über das Schuppenmenü
  await page.evaluate(() => { window.__st.day = 110; window.__st.follow = false; });
  await page.waitForTimeout(300);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#dlg .tourPick button', { hasText: 'Teich anlegen' }).click();
  await page.click('#dlg [data-pk=fisch]');
  await page.click('#dlg [data-ps=klein]');
  await page.click('#dlg [data-x=pondGo]');
  await expect(page.locator('#placeBar')).toBeVisible();
  expect(await page.evaluate(() => window.__st.speed)).toBe(0);
  const s = spots[Math.floor(spots.length / 2)], xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toHaveText('Hier anlegen');
  await page.click('#placeGo');
  const p = await page.evaluate(() => window.__api.tx((o) => o.GARD.pond));
  expect(p.kind).toBe('fisch'); expect(p.size).toBe('klein');
  expect(Math.hypot(p.x - s.x, p.z - s.z)).toBeLessThan(0.5);
  // die Figur läuft um den Teich herum, der Platz ist belegt
  expect(await page.evaluate(() => window.__api.tx((o) => o.gridFree(o.GARD.pond.x, o.GARD.pond.z)))).toBe(false);
  // Antippen öffnet das Teichmenü mit Füttern (in der Planung, damit die Kamera nicht der Figur folgt)
  await page.evaluate((p) => { window.__api.uiMode('plan'); window.__anim({ tx: p.x, tz: p.z, ty: 0, el: 85 }); }, p);
  await page.waitForTimeout(700);
  await page.waitForTimeout(800);
  await tapFor(page, p.x, p.z, 0.013, 'Fischteich');
  await expect(page.locator('#objMenu')).toContainText('Fischteich');
  await page.click('#objMenu [data-o=pfeed]');
  expect(await page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'fishfeed').length)).toBe(1);
  expect(errors).toEqual([]);
});

test('Naturteich: Frösche ziehen zur Laichzeit ein und fressen Schnecken; Fischteich: zu viel Futter macht grünes Wasser', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, y0 = window.__st.year; window.__st.day = 140;
    A.cmd('pond', { x: -0.3, z: 1.8, size: 'mittel', kind: 'natur' });
    const amph = (y, d) => { window.__st.year = y; return A.tx((o) => o.pondAmph(d)); };
    const a = { now: amph(y0, 200), next: amph(y0 + 1, 100), later: amph(y0 + 2, 100) };
    window.__st.year = y0 + 2; A.sim(); const hN = A.simHash();
    A.cmd('pondKind', 'fisch'); const fish = A.tx((o) => o.pondAmph(200)); const hF = A.simHash();
    // Fischteich: zwei Wochen jeden Tag füttern
    for (let d = 190; d < 204; d++) { window.__st.day = d; A.cmd('act', 'fishfeed', 'pond'); }
    const alg = A.tx((o) => [o.SIM.pond[188], o.SIM.pond[204], o.SIM.pond[250]]);
    return { a, fish, hN, hF, alg };
  });
  expect(r.a.now).toBe(0); // im Mai angelegt: die Laichzeit ist vorbei
  expect(r.a.next).toBe(0.5);
  expect(r.a.later).toBe(1);
  expect(r.fish).toBeLessThan(0.2); // Fische fressen den Laich
  expect(r.hN).not.toBe(r.hF); // weniger Frösche, mehr Schneckenschaden
  expect(r.alg[1]).toBeGreaterThan(0.5);
  expect(r.alg[2]).toBeLessThan(r.alg[1] / 2);
  expect(r.alg[0]).toBeLessThan(0.3);
});

test('Hecke: Art und Seite wählen, Schatten im Lichtmodell, Formschnitt erst nach der Brutzeit', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 100; window.__st.follow = false; });
  await page.waitForTimeout(300);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#dlg .tourPick button', { hasText: 'Hecke pflanzen' }).click();
  await page.click('#dlg [data-hk=hainbuche]');
  await page.click('#dlg [data-hs=W]');
  await expect(page.locator('#hedgeShade')).toContainText('abends');
  await page.click('#dlg [data-hs=S]');
  await expect(page.locator('#hedgeShade')).toContainText('Sonne');
  await page.click('#dlg [data-hs=W]');
  await page.click('#dlg [data-x=hedgeGo]');
  const H = await page.evaluate(() => window.__api.tx((o) => o.GARD.hedges));
  expect(H.length).toBe(1); expect(H[0].s).toBe('W'); expect(H[0].k).toBe('hainbuche');
  // drei Jahre später: Die Hecke ist hoch und nimmt Beet I abends Licht
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const rl = () => o.cells.filter((c) => c.b.id === 'I').reduce((s, c) => s + c.rl[172], 0);
    o.st.year += 3; o.st.day = 130; o.resim(); const withH = rl(), h = o.hedgeH(o.GARD.hedges[0], o.st.year, 130);
    const keep = o.GARD.hedges; o.GARD.hedges = undefined; o.resim(); const without = rl(); o.GARD.hedges = keep; o.resim();
    return { withH, without, h };
  }));
  expect(r.h).toBeGreaterThan(1.5);
  expect(r.withH).toBeLessThan(r.without * 0.97);
  // im Mai brüten Vögel: Schneiden ist gesperrt; im Juli geht der Formschnitt und hält die Höhe
  await page.evaluate(() => { window.__api.uiMode('plan'); window.__anim({ tx: -(window.__api.tx((o) => o.GARD.lawn.w)) / 2 - 0.3, tz: -0.2, ty: 0, el: 85 }); });
  await page.waitForTimeout(1500);
  await tapFor(page, -(await page.evaluate(() => window.__api.tx((o) => o.GARD.lawn.w))) / 2 - 0.3, -0.2, 1.6, 'Hainbuchenhecke');
  await expect(page.locator('#objMenu')).toContainText('Brutzeit');
  await expect(page.locator('#objMenu [data-o=hcut]')).toBeDisabled();
  await page.evaluate(() => { window.__st.day = 200; });
  await page.click('#objMenu .omX');
  await page.waitForTimeout(400);
  await tapFor(page, -(await page.evaluate(() => window.__api.tx((o) => o.GARD.lawn.w))) / 2 - 0.3, -0.2, 1.8, 'Hainbuchenhecke');
  await expect(page.locator('#objMenu [data-o=hcut]')).toBeEnabled();
  await page.click('#objMenu [data-o=hcut]');
  const h2 = await page.evaluate(() => window.__api.tx((o) => o.hedgeH(o.GARD.hedges[0], o.st.year, 260)));
  expect(h2).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test('Wasserschale: aufstellen, frisches Wasser hält im Sommer nur kurz, Vögel kommen öfter', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 180; window.__st.follow = false; });
  await page.waitForTimeout(300);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#dlg .tourPick button', { hasText: 'Wasserschale aufstellen' }).click();
  await expect(page.locator('#placeBar')).toBeVisible();
  const s = await page.evaluate(() => window.__api.tx((o) => { for (let x = -1; x <= 2; x += 0.25) for (let z = 1.5; z <= 2.6; z += 0.25) { const b = o.bathSpotAt(x, z); if (b) return b; } return null; }));
  expect(s).not.toBe(null);
  const xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await page.click('#placeGo');
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const dry = []; for (let d = 182; d < 230; d++) if (o.WX.rain[d] < 0.5 && o.WX.rain[d - 1] < 0.5) dry.push(d);
    const n = (on) => { let k = 0; const keep = o.GARD.bath; if (!on) o.GARD.bath = null; for (let d = 150; d < 250; d++) { if (on) o.ACTS.push({ t: 'bathfill', b: 'bath', d, y: o.st.year }); k += o.guestsOf(d).length; } o.GARD.bath = keep; return k; };
    return { bath: o.GARD.bath, full: o.bathFull(180), stale: dry.length ? o.bathFull(dry.find((d) => d > 186) || 230) : false, without: n(false), withB: n(true) };
  }));
  expect(r.bath).not.toBe(null);
  expect(r.full).toBe(true);
  expect(r.stale).toBe(false); // nach einer Woche ohne frisches Wasser
  expect(r.withB).toBeGreaterThan(r.without);
  expect(errors).toEqual([]);
});

test('Schuppen-Baukasten: erst planen, dann bauen; Dachgröße und Eindeckung füllen die Tonne, bleibt nach dem Neuladen', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 150; window.__st.follow = false; window.__api.uiMode('plan'); });
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await page.evaluate((s) => window.__anim({ tx: s.x, tz: s.z, ty: 0, el: 80 }), sh);
  await page.waitForTimeout(1200);
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=shedKit]');
  await expect(page.locator('#shedPrev')).toBeVisible();
  const tank0 = await page.evaluate(() => window.__api.tx((o) => [o.SIM.tank.reduce((a, b) => a + b, 0), o.SHED ? 0 : 0]));
  await page.click('#kitOpts [data-k=roof][data-v=pult]');
  await page.click('#kitTabs [data-v=dach]');
  await page.click('#kitOpts [data-k=cover][data-v=holz]');
  await page.click('#kitOpts [data-k=solar][data-v="2"]');
  await expect(page.locator('#kitInfo')).toContainText('80 %');
  await page.click('#kitTabs [data-v=farbe]');
  await page.click('#kitOpts [data-c=wall][data-v="#3d6597"]');
  // erst ein Plan: der Schuppen bleibt, bis gebaut ist
  expect(await page.evaluate(() => window.__api.tx((o) => (o.GARD.shed.kit || {}).roof || 'sattel'))).toBe('sattel');
  await expect(page.locator('#kitPlan')).toContainText('Arbeitstage');
  await expect(page.locator('#kitPlan')).toContainText('nicht bei Regen');
  await page.click('#kitPlan [data-b=go]');
  await expect(page.locator('#dlg')).toBeHidden(); // Auftrag erteilt: Fenster zu (R2-4.3); der Stand steht beim nächsten Öffnen da
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog()));
  await expect(page.locator('#kitPlan')).toContainText('Schritt 1 von');
  const eta = await page.evaluate(() => window.__api.tx((o) => o.buildEta(o.GARD.build)));
  expect(eta).toBeGreaterThan(150); expect(eta).toBeLessThan(200);
  await page.click('#dlg [data-x=close]');
  await tapFor(page, sh.x, sh.z, 1.5, 'Schritt');
  await expect(page.locator('#objMenu [data-o=buildStop]')).toBeVisible();
  await page.evaluate(() => window.__api.tx((o) => 0)); await page.keyboard.press('Escape');
  await page.evaluate((d) => { window.__st.day = d; }, eta);
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build));
  const r = await page.evaluate(() => window.__api.tx((o) => ({ kit: o.GARD.shed.kit, tank: o.SIM.tank.reduce((a, b) => a + b, 0) })));
  expect(r.kit.roof).toBe('pult'); expect(r.kit.cover).toBe('holz'); expect(r.kit.solar).toBe(2); expect(r.kit.col.wall).toBe('#3d6597');
  expect(r.tank).toBeLessThan(tank0[0]); // Holzschindeln saugen etwas auf
  // nach dem Neuladen ist der Schuppen noch derselbe
  await page.evaluate(() => window.__api.save && window.__api.save());
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  const k2 = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed.kit));
  expect(k2 && k2.roof).toBe('pult');
  expect(errors).toEqual([]);
});

test('Bauen braucht Zeit und Wetter: kein Fundament bei Frost, Werkzeugwand und Werkbank mit Licht helfen, eine Baustelle zur Zeit', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 20; window.__st.speed = 0; });
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const k0 = o.kitOf(), big = Object.assign({}, k0, { size: 'gross', wall: 'stein' }), steps = o.kitSteps(k0, big), B = (d, st2) => ({ k: 'kit', kit: big, steps: st2 || steps, y: o.st.year, d });
    const frostOk = (d) => o.WX.tmin[d] > -1 && o.WX.tmax[d] > 3;
    // im Januar: der erste Arbeitstag am Fundament ist ein frostfreier Tag
    const jan = o.buildAt(B(10), 60), firstOk = Array.from({ length: 200 }, (_, i) => i + 10).find(frostOk);
    const eta0 = o.buildEta(B(150));
    window.__api.cmd('ups', { tools: true }); const eta1 = o.buildEta(B(150));
    return { steps: steps.map((s) => s[2]), firstOk, jan, eta0, eta1, colour: o.kitSteps(k0, Object.assign({}, k0, { col: Object.assign({}, k0.col, { wall: '#3d6597' }) })) };
  }));
  expect(r.steps.slice(0, 2)).toEqual(['Fundament', 'Wände']);
  expect(r.colour).toEqual([['dry', 1, 'Streichen']]);
  if (r.firstOk > 60) expect(r.jan.step).toBe(0); // bis dahin kein Frosttag zum Bauen
  expect(r.eta1).toBeLessThanOrEqual(r.eta0); // Werkzeugwand: schneller
  // Werkbank mit Licht: Lampe muss Strom haben
  const lamp = await page.evaluate(() => window.__api.tx((o) => {
    const k0 = o.kitOf(), big = Object.assign({}, k0, { size: 'gross' }), steps = o.kitSteps(k0, big), B = { k: 'kit', kit: big, steps, y: o.st.year, d: 150 };
    window.__api.cmd('ups', { bench: true }); const a = o.buildEta(B);
    window.__api.cmd('shedKit', Object.assign({}, k0, { roof: 'pult', solar: 2 })); const p = JSON.parse(JSON.stringify(o.GARD.power || {})); p.on = Object.assign({}, p.on || {}, { lamp: true });
    window.__api.cmd('power', Object.assign({ order: ['vork', 'drip', 'pump', 'fountain', 'lights', 'lamp'], lights: { where: 'schuppen', col: 'warm', timer: true } }, p));
    return { a, b: o.buildEta(B), lampOk: o.powOk('lamp', 160) };
  }));
  expect(lamp.lampOk).toBe(true);
  expect(lamp.b).toBeLessThan(lamp.a);
  // große Tonne über die Baustelle; solange sie läuft, ist kein zweiter Bau möglich
  await page.evaluate(() => { window.__api.cmd('ups', {}); window.__st.day = 160; window.__api.uiMode('plan'); });
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog()));
  await page.click('#kitTabs [data-v=ausbau]');
  await page.click('#kitOpts [data-up=tank500]');
  await expect(page.locator('#dlg')).toBeHidden(); // Fenster zu nach dem Auftrag (R2-4.3)
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog('ausbau')));
  await expect(page.locator('#kitOpts [data-up=bench]')).toBeDisabled();
  await expect(page.locator('#kitOpts [data-up=tank500]')).toHaveText('im Bau');
  await page.click('#dlg [data-x=close]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.TANK))).toBe(300);
  const eta = await page.evaluate(() => window.__api.tx((o) => o.buildEta(o.GARD.build)));
  await page.evaluate((d) => { window.__st.day = d; }, eta);
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build));
  expect(await page.evaluate(() => window.__api.tx((o) => [o.TANK, o.GARD.ups.tank500]))).toEqual([500, true]);
  // abbrechen
  await page.evaluate(() => { window.__api.cmd('build', { k: 'up', up: 'bench', on: true, steps: [['any', 2, 'Werkbank']] }); window.__api.cmd('buildStop'); });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, !!o.GARD.ups.bench]))).toEqual([false, false]);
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
  await page.waitForTimeout(1200);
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
