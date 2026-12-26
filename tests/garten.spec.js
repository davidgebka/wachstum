// Bedienung im Browser: Garten, Beet, Pflanzplan, Aufgaben, Dialoge, Speichern
const { test, expect } = require('@playwright/test');
const { open, menue, cozy, ruhe, reiter, rueckgaengig } = require('./helpers');

test('Feld neu belegen und rückgängig machen', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 100; window.__api.focusCell(2); });
  const before = await page.locator('.prow b').first().textContent();
  await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plAlle]');
  await page.click('.plK button[data-ch=S]'); await page.click('.plF .btn');
  await page.click('[data-act=plA][data-a="100"]'); await page.click('.plF .btn >> nth=0');
  await expect(page.locator('.prow b').first()).toContainText('Salat');
  await page.locator('[data-act=undo]').click();
  await expect(page.locator('.prow b').first()).toHaveText(before);
  expect(errors).toEqual([]);
});

// Rechnet ein Plan für mehrere Felder: was noch wächst, wird am Starttag abgeräumt, spätere Pflanzungen bleiben, ein Rückgängig nimmt alles zurück
test('Planen in drei Schritten: wischen, Kästchen, Zeitleiste, Nachkultur, Maßnahme, Kalender', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 100; window.__api.focus(0); });
  const plan = () => page.evaluate(() => window.__api.tx((o) => o.BEDS[0].cells.map((c) => c.plan.map((p) => p.k + p.a + '-' + p.stop).join(' ')))), vor = await plan();
  // 1 Fläche: von einem Feld zum übernächsten wischen
  const f = page.locator('.plG [role=gridcell]'), a = await f.nth(0).boundingBox(), b = await f.nth(2).boundingBox();
  await page.mouse.move(a.x + 9, a.y + 9); await page.mouse.down(); await page.mouse.move(b.x + 9, b.y + 9, { steps: 4 }); await page.mouse.up();
  await expect(page.locator('.plG [aria-selected=true]')).toHaveCount(3);
  await expect(page.locator('.plS button').first()).toContainText('3 Felder');
  await page.click('.plF .btn');
  // 2 Was: ein Kästchen wählt die Kultur und erklärt sich, ein zweiter Tipp klappt nur die Erklärung zu
  await page.click('[data-act=plAlle]'); const K = page.locator('.plK.wahl[data-ch=B]');
  await K.locator('.plC').first().click(); await expect(K.locator('.plI')).toBeVisible(); await expect(K.locator('.plI')).not.toContainText('Beleglage'); await expect(K).toHaveClass(/ on/); await expect(page.locator('.plF .btn')).toBeEnabled();
  await K.locator('.plC').first().click(); await expect(K.locator('.plI')).toHaveCount(0); await expect(K).toHaveClass(/ on/); await page.click('.plF .btn');
  // 3 Wann: Regler bleibt in der Saatzeit
  const ziehen = (v) => page.evaluate((q) => { const r = document.querySelector('#plR'); r.value = q; for (const e of ['input', 'change']) r.dispatchEvent(new Event(e, { bubbles: true })); return window.__st.pl.a; }, v);
  const [w0, w1] = await page.evaluate(() => window.__api.tx((o) => o.WIN.B));
  expect(await ziehen(66)).toBe(w0); expect(await ziehen(360)).toBe(w1); expect(await ziehen(150)).toBe(150);
  await page.click('.plF .btn.ghost');
  await expect(page.locator('#secPlant')).toContainText('Nachkultur ab');
  const n = await plan(); expect(n.filter((q) => q.includes('B150')).length).toBe(3);
  expect(n.slice(3).every((q, i) => q === vor[i + 3] || q.includes('B150'))).toBe(true);
  const ab = await page.evaluate(() => window.__st.pl.ab);
  await page.click('[data-act=plAlle]'); await page.click('.plK button[data-ch=G]'); await page.click('.plF .btn'); await page.click('.plF .btn >> nth=0');
  expect((await plan()).filter((q) => { const m = q.match(/B150\S* G(\d+)/); return m && +m[1] >= ab; }).length).toBe(3);
  await page.click('[data-act=undo]'); await page.click('[data-act=undo]'); expect(await plan()).toEqual(vor);
  // Maßnahme: jede Woche, steht im Kalender, ein Schritt zurück
  await page.click('.plF .btn'); await page.click('[data-act=plArt][data-w=mass]'); await page.click('[data-act=plM][data-m=water]'); await page.click('[data-act=plR][data-r=woche]');
  const t = await page.locator('.plK .plC').count(); expect(t).toBeGreaterThan(3); await page.click('.plF .btn');
  const g = () => page.evaluate(() => window.__api.tx((o) => o.ACTS.filter((e) => e.t === 'water').length)); expect(await g()).toBe(t);
  await page.evaluate(() => window.__api.open('nbuch')); await page.click('#dlg [data-nbt=kalender]'); await expect(page.locator('.nbKal circle')).toHaveCount(t);
  await page.keyboard.press('Escape'); await page.click('[data-act=undo]'); expect(await g()).toBe(0);
  expect(errors).toEqual([]);
});

