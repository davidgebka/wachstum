// Der Anfang: Startfragen, erster Garten, Tutorial
const { test, expect } = require('@playwright/test');
const { open, frisch, mitAnleitung, reiter, stufe, ruhe, gaertnern, startCozy } = require('./helpers');
const { rechner } = require('./rechnen');

// neues Spiel: Frage 1 „Gärtnern“, Frage 2 „Mit Anleitung“
const tut = (page) => page.evaluate(() => window.__api.tut());
const ALLE = ['saeen', 'wetter', 'giessen', 'rast', 'ernten', 'kompost', 'wuenschen', 'planen', 'baeume', 'zuschauen', 'nisthilfe', 'rundgang', 'jahr', 'pflege', 'wasser'];
// Bildschirmpunkt auf der Figur (Körpermitte)
// ein Punkt mitten auf der Figur (der Rand bewegt sich beim Atmen)
const figPunkt = (page) => page.evaluate(() => window.__api.tx((o) => { const r = document.querySelector('#gl').getBoundingClientRect(), P = []; for (let y = r.top + 40; y < r.bottom - 40; y += 6) for (let x = r.left + 20; x < r.right - 20; x += 6) { if (document.elementFromPoint(x, y) !== document.querySelector('#gl')) continue; const h = o.hitAt(x, y); if (h && h.k === 'figur') P.push([x, y]); } if (!P.length) return null; const my = P[P.length >> 1][1], Z = P.filter((p) => p[1] === my); return Z[Z.length >> 1]; }));

test('Begrüßung nennt Ziel und Jahr, die Uhr steht bei den Fragen, das Tutorial endet in „Gärtnern“', async ({ page }) => {
  const errors = await open(page, { keepTour: true, startgarten: true });
  await expect(page.locator('#tour')).toBeVisible(); await expect(page.locator('#tourBox')).toContainText('Verlieren kannst du nicht');
  await page.evaluate(() => { window.__st.speed = 1; }); const d0 = await page.evaluate(() => window.__st.day);
  await page.waitForTimeout(1200); expect(await page.evaluate(() => window.__st.day)).toBe(d0);
  await page.click('.tourPick [data-m=cozy]'); await expect(page.locator('#tourX')).toContainText('nur Mehrjähriges bleibt stehen');
  await page.click('[data-g=take]');
  await page.evaluate(() => { window.__st.tut = { i: 7, fr: ['saeen'] }; });
  await expect(page.locator('#coach')).toContainText('der Garten gehört dir'); await expect(page.locator('#coachX')).toHaveCount(0);
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toBeHidden();
  expect(await page.evaluate(() => [window.__st.tut, window.__st.mode])).toEqual([null, 'cozy']);
  expect(errors).toEqual([]);
});

test('Startfragen: Gärtnern oder Zuschauen, alles andere kommt später; Zuschauen startet im Garten ohne Tutorial', async ({ page }) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await expect(page.locator('.tourPick [data-m]')).toHaveCount(2);
  await page.click('.tourPick [data-m=watch]');
  await expect(page.locator('#tour')).toBeHidden();
  expect(await page.evaluate(() => [window.__api.stufe(), window.__st.tour, window.__api.tut().tut])).toEqual(['watch', 1, null]);
  expect(errors).toEqual([]);
});

