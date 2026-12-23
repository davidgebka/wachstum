# Aufräumen: Bestandsliste (Etappe P, Schritt P1)

Stand 23.12.2026, `v0.45`. **Vorschlag zur Freigabe, gelöscht ist noch nichts.** Diese Datei verschwindet, wenn Etappe P fertig ist.

Geprüft sind alle 542 Dateien des Projekts, jede gehört zu genau einer Zeile. Für jede wurde nachgesehen, wer sie benutzt: Spiel, Bau, Tests, Werkzeuge, andere Dokumente.

**Ergebnis:** 238 Dateien (53,9 MB) können weg, dazu 11 Vorbilder (1,4 MB), wenn du zustimmst. Aus den 14 nummerierten Dokumenten werden drei: Roadmap, Roadmap-Archiv und Modell; dazu ein Stil-Regelwerk statt mehrerer Stil-Texte. Gelöschtes bleibt in der Git-Geschichte und lässt sich zurückholen; deshalb wird das Projekt auf GitHub auch nicht kleiner, nur übersichtlicher.


## A – Löschen

Einmal-Material abgeschlossener Schritte. Nichts davon benutzt das Spiel oder die Testreihe.

| Nr. | Was | Dateien | Größe | Wo | Warum |
|---|---|---|---|---|---|
| **A1** | Stil-Versuche Runde 1 und 2 | 32 | 3,3 MB | `docs/stil/c1/*`, `docs/stil/c1-eigen/*` | Entwürfe A–D und M vom 19.12., die nicht genommen wurden. Die Entscheidung steht in der Roadmap (E14–E19). |
| **A2** | Einzelbilder der 26 Stil-Varianten | 103 | 14,4 MB | `docs/stil/c1-varianten/` ohne die fünf Blätter aus B3 | Bilder der Auswahlrunde. Es bleiben die fünf Blätter, auf die Regelwerk und Bild-Prompts verweisen (B3). |
| **A3** | Bildvergleich, beide Bildsätze | 52 | 25,9 MB | `tests/stil/bildvergleich/*` | `ref/` zeigt den alten Stil „klassisch“, dessen Vergleich seit E15 beendet ist. `papier/` ist vom 20.12., also vor Maßstab, Palette und neuer Oberfläche, und stimmt mit dem Spiel nicht mehr überein. Kein automatischer Test benutzt sie. |
| **A4** | Vorher-Nachher-Bilder von C2 und C3 | 15 | 9,6 MB | `docs/stil/c2c-*.jpg`, `docs/stil/c3-*.jpg` | Belege abgeschlossener Schritte. Nur die alten Aufträge verweisen darauf. |
| **A5** | Skripte, die diese Bilder erzeugt haben | 31 | 168 KB | `tests/stil/c1-eigen-bilder.js`, `tests/stil/c1-live.py`, `tests/stil/c1-mockups.js`, `tests/stil/c1-readme.tpl.md`, `tests/stil/c1-papier-bilder.js`, `tests/stil/c1-varianten-bilder.js`, `tests/stil/c1-puppe-bilder.js`, `tests/stil/c1-puppe-hinten-bilder.js`, `tests/stil/c3-*`, `tests/stil/stile.js`, `tests/stil/bildvergleich.js`, `tests/stil/dackel-bilder.js`, `tests/stil/kleidung-bilder.js`, `tests/stil/kleintiere-bilder.js` | Einmal-Skripte für A1 bis A4, ohne Nutzen, wenn die Bilder weg sind. |
| **A6** | Kronen-Entwürfe | 1 | 480 KB | `docs/kronen-entwuerfe.png` | Entwurfsbild für Baumkronen; nur `09-roadmap.md` verweist darauf. |
| **A7** | Farb-Inventar vor dem Umbau | 1 | 45 KB | `docs/stil/c2-inventar.md` | Liste aller Farbstellen vor dem Farbtopf. Seit F3 falsch, die gültige Erklärung ist `palette.md`. |
| **A8** | Liste der festen Tage | 1 | 14 KB | `docs/10b-feste-tage.md` | Abgehakte Arbeitsliste mit alten Zeilennummern. |
| **A9** | Papier-Zuordnung (Skript und Daten) | 2 | 25 KB | `tests/stil/papier-zuordnung.*` | Das Skript bricht ab, seit es den alten Aufbau nicht mehr gibt (geprüft). Der Hinweis „nicht von Hand ändern“ in `00i-papier-gruppen.js` wird dann korrigiert. |

