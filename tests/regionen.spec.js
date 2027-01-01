// Regionen-Umbau (docs/regionen/REGELWERK.md, R0): Vergleichsstand für Süddeutschland.
// Wetter je Monat, Reife, Erträge, Wasser, Obst und Vogelgäste für vier Standorte und drei Jahre.
// Jeder Umbauschritt muss diesen Stand halten. Neu schreiben (nur mit Begründung im Commit):
//   VERGLEICH_NEU=1 npx playwright test regionen.spec.js
const { test, expect } = require('@playwright/test');
const { open, menue, ruhe, inRegion } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, jeRegion, EIGENE } = require('./pruefregionen');
const { execFileSync } = require('child_process');
const path = require('path');
const schema = require('../tools/region-schema');
const fs = require('fs');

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
test('Profil: alter Spielstand bleibt, Figur und Einstellungen kommen ins Profil', async () => {
  const page = rechner();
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
  expect(await page.neuLaden((g) => { g.st.chr.name = 'Alt'; }).evaluate(() => window.__st.chr.name)).toBe('Rosi');
});

test('Profil: ohne Profil lädt ein alter Spielstand wie bisher und legt das Profil an', async () => {
  const page = rechner();
  await page.evaluate(() => { window.__st.chr = Object.assign({}, window.__st.chr, { name: 'Ida' }); window.__api.save(); });
  const alt = page.neuLaden(() => false); // ohne Profil
  expect(await alt.evaluate(() => window.__st.chr.name)).toBe('Ida');
  await alt.evaluate(() => window.__api.save());
  expect(await alt.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).st.chr.name)).toBe('Ida');
});

// R2: Region aus dem Profil, Standorte gehören zu einer Region
test('Region: aktiv aus dem Profil, unbekannte Region fällt auf Süddeutschland zurück', async () => {
  const page = rechner({ region: 'xx' });
  const r = await page.evaluate(() => window.__api.region());
  expect(r.k).toBe('sued');
  expect(r.locs).toEqual(['ulm', 'hamburg', 'berlin', 'koeln', 'freiburg', 'muenchen', 'leipzig', 'wien', 'zuerich', 'biberach']);
  expect(await page.evaluate(() => window.__api.switchRegion('xx'))).toBe(false);
  expect(await page.evaluate(() => window.__api.switchRegion('sued'))).toBe(false);
  // gespeichert wird unter Süddeutschland, im alten Schlüssel
  await page.evaluate(() => window.__api.save());
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-profil')).reg)).toBe('sued');
  expect(await page.evaluate(() => !!localStorage.getItem('wachstum-prototyp-v1'))).toBe(true);
});

// R3: Klima aus Monatswerten
const KL = JSON.parse(fs.readFileSync(path.join(__dirname, 'klima-mittel.json'), 'utf8'));
test('Klima: Monatswerte kommen im Beispielwetter wieder heraus', async () => {
  const page = rechner();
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
});

test('Klima: Ligurien hat trockene Sommer, Japan Pflaumenregen und Taifune', async () => {
  const page = rechner();
  const g = await page.evaluate(() => window.__api.klima('genua', 20)), t = await page.evaluate(() => window.__api.klima('tokio', 20));
  expect(g.mon[6].pr).toBeLessThan(g.mon[9].pr / 3); // Juli viel trockener als Oktober
  expect(g.mon[0].tn).toBeGreaterThan(2); // milder Winter
  expect(t.mon[5].pr).toBeGreaterThan(t.mon[4].pr); // Juni nasser als Mai
  expect(t.mon[7].tx).toBeGreaterThan(29); // heißer Sommer
  expect(t.storms).toBeGreaterThan(0.4); expect(t.storms).toBeLessThan(3);
  expect(g.storms).toBe(0);
});

test('Klima: Ulm aus Monatswerten bringt Erträge in denselben Spannen wie die Kurve', async () => {
  const page = rechner();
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
});

