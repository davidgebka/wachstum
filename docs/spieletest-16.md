# Spieletest 16: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Die Punkte 207 (Bilder im Gartenbuch) und 208 (Baufenster bleibt offen) hat David selbst übertragen, sie stehen deshalb nicht hier. Letzte abgelegte Sammlung: `docs/spieletest-14.md` (Punkte 203 bis 206).

- **Codestand:** `01f117e` (v0.150) zu Beginn, `01f117e` am Ende
- **Geprüft wurde wenig:** Fast alles ist nur mitgeschrieben. Bei 214 und 221 wurde kurz im Code gelesen, nachgestellt wurde nichts. Ideen „von mir“ sind Vorschläge, keine Vorgaben von David.

## Überblick

Vorgeschlagene Reihenfolge:

1. **Zuerst:** 214 (Absturz im Gartenbuch, Stelle ist gefunden), 215 (Beet-Fokus durch Klick nach draußen verlassen, zum zweiten Mal gemeldet), 220 (abgesteckte Vorhaben beginnen nicht, zum zweiten Mal gemeldet)
2. **Fehler:** 226 (Ziegenstall drehen, Tür in der Wand), 217 (Suche vollständig machen), 212 (Einträge ohne Beschreibung), 223 (heller Kasten um den Haken-Knopf), 225 (rosa Suchfeld), 209 (Rasenfarbe der Umgebung)
3. **Verständlicher und bequemer:** 221 („Kochen“ nach dem Ernten), 219 (Vorschlag für leere Beete), 216 (Kontextmenü), 210 (Darstellung mit Vorschau), 222 (Beetnamen), 218 (Teepause auf der Bank), 211 (Ladebild)
4. **Größere Aufträge:** 224 (Umgebung mit vorhandenen Assets), 213 (alle Enzyklopädie-Einträge prüfen)

## Alle Punkte

### 209. Rasen der Umgebung in derselben Grundfarbe wie die Wiese (Fehler, Farben, alle Regionen)
- **Beobachtung (David):** Das Rechteck der eigenen Wiese sticht aus dem Rasen ringsum heraus.
- **Wunsch (David):** Der Umgebungsrasen hat dieselbe Grundfarbe wie die Wiese, im Abstraktmodus und auch sonst. Aus der Palette, und zwar mit **derselben Farbreferenz**, nicht nur mit einem ähnlichen Ton.
- **Idee (von mir, nicht im Code geprüft):**
  - Beide lesen denselben Eintrag aus dem Farbtopf. Ändert sich die Wiese, durch Palette, Jahreszeit, Trockenheit oder Schnee, ändert sich die Umgebung mit.
  - Auch Licht, Schatten und Oberfläche gleich behandeln, sonst wirkt dieselbe Farbe trotzdem verschieden.
  - Wo die Grundstücksgrenze zu sehen sein soll, zeigt sie ein Zaun, eine Hecke oder höheres Gras, nicht ein anderer Grünton.
  - Test: In jeder Region und jedem Darstellungsmodus ist die Farbreferenz gleich.
- **Zu bedenken:** Wo ringsum kein Rasen liegt, etwa Pflaster in New York oder Wasser in Xochimilco, bleibt es dabei.
- **Verwandt:** Punkt 167 (derselbe Wunsch für Süddeutschland, hier genauer und für alle Modi), Punkt 195 (Audit der Farbpalette).

