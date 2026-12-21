// ---------- Regionen-Paket Ligurien (Etappe 5 — voll lokalisiert nach docs/regionen/ligurien.txt) ----------
// Orto auf Steinterrassen (fasce) mit Trockenmauer (muro a secco), endlicher Zisterne (1200 l, 80 % Dachabfluss,
// kein unbegrenzter Leitungswasser-Rückfall), Mokka-Pause, ligurischer Tier-/Namenswelt, Rezepten und
// geprüften italienischen Sprechblasen (E7/E9). Menüs bleiben auf Deutsch.
REGDEF.lig = (S) => ({
  ...S, wip: false, n: 'Ligurien', loc0: 'genua',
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
  // Hütte: Bruchstein in Ocker und Rosa, Mönch- und Nonnenziegel, grüne Fensterläden
  shed: {
    wall: ['stein'], roof: ['sattel', 'pult'], cover: ['ziegel'], door: ['einfach', 'doppel'], win: ['klein', 'gross'],
    col: {
      wall: ['#d9a35c', '#d8a08a', '#e3c48a', null],
      roof: [null, '#a85a3a', '#c27a50'],
      door: ['#3f6b52', '#7d5a3c', '#5b4636', '#2f4f6f'],
      frame: ['#3f6b52', '#f1ead8', '#7d5a3c']
    },
    kit: { wall: 'stein', roof: 'sattel', cover: 'ziegel', door: 'einfach', win: 'gross', col: { wall: '#d9a35c', roof: null, door: '#3f6b52', frame: '#3f6b52' } }
  },
  edge: 'trockenmauer',
  style: 'papier',
  // Rotbraune Erde, heller Kalkkies, trockenerer Mittelmeer-Rasen
  ground: { soil: ['#8a4f33', '#935838'], path: '#dccaa6', lawn: { win: '#aeb28d', spr: '#b3d08a', sum: '#b9c98f', dry: '#d6c98a', aut: '#b9b585', side: '#8fa56e' } },
  // Hintergrund: Steinterrassen (fasce), Olivenhänge und Meerhorizont
  scene: {
    sky: ['#e3ece9', '#25302f'], hemi: ['#fff6e6', '#b09878'], sun: '#ffe9c4', hill: ['#a6b48e', '#3a4636'], haze: '#eef0e0',
    hills: [
      { d: 'M0 176 Q140 128 290 158 T620 126 Q810 100 1000 154 L1000 300 L0 300 Z', fill: '#cfdce0', eve: '#263452', win: '#cad5dc', rain: '#c2ccce' },
      { d: 'M0 212 Q180 170 390 198 T760 176 Q900 162 1000 186 L1000 300 L0 300 Z', fill: '#c4cfba', eve: '#222c44', win: '#bdc8cd', rain: '#b4bebd' },
      { d: 'M0 242 L180 242 L180 250 L410 250 L410 242 L700 242 L700 250 L1000 246 L1000 300 L0 300 Z', fill: '#aab99e', eve: '#1b2236', win: '#aebbc2', rain: '#a4aeae' },
    ],
  },
  // Terrakotta-Requisitenfarben & mediterraner Deko-Override (A3/E18)
  props: { barrel: '#a6653e', barrelRim: '#784426', scareCoats: ['#d45c2a', '#f2e4c2', '#4c7a52', '#3d6597'], scareHats: ['#ecd49a', '#a6653e', '#5b4636'] },
  deko: {
    plastikstuhl: { n: 'Eisenstuhl', c: '#4b6658', c2: '#364a40' },
    holzbank: { n: 'Steinbank', c: '#cfc7b4', c2: '#a89f8b' },
    metalltisch: { n: 'Mosaiktisch', c: '#d8b58a', c2: '#4f736d' },
    dusche: { n: 'Mauerdusche', c: '#d4a36e', c2: '#6d827a' }
  },
  // Kleidung: Strohhut, Sonnenhut, Kappe, Regenkapuze (aus docs/regionen/ligurien.txt Abschnitt 10)
  chr: { hats: ['stroh', 'sonne', 'kappe', 'kapuze'] },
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
  // Geprüfte italienische Sprechblasen (E7 / E9 — ohne Übersetzung, natürlicher Alltagston)
  say: {
    cover: ['Una bella coperta per la terra.', 'Così la terra resta protetta.', 'Riposa bene, orto mio.'],
    water: ['Poca acqua, ma dritta alle radici.', 'Piano piano, che l\'acqua è preziosa.', 'Ecco da bere per le piante.', 'La cisterna scende, usiamola bene.'],
    comp: ['Compost fresco, oro nero per le fasce.', 'Nutrimento naturale per la terra.'],
    leaf: ['Via le foglie secche.', 'Così la pianta respira meglio.'],
    slug: ['Via le lumache dall\'insalata!', 'Fuori dall\'orto, piccole!'],
    tie: ['Legato bene contro il libeccio.', 'Così non si spezza col vento.'],
    fleece: ['Un po\' di tessuto se arriva la tramontana.', 'Stanotte fa fresco, meglio coprire.'],
    turn: ['Giriamo il compost, aria nuova!', 'Fatica fatta, la terra ringrazia.'],
    roof: ['Un piccolo riparo per i pomodori.', 'Pronti anche per l\'acquazzone.'],
    cut: ['Togliamo le femminelle ai pomodori.', 'Tutto il sole ai frutti.'],
    plant: ['Benvenuta nell\'orto!', 'Cresci bene, piccola pianta.', 'Dentro la terra rossa.'],
    clear: ['Spazio libero per la prossima semina.', 'Grazie per il raccolto!'],
    done: ['Fatto!', 'Ecco qua, perfetto.', 'Tutto a posto.', 'Un passo alla volta.'],
    pick: ['Che raccolto: {x}!', '{x} per la cucina!', 'Fresco dalle fasce: {x}!'],
    pet: ['Ciao bella, vieni qui.', 'Che fusa! Non scavare nei pomodori, eh?', 'Brava gatta del muretto.'],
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
    th_wet: ['Acquazzone ligure! Meglio mettersi al riparo.', 'La cisterna ringrazia.'],
    th_watch: ['Ci penso io all\'orto.', 'Rilassati e guarda il mare.', 'Tutto sotto controllo sulle fasce!'],
    rast_ende: ['Sta arrivando un temporale, rientriamo!']
  }
});
