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
- **Tests (Playwright):** [tests/](tests/)
- **Design-Feedback:** [docs/03-design-feedback.md](docs/03-design-feedback.md)
- **Design-Richtungen (10 Entwürfe):** Canvas „Wachstum – 10 Design-Richtungen“ in Claude: https://claude.ai/artifact/GwzcrRxVF5F8yRS7cF43S5

Status: **Version 0.20** (Etappe 3b + Review-Wellen 1–4 + Etappe 3c abgeschlossen, 21.12.2026) — Hybrid aus 3D-Siebdruck-Welt (Überdruck-Schattenfarbe, matte Low-Poly-Bäume/-Hecken, Kohlebeete, regionale Hügelsilhouetten, Abend-/Nacht-/Wetterlicht mit `#czEve`-Schnellknopf) und nativen, kantenlosen 2D-Figuren im kodifizierten Bézier-Papierschnitt-Stil (Gärtnerin mit 3/4-Ansichten in `00m2-puppe-formen.js` + `00n1-puppe-teile.js` + `00n2-puppe-zeichnen.js`, passende Hunde & Katzen in `00m3-tier-formen.js` + `00o-tier-katalog.js` mit `TIER_KAT` und regionalen Vorlagen, kräftige Pflanzen mit biologischen Keim-/Jugend- & Schossstadien, flache 2D-Vogelscheuche, scharfe Kleintiere, Randbüschel als Mähsignal) sowie angeglichener Papier-Oberfläche, 4-Punkt-Paletten-Grid und Stempel-Kompasswürfel. Drei Spielstufen (Zuschauen, Gärtnern, Planen), Tutorial, regionale Pakete (Süddeutschland, Ligurien, Japan als Datenbasis; Ziele/Rezepte/Blütenmeldungen/Biologie offen erweiterbar). Details und Neuerungen im Info-Knopf (`prototype/src/info.json`).
