# DESIGN.md – Regeln für die Oberfläche

> **Status: Entwurf vom 23.12.2026, noch nicht freigegeben.** Im Spiel ist nichts davon umgesetzt. Grundlage: [`docs/14-oberflaeche-bestand.md`](docs/14-oberflaeche-bestand.md). Ansehen: [`docs/stil/entwuerfe/oberflaeche.html`](docs/stil/entwuerfe/oberflaeche.html).

Gilt für alles, was HTML und CSS ist: Leisten, Karten, Menüs, Dialoge. Für die Gartenwelt gelten `docs/stil/regelwerk.md` und `docs/stil/palette.md`.

## 1. Charakter
Bedrucktes Papier: matte Flächen, dunkle Kontur, harter Versatzschatten. Keine Verläufe, kein Glas, keine weichen Schatten. Der Garten ist die Hauptsache, die Oberfläche hält sich zurück.

## 2. Farbe
Farben kommen aus der Regionspalette (`15c-oberflaeche.js`) und heißen nach ihrer Aufgabe. In CSS stehen nur diese Namen, nie Hexwerte.

| Aufgabe | Name | Nur dafür |
|---|---|---|
| Schrift, **Ausgewähltes** | `--ink` | Text; Füllung bzw. Rahmen des Gewählten |
| Nebentext | `--mute` | Erklärungen, Etiketten, Zeile über dem Dialogtitel |
| **Hauptknopf**, Fokusring | `--acc` | höchstens ein gefüllter Hauptknopf je Ansicht |
| Dringend, Löschen | `--acc-ink` | Text, der eine Handlung verlangt; Löschknopf |
| Geschafft, gut | `--ok`, `--tg` | Zustand, nie „ausgewählt“ |
| Hinweis | `--warn`, `--tw` | Warnung; warme Aufgabenkarte |
| Flächen | `--bg`, `--panel`, `--soft` | Grund, Karte, abgesetzte Fläche |
| Linien | `--frame`, `--line` | Knöpfe und Schwebendes; ruhige Karten |

Kontrast mindestens 4,5 : 1 (heute überall erfüllt). Farbe nie als einziges Zeichen: immer Wort, Haken oder Symbol dazu.

## 3. Maße

| | Werte | Namen |
|---|---|---|
| Schrift | 12 · 13 · 14 · 16 · 20 · 24 px | `--t1` bis `--t6` |
| Stärke | 400 Text · 600 Etikett · 800 Titel und Knopf | |
| Abstand | 2 · 4 · 6 · 8 · 12 · 16 · 24 px | `--a1` bis `--a7` |
| Ecken | 4 Farbfeld · 10 innen (Feld, Bild, Segment) · 14 Karte · 18 Dialog und Blatt · rund (99) | `--r1` bis `--r4`, `--rr` |
| Schatten | 2/2 liegt auf · 3/3 schwebt · 5/5 Dialog | `--s1` bis `--s3` |
| Rand | 1,5 px; 2 px nur für Dialog und Gewähltes | |
| Knopfhöhe | Rechner 40, klein 32; Handy immer 44 | `--h`, `--hk` |
| Umbruch | 820 px (Handy), 420 px (schmal) | |
| Ebenen | Szene 1 · Beschriftung 2 · Leisten 3 · Menüs 6 · Meldung 20 · Werkzeug am Finger 40 | |

**Ausnahmen:** Text in Diagrammen (SVG) ab 10 px, Druckansicht, Flächen mit Pixelmaß aus der Szene.

**Umstellung der alten Werte:** 10,5–12 → 12 · 12,5–13,2 → 13 · 13,5–14,5 → 14 · 15–17 → 16 · 18–22 → 20 · ab 23 → 24. Ecken 8–12 → 10 · 13–16 → 14 · 17–20 bei Knöpfen → rund. Abstände 3 → 4 · 5 → 6 · 7 und 9 → 8 · 10 und 11 → 12 · 13 bis 18 → 16.

## 4. Bausteine

| Baustein | Regel | ersetzt |
|---|---|---|
| **Knopf** `.kn` | Fünf Arten: Haupt, Neben, Leise, Löschen, Rund. Immer rund an den Enden. | `btn`, `btn ghost`, `mini`, `czGo`, `czBig`, `omB`, `bauBtn`, `coachB`, `czWhy`, `czLupe` |
| **Segment** `.seg` | 2 bis 5 feste Möglichkeiten, genau eine gilt. Gewählt = schwarz. | `modeSeg`, `cseg`, `tempo`, `seg`, `sideTabs`, `nbTabs` |
| **Filterchip** `.chip` | Filter oder Ein/Aus einer Ansicht. Gewählt = schwarz. | `chip`, `chipb`, `bauFil` |
| **Karte** `.karte` | Bild · Titel mit Nebentext · Aktion rechts. Eine Bauart für alle Listen; warm oder grün nur als Zustand. | `czCard`, `bookCard`, `dekoCard`, `wkCard`, `cand`, `act` |
| **Wahlkarte** `.karte.wahl` | Ganze Karte antippbar. Gewählt = 2 px schwarzer Rand. Der erste Eintrag wird nicht hervorgehoben. | `tourPick`, `wishB`, `th`, `sw`, `dsPalBtn` |
| **Schalter** `.switch` | An/Aus. Keine Kontrollkästchen des Browsers. | `sysRow`-Kästchen |
| **Feld** `.fld` | Etikett darüber, Schrift 16 px (sonst zoomt das iPhone). Regler und Auswahl im eigenen Stil. | Browserregler, Dateiauswahl |

**Dialog:** kleine Zeile (grau) → Titel → ein Satz → Inhalt → Aktionen unten rechts, Hauptknopf ganz rechts und beim Scrollen sichtbar. „×“ oben rechts. Breite 520, mit Vorschau oder Raster 720.

**Leere und gesperrte Dinge:** Kein „Gesperrt“-Knopf. Gesperrtes steht am Ende in einer zugeklappten Gruppe mit dem Grund als Überschrift („Ab Jahr 2“), in voller Lesbarkeit. Leeres erklärt in einem Satz, wie es sich füllt.

**Symbole:** Eine Bedeutung je Symbol. „⋯“ steht nur für das Menü.

## 5. Absichern
Nach der Umstellung prüft `tests/` den Stilteil von `shell.html` und die Inline-Styles in `js/`: keine Hexwerte, keine Schriftgröße, Ecke oder Schatten außerhalb der Namen, kein `var(--x)` ohne Definition. Neue Bausteine kommen zuerst hierher, dann ins Spiel. `node tests/ui-inventar.js` misst den Stand neu.
