#!/usr/bin/env node
// Schema der Regionspakete (docs/regionen/REGELWERK.md): jedes Feld mit Pflicht, Prüfung und Bedeutung, an einer Stelle.
// Genutzt von tests/check-regions.js und tools/region-db.js. Aufruf von Hand:
//   node tools/region-schema.js            prüft alle Pakete und listet offene Felder
//   node tools/region-schema.js --doc      schreibt die Feldtabelle in docs/regionen/REGELWERK.md neu
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'prototype', 'src', 'js');
const DOC = path.join(ROOT, 'docs', 'regionen', 'REGELWERK.md');
const read = (f) => fs.readFileSync(path.join(JS_DIR, f), 'utf8');

// ---- Prüfer: geben '' zurück oder sagen, was nicht stimmt ----
const P = {
  text: (v) => (typeof v === 'string' && v.trim() ? '' : 'Text erwartet'),
  ja: (v) => (typeof v === 'boolean' ? '' : 'true oder false erwartet'),
  fn: (v) => (typeof v === 'function' ? '' : 'Funktion erwartet'),
  farbe: (v) => (/^#[0-9a-f]{6}$/i.test(v) ? '' : 'Farbe #rrggbb erwartet, nicht ' + JSON.stringify(v))
};
const zahl = (a, b) => (v) => (Number.isFinite(v) && v >= a && v <= b ? '' : `Zahl von ${a} bis ${b} erwartet, nicht ${v}`);
const eins = (...w) => (v) => (w.includes(v) ? '' : `${JSON.stringify(v)} ist unbekannt (erlaubt: ${w.join(', ')})`);
const liste = (f, min = 0) => (v) => (!Array.isArray(v) ? 'Liste erwartet' : v.length < min ? `mindestens ${min} Einträge, es sind ${v.length}` : v.map((x, i) => { const e = f(x); return e && `[${i}] ${e}`; }).find(Boolean) || '');
const spanne = (a, b) => (v) => (Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && v[0] <= v[1] && v[0] >= a && v[1] <= b ? '' : `Spanne [von, bis] zwischen ${a} und ${b} erwartet`);
const raster = (f, m) => (v) => f(v) || (v.every((x) => Number.isInteger(Math.round(x / m * 1e6) / 1e6)) ? '' : `nur Schritte von ${m} m, nicht ${JSON.stringify(v)}: Der Startgarten wird in diesem Raster gewürfelt`);
const momente = (v) => liste((q) => (Array.isArray(q) && q.length === 2 ? TAG(q[0]) || P.text(q[1]) || (q[1].length > 24 ? 'Name zu lang für den Zeitstreifen' : '') : '[Gartentag, Name] erwartet'), 4)(v) || (v.length > 6 ? 'höchstens sechs' : v.some((q, i) => i && q[0] <= v[i - 1][0]) ? 'nicht nach Tagen geordnet' : '');
const eindeutig = (f) => (v) => f(v) || (new Set(v).size === v.length ? '' : 'Eintrag doppelt');
const werte = (f) => (v) => (!v || typeof v !== 'object' || Array.isArray(v) ? 'Objekt erwartet' : Object.entries(v).map(([k, x]) => { const e = f(x); return e && `${k}: ${e}`; }).find(Boolean) || '');
// Objekt mit festen Feldern: „?“ am Namen = freiwillig; unbekannte Namen sind ein Fehler (Tippfehler fallen sonst nie auf)
const obj = (felder, offen) => (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return 'Objekt erwartet';
  for (const [k0, f] of Object.entries(felder)) { const k = k0.replace('?', ''); if (v[k] == null) { if (!k0.endsWith('?')) return `${k} fehlt`; continue; } const e = f(v[k]); if (e) return `${k}: ${e}`; }
  const fremd = offen ? [] : Object.keys(v).filter((k) => !(k in felder) && !(k + '?' in felder)); return fremd.length ? `unbekanntes Feld ${fremd.join(', ')}` : '';
};
// Kataloge aus dem gebauten Spiel, damit Schema und Katalog nicht auseinanderlaufen
const { keys, wert } = require('./kern');
const OFFEN = wert('Object.keys(TANKART).filter((k) => TANKART[k].offen)'); // Regenbecken, die sich ohne Dach füllen
const KALENDER = keys('SEASDEF'), ORTE = wert('Object.entries(LOCS).map(([k, l]) => ({ k, reg: l.reg, lat: l.lat, lon: l.lon, tz: l.tz }))');
const ZIELBRAUCHT = wert('ZIELBRAUCHT'); // Ziel → was es dafür geben muss (88-sammeln.js)
const FESTTEILE = keys('FESTBAU'); // Festschmuck (67t2-festbau.js)
const TIERE = keys('PETSP'); // Haustierarten mit Zeichnung (PETSP, 16-haustiere.js)
const ZEIT = wert('ZEIT'), ZEITKAT = [['kult:', 'CROP'], ['obst:', 'OBST'], ['wald:', 'WALD'], ['tank:', 'TANKART'], ['komp:', 'KOMPART'], ['rank:', 'RANKART'], ['stil:', 'SHEDSTIL'], ['huelle:', 'HUELLE'], ['form:', 'FORM'], ['up:', 'UPS'], ['deko:', 'DEKO_KAT'], ['pet:', 'PETSP'], ['nutz:', 'NUTZ'], ['robo:', 'ROBO']].map(([p, t]) => [p, keys(t)]); // was es wann wo gab (12a-zeit.js)
const NAMEN = eindeutig(liste(P.text, 3));
const GESTEN = ['look', 'scrape', 'stretch', 'phone', 'buch', 'notiz', 'werkzeug', 'ferne']; // Leerlauf-Gesten mit Zeichnung (00n2-puppe-zeichnen.js)
// Farbtopf (00-farbtopf.js): Pakete nennen Farben beim Namen
const TOPF = Object.keys(vm.runInNewContext(read('00-farbtopf.js') + '\nTOPF'));
const topf = eins(...TOPF);
const farben = (v) => {
  const e = obj({ liste: eindeutig(liste(topf, 8)), 'rollen?': werte(topf), horizont: topf, ui: obj({ ton: topf, akzent: topf, gut: topf, gold: topf, wasser: topf, 'haupt?': topf, 'weg?': topf, 'eilt?': topf, 'wahl?': topf, 'fokus?': topf }),
    abstrakt: obj({ farben: eindeutig(liste(topf, 4)), rasen: topf, horizont: topf, 'rollen?': werte(topf) }), kleid: obj({ top: eindeutig(liste(topf, 6)), pantsC: eindeutig(liste(topf, 6)), boots: eindeutig(liste(topf, 6)) }) })(v);
  if (e) return e; if (v.liste.length > 12) return 'liste: höchstens 12 Farben';
  const fremd = [v.horizont, ...Object.values(v.rollen || {}), ...Object.values(v.ui), ...v.abstrakt.farben, ...Object.values(v.kleid).flat()].find((n) => !v.liste.includes(n)); if (fremd) return `${fremd} steht nicht in liste`;
  const da = [v.abstrakt.rasen, v.abstrakt.horizont].find((n) => !v.abstrakt.farben.includes(n)); return da ? `abstrakt: ${da} steht nicht in farben` : '';
};
const TAG = zahl(1, 366);
const tier = (v) => obj({ sp: eins(...TIERE), n: P.text }, true)(v);

// ---- Felder. pf: 'alle' (jedes Paket, auch wip) | 'live' (spielbar) | 'frei' (freiwillig); eigen: spielbare Regionen außer
// Süddeutschland brauchen einen eigenen Wert, geerbt gilt nicht; ab: Etappe, die das Feld füllt, bis dahin nur ein Hinweis ----
// Was fehlen darf (Etappe Y5) und woran man es im Paket erkennt; für alles Fehlende steht in `grund` ein Satz
const FEHLT = {
  rasen: (R) => R.can && !R.can.lawn, strom: (R) => R.can && !R.can.power, hahn: (R) => R.can && !R.can.tap, huette: (R) => R.shedStyle === 'kiste', igel: (R) => R.fauna && !R.fauna.schnecke,
  kompost: (R) => leer(R.komposte), speicher: (R) => leer(R.tanks), baeume: (R) => leer(R.trees), hecken: (R) => leer(R.hedges), katzen: (R) => leer(R.cats), tiere: (R) => R.pets && leer(R.pets.arten)
};
const leer = (v) => Array.isArray(v) && !v.length;
const SCHEMA = {
  // Rahmen
  n: { g: 'Rahmen', pf: 'alle', eigen: 1, f: P.text, t: 'Name der Region auf Deutsch, nie ein Land oder eine Stadt; gleich `de` auf der Weltkarte (`WELT_REG`), dort stehen auch `local` (Landessprache) und `land`' },
  wip: { g: 'Rahmen', pf: 'frei', f: P.ja, t: '`true` = im Bau, in keinem Menü wählbar; erst auf `false`, wenn der Validator grün ist' },
  gardenName: { g: 'Rahmen', pf: 'live', eigen: 1, f: P.text, t: 'Name des Startgartens' },
  loc0: { g: 'Rahmen', pf: 'alle', eigen: 1, f: P.text, t: 'Standort des Startgartens (Schlüssel aus `LOCS`)' },
  startTag: { g: 'Rahmen', pf: 'frei', eigen: 1, f: zahl(1, 75), t: 'Erster Tag der Rechnung im Jahr, Standard 75 (Mitte März). Er darf höchstens fünf Tage nach dem ersten Säfenster (`win`) liegen, sonst wächst die frühe Saat nicht' },
  treibhaus: { g: 'Rahmen', pf: 'frei', eigen: 1, f: obj({ waerme: obj({ einheiten: zahl(3, 8), start: liste(zahl(0, 4), 3) }), 'leuchten?': P.ja, lampen: obj({ stunden: zahl(8, 80), stufe: zahl(0, 3) }), licht: liste(zahl(0, 60), 12), 'anbau?': werte(liste((v) => (Array.isArray(v) ? (v.length === 2 && v[0] < 1 && v[1] > 0 && v[1] < 1.5 ? '' : '[Tag vor dem Jahr, Anteil] erwartet') : zahl(1, 340)(v)), 1)), 'ausfall?': P.ja, 'rinne?': P.ja, 'arm?': P.ja, 'topf?': P.ja }), t: 'Beheiztes Glashaus (`29t-treibhaus.js`, braucht `gelaende.innen`): `waerme` = Einheiten heißes Wasser am Tag und Anfangsverteilung auf Luft, Boden und heißen Topf, `lampen` = Lampenstunden am Tag für alle Beete und Stufe neuer Beete, `licht` = Licht unter Glas in mol je m² und Tag je Monat; `anbau` = Pflanztage je Kultur im Startgarten, auch vor Jahresbeginn; `ausfall`, `rinne`, `arm`, `topf` schalten Stromausfall, Hydroponik, Roboterarm und heißen Topf frei' },
  jahrAb: { g: 'Rahmen', pf: 'frei', eigen: 1, f: zahl(1, 12), t: 'Monat, in dem das Gartenjahr beginnt: 1 (Standard) oder 7 auf der Südhalbkugel. Alle Tageszahlen im Paket sind Gartentage ab diesem Monat (mit 7 ist Tag 1 der 1. Juli, also Winter); Zwölferlisten (Klima, `pvm`, Vögel `p`) stehen immer von Januar bis Dezember' },
  nordjahr: { g: 'Rahmen', pf: 'frei', eigen: 1, f: P.ja, t: '`true`, wenn `jahrAb: 7` auf der Nordhalbkugel gilt (z. B. Sahel): `mj()` dreht dann Monatsnamen in Kerntexten **nicht** um sechs Monate' },
  hitzeplus: { g: 'Pflanzen', pf: 'frei', eigen: 1, f: werte(zahl(0, 12)), t: 'Hitzetoleranz-Zuschlag in °C je Kultur für angepasste Sorten heißer Gegenden (addiert auf `HEAT[k]` in `40-simulation.js`)' },
  seas: { g: 'Rahmen', pf: 'frei', eigen: 1, f: obj(Object.fromEntries(KALENDER.map((k) => [k + '?', zahl(0, 367)]))), t: 'Eigene Termine im Kalender (Namen aus `SEASDEF`, `47-jahreszeiten.js`), vor allem Brauch und Regeln. `regenVon` und `regenBis` ersetzen die aus dem Klima gerechnete Regenzeit; `eisVon: 0, eisBis: 0` streicht die Eisheiligen' },
  jahr: { g: 'Rahmen', pf: 'live', eigen: 1, f: zahl(-3000, 2100), t: 'Jahr, in dem der Garten beginnt (E10, E33): steht in der Datumszeile und entscheidet mit `welt`, was es hier gibt (`ZEIT` in `12a-zeit.js`)' },
  welt: { g: 'Rahmen', pf: 'live', eigen: 1, f: eins(...wert('WELTGEGEND')), t: 'Weltgegend für „gibt es ab“ (`WELTGEGEND` in `12a-zeit.js`). Eine neue Weltgegend braucht erst Einträge im Katalog; der Validator nennt die Lücken' },
  intro: { g: 'Rahmen', pf: 'live', eigen: 1, f: (v) => (Array.isArray(v) && v.every((q) => Array.isArray(q) && q.length === 2) ? '' : 'Liste [Titel, Text] erwartet'), t: 'Einstieg beim ersten Besuch: zwei Schritte [Titel, Text], was hier anders ist. Der letzte Schritt kommt von selbst und nennt `ziel`' },
  ziel: { g: 'Rahmen', pf: 'live', eigen: 1, f: (v) => (typeof v === 'string' && v.length > 20 && v.length < 130 ? '' : 'ein Satz mit 20 bis 130 Zeichen erwartet'), t: 'Worum es in diesem Garten geht, ein bis zwei kurze Sätze: steht in der Begrüßung und auf der Weltkarte. Das Maß dazu kommt aus `ZWECK`' },
  // Schalter und Profile
  can: { g: 'Schalter', pf: 'live', f: obj({ lawn: P.ja, power: P.ja, tap: P.ja }), t: 'Schalter: `lawn` Rasen und Mähen, `power` Strom (woher: `strom`), `tap` Wasserhahn als Rückfall. Abfrage nur über `regCan(…)`' },
  grund: { g: 'Schalter', pf: 'frei', eigen: 1, f: obj(Object.fromEntries(Object.keys(FEHLT).map((k) => [k + '?', P.text]))), t: 'Warum es etwas hier nicht gibt, je ein deutscher Satz; Pflicht für alles, was fehlt (`rasen`, `strom`, `hahn`, `huette`, `kompost`, `speicher`, `baeume`, `hecken`, `katzen`, `tiere`). Steht im Spiel unter „Bauen“' },
  erweiterung: { g: 'Schalter', pf: 'live', eigen: 1, f: obj({ n: P.text, t: P.text, seite: eins('O', 'N', 'S', 'W'), m: zahl(2, 10), 'mal?': zahl(1, 5), bild: eins(...keys('LANDBILD')), 'wald?': eins(...keys('WALD')), 'baum?': eins(...keys('OBST')), 'baumN?': zahl(1, 10), schritte: (v) => (Array.isArray(v) && v.length === 4 && v.every((s) => Array.isArray(s) && ['any', 'frost', 'dry'].includes(s[0]) && s[1] >= 1 && s[1] <= 10 && typeof s[2] === 'string' && s[2].length <= 30 && (s[3] == null || s[3] > 0)) ? '' : 'vier Abschnitte [Regel, Tage, Name] erwartet') }), t: 'Neues Land ab dem zweiten Gartenjahr: Seite, Breite in Metern und vier Arbeitsabschnitte (`29b-land.js`), am Kanal mit Litern Schlamm als vierter Angabe; `wald` = Baum, der dabei an die Kante kommt; `baum` / `baumN` = alte Obstbäume, die auf dem neuen Stück schon stehen' },
  wege: { g: 'Bauten', pf: 'live', eigen: 1, f: liste(obj({ k: (v) => (/^[a-z]{2,12}$/.test(v) ? '' : 'Kürzel aus Kleinbuchstaben erwartet'), n: P.text, t: P.text, bild: eins(...keys('WEGMALER').filter((k) => k !== 'flach')), 'wo?': eins('innen', 'aussen'), f: liste(P.farbe, 2) }), 2), t: 'Beläge für selbst angelegte Wege (`29w-wege.js`), mindestens zwei, wie es sie dort und damals gab: `n` Name im Menü, `t` ein Satz, `bild` Muster aus `WEGMALER`, `f` Farben, `wo` nur unter Glas oder nur draußen' },
  wind: { g: 'Schalter', pf: 'frei', eigen: 1, f: obj({ n: P.text, aus: eins('N', 'O', 'S', 'W'), t: P.text, say: liste(P.text, 3) }), t: 'Kalter, trockener Wind der Gegend (`39b-wind.js`): Name, Windseite, Erklärung, Gedanken der Figur in ihrer Sprache. Wie oft er weht, steht am Standort (`KLIMA…wind`, Windlagen je Monat)' },
  strom: { g: 'Schalter', pf: 'frei', f: eins('solar', 'netz'), t: 'Woher der Strom kommt: `solar` Module auf dem Dach mit Akku (Standard), `netz` fester Anschluss am Haus. Gar keinen Strom gibt es mit `can.power: false`. Abfrage nur über `stromArt()`' },
  water: { g: 'Schalter', pf: 'live', f: obj({ quellen: liste(obj({ k: P.text, n: P.text, art: eins('regen', 'leitung', 'bach', 'hydrant', 'kanal'), foerder: eins('selbst', 'keine'), t: P.text }, true), 1), geraete: liste(obj({ k: P.text, n: P.text, foerder: eins('hand', 'strom', 'selbst'), eff: zahl(0.3, 2), quellen: liste(P.text, 1) }, true), 1) }), t: 'Wasserquellen und Gießgeräte mit Wirkungsgrad; `art: bach` oder `hydrant` ersetzt das Leitungswasser als zweite Quelle, `becken` (Liter, offene m²) ist ein Überlaufbecken oberhalb des Speichers' },
  tanks: { g: 'Schalter', pf: 'live', f: eindeutig(liste(eins(...keys('TANKART')))), t: 'Regenspeicher von Anfang an (Katalog `TANKART`), der erste steht im Startgarten; alle anderen ab Jahr 2. `[]` = hier gibt es keinen' },
  rankhilfen: { g: 'Bauten', pf: 'live', f: eindeutig(liste(eins(...keys('RANKART')), 1)), t: 'Rankhilfen von Anfang an (Katalog `RANKART`); alle anderen ab Jahr 2' },
  komposte: { g: 'Bauten', pf: 'live', f: eindeutig(liste(eins(...keys('KOMPART')))), t: 'Kompost-Bauarten von Anfang an (Katalog `KOMPART`), die erste steht im Startgarten; alle anderen ab Jahr 2. `[]` = hier gibt es keinen' },
  nachbarn: { g: 'Figur', pf: 'frei', eigen: 1, f: liste(obj({ id: P.text, n: P.text, wer: P.text, t: P.text, ab: zahl(0, 12), 'klein?': P.ja, 'fenster?': (v) => (v === 'oma' || Number.isInteger(v) ? '' : 'Fensternummer oder oma'), 'isst?': liste(P.text, 1), mag: eindeutig(liste(eins(...keys('CROP')), 2)), dank: liste((v) => (v && ['mat', 'karren', 'samen', 'kabel', 'schlamm'].includes(v.art) ? '' : 'art: mat, karren, samen, kabel oder schlamm'), 3), say: obj({ gruss: liste(P.text, 2), wunsch: liste(P.text, 2), danke: liste(P.text, 2) }), 'chr?': (v) => (v && typeof v === 'object' ? '' : 'Objekt erwartet') }), 1), t: 'Feste Nachbarn (`28t-nachbarn.js`): wer sie sind, ab wie vielen Beeten sie kommen, was sie sich wünschen, was sie nach 1, 3 und 6 Geschenken mitbringen, was sie in der Landessprache sagen' },
  patina: { g: 'Garten', f: obj({ 'moos?': zahl(0, 1.5), 'flechte?': zahl(0, 1.5) }), t: 'Wie gern Moos und Flechten mit den Jahren auf Steinen, Dächern und Stämmen wachsen (`29z-alter.js`); ohne Eintrag 0.7 und 0.5' },
  wildnis: { g: 'Pflanzen', pf: 'live', eigen: 1, f: obj({ n: P.text, t: P.text, wo: P.text, p: liste(obj({ b: eins('gras', 'dolde', 'korb', 'kerze', 'stern', 'farn', 'rohr', 'matte', 'busch', 'stein', 'holz'), c: liste(topf, 2), h: zahl(0.04, 1.6), n: zahl(0.1, 16), 'ab?': zahl(1, 10), 'bl?': liste(TAG, 2) }), 4) }), t: 'Die wilde Ecke (`29y-wildnis.js`): Name, ein, zwei Sätze, Ort für den Satz „Wohnt …“ (`wo`) und was dort von selbst wächst: Bauart `b` aus `WILDMAL`, Farben [Kraut, Blüte, Mitte], Höhe in Metern, Anzahl je m², `ab` erst nach so vielen Jahren, `bl` Blüte in Kalendertagen' },
  haendler: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ n: P.text, t: P.text, bild: eins('karren', 'rad', 'kiepe', 'laster'), say: liste(P.text, 3), chr: (v) => (v && typeof v === 'object' ? '' : 'Aussehen erwartet') }), t: 'Wer hier mit Tauschware vorbeikommt (`88e-ereignisse.js`): Name, ein, zwei Sätze, Gepäck (`bild`), Rufe in der Landessprache, Aussehen wie bei Nachbarn' },
  zug: { g: 'Tiere', pf: 'live', eigen: 1, f: obj({ n: P.text, t: P.text, w: liste((v) => (Array.isArray(v) && v[0] >= 1 && v[1] > v[0] && v[1] <= 361 ? '' : '[von, bis, 1 = nach Norden] erwartet'), 1), farben: liste(topf, 3), hals: zahl(3, 18), 'kopf?': topf, 'schnabel?': zahl(1, 12), 'beine?': P.ja, 'g?': zahl(0.4, 1.4), 'vogel?': P.text }), t: 'Zugvögel, die im Keil über den Garten ziehen: Mehrzahl, ein Satz, Zeitfenster in Kalendertagen, Farben [Körper, Flügel, Spitzen], Halslänge; `vogel` = Art im Vogelbuch, die ein Tipp einträgt' },
  besuch: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ zaun: zahl(1, 27), 'helfer?': zahl(1, 4), 'say?': liste(P.text, 3) }), t: 'Wie belebt der Garten ist, passend zum Ort: `zaun` = an so vielen Tagen in vier Wochen steht jemand am Zaun (Gärten an Straße und Kanal haben eigene Passanten und Boote), `helfer` = so viele Leute packen höchstens gleichzeitig mit an (`85zi-mithilfe.js`), `say` = ihre Rufe in der Landessprache' },
  nbPause: { g: 'Figur', pf: 'frei', f: zahl(5, 90), t: 'Ruhezeit in Tagen zwischen zwei Nachbarwünschen (Standard: `NBPAUSE` = 9 Tage; ruhige Regionen nutzen 27)' },
  schlamm: { g: 'Pflanzen', pf: 'frei', eigen: 1, f: obj({ fahrt: zahl(10, 500), beet: zahl(1, 30), max: zahl(50, 2000), t: P.text, 'gast?': obj({ n: P.text, t: P.text }) }), t: 'Schlamm aus dem Kanal statt Kompost (`28zb-schlamm.js`): Liter je Bootsfahrt, Liter je m² Beet, Platz am Ufer; `gast` = Tier, das sich im klaren Wasser zeigt (`67zc-axolotl.js`). Braucht `gelaende.kanal`' },
  traenke: { g: 'Schalter', pf: 'frei', eigen: 1, f: obj({ nacht: zahl(50, 2000), beckenMax: zahl(100, 5000), beckenGross: zahl(200, 10000), wunsch: liste(zahl(0, 1000), 12), eff: spanne(0.3, 1.0), leckTage: zahl(7, 90), stoss: liste(spanne(0, 24), 1), t: P.text }), t: 'Wasser teilen zwischen Beeten und Viehtränke (`28zd-traenke.js`): `nacht` = nächtlicher Zufluss in Litern, `beckenMax`/`beckenGross` = Fassungsvermögen, `wunsch` = täglicher Wunsch der Tränke (Jan–Dez, Liter), `eff` = [undicht, dicht], `leckTage` = Tage bis zum nächsten Schlauchleck, `stoss` = Stoßzeiten [[von, bis], …]' },
  markt: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ n: P.text, t: P.text, alle: zahl(2, 31), platz: zahl(2, 60), waren: werte(obj({ n: P.text, preis: zahl(1, 60), t: P.text, frei: liste((q) => (Array.isArray(q) && q[0] > 0 && keys('UNLOCKS').includes(q[1]) ? '' : '[Stück, Kennung aus UNLOCKS] erwartet')) })), stufen: liste((q) => (Array.isArray(q) && q[0] > 0 && q[1] && q[2] ? '' : '[Körbe, was, Satz] erwartet'), 4) }), t: 'Mit dem Boot zum Markt als Zweck der Ernte (`28zc-markt.js`): alle wie viele Tage Markt ist, Körbe im Boot, Waren mit Preis in Körben und was sie freischalten, `stufen` nach getauschten Körben. Braucht `gelaende.kanal`' },
  tisch: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ n: P.text, schild: P.text, t: P.text, stufen: liste((v) => (Array.isArray(v) && v[0] > 0 && v[1] && v[2] ? '' : '[Teller, wen, Satz] erwartet'), 4), say: liste(P.text, 4), decken: liste(P.text, 3) }), t: 'Tisch am Zaun (`28u-tisch.js`): Zweck der Ernte, Stufen nach Tellern im Jahr. Braucht eine Straße und `kueche`' },
  kisten: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ n: P.text, ort: P.text, t: P.text, von: TAG, bis: TAG, stufen: liste((q) => (Array.isArray(q) && q[0] > 0 && q[1] && q[2] ? '' : '[Kisten, wen, Satz] erwartet'), 4), spar: liste(zahl(1, 999), 1), say: liste(P.text, 4) }), t: 'Frische Kisten in der dunklen Zeit als Zweck der Ernte (`28z-kisten.js`): `von`, `bis` erster und letzter Tag, `stufen` [Kisten in einem Winter, wen das versorgt, ein Satz], `spar` Marken in Kisten je 100 kWh, jede bringt mehr Lampenstunden. Braucht `treibhaus`' },
  vorrat: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ n: P.text, t: P.text, von: TAG, bis: TAG, stufen: liste((q) => (Array.isArray(q) && q[0] > 0 && q[1] && q[2] ? '' : '[Tage, bis wohin, Satz] erwartet'), 4), platz: (v) => (v && Object.keys(v).length && Object.values(v).every((q) => Array.isArray(q) && q[0] && q[1]) ? '' : '{ art: [Name, Satz] } erwartet'), say: liste(P.text, 4) }), t: 'Mit eigenem Vorrat durch den Winter als Zweck der Ernte (`28y-vorrat.js`): `von`, `bis` erster und letzter Wintertag, `stufen` [Tage, bis wohin das reicht, ein Satz], `platz` Ausbau je Art. Braucht `haltbar` mit `mahl`' },
  mauern: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ n: P.text, t: P.text, stufen: liste((q) => (Array.isArray(q) && q[0] > 0 && q[1] && q[2] ? '' : '[Meter, was, Satz] erwartet'), 4), say: liste(P.text, 4), richten: liste(P.text, 3) }), t: 'Verfallene Trockenmauern mit Helfern wieder aufbauen als Zweck der Ernte (`28w-mauern.js`): `stufen` [Meter, was dann wieder steht, ein Satz]. Braucht einen Hang im Norden (`gelaende.mauer.N`)' },
  sorten: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: (v) => { const bad = obj({ n: P.text, t: P.text, start: liste(P.text, 1), stufen: liste((q) => (Array.isArray(q) && q[0] > 0 && q[1] && q[2] ? '' : '[Gärten, wer, Satz] erwartet'), 4), say: liste(P.text, 4), liste: liste(obj({ id: P.text, k: eins(...keys('SAMREIF')), n: P.text, d: zahl(-40, 40), y: zahl(0.3, 2), 'bl?': zahl(0, 2), 'rk?': zahl(0, 1), 's1?': zahl(0.1, 4), kurz: P.text, her: P.text, t: P.text }), 4), gaerten: liste(obj({ id: P.text, n: P.text, mag: liste(P.text, 1), gibt: P.text }), 4) })(v); if (bad) return bad; const da = new Set(v.liste.map((s) => s.id)), fehlt = v.start.concat(v.gaerten.map((q) => q.gibt)).filter((id) => !da.has(id)); return da.size !== v.liste.length ? 'Kennung doppelt' : fehlt.length ? 'unbekannte Sorte: ' + fehlt : ''; }, t: 'Alte Sorten weitergeben als Zweck der Ernte (`28x-sorten.js`): `liste` mit belegter Herkunft (`her`) und Geschichte (`t`), Quellen in `docs/modell.md`; `d`, `y`, `bl`, `rk` wie in `VAR`; `gaerten` im Ort, was sie suchen (`mag`) und welche Sorte sie zurückgeben (`gibt`); `stufen` [Gärten, wer die Sorten dann kennt, ein Satz]' },
  kueche: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: (v) => { const bad = Object.entries(v || {}).find(([, e]) => !(Array.isArray(e) && e.length === 3 && e.slice(0, 2).every((L) => Array.isArray(L) && L.length >= 3) && e[0].filter((q) => /\d/.test(q)).length >= 2 && /\w\.\w/.test(e[2]))); return bad ? `${bad[0]}: [Zutaten mit Mengen, Schritte, geprüfte Quelle] erwartet` : ''; }, t: 'Zum Nachkochen zu Hause: je Kennung aus `recipes` Zutaten mit Mengen für vier Personen, Schritte in eigenen Worten und die Quelle, an der beides geprüft ist (steht nicht im Spiel)' },
  passanten: { g: 'Figur', pf: 'frei', eigen: 1, f: liste(P.text, 6), t: 'Was Leute auf dem Bürgersteig sagen, in der Landessprache' },
  schutt: { g: 'Bauten', pf: 'frei', eigen: 1, f: obj({ karre: liste(zahl(0, 200), 2), tag: zahl(1, 9) }), t: 'Schutt im Startgarten (`28s-schutt.js`): Ziegel und Bretter je Karre, Karren am Tag von Hand. Die Haufen stehen in `g0().schutt`' },
  feigePacken: { g: 'Pflanzen', pf: 'frei', eigen: 1, f: P.ja, t: 'Feigen werden im Winter eingepackt (nur Bild)' },
  pacht: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ kurz: P.text, t: P.text }), t: 'Pachtvertrag als Ziel, sobald Schutt weg, genug Beete da und Nachbarn beschenkt sind (`67t-blockfest.js`)' },
  altboden: { g: 'Pflanzen', pf: 'frei', eigen: 1, f: obj({ ertrag: zahl(0.2, 1), stoff: P.text, t: P.text }), t: 'Belasteter Boden: Anteil am Ertrag in Bodenbeeten, Schadstoff und Erklärung. Blatt- und Wurzelgemüse zählt dort nicht als Ernte, Hochbeete lösen das' },
  robo: { g: 'Tiere', pf: 'frei', eigen: 1, f: werte(obj({ 'names?': liste(P.text, 1) })), t: 'Roboter, die man hier bauen kann, Schlüssel aus `ROBO` (`28r-roboter.js`), dazu Namensvorschläge. Nur wo Strom und Zeit es hergeben (`ZEIT`, `robo:…`); Regionen der Vergangenheit schreiben `{}`' },
  wald: { g: 'Pflanzen', pf: 'live', eigen: 1, f: werte(obj({ 'n?': P.text, 't?': P.text })), t: 'Bäume ohne Obst zur Wahl, Schlüssel aus `WALD` (`28m-wald.js`), dazu freiwillig eigener Name und Satz' },
  huelle: { g: 'Bauten', pf: 'live', eigen: 1, f: obj(Object.fromEntries(['kasten', 'tunnel', 'haus'].map((k) => [k, obj({ 'n?': P.text, 't?': P.text, 'form?': eins('glas', 'rohr'), farbe: topf, 'sockel?': topf })]))), t: 'Frühbeet, Folientunnel und Gewächshaus (`28h-huelle.js`): Farbe des Rahmens, dazu freiwillig eigener Name, Satz, `form` des Hauses (`glas` oder `rohr` mit Folie) und Farbe des Sockels' },
  waterCap: { g: 'Schalter', pf: 'frei', f: zahl(50, 20000), t: 'Fassungsvermögen des Speichers in Litern, sonst nach Ausbau' },
  roofCatch: { g: 'Schalter', pf: 'frei', f: zahl(0, 1), t: 'Anteil des Dachregens, der im Speicher ankommt' },
  view: { g: 'Schalter', pf: 'live', eigen: 1, f: obj({ az: zahl(0, 360) }), t: 'Startkamera: Blickrichtung mit freier Sicht auf die Beete' },
  g0: { g: 'Schalter', pf: 'live', eigen: 1, f: P.fn, t: 'Startgarten: Grundstücksgröße (`lawn.w/d`), Wege, Beete, Bäume, Kompost, Schuppen, `deko`' },
  veraltet: { g: 'Schalter', pf: 'frei', f: P.fn, t: 'Sehr alte Spielstände erkennen, die neu beginnen müssen: `(Garten) => ja/nein`' },
  start: { g: 'Schalter', pf: 'live', f: obj({ w: raster(spanne(4, 24), 0.5), d: raster(spanne(4, 20), 0.5), beete: spanne(1, 8), baeume: spanne(0, 6), abstand: zahl(0.2, 2), weg: zahl(0.3, 1.5), suedfrei: P.ja, 'deko?': P.ja, 'pflanzen?': werte(obj({ 'name?': P.text, rows: liste(P.text, 1) })) }), t: 'Regeln für erzeugte Startgärten: Spannen für Breite und Tiefe (nur halbe Meter), Zahl der Beete und Bäume, Mindestabstand, Wegbreite, `suedfrei` = nichts Hohes südlich der Beete, `pflanzen` = je Beet des Startgartens eine ruhigere Bepflanzung (zusammen höchstens 8 Kulturen), `deko` = Deko des Startgartens bleibt, weil sie den Ort ausmacht' },
  // Pflanzen
  trees: { g: 'Pflanzen', pf: 'live', eigen: 1, f: eindeutig(liste(P.text)), t: 'Obstarten aus `OBST`, mindestens zwei oder `[]` = hier wächst kein Baum' },
  crops: { g: 'Pflanzen', pf: 'live', eigen: 1, f: eindeutig(liste(P.text, 10)), t: 'Kulturen aus `PLAN`' },
  gaeste: { g: 'Pflanzen', pf: 'live', eigen: 1, f: werte((v) => (v === 1 || (typeof v === 'string' && v.trim()) ? '' : spanne(1, 366)(v))), t: 'Pflanzen anderer Regionen (`28g-gaeste.js`): Saatfenster, 1 für Obstbäume, oder ein Satz, warum sie hier nicht gedeihen. Jede fremde Pflanze braucht einen Eintrag' },
  win: { g: 'Pflanzen', pf: 'live', eigen: 1, f: werte(liste(TAG, 2)), t: 'Saat- und Pflanzfenster je Kultur (Tag im Jahr)' },
  cropNames: { g: 'Pflanzen', pf: 'frei', f: werte(P.text), t: 'Namen der Kulturen in der Landessprache, für Sprechblasen' },
  hedges: { g: 'Pflanzen', pf: 'live', eigen: 1, f: eindeutig(liste(P.text)), t: 'Hecken zur Wahl; `[]` = hier wächst keine' },
  // Tiere
  birds: { g: 'Tiere', pf: 'alle', f: liste(obj({ k: P.text, n: P.text, p: liste(zahl(0, 1), 12), wo: eins('boden', 'sitz', 'stamm', 'luft', 'wasser'), pt: zahl(1, 3), t: P.text }, true), 15), t: 'Mindestens 15 Vogelarten mit Monatskurve und Rollen `wurm`, `laus`, `beere`' },
  birdCalls: { g: 'Tiere', pf: 'live', eigen: 1, f: liste((c) => P.text(typeof c === 'string' ? c : c.k), 4), t: 'Vogelstimmen aus `CALLK`' },
  fauna: { g: 'Tiere', pf: 'live', eigen: 1, f: werte(obj({ k: P.text, n: P.text, t: P.text }, true)), t: 'Wildtiere nach Rolle (`schnecke`, `mauer`, `laut` …)' },
  pilze: { g: 'Pflanzen', pf: 'frei', f: eindeutig(liste(P.text)), t: 'Schlüssel der Wildpilze aus `PILZ_ARTEN` (`00-neu-pilze.js`), die hier wachsen' },
  tiere: { g: 'Tiere', pf: 'frei', f: eindeutig(liste(P.text)), t: 'Schlüssel der entdeckbaren Gartentiere aus `TIER_ARTEN` (`00-neu-tiere.js`), die hier leben' },
  tierLat: { g: 'Tiere', pf: 'frei', f: werte(P.text), t: 'Regionale wissenschaftliche Namen für geteilte Vogel-, Tier- oder Wildgast-Schlüssel (`wild` = Wildgast)' },
  wild: { g: 'Tiere', pf: 'frei', eigen: 1, f: obj({ k: P.text, n: P.text, t: P.text }), t: 'Wilder Gast mit Hunger: `k` = cinghiale, kaninchen oder saru (`WILDART` in `41-schaeden.js`, Bild `67b-wildschwein.js`); fehlt das Feld, kommt keiner' },
  unkraut: { g: 'Pflanzen', pf: 'live', eigen: 1, f: obj({ stark: zahl(0.3, 2), arten: liste(obj({ n: P.text, form: eins('teppich', 'kraut', 'gras', 'schaft'), c: topf, von: TAG, bis: TAG, t: P.text }), 2) }), t: 'Unkraut in den Beeten (`28c-unkraut.js`): `stark` = Wuchs gegenüber Süddeutschland, `arten` mit Wuchsform, Farbe und Jahreszeit' },
  cats: { g: 'Tiere', pf: 'live', eigen: 1, f: liste(obj({ id: P.text, n: P.text, fell: P.text, ch: P.text, dig: zahl(0, 3), p: zahl(1, 100), t: P.text })), t: 'Nachbarskatzen, die zu Besuch kommen; `[]` = keine' },
  pets: { g: 'Tiere', pf: 'live', eigen: 1, f: obj({ arten: eindeutig(liste(eins(...TIERE))), 'rassen?': eindeutig(liste(eins(...keys('HUNDRASSE')))), start: liste(tier), def: werte((v) => (v && P.text(v.n) === '' ? '' : 'n fehlt')), names: werte(NAMEN), 'besuch?': eindeutig(liste(eins(...TIERE))) }), t: 'Haustiere: erlaubte `arten`, `rassen` = Hunderassen zur Auswahl (`HUNDRASSE`), Startliste, Voreinstellung, Namenslisten je Art, `besuch` = erlaubte Besuchstiere' },
  // Figur
  frei: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ n: P.text, was: eindeutig(liste(eins(...keys('UNLOCKS')))) }), t: 'Kleider und Tiere, die hier zu Hause sind: von Anfang an frei, in anderen Regionen ab Jahr 2 (`UNLOCKS` mit `heimat`); `n` = Ort im Hinweis' },
  chr: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ hats: liste(P.text), regen: obj({ farbe: topf, schnitt: eins('knebel', 'wachs', 'anzug', 'matte'), stiefel: topf }), 'def?': werte(() => ''), 'pool?': werte(() => '') }), t: 'Kopfbedeckungen, Regenkleidung `regen` (Farbe, Schnitt, Stiefel), Standardkleidung `def` und Auswahl-Pools `pool` für örtliche Vorschläge' },
  names: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ figur: NAMEN }), t: 'Namensliste der Figur für den Namenswürfel, passend zu Region und Zeit' },
  schneemann: { g: 'Figur', pf: 'frei', f: obj({ kugeln: zahl(2, 3) }), t: 'Schneemann aus zwei oder drei Kugeln; fehlt das Feld, sind es drei (`91d-winter-wasser.js`)' },
  gesten: { g: 'Figur', pf: 'live', f: liste(obj({ k: eins(...GESTEN), 'p?': zahl(0, 1), 'von?': zahl(0, 24), 'bis?': zahl(0, 24), 'wetter?': eins('trocken', 'regen', 'heiss', 'kalt'), 'ort?': eins('beet', 'baum', 'schuppen', 'sitz') }), 2), t: 'Leerlauf-Gesten mit Gewicht `p`, Uhrzeit `von`/`bis`, Wetter und Ort. Handy (`phone`) nur in der Gegenwart (E10)' },
  gefaess: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ beet: eins(...keys('GEFAESS')), baum: eins(...keys('GEFAESS')) }), t: 'Worin geerntet wird: im Beet und vom Baum (Katalog `GEFAESS`, 82g-gefaess.js); zu sehen an der Figur, in den Zeichen und vor dem Schuppen' },
  pause: { g: 'Figur', pf: 'live', eigen: 1, f: obj({ n: P.text, kopf: P.text, ort: liste(P.text, 1), heiss: liste(P.text, 1), regen: liste(P.text, 1), schatten: zahl(10, 45), dauer: spanne(5, 300), essen: liste(P.text, 1), trinken: liste(P.text, 1), sprueche: liste(P.text, 3), 'nur?': werte(P.text) }), t: 'Pause: Orte, Essen und Trinken (`RASTDRAW`), Dauer, Sprüche; `nur`: Sprüche (Nummer ab 0), die nur im `schatten`, wenn es `warm` ist oder an einem Platz passen' },
  // Bauten und Ausstattung
  shed: { g: 'Bauten', pf: 'live', eigen: 1, f: obj({ wall: liste(P.text, 1), roof: liste(P.text, 1), cover: liste(P.text, 1), door: liste(P.text, 1), win: liste(P.text, 1), col: obj({ wall: liste((c) => (c === null ? '' : P.farbe(c)), 1), roof: liste((c) => (c === null ? '' : P.farbe(c)), 1), door: liste((c) => (c === null ? '' : P.farbe(c)), 1), frame: liste((c) => (c === null ? '' : P.farbe(c)), 1) }), 'kit?': (v) => P.text(v.wall) }), t: 'Baukasten der Hütte: erlaubte Teile, Farben, Startbau `kit`' },
  shedStyle: { g: 'Bauten', pf: 'live', eigen: 1, f: eins(...keys('SHEDSTIL')), t: 'Bauart der Hütte (Katalog `SHEDSTIL`), je Region eine eigene; `engawa` ist die Veranda am Haus und ersetzt den Schuppen, `kiste` heißt: keine Hütte, nur eine Werkzeugkiste' },
  wiese: { g: 'Bauten', pf: 'frei', eigen: 1, f: eins('kraeuter'), t: '`kraeuter` = Trockenwiese mit Wildkräutern statt Rasen (`93-wiese.js`), wird einmal im Jahr mit der Sense gemäht' },
  house: { g: 'Bauten', pf: 'frei', eigen: 1, f: obj({ bild: eins(...keys('HAUSBILD')), seite: eins('W', 'N', 'O'), w: zahl(2, 7), d: zahl(1, 3), 'col?': werte(P.farbe) }), t: 'Wohnhaus am Gartenrand: Bauart (Katalog `HAUSBILD`), Seite, Länge und Tiefe in Bastelgröße (× 1,75 m), Farben. Fehlt das Feld, steht dort keins' },
  waldMax: { g: 'Bauten', pf: 'frei', eigen: 1, f: zahl(3, 14), t: 'Höchstzahl der Bäume ohne Obst, sonst 3' },
  gelaende: { g: 'Bauten', pf: 'frei', eigen: 1, f: obj({ 'terrasse?': obj({ y: zahl(0.1, 0.8), d: zahl(2, 6), 'becken?': P.ja, 'toepfe?': P.ja }), 'mauer?': obj({ 'N?': eins(...keys('MAUERART')), 'O?': eins(...keys('MAUERART')), 'S?': eins(...keys('MAUERART')), 'W?': eins(...keys('MAUERART')) }), 'veranda?': obj({ y: zahl(0.1, 0.6), d: zahl(2.2, 2.2) }), 'bach?': obj({ ost: zahl(1, 8) }), 'strasse?': obj({ gehweg: zahl(1.5, 4), fahrbahn: zahl(1, 4), hydrant: zahl(1, 24), tor: zahl(1, 24) }), 'kanal?': obj({ ufer: zahl(3, 8), streifen: zahl(2.5, 5), kanal: zahl(1, 3), rand: zahl(0.4, 2), 'farben?': obj({ land: topf, pfahl: topf, ruten: liste(topf, 2), 'muster?': P.ja, steg: liste(topf, 1), glanz: topf, boot: topf, innen: topf, bug: topf, 'dach?': topf }) }), 'innen?': eins(...keys('HUELLE')), 'rahmen?': topf, 'gruen?': P.ja, 'umgebung?': eins('bahn', 'lava', 'chinampa'), 'zugang?': obj({ s: eins('N', 'S', 'W'), aus: zahl(0.3, 2), 'bei?': zahl(0.4, 6), 'tor?': eins('latten', 'pfeiler') }), 'hof?': obj({ d: zahl(1.5, 8), 'weg?': topf, tuer: zahl(1, 12), 'topf?': zahl(1, 12), 'boden?': topf, 'bluete?': obj({ c: topf, von: TAG, bis: TAG }) }) }), t: 'Bausteine des Geländes, frei kombinierbar: `terrasse` (obere Ebene im Norden mit Treppe), `mauer` je Seite (Katalog `MAUERART`), `kanal` (Ufer im Norden, davor Beetstreifen mit Kanälen und Stegen, Maße in m, Farben beim Namen; `29k-kanal.js`), `veranda` am Haus im Westen (ersetzt den Schuppen), `bach` mit Brücke, `strasse` vor dem Südrand (Breite von Bürgersteig und Fahrbahn, Hydrant und Tor in Metern ab dem Westrand; dort gehen Passanten), `innen` (Garten unter Glas, Klima aus `HUELLE`), `rahmen` (Farbe des Glasrahmens), `gruen` (Ranken an den Glaswänden, nur Bild), `umgebung` (ruhiger ca. 5-m-Rand rund um den Garten: `bahn`, `lava`, `chinampa`; `60e-umgebung.js`), `zugang` (Weg von der Bildkante in den Garten: Seite, Meter bis zur Kante, `bei` = Abstand vom Anfang des Hauptwegs, Tor; `29x-zugang.js`), `hof` (Streifen im Freien am Südrand: `d` Tiefe in m, `weg` Farbe des Wegs, der von der Tür bis an die Bildkante führt und frei bleibt, `tuer` und `topf` Abstand von Tür und heißem Topf zum Westrand, `boden` Farbe). Fehlt das Feld, ist der Garten eben. Aufbau und Folgen: `29-gelaende.js`' },
  pergola: { g: 'Bauten', pf: 'frei', f: obj({ x: zahl(-10, 10), zN: zahl(0, 10), y: zahl(0, 3), w: zahl(0.5, 8), d: zahl(0.5, 8), h: zahl(1, 4), wood: P.farbe, leaf: P.farbe, leaf2: P.farbe }), t: "Pergola; `zN` = Abstand der Mitte vom Nordrand in m" },
  anker: { g: 'Bauten', pf: 'live', f: liste(obj({ k: eins('dach', 'baum', 'pergola', 'mauer', 'pfosten', 'glas'), 'max?': zahl(0.5, 12) }), 2), t: 'Woran Lichterketten hängen dürfen, `max` = größte Länge in m' },
  edge: { g: 'Bauten', pf: 'live', f: obj({ 'N?': eins(...keys('EINFASSUNG')), 'O?': eins(...keys('EINFASSUNG')), 'S?': eins(...keys('EINFASSUNG')), 'W?': eins(...keys('EINFASSUNG')) }), t: 'Einfassung je Seite (Katalog `EINFASSUNG`); `{}` = überall offen' },
  labels: { g: 'Bauten', pf: 'live', eigen: 1, f: obj({ tank: P.text, tankPl: P.text, 'tankAus?': P.text, 'giesser?': liste(P.text, 6), 'huette?': (v) => (v === 1 ? '' : 'nur 1'), tankCrack: P.text, tank2Add: P.text, tank2Del: P.text }), t: 'Bezeichnungen des Regenspeichers in der Oberfläche (deutsch)' },
  well: { g: 'Bauten', pf: 'live', eigen: 1, f: eins(...keys('BRUNNENART')), t: 'Art des Brunnens (Katalog `BRUNNENART`)' },
  werkzeug: { g: 'Bauten', pf: 'live', eigen: 1, f: eins(...keys('WERKZEUG')), t: 'Farben und Form von Spaten, Rechen, Gießkanne, Schirm, Mäher und Nistkasten (Katalog `WERKZEUG`)' },
  scheuche: { g: 'Bauten', pf: 'live', eigen: 1, f: eins(...keys('SCHEUCHE')), t: 'Art der Vogelscheuche (Katalog `SCHEUCHE`), Mantel und Hut in `props`' },
  monobloc: { g: 'Bauten', pf: 'frei', f: P.ja, t: 'Monobloc-Stuhl im Katalog' },
  deko: { g: 'Bauten', pf: 'live', eigen: 1, f: werte(obj({ n: P.text, c: P.farbe, c2: P.farbe, 'form?': eins(...keys('BANKART')) })), t: 'Namen und Farben der Ausstattung (`DEKO_KAT`), bei `holzbank` auch die Bauform aus `BANKART`; was fehlt, nimmt den Standard' },
  // Aussehen
  ownLook: { g: 'Aussehen', pf: 'frei', f: P.ja, t: 'Eigene Farben; außer in Süddeutschland immer `true`' },
  farben: { g: 'Aussehen', pf: 'live', eigen: 1, f: farben, t: 'Regionspalette: 8 bis 12 Namen aus dem Farbtopf (`STYLE.topf`), Rollen, Hintergrund, Oberfläche, abstrakter Modus und je 6 Kleiderfarben' },
  ground: { g: 'Aussehen', pf: 'live', eigen: 1, f: obj({ soil: liste(P.farbe, 2), path: P.farbe, lawn: werte(P.farbe) }), t: 'Erde, Wege, Bodenfarbe je Jahreszeit' },
  scene: { g: 'Aussehen', pf: 'live', eigen: 1, f: obj({ hemi: liste(P.farbe, 2), sun: P.farbe, 'berg?': P.farbe, 'polarlicht?': liste(TAG, 2), 'sakura?': liste(TAG, 2), 'uhr?': zahl(12, 23), 'nacht?': liste(P.farbe, 4) }, true), t: 'Licht (`hemi` Himmel und Boden, `sun` Sonne); `berg` = Hügel auf der Weltkarte; `polarlicht` = [von, bis] (Gartentage): Polarlicht am klaren Abendhimmel; `sakura` = [von, bis] (Gartentage): fallende Kirschblütenblätter bei trockenem Wetter; `uhr` = feste Uhrzeit des Bildes (Himmel folgt übers Jahr dem Sonnenstand zu dieser Stunde, sonst immer Tag); `nacht` = Nachthimmel von oben nach unten' },
  props: { g: 'Aussehen', pf: 'live', eigen: 1, f: werte((v) => (Array.isArray(v) ? liste(P.farbe, 1)(v) : P.farbe(v))), t: 'Farben fester Gegenstände' },
  // Klang
  amb: { g: 'Klang', pf: 'live', eigen: 1, f: liste(obj({ k: P.text }, true), 1), t: 'Umgebungsgeräusche aus `AMBK`' },
  music: { g: 'Klang', pf: 'live', eigen: 1, f: obj({ voice: eins(...keys('MUSV')), scale: liste(zahl(0, 11), 7), penta: liste(zahl(0, 11), 4), progs: liste(liste(zahl(0, 6), 2), 1), rootOff: zahl(-12, 12), bpmScale: zahl(0.5, 2), densScale: zahl(0.3, 2), 'takt?': eins(6, 8), 'zweit?': zahl(-7, 7), weisen: liste(obj({ n: P.text, ak: liste(zahl(0, 6), 4), m: P.text }), 2) }), t: 'Tonart, Akkordfolgen, Klangfarbe aus `MUSV`; `takt` = Achtel je Takt; `weisen` = eigene kleine Melodien, acht Takte, eine Stelle je Achtel (Stufe der Tonleiter, „.“ hält, „-“ Pause); `zweit` = Abstand der zweiten Stimme in Stufen' },
  // Sprache und Ziele
  say: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: werte((v) => (v === null || Array.isArray(v) || typeof v === 'object' ? '' : 'Liste erwartet')), t: 'Sprüche: 100 % der `SAYS`-Schlüssel in der Landessprache' },
  moodLine: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: werte(P.text), t: 'Zustand eines Beets als Satzende' },
  treeMoodLine: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: werte(P.text), t: 'Zustand eines Baums als Satzende' },
  treeSay: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: werte(P.text), t: 'Baum als Satzanfang, je Art aus `trees`' },
  bedSay: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: (v) => (/\{x\}/.test(v) ? '' : '{x} für den Beetnamen fehlt'), t: 'Beet als Satzanfang' },
  beetDe: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: werte(P.text), t: 'Deutsche Bedeutung der Beetnamen aus `g0`: steht klein auf dem Schild und in den deutschen Aufgaben' },
  listSep: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: (v) => (typeof v === 'string' ? '' : 'Text erwartet'), t: 'Wort für „und“ in Aufzählungen' },
  bloomMsg: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: werte(P.text), t: 'Meldungen zur ersten Blüte' },
  momente: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: momente, t: 'Anlässe im Zeitstreifen (Planen): sechs Augenblicke, an denen man das Jahr hier erkennt, `[Gartentag, Name]`, nach Tagen geordnet, Name höchstens 24 Zeichen' },
  feste: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: (v) => liste(obj({ d: TAG, 'gross?': P.ja, 'bild?': eins('block'), 'bau?': liste(eins(...FESTTEILE), 1), 'farben?': liste(topf, 1), 'fahne?': obj({ streifen: liste(topf, 1), 'keil?': topf, 'stern?': topf }), 'feuerwerk?': P.ja, 'kostuem?': P.ja, 'gesicht?': (x) => (typeof x === 'boolean' ? '' : 'true oder false erwartet'), 'kleid?': obj({ n: P.text, an: werte(P.text) }), n: P.text, t: P.text, 'vor?': P.text, say: P.text, 'dank?': P.text }), 4)(v) || (v.filter((q) => (q.bau || []).length > 0).length < 2 ? 'mindestens zwei sichtbare Feste (bau) erwartet' : v.filter((q) => q.gross).length < 2 ? 'mindestens zwei große Feste (gross: true) erwartet' : ''), t: 'Festtage (`88c-feste.js`), mindestens vier, davon zwei im Garten sichtbar (`bau`) und zwei große (`gross`): Gartentag, Name, ein deutscher Satz, Spruch der Figur am Tag (`say`) und vier Tage vorher (`vor`). `bau` = Schmuck aus `FESTBAU` (`67t2-festbau.js`) mit `farben` und `fahne`, `bild: block` = Tisch und Wimpel auf der Straße (`67t-blockfest.js`). `gross` = eins der zwei großen Feste: Das Spiel wird langsam, man kann etwas mitbringen (`dank`). `kleid` = Festkleidung zum Anbieten' },
  geschichte: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: (v) => obj({ n: P.text, ende: P.text, fertig: P.text, warte: P.text, kapitel: (k) => liste(obj({ auf: P.text, t: P.text, zu: P.text, 'bau?': liste(eins(...FESTTEILE), 0), 'farben?': liste(topf, 1), sagt: liste((q) => (Array.isArray(q) && q.length === 2 ? '' : '[Nachbar, Satz] erwartet'), 2) }), 4)(k) || (k.length === 4 ? '' : 'genau vier Kapitel') })(v), t: 'Die Geschichte des Gartens (`88d-geschichte.js`): vier Kapitel mit den Namen aus `chapters`. `auf` eröffnet, `t` und `zu` schließen ab, `bau` bleibt danach im Garten stehen (nur wo eine Straßenzaun-Linie passt, z. B. NYC), `sagt` sprechen die Bekannten am Abend. `ende` = Fest, an dem das letzte Kapitel endet' },
  erinnern: { g: 'Sprache und Ziele', pf: 'frei', eigen: 1, f: obj({ satz: liste((v) => (/\{k\}/.test(v) ? '' : '{k} fehlt'), 2), gericht: P.text, wort: werte(P.text) }), t: 'Was Nachbarn sagen, die im Vorjahr etwas bekommen haben: Sätze mit `{k}`, dazu die Namen der Kulturen in der Sprache des Gartens' },
  haltbar: { g: 'Sprache und Ziele', pf: 'frei', f: obj({ ort: eins('sonne', 'dach', 'glas'), n: P.text, t: P.text, sachen: liste(obj({ id: P.text, n: P.text, t: P.text, 'k?': P.text, kg: zahl(0.01, 10), tage: zahl(1, 60), von: TAG, bis: TAG, 'kalt?': zahl(0, 1), c: topf, 'art?': eins('trocken', 'gaer', 'glas', 'erde', 'schnee'), 'mahl?': zahl(1, 30), form: eins('scheibe', 'bund', 'kugel', 'streifen', 'ring'), say: P.text }), 1) }), t: 'Ernte haltbar machen (`28f-haltbar.js`): `ort` offen in der Sonne, unter dem Dach oder im Glashaus (`glas`), `sachen` mit Kultur, Menge, Tagen und Jahreszeit, `art` trocken (Standard), gaer (Steintopf), glas (einkochen) oder schnee (eingegraben), `mahl` Wintertage je Portion (`vorrat`). Fehlt das Feld, gibt es keine Verarbeitung. In Rezepten heißt Getrocknetes `h:id`' },
  nutz: { g: 'Tiere', pf: 'frei', f: obj({ 'ente?': obj({ rasse: P.text, t: P.text, stall: eins('haus', 'brett'), zaun: eins('steck', 'bambus', 'draht'), leg: zahl(0.3, 1.5), farben: liste(liste(topf, 2), 1), namen: liste(P.text, 5) }), 'schaf?': obj({ rasse: P.text, t: P.text, 'horn?': zahl(0, 1), zaun: eins('weide', 'draht'), farben: liste(liste(topf, 2), 1), namen: liste(P.text, 3) }), 'ziege?': obj({ rasse: P.text, t: P.text, zaun: eins('rohr', 'draht'), 'milch?': zahl(0.3, 2), farben: liste(liste(topf, 2), 1), namen: liste(P.text, 3) }), 'seide?': obj({ rasse: P.text, t: P.text }), 'taube?': obj({ rasse: P.text, t: P.text, farben: liste(liste(topf, 2), 1), namen: liste(P.text, 6) }), 'biene?': obj({ rasse: P.text, t: P.text, kasten: eins('magazin', 'bunt', 'juubako'), fleiss: zahl(0.1, 2), kraft: zahl(0.3, 1.5), schwarm: liste(zahl(0, 1), 2), milben: zahl(0, 1), 'frueh?': zahl(-40, 40), tracht: liste(liste(zahl(0, 366), 3), 1), ernte: liste(liste(TAG, 2), 1) }), 'truthahn?': obj({ rasse: P.text, t: P.text, zaun: eins('rohr', 'draht'), 'legen?': liste(zahl(1, 366), 2), 'mauser?': liste(zahl(1, 366), 2), farben: liste(liste(topf, 2), 1), namen: liste(P.text, 4) }), 'kaninchen?': obj({ rasse: P.text, t: P.text, zaun: eins('draht'), 'ohr?': eins('haenge'), 'auge?': topf, 'wand?': topf, 'rand?': topf, 'dach?': topf, farben: liste(liste(topf, 2), 1), namen: liste(P.text, 4) }), 'huhn?': obj({ rasse: P.text, t: P.text, farben: liste(liste(topf, 3), 1), ei: topf, stall: eins('holz', 'stein', 'brett'), zaun: eins('draht', 'rohr', 'bambus'), feind: P.text, namen: liste(P.text, 6), 'leg?': zahl(0.3, 1.5) }) }), t: 'Nutztiere (`28n-nutztiere.js`): welche Arten es hier gibt, mit Rasse, Farben, Bauweise und Namen. Eine Art, die fehlt, gibt es in der Region nicht. In Rezepten heißen ihre Waren `n:id`' },
  recipes: { g: 'Sprache und Ziele', pf: 'live', eigen: 1, f: (v) => (Array.isArray(v) && v.length >= 22 && v.length <= 26 ? '' : '22 bis 26 Rezepte erwartet, damit alle Gärten ähnlich viele haben'), t: 'Rezepte der Gegend, 22 bis 26: [Kennung, Name, { Kultur: kg }]. Jedes braucht einen Eintrag in `kueche`' },
  goals: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: (v) => (Array.isArray(v) && v.length >= 10 ? '' : 'mindestens 10 Ziele'), t: 'Ziele, mit den Hut-Zielen `korbT`, `folge`, `fleiss`' },
  kapitelFolge: { g: 'Sprache und Ziele', pf: 'frei', f: (v) => (v === true ? '' : 'true erwartet'), t: 'Kapitel folgen aufeinander statt den Jahreszeiten: weiter geht es, sobald höchstens ein Ziel offen ist' },
  anzucht: { g: 'Garten', pf: 'frei', f: obj({ n: P.text, auf: P.text, fuer: P.text, stueck: liste(P.text), wuerfel: (v) => (typeof v === 'boolean' ? '' : 'ja oder nein erwartet'), veredelt: (v) => (typeof v === 'boolean' ? '' : 'ja oder nein erwartet'), t: P.text, herk: werte(() => '') }), t: 'Wo Jungpflanzen gezogen werden, wenn nicht auf der Fensterbank (`ANZ` in `20-kulturen.js`): Namen in Fällen, `wuerfel` = in Schlammwürfeln ohne Pikieren und Abhärten, `herk` = eigene Worte und Werte für `HERK` (`28k-herkunft.js`)' },
  buch: { g: 'Sprache und Ziele', pf: 'frei', f: obj({ 'rezepte?': liste((v) => (Array.isArray(v) && v.length === 2 ? '' : '[Titel, Text] erwartet')), 'freunde?': liste((v) => (Array.isArray(v) && v.length === 2 ? '' : '[Titel, Text] erwartet')) }), t: 'Kurze Texte zu Ort und Zeit im Gartenbuch, je Reiter [Titel, Text]' },
  pflText: { g: 'Sprache und Ziele', pf: 'frei', f: (v) => (v && typeof v === 'object' && Object.values(v).every((o) => o && Object.keys(o).every((k) => 'lhts'.includes(k))) ? '' : 'Kennung: { l, h, t, s } erwartet'), t: 'Steckbriefe im Gartenbuch, die hier anders lauten: Art, Herkunft, Text, Samenhinweis' },
  kultNamen: { g: 'Sprache und Ziele', pf: 'frei', f: (v) => (v && typeof v === 'object' ? '' : 'Kennung: Name erwartet'), t: 'Namen von Kulturen, die man hier anders sagt' },
  chapters: { g: 'Sprache und Ziele', pf: 'frei', fremd: 1, f: (v) => (Array.isArray(v) && v.length ? '' : 'Liste erwartet'), t: 'Kapitel aus gültigen Ziel-Kennungen; Pflicht, sobald es `goals` gibt' }
};

