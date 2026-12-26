# Spieletest 7: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-6.md` (Punkte 87 bis 94).

- **Codestand:** `eddd05a` (v0.88) zu Beginn, `7e8489e` (v0.90) am Ende. Wo es darauf ankommt, steht der Stand beim Punkt.
- **Herkunft:** Live-Mitschnitte aus einer Testsitzung, beim Spielen gesprochen. Die Beobachtungen sind sinngemäß zusammengefasst.

## Überblick

Was sich durch die ganze Sitzung zieht: Vieles ist da, wird aber nicht gefunden oder nicht verstanden. Gewünscht ist, dass das Spiel eine gute Wahl anbietet und länger an die Hand nimmt.

**Zuerst (Vorschlag beim Sammeln, Fehler):**
1. **123** Meldung füllt am Computer das halbe Bild (nachgestellt, Ursache gefunden). Danach **124** noch einmal versuchen
2. **126** Island: Figur läuft zum Beet an der Glaswand nach draußen (nachgerechnet)
3. **104** Laufenten: Tor am Gehege geht nicht auf
4. **125** „Beere“ bei der Rose, **121** Ölfässer ohne Innenwand, **118** Katzen zu klein
5. **109** Permakultur-Beete beim Platzieren drehen

**Danach, kleine Eingriffe für mehr Klarheit:** 127 (Tempo-Knopf) zusammen mit 103 (Modi), 120 (roter Kreis), 117 (Kürbis außerhalb der Zeit), 110 (Bauen gesperrt), 111 (Rundgang), 108 (Beleglage), 98 und 113 (Suche, Beet verschieben), 97 (Reife), 101 (Beet abräumen), 95 (Düngen durch Ziehen)

**Größer:** 122 (Pflanzen nach Empfehlung, hilft auch bei 99, 117 und 120), 106 (längeres Tutorial) mit 100, 102 und 107 (Unentdecktes zeigen), 114 (Ziel jedes Gartens), 96, 99, 115, 116, 119

**Für später:** 112 (Garten von Grund auf selbst planen)

**Lob, so lassen:** 105 (Aufgaben unten), 128 (Wasser am Gewächshausdach)

**Noch offen:** 106 (wann die Weltkarte dazukommt), 124 (Garten und Gerät)

## Alle Punkte

### 95. Düngen: durch Ziehen mehrere Beete auf einmal auswählen (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Es ist anstrengend, jedes Feld einzeln zu düngen.
- **Wunsch:** Wie in Computerspielen: drücken, ziehen und dabei mehrere Felder auf einmal auswählen.
- **Im Code (gelesen):**
  - Gedüngt wird immer ein ganzes Beet, nicht das einzelne Pflanzfeld. Mühsam ist also, dass man Beet für Beet durchgehen muss: Das Werkzeug wird nach jedem Beet weggelegt und muss neu gewählt werden (`toolTap` in `85-spass.js:115`).
  - Ziehen gibt es beim Säen schon: Die Samentüte malt mit dem Finger über die Felder eines Beets (`paintS` in `70-kamera.js:143`). Für Kompost und Gießkanne fehlt das.
- **Idee:**
  - Kompost wählen, dann über die Beete ziehen. Jedes berührte Beet leuchtet auf und kommt in die Auswahl, noch einmal darüber nimmt es nicht heraus.
  - Beim Ziehen steht unten: „3 Beete, 45 l von 60 l“. Beim Loslassen wird gedüngt, die Figur geht nacheinander hin. Einmal „Rückgängig“ gilt für alle.
  - Das Werkzeug bleibt in der Hand, bis man „Fertig“ tippt. Einzeln tippen geht weiter.
  - Dazu ein Knopf „Alle, die es brauchen“, für alle, die nicht ziehen möchten.
  - Dasselbe für Gießen, später auch für Mulchen, Jäten und Ernten.
- **Zu bedenken:** Ziehen verschiebt sonst den Garten. Solange das Werkzeug gewählt ist, wählt ein Finger aus, zwei Finger verschieben, am Computer die rechte Maustaste. Reicht der Kompost nicht für alle, vorher zeigen, welche Beete leer ausgehen. In Xochimilco gilt dasselbe für den Schlamm.
- **Verwandt:** „Welches Beet bekommt Kompost?“ und die Hervorhebung der Beete (zweiter Test).

### 96. Im Beet erkennen, was nötig ist und was nur möglich ist (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Beim Beet mit Erdbeeren und Lauch stehen „Zweige stecken“, „Schnecken sammeln“ und „Gießen aus der Regentonne“ gleichwertig nebeneinander. Es ist nicht klar, was wichtig ist: Was muss ich tun, damit der Garten gut wächst, und was kann ich tun?
- **Wunsch:** Den Grund im Garten sehen. Beispiel: „Hier sehe ich Schnecken, dann sollte ich sie sammeln.“
- **Im Code (gelesen, `eddd05a`, v0.88):**
  - Das Spiel weiß es schon: Was gebraucht wird, bekommt eine kräftigere Farbe und pulsiert (`.czAct.need`, `shell.html:232`). Erklärt wird das nirgends, und die Reihenfolge der Knöpfe bleibt gleich.
  - „Schnecken sammeln“ erscheint an jedem Beet, sobald Schneckenwetter ist (Wert über 1,2, `83-cozy.js:205`). Als nötig gilt es erst ab 1,6 und bei jungen, gefährdeten Pflanzen.
  - „Zweige stecken“ erscheint vorsorglich nach jeder Aussaat. Nötig ist es nur, wenn eine Katze im Beet war.
  - „Gießen“ steht immer da, auch wenn die Erde feucht ist.
  - Schnecken sind im Garten schon zu sehen und antippbar, aber nur an jungen Pflanzen, die sie mögen (`66-getier.js:592`). An anderen Beeten steht der Knopf also ohne sichtbaren Grund.
- **Idee, im Fenster des Beets:** Drei Stufen statt einer Reihe.
  1. **Jetzt nötig:** oben, groß, mit Grund: „Schnecken sammeln, sie fressen am Lauch“.
  2. **Hilft:** kleiner darunter: „Zweige stecken, schützt die Saat vor der Katze“.
  3. **Geht auch:** eingeklappt unter „Mehr“, zum Beispiel Gießen bei feuchter Erde.
  - Ist nichts nötig, steht dort: „Dem Beet geht es gut.“
- **Idee, im Garten:** Jeder nötige Handgriff hat ein sichtbares Zeichen an der Pflanze: Schnecken und angefressene Blätter, trockene helle Erde und hängende Blätter, Katzenspuren im Beet, Läuse am Trieb. Antippen führt gleich zur passenden Handlung.
- **Regel dafür:** Was als nötig gilt, muss man auch sehen. Und was man sieht, ist auch zu tun oder wird kurz erklärt.
- **Zu bedenken:** Dieselbe Einstufung überall verwenden, auch in „Aufgaben“ und am Beetschild. Der entspannte Ton bleibt: „nötig“ heißt, es wächst sonst schlechter, nicht dass man etwas verliert.
- **Verwandt:** Punkt 18 (Wichtiges und Unwichtiges nicht zu unterscheiden), Punkt 80 (Zeichen statt Text), Punkt 95.
### 97. Nicht zu erkennen, wann ein Gemüse reif ist (Verbesserung, Anzeige, alle Regionen)
- **Frage aus dem Test:** „Wann weiß ich, dass ein Gemüse reif ist und dass ich das ernten kann?“
- **Im Code (gelesen, `eddd05a`, v0.88):** Reife wird angezeigt, aber fast nur im Text:
  - Als Aufgabe („… ist reif“ mit Knopf „Ernten“).
  - Im Beet als großer Knopf „Ernten: …“ ganz oben und als „erntereif“ an der Pflanze. Davor steht dort „fast erntereif“, dafür muss man die Pflanze antippen.
  - Beim ersten Mal erscheint eine Karte „Erntezeit“.
  - Ein eigenes Zeichen für „reif“ im Garten selbst habe ich nicht gefunden. Ob die gemalte Pflanze klar genug anders aussieht, ist am Bild noch zu prüfen. Bei Wurzeln wie Möhren sieht man die Ernte unter der Erde ohnehin nicht.
- **Idee:**
  - Reife Pflanzen heben sich im Garten ab: Farbe wie in echt (Tomaten rot, Kürbisstiel verkorkt), dazu ein ruhiges Zeichen, zum Beispiel ein kleiner Korb am Beetschild. Wurzeln schieben sich etwas aus der Erde.
  - Das Beetschild zeigt auch, was bald kommt: „Tomaten in etwa 5 Tagen“.
  - Beim Antippen steht, woran man die Reife in echt erkennt, zum Beispiel „Zucchini: jung ernten, etwa 20 cm lang“. Das passt zum Anspruch, dass man etwas für den eigenen Garten lernt.
