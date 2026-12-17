# 10 – Umbau für Regionen

> **Stand 17. Dezember**: Reihenfolge und neue Regionenauswahl (Tōhoku, Island, Stufe 2) stehen jetzt in `11-roadmap.md`, Spur B.

Stand: 14. Dezember 2026. Dieser Plan beschreibt, wie die App umgebaut wird, damit Regionen als Datenpakete dazukommen können, ohne dass der Code für jede Region Sonderwege braucht. Er gehört zu Phase 9 der Roadmap (`09-roadmap.md`).

## Entscheidungen

- **Startauswahl**: Süddeutschland (gibt es), **Ligurien** und **Japan**. Norddeutschland wird intern als erste Probe für den Ablauf gebaut und später nachgeliefert. Brasilien, Kenia und Kanada kommen in eine zweite Erweiterung, zusammen mit dem Umbau für Südhalbkugel und Regenzeiten.
- **Ligurien ist flach**, mit einer Trockenmauer am Rand. Keine Terrassen, kein Hang.
- **Kleidung** wird je Region freigeschaltet und kann danach in jeder Region getragen werden.
- **Haustiere gehören zum Garten.** Jeder Garten hat seine eigenen, und es müssen nicht Hunde sein (siehe R6b).
- **Alle drei Regionen sind von Anfang an wählbar.** Es gibt nichts freizuschalten.
- **Jeder Garten hat seine eigene Zeit** (Jahr, Tag, Tempo). Mit dem echten Kalender ist ohnehin überall heute.
- **Ziele**: Je nach Ziel gelten sie für alle Gärten oder nur für einen (siehe R8).

## Grundsatz

Eine Region ist ein **Datenpaket**. Der Code fragt nur noch das Paket (`REG`) und nennt keine Art, keinen Monat und kein Bauteil mehr beim Namen. Drei Regeln:

1. **Biologie ist global, Auswahl ist regional.** Kulturen, Obstbäume, Vögel und Tiere stehen je einmal in einem Katalog, mit ihren Kennwerten. Das Paket sagt, welche davon in der Region vorkommen, wie häufig, mit welchem Namen und welchen Terminen.
2. **Jahreszeiten kommen aus dem Klima, nicht aus dem Kalender.** Wann der Rasen wächst, die Igel schlafen oder das Futterhaus hängt, wird aus Temperatur und Regen der Region berechnet oder steht im Paket. Es gibt keine festen Tageszahlen mehr im Code.
3. **Der Code kennt Rollen, nicht Arten.** Die Logik fragt nach „dem Vogel, der Läuse frisst“ oder „dem Tier, das Schnecken frisst“. Das Paket sagt, wer das ist: Kohlmeise und Igel in Süddeutschland, Japanmeise und Kröte in Japan.

**Süddeutschland bleibt gleich.** Jeder Umbauschritt wird an einem festen Vergleichsstand geprüft (siehe R0). Was sich dabei ändert, muss begründet sein und im Test stehen.

---

## Was heute fest eingebaut ist

Ergebnis der Durchsicht des Codes am 14.12.:

| Bereich | Wo | Was fest ist |
|---|---|---|
| Region | `15-region.js:49` | `REG = REGIONS.sued` für alle Standorte. Kein Standort gehört zu einer Region, es gibt keine Auswahl. |
| Spielstand | `50-zustand.js` | Ein einziger Speicherplatz (`wachstum-prototyp-v1`). Garten, Figur, Ziele und Einstellungen liegen gemischt darin. |
| Wetter | `40-simulation.js:38–60` | Eine Sinuskurve für Mitteleuropa, je Standort nur verschoben (`t`) und gestreckt (`r`). Keine Sommertrockenheit, keine Regenzeit, kein Taifun, keine Südhalbkugel. |
| Wachstum | `40-simulation.js:122–145` | Reife relativ zum Normaljahr in Ulm, begrenzt auf 0,6- bis 1,6-fache Dauer. Herbstfrost wird erst ab Tag 245 gesucht, Spätfrost nur vor Tag 190. |
| Jahresgrenze | `20-kulturen.js`, `40-simulation.js` | Jede Pflanzung liegt in einem Gartenjahr (Tag 1–366). Was im Herbst gesät und im Frühjahr geerntet wird, geht nicht. In Ligurien ist das aber die Hauptsaison. |
| Kulturen | `20-kulturen.js` | `PLAN` mit festen Tagen für Ulm. Kulturen haben Ein-Zeichen-Schlüssel (21 Buchstaben belegt). |
| Obst | `25-obst.js` | Blüte und Kältebedarf relativ zu Ulm (gut). Alle Arten werfen im Herbst Laub; immergrüne Bäume (Zitrone, Olive) gibt es nicht. |
| Feste Tage | 29 Dateien | Rund 330 feste Tageszahlen: Futterhaus (Tag 305–90), Mähsaison, Brutzeit, Schmetterlinge, Rasenfarbe, Musikstimmung, Winterfest und mehr. Am meisten in `45-baum.js` (78), `40-simulation.js` (38), `80-panel.js` (25) und `66-getier.js` (24). |
| Tiere | `41-schaeden.js`, `62-tiere.js`, `66-getier.js`, `67-hund.js` | Katzen, Igel, Schnecken und Schmetterlinge fest. Logik hängt an Vogelschlüsseln (`'amsel'`, `'meise'`). |
| Strom | `46-strom.js:9` | Monatsertrag (PVGIS) nur für Ulm. |
| Hütte | `28-schuppen.js`, `60b-schuppen.js` | Baukasten mit Holz, Blech, Mauerwerk; ohne regionale Stile und Vorgaben. |
| Garten | `30-garten.js:13` | Ein Standardgarten (`G0`) mit Apfel, Zwetschge und süddeutschen Beeten. |
| Figur | `50-zustand.js:3–16`, `64-figur.js:294ff` | Kleidung als feste Listen. Hüte kommen schon mit Zielen (`HATGOAL`); darauf lässt sich aufbauen. |
| Texte, Klang | `64-sprueche.js`, `92-klang.js`, 19 Dateien | Eisheilige, Amsel, Igel, Kuckuck, Kirchenjahr in Texten und Klängen. |
| Regeln | `43-hecke.js`, `20-kulturen.js` | Heckenschnitt nach dem Bundesnaturschutzgesetz, Stickstoff nach der Düngeverordnung (DüV). Beides gilt nur in Deutschland. |

---

## Umbauschritte

Die Schritte bauen aufeinander auf. Nach jedem Schritt läuft das Spiel wie vorher, mit Süddeutschland als einziger Region. Erst ab R9 kommen neue Inhalte.

