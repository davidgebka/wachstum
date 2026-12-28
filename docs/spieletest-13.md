# Spieletest 13: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-12.md` (Punkte 148 bis 155).

- **Codestand:** `4acd129` zu Beginn, `d9298f4` am Ende
- **Geprüft wurde wenig:** Ab Punkt 164 wurde auf Davids Wunsch nichts nachgestellt, nur mitgeschrieben. Einige Fragen sind durch kurzes Lesen im Code beantwortet, das steht jeweils dabei. Ideen „von mir“ sind Vorschläge, keine Vorgaben von David.

## Überblick

Vorgeschlagene Reihenfolge:

1. **Etwas funktioniert nicht:** 156 (Tutorial startet im „Zuschauen“), 175 (Obstbaum vor Schafen schützen), 171 (Haken springt), 166 („Haltbar“ passt nicht zur Ernte), 163 (Nistkasten ohne Rückmeldung), 185 (Eier bei den Kaninchen), 193 (Bänke ohne Lehne), 196 (Suche nach „Licht“), 161 (lässt sich nicht wegklicken, erst bei David nachfragen)
2. **Fehler im Bild:** 181 (schwarzer Streifen am Bahndamm), 199 (Zug und Gleise am Rand), 164 (Sonnenhut), 170 (Regenringe), 167 (Farbe der Wiese ringsum), 160 (Bilder der Rankhilfen), 195 (Audit der Farbpalette)
3. **Unklar, was geht und warum nicht:** 192 (Tiere anschaffen), 189 (nur zeigen, was es in der Region gibt), 169 (Vorhaben), 200 (Baden), 165 (Temperaturen beim Baden), 194 (höchstens sechs Obstbäume), 186 (Enten im Beet), 188 (Birnenschorf), 184 (Kaninchen), 162 („Ausdünnen“), 158 („Einstellen“ beim Hund), 180 (Restzeit an der Baustelle)
4. **Bedienung vereinheitlichen:** 173 (Rückgängig), 190 (Bauen und Setzen), 174 (Verschieben), 201 (Bäume entfernen), 197 (Lichterkette aufhängen), 157 (zurück aus der Beetansicht), 179 (am Tisch hinsetzen), 159 (Schildchen für Vorgemerktes), 168 (Kochbuch), 172 (vier Farben zeigen)
5. **Mehr Inhalt:** 177 (Vielfalt bei Namen und Nachbarn), 176 (Jonas im Garten), 182 (Dank der Nachbarn), 187 (Obstsorten), 198 (zehn Deko-Objekte je Region), 191 (Laternen), 178 (Hängematte, Tisch, Einladen)
6. **Erst gemeinsam mit David planen:** 202 (Fortschritt im ersten Gartenjahr), 183 (Gärten vergleichen, Jahresrückblick)

## Alle Punkte

### 156. Tutorial startet im Modus „Zuschauen“ und lässt sich dann nicht bedienen (Fehler, Tutorial, alle Regionen)
- **Beobachtung:** Ist man im Modus „Zuschauen“, funktioniert das Tutorial nicht. Man kann nichts anklicken.
- **Wunsch:** Das Tutorial soll einen von selbst in den richtigen Modus bringen.
- **Nachgerechnet (`4acd129`, Süddeutschland):**

  | Fall | Modus danach |
  |---|---|
  | „Zuschauen“ an, erstes Kapitel („start“) begonnen | bleibt „Zuschauen“ (Fehler) |
  | „Zuschauen“ an, anderes Kapitel begonnen, z. B. „Erste Ernte“ | wechselt zu „Gärtnern“ (richtig) |
  | Kapitel läuft, dann auf „Zuschauen“ gestellt | „Zuschauen“, das Tutorial läuft weiter (Fehler) |

- **Im Code:** `kapStart` (`85z-einmal.js:16`) ruft beim ersten Kapitel `tutBegin` auf und kehrt zurück, bevor auf „Gärtnern“ umgestellt wird. `tutBegin` stellt den Modus nicht selbst um. Beim Zuschauen ist das Auswählen im Garten abgeschaltet, dann schaut man nur zu.
- **Idee:**
  - `tutBegin` stellt selbst auf „Gärtnern“, so gilt es für jeden Einstieg. Auch „Mithilfe“ umstellen, sonst erledigt die Figur den Schritt, bevor man ihn üben kann.
  - Wechselt man mitten im Tutorial den Modus, fragt es kurz: „Beim Zuschauen pausiert das Tutorial. Weitermachen?“ und bringt einen zurück an dieselbe Stelle. Ausnahme ist der Schritt „Wer macht was?“, dort soll man den Modus ja ausprobieren. Danach geht es in „Gärtnern“ weiter.
  - Gespeicherte Stände, in denen Tutorial und „Zuschauen“ zusammen aktiv sind, beim Laden berichtigen.
  - Test ergänzen: Jedes Kapitel aus jedem Modus starten.
- **Verwandt:** Punkt 103 (Modi), Punkt 106 (Tutorial), Punkt 144 (Tutorial unterbricht).

### 157. Aus der Beetansicht zurück zum Garten: der Weg ist nicht klar (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Ist man auf ein Beet herangezoomt, war nicht ganz klar, wie man zurück zum Garten kommt. Oben links gibt es den Pfeil, trotzdem ist die Ansicht auf ein einzelnes Beet verwirrend. (Der Anfang der Nachricht war schlecht erkannt, der Sinn ist so verstanden.)
- **Im Code (gelesen, `4acd129`):**
  - **Wege zurück:** „‹ Garten“ oben links, Esc am Computer, weit herauszoomen (erst ab etwa der halben Beetgröße) und ein Reiter in der unteren Leiste.
  - **Neben das Beet tippen führt nicht zurück.** Stattdessen läuft die Figur dorthin.
  - Die Zurück-Taste am Handy ist nicht belegt. Im Code war dafür nichts zu finden, sie dürfte also das Spiel verlassen.
  - **Im Tutorial ist „‹ Garten“ oben links ganz ausgeblendet** (`body.guiding #backG`, `shell.html:36`). Dort gibt es nur einen Knopf im Blatt. Gleichzeitig wartet der Schritt beim Säen und Gießen darauf, dass man „Weiter“ tippt oder selbst in den Garten zurückgeht (Punkt 144).
- **Idee:**
  - **Tippen neben das Beet führt zurück**, das versuchen die meisten zuerst. Der Laufbefehl gilt nur im Garten.
  - Die Zurück-Taste am Handy geht erst aus dem Beet in den Garten.
  - Der Knopf wird deutlicher: „‹ Zurück zum Garten“, auch im Tutorial sichtbar. Am Handy zusätzlich unten in Daumennähe.
  - Beim Herauszoomen früher in den Garten wechseln.
  - Der Rest des Gartens bleibt am Rand blass zu sehen, damit klar ist, dass man nur näher dran ist.
  - Nach dem ersten Säen zeigt das Tutorial einmal auf den Knopf: „Hier geht es zurück in den Garten.“
- **Zu bedenken:** Ein versehentlicher Tipp knapp neben eine Pflanze darf einen nicht hinauswerfen, also am Beetrand etwas Abstand lassen. Liegt daneben ein anderes Beet, wechselt ein Tipp wie bisher dorthin.
- **Verwandt:** Punkt 144 (Tutorial), Punkt 156.

### 158. „Einstellen“ beim Hund ist missverständlich (Verbesserung, Text, alle Regionen)
- **Beobachtung:** Tippt man auf den Hund, steht im Menü „Einstellen“. Dass man ihn damit verändern kann, versteht man vom Wort her nicht.
- **Im Code (gelesen, `4acd129`):** Dahinter öffnet sich das Fenster für die Haustiere, unter anderem mit dem Namen (`67-haustiere.js`). „Einstellen“ steht genauso bei Schildkröte und Nashornkäfer (`85d-tiermenue.js`), dazu bei der Pflanzenlampe und den Robotern. Bei der Figur heißt dasselbe schon klarer „Aussehen ändern“ (`91b-rast.js:181`).
- **Idee:**
  - Bei Tieren „Name und Aussehen“, passend zu „Aussehen ändern“ bei der Figur. Vorher prüfen, ob es bei Schildkröte und Käfer etwas am Aussehen zu ändern gibt, sonst dort „Name ändern“.
  - Alternative: überall kurz „Anpassen“.
  - Dazu ein kleines Zeichen, zum Beispiel ein Stift.
  - Das Fenster öffnet sich gleich beim angetippten Tier.
  - Bei Geräten wie der Pflanzenlampe passt „Einstellen“ und kann bleiben.
- **Zu bedenken:** Gleiches Wort für gleiche Wirkung im ganzen Spiel, in `docs/stil/` festhalten.

