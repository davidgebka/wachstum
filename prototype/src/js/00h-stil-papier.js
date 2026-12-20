// ---------- Stil „papier“ (C2c, C3-1): Papierschnitt, leicht schattiert (Variante 12 aus docs/stil/c1-varianten) ----------
// Alle Farben stehen als Rollen in der Palette „papier“ (00i-papier-gruppen.js, erzeugt aus tests/stil/papier-zuordnung.json); der Stil und seine Gruppen
// nennen nur Rollen (@Rolle, siehe 00-stil.js). Andere Paletten können einzelne Rollen überschreiben (STYLE.palette.ueber). Gewählt über ?stil=papier.
STYLE.stile.papier = {
  palette: 'papier',
  tierAn: true, // Tiere in Papierschnitt: Kleintiere und Hund (65b-tiere-papier.js, Daten 00k-tier-daten.js, C3-4)
  puppeAn: true, // die Gärtnerin ist die Vektorpuppe (64b-puppe.js, Daten 00j-puppe-daten.js, C3-3)
  // Pakete der Region geben Boden und Szene vor und gewinnen sonst vor dem Stil; „paket“ setzt sich ausnahmsweise über sie (regF in 15-region.js).
  // Erde: zwei fast gleiche Töne im Schachbrett (wie im Paket); Rasen je Jahreszeit
  paket: {
    ground: { soil: ['@Erde', '@Erde2'], path: '@Weg', lawn: { win: '@RasenWinter', spr: '@RasenFruehling', sum: '@RasenSommer', dry: '@RasenDuerr', aut: '@RasenHerbst', side: '@RasenRand' } },
    scene: { sky: ['@Himmel', '@Nacht'], hemi: ['@Weiss', '@Weiss'], sun: '@Weiss', hill: null, haze: null },
  },
  // Rollen für Rasen, Weg, Himmel, Licht (Rückfälle, falls ein Paket nichts vorgibt)
  rasenWinter: '@RasenWinter', rasenFruehling: '@RasenFruehling', rasenSommer: '@RasenSommer', rasenDuerr: '@RasenDuerr', rasenHerbst: '@RasenHerbst', rasenRand: '@RasenRand',
  weg: '@Weg', himmelTag: '@Himmel', himmelNacht: '@Nacht', hemiOben: '@Weiss', hemiUnten: '@Weiss', sonneLicht: '@Weiss',
  hemiStaerke: 0.4, sonneStaerke: 1, sonneStaerkeNacht: 0.1, hemiAbendMinus: 0.2, sonneAbendMinus: 0.6,
  regen: '@Wasser#', sonnenbahn: '@Y#', sonneStrahl: '@Y', sonneScheibe: '@Y',
  kompassGrund: '@C/0.9', kompassSchrift: '@K', schatten: '@K#',
  // Licht: echte, weiche Schattenkarte (nur bei Änderung neu gezeichnet, sonst alle 90 Bilder; Bildtafeln im Licht und mit Schatten, C3-2); Nachbearbeitung: Papierkorn, drei Flächenstufen nach Sonnenrichtung
  // Papierschnitt-Regler (53-papierschnitt.js, C3-6): an, staerke (Faktor 0 bis 2: Schattendeckkraft und Kantenbreite aller Maler); Grundwerte der Tiere (Einheiten der
  // Tafel, 128 Einheiten Breite = Katze) und der Puppe (Einheiten der Figurenhöhe 1); Pflanzen und Karten: pflanzen.papier
  papierschnitt: { an: true, staerke: 1,
    tiere: { schatten: '@PflanzenSchatten', schattenA: 0.3, versatz: [3.5, 4.5], kante: '@Papierkante/0.34', kanteBreit: 0.8 },
    puppe: { schatten: '@PflanzenSchatten', schattenA: 0.3, versatz: [0.016, -0.02], kante: '@Papierkante', kanteA: 0.34 } },
  // Handy (C3-6): Pixeldichte höchstens 1,5 und Schattenkarte 1024 (Radius 2) statt 2048 (Radius 3): halb so viele Pixel, kaum sichtbar
  licht: { schattenArt: 'karte', karteAlle: 90, pixelMaxHandy: 1.5, karteGroesseHandy: 1024, karteRadiusHandy: 2 },
  nach: { an: true, korn: 0.035, stufen: 3, stufenTief: 0.82, schattenTon: [0.64, 0.56, 0.7], lichtTon: [1, 1, 1], sonnenFlaeche: true, brett: true },
};
// Die Gruppen werden beim Laden der Module gelesen (const PFLC = STYLE.g(…)): der Stil muss schon jetzt feststehen, nicht erst in 15-region.js
if (STYLE.stile[STYLE.wahl]) STYLE.akt = STYLE.wahl;
