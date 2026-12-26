# Spieletest 6: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-5.md` (Punkte 85 und 86).

- **Codestand:** `747e3d6` (v0.87)
- **Gerät:** Fotos vom Handy (Android, Chrome)

## Überblick

**Zuerst (Vorschlag beim Sammeln, kleine Eingriffe):**
1. **89** Nistkasten schwebt über der Werkzeugkiste (Fehler, nachgestellt)
2. **92** Island: weißen Streifen auf der vorderen Dachkante entfernen
3. **94** Schneeflocken rund und mit dem Zoom kleiner
4. **88** New York: Leute im Fenster von vorn (Entscheidung steht)
5. **91** Japan: „lang“ bei der Veranda ausblenden, wenn es nicht geht

**Danach, größer:** 93 (Pausenplätze, Bank zuerst), 90 (Klettern auf der Leiter), 87 (Wandbild mit mehr Auswahl)

## Alle Punkte

### 87. New York: Wandbild übermalen und mehr Auswahl beim Malen (Verbesserung, New York)
- **Wunsch:**
  - Das fertige Wandbild verändern, also drübermalen.
  - Mehr Auswahl, was man malt und wie. Nicht selbst zeichnen, sondern aus mehr Möglichkeiten wählen.
  - Die Farben bleiben in der Farbpalette.
- **Im Code (gelesen, nicht nachgestellt):**
  - Übermalen gibt es schon: Wandbild antippen, dann „Neu bemalen“, oder Bauen, „Wandbild malen“ (`85z5-wandbild.js`). Im Test war das offenbar nicht zu erkennen. Der Eintrag unter „Bauen“ heißt auch beim zweiten Mal „Wandbild malen“, und solange etwas anderes gebaut wird, ist beides gesperrt.
  - Zur Wahl stehen drei Himmel (Sommerhimmel, Abendrot, Nacht) und neun Motive für links, Mitte und rechts. Hügel, Bögen, Blumenband, Größe und Farben sind immer gleich, deshalb ähneln sich alle Bilder.
  - Die Motive nehmen ihre Farben schon aus der Palette (`STYLE.topf`).
- **Idee, Übermalen:** Der Eintrag heißt danach „Wandbild ändern“. Das Fenster öffnet sich mit dem jetzigen Bild, und man tauscht auch nur ein einzelnes Motiv, das dann schneller fertig ist als eine ganze Wand.
- **Idee, was man malt:** Mehr Motive, die zur Lower East Side von 1970 passen, zum Beispiel Hahn, Hydrant mit Wasser, Feuerleiter mit Wäsche, Skyline, Sonnenschirm, Gitarre, tanzende Leute, Katze, Kürbis, Paprika, dazu ein kurzer Schriftzug aus einer Liste.
- **Idee, wie man malt:**
  - Aufbau: drei Motive, ein großes Motiv über die ganze Wand, viele kleine oder ein Muster.
  - Hintergrund: Hügel, Häuserzeile, Wasser, Strahlen oder einfarbig.
  - Stil: flächig, mit dicken Umrissen oder wie mit Schablone gesprüht.
  - Farbstimmung: einige fertige Zusammenstellungen aus der Palette.
  - Knopf „Würfeln“ für einen Vorschlag.
- **Zu bedenken:** Auswahl mit kleinen Bildern statt der jetzigen Textlisten, das passt zu Punkt 80. Alte Wandbilder müssen weiter laden (`sanWand` lässt nur bekannte Werte zu). Die Bilder an der Wand sind neue eigene Entwürfe, keine Kopien echter Wandbilder.

