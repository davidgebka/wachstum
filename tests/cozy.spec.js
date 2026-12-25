// Cozy-Modus: eigene Bedienung, aber dieselben Befehle und dieselbe Simulation wie die Planung
const { test, expect } = require('@playwright/test');
const { open, reiter, menue, rueckgaengig, tempo } = require('./helpers');
// in den Cozy-Modus; die Figur kommt zufällig, ein offener Dialog wird geschlossen
const cozy = async (page, pre) => {
  await page.evaluate((pre) => { if (pre) Object.assign(window.__st, pre); window.__api.uiMode('cozy'); }, pre || null);
  await page.waitForTimeout(150);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
};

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
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => [window.__st.mode, window.__st.tour, window.__st.tut])).toEqual(['cozy', 1, null]);
  await expect(page.locator('#modeSeg [data-m=cozy]')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('Kamera: feste Iso-Ansicht in 90-Grad-Schritten', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  await page.click('#czR'); await expect.poll(() => page.evaluate(() => Math.round(window.__st.az))).toBe(315); // Start 225° (REG.view), eine Vierteldrehung weiter
  let cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(315); expect(Math.round(cam[1])).toBe(30);
  // Ziehen verschiebt nur, dreht nicht
  const box = await page.locator('#gl').boundingBox();
  await page.mouse.move(box.x + 300, box.y + 400); await page.mouse.down(); await page.mouse.move(box.x + 420, box.y + 460, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(400);
  cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(315); expect(Math.round(cam[1])).toBe(30);
  expect(errors).toEqual([]);
});

test('Aufgabe im Cozy-Modus wirkt wie das Abhaken in der Planung', async ({ browser }) => {
  const res = []; let key = null;
  for (const mode of ['cozy', 'plan']) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    const errors = await open(page);
    if (mode === 'cozy') await cozy(page, { day: 180 }); else await page.evaluate(() => { window.__st.day = 180; window.__api.uiMode('plan'); });
    await page.waitForTimeout(300);
    // dieselbe Pflegeaufgabe in beiden Modi erledigen
    if (mode === 'cozy') { const b = page.locator('.czCards .czCard .czGo:not(.pickb)').first(); key = await b.getAttribute('data-k'); await b.click(); }
    else { await page.click('.tasks .tick[data-k="' + key + '"]'); }
    await page.waitForTimeout(200);
    res.push(await page.evaluate(() => ({ data: window.__api.modelData(), hash: window.__api.simHash(), path: window.__fig().n })));
    expect(errors).toEqual([]);
    await ctx.close();
  }
  expect(res[0].data).toBe(res[1].data);
  expect(res[0].hash).toBe(res[1].hash);
});

test('Samentüten mit Sternen, Pflanzen und Folgekultur', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 130 }); await page.evaluate(() => window.__api.focusBed(1));
  await page.waitForTimeout(700);
  // ein freies Feld wählen
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]');
  await expect(page.locator('.pks .pk').first()).toBeVisible();
  expect(await page.locator('.pks .stars').count()).toBeGreaterThan(3);
  const before = await page.evaluate(() => window.__api.modelData());
  // sortiert: die besten Tüten zuerst, die übrigen hinter „Alle … Tüten“
  if (!(await page.locator('.pk[data-ch=K]').count())) await page.click('[data-act=czAll]');
  await page.click('.pk[data-ch=K]');
  await expect(page.locator('.czPlant b')).toHaveText('Kohlrabi');
  // nach dem Kohlrabi noch etwas anhängen
  await page.click('[data-act=czPick]');
  await expect(page.locator('.pk[data-act=czFollow]').first()).toBeVisible();
  await page.locator('.pk[data-act=czFollow]').first().click();
  await expect(page.locator('.czPlan span')).toHaveCount(1);
  expect(await page.evaluate(() => window.__api.modelData())).not.toBe(before);
  expect(errors).toEqual([]);
});

test('Figur läuft zum gewählten Beet', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  const p0 = await page.evaluate(() => window.__fig());
  await reiter(page, 'garten');
  await page.click('.czBed[data-bed="2"]');
  await page.waitForTimeout(300);
  expect((await page.evaluate(() => window.__fig())).n).toBeGreaterThan(0);
  await page.waitForFunction(() => window.__fig().n === 0, null, { timeout: 90000 });
  const p1 = await page.evaluate(() => window.__fig());
  expect(Math.hypot(p1.x - p0.x, p1.z - p0.z)).toBeGreaterThan(0.5);
  expect(errors).toEqual([]);
});

