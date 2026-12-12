# Wachstum – Modell und Funktionen (Prototyp, Runde 4)

Dieses Dokument beschreibt, was im Prototyp seit Runde 3 dazugekommen ist und wie das Modell rechnet. Die Grundlagen zu Stickstoff und Wasser stehen in [04-ansichten-und-3d.md](04-ansichten-und-3d.md), Abschnitt 6.

## 1. Neue Funktionen

### 1.1 Licht als dritte Ressource
- Für jedes Feld wird alle 10 Tage berechnet, wie viel Sonne es bekommt. Dafür wird die Sonnenbahn des Standorts mit dem Schatten der Nachbarpflanzen (Höhe und Breite wachsen mit) und dem Baum verschnitten. Der Baum wirft mit Laub mehr Schatten als kahl.
- Jede Kultur hat einen **Lichtbedarf** von 0,3 bis 1: Tomate 1, Kürbis 0,9, Kartoffel und Bohne 0,8, Kohlrabi und Lauch 0,5, Salat und Feldsalat 0,3.
  - Unter 75 % der möglichen Sonne sinkt der Ertrag.
  - Bei voller Lichtgier und völligem Schatten sinkt er um bis zu 80 %.
- Der Ertrag ist das Produkt aus `(0,5 + 0,5 · Stickstoff · Wasser)`, Licht, Gesundheit zur Ernte, Anwachsen (Schneckenfraß) und Fruchtfolge.
- Panel und Editor zeigen Licht als eigene Kachel. Die Ertragserklärung nennt den stärksten Engpass.
- **Pflanzengröße folgt der Biomasse.** Gestresste Pflanzen bleiben sichtbar kleiner (bis −30 %), werden blass bei Stickstoffmangel und graugrün bei Trockenheit. Bei Krautfäule bekommen sie braune Flecken.

### 1.2 Pflanzplan je Feld: Termine und Folgekulturen
- Jedes Feld hat eine Liste von Pflanzungen mit Datum. Ein Beispiel ist Salat → Buschbohne → Feldsalat.
- Der Editor zeigt eine **Zeitleiste** des Felds und für jede Pflanzung „−7/+7 Tage“, „ab“ (jetzt abräumen) oder „×“ (entfernen).
- **Ab heute** (Standard während der Saison): Was gewachsen ist, bleibt, und die neue Kultur startet frühestens heute. **Ganze Saison planen** ersetzt den Plan von Januar an.
- Die Aussaat- und Pflanzfenster sind je Kultur hinterlegt. Kulturen, für die es zu spät ist, werden nicht angeboten.
- **Danach noch säen oder pflanzen** schlägt Folgekulturen vor, die nach der letzten Ernte noch reif werden.
- **Pinsel:** Eine Kultur wählen und über mehrere Felder ziehen. **Rückgängig** gilt für Pflanzungen, Pinsel und Gartenumbau (bis 30 Schritte).
- **Schneller:** Der Editor rechnet für jeden Kandidaten nur das betroffene Beet. Das Licht wird nur im Umkreis von 65 cm neu berechnet, Nachbarschaften sind vorab indiziert. Das Öffnen dauert auf einem 4-fach gedrosselten Rechner 0,28 s, vorher waren es 0,57 s.

### 1.3 Mehrere Jahre und Fruchtfolge
- Am Jahresende wechselt der Prototyp ins nächste Gartenjahr. Ein Dialog zeigt die Jahresbilanz: Ernte je Kultur, Regen, Gießwasser und Tonnenanteil.
- **Der Boden merkt sich etwas:**
  - Rest-Stickstoff je Feld: Der Startwert im neuen Jahr ist 55 % Grundwert plus 45 % Rest.
  - Welche Pflanzenfamilie wo stand (5 Jahre).
- **Anbaupausen** je Familie, ein Verstoß kostet Ertrag:

  | Familie | Pause | Ertrag im Folgejahr | Grund |
  |---|---|---|---|
  | Kohl | 4 Jahre | 60 % | Kohlhernie |
  | Nachtschatten (Tomate, Kartoffel) | 3 Jahre | 80 % | Krautfäule, Nematoden |
  | Hülsenfrüchte, Lauch, Doldenblütler | 3 Jahre | 85 % | Bodenmüdigkeit, Lauchmotte, Möhrenfliege |
  | Kürbis | 2 Jahre | 90 % | Mehltau |
  | Korbblütler | 2 Jahre | 93 % | Fäulen |

  Zwei Jahre zurück gilt der halbe Abschlag.
