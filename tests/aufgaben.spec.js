// Aufgaben und Zeit: Karten, Rundgang, Vorspulen, Ziele, Rezepte, Rückblick, Mähen
const { test, expect } = require('@playwright/test');
const { open, reiter, amZiel, gaertnern, ruhe, cozy, startCozy, tempo, startTake } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const life = (page) => page.evaluate(() => window.__api.life());
const until = async (page, fn, ms, arg) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn, arg); if (v) return v; if (Date.now() - t0 > ms) return v; await page.waitForTimeout(250); } };
// ein Feld wählen, auf dem nichts wächst, aber später etwas geplant ist
const plannedFree = (page) => page.evaluate(() => window.__api.tx((o) => { const d = Math.floor(window.__st.day); const c = o.cells.find((c) => !o.phaseOf(c, d) && c.plan.some((p) => p.a > d)); return c ? { k: c.k, b: c.b.n } : null; }));
const speed = (page) => page.evaluate(() => window.__st.speed);
const uhr = async (page, v) => { await page.click('#tempoBtn [data-t="' + [0, 0.05, 1].indexOf(v) + '"]'); expect(await speed(page)).toBe(v); };
// im Beet: die drei Tempo-Knöpfe oben (der Bereich „Zeit“ führt zurück in den Garten)
// Tüten auf und zu; ist das Blatt nach dem Säen zu, führt „Mehr“ in der Kurzleiste zum Beet
const tueten = async (page) => { const b = page.locator('[data-act=czPick]').first(); if (!(await b.isVisible())) await page.click('#kurz [aria-label="Alles zum Beet"]'); await b.click(); };
// Cozy mit dem übernommenen Garten (Mitte Mai, Beete bepflanzt, einiges erst geplant)
const spielen = (page) => tempo(page, '[data-s="0.05"]');

test('Jedes Ziel jeder Region sagt, wie man es erreicht, und „reif“ heißt nirgends „geerntet“', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => window.__api.tx((o) => ({ ohne: o.GOALS.filter((g) => { const w = o.zielWeg(g[0]); return !w || !w[0] || (w[1] && !o.ZIELHIN[w[1]]); }).map((g) => g[0]), ernte1: o.GOALS.find((g) => g[0] === 'ernte1') })));
    expect(r.ohne, region).toEqual([]);
    if (region !== 'is') expect(r.ernte1[1], region).toBe('Erntereif'); /* Island: „Grün unter Glas“ */ expect(r.ernte1[2], region).toMatch(/reif$/);
  }
});

test('Ein Ziel antippen zeigt den Weg und springt dorthin', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }); await reiter(page, 'heute');
  const li = page.locator('#secPlant li[data-ziel=nest]');
  await expect(li.locator('.zielB')).toHaveAttribute('aria-expanded', 'false');
  await li.locator('.zielB').click();
  await expect(li).toContainText('unter „Bauen“'); await expect(li.locator('.zielB')).toBeFocused();
  await li.locator('[data-zielhin]').click();
  await expect(page.locator('#secPlant')).toContainText('Nistkasten aufhängen');
  expect(errors).toEqual([]);
});

test('Der Rundgang lässt Ernten und Säen übrig und mäht mit; in „Planen“ erledigt er wie bisher alles', async ({ page }) => {
  const errors = await open(page, { raffer: 4, stufe: 'cozy' });
  await page.evaluate(() => { const st = window.__st; st.chrAuto = 0; st.day = 175; st.speed = 0; });
  const arten = () => page.evaluate(() => window.__api.rg().map((t) => t.act || (t.saat ? 'saat' : 'sonst')));
  await expect.poll(async () => (await arten()).length).toBeGreaterThan(1);
  const g = await arten(); expect(g.filter((a) => /^harvest|saat/.test(a))).toEqual([]);
  // hohe Wiese: gehört dazu und wird nach den anderen Stationen gemäht
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(-400); }));
  await expect(page.locator('.czCard.mow')).toBeVisible({ timeout: 15000 });
  await page.click('.czRund'); await expect(page.locator('#toast')).toContainText(/Runde gestartet|wird gemäht/);
  await amZiel(page, () => window.__api.life().mow != null); // erst die anderen Stationen, dann das Gras
  await page.evaluate(() => window.__api.uiMode('plan'));
  expect((await arten()).some((a) => /^harvest/.test(a))).toBe(true);
  expect(errors).toEqual([]);
});

