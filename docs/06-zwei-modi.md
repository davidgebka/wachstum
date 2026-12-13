# Zwei Modi, eine Simulation

Runde 6 teilt den Prototyp in zwei Arten zu spielen. Beide zeigen denselben Garten und rechnen mit derselben Simulation:

- **Planung**: wissenschaftlich und beschreibend. Alle Zahlen, Datenansichten (Wurzeln, Licht, Stickstoff, Wasser, Gesundheit), Beleglage, Exporte, Fruchtfolge-Tabelle, frei drehbare Kamera mit Ansichtswürfel.
- **Cozy**: gemütlich. Eine kleine Figur läuft zu dem Beet, das du dir ansiehst. Feste Iso-Ansicht, Stimmungen statt Prozenten, Sterne statt Ertragszahlen, Samentüten zum Pflanzen, Jahreszeiten-Streifen statt Jahresrad.

Umschalten geht jederzeit oben im Panel („Planung“ | „Cozy“). Tag, Tempo, gewähltes Beet und gewähltes Feld bleiben dabei erhalten. Neue Spielende werden beim ersten Start gefragt, wie sie spielen möchten; hinter der Frage steht schon der ruhige Cozy-Garten. „Überspringen“ lässt die Planung, wie sie war. Wer „Gemütlich“ wählt, wird noch gefragt, wie es losgeht (siehe 2.8).

## 1. Warum die Simulation gleich bleibt

Drei Schichten, mit klaren Grenzen:

| Schicht | Dateien | Kennt den Modus? |
|---|---|---|
| Modell | `20-kulturen`, `25-obst`, `30-garten`, `40-simulation`, `45-baum` | nein |
| Befehle | `78-befehle.js` (`CMD`) | nein |
| Darstellung | Szene, Kamera, Panel (`80-panel`), Cozy-Panel (`83-cozy`), Figur (`64-figur`) | ja |

- **Jede Änderung läuft über `CMD`**: Eingriffe (gießen, Kompost, Vlies, Blätter, Schnecken, Läuse), Regendach, Schneckenkragen, Laubhaufen, Gießautomatik, Ausgeizen, Pflanzen, Folgekultur, Verschieben, Abräumen, Sorte, Aufgabe abhaken, Kompost umsetzen, Zweige gegen die Katze stecken (`CMD.twigs`), Nistkasten (`CMD.nest`), Katzenhaufen wegräumen (`CMD.act('poop')`), Schnecke antippen (`CMD.act('slug')`). Die Knöpfe im Planungs-Panel und im Cozy-Panel lesen nur aus, was angeklickt wurde, und rufen denselben Befehl mit denselben Argumenten auf.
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
| krank | Krautfäule an mehr als 2 % der Blätter (nach „Blätter abzupfen“ fünf Tage „gut versorgt“) |
| Schnecken | Fraß über 20 % in den ersten fünf Wochen, und Schnecken sind gerade unterwegs |
| erholt sich | derselbe Schaden, aber nichts mehr zu tun (neutrales Gesicht) |
| friert | Nachtfrost, junge Pflanze ohne Vlies |
| Läuse | Blattläuse im Beet über 0,3 und anfällige Kultur, nicht in den letzten 4 Tagen abgespritzt |
| durstig | Wasserbedarf der letzten 3 Tage zu weniger als 60 % gedeckt, nicht in den letzten 2 Tagen gegossen |
| hungrig | Stickstoff jetzt oder in den nächsten vier Wochen zu weniger als 72 % gedeckt, kein Kompost seit 30 Tagen: genau die Regel der Aufgabe „Kompost geben“ (`nNeed`) |
| erntereif | reif und noch nicht eingesammelt |
| zu eng | weniger als 85 % des Platzbedarfs (neutrales Gesicht mit Hinweis für das nächste Mal) |
| gut versorgt | in den letzten 3 Tagen gegossen, gedüngt oder gepflegt |
| wächst an | in den ersten zwei Wochen |
| zufrieden | sonst |

Traurig schaut eine Pflanze nur, wenn man ihr gerade helfen kann; zu jeder Stimmung steht ein kurzer Hinweis, was hilft. Nach einer Arbeit wechselt das Gesicht sofort auf „gut versorgt“. Die Lupe (oben rechts im Panel) zeigt zu jeder Stimmung den Grund in Zahlen, zu Aufgaben den genauen Text und im Vorratskorb die Kilos.

