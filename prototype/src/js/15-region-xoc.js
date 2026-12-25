// ---------- Regionen-Paket Xochimilco (Hochtal von Mexiko, 1490; Steckbrief und Quellen: docs/regionen/xochimilco.txt) ----------
// Beetstreifen im See (Chinampas): Schlamm vom Grund düngt und baut neues Land, das Wasser kommt von unten, das Boot bringt die Ernte zum Markt.
// Im Bau: Was hier noch fehlt, kommt aus dem Paket Süddeutschland (S).
REGDEF.xoc = (S) => ({
  ...S, wip: true, ownLook: true, n: 'Xochimilco', gardenName: 'Nochinan', loc0: 'xochimilco', jahr: 1490, welt: 'mesoamerika', robo: {}, sorten: undefined,
  can: { lawn: false, power: false, tap: false }, tanks: [], komposte: [], schlamm: { fahrt: 80, beet: 6, max: 320, t: 'Der Schlamm vom Grund des Kanals macht die Beete satt und wird zu neuem Land.' },
  markt: { n: 'Boot zum Markt', t: 'Jeden fünften Tag ist großer Markt in Tlatelolco. Geld gibt es keines: Körbe voller Ernte und Blumen gegen das, was hier nicht wächst.', alle: 5, platz: 12,
    waren: {
      salz: { n: 'Salz', preis: 4, t: 'Ein Kegel Salz vom brackigen Nordsee. Damit wird Fisch und Gemüse haltbar.', frei: [[2, 'deko:cuexcomatl']] },
      baumwolle: { n: 'Baumwolle', preis: 8, t: 'Aus dem warmen Tiefland. Reicht für neue Kleidung mit bunten Borten.', frei: [] },
      kakao: { n: 'Kakao', preis: 12, t: 'Bohnen von weit im Süden. Schaumig geschlagen ein Getränk für besondere Tage, und Kleingeld auf dem Markt.', frei: [] }
    },
    stufen: [[10, 'Das erste volle Boot', 'Am Kanal spricht sich herum, was hier wächst.'], [40, 'Ein fester Platz auf dem Markt', 'Wer Chili will, fragt jetzt nach dir.'], [100, 'Körbe für das ganze Viertel', 'Aus deinem Garten essen viele Familien.'], [220, 'Der Garten, den alle kennen', 'Wenn dein Boot kommt, machen die anderen Platz.']] },
  erweiterung: { n: 'Ein neuer Streifen im See', t: 'Neben den drei Beeten ist noch Platz im flachen Wasser. Pfähle, eine Matte aus Rohr und viel Schlamm: So wächst Land aus dem See.', seite: 'O', m: 4.8, bild: 'insel', wald: 'ahuejote',
    schritte: [['any', 3, 'Pfähle setzen, Rand flechten'], ['any', 2, 'Matte aus Rohr legen'], ['any', 4, 'Schlamm auffüllen', 240], ['any', 1, 'Weiden pflanzen']] },
  cats: [], hedges: [], trees: ['capulin', 'avocado'], wald: { ahuejote: {} }, waldMax: 8,
  crops: ['l', 'B', 'Q', 'T', 'é', 'õ', 'ã', 'ï', 'ç', 'ë', 'ŕ', 'ì', 'p', 'đ', 'ć', 'ĉ', 'ź', 'ñ'], rankhilfen: ['pyramide'], nutz: undefined, gesten: S.gesten.filter((g) => g.k !== 'phone'), water: { quellen: [{ k: 'kanal', n: 'Kanal', art: 'kanal', foerder: 'keine', t: 'Aus dem Kanal nebenan, mit der Schale geschöpft.' }], geraete: [{ k: 'kanne', n: 'Schale', foerder: 'hand', eff: 1, quellen: ['kanal'] }] },
  grund: { rasen: 'Jeder Fußbreit ist Beet oder Ufer.', strom: 'Es ist das Jahr 1490.', hahn: 'Das Wasser liegt gleich nebenan im Kanal.', speicher: 'Der Kanal ist immer voll.', kompost: 'Pflanzenreste gehen in den Kanal und kommen als Schlamm zurück.', hecken: 'Am Ufer stehen Weiden.', katzen: 'Hauskatzen gibt es in Amerika noch nicht.', baeume: 'Noch im Bau.' },
  g0: () => ({
    name: 'Nochinan', loc: 'xochimilco', lawn: { w: 14.4, d: 13.5 }, trees: [],
    shed: { x: -4.7, z: -5.05, kit: { size: 'mittel', wall: 'rohr', roof: 'sattel', cover: 'stroh', door: 'einfach', win: 'kein', col: { wall: TOPF.meer, roof: TOPF.papier, door: TOPF.indigo, frame: TOPF.tinte }, solar: 0 } },
    heap: { x: 6.2, z: -5.9 }, paths: [],
    wald: [[-6.3, 5.4], [-6.3, 3], [-6.3, 0.6], [-1.5, -0.1], [3.3, -0.1], [3.3, 5.4], [-6.75, -2.4]].map(([x, z], i) => ({ k: 'ahuejote', x, z, y: 2016 - (i * 3) % 4, d: 100 })),
    beds: [
      { id: 'I', name: 'Milpa', x: -4.65, z: 2.4, type: 'boden', h: 0.12, rows: ['.l..l..l', 'B..B..B.', '........', '.l..l..l', '...Q....', '........', '.l..l..l', 'B..B..B.', '........', '.l..l..l', '....Q...', '........'] },
      { id: 'II', name: 'Chilli', x: 0.1, z: 2.35, type: 'boden', h: 0.12, rows: ['é..é..é', '.......', '.......', 'é..é..é', '.......', '.......', '.T...T.', '.......', '.......', 'ñ.....ñ'] },
      { id: 'III', name: 'Xochitl', x: 4.9, z: 2.3, type: 'boden', h: 0.12, rows: ['ź.ź.ź.ź', '.......', 'ĉ.ĉ.ĉ.ĉ', '.......', 'ź.ź.ź.ź', '.......', 'ĉ.ĉ.ĉ.ĉ'] }
    ], deko: [{ id: 'd1', k: 'temazcal', x: 3.4, z: -5.55, r: 0 }, { id: 'd2', k: 'cuexcomatl', x: -1.6, z: -5.7, r: 0 }]
  }),
  shedStyle: 'xacalli',
  shed: { wall: ['rohr'], roof: ['sattel'], cover: ['stroh'], door: ['einfach'], win: ['kein'], col: { wall: [TOPF.meer, TOPF.papier, TOPF.terrakotta], roof: [TOPF.papier, TOPF.stroh, TOPF.altrosa], door: [TOPF.indigo, TOPF.papier], frame: [TOPF.tinte, TOPF.dunkelholz] }, kit: { size: 'mittel', wall: 'rohr', roof: 'sattel', cover: 'stroh', door: 'einfach', win: 'kein', col: { wall: TOPF.meer, roof: TOPF.papier, door: TOPF.indigo, frame: TOPF.tinte } } },
  start: undefined, view: { az: 135 }, edge: {}, house: undefined,
  gelaende: { kanal: { ufer: 5, streifen: 3.4, kanal: 1.4, rand: 0.7, farben: { land: 'tinte', pfahl: 'tinte', ruten: ['zinnober', 'ocker', 'terrakotta'], muster: true, steg: ['zinnober', 'terrakotta'], glanz: 'meer', boot: 'zinnober', innen: 'tinte', bug: 'ocker', dach: 'zinnober' } } },
  farben: {
    liste: ['papier', 'tinte', 'altrosa', 'indigo', 'meer', 'zinnober', 'ocker', 'dunkelholz', 'terrakotta', 'waldgruen', 'maigruen', 'stroh'],
    horizont: 'altrosa',
    abstrakt: { farben: ['papier', 'tinte', 'altrosa', 'indigo', 'meer', 'ocker'], rasen: 'ocker', horizont: 'altrosa' },
    ui: { ton: 'meer', akzent: 'zinnober', gut: 'waldgruen', gold: 'ocker', wasser: 'indigo' },
    kleid: { top: ['papier', 'stroh', 'altrosa', 'zinnober', 'indigo', 'ocker'], pantsC: ['papier', 'stroh', 'meer', 'indigo', 'zinnober', 'maigruen'], boots: ['dunkelholz', 'terrakotta', 'stroh', 'ocker', 'zinnober', 'tinte'] }
  },
  ground: { soil: [TOPF.dunkelholz, TOPF.tinte], path: TOPF.terrakotta, lawn: { win: TOPF.ocker, spr: TOPF.ocker, sum: TOPF.ocker, dry: TOPF.ocker, aut: TOPF.ocker, side: TOPF.zinnober } },
  scene: { sky: [TOPF.altrosa, TOPF.indigo], hemi: [TOPF.papier, TOPF.dunkelholz], sun: TOPF.papier, hill: [TOPF.altrosa, TOPF.indigo], haze: TOPF.papier, hills: [] }
});
