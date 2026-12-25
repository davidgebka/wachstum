// Runde 10b (Ökosystem): Transparenz hinter Bäumen und Schuppen, Kleidung nach Wetter
const { test, expect } = require('@playwright/test');
const { open, menue, reiter, bauen } = require('./helpers');
const { rechner } = require('./rechnen');

const startCozy = async (page) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.evaluate(() => { window.__st.speed = 0; });
  await page.waitForTimeout(300);
  return errors;
};

test('Steht die Figur hinter einem Baum, wird er halb durchsichtig, sonst nicht', async ({ page }) => {
  const errors = await startCozy(page);
  const f0 = await page.evaluate(() => window.__api.fades());
  const t = f0.trees[0], c = f0.cam;
  // hinter dem Baum: von der Kamera aus gesehen ein Stück weiter weg
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x - c[0] * 0.5, t.z - c[2] * 0.5]);
  await page.waitForFunction((id) => window.__api.fades().trees.find((q) => q.id === id).f === 0.4, t.id, { timeout: 5000 });
  // davor: der Baum ist wieder ganz zu sehen
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x + c[0] * 0.8, t.z + c[2] * 0.8]);
  await page.waitForFunction((id) => window.__api.fades().trees.find((q) => q.id === id).f === 1, t.id, { timeout: 5000 });
  // in der Planung gibt es keine Figur, also blendet auch nichts aus
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x - c[0] * 0.5, t.z - c[2] * 0.5]);
  await page.evaluate(() => window.__api.uiMode('plan'));
  await page.waitForFunction(() => window.__api.fades().trees.every((q) => q.f === 1), null, { timeout: 5000 });
  expect(errors).toEqual([]);
});

test('Kleidung nach Wetter: Regenjacke, Winterjacke, Sommersachen; abschaltbar', async ({ page }) => {
  const errors = await startCozy(page);
  const r = await page.evaluate(() => {
    const D = window.__api.chrDraw, base = Object.assign({}, D.CHR0, { hat: 'kappe' });
    return {
      mild: D.dress(base, '', false), regen: D.dress(base, 'regen', true), kalt: D.dress(base, 'kalt', false),
      heiss: D.dress(Object.assign({}, base, { hat: 'muetze' }), 'heiss', false), nass: D.dress(base, '', true)
    };
  });
  expect(r.mild.wear).toBeUndefined();
  expect(r.regen).toMatchObject({ wear: 'regen', feet: 'gummi', hat: 'kapuze' });
  expect(r.kalt).toMatchObject({ wear: 'kalt', hat: 'muetze', feet: '' });
  expect(r.heiss).toMatchObject({ wear: 'heiss', feet: 'sandale', hat: 'stroh' });
  expect(r.nass).toMatchObject({ feet: 'gummi', hat: 'kappe' });
  // das Wetter des Tages bestimmt, was die Figur trägt; gespeichert bleibt die eigene Wahl
  const days = await page.evaluate(() => {
    const D = window.__api.chrDraw, out = {};
    for (let d = 1; d <= 365; d++) { const w = D.wearOf(d).w; if (w && !out[w]) out[w] = d; }
    return out;
  });
  expect(Object.keys(days)).toEqual(expect.arrayContaining(['regen', 'kalt', 'heiss']));
  await page.evaluate((d) => { window.__st.day = d; }, days.regen);
  expect(await page.evaluate(() => window.__api.chrDraw.worn().hat)).toBe('kapuze');
  expect(await page.evaluate(() => window.__st.chr.hat)).not.toBe('kapuze');
  // im Charaktermenü abschalten: dann trägt sie, was gewählt ist
  await menue(page, 'chrEdit');
  await page.waitForSelector('#chrPrev');
  await page.click('#chrWx'); await page.click('#chrWx'); await expect(page.locator('#chrWx')).toHaveAttribute('data-v', 'kalt');
  await page.uncheck('#chrWet');
  await page.click('#dlg [data-x=close]');
  expect(await page.evaluate(() => window.__st.chr.wetter)).toBe(false);
  expect(await page.evaluate(() => window.__api.chrDraw.worn().wear)).toBeUndefined();
  expect(errors).toEqual([]);
});

test('Regionen-Paket: Saatfenster und Vögel kommen aus Süddeutschland', async () => {
  const page = rechner();
  expect(await page.evaluate(() => window.__api.region())).toMatchObject({ k: 'sued', n: 'Süddeutschland', win: true, birds: 25 });
  // Zugvögel nur im Sommer, Wintergäste nur im Winter
  const r = await page.evaluate(() => {
    const seen = (from, to) => { const s = new Set(); for (let d = from; d <= to; d++) window.__api.guests(d).forEach((k) => s.add(k)); return s; };
    const sum = seen(152, 243), win = seen(1, 59);
    return { sum: [...sum], win: [...win] };
  });
  expect(r.sum).not.toContain('bergfink');
  expect(r.win).not.toContain('rotschw');
  expect(r.win).not.toContain('moench');
  expect(r.sum.length).toBeGreaterThan(5);
});

