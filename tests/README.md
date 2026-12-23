# Tests

Ende-zu-Ende-Tests für den Prototyp mit Playwright.

```sh
python3 ../prototype/build.py   # index.html neu bauen
npm install
npx playwright install chromium # nur beim ersten Mal, falls kein Chromium vorhanden ist
npm test
```

**Zwei Arten von Tests.** Reine Rechentests (Erträge, Klima, Obst, Tiere im Modell) laufen ohne Browser: `rechner()` aus `rechnen.js` startet das ganze Spiel-Skript in Node, jeder Test bekommt eine eigene frische Kopie (rund 0,5 s statt 4,5 s). Die Seite ist dort nur eine Attrappe; Klicks, Bilder, Speichern und Zeitablauf gehören in den Browser (`open()` aus `helpers.js`). `rechnen.spec.js` prüft, dass beide Wege dasselbe rechnen. Beide lesen die gebaute `index.html`, also vorher bauen.

Vor einem neuen Test: Gibt es schon einen, der dieselbe Seite lädt und dasselbe Gebiet prüft? Dann dort ergänzen.

- `garten.spec.js`: Bedienung (Feld belegen, Rückgängig, Aufgaben abhaken, Sorten, Fensterbank, Einkaufsliste, Fruchtfolge, Wetterbericht mit nachgestellter Open-Meteo-Antwort, bereinigter Spielstand, offline nach dem ersten Besuch)
- `modell.spec.js`: Plausibilität der Simulation (Erträge je Kultur an vier Standorten, Rechenzeit)
- `tiere.spec.js`: Katze (Scharren, Zweige, Haufen wegräumen, gleich in beiden Modi, Streicheln über das Katzenmenü), Meisen und Nistkasten, Bestäubung, Schnecke antippen
- `runde10.spec.js`: Sprüche mit Varianten, Gesten, Regenkleidung aus dem Schuppen, Wiese mit Mähen, Kamera folgt, Zuschauen, Klang
- `runde10b.spec.js`: Bäume und Schuppen werden halb durchsichtig, wenn die Figur dahinter steht; Kleidung nach Wetter (Regen, Winter, Sommer, abschaltbar), Regionen-Paket, Zug- und Wintervögel, Futterhaus, Vogelbuch mit Punkten und Zielen; Winterfest: Regentonne leeren oder Frostriss bis zum Flicken, Beete abdecken behält Stickstoff, Ziel „Winterfest“
- `runde11.spec.js`: Aufgabe in der Liste hebt ihr Ziel hervor (Rest blasser), gewähltes Beet ebenso; zweite Regentonne verdoppelt den Platz, bleibt gespeichert, lässt sich abbauen
- `runde12.spec.js` (Roadmap Phase 0–4): ganze Reihe säen, Zeit läuft nach Dialogen weiter, Samentüten unten, Baumplatz wählen, Objektmenüs, sichtbare Zustände, neue Kulturen, Grasschnitt-Dialog; Katzen mit Charakter und Verscheuchen, Hund (Löcher, Buddelecke, nachgießen, Reiter im Charaktermenü), Vögel an Erdbeeren mit Netz und Vogelscheuche (Gewöhnung, Umsetzen), Netz über der Kirsche
- `runde13.spec.js` (Roadmap Phase 5): Arbeitsbilder für Spaten, Grabgabel, Rechen, Gießkanne und Leiter; Leiter an den Baum, hochsteigen, Krone halb durchsichtig, wieder herunter; Kronen-Entwürfe umschaltbar mit Blüten
- `runde14.spec.js` (Roadmap Phase 6): Teich über das Schuppenmenü anlegen (Art, Größe, Platz), Teichmenü mit Füttern; Frösche ziehen zur Laichzeit ein, Fischteich mit Algen bei zu viel Futter; Hecke mit Art und Seite, Schatten im Lichtmodell, Formschnitt erst nach der Brutzeit; Wasserschale aufstellen, Wasser hält im Sommer nur kurz, mehr Vogelgäste; Schuppen-Baukasten mit Vorschau als Plan, gebaut erst mit „Bauen“ bis zum Fertigtag, Eindeckung ändert den Zulauf der Tonne, bleibt nach dem Neuladen; Bauen mit Zeit und Wetter (Frost, Werkzeugwand, Werkbank mit Licht, große Tonne, eine Baustelle zur Zeit, Abbrechen); Strom: Ertrag nach Monat und Ausrichtung, Baumschatten aufs Dach, Tropfschlauch spart Leitungswasser; Stromkarte mit Reihenfolge, Lichterkette und Abend
- `runde15.spec.js` (Roadmap Phase 7): Info-Knopf mit Version, Neuerungen, früheren Versionen und Plan; Punkt nur bei einer ungesehenen Version, bleibt nach dem Neuladen
- `runde16.spec.js` (Datenprüfung und offene Punkte aus Phase 3–6): neue Kulturen wachsen, blühen und tragen, Minze wuchert, Erbse sammelt Stickstoff; Solarertrag je Standort nach PVGIS; Läuse mit Ameisen und Leimring am Obstbaum samt Ameisenstraße im Bild; Hund markiert Pflanzen (braune Spitzen, abspülen hilft), Schwanzformen; Schatten von Hecke und Schuppen im Lichtmodell und als Fläche; Schuppen umsetzen; Werkbank baut Vogelscheuche und Nistkasten; Pumpe mit Schlauch; Nachtfalter am Licht kosten Bestäubung; Igel unter der Wildhecke
- `regionen.spec.js` (Regionen-Umbau, `docs/10-regionen-umbau.md`): Vergleichsstand Süddeutschland (`vergleich-sued.json`, neu schreiben mit `VERGLEICH_NEU=1`), Profil getrennt vom Garten, alter Spielstand ohne Profil, aktive Region aus dem Profil; Klima aus Monatswerten (`klima-mittel.json`) trifft die Monatsmittel, trockene Sommer in Ligurien, Pflaumenregen und Taifune in Japan, Ulm mit Monatswerten in denselben Ertragsspannen; Hitzestress kostet in Kyōto Tomaten, in Ulm nichts; Jahreszeiten-Kalender (R5): Ulm liefert für jeden Namen die alte Zahl, in Genua und Tokio beginnt der Frühling früher, Werte zwischen 1 und 366, Brauch und Regel wandern nicht; Rollen (R6): Süddeutschland besetzt `laus`, `wurm`, `beere`, Katzen und Schneckenfresser kommen aus dem Paket; Sturmschaden in Tokio kostet Tomaten, Anbinden schützt, Ulm hat keine Sturmtage; Haustiere (R6b): alter Stand mit `GARD.dog` oder `dog=false` wird zu `GARD.pets`, höchstens drei Tiere, eigene Katze senkt die Besuche der Nachbarskatzen, der Hund verjagt die eigene Katze nicht, Reiter „Haustiere“ fügt eine Katze hinzu und sie bleibt nach dem Neuladen
- `treffer.spec.js` (Interface-Review A6): Trefferprobe zum Antippen in Planen und Gärtnern gegen ein Farb-ID-Bild (mindestens 90 %), Tier-Rückfall, Doppeltipp auf dem Handy (C8); Bilder mit `TREFFER_BILDER=<Ordner>`
- `darstellung.spec.js` (C3-8): Menü Darstellung über „Mehr“ (öffnen, schließen), Stilwechsel und Palettenwahl halten nach Neuladen, Papierschnitt-Regler speichert und `?schnitt=` geht vor, Figur antippen öffnet Objektmenü und Charakter-Editor
- `mobil.spec.js`: Handy-Ansicht (Pixel 7), dazu die untere Leiste: wegklappen, wischen, bleibt gespeichert, Beet antippen klappt sie wieder auf