### 159. Vorgemerkte Pflanzen im Beet mit einem kleinen Schildchen zeigen (Verbesserung, Bild und Bedienung, alle Regionen)
- **Wunsch:** Merkt man in einem Beet etwas vor, das noch nicht gepflanzt werden kann, steckt schon ein kleines Schildchen im Boden. Lesen können muss man es nicht. Es soll nur zeigen, dass das Feld nicht leer ist.
- **Im Code (gelesen, `d9298f4`):** Bisher sagt nur eine kurze Meldung Bescheid: „… ist vorgemerkt und kommt ab … ins Beet. Bis dahin bleibt das Feld leer.“ (`83-cozy.js:404`). Ein Bild dafür habe ich nicht gefunden, das Feld sieht also aus wie ein freies. Der Plan selbst ist gespeichert (`c.plan`), die Angaben für das Schildchen sind da.
- **Idee:**
  - Ein kleines Stecketikett je vorgemerkter Pflanze, bei mehreren gleichen Feldern nebeneinander nur eins je Gruppe.
  - Auf dem Schild ein Farbtupfer in der Farbe der Pflanze.
  - Passend zum Garten: Holzstäbchen, Schieferstück, Bambus, Eisstiel in New York.
  - Antippen sagt „Tomate, ab 16. Mai“ und bietet „Ändern“ und „Streichen“ an.
  - Beim Pflanzen verschwindet es oder bleibt als Etikett am Rand stehen.
- **Zu bedenken:** Auch zeigen, wenn erst noch etwas anderes auf dem Feld wächst, dann am Beetrand. Beim Säen gelten vorgemerkte Felder nicht als frei, damit man sie nicht aus Versehen überschreibt. Klein halten, damit volle Beete ruhig aussehen.
- **Verwandt:** Punkt 149 (Bauliste mit Schild „Als Nächstes“).

### 160. Bilder der Rankhilfen sind zu klein, um sie zu unterscheiden (Fehler, Darstellung, alle Regionen)
- **Beobachtung:** Die kleinen Bilder bei den Rankhilfen sind auch am Computer zu klein, um sie richtig zu sehen und zu unterscheiden.
- **Nachgestellt (`d9298f4`, Computer 1280 Punkte und Handy 393 Punkte breit):** Bestätigt. Das Bildfeld ist rund 84 Punkte breit, die Rankhilfe darin füllt nur etwa ein Fünftel der Breite. Die Stangen-Pyramide ist ein paar dünne Striche. Die Spiralstäbe sind blassgrau auf Rosa und kaum zu erkennen.
- **Im Code:** Die Bilder werden aus dem 3D-Modell aufgenommen (`rankDialog`, `85r-ranken.js`; `artBilder`). Eine unsichtbare Kiste legt den Ausschnitt fest, dadurch bleibt viel Rand.
- **Idee:** Bild mindestens doppelt so groß, enger zugeschnitten, Stäbe im Bild dicker und dunkler. Dazu eine kletternde Pflanze zeigen, dann sieht man sofort, wie es wirkt. Prüfen, ob andere Auswahlfenster mit `artBilder` dasselbe Problem haben.

### 161. Etwas lässt sich nicht wegklicken (unklar, noch zuordnen)
- **Beobachtung:** „Guck mal, das kann ich nicht wegklicken.“ Gesagt direkt nach den Rankhilfen. Was genau gemeint war, ist nicht klar.
- **Geprüft (`d9298f4`):** Das Fenster „Rankhilfe wählen“ schließt sich in einem frischen Garten, wenn man daneben tippt, am Computer wie am Handy. Ein Kreuz ist da. Der Fehler ließ sich damit nicht nachstellen.
- **Fehlt noch:** Foto oder Beschreibung, was offen blieb, und auf welchem Gerät.

### 162. „Ausdünnen“ am Beet ist unklar (Verbesserung, Bedienung und Text, alle Regionen)
- **Beobachtung:** Der Ausdünnen-Modus ist unklar.
- **Nachgestellt (`d9298f4`, Handy, Beet voller Tomaten):** Es öffnet sich ein Fenster mit „6 bleiben stehen, 9 kommen weg. Die kräftigsten bleiben und haben dann genug Platz.“ Darunter liegt ein Raster aus farbigen Quadraten, manche kräftig, manche blass, dann der Knopf „Ausdünnen“.
- **Was daran unklar ist:**
  - Nichts erklärt, dass kräftig „bleibt“ heißt und blass „kommt weg“. Bilder der Pflanzen fehlen, man sieht nur rosa Flächen.
  - Warum man das tun sollte und was es kostet, steht nicht da. „9 kommen weg“ klingt nach Verlust.
  - Die Felder sehen aus wie zum Antippen, lassen sich aber nicht ändern.
  - Die Worterklärung im Code beschreibt nur das Ausdünnen von Früchten am Baum (`85-spass.js:25`), nicht das am Beet.
- **Idee:**
  - Erst der Grund: „Die Tomaten stehen zu eng. Mit mehr Platz tragen die übrigen besser.“ Wenn möglich mit Zahlen: „Ernte etwa 8 kg statt 5 kg.“
  - Vorher und nachher mit kleinen Pflanzenbildern. Was wegkommt, ist durchgestrichen oder hat ein Scherenzeichen.
  - Auf dem Knopf steht, was passiert: „9 Pflanzen herausnehmen“. Dazu „So lassen“.
  - Felder antippen ändert, welche bleiben.
  - Wenn möglich Jungpflanzen versetzen statt wegwerfen: „In ein anderes Beet setzen“. Salat und Möhren vom Ausdünnen kommen in den Korb.
  - Am besten direkt im Garten zeigen: Die Pflanzen, die wegkommen, sind im Beet markiert.
- **Zu bedenken:** Beim Obstbaum heißt es auch „Ausdünnen“, meint aber Früchte. Dort besser „Früchte ausdünnen“, am Beet „Pflanzen vereinzeln“ oder „Platz schaffen“.
- **Verwandt:** Punkt 99 (zu eng gepflanzt).

### 163. Nistkasten über die Suche aufgehängt: Man sieht nicht, wo er hängt (Fehler, Rückmeldung, alle Regionen mit Nistkasten)
- **Beobachtung:** Hängt man über die Suche einen Nistkasten auf, sieht man nicht, wohin. Der Effekt fehlt.
- **Im Code (gelesen, `d9298f4`):** Bestätigt.
  - Suche und „Bauen“ nutzen denselben Eintrag. Ohne Werkbank ruft er nur `CMD.nest()` auf (`85k-mehr.js:29`, `78-befehle.js:66`): kein Hinweis, keine Kamerafahrt, die Figur bewegt sich nicht. Der Kasten ist einfach da.
  - Kommt der Nistkasten dagegen als Aufgabe, geht die Figur zu der Stelle (`83-cozy.js:373`).
  - Mit Werkbank gibt es immerhin eine Meldung.
  - Laubhaufen und Futterhaus sind im Menü genauso eingetragen (`85k-mehr.js:28` und `30`), dort also gleich mitprüfen.
- **Idee:**
  - Nach dem Aufhängen fährt die Kamera kurz hin, die Figur hängt den Kasten auf, der Platz leuchtet einen Moment auf. Dazu: „Der Nistkasten hängt am Apfelbaum.“ mit „Ansehen“.
  - Als allgemeine Regel: Was man über Suche oder Menü tut, wird genauso gezeigt wie über eine Aufgabe. Ein Test geht alle Einträge durch und verlangt eine sichtbare Rückmeldung.
  - Den Platz selbst wählen können, bei mehreren Bäumen.
- **Verwandt:** Frühere Funde zum Nistkasten (Sprung ins Beet, schwebt über der Werkzeugkiste), Punkt 123 (Rückmeldung nach dem Bauen).

### 164. Sonnenhut sitzt zu weit oben auf der Figur (Fehler, Bild, Figur)
- **Beobachtung:** Der Sonnenhut sitzt auf der Figur irgendwie zu weit oben. (Nur mitgeschrieben, nicht nachgestellt.)
- **Beim Beheben prüfen:** alle Frisuren und Blickrichtungen, dazu die anderen Hüte.

### 165. Duschen und Baden nicht so streng an die Temperatur binden (Verbesserung, Figur und Pausen, alle Regionen)
- **Beobachtung:** Die Temperaturen, ab denen man duschen, baden und Ähnliches kann, fühlen sich ziemlich einschränkend an.
- **Frage (David):** Warum kann man nicht im Winter duschen und baden?
- **Idee (von mir, nicht im Code geprüft):**
  - Wenn man es selbst antippt, geht es immer. Die Temperatur bestimmt nur noch, ob die Figur von sich aus badet.
  - Kälte wird zum Spaß statt zur Sperre: kurzes Eisbaden mit Bibbern und passendem Spruch, danach Handtuch und heißer Tee.
  - Warmes Wasser geht das ganze Jahr: heiße Quelle auf Südisland, Badefass in Japan, Dampfbad in Xochimilco.
  - Echte Hindernisse bleiben, zum Beispiel zugefrorener Teich oder leeres Fass. Dann steht der Grund dabei.

