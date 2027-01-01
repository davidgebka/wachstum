// Der Anfang: Startfragen, erster Garten, Tutorial
const { test, expect } = require('@playwright/test');
const { open, frisch, mitAnleitung, reiter, stufe, ruhe, gaertnern, startCozy } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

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
  await page.evaluate(() => { window.__st.tut = { i: 4, fr: ['saeen'] }; });
  await expect(page.locator('#coach')).toContainText('der Garten gehört dir'); await expect(page.locator('#coachX')).toHaveCount(0);
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toBeHidden();
  expect(await page.evaluate(() => [window.__st.tut, window.__st.mode, window.__st.speed])).toEqual([null, 'cozy', 0.05]); // „Spielen“: 20 Sekunden je Tag, nicht „Schnell“
  expect(errors).toEqual([]);
});

test('Startfragen: Gärtnern oder Planen als gleichwertige Türen; Zuschauen schaltet sich nach aktivem Spielen frei (E45 #1b/#3)', async ({ page }) => {
  const errors = await open(page, { keepTour: true, stufen: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await expect(page.locator('.tourPick [data-m]')).toHaveCount(2);
  await expect(page.locator('.tourPick [data-m=plan]')).toBeVisible();
  await expect(page.locator('.tourPick [data-m=watch]')).toHaveCount(0);
  await page.click('.tourPick [data-m=plan]');
  await expect(page.locator('#tour')).toBeHidden();
  expect(await page.evaluate(() => [window.__api.stufe(), window.__st.tour, window.__api.tx((o) => o.watchFrei())])).toEqual(['plan', 1, false]);
  await page.evaluate(() => window.__api.tx((o) => { o.ACTS.push({ t: 'water', b: o.BEDS[0].id, d: 100, y: o.st.year }, { t: 'comp', b: o.BEDS[0].id, d: 101, y: o.st.year }, { t: 'weed', b: o.BEDS[0].id, d: 102, y: o.st.year }); }));
  expect(await page.evaluate(() => window.__api.tx((o) => o.watchFrei()))).toBe(true);
  expect(errors).toEqual([]);
});

test('Tutorial: zu Beginn nur „säen“ frei, jeder Schritt schaltet eine Kennung mehr frei, am Ende ist alles frei', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await mitAnleitung(page, { raffer: 4 });
  let s = await tut(page);
  expect(s.tut).toEqual({ i: 0, fr: ['saeen'], v: 'fresh' }); expect(s.frei).toEqual(['saeen']);
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 5');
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
  await expect(page.locator('#coach')).toContainText('Gut so!');
  await page.click('#coachOk');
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
  await expect(page.locator('#coach')).toContainText('Gut so!');
  await page.click('#coachOk');
  await page.waitForFunction(() => window.__api.tut().tut.i === 3);
  // 4 Pause, 5 Schluss: Mehr will das Ankommen nicht (Spieletest 7, Punkt 106), der Rest kommt später als Kapitel
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter', 'giessen', 'rast']);
  await page.evaluate(() => window.__api.tx((o) => o.rastStart(performance.now(), true)));
  await page.waitForFunction(() => window.__api.tut().tut.i === 4, null, { timeout: 90000 });
  await page.evaluate(() => window.__api.tx((o) => o.rastEnd(performance.now())));
  s = await tut(page); expect(s.frei).toEqual(['saeen', 'wetter', 'giessen', 'rast', 'planen']); await expect(page.locator('#coach')).toContainText('der Garten gehört dir');
  // Schluss in „Gärtnern“ (Etappe X, X6; vorher zeigte er auf „Planen“). Wer gleich nach „Planen“ wechselt, beendet ihn auch, alles frei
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
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ parent: 'modeSplit' });
  // der Knopf zieht um: in ein ganz anderes Element
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'umzug'; document.body.appendChild(d); d.appendChild(document.querySelector('#modeSeg [data-m=plan]')); });
  expect(await page.evaluate(() => window.__api.kennZiel('planen'))).toMatchObject({ m: 'plan', parent: 'umzug' });
  // im letzten Schritt ist er frei, auch am neuen Ort (gezeigt wird dort seit Etappe X auf nichts mehr)
  await page.evaluate(() => { window.__st.tut = { i: 4, fr: ['saeen', 'giessen', 'wetter', 'rast', 'baeume', 'planen'] }; window.__api.tutNext && 0; document.body.appendChild(document.createElement('i')); });
  await expect(page.locator('#coach')).toContainText('5 von 5'); await expect(page.locator('#umzug [data-m=plan]')).not.toHaveClass(/gesperrt/);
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
  // so bleibt man nach „Gießen“ stehen: im Beet, Schritt „Gießen“ (3 von 5, seit Etappe X nach dem Wetter); „Weiter“ gibt es in jedem Schritt
  await page.evaluate(() => window.__api.tx((o) => { o.st.tut = { i: 2, fr: ['saeen', 'giessen', 'wetter'] }; }));
  await page.evaluate(() => window.__api.focus(0)); await ruhe(page);
  expect(await page.evaluate(() => window.__st.lvl)).toBe('bed');
  const p = await figPunkt(page); expect(p).not.toBeNull(); // die Figur ist auch im Beet antippbar
  await expect(page.locator('#coach')).toContainText('3 von 5');
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toContainText('4 von 5');
  await expect(page.locator('#coachOk')).toHaveText('Weiter');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  await ruhe(page);
  const vesper = page.locator('#objMenu button', { hasText: 'Vesper machen' });
  // der pulsierende Ring liegt über der Figur und öffnet ihr Menü; geht sie zwischen Zielen und Tippen weiter: neu zielen
  await expect(async () => { const q = await page.locator('#figZeig').boundingBox({ timeout: 1000 }); await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await expect(vesper).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 20000 });
  // auch im Zeitraffer: der Befehl stellt auf langsam und die Figur macht Pause, das Tutorial geht weiter
  await page.evaluate(() => { window.__st.speed = 1; });
  await vesper.click({ force: true }); // Knopf pulsiert im Tutorial
  await expect(page.locator('#coach')).toContainText('5 von 5', { timeout: 20000 }); // Etappe X (X2): erst sieht man ihr beim Hinsetzen zu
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
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 5');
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
  await expect(page.locator('#coach')).toContainText('Gut so!');
  await page.click('#coachOk');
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
  await expect(page.locator('#coach')).toContainText('Gut so!');
  await page.click('#coachOk');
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