- **Zu bedenken:** Nicht für jede Pflanze ein blinkendes Zeichen. Eines je Beet reicht, sonst wird der Garten unruhig. Die Hinweise zur Reife an Quellen prüfen.
- **Verwandt:** Punkt 96 (was nötig ist, soll man im Garten sehen).

### 98. Suche noch unschärfer machen: „Beet bauen“ findet „Neues Beet anlegen“ nicht (Verbesserung, Suche, alle Regionen)
- **Beobachtung:** Sucht man „Beet bauen“ oder Ähnliches, findet man „Neues Beet anlegen“ nicht.
- **Wunsch:** Die Suche darf noch unschärfer sein.
- **Nachgestellt (Süddeutschland, neuer Garten, `eddd05a`, v0.88):**

  | Eingabe | Was kommt |
  |---|---|
  | Beet bauen | nur „New York“ |
  | neues Beet bauen, Beet hinzufügen | nur als „Vielleicht das?“ |
  | Beet erstellen | „Zweite Tonne aufstellen“, kein Beet |
  | mehr Beete | nur das vorhandene „Gemüsebeet West“ |
  | Baum setzen, Bäume fällen | kein direkter Treffer |
  | Haus umbauen, Schuppen ändern | Schuppen nur als „Vielleicht das?“ |
  | Hund kaufen | „Einkaufsliste“ |
  | Zaun bauen | „Hecke pflanzen“ |
  | Bank aufstellen | Tonne, Wasserschale, Vogelscheuche |
  | Blumen pflanzen | „Obstbaum pflanzen“ |

- **Ursache:** Jedes Wort der Eingabe muss in einem Eintrag vorkommen, sonst fällt er ganz weg (`suWert` in `92b-suche.js`). Hauptwörter haben eine Synonymliste (`SUCHW`), Tätigkeiten fast keine. „Bauen“ passt deshalb nicht zu „anlegen“. „New York“ trifft nur zufällig über die Beschreibung.
- **Idee:**
  - Gruppen für Tätigkeiten, die als gleich gelten: bauen, anlegen, machen, erstellen, hinzufügen, neu, mehr, aufstellen, setzen, pflanzen, kaufen, holen. Dazu ändern, umbauen, gestalten, anpassen, vergrößern. Und weg, löschen, entfernen, fällen, abbauen.
  - Das Hauptwort zählt am meisten. Passt nur die Tätigkeit nicht, kommt der Treffer trotzdem, nur etwas weiter unten.
  - Treffer nur in der Beschreibung stehen immer hinter Treffern im Namen. Ein schwacher Treffer darf „Vielleicht das?“ nicht verdrängen.
  - Füllwörter ergänzen: wie, ich, mein, kann, will, mir.
- **Zu bedenken:** Die Beispiele oben in den Test aufnehmen (`tests/suche.spec.js`), jeweils mit dem Eintrag, der ganz oben stehen soll. Alles bleibt offline, ohne Sprachmodell.
- **Verwandt:** Punkt 81 (vierter Test).

### 99. Beet voll mit Kürbissen: „zu eng“ kaum zu sehen und keine Hilfe, es zu lösen (Verbesserung, Säen und Pflege, alle Regionen)
- **Beobachtung:** Das ganze Beet ist mit Kürbissen bepflanzt. Ob sie zu eng stehen, ist nicht zu sehen. Erst nach längerem Suchen steht an der Pflanze „zu eng“. Danach ist unklar, wie man das behebt: „Muss ich einzelne abräumen?“
- **Wunsch:** Sehen, dass es zu eng ist, und eine leichte Lösung dafür bekommen.
- **Im Code (gelesen und nachgerechnet, `eddd05a`, v0.88):**
  - Ein Kürbis braucht 90 × 90 cm, also 9 Felder (`SPC`, `SPCT` in `40-simulation.js:485`). „Alle freien Felder“ setzt ihn trotzdem ohne Warnung in jedes Feld (`czFill` in `82-editor.js`). Auf der Samentüte steht zwar klein „braucht 9 Felder“ (`czPacket`, `83-cozy.js`), beim Säen des ganzen Beets hat das aber keine Folge.
  - Der Tipp zu „zu eng“ lautet nur „Nächstes Mal mit mehr Abstand pflanzen.“ (`83-cozy.js:10`). Eine Lösung für jetzt fehlt.
  - „Zu eng“ steht fast ganz hinten in der Rangfolge der Stimmungen. Unkraut, Durst oder Hunger verdecken es. In der Rechnung unten stand bei keiner Pflanze „zu eng“, sondern bei fast allen „überwuchert“.
  - Abräumen geht, aber nur Feld für Feld, und es hilft wirklich: Der Platz wird danach neu berechnet.
  - Rechnung für ein Beet mit 60 Feldern, ohne Pflege: 60 Kürbisse ergaben zusammen 26 kg, nur jeder zweite davon 29 kg. Die Hälfte der Pflanzen ist also überflüssig.
- **Idee, vorher:**
  - Beim Säen den Platz zeigen: Ein Kürbis belegt sichtbar 3 × 3 Felder, die Vorschau zeigt, wie viele passen.
  - „Alle freien Felder“ und „Reihe“ setzen von selbst im richtigen Abstand: „6 Kürbisse passen gut in dieses Beet“. Die Lücken bieten sich für Salat oder Radieschen an.
  - Wer enger säen will, darf das, sieht aber vorher den Hinweis.
- **Idee, danach:**
  - Ein Knopf im Beet: „Ausdünnen: 7 bleiben, 53 kommen auf den Kompost“, mit Vorschau und Rückgängig. Die kräftigsten bleiben stehen.
  - Junge Pflanzen lassen sich stattdessen in ein anderes Beet umsetzen.
  - Zu eng ist auch im Bild zu sehen: Blätter überlappen, der Kreis um die Pflanze wird für das ganze Beet gezeigt, nicht nur für die ausgewählte.
- **Zu bedenken:** Gilt für alle großen Pflanzen, auch Zucchini, Gurke, Tomate und Kartoffel. „Zu eng“ sollte neben einer anderen Stimmung stehen können, statt von ihr verdeckt zu werden.
- **Verwandt:** Punkt 95 (mehrere auf einmal), Punkt 96 (nötig oder nur möglich).

### 100. Charaktereditor wird nicht entdeckt (Verbesserung, Einstieg und Figur, alle Regionen)
- **Beobachtung (von David, nicht von der spielenden Person):** Die spielende Person hat den Charaktereditor noch kein einziges Mal benutzt. David glaubt, sie weiß nicht einmal, dass es ihn gibt.
- **Im Code (gelesen, `eddd05a`, v0.88):** Am Anfang bekommt man eine zufällige Figur. Zum Editor führen:
  - Eine einmalige Meldung nach der ersten Arbeit oder am Ende der Anleitung: „Deine Figur hilft dir im Garten. Willst du ihr Aussehen ändern?“ mit „Anpassen“ (`chrOffer`, `85-spass.js:16`). Sie ist für 9 Sekunden eingestellt und kommt danach nicht wieder.
  - Figur im Garten antippen, dann „Aussehen ändern“ (`91b-rast.js:189`).
  - Menü, „Figur & Aussehen“, „Figur anpassen“ (`85k-mehr.js:85`), dazu die Suche.
  - In den späteren Einmal-Karten (`85z-einmal.js`) kommt der Editor nicht vor.
- **Unklar:** Ob die Meldung im Test erschien und übersehen wurde oder gar nicht kam.
- **Idee:**
  - Die Figur gleich beim ersten Start aussuchen: „Wer gärtnert hier?“ mit drei Vorschlägen, „Selbst gestalten“ und „Überspringen“.
  - Wer überspringt, bekommt später im passenden Moment eine Karte, die stehen bleibt, bis man sie schließt. Zum Beispiel zum ersten Jahreszeitenwechsel: „Zeit für eine warme Jacke?“
  - Neue Kleidung ab und zu als Belohnung, mit „Anprobieren“. Das führt von selbst in den Editor.
- **Zu bedenken:** Der Einstieg darf nicht länger wirken, deshalb höchstens ein Bild und immer überspringbar. Kein dauerhaftes Blinken an der Figur.
- **Verwandt:** Punkte 14, 15, 54, 84 (Editor selbst).

### 101. Ganzes Beet auf einmal abräumen (Verbesserung, Beet, alle Regionen)
- **Beobachtung:** Abräumen geht nur Feld für Feld. Das ist mühsam.
- **Wunsch:** Das ganze Beet auf einmal abräumen können. Im Test war unklar, ob es das schon irgendwo gibt.
- **Im Code (gelesen, `eddd05a`, v0.88):** Einen Knopf dafür gibt es nicht, nur einen versteckten Umweg im Modus „Planen“: „Ganzes Beet“ wählen, dann als Kultur Mulch, ab heute. Was noch wächst, wird dabei laut Code abgeräumt (`planAb`, `82c-planen.js`); im Spiel nicht ausprobiert. Darauf kommt niemand von selbst. „Abräumen“ (`czClear`, `83-cozy.js:312`) nimmt nur das gewählte Feld und lässt sich zurücknehmen. Säen kann man dagegen schon die ganze Reihe und alle freien Felder, das Gegenstück fehlt.
- **Idee:**
  - Beim Abräumen dieselbe Auswahl wie beim Säen: „Dieses Feld“, „Reihe“, „Alle Kürbisse“, „Ganzes Beet“. Dazu über Felder wischen.
  - Vorher kurz sagen, was passiert: „60 Kürbisse abräumen? 4 davon sind reif und kommen in den Korb.“ Reifes also zuerst ernten.
  - Ein einziger Schritt zum Rückgängigmachen für alles.
  - Mehrjährige Pflanzen wie Erdbeeren oder Rhabarber bleiben stehen, außer man wählt sie ausdrücklich.