### 166. „Haltbar“ im Ernte-Pop-up bezieht sich nicht auf das Geerntete (Fehler, Logik, Ernte)
- **Beobachtung:** Drückt man im Pop-up nach der Ernte auf „Haltbar“, landet man nur im allgemeinen Fenster zum Haltbarmachen. Es geht dort nicht um das, was man gerade geerntet hat. Manches lässt sich unter Umständen gar nicht haltbar machen. Die Logik ist nicht stimmig.
- **Idee (von mir, nicht im Code geprüft):**
  - „Haltbar“ erscheint nur, wenn es für diese Ernte wirklich einen Weg gibt.
  - Der Knopf sagt gleich, was passiert: „Tomaten trocknen“ oder „Gurken einlegen“. Gibt es mehrere Wege, zeigt das Fenster nur die passenden, mit der geernteten Menge schon eingetragen.
  - Geht es gerade nicht, etwa weil ein Gefäß fehlt, steht der Grund dabei.
  - Nach dem Haltbarmachen kommt man zurück in den Garten.
  - Für Ernte ohne Haltbarmachen andere passende Vorschläge: frisch essen, kochen, verschenken.

### 167. Wiese der Umgebung nimmt die Farbe der Gartenwiese nicht mit (Fehler, Farben, Süddeutschland, andere Gärten prüfen)
- **Beobachtung:** Die Wiese im Garten ist im Sommer etwas abstrakter gefärbt, in Süddeutschland zum Beispiel rosa. Die Wiese der Umgebung bekommt diese Farbe nicht.
- **Wunsch:** Die Umgebung soll dieselbe Farbpalette benutzen. Das muss noch nachgeschaut werden (nicht im Code geprüft).
- **Idee (von mir):** Gartenwiese und Umgebung holen ihre Farbe aus derselben Quelle und wechseln gemeinsam mit der Jahreszeit. Die Umgebung darf eine Spur blasser sein, damit der Garten sich abhebt. In allen Gärten und zu allen vier Jahreszeiten ansehen, auch Bäume, Hecken und Wege am Rand.
- **Verwandt:** Punkt 152 (Rand rund um den Garten).

### 168. Rezepte als Kochbuch unter den Büchern erwarten (Verbesserung, Bedienung und Text, alle Regionen)
- **Beobachtung:** Sucht man nach Rezepten, denkt man manchmal an ein Kochbuch und erwartet es dann unter den Büchern.
- **Idee (von mir, nicht im Code geprüft):**
  - Unter „Bücher“ ein eigener, klar benannter Eintrag „Kochbuch“ mit Buchzeichen. Er öffnet die Rezepte direkt, nicht erst über den Vorratskorb.
  - Der Vorratskorb verlinkt weiter dorthin: „Was kann ich damit kochen?“
  - Die Suche findet die Rezepte auch mit „Kochbuch“, „kochen“ und „Küche“.
  - Überall dasselbe Wort benutzen.

### 169. „Vorhaben“ und geplante Baustellen kommen aus dem Nichts und sind unverständlich (Verbesserung, Erklärung, alle Regionen)
- **Beobachtung:** Geplante Baustellen, also die „Vorhaben“, sind nicht ganz klar und werden nicht erklärt. Eines kam einfach aus dem Nichts und war unverständlich.
- **Ergänzung:** Ein abgestecktes Vorhaben bleibt einfach abgesteckt stehen. Es ist unklar, ob es noch jemand umsetzt. Man kann es anhalten, aber es steht nicht da, wann es weitergeht.
- **Offene Fragen (David), beim Beheben beantworten und im Spiel zeigen:** Wann baut die Figur es? Wann macht sie es selbstständig, und wann muss man selbst etwas tun?
- **Idee (von mir, nicht im Code geprüft):**
  - Beim ersten Mal kurz erklären, wer das vorschlägt und warum: „Deine Gärtnerin hat eine Idee: eine Bank neben dem Teich. Soll sie bauen?“
  - Immer eine klare Wahl: „Ja, bauen“, „Nicht jetzt“, „Keine Vorschläge mehr“.
  - Ohne Zustimmung entsteht keine Baustelle. Ausnahme ist „Zuschauen“, dort sagt eine Meldung, was gebaut wird.
  - Im Garten trägt der Platz ein Schild. Antippen erklärt, was dort entsteht, wer es wollte und wie man es abbricht.
  - Am abgesteckten Platz steht immer der Stand: „Mira beginnt am 14. Mai“, „Wartet auf trockenes Wetter“ oder „Wartet auf dein Ja“. Dazu Knöpfe „Jetzt bauen“, „Anhalten“ und „Verwerfen“.
  - Was angehalten ist, sieht anders aus als das, was bald gebaut wird. Bleibt etwas lange liegen, fragt die Figur einmal nach oder räumt die Absteckung weg.
  - Ein einfacheres Wort als „Vorhaben“, zum Beispiel „Idee“ oder „Vorschlag“.
  - Klar unterscheiden von dem, was man selbst in Auftrag gegeben hat.
- **Verwandt:** Punkt 149 (Bauliste), Punkt 129 (Restzeit an der Baustelle).

### 170. Regenringe auf dem Teich sind manchmal größer als der Teich (Fehler, Bild, Teich)
- **Beobachtung:** Bei Regen machen die Tropfen im Teich einen weißen Ringeffekt. Manchmal ist er fehlerhaft und größer als der Teich.
- **Idee (von mir, nicht im Code geprüft):** Ringe an der Teichkante abschneiden, oder die größte Ringgröße an den Abstand zum Ufer binden. Tropfen nah am Rand bekommen kleine Ringe. Alle Teichgrößen und Formen prüfen, dazu andere Wasserflächen wie Bach, Kanal, Wasserschale und Fässer.

### 171. Aufgabenkarte unten: Der Haken springt bei der letzten Aufgabe (Fehler, Bedienung, alle Regionen)
- **Beobachtung:** Auf der Karte mit der nächsten Aufgabe steht der Haken, rechts daneben „+1“ oder „+2“, solange es weitere Aufgaben gibt. Bei der letzten Aufgabe fällt die Zahl weg, der Haken springt ganz nach rechts, und man kann nicht an derselben Stelle durchklicken.
- **Wunsch (David):** „+1“ und so weiter links vom Haken. Dann bleibt der Haken immer an derselben Stelle, auch bei der letzten Aufgabe.
- **Idee (von mir, nicht im Code geprüft):** Auch die Breite der Karte und des Knopfs fest halten, damit unterschiedlich lange Texte und Zeichen nichts verschieben. Nach der letzten Aufgabe die Stelle einen Moment frei lassen, damit ein schneller Tipp nicht versehentlich etwas anderes trifft.

### 172. Darstellung: Bei Reduktion auf 4 Farben zeigen, welche es sind (Verbesserung, Bedienung, Darstellung)
- **Beobachtung:** Reduziert man unter „Darstellung“ auf 4 Farben, sieht man nicht, welche 4 das sind.
- **Wunsch (David):** Die Farbpalette darunter zeigt sofort genau diese Farben.
- **Idee (von mir, nicht im Code geprüft):** Die Palette ändert sich direkt beim Verstellen, bei jeder Farbzahl. Wegfallende Farben werden blass oder verschwinden, die übrigen rücken zusammen. Schön wäre, wenn man eine Farbe antippen und gegen eine andere tauschen kann.

### 173. Allgemeiner Knopf „Rückgängig“ (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Beim Testen wurden aus Versehen die Bienen abgegeben. Es war nicht klar, was passiert ist, und ein Rückgängigmachen gab es nicht.
- **Wunsch (David):** Ein ganz allgemeiner Knopf „Rückgängig“ oben. Er merkt sich ein paar Schritte, zum Beispiel 3 oder 10.
- **Idee (von mir, nicht im Code geprüft):**
  - Beim Antippen steht dabei, was zurückgenommen wird: „Bienen sind wieder da“. Langes Drücken zeigt die letzten Schritte als Liste.
  - Gilt für alles, was man selbst tut: Tiere abgeben, abräumen, abbauen, verschieben, säen, ernten.
  - Am Computer auch Strg+Z.
  - Ist etwas nicht mehr zurückzunehmen, etwa weil schon viele Tage vergangen sind, steht der Grund da.
  - Tiere abgeben fragt vorher nach: „Die Bienen abgeben?“, mit „Behalten“ als auffälligem Knopf.
  - Danach sagt eine Meldung klar, was passiert ist, mit „Rückgängig“ direkt daneben.
