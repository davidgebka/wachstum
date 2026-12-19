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

## Papierschnitt mit Sonne (11–13)
David mag Variante 1 (Papierschnitt), weil sie so reduziert ist. Schatten sind aber wichtig, auch für die Spielmechanik (echte Sonnenstände). Deshalb drei Varianten auf einer **strengen Palette aus genau fünf Farben**: Altrosa `#d98d96`, Creme `#f2e4c2`, Grün `#2e6b22`, Zinnober `#e3261c`, Schwarz `#1c1716`. Variante 1 hatte noch 13 Farbwerte (4 Cremes, 2 Rosa, 4 Grüns, ein zufälliges Grau-Braun).

Neuer Lichtmodus 4: Der Flächenton kommt aus der Sonnenrichtung (Normale gegen Sonne, wahlweise in Stufen), der Schlagschatten aus der Schattenkarte als eigener Ton. Beides ist getrennt steuerbar. Drei Sonnenstände zur Anschauung (`?sun=9|13|17`), im Spiel kämen sie aus Datum und Ort.

| Nr. | Variante | Schatten | sichtbare Töne | Erde/Rasen 9 / 13 / 17 Uhr |
|---|---|---|---|---|
| 11 | flache Schlagschatten | harte Kante, je Farbe ein Schattenton; Flächen, die von der Sonne weg zeigen, liegen im selben Ton | 5 + 5 | 6,9 / 6,9 / 5,1 |
| 12 | leicht schattiert | Flächen in 3 sanften Stufen nach Sonnenrichtung, weicher, heller Schatten | 5 Farben in Stufen | 5,6 / 6,9 / 4,7 |
| 13 | Schatten als sechste Farbe | ein Pflaumenton `#4a2f52` legt sich zu 55 % über alles im Schatten (wie eine sechste Druckfarbe) | 5 + 1 | 6,9 / 6,9 / 4,4 |

Bogen: `blatt-papierschnitt.jpg` (Farbfelder, je drei Sonnenstände, Handy). Bilder neu (aus `tests/`): `node stil/c1-papier-bilder.js`. Messung: `messung-papier.json`.

Beobachtungen:
- Die Beete bleiben in allen Sonnenständen lesbar (mindestens 4,4:1). Schwarze Erde liegt auch im Schatten klar gegen Rosa.
- In 11 und 13 wirken facettierte Pflanzen und Kronen unruhig, weil einzelne Facetten in den Schatten kippen. Abhilfe im echten Umbau: Pflanzen aus wenigen großen Flächen oder mit gemittelten Normalen nur für den Flächenton.
- Harte Schatten brauchen eine feine Schattenkarte (2048). Im Spiel nur bei Änderungen neu berechnen, dann kostet das fast nichts.

**Nachtrag Handy:** Auf Davids Handy (60 fps) fehlten in 12 die Bodenschatten, in der Emulation nicht. Alle Varianten nutzen jetzt `PCFShadowMap` (Weichheit über `shadow.radius`) statt `PCFSoftShadowMap`, die Schattenkarte hat 2048, der Schatten in 12 ist kräftiger (`[0.64, 0.56, 0.7]`). Unten rechts steht eine Diagnosezeile (WebGL-Version, Genauigkeit, Schattenkarte, Shaderfehler).

**Ursache gefunden (19.12.):** Die Diagnose mit Vorschau der Schattenkarte zeigte, dass Davids Handy die Karte richtig schreibt, aber beim Auslesen nie Schatten liefert, auch mit reinem three.js-Material ohne Zusatz. Schuld ist der Bereichstest in `shadowmap_pars_fragment` von three r128 (`bvec4` mit `all()`), den manche Handy-Grafiktreiber falsch auswerten. `varianten.html` ersetzt ihn beim Start durch einfache Vergleiche (`THREE.ShaderChunk`, wie in späteren three-Versionen). Danach sind die Schatten auf dem Handy da (47 fps). Testschalter über den Hash: `#t=basic`, `#t=roh`, `#t=nofix` (Gegenprobe), dazu `&v=12&s=9`.

## Detailstufen auf Basis von 12 (14, 15)
Nach Davids Wunsch (19.12.): dieselbe Palette, dasselbe Licht wie 12, nur mehr grafische Komplexität. Bogen: `blatt-detail.jpg` (Spalten 12, 14, 15; Zeilen 9, 13, 17 Uhr). Einzelbilder `v14-*`, `v15-*` (neu mit `node stil/c1-papier-bilder.js 14,15` aus `tests/`).

| Variante | Was dazukommt | Aufrufe | Dreiecke | Zeit (SwiftShader, relativ zu 12) |
|---|---|---|---|---|
| 12 Basis | – | 139 | 3 000 | 1 |
| 14 etwas detaillierter | Sockel, Türrahmen und Knauf, Fensterkreuz, Blumenkasten, Traufbretter, Fassreifen, vollere Baumkrone, Wurzelansatz, Zaunkappen, Beetpfosten, Salatblätter, 40 Grasbüschel, Blüten, Kies, Spaten | 165 | 6 700 | 2,1 |
| 15 viel detaillierter | dazu Schindeln, Bretter rundum, Türstreben, Fensterläden, Regenrinne mit Fallrohr, Vogelhaus, Laubbüschel, Fallobst, Etiketten, Tomatenlaub, Karottenkraut, Zaunlatten, Hecke, Schubkarre, Gießkanne, 180 Grasbüschel, mehr Blüten und Mohn | 209 | 22 000 | 3,7 |

Gleiche Kleinteile sind zu einer Geometrie zusammengeführt (`merge` in `varianten.html`), deshalb steigen die Aufrufe kaum. Die Zeit wächst vor allem mit den Dreiecken im Schattendurchgang. Mit statischer Schattenkarte (Umbau 2 in `../README.md`) fällt das im Spiel weitgehend weg.

## Gärtner und Tiere (16)
Nach Davids Wunsch (19.12.): Wie sehen Figur und Tiere im Papierschnitt aus? Basis 12, gleiche fünf Farben, gefaltete Formen aus Kästen, Ikosaedern und Kegeln, alle werfen Schatten. Knopf **Nah** schaltet durch vier Nahansichten (Gärtner und Beet, Schuppen, Wiese, Mohn). Bogen `blatt-figuren.jpg`, Einzelbilder `v16-gesamt.jpg`, `v16-nah1…4.jpg`.