test('Garten zeigt Aufgaben und Wetter; Aufgabe abhaken schreibt ins Tagebuch und lässt sich zurücknehmen', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('h1')).toHaveText('Mein Stückle');
  await expect(page.locator('.tasks li').first()).toBeVisible();
  await expect(page.locator('.fc > div')).toHaveCount(7);
  await page.evaluate(() => { window.__st.day = 141; window.__api.goGarden(); });
  const tick = page.locator('.tasks .tick[data-a=""]:not([data-b=""])').first();
  const txt = await tick.getAttribute('data-t');
  await tick.click();
  await expect(page.locator('.tasks li.done')).toHaveCount(1);
  const jour = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).jour.map((j) => j.txt));
  expect(jour).toContain('Erledigt: ' + txt);
  await page.locator('.tasks li.done .tick').click();
  await expect(page.locator('.tasks li.done')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Sorte mit Samentüte wählen, bleibt nach dem Neuladen', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.seeds = { T: 2026 }; window.__api.newYear(true); window.__st.day = 60; window.__api.focusCell(window.__api.tx((o) => o.cells.findIndex((c) => c.ch === 'T'))); });
  await page.locator('.vsel').first().selectOption('p');
  await expect(page.locator('.prow b').first()).toHaveText('Tomate ‚Phantasia‘');
  await page.reload(); await page.waitForFunction(() => window.__api);
  await page.evaluate(() => { window.__api.focusCell(window.__api.tx((o) => o.cells.findIndex((c) => c.ch === 'T'))); });
  await expect(page.locator('.prow b').first()).toHaveText('Tomate ‚Phantasia‘');
  expect(errors).toEqual([]);
});

test('Fensterbank, Einkaufsliste und Export als Tabelle', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 110; window.__api.open('sill'); });
  await expect(page.locator('#dlg .sill svg')).toBeVisible();
  await expect(page.locator('#dlg .shop tbody tr')).not.toHaveCount(0);
  await page.evaluate(() => { document.querySelector('#dlg').close(); window.__api.open('shop'); });
  await expect(page.locator('#dlg .shop')).toContainText('Pflanzkartoffeln');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-x=shopcsv]').click()]);
  expect(dl.suggestedFilename()).toMatch(/einkauf-2026\.csv$/);
  expect(errors).toEqual([]);
});

test('Fruchtfolge vormerken: Jahreswechsel dreht die Beete', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 250; window.__api.open('rot'); });
  await expect(page.locator('#dlg .rot')).toBeVisible();
  await page.locator('[data-x=rotgo]').click();
  const map = await page.evaluate(() => window.__st.rotNext);
  expect(Object.keys(map).length).toBeGreaterThan(0);
  const moved = Object.entries(map).find(([a, b]) => a !== b);
  await page.evaluate(() => { document.querySelector('#dlg').close(); window.__api.newYear(true); });
  if (moved) {
    const crops = await page.evaluate((id) => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).gard.beds.find((b) => b.id === id).cells.map((c) => (c[2][0] || [''])[0]).join(''), moved[0]);
    expect(crops.length).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => window.__st.year)).toBe(2027);
  expect(errors).toEqual([]);
});