### 210. „Darstellung“ mit Vorschau statt ständigem Neuladen (Verbesserung, Bedienung und Bild, alle Regionen)
- **Beobachtung (David):** Bei jeder Änderung an Farbpalette und Ähnlichem lädt das Spiel komplett von vorn. So kann man nicht herumprobieren.
- **Wunsch (David):** Die Darstellung überarbeiten. Vielleicht ein Vorschaufenster mit einer stellvertretenden Szene oder einem Schnappschuss. Man sieht die Farbmodi dort sofort, bevor man sich entscheidet und das Spiel neu lädt.
- **Idee (von mir, nicht im Code geprüft):**
  - Oben im Fenster eine kleine feste Szene, die alles Wichtige zeigt: Wiese, Beet, Baum, Hütte, Figur, Tier, Wasser, Himmel. Jede Auswahl ändert sie sofort.
  - Umschalter für Tag, Nacht und Jahreszeit, denn eine Palette wirkt im Winter anders.
  - Jede Palette als kleine Karte mit ihren Farben, zum Durchwischen. Zwei nebeneinander vergleichen.
  - Erst „Übernehmen“ ändert das Spiel, „Zurück“ verwirft alles.
  - Mehrere Änderungen sammeln, damit höchstens einmal neu geladen wird. Danach ist man an derselben Stelle im Garten.
  - Besser noch: prüfen, ob sich die Farben ohne Neuladen tauschen lassen. Dann wäre der eigene Garten selbst die Vorschau.
- **Zu bedenken:** Die Vorschau muss dieselben Farben und dasselbe Licht nutzen wie das Spiel, sonst täuscht sie.
- **Verwandt:** Punkt 172 (bei 4 Farben zeigen, welche es sind), Punkt 195 (Audit der Farbpalette), Punkt 209 (Rasenfarbe).

### 211. Ladebild: Blume erscheint plötzlich, kaum Zwischenstufen (Verbesserung, Bild, Laden)
- **Beobachtung (David):** Beim Laden passiert erst nichts, dann ist die Blume auf einmal da und gleich darauf auch das Spiel. Vielleicht springt das Laden schnell von 0 auf 100 %.
- **Wunsch (David):** Mehr Bewegung und mehr Zwischenstufen. (Die Nachricht brach nach „Also da muss mehr Bewegung“ ab.)
- **Idee (von mir, nicht im Code geprüft):**
  - Zuerst klären, woran es liegt: Springt der Fortschritt, oder steht das Bild still, weil der Browser gerade rechnet?
  - Die Blume wächst in klaren Stufen: Samen, Keim, Blätter, Knospe, Blüte. Der erste Schritt ist sofort zu sehen, nicht erst nach einer Pause.
  - Das Wachstum läuft weich auf den echten Fortschritt zu, statt mit ihm zu springen.
  - Die Bewegung so bauen, dass sie auch bei schwerer Rechenarbeit weiterläuft, zum Beispiel als reine CSS-Bewegung mit `transform`.
  - Schwere Arbeit in kleine Stücke teilen, damit dazwischen gezeichnet werden kann.
  - Am Ende blüht sie kurz auf und geht weich in den Garten über. Das Laden dadurch höchstens um einen kurzen Moment verlängern.
- **Zu bedenken:** Wer im Gerät „Bewegung reduzieren“ eingestellt hat, bekommt ruhige Stufen. Am Handy und auf langsamen Geräten prüfen, beim ersten und beim zweiten Laden.

### 212. Gartenbuch: Huitlacoche öffnet keine Beschreibung (Fehler, Gartenbuch, Pilze, alle Regionen)
- **Beobachtung (David):** Im Garten in Japan, im Gartenbuch bei den Pilzen, den Huitlacoche aus Mexiko angetippt. Es kam keine Beschreibung.
- **Erwartung (David):** Es öffnet sich eine Profilseite wie bei anderen Einträgen.
- **Wunsch (David):** Nachsehen, welche Einträge eine Einzelansicht mit mehr Informationen haben und welche nicht. Alles soll einen kurzen Enzyklopädie-Eintrag haben.
- **Idee (von mir, nicht im Code geprüft):**
  - Liste aller Einträge im Buch, auch derer aus anderen Regionen, mit „hat Eintrag“ oder „fehlt“.
  - Jede Karte im Buch lässt sich antippen und öffnet dieselbe Art von Seite.
  - Bei Einträgen aus anderen Regionen steht dabei, wo man sie findet: „Wächst in Xochimilco am Mais“.
  - Noch nicht Entdecktes öffnet einen Hinweis, wo und wann man suchen kann, statt gar nichts zu tun.
  - Test: Jeder Eintrag im Buch öffnet eine Seite mit Text.
