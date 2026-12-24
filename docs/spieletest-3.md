# Wachstum: Ergebnisse aus dem dritten Spieletest

- **Codestand:** Punkte 54 bis 64 gelesen bei `1ff6ed6` (v0.73), ab Punkt 65 bei `300ee13` (v0.77). Zeilennummern können sich verschoben haben.
- **Gerät:** Handy (Android, Chrome, laut Bildschirmfoto)
- **Nummerierung:** läuft nach dem zweiten Test weiter (8 bis 53, `docs/spieletest-2.md` auf dem Branch `claude/affectionate-meitner-du9xmx`) und beginnt bei 54.
- **Stand:** Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant.

„Beobachtung“ und „Wunsch“ stammen aus dem Test. „Im Code“ wurde nur nachgelesen, außer wo „nachgestellt“ dabeisteht. „Idee“ und „Zu bedenken“ kamen beim Sammeln dazu und sind nicht entschieden. Pfade gelten ab `prototype/src/js/`.

## Überblick

**Zuerst beheben (Vorschlag beim Sammeln):**
1. **65** Knöpfe in Fenstern tun nichts, Rezepte lassen sich nicht öffnen (nachgestellt)
2. **67** Beet-Editor bleibt am Handy unsichtbar (nachgestellt)
3. **61** und **63** New York: Leute laufen rückwärts, Figur steckt im Auto
4. **68** Zwei Modi ohne Erklärung, **55** Link zum Spiel auf der Startseite

**Weitere Verbesserungen:** 54 (Figur anpassen), 56 bis 59 (Weltkarte), 60 (Startjahre, entschieden), 62 (Schubkarre), 66 (doppelter Text), 72 (Haustiere als eigener Bereich)

**Größere Aufträge:** 71 (Musik überarbeiten, enthält 70), 73 (Roboter zur Auswahl)

**Noch von David zu bestätigen:** 64, 66 und 69 sind beim Sammeln aufgefallen. Offene Fragen stehen bei 71 und 73.

## Alle Punkte

### 54. Figur anpassen: Knöpfe unter der Vorschau in eine Zeile (Verbesserung, Editor, Handy)
- **Beobachtung (mit Bildschirmfoto):** Unter der Vorschau stehen vier Zeilen Knöpfe: Ansicht (Vorn, Seite, Hinten, Laufen, Gießen), Wetter (Mild, Regen, Winter, Sommer, Baden), „Aussehen würfeln“ und „Rückgängig“. Der Name ist nur noch angeschnitten zu sehen, die eigentlichen Einstellungen darunter gar nicht.
- **Wunsch:** Alles auf eine Zeile bringen:
  - ein Knopf mit Icon, der die fünf Ansichten durchschaltet
  - ein Knopf mit Icon, der die fünf Wetter durchschaltet
  - Würfeln und Rückgängig nur als Icon-Knöpfe
- **Im Code (Stand `1ff6ed6`, v0.73):** Alle vier Zeilen stehen direkt untereinander in `83-cozy.js:476-478` (`chrView`, `chrWx`, `chrDice`, `chrUndo`). Vorbild für das Durchschalten ist der Tempo-Knopf (`#tempoBtn`, `83-cozy.js:378-381`). Knöpfe nur mit Icon erlaubt die Stilregel, wenn sie ein deutsches `aria-label` haben (`docs/stil/oberflaeche.md`).
- **Gewinn:** Auf dem Bildschirmfoto werden aus rund 500 Pixeln Höhe etwa 120, also rund ein Viertel des Fensters.
- **Zu bedenken:** Das Icon muss zeigen, was gerade gilt, zum Beispiel Wolke mit Regen oder Schneeflocke. Beim Durchschalten sieht man nicht, was es noch gibt.
- **Idee:** Beim Umschalten kurz das Wort in der Vorschau einblenden, zum Beispiel „Regen“. Neben dem Namen steht noch ein Würfel nur für den Namen: Die beiden Würfel müssen unterscheidbar bleiben.
- **Verwandt:** Punkt 14 (Vorschau soll beim Scrollen sichtbar bleiben): Eine einzige Zeile macht es leichter, Vorschau und Knöpfe oben anzuheften. Punkt 13 (Durchschalten statt mehrerer Knöpfe).

