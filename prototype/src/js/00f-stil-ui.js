// ---------- Stil „klassisch“: Oberfläche (Farben, die in JS-Zeichenketten stehen) (C2b-3) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Werte und Schreibweise wie vorher im Code (Zeichenketten bleiben Zeichenketten, 0x-Zahlen bleiben Zahlen), damit der Look gleich bleibt.
// Die Schlüssel stehen je Quelldatei, aus der sie stammen; gleiche Werte mit gleichem Zweck teilen einen Schlüssel.
Object.assign(STYLE.stile.klassisch, {
  // Farben in HTML- und SVG-Bausteinen und Bildchen der Oberfläche; das CSS der Seite (shell.html) bleibt vorerst unberührt
  ui: {
    // 93-wiese.js
    iconGras: '#6f9a4e', iconBluete: '#f2c14e', iconWeiss: '#fff',
    // 84b-baumplatz.js
    iconStamm: '#8a6a4e', iconLaub: '#6e9e58', iconApfel: '#c8452f',
    // 83-cozy.js
    stimmungOk: '#5a9a4e', wasser: '#3f7fae', stimmungHunger: '#c99a27', erde: '#8a6a3c', stimmungEng: '#a3887a', stimmungLaus: '#6f8a2e', stimmungReif: '#d9773a',
    stimmungJung: '#7fae6a', stimmungSchnecke: '#9a7a5a', stimmungMarkiert: '#b48a4e', stimmungErholt: '#a3907a', stimmungGepflegt: '#3f9a6a', stimmungFrei: '#a89a7a',
    vlies: '#6f8aa0', stimmungBluete: '#d77f9f', stimmungSchwer: '#c0603a', stimmungDicht: '#6d7f3c', stimmungRuht: '#8f9aa6', weiss: '#fff', symbolGold: '#d9b23a',
    symbolKrank: '#6b4a2a', symbolLaus: '#8fbf3a', symbolSchnecke: '#c8ad74', symbolPflaster: '#e8d4b0', akzent: '#e0603f', stern: '#e8a83a', sternRand: '#d29529',
    korbBraun: '#c8964f', korbHenkel: '#a5763a', tonneIcon: '#3f6f7a', tonneIconHell: '#6f97a0', tonneIconStrich: '#2c5058', kulturStandard: '#8a9a6a',
    zweige: '#8a7a4e', netz: '#4f6a5a', schnecke: '#76806f', dach: '#5a6f7a', ertragMit: '#2f7d57', kulturKurz: '#9a8', symbolStiel: '#4f8a3e', bandWinter: '#b9c7cf',
    bandFruehling: '#a9cf8a', bandSommer: '#e3c65a', bandHerbst: '#dc9a5a', vorschauBoden: '#b9d69c',
    // 80-panel.js
    akzent: '#e0603f', kulturGrau: '#888', sonneIcon: '#e8a83a', wolkeIcon: '#9aa5ab', regenIcon: '#3a78c2', vlies: '#6f8aa0', wasser: '#3f7fae', erde: '#8a6a3c',
    schnecke: '#76806f',
    // 81-baum-panel.js
    kroneHerbst: '#c98a3e', kroneGruen: '#6e9e58', wiese: '#b9cf8e', stamm: '#8a6a4e', akzent: '#e0603f', astRuhe: '#7a5b40', baumTrieb: '#9c9a52',
    stimmungSchwer: '#c0603a', wasser: '#3f7fae', vlies: '#6f8aa0', wellpappe: '#a5763a', erde: '#8a6a3c', laub: '#8a7a3c', mumien: '#6b4a2a', scheibe: '#7a6a3c',
    mulch: '#9a7a3c', netz: '#4f6a5a', leim: '#6a7a3a', ertragOhne: '#b0546e', ertragMit: '#2f7d57', hotel: '#c99a27',
    // 82-editor.js
    kulturKurz: '#9a8', weiss: '#fff', akzent: '#e0603f', kulturHell: '#c8ad74',
    // 87-vorkultur.js
    kastenGlas: '#cfe3ef', kastenRahmen: '#8a7a62', kastenBoden: '#b9a27e', keimBoden: '#c9a874', keimStiel: '#6a8f4a', keimStiel2: '#5c8a46', keimTopf: '#c8693f',
    keimTopfRand: '#b35a33', hinweis: '#4d5d66', kulturStandard: '#8a9a6a', keimGruen: '#4f9a6a',
    // 88-sammeln.js
    kulturStandard: '#8a9a6a', ernteRot: '#c0503a', wasser: '#3f7fae', ertragMit: '#2f7d57', stamm: '#8a6a4e',
    // 86-tagebuch.js
    tagebuchGrau: '#ccc', tagebuchLeer: '#eee',
    // 88b-vogelbuch.js
    unbekannt: '#a7ae9f',
    // 89-fruchtfolge.js
    kulturStandard: '#8a9a6a',
    // 90-zeit.js
    radFruehling: '#cfe3b0', radSommer: '#f6dc8e', radHerbst: '#efc39a', radWinter: '#d7e0e8', akzent: '#e0603f', weiss: '#fff', wasser: '#3f7fae', ernteRot: '#c0503a',
    nachbarin: '#d9773a', wasserZeile: '#5d8fb8', wachsGruen: '#6f9a3c', warnung: '#b5552f', schnecke: '#76806f',
    // 85-spass.js
    kulturStandard: '#8a9a6a', ertragMit: '#2f7d57', stern: '#e8a83a', wunschKorb: '#86b84e',
    // 85h-strom.js
    stromErzeugt: '#e0a83a', stromGebraucht: '#5d7f9a',
  },
});
// Eine Stelle für alle Dateien: die Oberflächenfarben gelten für die Seite, nicht je Region
const UIC = STYLE.g('ui');