- **Zu bedenken:** Am Handy ist oben wenig Platz (Punkt 136). Der Knopf kann dort erst erscheinen, wenn es etwas zurückzunehmen gibt.

### 174. Hühnerstall und alles Verschiebbare direkt verschieben (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Um den Hühnerstall zu verschieben, muss man auf „Hühner ansehen“ gehen, ganz nach unten und dort den Knopf zum Verschieben oder Ändern finden. Das ist nicht eindeutig.
- **Wunsch (David):** Oben derselbe Knopf mit den vier Pfeilen wie bei anderen Dingen. Alles, was man verschieben kann, soll man direkt verschieben können.
- **Idee (von mir, nicht im Code geprüft):**
  - Alle Dinge durchgehen, die man verschieben kann: Ställe und Gehege, Bienenkästen, Kompost, Teich, Fässer, Deko, Beete, Schuppen, Ladestation der Roboter. Überall sitzt der Vier-Pfeile-Knopf an derselben Stelle.
  - Ein Test prüft, dass keins davon den Knopf vergisst.
  - Bei Ställen nicht nur auf die Tiere tippen: Ein Tipp auf den Stall selbst öffnet das Menü des Stalls.
  - Geht Verschieben gerade nicht, ist der Knopf blass und nennt den Grund.
- **Verwandt:** Punkt 133 (Dinge einfach verschieben), Punkt 113 (Beet verschieben).
- **Hinweis:** Die Nachricht brach mit „Oh ja, das ist mir auch“ ab. Vielleicht fehlt noch etwas.

### 175. Obstbaum vor Schafen schützen: Aufgabe funktioniert nicht und bleibt stehen (Fehler, Aufgaben, Schafe und Bäume)
- **Beobachtung:** Die Aufgabe „Schafe knabbern am Obstbaum: Stamm schützen“ tut beim Antippen nichts und verschwindet auch nicht. Tippt man den Baum selbst an, gibt es dort keinen Schutz zur Auswahl. Der „Wellpappgürtel“ steht da, ist aber wohl nicht gemeint.
- **Frage:** Wie schützt man Bäume vor Schafen?
- **Antwort (nur kurz im Code gelesen, `d9298f4`, nicht ausprobiert):** Vorgesehen ist es über das Menü der Schafe, Knopf „Bäume schützen“ (`nrinde`, `85u4-schafe-ziegen.js:17` und `22`). Dann kommen Latten um den Stamm. Alternativ den Zaun so umstecken, dass kein Baum in der Weide steht. Der Wellpappgürtel ist gegen Raupen. Warum die Aufgabe nichts tut, ist nicht untersucht.
- **Idee (von mir):**
  - Die Aufgabe schützt den Baum direkt, die Figur baut die Latten sichtbar an, danach ist sie erledigt.
  - Derselbe Knopf „Stamm vor Schafen schützen“ steht auch im Menü des Baums.
  - Beim Wellpappgürtel dazuschreiben, wogegen er hilft: „gegen Raupen“.
  - Test ergänzen: Jede Aufgabe lässt sich antippen und verschwindet, wenn sie erledigt ist.

### 176. Nachbar Jonas ist nie in seinem Garten zu sehen (Verbesserung, Leben am Rand, Süddeutschland)
- **Beobachtung:** Es fühlt sich an, als wäre Jonas nie in seinem Garten. Er könnte dort ab und zu zu sehen sein. (Ob das irgendwo vorgesehen ist, wurde nicht geprüft.)
- **Idee (von mir):** Nachbarn gehen in ihrem Garten am Rand kleinen Dingen nach: gießen, ernten, in der Sonne sitzen, herüberwinken. Antippen lässt sie grüßen. Tageszeit und Wetter bestimmen, wer draußen ist. Danach die Bekannten der anderen Gärten genauso sichtbar machen.
- **Zu bedenken:** Im Paket steht, dass Jonas gegenüber wohnt und Helga nebenan. Der Nachbargarten muss zu der Person passen, die dort zu sehen ist.
- **Verwandt:** Punkt 152 (Rand lebendiger).

### 177. Mehr Zufall und Vielfalt bei Namen, Nachbarn und Tieren (Verbesserung, Inhalt, alle Regionen)
- **Beobachtung und Frage:** Heißen die Schafe immer gleich? Alle haben Helga und Jonas als Nachbarn.
- **Antwort (kurz im Code gelesen, `d9298f4`):** Ja. Tiernamen kommen der Reihe nach aus einer Liste, neue Schafe heißen also immer wie die ersten Namen darin (`nutzNamen`, `28n-nutztiere.js:22`). Die Nachbarn sind je Garten fest eingetragen, in Süddeutschland Helga und Jonas.
- **Wunsch (David):**
  - Für alle Standardnamen 5 bis 10 Varianten, zufällig gewählt.
  - Nicht nur traditionell deutsche Namen.
  - Auch Hautfarbe und Aussehen der Nachbarn sollen variieren.
  - Allgemein mehr Zufall bei Benennungen und Nachbarn.
- **Idee (von mir):**
  - Beim Anlegen eines Gartens werden Nachbarn aus einem größeren Kreis gezogen, mit eigenem Namen, Aussehen, Beruf und Lieblingsgemüse. Danach bleiben sie in diesem Garten gleich, damit man sie kennenlernt.
  - Beispiele für Süddeutschland: Helga, Aylin, Mehmet, Nadia, Jonas, Thanh, Kwame, Ivana, Giorgos, Priya.
  - Tiernamen zufällig ziehen, ohne Doppelte im selben Garten.
  - Dasselbe für alle Gärten, passend zu Ort und Jahr.
- **Zu bedenken:** Texte und Geschichte dürfen keine festen Namen enthalten und müssen für jede Person stimmen, auch grammatisch. Name, Aussehen und Rolle ohne Klischees mischen. Vorhandene Spielstände behalten ihre Nachbarn und Tiere.
- **Verwandt:** Punkt 138 (Geschichte und Bekannte), Punkt 155 (örtliche Figur).

### 178. Hängematte, Tisch mit Stühlen und Nachbarn einladen (Idee, Deko und Pausen, alle Regionen)
- **Idee (David):** Eine Hängematte wäre nett. Oder ein Tisch mit Stühlen, an den man die Nachbarn einladen kann. Vielleicht.
- **Ausbau (von mir, nicht im Code geprüft, was es davon schon gibt):**
  - **Hängematte:** zwischen zwei Bäumen oder an eigenem Gestell. Die Figur macht dort Pause, liest oder schläft, die Katze legt sich dazu.
  - **Tisch mit Stühlen:** antippen und „Nachbarn einladen“. Sie kommen, setzen sich, und man deckt mit Gerichten aus der eigenen Ernte.
  - Kleine Folge ohne Druck: Nachbarn bringen Samen mit oder erzählen etwas aus der Geschichte des Gartens.
  - Aussehen passend zur Region.
- **Verwandt:** Punkt 151 (Casita), Punkte 137 und 138 (Feste und Geschichte), Punkt 176 (Nachbarn sichtbar).

### 179. Am Tisch hinsetzen, wenn ein Stuhl danebensteht (Verbesserung, Bedienung, Deko und Pausen)
- **Beobachtung:** Klickt man einen Tisch an, kann man sich nicht daransetzen, auch wenn ein Stuhl da ist.
- **Wunsch (David):** Steht ein Stuhl direkt am Tisch, soll man auch den Tisch anklicken können, um sich hinzusetzen.
- **Idee (von mir, nicht im Code geprüft):** Das Menü des Tisches zeigt „Hinsetzen“, die Figur nimmt den nächsten freien Stuhl und sitzt zum Tisch hin. Auch Bank und Hocker zählen. Steht kein Stuhl da, bietet das Menü „Stuhl dazustellen“ an.
- **Verwandt:** Punkt 178 (Tisch mit Stühlen, Nachbarn einladen).

### 180. Restzeit an der Baustelle („noch 5 Tage“) geht unter (Verbesserung, Darstellung, alle Regionen)
- **Beobachtung:** Die Anzeige „noch 5 Tage“ geht etwas unter und ist ein bisschen klein, zum Beispiel beim Erweitern auf das Nachbargrundstück, aber auch allgemein.
- **Ausdrücklich (David):** Das heißt nicht unbedingt „größer machen“. Sie soll nur nicht so verschwinden.
- **Idee (von mir, nicht im Code geprüft):**
  - Mehr Kontrast: feste Papierfläche mit Rand und eine Akzentfarbe, statt Text auf buntem Hintergrund.
  - Ein kleines Zeichen davor, zum Beispiel Hammer oder Sanduhr, mit einem Ring, der sich füllt.
  - Sie liegt immer vor Pflanzen und Gebäuden und rückt ins Bild, wenn sie am Rand verdeckt wäre.
  - Ändert sich die Zahl oder ist der Bau fertig, bewegt sie sich kurz.
