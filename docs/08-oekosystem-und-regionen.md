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
**Stand:** `15-region.js` enthält das Paket „Süddeutschland“ mit den Saatfenstern (`WIN` liest von dort) und 23 Vogelarten: Häufigkeit je Monat, Ort (Boden, Zweig, Stamm, Luft), Futterhaus-Gast, Punkte (1–3), Wintergast, Steckbrief. Die Sommerwerte sind im Dezember 2026 gegen die bundesweite Tabelle der Stunde der Gartenvögel 2016 abgeglichen (Anteil der Gärten mit der Art in einer Zählstunde; ein Monat im Garten liegt nicht darunter). Werte je Bundesland und Winterwerte als Anteil der Gärten waren nicht zu bekommen; Vergleichstabelle in `09-roadmap.md` unter „Daten prüfen“.
- Neben Amseln, Rotkehlchen und Meisen kommen täglich bis zu drei Gäste, mit vollem Futterhaus bis zu fünf. Welche es sind, hängt von Monat und festem Zufall je Tag ab. Rauchschwalbe, Mehlschwalbe und Mauersegler fliegen im Sommer.
- Das Futterhaus hängt am Baum (ohne Baum auf einem Pfahl am Schuppen). Es wird von November bis März gefüllt, eine Füllung reicht 7 Tage. Dazu gibt es die Aufgaben „Futterhaus aufhängen“ und „Futter nachfüllen“. Wer das Futterhaus antippt, füllt es nach.
- Vogelbuch: Wer einen Vogel antippt, trägt ihn ein. Jede Art zählt einmal im Jahr. Erreichbar ist es über den Vogelknopf über dem Korb oder in der Planung über die Karte „Tiere im Garten“. Neues Kapitel „Winter“ mit den Zielen Futterhaus, Fernglas (5 Arten), Wintergast, Vogelkunde (12 Arten) und Vogeljahr (25 Punkte).

Ursprüngliche Planung:
- Die 20 häufigsten Gartenvögel Süddeutschlands, mit Zug- und Wintergästen nach Monat (Mauersegler und Schwalben nur im Sommer, Bergfink und Erlenzeisig im Winter).
- **Futterhaus** (vor allem im Winter), **Nistkästen** (Frühjahr), **Beerensträucher und Wasserschale** (Sommer und Herbst) locken unterschiedliche Arten an.
- **Vogelbuch**: Jede neue Art wird beim Antippen eingetragen, mit Datum. Es gibt eine Jahresliste und eine Gesamtliste sowie Ziele („10 Arten“, „ein Wintergast“).
- Die Zeichnung ist parametrisch (`BIRD` in `66-getier.js`). Spechte, Elstern, Tauben und Krähen brauchen eigene Körperformen.

### 4. Garten winterfest machen (umgesetzt)
Aufgaben im Herbst, die auf das bestehende Laubhaufen- und Igelsystem aufbauen. Alles läuft über `CMD.task` und die Handgriffe im Modell, beide Modi rechnen also gleich.

- **Regentonne leeren** (ab Ende Oktober, dringend, wenn in den nächsten 7 Tagen eine Nacht unter −5 °C kommt): Ist sie ab November in einer Nacht unter −7 °C noch mehr als halb voll, reißt sie. Gerissen hält sie nur noch 40 % (120 l), auch im nächsten Jahr, bis man die Aufgabe „Riss flicken“ erledigt. Den Riss sieht man als helle Zickzacklinien an der Tonne; die Wasserkarte nennt die kleinere Menge.
- **Leere Beete abdecken** (Ende Oktober bis Mitte Dezember, für alle Beete, in denen mindestens die Hälfte der Felder leer ist, in einer Zeile): Auf den leeren Feldern liegt dann sichtbar Laub, bis in den März des nächsten Jahres. Abgedeckte Felder behalten über den Winter mehr Stickstoff: 60 % statt 45 % des Rests aus dem Vorjahr.
- **Futterhaus** und **Laubhaufen für den Igel** gab es schon; sie zählen mit.
- **Karte „Winterfest · x von 4“** ab Anfang Oktober in Planung und Cozy, mit den vier Punkten. Sind alle erledigt, gibt es das Ziel „Winterfest“; das Cozy-Kapitel „Winter“ sammelt es mit den Vogelzielen.

Weggelassen: Stauden stehen lassen und Kübel mit Vlies schützen. Das Modell hat weder Stauden noch Kübelpflanzen, die Aufgabe hätte also nichts bewirkt. Vlies gegen Frost gibt es schon für die Beete.

### 5. Katzen, Hund und Schäden (umgesetzt bis auf Ameisen, siehe `09-roadmap.md`, Phase 4)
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

### Zwischendurch (Wunsch aus der Runde): Auswahl, Schuppen, Regenrinne, Regentonne (umgesetzt)
- **Auswahl hervorheben**: Zeigt man in der Aufgabenliste der Planung auf eine Aufgabe (Maus, Tastatur, auf dem Handy antippen), bleibt ihr Ziel kräftig und der Rest des Gartens wird blasser: Beete samt Pflanzen und Schildern, Bäume, Komposthaufen, Tonne, Schuppen. Ziele sind Beet, mehrere Beete, Baum, Regentonne oder Komposthaufen; Aufgaben ohne Ort (Laubhaufen) blenden nichts aus. Dasselbe gilt in der Planung, solange ein Beet oder ein Baum gewählt ist. Die Vorschaubilder im Zeitstreifen bleiben unberührt.
- **Schuppen**: Steinsockel, helle Eckbretter, Tür mit Rahmen, Querriegeln, Z-Strebe und Griff, Sprossenfenster über der Tonne, Windbretter an den Giebeln, First und Ziegelreihen, ein Topf mit Pflanze neben der Tür.
- **Regenrinne**: an beiden Traufen, Fallrohr mit Knie in die Tonne, auf der anderen Seite ein Fallrohr zum Boden. Nur Bild; das Modell rechnet wie bisher mit 9 m² Dachfläche.
- **Zweite Regentonne** (`GARD.tank2`, `CMD.tank2`): in der Wasserkarte der Planung an- und abzubauen, im Cozy-Modus schlägt eine Karte sie vor, wenn die Tonne in diesem Jahr mindestens 10 Tage leer war. Sie steht hinter der ersten an der Schuppenwand, unten mit einem Schlauch verbunden. Fassungsvermögen 600 statt 300 l; reißt eine im Frost, gehen 180 l verloren. Ziel „Zweite Tonne“.
- Die Aufgabe „Leere Beete abdecken“ eilt nicht und bekommt einen eigenen Platz hinter den höchstens 8 übrigen Aufgaben, damit sie nicht von der Liste fällt.

## Für später
- Weitere Regionen (Norddeutschland, Alpenraum, mediterran) als Datenpakete und eine Auswahl im Spiel.
- Planungsmodus: neue Gartenelemente (Futterhaus, Netz, Hecke, Wasserschale, Buddelecke) im Gartenbau platzieren.
