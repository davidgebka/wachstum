// ---------- Regionen-Paket Süddeutschland ----------
// Saatfenster und Vögel. Das Klima kommt weiter aus dem Standort (LOCS), bis R3 Monatswerte ins Paket bringt.
//
// Vögel: p = Anteil der Gärten, in denen die Art in diesem Monat zu sehen ist (Jan … Dez), grob nach den NABU-Zählungen
// „Stunde der Gartenvögel“ (Mai) und „Stunde der Wintervögel“ (Januar), dazwischen nach Zugzeiten. Die Sommerwerte sind
// gegen die bundesweite Tabelle der Stunde der Gartenvögel 2016 geprüft (Anteil der Gärten mit der Art in einer Stunde,
// NABU, zitiert in der deutschen Wikipedia). Ein Monat im Garten sieht mehr als eine Stunde: Der Monatswert liegt
// deshalb nicht unter dem Zählwert und bei Arten, die nur überfliegen, etwas darüber. Werte je Bundesland bietet der
// neue Auftritt von nabu.de nicht mehr.
// wo: boden (hüpft und pickt im Rasen), sitz (Zweige, Zaun, Futterhaus), stamm (klettert am Baum), luft (jagt im Flug)
// fh: kommt ans Futterhaus; pt: Punkte im Vogelbuch (1 häufig, 2 mittel, 3 selten); wg: Wintergast
// ro: Rollen (R6). Der Code fragt nach der Rolle, nicht nach der Art: laus (frisst Läuse, nimmt den Nistkasten), wurm (sucht im
// Rasen nach Würmern), beere (pickt Beeren und Kirschen; Mönchsgrasmücke und Gimpel auch an der Hecke), kohl (frisst Kohlblätter),
// nektar (trinkt Nektar). In Süddeutschland haben kohl und nektar niemand. pl: Mehrzahl für Sätze („Nistkasten für Meisen“)
REGIONS.sued = {
  n: 'Süddeutschland', gardenName: 'Mein Stückle', loc0: 'biberach',
  trees: ['apfel', 'birne', 'kirsche', 'zwetschge'],
  crops: ['T', 'b', 'M', 'B', 'K', 'C', 'Z', 'S', 'P', 'Q', 'R', 'L', 'E', 'F', 'G', 'U', 'Y', 'W', 'D', 'N', 'J', 'X', 'A', 'H', 'V', 'I', 'c', 't', 's', 'm', 'h', 'u', 'j', 'q', 'l', 'k', 'v', 'w', 'O', 'ä', 'í'],
  tanks: ['tonne', 'ibc'], // Regenspeicher von Anfang an, der erste steht im Startgarten (TANKART)
  komposte: ['latten', 'thermo', 'wurm'], // Kompost-Bauarten (KOMPART)
  // Unter Glas und Folie (HUELLE in 28h-huelle.js): Namen, Form und Farbe des Rahmens
  wald: { linde: {}, birke: {}, eiche: {}, walnuss: {}, kiefer: {} }, // Bäume ohne Obst (28m-wald.js)
  huelle: {
    kasten: { farbe: 'holz' },
    tunnel: { farbe: 'schiefer' },
    haus: { form: 'glas', farbe: 'waldgruen', sockel: 'schiefer' }
  },
  rankhilfen: ['spirale', 'pyramide'], // Rankhilfen von Anfang an (RANKART in 28e-ranken.js), alle anderen ab Jahr 2
  labels: {
    tank: 'Regentonne', tankPl: 'Regentonnen',
    tankCrack: ' Die Tonne hat einen Frostriss.',
    tank2Add: 'Zweite Tonne aufstellen', tank2Del: 'Zweite Tonne abbauen'
  },
  // Pflanz- bzw. Saatfenster (Tag im Jahr), Mittelwerte aus Aussaatkalendern
  // Gäste aus anderen Gärten (28g-gaeste.js): Saatfenster hier, 1 = Obstbaum passt, Text = warum nicht. Fenster geschätzt.
  gaeste: {
    x: 'Wächst in den kühlen Bergwäldern Tōhokus, hier kaum in Kultur', z: 'Entsteht in Mexiko auf jungen Maiskolben; hier nicht üblich', 'š': 'In Nordamerika heimische Wirtspflanze des Monarchfalters',
    õ: [140, 160], ã: [125, 165], ï: 'Blüht erst im Herbst, dann kommt der Frost', ç: 'Trägt erst im Spätherbst, dann ist es zu kalt', ë: [125, 180], ŕ: [95, 180], đ: [125, 160], ć: [125, 170], avocado: 'Erfriert im Winter', capulin: 'Erfriert bei strengem Frost',
    e: [142, 165], f: [165, 200], o: [1, 1], a: 'Friert in kalten Wintern ab', r: 'Friert in kalten Wintern ab', p: 'Verträgt Winternässe und Dauerfrost nicht',
    d: [205, 232], y: [132, 165], i: [132, 175], n: [85, 150], g: [80, 255],
    é: [140, 165], ó: [130, 180], á: [130, 200], ú: 'Die Sommer sind zu heiß und trocken', ö: [1, 1], banane: 'Erfriert im Winter',
    ü: [195, 218], ò: [110, 205], è: 'Die Sommer sind meist zu kühl', ì: [140, 160], ñ: [105, 165], ù: [140, 160], ź: [125, 170], ĉ: [105, 170], pfirsich: 1, maulbeere: 1,
    feige: 1, ume: 1, olive: 'Erfriert bei strengem Frost', zitrone: 'Erfriert schon bei leichtem Frost', kaki: 'Der Herbst ist zu kurz, die Früchte reifen nicht', yuzu: 'Erfriert bei strengem Frost',
    mango: 'Erfriert im Winter, braucht tropische Wärme', orange: 'Erfriert schon bei leichtem Frost', jujube: 'Der Sommer ist hier meist zu kühl und nass', limette: 'Erfriert schon bei leichtem Frost'
  },
  win: { W: [140, 162], T: [130, 165], b: [135, 175], M: [90, 165], B: [125, 190], G: [90, 250], K: [85, 210], E: [160, 205], C: [80, 165], Z: [70, 110], S: [75, 235], F: [215, 270], P: [95, 135], Q: [130, 160], R: [1, 1], L: [110, 170], U: [135, 165], Y: [130, 165], D: [70, 245], N: [70, 110], J: [80, 190], X: [95, 200], A: [100, 175], H: [75, 130], V: [110, 170], I: [140, 165], c: [90, 260], t: [100, 250], s: [100, 250], m: [90, 260], h: [80, 115], u: [75, 120], j: [70, 115], q: [70, 120], l: [125, 162], k: [90, 180], v: [90, 195], w: [95, 195], O: [85, 160], 'ä': [75, 160], 'í': [75, 150], 'š': [115, 175] },
  // Katzen aus der Nachbarschaft: wer an einem Besuchstag kommt, hängt fest an Tag und Jahr. p = Gewicht in Prozent (Summe 100),
  // fell = Muster der Zeichnung, dig = wie gern sie scharrt, ch = Charakter (Verhalten in 66-getier.js und 85d-tiermenue.js)
  cats: [
    { id: 'willy', n: 'Willy', fell: 'getigert', ch: 'verschmust', dig: 1, p: 40, t: 'Willy ist verschmust. Er lässt sich gern kraulen und kommt, wenn man ihn ruft.' },
    { id: 'luna', n: 'Luna', fell: 'grau', ch: 'Jägerin', dig: 0.8, p: 25, t: 'Luna ist eine Jägerin. Sie lauert den Vögeln auf, die fliegen aber rechtzeitig weg. Streicheln mag sie nur kurz.' },
    { id: 'bo', n: 'Bo', fell: 'schwarz', ch: 'scheu', dig: 0.6, p: 20, t: 'Bo ist scheu. Kommt die Figur zu nah, verschwindet er unter der Hecke.' },
    { id: 'nala', n: 'Nala', fell: 'dreifarbig', ch: 'neugierig', dig: 1.3, p: 15, t: 'Nala ist neugierig und verspielt. Frisch gesäte Erde findet sie besonders spannend.' }
  ],
  // Haustiere (R6b, 16-haustiere.js): arten = was man in dieser Region aufnehmen kann, start = wer im Standardgarten lebt
  // (Hund Wolle, schwarz-weiß). Ein Garten mit eigener Liste (GARD.pets) behält sie. def = Voreinstellung je Art beim Aufnehmen,
  // names = Namensvorschläge je Art (ohne Namen aus dem Besuchspool cats; die eigene Katze heißt Minka).
  pets: {
    arten: ['hund', 'katze'], rassen: ['dackel', 'spitz'],
    start: [{ sp: 'hund', n: 'Wolle', fur: 'schwarzweiss', ears: 'schlapp' }],
    def: { hund: { n: 'Wolle', fur: 'schwarzweiss', ears: 'schlapp' }, katze: { n: 'Minka', fur: 'weiss' }, schildkroete: { n: 'Schorsch', panzer: 'oliv' } },
    names: { hund: ['Wolle', 'Fiete', 'Bello', 'Emma', 'Balu', 'Rudi'], katze: ['Minka', 'Findus', 'Lotti', 'Mimi', 'Peterle', 'Socke'], schildkroete: ['Schorsch', 'Frieda', 'Gustl', 'Trudi', 'Anton'] }
  },
  // Namensliste der Figur für den Namenswürfel (Etappe F4)
  names: { figur: ['Gertrud', 'Hannelore', 'Rosi', 'Erika', 'Lena', 'Mira', 'Aylin', 'Paula', 'Karl', 'Eugen', 'Jonas', 'Emre', 'Matthis', 'Toni', 'Kim', 'Luca'] },
  // Leerlauf-Gesten (91-leben.js): Gewicht p, Uhrzeit, Wetter und Ort. Handy nur hier, in der Gegenwart (E10)
  gesten: [{ k: 'look', p: 1 }, { k: 'scrape', p: 0.6 }, { k: 'stretch', p: 0.4 }, { k: 'phone', p: 0.35 }, { k: 'werkzeug', p: 0.6 }, { k: 'notiz', p: 0.5, ort: 'beet' }, { k: 'ferne', p: 0.5, wetter: 'trocken' }],
  // Wildtiere nach Rolle (R6). schnecke: frisst nachts Schnecken, überwintert im Laubhaufen (−30 % Schneckenschaden). k = Zeichnung
  // (der Igel; eine Kröte zeichnet später das Japan-Paket), a/d = Artikel, n/pl = Name. Weitere Rollen kommen mit den Paketen:
  // bestaeuber, nachtlicht (Glühwürmchen), mauer (Eidechse, Gecko), laut (Zikaden).
  // Unkraut in den Beeten (28c-unkraut.js)
  unkraut: { stark: 1, arten: [
    { n: 'Vogelmiere', form: 'teppich', c: 'blattgruen', von: 1, bis: 366, t: 'Keimt im kühlen Frühjahr und erneut im Herbst, deckt den Boden schnell. Essbar, schmeckt nach jungem Mais.' },
    { n: 'Giersch', form: 'kraut', c: 'waldgruen', von: 95, bis: 300, t: 'Kommt aus kleinen Wurzelstücken wieder. Junge Blätter schmecken wie Petersilie.' },
    { n: 'Franzosenkraut', form: 'kraut', c: 'blattgruen', von: 150, bis: 295, t: 'Mag lockeren, gut gedüngten Gemüseboden und stirbt beim ersten Frost.' }
  ] },
  pilze: ['steinpilz', 'pfifferling', 'fliegenpilz', 'riesenbovist', 'schopftintling', 'knollenblaetter'],
  tiere: ['florfliege', 'ohrwurm', 'kreuzspinne', 'maulwurf', 'gluehwuermchen', 'kroete'],
  tierLat: { wild: 'Oryctolagus cuniculus' },
  fauna: {
    schnecke: { k: 'igel', n: 'Igel', pl: 'Igel', a: 'Ein', d: 'Der', t: 'Der Igel rollt sich ein. Nachts frisst er Schnecken; im Laubhaufen überwintert er.' }
  },
  // ---- Bild und Klang (R7): die Werte von vor R7, nur hierher gezogen ----
  // Schuppen-Baukasten: was das Paket erlaubt (Teile und Farben; null = Standardfarbe des Teils). Süddeutschland hat alles und den Standardschuppen.
  start: { w: [12, 15], d: [8.5, 10], beete: [2, 3], baeume: [1, 1], abstand: 0.6, weg: 0.7, suedfrei: true, pflanzen: { I: { rows: ['SS.CC', 'SS.CC', 'TT.bb'] }, II: { name: 'Erdbeeren & Bohnen', rows: ['RR.RR', 'RR.RR', 'BB.BB'] } } }, // Startgarten würfeln (29c-wuerfeln.js)
  momente: [[105, 'Aussaat im Freien'], [136, 'Eisheiligen vorbei'], [175, 'Johannistag'], [210, 'Haupternte'], [265, 'Kürbisse und Äpfel'], [315, 'Martinstag']], // Anlässe im Zeitstreifen
  // Neues Land (29b-land.js): Regel, Arbeitstage und Name je Abschnitt
  // Nutztiere (28n-nutztiere.js): Arten, die es hier gibt, mit Rasse und Bauweise
  robo: { maeher: { names: ['Mähdusa', 'Schnippel', 'Grasmus', 'Hermes', 'Rosi'] } }, // 28r-roboter.js
  nutz: {
    kaninchen: { rasse: 'Kleinwidder', t: 'Widder tragen ihre Ohren hängend und sind meistens die Ruhe selbst. In vielen Gärten wohnen sie hinten am Zaun, und die Kinder aus der Nachbarschaft bringen Löwenzahn vorbei.', zaun: 'draht', ohr: 'haenge', wand: 'holz', dach: 'terrakotta', farben: [['schiefer', 'papier'], ['papier', 'schnee', 'holz'], ['bronze', 'creme'], ['kohle', 'schiefer']], namen: ['Flöckchen', 'Hoppel', 'Schnuffel', 'Klopfer', 'Lotte', 'Krümel'] },
    ente: { rasse: 'Indische Laufenten', t: 'Aufrecht wie Flaschen und immer zusammen unterwegs. Bei uns sind sie die bekanntesten Schneckenjäger im Garten.', stall: 'haus', zaun: 'steck', leg: 1, farben: [['schnee', 'schnee'], ['stroh', 'bronze'], ['dunkelholz', 'waldgruen', 'oliv']], namen: ['Paula', 'Emil', 'Trude', 'Wackel', 'Otto', 'Mimi'] },
    biene: { rasse: 'Carnica-Bienen', t: 'Die Kärntner Biene ist in Süddeutschland zu Hause: sanft, früh im Jahr stark und sparsam im Winter.', kasten: 'magazin', fleiss: 1, kraft: 1, schwarm: [0.35, 0.85], milben: 1, tracht: [[98, 135, 1], [136, 160, 0.5], [165, 200, 0.85], [201, 245, 0.22]], ernte: [[140, 175], [190, 222]] },
    schaf: { rasse: 'Ouessant-Schafe', t: 'Die kleinste Schafrasse Europas, kaum kniehoch und leicht genug für einen Garten. Zwei Tiere halten die Wiese kurz.', horn: 1, zaun: 'weide', farben: [['dunkelholz', 'tinte'], ['sand', 'bronze'], ['kohle', 'tinte']], namen: ['Liesel', 'Flöckle', 'Bruno', 'Rosa', 'Moritz', 'Wolke'] },
    huhn: { rasse: 'Sundheimer Hühner', t: 'Eine alte Rasse aus Baden: weiß mit schwarzem Hals und Schwanz, ruhig und zutraulich. Die Eier sind hellbraun.', farben: [['schnee', 'tinte', 'altrosa']], ei: 'sand', stall: 'holz', zaun: 'draht', feind: 'ein Marder', namen: ['Berta', 'Frieda', 'Hilde', 'Lotte', 'Elfriede', 'Gerda', 'Trude', 'Paula'] }
  },
  patina: { moos: 0.8, flechte: 0.5 }, // Moos und Flechten mit den Jahren (29z-alter.js)
  wildnis: { n: 'Wilde Ecke', t: 'Ein Stück Wiese, das niemand mäht. Erst kommen Margeriten und Brennnesseln, später ein Holunder.', wo: 'in der wilden Ecke', p: [
    { b: 'gras', c: ['blattgruen', 'stroh'], h: 0.34, n: 13, bl: [150, 260] }, { b: 'korb', c: ['waldgruen', 'papier', 'ocker'], h: 0.36, n: 2.2, bl: [140, 215] }, { b: 'korb', c: ['blattgruen', 'altrosa', 'zinnober'], h: 0.42, n: 1.4, bl: [165, 265] },
    { b: 'dolde', c: ['blattgruen', 'papier'], h: 0.62, n: 1.5, bl: [165, 255] }, { b: 'kerze', c: ['waldgruen', 'oliv'], h: 0.6, n: 2.4, ab: 1, bl: [180, 280] }, { b: 'holz', c: ['dunkelholz', 'lehm'], h: 0.06, n: 0.16 }, { b: 'busch', c: ['waldgruen', 'papier'], h: 1.3, n: 0.22, ab: 4, bl: [145, 175] }
  ] },
wege: [
    { k: 'mulch', n: 'Rindenmulch', t: 'Weich und günstig. Verrottet mit der Zeit.', bild: 'mulch', f: [TOPF.holz, TOPF.dunkelholz] },
    { k: 'kies', n: 'Kies', t: 'Regen läuft einfach durch.', bild: 'kies', f: [TOPF.sand, TOPF.creme, TOPF.schiefer] },
    { k: 'ziegel', n: 'Alte Ziegel', t: 'Vom alten Dach oder aus der Scheuer, dicht an dicht gelegt.', bild: 'ziegel', f: [TOPF.terrakotta, TOPF.holz] }
  ],
  erweiterung: {
    n: 'Nachbarstreifen', t: 'Der Streifen im Osten liegt seit Jahren brach. Die Nachbarn geben ihn gern her, aber die Brombeeren haben ihn fest im Griff.', seite: 'O', m: 6, bild: 'brombeeren',
    schritte: [['any', 3, 'Brombeeren roden'], ['frost', 4, 'Wurzeln ausgraben'], ['frost', 3, 'Boden lockern und ebnen'], ['frost', 2, 'Rasen ansäen']]
  },
  shedStyle: 'gartenhaus', // Bauart (SHEDSTIL)
  shed: {
    wall: ['holz', 'blech', 'stein'], roof: ['flach', 'pult', 'sattel'], cover: ['well', 'trapez', 'holz', 'bitumen', 'faser'], door: ['einfach', 'doppel'], win: ['kein', 'klein', 'gross'],
    col: {
      wall: [null, TOPF.schiefer, TOPF.schieferblau, TOPF.holz, TOPF.creme, TOPF.dunkelholz],
      roof: [null, TOPF.holz, TOPF.schieferblau, TOPF.dunkelholz, TOPF.schiefer, TOPF.holz],
      door: [TOPF.holz, TOPF.schieferblau, TOPF.schieferblau, TOPF.holz, TOPF.creme, TOPF.dunkelholz],
      frame: [TOPF.papier, TOPF.dunkelholz, TOPF.holz, TOPF.schieferblau]
    }
  },
  // Schalter (docs/regionen/REGELWERK.md): Rasen und Mähen, Strom und Solar, Wasserhahn als Rückfall. Abfrage nur über regCan(…)
  can: { lawn: true, power: true, tap: true },
  view: { az: 225 }, // Startkamera: Blickrichtung mit freier Sicht auf die Beete
  // Einfassung am Gartenrand: klassischer Jägerzaun nur entlang der Nordseite vor der Streuobstwiese
  edge: { N: 'jaegerzaun' },
  gelaende: { umgebung: 'bahn', zugang: { s: 'S', aus: 1.5, tor: 'latten' } },
  // Boden, Wege, Rasen: Erde der Beete (zwei Töne im Wechsel), Wegbelag, Rasen je Jahreszeit (win, spr, sum, dry, aut) und seitlicher Rand
  style: 'papier',
  // Farben (Etappe F3): Auswahl aus dem Farbtopf (STYLE.topf), Hintergrund, abstrakter Modus und Kleidung
  farben: {
    liste: ['papier', 'tinte', 'schiefer', 'holz', 'altrosa', 'waldgruen', 'maigruen', 'zinnober', 'terrakotta', 'ocker', 'schieferblau'],
    rollen: { RasenDuerr: 'papier' }, // trocken bleicht das Altrosa aus, statt wie Ligurien zu werden
    horizont: 'papier',
    abstrakt: { farben: ['papier', 'tinte', 'altrosa', 'waldgruen', 'zinnober', 'ocker'], rasen: 'altrosa', horizont: 'ocker' },
    ui: { ton: 'altrosa', akzent: 'zinnober', gut: 'waldgruen', gold: 'ocker', wasser: 'schieferblau' },
    kleid: {
      top: ['terrakotta', 'maigruen', 'schieferblau', 'ocker', 'altrosa', 'papier'],
      pantsC: ['schieferblau', 'tinte', 'waldgruen', 'holz', 'schiefer', 'ocker'],
      boots: ['waldgruen', 'ocker', 'holz', 'tinte', 'zinnober', 'schieferblau'],
    },
  },
  ground: { soil: [TOPF.holz, TOPF.holz], path: TOPF.creme, lawn: { win: TOPF.maigruen, spr: TOPF.maigruen, sum: TOPF.sand, dry: TOPF.sand, aut: TOPF.maigruen, side: TOPF.schiefer } },
  // Hintergrund und Licht: weiche Alb-/Voralpen-Hügel in Grüntönen mit sanftem Horizontdunst
  scene: {
    sky: [TOPF.schnee, TOPF.kohle], hemi: [TOPF.schnee, TOPF.schiefer], sun: TOPF.papier, hill: [TOPF.schiefer, TOPF.kohle], haze: TOPF.schnee,
    hills: [
      { d: 'M0 172 Q170 120 350 148 T720 126 Q875 106 1000 142 L1000 300 L0 300 Z', fill: TOPF.sand, eve: TOPF.kohle, win: TOPF.schnee, rain: TOPF.sand },
      { d: 'M0 206 Q220 158 430 188 T830 164 Q920 154 1000 176 L1000 300 L0 300 Z', fill: TOPF.maigruen, eve: TOPF.kohle, win: TOPF.sand, rain: TOPF.schiefer },
      { d: 'M0 238 Q190 210 400 228 T770 216 Q915 208 1000 226 L1000 300 L0 300 Z', fill: TOPF.schiefer, eve: TOPF.kohle, win: TOPF.schiefer, rain: TOPF.schiefer },
    ],
  },
  // Regionale Requisitenfarben (A1, E18): jede Region wählt ihre Regentonnen-/Zisternenfarben selbst
  props: { barrel: TOPF.schieferblau, scareCoats: [TOPF.schieferblau, TOPF.waldgruen, TOPF.terrakotta, TOPF.holz], scareHats: [TOPF.creme, TOPF.dunkelholz, TOPF.waldgruen] },
  jahr: 2020, welt: 'mitteleuropa',
  monobloc: true,
  hedges: ['wild', 'hainbuche', 'liguster', 'tot'],
  well: 'pumpe',
  werkzeug: 'stahl',
  scheuche: 'stroh',
  frei: { n: 'Süddeutschland', was: ['over:walk'] },
  deko: {
    plastikstuhl: { n: 'Gartenstuhl', c: TOPF.schnee, c2: TOPF.sand },
    monobloc: { n: 'Weißer Monobloc', c: TOPF.schnee, c2: TOPF.sand },
    holzbank: { n: 'Holzbank', c: TOPF.bronze, c2: TOPF.holz },
    metalltisch: { n: 'Metalltisch', c: TOPF.schiefer, c2: TOPF.schieferblau },
    dusche: { n: 'Außendusche', c: TOPF.lehm, c2: TOPF.schieferblau },
    regal: { n: 'Stahl-Holz-Regal', c: TOPF.schiefer, c2: TOPF.bronze },
    brunnen: { n: 'Schwengelpumpe', c: TOPF.dunkelholz, c2: TOPF.schiefer }
  },
  chr: {
    hats: ['stroh', 'sonne', 'kappe', 'basecap', 'fischer', 'muetze', 'kapuze', 'keiner'], regen: { farbe: 'ocker', schnitt: 'knebel', stiefel: 'ocker' }, // gelber Friesennerz
    def: { top: 1, topArt: 'tee', pattern: 'uni', pants: 'latz', pantsC: 0, boots: 0, bootArt: 'stiefel', hat: 'keiner', extra: 'keins' },
    pool: {
      f: ['Gertrud', 'Hannelore', 'Rosi', 'Erika', 'Lena', 'Mira', 'Aylin', 'Paula'],
      m: ['Karl', 'Eugen', 'Jonas', 'Emre', 'Matthis'],
      nb: ['Toni', 'Kim', 'Luca'],
      pants: ['hose', 'latz', 'shorts', 'rock']
    }
  },
  // Woran Lichterketten hängen dürfen (85h-strom.js)
  anker: [{ k: 'dach' }, { k: 'baum', max: 7 }, { k: 'pfosten', max: 7 }],
  // Umgebungsgeräusche (92-klang.js): ferne Dorfkirche und abends Grillen im Sommer
  amb: [{ k: 'glocke', von: 1, bis: 366, p: 0.45 }, { k: 'grille', von: 155, bis: 260, p: 1.4 }, { k: 'frosch', von: 130, bis: 230, p: 0.6 }],
  // Regionale Musik (92-klang.js): ruhiges Dur / Pentatonik, klassischer weicher Zupf- und Flächenklang
  music: { // Stubenmusik mit Hackbrett, Zither und Gitarre, Ländler im Dreiertakt
    voice: 'classic', takt: 6, zweit: -2,
    scale: [0, 2, 4, 5, 7, 9, 11], penta: [0, 2, 4, 7, 9],
    progs: [[0, 4, 4, 0], [0, 3, 4, 0], [0, 0, 4, 0]],
    rootOff: 0, bpmScale: 1.35, densScale: 1,
    weisen: [
      { n: 'Ländler', ak: [0, 4, 4, 0], m: '4 . 7 . 9 . | 8 . 7 . 4 . | 8 . 6 . 4 . | 5 . 6 . 8 . | 10 . 8 . 6 . | 4 5 6 . 8 . | 9 . 7 . 4 . | 7 . . . . .' },
      { n: 'Heimweg', ak: [0, 3, 4, 0], m: '7 . 9 . 11 . | 9 . 7 . 4 . | 5 . 7 . 10 . | 9 . 7 . 5 . | 6 . 8 . 8 . | 9 8 6 . 4 . | 7 . 4 . 2 . | 0 . . . . .' },
      { n: 'Stube', ak: [0, 4, 4, 0], m: '2 . . 4 . . | 7 . . . . . | 6 . . 7 . . | 4 . . . . . | 8 . . 6 . . | 4 . 5 . 6 . | 7 . . 9 . . | 7 . . . . .' }
    ]
  },
  // Regionale Vogelstimmen (92-klang.js, CALLK): klassischer mitteleuropäischer Gartenchor + Kuckuck im Frühjahr
  birdCalls: [
    { k: 'chirp', p: 2 }, { k: 'trill', p: 1 }, { k: 'amsel', p: 1 },
    { k: 'meise', p: 2 }, { k: 'rotk', p: 1 },
    { k: 'kuckuck', von: 'kuckuckVon', bis: 'kuckuckBis', p: 0.6 }
  ],
  // Sprüche nach Schlüssel (64-sprueche.js): keine Änderungen
  say: {},
  // ---- Wasserquellen (A4, Etappe 1b): Liste mit Eigenschaften, gelesen von 46-strom.js und 40-simulation.js ----
  // quellen: woher das Wasser kommt. art: 'regen' (vom Dach, zählt als Regenwasser) oder 'leitung' (Leitungswasser, getrennt gezählt);
  // kap: Fassungsvermögen in Litern (Liste = Stufen, null = unbegrenzt); foerder: wie es zum Beet kommt ('selbst' = füllt sich oder fließt von
  // allein, 'keine' = wird nicht zum Gießen genutzt); aufwand: Arbeit in Bautagen (Ausbau, wenn es einen gibt: up = Schlüssel in UPS, 28-schuppen.js).
  // geraete: womit gegossen wird. foerder: 'hand' (Gießkanne), 'strom' (Pumpe, Tropfschlauch), 'selbst' (am Wasserhahn, braucht keinen Strom);
  // eff: Wasser, das die Quelle hergeben muss, je Millimeter, der im Beet ankommt, gemessen am Gießen von Hand (= 1).
  // Die Werte stehen zum Vergleich mit dem Feldwirkungsgrad nach FAO (Irrigation Water Management Training Manual No. 4, 1989):
  // Oberflächenbewässerung 60 %, Beregnung 75 %, Tropfbewässerung 90 %. Das Modell nahm für den Tropfschlauch schon 0,78 gegenüber der Kanne;
  // daraus folgt für die Kanne ein Wirkungsgrad von 0,90 × 0,78 = 70 % (zwischen Oberfläche und Beregnung, plausibel für das Gießen von Hand:
  // etwas Wasser läuft ab oder verdunstet vom Blatt). Für den Gartensprenkler gilt der niedrigere Wert der Oberflächenbewässerung (60 %):
  // Der Feldwert von 75 % setzt eine gut ausgelegte Beregnungsanlage voraus; ein Gartensprenkler streut auf Wege und Nachbarbeete, verliert in
  // der Luft und bei Wind Wasser und befeuchtet die Blätter. Faktor also 0,90 × 0,78 / 0,60 = 1,17 (tropf 0,78 < hand 1 < sprenkler 1,17).
  water: {
    quellen: [
      { k: 'tonne', n: 'Regentonne am Schuppendach', art: 'regen', kap: [300, 500], foerder: 'selbst', t: 'Füllt sich über die Dachrinne; Platz für eine zweite Tonne und die große Tonne mit 500 l.' },
      { k: 'teich', n: 'Teich', art: 'regen', kap: null, foerder: 'keine', t: 'Wasserfläche für Tiere; zum Gießen wird er nicht genutzt.' },
      { k: 'hahn', n: 'Wasserhahn (Wasseranschluss)', art: 'leitung', kap: null, foerder: 'selbst', up: 'hahn', t: 'Leitungswasser ohne Ende. Der Gartenschlauch hängt daran; Gießen ist nicht mehr an die Tonne gebunden.' }
    ],
    geraete: [
      { k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 1, quellen: ['tonne'] },
      { k: 'pumpe', n: 'Pumpe an der Regentonne', foerder: 'strom', eff: 1, quellen: ['tonne'] },
      { k: 'schlauch', n: 'Gartenschlauch am Wasserhahn', foerder: 'selbst', eff: 1, quellen: ['hahn'] },
      { k: 'tropf', n: 'Tropfschlauch', foerder: 'strom', eff: 0.78, quellen: ['tonne'] },
      { k: 'sprenkler', n: 'Sprenkler', foerder: 'strom', eff: 1.17, quellen: ['tonne', 'hahn'], blatt: true }
    ]
  },
  // intro: Einstieg beim ersten Besuch, drei Schritte [Titel, Text]; hier leer, weil das Tutorial (85j-tutorial.js) der Einstieg ist
  ziel: 'Erhalte alte Gemüsesorten: Zieh Samen und gib sie an Gärten im Ort weiter.', // worum es hier geht, ein Satz (Begrüßung, Aufgaben, Weltkarte)
  intro: [],
  // ---- Pause (A5, Etappe 1b): Vesper. Mechanik in 91b-rast.js und 64-figur.js (Haltung sit), Inhalt hier ----
  // essen und trinken: Schlüssel der Bilder (RASTDRAW in 91-leben.js); orte: Pausenplätze in Reihenfolge der Vorliebe ('werkbank' nur mit
  // gebauter Werkbank), 'bank' und 'stuhl' sind Platzhalter für A3 und werden erst von einem Deko-Katalog belegt; 'mauer' gibt es nur mit
  // Trockenmauer am Rand (edge); schatten: ab dieser Höchsttemperatur (°C) gilt heiß und die Figur nimmt lieber einen Platz aus heiss (Baum,
  // Dachüberstand); regen: Plätze unter dem Dach bei Regen; dauer: Sekunden Echtzeit am Werktag, am Wochenende oder bei Regen unter
  // dem Dach die zweite Zahl; sprueche: Satz-Liste (Schlüssel rast in 64-sprueche.js); kopf: Beschriftung im Menü der Figur.
  gefaess: { beet: 'weidenkorb', baum: 'sack' }, // worin geerntet wird (82g-gefaess.js)
  pause: {
    n: 'Vesper', kopf: 'Vesper machen', ort: ['werkbank', 'schwelle', 'rasenrand', 'mauer', 'bank', 'stuhl'], heiss: ['baum', 'werkbank', 'schwelle'], regen: ['werkbank', 'schwelle'], schatten: 25, dauer: [26, 48],
    essen: ['brot', 'radi', 'brezel', 'speck', 'kaese'], trinken: ['most', 'apfelsaft'],
    sprueche: [
      'Zeit für ein Vesper, ha jo.',
      'Brot, Käs und Most, mehr brauchts nicht.',
      'Ein Radi, ein Stück Speck, so lässt sich\'s leben.',
      'Ich setz mich kurz hin und schau den Pflanzen beim Wachsen zu.',
      'Die Brezel ist noch warm. Das passt.',
      'Erst hocke, dann schaffe.',
      'Ein Schluck Apfelsaft, dann geht\'s weiter.',
      'So ein Vesper schmeckt im Garten am besten.',
      'Pause muss sein, die Beete laufen nicht davon.',
      'Mei, ist das schön hier. Jetzt erst mal Brotzeit.'
    ]
  },
  feste: [
    { d: 6, n: 'Dreikönig', bau: ['sterne'], farben: ['ocker', 'papier'], t: 'An Dreikönig hängen Papiersterne am Zaun, und man schaut, wie das neue Gartenjahr wird.', vor: 'Bald ist Dreikönig, hol die Sterne raus.', say: 'Segen fürs neue Gartenjahr!' },
    { d: 102, n: 'Osterzeit im Garten', bau: ['wimpel'], farben: ['ocker', 'maigruen', 'schnee'], t: 'Der Frühling ist da. Bunte Bänder flattern am Zaun, und die ersten Radieschen keimen.', vor: 'Bald ist Ostern, die ersten Beete werden grün.', say: 'Frohe Ostern im Stückle!' },
    { d: 175, n: 'Johannistag', gross: true, bild: 'block', bau: ['laternen', 'wimpel'], farben: ['ocker', 'zinnober', 'waldgruen'], kleid: { n: 'Sonntagshemd', an: { topArt: 'hemd', pattern: 'uni', pants: 'hose', hat: 'keiner', extra: 'keins' } }, t: 'Sommersonnenwende: Nach Johanni sticht man keinen Spargel mehr und pflanzt keinen Rhabarber. Abends leuchten Laternen am Zaun.', vor: 'Bald ist Johanni. Letzte Spargelzeit!', say: 'Schöner Johannisabend heute.', dank: 'Das schmeckt nach richtigem Sommer!' },
    { d: 277, n: 'Erntedank', gross: true, bau: ['tafel', 'kuerbisse'], gesicht: false, farben: ['terrakotta', 'ocker', 'holz'], kleid: { n: 'Sonntagshemd', an: { topArt: 'hemd', pattern: 'uni', pants: 'hose', hat: 'keiner', extra: 'keins' } }, t: 'Kürbisse, Äpfel und eingekochte Gläser stehen auf dem Tisch. Das Stückle hat uns durchs Jahr getragen.', vor: 'Bald ist Erntedank. Hol die Kürbisse!', say: 'Schau mal, was alles gewachsen ist.', dank: 'Ein gutes Jahr fürs Stückle.' },
    { d: 315, n: 'Martinstag', bau: ['laternen'], farben: ['ocker', 'terrakotta'], t: 'Abends ziehen Kinder mit Laternen den Weg entlang. Am Zaun brennt ein warmes Licht.', vor: 'Bald ist St. Martin, die Laternen warten.', say: 'Laterne, Laterne, Sonne, Mond und Sterne.' },
    { d: 365, n: 'Silvester', bau: ['sterne'], farben: ['ocker', 'schnee'], feuerwerk: true, t: 'Das Jahr geht zu Ende. Im Beet schläft der Boden unter Laub und Frost.', vor: 'Bald ist Jahreswechsel. Gut abdecken!', say: 'Einen guten Rutsch ins neue Gartenjahr!' }
  ],
  geschichte: {
    n: 'Vom kargen Stückle zum lebendigen Dorf-Garten', ende: 'Johannistag', fertig: 'Das Stückle ist ein Schatz für den Ort', warte: 'Die alten Sorten sind im ganzen Städtle unterwegs. Das feiern wir an Johanni.',
    kapitel: [
      { auf: 'Die ersten Beete warten auf Saat und Kompost. Zieh dir die alten Sorten vor und teile ein Tütchen mit den Nachbarn.', t: 'Die ersten Tütchen', zu: 'Die Nachbarn haben sich gefreut und eine Holzbank an den Zaun gestellt. Man redet schon über die Bohnen.', bau: ['holzbaenke'],
        sagt: [['nachbar', 'So gute Bohnen hatte ich lange nicht.'], ['nachbar', 'Nächstes Jahr sät meine Tochter auch mit.']] },
      { auf: 'Der Sommer ist warm. Bring die Ernte auf den Tisch und koch sie ein, bevor alles auf einmal reif wird.', t: 'Abend unterm Apfelbaum', zu: 'Am Abend hängen die ersten warmen Laternen über dem Zaun. Ein Stückle, in dem man gern sitzen bleibt.', bau: ['laternen'], farben: ['ocker', 'papier'],
        sagt: [['nachbar', 'Hier sitzt man wie im Urlaub.'], ['nachbar', 'Noch ein Glas Apfelsaft?']] },
      { auf: 'Lass die schönsten Pflanzen für Samen stehen. Bald blüht es nicht nur in deinem Beet, sondern auch vor den Häusern.', t: 'Blumenkisten am Zaun', zu: 'Aus den Tütchen sind ganze Holzkisten geworden. Das halbe Städtle kennt deine Sorten.', bau: ['holzkisten'], farben: ['ocker', 'terrakotta', 'schnee', 'altrosa'],
        sagt: [['nachbar', 'Die Ringelblumen leuchten bis zur Straße.'], ['nachbar', 'Ich hab deine Tomaten geteilt.']] },
      { auf: 'Zum großen Sommerfest kommen alle noch einmal zusammen. Das Stückle gehört längst zur Geschichte des Orts.', t: 'Unser Stückle', zu: 'Am Holzbogen steht nun der Name des Gartens. Die alten Sorten gehen so schnell nicht mehr verloren.', bau: ['holzbogen'], farben: ['holz', 'dunkelholz', 'schiefer'],
        sagt: [['nachbar', 'Das bleibt für die nächste Generation.'], ['nachbar', 'Bis zum nächsten Jahr!']] }
    ]
  },
  // Alte Sorten weitergeben (28x-sorten.js): Zweck der Ernte. Herkunft und Geschichten belegt, Quellen je Sorte in docs/modell.md; d, y, bl sind geschätzt
  sorten: {
    n: 'Alte Sorten', t: 'Viele alte Gemüsesorten gibt es nur noch, weil Leute sie im Garten weiterziehen. Lass die schönsten Pflanzen für Samen stehen und gib Tütchen im Ort weiter.',
    start: ['hocker', 'hecker'],
    stufen: [[2, 'die Nachbarschaft', 'Zwei Gärten säen mit.'], [6, 'das halbe Städtle', 'Beim Bäcker redet man über Bohnen.'], [9, 'fast das ganze Städtle', 'Kaum ein Zaun ohne deine Sorten.'], [12, 'das ganze Städtle', 'Jetzt geht so schnell keine mehr verloren.']],
    say: ['Die schönste bleibt stehen, die gibt Samen.', 'Ein Tütle für dich, ein Tütle fürs Städtle.', 'So hat das die Oma auch gemacht.', 'Was in vielen Gärten wächst, geht nicht verloren.', 'Erst trocknen lassen, dann ins Tütle.'],
    liste: [
      { id: 'hocker', k: 'B', n: 'Bunte Hockerbohne', d: 4, y: 0.9, kurz: 'niedrig, zum Auskernen', her: 'Mähringen, Stockach und Mössingen', t: 'Über 70 Jahre in einer Familie weitergegeben. Eine bunte Mischung aus sechs Varianten, 25 bis 40 cm hoch und ohne Stange. Gegessen werden die Kerne.' },
      { id: 'einbohne', k: 'B', n: 'Rote Einbohne', d: 2, y: 0.85, kurz: 'niedrig, die Kerne kommen zu Spätzle', her: 'Auenwald bei Backnang', t: 'Eine Buschbohne aus Familienbesitz. Ihre Kerne gehörten zu „Bohnen und Spätzle“.' },
      { id: 'schaefer', k: 'B', n: 'Schäfermädle', d: 16, y: 1.45, rk: 0.45, s1: 2.1, kurz: 'klettert 2 bis 3 m, zart, trägt spät, braucht eine Rankhilfe', her: 'Neidlingen am Fuß der Schwäbischen Alb', t: 'Seit rund 100 Jahren in einer Familie, in vierter Generation. Sie blüht weiß, die Kerne sind weinrot und weiß.' },
      { id: 'langenau', k: 'B', n: 'Langenauer Stangenbohne', d: 14, y: 1.4, rk: 0.45, s1: 2.1, kurz: 'klettert bis 3 m, blüht lila, braucht eine Rankhilfe', her: 'Langenau bei Ulm', t: 'Im 18. Jahrhundert nahmen Auswanderer sie von der Donau mit ins Banat. 2010 kam sie von dort zurück nach Langenau. Die Hülsen sind grün und violett gesprenkelt.' },
      { id: 'schwaben', k: 'B', n: 'Schwabenbohne', d: 10, y: 1.4, rk: 0.45, s1: 2.1, kurz: 'Feuerbohne, robust, braucht eine Rankhilfe', her: 'Schwaben', t: 'Eine Feuerbohne mit roten Blüten und rosa gesprenkelten Kernen. Sie wird 2 bis 4 m hoch und verträgt auch kühle Sommer. Auch sie gibt es gern zu Spätzle.' },
      { id: 'hecker', k: 'T', n: 'Hecker-Tomate', d: 0, y: 1.05, kurz: 'kleine Früchte, über 2 m hoch, trägt viel', her: 'Gegend um Backnang', t: 'Seit mehr als 50 Jahren zieht die Familie Hecker sie weiter, vermutlich aus einer alten Zuchtsorte. Kleine rote Früchte an langen Rispen, frisch und etwas säuerlich.' },
      { id: 'ochs', k: 'T', n: 'Siebenbürger Ochsenherz', d: -8, y: 0.95, kurz: 'früh, sehr große Früchte', her: 'Leinfelden-Echterdingen', t: 'Eine Haus- und Hofsorte aus Familienbesitz. Schon Ende Juli reifen viele große Früchte auf einmal, manche wiegen 800 bis 900 g. Ideal zum Einkochen.' },
      { id: 'winter', k: 'S', n: 'Winterhäuptchen', d: -4, y: 0.9, kurz: 'Kopfsalat, hält Frost bis −15 °C aus', her: 'Forchtenberg und Brackenheim', t: 'Seit mindestens 120 Jahren in einer Familie. 1922 kam er von Hohenlohe nach Brackenheim, ein Säckle Samen gehörte zur Aussteuer. Jedes Jahr bleiben zwei Köpfe für Samen stehen. Eigentlich sät man ihn Anfang September und erntet im April.' },
      { id: 'altoett', k: 'S', n: 'Altöttinger Großkopfada', d: 3, y: 1.1, kurz: 'Kopfsalat mit großen Köpfen', her: 'Bayern', t: 'Eine bayerische Lokalsorte. Über ihre Geschichte ist wenig aufgeschrieben, umso mehr zählt, wer sie weiterzieht.' },
      { id: 'soefling', k: 'Z', n: 'Rote Söflinger Zwiebel', d: 22, y: 1, kurz: 'flachrund und mild, hält bis Dezember', her: 'Ulm-Söflingen', t: 'Bis in die 1980er Jahre bauten 15 Gärtnereien in Söflingen sie an, heute sind es nur noch wenige. Gesät wird Mitte März, geerntet im September.' },
      { id: 'hoeri', k: 'Z', n: 'Höri-Bülle', d: 18, y: 0.95, kurz: 'hellrot, flach und mild', her: 'Halbinsel Höri am Bodensee', t: 'Bülle heißt Zwiebel. Das Saatgut gibt es nicht zu kaufen, jeder Betrieb auf der Höri zieht sein eigenes. Sie steht in der Arche des Geschmacks.' },
      { id: 'stuttg', k: 'Z', n: 'Stuttgarter Riesen', d: 20, y: 1.15, kurz: 'goldgelb, lagert gut', her: 'Stuttgart', t: 'Eine Lokalsorte, seit 1880 im Handel. Flachrund, goldgelb, scharf und gut zu lagern. In den 1950ern wurde sie viel angebaut.' },
      { id: 'hoernla', k: 'P', n: 'Bamberger Hörnla', d: 12, y: 0.6, kurz: 'klein, fest und nussig, trägt wenig', her: 'Bamberg in Oberfranken', t: 'Schon 1854 erwähnt. Kleine, krumme Knollen, festkochend, mit nussigem Geschmack. Weil sie wenig trägt, wäre sie fast verschwunden. Weitergegeben wird sie als Knolle.' },
      { id: 'sennfeld', k: 'A', n: 'Sennfelder Stiel', d: 0, y: 0.95, kurz: 'Mangold mit breiten Stielen', her: 'Mainfranken und Hohenlohe', t: 'Ein Stielmangold aus Mainfranken und Hohenlohe, seit 2017 in der Arche des Geschmacks.' },
      { id: 'ulmer', k: 'K', n: 'Früher blauer Ulmer Glaskohlrabi', d: -2, y: 0.9, kurz: 'früh, blaue Knollen', her: 'Ulm', t: 'Steht schon 1911 im Gartenbuch von Christ und Lucas.' },
      { id: 'wuerz', k: 'D', n: 'Würzburger Riesen', d: 3, y: 1.2, kurz: 'große Radieschen', her: 'Würzburg in Unterfranken', t: 'Sie steht auf der Roten Liste der gefährdeten Nutzpflanzen. Umso wichtiger ist jeder Garten, der sie weiterzieht.' },
      { id: 'krimberg', k: 'H', n: 'Krimberger Erbse', d: 2, y: 0.95, kurz: 'Zuckererbse, wird mit Schote gegessen', her: 'Bayern', t: 'Eine Zuckererbse, die in Bayern als Lokalsorte erhalten wird.' }
    ],
    gaerten: [
      { id: 'pfarr', n: 'Pfarrgarten', mag: ['B', 'S', 'Z'], gibt: 'winter' }, { id: 'schul', n: 'Schulgarten', mag: ['T', 'D', 'H', 'K'], gibt: 'wuerz' }, { id: 'kita', n: 'Kindergarten', mag: ['T', 'H'], gibt: 'krimberg' },
      { id: 'hirsch', n: 'Gasthof Hirsch', mag: ['B', 'P', 'Z'], gibt: 'hoernla' }, { id: 'bach', n: 'Bauernhaus am Bach', mag: ['B', 'S'], gibt: 'schaefer' }, { id: 'heim', n: 'Seniorenheim', mag: ['B', 'T', 'S'], gibt: 'langenau' },
      { id: 'bahn', n: 'Kleingärten am Bahndamm', mag: ['T', 'K', 'D'], gibt: 'ochs' }, { id: 'back', n: 'Backhaus', mag: ['Z', 'P', 'B'], gibt: 'soefling' }, { id: 'muehle', n: 'Alte Mühle', mag: ['A', 'Z', 'S'], gibt: 'hoeri' },
      { id: 'siedl', n: 'Gemeinschaftsgarten', mag: ['A', 'D', 'S'], gibt: 'sennfeld' }, { id: 'wein', n: 'Gartenhäusle am Berg', mag: ['K', 'S', 'H'], gibt: 'ulmer' }, { id: 'obst', n: 'Hofladen', mag: ['P', 'A', 'B'], gibt: 'schwaben' }
    ]
  },
  // Haltbar machen (28f-haltbar.js, I3). Weißkohl wächst im Spiel nicht, gehobelter Kohlrabi gärt genauso zu Kraut. Mengen und Tage geschätzt.
  recipes: [
    ['erdbeer', 'Erdbeeren mit Sahne', { R: 0.3 }],
    ['tomsal', 'Tomatensalat mit Basilikum', { T: 0.5, b: 0.05 }],
    ['kohlrabi', 'Kohlrabi in Rahmsoße', { K: 0.4 }],
    ['bohnen', 'Bohnensalat mit Zwiebeln', { B: 0.3, Z: 0.05 }],
    ['kartsal', 'Kartoffelsalat', { P: 1, Z: 0.1 }],
    ['suppe', 'Gemüsesuppe', { C: 0.2, L: 0.3, P: 0.3 }],
    ['kuerbis', 'Kürbissuppe', { Q: 1, Z: 0.05 }],
    ['lauch', 'Lauchkuchen', { L: 0.4, Z: 0.1 }],
    ['gurke', 'Gurkensalat mit Dill', { U: 1, X: 0.03 }],
    ['mangold', 'Mangold-Quiche', { A: 0.6, Z: 0.05 }],
    ['bete', 'Rote-Bete-Salat', { V: 0.5 }],
    ['paprika', 'Gefüllte Paprika', { I: 0.6, T: 0.3 }],
    ['quark', 'Kartoffeln mit Kräuterquark', { P: 0.6, c: 0.05 }],
    ['feld', 'Feldsalat mit Kartoffeldressing', { F: 0.1, P: 0.2 }],
    ['datschi', 'Zwetschgendatschi', { Zw: 1 }],
    ['kirsch', 'Kirschenmichel', { Ki: 0.5 }],
    ['pfann', 'Pfannkuchen mit Apfelmus', { 'n:ei': 3, Ap: 0.4 }],
    ['spinatei', 'Spinat mit Spiegelei', { N: 0.3, P: 0.4, 'n:ei': 2 }],
    ['honigkuchen', 'Honigkuchen', { 'n:honig': 0.5, 'n:ei': 2 }],
    ['hutzelbrot', 'Hutzelbrot', { 'h:hutzeln': 1, 'h:apfelringe': 1 }],
    ['krautspatz', 'Krautspätzle', { 'h:kohlrabikraut': 1, Z: 0.05 }],
    ['vesper', 'Vesperbrett mit Salzgurken', { 'h:salzgurken': 1, D: 0.1 }],
    ['griess', 'Grießbrei mit Zwetschgen', { 'h:zwetschgenglas': 1 }],
    ['nudeln', 'Nudeln mit Tomatensoße', { 'h:tomatenglas': 1 }],
    ['rhabarber', 'Rhabarberkuchen', { h: 0.8, 'n:ei': 3 }],
    ['traeuble', 'Träubleskuchen', { j: 0.5, 'n:ei': 3 }]
  ],
  // Zum Nachkochen zu Hause, für vier Personen: [Zutaten, Schritte, geprüft an]. Eigene Worte, haushaltsübliche Mengen, nicht die Mengen des Spiels
  kueche: {
    erdbeer: [['750 g Erdbeeren', '2 EL Zucker', '1 TL Zitronensaft', '200 ml Schlagsahne', '1 Päckchen Vanillezucker'],
      ['Erdbeeren kurz waschen, erst danach die Kelche entfernen, große halbieren.', 'Mit Zucker und Zitronensaft mischen und 15 Minuten ziehen lassen.', 'Sahne mit dem Vanillezucker steif schlagen und dazu servieren.'], 'lecker.de'],
    tomsal: [['800 g reife Tomaten', '1 kleine Zwiebel', '2 EL Weinessig', '4 EL Öl', '1 Handvoll Basilikum', 'Salz, Pfeffer, 1 Prise Zucker'],
      ['Tomaten in Scheiben schneiden, den Stielansatz entfernen.', 'Zwiebel fein würfeln und mit Essig, Salz, Pfeffer und Zucker verrühren, dann das Öl unterschlagen.', 'Über die Tomaten geben und zehn Minuten ziehen lassen, nicht im Kühlschrank.', 'Basilikum erst zum Schluss zupfen.'], 'lecker.de, familienkost.de'],
    kohlrabi: [['3 Kohlrabi, etwa 700 g', '1 kleine Zwiebel', '2 EL Butter', '1 EL Mehl', '300 ml Gemüsebrühe', '150 ml Sahne', 'Salz, Pfeffer, Muskat'],
      ['Kohlrabi schälen und in Stifte schneiden, die zarten Blätter hacken.', 'Zwiebel in Butter glasig dünsten, Kohlrabi kurz mitdünsten und mit Mehl bestäuben.', 'Brühe unter Rühren angießen und zugedeckt zehn bis zwölf Minuten garen.', 'Sahne zugeben, kurz einkochen lassen, mit Muskat würzen und die Blätter darüberstreuen.'], 'kuechengoetter.de, lecker.de'],
    bohnen: [['750 g grüne Buschbohnen', '1 Zwiebel', '3 Zweige Bohnenkraut', '3 EL Weinessig', '4 EL Öl', '1 TL Zucker', 'Salz und Pfeffer'],
      ['Bohnen putzen und in Stücke brechen.', 'Mit dem Bohnenkraut in Salzwasser 10 bis 15 Minuten kochen. Roh sind Bohnen giftig, unter zehn Minuten reichen nicht.', 'Abgießen und eine halbe Tasse vom Sud aufheben. Zwiebel fein würfeln und mit Essig, Zucker, Salz, Pfeffer und Sud verrühren.', 'Über die warmen Bohnen geben, das Öl unterheben und zwei Stunden ziehen lassen.'], 'lecker.de, utopia.de'],
    kartsal: [['1 kg festkochende Kartoffeln', '1 Zwiebel', '300 ml kräftige Fleisch- oder Gemüsebrühe', '4 EL Weinessig', '1 TL Senf', '5 EL Rapsöl', 'Salz, Pfeffer, 1 Prise Zucker'],
      ['Kartoffeln mit Schale kochen, noch heiß pellen und in dünne Scheiben schneiden.', 'Brühe mit fein gehackter Zwiebel, Essig, Senf, Salz, Pfeffer und Zucker aufkochen und über die warmen Kartoffeln gießen.', 'Zugedeckt eine Stunde ziehen lassen und dabei ab und zu wenden.', 'Erst jetzt das Öl unterheben. Der Salat muss glänzen und beim Rühren schmatzen.'], 'kuechengoetter.de, schmeck-den-sueden.de'],
    suppe: [['4 Möhren', '1 große Stange Lauch', '400 g Kartoffeln', '1 Stück Sellerie', '1 Zwiebel', '2 EL Butter', '1,4 l Brühe', 'Petersilie, Salz, Pfeffer'],
      ['Gemüse putzen und in gleich große Würfel schneiden, Lauch gründlich ausspülen.', 'Zwiebel in Butter dünsten, Möhren, Sellerie und Kartoffeln fünf Minuten mitdünsten.', 'Brühe angießen und 15 Minuten kochen, den Lauch in den letzten fünf Minuten.', 'Abschmecken und mit Petersilie bestreuen.'], 'lecker.de, ages.at'],
    kuerbis: [['1 Hokkaido-Kürbis, etwa 1 kg', '1 Zwiebel', '1 kleines Stück Ingwer', '2 EL Butter', '700 ml Gemüsebrühe', '150 ml Sahne', 'Salz, Pfeffer, Kürbiskerne'],
      ['Kürbis waschen, entkernen und mit Schale würfeln. Ein Stückchen roh probieren: Schmeckt es bitter, den ganzen Kürbis wegwerfen, das ist giftig.', 'Zwiebel und Ingwer in Butter dünsten, den Kürbis kurz mitdünsten.', 'Brühe angießen, 20 Minuten weich kochen und fein pürieren.', 'Sahne einrühren, würzen und mit gerösteten Kürbiskernen servieren.'], 'verbraucherzentrale.de, schmeck-den-sueden.de'],
    lauch: [['300 g Mehl', '15 g frische Hefe, 150 ml lauwarme Milch', '40 g Butter, 1 TL Salz', '4 Stangen Lauch, etwa 600 g', '1 Zwiebel', '150 g Speckwürfel', '400 g saure Sahne', '4 Eier', 'Kümmel, Muskat, Pfeffer'],
      ['Aus Mehl, Hefe, Milch, Butter und Salz einen Teig kneten und eine Stunde gehen lassen.', 'Speck auslassen, Zwiebel und Lauch in Ringen darin weich dünsten und abkühlen lassen.', 'Saure Sahne, Eier und Gewürze verrühren und den Lauch untermischen.', 'Teig in einer gefetteten Form von 28 cm mit Rand auslegen, füllen und bei 200 Grad etwa 40 Minuten backen, bis der Guss fest ist.'], 'rewe.de, oetker.ch'],
    gurke: [['2 Salatgurken', '150 g saure Sahne', '1 Bund Dill', '3 EL Weinessig', '3 EL Öl', '1 TL Salz, 1 Prise Zucker, Pfeffer'],
      ['Gurken schälen, dünn hobeln, salzen und zehn Minuten stehen lassen, dann leicht ausdrücken.', 'Saure Sahne, Essig, Öl, Zucker und Pfeffer verrühren.', 'Dill hacken und mit der Soße unter die Gurken heben.', 'Gleich essen, sonst wird er wässrig. Schmeckt eine Gurke aus dem Garten bitter, nicht verwenden.'], 'lecker.de, rewe.de'],
    mangold: [['250 g Mehl', '125 g kalte Butter', '1 Ei, 1 Prise Salz', '700 g Mangold', '1 Zwiebel', '200 g saure Sahne', '3 Eier', '100 g geriebener Bergkäse', 'Salz, Pfeffer, Muskat'],
      ['Mehl, Butter, Ei und Salz rasch verkneten, 30 Minuten kalt stellen und eine Form von 28 cm damit auslegen.', 'Mangoldstiele in Streifen mit der Zwiebel fünf Minuten dünsten, die Blätter zugeben, bis sie zusammenfallen. Gut abtropfen lassen.', 'Saure Sahne, Eier, Käse und Gewürze verrühren und mit dem Mangold mischen.', 'Auf den Teig geben und bei 190 Grad 35 bis 40 Minuten goldbraun backen.'], 'madamecuisine.de, extra.orf.at'],
    bete: [['800 g Rote Bete', '1 säuerlicher Apfel', '1 kleine Zwiebel', '3 EL Apfelessig', '4 EL Öl', '1 EL geriebener Meerrettich', '1/2 TL Kümmel, 1 TL Zucker, Salz'],
      ['Knollen waschen, nicht anschneiden, und mit Schale je nach Größe 45 bis 60 Minuten weich kochen.', 'Kalt abschrecken, die Schale mit den Händen abstreifen, am besten mit Handschuhen, und in Scheiben schneiden.', 'Essig, Öl, Meerrettich, Kümmel, Zucker und Salz verrühren, Apfel und Zwiebel fein würfeln.', 'Alles mischen und mindestens eine Stunde, besser über Nacht, ziehen lassen.'], 'familienkost.de, kuechengoetter.de'],
    paprika: [['4 große Paprika', '500 g gemischtes Hackfleisch', '70 g Reis', '1 Ei', '1 Zwiebel', '500 g passierte Tomaten', '250 ml Brühe', 'Salz, Pfeffer, Paprikapulver, 1 TL Zucker'],
      ['Reis halb gar kochen. Von den Paprika einen Deckel abschneiden und die Kerne entfernen.', 'Hackfleisch mit Reis, Ei, gehackter Zwiebel und Gewürzen mischen und locker einfüllen.', 'Tomaten, Brühe und Zucker in einem Topf aufkochen und die Paprika hineinstellen.', 'Zugedeckt 45 bis 50 Minuten sanft schmoren, bis das Fleisch ganz durch ist.'], 'kuechengoetter.de, rewe.de'],
    quark: [['1 kg festkochende Kartoffeln', '500 g Quark', '100 ml Milch', '1 großes Bund Schnittlauch', '1 kleine Zwiebel', 'Salz, Pfeffer, 2 EL Leinöl'],
      ['Kartoffeln waschen und mit Schale in Salzwasser 20 bis 25 Minuten kochen.', 'Quark mit Milch glatt rühren und mit Salz und Pfeffer würzen.', 'Schnittlauch in Röllchen und die fein gehackte Zwiebel unterheben.', 'Kartoffeln am Tisch pellen, dazu den Quark mit Leinöl beträufeln. Grüne Stellen großzügig wegschneiden.'], 'familienkost.de, kuechengoetter.de'],
    feld: [['200 g Feldsalat', '1 große mehlige Kartoffel', '1 Zwiebel', '100 g Speckwürfel', '150 ml heiße Brühe', '3 EL Weinessig', '4 EL Öl', '1 TL Senf, Salz, Pfeffer'],
      ['Feldsalat gründlich waschen, die Wurzeln nur knapp abschneiden, damit die Rosetten halten.', 'Kartoffel weich kochen, pellen, noch heiß zerdrücken und mit Brühe, Essig, Senf und Öl zu einer sämigen Soße rühren.', 'Speck mit den Zwiebelwürfeln knusprig braten.', 'Salat erst am Tisch mit der lauwarmen Soße mischen und den Speck darübergeben.'], 'kuechengoetter.de, utopia.de'],
    datschi: [['450 g Mehl', '20 g frische Hefe, 200 ml lauwarme Milch', '80 g Butter, 80 g Zucker, 1 Ei', '1,5 kg Zwetschgen', 'für die Streusel: 180 g Mehl, 90 g Butter, 90 g Zucker', '1 TL Zimt'],
      ['Hefeteig kneten und eine Stunde an einem warmen Ort gehen lassen.', 'Auf einem gefetteten Blech ausrollen und noch einmal 15 Minuten gehen lassen.', 'Zwetschgen entsteinen, aufklappen und dicht wie Dachziegel stehend in den Teig drücken.', 'Streusel aus Mehl, Butter und Zucker darüberkrümeln und bei 180 Grad 35 bis 40 Minuten backen. Den Zimt zum Schluss.'], 'neff-home.com, backdorf.de'],
    kirsch: [['6 altbackene Brötchen', '400 ml warme Milch', '500 g Sauerkirschen, entsteint', '3 Eier', '80 g weiche Butter', '100 g Zucker', '1 TL Zimt, 50 g gemahlene Mandeln'],
      ['Brötchen in dünne Scheiben schneiden, mit der Milch übergießen und 20 Minuten einweichen.', 'Eier trennen. Butter, Zucker und Eigelb schaumig rühren, mit Zimt und Mandeln unter die Brötchen mischen.', 'Kirschen unterheben, Eiweiß steif schlagen und vorsichtig unterziehen.', 'In eine gefettete Form füllen und bei 180 Grad 45 bis 50 Minuten goldbraun backen. Warm mit Vanillesoße essen.'], 'schmeck-den-sueden.de, utopia.de'],
    pfann: [['250 g Mehl', '500 ml Milch', '3 Eier', '1 Prise Salz', 'Butter zum Braten', '1 kg Äpfel', '100 ml Wasser, 2 EL Zucker, etwas Zitronensaft'],
      ['Äpfel schälen, entkernen, würfeln und mit Wasser, Zucker und Zitronensaft 15 Minuten weich kochen, dann zerdrücken.', 'Mehl, Salz und die Hälfte der Milch glatt rühren, dann Eier und restliche Milch zugeben und 20 Minuten quellen lassen.', 'In heißer Butter dünne Pfannkuchen von beiden Seiten goldbraun backen.', 'Mit dem Apfelmus bestreichen und aufrollen.'], 'kuechengoetter.de, familienkost.de'],
    spinatei: [['1 kg frischer Spinat', '1 kg Kartoffeln', '1 Zwiebel', '1 EL Butter', '150 ml Sahne', '8 Eier', 'Salz, Pfeffer, Muskat'],
      ['Kartoffeln schälen und in Salzwasser gar kochen.', 'Spinat verlesen, mehrmals waschen und tropfnass in einem großen Topf zusammenfallen lassen, ausdrücken und grob hacken.', 'Zwiebel in Butter dünsten, Spinat und Sahne zugeben, fünf Minuten köcheln und mit Muskat würzen.', 'Eier in der Pfanne braten und auf dem Spinat servieren.'], 'lecker.de, lidl-kochen.de'],
    honigkuchen: [['250 g Honig', '125 g Butter', '125 g Zucker', '2 Eier', '200 ml Sahne', '500 g Mehl', '1 Päckchen Backpulver', '2 EL Lebkuchengewürz'],
      ['Honig, Butter und Zucker langsam erwärmen, bis alles flüssig ist, und abkühlen lassen.', 'Eier und Sahne unterrühren, dann Mehl, Backpulver und Gewürz.', 'Auf ein gefettetes Blech mit hohem Rand streichen und bei 175 Grad 25 bis 30 Minuten backen.', 'In Stücke schneiden und zwei Tage in der Dose durchziehen lassen. Nicht für Kinder unter einem Jahr.'], 'lecker.de, utopia.de'],
    hutzelbrot: [['200 g getrocknete Birnen (Hutzeln)', '200 g Dörrzwetschgen, 200 g getrocknete Feigen', '100 g Apfelringe, 100 g Rosinen', '150 g Haselnüsse oder Walnüsse', '250 g Roggenmehl, 250 g Weizenmehl', '1 Würfel frische Hefe', '150 g Honig', '1 TL Zimt, 1 TL Anis, 1 Prise Salz'],
      ['Birnen und Zwetschgen über Nacht einweichen. Das Wasser aufheben und die Früchte klein schneiden.', 'Aus Mehl, Hefe, Honig, Salz, Gewürzen und etwa 250 ml vom warmen Fruchtwasser einen festen Teig kneten und eine Stunde gehen lassen.', 'Früchte und Nüsse einkneten, drei Laibe formen und noch einmal eine Stunde gehen lassen.', 'Bei 180 Grad 50 bis 60 Minuten backen, heiß mit Fruchtwasser bestreichen und einige Tage in ein Tuch gewickelt durchziehen lassen.'], 'de.wikibooks.org, kuechengoetter.de'],
    krautspatz: [['400 g Mehl', '4 Eier', '150 ml kaltes Wasser, 1 TL Salz', '500 g Sauerkraut, mit Kohlrabikraut geht es genauso', '1 große Zwiebel', '150 g Speckwürfel', '2 EL Butter, Pfeffer, Kümmel'],
      ['Mehl, Eier, Wasser und Salz mit dem Kochlöffel schlagen, bis der Teig Blasen wirft, und 15 Minuten ruhen lassen.', 'Durch die Presse oder vom Brett in kochendes Salzwasser schaben. Was oben schwimmt, abschöpfen und abtropfen lassen.', 'Speck und Zwiebel in Butter braun braten, das ausgedrückte Kraut zugeben und zehn Minuten mitbraten.', 'Spätzle unterheben und alles zusammen braten, bis sie leicht knusprig sind.'], 'oekotest.de, kuechengoetter.de'],
    vesper: [['400 g reifer Camembert', '80 g weiche Butter', '1 kleine Zwiebel', '1 TL Paprikapulver, 1/2 TL Kümmel, Salz', '1 Schuss Bier', '1 Bund Radieschen', '6 Salzgurken', 'Bauernbrot oder Brezeln'],
      ['Camembert mit der Gabel zerdrücken und mit der Butter vermengen.', 'Paprika, Kümmel, Salz und Bier unterrühren und eine Stunde kalt stellen.', 'Zwiebel erst kurz vor dem Essen fein hacken und unterheben, sonst wird sie bitter.', 'Mit Radieschen, Salzgurken und Brot auf ein Holzbrett legen.'], 'lecker.de, gaumenfreundin.de'],
    griess: [['1 l Milch', '100 g Weichweizengrieß', '3 EL Zucker', '1 Päckchen Vanillezucker, 1 Prise Salz', '1 Glas eingemachte Zwetschgen', '1 EL Speisestärke, etwas Zimt'],
      ['Milch mit Zucker, Vanillezucker und Salz unter Rühren aufkochen.', 'Grieß langsam einrieseln lassen, zwei Minuten rühren und zugedeckt fünf Minuten quellen lassen.', 'Zwetschgen mit Saft erhitzen, die Stärke in kaltem Wasser anrühren und damit binden.', 'Brei in Teller geben und die warmen Zwetschgen mit Zimt darüber.'], 'lecker.de, rewe.de'],
    nudeln: [['500 g Nudeln', '700 ml eingekochte Tomatensoße', '1 Zwiebel', '2 Knoblauchzehen', '2 EL Öl', '60 g geriebener Hartkäse', 'Salz, Pfeffer, Oregano'],
      ['Glas prüfen: Der Deckel muss fest sitzen und darf nicht gewölbt sein. Riecht oder zischt es seltsam, wegwerfen und nicht probieren.', 'Zwiebel und Knoblauch im Öl dünsten, die Soße zugeben und mindestens zehn Minuten kochen.', 'Nudeln bissfest kochen und mit etwas Kochwasser in die Soße geben.', 'Mit Käse bestreut servieren.'], 'utopia.de, lecker.de'],
    rhabarber: [['750 g Rhabarber', '150 g weiche Butter', '150 g Zucker', '3 Eier', '200 g Mehl, 2 TL Backpulver', '3 EL Milch', 'für die Haube: 120 g Zucker, 1 TL Zitronensaft'],
      ['Rhabarber schälen und in Stücke schneiden. Nur die Stiele nehmen, die Blätter sind giftig.', 'Eier trennen. Butter, Zucker und Eigelb schaumig rühren, Mehl, Backpulver und Milch zugeben und in eine Springform von 26 cm streichen.', 'Rhabarber darauf verteilen und bei 180 Grad 40 Minuten backen.', 'Eiweiß mit Zucker und Zitronensaft steif schlagen, daraufstreichen und noch 15 Minuten backen, bis die Haube hellbraun ist.'], 'rewe.de, lecker.de'],
    traeuble: [['250 g Mehl', '125 g kalte Butter', '260 g Zucker', '4 Eier', '500 g rote Johannisbeeren', '1 EL Speisestärke', '1 EL Semmelbrösel', '80 g gemahlene Mandeln'],
      ['Eier trennen. Mehl, Butter, 80 g Zucker und zwei Eigelb verkneten, 30 Minuten kalt stellen, eine Springform von 26 cm auslegen und bei 180 Grad 20 Minuten vorbacken.', 'Beeren waschen, trocknen und mit einer Gabel von den Rispen streifen. Den Boden mit Bröseln bestreuen.', 'Eiweiß steif schlagen, dabei 180 g Zucker einrieseln lassen, dann Stärke und Mandeln unterheben. Die Beeren unter zwei Drittel davon ziehen.', 'Einfüllen, den Rest daraufstreichen und weitere 25 bis 30 Minuten backen. Ganz auskühlen lassen.'], 'kuechengoetter.de, rewe.de']
  },
  haltbar: { ort: 'dach', n: 'Haltbar machen', t: 'Schnüre unter dem Dachrand, Steintopf und Einmachgläser. So reicht die Ernte bis in den Winter.', sachen: [
    { id: 'apfelringe', n: 'Apfelringe', t: 'In Ringe geschnitten, auf die Schnur gefädelt.', k: 'Ap', kg: 1.2, tage: 6, von: 225, bis: 340, c: 'creme', form: 'ring', say: 'Apfelringe auf die Schnur, wie bei der Oma.' },
    { id: 'hutzeln', n: 'Hutzeln', t: 'Getrocknete Birnen fürs Hutzelbrot.', k: 'Bi', kg: 1.2, tage: 9, von: 225, bis: 330, c: 'bronze', form: 'kugel', say: 'Des gibt a guts Hutzelbrot.' },
    { id: 'kohlrabikraut', n: 'Kohlrabikraut', t: 'Fein gehobelt, gesalzen und gestampft. Gärt wie Sauerkraut.', k: 'K', kg: 1, tage: 21, von: 140, bis: 335, art: 'gaer', c: 'papier', form: 'streifen', say: 'Fest stampfen, bis der Saft drübersteht.' },
    { id: 'salzgurken', n: 'Salzgurken', t: 'Mit Dill in der Salzlake.', k: 'U', kg: 1, tage: 10, von: 180, bis: 285, art: 'gaer', c: 'oliv', form: 'streifen', say: 'Ab in die Lake mit euch.' },
    { id: 'zwetschgenglas', n: 'Eingemachte Zwetschgen', t: 'Mit etwas Zimt im Glas.', k: 'Zw', kg: 1, tage: 1, von: 200, bis: 300, art: 'glas', c: 'indigo', form: 'kugel', say: 'Deckel zu, der Winter kann kommen.' },
    { id: 'tomatenglas', n: 'Tomatensoße im Glas', t: 'Eingekocht, bis der Löffel stehen bleibt.', k: 'T', kg: 1.5, tage: 1, von: 195, bis: 300, art: 'glas', c: 'zinnober', form: 'kugel', say: 'Rühren, rühren, bloß nicht anbrennen.' }
  ] },
  // Ruhige Nachbarn am Zaun (E45 #13): seltener als in New York, keine Aufgabenflut
  nbPause: 27,
  haendler: { n: 'Resi mit dem Lastenrad', bild: 'rad', t: 'Resi fährt mit dem Lastenrad von Garten zu Garten und tauscht, was die einen übrig haben und die anderen suchen.', say: ['Grüß Gott! Magst was tauschen?', 'Schau ruhig nei in mei Kischt.', 'Heut han i was Bsonders dabei.'], chr: { skin: 1, hair: 2, hairC: 2, topArt: 'hemd', top: 3, pants: 'hose', pantsC: 1 } },
  zug: { n: 'Kraniche', t: 'Viele fliegen inzwischen über Oberschwaben und Bayern. Man hört ihr Trompeten, lange bevor man sie sieht.', w: [[44, 62, 1], [290, 314]], farben: ['schiefer', 'sand', 'tinte'], kopf: 'zinnober', hals: 12, beine: true, g: 0.9 },
  nachbarn: [
    { id: 'helga', n: 'Helga', wer: 'Nachbarin von nebenan, zieht seit Jahrzehnten eigene Bohnen', ab: 2, mag: ['B', 'T', 'S'], t: 'Seit vierzig Jahren gärtnert Helga gleich hinter dem Zaun. Wenn etwas übrig ist, tauscht sie gern Saatgut.',
      dank: [{ art: 'samen', k: 'B' }, { art: 'samen', k: 'Z' }, { art: 'samen', k: 'Q' }],
      say: { gruss: ['Grüß Gott! Schön wächst es bei dir.', 'Die Bohnen mögen das warme Wetter.', 'Hajo, man muss nur Geduld haben.'], wunsch: ['Hättest du ein paar frische Bohnen oder Tomaten für meine Küche?', 'Ein schöner Salatkopf würde heute gut passen.'], danke: ['Vergelt’s Gott! So frisch schmeckt es nirgends.', 'Ich leg dir demnächst ein Tütchen Samen ans Tor.'] },
      chr: { skin: 1, hair: 4, hairC: 4, glasses: 'rund', topArt: 'hemd', top: 2, pants: 'rock', pantsC: 1 } },
    { id: 'jonas', n: 'Jonas', wer: 'Junger Vater von gegenüber mit zwei neugierigen Kindern', ab: 3, mag: ['R', 'H', 'C'], t: 'Jonas und seine Kinder bleiben auf dem Weg zum Bäcker gern stehen und staunen über die Beete.',
      dank: [{ art: 'samen', k: 'D' }, { art: 'samen', k: 'H' }, { art: 'samen', k: 'M' }],
      say: { gruss: ['Hallo! Die Kinder schauen jeden Tag nach den Erdbeeren.', 'Richtig schön ruhig bei dir im Stückle.', 'Brauchst du mal Hilfe mit dem Kompost?'], wunsch: ['Gibt es schon reife Erdbeeren oder Zuckererbsen?', 'Ein paar knackige Möhren würden uns den Nachmittag retten.'], danke: ['Große Klasse, danke! Die sind bestimmt sofort weg.', 'Beim nächsten Spaziergang bring ich dir ein paar Blumensamen mit.'] },
      chr: { skin: 1, hair: 3, hairC: 1, beard: 'vollbart', face: 'normal', falten: true, wangen: false, topArt: 'tee', top: 2, pants: 'hose', pantsC: 1, bootArt: 'stiefel', boots: 2, extra: 'blume' } },
    { id: 'kaethe', n: 'Käthe', wer: 'Kräuterkundige vom oberen Weg, trocknet gern Tees', ab: 4, mag: ['Q', 'm', 's'], t: 'Käthe bindet im Sommer Sträuße aus Salbei und Minze und hängt sie unter ihren Dachvorsprung.',
      dank: [{ art: 'samen', k: 'J' }, { art: 'samen', k: 'X' }, { art: 'samen', k: 'A' }],
      say: { gruss: ['Guten Tag! Wie schön das hier duftet.', 'Der Salbei hat einen guten Platz erwischt.', 'Nach dem Regen wächst alles doppelt so schnell.'], wunsch: ['Hast du ein paar Zweige Minze oder Salbei für meinen Tee?', 'Ein kleiner Kürbis wäre schön für den Sonntagstopf.'], danke: ['Das ist lieb, vielen Dank! Ich trink heut Abend eine Tasse auf dich.', 'Ich bring dir mal ein paar frische Kräutersamen vorbei.'] },
      chr: { skin: 1, hair: 6, hairC: 4, falten: true, topArt: 'hemd', top: 4, pants: 'rock', pantsC: 2 } },
    { id: 'mehmet', n: 'Mehmet', wer: 'Nachbar vom Eckladen, backt samstags Fladenbrot', ab: 5, mag: ['U', 'Z', 'J'], t: 'Mehmet schaut auf dem Heimweg gern über den Zaun und tauscht frisches Brot gegen Gartenkräuter.',
      dank: [{ art: 'samen', k: 'U' }, { art: 'samen', k: 'K' }, { art: 'samen', k: 'N' }],
      say: { gruss: ['Servus! Na, was macht die Ernte?', 'Schöne Ordnung in den Beeten.', 'Bei der Sonne werden die Gurken knackig.'], wunsch: ['Ein paar Zwiebeln und Petersilie wären super für morgen.', 'Wenn eine Gurke übrig ist, nehm ich sie gern mit.'], danke: ['Vielen Dank! Das nächste Fladenbrot geht auf mich.', 'Bis bald am Zaun!'] },
      chr: { skin: 2, hair: 1, hairC: 0, beard: 'stoppel', topArt: 'hemd', top: 0, pants: 'hose', pantsC: 0 } }
  ],
  erinnern: { satz: ['Deine {k} vom letzten Jahr — davon schwärmen wir immer noch.', 'Die {k} aus deinem Garten waren ein Gedicht!', 'So gute {k} wie deine hatten wir lange nicht.'], gericht: 'Küche', wort: { B: 'Bohnen', T: 'Tomaten', S: 'Salate', R: 'Erdbeeren', H: 'Erbsen', C: 'Möhren', Q: 'Kürbisse', m: 'Minze', s: 'Salbei', U: 'Gurken', Z: 'Zwiebeln', J: 'Petersilie' } },
  // Wilder Gast (41-schaeden.js): frisst an, was Kaninchen mögen (Wunsch David, 23.12.2026)
  wild: { k: 'kaninchen', n: 'Wildkaninchen', t: 'Kommt in der Dämmerung und frisst am liebsten Salat, Möhrengrün, Kohlrabi, Bohnen und Petersilie.' },
  birds: [
    { k: 'spatz', n: 'Haussperling', p: regYr(0.7, 0.8), wo: 'boden', fh: 1, pt: 1, t: 'Der Haussperling lebt gesellig in Gruppen und nistet unter Dachziegeln. Er badet gern im Staub.' },
    { k: 'amsel', n: 'Amsel', ro: ['wurm', 'beere'], pl: 'Amseln', p: regYr(0.95, 0.9), wo: 'boden', pt: 1, t: 'Die Amsel sucht im Rasen nach Würmern und Larven. Nach Regen kommen die Regenwürmer hoch, da lohnt sich das Suchen.' },
    { k: 'meise', n: 'Kohlmeise', ro: ['laus'], pl: 'Meisen', p: regYr(0.85, 0.95), wo: 'sitz', fh: 1, pt: 1, t: 'Die Kohlmeise frisst Raupen und Blattläuse. Mit einem Nistkasten bleibt sie zum Brüten und füttert ihre Jungen viele hundert Mal am Tag.' },
    { k: 'star', n: 'Star', ro: ['beere'], pl: 'Stare', p: regMon([3, 4, 5, 6, 7, 8, 9, 10], 0.6, 0.12), wo: 'boden', pt: 1, t: 'Der Star glänzt grün und violett und ahmt andere Vögel nach, sogar Handyklingeln. Im Spätsommer mag er Kirschen und Trauben.' },
    { k: 'blaumeise', n: 'Blaumeise', p: regYr(0.8, 0.85), wo: 'sitz', fh: 1, pt: 1, t: 'Die Blaumeise ist kleiner als die Kohlmeise und turnt kopfüber an dünnen Zweigen nach Läusen.' },
    { k: 'feldsp', n: 'Feldsperling', p: regYr(0.45, 0.45), wo: 'boden', fh: 1, pt: 1, t: 'Der Feldsperling hat eine braune Kappe und einen schwarzen Fleck auf der Wange. Er brütet gern in Nistkästen.' },
    { k: 'elster', n: 'Elster', p: regYr(0.72, 0.72), wo: 'boden', pt: 1, t: 'Die Elster baut hoch im Baum ein überdachtes Nest aus Zweigen. Sie ist schlau und neugierig.' },
    { k: 'segler', n: 'Mauersegler', p: regMon([5, 6, 7], 0.35, 0).map((v, m) => (m === 7 ? 0.15 : v)), wo: 'luft', pt: 1, t: 'Der Mauersegler verbringt fast sein ganzes Leben in der Luft, er frisst und schläft sogar im Flug. Er ist nur von Mai bis Anfang August hier.' },
    { k: 'taube', n: 'Ringeltaube', p: regYr(0.55, 0.35), wo: 'boden', pt: 1, t: 'Die Ringeltaube ist die größte Taube bei uns, mit weißem Fleck am Hals. Junge Kohlblätter frisst sie besonders gern.' },
    { k: 'kraehe', n: 'Rabenkrähe', p: regYr(0.4, 0.4), wo: 'boden', pt: 2, t: 'Die Rabenkrähe ist ganz schwarz und sehr klug. Sie sucht im Rasen nach Larven und Würmern.' },
    { k: 'buchfink', n: 'Buchfink', p: regYr(0.5, 0.35), wo: 'boden', fh: 1, pt: 1, t: 'Der Buchfink hat zwei weiße Flügelbinden, das Männchen eine rötliche Brust. Sein Lied endet mit einem Schnörkel.' },
    { k: 'gruenfink', n: 'Grünfink', p: regYr(0.45, 0.45), wo: 'sitz', fh: 1, pt: 2, t: 'Der Grünfink knackt mit seinem kräftigen Schnabel gern Sonnenblumenkerne am Futterhaus.' },
    { k: 'rotschw', n: 'Hausrotschwanz', p: regMon([4, 5, 6, 7, 8, 9], 0.3, 0).map((v, m) => (m === 2 || m === 9 ? 0.12 : v)), wo: 'sitz', pt: 2, t: 'Der Hausrotschwanz zittert mit dem roten Schwanz und singt schon in der Morgendämmerung. Im Winter zieht er in den Süden.' },
    { k: 'mehlschw', n: 'Mehlschwalbe', p: regMon([5, 6, 7, 8], 0.25, 0).map((v, m) => (m === 8 ? 0.15 : v)), wo: 'luft', pt: 2, t: 'Die Mehlschwalbe hat einen weißen Bürzel und klebt ihr Nest aus Lehm außen unter den Dachvorsprung.' },
    { k: 'rotk', n: 'Rotkehlchen', p: regYr(0.56, 0.6), wo: 'boden', fh: 1, pt: 1, t: 'Das Rotkehlchen kommt gern, wenn jemand gräbt: Dann springen Würmer und Käfer heraus.' },
    { k: 'rauchschw', n: 'Rauchschwalbe', p: regMon([5, 6, 7, 8], 0.15, 0).map((v, m) => (m === 3 || m === 8 ? 0.12 : v)), wo: 'luft', pt: 2, t: 'Die Rauchschwalbe hat eine rote Kehle und lange Schwanzspieße. Vor Regen jagt sie tief, weil die Insekten dann niedrig fliegen.' },
    { k: 'stieglitz', n: 'Stieglitz', p: regYr(0.3, 0.25), wo: 'sitz', fh: 1, pt: 2, t: 'Der Stieglitz oder Distelfink hat ein rotes Gesicht und gelbe Flügelbinden. Er pickt Samen aus Disteln und verblühten Sonnenblumen.' },
    { k: 'moench', n: 'Mönchsgrasmücke', ro: ['beere'], p: regMon([4, 5, 6, 7, 8, 9], 0.3, 0).map((v, m) => (m === 9 ? 0.1 : v)), wo: 'sitz', pt: 2, t: 'Die Mönchsgrasmücke trägt eine Kappe, schwarz beim Männchen, braun beim Weibchen. Im Spätsommer frisst sie Holunder und andere Beeren.' },
    { k: 'kleiber', n: 'Kleiber', p: regYr(0.25, 0.4), wo: 'stamm', fh: 1, pt: 2, t: 'Der Kleiber klettert als einziger Vogel bei uns auch kopfüber den Stamm hinunter.' },
    { k: 'specht', n: 'Buntspecht', p: regYr(0.3, 0.35), wo: 'stamm', fh: 1, pt: 2, t: 'Der Buntspecht trommelt im Frühjahr auf Äste, um sein Revier zu zeigen. Am Futterhaus mag er Meisenknödel und Nüsse.' },
    { k: 'gimpel', n: 'Gimpel', ro: ['beere'], p: regYr(0.05, 0.2), wo: 'sitz', fh: 1, pt: 3, wg: 1, t: 'Der Gimpel oder Dompfaff ist rund, mit schwarzer Kappe und rosaroter Brust. Im Winter kommt er öfter in die Gärten.' },
    { k: 'bergfink', n: 'Bergfink', p: regMon([1, 2, 3, 11, 12], 0.12, 0), wo: 'boden', fh: 1, pt: 3, wg: 1, t: 'Der Bergfink brütet in Skandinavien und kommt nur im Winter zu uns, manchmal in großen Schwärmen.' },
    { k: 'zeisig', n: 'Erlenzeisig', p: regMon([1, 2, 3, 10, 11, 12], 0.12, 0.02), wo: 'sitz', fh: 1, pt: 3, wg: 1, t: 'Der Erlenzeisig ist ein kleiner gelbgrüner Fink. Im Winter turnt er an Erlen und Birken nach Samen.' },
    { k: 'haeher', n: 'Eichelhäher', p: regYr(0.28, 0.25), wo: 'boden', fh: 1, pt: 2, t: 'Der Eichelhäher warnt mit lautem Rätschen vor Katze und Habicht. Im Herbst versteckt er Eicheln im Boden. Die vergessenen keimen, so pflanzt er ganze Wälder.' },
    { k: 'tuerkent', n: 'Türkentaube', p: regYr(0.22, 0.16), wo: 'boden', fh: 1, pt: 2, t: 'Die Türkentaube ist zierlicher als die Ringeltaube, sandfarben, mit schwarzem Halbring im Nacken. Erst Mitte des 20. Jahrhunderts kam sie zu uns, ihr Ruf klingt wie „gu-guu-gu“.' }
  ]
};
