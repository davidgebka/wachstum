# Tests

Ende-zu-Ende-Tests für den Prototyp mit Playwright.

```sh
python3 ../prototype/build.py   # index.html neu bauen
npm install
npx playwright install chromium # nur beim ersten Mal, falls kein Chromium vorhanden ist
npm test
```

- `garten.spec.js`: Bedienung (Feld belegen, Rückgängig, Aufgaben abhaken, Sorten, Fensterbank, Einkaufsliste, Fruchtfolge, Wetterbericht mit nachgestellter Open-Meteo-Antwort, bereinigter Spielstand, offline nach dem ersten Besuch)
- `modell.spec.js`: Plausibilität der Simulation (Erträge je Kultur an vier Standorten, Rechenzeit)
- `tiere.spec.js`: Katze (Scharren, Zweige, Haufen wegräumen, gleich in beiden Modi, streicheln), Meisen und Nistkasten, Bestäubung, Schnecke antippen
- `mobil.spec.js`: Handy-Ansicht (Pixel 7)
