# Aufträge zur Roadmap (Vorbereitung)

Die Aufträge zerlegen `11-roadmap.md` in Etappen. Jeder Auftrag ist so geschrieben, dass ein Sonnet-Agent ihn ohne Rückfrage umsetzen kann. Ich prüfe danach Build, Vergleichsstand, volle Testreihe und Screenshots und pushe erst dann.

## Stand für den nächsten Chat (19.12., Version 0.17)
- `claude/vigilant-curie-2dicyl` (Hauptbranch, Release) und `claude/vibrant-bohr-vez62v` stehen beide auf **4aaf9fe**: Etappe 1, 2 und 2b, zusammengeführt mit 0.16 (Datenprüfung) zu **Version 0.17**.
- `python3 prototype/build.py` erzeugt keine Abweichung.
- Volle Testreihe: **225 von 225 grün** (`cd tests && npx playwright test --trace off --workers=3`, rund 10 Minuten). Bekannt wackelig unter Last: runde12:195, runde14:78 (einzeln wiederholen).
- Vergleichsstand `tests/vergleich-sued.json` wurde beim Merge einmal neu geschrieben, mit nachgewiesener Ursache: Hund markiert Beetrand-Pflanzen (Ulm 2026 Tomate −3,3 %) und Läuse am Obstbaum (Obst −5 bis −13 %). Beide zurückgedreht ergibt exakt den alten Stand.

## Arbeitsweise
- Ein Chat mit dem großen Modell plant, schreibt Aufträge (Briefs) und prüft; Sonnet-Agenten setzen die Briefs um und committen lokal, ohne zu pushen.
- Geprüft wird vor jedem Push selbst: Build ohne Abweichung, Vergleichsstand, volle Testreihe, Screenshots ansehen.
- Testschnittstelle: `window.__api` (`99-start.js`), z. B. `tx((o) => …)` für Zugriff auf `st`, `GARD`, `FIG`; der Code liegt in einem gemeinsamen Scope, nicht global.

## Grundregeln für jeden Auftrag
- Gearbeitet wird auf dem eigenen `claude/…`-Branch des Chats, abgezweigt vom Hauptbranch `claude/vigilant-curie-2dicyl`. Der Hauptbranch bleibt spielbar und wird nur auf ausdrückliche Ansage von David vorgespult (Release). Liegen dort neue Commits, erst in den Arbeitsbranch zusammenführen, prüfen, dann vorspulen.
- Nach jeder Quelländerung `python3 prototype/build.py` ausführen und die generierten Dateien mit committen.
- Keine Tests löschen oder überspringen. Ein geänderter Test braucht eine Begründung im Commit.
- `tests/vergleich-sued.json` nicht neu schreiben (`VERGLEICH_NEU` nicht setzen). Einzige Ausnahme: beabsichtigte Datenänderungen, deren Wirkung einzeln nachgewiesen ist (Vorbild: Merge 0.17). **Etappe 3 ist rein optisch, dort darf er sich nicht ändern.**
- Nie zwei Playwright-Läufe gleichzeitig (Port 4173).
- Tiernamen, Texte und Dekor kommen aus dem Regionspaket, nicht in den Code. Farben kommen ab C2 aus dem Stil-Paket.

---

## Etappe 1: Fixes und erste Wasserquellen
**Status:** umgesetzt (Commits 4d2f39b, f58ae55, 58a2569 und Testkorrektur), volle Testreihe 147/147 grün, Vergleichsstand unverändert.

Abweichungen und offene Reste:
- Spalier gibt es im Spiel noch nicht; die Leiter ist an jungem und altem Baum geprüft.
- Schuppen-Drehung ist in Daten und Test vorhanden, aber noch ohne Bedienung; die Regentonne dreht nicht mit.
- Sprenkler: Wirkungsgrad 1,17 gegenüber Gießen von Hand. Annahme: ein Gartensprenkler verliert mehr als eine landwirtschaftliche Beregnung (FAO 75 %), deshalb mit dem FAO-Wert der Oberflächenbewässerung (60 %) angesetzt. Strombedarf der Pumpe für den Sprenkler ist noch nicht modelliert. Optisch ein Sprenkler je Beet, im Modell gießt er alle Beete.
- Pause heißt im Code `rast` (es gibt schon eine Zeit-Pause). Das Spiel kennt kein Gewitter; als Ersatz beenden Sturmtag oder starker warmer Regen die Pause. Klang der Pause fehlt. Bank und Stuhl sind Platzhalter bis A3.
- Ligurien und Japan übernehmen `water` und `pause` vorerst vom Süd-Paket.

### 1.1 Lichterkette am Schuppen (A1.1)
- **Problem:** Der Kettenendpunkt hängt an einer festen Weltposition. Wird der Schuppen versetzt, bleibt die Kette stehen.
- **Dateien:** `prototype/src/js/85h-strom.js` (Lichterkette ab Zeile 56), `60b-schuppen.js` oder `28-schuppen.js` für den Befestigungspunkt.
- **Umsetzung:** Der Schuppen bekommt einen Befestigungspunkt (Socket) in seinem eigenen Koordinatensystem. Die Kette liest ihn bei jedem Aufbau neu aus.
- **Test:** Schuppen versetzen, Kettenende liegt am neuen Ort.

### 1.2 Leiter am Baum (A1.2)
- **Problem:** Der Abstand der Leiter wird aus der ganzen Krone berechnet. Die Leiter steht zu weit weg oder im Stamm.
- **Dateien:** `prototype/src/js/64-figur.js` (Leiter ab Zeile 451, insbesondere `CLIMBT` und `nearTree`).
- **Umsetzung:** Abstand aus dem Stammradius in Arbeitshöhe. Der Drehpunkt liegt dort, wo die Holme den Stamm berühren.
- **Test:** Junger Baum, alter Baum und Spalier: Die Leiterspitze liegt am Stamm und durchdringt ihn nicht.

### 1.3 Standardwerte Süd (A2)
- **Hund:** Name **Wolle**, Fell **schwarz-weiß**. Heute ist `DOG0` in `prototype/src/js/16-haustiere.js` (Zeile 18) „Fiete, braun“. Ein neues Fell mit Flecken braucht einen Eintrag in `DOGFUR`. Bestehende Spielstände behalten ihren Hund.
- **Besuchskatzen:** Pool **Willy, Bo, Nala, Luna**. Heute in `15-region-sued.js` (Zeilen 22–24): Mimi, Karlo, Paula, und Luna. Fellfarben und Charakter neu verteilen, Luna bleibt. Texte mit „Mimi“ anpassen (z. B. „Schmusekatze“).
- **Eigene Katze:** Standard bleibt Minka, weiß, aber ohne Namensdoppelung mit dem Pool.
- **`DOG0` und `CAT0`:** werden nur noch Rückfallwerte, wenn ein Paket nichts angibt.
- **Tests anpassen:** Die Namen kommen in `tests/tiere.spec.js` (Mimi), `tests/regionen.spec.js` und `tests/runde12.spec.js` (Fiete) vor. Diese Stellen werden angepasst und im Commit begründet.