## Stil in den Tests (C3-6)

Seit C3-6 startet das Spiel ohne `?stil=` und ohne gespeicherte Wahl im Stil **papier**; die Testreihe läuft also im Papier-Stil (Abdeckung des neuen Standards). Tests, die Klassik-Optik oder Klassik-Objekte voraussetzen, wählen den Stil ausdrücklich: `open(page, { path: 'index.html?stil=klassisch' })` (Kennzeichen: Kommentar „C3-6“ im Test): `regionen.spec.js` (R7 Süddeutschland, R7 Ligurien: Weg- und Bodenfarben des Regionspakets), `runde16.spec.js` (Schatten von Hecke und Schuppen: gemalte Schattenfläche `wallShadow` gibt es nur in klassisch), `treffer.spec.js` (Stufe Gärtnern der Trefferprobe: Farb-ID-Wahrheit aus den Sprites von Gärtnerin und Tieren; Stufe Planen läuft in papier). Zeitfenster verlängert (langsamerer Start und Bilder in papier): `runde10.spec.js` „Gesten im Stand“ (30 s), `runde13.spec.js` Werkzeuge (50 s). Stilnamen: `?stil=klassisch` (auch `?stil=aus`) wählt die alte Zeichnung und merkt sie sich im localStorage, `?stil=standard` löscht die Wahl, `?schnitt=<Faktor>` überstimmt die Papierschnitt-Stärke für einen Aufruf.