- **Verwandt:** Punkt 99 (Ausdünnen), Punkt 95 (mehrere Beete auf einmal düngen). Eine gemeinsame Art, mehrere Felder auszuwählen, würde alle drei lösen.

### 102. Man erkennt nicht, dass es das Vogelbuch gibt (Verbesserung, Bücher und Einstieg, alle Regionen)
- **Beobachtung:** Dass es ein Vogelbuch gibt, fällt beim Spielen nicht auf. Es soll etwas sichtbarer werden.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - Der Vogelknopf mit Zähler ist im Spielmodus absichtlich ausgeblendet (`shell.html:601`, „Aufgeräumte Bühne“).
  - Die Vögel stehen im Gartenbuch unter „Tiere“. Das Wort „Vogelbuch“ kommt auf dem Reiter nicht vor.
  - Einmalig kommt die Karte „Ein Vogel ist da“ mit „Ins Vogelbuch“ (`85z-einmal.js:15`), nur bei neuen Spielen und solange noch kein Vogel eingetragen ist. Beim Antippen neuer Arten steht „Neu im Vogelbuch: …“ da, ohne Knopf zum Buch.
  - Die Suche findet „Vogelbuch“ nicht (nachgerechnet, Süddeutschland): Sie schlägt Vogelscheuche, Wasserschale und Nistkasten vor.
- **Idee:**
  - Meldung „Neu im Vogelbuch: Blaumeise“ mit Knopf „Ansehen“ und dem Bild der Art.
  - Im Gartenbuch ein eigener Reiter „Vögel“ mit Zähler, zum Beispiel „3 von 20“.
  - Das Vogelbuch auch am Nistkasten, am Futterhaus und beim Antippen eines Vogels anbieten, und in der Suche.
  - Kein dauerhafter Knopf auf der Bühne, sie wurde bewusst aufgeräumt.
- **Verwandt:** Punkt 98 (Suche), Punkt 100 (Charaktereditor wird nicht entdeckt).

### 103. Man erkennt nicht, dass es verschiedene Spielmodi gibt (Verbesserung, Bedienung und Einstieg, alle Regionen)
- **Beobachtung:** Beim Spielen fällt nicht auf, dass es verschiedene Modi gibt.
- **Nachtrag aus dem Test:** Auch dass man mit dem Knopf durch die Modi schaltet, wurde am Anfang nicht verstanden. Was sie tun, wurde erst klar, als es jemand daneben erklärt hat: „Zuschauen ist, dass alles automatisch gemacht wird.“ Zu „Mithilfe“ steht zwar etwas da, es ist aber nicht gut erklärt.
- **Im Code (gelesen, `77a6c4e`, v0.89):** Zuschauen, Mithilfe, Gärtnern und Planen liegen hinter einem einzigen Knopf nur mit Zeichen, ohne Wort (`#modeBtn`). Jeder Tipp schaltet eins weiter, eine kurze Meldung erklärt den Modus. Eine Übersicht aller vier sieht man dabei nicht. Bei neuen Spielen sind manche Modi anfangs gesperrt: Zuschauen und Mithilfe kommen im Tutorial, Planen ab der Stufe „Beetkenner“.
- **Heutige Texte beim Umschalten (`76-modus.js`):** „Zuschauen: … macht alles allein.“, „Mithilfe: … pflegt, du säst und erntest.“, „Gärtnern: Du machst alles selbst.“, „Planen: Beete planen und Werte ansehen.“ Sie erscheinen nur kurz als Meldung.
- **Idee:**
  - In der Auswahl je Modus zeigen, wer was macht, zum Beispiel für Mithilfe: „Deine Figur gießt, jätet und düngt. Du säst und erntest.“ Der Text bleibt stehen, bis man gewählt hat.
  - Antippen öffnet eine kleine Auswahl mit allen vier: Zeichen, Name, ein Satz, der aktuelle markiert, gesperrte mit „ab Beetkenner“.
  - Am Computer steht der Name des Modus neben dem Zeichen.
  - Einmal im passenden Moment darauf hinweisen: nach viel Handarbeit „Soll deine Figur mithelfen?“, beim ersten vollen Beet „Im Planen siehst du alles auf einmal“.
- **Zu bedenken:** Der eine Knopf statt vier war ein Wunsch aus dem zweiten Test (Punkt 13) und soll bleiben.
- **Verwandt:** Punkte 13, 68, 100, 102.

### 104. Laufenten: Das Tor am Gehege geht nicht auf (Fehler, Tiere, Süddeutschland und Japan, wahrscheinlich alle Gehege)
- **Beobachtung:** „Die Tür bei den Laufenten geht nicht auf.“ (Im Mitschnitt zuerst als „Laufenden“ erkannt, von David richtiggestellt.)
- **Im Code (nur gelesen, `77a6c4e`, v0.89):**
  - Das Tor im Zaun ist fest gebaut und kann sich nicht bewegen (`nZaun`, `67c-nutztiere.js:21`). Der Weg der Tiere führt trotzdem durch das Tor (`67c-nutztiere.js:60`). Die Enten laufen also durch das geschlossene Tor.
  - Der Eingang am Entenhaus ist nur eine dunkle Fläche mit Rampe, eine Tür gibt es dort nicht (`67c3-enten.js`, `stall`).
  - Zaun und Tor kommen für die Gehege aus demselben Bauteil. Hühner, Schafe und Ziegen betrifft es deshalb wahrscheinlich auch.
  - Bewegliche Türen gibt es schon: am Schuppen und am großen Glashaus (`tuerTick`, `60b-schuppen.js:88`).
- **Idee:**
  - Das Tor geht auf, wenn Tiere hindurchlaufen oder die Figur daran steht, und danach wieder zu. Dieselbe Technik wie bei Schuppen und Glashaus.
  - Tagsüber, wenn die Enten draußen ihre Runde drehen, bleibt es offen. Abends macht die Figur es zu, wenn alle drin sind.
- **Unklar:** Ob mit „Tür“ das Tor im Zaun oder der Eingang am Entenhaus gemeint war. Die Lösung sollte beides glaubwürdig zeigen.
- **Zu bedenken:** Für alle Gehege gemeinsam lösen. Bei den Hühnern hat die offene oder geschlossene Klappe eine Bedeutung im Spiel (nachts Fuchs), das Bild muss dazu passen.

### 105. Aufgaben unten kommen gut an: so lassen (Lob, Bedienung, alle Regionen)
- **Beobachtung:** Die Meldung, dass Schnecken im Erdbeerbeet sind, wurde unten bei den Aufgaben gesehen und verstanden: „Das finde ich zum Beispiel gut.“ Kurz war die Frage, ob das eine Benachrichtigung ist.
- **Wunsch:** Keine Änderung. Bei anderen Umbauten erhalten.
- **Idee:** Als Vorbild nehmen: ein kurzer Satz mit dem Beet, an einem festen Platz. Das passt auch zu Punkt 96 (was ist nötig), 97 (was ist reif) und 99 (zu eng).

### 106. Am Anfang ist es noch zu viel: Das Tutorial soll länger an die Hand nehmen (Verbesserung, Einstieg, alle Regionen)
- **Beobachtung (von David):** Am Anfang gibt es immer noch sehr viel. Der Charaktereditor wurde nicht von selbst entdeckt (Punkt 100), die Weltkarte auch noch nicht. Bei der Weltkarte hält David das für gewollt: erst einmal eine Saison an diesem Ort.
- **Wunsch:** Das Tutorial führt länger und wirklich durch das Spiel. Es zeigt die wichtigsten Funktionen, danach weiß man genug, um allein weiterzuspielen.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - Das Tutorial hat acht Schritte, alle rund ums Gärtnern: säen, Wetter, gießen, Pause, ernten, düngen, Wunschgemüse, Schluss (`TUTWEG`, `85j-tutorial.js`). Im leeren Garten steht statt des Erntens ein zweites Säen.
  - Nicht vorgestellt werden: Figur gestalten, Modi, Gartenbuch und Vogelbuch, Bauen (nur ein Satz am Schluss), Suche. Nach dem Tutorial kommen nur einzelne Einmal-Karten (`85z-einmal.js`).
  - Neues wird schon nach Stufen freigeschaltet (`12d-stufen.js`). Die Weltkarte kommt ab „Hobbygärtner“, also nach vier Zielen oder spätestens im zweiten Gartenjahr. Eine ganze Saison muss man dafür nicht gespielt haben.
