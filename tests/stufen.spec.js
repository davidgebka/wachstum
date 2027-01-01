// Gärtner-Stufen (12d-stufen.js): Neues kommt mit geschafften Zielen dazu, nie mehr als hier vorgesehen, und niemand bleibt stecken
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const profil = (p) => ({ 'wachstum-profil': JSON.stringify(Object.assign({ v: 1, reg: 'sued', st: {} }, p)) });
const stand = () => window.__E('({ s: gstufe(), an: stufenAn(), zu: Object.keys(NEUES).filter((k) => !darf(k)), bauen: bauenItems().flatMap((x) => x[1].map((q) => q[0])) })');

test('Stufen: in jeder Region reichen die sichtbaren Ziele immer bis zur nächsten Stufe, und jede bringt etwas Neues', async () => {
  for (const reg of REGIONEN) {
    const r = await rechner({ speicher: profil({ reg, stufen: true }) }).evaluate(() => [0, 1, 2, 3].map((s) => window.__E('(st.stuf.s = ' + s + ', { ziele: GOALS.filter((g) => zielDa(g[0]) && !["jahr2", "jahr4", "besser"].includes(g[0])).length, soll: GAB[' + (s + 1) + '], neu: neuesVon(' + (s + 1) + ').length })')));
    r.forEach((x, s) => expect(x.ziele, reg + ', Stufe ' + s).toBeGreaterThanOrEqual(x.soll));
    r.slice(0, 3).forEach((x, s) => expect(x.neu, reg + ', Neues ab Stufe ' + (s + 1)).toBeGreaterThan(0));
  }
});

test('Stufen: jeder neue Garten beginnt von vorn, Ziele aus anderen Gärten zählen nicht, das zweite Jahr hebt sie auch; „Planen“ bleibt, wer es kennt', async () => {
  const R = rechner({ speicher: profil({ stufen: true, gs: 1, erf: { jp: ['plan', 'ernte1', 'korb', 'katze', 'rezept1'] } }) }), a = await R.evaluate(stand);
  expect(a.s).toBe(0); expect(a.zu).toEqual(expect.arrayContaining(['planen', 'teich', 'nutz', 'robo'])); expect(a.bauen).toContain('Neues Beet anlegen'); expect(a.bauen).not.toContain('Teich anlegen');
  const b = await R.evaluate(() => { ['plan', 'korb'].forEach((id) => window.__E('goal("' + id + '")')); const s = window.__E('gstufe()'); ['katze', 'rezept1'].forEach((id) => window.__E('goal("' + id + '")')); return [s, window.__E('gstufe()'), window.__E('stufZiele()')]; });
  expect(b).toEqual([0, 1, 4]);
  const c = await R.evaluate(() => { window.__E('st.year = gartenJahr() + st.year'); return window.__E('[gstufe(), darf("planen"), landOffen()]'); });
  expect(c).toEqual([2, true, false]);
  const d = await rechner({ speicher: profil({ stufen: true, gs: 3 }) }).evaluate(stand); expect(d.s).toBe(0); expect(d.zu).not.toContain('planen'); expect(d.zu).toContain('teich');
});

test('Stufen: Gärten von früher behalten alles, auch mit Stufen; „Alles freischalten“ gilt auch im nächsten Garten; Island behält Glashaus, Strom und Helfer', async () => {
  const alt = (p) => { const R = rechner({ stufen: true, speicher: profil(p) }); R.jetzt(() => window.__E('save()')); return R.neuLaden((g, q) => { delete g.st.stuf; Object.assign(q, { stufen: !!p.stufen, allesFrei: false, gs: p.gs || 0 }); }); };
  const a = await alt({}).evaluate(stand); expect(a.an).toBe(false); expect(a.zu).toEqual([]);
  const b = await alt({ stufen: true, gs: 3 }).evaluate(stand); expect(b.an).toBe(true); expect(b.s).toBe(3); expect(b.zu).not.toContain('teich');
  expect(await alt({ stufen: true, gs: 3 }).evaluate(() => window.__E('[fundAn(), dekoFree(dekoVar("topfgruppe"))]'))).toEqual([false, true]);
  const frei = await rechner({ stufen: true, speicher: profil({ allesFrei: true }) }).evaluate(stand); expect(frei.an).toBe(false); expect(frei.zu).toEqual([]);
  const is = await rechner({ speicher: profil({ reg: 'is', stufen: true }) }).evaluate(stand); expect(is.zu).not.toEqual(expect.arrayContaining(['robo'])); expect(is.zu).not.toContain('halt'); expect(is.bauen).toContain('Hydroponik');
});

