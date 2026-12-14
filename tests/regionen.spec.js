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
