// Regionen-Umbau (docs/10-regionen-umbau.md, R0): Vergleichsstand für Süddeutschland.
// Wetter je Monat, Reife, Erträge, Wasser, Obst und Vogelgäste für vier Standorte und drei Jahre.
// Jeder Umbauschritt muss diesen Stand halten. Neu schreiben (nur mit Begründung im Commit):
//   VERGLEICH_NEU=1 npx playwright test regionen.spec.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

const DATEI = path.join(__dirname, 'vergleich-sued.json');

const stand = (page) => page.evaluate(() => window.__api.vergleich());

test('Süddeutschland bleibt wie im Vergleichsstand', async ({ page }) => {
  const errors = await open(page);
  const jetzt = await stand(page);
  if (process.env.VERGLEICH_NEU || !fs.existsSync(DATEI)) { fs.writeFileSync(DATEI, JSON.stringify(jetzt, null, 0).replace(/\},"/g, '},\n"') + '\n'); test.info().annotations.push({ type: 'hinweis', description: 'Vergleichsstand neu geschrieben' }); }
  const alt = JSON.parse(fs.readFileSync(DATEI, 'utf8'));
  for (const k of Object.keys(alt)) expect(jetzt[k], k).toEqual(alt[k]);
  expect(errors).toEqual([]);
});

// R1: Profil (Figur, Einstellungen, aktive Region) getrennt vom Garten
test('Profil: alter Spielstand bleibt, Figur und Einstellungen kommen ins Profil', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.chr = Object.assign({}, window.__st.chr, { name: 'Rosi' }); window.__st.sound = true; window.__api.save(); });
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')));
  expect(p.reg).toBe('sued');
  expect(p.st.chr.name).toBe('Rosi');
  expect(p.st.sound).toBe(true);
  // der Garten steht weiter unter dem alten Schlüssel, mit allen Feldern
  const g = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')));
  expect(g.st.chr.name).toBe('Rosi');
  expect(g.gard.beds.length).toBeGreaterThan(0);
  // das Profil gilt vor dem Garten: Name im Garten ändern, neu laden, Name aus dem Profil
  await page.evaluate(() => { const g = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); g.st.chr.name = 'Alt'; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(g)); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => window.__st.chr.name)).toBe('Rosi');
  expect(errors).toEqual([]);
});

test('Profil: ohne Profil lädt ein alter Spielstand wie bisher und legt das Profil an', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('alt')) return; sessionStorage.setItem('alt', '1');
    localStorage.removeItem('wachstum-profil');
  });
  const errors = await open(page);
  await page.evaluate(() => { window.__st.chr = Object.assign({}, window.__st.chr, { name: 'Ida' }); window.__api.save(); localStorage.removeItem('wachstum-profil'); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => window.__st.chr.name)).toBe('Ida');
  await page.evaluate(() => window.__api.save());
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.chr.name)).toBe('Ida');
  expect(errors).toEqual([]);
});

// R2: Region aus dem Profil, Standorte gehören zu einer Region
test('Region: aktiv aus dem Profil, unbekannte Region fällt auf Süddeutschland zurück', async ({ page }) => {
  await page.addInitScript(() => { if (sessionStorage.getItem('r')) return; sessionStorage.setItem('r', '1'); localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'xx', st: {} })); });
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.region());
  expect(r.k).toBe('sued');
  expect(r.locs).toEqual(['ulm', 'hamburg', 'berlin', 'koeln', 'freiburg', 'muenchen', 'leipzig', 'wien', 'zuerich']);
  expect(await page.evaluate(() => window.__api.switchRegion('xx'))).toBe(false);
  expect(await page.evaluate(() => window.__api.switchRegion('sued'))).toBe(false);
  // gespeichert wird unter Süddeutschland, im alten Schlüssel
  await page.evaluate(() => window.__api.save());
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).reg)).toBe('sued');
  expect(await page.evaluate(() => !!localStorage.getItem('wachstum-prototyp-v1'))).toBe(true);
  expect(errors).toEqual([]);
});