// R4a: Hitzestress und Frostgrenze aus dem Klima
test('Hitze: an heißen Tagen in Japan fallen Tomatenblüten ab, Süddeutschland bleibt unberührt', async () => {
  const page = rechner();
  const r = await page.evaluate(() => { const o = []; for (let y = 2026; y <= 2035; y++) o.push(window.__api.hitze('kyoto', y)); return o; });
  const heiss = r.filter((x) => x.tage > 0);
  expect(heiss.length).toBeGreaterThan(0);
  heiss.forEach((x) => expect(x.mit).toBeLessThanOrEqual(x.ohne));
  expect(heiss.some((x) => x.mit < x.ohne)).toBe(true);
  const u = await page.evaluate(() => window.__api.hitze('ulm', 2026));
  expect(u.mit).toBe(u.ohne);
});

// R5: Jahreszeiten-Kalender statt fester Tage
test('Jahreszeiten: Ulm liefert die alten Zahlen, Genua und Tokio haben früheren Frühling', async () => {
  const page = rechner();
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
});

// R6 (Teil 1): Rollen statt Arten, Katzen und Wildtiere aus dem Paket, Sturmschaden
test('Rollen: im Paket Süddeutschland sind die Rollen besetzt, Katzen und Igel kommen aus dem Paket', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.rollen());
  expect(r.laus).toBe('meise');
  expect(r.wurm).toBe('amsel');
  expect(r.beere).toEqual(expect.arrayContaining(['amsel', 'star']));
  expect(r.kohl).toBe(false);
  expect(r.nektar).toBe(false);
  expect(r.fauna).toBe('igel');
  expect(r.katzen).toEqual(['willy', 'luna', 'bo', 'nala']);
});

test('Sturm: in Tokio kostet ein Sturm Tomaten, Anbinden schützt, in Ulm gibt es keine Sturmtage', async () => {
  const page = rechner();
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
});

// R6b: Haustiere je Garten (GARD.pets), Tierarten als Daten
// Beim Neuladen speichert die Seite zuerst (pagehide). Den alten Stand legt deshalb ein Init-Skript vor dem Start der neuen Seite ab.
const neuLaden = async (page) => { await page.reload(); await page.waitForFunction(() => window.__api && window.__st); };

test('Haustiere: alter Spielstand mit GARD.dog bringt seinen Hund mit, dog=false wird zur leeren Liste, ohne Angabe lebt der Standardhund da', async () => {
  const basis = rechner(); await basis.evaluate(() => window.__api.save());
  const alt = (dog) => basis.neuLaden((g) => { delete g.gard.pets; if (dog === undefined) delete g.gard.dog; else g.gard.dog = dog; });
  let page;
  page = alt({ n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh' });
  let g = await page.evaluate(() => { const G = window.__api.tx((o) => o.GARD); return { pets: G.pets, dog: G.dog }; });
  // Schwanzform (Version 0.16) ist ein neues Feld des Hundes: ältere Stände bekommen 'rute'
  expect(g.pets).toEqual([{ sp: 'hund', n: 'Bello', fur: 'schwarz', ears: 'steh', tail: 'rute' }]);
  expect(g.dog).toEqual({ n: 'Bello', fur: 'schwarz', ears: 'steh', tail: 'rute' });
  page = alt(false);
  g = await page.evaluate(() => { const G = window.__api.tx((o) => o.GARD); return { pets: G.pets, dog: G.dog, corner: G.dogCorner }; });
  expect(g.pets).toEqual([]); expect(g.dog).toBe(false); expect(g.corner).toBeNull();
  page = alt(undefined);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets))).toEqual([{ sp: 'hund', n: 'Wolle', fur: 'schwarzweiss', ears: 'schlapp', tail: 'rute' }]);
  // gespeichert wird die Liste und weiter der Spiegel GARD.dog für ältere Versionen
  await page.evaluate(() => window.__api.save());
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).gard);
  expect(s.pets.length).toBe(1); expect(s.dog.n).toBe('Wolle');
});

