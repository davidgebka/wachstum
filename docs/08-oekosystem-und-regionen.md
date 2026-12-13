# 08 – Tiere, Ökosystem, Regionen und mehr Leben im Spielmodus

Ergebnis einer Brainstorming-Runde mit Beta-Testerinnen und Beta-Testern (Dezember 2026). Betrifft vor allem den Cozy-Modus. Die Planung ist nur dort berührt, wo neue Gartenelemente (Futterhaus, Netz, Hecke) platziert werden. Sie bekommt eine eigene Runde.

## Entscheidungen

- **Hund**: gehört zum **eigenen Haushalt**. Er ist immer da, man kann ihn streicheln oder rufen. Aussehen (Größe, Fellfarbe, Ohren, Schwanz) und Name stellt man im **Charaktermenü** ein, in einem eigenen Reiter „Hund“. Auch „kein Hund“ ist möglich.
- **Schäden** wirken sich auf die **Ernte** aus (über die Simulation, wie heute das Scharren der Katze). Sie sollen aber auch **direkt zu sehen** sein: angepickte Beeren, gelbe Flecken im Rasen, ein Katzenhaufen im Beet, ein Pflanzenbild mit Schaden. Es gibt keine Minuspunkte, aber zu jedem Schaden eine Gegenmaßnahme.
- **Region**: Wir bleiben bei **Süddeutschland**. Die Daten werden aber so gebaut, dass später weitere Regionen als eigene Pakete dazukommen und man im Spiel zwischen ihnen umschalten kann.

## Was es schon gibt

- Igel im Laubhaufen (Laubhaufen anlegen ab Herbst, der Igel frisst Schnecken: −30 % Schneckenschaden, `40-simulation.js`).
- Nachbarskatze: scharrt in frischer Saat und hinterlässt einen Haufen (wegräumen, Zweige auslegen).
- Amsel, Rotkehlchen und Kohlmeise mit Nistkasten (Meisen fressen Läuse), Bienen, Hummeln, drei Schmetterlinge, Schnecken, Regenwürmer, Marienkäfer.
- 9 Standorte (`LOCS`, Ulm bis Wien). Sie verschieben aber nur Temperatur und Regen. Saatfenster und Tierarten sind fest für Süddeutschland geschrieben.
- Ausblenden von Bäumen, Schuppen, Tonne und Komposthaufen. Bisher passiert das nur, wenn sie ein ausgewähltes Beet verdecken.

## Vorhaben, in dieser Reihenfolge

### 1. Sehen, was passiert (umgesetzt)
- **Transparenz**: Bäume, Schuppen, Tonne und Kompost werden halb durchsichtig (etwa 40 %), wenn die Figur oder eine Katze dahinter steht. Der Umriss bleibt sichtbar. Das Ein- und Ausblenden geschieht weich.
- **Kleidung nach Wetter**: Die gewählte Figur bleibt, das Wetter des Tages zieht ihr etwas über.
  - Regen oder nasser Boden: Gummistiefel, bei Regen eine Regenjacke mit Kapuze.
  - Kalt (unter 6 °C): Jacke, Mütze, Schal. Bei Schnee dazu Handschuhe.
  - Heiß (ab 25 °C): kurze Ärmel und kurze Hose, Sandalen, ein Sonnenhut statt der Mütze.
  - Im Charaktermenü abschaltbar („Kleidung nach Wetter“).

### 2. Regionen-Datenpaket (umgesetzt)
Ein Modul `15-region.js` mit einem Paket je Region. Inhalt: Klima (Bezugsort), Saatfenster, Tierarten mit monatlicher Häufigkeit (0–1) und Schädlinge mit Saison. Süddeutschland wird das erste und vorerst einzige Paket. `20-kulturen.js` und `66-getier.js` lesen künftig aus diesem Paket statt aus festen Tabellen.
Quellen für Süddeutschland: NABU „Stunde der Gartenvögel“ (Mai) und „Stunde der Wintervögel“ (Januar), jeweils die Ergebnisse für Bayern und Baden-Württemberg, Klima vom DWD. Für spätere Regionen: Sichtungshäufigkeit je Monat aus eBird oder GBIF. Diese Daten werden einmal aufbereitet und mitgeliefert, nicht live abgerufen.