### 1.4 Wasser: erste Quellen (A4, Gartenschlauch und Sprenkler)
- **Ziel:** Zwei neue Wasserquellen für alle Regionen, mit Kapazität, Förderweise, Arbeitsaufwand und Einfluss auf den Wasserhaushalt.
- **Gartenschlauch:** schnell, unbegrenzt nur am Wasseranschluss. Ausgangspunkt für Sprenkler und Tropfschlauch.
- **Sprenkler:** gießt eine Fläche von selbst, verdunstet mehr als der Tropfschlauch, ist also im Modell weniger effizient.
- **Umsetzung:** Die Quellen werden Felder im Regionspaket (`water`). Das Wasserhaushalt-Modell ist schon da, neu ist nur die Liste mit ihren Eigenschaften.
- **Test:** Gartenschlauch und Sprenkler gießen eine Fläche mit dem erwarteten Verbrauch. Ohne Anschluss bleibt der Schlauch leer.

### 1.5 Pause: Vesper für Süd (A5)
- **Ziel:** Neue Leerlauf-Handlung. Die Figur setzt sich irgendwann hin, sucht einen Platz (Bank, Stuhl, Tisch, Mauer, bei Hitze Schatten) und macht Pause.
- **Dauer:** einige Spielminuten, länger am Wochenende oder bei Regen.
- **Während der Pause:** Die Figur reagiert nur auf Wichtiges (Hund, Gewitter, Gießbedarf).
- **Spuren:** Eine Tasse und Krümel bleiben auf dem Tisch.
- **Inhalt Süd:** Vesper (Brot, Radi oder Brezel, Speck oder Käse, dazu Most oder Apfelsaft) auf der Bank vor dem Schuppen.
- **Dateien:** `prototype/src/js/64-figur.js` für den Ablauf, `15-region-sued.js` für den Inhalt im Paket `pause`.
- **Test:** Figur macht im Leerlauf Pause, Tasse liegt danach am Platz, Haustiere reagieren.

**Abnahme Etappe 1:** Build, Vergleichsstand unverändert, volle Testreihe grün (neue Tests für 1.1 bis 1.5 dazu), kurze Screenshots von Lichterkette, Leiter und Vesper.

---

## Etappe 2: Tutorial (D1, D4)
**Status:** umgesetzt, volle Testreihe 157/157 grün, Vergleichsstand unverändert.

- Drei Stufen (Zuschauen, Gärtnern, Planen) im Umschalter `#modeSeg`, Abbildung auf `st.mode` und `st.watch` (`stufeOf`, `setStufe` in `76-modus.js`); die Stufe liegt im Profil.
- Kennungen und Zuordnung zu den Bedienelementen: `12b-kennung.js` (`KENN`); Tutorial: `85j-tutorial.js`; Stand im Profil als `st.tut` (`null` = alles frei).
- Offen: Die alten Wege „Garten übernehmen“ und „Selbst anlegen“ mit den vier Schritten von `GUIDE` bleiben als dritte Wahl neben „Mit Anleitung“ bestehen (bestehende Tests hängen daran). Paketfeld `intro` ist angelegt, aber noch ohne Auswertung.
- Nachbesserung: Der Kompostschritt hat zusätzlich „Weiter“, weil er sonst bei leerem oder unreifem Haufen hängen bleibt.
- Offen: kein automatischer Zeitsprung zur Ernte (nur Hinweis auf Vorspulen). Die Gießknöpfe unten links und die Aufgabenliste sind während des Tutorials nicht gesperrt; im ersten Schritt lenken Aufgaben wie „Nisthilfe aufhängen“ vom Säen ab.
- Für das Interface-Review (Etappe 2b): Auf dem Handy verdeckt die Tutorialbox die runden Knöpfe oben rechts (Folgen, Klang); das war beim alten Einstieg schon so.

## Etappe 2b: Interface-Review (D2), vor dem Redesign
**Status:** umgesetzt (19.12., volle Suite 216/216). Teil 1 Bestandsaufnahme (`docs/12-interface-review.md`, mit Screenshots), Teil 2 Vorschläge und Umbau. Klare Fehler werden direkt behoben, Umbauten der Struktur werden vorher vorgelegt.
Stand: Teil 3a (B1, B2, B5, B7, C3, C4, C7) und Teil 3b (B3, B4, B6, C1, C2, C5, C6) sind umgesetzt, siehe „Stand Teil 3a“ und „Stand Teil 3b“ in `docs/12-interface-review.md`. Offen: Regionswechsel in Gärtnern (mit der Weltkarte, Etappe 4).
Bekannte Punkte zum Start: Tutorialbox verdeckt auf dem Handy die Knöpfe oben rechts; Aufgabenliste und Gießknöpfe im Tutorial nicht gesperrt; Tiere nur bei genauem Treffer vorziehen, Kronenränder durchlässig machen (aus `09`).

## Etappe 3: Stil (C1, C2, C3)
**Status:** C1 umgesetzt (19.12., Branch `claude/determined-lovelace-iz4s50`), **Gewählt: Variante 12, Papierschnitt leicht schattiert** (`docs/stil/c1-varianten/`). Nächster Schritt: verbindliches Stilblatt, dann C2. Sammlung, Messwerte und Engine-Einschätzung: `docs/stil/README.md`. Mockups A, B, C als Überzug auf das Spiel (`docs/stil/c1/`), dazu eigene Mockups mit neuen Formen, M Mischform und D Holzschnitt (`docs/stil/c1-eigen/`). Vorbilder: `docs/stil/vorbilder/`. Spiel, Tests und Vergleichsstand unverändert.

**Zuerst lesen:** diese Datei; `docs/11-roadmap.md` Abschnitt C (C1–C3) und Entscheidungen E3, E10; `docs/regionen/stilblatt.txt` (beschreibt die sieben Inspirationsbilder ausführlich und die Richtungen A, B, C; die Bilder selbst liegen nicht im Repo, David kann sie in den Chat hochladen); `docs/02-theme-architektur.md` (Pflanzen- und Baum-„Künstler“); `docs/12-interface-review.md` nur die Stand-Abschnitte (aktuelle Oberfläche).

