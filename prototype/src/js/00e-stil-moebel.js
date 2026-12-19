// ---------- Stil „klassisch“: Möbel und Dekor (C2b-3) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Werte und Schreibweise wie vorher im Code (Zeichenketten bleiben Zeichenketten, 0x-Zahlen bleiben Zahlen), damit der Look gleich bleibt.
// Die Schlüssel stehen je Quelldatei, aus der sie stammen; gleiche Werte mit gleichem Zweck teilen einen Schlüssel.
Object.assign(STYLE.stile.klassisch, {
  // Garten-Dekor: Spielzeug, Vogelscheuche, Teich, Hecke, Lichterkette, Brunnen
  moebel: {
    // Vogelscheuche: Mäntel und Hüte (die Auswahl rechnet mit der Stelle in der Liste)
    mantel: [0x7a4a8a, 0x3f6f9a, 0xb0503a, 0x5f7a3a], hut: [0x8a6a3a, 0x3a3a3a, 0xc9a25a, 0x6a2a2a],
    // 85-spass.js
    ballStandard: '#e0603f', holzTon: 0xffffff, holzDunkel: 0x8a6a44, ball: 0xe0603f,
    // 85c-vogelscheuche.js
    pfahl: 0x8a6a45, kopf: 0xe2cf9a, stroh: 0xe8c860, auge: 0x3a2a1a, scheuchRing: 0xffffff, scheuchFlaeche: 0x8fbf6a,
    // 85e-teich.js
    wasser: 0x6aa3b5, wasserGlanz: 0x24343a, ufer: 0x5d6a45, rand: 0xa89c88, stein: 0x9c958a, schilf: 0x6f8f45, kolben: 0x6b4a2e, blatt: 0x4f8a3e, lilie: 0xfaf4ee,
    fisch: 0xf07a28, wellenRing: 0xffffff, froschKoerper: '#6f9a3e', froschDunkel: '#4f7330', froschBauch: '#d9e2a8', froschAugeWeiss: '#ffffff', froschPupille: '#222',
    froschAuge: '#f4f2d8', froschKehle: '#e8eccb', libelleFluegel: 'rgba(210,230,245,0.75)', libelleLeib: '#2f6fb0', libelleKopf: '#244f8a', eis: '#dbe9ef',
    wasserKlar: '#6aa3b5', wasserAlgen: '#7d9c45', vorschau: 0x5fa3c0,
    // 85f-hecke.js
    erde: 0x7a5a3e, laub: 0x5f8a3c, laubOben: 0x77a04a, punkt: 0xffffff, ligusterHerbstBlatt: '#5d7a3c', herbstBlatt: '#b08a3a', fruehBlatt: '#86b350',
    normalBlatt: '#5f8a3c', ligusterHerbstOben: '#6f8f48', herbstOben: '#c69c48', fruehOben: '#9fca62', normalOben: '#77a04a', hainbucheBlatt: '#9a7444',
    hainbucheOben: '#ad8650', ligusterBlatt: '#4f6f38', ligusterOben: '#5e7f42', kahlBlatt: '#7d6a58', kahlOben: '#8b7764', wildBluete: '#fbeef0',
    weissBluete: '#fbfbf2', ligusterBeere: '#2a2633', wildBeere: '#b8282a', badTon: 0xb9805a, badWasser: 0x8fc0cf, badGlanz: 0x30444a, badTropfen: 0xdff2f8,
    badEis: '#e3eef2', badWasserStr: '#8fc0cf',
    // 85h-strom.js
    lichtKern: 'rgba(255,255,255,1)', lichtMitte: 'rgba(255,255,255,0.55)', lichtAus: 'rgba(255,255,255,0)', lichtWarm: 0xffc874, lichtKalt: 0xe6f0ff,
    lichtRot: 0xff6b6b, lichtGelb: 0xffd24a, lichtGruen: 0x6bd16b, lichtBlau: 0x6bb8ff, lichtLila: 0xd88bff, draht: 0x3a3a34, lampeAus: 0x9a978c,
    mottenFluegel: 'rgba(214,200,170,0.95)', mottenLeib: '#7a6a52', fledermaus: '#2b2530', brunnenTropfen: 0xdff2f8,
  },
});