test('Tutorial: zu Beginn nur „säen“ frei, jeder Schritt schaltet eine Kennung mehr frei, am Ende ist alles frei', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await mitAnleitung(page, { raffer: 4 });
  let s = await tut(page);
  expect(s.tut).toEqual({ i: 0, fr: ['saeen'], v: 'fresh' }); expect(s.frei).toEqual(['saeen']);
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 8');
  // gesperrt: gießen, Planen und Zuschauen; der Modus-Knopf schaltet noch nicht dorthin
  await reiter(page, 'garten'); await page.locator('.czBed:not(:has(em))').first().click();
  await expect(page.locator('.czAct[data-t=water].gesperrt').first()).toBeHidden();
  for (const m of ['plan', 'watch']) await expect(page.locator('#modeSeg [data-m=' + m + ']')).toHaveClass(/gesperrt/);
  await page.click('#modeBtn'); await expect(page.locator('.mdB[data-md=plan]')).toBeDisabled(); await expect(page.locator('.mdB[data-md=plan]')).toContainText('Tutorial'); await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__api.stufe())).toBe('cozy');
  // 1 säen, wie ein Mensch
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]:visible');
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
  await reiter(page, 'heute'); await page.click('[data-act=czWish]'); await page.click('#dlg [data-w=T]'); await page.click('#dlg [data-x=close]');
  await page.waitForFunction(() => window.__api.tut().tut.i === 7);
  s = await tut(page); expect(s.frei).toEqual(ALLE.slice(0, 8)); await expect(page.locator('#coach')).toContainText('der Garten gehört dir');
  // 8 Schluss in „Gärtnern“ (Etappe X, X6; vorher zeigte er auf „Planen“). Wer gleich nach „Planen“ wechselt, beendet ihn auch, alles frei
  await stufe(page, 'plan');
  s = await tut(page); expect(s.tut).toBeNull(); expect(s.frei).toEqual(ALLE); expect(s.gesperrt).toEqual([]);
  expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  await expect(page.locator('#coach')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Tutorial: der Stand steht im Profil und bleibt nach dem Neuladen; Überspringen schaltet alles frei', async ({ page }) => {
  const errors = await mitAnleitung(page);
  await page.evaluate(() => { window.__st.tut = { i: 1, fr: ['saeen', 'wetter'] }; window.__api.save(); });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.tut)).toEqual({ i: 1, fr: ['saeen', 'wetter'] });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await ruhe(page);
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
  await stufe(page, 'cozy');
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ parent: 'wetterZ' });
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

test('Tutorial „Vesper machen“: Schritt zeigt den Garten, Tipp auf die Figur wirkt auch im Beet, „Weiter“ hilft', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page);
  // so bleibt man nach „Gießen“ stehen: im Beet, Schritt „Gießen“ (3 von 8, seit Etappe X nach dem Wetter); „Weiter“ gibt es in jedem Schritt
  await page.evaluate(() => window.__api.tx((o) => { o.st.tut = { i: 2, fr: ['saeen', 'giessen', 'wetter'] }; }));
  await page.evaluate(() => window.__api.focus(0)); await ruhe(page);
  expect(await page.evaluate(() => window.__st.lvl)).toBe('bed');
  const p = await figPunkt(page); expect(p).not.toBeNull(); // die Figur ist auch im Beet antippbar
  await expect(page.locator('#coach')).toContainText('3 von 8');
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toContainText('4 von 8');
  await expect(page.locator('#coachOk')).toHaveText('Weiter');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  await ruhe(page);
  const vesper = page.locator('#objMenu button', { hasText: 'Vesper machen' });
  // die Figur kann zwischen Zielen und Tippen weitergehen: dann neu zielen
  await expect(async () => { const q = await figPunkt(page); expect(q).not.toBeNull(); await page.mouse.click(q[0], q[1]); await expect(vesper).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 20000 });
  // auch im Zeitraffer: der Befehl stellt auf langsam und die Figur macht Pause, das Tutorial geht weiter
  await page.evaluate(() => { window.__st.speed = 1; });
  await vesper.click({ force: true }); // Knopf pulsiert im Tutorial
  await expect(page.locator('#coach')).toContainText('5 von 8', { timeout: 20000 }); // Etappe X (X2): erst sieht man ihr beim Hinsetzen zu
  expect(await page.evaluate(() => window.__st.speed)).toBeLessThan(1);
  expect(errors).toEqual([]);
});

