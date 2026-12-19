// ---------- Regionen-Paket Japan (Gerüst, R7) ----------
// Nur Bild und Klang von R7 sind Japan; alles andere (Saatfenster, Vögel, Katzen, Haustiere, Wildtiere) kommt vorläufig von
// Süddeutschland. wip: in keinem Menü wählbar, nur über __api.switchRegion('jp'). Das Paket entsteht in REGDEF (siehe 14-regionen.js).
REGDEF.jp = (S) => ({
  ...S, wip: true, n: 'Japan', loc0: 'tokio',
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
  style: 'klassisch',
  ground: { soil: ['#5e4636', '#664d3b'], path: '#c9c6bb', lawn: { win: '#9aab84', spr: '#8fc27a', sum: '#7fb06a', dry: '#b6bd84', aut: '#9fae78', side: '#5f8a4e' } },
  // Hintergrund: bewaldete Hügel mit Bambus, feuchtwarmer Dunst
  scene: { sky: ['#e5ece8', '#25302d'], hemi: ['#f6fbff', '#9aa088'], sun: '#fff6e6', hill: ['#7c9a74', '#2f4332'], haze: '#e8eee9' },
  // Zikaden und Frösche im Sommer, ein Windspiel
  amb: [{ k: 'zikade', von: 180, bis: 250, p: 2 }, { k: 'frosch', von: 130, bis: 230, p: 1 }, { k: 'windspiel', von: 160, bis: 260, p: 1 }],
  // kein Spätfrost-Spruch mit Eisheiligen, dafür der Pflaumenregen
  say: { th_spr: { del: ['Nach den Eisheiligen dürfen die Tomaten raus.'], add: ['Bald kommt der Pflaumenregen.', 'Nach dem Pflaumenregen geht es erst richtig los.'] } }
});
