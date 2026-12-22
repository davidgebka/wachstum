// Etappe F4: Leben im Garten (Gesten, Haustiere, Namen, Hinsetzen)
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers.js');
const { rechner } = require('./rechnen.js');

test('R2-5.1 Gesten nach Region, Wetter und Uhrzeit: Handy nur in Süddeutschland, im Regen kein Buch', async () => {
  const sicht = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const alle = new Set(); [40, 100, 160, 200, 260, 320].forEach((d) => { window.__st.day = d; for (let h = 0; h < 24; h++) o.gestenJetzt(h).forEach((g) => alle.add(g[0])); });
    return { alle: [...alle], regen: (() => { o.wxNow.rain = 3; window.__st.day = 200; const l = []; for (let h = 0; h < 24; h++) o.gestenJetzt(h).forEach((g) => l.push(g[0])); return l; })(), mitZeichnung: [...alle].every((k) => o.IA[k] > 0) };
  }));
  const [sued, lig, jp] = await Promise.all(['sued', 'lig', 'jp'].map(sicht));
  expect(sued.alle).toContain('phone');
  for (const r of [lig, jp]) { expect(r.alle).not.toContain('phone'); expect(r.alle).toContain('buch'); expect(r.regen.length).toBeGreaterThan(0); expect(r.regen).not.toContain('buch'); expect(r.regen).not.toContain('notiz'); expect(r.mitZeichnung).toBe(true); }
  expect(jp.alle).toContain('notiz');
});

test('R2-2.2/2.3 Haustiere: Schildkröte nur in Ligurien, Japan mit eigenen Namen, zwei alte Katzen bleiben beim Laden', async () => {
  const add = (region) => rechner({ region }).evaluate(() => [window.__api.cmd('petAdd', 'schildkroete'), window.__api.cmd('petAdd', 'katze'), window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n))]);
  const [lig, jp] = await Promise.all([add('lig'), add('jp')]);
  expect(lig[0]).toBe(true); expect(lig[2]).toContain('schildkroete:Tartuca');
  expect(jp[0]).toBe(false); expect(jp[2]).toContain('katze:Jiji');
  const alt = rechner(); await alt.evaluate(() => window.__api.save());
  const neu = alt.neuLaden((g) => { g.gard.pets = [{ sp: 'katze', n: 'Eins' }, { sp: 'katze', n: 'Zwei' }]; });
  expect(await neu.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.n)))).toEqual(['Eins', 'Zwei']);
});

test('R2-1.7 Namenswürfel: Namen der Region, nie zweimal derselbe', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => { let n = 'Hanako'; const l = []; for (let i = 0; i < 40; i++) { const m = o.chrNameNeu(n); l.push(m !== n); n = m; } return { neu: l.every(Boolean), n }; }));
  expect(r.neu).toBe(true); expect(r.n).not.toBe('Gärtnerin');
});

test('R2-5.2/1.7 Bank antippen: „Hier hinsetzen“; Editor: Namen würfeln und Rückgängig', async ({ page }) => {
  const errors = await open(page, { before: (p) => p.addInitScript(() => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'lig', st: {} })); }) });
  await page.evaluate(() => { window.__st.day = 160; window.__api.uiMode('cozy'); });
  const id = await page.evaluate(() => window.__api.tx((o) => o.GARD.deko.find((d) => o.dekoSitz(d)).id));
  expect(await page.evaluate((i) => window.__api.cmd('sitz', i), id)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => [o.RAST.phase, o.RAST.spot && o.RAST.spot.k].join())), { timeout: 30000 }).toBe('sit,bank');
  await page.evaluate(() => window.__api.open('chrEdit'));
  const vor = await page.inputValue('#chrName');
  await page.click('#chrNmDice');
  await expect(page.locator('#chrName')).not.toHaveValue(vor);
  await page.click('#chrUndo');
  await expect(page.locator('#chrName')).toHaveValue(vor);
  await expect(page.locator('#chrUndo')).toBeDisabled();
  expect(errors).toEqual([]);
});