test('Haustiere: höchstens drei Tiere, je Art begrenzt (neu: Hund und Katze einmal; alte Spielstände behalten zwei Katzen), unbekannte Arten fallen weg', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, G = () => A.tx((o) => o.GARD.pets.map((p) => p.sp));
    A.cmd('pets', [{ sp: 'hund', n: 'A' }, { sp: 'hund', n: 'B' }, { sp: 'katze', n: 'C' }, { sp: 'katze', n: 'D' }, { sp: 'katze', n: 'E' }, { sp: 'kuh', n: 'F' }]);
    const roh = G();
    A.cmd('pets', []);
    const neu = [A.cmd('petAdd', 'hund'), A.cmd('petAdd', 'hund'), A.cmd('petAdd', 'katze'), A.cmd('petAdd', 'katze'), A.cmd('petAdd', 'katze'), A.cmd('petAdd', 'kuh')];
    return { roh, neu, nun: G(), namen: A.tx((o) => o.GARD.pets.map((p) => p.n)) };
  });
  expect(r.roh).toEqual(['hund', 'katze', 'katze']);
  expect(r.neu).toEqual([true, false, true, false, false, false]);
  expect(r.nun).toEqual(['hund', 'katze']);
  expect(new Set(r.namen).size).toBe(2);
});

test('Haustiere: die eigene Katze senkt die Besuche der Nachbarskatzen, ohne Katze rechnet alles wie vorher', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, tage = () => A.faunaDays().cat, hash = () => A.simHash();
    const ohne = tage(), h0 = hash(); A.cmd('petAdd', 'katze'); const mit = tage(), hMit = hash(); A.cmd('petDrop', 'katze', 0); const wieder = tage(), h1 = hash();
    A.cmd('pets', [{ sp: 'katze', n: 'A' }, { sp: 'katze', n: 'B' }]); const zwei = tage().length;
    return { ohne, mit, wieder, h0, h1, hMit, zwei };
  });
  expect(r.mit.length).toBeLessThan(r.ohne.length);
  expect(r.mit.length).toBeGreaterThan(r.ohne.length * 0.6); // etwa ein Fünftel weniger, nicht alle
  r.mit.forEach((d) => expect(r.ohne).toContain(d));
  expect(r.wieder).toEqual(r.ohne);
  expect(r.h1).toBe(r.h0);
  expect(r.zwei).toBe(r.mit.length); // zwei Katzen zählen wie eine
});

test('Haustiere: der Hund verjagt die Nachbarskatze, nicht die eigene', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]'); await ruhe(page);
  await page.evaluate(() => { window.__st.wAsk = 1; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  const tag = await page.evaluate(() => {
    const A = window.__api; A.cmd('pets', [{ sp: 'hund', n: 'Fiete' }, { sp: 'katze', n: 'Minka' }]);
    const d = A.faunaDays().cat.find((x) => x > 160 && x < 240 && A.wx(x).tmax > 14); window.__st.day = d + 0.4; window.__st.speed = 0.05; return d;
  });
  expect(tag).toBeGreaterThan(160);
  // der Hund jagt die Nachbarskatze (sie ist für heute weg), die eigene Katze bleibt im Garten
  await page.waitForFunction(() => window.__api.tx((o) => o.CAT.away > 0 && o.DOG.st !== 'idle' && o.DOG.chaseT > 0), null, { timeout: 90000 });
  const e = await page.evaluate(() => window.__api.tx((o) => ({ vis: o.PCAT[0].m.visible, st: o.PCAT[0].st, n: o.PCAT.length })));
  expect(e.n).toBe(1); expect(e.vis).toBe(true); expect(e.st).not.toBe('out');
  expect(errors).toEqual([]);
});

test('Haustiere: Das Fenster „Tiere und Roboter“ fügt eine Katze hinzu, das bleibt nach dem Neuladen; der erste Hund behält seine Bedienelemente', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]'); await ruhe(page);
  await page.evaluate(() => { window.__st.wAsk = 1; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  await menue(page, 'tiere');
  await expect(page.locator('#dogName')).toHaveValue('Wolle');
  await expect(page.locator('#catName')).toHaveCount(0);
  await page.click('[data-ck=on][data-cv="1"]');
  await expect(page.locator('#catName')).toHaveValue('Minka');
  await expect(page.locator('[data-ck=on][data-cv="1"]')).toHaveCount(0); // seit F4 nur eine eigene Katze
  await page.fill('#catName', 'Mohrle'); await page.locator('#catName').blur();
  await page.click('[data-ck=fur][data-cv=grau]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + (p.fur))))).toEqual(['hund:Wolle:schwarzweiss', 'katze:Mohrle:grau']);
  await neuLaden(page);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + (p.fur))))).toEqual(['hund:Wolle:schwarzweiss', 'katze:Mohrle:grau']);
  expect(errors).toEqual([]);
});

