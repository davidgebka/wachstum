// Etappe F7 (docs/archiv/roadmap-bis-v0.45.md): Gartenbuch und Freundschaftsbuch
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open, reiter, menue } = require('./helpers');
const { REGIONEN } = require('./pruefregionen');

test('Gartenbuch: jede Pflanze und jeder Baum jeder Region hat einen Steckbrief', async () => {
  for (const region of REGIONEN) expect(await rechner({ region }).evaluate(() => window.__api.tx((o) => o.kultListe().concat(o.baumArten(), Object.keys(o.REG.gaeste).filter((k) => typeof o.REG.gaeste[k] !== 'string')).filter((k) => !(o.PFLBUCH[k] && o.PFLBUCH[k].l && o.PFLBUCH[k].h && o.PFLBUCH[k].t.length > 60))))).toEqual([]);
});

test('Freundschaftsbuch: neue Figur, Wechsel zurück, Aussehen bleibt bei der Figur, übersteht Neuladen und Regionswechsel', async () => {
  const r = rechner({}), eins = await r.evaluate(() => { const st = window.__st, A = window.__api; st.chr = Object.assign({}, st.chr, { name: 'Alma', own: true, hair: 1 }); A.save(); const a = st.figId; A.cmd('figNeu'); st.chr.name = 'Bruno'; A.save(); const b = st.figId; A.cmd('figWechsel', a); return { a, b, name: st.chr.name, hair: st.chr.hair, figs: st.figs.map((f) => f.c.name), selbst: A.cmd('figWeg', a) }; });
  expect(eins).toEqual({ a: 1, b: 2, name: 'Alma', hair: 1, figs: ['Alma', 'Bruno'], selbst: false });
  const zwei = await r.neuLaden((g, p) => { p.reg = 'jp'; }).evaluate(() => { const st = window.__st, A = window.__api, v = [st.figs.map((f) => f.c.name), st.chr.name]; A.cmd('figWeg', 2); return v.concat([st.figs.length]); });
  expect(zwei).toEqual([['Alma', 'Bruno'], 'Alma', 1]);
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

test('Hinweise: Maus zeigt nach kurzer Zeit, was ein Zeichen tut; Buch und Menü öffnen Gartenbuch und Figur; „?“ klappt eine Erklärung auf und zu', async ({ page }) => {
  const errors = await open(page), tipp = page.locator('#tipp'); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__api.render(); });
  await page.hover('#czR'); await expect(tipp).toBeVisible(); await expect(tipp).toHaveText('Um 90 Grad nach rechts drehen (Taste →)');
  await page.mouse.move(640, 5); await expect(tipp).toBeHidden();
  await reiter(page, 'buecher'); await page.click('#secPlant [data-act=nbuch]'); await expect(page.locator('#dlgT')).toHaveText('Gartenbuch'); await page.hover('.dlgX'); await expect(tipp).toHaveText('Schließen'); await page.click('.dlgX');
  await menue(page, 'chrEdit'); await expect(page.locator('#dlgT')).toHaveText('Figur anpassen'); await page.keyboard.press('Escape');
  await reiter(page, 'heute'); const w = page.locator('.czCard .czWhy').first(); await w.click(); await expect(tipp).toHaveClass(/fest/); await expect(tipp).toBeVisible(); await w.click(); await expect(tipp).toBeHidden();
  await page.hover('#weltBtn'); await expect(tipp).toHaveText('Vorrat, Name und Weltkarte'); await expect(page.locator('#weltBtn')).not.toHaveAttribute('title'); // kein zweiter Hinweis vom Browser
  expect(errors).toEqual([]);
});

test('Aufgabenkarte: ein Tipp irgendwo auf die Karte erledigt sie, der Knopf zeigt ein Zeichen und nennt sein Verb', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 160; window.__api.render(); });
  const karte = page.locator('.czCard:has(.czGo:not(.pickb))').first(), key = await karte.locator('.czGo').getAttribute('data-k');
  const r = await karte.boundingBox(); await page.mouse.click(r.x + 6, r.y + r.height / 2); expect(await page.evaluate((k) => window.__st.done[k] != null, key)).toBe(true);
  const ohne = await page.evaluate(() => [...document.querySelectorAll('.czCard .czGo')].filter((b) => b.textContent.trim() || !b.querySelector('svg') || !b.getAttribute('aria-label')).length);
  expect(ohne).toBe(0); expect(errors).toEqual([]);
});