test('Vorspulen meldet den Grund zuerst und nichts Überholtes, der Jahresrückblick führt weiter', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { window.__st.chrAuto = 0; o.toast('Ziel erreicht: Probe'); o.toast('Apfelbaum: Äpfel sind reif'); o.toast('Ziel erreicht: Zweite Probe'); }));
  await page.evaluate(() => { document.querySelector('.tempo [data-skip]').click(); });
  await expect.poll(() => page.evaluate(() => window.__st.speed), { timeout: 40000 }).toBe(0);
  await expect(page.locator('#toast')).not.toContainText('Ziel erreicht'); await expect(page.locator('#toast')).not.toContainText('Äpfel sind reif');
  await page.evaluate(() => window.__api.tx((o) => { o.neuesJahr(); o.ACT.czYear; }));
  await page.evaluate(() => { window.__st.day = 360; }); await page.locator('[data-act=czYear]').click();
  await expect(page.locator('#dlg .btn:not(.ghost)')).toHaveText('Weiter ins neue Jahr');
  await page.click('#dlg [data-weiter]'); await expect(page.locator('#dlg')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Grasschnitt: ohne Antwort gilt nach dem Countdown die beste Wahl, „Merken“ hält ihn an', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { const si = window.setInterval; window.setInterval = (f, ms, ...a) => si(f, ms === 1000 ? 200 : ms, ...a); }); // der Countdown läuft fünfmal so schnell
  await gaertnern(page, 182); await page.waitForTimeout(1500);
  const maehen = () => page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await maehen();
  await expect(page.locator('#dlgT')).toContainText('Grasschnitt');
  await expect(page.locator('#grassCd')).toContainText('Ohne Antwort in');
  const beste = await page.locator('#dlg .grassPick .best').getAttribute('data-gw');
  const n0 = await page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length));
  await expect(page.locator('#dlg')).toBeHidden({ timeout: 25000 });
  expect(['bed', 'tree', 'heap']).toContain(beste);
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length))).toBeGreaterThan(n0);
  expect(await page.evaluate(() => window.__st.grass)).toBeFalsy(); // die automatische Wahl wird nicht gemerkt
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 200; }); await ruhe(page);
  await maehen();
  await expect(page.locator('#grassCd')).toContainText('Ohne Antwort in');
  await page.check('#grassMem');
  await expect(page.locator('#grassCd')).toHaveText('');
  await page.waitForTimeout(3500);
  await expect(page.locator('#dlg')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Aufgabenkarte: ein Tipp irgendwo auf die Karte erledigt sie, der Knopf zeigt ein Zeichen und nennt sein Verb', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 160; window.__api.render(); });
  const karte = page.locator('.czCard:has(.czGo:not(.pickb))').first(), key = await karte.locator('.czGo').getAttribute('data-k');
  const r = await karte.boundingBox(); await page.mouse.click(r.x + 6, r.y + r.height / 2); expect(await page.evaluate((k) => window.__st.done[k] != null, key)).toBe(true);
  const ohne = await page.evaluate(() => [...document.querySelectorAll('.czCard .czGo')].filter((b) => b.textContent.trim() || !b.querySelector('svg') || !b.getAttribute('aria-label')).length);
  expect(ohne).toBe(0); expect(errors).toEqual([]);
});

test('Rundgang erledigt die kleinen Pflichten auf einmal, Entscheidungen bleiben', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 175, chrAuto: 0 });
  await ruhe(page);
  await expect(page.locator('.czRund')).toBeVisible(); await expect(page.locator('#secPlant')).toContainText('Das machst du selbst'); // Pflege und eigene Entscheidungen stehen getrennt
  const before = await page.evaluate(() => window.__api.rg().length);
  expect(before).toBeGreaterThan(1);
  const a0 = await page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length));
  const k0 = await page.evaluate(() => window.__st.pick.length);
  await page.click('.czRund');
  await ruhe(page);
  await expect(page.locator('#toast')).toContainText(/Runde gestartet.*Für dich bleib/, { timeout: 15000 });
  // seit Etappe X (E30) bleibt das Ernten in „Gärtnern“ beim Spieler: Der Korb ist wie vorher, die reifen Beete stehen weiter auf der Liste
  expect(await page.evaluate(() => window.__st.pick.length)).toBe(k0);
  await expect(page.locator('[data-act=czDo][data-a=harvest]').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length)), { timeout: 40000 }).toBeGreaterThan(a0);
  // Schnitt am Baum ist eine Entscheidung und bleibt stehen
  expect(await page.evaluate(() => window.__api.tx((o) => o.TACTS.filter((e) => e.t === 'cut' && e.y === window.__st.year && e.d === 175).length))).toBe(0);
  // die Figur zeigt die Stationen nacheinander
  await page.waitForFunction(() => window.__fig().n > 0, null, { timeout: 8000 });
  expect(errors).toEqual([]);
});

