// ---------- Regionen-Paket Ferlo / Widou Thiengoly (Senegal, 2010; Steckbrief und Quellen: docs/regionen/widou.txt) ----------
// Frauengarten im trockenen Weideland des Ferlo an der Grünen Mauer: Alles Wasser kommt nachts aus dem Tiefbrunnen,
// wird mit den Herden geteilt, und Bäume wachsen in Jahren statt in Wochen.
// Sprache (E42): 18 belegte Pulaar-Sätze (Peace Corps 1987, nicht von Muttersprachlern aus dem Ferlo geprüft) in den häufigsten Momenten,
// alle übrigen Sprüche auf Französisch.
const WID_ALLE = (L, t) => Object.fromEntries(L.map((k) => [k, t]));
const widBaum = (art, v, ul, x, z) => { const t = maulbeere0(), J = JSON.parse(JSON.stringify(t.s).replace(/"weiss"/g, JSON.stringify(v))); return Object.assign(t, { art, v, ul, x, z, s: J }); };
REGDEF.wid = (S) => ({
  ...S, wip: true, ownLook: true, n: 'Ferlo', gardenName: 'Widou Thiengoly', loc0: 'widou',
  jahr: 2010, jahrAb: 7, nordjahr: true, startTag: 1, welt: 'westafrika',
  robo: {}, sorten: undefined, wild: undefined,
  can: { lawn: false, power: false, tap: false },
  tanks: [], komposte: ['miete'], hedges: [], cats: [],
  shedStyle: 'kiste',
  shed: { wall: ['holz'], roof: ['pult'], cover: ['well'], door: ['einfach'], win: ['kein'], col: { wall: [TOPF.holz], roof: [TOPF.lehm], door: [TOPF.dunkelholz], frame: [TOPF.ocker] }, kit: { wall: 'holz', roof: 'pult', cover: 'well', door: 'einfach', win: 'kein', col: { wall: TOPF.holz, roof: TOPF.lehm, door: TOPF.dunkelholz, frame: TOPF.ocker } } },
  anker: [{ k: 'baum', max: 6 }, { k: 'pfosten', max: 6 }],
  haltbar: { ort: 'sonne', n: 'Sonnentrocknen', t: 'In der heißen Trockenzeit trocknen Bissapkelche, Kuhbohnen, Okra und Jujuben rasch auf Matten in der Sonne.', sachen: [
    { id: 'bissap', n: 'Getrockneter Bissap', t: 'Rote Kelche für den tiefroten Tee.', k: 'î', kg: 0.2, tage: 4, von: 120, bis: 300, c: 'zinnober', form: 'bund', say: 'Prêt pour le bissap !' },
    { id: 'niebe', n: 'Getrocknete Kuhbohnen', t: 'Nach der Ernte getrocknet und vor dem Kochen eingeweicht.', k: 'à', kg: 0.4, tage: 6, von: 50, bis: 200, c: 'papier', form: 'kugel', say: 'Un panier de niébé sec.' },
    { id: 'okra', n: 'Okra-Ringe', t: 'In dünne Scheiben geschnitten, für Soßen in der langen Hitze.', k: 'è', kg: 0.3, tage: 5, von: 180, bis: 320, c: 'maigruen', form: 'ring', say: 'Bien sec pour les sauces.' },
    { id: 'jujube', n: 'Getrocknete Jujuben', t: 'Kleine süß-säuerliche Früchte, wie Äpfel im Ferlo.', kg: 0.25, tage: 7, von: 130, bis: 290, c: 'ocker', form: 'scheibe', say: 'Les pommes du Sahel.' }
  ] },
  anzucht: {
    n: 'Saatbeet (Pépinière)', auf: 'im Saatbeet', fuer: 'für das Saatbeet', stueck: ['Setzling', 'Setzlinge', 'Setzlingen'], wuerfel: false, veredelt: false,
    t: 'Zwiebeln, Kohl und Tomaten werden im schattigen Saatbeet vorgezogen und nach ein paar Wochen verpflanzt.',
    herk: { j: { lang: 'Setzling aus dem Saatbeet', t: 'Kommt aus dem schattigen Saatbeet (pépinière) direkt ins Beet und wächst im warmen Sand rasch an.' } }
  },
  grund: {
    rasen: 'Hier wächst Gras nur in der Regenzeit, und das fressen die Herden.',
    strom: 'Der Garten braucht keinen: Das Wasser kommt mit Druck aus dem Wasserturm.',
    hahn: 'Alles Wasser kommt nachts durch eine Leitung ins Becken.',
    speicher: 'Regen fällt nur von Juli bis Oktober. Das Becken ersetzt die Tonne.',
    huette: 'Werkzeug liegt in einer Kiste im Schatten.',
    hecken: 'Der Zaun hält die Ziegen ab, dahinter stehen Akazien.',
    katzen: 'Hier ziehen die Herden und Hunde vorbei, keine Hauskatzen.',
    igel: 'Im Sahel gibt es keine Igel.'
  },
  hitzeplus: { S: 7, 'ô': 7, P: 7, C: 7, T: 4, B: 4 },
  traenke: {
    nacht: 300, beckenMax: 600, beckenGross: 1200,
    wunsch: [120, 140, 160, 200, 240, 160, 40, 0, 0, 40, 80, 100], // Jan..Dez (widou.txt Abschn. 3)
    eff: [0.6, 0.9], leckTage: 21, stoss: [[10, 13], [16, 17]],
    t: 'Nachts füllt die Pumpe 300 l ins Becken. Morgens teilst du es zwischen den Beeten und der Viehtränke. Ist die Tränke satt, kommen am nächsten Tag Mist und Hilfe.'
  },
  seas: { eisVon: 0, eisBis: 0, regenVon: 1, regenBis: 105 },
  wege: [
    { k: 'sand', n: 'Gestampfter Sand', t: 'Fest getretene Wege zwischen den Beeten und unter den Bäumen.', bild: 'erde', f: [TOPF.lehm, TOPF.holz] },
    { k: 'matte', n: 'Strohmatte', t: 'Aus trockenem Gras geflochten, für den Schattenplatz unter der Akazie.', bild: 'matte', f: [TOPF.stroh, TOPF.ocker] }
  ],
  erweiterung: {
    n: 'Neue Parzelle im Osten', t: 'Hinter dem Zaun ist noch Sand. Pfosten, Draht, Tropfschläuche und Mist machen daraus neue Beete.',
    seite: 'O', m: 4.5, bild: 'macchia', wald: 'gummiakazie',
    schritte: [['any', 3, 'Pfosten setzen'], ['any', 2, 'Draht spannen'], ['any', 3, 'Schlauch legen'], ['any', 3, 'Sand mit Mist mischen']]
  },
  trees: ['mango', 'orange', 'jujube', 'limette'],
  wald: { gummiakazie: {}, wuestendattel: {}, schirmakazie: {}, baobab: {}, moringa: {} }, waldMax: 8,
  crops: ['T', 'Z', 'e', 'C', 'P', 'S', 'è', 'é', 'W', 'ì', 'Q', 'B', 'l', 'm', 'à', 'â', 'ê', 'î', 'ô', 'û', 'ž'],
  // Gartentage bei jahrAb: 7 (1. Jul = 1, 1. Okt = 93, 1. Nov = 124, 1. Dez = 154, 1. Jan = 185, 1. Mai = 305)
  win: {
    'à': [1, 31], 'î': [1, 46], 'ž': [1, 31], 'â': [1, 62], 'û': [325, 355],
    Z: [93, 184], 'ô': [124, 184], C: [138, 184], P: [138, 199], B: [138, 168],
    W: [124, 215], T: [93, 200], e: [93, 200], 'ê': [1, 200], S: [124, 243],
    'è': [185, 230], 'é': [93, 210], 'ì': [1, 90], Q: [1, 65], l: [1, 45], m: [93, 220]
  },
  cropNames: {
    'à': 'niébé', 'â': 'pastèque', 'ê': 'jaxatu', 'î': 'bissap', 'ô': 'chou', 'û': 'mil', 'ž': 'arachide',
    T: 'tomate', Z: 'oignon', e: 'aubergine', C: 'carotte', P: 'pomme de terre', S: 'laitue',
    'è': 'gombo', 'é': 'piment', W: 'melon', 'ì': 'patate douce', Q: 'courge', B: 'haricot', l: 'maïs', m: 'menthe'
  },
  gaeste: {
    ...WID_ALLE(['b', 'M', 'K', 'R', 'L', 'E', 'F', 'G', 'U', 'Y', 'D', 'N', 'J', 'X', 'A', 'H', 'V', 'I', 'c', 't', 's', 'h', 'u', 'j', 'q', 'ó', 'á', 'ú', 'ö', 'd', 'y', 'i', 'n', 'g', 'ü', 'a', 'f', 'r', 'o', 'p', 'ò', 'ù', 'ñ', 'ź', 'ĉ', 'õ', 'ã', 'ï', 'ç', 'ë', 'ŕ', 'đ', 'ć', 'k', 'v', 'w', 'x', 'z', 'O', 'ä', 'í', 'š'], 'Wächst in einem kühleren oder feuchteren Klima, hier zu heiß und zu trocken'),
    ...WID_ALLE(['apfel', 'birne', 'kirsche', 'zwetschge', 'kaki', 'yuzu', 'ume', 'pfirsich', 'maulbeere', 'capulin', 'olive', 'feige'], 'Braucht kühle Winterruhe, im Ferlo fällt nie Frost'),
    zitrone: 'Hier wächst stattdessen die kleine Limette (citron vert).', banane: 'Braucht deutlich mehr Wasser, als das Becken hergibt', avocado: 'Verträgt die trockene Hitze des Sahel nicht'
  },
  rankhilfen: ['spalier', 'pyramide'],
  water: {
    quellen: [{ k: 'becken', n: 'Wasserbecken', art: 'bach', foerder: 'keine', t: 'Wird nachts aus dem Tiefbrunnen gefüllt und morgens geteilt.' }],
    geraete: [
      { k: 'schlauch', n: 'Tropfschlauch', foerder: 'selbst', eff: 0.9, quellen: ['becken'] },
      { k: 'kanne', n: 'Gießkanne', foerder: 'hand', eff: 0.75, quellen: ['becken'] }
    ]
  },
  waterCap: 600, roofCatch: 0,
  huelle: { kasten: { farbe: 'dunkelholz' }, tunnel: { farbe: 'papier' }, haus: { form: 'rohr', farbe: 'dunkelholz' } },
  labels: {
    tank: 'Wasserbecken', tankPl: 'Wasserbecken', tankCrack: ' Der Schlauch hat ein Leck.', tankAus: 'aus dem Becken',
    tank2Add: 'Becken vergrößern', tank2Del: 'Becken verkleinern', huette: 1,
    giesser: ['Die Frauen der Gruppe haben gegossen', 'Die Gruppe gießt mit', 'Die Montagsgruppe', 'Gruppe gießt mit', 'Die Gruppe gießt, wenn es zu trocken wird', 'Gießen']
  },
  unkraut: {
    stark: 0.7,
    arten: [
      { n: 'Klettgras (cram-cram)', form: 'gras', c: 'ocker', von: 15, bis: 150, t: 'Kommt nach dem Regen überall hoch und klebt an den Kleidern.' },
      { n: 'Sand-Portulak', form: 'teppich', c: 'maigruen', von: 20, bis: 180, t: 'Hält die Feuchtigkeit im Sand und taugt als Tierfutter.' }
    ]
  },
  nutz: {
    ziege: { rasse: 'Sahel-Ziege', t: 'Schlank, genügsam, frisst auch Akazienschoten und Gartenreste.', zaun: 'draht', milch: 0.6, farben: [['creme', 'holz'], ['dunkelholz', 'creme']], namen: ['Korka', 'Yéro', 'Maimouna'] },
    huhn: { rasse: 'Dorfhuhn', t: 'Scharrt im Schatten der Akazien und pickt Körnerreste.', farben: [['ocker', 'dunkelholz', 'creme'], ['tinte', 'holz', 'creme']], ei: 'papier', stall: 'holz', zaun: 'draht', feind: 'Schakal', namen: ['Binta', 'Fatou', 'Aminata', 'Oumar', 'Aliou', 'Hawa'], leg: 0.45 }
  },
  pets: {
    arten: ['hund'],
    start: [{ sp: 'hund', n: 'Bilo', fur: 'braun', ears: 'steh', tail: 'ringel' }],
    def: { hund: { n: 'Bilo', fur: 'braun', ears: 'steh', tail: 'ringel' } },
    names: { hund: ['Bilo', 'Diao', 'Mody', 'Sidi', 'Kader', 'Gata'] }
  },
  names: { figur: ['Kumba', 'Penda', 'Aissata', 'Fatou', 'Mariama', 'Binta', 'Hawa', 'Aminata', 'Oumou', 'Dieynaba', 'Samba', 'Demba', 'Amadou', 'Mamadou', 'Mame', 'Yacine'] },
  pilze: ['termitomyces'],
  tiere: ['florfliege'],
  fauna: {
    bestaeuber: { k: 'biene', n: 'Sahel-Biene', pl: 'Bienen', a: 'Eine', d: 'Die', t: 'Besucht Akazien-, Mango- und Melonenblüten schon am frühen Morgen.' },
    laut: { k: 'cicala', n: 'Grille', pl: 'Grillen', a: 'Eine', d: 'Die', t: 'Zirpt in den warmen Nächten zwischen den Beeten und dem Stroh.' }
  },
  birds: [
    { k: 'senegalracke', n: 'Senegalracke', pl: 'Senegalracken', ro: ['wurm'], p: regYr(0.6, 0.5), wo: 'sitz', pt: 2, t: 'Türkisblaue Flügel, langer Schwanz. Wartet auf dem Zaunpfahl auf Heuschrecken.' },
    { k: 'weisskehlspint', n: 'Weißkehlspint', pl: 'Weißkehlspinte', ro: ['laus'], p: regYr(0.55, 0.65), wo: 'luft', pt: 2, t: 'Fängt Insekten im Flug und ruft hoch über den Akazien.' },
    { k: 'toko', n: 'Rotschnabeltoko', pl: 'Rotschnabeltokos', ro: ['wurm'], p: regYr(0.65, 0.6), wo: 'sitz', pt: 2, t: 'Laut und neugierig, hüpft auf dem Sand nach Käfern.' },
    { k: 'dotterweber', n: 'Dotterweber', pl: 'Dotterweber', ro: ['laus'], p: regYr(0.7, 0.65), wo: 'sitz', fh: 1, pt: 1, t: 'Webt hängende Nester aus Gras an die Äste der Akazien.' },
    { k: 'alektoweber', n: 'Alektoweber', pl: 'Alektoweber', p: regYr(0.55, 0.5), wo: 'sitz', fh: 1, pt: 1, t: 'Baut große Gemeinschaftsnester in die großen Bäume.' },
    { k: 'glanzstar', n: 'Rotbauchglanzstar', pl: 'Glanzstare', ro: ['wurm', 'beere'], p: regYr(0.75, 0.7), wo: 'boden', fh: 1, pt: 1, t: 'Schillert blau und rotbraun, immer im Trupp unterwegs.' },
    { k: 'palmtaube', n: 'Palmtaube', pl: 'Palmtauben', p: regYr(0.8, 0.8), wo: 'boden', fh: 1, pt: 1, t: 'Pickt Hirse- und Kuhbohnenkörner neben den Beeten.' },
    { k: 'kaptaeub', n: 'Kaptäubchen', pl: 'Kaptäubchen', p: regYr(0.6, 0.55), wo: 'boden', fh: 1, pt: 1, t: 'Winzige Taube mit sehr langem Schwanz auf den Sandwegen.' },
    { k: 'silberschn', n: 'Afrikasilberschnabel', pl: 'Silberschnäbel', p: regYr(0.65, 0.65), wo: 'boden', fh: 1, pt: 1, t: 'Kleiner Prachtfink in warmem Sandbraun.' },
    { k: 'goldsperling', n: 'Braunrücken-Goldsperling', pl: 'Goldsperlinge', p: regYr(0.55, 0.6), wo: 'sitz', fh: 1, pt: 1, t: 'Gelber Sperling, zieht in kleinen Schwärmen durch den Ferlo.' },
    { k: 'rotkopfwuerg', n: 'Rotkopfwürger', pl: 'Rotkopfwürger', ro: ['laus'], p: regMon([10, 11, 12, 1, 2, 3], 0.5, 0.05), wo: 'sitz', pt: 2, t: 'Wintergast aus Europa, sitzt gern auf den Dornzweigen.' },
    { k: 'russheck', n: 'Rußheckensänger', pl: 'Rußheckensänger', ro: ['laus'], p: regYr(0.5, 0.5), wo: 'boden', pt: 1, t: 'Hält den Schwanz hoch und sucht unter den Blättern.' },
    { k: 'rohrweihe', n: 'Rohrweihe', pl: 'Rohrweihen', p: regMon([11, 12, 1, 2, 3], 0.45, 0), wo: 'luft', pt: 3, t: 'Kreist im Winter still über dem Weideland.' },
    { k: 'kuhreiher', n: 'Kuhreiher', pl: 'Kuhreiher', ro: ['wurm'], p: regYr(0.7, 0.75), wo: 'boden', pt: 1, t: 'Folgt den Buckelrindern an die Tränke und pickt aufgescheuchte Insekten.' },
    { k: 'upupa', n: 'Wiedehopf', pl: 'Wiedehopfe', ro: ['wurm'], p: regYr(0.4, 0.35), wo: 'boden', pt: 2, t: 'Sucht mit langem Schnabel im lockeren Sand.' }
  ],
  birdCalls: [{ k: 'toko', p: 1.3 }, { k: 'glanzstar', p: 1.2 }, { k: 'palmtaube', p: 1.0 }, { k: 'senegalracke', p: 0.8 }, { k: 'weisskehlspint', p: 0.8 }, { k: 'dotterweber', p: 0.9 }],
  amb: [{ k: 'pumpe', p: 0.8 }, { k: 'rinder', p: 0.7 }, { k: 'esel', p: 0.5 }, { k: 'moerser', p: 0.6 }, { k: 'trockenwind', p: 0.8 }, { k: 'grille', p: 0.9 }],
  music: {
    voice: 'hoddu', scale: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9],
    progs: [[0, 4, 5, 4], [0, 3, 4, 0], [5, 4, 3, 0]],
    rootOff: -2, bpmScale: 0.92, densScale: 0.85, takt: 8, zweit: 2,
    weisen: [
      { n: 'Matin au puits', ak: [0, 4, 5, 4], m: '0 . 2 4 5 . 4 . | 2 . 0 - 0 . 2 . | 4 . 5 7 5 . 4 . | 2 . . - 4 . 2 . | 5 . 4 2 0 . 2 . | 4 . . - 2 . 0 . | 2 . 4 2 0 . - . | 0 . . . - - - -' },
      { n: 'Thé sous l’acacia', ak: [0, 3, 4, 0], m: '4 . 5 4 2 . 0 . | 2 . 4 . 5 . - . | 7 . 5 4 2 . 4 . | 5 . . - 4 . 2 . | 0 . 2 4 2 . 0 . | 2 . . - - . 4 . | 5 . 4 2 0 . 2 . | 0 . . . - - - -' },
      { n: 'Retour des troupeaux', ak: [5, 4, 3, 0], m: '5 . 4 2 4 . 5 . | 7 . . - 5 . 4 . | 2 . 4 5 4 . 2 . | 0 . . - 2 . 4 . | 5 . 7 5 4 . 2 . | 4 . 2 0 2 . - . | 0 . 2 4 2 . 0 . | 0 . . . - - - -' }
    ]
  },
  gefaess: { beet: 'weidenkorb', baum: 'sack' },
  werkzeug: 'terrakotta', well: 'oelschoepf', scheuche: 'sonnenhut',
  chr: {
    hats: ['kopftuch', 'stroh', 'kappe', 'fischer', 'keiner'],
    regen: { farbe: 'indigo', schnitt: 'matte', stiefel: 'dunkelholz' },
    def: { skin: 4, hair: 1, hairC: 0, top: 0, topArt: 'hemd', over: 'keins', overC: 0, pants: 'rock', pantsC: 2, boots: 0, bootArt: 'sandale', hat: 'kopftuch', extra: 'keins' },
    pool: {
      skin: [3, 4, 5],
      hair: [0, 1, 2, 3, 4, 10, 11, 12, 14],
      hairC: [0, 1, 4],
      top: [0, 1, 2, 3, 4, 5],
      topArt: ['hemd', 'tee'],
      over: ['keins', 'keins', 'schuerze', 'leinen'],
      overC: [0, 1, 2, 3, 4, 5],
      pattern: ['uni', 'uni', 'streifen', 'karo'],
      pants: ['rock', 'rock', 'hose', 'shorts'],
      pantsC: [0, 1, 2, 3, 5],
      boots: [0, 2, 3, 5],
      bootArt: ['sandale', 'stiefel'],
      hat: ['kopftuch', 'kopftuch', 'stroh', 'fischer', 'kappe', 'keiner'],
      extra: ['keins', 'keins', 'halstuch', 'guertel'],
      f: ['Kumba', 'Penda', 'Aissata', 'Fatou', 'Mariama', 'Binta', 'Hawa', 'Aminata', 'Oumou', 'Dieynaba'],
      m: ['Samba', 'Demba', 'Amadou', 'Mamadou'],
      nb: ['Mame', 'Yacine'],
      mPants: ['hose', 'shorts'],
      mHat: ['keiner', 'kappe', 'stroh', 'fischer'],
      mOver: ['keins', 'keins', 'leinen'],
      mBeard: ['keiner', 'keiner', 'stoppel', 'vollbart'],
      nbPants: ['hose', 'rock', 'shorts'],
      nbHat: ['keiner', 'kopftuch', 'stroh', 'fischer'],
      nbOver: ['keins', 'keins', 'leinen']
    }
  },
  frei: { n: 'Ferlo', was: ['rank:pyramide', 'komp:miete'] },
  gesten: S.gesten.filter((g) => g.k !== 'phone'), // 2010 gab es in Widou noch keinen Handyempfang
  pause: {
    n: 'Tee unter der Akazie', kopf: 'Ataaye in drei Runden', ort: ['bank', 'schwelle'], heiss: ['bank', 'schwelle'], regen: ['schwelle'], schatten: 30, dauer: [20, 45],
    essen: ['niebe', 'wassermelone', 'beignet'], trinken: ['ataaye', 'tufam'],
    sprueche: ['Fad ataaye!', 'Ndaa kaas maa.', 'Mi haarii.', 'Jam tan.', 'Hannde ne wuli no feewi.', 'Dabbunde arii.']
  },
  farben: {
    liste: ['creme', 'lehm', 'holz', 'indigo', 'ocker', 'meer', 'schiefer', 'oliv', 'waldgruen', 'maigruen', 'zinnober', 'altrosa'],
    horizont: 'lehm',
    ui: { ton: 'creme', akzent: 'indigo', gut: 'waldgruen', gold: 'ocker', wasser: 'meer' },
    abstrakt: { farben: ['creme', 'lehm', 'indigo', 'ocker'], rasen: 'lehm', horizont: 'creme' },
    kleid: { top: ['creme', 'indigo', 'zinnober', 'ocker', 'altrosa', 'maigruen'], pantsC: ['indigo', 'holz', 'schiefer', 'oliv', 'ocker', 'zinnober'], boots: ['holz', 'schiefer', 'lehm', 'ocker', 'indigo', 'zinnober'] }
  },
  ground: { soil: [TOPF.lehm, TOPF.holz], path: TOPF.sand, lawn: { spr: TOPF.lehm, sum: TOPF.maigruen, aut: TOPF.ocker, win: TOPF.lehm } },
  scene: { hemi: [TOPF.creme, TOPF.lehm], sun: TOPF.ocker },
  patina: { moos: 0.5, flechte: 0.1 }, // Moos und Flechten mit den Jahren (29z-alter.js)
  props: { dielen: [TOPF.holz, TOPF.lehm, TOPF.dunkelholz], wallStones: [TOPF.lehm, TOPF.sand, TOPF.holz], barrel: TOPF.indigo, scareCoats: [TOPF.indigo, TOPF.zinnober], scareHats: [TOPF.stroh, TOPF.ocker] },
  deko: {
    holzbank: { form: 'matte', n: 'Sitzmatte', c: TOPF.stroh, c2: TOPF.indigo },
    gelbebank: { n: 'Bank aus Ästen', c: TOPF.holz, c2: TOPF.ocker },
    brunnen: { n: 'Wasserbecken', c: TOPF.indigo, c2: TOPF.meer },
    kuebel: { n: 'Tonschale', c: TOPF.terrakotta, c2: TOPF.lehm }
  },
  view: { az: 135 }, // Startkamera: von Südosten, freie Sicht auf Beete, Bäume und Matte
  edge: {},
  gelaende: {},
  start: { w: [12, 16], d: [10, 14], beete: [3, 5], baeume: [2, 5], abstand: 0.5, weg: 0.6, suedfrei: true },
  g0: () => ({
    name: 'Widou Thiengoly', loc: 'widou',
    lawn: { w: 14, d: 12 },
    paths: [[1.5, -4.5, 0.8, 9.2], [-4.8, 2.2, 9.2, 0.8]],
    beds: [
      { id: 'b1', name: 'Niébé', type: 'boden', x: 3.8, z: -3.4, h: 0.12, rows: ['àààà', 'àààà'] },
      { id: 'b2', name: 'Bissap', type: 'boden', x: 3.8, z: -1.2, h: 0.12, rows: ['îîîî', 'ââââ'] },
      { id: 'b3', name: 'Jaxatu', type: 'boden', x: 3.8, z: 1.0, h: 0.12, rows: ['êêêê', 'èèèè'] },
      { id: 'b4', name: 'Pépinière', type: 'boden', x: 3.8, z: 3.2, h: 0.12, rows: ['ZZZZ', 'TTTT'] }
    ],
    trees: [
      widBaum('mango', 'boukodi', 'saemling', -5.2, -2.6),
      widBaum('orange', 'locale', 'veredelt', -3.0, -2.6),
      widBaum('jujube', 'jaabi', 'saemling', -5.2, 0.2),
      widBaum('limette', 'citronvert', 'saemling', -3.0, 0.2)
    ],
    heap: { x: 5.4, z: -4.8 },
    shed: { x: -4.6, z: 4.5, kit: { wall: 'holz', roof: 'pult', cover: 'well', door: 'einfach', win: 'kein', col: { wall: TOPF.holz, roof: TOPF.lehm, door: TOPF.dunkelholz, frame: TOPF.ocker } } },
    deko: [{ k: 'holzbank', x: -0.6, z: 2.6, r: 0 }, { k: 'brunnen', x: -1.0, z: -4.6, r: 0 }]
  }),
  beetDe: { 'Niébé': 'Kuhbohnen', 'Bissap': 'Hibiskus & Melonen', 'Jaxatu': 'Bittere Aubergine & Okra', 'Pépinière': 'Saatbeet' },
  ziel: 'Teil das Wasser mit den Herden und leg jeder Frau der Gruppe einen Korb hin.',
  intro: [
    ['Willkommen in Widou Thiengoly', 'Ferlo, Senegal, 2010. Ein Frauengarten am Südrand der Sahara. Alle Arbeit gehört der Gruppe, und die Ernte wird gerecht geteilt.'],
    ['Eine Nacht Wasser', 'Das Becken füllt sich nachts aus dem Tiefbrunnen. Morgens teilst du es zwischen Beeten und Tränke. Die Herden danken es mit Mist.']
  ],
  momente: [
    [10, 'Erster Regen'],
    [45, 'Bäume pflanzen'],
    [100, 'Saat aus Dakar'],
    [160, 'Bissap pflücken'],
    [255, 'Mangoblüte'],
    [310, 'Die lange Hitze']
  ],
  feste: [
    { d: 45, n: 'Tag der Bäume', bau: ['fahnen'], farben: ['waldgruen', 'ocker'], t: 'Die Gruppe setzt junge Akazien an den Zaun und gießt jeden Setzling gemeinsam.', say: 'Ko golle mawɗe.' },
    { d: 72, n: 'Korité (Ende des Fastens)', gross: true, bau: ['wimpel', 'tafel'], farben: ['indigo', 'zinnober', 'ocker'], kleid: { n: 'Festkleid', an: { topArt: 'hemd', pattern: 'uni', hat: 'kopftuch' } }, t: 'Neue Stoffe, gemeinsames Essen und Tee in drei Runden.', say: 'Jam ñalli e mon!', dank: 'A jaaraama!' },
    { d: 140, n: 'Tabaski', gross: true, bau: ['tafel', 'laternen'], farben: ['creme', 'zinnober', 'indigo'], t: 'Die Großfamilie trifft sich, es wird geteilt und bis in den Abend erzählt.', say: 'Bisimilla! Joodo!', dank: 'Mi haarii.' },
    { d: 215, n: 'Großer Teiltag', bau: ['wimpel', 'melonen'], farben: ['ocker', 'maigruen'], t: 'Zwiebeln, Kohl und Tomaten sind reif: Jede Frau nimmt ihren gleichen Korb mit.', say: 'Un panier pour chacune.' }
  ],
  nbPause: 9,
  besuch: { zaun: 12 }, // Alle holen hier Wasser, da schaut ständig jemand vorbei
  haendler: undefined, zug: undefined,
  nachbarn: [
    { id: 'kumba', n: 'Kumba', wer: 'Vorsitzende der Montagsgruppe, zählt die Körbe', ab: 0, mag: ['à', 'Z', 'T', 'ô'], t: 'Sie hält die Gruppe zusammen und achtet darauf, dass jeder Korb gleich voll ist.',
      dank: [{ art: 'samen', k: 'à' }, { art: 'samen', k: 'Z' }, { art: 'samen', k: 'T' }],
      say: { gruss: ['Jam waali?', 'Jam ñalli e mon!', 'On travaille ensemble.'], wunsch: ['Il manque du niébé.', 'On partage au panier ?'], danke: ['A jaaraama!', 'Un panier pour chacune.'] },
      chr: { skin: 4, hair: 1, hairC: 0, topArt: 'hemd', top: 1, over: 'keins', overC: 0, pants: 'rock', pantsC: 0 } },
    { id: 'penda', n: 'Penda', wer: 'Großmutter, erzählt von Hirse und alten Tümpeln', ab: 0, mag: ['û', 'ž', 'î', 'â'], t: 'Sie kennt noch die alten Hirsegerichte von vor der großen Dürre 1972/73.',
      dank: [{ art: 'samen', k: 'û' }, { art: 'samen', k: 'ž' }, { art: 'samen', k: 'î' }],
      say: { gruss: ['Jam tan.', 'Bisimilla! Joodo!'], wunsch: ['As-tu du mil ?', 'Du bissap pour le thé ?'], danke: ['Mi haarii.', 'A jaaraama!'] },
      chr: { skin: 4, hair: 2, hairC: 3, topArt: 'hemd', top: 4, over: 'keins', overC: 0, pants: 'rock', pantsC: 2 } },
    { id: 'demba', n: 'Demba', wer: 'Brunnenwächter mit Heft am Wasserturm', ab: 2, mag: ['ê', 'è', 'C', 'W'], t: 'Er führt Buch über die Pumpe und öffnet morgens den Schieber fürs Becken.',
      dank: [{ art: 'samen', k: 'ê' }, { art: 'samen', k: 'è' }, { art: 'samen', k: 'W' }],
      say: { gruss: ['Ndiyam nani.', 'No mbaɗ-ɗaa e liggey?'], wunsch: ['Un peu de jaxatu ?', 'De la carotte fraîche ?'], danke: ['A jaaraama!', 'Bien noté dans le cahier.'] },
      chr: { skin: 4, hair: 0, hairC: 0, topArt: 'hemd', top: 3, over: 'keins', overC: 0, pants: 'hose', pantsC: 1 } },
    { id: 'aissata', n: 'Aissata', wer: 'Kommt mit dem Eselkarren aus einem Lager', ab: 3, mag: ['â', 'î', 'P', 'B'], t: 'Sie fährt weite Wege in die Lager und bringt Nachrichten vom Dienstagsmarkt.',
      dank: [{ art: 'samen', k: 'â' }, { art: 'samen', k: 'P' }, { art: 'samen', k: 'B' }],
      say: { gruss: ['Jam ñalli e mon!', 'Mardi, jour de louma !'], wunsch: ['De la pastèque pour la route ?', 'Un peu de bissap ?'], danke: ['Yaa tawoy jam!', 'A jaaraama!'] },
      chr: { skin: 4, hair: 1, hairC: 0, topArt: 'hemd', top: 2, over: 'keins', overC: 0, pants: 'rock', pantsC: 3 } },
    { id: 'samba', n: 'Samba', wer: 'Hirte, bringt Mist von der Herde', ab: 3, mag: ['à', 'm', 'l', 'Q'], t: 'Er zieht mit den Buckelrindern zur Tränke und tauscht Mist gegen frische Blätter.',
      dank: [{ art: 'samen', k: 'm' }, { art: 'samen', k: 'Q' }, { art: 'samen', k: 'l' }],
      say: { gruss: ['Jam waali?', 'Merci pour l’eau.'], wunsch: ['De la menthe pour l’ataaye ?', 'Des fanes pour les chèvres ?'], danke: ['A jaaraama!', 'Merci, les vaches.'] },
      chr: { skin: 4, hair: 0, hairC: 0, topArt: 'hemd', top: 0, over: 'keins', overC: 0, pants: 'hose', pantsC: 2 } }
  ],
  erinnern: {
    satz: ['Tes {k} de l’année dernière ! On en parle encore.', 'Je me souviens encore de tes {k}.', 'Personne n’a des {k} comme toi.'],
    gericht: 'plats partagés sous l’acacia',
    wort: { 'à': 'niébés', 'â': 'pastèques', 'ê': 'jaxatu', 'î': 'bissap', 'ô': 'choux', 'û': 'mil', 'ž': 'arachides', T: 'tomates', Z: 'oignons', C: 'carottes', P: 'pommes de terre', 'è': 'gombos', B: 'haricots', m: 'menthe' }
  },
  kultNamen: { 'à': 'Kuhbohne (ñebbe)', 'î': 'Bissap (Roselle)', 'ê': 'Jaxatu', 'û': 'Perlhirse (gawri)', 'ž': 'Erdnuss', 'â': 'Wassermelone', 'ô': 'Kohlkopf' },
  pflText: {
    'à': { l: 'Vigna unguiculata', h: 'Westafrika', t: 'Auf Pulaar ñebbe. Die wichtigste Regenzeit-Frucht im Ferlo: Blätter und Schoten geben Kraft, und die Wurzeln düngen den Sandboden.' },
    'î': { l: 'Hibiscus sabdariffa', h: 'Westafrika', t: 'Aus den roten Kelchen entsteht der tiefe Bissap-Trank; die jungen Blätter kochen mit Okra und Erdnuss in der Soße.' },
    'û': { l: 'Cenchrus americanus', h: 'Sahel', t: 'Auf Pulaar gawri. Ältere erinnern sich, wie das ganze Dorf Hirse für Couscous und ñiiri anbaute, bevor der Reis kam.' },
    'ê': { l: 'Solanum aethiopicum', h: 'Westafrika', t: 'Kleine gerippte, bittere Auberginen. Sie vertragen die Hitze im Sahel deutlich besser als europäische Sorten.' },
    'â': { l: 'Citrullus lanatus', h: 'Afrika', t: 'Wächst mit dem Regen über den Sand und spendet in der heißen Zeit viel Wasser.' },
    'ž': { l: 'Arachis hypogaea', h: 'Südamerika, seit 1600 im Senegal', t: 'Die Hülsen reifen unter dem lockeren Sand. Grundlage für domoda, mbahaal und ngalakh.' },
    'è': { t: 'Im Ferlo oft getrocknet und in Scheiben für die Soßen der langen Trockenzeit aufbewahrt.' }
  },
  buch: {
    rezepte: [
      ['Gemeinsam teilen', 'In Widou gibt es kein Geld im Spiel: Statt verbilligtem Verkauf und Tontine-Kasse legen alle Frauen gleiche Körbe zusammen und helfen sich reihum.'],
      ['Nachbarküchen', 'Einige Rezepte (domoda, mbahaal, laro) stammen aus den Nachbarregionen Gambia, Mali und Niger. Sie werden hier ebenso gekocht und sind als solche benannt.'],
      ['Sicherheit in der Küche', 'Getrocknete Kuhbohnen immer ganz durchkochen. Wasser für Bissap und Ataaye abkochen, Milch vor dem Säuern erhitzen.']
    ],
    freunde: [
      ['Über diesen Garten', 'Der echte Frauengarten in Widou Thiengoly wurde 2010 an der Grünen Mauer angelegt (Billen 2016). Die Beschreibungen stammen von 2013/2014 und 2019 (Alsobrook, Durand). Nach Dürren und Corona waren viele dieser Gärten 2023 weitgehend verfallen.'],
      ['So spricht man hier', 'Die Frauen sprechen untereinander Pulaar. Im Spiel stehen 18 belegte Sätze aus dem Peace Corps Pulaar Manual (1987); geprüft hat sie noch niemand aus dem Ferlo. Die übrigen Sprüche sind auf Französisch, der Amtssprache des Senegal.']
    ]
  },
  goals: [
    ['plan', 'Erster Regen', 'Ein Feld neu belegt'],
    ['ernte1', 'Erste Schoten', 'Das erste Gemüse ist reif'],
    ['korb', 'Erster Korb', 'Die erste Ernte im Korb'],
    ['folge', 'Kein leeres Beet', 'Eine Folgekultur angehängt'],
    ['tomate', 'Ernte in der Kühle', 'Die erste Tomate ist reif'],
    ['duenn', 'Platz zum Wachsen', 'Ein dichtes Beet ausgedünnt'],
    ['bienen', 'Blüte im Sand', 'Sechs Felder blühen gleichzeitig'],
    ['rezept1', 'Aus dem Topf', 'Genug für ein Gericht geerntet'],
    ['koch8', 'Gemeinsame Küche', 'Acht Gerichte der Gruppe gekocht'],
    ['kg10', 'Zehn Kilo', '10 kg in einem Jahr geerntet'],
    ['rezepte', 'Küche des Ferlo', 'Fünf Rezepte freigeschaltet'],
    ['vogel5', 'Erste Vögel', 'Fünf Vogelarten am Zaun gesehen'],
    ['vogel12', 'Vögel am Zaun', 'Zwölf Vogelarten in einem Jahr gesehen'],
    ['baum', 'Schatten pflanzen', 'Einen neuen Baum gepflanzt'],
    ['schnitt', 'Luft in der Krone', 'Einen Baum geschnitten'],
    ['obst1', 'Früchte der Bäume', 'Das erste Obst ist reif'],
    ['samen', 'Eigene Saat', 'Samen von acht Kulturen gesammelt'],
    ['korbT', 'Korb für die Gruppe', 'Tomaten selbst geerntet'],
    ['fleiss', 'Fleißige Hände', 'Vierzig Arbeiten im Garten erledigt'],
    ['besser', 'Schlauer Sand', 'Kompost oder Mist eingearbeitet'],
    ['nt_ei100', 'Volle Schale', 'Eier der Dorfhühner gesammelt'],
    ['tagebuch', 'Heft des Gartens', 'Einen Eintrag im Tagebuch geschrieben'],
    ['kg40', 'Volle Körbe', '40 kg in einem Jahr geerntet'],
    ['jahr2', 'Zweites Jahr', 'Ein ganzes Jahr in Widou gegärtnert'],
    ['jahr4', 'Schatten über der Matte', 'Vier Jahre im Ferlo gegärtnert']
  ],
  chapters: [
    ['Erster Regen', ['plan', 'ernte1', 'korb', 'bienen', 'vogel5']],
    ['Die Saat ist da', ['folge', 'tomate', 'duenn', 'rezept1', 'besser']],
    ['Körbe für alle', ['kg10', 'rezepte', 'koch8', 'fleiss', 'korbT']],
    ['Die lange Hitze', ['tagebuch', 'samen', 'nt_ei100', 'vogel12', 'kg40']],
    ['Bäume brauchen Jahre', ['baum', 'schnitt', 'obst1', 'jahr2', 'jahr4']]
  ],
  geschichte: {
    n: 'Die Montagsgruppe von Widou', ende: 'Großer Teiltag',
    fertig: 'Die Bäume werfen Schatten, die Körbe sind voll und die Herden finden Wasser.',
    warte: 'Die nächsten Beete reifen in der kühlen Zeit.',
    kapitel: [
      { auf: 'Juli 2010: Der Zaun steht, der Sand ist leer. Wir säen Kuhbohnen in den ersten Regen.', t: 'Die ersten Schoten sind reif.', zu: 'Der Garten lebt.', bau: ['fahnen'], sagt: [['Kumba', 'Jam waali? On est prêtes.'], ['Penda', 'Das Wasser macht den Sand weich.']] },
      { auf: 'Oktober: Die Saat aus Dakar ist angekommen. Jetzt beginnt die kühle Zeit.', t: 'Die ersten Tomaten und Zwiebeln reifen.', zu: 'Alle arbeiten Hand in Hand.', bau: ['wimpel'], sagt: [['Demba', 'Ndiyam nani!'], ['Aissata', 'Die Karren warten an der Tränke.']] },
      { auf: 'Januar: Alle vier Wochen ist Teiltag, jede Frau bekommt denselben Korb.', t: 'Zehn Kilo und fünf Gerichte sind zusammen.', zu: 'Auch die Lager draußen essen mit.', bau: ['tafel'], sagt: [['Kumba', 'Un panier pour chacune.'], ['Samba', 'Danke für den Rest fürs Vieh.']] },
      { auf: 'Das Jahr geht um: Bäume brauchen Geduld, jedes Jahr werden sie ein Stück höher.', t: 'Das zweite Jahr im Ferlo beginnt.', zu: 'Die Gruppe trägt den Garten weiter.', bau: ['laternen'], sagt: [['Penda', 'Fad ataaye!'], ['Kumba', 'A jaaraama!']] }
    ]
  },
  // 24 authentische Rezepte aus widou.txt (Abschnitt H)
  recipes: [
    ['niebesalat', 'Kuhbohnensalat (Ñebbe)', { 'à': 0.4, Z: 0.15, T: 0.2 }],
    ['thieboudieune', 'Thiébou Dieune', { 'ô': 0.5, C: 0.3, 'ê': 0.25, T: 0.25, Z: 0.15 }],
    ['ngurbaan', 'Ngurbaan (Hirse & Bissap)', { 'û': 0.25, 'î': 0.15, 'ž': 0.1 }],
    ['domoda', 'Domoda (Erdnusssoße)', { 'ž': 0.2, T: 0.25, Z: 0.15, C: 0.2 }],
    ['mbahaal', 'Mbahaal (Reis & Erdnuss)', { 'ž': 0.2, 'à': 0.15, 'î': 0.1 }],
    ['okrasosse', 'Okrasoße', { 'è': 0.4, Z: 0.15, T: 0.2 }],
    ['laro', 'Laro (Hirse & Bissap)', { 'û': 0.25, 'î': 0.15, 'ž': 0.1 }],
    ['hirsecouscous', 'Hirsecouscous mit Okra', { 'û': 0.3, 'è': 0.3, Z: 0.1 }],
    ['bohnensalat', 'Bohnensalat mit Karotte', { B: 0.35, C: 0.25, Lm: 0.1 }],
    ['ndambe', 'Ndambe (Kuhbohneneintopf)', { 'à': 0.4, Z: 0.2, T: 0.25 }],
    ['thiakry', 'Thiakry (Hirse & Milch)', { 'û': 0.25, Mg: 0.2 }],
    ['latchiri', 'Latchiri (Hirsecouscous)', { 'û': 0.3, 'à': 0.1 }],
    ['hirsebrei', 'Dünner Hirsebrei', { 'û': 0.25, Or: 0.15 }],
    ['baobabbrei', 'Hirsebrei mit Limette', { 'û': 0.25, Lm: 0.1 }],
    ['bissapsosse', 'Bissapblättersoße', { 'î': 0.3, Z: 0.15, 'ž': 0.1 }],
    ['blaettersosse', 'Blättersoße mit Erdnuss', { 'à': 0.25, 'ž': 0.2, Z: 0.1 }],
    ['tomatenzwiebel', 'Tomaten-Zwiebel-Soße', { T: 0.5, Z: 0.3, 'é': 0.05 }],
    ['bissapokra', 'Bissapblätter mit Okra', { 'î': 0.25, 'è': 0.3, Z: 0.1 }],
    ['niiri', 'Ñiiri mit Jaxatu-Soße', { 'û': 0.35, 'ê': 0.3, Z: 0.15 }],
    ['bissaptrank', 'Bissap-Getränk', { 'î': 0.2, m: 0.05, Lm: 0.1 }],
    ['ngalakh', 'Ngalakh', { 'û': 0.25, 'ž': 0.15, Or: 0.15 }],
    ['ataaye', 'Ataaye (Tee in drei Runden)', { m: 0.08 }],
    ['beignets', 'Beignets vom Markt', { 'û': 0.2, Mg: 0.2 }],
    ['erdnuesse', 'Geröstete Erdnüsse', { 'ž': 0.4, Lm: 0.08, 'é': 0.02 }]
  ],
  kueche: {
    niebesalat: [['400 g Kuhbohnen', '150 g Zwiebeln', '200 g Tomaten', '2 EL Öl, Limette, Salz'], ['Kuhbohnen gründlich und ganz durchkochen.', 'Zwiebeln und Tomaten fein würfeln.', 'Alles warm mit Öl und Limette mischen.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    thieboudieune: [['500 g Kohlkopf', '300 g Karotten', '250 g Jaxatu', '250 g Tomaten, 150 g Zwiebeln', '400 g Fisch, 400 g Reis'], ['Fisch mit Tomaten und Zwiebeln in Öl anbraten.', 'Gemüse im Sud weich kochen und herausnehmen.', 'Reis im kräftigen Gemüsesud garen.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    ngurbaan: [['250 g Perlhirse', '150 g Bissap', '100 g Erdnüsse', '1 l Wasser, Salz'], ['Wasser aufkochen und Hirsegrütze einrühren.', 'Geriebene Erdnüsse und Bissap zufügen.', 'Langsam zu einem dicken Brei köcheln.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    domoda: [['200 g Erdnussmus', '250 g Tomaten', '150 g Zwiebeln', '200 g Karotten, 800 ml Wasser'], ['Zwiebeln und Tomaten anschwitzen.', 'Erdnussmus mit Wasser glattrühren und aufkochen.', 'Karotten darin weich schmoren.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    mbahaal: [['200 g Erdnusspulver', '150 g Kuhbohnen', '100 g Bissap', '300 g Reis'], ['Kuhbohnen weich kochen.', 'Reis mit Bissap und Erdnusspulver dazugeben.', 'Bei kleiner Hitze ausquellen lassen.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    okrasosse: [['400 g Okra', '150 g Zwiebeln', '200 g Tomaten', '500 ml Wasser, Öl'], ['Okra in dünne Scheiben schneiden.', 'Zwiebeln und Tomaten in Öl dünsten.', 'Okra zugeben und 15 Minuten köcheln.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    laro: [['250 g Perlhirse', '150 g Bissapblätter', '100 g Erdnüsse', '1 l Wasser'], ['Hirse grob schroten und in Wasser kochen.', 'Bissapblätter und zerstampfte Erdnüsse einrühren.', 'Warm in einer Schüssel servieren.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    hirsecouscous: [['300 g Hirsegrieß', '300 g Okra', '100 g Zwiebeln', 'Salz, Wasser'], ['Hirsegrieß dämpfen, bis er locker ist.', 'Okra mit Zwiebeln zu einer Soße kochen.', 'Soße über den Couscous geben.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    bohnensalat: [['350 g grüne Bohnen', '250 g Karotten', '1 Limette', '2 EL Öl, Salz'], ['Bohnen gründlich durchkochen.', 'Karotten fein raspeln.', 'Mit Limettensaft und Öl anmachen.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf'],
    ndambe: [['400 g Kuhbohnen', '200 g Zwiebeln', '250 g Tomaten', '2 EL Öl, Gewürze'], ['Kuhbohnen über Nacht einweichen und weich kochen.', 'Zwiebeln und Tomaten anbraten.', 'Alles zusammen dicklich einköcheln.'], 'https://www.internationalcuisine.com/ndambe/'],
    thiakry: [['250 g Perlhirse', '400 ml Sauermilch (abgekocht/erhitzt)', '200 g Mango', '2 EL Zucker'], ['Hirse dämpfen und abkühlen lassen.', 'Erhitzte, abgekühlte Sauermilch süßen.', 'Mit Mangostücken mischen.'], 'https://www.internationalcuisine.com/thiakry/'],
    latchiri: [['300 g Hirsecouscous', '100 g Kuhbohnen', '500 ml Milch (erhitzt)', '120 ml Wasser'], ['Hirsecouscous in zwei Runden dämpfen.', 'Kuhbohnen getrennt gar kochen.', 'Mit erhitzter Milch servieren.'], 'https://www.my-gambia.com/mymagazine/traditional-recipe-latchiri/'],
    hirsebrei: [['250 g Perlhirsemehl', '1 l Wasser', '150 g Orange', 'Zucker nach Geschmack'], ['Wasser aufkochen und Hirsemehl einrühren.', '15 Minuten leicht köcheln lassen.', 'Mit Orangensaft abschmecken.'], 'https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/Gambia04082011.pdf'],
    baobabbrei: [['250 g Perlhirsemehl', '1 l Wasser', '1 Limette', '2 EL Zucker'], ['Brei glatt rühren und aufkochen.', 'Vom Herd nehmen und kurz quellen lassen.', 'Mit Limette und Zucker verfeinern.'], 'https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/Gambia04082011.pdf'],
    bissapsosse: [['300 g Bissapblätter', '150 g Zwiebeln', '100 g Erdnüsse', '300 ml Wasser'], ['Bissapblätter waschen und fein schneiden.', 'Mit Zwiebeln in Wasser weich kochen.', 'Erdnussmus einrühren und eindicken.'], 'https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/Gambia04082011.pdf'],
    blaettersosse: [['250 g Kuhbohnenblätter', '200 g Erdnussmus', '100 g Zwiebeln', '500 ml Wasser'], ['Blätter grob hacken und in Wasser garen.', 'Erdnussmus glattrühren und unterziehen.', '10 Minuten sanft köcheln.'], 'https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/Gambia04082011.pdf'],
    tomatenzwiebel: [['500 g Tomaten', '300 g Zwiebeln', '1 Chili', '3 EL Öl, Salz'], ['Zwiebeln in Öl goldgelb schmoren.', 'Tomaten und Chili fein geschnitten zugeben.', 'Offen einkochen, bis die Soße sämig ist.'], 'https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/Gambia04082011.pdf'],
    bissapokra: [['250 g Bissapblätter', '300 g Okra', '100 g Zwiebeln', '300 ml Wasser'], ['Okra in Ringe, Bissapblätter in Streifen schneiden.', 'Zwiebeln andünsten und mit Wasser ablöschen.', 'Beides 12 Minuten sanft kochen.'], 'https://www.my-gambia.com/mymagazine/recipe_bissap-side-sauce/'],
    niiri: [['350 g Perlhirsemehl', '300 g Jaxatu', '150 g Zwiebeln', '1 l Wasser'], ['Hirsemehl in kochendes Wasser zu festem Brei rühren.', 'Jaxatu mit Zwiebeln zu einer würzigen Soße schmoren.', 'Gemeinsam aus der Schüssel servieren.'], 'https://fsi-languages.yojik.eu/languages/PeaceCorps/Pulaar-General/ED290339.pdf'],
    bissaptrank: [['80 g getrocknete Bissapkelche', '1,5 l abgekochtes Wasser', '150 g Zucker', 'Minze, Limettensaft'], ['Wasser abkochen und Kelche 20 Minuten ziehen lassen.', 'Durchseihen und Zucker einrühren.', 'Mit Minze und Limette kalt servieren.'], 'https://www.nkosiagro.com/blogs/culture-africaine/recette-bissap'],
    ngalakh: [['250 g Hirsegrieß', '125 g Erdnussmus', '125 g Zucker', '150 g Orange'], ['Hirsegrieß dämpfen und abkühlen lassen.', 'Erdnussmus mit Orangensaft und Zucker cremig rühren.', 'Alles locker vermengen.'], 'https://senego.com/ngalakh-senegalais-savourez-cette-recette-traditionnelle-de-paques-aux-arachides-et-millet_1537912.html'],
    ataaye: [['15 g grüner Tee', '700 ml abgekochtes Wasser', '60 g Zucker', 'frische Minze'], ['Erste Runde stark und bitter aufgießen.', 'Zweite Runde mit mehr Zucker und Minze.', 'Dritte Runde süß und aus der Höhe eingießen.'], 'https://au-senegal.com/ataya-le-the-a-la-menthe-a-la-senegalaise,12392.html'],
    beignets: [['200 g Hirsemehl', '200 g Weizenmehl', '300 ml Wasser', '100 g Zucker, Öl zum Ausbacken'], ['Mehl, Zucker und Wasser zu glattem Teig rühren.', 'Kleine Kugeln in heißem Öl goldbraun backen.', 'Warm mit reifer Mango essen.'], 'https://au-senegal.com/beignets-dougoup,15786.html'],
    erdnuesse: [['400 g Erdnüsse (ungeschält oder roh)', '1 Limette', '1 Prise Salz', '1 kleiner Chili nach Geschmack'], ['Erdnüsse in einer trockenen Pfanne unter Rühren goldbraun rösten.', 'Warm mit Salz und fein gehacktem Chili mischen.', 'Mit Limettensaft beträufeln und gemeinsam knabbern.'], 'https://www.alimenterre.org/system/files/2024-10/RECETTES%20CUISINE%20version%20revue.pdf']
  },
  // 159/159 SAYS: 18 bestätigte Pulaar-Sätze (Peace Corps 1987) + Französisch (mit mehreren Varianten)
  moodLine: { dry: 'ndiyam alaa.', cold: 'hannde ene jaangi.', hot: 'hannde ne wuli.', wet: 'trop d’eau.', hungry: 'a faim de fumier.', sick: 'a besoin de soin.', aphid: 'a des pucerons.', hurt: 'est grignotée.', pee: 'sent le chien.', weedy: 'trop d’herbes.', lush: 'bien vert !', ripe: 'prêt à cueillir !' },
  treeMoodLine: { dry: 'ndiyam alaa.', cold: 'hannde ene jaangi.', bloom: 'en fleurs !', heavy: 'lourd de fruits.', sick: 'a besoin de soin.', ripe: 'les fruits sont mûrs !', dense: 'besoin de lumière.' },
  treeSay: { mango: 'Le manguier', orange: 'L’oranger', jujube: 'Le jujubier', limette: 'Le citronnier' },
  bedSay: '{x}',
  listSep: ' et ',
  bloomMsg: { bloom: 'La première fleur s’ouvre.' },
  say: {
    cover: ['On couvre un peu.', 'Un peu d’ombre ne fait pas de mal.'], empty: ['Ndiyam alaa.', 'Il faut attendre la nuit.'], mend: ['Plus une goutte perdue.', 'Voilà, le tuyau est réparé.'], poop: ['Merci, les vaches.', 'Du bon fumier pour le sable.'],
    net: ['On protège la récolte.', 'Contre les oiseaux.'], twigs: ['Du petit bois.', 'Pour le feu du thé.'], nest: ['Pour les oiseaux.'], water: ['Ndiyam nani.', 'Goutte à goutte, ça suffit.', 'Le sable avait soif.'],
    spray: ['Un peu de soin ce soir.', 'Pas en plein soleil.'], comp: ['Du bon fumier pour le sable.', 'Ça nourrit bien la terre.'], leaf: ['Des feuilles pour le paillage.', 'Bien couvert contre le vent.'],
    braun: ['Les feuilles sèchent.', 'Trop de chaleur aujourd’hui.'], kwasser: ['Ndiyam nani.', 'L’eau est arrivée !'], weed: ['Ça, c’est pour la chèvre.', 'Les chèvres vont aimer.'], slug: ['Hop, dehors.'],
    tie: ['Bien attaché contre le vent.', 'Prêt pour le vent sec.'], fleece: ['Protégé pour la nuit.'], turn: ['On retourne le tas.', 'Ça respire mieux.'],
    roof: ['À l’ombre sous le toit.'], cut: ['Une petite taille.', 'Plus de lumière.'], plant: ['Allez, la pluie arrive.', 'Une graine, une promesse.', 'Bien en place dans le sable.'], clear: ['On fait de la place.', 'Prêt pour la suite.'],
    pile: ['Bien rangé.'], done: ['A jaaraama.', 'Ça, c’est fait.', 'Bien travaillé !'], pre: ['Les semis partent !', 'Tout doucement dans la pépinière.'],
    Tcut: ['On éclaire la couronne.'], Tthin: ['Moins de fruits, plus beaux.'], TwaterT: ['Ndiyam nani.', 'Pour les jeunes arbres.'],
    Tdisc: ['La cuvette est prête.', 'Pour garder l’eau de pluie.'], Tstuetz: ['Bien soutenu.'], Tsturmobst: ['On ramasse avant les chèvres.'],
    TnetT: ['Protégé des oiseaux.'], TmulchT: ['La paille garde la fraîcheur.', 'Bon pour les racines.'], TfleeceT: ['Contre le vent sec.'],
    Tband: ['En place.'], Tleim: ['Prêt.'], Tfall: ['On ramasse les fruits.'], Trake: ['Tout est propre.'],
    Tmumien: ['On enlève les fruits secs.'], Tmonilia: ['Mieux vaut retirer ça.'], Tgraft: ['Bien greffé.'], Treiser: ['Les jeunes rameaux.'],
    tool_leiter: ['L’échelle est prête.'], tool_spaten: ['Ko golle mawɗe.', 'Encore un petit coin.'], tool_gabel: ['Pour aérer le sable.'],
    tool_rechen: ['On nivelle le sable.'], tool_vlies: ['Pour l’ombre.'], tool_kasten: ['La caisse à outils.'],
    tool_schlauch: ['Goutte à goutte, ça suffit.', 'Économisons chaque goutte.'], tool_kanne: ['Ndiyam nani.', 'Un peu d’eau fraîche.'], tool_schirm: ['Un peu d’ombre.'],
    tool_maeher: ['Pas de pelouse ici.'], pick: ['Un panier pour chacune.', 'La récolte est belle !', 'A jaaraama.'], pet_own: ['Jam waali?', 'Jam tan.'], pet_dog: ['Viens, Bilo.', 'Bon chien, Bilo.'],
    build_go: ['Njehen!', 'On commence !'], build_wait: ['Il faut attendre un peu.'], rute: ['Le sable est sec.'], schutt: ['On dégage.'],
    schutt_weg: ['C’est propre.'], form_bau: ['Un nouveau lit !'], jauche: ['Bonne nourriture pour les plantes.'],
    wald_pflanz: ['Un arbre pour l’ombre.', 'Dans quelques années, on sera bien en dessous.'], huelle_bau: ['Un abri léger.'], hauf: ['On butte les pommes de terre.'],
    hzu: ['Protégé du vent.'], vorh: ['Voilà le plan.'], vorh_frage: ['On commence ?'], build_weiter: ['On continue !'],
    build_done: ['A jaaraama.', 'Ça, c’est fait.'], pet: ['Un bon compagnon.'], th_gen: ['No mbaɗ-ɗaa e liggey?', 'Jam tan.', 'Quelle belle journée !'],
    th_rain: ['La pluie est là !', 'Enfin l’hivernage !'], th_hot: ['Hannde ne wuli no feewi.', 'Vite, à l’ombre !'], th_cold: ['Hannde ene jaangi no feewi.', 'Le matin est frais.'],
    th_spr: ['La saison fraîche arrive.', 'Dabbunde arii.'], th_sum: ['Hannde ne wuli no feewi.', 'N’oublions pas l’eau.'], th_aut: ['Dabbunde arii.', 'Enfin un peu de fraîcheur.'],
    th_win: ['Dabbunde arii.', 'La bonne saison des légumes.'], th_cat: ['Pas de chat ici.'], th_bee: ['Les abeilles travaillent.'],
    th_bird: ['Écoute les oiseaux.', 'Les tisserins chantent.'], th_mor: ['Jam waali?', 'Bonjour, mes petites plantes.'], th_eve: ['Yaa tawoy jam!', 'Le soir est doux.'], th_tall: ['Les arbres grandissent doucement.'],
    th_wet: ['Le sable a bien bu.', 'Humide et bon.'], th_phone: ['Pas de réseau ici en 2010.'], th_mowed: ['Tout est net.'],
    rast_ende: ['Njehen!', 'Retour au jardin !'], feed: ['À manger !'], scare: ['Ouste !'], deko: ['Joli !'], pond: ['Pas de mare ici.'],
    rinse: ['Ndiyam nani.'], boar_schaden: ['La chèvre est entrée !'], boar_weg: ['Allez, dehors !'],
    boar_zaun: ['La clôture tient bon.'], dig_corner: ['Bien retourné.'], bath: ['Un peu de fraîcheur.'], bath_move: ['Par ici.'],
    nt_bau: ['L’enclos est prêt.'], nt_da: ['Bienvenue !'], nt_runde: ['Jam ñalli e mon!', 'Tout va bien ?'], nt_ei: ['Les œufs du matin.'],
    nt_streicheln: ['Doucement.'], nt_frei: ['Allez !'], nt_rein: ['Tout est propre.'], nt_putz: ['Propre !'],
    nt_husch: ['Ouste !'], nt_fuchs: ['Attention aux chacals.'], nt_zaun: ['La clôture est vérifiée.'],
    nt_weide: ['De bonnes gousses.'], nt_schur: ['Voilà.'], nt_wolle: ['Bien rangé.'], nt_kaese: ['Prêt !'],
    nt_lock: ['Viens !'], nt_raupe: ['Pas ici.'], nt_laub: ['Des feuilles fraîches.'], nt_kokon: ['Bien.'],
    nt_seide: ['Bien.'], nt_flug: ['Bon vol !'], nt_fuehr: ['Par ici.'], nt_raum: ['En place.'], nt_honig: ['Bien sucré !'],
    nt_milben: ['On surveille.'], nt_futter: ['À table !'], nt_schwarm: ['Un essaim !'], nt_schwarm_weg: ['Parti !'],
    th_watch: ['Je regarde pousser.'], gh_waerme: ['Pas de serre ici.'], gh_licht: ['Le soleil suffit.'],
    gh_hummel: ['Les abeilles butinent.'], gh_pinsel: ['Doucement.'], gh_naehr: ['Ndiyam nani.'],
    gh_arm: ['Nos mains suffisent.'], gh_aus: ['Fermé.'], gh_topf: ['De l’eau fraîche.'],
    robo_neu: ['Pas de robot ici.'], robo_hallo: ['Jam tan.'], hydrant: ['Ndiyam nani.'], hyd_kuehl: ['Quelle fraîcheur !'],
    nb_gruss: ['Jam ñalli e mon!', 'Jam waali?', 'Bisimilla! Joodo!'], nb_dank: ['A jaaraama.', 'Merci beaucoup !'], bombe: ['Des graines partout !'],
    schoepf: ['Ndiyam nani.'], schoepf_da: ['Plein !'], axolotl: ['Pas de canal ici.'], dampf: ['Il fait assez chaud !'],
    markt_los: ['En route pour le marché !'], markt_da: ['Mardi, jour de marché.'], jacke_an: ['La nuit fraîchit.'],
    jacke_kalt: ['Hannde ene jaangi no feewi.'], jacke_aus: ['Hannde ne wuli no feewi.'], schneemann: ['Pas de neige ici !'],
    schneemann_da: ['Jam tan.'], schneeball: ['Pas de neige ici.'], dusche: ['Un peu d’eau fraîche !', 'Ça rafraîchit bien.'],
    baden: ['Quelle fraîcheur !'], abkuehl: ['Vite, à l’ombre !', 'Un peu d’eau sur les bras.']
  }
});