### 55. Startseite: Link zum Spiel ist nicht anklickbar (Fehler, Webseite)
- **Beobachtung (mit Bildschirmfoto):** Auf `davidgebka.github.io/wachstum` steht die Adresse des Spiels nur als Text da. Man kann sie nicht antippen und kommt so nicht ins Spiel.
- **Erwartet:** Ein Tipp öffnet das Spiel.
- **Im Code (Stand `1ff6ed6`, v0.73):** Die Seite ist die `README.md`. Dort steht die Adresse nackt (`README.md:5`). GitHub selbst macht daraus einen Link, die daraus gebaute Webseite aber nicht. Die Dokumente darunter sind als `[Text](Adresse)` geschrieben und funktionieren deshalb.
- **Idee:** Als Link schreiben: `**[Jetzt spielen](https://davidgebka.github.io/wachstum/prototype/)**`, am besten groß und ganz oben.
- **Dabei aufgefallen:** Dort steht „Es gibt drei Gärten: Süddeutschland, Ligurien und Japan“. Es sind inzwischen fünf, Island und New York fehlen.
- **Idee:** Wer die kurze Adresse öffnet, will vermutlich spielen. Sie könnte direkt ins Spiel führen, statt Dokumente für Entwickler zu zeigen.

### 56. Weltkarte ohne Ende nach links und rechts schieben (Verbesserung, Weltkarte, Handy)
- **Wunsch:** Schiebt man die Karte nach links über den Rand hinaus, kommt man rechts wieder heraus und umgekehrt, also unendlich.
- **Im Code (Stand `1ff6ed6`, v0.73):** Die Karte ist ein einzelnes Bild in einem Bereich, der sich seitlich scrollen lässt (`.wkRoll` in `prototype/src/shell.html:593`, `weltMapSVG` in `85n-weltkarte.js`). Am Rand ist Schluss.
- **Idee:** Die Karte dreimal nebeneinander zeigen und beim Erreichen einer Kopie unbemerkt zur Mitte zurückspringen. Das muss auch mit dem Zoom funktionieren, den es inzwischen gibt.
- **Zu bedenken:** Beschriftungen, die über den Kartenrand reichen, sollten an der Naht nicht abgeschnitten werden. Für Screenreader und Tastatur darf jeder Ort nur einmal vorkommen.

### 57. Weltkarte: „bald“ bei unveröffentlichten Regionen weglassen (Verbesserung, Weltkarte, Handy)
- **Wunsch:** Das Wort „bald“ braucht es nicht, die Transparenz reicht.
- **Im Code (Stand `1ff6ed6`, v0.73):** Das Wort hängt an jedem nicht spielbaren Namen (`wkBald`, `85n-weltkarte.js:118`).
- **Hinweis:** Damit entfällt der Vorschlag „bald“ aus Punkt 36 (zweiter Test). Das deutlichere Verblassen bleibt.
- **Zu bedenken:** Beim Antippen und für Screenreader sollte weiter „geplant“ dastehen.

### 58. Weltkarte ohne senkrechtes Scrollen, ohne Legende (Verbesserung, Weltkarte, Handy)
- **Beobachtung (mit Bildschirmfoto):** Die Liste der Gärten ist unten abgeschnitten, man muss nach unten scrollen.
- **Wunsch:** Alles passt auf einen Bildschirm, ohne senkrechtes Scrollen. Die Legende entfällt, Transparenz und Farben müssen ohne sie verständlich sein.
- **Im Code (Stand `1ff6ed6`, v0.73):** Am Handy ist die Karte bis zu 52 % der Bildschirmhöhe hoch (`shell.html:594`). Infokarte oder Gartenliste und Legende stehen darunter und machen das Fenster länger. Die Legende steht in `85n-weltkarte.js:190`.
- **Idee:** Die Karte füllt den freien Platz. Die Infokarte liegt als kleines Feld unten auf der Karte statt darunter.
- **Verwandt:** Punkt 57, Punkt 59.

