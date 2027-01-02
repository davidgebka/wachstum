// Farben: Palette je Region, Kontrast, abstrakter Modus, Menü „Darstellung“
const { test, expect } = require('@playwright/test');
const { open, ruhe, openCozy, menue, inRegion } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const LAGE = () => window.__api.tx((o) => {
  const S = o.STYLE, t = S.paletten.region, pool = S.paletteActiveColors, haut = /^(S|Sd|Haut\d)$/;
  return { name: S.paletteName, pool, liste: o.FARBEN.liste, topf: Object.values(S.topf), rollen: Object.keys(t).filter((r) => !haut.test(r) && !pool.includes(t[r])), rasen: t.RasenSommer,
    himmel: o.horizontFarbe(), kleid: ['top', 'pantsC', 'boots'].map((k) => o.CHR[k]), haut: o.CHR.skin, fremd: Object.values(S.topf).filter((h) => !pool.includes(o.palSnap(h))) };
});
const darst = async (page) => { await page.evaluate(() => window.__api.open('darst')); await expect(page.locator('#dlg .dsMenu')).toBeVisible(); };
const neu = async (page) => { await page.waitForLoadState('load'); await page.waitForFunction(() => window.__api && window.__st); await ruhe(page); };

test('Jede Region zieht etwa 10 Farben aus einem Topf; alle Rollen und Kleider halten sich daran', async () => {
  const L = {};
  for (const reg of REGIONEN) {
    const r = L[reg] = await rechner({ region: reg }).evaluate(LAGE);
    expect(r.name).toBe('region');
    expect(r.pool.length).toBeGreaterThanOrEqual(8); expect(r.pool.length).toBeLessThanOrEqual(12);
    expect(r.pool.every((h) => r.topf.includes(h))).toBe(true);
    expect(r.rollen).toEqual([]); expect(r.fremd).toEqual([]);
    expect(r.pool).toContain(r.himmel);
    r.kleid.forEach((k) => { expect(new Set(k).size).toBe(6); expect(k.every((h) => r.pool.includes(h))).toBe(true); });
    expect(new Set(r.haut).size).toBe(6);
  }
  // überlappend, aber jede Region hat eigene Farben und einen eigenen Hintergrund
  REGIONEN.flatMap((a, i) => REGIONEN.slice(i + 1).map((b) => [a, b])).forEach(([a, b]) => {
    const gleich = L[a].pool.filter((h) => L[b].pool.includes(h)).length;
    expect(gleich).toBeGreaterThanOrEqual(3); expect(gleich).toBeLessThan(L[a].pool.length); expect(L[a].himmel).not.toBe(L[b].himmel);
  });
});

test('Oberfläche: jede Schrift hat auf jeder Fläche mindestens 4,5 : 1, hell und dunkel, in allen Paletten', async () => {
  const faelle = [...REGIONEN.map((k) => [k]), ...REGIONEN.map((k) => [k, { 'wachstum-bild': 'abstrakt' }]), ['sued', { 'wachstum-palette': 'acht' }], ['sued', { 'wachstum-palette': 'siebdruck' }]];
  for (const [region, speicher] of faelle) {
    const schwach = await rechner({ region, speicher }).evaluate(() => window.__api.tx((o) => {
      const out = [];
      for (const m of ['hell', 'dunkel']) {
        const V = o.UIVARS[m], pruef = (a, b) => { const k = o.kontrast(V[a] || a, V[b]); if (k < 4.5) out.push(m + ' ' + a + ' auf ' + b + ': ' + k.toFixed(2)); };
        for (const s of ['ink', 'mute', 'acc-ink', 'ok', 'warn', 'wa']) for (const g of ['bg', 'panel', 'soft', 'tg', 'tw']) pruef(s, g);
        pruef('on-ok', 'ok'); pruef('on-gold', 'gold'); pruef('#ffffff', 'acc');
      }
      return out;
    }));
    expect(schwach, region + JSON.stringify(speicher || {})).toEqual([]);
  }
});

test('Bildchen der Oberfläche: jede Farbe kommt aus dem Topf und hebt sich in jeder Region von der Karte ab', async () => {
  for (const region of REGIONEN) {
    const r = rechner({ region }).jetzt(() => {
      const [roh, da, topf, karte, kontrast] = window.__E('[STYLE.stil.ui, UIC, TOPF, UIVARS.hell.panel, kontrast]'), T = Object.values(topf), namen = Object.keys(roh).filter((k) => k !== 'weiss');
      return { fremd: namen.filter((k) => !T.includes(roh[k])), blass: namen.filter((k) => kontrast(roh[k], topf.papier) >= 1.3 && kontrast(da[k], karte) < 1.3) };
    });
    expect(r, region).toEqual({ fremd: [], blass: [] });
  }
});

