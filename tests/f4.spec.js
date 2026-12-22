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

test('R2-4.6 Lichterkette: Anker je Region, Länge und Durchhang begrenzt, alte Spielstände und gefällter Baum', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const L = o.ankerListe(), paare = L.flatMap((a) => L.filter((b) => o.ankerOk(a, b)).map((b) => [a.p.distanceTo(b.p), o.lightsSag(a, b)]));
    const ende = (l) => o.lightsAnker(l).map((x) => x.k);
    return { orte: [...new Set(L.map((x) => x.k))].sort(), n: paare.length, lang: Math.max(...paare.map((p) => p[0])), kurz: Math.min(...paare.map((p) => p[0])), sag: Math.max(...paare.map((p) => p[1])),
      altS: o.sanPower({ lights: { where: 'schuppen' } }).lights, altB: ende(o.sanPower({ lights: { where: 'baum' } }).lights), neu: o.sanPower({ lights: { a: 'pfosten:0', b: 'pfosten:1' } }).lights, weg: ende({ a: 'dach:kl', b: 'baum:gibtsnicht' }), quatsch: o.sanPower({ lights: { a: '<b>', b: 'x' } }).lights.a };
  }));
  const [sued, lig, jp] = await Promise.all(['sued', 'lig', 'jp'].map(lies));
  expect(sued.orte).toEqual(['baum', 'dach', 'pfosten']); expect(jp.orte).toEqual(['baum', 'dach', 'pfosten']);
  expect(lig.orte).toEqual(['baum', 'dach', 'mauer', 'pergola', 'pfosten']);
  for (const r of [sued, lig, jp]) {
    expect(r.n).toBeGreaterThan(4); expect(r.lang).toBeLessThanOrEqual(9); expect(r.kurz).toBeGreaterThanOrEqual(1.2); expect(r.sag).toBeLessThanOrEqual(0.45);
    expect(r.altS).toMatchObject({ a: 'dach:kl', b: 'dach:kr' }); expect(r.altB).toEqual(['dach', 'baum']); expect(r.neu).toMatchObject({ a: 'pfosten:0', b: 'pfosten:1' });
    expect(r.weg).toEqual(['dach', 'dach']); expect(r.quatsch).toBe('dach:kl');
  }
});

test('R2-1.1/1.2 Figur: Regionsstück frei, andere erst später; alte Figuren ohne neue Felder laden', async () => {
  const lies = (region) => rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: region, st: {}, unlocks: { allFree: false, items: {} } }) } }).evaluate(() => window.__api.tx((o) => ({ over: o.chrOverNow(), spaeter: (() => { const y = window.__st.year; window.__st.year = y + 1; const l = o.chrOverNow(); window.__st.year = y; return l; })(), alt: o.sanChr({ name: 'Alt', topArt: 'hemd', top: 3 }), falsch: o.sanChr({ over: 'toga', face: 'x', overC: 99 }) })));
  const [sued, jp] = await Promise.all([lies('sued'), lies('jp')]);
  expect(sued.over).toContain('walk'); expect(sued.over).not.toContain('hanten');
  expect(jp.over).toContain('hanten'); expect(jp.over).not.toContain('leinen');
  expect(sued.spaeter).toEqual(expect.arrayContaining(['walk', 'leinen', 'hanten'])); // ab dem zweiten Gartenjahr
  expect(sued.alt).toMatchObject({ name: 'Alt', topArt: 'hemd', top: 3, over: 'keins', face: 'normal' });
  expect(sued.falsch.overC).toBeLessThan(6);
  expect(sued.falsch).toMatchObject({ over: 'keins', face: 'normal' });
});

test('R2-1.1/1.2/4.6 Editor zeigt Gesichter und zweite Schicht, jedes Stück sieht anders aus; Lichterkette umhängen mit Vorschau', async ({ page }) => {
  const errors = await open(page);
  const gleich = await page.evaluate(() => {
    const D = window.__api.chrDraw, bild = (ch, angle) => { const c = document.createElement('canvas'); c.width = D.CW; c.height = D.CH; const g = c.getContext('2d'); D.draw(g, Object.assign({}, D.CHR0, { hat: 'keiner' }, ch), 'idle', 0, false, false, { angle }); return c.toDataURL(); };
    return ['f', 'q', 's'].flatMap((a) => [['face', D.CHR.face], ['over', D.CHR.over]].filter(([k, l]) => new Set(l.map((v) => bild({ [k]: v }, a))).size !== l.length).map(([k]) => a + k));
  });
  expect(gleich).toEqual([]);
  await page.evaluate(() => { window.__st.day = 170; window.__api.uiMode('cozy'); const k = window.__api.tx((o) => JSON.parse(JSON.stringify(o.kitOf()))); k.solar = 2; window.__api.cmd('shedKit', k); window.__api.open('chrEdit'); });
  await page.click('[data-k=face][data-v=reif]');
  await page.click('#chrTabs [data-v=kleid]');
  await page.click('[data-k=over][data-v=weste]');
  expect(await page.evaluate(() => [window.__st.chr.face, window.__st.chr.over])).toEqual(['reif', 'weste']);
  await page.click('#dlg [data-x=close]');
  await page.evaluate(() => window.__api.open('power'));
  await page.click('[data-pw=ort]');
  await expect(page.locator('#placeT')).toHaveText('Lichterkette: ersten Punkt antippen');
  const tipp = async (id) => { const wo = () => page.evaluate((i) => { const a = window.__api.tx((o) => o.ankerListe().find((x) => x.id === i)); return window.__api.xyOf(a.p.x, a.p.z, a.p.y); }, id); let v = await wo(); await expect.poll(async () => { const n = await wo(), d = Math.hypot(n.x - v.x, n.y - v.y); v = n; return d; }, { intervals: [250] }).toBeLessThan(0.5); await page.mouse.click(v.x, v.y); };
  await tipp('pfosten:0'); await expect(page.locator('#placeT')).toHaveText('Zweiten Punkt antippen'); await expect(page.locator('#placeGo')).toBeHidden();
  await tipp('pfosten:1'); await expect(page.locator('#placeT')).toHaveText(/^Pfosten bis Pfosten, \d,\d m$/);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.power && o.GARD.power.lights && o.GARD.power.lights.a) || 'dach:kl')).toBe('dach:kl'); // erst die Vorschau
  await page.click('#placeGo');
  expect(await page.evaluate(() => window.__api.tx((o) => { const l = o.GARD.power.lights; return [l.a, l.b]; }))).toEqual(['pfosten:0', 'pfosten:1']);
  expect(errors).toEqual([]);
});