// R7: Bild und Klang je Region. Süddeutschland bleibt gleich (der Vergleich oben), Ligurien und Japan sind Gerüste (wip)

test('Das Paket Süddeutschland hat die Bildfelder; Jägerzaun nur an der Nordseite', async ({ page }) => {
  const errors = await open(page, { path: 'index.html?stil=klassisch' });
  // C3-6: Standard ist papier (eigener Boden und Weg im Stil); das Paket der Region wird in klassisch geprüft
  const p = await page.evaluate(() => window.__api.pkg());
  expect(p.k).toBe('sued'); expect(p.wip).toBe(false);
  expect(p.shed).toEqual(expect.arrayContaining(['wall', 'roof', 'cover', 'door', 'win', 'col']));
  expect(p.edge).toEqual({ N: 'jaegerzaun' });
  expect(p.ground).toEqual(['soil', 'path', 'lawn']);
  expect(p.scene).toEqual(expect.arrayContaining(['sky', 'hemi', 'sun']));
  expect(p.amb).toEqual(['glocke', 'grille', 'frosch']); expect(p.say).toEqual([]);
  expect(p.kit).toMatchObject({ wall: 'holz', roof: 'sattel', cover: 'bitumen', door: 'einfach', win: 'klein' });
  expect(p.sum).toBe('#d9ccb0'); expect(p.soil).toEqual(['#8c5432', '#8c5432']); expect(p.path).toBe('fae0c8'); expect(p.bg).toBe('light-dark(#e8ecee, #2b2422)');
  const e = await page.evaluate(() => window.__api.edge());
  expect(e.sides).toEqual(['N']); expect(e.meshes).toBeGreaterThan(0); // Zaun nur im Norden
  // der Baukasten bietet alles an
  await page.evaluate(() => window.__api.open('shedKit'));
  const txt = await page.evaluate(() => document.querySelector('#kitOpts').innerText);
  expect(txt).toContain('Mauerwerk'); expect(txt).toContain('Flachdach');
  expect(errors).toEqual([]);
});

test('In Ligurien steht eine Trockenmauer, der Baukasten zeigt nur erlaubte Teile, ein anderer Schuppen fällt auf den Standard zurück', async ({ page }) => {
  await inRegion(page, 'lig');
  const errors = await open(page, { path: 'index.html?stil=klassisch' });
  // C3-6: Paketfarben der Region gelten in klassisch (papier hat eigenen Weg und Boden)
  const p = await page.evaluate(() => window.__api.pkg());
  expect(p.k).toBe('lig'); expect(p.wip).toBe(false); // seit Etappe 5 spielbar
  expect(p.kit).toMatchObject({ wall: 'stein', cover: 'ziegel', win: 'gross' });
  expect(p.sum).toBe('#dba074'); expect(p.path).toBe('9a9690');
  await ruhe(page);
  const e = await page.evaluate(() => window.__api.edge());
  expect(e.sides.length).toBe(0);
  const hasTerrace = await page.evaluate(() => window.__api.tx((o) => !!o.GEL.terrasse && o.gelG.children.length > 0 && o.gelG.visible));
  expect(hasTerrace).toBe(true);
  // Baukasten: nur Mauerwerk, keine Wellblech- und Holzwand
  await page.evaluate(() => window.__api.open('shedKit'));
  const txt = await page.evaluate(() => document.querySelector('#kitOpts').innerText);
  expect(txt).toContain('Mauerwerk'); expect(txt).not.toContain('Blech'); expect(txt).not.toContain('Flachdach');
  // gespeicherter Schuppen mit nicht erlaubten Teilen: zurück auf den Paket-Standard, Erlaubtes bleibt
  const k = await page.evaluate(() => { window.__api.cmd('shedKit', { wall: 'blech', roof: 'pult', cover: 'well', door: 'doppel', win: 'kein', col: { wall: '#7a9a6a', door: '#8c5432' } }); return window.__api.pkg().kit; });
  expect(k).toMatchObject({ wall: 'stein', roof: 'pult', cover: 'ziegel', door: 'doppel', win: 'gross' });
  expect(k.col.wall).toBeNull(); // Farbe nicht erlaubt: Standardfarbe des Teils
  expect(k.col.door).toBe('#8c5432');
  // einige Jahre laufen ohne Fehler
  for (let y = 0; y < 3; y++) { await page.evaluate(() => window.__api.newYear()); await ruhe(page); }
  expect(errors).toEqual([]);
});

