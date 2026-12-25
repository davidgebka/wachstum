// Vierter Spieletest (docs/spieletest-4.md), Nummern wie dort
const { test, expect } = require('@playwright/test');
const { open, menue } = require('./helpers');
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