### R0 – Vergleichsstand und Inventur (klein) · umgesetzt
**Stand 14.12.:** `tests/regionen.spec.js` vergleicht Wetter je Monat, Reife, Erträge, Wasser, Obst und Vogelgäste für Ulm, Hamburg, Freiburg und Wien in den Jahren 2026 bis 2028 mit `tests/vergleich-sued.json` (über `__api.vergleich`). Neu schreiben nur mit Begründung: `VERGLEICH_NEU=1 npx playwright test regionen.spec.js`. Die Inventur steht in `10b-feste-tage.md` (305 Stellen, Spalte „Art“ wird in R5 ausgefüllt).

- **Vergleichsstand**: Für vier Standorte und drei Jahre werden Wetter (Summen je Monat), Reifetermine, Erträge, Stickstoff, Tiergäste je Tag und die Aufgabenliste als Datei gespeichert. Ein neuer Test vergleicht nach jedem Schritt dagegen.
- **Inventur der festen Tage**: Jede der rund 330 Stellen kommt in eine Liste und wird einer Art zugeordnet:
  - **Biologie**: hängt am Klima (Rasenwachstum, Laubfall, Brutzeit, Schneckenzeit).
  - **Brauch oder Regel**: hängt an Menschen (Futterhaus ab November, Heckenschnitt nach Gesetz, Winterfest im Oktober).
  - **Bild und Klang**: Rasenfarbe, Musikstimmung, Vogelrufe.

  Die Liste wird die Arbeitsliste für R5.

### R1 – Spielstand teilen: Profil und Gärten (mittel) · umgesetzt
**Stand 14.12.:** `12-profil.js`. Das Profil (`wachstum-profil`) hält Figur, Einstellungen, Tour, Modus und die aktive Region und gilt vor dem Garten. Der Garten von Süddeutschland bleibt unter dem alten Schlüssel `wachstum-prototyp-v1`, andere Regionen speichern unter `wachstum-garten-<region>`. Profilfelder stehen weiter auch im Garten, damit ältere Versionen den Stand lesen können. Ziele und Haustiere ziehen erst mit R8 und R6b um.

Jede Region bekommt ihren **eigenen Garten**. Was zur Person gehört, liegt im **Profil**.

| Profil (für alle Regionen) | Garten (je Region) |
|---|---|
| Figur, freigeschaltete Kleidung, Name | `GARD`, Eingriffe, Baumeingriffe, Vorfrucht, Verlauf |
| Einstellungen (Ton, Musik, Lautstärke, Folgen, Kleidung nach Wetter) | Jahr, Tag, Tempo, Tagebuch, gemessenes Wetter |
| Tour, gesehene Version, aktive Region | Samentüten, Gartenziele, Vogelbuch, Rezepte |
| Ziele für Können (siehe R8) | Haustiere (`GARD.pets`, siehe R6b) |

- Speicher: `wachstum-profil` und `wachstum-garten-<region>`.
- **Übernahme**: Ein alter Spielstand wird einmalig in das Profil und den Garten `sued` aufgeteilt. Dafür gibt es einen Test mit einem alten Spielstand.
- Export und Import (`86-tagebuch.js`) speichern einen Garten oder alle Gärten samt Profil.
- `sanData` prüft Garten und Profil getrennt.

### R2 – Region aktiv machen (klein bis mittel) · umgesetzt
**Stand 14.12.:** `14-regionen.js` (Rahmen), `15-region-sued.js` (Paket mit `loc0`), `15-region.js` (aktive Region `REGK`/`REG` aus dem Profil, unbekannte fällt auf Süddeutschland zurück). Jeder Standort hat `reg`, die Standortauswahl zeigt nur die Standorte der aktiven Region (`regLocs`), ein Garten mit fremdem Standort bekommt `loc0`. `switchRegion(k)` speichert, schreibt die Region ins Profil und lädt neu. Eine Auswahl in der Oberfläche kommt mit R8.

- Die Pakete kommen in eigene Dateien: `14-regionen.js` (Rahmen, Hilfen, `REGIONS = {}`), `15-region-sued.js`, später `15-region-lig.js` und `15-region-jp.js`. Die Reihenfolge stimmt, weil der Bau die Dateien alphabetisch zusammensetzt.
- Jeder Standort in `LOCS` bekommt `reg`. `REG` ergibt sich aus dem Standort des aktiven Gartens.
- **Region wechseln heißt Seite neu laden.** Die aktive Region wird im Profil gespeichert, dann lädt die Seite neu, mit einem kurzen Übergangsbild. Das erspart es, alle Bilder, Tiere und Bauteile im laufenden Betrieb umzubauen. Ein Wechsel ohne Neuladen kann später kommen.
- Die Standortauswahl im Gartenbau (`84-gartenbau.js`) zeigt nur die Standorte der aktiven Region. Die Region selbst wählt man an einer neuen Stelle („Gärten“, siehe R8).
- Hamburg, Berlin, Köln und Leipzig bleiben bei Süddeutschland, bis Norddeutschland kommt. Dann ziehen sie um.

### R3 – Klima aus Monatswerten (groß) · Generator und Daten umgesetzt
**Stand 14.12.:** `39-klima.js` erzeugt das Beispielwetter aus zwölf Monatswerten (`tx`, `tn`, `pr`, `rd`, `et`, `rh`, dazu `storm` für Taifune). Die Stützwerte werden so angepasst, dass jedes Monatsmittel genau herauskommt. Die Temperatur hat Wetterlagen, die ein paar Tage anhalten. Ein Standort mit `clim` nutzt den neuen Generator, gemessenes Wetter von Open-Meteo legt sich wie bisher darüber.
- **Abweichung vom Plan**: Die bisherigen Standorte rechnen weiter mit der Kurve, damit der Vergleichsstand aus R0 genau gleich bleibt. Ein Test zeigt, dass Ulm mit Monatswerten Erträge in denselben Spannen bringt (`__api.ulmMonat`). Süddeutschland kann also später umziehen, mit neu geschriebenem Vergleichsstand.
- **Neue Standorte** (Region schon eingetragen, wählbar erst mit den Paketen): Genua, Sanremo, La Spezia (`lig`), Tokio, Kyōto, Kanazawa (`jp`).
- **Daten**: Open-Meteo-Archiv (ERA5, 2011–2020). ERA5 überschätzt den Sommerregen in Genua (58 statt 27 mm im Juli) und unterschätzt die Stadtnächte in Tokio (um 3 °C). Für diese beiden gelten deshalb die Klimamittel der Wetterdienste (aus den Klimatabellen der deutschen Wikipedia: JMA 1981–2010 für Tokio, Hong Kong Observatory für Genua); ET0 und Feuchte bleiben ERA5.
- **Noch zu prüfen**: Sanremo und Kyōto sind ungeprüft. In Kyōto liegen die Sommerhöchstwerte wohl um 2 °C zu niedrig (JMA nennt um 33 °C im August). Die Taifun-Wahrscheinlichkeiten sind grob geschätzt.
- **Noch offen**: Taifune bringen bisher nur Regen (`WX.storm` markiert die Tage). Ihre Wirkung im Modell steht seit R6 (Teil 1) in „R6“: Pflanzen knicken, Gegenmaßnahme anbinden; Obst fällt noch nicht. Tramontana und Wind fehlen noch.

