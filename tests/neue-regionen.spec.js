// Etappe Y: Hält das Spiel eine Region aus, die es nicht kennt? Vier ausgedachte Regionen (pruefregionen.js) laufen ein Jahr durch.
// Was heute noch nicht geht, steht mit der Nummer seines Pakets in einer Liste, die genau stimmen muss: Eine neue Lücke fällt
// sofort auf, und wer eine schließt, streicht sie hier.
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, PRUEF, einbauen } = require('./pruefregionen');

for (const region of PRUEF) test('Prüfregion ' + region + ': ein Jahr, alle Fenster, Jahreswechsel, Neuladen', async () => {
  const p = rechner({ region });
  const r = await p.evaluate(() => window.__api.tx((o) => {
    const s = window.__st, out = [];
    for (let d = 1; d <= 366; d += 5) { s.day = d; try { window.__api.urgent(); o.refresh(true); } catch (e) { out.push('Tag ' + d + ': ' + e.message); break; } }
    for (const f of ['landDialog', 'waldDialog', 'nutzDialog', 'gastDialog', 'kompostDialog', 'tankDialog', 'zonenDialog', 'haltDialog', 'naturBuch']) try { o[f](); } catch (e) { out.push(f + ': ' + e.message); }
    return { k: window.__api.region().k, out, kg: Object.values(o.ernte()).every((v) => Number.isFinite(v) && v >= 0), y: s.year };
  }));
  expect(r).toMatchObject({ k: region, out: [], kg: true });
  await p.evaluate(() => { window.__api.newYear(true); window.__api.save(); });
  const lies = () => window.__api.tx((o) => [window.__api.region().k, window.__st.year, o.GARD.beds.map((b) => [b.id, b.x, b.z]), o.GARD.trees.length]), vor = await p.evaluate(lies);
  expect(vor[1]).toBe(r.y + 1); expect(await p.neuLaden(() => {}).evaluate(lies)).toEqual(vor);
});

test('Prüfregionen im Browser: Garten, Haus und Figur werden ohne Fehler gezeichnet', async ({ browser }) => {
  const html = einbauen(fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8'));
  for (const region of PRUEF) { // eigener Speicher je Region: beim Verlassen schreibt das Spiel sein Profil
    const c = await browser.newContext({ serviceWorkers: 'block' }), page = await c.newPage();
    await page.route(/index\.html/, (r) => r.fulfill({ contentType: 'text/html', body: html }));
    await page.addInitScript((k) => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: k, st: {} })), region);
    const err = await open(page, { startgarten: true, path: process.env.PW_PORT ? `http://localhost:${process.env.PW_PORT}/index.html` : 'http://localhost:4173/index.html' });
    const r = await page.evaluate(() => [200, 15].map((d) => { window.__st.day = d; window.__api.tx((o) => o.refresh(true)); return window.__api.renderInfo(); }));
    expect(await page.evaluate(() => window.__api.region().k)).toBe(region);
    r.forEach((q) => expect(JSON.stringify(q), region).toMatch(/[1-9]\d{2,}/)); expect(err, region).toEqual([]);
    await c.close();
  }
});