## B – Zusammenführen und kürzen

Erst wird übernommen, was noch gilt, dann entfällt die alte Datei.

| Nr. | Was | Dateien | Größe | Wo | Warum |
|---|---|---|---|---|---|
| **B1** | Konzept- und Modelltexte | 8 | 125 KB | `docs/01-*`, `docs/02-*`, `docs/03-*`, `docs/04-*`, `docs/05-*`, `docs/06-*`, `docs/07-*`, `docs/08-*` | Runden 1 bis 10, teils überholt (zehn Themes, „zwei Modi“). Was gilt, wird **ein** Dokument `docs/modell.md`: wie das Spiel rechnet, mit Quellen und Kalibrierung. Rest entfällt. |
| **B2** | Alte Roadmap, Umbauplan, Reviews, Aufträge | 6 | 252 KB | `docs/09-*`, `docs/10-*`, `docs/12-*`, `docs/13-*`, `docs/auftraege/*` | Erledigt. Vorher übernommen werden: die Tabelle der geprüften Pflanzendaten samt Quellen und offenen Punkten aus `09`, die Tippregeln aus `12`, die Grundregeln aus den Aufträgen. Verweise im Code werden umgestellt. |
| **B3** | Stil-Dokumente | 14 | 2,1 MB | `docs/stil/`: README, regelwerk, papier-puppe-stil, vier prompt-Dateien; `c1-varianten/`: varianten.html, README und fünf Blätter | Ein gültiges Stil-Regelwerk mit den Bild-Prompts. `varianten.html` bleibt, daraus entstehen die Tierdaten (`tier-export.py`, geprüft: läuft und ergibt dieselbe Datei). |
| **B4** | Aktuelle Roadmap | 1 | 89 KB | `docs/11-roadmap.md` | Erledigte Etappen in `docs/archiv/roadmap-bis-v0.45.md`. Es bleiben Stand, nächste Schritte, offene Ideen und Entscheidungen. |
| **B5** | README und Test-Übersicht | 2 | 12 KB | `README.md`, `tests/README.md` | README steht noch auf Version 0.28 und verweist auf acht alte Dokumente. Der Test-Übersicht fehlen die Tests seit Etappe F. |

## C – Deine Entscheidung

Hier hängt es davon ab, was du noch brauchst.

| Nr. | Was | Dateien | Größe | Wo | Warum |
|---|---|---|---|---|---|
| **C1** | Vorbilder: fremde Kunst und Spielbilder | 11 | 1,4 MB | `docs/stil/vorbilder/*` | Werke anderer (PSTR Studio, Mutazione, Farbholzschnitte), zurzeit öffentlich abrufbar. **Vorschlag: löschen**, die Beschreibungen mit Namen in B3 übernehmen. |
| **C2** | Entwürfe der Figuren | 13 | 2,2 MB | `docs/stil/entwuerfe/*` | Gärtnerin, Dackel, Garderobe, dazu der Entwurf für „Planen“. **Vorschlag: behalten** als Vorlage für neue Figuren; nur `planen-f7.html` löschen (gebaut). |
| **C3** | Werkzeuge für Figuren und Kleidung | 10 | 82 KB | `tests/stil/tier-*`, `tests/stil/puppe-*`, `tests/stil/kleidung.*`, `tests/stil/c1-gaertnerin-vektor.py`, `tests/stil/c1-puppe-teile*.py`, `tests/stil/dackel-daumenkino.json` | Setzen Bildvorlagen in Figuren um, nützlich für neue Tiere und Kleidung. **Vorschlag: behalten**, nach `tools/figuren/` verschieben. `puppe-export.py` braucht ein Zusatzpaket (shapely) und ist hier nicht geprüft. |
| **C4** | Automatische Oberflächenprüfung | 1 | 7 KB | `tests/ui-audit.py` | Sucht zu kleine und verdeckte Knöpfe; wird von nichts aufgerufen. **Vorschlag: behalten bis Etappe U**, dort benutzen oder ersetzen. |

## D – Behalten

