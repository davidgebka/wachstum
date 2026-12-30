# Spieletest 14: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-13.md` (Punkte 156 bis 202).

- **Codestand:** `fe8621d` zu Beginn, `fe8621d` am Ende
- **Art der Punkte:** Aufträge, keine Funde aus dem Spiel. Die Audits und die Erhebung sind noch nicht gemacht. Ideen „von mir“ sind Vorschläge, keine Vorgaben von David.

## Überblick

Vorgeschlagene Reihenfolge:

1. **Schnell gemacht:** 206 (Startseite mit Beschreibung und Rechtlichem, Textentwurf liegt bei, David liest gegen)
2. **Erst erheben, dann entscheiden:** 205 (Umfang und Komplexität aller Regionen in Zahlen)
3. **Audits am Code:** 203 (Striche), am besten zusammen mit 195 (Farbpalette, `docs/spieletest-13.md`), danach 204 (Doppeltes in CSS und Code)

Bei 203, 204 und 205 kommt zuerst eine Liste für David, dann erst der Umbau.

## Alle Punkte

### 203. Audit: Wo werden überall Striche (Strokes) benutzt? (Auftrag, Bild, alle Regionen)
- **Beobachtung (David):** Ab und zu fällt noch ein Strich auf. Gedacht ist der Papierschnitt-Stil aber rein flächig.
- **Wunsch (David):** Wer die Sammlung bekommt, schaut im ganzen Code nach, wo überall Strokes verwendet werden. **Noch offen, hier wurde nichts geprüft.**
- **Idee (von mir), Umfang:**
  - Alle Arten von Strichen suchen: `stroke`, `strokeStyle`, `strokeRect`, `strokeText` und `lineWidth` auf der Zeichenfläche, `stroke` in SVG-Symbolen, `border`, `outline` und `text-stroke` im CSS, Linien in der 3D-Szene.
  - Je Fundstelle notieren: was es im Bild ist und ob es weg kann, zur Fläche wird oder bleibt.
  - Ersatz im Papierschnitt: ausgeschnittene Form, zweite Papierlage darunter oder Schattenkante statt Umriss.
  - Strichsymbole der Oberfläche gesondert auflisten und David zeigen, bevor sie alle umgebaut werden.
  - Danach ein Test mit kurzer Ausnahmeliste, damit keine neuen Striche dazukommen.
- **Zu bedenken:** Manche Striche sind nur Technik und sehen aus wie Flächen, etwa dicke runde Linien für Arme oder Stängel. Der sichtbare Fokusrahmen für die Bedienung mit der Tastatur muss erkennbar bleiben.
- **Verwandt:** Punkt 195 (Audit der Farbpalette), lässt sich gut zusammen machen.

### 204. Audit: Doppeltes im CSS und im ganzen Code finden und aufräumen (Auftrag, Code)
- **Beobachtung (David):** Mehrmals wurden im CSS Sachen überschrieben oder doppelt und dreifach definiert.
- **Wunsch (David):** Ein Audit auf solche Redundanzen, im CSS und im Code als Ganzes. Was wird doppelt verwendet, was doppelt definiert? Wie kann man den Code aufräumen? **Noch offen, hier wurde nichts geprüft.**
- **Idee (von mir), Umfang:**
  - **CSS:** gleiche Selektoren an mehreren Stellen, Eigenschaften, die später überschrieben werden, `!important`, ungenutzte Klassen, feste Werte statt der gemeinsamen Größen und Farben, Stile, die direkt im Code stehen.
  - **Code:** gleiche oder fast gleiche Funktionen, Tabellen mit denselben Angaben an zwei Orten, Funktionen und Einträge, die später überschrieben werden, ungenutzter Code, dieselbe feste Zahl an vielen Stellen. Beispiel aus Punkt 194: Die Grenze von sechs Obstbäumen steht an mindestens vier Stellen einzeln.
  - **Ergebnis:** zuerst eine Liste mit Fundstellen, Risiko und Vorschlag, sortiert nach Nutzen. Dann in kleinen Schritten aufräumen, jeder für sich prüfbar.
  - **Dauerhaft:** Ein Test meldet doppelte Selektoren und doppelte Definitionen.