**Ablauf:**
1. **C1 Mockups** (braucht David am Ende): A Papier und Gouache ohne Outlines, B Comic mit sparsamen Kantenlinien, C Ebenen-Diorama mit Nebel und Abendlicht. Alle an derselben Testszene (ein Beet, ein Baum, Schuppen, Stück Wiese), je Mittag und Abend, Handy- und Desktop-Format, nebeneinander. Prüfen: Lesbarkeit der Beete auf kleinem Bildschirm, Kontrast Erde gegen Rasen (heute nur 1,6–2,1:1), Stimmung gegenüber den Vorbildern, Bildrate. Mockups dürfen eigenständig sein (Szene aus dem Spiel mit getauschten Farben, Licht und Nachbearbeitung); sie ändern das Spiel noch nicht. **Dann hält die Arbeit an: David wählt (Mischformen erlaubt).** Danach das verbindliche Stilblatt schreiben.
2. **C2 Stil-Schicht:** Paket `STYLE` mit benannten Farben, Materialien, Licht, Nachbearbeitung, Künstlern. Der heutige Look wird Stil „klassisch“ und muss danach **gleich aussehen**; dafür zuerst ein **Bildvergleich** (feste Szenen Sommer, Winter, Nacht, Regen; Süd, Ligurien, Japan) bauen und *vor* dem Umbau aufnehmen. Umschalten nur intern (E3). `REG.style` vorsehen.
3. **C3 Neuer Look** in der Reihenfolge aus der Roadmap (Licht und Palette zuerst), jeder Schritt mit Vorher-Nachher-Bildern.

### C2a Bildvergleich (Auftrag 19.12.)
- **Ziel:** feste Szenen des heutigen Spiels als Referenzbilder, *vor* jedem Umbau aufgenommen. Danach zeigt ein Vergleich jede optische Abweichung. Der heutige Look wird Stil „klassisch“ und muss nach C2 pixelgleich bleiben.
- **Skript:** `tests/stil/bildvergleich.js` (Node und Playwright, nicht Teil der Testreihe).
  - `node stil/bildvergleich.js aufnehmen` schreibt die Referenzen nach `tests/stil/bildvergleich/ref/`.
  - `node stil/bildvergleich.js vergleichen` nimmt neu auf und schreibt Unterschiedsbilder und `bericht.md` nach `tests/stil/bildvergleich/neu/` (nicht committet). Liegt eine Szene über der Toleranz, endet das Skript mit Fehler.
- **Szenen**, Desktop 1280×800, SwiftShader wie die Tests:
  - Süd: Sommer mittags, Herbst, Winter, Nacht, Regen
  - Ligurien und Japan: Sommer mittags
  - Süd Sommer zusätzlich auf dem Handy (Pixel 7)
- **Bedingung:** reproduzierbar. Zwei Aufnahmen hintereinander ergeben 0 abweichende Pixel. Dafür Zeit, Zufall und Animation einfrieren (zum Beispiel per `addInitScript` und eigener Uhr), nicht das Spiel umbauen. Nötige Testhaken nur über `window.__api`, ohne optische Wirkung.
- **Toleranz:** Anteil der Pixel mit einer Abweichung über 2/255 in einem Kanal. Grenze 0,05 %, im Bericht je Szene angegeben.

### C2b-1 Stil-Paket: Szene und Licht (erledigt)
- **Datei:** `prototype/src/js/00-stil.js` (seit C2b-2 so benannt; lädt vor allen Nutzern) definiert das globale `STYLE`: `STYLE.stile.klassisch`, `STYLE.akt` (Standard `'klassisch'`), `STYLE.c(name)` (Wert einer Rolle, Rückfall auf „klassisch“) und `STYLE.mat(name, opts)` (Materialfabrik mit Zwischenspeicher je Name und Optionen; `opts.typ` lambert/basic/phong, `opts.color` überschreibt die Rolle; gemeinsam genutzte Materialien nie umfärben). Genutzt bisher nur für das Wegmaterial.
- **Region:** Jedes Paket hat `style: 'klassisch'`; `15-region.js` setzt `STYLE.akt` daraus (unbekannt oder fehlend ergibt „klassisch“). Nur intern, keine Oberfläche. Boden- und Szenenfarben der Pakete (`ground`, `scene`) gewinnen weiter; der Stil liefert deren Rückfall.
- **Rollen in `klassisch`:** `rasenWinter`, `rasenFruehling`, `rasenSommer`, `rasenDuerr`, `rasenHerbst`, `rasenRand`, `weg`, `himmelTag`, `himmelNacht`, `hemiOben`, `hemiUnten`, `sonneLicht`, `hemiStaerke`, `sonneStaerke`, `sonneStaerkeNacht`, `hemiAbendMinus`, `sonneAbendMinus`, `hemiAbend`, `sonneAbend`, `schnee`, `regen`, `flocke`, `kompostRoh`, `kompostReif`, `kompostRohNeu`, `sonnenbahn`, `sonneStrahl`, `sonneScheibe`, `kompassGrund`, `kompassSchrift`, `schatten` (nur Wandschatten), `klarFarbe`, `klarAlpha`.
- **Umgestellt:** `60-szene.js` (Himmel, Hemisphärenlicht, Sonne, Rasen, Weg, Kompass, Komposthügel, Sonnenbahn und -zeichen, Wandschatten), `63-wetter.js` (Rasenfarben, Schnee, Regen, Flocken, Kompost), `65-aktualisieren.js` und `85h-strom.js` (Sonnenstärke, Abendlicht), `99-start.js` (Löschfarbe).
- **Prüfung:** `bildvergleich vergleichen` vorher und nachher: alle acht Szenen 0 abweichende Pixel. `regionen`, `etappe2`, `garten`, `runde14` grün. `vergleich-sued.json` unverändert.
- **Offen für spätere Schritte** (Stand C2b-1; Pflanzen und Tiere seit C2b-2, alles Übrige außer UI-CSS seit C2b-3 erledigt, siehe unten): Figuren (`64-figur.js`), Schuppen und Baukasten (`28`, `60b`, `85g`), Möbel und Dekor, Holzstruktur (`woodCv`), Lichterkette, Springbrunnen, Auswahlring, Baumschatten und Zellschatten (`0x2a2620`), die Löschfarbe der Vorschaubilder in `90-zeit.js` (kommt aus dem CSS-Hintergrund), UI und CSS, sowie die mehrfach doppelten Farben (etwa `#e0603f`, siehe `docs/stil/c2-inventar.md`). Die dazu noch fehlenden Rollen und die Umstellung der übrigen `lam(...)`-Aufrufe auf `STYLE.mat` folgen dort.

