// ---------- Regionen-Paket Japan (Gerüst, R7) ----------
// Nur Bild und Klang von R7 sind Japan; alles andere (Saatfenster, Vögel, Katzen, Haustiere, Wildtiere) kommt vorläufig von
// Süddeutschland. wip: in keinem Menü wählbar, nur über __api.switchRegion('jp'). Das Paket entsteht in REGDEF (siehe 14-regionen.js).
REGDEF.jp = (S) => ({
  ...S, wip: true, ownLook: true, n: 'Japan', gardenName: '東北の畑', loc0: 'tokio',
  // Hütte: dunkles Holz, Ziegel mit glatten Kanten (Kawara); Schiebetür und Veranda gibt es im Baukasten noch nicht
  shed: {
    wall: ['holz'], roof: ['sattel', 'pult'], cover: ['kawara', 'holz'], door: ['einfach'], win: ['kein', 'klein'],
    col: {
      wall: ['#4a3a2e', '#5a4636', '#3b2f27', null],
      roof: [null, '#3d3f42', '#5a5f66'],
      door: ['#3b2f27', '#5a4636', '#e9e1cf'],
      frame: ['#e9e1cf', '#3b2f27']
    },
    kit: { wall: 'holz', roof: 'sattel', cover: 'kawara', door: 'einfach', win: 'klein', col: { wall: '#4a3a2e', roof: null, door: '#3b2f27', frame: '#e9e1cf' } }
  },
  edge: 'bambus',
  // dunkle Erde, grauer Kies, Rasen eher Moos und Bodendecker
  style: 'papier',
  ground: { soil: ['#5e4636', '#664d3b'], path: '#c9c6bb', lawn: { win: '#9aab84', spr: '#8fc27a', sum: '#7fb06a', dry: '#b6bd84', aut: '#9fae78', side: '#5f8a4e' } },
  // Hintergrund: bewaldete Hügel mit Bambus, feuchtwarmer Dunst
  scene: {
    sky: ['#e5ece8', '#25302d'], hemi: ['#f6fbff', '#9aa088'], sun: '#fff6e6', hill: ['#7c9a74', '#2f4332'], haze: '#e8eee9',
    hills: [
      { d: 'M0 184 Q190 120 340 156 L510 108 L690 162 Q860 124 1000 168 L1000 300 L0 300 Z', fill: '#dce3e2', eve: '#262d48', win: '#d5dde2', rain: '#c8cfd1' },
      { d: 'M0 214 Q230 162 470 198 T880 172 L1000 194 L1000 300 L0 300 Z', fill: '#c4cfc4', eve: '#1e243a', win: '#c2ccd3', rain: '#b7c0be' },
      { d: 'M0 242 Q200 214 430 232 T1000 222 L1000 300 L0 300 Z', fill: '#adbca9', eve: '#171c2e', win: '#b2bdc4', rain: '#a7b0ae' },
    ],
  },
  // Regionale Requisitenfarben & Kopfbedeckungen (A1, P1, E18)
  props: { barrel: '#4c5e5a', barrelRim: '#2f3d3a', scareCoats: ['#243554', '#5c7066', '#a6653e'], scareHats: ['#dfc487', '#4c5e5a'] },
  chr: { hats: ['sugegasa'] },
  // Zikaden und Frösche im Sommer, ein Windspiel
  amb: [{ k: 'zikade', von: 180, bis: 250, p: 2 }, { k: 'frosch', von: 130, bis: 230, p: 1 }, { k: 'windspiel', von: 160, bis: 260, p: 1 }],
  // Regionale Musik: japanische Yo-Pentatonik, Quarten-/Quintenflächen, Koto-Zupf und Furin-Glocken
  music: {
    voice: 'jp',
    scale: [0, 2, 4, 5, 7, 9, 10],
    penta: [0, 2, 5, 7, 9],
    progs: [[0, 3, 4, 0], [0, 5, 3, 0], [3, 0, 5, 4], [0, 4, 3, 0]],
    rootOff: -2, bpmScale: 0.88, densScale: 0.78
  },
  // Regionale Vogelstimmen (CALLK): Uguisu (Japanischer Seidensänger im Frühling/Frühsommer) & Mejiro
  birdCalls: [
    { k: 'mejiro', p: 2 }, { k: 'chirp', p: 1.2 }, { k: 'scricciolo', p: 1 },
    { k: 'trill', p: 0.8 }, { k: 'uguisu', von: 65, bis: 210, p: 1.3 },
    { k: 'kuckuck', von: 'kuckuckVon', bis: 'kuckuckBis', p: 0.5 }
  ],
  // kein Spätfrost-Spruch mit Eisheiligen, dafür der Pflaumenregen
  say: { th_spr: { del: ['Nach den Eisheiligen dürfen die Tomaten raus.'], add: ['Bald kommt der Pflaumenregen.', 'Nach dem Pflaumenregen geht es erst richtig los.'] } }
});