test('Neues an einer Stelle: Kultur mit fremdem Buchstaben, Baum, Hecke, Vogel und Möbel (Y6)', async () => {
  const p = rechner({ region: 'prtropen' });
  const stand = () => window.__api.tx((o) => { const s = window.__st; s.day = 280; o.neuRechnen(); const G = o.GARD; return { ä: o.ernte()['ä'] || 0, zeile: o.BEDS[0].cells.map((c) => c.ch).join(''), baum: G.trees.map((t) => t.art).includes('pruefbaum'), hecke: G.hedges.map((h) => h.k), deko: G.deko.map((d) => d.k || d.art) }; });
  const vor = await p.evaluate(() => window.__api.tx((o) => { const G = JSON.parse(JSON.stringify(o.GARD)); const B = G.beds[0]; delete B.cells; delete B.nx; delete B.nz; B.rows = ['ääää', 'ääää']; G.trees = [Object.assign({}, G.trees[0], { art: 'pruefbaum', v: undefined, ul: undefined })]; G.hedges = [{ s: 'N', k: 'pruefhecke' }]; o.gardSet(G); o.buildGrid(); o.neuRechnen(); window.__api.urgent(); o.naturBuch(); window.__api.save(); return 'ääääääää'; }));
  const a = await p.evaluate(stand), b = await p.neuLaden(() => {}).evaluate(stand);
  expect(a).toMatchObject({ zeile: vor, baum: true, hecke: ['pruefhecke'] }); expect(a.ä).toBeGreaterThan(0.5); expect(b).toEqual(a);
  expect(await p.evaluate(() => window.__E("[nmK('ä'), COL['ä'], KULTKEY.test('ä'), !!CROP['ä'], CANDS.includes('ä'), ORDALL.includes('ä'), BIRDX.pruefvogel.n, DEKO_KAT.pruefbank.n, GETC.voegel.pruefvogel.body]"))).toEqual(['Prüfknolle', expect.stringMatching(/^#[0-9a-f]{6}$/), true, true, true, true, 'Prüfvogel', 'Prüfbank', expect.stringMatching(/^#[0-9a-f]{6}$/)]);
});

test('Bekannte Lücken: Klima und Jahreslauf (Y2)', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => { window.__st.day = 366; o.neuRechnen(); const e = o.ernte(), P = o.cells.flatMap((c) => c.plan).filter((q) => q.k === 'T'); return { T: e.T || 0, Ol: e.Ol || 0, reif: P.length ? P[0].m : 0 }; }));
  const [polar, sued] = await Promise.all(['prpolar', 'prsued'].map(lies)), da = [];
  if (polar.T > 0.5) da.push('Polarkreis: Tomaten reifen im Freien');
  if (polar.Ol > 0.5) da.push('Polarkreis: Oliven reifen');
  if (sued.T > 0.5 && sued.reif > 120 && sued.reif < 305) da.push('Südhalbkugel: Tomaten reifen im Winter');
  expect(da).toEqual(['Polarkreis: Tomaten reifen im Freien', 'Polarkreis: Oliven reifen', 'Südhalbkugel: Tomaten reifen im Winter']);
});

test('Bekannte Lücken: was heute nicht fehlen darf (Y5)', async () => {
  const da = [];
  for (const f of ['cats: []', 'komposte: []', 'tanks: []', 'haltbar: undefined', 'trees: []', 'hedges: []', 'pets: { arten: [], start: [], def: {}, names: {} }']) try {
    await rechner({ region: 'prleer', felder: { prleer: f } }).evaluate(() => window.__api.tx((o) => { window.__st.day = 200; o.neuRechnen(); o.refresh(true); o.haltDialog(); }));
  } catch (e) { da.push(f); }
  expect(da).toEqual(['cats: []', 'komposte: []', 'tanks: []', 'haltbar: undefined']);
});

test('Bekannte Lücken: Dateien, die eine Region beim Namen kennen (Y3, Y4)', () => {
  const JS = path.join(__dirname, '..', 'prototype', 'src', 'js'), K = REGIONEN.filter((k) => k !== 'sued').join('|');
  const re = new RegExp(`(?:^|[\\s{(,])(?:${K}): |'(?:${K})'|jpHof\\(|ligTerrace\\(`);
  const da = fs.readdirSync(JS).filter((f) => f.endsWith('.js') && !f.startsWith('15-region-') && fs.readFileSync(path.join(JS, f), 'utf8').split('\n').some((z) => !/ lat: .* reg: '/.test(z) && re.test(z.replace(/(^|\s)\/\/.*$/, ''))));
  expect(da).toEqual([
    '00g-stil-licht.js', '00n1-puppe-teile.js', '12c-frei.js', '28n3-enten.js', '29-gelaende.js', '29b-land.js', '29c-wuerfeln.js', '30-garten.js', '50-zustand.js', '60c-einfassung.js', '64-figur.js', '67b-wildschwein.js',
    '84-gartenbau.js', '84c-platz.js', '85c-vogelscheuche.js', '85m-deko.js',
    '85n-weltkarte.js', // darf bleiben: die Karte kennt alle Regionen, auch die geplanten
    '85q-wuerfeln.js', '91b-rast.js', '91c-vorhaben.js', '92-klang.js', '93-wiese.js'
  ]);
});
