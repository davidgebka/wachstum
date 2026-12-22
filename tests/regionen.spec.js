// Regionen-Umbau (docs/10-regionen-umbau.md, R0): Vergleichsstand für Süddeutschland.
// Wetter je Monat, Reife, Erträge, Wasser, Obst und Vogelgäste für vier Standorte und drei Jahre.
// Jeder Umbauschritt muss diesen Stand halten. Neu schreiben (nur mit Begründung im Commit):
//   VERGLEICH_NEU=1 npx playwright test regionen.spec.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { open, menue } = require('./helpers');
const { rechner } = require('./rechnen');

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
  expect(r.locs).toEqual(['ulm', 'hamburg', 'berlin', 'koeln', 'freiburg', 'muenchen', 'leipzig', 'wien', 'zuerich', 'buchbach']);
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
const altStand = (page, dog) => page.evaluate((dog) => sessionStorage.setItem('altDog', JSON.stringify(dog === undefined ? '__fehlt' : dog)), dog);
const altInit = (page) => page.addInitScript(() => {
  const a = sessionStorage.getItem('altDog'); if (a == null) return; sessionStorage.removeItem('altDog');
  const dog = JSON.parse(a), g = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); delete g.gard.pets; if (dog === '__fehlt') delete g.gard.dog; else g.gard.dog = dog;
  localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(g));
});
const neuLaden = async (page) => { await page.reload(); await page.waitForFunction(() => window.__api && window.__st); };

test('Haustiere: alter Spielstand mit GARD.dog bringt seinen Hund mit, dog=false wird zur leeren Liste, ohne Angabe lebt der Standardhund da', async ({ page }) => {
  await altInit(page);
  const errors = await open(page);
  await page.evaluate(() => window.__api.save());
  await altStand(page, { n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh' }); await neuLaden(page);
  let g = await page.evaluate(() => { const G = window.__api.tx((o) => o.GARD); return { pets: G.pets, dog: G.dog }; });
  // Schwanzform (Version 0.16) ist ein neues Feld des Hundes: ältere Stände bekommen 'rute'
  expect(g.pets).toEqual([{ sp: 'hund', n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh', tail: 'rute' }]);
  expect(g.dog).toEqual({ n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh', tail: 'rute' });
  await altStand(page, false); await neuLaden(page);
  g = await page.evaluate(() => { const G = window.__api.tx((o) => o.GARD); return { pets: G.pets, dog: G.dog, corner: G.dogCorner }; });
  expect(g.pets).toEqual([]); expect(g.dog).toBe(false); expect(g.corner).toBeNull();
  await altStand(page, undefined); await neuLaden(page);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets))).toEqual([{ sp: 'hund', n: 'Wolle', fur: 'schwarzweiss', size: 'mittel', ears: 'schlapp', tail: 'rute' }]);
  // gespeichert wird die Liste und weiter der Spiegel GARD.dog für ältere Versionen
  await page.evaluate(() => window.__api.save());
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).gard);
  expect(s.pets.length).toBe(1); expect(s.dog.n).toBe('Wolle');
  expect(errors).toEqual([]);
});

test('Haustiere: höchstens drei Tiere, je Art begrenzt (Hund einmal, Katze zweimal), unbekannte Arten fallen weg', async () => {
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
  expect(r.neu).toEqual([true, false, true, true, false, false]);
  expect(r.nun).toEqual(['hund', 'katze', 'katze']);
  expect(new Set(r.namen).size).toBe(3);
});

test('Haustiere: die eigene Katze senkt die Besuche der Nachbarskatzen, ohne Katze rechnet alles wie vorher', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, tage = () => A.faunaDays().cat, hash = () => A.simHash();
    const ohne = tage(), h0 = hash(); A.cmd('petAdd', 'katze'); const mit = tage(), hMit = hash(); A.cmd('petDrop', 'katze', 0); const wieder = tage(), h1 = hash();
    A.cmd('petAdd', 'katze'); A.cmd('petAdd', 'katze'); const zwei = tage().length;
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
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]'); await page.waitForTimeout(300);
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

test('Haustiere: Reiter „Haustiere“ fügt eine Katze hinzu, das bleibt nach dem Neuladen; der erste Hund behält seine Bedienelemente', async ({ page }) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]'); await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  await menue(page, 'chrEdit');
  await expect(page.locator('#chrTabs [data-v=hund]')).toHaveText('Haustiere');
  await page.click('#chrTabs [data-v=hund]');
  await expect(page.locator('#dogName')).toHaveValue('Wolle');
  await expect(page.locator('#catName')).toHaveCount(0);
  await page.click('[data-ck=on][data-cv="1"]');
  await expect(page.locator('#catName')).toHaveValue('Minka');
  await expect(page.locator('[data-ck=on][data-cv="1"]')).toBeVisible(); // eine zweite Katze ist erlaubt (Hund + 2 Katzen = 3)
  await page.fill('#catName', 'Mohrle'); await page.locator('#catName').blur();
  await page.click('[data-ck=fur][data-cv=grau]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + (p.fur))))).toEqual(['hund:Wolle:schwarzweiss', 'katze:Mohrle:grau']);
  await neuLaden(page);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + (p.fur))))).toEqual(['hund:Wolle:schwarzweiss', 'katze:Mohrle:grau']);
  expect(errors).toEqual([]);
});

