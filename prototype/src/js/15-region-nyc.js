// ---------- Regionen-Paket New York (Lower East Side, 1973; Steckbrief und Quellen: docs/regionen/newyork.txt) ----------
// Eine Baulücke zwischen Brandmauern: Schutt räumen, Hochbeete aus Fundstücken bauen, Hydrant statt Wasserhahn, Leute am Zaun.
// Im Bau: Was hier noch fehlt, kommt aus dem Paket Süddeutschland (S).
const HAUSZEILE = (y, tief, z) => { // Dächer von Mietshäusern mit Wassertürmen als Silhouette, von links nach rechts
  let q = z, x = 0, d = 'M0 300 L0 ' + y; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  while (x < 1000) { const w = 46 + Math.round(r() * 60), h = Math.round(y - r() * tief), e = Math.min(1000, x + w); d += ` L${x} ${h} L${e} ${h}`;
    if (w > 62 && r() < 0.55 && e < 990) { const m = x + 24; d = d.replace(new RegExp(` L${e} ${h}$`), ` L${m - 8} ${h} L${m - 7} ${h - 9} L${m - 10} ${h - 9} L${m - 10} ${h - 23} L${m} ${h - 31} L${m + 10} ${h - 23} L${m + 10} ${h - 9} L${m + 7} ${h - 9} L${m + 8} ${h} L${e} ${h}`); }
    x = e; }
  return d + ' L1000 300 Z';
};
REGDEF.nyc = (S) => ({
  ...S, wip: true, ownLook: true, n: 'New York', gardenName: 'The Lot', loc0: 'lowereast', jahr: 1973, welt: 'nordamerika', robo: {},
  can: { lawn: false, power: false, tap: false },
  water: {
    quellen: [
      { k: 'tonne', n: 'Ölfässer am Fallrohr', art: 'regen', kap: [400, 400], foerder: 'selbst', t: 'Zwei Fässer unter dem Fallrohr vom Nachbarhaus.' },
      { k: 'hydrant', n: 'Hydrant am Gehweg', art: 'hydrant', kap: null, foerder: 'keine', t: 'Mit dem großen Schlüssel aufdrehen und Kannen füllen.' }
    ],
    geraete: [{ k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 1, quellen: ['tonne', 'hydrant'] }]
  },
  anker: [{ k: 'pfosten', max: 7 }, { k: 'baum', max: 7 }],
  gesten: [{ k: 'look', p: 1 }, { k: 'stretch', p: 0.7 }, { k: 'werkzeug', p: 0.7 }, { k: 'scrape', p: 0.4 }],
  haltbar: { ...S.haltbar, ort: 'sonne' },
  grund: { huette: 'Das Werkzeug liegt in der Kiste an der Mauer. Eine Hütte muss erst gebaut werden.', rasen: 'Der Boden ist festgetreten und voller Ziegelbrocken.', strom: 'Das Haus, das hier stand, ist weg, und mit ihm die Leitung.', hahn: 'Auf dem Grundstück gibt es keinen Anschluss. Wasser kommt aus dem Hydranten.' },
  g0: () => ({
    name: 'The Lot', loc: 'lowereast', lawn: { w: 12, d: 10 },
    trees: [Object.assign(tree0(), { x: -0.1, z: -3.9 })],
    shed: { x: -2.2, z: -4.6, kit: { size: 'klein', wall: 'holz', roof: 'pult', cover: 'holz', door: 'einfach', win: 'kein', col: { wall: TOPF.meer, roof: TOPF.meer, door: TOPF.ocker, frame: TOPF.schnee }, solar: 0 } },
    heap: { x: -5.3, z: -2.9 }, tankAt: { x: -3.8, z: -4.6 },
    paths: [[-2.9, 1.1, 0.8, 7.2], [-0.4, -2.2, 5.8, 0.7]],
    beds: [
      { id: 'I', name: 'Tomatoes & basil', x: -4.5, z: 0, type: 'hoch', h: 0.36, wc: 58, n0: 9, minr: 0.08, rows: ['T.b.T', '..b..', 'b.T.b', '..b..', 'T.b.T', '..b..'] },
      { id: 'II', name: 'Peppers & beans', x: -1.1, z: 0, type: 'hoch', h: 0.36, wc: 56, n0: 8, minr: 0.08, rows: ['I..I..I', '.......', 'BB.BB.B', 'BB.BB.B'] }
    ],
    schutt: [[2.2, -4.3, 3], [3.5, -3.6, 2], [4.9, -4.2, 3], [2.8, -2.3, 2], [4.3, -1.7, 3], [5.2, -0.6, 2], [3, -0.3, 1], [4.4, 1, 3], [2.6, 1.9, 2], [5.1, 2.7, 2], [3.7, 3.6, 1]].map(([x, z, n]) => ({ x, z, n })),
    deko: [{ id: 'dk_ny1', k: 'plastikstuhl', x: -1.1, z: 2.3, r: 2 }, { id: 'dk_ny2', k: 'kuebel', x: -5.4, z: 3.9, r: 0 }]
  }),
  shedStyle: 'kiste',
  shed: { wall: ['holz'], roof: ['pult'], cover: ['holz'], door: ['einfach'], win: ['kein'], col: { wall: [TOPF.meer], roof: [TOPF.meer], door: [TOPF.ocker], frame: [TOPF.schnee] }, kit: { wall: 'holz', roof: 'pult', cover: 'holz', door: 'einfach', win: 'kein', col: { wall: TOPF.meer, roof: TOPF.meer, door: TOPF.ocker, frame: TOPF.schnee } } },
  schutt: { karre: [20, 2], tag: 3 },
  nachbarn: [
    { id: 'rosa', n: 'Doña Rosa', wer: 'Großmutter im Haus dahinter, an der Feuerleiter', fenster: 'oma', ab: 0, mag: ['I', 'T', 'b'], t: 'Sie ist in Ponce auf Puerto Rico aufgewachsen und kocht für das halbe Haus. Auf ihrer Feuerleiter stehen Töpfe mit Kräutern.',
      dank: [{ art: 'samen', k: 'I' }, { art: 'mat', z: 20, b: 6 }, { art: 'kabel' }],
      say: { gruss: ['Hola, mi amor! Looking good down there.', 'My mother had a garden like this in Ponce.', 'Eat something, you are too thin!'], wunsch: ['Ay, what I would give for a good sofrito tonight.', 'You got something fresh for my pot, mi amor?'], danke: ['Ay, bendito! Now that is a pepper!', 'You come up later, I save you a plate.'] },
      chr: { skin: 3, hair: 4, hairC: 5, glasses: 'rund', topArt: 'hemd', top: 1, pants: 'rock', pantsC: 3 } },
    { id: 'earl', n: 'Mr. Earl', wer: 'Rentner aus dem Erdgeschoss, früher Farmer in South Carolina', ab: 0, mag: ['B', 'K', 'G'], t: 'Er kam 1946 mit dem Zug aus South Carolina und weiß mehr über Bohnen als jedes Buch.',
      dank: [{ art: 'karren', n: 2 }, { art: 'samen', k: 'B' }, { art: 'mat', z: 40, b: 4 }],
      say: { gruss: ['Afternoon. That soil needs more manure.', 'Back home we planted by the moon.', 'You keep at it now, hear?'], wunsch: ['Been a long time since I had greens from a garden.', 'A mess of beans would do me fine.'], danke: ['Well, I will be. Tastes like home.', 'Much obliged. I will bring my shovel.'] },
      chr: { skin: 5, hair: 0, hairC: 5, beard: 'schnurrbart', topArt: 'hemd', top: 3, pants: 'latz', pantsC: 0 } },
    { id: 'denise', n: 'Denise', wer: 'Studiert abends am City College, wohnt gegenüber', ab: 3, mag: ['S', 'U', 'E'], t: 'Tagsüber arbeitet Denise in der Bücherei, abends sitzt sie im Seminar. Von ihr stammt das Schild am Zaun.',
      dank: [{ art: 'mat', z: 10, b: 8 }, { art: 'karren', n: 3 }, { art: 'mat', z: 30, b: 8 }],
      say: { gruss: ['Right on! This block needed some green.', 'I am telling everybody about this place.', 'You know this whole lot was a dump last year?'], wunsch: ['Save me something for a salad, will you?', 'I got a lunch box and nothing to put in it.'], danke: ['Far out! Fresh from Houston Street.', 'You are beautiful. See you Saturday!'] },
      chr: { skin: 4, hair: 2, hairC: 0, topArt: 'tee', top: 0, pants: 'hose', pantsC: 3 } },
    { id: 'manny', n: 'Manny', wer: 'Elf Jahre, immer mit dem Rad unterwegs', klein: true, ab: 3, mag: ['R', 'B', 'T'], t: 'Manny kennt jede Baulücke zwischen hier und dem Fluss. Gemüse mag er nur, wenn er es selbst pflücken darf.',
      dank: [{ art: 'mat', z: 15, b: 3 }, { art: 'karren', n: 2 }, { art: 'mat', z: 25, b: 10 }],
      say: { gruss: ['Hey! Can I dig something?', 'Is that a real worm? Cool!', 'Mira, my bike has a new seat!'], wunsch: ['You got any of the red ones?', 'I am so hungry I could eat a vegetable.'], danke: ['Wow, thanks! It is still warm from the sun!', 'I found you some bricks!'] },
      chr: { skin: 3, hair: 0, hairC: 0, topArt: 'tee', top: 1, pattern: 'streifen', pants: 'shorts', pantsC: 0 } },
    { id: 'wong', n: 'Mrs. Wong', wer: 'Näht in einer Werkstatt an der Canal Street', ab: 4, mag: ['U', 'S', 'Z'], t: 'Mrs. Wong zieht auf dem Fensterbrett Frühlingszwiebeln in Konservendosen. Sie sagt wenig und sieht alles.',
      dank: [{ art: 'samen', k: 'U' }, { art: 'mat', z: 20, b: 8 }, { art: 'karren', n: 4 }],
      say: { gruss: ['Good morning. Too close, those plants.', 'Water in the morning, not at noon.', 'Very nice. Very nice.'], wunsch: ['Cucumber ready soon? I can wait.', 'My soup needs something green.'], danke: ['Thank you. Very fresh. Very good.', 'Next time I bring you soup.'] },
      chr: { skin: 1, hair: 5, hairC: 0, topArt: 'hemd', top: 2, pants: 'hose', pantsC: 2 } }
  ],
  passanten: ['Hey there!', 'What are you all growing?', 'Looking good!', 'Right on!', 'You got tomatoes yet?', 'Never saw that on this block before.', 'Some weather, huh?', 'Can you dig it?', 'My grandmother grew those.', 'Keep on keeping on!'],
  altboden: { ertrag: 0.7, stoff: 'Blei', t: 'Im alten Boden stecken Blei und Mörtel vom abgerissenen Haus: Alles trägt weniger, und Blatt- und Wurzelgemüse taugt nicht zum Essen.' },
  tanks: ['oelfass'], komposte: ['latten'],
  start: { w: [12, 13], d: [9.5, 10.5], beete: [2, 2], baeume: [1, 1], abstand: 0.6, weg: 0.7, suedfrei: true },
  view: { az: 135 }, edge: { S: 'maschendraht' },
  gelaende: { mauer: { N: 'rueck', W: 'brand' }, strasse: { gehweg: 2.3, fahrbahn: 1.7, hydrant: 9.4, tor: 3.1 } },
  farben: {
    liste: ['papier', 'tinte', 'schiefer', 'terrakotta', 'holz', 'lehm', 'ocker', 'zinnober', 'meer', 'waldgruen', 'maigruen', 'schieferblau'],
    horizont: 'meer',
    abstrakt: { farben: ['papier', 'tinte', 'terrakotta', 'ocker', 'meer', 'waldgruen'], rasen: 'papier', horizont: 'papier' },
    ui: { ton: 'meer', akzent: 'zinnober', gut: 'waldgruen', gold: 'ocker', wasser: 'schieferblau' },
    kleid: { top: ['ocker', 'zinnober', 'meer', 'papier', 'terrakotta', 'waldgruen'], pantsC: ['schieferblau', 'holz', 'tinte', 'terrakotta', 'lehm', 'waldgruen'], boots: ['holz', 'tinte', 'zinnober', 'papier', 'ocker', 'schieferblau'] }
  },
  ground: { soil: [TOPF.holz, TOPF.holz], path: TOPF.sand, lawn: { win: TOPF.lehm, spr: TOPF.lehm, sum: TOPF.lehm, dry: TOPF.lehm, aut: TOPF.lehm, side: TOPF.holz } },
  scene: {
    sky: [TOPF.papier, TOPF.schieferblau], hemi: [TOPF.papier, TOPF.schiefer], sun: TOPF.papier, hill: [TOPF.terrakotta, TOPF.kohle], haze: TOPF.papier,
    hills: [
      { d: HAUSZEILE(150, 74, 19), fill: TOPF.meer, eve: TOPF.schieferblau, win: TOPF.schiefer, rain: TOPF.schiefer },
      { d: HAUSZEILE(190, 48, 5), fill: TOPF.terrakotta, eve: TOPF.holz, win: TOPF.holz, rain: TOPF.holz },
      { d: HAUSZEILE(230, 30, 41), fill: TOPF.holz, eve: TOPF.tinte, win: TOPF.tinte, rain: TOPF.tinte }
    ]
  },
  props: { dielen: [TOPF.lehm, TOPF.holz, TOPF.sand], wallStones: [TOPF.terrakotta, TOPF.holz, TOPF.schiefer], barrel: TOPF.schieferblau, scareCoats: [TOPF.meer, TOPF.zinnober, TOPF.ocker], scareHats: [TOPF.ocker, TOPF.zinnober] }
});