Das Wetter wird nicht mehr aus einer Kurve gebaut, sondern aus **zwölf Monatswerten je Standort**:
- Höchst- und Tiefstwert, Regenmenge, Regentage, ET0, feuchte Stunden, Streuung der Temperatur.
- Der Generator glättet die Monatswerte zu Tageswerten. Regentage werden mit der Wahrscheinlichkeit aus den Regentagen gezogen, die Menge so, dass die Monatssumme stimmt.
- **Trockenphasen und Ereignisse** stehen im Paket statt fest im Code:
  - Süddeutschland: Sommertrockenheit, Spätfrost um die Eisheiligen.
  - Ligurien: trockener Sommer, Starkregen im Oktober und November, Tramontana.
  - Japan: Pflaumenregen (Tsuyu, Juni bis Mitte Juli), Taifun (August bis Oktober, Wahrscheinlichkeit je Monat), schwüle Nächte.
- **Ereignisse wirken im Modell**: Starkregen schwemmt Stickstoff aus und verschlämmt Saat. Ein Taifun bricht Stangen und Pflanzen (es gibt eine Gegenmaßnahme: anbinden, abdecken) und lässt Obst fallen. Wind trocknet aus.
- **Kalibrieren**: Für Ulm werden die Monatswerte so gewählt, dass der neue Generator dieselben Mittel und Streuungen liefert wie der alte. Der Vergleich aus R0 zeigt das.
- **Quellen**: DWD-Klimamittel 1991–2020 für Deutschland. Für Genua, Sanremo, La Spezia, Tokio, Kyōto und weitere Orte rechnen wir die Monatswerte einmal selbst aus dem Open-Meteo-Archiv (ERA5, 1991–2020) und vergleichen sie mit den Klimamitteln der Wetterdienste (Aeronautica Militare, JMA). Die Werte werden mitgeliefert, nicht live geladen.
- Der Rest bleibt: Sonnenstand aus der Breite, Schnee aus Temperatur und Regen, echtes Wetter von Open-Meteo.
- Die Südhalbkugel ist erst in der zweiten Erweiterung dran. Monatswerte können sie aber schon jetzt abbilden, nur der Kalender (R5) braucht dann noch Arbeit.

### R4 – Wachstum über Wärmesumme und über den Jahreswechsel (groß)
**Stand 14.12.:** in drei Stücke geteilt.
- **R4a · umgesetzt**: Die Reife lief schon über die Wärmesumme gegenüber dem Ulmer Normaljahr. An Standorten mit Monatswerten ist die Spanne jetzt 0,4- bis 2-fach statt 0,6- bis 1,6-fach (in Ulm greift die alte Grenze beim Feldsalat im Herbst, sie bleibt dort). Spät- und Frühfrost trennt `frostSplit()`, die Mitte des wärmsten Abschnitts aus den Monatswerten, statt Tag 190 und 245. **Hitzestress** (`HEAT`, `heatDmg` in `40-simulation.js`): An Tagen über der Schwelle fallen Blüten ab oder die Pflanze schießt (Tomate 34 °C, Bohne 32, Gurke, Zucchini und Kürbis 35, Salat und Radieschen 29, Spinat 27, Feldsalat 25). Gilt vorerst nur an Standorten mit Monatswerten, Süddeutschland folgt mit dem Umzug auf Monatswerte. Test: In Kyōto kostet Hitze Tomaten, in Ulm nichts.
- **R4b · Entwurf, kommt mit den ersten Winterkulturen**: Der Beetplan ist eine Jahresvorlage, die sich jedes Jahr wiederholt. Eine Pflanzung über den Jahreswechsel (Knoblauch, Saubohne, Winterzwiebel, Wintersalat) wird deshalb ein **Paar aus einer Vorlage**: Herbstteil (Pflanztag bis 366, wächst, keine Ernte) und Winterteil (Tag 1 bis Ernte, mit Alter und Wärmesumme ab dem Pflanztag des Vorjahres; für den Vorjahresteil zählt das Normaljahr). `mkPhase` erzeugt beide Teile, `fixOverlap`, `newYear`, Pflanzenbild, Panel, Editor (Feld belegt bis zur Ernte) und Fruchtfolge (zählt im Erntejahr) lernen das Paar. Weil es heute keine Kultur dafür gibt, wird R4b zusammen mit den ersten Winterkulturen gebaut und getestet.
- **R4c · Entwurf, kommt mit den Obstbäumen von Ligurien**: `OBST` bekommt `ever: 1` für immergrüne Arten (Zitrone, Olive). Dann gibt es keinen Laubfall im Bild und keine Winterruhe im Modell, dazu eine Frostgrenze je Art (Zitrone um −3 °C, Olive um −8 °C), darunter Schaden an Holz und Früchten, und Vlies oder Kübel als Gegenmaßnahme. Ernte im Winter (Zitrone, Olive im November). Wird mit den Bäumen des Pakets gebaut.

- **Wärmesumme statt Ulmer Termin**: Für jede Kultur wird einmal aus dem heutigen Ulmer Normaljahr ausgerechnet, wie viel Wärme sie bis zur Reife und bis zum Ende braucht (`gdd`). Dann reift sie überall nach ihrer Wärme. In Ulm ändert sich dadurch nichts. Die Grenze 0,6 bis 1,6 fällt weg oder wird weiter.
- **Hitze**: Ab einer Höchsttemperatur je Kultur gibt es Hitzestress, etwa bei Tomaten (Blüten fallen ab über rund 32 °C), Salat (schießt) und Spinat. In Ligurien und Japan ist das wichtig, heute spielt es kaum eine Rolle.
- **Über den Jahreswechsel**: Eine Pflanzung kann im einen Jahr beginnen und im nächsten enden. Das betrifft Knoblauch, Saubohnen, Winterzwiebeln, Wintersalat, Feldsalat und Erdbeeren in Süddeutschland, und in Ligurien und Japan fast den ganzen Winteranbau. Umsetzung: Termine bekommen einen Jahresversatz, und die Übergabe ins neue Jahr (`CARRY`) nimmt laufende Pflanzungen mit, nicht nur den Stickstoff.
- Frost: Spät- und Frühfrost werden aus dem Wetter gesucht, ohne die festen Grenzen bei Tag 190 und 245.
- Obstbäume: Blüte und Kältebedarf funktionieren schon so. Dazu kommen **immergrüne Bäume** (kein Laubfall, frostempfindlich) für Zitrone und Olive.