// R7: Bild und Klang je Region. Süddeutschland bleibt gleich (der Vergleich oben), Ligurien und Japan sind Gerüste (wip)
const inRegion = (page, k) => page.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); }, k);

test('R7: das Paket Süddeutschland hat die Bildfelder; Jägerzaun nur an der Nordseite', async ({ page }) => {
  const errors = await open(page, { path: 'index.html?stil=klassisch' });
  // C3-6: Standard ist papier (eigener Boden und Weg im Stil); das Paket der Region wird in klassisch geprüft
  const p = await page.evaluate(() => window.__api.pkg());
  expect(p.k).toBe('sued'); expect(p.wip).toBe(false);
  expect(p.shed).toEqual(expect.arrayContaining(['wall', 'roof', 'cover', 'door', 'win', 'col']));
  expect(p.edge).toBe('jaegerzaun');
  expect(p.ground).toEqual(['soil', 'path', 'lawn']);
  expect(p.scene).toEqual(expect.arrayContaining(['sky', 'hemi', 'sun']));
  expect(p.amb).toEqual(['glocke', 'grille']); expect(p.say).toEqual([]);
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

test('R7: in Ligurien steht eine Trockenmauer, der Baukasten zeigt nur erlaubte Teile, ein anderer Schuppen fällt auf den Standard zurück', async ({ page }) => {
  await inRegion(page, 'lig');
  const errors = await open(page, { path: 'index.html?stil=klassisch' });
  // C3-6: Paketfarben der Region gelten in klassisch (papier hat eigenen Weg und Boden)
  const p = await page.evaluate(() => window.__api.pkg());
  expect(p.k).toBe('lig'); expect(p.wip).toBe(false); // seit Etappe 5 spielbar
  expect(p.kit).toMatchObject({ wall: 'stein', cover: 'ziegel', win: 'gross' });
  expect(p.sum).toBe('#dba074'); expect(p.path).toBe('9a9690');
  await page.waitForTimeout(600);
  const e = await page.evaluate(() => window.__api.edge());
  expect(e.k).toBe('keine'); expect(e.sides.length).toBe(0);
  const hasTerrace = await page.evaluate(() => window.__api.tx((o) => !!o.REG.house && o.REG.house.kind === 'lig' && o.houseG.children.length > 0 && o.houseG.visible));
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
  for (let y = 0; y < 3; y++) { await page.evaluate(() => window.__api.newYear()); await page.waitForTimeout(200); }
  expect(errors).toEqual([]);
});

test('R7: in Japan öffnet sich der Garten ohne Bambuszaun zu Hügeln, im Norden steht das Haus mit Engawa', async ({ page }) => {
  await inRegion(page, 'jp');
  const errors = await open(page);
  expect((await page.evaluate(() => window.__api.pkg())).kit).toMatchObject({ wall: 'holz', cover: 'kawara' });
  await page.waitForTimeout(600);
  const e = await page.evaluate(() => window.__api.edge());
  expect(e.k).toBe('keine'); expect(e.sides.length).toBe(0);
  const hasHouse = await page.evaluate(() => window.__api.tx((o) => !!o.REG.house && o.houseG.children.length > 0 && o.houseG.visible));
  expect(hasHouse).toBe(true);
  for (let y = 0; y < 3; y++) { await page.evaluate(() => window.__api.newYear()); await page.waitForTimeout(200); }
  expect(errors).toEqual([]);
});

test('R7: Strom je Standort, zwölf Monatswerte über null, Ulm wie bisher', async () => {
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
    return { ulm: sum('ulm'), n: Object.keys(PV).length, all: Object.keys(PV).map(sum), jun: PV.ulm[5], dec: PV.ulm[11], cur: o.pvmOf()[5] };
  }));
  expect(r.n).toBeGreaterThanOrEqual(9);
  expect(r.ulm).toBeGreaterThan(1000); expect(r.ulm).toBeLessThan(1120);
  r.all.forEach((v) => { expect(v).toBeGreaterThan(850); expect(v).toBeLessThan(1450); });
  expect(r.jun / r.dec).toBeGreaterThan(4);
  expect(r.cur).toBeCloseTo(r.jun, 5);
});

test('R7: Spruch aus dem Paket: Süddeutschland behält die Eisheiligen', async () => {
  const page = rechner();
  expect(await page.evaluate(() => window.__api.sayList('th_spr'))).toContain('Nach den Eisheiligen dürfen die Tomaten raus.');
  expect(await page.evaluate(() => window.__api.sayV('th_spr'))).not.toBe('');
});

test('R7: Japan streicht die Eisheiligen und spricht Tōhoku-Dialekt, Umgebungsgeräusche lassen sich spielen', async ({ page }) => {
  await inRegion(page, 'jp');
  const errors = await open(page);
  const l = await page.evaluate(() => window.__api.sayList('th_spr'));
  expect(l).not.toContain('Nach den Eisheiligen dürfen die Tomaten raus.'); expect(l.length).toBeGreaterThanOrEqual(3); for (const x of l) expect(x).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/); // Sprechblasen ganz auf Japanisch (E7)
  expect((await page.evaluate(() => window.__api.pkg())).amb).toEqual(['zikade', 'frosch', 'windspiel']);
  for (const k of ['glocke', 'moewe', 'zikade', 'frosch', 'windspiel']) expect(await page.evaluate((x) => window.__api.ambPlay(x), k), k).toBe(true);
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
