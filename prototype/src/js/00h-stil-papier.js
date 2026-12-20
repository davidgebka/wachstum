// ---------- Stil „papier“ (C2c, C3-1): Papierschnitt, leicht schattiert (Variante 12 aus docs/stil/c1-varianten) ----------
// Alle Farben stehen als Rollen in der Palette „papier“ (00i-papier-gruppen.js, erzeugt aus tests/stil/papier-zuordnung.json); der Stil und seine Gruppen
// nennen nur Rollen (@Rolle, siehe 00-stil.js). Andere Paletten können einzelne Rollen überschreiben (STYLE.palette.ueber). Gewählt über ?stil=papier.
STYLE.stile.papier = {
  palette: 'papier',
  defaultPalette: 'siebdruck', // flexibler Startentwurf (00l-paletten-labor.js); frei überschreibbar über ?palette= oder Menü Darstellung
  tierAn: true, // Tiere in Papierschnitt: Kleintiere und Hund (65b-tiere-papier.js, Daten 00k-tier-daten.js, C3-4)
  puppeAn: false, // alte vtracer-Gliederpuppe (64b-puppe.js) abgelöst durch native Bezier-Figur
  puppeNativ: true, // P1 (20.12.): offener Katalog (00n-puppe-katalog.js) + scharfe native 2D-Vektorfigur im Garten & Editor
  baum3d: true, // E14 (20.12.): Bäume wieder als klares mattes Low-Poly-3D statt flacher Karten
  hecke3d: true, // E14/F4 (20.12.): Hecken wieder als klares mattes Low-Poly-3D statt gestreckter Karten
  wieseRuhig: true, // ruhiger Negativraum statt 1.000 verstreuter Grasbüschel über dem Rasen
  bodenSchichten: true, // geschichtete Diorama-Platte (Rasen + helle Oberkante + dunkle Erdschicht)
  flacheTexturen: true, // keine verrauschten Holz-/Plankentexturen auf Schuppen/Kompost
  hillsAn: true, // W2 / E18: ferne Hügelsilhouetten aus dem aktiven Regionen-Paket (scene.hills)
  abendHimmel: true, // W1: Papier-Mond, dezente Sterne, Fenster-Leuchtschein und Glühwürmchen
  regenSchleier: true, // W1: leichter Regen-/Dunstschleier im Hintergrund bei Niederschlag
  moellardStil: true, // P2 (20.12.): kräftigere Früchte/Blüten & Blattfalten im Siebdruck-Stil ohne weiße Kante
  scheucheNativ: true, // O3 (20.12.): kleinere flache native 2D-Vogelscheuche (0,88 m) statt 1,5 m 3D-Block
  // Pakete der Region geben Boden und Szene vor und gewinnen sonst vor dem Stil; „paket“ setzt sich ausnahmsweise über sie (regF in 15-region.js).
  // Erde: dunkle Kohle für hohen Kontrast; Rasen je Jahreszeit
  paket: {
    ground: { soil: ['@Erde', '@Erde2'], path: '@Weg', lawn: { win: '@RasenWinter', spr: '@RasenFruehling', sum: '@RasenSommer', dry: '@RasenDuerr', aut: '@RasenHerbst', side: '@RasenRand' } },
    scene: { sky: ['@Himmel', '@Nacht'], hemi: ['@Weiss', '@Weiss'], sun: '@Weiss', hill: null, haze: null },
  },
  // Rollen für Rasen, Weg, Himmel, Licht (Rückfälle, falls ein Paket nichts vorgibt)
  rasenWinter: '@RasenWinter', rasenFruehling: '@RasenFruehling', rasenSommer: '@RasenSommer', rasenDuerr: '@RasenDuerr', rasenHerbst: '@RasenHerbst', rasenRand: '@RasenRand',
  weg: '@Weg', himmelTag: '@Himmel', himmelNacht: '@Nacht', hemiOben: '@Weiss', hemiUnten: '@Weiss', sonneLicht: '@Weiss',
  hemiStaerke: 0.45, sonneStaerke: 1, sonneStaerkeNacht: 0.14, hemiAbendMinus: 0.18, sonneAbendMinus: 0.58,
  hemiAbend: 0x5c5b8c, sonneAbend: 0xf2a679,
  regen: '@Wasser#', sonnenbahn: '@Y#', sonneStrahl: '@Y', sonneScheibe: '@Y',
  kompassGrund: '@C/0.92', kompassSchrift: '@K', schatten: '@SchattenTinte#',
  // E16 / F2 (20.12.): weiße Papierkante komplett AUS; reine Trennung über Flächenkontrast und Schatten
  papierschnitt: { an: false, staerke: 0,
    tiere: { schatten: '@PflanzenSchatten', schattenA: 0, versatz: [3.5, 4.5], kante: '@Papierkante/0', kanteBreit: 0 },
    puppe: { schatten: '@PflanzenSchatten', schattenA: 0, versatz: [0.016, -0.02], kante: '@Papierkante', kanteA: 0 } },
  // Handy (C3-6): Pixeldichte höchstens 1,5 und Schattenkarte 1024 (Radius 1.1) statt 2048
  licht: { schattenArt: 'karte', karteAlle: 90, karteRadius: 1.2, karteBias: -0.00025, karteNormalBias: 0.045, pixelMaxHandy: 1.5, karteGroesseHandy: 1024, karteRadiusHandy: 1.0 },
  // Variante 13: eine einzige kühle Überdruck-Schattenfarbe (@SchattenTinte) + organische Baumwollpapier-Textur
  nach: { an: true, korn: 0.028, kornArt: 'papier', stufen: 0, stufenTief: 1, ueberdruck: true, ueberdruckStaerke: 0.55, ueberdruckSchwelle: 0.24, schattenTon: [0.64, 0.56, 0.7], lichtTon: [1, 1, 1], sonnenFlaeche: true, brett: true, brettStufen: 0, brettSchatten: 0.45, brettBoden: 0.14 },
};
// Die Gruppen werden beim Laden der Module gelesen (const PFLC = STYLE.g(…)): der Stil muss schon jetzt feststehen, nicht erst in 15-region.js
if (STYLE.stile[STYLE.wahl]) STYLE.akt = STYLE.wahl;