test('In Japan öffnet sich der Garten ohne Bambuszaun zu Hügeln, im Norden steht das Haus mit Engawa', async ({ page }) => {
  await inRegion(page, 'jp');
  const errors = await open(page);
  expect((await page.evaluate(() => window.__api.pkg())).kit).toMatchObject({ wall: 'holz', cover: 'kawara' });
  await ruhe(page);
  const e = await page.evaluate(() => window.__api.edge());
  expect(e.sides.length).toBe(0);
  const hasHouse = await page.evaluate(() => window.__api.tx((o) => !!o.REG.house && o.houseG.children.length > 0 && o.houseG.visible));
  expect(hasHouse).toBe(true);
  for (let y = 0; y < 3; y++) { await page.evaluate(() => window.__api.newYear()); await ruhe(page); }
  expect(errors).toEqual([]);
});

test('Strom je Standort, zwölf Monatswerte über null, Ulm wie bisher', async () => {
  const page = rechner();
  const v = await page.evaluate(() => window.__api.locsPvm());
  for (const k of ['ulm', 'genua', 'sanremo', 'laspezia', 'tokio', 'kyoto', 'kanazawa']) { expect(v[k], k).toHaveLength(12); v[k].forEach((x) => expect(x).toBeGreaterThan(0)); }
  // seit dem Zusammenführen mit Version 0.16: PVGIS 15° nach Süden (Pultdach) für alle Standorte, auch Hamburg hat eigene Werte
  expect(v.ulm).toEqual([1.03, 1.86, 2.97, 3.98, 4.19, 4.65, 4.51, 4.0, 3.33, 2.09, 1.18, 0.91]);
  expect(v.hamburg).toHaveLength(12); expect(v.hamburg[0]).toBeLessThan(v.ulm[0]); // Norden: im Winter weniger
  const r = await page.evaluate(() => window.__api.tx((o) => {
    // eine Datenquelle: LOCS[k].pvm (40-simulation.js), für alle Standorte mit PVGIS, 15° nach Süden
    const PV = Object.fromEntries(Object.entries(o.LOCS).filter(([, l]) => l.pvm).map(([k, l]) => [k, l.pvm]));
    const sum = (k) => PV[k].reduce((a, v, m) => a + v * [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 0);
    return { nord: Object.keys(PV).filter((k) => o.LOCS[k].lat > 60).map(sum), trop: Object.keys(PV).filter((k) => o.LOCS[k].lat < 25).map(sum), ulm: sum('ulm'), n: Object.keys(PV).length, all: Object.keys(PV).filter((k) => o.LOCS[k].lat >= 25 && o.LOCS[k].lat <= 60).map(sum), jun: PV.ulm[5], dec: PV.ulm[11], cur: o.pvmOf()[5] };
  }));
  expect(r.n).toBeGreaterThanOrEqual(9);
  expect(r.ulm).toBeGreaterThan(1000); expect(r.ulm).toBeLessThan(1120);
  r.all.forEach((v) => { expect(v).toBeGreaterThan(850); expect(v).toBeLessThan(1450); });
  r.trop.forEach((v) => { expect(v).toBeGreaterThan(1800); expect(v).toBeLessThan(2600); });
  expect(r.nord.length).toBe(3); r.nord.forEach((v) => { expect(v).toBeGreaterThan(650); expect(v).toBeLessThan(r.ulm); }); // Island: hoher Norden, geschätzt
  expect(r.jun / r.dec).toBeGreaterThan(4);
  expect(r.cur).toBeCloseTo(r.jun, 5);
});

test('Spruch aus dem Paket: Süddeutschland behält die Eisheiligen', async () => {
  const page = rechner();
  expect(await page.evaluate(() => window.__api.sayList('th_spr'))).toContain('Nach den Eisheiligen dürfen die Tomaten raus.');
  expect(await page.evaluate(() => window.__api.sayV('th_spr'))).not.toBe('');
});

test('Japan streicht die Eisheiligen und spricht Tōhoku-Dialekt, Umgebungsgeräusche lassen sich spielen', async ({ page }) => {
  await inRegion(page, 'jp');
  const errors = await open(page);
  const l = await page.evaluate(() => window.__api.sayList('th_spr'));
  expect(l).not.toContain('Nach den Eisheiligen dürfen die Tomaten raus.'); expect(l.length).toBeGreaterThanOrEqual(3); for (const x of l) expect(x).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/); // Sprechblasen ganz auf Japanisch (E7)
  expect((await page.evaluate(() => window.__api.pkg())).amb).toEqual(['zikade', 'frosch', 'windspiel', 'grille']);
  for (const k of ['glocke', 'moewe', 'zikade', 'frosch', 'windspiel', 'grille']) expect(await page.evaluate((x) => window.__api.ambPlay(x), k), k).toBe(true);
  expect(errors).toEqual([]);
});

