// ---------- Stil „klassisch“: Bauten, Schuppen, Einfassungen und Szenenreste (C2b-3) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Werte und Schreibweise wie vorher im Code (Zeichenketten bleiben Zeichenketten, 0x-Zahlen bleiben Zahlen), damit der Look gleich bleibt.
// Die Schlüssel stehen je Quelldatei, aus der sie stammen; gleiche Werte mit gleichem Zweck teilen einen Schlüssel.
Object.assign(STYLE.stile.klassisch, {
  // Schuppen (Dachfarben, Texturen, Bauteile), Einfassungen, Baukasten-Vorschau, Ausbauten
  bauten: {
    // Einfassungen: Steine und Bambusstangen (Reihenfolge wie im Code, die Auswahl rechnet mit der Stelle)
    kantenSockel: null, // Erdstreifen unter der Einfassung: null = Erde des Bodens (papier: Stein)
    kantenStein: ['#9a968c', '#b3aa97', '#8c8a84', '#c2b8a0', '#a39d90', '#aaa293'], kantenBambus: ['#b8b46a', '#a3ac58', '#c9c47e'],
    // 28-schuppen.js
    dachWell: '#9aa3a3', dachTrapez: '#3d4245', dachHolz: '#8a6a4a', dachBitumen: '#9c5b45', dachFaser: '#8c8f8c', dachZiegel: '#b4623c', dachKawara: '#4a4d52',
    tuer: '#7d5a3c', rahmen: '#f1ead8',
    // 60b-schuppen.js
    texSteinGrund: '#f2f0ec', texSteinFuge: 'rgba(90,80,70,0.35)', texTrapezGrund: '#e6e6e6', texTrapezRippe: '#ffffff', texTrapezTal: '#b8b8b8',
    texHolzGrund: '#e8e0d6', texHolzFuge: 'rgba(70,45,25,0.45)', texBitumenGrund: '#efe9e6', texBitumenFuge: 'rgba(60,30,20,0.4)', texFaserGrund: '#f0f0ee',
    texFaserFuge: 'rgba(70,70,70,0.35)', texZiegelGrund: '#efe9e6', texZiegelRille: 'rgba(60,30,20,0.42)', texZiegelLicht: 'rgba(255,255,255,0.35)',
    texZiegelFuge: 'rgba(60,30,20,0.25)', texKawaraGrund: '#f0f0f0', texKawaraFuge: 'rgba(30,30,35,0.4)', texSolarGrund: '#1f3552',
    texSolarGitter: 'rgba(170,200,230,0.55)', leisteBlech: 0x8a9496, leisteSonst: 0xd8c4a0, holzDunkel: 0x5e4430, stein: 0x9a968c, zink: 0x9aa3a3, glas: 0x9cc4cf,
    wandStein: 0xffffff, wandBlech: 0x8f9aa0, wandPutz: 0xd8cfc0, knauf: 0x2f2f2f, solarPlatte: 0xffffff, alu: 0xc9ced2, dachrinne: 0x9aa3a3, wandHolz: 0xd9b88a,
    firstBalken: 0x6e3a2c,
    // 85g-baukasten.js
    vorschauTonne: 0x3f5f68, vorschauHolz: '#c99f72', vorschauBlech: '#8f9aa0', vorschauPutz: '#d8cfc0',
    // 85i-bauen.js
    holz: 0xb88a5a, holzD: 0x8a6440, metall: 0x7d8789, plane: 0x4f8a6a, nistBrett: 0x8a5a3a, ziegel: 0xb46a4e, nutzBlau: 0x4a6a8a, rot: 0xc0392b, messing: 0xc9a24a,
    schlauch: 0x3f8a5a, hahnFleck: 0x5a4a3a, sprenkler: 0xd9b43a, schlauchTonne: 0x3f8a4a, werkzeugBrett: 0xd9c39a, werkzeugGrau: 0x6b6b6b, werkzeugBraun: 0x9a6b3c,
    werkzeugGruen: 0x5a7d5a, spritzer: 0xcfeaf6,
    // 60c-einfassung.js
    bambusBand: '#4a3a2a', bambusLaub: '#8f9a4c',
  },
  // Szene: Holzbretter, Kompost, Topf, Hotel, Regenfass, Schatten, Ringe, Würfel, Wiese, Zustände, Rastbilder
  szene: {
    // 60-szene.js
    holzBrett1: '#c99f72', holzBrett2: '#bf9468', holzBrett3: '#c6996c', holzFuge: 'rgba(80,50,25,0.35)', holzMaser: 'rgba(120,80,40,0.18)', ohneTon: 0xffffff,
    wandHolz: 0xd9b88a, ohneGlanz: 0x000000, schattenBaum: 0x2a2620, kompostDeckel: 0x5a4331, topf: 0xb8643c, topfPflanze: 0x5f8f4e, hotelKasten: 0xa8794a,
    hotelRoehre: 0xd9c08a, fassDaube: 0x5f8790, fassReif: 0x3f5f68, fassDeckel: 0x3c6c8a, fassRing: 0xc9d8d6, fassSchlauch: 0x3f6a4a, hochbeetHolz: 0xcfa979,
    wurzelSeite: 0x6b4e38, wurzelBoden: 0x8a6d4b, beetScheibe: 0xd8dde0, beetPfosten: 0xb08a62, beetLinie: 0x7c868c, schattenKern: 'rgba(30,20,10,0.38)',
    schattenAus: 'rgba(30,20,10,0)', schattenZelle: 0x2a2620, markeRot: 0xf06a3f, ringGut: 0x2f7a3f,
    // 66-getier.js
    fassLeer: 0x2b383c, fassDeckel: 0x3c6c8a,
    // 65-aktualisieren.js
    ringEng: 0xd9761f, ringRand: 0xe0b03a, ringGut: 0x2f7a3f,
    // 93-wiese.js
    blumeWeiss: 0xffffff, blumeGelb: 0xf6e27a, blumeLila: 0xb9a3e3, blumeRosa: 0xf2a7c3, wieseGruen: 0x6f9e4c, wieseHoch: 0xcfc27c, wieseDuerr: 0x9a8a5a,
    // 70-kamera.js
    wuerfelRand: '#8a958d', wuerfelSchrift: '#26302a', wuerfelSeite: '#f4f2ec', wuerfelOben: '#ffffff', wuerfelUnten: '#e6e3db', kompassRing: 0x9aa59c,
    kompassPunkt: 0xe0603f,
    // 68-zustaende.js
    vliesTon: 0xffffff, vliesGlut: 0x9a9a96, band: 0xe8d9a0, leim: 0x6f7f3a, leimGlut: 0x1a2008, ameise: 0x1b1410, netz: 'rgba(40,70,50,0.9)', strohGrund: '#a89050',
    strohHalm1: '#c8b06a', strohHalm2: '#8f7a3c', strohHalm3: '#d6c27c', strohHalm4: '#7f8a44',
    // 84b-baumplatz.js
    platzOk: 0x2f8a5a, platzRot: 0xc8662f, platzRand: 0xffffff, platzRing: 0xffffff, platzKrone: 0x3f9a6a, platzSchatten: 0x26302a,
    // 91b-rast.js
    brot: '#d9a65c', brotKruste: '#b8803c', brotKorn: '#f1d9a2', radi: '#c8323c', radiWeiss: '#f4efe4', radiGruen: '#4b6b2a', brezel: '#b5773a', brezelSalz: '#f0e6d0',
    speck: '#e8c4b8', speckRand: '#c9604a', speckFett: '#f4e4dc', kaese: '#f0cf5a', kaeseLoch: '#d9b240', becher: '#a8957a', becherSchaum: '#f6efd8',
    becherRand: '#8a7860', glas: 'rgba(238,224,176,0.96)', saft: '#e3b64a', brettSchatten: 'rgba(60,40,20,0.18)', brett: '#b98a56', brettKante: '#a07644',
    kruemelA: '#e3c58a', kruemelB: '#f1d9a2',
  },
});
