# Zwei Modi, eine Simulation

Runde 6 teilt den Prototyp in zwei Arten zu spielen. Beide zeigen denselben Garten und rechnen mit derselben Simulation:

- **Planung**: wissenschaftlich und beschreibend. Alle Zahlen, Datenansichten (Wurzeln, Licht, Stickstoff, Wasser, Gesundheit), Beleglage, Exporte, Fruchtfolge-Tabelle, frei drehbare Kamera mit Ansichtswürfel.
- **Cozy**: gemütlich. Eine kleine Figur läuft zu dem Beet, das du dir ansiehst. Feste Iso-Ansicht, Stimmungen statt Prozenten, Sterne statt Ertragszahlen, Samentüten zum Pflanzen, Jahreszeiten-Streifen statt Jahresrad.

Umschalten geht jederzeit oben im Panel („Planung“ | „Cozy“). Tag, Tempo, gewähltes Beet und gewähltes Feld bleiben dabei erhalten. Neue Spielende werden beim ersten Start gefragt, wie sie anfangen möchten.

## 1. Warum die Simulation gleich bleibt

Drei Schichten, mit klaren Grenzen:

| Schicht | Dateien | Kennt den Modus? |
|---|---|---|
| Modell | `20-kulturen`, `30-garten`, `40-simulation` | nein |
| Befehle | `78-befehle.js` (`CMD`) | nein |
| Darstellung | Szene, Kamera, Panel (`80-panel`), Cozy-Panel (`83-cozy`), Figur (`64-figur`) | ja |

- **Jede Änderung läuft über `CMD`**: Eingriffe (gießen, Kompost, Vlies, Blätter, Schnecken, Läuse), Regendach, Schneckenkragen, Laubhaufen, Gießautomatik, Ausgeizen, Pflanzen, Folgekultur, Verschieben, Abräumen, Sorte, Aufgabe abhaken, Kompost umsetzen. Die Knöpfe im Planungs-Panel und im Cozy-Panel lesen nur aus, was angeklickt wurde, und rufen denselben Befehl mit denselben Argumenten auf.
- **Der Modus ist reine Ansicht**: `st.mode` (`plan` oder `cozy`) und das Aussehen der Figur (`st.chr`) werden gespeichert, gehen aber nirgends in die Rechnung ein.
- **Die Figur hat keine Wirkung**: Sie zeigt eine Arbeit erst, nachdem der Befehl schon ausgeführt ist. Ob sie noch läuft, ändert nichts.
- **Belohnungen sind nur kosmetisch**: Besondere Hüte kommen mit erreichten Zielen. Alles, was im Modell wirkt, gibt es in beiden Modi.

Die Tests prüfen das (`tests/modi.spec.js`, `tests/cozy.spec.js`):

1. Die Quelltexte von Modell und Befehlen enthalten keinen Bezug auf den Modus.
2. Dieselben Befehle nur in Planung, nur in Cozy und abwechselnd ergeben dieselben gespeicherten Modelldaten und dieselbe Prüfsumme über alle Tagesreihen der Simulation (Wasser, Stickstoff, Gesundheit, Ertrag, Tonne, Kompost).
3. Umschalten mitten im Jahr ändert weder Daten noch Prüfsumme.
4. Eine Aufgabe mit „Machen“ im Cozy-Modus ergibt dasselbe wie das Abhaken derselben Aufgabe in der Planung.

## 2. Cozy im Einzelnen

### 2.1 Kamera
Feste Isometrie (30° Neigung), Drehen nur in 90-Grad-Schritten über die Pfeile, das Haus zeigt wieder den ganzen Garten. Ziehen verschiebt, zwei Finger oder das Mausrad zoomen zwischen Garten und Beet. Die Nahansicht einer einzelnen Pflanze gibt es hier nicht. Ist im Garten nah herangezoomt, folgt die Kamera der laufenden Figur.

### 2.2 Stimmungen
Eine einzige Funktion `moodOf(Feld, Tag)` übersetzt Modellwerte mit festen Schwellen. Es sind dieselben Schwellen, bei denen auch die Planung warnt:

| Stimmung | Bedingung |
|---|---|
| krank | Krautfäule an mehr als 2 % der Blätter |
| angeschlagen | Schnecken- oder Frostschaden über 20 % in den ersten fünf Wochen |
| friert | Nachtfrost, junge Pflanze ohne Vlies |
| Läuse | Blattläuse im Beet über 0,3 und anfällige Kultur |
| durstig | Wasserbedarf der letzten 3 Tage zu weniger als 60 % gedeckt |
| hungrig | Stickstoff der letzten 7 Tage zu weniger als 72 % gedeckt |
| zu eng | weniger als 85 % des Platzbedarfs |
| erntereif | im Erntefenster |
| keimt | in den ersten zwei Wochen |
| zufrieden | sonst |

Die Lupe (oben rechts im Panel) zeigt zu jeder Stimmung den Grund in Zahlen, zu Aufgaben den genauen Text und im Vorratskorb die Kilos.

### 2.3 Was der Garten heute braucht
Höchstens drei Aufgaben aus derselben Liste wie in der Planung, zuerst die, die direkt im Modell wirken. „Machen“ führt den Befehl aus, dann läuft die Figur hin und zeigt die Arbeit. Die wichtigste Aufgabe steht zusätzlich in der Sprechblase über der Figur.

