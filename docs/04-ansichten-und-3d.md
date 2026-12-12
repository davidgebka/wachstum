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

`prototype/index.html` ist ein klickbarer Prototyp für ein Beet (eine Datei, three.js r128 vom CDN). Enthalten:
- freie Drehung mit Ansichtswürfel und Einrasten, Zoom und Verschieben, auch per Touch
- Wurzel-Modus: Bodenblock mit Tiefenmarken; Randpflanzen kräftig, dahinterliegende durchscheinend
- Licht-Modus: Sonnenbahn für Ulm (48,4° N) am gewählten Tag, Uhrzeit-Regler, Schatten, Sonnenstunden je Feld
- Nahansicht der Tomate mit antippbaren Geiztrieben (wachsen nach)
- Jahresrad als Zeitregler mit Tempo-Stufen, Prognose und Rückblick, Folgekulturen
- Handy-Layout mit Bottom-Sheet (Tabs Pflanze und Zeit)

Wachstum und Werte sind stark vereinfachte Beispiele. Die Gartenansicht mit mehreren Beeten fehlt noch.