### R5 – Jahreszeiten-Kalender statt fester Tage (groß, aber gleichförmig)
**Stand 14.12.:** `47-jahreszeiten.js` hat `SEAS()` (alle Namen des aktiven Standorts, je Standort gemerkt), `seas(name)` und `seasonAt(d)` (`win`, `spr`, `sum`, `aut`). Jeder Name hat einen Ulmer Wert und eine Art: `s` (Frühjahr, wandert mit dem Frühlingsbeginn, Tagesmittel dauerhaft über 8 °C), `m` (Sommer, wandert mit dem Höchstwert der Monatswerte, wie `frostSplit`), `a` (Herbst, wandert mit dem Herbstende) und `x` (Brauch und Regel, bleibt auf den süddeutschen Zahlen; `REG.seas = { name: tag }` hat vor allem Vorrang). Bezug ist `KLIMA.ulm`, die Verschiebung ist auf 60 Tage begrenzt. Ohne `clim` liefert jeder Name genau die alte Zahl, der Vergleichsstand bleibt gleich. Umgestellt sind etwa 100 Zeilen in 28 Dateien (Tiere, Wiese und Rasenfarbe, Hecke, Teich, Strom, Baumpflege, Panel, Bild und Klang). Die Inventur in `10b-feste-tage.md` hat die Art je Zeile.
- **Bleibt**: Schleifengrenzen und Jahreslängen, Stadien der Pflanzenbilder (schon nach Entwicklungstag aus der Wärmesumme), das Obstmodell in `45-baum.js` (Schorf, Wickler, Laubfall, Kältebedarf; kommt mit dem Obstpaket), die alte Kurve für Süddeutschland und die Zahlen in den Testhilfen.
- **Noch offen**: Die Eisheiligen, Futterhaus, Heckenschnitt, Winterfest und Jahresabschluss stehen als `x` noch auf den süddeutschen Zahlen, das Regionen-Paket setzt sie. Für Südhalbkugel und Gegenden ohne kalten Winter (Frühling schon am 1. Januar) braucht der Kalender noch Arbeit: Ereignisse über den Jahreswechsel hinaus werden auf 1 bis 366 gekappt. **Kalibrieren mit den Paketen**: In Genua liegt das Tagesmittel fast das ganze Jahr über 8 °C, die Verschiebung stößt an die Grenze von 60 Tagen. Dann beginnt etwa die Brut Mitte Februar, was zu früh sein dürfte. Die Pakete Ligurien und Japan sollten die wichtigsten Namen (Brut, Mähen, Laub, Igelschlaf) über `REG.seas` selbst setzen, mit Quelle.
- Test: `regionen.spec.js` prüft, dass Ulm jeden Namen als alte Zahl liefert und dass in Genua und Tokio der Frühling früher beginnt, alle Werte zwischen 1 und 366 liegen und Brauch und Regel nicht wandern.
Ein Objekt `SEAS` wird je Garten und Jahr berechnet und ersetzt die festen Tageszahlen aus der Inventur (R0):
- **Aus dem Klima**: Beginn und Ende der Vegetation (Tagesmittel dauerhaft über 5 °C), letzter und erster Frost, Laubfärbung und Laubfall, Rasenwachstum, Brutzeit, Zeit der Schnecken, Schmetterlinge und Bienen, Igelschlaf.
- **Aus dem Paket (Brauch und Regel)**: Futterhaus, Winterfest, Schnittregeln (in Deutschland Heckenschnitt nach § 39 BNatSchG, in Ligurien und Japan andere oder keine), Feste.
- **Bild und Klang**: Rasenfarbe, Laubfarben, Musikstimmung und Vogelrufe lesen eine Jahreszeit aus `SEAS` (`win`, `spr`, `sum`, `aut`), zum Beispiel über `seasonAt(d)` statt `d < 80 || d > 340`.

Vorgehen: Datei für Datei, nach der Liste aus R0. Für Süddeutschland liefert `SEAS` genau die heutigen Zahlen, der Vergleich aus R0 bleibt also gleich. Das ist viel Arbeit, aber gleichförmig, und lässt sich gut in kleine Stücke teilen.