- **Verwandt:** Punkt 207 (Bilder im Gartenbuch, von David übertragen), Punkt 213.

### 213. Alle Enzyklopädie-Einträge prüfen und angleichen (Auftrag, Text und Fakten, alle Regionen)
- **Wunsch (David):** Größerer Punkt: Alle Einträge durchsehen, ob sie inhaltlich richtig sind, gute Qualität haben und vergleichbar lang sind. **Noch offen, hier wurde nichts geprüft.**
- **Idee (von mir):**
  - Umfang: Pflanzen, Sorten, Bäume, Hecken, Pilze, Vögel, kleine Tiere, Nutztiere, Haustiere, Schädlinge und Krankheiten, in allen Regionen.
  - Einheitlicher Aufbau: Name, wissenschaftlicher Name, 2 bis 4 kurze Sätze (was es ist, woran man es erkennt, was es im Garten bedeutet), Zeit im Jahr, ein überraschendes Detail.
  - Jede Aussage mit Quelle prüfen, Unsicheres als unsicher kennzeichnen. Wissenschaftliche Namen einzeln abgleichen.
  - Bei Pilzen und Giftigem klare Warnung. Das Buch ist keine Bestimmungshilfe zum Sammeln.
  - Schlichte Sprache, wie im Rest des Spiels. Namen in der Landessprache richtig geschrieben.
  - Ergebnis zuerst als Tabelle: Eintrag, Länge, Quelle, Befund. Danach überarbeiten.
  - Test für Länge und Pflichtangaben.
- **Verwandt:** Punkt 212, Punkt 205 (Erhebung über alle Regionen), Punkt 187 (mehr Obstsorten, brauchen dann ebenfalls Einträge).

### 214. Absturz im Gartenbuch beim Öffnen mancher Pflanzen (Fehler, Gartenbuch, dringend)
- **Meldung (David):** `Uncaught TypeError: Cannot read properties of undefined (reading '0') (30596:133)`. Bei welchem Antippen sie kam, ist nicht dabei.
- **Stelle (nachgesehen, `01f117e`, v0.150):** Zeile und Spalte treffen genau `fmt(w[0])` in `88c-naturbuch.js:239`, auf der Profilseite einer Pflanze.
- **Ursache (gelesen, nicht nachgestellt):** `w = WIN[k]` ist das Pflanzfenster. Hat eine Pflanze in der aktuellen Region keines, ist `w` leer und die Seite stürzt ab. Der Code fängt das nur bei mehrjährigen Pflanzen ab. Vermutung: Es trifft Pflanzen aus anderen Regionen.
- **Möglicher Zusammenhang:** Bei Punkt 212 öffnete sich der Huitlacoche nicht. Das ist aber ein Pilz und keine Pflanze mit Pflanzfenster, die Ursache dort kann also eine andere sein.
- **Idee (von mir):**
  - Fehlt das Pflanzfenster, steht dort „wächst in …“ mit der Region, oder die Zeile fällt weg. Dieselbe Seite auf weitere Angaben prüfen, die fehlen können.
  - Test: In jeder Region jeden Eintrag im Buch einmal öffnen, ohne Absturz. Deckt auch Punkt 212 ab.

### 215. Beet-Fokus: durch Klick nach draußen verlassen (Fehler, Bedienung, wichtig, alle Regionen)
- **Beobachtung (David):** „Immer noch nicht zufrieden.“ Man kommt nur über „Zurück zum Garten“ oben heraus. Das ist in keinster Weise intuitiv.
- **Wunsch (David):** Ein Klick irgendwo außerhalb des Beets führt zurück in den Garten. Der Knopf oben darf nicht nötig sein.
- **Schon einmal gemeldet:** Punkt 157. Was seitdem geändert wurde, reicht nicht.
- **Idee (von mir, nicht im Code geprüft):**
  - Ein einzelner Klick auf Wiese, Weg oder Himmel schließt den Fokus. Ein Klick auf ein anderes Beet, einen Baum oder ein Tier geht direkt dorthin.
  - Ebenso Escape, Herauszoomen mit Mausrad oder zwei Fingern und am Handy die Zurück-Taste.
  - Was außerhalb liegt, ist leicht gedämpft. So sieht man, dass es „draußen“ ist.
  - Ziehen dreht oder verschiebt nur die Ansicht und zählt nicht als Klick.
  - Der Knopf oben kann als zusätzlicher Weg bleiben.
