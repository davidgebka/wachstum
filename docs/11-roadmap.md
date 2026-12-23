# Roadmap

**Stand: 23. Dezember 2026, `v0.45.1`.** Spielbar sind Süddeutschland, Ligurien und Japan (Tōhoku). Dies ist die einzige gültige Roadmap; was fertig ist, steht ausführlich im [Archiv](archiv/roadmap-bis-v0.45.md).

## Reihenfolge

| | Etappe | Stand |
|---|---|---|
| **P** | Projekt aufräumen | ✅ 23.12. |
| **U** | UI-Prüfung und Verbesserungen, dazu I6 und I7 | **läuft:** Befundliste fertig, David wählt aus |
| **V** | [Kleine Ergänzungen](#etappe-v--kleine-ergänzungen) (I1–I5) | nach U, vor Island |
| **F7.8** | Farben der Oberfläche abnehmen | wartet auf die neue Palette, die David getrennt entwirft |
| **7** | Island (Gewächshaus, 2030) | nach V, erst auf Davids Go |
| **W** | [Garten erweitern](#etappe-w--garten-erweitern) (I9–I13) | nach Island, Frühbeet und Gewächshaus zuerst |
| **8** | New York, Community Garden (1970er) | danach |
| **9** | Levante, Klostergarten (Mittelalter) | danach |
| **10 ff.** | Kenia; in Klammern Kerala, Xochimilco, Aotearoa | später |

## Etappe U – UI-Prüfung und Verbesserungen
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
  - **Stand 23.12.:** U1 und U2 sind fertig: Handy, Tablet, Rechner in zwei Größen samt Maus und Tastatur, dazu der externe Bericht zur Oberfläche (Branch `claude/kind-rubin-yqjpi6`, Stand vor v0.43, gegen v0.45.1 geprüft). 33 Befunde in sechs Paketen, empfohlene Reihenfolge 1, 2, 6, 3, 4, 5. **Vorgabe von David:** Die Oberfläche hängt an der Palette, Rot ist nicht überall Rot. Regeln nennen deshalb nur Aufgaben (Hauptknopf, Löschen, dringend, ausgewählt, Fokus), nie Farben; jede Region ordnet den Aufgaben ihre Farben zu. Noch ist nichts ausgewählt oder gebaut:

  | Paket | Befunde |
  |---|---|
  | **1 Nichts verdeckt etwas** | 1.1 Meldung liegt nach einer Karte über Titel und „×“ eines Menüs · 1.2 Willkommenskarte, Tutorial und Figur-Hinweis zugleich beim ersten Besuch einer Region · 1.3 Tutorial erklärt das Wetter, während es ausgeblendet ist · 1.4 Meldungen an Rechner und Tablet über Zeit- und Ansichtsknöpfen · 1.5 Bericht quer oben abgeschnitten · 1.6 Sprechblase am Rand auf ein Wort je Zeile gequetscht, Beetschilder unter Schnellknöpfen |
  | **2 Planen am Handy** | 2.1 quer liegen Ansichten, Zeitstreifen, Würfel und Legende übereinander · 2.2 hoch nur 179 von 1073 px sichtbar, Beetplan abgeschnitten · 2.3 Tempo unter „Zeit“ nicht zu sehen · 2.4 Aufgaben als rote Liste statt als Karten · 2.5 Beettitel ohne Grund, zwei Wege zurück |
  | **3 Gleiches sieht gleich aus** | 3.1 die Akzentfarbe der Region hat zu viele Aufgaben, der Hauptknopf wandert (Vorschlag: höchstens ein gefüllter Hauptknopf je Ansicht; Löschen und „dringend“ werden eigene Aufgaben mit eigener Farbe, dazu immer Wort oder Symbol) · 3.2 erster Listeneintrag wirkt immer ausgewählt · 3.3 fünf Formen für „ausgewählt“ (Vorschlag: überall dieselbe Aufgabenfarbe, heute die Tinte der Region) · 3.4 „Gesperrt“ sieht aus wie ein Knopf und füllt ganze Fenster (Vorschlag: ans Ende, eine Zeile „Ab Jahr 2: …“) · 3.5 Platzwahl nur bei Tieren mit Vorschlag, Lichterkette ohne klare Punkte · 3.6 zwei Kamerabedienungen, drei „×“ · 3.7 zu viele Schriftgrößen, Ecken, Schatten und Knopfarten (Vorschlag: feste Maße mit automatischer Prüfung) · 3.8 einzelne feste Farbwerte in `shell.html` statt Palette (Vorschlag: umstellen, die Prüfung meldet neue) |
  | **4 Ein Name, ein Ort** | 4.1 „Beet I“ und „Gemüsebeet“ für dasselbe Beet, japanische und italienische Namen ohne Deutsch · 4.2 Stufenwahl springt bei „Zuschauen“ (Rechner, quer), Menüknopf fehlt dort · 4.3 Text „Oben rechts“ stimmt am Handy nicht · 4.4 am Rechner Datum und Pause doppelt, Reiter „Zeit“ fast leer |
  | **5 Kleine Korrekturen** | 5.1 Schalter der Stromkarte in Japan abgeschnitten · 5.2 „Choose File“ beim Export · 5.3 Fruchtfolge und Säleiste abgeschnitten · 5.4 Tippflächen unter 44 px quer und beim Abhaken, „gross“, nicht mehr erreichbares Fenster „Mehr im Garten“ · 5.5 Endivie, Feldsalat, Phacelia ohne Farbe in der Legende, `--muted` nicht definiert, „Obstbaum pflanzen“ kann gequetscht werden, Hautfarben 34 px |
  | **6 Am Rechner zu Hause** | 6.1 „Ganzer Garten“ zeigt nur 75 bis 85 % · 6.2 Knöpfe und Garten reagieren nicht auf die Maus · 6.3 keine Tasten für Pause, Drehen, Zoom, Stufen · 6.4 Fenster bleiben 520 px schmal, Weltkarte klein · 6.5 Karten liegen über Beeten und Knöpfen statt in der Seitenleiste |

- **Dazu, eingeplant am 23.12.:**
  - **I6** **Kurzer Einstieg je Region:** drei Schritte zu dem, was hier anders ist (Wasserknappheit, Regenzeit und Schnee)
  - **I7** **Bild im Tagebuch**, wenn die Figur etwas gebaut hat
- **U4 Umsetzen** in Paketen, gemeinsame Bausteine statt Einzelkorrekturen, Bilder vorher und nachher; `tests/ui-audit.py` benutzen oder ersetzen; Regeln in `docs/stil/meldungen.md` nachziehen.

**Nicht dabei:** Farbwerte und Palettensystem, die David getrennt überarbeitet (F7.8). Farbprobleme werden nur notiert.

## Etappe V – Kleine Ergänzungen

| Nr. | Was | Umfang |
|---|---|---|
| **I1** | **Eichelhäher und Türkentaube** als Gartenvögel. Sie gehören zu den 20 häufigsten Arten und fehlen | klein |
| **I2** | **Pflanzendaten belegen:** Stickstoffwerte ohne Quelle nachschlagen (`docs/modell.md`, 6) | klein |
| **I3** | **Haltbar machen in Süddeutschland:** Apfelringe, Einkochen, Sauerkraut. Ligurien und Japan trocknen ihre Ernte schon | klein bis mittel |
| **I4** | **Sturm am Obstbaum:** Früchte fallen, Stützen brechen sichtbar. Heute trifft der Taifun nur Gemüse | klein bis mittel |
| **I5** | **Japanmakaken** holen Obst, Netz oder Zaun hilft. Das Wildschwein in Ligurien liefert den Unterbau | mittel |

## Etappe W – Garten erweitern
In dieser Reihenfolge. I11 und I12 stehen ausführlich [hier](archiv/ideen-permakultur-und-baeume.md).

| Nr. | Was | Umfang |
|---|---|---|
| **I9** | **Frühbeet, Folientunnel, Gewächshaus** in allen Regionen: früher säen, trockene Blätter, dafür gießen und lüften | groß |
| **I10** | **Dauerkulturen und Beerensträucher:** Rhabarber, Topinambur, Johannisbeere, Himbeere | mittel |
| **I11** | **Bäume ohne Obst:** Linde, Birke, Eiche, Walnuss, Kiefer; anderswo Pinie und Zypresse. Mit Schatten, Laub, Tieren und langsamem Wachstum | groß |
| **I12** | **Permakultur:** Hügelbeet (wärmt und düngt anfangs, sackt zusammen, braucht mehr Wasser), Kräuterspirale, Keyhole-Beet, „drei Schwestern“ aus Mais, Bohne und Kürbis, Jauchen, Totholz und Benjeshecke, Zonen | groß |
| **I13** | **Samen, Jungpflanze oder veredelt kaufen:** Preis an Arbeit, Risiko und Robustheit unterscheiden sich | mittel |

## Später oder nur bei Bedarf
Von David am 23.12. so eingeordnet, noch ohne Termin.

| Nr. | Idee | Wann |
|---|---|---|
| **I8** | **Wurmhumus** als eigener, stärkerer Dünger | später |
| **I15** | **Mehr Haustiere** (Kaninchen, Nashornkäfer im Terrarium), Rassen, Pflegeaufgaben | später |
| **I17** | **Wind:** Tramontana in Ligurien kühlt und trocknet | später |
| **I18** | **Ausgeizen in Nahansicht** auch für Gurke, Paprika, Kürbis | später |
| **I20** | **Eigener Malstil je Region**, etwa Holzschnitt in Japan, Aquarell in Ligurien | erst nach der neuen Palette |
| **I21** | **Regionswechsel ohne Neuladen** der Seite | später |
| **I22** | **Leistung am Handy:** Pflanzen früher vereinfachen, Tafeln nur in einer Auflösung | nur bei Rucklern |
| **I25** | **Weitere Regionen:** Alpenraum, Brasilien, Kanada, Costa Rica, Andenraum, Wüstenrand | nach Etappe 10; Norddeutschland entfällt (E4) |

**Verworfen:** Phosphor und Kalium (I19), Übersetzung der Sprechblasen (I23, widerspricht E7), Süddeutschland auf Monatswerte (I24).

## Neue Regionen

Grundlage sind die Dossiers in [`regionen/`](regionen/README.md) und das [Regelwerk](regionen/REGELWERK.md).

| Reihenfolge | Region | Zeit | Spielgefühl und neue Technik |
|---|---|---|---|
| 7 | **Island**, Gróðurhús | 2030 | man spielt drinnen; Klima unter Dach, Erdwärme, Kunstlicht |
| 8 | **New York**, Community Garden | 1970er | Brachfläche, Kisten, Hydrant |
| 9 | **Levante**, syrisch-orthodoxer Klostergarten | Mittelalter | Mauern auf allen Seiten, Zisterne, Kräuter und Obst |
| 10 ff. | **Kenia**, Shamba | offen | Trocken- und Regenzeit, Wassertanks, Sackgärten |
| offen | **Kerala** | offen | Schichten: Palme, Banane, Pfeffer, Gemüse |
| offen | **Xochimilco**, Chinampas | um 1500 | Inselbeete im Kanal, Schlammdüngung |
| offen | **Aotearoa**, Māra Kai | um 1700 | Südhalbkugel, Steinmulch, Lagergrube, Mondkalender |

### Island (Etappe 7)
- **Klima unter Dach:** Temperatur aus Erdwärme und Lüften, Frost nur bei Ausfall, Luftfeuchte als eigener Wert.
- **Licht:** im Winter Pflanzenlampen mit Strom, im Sommer schattieren.
- **Kein Regen:** Gießen ist Pflicht, Wasser aus Hahn oder Regenrinne, Umlaufsystem. Bestäubung mit Hummelkasten oder von Hand.
- **Draußen** Wetter, Schnee, Polarlicht und Mitternachtssonne durch Glas; das wirkt nur indirekt.
- **Pause:** Kaffee drinnen am Glashaustisch, noch zu recherchieren.
- Im Dossier fehlen viele Anbaudaten, siehe `regionen/README.md`.

### Vorher zu klären
- **New York:** eigenes Klimapaket oder Szenario auf einer Brachfläche?
- **Levante:** Standort (an-Nabk oder Homs), Niederschlagsreihe, Schriftbild der Inschriften, Umfang der Liturgie, Quellen nacharbeiten. Sprechblasen Arabisch, Inschriften Syrisch.
- **Tropen und Südhalbkugel:** Der Jahreszeiten-Kalender (`47-jahreszeiten.js`) kennt nur Winter und Sommer. Er braucht Beginn und Ende der Regenzeit und darf nicht voraussetzen, dass der 1. Januar im Winter liegt.

### Was jede Region mitbringt
Klima, Kulturen, Hütte, Wasser, Pause, Klang, Kleidung, Rezepte, Ziele, Haustiere und Besuchstiere mit Namen, Nutztiere, Startgarten und Sprechblasen in der Landessprache. Jede Region wird einzeln veröffentlicht. Dazu kommen ihre **beliebtesten Pflanzen** (I14, Ziel insgesamt etwa 100; die drei vorhandenen Regionen in Teilen nachziehen) und **eigene Schädlinge** statt überall derselben Rollen (I16).

## Entscheidungen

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
| **E13** | Ergebnisse des Interface-Reviews | **Alle Empfehlungen B1–B7 angenommen**: eine Zeitbedienung, Figurenpause mit regionalem Namen (Süd: Vesper), Stufen unterscheiden sich in Tiefe statt in Handgriffen, ein Einstieg, eine Dialogform, höchstens drei Wege je Handgriff, auf dem Handy mehr Garten. |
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
| **E24** | Roadmap-Pflege (22.12.) | Stand auf `v0.28` korrigiert (Etappen 5 und 6 erledigt); die Sammlung vom 22.12. ist als Etappe F eingeplant (Archiv). |
| **E25** | Runde 2 (22.12.) | In Etappe F eingearbeitet, keine eigene Etappe: Fehler als **F0b** vor F1, der Rest bei den Wellen, die dieselben Stellen ohnehin umbauen. |
| **E26** | Beim Zuschauen (23.12.) | **Volle Autonomie:** Die Figur darf alles umstellen, auch was David selbst gebaut hat. Gefällt oder abgerissen wird nicht, jedes Vorhaben lässt sich zurücknehmen. |
| **E27** | Aufräumen (23.12.) | Bestandsliste ganz freigegeben. Alte Ideen kommen nur auf Davids Auswahl in den Plan. |
| **E28** | Alte Ideen (23.12.) | Wie empfohlen eingeplant: I6 und I7 in Etappe U, I1–I5 als Etappe V vor Island, I9–I13 als Etappe W nach Island, I14 und I16 mit jeder Region. I19, I23 und I24 verworfen. |

## Was fertig ist

| Etappe | Version | Inhalt |
|---|---|---|
| 1, 2, 2b | bis `v0.17` | Fehler, Wasser, Pause, Tutorial, Interface-Review |
| 3, 3b, 3c | `v0.18`–`v0.20` | neuer Stil, native Figuren und Tiere |
| 4 | `v0.21` | Weltkarte, Meine Gärten, Freischalten, Deko |
| 5, 6 | `v0.22`–`v0.28` | Ligurien, Japan, Musik |
| F | `v0.29`–`v0.41` | Regelwerk, Maßstab, Palette, Kataloge, Gelände, Unkraut, Kompost, Strom, Land, Gartenbuch, Planen |
| N | `v0.42` | sechs Nutztiere |
| Durchspielen | `v0.43` | Bedienung am Handy, Platzieren mit Schattierung |
| M | `v0.44`, `v0.45` | Zuschauen baut selbst, Mithilfe schlägt vor, Bericht beim Wechsel |

## Arbeitsweise
- Gearbeitet wird auf einem `claude/…`-Zweig. Veröffentlicht wird durch Übernahme nach `claude/vigilant-curie-2dicyl`, dem Hauptzweig; dort muss das Spiel immer laufen.
- Vor jeder Veröffentlichung: Bau ohne Abweichung, `node tests/check-regions.js`, einmal die volle Testreihe, alte Spielstände laden. Einzelheiten in `AGENTS.md` und `tests/README.md`.
- `tests/vergleich-sued.json` bleibt gleich. Eine beabsichtigte Datenänderung bekommt einen eigenen Commit, der ihre Wirkung einzeln nachweist.
- Tests werden nicht gelöscht oder übersprungen, um grün zu werden. Ein geänderter Test bekommt eine Begründung im Commit.
- Zwei Testläufe zugleich nur mit eigenem Port (`PW_PORT`) und eigener Arbeitskopie.
- Texte, Tiernamen und Dekor kommen aus dem Regionspaket, Farben aus dem Farbtopf.
- Dokumente bleiben wenige: Roadmap, `modell.md`, `stil/`, `regionen/`. Aufträge und Entwürfe gehören nicht dauerhaft ins Projekt.
