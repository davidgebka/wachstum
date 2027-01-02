// ---------- Farbtopf: die einzige Stelle für Farbwerte ----------
// Alle anderen Dateien nennen Farben beim Namen (TOPF.holz). Wie daraus das Bild wird, steht in docs/stil/palette.md.
// Wert ändern: hier von Hand oder mit  node tools/palette.js --set holz=#7a4a2c  (merkt sich dabei den alten Wert in TOPF_FRUEHER).
const TOPF = {
  papier: '#f5ebd2', sand: '#d9ccb0', schiefer: '#9a9690', kohle: '#2b2422', tinte: '#1c1716',
  creme: '#fae0c8', stroh: '#f0c49b', lehm: '#dba074', bronze: '#b8784e', holz: '#8c5432', dunkelholz: '#543222',
  terrakotta: '#d45c2a', zinnober: '#eb3626', altrosa: '#d98d96', ocker: '#f4c030',
  maigruen: '#9ec466', blattgruen: '#6bb340', waldgruen: '#3d862c', schieferblau: '#3d6597', schnee: '#e8ecee',
  oliv: '#8b9440', meer: '#6fb0b5', indigo: '#2a4468', kirschbluete: '#f0c9c6',
};
// Womit gemischt wird, nie selbst eine Fläche: Schattenstufe (.d), Lichtstufe (.l), Nacht, Weiß und Schwarz zum Aufhellen und Abdunkeln, Licht am Abend
const MISCH = { schatten: '#4a2f52', licht: '#fff6e0', nacht: '#14121a', weiss: '#ffffff', schwarz: '#000000', abendHimmel: '#5c5b8c', abendSonne: '#f2a679' };
// Hauttöne hell bis dunkel: eigene Werte, damit eine neue Holz- oder Sandfarbe niemandem die Haut ändert
const HAUT = ['#fae0c8', '#f0c49b', '#dba074', '#b8784e', '#8c5432', '#543222'];
// Frühere Werte -> Name. Spielstände speichern gewählte Farben als Wert; beim Laden wird daraus der heutige Wert (topfHeute).
const TOPF_FRUEHER = {
};
// Fehlt eine Topffarbe in der Region, springt die erste vorhandene aus dieser Reihe ein; sonst die nächstliegende.
const TOPF_ERSATZ = {
  sand: 'papier', schiefer: 'sand papier', kohle: 'tinte', creme: 'papier', stroh: 'sand lehm papier', schnee: 'papier',
  lehm: 'bronze holz dunkelholz terrakotta', bronze: 'holz dunkelholz lehm terrakotta tinte', holz: 'dunkelholz tinte', dunkelholz: 'holz tinte',
  terrakotta: 'zinnober', zinnober: 'terrakotta', altrosa: 'kirschbluete lehm terrakotta', kirschbluete: 'altrosa lehm papier', ocker: 'lehm kirschbluete',
  maigruen: 'oliv blattgruen waldgruen', blattgruen: 'maigruen oliv waldgruen', waldgruen: 'blattgruen oliv', oliv: 'waldgruen maigruen',
  schieferblau: 'indigo meer', indigo: 'schieferblau meer tinte', meer: 'schieferblau indigo',
};
// Überdruck über alles: Farbe und Deckkraft je Jahreszeit (Tag im Jahr, dazwischen fließend); Tageszeit wird addiert
const UEBERDRUCK = {
  jahr: [[15, '#d5d8d8', 0.17], [115, '#cfe8a4', 0.12], [200, '#fbe88c', 0.12], [300, '#a39f98', 0.15]],
  tief: [0.07, 0.03, 0], abend: [0, 0.008, 0.035],
};
// Alte Farbwerte in einem gespeicherten Garten auf die heutigen umschreiben (o: beliebig verschachtelt)
const topfHeute = (o) => {
  if (typeof o === 'string') { const n = TOPF_FRUEHER[o.toLowerCase()]; return n && TOPF[n] ? TOPF[n] : o; }
  if (o && typeof o === 'object' && Object.keys(TOPF_FRUEHER).length) for (const k in o) o[k] = topfHeute(o[k]);
  return o;
};