test('Kapitel nach dem Ankommen: Der Zettel bleibt stehen, bis man ihn schließt; das Kapitel führt durch Beet, Dünger und Wünsche und lässt sich jederzeit wiederholen', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy', raffer: 4, keepTour: true, startgarten: true }); await page.click('.tourPick [data-m=cozy]');
  // Figur aussuchen (Punkt 100): drei Vorschläge und der Editor auf derselben Seite, überspringen heißt einfach weitermachen
  await expect(page.locator('.tourF button')).toHaveCount(4); await page.locator('.tourF button').nth(1).click(); const name = await page.locator('.tourF button').nth(1).textContent();
  await page.click('[data-g=take]'); expect(await page.evaluate(() => window.__st.chr.name)).toBe(name); await page.click('#coachX');
  await page.evaluate(() => { const st = window.__st; st.speed = 0; ['ernte', 'sorten', 'entdecken', 'gestalten', 'klang'].forEach((k) => { st.gloss['x_' + k] = [1, 1]; }); st.gloss.x_neu = [st.year, Math.floor(st.day) - 9]; document.querySelector('#toast').classList.remove('on'); });
  const zettel = page.locator('#zettel'); await expect(zettel).toContainText('Was braucht ein Beet?', { timeout: 20000 });
  await page.mouse.click(700, 500); await expect(zettel).toBeVisible(); // ein Tipp daneben schließt ihn nicht
  await page.evaluate(() => { const o = document.querySelector('#objMenu .omX'); if (o) o.click(); window.__api.goGarden(); });
  await zettel.locator('[data-einmal=pflegen]').click(); await expect(zettel).toBeHidden(); await expect(page.locator('#coach')).toContainText('Pflegen · 1 von 3');
  expect((await tut(page)).gesperrt).toEqual([]); // in einem späteren Kapitel ist nichts gesperrt
  await page.evaluate(() => window.__api.focus(0)); await expect(page.locator('#coach')).toContainText('2 von 3'); await page.click('#coachOk'); await page.click('#coachOk'); await expect(page.locator('#coach')).toBeHidden();
  await page.evaluate(() => window.__api.open('tour')); await expect(page.locator('#dlg [data-kap=pflegen]')).toContainText('✓'); await page.click('#dlg [data-kap=entdecken]'); await expect(page.locator('#coach')).toContainText('Entdecken · 1 von 3');
  await page.click('#coachOk'); await page.click('#coachOk'); await page.click('#suchBtn'); await page.keyboard.press('Escape'); await expect(page.locator('#coach')).toBeHidden({ timeout: 10000 });
  expect(errors).toEqual([]);
});