- **Zu bedenken:** Ist man gerade mitten in etwas, etwa beim Säen oder Verschieben, beendet der erste Klick nach draußen nur das und nichts geht verloren. Das Tutorial muss damit zurechtkommen.
- **Abnahme:** Jemand, der das Spiel nicht kennt, findet ohne Hinweis zurück. Mit Maus und am Handy prüfen.
- **Verwandt:** Punkt 157, Punkt 161 (etwas ließ sich nicht wegklicken).

### 216. Kontextmenü an leerer Stelle: hier etwas pflanzen oder bauen (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung (David, am Handy):** Er wollte an einer leeren Stelle einen Baum pflanzen oder ein Beet anlegen und hat lange gedrückt, weil er dort „Baum pflanzen“ erwartet hat. Es kam nichts. Das war der intuitive erste Gedanke.
- **Wunsch (David):** Langes Drücken am Handy, vielleicht Rechtsklick am Computer, öffnet an dieser Stelle ein Kontextmenü, etwa mit Bäumen, Beeten und Objekten. Es ist ein weiterer Weg zu denselben Befehlen. Die genaue Ausgestaltung soll sich der nächste Agent überlegen.
- **Idee (von mir, nicht im Code geprüft):**
  - Kleines Menü direkt an der Stelle, mit markiertem Punkt am Boden: „Beet“, „Baum“, „Deko & Möbel“, „Weg“, „Hierher gehen“.
  - Nur zeigen, was dort wirklich passt. Was knapp nicht geht, steht blass mit Grund.
  - Nach der Auswahl steht das Ding gleich an dieser Stelle in der Vorschau, dann drehen, Größe wählen, „Hier bauen“.
  - Auf Beet, Baum, Tier oder Möbel öffnet dieselbe Geste deren Menü, mit Verschieben und Entfernen.
  - Beim langen Drücken füllt sich ein kleiner Ring, am Handy mit kurzem Vibrieren. So merkt man, dass gleich etwas kommt.
  - Dieselben Befehle wie im Baumenü verwenden, nichts doppelt bauen (Punkt 204).
- **Zu bedenken:** Nicht mit dem Verschieben der Ansicht verwechseln: Bewegt sich der Finger, kommt kein Menü. Das eigene Menü des Browsers darf nicht dazwischenkommen. Weil man lange Drücken nicht sieht, einmal kurz darauf hinweisen. Es bleibt ein zusätzlicher Weg.
- **Verwandt:** Punkt 190 (Setzen vereinheitlichen), Punkt 174 (Verschieben), Punkt 201 (Bäume entfernen), Punkt 204 (Redundanzen).

### 217. Suche oben vollständig machen: Regendach fehlt (Fehler, Suche, alle Regionen)
- **Beobachtung (David):** Er wusste, dass es ein Regendach für Beete gibt, aber nicht, wie man hinkommt. In der Suche brachten „Regen“, „Dach“ und Ähnliches nichts.
- **Wunsch (David):** Wirklich alles durchsehen, damit alles auch in der Schnellsuche oben vorkommt.
- **Schon zweimal ähnlich gemeldet:** Punkt 196 („Licht“ fand die Lichterkette nicht) und Punkt 163 (Nistkasten). Einzelne Suchwörter nachzutragen reicht also nicht.
- **Idee (von mir, nicht im Code geprüft):**
  - Die Suche baut ihre Einträge aus denselben Listen wie die Menüs. Was man bauen, pflanzen, einstellen oder nachlesen kann, ist dann von selbst dabei. Von Hand kommen nur Suchwörter dazu.
  - Teile von Wörtern finden („Dach“ findet „Regendach“) und Tippfehler verzeihen.
  - Suchwörter fürs Regendach: Regen, Dach, Schutz, Überdachung, Folie, Tomatendach.
  - Braucht etwas erst ein Beet, fragt die Suche nach: „Für welches Beet?“, und zeigt die passenden im Garten an.
  - Kein Treffer: ähnliche Dinge vorschlagen statt einer leeren Liste.
  - Test: Für jeden Knopf und jeden Eintrag in allen Menüs gibt es einen Treffer mit seinem Namen. Dazu eine Liste mit Alltagswörtern, die etwas finden müssen (Licht, Regen, Dach, Schatten, Sitzen, Wasser, Vogel).