test('Regionswechsel: das Speichern beim Neuladen setzt die neue Region nicht zurück', async ({ page }) => {
  const errors = await open(page);
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => window.__api.switchRegion('lig'))]);
  await page.waitForFunction(() => window.__api && window.__api.pkg);
  expect((await page.evaluate(() => window.__api.pkg())).k).toBe('lig');
  expect(await page.evaluate(() => window.__api.profilReg())).toBe('lig');
  expect(errors).toEqual([]);
});

test('Milder Winter in Genua: Obstbäume treiben trotz zu wenig Kälte im Frühjahr aus', async () => {
  const page = rechner({ region: 'lig' });
  const b = await page.evaluate(() => window.__api.baumBluete());
  expect(b.length).toBeGreaterThan(0);
  for (const [art, d] of b) { expect(d, art).toBeGreaterThan(60); expect(d, art).toBeLessThan(130); }
});
test('Himmel: jede fliegende Art jeder Region hat ein Bild, auch mitten am Tag', async () => {
  for (const region of REGIONEN) {
    const leer = await rechner({ region }).evaluate(() => window.__E("(() => { const o = []; st.roots = false; for (let d = 1.5; d < 366; d += 7) { animSwal(1000 * d, d, Math.floor(d)); SWAL.forEach((S) => { if (S.m.visible && !S.m.material.map) o.push(S.k + ' am Tag ' + d); }); } return o; })()"));
    expect(leer, region).toEqual([]);
  }
});

test('Dunkelheit: Regionen mit fester Uhrzeit folgen dem Sonnenstand, alle anderen zeigen immer Tag', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => { const E = window.__E; return { uhr: (E('REG').scene || {}).uhr, k: [172, 290, 350].map((d) => { E('st').day = d; return E('dunkelK()'); }) }; });
    if (r.uhr == null) expect(r.k).toEqual([0, 0, 0]);
    else { expect(r.k[0]).toBe(0); expect(r.k[1]).toBeGreaterThan(0.2); expect(r.k[1]).toBeLessThan(r.k[2]); }
  }
});

for (const [reg, wort, beet] of jeRegion({ lig: [/tesoro|dormito|fusa/, /^Beet „Basilikum & Tomaten“$/], jp: [/[\u3040-\u30ff]/, /^Beet „Rettich & Senfspinat“$/], is: [/elskan|rörið|skinn/, /^Beet „Tomaten & Basilikum“$/], nyc: [/sweetheart|warm enough|so soft/, /^Beet „Tomaten & Basilikum“$/], xoc: [/ihuallauh|nocniuh|Cualli/, /^Beet „Maisfeld“$/] }, EIGENE)) test('Sprechblasen ohne Deutsch: eigenes Tier, Aufgaben und Bau in ' + reg, async () => {
  const page = rechner({ region: reg });
  const r = await page.evaluate(() => window.__api.tx((o) => ({
    katze: o.sayV('pet_own', 'Mia'), bau: ['build_go', 'build_wait', 'build_done'].map((k) => o.sayV(k)),
    name: [o.GARD.beds[0].name, o.beetQ('I')], aufg: o.taskSay({ b: 0, icon: 'dry', line: 'Beet I gießen' }), baum: o.GARD.trees.map((t) => o.taskSay({ b: -1, tr: t.id, icon: 'sick', line: 'Laub rechen' })), fremd: o.taskSay({ b: -1, icon: 'ok', line: 'Futterhaus nachfüllen' })
  })));
  // Schild, Aufgabe und Figur meinen dasselbe Beet: die Figur in ihrer Sprache, die Aufgabe auf Deutsch
  expect(r.aufg).toContain(r.name[0]); expect(r.name[1]).toMatch(beet);
  expect(r.katze).toContain('Mia'); expect(r.katze).toMatch(wort); expect(r.fremd).toBe('');
  for (const s of [...r.bau, r.aufg, ...r.baum]) { expect(s.length).toBeGreaterThan(3); expect(s).not.toMatch(/Beet|Laub|gießen|Schuppen|Baum\b/); }
});