test('Abstrakter Modus: höchstens sechs Farben, ein Rasen für alle Jahreszeiten, keine Zwischentöne', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region, speicher: { 'wachstum-bild': 'abstrakt' } }).evaluate(() => window.__api.tx((o) => {
      const S = o.STYLE, t = S.paletten.region;
      return { n: S.paletteActiveColors.length, rasen: ['RasenFruehling', 'RasenSommer', 'RasenHerbst', 'RasenDuerr', 'RasenWinter'].map((k) => t[k]), stufe: S.palette.rolle('Laub.l') === S.palette.rolle('Laub'), korn: S.g('nach').korn };
    }));
    expect(r.n).toBeLessThanOrEqual(6); expect(new Set(r.rasen).size).toBe(1); expect(r.stufe).toBe(true); expect(r.korn).toBe(0);
  }
});

test('Überdruck: jede Jahreszeit hat ihre Farbe, tiefe Sonne wärmt', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => {
    const U = o.STYLE.nachU, lies = (d, h) => { o.jahrTick(d, h); return U.uJahr.value.toArray().concat(U.uTag.value.toArray()); };
    return { winter: lies(15, 1), fruehling: lies(115, 1), sommer: lies(200, 1), herbst: lies(300, 1), ende: lies(365, 1), anfang: lies(1, 1), tief: lies(200, 0.1) };
  }));
  const farben = [r.winter, r.fruehling, r.sommer, r.herbst].map((v) => v.slice(0, 3).map((x) => x.toFixed(2)).join());
  expect(new Set(farben).size).toBe(4);
  Object.values(r).forEach((v) => { expect(v[3]).toBeGreaterThan(0.08); expect(v[3]).toBeLessThan(0.22); });
  expect(Math.abs(r.ende[0] - r.anfang[0])).toBeLessThan(0.02); // kein Sprung zum Jahreswechsel
  expect(r.sommer.slice(4)).toEqual([0, 0, 0]); expect(r.tief[4]).toBeGreaterThan(0.01);
});

test('Menü „Darstellung“ schaltet den abstrakten Modus und zurück; die Seite trägt die Regionsfarben', async ({ page }) => {
  const errors = await open(page), neu = async () => { await page.waitForLoadState('load'); await page.waitForFunction(() => window.__api && window.__st); await ruhe(page); };
  const bild = async (v) => { await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('darst'); }); await Promise.all([page.waitForNavigation(), (async () => { await page.click('#dsBild [data-v="' + v + '"]'); await page.click('#dsSave'); })()]); await neu(); };
  const lage = () => page.evaluate(() => window.__api.tx((o) => ({ abs: o.STYLE.abstrakt, n: o.STYLE.paletteActiveColors.length, ok: getComputedStyle(document.documentElement).getPropertyValue('--ok').includes(o.UIVARS.hell.ok) })));
  expect(await lage()).toMatchObject({ abs: false, ok: true });
  await bild('abstrakt'); expect((await lage()).abs).toBe(true); expect((await lage()).n).toBeLessThanOrEqual(6);
  await bild(''); expect((await lage()).abs).toBe(false);
  expect(errors).toEqual([]);
});

test('Farbtopf: ein gespeicherter Garten übernimmt geänderte Farbwerte, Hauttöne hängen nicht am Topf', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    o.TOPF_FRUEHER['#123456'] = 'holz'; const g = o.topfHeute({ shed: { col: { wall: '#123456', roof: '#abcdef' } }, deko: [{ c: '#123456' }], n: 3 });
    return { g, holz: o.TOPF.holz, haut: o.CHR.skin, HAUT: o.HAUT };
  }));
  expect(r.g).toEqual({ shed: { col: { wall: r.holz, roof: '#abcdef' } }, deko: [{ c: r.holz }], n: 3 }); expect(r.haut).toEqual(r.HAUT);
});