- **Verwandt:** Punkte 163, 196, 204.

### 218. Teepause bei Regen: Figur sitzt auf dem Boden statt auf der Bank (Verbesserung, Figur und Pausen, Japan, andere Gärten prüfen)
- **Beobachtung (David):** Trinkt die Figur in Japan bei Regen Tee, setzt sie sich auf die Veranda. Das ist wunderbar. Sie sitzt aber auf dem Boden, obwohl direkt daneben auf der Veranda eine Bank steht.
- **Idee (von mir, nicht im Code geprüft):**
  - Für jede Pause zuerst einen freien Sitzplatz in der Nähe suchen: Bank, Stuhl, Hocker, Hängematte. Bei Regen nur solche unter einem Dach.
  - Gibt es keinen, bleibt der Platz auf dem Boden. In Japan darf das auf der Veranda ab und zu auch so vorkommen, dann mit einem Sitzkissen, damit es gewollt aussieht.
  - Steht ein Tisch dabei, kommt der Tee auf den Tisch.
  - Gilt genauso für Lesen, Ausruhen und Essen, in allen Gärten.
- **Behalten:** Dass die Figur bei Regen auf der Veranda Tee trinkt, gefällt.
- **Verwandt:** Punkt 179 (am Tisch hinsetzen), Punkt 193 (Bänke ohne Lehne), Punkt 178 (Tisch und Stühle).

### 219. Leeres Beet: öfter ein Vorschlag, den man mit einem Tipp annimmt (Verbesserung, Spielhilfe, alle Regionen)
- **Beobachtung (David):** Ein Beet stand sehr lange leer, und er hat es nicht gemerkt.
- **Wunsch (David):** Öfter Vorschläge, die es einem einfach machen: „Hey, pflanz doch das auf dem Beet“, mit einem Knopf und sehr niederschwellig. Man sagt nur „Ja, mach das“.
- **Idee (von mir, nicht im Code geprüft):**
  - Steht ein Beet einige Tage leer, sagt die Figur zum Beispiel: „Das Beet am Zaun ist frei. Sollen wir Feldsalat säen? Passt gut nach den Tomaten.“ Knöpfe: „Ja, mach das“, „Etwas anderes“, „Leer lassen“.
  - „Ja“ erledigt alles in einem Schritt: Boden vorbereiten, säen, angießen.
  - Der Vorschlag passt zu Jahreszeit, Vorfrucht und dem, was man gern isst oder noch nie hatte, mit einem kurzen Grund.
  - Am leeren Beet selbst ein ruhiges Zeichen, das man auch ohne Meldung sieht.
  - Mehrere leere Beete in einem Vorschlag zusammenfassen: „Drei Beete sind frei, soll ich sie bepflanzen?“
  - Dasselbe für andere liegen gebliebene Dinge: reife Ernte, leerer Kompost, freier Platz für einen Baum.
- **Zu bedenken:** Nicht nerven. Höchstens ein Vorschlag auf einmal, „Leer lassen“ gilt für die ganze Saison, und Vorschläge lassen sich seltener stellen oder abschalten. Im Winter nur vorschlagen, was wirklich geht.
- **Verwandt:** Punkt 202 (Fortschritt), Punkt 220.

