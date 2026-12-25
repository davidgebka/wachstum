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
  crops: ['T', 'b', 'M', 'B', 'K', 'C', 'Z', 'S', 'P', 'Q', 'R', 'L', 'E', 'F', 'G', 'U', 'Y', 'W', 'D', 'N', 'J', 'X', 'A', 'H', 'V', 'I', 'c', 't', 's', 'm', 'h', 'u', 'j', 'q', 'l'],
  tanks: ['tonne', 'ibc'], // Regenspeicher von Anfang an, der erste steht im Startgarten (TANKART)
  komposte: ['latten', 'thermo', 'wurm'], // Kompost-Bauarten (KOMPART)
  // Unter Glas und Folie (HUELLE in 28h-huelle.js): Namen, Form und Farbe des Rahmens
  wald: { linde: {}, birke: {}, eiche: {}, walnuss: {}, kiefer: {} }, // Bäume ohne Obst (45b-wald.js)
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
    e: [142, 165], f: [165, 200], o: [1, 1], a: 'Friert in kalten Wintern ab', r: 'Friert in kalten Wintern ab', p: 'Verträgt Winternässe und Dauerfrost nicht',
    d: [205, 232], y: [132, 165], i: [132, 175], n: [85, 150], g: [80, 255],
    é: [140, 165], ó: [130, 180], á: [130, 200], ú: 'Die Sommer sind zu heiß und trocken', ö: [1, 1], banane: 'Erfriert im Winter',
    ü: [195, 218], ò: [110, 205], è: 'Die Sommer sind meist zu kühl', ì: [140, 160], ñ: [105, 165], ù: [140, 160], ź: [125, 170], ĉ: [105, 170], pfirsich: 1, maulbeere: 1,
    feige: 1, ume: 1, olive: 'Erfriert bei strengem Frost', zitrone: 'Erfriert schon bei leichtem Frost', kaki: 'Der Herbst ist zu kurz, die Früchte reifen nicht', yuzu: 'Erfriert bei strengem Frost'
  },
  win: { W: [140, 162], T: [130, 165], b: [135, 175], M: [90, 165], B: [125, 190], G: [90, 250], K: [85, 210], E: [160, 205], C: [80, 165], Z: [70, 110], S: [75, 235], F: [215, 270], P: [95, 135], Q: [130, 160], R: [1, 1], L: [110, 170], U: [135, 165], Y: [130, 165], D: [70, 245], N: [70, 110], J: [80, 190], X: [95, 200], A: [100, 175], H: [75, 130], V: [110, 170], I: [140, 165], c: [90, 260], t: [100, 250], s: [100, 250], m: [90, 260], h: [80, 115], u: [75, 120], j: [70, 115], q: [70, 120], l: [125, 162] },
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
    arten: ['hund', 'katze'],
    start: [{ sp: 'hund', n: 'Wolle', fur: 'schwarzweiss', ears: 'schlapp' }],
    def: { hund: { n: 'Wolle', fur: 'schwarzweiss', ears: 'schlapp' }, katze: { n: 'Minka', fur: 'weiss' }, schildkroete: { n: 'Schorsch', panzer: 'oliv' } },
    names: { hund: ['Wolle', 'Fiete', 'Bello', 'Emma', 'Balu', 'Rudi'], katze: ['Minka', 'Findus', 'Mohrle', 'Mimi', 'Peterle', 'Socke'], schildkroete: ['Schorsch', 'Frieda', 'Gustl', 'Trudi', 'Anton'] }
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
    { n: 'Vogelmiere', form: 'teppich', c: 'blattgruen', von: 1, bis: 170, t: 'Keimt schon bei Kälte und deckt den Boden schnell. Essbar, schmeckt nach jungem Mais.' },
    { n: 'Giersch', form: 'kraut', c: 'waldgruen', von: 95, bis: 300, t: 'Kommt aus kleinen Wurzelstücken wieder. Junge Blätter schmecken wie Petersilie.' },
    { n: 'Franzosenkraut', form: 'kraut', c: 'blattgruen', von: 150, bis: 295, t: 'Mag lockeren, gut gedüngten Gemüseboden und stirbt beim ersten Frost.' },
    { n: 'Vogelmiere', form: 'teppich', c: 'blattgruen', von: 296, bis: 366, t: 'Keimt im Herbst noch einmal.' }
  ] },
  fauna: {
    schnecke: { k: 'igel', n: 'Igel', pl: 'Igel', a: 'Ein', d: 'Der', t: 'Der Igel rollt sich ein. Nachts frisst er Schnecken; im Laubhaufen überwintert er.' }
  },
  // ---- Bild und Klang (R7): die Werte von vor R7, nur hierher gezogen ----
  // Schuppen-Baukasten: was das Paket erlaubt (Teile und Farben; null = Standardfarbe des Teils). Süddeutschland hat alles und den Standardschuppen.
  start: { w: [12, 15], d: [8.5, 10], beete: [2, 3], baeume: [1, 1], abstand: 0.6, weg: 0.7, suedfrei: true }, // Startgarten würfeln (29c-wuerfeln.js)
  momente: [[105, 'Aussaat im Freien'], [136, 'Eisheiligen vorbei'], [175, 'Johannistag'], [210, 'Haupternte'], [265, 'Kürbisse und Äpfel'], [315, 'Martinstag']], // Anlässe im Zeitstreifen
  // Neues Land (29b-land.js): Regel, Arbeitstage und Name je Abschnitt
  // Nutztiere (28n-nutztiere.js): Arten, die es hier gibt, mit Rasse und Bauweise
  robo: { maeher: { names: ['Mähdusa', 'Schnippel', 'Grasmus', 'Hermes', 'Rosi'] } }, // 28r-roboter.js
  nutz: {
    ente: { rasse: 'Indische Laufenten', t: 'Aufrecht wie Flaschen und immer zusammen unterwegs. Bei uns sind sie die bekanntesten Schneckenjäger im Garten.', stall: 'haus', zaun: 'steck', leg: 1, farben: [['schnee', 'schnee'], ['stroh', 'bronze'], ['dunkelholz', 'waldgruen', 'oliv']], namen: ['Paula', 'Emil', 'Trude', 'Wackel', 'Otto', 'Mimi'] },
    biene: { rasse: 'Carnica-Bienen', t: 'Die Kärntner Biene ist in Süddeutschland zu Hause: sanft, früh im Jahr stark und sparsam im Winter.', kasten: 'magazin', fleiss: 1, kraft: 1, schwarm: [0.35, 0.85], milben: 1, tracht: [[98, 135, 1], [136, 160, 0.5], [165, 200, 0.85], [201, 245, 0.22]], ernte: [[140, 175], [190, 222]] },
    schaf: { rasse: 'Ouessant-Schafe', t: 'Die kleinste Schafrasse Europas, kaum kniehoch und leicht genug für einen Garten. Zwei Tiere halten die Wiese kurz.', horn: 1, zaun: 'weide', farben: [['dunkelholz', 'tinte'], ['sand', 'bronze'], ['kohle', 'tinte']], namen: ['Liesel', 'Flöckle', 'Bruno', 'Rosa', 'Moritz', 'Wolke'] },
    huhn: { rasse: 'Sundheimer Hühner', t: 'Eine alte Rasse aus Baden: weiß mit schwarzem Hals und Schwanz, ruhig und zutraulich. Die Eier sind hellbraun.', farben: [['schnee', 'tinte', 'altrosa']], ei: 'sand', stall: 'holz', zaun: 'draht', feind: 'ein Marder', namen: ['Berta', 'Frieda', 'Hilde', 'Lotte', 'Elfriede', 'Gerda', 'Trude', 'Paula'] }
  },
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
  chr: { hats: [], regen: { farbe: 'ocker', schnitt: 'knebel', stiefel: 'ocker' } }, // gelber Friesennerz
  // Woran Lichterketten hängen dürfen (85h-strom.js)
  anker: [{ k: 'dach' }, { k: 'baum', max: 7 }, { k: 'pfosten', max: 7 }],
  // Umgebungsgeräusche (92-klang.js): ferne Dorfkirche und abends Grillen im Sommer
  amb: [{ k: 'glocke', von: 1, bis: 366, p: 0.45 }, { k: 'grille', von: 155, bis: 260, p: 1.4 }],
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
  intro: [],
  // ---- Pause (A5, Etappe 1b): Vesper. Mechanik in 91b-rast.js und 64-figur.js (Haltung sit), Inhalt hier ----
  // essen und trinken: Schlüssel der Bilder (RASTDRAW in 91-leben.js); orte: Pausenplätze in Reihenfolge der Vorliebe ('werkbank' nur mit
  // gebauter Werkbank), 'bank' und 'stuhl' sind Platzhalter für A3 und werden erst von einem Deko-Katalog belegt; 'mauer' gibt es nur mit
  // Trockenmauer am Rand (edge); schatten: ab dieser Höchsttemperatur (°C) gilt heiß und die Figur nimmt lieber einen Platz aus heiss (Baum,
  // Dachüberstand); regen: Plätze unter dem Dach bei Regen; dauer: Sekunden Echtzeit am Werktag, am Wochenende oder bei Regen unter
  // dem Dach die zweite Zahl; sprueche: Satz-Liste (Schlüssel rast in 64-sprueche.js); kopf: Beschriftung im Menü der Figur.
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
  haltbar: { ort: 'dach', n: 'Haltbar machen', t: 'Schnüre unter dem Dachrand, Steintopf und Einmachgläser. So reicht die Ernte bis in den Winter.', sachen: [
    { id: 'apfelringe', n: 'Apfelringe', t: 'In Ringe geschnitten, auf die Schnur gefädelt.', k: 'Ap', kg: 1.2, tage: 6, von: 225, bis: 340, c: 'creme', form: 'ring', say: 'Apfelringe auf die Schnur, wie bei der Oma.' },
    { id: 'hutzeln', n: 'Hutzeln', t: 'Getrocknete Birnen fürs Hutzelbrot.', k: 'Bi', kg: 1.2, tage: 9, von: 225, bis: 330, c: 'bronze', form: 'kugel', say: 'Des gibt a guts Hutzelbrot.' },
    { id: 'kohlrabikraut', n: 'Kohlrabikraut', t: 'Fein gehobelt, gesalzen und gestampft. Gärt wie Sauerkraut.', k: 'K', kg: 1, tage: 21, von: 140, bis: 335, art: 'gaer', c: 'papier', form: 'streifen', say: 'Fest stampfen, bis der Saft drübersteht.' },
    { id: 'salzgurken', n: 'Salzgurken', t: 'Mit Dill in der Salzlake.', k: 'U', kg: 1, tage: 10, von: 180, bis: 285, art: 'gaer', c: 'oliv', form: 'streifen', say: 'Ab in die Lake mit euch.' },
    { id: 'zwetschgenglas', n: 'Eingemachte Zwetschgen', t: 'Mit etwas Zimt im Glas.', k: 'Zw', kg: 1, tage: 1, von: 200, bis: 300, art: 'glas', c: 'indigo', form: 'kugel', say: 'Deckel zu, der Winter kann kommen.' },
    { id: 'tomatenglas', n: 'Tomatensoße im Glas', t: 'Eingekocht, bis der Löffel stehen bleibt.', k: 'T', kg: 1.5, tage: 1, von: 195, bis: 300, art: 'glas', c: 'zinnober', form: 'kugel', say: 'Rühren, rühren, bloß nicht anbrennen.' }
  ] },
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