### R6 – Rollen statt Arten (mittel)
**Stand 14.12. (Teil 1):**
- **Vogelrollen**: Im Paket hat jede Art `ro` (Liste) und bei Bedarf `pl` (Mehrzahl für Sätze). Süddeutschland: Amsel `wurm`, `beere`; Kohlmeise `laus`; Star, Mönchsgrasmücke und Gimpel `beere` (die beiden letzten, weil die Hecke sie schon als Beerenesser kennt); `kohl` und `nektar` hat niemand. Hilfen in `15-region.js`: `roleBird`, `hasRole`, `roleKey`, `roleName`, `rolePl`, `rolePls`. Umgestellt: `66-getier.js` (Würmersucher, Nistkasten-Vogel, Tippzeile), `43-hecke.js` (Beerenesser), Sätze mit Art im Panel, Baumpanel, Vogelscheuche und bei den Zielen („Meisenfamilie“ kommt aus `rolePl('laus')`). Fehlt eine Rolle im Paket, gelten Amsel und Meise als Rückfall. Die Vogelbuch-Schlüssel (`amsel`, `meise`) bleiben die Art-Schlüssel.
- **Wildtiere**: Paketfeld `fauna`, bisher nur `schnecke` (`k` = Zeichnung, `n`, `pl`, `a`/`d` = Artikel, `t` = Tippzeile). Der Spielstand-Schlüssel `st.hedgehog` bleibt; er heißt jetzt „Schneckenfresser eingezogen“. Weitere Rollen nur vorgesehen: `bestaeuber`, `nachtlicht` (Glühwürmchen), `mauer` (Eidechse, Gecko), `laut` (Zikaden).
- **Katzen** stehen im Paket (`cats`), `41-schaeden.js` liest `REG.cats` (ohne Eintrag kommt nur Mimi). **Schädlinge**: Es gibt keine Liste mit Saison als Daten (nur `SLUG` und Verwandte in `40-simulation.js`, an die Kultur gebunden); `pests` ist im Rahmen vorgesehen, wandert mit dem ersten Paket, das eigene Schädlinge braucht.
- **Sturmschaden**: Am ersten Tag eines Sturms (`WX.storm`) verlieren Tomate, Bohne, Zucchini, Kürbis und Gurke (`STORMK`) 0,15 bis 0,35 im `dmg`-Feld, je nach Alter (ab 14 Tagen nach der Pflanzung, volle Größe ab 70 Tagen). Ein Beet, das in den fünf Tagen davor angebunden wurde (Handgriff `tie`, wie Vlies in Panel, Aufgabenliste und Cozy-Modus), verliert nur ein Fünftel davon. In Süddeutschland gibt es kein `WX.storm`, dort ändert sich nichts. Test: `regionen.spec.js`.
- **Affen**: Nicht gezeichnet, nicht eingebaut. Im Paket-Rahmen (`14-regionen.js`) ist `guests` vorgesehen (wilde Gäste mit Schaden und Gegenmaßnahme, Japanmakak: Netz oder Zaun); Umsetzung mit dem Japan-Paket.
- **Text für die Pakete** (nennen die Art noch fest, weil Artikel, Fall oder Satz nicht passen): Sprüche in `64-sprueche.js` (`net`, `nest`, `slug`, `pile`, `th_bird`, `th_cat`, `th_win`), „Laubhaufen für den Igel“ und „Stachliger Gast“ in Panel und Zielen, `85-spass.js` (Laubhaufen, Läuse), Hecke und Wasserschale („Amsel, Rotkehlchen und Grasmücke“), Tippzeilen von Rotkehlchen und Kohlweißling in `66-getier.js`, Vogelstimmen in `92-klang.js` (je Art).
- **Noch offen**: Vogelbilder für Möwe, Krähe, Taube, Bülbül (Bauplan `BIRD`); Sturm an Obstbäumen (Früchte fallen ab, `45-baum.js` hat nur Wickler-Fallobst, das Obstmodell kommt mit dem Obstpaket); Stangen brechen als sichtbares Bild; Wind in Ligurien (Tramontana); Schädlinge je Region (`pests`); Rolle `kohl` und `nektar` ohne Verhalten, bis ein Paket sie besetzt; `guests` (Affen).
- **Vögel**: Jede Art im Paket bekommt Rollen: `laus` (frisst Läuse, nimmt den Nistkasten), `wurm` (sucht im Rasen), `beere` (pickt Beeren und Kirschen), `kohl` (frisst Kohlblätter, wie die Braunohrbülbül in Japan), `nektar`. Die Logik in `66-getier.js` (heute `'amsel'` und `'meise'`) fragt nach Rollen.
- **Vogelbilder**: Der Bauplan `BIRD` braucht neue Körperformen, die mehrere Regionen nutzen: Möwe (Ligurien), Krähe (Japan, Ligurien), Taube (alle), Bülbül (Japan).
- **Wildtiere**: Rollen `schnecke` (Igel in Süddeutschland und Ligurien, Kröte in Japan), `bestaeuber`, `nachtlicht` (Glühwürmchen in Japan im Juni), `mauer` (Mauereidechse und Gecko an der ligurischen Trockenmauer), `laut` (Zikaden).
- **Schädlinge und Schäden** (`41-schaeden.js`): Liste je Region mit Saison und Stärke, gleiche Darstellung wie heute (Schaden sichtbar, Gegenmaßnahme dabei). Neu zum Beispiel: Wildschwein in Ligurien (Gegenmaßnahme Zaun), Krähen und Kohlweißlinge in Japan.
- **Katzen**: Fellmuster und Charaktere je Region (Japan: dreifarbige Mike-Katze und Stummelschwanz, Ligurien: Straßenkatzen aus der Nachbarschaft).
- **Haustiere** haben einen eigenen Schritt, R6b.

### R6b – Haustiere je Garten (mittel)
**Stand 14.12.:** Rahmen steht. `16-haustiere.js` (Tierarten als Daten `PETSP`, Prüfung, Übernahme alter Stände), `67-haustiere.js` (eigene Katze, Reiter „Haustiere“), Hund weiter in `67-hund.js`. `GARD.pets` ist eine Liste mit höchstens drei Tieren `{ sp, n, … Aussehen }` (Hund: `fur`, `size`, `ears`; Katze: `fur`). Je Art gibt es ein Höchstmaß: Hund einmal, Katze zweimal. `GARD.dog` bleibt als Spiegel des ersten Hundes (oder `false`), damit alte Stände und Versionen weiter lesen; ein alter Stand mit `dog` wird zu `pets = [Hund]`, `dog === false` zu `[]`, fehlende Angabe zum Startgarten des Pakets. Das Paket sagt in `pets: { arten, start }`, was man aufnehmen kann und wer im Standardgarten lebt (Süddeutschland: Hund und Katze, Start ein Hund, Vergleichsstand unverändert). Der Reiter „Haustiere“ im Charaktermenü zeigt je Tier Vorschau, Name und Aussehen, mit Aufnehmen und Abgeben; der erste Hund behält seine Bedienelemente (`#dogName`, `data-dk`).
- **Eigene Katze** (Wirkung in `41-schaeden.js`): Nachbarskatzen kommen an 20 % weniger Tagen (Faktor 0,8 auf die Besuchswahrscheinlichkeit, Revier; zwei Katzen zählen wie eine). Sie selbst scharrt an etwa 1 von 80 Tagen der Scharrzeit in frischer Saat (ein- bis zweimal im Jahr), hinterlässt keinen Haufen, keine Minuspunkte. Beide Werte sind Größenordnungen, noch zu prüfen.
- Bis zu drei Tiere laufen sichtbar im Garten (Hund und bis zu zwei Katzen). Der Hund verjagt nur Nachbarskatzen.
- **Noch offen**: Weitere Arten (Kaninchen, Landschildkröte, Nashornkäfer, Goldfische) stehen nur als Kommentar in `16-haustiere.js`; Rassen je Region; Pflege-Aufgaben der Tiere; die eigene Katze scheucht keine Vögel und reagiert nicht auf Nachbarskatzen; Tiere im Garten-Info-Panel (`faunaCard`) fehlen; Ziele und Profil ziehen mit R8 um.