- **Verwandt:** Punkt 129 (Restzeit an der Baustelle), Punkt 169 (Vorhaben).

### 181. Schwarzer Streifen zwischen Garten und Bahndamm (Fehler, Bild, Süddeutschland)
- **Beobachtung:** Direkt am nördlichen Rand ist immer noch ein schwarzer Streifen. Der Garten geht dort nicht direkt in den Bahndamm über. Es sieht wie ein Fehler aus.
- **Idee (von mir, nicht im Code geprüft):** Den Boden der Umgebung bis unter den Gartenrand ziehen, damit keine Lücke bleibt, durch die man ins Dunkle sieht. Als weicher Übergang ein Grasstreifen oder etwas Schotter. Nach dem Erweitern des Gartens, aus allen Blickrichtungen und auch an den anderen Rändern und Gärten prüfen.
- **Verwandt:** Punkt 152 (Rand rund um den Garten), Punkt 167 (Farbe der Umgebung).

### 182. Dank der Nachbarn: Samen fühlen sich nicht wertvoll an (Verbesserung, Belohnung, alle Regionen)
- **Beobachtung:** Helga hat sich mit Samen der Buschbohne bedankt. Unklar ist, was man davon hat.
- **Fragen (David):** Sind Samen überhaupt eine Währung, hat man nicht immer genug davon? Was kann Helga einem geben, das wertvoller ist?
- **Antwort (kurz im Code gelesen, `d9298f4`, nicht ausprobiert):**
  - Nein, Samen sind keine Währung. Sie werden nicht verbraucht, säen kann man auch ohne.
  - Ein geschenktes Samentütchen kommt nur in die Samensammlung und macht besondere Sorten dieser Pflanze wählbar (`sorteFrei`, `28x-sorten.js:21`).
  - Hat man die Samen schon, bewirkt das Geschenk nichts (`85z4-nachbarn.js:45`).
  - Helga und Jonas verschenken ausschließlich Samen. In anderen Gärten sind auch Material, Schubkarren oder ein Kabel möglich.
- **Ideen für wertvollere Geschenke (von mir):**
  - Eine alte Sorte, die es nur bei Helga gibt, mit Namen und kurzer Geschichte: „Helgas Stangenbohne, seit 1962 in der Familie“. Das passt zum Ziel des Gartens, alte Sorten zu erhalten.
  - Ein vorgezogener Setzling, der sofort ins Beet kann und Wochen spart.
  - Ein Familienrezept fürs Kochbuch.
  - Ein Helfertag: Helga gießt oder jätet einen Tag mit.
  - Etwas für den Garten, das man nicht bauen kann, etwa eine alte Gießkanne oder eine Bank vom Dachboden.
  - Ein Tipp, der wirklich hilft, zum Beispiel eine Vorwarnung vor Frost.
  - Beim Schenken steht immer dabei, was es bringt: „Neu: Sorte ‚…‘ kannst du jetzt säen“. Nie etwas schenken, das man schon hat.
- **Verwandt:** Punkt 138 (Geschichte), Punkt 177 (Vielfalt der Nachbarn), Punkt 168 (Kochbuch).

### 183. Gärten vergleichen und einen Jahresrückblick teilen (Idee, neue Funktion, alle Regionen)
- **Idee (David):** Gärten vergleichen können. Man lässt sich eine Zusammenfassung des eigenen Gartens erzeugen, die man teilen kann. Vielleicht am Ende des Jahres wie der Jahresrückblick bei Spotify.
- **Ergänzung (David):** So, dass man es in die Insta-Story posten kann.
- **Ausbau (von mir, nicht im Code geprüft, was es beim Jahreswechsel schon gibt):**
  - Das Bild gibt es im Hochformat für Storys (9:16), mit Rand oben und unten, damit nichts von der App verdeckt wird. Teilen über das normale Teilen-Menü des Handys, am Computer als Datei speichern.
  - Am Jahresende ein paar bunte Karten zum Durchtippen: Ernte in Kilo, Lieblingsgemüse, seltenster Vogel, schönster Tag, größtes Missgeschick, Garten im Januar und im Sommer.
  - Zum Schluss eine Karte als Bild zum Speichern oder Teilen, in der Palette des Gartens und mit seinem Namen.
  - Zusammenfassung auch jederzeit im Gartenbuch.
  - Vergleichen freundlich halten: zwei Karten nebeneinander, keine Rangliste. Auch die eigenen Gärten und Jahre untereinander.
  - Mit Humor, zum Beispiel: „Deine Schafe haben 3 Obstbäume angeknabbert.“
- **Zu bedenken:** Das Spiel bleibt privat und kostenlos. Das Bild entsteht auf dem eigenen Gerät, es braucht kein Konto und nichts wird hochgeladen. Geteilt wird nur, was man selbst verschickt. Der echte Name steht nur darauf, wenn man es will.
- **Verwandt:** Punkt 138 (Geschichte, Bildvergleich).

### 184. Kaninchen: Nutzen ist nicht zu erkennen (Verbesserung, Tiere, alle Regionen mit Kaninchen)
- **Frage (David):** Machen Kaninchen irgendwas?
- **Antwort (kurz im Code gelesen, `d9298f4`, nicht ausprobiert):** Ja, aber wenig.
  - Ihr Mist kommt mit der Stallrunde auf den Kompost.
  - Man kann ihnen einmal am Tag Grünfutter geben, wenn es warm genug ist. Dann hoppeln sie herbei und machen Luftsprünge. Nach acht Tagen im Jahr ist das Ziel „Aus der Hand“ erreicht.
  - Eine Ware wie Eier oder Wolle geben sie nicht.
  - Daneben gibt es wilde Kaninchen, die an den Beeten fressen.
- **Idee (von mir):**
  - Im Menü und nach der Stallrunde zeigen, was sie bringen: „+ Mist für den Kompost“.
  - Verwerten Reste: Abgeernteter Salat und Möhrenkraut gehen mit einem Tipp an die Kaninchen statt auf den Kompost.
  - Mehr zum Anschauen: buddeln, putzen, sich jagen, Junge im Frühling.
  - Vor dem Anschaffen bei jedem Tier in einer Zeile sagen, was es bringt und was es an Arbeit macht. Zum Teil steht das schon da, es soll auffallen.

### 185. Stallrunde bei den Kaninchen bringt Eier (Fehler, Rückmeldung, Tiere)
- **Beobachtung:** Macht man bei den Kaninchen eine Stallrunde, bekommt man auch Eier. „Sind es Osterhasen oder was?“
- **Wahrscheinlicher Grund:** Die Stallrunde gilt im Code für alle Tiere auf einmal (`nrunde`, `alle`). Die Eier kommen dann von Hühnern oder Enten im selben Garten. Nicht geprüft. Gibt es im Garten kein Geflügel, ist es ein echter Fehler.
- **Idee (von mir):**
  - Der Knopf sagt, dass er für alle gilt: „Stallrunde bei allen Tieren“.
  - Die Meldung ordnet zu: „Hühner: 4 Eier. Kaninchen: Mist für den Kompost.“
  - Die Figur geht sichtbar von Stall zu Stall.
  - An Ostern dürfen die Kaninchen als kleiner Scherz ein buntes Ei im Gehege liegen haben.
- **Verwandt:** Punkt 184 (Nutzen der Kaninchen).

### 186. Enten im Beet: gut oder schlecht? (Verbesserung, Rückmeldung, Tiere)
- **Beobachtung:** Die Enten waren im Beet. Man erkennt nicht, ob das gut ist, weil sie Schnecken fressen, oder schlecht, weil sie das Beet zertrampeln.
- **Antwort (aus dem Code, `28n3-enten.js`, `85u3-enten.js`, nicht ausprobiert):** Beides ist möglich. Ist der Boden trocken, ist es gut: Danach ist dort fast zwei Wochen Ruhe vor Schnecken. Schlecht ist es nach Regen, dann zertreten sie den nassen Boden, und bei jungem Salat oder Kohl, den knabbern sie an. Das steht heute nur in den Regeln im Menü der Enten.
- **Idee (von mir):**
  - Die Meldung sagt gleich, was los ist: „Gut so: Die Enten fressen Schnecken im Gemüsebeet.“ oder „Oje: Der Boden ist nass, die Enten zertreten ihn.“ Bei schlecht mit Knopf „Heraustreiben“.
  - Am Beet ein kleines Zeichen, Schnecke durchgestrichen oder Fußabdruck.
  - Vor dem Hineinführen Beete grün oder rot markieren, mit Grund.
  - Klar sagen, ob man sie hineingeführt hat oder ob sie ausgebüxt sind.