### 59. „Meine Gärten“: Karte schrumpft, damit die Liste Platz hat (Verbesserung, Weltkarte, Handy)
- **Beobachtung (mit Bildschirmfoto):** Nach dem Tippen auf „Meine Gärten“ bleibt die Karte groß. Von der Liste ist nur der erste Garten zu sehen, und auch der nur angeschnitten.
- **Wunsch:** Die Weltkarte schrumpft und wird klein, damit mehr Platz für die Liste der eigenen Gärten ist.
- **Auf dem Bildschirmfoto außerdem:** Zwei Überschriften direkt untereinander sagen dasselbe, „Meine Gärten“ und „Deine Gärten“ (`85n-weltkarte.js:142` und `186`). Eine reicht.
- **Idee:** Die Karte wird ein schmaler Streifen oben. Ein Tipp auf den Streifen oder auf „Karte“ macht sie wieder groß. Bei vielen Gärten scrollt nur die Liste, nicht das ganze Fenster.
- **Verwandt:** Punkt 41 (zweiter Test: eigene Gärten zuerst zeigen), Punkt 58.

### 60. Genaue Jahreszahl statt „2020er“, die mit den Gartenjahren mitgeht (Verbesserung, Zeit, alle Regionen)
- **Wunsch:** Immer ein genaues Jahr zeigen, zum Beispiel anfangs 2020 statt „2020er“. Es zählt mit jedem Gartenjahr weiter. Auch bei „Mittelalter“ und Ähnlichem ein genaues Jahr festlegen.
- **Im Code (Stand `1ff6ed6`, v0.73):**
  - Die fünf spielbaren Gärten haben schon ein genaues Startjahr im Regionspaket (`jahr`): Süddeutschland 2026, Ligurien 1995, Tōhoku 1985, New York 1973, Island 2030. Im Garten steht das Datum bereits mit Jahreszahl.
  - Nur die Weltkarte zeigt feste Angaben wie „2020er“ (`era` in `85n-weltkarte.js:5-14`), sie gehen nicht mit. In der Gartenliste steht „1. Gartenjahr“ ohne Jahreszahl.
  - Bei den geplanten Regionen fehlt ein genaues Jahr: Levante „Mittelalter“, Kerala „1930er“, Xochimilco „um 1500“, Waikato „um 1700“. Zentralkenia hat schon 2075.
- **Idee:** Die Weltkarte zeigt bei einem angefangenen Garten sein aktuelles Jahr, sonst das Startjahr. In der Liste zum Beispiel „1980 · 1. Gartenjahr · Herbst“.
- **Zeitfenster aus den Dossiers (`docs/regionen/`):** Levante 1000 bis 1250, Waikato 1650 bis 1750.
- **Entschieden (David), letzte Fassung:** Jede Region beginnt immer am Anfang ihres Jahrzehnts. Das ersetzt die kurz davor genannten Einzeljahre 1012, 1662 und 1492.

  | Region | bisher | neuer Start |
  |---|---|---|
  | Süddeutschland | 2026 | 2020 |
  | Ligurien | 1995 | 1990 |
  | Tōhoku | 1985 | 1980 |
  | New York | 1973 | 1970 |
  | Island | 2030 | 2030 |
  | Levante | Mittelalter | 1010 |
  | Waikato | um 1700 | 1660 |
  | Xochimilco | um 1500 | 1490 |
  | Kerala | 1930er | 1930 |
  | Zentralkenia | 2075 | 2070 |

  Levante, Waikato und Xochimilco bleiben damit im Zeitfenster ihrer Dossiers. Für Kerala gibt es noch kein Dossier.
- **Umsetzung (gelesen, nicht ausprobiert):** Das Feld `jahr` in den Regionspaketen ändern. Gerechnet wird überall ab 2026, das Regionsjahr verschiebt nur die Anzeige (`10-datum.js:9`) und bestimmt, was es schon gibt (`12a-zeit.js`). Schon angefangene Gärten springen in der Anzeige um die Differenz zurück, Süddeutschland um sechs Jahre. Mit echtem Kalender gilt weiter das echte Jahr.
- **Entschieden (David) zu den Folgen:**
  - New York beginnt wie die anderen am Anfang des Jahrzehnts, also 1970. Die Begrüßung nennt noch „New York, 1973“ (`15-region-nyc.js:206`) und muss mit, ebenso Dossier und Roadmap.
  - Bokashi, Wurmkompost, Regenspeicher und Plastikstuhl bleiben auch 1970 und 1980 erhalten. Begründung: Technologisch spricht nichts dagegen, es gab sie auch schon früher.