test('Hinweise und Briefkasten: auch alte Spielstände, einer je Sitzung, höchstens zweimal, nie für Bekanntes; ein offener Zettel übersteht das Neuladen', async () => {
  const p = rechner(); const J = (q, c) => JSON.parse(q.jetzt((s) => window.__E('JSON.stringify(' + s + ')'), c));
  p.jetzt((s) => window.__E(s), "window.__testHinweis = 1; st.mode = 'cozy'; st.tut = null; delete st.gloss.x_neu; st.chr = null; st.pick = Array.from({ length: 6 }, () => ({ k: 'Z', kg: 1, y: st.year, d: 150 })); st.day = 200; PROFILE.nutzt = {}; PROFILE.hinw = {}; PROFILE.brief = []; 0");
  const tick = (t) => "(einmalT = 0, einmalZuletzt = -1e9, einmalTick(" + t + "), zetAn && zetAn.i)";
  expect(J(p, tick(1000))).toBeNull(); // nicht gleich zu Beginn
  const erst = J(p, tick(130000)); expect(erst).toMatch(/^h/); expect(J(p, '(zetZu(), ' + tick(900000) + ')')).toBeNull(); // nur einer je Sitzung
  expect(J(p, "(hinwDa = false, PROFILE.hinw['" + erst + "'][0])")).toBe(1); expect(J(p, 'HINWEIS.find((e) => e.id === "' + erst + '") !== hinwNaechst(200)')).toBe(true); // frühestens nach 20 Tagen wieder
  expect(J(p, "(HINWEIS.forEach((e) => { PROFILE.hinw[e.id] = [2, 1, 1]; }), hinwNaechst(200) || null)")).toBeNull(); // nach dem zweiten Mal nie wieder
  expect(J(p, "(PROFILE.hinw = {}, ['figur', 'modus', 'm_plan', 'vogelbuch', 'bauen', 'suche'].forEach(benutzt), hinwNaechst(200) || null)")).toBeNull(); // Bekanntes nie
  expect(J(p, "(zweckDank('Zwei Gärten säen mit', 'Danke!'), save(), [zetAn.i, briefe().length, briefe()[0].o])")).toEqual(['dank', 2, 1]);
  const neu = p.neuLaden(); expect(J(neu, "[briefe().length, briefe()[0].t, briefe()[0].o]")).toEqual([2, 'Zwei Gärten säen mit', 1]);
});