- **Idee:** Das Tutorial begleitet die ganze erste Saison, in kurzen Kapiteln statt am Stück. Jedes Kapitel kommt, wenn es passt, und schaltet erst dann seinen Knopf frei:
  1. **Ankommen:** Figur aussuchen (Punkt 100), ein Beet säen, gießen.
  2. **Pflegen:** die Aufgaben unten, düngen, Schnecken, was nötig ist und was nur hilft (Punkt 96).
  3. **Erste Ernte:** woran man Reifes erkennt (Punkt 97), ernten, Vorratskorb, erstes Rezept.
  4. **Entdecken:** ein Vogel und das Vogelbuch (Punkt 102), das Gartenbuch, die Suche.
  5. **Gestalten:** etwas bauen, danach die Modi (Punkt 103).
  6. **Saisonende:** kurzer Rückblick, dann öffnet sich die Weltkarte.
- **Zu bedenken:**
  - Jeder Schritt ist etwas, das man selbst tut, mit wenig Text. Immer überspringbar.
  - Zwischen den Kapiteln frei spielen lassen.
  - Ein kleines Heft „Was du schon kannst“ zeigt den Stand, dort kann man jedes Kapitel nachholen.
  - Entscheiden: Soll die Weltkarte wirklich erst nach einer Saison kommen? Heute kann sie früher aufgehen.
- **Verwandt:** Punkt 26 (zweiter Test, Freischalten nach und nach), dazu 96, 97, 100, 102, 103.

### 107. Hinweis, wenn etwas noch nie oder lange nicht benutzt wurde (Verbesserung, Hilfe, alle Regionen)
- **Wunsch (von David):** Wurde ein Modus oder zum Beispiel das Charaktermenü noch nie oder seit Längerem nicht benutzt und ist offensichtlich unbekannt, kommt eine Nachricht, die es erklärt.
- **Im Code (gelesen, `77a6c4e`, v0.89):** Die Grundlage gibt es schon: Einmal-Karten im passenden Moment, die still entfallen, wenn man etwas schon kennt (`EINMAL`, `85z-einmal.js`). Karten für die Modi, den Charaktereditor, das Gartenbuch und die Suche fehlen. Jede Karte kommt nur ein einziges Mal, und nur bei neuen Spielen. „Seit Längerem nicht benutzt“ kennt das Spiel nicht.
- **Idee:**
  - Karten ergänzen für Modi, Charaktereditor, Vogelbuch, Suche und Bauen, jeweils mit einem Knopf, der gleich dorthin führt.
  - Der Anlass passt zum Moment: Nach viel Gießen und Jäten von Hand „Soll deine Figur mithelfen?“, zum Winter „Zeit für eine warme Jacke?“
  - Nicht benutzt: nach einiger Zeit höchstens ein zweites Mal erinnern, dann nie wieder.
  - Auf der Karte: „Ausprobieren“, „Später“, „Kenne ich schon“.
- **Zu bedenken:** Höchstens ein Hinweis je Spielsitzung, nie während einer Aufgabe oder des Tutorials. Es darf nicht zu viel Text werden (Kritik aus dem zweiten Test). Auch bestehende Spielstände sollen die Hinweise bekommen. Was benutzt wurde, bleibt nur auf dem Gerät gespeichert.
- **Verwandt:** Punkte 100, 102, 103, 106. Das Tutorial (106) führt ein, dieser Punkt fängt auf, was danach noch unbekannt ist.

### 108. „Beleglage: belegt“ und „Beleglage: plausibel“ verwirren (Verbesserung, Texte, alle Regionen)
- **Beobachtung:** Diese Angaben versteht man beim Spielen nicht. David weiß, dass es darum geht, wie gut etwas wissenschaftlich gesichert ist, findet sie aber eher verwirrend.
- **Im Code (gelesen, `77a6c4e`, v0.89):** Hinter vielen Erklärungen steht in Farbe und fett „Beleglage: belegt“, „plausibel“, „Überlieferung“ oder „Modell“ (`ok`, `80-panel.js:33`). Verwendet wird das in den Tafeln zu Beet, Pflanze und Baum und in „Planen“ (`80-panel.js`, `81-baum-panel.js`, `82c-planen.js`). In Planen steht es oft mehrmals untereinander.
- **Idee:**
  - Die Angabe aus dem Fließtext nehmen. Gut Gesichertes braucht keinen Hinweis.
  - Nur wo es für die Entscheidung zählt, ein normaler Satz: „Alte Gärtnerregel, nicht sicher bewiesen“ (Überlieferung), „Wahrscheinlich, aber wenig untersucht“ (plausibel), „So rechnet das Spiel“ (Modell).
  - Wer es genau wissen will, tippt auf „Woher wissen wir das?“ und bekommt Erklärung und Quellen an einer Stelle, zum Beispiel im Gartenbuch.
- **Zu bedenken:** Die Einstufung selbst in den Daten behalten. Sie hält Wissen und Überlieferung ehrlich auseinander und ist eine Stärke des Spiels.
- **Verwandt:** Zu viel Text (zweiter Test).

### 109. Permakultur-Beete lassen sich beim Platzieren nicht drehen (Fehler, Bauen, alle Regionen)
- **Beobachtung:** Beim Platzieren kann man das Beet nicht drehen. Es ging um ein Permakultur-Beet, dort gab es den Knopf „Drehen“ nicht.
- **Im Code bestätigt (gelesen, `77a6c4e`, v0.89):**
  - Beim Platzieren der Permakultur-Beete fehlt das Drehen (`formPlaceStart`, `85x-form.js:20`, kein `dreh`). Am meisten stört das beim Hügelbeet, das 8 × 5 Felder groß ist. Kräuterspirale und Schlüssellochbeet sind gleich lang wie breit, dort ändert sich nur die Blickrichtung.
  - Die Größe kann man dort ebenfalls nicht ziehen.
  - Beim normalen neuen Beet gibt es „Drehen“ und Ziehen an den Ecken (`bedPlaceStart`, `84d-umsetzen.js:17`).
  - Beim Umsetzen eines vorhandenen Beets fehlt das Drehen auch.
  - Hat ein gedrehtes neues Beet nirgends Platz, springt „Drehen“ ohne Meldung zurück (`pzDreh`, `84c-platz.js:53`).
- **Idee:**
  - „Drehen“ überall gleich, wo man ein Beet platziert: neu, Permakultur und umsetzen. Dazu ein Dreh-Zeichen direkt an der Vorschau und die Taste R am Computer.
  - Hügelbeet: Länge und Breite tauschen. Schlüssellochbeet: wählen, zu welcher Seite der Zugang zeigt.
  - Geht es gedreht nicht, kurz sagen, warum.
- **Zu bedenken:** Drehen in Schritten von 90 Grad. Bild, Laufwege und Rechnung (Lage der Felder, Sonne) müssen zur gedrehten Form passen.
- **Verwandt:** Beetgröße beim Anlegen (vierter Test).

### 110. Unklar, dass „Bauen“ gesperrt ist, weil schon eine Baustelle läuft (Verbesserung, Bauen, alle Regionen)
- **Beobachtung:** Der ausgegraute Bauen-Knopf und der Hinweis „Es läuft schon eine Baustelle“ gehören zusammen, das ist aber nicht zu erkennen.
- **Im Code (gelesen, `77a6c4e`, v0.89):** Im Fenster der Permakultur-Beete steht der Hinweis einmal ganz oben. Alle Knöpfe darunter sind ausgegraut, behalten aber ihre Beschriftung „Platz wählen“ oder „Bauen“ und nennen keinen Grund (`formDialog`, `85x-form.js:37-39`). Es kann immer nur eine Baustelle geben (`GARD.build`).
- **Idee:**
  - Der Grund steht am Knopf selbst, zum Beispiel „Frei ab 14. Mai“ statt nur ausgegraut.
  - Tippt man trotzdem darauf, kommt eine kurze Antwort: „Deine Figur baut gerade am Hügelbeet, fertig etwa am 14. Mai.“ Mit Knopf „Zur Baustelle“.
  - Schöner wäre „Als Nächstes bauen“: Platz jetzt aussuchen, gebaut wird, sobald die andere Baustelle fertig ist.
  - Überall gleich, wo gebaut wird, nicht nur bei Permakultur.
- **Zu bedenken:** Andere Sperrgründe (Beet nicht leer, falsche Größe, Stufe) genauso am Knopf zeigen.
- **Verwandt:** Punkt 109 (Permakultur-Beete), Knöpfe ohne Wirkung (dritter Test).

