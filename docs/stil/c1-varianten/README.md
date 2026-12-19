# C1: zehn weit gestreute Varianten

Auf Davids Wunsch nach M: zehn Varianten, die sich enger an die Vorbilder halten und vom heutigen Spiel weit abweichen. Dieselbe kleine Szene wie in `c1-eigen` (Beet, Baum, Schuppen, Wiese), dazu eine Figur als Maßstab. Jede Variante steht in ihrer Stammzeit, also der Tageszeit, die zu ihrem Vorbild passt.

`varianten.html` ist eine kleine Stil-Maschine. Alles steckt im Material (ein Shader-Zusatz), es gibt keinen Zusatz-Pass. Die Bausteine lassen sich frei mischen:
- Lichtmodus: beleuchtet, **flach** (ohne Schattierung), **Bänder** (Zellschattierung, 2–3 Stufen), **Rasterpunkte** (Siebdruck: Schatten als Punktraster);
- **Muster** je Material: Streifen, Punkte, Zickzack, Karo, Raster in Weltkoordinaten;
- **Kantenlinien** (umgestülpte Hülle) in beliebiger Farbe und Stärke, wählbar für Gebäude, Baum, Pflanzen, Boden;
- Schatten weich, hart oder keine; Nebel; **Bokashi**-Verlauf nach Höhe; **Einfarbdruck** mit ausgenommenen Akzenten; Körnung, Holzmaserung, Aquarellkörnung, Tonwertstufen.

Live: `varianten.html?v=1..10` öffnen, oben umschalten, „Drehen“, rechts oben die Bildrate. Bilder neu erzeugen (aus `tests/`): `node stil/c1-varianten-bilder.js`.

| Nr. | Variante | Stammzeit | Vorbild | Kern | Erde/Rasen |
|---|---|---|---|---|---|
| 1 | Papierschnitt | Mittag | 02 Möllard | ganz flach, keine Schatten, vier Farben: Altrosa, Zinnober, Grün, Schwarz | 6,8 |
| 2 | Siebdruck bei Nacht | Nacht | 01 Eged | Schatten als Punktraster, Kobalt auf Anthrazit, Sterne, Mond, Fensterschein | 2,6 |
| 3 | Volkskunst-Muster | Mittag | 11 | zwei Bänder, harte Schatten, Muster auf Dach, Wand, Krone, Erde; Rot-Gelb-Blau-Grün | 3,2 |
| 4 | Architekturzeichnung | Mittag | 04 Wintergarten | hell und blass, rote Kantenlinien, rotes Raster auf dem Rasen | 3,4 |
| 5 | Comic-Tusche | Nachmittag | 13, Chants | drei Bänder, dicke braune Linien an allem, harte violette Schatten | 4,1 |
| 6 | Dunst und Dämmerung | Dämmerung | 06 Mutazione | fast flach, Nebel, Hügel-Ebenen, helle Figur als Blickpunkt, Glühwürmchen | 2,6 |
| 7 | Holzschnitt am Abend | Abend | 08 | Bänder, Bokashi, Maserung, violette Wiese, orange Kronen, feine blaue Linien | 2,4 |
| 8 | Zedern und Schatten | Vormittag | 10 | sehr schattig: starke Sonne, kaum Umgebungslicht, Zedern-Silhouetten | 3,1 |
| 9 | Aquarell | Morgen | Stilblatt, Ligurien | hell, pastell, Papier scheint durch, Farbwaschungen im Hintergrund | 5,3 |
| 10 | Blaudruck | Mittag | 09, Aizuri-e | einfarbig Preußischblau auf Papier, nur Rot bleibt, blaue Linien | 6,3 |

Erde gegen Rasen ist im Bild gemessen, ohne Pflanzen. Heute im Spiel: 1,1 bis 2,1. Unter 3 liegen nur die dunklen Stimmungen 2, 6 und 7; dort hilft die helle Beeteinfassung.

**Renderzeit** (SwiftShader, Desktop, siehe `messung.json`): Varianten ohne Schatten (1, 6) brauchen etwa 19 ms, mit Schatten 49–70 ms. Die Schatten sind der größte Kostenblock. Das stützt den Vorschlag, die Schattenkarte nur bei Änderungen neu zu berechnen (`docs/stil/README.md`, Engine). Linien kosten Zeichenaufrufe (139 → bis 202), aber wenig Zeit.