### C2b-2 Stil-Paket: Pflanzen und Tiere (erledigt)
- **Aufbau:** `02-stil.js` heißt jetzt `00-stil.js`, damit das Paket auch vor `01-formen.js` lädt. Neu `STYLE.g(gruppe)`: die Gruppe des aktiven Stils über „klassisch“ gelegt (ein Stil darf einzelne Schlüssel überschreiben; wer das Ergebnis verändert, kopiert es). Die Gruppen stehen in eigenen Dateien: `00a-stil-pflanzen.js` und `00b-stil-tiere.js`. Nutzer holen die Gruppe einmal je Modul (`PFLC`, `OBSTK`/`OBSTC`, `BEETK`, `TIERC`, `GETC`, `HAUSC`), nicht je Pixel.
- **Gruppen und Schlüssel (oberste Ebene):** `pflanzen` 19 (Formpalette `pal` und `pal2`, `ueber`, Mangelfarben, `kultur` = frühere `COL`, Formschatten, Karten-Verläufe für Stickstoff, Wasser, Gesundheit), `obst` 17 (Fruchtfarben je Art, Laub, Blüte, Rinde, Pfahl), `beet` 27 (Bodenfläche, Mulch, Überlagerungen, Wurzelansicht, Pfahl), `tiere` 12 (Biene, Marienkäfer, Igel, Laubhaufen), `getier` 53 (Katze samt Nachbarskatzen, Vögel je Art, Schwalben, Hummel, Falter, Schnecke, Wurm, Haufen, Nistkasten, Futterhaus, Reisig), `haustiere` 11 (Fellfarben Hund und Katze, Hundezeichnung, Buddelecke). Tabellen wie `BIRD`, `AIR`, `BFLY`, `CATC`, `CATPAL`, `DOGFUR` wanderten ganz hinein; Namen, Größen und Formmerkmale der Vögel und Falter bleiben im Code (`BIRDX`, `BFLYN`).
- **Umgestellt:** `01-formen.js` (`PAL`), `20-kulturen.js` (`COL`), `25-obst.js`, `40-simulation.js` (Formelfarben, Mangeltöne), `55-pflanzenbild.js`, `60-szene.js` (Baum, Beetfläche, Wurzeln, Pfahl), `16-haustiere.js`, `62-tiere.js`, `66-getier.js`, `67-hund.js`, `67-haustiere.js`.
- **Bildvergleich:** neue Szenen `sued-bluete`, `sued-obst`, `sued-beet-nah` und vier Paraden (`parade-tiere`, `-voegel`, `-hunde`, `-pflanzen`: alle gemalten Bilder auf einer Fläche, Pflanzen auf ein Viertel verkleinert). Die Paraden zeigen auch, was im Spiel nur zu bestimmten Zeiten erscheint (Nachbarskatzen, Igel, seltene Vögel, Hunde in allen Fellen, Pflanzen in allen Zuständen). `node stil/bildvergleich.js aufnehmen|vergleichen [Namensanfang]` nimmt auch einzelne Szenen. Nötige Haken stehen in `__api.tx` (`texFor`, `drawCat`, …).
- **Prüfung:** alle 15 Szenen 0 abweichende Pixel (auch ohne Toleranz), dazu ein Vergleich aller Materialfarben und Beetflächen der Szene über das Jahr; `vergleich-sued.json` unverändert.
- **Noch offen (Rest von C2b; erledigt in C2b-3, siehe dort):** Figuren (`50-zustand.js`, `64-figur.js`), Schuppen (`28`, `60b`), Möbel und Dekor (`83-cozy`, `85*`: Hecke, Teich, Vogelscheuche, Strom, Bauen), Baukasten (`60c`, `85g`), Holzstruktur (`woodCv`), Wiese (`93`), Regenfass, Auswahlring, Baum- und Zellschatten (`0x2a2620`), Raststellen-Bilder (`91b`), Vogelbuch (`88b`), UI und CSS. In `60-szene.js` bleiben 39 Farbliterale (Holz, Kompost, Fass, Hotel, Schatten, Töpfe), in `66-getier.js` 2 (Regenfass). Doppelte Werte mit verschiedenem Zweck haben bewusst eigene Schlüssel (etwa Honigbiene und Sonnenzeichen).

### C2b-3 Stil-Paket: Figuren, Bauten, Möbel, Rest (erledigt)
- **Gruppen (Dateien `00c` bis `00f`, Zugriff wie vorher mit `STYLE.g`):** `figuren` 104 Schlüssel (Tabelle `chr` mit Haut, Haar, Oberteil, Hose, Stiefel aus `50-zustand.js`; Mäntel, Schals, Kranzblumen; alle Farben der Figur, Hüte, Werkzeuge, Gegenstände in `64-figur.js`), `bauten` 67 (Dachfarben, Schuppentexturen und Bauteile, Einfassungen, Baukasten-Vorschau, Ausbauten), `szene` 89 (Holzbretter, Kompost, Topf, Hotel, Regenfass, Baum- und Zellschatten, Ringe, Kompasswürfel, Wiese, Vlies, Leim, Stroh, Rastbilder, Baumplatz), `moebel` 79 (Spielzeug, Vogelscheuche mit Mänteln und Hüten, Teich mit Frosch und Libelle, Hecken, Vogelbad, Lichterkette, Motten, Brunnen), `ui` 124 (Farben in HTML- und SVG-Bausteinen und Bildchen der Oberfläche: Stimmungs- und Aktionsfarben, Zeitrad, Diagramme, Symbole). Bestehende Tabellen zogen mit ihren Schlüsseln um; sonst eigene Schlüssel je Zweck, in den Gruppendateien nach Quelldatei geordnet. Gleiche Werte mit gleichem Zweck teilen einen Schlüssel.
- **Zugriff:** je Datei einmal oben (`FIGC`, `SHDC`, `SHBC`, `EINC`, `BKC`, `BAUC`, `SZC` und weitere `SZ…C`, `MOE…C`), nicht in Schleifen. Die Oberfläche hat einen gemeinsamen Zugriff `UIC` (am Ende von `00f-stil-ui.js`). Die Beetkarten-Verläufe in `80-panel.js` nutzen jetzt die vorhandenen Schlüssel `nA` bis `hC` der Gruppe `pflanzen`. Die Vorschaulichter des Baukastens lesen die Rollen `hemiOben`, `hemiUnten`, `sonneLicht`.
- **Bildvergleich:** 11 neue Szenen (jetzt 26): `parade-figuren` (alle Haut-, Haar- und Kleiderfarben, Frisuren, Hüte, Wetterkleidung, Posen, Werkzeuge, Pausenessen), `parade-bauten`, `-lig`, `-jp` (alle Schuppenvarianten der Region: Eindeckungen, Wände, Dächer, Größen, Türen, Fenster, jede Farbe), `sued-garten-fruehling`, `-sommer`, `-herbst`, `-winter` (Teich, drei Hecken, Vogelscheuche in vier Kleidungen, Vogelbad, Ausbauten, Schuppen mit Solarmodulen) und `sued-abend-lichter` (bunt, am Schuppen), `-kalt` (im Baum), `-warm`. Neue Haken nur in `__api.tx`. Referenzen mit dem Code vor dem Umbau aufgenommen (Commit davor), alte Referenzen unverändert.
- **Prüfung:** alle 26 Szenen 0 abweichende Pixel (ohne Toleranz); zusätzlich ein Textvergleich: jeder Zugriff `GRUPPE.schluessel` wieder durch das Literal ersetzt ergibt den alten Quelltext (nur drei gewollte Ausnahmen). `vergleich-sued.json` unverändert.
- **Bleibt als Literal (mit Grund):** `64-figur.js` und `60b-schuppen.js`: `rgb(...)` aus Formeln (`shade`, Wellblech-Verläufe: berechnete Werte). `60-szene.js`: `rgba(` mit `BEETK.nass` (Formel, Alpha berechnet). `87-vorkultur.js`: Vergleich mit `COL.T`/`COL.R` statt Literal. `currentColor` und `transparent` (CSS-Schlüsselwörter, keine Farbwerte) in `80-panel.js` und `81-baum-panel.js`. `15-region-*.js`: Regionsdaten. Nicht angefasst: `shell.html` (CSS der Oberfläche, späterer Schritt) und `00*-stil*.js` selbst.
- **Nicht abgedeckt durch Bilder:** die HTML-/SVG-Farben der Oberfläche (`ui`) und seltene Zustände (Baumplatz-Ringe, Auswahlring). Dafür gilt der Textvergleich oben.

