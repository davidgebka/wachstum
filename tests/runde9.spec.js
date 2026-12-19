// Runde 9: Obst im Korb, Frost ehrlich, Reihensäen, Rundgang, Erntezeit, schöne Momente, Wünsche, Fruchtfolge
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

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
const pickedOf = (page, k) => page.evaluate((k) => window.__st.pick.filter((p) => p.k === k).reduce((s, p) => s + p.kg, 0), k);

test('Obst pflücken landet im Korb, die Figur holt die Leiter, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 262 });
  await page.waitForTimeout(300);
  // statt der Merkzettel-Aufgabe „pflücken“ gibt es eine Ernte-Karte für den Baum
  const keys = await page.evaluate(() => [...document.querySelectorAll('[data-act=czDo]')].map((b) => b.dataset.k));
  expect(keys.some((k) => k.startsWith('pickT|'))).toBe(true);
  expect(await page.locator('.czCard p', { hasText: 'pflücken' }).count()).toBe(0);
  const h0 = await page.evaluate(() => window.__api.simHash());
  await page.click('[data-act=czDo][data-k^="pickT|"]');
  await page.waitForTimeout(400);
  const fruit = await page.evaluate(() => window.__st.pick.filter((p) => /^O/.test(p.b)));
  expect(fruit.length).toBeGreaterThan(0);
  expect(fruit[0].kg).toBeGreaterThan(0.1);
  expect(await page.evaluate(() => window.__api.simHash())).toBe(h0);
  // die Leiter kommt aus dem Schuppen
  await page.waitForFunction(() => window.__api.carry() === 'leiter', null, { timeout: 20000 });
  // gleich danach ist der Baum leer gepflückt
  expect(await page.evaluate(() => [...document.querySelectorAll('[data-act=czDo]')].some((b) => b.dataset.k.startsWith('pickT|')))).toBe(false);
  // Obstrezepte zählen das Obst mit
  const rc = await page.evaluate(() => window.__api.rcp());
  expect(rc.some((r) => ['datschi', 'apfelmus', 'kirsch', 'birne'].includes(r))).toBe(true);
  expect(errors).toEqual([]);
});

test('Frost: robuste Saat friert nicht, die Tüte sagt es vorher', async ({ page }) => {
  const errors = await startCozy(page, 'fresh');
  const to = await page.evaluate(() => window.__api.bedXY(0)); await page.mouse.click(to.x, to.y);
  await page.waitForTimeout(600);
  await page.click('[data-act=czPick]');
  // am 21. März ist Frost angesagt: die Tüten sagen, was ihn verträgt
  await expect(page.locator('.pk .pkG', { hasText: 'verträgt Frost' }).first()).toBeVisible();
  await page.click('.pk[data-ch=Z]');
  const k = await page.evaluate(() => window.__st.sel);
  expect(await page.evaluate((k) => window.__api.mood(k), k)).not.toBe('cold');
  expect(errors).toEqual([]);
});

test('Zwei Schnitte am selben Baum stehen unterscheidbar in der Liste', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 322 });
  await page.waitForTimeout(300);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.czCard p')].map((p) => p.firstChild.textContent).filter((t) => /baum:/.test(t)));
  expect(lines.length).toBeGreaterThan(0);
  expect(new Set(lines).size).toBe(lines.length);
  expect(lines.some((t) => /: schneiden$/.test(t))).toBe(false);
  expect(errors).toEqual([]);
});

test('Jahresrückblick nennt, was am meisten geholfen hat', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 140 });
  await page.evaluate(() => { ['I', 'II', 'III'].forEach((b) => window.__api.cmd('act', 'comp', b)); window.__st.day = 160; ['I', 'III'].forEach((b) => window.__api.cmd('act', 'water', b)); });
  const y = await page.evaluate(() => window.__st.year);
  const h0 = await page.evaluate(() => window.__api.simHash());
  await page.evaluate(() => window.__api.newYear());
  await page.waitForSelector('#dlg[open]');
  const r = await page.evaluate((y) => window.__st.yrs[y], y);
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