test('Erntezeit: dringend beim ersten Reifwerden, danach sammelt sich die Ernte', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 156 });
  await ruhe(page);
  // die ersten Erdbeeren: dringend, Vorspulen hielte an
  expect((await page.evaluate(() => window.__api.urgent())).some((t) => /Erdbeere/.test(t))).toBe(true);
  await page.click('[data-act=czDo][data-k^="pick|II|"]');
  // zwei Tage später sind wieder Erdbeeren reif, aber nicht mehr dringend
  await page.evaluate(() => { window.__st.day = 160; });
  await ruhe(page);
  expect(await page.locator('[data-act=czDo][data-k^="pick|II|"]').count()).toBe(1);
  expect((await page.evaluate(() => window.__api.urgent())).some((t) => /Erdbeere/.test(t))).toBe(false);
  expect(errors).toEqual([]);
});

test('Schöne Momente: Aufgehen und Blühen kommen als gute Nachricht', async ({ page }) => {
  const errors = await startCozy(page, 'fresh', { raffer: 4 });
  await page.click('#coachX');
  await page.evaluate(() => { window.__st.chrAuto = 0; });
  await page.evaluate(() => window.__api.cmd('plant', window.__api.tx((o) => o.BEDS[2].cells[0].k), 'C', 'now'));
  const d = await page.evaluate(() => Math.floor(window.__st.day));
  const m = await page.evaluate((d) => window.__api.moments(d + 8), d);
  expect(m.join(' ')).toContain('Möhre ist aufgelaufen');
  // Obstbäume blühen
  const bl = await page.evaluate(() => window.__api.tx((o) => Math.round(o.TSIM[o.GARD.trees[0].id].bloom)));
  expect((await page.evaluate((d) => window.__api.moments(d), bl)).join(' ')).toContain('blüht');
  // beim Vorspulen werden sie gesammelt und danach erzählt (ohne die Halte zur Säzeit im ersten Jahr, Etappe X: sonst steht die Zeit schon vor dem Aufgehen)
  await page.evaluate(() => { window.__st.t0 = null; });
  await page.evaluate((d) => { window.__st.day = d + 3; }, d);
  await ruhe(page);
  await tempo(page, '[data-skip="1"]', { modifiers: ['Shift'] });
  await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 60000 });
  await expect(page.locator('#toast')).toContainText('Inzwischen', { timeout: 15000 });
  expect(errors).toEqual([]);
});

test('Wunschgemüse: wählen, erinnert werden, erste Ernte wird gefeiert', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 120 });
  await page.click('[data-act=czWish]');
  await page.click('[data-w=T]'); await page.click('[data-w=C]'); await page.click('[data-w=Q]'); await page.click('[data-w=S]');
  // höchstens drei
  expect(await page.locator('[data-w][aria-pressed=true]').count()).toBe(3);
  await page.click('#dlg [data-x=close]');
  await expect.poll(() => page.evaluate(() => window.__st.wish && window.__st.wish.k)).toEqual(['T', 'C', 'Q']); // gespeichert wird beim Schließen des Dialogs
  await expect(page.locator('.czWishL')).toContainText('Tomate');
  // Tomaten ernten: Wunsch erfüllt
  await page.evaluate(() => { window.__st.day = 215; });
  await ruhe(page);
  await page.click('[data-act=czDo][data-k^="pick|I|"]');
  await ruhe(page);
  expect(await page.evaluate(() => window.__st.wish.got)).toContain('T');
  expect(await page.evaluate(() => window.__st.goals.wunsch != null)).toBe(true);
  expect(errors).toEqual([]);
});

