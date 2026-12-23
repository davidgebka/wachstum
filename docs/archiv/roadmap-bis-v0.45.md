> **Archiv.** Stand der Roadmap bis `v0.45` (23.12.2026), unverändert aufgehoben, damit Nummern wie F4, D3, R8 oder R2-2.7 auffindbar bleiben. Gültig ist nur [`../11-roadmap.md`](../11-roadmap.md). Hier genannte Dokumente `01` bis `10`, `12`, `13`, `docs/auftraege/`, die Bilder aus C1 bis C3 und `tests/stil/` gibt es nicht mehr; sie stehen in der Git-Geschichte (letzter Stand: Commit `c533168`).

# 11 – Roadmap (Gesamtplan & aktueller Stand)

**Stand: 23. Dezember 2026** · **`v0.45`** (Etappen F, N und M fertig; offen aus F nur F7.8, die neue Palette, die getrennt entsteht).

> **Kurzüberblick – wo stehen wir gerade?**
> - **✅ Fertig (`v0.19`–`v0.21`):** Süddeutschland in der Hybrid-Optik, Review-Wellen 1–4, Etappe 3c (Bézier-Gärtnerin & Papier-Puppen-Tiere), **Etappe 4** (D3 Weltkarte & „Meine Gärten“, R8 Freischaltung & Naturbuch, A3 Deko-Katalog) und **B1-Grundlagen** (R4b, R4c, endliche Zisterne).
> - **✅ Fertig (`v0.22`–`v0.25`, Etappe 5):** **Ligurien (`Liguria`)** voll lokalisiert, eigener Startgarten, Flora/Fauna, Zisterne, Pergola, Mokka-Pause.
> - **✅ Fertig (`v0.26`–`v0.28`, Etappe 6):** regionale Musik & Vogelrufe, **Japan/Tōhoku (`東北`)** live (Morioka/Sendai/Yamagata, Kaki/Yuzu/Ume, 100 % japanische Sprechblasen); danach UI-Reorganisation v2, Bug-Batch 1 & 2, basis20-Palette.
> - **✅ Etappe F – Fundament & Sammlung (22.12.)**, siehe eigener Abschnitt unten (**E20–E25**). F0 und F0b sind erledigt, F1 (`v0.31`), F2 (`v0.32`), F3 (`v0.33`) F4 (`v0.34` bis `v0.36`), F5 (`v0.37`) und F6 (`v0.38`, `v0.39`) ebenfalls. **F7** (`v0.40`, `v0.41`) ist fertig, nur die Abnahme der UI-Farben folgt mit der neuen Palette.
> - **✅ Großes Durchspielen (`v0.43`, 23.12.)**: Bedienung und Spielbarkeit am Handy geprüft (Tutorial in drei Regionen, vier Stufen, Hochkant und quer, drei Spieljahre je Region) und verbessert: feste Stufenwahl unten, Gartenname als Knopf zur großen Weltkarte, freie Sicht beim Platzieren, Tutorial zeigt jeden Schritt, Karten schließen beim Tipp daneben, Ziele für spätere Jahre. Beim Platzieren zeigt eine Schattierung, wo etwas hinpasst; ziehen verschiebt, Griffe an den Ecken ändern die Größe (`84c-platz.js`, gilt für alles). Tests: `handy.spec.js`.
> - **✅ Etappe N – sechs Nutztiere (`v0.42`, 23.12.)**: Hühner, Bienen, Laufenten, Schafe, Ziegen, Seidenraupen, siehe eigener Abschnitt.
> - **✅ Etappe M, Schritt M1 (`v0.44`, 23.12.)**: Beim Zuschauen baut und stellt die Figur selbst um (Sitzplätze, Beete, Regenspeicher, Kompost), mit Grund, Anhalten und Zurücknehmen (`28v-vorhaben.js`, `91c-vorhaben.js`).
> - **✅ Etappe M, Schritte M2 und M3 (`v0.45`, 23.12.)**: In Mithilfe schlägt die Figur vor (Ja, Später, Nein). Neue Vorhaben: Wasserschale, Nistkasten, Teich, Hecke, Bienen, Hühner, Laufenten, neues Land. Bericht beim Wechsel aus dem Zuschauen.
> - **⏭️ Als Nächstes, vor den neuen Regionen (beschlossen 23.12.):** **Etappe P – Projekt aufräumen**, dann **Etappe U – UI-Prüfung und Verbesserungen**, siehe eigener Abschnitt. Erst danach **Island (Etappe 7)** → New York → Levante.

Diese Roadmap löst `09-roadmap.md` als Arbeitsplan ab. `09`, `10`, `12` und `13` bleiben als Nachschlagewerk für Details, Quellen und Reviews.

---

## Etappen-Übersicht (was ist fertig, was kommt)

Grundsatz (**E6**): **erst Fixes, dann Tutorial, dann Stil, dann Weltkarte, dann Regionen einzeln** (jede mit eigener Veröffentlichung).

| Etappe | Status | Inhalt | Hinweis / Stand |
|---|---|---|---|
| **1** | ✅ Erledigt | A1 Bugs, A2 Standardwerte, A4 Wasser (Schlauch, Sprenkler), A5 Pause (Vesper) | Umgesetzt (`docs/auftraege/README.md`) |
| **2** | ✅ Erledigt | D1 drei Spielstufen, D4 Tutorial (8 Schritte), Freischalt-Mechanismus im Profil | Umgesetzt (`docs/auftraege/README.md`) |
| **2b** | ✅ Erledigt | D2 Interface-Review (A1–A6, B1–B7, C1–C8) | Veröffentlicht als **`v0.17`** (`docs/12-interface-review.md`) |
| **3** | ✅ Erledigt | C1 Look-Studie, C2 Stil-Schicht, C3 Papier-Look (Schritte 1–6) | Veröffentlicht als **`v0.18`** (19./20.12.) |
| **3b** | ✅ Erledigt | Visuelle Neuausrichtung: `klassisch` archiviert, 3D-Siebdruck + nativer 2D-Neubau (P1–P3, O3, E19), Wetter/Nacht (W1/W2), Randbüschel, Papier-UI (U1–U4), F1/F7/F9 | Veröffentlicht als **`v0.19`** (20.12.) |
| **3b+** | ✅ Erledigt | Review-Wellen 1–4 (`docs/13`): Bugfixes, Paletten-Grid, 392 KB Altcode raus, `#czEve`-Abendknopf, E18 `REG`-Listen, E19 Schossen/Seneszenz, Barrierefreiheit, `tests/ui-audit.py` + CI-Zwischenschritt | Veröffentlicht in **`v0.19.4`–`v0.19.5`** (`b828277`) |
| **3c** | ✅ Erledigt | **Stil-Kodifizierung & Papier-Puppen-Tiere**: Bézier-Hybrid-Gärtnerin (`00m2-puppe-formen.js` + `00n2-puppe-zeichnen.js`), Stil-Vertrag (`docs/stil/papier-puppe-stil.md`), `PUP_KAT`-Prüfnetz (`tests/puppe-katalog.spec.js`), `TIER_FORMEN` + `TIER_KAT` (Hund & Katze aktiv, regionale Presets) | Veröffentlicht als **`v0.20`** (21.12.) |
| **4** | ✅ Erledigt | **D3 Weltkarte & „Meine Gärten“**, **R8** (Freischaltung, Herkunft, Ziel-Arten, Naturbuch), **A3 Deko-Katalog** | Umgesetzt als **`v0.21`** (21.12., `12c-frei.js`, `85m-deko.js`, `85n-weltkarte.js`, `88c-naturbuch.js`) |
| **5** | ✅ Erledigt | **Ligurien** als volles Paket (inkl. B1 R4b/R4c/Zisterne, Imperia, italienische Sprechblasen, Mokka-Pause, 9 Rezepte, Deko) | Umgesetzt als **`v0.22`–`v0.25`** (21.12., auf Weltkarte spielbar) |
| **6** | ✅ Erledigt | **Japan (Tōhoku)** als volles Paket, dazu regionale Musik/Vogelrufe, UI v2, Bug-Batch 1 & 2, basis20-Palette | Umgesetzt als **`v0.26`–`v0.28`** (21.12.) |
| **F** | ✅ `v0.41` bis auf F7.8 (Palette) | **Fundament & Sammlung** (37 Punkte vom 22.12. und Runde 2): F0 Bugs ✅ (`v0.29`) → F0b Bugs Runde 2 ✅ (`v0.30`) → F1 Regelwerk ✅ (`v0.31`) → F2 Maßstab/Raster ✅ (`v0.32`) → F3 Palette ✅ (`v0.33`) → F4 Kataloge ✅ (`v0.36`) → F5 Ligurien/Japan ✅ (`v0.37`) → F6 Mechanik-Tiefe ✅ (`v0.38`, `v0.39`) → F7 UI-Runde | Abschnitt „Etappe F“ unten, Entscheidungen **E20–E25** |
| **N** | ✅ `v0.42` | **Sechs Nutztiere:** Hühner und Bienen überall, Laufenten (Süddeutschland, Japan), Schafe (Süddeutschland), Ziegen (Ligurien), Seidenraupen (Japan) | Abschnitt „Nutztiere“ |
| **M** | ✅ `v0.45` | **Stufen mit Sinn:** Zuschauen baut selbst, Mithilfe schlägt vor, Bericht beim Wechsel | Abschnitt D5 |
| **P** | ⏭️ Als Nächstes | **Projekt aufräumen:** alte Roadmaps, Aufträge, Entwürfe, Bilder, Werkzeuge, Zweige | Abschnitt „Vor den neuen Regionen“ |
| **U** | ⏳ nach P | **UI-Prüfung und Verbesserungen:** alle Bildschirme und Stufen, Handy und Rechner | Abschnitt „Vor den neuen Regionen“ |
| **7** | ⏳ Offen (nach P und U) | **Island** (Innenraum / Gewächshaus) → Veröffentlichung | Neue Technik: Klima unter Dach, Erdwärme, Kunstlicht |
| **8** | ⏳ Offen | **New York, Community Garden** (1970er) | Form (Szenario vs. Region) vor Start klären |
| **9** | ⏳ Offen | **Levante, Klostergarten** (Mittelalter) | Syrisch-orthodoxes Kloster; Dossier vorhanden (`docs/regionen/levante.txt`) |
| **10 ff.** | ⏳ Später | Kenia; optional Kerala, Xochimilco (Chinampas); Frühbeet/Gewächshaus, Saatgutformen | Kalender nach Regenzeit, Mehrschichtigkeit |

---

## Überblick: vier Spuren

| Spur | Inhalt | Status |
|---|---|---|
| **A – Pflege** | A1 Bugs ✅ · A2 Standardwerte ✅ · A3 Deko-Katalog ✅ · A4 Wasser (Basis ✅, Ligurien/Japan ✅, Tiefe → **F6**) · A5 Pause (Süd/Ligurien/Japan ✅) · **neue Bugs → F0 ✅, F0b ✅** | Rest in Etappe F |
| **B – Regionen** | R0–R8 ✅ · B1/B2 Ligurien & Japan ✅ (nachgeschärft in F5 ✅) · F1 Regelwerk ✅ · B3 Island ⏳ (nach F) · B4 Tropen/Später ⏳ | ruht bis F fertig |
| **C – Spielgrafik** | C1–C3/3b/3c ✅ · F2 Maßstab ✅ · F3 Palettensystem neu (inkl. abstraktem Modus) ✅ · F4 Kataloge ✅ | Neubau des Farbsystems |
| **D – Bedienung** | D1–D4 ✅ · **F7 UI-Runde (D5: Gartenbuch, Planen neu, Icons, Benachrichtigungen, Autonomie-Regler)** ⏳ | nach F3/F4 (E17) |

Die Simulation einer Region (Klima, Kulturen, Tiere) hängt nicht am Stil. Sie kann unabhängig davon vorbereitet werden (B1). Das Tutorial verweist nur auf **Kennungen von Funktionen** („säen“, „gießen“), nicht auf feste Knöpfe.

---

## Vor den neuen Regionen: Etappen P und U (beschlossen 23.12.)

### Etappe P – Projekt aufräumen
**Ziel:** Wer das Projekt öffnet, findet eine gültige Roadmap, eine Handvoll aktueller Dokumente und nichts, was in die Irre führt. Am Spiel ändert sich nichts.

- **P1 Bestandsliste** (liegt vor: `docs/aufraeumen-liste.md`, wartet auf Freigabe)**:** jede Datei außerhalb des Spielcodes bekommt einen Vorschlag: behalten, zusammenführen, archivieren oder löschen, mit Grund und Verweisen darauf. **David gibt die Liste frei, vorher wird nichts gelöscht.**
- **P2 Roadmap:** `09-roadmap.md` ist abgelöst. Aus `11-roadmap.md` (rund 700 Zeilen) kommen die erledigten Etappen in ein Archiv; übrig bleiben Stand, nächste Schritte und gültige Entscheidungen (E-Nummern bleiben auffindbar).
- **P3 Dokumente:** `01`–`08`, `10`, `10b`, `12`, `13` und `docs/auftraege/` auf Gültigkeit prüfen; was noch gilt, in wenige aktuelle Dokumente übernehmen. README und AGENTS.md verweisen danach nur auf Gültiges. Die Dossiers in `docs/regionen/` bleiben, sie sind die Grundlage der nächsten Regionen.
- **P4 Bilder und Entwürfe:** `docs/stil/` (34 MB, davon 142 Bilder und Entwürfe in `c1`, `c1-eigen`, `c1-varianten`) und `tests/stil/` (27 MB) sichten. Vorher klären, was Prüfungen oder die Palettenarbeit noch brauchen. Die Git-Historie wird nicht umgeschrieben.
- **P5 Code und Werkzeuge:** ungenutzte Funktionen, Stile und Hilfsskripte finden. Jede Entfernung mit den üblichen Prüfungen; `vergleich-sued.json`, die Reihenfolge von `LOCS` und die Farbwerte bleiben unberührt.
- **P6 Zweige auf GitHub:** 13 alte Zweige neben Curie und dem Arbeitszweig. Zwölf sind ganz in Curie enthalten, `serene-pasteur` hat einen eigenen Commit mit zwei Ideen, die vorher in die Roadmap kommen. Gelöscht wird nur nach Freigabe.

**Fertig, wenn:** kein Verweis ins Leere zeigt, alle Prüfungen grün sind und nur noch eine Roadmap gilt.

### Etappe U – UI-Prüfung und Verbesserungen
**Ziel:** Die Oberfläche wirkt wie aus einem Guss und ist ohne Erklärung verständlich, zuerst am Handy.