### 111. Rundgang: unklar, warum danach noch Aufgaben offen sind (Verbesserung, Aufgaben, alle Regionen)
- **Beobachtung und Frage:** Drückt man „Rundgang“, werden einige offene Aufgaben erledigt, aber nicht alle. Ist das Absicht? Braucht man danach einen zweiten Rundgang?
- **Antwort aus dem Code (gelesen, `77a6c4e`, v0.89): Absicht.**
  - Der Rundgang erledigt die Pflege: gießen, jäten, düngen, Schnecken, Läuse und Ähnliches. Hohe Wiese mäht er mit (`rgList`, `ACT.czRund`, `85-spass.js:240-253`).
  - Bewusst offen bleiben: ernten, geplantes Säen und Pflanzen, Obstbäume schneiden und veredeln sowie reine Hinweise und einige besondere Aufgaben der Region.
  - Alles, was in die Pflege gehört, wird auf einmal erledigt, auch was unterwegs dazukommt. Ein zweiter Rundgang ist normalerweise nicht nötig. Der Knopf erscheint wieder, sobald mindestens zwei Handgriffe anstehen, zum Beispiel am nächsten Tag.
  - Die Liste zeigt höchstens fünf Aufgaben, am Anfang zwei oder drei. Nach dem Rundgang rücken deshalb andere nach, die vorher nicht zu sehen waren. Das sieht so aus, als wäre nicht alles erledigt worden.
  - Die Meldung danach nennt nur die Zahl der Handgriffe, nicht was offen bleibt und warum.
- **Idee:**
  - Die Liste in zwei Gruppen teilen: „Pflege“ mit dem Knopf „Rundgang“ direkt darüber und „Das machst du selbst“ für Ernten, Säen und Schneiden.
  - Meldung danach: „8 Handgriffe erledigt. Für dich bleiben: Tomaten ernten, Apfelbaum schneiden.“
  - Unter der Liste „und 4 weitere“, wenn nicht alles gezeigt wird.
  - Knopf klarer benennen, zum Beispiel „Alles pflegen“.
- **Verwandt:** Punkt 96 (nötig oder möglich), Punkt 105 (Aufgaben kommen gut an).

### 112. Neuen Garten von Grund auf selbst planen (Verbesserung, neue Funktion, für später, alle Regionen)
- **Wunsch (vorsichtig formuliert, „irgendwann eine Option“):** Nicht im Tutorial, aber bei einem neuen Garten ganz von vorn anfangen: „Da möchte ich die Hütte, da die Beete, da den Weg.“ So wird man nicht einfach hineingeworfen. Dabei lernt man zum Beispiel, welche Pflanzen Schatten vertragen und welche Sonne brauchen.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - „Neuen Garten anfangen“ würfelt einen fertigen Grundriss und zeigt ihn als Plan von oben. Man kann nur neu würfeln oder ihn nehmen (`85q-wuerfeln.js`).
  - „Selbst anlegen“ gibt es beim Start auch. Dabei sind nur die Beete leer, wo Beete, Schuppen und Wege liegen, steht schon fest (`95-tour.js`).
  - Beete, Schuppen und Bäume lassen sich später versetzen. Eine Möglichkeit, Wege zu verlegen, habe ich nicht gefunden.
- **Idee:**
  - Dritte Wahl neben Würfeln und Übernehmen: „Selbst planen“. Ein leeres Grundstück von oben, Schritt für Schritt: Größe, Hütte, Beete, Wege, Bäume, Kompost und Wasser.
  - Sonne und Schatten sind dabei sichtbar: Schiebt man die Hütte oder einen Baum, wandert der Schatten mit. Jedes Beet zeigt „viel Sonne, gut für Tomaten“ oder „halb schattig, gut für Salat“.
  - Die Figur gibt kurze Tipps, zum Beispiel „Den Kompost lieber nah an die Beete“. Kein Zwang, alles bleibt später änderbar.
  - Jederzeit „Den Rest für mich machen“, dann füllt das Würfeln die Lücken.
  - Der gewürfelte Plan kann auch Ausgangspunkt sein, den man anpasst.
- **Zu bedenken:** Größere Neuerung. Was zu einer Region fest dazugehört (Haus und Veranda in Japan, Glashaus in Südisland, Kanäle in Xochimilco), bleibt stehen. Neue Spielerinnen und Spieler bekommen weiter den fertigen Garten. Offen, ob ein selbst geplanter Garten den bisherigen ersetzt oder zusätzlich möglich ist, heute ersetzt ein neuer Garten den alten derselben Region.
- **Verwandt:** Punkt 106 (Tutorial), Punkt 109 (Beete drehen).

### 113. Beet verschieben: Option nicht zu finden, auch nicht über die Suche (Verbesserung, Bauen und Suche, alle Regionen)
- **Beobachtung:** Unklar, wie und wo man ein Beet verschieben kann. Die Option wurde vorher irgendwo gesehen, aber nicht wiedergefunden. Die Suche findet bei „Verschieben“ nichts Passendes.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - Es geht über „Bauen“, „Beete & Gartengröße bearbeiten“: Dort kann man Beete im Bild mit Finger oder Maus ziehen oder weit unten in der Liste beim jeweiligen Beet „Umsetzen“ antippen (`84-gartenbau.js:7` und `:22`).
  - Im Fenster des Beets selbst habe ich im Spielmodus keinen Weg dorthin gefunden. Bei Bäumen steht „Umsetzen“ direkt oben im Fenster (`81-baum-panel.js:255`).
  - Bei Permakultur-Beeten fehlt der Knopf „Umsetzen“ auch in der Liste (`84-gartenbau.js`, `b.form`).
  - **Suche nachgerechnet (Süddeutschland):** „Verschieben“ schlägt New York, Version 0.89 und Radieschen vor. „umsetzen“ findet nur den Schuppen. „Beet verschieben“, „Beet versetzen“ und „Beet bewegen“ zeigen „Beete & Gartengröße bearbeiten“ nur als „Vielleicht das?“, „Beet umsetzen“ zeigt dort zuerst den Schuppen.
- **Idee:**
  - „Beet umsetzen“ direkt im Fenster des Beets anbieten, wie beim Baum. Dort auch Größe ändern, umbenennen, drehen, abräumen und entfernen unter einem Punkt „Beet bearbeiten“.
  - Eigene Einträge in der Suche: „Beet umsetzen“ (je Beet) und „Baum umsetzen“.
  - Gleichbedeutend in der Suche: verschieben, versetzen, umsetzen, bewegen, umstellen, verrücken.
  - Überall dasselbe Wort verwenden, am besten „Verschieben“, denn danach wurde gesucht.
    Die Stilregel sagt schon „‚Umsetzen‘ gibt es nur beim Kompost, sonst heißt es ‚Versetzen‘“ (`docs/stil/meldungen.md`), bei Beet und Baum steht trotzdem „Umsetzen“.
- **Verwandt:** Punkt 98 (Suche unschärfer), Punkt 109 (Drehen), Punkt 101 (Beet abräumen).

### 114. Das besondere Ziel jedes Gartens ist nicht zu erkennen (Verbesserung, Spielziel und Einstieg, alle Regionen)
- **Beobachtung:** Jeder Garten hat ein eigenes, sanftes Ziel: in Süddeutschland alte Sorten erhalten, in Island ein Café versorgen. Beim Spielen sieht oder versteht man das nicht eindeutig.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - Die Ziele gibt es (`ZWECK`, `28ta-zweck.js`): alte Sorten weitergeben (Süddeutschland), Frisches in Kisten für den Ort (Island), Wintervorrat (Japan), Mauern wieder aufbauen (Ligurien), Tisch für den Block (New York), Markt und Kanal (Xochimilco). In Island ist das Café im Schwimmbad die erste von vier Stufen, danach kommen Schule, Altenheim und der ganze Ort (`15-region-is.js:9`).
  - Die Begrüßung nennt das Ziel nur in New York und Xochimilco. In Island, Japan und Ligurien kommt es dort nicht vor, Süddeutschland hat gar keine eigene Begrüßung (`REG.intro`).
  - Erklärt wird es sonst mit einer einmaligen Karte „Wofür die Ernte?“ (`85z-einmal.js`): in Süddeutschland frühestens nach sechs Tagen, in Island erst in der dunklen Zeit, in Japan erst im Herbst.
  - Danach steht es als kleine Zeile mit Balken ganz unten im Reiter „Aufgaben“, unter allen Tageskarten, dazu unter „Bauen“.
- **Idee:**
  - Schon beim Ankommen ein Satz, worum es hier geht: „Das Café im Schwimmbad wartet auf frische Kräuter. Kannst du es durch den Winter bringen?“
  - Das Ziel bekommt einen festen, gut sichtbaren Platz oben bei den Aufgaben, mit Bild, Stand und nächstem Schritt: „Noch 4 Kisten, dann hat das Café den ganzen Winter Kräuter.“
  - Aufgaben, die dem Ziel dienen, tragen dasselbe Zeichen.
  - Man sieht die Wirkung: Das Café bedankt sich, Nachbarn zeigen Pflanzen aus deinen Samen.
  - Auf der Weltkarte steht bei jedem Garten sein Ziel in einem Satz.