test('Wiese wächst, Mähen kürzt sie, Laufen tritt Pfade, die Rechnung bleibt gleich', async ({ page }) => {
  test.setTimeout(150000);
  const errors = await open(page, { raffer: 4 });
  await cozy(page, { day: 160 });
  await page.waitForTimeout(1800);
  expect((await life(page)).grass).toBeGreaterThan(100);
  await page.evaluate(() => window.__api.meadowSet(40)); await ruhe(page);
  await page.evaluate(() => window.__api.uiMode('cozy')); await ruhe(page);
  const h0 = await page.evaluate(() => window.__api.simHash());
  const m0 = (await life(page)).meadow; expect(m0).toBeGreaterThan(0.55);
  await expect(page.locator('.czCard.mow [data-act=czMow]')).toBeVisible();
  await page.click('.czCard.mow [data-act=czMow]');
  await page.click('#dlg [data-fk=a]');
  expect((await life(page)).mow).toBeGreaterThan(2);
  // Die Figur mäht in Echtzeit, die ganze Wiese dauert Minuten: hier bleibt nur ein Streifen hoch (die ersten Bahnen), der Rest gilt als gemäht
  const hoch = await page.evaluate(() => window.__api.tx((o) => {
    const M = o.MEAD, now = window.__st.year * 366 + window.__st.day, zs = [...new Set(o.FIG.mow.map((p) => p[1]))].sort((a, b) => a - b), z = zs[1];
    o.FIG.mow = o.FIG.mow.filter((p) => p[1] <= z);
    for (let q = 0; q < M.cut.length; q++) if (M.z0 + Math.floor(q / M.nx) * M.s > z + 0.25) M.cut[q] = now;
    return window.__api.meadowTall(0.55).length;
  }));
  expect(hoch).toBeGreaterThan(50);
  // bis zum Ende: gerade Bahnen, Reste nachgemäht, Ecken geschnitten, nichts bleibt hoch stehen
  const done = await until(page, () => window.__api.life().mow === null, 110000);
  expect(done).toBe(true);
  expect(await page.evaluate(() => window.__api.meadowTall(0.4).length)).toBe(0);
  const l = await life(page);
  expect(l.wear).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__api.simHash())).toBe(h0);
  expect(errors).toEqual([]);
});

test('Aufgabe in der Liste zeigt ihr Ziel: der Rest des Gartens wird blasser', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 320; window.__api.uiMode('plan'); });
  await ruhe(page);
  const f0 = await page.evaluate(() => window.__api.dims());
  expect(f0.beds.every((b) => !b.dim) && f0.trees.every((t) => t.f === 1)).toBe(true);
  // Baumaufgabe: der Baum bleibt kräftig, Beete, andere Bäume und die Tonne werden blasser
  const tree = page.locator('.tasks li', { hasText: 'Apfelbaum:' }).first();
  await tree.hover();
  await expect(tree).toHaveClass(/hl/);
  const f1 = await page.evaluate(() => window.__api.dims());
  const apple = f1.trees.find((t) => t.apple);
  expect(apple.f).toBe(1);
  expect(f1.trees.filter((t) => !t.apple).every((t) => t.f < 1)).toBe(true);
  expect(f1.beds.every((b) => b.dim)).toBe(true);
  expect(f1.tonne).toBeLessThan(1);
  await expect(page.locator('.bedLbl.dim')).toHaveCount(f1.beds.length);
  // Tonnenaufgabe: nur die Tonne bleibt
  await page.locator('.tasks li', { hasText: 'Regentonne vor dem ersten' }).hover();
  const f2 = await page.evaluate(() => window.__api.dims());
  expect(f2.tonne).toBe(1); expect(f2.trees.every((t) => t.f < 1)).toBe(true);
  // weg von der Liste: alles wieder normal
  await page.mouse.move(300, 400);
  await ruhe(page);
  const f3 = await page.evaluate(() => window.__api.dims());
  expect(f3.beds.every((b) => !b.dim) && f3.trees.every((t) => t.f === 1) && f3.tonne === 1).toBe(true);
  // ein gewähltes Beet hebt sich ebenso ab
  await page.click('.bedLbl[data-bed="1"]');
  await ruhe(page);
  const f4 = await page.evaluate(() => window.__api.dims());
  expect(f4.beds.map((b) => b.dim)).toEqual(f4.beds.map((b, i) => i !== 1));
  expect(errors).toEqual([]);
});

