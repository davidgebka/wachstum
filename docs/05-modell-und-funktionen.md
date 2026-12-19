# Wachstum – Modell und Funktionen (Prototyp, Runde 5)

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
- **Krautfäule** (Phytophthora) auf Tomate und Kartoffel, seit Runde 5 nach dem **Hutton-Kriterium** (britischer Warndienst seit 2017):
  - Ein Hutton-Tag hat eine Nachttemperatur von mindestens 10 °C und mindestens 6 Stunden mit 90 % relativer Luftfeuchte oder mehr.
  - Das Klimamodell erzeugt dafür Nachttemperatur und feuchte Stunden. Mit echtem Wetter kommen sie aus den Stundenwerten von Open-Meteo.
  - Der Druck halbiert sich jeden Tag und steigt an jedem Hutton-Tag um 1. Über 1,7, also nach drei Hutton-Tagen in Folge, infiziert sich die Pflanze, ab Mitte Juni. Kranke Nachbarn stecken an.
  - Nasse, warme Tage lassen die Befallsstärke um 7 % pro Tag wachsen, trockene kaum (0,4 %).
  - Stehen Tomate und Kartoffel im selben Beet, steigt der Druck um 35 %.
  - **Regendach:** Druck auf Tomaten −75 %, langsamere Ausbreitung. **Kranke Blätter entfernen** halbiert die Befallsstärke.
  - Befall senkt den Ertrag in der Erntezeit um bis zu 85 % bei Tomaten. Bei Kartoffeln sind es bis zu 45 %, weil die Knollen schon angelegt sind.
  - Ergebnis, 4 Standorte × 3 Jahre: Krautfäule an Freilandtomaten in 11 von 12 Saisons, meist 15–45 % weniger Tomaten.
- **Schnecken:**
  - Der Druck steigt nach Regentagen mit mindestens 2 mm unter 27 °C, von April bis September.
  - Junge Pflanzen in den ersten 28 Tagen werden angefressen, je nach Anfälligkeit: Salat 1, Kohlrabi und Endivie 0,9, Tomate 0,2, Möhre 0,3.
  - Schutz: **Schneckenkragen** (−80 %), **Absammeln** (−65 % für 6 Tage), Igel im Garten (−30 %).
- Neuer Modus **Gesundheit** färbt die Felder nach Befall. Das Panel zeigt Krautfäule-Wetter und Schneckendruck als Balken mit Gegenmaßnahmen. „Diese Woche“ warnt rechtzeitig.

### 1.5 Eigener Garten
- **Garten bearbeiten:**
  - Name; Standort (9 Orte: Ulm, Hamburg, Berlin, Köln, Freiburg, München, Leipzig, Wien, Zürich) mit eigener Sonnenbahn und eigenem Klima.
  - Rasengröße; Obstbäume pflanzen und roden (Art, Sorte, Unterlage, siehe [07-obstbaeume.md](07-obstbaeume.md)).
  - Beete anlegen, löschen, Breite und Tiefe in 30-cm-Schritten, Höhe, Hochbeet oder Bodenbeet.
- Beete, Bäume, Schuppen und Kompost lassen sich in der 3D-Ansicht mit Finger oder Maus verschieben.
- **Echtes Wetter:** Ein Knopf lädt gemessene Tageswerte (Regen, Höchst- und Tiefsttemperatur, Verdunstung, Stunden mit hoher Luftfeuchte) aus dem Open-Meteo-Archiv. Im laufenden Jahr kommt der 7-Tage-Wetterbericht dazu. Gesendet werden nur die Koordinaten des gewählten Orts, nichts über die Person. Geht das nicht, etwa wegen der Sicherheitsregeln des Artefakts, bleibt das Klimamodell aktiv, und der Prototyp sagt das.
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
  - Neuer Standardgarten: Spielstände ohne `gv` (Gartenversion) bekommen beim Laden einmalig den neuen Standardgarten. Was am alten Grundriss hängt (Eingriffe, Baumeingriffe, Vorfrucht, abgehakte Aufgaben), fällt weg; Tagebuch, Jahr, Ziele, Figur, Modus und Einstellungen bleiben. Ein Hinweis erscheint einmal.
- Geladene Spielstände werden geprüft:
  - Beet-IDs nur aus Buchstaben und Ziffern.
  - Namen ohne spitze Klammern und Anführungszeichen.
  - Zahlen begrenzt, unbekannte Kulturen verworfen.
  - CSV-Felder werden gegen Formel-Einschleusung geschützt.

