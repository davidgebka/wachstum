# Wachstum – Ansichten, 3D-Kern und Mobil

Stand nach der Rückmeldung zu Runde 3. Ergänzt `02-theme-architektur.md`. Wo sich beide widersprechen, gilt dieses Dokument: Die Szene wird ein 3D-Kern mit isometrischer Kamera statt einer reinen 2D-Projektion.

## 1. Was bleibt aus drei Runden

- **Isometrie, hell, erkennbare kleine Pflanzen** (Runde 2)
- **Wurzeln sehen** (V01), **mehrere Beete** (V03), **Nahansicht einer Pflanze** (V04), **Zeitstreifen** (V05), **Sonne und Schatten** (V08), **Jahresrad** (V09)
- **Klarheit der Anbaupläne** (Ulmer Raster, Runde 1)
- Fällt weg: Ebenenstapel, A/B-Vergleich, Holzspielzeug-Formen, Retro-Zitate

## 2. Ansichten = Zoomstufen einer einzigen Welt

Keine getrennten Bildschirme. Es gibt eine Welt und eine Kamera, die näher oder weiter weg geht:

| Stufe | Inhalt | Herkunft |
|---|---|---|
| **Garten** | alle Beete, Wege, Gewächshaus, Regentonne, Kompost; Beete antippen → hinein zoomen | V03 |
| **Beet** | Hauptansicht: Pflanzen, Auswahl, Nachbarn, Aufgaben | Runde 2 |
| **Pflanze** | eine Pflanze groß auf ihrer Rasterzelle, Eingriffe als Hotspots (Ausgeizen, Aufbinden …), Zuckerverteilung | V04 |

Dazu kommen **Modi**, die auf jeder Stufe wirken:

- **Wurzeln:** Die beiden vorderen Seiten des Beets werden zu Schnittflächen, mit Bodenschichten und Wurzeln. Dreht man die Kamera, zeigen sich die anderen Seiten.
- **Licht:** Sonnenbahn für das aktuelle Datum, Schatten zur gewählten Uhrzeit, Sonnenstunden je Feld (V08, echte Rechnung für den Standort).
- **Zeit:** siehe 3.

## 3. Zeit: Jahresrad + Zeitstreifen

Das Jahresrad ist das **Bedienelement für die Zeit**, nicht nur eine Grafik:

- Der Ring zeigt die Anbaufenster je Kultur (V09). Der Zeiger steht auf „heute“.
- **Zeiger ziehen = Zeitreise:** Die Szene zeigt den Stand an diesem Datum, für Vergangenes als Aufzeichnung und für Künftiges als Prognose (blasser, mit Unsicherheit).
- **Momentaufnahmen** (V05) sind Marken auf dem Ring (z. B. Pflanzung, erste Ernte, Nachkultur). Antippen springt hin. Auf großen Bildschirmen lassen sie sich zusätzlich als Streifen nebeneinander zeigen.
- Unter oder neben dem Rad steht die Erntekurve mit Prognoseband.
- Das Tempo (Pause, 1 Tag/Min, 1 Tag/Sek, 1 Woche/Sek) bewegt denselben Zeiger. Auf dem Handy reicht ein Bogen statt des ganzen Kreises.

## 4. 3D-Kern mit isometrischer Kamera

### 4.1 Weltmodell (in Metern)
Garten → Beete (Lage, Größe, Höhe, Ausrichtung zur Himmelsrichtung) → Rasterzellen → Pflanzen mit `PlantVisual` (Höhe, Kronenradius, Wurzeltiefe und -radius, Organe wie Triebe, Trauben, Früchte). Die Sonne steht als Richtungsvektor aus Breitengrad, Datum und Uhrzeit in derselben Welt. Simulation und Darstellung teilen sich also eine Geometrie, und Schatten, Wurzelkonkurrenz und Licht werden nicht zweimal erfunden.