### 2.4 Pflanzen mit Samentüten
Ein freies Feld wählen, „Säen und pflanzen“: Jede Kultur erscheint als Samentüte mit 0 bis 3 Sternen. Die Sterne kommen aus derselben Ertragsvorschau (`evalPlan`), die die Planung in Prozent zeigt (3 Sterne ab 75 %, 2 ab 50 %, 1 über 15 %). Hinweise „mag die Nachbarn“ und „stand hier zuletzt“ kommen aus Mischkultur und Fruchtfolge. Steht schon etwas im Feld, heißt der Knopf „Was danach?“ und bietet Folgekulturen an. Gepflanzt wird immer „ab heute“, wie in der Planung mit dieser Einstellung. Beim Öffnen der Samentüten hält die Zeit an.

### 2.5 Figur und Charakter-Editor
Flach gezeichnet wie die Pflanzen, als senkrechte Fläche, die sich nur um die Hochachse zur Kamera dreht. So verdecken Beete und Baum sie richtig. Laufzyklus mit vier Bildern, Ansicht von vorn und hinten, Haltungen für Gießen, Knien und Korb. Im Stand atmet die Figur leicht und zwinkert alle paar Sekunden (aus bei „Bewegung reduzieren“). Gesicht, Pony, Kappenschirm und Stiefelspitzen rücken ein paar Pixel in Laufrichtung (Dreiviertel-Blick); Licht kommt von links oben, hinteres Bein und hinterer Arm sind dunkler.

**Hut und Frisur.** Die Figur wird in Ebenen gezeichnet: Haar hinten, Körper, Kopf, Pony, Hut. Jeder Hut hat eine Kante, bis zu der er reicht; Haar darüber wird abgeschnitten, damit nichts durch den Hut ragt. Die Hutgröße folgt dem Haarvolumen (Locken 12 % weiter, Glatze etwas enger), Krempen werfen einen leichten Schatten auf die Stirn. Der Dutt verschwindet unter Strohhut, Sonnenhut und Mütze, wird mit der Kappe zum Pferdeschwanz durch die Lasche und bleibt mit Blumenkranz sichtbar. Ein Test zeichnet alle Frisuren mit allen Hüten von vorn und hinten und prüft, dass oberhalb der Hutkante kein Haar zu sehen ist.

Laufen: ein Raster mit 10 cm Weite über den Rasen. Beete, Baumstamm, Schuppen, Tonne, Komposthaufen und Laubhaufen sind Hindernisse. Den Weg findet A* mit acht Richtungen, danach wird er geglättet. Ziel ist der freie Platz am Beetrand, der dem Feld am nächsten liegt; die Seite zur Kamera wird bevorzugt. Ein Tipp auf den Rasen schickt die Figur dorthin.

Editor: große Vorschau (vorn, hinten, laufen, gießen), Name darüber, drei Reiter:
- **Kopf**: Haut (6 Töne), Frisur (kurz, Bob, lang, Zopf, Locken, Dutt, ohne), Haarfarbe, Hut
- **Kleidung**: Oberteil, Muster (uni, Streifen, Karo), Hose oder Latzhose, Hosenfarbe, Stiefel
- **Extras**: Sommersprossen, Brille oder Halstuch

Frisuren, Hüte, Muster, Hosen und Extras erscheinen als kleine Bilder mit der aktuellen Figur, so sieht man gleich, wie ein Hut zur Frisur passt. „Würfeln“ stellt eine zufällige Figur zusammen, „Zurück“ nimmt die letzten Änderungen zurück. Strohhut, Mütze und ohne gibt es von Anfang an. Sonnenhut (Ziel „Rot und reif“), Blumenkranz (Ziel „Bienenweide“) und Kappe (Ziel „Zweites Jahr“) kommen mit Zielen; vorher tragen sie ein Schloss und lassen sich anprobieren, gespeichert bleibt aber der letzte freie Hut.

Gespeichert wird je Eigenschaft die Stelle in der Liste. Neue Frisuren und der sechste Hautton stehen deshalb hinten in den Listen, und Spielstände ohne Muster oder Extra bekommen „uni“ und „keins“. Alte Figuren sehen also aus wie vorher, nur neu gezeichnet.

### 2.6 Jahreszeiten, Vorratskorb, kleine Ziele
Statt des Jahresrads ein Streifen mit den vier Jahreszeiten: ziehen wählt den Tag, „Pause“, „Spielen“ (ein Tag pro Minute) und „Schnell“ (ein Tag pro Sekunde). Der Vorratskorb zeigt die bisherige Ernte als Körbe (ein Korb etwa 2 kg). Die nächsten zwei offenen Ziele stehen als kleine Aufgaben im Panel.

### 2.7 Was Cozy weglässt
Datenansichten, Zeitstreifen, Ansichtswürfel, Beleglage, Export, Tagebuch, Gartenbau, Pinsel, Fruchtfolge-Tabelle und Sortenwahl. Die Sorte, die zuletzt in der Planung gewählt wurde, gilt auch beim Pflanzen im Cozy-Modus. Wer etwas davon braucht, schaltet kurz in die Planung; der Garten bleibt derselbe.