test('Samentüte bleibt in der Hand: ganze Reihe säen wie mit dem Pinsel der Planung', async ({ page }) => {
  const errors = await startCozy(page, 'fresh');
  const to = await page.evaluate(() => window.__api.bedXY(0)); await page.mouse.click(to.x, to.y);
  await page.waitForTimeout(600);
  await page.click('[data-act=czPick]');
  await page.click('.pk[data-ch=Z]');
  await expect(page.locator('#brushBar')).toBeVisible();
  await expect(page.locator('#brushT')).toContainText('Samentüte Zwiebel');
  await page.click('#brushRow');
  const row = await page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS[0], c0 = o.cells[window.__st.sel], long = b.nx >= b.nz; return b.cells.filter((c) => (long ? c.j === c0.j : c.i === c0.i)).map((c) => c.plan.some((p) => p.k === 'Z')); }));
  expect(row.length).toBeGreaterThan(5);
  expect(row.every(Boolean)).toBe(true);
  // nur freie Felder: ein zweiter Klick ändert nichts mehr
  const n0 = await page.evaluate(() => window.__api.tx((o) => o.cells.filter((c) => c.plan.some((p) => p.k === 'Z')).length));
  await page.click('#brushRow');
  expect(await page.evaluate(() => window.__api.tx((o) => o.cells.filter((c) => c.plan.some((p) => p.k === 'Z')).length))).toBe(n0);
  await page.click('#brushOff');
  await expect(page.locator('#brushBar')).toBeHidden();
  expect(await page.evaluate(() => window.__st.goals.pinsel != null)).toBe(true);
  expect(errors).toEqual([]);
});

test('Rundgang erledigt die kleinen Pflichten auf einmal, Entscheidungen bleiben', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 175, chrAuto: 0 });
  await page.waitForTimeout(300);
  await expect(page.locator('.czRund')).toBeVisible();
  const before = await page.evaluate(() => window.__api.rg().length);
  expect(before).toBeGreaterThan(1);
  const a0 = await page.evaluate(() => window.__api.tx((o) => o.TACTS.length));
  const k0 = await page.evaluate(() => window.__st.pick.length);
  await page.click('.czRund');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__api.rg().length)).toBe(0);
  expect(await page.evaluate(() => window.__st.pick.length)).toBeGreaterThan(k0);
  expect(await page.evaluate(() => window.__api.tx((o) => o.TACTS.length))).toBeGreaterThan(a0);
  // Schnitt am Baum ist eine Entscheidung und bleibt stehen
  expect(await page.evaluate(() => window.__api.tx((o) => o.TACTS.filter((e) => e.t === 'cut' && e.y === window.__st.year && e.d === 175).length))).toBe(0);
  await expect(page.locator('#toast')).toContainText('Rundgang', { timeout: 15000 });
  // die Figur zeigt die Stationen nacheinander
  await page.waitForFunction(() => window.__fig().n > 0, null, { timeout: 8000 });
  expect(errors).toEqual([]);
});

test('Erntezeit: dringend beim ersten Reifwerden, danach sammelt sich die Ernte', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 156 });
  await page.waitForTimeout(200);
  // die ersten Erdbeeren: dringend, Vorspulen hielte an
  expect((await page.evaluate(() => window.__api.urgent())).some((t) => /Erdbeere/.test(t))).toBe(true);
  await page.click('[data-act=czDo][data-k^="pick|II|"]');
  // zwei Tage später sind wieder Erdbeeren reif, aber nicht mehr dringend
  await page.evaluate(() => { window.__st.day = 160; });
  await page.waitForTimeout(200);
  expect(await page.locator('[data-act=czDo][data-k^="pick|II|"]').count()).toBe(1);
  expect((await page.evaluate(() => window.__api.urgent())).some((t) => /Erdbeere/.test(t))).toBe(false);
  expect(errors).toEqual([]);
});

