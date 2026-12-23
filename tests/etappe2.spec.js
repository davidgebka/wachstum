// Etappe 2: drei Stufen (Zuschauen, Gärtnern, Planen) und Tutorial mit Freischalten über Kennungen
const { test, expect } = require('@playwright/test');
const { open, stufe } = require('./helpers');
const { rechner } = require('./rechnen');

const ALLE = ['saeen', 'wetter', 'giessen', 'rast', 'ernten', 'kompost', 'wuenschen', 'planen', 'baeume', 'zuschauen', 'nisthilfe', 'rundgang', 'jahr', 'werkzeug', 'pflege', 'wasser'];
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
  await expect(page.locator('#modeSeg button')).toHaveText(['Zuschauen', 'Mithilfe', 'Gärtnern', 'Planen']);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  const d0 = await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()]);
  const pressed = () => page.evaluate(() => [...document.querySelectorAll('#modeSeg button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.m));
  expect(await pressed()).toEqual(['plan']);
  await page.click('#modeSeg [data-m=cozy]');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['cozy', false, 'cozy']);
  expect(await pressed()).toEqual(['cozy']);
  // In Zuschauen arbeitet die Figur von selbst und ändert so den Garten. Hier geht es nur um das Umschalten:
  // hin und zurück ohne ein Bild dazwischen, damit sie nichts anfängt. Der Schalter bleibt auch in Zuschauen stehen.
  const hinUndZurueck = (ziel) => page.evaluate((z) => { document.querySelector('#modeSeg [data-m=watch]').click(); const r = [window.__st.mode, window.__st.watch, window.__api.stufe(), ...[...document.querySelectorAll('#modeSeg button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.m)]; document.querySelector('#modeSeg [data-m=' + z + ']').click(); return r; }, ziel);
  expect(await hinUndZurueck('cozy')).toEqual(['cozy', true, 'watch', 'watch']);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy'); expect(await pressed()).toEqual(['cozy']);
  await hinUndZurueck('plan');
  expect(await page.evaluate(() => [window.__st.mode, window.__st.watch, window.__api.stufe()])).toEqual(['plan', false, 'plan']);
  // nur Ansicht: Modelldaten und Simulation sind nach allen Wechseln dieselben
  expect(await page.evaluate(() => [window.__api.modelData(), window.__api.simHash()])).toEqual(d0);
  expect(errors).toEqual([]);
});

test('Drei Stufen: alte Spielstände werden abgebildet (Planung, Cozy mit Zuschauen, Cozy)', async () => {
  const page = rechner(); await page.evaluate(() => window.__api.save());
  for (const [mode, watch, stufe] of [['plan', true, 'plan'], ['cozy', true, 'watch'], ['cozy', false, 'cozy'], ['plan', false, 'plan']]) {
    const alt = page.neuLaden((g) => { g.st.mode = mode; g.st.watch = watch; delete g.st.tut; return false; });
    expect(await alt.evaluate(() => window.__api.stufe()), mode + '/' + watch).toBe(stufe);
    expect(await alt.evaluate(() => window.__api.tut().tut)).toBeNull(); // alter Stand: alles frei
  }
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
  await expect(page.locator('#coach')).toContainText('1 von 3'); await page.click('#coachX'); // Begrüßung beim ersten Besuch der Region
  // und umgekehrt: in der zweiten Region gewählt, gilt es auch im Süden
  await stufe(page, 'plan');
  await page.evaluate(() => { window.__api.save(); window.__api.switchRegion('sued'); });
  await page.waitForFunction(() => window.__api && window.__st && window.__api.profilReg() === 'sued');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => [window.__api.pkg().k, window.__api.stufe()])).toEqual(['sued', 'plan']);
  expect(errors).toEqual([]);
});

test('Startfragen: vier Stufen, Zuschauen startet im Garten ohne Tutorial', async ({ page }) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await expect(page.locator('.tourPick [data-m]')).toHaveCount(4);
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
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter']); await expect(page.locator('#coach')).toContainText('Wetter lesen');
  // 2 Wetter lesen (Etappe X, X2: vor dem Gießen): „Weiter“, bei Regen laufen die Tage bis zum nächsten trockenen
  await page.click('#coachOk');
  await page.waitForFunction(() => window.__api.tut().tut.i === 2, null, { timeout: 60000 });
  expect(await page.evaluate(() => window.__api.tx((o) => o.WX.rain[Math.floor(window.__st.day)]))).toBeLessThan(0.5);
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter', 'giessen']);
  // der Zeiger steht auf einem Knopf der Kennung
  expect((await tut(page)).zeig.length).toBe(1);
  // 3 gießen: das Gießen ist jetzt frei
  await page.evaluate(() => { const b = window.__api.tx((o) => o.BEDS[0].id); window.__api.cmd('act', 'water', b); });
  await page.waitForFunction(() => window.__api.tut().tut.i === 3);
  // 4 ein zweites Feld säen (X3); ab hier ist auch das Ernten frei, denn die erste Ernte kommt erst nach dem Tutorial
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter', 'giessen', 'ernten']);
  await page.evaluate(() => window.__api.tx((o) => { const c = o.cells.find((q) => !q.plan.length); window.__api.cmd('plant', c.k, 'D', 'now'); }));
  await page.waitForFunction(() => window.__api.tut().tut.i === 4);
  // 5 Pause
  await page.evaluate(() => window.__api.tx((o) => o.rastStart(performance.now(), true)));
  await page.waitForFunction(() => window.__api.tut().tut.i === 5, null, { timeout: 90000 });
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter', 'giessen', 'rast', 'ernten', 'kompost']);
  await page.evaluate(() => window.__api.tx((o) => o.rastEnd(performance.now())));
  // 6 Kompost (Haufen umsetzen), 7 Wunschgemüse (X5: statt Obstbaum)
  await page.evaluate(() => window.__api.cmd('turnHeap'));
  await page.waitForFunction(() => window.__api.tut().tut.i === 6);
  await page.click('[data-act=czWish]'); await page.click('#dlg [data-w=T]'); await page.click('#dlg [data-x=close]');
  await page.waitForFunction(() => window.__api.tut().tut.i === 7);
  s = await tut(page); expect(s.frei).toEqual(ALLE.slice(0, 8)); await expect(page.locator('#coach')).toContainText('der Garten gehört dir');
  // 8 Schluss in „Gärtnern“ (Etappe X, X6; vorher zeigte er auf „Planen“). Wer gleich nach „Planen“ wechselt, beendet ihn auch, alles frei
  await page.click('#modeSeg [data-m=plan]');
  s = await tut(page); expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE); expect(s.gesperrt).toEqual([]);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  await expect(page.locator('#coach')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tutorial: der Stand steht im Profil und bleibt nach dem Neuladen; Überspringen schaltet alles frei', async ({ page }) => {
  const errors = await mitAnleitung(page);
  await page.evaluate(() => { window.__st.tut = { i: 1, fr: ['saeen', 'wetter'] }; window.__api.save(); });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.tut)).toEqual({ i: 1, fr: ['saeen', 'wetter'] });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(500);
  expect((await tut(page)).tut).toEqual({ i: 1, fr: ['saeen', 'wetter'] });
  await expect(page.locator('#coach')).toContainText('Wetter lesen');
  await page.click('#coachX');
  const s = await tut(page);
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE); expect(s.gesperrt).toEqual([]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.tut)).toBeNull();
  await expect(page.locator('#coach')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tutorial: alter Spielstand und Profil ohne Tutorialfeld gelten als „alles frei“', async () => {
  const page = rechner();
  let s = await tut(page);
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE);
  await page.evaluate(() => window.__api.save());
  s = await tut(page.neuLaden((g, p) => { delete g.st.tut; delete p.st.tut; }));
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE);
  // kaputtes Feld: auch alles frei
  s = await tut(page.neuLaden((g, p) => { g.st.tut = p.st.tut = { i: 99, fr: 'x' }; }));
  expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE);
});

