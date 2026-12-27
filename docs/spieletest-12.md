# Spieletest 12: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-11.md` (Punkte 139 bis 147, aus einer anderen Sitzung).

- **Codestand:** `7e6acd1` zu Beginn, `8e49d1a` am Ende

## Überblick

Vorgeschlagene Reihenfolge:

1. **Fehler im Bild:** 150 (Casita wird beim Bauen nur gestreckt), 148 (Schmuck in den Gärten zu gleich, wohl Halloween-Kürbisse an falschen Festen)
2. **Bedienung:** 149 (Bauliste statt Sperre)
3. **Einstieg:** 155 (örtliche Figur vorschlagen)
4. **Kleiner Inhalt:** 151 (Casita spürbar machen), 154 (Erntegefäße je Ernte)
5. **Offene Ideen, erst gemeinsam mit David ausarbeiten:** 152 (Rand rund um den Garten lebendiger), 153 (Weltkarte mit Bergen, Grün und Klima)

## Alle Punkte

### 148. Festschmuck und Andenken sehen in den Gärten zu gleich aus (Verbesserung, regionales Flair, alle Regionen)
- **Beobachtung:** „In Japan hat der Zaun dieselbe Deko wie in New York.“ Gemeldet am 26.12., als `496f107` der neueste Stand war.
- **Heute im Code (gelesen, `7e6acd1`):** Zum Teil schon gelöst.
  - **Gelöst:** Japan teilt sich das, was nach den Kapiteln stehen bleibt, nicht mehr mit New York. Neu sind Holzbänke, Laternen, Holzkisten und Holzbogen.
  - **Noch offen:** Genau diese vier stehen jetzt in allen fünf Gärten außer New York. Japan sieht damit aus wie Süddeutschland, Ligurien, Südisland und Xochimilco.
  - **Noch offen:** Beim Festschmuck teilen sich alle Gärten Laternen, Wimpel und Sterne. An Tanabata erzählt der Text von Papierstreifen mit Wünschen, zu sehen sind Wimpel.
  - **Noch offen:** Kürbisse bekommen ein geschnitztes Gesicht, solange nicht `gesicht: false` dabeisteht (`67t2-festbau.js:28`). Das fehlt beim Erntedank in Süddeutschland, bei der Weinlese in Ligurien und beim Fest der Berge in Xochimilco. Dort stehen also wohl Halloween-Kürbisse (nicht im Bild geprüft).
- **Idee:** Je Garten eigener Schmuck. Für Japan zum Beispiel (vor dem Bauen an Quellen prüfen): Papierlaternen an der Veranda, Bambuszweig mit Wunschzetteln an Tanabata, Bambus und Kiefer am Eingang zu Neujahr, Reisklöße und Gräser am Mondfest. Als Regel ins Regelwerk: Was stehen bleibt, sieht in keinen zwei Gärten gleich aus.
- **Verwandt:** Punkte 134, 137 und 138.

### 149. Bauliste: Weitere Bauten schon in Auftrag geben, während eine Baustelle läuft (Verbesserung, Bauen, alle Regionen)
- **Beobachtung:** Läuft irgendwo eine Baustelle, lässt sich vieles andere nicht bauen. Das verwirrt.
- **Wunsch:** Eine Warteschlange. Man klickt den nächsten Bau trotzdem an, und er kommt danach dran. Der Knopf sagt es, zum Beispiel „Als Nächstes bauen“, „Danach bauen“ oder „Baut in 2 Tagen“, als Text oder mit einem Zeichen. Dinge im Garten sollen ebenfalls zeigen, dass man sie bauen kann, nur gerade noch nicht. Beispiel: das Wandbild in New York.
- **Im Code (gelesen, `7e6acd1`):**
  - Der Garten merkt sich genau eine Baustelle (`GARD.build`, `85i-bauen.js:4`). Eine Liste gibt es nicht.
  - Seit Punkt 110 steht an gesperrten Bauknöpfen „Frei ab …“ (`bauFrei`). Das erklärt die Sperre, löst sie aber nicht. Die Sperre ist an rund 15 Stellen einzeln eingebaut.
  - **Wandbild:** Bis vor Kurzem war die Wand während jeder Baustelle nicht antippbar. Mit `7e6acd1` ist das geändert: Sie lässt sich antippen, und der Grund steht dabei. Malen kann man trotzdem erst danach. Nicht im Spiel geprüft.
  - Material für die Casita und ähnliche Bauten wird beim Auftrag sofort abgezogen (`CMD.dekoBau`).