- **Was das für die Zeitregel heißt:** In `12a-zeit.js:39-50` stehen dafür spätere Jahre: Regenspeicher `amamizu` 1985, Bokashi und Wurmkompost 1982, Plastikstuhl 1972. Diese Einträge herabsetzen. Maßstab ist, ob es damals technisch möglich war, nicht, ab wann es das Produkt im Handel gab.
- **Vorschlag:** Die anderen Einträge nach demselben Maßstab durchsehen und das Regelwerk (Regel 5) entsprechend ergänzen. Echte Technikgrenzen wie Solarmodule oder Roboter bleiben.

### 61. New York: Leute auf dem Gehweg laufen rückwärts (Fehler, New York, Handy)
- **Beobachtung (mit Bildschirmfotos):** Die Passanten laufen rückwärts.
- **Erwartet:** Sie schauen in die Richtung, in die sie gehen.
- **Im Code (Stand `1ff6ed6`, v0.73; sehr wahrscheinliche Ursache, nicht nachgestellt):** In `animStrasse` (`67s-strasse.js:73`) steht für die Bildrichtung rechts `rx = -cd.z`. Die Kamera steht bei Ziel plus `camDir` (`70-kamera.js:24`), damit ist rechts im Bild `+cd.z`. Das Vorzeichen ist also verdreht, und alle Passanten werden gespiegelt. Die eigene Figur rechnet mit der echten Kamera (`64-figur.js:613`) und läuft richtig.
- **Idee:** Wie bei den Tieren `faceTo` benutzen (`66-getier.js:300`). In allen vier Blickrichtungen prüfen, auch die Kinder auf dem Skateboard.

### 62. New York: Schubkarre zeigen, wenn Schutt weggebracht wird (Verbesserung, Animation, New York)
- **Wunsch:** Transportiert die Figur eine Karre Schutt, soll man die Karre auch sehen.
- **Im Code (Stand `1ff6ed6`, v0.73):** Beim Schutträumen holt die Figur einen Spaten und kniet am Haufen (`schuttTun` in `85z3-schutt.js:13`, `BIGT` in `64-figur.js:391`). Der Haufen wird sofort kleiner. Eine Karre kommt nur im Text vor („Eine Karre weggeräumt“).
- **Idee:** Karre am Haufen, Figur schaufelt, schiebt die volle Karre zum Tor und kommt mit der leeren zurück.
- **Zu bedenken:** Die Karre braucht Bilder für alle Blickrichtungen. Beim Vorspulen sollte der Weg entfallen.

### 63. New York: Frau auf dem Auto steckt in der Motorhaube (Fehler, Darstellung, New York)
- **Beobachtung (mit Bildschirmfoto):** Die Frau sitzt nicht auf dem Auto, sondern steckt darin. Ihre Beine sind nicht zu sehen.
- **Im Code (Stand `1ff6ed6`, v0.73):** Gewollt ist jemand, der bei warmem Wetter auf der Motorhaube sitzt (`haubeTick` in `67t-blockfest.js:26-31`). Die flache Figur steht dafür mitten in der Haube und ist nach unten versetzt, sodass das Auto die Beine verdeckt.
- **Idee:** Die Figur an die vordere oder seitliche Kante der Haube setzen, sodass die Beine davor herunterhängen. In allen vier Blickrichtungen prüfen.

### 64. Beim Sammeln auf den Fotos aufgefallen: zu viel auf einmal am Anfang von New York (nicht vom Tester genannt, zu bestätigen)
- **Werkzeugkiste abgeschnitten:** Während oben noch die Einführung steht („Neu hier: New York, 3 von 3“), ist unten das Fenster „Werkzeugkiste“ offen. Überschrift und Schließen-Knopf sind unten abgeschnitten, darüber liegt „Tisch am Zaun“ mit „Anhalten“. Ursache nicht untersucht.
- **Zwei Hinweise zugleich:** Bei Schritt 2 von 3 der Einführung erscheint direkt darunter schon „Pipo schlägt vor: Tisch am Zaun“. Das widerspricht Punkt 26 (ein Schritt nach dem anderen). Der Tisch wird erst in Schritt 3 erklärt.

