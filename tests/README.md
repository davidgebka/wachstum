# Tests

```sh
python3 ../prototype/build.py   # zuerst bauen, die Tests lesen index.html
npm install
npm test                        # alles
npx playwright test bauen.spec.js --trace off   # nur eine Datei
node check-regions.js           # Regionspakete
```

**Beim Arbeiten nur die betroffenen Dateien, vor einer Veröffentlichung einmal alles.** GitHub wiederholt die ganze Reihe bei jedem Push.

## Zwei Arten

- **Rechnen ohne Browser:** `rechner()` aus `rechnen.js` startet das ganze Spiel in Node, jeder Test mit eigener Kopie (rund 0,5 s). Für alles ohne Klicks und Bilder. `neuLaden(änderung)` lädt einen alten Spielstand. `rechnen.spec.js` prüft, dass beide Wege dasselbe rechnen.
- **Rechnen mit laufender Uhr:** `lebend()` aus `rechnen.js`, wenn die Figur laufen oder die Zeit vergehen muss, aber nichts angeklickt wird.
- **Im Browser:** `open()` aus `helpers.js` (rund 1 s). Die Grafikkarte ist eine Attrappe (`ohne-grafik.js`): Der Zeichencode läuft ganz mit, nur gemalt wird nichts. Wer Bildpunkte prüft, öffnet mit `{ grafik: true }`; `GRAFIK=1 npm test` malt überall. `neue-regionen` zeichnet jede Region einmal echt.

**Warten:** auf Ergebnisse (`expect.poll`), nie auf feste Zeiten. `ruhe(page)` wartet, bis Kamera und Oberfläche stehen, `amZiel`, bis die Figur angekommen ist. Lange Wege und Meldungen: `{ raffer: 4 }` lässt die Spieluhr viermal so schnell laufen. Speichern geht sofort mit `window.__api.save()`. Knöpfe eines Beets stehen doppelt in der Seite (Kurzleiste und zugeklapptes Blatt), darum `[data-act=czPick]:visible`.

**Öffnen:** `startCozy`, `startTake`, `openCozy`, `gaertnern`, `cozy`, `mitAnleitung`, `inRegion` stehen in `helpers.js`; keine eigenen Fassungen in den Testdateien.

Vor einem neuen Test: Prüft schon einer dasselbe Gebiet? Dann dort ergänzen.

## Welche Datei prüft was

Neue Tests kommen in die Datei ihres Themas, nie in eine Datei je Etappe oder Spieletest.

| Gebiet | Dateien |
|---|---|
| Rechnung | `modell` (Erträge), `rechnen` und `modi` (überall gleich gerechnet), `probespiel` (jede Region ganz durchgespielt) |
| Regionen | `regionen` (Klima, Schema, Vergleichsstand), `neue-regionen` (hält das Spiel eine unbekannte Region aus?), `gelaende` (Maßstab, Startgärten, Terrassen, Bach, Land), `farben` |
| Garten | `garten` (Beet, Planen, Ernten, Speichern), `pflanzen`, `obst`, `wasser` (auch Strom), `bauen`, `glashaus`, `schutt` |
| Figur und Tiere | `figur`, `tiere`, `nutztiere`, `roboter`, `nachbarn` |
| Spielverlauf | `anfang` (Startfragen, Tutorial), `aufgaben` (Karten, Rundgang, Vorspulen, Ziele), `stufen`, `vorhaben`, `zweck` (auch Feste und Geschichte) |
| Bedienung | `oberflaeche` (Fenster, Hinweise, Kamera, Wörter), `knoepfe` (jeder Knopf in jedem Fenster), `treffer` (Antippen), `suche`, `gartenbuch`, `weltkarte`, `klang`, `handy`, `mobil` |

## Feste Daten

- `vergleich-sued.json`: Vergleichsstand Süddeutschland. Er bleibt gleich. Neu schreiben (`VERGLEICH_NEU=1`) nur bei einer beabsichtigten Datenänderung, deren Wirkung im Commit einzeln nachgewiesen ist.
- `klima-mittel.json`: Monatsmittel, an denen das Klima gemessen wird. `testgarten.json`: der feste Garten der Tests. `garten-v36.json`: alter Spielstand.

## Hinweise

- Zwei Läufe zugleich nur mit eigenem Port (`PW_PORT=4331`) und eigener Kopie des Projekts.
- Tests, die den alten Stil brauchen, öffnen `index.html?stil=klassisch` und sind mit „C3-6“ gekennzeichnet.
- Keinen Test löschen oder überspringen, um grün zu werden.