// Fundstücke (12e-funde.js, E47)
for (const reg of REGIONEN) test('Fundstücke ' + reg + ': etwa eins je Woche, nie doppelt, am Ende ist alles da; sitzen geht von Anfang an', async () => {
  const r = rechner({ region: reg, startgarten: true, stufen: true }).jetzt(() => window.__E(`(() => {
    const katalog = () => bauenItems().find((x) => x[0] === 'Möbel & Deko')[1].filter((q) => !q[3]).map((q) => q[0]);
    const alle = fundAlle(), vorher = katalog().length, sitz = Object.keys(DEKO_KAT).some((k) => FUNDGRUND.includes(k) && gabEs('deko:' + k) && dekoFree(dekoVar(k))), L = [], T = [];
    st.speed = 0.05; st.tut = null;
    for (let i = 0; i < 700 && fundRest().length; i++) { st.day += 1; if (st.day > 365) { st.day = 1; st.year++; } const n = fundRest().length; fundTag(); if (i % 2) { fundBei('harvest'); if (fundBald) { fundBald = null; fundGib('harvest'); } } if (fundRest().length < n) { T.push(tagNr(st.year, st.day)); L.push(n - fundRest().length); } }
    return { alle: alle.length, vorher, nachher: katalog().length, sitz, rest: fundRest().length, einzeln: L.every((n) => n === 1), abstand: T.slice(1).map((t, i) => t - T[i]), zuletzt: fundGib('harvest'), farbe: alle.filter((id) => id.startsWith('farbe:')).every((id) => farbeOk(TOPF[id.slice(6)])) }; })()`));
  expect(r.sitz).toBe(true); expect(r.alle).toBeGreaterThanOrEqual(10); expect(r.rest).toBe(0); expect(r.einzeln).toBe(true); expect(r.zuletzt).toBe(null); expect(r.farbe).toBe(true);
  expect(r.nachher).toBeGreaterThan(r.vorher); expect(Math.min(...r.abstand)).toBeGreaterThanOrEqual(4); expect(Math.max(...r.abstand)).toBeLessThanOrEqual(13);
});

test('Fundstücke: gelten auch im nächsten Garten, überstehen das Laden und kommen ohne Arbeit nach drei Tagen von selbst', async () => {
  const R = rechner({ region: 'sued', startgarten: true, stufen: true });
  const a = R.jetzt(() => window.__E("(() => { st.tut = null; st.speed = 0.05; const t = tagNr(st.year, today()); st.stuf.n = t - 2; fundTag(); const warte = fundRest().length === fundAlle().length; st.stuf.n = t - 3; fundTag(); PROFILE.unlocks.items['deko:topfgruppe'] = [st.year, 100]; save(); return [warte, fundAlle().length - fundRest().length >= 1, dekoFree(dekoVar('topfgruppe')), dekoFree(dekoVar('holzstapel')) === fundHat('deko:holzstapel')]; })()"));
  expect(a).toEqual([true, true, true, true]);
  const da = () => window.__E("[fundAn(), dekoFree(dekoVar('topfgruppe')), st.stuf.n != null]");
  expect(R.neuLaden().jetzt(da)).toEqual([true, true, true]);
  const jp = R.neuLaden((g, q) => { q.reg = 'jp'; }).jetzt(() => window.__E("[REGK, fundAn(), dekoFree(dekoVar('topfgruppe')), dekoFree(dekoVar('steinpagode'))]"));
  expect(jp).toEqual(['jp', true, true, false]);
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
