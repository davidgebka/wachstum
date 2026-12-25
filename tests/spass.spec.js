// Cozy: leichter Einstieg und mehr Spielspaß, ohne die Rechnung zu ändern
const { test, expect } = require('@playwright/test');
const { open, reiter, amZiel, tempo } = require('./helpers');

const cozy = async (page, pre) => {
  await page.evaluate((pre) => { if (pre) Object.assign(window.__st, pre); window.__api.uiMode('cozy'); }, pre || null);
  await page.waitForTimeout(150);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
};
const startCozy = async (page, how) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=' + how + ']');
  await page.waitForTimeout(300);
  return errors;
};

// B4: Der alte Vier-Schritte-Einstieg ist im Tutorial aufgegangen; „Garten übernehmen“ und „Selbst anlegen“ sind zwei Startpunkte desselben Tutorials.
test('Garten übernehmen: bepflanzt im Mai, Tutorial mit angepasstem ersten Schritt, am Anfang höchstens zwei Aufgaben', async ({ page }) => {
  const errors = await startCozy(page, 'take');
  expect(await page.locator('.czCards .czCard .czGo').count()).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => [Math.floor(window.__st.day), window.__st.tut.i, window.__st.tut.v || null])).toEqual([141, 0, null]);
  await expect(page.locator('#coach')).toContainText('Tutorial · 1 von 8');
  await expect(page.locator('#coach')).toContainText('Ein Feld bepflanzen');
  // Etappe X (X1): Abräumen allein genügt nicht mehr, es muss wirklich etwas in die Erde
  await reiter(page, 'garten');
  await page.locator('.czBed').first().click();
  await page.locator('.czCell').first().click();
  await page.click('[data-act=czClear]');
  await page.click('[data-act=czPick]');
  // zuerst stehen die Tüten, die heute gesät werden können, und auf eine davon zeigt das Tutorial
  await expect(page.locator('.pk').first()).not.toHaveAttribute('data-ab', '1');
  await expect(page.locator('.pk.kennZeig')).toHaveCount(1); await expect(page.locator('.pk.kennZeig')).not.toHaveAttribute('data-ab', '1');
  // eine Vormerkung sagt, dass sie eine ist, und zählt nicht
  await page.click('[data-act=czAll]'); await expect(page.locator('.pk[data-ab]').first()).toContainText('vormerken, ab');
  await page.locator('.pk[data-ab]').first().click();
  await expect(page.locator('#toast')).toContainText('ist vorgemerkt');
  await page.waitForTimeout(1200); expect(await page.evaluate(() => window.__st.tut.i)).toBe(0);
  await page.click('[data-act=czPick]'); await page.locator('.pk.kennZeig').click();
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
  await page.click('[data-act=czPick]');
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
  await page.waitForTimeout(200);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.czCard p')].map((p) => p.firstChild.textContent));
  lines.forEach((l) => expect(l.length).toBeLessThan(60));
  expect(errors).toEqual([]);
});