// Seit v0.72 zeigt das Tutorial nur, was gerade gebraucht wird: „Zuschauen“ kommt danach. Die Absicht bleibt: Niemand verlässt das
// Tutorial ungewollt, auch nicht über die Taste 1; nach dem Tutorial ist der Knopf da.
test('Zuschauen kommt nach dem Tutorial; auch die Taste 1 beendet es nicht ungewollt', async ({ page }) => {
  await page.addInitScript(() => { if (sessionStorage.getItem('r16neu')) return; sessionStorage.setItem('r16neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=fresh]');
  await ruhe(page);
  await page.evaluate(() => { window.__st.wAsk = 1; });
  await expect(page.locator('#coach')).toBeVisible();
  await expect(page.locator('#modeSeg [data-m=watch]')).toHaveClass(/gesperrt/);
  await page.keyboard.press('1');
  expect(await page.evaluate(() => [window.__st.tut != null, window.__st.watch])).toEqual([true, false]);
  await expect(page.locator('#coach')).toBeVisible();
  await page.click('#coachX'); await expect(page.locator('#modeSeg [data-m=watch]')).not.toHaveClass(/gesperrt/); await expect(page.locator('#modeBtn')).toBeVisible();
  expect(errors).toEqual([]);
});

// in den Cozy-Modus; die Figur kommt zufällig, ein offener Dialog wird geschlossen
test('Start fragt über dem Cozy-Garten nach dem Modus, dann wie es losgeht', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  // hinter der Frage steht schon der ruhige Cozy-Garten, nicht die Planung
  expect(await page.evaluate(() => document.body.classList.contains('cozy'))).toBeTruthy();
  await expect(page.locator('#cubeBox')).toBeHidden();
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await expect(page.locator('#tour')).toBeHidden();
  await expect(page.locator('#coach')).toContainText('Ein Feld bepflanzen'); // Garten übernehmen startet das Tutorial (B4)
  // kein Editor und keine Gießfrage vorab: die Figur ist zufällig, Anpassen kommt später
  expect(await page.locator('#dlg[open]').count()).toBe(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).st);
  expect(saved.mode).toBe('cozy'); expect(saved.chr).toBeTruthy(); expect(saved.chrAuto).toBe(1); expect(saved.tut.i).toBe(0); expect(saved.guide).toBeUndefined();
  expect(await page.evaluate(() => window.__fig().vis)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Start: Verbietet der Browser das Speichern, sagt es das Spiel und gibt den Link mit', async ({ page }) => {
  const errors = await open(page, { keepTour: true, before: (p) => p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('gesperrt'); } })) });
  await expect(page.locator('#tourX')).toContainText('Hier kann nichts gespeichert werden'); await expect(page.locator('#tourX')).not.toContainText('von selbst');
  await page.click('#tourX [data-kopie]'); await expect(page.locator('#tourX [data-kopie] b')).toHaveText(/Link kopiert|index\.html/);
  await page.click('#tourX [data-m=cozy]'); expect(errors).toEqual([]); // spielen geht trotzdem
});

test('Überspringen bei der ersten Frage führt zu „Gärtnern“, ohne Tutorial', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('#tourSkip');
  await ruhe(page);
  expect(await page.evaluate(() => [window.__st.mode, window.__st.tour, window.__st.tut])).toEqual(['cozy', 1, null]);
  await expect(page.locator('#modeSeg [data-m=cozy]')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

// B4: Der alte Vier-Schritte-Einstieg ist im Tutorial aufgegangen; „Garten übernehmen“ und „Selbst anlegen“ sind zwei Startpunkte desselben Tutorials.
test('Garten übernehmen: bepflanzt im Mai, Tutorial mit angepasstem ersten Schritt, am Anfang höchstens zwei Aufgaben', async ({ page }) => {
  const errors = await startCozy(page, 'take', { raffer: 4 });
  expect(await page.locator('.czCards .czCard .czGo').count()).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => [Math.floor(window.__st.day), window.__st.tut.i, window.__st.tut.v || null])).toEqual([141, 0, null]);
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 8');
  await expect(page.locator('#coach')).toContainText('Ein Feld bepflanzen');
  // Etappe X (X1): Abräumen allein genügt nicht mehr, es muss wirklich etwas in die Erde
  await reiter(page, 'garten');
  await page.locator('.czBed').first().click();
  await page.locator('.czCell').first().click();
  await page.click('[data-act=czClear]');
  await page.click('[data-act=czPick]:visible');
  // zuerst stehen die Tüten, die heute gesät werden können, und auf eine davon zeigt das Tutorial
  await expect(page.locator('.pk').first()).not.toHaveAttribute('data-ab', '1');
  await expect(page.locator('.pk.kennZeig')).toHaveCount(1); await expect(page.locator('.pk.kennZeig')).not.toHaveAttribute('data-ab', '1');
  // eine Vormerkung sagt, dass sie eine ist, und zählt nicht
  await page.click('[data-act=czAll]'); await expect(page.locator('.pk[data-ab]').first()).toContainText('vormerken, ab');
  await page.locator('.pk[data-ab]').first().click();
  await expect(page.locator('#toast')).toContainText('ist vorgemerkt');
  await page.waitForTimeout(1200); expect(await page.evaluate(() => window.__st.tut.i)).toBe(0);
  await page.click('[data-act=czPick]:visible'); await page.locator('.pk.kennZeig').click();
  await page.waitForFunction(() => window.__st.tut && window.__st.tut.i === 1);
  await expect(page.locator('#coach')).toContainText('Wetter lesen');
  // Überspringen: alles frei, in den ersten zwei Wochen drei Aufgaben
  await page.click('#coachX');
  await expect(page.locator('#coach')).toBeHidden();
  expect(await page.evaluate(() => window.__st.tut)).toBeNull();
  expect(await page.evaluate(() => document.body.classList.contains('guiding'))).toBe(false);
  expect(await page.locator('.czCards .czCard .czGo').count()).toBeLessThanOrEqual(3);
  expect(errors).toEqual([]);
});

