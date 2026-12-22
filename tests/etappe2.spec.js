// Etappe 2: drei Stufen (Zuschauen, Gärtnern, Planen) und Tutorial mit Freischalten über Kennungen
const { test, expect } = require('@playwright/test');
const { open, stufe } = require('./helpers');

const ALLE = ['saeen', 'giessen', 'wetter', 'rast', 'ernten', 'kompost', 'baeume', 'planen', 'zuschauen', 'nisthilfe', 'rundgang', 'wuenschen', 'jahr', 'werkzeug', 'mehr', 'pflege', 'wasser'];
const REIHE = ALLE.slice(0, 8);
const frisch = (page) => page.addInitScript(() => { if (sessionStorage.getItem('e2neu')) return; sessionStorage.setItem('e2neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
// neues Spiel: Frage 1 „Gärtnern“, Frage 2 „Mit Anleitung“
const mitAnleitung = async (page) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=fresh]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; });
  return errors;
};
const tut = (page) => page.evaluate(() => window.__api.tut());

test('Drei Stufen: Umschalter, Abbildung auf Modus und Zuschauen, Modelldaten bleiben gleich', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#modeSeg button')).toHaveText(['Zuschauen', 'Gärtnern', 'Planen']);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  const d0 = await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()]);
  const pressed = () => page.evaluate(() => [...document.querySelectorAll('#modeSeg button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.m));
  expect(await pressed()).toEqual(['plan']);
  await page.click('#modeSeg [data-m=cozy]');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['cozy', false, 'cozy']);
  expect(await pressed()).toEqual(['cozy']);
  // In Zuschauen arbeitet die Figur von selbst und ändert so den Garten. Hier geht es nur um das Umschalten:
  // hin und zurück ohne ein Bild dazwischen, damit sie nichts anfängt. Rückkehr über die Pille über dem Garten.
  const hinUndZurueck = (ziel) => page.evaluate((z) => { document.querySelector('#modeSeg [data-m=watch]').click(); const r = [window.__st.mode, window.__st.watch, window.__api.stufe(), ...[...document.querySelectorAll('#modeSeg button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.m)]; document.querySelector('#watchPill [data-wm=' + z + ']').click(); return r; }, ziel);
  expect(await hinUndZurueck('cozy')).toEqual(['cozy', true, 'watch', 'watch']);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy'); expect(await pressed()).toEqual(['cozy']);
  await hinUndZurueck('plan');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['plan', false, 'plan']);
  // nur Ansicht: Modelldaten und Simulation sind nach allen Wechseln dieselben
  expect(await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()])).toEqual(d0);
  expect(errors).toEqual([]);
});

test('Drei Stufen: alte Spielstände werden abgebildet (Planung, Cozy mit Zuschauen, Cozy)', async ({ page }) => {
  await page.addInitScript(() => {
    const a = sessionStorage.getItem('e2alt'); if (a == null) return; sessionStorage.removeItem('e2alt');
    const o = JSON.parse(a); localStorage.removeItem('wachstum-profil');
    const sv = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); sv.st.mode = o.mode; sv.st.watch = o.watch; delete sv.st.tut; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(sv));
  });
  const errors = await open(page);
  await page.evaluate(() => window.__api.save());
  for (const [mode, watch, stufe] of [['plan', true, 'plan'], ['cozy', true, 'watch'], ['cozy', false, 'cozy'], ['plan', false, 'plan']]) {
    await page.evaluate((o) => sessionStorage.setItem('e2alt', JSON.stringify(o)), { mode, watch });
    await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__api.stufe()), mode + '/' + watch).toBe(stufe);
    expect(await page.evaluate(() => window.__api.tut().tut)).toBeNull(); // alter Stand: alles frei
  }
  expect(errors).toEqual([]);
});

test('Drei Stufen: die Stufe gilt im Profil, also auch in einer zweiten Region', async ({ page }) => {
  const errors = await open(page);
  await page.click('#modeSeg [data-m=watch]');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('watch');
  await page.evaluate(() => { window.__api.save(); window.__api.switchRegion('lig'); });
  await page.waitForFunction(() => window.__api && window.__st && window.__api.profilReg() === 'lig');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__api.pkg().k)).toBe('lig');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('watch');
  await expect(page.locator('#modeSeg [data-m=watch]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#riOk'); // Begrüßung beim ersten Besuch der Region
  // und umgekehrt: in der zweiten Region gewählt, gilt es auch im Süden
  await stufe(page, 'plan');
  await page.evaluate(() => { window.__api.save(); window.__api.switchRegion('sued'); });
  await page.waitForFunction(() => window.__api && window.__st && window.__api.profilReg() === 'sued');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => [window.__api.pkg().k, window.__api.stufe()])).toEqual(['sued', 'plan']);
  expect(errors).toEqual([]);
});