### 88. New York: Leute in den Fenstern sehen verzerrt aus (Verbesserung, Darstellung, New York)
- **Beobachtung:** Der Winkel, in dem die Leute gemalt sind, passt nicht dazu, wie man sie im Fenster sieht.
- **Wunsch:** Ein paar andere Winkel ausprobieren.
- **Ursache (gelesen und an einer Kopie nachgestellt, `747e3d6`):** Die Figur ist eine flache Tafel, die genau an der Hauswand klebt (`67s2-nachbarhaus.js`, `q.m`). Weil die Kamera schräg auf die Wand schaut, wird sie schmal gedrückt und kippt mit der Wand. Dazu ist sie zufällig halb oder ganz von der Seite gemalt (`nhRuf`), egal, wo die Kamera steht. Beides zusammen passt nicht.
- **Ausprobiert, jeweils bei Kamera 135 und 225 Grad:**

  | Winkel | Eindruck |
  |---|---|
  | Heute: halb oder Profil, flach an der Wand | schmal und schief |
  | 1: von vorn gemalt, flach an der Wand | Gesicht besser, Kopf bleibt schief |
  | 2: von vorn gemalt, Tafel halb zur Kamera gedreht, etwas kleiner | unverzerrter, sitzt noch im Fenster |
  | 3: von vorn gemalt, Tafel ganz zur Kamera gedreht | unverzerrt, aber der gerade abgeschnittene Oberkörper steht vor der Fensterbank |

- **Entschieden (David):** Winkel 1, von vorn gemalt und flach an der Wand, weil die Leute so genau in der Flucht der Wand sind.
- **Umsetzung:** In `nhTex` immer die Ansicht `f` statt `q` oder `s`, die Auswahl in `nhRuf` entfällt. Lage und Größe der Tafel bleiben wie heute.

### 89. Nistkasten schwebt über der Werkzeugkiste (Fehler, Darstellung, Gärten mit Kiste statt Schuppen)
- **Beobachtung:** Es sieht aus, als wäre ein Nistkasten an den Werkzeugkoffer gebaut. Das wirkt komisch.
- **Ursache (nachgestellt in New York und Island, `747e3d6`):** Der Nistkasten hängt am ersten Obstbaum. Gibt es keinen, kommt er an die Schuppenwand, fest auf 1,65 m Höhe (`placeNest` in `66-getier.js:257`). Die Werkzeugkiste ist aber nur 0,55 m hoch, also schwebt er frei in der Luft darüber.
- **Erwartet:** Der Nistkasten hängt an etwas, das ihn trägt.
- **Idee:** Ohne Baum und ohne Schuppen steht er auf einem eigenen Pfahl mit Abstand zur Kiste, in New York auch an der Hauswand. Dasselbe beim Futterhaus prüfen, das ohne Baum „am Schuppen“ steht. Ein Test: Nistkasten ohne Baum in jeder Region.

### 90. Klettern auf der Leiter sieht immer noch komisch aus (Verbesserung, Figur und Animation, alle Regionen)
- **Beobachtung:** Das Hochklettern wirkt weiter unnatürlich, vor allem wegen der hochgestreckten Arme. Schon in Punkt 11 (zweiter Test) gemeldet, dort war noch offen, was genau stört.
- **Ursache (nachgestellt, `747e3d6`):** Alle vier Bilder der Kletterbewegung sind gleich, und die Haltung oben beim Arbeiten ist auch dieselbe. Beide Arme stehen starr in V-Form schräg nach oben und außen, die Hände greifen neben die Leiter in die Luft. Die Beine stehen still, die Figur gleitet also wie im Aufzug hoch und runter (`00n2-puppe-zeichnen.js:903`, `climbAt` in `64-figur.js:587`). Die Arme gehen schon auf dem Weg zum Fuß der Leiter hoch.
- **Idee:**
  - Steigen: angewinkelte Arme, die Hände auf den Holmen vor dem Körper. Im Wechsel greift eine Hand höher, das Knie der anderen Seite hebt sich auf die nächste Sprosse.
  - Der Körper steigt im Takt der Schritte statt gleichmäßig. Die Füße stehen auf den Sprossen.
  - Oben: eine Hand hält sich fest, die andere arbeitet mit Schere oder pflückt.
  - Bis zum Fuß der Leiter normal gehen.