### 2.3 Was der Garten heute braucht
Alle Aufgaben aus derselben Liste wie in der Planung (Pflege, Säen und Pflanzen, Fensterbank, Ausgeizen, Anhäufeln, Laubhaufen, Nachkultur), dazu „reif zum Einsammeln“. Es stehen höchstens fünf da: Ernten zuerst, dann was direkt im Modell wirkt. „Machen“ führt den Befehl aus, dann läuft die Figur hin und zeigt die Arbeit mit einem kleinen Herz, Tropfen oder Korb. „Säen“ bei einer Nachkultur öffnet gleich die Samentüten im richtigen Feld.

Die wichtigste Aufgabe steht zusätzlich in der Sprechblase über der Figur. Im Beet sagt die Sprechblase, wie es der gewählten Pflanze geht, und hat den passenden Knopf direkt dabei („Gießen“, „Kompost“, „Ernten“, „Säen“ …). Im Beet sind die Pflegeknöpfe hervorgehoben, die gerade gebraucht werden.

### 2.3a Ernten
Die Ernte rechnet das Modell wie immer. „Ernten“ sammelt ein, was davon bis heute reif und noch nicht im Korb ist (`CMD.harvest`, gespeichert in `st.pick`). Das ändert keine Eingabe der Simulation; ein Test prüft, dass der Simulations-Fingerabdruck gleich bleibt. Gezählt wird nur, was noch steht oder höchstens fünf Tage abgeerntet ist. Der Vorratskorb zeigt nur Selbstgeerntetes. Obst gehört dazu: Statt der Merkzettel-Aufgabe „… pflücken“ erscheint „Apfelbaum: Äpfel sind reif“, sobald genug hängt; geerntet wird der Anteil des Baumertrags, der bis heute reif und noch nicht gepflückt ist (`ripeTree`, dieselbe Rechnung wie `fruitByK`). Einen reifen Baum antippen erntet ebenfalls.

### 2.3b Gießen und Vorräte
Gefragt wird nicht vorab, sondern wenn der Regner zum ersten Mal gießen musste: „Der Regner hat gerade die Beete gegossen. Möchtest du lieber selbst gießen?“ (`czNewDay`). Die Antwort ist derselbe Schalter wie „Automatisch gießen“ in der Planung (`CMD.autoWater`) und steht auch unten im Garten-Panel. Wer selbst gießt, bekommt durstige Beete als Aufgabe; das Wasser kommt zuerst aus der Regentonne.

Unter den Beeten stehen Regentonne (voll, halb voll, fast leer, leer) und Kompost aus dem Haufen (reichlich, reicht für n Beete, aufgebraucht). Eine Kompostgabe braucht 3 l je m² aus dem Haufenmodell; ist der Haufen leer, ist der Knopf im Cozy-Modus gesperrt (die Planung kauft dann rechnerisch zu).

### 2.3c Vorspulen
„Vorspulen“ lässt die Zeit mit sechs Tagen pro Sekunde laufen. Es hält sofort nur für Dringendes: durstig, Frost, krank, Schnecken, Läuse, beim Baum Frost in der Blüte und Durst. Ernte hält nur, wenn eine Kultur zum ersten Mal im Jahr reif wird („Erntezeit! … Was reif ist, wartet ein paar Tage auf dich.“) oder kurz bevor sie verloren geht; dazwischen sammelt sie sich. Kommt dieselbe Plage (Schnecken, kranke Blätter, Läuse) im selben Beet binnen zwei Wochen wieder, zählt sie zu den Kleinigkeiten. Schöne Momente unterwegs werden danach erzählt („Inzwischen: …“). Kleinigkeiten (Kompost, Säen, Fensterbank, Baumpflege, Katzenhaufen) werden gesammelt; stehen sie eine Woche an, hält es mit „Ein paar Kleinigkeiten: …“. „1 Woche“ spult genau sieben Tage (oder bis Dringendes ansteht). Nach 75 ruhigen Tagen hält es ebenfalls. Ab November erscheint „Jahr abschließen“: Dann kommt der Jahresrückblick mit Korb, erreichten Zielen, der Wirkung der eigenen Handgriffe (2.8) und, falls nötig, einem Vorschlag zum Tauschen von Beeten für die Fruchtfolge.

