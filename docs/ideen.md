# Sammelliste

Hier landet, was David im Gespräch einfällt oder auffällt: Fehler, Verbesserungen, neue Funktionen. **Nur gesammelt, nichts davon ist eingeplant.** In die [Roadmap](11-roadmap.md) kommt ein Eintrag erst, wenn David ihn auswählt; dann wird er hier gestrichen.

Nummern (N1, N2 …) laufen über alle Abschnitte durch und werden nicht neu vergeben.

## Fehler

| Nr. | Datum | Was passiert | Wo (Region, Gerät, Ansicht) |
|---|---|---|---|
| **N1** | 23.12. | **„Darüber“ zeigt die falsche Farbe:** Gewählt ist Blau, die acht Bilder zeigen die Jacken aber in Rosa. In „Muster“ und „Beinkleid“ ist dieselbe Jacke richtig blau. Ursache im Code: Haben Oberteil und Jacke dieselbe Farbe, weicht `overKontrast` (`50-zustand.js`) auf eine andere aus, aber nur in diesen Bildern und beim Antippen einer Jacke, nicht beim Wählen der Farbe. Zu entscheiden: Ist Ton in Ton erlaubt, oder wird überall ausgewichen? | Figur anpassen, Kleidung; Handy |
| **N2** | 23.12. | **Kopf von hinten hat eine kaputte Kontur:** Unter dem Hut fehlt rechts ein Stück vom Hinterkopf, mit gerader Kante, der Boden scheint durch. Links steht eine Haarsträhne ab. Haut und Haar sind fast gleich braun, darum wirkt es wie ein verzerrtes Gesicht. Ursache offen; zu prüfen sind alle Frisuren mit Hut in der Ansicht schräg von hinten (`qb`, `00n2-puppe-zeichnen.js`). | Zuschauen, nah herangezoomt, blauer Hut, dunkle Haut; vermutlich Ligurien; Handy |
| **N3** | 23.12. | **Beschriftung ragt über die Kachel:** „Arbeitsjacke“ und „Leinenhemd“ sind breiter als ihr Feld, „Strickjacke“ und „Hemdjacke“ stoßen an den Rand. (Auf Davids Bild zu N1 aufgefallen.) | Figur anpassen, Kleidung; Handy |
| **N4** | 23.12. | **Bank neben einem Beet lässt sich nicht antippen, das Beet nimmt den Tipp:** Aus dem Code: Die Regel „der vorderste genaue Treffer gewinnt“ (`hitAt`, `70-kamera.js`) kennt die Deko nicht. Bänke und andere Deko werden erst geprüft (`dekoPickAt`), wenn sonst nichts getroffen ist. Liegt an der Stelle auch ein Beet oder eine Pflanze, gewinnt es immer, selbst wenn die Bank davor steht. Betrifft also vermutlich jede Deko, am Rechner auch den Mauszeiger (`93a-maus-tasten.js`). | Gartenansicht |
| **N5** | 23.12. | **Beim Heranzoomen landet man ungewollt in einem Beet:** Man will nur näher ran, plötzlich ist ein Beet ausgewählt. Das verwirrt jedes Mal. Aus dem Code: `autoLevel` (`70-kamera.js`) wechselt nach dem Zoomen ab einer festen Nähe absichtlich in das Beet, das der Bildmitte am nächsten liegt, egal wie weit es weg ist. **Lösung, von David bestätigt (23.12.):** Zoomen ändert nur die Ansicht, ins Beet geht es nur durch Antippen. Zu bedenken: In der Beetansicht sind Bank, Schuppen und Haustiere nicht antippbar, das kann N4 verstärken. | Gartenansicht, Zoomen mit zwei Fingern, Mausrad oder Tasten |
| **N9** | 23.12. | **Pause im Winter im Schnee unter dem Baum, obwohl eine Bank steht:** Unter Bäumen Pausen zu machen ist in Ordnung, aber bei Schnee sollte die Figur die Bank nehmen. Ein Kollege hat sich trotzdem in den Schnee unter den Baum gesetzt. | Zuschauen oder Pause, Winter, Schnee; Bank und Baum im Garten |
| **N10** | 23.12. | **Regionale Erntebehälter:** Beim Ernten sollen je nach Region unterschiedliche Körbe, Plastikkisten, Säcke und Ähnliches benutzt werden. | Neue Idee, kein Fehler. Passt zur Regelregel, dass Dinge je Region eigene Namen und Bilder haben (E18). |

## Verbesserungen

| Nr. | Datum | Was | Notiz |
|---|---|---|---|
| **N8** | 23.12. | **Schwarz-weißer Hund soll wie auf dem Foto aussehen:** weißes Fell, schwarzer Kopf mit weißer Blesse, schwarzer Fleck auf dem Rücken, dunkle Ohren. Nur Farben, kein neues Modell. | Ohne Auftrag auf dem Branch umgesetzt (`3a0b822`, `17bc054`) und auf Davids Wunsch wieder zurückgenommen (Revert-Commits danach). Der Wunsch bleibt offen. Offen: Schnauze weiß statt dunkel; die alte Fassung in `67-hund.js` kennt keine eigene Kopffarbe. |
| **N6** | 23.12. | **Bänke und Stühle direkt an eine Wand stellen.** Vor allem die Gelbe Bank: Sie sieht von vorn und hinten gleich aus, es gibt also keinen Grund für den Abstand, den sie heute hält. | Aus dem Code: Als Platzbedarf zählt für Deko ein Kreis (`r` in `DEKO_KAT`, `dekoSpotAt`, `85m-deko.js`). Bei der Gelben Bank sind das 80 cm um die Mitte, obwohl sie nur 25 cm tief ist. Richtig wäre der echte, gedrehte Grundriss. Bei Stühlen und Bänken mit Lehne gehört die Lehne an die Wand. |
| **N7** | 23.12. | **„Gelbe Bank“ in „Buchbank“ umbenennen.** | Name steht in `DEKO_KAT` (`85m-deko.js`); der interne Schlüssel `gelbebank` bleibt wegen alter Spielstände. |

## Neue Funktionen

| Nr. | Datum | Was | Notiz |
|---|---|---|---|