- **Idee:**
  - Der Knopf heißt bei laufender Baustelle „Danach bauen“, mit kleiner Uhr, darunter „Beginnt etwa am 14. Mai“. Er ist nicht grau.
  - Platz, Farbe und Motiv sucht man sofort aus. Im Garten steht dann ein abgesteckter Platz mit Schild „Als Nächstes“.
  - Die Bauliste steht bei der laufenden Baustelle: Reihenfolge ändern, Eintrag streichen. Drei bis fünf Plätze reichen.
  - Alle 15 Stellen fragen dieselbe Funktion, damit sich jeder Bau gleich verhält.
- **Zu bedenken:** Vorgemerktes Material reservieren und beim Streichen zurückgeben. Vor dem Beginn neu prüfen, ob Platz und Voraussetzungen noch stimmen. Fällt ein Bau aus, sagt eine Meldung warum. Termine sind nur ungefähr, weil Regen und Frost aufhalten. Umsetzen und Erweitern verschieben auch die vorgemerkten Plätze.
- **Verwandt:** Punkt 110 (Bauen gesperrt), Punkt 129 (Restzeit).

### 150. Casita im Bau wird nur in die Höhe gezogen, statt ein Gerüst zu bekommen (Fehler, Bild, New York, betrifft weitere Gärten)
- **Beobachtung:** Während des Baus wird die Casita einfach senkrecht gestreckt. Sie soll wie der Schuppen ein Gerüst und alles Drumherum bekommen, das funktioniert dort sehr schön.
- **Im Code (gelesen, `7e6acd1`):** Bestätigt. Das fertige Modell wird je Bauschritt gestaucht gezeigt (`m.scale.y *= …`, `85m-deko.js:220`). Das gilt für alle Dekobauten mit Bauschritten, nicht nur für die Casita. Das Gerüst gibt es nur beim Schuppen (`85i-bauen.js:95`).
- **Idee:** Die vier Schritte der Casita gibt es schon, sie brauchen nur ein Bild: Ziegelsockel, dann Boden und Wände mit Gerüst, dann das Blechdach, am Ende die Farbe. Vor dem Streichen ist das Holz roh. Das Gerüst als gemeinsamen Baustein für alle großen Bauten anlegen, für kleine genügt ein abgesteckter Platz mit Material.

### 151. Casita: Wofür ist sie da? (Verbesserung, New York)
- **Frage:** Hat die Casita eine Funktion, kann man sich zum Beispiel hinsetzen?
- **Antwort aus dem Code (gelesen, `7e6acd1`):** Ja, aber man merkt wenig davon.
  - Die Figur macht dort Pause, vor allem bei Regen und bei Hitze, denn die Veranda hat Dach und Schatten (`91b-rast.js:40`).
  - Das Blechdach sammelt Regen für die Fässer.
  - Sie ist ein Ziel der Geschichte.
- **Idee:** Antippen bietet „Hinsetzen“ an und sagt, was sie kann. Nachbarn kommen auf die Veranda, spielen Domino oder hören Radio, abends brennt Licht. Beim Fertigwerden ein Satz: „Hier sitzt ihr jetzt im Trockenen.“
- **Verwandt:** Punkt 138 (Geschichte und Bekannte).