- **Zu bedenken:** Das Ziel bleibt sanft, ohne Zeitdruck und ohne Verlieren. Ins Regelwerk für Regionen aufnehmen: Jede Region nennt ihr Ziel in der Begrüßung.
- **Verwandt:** Punkte 29, 44 und 46 (zweiter und dritter Test), Punkt 106 (Tutorial).

### 115. Wichtiger Text soll als wichtig erkennbar sein und nicht verschwinden (Verbesserung, Meldungen, alle Regionen)
- **Beobachtung:** Auf dem Bildschirm passiert viel gleichzeitig. Text, den man zum Verstehen braucht, hebt sich nicht ab, es fehlt eine Rangfolge.
- **Wunsch:** Wichtiges ist als wichtig zu erkennen, aber ohne roten Kasten. Es steht auf dem Hauptbild, nicht nur unten, und bleibt, bis man es wegklickt oder wegwischt. Es darf nicht blockieren. Die genaue Form ist offen, David ist sich selbst noch nicht sicher.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - Es gibt drei Formen (`docs/stil/meldungen.md`): Meldung (verschwindet nach wenigen Sekunden), Karte (kommt von selbst, am Rechner in der Seitenleiste, am Handy über dem Blatt) und Fenster (selbst geöffnet).
  - Sie sind nach Auslöser getrennt, nicht nach Wichtigkeit. Auch eine wichtige Erklärung kann als Meldung nach Sekunden weg sein.
  - Karten schließen sich zum Teil nach 45 Sekunden von selbst, nur Fragen bleiben stehen.
  - Verpasstes steht unter „Aufgaben“ ganz unten („Zuletzt gemeldet“, die letzten zwölf). Das findet man kaum.
- **Idee, als Vorschlag zum Ausprobieren:**
  - Ein fester Platz am Rand des Gartenbilds für **eine** wichtige Nachricht: kleines Bild, eine kurze Überschrift, ein Satz, ein Knopf. Sie bleibt, bis man sie wegwischt, antippt oder das Gemeinte tut. Der Garten bleibt bedienbar.
  - Drei Stufen: **Wichtig** (bleibt), **Gut zu wissen** (verschwindet, wird gesammelt), **Stimmung** (nur Sprechblase).
  - Abheben durch Platz, Größe und Ruhe drumherum: Solange etwas Wichtiges steht, warten die anderen Meldungen, und die Figur sagt nichts.
  - Weggewischtes landet in einem kleinen Briefkasten mit Zahl, dort kann man alles nachlesen.
  - Am Handy wegwischen, am Computer „×“ und Esc.
- **Zu bedenken:** Höchstens eine wichtige Nachricht auf einmal, sonst ist wieder alles wichtig. Festlegen, was als wichtig zählt, zum Beispiel das Ziel des Gartens, die erste Ernte, Frostgefahr. Die Regel in `docs/stil/meldungen.md` muss dafür angepasst werden.
- **Verwandt:** Punkt 18 (zweiter Test, der gleiche Eindruck), dazu 96, 105 (fester Platz kommt gut an), 107 und 114.

### 116. Garten erweitern: Nach dem ersten Schritt ist unklar, wie es weitergeht (Verbesserung, Bauen, alle Regionen mit neuem Land)
- **Beobachtung:** Das Erweitern hat mehrere Schritte. Nach „Brombeeren roden“ wusste man nicht, wie es weitergeht.
- **Im Code (gelesen, `77a6c4e`, v0.89):**
  - In Süddeutschland sind es vier Abschnitte: Brombeeren roden, Wurzeln ausgraben, Boden lockern und ebnen, Rasen ansäen. Danach gehört das Land zum Garten (`15-region-sued.js:94`).
  - Jeder Abschnitt muss einzeln gestartet werden, von allein geht es nicht weiter (`CMD.land`, `landSchritt`, `85p-land.js`).
  - Nach einem Abschnitt kommt kurz die Meldung „Brombeeren roden: geschafft. Als Nächstes: Wurzeln ausgraben.“ mit dem Knopf „Weiter“. Ist sie weg, führt der Weg über „Bauen“, „Grundstück erweitern“ und dort den Knopf „Wurzeln ausgraben“.
  - Ab dem zweiten Abschnitt darf kein Frost sein. Bei Frost wartet die Arbeit.
- **Idee:**
  - Die Arbeit läuft nach dem Start von selbst durch alle vier Abschnitte, mit „Pause“ statt vier einzelnen Starts. In Xochimilco hält sie an, wenn Schlamm fehlt, und sagt das.
  - Oder: Der nächste Abschnitt steht als Aufgabe unten, „Grundstück erweitern: Wurzeln ausgraben, Schritt 2 von 4“, mit Knopf „Weiter“. Sie bleibt stehen, bis man sie antippt.
  - Im Garten auf dem neuen Streifen ein kleines Schild mit „2 von 4“, antippen öffnet das Fenster.
  - Bei Frost steht dort, worauf gewartet wird.
- **Verwandt:** Punkt 110 (Baustelle), Punkt 115 (Wichtiges bleibt stehen), Punkt 105 (Aufgaben kommen gut an).

### 117. Kürbis lässt sich nicht pflanzen, und niemand sagt warum (Verbesserung, Säen, alle Regionen)
- **Beobachtung:** Extra ein Permakultur-Beet angelegt, aber es gibt keine Kürbissamen. „Wo kann man Kürbissamen herbekommen?“
- **Bestätigt (von David):** Es war außerhalb der Pflanzzeit. Das Spiel hat das nicht gesagt.
- **Unklar:** In welchem Garten. Am Ende des Mitschnitts fällt das Wort „Rosa“, die Bedeutung ist unklar.
- **Im Code (gelesen und nachgerechnet, `77a6c4e`, v0.89):**
  - Samen muss man nicht besorgen. Die Tüten zeigen alles, was es im Garten gibt und was dieses Jahr noch geht. Was zu spät ist, wird ohne Hinweis weggelassen (`czSeedList`, `czPacket`, `83-cozy.js`).
  - Kürbis säen oder pflanzen geht bis: Süddeutschland 9. Juni, New York 17. Juni, Japan 19. Juni, Xochimilco 30. Mai. In Ligurien und Südisland gibt es keinen Kürbis.
  - Zuerst werden nur sechs Tüten gezeigt, der Rest steckt hinter „Alle … Tüten“. Große Pflanzen wie Kürbis rutschen dabei nach hinten.
  - Das Hügelbeet wird ausdrücklich für Kürbis empfohlen, auch wenn die Zeit dafür vorbei ist, bis es fertig ist (`85x-form.js:11`).
- **Idee:**
  - Alle Tüten des Gartens zeigen. Was gerade nicht geht, steht grau am Ende mit Grund: „Kürbis: wieder ab 10. Mai“. Antippen merkt ihn fürs nächste Jahr vor.
  - Ein Suchfeld oder Gruppen in den Samentüten.
  - Beim Bauen des Hügelbeets sagen, was danach noch gesät werden kann: „Fertig am 20. Juni. Für Kürbis ist es dann zu spät, dieses Jahr passen noch …“
  - Die Schnellsuche nach „Kürbis“ nennt die nächste Säzeit.
  - Einmal erklären: „Samen hast du immer genug.“
- **Verwandt:** Punkt 99 (Kürbisse zu eng), Punkt 110 (Grund am gesperrten Knopf), Punkt 98 (Suche).

### 118. Katzen sind zu klein (Fehler, Tiere und Maßstab, alle Regionen mit Katzen)
- **Beobachtung und Frage:** „Sollen die Katzen so klein sein?“
- **Im Code nachgemessen (`7e8489e`, v0.90, Bild der eigenen Katze im Verhältnis zur Bildfläche):** Die Katzen sind nicht im echten Maßstab, die Figur mit rund 1,70 m schon (`CHRH`, `64-figur.js:462`).

  | Tier | Im Spiel | In echt etwa (Erfahrungswerte, noch zu prüfen) |
  |---|---|---|
  | Katze, laufend | 32 cm lang | 75 cm mit Schwanz |
  | Katze, sitzend | 26 cm hoch | 40 bis 45 cm |
  | Hund (Bildfläche, also höchstens) | 42 × 32 cm | je nach Größe deutlich mehr |
  | Laufente | 48 cm hoch | 50 bis 70 cm, passt ungefähr |

  Die Laufente ist dadurch fast doppelt so hoch wie die sitzende Katze und größer als der Hund.
- **Vermutung:** Katze und Hund haben noch alte Maße, die Nutztiere kamen später mit richtigen dazu. Als Figur, Schuppen und Möbel auf echte Größe umgestellt wurden, blieben sie wohl übrig.
- **Idee:**
  - Katze auf etwa das 1,6-Fache vergrößern (`mkFlat(0.38, 0.285)` in `66-getier.js:330` und `67-haustiere.js:24`), den Hund passend dazu (`67-hund.js:59`).
  - Alle Tiere einmal nebeneinander mit der Figur ansehen, auch Eichhörnchen, Schildkröte, Igel und Vögel.
