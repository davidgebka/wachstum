# 13 – App-Review & Verbesserungsplan (Stand v0.19, 20.12.2026)

Geprüft direkt auf dem Abschlussstand von **Etappe 3b (Version 0.19)** mit:
- Live-Playwright-Audit auf **Desktop (`1280×800`)** und **Handy (`412×839`)** in den Modi *Planen*, *Gärtnern* und *Zuschauen* (inkl. Dark Mode, Regen, Winter)
- Simulations-Vergleichsstand (`window.__api.vergleich()` == `tests/vergleich-sued.json`: **exakt gleich**, `0` Konsolenfehler)
- Statischer Code-, CSS-, Bundle-, Barrierefreiheits- und **E18/E19**-Prüfung über `prototype/src/` und `tests/`

> **Aufbau:** Jedes Element nennt **Ort (Datei:Zeile)**, **Befund**, **Ursache**, **konkrete Maßnahme**, **Aufwand (`S`/`M`/`L`)** und **Abnahmekriterium**. Prioritäten: **P0** (echte Bugs / irreführende Anzeige), **P1** (UI-Kollisionen & Handy-Bedienung), **P2** (Stil-Konsistenz, E18 & E19), **P3** (Performance, Bundlegröße, Testabdeckung & Architektur).

---

## Kurzfazit & Kennzahlen

| Bereich | Messwert (v0.19) | Bewertung |
|---|---|---|
| Simulation & Laufzeit | `SIMULATION MATCH: True`, `ERRORS: 0` | Sehr gut |
| Horizontaler Überlauf (`hOverflow`) | `0 px` auf Desktop & Handy (beide Modi) | Sehr gut |
| Abgeschnittene Knöpfe / fehlende `aria-label` | `0` (`clipped: []`, `noAria: []`) | Sehr gut |
| F1/F7 Follow & Watch | `czWatch` entfernt, Follow unabhängig von Watch, `#czSndPop` `gap: 8 px` | Sehr gut |
| Desktop- & Handy-Kollisionen | **1 Kollision** (`.bedLbl` × `#cubeBox` in *Planen*: `50×30 px` Desktop, `57×7 px` Handy) | Offen (**P1**) |
| Handy-Tippflächen `< 44 px` | **1 Element** (`.czWhy` `?`-Knopf: `32×32 px`) | Offen (**P1**) |
| Bundlegröße (`index.html` / `artifact.html`) | **2,0 MB** (davon **~392 KB toter Legacy-Code** der alten vtracer-Puppe) | Großes Einsparpotenzial (**P3**) |
| E18-Lücken (hartcodierte Region/Farben) | Mehrere Stellen in UI, Vogelscheuche, Kompasswürfel, Rezepten, Zielen | Offen (**P2**) |
| Veraltetes `klassisch`-Menü & `Papierschnitt`-Schalter | Noch für Spielende sichtbar, obwohl **E15/E16** gelten | Offen (**P0/P2**) |

---

## P0 – Echte Bugs & irreführende Zustände

