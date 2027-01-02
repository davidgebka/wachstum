// Gartenbuch: Steckbriefe, Reiter, Ziele
const { test, expect } = require('@playwright/test');
const { open, openCozy } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

test('Gartenbuch hat 9 Reiter und gliedert Ziele in Können / Garten / Region', async ({ page }) => {
  await openCozy(page);
  await page.evaluate(() => window.__api.open('nbuch'));
  await expect(page.locator('#dlgT')).toContainText('Gartenbuch');
  await expect(page.locator('.nbTabs [role="tab"]')).toHaveCount(9);
  await page.locator('.nbTabs [data-nbt="pilze"]').click();
  await expect(page.locator('.nbPane')).toContainText('Lentinula edodes');
  // jeder Reiter hat sein Zeichen und einen Namen zum Vorlesen; nur der offene zeigt das Wort, mit dem Zähler
  for (const t of await page.locator('.nbTabs [role="tab"]').all()) await expect(t.locator('svg')).toHaveCount(1);
  await expect(page.locator('.nbTabs [aria-selected=true]')).toHaveText(/^Pilze \d+\/\d+$/); await expect(page.locator('.nbTabs [role="tab"] span')).toHaveCount(1); await expect(page.getByRole('tab', { name: 'Vögel' })).toBeVisible();
  await page.locator('.nbTabs [data-nbt="ziele"]').click();
  const headings = await page.locator('.nbPane h3').allTextContents();
  expect(headings.some((h) => h.startsWith('Können'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Garten'))).toBe(true);
  expect(headings.some((h) => h.startsWith('Region'))).toBe(true);
});

test('Gartenbuch: jede Pflanze und jeder Baum jeder Region hat einen Steckbrief', async () => {
  for (const region of REGIONEN) expect(await rechner({ region }).evaluate(() => window.__api.tx((o) => o.kultListe().concat(o.baumArten(), Object.keys(o.REG.gaeste).filter((k) => typeof o.REG.gaeste[k] !== 'string')).filter((k) => !(o.PFLBUCH[k] && o.PFLBUCH[k].l && o.PFLBUCH[k].h && o.PFLBUCH[k].t.length > 60))))).toEqual([]);
});

test('Gartenbuch: alle Reiter, Steckbrief, Plan im Kalender, Figur wechseln', async ({ page }) => {
  const errors = await open(page), tab = (k) => page.click('[data-nbt="' + k + '"]'), T = page.locator('#dlg');
  await page.evaluate(() => window.__api.open('nbuch')); await expect(T.locator('h2')).toHaveText('Gartenbuch');
  await page.click('[data-nbk="T"]'); await expect(T).toContainText('Solanum lycopersicum'); await expect(T).toContainText('Schlechte Nachbarn');
  await tab('tiere'); await expect(T).toContainText('Mauerbiene'); await tab('rezepte'); await expect(T).toContainText('Rezepten freigeschaltet');
  await tab('kalender'); expect(await page.locator('.nbKal rect').count()).toBeGreaterThan(3); await page.click('[aria-label="Monat vor"]'); await expect(T).toContainText('Säen und pflanzen');
  await tab('karte'); await expect(T).toContainText('Hier bist du gerade'); await tab('ziele'); await expect(T).toContainText('Zielen erreicht');
  await tab('kalender'); await page.click('.nbPane [data-act=jour]'); await expect(T.locator('h2')).toContainText('Tagebuch'); await page.keyboard.press('Escape');
  await page.evaluate(() => window.__api.open('nbuch')); await tab('freunde'); await page.click('[data-nbneu]'); await expect(T.locator('h2')).toHaveText('Figur anpassen'); await page.keyboard.press('Escape');
  await page.evaluate(() => window.__api.open('nbuch')); await tab('freunde'); await expect(page.locator('.nbFr')).toHaveCount(2); await page.click('[data-nbf="1"]'); await expect(page.locator('.nbFr.yes canvas')).toHaveAttribute('data-fig', '1');
  expect(errors).toEqual([]);
});

test('Gartenbuch: alle Kartenbilder rendern sichtbar, unbeschnitten und ohne Konsolenfehler', async ({ page }) => {
  const errors = await open(page, { grafik: true });
  await page.evaluate(() => window.__api.open('nbuch'));
  for (const tab of ['pflanzen', 'pilze', 'voegel', 'tiere']) {
    await page.click('[data-nbt="' + tab + '"]');
    await expect(page.locator('#nbPane .nbCard').first()).toBeVisible();
    const res = await page.evaluate((t) => {
      const bad = [];
      document.querySelectorAll('#nbPane .nbCard').forEach((card) => {
        const txt = card.textContent || '';
        const title = (card.querySelector('b') || {}).textContent || '?';
        if (/undefined|NaN|\[object Object\]/.test(txt)) bad.push(t + ':' + title + ':kaputter-Text');
        const img = card.querySelector('.nbImg');
        if (!img) { bad.push(t + ':' + title + ':kein-nbImg'); return; }
        if (img.tagName.toLowerCase() === 'svg') {
          if (!img.querySelector('path,circle,ellipse,rect,polygon')) bad.push(t + ':' + title + ':leeres-SVG');
        } else if (img.tagName.toLowerCase() === 'canvas') {
          const ctx = img.getContext('2d'), w = img.width, h = img.height;
          if (!ctx || !w || !h) { bad.push(t + ':' + title + ':leeres-Canvas'); return; }
          const px = ctx.getImageData(0, 0, w, h).data;
          let solid = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (px[(y * w + x) * 4 + 3] > 20) { solid++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
          }
          if (solid < w * h * 0.02) bad.push(t + ':' + title + ':kaum-Pixel(' + solid + ')');
          if (img.hasAttribute('data-pet') && (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1)) bad.push(t + ':' + title + ':abgeschnitten');
        }
      });
      return bad;
    }, tab);
    expect(res, 'Tab ' + tab).toEqual([]);
  }
  expect(errors).toEqual([]);
});