### 3. Vogelbeobachtung (umgesetzt)
**Stand:** `15-region.js` enthält das Paket „Süddeutschland“ mit den Saatfenstern (`WIN` liest von dort) und 23 Vogelarten: Häufigkeit je Monat, Ort (Boden, Zweig, Stamm, Luft), Futterhaus-Gast, Punkte (1–3), Wintergast, Steckbrief. Die Häufigkeiten sind aus dem Gedächtnis nach den NABU-Zählungen geschätzt. Sie müssen noch mit den veröffentlichten Ergebnissen für Bayern und Baden-Württemberg abgeglichen werden (nabu.de war aus der Entwicklungsumgebung nicht erreichbar).
- Neben Amseln, Rotkehlchen und Meisen kommen täglich bis zu drei Gäste, mit vollem Futterhaus bis zu fünf. Welche es sind, hängt von Monat und festem Zufall je Tag ab. Rauchschwalbe, Mehlschwalbe und Mauersegler fliegen im Sommer.
- Das Futterhaus hängt am Baum (ohne Baum auf einem Pfahl am Schuppen). Es wird von November bis März gefüllt, eine Füllung reicht 7 Tage. Dazu gibt es die Aufgaben „Futterhaus aufhängen“ und „Futter nachfüllen“. Wer das Futterhaus antippt, füllt es nach.
- Vogelbuch: Wer einen Vogel antippt, trägt ihn ein. Jede Art zählt einmal im Jahr. Erreichbar ist es über den Vogelknopf über dem Korb oder in der Planung über die Karte „Tiere im Garten“. Neues Kapitel „Winter“ mit den Zielen Futterhaus, Fernglas (5 Arten), Wintergast, Vogelkunde (12 Arten) und Vogeljahr (25 Punkte).

Ursprüngliche Planung:
- Die 20 häufigsten Gartenvögel Süddeutschlands, mit Zug- und Wintergästen nach Monat (Mauersegler und Schwalben nur im Sommer, Bergfink und Erlenzeisig im Winter).
- **Futterhaus** (vor allem im Winter), **Nistkästen** (Frühjahr), **Beerensträucher und Wasserschale** (Sommer und Herbst) locken unterschiedliche Arten an.
- **Vogelbuch**: Jede neue Art wird beim Antippen eingetragen, mit Datum. Es gibt eine Jahresliste und eine Gesamtliste sowie Ziele („10 Arten“, „ein Wintergast“).
- Die Zeichnung ist parametrisch (`BIRD` in `66-getier.js`). Spechte, Elstern, Tauben und Krähen brauchen eigene Körperformen.

### 4. Garten winterfest machen
Aufgaben im Herbst, die auf das bestehende Laubhaufen- und Igelsystem aufbauen: Regentonne vor dem ersten Frost leeren, Beete mulchen, Stauden für Insekten stehen lassen, Kübel und empfindliche Pflanzen mit Vlies schützen, Futterhaus aufstellen.

### 5. Katzen, Hund und Schäden
- **Mehrere Nachbarskatzen** mit verschiedenen Fellmustern (getigert, schwarz, grau, dreifarbig), jede mit eigenem Charakter (scheu, verschmust, Jägerin).
- **Hund** (eigener Haushalt, siehe oben): läuft wie die Figur durch den Garten, bellt, verjagt Katzen und hält sie so von den Beeten fern. Er gräbt manchmal und pinkelt gelbe Flecken in den Rasen.
- **Nahrungskette, gemütlich erzählt**: Katzen lauern auf Vögel, die Vögel fliegen auf (es stirbt niemand). Vögel fressen Würmer, Raupen und Läuse. Ameisen „melken“ Läuse und schützen sie vor Meisen und Marienkäfern.
- **Schäden mit Gegenmaßnahme**, sichtbar und in der Ernte gerechnet:
  | Schaden | sichtbar als | Gegenmaßnahme |
  |---|---|---|
  | Katze scharrt, Haufen im Beet | aufgewühlte Erde, Haufen | Zweige, Hund, Haufen wegräumen (gibt es schon) |
  | Amseln und Stare an Beeren und Kirschen | angepickte Früchte, Vögel im Strauch | Netz über Sträucher und Baum |
  | Hund pinkelt | gelbe Flecken im Rasen, braune Spitzen an Pflanzen | gleich nachgießen |
  | Hund gräbt | Loch im Beet | Ecke zum Buddeln anbieten |
  | Ameisen und Läuse | Läusekolonien, Ameisenstraße | Leimring, Meisen, Marienkäfer |

### 6. Arbeit sichtbar machen
- **Leiter**: anlehnen, hochsteigen, in der Krone schneiden oder pflücken (Obst fliegt in den Korb), wieder herunter.
- Danach die übrigen Werkzeuge: Spaten (Fuß drückt), Rechen (hin und her), Gießkanne (Wasserstrahl).

## Für später
- Weitere Regionen (Norddeutschland, Alpenraum, mediterran) als Datenpakete und eine Auswahl im Spiel.
- Planungsmodus: neue Gartenelemente (Futterhaus, Netz, Hecke, Wasserschale, Buddelecke) im Gartenbau platzieren.