### 220. Abgestecktes Vorhaben wird nicht begonnen (Fehler, Verständlichkeit, alle Regionen)
- **Beobachtung (David):** Oft wird etwas vorgeschlagen und dann schon abgesteckt, aber nicht damit begonnen. Es ist nicht klar, worauf gewartet wird und warum nicht einfach losgelegt wird.
- **Schon einmal gemeldet:** Punkt 169 mit derselben Frage. Entweder ist er noch nicht umgesetzt oder es reicht nicht.
- **Zuerst zu klären:** Worauf wartet das Vorhaben im Code genau: Zustimmung, Material, Wetter, eine andere Baustelle, ein Datum? Oder hängt es fest?
- **Idee (von mir, nicht im Code geprüft):**
  - Regel: Wer „Ja“ sagt, sieht die Figur sofort loslegen. Abgesteckt wird erst nach dem Ja.
  - Geht es noch nicht, steht der Grund am Platz: „Wartet auf 3 Bretter“ oder „Danach dran: erst wird der Schuppen fertig“, mit Knopf, der es löst.
  - Nichts bleibt ohne Grund länger als ein, zwei Tage nur abgesteckt. Ein Test spielt ein Jahr und meldet solche Fälle.
- **Verwandt:** Punkte 169, 180 (Restzeit), 149 (Bauliste).

### 221. „Kochen“ nach dem Ernten: unklar, was passiert (Verbesserung, Verständlichkeit, Ernte und Rezepte, alle Regionen)
- **Beobachtung und Frage (David):** Nach dem Ernten erscheint „Korb“ oder „Kochen“. „Kochen“ führt zu den Rezepten. Hat man dann mit dem Geernteten gekocht oder nur das Rezeptbuch geöffnet?
- **Antwort (kurz im Code gelesen, `ernteWahl` in `85-spass.js`, `85z6-tisch.js`, nicht ausprobiert):**
  - „Kochen“ öffnet nur ein passendes Rezept. Gekocht und verbraucht wird dadurch nichts, die Ernte liegt wie bei „Korb“ im Vorrat.
  - Nur in Gärten mit dem Tisch am Zaun (`REG.tisch`) öffnet sich der Tisch. Dort kocht man wirklich: Zutaten werden verbraucht, Teller kommen auf den Tisch.
  - „Korb“ tut nichts Zusätzliches, das ist ohnehin der Standard.
- **Idee (von mir):**
  - Entweder wirklich kochen, in allen Gärten: Die Figur geht in die Küche, die Zutaten werden abgezogen, das Gericht ist zu sehen und kann gegessen, verschenkt oder aufgetischt werden.
  - Oder ehrlich benennen: „Rezept ansehen“ statt „Kochen“.
  - Auf dem Knopf steht, was herauskommt: „Tomatensoße kochen (2 kg)“.
  - Danach eine klare Meldung: „Gekocht: Tomatensoße. 2 kg Tomaten verbraucht.“
- **Entschieden (David):** Ob gekocht wird, darf je nach Garten oder Rezept verschieden sein. Steht aber „Kochen“ zur Auswahl, muss klar sein, was es bedeutet. Man darf nicht einfach in der Rezeptsammlung landen.
- **Daraus folgt (von mir):** „Kochen“ steht nur da, wo wirklich gekocht wird, mit Gericht, Menge und Ergebnis. Sonst fehlt der Knopf oder heißt „Rezept ansehen“ und öffnet genau dieses Rezept.
- **Verwandt:** Punkt 166 („Haltbar“ im selben Fenster), Punkt 168 (Kochbuch), Punkt 178 (Tisch und Nachbarn).

### 222. Automatische Beetnamen passen sich dem Inhalt an (Verbesserung, Text, Beete, alle Regionen)
- **Wunsch (David):** Hat man ein Beet selbst benannt, bleibt der Name. Ist der Name vom Spiel erzeugt, soll er sich mit dem ändern, was gerade im Beet ist.
- **Idee (von mir, nicht im Code geprüft):**
  - Am Beet merken, ob der Name von Hand stammt. Nur automatische Namen ändern sich.
  - Der Name folgt der Hauptkultur: „Tomatenbeet“, bei zweien „Tomaten und Basilikum“, bei vielen „Gemischtes Beet“. Leer heißt es nach dem Ort: „Leeres Beet am Zaun“.
  - Er wechselt erst, wenn sich wirklich etwas ändert, also beim Bepflanzen oder Abräumen, nicht bei jeder Kleinigkeit.
  - Zwei gleiche Namen unterscheiden: „Tomatenbeet am Schuppen“.
  - Beim Umbenennen ein Knopf „Automatisch benennen“, um zurückzuwechseln.
  - Alte Einträge im Tagebuch behalten den Namen von damals.