### 4.2 Kamera
- **Orthografisch**, also echte Isometrie ohne Fluchtpunkt
- **Drehung frei, mit Einrasten** (entschieden): Die Kamera dreht frei um die Himmelsrichtung (Azimut) und kippt frei bis zur Draufsicht (Elevation 0–90°). Die Projektion bleibt immer orthografisch, also isometrisch wirkend. Ein **Ansichtswürfel wie in CAD-Programmen** (Flächen, Kanten, Ecken anklickbar) und Knöpfe für ⟲/⟳ 90°, „Oben“ und „Iso“ führen zu festen Ansichten. Beim Loslassen rastet die Kamera ein: Azimut auf 45°-Schritte (Seitenflächen und Iso-Ecken, Toleranz etwa 9°), Neigung auf 30° (Iso), 90° (senkrecht von oben) oder 0°. Das Einrasten lässt sich mit dem Magnet-Knopf abschalten. Ab etwa 60° Neigung blenden die aufrechten Pflanzenbilder in Draufsicht-Rosetten über.
- Neigung in Stufen: **isometrisch** (Standard), **steiler**, **Draufsicht** (zum Planen, nah am Ulmer Raster). *Offen: Soll die Draufsicht dazugehören?*
- Der Zoom läuft stufenlos zwischen Garten, Beet und Pflanze. Zieht man eine Pflanze heran, landet die Kamera in der Nahansicht.

### 4.3 Darstellung
- **Technik:** three.js mit orthografischer Kamera statt PixiJS. Drehung, Schnittflächen (Clipping) und Schatten gibt es dort ohne Eigenbau. Filter wie Körnung oder Riso-Farben laufen als Nachbearbeitung, die Theme-Architektur aus Dokument 02 bleibt.
- **Boden, Beete, Wege, Gebäude** sind einfache 3D-Körper mit flachen Farben, also Low-Poly-Isometrie ohne Texturen.
- **Pflanzen** bleiben gezeichnet, nicht modelliert: Der Pflanzen-Künstler zeichnet jede Pflanze prozedural aus `PlantVisual` als Vektorbild (so wie in den Mockups) und stellt sie aufrecht und zur Kamera gedreht in die Welt. Das sieht aus jeder Blickrichtung wie eine Illustration aus. Asymmetrische Teile wie der Pflanzstab sind echte 3D-Körper, damit sie bei freier Drehung richtig stehen.
- **Schatten** werden für die Darstellung als weiche Flächen aus Pflanzenhöhe und Kronenradius berechnet, mit derselben Formel wie im Licht-Modell der Simulation.
- **Wurzeln** sind gezeichnete Bilder auf den Schnittflächen, ebenfalls aus `PlantVisual`.

### 4.4 Aufwand und Risiko
Teuer werden vor allem die Varianten der Pflanzenbilder je Blickrichtung und die Tiefensortierung von aufrechten Bildern mit 3D-Körpern (z. B. Gewächshaus). Deshalb steht am Anfang ein Prototyp: ein Beet, acht Kulturen, Drehen, Zoomen, Wurzel-Modus, Licht-Modus.

## 5. Mobil

Ja, alle Ansichten müssen auf dem Handy funktionieren. Es gibt keine eigene Handy-App, sondern dieselbe Oberfläche in drei Layouts:

| Breite | Layout |
|---|---|
| < 600 px (Handy hochkant) | Szene oben, Bottom-Sheet für die Auswahl (drei Höhen: Name · Werte · alles), Tab-Leiste Garten/Beet/Zeit/Aufgaben, Zeit als Bogen |
| 600–1100 px (Tablet, Handy quer) | Szene plus einklappbare Seitenleiste |
| > 1100 px | Szene plus feste Seitenleiste, Jahresrad und Zeitstreifen gleichzeitig möglich |