### 65. Knöpfe in Fenstern tun nichts, zum Beispiel „Vorratskorb und Rezepte“ (Fehler, alle Regionen, wichtig)
- **Beobachtung (mit Bildschirmfoto):** Im Fenster „Tisch am Zaun“ passiert beim Tippen auf „Vorratskorb und Rezepte“ nichts.
- **Zweite Meldung (David, mit Bildschirmfoto):** Auch „Nachkochen“ beim Maulbeerkuchen im Vorratskorb (New York) macht nichts. Damit am echten Handy an zwei Stellen aufgetreten.
- **Nachgestellt (Stand `300ee13`, v0.77, simuliertes Handy, eigene Kopie):** Bestätigt. Derselbe Fehler steckt in weiteren Fenstern:

  | Fenster | Knopf ohne Wirkung | Region |
  |---|---|---|
  | Tisch am Zaun | Vorratskorb und Rezepte | New York |
  | Die Mauern am Hang | Vorratskorb und Rezepte | Ligurien |
  | Vorratskorb und Rezepte | Haltbar machen (heißt je Region anders) | alle fünf |
  | Vorratskorb und Rezepte | Nachkochen | New York |
  | Rezept zum Nachkochen | Alle Rezepte | New York |

- **Ursache:** Die Knöpfe tragen nur `data-act` (`85z6-tisch.js:89`, `98`, `99`, `85z8-mauern.js:37`, `85s-haltbar.js:46`). In der Seitenleiste reagiert ein gemeinsamer Klick-Empfänger darauf (`80-panel.js:382`), im Fenster `#dlg` gibt es keinen. Jedes Fenster müsste seine Knöpfe selbst verdrahten, hier wurde das vergessen.
- **Idee:** Einen gemeinsamen Klick-Empfänger auch für `#dlg` einrichten, statt jeden Knopf einzeln zu reparieren. Darauf achten, dass schon verdrahtete Knöpfe nicht doppelt auslösen. Dazu ein Test, der in jedem Fenster alle Knöpfe mit `data-act` antippt.
- **Verwandt:** Punkt 31 (zweiter Test: beim Haltbarmachen passierte nichts). Der Weg über den Vorratskorb könnte dort die Ursache gewesen sein. Punkt 45 (Rezepte zum Nachkochen sind dadurch auf diesem Weg nicht erreichbar).

### 66. Tisch am Zaun: Text beim Bauen doppelt sich (Verbesserung, Text, New York, nicht vom Tester genannt)
- **Auf dem Bildschirmfoto aufgefallen:** „Kostet 10 Bretter und eine helfende Hand. Dafür braucht es eine helfende Hand.“ Zweimal dieselbe Aussage.
- **Im Code:** Preis und Hinderungsgrund werden hintereinandergesetzt (`tischBauK` in `85z6-tisch.js:70`, `tischBauNein` in Zeile 25).
- **Idee:** Nur sagen, was fehlt, zum Beispiel „Dir fehlt noch eine helfende Hand“.

### 67. „Beete & Gartengröße bearbeiten“ öffnet am Handy nichts Sichtbares (Fehler, Bauen, Handy, wichtig)
- **Beobachtung (mit Bildschirmfoto, New York):** Beim Tippen auf den Eintrag in „Bauen & Gestalten“ scheint nichts zu passieren.
- **Nachgestellt (Stand `300ee13`, simuliertes Handy, New York und Süddeutschland):** Der Bearbeiten-Modus geht an, aber das Blatt unten, in dem der Editor steht, bleibt zugeklappt. Man sieht nur den Garten mit etwas steilerer Kamera, ohne jeden Hinweis. Wer den Eintrag noch einmal antippt, schaltet den Modus unbemerkt wieder aus.
- **Ursache:** Der Hammer-Knopf klappt das Blatt zu, bevor das Menü aufgeht (`92a-handy.js:33`). `ACT.gedit` (`84-gartenbau.js:45`) klappt es danach nicht wieder auf.
- **Umweg bis zur Korrektur:** Nach dem Antippen unten auf das erste oder zweite Zeichen tippen (Aufgaben oder Pflanze). Dann erscheint der Editor (im simulierten Handy geprüft).
- **Idee:** Beim Einschalten am Handy das Blatt halb öffnen (`setSheet(SH_HALF)`). Der Eintrag soll den Modus immer einschalten, nie umschalten. Beendet wird er über einen eigenen Knopf „Fertig“.
- **Zu prüfen:** Der Knopf „Beete und Größe ändern“ im Fenster „Dein Garten“ ruft dieselbe Funktion auf (`85n-weltkarte.js:232`) und dürfte denselben Fehler haben. Der Test sollte prüfen, dass der Editor am Handy wirklich zu sehen ist, nicht nur, dass der Modus an ist.
- **Verwandt:** Punkt 65 ist ein anderer Fehler mit gleichem Eindruck (Knopf ohne Wirkung).