test('Nach den Samentüten läuft die Zeit weiter; eine eigene Pause bleibt', async ({ page }) => {
  const errors = await startTake(page);
  const f = await plannedFree(page);
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await ruhe(page);
  await uhr(page, 0.05);
  expect(await speed(page)).toBe(0.05);
  // Tüten öffnen hält an, Zuklappen lässt weiterlaufen
  await tueten(page);
  expect(await speed(page)).toBe(0);
  await tueten(page);
  await ruhe(page);
  expect(await speed(page)).toBe(0.05);
  // säen: solange die Samentüte in der Hand ist, steht die Zeit; „Fertig“ lässt sie weiterlaufen
  await tueten(page);
  await page.locator('.pk[data-ch]').first().click();
  await ruhe(page);
  expect(await speed(page)).toBe(0);
  await page.click('#brushOff');
  await ruhe(page);
  expect(await speed(page)).toBe(0.05);
  // selbst auf Pause gestellt: bleibt Pause, und das ist zu sehen
  await uhr(page, 0);
  await tueten(page);
  await tueten(page);
  await ruhe(page);
  expect(await speed(page)).toBe(0);
  await expect(page.locator('#tempoBtn [aria-pressed=true]')).toHaveAttribute('aria-label', 'Pause');
  await uhr(page, 0.05);
  expect(await speed(page)).toBe(0.05);
  expect(errors).toEqual([]);
});

test('Gießfrage und Vorspulen: danach geht es im Tempo von vorher weiter', async ({ page }) => {
  const errors = await startTake(page);
  await spielen(page);
  await page.evaluate(() => { window.__st.wAsk = 0; for (let d = 140; d < 300; d++) { window.__api.czNewDay(d); if (window.__st.wAsk) break; } });
  await page.waitForSelector('#away [data-w=self]');
  expect(await speed(page)).toBe(0);
  await page.click('#away [data-w=auto]');
  await ruhe(page);
  expect(await speed(page)).toBe(0.05);
  // Vorspulen und selbst anhalten: zurück zu „Spielen“
  await tempo(page, '[data-skip="1"]', { modifiers: ['Shift'] });
  expect(await speed(page)).toBe(6);
  // unter Last kann das Vorspulen schon von selbst angehalten haben (etwas Wichtiges kam); dann nicht neu starten
  await page.evaluate(() => { if (window.__api.skip()) document.querySelector('.tempo [data-skip="1"]').dispatchEvent(new MouseEvent('click', { shiftKey: true })); });
  expect(await speed(page)).toBe(0.05);
  expect(errors).toEqual([]);
});

test('Grasschnitt nach dem Mähen: Kompost, Mulch fürs Beet, Merken', async ({ page }) => {
  const errors = await startTake(page, { raffer: 4 });
  await page.evaluate(() => { window.__st.day = 182; window.__st.follow = false; window.__st.chrAuto = false; });
  await page.waitForTimeout(2000);
  const raw0 = await page.evaluate(() => window.__api.tx((o) => o.SIM.heap.raw[200]));
  // schnell mähen (Tempo ≥ 1): fertig auf einmal, dann die Frage
  await page.evaluate(() => window.__api.tx((o) => { o.st.speed = 1; o.startMow(); }));
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('#dlgT')).toContainText('Grasschnitt');
  expect(await speed(page)).toBe(0); // die Zeit wartet
  await page.click('#dlg [data-gw=heap]');
  await expect(page.locator('#dlg')).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Kompost');
  const raw1 = await page.evaluate(() => window.__api.tx((o) => o.SIM.heap.raw[200]));
  expect(raw1).toBeGreaterThan(raw0 + 3);
  expect(await speed(page)).toBe(1); // weiter im Tempo von vorher
  // Mulch aufs Beet: hält Feuchte im Boden (gleiche Rechnung einmal ohne)
  const wet = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[0], w = () => b.cells.reduce((s, c) => s + c.ws[200], 0);
    window.__api.cmd('autoWater', false); // sonst entscheidet am Tag 200 nur, welches Beet zuletzt automatisch gegossen wurde
    const before = w(); o.ACTS.push({ t: 'gmulch', b: b.id, d: 182, y: o.st.year, l: 20 }); o.runSim(); const after = w();
    o.ACTS.splice(o.ACTS.length - 1, 1); window.__api.cmd('autoWater', true); return { before, after };
  }));
  expect(wet.after).toBeGreaterThan(wet.before);
  // Merken: beim nächsten Mähen keine Frage, gleich auf den Kompost; im Schuppenmenü steht die Wahl
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 196; });
  await ruhe(page);
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await expect(page.locator('#dlg')).toBeVisible();
  await page.check('#grassMem');
  await page.click('#dlg [data-gw=lawn]');
  expect(await page.evaluate(() => window.__st.grass)).toEqual({ t: 'lawn' });
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 210; });
  await ruhe(page);
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await ruhe(page);
  await expect(page.locator('#dlg')).toBeHidden();
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.filter((e) => e.t === 'grass' && e.b === 'lawn').length))).toBe(2);
  expect(errors).toEqual([]);
});

