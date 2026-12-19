// ---------- Regionen-Paket Ligurien (Gerüst, R7) ----------
// Nur Bild und Klang von R7 sind Ligurien; alles andere (Saatfenster, Vögel, Katzen, Haustiere, Wildtiere) kommt vorläufig von
// Süddeutschland. wip: in keinem Menü wählbar, nur über __api.switchRegion('lig'). Das Paket entsteht in REGDEF, weil diese Datei
// alphabetisch vor 15-region-sued.js geladen wird (siehe 14-regionen.js). Ligurien ist flach, mit einer Trockenmauer am Rand.
REGDEF.lig = (S) => ({
  ...S, wip: true, n: 'Ligurien', loc0: 'genua',
  // Hütte: Bruchstein in Ocker und Rosa, Dach aus Mönch- und Nonnenziegeln, grüne Fensterläden (hier als grüner Fensterrahmen)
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
  // rotbraune Erde, heller Kies auf den Wegen, trockenerer Rasen
  style: 'klassisch',
  ground: { soil: ['#8a4f33', '#935838'], path: '#dccaa6', lawn: { win: '#aeb28d', spr: '#b3d08a', sum: '#b9c98f', dry: '#d6c98a', aut: '#b9b585', side: '#8fa56e' } },
  // Hintergrund: Olivenhänge über dem Meer, warmes Licht, leichter Dunst
  scene: { sky: ['#e3ece9', '#25302f'], hemi: ['#fff6e6', '#b09878'], sun: '#ffe9c4', hill: ['#a6b48e', '#3a4636'], haze: '#eef0e0' },
  // Möwen vom Meer, im Sommer Zikaden
  amb: [{ k: 'moewe', von: 1, bis: 366, p: 1 }, { k: 'zikade', von: 150, bis: 260, p: 2 }, { k: 'glocke', von: 1, bis: 366, p: 0.3 }],
  say: {}
});
