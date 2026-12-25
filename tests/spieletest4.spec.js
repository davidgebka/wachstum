// Vierter Spieletest (docs/spieletest-4.md), Nummern wie dort
const { test, expect } = require('@playwright/test');
const { open, menue } = require('./helpers');
const { rechner } = require('./rechnen');
const inRegion = (k) => (p) => p.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); }, k);

test('74 „Mehr Wasser“ während einer Baustelle: Grund steht einmal oben, Text und Knopf haben Platz', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { o.CMD.build({ k: 'up', up: 'hahn', on: true, steps: [['frost', 9, 'Leitung']] }); o.ACT.wasserRat(); }));
  await expect(page.locator('#waBox [data-bw]')).toHaveCount(1); await expect(page.locator('#waBox [data-bw]')).toContainText('Gerade wird gebaut: ');
  const Z = await page.evaluate(() => { const D = document.querySelector('#dlgIn').getBoundingClientRect(); return [...document.querySelectorAll('#waBox .act')].filter((z) => z.querySelector('[data-ub]')).map((z) => { const b = z.querySelector('button'), q = b.getBoundingClientRect(), p = z.querySelector('p').getBoundingClientRect(); return { t: b.textContent, zu: b.disabled, p: p.width, frei: q.top >= p.bottom - 1, drin: q.right <= D.right }; }); });
  expect(Z.length).toBeGreaterThan(0);
  for (const z of Z) { expect(z.t).toMatch(/^Bauen, \d+ Tage?$/); expect(z.zu).toBe(true); expect(z.p).toBeGreaterThan(220); expect(z.frei && z.drin).toBe(true); }
  expect(errors).toEqual([]);
});

test('75 Ohne Haare ist der Kopf schräg von hinten so breit wie gerade von hinten', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  const breit = await page.evaluate(async () => {
    const hi = window.__api.tx((o) => o.CHR.hair.indexOf('glatze')); Object.assign(window.__st.chr, { hair: hi, hat: 'keiner' });
    const mass = async (angle) => { const i = new Image(); i.src = window.__api.chrImg('stand', 0, { angle }); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const k = i.height / 240;
      return [72, 80, 90, 98].map((y) => { const d = g.getImageData(0, Math.round(y * k), i.width, 1).data, x = []; for (let q = 0; q < i.width; q++) if (d[q * 4 + 3] > 128) x.push(q); return (x[x.length - 1] - x[0]) / k; }); };
    return [await mass('qb'), await mass('b')];
  });
  breit[0].forEach((w, i) => expect(Math.abs(w - breit[1][i]), JSON.stringify(breit)).toBeLessThan(6));
  expect(errors).toEqual([]);
});

test('78 Auf den Roboter getippt: Das Fenster steht gleich bei ihm, auch beim zweiten Mal', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 780 });
  const errors = await open(page, { stufe: 'cozy', before: inRegion('is') });
  expect(await page.evaluate(() => window.__api.tx((o) => { o.CMD.petAdd('katze'); o.CMD.petAdd('katze');
    for (let x = -4; x < 4; x += 0.5) for (let z = -4; z < 4; z += 0.5) { const p = o.roboSpotAt(x, z); if (p) { o.CMD.roboBau('helfer', p.x, p.z); o.buildFinish(); return !!o.GARD.robo; } } return false; }))).toBe(true);
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => window.__api.objOpen('robo')); await page.click('#objMenu button:has-text("Einstellen")');
    const y = await page.evaluate(() => { const r = document.querySelector('#dlg [data-sp=robo]').getBoundingClientRect(), d = document.querySelector('#dlg').getBoundingClientRect(); return [r.top - d.top, d.height]; });
    expect(y[0]).toBeLessThan(y[1] * 0.5); expect(y[0]).toBeGreaterThan(-5);
    await page.click('#dlg [data-x=close]');
  }
  expect(errors).toEqual([]);
});

test('82 Beim Laden geht nichts an fremde Server, die Schrift liegt bei, Datenschutz und Quellen stehen im Menü und beim Start', async ({ page }) => {
  const fremd = []; page.on('request', (r) => { if (/^https?:/.test(r.url()) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(r.url())) fremd.push(r.url()); });
  const errors = await open(page, { keepTour: true });
  await page.click('#tour [data-recht]'); await expect(page.locator('#dlgT')).toHaveText('Datenschutz & Quellen'); await page.click('#dlg [data-x=close]');
  await expect(page.locator('#tour [data-m=cozy]')).toBeVisible(); await page.click('#tourSkip');
  expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.family.includes('Manrope') && f.status === 'loaded').length; })).toBeGreaterThan(0);
  await menue(page, 'recht');
  await expect(page.locator('#dlg .recht a[href="https://open-meteo.com/"]')).toBeVisible(); await expect(page.locator('#dlg .recht a[href*="creativecommons.org/licenses/by/4.0"]')).toBeVisible();
  expect(fremd).toEqual([]); expect(errors).toEqual([]);
});

