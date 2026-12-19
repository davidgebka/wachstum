# C1: Stil-Mockups (Etappe 3)

Drei Stilrichtungen an einer festen Testszene (Standardgarten Süd, 16. Juli, Beet III, Zwetschgenbaum, Schuppen mit Tonne, Stück Wiese), jeweils Mittag und Abend, Desktop (1280 × 800) und Handy (Pixel 7), dazu "heute" als Vergleich.

**Das Spiel ist unverändert.** Die Mockups sind ein Laufzeit-Überzug (`tests/stil/stile.js`): Er umhüllt `R.render`, setzt vor jedem Bild Licht, Farben, Schatten, Nebel und Nachbearbeitung und tauscht bei B die Materialien. Formen, Pflanzenbilder und Spiellogik bleiben die heutigen.

- `blatt-desktop.jpg`, `blatt-handy.jpg`: Kontaktbögen (Vorbilder oben, Handy mit 1:1-Ausschnitt des Beets).
- `{heute,A,B,C}-{mittag,abend}-{desktop,handy}.jpg`: Einzelbilder.
- `messung.json`: Messwerte.

## Neu erzeugen

```
node tests/stil/c1-mockups.js        # startet selbst einen Server auf Port 4174
python3 tests/stil/c1-live.py [Pfad]  # Live-Seite mit Umschalter fürs Handy (nicht committen)
```

## Richtungen

- **A Papier und Gouache**: matte Flächen, Papierkörnung im Shader, farbige weiche Schatten (PCF weich), Creme-Grund mit warmer Vignette, Garten als Platte mit weichem Schlagschatten. Keine Linien.
- **B Comic**: `MeshToonMaterial` mit 2 Bändern, harte Schatten (PCF), feine dunkelbraune/violette Kantenlinien (Inverted Hull, gemittelte Normalen, ca. 1,7 px) nur an Schuppen, Beeteinfassung, Stamm und Ästen, Tonne. Klarer Himmelsverlauf, kräftigere Akzente.
- **C Ebenen-Diorama**: entsättigte Palette, runde Scheibe, die zum Rand hin im Nebel verschwindet (Tiefennebel plus Dunstscheibe), drei Hügelebenen mit abnehmendem Kontrast, Mittag Pollen, Abend Glühwürmchen, Fensterschein.

Fensterschein am Abend gibt es in allen drei Richtungen (Emissive plus Leuchtfleck).

## Messung (Desktop 910 × 800 Spielfläche, Handy 412 × 521)

Erde/Rasen: Kontrast (WCAG) aus dem gerenderten Bild, Median 7 × 7 px, Pflanzen ausgeblendet. Pflanze/Erde: Blatt gegen Erde, Median 5 × 5 px. Renderzeit: Median von 60 Bildern mit `readPixels` nach jedem Bild. **Läuft in SwiftShader (Software): nur das Verhältnis zu "heute" ist aussagekräftig**, nicht die Millisekunden. Faktor = Desktop / Handy.

| Stil | Zeit | Erde/Rasen | Pflanze/Erde | ms Desktop | ms Handy | Faktor zu heute (D / H) | Draw Calls | Dreiecke |
|---|---|---|---|---|---|---|---|---|
| heute | mittag | 1.47 | 4.98 | 9.30 | 8.70 | 1 / 1 | 141 | 4364 |
| heute | abend | 1.10 | 1.20 | 9.80 | 8.50 | 1 / 1 | 140 | 4362 |
| A | mittag | 4.65 | 2.13 | 29.70 | 24.40 | 3.19 / 2.8 | 140 | 4362 |
| A | abend | 4.23 | 1.53 | 28.50 | 24.80 | 2.91 / 2.92 | 142 | 4366 |
| B | mittag | 6.00 | 1.99 | 33.90 | 27.80 | 3.65 / 3.2 | 178 | 5194 |
| B | abend | 5.55 | 1.52 | 32.10 | 25.50 | 3.28 / 3 | 180 | 5198 |
| C | mittag | 4.37 | 1.97 | 49.30 | 39.20 | 5.3 / 4.51 | 170 | 4425 |
| C | abend | 7.81 | 1.25 | 49.40 | 41.80 | 5.04 / 4.92 | 182 | 4449 |

Hinweis zu Pflanze/Erde: "heute" misst am Mittag mit hellerer Erde einen höheren Wert; die dunkle Erde der neuen Stile (nötig für 3:1 gegen Rasen) lässt dunkle Blätter schwächer abheben. Die Pflanzenbilder sind unbeleuchtet und werden deshalb im Überzug aufgehellt (Multiplikator je Stil). Im echten Umbau sollten die Pflanzenfarben selbst etwas heller und wärmer werden.

## Angepasste Palettenwerte (gegenüber Stilblatt Abschnitt 3)

Stilblatt Mittag: Erde `#7D5C43`, Rasen `#72A14D` (2,0:1). Für A und C auf mindestens 3:1 nachgeschärft (Rasen heller, Erde dunkler), Beeteinfassung (Oberkante) heller als beides:

| | Erde Mittag | Rasen Mittag | Beeteinfassung oben |
|---|---|---|---|
| A | `#5C4333` | `#9DC265` | `#F4E2B8` |
| B | `#583B2A` | `#A2CC5C` | `#FBE6B0` |
| C | `#54443A` | `#9DB57A` | `#E8DCC0` |

Abend (A/B/C): Erde `#4A342C`/`#43302A`/`#3A2D30`, Rasen `#9CC06A`/`#7FCC78`/`#93B583`. Alle weiteren Rollenfarben stehen in `PAL` und `LOOK` in `tests/stil/stile.js`. Licht, Schattenfarbe und Körnung je Stil ebenfalls dort.

## Bekannte Grenzen

- Formen bleiben die heutigen (Pflanzen sind Bildtafeln, Bäume Polster). Pflanzen werfen keine echten Schatten (Bildtafeln), nur die vorhandenen Kontaktflecken.
- Die Platte (A, B) und die Scheibe (C) sind nur für die Testszene gebaut; im Spiel wären Rasenrand, Wege und Beete selbst anzupassen.
- Der Überzug blendet alles außerhalb der Testszene aus und setzt den Himmel als eigene Ebene; im Spiel müssten Himmel, Abend-Overlay und Licht aus dem Paket kommen.
- Das Spiel dunkelt am Abend heute stark ab (siehe Zeile "heute"); die neuen Stile hellen den Abend bewusst auf, damit Beete lesbar bleiben.
- Bildrate: SwiftShader überzeichnet Fragment-Kosten (Schatten, Körnung, Nebelscheibe) stark; auf echten GPUs ist der Abstand zu "heute" deutlich kleiner. Auf einem Handy gegenprüfen mit `c1-live.py`.
- Kantenlinien (B) hängen an gemittelten Normalen; an Pflanzen, Laub, Rasen gibt es keine. Beim Wechsel der Beetgröße im Spiel müssten Hüllen mitwachsen (hier per Mesh-Kind gelöst).