| Nr. | Was | Dateien | Größe | Wo | Warum |
|---|---|---|---|---|---|
| **D1** | Regionen und Referenz | 11 | 425 KB | `docs/regionen/*`, `docs/referenz/*` | Grundlage für Island, New York, Levante und die weiteren. |
| **D2** | Gültige Regeln | 3 | 10 KB | `docs/stil/meldungen.md`, `docs/stil/palette.md`, `AGENTS.md` | Aktuell und benutzt, auch für deine Palettenarbeit. |
| **D3** | Tests und Prüfdaten | 49 | 464 KB | `tests/*.spec.js`, `tests/*.js`, `tests/*.json`, `tests/.gitignore` | Alle laufen in der Testreihe. Die Namen `runde9`–`runde16` und `f0`–`f7` sagen nichts über den Inhalt; umbenennen lohnt sich erst, wenn man sie ohnehin anfasst. |
| **D4** | Werkzeuge | 5 | 630 KB | `tools/*` | Regionen-Datenbank, Schema, Palette: in jeder Prüfung benutzt. |
| **D5** | Spiel und Projektdateien | 170 | 8,0 MB | `prototype/*`, `.github/*`, `.gitignore`, `_config.yml` | Das Spiel selbst, Symbole, Bibliothek und Veröffentlichung. |

## E – Ungenutzter Code

| Nr. | Was | Vorschlag |
|---|---|---|
| **E1** | 17 Namen, die nur definiert, aber nirgends benutzt werden: `FRUITK`, `plum0`, `fig0`, `ume0` (`25-obst.js`), `nutzText` (`28n-nutztiere.js`), `pflRgba` (`54-pflanzen-papier.js`), `kBildAus` (`54b-karten-papier.js`), `wallM`, `unitBall` (`60-szene.js`), `SZGC` (`66-getier.js`), `DOGPOSES` (`67-hund.js`), `setSheetMin` (`69-leiste-info.js`), `tpShM`, `tpEdgeM` (`84b-baumplatz.js`), `scareMs`, `SCHEUCHE_NATIV` (`85c-vogelscheuche.js`), `mIdx` (`93-wiese.js`) | entfernen, danach volle Testreihe |
| **E2** | Stile ohne Element in `shell.html`: `.cands`, `.czBarWrap`, `.czFoot`, `.tabs`, `.wkInfo` | einzeln nachsehen, dann entfernen |
| **E3** | Der alte Stil „klassisch“ (`00a`–`00g`) ist im Menü weg, liefert aber weiter die Grundwerte, auf denen der heutige Stil aufbaut; zwei Testdateien benutzen ihn | **nicht jetzt.** Das hängt an der Palette, also erst nach deiner Überarbeitung |

## F – Zweige auf GitHub

13 alte Zweige neben Curie und dem Arbeitszweig. **Berichtigung:** Die Roadmap nannte elf mit eigenen Commits. Das war falsch, weil hier nur ein Teil der Geschichte vorliegt. Der Vergleich direkt auf GitHub zeigt: Zwölf enthalten nichts, was nicht auch in Curie steckt.

| Nr. | Zweig | Vorschlag |
|---|---|---|
| **F1** | `amazing-newton`, `blissful-fermat`, `determined-lovelace`, `determined-ride`, `festive-albattani`, `festive-bell`, `festive-mayer`, `festive-sagan`, `kind-thompson`, `modest-galileo`, `sweet-hamilton`, `vibrant-bohr` | löschen, alles in Curie enthalten |
| **F2** | `serene-pasteur`: ein eigener Commit vom 14.12. mit zwei Ideen, die in keiner Roadmap stehen: **Permakultur und Hügelbeete** sowie **Bäume ohne Obst** (Eiche, Linde, Birke …) | erst den Text unter „Offene Ideen“ in die Roadmap übernehmen, dann löschen |

Die Marken `v0.19`, `v0.19.4` und `archive/klassisch` bleiben.

## Ablauf nach der Freigabe

1. F2 und die gültigen Teile aus B sichern, dann B zusammenführen.
2. A und die Entscheidungen aus C umsetzen, alle Verweise nachziehen.
3. E1 und E2, volle Testreihe, Veröffentlichung.
4. F: Zweige löschen.