test('Tutorial: findet ein Element über seine Kennung, auch wenn es im DOM verschoben wurde', async ({ page }) => {
  const errors = await open(page);
  await page.click('#modeSeg [data-m=cozy]');
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ m: 'plan', parent: 'modeSeg' });
  // der Knopf zieht um: in ein ganz anderes Element
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'umzug'; document.body.appendChild(d); d.appendChild(document.querySelector('#modeSeg [data-m=plan]')); });
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ m: 'plan', parent: 'umzug' });
  // im letzten Schritt ist er frei, auch am neuen Ort (gezeigt wird dort seit Etappe X auf nichts mehr)
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen', 'giessen', 'wetter', 'rast', 'ernten', 'kompost', 'baeume', 'planen'] }; window.__api.tutNext && 0; document.body.appendChild(document.createElement('i')); });
  await expect(page.locator('#coach')).toContainText('8 von 8'); await expect(page.locator('#umzug [data-m=plan]')).not.toHaveClass(/gesperrt/);
  // und ein Knopf, dessen Kennung fehlt, ist dort gesperrt
  await page.evaluate(() => { window.__st.tut = { i: 0, fr: ['saeen'] }; document.body.appendChild(document.createElement('i')); });
  await expect(page.locator('#umzug [data-m=plan]')).toHaveClass(/gesperrt/);
  await page.evaluate(() => window.__api.tutEnd());
  await expect(page.locator('#umzug [data-m=plan]')).not.toHaveClass(/gesperrt/);
  expect(errors).toEqual([]);
});