// ---- Pakete laden wie im Spiel: jede Datei 15-region-<k>.js, Startbäume aus 25-obst.js als Platzhalter mit echten Schlüsseln ----
const regionFiles = () => fs.readdirSync(JS_DIR).filter((f) => /^15-region-[a-z0-9_-]+\.js$/.test(f)).sort();
const loadRegions = () => {
  const ctx = { ROWS: ['TTTTT'], REG: { loc0: 'ulm' } };
  for (const m of read('25-obst.js').matchAll(/^const (\w+0) = \(\) => \(\{([\s\S]*?)\n\}\);/gm)) {
    const f = (k) => (m[2].match(new RegExp('\\b' + k + ": '(\\w+)'")) || [])[1];
    if (f('art')) ctx[m[1]] = () => ({ id: f('id'), art: f('art'), v: f('v'), ul: f('ul'), s: { age: +(m[2].match(/age: (\d+)/) || [0, 5])[1], G: [] } });
  }
  vm.runInNewContext([read('00-farbtopf.js'), read('14-regionen.js'), ...regionFiles().map(read)].join('\n') + '\nObject.keys(REGDEF).forEach((k) => { REGIONS[k] = REGDEF[k](REGIONS.sued); });\nthis.__R = REGIONS;', ctx);
  return ctx.__R;
};