### 187. Mehr Obstsorten: größerer Katalog für jede Region (Verbesserung, Inhalt, alle Regionen)
- **Frage (David):** Wie viele Sorten gibt es von jedem Obstbaum? Bei der Sauerkirsche waren es nur 2.
- **Antwort (aus dem Katalog `OSORT` ausgezählt, `d9298f4`, derselbe gemeinsame Katalog für alle Gärten):**

  | Sorten | Obst |
  |---|---|
  | 7 | Apfel |
  | 3 | Birne, Olive |
  | 2 | Sauerkirsche, Zwetschge, Feige, Zitrone, Kaki, Yuzu, Ume, Banane, Pfirsich, Maulbeere |
  | 1 | Mango, Orange, Jujube, Limette, Avocado, Kapulinkirsche |

- **Wunsch (David):** Mehr Sorten. Dafür Kataloge ansehen und für jede Region einen größeren Katalog erstellen. **Noch offen, hier wurde nichts recherchiert.**
- **Idee (von mir):**
  - Ziel etwa 5 bis 8 Sorten je typischem Baum der Region, sonst 3.
  - Quellen: Baumschulkataloge, Sortenlisten der Pomologenvereine, Landesanstalten und örtliche Entsprechungen. Alte Lokalsorten bevorzugen, passend zum Jahr des Gartens.
  - Jede Sorte mit einem spürbaren Unterschied: Reifezeit, Lagerung, Schorfanfälligkeit, Befruchtung, Geschmack, Farbe der Frucht.
  - Beim Aussuchen filtern: „robust“, „früh“, „lagert lange“, „selbstfruchtbar“.
- **Zu bedenken:** Jede Region zeigt nur, was dort wächst. Angaben belegen, wie im Projekt üblich.

### 188. Frisch gepflanzter Birnbaum ist gleich krank: Birnenschorf (Verbesserung, Erklärung und Spielgefühl, Obstbäume)
- **Beobachtung:** Der Baum war gerade gepflanzt und schon krank, mit Birnenschorf. Das wirkt traurig, weil man scheinbar nichts tun kann. Es steht nur da, ab dem 7. Oktober das Laub zusammenzurechen.
- **Fragen (David):** Warum ist er schon krank? Kann man nichts tun? Geht der ganze Baum daran ein?
- **Antwort (kurz im Code gelesen, `d9298f4`, nicht ausprobiert):**
  - Schorf entsteht im Frühjahr bei Regen und nassen Blättern, je nach Sorte unterschiedlich stark. Das junge Alter des Baums schützt nicht.
  - „Gute Luise“ ist als schorfanfällig beschrieben. Bei Äpfeln gibt es robuste Sorten wie Topaz, Rewena und Santana.
  - Laub zusammenrechen hilft fürs nächste Jahr, weil die Sporen darin überwintern.
  - Einen Baum, der daran stirbt, habe ich im Code nicht gefunden. Schorf schadet Blättern und Früchten.
- **Idee (von mir):**
  - Trost und Klarheit: „Der Baum stirbt nicht daran. Dieses Jahr gibt es weniger schöne Birnen.“
  - Jetzt schon etwas tun können: befallene Blätter abzupfen, Krone lichten, Baumscheibe freihalten.
  - Im ersten Jahr nach dem Pflanzen keinen oder nur leichten Schorf.
  - Beim Kauf anzeigen: „schorfanfällig“ oder „robust“. Dazu eine robuste Birnensorte.
  - „Krank“ durch „hat Flecken“ ersetzen, das klingt weniger schlimm.
- **Hinweis:** Das letzte Wort der Nachricht („Tonkühe“) war nicht zu verstehen.

### 189. Bauen zeigt Dinge, die es nur in anderen Regionen gibt (Fehler, Bauen und Deko, alle Regionen)
- **Beobachtung:** In Süddeutschland steht bei den Deko-Objekten eine Laterne aus Tōhoku (gesagt: „Seidenlaterne“, gemeint ist vermutlich die Steinlaterne). Dabei steht, dass man sie hier nicht bauen kann, wohl aber in Tōhoku.
- **Wunsch (David):** Was an eine Region gebunden ist, wird in den anderen Regionen gar nicht angezeigt.
- **Idee (von mir, nicht im Code geprüft):**
  - Gilt für alles, was man bauen oder kaufen kann: Deko, Möbel, Hütten, Zäune, Tiere, Hüte, Rankhilfen, auch in der Suche.
  - Was nur später freigeschaltet wird, darf weiter blass zu sehen sein, mit dem Weg dorthin.
  - Hat man in einer anderen Region etwas Besonderes, kann es höchstens als Mitbringsel auftauchen, dann aber wirklich baubar.
  - Ein Test prüft je Region, dass kein Eintrag „gibt es hier nicht“ sagt.

### 190. Bauen und Setzen vereinheitlichen: Vorschau und Bedienung (Verbesserung, Bedienung und Bild, alle Regionen)
- **Beobachtung:** Die Vorschau vom Teich könnte realistischer sein. Allgemein ist es je nach Ding verschieden: mal eine abstrakte Vorschau, mal das echte Objekt an der Maus, mal Ziehen, mal Klicken, mal ein Radius.
- **Wunsch (David):** Beim Bauen und Setzen soll überall dasselbe gelten.
- **Idee (von mir, nicht im Code geprüft):**
  - Eine gemeinsame Art für alles: Das echte Objekt hängt halb durchsichtig an Maus oder Finger. Grün heißt passt, rot heißt passt nicht, mit kurzem Grund.
  - Gleiche Schritte überall: hinziehen oder antippen, drehen, „Hier bauen“, „Abbrechen“. Was in der Größe wählbar ist, hat Griffe an den Ecken.
  - Einen Radius nur zeigen, wenn er etwas bedeutet, zum Beispiel Wurzeln, Schatten oder Reichweite, und dann mit einem Wort dazu.
  - Beim Teich: Wasser, Ufer und Pflanzen schon in der Vorschau, in der gewählten Größe.
  - Alle Bauarten auflisten, abgleichen und die Regel in `docs/stil/` festhalten.
- **Verwandt:** Punkt 133 (Verschieben), Punkt 134 (Wege), Punkt 174 (Vier-Pfeile-Knopf).

### 191. Laternen und Lampen für den Garten (Idee, Deko, alle Regionen)
- **Wunsch (David):** Laternen, Lampen oder so etwas wären schön.
- **Ergänzung (David):** Einzelne kleine Laternen zum Aufstellen wären süß: kleine Ölfackeln, ein Lagerfeuer oder Solarlichter, die von selbst angehen. Je Region unterschiedlich.
- **Hinweis:** Die Nachricht endete mit „Warum geht es nicht?“. Das bezog sich vermutlich auf Punkt 192.
- **Schon vorhanden:** eine Lichterkette, unter „Strom und Akku“ (siehe Punkt 196).
- **Dazu (von mir):** Am Lagerfeuer kann die Figur sitzen, auch mit Nachbarn (Punkt 178). Bei Regen geht es aus, bei Trockenheit bleibt es aus. Solarlichter leuchten nach trüben Tagen kürzer. Solarlichter nur in Gärten, die in der heutigen Zeit spielen.
- **Idee (von mir, nicht im Code geprüft, was es schon gibt):** Mehrere Arten je Region, die abends angehen: Weglampen, Windlichter, Lichterkette, Papierlaternen in Japan, Sturmlaterne auf Südisland, Glühbirnen in New York, Kerzen im Glas in Xochimilco. Nachts leuchten sie den Weg aus und locken Nachtfalter an. An- und ausschalten durch Antippen.
- **Verwandt:** Punkt 148 (Schmuck je Region), Punkt 189 (nur anzeigen, was es hier gibt).

### 192. Tiere anschaffen: nicht erkennbar, was geht und warum nicht (Verbesserung, Verständlichkeit, alle Regionen)
- **Beobachtung:**
  - Will man Bienen anschaffen, steht unten relativ klein, dass mehr Arten nicht in den Garten passen. Im Test waren noch gar keine Bienen da.
  - Vermutlich darf man nur eine bestimmte Menge an Nutztieren haben. Das erkennt man aber nicht.
  - Die Knöpfe sind nur ausgeblasst, und man versteht nicht, warum.
  - **Zweites Beispiel, Laufenten:** Sie ließen sich nicht anschaffen, weil man dafür einen Teich im Garten braucht. Auch das steht nur unten in der letzten Textzeile und ist nicht auf den ersten Blick zu erkennen.