### P0-1 · Winter meldet „−4 °C, Regen“ statt „Schnee“
- **Ort:** [83-cozy.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/83-cozy.js#L92) und [80-panel.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/80-panel.js#L48)
- **Befund:** In der Winteraufnahme (Tag 15, `−4 °C`) steht im Cozy-Kopf **`Winter · -4 °C, Regen`** und in *Planen* **`Regen X mm`**, obwohl [63-wetter.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/63-wetter.js#L9) ab `tmax < 2 °C` korrekt Schnee rendert. Außerdem wird das Minuszeichen in `83-cozy.js:92` als Bindestrich (`-4`) statt typografischem Minus (`−4`) formatiert (in `80-panel.js:48` nur bei `tmin`).
- **Maßnahme:** Gemeinsame Hilfsfunktion `wxText(r, tmax)` (oder `wxKind(r, tmax)`) anlegen: `tmax < 2 ? 'Schnee' : 'Regen'` (und echtes `−` via `.replace('-', '−')`), in *Planen*, *Gärtnern* und der 7-Tage-Vorhersage ([80-panel.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/80-panel.js#L130)) verwenden.
- **Aufwand:** S (< 20 min) · **Abnahme:** Bei `tmax < 2 °C` und `rain >= 0.5` zeigen alle Ansichten `Schnee` und typografisches `−`.

### P0-2 · Menü „Darstellung“ zeigt archivierten Stil `klassisch` und widerspricht E16 (`Papierkante`)
- **Ort:** [85l-darstellung.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/85l-darstellung.js#L18-L23)
- **Befund:**
  1. Spieler sehen weiterhin den Umschalter **`Papier | Klassisch`**, obwohl `klassisch` seit **E15** per Tag `archive/klassisch` archiviert ist.
  2. Der Regler/Schalter **`Papierschnitt an/aus`** reaktiviert weiße Schnittkanten, die im Siebdruck-Look (**E16**) bewusst aus sind und Tiere/Pflanzen optisch brechen.
  3. **`darstPaletten()`** quetscht alle Paletten aus `STYLE.labor` in eine einzige horizontale `.cseg`-Zeile — auf `412 px` Handybreite unleserlich/abgeschnitten, sobald > 3 Paletten existieren.
- **Maßnahme:**
  1. `dsStil` aus dem Spielermenü entfernen (oder nur noch über `?stil=klassisch` für Debug/Vergleich zulassen, bis der Code ganz entfernt wird).
  2. `Papierschnitt`-Schalter im Normalmenü entfernen bzw. durch einen klaren Regler „Schattenstärke / Papierkorn“ ersetzen.
  3. Palettenwahl als wrapping Grid (`display:grid; grid-template-columns:repeat(auto-fill,minmax(120px,1fr))`) **mit Farbvorschau-Punkten** (3–4 Hauptfarben der jeweiligen Palette) umbauen.
- **Aufwand:** M · **Abnahme:** Auf `412 px` und `1280 px` sind alle Paletten ohne Umbruch-Fehler lesbar, kein `Klassisch`-Umschalter im normalen Menü, kein Versehentlich-Einschalten von weißen Rändern.

### P0-3 · Ungeschütztes `JSON.parse` in `switchRegion`
- **Ort:** [50-zustand.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/50-zustand.js#L133)
- **Befund:** `const p = JSON.parse(store.getItem(PKEY) || '{}');` ist ohne `try/catch` (im Gegensatz zu Zeile 56 und [12-profil.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/12-profil.js#L8)). Ein beschädigter oder manipulierter Profileintrag wirft beim Regionswechsel eine unbehandelte Ausnahme.
- **Maßnahme:** In `try/catch` kapseln und bei Fehler auf `{ v: 1 }` zurückfallen (wie in `12-profil.js`).
- **Aufwand:** S (< 5 min) · **Abnahme:** Korruptes `wachstum-profil` blockiert `switchRegion()` nicht.

### P0-4 · Regionspakete deklarieren noch `style: 'klassisch'`
- **Ort:** [15-region-sued.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-sued.js#L56), [15-region-lig.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-lig.js#L20), [15-region-jp.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-jp.js#L19)
- **Befund:** Alle drei Pakete haben noch `style: 'klassisch'`. Nur weil `00-stil.js:84` als Rückfall `'papier'` liefert, startet die App nicht in `klassisch` — bei einer Änderung an `STYLE.wahl` oder direktem Aufruf ohne `localStorage` droht Verwirrung.
- **Maßnahme:** In allen Regionen auf `style: 'papier'` umstellen (und langfristig regionale Palettennamen direkt im Paket referenzieren).
- **Aufwand:** S (< 5 min) · **Abnahme:** Kein Regionspaket verweist noch auf `'klassisch'`.

### P0-5 · Abendmodus-Einstieg schwer auffindbar & nicht im Schnellzugriff
- **Ort:** [85h-strom.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/85h-strom.js) / [83-cozy.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/83-cozy.js)
- **Befund:** Der schöne neue Abend-/Nachtmodus (Mond, Sterne, Glühwürmchen, warmes Schuppenfenster) ist tief im Schuppen-Strommenü versteckt; in der regulären Gärtnern-Oberfläche gibt es keinen offensichtlichen Tag/Abend-Schalter (selbst automatisches Prüfen über sichtbare Knöpfe findet ihn nicht ohne Umweg über den Schuppen).
- **Maßnahme:** Dezenten **Sonne/Mond-Knopf** neben `Folgen` / `Klang` in `#czNav2` erwägen (sobald Strom/Abendlicht freigeschaltet bzw. als reine Licht-Vorschau immer verfügbar) und sicherstellen, dass `eveOn` sauber beendet wird, wenn man in *Planen* wechselt.
- **Aufwand:** S–M · **Abnahme:** Abendansicht mit einem Tipp erreichbar; Wechsel in *Planen* setzt das Licht sauber zurück.

---

## P1 – UI-Kollisionen, Layout & Handy-Bedienung

### P1-1 · `.bedLbl` kollidiert mit `#cubeBox` in *Planen* (Desktop & Handy)
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L35-L45), Label-Platzierung in `60-szene.js` / `70-kamera.js`
- **Messwert (Live-Audit):**
  - Desktop `1280×800`: `.bedLbl` (`Beet I Gemüsebeet West`) überlappt `#cubeBox` um **`50×30 px`**.
  - Handy `412×839`: `.bedLbl` (`Beet I`) überlappt `#cubeBox` (`45° · 30°`) um **`57×7 px`**.
- **Maßnahme:**
  1. In der Label-Projektion einen einfachen **Safe-Margin** um `#cubeBox`, `.top`, `#czNav`/`#czNav2` und `#strip` respektieren (Labels ausblenden, sanft eindimmen oder leicht nach unten/links klemmen, wenn ihre Bounding-Box eine HUD-Zone schneidet).
  2. In der Standard-Startkamera in *Planen* das `fitGarden()`-Padding rechts/oben leicht erhöhen (`+16 px`), sodass Beet I im Default gar nicht erst in den Würfel ragt.
- **Aufwand:** M · **Abnahme:** `audit_dom()` meldet `overlaps: []` auf Desktop und Handy in *Planen* und *Gärtnern*.

### P1-2 · `.czWhy` (`?`-Knopf) unterschreitet 44 px Tippziel auf dem Handy
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L132) und Mobile-Block [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L481-L490)
- **Messwert (Live-Audit):** Auf `412×839` im Modus *Gärtnern* hat `.czWhy` nur **`32×32 px`** (einziges verbleibendes Element unter `44 px` im Hauptbild!).
- **Maßnahme:** In `@media (max-width:820px)` `.czWhy{width:44px;height:44px;border-radius:22px}` ergänzen (oder unsichtbare Hit-Fläche wie bei `.tick::before`).
- **Aufwand:** S (< 5 min) · **Abnahme:** `smallBtnsCount: 0` auf Desktop und Handy in beiden Modi.

### P1-3 · Enge Wortumbrüche in `.czCard` (besonders bei langen deutschen Baumpflege-Texten)
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L174-L185)
- **Befund:** Icon + Text + `.czWhy` + `.czGo` stehen alle nebeneinander in einer Flex-Zeile. Lange Aufgaben (z. B. *„Apfelbaum: Wasserschossen entfernen“* oder *„faule Früchte abnehmen“*) brechen auf `1280 px` Desktop und noch stärker auf schmalen Handys in 5–7 sehr schmale Zeilen um.
- **Maßnahme:** `.czCard` auf ein klares 2-Zeilen-Grid umstellen:
  - Zeile 1: Icon + Text über volle verfügbare Breite (`hyphens: auto; overflow-wrap: break-word;`)
  - Zeile 2 (bei schmalem Platz / ab `< 400 px` Panelbreite): `?` und Hauptaktion rechtsbündig nebeneinander.
- **Aufwand:** S–M · **Abnahme:** Keine 1-Wort-Stummelzeilen mehr in *Gärtnern* auf `1280 px` und `412 px`.

### P1-4 · Mobile-`chips`-Leiste im Modus *Planen* startet direkt vor `#cubeBox`
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L477-L482)
- **Befund:** Auf `412×839` wird der 3. Chip (`Stickstoff`) direkt neben der `3×2`-Knopfgruppe des Würfels abgeschnitten (`Stic...`). Es gibt zwar eine Fade-Maske, aber eine kurze waagerechte Chip-Zeile unterhalb des Würfels (oder ein kompakter „Ebenen“-Schalter auf dem Handy) wäre deutlich ruhiger und würde den oberen Gartenbereich weniger zustellen.
- **Maßnahme:** Option A (klein): `margin-right` / klare Trennlinie + sichtbares Scroll-Indikator-Icon. Option B (besser): Auf `≤ 600 px` die 7 Ebenen-Chips in eine volle horizontale Zeile *unterhalb* von `.top` + `#cubeBox` legen.
- **Aufwand:** S–M · **Abnahme:** Auf `412 px` kollidiert kein Chip optisch mit den Würfelknöpfen, und alle Ebenen sind bequem erreichbar.

### P1-5 · `#czTools` / `#czKorb` / `#czVogel` auf schmalem Handy mit `#pausePill` ausrichten
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L453-L457)
- **Befund:** In der Handy-Aufnahme (`etappe3b_v019_mobile.jpg`, *Gärtnern*) sitzen unten: zwei runde Werkzeuge, `#pausePill` (`Weiter ▶`), `#czKorb` und darüber `#czVogel`. Es überlappt zwar knapp nicht, aber zwischen den Elementen bleibt wenig Luft — bei längeren Kilogrammzahlen (`12,5 kg`) droht auf `360 px` Geräten (kleine Android-Handys) eine Überlappung.
- **Maßnahme:** Testmatrix um `360×740` erweitern; `#pausePill` bei `<= 380 px` nach oben an den Rand der Leiste oder kompakter setzen (`▶` + Icon).
- **Aufwand:** S · **Abnahme:** Keine Überlappung bei `360×740` und `12,5 kg` im Korb.

---

## P2 – Visuelle Konsistenz, E18 (Regionalität) & E19 (Biologie)

### P2-1 · Reste alter SaaS-Optik in Dialogen & Sprechblasen vereinheitlichen
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html)
  - `dialog#away` (Zeile 65): noch `border:0; border-radius:20px; box-shadow:0 20px 60px rgba(0,0,0,.25)` — weicht sichtbar von `dialog#dlg` ab!
  - `#bubble` (Zeile 277) & `.critTip` (Zeile 279): noch `border:1.5px solid var(--line); box-shadow:0 4px 14px rgba(0,0,0,.12)`.
  - `.wuff` (Zeile 285): noch `background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.15)`.
  - `.cseg button[aria-pressed=true]` (Zeile 259) & `.seg button[aria-pressed=true]` (Zeile 380): noch weiche Schatten statt `var(--ink)` / `var(--bg)` wie in `.modeSeg` und `.tempo`.
  - `.pk` (Samentüten, Zeile 229): noch weicher Schatten und festes `light-dark(#f7efdc,#332e25)`.
  - Insgesamt noch **36 hartcodierte Farben/`light-dark()`-Werte** und **23 ältere `box-shadow`-Regeln** in `shell.html`.
- **Maßnahme:** Einmalig auf `--frame`, `--panel`, `--ink`, `--bg` und harte Offset-Schatten (`2px 2px 0 var(--sh)`) umziehen.
- **Aufwand:** S–M · **Abnahme:** `dialog#away`, Sprechblasen, Tier-Tipps und Segmente sehen identisch zu `dialog#dlg` und `.modeSeg` aus.

### P2-2 · E18: Hartcodierte Farben & Süddeutschland-Annahmen bereinigen
- **Orte:**
  1. [70-kamera.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/70-kamera.js#L168-L172): `#c84429`, `#1c1716`, `#f7f2e7` direkt im Stempel-Würfel statt `SZKC`-Rollen aus der Palette.
  2. [85c-vogelscheuche.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/85c-vogelscheuche.js#L18-L48): feste Farben für Pfahl, Stroh, Schal, Jute, Wangen, Konturen (`#7a4a2a`, `#e8ad2e`, `#d93829`, `#e5cf9f`, …) statt `@Rolle` / `REG.props`.
  3. [88-sammeln.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/88-sammeln.js#L27-L34): Ziele wie `tomate` (*„Rot und reif“*), `korbT` (*„Tomatenkorb“*), `geiz` (*„Tomaten ausgegeizt“*) sind fest einprogrammiert — in Regionen ohne Tomaten (z. B. Island/Japan/Kenia) müssen Ziele aus `REG` kommen.
  4. [85-spass.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/85-spass.js#L185): Rezepte (z. B. `tomsal` *„Tomatensalat mit Basilikum“*) und `MOMBLOOM` (Zeile 63) stehen global im Core statt im Regionspaket (mit Core-Rückfall).
  5. [15-region-lig.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-lig.js) (37 Zeilen) & [15-region-jp.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-jp.js) (37 Zeilen) gegenüber [15-region-sued.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/15-region-sued.js) (149 Zeilen): fehlende regionale Felder sauber als Schema dokumentieren und prüfen (z. B. durch einen kleinen Schema-Test in `tests/regionen.spec.js`).
- **Maßnahme:** Farben in `70-kamera.js` & `85c-vogelscheuche.js` sofort auf Palettenrollen ziehen; Ziele/Rezepte/Blütenmeldungen vor Etappe 5 (Ligurien) als offene `REG`-Listen auslagern.
- **Aufwand:** M–L · **Abnahme:** Keine festen Regionen-Kulturen oder -Hexfarben in Renderern außerhalb der Fallback-Paletten.

### P2-3 · Rasen-Trockenheitsverlauf in `siebdruck` prüfen
- **Ort:** [00l-paletten-labor.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/00l-paletten-labor.js) (`siebdruck`) und [63-wetter.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/63-wetter.js#L12-L18)
- **Befund:** In unseren Live-Captures (Tag 142 → 162 → 188) kippt der Rasen bei Trockenheit von Grün über **Ockergelb** auf **Lachs/Terrakotta** (`T188`). Der Kontrast zu den tiefschwarzen Kohlebeeten und roten Tomaten ist stark, aber optisch könnte „Lachsrasen“ als ungewohntes Trockensignal missverstanden werden (sieht fast aus wie roter Lehmboden statt trockenes Gras).
- **Maßnahme:** Entscheidung mit David: Entweder bewusst als grafischen Siebdruck-Wechsel (Sommerhitze-Plakatton) behalten **oder** `rasenDuerr` leicht in Richtung **warmes Strohgelb/Ocker** verschieben — und in `lawn_edge_tufts.jpg` gegen den Terrakotta-Schuppen vergleichen.
- **Aufwand:** S (1 Wert in `00l-paletten-labor.js`) · **Abnahme:** Visueller Abgleich Tag 142 / 162 / 188 / 222.

### P2-4 · E19: Biologische Stadien auf verbleibende Kulturen und Stress/Alterung vertiefen
- **Ort:** [55-pflanzenbild.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/55-pflanzenbild.js#L16-L48) und [20-kulturen.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/20-kulturen.js)
- **Befund:** Keim-/Jugendstadien (`keimD`, `jungD`, `keimM`, `jungM`, `jungK`), Jungpflanzen vs. Direktsaat und Stauden-Ausnahme (`PERBL`) funktionieren sauber. Lücken für spätere Ausbaustufen:
  - `bio` ist noch als Fallback-Map `PFL_BIO` in `55-pflanzenbild.js` statt direkt bei jeder Kultur in `20-kulturen.js` (bzw. im `REG`-Paket).
  - **Samenreife / Schossen / Seneszenz** (z. B. Salat schießt bei Hitze/Langtag, Radieschen platzen/schießen, Ringelblume bekommt Samenstände, Lauch blüht im 2. Jahr) sind noch nicht als visuelle Stufen vorhanden.
  - **Fruchtansatz bei Beeren/Kürbis/Zucchini** könnte in `P2` eine klare grüne → reife Stufe bei allen Fruchtgemüsen zeigen (analog zu Tomate/Paprika).
  - **Bestäubungshinweis visuell:** Hummeln/Bienen bereits vorhanden; ein kurzes Aufblitzen/Vergrößern von Blütenständen in der Vollblüte verstärkt die Rückkopplung ohne Text.
- **Aufwand:** M–L (iterativ) · **Abnahme:** Jede Kultur hat `bio`-Metadaten im Datenpaket; Schossen/Seneszenz bei mindestens Salat, Radieschen und Bohne sichtbar.

### P2-5 · Kleintiere (`KT`) & Zoom-Grenze prüfen
- **Ort:** [66b-tiere-papier.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/66b-tiere-papier.js#L14) und [70-kamera.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/70-kamera.js)
- **Befund:** In der Übersicht (`zoom` durch Kameragrenze begrenzt) sind Marienkäfer (`0,05 m`), Bienen (`0,065 m`), Schnecken (`0,10 m`) und Würmer (`0,11 m`) realmaßstäblich nur 5–9 px groß — in `api.tierInfo()` laufen deshalb alle aktiven Arten meist in **Detailstufe 1**, nicht Stufe 2 (`voll`).
- **Maßnahme:** Entweder eine leichte Mindest-Sichtgröße im `Gärtnern`-Modus (`1,3–1,5×` für Schmetterlinge/Bienen/Marienkäfer) oder einen Nah-Zoom auf Beet-/Pflanzenebene anbieten, damit die schönen Gelenkfiguren aus `66b-tiere-papier.js` häufiger in Stufe 2 zur Geltung kommen.
- **Aufwand:** S · **Abnahme:** Auf Beetzomm erreichen Bienen/Marienkäfer/Schnecken Detailstufe 2 (`> 16 px`).

### P2-6 · Webfont-Abhängigkeit (`Manrope`) für Offline-Betrieb
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L9-L10), [60-szene.js](file:///home/antigravity/davidgebka/wachstum/prototype/src/js/60-szene.js#L36)
- **Befund:** `Manrope` wird extern von Google Fonts geladen. Offline (PWA) oder hinter restriktiven Netzen fällt das UI auf `system-ui` zurück, was leichte Metrik-Sprünge in Canvas-Texturen (`cube`, `letter`, Beetwerte) verursacht. Außerdem widerspricht das generische `Manrope` langfristig einer markanten Plakat-/Druck-Typografie (U2).
- **Maßnahme:** Schrift lokal als WOFF2 mitbündeln (oder im Rahmen der finalen Plakat-Typografie eine selbstgehostete Display- + UI-Schrift wählen) und im Service Worker sauber cachen.
- **Aufwand:** M · **Abnahme:** Keine externen Anfragen an `fonts.googleapis.com` mehr; identische Metrik offline.

---

## P3 – Performance, Bundlegröße, Tests & Wartbarkeit

### P3-1 · ~392 KB toter Legacy-Code im Produktions-Bundle (fast 20 % von `index.html`!)
- **Ort:** `prototype/src/js/00j-puppe-daten.js` (**344 KB**) und `prototype/src/js/64b-puppe.js` (**48 KB**)
- **Befund:** Seit `puppeAn: false, puppeNativ: true` übernimmt `00n-puppe-katalog.js` (**52 KB**) die komplette Figur. Die alte vtracer-Puppe wird weiter in jede `index.html` und `artifact.html` (**2,0 MB!**) eingebaut, obwohl sie im Standard nicht mehr läuft.
- **Maßnahme:** Nach endgültiger Abnahme von P1 (und da `klassisch` unter Tag `archive/klassisch` sicher bewahrt ist) `00j-puppe-daten.js` und `64b-puppe.js` aus dem Build entfernen (oder in `archive/` auslagern).
- **Wirkung:** **~392 KB (~20 %) kleineres Bundle**, schnellerer Start & kleinerer Service-Worker-Cache auf dem Handy.
- **Aufwand:** S–M (inkl. Prüfung aller Bezüge in `64-figur.js`, `99-start.js` und `tests/`) · **Abnahme:** `index.html` ~1,6 MB, `0` Fehler, alle P1-Ansichten/Posen intakt.

### P3-2 · `tests/node_modules` fehlt in der Umgebung; Tests brauchen einmalige Verifikation
- **Ort:** `tests/` (`28` Playwright-Specs, aktuell kein `tests/node_modules`)
- **Befund:** In dieser VM war nur Python Playwright verfügbar; die JS-Playwright-Suite (`npm test` / `npx playwright test`) wurde für `v0.19` nicht komplett ausgeführt (insbesondere die neuen Anpassungen an `etappe2.spec.js`, `runde10.spec.js`, `runde16.spec.js`, `treffer.spec.js`).
- **Maßnahme:** `npm ci` in `tests/` auf einem System mit Node-Playwright-Browsers ausführen (Achtung: nie zwei Läufe parallel wegen Port `4173`) und insbesondere **F9 (`treffer.spec.js`)** prüfen — falls die `KT`-Tierzwillinge in `papier` noch nicht im Farb-ID-Pass erfasst sind, `owner.set(zwilling, 'tier')` ergänzen.
- **Aufwand:** M · **Abnahme:** Komplette Playwright-Suite grün (`treffer.spec.js` ≥ 90 % in *Planen* und *Gärtnern* auf `?stil=papier`).

### P3-3 · Barrierefreiheit: Fokusfalle, `Esc`, `prefers-reduced-motion` & Tastatur-Zugang
- **Ort:** [shell.html](file:///home/antigravity/davidgebka/wachstum/prototype/src/shell.html#L491), `83-cozy.js`, `80-panel.js`
- **Befund:**
  - `prefers-reduced-motion` schaltet CSS-Transitions ab, aber JS-Animationen wie Glühwürmchen-Drift, Regen-/Schnee-Geschwindigkeit oder die `animTo`-Kamerafahrt könnten einheitlicher an `REDUCE` gekoppelt werden.
  - Nicht-native Overlay-Menüs (`#objMenu`, `#seedSheet`, `#czSndPop`) sollten konsistent auf `Escape` schließen und den Fokus sauber auf den auslösenden Knopf zurückgeben.
  - `<section id="secPlant" aria-live="polite">` (`shell.html:554`) liest bei jedem Tagwechsel/Render potentiell große HTML-Blöcke vor — auf gezielte Statusmeldungen (`#toast`, `#bubble`) beschränken!
- **Aufwand:** M · **Abnahme:** Tastatur-Durchlauf und Screenreader-Test ohne Endlos-Ansagen in *Gärtnern*.

### P3-4 · Speicher- & Undo-Robustheit (`localStorage`) + Textur-Entsorgung
- **Orte:** `00-stil.js`, `50-zustand.js`, `86-tagebuch.js`
- **Befund:**
  - `45` Aufrufe von `new THREE.CanvasTexture` stehen `26` Aufrufen von `dispose()` gegenüber — größtenteils einmalig gecacht (ok), aber beim häufigen Wechseln von `chrEdit`-Vorschau, Paletten oder Regionen lohnt sich ein kurzer Leak-Check (`R.info.memory.textures`).
  - `localStorage.setItem` sollte überall ein freundliches Feedback bei `QuotaExceededError` geben, statt still abzubrechen (z. B. `darstSchnittSpeichern`, `save`).
- **Aufwand:** S–M · **Abnahme:** `R.info.memory.textures` bleibt nach 20× Editor-Öffnen / Wechseln stabil.

### P3-5 · Große Monolith-Dateien aufteilen (erst bei Bedarf in Etappe 4/5)
- **Ort:** `83-cozy.js` (60 KB), `64-figur.js` (60 KB), `66-getier.js` (56 KB), `80-panel.js` (52 KB), `00n-puppe-katalog.js` (52 KB), `60-szene.js` (48 KB)
- **Empfehlung:** Kein hektisches Refactoring jetzt! Aber beim Einstieg in **Etappe 4 (Weltkarte & R8)** bietet es sich an, `00n-puppe-katalog.js` sauber in **Daten** (`00n1-puppe-teile.js`, regional erweiterbar) und **Renderer** (`00n2-puppe-zeichnen.js`) zu trennen — das macht das Hinzufügen neuer regionaler Kleidungsstücke noch einfacher.
- **Aufwand:** M · **Abnahme:** Neue Kleidungsstücke werden rein über ein Datenmodul ergänzt.

### P3-6 · Zusätzliche Qualitäts-Checks im Repo-Prozess
- Ein kleines `tests/e18-audit.py` / `tests/ui-audit.py` (analog zu dem Audit-Script aus Etappe 3b) automatisiert:
  - `0` Konsolenfehler & `SIMULATION MATCH: True`
  - `overlaps: []`, `smallBtnsCount: 0`, `hOverflow: 0`, `clipped: []` auf **`1280×800`**, **`412×839`** und **`360×740`**
  - Warnung bei neuen `style="…"`-Inline-Attributen oder hexadezimalen Farben in Renderern außerhalb von `00l-paletten-labor.js` / `15-region-*.js`.
- **Aufwand:** S–M · **Abnahme:** Ein einziger Befehl liefert vor jedem Release einen vollständigen Gesundheitsbericht.

---

## Empfohlene Reihenfolge (Quick Wins → Etappe 4)

| Welle | Inhalt | Aufwand | Nutzen |
|---|---|---|---|
| **Welle 1 — Quick Fixes (v0.19.1)** | **Umgesetzt (21.12.):** **P0-1** (`Schnee`/`−`), **P0-3** (`try/catch` in `switchRegion`), **P0-4** (`style: 'papier'`), **P1-2** (`.czWhy` 44 px), **P1-3** (`.czCard` 2-Zeilen-Layout), **P2-1** (`dialog#away`, `#bubble`, `.critTip`, `.wuff`, `.pk`, `.cseg`, `.seg`, `.pondKinds`) | erledigt | `mobile_small_btns: []`, 0 Fehler, `SIMULATION MATCH: True` |
| **Welle 2 — Menü, Kollision & Bundle (v0.19.2)** | **Umgesetzt (21.12.):** **P0-2** (Darstellungs-Menü ohne `klassisch`/`Papierschnitt` + 4-Punkt-Paletten-Grid), **P1-1** (`.bedLbl` weicht `#cubeBox`/`#czNav`/`#czNav2` aus), **P1-4** (Mobile-Chips volle Breite unter `#cubeBox`), **P1-5** (`360 px` Layout & Audit), **P2-2** (Farbrollen in `70-kamera.js`/`85c-vogelscheuche.js`), **P3-1** (**~392 KB** tote vtracer-Puppe entfernt), Bonus **F1** (Close-Zoom Auto-Pan an `following()` gekoppelt), **`tests/ui-audit.py`** | erledigt | Bundle **2,0 MB → 1,6 MB**, 0 Fehler, 0 Kollisionen (`1280`/`412`/`360`), `SIMULATION MATCH: True` |
| **Welle 3 — Verifikation & Tiefe (v0.19.3)** | **Umgesetzt (21.12.):** **P0-5** (Abend-Schnellknopf `#czEve` neben `Folgen`/`Klang` + Reset beim Wechsel in *Planen*), **P2-3** (Altrosa `#d98d96` bewusst als Sommer-Signatur aus Sheet 1A behalten; Tag 162 Ocker = aktive Dürre `RasenDuerr` `#f4c030`, Tag 188 Lachs = nach Regen), **P2-5** (`KT`-`GROESSE` ~1,25–1,35× für häufigere Detailstufe 2), **P3-2** (`KT` in `__api.tx` + `treffer.spec.js` Farb-ID-Pass + `darstellung.spec.js` an E15/E16 angepasst), **P3-6** (`ui-audit.py` stabilisiert) | erledigt | 1-Tipp-Abendlicht, 0 Fehler, 0 Kollisionen, `SIMULATION MATCH: True` |
| **Welle 4 — Vorbereitung Regionen (v0.19.4)** | **Umgesetzt (21.12.):** **P2-2** (`REG.goals`, `REG.recipes`, `REG.bloomMsg` offen überschreibbar), **P2-4** (`bio`-Feld direkt in `20-kulturen.js` + Schossen/Seneszenz bei Salat `Sb`, Radieschen `Db`, Bohne `B2s`), **P2-6** (Offline-Fallback `system-ui` bewusst dokumentiert statt ungeprüfter externer Font-Downloads), **P3-3** (`aria-live` von `#secPlant` entfernt, `Esc` schließt `#czSndPop` mit Fokus-Rückkehr), **P3-4** (`QuotaExceededError`-Toast in `save()`), **P3-5** (`00n-puppe-katalog.js` → `00n1-puppe-teile.js` + `00n2-puppe-zeichnen.js`) | erledigt | Sauberer Start für Weltkarte, Ligurien & Japan (`~1,6 MB`, 0 Fehler) |
| **Zwischenschritt — CI & Bundle (v0.19.5)** | **Umgesetzt (21.12.):** `standard`-Palette bleibt gespeichert (`00m`/`85l`), `#toast` weicht `#brushBar`/`#placeBar` aus & hält `vorn`-Meldungen (`Rundgang`) lesbar (`88-sammeln.js`), C7 `min-width: 44px` für `.chipb`/`.cseg`/`.seg` (`shell.html`), 4-Bild-Animation in `sit`/Vesper (`00n2-puppe-zeichnen.js`), Test-Anpassungen (`darstellung.spec.js` `y=0.7`, `cozy.spec.js` `extra: 'guertel'`). **Bundle-Check vor Etappe 5:** JS gesamt `1.513,5 KB` (größter Block `00k-tier-daten.js` `218,4 KB`, `15-region-*.js` nur ~3 KB/Region) → Ein-Datei-Build (`index.html`/`artifact.html`) trägt Ligurien & Japan problemlos ohne Umbau. | erledigt | Alle echten CI-Bugs aus Run `50743626519` behoben |
