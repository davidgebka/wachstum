# Design-Rückmeldungen

## Runde 1 (12.12.2026)

| # | Entwurf | Rückmeldung |
|---|---|---|
| 01 | Herbarium | Icons süß, insgesamt zu abstrakt |
| 02 | 1-Bit-Gewächshaus | zu referenziell (altes Mac OS), „zu pseudo“ |
| 03 | Riso-Zine | Farbumgang gut, aber zu „on the nose“ |
| 04 | Gartenbuch 1974 | gibt nichts |
| 05 | Feldnotizbuch | zu skeuomorph |
| 06 | Videotext | witzig, nicht die Richtung – im Hinterkopf behalten |
| 07 | Linolschnitt | grafische Stärke gut, sollte darstellerischer sein |
| 08 | Ulmer Raster | Anbaupläne und Klarheit gut |
| 09 | Abendbeet | **Isometrie gefällt sehr**; zu dunkel; bunte Kreise zu abstrakt |
| 10 | Kreuzstich | sehr süß, aber zu retro |

**Ableitung für Runde 2:** isometrisch, hell, Pflanzen als erkennbare kleine Pflanzen (etwa die Detailstufe der Herbarium-Icons), weniger „gameig“ als typische Pixel-Farmspiele (Referenzbilder des Nutzers: Richtung ja, Abstraktionsgrad etwas höher).

## Runde 2

Alle zehn Entwürfe teilen **dieselbe Pflanzengeometrie und Beet-Projektion**. Sie unterscheiden sich nur über Palette, Konturen, Schattierung, Schatten, Effekte und das UI drumherum. Das ist zugleich ein erster praktischer Test der Theme-Architektur (`02-theme-architektur.md`): Ein „Pflanzen-Künstler“ plus Theme-Parameter reicht für sehr unterschiedliche Looks.

R01 Morgentau · R02 Tusche & Aquarell · R03 Zweifarbdruck · R04 Holzstich · R05 Planungstisch · R06 Sommermittag · R07 Papierschnitt · R08 Facette · R09 Feinpixel · R10 Goldene Stunde

Fachlich korrekt für den 21. Mai dargestellt: Tomaten blühen (noch keine Früchte), Buschbohnen sind erst als Keimlinge da (Aussaat nach den Eisheiligen), Kopfsalat ist erntereif, Kohlrabi bildet die Knolle.

## Rückmeldung zu Runde 2

> „Die 10 Entwürfe sind sich alle zu ähnlich. Das sind ja im Prinzip nur Reskins.“

Das stimmt: In Runde 2 waren Kamera, Bildaufbau, Pflanzenzeichnung und Bedienung jedes Mal gleich, nur Farben und Schriften wechselten. Daraus folgt für Runde 3: Jeder Entwurf verfolgt eine **eigene Grundidee**. Er unterscheidet sich in Blickwinkel, Maßstab, Pflanzendarstellung, Informationsaufbau und Interaktion. Gemeinsam bleiben nur die Vorgaben: räumlich und isometrisch, hell, erkennbare Pflanzen, fachlich korrekt für den 21. Mai, Ausgeizen, Nachbarschaft mit Evidenzstufe, Tempo.

## Runde 3 – zehn Konzepte (Canvas-Seite „Runde 3 · Zehn Konzepte“)

| # | Konzept | Grundidee | Was es fürs Spiel bedeutet |
|---|---------|-----------|----------------------------|
| V01 | Schnittmodell | Beet als aufgeschnittener Erdblock bis 90 cm: Bodenschichten, Nmin, Wurzeln je Kultur, Wurzelraum der Tomate im Juli gestrichelt | macht Konkurrenz unter der Erde sichtbar (tief gegen flach wurzelnd) |
| V02 | Explosionszeichnung | fünf übereinander schwebende Ebenen: Pflanzen, Licht, Wasser, Stickstoff, Wurzelräume; eine Säule durch die ausgewählte Pflanze | Simulation als Schichten, die man ein- und ausblendet |
| V03 | Ganzer Garten | Miniaturwelt mit fünf Beeten, Gewächshaus, Regentonne, Kompost, Apfelbaum | Übersicht und Fruchtfolge, Beete als Orte |
| V04 | Makro | eine einzelne Tomate in Nahansicht, Geiztriebe als nummerierte Hotspots, Zuckerverteilung vorher und nachher | Handgriffe an der Pflanze als Kern des Spiels |
| V05 | Zeitstreifen | vier isometrische Momentaufnahmen (Apr, heute, Jul, Sep), darunter die kumulierte Ernte mit Prognoseband | Planung über die Saison, Nachkulturen |
| V06 | A/B-Versuch | zwei Beete nebeneinander (Ausgeizen ja/nein), 30 simulierte Wetterjahre als Punktdiagramm | das Spiel als Versuchslabor; Unsicherheit wird gezeigt |
| V07 | Holzspielzeug | Pflanzen aus Kugeln, Stäben und Scheiben auf Holzsockeln, Holztablett | eigenständige, warme Formsprache, am wenigsten technisch |
| V08 | Sonnenbahn | Bleistiftszene mit Sonnenbogen und berechneten Schatten (9/13/17 Uhr), Sonnenstunden je Feld | Licht als Planungsgröße, Vorschlag mit gerechnetem Gewinn |
| V09 | Jahresrad | Beet in der Mitte, umgeben von einem radialen Anbaukalender mit Zeiger auf heute | Jahreslauf und Lücken auf einen Blick |
| V10 | Hosentasche | drei Handy-Bildschirme: Beet mit Bottom-Sheet, Pflanze mit Hotspots, „Während du weg warst“ | Idle-Spiel für kurze Besuche, Aufgaben statt Dauerbedienung |

Die Konzepte lassen sich kombinieren, zum Beispiel V03 als Startansicht, V01 oder V02 als Ebenen-Umschalter, V04 für Eingriffe und V05 oder V09 für die Planung.

## Rückmeldung zu Runde 3

| # | Konzept | Rückmeldung | Folge |
|---|---|---|---|
| V01 | Schnittmodell | Schichtmodell gibt nichts, **Wurzeln sehen ist schön** | Wurzeln als Schnitt-Modus im Beet, kein eigenes Konzept |
| V02 | Explosionszeichnung | gibt nichts | fällt weg |
| V03 | Ganzer Garten | **mehr als ein Beet sehen: interessant** | Zoomstufe „Garten“ |
| V04 | Makro Tomate | **sehr gelungen**, soll es geben | Zoomstufe „Pflanze“ |
| V05 | Zeitstreifen | **interessant als Funktion** | Teil der Zeit-Ansicht |
| V06 | A/B-Versuch | uninteressant | fällt weg (Varianten höchstens später im Planer) |
| V07 | Holzspielzeug | nicht besonders | fällt weg |
| V08 | Sonnenbahn | **gut** | Licht-Modus; Anlass für den 3D-Kern |
| V09 | Jahresrad | **als Kreis interessant**, mit Zeitstreifen kombinieren | Zeit-Ansicht: Rad + Momentaufnahmen |
| V10 | Hosentasche | alles soll mobil funktionieren | kein eigenes Konzept, sondern Pflicht für alle Ansichten |

Grundsatzentscheidung: Die Welt ist **im Kern dreidimensional**. Gezeigt wird immer isometrisch, aber die Ansicht lässt sich drehen. Details in `04-ansichten-und-3d.md`.