test('Gießkanne auf ein Beet ziehen wirkt wie Gießen in der Planung', async ({ browser }) => {
  const res = [];
  for (const mode of ['cozy', 'plan']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
    const errors = await open(page);
    if (mode === 'cozy') {
      await cozy(page, { day: 180 });
      await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(700);
      await page.evaluate(() => window.__api.objOpen('tonne')); await page.click('#objMenu [data-o=water]');
      const to = await page.evaluate(() => window.__api.bedXY(0)); await page.mouse.click(to.x, to.y);
      await page.waitForTimeout(200);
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
  await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(700);
  await page.evaluate(() => window.__api.objOpen('heap')); await page.click('#objMenu [data-o=comp]');
  await expect(page.locator('#placeBar')).toBeVisible();
  const to = await page.evaluate(() => window.__api.bedXY(2));
  await page.mouse.click(to.x, to.y);
  await page.waitForTimeout(200);
  expect(JSON.parse(await page.evaluate(() => window.__api.modelData())).acts.some((a) => a.t === 'comp' && a.b === 'III')).toBeTruthy();
  await expect(page.locator('#placeBar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Reife Pflanze antippen: Früchte fliegen in den Korb, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 200 });
  await page.evaluate(() => window.__api.focusBed(0)); await page.waitForTimeout(800);
  const k = await page.evaluate(() => { const c = window.__st.bed; for (let k = 0; k < 400; k++) { try { if (window.__api.mood(k) === 'ripe') return k; } catch (e) { return -1; } } return -1; });
  expect(k).toBeGreaterThanOrEqual(0);
  const before = await page.evaluate(() => ({ hash: window.__api.simHash(), n: window.__st.pick.length }));
  await page.evaluate((k) => window.__api.focusBed(window.__api.tx((o) => o.cells[k].b.n), k), k); await page.waitForTimeout(800);
  const xy = await page.evaluate((k) => window.__api.cellXY(k), k);
  await page.mouse.click(xy.x, xy.y);
  await page.waitForTimeout(150);
  expect(await page.locator('.fly').count()).toBeGreaterThan(0);
  const after = await page.evaluate(() => ({ hash: window.__api.simHash(), n: window.__st.pick.length, kg: document.querySelector('#czKorbN').textContent }));
  expect(after.n).toBeGreaterThan(before.n);
  expect(after.hash).toBe(before.hash);
  expect(after.kg).not.toBe('0,0 kg');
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
  await page.waitForTimeout(5200); // gespeichert wird alle fünf Sekunden
  const d0 = await page.evaluate(() => { window.__st.speed = 1; return Math.floor(window.__st.day); });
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

test('Große Werkzeuge holt die Figur aus dem Schuppen, Kleinzeug trägt sie am Gürtel', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 150 });
  await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(700);
  const h0 = await page.evaluate(() => window.__api.simHash());
  // Kompost braucht den Spaten: erst zum Schuppen
  await page.evaluate(() => window.__api.cmd('act', 'comp', 'III'));
  await page.evaluate(() => window.__api.objOpen('heap')); await page.click('#objMenu [data-o=comp]');
  // erst tippen, wenn die Kamera steht: unterwegs läge das Beet beim Klick schon woanders
  const to = await page.evaluate(async () => { const bild = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 60))); let a, b = window.__api.bedXY(0), n = 0; while (n < 4) { a = b; await bild(); b = window.__api.bedXY(0); n = Math.hypot(a.x - b.x, a.y - b.y) < 0.5 ? n + 1 : 0; } return b; });
  await page.mouse.click(to.x, to.y);
  const shed = await page.evaluate(() => window.__api.tx((o) => ({ x: o.GARD.shed.x - 0.18 * o.SHED.w, z: o.GARD.shed.z + o.SHED.d / 2 + 0.6 })));
  const end = await page.evaluate(() => window.__fig().end);
  expect(Math.hypot(end[0] - shed.x, end[1] - shed.z)).toBeLessThan(0.4);
  expect(await page.evaluate(() => window.__api.carry())).toBeNull();
  await amZiel(page, () => window.__api.carry() === 'spaten');
  // die Rechnung kennt den Gang nicht: Wirkung kam vorher über denselben Befehl
  const data = JSON.parse(await page.evaluate(() => window.__api.modelData()));
  expect(data.acts.filter((a) => a.t === 'comp').map((a) => a.b).sort()).toEqual(['I', 'III']);
  expect(await page.evaluate(() => window.__api.simHash())).not.toBe(h0);
  // nach der Arbeit kommt der Spaten zurück in den Schuppen
  await amZiel(page, () => window.__api.carry() === null);
  // Schere und Korb brauchen keinen Gang: Ausgeizen geht direkt ans Beet
  expect(await page.evaluate(() => window.__api.chrDraw.BIGT.cut)).toBeUndefined();
  expect(errors).toEqual([]);
});