### 1.7 Gemütliche Ebene
- **Samentüten:** Jede Kultur, die einmal geerntet wurde oder geblüht hat, gibt eine Tüte (15 insgesamt). Darauf stehen Familie, Pflanzfenster, Lichtbedarf und ein Tipp zur Samengewinnung.
- **26 Ziele**, darunter: erste Tomate, 10 kg und 40 kg in einer Saison, mehr als die Hälfte des Gießwassers aus der Tonne, sechs Felder blühen gleichzeitig, Igel eingezogen, Katze gestreichelt, Meisen im Nistkasten, Jahr ohne Fruchtfolge-Konflikt, Wetterfrosch und Tagebuch. Ziele zählen nur, während die Zeit läuft, nicht beim Vorspulen mit dem Jahresrad.
- **Bienen** fliegen über blühende Felder (Ringelblume, Phacelia, Erdbeere, Basilikum, Kürbis, Tomate, Bohne).
- **Laubhaufen anlegen:** Im nächsten Jahr zieht ein Igel ein, ist zu sehen und frisst Schnecken.
- **Kurze Tour** beim ersten Besuch in 5 Schritten, jederzeit wieder aufrufbar.

## 2. Neu in Runde 5

### 2.1 Fehler behoben
- **Jahreswechsel:** Vorzeitig abgeräumte Pflanzungen bleiben abgeräumt. Vorher lief die Tomate im Folgejahr bis Oktober weiter und verdeckte den Feldsalat, dessen Ernte trotzdem gezählt wurde. Pflanzungen, die nie wachsen konnten, bringen keinen Ertrag mehr.
- **Beete tauschen** wird nur angeboten, wenn es Konflikte wirklich verringert, mit Anzeige „vorher → nachher“. Blühpflanzen ohne Ertrag zählen nicht als Konflikt.
- **Umbenennen** lässt sich rückgängig machen.
- **Beete können sich nicht mehr überlappen**, auch nicht mit Baum oder Schuppen.
- Tagebuch meldet, warum ein Eintrag nicht gespeichert wurde. Der Hinweis zur Beleglage ist klar beschriftet. Datumsangaben wie „32. Dez“ kommen nicht mehr vor.

### 2.2 Echter Kalender, Wärmesumme und Frost
- **Echter Kalender** (Garten bearbeiten): Heute ist das wirkliche Datum, die Zeit läuft in Echtzeit. Nach einer Pause holt der Garten die vergangenen Tage und Jahre nach.
- **Entwicklung nach Wärmesumme:** Jede Kultur hat eine Basistemperatur (Tomate 8 °C, Bohne 7 °C, Salat 4 °C, Feldsalat 3 °C …). Reife und Ernte verschieben sich mit dem Wetter des Jahres, höchstens auf das 0,6- bis 1,6-Fache der Normaldauer. Freiburg ist etwa zwei Wochen früher, Hamburg später.
- **Spätfrost:** Empfindliche Kulturen (Tomate, Basilikum, Kürbis, Bohne, Kartoffel nach dem Auflaufen) nehmen Schaden, junge Pflanzen stärker. **Vlies** hält etwa 2,5 Grad ab, fünf Nächte lang. „Diese Woche“ warnt, sobald Frost in Sicht ist.
- **Erster Herbstfrost** beendet Tomate, Kürbis und Basilikum. Das Panel erinnert rechtzeitig ans Ernten.

### 2.3 Wetterbericht
- Im Garten-Panel steht eine 7-Tage-Leiste: Symbol, Höchst- und Tiefstwert, Regen. Frostnächte sind blau.
- Ist echtes Wetter geladen, ist es der Wetterbericht von Open-Meteo, sonst die Aussicht des Modellwetters.

### 2.4 Aufgaben abhaken
- Jede Aufgabe in „Diese Woche“ hat ein Kästchen. Abgehakt landet sie im Tagebuch; ein zweiter Klick nimmt das zurück.
- Pflegeaufgaben wirken gleich im Modell: Kompost geben, Gießen, Vlies, kranke Blätter entfernen, Schnecken absammeln, Blattläuse abspritzen.
- Die Kalenderdatei (ICS) erinnert am Tag jeder Aufgabe um 8 Uhr.