- **Zu bedenken:** Es braucht Unterarm und Ellbogen als eigenes Gelenk, die Arme sind beim Klettern bisher ein starres Stück. Für die anderen Haltungen gibt es dafür schon `armTo`. Mit kurzen und langen Ärmeln, Regenjacke und aus allen Blickrichtungen ansehen.
- **Verwandt:** Punkt 11 (damit ersetzt), Punkt 86 (Bewegung in Bewegung prüfen).

### 91. Japan, Veranda gestalten: „lang“ lässt sich nicht anklicken (Verbesserung, Baukasten, Japan)
- **Beobachtung:** Bei der Länge der Veranda ist „lang“ grau und nicht anklickbar.
- **Wunsch:** Was keine Option ist, soll gar nicht erst dastehen.
- **Im Code (gelesen, `747e3d6`):** „lang“ braucht 8 m und damit ein mindestens 9,6 m langes Grundstück (`shedFits` in `85g-baukasten.js:6`). Der Startgarten in Japan wird mit 9, 9,5 oder 10 m gewürfelt, nur bei 10 m geht es. Länger wird das Grundstück nie: Verlängern geht nur bis zur Startgröße, und das neue Land jenseits des Bachs macht es nur breiter. Der Hinweis „Dafür ist das Grundstück zu kurz“ steht nur im Tooltip.
- **Idee:** Längen, die in diesem Garten nie gehen, ausblenden. Ist etwas nur vorübergehend nicht möglich, zum Beispiel weil beim Schuppen ein Beet im Weg ist, bleibt es stehen und der Grund steht sichtbar daneben.
- **Alternative:** Den Garten in Japan immer mit mindestens 10 m starten, dann gibt es „lang“ für alle. Alte Gärten bleiben trotzdem kürzer.
- **Für alle Menüs:** Dieselbe Regel überall anwenden.

### 92. Island: weißer Streifen auf der vorderen Dachkante stört noch (Verbesserung, Darstellung, Island, Handy)
- **Beobachtung (mit Bildschirmfoto, 8. Februar, Schnee, abends):** Auf der vorderen Dachkante des Glashauses liegt noch ein weißer, halb durchsichtiger Streifen. Er stört.
- **Im Code (gelesen, `747e3d6`):** Das ist der Rest aus Punkt 76. Seit v0.84 ist der Schnee auf der Kameraseite weg, nur ein 30 cm breiter Rand an der Traufe blieb absichtlich stehen, so wie es dort beim Sammeln vorgeschlagen war (`glasSaum` in `60c-einfassung.js:465` und `:544-545`). Er ist bis 80 % deckend und an beiden Rändern gerade abgeschnitten, deshalb wirkt er wie ein Brett statt wie Schnee.
- **Wunsch:** Der Streifen kommt weg.
- **Idee:** `glasSaum` ganz entfernen. Auf der Kameraseite liegt dann kein Schnee mehr auf dem Glas, die abgewandte Dachseite zeigt ihn weiter. Winter erkennt man dort und am fallenden Schnee.
- **Zu bedenken:** In allen vier Blickrichtungen und beim Drehen ansehen. Ein Test, der den Rand an der Traufe erwartet, müsste angepasst werden, falls es ihn gibt.
- **Verwandt:** Punkt 76 (vierter Test).