test('Aufgabe im Cozy-Modus wirkt wie das Abhaken in der Planung', async ({ browser }) => {
  const res = []; let key = null;
  for (const mode of ['cozy', 'plan']) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    const errors = await open(page);
    if (mode === 'cozy') await cozy(page, { day: 180 }); else await page.evaluate(() => { window.__st.day = 180; window.__api.uiMode('plan'); });
    await ruhe(page);
    // dieselbe Pflegeaufgabe in beiden Modi erledigen
    if (mode === 'cozy') { const b = page.locator('.czCards .czCard .czGo:not(.pickb)').first(); key = await b.getAttribute('data-k'); await b.click(); }
    else { await page.click('.tasks .tick[data-k="' + key + '"]'); }
    await ruhe(page);
    res.push(await page.evaluate(() => ({ data: window.__api.modelData(), hash: window.__api.simHash(), path: window.__fig().n })));
    expect(errors).toEqual([]);
    await ctx.close();
  }
  expect(res[0].data).toBe(res[1].data);
  expect(res[0].hash).toBe(res[1].hash);
});

test('Gesicht und Aufgabe passen zusammen, Kompost zeigt sofort Wirkung', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  await ruhe(page);
  const card = page.locator('.czCard', { hasText: 'Hunger' }).first();
  await expect(card).toBeVisible();
  const txt = await card.innerText(), bed = await page.evaluate((t) => window.__api.tx((o) => o.BEDS.find((b) => t.includes(o.beetN(b))).n), txt); // die Aufgabe nennt das Beet wie sein Schild
  await reiter(page, 'garten'); // Beete mit Gesichtern stehen im Reiter „Garten“, die Aufgaben in „Aufgaben“
  const moods = () => page.evaluate((id) => document.querySelector('.czBed[data-bed="' + id + '"]').querySelectorAll('svg.mood'), bed);
  const labels = async () => page.evaluate((id) => [...document.querySelector('.czBed[data-bed="' + id + '"]').querySelectorAll('svg.mood')].map((s) => s.getAttribute('aria-label')), bed);
  expect(await labels()).toContain('hungrig');
  await reiter(page, 'heute');
  await card.locator('.czGo').click();
  await ruhe(page);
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
  // in „Planen“ hält es genauso an
  await page.evaluate(() => { window.__api.uiMode('plan'); window.__st.day = 60; }); await ruhe(page);
  await tempo(page, '[data-skip="1"]'); await expect.poll(() => page.evaluate(() => window.__st.speed)).toBeGreaterThan(0);
  await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 90000 });
  expect(await page.evaluate(() => window.__st.day)).toBeGreaterThan(61);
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

test('Kurze Aufgaben mit „Warum?“, neue Begriffe einmal erklärt', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  const why = page.locator('.czCard .czWhy').first();
  await expect(why).toBeVisible();
  await why.click();
  await expect(page.locator('.czCard small').first()).toBeVisible();
  // höchstens eine „Neu:“-Erklärung auf einmal
  expect(await page.locator('.czNew').count()).toBeLessThanOrEqual(1);
  // Baumaufgaben sind kurz
  await page.evaluate(() => { window.__st.day = 160; });
  await ruhe(page);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.czCard p')].map((p) => p.firstChild.textContent));
  lines.forEach((l) => expect(l.length).toBeLessThan(60));
  expect(errors).toEqual([]);
});

test('Vorspulen: „1 Woche“ hält spätestens nach sieben Tagen', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 230 });
  const d0 = await page.evaluate(() => Math.floor(window.__st.day));
  await tempo(page, '[data-skip="1"]', { modifiers: ['Shift'] });
  await expect(page.locator('.tempo [data-skip="1"]')).toHaveAttribute('aria-pressed', 'true');
  await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 90000 });
  const d1 = await page.evaluate(() => Math.floor(window.__st.day));
  expect(d1).toBeGreaterThan(d0); expect(d1).toBeLessThanOrEqual(d0 + 8);
  expect(errors).toEqual([]);
});