test('Alle Regionspakete bestehen den Validator', () => {
  const out = execFileSync('node', [path.join(__dirname, 'check-regions.js')], { encoding: 'utf8' }); // wirft bei einem Fehler
  expect(out).toContain('ALL REGION CHECKS PASSED');
});

test('Schema findet Tippfehler, geerbte Pflichtfelder, falsche Werte und Widersprüche', () => {
  const R = schema.loadRegions(), S = R.sued, err = (o) => schema.checkRegion('neu', Object.assign({}, R.lig, o), S).err.join('\n');
  expect(err({})).toBe('');
  expect(err({ gardenNmae: 'x' })).toContain('gardenNmae: Feld steht nicht im Schema');
  expect(err({ trees: S.trees })).toContain('trees: von Süddeutschland geerbt');
  expect(err({ gardenName: undefined })).toContain('gardenName: fehlt');
  expect(err({ roofCatch: 8 })).toContain('roofCatch: Zahl von 0 bis 1');
  expect(err({ can: { lawn: false, power: true, wasser: true, tap: true } })).toContain('unbekanntes Feld wasser');
  expect(err({ water: S.water })).toContain('can.tap ist false');
  expect(err({ gesten: [{ k: 'phone' }, { k: 'look' }] })).toContain('geste:phone gab es in mittelmeer erst ab 2005');
  expect(err({ names: { figur: ['A', 'B', 'A'] } })).toContain('doppelt');
  // im Bau: offene Felder sind nur ein Hinweis
  const wip = schema.checkRegion('neu', Object.assign({}, S, { wip: true, ownLook: true, n: 'Neu', loc0: 'neu' }), S);
  expect(wip.err).toEqual([]); expect(wip.offen.length).toBeGreaterThan(15);
});

test('Schalter der Region: Rasen, Strom und Wasserhahn', async () => {
  const lies = (reg) => rechner(reg ? { region: reg } : {}).evaluate(() => window.__api.tx((o) => {
    const kit = { size: 'gross', roof: 'pult', solar: 3 }, vor = [o.regCan('lawn'), o.regCan('power'), o.regCan('tap')], mit = o.sanKit(kit).solar;
    const alt = o.REG.can; o.REG.can = Object.assign({}, alt, { power: false }); const ohne = o.sanKit(kit).solar; o.REG.can = alt;
    return { vor, mit, ohne };
  }));
  const s = await lies(), l = await lies('lig');
  expect(s.vor).toEqual([true, true, true]); expect(l.vor).toEqual([false, false, false]); expect(l.mit).toBe(0); // Ligurien: seit F6 ohne Strom
  expect(s.mit).toBeGreaterThan(0); expect(s.ohne).toBe(0);
});

test('Regionen-Paket: Saatfenster und Vögel kommen aus Süddeutschland', async () => {
  const page = rechner();
  expect(await page.evaluate(() => window.__api.region())).toMatchObject({ k: 'sued', n: 'Süddeutschland', win: true, birds: 25 });
  // Zugvögel nur im Sommer, Wintergäste nur im Winter
  const r = await page.evaluate(() => {
    const seen = (from, to) => { const s = new Set(); for (let d = from; d <= to; d++) window.__api.guests(d).forEach((k) => s.add(k)); return s; };
    const sum = seen(152, 243), win = seen(1, 59);
    return { sum: [...sum], win: [...win] };
  });
  expect(r.sum).not.toContain('bergfink');
  expect(r.win).not.toContain('rotschw');
  expect(r.win).not.toContain('moench');
  expect(r.sum.length).toBeGreaterThan(5);
});