**Offene Reste aus 0.17** (klein, bei Gelegenheit): Läuse am Obstbaum rechnen mit festen Tagen statt `seas()`; die Figur trägt den Schlauch nur bei laufender Pumpe, am Wasserhahn allein die Kanne; Info-Text 0.16 nennt noch die alte Anleitung; im halben Handy-Blatt ist nur etwa eine Aufgabenkarte zu sehen; Textspalten der Aufgabenkarten auf dem Handy schmal (fürs Redesign).

### C2c Licht, Nachbearbeitung, Bündeln, Umschalter (erledigt)
- **Schritt 0 Bildvergleich:** `sued-beet-nah` zeigte einmal die Tour-Frage, weil die Tour per `setTimeout(…, 900)` in echter Zeit startet; das Skript wartet jetzt auf sie. `sued-garten-winter` wackelt in manchen Mehrfachläufen um 7 Pixel (Pfeil am Jahresrad) bis 137 (Schrift der Ansichtsknöpfe), auch mit altem Code; Ursache ungeklärt (kein Übergang, kein Zeitgeber, frischer Browser je Szene half nicht). Die Szene maskiert beide Rechtecke (`maske`), maskierte Pixel stehen im Bericht. Neu: `BV_DIR` (anderen Stand ausliefern), `BV_INFO=1` (Zeichenaufrufe je Szene), feste UUIDs für three.js (Textersatz in `three.min.js` beim Laden, die Funktion ist eingefroren): three.js zog UUIDs aus `Math.random`, wer Objekte bündelt, hätte sonst die Zufallsfolge (Teich, Wetter) verschoben. Dadurch Referenzen mit dem Code vor Schritt 2 (`d10fcf1`) neu aufgenommen.
- **Schritt 1 Licht und Nachbearbeitung:** `00g-stil-licht.js`, Gruppen `licht` (toneMapping, ausgabe, pixelMax, antialias, sonneAbstand, Vorschaulicht des Baukastens, `schattenArt` `'blob'|'karte'` mit Kartengröße, Weichheit, Bias, Feld, nah/fern, Bildabstand) und `nach` (an, korn, kornPx, stufen, stufenTief, schattenTon, lichtTon, sonnenFlaeche). Die Stärken und Farben von Himmels- und Sonnenlicht bleiben Rollen in `00-stil.js`. Nachbearbeitung über `THREE.Material.prototype.onBeforeCompile` (Lambert, Phong, Basic, Sprite), nur installiert, wenn `nach.an`; Schattenkarte mit der r128-Korrektur des Bereichstests (`STYLE.schattenFix`), nur mit `schattenArt: 'karte'`. In `klassisch` alles aus, 26 Szenen 0 Pixel.
- **Schritt 2 Bündeln:** gemessen mit `__api.renderInfo()`. Früchte der Obstbäume (bis 36 je Baum) und Ameisen am Stamm (14 je Baum) sind je Baum eine `InstancedMesh`; ist der Baum durchscheinend, zeichnen die Einzelkugeln (Tiefensortierung). Zeichenaufrufe sued-sommer 448 auf 376, sued-garten-sommer 540 auf 467, japan-sommer 417 auf 352 (Handy gleich). Nicht gebündelt: die Pflanzentafeln (je Zelle Sprite und Tafel, zusammen rund 200 Aufrufe: eigene Textur je Zelle, halbtransparent und nach Tiefe sortiert, nur mit Atlas lösbar), Schuppenteile (etwa 25 Quader auf 9 Materialien, zusammenführen brächte rund 16 Aufrufe bei Umbau von Textur und Ausblendung), Kronenballen (Phong, einzeln sichtbar und skaliert). `runde16.spec.js` zählt die Ameisen über die Instanzen. Bildvergleich: alle Szenen 0 Pixel über Toleranz (`sued-regen` und `sued-garten-winter` je 2 Pixel mit 1 bis 2 von 255).
- **Schritt 3 Umschalter:** `STYLE.wahl` liest `?stil=NAME` (und speichert es unter `wachstum-stil` im localStorage, `?stil=aus` löscht) und gewinnt vor `REG.style`; `STYLE.setze(name)` speichert und lädt neu. `__api.setStil(name)`, `__api.stil()`. Keine Oberfläche.
- **Schritt 4 Stil `papier` (vorläufig):** `00h-stil-papier.js`. Überschreibt Rasen (Rosa, Winter Creme, Herbst Gelb), Rand und Weg (Creme), Erde (Schwarz), Himmel, Licht (weißes Licht, Sonne 1, Himmelslicht 0,4), Regen (Blau), Sonnenzeichen (Gelb), Kompass, dazu Papierkorn, drei Flächenstufen, Schattenkarte. `paket` im Stil überstimmt Boden und Szene des Regionspakets (`regF`). Alles andere erbt `klassisch`; die Palette für Pflanzen, Bauten, Figuren folgt in C3. `node stil/bildvergleich.js aufnehmen [Name] --stil papier` schreibt nach `tests/stil/bildvergleich/papier/` (Dokumentation, kein strenger Vergleich). Bogen `docs/stil/c2c-vorher-nachher.jpg`.
- **Zweifelhaft:** Pflanzentafeln, Tiere und Figuren sind unbeleuchtete Bilder und nehmen Palette und Licht nicht an (kein Korn auf Tafeln außer Sprites); Phong-Kronen werfen Schatten, tönen aber nur nach Fläche; Schatten ohne Alpha-Test (Tafeln werfen keinen); Karte wird jedes Bild neu gezeichnet (`karteAlle` 1), auf dem Handy zu teuer, später statisch; Obstbaum-Laub dunkel gegen den rosa Rasen.

