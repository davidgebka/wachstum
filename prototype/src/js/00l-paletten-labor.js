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
};