### 68. Beim Durchschalten der Modi erklären sich nur zwei von vier (Fehler, Bedienung, alle Regionen, Handy)
- **Beobachtung (mit vier Bildschirmfotos):** Beim Durchschalten zeigen nur „Zuschauen“ und „Mithilfe“ eine Erklärung. „Gärtnern“ und „Planen“ zeigen nichts.
- **Erwartet:** Alle vier Modi verhalten sich gleich.
- **Im Code (Stand `300ee13`, gelesen):** Die Meldung für „Mithilfe“ steht in `stufeSetz` (`76-modus.js:17`), die für „Zuschauen“ in `watchSet` (`91-leben.js:151`). Für die beiden anderen gibt es keine. Der Knopf selbst zeigt am Handy nur ein Zeichen, der Name steht nur in der Beschreibung für Vorleseprogramme. Bei „Gärtnern“ und „Planen“ erfährt man also nicht einmal, wie der Modus heißt.
- **Idee:** Alle vier Texte an einer Stelle sammeln und gleich kurz halten, passend zum Wunsch nach weniger Text (Punkt 24):
  - Zuschauen: „Pipo macht alles allein.“
  - Mithilfe: „Pipo pflegt, du säst und erntest.“
  - Gärtnern: „Du machst alles selbst.“
  - Planen: „Beete planen und Werte ansehen.“
- **Zusätzliche Idee:** Den Namen schon beim Antippen zeigen, noch bevor umgeschaltet wird. So sieht man beim Durchschalten, wo man gerade ist.
- **Zu bedenken:** Beim schnellen Weiterschalten muss die neue Meldung die alte sofort ersetzen.
- **Verwandt:** Punkt 13 (Modus-Umschalter als ein Knopf), Punkt 24 (weniger Text).

### 69. Planen: „Vorschau · 96 Tage voraus“, obwohl man an diesem Tag spielt (vermutlich Fehler, Planen, nicht vom Tester genannt, zu bestätigen)
- **Auf dem Bildschirmfoto aufgefallen:** In „Gärtnern“ ist es der 25. August 1973. Nach dem Wechsel zu „Planen“ steht am selben Tag „Vorschau · 96 Tage voraus“.
- **Im Code (Stand `300ee13`, gelesen):** Das Schild vergleicht mit einem festen Tag (`80-panel.js:55`). Ohne echten Kalender ist das immer der 21. Mai, der Starttag (`TODAY = 141` in `10-datum.js:3`). 21. Mai plus 96 Tage ergibt genau den 25. August. Wer normal weiterspielt, gilt also immer als „voraus“.
- **Idee:** Ohne echten Kalender mit dem Tag vergleichen, bis zu dem wirklich gespielt wurde, oder das Schild dort weglassen.

### 70. New York: Musik zu leise (Verbesserung, Klang, New York, Handy; geht in Punkt 71 auf)
- **Beobachtung:** In New York ist keine Musik zu hören.
- **Nachgestellt (Stand `300ee13`, simuliertes Handy):** Die Musik läuft, sobald man sie im Menü einschaltet, ohne Fehlermeldung. Zwei mögliche Gründe, warum man trotzdem nichts hört:
  - **Sie ist von Anfang an aus.** Musik und Geräusche sind in jedem neuen Spiel ausgeschaltet. Die Einstellung gilt für alle Gärten zusammen.
  - **Sie ist in New York deutlich leiser als anderswo.** Gemessen bei gleicher Einstellung (Lautstärke 0,6), je rund 20 bis 25 Sekunden zufällig erzeugte Musik:

    | Region | Lautstärke | nur Töne über 400 Hz |
    |---|---|---|
    | New York | −39,4 / −39,5 dB | −44,3 / −42,5 dB |
    | Ligurien | −33,8 / −34,4 dB | −35,4 / −40,3 dB |
    | Süddeutschland | −33,7 / −33,4 dB | −37,3 / −38,7 dB |
    | Tōhoku (nur einmal gemessen) | −35,3 dB | −39,7 dB |

    New York liegt also rund 5 bis 6 dB unter Ligurien und Süddeutschland. Die zweite Spalte steht grob für das, was kleine Handylautsprecher wiedergeben. Island ist nicht gemessen.
