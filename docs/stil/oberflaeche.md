# Oberfläche: Rollen und Maße

Regeln in `prototype/src/shell.html` nennen **Aufgaben und Namen**, nie Farbwerte oder eigene Größen. Die Farbe einer Aufgabe kommt aus der Palette der Region: Rot ist nicht überall Rot. `tests/check-regions.js` meldet feste Farbwerte, unbekannte Variablen, eigene Größen, Ecken und Schriftstärken.

## Rollen

| Rolle | Aufgabe | ohne Angabe |
|---|---|---|
| `--haupt`, `--on-haupt` | der eine gefüllte Hauptknopf einer Ansicht | Akzent der Region, Papierweiß |
| `--weg` | löschen, abbauen, abbrechen einer Baustelle; umrandeter Knopf, immer mit Wort | Akzent als Schrift |
| `--eilt` | dringend, Warnung, passt nicht; immer mit Wort oder Zeichen | Akzent als Schrift |
| `--wahl`, `--on-wahl` | ausgewählt oder eingeschaltet | Tinte und Papier der Region |
| `--fokus` | Tastaturrahmen, Zeiger des Tutorials | Akzent |
| `--ok`, `--tg` / `--warn`, `--tw` / `--wa`, `--gold` | gut / Aufmerksamkeit / Wasser, Sterne | aus `farben.ui` |

Eine Region legt eine Rolle um, indem sie in `farben.ui` einen Namen aus ihrer Palette einträgt, zum Beispiel `weg: 'terrakotta'` (Felder `haupt`, `weg`, `eilt`, `wahl`, `fokus`). `15c-oberflaeche.js` macht daraus für helles und dunkles Papier lesbare Farben.

## Ausgewählt

Knöpfe, Reiter und kurze Felder sind gefüllt mit `--wahl`. Karten mit Bild oder längerem Text bekommen einen Rand in `--wahl`. Andere Formen gibt es nicht.

## Knöpfe

| Art | Klasse | Wann |
|---|---|---|
| Hauptknopf | `.btn` | höchstens einer je Ansicht; im Fenster unten und beim Blättern sichtbar |
| Nebenknopf | `.btn.ghost` | alles andere; Knöpfe in Karten sind immer umrandet |
| Löschen | `.btn.weg` | entfernt etwas |
| Leise | `.btn.leise` | Text zum Antippen |
| Rund | | nur ein Zeichen, mit deutschem `aria-label` |

Mit dem Finger ist jedes Ziel mindestens 44 px groß.

**Geht ein Fenster unten weiter,** blendet sein Rand aus und ein Pfeil zeigt nach unten (`.mehr`, setzt sich in `88-sammeln.js` von selbst).

**Noch Gesperrtes** steht nicht als blasse Karte in der Auswahl. `data-sperr="Ab Jahr 2"` an der Karte genügt: `modal` fasst sie am Ende in eine Zeile, „Ab Jahr 2: Holzfass, Zisterne“.

## Maße

| Schrift | | Ecke | | Schatten | |
|---|---|---|---|---|---|
| `--s-klein` | 12 px | `--e-klein` | 4 px | `--sch-1` | 2 px, Knöpfe |
| `--s-neben` | 13 px | `--e-knopf` | 10 px | `--sch-2` | 3 px, Leisten |
| `--s-text` | 14 px | `--e-karte` | 14 px | `--sch-3` | 5 px, Fenster |
| `--s-gross` | 16 px | `--e-fenster` | 18 px | | |
| `--s-titel` | 20 px | `--e-rund` | rund | | |
| `--s-kopf` | 24 px | | | | |

Schriftstärken: 400, 600, 800. Ausnahmen sind nur der Druck, Schrift in gezeichneten Karten und Diagrammen und der Abendhimmel.

## Ein Name, ein Ort

- Ein Beet heißt überall wie auf seinem Schild: `beetN(b)` als Name, `beetQ(b)` im Satz („Beet „Gemüsebeet““). Namen in der Landessprache tragen eine kleine deutsche Bedeutung (`beetDe` im Paket); die deutschen Aufgaben benutzen sie. Die Figur sagt den Namen in ihrer Sprache.
- Oben links steht der Gartenname (Weltkarte) in einer Reihe mit den runden Knöpfen, darunter Tempo-Knopf und Wetter. Der Tempo-Knopf (`#tempoBtn`) zeigt, was gerade gilt, und geht Pause, Spielen, Schnell durch. Es gibt ihn nur, wo die Tempoleiste der Seitenleiste nicht ständig zu sehen ist: am Handy und beim Zuschauen.
- Am Rechner stehen Tag, Wetter und Pause nur in der Seitenleiste. Den Reiter „Zeit“ gibt es dort nur in Planen.