// R3: Klima aus Monatswerten
const KL = JSON.parse(fs.readFileSync(path.join(__dirname, 'klima-mittel.json'), 'utf8'));
test('Klima: Monatswerte kommen im Beispielwetter wieder heraus', async ({ page }) => {
  const errors = await open(page);
  for (const loc of ['ulm', 'genua', 'tokio', 'kanazawa']) {
    const r = await page.evaluate(([l]) => window.__api.klima(l, 20, l === 'ulm'), [loc]), C = KL[loc];
    const sum = (a) => a.reduce((s, v) => s + v, 0);
    const prY = sum(r.mon.map((m) => m.pr)), prC = sum(C.pr);
    expect(prY, loc + ' Jahresregen').toBeGreaterThan(prC * 0.85); expect(prY).toBeLessThan(prC * 1.15);
    r.mon.forEach((m, i) => {
      expect(Math.abs(m.tx - C.tx[i]), loc + ' Höchstwert Monat ' + (i + 1)).toBeLessThan(1.3);
      expect(Math.abs(m.tn - C.tn[i]), loc + ' Tiefstwert Monat ' + (i + 1)).toBeLessThan(1.6);
      expect(Math.abs(m.et - C.et[i]), loc + ' ET0 Monat ' + (i + 1)).toBeLessThan(0.35);
    });
  }
  expect(errors).toEqual([]);
});

test('Klima: Ligurien hat trockene Sommer, Japan Pflaumenregen und Taifune', async ({ page }) => {
  const errors = await open(page);
  const g = await page.evaluate(() => window.__api.klima('genua', 20)), t = await page.evaluate(() => window.__api.klima('tokio', 20));
  expect(g.mon[6].pr).toBeLessThan(g.mon[9].pr / 3); // Juli viel trockener als Oktober
  expect(g.mon[0].tn).toBeGreaterThan(2); // milder Winter
  expect(t.mon[5].pr).toBeGreaterThan(t.mon[4].pr); // Juni nasser als Mai
  expect(t.mon[7].tx).toBeGreaterThan(29); // heißer Sommer
  expect(t.storms).toBeGreaterThan(0.4); expect(t.storms).toBeLessThan(3);
  expect(g.storms).toBe(0);
  expect(errors).toEqual([]);
});

test('Klima: Ulm aus Monatswerten bringt Erträge in denselben Spannen wie die Kurve', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => { window.__api.ulmMonat(true); const o = [2026, 2027, 2028].map((y) => window.__api.yieldAt('ulm', y)); window.__api.ulmMonat(false); return o; });
  for (const h of r) {
    expect(h.T, 'Tomate').toBeGreaterThan(3); expect(h.T).toBeLessThan(13);
    expect(h.P, 'Kartoffel').toBeGreaterThan(3); expect(h.P).toBeLessThan(9);
    expect(h.Q, 'Kürbis').toBeGreaterThan(0.8); expect(h.Q).toBeLessThan(4);
  }
  // Kürbis im Mittel der drei Jahre wie in modell.spec.js; einzeln etwas Luft, weil ERA5 in Ulm im Sommer
  // rund 1 °C kühler ist als die DWD-Station (2027 kommt mit Monatswerten auf 1,0 kg, mit der Kurve auf 2,0 kg)
  const q = r.reduce((s, h) => s + h.Q, 0) / r.length;
  expect(q, 'Kürbis im Mittel').toBeGreaterThan(1); expect(q).toBeLessThan(4);
  // Genua und Tokio rechnen ohne Fehler und ohne leere Werte
  const n = await page.evaluate(() => ['genua', 'tokio'].map((l) => window.__api.yieldAt(l, 2026)));
  n.forEach((h) => Object.values(h).forEach((v) => expect(Number.isFinite(v)).toBe(true)));
  expect(errors).toEqual([]);
});

// R4a: Hitzestress und Frostgrenze aus dem Klima
test('Hitze: an heißen Tagen in Japan fallen Tomatenblüten ab, Süddeutschland bleibt unberührt', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => { const o = []; for (let y = 2026; y <= 2035; y++) o.push(window.__api.hitze('kyoto', y)); return o; });
  const heiss = r.filter((x) => x.tage > 0);
  expect(heiss.length).toBeGreaterThan(0);
  heiss.forEach((x) => expect(x.mit).toBeLessThanOrEqual(x.ohne));
  expect(heiss.some((x) => x.mit < x.ohne)).toBe(true);
  const u = await page.evaluate(() => window.__api.hitze('ulm', 2026));
  expect(u.mit).toBe(u.ohne);
  expect(errors).toEqual([]);
});