- **Im Code:** Die eigene Stimme `rhodes` (`00-neu-nyc.js:111`) spielt kurze, abklingende Töne, der Bass ist auf unter 700 Hz gefiltert. Die anderen Regionen haben lang gehaltene Flächen.
- **Idee:** Die Stimme `rhodes` lauter machen, bis sie ähnlich laut ist wie die anderen, und am Handylautsprecher anhören. Dazu eine Prüfung, dass alle Regionen ähnlich laut sind.
- **Zu bedenken:** Musik von allein starten geht im Browser erst nach dem ersten Tippen. Ob sie von Anfang an eingeschaltet sein soll, ist eine eigene Entscheidung.
- **Rückmeldung (David):** Die Musik ist inzwischen zu hören, sie läuft also. Ob sie vorher ausgeschaltet oder nur zu leise war, ist nicht geklärt. Der gemessene Unterschied in der Lautstärke bleibt.

### 71. Eigener Auftrag: Musik überarbeiten (großes Thema, Klang, alle Regionen)
- **Wunsch (David):** Die Musik soll als eigener Auftrag eingeplant und überarbeitet werden. Was genau anders klingen soll, ist noch nicht festgelegt.
- **Stand heute (`300ee13`, gelesen):** Es gibt keine Musikdateien. Alles wird im Browser zufällig erzeugt (`92-klang.js`): Akkorde, Bass, Melodie und gelegentlich eine Glocke. Jede Region hat eigene Tonleiter, Akkordfolgen, Tempo und Klangfarbe (`music` im Regionspaket). Jahreszeit, Wetter und Abend verändern Tempo, Dichte und Klang.
- **Vorschlag für den Umfang (von mir, nicht entschieden):**
  1. Alle Regionen gleich laut machen und am Handylautsprecher prüfen (Punkt 70).
  2. Jede Region nach Ort und Zeit durchhören: Passt der Klang, und erkennt man die Region daran?
  3. Mehr Abwechslung: erkennbare kleine Melodien statt nur zufälliger Töne, ohne dass es auf Dauer nervt.
  4. Klären, ob die Musik beim ersten Spielstart angeboten wird. Heute ist sie aus und liegt im Menü.
- **Abnahme:** Hörproben je Region, bevor etwas übernommen wird. Laut Dossier New York wurde die Musik dort beim Bauen nie angehört („nur mit Ohren zu beurteilen“).
- **Zu entscheiden:**
  - Was stört heute am meisten: Klang, Melodie, Eintönigkeit oder Lautstärke?
  - Weiter im Browser erzeugen oder fertige Aufnahmen verwenden? Aufnahmen klingen echter, vergrößern aber das Spiel und brauchen geklärte Rechte.

### 72. Haustiere als eigener Bereich, ohne Figur-Vorschau (Verbesserung, Editor, Handy, alle Regionen)
- **Beobachtung (mit Bildschirmfoto, Island):** Im Reiter „Haustiere“ von „Figur anpassen“ steht oben weiter die große Vorschau der eigenen Figur. Das ergibt dort wenig Sinn.
- **Wunsch:** Haustiere könnten ein abgekoppelter, eigener Punkt sein.
- **Im Code (Stand `300ee13`, v0.77, gelesen):** Haustiere sind der letzte Reiter im Figuren-Editor (`83-cozy.js:443`, `490`), die Figur-Vorschau darüber gilt für alle Reiter. Hund, Katze und Schildkröte haben schon eine eigene kleine Vorschau in ihrem Kasten (`67-haustiere.js:86-103`). Der Roboter hat dort keine: Man stellt seine Farbe ein, ohne ihn zu sehen.
- **Idee:** Eigener Eintrag „Tiere und Roboter“ im Menü neben „Figur anpassen“. Oben die Vorschau des gerade gewählten Tiers oder Roboters, darunter seine Einstellungen. Bei mehreren schaltet man oben zwischen ihnen um. Tippt man ein Tier im Garten an, führt ein Knopf direkt dorthin.
- **Zu bedenken:** Texte, die auf „bei den Haustieren“ im Figuren-Editor verweisen, müssen mit (zum Beispiel `85z2-roboter.js:19`).
- **Verwandt:** Punkt 54 (Figur anpassen, weniger Knöpfe), Punkt 14 (Vorschau bleibt beim Scrollen sichtbar).

