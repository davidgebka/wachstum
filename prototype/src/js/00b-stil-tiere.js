// ---------- Stil „klassisch“: Tiere und Haustiere (C2b-2) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Tiernamen, Größen und Formmerkmale bleiben im Code, hier stehen nur Farben.
// Werte und Schreibweise wie vorher, damit der Look gleich bleibt (Canvas-Farben als Text, Materialfarben als Zahl).
Object.assign(STYLE.stile.klassisch, {
  // Kleintiere (62-tiere.js): Biene, Marienkäfer, Igel (auch eingerollt in 66-getier.js), Laubhaufen
  tiere: {
    bieneFluegel: 'rgba(255,255,255,0.75)', bieneLeib: '#f2b632', bieneStreifen: '#2b2620',
    kaeferKopf: '#1d1a18', kaeferRot: '#d8322a', kaeferPunkt: '#1d1a18',
    igelFell: '#6d5440', igelStachel: '#4b3a2c', igelSchnauze: '#c9a77f', igelAuge: '#222', igelSchatten: 'rgba(60,45,30,.35)',
    laubhaufen: [0x9c6a35, 0xb5793a, 0x8a5a2e, 0xc4893f],
  },
  // Getier (66-getier.js): Katze, Vögel, Schwalben, Hummel, Falter, Schnecke, Wurm, Haufen, Nistkasten, Futterhaus
  getier: {
    // Katze: Grundfell, Fell der Nachbarskatzen, Teile, die nicht zum Fell gehören
    katze: { fur: '#e3913f', dark: '#c2692a', light: '#f8e3c2', pink: '#ec9a92', eye: '#4b5d24', ink: '#5a3418' },
    katzenfelle: {
      luna: { fur: '#9a9fa6', dark: '#72777e', light: '#e2e4e6', pink: '#e0a2a0', eye: '#7aa04a', ink: '#3a3e44' },
      bo: { fur: '#3b3735', dark: '#2a2624', light: '#56504c', pink: '#9c6e6a', eye: '#d8bd3a', ink: '#111111', stripe: false },
      nala: { fur: '#f5f0e7', dark: '#d8d0c2', light: '#ffffff', pink: '#ec9a92', eye: '#6b8a3a', ink: '#5a3418', patch: ['#e3913f', '#3b3735'] },
      pesto: { fur: '#c9884a', dark: '#9e602c', light: '#f4e4c8', pink: '#e89a90', eye: '#6e8c3a', ink: '#4e2f18' },
      oliva: { fur: '#33312e', dark: '#22201d', light: '#545049', pink: '#9c6e6a', eye: '#d6be42', ink: '#141210', stripe: false },
      moka: { fur: '#f3ede2', dark: '#c9bea9', light: '#ffffff', pink: '#ec9a92', eye: '#5d7c38', ink: '#4a311c', patch: ['#b86434', '#332e2a'] },
      romeo: { fur: '#979ca2', dark: '#70757b', light: '#e5e7e9', pink: '#dca2a0', eye: '#78964e', ink: '#393d42' },
      chachamaru: { fur: '#cf7d3e', dark: '#9e5422', light: '#f6e4cb', pink: '#ec9a92', eye: '#6a8238', ink: '#4e2c14' },
      kinako: { fur: '#dfbe8f', dark: '#ba9462', light: '#faf1df', pink: '#e8a29c', eye: '#6f7e3c', ink: '#5a4326' },
      kuro: { fur: '#2e2d2c', dark: '#1e1d1c', light: '#4e4b48', pink: '#8e6460', eye: '#dfc242', ink: '#121110', stripe: false },
      momo: { fur: '#f6efe4', dark: '#d6c8b4', light: '#ffffff', pink: '#ec9a92', eye: '#6a853a', ink: '#543822', patch: ['#cf7d3e', '#2e2b29'] }
    },
    katzeGlanz: '#fff', katzeWange: 'rgba(236,120,120,.45)', katzeBart: 'rgba(90,52,24,.5)', katzeSchlaf: 'rgba(80,90,130,.75)', katzeKruemel: '#6b4a30',
    // Vögel: Farben je Art (Name, Größe und Formmerkmale stehen in BIRD in 66-getier.js), Auge, Beine, Flügelstrich
    voegel: {
      amsel: { body: '#2c2926', back: '#252220', belly: '#36312d', head: '#2c2926', beak: '#efa21b', ring: '#efa21b', tail: '#1f1d1b' },
      rotk: { body: '#8a7556', back: '#7c6a4c', belly: '#efe7d8', head: '#8a7556', face: '#e8743a', breast: '#e8743a', beak: '#3a2e24', tail: '#6f5d44' },
      meise: { body: '#8aa35a', back: '#7d9a4f', belly: '#f1d33a', head: '#22211f', cheek: '#fbfbf6', beak: '#2a2622', tail: '#5f7590', wing: '#6f86a3', stripe: '#22211f' },
      spatz: { body: '#8a6a4a', back: '#7a5a3c', belly: '#c9c3b6', head: '#9c6a44', cap: '#8c8f93', cheek: '#e6e2d8', bib: '#232120', beak: '#3a3530', wing: '#7b5636', bar: '#efe9dc', tail: '#6a4e34' },
      feldsp: { body: '#8a6a4a', back: '#7a5a3c', belly: '#d8d0c0', head: '#8a4a2a', cap: '#8a4a2a', cheek: '#f1ede4', dot: '#1d1b19', bib: '#232120', beak: '#2e2a26', wing: '#7b5636', bar: '#efe9dc', tail: '#6a4e34' },
      star: { body: '#2a2a33', back: '#26262e', belly: '#30303a', head: '#2a2c33', beak: '#e3c23a', wing: '#3c3a48', tail: '#22222a', spots: '#e9e3c6' },
      blaumeise: { body: '#9ab56a', back: '#8aa860', belly: '#f1d33a', head: '#f6f6f0', cap: '#3b7fd0', eye: '#1f3355', beak: '#2a2622', wing: '#4f86c8', bar: '#f6f6f0', tail: '#4f86c8' },
      elster: { body: '#16181c', back: '#16181c', belly: '#f5f5f2', head: '#16181c', beak: '#16181c', wing: '#22303f', bar: '#f5f5f2', tail: '#1d2a3a' },
      taube: { body: '#8d96a3', back: '#86909c', belly: '#b9a2a8', head: '#8d96a3', neck: '#f4f4f4', beak: '#e6c1a2', wing: '#7f8996', bar: '#eef0f2', tail: '#6d7682', leg: '#c97a7a' },
      kraehe: { body: '#1d1d21', back: '#19191c', belly: '#232328', head: '#1d1d21', beak: '#111113', wing: '#26262c', tail: '#151518', leg: '#1a1a1a' },
      buchfink: { body: '#c78a72', back: '#7a6a52', belly: '#ddb09a', head: '#c78a72', cap: '#6f86a3', beak: '#9aa4a8', wing: '#3a3a36', bar: '#f3f1ea', bar2: '#f3f1ea', tail: '#3a3a36' },
      gruenfink: { body: '#8aa040', back: '#7a8f3a', belly: '#b5c25a', head: '#8aa040', beak: '#d8b8a0', wing: '#6a7a3a', bar: '#f0d630', tail: '#5a6a34' },
      rotschw: { body: '#3a3a3e', back: '#4a4a50', belly: '#5a5a62', head: '#3a3a3e', face: '#18181a', beak: '#111', wing: '#3a3a40', bar: '#e8e8e4', tail: '#d8542e', vent: '#d8542e' },
      stieglitz: { body: '#c9a07a', back: '#b48e68', belly: '#efe7da', head: '#f4f2ee', cap: '#151515', mask: '#d6322e', beak: '#e8d6c0', wing: '#1c1c1c', bar: '#f2d32c', tail: '#1c1c1c' },
      moench: { body: '#8f8d86', back: '#8a877c', belly: '#cfcdc4', head: '#8f8d86', cap: '#1a1a1a', beak: '#2a2a2a', wing: '#7c7a70', tail: '#77756c' },
      kleiber: { body: '#7d93a8', back: '#7590a8', belly: '#e3a36a', head: '#7d93a8', cheek: '#f3efe6', eye: '#151515', beak: '#2b2b2b', wing: '#7590a8', tail: '#6a8095' },
      specht: { body: '#1a1a1a', back: '#1a1a1a', belly: '#efece6', head: '#f1eee8', cap: '#1a1a1a', nape: '#d42e2a', eye: '#1a1a1a', beak: '#2a2a2a', wing: '#1a1a1a', bar: '#f5f5f2', tail: '#1a1a1a', vent: '#d42e2a' },
      gimpel: { body: '#d8706e', back: '#8a8f98', belly: '#e07a6e', head: '#d8706e', cap: '#151515', beak: '#151515', wing: '#1c1c1c', bar: '#d8d8d8', tail: '#1c1c1c' },
      bergfink: { body: '#e89a4a', back: '#3a3028', belly: '#f3ece0', head: '#2a2420', beak: '#e8c46a', wing: '#2a2420', bar: '#e89a4a', tail: '#2a2420' },
      zeisig: { body: '#b7c43a', back: '#8c9a3a', belly: '#e9eab8', head: '#b7c43a', cap: '#151515', beak: '#c9b48a', wing: '#2a2f1e', bar: '#f0dd30', tail: '#2a2f1e' },
      gabbiano: { body: '#f2f2ee', back: '#b4bcc2', belly: '#ffffff', head: '#f5f5f2', beak: '#e8c436', wing: '#a8b2ba', bar: '#2b2e33', tail: '#f2f2ee', leg: '#d9b54a' },
      occhiocotto: { body: '#6e7378', back: '#5f6469', belly: '#e5e3dc', head: '#1c1c20', cheek: '#f2f2ee', ring: '#d63e2e', beak: '#26262a', wing: '#585d63', tail: '#242528' },
      upupa: { body: '#d48d56', back: '#c9804c', belly: '#efd7bc', head: '#d48d56', crest: '#df7b32', beak: '#362c26', wing: '#262321', bar: '#f5f2ea', bar2: '#f5f2ea', tail: '#262321', leg: '#826f60' },
      gruccione: { body: '#3c9aa0', back: '#c96f32', belly: '#56b5b0', head: '#9e4e2a', cap: '#c9a632', cheek: '#f2d34a', eye: '#18181a', beak: '#1c1c20', wing: '#3f8a78', tail: '#337a6c' },
      nebelkraehe: { body: '#9a9fa4', back: '#92979c', belly: '#a8adb2', head: '#1d1d21', beak: '#141418', wing: '#1e1f24', tail: '#191a1e', leg: '#1a1a1d' },
      italspatz: { body: '#8f6e4e', back: '#7d5c3e', belly: '#d8d2c6', head: '#823f2a', cap: '#823f2a', cheek: '#f4f1ea', bib: '#22201e', beak: '#332f2b', wing: '#7a5636', bar: '#efe9dc', tail: '#6a4e34' },
      scricciolo: { body: '#9c6844', back: '#8a5836', belly: '#c9ab88', head: '#966240', cheek: '#d8bf9e', eye: '#4a3020', beak: '#5c422c', wing: '#825232', bar: '#5c3c24', tail: '#7f4f30' },
      uguisu: { body: '#8e8a5c', back: '#7c784c', belly: '#d9d4b4', head: '#8e8a5c', cheek: '#c8c3a0', eye: '#1e1c18', beak: '#463d2c', wing: '#767248', tail: '#6e6a42' },
      mejiro: { body: '#7ea446', back: '#6e943a', belly: '#e8e4cc', head: '#7ea446', ring: '#f8f8f4', breast: '#e8e080', eye: '#1a1a16', beak: '#2d2d28', wing: '#5f8034', tail: '#5a7a30' },
      hiyodori: { body: '#7f848c', back: '#6f747c', belly: '#b9bcc2', head: '#8e929a', cheek: '#9c5c42', eye: '#1d1c1a', beak: '#262422', wing: '#656970', tail: '#585c62' },
      oruri: { body: '#2f65b5', back: '#245299', belly: '#f4f4f0', head: '#285ca8', face: '#1a1c22', beak: '#1c1d20', wing: '#245096', tail: '#1f4682' },
      kibitaki: { body: '#232428', back: '#1d1e22', belly: '#f0b832', head: '#202124', breast: '#eb9624', bar: '#f5f2e6', eye: '#111', beak: '#1a1a1d', wing: '#1e1f22', tail: '#1a1a1d' },
      mukudori: { body: '#5a5a5e', back: '#4d4d52', belly: '#c4c2ba', head: '#2d2c2e', cheek: '#efeee6', beak: '#e38832', leg: '#e38832', wing: '#4a4a4e', bar: '#f2f0e8', tail: '#3d3d42' },
      kisekirei: { body: '#7a848e', back: '#6e7882', belly: '#f0c832', head: '#7a848e', cheek: '#f2f0e8', beak: '#232426', wing: '#44464c', bar: '#f4f4f0', tail: '#282a2e' },
      hashibuto: { body: '#1a1a1e', back: '#151518', belly: '#202026', head: '#18181c', beak: '#0f0f12', wing: '#22222a', tail: '#141418', leg: '#17171a' },
      haeher: { body: TOPF.lehm, back: TOPF.bronze, belly: TOPF.stroh, head: TOPF.lehm, bib: TOPF.tinte, beak: TOPF.kohle, wing: TOPF.tinte, bar: TOPF.schieferblau, bar2: TOPF.schnee, tail: TOPF.tinte, vent: TOPF.schnee, leg: TOPF.bronze },
      tuerkent: { body: TOPF.sand, back: TOPF.sand, belly: TOPF.creme, head: TOPF.sand, neck: TOPF.tinte, beak: TOPF.kohle, wing: TOPF.lehm, tail: TOPF.schiefer, leg: TOPF.altrosa }
    },
    vogelAuge: '#111', vogelBein: '#6a5240', fluegelStrich: 'rgba(0,0,0,.18)',
    // Schwalben und Segler im Flug
    luft: { rauchschw: { back: '#1d2b52', wing: '#22305a', belly: '#f3efe6', throat: '#b8432e' }, mehlschw: { back: '#1d2b52', wing: '#22305a', belly: '#fbfbf8', rump: '#fbfbf8' }, segler: { back: '#3a3330', wing: '#2f2926', belly: '#3a3330', throat: '#a39a90' } },
    luftSchnabel: '#111', luftGlanz: '#fff',
    // Hummel
    hummelFluegel1: 'rgba(255,255,255,.75)', hummelFluegel2: 'rgba(255,255,255,.65)', hummelBein: '#222', hummelLeib: '#262320', hummelStreifen: '#f2c53a', hummelWeiss: '#f4efe6', hummelKopf: '#1d1b19',
    // Falter: Flügel innen, Flügel unten, Fleck je Art
    falter: { zitron: ['#f3df48', '#e9cf2c', null], pfau: ['#c4432e', '#a8372a', '#3b6fb0'], kohl: ['#f6f4ee', '#e9e6dc', '#2b2b2b'] },
    pfauRand: '#f2d05a', pfauPupille: '#111', pfauFleck: '#2a2a2a', zitronFleck: '#e07a2a', falterLeib: '#2b2520',
    // Schnecke
    schneckeLeib: '#c0622c', schneckeHaus: '#a9521f', schneckeWindung: '#8f4419', schneckeGlanz: 'rgba(255,230,200,.45)', schneckeFuehler: '#9a4a1c', schneckeAuge: '#7a3814',
    // Regenwurm
    wurmLoch: '#4e3a2a', wurmLeib: '#d98d88', wurmGurt: '#c46f6b',
    // Katzenhaufen mit Halmen
    haufenSchatten: '#5a4130', haufenBrocken: '#6e523b', haufen1: '#6f4a2d', haufen2: '#7b5434', haufen3: '#86603d', haufenGlanz: 'rgba(255,255,255,.3)', haufenHalm: 'rgba(120,140,90,.8)',
    // Nistkasten, Futterhaus, Reisig
    nistHolz: 0xa8794e, nistDunkel: 0x7a5636, nistLoch: 0x2a1d12,
    futterKorn: 0xc9a35a, futterPfahl: 0x8a6a48, futterSeil: 0x8a7a60, futterHolz: 0xa8794a, futterDunkel: 0x7a5233, reisig: 0x8a6a48,
    herz: '#e0603f',
  },
  // Haustiere: Fellfarben im Charaktermenü (16-haustiere.js), Hund und eigene Katze (67-hund.js, 67-haustiere.js)
  haustiere: {
    hundFell: { braun: ['#a8733f', '#7f5429', '#e9cfa6'], schwarz: ['#35302d', '#221e1c', '#8a7f78'], hell: ['#e8c993', '#c9a46a', '#f8ecd4'], gefleckt: ['#f3eee5', '#d6cdbf', '#ffffff', ['#5b4636', '#a8733f']],
    // schwarz-weiß wie Wolle: weißes Fell, schwarzer Kopf mit weißer Blesse (Stirnstreifen, 3. Eintrag = Fell hell), schwarzer Fleck über dem Rücken (4. Eintrag), Ohren und Beine dunkel, Knopffarbe als Verlauf (5.), Kopf (6.)
    schwarzweiss: ['#f6f3ec', '#2b2725', '#f6f3ec', ['#f6f3ec', '#2b2725'], 'linear-gradient(135deg,#2b2725 50%,#f6f3ec 50%)', '#2b2725'] },
    katzeFell: { weiss: '#f2eee6', getigert: '#e3913f', grau: '#9a9fa6', schwarz: '#3b3735', dreifarbig: '#e9a85a' },
    katzeWeiss: { fur: '#f2eee6', dark: '#d6cfc2', light: '#ffffff', pink: '#ec9a92', eye: '#6b8a3a', ink: '#5a4a40', stripe: false },
    schildPanzer: { oliv: ['#8a8a4a', '#4f5230', '#c9b86a'], braun: ['#8c5f3c', '#54361f', '#d2a560'], dunkel: ['#54483a', '#2f2820', '#a88f5a'] }, schildHaut: '#a89a5e', schildHautDunkel: '#7d7142',
    hundTinte: '#2a211c', hundGlanz: '#fff', hundZunge: '#c0504a', hundZungeFroh: '#e88a8a', hundKruemel: '#6b4a2e', sand: 0xd9c08a, loch: 0x4a3524, vorschauGras: '#b9d69c',
  },
});
