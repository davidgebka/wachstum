// Etappe F1 (docs/archiv/roadmap-bis-v0.45.md): Regelwerk global/regional. Das Schema prüft jedes Paket, die Schalter wirken im Spiel.
const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const path = require('path');
const schema = require('../tools/region-schema');
const { rechner } = require('./rechnen');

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