### 93. Pausenplätze grundsätzlich überarbeiten: lieber auf die Bank als unter den Busch (Verbesserung, Figur, alle Regionen)
- **Beobachtung (mit Bildschirmfoto, Island, 12. Februar, 7 °C):** Die Figur macht auf dem Boden unter der kleinen Bananenstaude Pause. Direkt daneben stehen ein Tisch und eine Bank.
- **Wunsch:** Lieber auf der Bank sitzen und Kaffee trinken. Grundsätzlich überarbeiten, wo die Leute ihre Pausen machen.
- **Im Code (gelesen und in Island durchgerechnet, `747e3d6`):** Die Auswahl steht in `rastSpot` (`91b-rast.js`).
  - Eine Bank hat nur dann Vorrang, wenn ein Tisch höchstens 2,2 m entfernt steht (`tableAt`). Stehen beide weiter auseinander, gilt bei Sonne „Schatten suchen“, und dann gewinnt der Baum. In der Rechnung mit 3 m Abstand saß die Figur an 145 von 365 Tagen unter dem Baum, mit 2 m an keinem.
  - Schatten wird bei Sonne immer gesucht, egal wie kalt es ist. Auch im Februar bei 7 °C.
  - Ist vor der Bank kein freier Platz, fällt sie ganz weg (`seatOf`), ohne dass man es erfährt.
  - Ein Tisch ohne Bank oder Stuhl zählt gar nicht.
  - Als Baum zählt jeder Obstbaum, auch eine kleine Staude, die kaum Schatten gibt. Das Blatt verdeckt die Figur dann auch noch.
  - Welcher dieser Gründe im Garten auf dem Foto zutraf, ist nicht geprüft. Der Abstand zwischen Bank und Tisch ist wahrscheinlich.
- **Idee, neue Reihenfolge:**
  1. Bank oder Stuhl, am liebsten mit Tisch in der Nähe. Der Schatten entscheidet nur zwischen mehreren Sitzplätzen.
  2. Der Pausenplatz, der zur Region gehört, zum Beispiel Schwelle, Mauer, Veranda oder Casita.
  3. Auf den Boden nur, wenn es keinen Sitzplatz gibt, und unter einen Baum nur, wenn er groß genug ist und es warm ist.
  - Bei echter Hitze darf Schatten vor der Bank in der Sonne kommen, bei Regen das Dach.
- **Dazu passend:** Steht ein Tisch bis etwa 3,5 m entfernt, trägt die Figur die Tasse dorthin oder stellt sie neben sich auf die Bank. Ist eine Bank zugestellt, zeigt ihr Menü das an.
- **Zu bedenken:** Test je Region: Steht eine erreichbare Bank im Garten, sitzt bei mildem Wetter niemand auf dem Boden. Sprüche und Tasse müssen zum Platz passen. „Hier hinsetzen“ beim Antippen einer Bank gibt es schon und bleibt.

### 94. Schneeflocken sehen herausgezoomt wie weiße Post-its aus (Verbesserung, Darstellung, alle Regionen mit Schnee)
- **Beobachtung:** Ist man herausgezoomt, sind die Schneeflocken massive weiße Quadrate, „eher wie Post-its“. Zu sehen auch auf dem Bildschirmfoto zu Punkt 92.
- **Im Code (gelesen, `747e3d6`):** Die Flocken sind Punkte ohne Bild, deshalb eckig, und zu 96 % deckend. Ihre Größe ist fest in Bildpunkten eingestellt und ändert sich nicht mit dem Zoom (`snowP` in `63-wetter.js:6`, `size: 4.4`, `sizeAttenuation: false`). Je weiter man herauszoomt, desto kleiner wird der Garten, die Flocken bleiben gleich groß und wirken dadurch riesig.
- **Idee:**
  - Runde Flocken mit einem kleinen gemalten Bild, passend zum Papierstil, zum Beispiel zwei oder drei Formen.
  - Größe mit dem Zoom mitgehen lassen, mit einer Unter- und Obergrenze. Herausgezoomt etwa 1,5 bis 2 Bildpunkte, nah bis etwa 5.
  - Verschiedene Größen und Deckkraft, damit Tiefe entsteht. Weit weg eher viele feine Punkte.
- **Zu bedenken:** Auf hellem Schneeboden und auf dunklem Himmel sichtbar bleiben. Am Handy auf die Leistung achten. Mehrere Zoomstufen vergleichen, bei Tag und bei Nacht.
