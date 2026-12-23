// ---------- Stil „klassisch“: Pflanzen, Obstbäume, Beetfarben (C2b-2) ----------
// Gruppen im Stil-Paket (siehe 00-stil.js, STYLE.g). Werte und Schreibweise wie vorher im Code, damit der Look gleich bleibt.
Object.assign(STYLE.stile.klassisch, {
  // Pflanzenbilder: Farbrollen der Formen (01-formen.js, 55-pflanzenbild.js), Kulturfarben, Mangelfarben, Beet-Karten
  pflanzen: {
    // Grundrollen der Pflanzenformen (Blatt, Stängel, Blüte, Frucht …)
    pal: { stake: '#c9a27a', stem: '#4f7f4a', leaf: '#5f9e6e', leaf2: '#3f7d57', leaf3: '#9fcd84', leaf4: '#6f9f8f', shoot: '#8cc47a', flower: '#f2c84b', flower2: '#f29a3a', flowerC: '#b8612a', flowerW: '#f4f1e6', flowerL: '#a08ad8', bulb: '#8f7cc4', bulbStem: '#8f7cc4', bulb2: '#e3b25a', root: '#ee8a3c', fruit: '#e0432f', fruitG: '#8fbf4a', pod: '#5f9e3e' },
    // weitere Rollen der später dazugekommenen Pflanzen
    pal2: { chard: '#c9503c', chardL: '#2f6a34', twig: '#9b7a52', peaPod: '#8cc456', beet: '#8e1f45', beetL: '#3f6a3a', beetV: '#9b2a4c', pepper: '#d63c2a', pepperG: '#4f8a2e', chive: '#4f9a3e', chive2: '#3f8434', chiveF: '#b58ad8', thyme: '#6f8a62', thyme2: '#58744e', thymeS: '#7a6a4a', thymeF: '#c8a8e0', sage: '#8fa596', sage2: '#7a9485', sageF: '#7a6ad0', mint: '#3f9a5a', mint2: '#2f8048', mintS: '#4a6a3a', mintF: '#d8c4ec', net: '#cdb88f', tendril: '#7fae55', cuke: '#4f8a3a', melone: '#d4a23e', zucc: '#3d6e34', radish: '#d8365a', root2: '#e9e2d0', spin: '#2f6b3a', spin2: '#3f7e44', dill: '#7fae6a', dillF: '#e3d23c', dillS: '#a89a4e', fruitO: '#ec8a2b', fruitG2: '#7fa64a', rib: '#c2651a', berry: '#e2384a', bite: '#f6e6c8', berryG: '#d9e7a6', leek: '#5f9a86', leek2: '#4a826f', leekW: '#eef2dc' },
    // Überzüge je Kultur (Salat, Feldsalat, späte Kartoffel)
    ueber: { E: { leaf: '#b5cf62', leaf2: '#93b84a', leaf3: '#e2eda0' }, F: { leaf: '#4f8a4a', leaf2: '#3b7040', leaf3: '#7fb06a' }, Py: { leaf: '#b8b25e', leaf2: '#9b984e', leaf3: '#d8d08a', stem: '#8f8a4a' } },
    // Blatttöne bei Mangel und Krankheit: Stickstoff, Trockenheit, Hundeurin, Krautfäule
    mangelN: { leaf: '#a8c27c', leaf2: '#8dab66', leaf3: '#dbe6a8', leaf4: '#a9b88f' },
    mangelWasser: { leaf: '#93a37e', leaf2: '#7b8c68', leaf3: '#c4caa2', leaf4: '#9aa38f', stem: '#6f7c58' },
    mangelUrin: { leaf3: '#b48a4e', leaf4: '#a07c4a' },
    faeule: { leaf: '#7f8a4c', leaf2: '#6b6a3a', leaf3: '#a99a5a', leaf4: '#8a7b4a', stem: '#6a5a3a' },
    // Schatten innerhalb der Formen
    formSchatten: 'rgba(20,40,20,0.13)',
    // Farbe je Kultur (Kurven, Legenden, Pflanzenkarten)
    kultur: { T: '#e0603f', W: '#d4a23e', b: '#2f7d57', M: '#e8902c', B: '#4f9a6a', K: '#8b74c1', C: '#ec7f2f', Z: '#d4a23e', S: '#86b84e', P: '#a8875a', Q: '#d9761f', R: '#d8434f', L: '#4f9c8e', U: '#6fa83a', Y: '#3f8a4a', D: '#d8456a', N: '#2f6b3a', J: '#4f9a3e', X: '#b8c43a', A: '#c9503c', H: '#7cb342', V: '#8e1f45', I: '#d63c2a', c: '#9b6fc4', t: '#8f86a8', s: '#7f9e8a', m: '#2f9e6e', a: '#7b8c6b', f: '#9ec488', e: '#5e3568', r: '#5b7a6b', o: '#8a9a5b', p: '#6f9458', d: '#e2dfd6', y: '#7ca84a', i: '#8e4570', n: '#5e9670', g: '#3d7c3f', E: '#7cb342', F: '#2f9e6e', G: '#8b74c1', h: '#b8474a', u: '#d9b23a', j: '#c2273a', q: '#c9486a', l: '#e3b53c' },
    // Farbverläufe der Beetkarten: Stickstoff (nA bis nC), Wasser (wA bis wC), Gesundheit (hLeer, hA bis hC)
    nA: '#f3ead2', nB: '#8fbf8a', nC: '#2f6e5e', wA: '#efe1c6', wB: '#9cc4d8', wC: '#2d6d9c', hLeer: '#cfe0b8', hA: '#e8d58a', hB: '#d08a3c', hC: '#7a3b22',
  },
  // Obstbäume: Fruchtfarben je Art und Farben des Baums in der Szene
  obst: {
    apfel: { col: '#c8452f', unripe: '#9cbc4a', blos: '#f7dfe8' },
    birne: { col: '#c9b84a', unripe: '#a8c25a', blos: '#ffffff' },
    kirsche: { col: '#9e1f2c', unripe: '#b8c46a', blos: '#ffffff' },
    zwetschge: { col: '#4f3a78', unripe: '#9ab25a', blos: '#ffffff' },
    olive: { col: '#3d3448', unripe: '#8b9960', blos: '#eef0dc' },
    feige: { col: '#5a3958', unripe: '#7ea252', blos: '#dce4c8' },
    zitrone: { col: '#e8c436', unripe: '#6ea246', blos: '#ffffff' },
    kaki: { col: '#e06e28', unripe: '#8fb24c', blos: '#f6f2dc' },
    yuzu: { col: '#e8b92e', unripe: '#5c8f42', blos: '#ffffff' },
    ume: { col: '#d47c8e', unripe: '#7ca856', blos: '#f9d8e2' },
    // Laub: Normalton, junges Laub, Herbstverlauf, Schorfflecken; Blütenanflug auf Krone (innen, außen)
    laub: '#6e9e58', laubJung: '#a9cf7a', laubHerbst1: '#cf9f45', laubHerbst2: '#bd7238', schorf: '#7f7a3c', blueteKrone: '#9cbf6a', blueteKroneHell: '#b2d488',
    // Körper: Rinde, Wasserschosse, helles Laub, Bluetenkörper (Anfangsfarbe), Frucht (Anfangsfarbe), Pfahl
    rinde: 0x8a6a4e, wasserschoss: 0x9c9a52, kroneHell: 0x86b46a, blueteStart: 0xffffff, fruchtStart: 0xd8402e, pfahl: 0xb08a5c,
  },
  // Beete: Boden, Auswahl-Überlagerungen, Wurzelschnitt, Pfähle
  beet: {
    mulchA: '#c8ad74', mulchB: '#cfb47b', mulchStrich: 'rgba(150,115,60,0.55)',
    lichtDunkel: '#5b4a3e', lichtHell: '#e7b443', schattenZelle: 'rgba(30,30,50,0.38)',
    laubdecke: ['#b5652e', '#c98a3a', '#8f5a2e', '#d3a04a'],
    nass: '45,28,15', trocken: '214,190,150', riss: 'rgba(90,62,40,0.5)', kompost: 'rgba(40,26,16,0.75)',
    zellRand: 'rgba(255,240,220,0.16)', schriftHell: 'rgba(255,255,255,0.92)', schriftDunkel: 'rgba(30,40,30,0.8)',
    // Wurzelansicht: Erdschichten von oben nach unten, Krümel, Wurzelfarben, Tiefenmarken
    erde0: '#4a3527', erde1: '#5a4130', erde2: '#6c5038', erde3: '#7d6043', erdeKruemel: 'rgba(255,235,200,0.08)',
    wurzel: '#e9d6b2', wurzelOben: '#f6e9cf', wurzelWahl: '#ffc46b', wurzelMoehre: '#f08a35', wurzelKnolle: '#e2c48a', wurzelBohne: '#f2c3a8', tiefeSchrift: 'rgba(255,255,255,0.8)',
    stab: 0xd3ab7c,
  },
});