Heute gibt es genau einen Hund (`GARD.dog`, `67-hund.js`). Der Hund liegt schon im Garten und nicht bei der Figur, das passt zur Entscheidung. Er wird zu einem **Rahmen für Haustiere**:
- `GARD.pets` ist eine Liste mit **höchstens drei Tieren** (entschieden; kann später erweitert werden). Ein alter Spielstand bringt seinen Hund als erstes Tier mit, „kein Hund“ wird zur leeren Liste.
- **Eine Tierart** bringt mit: Zeichnung und Posen, wie sie sich bewegt (läuft frei, bleibt im Gehege, sitzt im Terrarium oder im Teich), Aussehen zum Einstellen, Pflege-Aufgaben und ihre **Wirkung im Modell**, mit Quelle wie bei den Wildtieren. Der Hund behält seine heutigen Wirkungen: verjagt Katzen, gräbt, gelbe Flecken.
- Das **Paket** sagt, welche Tierarten und Rassen es in der Region gibt und welches Tier im Standardgarten lebt.
- Der Reiter „Hund“ im Charaktermenü wird zu „Haustiere“, mit Hinzufügen, Abgeben und Aussehen je Tier.

Vorschläge für den Start (Haustiere, die man in der Region wirklich hält):

| | Süddeutschland | Ligurien | Japan |
|---|---|---|---|
| Hund | wie heute | Volpino, Lagotto | Shiba |
| Katze (eigene) | ja: jagt Mäuse, scharrt selbst | ja | ja, auch Mike-Katze |
| Weiteres | Kaninchen im Gehege (frisst Grasschnitt und Möhrenkraut, Mist für den Kompost), Landschildkröte | Landschildkröte (frisst Salat und Löwenzahn, überwintert eingegraben) | Nashornkäfer im Terrarium (in Japan ein beliebtes Sommertier der Kinder), Goldfische im Teich |

**Affen** (entschieden am 14.12.): kein Haustier, sondern **wilde Gäste wie die Katzen**. In Japan holen sich Japanmakaken auf dem Land Obst und Gemüse aus den Gärten (sichtbarer Schaden, Gegenmaßnahme Netz oder Zaun). In Brasilien kommen später Weißbüschelaffen an den Obstbaum. Gehören zu R6 (Wildtiere und Schäden je Region).

### R7 – Bild und Klang je Region (mittel bis groß)
**Stand 14.12.:** Rahmen und erste Bauteile stehen; Süddeutschland ist im Bild, im Klang und in der Simulation unverändert (Vergleichsstand grün). Alles liest aus dem Paket (`REG`, Felder siehe `14-regionen.js`), fehlt ein Feld, gilt das von Süddeutschland (`regF`).
- **Hütte** (`shed`, `28-schuppen.js`, `85g-baukasten.js`): erlaubte Wände, Dächer, Eindeckungen, Türen, Fenster und Farben, dazu `kit` als Startschuppen. Der Baukasten zeigt nur Erlaubtes; ein gespeicherter Schuppen mit nicht erlaubtem Teil fällt in `sanKit` (also auch in `sanGard`) auf den Paket-Standard zurück. Neu im Katalog: die Eindeckungen `ziegel` (Mönch- und Nonnenziegel) und `kawara`.
- **Einfassung** (`edge`, neues Modul `60c-einfassung.js`): Süddeutschland `'keine'` (heute steht dort nichts). `trockenmauer` (drei Lagen Bruchstein und Deckplatten, etwa 0,7 m) und `bambus` (Stangen mit Querstangen und Bindungen, etwa 1 m) laufen auf einem Erdstreifen 0,28 m außerhalb des Rasens, auf Seiten mit Hecke fehlen sie, Seiten zur Kamera werden durchscheinend. `holzzaun` hat noch kein Bild.
- **Boden, Wege, Rasen** (`ground`): Erdtöne der Beete, Wegbelag, Rasenfarben je Jahreszeit; die Werte von Süddeutschland sind nur umgezogen.
- **Hintergrund und Licht** (`scene`): Himmel (hell und dunkel), Himmels-, Boden- und Sonnenlicht. Hügel und Dunst (`hill`, `haze`) sind ein Farbverlauf hinter dem Garten, in Süddeutschland aus. Keine gezeichneten Hügel, Meer oder Bambushang.
- **Standardgarten**: `G0` kommt aus `REG.g0` (Funktion), sonst gilt der Standardgarten aus `30-garten.js`. Ligurien und Japan haben noch keinen eigenen; nur der Startschuppen kommt aus dem Paket.
- **Strom** (`46-strom.js`): `LOCS[k].pvm` je Standort, fehlt es, gilt Ulm. PVGIS 5.3, 1 kWp, 35° nach Süden, 14 % Verluste, kWh je Tag, Januar bis Dezember, abgerufen am 14.12.2026:
  - Ulm (SARAH3): 1,32 · 2,25 · 3,31 · 4,11 · 4,08 · 4,43 · 4,34 · 4,03 · 3,61 · 2,45 · 1,47 · 1,21 (1 115 kWh im Jahr, wie bisher)
  - Genua (SARAH3): 2,42 · 3,05 · 3,85 · 4,35 · 4,58 · 4,92 · 5,21 · 4,90 · 4,29 · 3,20 · 2,41 · 2,14 (1 380)
  - Sanremo (SARAH3): 2,76 · 3,44 · 4,18 · 4,63 · 4,89 · 5,13 · 5,33 · 5,15 · 4,50 · 3,64 · 2,84 · 2,58 (1 494)
  - La Spezia (SARAH3): 2,19 · 2,91 · 3,78 · 4,45 · 4,69 · 5,00 · 5,26 · 4,95 · 4,31 · 3,16 · 2,23 · 2,01 (1 368)
  - Tokio (PVGIS-ERA5): 3,79 · 3,87 · 3,94 · 3,99 · 3,83 · 3,18 · 3,28 · 3,71 · 3,22 · 2,97 · 3,06 · 3,36 (1 284)
  - Kyōto (PVGIS-ERA5): 3,17 · 3,63 · 4,06 · 4,14 · 3,96 · 3,45 · 3,29 · 3,80 · 3,48 · 3,48 · 3,25 · 3,04 (1 300)
  - Kanazawa (PVGIS-ERA5): 3,13 · 3,79 · 4,31 · 4,39 · 4,25 · 3,82 · 3,44 · 3,75 · 3,53 · 3,52 · 3,03 · 2,65 (1 326)
  - Für Japan gibt es kein SARAH3; ERA5 ist eine Reanalyse und gröber. Ob sie genau genug ist, ist nicht geprüft (Vergleich mit dem Open-Meteo-Archiv steht aus). Die übrigen Standorte in Süddeutschland nehmen die Werte von Ulm.
