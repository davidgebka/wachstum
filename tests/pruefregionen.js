// Prüfregionen (Etappe Y, Y1): vier ausgedachte Regionen für die Tests. Sie stehen nie im Spiel: `einbauen` setzt sie erst
// beim Laden in eine Kopie des gebauten Skripts. So zeigt sich früh, wo der Kern still Süddeutschland, Ligurien oder Japan voraussetzt.
// Kürzel höchstens acht Kleinbuchstaben: ein längeres verwirft das Profil still und lädt Süddeutschland.
// Dazu die Liste der spielbaren Regionen. Tests je Region laufen über REGIONEN, dann ist eine neue Region von selbst dabei.
const schema = require('../tools/region-schema');
const PAKETE = schema.loadRegions();
const REGIONEN = Object.keys(PAKETE).filter((k) => !PAKETE[k].wip); // alle spielbaren
const EIGENE = REGIONEN.filter((k) => k !== 'sued'); // ohne Süddeutschland, von dem geerbt wird
// Werte, die jede Region braucht: fehlt sie in der Tabelle, bricht der Test mit einer klaren Meldung ab, statt sie zu übergehen
const jeRegion = (tab, liste = REGIONEN) => liste.map((k) => { if (!(k in tab)) throw new Error('Region ' + k + ' fehlt in dieser Tabelle'); return [k].concat(tab[k]); });

// Klima: grobe Werte, nur um die Zone zu treffen. Keine Grundlage für eine echte Region.
const ORT = {
  prtropen: { lat: -1.3, lon: 36.8, clim: { tx: [25, 26.5, 26.5, 25, 24, 23, 22, 22.5, 25, 25.5, 23.5, 24], tn: [12, 12.5, 13.5, 14.5, 13.5, 12, 11, 11.5, 12, 13.5, 13.5, 13], pr: [60, 50, 90, 205, 150, 35, 15, 20, 25, 55, 150, 90], rd: [5, 4, 8, 15, 12, 5, 3, 4, 4, 7, 15, 9], et: [4.5, 5, 4.8, 4, 3.5, 3.2, 3, 3.4, 4.3, 4.5, 3.8, 4], rh: [65, 60, 65, 75, 78, 75, 74, 72, 65, 66, 75, 72] } },
  prsued: { lat: -37.8, lon: 175.3, clim: { tx: [24, 24.5, 23, 20, 17, 14.5, 14, 15, 16.5, 18, 20, 22], tn: [13, 13.5, 11.5, 9, 7, 5, 4, 5, 6.5, 8.5, 10, 12], pr: [80, 70, 85, 80, 100, 110, 115, 100, 95, 90, 85, 95], rd: [7, 6, 7, 8, 11, 13, 13, 13, 12, 11, 10, 9], et: [5, 4.4, 3.3, 2, 1.2, 0.8, 0.9, 1.4, 2.2, 3.2, 4.1, 4.8], rh: [76, 79, 80, 83, 87, 89, 88, 85, 81, 80, 77, 77] } },
  prpolar: { lat: 64.1, lon: -21.9, clim: { tx: [3.2, 3.3, 4.2, 6.9, 10.1, 13, 14.9, 14.1, 11.4, 7.6, 4.7, 3.3], tn: [-1.7, -1.9, -1.3, 1, 4, 7.2, 9.1, 8.6, 6.2, 2.7, -0.1, -1.6], pr: [87, 91, 81, 59, 53, 43, 50, 65, 87, 80, 87, 95], rd: [15, 15, 14, 12, 11, 9, 10, 12, 15, 13, 14, 15], et: [0.4, 0.5, 0.8, 1.5, 2.3, 2.6, 2.5, 1.9, 1.2, 0.7, 0.4, 0.3], rh: [78, 77, 76, 75, 74, 77, 79, 80, 79, 78, 78, 78] } },
  prleer: { lat: 48, lon: 10, clim: null }
};
// Bauten und Ränder, die es im Spiel nicht gibt oder die nicht zusammengehören; Garten aus Ligurien, damit die Ernte vergleichbar ist
const NEU = "house: {}, shedStyle: 'naya', erweiterung: S.erweiterung";
const PAKET = {
  prtropen: NEU + ", edge: 'keine'",
  prsued: NEU + ", edge: 'neu'",
  prpolar: NEU + ", edge: 'keine', can: { lawn: false, power: true, tap: true }",
  // fast nichts vorhanden: ein kleines Beet, sonst alles leer, was heute schon leer sein darf
  prleer: `house: { kind: 'neu' }, edge: 'neu', shedStyle: 'gartenhaus', can: { lawn: false, power: false, tap: false }, trees: [], hedges: [], anker: [], fauna: {}, wald: {}, nutz: {}, wild: undefined, erweiterung: undefined, unkraut: undefined,
    rankhilfen: [], huelle: {}, gesten: [], birdCalls: [], amb: [], music: undefined, recipes: [], goals: [], chapters: [], pets: { arten: [], start: [], def: {}, names: {} }, deko: {}, pergola: undefined, chr: { hats: [], regen: S.chr.regen },
    g0: () => ({ name: 'leer', loc: 'prleer', lawn: { w: 8, d: 6 }, trees: [], beds: [{ id: 'I', name: 'x', x: 0, z: 0, type: 'boden', h: 0.14, wc: 60, n0: 9, minr: 0.06, rows: ['TTTT'] }], paths: [], heap: { x: 3, z: 2 }, shed: { x: -3, z: -2 } })`
};
const PRUEF = Object.keys(PAKET);
const istPruef = (k) => PRUEF.includes(k);
// Marken im gebauten Skript: Pakete vor dem Anlegen, Standorte hinten an LOCS. felder: { Region: 'feld: Wert, …' } überschreibt für einen Test
const M1 = '// ---------- Aktive Region ----------', M2 = 'Object.values(LOCS).forEach((l) => { l.reg = ';
const einbauen = (js, felder = {}) => {
  for (const m of [M1, M2]) if (js.split(m).length !== 2) throw new Error('Prüfregionen: Marke im Skript nicht genau einmal gefunden: ' + m);
  const pak = PRUEF.map((k) => `REGDEF.${k} = (S) => ({ ...REGDEF.jp(S), wip: false, n: '${k}', loc0: '${k}', g0: () => ({ ...REGDEF.lig(S).g0(), loc: '${k}' }), ${PAKET[k]}${felder[k] ? ', ' + felder[k] : ''} });`).join('\n');
  const ort = PRUEF.map((k) => `LOCS.${k} = ${JSON.stringify({ n: k, reg: k, lat: ORT[k].lat, lon: ORT[k].lon, pvm: Array(12).fill(3), clim: ORT[k].clim })};${ORT[k].clim ? '' : ` LOCS.${k}.clim = KLIMA.genua;`}`).join('\n');
  return js.replace(M1, () => pak + '\n' + M1).replace(M2, () => ort + '\n' + M2);
};
module.exports = { PAKETE, REGIONEN, EIGENE, PRUEF, istPruef, jeRegion, einbauen };