test('Schöne Momente: Aufgehen und Blühen kommen als gute Nachricht', async ({ page }) => {
  const errors = await startCozy(page, 'fresh');
  await page.click('#coachX');
  await page.evaluate(() => { window.__st.chrAuto = 0; });
  await page.evaluate(() => window.__api.cmd('plant', window.__api.tx((o) => o.BEDS[2].cells[0].k), 'C', 'now'));
  const d = await page.evaluate(() => Math.floor(window.__st.day));
  const m = await page.evaluate((d) => window.__api.moments(d + 8), d);
  expect(m.join(' ')).toContain('Möhre ist aufgelaufen');
  // Obstbäume blühen
  const bl = await page.evaluate(() => window.__api.tx((o) => Math.round(o.TSIM[o.GARD.trees[0].id].bloom)));
  expect((await page.evaluate((d) => window.__api.moments(d), bl)).join(' ')).toContain('blüht');
  // beim Vorspulen werden sie gesammelt und danach erzählt
  await page.evaluate((d) => { window.__st.day = d + 3; }, d);
  await page.waitForTimeout(200);
  await page.click('.tempo [data-skip="1"]', { modifiers: ['Shift'] });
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
  const w = await page.evaluate(() => window.__st.wish);
  expect(w.k).toEqual(['T', 'C', 'Q']);
  await expect(page.locator('.czWishL')).toContainText('Tomate');
  // Tomaten ernten: Wunsch erfüllt
  await page.evaluate(() => { window.__st.day = 215; });
  await page.waitForTimeout(300);
  await page.click('[data-act=czDo][data-k^="pick|I|"]');
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.__st.wish.got)).toContain('T');
  expect(await page.evaluate(() => window.__st.goals.wunsch != null)).toBe(true);
  expect(errors).toEqual([]);
});

test('Fruchtfolge: die Tüte schlägt ein Beet vor, in dem die Familie zuletzt nicht stand', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 140 });
  await page.evaluate(() => window.__api.newYear());
  await page.waitForSelector('#dlg[open]'); await page.click('#dlg [data-x=close]');
  // ein Feld, auf dem letztes Jahr Tomaten standen, frei machen
  const k = await page.evaluate(() => window.__api.tx((o) => o.cells.find((c) => window.__api.rot(c.k, 'T') && c.b.n === 0).k));
  await page.evaluate((k) => { window.__st.day = 135; window.__api.tx((o) => { o.cells[k].plan = []; }); window.__api.sim(); }, k);
  await page.evaluate((k) => window.__api.focus(0, k), k);
  await page.waitForTimeout(500);
  await page.click('[data-act=czPick]');
  await page.click('[data-act=czAll]').catch(() => {});
  const alt = page.locator('.czAlt');
  await expect(alt).toBeVisible();
  await expect(alt).toContainText('lieber in Beet');
  const b = await alt.getAttribute('data-b'), ak = await alt.getAttribute('data-k'), ch = await alt.getAttribute('data-ch');
  expect(await page.evaluate(([ak, ch]) => window.__api.rot(+ak, ch), [ak, ch])).toBe('');
  await alt.click();
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => [window.__st.bed, window.__st.sel])).toEqual([+b, +ak]);
  // die gewünschte Tüte steht jetzt vorn
  expect(await page.locator('.pk').first().getAttribute('data-ch')).toBe(ch);
  expect(errors).toEqual([]);
});

test('Handy: die Anleitung liegt über den Beet-Schildern, die Figur schweigt währenddessen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await startCozy(page, 'take');
  await page.waitForTimeout(600);
  const z = await page.evaluate(() => getComputedStyle(document.querySelector('.top')).zIndex);
  expect(+z).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.querySelector('#bubble').hidden)).toBe(true);
  const r = await page.locator('#coach').boundingBox();
  expect(r.x + r.width).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
});