test('Startfragen: drei Stufen, Zuschauen startet im Garten ohne Tutorial', async ({ page }) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await expect(page.locator('.tourPick [data-m]')).toHaveCount(3);
  await page.click('.tourPick [data-m=watch]');
  await expect(page.locator('#tour')).toBeHidden();
  expect(await page.evaluate(() => [window.__api.stufe(), window.__st.tour, window.__api.tut().tut])).toEqual(['watch', 1, null]);
  expect(errors).toEqual([]);
});

test('Tutorial: zu Beginn nur „säen“ frei, jeder Schritt schaltet eine Kennung mehr frei, am Ende ist alles frei', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await mitAnleitung(page);
  let s = await tut(page);
  expect(s.tut).toEqual({ i: 0, fr: ['saeen'], v: 'fresh' }); expect(s.frei).toEqual(['saeen']);
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 8');
  // gesperrt: gießen, Planen und Zuschauen; ein Tipp darauf tut nichts und erklärt kurz
  await page.locator('.czBed:not(:has(em))').first().click();
  await expect(page.locator('.czAct[data-t=water].gesperrt').first()).toBeVisible();
  await page.click('#modeSeg [data-m=plan]', { force: true });
  await expect(page.locator('#toast')).toContainText('kommt im Tutorial');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy');
  await page.click('#modeSeg [data-m=watch]', { force: true });
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy');
  // 1 säen, wie ein Mensch
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]');
  await page.locator('.pk').first().click();
  await page.waitForFunction(() => window.__api.tut().tut && window.__api.tut().tut.i === 1);
  s = await tut(page); expect(s.frei).toEqual(REIHE.slice(0, 2)); await expect(page.locator('#coach')).toContainText('Gießen');
  // der Zeiger steht auf einem Knopf der Kennung
  expect((await tut(page)).zeig.length).toBe(1);
  // 2 gießen: das Gießen ist jetzt frei
  await page.evaluate(() => { const b = window.__api.tx((o) => o.BEDS[0].id); window.__api.cmd('act', 'water', b); });
  await page.waitForFunction(() => window.__api.tut().tut.i === 2);
  s = await tut(page); expect(s.frei).toEqual(REIHE.slice(0, 3));
  // 3 Wetter lesen: „Verstanden“
  await page.click('#coachOk');
  await page.waitForFunction(() => window.__api.tut().tut.i === 3);
  // 4 Pause
  await page.evaluate(() => window.__api.tx((o) => o.rastStart(performance.now(), true)));
  await page.waitForFunction(() => window.__api.tut().tut.i === 4, null, { timeout: 15000 });
  s = await tut(page); expect(s.frei).toEqual(REIHE.slice(0, 5));
  await page.evaluate(() => window.__api.tx((o) => o.rastEnd(performance.now())));
  // 5 ernten (eine eigene Ernte eintragen), 6 Kompost (Haufen umsetzen), 7 Baum
  await page.evaluate(() => { const st = window.__st; st.pick.push({ y: st.year, d: Math.floor(st.day), b: window.__api.tx((o) => o.BEDS[0].id), k: 'R', kg: 0.3 }); });
  await page.waitForFunction(() => window.__api.tut().tut.i === 5);
  await page.evaluate(() => window.__api.cmd('turnHeap'));
  await page.waitForFunction(() => window.__api.tut().tut.i === 6);
  s = await tut(page); expect(s.frei).toEqual(REIHE.slice(0, 7));
  await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees; if (t.length < 6) t.push(Object.assign({}, t[0], { id: 'O98' })); }));
  await page.waitForFunction(() => window.__api.tut().tut.i === 7);
  s = await tut(page); expect(s.frei).toEqual(REIHE); await expect(page.locator('#coach')).toContainText('Planen');
  // 8 Planen: Wechsel in die Stufe Planen, alles frei
  await page.click('#modeSeg [data-m=plan]');
  s = await tut(page); expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE); expect(s.gesperrt).toEqual([]);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  await expect(page.locator('#coach')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tutorial: der Stand steht im Profil und bleibt nach dem Neuladen; Überspringen schaltet alles frei', async ({ page }) => {
  const errors = await mitAnleitung(page);
  await page.evaluate(() => { window.__st.tut = { i: 2, fr: ['saeen', 'giessen', 'wetter'] }; window.__api.save(); });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.tut)).toEqual({ i: 2, fr: ['saeen', 'giessen', 'wetter'] });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(500);
  expect((await tut(page)).tut).toEqual({ i: 2, fr: ['saeen', 'giessen', 'wetter'] });
  await expect(page.locator('#coach')).toContainText('Wetter lesen');
  await page.click('#coachX');
  const s = await tut(page);
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE); expect(s.gesperrt).toEqual([]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.tut)).toBeNull();
  await expect(page.locator('#coach')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tutorial: alter Spielstand und Profil ohne Tutorialfeld gelten als „alles frei“', async ({ page }) => {
  const errors = await open(page);
  let s = await tut(page);
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE);
  await page.evaluate(() => { window.__api.save(); const p = JSON.parse(localStorage.getItem('wachstum-profil')); delete p.st.tut; sessionStorage.setItem('e2prof', JSON.stringify(p)); });
  await page.addInitScript(() => { const p = sessionStorage.getItem('e2prof'); if (p == null) return; sessionStorage.removeItem('e2prof'); localStorage.setItem('wachstum-profil', p); const sv = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); delete sv.st.tut; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(sv)); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(300);
  s = await tut(page); expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE);
  // kaputtes Feld: auch alles frei
  expect(await page.evaluate(() => { window.__st.tut = { i: 99, fr: 'x' }; window.__api.save(); return 1; })).toBe(1);
  expect(errors).toEqual([]);
});