test('Futterhaus: aufhängen, füllen, mehr Gäste im Winter; Vogelbuch zählt Arten und Punkte', async ({ page }) => {
  const errors = await startCozy(page);
  await page.evaluate(() => { window.__st.day = 330; });
  await page.waitForTimeout(200);
  const before = await page.evaluate(() => { let n = 0; for (let d = 330; d < 337; d++) n += window.__api.guests(d).length; return n; });
  await bauen(page, 'Futterhaus aufhängen');
  expect(await page.evaluate(() => window.__api.feedFull(330))).toBe(true);
  const after = await page.evaluate(() => { let n = 0; for (let d = 330; d < 337; d++) n += window.__api.guests(d).length; return n; });
  expect(after).toBeGreaterThan(before);
  // nach einer Woche ist es leer: dann zeigt die Planung „Futter nachfüllen“
  expect(await page.evaluate(() => window.__api.feedFull(338))).toBe(false);
  await page.evaluate(() => { window.__st.day = 338; window.__api.uiMode('plan'); });
  await page.waitForTimeout(200); await reiter(page, 'heute');
  await expect(page.locator('.tasks', { hasText: 'Futterhaus: Futter nachfüllen' })).toHaveCount(1);
  await page.evaluate(() => window.__api.uiMode('cozy'));
  // Vogelbuch: fünf Arten bringen das Ziel, ein Wintergast ein eigenes, doppelt zählt nicht
  await page.evaluate(() => ['spatz', 'blaumeise', 'elster', 'kleiber', 'gimpel', 'gimpel'].forEach((k) => window.__api.saw(k)));
  expect(await page.evaluate(() => Object.keys(window.__st.vb).length)).toBe(5);
  expect(await page.evaluate(() => ({ v5: !!window.__st.goals.vogel5, wg: !!window.__st.goals.wintergast, fh: !!window.__st.goals.futterhaus }))).toEqual({ v5: true, wg: true, fh: true });
  await reiter(page, 'buecher');
  await expect(page.locator('#secPlant [data-act=nbuch]')).toContainText('5/25 Vögel');
  await page.click('#secPlant [data-act=nbuch]'); await page.click('#dlg [data-nbt=tiere]');
  await expect(page.locator('#dlg .note').first()).toContainText('5 von 25 Arten');
  await expect(page.locator('#dlg .note').first()).toContainText('8 Punkte');
  await expect(page.locator('#dlg .vb.yes')).toHaveCount(5);
  // gespeichert und nach dem Laden noch da
  await page.waitForTimeout(5500);
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => Object.keys(window.__st.vb).length)).toBe(5);
  expect(await page.evaluate(() => window.__st.feed)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

const tick = (page, txt) => page.locator('.tasks li', { hasText: txt }).locator('.tick').first().click();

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
  await page.waitForTimeout(200);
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
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__api.uiMode('plan'));
  await tick(page, 'einen Riss bekommen');
  const t3 = await page.evaluate(() => window.__api.tonne());
  expect(t3.cap[99]).toBe(120); expect(t3.cap[150]).toBe(300);
  expect(errors).toEqual([]);
});

test('Winterfest: abgedeckte leere Beete halten Stickstoff fürs nächste Jahr; Liste und Ziel', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 320; window.__api.uiMode('plan'); });
  await page.waitForTimeout(200);
  await reiter(page, 'garten');
  await expect(page.locator('.winter')).toContainText('Winterfest');
  await reiter(page, 'heute');
  // eine Aufgabe für alle leeren Beete, sie steht auch bei voller Liste noch da
  const covers = page.locator('.tasks li', { hasText: 'für den Winter mit Laub oder Kompost abdecken' });
  await expect(covers).toHaveCount(1);
  const before = await page.evaluate(() => window.__api.carryOf());
  await covers.locator('.tick').click();
  await expect(covers).toHaveCount(0);
  expect(await page.evaluate(() => window.__api.covered())).toBeGreaterThan(0);
  await tick(page, 'Regentonne vor dem ersten starken Frost leeren');
  await page.evaluate(() => { window.__api.cmd('pile'); window.__api.cmd('feeder'); });
  expect(await page.evaluate(() => window.__api.winter())).toEqual([true, true, true, true]);
  await reiter(page, 'garten');
  await expect(page.locator('.winter')).toContainText('4 von 4');
  // das Ziel kommt mit dem nächsten Tag, wenn die Zeit läuft
  await page.evaluate(() => { window.__st.speed = 1; });
  await page.waitForFunction(() => !!window.__st.goals.winterfest, null, { timeout: 8000 });
  await page.evaluate(() => { window.__st.speed = 0; });
  // Jahreswechsel: die abgedeckten Felder sind vermerkt und liegen im Januar noch unter Laub
  await page.evaluate(() => { window.__api.newYear(true); window.__st.day = 20; });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__api.carryOf())).toBeGreaterThan(before);
  expect(await page.evaluate(() => window.__api.covered())).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
