// Runde 14 (Roadmap Phase 6): Gartenelemente – Teich, Hecke, Wasserschale, Schuppen-Baukasten, Strom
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
const tapAt = async (page, x, z, y) => { const xy = await page.evaluate(([x, z, y]) => window.__api.xyOf(x, z, y), [x, z, y]); await page.mouse.click(xy.x, xy.y); };
const tapFor = async (page, x, z, y, txt) => { for (let i = 0; i < 6; i++) { await tapAt(page, x + (i % 3) * 0.12, z - (i % 3) * 0.1, y); await page.waitForTimeout(i < 3 ? 250 : 600); const t = await page.locator('#objMenu').innerText().catch(() => ''); if (await page.locator('#objMenu').isVisible() && t.includes(txt)) return; } };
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
  await page.click('#objMenu [data-o=pondNew]');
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

test('Naturteich: Frösche ziehen zur Laichzeit ein und fressen Schnecken; Fischteich: zu viel Futter macht grünes Wasser', async ({ page }) => {
  const errors = await open(page);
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
  expect(errors).toEqual([]);
});

test('Hecke: Art und Seite wählen, Schatten im Lichtmodell, Formschnitt erst nach der Brutzeit', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 100; window.__st.follow = false; });
  await page.waitForTimeout(300);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=hedgeNew]');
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
  await page.evaluate(() => { window.__api.uiMode('plan'); window.__anim({ tx: -5.1, tz: -0.2, ty: 0, el: 85 }); });
  await page.waitForTimeout(1500);
  await tapFor(page, -5.1, -0.2, 1.6, 'Hainbuchenhecke');
  await expect(page.locator('#objMenu')).toContainText('Brutzeit');
  await expect(page.locator('#objMenu [data-o=hcut]')).toBeDisabled();
  await page.evaluate(() => { window.__st.day = 200; });
  await page.click('#objMenu .omX');
  await page.waitForTimeout(400);
  await tapFor(page, -5.1, -0.2, 1.8, 'Hainbuchenhecke');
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
  await page.click('#objMenu [data-o=bathNew]');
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