### 2.5 Platzbedarf und Sorten
- **Platzbedarf:** Tomate 60 × 60 cm, Kürbis 90 × 90 cm, Kartoffel 30 × 60 cm. Eine große Pflanze bekommt ihr Feld und teilt sich die freien Nachbarfelder mit anderen großen Pflanzen. Niedrige Unterpflanzung lässt ihr 60 %, mittelhohe 30 %, der Beetrand als Überhang 50 %.
- Zu eng gepflanzt sinkt der Ertrag je Pflanze mit (Platz/Bedarf)^0,6. Je m² steigt er dabei etwas, wie in Dichteversuchen.
- In der Beetansicht zeigt ein Kreis den Platzbedarf, grün oder orange. Das Panel nennt „Platz 1,8 von 4 Feldern“.
- Der Beispielgarten hat jetzt einen Kürbis mit genug Platz statt zwei zu eng gesetzter.
- **Sorten**, freigeschaltet mit der Samentüte der Kultur:
  - Tomate ‚Harzfeuer‘ (früh, robust, kleiner) und ‚Phantasia‘ (krautfäuletolerant).
  - Kartoffel ‚Annabelle‘ (früh, oft vor der Krautfäule geerntet) und ‚Sarpo Mira‘ (sehr resistent, spät).
  - Kürbis ‚Butternut‘ (braucht Wärme).
  - Möhre ‚Rodelika‘ (späte Lagermöhre).
- Sorten verschieben Reife und Ernte, ändern den Ertrag und die Anfälligkeit für Krautfäule. Neue Pflanzungen übernehmen die zuletzt gewählte Sorte.

### 2.6 Vorkultur, Fensterbank, Einkaufsliste
- **Vorkultur:** Lauch 10 Wochen vor dem Auspflanzen auf der Fensterbank säen, Tomate 8, Basilikum 6, Kohlrabi und Endivie 5, Salat 4, Kürbis 3½. Kartoffeln 4 Wochen vorkeimen.
- Aufgaben dazu: säen, pikieren nach zwei Wochen, die Woche vor dem Auspflanzen abhärten.
- Die **Fensterbank** zeigt als Bild, was gerade in Töpfen wächst, dazu eine Tabelle mit allen Terminen. Im Pflanzplan erscheint die Vorkultur als heller Balken.
- **Einkaufsliste:** Samen, Jungpflanzen, Pflanzkartoffeln, Steckzwiebeln, Saatgut in Metern Reihe oder m², sortiert nach dem Termin. Als Tabelle speicherbar und im Druck enthalten.

### 2.7 Fruchtfolge-Assistent
- Teilt die Beete nach Nährstoffbedarf ein: Starkzehrer (Tomate, Kürbis, Kartoffel, Lauch), Mittelzehrer (Kohlrabi, Möhre, Zwiebel, Salat, Endivie, Basilikum) oder Schwachzehrer (Bohne, Feldsalat, Ringelblume).
- Er sucht die Verteilung der Beetpläne, die Anbaupausen der Familien einhält und dem Kreis Stark → Mittel → Schwach folgt. Bis zu 7 Beete prüft er vollständig, darüber schrittweise.
- Er zeigt vier Jahre im Voraus, wo Pausen fehlen würden. Bei anderer Beetgröße wird der Plan nach der Lage im Beet übertragen. Mehrjährige Beete bleiben stehen.
- Im laufenden Jahr wird der Vorschlag für den Jahreswechsel vorgemerkt. Zu Jahresbeginn lässt er sich sofort übernehmen.

### 2.8 Blattläuse und Nützlinge
- Läuse vermehren sich bei 17–29 °C ohne Regen am schnellsten. Starkregen ab 8 mm spült sie ab, unter 13 °C nehmen sie ab.
- Anfälligkeit: Buschbohne 1 (Schwarze Bohnenlaus), Kohlrabi 0,8, Salat 0,7, Endivie 0,5, Kürbis und Kartoffel 0,4, Tomate und Basilikum 0,3.
- Marienkäfer, Schwebfliegen und Florfliegen folgen der Lausdichte mit Verzug. Blühende Ringelblume, Phacelia und Basilikum fördern sie.
- Abspritzen mit dem Wasserstrahl wirft zwei Drittel der Läuse ab und stört die Nützlinge wenig. Verlust bis 45 % bei Dauerbefall, meist 0–12 %. In der Beetansicht krabbeln Marienkäfer.