test('Menü öffnet über „⋯“ und schließt; Palette wählen hält die Palette, Standard stellt zurück', async ({ page }) => {
  const errors = await openCozy(page);
  // Menü öffnet über „⋯“ und schließt
  await menue(page, 'darst');
  await expect(page.locator('#dlg .dsMenu')).toBeVisible();
  await expect(page.locator('#dsPal .dsPalBtn').first()).toBeVisible();
  expect((await page.locator('#dsPal .dsPalBtn').first().boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#dsStil')).toHaveCount(0);
  await expect(page.locator('#dsSchnitt')).toHaveCount(0);
  await page.click('#dlg [data-x=close]');
  await expect(page.locator('#dlg')).not.toHaveAttribute('open', '');
  await darst(page);
  await Promise.all([page.waitForNavigation(), (async () => { await page.click('#dsPal [data-v=acht]'); await page.click('#dsSave'); })()]);
  await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('acht');
  await page.reload(); await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('acht');
  await page.evaluate(() => window.__api.uiMode('cozy')); await darst(page);
  await expect(page.locator('#dsPal [data-v=acht]')).toHaveAttribute('aria-pressed', 'true');
  await Promise.all([page.waitForNavigation(), (async () => { await page.click('#dsPal [data-v=standard]'); await page.click('#dsSave'); })()]);
  await neu(page);
  expect(await page.evaluate(() => window.__api.palette())).toBe('standard');
  expect(errors).toEqual([]);
});

test('Figur antippen öffnet das Objektmenü, „Aussehen ändern“ den Editor; „Figur anpassen“ im Menü „⋯“', async ({ page }) => {
  const errors = await openCozy(page);
  await page.evaluate(() => { window.__api.figAt(0, 1.8); window.__st.follow = false; });
  await ruhe(page);
  const xy = await page.evaluate(() => window.__api.tx((o) => { const [x, y] = o.proj(o.FIG.x, 1.05, o.FIG.z), r = document.querySelector('#stage').getBoundingClientRect(); return { x: x + r.left, y: y + r.top }; }));
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#objMenu')).toBeVisible();
  await expect(page.locator('#objMenu [data-o=chr]')).toHaveText('Aussehen ändern');
  expect(await page.locator('#objMenu .omB').first().getAttribute('data-o')).toBe('chr');
  await page.click('#objMenu [data-o=chr]');
  await expect(page.locator('#dlg .chrEd')).toBeVisible();
  await page.click('#dlg [data-x=close]');
  await menue(page, 'chrEdit');
  await expect(page.locator('#dlg .chrEd')).toBeVisible();
  // Vom Menü aus geöffnet, muss die Vorschau die Figur zeigen und weiterlaufen (das späte „close“ des Menüs hielt sie an)
  await expect.poll(() => page.evaluate(() => { const c = document.querySelector('#chrPrev'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; })).toBeGreaterThan(8000);
  await expect(page.locator('#dlg')).toHaveClass(/wide/);
  expect(errors).toEqual([]);
});

// Jede Schrift gegen den Grund, der wirklich darunter liegt: Startfragen und Tutorial färben Dinge um, die es schon gibt
const BLASS = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const hell = (c) => { const [r, h, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * h + 0.0722 * b; }, auf = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
  const out = [];
  for (const e of document.querySelectorAll('#dlg[open] *,#tour *,#tourBox *,#coach *,#seedSheet *,#secPlant *,.kennZeig,.kennZeig *')) {
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!t || !e.checkVisibility({ checkVisibilityCSS: true }) || e.closest('[disabled],svg')) continue;
    const L = []; for (let p = e; p; p = p.parentElement) { const b = rgba(getComputedStyle(p).backgroundColor); if (p.matches('.bedLbl')) L.push(rgba(getComputedStyle(p, '::before').backgroundColor)); if (b[3]) L.push(b); if (b[3] > 0.99) break; }
    const bg = L.reverse().reduce((u, x) => auf(x, u), [245, 238, 225]), a = hell(auf(rgba(getComputedStyle(e).color), bg)), b = hell(bg), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (k < 4.5) out.push(t.slice(0, 30) + ': ' + k.toFixed(2));
  }
  return out;
};
for (const region of REGIONEN) {
  test('Startfragen und Tutorial sind in ' + region + ' überall lesbar, der Zeiger färbt das Ding selbst', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 839 }); await inRegion(page, region);
    await open(page, { keepTour: true }); await page.locator('.tourPick [data-m=cozy]').click(); await expect(page.locator('#tourBox .tourF [aria-pressed=true]')).toBeVisible();
    expect(await page.evaluate(BLASS), 'Startfragen').toEqual([]);
    await page.locator('.tourPick [data-g=take]').click(); await ruhe(page);
    const schild = page.locator('.bedLbl.kennZeig'); await expect(schild).toBeVisible();
    // kein Kasten um das Schild: Die Tippfläche bleibt leer, das Papier darunter trägt die Farbe
    const f = await schild.evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e, '::before').backgroundColor, getComputedStyle(document.querySelector('.bedLbl:not(.kennZeig)') || document.body, '::before').backgroundColor]);
    expect(f[0]).toBe('rgba(0, 0, 0, 0)'); expect(f[1]).not.toBe(f[2]); expect(await page.evaluate(BLASS), 'Schild').toEqual([]);
    await schild.evaluate((e) => e.click()); await expect(page.locator('[data-act=czPick].kennZeig:visible')).toBeVisible(); expect(await page.evaluate(BLASS), 'Beet').toEqual([]);
    await page.locator('[data-act=czPick].kennZeig:visible').click(); await expect(page.locator('.pk.kennZeig')).toBeVisible(); expect(await page.evaluate(BLASS), 'Tüten').toEqual([]);
  });
}
