// ---------- Stil „klassisch“: Figuren (C2b-3) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Werte und Schreibweise wie vorher im Code (Zeichenketten bleiben Zeichenketten, 0x-Zahlen bleiben Zahlen), damit der Look gleich bleibt.
// Die Schlüssel stehen je Quelldatei, aus der sie stammen; gleiche Werte mit gleichem Zweck teilen einen Schlüssel.
Object.assign(STYLE.stile.klassisch, {
  // Gärtnerin und Besucher: Haut, Haar, Kleidung, Hüte, Werkzeug und Gegenstände in der Hand
  figuren: {
    // Hauttöne, Haar-, Oberteil-, Hosen- und Stiefelfarben der Figur (die Stelle in der Liste wird gespeichert: nur hinten anhängen)
    chr: {
      skin: ['#f3d2b6', '#e2b48f', '#c98e64', '#9c6644', '#6e4630', '#4e3122'],
      hairC: ['#2b1d14', '#5a3a22', '#a8642e', '#d9b45a', '#9a9a9a', '#b8483a'],
      top: ['#d9773a', '#5a8f4e', '#3f6fa8', '#c9a227', '#b0546e', '#ece4d4'],
      pantsC: ['#3b4f6b', '#6b5a3b', '#4f6b3b', '#7a3b3b'],
      boots: ['#2f4a2a', '#c9a227', '#7a3b2a', '#333'],
    },
    // Wetterkleidung: Mäntel, Handschuhe, Schals (Schal je Wetterstufe)
    mantel: { regen: '#e9c53c', kalt: '#6f5a46' }, handschuh: '#b8483a', schal: ['#3f6fa8', '#c9553a', '#c9553a', '#b0546e', '#3f6fa8', '#5a8f4e'],
    // Blumen im Kranz
    kranzBlumen: ['#e0603f', '#f2c14e', '#f6f1e6', '#b0546e', '#f2c14e', '#e8902c', '#f6f1e6'],
    // 64-figur.js
    holz: '#b88a52', holzD: '#8a6638', stahl: '#9aa4a0', erde: '#7a5636', erdeH: '#93694a', blattGlanz: 'rgba(255,255,255,0.25)', rechenSpur: 'rgba(122,86,54,0.35)',
    krumeGelb: '#c9a24a', krumeGruen: '#a8c46a', krumeBraun: '#8a6a44', jackeGelb: '#e2b13c', zopfBand: '#e0603f', kranzZweig: '#4f7f45', stroh: '#e9c873',
    strohD: '#d4ad55', strohRille: 'rgba(160,120,50,0.35)', strohKopf: '#efd384', strohSchatten: 'rgba(160,120,50,0.16)', strohBand: '#c9553a', sonneRand: '#e4d0a8',
    sonneHut: '#f4e6c8', sonneBand: '#7fb0c9', sonneMohn: '#e0603f', sonneMitte: '#f2c14e', sonneWeiss: '#f6f1e6', bommel: '#f4efe4', bommelD: '#e6dfd0',
    bommelLicht: '#ffffff', kranzBlatt: '#5a8f4e', kranzMitte: '#c98a1f', hutSchatten: 'rgba(90,50,30,0.13)', bodenSchatten: 'rgba(40,30,20,0.18)',
    stiefelSohle: '#8a6438', stiefelGlanz: 'rgba(255,255,255,0.22)', stiefelSchatten: 'rgba(0,0,0,0.18)', jackeSaum: 'rgba(0,0,0,0.08)', karo: 'rgba(0,0,0,0.13)',
    seiteSchatten: 'rgba(0,0,0,0.10)', knieFleck: '#e8d48a', guertel: '#5a3e26', tascheLeder: '#8a6a44', schaufelHolz: '#b07f3e', schaufelStahl: '#9aa4a0',
    schereGriff: '#c9553a', schereKlinge: '#8f9a96', bindfaden: '#d8c690', bindfadenD: '#b8a670', halstuch: '#c9553a', halstuchPunkt: '#f6f1e6', pflueckApfel: '#c8323c',
    stiel: '#4b6b2a', leiterStange: '#7f8a86', leiterSprosse: '#c9553a', schlauch: '#3f8a4a', duese: '#e2a33a', wasserTropfen: 'rgba(120,180,220,0.85)',
    kanne: '#5f9a8a', kanneRand: '#78b2a2', wasserStrahl: 'rgba(120,180,220,0.55)', korbHenkel: '#a5763a', korbApfel: '#e0603f', korbBirne: '#7aa84e', korb: '#c8964f',
    korbBand: '#b07f3e', auge: '#2b2320', augeLicht: '#ffffff', wange: 'rgba(230,110,100,0.32)', mund: '#7a3b2a', brille: '#3a2a22', brezel: '#b5773a',
    brezelSalz: '#f0e6d0', radi: '#c8323c', radiWeiss: '#f4efe4', radiGruen: '#4b6b2a', brot: '#d9a65c', brotKruste: '#b8803c', brotKorn: '#f1d9a2',
    glas: 'rgba(238,224,176,0.95)', flaschenBecher: '#a8957a', saft: '#e0b14a', schaum: '#f6efd8', glasRand: '#b9ac8a', becherRand: '#8a7860', handy: '#2f3a40',
    handyHell: '#bfe3f0', handyDunkel: '#8fc4d8', kissen: '#f2f2ea', kissenD: '#dcdcd0', kissenOben: '#f4f4ee', kissenNaht: '#e0dfd2', kiste: '#a8794a',
    kisteDeckel: '#8a5f36', kisteLoch: '#3e2e20', decke: '#d4573f', deckeHell: '#ea7a5e', deckeCreme: '#f6efe2', stock: '#6b4a2e', brillenBein: '#6f7a76',
    brillenGriff: '#3f4a46', rucksack: '#5e8a6e', rucksackStreifen: '#c9d6cf', rad: '#3c3a36', radNabe: '#c8c2b0', kanneHenkel: '#4c8072',
  },
});
