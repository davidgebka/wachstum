// Runde 10: Transparenz hinter Bäumen und Schuppen, Kleidung nach Wetter
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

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
  await page.click('[data-act=chrEdit]');
  await page.waitForSelector('#chrPrev');
  await page.click('#chrWx [data-v=kalt]');
  await page.uncheck('#chrWet');
  await page.click('#dlg [data-x=close]');
  expect(await page.evaluate(() => window.__st.chr.wetter)).toBe(false);
  expect(await page.evaluate(() => window.__api.chrDraw.worn().wear)).toBeUndefined();
  expect(errors).toEqual([]);
});
