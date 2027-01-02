// ---------- Regionen-Paket Ligurien (Etappe 5 — voll lokalisiert nach docs/regionen/ligurien.txt) ----------
// Orto auf Steinterrassen (fasce) mit Trockenmauer (muro a secco), endlicher Zisterne (1200 l, 80 % Dachabfluss,
// kein unbegrenzter Leitungswasser-Rückfall), Mokka-Pause, ligurischer Tier-/Namenswelt, Rezepten und
// geprüften italienischen Sprechblasen (E7/E9). Menüs bleiben auf Deutsch.
REGDEF.lig = (S) => ({
  ...S, wip: false, ownLook: true, n: 'Ligurien', sorten: undefined, gardenName: 'Orto sulla fascia', loc0: 'castellaro', startTag: 20, // gesät wird ab Ende Januar, darum rechnet der Garten früher los
  trees: ['olive', 'feige', 'zitrone', 'birne'],
  crops: ['T', 'b', 'a', 'f', 'e', 'r', 'o', 'p', 'Y', 'W', 'U', 'I', 'H', 'B', 'A', 'S', 'E', 'C', 'Z', 'L', 'D', 'N', 'J', 'M', 'R', 't', 's', 'm', 'u', 'q', 'l', 'v', 'w', 'O', 'ä', 'í'],
  tanks: ['zisterne', 'ring', 'ibc'], // Regenspeicher von Anfang an, der erste steht im Startgarten (TANKART)
  komposte: ['draht', 'latten'], // Kompost-Bauarten (KOMPART)
  // Unter Glas und Folie (HUELLE in 28h-huelle.js): Namen, Form und Farbe des Rahmens
  wald: { pinie: {}, zypresse: {}, steineiche: {} }, // Bäume ohne Obst (28m-wald.js)
  huelle: {
    kasten: { n: 'Frühbeet (cassone)', farbe: 'holz' },
    tunnel: { farbe: 'schiefer' },
    haus: { n: 'Gewächshaus (serra)', form: 'glas', farbe: 'holz', sockel: 'sand', t: 'Glas in einem Holzrahmen auf einem Sockel aus Bruchstein. Hier wachsen Basilikum und Tomaten fast das ganze Jahr. Im Sommer muss es weit offen stehen.' }
  },
  rankhilfen: ['canne', 'spalier'], // Rankhilfen von Anfang an (RANKART in 28e-ranken.js), alle anderen ab Jahr 2
  pergola: { x: 3.9, zN: 1.15, y: 0.34, w: 4.2, d: 2, h: 2.3, wood: TOPF.holz, leaf: TOPF.waldgruen, leaf2: TOPF.schiefer },
  labels: {
    tank: 'Zisterne (Cisterna)', tankPl: 'Zisternen',
    tankCrack: ' Die Zisterne hat einen Riss im Putz.',
    tank2Add: 'Zweite Zisterne anlegen', tank2Del: 'Zweite Zisterne schließen'
  },
  // Eigener ligurischer Startgarten (Option C — zweistufige fascia mit Meerblick):
  // Obere Terrasse (y = +0,34 m) mit hoher Trockenmauer, ockerfarbenem Rustico, angeschlossener Pergola,
  // eingebauter steinerner Vasca, Zitronentöpfen und Zypressen; dreistufige Ardesia-Treppe hinunter
  // auf die untere Arbeits-Terrasse mit 4 schmalen Parallelbeeten, Schieferweg, Olive, Zitrone & Feige.
  g0: () => ({
    name: 'Orto sulla fascia',
    lawn: { w: 14, d: 9 },
    loc: 'castellaro',
    trees: [
      Object.assign(olive0(), { x: 5.6, z: 2.1 }),
      Object.assign(lemon0(), { x: 5.2, z: -0.2 })
    ],
    shed: {
      x: -5.1, z: 0.5,
      kit: { size: 'mittel', wall: 'stein', roof: 'sattel', cover: 'ziegel', door: 'einfach', win: 'gross', col: { wall: TOPF.stroh, roof: TOPF.terrakotta, door: TOPF.schieferblau, frame: TOPF.schieferblau }, solar: 0 }
    },
    heap: { x: -6.2, z: 3.6 },
    // kein heap2 — schlanke Terrasse!
    // Rustikale Schiefer-/Naturstein-Trittplatten: Hauptachse zwischen den Beeten + Stichweg zur Treppe
    paths: [
      [-0.6, 2.35, 11, 0.7],
      [-0.15, 0.85, 0.95, 2.5]
    ],
    beds: [
      { id: 'I', name: 'Basilico & Pomodori', x: -1.75, z: 0.85, type: 'boden', border: 'stein', h: 0.05, wc: 56, n0: 9, minr: 0.06, rows: ['TTT.TT', 'bTb.bT', 'eb..be'] },
      { id: 'II', name: 'Carciofi & Zucchini', x: 1.75, z: 0.85, type: 'boden', border: 'stein', h: 0.05, wc: 58, n0: 8, minr: 0.06, rows: ['a.Y.YY', 'ZZ..rr', 'e.p.mm'] },
      // obere Terrasse: durchlässiger, warmer Boden unter der Nordmauer, gut für Kräuter und Artischocken
      { id: 'III', name: 'Erbe & Carciofi', x: -3.6, z: -2.7, type: 'boden', border: 'stein', h: 0.05, wc: 48, n0: 7, minr: 0.06, rows: ['a..r.tss', '....M...', 'a..r.too'] }
    ],
    deko: [
      { id: 'dk_lig1', k: 'holzbank', x: 3.9, z: -4.1, y: 0.34, r: 0 },
      { id: 'dk_lig2', k: 'metalltisch', x: 3.9, z: -3.2, y: 0.34, r: 0 }
    ]
  }),
  // Früheres, milderes Saatfenster am Mittelmeer: Herbst-/Wintergemüse & langer Frühling
  // Gäste aus anderen Gärten (28g-gaeste.js): Saatfenster hier, 1 = Obstbaum passt, Text = warum nicht. Fenster geschätzt.
  gaeste: {
    k: 'In Ligurien wachsen wild Steinpilze, Shiitake ist hier unüblich', x: 'Braucht die feucht-kühlen Bergwälder Tōhokus', z: 'Entsteht in Mexiko auf jungen Maiskolben', 'š': 'In Nordamerika heimische Wirtspflanze des Monarchfalters',
    'à': 'Wächst im trockenen Sahel, hier im Norden Italiens kaum bekannt', 'â': 'Angepasste Sahel-Sorte; in Ligurien zu wenig Sandboden', 'ê': 'Westafrikanische Aubergine, hier selten im Anbau', 'î': 'Braucht tropische Wärme ohne kalte Winter', 'ô': 'Sahel-Sorte; in Ligurien wachsen heimische Kohlarten', 'û': 'Braucht heiße Regenzeit im Sahel', 'ž': 'Braucht lange heiße Trockenzeit', mango: 'Verträgt die kühlen Winternächte an der Riviera nicht', orange: 'Hier wächst eher Zitrone auf den Terrassen', jujube: 'Hier zu mild im Sommer und zu feucht im Herbst', limette: 'Erträgt die kühlen Nächte im Winter schlecht',
    õ: [100, 175], ã: [100, 180], ï: [110, 170], ç: [95, 135], ë: [90, 200], ŕ: [60, 230], đ: [90, 160], ć: [95, 185], avocado: 1, capulin: 1,
    F: [230, 310], G: [60, 280], K: [50, 230], P: [65, 130], Q: [105, 165], V: [75, 195], X: [65, 215], c: [60, 290],
    h: 'Mag keine heißen Sommer und braucht Winterkälte', j: 'Braucht kalte Winter, damit sie blüht',
    d: [225, 290], y: [105, 170], i: [100, 180], n: [60, 165], g: [50, 300],
    é: [95, 165], ó: [190, 240], á: [180, 250], ú: 'Die Sommer sind zu heiß und trocken', ö: [1, 1], banane: 'Trägt hier nur unter Glas',
    ü: [215, 250], ò: [200, 270], è: [115, 180], ì: [120, 170], ñ: [80, 180], ù: [115, 170], ź: [100, 185], ĉ: [90, 185], pfirsich: 1, maulbeere: 1,
    zwetschge: 1, kaki: 1, yuzu: 1, ume: 1, apfel: 1, kirsche: 1
  },
  win: { W: [110, 170],
    ...S.win,
    T: [95, 165], b: [100, 195], M: [55, 175], B: [90, 200], G: [60, 280], K: [50, 230],
    E: [180, 250], C: [50, 190], Z: [35, 120], S: [30, 290], F: [230, 310], P: [65, 130],
    Q: [105, 165], R: [1, 1], L: [75, 190], U: [105, 175], Y: [100, 180], D: [35, 290],
    N: [25, 120], J: [50, 220], X: [65, 215], A: [60, 220], H: [40, 140], V: [75, 195],
    I: [110, 175], c: [60, 290], t: [60, 290], s: [60, 290], m: [60, 290],
    a: [1, 1], f: [185, 260], e: [110, 170], r: [1, 1], o: [1, 1], p: [1, 1],
    u: [45, 110], q: [40, 100], l: [100, 175]
  },
  // Nachbarschaftskatzen (aus docs/regionen/ligurien.txt)
  cats: [
    { id: 'pesto', n: 'Pesto', fell: 'getigert', ch: 'verschmust', dig: 0.9, p: 35, t: 'Pesto sonnt sich auf der Trockenmauer und liebt es, gekrault zu werden.' },
    { id: 'oliva', n: 'Oliva', fell: 'schwarz', ch: 'Jägerin', dig: 0.7, p: 25, t: 'Oliva wacht zwischen den Oliven über die Terrassen und jagt Mauereidechsen.' },
    { id: 'moka', n: 'Moka', fell: 'dreifarbig', ch: 'neugierig', dig: 1.2, p: 25, t: 'Moka schaut bei jeder Mokka-Pause vorbei und schnuppert an frischer Erde.' },
    { id: 'romeo', n: 'Romeo', fell: 'grau', ch: 'scheu', dig: 0.6, p: 15, t: 'Romeo bleibt lieber im Schatten des Feigenbaums und beobachtet aus der Ferne.' }
  ],
  // Haustiere (Liguriens Spitzenreiter-Name Lucky, Katzen-Auswahl Moka/Nina/Coco)
  pets: {
    arten: ['hund', 'katze', 'schildkroete'], rassen: ['volpino', 'lagotto'],
    start: [{ sp: 'hund', n: 'Lucky', fur: 'braun', ears: 'steh' }],
    def: { hund: { n: 'Lucky', fur: 'braun', ears: 'steh' }, katze: { n: 'Nina', fur: 'weiss' }, schildkroete: { n: 'Tartuca', panzer: 'oliv' } },
    names: { hund: ['Lucky', 'Luna', 'Argo', 'Leo', 'Kira', 'Jack'], katze: ['Nina', 'Coco', 'Oreste', 'Peppino', 'Tigra', 'Briciola'], schildkroete: ['Tartuca', 'Ugo', 'Pina', 'Gina', 'Achille'] }
  },
  // Namensliste der Figur: Ligurien der 1990er (Etappe F4)
  names: { figur: ['Rosa', 'Teresa', 'Caterina', 'Franca', 'Giulia', 'Chiara', 'Nives', 'Ines', 'Gianni', 'Bacci', 'Giobatta', 'Luigi', 'Matteo', 'Piero', 'Elio', 'Andrea', 'Fiore', 'Celeste'] },
  // Leerlauf-Gesten: kein Handy, dafür der Blick aufs Meer und das Buch im Schatten
  gesten: [{ k: 'ferne', p: 1, wetter: 'trocken' }, { k: 'look', p: 0.8 }, { k: 'stretch', p: 0.5 }, { k: 'scrape', p: 0.3 }, { k: 'buch', p: 0.8, wetter: 'heiss' }, { k: 'buch', p: 0.4, von: 16, bis: 24 }, { k: 'werkzeug', p: 0.6 }],
  // Hütte: warmer Kalkputz / Ocker-Bruchstein, echtes Terrakotta-Dach (#d45c2a), grüne Fensterläden
  start: { w: [13.5, 16], d: [9, 10], beete: [2, 3], baeume: [1, 2], abstand: 0.6, weg: 0.7, suedfrei: true, pflanzen: { II: { rows: ['a.Y.YY', '....rr', '...rrr'] }, III: { rows: ['a..r....', '........', 'a..r.too'] } } }, // Startgarten würfeln (29c-wuerfeln.js)
  momente: [[105, 'Artischockenernte'], [175, 'San Giovanni'], [196, 'Trockene Wochen'], [227, 'Ferragosto'], [263, 'Weinlese'], [330, 'Olivenernte']], // Anlässe im Zeitstreifen
  // Neues Land (29b-land.js): Regel, Arbeitstage und Name je Abschnitt
  nutz: {
    kaninchen: { rasse: 'Graue Kaninchen (coniglio grigio)', t: 'Groß, weich und silbergrau, eine alte Rasse aus dem benachbarten Piemont. Auf der Terrasse brauchen sie vor allem Schatten.', zaun: 'draht', wand: 'schieferblau', dach: 'terrakotta', farben: [['schiefer', 'papier'], ['stroh', 'papier'], ['schiefer', 'creme'], ['holz', 'creme']], namen: ['Fiocco', 'Nuvola', 'Batuffolo', 'Grigina', 'Trifoglio', 'Pepe'] },
    biene: { rasse: 'Ligustica-Bienen', t: 'Die Italienische Biene heißt nach Ligurien: hellgelb, ruhig und besonders fleißig. Im trockenen Sommer findet sie wenig, dafür blüht im Herbst der Erdbeerbaum.', kasten: 'bunt', fleiss: 1.12, kraft: 1.05, schwarm: [0.3, 0.8], milben: 1, frueh: 15, tracht: [[60, 105, 0.6], [112, 150, 1], [152, 184, 0.8], [185, 270, 0.12], [280, 330, 0.4]], ernte: [[135, 165], [186, 222]] },
    ziege: { rasse: 'Capra ligure', t: 'Klettert auf jede Mauer und frisst, was sonst keiner will. Früher standen auf fast jeder Terrasse ein paar Ziegen.', zaun: 'rohr', milch: 1, farben: [['bronze', 'papier'], ['schnee', 'sand'], ['dunkelholz', 'lehm']], namen: ['Bianca', 'Stella', 'Nocciola', 'Gina', 'Perla', 'Luna'] },
    huhn: { rasse: 'Livorneser Hühner', t: 'Die Livornese kommt aus der Toskana gleich nebenan: leicht, flink und fleißig. Sie legt weiße Eier und fliegt gern einmal über den Zaun.', farben: [['schnee', 'schnee', 'ocker'], ['bronze', 'ocker', 'ocker', 'tinte']], ei: 'schnee', stall: 'stein', zaun: 'rohr', feind: 'ein Fuchs', namen: ['Gina', 'Carlotta', 'Pina', 'Bianca', 'Rosetta', 'Nella', 'Lella', 'Teresa'] }
  },
  patina: { moos: 0.3, flechte: 1 }, // Moos und Flechten mit den Jahren (29z-alter.js)
  wildnis: { n: 'Mauerfugen', t: 'Ein Haufen loser Mauersteine. Zwischen ihnen siedeln Spornblume und Fenchel, später eine Zistrose.', wo: 'zwischen den Steinen', p: [
    { b: 'stein', c: ['sand', 'schiefer'], h: 0.13, n: 9 }, { b: 'stein', c: ['schiefer', 'sand'], h: 0.24, n: 1.2 }, { b: 'gras', c: ['oliv', 'stroh'], h: 0.28, n: 5, bl: [110, 200] }, { b: 'kerze', c: ['maigruen', 'zinnober'], h: 0.42, n: 3, bl: [105, 260] },
    { b: 'matte', c: ['oliv', 'altrosa'], h: 0.09, n: 2.5, bl: [110, 165] }, { b: 'dolde', c: ['oliv', 'ocker'], h: 0.95, n: 0.9, ab: 1, bl: [190, 265] }, { b: 'busch', c: ['oliv', 'kirschbluete'], h: 0.8, n: 0.3, ab: 4, bl: [105, 155] }
  ] },
wege: [
    { k: 'platten', n: 'Natursteinplatten', t: 'Flache Steine, wie sie auch in den Trockenmauern liegen.', bild: 'platten', f: [TOPF.sand, TOPF.schiefer, TOPF.papier] },
    { k: 'creuza', n: 'Crêuza', t: 'Ein Streifen Ziegel zwischen Kieseln, wie auf den alten Wegen bei Genua.', bild: 'creuza', f: [TOPF.terrakotta, TOPF.schiefer, TOPF.papier] }
  ],
  erweiterung: {
    n: 'Dritte Terrasse', t: 'Über der Nordmauer lag früher noch eine Fascia mit sieben jahrhundertealten Olivenbäumen. Die Macchia hat sie überwachsen, die Mauer ist längst eingestürzt. Stein für Stein lässt sie sich zurückholen.', seite: 'N', m: 4, bild: 'macchia', baum: 'olive', baumN: 7,
    schritte: [['any', 3, 'Macchia roden'], ['any', 3, 'Steine sammeln'], ['frost', 7, 'Trockenmauer aufsetzen'], ['dry', 3, 'Hang abtragen, Erde füllen']]
  },
  shedStyle: 'rustico', // Bauart (SHEDSTIL)
  shed: {
    wall: ['stein'], roof: ['sattel', 'pult'], cover: ['ziegel', 'ardesia'], door: ['einfach', 'doppel'], win: ['klein', 'gross'],
    col: {
      wall: [TOPF.stroh, TOPF.lehm, TOPF.sand, TOPF.sand],
      roof: [TOPF.terrakotta, TOPF.holz, TOPF.bronze],
      door: [TOPF.schieferblau, TOPF.holz, TOPF.schieferblau, TOPF.schieferblau],
      frame: [TOPF.schieferblau, TOPF.papier, TOPF.holz]
    },
    kit: { wall: 'stein', roof: 'sattel', cover: 'ziegel', door: 'einfach', win: 'gross', col: { wall: TOPF.stroh, roof: TOPF.terrakotta, door: TOPF.schieferblau, frame: TOPF.schieferblau } }
  },
  view: { az: 135 }, // Startkamera: Blickrichtung mit freier Sicht auf die Beete
  edge: {},
  // Zwei Ebenen, dahinter der Hang, vorn die Kante zum Meer; die obere ist tief genug für Beete (Etappe F5)
  gelaende: { zugang: { s: 'W', aus: 1.3, tor: 'pfeiler' }, terrasse: { y: 0.34, d: 3.4, becken: true, toepfe: true }, mauer: { N: 'hang', S: 'klippe' } },
  // Kein Rasen in Ligurien: trockene Mittelmeer-Erde mit Kalkstein-Schotter und flachen Naturstein-Trittplatten
  // Farben (Etappe F3): Kalk, Terrakotta, Olive und Meer
  farben: {
    liste: ['papier', 'tinte', 'schiefer', 'sand', 'lehm', 'holz', 'terrakotta', 'ocker', 'oliv', 'waldgruen', 'meer'],
    rollen: { 'Laub LaubD': 'waldgruen', 'LaubL LaubJung Oliv Teal': 'oliv' },
    horizont: 'meer',
    abstrakt: { farben: ['papier', 'tinte', 'terrakotta', 'oliv', 'ocker', 'meer'], rasen: 'ocker', horizont: 'meer' },
    ui: { ton: 'meer', akzent: 'terrakotta', gut: 'oliv', gold: 'ocker', wasser: 'meer' },
    kleid: {
      top: ['terrakotta', 'oliv', 'meer', 'ocker', 'lehm', 'papier'],
      pantsC: ['meer', 'tinte', 'oliv', 'holz', 'sand', 'schiefer'],
      boots: ['oliv', 'ocker', 'holz', 'tinte', 'terrakotta', 'sand'],
    },
  },
  ground: { soil: [TOPF.holz, TOPF.holz], path: TOPF.schiefer, lawn: { win: TOPF.schiefer, spr: TOPF.lehm, sum: TOPF.lehm, dry: TOPF.sand, aut: TOPF.lehm, side: TOPF.schiefer } },
  // Minimaler flacher Zwei-Farben-Horizont (Himmel & Erde)
  scene: { hemi: [TOPF.papier, TOPF.schiefer], sun: TOPF.papier },
  // Harmonische ligurische Kalkstein-/Terrakotta-/Olivfarben (keine schwarzen Zebra-Blöcke!)
  props: {
    wallStones: [TOPF.sand, TOPF.sand, TOPF.sand, TOPF.lehm, TOPF.sand, TOPF.lehm],
    wallBase: TOPF.schiefer,
    slabBot: TOPF.holz,
    treeLeaf: TOPF.oliv,
    barrel: TOPF.bronze,
    scareCoats: [TOPF.terrakotta, TOPF.creme, TOPF.waldgruen, TOPF.schieferblau],
    scareHats: [TOPF.stroh, TOPF.bronze, TOPF.dunkelholz]
  },
  jahr: 1990, welt: 'mittelmeer', robo: {}, // Roboter gab es noch nicht
  monobloc: true,
  wind: { n: 'Tramontana', aus: 'N', t: 'Tramontana: kalter, trockener Nordwind aus den Bergen, vor allem von Herbst bis Frühling. Der Himmel ist klar, der Boden trocknet schneller aus. Eine Mauer oder Hecke im Norden hält ihn ab.',
    say: ['Senti che tramontana!', 'Con la tramontana si vede lontano.', 'La tramontana asciuga tutto.', 'Meglio stare dietro il muro oggi.'] },
  hedges: ['rosmarin', 'oleander', 'zypresse', 'tot'],
  well: 'pozzo',
  werkzeug: 'terrakotta',
  scheuche: 'sonnenhut',
  frei: { n: 'Ligurien', was: ['over:leinen', 'pet:schildkroete'] },
  // Stände vor v0.25 hatten noch das Startlayout aus Süddeutschland oder dessen Obstbäume
  veraltet: (G) => (G.beds[0].name === 'Gemüsebeet West' && (!G.deko || !G.deko.length)) || !!(G.beds[2] && G.beds[2].name === 'Erbe & Orto Invernale' && G.trees && G.trees.some((t) => t.art === 'zwetschge')),
  deko: {
    plastikstuhl: { n: 'Eisenstuhl', c: TOPF.schieferblau, c2: TOPF.dunkelholz },
    monobloc: { n: 'Sedia Monobloc', c: TOPF.schnee, c2: TOPF.sand },
    holzbank: { form: 'stein', n: 'Steinbank', c: TOPF.sand, c2: TOPF.schiefer },
    metalltisch: { n: 'Mosaiktisch', c: TOPF.stroh, c2: TOPF.schieferblau },
    dusche: { n: 'Mauerdusche', c: TOPF.lehm, c2: TOPF.schiefer },
    regal: { n: 'Terrakotta-Regal', c: TOPF.schieferblau, c2: TOPF.bronze },
    brunnen: { n: 'Steinbrunnen (Pozzo)', c: TOPF.sand, c2: TOPF.schieferblau },
    kuebel: { n: 'Terrakotta-Kübel', c: TOPF.bronze, c2: TOPF.holz }
  },
  // Kleidung: Strohhut, Sonnenhut, Kappe, Regenkapuze + eigenes Standard-Outfit (docs/regionen/ligurien.txt Abschnitt 10)
  // Woran Lichterketten hängen dürfen (85h-strom.js)
  anker: [{ k: 'dach' }, { k: 'pergola', max: 8 }, { k: 'mauer', max: 8 }, { k: 'baum', max: 7 }, { k: 'pfosten', max: 7 }],
  chr: {
    hats: ['stroh', 'sonne', 'kappe', 'basken', 'kapuze', 'keiner'],
    regen: { farbe: 'oliv', schnitt: 'wachs', stiefel: 'waldgruen' }, // gewachste Jacke mit Kordkragen
    def: {
      top: 5, topArt: 'hemd', pattern: 'uni',
      pants: 'hose', pantsC: 0,
      boots: 2, bootArt: 'sandale',
      hat: 'stroh', extra: 'halstuch'
    },
    pool: {
      skin: [0, 1, 2, 3],
      hair: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14],
      hairC: [0, 1, 2, 4, 5],
      top: [0, 1, 2, 3, 4, 5],
      topArt: ['hemd', 'tee', 'pulli', 'jacke'],
      over: ['keins', 'keins', 'leinen', 'schuerze', 'weste', 'strick'],
      overC: [0, 1, 2, 3, 4, 5],
      pattern: ['uni', 'uni', 'streifen', 'karo'],
      pants: ['hose', 'shorts', 'rock', 'latz'],
      pantsC: [0, 1, 2, 3, 4],
      boots: [0, 1, 2, 3, 5],
      bootArt: ['sandale', 'stiefel'],
      hat: ['stroh', 'sonne', 'kappe', 'basken', 'keiner', 'keiner'],
      extra: ['keins', 'halstuch', 'halstuch', 'guertel'],
      f: ['Rosa', 'Teresa', 'Caterina', 'Franca', 'Giulia', 'Chiara', 'Nives', 'Ines'],
      m: ['Gianni', 'Bacci', 'Giobatta', 'Luigi', 'Matteo', 'Piero', 'Elio'],
      nb: ['Andrea', 'Fiore', 'Celeste']
    }
  },
  // Endliche Wasserknappheit: Zisterne (1200 l), 80 % Dachabfluss (Mönch-/Nonnenziegel), kein endloser Leitungswasser-Rückfall
  waterCap: 1200,
  roofCatch: 0.8,
  can: { lawn: false, power: false, tap: false }, // kein Rasen, kein Wasserhahn; die Terrasse liegt außerhalb des Dorfs, in den 1990ern ohne Strom
  grund: { rasen: 'Auf den trockenen Terrassen wachsen Wildkräuter statt Rasen.', strom: 'Die Terrasse liegt außerhalb des Dorfs, bis hierher reicht keine Leitung.', hahn: 'Es gibt keinen Wasseranschluss. Gegossen wird aus der Zisterne.' },
  water: {
    quellen: [
      { k: 'tonne', n: 'Zisterne (Cisterna)', art: 'regen', kap: [1200, 1800], foerder: 'selbst', t: 'Unterirdische Steinterrassen-Zisterne. Sammelt 80 % des Regens vom Ziegeldach; im trockenen Sommer begrenzt.' },
      { k: 'teich', n: 'Vasca (Offenes Becken)', art: 'regen', kap: null, foerder: 'keine', becken: { kap: 350, offen: 0.8 }, t: 'Offenes Wasserbecken an der oberen Trockenmauer. Nimmt den Überlauf der Zisterne und Regen auf und läuft bergab nach; verdunstet in der Hitze.' }
    ],
    geraete: [
      { k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 1, quellen: ['tonne'] },
      { k: 'tropf', n: 'Tropfschlauch mit Gefälle', foerder: 'selbst', eff: 0.78, quellen: ['tonne'] }
    ]
  },
  // Bodenbewuchs statt Rasen: Wildkräuter und trockene Wiese (93-wiese.js)
  wiese: 'kraeuter',
  // Unkraut in den Beeten (28c-unkraut.js): Sommertrockenheit bremst, der milde Winter lässt es fast ganzjährig keimen
  unkraut: { stark: 0.95, arten: [
    { n: 'Glaskraut (Parietaria)', form: 'kraut', c: 'waldgruen', von: 1, bis: 160, t: 'Wächst aus jeder Mauerfuge. Der Blütenstaub ist am Mittelmeer ein häufiger Auslöser für Heuschnupfen.' },
    { n: 'Hundszahngras (Gramigna)', form: 'gras', c: 'blattgruen', von: 100, bis: 310, t: 'Treibt aus kriechenden Ausläufern. Abreißen genügt nicht, die Wurzel muss mit.' },
    { n: 'Portulak (Portulaca)', form: 'teppich', c: 'waldgruen', von: 140, bis: 300, t: 'Verträgt Hitze und Trockenheit. Essbar: kommt in Ligurien in den Salat.' },
    { n: 'Vogelmiere (Centocchio)', form: 'teppich', c: 'blattgruen', von: 290, bis: 366, t: 'Keimt mit dem Herbstregen.' }
  ] },
  // Seltener Besuch, der Beete umgräbt (41-schaeden.js, 67b-wildschwein.js)
  wild: { k: 'cinghiale', n: 'Wildschwein (Cinghiale)', t: 'Kommt in manchen Nächten aus der Macchia, vor allem im Herbst, und bricht Beete nach Wurzeln und Larven auf.' },
  ziel: 'Bau mit Helfern aus dem Ort die eingefallenen Terrassen am Hang wieder auf.', // worum es hier geht, ein Satz (Begrüßung, Aufgaben, Weltkarte)
  intro: [
    ['Willkommen in Ligurien', 'Dein Orto liegt auf einer Steinterrasse, der Fascia, hoch über dem Meer. Trockenmauern halten den Boden fest.'],
    ['Wasser ist knapp', 'Im Sommer regnet es oft wochenlang kaum, und die Zisterne wird leer. Gieße sparsam und decke den Boden mit Mulch ab. Dafür ist Frost selten.']
  ],
  feste: [
    { d: 6, n: 'Epifania', bau: ['sterne'], farben: ['ocker', 'schnee'], t: 'Die Wintertage sind mild über dem Meer. Sterne hängen an der Pergola.', vor: 'Tra poco è la Befana.', say: 'Buona Epifania!' },
    { d: 78, n: 'San Giuseppe', bau: ['wimpel'], farben: ['ocker', 'terrakotta', 'maigruen'], t: 'Frühlingsanfang in Ligurien: die dicken Bohnen stehen schon in Blüte.', vor: 'Tra poco è San Giuseppe.', say: 'Che bella primavera sulle fasce!' },
    { d: 175, n: 'San Giovanni', gross: true, bild: 'block', bau: ['laternen', 'wimpel'], farben: ['ocker', 'zinnober', 'waldgruen'], kleid: { n: 'Sonntagshemd', an: { topArt: 'hemd', pattern: 'uni', pants: 'hose', hat: 'keiner', extra: 'keins' } }, t: 'Der längste Tag des Jahres über dem Meer. Man sammelt Kräuter im Morgentau und isst spät unter den Oliven.', vor: 'San Giovanni arriva! Preparate le erbe.', say: 'Buon San Giovanni a tutti!', dank: 'Un profumo d’estate!' },
    { d: 227, n: 'Ferragosto', gross: true, bau: ['tafel', 'melonen'], farben: ['zinnober', 'schnee', 'meer'], feuerwerk: true, kleid: { n: 'Sommerhemd', an: { topArt: 'hemd', pattern: 'uni', pants: 'hose', hat: 'stroh', extra: 'halstuch' } }, t: 'Hochsommer: alle sitzen im Schatten der Pergola, teilen Focaccia und Wassermelone und schauen aufs Feuerwerk.', vor: 'Tra poco è Ferragosto. Metti in fresco il melone!', say: 'Buon Ferragosto!', dank: 'Che tavola bellissima!' },
    { d: 288, n: 'Vendemmia', bau: ['kuerbisse'], gesicht: false, farben: ['terrakotta', 'ocker', 'holz'], t: 'Herbstzeit auf den Terrassen: die Trauben und Oliven reifen, die Abende werden frisch.', vor: 'Si avvicina il raccolto d’autunno.', say: 'Buon raccolto!' },
    { d: 305, n: 'Castagnata', bau: ['laternen'], farben: ['terrakotta', 'bronze'], t: 'Im November röstet man Kastanien in den Bergen hinter dem Dorf.', vor: 'Presto si fanno le castagne.', say: 'Che buone le caldarroste!' }
  ],
  geschichte: {
    n: 'Die alten Terrassen erwachen wieder', ende: 'San Giovanni', fertig: 'Die Fascia hält wieder zusammen', warte: 'Die Mauern stehen wieder fest. Zu San Giovanni wird am Hang gefeiert.',
    kapitel: [
      { auf: 'Die unterste Trockenmauer bröckelt. Setz die ersten Steine zurück und gieß deine ersten Pflanzen aus der Zisterne.', t: 'Die ersten Steine', zu: 'Das erste Stück Mauer hält und trägt die Erde am Hang.', bau: [],
        sagt: [['vecchio', 'Un bel lavoro, davvero.'], ['vecchio', 'La pietra si ricorda come si sta.']] },
      { auf: 'Im Sommer brennt die Sonne. Mulche die Beete, ernte Tomaten und koch für die Helfer ein gutes Vesper.', t: 'Sommerabend am Hang', zu: 'Im Schatten der Olive wird es abends kühl, und man hört das Meer bis hier herauf.', bau: [],
        sagt: [['vecchio', 'Qui si sta meglio che in piazza.'], ['vecchio', 'Passami la focaccia.']] },
      { auf: 'Im Herbst kommen die großen Arbeiten. Sammle Samen, häng den Igelhaufen an und repariere weitere Meter.', t: 'Kräuter in allen Fugen', zu: 'Kräuter und Blumen füllen wieder jede Fuge der Terrassen.', bau: [],
        sagt: [['vecchio', 'Guarda che colori sulle fasce!'], ['vecchio', 'Il rosmarino profuma tutto.']] },
      { auf: 'Wenn das Jahr sich rundet, sind die Terrassen wieder ein stolzer Orto über dem Meer.', t: 'Orto sulla fascia', zu: 'Die Mauern stehen fest, und alle im Dorf kennen den Weg zu deinem Orto.', bau: [],
        sagt: [['vecchio', 'Le fasce sono salve.'], ['vecchio', 'Ci vediamo all’anno prossimo!']] }
    ]
  },
  // Wildtiere der ligurischen Terrassen (Mauereidechse an der Trockenmauer, Riccio/Igel, Sommer-Zikaden)
  pilze: ['steinpilz', 'knollenblaetter', 'pfifferling', 'schopftintling'],
  tiere: ['florfliege', 'ohrwurm', 'kreuzspinne', 'maulwurf', 'gluehwuermchen', 'kroete'],
  tierLat: { wild: 'Sus scrofa' },
  fauna: {
    schnecke: { k: 'igel', n: 'Riccio (Igel)', pl: 'Igel', a: 'Ein', d: 'Der', t: 'Der Igel (riccio) streift nachts unter der Trockenmauer und den Oliven herum und frisst Schnecken.' },
    mauer: { k: 'lucertola', n: 'Mauereidechse (Lucertola)', pl: 'Mauereidechsen', a: 'Eine', d: 'Die', t: 'Die Mauereidechse (Podarcis muralis) sonnt sich tagsüber auf den warmen Kalksteinen der Trockenmauer.' },
    laut: { k: 'cicala', n: 'Zikade (Cicala)', pl: 'Zikaden', a: 'Eine', d: 'Die', t: 'Von Juni bis September singen die Zikaden in den Olivenbäumen.' }
  },
  // 23 charakteristische Vogelarten Liguriens (Küste, Olivenhain, Macchia & Zugvögel; docs/regionen/ligurien.txt)
  birds: [
    { k: 'gabbiano', n: 'Mittelmeermöwe (Gabbiano)', p: regYr(0.85, 0.85), wo: 'luft', pt: 1, t: 'Die Mittelmeermöwe kreist das ganze Jahr über dem Küstenbogen und den Oliven-Terrassen.' },
    { k: 'amsel', n: 'Amsel (Merlo)', ro: ['wurm', 'beere'], pl: 'Amseln', p: regYr(0.95, 0.92), wo: 'boden', pt: 1, t: 'Die Amsel (merlo) sucht im milden Winter und Frühjahr nach Würmern und im Herbst nach Feigen und Oliven.' },
    { k: 'meise', n: 'Kohlmeise (Cinciallegra)', ro: ['laus'], pl: 'Meisen', p: regYr(0.85, 0.9), wo: 'sitz', fh: 1, pt: 1, t: 'Die Kohlmeise brütet gern in Höhlen alter Olivenbäume und räumt Blattläuse ab.' },
    { k: 'blaumeise', n: 'Blaumeise (Cinciarella)', p: regYr(0.75, 0.85), wo: 'sitz', fh: 1, pt: 1, t: 'Die Blaumeise turnt kopfüber in Zitronen- und Olivenkronen auf der Jagd nach Insekten.' },
    { k: 'italspatz', n: 'Italiensperling (Passera)', p: regYr(0.82, 0.82), wo: 'boden', fh: 1, pt: 1, t: 'Der Italiensperling mit kastanienbrauner Kappe ersetzt in Ligurien den Haussperling.' },
    { k: 'occhiocotto', n: 'Samtkopfgrasmücke (Occhiocotto)', ro: ['beere'], p: regYr(0.72, 0.72), wo: 'sitz', pt: 2, t: 'Charaktervogel der mediterranen Macchia mit schwarzer Kappe und rotem Augenring.' },
    { k: 'rotk', n: 'Rotkehlchen (Pettirosso)', p: regYr(0.35, 0.9), wo: 'boden', fh: 1, pt: 1, wg: 1, t: 'Das Rotkehlchen ist im milden ligurischen Winter fast überall an den Terrassen zu sehen.' },
    { k: 'moench', n: 'Mönchsgrasmücke (Capinera)', ro: ['beere'], p: regYr(0.7, 0.55), wo: 'sitz', pt: 2, t: 'Die Mönchsgrasmücke bleibt an der Riviera häufig den Winter über und nascht gern Feigen.' },
    { k: 'upupa', n: 'Wiedehopf (Upupa)', p: regMon([4, 5, 6, 7, 8], 0.36, 0), wo: 'boden', pt: 3, t: 'Mit Federhaube und langem Schnabel sucht der Wiedehopf in trockenen Terrassen nach Grillen.' },
    { k: 'gruccione', n: 'Bienenfresser (Gruccione)', p: regMon([5, 6, 7, 8], 0.25, 0), wo: 'luft', pt: 3, t: 'Leuchtend türkis und kupferrot zieht er im warmen Küstensommer über die Hänge.' },
    { k: 'stieglitz', n: 'Stieglitz (Cardellino)', p: regYr(0.6, 0.55), wo: 'sitz', fh: 1, pt: 2, t: 'Der Stieglitz pickt Samen aus verblühten Kräutern und Disteln entlang der Mauern.' },
    { k: 'gruenfink', n: 'Grünfink (Verdone)', p: regYr(0.55, 0.55), wo: 'sitz', fh: 1, pt: 2, t: 'Lebt in Zypressen und Olivenhainen und singt ausdauernd im sonnigen Frühjahr.' },
    { k: 'rotschw', n: 'Hausrotschwanz (Codirosso)', p: regYr(0.45, 0.65), wo: 'sitz', pt: 2, t: 'Nutzt Ritzen in Trockenmauern und Schuppendächern als Warte und Brutplatz.' },
    { k: 'star', n: 'Star (Storno)', ro: ['beere'], pl: 'Stare', p: regYr(0.55, 0.72), wo: 'boden', pt: 1, t: 'Im Herbst fallen große Schwärme in die reifen Taggiasca-Oliven ein.' },
    { k: 'elster', n: 'Elster (Gazza)', p: regYr(0.68, 0.68), wo: 'boden', pt: 1, t: 'Aufmerksam und schlau beobachtet sie den Orto von der Mauerkrone aus.' },
    { k: 'nebelkraehe', n: 'Nebelkrähe (Cornacchia grigia)', p: regYr(0.55, 0.55), wo: 'boden', pt: 2, t: 'Grau-schwarze Krähe Italiens; sucht im trockenen Boden nach Larven und Olivenresten.' },
    { k: 'scricciolo', n: 'Zaunkönig (Scricciolo)', p: regYr(0.35, 0.55), wo: 'sitz', pt: 2, t: 'Winziger, lauter Sänger, der durch die Spalten der Trockenmauer schlüpft.' },
    { k: 'kleiber', n: 'Kleiber (Picchio muratore)', p: regYr(0.3, 0.35), wo: 'stamm', fh: 1, pt: 2, t: 'Klettert kopfüber an alten Oliven- und Feigenstämmen.' },
    { k: 'specht', n: 'Buntspecht (Picchio rosso)', p: regYr(0.28, 0.32), wo: 'stamm', fh: 1, pt: 2, t: 'Im Frühjahr hämmert er an alten Olivenstämmen in den Hangwäldern.' },
    { k: 'taube', n: 'Ringeltaube (Colombaccio)', p: regYr(0.5, 0.45), wo: 'boden', pt: 1, t: 'Besucht den Winter-Orto gern, wenn junger Kohl oder Fenchel wächst.' },
    { k: 'segler', n: 'Mauersegler (Rondone)', p: regMon([4, 5, 6, 7, 8], 0.45, 0), wo: 'luft', pt: 1, t: 'Jagt ab April in schnellen Bögen über den Dächern und Zisternen.' },
    { k: 'rauchschw', n: 'Rauchschwalbe (Rondine)', p: regMon([3, 4, 5, 6, 7, 8, 9], 0.32, 0), wo: 'luft', pt: 2, t: 'Kehrt schon im März aus dem Süden zurück und segelt tief vor dem Libeccio.' },
    { k: 'mehlschw', n: 'Mehlschwalbe (Balestruccio)', p: regMon([4, 5, 6, 7, 8, 9], 0.3, 0), wo: 'luft', pt: 2, t: 'Klebt Lehmnester unter Vorsprünge der Steinhäuser und jagt über der Küste.' }
  ],
  // Regionale Pause (A5): Mokka & Focaccia im Schatten der Pergola & Oliven
  gefaess: { beet: 'holzkiste', baum: 'weidenkorb' }, // worin geerntet wird (82g-gefaess.js)
  pause: {
    nur: { 1: 'schatten', 3: 'warm' }, n: 'Mokka-Pause', kopf: 'Mokka trinken', ort: ['bank', 'stuhl', 'mauer', 'werkbank', 'schwelle', 'rasenrand'], heiss: ['baum', 'mauer', 'schwelle'], regen: ['werkbank', 'schwelle'], schatten: 24, dauer: [24, 46],
    essen: ['focaccia', 'kaese'], trinken: ['moka'],
    sprueche: [
      'Un bel caffè dalla moka, ci vuole proprio.',
      'All\'ombra degli ulivi si sta benissimo.',
      'Due minuti di pausa e un pezzo di focaccia.',
      'Che caldo oggi… meglio riposare all\'ombra.',
      'Senti le cicale? Questa è la Liguria.',
      'Acqua preziosa, caffè forte, orto tranquillo.'
    ]
  },
  // Haltbar machen (28f-haltbar.js): Sonnentrocknen auf dem Rost vor der Hütte. Regen wirft zurück. Mengen und Tage geschätzt.
  haltbar: { ort: 'sonne', n: 'In der Sonne trocknen', t: 'Auf dem Holzrost vor der Hütte. Heiße, trockene Tage bringen es voran, Regen wirft es zurück.', sachen: [
    { id: 'pomodori', n: 'Pomodori secchi', t: 'Halbierte Tomaten mit Salz.', k: 'T', kg: 1, tage: 6, von: 175, bis: 265, c: 'zinnober', form: 'scheibe', say: 'Al sole, pomodori miei!' },
    { id: 'melanzane', n: 'Melanzane secche', t: 'Auberginen in dünnen Scheiben.', k: 'e', kg: 0.8, tage: 4, von: 175, bis: 265, c: 'altrosa', form: 'scheibe', say: 'A fettine sottili, così seccano bene.' },
    { id: 'fichi', n: 'Fichi secchi', t: 'Reife Feigen, täglich gewendet.', k: 'Fi', kg: 1, tage: 7, von: 180, bis: 280, c: 'bronze', form: 'scheibe', say: 'Fichi al sole, dolci d’inverno.' },
    { id: 'origano', n: 'Origano in mazzi', t: 'Kleine Bündel, kurz vor der Blüte geschnitten.', k: 'o', kg: 0.03, tage: 5, von: 130, bis: 285, c: 'oliv', form: 'bund', say: 'Che profumo, l’origano!' }
  ] },
  // Ligurische Küche (10 Rezepte, inkl. Artischocke a, Fenchel f, Aubergine e, Rosmarin r, Oregano o)
  recipes: [
    ['pesto', 'Pesto alla genovese', { b: 0.06 }],
    ['minestrone', 'Minestrone alla genovese', { B: 0.3, Y: 0.5, T: 0.3, A: 0.25 }],
    ['pasqualina', 'Torta pasqualina', { A: 0.4, a: 0.3 }],
    ['finocchi', 'Finocchi al forno', { f: 0.45, r: 0.02 }],
    ['melanzane', 'Melanzane alla ligure', { e: 0.8, T: 0.4, o: 0.02 }],
    ['focaccia_r', 'Focaccia al rosmarino', { r: 0.04 }],
    ['sardenaira', 'Sardenaira', { T: 0.5, b: 0.04, o: 0.02 }],
    ['fave', 'Seppie coi piselli', { H: 0.35 }],
    ['zucchine', 'Zucchine ripiene', { Y: 1.0, b: 0.03 }],
    ['fragole', 'Fragole al limone', { R: 0.3 }],
    ['pasta_secchi', 'Pasta coi pomodori secchi', { 'h:pomodori': 1 }],
    ['focaccia_s', 'Focaccia con pomodori secchi e origano', { 'h:pomodori': 1, 'h:origano': 1 }],
    ['fichi_noci', 'Fichi secchi e noci', { 'h:fichi': 1 }],
    ['frittata', 'Frittata di zucchine', { 'n:ei': 4, Y: 0.4, b: 0.02 }],
    ['caprino', 'Caprino mit Basilikum', { b: 0.02, 'n:kaese': 0.2 }],
    ['insalata_caprino', 'Insalata mit reifem Ziegenkäse', { S: 0.2, 'n:reif': 0.15 }],
    ['fragole_miele', 'Fragole al miele', { R: 0.3, 'n:honig': 0.1 }],
    ['condiggion', 'Condiggion, der Seemannssalat', { T: 0.4, U: 0.3, I: 0.2 }],
    ['polpettone', 'Polpettone di fagiolini', { B: 0.5, 'n:ei': 2 }],
    ['trenette', 'Trenette al pesto', { b: 0.05, B: 0.2 }],
    ['coniglio', 'Coniglio alla ligure', { Ol: 0.1, r: 0.02 }],
    ['bagnun', 'Bagnun, Sardellen in Tomaten', { T: 0.4, Z: 0.1 }],
    ['farinata', 'Farinata mit Zwiebeln', { Z: 0.1, r: 0.02 }],
    ['carciofi', 'Insalata di carciofi', { a: 0.4 }]
  ],
  // Zum Nachkochen zu Hause, für vier Personen: [Zutaten, Schritte, geprüft an]. Eigene Worte, haushaltsübliche Mengen, nicht die Mengen des Spiels
  kueche: {
    pesto: [['50 g Basilikumblätter, am besten kleine', '100 ml mildes Olivenöl', '50 g Parmesan', '30 g Pecorino', '30 g Pinienkerne', '1 kleine Knoblauchzehe', '1 Prise grobes Salz'],
      ['Basilikum kurz waschen und sehr gut trocknen, sonst wird das Pesto dunkel.', 'Knoblauch und Pinienkerne im Mörser zu einer Creme zerreiben.', 'Basilikum mit dem Salz dazugeben und mit kreisenden Bewegungen zerdrücken, nicht stampfen.', 'Geriebenen Käse und zuletzt das Öl einrühren. Nie erhitzen, nur mit etwas Nudelwasser verdünnen.'], 'mangiareinliguria.it'],
    minestrone: [['2 Zucchini', '2 Kartoffeln', '200 g grüne Bohnen', '200 g Mangold', '1 Stange Lauch', '2 Tomaten', '100 g frische Borlottibohnen oder 1 Dose', '160 g kurze Nudeln', '4 EL Pesto', '2 l Wasser, Olivenöl, Salz'],
      ['Alles Gemüse klein schneiden. Frische Borlottibohnen vorher weich kochen.', 'Gemüse und Bohnen mit dem Wasser aufsetzen, salzen und gut eine Stunde sanft kochen, bis die Suppe sämig ist.', 'Nudeln direkt in der Suppe gar kochen.', 'Topf vom Herd nehmen und erst jetzt das Pesto einrühren. Lauwarm oder am nächsten Tag schmeckt sie am besten.'], 'pbs.org, blog.giallozafferano.it'],
    pasqualina: [['300 g Mehl', '165 ml Wasser, 1 EL Olivenöl, 1 Prise Salz', '800 g Mangold', '2 Artischocken', '250 g Ricotta', '100 g Parmesan', '6 Eier', '1 Zwiebel, Majoran'],
      ['Mehl, Wasser, Öl und Salz glatt kneten und eine Stunde ruhen lassen.', 'Artischockenherzen in feinen Scheiben mit der Zwiebel weich dünsten. Mangold blanchieren, fest ausdrücken und hacken.', 'Beides mit Ricotta, der Hälfte vom Parmesan, zwei Eiern und Majoran mischen.', 'Teig dünn ausrollen, eine geölte Form auslegen und füllen. Vier Mulden drücken, in jede ein rohes Ei geben und den restlichen Käse darüber.', 'Mit dünnem Teig zudecken, einölen und bei 180 Grad 45 Minuten backen, bis die Eier fest sind.'], 'panorama.it, blog.giallozafferano.it'],
    finocchi: [['4 Fenchelknollen', '80 g Semmelbrösel', '40 g Parmesan', '1 TL gehackter Rosmarin', '3 EL Olivenöl', 'Salz und Pfeffer'],
      ['Fenchel putzen und in fingerdicke Spalten schneiden.', 'In Salzwasser acht Minuten vorkochen und gut abtropfen lassen.', 'In eine geölte Form legen, Brösel mit Parmesan, Rosmarin, Salz und Pfeffer mischen und darüberstreuen.', 'Mit Öl beträufeln und bei 200 Grad 20 bis 25 Minuten goldbraun backen.'], 'ricettedalmondo.it'],
    melanzane: [['4 kleine Auberginen', '300 g Tomaten', '2 Eier', '60 g Parmesan', '60 g Semmelbrösel', '3 Sardellenfilets', '1 Knoblauchzehe', 'Oregano, Basilikum, Olivenöl, Salz'],
      ['Auberginen halbieren, zehn Minuten in Salzwasser kochen und das Fleisch vorsichtig auslöffeln.', 'Das Fleisch ausdrücken, hacken und mit Eiern, Käse, Bröseln, Sardellen, Knoblauch und Oregano mischen.', 'Tomaten würfeln, salzen und in eine geölte Form geben. Die gefüllten Hälften daraufsetzen.', 'Mit Öl beträufeln, bei 180 Grad 45 Minuten backen und mit Basilikum lauwarm essen.'], 'greenstyle.it, blog.giallozafferano.it'],
    focaccia_r: [['500 g Mehl', '300 ml lauwarmes Wasser', '50 ml Olivenöl', '10 g frische Hefe', '10 g Salz', '2 Zweige Rosmarin', 'zum Begießen: 40 ml Wasser, 40 ml Olivenöl, 1 TL Salz'],
      ['Hefe im Wasser auflösen, mit Mehl, Öl und Salz glatt kneten und zugedeckt aufs Doppelte gehen lassen.', 'Auf einem geölten Blech flach drücken und weitere 45 Minuten gehen lassen.', 'Mit den Fingern tiefe Mulden eindrücken. Wasser, Öl und Salz verrühren und darübergießen, Rosmarin darauf verteilen.', 'Noch einmal 30 Minuten ruhen lassen und bei 230 Grad etwa 15 Minuten backen.'], 'dissapore.com, scattidigusto.it'],
    sardenaira: [['500 g Mehl', '300 ml lauwarmes Wasser', '50 ml Olivenöl', '15 g frische Hefe, 10 g Salz', '600 g reife Tomaten', '1 Zwiebel', '8 Sardellenfilets', '2 EL Kapern, 80 g kleine Oliven', '6 ungeschälte Knoblauchzehen, Oregano, Basilikum'],
      ['Aus Mehl, Wasser, Öl, Hefe und Salz einen weichen Teig kneten und zwei Stunden gehen lassen.', 'Zwiebel in Öl weich dünsten, Tomatenwürfel zugeben und 20 Minuten dick einkochen.', 'Teig fingerdick auf ein geöltes Blech drücken, die Soße darauf verstreichen und 30 Minuten gehen lassen.', 'Mit Sardellen, Kapern, Oliven, Knoblauch und Oregano belegen und bei 210 Grad etwa 30 Minuten backen. Basilikum zuletzt.'], 'gamberorosso.it, mentelocale.it'],
    fave: [['1 kg Tintenfisch (Seppia), küchenfertig', '400 g ausgepalte Erbsen', '1 Zwiebel, 1 Knoblauchzehe', '1 Glas trockener Weißwein', '300 g Tomaten', '4 EL Olivenöl', 'Petersilie, Salz'],
      ['Tintenfisch in Streifen schneiden und gut abtropfen lassen.', 'Zwiebel und Knoblauch in Öl weich dünsten, Tintenfisch kurz mitbraten und mit dem Wein ablöschen.', 'Gehackte Tomaten zugeben und zugedeckt 25 Minuten bei kleiner Hitze schmoren.', 'Erbsen zugeben und weitere 15 bis 20 Minuten garen, bis alles zart ist. Erst am Ende salzen, Petersilie darüber.'], 'dissapore.com, blog.giallozafferano.it'],
    zucchine: [['600 g kleine Zucchini', '100 g Parmesan', '50 g Ricotta', '2 Eier', '1 Zwiebel', '3 EL Semmelbrösel', 'Basilikum, Majoran, Olivenöl, Salz'],
      ['Zucchini zehn Minuten in Salzwasser kochen, längs halbieren und das Innere herauslöffeln.', 'Zwiebel in Öl dünsten, das gehackte Innere mitbraten, bis keine Flüssigkeit mehr da ist.', 'Abkühlen lassen und mit Käse, Ricotta, Eiern und Kräutern mischen.', 'Hälften füllen, mit Bröseln und Öl bedecken und bei 180 Grad 35 Minuten backen. Schmeckt eine Zucchini bitter, nicht essen.'], 'blog.giallozafferano.it, gustoblog.it'],
    fragole: [['1 kg Erdbeeren', '1 Zitrone', '3 EL Zucker'],
      ['Erdbeeren kurz waschen, erst danach putzen und halbieren.', 'Mit Zucker und dem Saft der Zitrone mischen.', 'Zugedeckt eine Stunde kalt stellen, dabei bildet sich von selbst ein Sirup.'], 'gustoblog.it'],
    pasta_secchi: [['400 g Nudeln', '200 g getrocknete Tomaten', '4 Sardellenfilets', '1 EL Kapern', '1 Knoblauchzehe', '60 g Semmelbrösel', '6 EL Olivenöl'],
      ['Trocken eingelegte Tomaten 20 Minuten in warmem Wasser einweichen, ausdrücken und in Streifen schneiden.', 'Brösel in zwei Löffeln Öl goldbraun rösten und beiseitestellen.', 'Knoblauch, Sardellen und Kapern im restlichen Öl sanft braten, bis die Sardellen zerfallen, dann die Tomaten zugeben.', 'Nudeln bissfest kochen, mit etwas Kochwasser in der Pfanne schwenken und die Brösel darüberstreuen.'], 'dissapore.com, blog.giallozafferano.it'],
    focaccia_s: [['500 g Mehl', '300 ml lauwarmes Wasser', '50 ml Olivenöl', '10 g frische Hefe, 8 g Salz', '100 g getrocknete Tomaten', '1 EL getrockneter Oregano', 'zum Begießen: 40 ml Wasser und 40 ml Olivenöl'],
      ['Teig aus Mehl, Wasser, Öl, Hefe und Salz kneten und aufs Doppelte gehen lassen.', 'Tomaten in warmem Wasser einweichen, ausdrücken und klein schneiden.', 'Teig auf ein geöltes Blech drücken, 45 Minuten gehen lassen, Mulden eindrücken, Tomaten hineinstecken und mit Wasser und Öl begießen.', 'Oregano darüberstreuen und bei 230 Grad etwa 15 Minuten backen.'], 'dissapore.com, tg24.sky.it'],
    fichi_noci: [['16 getrocknete Feigen', '16 Walnusshälften', 'Schale einer unbehandelten Zitrone', '4 Lorbeerblätter'],
      ['Feigen seitlich aufschneiden, aber nicht ganz durchtrennen.', 'In jede eine Walnuss und einen Streifen Zitronenschale legen und fest zudrücken.', 'Auf einem Blech bei 180 Grad etwa 15 Minuten backen, bis sie duften.', 'Auskühlen lassen und mit den Lorbeerblättern in ein trockenes Glas schichten.'], 'blog.giallozafferano.it, gustoblog.it'],
    frittata: [['6 Eier', '500 g Zucchini', '50 g Parmesan', '2 EL Milch', '3 EL Olivenöl', 'Majoran, Basilikum, Salz, Pfeffer'],
      ['Zucchini in dünne Scheiben schneiden und in Öl bei mittlerer Hitze goldgelb braten, dann salzen.', 'Eier mit Milch, Parmesan und Kräutern verrühren und die Zucchini unterheben.', 'In die Pfanne geben und bei kleiner Hitze zugedeckt etwa acht Minuten stocken lassen.', 'Mit einem Teller wenden und die andere Seite drei Minuten braten. Warm oder kalt essen.'], 'blog.giallozafferano.it, ricettedalmondo.it'],
    caprino: [['300 g frischer Ziegenkäse', '3 EL gutes Olivenöl', '1 Handvoll Basilikum', 'grob zerstoßener Pfeffer, Salz', '8 Scheiben geröstetes Brot'],
      ['Käse in dicke Scheiben schneiden und nebeneinander auf einen Teller legen.', 'Mit Öl beträufeln, salzen und pfeffern und eine Stunde kalt stellen.', 'Basilikum in Streifen darüberstreuen und mit warmem Brot essen.'], 'blog.giallozafferano.it'],
    insalata_caprino: [['300 g gemischter Blattsalat', '200 g reifer Ziegenkäse', '50 g Walnüsse', '4 EL Olivenöl', '1 EL Weißweinessig', '1 TL Honig', 'Salz und Pfeffer'],
      ['Salat waschen, trocken schleudern und in Stücke zupfen.', 'Walnüsse in einer trockenen Pfanne kurz rösten und grob hacken.', 'Essig, Honig, Salz und Pfeffer verrühren, dann das Öl einschlagen.', 'Salat mit der Soße mischen, Käse in Spänen und Walnüsse darüber. Honig nicht für Kinder unter einem Jahr.'], 'neff-home.com, blog.giallozafferano.it'],
    fragole_miele: [['500 g Erdbeeren', '2 EL Honig', '1 EL Zitronensaft', 'einige Blätter Basilikum oder Minze'],
      ['Erdbeeren waschen, putzen und halbieren.', 'Honig mit dem Zitronensaft glatt rühren und unter die Früchte heben.', 'Zehn Minuten ziehen lassen und die Kräuter darüberzupfen. Honig nicht für Kinder unter einem Jahr.'], 'blog.giallozafferano.it, gustoblog.it'],
    condiggion: [['4 fleischige Tomaten, noch etwas grün', '1 Gurke', '1 Paprika', '2 Frühlingszwiebeln', '80 g kleine Oliven', '4 Sardellenfilets', '2 hart gekochte Eier', '4 Scheiben hartes Zwieback- oder Knäckebrot', '1 Knoblauchzehe, Basilikum, Olivenöl, Essig'],
      ['Eine Schüssel mit der Knoblauchzehe ausreiben.', 'Brot mit Wasser und einem Schuss Essig anfeuchten, zerbrechen und hineinlegen.', 'Tomaten, Gurke, Paprika und Zwiebeln in Stücke schneiden, salzen und daraufgeben.', 'Oliven, Sardellen, Eier und Basilikum dazu, mit Öl begießen und 15 Minuten ziehen lassen.'], 'rivlig.camcom.gov.it, blog.giallozafferano.it'],
    polpettone: [['500 g grüne Bohnen', '500 g Kartoffeln', '3 Eier', '80 g Parmesan', '20 g getrocknete Steinpilze', '1 Zwiebel, 1 Knoblauchzehe', 'Majoran, Semmelbrösel, Olivenöl'],
      ['Kartoffeln mit Schale weich kochen, pellen und zerdrücken. Bohnen mindestens zehn Minuten kochen und fein hacken.', 'Pilze einweichen, hacken und mit Zwiebel und Knoblauch in Öl dünsten.', 'Alles mit Eiern, Käse und Majoran mischen und salzen.', 'Eine Form ölen und mit Bröseln ausstreuen, die Masse zwei Finger hoch einfüllen und mit der Gabel ein Muster ziehen.', 'Mit Bröseln und Öl bedecken und bei 190 Grad 40 Minuten goldbraun backen.'], 'dissapore.com, scattidigusto.it'],
    trenette: [['400 g Trenette oder Linguine', '1 große Kartoffel', '150 g grüne Bohnen', '150 g Pesto', 'Salz'],
      ['Kartoffel in kleine Würfel schneiden, Bohnen putzen und halbieren.', 'Beides in viel Salzwasser fünf Minuten vorkochen.', 'Nudeln in denselben Topf geben und bissfest kochen, dann sind auch die Bohnen gar.', 'Pesto in einer Schüssel mit etwas Kochwasser verdünnen, alles abgießen und darin mischen. Pesto nie erhitzen.'], 'dissapore.com, gamberorosso.it'],
    coniglio: [['1 Kaninchen in Stücken, etwa 1,4 kg', '100 g kleine Oliven', '20 g Pinienkerne', '1 Zwiebel, 1 Knoblauchzehe', '1 Glas leichter Rotwein', '250 ml Brühe', 'Rosmarin, Thymian, 2 Lorbeerblätter', '4 EL Olivenöl, Salz'],
      ['Fleisch trocken tupfen und in Öl rundum goldbraun anbraten.', 'Zwiebel, Knoblauch und Kräuter mitdünsten, mit dem Wein ablöschen und einkochen lassen.', 'Brühe angießen und zugedeckt etwa eine Stunde sanft schmoren, bis sich das Fleisch vom Knochen löst.', 'In den letzten 15 Minuten Oliven und Pinienkerne zugeben und abschmecken.'], 'gamberorosso.it, dissapore.com'],
    bagnun: [['500 g frische Sardellen, ausgenommen', '300 g reife Tomaten', '2 Zwiebeln', '3 Knoblauchzehen', '1 Glas trockener Weißwein', '4 Scheiben hartes Brot oder Schiffszwieback', 'Petersilie, Olivenöl, Salz'],
      ['Zwiebeln und Knoblauch in reichlich Öl weich dünsten, mit Wein ablöschen.', 'Gehackte Tomaten zugeben und 15 Minuten köcheln.', 'Sardellen nebeneinander hineinlegen und fünf bis zehn Minuten garen. Nicht rühren, nur den Topf schwenken.', 'Brot in tiefe Teller legen, Fische und Sud darübergeben, mit Petersilie bestreuen.'], 'mentelocale.it'],
    farinata: [['300 g Kichererbsenmehl', '900 ml Wasser', '60 ml Olivenöl', '1 TL Salz', '3 Frühlingszwiebeln', '1 Zweig Rosmarin, Pfeffer'],
      ['Mehl mit dem Wasser klümpchenfrei verrühren und mindestens vier Stunden stehen lassen. Den Schaum abschöpfen.', 'Salz und die Hälfte vom Öl einrühren.', 'Ein großes Blech mit dem restlichen Öl fluten, den Teig nur einen halben Zentimeter hoch eingießen, Zwiebelringe und Rosmarin darauf.', 'Im sehr heißen Ofen, 250 Grad, etwa 20 bis 25 Minuten backen, bis sie goldbraun ist. Heiß mit Pfeffer essen.'], 'gazzettadelgusto.it, scattidigusto.it'],
    carciofi: [['6 junge, zarte Artischocken', '80 g Parmesan', '2 Zitronen', '5 EL Olivenöl', 'Petersilie, Salz, Pfeffer'],
      ['Harte Blätter und Spitzen großzügig wegschneiden, das Heu entfernen.', 'Herzen hauchdünn schneiden und sofort in Wasser mit dem Saft einer Zitrone legen, bis zu 30 Minuten.', 'Gut abtropfen lassen und mit Öl, Zitronensaft, Salz und Pfeffer mischen.', 'Parmesan in Spänen und Petersilie darüber und gleich essen.'], 'melarossa.it, blog.giallozafferano.it']
  },
  bloomMsg: {
    b: 'Il basilico è pronto per il pesto!',
    T: 'I pomodori sono in fiore.',
    R: 'Le fragole fioriscono sul terrazzo.',
    Y: 'Le zucchine hanno grandi fiori gialli.',
    H: 'Le fave sono in fiore — inverno mite.',
    a: 'I carciofi di Perinaldo mostrano i loro boccioli!',
    e: 'Le melanzane fioriscono al sole.',
    r: 'Il rosmarino è pieno di api!',
    o: 'L\'origano profuma tutta la fascia.'
  },
  // Regionale Ziele (ersetzt Süddeutschland-Ziele; behält HATGOAL-IDs korbT, folge, fleiss)
  // Die Mauern am Hang (28w-mauern.js): Zweck der Ernte. stufen: [Meter, was dann wieder steht, ein Satz]
  mauern: {
    n: 'Die Mauern am Hang', t: 'Über deinem Garten liegen vier alte Terrassen. Ihre Leute sind weggezogen, die Mauern sind eingefallen. Samstags kommen Nachbarn und bauen mit, wenn es eine gute Vesper gibt.',
    stufen: [[15, 'deine dritte Terrasse', 'Die Mauer über dem Garten hält wieder. Jetzt fehlt dort nur noch Erde.'], [50, 'die Oliventerrasse', 'Die alten Oliven tragen wieder. Mit eigenem Öl kommen zwei Helfer mehr.'], [100, 'die Weinterrasse', 'Zur Vesper gibt es jetzt eigenen Wein, und wieder kommen zwei mehr.'], [160, 'die Zitronenterrasse', 'Der ganze Hang ist gerettet, Mauer für Mauer.']],
    say: ['Sasso su sasso, senza cemento.', 'Questa pietra va giusto qui.', 'Il muro respira, l’acqua passa.', 'Piano piano, il muro torna su.'],
    richten: ['La merenda è pronta!', 'Chi lavora, mangia bene.', 'Sabato siamo in tanti!']
  },
  goals: [
    ['mauer1', 'Stein auf Stein', 'Mit Helfern den ersten Meter Mauer gebaut'],
    ['terr1', 'Gerettete Terrasse', '15 m Trockenmauer stehen wieder'],
    ['helfer8', 'Alle packen an', 'Acht Helfer an einem Samstag'],
    ['terr4', 'Der ganze Hang', '160 m Trockenmauer stehen wieder'],
    ['plan', 'Erste Terrassenpläne', 'Ein Beet auf der fascia neu belegt'],
    ['folge', 'Nachkultur', 'Eine Folgekultur nach der Ernte angehängt'],
    ['ernte1', 'Erntereif', 'Das erste Gemüse vom Orto ist reif'],
    ['korbT', 'Pomodori-Korb', 'Tomaten selbst geerntet'],
    ['tomate', 'Rot und reif', 'Die erste Tomate ist reif'],
    ['kg10', 'Zehn Kilo', '10 kg in einer Saison'],
    ['tonne', 'Zisternen-Haushalt', 'Das Beet aus der Zisterne versorgt'],
    ['tonne2', 'Zweite Zisterne', 'Eine zweite Zisterne angelegt'],
    ['bienen', 'Macchia-Blüte', 'Sechs Felder blühen gleichzeitig'],
    ['igel0', 'Riccio-Versteck', 'Laubhaufen unter der Trockenmauer angelegt'],
    ['katze', 'Mauer-Katze', 'Eine Nachbarskatze gestreichelt'],
    ['fleiss', 'Fleißig', 'Vierzig Arbeiten auf der Terrasse erledigt'],
    ['rezept1', 'Ligurische Küche', 'Genug für ein regionales Rezept geerntet'],
    ['rezepte', 'Cucina ligure', 'Fünf ligurische Rezepte freigeschaltet'],
    ['baum', 'Terrassenbaum', 'Einen Oliven-, Feigen- oder Zitronenbaum gepflanzt'],
    ['obst1', 'Eigenes Obst', 'Die ersten Oliven, Feigen oder Zitronen sind reif'],
    ['vogel5', 'Küstenvögel', 'Fünf ligurische Vogelarten in einem Jahr gesehen'],
    ['vogel12', 'Ornithologe', 'Zwölf Vogelarten in einem Jahr gesehen'],
    ['samen', 'Saatgut-Archiv', 'Samen von acht Kulturen gesammelt'],
    ['jahr2', 'Zweites Jahr', 'Ein ganzes Mittelmeerjahr abgeschlossen']
  ],
  chapters: [
    ['Frühling', ['plan', 'ernte1', 'mauer1', 'katze', 'baum', 'bienen']],
    ['Sommer', ['terr1', 'korbT', 'tomate', 'tonne', 'rezept1', 'fleiss']],
    ['Herbst', ['folge', 'igel0', 'rezepte', 'obst1', 'kg10', 'helfer8']],
    ['Winter', ['tonne2', 'vogel5', 'vogel12', 'samen', 'jahr2', 'terr4']]
  ],
  // Möwen vom Meer, im Sommer Zikaden, Kirchenglocken
  amb: [{ k: 'moewe', von: 1, bis: 366, p: 1 }, { k: 'zikade', von: 150, bis: 260, p: 2 }, { k: 'glocke', von: 1, bis: 366, p: 0.3 }, { k: 'grille', von: 150, bis: 290, p: 0.8 }],
  // Regionale Musik: sonniges Mixolydisch, Mandolinen-/Nylonzupf, warme mediterrane Flächen
  music: { // Mandoline über wiegendem Sechsachtel; die zweite Stimme erinnert an den mehrstimmigen Trallalero aus Genua
    voice: 'med', takt: 6, zweit: -2,
    scale: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 10],
    progs: [[0, 6, 3, 0], [0, 6, 0, 0], [0, 3, 6, 0]],
    rootOff: 2, bpmScale: 1.3, densScale: 1.05,
    weisen: [
      { n: 'Hafen', ak: [0, 6, 0, 0], m: '7 . 6 5 . 4 | 5 . 4 4 . . | 6 . 5 6 . 8 | 6 . . . . . | 7 . 8 9 . 8 | 7 . 6 5 . 4 | 5 . 3 4 . . | 4 . . . . .' },
      { n: 'Terrassen', ak: [0, 3, 6, 0], m: '9 . 9 9 8 7 | 8 . 7 7 . 4 | 7 . 7 7 6 5 | 7 . . 5 . . | 8 . 8 8 7 6 | 5 . 6 8 . . | 7 . . 4 . . | 7 . . . . .' },
      { n: 'Abend', ak: [0, 0, 6, 0], m: '0 . 2 4 . . | 4 . 5 4 . 2 | 4 . 5 7 . . | 4 . . . . . | 8 . 7 6 . . | 6 . 5 6 . 3 | 4 . 2 0 . . | 0 . . . . .' }
    ]
  },
  // Regionale Vogelstimmen (CALLK): Mittelmeerküste & Macchia (Wiedehopf & Bienenfresser saisonal im warmen Halbjahr)
  birdCalls: [
    { k: 'italspatz', p: 2 }, { k: 'occhiocotto', p: 1.6 }, { k: 'amsel', p: 1.2 },
    { k: 'scricciolo', p: 1 }, { k: 'moewe', p: 0.9 }, { k: 'nebelkraehe', p: 0.5 },
    { k: 'upupa', von: 90, bis: 260, p: 0.8 }, { k: 'gruccione', von: 120, bis: 245, p: 0.7 }
  ],
  // Vollständige, geprüfte italienische Sprechblasen (E7 / E9 — alle 75 SAYS-Schlüssel, null Deutsch-Rückfälle!)
  say: {
    // Nutztiere
    nt_weide: ['Ecco, erba fresca.', 'Si va avanti, viene anche il carro.'],
    nt_schur: ['Ferme, fra poco sarete più leggere.', 'Che lana morbida!'],
    nt_wolle: ['Bella calda e ruvida.', 'Con la mia lana!'],
    nt_kaese: ['Verrà buono.', 'Mescolare, scolare, salare.'],
    nt_lock: ['Vieni qui, birichina!', 'Fuori dall\'orto, c\'è l\'avena.'],
    nt_raupe: ['Benvenuti, piccolini.', 'Così piccoli e così affamati.'],
    nt_laub: ['Raccolte asciutte, bastano per qualche giorno.'],
    nt_kokon: ['Un filo lungo quasi un chilometro.', 'Come brilla!'],
    nt_seide: ['Con la mia seta!', 'Leggera e liscia.'],
    nt_flug: ['Su, in volo!', 'Più in alto!'],
    nt_fuehr: ['Tutte in fila, dietro a me!', 'Forza, a caccia di lumache!'],
    nt_raum: ['Più spazio per voi.', 'Adesso può arrivare il miele.'],
    nt_honig: ['Mmh, che profumo!', 'Oro liquido.', 'Un cucchiaino lo assaggio io.'],
    nt_milben: ['È per il vostro bene.', 'Contro la varroa, così passate bene l\'inverno.'],
    nt_futter: ['Sciroppo per l\'inverno.', 'Bevete pure.'],
    nt_schwarm: ['Vi ho prese!', 'Tranquille, avrete una casa nuova.'],
    nt_schwarm_weg: ['Ferme, dove andate?', 'Ehi, aspettate!'],
    nt_bau: ['Qui ci va il ricovero.', 'Prima i pali, poi il resto.', 'Sarà una bella casetta.'],
    nt_da: ['Benvenuti nell\'orto!', 'Allora, vi piace qui?', 'Eccovi, finalmente!'],
    nt_runde: ['Ecco, tutti sazi.', 'Acqua fresca e mangime.', 'Buon appetito a tutti!'],
    nt_ei: ['Oh, ancora caldo!', 'Che bel nido pieno.', 'Grazie, signore mie!'],
    nt_streicheln: ['Allora, {x}?', 'Brava, {x}.', 'Ciao {x}, tutto bene?'],
    nt_frei: ['Fuori tutte, le lumache vi aspettano!', 'Andate, ma lasciatemi l\'insalata.'],
    nt_rein: ['Tutte dentro, su.', 'Per oggi basta passeggiate.'],
    nt_putz: ['Qui potete razzolare quanto volete.', 'Pulite bene, mi raccomando.'],
    nt_husch: ['Sciò, sciò, fuori dall\'aiuola!', 'Ehi, quella è la mia verdura!'],
    nt_fuchs: ['Accidenti, lo sportello era aperto.', 'Ci siete tutte? Meno male.'],
    nt_zaun: ['Ecco, qui non razzola più nessuno.', 'La rete è a posto.'],
    // Arbeit im Beet
    cover: ['Una bella coperta di foglie per la terra.', 'Così la terra resta protetta.', 'Riposa bene, orto mio.'],
    empty: ['Svuotiamo la cisterna prima del gelo.', 'Vuota non si spacca con la tramontana.', 'Arrivederci alla primavera, acqua.'],
    mend: ['Crepa riparata, tiene di nuovo!', 'Una toppa e torna come nuova.', 'Così non si perde una goccia.'],
    poop: ['Oh no, gatta! Non nell\'orto!', 'Guanti e via, ma non nel compost.', 'La lettiera è da un\'altra parte, eh!'],
    net: ['Rete sopra, le fragole sono per noi.', 'Tesa bene, così nessun uccello si ferisce.', 'Oggi niente merende per i merli.'],
    twigs: ['Qualche rametto e la gatta non scava più.', 'Qui dormono solo i semi, micio.', 'Rametti in fila, terra al sicuro.'],
    nest: ['Una casetta per le cinciallegre!', 'Benvenute, piccole cacciatrici di bruchi.', 'Con vista sugli ulivi, naturalmente.'],
    water: ['Poca acqua, ma dritta alle radici.', 'Piano piano, che l\'acqua è preziosa.', 'Ecco da bere per le piante.', 'La cisterna scende, usiamola bene.'],
    spray: ['Via gli afidi, solo con acqua!', 'Una bella doccia fresca.', 'Le coccinelle faranno il resto.'],
    comp: ['Compost fresco, oro nero per le fasce.', 'Nutrimento naturale per la terra.', 'Un po\' di forza per l\'orto.'],
    leaf: ['Via le foglie secche.', 'Così la pianta respira meglio.', 'Niente foglie malate nel compost.'],
    braun: ['Paglia e cartone, adesso respira.', 'Uno strato verde, uno marrone.', 'Così non puzza più.'],
    kwasser: ['Era secco come la fascia ad agosto.', 'Umido come una spugna strizzata.', 'Un po\' d\'acqua e riparte.'],
    weed: ['Via la gramigna, con tutta la radice!', 'La portulaca la tengo per l\'insalata.', 'Così le piantine respirano.'],
    slug: ['Via le lumache dall\'insalata!', 'Fuori dall\'orto, piccole!', 'Non la mia lattuga, stasera.'],
    tie: ['Legato bene contro il libeccio.', 'Così non si spezza col vento.', 'Un nodo saldo e via.'],
    fleece: ['Un po\' di tessuto se arriva la tramontana.', 'Stanotte fa fresco, meglio coprire.', 'Al riparo fino a domani mattina.'],
    turn: ['Giriamo il compost, aria nuova!', 'Fatica fatta, la terra ringrazia.', 'Sotto sopra, così matura prima.'],
    roof: ['Un piccolo riparo per i pomodori.', 'Pronti anche per l\'acquazzone.', 'Foglie asciutte, pomodori sani.'],
    cut: ['Togliamo le femminelle ai pomodori.', 'Tutto il sole ai frutti.', 'Che profumo di foglie di pomodoro!'],
    plant: ['Benvenuta nell\'orto!', 'Cresci bene, piccola pianta.', 'Dentro la terra rossa.'],
    clear: ['Spazio libero per la prossima semina.', 'Grazie per il raccolto!', 'Un\'aiuola pulita è una promessa.'],
    pile: ['Un rifugio per i ricci sotto il muretto.', 'Foglie e rami, la casa perfetta per la notte.'],
    done: ['Fatto!', 'Ecco qua, perfetto.', 'Tutto a posto.', 'Un passo alla volta.'],
    pre: ['Sul davanzale è tutto pronto.', 'Al calduccio vicino alla finestra germinano prima.', 'Piccoli vasetti, grandi progetti.'],
    // Arbeit am Baum
    Tcut: ['Un po\' di luce nella chioma.', 'Forbici pulite e mano leggera.', 'Tagliamo i rami che vanno verso l\'interno.'],
    Tthin: ['Meno frutti, ma più buoni.', 'Lasciamo respirare il ramo.', 'I più piccoli vanno tolti, a malincuore.'],
    TwaterT: ['Un bel sorso alle radici profonde.', 'Piano, così l\'acqua entra bene nel terreno.', 'Anche gli alberi hanno sete d\'estate.'],
    Tdisc: ['Via l\'erba sotto l\'albero, così beve da solo.', 'Cerchio pulito attorno al tronco.'],
    Tstuetz: ['Un sostegno sotto i rami carichi.', 'Così il vento non li spezza.'],
    Tsturmobst: ['I frutti caduti sono ancora buoni.', 'Dopo il vento si raccoglie da terra.'],
    TnetT: ['Rete tesa bene, ma qualcuno lo lasciamo agli uccelli.', 'Pronti per la raccolta!'],
    TmulchT: ['Una coperta di pacciame per tenere l\'umidità.', 'Un palmo di spazio attorno al tronco.'],
    TfleeceT: ['Copriamo i fiori se fa freddo stanotte.', 'Delicati, non spezziamo nulla.'],
    Tband: ['Una fascia di cartone attorno al tronco.', 'Senza veleni, solo un trappolino furbo.'],
    Tleim: ['Così le formiche non proteggono più gli afidi.', 'Anello pronto attorno al tronco.'],
    Tfall: ['Raccogliamo i frutti caduti.', 'Sotto l\'albero deve restare pulito.'],
    Trake: ['Rastrelliamo le foglie malate.', 'Un angolo però lo lasciamo al riccio.'],
    Tmumien: ['Via i frutti secchi, niente funghi in primavera.', 'Pulizia fatta sulla scala!'],
    Tmonilia: ['Tagliamo fino al legno sano.', 'Scusa albero, è per il tuo bene.'],
    Tgraft: ['Innesto legato con pazienza.', 'Speriamo che attacchi bene!', 'Due varietà su un solo albero.'],
    Treiser: ['Marze pronte per la primavera.', 'Etichettiamo bene per non confonderle.'],
    // Werkzeuge holen
    tool_leiter: ['Prendo la scala dal capanno.', 'Senza scala non ci arrivo.'],
    tool_spaten: ['Vado a prendere la vanga.', 'Ci vuole la vanga per questo.'],
    tool_gabel: ['Prendo la forca da giardino.', 'La forca rispetta i lombrichi.'],
    tool_rechen: ['Prendo il rastrello.', 'Un attimo, prendo il rastrello.'],
    tool_vlies: ['Prendo il tessuto non tessuto.', 'Copriamole bene per la notte.'],
    tool_kasten: ['Prendo la cassetta dal capanno.', 'Fatta a mano, pronta per gli uccelli.'],
    tool_schlauch: ['Srotolo il tubo.', 'Piano, non laviamo via la terra.'],
    tool_kanne: ['Riempio l\'annaffiatoio alla cisterna.', 'Glug, glug… acqua preziosa!'],
    tool_schirm: ['Meglio prendere l\'ombrello!', 'Acquazzone ligure, arrivo!'],
    tool_maeher: ['Prendo la falce.', 'Due colpi di falce e le erbe profumano.'],
    // Ernten & Tiere
    pick: ['Che raccolto: {x}!', '{x} per la cucina!', 'Fresco dalle fasce: {x}!'],
    pet_own: ['{x}, tesoro mio!', 'Ciao {x}, hai dormito bene?', '{x}, che belle fusa!'],
    pet_dog: ['Bravo, {x}!', 'Vieni qui, {x}, bello!', '{x}, dove ti gratto?'],
    build_go: ['Avanti con il casotto.', 'Un passo alla volta.', 'Martello, chiodi e via.'],
    build_wait: ['Con questo tempo aspetto.', 'Oggi il cantiere riposa.', 'Aspettiamo il tempo giusto.'],
    vorh: ['Mi è venuta un\'idea.', 'Qui si può fare di meglio.', 'Comincio da qui.'],
    rute: ['Via i rami vecchi, dentro la luce.', 'Zac! L\'anno prossimo fruttano i giovani.', 'Così la pianta respira.'],
    gh_waerme: ['Un po\' più di caldo qui.', 'L\'acqua calda non basta per tutto.', 'Ora si sta bene.'],
    gh_licht: ['Più luce per le piccole.', 'Sembra una discoteca!', 'Fuori è buio, qui dentro è estate.'],
    gh_hummel: ['Benvenuti, bombi!', 'Apriamo piano piano.', 'Ecco, si ronza di nuovo.'],
    gh_pinsel: ['Fiore per fiore, come un bombo.', 'Ci vuole la mano ferma.', 'Chissà se fa il solletico.'],
    gh_naehr: ['Un altro giro, prego.', 'Soluzione fresca, salute!', 'La pompa gorgoglia di nuovo.'],
    gh_arm: ['Allora, mi dai una mano?', 'Il braccio fa tutto da solo.', 'Che lavoratore, il piccolo.'],
    gh_aus: ['Oh, è saltata la luce.', 'Accendiamo le candele, passerà.', 'Meno male che l\'acqua è calda da sé.'],
    robo_neu: ['Benvenuto nell\'orto!', 'Allora, parti pure.', 'Traballa ancora un po\', ma va.'],
    robo_hallo: ['Bravo, piccolo.', 'Allora, tutto carico?', 'Sei proprio un gran lavoratore.'],
    gh_topf: ['Ah, che bel bagno caldo!', 'Io resto qui ancora un po\'.', 'Solo il naso ha freddo.'],
    schutt: ['Una carriola in meno.', 'Questo mattone è ancora buono.', 'Sotto c\'è la terra!'],
    schutt_weg: ['Era l\'ultimo mucchio.', 'Quanto spazio, adesso!'],
    hydrant: ['Acqua, via!', 'I bidoni sono di nuovo pieni.', 'Questa chiave vale oro.'],
    hyd_kuehl: ['Ahh, che freddo!', 'Con questo caldo non c\'è di meglio.', 'Venite tutti!'],
    schoepf: ['Che bel fango nero!', 'Il meglio sta sul fondo.', 'Un sacco alla volta.'],
    schoepf_da: ['Per un po\' basta.', 'Pesa, ma ne vale la pena.', 'E l\'acqua è più chiara.'],
    dampf: ['Ah, che caldo buono!', 'Fuori freddo, dentro vapore.', 'Dopo ci si sente come nuovi.'],
    markt_los: ['Si va al mercato!', 'La barca è piena, così mi piace.', 'A stasera!'],
    markt_da: ['È stato un buon scambio.', 'Tutto via, e quante chiacchiere.', 'Guarda cosa ho portato.'],
    axolotl: ['Zitti, eccolo là!', 'Sembra sempre che sorrida.', 'Lo guardo soltanto.'],
    nb_gruss: ['Ciao! Entrate pure.', 'Buona giornata!', 'Date pure un\'occhiata.'],
    nb_dank: ['Per te, appena raccolto.', 'Buon appetito!', 'Torna presto.'],
    bombe: ['Vola, pallina!', 'D\'estate qui fiorirà.', 'Coloriamo questa striscia.'],
    form_bau: ['Prima il grosso, poi il fine.', 'Uno strato alla volta.', 'Sarà un\'aiuola speciale.'],
    jauche: ['Che puzza! Ma alle piante piace.', 'Naso tappato e via.', 'Uno a dieci, se no è troppo forte.'],
    wald_pflanz: ['Questo albero resterà più a lungo di me.', 'Sei piccolo, ma crescerai.', 'Chi pianta un albero sa aspettare.'],
    huelle_bau: ['Diventerà un bel posticino caldo.', 'Prima si misura, poi si costruisce.', 'Così si semina prima di tutti.'],
    hauf: ['Un po\' d\'aria per tutti.', 'Uff, qui dentro si scoppia.', 'Apriamo, se no si cuociono.'],
    hzu: ['Chiudo, così resta il tepore.', 'Torna il fresco, meglio chiudere.', 'Qui dentro si sta bene.'],
    vorh_frage: ['Posso proporre una cosa?', 'Che ne dici?', 'Qui ci starebbe qualcosa di nuovo.'],
    build_weiter: ['Avanti così.', 'Manca ancora un pezzetto.', 'Sta prendendo forma.'],
    build_done: ['Finito! Che bel lavoro.', 'Ecco, sta in piedi.', 'Fatto a regola d\'arte.'],
    pet: ['Ciao bella, vieni qui.', 'Che fusa! Non scavare nei pomodori, eh?', 'Brava gatta del muretto.'],
    feed: ['Semi freschi per gli uccellini.', 'Buon appetito tra gli ulivi!'],
    scare: ['Ecco, fai la faccia buffa!', 'Tieni d\'occhio le fragole, mi raccomando.'],
    deko: ['Che bello così!', 'Subito più accogliente sulla fascia.', 'Perfetto per la prossima moka.'],
    pond: ['Una bella vasca! Vediamo chi arriva.', 'Un po\' di fresco sul terrazzo.'],
    rinse: ['Subito un po\' d\'acqua.', 'Così l\'erba non si brucia.'],
    boar_schaden: ['Oh no, un cinghiale nell\'orto!', 'Via di lì, è la mia verdura!'],
    boar_weg: ['C\'era un cinghiale, ma se n\'è andato.', 'Di qui non si passa!'],
    boar_zaun: ['Ecco, di qui il cinghiale non passa più.', 'Il filo deve stare raso terra.'],
    dig_corner: ['Qui puoi scavare quanto vuoi!', 'Un angolino tutto tuo, Lucky.'],
    bath: ['Acqua fresca per gli uccellini.', 'Un po\' di fresco sul terrazzo.'],
    bath_move: ['Qui vedono arrivare il gatto.', 'Ottimo posto per la ciotola d\'acqua.'],
    // Gedanken zwischendurch
    th_gen: ['Che vista sul mare oggi.', 'Profumo di basilico e rosmarino.', 'Qui il tempo scorre piano.', 'Le fasce sono la nostra casa.'],
    th_rain: ['Finalmente piove! La cisterna si riempie.', 'Che profumo di terra bagnata.', 'Pioggia d\'oro per l\'orto.'],
    th_hot: ['Che caldo! Meglio stare all\'ombra.', 'Senti le cicale? Estate piena.', 'Stasera si annaffia con calma.', 'Il sole brucia, il pacciame aiuta.'],
    th_cold: ['Soffia la tramontana oggi.', 'Febbraio corto e amaro.', 'Un po\' di fresco, ma si lavora bene.'],
    th_spr: ['Primavera sulle terrazze!', 'Tutto fiorisce tra gli ulivi.', 'Marzo asciutto, aprile bagnato.'],
    th_sum: ['Attenti all\'acqua della cisterna.', 'Pomodori e basilico, che profumo!', 'Zucchine ovunque!'],
    th_aut: ['Arriva l\'autunno, si preparano le reti.', 'Profumo di olive e mare.', 'Tempo di piogge forti, occhio ai muri.'],
    th_win: ['Inverno mite, l\'orto non dorme mai.', 'Si raccolgono finocchi e cavoli.', 'Che luce limpida sul mare.'],
    th_cat: ['Ecco la gatta sul muro a secco.', 'Guarda chi è tornato a trovarci.'],
    th_bee: ['Quante api sul rosmarino!', 'Buon lavoro, piccole api.'],
    th_bird: ['Senti il merlo tra gli ulivi.', 'I gabbiani volano alti oggi.'],
    th_mor: ['Buongiorno, orto!', 'Che aria fresca dal mare stamattina.'],
    th_eve: ['Che bella luce della sera sul mare.', 'Si rinfresca finalmente.'],
    th_tall: ['L\'erba è cresciuta bene sulla fascia.', 'Presto toccherà tagliarla un po\'.'],
    th_wet: ['Acquazzone ligure! Meglio mettersi al riparo.', 'La cisterna ringrazia.'],
    th_phone: ['Un\'occhiata veloce alle allerte meteo.', 'Una foto dei pomodori per il diario.', 'Basta schermo, torno tra le piante.'],
    th_mowed: ['Che profumo d\'erba appena tagliata!', 'Tutto in ordine sul terrazzo.'],
    th_watch: ['Ci penso io all\'orto.', 'Rilassati e guarda il mare.', 'Tutto sotto controllo sulle fasce!'],
    rast_ende: ['Sta arrivando un temporale, rientriamo!'],
    jacke_an: ['Metto la giacca impermeabile.', 'Cappuccio su, andiamo.', 'Con la giacca la pioggia non fa paura.'],
    schneemann: ['La neve tiene, facciamo un pupazzo!', 'Prima una bella palla grossa.', 'Con questa neve non si può resistere.'],
    schneemann_da: ['Guarda che bel pupazzo!', 'Ecco fatto! Ora fa la guardia all\'orto.'],
    schneeball: ['Sciò, qui non c\'è niente!', 'Era solo per spaventarti.'],
    dusche: ['Ah, che bellezza!', 'Brr, è gelata!', 'Dopo il lavoro ci voleva proprio.'],
    baden: ['Che meraviglia, l\'acqua fresca!', 'Così si sopporta l\'estate.'],
    abkuehl: ['Un po\' d\'acqua fresca in faccia.', 'Uff, ci voleva.'],
    jacke_kalt: ['Brr, vado a prendere la giacca.', 'Fa freschino, meglio coprirsi.', 'Giacca pesante oggi.'],
    jacke_aus: ['La giacca può tornare nel capanno.', 'Ah, si sta bene di nuovo.', 'È tornato il sole!'],
    rast_durst: ['Qualcuno ha sete, devo andare!'],
    follow_next: ['Poi arrivano {x}.'],
    free_spot: ['Qui c\'è ancora posto.'],
    comp_empty: ['Il compost è finito. Torna in autunno.'],
    no_free_bed: ['Non c\'è posto libero adesso.'],
    poop_clean: ['Bleah, via subito — niente compost!'],
    hedge_plant: ['Una siepe per gli uccellini.'],
    hedge_cut: ['Bella dritta adesso.'],
    craft_scare: ['Una croce di legno e vestiti vecchi.'],
    craft_nest: ['Foro da 28 mm, perfetto per le cince.'],
    fish_feed: ['Basta un pizzico.']
  },
  nbPause: 27,
  besuch: { zaun: 2 }, // Oben am Hang kommt selten jemand vorbei
  haendler: { n: 'Der Ambulante', bild: 'karren', t: 'Seine Ape steht unten an der Straße, das letzte Stück schiebt er den Karren. Er tauscht Samen und Hausrat gegen Gemüse.', say: ['Buongiorno! Facciamo uno scambio?', 'Guardi pure, guardare non costa niente.', 'Semi buoni, roba di casa!'], chr: { skin: 2, hair: 0, hairC: 4, topArt: 'hemd', top: 2, pants: 'hose', pantsC: 2, hat: 'basken' } },
  zug: { n: 'Kraniche (gru)', t: 'Sie kommen übers Meer oder ziehen darauf zu. An guten Tagen zählt man hier Tausende.', w: [[56, 74, 1], [298, 322]], farben: ['schiefer', 'sand', 'tinte'], kopf: 'zinnober', hals: 12, beine: true, g: 0.9 },
  nachbarn: [
    { id: 'lina', n: 'Nonna Lina', wer: 'Nachbarin von der oberen Terrasse, kennt jedes Wildkraut', ab: 2, mag: ['T', 'b', 'a'], t: 'Nonna Lina trocknet Kräuter über dem Steinbogen und hat immer einen ruhigen Satz für heiße Nachmittage.',
      dank: [{ art: 'samen', k: 'b' }, { art: 'samen', k: 'f' }, { art: 'samen', k: 'o' }],
      say: { gruss: ['Ciao! Che bel profumo di basilico.', 'L’orto sulla fascia è sempre più bello.', 'Con questo sole i pomodori cantano.'], wunsch: ['Avresti un po’ di basilico o pomodori maturi per il pesto?', 'Un carciofo fresco sarebbe una meraviglia oggi.'], danke: ['Grazie mille! Questo sì che sa di casa.', 'Ti porto i miei semi migliori la prossima volta.'] },
      chr: { skin: 2, hair: 4, hairC: 4, glasses: 'rund', topArt: 'hemd', top: 0, pants: 'rock', pantsC: 2 } },
    { id: 'marco', n: 'Marco', wer: 'Nachbar vom Weg zum Meer, mag schlichte Sommerküche', ab: 3, mag: ['Y', 'U', 'e'], t: 'Marco kommt auf dem Rückweg vom Hafen vorbei und schätzt Schatten, kühles Wasser und gute Zucchini.',
      dank: [{ art: 'samen', k: 'Y' }, { art: 'samen', k: 'W' }, { art: 'samen', k: 'M' }],
      say: { gruss: ['Buongiorno! Che aria dal mare stamattina.', 'Stanno crescendo bene le zucchine!', 'Piano piano si fa tutto.'], wunsch: ['Hai qualche zucchina o melanzana per la cena?', 'Un cetriolo fresco dopo il caldo ci starebbe proprio bene.'], danke: ['Che bontà, grazie!', 'Domani ti lascio qualche seme vicino al muretto.'] },
      chr: { skin: 2, hair: 1, hairC: 0, topArt: 'tee', top: 1, pants: 'shorts', pantsC: 0 } },
    { id: 'marta', n: 'Zia Marta', wer: 'Olivenbäuerin aus dem Tal unterhalb der Trockenmauer', ab: 4, mag: ['f', 'r', 'o'], t: 'Zia Marta kennt jeden alten Olivenbaum am Hang und tauscht im Herbst gern Kräuter gegen frisches Öl.',
      dank: [{ art: 'samen', k: 'r' }, { art: 'samen', k: 't' }, { art: 'samen', k: 'S' }],
      say: { gruss: ['Buongiorno! Che bella luce sulle fasce.', 'Il rosmarino qui viene fortissimo.', 'Un buon orto è la metà della casa.'], wunsch: ['Avresti un finocchio o un rametto di rosmarino?', 'Un po’ di origano profumerebbe tutta la cucina.'], danke: ['Grazie cara, sei sempre così gentile!', 'A ottobre ti porto un po’ di olio nuovo.'] },
      chr: { skin: 2, hair: 6, hairC: 4, falten: true, topArt: 'hemd', top: 3, pants: 'rock', pantsC: 1 } },
    { id: 'lorenzo', n: 'Lorenzo', wer: 'Fischer aus dem kleinen Hafen, kocht gern mit frischen Bohnen', ab: 5, mag: ['B', 'Z', 'J'], t: 'Lorenzo bringt manchmal Salzluft und eine gute Geschichte von der Mole mit nach oben.',
      dank: [{ art: 'samen', k: 'B' }, { art: 'samen', k: 'D' }, { art: 'samen', k: 'C' }],
      say: { gruss: ['Ciao! Oggi il mare è uno specchio.', 'Che profumo di terra buona.', 'Stasera faccio una zuppa semplice.'], wunsch: ['Hai qualche fagiolino o cipolla per il brodo?', 'Un mazzetto di prezzemolo andrebbe proprio bene.'], danke: ['Perfetto, grazie mille! Ci si vede sul sentiero.', 'Alla prossima marea buona!'] },
      chr: { skin: 2, hair: 3, hairC: 1, beard: 'stoppel', topArt: 'tee', top: 2, pants: 'hose', pantsC: 0 } }
  ],
  erinnern: { satz: ['I tuoi {k} dell’anno scorso erano indimenticabili.', 'Ricordo ancora il profumo dei tuoi {k}!', 'Nessuno sul poggio ha {k} come i tuoi.'], gericht: 'piatti', wort: { T: 'pomodori', b: 'basilico', a: 'carciofi', Y: 'zucchine', U: 'cetrioli', e: 'melanzane', f: 'finocchi', r: 'rosmarino', o: 'origano', B: 'fagiolini', Z: 'cipolle', J: 'prezzemolo' } },
  treeSay: { avocado: 'L\'avocado', capulin: 'Il capulin', pfirsich: 'Il pesco', maulbeere: 'Il gelso', banane: 'Il banano', kaki: 'Il cachi', yuzu: 'Lo yuzu', ume: 'L\'ume', zwetschge: 'Il prugno', apfel: 'Il melo', kirsche: 'Il ciliegio', olive: 'L\'ulivo', feige: 'Il fico', zitrone: 'Il limone', birne: 'Il pero' }, beetDe: { 'Basilico & Pomodori': 'Basilikum & Tomaten', 'Carciofi & Zucchini': 'Artischocken & Zucchini', 'Erbe & Carciofi': 'Kräuter & Artischocken' }, bedSay: 'L\'aiuola «{x}»', // Baum und Beet in Sprechblasen
  treeMoodLine: { dry: 'ha sete.', cold: 'ha freddo in fiore.', bloom: 'è in fiore!', heavy: 'è troppo carico.', sick: 'ha la ticchiolatura.', ripe: 'è pieno di frutti maturi!', dense: 'ha la chioma troppo fitta.' },
  moodLine: { dry: 'ha sete.', hungry: 'ha fame.', sick: 'sembra malata.', aphid: 'ha gli afidi.', cold: 'ha freddo.', hurt: 'rosicchiata dalle lumache.', pee: 'sa di cane.', ripe: 'è matura!' },
  listSep: ' e ',
  cropNames: {
    õ: 'i tomatilli', ã: 'l’amaranto', ï: 'la chia', ç: 'il chayote', ë: 'l’epazote', ŕ: 'il romerito', đ: 'le dalie', ć: 'i tageti', avocado: 'gli avocado', capulin: 'le ciliegie capulin',
    ü: 'cavolo cinese', ò: 'cavolo collard', è: 'gombo', ì: 'patate dolci', ñ: 'girasoli', ù: 'coriandolo lungo', ź: 'zinnie', ĉ: 'cosmee', pfirsich: 'pesche', maulbeere: 'more di gelso',
    T: 'pomodori', b: 'basilico', a: 'carciofi', f: 'finocchi', e: 'melanzane', r: 'rosmarino',
    o: 'origano', p: 'fico d\'India', Y: 'zucchine', W: 'meloni', U: 'cetrioli', I: 'peperoni', H: 'piselli', B: 'fagioli',
    A: 'bietole', S: 'insalata', E: 'indivia', C: 'carote', Z: 'cipolle', L: 'porri',
    D: 'ravanelli', N: 'spinaci', J: 'prezzemolo', M: 'fiori', R: 'fragole', t: 'timo',
    s: 'salvia', m: 'menta', P: 'patate', Q: 'zucca', K: 'cavolo rapa', X: 'aneto', V: 'barbabietole',
    l: 'mais', u: 'topinambur', q: 'lamponi', h: 'rabarbaro', j: 'ribes', c: 'erba cipollina', é: 'peperoncini', ó: 'rutabaga', á: 'cavolo nero', ú: 'wasabi', ö: 'rose', banane: 'banane', d: 'daikon', y: 'edamame', i: 'shiso', n: 'cipollotto', g: 'komatsuna', G: 'facelia', F: 'valerianella',
    olive: 'olive', feige: 'fichi', zitrone: 'limoni', birne: 'pere', apfel: 'mele',
    kirsche: 'ciliegie', zwetschge: 'prugne', kaki: 'cachi', yuzu: 'yuzu', ume: 'ume'
  }
});