- **Zu bedenken:** Mit der Größe auch Herzchen, Schatten, Sprünge auf Beet und Mauer, Mitfahren auf dem Roboter, Abstand zu Beeten und die Fläche zum Antippen anpassen. Sehr kleine Tiere dürfen weiter etwas größer sein als in echt, damit man sie sieht.

### 119. Island, „Wärme und Licht“: zu viel Information auf einmal (Verbesserung, Fenster, nur Südisland)
- **Beobachtung:** Beim Einteilen der Wärme war die erste Reaktion: „Oh Gott, das ist zu viel Information.“
- **Im Code (gelesen, `7e8489e`, v0.90, `thDialog`, `85t2-treibhaus.js`):** Ein Fenster zeigt alles auf einmal: drei Zahlen oben (drinnen, draußen, Lampenstunden), heißes Wasser auf bis zu drei Stellen mit − und +, für jedes Beet eine Zeile mit Lampenstufen, dazu die Hummeln und zeitweise Hinweise zu Sturm, Stromausfall und Ausbauten. Die Begrüßung sagt „Sonst macht es deine Figur“, im Fenster selbst steht das nicht, und einen Knopf dafür gibt es dort nicht. Die Regel zum automatischen Einteilen ist vorhanden (`thRegeln`), sie läuft aber nur über die Aufgabe, wenn die Figur sie erledigt.
- **Idee:**
  - Zuerst nur ein Satz und ein Knopf: „Deinen Pflanzen ist nachts zu kalt.“ mit „Für mich einteilen“.
  - Darunter das heiße Wasser als Bild: sechs Tropfen, die man auf Luft, Beete und heißen Topf zieht. Die Wirkung ist sofort zu sehen, zum Beispiel „nachts 14 °C, gut für Tomaten“.
  - Lampen und Hummeln in eigene Reiter oder hinter „Mehr einstellen“. Hummeln gehören eher zu den Aufgaben oder zum Kasten im Garten.
  - Beim ersten Mal Schritt für Schritt: erst Wärme, im Herbst die Lampen, bei der ersten Blüte die Hummeln.
- **Verwandt:** Punkt 18 (zu viel Text), Punkt 106 (Tutorial), Punkt 115 (Wichtiges erkennen).

### 120. Roter Kreis um die Zucchini: Bedeutung unklar (Verbesserung, Säen und Anzeige, alle Regionen)
- **Beobachtung und Frage:** Um die gepflanzte Zucchini ist ein roter Kreis. Was bedeutet er?
- **Im Code (gelesen und nachgerechnet, `7e8489e`, v0.90):**
  - Der Kreis zeigt, wie viel Platz eine große Pflanze braucht (Zucchini 90 × 90 cm, also 9 Felder). Grün heißt genug Platz, Orange-Rot heißt zu eng, ab weniger als 85 % (`spaceRing`, `65-aktualisieren.js:83-84`).
  - Am Kreis wird das nirgends erklärt. „Zu eng“ steht nur an der Pflanze im Beetfenster.
  - **Auch eine einzelne Zucchini kann rot sein:** Am Beetrand zählt der Platz über den Rand hinaus nur halb. Nachgerechnet in einem leeren Beet: in der Mitte 100 % (grün), am Rand 83 % und in der Ecke 72 % (beides rot). Man hat dann gar nichts falsch gemacht und sieht trotzdem Rot. Der Tipp dazu, „Nächstes Mal mit mehr Abstand pflanzen“, passt nicht.
- **Idee:**
  - Am Kreis steht kurz, was er bedeutet: „Zu eng: Platz für 6 von 9 Feldern“, mit einem Knopf, der hilft („Weiter in die Mitte setzen“ oder „Ausdünnen“, Punkt 99).
  - Den Kreis schon vor dem Pflanzen zeigen, solange man das Feld aussucht. So sieht man gleich, wo es grün wird.
  - Am Rand milder sein: Rot nur, wenn andere große Pflanzen den Platz wegnehmen, sonst höchstens gelb mit „Am Rand etwas weniger Platz“.
  - Nicht nur Farbe: zusätzlich ein Zeichen oder eine gestrichelte Linie, für alle, die Rot und Grün schlecht unterscheiden.
- **Verwandt:** Punkt 99 (Kürbisse zu eng).

### 121. Ölfässer am Fallrohr: Innenwand fehlt (Fehler, Darstellung, New York)
- **Beobachtung:** „Die Innenwand fehlt. Das sieht so komisch aus, transparent.“
- **Im Bild bestätigt (`7e8489e`, v0.90, New York im Sommer):** Über dem Wasser schaut man bei beiden Fässern durch die hintere Fasswand hindurch auf Boden und Hauswand. Je leerer das Fass, desto größer müsste das Loch werden (nicht extra angesehen).
- **Ursache im Code:** Der Fassmantel ist ein offener Zylinder ohne Dicke, der nur von außen gezeichnet wird (`oelfass` in `59-bauteile.js:61-62`; das Material zeigt nur die Vorderseite).
- **Idee:** Einen zweiten, etwas kleineren Mantel mit der Innenseite nach außen gewendet dazusetzen, in dunklerem Ton, damit das Fass innen Tiefe hat. Oben ein schmaler Rand, der beide verbindet. Danach voll, halb voll und leer ansehen. Die Fässer lassen sich auch in anderen Gärten freischalten, dort gilt dasselbe.
- **Für das Regelwerk:** Alles, was oben offen ist (Fässer, Eimer, Töpfe, Kisten), braucht eine sichtbare Innenwand.

### 122. Einfach pflanzen nach Empfehlung, ohne selbst zu planen (Verbesserung, Säen und Modi, alle Regionen)
- **Beobachtung:** „Zu kompliziert, irgendwie zu überlegen, was ich wie wo pflanze“, für welches Rezept und so weiter. „Das mache ich zum Beispiel nicht.“
- **Wunsch:** Ein einfacher Modus („Easy Mode“), in dem es empfohlene Pflanzen gibt. Das „Ja, immer“ im Mitschnitt heißt wohl: dauerhaft, nicht nur am Anfang (nicht ganz eindeutig).
- **Im Code (gelesen, `7e8489e`, v0.90):**
  - Bausteine sind da, aber verstreut: Die Samentüten sind nach Eignung sortiert und zeigen Sterne, Nachbarn und mögliche Rezepte (`pkScore`, `czSeedList`, `83-cozy.js`). „Danach“ schlägt eine Folgekultur vor (`82c-planen.js:143`), der Fruchtfolge-Assistent verteilt vorhandene Pläne auf andere Beete (`89-fruchtfolge.js`), und bis zu drei Wunschgemüse werden zur Säzeit angesagt (`85-spass.js:257`).
  - Es fehlt die fertige Antwort: Einen Knopf, der ein leeres Beet mit einer passenden Mischung bepflanzt, habe ich nicht gefunden. Entscheiden muss man trotzdem selbst.
- **Idee:**
  - **Ein Knopf am leeren Beet: „Empfehlung pflanzen“.** Er zeigt eine Mischung als Bild mit einem Satz („Tomaten, Basilikum und Salat: passen zusammen, reif ab Juli“). Ein Tipp pflanzt alles mit richtigem Abstand, ein zweiter Knopf zeigt eine andere Mischung.
  - **Für den ganzen Garten:** im Frühjahr einmal „Was isst du gern?“ mit Bildern fragen, danach alle Beete nach Empfehlung füllen. Rückgängig geht immer.
  - **Als Schalter statt als weiterer Modus:** „Pflanzen nach Empfehlung“, jederzeit an und aus. Die Modi sind schon jetzt schwer zu erkennen (Punkt 103).
  - Ist er an, meldet sich die Figur, wenn ein Beet frei wird: „Hier passt jetzt Feldsalat. Pflanzen?“
  - **Rezepte umgekehrt:** Beim Rezept ein Knopf „Dafür anbauen“, der die fehlenden Zutaten zur richtigen Zeit an die richtige Stelle setzt.
- **Zu bedenken:** Die Mischungen je Garten festlegen (Saatzeit, Abstand, Nachbarn, Fruchtfolge) und im Rechentest prüfen. Wer selbst planen will, behält alles wie bisher.
- **Verwandt:** Punkt 96 (nötig oder möglich), 99 (zu eng), 103 (Modi), 106 (Tutorial), 117 (Kürbis außerhalb der Zeit), 119 (Wärme auf Island), 120 (roter Kreis). In allen steckt derselbe Wunsch: Das Spiel soll eine gute Wahl anbieten, statt nur Auskünfte zu geben.