## Bildvergleich (C2a)

`stil/bildvergleich.js` hält 26 feste Szenen als Referenzbilder fest (Süd: Sommer, Herbst, Winter, Nacht, Regen; Ligurien und Japan: Sommer; Süd Sommer auf dem Handy; seit C2b-2 Blüte, Obst, Beet nah und vier Paraden mit allen gemalten Tier- und Pflanzenbildern; seit C2b-3 Figuren-Parade, Schuppen-Paraden je Region, vier Gartenszenen und drei Abendszenen mit Lichterkette). Ein Namensanfang als dritter Parameter nimmt nur passende Szenen. Es ist kein Playwright-Test und nicht Teil von `npm test`. Es startet bei Bedarf selbst den Server auf Port 4173; nie gleichzeitig mit einem Testlauf starten.

```sh
node stil/bildvergleich.js aufnehmen     # (immer mit ?stil=klassisch, seit C3-6 der Standard papier ist) schreibt stil/bildvergleich/ref/*.png (committet)
node stil/bildvergleich.js vergleichen   # schreibt stil/bildvergleich/neu/ (nicht committet): Bilder, *-diff.png, bericht.md
```

- Reproduzierbar: Zufall, Datum, `performance.now` und `requestAnimationFrame` ersetzt das Skript per `addInitScript` durch eine eigene Uhr und rechnet 400 Bilder zu je 1/60 s vor jeder Aufnahme. Zwei Aufnahmen hintereinander ergeben 0 abweichende Pixel.
- Toleranz: Anteil der Pixel mit Abweichung über 2/255 in einem Kanal, Grenze 0,05 %. Im Unterschiedsbild sind diese Pixel magenta über einer abgedunkelten Kopie. Liegt eine Szene darüber, endet das Skript mit Fehler.
- Die Referenzen nur neu aufnehmen, wenn sich das Aussehen beabsichtigt ändert (Stil-Umbau), nicht um einen Fehler zu verdecken.
- Bekannter Wackler: `sued-garten-winter` weicht in manchen Mehrfachläufen um 7 Pixel (bis 137 mit Rauschen) an der Schrift der Ansichtsknöpfe (x 27–510, y 160–167) und am Pfeil des Jahresrads (x 1247–1253, y 386–391) ab, auch mit altem Code. Ursache ungeklärt (kein Übergang, kein Zeitgeber: Aufnahme war stabil; ein frischer Browser je Szene half nicht). Darum maskiert die Szene diese beiden Rechtecke (`maske` in `SZENEN`); maskierte Pixel stehen im Bericht. Die Tour in `oeffnen` wird jetzt abgewartet (sonst stand einmal die Frage „Wie möchtest du gärtnern?“ in `sued-beet-nah`). Mit `BV_DIR=<Ordner>` kann ein anderer Stand (etwa ein Worktree) ausgeliefert werden.- `BV_INFO=1` gibt je Szene Zeichenaufrufe und Dreiecke aus (`__api.renderInfo`), `BV_DIR=<Ordner>` liefert einen anderen Stand aus. `aufnehmen --stil papier` nimmt im Stil `papier` auf (nach `stil/bildvergleich/papier/`, nur zum Ansehen). Vor dem Aufnehmen mit `BV_DIR` sicherstellen, dass kein alter Server auf Port 4173 läuft.

Papier-Zuordnung (C3-1): `python3 tests/stil/papier-zuordnung.py` erzeugt `prototype/src/js/00i-papier-gruppen.js` aus `tests/stil/papier-zuordnung.json` (Rollen, Regeln, eindeutige Mengen); `--vorschlag` und `--kontrast` geben Tabellen aus. Danach `python3 prototype/build.py`.

**Bestandsaufnahme der Oberfläche:** `node ui-inventar.js <ordner>` fährt Ansichten und Dialoge ab, legt Bilder ab und misst Schriftgrößen, Ecken, Knopfbauarten, Kontrast und Tippflächen (`messung.json`). Kein Test, nur zum Ansehen; Ergebnis in `docs/14-oberflaeche-bestand.md`.