- Der Jahresdialog listet Konflikte und bietet an, ganze Beete zu tauschen. Einzelne Felder plant man im Editor um, der auch zeigt, was dort vorher stand.

### 1.4 Krankheiten und Schädlinge aus dem Wetter
- **Krautfäule** (Phytophthora) auf Tomate und Kartoffel:
  - Ein „feuchter Tag“ hat mindestens 0,5 mm Regen bei 15–28 °C, gezählt ab Anfang Juni.
  - Der Infektionsdruck klingt mit dem Faktor 0,8 pro Tag ab. Steigt er über 2,9, infiziert sich die Pflanze. Kranke Nachbarn stecken an.
  - Feuchte Tage lassen die Befallsstärke um 9 % pro Tag wachsen, trockene kaum (0,4 %).
  - Stehen Tomate und Kartoffel im selben Beet, steigt der Druck um 35 % (bekannte Wechselwirkung).
  - **Regendach** über dem Beet: Druck auf Tomaten −75 %, langsamere Ausbreitung. **Kranke Blätter entfernen** halbiert die Befallsstärke.
  - Befall senkt den Ertrag in der Erntezeit um bis zu 85 %.
  - Ergebnis mit dem Klimamodell, 4 Standorte × 3 Jahre: Krautfäule in 8 von 12 Saisons, 15–40 % weniger Tomaten. Im trockenen Beispieljahr Ulm 2026 tritt sie nicht auf.
- **Schnecken:**
  - Der Druck steigt nach Regentagen mit mindestens 2 mm unter 27 °C, von April bis September.
  - Junge Pflanzen in den ersten 28 Tagen werden angefressen, je nach Anfälligkeit: Salat 1, Kohlrabi und Endivie 0,9, Tomate 0,2, Möhre 0,3.
  - Schutz: **Schneckenkragen** (−80 %), **Absammeln** (−65 % für 6 Tage), Igel im Garten (−30 %).
- Neuer Modus **Gesundheit** färbt die Felder nach Befall. Das Panel zeigt Krautfäule-Wetter und Schneckendruck als Balken mit Gegenmaßnahmen. „Diese Woche“ warnt rechtzeitig.

### 1.5 Eigener Garten
- **Garten bearbeiten:**
  - Name; Standort (9 Orte: Ulm, Hamburg, Berlin, Köln, Freiburg, München, Leipzig, Wien, Zürich) mit eigener Sonnenbahn und eigenem Klima.
  - Rasengröße, Apfelbaum an oder aus.
  - Beete anlegen, löschen, Breite und Tiefe in 30-cm-Schritten, Höhe, Hochbeet oder Bodenbeet.
- Beete, Baum, Schuppen und Kompost lassen sich in der 3D-Ansicht mit Finger oder Maus verschieben.
- **Echtes Wetter:** Ein Knopf lädt gemessene Tageswerte (Regen, Höchsttemperatur, Verdunstung) aus dem Open-Meteo-Archiv. Gesendet werden nur die Koordinaten des gewählten Orts, nichts über die Person. Geht das nicht, etwa wegen der Sicherheitsregeln des Artefakts, bleibt das Klimamodell aktiv, und der Prototyp sagt das.
- Das Klimamodell erzeugt je Ort und Jahr ein eigenes, reproduzierbares Wetter aus Jahresniederschlag und Temperatur des Orts.

### 1.6 Gartentagebuch und Export
- **Tagebuch:** Ernte (Kultur, kg, Beet), Arbeit und Notizen mit Datum. Ernte lässt sich auch direkt aus dem Pflanzen-Panel eintragen.
- Eine Tabelle vergleicht Modell und eigene Ernte je Kultur. Die Erntekurve zeigt die eingetragenen Mengen als Stufenlinie.
- **Exportieren:**
  - Pflanzplan drucken bzw. als PDF speichern: Beetraster in Farbe, Tabelle je Beet mit Terminen und erwarteter Ernte, Aufgaben nach Monat.
  - Pflanzplan als CSV.
  - Aufgaben als Kalenderdatei (ICS).
  - Tagebuch als CSV.
  - Spielstand als JSON, zum Umziehen auf ein anderes Gerät. Der Spielstand lässt sich dort auch wieder laden.
- Geladene Spielstände werden geprüft:
  - Beet-IDs nur aus Buchstaben und Ziffern.
  - Namen ohne spitze Klammern und Anführungszeichen.
  - Zahlen begrenzt, unbekannte Kulturen verworfen.
  - CSV-Felder werden gegen Formel-Einschleusung geschützt.