- **U1 Bestandsaufnahme:** alle Bildschirme, Fenster, Karten, Meldungen und Platzierhilfen in allen vier Stufen und drei Regionen, Handy hoch und quer und Rechner, mit Bildern. Auch volle Zustände: mehrere Meldungen zugleich, lange Texte, volle Gärten.
- **U2 Prüfen** nach diesen Fragen, die alle aus Davids Rückmeldungen stammen:
  - **Rangfolge:** Was ist jetzt wichtig? Liegt nie etwas übereinander, das zugleich gelesen werden muss?
  - **Formen:** Gleiches sieht gleich aus. Nur Knöpfe sehen aus wie Knöpfe, Beschriftungen nicht.
  - **Ein Weg:** keine doppelten Knöpfe oder Namen, keine zwei „⋯“ auf einem Bild.
  - **Fester Platz:** Stufenwahl und Ortswechsel sind immer am selben Ort; Statuszeilen und Texte verschieben den Garten nicht.
  - **Schließen:** Was nur informiert, geht mit einem Tipp daneben zu.
  - **Platzieren:** freie und gesperrte Flächen sind schattiert, Griffe zum Ändern der Größe sind sichtbar, überall gleich.
  - **Ton:** keine harten schwarzen Kästen, saubere Ränder und Zeilenumbrüche.
- **U3 Befundliste** mit Bildern und Vorschlägen, nach Wirkung geordnet. **David wählt aus, bevor gebaut wird.**
- **U4 Umsetzen** in Paketen, gemeinsame Bausteine statt Einzelkorrekturen, Bilder vorher und nachher; Regeln in `docs/stil/meldungen.md` nachziehen.

**Nicht dabei:** Farbwerte und Palettensystem, die David getrennt überarbeitet (F7.8). Farbprobleme werden nur notiert.

---

## Etappe F – Fundament & Sammlung (✅ bis auf F7.8, beschlossen 22.12.)

> Grundlage: Sammlung von 37 Bugs und Verbesserungen vom 22.12. Viele zeigen, dass Maßstab, Palette, die Grenze zwischen global und regional sowie die Kataloge noch nicht für viele Regionen tragen. Deshalb gilt **E20: erst das Fundament, dann neue Regionen**. Island, New York und Levante entstehen danach direkt auf dem neuen Fundament. Die Nummern `#n` verweisen auf die Sammlung, `R2-x.y` auf die **Runde 2** (`docs/auftraege/runde-2-spezifikation.txt`). Doppeltes ist zusammengelegt, jeder Punkt steht an genau einer Stelle (Tabelle am Ende des Abschnitts).

```mermaid
flowchart LR
  F0["F0 Bugs ✅"] --> F0b["F0b Bugs ✅"]
  F0b --> F1["F1 Regelwerk ✅"]
  F1 --> F2["F2 Maßstab & Raster ✅"]
  F2 --> F3["F3 Palettensystem ✅"]
  F3 --> F4["F4 Kataloge ✅"]
  F4 --> F5["F5 Ligurien & Japan ✅"]
  F1 --> F6["F6 Mechanik-Tiefe"]
  F5 --> F7["F7 UI-Runde"]
  F6 --> F7
  F7 --> N1["N Sechs Nutztiere ✅"]
  N1 --> E7["Etappe 7 Island"]
```

### F0 – Bugs, die das Spielen stören (klein, sofort) ✅ erledigt als `v0.29` (22.12.)
Je Punkt ein Test in `tests/f0.spec.js`. Regionsfelder neu: `REG.view.az` (Startkamera), `REG.can.lawn` (bis F1 `ground.noLawn`) schaltet Wiese und Mähen ab. Werkzeugfarben: `TOOLC` in `64-figur.js`. Sitzhöhen: `SEATH` in `91b-rast.js`, nach F2 nachjustieren. #32 bleibt vorläufig, das Konzept kommt in F7.
| # | Punkt | Lösungsrichtung |
|---|---|---|
| 25 | Modus-Umschalter: im Zuschauen-Modus bleibt „Gärtnern“ markiert | Markierung an den echten Moduszustand binden |
| 35 | Gießkanne wechselt zwischen Laufen und Gießen die Farbe | Eine gemeinsame Zeichenquelle für Werkzeuge, alle Werkzeuge prüfen |
| 36 | Tutorial: „Vesper machen“, Klick auf die Figur tut nichts | Klickweg reparieren oder Text und Hervorhebung anpassen; Überspringen bei Hängern |
| 37 | Figur clippt durch die Bank | Sitzpunkt, Pfad und Ausrichtung korrigieren, auch an anderen Möbeln (nach F2 nachjustieren) |
| 31 | Schnittgut-Popup nach dem Mähen bleibt stehen | Countdown, danach die beste Wahl automatisch (trockenstes Beet → Baumscheibe → Kompost); gemerkte Wahl `st.grass` unterdrückt das Popup |
| 32 | „Während du weg warst“ blockiert alles | Vorläufig nicht modal; Gesamtkonzept in F7 |
| 29a | In Ligurien wird gemäht, obwohl es keinen Rasen gibt | Sofort: Mähen und Schnittgut nur, wenn die Region Rasen hat (Regionsflag) |
| 3 | Startkamera blickt von hinten über das Haus | Startposition je Region mit bester Sicht auf den Garten; freies Wechseln bleibt |