test('Wind in Ligurien: kühl, klar und trocken im Winterhalbjahr, die Monatsmittel bleiben; Hecke im Norden oder Mauer halten ihn ab, anderswo weht nichts', async () => {
  const s = rechner({ region: 'lig' }), r = await s.jetzt((q) => window.__E(q), `(() => { const o = { zahl: 0, sommer: 0, nass: 0 }, W = [], alt = KLIMA.imperia.wind, L = LOCS.imperia.clim, mit = L.wind;
    for (let y = 2001; y < 2021; y++) { const w = genWX(y, 'imperia'); W.push(w); for (let d = 1; d <= 365; d++) if (w.wind[d]) { o.zahl += 1 / 20; if (d > 152 && d < 244) o.sommer += 1 / 20; if (w.rain[d] >= 0.5) o.nass++; } }
    delete L.wind; const m = (F) => W.map((w, i) => F(w) - F(genWX(2001 + i, 'imperia'))).reduce((a, b) => Math.max(Math.abs(a), Math.abs(b)), 0); const sum = (k) => (w) => { let q = 0; for (let d = 1; d <= 366; d++) q += w[k][d]; return q / 366; }; o.diff = ['tmax', 'tmin', 'et0', 'rain'].map((k) => m(sum(k))); L.wind = mit;
    const b = BEDS.find((q) => mauerW(q) === 0), d = Array.from(WX.wind).indexOf(1); o.offen = windF(b, d); GARD.hedges = [{ s: 'N', k: 'zypresse', y: st.year - 4, d: 100 }]; o.hecke = windF(b, d); GARD.hedges = [{ s: 'S', k: 'zypresse', y: st.year - 4, d: 100 }]; o.falsch = windF(b, d); const x = BEDS.find((q) => mauerW(q) > 0); o.mauer = x ? windF(x, d) : 0.8; st.day = d; updDate(); o.zeile = document.querySelector('#dateLine') ? 1 : 0; o.bald = windBald(d - 2) === d; return o; })()`);
  expect(r.zahl).toBeGreaterThan(10); expect(r.zahl).toBeLessThan(45); expect(r.sommer).toBeLessThan(r.zahl * 0.12); expect(r.nass).toBe(0); r.diff.forEach((v) => expect(v).toBeLessThan(0.12));
  expect(r.offen).toBe(1); expect(r.hecke).toBeLessThan(0.85); expect(r.falsch).toBe(1); expect(r.mauer).toBeLessThan(0.9); expect(r.bald).toBe(true);
  expect(await rechner({}).jetzt((q) => window.__E(q), 'windAm(20) || windBald(20) || !!WX.wind')).toBe(false);
});

test('Umland und Garten haben an jedem Tag denselben Wiesenton', () => {
  for (const region of REGIONEN) {
    const r = rechner({ region }).jetzt(() => { const E = window.__E, o = [];
      for (const d of [20, 110, 190, 250, 300, 355]) { E(`st.day = ${d}; updWeather(${d}); typeof hofTick === 'function' && GEL.hof && hofTick(${d}, wxNow.cover); bachRandBuild(); umgTick(2000, 0.02); 0`);
        o.push(E("(() => { const W = matFarbe('wiese'), c = W.color.getHexString(), G = [umgG, bachRandG, mauerG, gelG], f = []; let n = 0; G.forEach((g) => g.traverse((m) => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach((q) => { if (q === W) n++; else if (q === umgDammMat) { n++; if (q.color.getHexString() !== c) f.push(c); } }); })); return { n, f, umland: !!(GEL.umgebung || GEL.bach || GEL.terrasse || GEL.mauer), stadt: !!(GEL.strasse || KAN) }; })()")); }
      return o; });
    for (const q of r) { expect(q.f, region).toEqual([]); if (q.umland && !q.stadt) expect(q.n, region).toBeGreaterThan(0); }
  }
});
