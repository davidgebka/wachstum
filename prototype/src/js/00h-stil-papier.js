// ---------- Stil „papier“ (VORLÄUFIG, C2c): Papierschnitt, leicht schattiert (Variante 12 aus docs/stil/c1-varianten) ----------
// Überschreibt nur Szene, Boden, Himmel, Licht und die Nachbearbeitung. Alle anderen Gruppen (Pflanzen, Tiere, Figuren, Bauten,
// Möbel, Oberfläche) erben „klassisch“; die volle Palettenzuordnung folgt in C3. Gewählt über ?stil=papier (00-stil.js).
// Palette der Variante 12 (P5, PP, SC in varianten.html): Rosa, Creme, Grün, Rot, Schwarz; dazu Gelb, Braun, Hautton, Blau (neu: Bu).
const PAPIER = { rosa: '#d98d96', creme: '#f2e4c2', gruen: '#2e6b22', rot: '#e3261c', schwarz: '#1c1716', gelb: '#e8ad2e', braun: '#8c5530', haut: '#f3c594', blau: '#3d6597', papier: '#f3e7c6', nacht: '#26211f' };
STYLE.stile.papier = {
  // Pakete der Region geben Boden und Szene vor und gewinnen sonst vor dem Stil; „paket“ setzt sich ausnahmsweise über sie (regF in 15-region.js)
  paket: {
    ground: { soil: [PAPIER.schwarz, '#2a2220'], path: PAPIER.creme, lawn: { win: PAPIER.creme, spr: PAPIER.rosa, sum: PAPIER.rosa, dry: '#d39761', aut: PAPIER.gelb, side: PAPIER.creme } },
    scene: { sky: [PAPIER.papier, PAPIER.nacht], hemi: ['#ffffff', '#ffffff'], sun: '#ffffff', hill: null, haze: null },
  },
  // Rollen für Rasen, Weg, Himmel, Licht (Rückfälle, falls ein Paket nichts vorgibt)
  rasenWinter: PAPIER.creme, rasenFruehling: PAPIER.rosa, rasenSommer: PAPIER.rosa, rasenDuerr: '#d39761', rasenHerbst: PAPIER.gelb, rasenRand: PAPIER.creme,
  weg: PAPIER.creme, himmelTag: PAPIER.papier, himmelNacht: PAPIER.nacht, hemiOben: '#ffffff', hemiUnten: '#ffffff', sonneLicht: '#ffffff',
  hemiStaerke: 0.4, sonneStaerke: 1, sonneStaerkeNacht: 0.1, hemiAbendMinus: 0.2, sonneAbendMinus: 0.6,
  regen: 0x3d6597, sonnenbahn: 0xe8ad2e, sonneStrahl: PAPIER.gelb, sonneScheibe: PAPIER.gelb,
  kompassGrund: 'rgba(242,228,194,0.9)', kompassSchrift: PAPIER.schwarz, schatten: 0x1c1716,
  // Licht: echte, weiche Schattenkarte; Nachbearbeitung: Papierkorn, drei Flächenstufen nach Sonnenrichtung
  licht: { schattenArt: 'karte' },
  nach: { an: true, korn: 0.035, stufen: 3, stufenTief: 0.82, schattenTon: [0.64, 0.56, 0.7], lichtTon: [1, 1, 1], sonnenFlaeche: true },
};