test('Jahresrückblick zeigt, was die eigenen Handgriffe gebracht haben', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 140 });
  // ein paar Eingriffe in diesem Jahr
  await page.evaluate(() => { ['I', 'II', 'III'].forEach((b) => window.__api.cmd('act', 'comp', b)); window.__st.day = 160; ['I', 'III'].forEach((b) => window.__api.cmd('act', 'water', b)); });
  const y = await page.evaluate(() => window.__st.year);
  const h0 = await page.evaluate(() => window.__api.simHash());
  await page.evaluate(() => window.__api.newYear());
  await page.waitForSelector('#dlg[open]');
  const r = await page.evaluate((y) => window.__st.yrs[y], y);
  expect(r.kg0).toBeGreaterThan(0); expect(r.n).toBe(5);
  await expect(page.locator('#dlg .czEff')).toBeVisible();
  // und nennt, was am meisten geholfen hat
  expect(Object.keys(r.eff).sort()).toEqual(['comp', 'water']);
  const txt = await page.locator('#dlg .czEff').innerText();
  expect(txt).not.toContain('hätte der Garten');
  if (r.kg - r.kg0 >= 0.1) expect(txt).toMatch(/Am meisten geholfen hat (der Kompost|das Gießen)/);
  // die Rechnung danach ist dieselbe wie ohne den Vergleich
  const h1 = await page.evaluate(() => { const a = window.__api.simHash(); window.__api.sim(); return [a, window.__api.simHash()]; });
  expect(h1[0]).toBe(h1[1]);
  expect(h0).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Rezepte: genug geerntet schaltet eine Karte frei', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await page.evaluate(() => { window.__st.pick.push({ y: window.__st.year, d: 160, b: 'II', k: 'R', kg: 0.5 }); });
  const bed = await page.evaluate(() => ['I', 'II', 'III'].find((b) => window.__api.cmd('harvest', b) > 0));
  expect(bed).toBeTruthy();
  expect(await page.evaluate(() => window.__api.rcp())).toContain('erdbeer');
  expect(await page.evaluate(() => Object.keys(window.__st.goals))).toContain('rezept1');
  await reiter(page, 'buecher'); await page.click('#secPlant [data-act=nbuch]'); await page.click('.nbTabs [data-nbt=rezepte]');
  await expect(page.locator('#dlg .rcp.yes').first()).toContainText('Erdbeeren');
  expect(errors).toEqual([]);
});

test('Ziele im Cozy-Modus: ein Kapitel je Jahreszeit, Fleißig erst ab 40 Arbeiten', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await expect(page.locator('#secPlant h3', { hasText: 'Ziele: Sommer' })).toBeVisible();
  await page.evaluate(() => { for (let d = 150; d < 162; d++) { window.__st.day = d; window.__api.cmd('act', 'water', 'I'); } });
  expect(await page.evaluate(() => Object.keys(window.__st.goals))).not.toContain('fleiss');
  expect(errors).toEqual([]);
});

test('Während du weg warst: Zeit läuft im Cozy-Modus höchstens eine Woche, die Nachbarin erntet', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 170 });
  await page.evaluate(() => { window.__st.speed = 1; });
  const d0 = await page.evaluate(() => { window.__st.speed = 1; window.__api.save(); return Math.floor(window.__st.day); });
  // als wäre man drei Stunden weg gewesen
  await page.evaluate(() => { const k = 'wachstum-prototyp-v1', sv = JSON.parse(localStorage.getItem(k)); sv.speed = 1; sv.t -= 3 * 3600 * 1000; localStorage.setItem(k, JSON.stringify(sv)); window.__api.reset = () => {}; });
  await page.evaluate(() => { window.onbeforeunload = null; });
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__api && window.__st);
  await page.evaluate(() => { window.__st.speed = 0; });
  const d1 = await page.evaluate(() => Math.floor(window.__st.day));
  expect(d1 - d0).toBeLessThanOrEqual(8);
  // die Nachbarin erntet, was sonst verdorben wäre; die Rechnung bleibt
  const r = await page.evaluate(() => { const h = window.__api.simHash(), n = window.__st.pick.length; const got = window.__api.nbPick(150, 230); return { h, h2: window.__api.simHash(), got, nb: window.__st.pick.slice(n).every((p) => p.nb === 1) }; });
  expect(Object.keys(r.got).length).toBeGreaterThan(0);
  expect(r.nb).toBeTruthy(); expect(r.h2).toBe(r.h);
  expect(errors).toEqual([]);
});