- **Zu bedenken:** Aufräumen darf am Spiel nichts ändern. Bilder vorher und nachher vergleichen, und die Rechenwerte für Süddeutschland (`tests/vergleich-sued.json`) müssen gleich bleiben. Nicht jede Dopplung ist schlecht: Regionale Pakete dürfen gemeinsame Werte absichtlich überschreiben.
- **Verwandt:** Punkte 195 und 203.

### 205. Erhebung: Wie umfangreich und komplex ist jede Region? (Auftrag, Inhalt, alle Regionen)
- **Wunsch (David):** Ein Querschnitt über alle Regionen, mit echten Zahlen und auf Fakten gestützt. Zum Beispiel: Region 1 hat 10 Tiere und 5 Pflanzen, Region 2 hat 5 Tiere und 2 Pflanzen. Danach werden die Regionen miteinander verglichen.
- **Kategorien (David):** allumfassend. Genannt sind Pflanzen, Tiere, alles, was man anbaut, Objekte, Assets, Aufgaben und Quests, Nachbarn und wer die komplexere Musik hat.
- **Status:** **Noch offen, hier wurde nichts gezählt.**
- **Idee (von mir), weitere Kategorien:**
  - **Garten:** Kulturen, Sorten, Obstbäume, Hecken, Beetformen, Fläche, Ausbaustufen, Gebäude, Wasser und Technik.
  - **Leben:** Nutztiere, Haustiere, wilde Tiere, Vögel, Insekten, Schädlinge und Krankheiten.
  - **Inhalt:** Aufgaben, Kapitel, Ziele, Ereignisse, Feste, Rezepte, Nachbarn und ihre Geschenke, Sprüche, Lexikontexte.
  - **Bild:** Deko, Möbel, Hüte und Kleidung, eigene Zeichnungen, Farben in der Palette, Umgebung am Rand, Bewegungen.
  - **Ton:** Musikstücke, Länge, Zahl der Stimmen und Instrumente, Abwechslung bis zur Wiederholung, Geräusche je Jahreszeit und Tageszeit.
  - **Spielregeln:** Besonderheiten, die es nur dort gibt, zum Beispiel Kanal, Terrassen oder Gewächshaus.
- **Idee (von mir), so auswerten:**
  - Je Kategorie drei Zahlen: gesamt, davon nur in dieser Region, davon gemeinsam mit anderen. Sonst wirken Regionen reich, die nur Gemeinsames zeigen.
  - Zählen, was man im Spiel wirklich erreicht, nicht nur, was im Code steht.
  - Ergebnis als große Tabelle (Kategorien mal Regionen), dazu eine Übersicht mit den größten Lücken je Region.
  - Die Zahlen kommen aus einem Skript, damit man sie später neu erheben kann. Als Grundlage gibt es `tools/region-db.js --matrix`, `tools/region-stand.js` und `tools/kern.js`.
- **Zu bedenken:** Mehr ist nicht immer besser. Eine Lücke ist erst einmal nur eine Beobachtung, was davon gefüllt wird, entscheidet David. „Komplexität“ bei der Musik vorher festlegen, damit der Vergleich fair ist.
- **Verwandt:** Punkte 187 (Obstsorten), 198 (Deko je Region), 202 (Fortschritt).

### 206. Startseite `davidgebka.github.io/wachstum` mit Beschreibung und Rechtlichem (Auftrag, Website und Text)
- **Beobachtung (David):** Dort steht nur noch ein Link zum Spielen. Früher standen da mehr Informationen.
- **Wunsch (David):**
  - Oben groß der Knopf zum Spielen.
  - Darunter: was das Projekt ist und eine kurze Beschreibung, wie es entstanden ist. Ganz trocken, in Davids Sprache.
  - Ein rechtlicher Hinweis mit dem nötigen Minimum: privat, erhebt keine Daten und so weiter.