### C3-1 Palette aus Farbrollen (erledigt)
- **Architektur (`00-stil.js`):** `STYLE.paletten` = benannte Paletten, je eine flache Tabelle Rolle -> Farbe. Ein Stil nennt seine Palette (`palette: 'papier'`, auch eine Liste). Gruppenwerte und Top-Rollen eines Stils dürfen **Verweise** statt Literale tragen: Zeichenketten mit `@`. Syntax: `@Rolle`, `@Rolle.d` / `@Rolle.l` (dunkle / helle Stufe), `@Rolle/0.4` (mit Deckkraft, ergibt `rgba(...)`), Endung `#` = Zahl 0xRRGGBB (Materialfarben), Endung `%` = Text `r,g,b`. Stufen: steht `Rolle.d` in keiner Palette, wird sie wie in den Mockups gemischt (`.d` 32 % zu #4a2f52, `.l` 30 % zu #fff6e0); ein ausdrücklicher Eintrag (etwa `Sd`) gewinnt. `STYLE.g(gruppe)` und `STYLE.c(name)` lösen Verweise über die aktive Palette auf (Zwischenspeicher je Stil und Gruppe, `STYLE._leeren()`), `STYLE.paket()` ebenso für Boden und Szene des Pakets. „klassisch“ bleibt bei Literalen und liefert unverändert dieselben Objekte.
- **Schichten:** `STYLE.palette.ueber(name oder Liste)` legt Paletten obenauf (letzte gewinnt, je Rolle; abgeleitete Stufen folgen der überschriebenen Rolle), `STYLE.palette.ohne()` entfernt sie. Gedacht für Jahreszeit, Tageszeit, Wetter, Region. Noch nicht benutzt. **Wichtig:** Gruppen werden beim Laden der Module gelesen (`const PFLC = STYLE.g(...)`); Schichten müssen vor dem Laden stehen. Wechsel im laufenden Spiel verlangt später, dass Verbraucher lazy lesen. Dafür muss der Stil früh feststehen: `00h-stil-papier.js` setzt `STYLE.akt` aus `?stil=` schon beim Laden (vorher erst in `15-region.js`, zu spät für alle Gruppen; ein Stil, der nur über `REG.style` gewählt wird, wirkt deshalb erst für Top-Rollen und Paket, nicht für Gruppen).
- **Palette papier:** 66 Rollen (Hex und Rollenliste in `tests/stil/papier-zuordnung.json`, Abschnitt `rollen`): Grundrollen aus dem Regelwerk (R, G, Y, B, K, C, P, S, Sd, Bh, Bu, Weiss), Ergänzungen (Or, Li, Grau, Teal, Oliv, Gf, Wein, Haut4 bis Haut6), Rasen (Rasen, RasenFruehling/-Sommer/-Herbst/-Duerr/-Winter, RasenRand), Weg, Erde (**rosa** #c8727f, etwas tiefer als das Mockup-Rosa #d98d96, das als ErdeTrocken bleibt; Erde2 fürs Schachbrett, ErdeNass), Holz (HolzD, HolzL), Stein, Wand, Dach, DachZiegel, Metall, Glas, Wasser, Himmel, Nacht, Laub (LaubD, LaubL, LaubJung, LaubHerbst1/2), Blüten (BlueteRosa, -Weiss, -Gelb, -Lila, -Blau, -Rot), Früchte (FruchtRot, -Orange, -Gelb, -Gruen, -Violett). Rasen ist grün und heller als das Laub, Erde rosa (Entscheidung David).
- **Zuordnung als Daten:** `tests/stil/papier-zuordnung.py` liest die Gruppen von „klassisch“ (über Node), ordnet jede Farbe einer Rolle zu und schreibt `prototype/src/js/00i-papier-gruppen.js` (Palette und Gruppen `pflanzen obst beet tiere getier haustiere figuren bauten szene moebel`, 901 Farbwerte). Ablauf je Farbe: 1. Regel aus `regeln` im JSON (Pfad als Regex, Bedeutung zuerst; Wert eine Rolle oder ein ganzer Teilbaum), 2. sonst die nächste Rolle im Lab-Raum (mit `.d`/`.l` der Grundrollen), 3. in Mengen aus `eindeutig` bekommt jede Farbe eine eigene Rolle (Kulturen, Kleidung, Einfassungssteine, Mäntel, Laubhaufen), reines Weiß bleibt `Weiss`. `literal` nennt Werte, die Rechenwerte und keine Farben sind (`ohneTon` u. a.). `--vorschlag` zeigt die Wahl, `--kontrast` die WCAG-Tabelle. Gruppe `ui` bleibt klassisch (UI-Umbau ist ein eigener Schritt), `licht` und `nach` haben keine Farben.
- **Prüfung:** klassisch, alle 26 Szenen 0 Pixel über Toleranz (nur `sued-regen` zwei Pixel mit 2/255 wie vorher); `vergleich-sued.json` unverändert. Papier: alle 26 Bilder angesehen, `docs/stil/c3-1-vorher-nachher.jpg` (klassisch | papier C2c | papier jetzt). Gefunden und behoben: Schachbrett der Erde zu hart (eigener zweiter Ton Erde2), Katzen und Hunde mit weißem Fell verloren Fellton und Schattierung (eigene Rollen je Fellteil), Pflanzenblätter zu hell gegen rosa Erde (dunkles Laub statt G.l), Weg gegen Rasen zu schwach (Weg heller), Rasen wirkte beleuchtet fast cremeweiß (Rasen #8cc84c, Sommer deutlich grün).
- **Kontrast (WCAG, Sollfarben unbeleuchtet, `--kontrast`):** Erde/Rasen klassisch 3,78, papier 1,70 (Farbton trägt, Helligkeit schwach: bewusst rosa Erde auf grünem Rasen); Blatt/Erde 1,94 | 1,90 (dunkles Blatt 1,26 | 2,41); Weg/Rasen 1,20 | 1,80; Erde/Weg 4,54 | 3,05; Hose der Figur/Rasen 5,10 | 3,78.
- **Weiter unbeleuchtet:** Pflanzentafeln, Tiere und Figuren sind Bilder ohne Licht (Teil von C3 Licht), hier nur Farben.

## Etappe 4: Weltkarte und Meine Gärten (D3, R8, A3)
**Status:** wartet auf Etappe 3. Braucht den neuen Look für die Weltkarte. Die Regionsnamen in Landessprache stehen in `11-roadmap.md` (D3).

## Etappe 5: Ligurien (1990er)
**Status:** wartet auf Etappe 4. Das Dossier liegt vor (`docs/regionen/ligurien.txt`). Vor dem Einbau: Klima mit heutigen Normalwerten (E11), Sprechblasen auf Italienisch (E9), Abflussbeiwert der Dachziegel (80 %), Wasserquellen für Ligurien (A4), Pause Mokka (A5).

## Etappe 6: Japan, Tōhoku (1980er)
**Status:** wartet auf Etappe 5. Das Dossier liegt vor (`docs/regionen/tohoku.txt`). Offen: **Wasserquellen in den 1980ern** (Eimer und Handpumpe passen eher zur Vorkriegszeit; Vorschlag: Wasserhahn als Standard). Sprechblase 2 („梅雨まだかな。“ → „梅雨明けまだかな。“) wird bei der sprachlichen Korrektur geändert.

## Etappe 7: Island (2030)
**Status:** wartet auf Etappe 6. Das Dossier liegt vor (`docs/regionen/island.txt`), mit vielen Lücken bei Kulturen und Schädlingen (siehe `docs/regionen/README.md`). Braucht Ersatzwerte aus Süd, als solche gekennzeichnet.

## Etappe 8: New York, Community Garden (1970er)
**Status:** wartet auf Etappe 7. Recherche-Prompt liegt vor, **Dossier fehlt**. Offen: Szenario oder Region, Sprache Englisch oder Spanisch, Umgang mit Hydranten.

## Etappe 9: Levante, Klostergarten (Mittelalter)
**Status:** wartet auf Etappe 8. Dossier liegt vor (`docs/regionen/levante.txt`). Offen (bewusst zurückgestellt): Standort, Niederschlagsreihe Homs, Schriftbild, Umfang der Liturgie; Belegspalte und Quellen nachzuarbeiten; arabische Sätze durch Redaktion prüfen.

### C3-2 Palette nachgestimmt, Licht auf Bildtafeln (erledigt)
- **Palette (Teil A):** Rasen gedämpftes Salbeigrün `#9db57a` (Sommer gleich), Frühling `#abc486`, Herbst warmes Stroh `#cbaf6a`, dürr `#cfc07f`, Winter `#e0e2cf`; Erde bleibt `#c8727f`. Ligurien: der rosa „Teller“ unter der Trockenmauer war der Erdstreifen der Einfassung (Erdfarbe des Bodens). Neuer Stilwert `bauten.kantenSockel` (klassisch `null` = Erde, papier `@SteinD`, über `zusatz` in `papier-zuordnung.json`). Kontrast `--kontrast` um Baumlaub/Rasen erweitert (Laub 2,18, LaubD 2,88, beide über 1,6).
- **Tafeln im Licht (Teil B, nur papier, `nach.brett`):** `STYLE.brett(objekt, opt)` (00g) markiert Sprites (Pflanzen, Igel, Bienen, Marienkäfer) und senkrechte Flächen (Figur, `mkFlat`-Tiere) als Tafel. Im Material (`onBeforeCompile`) bekommt die Tafel eine feste Normale nach oben: Helligkeit folgt der Sonnenhöhe in denselben Stufen wie die Flächen (sanft: `brettStufen` 0,7), Lichtfarbe und Abendton wie der Boden (`uLit`), Mindesthelle `brettBoden` 0,2 gegen schwarze Pflanzen bei Nacht. Schattenempfang: am Fußpunkt der Tafel (etwas zur Sonne versetzt) wird die Schattenkarte gelesen (5 Abtastungen), Stärke `brettSchatten` 0,6.
- **Schattenwurf:** je werfende Tafel ein unsichtbarer Schattenwerfer (Fläche auf Ebene 1 mit `customDepthMaterial`, Bild und `alphaTest`). Er steht zur Sonne, nicht zur Kamera, der Schatten dreht also nicht mit der Ansicht. three.js prüft die Ebenen der Hauptkamera, darum schaltet `karteAn` Ebene 1 nur während des Schattenzeichnens zu. Werfen: Pflanzen, Igel, Figur, Tiere ab 0,3 m Breite (Katze, Hund) am Boden; Flieger, Bienen, kleine Tiere nicht.
- **Karte nur bei Änderung:** `karteTick` zeichnet neu bei (1) Sonne um mehr als `karteSonne` (0,003 rad) bewegt oder Hoch/Tief gewechselt, (2) Körper der Szene geändert (Hash über Zahl, Lage, Größe der werfenden Körper), (3) Pflanzentafel geändert (Bild, Größe, Lage), (4) bewegte Tafeln (Figur, Katze, Hund), höchstens alle `karteWeich` = 4 Bilder, (5) Rückfall alle `karteAlle` = 90 Bilder. `__api.stilInfo()` und `__api.messe(n)` messen das.
- **Messung (Pixel 7, swiftshader, 120 Bilder im Ruhezustand):** vorher Karte in 120 von 120 Bildern, 72 bis 74 ms je Bild; jetzt 1 bis 2 von 120, 63 bis 65 ms (386 Zeichenaufrufe, 6758 Dreiecke, wie vorher). Auf echter GPU ist der Gewinn größer als im Software-Renderer.
- **Prüfung:** klassisch `vergleichen` alle 26 Szenen 0 Pixel (auch `sued-regen`); `vergleich-sued.json` unverändert; Specs garten, regionen, mobil, runde14, tiere, runde16 (`--workers=2`) 62 von 62 grün. Papier: alle 26 Bilder neu und angesehen, `docs/stil/c3-2-vorher-nachher.jpg` (papier C3-1 | papier jetzt). Offen: Pflanzen empfangen Schatten nur als ein Wert am Fußpunkt (ganze Tafel gleich), Pflanzenschatten auf der Erde sind in der Isoansicht schwach (liegen meist unter den Pflanzen).

### C3-3 Gärtnerin als Vektorpuppe (erledigt)
- **Nur papier** (Stilwert `puppeAn`); `klassisch` behält die Sprite-Gärtnerin, `vergleichen` zeigt 0 Pixel Abweichung. Besucher und Nachbarn bleiben Sprites (offen).
- **Datenfluss:** Mockup `docs/stil/c1-varianten/varianten.html` (hier wird die Puppe weiter bearbeitet: PUP, OFF, PIV, ORD, JP, PJ, FACE, KLEID) -> `tests/stil/kleidung.py` schreibt die Kleidungsstücke (Regeln in `kleidung.json`) in den KLEID-Block des Mockups -> `tests/stil/puppe-export.py` erzeugt `prototype/src/js/00j-puppe-daten.js` (`PUPPE_D`, dazu die Farbrollen aus `puppe-rollen.json` für klassisch und papier; `--pruefen` vergleicht Datei und Mockup) -> Spiel. Farbrollen laufen über die aktive Palette (`@Rolle`); Haut und Haarfarbe kommen aus der Figurenwahl (`st.chr`).
- **Laufzeit:** `64b-puppe.js` (`PUPPE`, `puppeStep`). Je Ansicht (f, q, s, qb, b; Spiegelung über das Vorzeichen des Winkels) einmal Netze aus den Pfaden (ShapeGeometry), Gelenke als Gruppen, Ellbogen mit Schnittebenen, Ansicht aus Kamerawinkel gegen Blickrichtung (`MV`). Licht wie Tafeln in papier (Normale nach oben, `STYLE.brettMat`, Schatten am Fußpunkt), Schatten über Werfer auf Ebene 1 zur Sonne, Auswahl per Strahl über die Gruppe (`91b-rast.js`). Gesicht: blinzeln, froh, müde, überrascht (`o`), konzentriert (`konz`). Bei Fehler fällt das Spiel auf das Sprite zurück.
- **Posentabelle `POSEN`** (Schlüsselbilder aus Gelenkwinkeln, Zeit 0 bis 1, Dauer T, Schleife, Beine `hocke`/`sitz`, Requisit, je Ansicht Ersatzwerte `ans`): idle (Atmen, Blinzeln), gehen (Schritt an die Strecke gekoppelt), water (Kanne), dig (Spaten), rake (Rechen), hocke, saeen (Samentüte), jaeten, ernte (Korb), climb, reach, sit, look, phone, scrape, stretch, winken, ueberrascht, wischen. `AKTION` ordnet Arbeiten Posen zu (plant: saeen, clear/poop/leaf/slug/pile: jaeten, harvest: ernte), `HALT` die Haltungen der Sprite-Figur (walk: gehen, kneel: hocke, basket: ernte …). Übergang 0,25 s. Requisiten (`PROPS`: kanne, spaten, gabel, rechen, korb, samen, handy, becher, brot, duese) sind einfache Regelformen mit Farbrollen.
- **Neue Handlung:** ein Eintrag in `POSEN` (Winkel je Gelenk als Schlüsselbilder) und, wenn das Spiel sie auslösen soll, ein Eintrag in `AKTION` (nach `what`) oder `HALT` (nach Haltung). Ansehen mit `__api.puppe({ pose, u, a, x, z })`, Blatt mit `tests/stil/c3-3-puppe-bilder.js` und `.py`.
- **Kleidung** aus `st.chr`/Wetter (`kleidFuer`): Sommer Hemd und kurze Hose, Latzhose (nicht bei Hitze), Strohhut bei Sonne, Mütze, Kappe, Kapuze; Mantel und Schal bei Kälte und Schnee, Regenjacke mit Kapuze bei Regen, Gummistiefel. Stücke kommen als Teile je Ansicht aus `kleidung.json`.
- **Haken:** `__api.puppe`, `puppeScreen`, `puppeInfo` (ohne Aufruf ohne Wirkung).
- **Bildkosten (Pixel 7, swiftshader, 120 Bilder, Gärtnerin im Cozy-Modus):** Sprite 85 bis 90 ms, Puppe 90 bis 95 ms je Bild (396 gegen 438 Aufrufe, 27 700 gegen 40 200 Dreiecke); die Schattenkarte wird nur bei Bewegung neu gezeichnet. Auf echter GPU kaum messbar.
- **Bilder:** `docs/stil/c3-3-posen.jpg` (jede Pose in fünf Ansichten, Kleidung), `docs/stil/c3-3-vorher-nachher.jpg` (papier C3-2 gegen jetzt, Cozy-Modus mit `BV_COZY=1 node stil/bildvergleich.js aufnehmen --stil papier`).
- **Prüfung:** klassisch `vergleichen` 26 Szenen 0 Pixel (bekannte 2 Pixel bei `sued-regen`, maskierte Fläche bei `sued-garten-winter`); `vergleich-sued.json` unverändert; Specs cozy, etappe1/2/2b, garten, mobil (104) und regionen, runde9 bis 16, spass, tiere, treffer (100) grün mit `--workers=2`.
- **Offen:** Besucher und Nachbarn als Sprites; Frisur, Oberteil- und Hosenfarbe der Figurenwahl nicht abgebildet (nur Haut und Haar); Hocke, Sitzen, Strecken und Spatenstiel seit C3-3b ausgebessert (Reste dort); Schirm, Mäher, Leiter, Vlies, Kasten, Schlauch bleiben Sprites; Kranz und Handschuhe fehlen; winken und überrascht löst das Spiel noch nicht aus.

### C3-3b Posen ausgebessert (erledigt)
- **Hocke, jäten, säen (`64b-puppe.js`):** von vorn und hinten (`beine` bei `hocke`) Hüfte ±0,9 und Knie ∓1,0 statt ±0,55 (Knie nach außen, Schienbeine fast senkrecht, Füße am Boden); `ans` je Ansicht f/b setzt Taille und Hals auf fast 0 (Beugen in der Bildebene kippte den Rumpf seitlich) und hängt die Arme locker zwischen die Knie; qb mit flacherer Vorneigung (Taille −0,3, Hals 0), damit der Hut nicht zum Boden kippt.
- **Sitzen:** Beckenhöhe `dy` 270 -> 248 (Gesäß auf dem Boden, Beine lagen darunter); von vorn und hinten Schneidersitz (Hüfte ±1,1, Knie ∓2,3, `dy` 232) statt Beine im Boden; Arme in qb/b angelegt statt abstehend.
- **Arme:** stretch (Schulter 2,5, Ellbogen 0,5 statt gestreckter 2,8) und climb (Schulter 2,45 und 2,1, Ellbogen 0,4) im Bogen; ernte: rechter Arm stärker gebeugt (Ellbogen −0,9 bis −1,0).
- **Spatenstiel von hinten:** `STIEL` verschiebt Spaten und Gabel in qb und b (Blatt-Pixel, 190 / −70), so sitzt der Griff in der Hand und das Blatt steht am Boden; der Rechen blieb unverändert (saß schon an der Hand).
- **Bilder:** `docs/stil/c3-3-posen.jpg` neu, `docs/stil/c3-3b-vorher-nachher.jpg` (je Pose alt aus 3caea5f oben, neu darunter).
- **Reste:** Sitzen von vorn und hinten bleibt eine Näherung (Beine lassen sich nur in der Bildebene drehen, kein Verkürzen); die Hocke in q und qb ist nur mäßig tief; ernte zeigt den Korb weiter nur am Arm hängend ohne eigene Schlaufe; Spatenblatt in b steht knapp über dem Boden.

## Etappe 10 ff.: Später
Kenia (Einordnung offen), dann Kerala, Costa Rica, Brasilien, Kanada. Keine Aufträge vor Etappe 9.

---

## Was ich von dir brauche
- Dein **Go** für Etappe 1.
- Nichts sonst für Etappe 1. Alle Entscheidungen, die Etappe 1 betreffen, sind gefallen.