test('Karten sperren nichts und gehen von selbst zu, außer man liest darin; Rückgängig im Fenster ist anklickbar', async ({ page }) => {
  const errors = await open(page), auf = (ms, lesen) => page.evaluate(([m, l]) => window.__api.tx((o) => { o.karte('<h2>Test</h2><p>Text</p>', null, () => { window.__zu = (window.__zu || 0) + 1; }, m); const k = document.querySelector('#away'); if (l) k.dispatchEvent(new PointerEvent('pointerenter')); return k.open && !k.matches(':modal'); }), [ms, lesen]); // Zustand im selben Schritt lesen: langsame Rechner sehen die kurze Karte sonst nie
  expect(await auf(300)).toBe(true); await expect(page.locator('#away')).toBeHidden(); await expect.poll(() => page.evaluate(() => window.__zu)).toBe(1);
  expect(await auf(700, true)).toBe(true); await page.waitForTimeout(1100); await expect(page.locator('#away')).toBeVisible();
  await page.click('#infoBtn'); await expect(page.locator('#dlg')).toBeVisible(); await page.click('#dlg .dlgX'); /* der Tipp daneben schließt die Karte (v0.43) */ await expect(page.locator('#away')).toBeHidden();
  await page.evaluate(() => { window.__api.tx((o) => { o.GARD.deko = [{ id: 'b1', k: 'holzbank', x: 3, z: 3, r: 0 }]; }); window.__api.open('deko'); });
  await page.click('[data-dkdel=b1]'); expect(await page.evaluate(() => window.__api.tx((o) => (o.GARD.deko || []).length))).toBe(0);
  await page.click('#toast button'); expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.deko.length))).toBe(1); expect(errors).toEqual([]);
});

test('Bauen: ein flacher Katalog mit Suche und Filter stellt eine Bank direkt auf', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('bauen'); });
  const da = page.locator('#dlg [data-bg]:visible'), alle = await da.count(); expect(alle).toBeGreaterThan(20);
  await page.click('[data-bf="Möbel & Deko"]'); expect(await da.count()).toBeLessThan(alle); await page.fill('#bauSuch', 'xyz'); await expect(page.locator('#bauLeer')).toBeVisible();
  await page.fill('#bauSuch', 'holzbank'); await expect(da).toHaveCount(1); await da.click(); await expect(page.locator('#dlg')).toBeHidden(); await expect(page.locator('#placeBar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Kamera: Ziehen und Zoomen halten das Folgen an, „Zentrieren“ und ein Auftrag nehmen es auf, eigene Arbeit nicht', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__st.follow = true; window.__api.render(); });
  const an = () => page.evaluate(() => !window.__api.life().folgeP), z = page.locator('#zentr'); expect(await an()).toBe(true); await expect(z).toBeHidden();
  await page.mouse.move(500, 300); await page.mouse.down(); await page.mouse.move(560, 340, { steps: 4 }); await page.mouse.up(); expect(await an()).toBe(false); await expect(z).toBeVisible();
  await z.click(); expect(await an()).toBe(true); await page.mouse.move(500, 300); await page.mouse.wheel(0, 120); await expect.poll(an).toBe(false);
  await page.locator('.czCard .czGo:not(.pickb)').first().click(); expect(await an()).toBe(true); await expect(z).toBeHidden(); expect(errors).toEqual([]);
});

test('Mausrad zoomt auch über Beetschild und Sprechblase', async ({ page }) => {
  await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__api.render(); });
  await expect(page.locator('.bedLbl:visible').first()).toBeVisible(); expect(await page.evaluate(() => getComputedStyle(document.querySelector('#bubble')).pointerEvents)).toBe('none');
  const vor = await page.evaluate(() => window.__st.ppm); await page.locator('.bedLbl:visible').first().dispatchEvent('wheel', { deltaY: -300, bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => window.__st.ppm)).not.toBe(vor);
});

test('Autonomie: Mithilfe pflegt, sät und erntet aber nicht; Zuschauen sät leere Felder; Stufe bleibt gespeichert', async () => {
  const p = rechner({}), r = await p.evaluate(() => window.__api.tx((o) => {
    const st = window.__st; window.__api.stufe("hilf"); const stufe = window.__api.stufe();
    const ja = ['water', 'slug', 'comp', 'T:rake:x'].every((a) => o.HILFT.test(a)), nein = ['harvest', 'harvestT', 'follow', 'nest', 'feeder', 'pile', 'zaun', 'cut', 'T:cut:x', 'T:graft', ''].some((a) => o.HILFT.test(a));
    const d = 120; st.day = d; const c = o.cells[0], b = c.b.cells; b.forEach((q) => { q.plan = []; }); o.neuRechnen(); const bau = JSON.stringify([o.GARD.deko, o.GARD.build, o.BEDS.length]);
    const x = o.watchSaat(d), n = o.cells.filter((q) => q.plan.some((p) => p.a >= d && p.a <= d + 2 && p.k === x)).length; window.__api.save();
    return { stufe, ja, nein, sat: !!x && n > 0, bau: bau === JSON.stringify([o.GARD.deko, o.GARD.build, o.BEDS.length]) };
  }));
  expect(r).toEqual({ stufe: 'hilf', ja: true, nein: false, sat: true, bau: true });
  expect(await p.neuLaden(() => {}).evaluate(() => window.__api.stufe())).toBe('hilf');
});

test.describe('Handy', () => {
  test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  test('Langes Drücken erklärt den Knopf, statt ihn auszulösen; ein kurzer Tipp wirkt wie immer', async ({ page }) => {
    const errors = await open(page); await page.evaluate(() => window.__api.uiMode('cozy'));
    const b = await page.locator('#tBauen').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, c = await page.context().newCDPSession(page);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await expect(page.locator('#tipp')).toHaveText('Bauen und gestalten'); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500); await expect(page.locator('#dlg')).toBeHidden(); await page.touchscreen.tap(x, y); await expect(page.locator('#dlgT')).toHaveText('Bauen & Gestalten'); expect(errors).toEqual([]);
  });
});