- **Heute im Code (gelesen, `fe8621d`):** `index.html` im Hauptordner enthält nur „Wachstum spielen“ und leitet sofort auf `prototype/` weiter. Eine neue Seite sieht man also nur, wenn die Weiterleitung wegfällt.
- **Rechtliches, kurz recherchiert (30.12., keine Rechtsberatung):**
  - **Impressum:** Rein private Seiten sind ausgenommen. Das wird aber eng ausgelegt, und eine Seite für alle fällt nach Ansicht mehrerer Quellen eher nicht darunter. Sie raten im Zweifel zum einfachen Impressum nach § 18 Abs. 1 MStV: Name und Anschrift. Das weitergehende Impressum nach § 5 DDG gilt für geschäftsmäßige Angebote.
  - **Datenschutz:** GitHub speichert die IP-Adresse der Besucher. Deshalb ist ein kurzer Datenschutzhinweis ratsam, und der Satz „erhebt keine Daten“ wäre so nicht ganz richtig. Richtig ist: „Ich sammle keine Daten. GitHub speichert beim Aufruf die IP-Adresse.“
  - **Schon vorhanden:** Im Spiel gibt es „Datenschutz & Quellen“ (`ACT.recht`, `85k-mehr.js:101`). Diesen Text übernehmen, nicht doppelt pflegen (Punkt 204).
  - **Lizenz:** Im Hauptordner liegt keine Lizenzdatei. Ohne sie dürfen andere den Code nur ansehen. Falls gewollt, das in einem Satz sagen.
  - Quellen: https://lfk.de/impressumspflicht, https://www.nlm.de/fileadmin/dateien/pdf/leitfaden_impressumspflicht_2024.pdf, https://datenschutz-generator.de/ratgeber-impressum/, https://www.ihk-muenchen.de/ratgeber/recht/datenschutz/eu-datenschutz-grundverordnung/datenschutzerklaerung/
- **Entschieden (David):** Keine Anschrift auf der Seite. Anlass des Projekts: Spaß und eine eigene gärtnerische Praxis. Damit steht dort kein vollständiges Impressum. Das Restrisiko (siehe oben) ist David genannt. Als Kontakt dient GitHub, wie schon im Spiel.
- **Beginn (auf GitHub nachgesehen):** Repo angelegt am 12.12.2026, erster Commit am selben Tag, `d2bb0f9` „Recherche- und Konzeptdokument anlegen“. Was David davor außerhalb von GitHub gemacht hat, ist dort nicht zu sehen.
- **Textentwurf (von mir, David liest gegen):**

  > **Wachstum**
  > Ein Gartenspiel, das nachrechnet.
  >
  > **[Spielen]** Läuft im Browser, kostet nichts, geht auch offline.
  >
  > **Was ist das?** Man sät, gießt, erntet und schaut zu, wie es wächst oder nicht. Dahinter rechnet ein Modell mit Wetter, Boden und Wasser. Es gibt sechs Gärten, von Süddeutschland bis Xochimilco. Echte Beete lassen sich damit auch planen.
  >
  > **Wie ist es entstanden?** Aus Spaß und aus der eigenen Praxis im Garten. Angefangen hat es am 12. Dezember 2026 mit einem Recherchedokument, das Spiel kam danach. Programmiert wird mit KI, getestet von Leuten, die gern spielen. Was dabei auffällt, wird gesammelt und nach und nach behoben.
  >
  > **Wie genau ist das?** So genau, wie es für ein Spiel sinnvoll ist. Die Quellen stehen offen da. Für die eigene Ernte wird keine Haftung übernommen.
  >
  > **Rechtliches** Privates Projekt. Keine Werbung, keine Konten, keine Cookies, keine Auswertung. Spielstände bleiben im Browser. Die Seite liegt bei GitHub, dort wird beim Aufruf die IP-Adresse gespeichert. Wer im Spiel echtes Wetter lädt, fragt bei Open-Meteo an. Fragen gern über GitHub.

- **Dazu (von mir):** Zwei, drei Bilder aus verschiedenen Gärten, Aussehen wie das Spiel. Gut lesbar am Handy. Die Zahl der Gärten beim Erscheinen prüfen.