test('Hüte schneiden das Haar ab: nichts ragt über die Hutkante', async ({ page }) => {
  const errors = await open(page);
  // reine rote Haarfarbe zählen, oberhalb der Kante, bis zu der jeder Hut reicht (Kopfmitte y = 70 im Stand)
  const out = await page.evaluate(() => {
    const { CW, CH, CHR, CHR0, draw } = window.__api.chrDraw, cut = { stroh: 56, sonne: 53, muetze: 69, kappe: 63 }, res = [];
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
    CHR.hair.forEach((hs, i) => Object.keys(cut).forEach((hat) => [false, true].forEach((back) => {
      g.clearRect(0, 0, CW, CH); draw(g, Object.assign({}, CHR0, { hair: i, hairC: 5, hat }), 'idle', 0, back);
      const d = g.getImageData(0, 0, CW, cut[hat]).data; let n = 0;
      for (let q = 0; q < d.length; q += 4) if (d[q] === 184 && d[q + 1] === 72 && d[q + 2] === 58 && d[q + 3] === 255) n++;
      if (n) res.push(hs + '/' + hat + (back ? '/hinten' : '') + ': ' + n);
    })));
    return res;
  });
  expect(out).toEqual([]);
  expect(errors).toEqual([]);
});

test('Editor: Reiter, gesperrte Hüte nur anprobieren, alter Spielstand bleibt gültig', async ({ page }) => {
  const errors = await open(page);
  // Spielstand von vorher: ohne Muster und Extra und noch ohne Profil (wird vor dem Laden einmal untergeschoben)
  await page.addInitScript(() => { if (sessionStorage.getItem('alt')) return; sessionStorage.setItem('alt', '1'); localStorage.removeItem('wachstum-profil'); const sv = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); sv.st.chr = { name: 'Alt', skin: 4, hair: 4, hairC: 1, top: 2, pants: 'hose', pantsC: 1, boots: 2, hat: 'muetze' }; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(sv)); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(1100);
  await page.evaluate(() => { window.__st.speed = 0; window.__api.uiMode('cozy'); });
  expect(await page.evaluate(() => window.__st.chr)).toMatchObject({ name: 'Alt', hair: 4, pattern: 'uni', extra: 'keins' });
  await menue(page, 'chrEdit');
  await page.waitForSelector('#chrPrev');
  // Sonnenhut ist noch gesperrt: anprobieren geht, gespeichert bleibt die Mütze
  await page.click('.chrOpts [data-k=hat][data-v=sonne]');
  await expect(page.locator('#chrHint')).toContainText('Tomatenkorb');
  await page.click('.chrOpts [data-k=hair][data-v="6"]');
  await page.click('.chrOpts [data-k=freckles]'); // steht seit Etappe Z im Reiter Kopf
  await page.click('#chrTabs [data-v=kleid]');
  await page.click('.chrOpts [data-k=pattern][data-v=karo]');
  await page.click('.chrOpts [data-k=extra][data-v=halstuch]');
  for (let n = 0; n < 3; n++) await page.click('#chrView'); await expect(page.locator('#chrView')).toHaveAttribute('data-v', 'walk'); // ein Knopf, reihum (Spieletest 3, Punkt 54)
  await page.click('#chrUndo');
  await page.click('#dlg [data-x=close]');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).st.chr);
  expect(saved).toMatchObject({ name: 'Alt', skin: 4, hair: 6, hat: 'muetze', pattern: 'karo', extra: 'keins', freckles: true });
  expect(errors).toEqual([]);
});