### 2.8a Tiere im Garten
- **Nachbarskatze:** kommt an trockenen Tagen vorbei (Frühjahr bis Herbst öfter). Freie, unbemulchte Felder und frisch gesäte Reihen (jünger als 18 Tage) reizen sie zum Scharren: Die Saat nimmt dann 30 % Schaden, und ein Haufen bleibt liegen, bis man ihn wegräumt (Aufgabe). Gesteckte Zweige halten sie vom Beet fern. Besuche sind je Jahr und Standort fest ausgewürfelt, damit beide Modi gleich rechnen. Im Gartenbild kann man sie antippen und streicheln.
- **Meisen:** Mit einem Nistkasten (bis Mitte April aufgehängt, sonst ab nächstem Jahr) brüten Meisen und fressen von Mitte April bis Anfang Juli zusätzlich etwa 7 % der Blattläuse am Tag. Buschbohnen tragen dadurch spürbar mehr.
- **Bestäubung:** Kürbis und Erdbeere brauchen Hummeln und Bienen. Sie fliegen erst ab etwa 8 °C, voll ab 16 °C, und kaum bei Regen. Blühende Nachbarn (Ringelblume, Phacelia) locken mehr an. Schlechtes Flugwetter in der Blüte kostet bis zu 40 % (Kürbis) bzw. 20 % (Erdbeere) Ertrag.
- **Nur Stimmung, mit Hinweisen beim Antippen:** Amseln, Rotkehlchen (kommt näher, wenn die Figur gräbt), Schwalben (fliegen tief, wenn es morgen regnet), Hummeln, Schmetterlinge je Jahreszeit, Regenwürmer nach Regen, Igel (rollt sich beim Antippen ein). Sichtbare Schnecken folgen dem Schneckendruck; antippen sammelt sie ab.

### 2.9 Sichtbares Wetter und Geräusche
- Regen fällt als Striche, Schnee als Flocken, eine Schneedecke färbt den Rasen weiß.
- Der Rasen ändert die Farbe mit der Jahreszeit und wird in Trockenphasen strohig.
- **Geräusche** (aus, bis man sie einschaltet): Regenrauschen und Vogelstimmen im Frühjahr und Sommer, im Browser erzeugt.

### 2.10 Kompostkreislauf
- Auf den Haufen kommen:
  - Erntereste: Tomate 8 l, Kürbis 10 l je Pflanze …
  - Küchenabfälle: etwa 220 l im Jahr.
  - Herbstlaub von den Obstbäumen.
- Die Rotte hängt von der Temperatur ab (Q10 = 2, bei 10 °C 0,5 % am Tag). Umsetzen im Frühjahr beschleunigt sie um 30 %. Aus Frischmaterial wird Kompost mit halbem Volumen.
- „Kompost geben“ (3 l/m²) nimmt reifen Kompost vom Haufen. Reicht er nicht, nennt das Panel die Menge, die zugekauft werden müsste.
- Der Füllstand ist am Haufen zu sehen, der Vorrat geht ins nächste Jahr mit.

### 2.11 Bedienung und Technik
- **Desktop:** Das Panel ist breiter (bis 440 px), das Jahresrad lässt sich einklappen. Die Ansichts-Chips passen bei 1280 px in eine Zeile.
- **App und offline:** Auf GitHub Pages lässt sich der Prototyp als App installieren (Manifest, Symbole) und läuft nach dem ersten Besuch ohne Netz (Service Worker).
  - three.js r128 liegt dafür in `prototype/lib/` (MIT-Lizenz beigelegt).
  - `artifact.html` ist dieselbe Seite mit three.js vom CDN für die Ansicht in Claude.
- **Tests:** `tests/` enthält eine Playwright-Suite für Bedienung, Modellplausibilität und Handy-Ansicht (siehe `tests/README.md`).

## 3. Kalibrierung

| Größe | Vorher | Jetzt | Quelle |
|---|---|---|---|
| Kc Mitte Kartoffel | 1,10 | 1,15 | FAO-56, Tab. 12 |
| Kc Mitte Zwiebel | 0,90 | 1,05 | FAO-56 (Zwiebel, trocken) |
| Kc Mitte Möhre | 1,00 | 1,05 | FAO-56 |
| Kc Mitte Kohlrabi | 1,00 | 1,05 | FAO-56 (Kreuzblütler) |
| Kc Mitte Salat, Endivie | 0,95 | 1,00 | FAO-56 (Salat) |
| Ertrag Kartoffel je Feld (30 × 30 cm) | 1,1 kg | 0,65 kg | Gartenertrag etwa 4–5 kg/m²; Feldertrag 300–450 dt/ha |

Tomate (1,15), Bohne (1,05), Kürbis (1,0), Erdbeere (0,85) und Lauch (1,0) stimmten schon mit FAO-56 überein.

**Ergebnis für das Beispieljahr Ulm 2026 (Runde 5, mit Krautfäule, Platzbedarf und Blattläusen):**
- Tomate etwa 8,8 kg von 4 Pflanzen (2,2 kg je Pflanze).
- Kartoffel 5,3 kg auf 1,44 m² (16 Pflanzen dicht gesetzt, etwa 3,7 kg/m²).
- Kürbis 2,3 kg von einem Hokkaido.
- Erdbeeren 3,5 kg.
- Gießwasser rund 900 l, gut die Hälfte aus der Tonne.