// R5: Jahreszeiten-Kalender statt fester Tage
test('Jahreszeiten: Ulm liefert die alten Zahlen, Genua und Tokio haben früheren Frühling', async ({ page }) => {
  const errors = await open(page);
  const u = await page.evaluate(() => window.__api.jahreszeiten('ulm'));
  // ohne clim ist jeder Name genau die Zahl aus der Tabelle, nichts wandert
  for (const n of Object.keys(u.def)) expect(u.tab[n], n).toBe(u.def[n][0]);
  // einige der alten Zahlen, die vorher fest im Code standen
  const alt = { futterVon: 305, futterBis: 90, brutVon: 105, brutBis: 185, igelVon: 85, igelBis: 305, heckeWildVon: 274, heckeSchnittVon: 176, maehVon: 100, maehBis: 260, winterEnde: 80, fruehlingEnde: 172, sommerEnde: 266, winterBeginn: 340 };
  for (const [n, v] of Object.entries(alt)) expect(u.tab[n], n).toBe(v);
  expect(u.at).toEqual(['win', 'win', 'spr', 'spr', 'sum', 'sum', 'aut', 'aut', 'win']);
  // Ulm mit Monatswerten wandert ebenfalls nicht (Bezug ist KLIMA.ulm selbst)
  const um = await page.evaluate(() => window.__api.jahreszeiten('ulm', true));
  expect(um.tab).toEqual(u.tab);
  // Frühjahrsereignisse sind in Genua und Tokio früher, Herbst und Winter später oder gleich; alles im Bereich 1 bis 366
  for (const l of ['genua', 'tokio']) {
    const t = (await page.evaluate((x) => window.__api.jahreszeiten(x), l)).tab;
    for (const n of Object.keys(t)) { expect(t[n], l + ' ' + n).toBeGreaterThanOrEqual(1); expect(t[n], l + ' ' + n).toBeLessThanOrEqual(366); }
    for (const n of ['brutVon', 'igelVon', 'maehVon', 'winterEnde', 'schneckeVon']) expect(t[n], l + ' ' + n).toBeLessThan(u.tab[n]);
    expect(t.igelBis, l + ' igelBis').toBeGreaterThanOrEqual(u.tab.igelBis);
    // Brauch und Regel bleiben auf den süddeutschen Zahlen
    for (const n of ['futterVon', 'futterBis', 'heckeWildVon', 'winterfestVon']) expect(t[n], l + ' ' + n).toBe(u.tab[n]);
  }
  expect(errors).toEqual([]);
});

// R6 (Teil 1): Rollen statt Arten, Katzen und Wildtiere aus dem Paket, Sturmschaden
test('Rollen: im Paket Süddeutschland sind die Rollen besetzt, Katzen und Igel kommen aus dem Paket', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.rollen());
  expect(r.laus).toBe('meise');
  expect(r.wurm).toBe('amsel');
  expect(r.beere).toEqual(expect.arrayContaining(['amsel', 'star']));
  expect(r.kohl).toBe(false);
  expect(r.nektar).toBe(false);
  expect(r.fauna).toBe('igel');
  expect(r.katzen).toEqual(['mimi', 'luna', 'karlo', 'paula']);
  expect(errors).toEqual([]);
});

test('Sturm: in Tokio kostet ein Sturm Tomaten, Anbinden schützt, in Ulm gibt es keine Sturmtage', async ({ page }) => {
  const errors = await open(page);
  const u = await page.evaluate(() => window.__api.sturmTage('ulm', 2026));
  expect(u).toEqual([]);
  // zehn Jahre in Tokio: Anbinden schadet nie, und in mindestens einem Jahr mit Sturm im Tomatenbeet bleibt mehr Ertrag
  const r = await page.evaluate(() => { const a = window.__api, o = []; for (let y = 2026; y < 2036; y++) if (a.sturmTage('tokio', y).length) o.push([a.sturmErtrag('tokio', y, false).T, a.sturmErtrag('tokio', y, true).T]); return o; });
  expect(r.length).toBeGreaterThan(0);
  r.forEach(([ohne, an]) => expect(ohne).toBeLessThanOrEqual(an + 1e-9));
  expect(r.some(([ohne, an]) => ohne < an * 0.95)).toBe(true);
  // Ulm: nie ein Unterschied durch Anbinden
  const um = await page.evaluate(() => { const a = window.__api; return [a.sturmErtrag('ulm', 2026, false).T, a.sturmErtrag('ulm', 2026, true).T]; });
  expect(um[0]).toBe(um[1]);
  expect(errors).toEqual([]);
});