test('Ziel und Weltkarte: Jede Region nennt ihr Ziel zum Schluss der Begrüßung und oben bei den Aufgaben; die Karte öffnet sich am Ende der ersten Saison, alte Stände behalten sie', async () => {
  for (const region of REGIONEN) {
    const r = JSON.parse(rechner({ region }).jetzt((s) => window.__E(s), "(() => { st.mode = 'cozy'; st.tut = null; const I = introL(), T = (st.sideTab = 'heute', czGarden(Math.floor(st.day))); return JSON.stringify([!!REG.ziel, !I.length || I[I.length - 1][1] === REG.ziel, REG.intro.length <= 2, T.includes('Dein Ziel hier') && T.indexOf('Dein Ziel hier') < (T + 'czKopf').indexOf('czKopf')]); })()"));
    expect([region, ...r]).toEqual([region, true, true, true, true]);
  }
  const w = JSON.parse(rechner({ stufen: true }).jetzt((s) => window.__E(s), "(() => { PROFILE.stufen = true; PROFILE.erf = {}; const o = [darf('welt')]; PROFILE.saison = true; st.day = 200; o.push(darf('welt')); st.day = 300; o.push(darf('welt')); st.day = 60; PROFILE.erf.lig = ['x']; o.push(darf('welt')); return JSON.stringify(o); })()"));
  expect(w).toEqual([true, false, true, true]);
});