- **Unklar:** Die Nachricht beginnt mit „wenn man schon Bienen hat und noch eine machen will“, danach heißt es „Ich hab noch gar keine Bienen“. Beide Fälle prüfen.
- **Idee (von mir, nicht im Code geprüft):**
  - Oben im Fenster groß die Plätze zeigen: „Tierarten: 3 von 3“, mit Bildern der Tiere, die schon da sind.
  - Der Grund steht direkt am blassen Knopf: „Kein Platz mehr für eine weitere Tierart“.
  - Tippt man trotzdem darauf, sagt eine Meldung, was hilft: „Gib erst eine Tierart ab oder vergrößere den Garten.“ (nur, was wirklich hilft)
  - Was geht, steht oben. Was nicht geht, darunter, nach Grund sortiert.
  - Voraussetzungen als kleine Liste mit Haken und Kreuz beim Tier: „Teich: fehlt noch“, „Platz: reicht“. Daneben ein Knopf, der gleich weiterhilft: „Teich bauen“.
  - Als Regel für alle blassen Knöpfe im Spiel: Der Grund ist immer direkt daneben zu lesen.
- **Verwandt:** Punkt 173 (Bienen versehentlich abgegeben), Punkt 189 (nur zeigen, was es hier gibt).

### 193. Bänke ohne Lehne haben kein Vorne und Hinten (Fehler, Logik, Sitzmöbel)
- **Beobachtung:** Bänke ohne Lehne sehen vorne und hinten gleich aus. Trotzdem unterscheidet das Spiel die Seiten und meldet, dass nach vorne kein Platz gelassen wurde. Das ergibt keinen Sinn.
- **Wunsch (David):** Was symmetrisch ist, hat auch in der Logik kein Vorne und Hinten.
- **Idee (von mir, nicht im Code geprüft):**
  - Symmetrische Sitzmöbel bekommen ein Merkmal „beidseitig“. Es reicht, wenn eine der beiden Seiten frei ist.
  - Die Figur setzt sich von der freien Seite und schaut dorthin. Sind beide frei, zur schöneren Aussicht oder zum Tisch.
  - Die Meldung kommt nur, wenn beide Seiten zugestellt sind: „Hier kommt niemand an die Bank“.
  - Gilt auch für Hocker (von allen Seiten), Baumstämme und Hängematten.
- **Verwandt:** Punkt 179 (am Tisch hinsetzen), Punkt 190 (Setzen vereinheitlichen).

### 194. Feste Obergrenze von sechs Obstbäumen ist fragwürdig (Verbesserung, Spielregel, alle Regionen)
- **Beobachtung und Frage (David):** Warum ist man auf eine bestimmte Zahl an Obstbäumen beschränkt? Hat das spielmechanische Gründe?
- **Antwort (kurz im Code gelesen, `d9298f4`):** Es ist eine feste Zahl: höchstens 6 Obstbäume, egal wie groß der Garten ist (`84b-baumplatz.js:66` und `94`, `80-panel.js:172`, `81-baum-panel.js:224`, `85k-mehr.js:22`). Eine Begründung habe ich an diesen Stellen nicht gefunden. Rechenaufwand oder Übersicht sind möglich, aber nur vermutet.
- **Auffällig:** Die Meldung „Mehr als sechs Bäume passen nicht in den Garten“ klingt nach Platzmangel, auch wenn noch Platz ist.
- **Idee (von mir):**
  - Der Platz entscheidet: Abstand, Schatten und Wurzeln. Ein größerer Garten verträgt mehr Bäume.
  - Falls eine Grenze technisch nötig ist, sie höher setzen, mit der Gartengröße wachsen lassen und ehrlich benennen.
  - Folgen statt Verbot: Viele Bäume bedeuten mehr Schatten auf den Beeten und mehr Arbeit.
- **Zu bedenken:** Geschwindigkeit am Handy mit mehr Bäumen messen. Beim Laden alter Spielstände wird die Zahl ebenfalls auf 6 begrenzt (`25-obst.js:214`), das muss mitgeändert werden.
- **Verwandt:** Punkt 192 (Obergrenze bei Tieren), Punkt 187 (mehr Obstsorten).

### 195. Komplettes Audit der Farbpalette (Auftrag, Bild, alle Regionen)
- **Beobachtung (David):** Unsicher, ob die Farbpalette wirklich überall umgesetzt ist oder ob sich wieder einzelne Dinge mit eigener Farbe eingeschlichen haben.
- **Wunsch (David):** Ein komplettes Audit. **Noch offen, hier wurde nichts geprüft.**
- **Bekannt:** Laut `AGENTS.md` stehen Farbwerte nur in `00-farbtopf.js`, Code und Pakete schreiben `TOPF.name`, nie einen Hex-Wert. Beim Nachlesen zu Punkt 188 fielen feste Hex-Werte in `00a-stil-pflanzen.js:37` auf (`laub`, `schorf` und andere). Ob das eine erlaubte Ausnahme ist, etwa für den klassischen Stil, ist nicht geklärt.
- **Idee (von mir), Umfang des Audits:**
  - **Code:** alle Hex-, `rgb()`-, `hsl()`- und Farbnamen-Werte außerhalb des Farbtopfs auflisten, auch in CSS, SVG, Schattierern und Bilddateien. Auch Stellen, die Farben umrechnen (aufhellen, mischen).
  - **Bild:** je Region, Jahreszeit, Tageszeit und Wetter Bilder machen und die Farben gegen die Palette der Region messen. Licht und Schatten dabei berücksichtigen.
  - **Ergebnis:** Liste mit Fundstelle, Farbe, nächster Palettenfarbe und Entscheidung (anpassen oder begründete Ausnahme).
  - **Dauerhaft:** Ein Test bricht ab, wenn neue Farben an der Palette vorbei dazukommen. Ausnahmen stehen in einer kurzen Liste.
- **Verwandt:** Punkt 167 (Wiesenfarbe der Umgebung), Punkt 181 (schwarzer Streifen).

### 196. Suche nach „Licht“ findet die Lichterkette nicht (Fehler, Suche, alle Regionen)
- **Beobachtung:** Wer nach „Licht“ sucht, bekommt die Lichterkette nicht angezeigt. Man hätte auf „Strom und Akku“ drücken müssen. Darauf kommt man nicht.
- **Idee (von mir, nicht im Code geprüft):**
  - Die Suche zeigt die Dinge selbst, nicht nur den Bereich, in dem sie liegen: „Lichterkette“, mit Bild und Knopf „Aufhängen“.
  - Suchwörter ergänzen: Licht, Lampe, Laterne, Beleuchtung, Leuchte, Kerze, Feuer, Abend, Nacht.
  - Braucht die Lichterkette Strom, steht das beim Treffer: „braucht Strom“, mit Knopf dorthin.
  - Lichterkette und andere Lichter auch unter Deko anbieten, nicht nur unter Strom und Akku.
  - Alles, was man bauen kann, einmal durchgehen: Findet man es mit seinem Namen und zwei, drei naheliegenden Wörtern? Als Test festhalten.
- **Verwandt:** Punkt 163 (Nistkasten über die Suche), Punkt 191 (Laternen und Lampen).

### 197. Lichterkette aufhängen: Bedienung ist unklar (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Es ist nicht erkennbar, von wo nach wo man Lichterketten hängen kann, ob nur zwischen zwei Punkten oder auch weiter, und ob man eine ganze Kette aus mehreren machen kann.
- **Ergänzung (David):** Soweit zu sehen, kann man auch nur eine einzige Lichterkette machen. Auch das ist nicht klar.
- **Offene Frage:** Wie es heute gedacht ist, wurde nicht nachgesehen.
- **Dazu (von mir):** Mehrere Lichterketten erlauben. Falls es eine Grenze gibt, sie anzeigen („1 von 3“) und den Grund nennen.
- **Idee (von mir, nicht im Code geprüft):**
  - Beim Aufhängen leuchten alle möglichen Punkte auf: Bäume, Pfosten, Hütte, Zaun, Pergola.
  - Ersten Punkt antippen, dann hängt die Kette sichtbar an Maus oder Finger und schwingt mit. Jeder weitere Punkt verlängert sie, „Fertig“ schließt ab.
  - Ein kurzer Satz dazu: „Tippe an, wo sie hängen soll. Du kannst beliebig viele Punkte verbinden.“
  - Ist ein Punkt zu weit weg, wird die Kette rot, mit Grund. Fehlt ein Punkt, bietet das Spiel einen Pfosten an.
  - Später antippen, um sie zu verlängern, umzuhängen oder abzunehmen.
- **Verwandt:** Punkt 190 (Setzen vereinheitlichen), Punkt 191 (Lichter), Punkt 196 (Suche nach Licht).

