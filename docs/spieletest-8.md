# Spieletest 8: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-7.md` (Punkte 95 bis 128).

- **Codestand zu Beginn:** `024572d` (v0.90)

## Überblick

**Sofort beheben:**
1. **131** Südisland startet nicht mehr, und damit das ganze Spiel (nachgestellt, Ursache gefunden). Der Garten bleibt gespeichert
2. **132** Wasserbehälter umsetzen friert das Spiel 9 bis 20 Sekunden ein (nachgemessen, Ursache gefunden)

**Danach:** 129 (Restzeit an der Baustelle) zusammen mit 130 (Grundstück nebenan, dort auch ein falscher Text) und 110 und 116 aus der siebten Sammlung

**Größer:** 133 (Dinge einfach anklicken und verschieben)

## Alle Punkte

### 129. An der Baustelle sehen, wie lange sie noch braucht (Verbesserung, Bauen, alle Regionen)
- **Wunsch:** Bei Baustellen angezeigt bekommen, wie lange sie noch brauchen.
- **Im Code (gelesen, `024572d`, v0.90):**
  - Das Spiel rechnet den Fertigtag schon aus, Wetterpausen eingerechnet (`buildAt`, `buildEta`, `28-schuppen.js`).
  - Zu lesen ist er in vielen Fällen einmal kurz beim Start („Fertig etwa am …“) und danach unter „Bauen“ beim Eintrag „Baustelle ansehen“, mit Schritt, Wartegrund und Datum (`buildLine`, `85i-bauen.js`, `85k-mehr.js:33`). Dieser Eintrag erscheint nur in Gärten mit Hütte (`GIBT.huette`).
  - Direkt an der Baustelle im Garten habe ich keine Restzeit gefunden.
- **Idee:**
  - Kleines Schild an der Baustelle: „noch 4 Tage“ mit einem Fortschrittsring. Restzeit statt Datum, weil das schneller zu verstehen ist.
  - Antippen zeigt mehr: Schritt 2 von 4, was gerade gemacht wird, voraussichtlicher Tag.
  - Ruht die Arbeit, steht der Grund da: „Pause wegen Regen, noch etwa 5 Tage“.
  - Dieselbe Zeile unten bei den Aufgaben, die gut ankommen (Punkt 105). Von dort führt ein Tipp zur Baustelle.
- **Zu bedenken:** Eine Form für alle Baustellen (Schuppen, Gehege, Permakultur-Beet, Tisch, Wandbild). Wird es dieses Jahr nicht mehr fertig, das sagen.
- **Verwandt:** Punkt 110 (Bauen gesperrt, weil schon eine Baustelle läuft). Am besten zusammen umsetzen.

### 130. Grundstück nebenan: nicht zu sehen, wann man es bepflanzen kann und worauf man wartet (Verbesserung mit einem Fehler im Text, Bauen und Freischalten, alle Regionen)
- **Beobachtung und Frage:** Wann kann man das Grundstück daneben bepflanzen? Wenn man noch auf etwas warten muss: Wo sieht man das und wie lange dauert es?
- **Antwort aus dem Code (gelesen und nachgerechnet, `024572d`, v0.90):**
  - **Freischalten:** ab der Gärtner-Stufe „Selbstversorger“ (15 geschaffte Ziele, über alle Gärten gezählt), spätestens im dritten Gartenjahr. Mit „Alles gleich freischalten“ sofort (`12d-stufen.js`).
  - **Danach vier Abschnitte**, jeder einzeln zu starten: in Süddeutschland zusammen 12, in New York 14 Arbeitstage, bei Frost länger. Beispiel mit Beginn am 21. Mai und ohne Pause: Süddeutschland fertig am 2. Juni, New York am 4. Juni. Dann gehört das Land zum Garten, und man kann dort Beete anlegen.
  - **Zu sehen** ist nur der laufende Abschnitt mit Datum, unter „Bauen“, „Grundstück erweitern“. Wann alles fertig ist, steht nirgends. Solange das Land noch gesperrt ist, fehlt der Eintrag unter „Bauen“ ganz (`85k-mehr.js:16`).
  - **Fehler im Text:** Für das gesperrte Land steht im Fenster „Nach der ersten Saison geht es los, ab dem zweiten Gartenjahr“ (`85p-land.js`). Das stimmt seit den Gärtner-Stufen nicht mehr: Im zweiten Gartenjahr ist es ohne 15 Ziele weiter gesperrt (nachgerechnet).
- **Idee:**
  - Das Grundstück nebenan antippen können, auch wenn es noch gesperrt ist. Dort steht: „Frei ab Stufe Selbstversorger: noch 4 Ziele, spätestens im nächsten Gartenjahr.“
  - Beim Arbeiten der ganze Weg auf einen Blick: „Schritt 2 von 4, bepflanzen kannst du etwa ab 2. Juni.“
  - Allgemein: Wo man auf etwas wartet, steht immer worauf und wie lange noch. Das gilt für gesperrte Einträge, Baustellen, Samen außerhalb der Zeit und reifende Pflanzen.
- **Offen:** Welcher Garten, und ob die Arbeit dort schon angefangen hatte.
- **Verwandt:** Punkt 116 (nach dem ersten Schritt unklar, wie es weitergeht), 129 (Restzeit an der Baustelle), 110, 117.