test('76 Schnee auf dem Glasdach: Die Seite zum Betrachter bleibt frei, in jeder Richtung', async () => {
  const r = await rechner({ region: 'is' }).evaluate(() => { const E = window.__E, o = [];
    E("globalThis.sD = 0; for (let d = 1; d <= 365 && !sD; d++) { st.day = d; updWeather(d); if (wxNow.aus.cover > 0.6) sD = d; }");
    [45, 135, 225, 315].forEach((az) => { E(`st.az = ${az}; st.lvl = 'garden'; glasTick(0)`); o.push(E("glasWeiss.map((m) => [glasFern(m.userData.s), m.visible ? m.material.opacity : 0])")); });
    E("st.lvl = 'bed'; glasTick(0)"); return { o, beet: E("glasSaum.concat(glasSparren.filter((q) => !glasFern(q[0])).map((q) => q[2])).some((m) => m.visible)") }; });
  for (const L of r.o) { expect(L.length).toBe(2); for (const [fern, v] of L) { if (fern) expect(v).toBeGreaterThan(0.5); else expect(v).toBeLessThan(0.05); } }
  expect(r.beet).toBe(false);
});

test('77 Vorratskorb: Die Körbe stehen in geraden Spalten, am Handy drei', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 780 });
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { const s = window.__st; ['T', 'S', 'M', 'L', 'B', 'G', 'Z'].forEach((k, i) => { s.pick.push({ k, kg: [16, 0.4, 8.25, 1, 3, 2, 7][i], y: s.year, d: Math.floor(s.day) }); s.rec[k] = 8.2; }); window.__api.tx((o) => o.ACT.coll()); });
  const x = await page.evaluate(() => [...document.querySelectorAll('#dlg .czPantry > div')].map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(x.length).toBeGreaterThan(5); expect(new Set(x).size).toBe(3); expect(errors).toEqual([]);
});

test('79 Fenster, die sofort speichern, haben oben und unten einen Haken und melden jede Änderung', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  for (const w of ['tiere', 'chrEdit', 'power']) {
    await page.evaluate((k) => window.__api.tx((o) => o.ACT[k]()), w); await expect(page.locator('#dlg .dlgX.ok svg'), w).toHaveCount(1); await expect(page.locator('#dlg .fertig .btn svg'), w).toHaveCount(1);
    if (w === 'chrEdit') { await page.click('#dlg [data-k=freckles][data-v=falten]'); await expect(page.locator('#dlg .fertig span')).toHaveText('Gespeichert'); await expect(page.locator('#dlg .fertig span')).toHaveText('Alles ist gespeichert'); }
    await page.click('#dlg .fertig .btn'); await expect(page.locator('#dlg')).toBeHidden();
  }
  expect(errors).toEqual([]);
});

test('83 Neues Beet: an der Ecke ziehen ändert die Größe, das Beet entsteht genau so', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { window.__st.year += 0; window.__api.tx((o) => o.ACT.addBed()); });
  await expect(page.locator('#griffe .griff').first()).toBeVisible(); const vor = await page.locator('#placeT').innerText(), n = await page.evaluate(() => window.__api.tx((o) => o.GARD.beds.length));
  const g = page.locator('#griffe .griff'); for (const i of [2, 0]) for (const t of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { await g.nth(i).focus(); await page.keyboard.press(t); await page.keyboard.press(t); if ((await page.locator('#placeT').innerText()) !== vor) break; }
  const nach = await page.locator('#placeT').innerText(); expect(nach).not.toBe(vor);
  await page.click('#placeGo'); const b = await page.evaluate(() => window.__api.tx((o) => { const q = o.GARD.beds[o.GARD.beds.length - 1]; return [o.GARD.beds.length, q.nx * 0.3, q.nz * 0.3]; }));
  expect(b[0]).toBe(n + 1); const m = nach.match(/([\d,]+)\s×\s([\d,]+)/).slice(1).map((v) => parseFloat(v.replace(',', '.'))); expect(m[0]).toBeCloseTo(b[1], 1); expect(m[1]).toBeCloseTo(b[2], 1);
  expect(errors).toEqual([]);
});

test('84 Falten und Wangen sind eigene Schalter; ältere Figuren sehen aus wie vorher', async () => {
  const r = await rechner({}).evaluate(() => { const E = window.__E, F = (o) => E(`(() => { const c = sanChr(Object.assign({}, CHR0, ${JSON.stringify(o)})); return [CHRM.freckles.hat(c, 'falten'), CHRM.freckles.hat(c, 'wangen'), c.face]; })()`);
    return { alt: F({ face: 'reif' }), ohne: F({ face: 'reif', falten: false }), wach: F({ face: 'wach', falten: true, wangen: false }), schlicht: F({}) }; });
  expect(r.alt).toEqual([true, true, 'reif']); expect(r.ohne).toEqual([false, true, 'reif']); expect(r.wach).toEqual([true, false, 'wach']); expect(r.schlicht.slice(0, 2)).toEqual([false, true]);
});

test('80 Zeichen statt Text: das Wort bleibt für Vorleser und langes Drücken, Entfernen behält sein Wort', async ({ page }) => {
  await open(page); const tx = (f) => page.evaluate((s) => window.__api.tx(new Function('o', 'return ' + s)), f);
  await tx('o.ACT.reset()'); const neu = page.getByRole('button', { name: 'Neu würfeln' }), weg = page.locator('#dlg .btn.weg');
  await expect(neu).toHaveClass(/nurZ/); await expect(neu.locator('svg')).toBeVisible(); expect((await neu.boundingBox()).width).toBeLessThan(70); expect((await neu.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(weg.locator('svg')).toBeVisible(); expect((await weg.boundingBox()).width).toBeGreaterThan(100); await expect(weg).toHaveText(/löschen/);
  await neu.hover(); await expect(page.locator('#tipp')).toContainText('Neu würfeln');
  await neu.click(); await expect(page.getByRole('button', { name: 'Neu würfeln' })).toHaveClass(/nurZ/); // auch nach dem Neuzeichnen
});