### 1.7 Gemütliche Ebene
- **Samentüten:** Jede Kultur, die einmal geerntet wurde oder geblüht hat, gibt eine Tüte (15 insgesamt). Darauf stehen Familie, Pflanzfenster, Lichtbedarf und ein Tipp zur Samengewinnung.
- **19 Ziele**, darunter: erste Tomate, 10 kg und 40 kg in einer Saison, mehr als die Hälfte des Gießwassers aus der Tonne, sechs Felder blühen gleichzeitig, Igel eingezogen, Jahr ohne Fruchtfolge-Konflikt, Wetterfrosch und Tagebuch. Ziele zählen nur, während die Zeit läuft, nicht beim Vorspulen mit dem Jahresrad.
- **Bienen** fliegen über blühende Felder (Ringelblume, Phacelia, Erdbeere, Basilikum, Kürbis, Tomate, Bohne).
- **Laubhaufen anlegen:** Im nächsten Jahr zieht ein Igel ein, ist zu sehen und frisst Schnecken.
- **Kurze Tour** beim ersten Besuch in 5 Schritten, jederzeit wieder aufrufbar.

## 2. Kalibrierung

| Größe | Vorher | Jetzt | Quelle |
|---|---|---|---|
| Kc Mitte Kartoffel | 1,10 | 1,15 | FAO-56, Tab. 12 |
| Kc Mitte Zwiebel | 0,90 | 1,05 | FAO-56 (Zwiebel, trocken) |
| Kc Mitte Möhre | 1,00 | 1,05 | FAO-56 |
| Kc Mitte Kohlrabi | 1,00 | 1,05 | FAO-56 (Kreuzblütler) |
| Kc Mitte Salat, Endivie | 0,95 | 1,00 | FAO-56 (Salat) |
| Ertrag Kartoffel je Feld (30 × 30 cm) | 1,1 kg | 0,65 kg | Gartenertrag etwa 4–5 kg/m²; Feldertrag 300–450 dt/ha |

Tomate (1,15), Bohne (1,05), Kürbis (1,0), Erdbeere (0,85) und Lauch (1,0) stimmten schon mit FAO-56 überein.

**Ergebnis für das Beispieljahr Ulm 2026:**
- Tomate etwa 10 kg von 4 Pflanzen (2,5 kg je Pflanze).
- Kartoffel 7 kg auf 1,44 m².
- Kürbis 4,4 kg von 2 Hokkaido.
- Erdbeeren 3,5 kg.
- Gießwasser rund 900 l, gut die Hälfte aus der Tonne.

**Noch offen:** Der Stickstoffbedarf je Kultur (z. B. Kohlrabi 180, Kürbis 190 kg N/ha) liegt in der Größenordnung der Düngeempfehlungen. Er ist aber noch nicht Zeile für Zeile gegen die Stickstoffbedarfswerte der DüV (Anlage 4, Tabelle 4) geprüft. Die Tabellen der Landesämter waren aus der Arbeitsumgebung nicht erreichbar.

## 3. Aufbau des Codes

Der Prototyp besteht jetzt aus Modulen unter `prototype/src/`:

| Datei | Inhalt |
|---|---|
| `shell.html` | HTML und CSS |
| `js/01-formen.js` | Pflanzenformen (Path2D) |
| `js/10-datum.js` | Datum |
| `js/20-kulturen.js` | Kulturen, Pflanzfenster, Familien, Anbaupausen, Pflanzplan je Feld |
| `js/30-garten.js` | Gartendaten, Prüfung, Beete und Felder |
| `js/40-simulation.js` | Wetter, Licht, Tagessimulation für Wasser, Stickstoff, Krankheiten, Schnecken und Ertrag |
| `js/50-zustand.js` | Speichern, Laden, Migration |
| `js/55-…` bis `js/70-…` | Pflanzenbild, 3D-Szene, Tiere, Kamera |
| `js/80-panel.js` | Panel |
| `js/82-editor.js` | Pflanz-Editor, Pinsel, Rückgängig |
| `js/84-gartenbau.js` | Garten bearbeiten |
| `js/86-tagebuch.js` | Tagebuch, Export |
| `js/88-sammeln.js` | Samentüten, Ziele, Jahreswechsel |
| `js/90-zeit.js` | Jahresrad, Zeitstreifen, Rückblick |
| `js/95-tour.js` | Tour |
| `js/99-start.js` | Schleife |

`python3 build.py` (in `prototype/`) fügt alles zu `index.html` zusammen; alle Module teilen sich einen Gültigkeitsbereich.

Wachstum, Erträge und Prognose bleiben vereinfachte Modellwerte.