test('Ladebildschirm und Reisekarte: Version mittig unten, Keimling wächst synchron mit Balken, Figurenwechsel direkt in der Reisekarte und wird im Profil gemerkt', async ({ page }) => {
  await page.addInitScript(() => { window.__testBild = 8; });
  await page.addInitScript(require('./ohne-grafik'));
  await page.addInitScript(() => {
    if (sessionStorage.getItem('s1_seeded')) return;
    sessionStorage.setItem('s1_seeded', '1');
    const fig = { id: 1, r: 'lig', y: 2026, c: { name: 'Gloria', skin: 2, hair: 5, hairC: 4, top: 2, topArt: 'pulli', over: 'keins', overC: 0, face: 'normal', pattern: 'uni', pants: 'hose', pantsC: 1, boots: 0, bootArt: 'stiefel', hat: 'sonne', extra: 'keins', glasses: 'rund', beard: 'keiner', wetter: true, own: true } };
    localStorage.setItem('wachstum-profil', JSON.stringify({
      v: 1, reg: 'sued', unlocks: { allFree: true, items: {} }, regFig: {},
      st: { mode: 'cozy', tour: 1, figs: [fig], figId: 1, chr: fig.c, tut: null }
    }));
    sessionStorage.setItem('wachstum_reise', JSON.stringify({ from: 'lig', to: 'sued' }));
  });
  await page.goto('/index.html');
  const lade = page.locator('#ladeSchirm');
  await expect(lade).toHaveAttribute('role', 'dialog');
  await expect(page.locator('#lsCard')).toHaveClass(/has-pick/);
  await expect(page.locator('#lsPick .tourF button')).toHaveCount(4);
  await expect(page.locator('#lsPick')).toContainText('Gloria (zu Besuch)');
  await expect(page.locator('#lsVer')).toBeHidden();
  await page.locator('#lsPick [data-rf="1"]').click();
  await expect(lade).toHaveCount(0);
  await expect(page.locator('#toast')).toContainText('gärtnert jetzt in Süddeutschland.');
  const regFig = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil') || '{}').regFig);
  expect(regFig && regFig.sued).toBeGreaterThan(1);

  // Erster Ladebildschirm: Versionsanzeige unten mittig & synchron wachsende Pflanze
  const holdThree = (route) => route.abort();
  await page.route('**/lib/three.min.js', holdThree);
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  const cssCheck = await page.evaluate(() => {
    const s = Array.from(document.querySelectorAll('style')).map((x) => x.textContent).join('\n');
    const v = document.getElementById('lsVer');
    return {
      ver: /#ladeSchirm \.ls-ver\{[^}]*left:50%[^}]*transform:translateX\(-50%\)/.test(s),
      stem: /@keyframes lsStem/.test(s) && /\.ls-stem\{[^}]*animation:lsStem 1\.2s [^}]*forwards/.test(s),
      leafL: /@keyframes lsGrowL/.test(s) && /\.ls-leaf-l\{[^}]*animation:lsGrowL 1\.2s [^}]*forwards/.test(s),
      leafR: /@keyframes lsGrowR/.test(s) && /\.ls-leaf-r\{[^}]*animation:lsGrowR 1\.2s [^}]*forwards/.test(s),
      leafL2: /@keyframes lsGrowL2/.test(s) && /\.ls-leaf-l2\{[^}]*animation:lsGrowL2 1\.2s [^}]*forwards/.test(s),
      leafR2: /@keyframes lsGrowR2/.test(s) && /\.ls-leaf-r2\{[^}]*animation:lsGrowR2 1\.2s [^}]*forwards/.test(s),
      bloom: /@keyframes lsBloom/.test(s) && /\.ls-bloom\{[^}]*animation:lsBloom 1\.2s [^}]*forwards/.test(s),
      noBar: !document.querySelector('#ladeSchirm .ls-prog'),
      hasVer: !!(v && /^v\d/.test(v.textContent.trim()))
    };
  });
  expect(cssCheck).toEqual({ ver: true, stem: true, leafL: true, leafR: true, leafL2: true, leafR2: true, bloom: true, noBar: true, hasVer: true });
  await page.unroute('**/lib/three.min.js', holdThree);

  // Echter Wechsel über switchRegion: „Wer gärtnert hier?“ steht samt Portraits schon ab Bild 0 (vor three.min.js)
  await page.addInitScript(() => {
    if (sessionStorage.getItem('pre_seeded')) return;
    sessionStorage.setItem('pre_seeded', '1');
    const fig = { id: 1, r: 'lig', y: 2026, c: { name: 'Gloria', skin: 2, hair: 5, hairC: 4, top: 2, topArt: 'pulli', over: 'keins', overC: 0, face: 'normal', pattern: 'uni', pants: 'hose', pantsC: 1, boots: 0, bootArt: 'stiefel', hat: 'sonne', extra: 'keins', glasses: 'rund', beard: 'keiner', wetter: true, own: true } };
    localStorage.setItem('wachstum-profil', JSON.stringify({
      v: 1, reg: 'lig', unlocks: { allFree: true, items: {} }, regFig: { lig: 1 },
      st: { mode: 'cozy', tour: 1, figs: [fig], figId: 1, chr: fig.c, tut: null }
    }));
  });
  await page.goto('/index.html');
  await page.waitForFunction(() => window.__api && window.__api.switchRegion);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.evaluate(() => window.__api.switchRegion('sued'))
  ]);
  const frame0 = await page.evaluate(() => {
    const card = document.getElementById('lsCard');
    const imgs = Array.from(document.querySelectorAll('#lsPick img'));
    return {
      prePick: !!(card && card.classList.contains('pre-pick') && card.classList.contains('has-pick')),
      role: document.getElementById('ladeSchirm') && document.getElementById('ladeSchirm').getAttribute('role'),
      imgs: imgs.length,
      allPng: imgs.every((im) => im.src.startsWith('data:image/png;base64,')),
      hasVisitor: (document.getElementById('lsPick') || {}).textContent.includes('Gloria (zu Besuch)'),
      btns: document.querySelectorAll('#lsPick [data-rf]').length
    };
  });
  expect(frame0).toEqual({ prePick: true, role: 'dialog', imgs: 3, allPng: true, hasVisitor: true, btns: 4 });
  const chosenName = await page.locator('#lsPick [data-rf="2"] small').textContent();
  await page.locator('#lsPick [data-rf="2"]').click();
  await expect(page.locator('#ladeSchirm')).toHaveCount(0);
  await expect(page.locator('#toast')).toContainText(chosenName + ' gärtnert jetzt in Süddeutschland.');
});