### 152. Den Rand rund um den Garten lebendiger machen (Verbesserung, Bild, alle Regionen)
- **Wunsch:** Den Bereich außerhalb des eigenen Gartens um etwa 5 Meter erweitern, damit man sieht, wo man ist.
  - **New York:** mehr Straße. Links ein Hauseingang mit Treppe, auf der Leute sitzen. Häuser sollen wie Häuser aussehen, nicht nur wie Mauern.
  - **Süddeutschland:** Nachbargrundstück, oder als Schrebergarten an der Bahn mit Gleisen.
  - **Japan:** ein etwas größeres Haus, der Bach geht weiter.
- **Im Code (gelesen, `7e6acd1`):** Die Szene hört fast am Gartenrand auf.
  - New York: Der Bürgersteig ist nur 1,1 Meter länger als der Garten breit ist und 2,3 Meter tief, die Fahrbahn 1,7 Meter (`67s-strasse.js`). Links steht eine Brandwand ohne Fenster, hinten eine Hausrückseite mit Fenstern und Feuerleiter.
  - Süddeutschland hat außen nur einen Jägerzaun an der Nordseite.
  - Japan hat ein Bauernhaus und einen Bach im Osten, das Haus ist in Bastelgröße angelegt.
- **Randbedingung (David):** Es soll keine ganz neue Umgebung werden. Nur der Rand, der um das eigentliche Spielfeld herumgeht, wird lebendiger.
- **Stand:** Grundsätzliche Ideensammlung. Ausgearbeitet und ausgewählt wird später gemeinsam mit David und einem anderen Agenten.
- **Von David gesagt:**
  - Süddeutschland bekommt beides, Nachbargarten und Bahngleise.
  - Für die anderen Gärten möchte David mehrere Vorschläge zur Auswahl, rein fürs Auge oder mit Wirkung im Spiel.
  - Ligurien: Die Terrassen am Hang erfüllen die Aufgabe im Grunde schon. Dort genügt eine kleine Ergänzung oder gar keine.
- **Ideen als Ausgangspunkt, nichts davon ist beschlossen (von mir, örtliche Einzelheiten vor dem Bauen an Quellen prüfen):**

  | Garten | Fürs Auge | Mit Wirkung im Spiel |
  |---|---|---|
  | Süddeutschland (Nachbargarten und Gleise von David gewünscht) | Bahndamm mit Gleisen, ab und zu ein Zug, Nachbarlaube | Nachbar tauscht über den Zaun Samen und Setzlinge, am warmen Schotter leben Eidechsen, die Schnecken und Insekten fressen |
  | New York | A: Hauseingang mit Treppe und Leuten. B: Eckladen mit Markise. C: Wassertürme und Dächer im Hintergrund | A: Auf der Treppe sitzen die bekannten Nachbarn, man bringt ihnen Ernte direkt vorbei. B: Laden gibt Kisten und Eimer ab |
  | Japan | A: größeres Haus mit tiefer Veranda. B: Bach läuft weiter, mit kleiner Brücke. C: Reisfelder und Waldrand | A: mehr Platz zum Trocknen von Kaki und Rettich. B: Im Bach Brunnenkresse oder Wasabi ernten. C: Am Waldrand im Frühling Wildgemüse sammeln |
  | Südisland | A: Lavafeld mit Moos und Dampf. B: Weide mit Schafen und Pferden. C: Schwimmbad mit Café am Weg | A: Heiße Quelle, in der man Brot backt. B: Wolle und Mist vom Nachbarhof. C: Kisten selbst zum Café bringen |
  | Xochimilco | A: Nachbarinseln mit Blumenfeldern. B: bunte Boote auf dem Kanal. C: Vulkane am Horizont | A: Nachbarn tauschen Setzlinge. B: Ein Marktboot legt an bestimmten Tagen an |
  | Ligurien (freiwillig) | A: Dorf am Hang und Olivenhaine. B: Meer mit Fischerbooten | A: Maultierpfad, auf dem Besuch heraufkommt |

  Zur Randbedingung passt am besten, was direkt am Rand steht und nur angeschnitten zu sehen ist. Größere Ideen wie Schwimmbad, Eckladen oder Reisfelder höchstens als Andeutung.
