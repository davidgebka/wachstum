// ---------- Regionen-Paket Ligurien (Etappe 5 — voll lokalisiert nach docs/regionen/ligurien.txt) ----------
// Orto auf Steinterrassen (fasce) mit Trockenmauer (muro a secco), endlicher Zisterne (1200 l, 80 % Dachabfluss,
// kein unbegrenzter Leitungswasser-Rückfall), Mokka-Pause, ligurischer Tier-/Namenswelt, Rezepten und
// geprüften italienischen Sprechblasen (E7/E9). Menüs bleiben auf Deutsch.
REGDEF.lig = (S) => ({
  ...S, wip: false, ownLook: true, n: 'Ligurien', gardenName: 'Orto sulla fascia', loc0: 'genua',
  // Eigener ligurischer Startgarten (vollständig verschieden von Süddeutschland!):
  // Lange, schmale Küstenterrasse (10,2 × 5,2 m), Steinschuppen im Nordwesten, ein dezenter Kompost im Schatten,
  // Kiespromenade als Ost-West-Achse, kleiner Sitzplatz im Osten mit Steinbank, Mosaiktisch & Eisenstuhl,
  // vier mediterrane Beete (Basilico & Pomodori, Zucchini & Cipolle, Erbe & Orto Invernale, Fave & Fragole).
  g0: () => ({
    name: 'Orto sulla fascia',
    lawn: { w: 10.2, d: 5.2 },
    loc: 'genua',
    trees: [
      Object.assign(plum0(), { id: 'O1', x: -3.8, z: -1.45 }),
      Object.assign(tree0(), {
        id: 'O2', art: 'birne', v: 'williams', ul: 'saem', x: 3.95, z: -1.25, py: 2016,
        s: { age: 9, stim: 0, inoc: 0.4, pop: 0.5, mon: 0.3, G: [
          { az: 0, a: 8, L: 1.8, d: 0.8, ws: 1, fw: 4, v: 'williams', bud: 1.0 },
          { az: 75, a: 45, L: 1.15, d: 0.9, ws: 1, fw: 4, v: 'williams', bud: 1.0 },
          { az: 195, a: 48, L: 1.2, d: 0.85, ws: 0, fw: 4, v: 'williams', bud: 1.0 },
          { az: 300, a: 42, L: 1.1, d: 0.85, ws: 1, fw: 4, v: 'williams', bud: 1.0 }
        ] }
      })
    ],
    shed: {
      x: -2.25, z: -1.55,
      kit: { size: 'mittel', wall: 'stein', roof: 'sattel', cover: 'ziegel', door: 'einfach', win: 'gross', col: { wall: '#e4c28f', roof: '#b55d3a', door: '#3f6b52', frame: '#3f6b52' }, solar: 0 }
    },
    heap: { x: -4.25, z: 1.45 },
    // kein heap2 — schlanke Terrasse!
    // Langer Terrassen-Kiesweg (Ost-West-Achse) mit kleiner Piazza im Osten für die Mokka-Pause
    paths: [
      [-0.3, 0.05, 8.4, 0.55],
      [-2.25, -0.55, 0.65, 1.2],
      [2.95, 1.15, 2.4, 1.9]
    ],
    beds: [
      { id: 'I', name: 'Basilico & Pomodori', x: 0.25, z: -1.45, type: 'boden', h: 0.14, wc: 56, n0: 9, minr: 0.06, rows: ['TTTTT', 'bTbTb', 'bbbbb', 'TTTTT'] },
      { id: 'II', name: 'Zucchini & Cipolle', x: 2.15, z: -1.45, type: 'boden', h: 0.12, wc: 58, n0: 8, minr: 0.06, rows: ['Y.Y.Y', 'ZZZZZ', 'Y.Y.Y', 'ZZmZZ'] },
      { id: 'III', name: 'Erbe & Orto Invernale', x: -2.25, z: 1.45, type: 'boden', h: 0.16, wc: 54, n0: 7, minr: 0.07, rows: ['AAAAAA', 'SSSSSS', 'NNccss', 'ttmmmm'] },
      { id: 'IV', name: 'Fave & Fragole', x: 0.25, z: 1.45, type: 'boden', h: 0.12, wc: 56, n0: 7, minr: 0.065, rows: ['HHHHHH', 'RRRRRR', 'BBBBBB', 'RMRRMR'] }
    ],
    deko: [
      { id: 'dk_lig1', k: 'holzbank', x: 2.85, z: 0.55, r: 0 },
      { id: 'dk_lig2', k: 'metalltisch', x: 2.85, z: 1.25, r: 0 },
      { id: 'dk_lig3', k: 'plastikstuhl', x: 3.6, z: 1.25, r: 3 }
    ]
  }),
  // Früheres, milderes Saatfenster am Mittelmeer: Herbst-/Wintergemüse & langer Frühling
  win: {
    ...S.win,
    T: [95, 165], b: [100, 195], M: [55, 175], B: [90, 200], G: [60, 280], K: [50, 230],
    E: [180, 250], C: [50, 190], Z: [35, 120], S: [30, 290], F: [230, 310], P: [65, 130],
    Q: [105, 165], R: [1, 1], L: [75, 190], U: [105, 175], Y: [100, 180], D: [35, 290],
    N: [25, 120], J: [50, 220], X: [65, 215], A: [60, 220], H: [40, 140], V: [75, 195],
    I: [110, 175], c: [60, 290], t: [60, 290], s: [60, 290], m: [60, 290]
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
    arten: ['hund', 'katze'],
    start: [{ sp: 'hund', n: 'Lucky', fur: 'braun', size: 'mittel', ears: 'steh' }],
    def: { hund: { n: 'Lucky', fur: 'braun', size: 'mittel', ears: 'steh' }, katze: { n: 'Nina', fur: 'weiss' } },
    names: { hund: ['Lucky', 'Luna', 'Argo', 'Leo', 'Kira', 'Jack'], katze: ['Nina', 'Coco', 'Oreste', 'Peppino', 'Tigra', 'Briciola'] }
  },
  // Hütte: warmer Kalkputz / Ocker-Bruchstein, echtes Terrakotta-Dach (#b55d3a), grüne Fensterläden
  shed: {
    wall: ['stein'], roof: ['sattel', 'pult'], cover: ['ziegel'], door: ['einfach', 'doppel'], win: ['klein', 'gross'],
    col: {
      wall: ['#e4c28f', '#d9a88c', '#ead7b0', '#cfbfa3'],
      roof: ['#b55d3a', '#a35132', '#c4744c'],
      door: ['#3f6b52', '#6e5239', '#4f5d52', '#3a576e'],
      frame: ['#3f6b52', '#f1ead8', '#6e5239']
    },
    kit: { wall: 'stein', roof: 'sattel', cover: 'ziegel', door: 'einfach', win: 'gross', col: { wall: '#e4c28f', roof: '#b55d3a', door: '#3f6b52', frame: '#3f6b52' } }
  },
  edge: 'trockenmauer',
  style: 'papier',
  // Rotbraune Mittelmeer-Erde, heller Kalkkies, warm-olivgrüner Rasen
  ground: { soil: ['#7c4b32', '#87543a'], path: '#e8d8b7', lawn: { win: '#adb58c', spr: '#b4c98b', sum: '#bfc990', dry: '#d8c98a', aut: '#beb682', side: '#9aa07a' } },
  // Hintergrund: weiches Küstenlicht, Meerhorizont und gestaffelte Oliven-Terrassen (fasce)
  scene: {
    sky: ['#dfeae9', '#222f3c'], hemi: ['#fff5e4', '#b8a07e'], sun: '#ffebca', hill: ['#9fb296', '#33423c'], haze: '#e9ede2',
    hills: [
      { d: 'M0 174 Q140 132 290 158 T620 128 Q810 104 1000 152 L1000 300 L0 300 Z', fill: '#c8dbe0', eve: '#263452', win: '#c2d3dc', rain: '#bcc9cc' },
      { d: 'M0 210 Q180 174 390 198 T760 176 Q900 166 1000 186 L1000 300 L0 300 Z', fill: '#bccab0', eve: '#212d42', win: '#b6c4c7', rain: '#b0bab8' },
      { d: 'M0 242 L200 242 L200 250 L430 250 L430 242 L710 242 L710 250 L1000 246 L1000 300 L0 300 Z', fill: '#a5b596', eve: '#1a2335', win: '#a6b4b9', rain: '#9fa9a8' },
    ],
  },
  // Harmonische ligurische Kalkstein-/Terrakotta-/Olivfarben (keine schwarzen Zebra-Blöcke!)
  props: {
    wallStones: ['#d6ccb4', '#c7bb9f', '#ddd4be', '#b8ab8e', '#cfc0a2', '#beb39b'],
    wallBase: '#8f826a',
    slabBot: '#7c6b53',
    treeLeaf: '#6f8756',
    compostWall: '#a89a82',
    compostTop: '#6d5c46',
    barrel: '#b86c43',
    barrelRim: '#8c4e2e',
    barrelTop: '#6e8c96',
    scareCoats: ['#d45c2a', '#f2e4c2', '#4c7a52', '#3d6597'],
    scareHats: ['#ecd49a', '#a6653e', '#5b4636']
  },
  deko: {
    plastikstuhl: { n: 'Eisenstuhl', c: '#4b6658', c2: '#364a40' },
    holzbank: { n: 'Steinbank', c: '#d8d0bc', c2: '#ada28c' },
    metalltisch: { n: 'Mosaiktisch', c: '#e0c094', c2: '#4b736c' },
    dusche: { n: 'Mauerdusche', c: '#d4a36e', c2: '#6d827a' }
  },
  // Kleidung: Strohhut, Sonnenhut, Kappe, Regenkapuze + eigenes Standard-Outfit (docs/regionen/ligurien.txt Abschnitt 10)
  chr: {
    hats: ['stroh', 'sonne', 'kappe', 'kapuze'],
    def: {
      top: 5, topArt: 'hemd', pattern: 'uni',
      pants: 'hose', pantsC: 0,
      boots: 2, bootArt: 'sandale',
      hat: 'stroh', extra: 'halstuch'
    }
  },
  // Endliche Wasserknappheit: Zisterne (1200 l), 80 % Dachabfluss (Mönch-/Nonnenziegel), kein endloser Leitungswasser-Rückfall
  waterCap: 1200,
  roofCatch: 0.8,
  noTap: true,
  water: {
    quellen: [
      { k: 'tonne', n: 'Zisterne (Cisterna)', art: 'regen', kap: [1200, 1800], foerder: 'selbst', t: 'Unterirdische Steinterrassen-Zisterne. Sammelt 80 % des Regens vom Ziegeldach; im trockenen Sommer begrenzt.' },
      { k: 'teich', n: 'Vasca (Offenes Becken)', art: 'regen', kap: null, foerder: 'keine', t: 'Offenes Wasserbecken an der Trockenmauer; verdunstet in der Hitze stark.' }
    ],
    geraete: [
      { k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 1, quellen: ['tonne'] },
      { k: 'tropf', n: 'Tropfschlauch', foerder: 'strom', eff: 0.78, quellen: ['tonne'] },
      { k: 'sprenkler', n: 'Sprenkler', foerder: 'strom', eff: 1.17, quellen: ['tonne'], blatt: true }
    ]
  },
  intro: 'Benvenuto in Ligurien! Dein Orto liegt auf einer Steinterrasse (fascia) über dem Meer. Im Sommer ist das Wasser der Zisterne knapp — mulche gut und gieße sparsam.',
  // Regionale Pause (A5): Mokka & Focaccia im Schatten der Oliven
  pause: {
    n: 'Mokka-Pause', kopf: 'Mokka trinken', ort: ['mauer', 'bank', 'stuhl', 'werkbank', 'schwelle', 'rasenrand'], heiss: ['baum', 'mauer', 'schwelle'], regen: ['werkbank', 'schwelle'], schatten: 24, dauer: [24, 46],
    essen: ['brot', 'kaese'], trinken: ['apfelsaft'],
    sprueche: [
      'Un bel caffè dalla moka, ci vuole proprio.',
      'All\'ombra degli ulivi si sta benissimo.',
      'Due minuti di pausa e un pezzo di focaccia.',
      'Che caldo oggi… meglio riposare all\'ombra.',
      'Senti le cicale? Questa è la Liguria.',
      'Acqua preziosa, caffè forte, orto tranquillo.'
    ]
  },
  // Ligurische Küche (9 Rezepte aus docs/regionen/ligurien.txt Abschnitt 9, an vorhandene Kulturen gebunden)
  recipes: [
    ['pesto', 'Pesto alla genovese', { b: 0.06 }],
    ['minestrone', 'Minestrone alla genovese', { B: 0.3, Y: 0.5, T: 0.3, P: 0.3 }],
    ['pasqualina', 'Torta pasqualina', { A: 0.5, s: 0.02 }],
    ['farinata', 'Farinata di ceci', { Z: 0.05 }],
    ['sardenaira', 'Sardenaira', { T: 0.5, b: 0.04, Z: 0.05 }],
    ['preboggion', 'Preboggion-Kräuter', { S: 0.3, A: 0.3, N: 0.3 }],
    ['fave', 'Fave e pecorino', { H: 0.35 }],
    ['zucchine', 'Zucchine ripiene', { Y: 1.0, b: 0.03 }],
    ['fragole', 'Fragole al limone', { R: 0.3 }]
  ],
  bloomMsg: {
    b: 'Il basilico è pronto per il pesto!',
    T: 'I pomodori sono in fiore.',
    R: 'Le fragole fioriscono sul terrazzo.',
    Y: 'Le zucchine hanno grandi fiori gialli.',
    H: 'Le fave sono in fiore — inverno mite.'
  },
  // Möwen vom Meer, im Sommer Zikaden, Kirchenglocken
  amb: [{ k: 'moewe', von: 1, bis: 366, p: 1 }, { k: 'zikade', von: 150, bis: 260, p: 2 }, { k: 'glocke', von: 1, bis: 366, p: 0.3 }],
  // Vollständige, geprüfte italienische Sprechblasen (E7 / E9 — alle 75 SAYS-Schlüssel, null Deutsch-Rückfälle!)
  say: {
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
    tool_maeher: ['Prendo il tosaerba.', 'Una passata e l\'erba profuma d\'estate.'],
    // Ernten & Tiere
    pick: ['Che raccolto: {x}!', '{x} per la cucina!', 'Fresco dalle fasce: {x}!'],
    pet: ['Ciao bella, vieni qui.', 'Che fusa! Non scavare nei pomodori, eh?', 'Brava gatta del muretto.'],
    feed: ['Semi freschi per gli uccellini.', 'Buon appetito tra gli ulivi!'],
    scare: ['Ecco, fai la faccia buffa!', 'Tieni d\'occhio le fragole, mi raccomando.'],
    deko: ['Che bello così!', 'Subito più accogliente sulla fascia.', 'Perfetto per la prossima moka.'],
    pond: ['Una bella vasca! Vediamo chi arriva.', 'Un po\' di fresco sul terrazzo.'],
    rinse: ['Subito un po\' d\'acqua.', 'Così l\'erba non si brucia.'],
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
    rast_ende: ['Sta arrivando un temporale, rientriamo!']
  }
});