test('Echtes Wetter und Wetterbericht (Open-Meteo, nachgestellt)', async ({ page }) => {
  const mk = (from, n) => { const time = [], hrT = [], hr = []; for (let i = 0; i < n; i++) { const t = new Date(Date.UTC(2026, 0, from + i)).toISOString().slice(0, 10); time.push(t); for (let h = 0; h < 24; h++) { hrT.push(t + 'T' + String(h).padStart(2, '0') + ':00'); hr.push(h < 7 ? 95 : 70); } } return { daily: { time, precipitation_sum: time.map(() => 1), temperature_2m_max: time.map(() => 20), temperature_2m_min: time.map(() => 11), et0_fao_evapotranspiration: time.map(() => 3) }, hourly: { time: hrT, relative_humidity_2m: hr } }; };
  const urls = [];
  const errors = await open(page, { before: (p) => p.route(/open-meteo\.com/, (r) => { const u = r.request().url(); urls.push(u); r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(u.includes('archive') ? mk(1, 130) : mk(134, 15)) }); }) });
  await menue(page, 'realwx');
  await expect(page.locator('#toast')).toContainText('Echtes Wetter für Ulm ist geladen');
  expect(urls.every((u) => !/name|email/i.test(u))).toBe(true);
  expect(errors).toEqual([]);
});

test('Planung: Ziehen nach rechts dreht den Garten mit', async ({ page }) => {
  const errors = await open(page);
  // die Kamera lässt unten Platz für die Jahresleiste, auch wenn deren Vorschaubilder erst später kommen
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.vp.b >= document.querySelector('#strip').offsetHeight))).toBe(true);
  await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
  const az0 = await page.evaluate(() => window.__st.az);
  const box = await page.locator('#gl').boundingBox();
  await page.mouse.move(box.x + 300, box.y + 400); await page.mouse.down(); await page.mouse.move(box.x + 400, box.y + 400, { steps: 5 }); await page.mouse.up();
  expect(await page.evaluate(() => window.__st.az) - az0).toBeGreaterThan(30); // vorher drehte es in die andere Richtung
  expect(errors).toEqual([]);
});

test('Manipulierter Spielstand wird bereinigt', async ({ page }) => {
  const bad = { v: 2, gv: 2, t: Date.now(), day: 150, gard: { name: '<img src=x onerror=alert(1)>', loc: 'ulm', lawn: { w: 7.8, d: 5.6 }, beds: [{ id: 'I<b>', name: '<script>alert(2)</script>', x: 0, z: 0, type: 'hoch', nx: 4, nz: 3, cells: [['T', 0, [['T', 135, null, '"><svg onload=alert(3)>']]]] }] }, acts: [{ t: 'x', b: 'I' }], st: { year: 2026, done: 'kaputt', vpick: { T: 'zz' }, rotNext: { I: '<b>' }, heap0: [2026, 'x', 5] } };
  const errors = await open(page, { before: (p) => p.addInitScript((v) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('wachstum-prototyp-v1', v); sessionStorage.setItem('x', '1'); } }, JSON.stringify(bad)) });
  const html = await page.evaluate(() => document.body.innerHTML);
  expect(html).not.toMatch(/<img src=x|<script>alert|onload=alert/);
  expect(await page.evaluate(() => typeof window.__st.done)).toBe('object');
  expect(await page.evaluate(() => window.__st.rotNext)).toBeNull();
  expect(errors).toEqual([]);
});

