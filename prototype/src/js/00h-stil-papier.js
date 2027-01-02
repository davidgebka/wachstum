// ---------- Stil „papier“ (C2c, C3-1): Papierschnitt, leicht schattiert ----------
// Alle Farben stehen als Rollen in der Palette „papier“ (00i-papier-gruppen.js); der Stil und seine Gruppen
// nennen nur Rollen (@Rolle, siehe 00-stil.js). Andere Paletten können einzelne Rollen überschreiben (STYLE.palette.ueber).
Object.assign(STYLE.stil, {
  palette: 'papier',
  defaultPalette: 'basis20', // kanonische 20-Farben-Basispalette (00l-paletten-labor.js); frei überschreibbar in Menü Darstellung
  // Pakete der Region geben Boden und Szene vor und gewinnen sonst vor dem Stil; „paket“ setzt sich ausnahmsweise über sie (regF in 15-region.js).
  // Erde: dunkle Kohle für hohen Kontrast; Rasen je Jahreszeit
  paket: {
    ground: { soil: ['@Erde', '@Erde2'], path: '@Weg', lawn: { win: '@RasenWinter', spr: '@RasenFruehling', sum: '@RasenSommer', dry: '@RasenDuerr', aut: '@RasenHerbst', side: '@RasenRand' } },
    scene: { hemi: ['@Weiss', '@Weiss'], sun: '@Weiss' },
  },
  // Rollen für Rasen, Weg, Himmel, Licht (Rückfälle, falls ein Paket nichts vorgibt)
  rasenWinter: '@RasenWinter', rasenFruehling: '@RasenFruehling', rasenSommer: '@RasenSommer', rasenDuerr: '@RasenDuerr', rasenHerbst: '@RasenHerbst', rasenRand: '@RasenRand',
  weg: '@Weg', hemiOben: '@Weiss', hemiUnten: '@Weiss', sonneLicht: '@Weiss',
  hemiStaerke: 0.45, sonneStaerke: 1, sonneStaerkeNacht: 0.14, hemiAbendMinus: 0.18, sonneAbendMinus: 0.58,
  hemiAbend: MISCH.abendHimmel, sonneAbend: MISCH.abendSonne,
  schnee: TOPF.schnee, kompostRoh: '@B.d', kompostReif: '@ErdeNass.d', kompostRohNeu: '@B', akzent: '@R',
  regen: '@Wasser#', sonnenbahn: '@Y#', sonneStrahl: '@Y', sonneScheibe: '@Y',
  schatten: '@SchattenTinte#',
  // E16 / F2 (20.12.): weiße Papierkante komplett AUS; reine Trennung über Flächenkontrast und Schatten
  papierschnitt: { an: false, staerke: 0,
    tiere: { schatten: '@PflanzenSchatten', schattenA: 0, versatz: [3.5, 4.5], kante: '@Papierkante/0', kanteBreit: 0 },
    puppe: { schatten: '@PflanzenSchatten', schattenA: 0, versatz: [0.016, -0.02], kante: '@Papierkante', kanteA: 0 } },
});
