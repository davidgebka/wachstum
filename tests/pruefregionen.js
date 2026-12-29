// Prüfregionen (Etappe Y, Y1): vier ausgedachte Regionen für die Tests. Sie stehen nie im Spiel: `einbauen` setzt sie erst
// beim Laden in eine Kopie des gebauten Skripts. So zeigt sich früh, wo der Kern still Süddeutschland, Ligurien oder Japan voraussetzt.
// Kürzel höchstens acht Kleinbuchstaben: ein längeres verwirft das Profil still und lädt Süddeutschland.
// Dazu die Liste der spielbaren Regionen. Tests je Region laufen über REGIONEN, dann ist eine neue Region von selbst dabei.
const schema = require('../tools/region-schema');
const PAKETE = schema.loadRegions();
const REGIONEN = Object.keys(PAKETE).filter((k) => !PAKETE[k].wip || k === process.env.BAU); // alle spielbaren, dazu mit BAU=<k> eine im Bau
const EIGENE = REGIONEN.filter((k) => k !== 'sued'); // ohne Süddeutschland, von dem geerbt wird
// Werte, die jede Region braucht: fehlt sie in der Tabelle, bricht der Test mit einer klaren Meldung ab, statt sie zu übergehen
const jeRegion = (tab, liste = REGIONEN) => liste.map((k) => { if (!(k in tab)) throw new Error('Region ' + k + ' fehlt in dieser Tabelle'); return [k].concat(tab[k]); });