- **Zu bedenken:** Bei vorhandenen Gärten weiß das Spiel vielleicht nicht, welcher Name von Hand stammt. Gleicht er einem erzeugten Namen, gilt er als automatisch, sonst bleibt er.

### 223. Beet bearbeiten am Handy: heller Kasten um den Haken-Knopf ist unklar (Fehler, Darstellung, Handy, Tōhoku, wohl alle Regionen)
- **Beobachtung (David):** „Unklar, was der Kasten soll.“ Dazu ein Bildschirmfoto vom Handy.
- **Gemeint (von David bestätigt):** Der helle, leere Kasten hinter dem breiten braunen Knopf mit dem Haken. Er steht nach oben und vor allem nach unten über, enthält nichts und passt nicht zum grauen Hintergrund.
- **Auch unklar auf dem Bild:** Der Knopf zeigt nur einen Haken, ohne Wort. Man sieht nicht, ob er speichert, schließt oder baut.
- **Außerdem auf dem Bild:**
  - Naokos Sprechblase verdeckt oben links einen Knopf und reicht in den daneben.
  - Um die Angaben zum Beet läuft ein dünner Rahmen (passt zu Punkt 203, Striche).
  - Die Zeile „Breite“ ist oben hart abgeschnitten.
  - Der Vier-Pfeile-Knopf und der Rückgängig-Knopf haben ebenfalls kein Wort.
- **Idee (von mir, nicht im Code geprüft):**
  - Den hellen Kasten entfernen oder in der Farbe des Fensters halten. Soll er die Leiste beim Blättern abdecken, reicht er über die ganze Breite und schließt unten bündig ab.
  - Der Knopf sagt, was er tut: „Fertig“ mit Haken.
  - Sprechblasen weichen Knöpfen aus oder erscheinen bei der Figur.
- **Verwandt:** Punkt 136 (Knöpfe am Handy), Punkt 203 (Striche), Punkt 215 (Beet-Fokus verlassen).

### 224. Umgebung mit den vorhandenen Assets und in Gartenqualität aufbauen (Auftrag, Bild, alle Regionen)
- **Beobachtung (David):**
  - Die Umgebung wurde früher absichtlich abstrakt und vereinfacht gebaut. Das überzeugt nicht mehr.
  - **Island:** Auf der Weide stehen „komische Schafe“, obwohl es im Spiel schon ein Modell für Schafe gibt.
  - **Süddeutschland:** Der Nachbargarten ist extra gebaut, obwohl es für vieles schon Assets gibt. Er könnte zum Beispiel einen Schuppen haben, der nach dem eigenen Schuppensystem funktioniert.
- **Wunsch (David):** Für alle Regionen überprüfen, wie sich die Umgebung mit den vorhandenen Assets aufbauen lässt, in einer Qualität, die der des Gartens entspricht. **Das ersetzt die frühere Vorgabe „vereinfacht“.**
- **Idee (von mir, nicht im Code geprüft):**
  - Zuerst je Region eine Liste: Was steht in der Umgebung, was davon ist extra gebaut, welches Asset gibt es schon, was fehlt wirklich?
  - Tiere, Schuppen, Zäune, Beete, Bäume, Hecken, Möbel und Figuren aus denselben Bausteinen wie im Garten, mit eigenen Farben und Formen, damit der Nachbar nicht wie eine Kopie wirkt.
  - Der Nachbargarten wächst mit den Jahreszeiten: Beete werden bepflanzt, Bäume blühen, Schnee liegt auf dem Dach.
  - Tiere bewegen sich wie im Garten, die Nachbarn sind zu sehen (Punkt 176).
  - Der alte, extra gebaute Code fällt danach weg (Punkt 204).