### 2.4 Pflanzen mit Samentüten
Ein freies Feld wählen, „Säen und pflanzen“: Jede Kultur erscheint als Samentüte mit 0 bis 3 Sternen. Die Sterne kommen aus derselben Ertragsvorschau (`evalPlan`), die die Planung in Prozent zeigt (3 Sterne ab 75 %, 2 ab 50 %, 1 über 15 %). Hinweise „mag die Nachbarn“ und „stand hier zuletzt“ kommen aus Mischkultur und Fruchtfolge. Steht schon etwas im Feld, heißt der Knopf „Was danach?“ und bietet Folgekulturen an. Gepflanzt wird immer „ab heute“ (oder ab Beginn des Saatfensters, dann steht „ab …“ auf der Tüte), wie in der Planung mit dieser Einstellung. Die Tüten sind sortiert: was gut passt und viel trägt, zuerst; sechs stehen da, die übrigen hinter „Alle … Tüten“. Kulturen mit großem Platzbedarf sagen, wie viele Felder sie brauchen. Ist in den nächsten Nächten Frost angesagt, steht „verträgt Frost“ oder „Frost möglich: Vlies bereithalten“ auf der Tüte; das frierende Gesicht zeigen nur frostempfindliche Kulturen, sobald sie aufgelaufen sind (wie die Rechnung). Stand die Familie im Feld zuletzt, schlägt ein Knopf ein freies Feld in einem anderen Beet vor, wo sie nicht stand. Nach dem ersten Feld bleibt die Samentüte in der Hand: über weitere freie Felder wischen oder „Ganze Reihe“ (entlang der langen Seite des Beets, nur freie Felder). Das ist derselbe Pinsel wie in der Planung, mit „ab heute“. Beim Öffnen der Samentüten hält die Zeit an. Streichen und Abräumen lassen sich über „Rückgängig“ in der Meldung zurücknehmen.

### 2.5 Figur und Charakter-Editor
Flach gezeichnet wie die Pflanzen, als senkrechte Fläche, die sich nur um die Hochachse zur Kamera dreht. So verdecken Beete und Baum sie richtig. Laufzyklus mit vier Bildern, Ansicht von vorn und hinten, Haltungen für Gießen, Knien und Korb. Im Stand atmet die Figur leicht und blinzelt alle paar Sekunden (aus bei „Bewegung reduzieren“). Gesicht, Pony, Kappenschirm und Stiefelspitzen rücken ein paar Pixel in Laufrichtung (Dreiviertel-Blick); Licht kommt von links oben, hinteres Bein und hinterer Arm sind dunkler.

**Hut und Frisur.** Die Figur wird in Ebenen gezeichnet: Haar hinten, Körper, Kopf, Pony, Hut. Jeder Hut hat eine Kante, bis zu der er reicht; Haar darüber wird abgeschnitten, damit nichts durch den Hut ragt. Die Hutgröße folgt dem Haarvolumen (Locken 12 % weiter, Glatze etwas enger), Krempen werfen einen leichten Schatten auf die Stirn. Der Dutt verschwindet unter Strohhut, Sonnenhut und Mütze, wird mit der Kappe zum Pferdeschwanz durch die Lasche und bleibt mit Blumenkranz sichtbar. Ein Test zeichnet alle Frisuren mit allen Hüten von vorn und hinten und prüft, dass oberhalb der Hutkante kein Haar zu sehen ist.

Laufen: ein Raster mit 10 cm Weite über den Rasen. Beete, Baumstamm, Schuppen, Tonne, Komposthaufen und Laubhaufen sind Hindernisse. Den Weg findet A* mit acht Richtungen, danach wird er geglättet. Ziel ist der freie Platz am Beetrand, der dem Feld am nächsten liegt; die Seite zur Kamera wird bevorzugt (begrenzt, damit sie nicht ans andere Ende des Gartens läuft). Ein Tipp auf den Rasen schickt die Figur dorthin und bricht eine angefangene Arbeit ab. Ist nichts zu tun, schlendert sie ab und zu langsam zu einer Pflanze.

Editor: große Vorschau (vorn, hinten, laufen, gießen), Name darüber, drei Reiter:
- **Kopf**: Haut (6 Töne), Frisur (kurz, Bob, lang, Zopf, Locken, Dutt, ohne), Haarfarbe, Hut
- **Kleidung**: Oberteil, Muster (uni, Streifen, Karo), Hose oder Latzhose, Hosenfarbe, Stiefel
- **Extras**: Sommersprossen, Brille oder Halstuch