// Prüft ein Paket. err = Fehler, offen = Felder, die erst eine spätere Etappe füllt oder die einem Paket im Bau noch fehlen
const checkRegion = (k, R, S) => {
  const err = [], offen = [];
  for (const f of Object.keys(R)) if (!SCHEMA[f]) err.push(`${f}: Feld steht nicht im Schema (Tippfehler? sonst in tools/region-schema.js eintragen)`);
  for (const [f, d] of Object.entries(SCHEMA)) {
    const v = R[f], pflicht = d.pf === 'alle' || (d.pf === 'live') || (d.fremd && k !== 'sued'), geerbt = k !== 'sued' && d.eigen && v !== undefined && v === S[f];
    const melde = (t) => (d.ab ? offen.push(`${f} (${d.ab})`) : R.wip && d.pf !== 'alle' ? offen.push(`${f}: ${t}`) : err.push(`${f}: ${t}`));
    if (v === undefined) { if (pflicht && !(k === 'sued' && f === 'g0')) melde('fehlt'); continue; }
    if (geerbt) { melde('von Süddeutschland geerbt, braucht einen eigenen Wert'); continue; }
    const e = d.f(v); if (e) err.push(`${f}: ${e}`);
  }
  // Regeln über mehrere Felder
  if (k !== 'sued' && R.ownLook !== true) err.push('ownLook: muss true sein');
  if (R.can && R.can.tap === false && ((R.water || {}).quellen || []).some((q) => q.art === 'leitung')) err.push('can.tap ist false, aber water.quellen enthält eine Leitung');
  if (R.can && R.can.power === false && R.g0 && ((R.g0().shed || {}).kit || {}).solar) err.push('can.power ist false, aber der Startschuppen hat Solarmodule');
  if (R.pets) for (const a of R.pets.arten || []) for (const t of ['def', 'names']) if (!(R.pets[t] || {})[a]) err.push(`pets.${t}.${a}: fehlt`);
  const rez = (R.recipes || []).map((q) => q[0]), koch = Object.keys(R.kueche || {}), ohne = rez.filter((id) => !koch.includes(id)), zuviel = koch.filter((id) => !rez.includes(id));
  if (ohne.length) (R.wip ? offen : err).push(`kueche: Anleitung fehlt für ${ohne.join(', ')}`);
  if (zuviel.length) err.push(`kueche: ohne Rezept in recipes: ${zuviel.join(', ')}`);
  // Ort und Zeit (E33): Was das Paket nennt, muss es dort schon gegeben haben; Dinge aus den Katalogen brauchen einen Eintrag für diese Weltgegend
  const def = (R.chr || {}).def || {}, gab = (id) => { const z = ZEIT[id], v = typeof z === 'number' ? z : (z || {})[R.welt] != null ? z[R.welt] : (z || {}).alle; return v == null ? null : R.jahr >= v ? '' : v; };
  const zeit = (pre, L, frei) => (L || []).forEach((k) => { const v = gab(pre + k); if (v === null) { if (!frei) err.push(`Zeit: ${pre}${k} hat in ZEIT (12a-zeit.js) keinen Eintrag für ${R.welt}`); } else if (v) err.push(`Zeit: ${pre}${k} gab es in ${R.welt} erst ab ${v}, der Garten spielt ${R.jahr}`); });
  const ZEITLOS = new Set(['look', 'scrape', 'stretch', 'ferne']); // reine Körpergesten ohne Werkzeug/Technik
  if (R.welt) { zeit('kult:', R.crops); zeit('obst:', R.trees); zeit('wald:', Object.keys(R.wald || {})); zeit('tank:', R.tanks); zeit('komp:', R.komposte); zeit('rank:', R.rankhilfen); zeit('stil:', [R.shedStyle]); zeit('pet:', (R.pets || {}).arten); zeit('nutz:', Object.keys(R.nutz || {}));
    zeit('geste:', (R.gesten || []).map((g) => g.k).filter((g) => !ZEITLOS.has(g))); zeit('robo:', Object.keys(R.robo || {})); zeit('gefaess:', Object.values(R.gefaess || {}));
    for (const k of ['hat', 'topArt', 'pants', 'bootArt', 'glasses', 'over', 'pattern']) if (def[k]) zeit(k + ':', [def[k]]);
    zeit('hat:', (R.chr || {}).hats);
    // was über Kataloge in jede Region kommt: die Weltgegend muss bekannt sein, auch wenn es das hier noch nicht gibt
    for (const [pre, T] of ZEITKAT) for (const n of T) if (gab(pre + n) === null) err.push(`Zeit: ${pre}${n} hat in ZEIT (12a-zeit.js) keinen Eintrag für ${R.welt}`); }
  for (const [f, fehlt] of Object.entries(FEHLT)) { const g = (R.grund || {})[f];
    if (fehlt(R) && !g) err.push(`grund.${f}: fehlt hier, das Paket muss sagen, warum`);
    if (!fehlt(R) && g) err.push(`grund.${f}: steht da, obwohl es das hier gibt`); }
  if (Array.isArray(R.trees) && R.trees.length === 1) err.push('trees: mindestens 2 oder keiner');
  if (FEHLT.huette(R)) {
    if ((R.can || {}).power && (R.strom || 'solar') === 'solar') err.push("shedStyle 'kiste': ohne Dach keine Solarmodule, also strom: 'netz' oder can.power: false");
    if (Array.isArray(R.anker) && R.anker.some((a) => a.k === 'dach')) err.push("anker: dach ohne Hütte (shedStyle 'kiste')");
    if ((R.haltbar || {}).ort === 'dach') err.push("haltbar.ort: dach ohne Hütte (shedStyle 'kiste')");
    if (!(R.gelaende || {}).innen && (R.tanks || []).some((t) => !OFFEN.includes(t))) err.push("tanks: ohne Hütte (shedStyle 'kiste') gibt es kein Regendach, nur offene Becken füllen sich");
  }
  for (const g of R.goals || []) if (ZIELBRAUCHT[g[0]] && FEHLT[ZIELBRAUCHT[g[0]]](R)) err.push(`goals: ${g[0]} braucht ${ZIELBRAUCHT[g[0]]}, das es hier nicht gibt`);
  for (const l of ORTE.filter((q) => q.reg === k)) {
    if (l.lat < -23.4 && !(R.jahrAb >= 6 && R.jahrAb <= 8)) err.push(`jahrAb: ${l.k} liegt auf der Südhalbkugel, das Gartenjahr beginnt dort im Juli (7)`);
    if (l.tz == null && Math.abs(l.lon - 10) > 15) err.push(`LOCS.${l.k}: tz fehlt (Stunden vor UTC), sonst steht die Sonne nach mitteleuropäischer Zeit`);
  }
  const G = R.gelaende || {}, H = R.house;
  if ((R.treibhaus || G.hof) && !G.innen) err.push('treibhaus und gelaende.hof brauchen gelaende.innen');
  if (G.veranda && !(H && H.seite === 'W')) err.push("gelaende.veranda: braucht ein Haus auf der Westseite (house.seite: 'W')");
  if (!!G.veranda !== (R.shedStyle === 'engawa')) err.push("gelaende.veranda und shedStyle 'engawa' gehören zusammen");
  if (H && (G.mauer || {})[H.seite]) err.push('house: auf derselben Seite steht schon eine Mauer');
  if (H && R.erweiterung && R.erweiterung.seite === H.seite) err.push('erweiterung: auf dieser Seite steht das Haus');
  if (Array.isArray(R.anker) && R.anker.some((a) => a.k === 'mauer') && (G.mauer || {}).N !== 'hang') err.push("anker: mauer ohne Hangmauer im Norden (gelaende.mauer.N: 'hang')");
  if (Array.isArray(R.anker) && R.anker.some((a) => a.k === 'pergola') && !R.pergola) err.push('anker: pergola ohne Pergola im Paket');
  return { err, offen };
};

