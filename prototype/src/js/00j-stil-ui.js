// ---------- Oberfläche: Farben, die in JS-Zeichenketten stehen ----------
// Bildchen, Balken und Gesichter der Oberfläche nennen ihre Farbe beim Zweck; hier steht, welcher Farbtopf-Name dahinter liegt. 15c-oberflaeche.js zieht sie
// auf die Palette der Region und hält Dunkles auf den Karten lesbar. Das CSS der Seite steht in shell.html.
STYLE.stil.ui = {
  weiss: '@Weiss', // Schrift und Zeichen auf farbigem Grund
  // Bildchen: Gras, Blüte, Baum
  iconGras: TOPF.waldgruen, iconBluete: TOPF.ocker, iconWeiss: TOPF.schnee, iconStamm: TOPF.holz, iconLaub: TOPF.waldgruen, iconApfel: TOPF.terrakotta,
  // Stimmung einer Pflanze (Gesichter auf den Karten)
  stimmungOk: TOPF.waldgruen, stimmungJung: TOPF.maigruen, stimmungGepflegt: TOPF.waldgruen, stimmungDicht: TOPF.waldgruen, stimmungLaus: TOPF.oliv,
  stimmungHunger: TOPF.bronze, stimmungMarkiert: TOPF.bronze, stimmungReif: TOPF.terrakotta, stimmungSchwer: TOPF.terrakotta, stimmungSchnecke: TOPF.holz,
  stimmungBluete: TOPF.altrosa, stimmungEng: TOPF.schiefer, stimmungErholt: TOPF.schiefer, stimmungFrei: TOPF.schiefer, stimmungRuht: TOPF.schiefer,
  // Zeichen auf den Karten
  symbolGold: TOPF.ocker, symbolKrank: TOPF.holz, symbolLaus: TOPF.blattgruen, symbolSchnecke: TOPF.lehm, symbolPflaster: TOPF.creme, symbolStiel: TOPF.waldgruen,
  stern: TOPF.ocker, sternRand: TOPF.bronze,
  // Aufgaben und Stoffe
  akzent: TOPF.terrakotta, wasser: TOPF.schieferblau, erde: TOPF.holz, vlies: TOPF.schiefer, netz: TOPF.waldgruen, schnecke: TOPF.schiefer, dach: TOPF.schieferblau,
  zweige: TOPF.bronze, mulch: TOPF.bronze, wellpappe: TOPF.bronze, laub: TOPF.oliv, leim: TOPF.oliv, mumien: TOPF.holz, scheibe: TOPF.dunkelholz, hotel: TOPF.bronze,
  astRuhe: TOPF.holz, baumTrieb: TOPF.oliv, hinweis: TOPF.indigo, warnung: TOPF.terrakotta, ernteRot: TOPF.terrakotta, nachbarin: TOPF.terrakotta,
  unbekannt: TOPF.schiefer,
  // Korb, Tonne, Baum
  korbBraun: TOPF.lehm, wunschKorb: TOPF.maigruen, tonneIcon: TOPF.schieferblau, tonneIconHell: TOPF.meer, tonneIconStrich: TOPF.indigo, stamm: TOPF.holz,
  kroneGruen: TOPF.waldgruen, kroneHerbst: TOPF.bronze, wiese: TOPF.maigruen, vorschauBoden: TOPF.maigruen,
  // Kulturen und Diagramme
  kulturStandard: TOPF.oliv, kulturKurz: TOPF.maigruen, kulturHell: TOPF.lehm, kulturGrau: TOPF.schiefer, ertragMit: TOPF.waldgruen, ertragOhne: TOPF.altrosa,
  wasserZeile: TOPF.schieferblau, wachsGruen: TOPF.waldgruen, stromErzeugt: TOPF.ocker, stromGebraucht: TOPF.schieferblau, tagebuchGrau: TOPF.sand,
  tagebuchLeer: TOPF.schnee,
  // Wetter und Jahreszeiten
  sonneIcon: TOPF.ocker, wolkeIcon: TOPF.schiefer, regenIcon: TOPF.schieferblau, bandWinter: TOPF.sand, bandFruehling: TOPF.maigruen, bandSommer: TOPF.ocker,
  bandHerbst: TOPF.lehm, radFruehling: TOPF.maigruen, radSommer: TOPF.ocker, radHerbst: TOPF.lehm, radWinter: TOPF.schnee,
  // Vorkultur
  kastenGlas: TOPF.schnee, kastenRahmen: TOPF.holz, kastenBoden: TOPF.lehm, keimBoden: TOPF.lehm, keimStiel: TOPF.waldgruen, keimStiel2: TOPF.waldgruen,
  keimGruen: TOPF.waldgruen, keimTopf: TOPF.terrakotta, keimTopfRand: TOPF.holz,
};
// Eine Stelle für alle Dateien: die Oberflächenfarben gelten für die Seite, nicht je Region
const UIC = STYLE.g('ui');
