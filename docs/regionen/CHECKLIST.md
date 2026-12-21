# Regions-Checkliste (Vorlage für neue Regionen)

Jede spielbare Region (`wip: false`) durchläuft automatisch den Validator `node tests/check-regions.js`. Damit künftige Regionen (`jp`, `is`, `nyc`, `lev`, `ke`, `kl`, `cr`) genauso reichhaltig und eigenständig wie **Süddeutschland** und **Ligurien** werden, gehören zu jedem Paket:

> **Datenbank- & Editor-Werkzeug (`tools/`):**
> - `node tools/region-db.js --matrix` — kompakter Paritätsvergleich aller Regionen
> - `node tools/region-db.js --json` — vollständiger kanonischer Snapshot (inkl. globaler Bäume, Kulturen, Vögel, Katzen, `RASTDRAW`, `AMBK`, `SAYS`)
> - `node tools/region-db.js --embed tools/region-inspector.html` — aktualisiert den Offline-Inspektor/Editor (`tools/region-inspector.html`) und `tools/region-db.json` nach jeder Änderung

## Pflichtfelder im Regionspaket (`prototype/src/js/15-region-<k>.js`)
- [ ] `wip: false` (erst schalten, wenn der Validator grün ist)
- [ ] `ownLook: true` (eigene Standardpalette; manuelle Wahl unter „Darstellung“ überschreibt weiterhin sauber)
- [ ] `n` & `gardenName` (Name der Region und des Startgartens)
- [ ] `g0()` (eigene Maße, Wege, Beete, Bäume, Kompost, Schuppen, `deko`-Startmöbel)
- [ ] `trees` (mind. 2–4 regionale Obstarten aus `OBST` inkl. `evergreen`, `frostMin`, `chillMin`, `leafCol`)
- [ ] `crops` (regionale Kulturliste inkl. eigener Spezialkulturen in `PLAN`/`NM2`/`SHAPES`/`TOPV`)
- [ ] `win` (monatlich/klimatisch passende Saat- und Pflanzfenster für jede Kultur)
- [ ] `birds` (mind. 15–23 echte regionale Arten mit saisonalen Monatskurven, Rollen `wurm`/`laus`/`beere` und gezeichnetem `BIRD`-Eintrag)
- [ ] `fauna` (`schnecke` sowie regionalspezifische Rollen wie `mauer` = Eidechse/Gecko, `laut` = Zikade)
- [ ] `cats` (eigene Nachbarskatzen inkl. Fellpalette in `GETC.katzenfelle`) & `pets` (Haustiervorschläge)
- [ ] `shed`, `edge`, `ground`, `scene`, `props`, `deko`, `pergola` (optional)
- [ ] `waterVessel` (`'barrel'` | `'cistern'`) & `labels` (`tank`, `tankPl`, `tankCrack`, `tank2Add`, `tank2Del`)
- [ ] `chr` (`hats`, optional `def` für regionale Standardkleidung)
- [ ] `pause` (`n`, `kopf`, `ort`, `heiss`, `regen`, `essen` & `trinken` mit gültigen `RASTDRAW`-Bildern, `sprueche`)
- [ ] `amb` (Umgebungsgeräusche mit gültigen `AMBK`-Synthesizern in `92-klang.js`)
- [ ] `music` (regionale Tonart `scale` (7), Melodie-Skala `penta`, Akkordfolgen `progs`, `rootOff`, `bpmScale`, `densScale`, Klangfarbe `voice` aus `MUSV` in `92-klang.js`)
- [ ] `birdCalls` (gewichtete regionale Vogelstimmen aus `CALLK` in `92-klang.js`, optional mit saisonalen Fenstern `von`/`bis`)
- [ ] `recipes` (mind. 6–10 regionale Rezepte mit gültigen Kulturkürzeln)
- [ ] `bloomMsg` & `goals` (inkl. `HATGOAL`-IDs `korbT`, `folge`, `fleiss`)
- [ ] `intro` (einmalige Begrüßungskarte beim ersten Besuch der Region)
- [ ] `say` (100 % der `SAYS`-Schlüssel außer `rast`, das aus `pause.sprueche` kommt)

## Signatur-Mechaniken (Orientierung)
| Region | Wasser / Klima | Architektur / Schatten | Flora / Fauna-Fokus |
|---|---|---|---|
| **Süddeutschland** (`sued`) | 4 Jahreszeiten, Tonne + Hahn | Holzschuppen, offene Wiese, Holzbank | Apfel, Zwetschge, Kirsche, Birne · 23 NABU-Vögel · Igel |
| **Ligurien** (`lig`) | Endliche Zisterne (1.200 l), 80 % Dach, kein Hahn | Trockenmauer, Kalkstein-Zisterne, Pergola, Steinschuppen | Olive, Feige, Zitrone, Artischocke, Fenchel, Aubergine, Rosmarin, Oregano · 23 Küsten-/Macchia-Vögel · Mauereidechse, Riccio, Zikade |
| **Japan / Tōhoku** (`jp`) | Schneewinter, Regenzeit (Tsuyu), Einmachen | Bambuszaun, dunkles Holz, Kawara-Ziegel | Kaki, Yuzu, Daikon, Edamame, Shiso · Kröte, Zikade, Windspiel |
| **Island** (`is`) | Erdwärme-Gewächshaus, Pflanzenlicht, kurzer Sommer | Gewächshaus, dunkler Basalt/Kies | Nordische Kräuter, Beeren, Wurzelgemüse |
| **New York** (`nyc`) | Städtische Hitzeinsel, Hochkisten | Ziegelmauer, community garden boxes | Stadtvögel, Tomaten, Kräuter, Kürbis |
| **Levante** (`lev`) | Heiße Trockenzeit, Zisterne, Klostermauer | Kalksteinmauer, Schattenlaube | Granatapfel, Feige, Olive, Heilkräuter |
| **Kerala** (`kl`) | Monsun, Mehrstock-Agroforst | Lateritstein, Palmdach | Kokos, Banane, Pfeffer, Gewürze |
| **Kenia / Xochimilco (Chinampas)** | Regen-/Trockenzeiten, Kapillar-Bewässerung vom Kanal | Kanäle, *ahuejote*-Weiden, Schlamm-Beete | Mais, Bohne, Kürbis, Chili, Amaranth, Cempasúchil, Axolotl |
| **Aotearoa (Māra Kai)** | Südhalbkugel, *maramataka*-Mondkalender, *rua kūmara* | *Mānuka*-Windschutz, Kies-/Steinmulch, *puke*-Hügel | *Kūmara*, *taro*, *hue*, *uwhi*, *tī kōuka*, *karaka*, *tūī*, *pīwakawaka* |