- **Gärtner:** Strohhut (Creme) mit rotem Band, rotes Hemd, grüne Latzhose, schwarze Stiefel, grüne Gießkanne mit Wasserstrahl.
- **Haustiere:** Hund creme mit schwarzen Ohren und rotem Halsband; Katze schwarz mit grünen Augen, auf dem Fass.
- **Gartentiere:** Igel (schwarzer Stachelmantel, cremefarbene Schnauze), Schnecke (schwarzes Haus mit Band), Hase (creme, schwarze Ohrspitzen), Fuchs (rot, cremefarbene Brust und Schwanzspitze, schwarze Läufe).
- **Vögel:** Amsel schwarz mit rotem Schnabel, Rotkehlchen mit grünem Rücken und roter Brust, Kohlmeise mit grünem Rücken, schwarzer Kappe und cremefarbenen Wangen.
- **Fliegende (bewegt):** Bienen schwarz mit cremefarbenen Ringen, Steinhummel mit rotem Hinterleib, Kohlweißling creme mit schwarzen Spitzen.

Gelb fehlt in der Palette, deshalb sind Biene und Meise mit Creme gelöst. Tiere sind gegenüber dem Gärtner etwa 1,3- bis 2,2-fach vergrößert, sonst sind sie aus der Spielansicht nicht zu erkennen.

## Organisch, sieben Farben (17)
Nach Davids Rückmeldung zu 16 (19.12.): Tiere, Pflanzen und Gärtner detaillierter und weniger geometrisch; die Palette darf um zwei Farben wachsen. Bogen `blatt-organisch.jpg`, Einzelbilder `v17-gesamt.jpg`, `v17-nah1…4.jpg`. Bauten, Zaun, Beetrand und Wege bleiben wie in 12.

- **Palette, sieben Farben:** Rosa `#d98d96`, Creme `#f2e4c2`, Grün `#2e6b22`, Rot `#e3261c`, Schwarz `#1c1716`, neu **Gelb `#e8ad2e`** (Strohhut, Bienen, Meisenbrust, Löwenzahn, Salatherz, Katzenaugen, Amselschnabel) und **Braun `#8c5530`** (Stamm, Haar, Hund, Igel, Hase, Rotkehlchen, Schneckenhaus, Tomatenstab). Rosa dient zusätzlich für Wangen, Nasen und Ohrinnen.
- **Formen:** Kugeln, Drehkörper, gebogene und spitz zulaufende Röhren, gewölbte Blätter (`leafG`), zusammengeführt je Farbe. Die drei Stufen der Flächenschattierung zerlegen die runden Formen in Papierlagen.
- **Pflanzen:** Salat als Rosette aus gewölbten Blättern mit gelbem Herz, Tomaten mit Fiederblättern, Rispen und Kelchsternen am Stab, Möhren mit Laub, Mohn mit vier Blütenblättern, Knospe und Grundblättern, Löwenzahn, Gänseblümchen, Grasbüschel aus Halmen, Apfelbaum mit Wurzelanlauf, Ästen, runden Laubballen und gestielten Äpfeln.
- **Gärtner:** Strohhut mit rotem Band, Gesicht mit Augen, Nase, Mund, rosa Wangen, braunes Haar, Hemd, Latzhose mit Trägern und Knöpfen, Gießkanne mit Brause und Wassertropfen. Er steht hinter dem Beet und schaut zur Kamera.
- **Tiere:** Hund mit braunem Sattel, Schlappohren und Halsband mit Marke; Katze schwarz mit heller Schnauze und gelben Augen; Igel mit 60 Stacheln; Schnecke mit Spiralhaus und Fühlern; Hase mit rosa Ohrinnen und heller Blume; Fuchs mit buschigem Schwanz; Amsel, Rotkehlchen, Kohlmeise; Honigbiene, Erdhummel, Zitronenfalter, Kohlweißling (bewegt).

## Sprites wie im Papiertheater (18–20)
Nach Davids Einwand zu 17 (19.12.): Gärtner, Tiere und vielleicht Pflanzen lieber als Sprites, ohne die Einschränkung durch Kugeln und Zylinder. Bauten, Boden, Beet, Zaun und Baum bleiben 3D wie in 12. Bogen `blatt-sprites.jpg` (Zeilen 18, 19, 20; Spalten Gesamt, Gärtner und Beet, Mohn und Igel, Wiese mit Fuchs und Amsel), Einzelbilder `v18-*`, `v19-*`, `v20-*`.

- **Technik:** Jede Figur ist eine SVG-Zeichnung (Pfade, sieben Farben plus je eine dunklere und hellere Stufe), zur Laufzeit auf eine Leinwand gerastert. Die Tafel dreht sich um die Hochachse zur Kamera und spiegelt sich nach der Laufrichtung. Eine unsichtbare Kopie dreht sich zur Sonne und schreibt nur in die Schattenkarte (`customDepthMaterial` mit `alphaTest`): Der Schatten am Boden hat die Silhouette und folgt dem echten Sonnenstand. Die Normalen der Tafeln zeigen nach oben, sie bekommen dasselbe Licht wie der Boden. Der Gärtner ist eine Gliederpuppe: Der Arm mit der Gießkanne ist eine eigene Tafel und dreht sich an der Schulter.
- **18 abstrakt:** wenige geometrische Flächen wie bei Matisse-Scherenschnitten, keine Gesichter, Salat als Halbkreis mit gelbem Herz.
- **19 mittel:** natürliche Umrisse, Gesicht mit Augen und Wangen, gefiederte Blätter, gezackte Igelstacheln, Mohn mit einzelnen Blütenblättern und Knospe.
- **20 detailreich:** zusätzlich Papierlagen mit leichtem Schatten, Fellkerben und Punktreihen wie bei Wycinanki, Flicken mit Steppnaht an der Hose, Strohgeflecht und Blume am Hut, Blattadern, Tomatenblüten, Marienkäfer, Apfel auf dem Igel, Wurm im Amselschnabel.
- **Im Spiel** würde jede Fläche statt einer Farbe ihre Rolle tragen; der Shader setzt die Farbe aus der aktuellen Palette ein (Jahreszeit, Tageszeit, Wetter, Region). Gebaut ist das im Mockup noch nicht, die Farben stehen fest im SVG.
- **Offen:** Vorder- und Rückansicht des Gärtners für Laufwege; Baumkrone als Sprite oder 3D; wer die Zeichnungen macht (selbst gezeichnete Pfade oder echte ausgeschnittene und fotografierte Papierfiguren).