test('Vorschau im Baukasten: geht die Grafik verloren, kommt sie von selbst wieder', async ({ page }) => {
  await open(page, { grafik: true }); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('shedKit'); });
  const cv = page.locator('#shedPrev'); await expect(cv).toBeVisible(); await cv.evaluate((c) => { window.__alt = c; const g = c.getContext('webgl2') || c.getContext('webgl'); g.getExtension('WEBGL_lose_context').loseContext(); });
  await expect.poll(() => cv.evaluate((c) => c !== window.__alt)).toBe(true); await expect(cv).toBeVisible();
  await expect.poll(() => cv.evaluate((c) => { const g = c.getContext('webgl2') || c.getContext('webgl'); return !!g && !g.isContextLost(); })).toBe(true);
});

test('Tiererklärung in Ligurien: sieht aus wie ein Hinweis, die Figur spricht dabei nicht Deutsch', async ({ page }) => {
  await open(page); const s = await page.evaluate(() => { const t = document.querySelector('#critTip'), b = document.querySelector('#bubble'); t.hidden = false; const a = [getComputedStyle(t).backgroundColor, getComputedStyle(b).backgroundColor, getComputedStyle(t, '::after').content]; t.hidden = true; return a; });
  expect(s[0]).not.toBe(s[1]); expect(s[2]).toBe('none');
});

test('Antippen im Garten drückt keinen Knopf in dem Menü, das sich darunter öffnet', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true }), page = await c.newPage();
  await open(page); await page.evaluate(() => window.__api.uiMode('cozy'));
  // Wie beim Objektmenü: beim Loslassen erscheint unter dem Finger ein Knopf. Ohne echte Bank, weil sonst manchmal ein Tier davor sitzt und zu Recht den Tipp bekommt.
  await page.evaluate(() => { window.__klick = 0; const b = document.createElement('button'); b.style.cssText = 'position:fixed;inset:0;z-index:99999'; b.hidden = true; b.id = 'probe'; b.onclick = () => { window.__klick++; }; document.body.append(b);
    const st = document.createElement('style'); st.textContent = '#probe[hidden]{display:none}#bedLbls,#bubble,#kurz{display:none!important}'; document.head.append(st);
    document.querySelector('#gl').addEventListener('pointerup', () => { b.hidden = false; }); });
  await page.touchscreen.tap(200, 200); await expect(page.locator('#probe')).toBeVisible(); await page.waitForTimeout(400); expect(await page.evaluate(() => window.__klick)).toBe(0);
  await page.touchscreen.tap(200, 200); await expect.poll(() => page.evaluate(() => window.__klick)).toBe(1); // ein neuer Tipp auf den Knopf wirkt
  await c.close();
});

test('Rechner: die Maus zeigt, was man anklicken kann; Leertaste, Pfeile, + und 1 bis 4 bedienen das Spiel, nicht aber in Eingabefeldern', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => window.__api.uiMode('cozy')); await page.evaluate(() => document.querySelector('#czHome').click());
  let lage = ''; await expect.poll(async () => { const q = await page.evaluate(() => JSON.stringify([window.__st.ppm, window.__st.tx, window.__st.tz])), ruhig = q === lage; lage = q; return ruhig; }, { intervals: [300] }).toBe(true); // erst zielen, wenn die Kamera steht
  const [x, y] = await page.evaluate(() => window.__api.tx((o) => { const r = document.querySelector('#gl').getBoundingClientRect(); for (let y = r.top + 90; y < r.bottom - 90; y += 8) for (let x = r.left + 20; x < r.right - 20; x += 8) { const h = document.elementFromPoint(x, y) === document.querySelector('#gl') && o.hitAt(x - r.left, y - r.top); if (h && h.k === 'obj' && h.ref.k === 'shed') return [x, y]; } return [0, 0]; }));
  expect(x).toBeGreaterThan(0); await page.mouse.move(x - 2, y); await page.mouse.move(x, y);
  await expect(page.locator('#gl')).toHaveCSS('cursor', 'pointer'); await expect(page.locator('#tipp')).toContainText('Schuppen');
  const wert = (f) => page.evaluate((g) => window.__st[g], f);
  await page.keyboard.press(' '); expect(await wert('speed')).toBe(0.05); await page.keyboard.press(' '); expect(await wert('speed')).toBe(0);
  const az = await wert('az'); await page.keyboard.press('ArrowRight'); await expect.poll(async () => Math.round(await wert('az') - az)).toBe(90);
  const p = await wert('ppm'); await page.keyboard.press('+'); await expect.poll(() => wert('ppm')).toBeGreaterThan(p * 1.1);
  await page.keyboard.press('4'); expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  await page.evaluate(() => window.__api.open('bauen')); await page.fill('#bauSuch', 'Bank 3'); expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  expect(errors).toEqual([]);
});
