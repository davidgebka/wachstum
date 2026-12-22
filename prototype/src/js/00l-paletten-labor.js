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
      { farbe: '#f5ebd2', info: 'Papier / Creme / Kalkstein hell: Wände, Wege, Weiß, Glas',
        rollen: 'C Wand Weg Weiss BlueteWeiss Papierkante RasenRand Glas' },
      { farbe: '#d9ccb0', info: 'Kalkstein / Sand / Putz hell: Mauern, Steine, Trittplatten',
        rollen: 'Stein Putz Kiesel' },
      { farbe: '#9a9690', info: 'Schiefer / Metall / Stein mittel: Werkzeuge, Dächer, Steinstufen',
        rollen: 'Grau Metall Schiefer' },
      { farbe: '#2b2422', info: 'Helle Kohle / Trockene Erde / Dunkler Stein',
        rollen: 'ErdeTrocken SteinD MetallD' },
      { farbe: '#1c1716', info: 'Tiefe Kohle-Tinte: Umrisse, nasse Erde, Nacht, Augen',
        rollen: 'K Erde Erde2 ErdeNass Nacht' },
      { farbe: '#fae0c8', info: 'Haut 1 (sehr hell)',
        rollen: 'Haut1' },
      { farbe: '#f0c49b', info: 'Haut 2 (hell, warm)',
        rollen: 'S Haut2' },
      { farbe: '#dba074', info: 'Haut 3 (mittelhell, golden)',
        rollen: 'Sd Haut3' },
      { farbe: '#b8784e', info: 'Haut 4 (mittel, bronze)',
        rollen: 'Haut4' },
      { farbe: '#8c5432', info: 'Haut 5 / Holz / Leder: Stämme, Beeteinfassung, Fell',
        rollen: 'B Holz HolzD HolzL Bh Haut5' },
      { farbe: '#543222', info: 'Haut 6 (dunkel, Espresso) / Dunkelholz',
        rollen: 'Haut6 Dunkelholz' },
      { farbe: '#d45c2a', info: 'Terrakotta / Dachziegel / Orange: Töpfe, Dächer, Möhren',
        rollen: 'Or LaubHerbst2 FruchtOrange Terrakotta' },
      { farbe: '#eb3626', info: 'Zinnoberrot: Dächer, Mohn, Früchte, Akzente',
        rollen: 'R Dach DachZiegel FruchtRot BlueteRot Wein' },
      { farbe: '#d98d96', info: 'Altrosa: Rasengrund, Wangen, zarte Blüten',
        rollen: 'Rasen RasenSommer P BlueteRosa' },
      { farbe: '#f4c030', info: 'Ockergelb: Sonne, Stroh, Herbstlaub, Zitronen',
        rollen: 'Y FruchtGelb BlueteGelb LaubHerbst1 RasenHerbst RasenDuerr' },
      { farbe: '#9ec466', info: 'Junges Laub / Frühjahrsrasen / Hellgrün',
        rollen: 'RasenFruehling LaubJung Gf' },
      { farbe: '#6bb340', info: 'Blattgrün / Gemüse / frische Kräuter',
        rollen: 'LaubL FruchtGruen Teal' },
      { farbe: '#3d862c', info: 'Waldgrün / Baumkronen / Hecken / Oliven',
        rollen: 'G Laub LaubD Oliv' },
      { farbe: '#3d6597', info: 'Schieferblau: Wasser, Arbeitskleidung, blaue Blüten',
        rollen: 'Bu Wasser WasserL Li BlueteLila BlueteBlau FruchtViolett' },
      { farbe: '#e8ecee', info: 'Schnee / Frost / Heller Himmel',
        rollen: 'RasenWinter Himmel Schnee' },
    ],
    stufen: {
      'Holz.l': '#d9ccb0', 'Holz.d': '#543222', 'Erde2': '#1c1716',
      'SchattenTinte': '#1c1716', 'PflanzenSchatten': '#2b2422',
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

// ---------- Farbtopf (Etappe F3) ----------
// Der eine globale, begrenzte Topf: die 20 Töne von basis20 und vier weitere. Jede Region zieht daraus etwa 10 Farben (Feld „farben“ im Paket, 15b-regionspalette.js).
STYLE.topf = {
  papier: '#f5ebd2', sand: '#d9ccb0', schiefer: '#9a9690', kohle: '#2b2422', tinte: '#1c1716',
  creme: '#fae0c8', stroh: '#f0c49b', lehm: '#dba074', bronze: '#b8784e', holz: '#8c5432', dunkelholz: '#543222',
  terrakotta: '#d45c2a', zinnober: '#eb3626', altrosa: '#d98d96', ocker: '#f4c030',
  maigruen: '#9ec466', blattgruen: '#6bb340', waldgruen: '#3d862c', schieferblau: '#3d6597', schnee: '#e8ecee',
  oliv: '#8b9440', meer: '#6fb0b5', indigo: '#2a4468', kirschbluete: '#f0c9c6',
};
// Fehlt eine Topffarbe in der Region, springt die erste vorhandene aus dieser Reihe ein; sonst die nächstliegende.
STYLE.topfErsatz = {
  sand: 'papier', schiefer: 'sand papier', kohle: 'tinte', creme: 'papier', stroh: 'sand lehm papier', schnee: 'papier',
  lehm: 'bronze holz dunkelholz terrakotta', bronze: 'holz dunkelholz lehm terrakotta tinte', holz: 'dunkelholz tinte', dunkelholz: 'holz tinte',
  terrakotta: 'zinnober', zinnober: 'terrakotta', altrosa: 'kirschbluete lehm terrakotta', kirschbluete: 'altrosa lehm papier', ocker: 'lehm kirschbluete',
  maigruen: 'oliv blattgruen waldgruen', blattgruen: 'maigruen oliv waldgruen', waldgruen: 'blattgruen oliv', oliv: 'waldgruen maigruen',
  schieferblau: 'indigo meer', indigo: 'schieferblau meer tinte', meer: 'schieferblau indigo',
};
// Überdruck über alles (Etappe F3): Farbe und Deckkraft je Jahreszeit (Tag im Jahr, dazwischen fließend); Tageszeit wird addiert
STYLE.ueberdruck = {
  jahr: [[15, '#d5d8d8', 0.17], [115, '#cfe8a4', 0.12], [200, '#fbe88c', 0.12], [300, '#a39f98', 0.15]],
  tief: [0.07, 0.03, 0], abend: [0, 0.008, 0.035],
};
