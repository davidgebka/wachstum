# 14 – Oberfläche: Bestand der Gestaltung (23.12.2026)

Ergänzt `12-interface-review.md` (Wege, Wörter, Handy). Hier geht es um die Gestaltung nach „Oberfläche v2“ und den Nutztieren. Daraus folgt der Regelentwurf [`DESIGN.md`](../DESIGN.md).

**Gemessen** mit `node tests/ui-inventar.js`: 88 Ansichten im laufenden Spiel (44 je Gerät, 1280×800 und 390×780), Süddeutschland, helles Aussehen, Testgarten am 21. Juni. **Nicht erfasst:** andere Regionen, dunkles Aussehen, Tutorial, Trocknen (gibt es in Süd nicht), Nutztiere mit Bestand, Info-Dialog, kleine Unterdialoge (Grasschnitt, Schnitt).

![Ansichten](stil/oberflaeche-bestand-1.jpg)
![Dialoge](stil/oberflaeche-bestand-2.jpg)

*Leere Vorschaubilder in Figur und Schuppen liegen am schnellen Fotografieren, nicht am Spiel.*

## Was gut ist
- **Kontrast:** kein Text unter 4,5 : 1 auf berechenbaren Flächen (ohne gesperrte und durchscheinende Teile).
- **Kein waagerechter Überlauf**, auf keinem Gerät.
- **Tippflächen:** auf dem Handy nur vier Stellen unter 44 px (F3, F4).
- **Farben** hängen fast alle an der Regionspalette; Dialogköpfe sind einheitlich.

## Vielfalt

| | im Spiel sichtbar | im Code | Vorschlag |
|---|---|---|---|
| Schriftgrößen | 19 | 39 | 6 |
| Schriftstärken | 5 | – | 3 |
| Ecken (Flächen) | 16 | 34 | 4 + rund |
| Knopfhöhen, Rechner | 27 | – | 2 |
| Knopfbauarten (Ecke, Rand, Schatten, Schrift), Rechner | 54 | – | 5, dazu Segment, Chip, Wahlkarte |
| Schatten | 8 | 28 | 3 |
| Umbruchbreiten | – | 5 | 2 |

„Im Code“ zählt Schreibweisen in `shell.html` und `js/` samt Druck und Diagrammen. Jeder sechste Text ist kleiner als 12 px (648 von 3985).

## Fehler (klein, unabhängig vom Umbau)
- **F1** Drei Kulturen ohne Farbe: In der Legende des Jahresrads stehen Endivie, Feldsalat und Phacelia ohne Farbfeld (`background:undefined`). In `STYLE…kultur` (`00a-stil-pflanzen.js`) fehlen ihre Einträge.
- **F2** Farbnamen ohne Definition: `--muted` (5 Stellen, gemeint ist `--mute`) und `--accent` (2 Stellen, eine mit Rückfallwert). Betroffen sind Weltkarte, Gartenbuch und Nutztiere: Nebentexte erscheinen in voller Schriftfarbe.
- **F3** „Obstbaum pflanzen“ im Reiter Garten wird zusammengedrückt (22 px auf dem Handy, 28 px am Rechner); es fehlt `flex:none`.
- **F4** Unter 44 px auf dem Handy: Hautfarben (34 px) und zwei Schalter (40 px).

## Auffälligkeiten
1. **„Ausgewählt“ sieht fünfmal anders aus:** schwarz (Stufen, Tempo, Dialogreiter), rosa Fläche (Seitenreiter), roter Rand (Chips, Hecke, Teich, Gesichter), grün gefüllt (Gartenbuch), grüner Rand (Wünsche).
2. **Der erste Eintrag wirkt gewählt:** In „Bauen“, „Menü“ und „Mehr“ ist je Gruppe der erste Eintrag grün, ohne Bedeutung (`.tourPick button:first-child`).
3. **Rot hat fünf Aufgaben:** Hauptknopf, dringend, ausgewählt, Fokus und die Zeile über dem Titel. In „Gartenausstattung“ stehen mehrere rote Knöpfe untereinander.
4. **Hauptknopf uneinheitlich:** mal volle Breite (Teich, Hecke, Fruchtfolge), mal rechts unten (Baum); in „Darstellung“ und im Tagebuch erst nach dem Scrollen ganz zu sehen.
5. **Gesperrtes dominiert:** Im Dialog „Aus deinen anderen Gärten“ ist im Testgarten alles Sichtbare blass mit totem Knopf. Der Knopf ist mal rosa, mal nur umrandet.
6. **„⋯“ zweimal nebeneinander:** über dem Garten für die Ansicht, in der Seitenleiste für das Menü.
7. **Reiter „Zeit“ in Gärtnern am Rechner fast leer:** Er zeigt nur, was in den anderen Reitern ohnehin unten steht. Datum und Wetter stehen doppelt (Titel und Seitenleiste).
8. **Browserteile:** blaue Regler, Kontrollkästchen und die Dateiauswahl („Choose File“) fallen aus dem Stil; daneben gibt es eigene Schalter.
9. **Sehr lange Dialoge:** Samentüten 5,5, Vorratskorb und Bauen je 4,2 Bildschirmhöhen, meist noch Unentdecktes („???“).
10. **Runde und eckige Werkzeuge** links unten ohne erkennbaren Grund (Buch und Figur eckig, Gießen und Kompost rund).
11. **Reste:** Der Dialog „Mehr im Garten“ (`ACT.czMehr`) hat keinen Knopf mehr; die CSS-Klassen `.cands`, `.czBarWrap`, `.czFoot`, `.tabs` und `.wkInfo` werden nicht mehr benutzt (vor dem Löschen prüfen).

## Reihenfolge
1. Fehler F1 bis F4.
2. Maße als CSS-Namen anlegen und alte Werte umstellen (sichtbar kaum verändert, großer Aufräumgewinn).
3. Knöpfe, Auswahl, Karten, Dialoge: je ein Schritt mit Vorher-Nachher-Bildern.
4. Verhalten (Punkte 5, 6, 7, 9): einzeln entscheiden.
5. Prüfung in die Tests aufnehmen.
