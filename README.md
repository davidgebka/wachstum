# Wachstum

Ein gemütliches Garten-Idle-Spiel mit wissenschaftlicher Grundlage – und zugleich ein Werkzeug, um echte Gemüsebeete zu planen.

- **Klickbarer Prototyp (3D-Garten):** [prototype/](prototype/) – online unter https://davidgebka.github.io/wachstum/prototype/ (als App installierbar, läuft offline)
- **Recherche & Konzept:** [docs/01-recherche-und-konzept.md](docs/01-recherche-und-konzept.md)
- **Theme-Architektur:** [docs/02-theme-architektur.md](docs/02-theme-architektur.md)
- **Ansichten, 3D-Kern und Mobil:** [docs/04-ansichten-und-3d.md](docs/04-ansichten-und-3d.md)
- **Modell und Funktionen (Licht, Wärmesumme, Frost, Krautfäule nach Hutton, Platzbedarf, Sorten, Fruchtfolge, Blattläuse, Kompost, eigener Garten, Tagebuch, Kalibrierung):** [docs/05-modell-und-funktionen.md](docs/05-modell-und-funktionen.md)
- **Zwei Modi: Planung und Cozy, eine Simulation:** [docs/06-zwei-modi.md](docs/06-zwei-modi.md)
- **Obstbäume: Schnitt, Veredeln, Bestäubung, Schorf, Alternanz:** [docs/07-obstbaeume.md](docs/07-obstbaeume.md)
- **Tiere, Ökosystem und Regionen:** [docs/08-oekosystem-und-regionen.md](docs/08-oekosystem-und-regionen.md)
- **Roadmap (was als Nächstes kommt):** [docs/11-roadmap.md](docs/11-roadmap.md) (älterer Stand: [docs/09-roadmap.md](docs/09-roadmap.md))
- **Interface-Review:** [docs/12-interface-review.md](docs/12-interface-review.md)
- **App-Review & Verbesserungen:** [docs/13-app-review-und-verbesserungen.md](docs/13-app-review-und-verbesserungen.md)
- **Tests (Playwright) & Regions-Validator:** [tests/](tests/) (`node tests/check-regions.js`)
- **Regions- & Asset-Datenbank / Editor:** [tools/](tools/) (`node tools/region-db.js`, [tools/region-inspector.html](tools/region-inspector.html))
- **Agenten-Leitfaden:** [AGENTS.md](AGENTS.md)
- **Design-Feedback:** [docs/03-design-feedback.md](docs/03-design-feedback.md)
- **Design-Richtungen (10 Entwürfe):** Canvas „Wachstum – 10 Design-Richtungen“ in Claude: https://claude.ai/artifact/GwzcrRxVF5F8yRS7cF43S5

Status: **Version 0.25** (Etappe 3b + 3c + 4 + **Etappe 5: Ligurien**, 21.12.2026) — Hybrid aus 3D-Siebdruck-Welt und nativen, kantenlosen 2D-Figuren im Bézier-Papierschnitt-Stil sowie **Weltkarte & „Meine Gärten“ (D3)**, **Naturbuch mit 4 Reitern & Profil-Freischaltung (R8)** und **regionalem Deko-Katalog (A3)**. Spielbare Regionen: **Süddeutschland** (`Mein Stückle`: 4 Obstbäume, 29 Kulturen, 23 Vögel) und **Ligurien** (`Orto sulla fascia`: Olive/Feige/Zitrone, 5 mediterrane Kulturen, 23 Küsten-/Macchia-Vögel, Mauereidechse, Kalkstein-Zisterne, Pergola, Mokka-Pause, 10 Rezepte, 20 Ziele, 4 Kapitel, 100 % italienische Sprechblasen); Japan (`東北の畑`) als Gerüst. Details und Neuerungen im Info-Knopf (`prototype/src/info.json`).