### 123. Meldung „Neues Beet angelegt“ füllt das halbe Bild (Fehler, Meldungen, Computer, alle Regionen)
- **Beobachtung:** Die Meldung nach dem Anlegen eines Beets „war gerade irgendwie riesig“.
- **Nachgestellt (`7e8489e`, v0.90, Computer 1366 × 820, in New York angesehen):** Wählt man gleich den Platz für das nächste Beet, solange die Meldung noch steht (6 Sekunden), wird sie zu einer Fläche von etwa 560 × 700 Punkten mitten im Bild. Sie verdeckt den Garten und die Ecken zum Ziehen und fängt die Klicks ab. Auch in Süddeutschland und auf Südisland lag sie im selben Ablauf über den Ecken.
- **Ursache im Code:** Beim Platzwählen gilt ab 821 Punkten Breite `body.platzwahl #toast{bottom:104px}` (`shell.html:441`). Gleichzeitig setzt `toastLage` (`88-sammeln.js:71-79`) den Abstand von oben. Beides zusammen zieht die Meldung in die Länge. `#toast.oben{bottom:auto}` (`shell.html:427`) kommt dagegen nicht an, weil die andere Regel stärker ist. Betroffen sein müsste damit jede Meldung während der Platzwahl, auch „Dort passt das Beet nicht hin“ (gelesen).
- **Idee:** Die Regel in Zeile 441 entfernen oder `bottom:auto` für `.oben` durchsetzen. Beim Beginn der Platzwahl alte Meldungen schließen. Test: Meldung zeigen, Platzwahl starten, Höhe unter 120 Punkten.
- **Dazu, nur New York:** Der Text ist dort unnötig lang („Es liegt im alten Boden: …“, `84d-umsetzen.js:26`) und füllt am Handy fast die ganze Breite (361 × 91). Kürzen und den Hinweis beim Aussuchen des Platzes zeigen.
- **Verwandt:** Punkt 115 (Wichtiges erkennen), Punkt 124.

### 124. Beet groß gezogen, zwischen Wand und Beet eingeklemmt, dann ohne Meldung nicht gebaut (Fehler, Bauen)
- **Beobachtung:** Ein neues, normales Beet (von David bestätigt) ließ sich so groß ziehen, dass es zwischen Wand und Beet eingeklemmt war und man wohl nicht mehr hingekommen wäre. Danach wurde es nicht gebaut, und es kam keine Meldung.
- **Nicht nachgestellt:** Dass das Beet nicht gebaut wird. In allen sechs Gärten je 13 Beete so groß wie möglich gerechnet und in drei Gärten 18-mal mit der Maus an den Ecken gezogen (Fenster in Computer- und Handygröße): Jedes Mal wurde das Beet angelegt. **Offen:** Garten und Gerät.
- **Mögliche Ursache (Vermutung):** Die riesige Meldung aus Punkt 123. Sie liegt beim nächsten Beet über Garten und Ecken und fängt Klicks ab. Ihr Knopf „Rückgängig“ steht dann mitten im Bild. Nach dem Beheben von 123 noch einmal versuchen.
- **Bestätigt, eingeklemmt:** Beim Anlegen wird nur der Abstand geprüft (15 cm zu anderen Beeten, `bedBlocked`, `84-gartenbau.js:113`), nicht ob die Figur noch hinkommt. In 2 von 78 gerechneten Fällen war das neue Beet von keiner Seite erreichbar, in 4 Fällen wurde ein altes Beet abgeschnitten (Ligurien und Xochimilco).
- **Nebenbei gefunden (gelesen):** Läuft schon eine Baustelle, bricht der Bau eines Permakultur-Beets ohne Meldung ab (`CMD.formBau` und `formLos`, `85x-form.js`). Hier war es das nicht.
- **Idee:**
  - Beim Ziehen einen Gang von etwa 40 cm frei halten. Wird es zu eng, bleibt die Ecke stehen, und am Beet steht „Hier braucht es Platz zum Laufen“.
  - Kein Knopf darf stillschweigend nichts tun: Geht etwas nicht, sagt eine kurze Meldung warum.
  - Test: neue Beete in jedem Garten groß ziehen und prüfen, dass alle Beete erreichbar bleiben.
- **Verwandt:** Punkt 110 (Baustelle), Punkt 116 (Garten erweitern), Punkt 126 (Beet an der Glaswand).

### 125. Auf der Samentüte der Rose steht „Beere“ (Fehler, Säen, Südisland)
- **Beobachtung und Frage:** „Warum steht bei Rose Beere?“
- **Ursache im Code (nachgerechnet, v0.90):** Kulturen ohne Ernte bekommen „Gründüngung“ oder „Blüten“, und alles, was in keiner der beiden Listen steht, automatisch „Beere“ (`czPacket`, `83-cozy.js:228`). Die Rose (`00-neu-is.js:29`) ist nicht als Blume eingetragen. Unter den Kulturen ohne Ertrag ist sie in allen sechs Gärten die einzige mit falschem Wort.
- **Idee:** Bei der Rose „Blüten“ anzeigen. „Beere“ nicht mehr als Rest-Wort verwenden, sondern nur für Beeren, und in `check-regions.js` prüfen, dass jede Kultur ohne Ertrag ein passendes Wort hat.
- **Zu bedenken:** Wird die Rose einfach in die Liste `BLUMEN` aufgenommen, ändert das womöglich auch die Wirkung auf Bienen und Nützlinge. Dann besser nur das Wort ändern.
- **Hinweis:** Das „Rosa?“ aus Punkt 117 könnte diese Rose gewesen sein (Vermutung).

### 126. Beet vorn an der Glaswand: Figur läuft nach draußen (Fehler, Laufwege, Südisland)
- **Beobachtung und Frage:** Bei einem Beet ganz nah an der vorderen Wand des Gewächshauses läuft die Figur anscheinend von außen dorthin. „Kann das sein?“
- **Bestätigt, nachgerechnet (`7e8489e`, v0.90, neues Beet 4 × 2 Felder am linken Ende der vorderen Wand, die Figur startet drinnen):**

  | Abstand Beet zur Wand | Felder, zu denen sie von draußen geht |
  |---|---|
  | 20 cm | 8 von 8 |
  | 30 bis 40 cm | 5 von 8 |
  | 50 cm | 3 von 8 |
  | ab 60 cm | keins |

  Bei den vier Beeten vom Start passiert es nicht, sie stehen mindestens 1,50 m von der Wand weg.
- **Ursache im Code:** Die Figur sucht den freien Platz, der dem Feld am nächsten ist, und bevorzugt die Seite zur Kamera (`walkTo` und `nearestFree`, `64-figur.js:531` und `562`). Dass dazwischen eine Glaswand ist, wird nicht geprüft. Dann läuft sie durch die Tür hinaus und arbeitet durch die Scheibe.
- **Idee:** Nur Plätze zulassen, die auf derselben Seite der Wand liegen wie das Beet (`drinnen` in `29t-treibhaus.js:26`). Dasselbe für andere Wände, Zäune und Mauern prüfen. Test: Beet mit 20 cm Abstand an jede Wand, die Figur muss drinnen bleiben.
- **Verwandt:** Punkt 124 (Beet eingeklemmt). Ein Mindestabstand zum Laufen würde bei beiden helfen.

### 127. Tempo-Knopf: Läuft die Zeit oder steht sie? (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung und Frage:** „Ist jetzt Pause oder ist es der Pause-Knopf sozusagen?“ Man erkennt nicht, ob das Zeichen den Zustand zeigt oder das, was beim Tippen passiert.
- **Antwort aus dem Code (gelesen, `7e8489e`, v0.90, `tempoZeig`, `83-cozy.js`):** Das Zeichen zeigt den Zustand. Zwei Striche heißen: Die Zeit steht. Ein Pfeil heißt: Sie läuft. Zwei Pfeile: Sie läuft schnell. Jeder Tipp schaltet weiter (Pause, Spielen, Schnell). Bei Musik und Videos ist es umgekehrt, dort zeigt der Knopf, was beim Tippen passiert. Daher die Verwirrung. In Worten erklärt wird es nur für Vorleseprogramme.
- **Idee:**
  - **Am klarsten:** Alle drei Stufen nebeneinander (Pause, Spielen, Schnell), die aktive ist hervorgehoben. So wie die Tempo-Knöpfe an anderer Stelle im Spiel (`.tempo`). Braucht am Handy etwas mehr Platz.
  - **Wenn es ein Knopf bleiben soll:** Ein Wort dazu, „Pause“, „Läuft“ oder „Schnell“, und nach jedem Tipp kurz „Zeit angehalten“ oder „Zeit läuft“.
  - Steht die Zeit, sieht man es auch am Garten oder am Datum, zum Beispiel blasser mit „angehalten“ daneben.
- **Verwandt:** Punkt 103 (Modi: Durchschalten nicht verstanden). Derselbe Grund: ein Knopf, der reihum weiterschaltet. Beide zusammen lösen.

### 128. Wasser läuft am Dach des Gewächshauses herunter (Lob, Südisland)
- **Beobachtung:** Wurde von allein bemerkt und als schön empfunden. Beim Ändern am Gewächshaus erhalten.