const docTable = () => {
  const out = []; let g = '';
  for (const [f, d] of Object.entries(SCHEMA)) {
    if (d.g !== g) { g = d.g; out.push('', `### ${g}`, '| Feld | Pflicht | Bedeutung |', '|---|---|---|'); }
    out.push(`| \`${f}\` | ${d.ab ? 'ab ' + d.ab : d.pf === 'alle' ? 'immer' : d.fremd ? 'außer Süd' : d.pf === 'live' ? (d.eigen ? 'ja, eigener Wert' : 'ja, darf erben') : 'freiwillig'} | ${d.t} |`);
  }
  return out.join('\n').trim();
};
const MARK = /(<!-- SCHEMA ANFANG[^\n]*-->\n)[\s\S]*?(\n<!-- SCHEMA ENDE -->)/;
const docStale = () => { const m = fs.readFileSync(DOC, 'utf8').match(MARK); return !m || m[0] !== m[1] + docTable() + m[2]; };

module.exports = { SCHEMA, loadRegions, regionFiles, checkRegion, docStale };

if (require.main === module) {
  if (process.argv.includes('--doc')) { fs.writeFileSync(DOC, fs.readFileSync(DOC, 'utf8').replace(MARK, (_, a, b) => a + docTable() + b)); console.log('Feldtabelle in docs/regionen/REGELWERK.md aktualisiert'); }
  const R = loadRegions(); let n = 0;
  for (const [k, r] of Object.entries(R)) { const c = checkRegion(k, r, R.sued); n += c.err.length; console.log(`[${k}] ${c.err.length ? 'FEHLER\n  ' + c.err.join('\n  ') : 'ok'}${c.offen.length ? '\n  offen: ' + c.offen.join(', ') : ''}`); }
  if (n) process.exit(1);
}