test('Alter Spielstand bekommt einmalig den neuen Standardgarten', async ({ page }) => {
  // Stand von vor der Umstellung: alter Grundriss, ohne gv
  const old = { v: 2, t: Date.now(), day: 150, gard: { name: 'Alt', loc: 'ulm', lawn: { w: 7.8, d: 5.6 }, beds: [{ id: 'I', name: 'Altes Beet', x: 0, z: 0, type: 'hoch', rows: ['TTTT', 'TTTT'] }] },
    acts: [{ t: 'comp', b: 'I', d: 120, y: 2026 }], jour: [{ t: 'note', d: 100, y: 2026, txt: 'bleibt' }], st: { year: 2026, goals: { korb: 1 }, mode: 'cozy' } };
  const errors = await open(page, { stufe: 'cozy', before: (p) => p.addInitScript((v) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('wachstum-prototyp-v1', v); sessionStorage.setItem('x', '1'); } }, JSON.stringify(old)) });
  const r = await page.evaluate(() => window.__api.tx((o) => ({ lawn: o.GARD.lawn, beds: o.GARD.beds.map((b) => b.name), heap2: !!o.GARD.heap2, trees: o.GARD.trees.length })));
  expect(r.lawn).toEqual({ w: 14, d: 9 }); // der Testgarten (9,6 × 6 m) wächst beim Laden mit (Etappe F2)
  expect(r.beds).toContain('Gemüsebeet West');
  expect(r.heap2).toBe(true); expect(r.trees).toBe(2);
  await expect(page.locator('#toast')).toContainText('Neuer Standardgarten');
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')));
  expect(sv.gv).toBe(2); expect(sv.acts).toEqual([]);
  expect(sv.jour.map((j) => j.txt)).toContain('bleibt'); expect(sv.st.goals.korb).toBeTruthy(); expect(sv.st.mode).toBe('cozy');
  // nur einmal: ein danach geänderter Garten bleibt beim nächsten Laden
  await page.evaluate(() => { window.__api.tx((o) => { o.GARD.name = 'Meiner'; }); const s = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); s.gard.name = 'Meiner'; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForFunction(() => window.__api);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.name))).toBe('Meiner');
  expect(errors).toEqual([]);
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });
  test('Nach dem ersten Besuch auch ohne Netz', async ({ page, context }) => {
    await open(page);
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await ruhe(page);
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => window.__api);
    await expect(page.locator('h1')).toHaveText('Mein Stückle');
    expect(await page.evaluate(() => typeof THREE)).toBe('object');
  });
});

test('Beim Laden geht nichts an fremde Server, die Schrift liegt bei, Datenschutz und Quellen stehen im Menü und beim Start', async ({ page }) => {
  const fremd = []; page.on('request', (r) => { if (/^https?:/.test(r.url()) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(r.url())) fremd.push(r.url()); });
  const errors = await open(page, { keepTour: true });
  await page.click('#tour [data-recht]'); await expect(page.locator('#dlgT')).toHaveText('Datenschutz & Quellen'); await page.click('#dlg [data-x=close]');
  await expect(page.locator('#tour [data-m=cozy]')).toBeVisible(); await page.click('#tourSkip');
  expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.family.includes('Manrope') && f.status === 'loaded').length; })).toBeGreaterThan(0);
  await menue(page, 'recht');
  await expect(page.locator('#dlg .recht a[href="https://open-meteo.com/"]')).toBeVisible(); await expect(page.locator('#dlg .recht a[href*="creativecommons.org/licenses/by/4.0"]')).toBeVisible();
  expect(fremd).toEqual([]); expect(errors).toEqual([]);
});

test('Samentüten mit Sternen, Pflanzen und Folgekultur', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 130 }); await page.evaluate(() => window.__api.focusBed(1));
  await ruhe(page);
  // ein freies Feld wählen
  await page.locator('.czCell[aria-label^="frei"]').first().click();
  await page.click('[data-act=czPick]:visible');
  await expect(page.locator('.pks .pk').first()).toBeVisible();
  expect(await page.locator('.pks .stars').count()).toBeGreaterThan(3);
  const before = await page.evaluate(() => window.__api.modelData());
  // sortiert: die besten Tüten zuerst, die übrigen hinter „Alle … Tüten“
  if (!(await page.locator('.pk[data-ch=K]').count())) await page.click('[data-act=czAll]');
  await page.click('.pk[data-ch=K]');
  await expect(page.locator('.czPlant b')).toHaveText('Kohlrabi');
  // nach dem Kohlrabi noch etwas anhängen
  await page.click('[data-act=czPick]:visible');
  await expect(page.locator('.pk[data-act=czFollow]').first()).toBeVisible();
  await page.locator('.pk[data-act=czFollow]').first().click();
  await expect(page.locator('.czPlan span')).toHaveCount(1);
  expect(await page.evaluate(() => window.__api.modelData())).not.toBe(before);
  expect(errors).toEqual([]);
});

test('Ernten: reifes Gemüse in den Korb, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await ruhe(page);
  const before = await page.evaluate(() => ({ hash: window.__api.simHash(), pick: window.__st.pick.length }));
  await expect(page.locator('.czGo.pickb').first()).toBeVisible();
  await page.locator('.czGo.pickb').first().click();
  await ruhe(page);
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

test('Abräumen lässt sich rückgängig machen', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 180 });
  await page.evaluate(() => window.__api.focusBed(0));
  await ruhe(page);
  const before = await page.evaluate(() => window.__api.modelData());
  await page.click('[data-act=czClear]'); await page.locator('#dlg [data-r="0"]').click();
  expect(await page.evaluate(() => window.__api.modelData())).not.toBe(before);
  await rueckgaengig(page);
  await ruhe(page);
  expect(await page.evaluate(() => window.__api.modelData())).toBe(before);
  expect(errors).toEqual([]);
});

