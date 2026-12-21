// ---------- Papier-Puppen-Tiere: kubische Bézier-Grundformen (Etappe 3c-2) ----------
// Gleiche flache Papierschnitt-Bildsprache wie 00m2-puppe-formen.js (PUP_FORMEN).
// Logischer Raum: 128×96, Bodenlinie y = 90, Blick nach rechts (Spiegeln für links).
// Alle Teile sind lokale Pfade um ihren Gelenk- bzw. Mittelpunkt, damit Posen und
// regionale Presets (z. B. Dackel, Shiba, Fuchs, Kaninchen) ohne neuen Zeichencode entstehen.

const TIER_FORMEN = {
  // Basis-Körperteile (kubische Béziers, ohne Außenkontur)
  body: {
    // Gedrungener, freundlicher Hundekörper (Mittelpunkt 0,0)
    dog: 'M -29 -2 C -29 -13 -16 -16 2 -14 C 16 -12.5 29 -10 29 0 C 29 10 18 14 2 14 C -16 14 -29 10 -29 -2 Z',
    // Etwas schlankerer, weich gerundeter Katzenkörper (Mittelpunkt 0,0)
    cat: 'M -30 -1 C -30 -12 -14 -16 2 -14 C 18 -12 31 -9 31 1 C 31 11 19 14 1 14 C -16 14 -30 10 -30 -1 Z',
    // Aufrechte Sitz-Silhouette für Hund
    dogSit: 'M -20 18 C -23 2 -15 -19 -2 -23 C 10 -26 20 -12 20 8 C 20 20 10 24 -4 24 C -15 24 -19 22 -20 18 Z',
    // Aufrechte Sitz-Silhouette für Katze
    catSit: 'M -19 22 C -23 2 -14 -22 -1 -26 C 11 -29 19 -11 19 10 C 19 23 11 26 -3 26 C -14 26 -18 25 -19 22 Z',
  },
  // Helle Bauch- / Brustfläche (im Körper-Raum)
  belly: {
    dog: 'M -21 5 C -12 13 12 14 22 4 C 24 8 15 14 2 14 C -13 14 -22 10 -21 5 Z',
    cat: 'M -20 5 C -10 13 12 14 23 4 C 24 9 14 14 1 14 C -13 14 -22 10 -20 5 Z',
  },
  // Köpfe (Mittelpunkt 0,0; Schnauze zeigt nach +x)
  head: {
    // Weich gerundeter Hundekopf (leicht eckige Stirn + volle Backe)
    dog: 'M -14 -2 C -14 -11 -6 -14 3 -13 C 11 -12 15 -7 16 -1 C 16 7 10 12 1 12 C -9 12 -14 7 -14 -2 Z',
    // Weicher, leicht breiter Katzenkopf mit Pausbäckchen
    cat: 'M -15 0 C -15 -10 -8 -14 1 -14 C 10 -14 16 -9 16 0 C 16 8 10 13 0 13 C -10 13 -15 8 -15 0 Z',
  },
  // Schnauzen (relativ zum Kopfmittelpunkt)
  muzzle: {
    dog: 'M 6 -2 C 11 -4 20 -2 22 3 C 23 7 18 11 10 11 C 4 11 3 6 4 2 C 4 0 5 -1 6 -2 Z',
    cat: 'M 3 1 C 8 -2 16 0 17 5 C 18 9 13 12 7 12 C 2 12 0 8 1 4 C 1 2 2 1 3 1 Z',
  },
  // Ohren-Katalog (relativ zur Ohrbasis 0,0)
  ears: {
    // Spitze Stehohren (Shiba, Fuchs, Katze)
    steh: 'M -6 3 C -7 -5 -3 -15 -1 -17 C 1 -15 6 -6 6 2 C 2 5 -3 5 -6 3 Z',
    stehInner: 'M -3.5 1.5 C -4 -4 -2 -10.5 -0.8 -12 C 0.6 -10.5 3.5 -4.5 3.5 1 C 1 3 -1.8 3 -3.5 1.5 Z',
    // Weiche Hängeohren (Dackel, Spaniel, Mischling)
    klapp: 'M -5 -2 C -1 -5 4 -3 5 3 C 6 10 3 18 -2 19 C -6 19 -9 12 -8 4 C -8 1 -6 -1 -5 -2 Z',
    // Runde Ohren (Welpe, Bär, Maus)
    rund: 'M -6 2 C -8 -5 -5 -11 0 -11 C 5 -11 8 -5 6 2 C 3 5 -3 5 -6 2 Z',
    rundInner: 'M -3.5 1 C -4.5 -3 -2.5 -7 0 -7 C 2.5 -7 4.5 -3 3.5 1 C 1.5 2.5 -1.5 2.5 -3.5 1 Z',
    // Lange Ohren (Kaninchen)
    lang: 'M -4 2 C -7 -9 -5 -24 -1 -27 C 3 -24 6 -10 4 2 C 2 4 -2 4 -4 2 Z',
    // Weiche Katzenohren (etwas breitere Basis, leicht gerundete Spitze)
    katze: 'M -8 3 C -9 -6 -6 -16 -3 -19 C 0 -16 6 -8 8 1 C 3 5 -4 5 -8 3 Z',
    katzeInner: 'M -4.8 1.8 C -5.4 -4 -3.6 -10.5 -1.8 -12.5 C 0.2 -10.5 3.8 -5 4.8 0.8 C 1.8 3.2 -2.6 3.2 -4.8 1.8 Z',
  },
  // Ruten-Katalog (relativ zur Rutenwurzel 0,0; nach -x / oben)
  tails: {
    gerade: 'M 0 3 C -7 -2 -14 -12 -16 -24 C -16.5 -27 -13 -28 -11 -25 C -8 -14 -3 -5 3 -1 C 3 2 1.5 3.5 0 3 Z',
    buschel: 'M 1 3 C -9 1 -18 -8 -21 -21 C -22 -28 -15 -31 -11 -25 C -7 -19 -5 -9 3 -2 C 4 1 3 3.5 1 3 Z',
    stummel: 'M 1 3 C -4 4 -9 0 -9 -4 C -9 -8 -4 -9 1 -5 C 3 -3 3 1 1 3 Z',
    // Geschwungene Katzenrute (S-Kurve)
    katze: 'M 1 3 C -11 2 -21 -6 -20 -18 C -19.5 -25 -15 -32 -18 -37 C -19.5 -40 -14 -42 -11 -38 C -7 -32 -12 -24 -12 -17 C -12 -9 -5 -3 2 -1 C 4 1 3 3.5 1 3 Z',
  },
};