## Figuren wie im Spiel, flach (21)
Nach Davids Rückmeldung (19.12., mit Screenshot aus dem Spiel): Die Detaillierung von Gärtnerin und Tieren aus dem heutigen Spiel gefällt, aber im erarbeiteten Stil, also Palette, flach, keine Striche. Bogen `blatt-figuren-flach.jpg` (links heute im Spiel, rechts Variante 21), Szenenbilder `v21-gesamt.jpg`, `v21-nah2.jpg`, `v21-nah3.jpg`. Pflanzen wie in 19.

- **Gärtnerin:** Dutt mit Lichtpunkt, Augenbrauen, runde Brille, Augen mit Glanzpunkt, rosa Wangen, Lächeln; Ringelshirt in Rot und Gelb mit Puffärmeln, Werkzeuggürtel mit Kelle in der Tasche, Schnurrolle und roter Schere, grüne Shorts, Sandalen mit Riemen. Haut in Creme.
- **Hund:** liegend, Schlappohr, geschlossenes Auge und Lächeln, heller Bauch, Schnauze und Pfoten. **Amsel:** gelber Augenring und Schnabel, Flügel als dunklere Lage.
- **Ohne Striche:** Brille, Lächeln, Augen und Riemen sind gefüllte Flächen (Ringe mit `evenodd`), keine Linien.
- **Für C2:** Statt alle Figuren neu zu zeichnen, lässt sich der bestehende Zeichencode (`64-figur.js`, `67-hund.js`, `66-getier.js`) umstellen: Farben über Rollen der Palette, Linien als Flächen. Dann bleiben alle Einstellungen des Charaktermenüs (Frisuren, Kleidung, Fellfarben) erhalten.

## Gärtnerin nach externem Entwurf (22)