test('Gießkanne auf ein Beet ziehen wirkt wie Gießen in der Planung', async ({ browser }) => {
  const res = [];
  for (const mode of ['cozy', 'plan']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
    const errors = await open(page);
    if (mode === 'cozy') {
      await cozy(page, { day: 180 });
      await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
      await page.evaluate(() => window.__api.objOpen('tonne')); await page.click('#objMenu [data-o=water]'); await ruhe(page); // das Blatt klappt zu, der Garten rückt
      const to = await page.evaluate(() => window.__api.bedXY(0)); await page.mouse.click(to.x, to.y);
      await ruhe(page);
    } else await page.evaluate(() => { window.__st.day = 180; window.__api.cmd('act', 'water', 'I'); });
    res.push(await page.evaluate(() => ({ data: window.__api.modelData(), hash: window.__api.simHash() })));
    expect(errors).toEqual([]);
    await ctx.close();
  }
  expect(JSON.parse(res[0].data).acts.some((a) => a.t === 'water' && a.b === 'I' && a.d === 180)).toBeTruthy();
  expect(res[0].data).toBe(res[1].data);
  expect(res[0].hash).toBe(res[1].hash);
});

test('Am Komposthaufen „auf ein Beet“ wählen, dann Beet antippen', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 150 });
  await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
  await page.evaluate(() => window.__api.objOpen('heap')); await page.click('#objMenu [data-o=comp]');
  await expect(page.locator('#placeBar')).toBeVisible();
  await ruhe(page); // das Menü geht zu, der Garten gleitet nach
  const to = await page.evaluate(() => window.__api.bedXY(2));
  await page.mouse.click(to.x, to.y);
  await ruhe(page);
  expect(JSON.parse(await page.evaluate(() => window.__api.modelData())).acts.some((a) => a.t === 'comp' && a.b === 'III')).toBeTruthy();
  // Das Werkzeug bleibt in der Hand (Spieletest 7, Punkt 95): über zwei Beete ziehen gießt beide, einmal Rückgängig gilt für beide
  await page.click('#placeOff'); await expect(page.locator('#placeBar')).toBeHidden(); await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
  await page.evaluate(() => window.__api.objOpen('tonne')); await page.click('#objMenu [data-o=water]'); await ruhe(page); /* das Blatt fährt zu, der Garten gleitet nach */ const [a, b] = await page.evaluate(() => [window.__api.bedXY(0), window.__api.bedXY(1)]);
  const nass = () => page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((x) => x.t === 'water').map((x) => x.b).sort());
  const vor = await nass(); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y); await expect(page.locator('#placeT')).toContainText('2 Beete'); await page.mouse.up();
  expect(await nass()).toHaveLength(vor.length + 2); await rueckgaengig(page); expect(await nass()).toEqual(vor);
  expect(errors).toEqual([]);
});

test('Reife Pflanze antippen: Früchte fliegen in den Korb, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await page.evaluate(() => window.__api.focusBed(0)); await ruhe(page);
  const k = await page.evaluate(() => { const c = window.__st.bed; for (let k = 0; k < 400; k++) { try { if (window.__api.mood(k) === 'ripe') return k; } catch (e) { return -1; } } return -1; });
  expect(k).toBeGreaterThanOrEqual(0);
  const before = await page.evaluate(() => ({ hash: window.__api.simHash(), n: window.__st.pick.length }));
  await page.evaluate((k) => window.__api.focusBed(window.__api.tx((o) => o.cells[k].b.n), k), k); await ruhe(page);
  const xy = await page.evaluate((k) => window.__api.cellXY(k), k);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('.fly').first()).toBeAttached();
  const after = await page.evaluate(() => ({ hash: window.__api.simHash(), n: window.__st.pick.length, kg: document.querySelector('#czKorbN').textContent }));
  expect(after.n).toBeGreaterThan(before.n);
  expect(after.hash).toBe(before.hash);
  expect(after.kg).not.toBe('0,0 kg');
  expect(errors).toEqual([]);
});