- **Gesten:** antippen = auswählen, ziehen = drehen und kippen, zwei Finger = drehen, zoomen und verschieben (rastet beim Loslassen ein), aufziehen = Zoom Garten ↔ Beet ↔ Pflanze, Zeiger am Bogen ziehen = Zeitreise
- **Bedienflächen** mindestens 44 px; die Hotspots in der Pflanzenansicht werden beim Zoomen größer und nicht kleiner
- **Idle-Rückkehr:** Nach einer Pause erscheint zuerst „Während du weg warst“ (V10), danach die Szene
- **Leistung:** Pflanzen als Bilder statt Modelle halten auch große Gärten auf dem Handy flüssig. Ziel sind 60 fps mit 300 Pflanzen auf einem Mittelklasse-Handy; das misst der Prototyp.

## 6. Prototyp

`prototype/index.html` ist ein klickbarer Prototyp (eine Datei, gebaut aus den Modulen in `prototype/src/`, three.js r128 vom CDN). Neu in Runde 4 – Licht, Pflanztermine und Folgekulturen, mehrere Jahre mit Fruchtfolge, Krautfäule und Schnecken, eigener Garten, Tagebuch und Export, Samentüten, Ziele, Bienen und Igel – steht in [05-modell-und-funktionen.md](05-modell-und-funktionen.md). Stand:

- **Garten → Beet → Pflanze** als Zoomstufen einer Welt: drei Beete (Hochbeet mit Tomaten-Mischkultur; Kartoffeln und Kürbis auf Strohmulch; Erdbeeren und Lauch), Apfelbaum mit Jahreszeiten (Blüte, Laub, Äpfel, kahl), Kompost, Geräteschuppen mit Regentonne. Brotkrumen oben links, Beet antippen geht hinein, Zoomen wechselt die Stufe von selbst. Was in Beet- und Pflanzenansicht vor dem Beet steht, wird durchsichtig.
- **Freie Drehung** mit Ansichtswürfel und Einrasten (siehe 4.2), Zoom und Verschieben auch per Touch.
- **Wurzeln:** Bodenblock des gewählten Beets; Randpflanzen kräftig, dahinterliegende durchscheinend; Kartoffelknollen wachsen sichtbar.
- **Licht:** Sonnenbahn für Ulm (48,4° N), Uhrzeit-Regler, Schatten von Pflanzen und Baum, Sonnenstunden je Feld. Der Apfelbaum im Westen nimmt Beet III nachmittags Sonne.
- **Zeit:** Jahresrad mit Marken für Momentaufnahmen (Zeiger rastet dort ein), Tempo-Stufen. **Zeitstreifen** mit gerenderten Momentaufnahmen des Beets oder Gartens; antippen springt hin. Auf dem Handy liegt er im Zeit-Tab.
- **Stickstoff** (Modus „Stickstoff“): Boden-N je Feld als Farbskala (0–15 g/m² = 0–150 kg N/ha). Tagesmodell ab Mitte März:
  - Startwert Nmin im Frühjahr je Beet (Hochbeet 120, Beet II 80, Beet III 70 kg N/ha), Mineralisierung nach Wärme (Hochbeet mit Kompostfüllung rund 110, sonst 60–70 kg N/ha und Jahr).
  - Aufnahme folgt dem Wachstum; Gesamtbedarf je Kultur in der Größenordnung der Düngeempfehlungen (z. B. Tomate 200, Kohlrabi 180, Kürbis 190, Kartoffel 150, Salat 90 kg N/ha).
  - **Konkurrenz:** Pflanzen ziehen auch aus Nachbarfeldern, gewichtet nach Wurzelreichweite (Kürbis und Tomate weit, Möhre kaum). Dichte Starkzehrer leeren den gemeinsamen Wurzelraum.
  - **Kooperation:** Bohnen decken etwa zwei Drittel aus Luftstickstoff und hinterlassen nach der Ernte rund 25 kg N/ha; Phacelia nimmt Reststickstoff auf und gibt ihn später zurück.
  - **Auswaschung** mit dem Sickerwasser: Was über die Feldkapazität hinaus regnet oder gegossen wird, nimmt 1 % des Boden-N je mm mit.
  - **Kompost geben** je Beet und Datum (auch geplant oder rückwirkend als Was-wäre-wenn): etwa 60 kg N/ha werden über zwei Monate verfügbar.
  - **Folgen:** Bei Mangel werden Blätter blasser, das Panel zeigt „Stickstoff gedeckt“ in Prozent, der Ertrag sinkt auf bis zu 55 %, Erntekurve und Prognose ziehen mit. „Diese Woche“ warnt zwei bis vier Wochen vorher.
  - Ohne Kompost wird es im Beispielgarten bei den Kartoffeln ab Juni knapp, bei Kohlrabi und Endivie ab Juli; der Kürbis auf Stroh ist gut versorgt, weil er weit wurzelt.