Frisuren, Hüte, Muster, Hosen und Extras erscheinen als kleine Bilder mit der aktuellen Figur, so sieht man gleich, wie ein Hut zur Frisur passt. „Würfeln“ stellt eine zufällige Figur zusammen, „Zurück“ nimmt die letzten Änderungen zurück. Strohhut, Mütze und ohne gibt es von Anfang an. Sonnenhut (Ziel „Tomatenkorb“: Tomaten selbst geerntet), Blumenkranz (Ziel „Nachkultur“) und Kappe (Ziel „Fleißig“: vierzig Arbeiten im Jahr) kommen mit Zielen, die man selbst erspielt; vorher tragen sie ein Schloss und lassen sich anprobieren, gespeichert bleibt aber der letzte freie Hut.

Gespeichert wird je Eigenschaft die Stelle in der Liste. Neue Frisuren und der sechste Hautton stehen deshalb hinten in den Listen, und Spielstände ohne Muster oder Extra bekommen „uni“ und „keins“. Alte Figuren sehen also aus wie vorher, nur neu gezeichnet.

### 2.6 Jahreszeiten, Vorratskorb, kleine Ziele
Statt des Jahresrads ein Streifen mit den vier Jahreszeiten: ziehen wählt den Tag, „Pause“, „Spielen“ (ein Tag in 20 Sekunden), „Schnell“ (ein Tag pro Sekunde) und „Vorspulen“. Der Vorratskorb zeigt die selbst geerntete Ernte als Körbe (ein Korb etwa 2 kg). Die Ziele stehen als Kapitel der laufenden Jahreszeit im Panel („Sommer im Garten · 2 von 5“), offene zuerst; siehe 2.8. Neue Ziele: „Erster Korb“, „Tomatenkorb“, „Volle Speisekammer“ (10 kg selbst geerntet), „Fleißig“, „Schmusekatze“, „Nistkasten“, „Meisenfamilie“.

### 2.6a Tiere
Im Garten laufen und fliegen Tiere herum (`66-getier.js`). Was sie im Modell bewirken, rechnet `40-simulation.js` ohne Bezug auf den Modus (siehe `05-modell-und-funktionen.md`, 2.8a); das Bild zeigt es nur.
- Die **Nachbarskatze** kommt an den Tagen, die das Modell auswürfelt, scharrt im Beet und legt sich danach an eine sichtbare Stelle in die Sonne. Antippen: Im Cozy-Modus geht die Figur hin, kniet sich hin, und die Katze dreht sich zum Bauchkraulen auf den Rücken und schnurrt (Ziel „Schmusekatze“). Den Haufen räumt man über die Aufgabe, den Knopf am Beet oder durch Antippen weg.
- **Vögel**: Amseln picken im Rasen, das Rotkehlchen kommt zur knienden Figur, Meisen fliegen in der Brutzeit zwischen Nistkasten und Beeten hin und her. Alle fliehen vor Figur und Katze. Schwalben fliegen tief, wenn es am nächsten Tag regnet.
- **Gastvögel, Futterhaus und Vogelbuch**: siehe `08-oekosystem-und-regionen.md`, Abschnitt 3. Arten und ihre Häufigkeit je Monat stehen im Regionen-Paket (`15-region.js`). Das Futterhaus und das Vogelbuch sind reine Darstellung.
- **Garten winterfest machen**: Regentonne leeren (sonst Frostriss), leere Beete abdecken (sichtbares Laub, mehr Stickstoff im nächsten Jahr), Karte „Winterfest“ in beiden Modi; siehe `08-oekosystem-und-regionen.md`, Abschnitt 4.
- **Insekten und Kleintiere**: Bienen, Hummeln und Schmetterlinge je nach Wetter und Jahreszeit, Schnecken an jungen Pflanzen bei hohem Schneckendruck, Regenwürmer nach Regen, der Igel.
- Antippen zeigt einen kurzen Hinweis, was das Tier im Garten tut. Beim schnellen Vorspulen springen die Tiere, statt zu laufen.

### 2.8 Einstieg und Spielspaß
Alles hier ist Darstellung (`85-spass.js`, Figur in `64-figur.js`). Was im Modell wirkt, läuft über dieselben Befehle wie in der Planung; die Gleichheitstests gelten weiter (`tests/spass.spec.js`).

