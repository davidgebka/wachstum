// Gärtner-Stufen (12d-stufen.js): Neues kommt mit geschafften Zielen dazu, nie mehr als hier vorgesehen, und niemand bleibt stecken
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const profil = (p) => ({ 'wachstum-profil': JSON.stringify(Object.assign({ v: 1, reg: 'sued', st: {} }, p)) });
const stand = () => window.__E('({ s: gstufe(), an: stufenAn(), zu: Object.keys(NEUES).filter((k) => !darf(k)), bauen: bauenItems().flatMap((x) => x[1].map((q) => q[0])) })');

test('Stufen: in jeder Region reichen die sichtbaren Ziele immer bis zur nächsten Stufe, und jede bringt etwas Neues', async () => {
  for (const reg of REGIONEN) {
    const r = await rechner({ speicher: profil({ reg, stufen: true }) }).evaluate(() => [0, 1, 2, 3].map((s) => window.__E('(PROFILE.gs = ' + s + ', { ziele: GOALS.filter((g) => zielDa(g[0]) && !["jahr2", "jahr4", "besser"].includes(g[0])).length, soll: GAB[' + (s + 1) + '], neu: neuesVon(' + (s + 1) + ').length })')));
    r.forEach((x, s) => expect(x.ziele, reg + ', Stufe ' + s).toBeGreaterThanOrEqual(x.soll));
    r.slice(0, 3).forEach((x, s) => expect(x.neu, reg + ', Neues ab Stufe ' + (s + 1)).toBeGreaterThan(0));
  }
});

test('Stufen: Ziele heben die Stufe, andere Gärten zählen mit, ein Neuanfang zählt nichts doppelt, das zweite Jahr hebt sie auch', async () => {
  const R = rechner({ speicher: profil({ stufen: true, erf: { jp: ['plan', 'ernte1'] } }) }), a = await R.evaluate(stand);
  expect(a.s).toBe(0); expect(a.zu).toEqual(expect.arrayContaining(['planen', 'teich', 'nutz', 'robo'])); expect(a.bauen).toContain('Neues Beet anlegen'); expect(a.bauen).not.toContain('Teich anlegen');
  const b = await R.evaluate(() => { ['plan', 'korb'].forEach((id) => window.__E('goal("' + id + '")')); const s = window.__E('gstufe()'); window.__E('st.goals = {}; goal("plan")'); return [s, window.__E('erfN()')]; });
  expect(b).toEqual([1, 4]);
  const c = await R.evaluate(() => { window.__E('st.year = gartenJahr() + st.year'); return window.__E('[gstufe(), darf("planen"), landOffen()]'); });
  expect(c).toEqual([2, true, false]);
});

test('Stufen: alte Spielstände und „Alles gleich freischalten“ sperren nichts; Island behält Glashaus, Strom und Helfer', async () => {
  const alt = await rechner({ speicher: profil({}) }).evaluate(stand); expect(alt.an).toBe(false); expect(alt.zu).toEqual([]);
  const is = await rechner({ speicher: profil({ reg: 'is', stufen: true }) }).evaluate(stand); expect(is.zu).not.toEqual(expect.arrayContaining(['robo'])); expect(is.zu).not.toContain('halt'); expect(is.bauen).toContain('Hydroponik');
});

test('Stufen am Handy: Anfang ohne „Planen“, Aufstieg mit Karte, danach steht das Neue bereit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  const errors = await open(page, { keepTour: true, stufen: true, raffer: 10 });
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]');
  await expect(page.locator('#coach')).toContainText('1 von 5'); await page.evaluate(() => { window.__st.chrAuto = false; }); await page.click('#coachX');
  await page.click('#modeBtn'); await expect(page.locator('.mdB[data-md=plan]')).toBeDisabled(); await expect(page.locator('.mdB[data-md=plan]')).toContainText('Beetkenner'); await page.click('.mdB[data-md=hilf]'); await expect(page.locator('#modeBtn')).toHaveAttribute('aria-label', /Mithilfe/);
  await page.click('#modeBtn'); await page.click('.mdB[data-md=cozy]'); await expect(page.locator('#modeBtn')).toHaveAttribute('aria-label', /Gärtnern/);
  await page.click('#weltBtn'); await expect(page.locator('#dlg .stufZ')).toContainText('Neugierig'); await expect(page.locator('#gdWelt')).toBeHidden(); await page.keyboard.press('Escape');
  await page.evaluate(() => ['plan', 'korb', 'katze', 'rezept1'].forEach((id) => { window.__st.goals[id] = [window.__st.year, 100]; }));
  await expect(page.locator('#zettel')).toContainText('Hobbygärtner', { timeout: 40000 }); await page.click('#zettel [data-einmal=stufe]');
  await expect(page.locator('#dlg [data-neues=umbau]')).toBeVisible(); await expect(page.locator('#dlg [data-neues=welt]')).toHaveCount(0); await page.keyboard.press('Escape');
  // Die Weltkarte kommt am Ende der ersten Saison (Spieletest 7, Punkt 106), nicht mit einer Stufe
  await page.evaluate(() => { const st = window.__st; st.speed = 0; ['ernte', 'pflegen', 'sorten', 'entdecken', 'gestalten', 'klang'].forEach((k) => { st.gloss['x_' + k] = [1, 1]; }); st.day = 300; });
  await expect(page.locator('#zettel')).toContainText('Deine erste Saison', { timeout: 50000 }); await page.click('#zettel [data-einmal=welt]'); await expect(page.locator('#dlg')).toContainText('Weltkarte');
  expect(errors).toEqual([]);
});