### 131. Südisland startet nicht mehr: „Cannot access 'hasAct' before initialization“ (Fehler, sehr dringend, Südisland)
- **Beobachtung (mit Foto, MacBook):** Das Spiel stürzte beim Verschieben ab, zweimal. Danach bleibt der Bildschirm leer mit „Fehler beim Laden. ReferenceError: Cannot access 'hasAct' before initialization. (11105:76)“.
- **Nachgestellt (`024572d`, v0.90):** Gleiche Fehlermeldung, gleiche Zeile. Es braucht zweierlei: ein Beet mit der Bauform Rinne (Hydroponik) im Glashaus und einen Tag mit Stromausfall im laufenden Gartenjahr. Ab dann lässt sich das Spiel nicht mehr öffnen, auch nicht die anderen Gärten, weil es immer mit dem zuletzt gespielten Garten beginnt.
- **Ursache im Code:** `thRinneTag` (`29t-treibhaus.js:122`) fragt bei Stromausfall `hasAct(...)`. Beim Start wird das Jahr schon gerechnet, bevor `hasAct` in einer späteren Datei angelegt ist. An Tagen ohne Stromausfall wird die Stelle übersprungen, deshalb fiel es bisher nicht auf.
- **„Cache leeren & neu laden“ hilft nicht**, es kommt derselbe Fehler. Gelöscht wird dabei nichts: Der Garten bleibt gespeichert (nachgestellt).
- **Behelf bis zur Reparatur (nachgestellt):** Im Profil den Garten auf Süddeutschland umstellen, dann startet das Spiel wieder. Südisland bleibt gespeichert.
- **Idee:**
  - `hasAct` vor der ersten Rechnung verfügbar machen, zum Beispiel in `29t-treibhaus.js` direkt `actsOf` nehmen, wie es die Hilfen daneben tun.
  - Test in `tests/rechnen.js`: Südisland mit Rinne und Stromausfall speichern und neu laden (`neuLaden`). Am besten für jeden Garten mit allen Bauformen über ein ganzes Jahr.
  - **Sicherheitsnetz:** Lässt sich ein Garten nicht laden, bietet das Fehlerfenster „Anderen Garten öffnen“ und „Garten sichern“ an, statt nur den Cache zu leeren.
- **Unklar:** Ob das Verschieben selbst den Absturz ausgelöst hat oder das Neuladen danach, siehe Punkt 132.

### 132. Wasserbehälter umsetzen: Spiel friert ein (Fehler, dringend, Bauen)
- **Beobachtung:** Beim Verschieben der „Wasserkanister“ ist das Spiel zweimal abgestürzt. Vermutung aus dem Test: weil der Garten gerade erweitert wurde.
- **Nachgemessen (`024572d`, v0.90, Computer ohne Bildschirm, nur die Rechenzeit beim Tippen auf „Umsetzen“):**

  | Garten und Behälter | Zeit, in der nichts geht |
  |---|---|
  | Ligurien, Betonring | 11 Sekunden |
  | Ligurien nach dem Erweitern, Betonring | 20 Sekunden |
  | Südisland, Ölfässer | 9 Sekunden |
  | Süddeutschland nach dem Erweitern, Ölfässer | 9 Sekunden |
  | New York, Ölfässer, auch nach dem Erweitern | unter 1 Sekunde |

  Die Vermutung stimmt also: Ein größerer Garten macht es schlimmer. Für den Spieler sieht das wie ein Absturz aus.
- **Ursache im Code:** `tankSpotAt` (`85o-auswahl.js:36-42`) wird für jeden möglichen Platz aufgerufen und nimmt dabei kurz den alten Behälter weg. Passt der nicht zum Standard des Gartens, wird die Laufkarte jedes Mal zweimal neu gebaut (`buildGrid`), also tausende Male. In New York sind die Ölfässer der Standard, deshalb geht es dort schnell.
- **Idee:** Die Karte ohne den alten Behälter einmal am Anfang bauen, dann alle Plätze damit prüfen. Test: Platzwahl für jeden Behälter in jedem Garten unter einer Sekunde, auch nach dem Erweitern.
- **Offen:** Welcher Behälter es genau war. Das Foto zeigt Südisland. Dort steht anfangs der IBC-Container, und der hat laut Code gar keinen Knopf „Umsetzen“, nur Ölfässer und Betonring haben einen.

### 133. Dinge einfach durch Anklicken und Ziehen verschieben (Verbesserung, Bauen, alle Regionen)
- **Wunsch:** Eine einfache Möglichkeit, Dinge zu verschieben: anklicken und schieben. „Nicht alles lässt sich verschieben.“
- **Im Code (gelesen, v0.90):** Direktes Ziehen im Bild gibt es nur unter „Garten bearbeiten“ und nur für Beete, Bäume, Schuppen und Kompost (`84-gartenbau.js:7`). Sonst führt der Weg über Antippen und „Umsetzen“ oder „Versetzen“ im Menü. Bei Regentonne, Holzfass, Zisterne, IBC-Container und Wandtank fehlt der Knopf ohne Erklärung, weil sie am Schuppen stehen.
- **Idee:**
  - Überall gleich: antippen, dann „Verschieben“, dann ziehen und loslassen. Am Computer auch gedrückt halten und gleich ziehen.
  - Beim Ziehen zeigt Grün, wo es passt.
  - Was fest steht, sagt das: „Die Tonne hängt am Schuppen. Verschiebst du den Schuppen, kommt sie mit.“
- **Verwandt:** Punkt 113 (Beet verschieben nicht zu finden), Punkt 124.
