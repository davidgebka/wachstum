# Sammelliste

Hier landet, was David im Gespräch einfällt oder auffällt: Fehler, Verbesserungen, neue Funktionen. **Nur gesammelt, nichts davon ist eingeplant.** In die [Roadmap](11-roadmap.md) kommt ein Eintrag erst, wenn David ihn auswählt; dann wird er hier gestrichen.

Nummern (N1, N2 …) laufen über alle Abschnitte durch und werden nicht neu vergeben.

## Fehler

| Nr. | Datum | Was passiert | Wo (Region, Gerät, Ansicht) |
|---|---|---|---|
| **N1** | 23.12. | **„Darüber“ zeigt die falsche Farbe:** Gewählt ist Blau, die acht Bilder zeigen die Jacken aber in Rosa. In „Muster“ und „Beinkleid“ ist dieselbe Jacke richtig blau. Ursache im Code: Haben Oberteil und Jacke dieselbe Farbe, weicht `overKontrast` (`50-zustand.js`) auf eine andere aus, aber nur in diesen Bildern und beim Antippen einer Jacke, nicht beim Wählen der Farbe. Zu entscheiden: Ist Ton in Ton erlaubt, oder wird überall ausgewichen? | Figur anpassen, Kleidung; Handy |
| **N2** | 23.12. | **Kopf von hinten hat eine kaputte Kontur:** Unter dem Hut fehlt rechts ein Stück vom Hinterkopf, mit gerader Kante, der Boden scheint durch. Links steht eine Haarsträhne ab. Haut und Haar sind fast gleich braun, darum wirkt es wie ein verzerrtes Gesicht. Ursache offen; zu prüfen sind alle Frisuren mit Hut in der Ansicht schräg von hinten (`qb`, `00n2-puppe-zeichnen.js`). | Zuschauen, nah herangezoomt, blauer Hut, dunkle Haut; vermutlich Ligurien; Handy |
| **N3** | 23.12. | **Beschriftung ragt über die Kachel:** „Arbeitsjacke“ und „Leinenhemd“ sind breiter als ihr Feld, „Strickjacke“ und „Hemdjacke“ stoßen an den Rand. (Auf Davids Bild zu N1 aufgefallen.) | Figur anpassen, Kleidung; Handy |

## Verbesserungen

| Nr. | Datum | Was | Notiz |
|---|---|---|---|

## Neue Funktionen

| Nr. | Datum | Was | Notiz |
|---|---|---|---|
