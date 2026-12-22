// ---------- Palettenlabor (C3-7): Paletten als lesbare Tabelle ----------
// REINE DATEN. Hier legt man eigene Paletten an; 00m-palette-wahl.js macht daraus die flache Tabelle Rolle -> Farbe (STYLE.paletten) und wählt per Adresse.
// Ausprobieren:  ?palette=acht  (oder ?palette=acht-flach) an die Adresse hängen, zurück zum Standard mit ?palette=standard. Danach python3 prototype/build.py.
//
// Format einer Palette (STYLE.labor.NAME):
//   farben:  Liste von { farbe: '#rrggbb', rollen: 'Rolle Rolle ...', info: 'wofür' }: jede Farbe nennt ihre Rollen. Rollen, die in keiner Zeile stehen,
//            fallen auf die Palette papier zurück (so darf eine Palette auch nur einzelne Rollen ändern). Alle 68 Rollen von papier stehen in „acht“.
//   stufen:  (optional) ausdrückliche Werte für abgeleitete Stufen, z. B. { 'Holz.d': '#7a4a2a' }; sie gewinnen vor jeder Ableitung.
//   effekte: (optional) überstimmt die Stilwerte (alles optional):
//     nach: { stufen (Lichtstufen der Flächen, 1 = eine, 0 = stufenlos), stufenTief (dunkelste Stufe, 1 = keine Abdunklung), korn (Papierkorn, 0 = keins),
//             schattenTon [r,g,b] (Faktor im Schatten, [1,1,1] = Schatten ohne Tönung), lichtTon [r,g,b] },
//     papierschnitt: { an, staerke (0 bis 2) },
//     flach: true  (.d und .l einer Rolle liefern dieselbe Farbe wie die Grundrolle: keine abgeleiteten Töne)
//   wie:     (optional) Name einer anderen Palette, deren farben und stufen übernommen werden (nur die Effekte sind eigen).
STYLE.labor = {
  // Kanonische 20-Farben-Basispalette (Standard): alle Regionen & 3D-Bauten beziehen ihre Farben aus diesen 20 Tönen.
  basis20: {
    farben: [
      { farbe: TOPF.papier, info: 'Papier / Creme / Kalkstein hell: Wände, Wege, Weiß, Glas',
        rollen: 'C Wand Weg Weiss BlueteWeiss Papierkante RasenRand Glas' },
      { farbe: TOPF.sand, info: 'Kalkstein / Sand / Putz hell: Mauern, Steine, Trittplatten',
        rollen: 'Stein Putz Kiesel' },
      { farbe: TOPF.schiefer, info: 'Schiefer / Metall / Stein mittel: Werkzeuge, Dächer, Steinstufen',
        rollen: 'Grau Metall Schiefer' },
      { farbe: TOPF.kohle, info: 'Helle Kohle / Trockene Erde / Dunkler Stein',
        rollen: 'ErdeTrocken SteinD MetallD' },
      { farbe: TOPF.tinte, info: 'Tiefe Kohle-Tinte: Umrisse, nasse Erde, Nacht, Augen',
        rollen: 'K Erde Erde2 ErdeNass Nacht' },
      { farbe: TOPF.creme, info: 'Haut 1 (sehr hell)',
        rollen: 'Haut1' },
      { farbe: TOPF.stroh, info: 'Haut 2 (hell, warm)',
        rollen: 'S Haut2' },
      { farbe: TOPF.lehm, info: 'Haut 3 (mittelhell, golden)',
        rollen: 'Sd Haut3' },
      { farbe: TOPF.bronze, info: 'Haut 4 (mittel, bronze)',
        rollen: 'Haut4' },
      { farbe: TOPF.holz, info: 'Haut 5 / Holz / Leder: Stämme, Beeteinfassung, Fell',
        rollen: 'B Holz HolzD HolzL Bh Haut5' },
      { farbe: TOPF.dunkelholz, info: 'Haut 6 (dunkel, Espresso) / Dunkelholz',
        rollen: 'Haut6 Dunkelholz' },
      { farbe: TOPF.terrakotta, info: 'Terrakotta / Dachziegel / Orange: Töpfe, Dächer, Möhren',
        rollen: 'Or LaubHerbst2 FruchtOrange Terrakotta' },
      { farbe: TOPF.zinnober, info: 'Zinnoberrot: Dächer, Mohn, Früchte, Akzente',
        rollen: 'R Dach DachZiegel FruchtRot BlueteRot Wein' },
      { farbe: TOPF.altrosa, info: 'Altrosa: Rasengrund, Wangen, zarte Blüten',
        rollen: 'Rasen RasenSommer P BlueteRosa' },
      { farbe: TOPF.ocker, info: 'Ockergelb: Sonne, Stroh, Herbstlaub, Zitronen',
        rollen: 'Y FruchtGelb BlueteGelb LaubHerbst1 RasenHerbst RasenDuerr' },
      { farbe: TOPF.maigruen, info: 'Junges Laub / Frühjahrsrasen / Hellgrün',
        rollen: 'RasenFruehling LaubJung Gf' },
      { farbe: TOPF.blattgruen, info: 'Blattgrün / Gemüse / frische Kräuter',
        rollen: 'LaubL FruchtGruen Teal' },
      { farbe: TOPF.waldgruen, info: 'Waldgrün / Baumkronen / Hecken / Oliven',
        rollen: 'G Laub LaubD Oliv' },
      { farbe: TOPF.schieferblau, info: 'Schieferblau: Wasser, Arbeitskleidung, blaue Blüten',
        rollen: 'Bu Wasser WasserL Li BlueteLila BlueteBlau FruchtViolett' },
      { farbe: TOPF.schnee, info: 'Schnee / Frost / Heller Himmel',
        rollen: 'RasenWinter Himmel Schnee' },
    ],
    // Haut kommt aus HAUT, nicht aus dem Topf (Rolle S = Haut 2, Sd = Haut 3)
    stufen: {
      S: HAUT[1], Sd: HAUT[2], Haut1: HAUT[0], Haut2: HAUT[1], Haut3: HAUT[2], Haut4: HAUT[3], Haut5: HAUT[4], Haut6: HAUT[5],
      'Holz.l': TOPF.sand, 'Holz.d': TOPF.dunkelholz, 'Erde2': TOPF.tinte,
      'SchattenTinte': TOPF.tinte, 'PflanzenSchatten': TOPF.kohle,
    },
    effekte: {
      papierschnitt: { an: false, staerke: 0 },
    },
  },
  // 8 Farben für alle Rollen. Kopieren: den Block „acht“ unter neuem Namen einfügen, Farbwerte ändern, Rollen zwischen Gruppen verschieben.
  acht: {
    farben: [
      { farbe: '#f2e4c2', info: 'Papiergrund, hell: Wände, Weg, Himmel, Weiß, Steine, Glas, Metall, Blüten weiß, helle Haut',
        rollen: 'C Wand Weg Himmel Weiss BlueteWeiss Papierkante RasenWinter RasenRand Stein Metall Glas S' },
      { farbe: '#1c1716', info: 'Tinte, dunkel: Umrisse, Schwarz, Nacht, Schatten, dunkle Steine und Metalle, dunkle Haut',
        rollen: 'K Nacht PflanzenSchatten SteinD MetallD Grau Haut6 FruchtViolett' },
      { farbe: '#9cc766', info: 'Hellgrün: Rasen, junges Laub, frisches Gemüse',
        rollen: 'Rasen RasenSommer RasenFruehling Gf LaubJung LaubL FruchtGruen' },
      { farbe: '#2f6f2a', info: 'Dunkelgrün: Blätter, Laub, Hecken, Stängel',
        rollen: 'G Laub LaubD Oliv Teal' },
      { farbe: '#b9804e', info: 'Erde und Holz: Beete, Stämme, Bretter, Braun, Fell, mittlere Haut',
        rollen: 'B Holz HolzD HolzL Erde Erde2 ErdeNass ErdeTrocken Haut4 Haut5 Sd Bh' },
      { farbe: '#d9402a', info: 'Warmer Akzent (Rot, Orange): Dächer, Früchte, Herbstlaub, Blüten rot und rosa',
        rollen: 'R Or P Wein Dach DachZiegel FruchtRot FruchtOrange LaubHerbst2 BlueteRot BlueteRosa' },
      { farbe: '#e8ad2e', info: 'Gelb: Sonne, Blüten gelb, Herbstlaub, trockener Rasen, Stroh',
        rollen: 'Y FruchtGelb BlueteGelb LaubHerbst1 RasenHerbst RasenDuerr' },
      { farbe: '#3d6597', info: 'Blau: Wasser, Kleidung, Blüten blau und lila',
        rollen: 'Bu Wasser WasserL Li BlueteLila BlueteBlau' },
    ],
  },
  // Dieselben acht Farben, alle Effekte flach: eine Lichtstufe, kein Korn, kein Papierschnitt, Schatten ohne Tönung, keine abgeleiteten Töne
  'acht-flach': {
    wie: 'acht',
    effekte: {
      nach: { stufen: 1, stufenTief: 1, korn: 0, schattenTon: [1, 1, 1], lichtTon: [1, 1, 1] },
      papierschnitt: { an: false, staerke: 0 },
      flach: true,
    },
  },
  // Etappe 3b (20.12., E14–E16): flexibler Startentwurf (~11 Druckfarben + 1 Überdruck-Schattenfarbe).
  // Größe und Farben sind nicht festgeschrieben – jede Region/Jahreszeit kann beliebig Rollen anpassen oder tauschen.
  siebdruck: {
    farben: [
      { farbe: '#d98d96', info: 'Altrosa: Rasengrund (Süd Sommer), Wangen, zarte Blüten',
        rollen: 'Rasen RasenSommer P BlueteRosa' },
      { farbe: '#f2e4c2', info: 'Warmes Creme: Papiergrund, Wände, Weg, Steine, Rasenrand, Schnee',
        rollen: 'C Wand Weg Himmel Weiss BlueteWeiss Papierkante RasenRand Stein Metall Glas' },
      { farbe: '#1c1716', info: 'Tiefe Kohle-Tinte: Erde (6,9:1 gegen Altrosa), Stämme, Umrisse, Nacht',
        rollen: 'K Erde Erde2 ErdeNass Nacht Grau' },
      { farbe: '#2b2422', info: 'Etwas hellere Kohle für trockene Erde (bleibt deutlich gegen Rasen)',
        rollen: 'ErdeTrocken SteinD MetallD' },
      { farbe: '#3d862c', info: 'Tiefes Waldgrün: Baumkronen, Hecken, Zaun, Laub',
        rollen: 'G Laub LaubD Oliv' },
      { farbe: '#6bb340', info: 'Frischeres Blattgrün: junge Triebe, Akzentlaub, Frühjahrsrasen',
        rollen: 'LaubL LaubJung Gf RasenFruehling FruchtGruen Teal' },
      { farbe: '#eb3626', info: 'Zinnoberrot: Dach, Mohn, reife Früchte, rote Blüten',
        rollen: 'R Dach DachZiegel FruchtRot BlueteRot Wein' },
      { farbe: '#f4c030', info: 'Ockergelb: Herbstlaub, trockener Rasen, Sonne, Blüten, Früchte',
        rollen: 'Y FruchtGelb BlueteGelb LaubHerbst1 RasenHerbst RasenDuerr' },
      { farbe: '#d45c2a', info: 'Warmer Terrakotta-Akzent: Herbstlaub, Möhren, Orangen',
        rollen: 'Or LaubHerbst2 FruchtOrange' },
      { farbe: '#8c5530', info: 'Warmes Holz / Fell / Leder (sparsam für Holzteile & Tiere)',
        rollen: 'B Holz HolzD HolzL Bh Haut5' },
      { farbe: '#f0c49b', info: 'Warme Haut',
        rollen: 'S Haut4' },
      { farbe: '#3d6597', info: 'Schieferblau: Wasser, Arbeitskleidung, blaue/lila Akzente',
        rollen: 'Bu Wasser WasserL Li BlueteLila BlueteBlau FruchtViolett' },
      { farbe: '#e8ecee', info: 'Winter-Cremeweiß: Schnee & Frost',
        rollen: 'RasenWinter' },
      { farbe: '#4a2f52', info: '+1 Überdruck-Schattenfarbe (Pflaume): alle Schattenflächen',
        rollen: 'SchattenTinte PflanzenSchatten' },
    ],
    stufen: { Sd: '#dba074', Haut4: '#b8784e', Haut5: '#8c5432', Haut6: '#543222', Grau: '#9a9690', 'Erde2': '#231c1b', 'Holz.l': '#d8b58a', 'Holz.d': '#6e4226', 'RasenFruehling': '#a8c77f', 'RasenHerbst': '#d9a459' },
    effekte: {
      papierschnitt: { an: false, staerke: 0 },
      beet: {
        mulchA: '@ErdeTrocken',
        mulchB: '@Erde2',
        mulchStrich: '@HolzL/0.62',
        kompost: '@K/0.82',
        nass: '@K%',
        trocken: '@ErdeTrocken%',
        riss: '@C/0.22',
        zellRand: '@C/0.14',
      },
    },
  },
};

// Farbtopf, Ersatzreihen und Überdruck: Werte in 00-farbtopf.js
STYLE.topf = TOPF; STYLE.topfErsatz = TOPF_ERSATZ; STYLE.ueberdruck = UEBERDRUCK;