test('Selbst anlegen: leere Beete Ende März, Säen bringt das Tutorial weiter', async ({ page }) => {
  const errors = await startCozy(page, 'fresh');
  const s = await page.evaluate(() => ({ day: Math.floor(window.__st.day), tut: window.__st.tut, plans: JSON.parse(window.__api.modelData()).gard.beds.flatMap((b) => b.cells.flatMap((c) => c[2] || [])) }));
  expect(s.day).toBe(80);
  expect(s.tut).toEqual({ i: 0, fr: ['saeen'], v: 'fresh' });
  // nur mehrjährige Erdbeeren bleiben stehen
  expect(s.plans.every((p) => p[0] === 'R')).toBeTruthy();
  await expect(page.locator('#coach')).toContainText('Erstes Beet säen');
  await reiter(page, 'garten');
  await page.locator('.czBed').first().click();
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]:visible');
  await page.locator('.pk').first().click();
  await page.waitForFunction(() => window.__st.tut && window.__st.tut.i === 1);
  await expect(page.locator('#coach')).toContainText('Wetter lesen');
  expect(await page.evaluate(() => Object.keys(window.__st.goals))).toContain('plan');
  // Etappe X (X3): nach dem Tutorial zeigt eine Karte die leeren Felder, Vorspulen hält zur nächsten Säzeit an, nicht erst zur Ernte
  await page.click('#coachX'); await reiter(page, 'heute');
  await expect(page.locator('.czCard.wish', { hasText: 'Felder frei' })).toBeVisible();
  await page.evaluate(() => { window.__st.wAsk = 1; document.querySelector('.tempo [data-skip]').click(); });
  await expect.poll(() => page.evaluate(() => window.__st.speed), { timeout: 30000 }).toBe(0);
  expect(await page.evaluate(() => window.__st.day)).toBeLessThan(120);
  expect(errors).toEqual([]);
});

// Spieletest 8, Punkt 131: Startet ein Garten nicht, muss man trotzdem weiterspielen und sichern können
test('Fehler beim Laden: in einen anderen Garten wechseln und alles sichern', async ({ page }) => {
  await page.addInitScript(() => { window.__testBild = 8; }); await page.addInitScript(require('./ohne-grafik'));
  await page.addInitScript(() => { if (sessionStorage.getItem('fl')) return; sessionStorage.setItem('fl', '1'); localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'is', st: { tour: 1 } })); localStorage.setItem('wachstum-garten-is', '{"v":2,"merk":1}'); });
  let kaputt = true; await page.route('**/index.html*', async (r) => { const a = await r.fetch(), t = await a.text(); await r.fulfill({ response: a, body: kaputt ? t.replace('window.__api = {', 'throw new Error("Probe"); window.__api = {') : t }); });
  await page.goto('/index.html'); const f = page.locator('#bootErr'); await expect(f).toContainText('Deine Gärten sind noch gespeichert');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('#beSich')]); expect(require('fs').readFileSync(await d.path(), 'utf8')).toContain('wachstum-garten-is');
  kaputt = false; await expect(page.locator('#beG-sued')).toHaveText('Süddeutschland öffnen'); await page.click('#beG-sued'); await page.waitForFunction(() => window.__api); expect(await page.evaluate(() => [window.__api.profilReg(), !!localStorage.getItem('wachstum-garten-is')])).toEqual(['sued', true]);
  await expect(f).toHaveCount(0);
});