### 73. Zwei oder drei verschiedene Roboter zur Auswahl (Verbesserung, Roboter)
- **Wunsch:** So wie es bei Hunden, Katzen und Schildkröten Varianten gibt, soll es zwei oder drei verschiedene Roboter geben.
- **Im Code (Stand `300ee13`, v0.77, gelesen):**
  - Es gibt zwei Roboter mit verschiedenen Aufgaben, je Region aber nur einen: den Mähroboter in Süddeutschland und den „Helfer auf Rollen“ in Island (`28r-roboter.js:4-18`).
  - Einstellbar sind Name, sechs Farben und beim Helfer eine Eigenart. Die Form ist immer dieselbe (`roboModell` in `67r-roboter.js`).
  - Zum Vergleich: Beim Hund wählt man Fell, Ohren und Schwanz, bei der Katze das Fell, bei der Schildkröte den Panzer.
  - Ligurien, Tōhoku und New York haben wegen ihrer Zeit keine Roboter. Das bleibt so.
- **Entschieden (David):**
  - Die Roboter unterscheiden sich nur im Aussehen. Jeder kann alles, was die anderen auch können.
  - Man hat immer nur einen, nicht alle zugleich. Das ist heute schon so (`GARD.robo` ist ein einzelner Roboter).
  - Alle Formen vereinfacht und passend zum Stil des Spiels, die Fotos sind nur Orientierung.
- **Formen nach den Vorlagen (drei Fotos von David, hier beschrieben, weil Bilder nicht ins Repo sollen):**
  1. **Roboterhund** (ausdrücklich gewünscht, „wie so ein Big Dog“; Vorlage Unitree B1): flacher schwarzer Rumpf, vier geknickte Beine, vorn auf dem Rücken ein heller Greifarm mit Zange.
  2. **Geländewagen mit Armen** (Vorlage Essex agricultural robot): kastenförmiger Wagen in Schwarz und Gelb, vier dicke Stollenräder, zwei Greifarme mit hellblauen Gelenken, runder Sensor auf einem Mast.
  3. **Drohne** (Vorlage Agrardrohnen): vier bis sechs Propeller an Auslegern, heller Tank in der Mitte, zwei Kufen. Sie kann von oben gießen.
  - Dazu der heutige Helfer mit Bildschirmgesicht. Die rollende Kugel (Idee von mir) gefiel auch, hat aber kein Foto.
- **Zu bedenken:**
  - **Korb:** Beim Hund auf dem Rücken, beim Wagen auf der Ladefläche, bei der Drohne darunter hängend.
  - **Katze:** Sie fährt heute auf dem Helfer mit. Auf Hund und Wagen geht das, auf der Drohne nicht.
  - **Drohne:** Der Garten in Island ist ein Glashaus. Sie muss niedrig fliegen und darf Pflanzen und Dach nicht berühren. Sie braucht einen eigenen, leisen Klang.
  - **Farben:** Die sechs wählbaren Farben sollen für jede Form gelten, also keine Firmennamen und keine festen Farben übernehmen.
  - **Greifarme:** Sie wecken die Erwartung, dass der Roboter erntet oder jätet. Das kann der Helfer heute nicht, er trägt den Korb, meldet durstige und reife Beete und gießt ein Beet am Tag.
- **Idee:** Die Form in den Einstellungen jederzeit wechseln, ohne neu zu bauen. Mit der Auswahl in Punkt 72 (Bild des Roboters oben) umsetzen.
- **Noch offen:** Gilt die Auswahl nur für den Helfer in Island oder soll auch der Mähroboter in Süddeutschland Varianten bekommen?