### 198. Zehn weitere Deko-Objekte für jede Region (Auftrag, Inhalt, alle Regionen)
- **Wunsch (David):** Noch mehr Deko-Optionen in allen Regionen, 10 weitere je Region. Ein Teil streng regional, ein Teil funktioniert überall. (Gesagt wurde „dicke Optionen“, gemeint ist Deko.)
- **Offen:** Wie sich die 10 aufteilen. Vorschlag (von mir): je Region 5 bis 6 streng regionale, dazu 4 bis 5 gemeinsame.
- **Ideen (von mir, nicht recherchiert und nicht gegen vorhandene Deko abgeglichen):**
  - **Überall:** Hängematte (178), Feuerstelle (191), Windspiel, Vogeltränke, Blumentöpfe in Gruppen, Holzstapel, alte Gießkanne mit Blumen, Wetterfahne, Sonnenuhr, Schaukel am Baum.
  - **Süddeutschland:** Gartenzwerg, Rosenkugel, Milchkanne, Wagenrad.
  - **Ligurien:** Terrakotta-Amphore, Bank mit bunten Fliesen, Fischernetz mit Bojen, Zitronentöpfe.
  - **Tōhoku:** Trittsteine, Wasserbecken aus Stein, Bambus-Wasserwippe, Windglöckchen.
  - **Island:** Treibholz, Steinmännchen, kleines Elfenhaus.
  - **New York:** bemalte Autoreifen, Milchkisten, Mosaik aus Scherben, Klappstühle.
  - **Xochimilco:** Weihrauchgefäß, geflochtene Matten, bemalte Tonschalen, Blumengirlande.
  - Für alle übrigen Gärten genauso.
- **Zu bedenken:** Regionale Stücke belegen und zum Jahr des Gartens passen lassen, bei religiösen Dingen behutsam. Regionales nur in seiner Region zeigen (Punkt 189). Farben aus der Palette (Punkt 195). Jedes Stück über die Suche finden (Punkt 196).
- **Schön dazu:** Jedes Stück tut eine Kleinigkeit, etwa klingt im Wind, zieht Vögel an oder die Figur benutzt es.
- **Verwandt:** Punkt 148 (Schmuck je Region), Punkte 178, 191.

### 199. Zug und Gleise sauber am runden Bildrand enden lassen (Verbesserung, Bild, Süddeutschland)
- **Beobachtung:** Die Gleise enden schon vor der Rundung am Rand der Szene. Der Zug verschwindet nicht nach und nach.
- **Wunsch (David):**
  - Fährt der Zug aus dem Bild, verschwindet er Stück für Stück.
  - Die Gleise sehen so aus, als liefen sie weiter hinaus, und werden genau an der Rundung mit abgeschnitten.
- **Idee (von mir, nicht im Code geprüft):**
  - Gleise und Bahndamm bis über den Rand hinaus bauen und alles an derselben runden Kante abschneiden, an der auch der Boden endet.
  - Der Zug wird an derselben Kante abgeschnitten, Wagen für Wagen, beim Hinausfahren und beim Hereinkommen.
  - Dieselbe Regel für alles, was den Rand kreuzt: Wege, Bäche, Zäune, Boote, Autos, auch in den anderen Gärten.
- **Zu bedenken:** Aus allen Blickrichtungen, beim Zoomen und nach dem Erweitern des Gartens prüfen. Auch Schatten und Oberleitung mit abschneiden.
- **Verwandt:** Punkt 181 (schwarzer Streifen am Bahndamm), Punkt 152 (Rand lebendiger).

### 200. Baden: nicht im Naturteich, und nicht erkennbar, wo es geht (Verbesserung, Verständlichkeit, alle Regionen)
- **Beobachtung und Frage (David):** Im Naturteich kann man nicht baden. Wo kann man überall baden? Das ist nicht erkennbar.
- **Antwort (kurz im Code gelesen, `d9298f4`, `91d-winter-wasser.js`, nicht ausprobiert):**
  - Baden: im Bach und im Kanal, wo es sie gibt, außerdem im heißen Topf.
  - Abkühlen: unter der Gartendusche (als Deko aufgestellt), am Regenspeicher, unter dem Hydranten.
  - Aufwärmen: im Dampfbad, wenn es kalt ist.
  - Der Teich fehlt in dieser Liste, dort geht es also nirgends.
  - Bach, Kanal, Dusche, Speicher und Hydrant erscheinen erst ab etwa 20 Grad im Menü. Ist es kälter, fehlen sie ohne Hinweis.
- **Idee (von mir):**
  - Im Naturteich baden, wenn er groß genug ist. Ein kleiner Teich taugt für die Füße.
  - Tippt man auf Teich, Bach, Kanal oder Dusche, steht dort immer „Baden“. Geht es nicht, steht der Grund daneben: „Heute zu kalt, ab 20 Grad“.
  - Bei der Figur eine Übersicht „Baden und Abkühlen“ mit allen Orten im Garten.
  - Beim Bauen von Teich und Dusche dazuschreiben: „Hier kann man baden“.
- **Zu bedenken:** Enten, Frösche und Pflanzen im Teich dürfen neugierig sein, sollen aber nicht darunter leiden.
- **Verwandt:** Punkt 165 (Temperaturen zu streng), Punkt 192 (Grund am blassen Knopf).

### 201. Bäume entfernen: nicht klar, wie es geht (Verbesserung, Bedienung, Obstbäume, alle Regionen)
- **Beobachtung:** Es ist nicht klar, wie man Bäume wieder entfernen, fällen oder löschen kann, zum Beispiel einen kranken Baum, den man loswerden will.
- **Antwort (kurz im Code gelesen, `d9298f4`, nicht ausprobiert):** Es geht, ist aber versteckt. Es gibt einen Löschknopf im Menü des Baums (`tDel`, `81-baum-panel.js:205`), ein kleines „×“ in der Baumliste (Zeile 222) und „… fällen“ in der Suche (`92b-suche.js:73`), dort mit Rückgängig. Die Wege heißen verschieden („roden“, „fällen“).
- **Idee (von mir):**
  - Tipp auf den Baum zeigt „Fällen“ mit Säge direkt bei den anderen Knöpfen, überall mit demselben Wort.
  - Kurze Rückfrage: „Diesen Baum fällen?“, danach „Rückgängig“.
  - Die Figur sägt sichtbar, übrig bleiben Holz und ein Stumpf, der als Sitz oder für Käfer stehen bleiben darf.
  - Bei Krankheit sagt der Baum dazu, ob Fällen überhaupt nötig ist: „Er erholt sich wieder.“
  - Junge Bäume lassen sich auch verpflanzen statt fällen.
- **Verwandt:** Punkt 173 (Rückgängig), Punkt 188 (Birnenschorf), Punkt 194 (höchstens sechs Bäume, deshalb muss man leicht Platz schaffen können).

### 202. Fortschritt im ersten Gartenjahr stärker steuern (Planung, Spielablauf, alle Regionen)
- **Wunsch (David):** Überprüfen, ob der Fortschritt etwas gesteuerter sein sollte. Ein Tutorial gibt es schon. Ob sich die Dinge eher nach und nach über das erste Gartenjahr freischalten, muss man noch genauer planen.
- **Status:** Grundsätzliche Idee, soll gemeinsam mit David geplant werden, nicht einfach umsetzen.
- **Bekannt:** Es gibt schon Stufen, die Dinge freischalten (`12d-stufen.js`). Wie gut sie über das Jahr verteilt sind, wurde nicht geprüft.
- **Ideen (von mir):**
  - Freischalten entlang der Jahreszeiten: Frühling säen und gießen, Sommer ernten, Schädlinge und Wasser, Herbst Bäume und Vorräte, Winter planen, Rezepte und Bauen. Tiere und Technik danach.
  - Immer nur eine neue Sache auf einmal, dann ein paar Tage Zeit zum Ausprobieren.
  - Neues bekommt einen Anlass: Ein Nachbar bringt es, eine Jahreszeit beginnt, eine erste Ernte gelingt.
  - Wer sich auskennt, schaltet alles frei: „Ich kenne mich aus, zeig mir alles“.
  - Als Grundlage zuerst eine Übersicht je Region: Was wird wann frei, wo ballt es sich, wo ist Leerlauf?
- **Fragen für die Planung:** Wie streng wird gesperrt? Gilt es in jedem neuen Garten wieder oder nur im ersten? Was passiert in Gärten, die im Juli beginnen?
- **Verwandt:** Punkt 138 (Geschichte und Motivation), Punkt 156 (Tutorial), Punkt 169 (Vorhaben), Punkt 192 (nicht erkennbar, was geht).
