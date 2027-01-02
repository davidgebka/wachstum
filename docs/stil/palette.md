# Palette: wo Farben stehen und wie daraus das Bild wird

**Farbwerte ändern:** nur in `prototype/src/js/00-farbtopf.js`. Danach `python3 prototype/build.py`.

## Der Weg einer Farbe
| Stufe | Datei | Was hier entschieden wird |
|---|---|---|
| 1 Topf | `00-farbtopf.js` | `TOPF`: Name und Wert. `HAUT`: sechs Hauttöne, unabhängig vom Topf. `TOPF_ERSATZ`: wer einspringt, wenn eine Region eine Farbe nicht hat. `UEBERDRUCK`: Tönung nach Jahreszeit und Tageszeit. `MISCH`: womit gemischt wird (Schatten, Licht, Nacht, Weiß, Schwarz) |
| 2 Rollen | `00l-paletten-labor.js`, `basis20` | Welche Topffarbe Laub, Dach, Wasser, Erde … bekommt (gilt überall) |
| 3 Region | `15-region-<k>.js`, Feld `farben` | Welche etwa 11 Farben die Region hat (`liste`), abweichende Rollen (`rollen`), Hintergrund, Oberfläche (`ui`), abstrakter Modus, Kleidung |
| 4 Zusammenbau | `15b-regionspalette.js` | Rechnet 1 bis 3 zu `STYLE.paletten.region` zusammen; `palSnap` zieht jede andere Farbe auf eine Farbe der Region |
| 5 Oberfläche | `15c-oberflaeche.js` | Leitet Menüfarben hell und dunkel ab und sichert den Kontrast 4,5 : 1 |

`STYLE.topf`, `STYLE.topfErsatz` und `STYLE.ueberdruck` sind nur andere Namen für Stufe 1.

## Regeln
- Code und Pakete schreiben `TOPF.holz`, nie den Wert. `tests/check-regions.js` nennt Datei und Zeile, wenn doch einer drinsteht.
- Auch das CSS (`src/css/`) und das Ladebild in `shell.html` schreiben `TOPF.holz`; `build.py` setzt den Wert ein. Durchsichtig: `color-mix(in srgb,TOPF.tinte 45%,transparent)`. Im Programm: `STYLE.aufl('@K/0.45')`.
- Farben in Bildchen und Balken der Oberfläche stehen beim Zweck in `00j-stil-ui.js` (`UIC.sonneIcon`). Jede nennt eine Topffarbe, eine neue Palette zieht sie also von selbst mit. Ersetzt eine Region einen mittleren Ton durch Papier, dunkelt `15c-oberflaeche.js` ihn ab, bis er sich von der Karte abhebt (mindestens 1,3 : 1; `tests/farben.spec.js`).
- Eigene Tabellen dürfen Werte haben: die Grundpalette `00i`, die Paletten zum Ausprobieren `00l` und die Tierbilder `00o`. Sie laufen im Spiel über `palSnap`.
- Neue Farbe: in `TOPF` eintragen, in `TOPF_ERSATZ` eine Reihe dafür angeben, dann in `farben.liste` der Region nennen.
- Farbe umbenennen oder entfernen: erst alle Stellen ändern (die Prüfung findet `TOPF.name`; Stellen über `STYLE.topf.name` mit der Suche), dann den Topf.
- `region-patch.json` aus dem Inspektor enthält Werte. Beim Übernehmen als `TOPF.name` schreiben.

## Werkzeug
```bash
node tools/palette.js                                  # Bericht: Nutzung je Region, zu ähnliche Farben, ungenutzte Farben
node tools/palette.js --set holz=#7a4a2c meer=#5fa3ab  # Werte ändern
node tools/palette.js --check                          # nur prüfen
```
`--set` merkt sich den alten Wert in `TOPF_FRUEHER`. So übernehmen gespeicherte Gärten, etwa mit selbst gewählter Wandfarbe, den neuen Wert.

## Stand 22.12.2026
- Sieben Topffarben stehen in keiner Regionsliste (Kohle, Creme, Stroh, Bronze, Dunkelholz, Blattgrün, Schnee). Der Code nennt sie, das Bild zeigt den Ersatz aus `TOPF_ERSATZ`.
- Schwer zu unterscheiden: Papier/Creme, Kohle/Tinte, Papier/Sand (Sand und Papier stehen in Ligurien beide in der Liste).

## Ganze Paletten ausprobieren
`00l-paletten-labor.js` enthält Paletten als Tabelle „Farbe → Rollen“, das Format steht im Kopf der Datei.
1. Block `acht` unter neuem Namen kopieren, Farben und Rollen ändern, `python3 prototype/build.py`. Fehlende Rollen fallen auf die Grundpalette zurück.
2. `?palette=NAME` an die Adresse hängen. Die Wahl wird gemerkt; `?palette=standard` löscht sie.
3. Ein Block `effekte` stellt Lichtstufen, Papierkorn und Schattentönung ein; Vorbild ohne Effekte ist `acht-flach`.