Grundlage: `../entwuerfe/gaertnerin-extern-1.jpg`, erzeugt mit `../prompt-gaertnerin.md`. Ein erster Versuch, die Figur von Hand als SVG nachzuzeichnen (Commit 21a4683), blieb deutlich hinter dem Entwurf zurück. Variante 22 vektorisiert deshalb die vier Ansichten der oberen Reihe automatisch: `tests/stil/c1-gaertnerin-vektor.py` (braucht `pip install vtracer scipy`).
- Jedes Pixel wird der nächsten Farbrolle zugeordnet: Haut `S`, Hautschatten `Sd`, Haar `B`, dunkles Braun `Bd`, Rot, Gelb, Grün, helles und dunkles Grün, Wange `P`, Schwarz, Metall `Cd`, Schnur `Bl`, Glanzpunkt `C`.
- Danach wird geglättet (Modusfilter 7 px), kleine Inseln unter 90 px gehen an die Nachbarfläche, und vtracer setzt alles in Flächen um. Die Füllfarben werden durch Rollen ersetzt, der Palettentausch bleibt also möglich.
- Das Ergebnis sind etwa 40–55 KB SVG je Ansicht und 36–77 Flächen. Die Brille besteht schon im Entwurf aus Flächen, Striche gibt es keine.
- Die Ansicht wählt sich im Loop nach dem Winkel zwischen Blickrichtung der Figur und Kamera (`MVPICK`), für die andere Seite gespiegelt. Bis 22° vorn, bis 68° dreiviertel, bis 126° Seite, darüber hinten. Eine Dreiviertel-Rückansicht fehlt noch.
- Die Schattenkopie wählt ihre Ansicht nach der Sonne.
- Hautschatten `Sd` ist warm (#dc9670) wie im Entwurf, nicht ins Violette gemischt.
- Die Textur wird mit 0,7 px je SVG-Einheit gerastert (233×602), eigener Wert `px` je Zeichnung.

Bedienung ist jetzt fürs Handy kompakt: Variante über ‹ › oder die aufklappbare Liste. Testknöpfe und Schattenkarten-Vorschau erscheinen erst nach Tippen auf die Diagnosezeile unten rechts.

Bilder: `blatt-gaertnerin-22.jpg` (oben Entwurf, unten SVG groß und in 110 und 60 px), `v22-gesamt.jpg`, `v22-nah3.jpg`. Für die Ausarbeitung fragt `../prompt-gaertnerin-2.md` beim externen Agenten an: Dreiviertel-Rückansicht, Gliederpuppen-Teile, Posen, Gesichter. Gliederpuppen-Teile lassen sich mit demselben Skript vektorisieren.

## Gärtnerin als Gliederpuppe (23)

- **Teile:** aus `../entwuerfe/gaertnerin-extern-teile.jpg`, zerlegt und umgewandelt mit `tests/stil/c1-puppe-teile.py`. Das sind 52 Teile in drei Ansichten, rund 180 KB, abgelegt in `const PUP`.
- **Zusammensetzen:** Gelenke, Verschiebungen und Zeichenreihenfolge stehen in `PUPPET`. Die Regeln dazu sind in `../regelwerk.md`, Abschnitt 6.
- **Zeichnen:** Jedes Bild wird die Puppe neu auf eine Leinwand (378×462) gezeichnet, die als Tafel im Garten steht.
- **Ablauf, 24 s im Kreis:**
  - vom Rasen zum Beetende laufen
  - gießen (Gesicht wird fröhlich)
  - graben
  - zur Kamera drehen und die Stirn wischen (müde)
  - fröhlich zurücklaufen
  - kurz überrascht

  Zwischendurch blinzelt sie.
- **Gesichter:** werden auf den Kopf gemalt (`FACE`, mit source-atop), es gibt keine eigenen Teile dafür.
- **Noch nicht drin:** die kleine Detailstufe und Knien. Die Rückansichten `b` und `qb` sind drin (siehe Abschnitt 24). Der Schatten nimmt die Kameraansicht.

Bilder:
- `blatt-puppe-23.jpg`: Posenblatt. Zeilen sind Kamerawinkel (Seite, dreiviertel, vorn), Spalten die Zeitpunkte im Ablauf.
- `blatt-puppe-23-garten.jpg`: Gießen, Graben, Stirnwischen im Garten.
- `v23-gesamt.jpg`

Erzeugt werden sie mit `node stil/c1-puppe-bilder.js` (aus `tests/`).

## Kanten der Tafeln

Auf dem Handy hatten Gärtnerin und Pflanzen in der Nahansicht Treppenkanten. Ursache: Die SVGs werden beim Laden in Pixelbilder fester Größe umgewandelt, und der Rand wurde hart abgeschnitten (alphaTest 0,5).

**Schnelle Korrektur:**
- doppelte Auflösung (`SPQ`, Puppe `Q`)
- Mipmaps
- weiche Ränder über Alpha-to-Coverage (`A2C`, braucht die Kantenglättung, die eingeschaltet ist)

Vergleich: `kanten-vorher-nachher.png`, Handy-Pixeldichte 2,6.

**Für das Spiel besser:** Die SVG-Flächen beim Laden in flache Dreiecksnetze umwandeln. Dann bleiben die Kanten bei jedem Zoom scharf, jede Farbrolle wird ein gemeinsames Material, die Gelenke werden Knoten im Szenenbaum, und der Schatten ist echt. Siehe `../regelwerk.md`, Abschnitt 10.

## Gliederpuppe als Vektorflächen (24)

Dieselbe Puppe, dieselben Gelenke und derselbe Ablauf wie in 23 (`PUPPET.pose`). Statt eines Pixelbilds werden die SVG-Pfade beim Laden in flache Dreiecksnetze umgewandelt (`VPUP`).
- **Umwandlung:** eigener kleiner Pfadleser für die vtracer-Ausgabe (Befehle M, m, C, c, L, l, Z), dann `THREE.ShapePath` und `ShapeGeometry` mit 5 Kurvenschritten.
- **Umlaufrichtung:** Die y-Achse wird gespiegelt, deshalb `toShapes(true)`. Sonst werden Löcher gefüllt: Gesicht, Hose und Brillengläser fehlten.
- **Farben:** ein gemeinsames Lambert-Material je Farbrolle. Ein Palettenwechsel ändert nur diese Farben.
- **Gelenke:** Knoten im Szenenbaum. Der Ellbogen wird über Schnittebenen geteilt (`clippingPlanes`, `R.localClippingEnabled`). Die Teile liegen in 0,0025 Abstand übereinander, in der Zeichenreihenfolge von 23.
- **Gesichter:** eigene kleine Flächen. Die Augen- und Mundflächen des Kopfes werden beim Laden über ihre Lage erkannt und je nach Ausdruck ausgeblendet.
- **Schatten:** Eine zweite, unsichtbare Puppe dreht sich zur Sonne, nimmt die Ansicht von der Sonne aus und wirft den Schatten.
- **Dreiecke:** 90 000 insgesamt (drei Ansichten, sichtbare Puppe und Schattenpuppe), davon sichtbar zu einer Zeit etwa 15 000.

Vergleich bei starkem Zoom (neue Nahstufe, „Nah“ bis zur letzten): `blatt-23-24-nah.jpg`. Links 23 mit Pixelbild, Mitte und rechts 24 mit Vektorflächen.

### Rückansicht (b)

Teileblatt `../entwuerfe/gaertnerin-extern-teile-hinten.jpg` (17 Teile), Zusammensetzen nach der Rückfigur im Entwurf `../entwuerfe/gaertnerin-extern-hinten.jpg` (Figur ganz rechts). Beides macht `tests/stil/c1-puppe-teile-hinten.py` (nutzt Farbrollen und Vektorisierer aus `c1-puppe-teile.py`; Aufruf aus dem Wurzelordner, `--bild x.jpg` schreibt das Prüfbild).
- **Zerlegen:** zusammenhängende Teile, von oben nach unten und links vor rechts benannt; die Zahl (17) und die Farbe je Name werden geprüft. In `b` liegt die linke Seite der Figur links im Bild.
- **Namen:** `bun`, `hairF` (Haar hinten mit Strähnen und Ohrenansatz), `head`, `torso` (mit Halsansatz), `sleeveL/R`, `armL/R` (Oberarm, Gelenk Schulter), `foreL/R` (Unterarm mit Hand, Gelenk Ellbogen; neu gegenüber f/q/s), `belt` (Tasche rechts im Bild), `shortsL/R`, `legL/R` (Unterschenkel), `footL/R` (Sandale). Kein Gesicht, keine Brille, kein Werkzeug (`FACE.b` fehlt, Ausdrücke entfallen).
- **Maßstab und Höhen:** Zuerst wird das Blatt auf die Rückfigur gelegt (Blatt 0,78 der Figur, Haar 0,86, Rumpf 0,85; Figur im Entwurf 1235 px, Puppe 863 px). Dann gilt die Vorderansicht f: Jedes Teil wird gleichmäßig so skaliert und gesetzt, dass seine Höhen mit f übereinstimmen (Tabelle `LM` im Skript: Dutt 330–433, Haar 398–617, Kopf 410–616, Rumpf 575–813, Ärmel 621–747, Shorts 800–978, Unterschenkel 960–1119, Sandale 1100–1181, Gürtel ab 776; Gelenke Hals 610, Schulter 650, Ellbogen 800, Hand 890, Hüfte 840, Knie 968, Knöchel 1110, Boden 1181). Oberarm hat Faktor 1, der Unterarm bekommt den Faktor, mit dem die Fingerspitzen bei 903 enden. Der Entwurf liefert nur die Lage von links nach rechts; die Abstände der Ärmel- und Shortsmitten werden auf f gezogen (213 und 100). Die Beine werden nicht mehr gestreckt, die Hüfte springt beim Drehen nicht mehr.
- **Lage der Teile:** Vorlagenabgleich auf Farbfamilien (Haut, Braun, dunkles Braun, Grün, Rot, Gelb, Schwarz) per Kreuzkorrelation, Treffer minus Fläche auf Weiß. Frei gesucht werden Haar, Shorts, Ärmel, Sandalen. Dutt, Rumpf, Gürtel, Kopf, Arme und Beine haben ein Suchfenster relativ zu schon gefundenen Teilen, sonst rutschen gleichfarbige Flächen aufeinander.
- **Gelenke:** wie in f aus den Überlappungen (Knie, Knöchel, Ellbogen in der Mitte, Hals zwischen Halsansatz und Kinn, Taille an der Unterkante des Rumpfs, Schulter oben im Oberarm, Hüfte kurz unter der Oberkante der Shorts, Hand kurz über der Unterkante des Unterarms). Ergebnis im Block `// RUECK anfang … ende` der Seite (`OFF`, `PIV`, `ORD`, Mitte), auch von `kleidung.py` gelesen.
- **Zeichenreihenfolge:** Requisit (hinten, vom Körper verdeckt), Beine, Sandalen, Shorts, Oberarme, Unterarme, Rumpf, Ärmel, Gürtel, Kopf, Haar, Dutt.
- **Güte der Lage** (Prüfbild `abgleich-puppe-hinten.jpg`: Entwurf, Blatt auf der Rückfigur, überblendet; zeigt den Abgleich vor dem Normieren): Umriss gegen die Rückfigur IoU 0,92, mittlerer Randabstand 5,1 px im Entwurf (3,6 px in der Puppe), Median 3,0. Die Höhen der fertigen Puppe stehen im Höhenstreifen oben in `blatt-puppe-hinten.jpg` (stehend und Schritt in f, q, s, qb, b mit Linien auf den Marken).
- **Haltungen:** `MVPICK` wählt `b` in 23 und 24 (auch Schattenpuppe). Beim Laufen drehen die Beine nicht (wie f, nur Heben), der Armschwung ist gespiegelt. Gießen: Arm und Kanne gehen nach außen (links im Bild), die Kanne ist gespiegelt und liegt hinter dem Körper. Graben: Beine gerade, Körper abgesenkt, Schaufel an der Hand nach außen. Stirnwischen und Gesichter gibt es in `b` nicht (sie wendet sich dann zur Kamera, also `f`).
- **Kleidung:** `kleidung.json` kennt `b`: Latzhose mit gekreuzten Trägern und Rückenteil ohne Latz, Naht und Knöpfe (`aus`), Strohhut wie vorn. `lage` lässt sich je Ansicht überschreiben.
- **Bilder:** `blatt-puppe-hinten.jpg` (oben Entwurf und Puppe; Zeilen 23, 24, 24 mit Latzhose, dann zwei Kamerawinkel am Rand von `b`), `v24-hinten.jpg`, `v24-hinten-latzhose.jpg`. Erzeugt mit `node stil/c1-puppe-hinten-bilder.js` (aus `tests/`).
- **Schwach:** Der Gürtel hat im Blatt eine Tasche, im Entwurf nicht. Die Rückfigur ist dadurch etwas anders proportioniert als der Entwurf (Teile sind bis zu 1,5-fach auf f hochgezogen, vor allem Sandalen, Unterschenkel und Ärmel). Fugen zwischen Ärmel und Rumpf sichtbar. Gießen und Graben von hinten ist erfunden (Arm nach außen statt nach vorn). Die Armfarbe dunkelt bei gedrehten Gelenken (Normalen drehen mit, in f/q/s schon so). `qb` siehe unten.

### Dreiviertel hinten (qb)

Teileblatt `../entwuerfe/gaertnerin-extern-teile-dreiviertel-hinten.png` (864×1152, 17 Teile wie bei b), Zusammensetzen nach der vierten Figur des Entwurfs `gaertnerin-extern-hinten.jpg`. Dasselbe Skript: `python3 tests/stil/c1-puppe-teile-hinten.py --ansicht qb --bild x.jpg` (ohne `--ansicht` ist es b; die Ansichten stehen als `CFG` oben im Skript).
- **Hochrechnen:** Das kleine Blatt wird 4-fach mit Lanczos vergrößert; Teile werden auf dem Blatt in Originalgröße gefunden (Zusammenhänge, 17 geprüft), dann auf dem großen Bild beschnitten und in Farbrollen gebracht.
- **Maßstab und Höhen:** Blatt 0,42 der Figur im Entwurf (Abtastung über Füße, Shorts, Ärmel, Haar wie bei b), Figur 1219 px hoch, Haar 0,45. Danach wie bei b auf die Höhen von f normiert; Breiten von Ärmeln (205) und Shorts (117) wie q.
- **Ferne Seite per Regel:** Teile mit R am Ende bekommen beim Vektorisieren Rollen getauscht (`G`→`Gd`, `Gl`→`G`, `S`→`Sd`), also dunkle ferne Shorts, wie in q und s. Das kleine rote Ärmelstück am Rand des Rumpfs bleibt, der ferne Ärmel (`sleeveR`) liegt darüber.
- **Dutt per Regel:** Im Blatt hat der Dutt keine dunkle Lippe, also wird die braune Fläche gesucht, die das schon gesetzte Haar nicht deckt.
- **Güte der Lage:** Umriss IoU 0,93, mittlerer Randabstand 4,0 px im Entwurf (2,8 px in der Puppe), Median 2,0 (`abgleich-puppe-dreiviertel-hinten.jpg`, vor dem Normieren).
- **Reihenfolge:** ferne Beine, ferne Shorts, fernes Bein und ferner Arm, Rumpf, ferner Ärmel, Gürtel, nahe Arme, nahe Ärmel, Kopf, Haar, Dutt, Requisit (vorn, wie in q).
- **Auswahl:** `MVPICK` mit qb: f bis 22°, q bis 68°, s bis 112°, qb bis 158°, dann b (Seite also nur noch 44° statt 58°, jede Ansicht rund 45°). Für Sprites ohne qb (Variante 22) gilt die alte Grenze. Gehen, Gießen und Graben laufen wie in q (sie blickt nach rechts, nichts wird gespiegelt), nur ohne Gesicht.
- **Kleidung:** `kleidung.json` hat `qb` (Träger gekreuzt, Rückenteil, Hut wie q). Bilder: `blatt-puppe-hinten.jpg`, unterste drei Zeilen (23, 24, 24 mit Latzhose).
- **Schwach:** Das Gießen zeigt die Kanne vor dem Körper der abgewandten Figur, der Arm greift hinter dem Rücken durch. Die Fugen an Ärmel und Rumpf sieht man. Die Schwenkung zwischen s, qb und b ist ein Sprung (Papiertheater); Haar und Dutt sitzen von qb zu b nicht auf derselben Stelle.

## Kleidung aus Regeln (zu 24)

Die Latzhose ist **blau** (neue Rolle `Bu` #3d6597, Stufen `Bud`/`Bul` automatisch): nahe Teile `Bu`, ferne `Bud`, Aufschlag `Bul`, Träger und Latz `Bu`, Naht `Bud`. Latzhose und Strohhut kommen nicht als Bild von außen, sondern werden aus den Umrissen der Puppenteile berechnet.
- **Skript:** `tests/stil/kleidung.py` liest `const PUP` und die Tabellen `OFF`, `ORD`, `PIV`, `PJ` aus der Seite, die Regeln aus `tests/stil/kleidung.json`. Mit shapely: Umriss aller Farbflächen eines Teils vereinigen, aufweiten (`puffer`), strecken, schneiden, glätten, vereinfachen. Ergebnis sind Pfade je Ansicht (f, q, s) im Block `const KLEID` (zwischen `// KLEID anfang` und `// KLEID ende`, rund 13 KB, das Skript ersetzt ihn). Mit `--bild x.png` entsteht eine Vorschau der drei Ansichten mit und ohne Kleidung.
- **Aufbau der Regeln:** `saetze` (Hash-Wert `k=latzhose` → Stücke `hose`, `hut`), je Stück `verdeckt` (Teile, die ausgeblendet werden: Shorts und Gürtel unter der Latzhose, Dutt unter dem Hut) und `stuecke`.
- **Ein Stück** hängt an einem Teil (`teil`: Liste, was in der Ansicht fehlt, wird übersprungen). Es nimmt dessen Gelenk und die Stelle knapp über ihm in der Zeichenreihenfolge, `ueber_nah` setzt nahe Stücke über ein anderes Teil (Hosenoberteil über das Shirt). Ferne Seite (R in Dreiviertel und Seite) nimmt die Rolle `fern`. `lage` ordnet Stücke innerhalb eines Platzes. Formen: `umriss`, `rechteck`, `trapez`, `ellipse`, `linse`, `linie`; Maße als Anteil der Umgrenzung des Bezugsteils (`bezug`) oder in Pixel (`_px`); `ansicht` überschreibt je Ansicht.

Beispiel (Hosenbein, schneidet kurz über dem Knöchel, damit die Sandalen frei bleiben):

```json
{ "n": "bein", "teil": ["legL", "legR"], "rolle": "G", "fern": "Gd",
  "form": { "art": "umriss", "puffer": 7, "strecke": [0, -40], "schnitt": { "y": [-1, 0.72] } } }
```

**Neues Kleidungsstück:** einen Eintrag unter `kleidung` anlegen (`verdeckt`, `stuecke`), ihn in einen Satz in `saetze` aufnehmen, `python3 tests/stil/kleidung.py --bild x.png` laufen lassen, ansehen, Maße anpassen. Eine neue Figur braucht nur ihre eigenen Teilnamen in `teil`.
- **Seite:** die Stücke sind zusätzliche Netze an denselben Gelenkknoten (`VPUP`), auch die Schattenpuppe hat sie. Umschalten mit dem Knopf „Kleidung“ in der Leiste (nur bei 24, 25, 26) oder `#k=latzhose`; Standard aus, 24 sonst unverändert.
- **Bilder:** `blatt-kleidung-24.jpg` (Spalten: gehen, gehen, gießen, graben, Stirn wischen, fröhlich zurück; Zeilen oben ohne, unten mit Kleidung, je Seite, Dreiviertel, vorn), `v24-latzhose-nah.jpg`, `v24-latzhose-nah2.jpg`. Erzeugt mit `node stil/kleidung-bilder.js` (aus `tests/`).
- **Schwach:** Das Hosenoberteil ist in der Vorderansicht etwas weit (der Umriss der Shorts), beim Graben in Dreiviertel wölbt sich das Gesäß. Der Hut sitzt fest wie aufgesetzt, er schwingt nicht nach. Arm beim Stirnwischen in der Vorderansicht liegt wie schon ohne Kleidung hinter dem Kopf.

## Dackel als Daumenkino (25)

Tiere werden nicht mehr als Gliederpuppen gebaut. Ein extern erzeugtes Posenblatt (Seitenansicht, weißer Grund) wird vollautomatisch zu einem Daumenkino aus Vektorflächen. Bewiesen am Dackel (`docs/stil/entwuerfe/dackel-extern-posen.jpg`, 15 Bilder: gehen 1–4, traben 1–4, sitzen, liegen, schlafen, schnuppern, bellen, wedeln, betteln).

**Pipeline** (`tests/stil/tier-daumenkino.py`, Einstellungen in `tests/stil/dackel-daumenkino.json`):
1. Hintergrund abschneiden, Figuren als Zusammenhangskomponenten finden (kleine Aufweitung, damit Teile einer Figur zusammenbleiben). Kleine und graue Teile fallen weg, so auch die Bewegungsstriche am Schwanz im Bild „wedeln“.
2. Nach Zeilen, dann von links nach rechts ordnen. Die Anzahl wird gegen die Konfiguration geprüft (Abbruch bei Abweichung).
3. Jedes Bild ausschneiden, 4-fach hochrechnen (Lanczos) und im Lab-Raum auf die Farbrollen runden. Danach Mehrheitsfilter, der Kantenring übernimmt die Innenrolle, kleine Inseln werden zugeschlagen. Von genau einer anderen Rolle umschlossene Inseln bleiben (Augenlichter, Marke). Blasse Flächen (Creme) zählen nur mit, wenn sie am Figurenkern hängen. Dünne Bewegungsstriche fallen über ein Öffnen der Fläche weg.
4. vtracer (cutout, spline, 2-fach hochgerechnet) macht daraus Flächen. Die Pfade sind überlappungsfrei, Löcher sind eigene Teilpfade.
5. Ausgabe: `const TIER_DACKEL = { scale, frames: { name: { w, h, ax, q, paths: [[Rolle, d], ...] } } }`. Alle Bilder haben denselben Maßstab. y=0 ist der unterste Pixel (Boden), `ax` der Schwerpunkt-x der Fläche (stabil beim Gehen), `q` der Ausschnitt im Blatt (für Vergleichsbilder).
6. Mit `--seite docs/stil/c1-varianten/varianten.html` ersetzt das Skript den Block zwischen `// TIER_DACKEL anfang` und `// TIER_DACKEL ende`.

Rollen des Dackels: B Fell, Bd dunkles Fell (Ohr, ferne Beine), **Bh helles Fell** (Schnauze, Pfoten; eigene Rolle, #d39760 als Median der Pixel im Blatt gemessen, in der Palette der JSON-Datei mit dem Zusatz `"messen"`), C Creme, K Schwarz, P Rosa, R Halsband, Y Marke. Ein anderes Tier bringt seine Fellrollen auf dieselbe Weise mit. Die Seite nimmt unbekannte Rollen aus `TIER_*.rollen` auf; `Bh` steht zusätzlich in `SC` (Stufen `d`/`l` entstehen automatisch).

**Prüfung beim Skriptlauf:** Das Vektorbild wird mit cairosvg zurückgerechnet und gegen die rohe Lab-Zuordnung des Originals verglichen (Innenfläche, 2 Blatt-Pixel vom Rand entfernt). Ergebnis Dackel, alle 15 Bilder:

| Größe | Wert |
|---|---|
| Pixel-Übereinstimmung | Mittel 96,1 %, Minimum 95,4 % |
| Anteil Creme C (Original / Vektor) | z. B. 6,0 / 5,7 %, 7,3 / 7,0 %, größte relative Abweichung 13 % |
| Anteil helles Fell Bh | z. B. 9,5 / 8,6 %, 11,8 / 10,9 %, größte relative Abweichung 12 % |
| Anteil B / Bd | 59,9–72,4 % / 9,1–15,9 %, Abweichung unter 1 Punkt |
| Block | 210 KB, 18–28 Pfade je Bild |

**Zur Anzeige:** vtracer legt die Flächen übereinander (große zuerst). Die Seite baut deshalb ein Netz je Pfad mit wachsendem z (0,0002 je Pfad). Gleichfarbige Netze zusammenzufassen vermischt die Reihenfolge. Das Blatt wird auf weißem Grund gerendert: Creme hat dieselbe Farbe wie der Seitenhintergrund und wäre sonst unsichtbar. Der Geisterschwanz im Bild „wedeln“ bleibt als blasser Schwanz stehen, die dünnen Striche daneben fallen weg.

**Seite** (`VDOG` in `varianten.html`): jedes Bild wird einmal zu einer Gruppe aus Netzen (eins je Rolle, Umwandlung wie in 24 über `VPUP.H`), nur das aktuelle ist sichtbar. Billboard zur Kamera, gespiegelt bei Gehen nach links. Schatten über Kopien mit unsichtbarem Material, zur Sonne gedreht. Maßstab: Schulterhöhe etwa 0,22, Länge etwa 0,6 (Gärtnerin 1,0). Ablauf in 24 s: gehen (8 Bilder/s, an die Strecke gekoppelt), traben, schnuppern, sitzen, wedeln (wechselt mit einem Standbild), einmal bellen (kleiner Hüpfer), hinlegen, schlafen, betteln, zurückgehen. Nur Verformung: Atmen (scale.y ±1,5 %) in Ruhe, Wippen (6 mm) beim Gehen. Die Gärtnerin aus 24 läuft in derselben Szene. `window.__T25` friert die Zeit ein, `window.__dackel(name)` liefert ein Bild als PNG.

**Bilder** (`tests/stil/dackel-bilder.js`, aus `tests/` mit `node stil/dackel-bilder.js`): `blatt-dackel-25.jpg` (oben Original, unten Vektor), `v25-gesamt.jpg`, `v25-nah.jpg` (neue Nahstufe 7), `v25-handy.jpg` (412×915).

**Weiteres Tier hinzufügen:** ein Prompt für das Posenblatt (Seitenansicht, gleiche Größe, weißer Grund, Bewegungsstriche egal), eine JSON-Datei nach dem Muster von `dackel-daumenkino.json` (Bildname je Pose in Lesereihenfolge, Zeilenzahlen, Palette aus den Rollen), ein Skriptlauf. Danach nur noch den Ablauf (Bildfolge) schreiben.

Offen: Die Pfade könnten mit Rollen-Zusammenfassung über Bilder hinweg kleiner werden. Die Creme des Bauchs wirkt dünner als im Original, weil das Original dort Mischtöne zwischen Creme und Tan hat.

## 26 Kleintiere aus einer Vorlage

Kleine Tiere kommen nicht als Bild von außen, sondern aus einer Fabrik in der Seite (`KLEIN`), die aus einem Parameterblock Flächennetze baut (ein Netz je Form, Farbe über Rollen). Kein Skript, keine Bilddatei. Die Szene ist dieselbe wie bei 24 (`figScene`, Gärtnerin läuft mit, Hund und die alten Bienen sind weggelassen).
- **Größe:** Gärtnerin 1,0 = 1,6 m. Alle Tiere sind nur **1,5-fach übertrieben** (`UEB` in `KLEIN`, vorher 4): Biene 1,5 cm → 0,014, Marienkäfer 0,8 cm → 0,0075, Schnecke 3,5 cm → 0,033, Zitronenfalter 2,5 cm → 0,023 Welteinheiten. In der Gesamtansicht sind sie Punkte (unter 3 px), erst im Zoom werden sie lesbar.
- **Detailstufen** (Regel: `regelwerk.md`, Abschnitt 4): Körperlänge in Gerätepixeln, jedes Bild neu berechnet. `PX_PUNKT` = 5, `PX_EINFACH` = 16, `PX_MIN` = 2,5 (kleinster Punkt), Hysterese `HYS` = 1,15. punkt: Scheibe in `punkt`-Rolle der Art (Marienkäfer R, Biene Y, Schnecke Bh, Zitronenfalter Y), Biene und Falter flimmern (Breite wechselt mit dem Flügelschlag), Schatten aus. einfach: `einfach: { r, akzent, fluegel }`, alle Körperteile in `r` (außer Teile der Rolle `akzent`), Flügel nur mit `fluegel`, bei der Biene zwei breite Streifen, bei der Schnecke das Haus als Scheibe; keine Beine, Fühler, Punkte; eigener einfacher Schatten. voll: wie bisher. `window.__kleinStufen()` liefert je Art Pixel und Stufe, `window.__kleinStufe(name, stufe, px)` ein Bild der Stufe in echter Größe.
- **Stufen in den Voreinstellungen:** Gesamtansicht (`f=0`, Zoom 1): alle punkt (0,8 / 1,4 / 3,3 / 2,3 px, auf 2,5 px Mindestgröße angehoben). Bühne (`f=8`, Zoom 6): Marienkäfer punkt (4,5 px), Biene einfach (8), Zitronenfalter einfach (14), Schnecke voll (20). Aufsicht (`f=9`, Zoom 7): Käfer und Biene einfach, Schnecke und Falter voll. Folge-Kameras (`f=10` Käfer, 60-fach; `f=11` Biene, 40; `f=12` Schnecke, 30; `f=13` Käfer von oben; neu `f=14` Zitronenfalter, 30): jeweils voll (22 bis 200 px).
- **Ansichten:** Seite (stehende Tafel zur Kamera, nach Blickrichtung gespiegelt) und Aufsicht (liegt flach, dreht sich mit der Blickrichtung). Gewählt nach dem Höhenwinkel der Kamera: über 0,95 Aufsicht, sonst Seite. Die Seite hat sonst immer 0,6, nur die Nahstufe „Aufsicht“ ist steil (Voreinstellung mit fünftem Wert).
- **Material:** wie `rmat`, aber die Normale bleibt immer nach oben. Sonst würden gedrehte Flügel und die flach liegende Aufsicht dunkler schattiert als der Körper.
- **Schatten:** unsichtbare Kopie der Seitenansicht, zur Sonne gedreht.

**Ein Eintrag in `SPEC` (hier der Marienkäfer, gekürzt):**

```js
marienkaefer: { name: 'Marienkäfer', cm: 0.8, stride: 0.6,
  seg: [{ n: 'schale', x: -0.07, y: 0.1, l: 0.8, h: 0.5, b: 0.78, e: 2.3, halb: 1, r: 'R', z: 1, decke: 0.17, naht: 'K' }, /* kopf, hals, bauch */],
  muster: [{ auf: 'schale', art: 'punkte', n: 7, gr: 0.075, seed: 3, sym: 1, r: 'K' }, { auf: 'hals', art: 'punkte', pos: [[0.1, 0.5], [0.1, -0.5]], gr: 0.045, r: 'C' }],
  fluegel: [{ n: 'unter', x: 0.17, y: 0.3, q: 0.1, l: 0.78, w: 0.26, winkel: [180, 125, 70], winkelT: [10, 50, 75], r: 'Cd', nur: 'offen' }],
  beine: { n: 3, x: [0.3, 0.06, -0.2], y: 0.11, q: 0.3, l1: 0.1, l2: 0.1, w: 0.04, r: 'K', rf: 'Kd' },
  fuehler: { n: 2, x: 0.5, y: 0.26, q: 0.08, l: 0.2, w: 0.035, winkel: [50, 30], winkelT: [35, -35], r: 'K' } }
```
- **Maße** in Körperlängen (x nach vorn, y nach oben, in der Aufsicht y seitlich). Körperteile `seg` (Mitte `x`/`y`, Länge `l`, Höhe `h` in der Seite, Breite `b` oben, Formexponent `e` als Superellipse, `halb` = Kuppel, Rolle `r`, Reihenfolge `z`). Winkel in Grad.
- **Muster:** `punkte` (Anzahl `n`, Größe `gr`, `seed`, `sym` = gespiegelte Paare, oder feste Liste `pos`) werden auf die Kuppel abgebildet und zur Kamera verkürzt. `streifen` (Anzahl, Breite, von/bis) folgen der Körperform. Auf Flügel geht `punkte` ebenfalls (`auf` = Flügelname).
- **Flügel:** Blattform (`l`, `w`, Profil `a`/`b`), Ansatz, Winkel `[Ruhe, Schlag 1, Schlag 2]` für Seite (`winkel`) und Aufsicht (`winkelT`, Spreizung nach außen). `decke` an einem `seg` lässt die Flügeldecke um das Scharnier aufklappen. Beine: zwei Glieder, Dreiergang. Fühler und Augenstiele: Stiel mit optionaler Kugel, fahren ein. `schale`: Schneckenhaus als Scheibe mit Spirale (`windungen`, zwei Rollen). `dehn`: Teile, die sich beim Kriechen strecken und mitschieben.
- **Rollen:** nur aus der Tabelle der Seite (`SC`). Ein Rollenname `H` für das Hellbraun gibt es dort nicht, die Schale nimmt `Bh` (helles Fell des Dackels) und `Bhd`; Körper der Schnecke `Sd` und `C`.

**Ablauf einer Art** (`ABL`, Phasen mit Dauer, Anfang, Ende, Blickrichtung, Verformungswerte): Marienkäfer läuft mit Beintakt (an die Strecke gekoppelt), bleibt stehen, klappt die Decken auf, hüpft mit schlagenden Unterflügeln (20 Hz, zwei Winkel im Wechsel), landet, läuft zurück. Biene schwebt mit schnellem Flügelschlag, fliegt zwischen den Mohnblüten, landet und wartet. Schnecke kriecht (Körper dehnt und zieht sich zusammen, Haus wippt), die Augenstiele fahren ein und wieder aus. Zitronenfalter fliegt eine Acht, landet mit geschlossenen Flügeln.

**Neue Art:** einen Eintrag in `SPEC` und einen Ablauf in `ABL` schreiben, mehr nicht. Prüfen mit `window.__klein('name', 'seite'|'oben', { ofen: 1, s: 1 })` (liefert ein PNG, Verformungswerte `ofen` Decken/Flügel auf, `s` Schlagstellung, `ein` Stiele, `st` Dehnung, `amp`/`gang` Beinschritt, `hang` Beine hängend).

**Bedienung:** Knopf „Nah“ schaltet in 26 weiter durch: Bühne (Seite), Bühne Aufsicht, dann Kamera folgt Marienkäfer, Biene, Schnecke, Marienkäfer von oben, Zitronenfalter (`#f=8` … `#f=14`). `window.__T26` friert die Zeit ein, der Knopf „Kleidung“ gilt auch hier für die Gärtnerin.

**Bilder** (`node stil/kleintiere-bilder.js` aus `tests/`): `blatt-kleintiere-26.jpg` (je Art Seite und Aufsicht, ruhig und in Aktion, links der Parameterblock), `v26-gesamt.jpg`, `v26-nah.jpg` (Bühne), `v26-nah-kaefer.jpg`, `v26-nah-biene.jpg`, `v26-nah-falter.jpg`, `v26-aufsicht.jpg`. Unten im Blatt eine Zeile mit allen Arten in den drei Stufen (3, 10, 24 px Körperlänge) in echter Größe und 4-fach vergrößert.

**Schwach:** Der Zitronenfalter wirkt wie ein gelbes Blatt, die Flügelform ist zu rund. Die Beine sind starre Striche, die Biene hat keinen Flaum. Die Blüten-Landepunkte sind geschätzt (Mohn ist eine Tafel). Ohne Zoom sind die Tiere nur Punkte (gewollt); die Punkte in Rot/Gelb auf dem rosa Boden sind schwach, der Schneckenpunkt fast unsichtbar. Der einfache Falter ist ein gelber Fleck mit langem schwarzem Hinterleib. Aufsicht hat keine Schnecke mit Haus aus anderem Winkel, das Haus ist nur gestaucht.