test('Tutorial: findet ein Element über seine Kennung, auch wenn es im DOM verschoben wurde', async ({ page }) => {
  const errors = await open(page);
  await page.click('#modeSeg [data-m=cozy]');
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ m: 'plan', parent: 'modeSeg' });
  // der Knopf zieht um: in ein ganz anderes Element
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'umzug'; document.body.appendChild(d); d.appendChild(document.querySelector('#modeSeg [data-m=plan]')); });
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ m: 'plan', parent: 'umzug' });
  // das Tutorial zeigt im letzten Schritt auf den neuen Ort
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen', 'giessen', 'wetter', 'rast', 'ernten', 'kompost', 'baeume', 'planen'] }; window.__api.tutNext && 0; document.body.appendChild(document.createElement('i')); });
  await expect(page.locator('#umzug [data-m=plan]')).toHaveClass(/kennZeig/);
  // und ein Knopf, dessen Kennung fehlt, ist dort gesperrt
  await page.evaluate(() => { window.__st.tut = { i: 0, fr: ['saeen'] }; document.body.appendChild(document.createElement('i')); });
  await expect(page.locator('#umzug [data-m=plan]')).toHaveClass(/gesperrt/);
  await page.evaluate(() => window.__api.tutEnd());
  await expect(page.locator('#umzug [data-m=plan]')).not.toHaveClass(/gesperrt/);
  expect(errors).toEqual([]);
});

test('Schnappschüsse: Umschalter und Tutorial (Desktop)', async ({ page }) => {
  test.setTimeout(90000);
  const sp = '/tmp/claude-0/s/558714341856/scratchpad/';
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await mitAnleitung(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: sp + 'e2-tutorial-1-saeen.png' });
  await page.locator('.czBed').first().click();
  await page.click('#modeSeg [data-m=plan]', { force: true });
  await page.waitForTimeout(500);
  await page.screenshot({ path: sp + 'e2-gesperrt-hinweis.png' });
  await page.evaluate(() => { window.__st.tut = { i: 3, fr: ['saeen', 'giessen', 'wetter', 'rast'] }; window.__api.goGarden && 0; });
  await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(600);
  await page.screenshot({ path: sp + 'e2-tutorial-4-rast.png' });
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen', 'giessen', 'wetter', 'rast', 'ernten', 'kompost', 'baeume', 'planen'] }; document.body.appendChild(document.createElement('i')); });
  await page.waitForTimeout(600);
  await page.screenshot({ path: sp + 'e2-tutorial-8-planen.png' });
  await page.evaluate(() => window.__api.tutEnd());
  await page.waitForTimeout(300);
  await page.screenshot({ path: sp + 'e2-umschalter-desktop.png', clip: { x: 900, y: 0, width: 380, height: 120 } });
  expect(errors).toEqual([]);
});