- **Wasser** (Modus „Wasser“): Bodenwasser je Feld als Anteil der nutzbaren Feldkapazität (Hochbeet 40 mm, Beet II 60, Beet III 55).
  - Wetter für Ulm als Beispieljahr: Regen, Verdunstung (ET0 nach FAO-56-Größenordnung), Höchsttemperatur, mit einer Trockenphase Anfang Juli. Bis heute „gemessen“, danach Klimamittel.
  - Verbrauch = ET0 × Kulturkoeffizient (Mittelwerte nach FAO-56, Tab. 12), der mit dem Wachstum steigt; Stroh und freie Felder verdunsten wenig. Wasser gleicht sich seitlich etwas aus.
  - Unter 45 % beginnt Stress: weniger Verdunstung, weniger N-Aufnahme, Blätter graugrün und hängend, Ertrag sinkt (zusammen mit Stickstoff bis 50 %).
  - **Regentonne** 300 l am Schuppendach (9 m²). **Automatisch gießen** (abschaltbar) füllt ein Beet auf 85 %, wenn es im Mittel unter 42 % fällt oder eine Pflanze unter 30 %; erst aus der Tonne, dann Leitungswasser. Von Hand: „Gießen 10 l/m²“ je Beet und Datum.
  - Im Beispieljahr braucht der Garten rund 900 l, gut die Hälfte aus der Tonne.
- **Pflanzplan (Pflanz-Editor):** Feld wählen, „Pflanzplan“: Zeitleiste der Pflanzungen, Termine verschieben, Folgekulturen anhängen, Pinsel für mehrere Felder, Rückgängig. Jede Wahl zeigt vorab den eigenen Saisonertrag nach Stickstoff, Wasser, Licht, Gesundheit und Fruchtfolge, die Wirkung auf die Nachbarn in Prozent und Mischkultur-Hinweise mit Beleglage (z. B. Kohl nicht neben Kohl: belegt; Tomate und Basilikum: Überlieferung). Details in Dokument 05.
- **Während du weg warst:** Beim Wiederkommen (gespeichert im Browser, Zeit läuft im gewählten Tempo weiter, höchstens 120 Tage) und über „Rückblick“: Wetter, Ernte je Kultur, Gießmenge und Tonnenstand, was gesetzt, reif oder abgeräumt wurde, Mangel an Stickstoff oder Wasser, nächste Aufgaben.
- **Erntekurve** je Beet und für den Garten: gemessen bis heute, danach Prognose mit wachsendem Unsicherheitsband; antippen setzt das Datum.
- **Diese Woche:** Aufgaben passend zum Datum und zu dem, was wirklich im Beet steht (z. B. ausgeizen, anhäufeln, Ausläufer kappen, gießen, wenn die Automatik aus ist).
- **Handy-Layout** mit Bottom-Sheet (Auswahl, Zeit); die Szene rückt unter die Bedienelemente.

Wachstum, Erträge und Prognose sind stark vereinfachte Beispielwerte.