### F0b – Bugs aus Runde 2 (klein) ✅ erledigt als `v0.30` (22.12.)
Je Punkt ein Test in `tests/f0b.spec.js`. Neue Paketfelder: `treeSay`, `bedSay`, `treeMoodLine` (Sprechblasen zu Baum und Beet). Der Tippfehler „Schirm“ war nicht zu finden.
Nur Fehler, die F1–F4 nicht ohnehin neu bauen. Gebündelt nach Codestelle, je Punkt ein Test.
| Paket | Punkte | Lösungsrichtung |
|---|---|---|
| **Tiere in Bewegung** | R2-2.4 Hund gleitet in Rückenlage weg · R2-2.6 Vögel fliegen durch den Schuppen · R2-2.7 Vögel ignorieren die Katze | Losgehen erst nach dem Aufstehen; Flugwege um Gebäude und große Objekte herum; Auffliegen, wenn die Katze nah kommt. 2.6 und 2.7 teilen sich die Vogel-Bewegung |
| **Bauen und Versetzen** | R2-4.2 schwebende Bank, Reste der Platzmarkierung · R2-4.3 Umbau-Fenster schließt nach „Bauen“, Baugerüst in richtiger Größe, Kiste wandert mit dem Schuppen · R2-4.4 doppelte Farben im Schuppen-Menü | Höhe beim Absetzen aus dem Boden; Erntekiste (`85-spass.js`) an den Schuppen koppeln; Farben beim Anzeigen zusammenfassen, dann hält es auch mit der Palette aus F3. Rückgängig nach dem Abbauen (R2-4.5) gibt es für Deko schon: hier nur prüfen, dass Höhe und Platz stimmen |
| **Figur bei Regen und Arbeit** | R2-1.5 Kapuze · aus F0 offen: Arm hält Schirm und Mäher nicht, kleine Gesten (Handy, Strecken) fehlen an der neuen Figur | Kapuze an Kopf, Haar und Kragen anpassen; die neue Figur wertet `ex.hold` und die Gesten noch nicht aus. Voraussetzung für R2-5.1 in F4 |
| **Augen bei dunkler Haut** | R2-1.3 | Augenweiß und Linien auf den Hautton abstimmen, über alle Hauttöne prüfen |
| **Kranker Apfelbaum** | R2-3.5 | Die Meldung führt zu den Handgriffen, die es schon gibt (Laub rechen, Schnitt, resistente Sorte), oder sagt klar, warum gerade nichts geht. Neue Heilmechanik nicht hier, sondern in F6 (#5) |
| **Texte** | R2-6.3 | Deutscher Satz beim Streicheln der eigenen Katze steht fest im Code (`67-haustiere.js`): ins Regionspaket, dazu alle Sprechblasen auf feste Texte prüfen und in `check-regions.js` absichern. Der Tippfehler „Schirm“ ließ sich im Code nicht finden, im Spiel nachsehen |

### F1 – Regelwerk global ↔ regional (#28) ✅ erledigt als `v0.31` (22.12.)
Dokument: `docs/regionen/REGELWERK.md` (ersetzt `CHECKLIST.md`), Schema: `tools/region-schema.js`. Offene Felder, die F4 und F6 füllen: `names`, `gesten`, `anker`, `start`, `pets.besuch`. Schalter: `REG.can` (`lawn`, `power`, `tap`), Abfrage über `regCan(…)`.
- Ein verbindliches Dokument plus Schema: **globale Mechanik** (Wasserhaushalt, Kompost, Unkraut, Rasen, Strom, Ranken), **regionaler Inhalt** (Palette, Hütte, Tank, Kompost-Variante, Pause, Pflanzen, Kleidung) und **regionale Schalter/Profile** (`lawn`, `power`, `water`, Gelände, Startkamera, Grundstücksgröße).
- Neue Felder für Runde 2, damit F4 sie nur noch füllt: **Namenslisten** für Figur und Tiere (R2-1.7, R2-2.3), **erlaubte Haus- und Besuchstiere** (R2-2.2), **Leerlauf-Gesten je Region und Zeit** (R2-5.1), **Ankerpunkte** für Lichterketten an Bauten (R2-4.6), **Regeln für Startgärten** (R2-4.1).
- `tests/check-regions.js` und `tools/region-db.js` prüfen das Schema, damit Agents Regionen selbstständig und vollständig anlegen können.
- Wird mit `docs/regionen/CHECKLIST.md` zusammengeführt.

### F2 – Maßstab und Raster im Modell (#21, #22, Größenanteil von #37) – E22 ✅ erledigt als `v0.32` (22.12.)
**So umgesetzt:** 1 Einheit = 1 m für alles. Figur 1,70 m (`CHRH` 1,95 mit Rand der Tafel), Schuppen 3,0 × 2,4 × 2,1 m (`SHEDSIZE`), Möbel, Tonne, Werkbank, Terrasse und Veranda in echten Maßen. Startgärten etwa 14 × 9 m (Davids Entscheidung vom 22.12.: Grundstücke wachsen mit). Alte Gärten wachsen beim Laden einmal mit (`growGard` in `30-garten.js`, Kennzeichen `GARD.mass`), Beete und Pflanzen behalten ihre Größe. **Raster:** Boden, Wasser und Licht rechnen weiter je Feld von 30 × 30 cm; feiner wird der Bestand im Feld, über den Pflanzabstand weit, normal oder eng (`ABST` in `20-kulturen.js`). Vergleichsstand neu erzeugt: Wetter, Reife, Obst und Vogelgäste gleich, Erträge zusammen +0,9 %, Leitungswasser −0,8 %, Tonnenwasser −1,4 % (Ursache: neue Abstände, damit andere Schatten von Baum, Hecke und Schuppen auf den Beeten).
- **Das Modell wird umgestellt, nicht nur die Darstellung:** Die Einheiten werden neu definiert, die Figur misst etwa 1,70 m, Möbel, Bank, Hütten, Beete und Bäume werden real bemaßt.
- Feineres Beet-Raster für engere und variablere Pflanzabstände.
- **Pflicht:** Migration alter Spielstände. `LOCS` wird nicht umsortiert. Der Vergleichsstand `tests/vergleich-sued.json` wird **bewusst neu erzeugt und begründet** (die Abweichung wird im Commit dokumentiert); vorher und nachher wird verglichen, ob Erträge und Wasserhaushalt plausibel bleiben.
- **Eigene Sitzhaltung** (R2-5.3, Rest von #37): Beinwinkel und Sitzhöhe passend zu Bank und Stuhl, saubere Übergänge. Erst mit den neuen Maßen, sonst wird sie zweimal gebaut.
- **Vögel nach echten Maßen** (R2-2.5): Rumpf, Flügel und Schnabel getrennt, große Arten schlanker und in der Größe begrenzt (Krähe in Japan). **Hunde nur noch in einer Größe** (Teil von R2-2.2).
- Vor F4, damit Assets nicht zweimal gebaut werden.

### F3 – Palettensystem neu (#1, #2, #33, Farbteil von #35) – E23 ✅ erledigt als `v0.33` (22.12.)
**So umgesetzt:** Der globale **Farbtopf** `STYLE.topf` (`00l-paletten-labor.js`) hat 24 Töne: die 20 von basis20 und dazu Oliv, Meer, Indigo und Kirschblüte. Jedes Paket nennt im Feld `farben` seine 11 Farben daraus, dazu Hintergrund, Oberfläche, abstrakten Modus und je 6 Kleiderfarben (Schema prüft alles, auch Doppeltes). `15b-regionspalette.js` legt daraus alle Rollen fest; fehlt eine Farbe, springt über `STYLE.topfErsatz` die passende ein. Der **Überdruck** (`STYLE.ueberdruck`, `jahrTick` in `60-szene.js`) legt Jahreszeit mit 12–17 % Deckkraft und Tageszeit additiv über alles; Schatten bleibt der tintenschwarze Überdruck. Die **Oberfläche** (`15c-oberflaeche.js`) leitet alle Seitenfarben hell und dunkel ab und verschiebt Schriftfarben, bis sie 4,5 : 1 erreichen. **Abstrakt:** sechs Farben, keine Zwischentöne, ein farbiger Rasen. Eine eigene Palette aus „Darstellung“ geht wie bisher vor, `ownLook`, `paletteUser`, Labor und basis20 bestehen weiter. Tests: `tests/f3.spec.js`.

- **Ein globaler, begrenzter Farbtopf** im Siebdruck-Look. Jede Region zieht eine überlappende Teilmenge (etwa 10 Grundfarben) und soll allein an ihrem Farbschema erkennbar sein.
- **Überdruck-Modifikatoren per Opazität:** Schatten (Schwarz), Jahreszeiten (Winter hellgrau, Frühling hellgrün, Sommer hellgelb, Herbst grau), Tageszeiten additiv.
- **Horizont:** eine passende Farbe aus der Regionspalette statt des zweifarbigen Fake-Horizonts (#2).
- **Die Oberfläche erbt die Palette** (#33) mit Kontrastprüfung. Das löst E17 ein.
- **Abstrakter Modus wird eingebaut** (neben dem darstellenden), wählbar in „Darstellung“.
- Kleidung bekommt je Kategorie **etwa 6 Farben** aus der Regionspalette (Farbteil von R2-1.2); Halsbänder folgen der Oberteilfarbe (R2-2.1). Doppelte Farben schließt das System aus (R2-4.4).
- `ownLook` und `STYLE.paletteUser` bleiben bestehen, genauso `00l-paletten-labor.js` und basis20 als Werkzeug.

### F4 – Asset-Kataloge (E18 weitergeführt)
Jede Region hat einen Standardeintrag, alle Einträge sind in anderen Regionen freischaltbar (R8). F4 erscheint in Teilen.

**F4a „Leben im Garten“ ✅ erledigt als `v0.34` (22.12.):** R2-5.1/5.2 (Gesten aus `REG.gesten`, „Hier hinsetzen“), R2-2.2/2.3 (Landschildkröte in Ligurien, eine eigene Katze, Ghibli-Namen; alte Spielstände behalten zwei Katzen) und aus R2-1.7 der Editor-Teil (Namenswürfel aus `REG.names`, Knöpfe, Bildausschnitte, Kopf-Zoom). 

**F4b „Figur und Lichterketten“ ✅ erledigt als `v0.35` (22.12.):** R2-1.1/1.2 (zweite Schicht `PUP_KAT.over` mit Regionsstücken, fünf Gesichter `PUP_KAT.face`, Regenkleidung `REG.chr.regen`) und R2-4.6 (Ankerpunkte `REG.anker`, Aufhängen mit Vorschau, begrenzte Länge und Durchhang, doppelter Menüweg weg).

**F4c „Bauten und Kataloge“ ✅ erledigt als `v0.36` (22.12.):** #14 Hütten (drei Bauarten `SHEDSTIL`, `REG.shedStyle`), #15/#10 Regenspeicher (`TANKART`, `REG.tanks`; der offene Betonring steht frei, bekommt Regen direkt und verdunstet mit der Referenzverdunstung), #34a Kompost (`KOMPART`, `REG.komposte`, nur Aussehen), #6 Monobloc, #4 Kronenform je Art (`OBST.krone`, `KRONE`), Landschildkröte ab Jahr 2 in anderen Regionen, dazu die Gelbe Bank nach Davids eigenem Entwurf. Marone und Nadelbäume aus #4 gibt es im Spiel noch nicht; sie bekommen ihre Kronenform, wenn die Arten dazukommen.

| # | Katalog |
|---|---|
| 14 | **Hütten:** eigenständiges Modell je Region, Größe und Material variierbar, kein Rückfall auf das Standardmodell; regionales Flair schärfen |
| 15, 10 | **Regenwassertanks:** IBC-Container (Süd, optional Ligurien), offene Betonring-Zisterne ~2 m (Ligurien, vorher recherchieren), schmale Amamizu-Tanks am Fallrohr (Japan) – verknüpft mit A4 |
| 34a | **Kompost-Optik:** regionale Varianten (Lattensilo, Drahtgitter, Thermo, Erdmiete, Bokashi, Wurmkiste) |
| 6 | **Monobloc-Stuhl** detailtreu als klare Referenz |
| 7, R2-1.1, 1.2, 1.4, 1.6, 1.7 | **Figur und Editor in einem Zug** (`PUP_KAT`, R8): Kleidung regional ohne Klischees, z. B. Regenkleidung; Oberteile in zwei Schichten (Hemd plus Jacke, Mantel oder Weste); fünf neue Gesichter. Im Editor: „Zurück“ und „Würfeln“ klar unterscheidbar, richtige Ausschnitte für Oberteile und Schuhe, mehr Zoom am Kopf, Würfel für Zufallsnamen passend zu Region und Zeit |
| R2-2.1, 2.2, 2.3 | **Haus- und Besuchstiere:** regionale Arten (z. B. Landschildkröte in Ligurien), Halsbänder, nur noch **eine eigene Katze**; Namen in Japan mit leisen Ghibli-Anspielungen (Jiji, Muta, Baron, Yakul, Heen …). Alte Spielstände mit zwei Katzen oder Hundegröße müssen weiter laden |
| R2-5.1, 5.2 | **Gesten und Sitzplätze:** Leerlauf passend zu Ort, Wetter, Region und Zeit (E10: Handy nur in Süddeutschland 2020; sonst Buch, Notizblock, Werkzeug prüfen, Blick in die Ferne). Bank und Stuhl antippen: „Hier hinsetzen“ |
| R2-4.6 | **Lichterketten:** Ankerpunkte an Pergola, Mauer, Pfosten und Dach statt nur Schuppen und nächstem Baum; Ziel wählen mit Vorschau vor dem Bestätigen; Länge und Durchhang begrenzen, doppelte Menüwege weg |
| 4 | **Baumkronen** je Art mit klarer Kontur (Marone, Zitrone, Nadelbäume …), keine Blobs, keine Einzelblätter |

### F5 – Ligurien und Japan nachschärfen ✅ erledigt als `v0.37` (22.12.)
Code: `29-gelaende.js` (Höhen, Kanten, Umbau alter Gärten), `60d-bach.js`, `67b-wildschwein.js`, `engawaBuild` in `60b-schuppen.js`; Tests: `tests/f5.spec.js`.

**Ligurien** (E21)
- #8 Zwei Ebenen: obere Terrasse 3,4 m tief und normal bepflanzbar, Treppe in der Mitte. Wirkung im Modell: oben 10 % mehr Verdunstung und 1 bis 1,5 °C milder in Frostnächten, am Mauerfuß 0,5 °C; 55 % des Wassers, das ein oberes Beet nicht halten kann, sickert zu Beeten bis 2 m unterhalb der Mauer. Die Größen sind geschätzt. Mehr Sonne gibt es oben nur durch die Höhe des Beets.
- #29b Trockenwiese (`REG.wiese: 'kraeuter'`): Blüte im Frühjahr, Stroh im Sommer, ein Schnitt mit der Sense nach der Blüte.
- #9 Wildschwein (`REG.wild`): Besuch im Herbst in etwa drei von vier Jahren, im Frühjahr seltener; ein Feld stark, die Nachbarn zum Teil beschädigt. Zaun hält es ab, der Hund in 60 % der Nächte (geschätzt).
- #10 Betonring-Zisterne kam schon mit F4.

**Japan**
- #11 Haus an der Westseite, im Osten Bach und Holzbrücke. Dahinter liegt ein 3,4 m breites Ufer für Beete und Bäume (Davids Wunsch); es wächst mit, wenn das Grundstück breiter wird. Der Bach ist reine Darstellung; Wasser daraus kommt mit F6 #18.
- #12 Veranda statt Schuppen (`SHEDSTIL.engawa`, `REG.house.kind: 'jp'`): begehbar, 32 cm hoch, mit Schrank, Werkbank, Hahn und Solarmodulen; im Baukasten Länge, Dach, Schiebetüren, Geländer und Farben. Sie sitzt fest am Haus.
- #13 Amamizu: Haus- und Verandadach (10, 15 oder 20 m²) laufen über die Regenkette in den Speicher.
- Schneedecke abgeschlossen: Wiese, Wege, Beete und alle Dächer (`schneeTick`).

Gärten aus älteren Versionen werden beim Laden einmal umgebaut (`GARD.mass` 3, `umbauF5`).

### F6 – Mechanik-Tiefe ✅ (`v0.38`, `v0.39`)
| Reihenfolge | # | Thema | Bezug |
|---|---|---|---|
| ✅ v0.38 | 30 | **Unkraut als Mechanik**: Wuchs je Feld nach Wärme, Feuchte, Mulch, Boden und Beschattung (`28c-unkraut.js`), Arten je Region (`REG.unkraut`), Jäten, Samenvorrat fürs nächste Jahr. Zählt nie rückwirkend; Vorschau und Vergleichsstand rechnen mit gepflegten Beeten. Wuchsraten und Verluste sind geschätzt | 09: 2.3, 3.2 |
| ✅ v0.38 | 34b | **Kompost-System tiefer:** grün/braun, Feuchte, Luft, Wärme, Fehler, sechs Bauarten mit Wirkung (`28d-kompost.js`). Offen: Wurmhumus als eigener, stärkerer Dünger | `heapSim` |
| ✅ v0.38 | 18 | **Wasser regional:** Japan schöpft aus dem Bach statt aus der Leitung, Ligurien hat ein Überlaufbecken (`becken` in `REG.water`), Süd bleibt bei Tonne und Leitung. Der Teich in Süd bleibt ein Ort für Tiere, keine Gießquelle | A4 |
| ✅ v0.39 | 19, 20 | **Strom** (entschieden von David, 22.12.): Süddeutschland nur Solar, Ligurien ohne Strom (außerhalb des Dorfs, 1990er), Japan nur Hausanschluss (1980er). Das Feld `power` im Paket sagt, was es gibt. **Solarertrag** aus Neigung, Ausrichtung und Dachtyp. PVGIS war nicht erreichbar, deshalb per Formel gerechnet und gegen zwei bekannte Jahreswerte geprüft | 09: 6.5 |
| ✅ v0.39 | 23 | **Rankhilfen** je Region (`REG.rankhilfen`, `28e-ranken.js`): Bambus, Schilfrohr, Spalier, Pyramide, Spiralstab; Klettersorten Stangenbohne und Trombetta, neue Kultur Melone (`W`). Mehrertrag geschätzt | 09: 9.1 |
| ✅ v0.39 | 16 | **Ernte trocknen** (`REG.haltbar`, `28f-haltbar.js`): Ligurien in der Sonne (Regen wirft zurück), Japan an Schnüren unter dem Verandadach, Süddeutschland noch nicht. Getrocknetes ist Zutat in sechs neuen Rezepten. Mengen und Tage geschätzt. Offen: Verarbeitung in Süddeutschland | B2 Vorräte |
| ✅ v0.39 | 17, R2-4.1 | **Grundstück:** Startgärten nach Regeln gewürfelt (`29c-wuerfeln.js`), Erweiterung nach der ersten Saison um etwa 50 % (`29b-land.js`): Nachbarstreifen, dritte Terrasse, Land jenseits des Bachs. **Entschieden (David, 22.12.):** Sie kostet Arbeit in vier Abschnitten über Wochen, das Land ändert sich nach jedem. Arbeitstage geschätzt. Die Tests behalten ihren festen Garten | neu |
| ✅ v0.39 | 24 | **Pflanzen-Transfer** (`REG.gaeste`, `28g-gaeste.js`): Samen und Reiser aus den eigenen anderen Gärten, wenn sie dort geerntet sind (Bäume: dort stehen) und das Klima passt; sonst steht der Grund dabei. Saatfenster geschätzt | R8 |
| ✅ v0.39 | 5 | **Baumschnitt** (`58-astwerk.js`, `81b-schnitt.js`): einzelne Äste aus den Astgruppen des Modells, Schnitt per Maus oder Tippen; Schnittstellen bleiben bis Jahresende an Bild und Baum. Die Rechnung dahinter ist unverändert | 07 |

### F7 – UI-Runde (D5, nach F3/F4 gemäß E17)
In dieser Reihenfolge, weil Gartenbuch und Meldungen den Rahmen für den Rest setzen:
1. ✅ **Gartenbuch** (R2-3.1, 3.2, 1.8): Das Naturbuch wird zum zentralen Buch mit recherchierten Inhalten zu Pflanzen, Tieren und Rezepten, Weltkarte (D3) und Kalender. Dazu ein **Freundschaftsbuch** mit allen bisherigen Figuren zum Weiterspielen (neu: das Profil muss mehrere Figuren speichern).
2. ✅ **Schnellzugriff und Tooltips** (#26, R2-1.8, 6.1): weniger Text, eindeutige Icons, eine feste Leiste mit Gartenbuch und „Figur ändern“; Icons unten links auf Verständlichkeit prüfen. Einheitliche Tooltips am Rechner, eine Lösung für das Handy ohne Hover (langes Drücken oder Legende). Menütexte bleiben Deutsch (E7).
3. ✅ **Meldungen und Fenster** (#32, R2-6.2): ein Konzept für Toast, Seitenkarte und Auto-Schließen, standardmäßig nicht modal. Alle Fenster durchgehen: nur ein Knopf zum Schließen, Abbrechen klar von Bestätigen getrennt; „Während du weg warst“ verliert den doppelten Knopf.
4. ✅ **Aufgabenkarten** (R2-3.3): die ganze Karte ist der Knopf, „?“ öffnet eine kurze Erklärung; eigene Knöpfe nur, wo es wirklich mehrere Ziele gibt.
5. ✅ **Planen neu ordnen** (`v0.41`, `82c-planen.js`, Entwurf `docs/stil/entwuerfe/planen-f7.html`) (R2-3.4): Fläche → Kultur oder Maßnahme → Zeitpunkt. Fruchtfolge, Licht, Wasser, Boden und Abstände bleiben als kompakte Anzeigen; Pläne und Maßnahmen erscheinen im Kalender des Gartenbuchs.
6. ✅ **Bau-Katalog flacher** (R2-4.5): Direktzugriff, Suche oder Filter statt Schuppen → Bauoptionen → Gartenausstattung.
7. ✅ **Modi und Kamera** (#25, #27, R2-5.4): Moduswechsel vereinfachen; **Autonomie-Regler mit 4 Stufen** (volle Autonomie bzw. Bildschirmschoner, Instandhaltung, selbst gärtnern, selbst planen), klärt auch, ob die Figur im Zuschauen-Modus selbst baut und entscheidet (erweitert D1). Klare Regel für die Kamera: Schwenken oder Zoomen pausiert das Folgen, Laufbefehl oder „Zentrieren“ nimmt es wieder auf.
8. ⏳ Abnahme der UI-Farben aus F3 (#33): wartet auf die neue Palette (`docs/stil/palette.md`).

Umsetzung: Steckbriefe `88b2-gartenbuch-texte.js`, Figuren im Profil `12c-figuren.js`, Hinweise `93-tooltip.js`, Regeln für Meldungen und Fenster `docs/stil/meldungen.md`. **Entscheidung zur Autonomie (#27):** Beim Zuschauen pflegt, erntet, mäht und sät die Figur; gebaut, gefällt oder abgerissen wird nie von allein. Mithilfe pflegt nur.

### Zuordnung aller Punkte
| Welle | Sammlung (#) | Runde 2 (R2-) |
|---|---|---|
| F0 ✅ | 3, 25, 29a, 31, 32 (vorläufig), 35, 36, 37 | – |
| F0b | – | 1.3, 1.5, 2.4, 2.6, 2.7, 3.5, 4.2, 4.3, 4.4, 6.3 |
| F1–F3 | 1, 2, 21, 22, 28, 33 | 2.5, 5.3, dazu 1.2 (Farben), 2.2 (Hundegröße) |
| F4 | 4, 6, 7, 10, 14, 15, 34a | 1.1, 1.2, 1.4, 1.6, 1.7, 2.1, 2.2, 2.3, 4.6, 5.1, 5.2 |
| F5 | 8, 9, 11, 12, 13, 29b | – |
| F6 | 5, 16, 17, 18, 19, 20, 23, 24, 30, 34b | 4.1 |
| F7 | 25 (UX), 26, 27, 32 (Konzept) | 1.8, 3.1, 3.2, 3.3, 3.4, 4.5, 5.4, 6.1, 6.2 |

Zusammengelegt, weil doppelt: R2-6.1 mit #26 · R2-6.2 mit #32 · R2-1.2 und 1.5 mit #7 · R2-5.3 mit #37 · R2-4.1 mit #17 · R2-1.8 mit 3.2.

Jede Welle wird einzeln veröffentlicht (Build, `check-regions.js`, Playwright grün; `region-db.js --embed` aktualisiert).

---

## Etappe 3b – Visuelle Neuausrichtung & Aufräumen (✅ abgeschlossen: `v0.19`–`v0.19.5`)

> Dieser Abschnitt dokumentiert die umgesetzten Beschlüsse (**E14–E19**) von `v0.19` (20.12.) samt Review-Wellen 1–4 (`v0.19.4`) und CI-Zwischenschritt (`v0.19.5`, Details in `docs/13-app-review-und-verbesserungen.md`). **Offen ist hier nichts mehr** — als Nächstes folgt **Etappe 4 (D3, R8, A3)**.

Am 20.12. wurden die offenen Stilfragen geklärt (**E14–E18**): Der bisherige Papier-Stil wirkte wie ein Kompromiss aus drei Bildsprachen (texturierte 3D-Körper, flache Baum-/Heckenkarten mit weißer `Papierkante`, SaaS-UI) und hatte die strenge Wirkung von `blatt-papierschnitt.jpg` durch 66 Rollen / 98 Farben und den kontrastarmen Tausch „Salbeirasen + Rosa Erde“ (1,7:1) verwässert. Statt einzelne Übergangs-Karten nachzubessern, richten wir Etappe 3b sauber auf ein stimmiges Gesamtbild aus:

- **Hybrid-Architektur (3D-Siebdruck-Welt + native 2D-Vektortafeln):**
  - **3D (mattes Low-Poly, Überdruck-Schattenfarbe wie Variante 13):** Bodenplatte (geschichtet), Beete, Wege/Trittsteine, Schuppen (mit klaren Latten, Pultdach, leuchtendem Fenster bei Abend/Nacht), Kompost, Regentonne, Zaun, **Bäume** (Facettenkronen, kahle Winteräste) und **Hecken** (saubere 3D-Formen statt verzerrter Karten).
  - **2D (nativ neu gebaut, eine gemeinsame kantenlose Flachfarb-Sprache):** Figuren-Puppe (**eigenes Schwerpunktpaket P1**), Tiere/Kleintiere, Pflanzen/Blumen und flache Requisiten wie die Vogelscheuche. Alle 2D-Teile bekommen eine sanfte Ambient-Lichttönung (Abend/Nacht) und einen klaren Kontaktschatten am Fußpunkt.
- **`klassisch` archivieren (nicht mehr weiterpflegen):** Tag setzen (`archive/klassisch`) und den 0-Pixel-Vergleichsballast beenden, damit Geometrie, Bäume, Hecken, Schuppen und Puppe direkt sauber umgebaut werden können.
- **Rollenpalette flexibel (keine hartcodierte Größe/Farbe):** Das System `STYLE.paletten` + `@Rolle` + Schichten (`STYLE.palette.ueber`) bleibt der Kern. Zielrahmen: **ca. 8–12 Druckfarben + 1 kühle Überdruck-Schattenfarbe** je Region und Jahreszeit (Startentwurf zum Abstimmen: Altrosa + fast schwarze Erde für hohen Kontrast, frei tauschbar in `00l-paletten-labor.js`).
- **Regional erweiterbar, nichts hartcodieren (E18):** **Alle** Dinge, Architekturteile (Hütten, Dächer, Mauern, Zäune, Beeteinfassungen, Möbel), Werkzeuge/Requisiten, Paletten (Größe und Farben), Figuren-Anpassungen (Frisuren, Bärte, Hüte, Kleidung, Muster, Schuhe, Extras), Tiere/Kleintiere/Besucher, Pflanzen und Kulissen sind **offene, datengetriebene Kataloge je Region** — niemals feste Listen, Anzahlen oder Süddeutschland-Sonderfälle im Zeichencode. Süddeutschland ist nur das erste Paket, nicht der Maßstab.
- **`Papierkante` komplett AUS:** Keine weißen Schnittkanten oder Ränder um Formen oder Ebenen; Trennung allein über Flächenkontrast und Schatten.
- **UI bewusst hintenangestellt:** Zuerst steht die 3D/2D-Gartenwelt (3b-1 bis 3b-3). Die Oberfläche (U1–U4) folgt erst danach und erbt die feststehende Palette.

### 3b-1 Welt, Schatten und Fehlerbehebungen

| | Punkt | Befund / Ursache | Harmonisiertes Vorgehen |
|---|---|---|---|
| **A0** | **`klassisch` archivieren** | Die 0-Pixel-Pflicht für `klassisch` erzwingt unsichtbare Träger, doppelte Pfade und alte `SHAPES`. | Tag `archive/klassisch` setzen; `klassisch`-Abhängigkeiten und den strengen `ref/`-Vergleich außer Dienst stellen (Build und Simulations-Vergleichsstand `vergleich-sued.json` bleiben unberührt). |
| **F1** | **Folgen-Knopf ohne klare Funktion** | `camFollow` und sanftes Mitgehen in `64-figur.js` laufen schon ohne den Knopf. | Klare Rolle festlegen: Folgen an = Kamera bleibt eng an der Figur, aus = kein automatisches Mitgehen; beendet Zuschauen nicht mehr nebenbei (zusammen mit **F7**). |
| **F7** | **Zwei Knöpfe „Zuschauen“** | Doppelung aus `#modeSeg` und `#czWatch` (`#czNav2`). | `#czWatch` entfernen; Zuschauen nur noch über `#modeSeg`. Tutorial-Kennung `zuschauen` und Tests (`runde10`, `etappe2`, `runde16`) begründet anpassen. |
| **F2** | **Helle Ränder an Pflanzen/Bäumen/Hecken** | Zwei Ursachen: `Papierkante` in `54b`/`54` **und** `LinearMipmapLinearFilter` / `alphaToCoverage` / `discard` ohne Randauffüllung (`54-pflanzen-papier.js:64,140`). | **Entschieden (20.12.):** `Papierkante` komplett **aus**. Für verbleibende 2D-Tafeln (Pflanzen, Tiere, Figur) sauberes vorgemischtes Alpha / Randauffüllung ohne `alphaToCoverage`-Rauschen. |
| **F8** | **Bäume auf dem Handy unsichtbar** | **Bestätigt (20.12., Davids Handy):** PowerVR B-Series BXM-8-256 (ANGLE, OpenGL ES 3.2, Pixel 1,5) — Shader lief, vermutlich Treiberfehler bei `alphaToCoverage`. | **Gelöst:** Bäume, Hecken und Wiese sind wieder Low-Poly-3D (**O1/O2**), und `alphaToCoverage` ist auf der Bildtafel generell aus (`PB.a2c = false`). Technik-Zeile und `pbShaderOk` bleiben zur Kontrolle erhalten. |
| **F4** | **Hecke wirkt verzerrt** | Quadratische Karte `kHecke` wird in `54c-karten-pflanzen.js:60` vertikal gestreckt; überlappende Karten werfen falsche Trägerschatten. | **Gelöst durch 3D:** Hecke wird wieder sauberes mattes Low-Poly-3D (Formschnitt als ruhiger Block mit Kante, Wildhecke als gestaffelte Facetten-Polster) im Überdruck-Stil. |
| **F5** | **Schatten & Überdruck-Look (Variante 13)** | PCF-Schatten sind zu weich/detailliert und nicht an das Wetter gekoppelt; Baumträger warfen Schatten anderer Formen als die Karten. | 3D-Welt nutzt **eine kühle Überdruck-Schattenfarbe** (z. B. `#4a2f52`) für schattige Flächen und Schlagschatten (`00g-stil-licht.js`), **ohne** Schatten-Akne (`bias`/`normalBias` sauber abstimmen). **Deckkraft nach Wetter:** Sonne kräftig, bewölkt schwach, Regen aus/minimal, Nacht mondblau. Für 2D-Tafeln saubere elliptische Kontaktschatten am Fußpunkt. |
| **F3 / F6** | **Figur-Editor zeigt alte Figur & wirkt nur teilweise** | `chrEdit` (`83-cozy.js`) zeichnet mit `drawChr`; `64b-puppe.js` übernimmt bisher kaum Editor-Optionen. | Wird **vollständig in P1 (nativer Figuren-Neubau)** gelöst: Vorschau und Spiel nutzen exakt dieselbe native Vektorpuppe; **jede** sichtbare Editor-Option wirkt sofort. |
| **F9** | **Trefferprobe im Papier-Stil blind** | `treffer.spec.js` (Gärtnern) kennt Puppe, Tierzwillinge und Pflanzentafel nicht (82,7 %). | Trefferprobe auf die neue Hybrid-Szene (3D-Welt + neue 2D-Puppe/Tiere/Pflanzen) aktualisieren — **vor** dem Abschluss von O2/P1. |

### 3b-1b Flach oder Körper, Diorama-Platte und Maßstab (O1–O3)

Durch die Entscheidung vom 20.12. (**E14**) ist die Grenze klar und nicht mehr gemischt:

- **Low-Poly-3D (matt, keine lauten Holz-/Planken-Texturen, Überdruck-Schattenfarbe):**
  - Geschichtete **Diorama-Platte** (Rasen + helle Oberkante + dunkle Erdschicht) statt papierdünner Fläche;
  - Beeteinfassungen, Hochbeete, Wege/Trittsteine, Kompost (saubere Kisten ohne verrauschte Textur), Schuppen (klare Latten, Dachüberstand, **bei Abend/Nacht warm leuchtendes Fenster**), Regentonne (harmonisiert aus der Palette statt Standard-Blau), Zaun;
  - **Bäume** (Facettenkronen mit Blüten/Früchten, kahle skulpturale Winteräste) und **Hecken** (Formschnitt & Wildhecke);
  - Große Möbel/Bauten (Bank, Tisch, Pergola, Trockenmauer, Teich mit klarem Rand).
  - **Ruhige Wiese (Negativraum):** Keine ~1.000 verstreuten Grasbüschel über den gesamten Rasen — nur bewusste Gruppen an Rändern, Bäumen und wilden Ecken.
- **Nativer 2D-Vektor (kantenlos, flache Rollenfarben, Ambient-Lichttönung am Abend/Nacht, Kontaktschatten):**
  - Figuren-Puppe (P1), Pflanzen & Blumen (P2), Tiere/Kleintiere & Vogelscheuche (P3), kleine Hand-Requisiten.
- **Maßstabsregel (bleibt aus 20.12.):** Gärtnerin 0,7 m (Chibi-Proportionen). **Echter Maßstab** für Flächen, Beete, Wege, Bäume, Hecken, Schuppen, Teich, Hochbeete, Kompost. **Figurmaßstab** für alles, was die Figur nutzt oder neben ihr steht (Vogelscheuche **flach und 0,8–0,9 m** statt 1,64 m, Bank, Stuhl, Gießkanne, Werkzeug, Leiter, Regentonne, Sprenkler, Vogelbad, Nistkasten, Futterhaus, Deko A3). Simulation (Liter, Schutzkreis 3 m) bleibt unberührt.
- **O1/O2/O3 konkret:** Restliche Objekte (z. B. Vogelscheuche, Werkzeuge, Schuppen-/Kompost-/Tonnen-Aufräumen) gegen die Gärtnerin (0,7 m) messen und nach dieser Regel umstellen.

### 3b-1c Native 2D-Neubau-Pakete (P1–P3)

**Wichtig:** Eine grobe Platzhalter-Skizze aus Kreisen und Rechtecken reicht ausdrücklich **nicht** (Rückmeldung 20.12.). Das Zielniveau sind die eigenen Entwürfe in `docs/stil/entwuerfe/` (`gaertnerin-extern-1.jpg`, `gaertnerin-extern-gesichter.jpg`, `garderobe-extern.jpg`), übersetzt in **einen einzigen, nativ gebauten, sauber zusammenpassenden Vektorstil**, der auf den Rollen der aktiven **8–12-Farben-Palette** basiert.

1. **P1 – Figuren-Puppe & Garderobe (Schwerpunktpaket):**
   - **Anspruch & Gestaltung vor Code:** Erst verbindliche Charakter- und Teileblätter im neuen Stil ausarbeiten und mit David abnehmen (kein vorschneller Umbau mit primitiven Grundformen!). Referenzen: Ausdrucksvolle Gesichter wie `gaertnerin-extern-gesichter.jpg`, weiche handgezeichnete Frisuren und Garderobe wie `garderobe-extern.jpg`, Farbrollen-Logik wie `gaertnerin-extern-farbvarianten.jpg`.
   - **Alle 5 Ansichten** (`f`, `q`, `s`, `qb`, `b` + Spiegeln = 8 Richtungen), konsistente Gelenke und überarbeitete Posen (Gehen, Gießen, Graben, Hocken, Jäten, Säen, Ernten, Sitzen/Vesper, Strecken, Klettern, Winken, Müde/Überrascht).
   - **Gesichter:** Augen (inkl. Blinzeln), **Brauen**, Nase, verschiedene Münder, Wangen — Ausdrücke: neutral, fröhlich, müde, überrascht, konzentriert, zwinkernd (über Rollenfarben, nicht hartcodiert).
   - **Volle Anpassung (löst F3 & F6 endgültig):**
     - **Frisuren:** Dutt, kurz, Bob, lang/wellig, Zopf mit Schleife, Locken (plus spätere regionale Frisuren);
     - **Gesichtsbehaarung:** Vollbart, kurzer Bart, Schnurrbart (farblich an die Haarrolle gekoppelt);
     - **Kopfbedeckungen:** Strohhut, flacher Sonnenhut mit Band, Kappe, Strickmütze, Kapuze (mit klarem Hinweis im Editor, falls Wetter überstimmt);
     - **Brillen:** rund, eckig, keine (als gefüllte Ringflächen, dick genug gegen Flimmern bei kleiner Darstellung);
     - **Oberteile & Wetter:** Ringelshirt, geknöpftes Hemd, Pullover, gelbe Regenjacke (Knebelknöpfe), Wintermantel mit Schal & Fäustlingen;
     - **Unterteile & Schuhe:** Shorts, Latzhose mit Trägern/Knöpfen, gekrempelte Hose, Rock; Sandalen, Lederstiefel, Gummistiefel;
     - **Gürtel & Requisiten:** Werkzeuggürtel (Kelle, Schere, Schnur), Gießkanne, Erntekorb, Spaten, Harke, Samentüte, Becher/Brot — nativ im selben Stil.
   - **Technik:** Reines modulares Vektorsystem mit `@Rolle`-Farben (alle Haut-, Haar-, Kleider- und Musterfarben live schaltbar), gemeinsame Ambient-Lichttönung (Abend/Nacht), Vorschau im Editor (`chrEdit`) rendert **exakt** dieselbe Puppe inkl. Live-Wetterhinweis. Besucher/Nachbarn erben später dasselbe System.
2. **P2 – Native 2D-Pflanzen & Blumen:**
   - Weg von den symmetrischen, diagrammartigen alten `SHAPES` hin zu **kräftigen, leicht asymmetrischen Möllard-Silhouetten** (größere Blätter, markante Blüten/Früchte, leichte Größen-/Dreh-Variation pro Pflanze gegen Tabellen-Look).
   - Strikt ohne `Papierkante`, aus den Rollen der **8–12-Farben-Palette**, mit starker Trennung gegen die dunkle Erde.
3. **P3 – Native 2D-Tiere, Kleintiere & Vogelscheuche:**
   - Hund (inkl. bisher fehlender Stehohren, Ringel-/Busch-/Stummelrute und Fellflecken), Katzen, Vögel, Insekten, Igel, Schnecke, Wurm und **flache, kleinere Vogelscheuche (0,8–0,9 m, O3)** in **exakt derselben** nativen Flachfarb-Sprache wie die neue Puppe — nicht mehr drei verschiedene Illustrationsstile nebeneinander.

### 3b-1d Papierkorn, Wetter und Hintergrund (W1, W2)

- **Papierkorn:** Das mathematische Bildschirmrauschen `h12()` (`00g-stil-licht.js:60,72`) wird durch eine **kleine, kachelbare organische Baumwollpapier-Textur** ersetzt (dezente Fasern ohne harte weiße Striche auf Nachthimmel).
- **W1 Wetter-Effekte & Lichtstimmung:**
  - **Sonne:** kräftige kühle Überdruck-Schatten;
  - **Bewölkt/Regen:** Schatten schwach/aus, leicht gedämpfte kühlere Palette, Regen als dezente schräge Papierstriche statt blauer Zahnstocher, Pfützenringe;
  - **Abend/Nacht:** tiefer Indigo-Himmelverlauf, **warm leuchtendes Schuppenfenster**, Glühwürmchen, Mondsichel, und **~35–45 % Ambient-Lichttönung auf allen 2D-Tafeln**, damit Figur/Tiere/Pflanzen im Mondlicht eingebettet sind;
  - **Winter:** cremeweißer Schnee mit klaren blaugrauen Überdruck-Schatten, bereifte Dächer, weiche Flocken.
- **W2 Hintergrund je Region:** Schlichter vertikaler Papier-/Himmelverlauf (CSS, 0 GPU-Kosten) plus **2–3 ruhige, geschichtete Hügelsilhouetten** je Region (Süddeutschland zuerst: sanfte Hügel mit Streuobst-/Waldrand; Ligurien & Japan folgen in Etappe 5/6).

### 3b-2 Version und Doku

| | Punkt | Befund | Richtung |
|---|---|---|---|
| **V1** | **Versionsnummer im Info-Knopf** | `info.json` steht seit 20.12. auf 0.18 (Etappe 3). | Mit Abschluss von 3b als **0.19** veröffentlichen: neue Hybrid-Welt, native Puppe, Garderobe, Wetter/Nacht in Spielsprache. |
| **V2** | **README auf GitHub veraltet** | Nennt noch 0.16, „Konzeptphase“ und `09-roadmap.md`. | Zum Schluss neu schreiben: aktueller Screenshot der neuen Hybrid-Welt, Link, Stand 0.19, Doku-Liste mit `11` als Plan. |

### 3b-3 Oberfläche an den neuen Stil angleichen (hintangestellt!)

**Entschieden (20.12., E17):** Die Oberfläche wird **erst angepasst, wenn die 3D/2D-Gartenwelt (3b-1 bis 3b-1d) steht**. Danach erbt sie direkt die feststehende 8–12-Farben-Palette:
- **U1 Zweites Interface-Review** (inkl. Kollisionen wie „Beet I“ über Kameraknöpfen, abgeschnittene Handy-Chips, zu dominanter weißer Seitenbereich im Cozy-Modus).
- **U2–U4 Plakat-/Papier-UI:** Rollenfarben statt SaaS-Weiß/`Manrope`, flache gestempelte Kompassrose statt glänzendem 3D-Würfel, klare Kanten/Versatzschatten statt Weichzeichner, 44 px Tippflächen beibehalten.

### Reihenfolge in 3b
1. **A0 + Fundament 3D-Siebdruck:** `klassisch` per Tag archivieren, `Papierkante` komplett aus (**F2**), `alphaToCoverage` auf Rest-Tafeln entfernen (**F2/F8**), Überdruck-Schattenfarbe + Shadow-Bias (**F5**), organische Papiertextur, geschichtete Diorama-Platte, flexible **8–12 Rollenfarben** als Startpalette anlegen (ohne feste Größe/Farbe einzubetonieren).
2. **3D-Welt aufräumen (O1/O2 + F4 + F8):** Bäume & Hecken zurück auf klares Low-Poly-3D, Schuppen/Kompost/Regentonne von verrauschten Texturen befreien, leuchtendes Fenster einbauen, Wiese auf ruhige Büschel-Gruppen reduzieren.
3. **W1/W2 Stimmung, Wetter & Hintergrund:** Abend-/Nacht-Indigo + Glühwürmchen + 2D-Ambient-Tönung, wetterabhängige Schatten, Winter-/Regen-Stimmung, schlichter Himmelverlauf & Hügelsilhouetten für Süddeutschland.
4. **P1 Native Figuren-Puppe & Garderobe (Schwerpunkt):** Erst Design-/Teileblätter auf dem Niveau von `garderobe-extern.jpg` & `gaertnerin-extern-gesichter.jpg` abstimmen (inkl. Bärten, Frisuren, Kleidung, 5 Ansichten), dann nativ bauen und Editor (**F3/F6**) verdrahten.
5. **P2 + P3 + O3 + E19:** Native 2D-Pflanzen/Blumen (Möllard-Silhouetten + biologische Entwicklungsstadien **E19**), native 2D-Tiere/Kleintiere und flache, kleinere Vogelscheuche (**O3**).
6. **F1 + F7 + F9:** Folgen/Zuschauen aufräumen und Trefferprobe für die neue Hybrid-Szene aktualisieren.
7. **U1–U4 (späterer Block):** Oberfläche auf die finale Palette ziehen (U3 mit Mockup-Wahl).
8. **V2 README** & Veröffentlichung als **0.19**.

Abnahme: Build ohne Abweichung, Simulations-Vergleichsstand `tests/vergleich-sued.json` unverändert, volle Testreihe grün, Vorher-Nachher-Screenshots in Sonne, Abend, Nacht, Regen und Winter (Desktop & Handy).

---

## Etappe 3c – Stil-Kodifizierung & Papier-Puppen-Tiere (vor der Weltkarte, 21.12.)

**Neue Ausgangslage (Baseline, 21. Dezember 2026):** **Version 0.19** (`a664943`, Merge `85cbd69`) **plus die abgenommene Bézier-Hybrid-Gärtnerin**:
- `prototype/src/js/00m2-puppe-formen.js`: kubische Bézier-Formen (`PUP_FORMEN`) für Kopf, Gesichtslinien, Brille, Vorder-/Rückhaar und Dutt in allen 5 Ansichten (`f`, `q`, `s`, `qb`, `b`).
- `prototype/src/js/00n-puppe-katalog.js`: `NATIV_PUP` mit offenem `PUP_KAT`-Katalog, Papier-Puppen-Proportionen, Hals/Kragen, Regen-/Wintermantel-Armabstand (`coatPad`), X-Trägern auf der Rückseite der Latzhose, gerundeter Frame-Indizierung (`Math.floor(Math.abs(c.f)) % 4`) und geschlossener Knie-/Sitz-Pose.
- `prototype/src/js/64-figur.js`: lebendige 3/4-Ansichten (`q`, `qb`) im Garten.
- `prototype/src/js/00l-paletten-labor.js`: `Haut4` und `Grau` in `siebdruck` ergänzt.
- Neu gebaut (`prototype/index.html`, `prototype/artifact.html`, `prototype/sw.js`) und visuell sowie gegen `drawChr` geprüft (0 Ladefehler, 0 leere Arbeitspose-Frames, `water` ≠ `water+hose`).

### 3c-1 Stil-Vertrag & Prüfnetz für den Figuren-Editor
Ziel: Wenn später neue Frisuren, Hüte, Kleidung, Muster, Extras oder regionale Trachten zu `PUP_KAT` kommen, bleiben sie automatisch im selben Papier-Puppen-Stil.

1. **Verbindlicher Stil-Vertrag (`docs/stil/papier-puppe-stil.md`):**
   - **Raster & Ansichten:** logische `200×240`-Fläche (`x = 100`, Boden `y = 231`); Ansichten `f`, `q`, `s`, `qb`, `b` (live: `q`, `qb`, `b`, `s`).
   - **Silhouette & Proportionen:** abgerundete Raglan-Schultern, kurzer gebogener Hals in runden Kragen, kompakter Kopf, höhere Taille, schlanke Beine, wuchtige Flachpapier-Requisiten.
   - **Farbe & Schattierung:** keine harte schwarze Außenkontur um die Figur; flache Papierflächen mit genau einer dunkleren (`dk`) und einer helleren (`lt`) Stufe je Material; ausschließlich Palettenrollen (`inkPal()` / `roleCol()`), keine hartcodierten Hex-Werte für Kleidung/Haut/Haar.
   - **Schichtung & Komposition:** feste Reihenfolge (Rückhaar/Zopf → Rück-Requisiten → Beine/Schuhe → Torso/Mantel → Gürtel/Latzhose mit X-Trägern auf der Rückseite → Hals → Kopf → Bart/Gesicht/Brille/Sommersprossen → Vorderhaar → Hut → Front-Requisiten); feste Haut-Außenkontur mit getrennten Bézier-Ebenen, damit Ausdrücke und Extras frei kombinierbar bleiben.
   - **Daten- & Sicherheitsregeln:** neue Einträge immer zuerst in `PUP_KAT` mit Metadaten (`full`, `long`, `bare`, `bun`); Frame-Zugriffe in Posen/Requisiten immer mit `Math.floor(Math.abs(c.f)) % 4` absichern.
2. **Automatisierte Kontaktbogen-Prüfung (`tests/`):**
   - Iteriert automatisch über **alle** Einträge in `PUP_KAT` über die Ansichten `f`, `q`, `s`, `qb`, `b` und Kernposen (`idle`, `water`, `dig`, `rake`, `kneel`).
   - Schlägt bei Konsolenfehlern oder `< 2000` opaken Pixeln fehl (wie `tests/runde13.spec.js`) und erzeugt einen Vergleichs-Kontaktbogen neben der Referenz-Gärtnerin.

### 3c-2 Papier-Puppen-Rig für größere Tiere (`TIER_FORMEN` + `TIER_KAT`)
Ziel: Hund (`67-hund.js`), Katze (`66-getier.js` / `67-haustiere.js`) und spätere regionale Tiere (z. B. Fuchs, Kaninchen, Huhn, Igel, Shiba, Waschbär) in exakt derselben Bézier-Flachfarb-Sprache wie die Gärtnerin — ohne pro Art einen eigenen Renderer zu schreiben.

1. **Ein Bézier-Silhouetten-Paket pro Körperbau (`00m3-tier-formen.js`):**
   - Start mit den Basis-Körperplänen `quad_dog` und `quad_cat` (logischer Raum z. B. `128×96`, Boden `y = 90`, Blick nach rechts).
   - Kubische Bézier-`Path2D`-Teile je Ebene: `tail`, `legBackL/R`, `body`, `chest`, `legFrontL/R`, `head`, `earBack`, `earFront`, `muzzle`, `eye`, `nose`, `marking`.
   - Neue regionale Tiere entstehen über Form-Presets (z. B. Dackel = längerer Körper/kürzere Beine, Shiba = Ringelrute/Stehohren, Fuchs = schmalere Schnauze/Buschrute) oder ein neues Basis-Teilblatt statt neuem Zeichencode.
2. **Austauschbarer Tier-Katalog (`TIER_KAT`):**
   - **Ohren:** `steh`, `klapp`, `rund`, `lang`.
   - **Ruten:** `gerade`, `ringel`, `buschel`, `kurz`, `katze` (S-Schwung).
   - **Fellmuster:** `uni`, `flecken`, `gestromt`, `brust`, `maske`.
   - **Fellfarben:** direkt aus den Rollen der aktiven Palette (`inkPal()` / `siebdruck`), sodass Haustiere und Wildtiere zu jeder Region und Jahreszeit passen.
3. **Gemeinsamer Posen-Treiber & Drop-in-Integration:**
   - Posen: `idle`, `walk0..3`, `sit`, `sleep`, `sniff`/`dig`, `happy`/`bark` über Gelenk-Offsets (Schwanzwinkel, Ohrneigung, Kopfnicken, Beinschwung) und dieselben Augen-/Stimmungszustände (`open`, `closed`, `happy`).
   - Hinter Feature-Flag `NATIV_TIER_AN`; die Signaturen von `drawDog(g, o, pose, f)` und `drawCat(...)` bleiben unverändert, sodass KI, Wegfindung und Spielstand in `67-haustiere.js` / `67-hund.js` unangetastet bleiben.
4. **Effiziente Asset-Pipeline für künftige Regionen:**
   - Bei Bedarf eine flache Papier-Seitenansicht skizzieren (wie `docs/stil/prompt-dackel.md`) → nur die **Basis-Silhouetten** als kubische Béziers nachzeichnen → Ohren/Rute/Muster/Farben als Daten in `TIER_KAT` registrieren → denselben Kontaktbogen-Test laufen lassen.

### Reihenfolge in 3c
1. `docs/stil/papier-puppe-stil.md` schreiben und aktuelle Baseline (21.12.) festschreiben.
2. Automatische `PUP_KAT`-Kontaktbogen-Prüfung ergänzen.
3. `00m3-tier-formen.js` + `TIER_KAT` als Prototyp für **Hund & Katze** bauen und im direkten Vorher-Nachher-Vergleich gegen `drawDog` / `drawCat` abnehmen.
4. Nach Abnahme `NATIV_TIER_AN` aktivieren, `prototype/build.py` bauen und alle Tier-/Werkzeugtests prüfen.

Abnahme: Stil-Vertrag und Kontaktbogen-Prüfung liegen vor; Hund und Katze sind in allen Posen im selben Bézier-Flachfarb-Stil umgesetzt und abgenommen; Build und bestehende Tests grün — danach Start von **Etappe 4 (Weltkarte)**.

---

## Spur A – Pflege

### A1 Bugs (klein)
1. **Lichterkette am Schuppen**: Der Endpunkt hängt an einer festen Weltposition. Wird der Schuppen versetzt, bleibt die Kette stehen. Lösung: Der Schuppen bekommt einen **Befestigungspunkt** (Socket) in seinem eigenen Koordinatensystem. Die Kette liest ihn bei jedem Aufbau neu aus. Dateien: `85h-strom.js` (Lichterkette ab Zeile 56), `60b-schuppen.js` oder `28-schuppen.js` für den Punkt. Test: Schuppen versetzen, Kettenende liegt am neuen Ort.
2. **Leiter am Baum**: Die Leiter steht zu weit weg oder im Stamm, weil der Abstand aus der ganzen Krone berechnet wird. Lösung: Abstand aus dem **Stammradius** in Arbeitshöhe. Der Drehpunkt der Leiter liegt dort, wo die Holme den Stamm oder Ast berühren. Datei: `64-figur.js` (Leiter ab Zeile 451). Test: bei jungem und altem Baum und bei Spalier liegt die Spitze der Leiter am Stamm, ohne ihn zu durchdringen.

### A2 Standardwerte (klein)
Haustiere, Besuchstiere und ihre Namen sind **Teil der Region**. Die folgenden Werte gehören deshalb ins Paket Süddeutschland (`15-region-sued.js`), nicht in den Code. Andere Regionen bringen eigene Tiere und Namen mit; Besuchstiere sind nicht überall Katzen.
- **Hund**: Name **Wolle**, Fell **schwarz-weiß**, später änderbar. Heute ist `DOG0` in `16-haustiere.js` „Fiete, braun“. Für schwarz-weiß braucht es ein neues Fell mit Flecken; heute hat jedes Fell nur Grund-, Dunkel- und Hellton. Bestehende Spielstände behalten ihren Hund.
- **Besuchskatzen**: fester Namenspool **Willy, Bo, Nala, Luna**. Heute heißen sie Mimi, Luna, Karlo und Paula (`15-region-sued.js`). Charaktere und Fellfarben werden neu verteilt, Luna bleibt. Ziele und Texte, die „Mimi“ nennen (z. B. „Schmusekatze“), werden angepasst. `DOG0` und `CAT0` (`16-haustiere.js`) werden nur noch Rückfallwerte, wenn ein Paket nichts angibt.
- **Eigene Katze**: Der Standard ist heute „Minka, weiß“. Mit dem Pool abstimmen, damit keine Namen doppelt vorkommen.

### A3 Gartenklischee-Deko (mittel, nach C2)
Weißer Plastikstuhl, Bank, Metalltisch, Außendusche, jeweils mit regionalen Varianten (z. B. Ligurien: Eisenstuhl und Mosaiktisch; Japan: Holzbank (Engawa-Stil), Bambusdusche). Dafür gibt es einen **Deko-Katalog** wie den Schuppen-Baukasten. Jeder Eintrag hat Varianten je Region und kann im Profil freigeschaltet werden (R8). Die Teile kommen erst nach der Stil-Schicht, damit sie nicht zweimal gebaut werden.

### A4 Wasser: mehr Quellen, je Region verschieden
Heute gibt es Regen, Regentonnen, Gießkannen und den Teich. Dazu kommen Wasserquellen als eigene Bauteile. Jede Quelle hat eine Kapazität, eine Förderweise (von selbst, von Hand, per Strom), einen Preis an Arbeit und einen Einfluss auf den Wasserhaushalt. Wer eine Quelle nicht hat, gießt von Hand oder wartet auf Regen.

**Für alle Regionen gemeinsam** (Etappe 1 und später):
- **Gartenschlauch**: schnell, aber unbegrenzt nur am Wasseranschluss; Ausgangspunkt für Sprenkler und Tropfschlauch.
- **Sprenkler**: gießt eine Fläche von allein, verdunstet mehr als Tropfschlauch, ist im Modell also weniger effizient.
- **Tropfschlauch**: sparsam, für Reihen; Wirkung auf Wurzeln und Krankheitsrisiko (Blätter bleiben trocken).

**Je Region** (Auswahl, je Region im Paket gesetzt):
- **Süddeutschland**: Brunnen mit Pumpe, Wasserhahn am Haus, Regentonne (heute), Gießkanne (heute), Teich (heute), Gartenschlauch, Sprenkler.
- **Ligurien**: Zisterne (unterirdisch, groß, Vorrat begrenzt), offenes Becken (*vasca*, verdunstet im Sommer stark), Regentonne, Gießkanne, Außendusche (Mauer, Wasseranschluss), Tropfschlauch. Mit dem Abflussbeiwert vom Dach aus dem Dossier (80 % bei Mönch- und Nonnenziegeln).
- **Japan, Tōhoku**: Bach (Wasser holen, Durchfluss schwankt mit Schneeschmelze und Regen), Brunnen mit Eimer (Hub, Arbeit), Handpumpe (Pumpen als Handgriff, Ergebnis je nach Kraft), Wassertrog, Regentonne, Gießkanne, Dusche (*Shower*, Holzbottich in der Außenküche).
- **Island** (Innenraum): Wasser kommt aus dem Hahn oder aus der Regenrinne im Glashaus; Erdwärme für warmes Wasser, Umlaufsystem statt Gießen von Hand.

**Regeln, die sich aus den Quellen ergeben:**
- Brunnen mit Eimer und Handpumpe kosten Zeit und Kraft; sie erscheinen im Tagebuch oder in den Zeitleisten als Handgriff.
- Gießen mit Eimer ist ergiebiger, aber langsamer als Schlauch.
- Vorrat endet, wenn er leer ist: Regentonne, Zisterne, Becken. Nachfüllen hängt am Regen oder am Anschluss.
- Wasserqualität: Brunnenwasser kann im Sommer knapp oder kalt sein; Bachwasser nicht zum Trinken, aber zum Gießen gut. (Nur Spielwirkung, keine Gesundheitsaussage.)

**Umsetzung**: Die Wasserquellen werden Pakete (`water` im Regionspaket), wie Hütte und Einfassung. Das Modell (Wasserhaushalt, Kapazität, Förderung) ist schon vorhanden; neu ist die Liste der Quellen und ihre Eigenschaften. Duschen und Außendusche teilen sich mit A3 (Deko) die Stelle im Paket.

### A5 Pause: regionale Kaffee- und Essenspausen
Neue Leerlauf-Handlung für die Figur. Wenn der Garten läuft und nichts zu tun ist, setzt sich die Figur irgendwann hin und macht Pause. Die Pause ist regional: Ort, Getränk, Essen und Sprüche kommen aus dem Regionspaket.

**Mechanik** (für alle Regionen gleich):
- Die Figur sucht sich einen Pausenplatz: Stuhl, Bank, Tisch oder Mauer, bei Hitze lieber im Schatten (Pergola, Baum, Hütte).
- Dauer: einige Spielminuten, länger am Wochenende oder bei Regen unter dem Dach.
- Während der Pause läuft die Zeit weiter, aber die Figur reagiert nur auf Wichtiges (Hund, Gewitter, Gießbedarf).
- Der Pausenplatz zeigt Spuren: eine Tasse steht da, Krümel liegen auf dem Tisch. Das ist eine kleine Sichtbarkeit wie beim Werkzeug in A3.
- Haustiere kommen dazu: Hund bettelt, Katze setzt sich auf den Schoß, Besuchstiere nehmen Krümel.
- Die Pause kann man selbst anstoßen; im Tutorial (D4) wird sie als eine der ersten Handlungen eingeführt, weil sie entspannt.

**Regionale Inhalte** (je Paket):
- **Süddeutschland**: Vesper (Brotzeit mit Brot, Radi oder Brezel, Speck oder Käse, dazu Most oder Apfelsaft), auf der Bank oder am Tisch vor dem Schuppen.
- **Ligurien**: Mokka (Espresso aus der Moka-Kanne, Kaffee im Stehen oder auf der Mauer), dazu Focaccia oder Taralli; Schatten unter der Pergola, Sprüche über Hitze und Schatten.
- **Japan, Tōhoku**: grüner Tee (Sencha oder Bancha aus der Thermoskanne), Bento (Onigiri, Tamagoyaki, eingelegtes Gemüse) auf der Veranda (*engawa*); Sprüche über Schnee und Tee.
- **Island**: Kaffi und Kleinkökur, drinnen am Glashaus-Tisch; Heizung und Aussicht durchs Glas. Noch zu recherchieren.

**Umsetzung**: Pause ist eine Leerlauf-Handlung neben Gießen und Jäten. Sie wird im Regionspaket als `pause` beschrieben: Orte, Getränke, Essen, Sprüche, Klang (Teekessel, Espressomaschine, Vogelstimmen). Das Süd-Paket bekommt das Vesper als ersten Eintrag.

### A6 Laufend
- Daten prüfen (aus `09`, „Laufend“): Stickstoff für Tomate, Basilikum, Ringelblume und Phacelia; Eichelhäher und Türkentaube.
- Bekannte wackelige Tests: runde12:195, runde14:78. Bei Gelegenheit robuster machen.

---

## Spur B – Regionen

### Wo wir stehen
Umgesetzt sind R0–R3, R4a, R5, R6 Teil 1, R6b und R7. Damit sind Regionen technisch Datenpakete:
- Profil und Gärten sind getrennt.
- Das Klima kommt aus Monatswerten.
- Jahreszeiten-Kalender statt fester Tage.
- Tiere werden über ihre Rollen angesprochen.
- Haustiere sind je Garten eingetragen.
- Hütte, Einfassung, Boden, Klang, Strom und Sprüche stehen im Paket.

Ligurien (Etappe 5) und Japan (Etappe 6) sind inzwischen **volle, spielbare Pakete** mit eigener Flora, Fauna, Sprache und Pause. Nachgeschärft in **F5** (`v0.37`).

### Neue Regionenauswahl (17.12.)
**Kern-Regionen**, jede mit deutlich anderem Spielgefühl:

| Region | Garten | Spielgefühl | Neue Technik |
|---|---|---|---|
| **Süddeutschland** | Stückle / Gütle | gemäßigt, vier Jahreszeiten, das ausgewogene Grundspiel | – (vorhanden) |
| **Japan, Tōhoku** | Katei saien (Inspiration: *Little Forest*) | Regenzeit (Tsuyu), kompakt, langer schneereicher Winter, Einmachen und Vorrat | Schneedecke, Vorräte für den Winter |
| **Ligurien** | Orto / Fasce | mediterran, Steinterrassen, Trockenmauern, Schatten und Wasserknappheit | Wasser als knappe Ressource; Terrassen (siehe E2) |
| **Island** | Gróðurhús | Gewächshaus mit Erdwärme, man spielt **drinnen**, das Wetter draußen ist Kulisse | Innenraum-Szenario: Klima unter Dach, Heizung, Kunstlicht im dunklen Winter |

**Später** (Kenia offen, Kerala, Xochimilco und Aotearoa in Klammern):

| Region | Garten | Neue Technik |
|---|---|---|
| Südindien / Kerala | mehrstöckiger Agroforst-Hausgarten | Schichten übereinander: Kokospalme, Bananen, Pfeffer, Gemüse; Lichtmodell mit mehreren Ebenen |
| Kenia | Shamba / Urban Farming | Trockenzeit, Wassertanks, Sackgärten |
| Mexiko / Xochimilco | Chinampas (um 1500) | Künstliche Kanalinseln, Kapillar-Bewässerung, Schlammdüngung (*zoquitl*), Axolotl |
| Aotearoa / Neuseeland | Māra Kai (um 1700) | Südhalbkugel, Kies-/Steinmulch, *puke*-Erdhügel, *rua kūmara*-Lagergrube, *maramataka*-Mondkalender |

**Optional**: Andenraum (Hochland-Terrassen), arider Wüstenrand (Milpa, Olla-Bewässerung), Südhalbkugel mit umgekehrten Jahreszeiten.

**Gegenüber dem 14.12. geändert**: Brasilien und Kanada fallen weg, Island, Kerala, Levante und Costa Rica kommen dazu. Japan wird Tōhoku statt Tokio, Kyōto und Kanazawa. Norddeutschland als Probe-Region entfällt.

**Zeitebenen (17.12., Nachtrag)**: Nicht jede Region spielt in der Gegenwart. Die Zeitebene bestimmt Ausstattung, Kleidung, Technik und Sprüche. Ein Spiel in Japan 1980er sieht anders aus als Island 2030.

| Reihenfolge | Region | Zeitebene | Besonderheit |
|---|---|---|---|
| Basis | Süddeutschland | **2020**, Corona-Gartenboom | Alle gärtnern im Lockdown: Balkon, Gemeinschaftsgarten, Gärtnern als Zuflucht |
| 1 | Ligurien | **1990er** | mediterran, Trockenmauern, Mokka-Pause |
| 2 | Japan, Tōhoku | **1980er** | Dorf in den Bergen, Einmachen und Schnee, aber Wasserleitung und Haushaltstechnik |
| 3 | Island | **2030** | futuristisches Glashaus mit Erdwärme, Kunstlicht, Sensoren |
| 4 | New York, Community Garden | **1970er** | Guerilla-Gärtnern auf Brachflächen, die Stadt gegen den Verfall |
| 5 | Levante, Klostergarten | **Mittelalter** (Epoche offen) | Mauern, Zisterne, Kräuter- und Obstbeete im Kloster; Recherche steht noch aus |
| Später | Kenia; Kerala, Xochimilco (Chinampas, um 1500), Aotearoa (Māra Kai, um 1700), Brasilien, Kanada in Klammern | offen / historisch | |

Tübingen als zusätzlicher Standort in Süddeutschland ist aus der Timeline genommen. Norddeutschland entfällt.

**Offene Fragen zu den Zeiten** (noch nicht entschieden):
- **Wasser (A4) passt nicht überall**: Brunnen mit Eimer und Handpumpe wirken in Tōhoku 1980er eher wie eine Vorkriegszeit. Vorschlag: Standard ist der Wasserhahn, Eimer und Handpumpe sind Vorstufen, die man freischaltet oder als Erinnerung spielt.
- **New York: Szenario oder Region?** Kein Klima-Paket nötig. Eher ein Brachland-Szenario mit Kisten, Hydrant und Gießkanne. Vor Etappe 8 klären.
- **Levante**: Der St. Galler Klosterplan aus dem Dossier liegt am Bodensee und passt nicht. Dossier liegt vor (`docs/regionen/levante.txt`). Offen: Standort (Gebirge an-Nabk oder Homs), Niederschlagsreihe für Homs, Schriftbild der Inschriften (Estrangela oder Serṭā) und Umfang der Liturgie im Spiel. Quellen und Belegspalte müssen nachgearbeitet werden. Die frühere Variante Bustān/Innenhof ist im Klostergarten aufgegangen. Konfession: syrisch-orthodoxes Kloster (entschieden). Sprechblasen auf Arabisch, Liturgie und Inschriften auf Syrisch; Claude prüft (E9).

**Was jede Region mitbringt** (zusätzlich zu Klima, Kulturen, Hütte, Einfassung, Klang):
- **Tiere und Namen**: Haustiere mit Standardname und -aussehen, Besuchstiere (nicht überall Katzen; in Japan z. B. Affen) mit festem Namenspool, Vögel und Wildtiere über Rollen.
- **Sprechblasen in der Landessprache**: In Ligurien spricht die Figur Italienisch, in Japan Japanisch, ohne Übersetzung. Alle beginnen in Süddeutschland auf Deutsch. Wer dort genug gespielt hat, versteht die Lage auch ohne die Sprache. Menüs, Karten und Erklärungen bleiben Deutsch. Die Texte prüft Claude selbst vor jeder Veröffentlichung: Grammatik, natürlicher Ton, regionale Färbung, liebevoll statt komisch. Japanisch in einfacher Sprache, mit Kanji und Kana wie im Alltag. Damit ist 9.2 aus `09` entschieden (Stufe 2: nur die Sprechblasen).
- **Eigener Stil (später)**: siehe C2, z. B. Holzschnitt in Japan, Aquarell in Ligurien.

### B1 Regionen-Simulation (vorbereitend ab Etappe 3, unabhängig vom Stil)
- **Tōhoku-Klima** (Japan ist stark von *Little Forest* inspiriert: kleines Dorf in den Bergen, Jahreszeiten sehr deutlich, Kochen und Einmachen aus der eigenen Ernte, langer Schneewinter): Monatswerte für zwei oder drei Standorte, etwa Morioka (Iwate, nahe am Schauplatz von *Little Forest*), Sendai und Yamagata. Dazu Taifun-Wahrscheinlichkeiten (in Tōhoku seltener als in Tokio). Die vorhandenen Daten für Tokio, Kyōto und Kanazawa bleiben als Reserve.
- **Schneedecke**: Prüfen, ob das Modell Schnee als Zustand kennt (Boden gefroren, Beete ruhen, Schnee schützt vor Kahlfrost). Wenn nicht: einbauen. Süddeutschland darf sich dadurch nicht ändern, oder nur bewusst und mit Begründung (Vergleichsstand).
- **✅ R4b** (Grundlage erledigt, 21.12.): Pflanzungen über den Jahreswechsel (`winter: true` in `88-sammeln.js` `newYear()`). Wichtig für Ligurien, dort ist der Winter die Hauptsaison.
- **✅ R4c** (Grundlage erledigt, 21.12.): immergrüne Obstbäume (`evergreen`, `frostMin`, `chillMin` in `45-baum.js`). Zitrone/Olive-Sorten folgen im Ligurien-Paket.
- **✅ Wasserknappheit** (Grundlage erledigt, 21.12.): `REG.waterCap`, `REG.roofCatch` und `REG.can.tap` (bis F1 `noTap`) in `40-simulation.js` — bei leerer Zisterne gibt es keinen endlosen Leitungswasser-Rückfall.

### B2 Ligurien und Japan als volle Pakete (Etappen 5 und 6, nacheinander)
**Ligurien**: Trockenmauer am Rand **und Steinterrassen (Fasce)**. Die Terrassen sind eine Frage der Darstellung, keine neue Spielmechanik. Der Garten bleibt eine Spielfläche: Er liegt auf einer Terrasse, die Trockenmauer ist ihre Kante. Weitere Terrassen ober- und unterhalb mit Oliven, Zitronen und Gemüse bilden die Kulisse bis zum Meer. Wasserlauf, Raster und Platzierung bleiben wie heute. **→ Am 22.12. durch E21 abgelöst:** Der Garten bekommt zwei bespielbare Ebenen mit Höhenversatz als echte Mechanik (F5).

**Japan (Tōhoku)**: Bauernhaus mit Engawa, Beete am Haus, Bergwald und Reisfelder als Kulisse, Schnee im Winter, Vorräte (Einlegen, Trocknen) als Teil der Rezepte.

Je Paket:
- Kulturen (Recherche 9.1, rund 30 für den Start), Obst, Vögel und Wildtiere über Rollen, Haustiere, Besuchskatzen und -tiere (in Japan z. B. Affen als wilde Gäste);
- Hütte und Einfassung im neuen Look, Klang, Sprüche, Rezepte, Ziele, Kleidung;
- Standardgarten (`g0`).

Dazu für jede Region R9: Rauchtest, Paketprüfung, Wechsel der Gärten. Jede Region wird **einzeln veröffentlicht**: zuerst Ligurien, dann Japan.

### B3 Island – das erste Innenraum-Szenario (Etappe 7)
Ein Szenario ist mehr als ein Reskin. Das Paket bekommt die Art `drinnen`:
- **Klima unter Dach**: Die Temperatur kommt aus Erdwärme und Lüften, nicht aus dem Außenwetter. Frost gibt es nur bei einem Ausfall. Die Luftfeuchte ist ein eigener Wert (Schimmel, Krautfäule).
- **Licht**: Im isländischen Winter gibt es kaum Tageslicht, also Pflanzenlampen mit Strom (an Phase 6.5 anknüpfen). Im Sommer ist es fast immer hell, also schattieren.
- **Kulisse**: Draußen sieht man Wetter, Schnee, Polarlicht und Mitternachtssonne durch Glas. Das Wetter wirkt nur indirekt (Schneelast, Sturm, Licht).
- **Kein Regen**: Gießen und Bewässerung sind Pflicht; Bestäubung durch Hummelkasten oder von Hand.
- Dieselbe Technik dient später dem **Frühbeet und Gewächshaus** in allen Regionen (bisher „Für später“ in `09`). Deshalb hat Island Vorrang vor Stufe 2.

### B4 Später: Kenia und die Klammer-Regionen (Etappe 10 ff.)
- **Kalender nach Regen**: Der Jahreszeiten-Kalender aus R5 richtet sich nach der Temperatur (Frühlingsbeginn, Sommerspitze, Herbstende). In den Tropen gibt es keinen Winter. Dort zählen Regen- und Trockenzeit. `SEASDEF` bekommt deshalb eine zweite Art von Bezugspunkt: Beginn und Ende der Regenzeit.
- **Südhalbkugel**: Monatswerte sind schon je Standort hinterlegt. Zu prüfen sind feste Annahmen wie „Tag 1 ist Winter“ und der Jahreswechsel mitten in der Saison (R4b).
- **Schichten** (Kerala): Bäume über Beeten gibt es schon (Baumschatten). Neu sind mehrere Ebenen und Kletterpflanzen am Baum (Pfeffer).
- **Innenhof** (Levante): Mauern auf allen Seiten, Schatten aus dem Sonnenstand, Zisterne als Wasservorrat (aus B1).

### Nutztiere (Etappe N) ✅ erledigt als `v0.42` (23.12.)
Grundlage ist Phase 10 aus `09`. Rahmen in `28n-nutztiere.js` (Modell), `67c-nutztiere.js` (Bild) und `85u-nutztiere.js` (Bauen, Runde, Menüs); jede Art hat dazu eigene Dateien mit derselben Nummer (1 Hühner, 2 Bienen, 3 Enten, 4 und 5 Schafe und Ziegen, 6 Seide). Rasse, Farben und Kennzahlen stehen im Paket (`REG.nutz`); fehlt eine Art dort, gibt es sie in der Region nicht (z. B. Aotearoa um 1700: keine Honigbienen).

| Art | Region | Kern |
|---|---|---|
| Hühner | alle | Eier nach Tageslicht, Mist, Freilauf gegen Schnecken, Beet aufräumen, Zaun ums Beet |
| Bienen | alle | Volk, Tracht aus Landschaft und Garten, Honig, Bestäubung, Schwarm, Milben, Füttern |
| Laufenten (ab Jahr 2) | sued, jp | in Beete führen, brauchen Teich oder Bach, zertreten nasse Beete |
| Schafe (ab Jahr 2) | sued | Mai bis Oktober, Weide umstecken, Schur, Wollring, Mütze, Rindenschutz |
| Ziegen (ab Jahr 2) | lig | Milch, Käse, Reife, schneller roden, Ausreißer |
| Seidenraupen (ab Jahr 2) | jp | 28 Tage Laub, trockener Vorrat, Kokons, Tuch, Laterne |

**Regeln:** Kein Tier stirbt. Höchstens eine Stallrunde am Tag für alle. Zwei Arten je Garten, die dritte mit dem neuen Land. Ohne Tiere rechnet der Garten unverändert (`tests/vergleich-sued.json`). Neue Handgriffe gehören in `NUTZACT`. Geschätzt sind Mistmengen, Wirkung auf Schnecken und Schäden; die übrigen Richtwerte stehen am Kopf der Dateien.

### Später
- **Saatgut, Jungpflanze, veredelte Pflanze** (aus `09`, „Für später“).

---

## Spur C – Spielgrafik

Ziel: Die Spielgrafik bekommt einen neuen Look nach den Inspirationsbildern: Screenshots von Cozy Games als Nordstern für die Grafik, Kunstdrucke für Farbe und Stimmung. Die Bedienoberfläche ist ein eigenes Thema (Spur D).

### Einschätzung zur Reihenfolge
Die Idee ist richtig: zuerst die Grafik so umbauen, dass der Stil wechselbar ist, ohne dass die Simulation darunter etwas merkt. Zwei Ergänzungen:

1. **Vor der Stil-Schicht steht eine kurze Look-Studie.** Erst wenn klar ist, was der neue Look braucht, weiß man, wo man schneiden muss. Mögliche Bausteine:
   - nur andere Farben und Licht;
   - weichere Formen, Umrisslinien;
   - gemalte Texturen;
   - Nachbearbeitung wie Körnung, Unschärfe in der Ferne, Farbstimmung;
   - andere Pflanzenformen.

   Wer die Schicht vorher baut, abstrahiert leicht das Falsche.
2. **Region und Stil sind zwei getrennte Achsen.** Die Region sagt, *was* da steht: Trockenmauer, Kawara-Dach, Plastikstuhl. Der Stil sagt, *wie* es aussieht: Farbpalette, Materialien, Licht, Linien, Nachbearbeitung. So muss jedes regionale Teil nur einmal gebaut werden und erscheint in jedem Stil. Das ist auch der Grund, den neuen Look **vor** den regionalen Inhalten umzusetzen. Eine Region darf trotzdem ihren eigenen Stil als Standard haben (C2).

### C1 Look-Studie (Etappe 3 — ✅ abgeschlossen & entschieden: E14–E19)
- Bilder sammeln und einordnen: Was gefällt an jedem Bild (Farbe, Licht, Formen, Dichte, Kamera, Bewegung)?
- Stand: Das **Stilblatt** liegt vor (`docs/regionen/stilblatt.txt`, Textfassung aus Google Docs, Paletten, Licht, Formen, Nachbearbeitung, drei Richtungen A, B, C). Die Entscheidung für eine Richtung fehlt noch.
- **Mockups aller drei Richtungen vor der Entscheidung** (Entscheidung am 17.12.): Richtung A (Papier und Gouache, ohne Outlines), B (Comic mit sparsamen Kantenlinien) und C (Ebenen-Diorama mit Nebel und Abendlicht) werden jeweils an **derselben Testszene** gezeigt. Die Testszene: ein Beet, ein Baum, der Schuppen, ein Stück Wiese, dazu eine Tageszeit (Mittag und Abend). Jede Richtung als kleines Standbild, nebeneinander, auf dem Handy-Format und am Desktop.
- Prüfkriterien je Mockup: Lesbarkeit der Beete und Pflanzen auf kleinem Bildschirm, Trennung von Erde und Rasen (das Stilblatt meldet dort nur 1,6 bis 2,1:1), Stimmung gegenüber den Inspirationsbildern, Bildrate auf einem Mittelklasse-Handy.
- Nach der Sichtung wird eine Richtung gewählt. Mischformen sind erlaubt, etwa A als Basis mit Abendlicht aus C.
- Daraus ein **Stilblatt** in verbindlicher Fassung: Palette je Jahreszeit und Tageszeit, Materialarten, Licht und Schatten, Umrisse ja oder nein, Nachbearbeitung, Pflanzen- und Baumformen.
- Ergebnis: eine Liste, was die Stil-Schicht können muss.

### C2 Stil-Schicht (Etappe 3)
- **Ein Stil-Paket `STYLE`**, analog zu den Regionspaketen. Darin stehen:
  - Palette mit Namen statt Farbwerten im Code (`erde`, `rasen`, `holz-dunkel`, `laub-sommer` …);
  - Materialfabrik;
  - Licht und Himmel;
  - Nachbearbeitung;
  - Pflanzen- und Baum-„Künstler“, wie in `02-theme-architektur.md` (2.4b) schon angedacht.
- **Szene-Code fragt nur nach Namen.** Kein Bauteil setzt mehr selbst einen Farbwert. Heute stehen die Farben verstreut in den Modulen (Schuppen, Hecke, Bäume, Tiere, Boden). Das ist der eigentliche Umbau, mechanisch und gut in Teilen machbar.
- **Der heutige Look wird der Stil „klassisch“** und muss nach dem Umbau gleich aussehen. Neu dazu kommt ein **Bildvergleich**: feste Szenen (Sommer, Winter, Nacht, Regen; Süd, Ligurien, Japan) als Screenshot. Abweichungen über einer Schwelle sind ein Fehler. Das ist das Gegenstück zum Vergleichsstand der Simulation.
- **Wechsel zur Laufzeit** (entschieden am 17.12.): Zunächst nur intern zum Vergleichen (Entwicklerschalter für Vorher-Nachher), kein Knopf für Spielende. Der Kern ist aber so gebaut, dass ein Umschaltknopf später ohne Umbau möglich ist: Der Stil wird zur Laufzeit getauscht, Szene und Spielstand bleiben.
- **Stil je Region** (Ausblick): Jede Region kann einen eigenen Stil als Standard mitbringen, etwa Holzschnitt in Japan oder Aquarell in Ligurien. Deshalb gilt: Das Paket nennt seinen Stil (`REG.style`), fehlt er, gilt der Grundstil. Die Geometrie wird nur einmal gebaut, jeder Stil zeichnet sie anders. Die Weltkarte kann dann jede Region in ihrem Stil zeigen.
- **Schichtung Region ↔ Stil (`REG.scene` / `REG.ground` gegen `STYLE.paket`)**: **Erledigt (`v0.19.1`–`v0.19.4`):** Alle drei Regionspakete nutzen `style: 'papier'`; regionale Hügelsilhouetten (`hills`), Requisitenfarben (`props`), Hüte (`chr.hats`), Ziele (`goals`), Rezepte (`recipes`) und Blütenmeldungen (`bloomMsg`) sind offen überschreibbar (**E18**).
- **`klassisch` archiviert (`v0.19`, E15)**: Per Git-Tag `archive/klassisch` bewahrt, im Spielermenü entfernt (`v0.19.2`), kein 0-Pixel-Vergleichsballast mehr.
- **Grenzen / Dateigröße (geprüft `v0.19.5`)**: Nach Entfernen der ~392 KB toten vtracer-Puppe liegt `prototype/index.html` / `artifact.html` bei **1,6 MB** (JS gesamt `1.513,5 KB`, größter Block `00k-tier-daten.js` mit `218,4 KB`, `15-region-*.js` nur **`~3 KB`/Region**). Der Ein-Datei-Build trägt Ligurien und Japan problemlos ohne Umbau.

### C3 Neuer Look (Etappe 3 & 3b — ✅ abgeschlossen)
Schritt für Schritt nach dem Stilblatt, in dieser Reihenfolge:
1. Licht, Himmel und Palette (größte Wirkung, kleinste Arbeit);
2. Boden, Rasen, Wege;
3. Pflanzen;
4. Bäume;
5. Hütte und Objekte;
6. Tiere und Figur;
7. Wetter-Effekte;
8. Hintergrund mit echten Hügeln, Meer und Bambushang (Süddeutschland, Ligurien- & Japan-Gerüste).

**Stand 21.12.**: **Alle 8 Schritte umgesetzt** (C3-1–C3-8 in `v0.18`, W1/W2 & nativer 2D-Neubau in `v0.19`, Feinschliff in `v0.19.1–v0.19.5`).

Jeder Schritt bringt Vorher-Nachher-Bilder.

---

## Spur D – Bedienung

### D1 Modi und Komplexität (Etappe 2, mit dem Tutorial)
Heute gibt es Planung und Cozy, dazu „Zuschauen“ als Unterform. Das ist gewachsen, nicht geplant. Vorschlag zur Diskussion: **eine Achse „wie viel will ich steuern“** mit drei klar benannten Stufen:
1. **Zuschauen**: Der Garten läuft, die Figur arbeitet allein, man schaut und streichelt.
2. **Gärtnern** (heute Cozy): Man macht die Handgriffe selbst, mit Hinweisen.
3. **Planen** (heute Planung): Beetplan, Prognose, Daten, alle Werkzeuge.

Dazu die Frage, ob die Stufe je Garten oder im Profil gilt. Die Stufen sind zugleich die Grundlage für das Tutorial.

### D5 – Stufen mit Sinn: Die Figur gestaltet mit (Etappe M, beschlossen 23.12.)

**Auslöser:** Beim Zuschauen soll die Figur den Garten auch verbessern: bauen, umstellen, Neues ausprobieren. Bisher pflegt, erntet und sät sie nur (Entscheidung #27 in F7). Mithilfe und Zuschauen unterscheiden sich darum kaum.

**Leitfrage statt Komfortstufe:** *Wer hat die Ideen, und wer macht die Arbeit?*

| Stufe | Ideen (was kommt wohin?) | Arbeit im Alltag | Bauen und Umstellen | Wozu |
|---|---|---|---|---|
| **Zuschauen** | die Figur | die Figur | die Figur, ein Vorhaben nach dem anderen | Der Garten entwickelt sich von selbst, man schaut zu |
| **Mithilfe** | du, und sie schlägt vor | die Figur pflegt; säen und ernten bei dir | sie fragt, du sagst Ja, Später oder Nein; danach baut sie | Gemeinsam gärtnern |
| **Gärtnern** | du | du | du | Selbst Hand anlegen |
| **Planen** | du, mit Zahlen und Zeitleiste | läuft nach Plan | du, direkt und genau | Entwerfen und verstehen |

**Vorhaben** (Zuschauen und Mithilfe benutzen denselben Baustein):
- **Aus einem Grund:** Wasser oft knapp → Speicher ausbauen; viele Schnecken → Teich oder Laufenten; wenig Bestäubung → Bienen oder Nisthilfe; Beete immer voll → neues Beet; Kompost voll → zweiter Haufen; Bank steht im Dauerschatten → umstellen. Der Grund steht dabei, in einem Satz.
- **Sichtbar:** erst Pflöcke und Schnur am Platz, dann die Bauschritte, die es schon gibt (mit Wetter und Dauer), dann ein Eintrag im Tagebuch mit Bild.
- **Gemächlich:** höchstens ein Vorhaben zugleich, danach etwa drei Wochen Ruhe, passend zur Jahreszeit (Beete versetzen nur im Winter und nur leer).
- **Vorsichtig:** **volle Autonomie beim Zuschauen (Entscheidung 23.12.):** Sie darf alles umstellen, auch was du selbst hingestellt oder gebaut hast, und fragt nicht vorher. Gefällt oder abgerissen wird nicht. Jedes Vorhaben lässt sich anhalten und zurücknehmen.
- **Platz:** dieselbe Prüfung wie bei dir (`84c-platz.js`), dazu eine Bewertung: Sonne, Wege, Abstand, Blick vom Haus.
- **Übergabe:** Wer von Zuschauen zu Gärtnern wechselt, bekommt einen kurzen Bericht, was sich geändert hat.

**Schritte:** ✅ **M1** (`v0.44`; der Tagebucheintrag ist noch ohne Bild, einen zweiten Kompost kann man im Spiel nicht aufstellen, darum rückt sie den vorhandenen näher) Vorhaben mit Gründen, Platzbewertung, Anhalten und Zurücknehmen, in Zuschauen für Möbel, Beete, Wasser und Kompost (als Rechnung prüfbar) → ✅ **M2** (`v0.45`) Mithilfe mit Vorschlägen: Ja baut, Später fragt frühestens nach zwei Wochen wieder, Nein gilt für dieses Jahr → ✅ **M3** (`v0.45`) Wasserschale, Nistkasten, Teich, Hecke, Tiere und neues Land als Vorhaben, Bericht beim Wechsel, Texte der Stufen. Teich und Tiere höchstens einmal im Jahr; Schafe, Ziegen und Seidenraupen schlägt sie nicht vor. Neues Land lässt sich nicht zurücknehmen.

### D2 Interface-Review (Phase 8 aus `09`, Etappe 2b, vor dem Redesign)
Bestandsaufnahme aller Wege zu jedem Handgriff, Doppelungen finden, eine Regel für das Antippen, eine Stelle pro Handgriff, gleiche Wörter. Mit der neuen Modi-Struktur aus D1 als Rahmen.

### D3 Weltkarte und „Meine Gärten“ (R8, Etappe 4)
- **Weltkarte** im Stil des Spiels (nach C3) zur Regionenauswahl: jede Region als kleine Szene oder Vignette, dazu Jahr und Stand des Gartens.
- **Alle geplanten Regionen sind von Anfang an markiert** und tragen ihren Namen in der Landessprache, etwa Süddeutschland, Liguria, 東北 (Tōhoku), Ísland, കേരളം (Kerala), بلاد الشام (Levante), Kenya, Xochimilco, Aotearoa. Noch nicht gebaute oder nicht freigeschaltete Regionen sind sichtbar, aber nicht anklickbar (etwa ausgegraut oder im Nebel). So sieht man, wohin die Reise geht.
- Technisch: Die Karte liest eine Liste aller geplanten Regionen mit Name, Lage und Status (`geplant`, `gebaut`). Anklickbar ist eine Region, wenn ihr Paket gebaut ist und sie im Profil freigeschaltet ist. Kommt eine Region dazu, ändert sich nur ihr Status.
- **R8** wie geplant: Kleidung als Katalog mit Herkunft, Ziele nach Art (Können, Garten, Region), Naturbuch, Rezepte je Region.
- **Ein gemeinsamer Mechanismus zum Freischalten im Profil** für Kleidung, Deko (A3), Regionen (falls gewünscht) und die Schritte des Tutorials. Er wird schon in Etappe 2 für das Tutorial gebaut; Kleidung und Deko nutzen ihn dann in Etappe 4.

### D4 Tutorial (Etappe 2)
Schrittweise Einführung, die Funktionen nach und nach erklärt **und freischaltet**:
- Baut auf D1 (Stufen) und dem Freischalten im Profil auf. Jede Funktion bekommt eine Kennung, das Tutorial schaltet Kennungen frei.
- Ablauf etwa: erstes Beet säen → gießen → Wetter lesen → ernten → Kompost → Bäume → Planung.
- Wer schon spielt, kann es überspringen. Alte Spielstände gelten als „alles frei“.
- Das Tutorial spielt in Süddeutschland. Jede neue Region bekommt später einen kurzen Einstieg, der das Besondere zeigt: Wasserknappheit, Regenzeit und Schnee, Gewächshaus.

---

## Entscheidungen vom 17. Dezember

| | Frage | Entscheidung |
|---|---|---|
| **E1** | Japan | **Tōhoku**, stark von *Little Forest* inspiriert. Klima neu holen (B1). |
| **E2** | Ligurien | ~~**Trockenmauer am Rand und Steinterrassen**, als Darstellung ohne neue Spielmechanik (B2).~~ **Abgelöst durch E21 (22.12.).** |
| **E3** | Stil wählbar? | Zunächst **nur intern** zum Vergleichen. Der Kern wird so gebaut, dass später ein Umschaltknopf möglich ist. Ausblick: eigener Stil je Region (C2). |
| **E4** | Norddeutschland | **Entfällt** als Probe-Region. |
| **E5** | Tiere und Namen | **Regionalisiert**: Haustiere, Besuchstiere und ihre Namen kommen aus dem Paket (A2, B). |
| **E6** | Reihenfolge | **Fixes → Tutorial → Stil → Weltkarte → Regionen einzeln**: Ligurien, Japan, dann die weiteren. |
| **E7** | Sprache | **Sprechblasen in der Landessprache**, ohne Übersetzung; Menüs bleiben Deutsch. |

| **E8** | Weltkarte | **Alle geplanten Regionen stehen von Anfang an auf der Karte**, in der Landessprache benannt. Anklickbar wird eine Region erst, wenn sie gebaut ist und freigeschaltet wurde (D3). |
| **E9** | Prüfung der Sprachen | **Claude prüft** die italienischen und japanischen Sprechblasen selbst (B). |
| **E10** | Zeitebenen | Süddeutschland 2020, Japan Tōhoku 1980er, Island 2030, New York Community Garden 1970er, Levante Klostergarten Mittelalter. Ligurien 1990er. Levante-Variante Bustān/Innenhof ist im Klostergarten aufgegangen. Tübingen aus der Timeline, Norddeutschland entfällt. |
| **E11** | Klima in alten Zeiten | **Entschieden**: heutiges Klima für alle Regionen. Die Zeit wirkt über Technik und Ausstattung, nicht über das Wetter. |
| **E12** | Interface-Review | **Vor das Redesign gezogen** (Etappe 2b). Klare Fehler werden direkt behoben, Umbauten der Struktur werden vorher vorgelegt. |
| **E13** | Ergebnisse des Interface-Reviews | **Alle Empfehlungen B1–B7 angenommen** (`docs/12-interface-review.md`): eine Zeitbedienung, Figurenpause mit regionalem Namen (Süd: Vesper), Stufen unterscheiden sich in Tiefe statt in Handgriffen, ein Einstieg, eine Dialogform, höchstens drei Wege je Handgriff, auf dem Handy mehr Garten. |
| **E14** | Bildsprache (20.12.) | **Hybrid aus 3D-Siebdruck-Welt (Variante 13, eine kühle Überdruck-Schattenfarbe) + nativem 2D-Vektor-Neubau**: Bäume & Hecken kehren als klares Low-Poly-3D zurück; Figuren-Puppe (Schwerpunkt **P1** auf dem Niveau von `garderobe-extern.jpg` & `gaertnerin-extern-gesichter.jpg`, inkl. Bärten, Frisuren & voller Garderobe), Pflanzen (**P2**), Tiere & Vogelscheuche (**P3**) werden einheitlich, nativ und kantenlos gebaut. |
| **E15** | `klassisch` (20.12.) | **`klassisch` wird archiviert** (`archive/klassisch`), kein 0-Pixel-Vergleichsballast mehr für neue Arbeiten. |
| **E16** | Palette & Schnittkante (20.12.) | **Rollenpalette bleibt flexibel** (keine hartcodierte Größe oder Farbe); Zielrahmen **ca. 8–12 Druckfarben + 1 kühle Überdruck-Schattenfarbe** (leicht anpassbar über `00l-paletten-labor.js`). **`Papierkante` komplett aus** — reine Trennung über Flächenkontrast und Schatten. |
| **E17** | Reihenfolge UI (20.12.) | **Erst die 3D/2D-Gartenwelt fertigstellen**; die Oberfläche (**U1–U4**) folgt danach und erbt die feststehende Palette. |
| **E18** | Regionale Erweiterbarkeit (20.12.) | **Nichts hartcodieren:** Dinge/Werkzeuge, Architektur (Hütten, Dächer, Mauern, Zäune, Beete, Möbel), Paletten (Größe und Farben), Figuren-Anpassung (Frisuren, Bärte, Hüte, Kleidung, Muster, Schuhe, Extras), Tiere/Besucher, Pflanzen und Kulissen bleiben **offene, datengetriebene Kataloge je Region**. Süddeutschland ist nur das erste Paket. |
| **E19** | Biologische Pflanzenentwicklung (20.12.) | **Pflanzen wachsen nach vereinfachter, aber wissenschaftlich/biologisch stimmiger Logik:** Keimung → Keimblätter (monokotyl/dikotyl passend zur Familie) → junge Laubblätter/Rosette → vegetatives Wachstum → Blüte/Bestäubung → Fruchtansatz/Reife → ggf. Seneszenz/Samenreife oder Winterruhe — gekoppelt an Wärmesumme (`devDay`) und Stresszustände, statt nur ein fertiges Bild klein zu skalieren. |
| **E20** | Reihenfolge (22.12.) | **Erst das Fundament (Etappe F), dann neue Regionen.** Island, New York und Levante ruhen, bis F abgeschlossen ist. |
| **E21** | Ligurien-Gelände (22.12.) | **Terrassen werden echte Spielmechanik:** zwei Ebenen mit Höhenversatz, die obere ist ein bepflanzbares Bodenbeet, verbunden durch eine Treppe. Löst E2 ab. |
| **E22** | Maßstab (22.12.) | **Das Modell wird umgestellt**, nicht nur die Darstellung (Figur ~1,70 m, reale Maße, feineres Raster). Spielstände werden migriert; `tests/vergleich-sued.json` wird bewusst neu erzeugt und begründet. `LOCS` bleibt unverändert. |
| **E23** | Abstrakter Modus (22.12.) | **Wird eingebaut** als Teil des neuen Palettensystems (F3), wählbar neben dem darstellenden Modus. |
| **E24** | Roadmap-Pflege (22.12.) | Stand auf `v0.28` korrigiert (Etappen 5 und 6 erledigt); die Sammlung vom 22.12. ist als Etappe F eingeplant. |
| **E25** | Runde 2 (22.12.) | In Etappe F eingearbeitet, keine eigene Etappe: Fehler als **F0b** vor F1, der Rest bei den Wellen, die dieselben Stellen ohnehin umbauen. |

---

## Arbeitsweise (bleibt)
- Arbeit auf dem Branch `claude/vigilant-curie-2dicyl`, der Hauptstand bleibt spielbar.
- Simulation: **Vergleichsstand Süddeutschland** muss gleich bleiben (`tests/vergleich-sued.json`).
- Grafik: `klassisch` wird per Tag `archive/klassisch` archiviert (**E15**); geprüft wird über Vorher-Nachher-Screenshots der aktiven Hybrid-Welt (Sonne, Abend, Nacht, Regen, Winter; Desktop & Handy) und die Testreihe.
- Gut beschriebene Pakete gehen an Sonnet. Opus schreibt die Aufträge, prüft (Build, Vergleich, volle Testreihe, Screenshots) und pusht.
- Zwei Testläufe gleichzeitig nur mit eigenem Port (`PW_PORT`) und eigener Arbeitskopie. Rechentests laufen ohne Browser (`tests/README.md`).