- **Klang** (`amb`, `92-klang.js`): Einträge `{ k, von, bis, p }`, gespielt im Cozy-Modus bei eingeschalteten Geräuschen, nicht bei Regen und Schnee, alle 7 bis 16 s. Aus der vorhandenen Synthese gebaut: `glocke`, `moewe`, `zikade`, `frosch`, `windspiel`. Süddeutschland hat keine (heute klingen dort nur Vögel, Regen und Arbeit; Kirchenglocken sind noch nicht eingetragen).
- **Sprüche** (`say`, `64-sprueche.js`): je Schlüssel eine Liste (ersetzt), `null` (entfernt) oder `{ add, del }`. Japan streicht den Eisheiligen-Spruch und ergänzt den Pflaumenregen.
- **Pakete `lig` und `jp`** (`15-region-lig.js`, `15-region-jp.js`, `wip: true`): nur die R7-Felder; alles andere von Süddeutschland (`{ ...S, … }`). Weil die Dateien alphabetisch vor `15-region-sued.js` laden, stehen sie in `REGDEF` und werden in `15-region.js` angelegt. Erreichbar nur über `__api.switchRegion('lig' | 'jp')`.
- **Nachbesserung bei der Prüfung**: (1) `switchRegion` griff im Spiel nicht, weil das Speichern beim Verlassen der Seite (`pagehide`) die alte Region ins Profil zurückschrieb; jetzt merkt sich `REGNEXT` die neue. (2) In Genua blieben die Obstbäume bis Juli kahl: Apfel und Zwetschge erreichen dort ihren Kältebedarf nicht, und der Ersatz „Austrieb ab Tag 90“ wurde erst nach der Schleife gesetzt, die Wärmesumme lief also nie an. Jetzt beginnt sie spätestens an Tag 90 (Genua: Blüte Zwetschge ~6. April, Apfel ~11. April). Ulm ist unverändert. Zu wenig Kälte mindert die Blüte noch nicht; das gehört zu R4b.
- **Offen**: eigener Standardgarten (`g0`) für Ligurien und Japan; Holzzaun als Bild; gezeichneter Hintergrund (Hügel, Meer, Bambus); Schiebetür, Veranda und Fensterläden als Baukasten-Teile; Hütte in Ligurien mit Putz statt Mauerwerk; Wegbelag nur als Farbe (keine Trittsteine); Moos als Rasenart (nur Farben); Kirchenglocken für Süddeutschland; Vogelrufe je Paket (`birdCall` ist noch fest); die Texte der Sprüche für Ligurien.

- **Hütte**: Der Schuppen-Baukasten bekommt **Stile je Region**. Das Paket legt fest, welche Wände, Dächer, Türen, Fenster und Farben es gibt und welcher Schuppen zu Beginn steht:
  - Süddeutschland: wie heute.
  - Ligurien: Bruchstein oder Putz in Ocker und Rosa, Dach aus Mönch- und Nonnenziegeln, grüne Fensterläden.
  - Japan: dunkles Holz, Ziegel mit glatten Kanten (Kawara), Schiebetür, schmale Holzveranda.
- **Einfassung des Gartens**: Zaun, Hecke oder Mauer als Bauteil je Region: Holzzaun in Süddeutschland, **Trockenmauer** in Ligurien, Bambuszaun in Japan.
- **Boden, Wege, Rasen**: Farbe der Erde (Ligurien rotbraun), Wegbelag (Kies, Trittsteine), Rasenart (Japan eher Moos und Bodendecker).
- **Hintergrund**: Was hinter dem Garten zu sehen ist: Hügel mit Obstwiesen, das Meer mit Olivenhängen, bewaldete Hügel mit Bambus. Dazu Lichtfarbe und Dunst.
- **Standardgarten**: `G0` kommt aus dem Paket, mit regionalen Beeten, Bäumen und Hütte.
- **Strom**: PVGIS-Monatswerte je Standort statt nur für Ulm. Für Europa mit der Strahlung SARAH3 wie bisher. Für Japan bietet PVGIS die weltweite Reihe ERA5; zu prüfen ist, ob sie genau genug ist, sonst schätzen wir aus der Strahlung im Open-Meteo-Archiv.
- **Klang**: Vogelrufe je Paket, dazu Umgebungsgeräusche: Kirchenglocken in Süddeutschland, Möwen und Zikaden in Ligurien, Zikaden, Frösche und ein Windspiel im Sommer in Japan.
- **Sprüche** (`64-sprueche.js`): Das Paket kann einzelne Sprüche ersetzen oder ergänzen (keine Eisheiligen in Japan, dafür der Pflaumenregen). Die Sprache selbst bleibt die Frage aus 9.2.

### R8 – Gärten, Freischalten und Kleidung (mittel)
- **Gärten-Auswahl**: eine neue Karte oder ein Menü „Meine Gärten“ mit einem Bild je Region, dem Jahr und dem Stand. Alle drei Regionen sind von Anfang an da. Wer eine Region zum ersten Mal öffnet, bekommt ihren Standardgarten mit Haustier.
- **Kleidung**: Die festen Listen in `CHR` werden ein Katalog mit Herkunft (Region) und Bedingung (Ziel). Freigeschaltetes steht im Profil und ist in jeder Region wählbar. `HATGOAL` geht darin auf. Die Wetterkleidung (`dressFor`) bekommt je Region Vorschläge, etwa ein Handtuch um den Hals bei Schwüle in Japan.
- **Ziele** (`88-sammeln.js`): Jedes Ziel bekommt eine Art. Die Belohnungen (Kleidung, Deko) gehen immer ins Profil, egal wo das Ziel erreicht wurde.
  - **Können** (einmal erreicht, gilt für alle Gärten, liegt im Profil): Erste Pläne, Nachkultur, Großzügig, Gut gegeizt, Gartenplaner, Wetterfrosch, Erledigt, Fleißig, Tagebuch, Mit der Schere, Weniger ist mehr, Angewachsen.
  - **Garten** (gibt es in jeder Region, wird in jedem Garten neu erreicht): Erste Ernte, Rot und reif, Zehn Kilo, Vorratskammer, Regenwasser, Zweite Tonne, Bienenweide, Trockene Füße, Zweites Jahr, Gute Fruchtfolge, Samenbank, Erster Korb, Tomatenkorb, Volle Speisekammer, Wunsch erfüllt, Erstes Rezept, Kochbuch, Baumpflanzer, Eigenes Obst, Familienbaum, Schmusekatze, Fernglas, Vogelkunde, Vogeljahr.
  - **Region** (nur in Regionen, deren Paket es mitbringt; Name und Text aus dem Paket, die Logik fragt nach der Rolle aus R6): Laubhaufen und Stachliger Gast (Rolle `schnecke`: Igel, in Japan die Kröte), Nistkasten und Meisenfamilie (Rolle `laus`), Mauerbienen, Futterhaus, Winterfest, Wintergast. Dazu kommen neue Ziele je Region, zum Beispiel „Glühwürmchen-Abend“ in Japan oder „Trockenmauer bewohnt“ (Eidechse) in Ligurien.
  - In der Übersicht steht bei jedem Ziel, wo es zählt. Die Kapitel im Cozy-Modus bekommen je Region ein eigenes.