**Geprüft am 14. Dezember 2026:** Die Stickstoffaufnahme je Kultur ist Zeile für Zeile gegen die Stickstoffbedarfswerte der DüV (Anlage 4, Tabelle 4; Kartoffel Tabelle 2) abgeglichen. Die Aufnahme im Modell liegt unter dem Bedarfswert, der einen Vorrat im Boden einschließt. Nur Kürbis lag darüber und ist von 190 auf 130 kg N/ha gesenkt. Die Tabelle steht in `09-roadmap.md` unter „Daten prüfen“. Für Tomate, Basilikum, Ringelblume und Phacelia fehlt noch eine Quelle. Die neuen Kulturen aus Phase 3 (Mangold 150, Erbse 50, Rote Bete 160, Paprika 170, Schnittlauch 80, Thymian 40, Salbei 60, Pfefferminze 100 kg N/ha) sind noch nicht gegen die Tabelle geprüft: Aus der Arbeitsumgebung dieser Runde war gesetze-im-internet.de nicht erreichbar.

## 4. Aufbau des Codes

Der Prototyp besteht jetzt aus Modulen unter `prototype/src/`:

| Datei | Inhalt |
|---|---|
| `shell.html` | HTML und CSS |
| `js/01-formen.js` | Pflanzenformen (Path2D) |
| `js/10-datum.js` | Datum |
| `js/20-kulturen.js` | Kulturen, Pflanzfenster, Familien, Anbaupausen, Pflanzplan je Feld |
| `js/25-obst.js` | Obstarten, Sorten, Unterlagen, Beispielbaum |
| `js/30-garten.js` | Gartendaten, Prüfung, Beete und Felder |
| `js/40-simulation.js` | Wetter, Licht, Tagessimulation für Wasser, Stickstoff, Krankheiten, Schnecken und Ertrag |
| `js/45-baum.js` | Obstbaum-Jahr: Blüte, Frost, Bestäubung, Behang, Schorf, Wickler, Schnitt, Veredeln, Vorschau (siehe [07-obstbaeume.md](07-obstbaeume.md)) |
| `js/50-zustand.js` | Speichern, Laden, Migration |
| `js/55-…` bis `js/70-…` | Pflanzenbild, 3D-Szene, Tiere (Bienen, Igel, Marienkäfer), Getier mit Katze, Vögeln, Insekten und Nistkasten (`66-getier.js`), Wetter und Geräusche (`63-wetter.js`), Figur und Wegsuche (`64-figur.js`), Kamera |
| `js/76-modus.js` | Umschalten zwischen Planung und Cozy |
| `js/78-befehle.js` | Befehlsschicht `CMD`: jede Änderung an Plänen, Eingriffen, Beeten und Aufgaben; Einsammeln der Ernte (`CMD.harvest`, `ripeIn`) |
| `js/80-panel.js` | Panel (Planung) |
| `js/81-baum-panel.js` | Obstbaum-Panel (Planung und Cozy), Bäume im Gartenbau, Reiserbank |
| `js/82-editor.js` | Pflanz-Editor, Pinsel, Rückgängig |
| `js/83-cozy.js` | Cozy-Panel, Stimmungen, Aufgaben mit Handlungen der Figur, Ernten, Samentüten, Vorspulen, Gießen-Frage, Jahreszeiten-Streifen, Charakter-Editor, Sprechblase mit Knöpfen |
| `js/84-gartenbau.js` | Garten bearbeiten |
| `js/86-tagebuch.js` | Tagebuch, Export |
| `js/87-vorkultur.js` | Fensterbank, Einkaufsliste |
| `js/88-sammeln.js` | Samentüten, Ziele, Jahreswechsel |
| `js/89-fruchtfolge.js` | Fruchtfolge-Assistent |
| `js/90-zeit.js` | Jahresrad, Zeitstreifen, Rückblick |
| `js/95-tour.js` | Tour |
| `js/99-start.js` | Schleife |

`python3 build.py` (in `prototype/`) fügt alles zusammen; alle Module teilen sich einen Gültigkeitsbereich. Es entstehen `index.html` (Pages, App, offline), `artifact.html` (CDN) und `sw.js` mit einer Cache-Version aus dem Inhalt.

Wachstum, Erträge und Prognose bleiben vereinfachte Modellwerte.