- **Idee:**
  - Ein Streifen „Umgebung“ je Region im Paket, für jede Seite eigene Bausteine: Straße, Haus mit Eingang, Nachbargarten, Gleise, Bach, Feld.
  - Ruhiger und blasser als der eigene Garten, damit klar bleibt, was dazugehört. Zum Rand hin läuft es weich aus.
  - Ein wenig Leben: Leute auf der Treppe, ab und zu ein Zug, Nachbarn im Garten nebenan.
  - Mit New York anfangen und dort das Bild abnehmen lassen.
- **Zu bedenken:**
  - Am Handy darf der Garten nicht kleiner werden: Startbild und „Zentrieren“ richten sich weiter nach dem Garten.
  - Häuser vor der Kamera verschwinden heute bis auf den Sockel. Das muss für alles Neue auch gelten.
  - Neues Land muss beim Erweitern Platz haben, die Umgebung rückt dann nach außen.
  - Schatten im Bild und in der Rechnung dürfen sich nicht widersprechen, und das Spiel muss am Handy flüssig bleiben.
- **Verwandt:** Punkt 130 (Grundstück daneben), Punkt 138 (Geschichte).

### 153. Weltkarte: Berge, Grün und Klima zeigen, mit ein bis zwei Farben mehr (Verbesserung, Bild, Weltkarte)
- **Idee (David):** Die Karte ist schon in der Palette des gewählten Gartens gestaltet. Mit ein oder zwei Farben mehr könnte sie nicht nur Wasser und Land zeigen, sondern auch Berge und begrünte Gebiete. Sie wird dadurch etwas vielschichtiger, man liest ein bisschen das Klima ab, und die Farbpalette kommt besser zur Geltung.
- **Im Code (gelesen, `8e49d1a`):** Die Karte nutzt genau fünf Farben aus der Regionspalette: Meer, Linien, Land, Umriss mit Schrift und eine Akzentfarbe (`85n-weltkarte.js:30`). Alles Land hat dieselbe Farbe. Küsten und Grenzen kommen aus Natural Earth und sind fest eingebaut, damit die Karte offline geht. Jede Region hat 8 bis 12 Farben, es ist also Spielraum da.
- **Ideen (von mir):**
  - **Zwei Flächen zusätzlich:** Grünes (Wald und feuchtes Land) und Trockenes (Wüste und Steppe). Die normale Landfarbe bleibt für alles dazwischen.
  - **Berge** als kleine Papierfalten oder Zacken in der Linienfarbe, nur die großen Gebirge: Alpen, Anden, Himalaya, Rocky Mountains. **Eis** an den Polen in der hellsten Farbe.
  - Grobe, große Formen im Scherenschnitt, kein Atlas mit vielen Stufen.
  - Beim Antippen eines Gartens nennt die Infokarte das Klima in einem Satz, zum Beispiel „Kühl und feucht, mildes Meer“, und die Fläche dazu hebt sich kurz ab.
- **Zu bedenken:** Die Farben wechseln mit dem Garten, Grün ist nicht in jeder Palette. Je Region festlegen, welche Farbe „grün“ und welche „trocken“ bedeutet, oder zusätzlich mit Muster arbeiten. Namen und Punkte müssen lesbar bleiben, auch am Handy. Klimaflächen aus einer frei nutzbaren Quelle ableiten und stark vereinfachen, damit die Datei klein bleibt.
- **Verwandt:** Punkt 152 (Rand lebendiger).

