# Wachstum

Ein gemütliches Gartenspiel mit wissenschaftlicher Grundlage, in dem sich auch echte Beete planen lassen.

## [▶ Jetzt spielen](https://davidgebka.github.io/wachstum/prototype/)

Läuft im Browser, lässt sich als App installieren und funktioniert offline.

Es gibt sechs Gärten: Süddeutschland, Ligurien, Tōhoku, Südisland, New York und Xochimilco, jeder mit eigenem Klima, eigener Zeit, eigenen Pflanzen und Tieren, eigener Aufgabe und eigener Sprache der Figur. Man kann zuschauen, mithelfen, selbst gärtnern oder planen. Version und Neuerungen stehen im Spiel unter „Menü & Info“ und in [`prototype/src/info.json`](prototype/src/info.json).

## Dokumente

| Wo | Was |
|---|---|
| [docs/11-roadmap.md](docs/11-roadmap.md) | Was als Nächstes kommt, offene Ideen, Entscheidungen |
| [docs/game-design-review.md](docs/game-design-review.md) | Spieldesign: Grundsätze, Prüfung, Verbesserungen (englisch) |
| [docs/modell.md](docs/modell.md) | Wie das Spiel rechnet, mit Quellen |
| [docs/stil/](docs/stil/) | [Stil-Regelwerk](docs/stil/regelwerk.md), [Palette](docs/stil/palette.md), [Meldungen, Fenster und Antippen](docs/stil/meldungen.md) |
| [docs/regionen/](docs/regionen/README.md) | Recherche je Region und [Regelwerk für Regionspakete](docs/regionen/REGELWERK.md) |
| [docs/referenz/](docs/referenz/README.md) | Hintergrundwissen über Gärten |
| [docs/archiv/](docs/archiv/) | Die alte Roadmap bis `v0.45` |
| [AGENTS.md](AGENTS.md) | Kurzanleitung für Agenten |

## Aufbau

| Ordner | Inhalt |
|---|---|
| `prototype/src/` | Das Spiel: `shell.html` (Seite), `css/` (Stile, ein Abschnitt je Bauteil), `js/` (Module, nach Namen sortiert zusammengefügt). `python3 prototype/build.py` baut daraus `index.html`, `artifact.html` und `sw.js` |
| `tests/` | [Tests](tests/README.md) und Prüfung der Regionen |
| `tools/` | Regionen-Datenbank mit [Inspektor](tools/region-inspector.html), Schema, Palette; `figuren/` setzt Bildentwürfe in Figuren und Tiere um |