// Klima: grobe Werte, nur um die Zone zu treffen. Keine Grundlage für eine echte Region.
const ORT = {
  prtropen: { lat: -1.3, lon: 36.8, tz: 3, clim: { tx: [25, 26.5, 26.5, 25, 24, 23, 22, 22.5, 25, 25.5, 23.5, 24], tn: [12, 12.5, 13.5, 14.5, 13.5, 12, 11, 11.5, 12, 13.5, 13.5, 13], pr: [60, 50, 90, 205, 150, 35, 15, 20, 25, 55, 150, 90], rd: [5, 4, 8, 15, 12, 5, 3, 4, 4, 7, 15, 9], et: [4.5, 5, 4.8, 4, 3.5, 3.2, 3, 3.4, 4.3, 4.5, 3.8, 4], rh: [65, 60, 65, 75, 78, 75, 74, 72, 65, 66, 75, 72] } },
  prsued: { lat: -37.8, lon: 175.3, tz: 13, clim: { tx: [24, 24.5, 23, 20, 17, 14.5, 14, 15, 16.5, 18, 20, 22], tn: [13, 13.5, 11.5, 9, 7, 5, 4, 5, 6.5, 8.5, 10, 12], pr: [80, 70, 85, 80, 100, 110, 115, 100, 95, 90, 85, 95], rd: [7, 6, 7, 8, 11, 13, 13, 13, 12, 11, 10, 9], et: [5, 4.4, 3.3, 2, 1.2, 0.8, 0.9, 1.4, 2.2, 3.2, 4.1, 4.8], rh: [76, 79, 80, 83, 87, 89, 88, 85, 81, 80, 77, 77] } },
  prpolar: { lat: 64.1, lon: -21.9, tz: 0, clim: { tx: [3.2, 3.3, 4.2, 6.9, 10.1, 13, 14.9, 14.1, 11.4, 7.6, 4.7, 3.3], tn: [-1.7, -1.9, -1.3, 1, 4, 7.2, 9.1, 8.6, 6.2, 2.7, -0.1, -1.6], pr: [87, 91, 81, 59, 53, 43, 50, 65, 87, 80, 87, 95], rd: [15, 15, 14, 12, 11, 9, 10, 12, 15, 13, 14, 15], et: [0.4, 0.5, 0.8, 1.5, 2.3, 2.6, 2.5, 1.9, 1.2, 0.7, 0.4, 0.3], rh: [78, 77, 76, 75, 74, 77, 79, 80, 79, 78, 78, 78] } },
  prleer: { lat: 48, lon: 10, clim: null }
};
// Garten aus Ligurien, damit die Ernte vergleichbar ist
// Das Gelände mischt Bausteine, die es so in keiner Region gibt (Etappe Y4)
const LAND = (seite, bild) => `erweiterung: { ...S.erweiterung, seite: '${seite}', bild: '${bild}' }, pergola: undefined, anker: [{ k: 'dach' }, { k: 'baum' }, { k: 'pfosten' }]`;
const PAKET = {
  // Terrasse, darunter Veranda und Bach; Haus und Land wie sonst nirgends zusammen
  prtropen: LAND('N', 'macchia') + ", house: { bild: 'einfach', seite: 'W', w: 4.8, d: 1.7 }, gelaende: { terrasse: { y: 0.5, d: 2.6 }, veranda: { y: 0.4, d: 2.2 }, bach: { ost: 4 } }, shedStyle: 'engawa', edge: { S: 'bambus', O: 'jaegerzaun' }, crops: ['ő', ...REGDEF.jp(S).crops], trees: ['pruefbaum', ...REGDEF.jp(S).trees], hedges: ['pruefhecke', 'tot'], birds: [{ ...REGDEF.jp(S).birds[0], k: 'pruefvogel', n: 'Prüfvogel' }, ...REGDEF.jp(S).birds], win: { ...REGDEF.jp(S).win, ő: [100, 160] }, cropNames: { ...REGDEF.jp(S).cropNames, ő: 'ő' }, treeSay: { ...REGDEF.jp(S).treeSay, pruefbaum: 'ő' }",
  // Haus im Norden, Bach, Schuppen im Garten, Mauern an drei Seiten, Land im Süden
  prsued: LAND('S', 'bambusgras') + ", jahrAb: 7, jahr: 2026, house: { bild: 'bauernhaus', seite: 'N', w: 4, d: 1.5 }, gelaende: { bach: { ost: 3.5 }, mauer: { W: 'hang', O: 'klippe', S: 'hang' } }, shedStyle: 'naya', edge: {}",
  // alles unter Glas, Haus im Osten, Land im Westen
  prpolar: LAND('W', 'brombeeren') + ", house: { bild: 'einfach', seite: 'O', w: 4, d: 1.5 }, gelaende: { innen: 'haus' }, shedStyle: 'gartenhaus', edge: { N: 'trockenmauer' }, can: { lawn: false, power: true, tap: true }",
  // fast nichts vorhanden: ein kleines Beet und eine Werkzeugkiste, sonst ist alles leer (Etappe Y5)
  prleer: `house: undefined, gelaende: undefined, edge: {}, shedStyle: 'kiste', tanks: [], komposte: [], cats: [], haltbar: undefined, can: { lawn: false, power: false, tap: false }, trees: [], hedges: [], anker: [],
    grund: { rasen: 'Kein Rasen.', strom: 'Kein Strom.', hahn: 'Kein Hahn.', huette: 'Keine Hütte.', kompost: 'Kein Kompost.', speicher: 'Kein Speicher.', baeume: 'Keine Bäume.', hecken: 'Keine Hecken.', katzen: 'Keine Katzen.', tiere: 'Keine Haustiere.' }, fauna: {}, wald: {}, nutz: {}, wild: undefined, erweiterung: undefined, unkraut: undefined,
    rankhilfen: [], huelle: {}, gesten: [], birdCalls: [], amb: [], music: undefined, recipes: [], goals: [], chapters: [], pets: { arten: [], start: [], def: {}, names: {} }, deko: {}, pergola: undefined, chr: { hats: [], regen: S.chr.regen },
    g0: () => ({ name: 'leer', loc: 'prleer', lawn: { w: 8, d: 6 }, trees: [], beds: [{ id: 'I', name: 'x', x: 0, z: 0, type: 'boden', h: 0.14, wc: 60, n0: 9, minr: 0.06, rows: ['TTTT'] }], paths: [], heap: { x: 3, z: 2 }, shed: { x: -3, z: -2 } })`
};
// Neues, das kein Katalog kennt, je als ein Eintrag (00-katalog.js); wächst in prtropen
const NEUES = `
NEU['ő'] = { PLAN: [{ n: 'Prüfknolle', a: 130, m: 200, e: 290, hw: [230, 290], s0: 0.4, s1: 1.2, root: [10, 40], bio: 'dikot' }], YLD: 0.9, FAM: 'Windengewächse', LD: 0.8, KC: 1, BT: 7, SLUG: 0.3, FROSTK: 1, WISHK: true, ORDALL: true,
  farben: { 'pflanzen.kultur': '@Or' }, PFLBUCH: { l: 'Probatio', h: 'nirgends', t: 'Nur für den Test.' }, SHAPES: (o) => SHAPES.S(o), TOPV: (o) => TOPV.S(o) };
NEU.pruefbaum = { OBST: { krone: 'rund', n: 'Prüfbaum', baum: 'Prüfbaum', pl: 'Prüfäpfel', k: 'Pb', bloom: 118, chill: 400, frostMin: -20, leafCol: '#5a824a', fruitS: 0.05, fruitSy: 1, ykg: 3, sizeK: 0.2, scab: null, mon: null, wick: null, wf: 0, neigh: 0.7, cut: 'winter', kc: 0.8 },
  OSORT: [{ id: 'eins', n: 'Eins', bl: 0, pl: 200, sf: 1, sc: 0.2, alt: 0.3, m: 0.1, h: 260, hl: 20, lager: 'kurz', note: 'Nur für den Test' }],
  OUL: [{ id: 'uv', n: 'Unterlage', w: 'mittelstark', H: 3, R: 1.3, vig: 0.8, cap: 110, ff: 3, stem: 0.9, root: 1, form: 'Hausbaum', note: 'Nur für den Test' }],
  KRONE: { art: 'huelle', profil: [[0, 0.42], [0.2, 0.86], [0.45, 1], [0.72, 0.8], [0.92, 0.42]], lappen: 5, tiefe: 0.09 }, farben: { obst: { col: '@R', unripe: '@Gf', blos: '@Weiss' } }, PFLBUCH: { l: 'Arbor', h: 'nirgends', t: 'Nur für den Test.' } };
NEU.pruefhecke = { HEDGE: { n: 'Prüfhecke', h0: 0.8, rate: 0.4, max: 2, cut: 1.5, leaf: [100, 300], winter: 0.5, t: 'Nur für den Test.' } };
NEU.pruefvogel = { BIRDX: { n: 'Prüfvogel', w: 0.2 }, farben: { 'getier.voegel': { body: '@B', back: '@B', belly: '@Weiss', head: '@B', beak: '@Or', ring: '@Or', tail: '@B' } } };
NEU.pruefbank = { DEKO_KAT: { n: 'Prüfbank', desc: 'Nur für den Test.', unlock: '', r: 0.8, s: 1, bau: 'gelbebank', std: { n: 'Prüfbank', c: TOPF.ocker, c2: TOPF.stroh } } };`;
const PRUEF = Object.keys(PAKET);
const GEMISCHT = PRUEF.filter((k) => PAKET[k].includes('gelaende: {')); // mit Bausteinen im Gelände
const istPruef = (k) => PRUEF.includes(k);
// Marken im gebauten Skript: Pakete vor dem Anlegen, Standorte hinten an LOCS. felder: { Region: 'feld: Wert, …' } überschreibt für einen Test
const M1 = 'Object.keys(REGDEF).forEach((k) => { REGIONS[k] = REGDEF[k](REGIONS.sued); });', M2 = 'Object.values(LOCS).forEach((l) => { l.reg = ', M0 = 'const NEU = {};';
const einbauen = (js, felder = {}) => {
  for (const m of [M0, M1, M2]) if (js.split(m).length !== 2) throw new Error('Prüfregionen: Marke im Skript nicht genau einmal gefunden: ' + m);
  const pak = PRUEF.map((k) => `REGDEF.${k} = (S) => ({ ...REGDEF.jp(S), wip: false, momente: [[60, 'Eins'], [150, 'Zwei'], [240, 'Drei'], [330, 'Vier']], n: '${k}', loc0: '${k}', g0: () => ({ ...REGDEF.lig(S).g0(), loc: '${k}' }), ${PAKET[k]}${felder[k] ? ', ' + felder[k] : ''} });`).join('\n');
  const ort = PRUEF.map((k) => `LOCS.${k} = ${JSON.stringify({ n: k, reg: k, lat: ORT[k].lat, lon: ORT[k].lon, tz: ORT[k].tz, pvm: Array(12).fill(3), clim: ORT[k].clim })};${ORT[k].clim ? '' : ` LOCS.${k}.clim = KLIMA.genua;`}`).join('\n');
  return js.replace(M0, () => M0 + NEUES).replace(M1, () => pak + '\n' + M1).replace(M2, () => ort + '\n' + M2);
};
module.exports = { PAKETE, REGIONEN, EIGENE, PRUEF, GEMISCHT, istPruef, jeRegion, einbauen };
