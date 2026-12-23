# Tests

```sh
python3 ../prototype/build.py   # zuerst bauen, die Tests lesen index.html
npm install
npm test                        # alles
npx playwright test f7.spec.js --trace off   # nur eine Datei
node check-regions.js           # Regionspakete
```

**Beim Arbeiten nur die betroffenen Dateien, vor einer Veröffentlichung einmal alles.** GitHub wiederholt die ganze Reihe bei jedem Push.

## Zwei Arten

- **Rechnen ohne Browser:** `rechner()` aus `rechnen.js` startet das ganze Spiel in Node, jeder Test mit eigener Kopie (rund 0,5 s). Für alles ohne Klicks und Bilder. `neuLaden(änderung)` lädt einen alten Spielstand. `rechnen.spec.js` prüft, dass beide Wege dasselbe rechnen.
- **Im Browser:** `open()` aus `helpers.js` (rund 4,5 s). Gezeichnet wird nur jedes achte Bild (`window.__testBild`), darum auf Ergebnisse warten (`expect.poll`), nicht auf feste Zeiten. `amZiel` wartet, bis die Figur angekommen ist.

Vor einem neuen Test: Prüft schon einer dasselbe Gebiet? Dann dort ergänzen.

## Welche Datei prüft was

| Gebiet | Dateien |
|---|---|
| Rechnung | `modell` (Erträge), `regionen` (Klima, Kalender, Vergleichsstand), `obst`, `tiere`, `nutztiere`, `f6` (Unkraut, Kompost, Wasser, Strom, Ranken, Trocknen, Land), `vorhaben`, `modi` und `rechnen` (gleiche Rechnung überall) |
| `neue-regionen` | Hält das Spiel eine unbekannte Region aus? Vier Prüfregionen aus `pruefregionen.js`, Liste der bekannten Lücken (Etappe Y) |
| Regionen und Startgärten | `f1` (Schema, Schalter), `f2` (Maßstab), `f3` (Palette, Kontrast), `f5` (Terrassen, Bach, Veranda, alter Garten) |
| Figur und Tiere im Bild | `puppe-katalog`, `f4` (Gesten, Kataloge, Lichterkette), `f0b`, `runde10`, `runde10b` (Kleidung, Vogelbuch, winterfest), `runde13` (Werkzeuge, Leiter), `etappe1` |
| Garten und Bauten | `runde11` (zweite Tonne), `runde12` (Säen, Katzen, Hund, Netze), `runde14` (Teich, Hecke, Baukasten, Strom), `runde16` |
| Bedienung | `garten` (Beet, Planen, Speichern), `cozy`, `spass`, `runde9`, `etappe2` (Stufen, Tutorial), `etappe-x` (erste Stunde: Anfang und Schluss, einmalige Hinweise, Ziele, Rundgang), `etappe2b` (Wege, Wörter, Dialoge), `darstellung`, `treffer` (Antippen), `f7` (Gartenbuch, Meldungen), `f0`, `etappe4` (Weltkarte, Deko), `runde15` (Info) |
| Handy | `mobil`, `handy` |

## Feste Daten

- `vergleich-sued.json`: Vergleichsstand Süddeutschland. Er bleibt gleich. Neu schreiben (`VERGLEICH_NEU=1`) nur bei einer beabsichtigten Datenänderung, deren Wirkung im Commit einzeln nachgewiesen ist.
- `klima-mittel.json`: Monatsmittel, an denen das Klima gemessen wird. `testgarten.json`: der feste Garten der Tests. `garten-v36.json`: alter Spielstand.

## Hinweise

- Zwei Läufe zugleich nur mit eigenem Port (`PW_PORT=4331`) und eigener Kopie des Projekts.
- Tests, die den alten Stil brauchen, öffnen `index.html?stil=klassisch` und sind mit „C3-6“ gekennzeichnet.
- Keinen Test löschen oder überspringen, um grün zu werden.