- **Wie es losgeht**: „Garten übernehmen“ (Mitte Mai, bepflanzt) oder „Selbst anlegen“ (21. März, leere Beete; `CMD.fresh` streicht alle einjährigen Pflanzungen, Erdbeeren bleiben).
- **Erste Schritte zum Mitmachen** statt einer Tour, als Karte oben links im Garten: ein Beet antippen, einen leuchtenden Knopf drücken (oder im leeren Garten eine Samentüte), zurück in den Garten, vorspulen. Die passenden Stellen pulsieren. Währenddessen stehen höchstens zwei Aufgaben da, in den ersten zwei Wochen danach drei, dann wieder fünf. „Tour“ startet die Anleitung neu.
- **Kleidung nach Wetter**: Das Wetter des Tages zieht der Figur etwas über, gespeichert bleibt ihre Wahl (`dressFor` in `64-figur.js`). Bei Regen trägt sie Regenjacke mit Kapuze und Gummistiefel, unter 6 °C Jacke, Mütze und Schal, bei Schnee dazu Handschuhe, ab 25 °C kurze Ärmel, kurze Hose, Sandalen und Strohhut statt Mütze. Auf nassem Boden trägt sie Gummistiefel. Im Charaktermenü kann man das abschalten und das Wetter zum Anprobieren wählen.
- **Durchsichtig, wenn jemand dahinter steht**: Steht die Figur oder die Katze hinter einem Baum, dem Schuppen, der Tonne oder dem Kompost, wird das Hindernis weich auf 40 % Deckkraft ausgeblendet. Der Umriss bleibt sichtbar (`fadeTick` in `60-szene.js`). Das stärkere Ausblenden vor dem gewählten Beet bleibt, wie es war.
- **Figur**: Neue Spielende bekommen eine zufällige Figur. Nach der ersten Arbeit fragt eine Meldung „Willst du ihr Aussehen ändern?“ (Knopf „Anpassen“).
- **Kurze Aufgaben**: Baumaufgaben heißen kurz („Apfelbaum: Gürtel gegen Raupen“). „?“ an jeder Aufgabe zeigt den genauen Text aus der Planung und die Erklärung des Begriffs. Taucht ein Begriff zum ersten Mal auf (Ausgeizen, Kompost, Vlies, Fensterbank, Nachkultur, Anhäufeln, Laubhaufen, Ausdünnen, Wickler, Krautfäule, Fruchtmumien, Läuse), steht zwei Tage lang „Neu: …“ an der Aufgabe, höchstens eine Erklärung auf einmal.
- **Kamera zeigt die Arbeit**: Im ganzen Garten zoomt die Kamera sanft zur Figur und danach zurück; nicht beim schnellen Vorspulen, nicht während man die Kamera selbst bewegt, nicht bei „Bewegung reduzieren“.
- **Werkzeuge im Garten**: Gießkanne und Kompost unten links auf ein Beet ziehen oder antippen und dann ein Beet antippen (`CMD.act`). Eine **reife Pflanze antippen** erntet sie (`CMD.harvest` mit dieser Kultur).
- **Großes Werkzeug aus dem Schuppen**: Kleinzeug trägt die Figur am Gürtel (Handschaufel, Schere, Bindfaden), den Korb hat sie dabei. Für große Werkzeuge läuft sie erst zum Schuppen: Spaten (Kompost), Grabgabel (umsetzen, abräumen), Rechen (Laubhaufen, Schorflaub), Vlies (auch fürs Regendach), Nistkasten und Leiter (Baumschnitt, Ausdünnen, Mumien, Monilia). Die Gießkanne füllt sie an der Regentonne. Sie trägt das Werkzeug zur Arbeit, stellt es beim Arbeiten neben sich und bringt es nach ein paar ruhigen Sekunden zurück. Beim schnellen Vorspulen hat sie es gleich in der Hand. Die Wirkung kam vorher schon über den Befehl; der Gang ändert nichts an der Rechnung.
- **Ernte als Höhepunkt**: Früchte fliegen in den Korb unten rechts (zeigt die Kilos dieses Jahres, öffnet Vorratskorb und Rezepte), eine Kiste vor dem Schuppen füllt sich, mit Geräuschen ein kleines Glockenspiel. Rekord: die größte Ernte einer Kultur auf einmal.
- **Was die Arbeit gebracht hat**: Beim Jahreswechsel rechnet das Spiel dasselbe Jahr einmal ohne die eigenen Eingriffe (`ACTS` und Baumpflege des Jahres) und je Art des Handgriffs noch einmal ohne genau diese, danach stellt es alles wieder her. Der Rückblick sagt dann zum Beispiel „Deine 74 Handgriffe haben etwa 30 kg mehr gebracht, 90 % mehr als ohne Hilfe. Am meisten geholfen hat das Vlies (Tomate +21 kg).“ (auch in der Planung als Zeile).
- **Ziele als Kapitel**: Frühling (erste eigene Aussaat, erster Korb, Nistkasten, Schmusekatze, gut gegeizt), Sommer (Tomatenkorb, Nachkultur, erstes Rezept, Bienenweide, Fleißig), Herbst (volle Speisekammer, Laubhaufen, Kochbuch, gute Fruchtfolge, zweites Jahr). Planungsziele (Pinsel, Wetter, Gartenbau …) stehen nur in „Samentüten und alle Ziele“.
- **Rezepte**: Sechzehn Rezeptkarten (Erdbeeren mit Sahne bis Feldsalat mit Kartoffeldressing, dazu Apfelmus, Zwetschgendatschi, Kirschkuchen und Birnenkompott) kommen mit der eigenen Ernte eines Jahres. Fehlt eine Zutat für ein Rezept, für das schon etwas im Korb liegt oder wächst, steht „für …“ an der Samentüte. Ziele „Erstes Rezept“ und „Kochbuch“ (fünf Rezepte).
- **Weg gewesen**: Im Cozy-Modus läuft die Zeit ohne Zuschauen höchstens sieben Tage weiter (Planung: 120). Was in dieser Zeit sonst verdorben wäre, erntet die Nachbarin; es liegt mit Hinweis im Vorratskorb (`st.pick` mit `nb`). Das ändert keine Eingabe der Simulation.