- **Einziges Gegenargument:** die Geschwindigkeit am Handy. Deshalb vorher und nachher messen. Falls nötig, sparsam bei dem, was weit weg ist (weniger Bewegung, gemeinsame Modelle), nicht beim Aussehen.
- **Zu bedenken:** Beim Antippen muss klar bleiben, was einem gehört und was nicht.
- **Verwandt:** Punkt 152 (Rand lebendiger), Punkte 176, 181, 199, 209, Punkt 204 (Redundanzen).

### 225. Suchfeld ist rötlich, ohne erkennbaren Grund (Fehler, Farben, Suche, Island, andere Gärten prüfen)
- **Beobachtung (David):** Das Suchfeld hat „irgendwie ein rotes Feld gekriegt“, und es ist nicht klar, warum. Bildschirmfoto vom Handy, Garten Island.
- **Auf dem Bild:** Das Feld „Was suchst du?“ ist leer und rosa. Das wirkt wie eine Fehlermeldung, obwohl nichts falsch ist. Der Rest des Fensters ist beige und grau.
- **Vermutung (von mir, nicht geprüft):** Das Feld nimmt eine Akzent- oder Auswahlfarbe der Palette, die in Island rötlich ausfällt. In Japan ist derselbe Ton auf Punkt 223 bei den Knöpfen hell orange.
- **Idee (von mir):**
  - Eingabefelder bekommen in allen Gärten eine ruhige, neutrale Papierfarbe. Dass man gerade tippt, zeigen Schreibmarke und etwas mehr Kontrast.
  - Rot und Rosa nur für Warnungen und Fehler.
  - Alle Eingabefelder in allen Regionen und Paletten ansehen, zusammen mit dem Farb-Audit.
- **Außerdem auf dem Bild:** Fast alle Beschreibungen in der Liste sind abgeschnitten („für Ig…“, „danach di…“), weil rechts die Kategorie Platz braucht. Am Handy besser zwei Zeilen oder die Kategorie darunter.
- **Verwandt:** Punkt 195 (Audit der Farbpalette), Punkt 217 (Suche).

### 226. Ziegenstall lässt sich nicht drehen, Tür führt durch die Gewächshauswand (Fehler, Tiere und Bauen, Island, alle Gärten prüfen)
- **Beobachtung (David):** Der Ziegenstall lässt sich nicht drehen. So wie er von selbst gebaut wird, zeigt die Tür zur Wand des Gewächshauses, und man geht durch die Wand hinein. Bildschirmfoto vom Handy, Garten Island.
- **Auf dem Bild:** Die offene Gehegetür liegt direkt an der Außenwand des Gewächshauses, die Figur steht genau in der Wand.
- **Idee (von mir, nicht im Code geprüft):**
  - Ställe und Gehege lassen sich drehen, beim Bauen und später, wie andere Dinge auch.
  - Die Tür kommt von selbst an eine Seite, die vom Weg aus erreichbar ist, mit freiem Platz davor. Beim Setzen ist die Tür in der Vorschau gut zu sehen.
  - Ist keine Seite erreichbar, lässt sich dort nicht bauen, mit Grund: „Hier kommt niemand zur Tür“.
  - Die Figur geht nie durch Wände, auch nicht zu bestehenden Ställen. In vorhandenen Gärten die Tür einmal an eine freie Seite setzen.
  - Test: Für jedes Gehege gibt es in jeder Region einen Weg von der Figur zur Tür, ohne Wände und Zäune zu kreuzen.
- **Außerdem auf dem Bild:** Sólveigs Sprechblase verdeckt wieder den dritten Knopf oben links, wie bei Punkt 223 in Japan. Also wohl in allen Gärten.
- **Verwandt:** Punkt 174 (Ställe direkt verschieben), Punkt 190 (Setzen vereinheitlichen), Punkt 193 (Vorne und Hinten).