test('Ernten: reifes Gemüse in den Korb, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => ({ hash: window.__api.simHash(), pick: window.__st.pick.length }));
  await expect(page.locator('.czGo.pickb').first()).toBeVisible();
  await page.locator('.czGo.pickb').first().click();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({ hash: window.__api.simHash(), pick: window.__st.pick.length, goals: Object.keys(window.__st.goals) }));
  expect(after.pick).toBeGreaterThan(before.pick);
  expect(after.hash).toBe(before.hash);
  expect(after.goals).toContain('korb');
  await reiter(page, 'buecher');
  await expect(page.locator('.czPantry > div').first()).toBeVisible();
  // dasselbe Beet ist danach nicht mehr reif
  const again = await page.evaluate(() => window.__api.cmd('harvest', window.__st.pick[window.__st.pick.length - 1].b));
  expect(again).toBe(0);
  expect(errors).toEqual([]);
});

test('Gesicht und Aufgabe passen zusammen, Kompost zeigt sofort Wirkung', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  await page.waitForTimeout(300);
  const card = page.locator('.czCard', { hasText: 'Hunger' }).first();
  await expect(card).toBeVisible();
  const txt = await card.innerText(), bed = await page.evaluate((t) => window.__api.tx((o) => o.BEDS.find((b) => t.includes(o.beetN(b))).n), txt); // die Aufgabe nennt das Beet wie sein Schild
  await reiter(page, 'garten'); // Beete mit Gesichtern stehen im Reiter „Garten“, die Aufgaben in „Aufgaben“
  const moods = () => page.evaluate((id) => document.querySelector('.czBed[data-bed="' + id + '"]').querySelectorAll('svg.mood'), bed);
  const labels = async () => page.evaluate((id) => [...document.querySelector('.czBed[data-bed="' + id + '"]').querySelectorAll('svg.mood')].map((s) => s.getAttribute('aria-label')), bed);
  expect(await labels()).toContain('hungrig');
  await reiter(page, 'heute');
  await card.locator('.czGo').click();
  await page.waitForTimeout(300);
  await reiter(page, 'garten');
  const l2 = await labels();
  expect(l2).not.toContain('hungrig');
  expect(l2).toContain('gut versorgt');
  expect(moods).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Vorspulen hält an, sobald etwas Neues zu tun ist', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 160 });
  const d0 = await page.evaluate(() => window.__st.day);
  await tempo(page, '[data-skip="1"]');
  await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 90000 }); await page.waitForFunction(() => ['#bubble', '#toast.on', '#away'].some((q) => ((document.querySelector(q) || {}).innerText || '').length > 5), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ day: window.__st.day, bubble: ['#bubble', '#toast.on', '#away'].map((q) => (document.querySelector(q) || {}).innerText || '').join('') })); // Blase, Meldung oder Karte sagt, warum
  expect(r.day).toBeGreaterThan(d0 + 0.5);
  expect(r.bubble.length).toBeGreaterThan(5);
  expect(errors).toEqual([]);
});

test('Selbst gießen: gefragt wird, wenn der Regner zum ersten Mal gießen muss', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200, wAsk: 0 });
  expect(await page.locator('#dlg[open]').count()).toBe(0);
  // der erste Tag, an dem der Regner gießt
  await page.evaluate(() => { for (let d = 120; d < 300; d++) { window.__api.czNewDay(d); if (window.__st.wAsk) break; } });
  await page.waitForSelector('#away [data-w=self]');
  await expect(page.locator('#awayT')).toContainText('Regner');
  await page.click('#away [data-w=self]');
  expect(JSON.parse(await page.evaluate(() => window.__api.modelData())).autoWater).toBe(false);
  await expect(page.locator('.czCard', { hasText: 'durstig' }).first()).toBeVisible();
  // der Schalter steht im Menü „⋯“ und zeigt dieselbe Wahl
  await page.click('#infoBtn'); await expect(page.locator('#dlg [data-sm=autoW]')).toContainText('Ich gieße selbst'); await page.keyboard.press('Escape');
  // nur einmal
  await page.evaluate(() => { window.__api.cmd('autoWater', true); for (let d = 120; d < 300; d++) window.__api.czNewDay(d); });
  expect(await page.locator('#dlg[open]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('Abräumen lässt sich rückgängig machen', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 180 });
  await page.evaluate(() => window.__api.focusBed(0));
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => window.__api.modelData());
  await page.click('[data-act=czClear]');
  expect(await page.evaluate(() => window.__api.modelData())).not.toBe(before);
  await rueckgaengig(page);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__api.modelData())).toBe(before);
  expect(errors).toEqual([]);
});