- **Naturbuch**: Das Vogelbuch wird zum Naturbuch, mit einem Teil je Region. Es zählt je Garten, die Gesamtzahl steht im Profil.
- **Rezepte**: je Region aus der eigenen Ernte (Pesto, Minestrone; Umeboshi, Tsukemono).

### R9 – Tests für mehrere Regionen (klein bis mittel)
- Der Vergleich aus R0 für Süddeutschland läuft weiter.
- Für jede Region ein Rauchtest: Seite lädt ohne Fehler, ein Jahr läuft durch, im Standardgarten wird jede Kultur geerntet, jeder Vogel des Pakets erscheint mindestens einmal im Jahr, die Hütte und die Einfassung werden gebaut.
- **Paketprüfung**: Ein Test prüft jedes Paket auf Vollständigkeit. Jede Kultur im Paket steht im Katalog, jede Rolle ist besetzt, jeder Monatswert ist da, jede Quelle ist genannt.
- Spielstand: Ein alter Stand wird richtig aufgeteilt (R1). Der Wechsel der Region behält beide Gärten. Kleidung bleibt nach dem Wechsel freigeschaltet.

---

## Danach: Inhalte für Ligurien und Japan

Wenn R0 bis R9 stehen, sind die neuen Regionen reine Datenarbeit, mit Recherche nach 9.1:

| | Ligurien | Japan |
|---|---|---|
| Standorte | Genua, Sanremo, La Spezia | Tokio, Kyōto, Kanazawa (Schnee an der Japanischen See) |
| Klima | mild, trockener Sommer, Starkregen im Herbst | heiß und schwül, Pflaumenregen, Taifun, trockener sonniger Winter |
| Gärtnern | Winter ist Hauptsaison, im Sommer gießen | zwei Saisons, Regen in der Mitte |
| Kulturen (Auswahl) | Basilikum, Tomate, Zucchini mit Blüte, Saubohne, Artischocke, Mangold, Knoblauch, Rucola, Fenchel | Daikon, Komatsuna, Mizuna, Shiso, Edamame, Aubergine, Japanische Gurke, Frühlingszwiebel, Satoimo |
| Obst | Zitrone, Olive, Feige, Kaki | Kaki, Ume, Yuzu, Japanische Birne |
| Vögel | Amsel, Rotkehlchen, Mönchsgrasmücke, Samtkopfgrasmücke, Girlitz, Italiensperling, Mittelmeermöwe, Mauersegler | Mejiro, Braunohrbülbül, Feldsperling, Japanmeise, Orientturteltaube, Krähe, Rauchschwalbe, Japanbuschsänger (Ruf) |
| Wildtiere | Igel, Mauereidechse, Gecko, Zikaden, Wildschwein | Kröte, Glühwürmchen, Zikaden, Nashornkäfer |
| Hütte | Stein, Ocker, Mönch- und Nonnenziegel | dunkles Holz, Kawara, Schiebetür |
| Einfassung | Trockenmauer | Bambuszaun |
| Haustiere | Volpino, Lagotto, Katze, Landschildkröte | Shiba, Katze, Nashornkäfer, Goldfische |
| Kleidung (frei) | Leinenhemd, Strohhut mit breiter Krempe | Arbeitsjacke (Noragi), Stiefel mit Zehe (Jika-tabi), Strohhut (Sugegasa) |

---

## Reihenfolge und Umfang

| Schritt | Inhalt | Umfang | hängt ab von |
|---|---|---|---|
| R0 | Vergleichsstand, Inventur der festen Tage | klein | – |
| R1 | Profil und Gärten trennen | mittel | R0 |
| R2 | Region aktiv, Pakete in Dateien, Wechsel mit Neuladen | klein bis mittel | R1 |
| R3 | Klima aus Monatswerten, Ereignisse | groß | R0 |
| R4 | Wärmesumme, Hitze, Pflanzungen über den Jahreswechsel, immergrüne Bäume | groß | R3 |
| R5 | Jahreszeiten-Kalender statt fester Tage | groß (gleichförmig) | R3, R0-Inventur |
| R6 | Rollen statt Arten, Tiere und Schäden je Region | mittel | R2 |
| R6b | Haustiere je Garten: Rahmen, Tierarten, Reiter „Haustiere“ | mittel | R1, R2 |
| R7 | Hütte, Einfassung, Boden, Hintergrund, Strom, Klang, Sprüche | mittel bis groß | R2 |
| R8 | Gärten-Auswahl, Kleidung und Ziele im Profil | mittel | R1, R2 |
| R9 | Tests für mehrere Regionen | klein bis mittel | laufend |

R3 bis R5 betreffen fast nur das Modell, R6 bis R8 fast nur Bild und Bedienung. Die beiden Stränge können nebeneinander laufen. R8 berührt die Bedienung und sollte nach dem Interface-Review (Phase 8) kommen. R0 bis R5 können schon vorher beginnen.

**Probe mit Norddeutschland**: Sobald R2 und R3 stehen, wird Norddeutschland als kleines Paket gebaut (gleiche Arten, andere Monatswerte, Backsteinhütte). Daran zeigt sich, ob der Weg vom Paket zum Spiel trägt, bevor die großen Pakete kommen.

## Offene Fragen

Entschieden am 14.12.: Haustiere je Garten, alle Regionen von Anfang an wählbar, eigene Zeit je Garten, Ziele je nach Art (siehe oben). Offen sind noch:

Ebenfalls entschieden: Affen sind wilde Gäste wie die Katzen, höchstens drei Haustiere je Garten. Offen ist noch:

1. **Ein-Zeichen-Schlüssel der Kulturen**: Für den Start reichen die rund 30 freien Buchstaben. Bei rund 100 Pflanzen je Region (9.1) nicht mehr. Dann werden die Beetreihen von Zeichenketten auf Listen umgestellt. Das kann bis nach dem Start warten.