- **Rundgang**: Stehen zwei oder mehr kleine Pflichten an, erledigt „Rundgang“ sie auf einmal. Jeder Handgriff läuft über denselben Weg wie sein eigener Knopf; ausgelassen wird, was eine Entscheidung braucht (säen, Bäume schneiden oder veredeln, reine Hinweise). Die Figur läuft danach bis zu sechs Stationen nacheinander ab.
- **Schöne Momente**: Gute Nachrichten aus dem Modell, ohne anzuhalten: „Beet I: Möhre ist aufgelaufen“ (gesät, nach dem Auflaufen) oder „ist gut angewachsen“ (gepflanzt, nach zehn Tagen), „Die Tomaten blühen“, „Der Apfelbaum blüht!“.
- **Wunschgemüse**: Eine Karte fragt „Was möchtest du dieses Jahr ernten?“; bis zu drei Kulturen (`st.wish`). Zur Säzeit erscheint „Dein Wunsch: …“ mit einem Knopf, der ein freies Feld ohne Fruchtfolge-Konflikt sucht und die passende Tüte vorn zeigt; Vorspulen hält, wenn die Säzeit beginnt. Die erste eigene Ernte wird gefeiert („Wunsch erfüllt“, Ziel „Wunsch erfüllt“), der Jahresrückblick zählt die erfüllten Wünsche.
- **Handy**: Während der Anleitung ist die Karte ein schmales Band unter den Kameraknöpfen, über den Beet-Schildern; die Sprechblase der Figur schweigt.

### 2.9 Leben im Garten (Runde 10)
Alles reine Darstellung, die Simulation kennt nichts davon. Code: Sprüche `64-sprueche.js`, Gesten, Regenkleidung, Gedanken, Kamera und Zuschauen `91-leben.js`, Klang `92-klang.js`, Wiese `93-wiese.js`.

