// ---------- Regionen-Paket Japan / Tōhoku (Etappe 6 — voll lokalisiert nach docs/regionen/tohoku.txt) ----------
// Katei saien (家庭菜園, inspiriert von Little Forest) in den Bergen von Tōhoku (Morioka/Sendai/Yamagata):
// schneereicher Winter, Regenzeit (Tsuyu), Kaki/Yuzu/Ume, Daikon/Edamame/Shiso/Negi/Komatsuna,
// dunkles Holz & Kawara-Ziegel, Bambuszaun, Yo-Pentatonik mit Koto & Furin, Uguisu & Mejiro,
// Onigiri-Tee-Pause, 10 Tōhoku-Rezepte, 20 Ziele, 4 Kapitel und geprüfte japanische Sprechblasen (E7/E9).
REGDEF.jp = (S) => ({
  ...S, wip: false, ownLook: true, n: 'Tōhoku', sorten: undefined, gardenName: '東北の畑', loc0: 'komori',
  trees: ['kaki', 'yuzu', 'ume', 'apfel'],
  crops: ['T', 'b', 'd', 'y', 'i', 'n', 'g', 'ü', 'U', 'Y', 'W', 'I', 'Q', 'P', 'C', 'Z', 'S', 'B', 'K', 'R', 'M', 'A', 'H', 'D', 'N', 'J', 'c', 'm', 'h', 'u', 'j', 'q', 'l', 'k', 'x'],
  tanks: ['fass', 'amamizu'], // Regenspeicher von Anfang an, der erste steht im Startgarten (TANKART)
  komposte: ['miete', 'bokashi', 'latten'], // Kompost-Bauarten (KOMPART)
  // Unter Glas und Folie (HUELLE in 28h-huelle.js): Namen, Form und Farbe des Rahmens
  // Bäume ohne Obst (28m-wald.js)
  wald: {
    sakura: {},
    ahorn: { n: 'Fächerahorn (モミジ)' },
    kiefer: { n: 'Rotkiefer (アカマツ)', t: 'Die Kiefer der Berge und alten Gärten im Norden Japans, mit rötlichem Stamm. Immergrün, die Nadeln rotten langsam.' },
    birke: { n: 'Mandschurische Birke (シラカバ)' }
  },
  huelle: {
    kasten: { farbe: 'holz' },
    tunnel: { farbe: 'schiefer' },
    haus: { n: 'Rohrhaus (ビニールハウス)', form: 'rohr', farbe: 'schiefer', t: 'Bögen aus Stahlrohr mit Folie, wie sie im Norden Japans neben vielen Höfen stehen. Zum Lüften wird die Folie an den Seiten hochgerollt.' }
  },
  rankhilfen: ['bambus'], // Rankhilfen von Anfang an (RANKART in 28e-ranken.js), alle anderen ab Jahr 2
  labels: {
    tank: 'Regenfass (Oke)', tankPl: 'Regenfässer',
    tankCrack: ' Das Fass hat einen Frostriss.',
    tank2Add: 'Zweites Fass aufstellen', tank2Del: 'Zweites Fass abbauen'
  },
  // Eigener Tōhoku-Startgarten: Bauernhaus mit Veranda im Westen, im Osten ein Bach mit Brücke
  // und dahinter ein Ufer mit Yuzubaum und Platz für mehr.
  // Kaki-Baum im Nordwesten, Yuzu im Nordosten, Ume im Südosten,
  // Vordach mit Kawara-Ziegeln, Trittstein-Wege,
  // Tee-Ecke auf der Veranda und japanische Beete mit Daikon, Komatsuna, Edamame, Shiso & Negi.
  g0: () => ({
    name: '東北の畑',
    lawn: { w: 18.4, d: 9 },
    loc: 'komori',
    trees: [
      Object.assign(kaki0(), { x: -2.65, z: -2.2 }),
      Object.assign(yuzu0(), { x: 6.3, z: -2.2 })
    ],
    wald: [{ k: 'sakura', x: 4.3, z: -2.8, y: 1974, d: 100 }],
    shed: {
      x: -8.1, z: -0.2, // fest am Haus (schuppenAnsHaus)
      kit: { size: 'mittel', wall: 'holz', roof: 'pult', cover: 'kawara', door: 'einfach', win: 'kein', col: { wall: TOPF.sand, roof: TOPF.schieferblau, door: TOPF.dunkelholz, frame: TOPF.dunkelholz }, solar: 0 }
    },
    heap: { x: -5.8, z: 3.3 },
    paths: [
      [0.9, 1.3, 15.8, 0.7], // von der Veranda bis zur Brücke am Ostrand
      [-1.35, -1.0, 0.8, 4.3]
    ],
    beds: [
      { id: 'I', name: '大根 & 小松菜', x: 0.35, z: -0.3, type: 'boden', h: 0.14, wc: 60, n0: 9, minr: 0.06, rows: ['ddddd', 'gg.gg', 'CC.DD'] },
      { id: 'II', name: '枝豆 & 紫蘇', x: 2.65, z: -0.3, type: 'boden', h: 0.12, wc: 58, n0: 8, minr: 0.06, rows: ['yy.yy', 'ii.TT', 'bb.nn'] }
    ],
    deko: [
      { id: 'dk_jp1', k: 'holzbank', x: -8.25, z: -0.1, y: 0.32, r: 1 },
      { id: 'dk_jp2', k: 'metalltisch', x: -8.2, z: -1.3, y: 0.32, r: 0 }
    ]
  }),
  // Tōhoku-Saatfenster: späte Schneeschmelze im April, feuchter Juni (Tsuyu), Daikon/Negi für den Herbst/Winter
  // Gäste aus anderen Gärten (28g-gaeste.js): Saatfenster hier, 1 = Obstbaum passt, Text = warum nicht. Fenster geschätzt.
  gaeste: {
    v: 'In Tōhoku sind Shiitake und Maitake verbreiteter', w: 'Braucht kühle Kompostkeller, in Japans Hausgärten selten', z: 'Entsteht in Mexiko auf jungen Maiskolben', O: 'Europäisches Jauchekraut, in Tōhoku kaum bekannt', 'ä': 'Wird in Japan kaum gezielt im Beet angebaut', 'í': 'Europäische Wiesenstaude, hier kein Kulturkraut', 'š': 'Nordamerikanische Wirtspflanze des Monarchfalters',
    'à': 'Braucht heiße Trockenzeit, in Tōhoku zu feucht und zu kalt', 'â': 'Die Sommer in Tōhoku sind zu kurz und zu feucht', 'ê': 'Bittere Aubergine aus Westafrika, hier zu kalt im Winter', 'î': 'Braucht tropische Wärme ohne Frost', 'ô': 'Sahel-Sorte für die Trockenzeit, hier wachsen heimische Kohlsorten', 'û': 'Sahel-Getreide, verträgt die Schneewinter nicht', 'ž': 'Braucht lange heiße Sandböden', mango: 'Erträgt den Schnee in Tōhoku nicht', orange: 'Erträgt den Schneewinter nicht; hier wachsen Yuzu und Kaki', jujube: 'Hier zu feucht im Sommer', limette: 'Erträgt den Frost nicht',
    õ: [142, 168], ã: [130, 175], ï: 'Blüht erst im Herbst, dann kommt der Frost', ç: 'Trägt erst im Spätherbst, dann ist es zu kalt', ë: [130, 185], ŕ: [100, 190], đ: [125, 165], ć: [130, 180], avocado: 'Erfriert im Bergwinter', capulin: 'Erfriert im Bergwinter',
    E: [195, 225], F: [235, 275], G: [100, 250], L: [105, 170], V: [115, 190], X: [110, 200], t: [105, 250], s: [105, 250],
    e: [142, 170], f: [170, 210], o: [1, 1], a: 'Friert im Schneewinter ab', r: 'Friert im Schneewinter ab', p: 'Verträgt nassen Schnee und Frost nicht',
    é: [142, 170], ó: [195, 225], á: [150, 215], ú: [1, 1], ö: [1, 1], banane: 'Erfriert im Bergwinter',
    ò: [120, 215], è: [150, 172], ì: [148, 168], ñ: [115, 175], ù: [145, 165], ź: [130, 175], ĉ: [120, 185], pfirsich: 1, maulbeere: 1,
    birne: 1, kirsche: 1, zwetschge: 1, feige: 'Friert im Bergland meist zurück', olive: 'Erfriert im Bergwinter', zitrone: 'Erfriert im Bergwinter'
  },
  win: { W: [142, 168],
    ...S.win,
    T: [135, 168], b: [138, 175], M: [105, 175], B: [130, 195], K: [105, 220], C: [100, 190],
    Z: [90, 130], S: [95, 240], P: [110, 150], Q: [138, 170], R: [1, 1], U: [138, 172],
    Y: [138, 172], D: [95, 250], N: [95, 255], J: [110, 210], A: [115, 210], H: [95, 145],
    I: [142, 170], c: [100, 260], m: [105, 260],
    d: [215, 260], ü: [195, 235], y: [130, 175], i: [125, 175], n: [110, 165], g: [88, 265],
    h: [95, 125], u: [95, 135], j: [90, 125], q: [90, 130], l: [130, 170], k: [100, 185], x: [105, 195]
  },
  // Nachbarschaftskatzen (docs/regionen/tohoku.txt Abschnitt 7.4/7.5)
  cats: [
    { id: 'chachamaru', n: 'Chachamaru (茶々丸)', fell: 'getigert', ch: 'verschmust', dig: 0.9, p: 35, t: 'Chachamaru rollt sich gern auf den warmen Trittsteinen zusammen.' },
    { id: 'kinako', n: 'Kinako (きなこ)', fell: 'grau', ch: 'neugierig', dig: 1.1, p: 25, t: 'Kinako schnuppert neugierig an frisch gehackter Daikon-Erde.' },
    { id: 'kuro', n: 'Kuro (クロ)', fell: 'schwarz', ch: 'Jägerin', dig: 0.7, p: 25, t: 'Kuro sitzt still auf dem Bambuszaun und beobachtet die Spatzen.' },
    { id: 'momo', n: 'Momo (モモ)', fell: 'dreifarbig', ch: 'scheu', dig: 0.6, p: 15, t: 'Momo kommt nur leise vorbei, wenn der Garten ganz ruhig ist.' }
  ],
  // Haustiere: Shiba Inu Mugi (ムギ) & Katze Kinako (きなこ)
  pets: {
    arten: ['hund', 'katze', 'kaefer'], rassen: ['shiba', 'akita'],
    start: [{ sp: 'hund', n: 'Mugi', fur: 'braun', ears: 'steh', tail: 'ringel', rasse: 'shiba' }],
    def: { hund: { n: 'Mugi', fur: 'braun', ears: 'steh', tail: 'ringel', rasse: 'shiba' }, kaefer: { n: 'Kabuto', panzer: 'rot' }, katze: { n: 'Jiji', fur: 'schwarz' }, schildkroete: { n: 'Kame', panzer: 'oliv' } },
    names: { kaefer: ['Kabuto', 'Taiga', 'Goro', 'Raiden', 'Kuro'], hund: ['Mugi', 'Heen', 'Yakul', 'Komugi', 'Sora', 'Teto'], katze: ['Jiji', 'Muta', 'Baron', 'Runa', 'Reo', 'Yuki'], schildkroete: ['Kame', 'Genbu', 'Momo', 'Tetsu', 'Kinoko'] }
  },
  // Namensliste der Figur: Tōhoku der 1980er (Etappe F4)
  names: { figur: ['Hanako', 'Yoshiko', 'Kazuko', 'Fumi', 'Sachiko', 'Keiko', 'Naoko', 'Chie', 'Kenji', 'Shigeru', 'Takeshi', 'Isamu', 'Minoru', 'Satoshi', 'Makoto', 'Haru'] },
  // Leerlauf-Gesten: kein Handy; Gartenbuch führen, Werkzeug pflegen, zu den Bergen schauen
  schneemann: { kugeln: 2 }, // Yukidaruma: zwei Kugeln
  gesten: [{ k: 'notiz', p: 1, ort: 'beet' }, { k: 'notiz', p: 0.4 }, { k: 'werkzeug', p: 0.9 }, { k: 'look', p: 0.8 }, { k: 'ferne', p: 0.7, wetter: 'trocken' }, { k: 'stretch', p: 0.5 }, { k: 'buch', p: 0.5, von: 15, bis: 24 }],
  // Wildtiere (Tōhoku: Kröten/Igel-Helfer gegen Schnecken in der Tsuyu, Sommer-Zikaden)
  strom: 'netz', // Hausanschluss (1980er): Strom ist immer da, Solarmodule gibt es noch nicht
  // Wasser: Regentank am Haus, danach der Bach am Ostrand (46-strom.js). Wasserhahn und Geräte wie überall
  water: {
    quellen: [
      { k: 'tonne', n: 'Regentank am Haus', art: 'regen', kap: [300, 500], foerder: 'selbst', t: 'Sammelt den Regen vom Hausdach.' },
      { k: 'bach', n: 'Bach', art: 'bach', kap: null, foerder: 'keine', t: 'Fließt das ganze Jahr, gespeist vom Schnee der Berge. Ist der Tank leer, wird mit der Kanne geschöpft.' },
      { k: 'hahn', n: 'Wasserhahn (Wasseranschluss)', art: 'leitung', kap: null, foerder: 'selbst', up: 'hahn', t: 'Leitungswasser für den Gartenschlauch.' }
    ],
    geraete: [
      { k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 1, quellen: ['tonne', 'bach'] },
      { k: 'pumpe', n: 'Pumpe am Regentank', foerder: 'strom', eff: 1, quellen: ['tonne'] },
      { k: 'schlauch', n: 'Gartenschlauch am Wasserhahn', foerder: 'selbst', eff: 1, quellen: ['hahn'] },
      { k: 'tropf', n: 'Tropfschlauch', foerder: 'strom', eff: 0.78, quellen: ['tonne'] },
      { k: 'sprenkler', n: 'Sprenkler', foerder: 'strom', eff: 1.17, quellen: ['tonne', 'hahn'], blatt: true }
    ]
  },
  // Unkraut in den Beeten (28c-unkraut.js): feuchtwarme Regenzeit, deshalb wächst es hier am schnellsten
  unkraut: { stark: 1.2, arten: [
    { n: 'Ackerschachtelhalm (Sugina)', form: 'schaft', c: 'waldgruen', von: 95, bis: 300, t: 'Die Wurzeln reichen tief, er kommt immer wieder. Seine Sporentriebe (Tsukushi) isst man im Frühling.' },
    { n: 'Fingerhirse (Mehishiba)', form: 'gras', c: 'blattgruen', von: 145, bis: 290, t: 'Breitet sich in der Regenzeit schnell aus und wurzelt an jedem Knoten.' },
    { n: 'Portulak (Suberihiyu)', form: 'teppich', c: 'waldgruen', von: 160, bis: 280, t: 'Wächst auch auf heißem, trockenem Boden. In Tōhoku wird er getrocknet und gekocht.' }
  ] },
  pilze: ['fliegenpilz', 'matsutake', 'steinpilz', 'pfifferling'],
  tiere: ['kreuzspinne', 'gluehwuermchen', 'kroete', 'florfliege', 'ohrwurm'],
  tierLat: { wild: 'Macaca fuscata', amsel: 'Turdus eunomus', rotk: 'Larvivora akahige', blaumeise: 'Sittiparus varius', elster: 'Cyanopica cyanus', taube: 'Streptopelia orientalis', segler: 'Apus pacificus', meise: 'Parus minor', gruenfink: 'Chloris sinica', gimpel: 'Pyrrhula pyrrhula griseiventris', gluehwuermchen: 'Luciola cruciata', kroete: 'Bufo japonicus' },
  fauna: {
    schnecke: { k: 'kroete', n: 'Japanische Kröte (ガマガエル)', pl: 'Kröten', a: 'Eine', d: 'Die', t: 'In der feuchten Tsuyu-Zeit fressen Kröten (Bufo japonicus) nachts Schnecken zwischen den Beeten.' },
    laut: { k: 'semi', n: 'Zikade (蝉)', pl: 'Zikaden', a: 'Eine', d: 'Die', t: 'Im Hochsommer singen die Zikaden in den Zedern und Kakibäumen.' }
  },
  // 23 charakteristische Vogelarten aus Tōhoku (docs/regionen/tohoku.txt Abschnitt 7.1)
  // Wilder Gast (41-schaeden.js): Japanmakaken holen im Herbst vor allem Kaki, im Sommer Fruchtgemüse
  wild: { k: 'saru', n: 'Japanmakaken (ニホンザル)', t: 'Kommen als kleiner Trupp vom Berg, vor allem im Herbst, und holen reifes Obst und Gemüse.' },
  birds: [
    { k: 'uguisu', n: 'Japanseidensänger (ウグイス)', ro: ['laus'], p: regMon([3, 4, 5, 6, 7, 8, 9], 0.72, 0.25), wo: 'sitz', pt: 2, t: 'Sein klares „hō-hokekyo“ kündigt in Tōhoku das Ende des Schnees an.' },
    { k: 'mejiro', n: 'Brillenvogel (メジロ)', ro: ['nektar'], p: regYr(0.75, 0.6), wo: 'sitz', fh: 1, pt: 1, t: 'Mit weißem Augenring nascht er gern an Ume-Blüten und reifen Kakis.' },
    { k: 'hiyodori', n: 'Orpheusbulbul (ヒヨドリ)', ro: ['beere'], pl: 'Bulbuls', p: regYr(0.88, 0.85), wo: 'sitz', pt: 1, t: 'Lebhafter Gartenvogel, der im Winter Kaki und Kohlblätter sehr mag.' },
    { k: 'feldsp', n: 'Feldsperling (スズメ)', p: regYr(0.95, 0.92), wo: 'boden', fh: 1, pt: 1, t: 'In Japan ist der Feldsperling der vertraute Haus- und Dorfspatz.' },
    { k: 'meise', n: 'Kohlmeise (シジュウカラ)', ro: ['laus'], pl: 'Meisen', p: regYr(0.85, 0.9), wo: 'sitz', fh: 1, pt: 1, t: 'Brütet gern in Baumhöhlen und räumt Blattläuse an Apfel und Ume ab.' },
    { k: 'hashibuto', n: 'Dickschnabelkrähe (ハシブトガラス)', p: regYr(0.8, 0.82), wo: 'boden', pt: 1, t: 'Kluge schwarze Krähe in den Bergdörfern Tōhokus.' },
    { k: 'mukudori', n: 'Graustar (ムクドリ)', ro: ['beere'], pl: 'Graustare', p: regYr(0.72, 0.55), wo: 'boden', pt: 1, t: 'Zieht in Schwärmen über Obstgärten und frisch gemähte Wiesen.' },
    { k: 'oruri', n: 'Blauschnäpper (オオルリ)', p: regMon([4, 5, 6, 7, 8, 9], 0.32, 0), wo: 'sitz', pt: 3, t: 'Leuchtend blauer Sommergast aus den kühlen Bergbachtälern.' },
    { k: 'kibitaki', n: 'Narzissenschnäpper (キビタキ)', p: regMon([4, 5, 6, 7, 8, 9], 0.38, 0), wo: 'sitz', pt: 3, t: 'Schwarz-goldener Insektenjäger im lichten Sommerwald.' },
    { k: 'kisekirei', n: 'Gebirgsstelze (キセキレイ)', ro: ['wurm'], p: regYr(0.62, 0.35), wo: 'boden', pt: 2, t: 'Trippelt mit gelbem Bauch und wippendem Schwanz entlang der Kieswege.' },
    { k: 'amsel', n: 'Rostdrossel (ツグミ)', ro: ['wurm', 'beere'], p: regMon([10, 11, 12, 1, 2, 3, 4], 0.78, 0), wo: 'boden', pt: 1, wg: 1, t: 'Brütet in Sibirien und sucht von Oktober bis April auf freien Beeten nach Würmern.' },
    { k: 'rotk', n: 'Japannachtigall (コマドリ)', p: regMon([4, 5, 6, 7, 8], 0.3, 0), wo: 'boden', pt: 2, t: 'Singt am frühen Morgen aus feuchten Hecken und Farnen.' },
    { k: 'blaumeise', n: 'Buntmeise (ヤマガラ)', p: regYr(0.55, 0.68), wo: 'sitz', fh: 1, pt: 2, t: 'Neugieriger Besucher am Futterhaus in verschneiten Tōhoku-Wintern.' },
    { k: 'elster', n: 'Blauelster (オナガ)', p: regYr(0.42, 0.45), wo: 'boden', pt: 2, t: 'Kommt in kleinen Gruppen und liebt reife Kaki-Früchte.' },
    { k: 'taube', n: 'Orientturteltaube (キジバト)', p: regYr(0.7, 0.65), wo: 'boden', pt: 1, t: 'Ihr sanftes Gurren gehört zu warmen Nachmittagen in Tōhoku.' },
    { k: 'gruenfink', n: 'Grünfink (カワラヒワ)', p: regYr(0.62, 0.58), wo: 'sitz', fh: 1, pt: 2, t: 'Sammelt Samen an Beeträndern und in der Wildhecke.' },
    { k: 'kleiber', n: 'Kleiber (ゴジュウカラ)', p: regYr(0.35, 0.48), wo: 'stamm', fh: 1, pt: 2, t: 'Klettert kopfüber an alten Kaki- und Apfelstämmen.' },
    { k: 'specht', n: 'Buntspecht (アカゲラ)', p: regYr(0.32, 0.42), wo: 'stamm', fh: 1, pt: 2, t: 'Trommelt im Vorfrühling an alten Bäumen am Dorfrand.' },
    { k: 'gimpel', n: 'Gimpel (ウソ)', ro: ['beere'], p: regYr(0.25, 0.52), wo: 'sitz', fh: 1, pt: 2, wg: 1, t: 'Kommt im tiefen Winter gern bis in die Bergdörfer.' },
    { k: 'bergfink', n: 'Bergfink (アトリ)', p: regMon([10, 11, 12, 1, 2, 3], 0.48, 0), wo: 'boden', fh: 1, pt: 2, wg: 1, t: 'Großer Wintergast an der Futterstelle.' },
    { k: 'scricciolo', n: 'Zaunkönig (ミソサザイ)', p: regYr(0.38, 0.55), wo: 'sitz', pt: 2, t: 'Schlüpft leise durch den Bambuszaun und das Holzgestell.' },
    { k: 'rauchschw', n: 'Rauchschwalbe (ツバメ)', p: regMon([4, 5, 6, 7, 8, 9], 0.55, 0), wo: 'luft', pt: 1, t: 'Nistet unter der Dachtraufe und bringt Glück ins Bauernhaus.' },
    { k: 'segler', n: 'Mauersegler (アマツバメ)', p: regMon([5, 6, 7, 8], 0.35, 0), wo: 'luft', pt: 2, t: 'Kreist im Hochsommer hoch über den Reisfeldern.' }
  ],
  // Hütte: warmes Zedernholz, weißer Shikkui-Putz & schiefergraue Kawara-Ziegel
  // Seit Etappe F5 gibt es keinen freistehenden Schuppen: die Veranda am Haus übernimmt seine Aufgaben (wall: Holz der Dielen, frame: Pfosten, win: Geländer)
  start: { w: [17, 20], d: [9, 10], beete: [2, 3], baeume: [1, 2], abstand: 0.6, weg: 0.7, suedfrei: true, pflanzen: { I: { rows: ['ddddd', 'gg.gg', 'DD.DD'] }, II: { rows: ['yy.yy', 'ii.TT', 'nn.TT'] } } }, // Startgarten würfeln (29c-wuerfeln.js)
  momente: [[110, 'Kirschblüte'], [142, 'Pflanzzeit'], [166, 'Die Regenzeit beginnt'], [226, 'Obon'], [297, 'Buntes Laub'], [326, 'Erster Schnee']], // Anlässe im Zeitstreifen
  // Neues Land (29b-land.js): Regel, Arbeitstage und Name je Abschnitt
  nutz: {
    kaninchen: { rasse: 'Japanische Weiße (usagi)', t: 'Schneeweiß mit roten Augen. Viele Schulen halten sie im Hof, und die Kinder wechseln sich mit dem Füttern ab.', zaun: 'draht', auge: 'zinnober', wand: 'bronze', rand: 'holz', farben: [['schnee', 'papier'], ['papier', 'schnee']], namen: ['Yuki', 'Mochi', 'Shiro', 'Daifuku', 'Tsukimi', 'Mimi'] },
    ente: { rasse: 'Aigamo (合鴨)', t: 'Enten helfen in Japan seit Jahrhunderten im Reisfeld. Bei dir suchen sie Schnecken zwischen den Beeten und baden im Bach.', stall: 'brett', zaun: 'bambus', leg: 0.9, farben: [['bronze', 'waldgruen'], ['lehm', 'bronze'], ['schnee', 'schnee']], namen: ['Kamo', 'Sora', 'Yuki', 'Mame', 'Nami', 'Gin'] },
    biene: { rasse: 'Japanische Honigbiene (日本蜜蜂)', t: 'Die heimische Biene ist kleiner und dunkler. In Tōhoku lebt sie nahe ihrer Nordgrenze. Sie wohnt in gestapelten Kästen (重箱), gibt nur wenig Honig und wird mit Milben selbst fertig.', kasten: 'juubako', fleiss: 0.54, kraft: 0.62, schwarm: [0.5, 0.9], milben: 0, tracht: [[112, 140, 0.9], [148, 176, 0.85], [177, 235, 0.35], [250, 290, 0.5]], ernte: [[262, 292]] },
    seide: { rasse: 'Seidenraupen (お蚕さま)', t: 'O-kaiko-sama, „ehrwürdige Raupen“: Auf vielen Höfen in Tōhoku lebten sie bis in die 80er unter dem Dach. Nachts hört man sie fressen, es klingt wie Regen.' },
    huhn: { rasse: 'Hinai-Hühner (比内鶏)', t: 'Das Hinai-Huhn stammt aus Akita im Norden von Tōhoku: rotbraun mit schwarzem Schwanz und robust im Winter. Es legt etwas weniger als andere Rassen.', farben: [['bronze', 'terrakotta', 'ocker', 'tinte']], ei: 'lehm', stall: 'brett', zaun: 'bambus', feind: 'ein Marderhund', namen: ['Hana', 'Kiku', 'Ume', 'Fuku', 'Momo', 'Haru', 'Koto', 'Suzu'], leg: 0.85 }
  },
  patina: { moos: 1.1, flechte: 0.45 }, // Moos und Flechten mit den Jahren (29z-alter.js)
  wildnis: { n: 'Waldrand (里山)', t: 'Hier darf der Wald ein Stück herüberkommen: Farn und Moos, im Herbst Chinaschilf und rote Spinnenlilien.', wo: 'am wilden Waldrand', p: [
    { b: 'matte', c: ['blattgruen', 'maigruen'], h: 0.06, n: 5 }, { b: 'farn', c: ['waldgruen', 'blattgruen'], h: 0.34, n: 3.2 }, { b: 'gras', c: ['blattgruen', 'papier'], h: 0.75, n: 3.4, bl: [245, 320] }, { b: 'stern', c: ['waldgruen', 'zinnober'], h: 0.4, n: 2.2, bl: [258, 280] },
    { b: 'stein', c: ['schiefer', 'schiefer'], h: 0.12, n: 1 }, { b: 'busch', c: ['blattgruen', 'altrosa'], h: 0.95, n: 0.3, ab: 4, bl: [225, 275] }
  ] },
wege: [
    { k: 'tritt', n: 'Trittsteine (飛石)', t: 'Einzelne Steine mit Abstand, dazwischen bleibt es grün.', bild: 'tritt', f: [TOPF.schiefer, TOPF.sand] },
    { k: 'kies', n: 'Kies', t: 'Heller Kies, der Schuhe sauber hält.', bild: 'kies', f: [TOPF.schiefer, TOPF.papier, TOPF.sand] }
  ],
  erweiterung: {
    n: 'Land jenseits des Bachs', t: 'Der Bach bildet die alte Ostgrenze, nur ein schmaler Bohlensteg führt hinüber. Zuerst baust du eine richtige Holzbrücke, dann räumst du das Bambusgras (Sasa) für mehr Platz.', seite: 'O', m: 7, bild: 'bambusgras',
    schritte: [['any', 3, 'Holzbrücke über den Bach bauen'], ['any', 3, 'Bambusgras mähen'], ['frost', 5, 'Wurzelgeflecht ausgraben'], ['any', 3, 'Boden ebnen und Zaun versetzen']]
  },
  shedStyle: 'engawa', // Bauart (SHEDSTIL)
  shed: {
    wall: ['holz'], roof: ['pult'], cover: ['kawara', 'holz', 'well', 'trapez'], door: ['einfach', 'doppel'], win: ['kein', 'klein', 'gross'],
    col: {
      wall: [TOPF.sand, TOPF.bronze, TOPF.dunkelholz, null],
      roof: [TOPF.schieferblau, TOPF.dunkelholz, null],
      door: [TOPF.dunkelholz, TOPF.bronze, TOPF.kohle],
      frame: [TOPF.dunkelholz, TOPF.bronze, TOPF.kohle]
    },
    kit: { wall: 'holz', roof: 'pult', cover: 'kawara', door: 'einfach', win: 'kein', col: { wall: TOPF.sand, roof: TOPF.schieferblau, door: TOPF.dunkelholz, frame: TOPF.dunkelholz } }
  },
  view: { az: 135 }, // Startkamera: Blickrichtung mit freier Sicht auf die Beete
  edge: {},
  house: { bild: 'bauernhaus', seite: 'W', w: 4.8, d: 1.7 }, // w, d in Bastelgröße (HOUSEM)
  gelaende: { veranda: { y: 0.32, d: 2.2 }, bach: { ost: 1.1 }, zugang: { s: 'S', aus: 0.44, bei: 1.6 } }, // Meter
  style: 'papier',
  // Farben (Etappe F3): Indigo, Kirschblüte, Zinnober und Holz
  farben: {
    liste: ['papier', 'tinte', 'schiefer', 'holz', 'indigo', 'kirschbluete', 'zinnober', 'terrakotta', 'waldgruen', 'maigruen', 'ocker'],
    horizont: 'kirschbluete',
    abstrakt: { farben: ['papier', 'tinte', 'indigo', 'zinnober', 'kirschbluete', 'waldgruen'], rasen: 'kirschbluete', horizont: 'papier' },
    ui: { ton: 'kirschbluete', akzent: 'zinnober', gut: 'waldgruen', gold: 'ocker', wasser: 'indigo' },
    kleid: {
      top: ['indigo', 'waldgruen', 'kirschbluete', 'ocker', 'zinnober', 'papier'],
      pantsC: ['indigo', 'tinte', 'schiefer', 'holz', 'waldgruen', 'papier'],
      boots: ['waldgruen', 'ocker', 'holz', 'tinte', 'zinnober', 'indigo'],
    },
  },
  ground: { soil: [TOPF.dunkelholz, TOPF.dunkelholz], path: TOPF.schiefer, lawn: { win: TOPF.schiefer, spr: TOPF.maigruen, sum: TOPF.blattgruen, dry: TOPF.maigruen, aut: TOPF.schiefer, side: TOPF.waldgruen } },
  scene: {
    sky: [TOPF.schnee, TOPF.kohle], hemi: [TOPF.schnee, TOPF.schiefer], sun: TOPF.papier, hill: [TOPF.waldgruen, TOPF.kohle], haze: TOPF.schnee, sakura: [95, 118],
    hills: [
      { d: 'M0 174 Q140 128 290 150 Q450 112 610 142 Q790 98 1000 138 L1000 300 L0 300 Z', fill: TOPF.maigruen, eve: TOPF.kohle, win: TOPF.sand, rain: TOPF.schiefer },
      { d: 'M0 202 Q180 156 370 182 Q570 138 760 170 Q890 148 1000 168 L1000 300 L0 300 Z', fill: TOPF.schiefer, eve: TOPF.kohle, win: TOPF.sand, rain: TOPF.schiefer },
      { d: 'M0 232 Q210 198 440 218 Q680 188 1000 214 L1000 300 L0 300 Z', fill: TOPF.waldgruen, eve: TOPF.tinte, win: TOPF.schiefer, rain: TOPF.schieferblau },
    ],
  },
  props: { barrel: TOPF.schieferblau, scareCoats: [TOPF.kohle, TOPF.schieferblau, TOPF.bronze], scareHats: [TOPF.stroh, TOPF.schieferblau] },
  feste: [
    { d: 1, n: 'Shōgatsu (Neujahr)', bau: ['kadomatsu', 'laternen'], farben: ['zinnober', 'schnee'], t: 'Stilles Neujahr im Schnee. Die Vorräte aus dem Herbst liegen sicher im Haus.', vor: 'もうすぐお正月。', say: 'あけましておめでとう！' },
    { d: 34, n: 'Setsubun', bau: ['sterne'], farben: ['ocker', 'papier'], t: 'Der Tag vor dem Frühlingsanfang: man wirft geröstete Sojabohnen und wünscht sich ein gutes Jahr.', vor: 'もうすぐ節分だね。', say: '福は内！' },
    { d: 105, n: 'Hanami (Kirschblüte)', gross: true, bild: 'block', bau: ['wimpel', 'laternen'], farben: ['kirschbluete', 'schnee', 'zinnober'], kleid: { n: 'Festjacke', an: { over: 'hanten', pattern: 'uni' } }, t: 'Wenn der Schnee endlich schmilzt, blühen die Kirschen (sakura-zensen). Für die Landwirtschaft in Tōhoku zeigt die Blüte: der Boden erwärmt sich, frühe Bestäuber fliegen, und die Frühjahrssaat kann beginnen.', vor: '桜がもうすぐ咲くよ。', say: 'お花見日和だね！', dank: '春のごちそうだね。' },
    { d: 188, n: 'Tanabata', bau: ['tanabata'], farben: ['indigo', 'kirschbluete', 'ocker', 'schnee'], t: 'Das Sternenfest im Juli: bunte Papierstreifen mit Wünschen hängen im Wind.', vor: 'もうすぐ七夕。願い事、書いた？', say: '今夜、天の川が見えるかな。' },
    { d: 227, n: 'Obon', gross: true, bau: ['laternen', 'tafel'], farben: ['zinnober', 'ocker', 'papier'], feuerwerk: true, kleid: { n: 'Festjacke', an: { over: 'hanten', pattern: 'uni' } }, t: 'Mittsommer in Tōhoku: Abends leuchten Laternen am Bach, und man erinnert sich bei gemeinsamem Essen an die Familie.', vor: 'もうすぐお盆。提灯の準備をしよう。', say: 'いい夏の夜だね。', dank: 'みんなで食べるとおいしいね。' },
    { d: 263, n: 'Tsukimi (Mondfest)', bau: ['laternen'], farben: ['ocker', 'papier'], t: 'Die klare Herbstnacht lädt zum Mondschauen mit Taro und Tee ein.', vor: 'もうすぐお月見だね。', say: '月がきれいだね。' }
  ],
  geschichte: {
    n: 'Ein ganzes Jahr im Schnee-Tal', ende: 'Obon', fertig: 'Der Hof kommt gut durch den Winter', warte: 'Die Vorräte sind gefüllt. Zu Obon leuchten die Laternen am Bach.',
    kapitel: [
      { auf: 'Kaum ist der Schnee weg, beginnt die kurze Saison. Säe früh und richte die ersten Beete her.', t: 'Nach dem Schnee', zu: 'Das erste Grün ist da. Du kannst nun in der Gartenausstattung passende Stücke rund um die Veranda aufstellen.', bau: [],
        sagt: [['nachbar', 'やっと春が来たね。'], ['nachbar', '今年の畑、楽しみだね。']] },
      { auf: 'Der Sommer ist kurz und warm. Ernte und trockne, was die Sonne hergibt.', t: 'Lichter am Bach', zu: 'Der Garten füllt sich mit Duft und Leben, während abends die Frösche am Bach singen.', bau: [],
        sagt: [['nachbar', 'カエルの声がいいね。'], ['nachbar', 'お茶、もう一杯どう？']] },
      { auf: 'Der Herbst ist die wichtigste Zeit: einlegen, trocknen, lagern für die langen Schneetage.', t: 'Vorräte vor dem Haus', zu: 'Fässer und Vorräte füllen sich für den Winter im Schnee-Tal.', bau: [],
        sagt: [['nachbar', '冬支度、ばっちりだね。'], ['nachbar', 'この大根、すごく甘いよ。']] },
      { auf: 'Mit vollen Fässern und ruhigem Gewissen darf der erste Schnee fallen.', t: 'Unser Tal im Winter', zu: 'Das Jahr hat sich gerundet. Im Garten wartet ein ruhiger Platz an Kotoji-Laterne, Steinpagode oder Katzenschrein.', bau: [],
        sagt: [['nachbar', 'これで冬も安心だね。'], ['nachbar', 'また来年もよろしくね。']] }
    ]
  },
  jahr: 1980, welt: 'ostasien', robo: {}, // Roboter gab es noch nicht
  monobloc: true,
  hedges: ['kamelie', 'tee', 'azalee', 'tot'],
  well: 'ido',
  werkzeug: 'bambus',
  scheuche: 'noragi',
  frei: { n: 'Tōhoku', was: ['hat:sugegasa', 'over:hanten'] },
  deko: {
    plastikstuhl: { n: 'Klappstuhl', c: TOPF.schieferblau, c2: TOPF.dunkelholz },
    monobloc: { n: 'Monobloc-Stuhl', c: TOPF.schnee, c2: TOPF.sand },
    holzbank: { form: 'flach', n: 'Holzbank (Engawa)', c: TOPF.holz, c2: TOPF.dunkelholz },
    metalltisch: { n: 'Teetisch', c: TOPF.holz, c2: TOPF.dunkelholz },
    dusche: { n: 'Gartenbrause', c: TOPF.schiefer, c2: TOPF.schieferblau },
    regal: { n: 'Zedern-Bambus-Regal', c: TOPF.holz, c2: TOPF.schiefer },
    brunnen: { n: 'Holzbrunnen (Ido)', c: TOPF.dunkelholz, c2: TOPF.dunkelholz },
    kuebel: { n: 'Keramik-Kübel', c: TOPF.holz, c2: TOPF.dunkelholz }
  },
  // Regionale Kleidung: Indigo-Noragi / Monpe mit Sugegasa-Riedhut (docs/regionen/tohoku.txt Abschnitt 11)
  // Woran Lichterketten hängen dürfen (85h-strom.js)
  anker: [{ k: 'dach' }, { k: 'baum', max: 7 }, { k: 'pfosten', max: 7 }],
  chr: {
    hats: ['sugegasa', 'stroh', 'kappe', 'fischer', 'kapuze', 'keiner'],
    regen: { farbe: 'indigo', schnitt: 'anzug', stiefel: 'tinte' }, // zweiteiliger Regenanzug (合羽)
    def: {
      top: 0, topArt: 'hemd', pattern: 'uni',
      pants: 'hose', pantsC: 2,
      boots: 1, bootArt: 'stiefel',
      hat: 'stroh', extra: 'halstuch'
    },
    pool: {
      skin: [0, 1, 2],
      hair: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14],
      hairC: [0, 1, 4],
      top: [0, 1, 2, 3, 4, 5],
      topArt: ['hemd', 'tee', 'jacke', 'pulli'],
      over: ['keins', 'keins', 'hanten', 'arbeit', 'schuerze', 'weste', 'strick'],
      overC: [0, 1, 2, 3, 5],
      pattern: ['uni', 'uni', 'streifen', 'karo'],
      pants: ['hose', 'hose', 'latz', 'shorts'],
      pantsC: [0, 1, 2, 3, 4],
      boots: [0, 1, 2, 3, 5],
      bootArt: ['stiefel', 'gummi', 'sandale'],
      hat: ['stroh', 'kappe', 'fischer', 'sugegasa', 'keiner', 'keiner'],
      extra: ['keins', 'halstuch', 'halstuch', 'guertel'],
      f: ['Hanako', 'Yoshiko', 'Kazuko', 'Fumi', 'Sachiko', 'Keiko', 'Naoko', 'Chie'],
      m: ['Kenji', 'Shigeru', 'Takeshi', 'Isamu', 'Minoru', 'Satoshi'],
      nb: ['Makoto', 'Haru']
    }
  },
  ziel: 'Leg so viel Vorrat an, dass er durch vier Monate Schnee reicht.', // worum es hier geht, ein Satz (Begrüßung, Aufgaben, Weltkarte)
  intro: [
    ['Willkommen in Tōhoku', 'Dein kleiner Hausgarten (Katei Saien) liegt zwischen Bambus und Zedernbergen im Norden der Hauptinsel.'],
    ['Regenzeit im Frühsommer', 'Im Juni und Juli kommt der Tsuyu, dann regnet es viel. Tomaten danken dir ein Regendach, sonst droht die Krautfäule.']
  ],
  // Regionale Pause (A5): Onigiri, getrocknete Kaki (Hoshigaki) und grüner Tee
  gefaess: { beet: 'bambuskorb', baum: 'obstkiste' }, // worin geerntet wird (82g-gefaess.js)
  pause: {
    nur: { 3: 'warm', 5: 'schwelle' }, n: 'Tee-Pause', kopf: 'Tee trinken', ort: ['bank', 'stuhl', 'werkbank', 'schwelle', 'rasenrand'], heiss: ['baum', 'schwelle'], regen: ['werkbank', 'schwelle'], schatten: 25, dauer: [24, 46],
    essen: ['onigiri', 'hoshigaki'], trinken: ['ocha'],
    sprueche: [
      'お茶を飲んでひと休み。',
      'おにぎりがいちばんおいしいね。',
      '干し柿、甘くてほっとする。',
      '風鈴の音、涼しいな。',
      'ちょっと一息つくべ。',
      '縁側でのんびりしよう。'
    ]
  },
  // Tōhoku-Küche (10 Rezepte, inkl. d Daikon, y Edamame, i Shiso, n Negi, g Komatsuna)
  // Haltbar machen (28f-haltbar.js): Trocknen an Schnüren unter dem Verandadach (docs/regionen/tohoku.txt). Mengen und Tage geschätzt.
  haltbar: { ort: 'dach', n: 'Vorrat für den Winter', t: 'Trocknen an Schnüren unter dem Vordach, einlegen im Fass, eingraben im Schnee. Feuchte Luft bremst das Trocknen.', sachen: [
    { id: 'umeboshi', n: 'Umeboshi (梅干し)', t: 'Gesalzene Ume, ein paar Tage an der Luft.', k: 'Um', kg: 0.8, tage: 5, von: 165, bis: 240, c: 'altrosa', form: 'kugel', mahl: 4, say: '梅干し、すっぱいぞ！' },
    { id: 'yukari', n: 'Shiso-Blätter (ゆかり)', t: 'Rote Blätter für Yukari-Streuwürze.', k: 'i', kg: 0.08, tage: 5, von: 170, bis: 280, c: 'indigo', form: 'bund', say: 'しそのいい香り。' },
    { id: 'hoshigaki', n: 'Hoshigaki (干し柿)', t: 'Geschälte Kaki, bis der Zucker weiß ausblüht. Braucht kühle Luft.', k: 'Ka', kg: 1.5, tage: 28, von: 285, bis: 350, kalt: 1, c: 'terrakotta', form: 'kugel', mahl: 7, say: '柿の皮をむいて、軒先へ。' },
    { id: 'kiriboshi', n: 'Kiriboshi-Daikon (切り干し大根)', t: 'Rettich in Streifen, getrocknet im Winterwind.', k: 'd', kg: 0.8, tage: 9, von: 295, bis: 60, kalt: 1, c: 'papier', form: 'streifen', mahl: 6, say: '大根は細く切って、風にまかせる。' },
    { id: 'takuan', n: 'Takuan (たくあん)', t: 'Ganze Rettiche mit Salz und Reiskleie im Fass.', k: 'd', kg: 1.2, tage: 20, von: 280, bis: 365, art: 'gaer', c: 'ocker', form: 'streifen', mahl: 8, say: '大根をぎゅうぎゅう詰めて、重しをのせる。' },
    { id: 'hakusai', n: 'Hakusai-zuke (白菜漬け)', t: 'Chinakohl in Schichten mit Salz und etwas Chili.', k: 'ü', kg: 1, tage: 10, von: 270, bis: 365, art: 'gaer', c: 'papier', form: 'streifen', mahl: 9, say: '白菜を塩でもんで、樽へ。' },
    { id: 'kyuri', n: 'Gurken im Salz (きゅうりの塩漬け)', t: 'Sommergurken mit viel Salz, im Winter gewässert.', k: 'U', kg: 0.8, tage: 12, von: 180, bis: 280, art: 'gaer', c: 'oliv', form: 'streifen', mahl: 4, say: 'きゅうりを塩に漬けておこう。' },
    { id: 'yukidaikon', n: 'Rettich unterm Schnee (雪下大根)', t: 'In Stroh gewickelt und eingegraben. In der Kälte wird er süß.', k: 'd', kg: 1, tage: 14, von: 325, bis: 365, art: 'schnee', c: 'papier', form: 'streifen', mahl: 8, say: '雪の下は、天然の冷蔵庫だ。' },
    { id: 'yukihakusai', n: 'Chinakohl unterm Schnee (雪下白菜)', t: 'Ganze Köpfe unter Stroh und Schnee.', k: 'ü', kg: 1, tage: 14, von: 325, bis: 365, art: 'schnee', c: 'maigruen', form: 'kugel', mahl: 9, say: '白菜も雪の下で甘くなる。' }
  ] },
  // Durch den Schneewinter (28y-vorrat.js): Zweck der Ernte. stufen: [Wintertage mit eigenem Essen, bis wohin das reicht, ein Satz]
  vorrat: {
    n: 'Durch den Schneewinter', t: 'Vier Monate liegt Schnee, im Beet wächst nichts. Was du trocknest, einlegst und im Schnee lagerst, isst das Haus den Winter über.', von: 335, bis: 90,
    stufen: [[21, 'bis zur Wintersonnenwende', 'Zu Tōji steht Eigenes auf dem Tisch.'], [65, 'bis Setsubun', 'Die Bohnen fliegen, die Fässer sind noch nicht leer.'], [93, 'bis zum Puppenfest', 'Hinamatsuri mit eigenem Rettich.'], [121, 'bis zur Schneeschmelze', 'Vom ersten bis zum letzten Schnee aus dem eigenen Garten.']],
    platz: { trocken: ['Zweite Stangenreihe', 'Zwei Schnüre mehr unter dem Vordach.'], gaer: ['Größere Fässer', 'Zwei Fässer mehr an der Wand.'], schnee: ['Größeres Schneelager', 'Zwei Hügel mehr neben der Hütte.'] },
    say: ['冬ごもりの支度だ。', 'これで冬もこわくない。', '軒先がにぎやかになったな。', '漬物は冬のごちそう。']
  },
  recipes: [
    ['imoni', 'Imoni (芋煮)', { P: 0.45, n: 0.25, C: 0.2 }],
    ['hakusai_nabe', 'Chinakohl-Eintopf (白菜鍋)', { ü: 0.8, n: 0.2 }],
    ['yukishita', 'Yukishita-Daikon-Suppe', { d: 0.8, C: 0.25 }],
    ['edamame', 'Salz-Edamame', { y: 0.35 }],
    ['shiso_s', 'Shiso-Sirup (赤紫蘇)', { i: 0.25 }],
    ['komatsuna', 'Komatsuna-Ohitashi', { g: 0.35 }],
    ['negi_miso', 'Gegrillter Negi mit Miso', { n: 0.35 }],
    ['minden', 'Eingelegte Aubergine / Gurke', { U: 0.6, i: 0.05 }],
    ['kabocha', 'Süßer Kürbis (煮物)', { Q: 0.9 }],
    ['misoshiru', 'Bauern-Misosuppe', { d: 0.35, n: 0.15, g: 0.15 }],
    ['daikon_p', 'Daikon-Pickles (たくあん)', { d: 0.6, y: 0.1 }],
    ['kiriboshi_n', 'Geschmorter Kiriboshi-Daikon (煮物)', { 'h:kiriboshi': 1 }],
    ['ume_onigiri', 'Onigiri mit Umeboshi', { 'h:umeboshi': 1 }],
    ['kaki_cha', 'Hoshigaki zum Grüntee', { 'h:hoshigaki': 1 }],
    ['tamagoyaki', 'Tamagoyaki mit Negi (卵焼き)', { 'n:ei': 3, n: 0.1 }],
    ['kinpira', 'Topinambur-Kinpira (菊芋のきんぴら)', { u: 0.5, C: 0.1 }],
    ['cassis_jam', 'Kassis-Konfitüre (カシスジャム)', { j: 0.8 }],
    ['hachimitsu', 'Daikon in Honig (大根はちみつ)', { d: 0.3, 'n:honig': 0.2 }],
    ['dashi_y', 'Yamagata-Dashi (山形のだし)', { U: 0.4, i: 0.05 }],
    ['hittsumi', 'Hittsumi, gezupfte Nudelsuppe (ひっつみ)', { d: 0.3, C: 0.15, n: 0.15 }],
    ['zunda', 'Zunda-Mochi (ずんだ餅)', { y: 0.5 }],
    ['ikaninjin', 'Ika-Ninjin (いかにんじん)', { C: 0.3 }],
    ['yuzu_daikon', 'Yuzu-Daikon (ゆず大根)', { d: 0.4, Yz: 0.1 }],
    ['yukari_onigiri', 'Onigiri mit Yukari', { 'h:yukari': 1 }]
  ],
  // Zum Nachkochen zu Hause, für vier Personen: [Zutaten, Schritte, geprüft an]. Eigene Worte, haushaltsübliche Mengen, nicht die Mengen des Spiels
  kueche: {
    imoni: [['600 g Taro (Satoimo), ersatzweise festkochende Kartoffeln', '200 g Rindfleisch in dünnen Scheiben', '1 Block Konnyaku, etwa 200 g', '2 Stangen Negi oder junger Lauch', '100 g Pilze', '1,2 l Wasser', '5 EL Sojasoße, 3 EL Sake', '1 bis 2 EL Zucker'],
      ['Taro schälen und in mundgerechte Stücke schneiden. Handschuhe tragen, der Saft juckt.', 'Konnyaku in Stücke reißen und zwei Minuten vorkochen.', 'Beides im Wasser weich kochen, etwa 15 Minuten. Roh ist Taro nicht genießbar.', 'Fleisch, Pilze, Sojasoße, Sake und Zucker zugeben, Schaum abschöpfen, zuletzt den Negi fünf Minuten mitkochen.'], 'maff.go.jp'],
    hakusai_nabe: [['1/2 Chinakohl', '400 g Schweinebauch in dünnen Scheiben', '2 Stangen Negi oder junger Lauch', '1 Stück Kombu-Alge, etwa 10 g', '1,2 l Wasser', '4 EL Sojasoße', '4 EL Zitronen- oder Yuzusaft'],
      ['Kombu 30 Minuten im Wasser einweichen, langsam erhitzen und kurz vor dem Kochen herausnehmen.', 'Chinakohl in breite Stücke schneiden, die dicken Teile zuerst zehn Minuten im Sud kochen.', 'Blätter, Negi und das Fleisch einzeln dazulegen und kochen, bis das Fleisch ganz durch ist.', 'Sojasoße mit Saft mischen und alles beim Essen hineintunken.'], 'delishkitchen.tv, allabout.co.jp'],
    yukishita: [['300 g Rettich (Daikon)', '1 Möhre', '120 g Schweinebauch in dünnen Scheiben', '1 Stück frittierter Tofu (Aburaage)', '800 ml Wasser oder Dashi', '3 EL Miso', '1 Frühlingszwiebel'],
      ['Rettich und Möhre in feine Viertelscheiben schneiden.', 'Fleisch in einem Topf ohne Fett anbraten, das Gemüse kurz mitbraten.', 'Wasser und Tofustreifen zugeben, Schaum abschöpfen und 15 Minuten weich kochen.', 'Topf vom Herd nehmen, Miso einrühren und nicht mehr kochen lassen. Mit Frühlingszwiebel bestreuen.'], 'ajinomoto.co.jp'],
    edamame: [['500 g Edamame in der Schote', '1 l Wasser', '40 g Salz'],
      ['Die Enden der Schoten mit der Schere kappen, so zieht das Salz ein.', 'Mit der Hälfte vom Salz kräftig reiben und fünf Minuten liegen lassen.', 'Wasser mit dem restlichen Salz aufkochen und die Schoten mit ihrem Salz etwa vier bis fünf Minuten kochen. Roh sind sie ungenießbar.', 'Abgießen und an der Luft abkühlen lassen, nicht abschrecken.'], 'delishkitchen.tv, tokubai.co.jp'],
    shiso_s: [['300 g rote Shisoblätter', '2 l Wasser', '700 g Zucker', '10 g Zitronensäure oder 100 ml Reisessig'],
      ['Blätter von den Stielen zupfen und mehrmals waschen.', 'Im kochenden Wasser zehn Minuten ziehen lassen, bis sie grün sind, dann abseihen und ausdrücken.', 'Zucker im heißen Sud auflösen und zehn Minuten köcheln.', 'Etwas abkühlen lassen und die Säure einrühren, dabei wird er leuchtend rot. Kalt stellen und mit der vierfachen Menge Wasser trinken.'], 'pref.kyoto.jp, bepal.net'],
    komatsuna: [['300 g Komatsuna, ersatzweise Blattspinat', '200 ml Dashi', '2 EL Sojasoße', '1 EL Mirin', 'Bonitoflocken'],
      ['Komatsuna waschen. Erst die Stiele, dann die Blätter insgesamt zwei Minuten in Salzwasser kochen.', 'In kaltem Wasser abschrecken, ausdrücken und in fingerlange Stücke schneiden.', 'Dashi mit Mirin einmal aufkochen, Sojasoße zugeben und abkühlen lassen.', 'Das Gemüse 15 Minuten darin ziehen lassen und mit Bonitoflocken bestreuen.'], 'macaro-ni.jp, delishkitchen.tv'],
    negi_miso: [['4 Stangen Negi oder junger Lauch', '3 EL Miso', '3 EL Mirin', '1 EL Zucker', '1 EL Sesamöl', '1 TL Sesam'],
      ['Negi in fingerlange Stücke schneiden.', 'In Sesamöl bei mittlerer Hitze rundum braten, bis er braune Stellen hat und weich ist.', 'Miso, Mirin und Zucker glatt rühren, dazugeben und kurz einkochen.', 'Mit Sesam bestreuen. Dazu passt Reis.'], 'delishkitchen.tv, macaro-ni.jp'],
    minden: [['3 kleine Auberginen', '2 Gurken', '5 Shisoblätter', '2 TL Salz', '1 EL Sojasoße', '1 Stück Ingwer'],
      ['Auberginen und Gurken in dünne Scheiben schneiden.', 'Mit dem Salz kneten, 30 Minuten beschwert ziehen lassen und kräftig ausdrücken.', 'Ingwer reiben, Shiso in Streifen schneiden und beides mit der Sojasoße untermischen.', 'Kalt stellen und innerhalb von zwei Tagen essen.'], 'city.kawasaki.jp, delishkitchen.tv'],
    kabocha: [['600 g Kürbis (Kabocha oder Hokkaido)', '220 ml Wasser', '3 EL Sake', '3 EL Mirin', '3 EL Sojasoße', '2 EL Zucker'],
      ['Kürbis entkernen und mit Schale in große Stücke schneiden, die Kanten leicht brechen.', 'Mit der Schale nach unten in einen flachen Topf legen, alles außer der Sojasoße zugeben.', 'Aufkochen, die Sojasoße zugeben und zugedeckt bei kleiner Hitze 12 bis 15 Minuten garen.', 'Im Sud abkühlen lassen, dabei zieht der Geschmack ein. Bitteren Kürbis nie essen.'], 'kadenfan.hitachi.co.jp'],
    misoshiru: [['150 g Rettich (Daikon)', '1/2 Stange Negi', '1 Handvoll Komatsuna oder Spinat', '100 g Tofu', '700 ml Dashi', '2 bis 3 EL Miso'],
      ['Rettich in feine Stifte schneiden und im Dashi weich kochen, etwa acht Minuten.', 'Tofuwürfel, Komatsuna und Negi zugeben und eine Minute ziehen lassen.', 'Topf vom Herd nehmen und das Miso durch ein Sieb einrühren.', 'Nicht mehr kochen lassen, sonst verfliegt der Duft.'], 'pref.gifu.lg.jp, ajinomoto.co.jp'],
    daikon_p: [['500 g Rettich (Daikon)', '15 g Salz', '60 g Zucker', '20 ml Reisessig', '20 ml Wasser', '1 Prise Kurkuma, nur für die Farbe'],
      ['Rettich schälen und in halbfingerdicke Halbmonde schneiden.', 'Mit allen anderen Zutaten in einen Beutel geben, kneten und die Luft herausdrücken.', 'Eine Stunde bei Zimmertemperatur und dann über Nacht im Kühlschrank ziehen lassen.', 'Innerhalb von drei Tagen essen. Echter Takuan aus getrocknetem Rettich gärt dagegen wochenlang in Reiskleie.'], 'city.akita.lg.jp'],
    kiriboshi_n: [['40 g getrockneter Rettich (Kiriboshi)', '1 Möhre', '1 Stück frittierter Tofu (Aburaage)', '400 ml Dashi', '2 EL Sojasoße', '2 EL Mirin', '1 EL Öl'],
      ['Rettich waschen, 20 bis 30 Minuten in Wasser einweichen und ausdrücken.', 'Möhre und Tofu in Streifen schneiden.', 'Alles in Öl kurz anbraten, Dashi, Mirin und Sojasoße zugeben.', 'Bei kleiner Hitze 15 bis 20 Minuten schmoren, bis kaum noch Flüssigkeit da ist. Schmeckt auch kalt.'], 'panasonic.jp, kadenfan.hitachi.co.jp'],
    ume_onigiri: [['300 g japanischer Rundkornreis', '4 Umeboshi', '2 Blätter Nori', 'Salz'],
      ['Reis waschen, nach Packung kochen und zugedeckt zehn Minuten ruhen lassen.', 'Umeboshi entkernen.', 'Hände anfeuchten und mit etwas Salz einreiben, eine Handvoll warmen Reis nehmen und eine Umeboshi in die Mitte drücken.', 'Zu Dreiecken formen, nicht zu fest, und in Nori einschlagen. Am selben Tag essen.'], 'pref.mie.lg.jp, maff.go.jp'],
    kaki_cha: [['4 getrocknete Kaki (Hoshigaki)', '8 Walnusshälften', '2 EL grüner Tee (Sencha)', '800 ml Wasser'],
      ['Kaki längs aufschneiden, Stiel und Kerne entfernen und flach drücken.', 'Walnüsse grob hacken, darauf verteilen, fest aufrollen und in Scheiben schneiden.', 'Wasser aufkochen und auf etwa 75 Grad abkühlen lassen.', 'Tee damit übergießen, eine Minute ziehen lassen und zu den Scheiben trinken.'], 'maff.go.jp, allabout.co.jp'],
    tamagoyaki: [['6 Eier', '6 EL Dashi', '1 Stange Negi oder 2 Frühlingszwiebeln', '1 EL Zucker', '1 EL Sojasoße', 'Öl zum Braten'],
      ['Eier mit Dashi, Zucker und Sojasoße verrühren, ohne sie schaumig zu schlagen. Negi fein schneiden und unterrühren.', 'Eine Pfanne dünn ölen und ein Drittel der Masse einfließen lassen.', 'Sobald sie fast gestockt ist, aufrollen und an den Rand schieben. Neu ölen, wieder Ei eingießen, unter die Rolle laufen lassen und weiterrollen.', 'Zwei Minuten ruhen lassen und in dicke Scheiben schneiden.'], 'delishkitchen.tv, gender.go.jp'],
    kinpira: [['400 g Topinambur', '1 Möhre', '1 EL Sesamöl', '2 EL Sojasoße', '2 EL Mirin', '2 EL Sake', 'etwas Chili, 2 TL Sesam'],
      ['Topinambur gründlich bürsten, die Schale kann dranbleiben. Mit der Möhre in feine Stifte schneiden.', 'Beides in Sesamöl mit Chili drei Minuten kräftig braten.', 'Sake, Mirin und Sojasoße zugeben und unter Rühren einkochen, bis alles glänzt.', 'Mit Sesam bestreuen. Beim ersten Mal wenig davon essen, Topinambur bläht.'], 'delishkitchen.tv'],
    cassis_jam: [['1 kg schwarze Johannisbeeren', '400 ml Wasser', '750 g Zucker', '1 EL Zitronensaft'],
      ['Beeren von den Stielen streifen und im Wasser zehn Minuten weich kochen. Zucker erst danach, sonst bleiben die Schalen hart.', 'Zucker und Zitronensaft einrühren und unter Rühren sprudelnd kochen.', 'Einen Tropfen auf einen kalten Teller geben. Legt er sich beim Schieben in Falten, ist sie fertig, bei etwa 105 Grad.', 'Heiß in ausgekochte Gläser füllen und sofort verschließen. Nach dem Öffnen kalt stellen.'], 'sbs.com.au, recipesmadeeasy.co.uk'],
    hachimitsu: [['300 g Rettich (Daikon)', '200 g Honig', '1 ausgekochtes Glas'],
      ['Rettich schälen und in Würfel von einem Zentimeter schneiden.', 'Ins Glas geben und mit Honig bedecken.', 'Mindestens drei Stunden im Kühlschrank ziehen lassen, dann die Würfel herausnehmen.', 'Einen Löffel vom Sirup pur oder in warmem Wasser nehmen, innerhalb einer Woche. Nicht für Kinder unter einem Jahr: Im Honig können Keime für Säuglingsbotulismus sein.'], 'city.ebetsu.hokkaido.jp, macaro-ni.jp'],
    dashi_y: [['1 Aubergine', '2 Gurken', '2 Myoga oder 1 Frühlingszwiebel', '10 Shisoblätter', '1 Stück Ingwer', '3 EL Sojasoße', '1 Handvoll Bonitoflocken', '1/2 TL Salz'],
      ['Aubergine in sehr kleine Würfel schneiden, salzen, zehn Minuten stehen lassen und ausdrücken.', 'Gurken, Myoga, Shiso und Ingwer ebenso fein hacken.', 'Alles mit Sojasoße und Bonitoflocken mischen und eine Stunde kalt stellen.', 'Über heißen Reis oder kalten Tofu geben. Hält im Kühlschrank zwei Tage.'], 'maff.go.jp'],
    hittsumi: [['300 g Mehl', '150 ml Wasser, 1 Prise Salz', '200 g Rettich (Daikon)', '1 Möhre', '1 Stange Negi', '200 g Hähnchenfleisch', '4 Shiitake', '1,2 l Dashi', '4 EL Sojasoße, 2 EL Mirin'],
      ['Mehl, Wasser und Salz glatt kneten und zugedeckt mindestens zwei Stunden ruhen lassen.', 'Gemüse, Pilze und Fleisch klein schneiden und im Dashi 15 Minuten kochen. Mit Sojasoße und Mirin würzen.', 'Mit nassen Händen Stücke vom Teig dünn auseinanderziehen, abreißen und in die kochende Suppe werfen.', 'Fünf Minuten kochen, bis sie oben schwimmen, dann den Negi zugeben.'], 'pref.iwate.jp, maff.go.jp'],
    zunda: [['300 g Edamame in der Schote', '3 EL Zucker', '1 Prise Salz', '150 g Klebreismehl (Shiratamako)', '130 ml Wasser'],
      ['Edamame acht Minuten weich kochen, aus den Schoten drücken und die dünne Haut abziehen.', 'Im Mörser oder Mixer grob zerdrücken und mit Zucker und Salz mischen.', 'Klebreismehl nach und nach mit dem Wasser zu einem Teig kneten, der so weich ist wie ein Ohrläppchen, und kleine flache Kugeln formen.', 'In kochendem Wasser garen, bis sie schwimmen, noch eine Minute warten, kalt abschrecken und mit dem Mus bedecken. Kleine Bissen gut kauen, Mochi klebt im Hals.'], 'maff.go.jp, delishkitchen.tv'],
    ikaninjin: [['2 Möhren', '1 getrockneter Tintenfisch (Surume), etwa 50 g', '4 EL Sojasoße', '4 EL Sake', '4 EL Mirin'],
      ['Tintenfisch kurz abwischen und mit der Schere in feine Streifen schneiden.', 'Möhren in gleich feine Stifte schneiden.', 'Sojasoße, Sake und Mirin einmal aufkochen und abkühlen lassen.', 'Alles mischen und mindestens sechs Stunden, besser über Nacht, im Kühlschrank ziehen lassen.'], 'macaro-ni.jp, panasonic.jp'],
    yuzu_daikon: [['400 g Rettich (Daikon)', '1 Yuzu, ersatzweise 1 unbehandelte Zitrone', '1 TL Salz', '2 EL Reisessig', '1 EL Zucker'],
      ['Rettich in Stifte schneiden, salzen, 20 Minuten stehen lassen und ausdrücken.', 'Schale der Yuzu dünn abschälen und in feinste Streifen schneiden, den Saft auspressen.', 'Beides mit Essig und Zucker verrühren und untermischen.', 'Mindestens 30 Minuten kalt stellen. Hält zwei bis drei Tage.'], 'city.soja.okayama.jp'],
    yukari_onigiri: [['300 g japanischer Rundkornreis', '1 bis 2 EL Yukari (getrockneter roter Shiso mit Salz)', '1 EL Sesam', 'etwas Wasser für die Hände'],
      ['Reis waschen, nach Packung kochen und zehn Minuten ruhen lassen.', 'Yukari und Sesam locker unter den warmen Reis heben, erst wenig nehmen, es ist salzig.', 'Mit nassen Händen zu Dreiecken formen.', 'Am selben Tag essen und bis dahin kühl halten.'], 'pref.mie.lg.jp, delishkitchen.tv']
  },
  bloomMsg: {
    d: '大根の葉が元気いっぱい！',
    y: '枝豆の花が咲いたよ。',
    i: '紫蘇のいい香り！',
    n: '長ねぎがぐんぐん伸びてる。',
    g: '小松菜が食べごろだね。',
    ü: '白菜がしっかり巻いてきた。',
    T: 'トマトの花が咲いたよ。',
    Q: 'かぼちゃの黄色い花！',
    R: 'いちごの白い花だ。'
  },
  // Regionale Ziele (behält HATGOAL-IDs korbT, folge, fleiss)
  goals: [
    ['winter1', 'Selbst eingelegt', 'Ein Wintertag mit Essen vom eigenen Vorrat'],
    ['winter60', 'Gut durch den Januar', '60 Wintertage mit eigenem Essen in einem Winter'],
    ['winter4', 'Bis zur Schneeschmelze', 'Den ganzen Winter vom eigenen Vorrat gegessen'],
    ['plan', 'Erste Beete', 'Ein Beet in Tōhoku neu belegt'],
    ['folge', 'Nachkultur', 'Eine Folgekultur nach der Ernte angehängt'],
    ['ernte1', 'Erntereif', 'Das erste Gemüse ist reif'],
    ['korbT', 'Tomaten-Korb', 'Tomaten selbst geerntet'],
    ['tomate', 'Rot und reif', 'Die erste Tomate ist reif'],
    ['kg10', 'Zehn Kilo', '10 kg in einer Saison'],
    ['tonne', 'Regenfass-Pflege', 'Das Beet mit Regenwasser versorgt'],
    ['tonne2', 'Zweites Fass', 'Ein zweites Regenfass aufgestellt'],
    ['bienen', 'Bergdorf-Blüte', 'Sechs Felder blühen gleichzeitig'],
    ['igel0', 'Kröten-Ecke', 'Laubhaufen für Kröten angelegt'],
    ['katze', 'Dorfschmuser', 'Eine Nachbarskatze gestreichelt'],
    ['fleiss', 'Fleißig', 'Vierzig Arbeiten im Garten erledigt'],
    ['rezept1', 'Tōhoku-Küche', 'Genug für ein regionales Rezept geerntet'],
    ['rezepte', 'Little Forest', 'Fünf Tōhoku-Rezepte freigeschaltet'],
    ['baum', 'Hausbaum', 'Einen Kaki-, Yuzu- oder Umebaum gepflanzt'],
    ['obst1', 'Herbstsegen', 'Die ersten Kakis, Yuzus oder Ume sind reif'],
    ['vogel5', 'Bergvögel', 'Fünf Tōhoku-Vogelarten gesehen'],
    ['vogel12', 'Vogelkundler', 'Zwölf Vogelarten in einem Jahr gesehen'],
    ['samen', 'Saatgut-Kiste', 'Samen von acht Kulturen gesammelt'],
    ['jahr2', 'Zweites Jahr', 'Ein ganzes Tōhoku-Jahr abgeschlossen']
  ],
  chapters: [
    ['Frühling', ['plan', 'ernte1', 'katze', 'baum', 'bienen']],
    ['Sommer', ['korbT', 'tomate', 'tonne', 'rezept1', 'fleiss']],
    ['Herbst', ['folge', 'igel0', 'rezepte', 'obst1', 'kg10']],
    ['Winter', ['winter1', 'winter60', 'winter4', 'tonne2', 'vogel5', 'vogel12', 'samen', 'jahr2']]
  ],
  // Zikaden und Frösche im Sommer, ein Windspiel
  amb: [{ k: 'zikade', von: 180, bis: 250, p: 2 }, { k: 'frosch', von: 130, bis: 230, p: 1 }, { k: 'windspiel', von: 160, bis: 260, p: 1 }, { k: 'grille', von: 210, bis: 300, p: 1 }],
  // Regionale Musik: japanische Yo-Pentatonik, Quarten-/Quintenflächen, Koto-Zupf und Furin-Glocken
  music: { // Volkslied (Min'yō): fünf Töne ohne Halbtonschritte, Shamisen und Shakuhachi über einem liegenden Grundton
    voice: 'koto', takt: 8,
    scale: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9],
    progs: [[0, 0, 0, 0]],
    rootOff: -2, bpmScale: 1.1, densScale: 0.78,
    weisen: [
      { n: 'Feldlied', ak: [0, 0, 0, 0], m: '7 . . 8 9 . 8 . | 7 . 5 . 4 . . . | 5 . 7 . 8 . 7 5 | 4 . . . . . . . | 2 . 4 . 5 . 7 . | 5 4 2 . 1 . . . | 2 . 4 . 2 1 0 . | 0 . . . . . . .' },
      { n: 'Shamisen', ak: [0, 0, 0, 0], m: '0 0 2 0 4 . 4 2 | 4 4 5 4 7 . . . | 9 . 8 7 8 . 7 5 | 7 . . . 4 . . . | 7 7 5 7 4 . 4 2 | 4 2 1 . 2 . . . | 1 2 4 2 1 . 0 . | 0 . . . . . . .' },
      { n: 'Shakuhachi', ak: [0, 0, 0, 0], m: '9 . . . . . 8 . | 9 . . . 7 . . . | 8 . . 7 5 . . . | 4 . . . . . . . | 5 . . . 7 . . . | 8 . 9 . 8 . 7 . | 5 . . . 4 . . . | 7 . . . . . . .' }
    ]
  },
  // Regionale Vogelstimmen (CALLK): Uguisu (Japanischer Seidensänger im Frühling/Frühsommer) & Mejiro
  birdCalls: [
    { k: 'mejiro', p: 2 }, { k: 'chirp', p: 1.2 }, { k: 'scricciolo', p: 1 },
    { k: 'trill', p: 0.8 }, { k: 'uguisu', von: 65, bis: 210, p: 1.3 },
    { k: 'kuckuck', von: 'kuckuckVon', bis: 'kuckuckBis', p: 0.5 }
  ],
  // Vollständige japanische Sprechblasen (E7 / E9 — alle 76 SAYS-Schlüssel, mit Iwate-ben-Akzenten)
  say: {
    // Nutztiere
    nt_weide: ['ほら、新しい草だよ。', 'さあ、小屋ごとお引っ越し。'],
    nt_schur: ['じっとしてて、すぐ軽くなるよ。', 'ふわふわの毛だ！'],
    nt_wolle: ['あったかいね。', '自分の羊の毛だよ！'],
    nt_kaese: ['おいしくなりそう。', '混ぜて、水を切って、塩をして。'],
    nt_lock: ['こっちへおいで、いたずらっ子！', '畑から出て、ごはんだよ。'],
    nt_raupe: ['ようこそ、お蚕さま。', 'こんなに小さいのに、よく食べるね。'],
    nt_laub: ['乾いた葉っぱ、これで何日かもつよ。'],
    nt_kokon: ['一本の糸が、一キロ近くもあるんだって。', 'きれいに光ってる！'],
    nt_seide: ['自分で育てた絹だ！', '軽くて、なめらか。'],
    nt_flug: ['さあ、飛んでおいで！', '高く、高く！'],
    nt_fuehr: ['みんな、一列でついておいで！', 'さあ、なめくじ探しだよ。'],
    nt_raum: ['箱を継ぎ足したよ。', 'これで広くなったね。'],
    nt_honig: ['ああ、いい香り。', 'まるで金色だ。', 'ひとさじ味見しよう。'],
    nt_milben: ['みんなのためだよ。', 'これで冬も安心。'],
    nt_futter: ['冬の蓄えに砂糖水をどうぞ。', 'たくさんお飲み。'],
    nt_schwarm: ['つかまえた！', '落ち着いて、新しい家をあげるよ。'],
    nt_schwarm_weg: ['おーい、どこへ行くの？', '待って、待って！'],
    nt_bau: ['ここに小屋を建てよう。', 'まず柱、それから屋根。', 'いい住まいになりそうだ。'],
    nt_da: ['うちの畑へようこそ！', 'どう、気に入った？', 'やっと来てくれたね。'],
    nt_runde: ['よし、みんなお腹いっぱい。', '新しい水と、ごはんだよ。', 'たくさんお食べ。'],
    nt_ei: ['わあ、まだ温かい。', '今日もたくさん産んだね。', 'ありがとう、いただきます。'],
    nt_streicheln: ['{x}、元気？', '{x}、いい子だね。', 'よしよし、{x}。'],
    nt_frei: ['さあ、ナメクジを探しておいで。', '行っておいで。菜っ葉はだめだよ。'],
    nt_rein: ['さあ、みんなお入り。', '今日のお散歩はおしまい。'],
    nt_putz: ['ここは好きなだけ掘っていいよ。', 'きれいにしておくれ。'],
    nt_husch: ['しっしっ、畑から出て！', 'こら、それは野菜だよ！'],
    nt_fuchs: ['しまった、戸が開いていた。', 'みんな無事？よかった。'],
    nt_zaun: ['これでもう掘られない。', '囲いができた。'],
    cover: ['落ち葉のお布団、あったかそう。', '冬の間、土を守ってね。', 'おやすみ、畑さん。'],
    empty: ['凍る前に水を抜いておこう。', 'これで割れずに春を待てる。', 'また春にお願いね。'],
    mend: ['ひびを直したよ。これで安心！', 'もう水は漏れないね。', 'よし、ちゃんと直った。'],
    poop: ['こら、畑はトイレじゃないよ！', '手袋をして片付けよう。', 'コンポストには入れないよ。'],
    net: ['ネットを張って鳥さんガード。', 'いちごは私たちのお楽しみ。', '絡まらないようにピンと張ろう。'],
    twigs: ['いい隠れ家ができたね。', '虫もカエルも喜ぶかな。', '庭のすみっこ、大切にしよう。'],
    nest: ['シジュウカラさん、入るかな？', 'いい巣箱ができた。', '春が楽しみだなぁ。'],
    water: ['たっぷり飲んでね。', '水やり完了！', '根っこまで届け〜。'],
    spray: ['木酢液でやさしく守ろう。', '葉っぱの裏まで丁寧に。', '元気に育つんだよ。'],
    comp: ['いい土になりそう！', '黒い宝石だね。', '栄養たっぷり、よろしくね。'],
    leaf: ['傷んだ葉は取っておこう。', '風通しをよくしようね。', 'すっきりした！'],
    braun: ['稲わらを混ぜておこう。', '落ち葉がいい仕事をするんだ。', 'これで匂いもおさまるね。'],
    kwasser: ['ちょっと乾きすぎだね。', '握ってしっとりがちょうどいい。', 'お水をどうぞ。'],
    weed: ['根っこから抜かないとね。', 'スギナは手ごわいなあ。', 'これで苗に日が当たるね。'],
    slug: ['朝のうちに捕まえよう。', 'ナメクジ発見！', '梅雨は油断できないね。'],
    tie: ['支柱にそっと結んでおこう。', 'これで台風でも大丈夫。', 'まっすぐ伸びるんだよ。'],
    fleece: ['霜よけをかけておこう。', '今夜はしばれるからね。', 'あったかくしてね。'],
    turn: ['よいしょ、切り返し！', '空気を入れて発酵させよう。', 'ほっかほかの湯気だ。'],
    roof: ['よし、雨が入りすぎないね。', 'トマトの雨よけ、完了。', '梅雨明けまで我慢だよ。'],
    cut: ['すっきり剪定できた。', '日当たりがよくなったね。', 'いい形に整った。'],
    plant: ['種まき完了！', '元気に芽を出してね。', '大きくなるんだよ。'],
    clear: ['ありがとう、おいしかったよ。', 'きれいにして次に備えよう。', 'お疲れさま、畑。'],
    pile: ['落ち葉の山、完成！', '冬越しのお宿だよ。', 'ここでゆっくり休んでね。'],
    done: ['よし、今日の分はおしまい！', 'いい汗かいた〜。', '見事だごど！'],
    pre: ['窓辺で大切に育てよう。', '早く芽が出ないかな。', '春の準備、はじめよう。'],
    Tcut: ['光が奥まで届くように。', '風通しよく整えよう。', 'すっきりしたね、木さん。'],
    Tthin: ['実を少し間引いてあげよう。', 'これで甘くて大きくなるよ。', 'ごめんね、でも大事な仕事。'],
    TwaterT: ['木の根元にたっぷりお水。', '暑い日は喉が渇くよね。', 'ゆっくり染み込んでね。'],
    Tdisc: ['株元をきれいにしておこう。', '草を取って風通しよく。', '根元もすっきり。'],
    Tstuetz: ['台風の前に枝を支えておこう。', '支柱、よし！'],
    Tsturmobst: ['落ちた実、まだ食べられるよ。', '台風のあとは拾いもの。'],
    TnetT: ['ネット、よし！', 'サルにもヒヨドリにも譲れないもん。', '大切に守ろうね。'],
    TmulchT: ['わらでマルチしよう。', '乾燥からも寒さからも守るよ。', '土もふかふかになるね。'],
    TfleeceT: ['冷える夜は布を巻いておこう。', 'つぼみを守らなくちゃ。', '霜に気をつけてね。'],
    Tband: ['段ボールの帯を巻こう。', 'これで虫対策はばっちり。', 'ひと手間が大事だね。'],
    Tleim: ['のりの輪をつけておこう。', 'アリの通り道をガード。', 'これで安心かな。'],
    Tfall: ['落ちた実も片付けよう。', '病気のもとを残さないよ。', 'きれいになったね。'],
    Trake: ['落ち葉をさっと掃き集めよう。', 'カサカサ、いい音だね。', '次の季節への準備。'],
    Tmumien: ['古い実も取ってしまおう。', 'これで来年も元気になるよ。', '丁寧に、丁寧に。'],
    Tmonilia: ['傷んだ枝は早めに切ろう。', '広がらないうちにね。', 'お大事に、木さん。'],
    Tgraft: ['うまくつながりますように！', '楽しみだなぁ。', 'そっと巻いておこう。'],
    Treiser: ['いい穂木が取れた！', '春に接ぎ木しようね。', '大事に保管しておこう。'],
    tool_leiter: ['はしごを出してこよう。'],
    tool_spaten: ['スコップを持ってくるね。'],
    tool_gabel: ['フォークを取ってくるよ。'],
    tool_rechen: ['くま手を持ってこよう。'],
    tool_vlies: ['不織布を持ってくるね。'],
    tool_kasten: ['巣箱の準備をしよう。'],
    tool_schlauch: ['ホースを引いてこよう。'],
    tool_kanne: ['じょうろに水をくもう。'],
    tool_schirm: ['傘を持っていこう。'],
    tool_maeher: ['草刈り機を出そうかな。'],
    pick: ['うわぁ、見事だごど！', 'とれたてが一番おいしい！', '今日の夕飯が楽しみ。'],
    pet_own: ['{x}、いい子だね〜。', '{x}、よく寝た？', '{x}、ゴロゴロ言ってるね。'],
    pet_dog: ['{x}、えらいね！', '{x}、おいで、よしよし。', '{x}、どこがかゆいの？'],
    build_go: ['縁側づくりの続きをやろう。', '一歩ずつ進めよう。', 'トンカチと釘、よし始めよう。'],
    build_wait: ['この天気じゃ待とうかな。', '今日は作業お休み。', '天気が良くなったら続けよう。'],
    vorh: ['いいこと思いついた。', 'ここ、もっと良くなるよ。', 'ここから始めようかな。'],
    rute: ['古い枝を切って、風を通そう。', 'ちょきん。来年は若い枝が実をつけるよ。', 'これで株がすっきりしたね。'],
    gh_waerme: ['こっちをもう少しあたたかく。', 'お湯にも限りがあるからね。', 'ぽかぽかになるよ。'],
    gh_licht: ['小さい子たちに、もっと光を。', '夜のお祭りみたいだ。', '外は暗いけど、ここは夏。'],
    gh_hummel: ['いらっしゃい、まるはなばちさん。', 'そっと開けてっと。', 'また羽音がするね。'],
    gh_pinsel: ['ひと花ずつ、ハチのまねっこ。', '筆でそっと、ね。', 'くすぐったいかな。'],
    gh_naehr: ['おかわり、どうぞ。', '新しい養液だよ。', 'ポンプがまた元気になった。'],
    gh_arm: ['手伝ってくれるの？', '働き者だなあ。', 'この子にまかせよう。'],
    gh_aus: ['あれ、停電だ。', 'ろうそくをつけよう。', 'お湯は止まらないから大丈夫。'],
    robo_neu: ['畑へようこそ。', 'さあ、行っておいで。', 'まだふらふらだけど、動いた。'],
    robo_hallo: ['えらいね。', '充電はできた？', 'ほんとに働き者だなあ。'],
    gh_topf: ['はあ、極楽、極楽。', 'もうちょっと入っていよう。', '鼻だけ冷たいや。'],
    schutt: ['また一台ぶん片づいた。', 'このレンガ、まだ使える。', '下から土が出てきた。'],
    schutt_weg: ['これで全部片づいた。', 'ずいぶん広くなったなあ。'],
    hydrant: ['水、出ろ！', '樽がまたいっぱいになった。', 'この鍵は宝物だね。'],
    hyd_kuehl: ['うわあ、冷たい！', '暑い日はこれが一番。', 'みんなおいで！'],
    schoepf: ['いい黒い泥だ！', '底の泥がいちばんいい。', '一袋ずつ、ゆっくりと。'],
    schoepf_da: ['これでしばらくもつな。', '重いけど、やったかいがある。', '水も澄んできた。'],
    dampf: ['ああ、あったかい！', '外は寒い、中は湯気。', '生き返るなあ。'],
    markt_los: ['さあ、市場へ！', '舟が重いのはいいことだ。', '夕方には戻るよ！'],
    markt_da: ['いい取引だった。', '全部なくなった。話もはずんだよ。', 'ほら、もらってきたよ。'],
    axolotl: ['しっ、あそこにいる！', 'いつも笑っているみたい。', '見るだけだよ。'],
    nb_gruss: ['こんにちは。どうぞ中へ。', 'よい一日を。', 'ゆっくり見ていってね。'],
    nb_dank: ['どうぞ、とれたてだよ。', '召し上がれ。', 'また来てね。'],
    bombe: ['飛んでけ、種だんご！', '夏にはここに花が咲くよ。', 'この空き地を花でいっぱいに。'],
    form_bau: ['まずは大きいものから。', '一段ずつ、ていねいに。', 'ちょっと特別な畑になるよ。'],
    jauche: ['うわっ、くさい。でも野菜は大よろこび。', '鼻をつまんで、えいっ。', '十倍にうすめないと、強すぎるんだ。'],
    wald_pflanz: ['大きくなるのが楽しみだなあ。', 'ゆっくり育ってね。', '木を植えるのは、気長な仕事だ。'],
    huelle_bau: ['あったかい場所になるよ。', 'まず寸法を測ってっと。', 'これで早く種がまけるね。'],
    hauf: ['空気を入れかえよう。', 'ふう、中は暑いね。', '開けないと蒸れちゃう。'],
    hzu: ['閉めておこう、暖かさが逃げないように。', 'また冷えてきたね。', 'これで中はぽかぽか。'],
    vorh_frage: ['ひとつ提案していい？', 'これ、どう思う？', 'ここに何か作れそうだよ。'],
    build_weiter: ['続きをやろう。', 'あと少しだね。', 'だんだん形になってきた。'],
    build_done: ['できた！いい感じだね。', 'よし、完成。', 'しっかり建ったね。'],
    pet: ['よしよし、いい子だね。', 'もふもふで温かい〜。', 'また遊びにおいでね。'],
    th_gen: ['畑にいると落ち着くね。', '今日もいい一日になりそう。', 'ゆっくりいこうべ。'],
    th_rain: ['今日も雨かぁ。', '恵みの雨だね。', '梅雨明けまだかな。'],
    th_hot: ['暑くて溶けそう。', '木陰で休もうかな。', '水分補給、忘れずにね。'],
    th_cold: ['今日はしばれるね。', '手がしゃっこい！', 'んだんだ、寒いべ。'],
    th_spr: ['春が来たみたい！', '梅の香りがするよ。', 'あべ、種まきするべ！'],
    th_sum: ['セミが鳴いてるね。', '夏真っ盛りだぁ。', '風鈴がいい音。'],
    th_aut: ['紅葉がきれいになってきた。', 'そろそろ干し柿の季節。', '芋煮が恋しいな。'],
    th_win: ['雪が静かに降ってるね。', '雪の下で野菜が甘くなるよ。', '温かいお茶が飲みたいな。'],
    th_cat: ['あ、猫さんこんにちは。', '日なたぼっこ気持ちよさそう。', 'そーっと見ていよう。'],
    th_bee: ['ハチさん、お仕事ごくろうさま。', 'いい花がいっぱいだね。', 'ぷんぷん、にぎやかだ。'],
    th_bird: ['あ、ウグイスかな？', 'いい声で鳴いてるね。', '今日も鳥さんが来たよ。'],
    th_mor: ['おはよう、畑さん！', '朝の空気、気持ちいい〜。', '露がきらきら光ってる。'],
    th_eve: ['夕焼けきれい！', '明日は晴れるかな。', 'そろそろお家に帰ろう。'],
    th_tall: ['わぁ、ずいぶん伸びたね！', '毎日成長してるなぁ。', 'もうすぐ収穫できそう。'],
    th_wet: ['ちょっと濡れちゃった。', '雨上がりは気持ちいいね。', '長靴をはいてよかった。'],
    th_phone: ['おっと、ちょっと連絡確認。', '記録をつけておこう。', '天気予報も見ておこうね。'],
    th_mowed: ['さっぱりきれいになった！', 'いい草の匂いだぁ。', '歩きやすくなったね。'],
    rast_ende: ['よし、続きをやるべ！', 'お茶、おいしかった。', '元気が出たよ！'],
    feed: ['鳥さん、ごはんの時間だよ。', '冬は大変だよね。', 'たくさん食べてね。'],
    scare: ['案山子さん、見張りよろしくね！', 'なかなかいい感じ。', '帽子がよく似合うね。'],
    deko: ['わぁ、素敵になった！', 'ぐっと居心地がよくなったね。', 'ここで飲むお茶は最高かも。'],
    pond: ['水辺があると涼しいね。', 'カエルさんも来るかな？', '空が映ってきれい。'],
    rinse: ['土をさっと洗い流そう。', 'ぴかぴかになった！', '手もさっぱり。'],
    boar_schaden: ['わっ、サルが来てる！', 'こら、それはうちのだよ！'],
    boar_weg: ['サルが来たけど、帰っていったね。', 'ここには入れないよ。'],
    boar_zaun: ['これでサルも入れないね。', '電気柵、よし！'],
    dig_corner: ['よし、ここで好きなだけ掘っていいよ！', '楽しそうだなぁ。', '畑の方はダメだよ〜。'],
    bath: ['鳥さんの水浴び場、完成！', 'みんな喜んでくれるかな。', 'お水をきれいにしておこう。'],
    bath_move: ['ここならもっと落ち着けるかな。', 'いい場所が見つかった。', '木陰で涼しいね。'],
    th_watch: ['風が気持ちいいな。', 'ゆっくり眺めていよう。', '静かな時間だね。'],
    jacke_an: ['カッパを着ていこう。', 'フードをかぶって、よし！', '雨具があれば平気だね。'],
    schneemann: ['雪だるまを作ろう！', 'まずは大きな玉をころころ。', 'この雪なら、いい雪だるまができるぞ。'],
    schneemann_da: ['よし、できた！', '畑の見張り、頼んだよ。'],
    schneeball: ['こら、あっちへお行き！', 'おどかしただけだよ。'],
    dusche: ['あー、気持ちいい！', 'ひゃっ、冷たい！'],
    baden: ['川の水は冷たくて最高だなぁ。', '夏はこれに限るね。'],
    abkuehl: ['冷たい水で顔をひと洗い。', 'ふう、生き返る。'],
    jacke_kalt: ['さむっ、上着を取ってこよう。', '今日は冷えるなぁ。', 'あったかい上着にしよう。'],
    jacke_aus: ['上着は納戸にしまおう。', 'あぁ、暖かくなってきた。', '晴れて気持ちいい！'],
    rast_durst: ['あっ、水をあげなきゃ！', 'お水が待ってる、行ってくるね。'],
    follow_next: ['次は{x}を植えよう。'],
    free_spot: ['ここはまだ空いているよ。'],
    comp_empty: ['堆肥が空っぽだ。秋にまたできるよ。'],
    no_free_bed: ['今は空いた場所がないなぁ。'],
    poop_clean: ['うっ、片付けなきゃ。堆肥には入れないでね。'],
    hedge_plant: ['鳥さんたちのための生垣だね。'],
    hedge_cut: ['きれいにそろった！'],
    craft_scare: ['竹を組んで、古い服を着せよう。'],
    craft_nest: ['シジュウカラにぴったりの大きさだね。'],
    fish_feed: ['ごはんは少しだけでいいよ。']
  },
  nbPause: 27,
  haendler: { n: 'Der Händler mit dem kleinen Laster', bild: 'laster', t: 'Mit seinem Kleinlaster (軽トラ, kei-tora) fährt er über die Feldwege von Dorf zu Dorf. Hinten liegt, was er unterwegs eingetauscht hat, und frisches Gemüse nimmt er immer gern.', say: ['こんにちは。何か取り替えませんか？', 'どうぞ、荷台を見ていってください。', 'いい種が入っていますよ。'], chr: { skin: 1, hair: 0, hairC: 4, topArt: 'hemd', top: 1, pants: 'hose', pantsC: 2, hat: 'kappe' } },
  zug: { n: 'Singschwäne (白鳥)', t: 'Sie überwintern auf den Flüssen und Teichen von Tōhoku und fliegen im Frühling zurück in den Norden.', w: [[66, 84, 1], [288, 308]], farben: ['papier', 'papier', 'papier'], hals: 15, g: 0.95 },
  nachbarn: [
    { id: 'sato', n: 'Sato-san (佐藤さん)', wer: 'Älterer Nachbar vom Ende des Wegs, teilt gern Saatgut', ab: 2, mag: ['d', 'n', 'g'], t: 'Sato-san legt viel Wert auf gepflegten Boden und kommt nur gelegentlich für ein kurzes Gespräch am Zaun vorbei.',
      dank: [{ art: 'samen', k: 'd' }, { art: 'samen', k: 'i' }, { art: 'samen', k: 'g' }],
      say: { gruss: ['こんにちは。いい畑になりましたね。', '今日は気持ちのいい風ですね。', '土がとてもいい色をしています。'], wunsch: ['もし余っていたら、大根かねぎを少し分けてもらえますか？', '小松菜が少しあると味噌汁にうれしいです。'], danke: ['ありがとうございます！今夜の夕飯が楽しみです。', '今度、うちの種をおすそ分けしますね。'] },
      chr: { skin: 1, hair: 0, hairC: 4, glasses: 'rund', topArt: 'hemd', top: 3, pants: 'hose', pantsC: 1 } },
    { id: 'yui', n: 'Yui (結衣)', wer: 'Nachbarin vom Bach, liebt Edamame und Erdbeeren', ab: 3, mag: ['y', 'U', 'R'], t: 'Yui geht abends gern am Bach entlang und freut sich über ein paar frische Schoten oder Beeren aus dem Dorf.',
      dank: [{ art: 'samen', k: 'y' }, { art: 'samen', k: 'Q' }, { art: 'samen', k: 'M' }],
      say: { gruss: ['こんにちは！いつもきれいに育てていますね。', '川の方から涼しい風がきますね。', 'また見に寄ってもいいですか？'], wunsch: ['枝豆かきゅうりが採れたら、少し分けてほしいです。', '甘いいちごがあったらうれしいな。'], danke: ['わあ、ありがとう！とても新鮮ですね。', 'お礼に花の種を置いておきますね。'] },
      chr: { skin: 1, hair: 8, hairC: 0, topArt: 'tee', top: 2, pants: 'rock', pantsC: 0 } },
    { id: 'fumiko', n: 'Fumiko-san (文子さん)', wer: 'Betreibt einen kleinen Teeladen an der Kreuzung', ab: 4, mag: ['i', 'ü', 'm'], t: 'Fumiko-san mag ruhige Morgenstunden und trocknet gern Shiso und Kräuter vor ihrem Laden.',
      dank: [{ art: 'samen', k: 'ü' }, { art: 'samen', k: 'S' }, { art: 'samen', k: 'B' }],
      say: { gruss: ['おはようございます。今日も穏やかですね。', '紫蘇のいい香りがしますね。', 'お茶を飲みながら眺めたくなります。'], wunsch: ['紫蘇の葉か白菜を少し分けていただけますか？', 'ミントがあると夏のお茶がさわやかになります。'], danke: ['どうもありがとう！お店のみんなも喜びます。', '今度、おいしいお茶を持ってきますね。'] },
      chr: { skin: 1, hair: 4, hairC: 4, falten: true, topArt: 'hemd', top: 0, pants: 'rock', pantsC: 2 } },
    { id: 'kenta', n: 'Kenta (健太)', wer: 'Junger Zimmermann aus dem Dorf, baut gern Rankhilfen', ab: 5, mag: ['T', 'e', 'B'], t: 'Kenta schaut ab und zu vorbei und freut sich über frisches Sommergemüse für die Feierabendküche.',
      dank: [{ art: 'samen', k: 'T' }, { art: 'samen', k: 'C' }, { art: 'samen', k: 'D' }],
      say: { gruss: ['やあ、お疲れさまです！', 'この支柱、しっかりしていますね。', '今日もいい仕事ができそうです。'], wunsch: ['トマトかなすが余っていたら、少しもらえますか？', 'いんげんがあると食卓がにぎやかになります。'], danke: ['うわあ、助かります！ありがとうございます。', '棚がぐらついたら、いつでも呼んでください。'] },
      chr: { skin: 1, hair: 1, hairC: 0, beard: 'stoppel', topArt: 'tee', top: 1, pants: 'hose', pantsC: 1 } }
  ],
  erinnern: { satz: ['去年の{k}、今でも覚えていますよ。', 'あの{k}は本当においしかったですね。', 'また{k}が育つのを楽しみにしています。'], gericht: 'お料理', wort: { d: '大根', n: 'ねぎ', g: '小松菜', y: '枝豆', U: 'きゅうり', R: 'いちご', i: '紫蘇', ü: '白菜', m: 'ミント', T: 'トマト', e: 'なす', B: 'いんげん' } },
  treeSay: { avocado: 'アボカドの木、', capulin: 'カプリンの木、', pfirsich: '桃の木、', maulbeere: '桑の木、', banane: 'バナナの木、', birne: '梨の木、', kirsche: 'さくらんぼの木、', zwetschge: 'すももの木、', kaki: '柿の木、', yuzu: '柚子の木、', ume: '梅の木、', apfel: 'りんごの木、' }, beetDe: { '大根 & 小松菜': 'Rettich & Senfspinat', '枝豆 & 紫蘇': 'Edamame & Shiso' }, bedSay: '{x}の畑、', // Baum und Beet in Sprechblasen
  treeMoodLine: { dry: 'のどがかわいてる。', cold: '花が寒そう。', bloom: '花が咲いてるよ！', heavy: '実が多すぎて重そう。', sick: '黒星病みたい。', ripe: '実が食べごろだよ！', dense: '枝が混みすぎてるね。' },
  moodLine: { dry: 'お水がほしいみたい。', hungry: 'お腹がすいてるかも。', sick: '元気がなさそう。', aphid: 'アブラムシがいるよ。', cold: '寒そうにしてる。', hurt: 'ナメクジにかじられてる。', pee: 'わんちゃんのにおいがする。', ripe: '食べごろだよ！' },
  listSep: 'と',
  cropNames: {
    õ: 'オオブドウホオズキ', ã: 'アマランサス', ï: 'チア', ç: 'ハヤトウリ', ë: 'エパソーテ', ŕ: 'ロメリート', đ: 'ダリア', ć: 'マリーゴールド', avocado: 'アボカド', capulin: 'カプリンチェリー',
    ü: '白菜', ò: 'コラード', è: 'オクラ', ì: 'さつまいも', ñ: 'ひまわり', ù: 'ロングコリアンダー', ź: '百日草', ĉ: 'コスモス', pfirsich: '桃', maulbeere: '桑の実',
    é: '唐辛子', ó: 'ルタバガ', á: 'ケール', ú: 'わさび', ö: 'ばら', banane: 'バナナ', T: 'トマト', b: 'バジル', d: '大根', y: '枝豆', i: 'しそ', n: 'ねぎ', g: '小松菜',
    U: 'きゅうり', Y: 'ズッキーニ', W: 'メロン', I: 'ピーマン', Q: 'かぼちゃ', P: 'じゃがいも',
    C: 'にんじん', Z: 'たまねぎ', S: 'レタス', B: 'いんげん', K: 'コールラビ', R: 'いちご',
    M: '花', A: 'ふだん草', H: 'えんどう', D: 'ラディッシュ', N: 'ほうれん草', J: 'パセリ',
    l: 'とうもろこし', u: '菊芋', j: 'カシス', q: 'ラズベリー', h: 'ルバーブ', c: 'チャイブ', m: 'ミント', E: 'エンダイブ', F: 'マーシュ', G: 'ファセリア', L: 'リーキ', V: 'ビーツ', X: 'ディル', s: 'セージ', t: 'タイム', e: 'なす', f: 'フェンネル', o: 'オレガノ',
    olive: 'オリーブ', feige: 'いちじく', zitrone: 'レモン', birne: 'なし', apfel: 'りんご',
    kirsche: 'さくらんぼ', zwetschge: 'すもも', kaki: 'かき', yuzu: 'ゆず', ume: 'うめ'
  }
});