### 154. Mehr Abwechslung bei Körben, Säcken und Kisten für die Ernte (Verbesserung, Bild, alle Regionen)
- **Frage und Beobachtung:** Ist die gewünschte Vielfalt bei den Erntegefäßen umgesetzt? Beim Spielen ist David nichts aufgefallen, allerdings nach wenig Spielzeit.
- **Antwort aus dem Code (gelesen, `8e49d1a`):** Ja, seit `v0.99` (N10), aber nur je Garten. Jeder hat genau zwei feste Gefäße (`REG.gefaess`, `82g-gefaess.js`):

  | Garten | Beet | Obstbaum |
  |---|---|---|
  | Süddeutschland | Weidenkorb | Sack |
  | Ligurien | Holzkiste | Weidenkorb |
  | Japan | Bambuskorb | Obstkiste |
  | Südisland | Klappkiste | Weidenkorb |
  | New York | Papiertüte | Milchkiste |
  | Xochimilco | Palmkorb | Tragnetz |

- **Warum es kaum auffällt (Vermutung):** Innerhalb eines Gartens bleibt es immer gleich, egal was man erntet. In Süddeutschland ist es am Beet ein Weidenkorb. Den Unterschied sieht man nur beim Wechsel des Gartens.
- **Idee:**
  - Das Gefäß richtet sich nach der Ernte: Kartoffeln und Zwiebeln in den Sack, Tomaten in die flache Kiste, Kräuter und Salat in den kleinen Korb, Beeren in Schälchen, Kürbisse in die Schubkarre.
  - Zwei bis drei passende Gefäße je Art und Garten, dazu kleine Unterschiede in Farbe und Form.
  - Volle Gefäße bleiben eine Weile am Beet, an der Hütte oder am Tisch stehen, damit man sie auch sieht.
- **Zu bedenken:** Zehn Gefäße gibt es schon, vieles ist also nur eine andere Zuordnung. Nur Gefäße, die zu Ort und Jahr des Gartens passen.

### 155. Neuer Garten: eine örtliche Figur vorschlagen (Verbesserung, Einstieg und Figur, alle Regionen)
- **Frage (David):** Spielt man in einer neuen Region einfach mit der Gärtnerin aus der letzten weiter, oder wird eine örtliche vorgeschlagen, mit Namen und Kleidung?
- **Antwort (gelesen und nachgerechnet, `8e49d1a`):** Man spielt mit derselben Figur weiter. Nachgerechnet: Eine selbst gestaltete Figur aus Süddeutschland kommt in Tōhoku mit gleichem Namen und gleicher Latzhose an.
  - Die Figur liegt im Profil und gilt für alle Gärten (`12-profil.js:6`).
  - Eine Ausnahme gibt es: Wer die Figur nie selbst angepasst hat, bekommt die Kleidung der Region. Name, Haut und Haare bleiben.
  - Die Frage „Wer gärtnert hier?“ mit drei Figuren kommt nur im Rundgang. Auch der Rundgang gilt für alle Gärten und läuft deshalb bei weiteren Gärten nicht noch einmal.
- **Schon da:** Örtliche Namen in allen sechs Gärten (Tōhoku: Hanako, Yoshiko …; New York: Carmen, Yvonne …), Kleidung der Region in allen außer Süddeutschland und mehrere gespeicherte Figuren (`12c-figuren.js`).
- **Idee:**
  - Beim ersten Besuch gehört zur Begrüßung die Frage „Wer gärtnert hier?“: links die eigene Figur („Du kommst zu Besuch“), daneben zwei örtliche Vorschläge mit Namen und Kleidung, dazu „Andere würfeln“ und „Selbst gestalten“.
  - Wer die eigene Figur mitnimmt, darf auf Wunsch die örtliche Kleidung anziehen.
  - Jeder Garten merkt sich, wer dort gärtnert. Beim Wechsel ist die richtige Figur wieder da.
  - Ein Satz stellt die örtliche Figur vor, passend zur Geschichte des Gartens.
- **Zu bedenken:** Die eigene Figur darf nie verloren gehen. Für vorhandene Gärten bleibt alles, wie es ist. Die Zahl gespeicherter Figuren ist begrenzt (`FIGMAX`). Süddeutschland braucht noch eine eigene Kleidung.
- **Verwandt:** Punkt 138 (Geschichte), Punkt 100 (Charaktereditor).