- **Sprüche**: Zu jeder Handlung sagt die Figur einen von zehn Sätzen (Beet- und Baumarbeiten, Werkzeug holen, Ernten mit der geernteten Kultur im Satz, Katze streicheln). Zufällig, aber nie zweimal hintereinander derselbe.
- **Gedanken**: Steht sie herum, denkt sie etwa alle halbe Minute laut nach, passend zu Wetter (Regen, Hitze, Kälte), Jahreszeit, Tageszeit (Uhr des Geräts), den Tieren, die gerade da sind (Katze, Hummeln, Vögel), und zur hohen Wiese. Nicht während der Anleitung, beim Vorspulen oder in einem Dialog.
- **Gesten im Stand**: Umschauen (links, rechts, nach oben), mit dem Fuß scharren, strecken und gähnen, kurz aufs Handy schauen (mit einem kleinen Satz dazu). Etwa alle 6 bis 14 Sekunden, nicht bei „Bewegung reduzieren“.
- **Regen und Kälte**: Regnet es, holt sie an manchen Tagen den roten Schirm aus dem Schuppen, an anderen zieht sie die gelbe Regenjacke mit Kapuze an. Bei Kälte unter 4 °C trägt sie die Jacke ohnehin. Hört der Regen auf, bringt sie den Schirm zurück und zieht die Jacke wieder aus. Beim Arbeiten lehnt der zugeklappte Schirm neben ihr.
- **Wiese**: Der Rasen trägt Grasbüschel auf einem 20-cm-Raster. Sie wachsen nach Jahreszeit (im Winter nicht, im Mai und Juni am schnellsten), ab halber Höhe blühen Wiesenblumen. Ist die Wiese hoch, schlägt eine Karte „Mähen“ vor (oder stehen lassen). Die Figur holt den Spindelmäher und schiebt ihn in geraden Bahnen (alle 50 cm) über alle begehbaren Rasenflächen; gemäht ist, wo sie gegangen ist. Danach geht sie übrig gebliebene hohe Stellen einzeln nach, und Ecken, an die der Mäher nicht kommt (hinter Schuppen und Tonne, am Beetrand), schneidet sie zum Schluss mit der Schere. Steht die Ansicht im Beet, pausiert das Mähen. Beim schnellen Vorspulen ist sofort alles gemäht.
- **Trampelpfade**: Wo die Figur läuft, wird das Gras platt und der Boden erdig. Häufige Wege bleiben sichtbar, selten genutzte wachsen in der Saison in ein paar Tagen wieder zu, im Winter langsamer. Höhe und Abnutzung jeder Zelle werden gespeichert (`st.meadow`).
- **Folgen**: Knopf rechts oben, die Kamera hält die Figur in der Mitte und zoomt beim Einschalten heran. Zieht man selbst, folgt sie danach wieder.
- **Zuschauen**: Die Figur arbeitet allein. Sie nimmt die erste offene Aufgabe und erledigt sie über denselben Weg wie der Knopf (`czRun` → `CMD`), erntet, mäht die hohe Wiese; was eine Entscheidung braucht (säen, was?), bleibt liegen. Ist die Zeit angehalten, läuft sie mit „Spielen“ weiter. Die Kamera folgt. Nochmal antippen, um selbst weiterzumachen.
- **Klang** (Knopf rechts oben, zwei Schalter und zwei Regler, Einstellung wird gespeichert; Browser erlauben Klang erst nach einer Berührung):
  - **Musik**: im Browser erzeugt. Weiche Flächen aus leicht verstimmten Dreiecksschwingungen, eine gezupfte Melodie, die zufällig über die Pentatonik wandert und auf schweren Zählzeiten Akkordtöne nimmt, ab und zu ein Glöckchen, alles mit Hall. Akkordfolgen aus I, IV, V und vi, Grundton und Tempo nach Jahreszeit (Winter langsam und spärlich), bei Regen dunkler und ruhiger, jede achte Phrase fast still.
  - **Geräusche**: Regen, fünf Vogelstimmen (Zwitschern, Triller, Amsel, Meise, Rotkehlchen, im Frühsommer manchmal ein Kuckuck), Miauen nur, wenn die Katze zu sehen ist, Schnurren beim Kraulen, Summen je nach Zahl der sichtbaren Hummeln, das Surren des Mähers. Arbeitsgeräusche: Schere (schneiden, ausgeizen, Monilia), Graben (Kompost, umsetzen, pflanzen), Wasser, Rascheln (Vlies, Laub, Schnecken), Klopfen (Nistkasten), Klappern beim Werkzeugholen.
  - Im Hintergrund-Tab ist alles still, beim schnellen Vorspulen schweigen Arbeitsgeräusche und Tiere.

### 2.7 Was Cozy weglässt
Datenansichten, Zeitstreifen, Ansichtswürfel, Beleglage, Export, Tagebuch, Gartenbau, Pinsel, Fruchtfolge-Tabelle und Sortenwahl. Die Sorte, die zuletzt in der Planung gewählt wurde, gilt auch beim Pflanzen im Cozy-Modus. Wer etwas davon braucht, schaltet kurz in die Planung; der Garten bleibt derselbe.
