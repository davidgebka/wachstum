# Stil (Etappe 3): Sammlung zu C1

Stand 20.12. **Überarbeitung der Entscheidung (20.12., `docs/11-roadmap.md`, Etappe 3b / E14–E18):**
- Basis ist jetzt die **Hybrid-Architektur: 3D-Siebdruck-Welt (Variante 13, eine kühle Überdruck-Schattenfarbe) + nativ neu gebaute, kantenlose 2D-Vektortafeln** (Schwerpunkt: ausdrucksstarke Figuren-Puppe mit voller Garderobe, Gesichtern & Bärten auf dem Niveau von `entwuerfe/garderobe-extern.jpg` und `gaertnerin-extern-gesichter.jpg`; danach Pflanzen & Tiere).
- **Bäume & Hecken** kehren als klares, mattes **Low-Poly-3D** zurück (keine gestreckten Karten, kein Trägerschatten-Versatz).
- **`Papierkante` komplett aus**; reine Trennung über Flächenkontrast und Schatten.
- **Rollenpalette flexibel:** ca. **8–12 Druckfarben + 1 kühle Überdruck-Schattenfarbe** (keine hartcodierte Größe oder Farbe; Startentwurf mit hohem Erde/Rasen-Kontrast).
- **Alles regional erweiterbar, nichts hartcodieren (E18):** Gegenstände, Architektur, Paletten, Figuren-Anpassung (Frisuren, Bärte, Hüte, Kleidung), Tiere, Pflanzen und Kulissen sind datengetriebene Kataloge je Region.
- **`klassisch` wird archiviert** (`archive/klassisch`); **UI** folgt erst, wenn die 3D/2D-Gartenwelt steht.

*(Vorheriger Stand 19.12.:)* C1 ist fertig. **Damalige Entscheidung:** Basis ist Variante 12, Papierschnitt leicht schattiert (Detailgrad wie 12; die Detailstufen 14 und 15 bleiben als spätere Option, die Stil-Schicht soll einen Detailgrad als Parameter vorsehen) (`c1-varianten/`, strenge Palette aus fünf Farben, Flächen in drei sanften Stufen nach Sonnenrichtung, weiche Schlagschatten nach echtem Sonnenstand). Der Weg dahin: M gefiel aus dem ersten Satz am besten, aus zehn weit gestreuten Varianten Papierschnitt (1), dann mit Schatten 12.

## Was es gibt
| Ordner | Was | Formen |
|---|---|---|
| `vorbilder/` | Davids Inspirationsbilder (1–13, mit Einordnung) | – |
| `c1/` | Richtungen **A** Papier und Gouache, **B** Comic mit Kantenlinien, **C** Ebenen-Diorama, dazu **heute**. Ein Überzug zur Laufzeit auf das echte Spiel (`tests/stil/stile.js`), das Spiel selbst bleibt unverändert. Bögen: `c1/blatt-desktop.jpg`, `c1/blatt-handy.jpg` | heutige Formen |
| `c1-varianten/` | **Zehn weit gestreute Varianten** nach Davids Wunsch (nach der Wahl von M): Papierschnitt, Siebdruck, Volkskunst-Muster, Architekturzeichnung, Comic-Tusche, Dunst, Holzschnitt am Abend, Zedern und Schatten, Aquarell, Blaudruck. Stil-Maschine `c1-varianten/varianten.html`. Bögen: `c1-varianten/blatt-desktop.jpg`, `blatt-handy.jpg` | neue Formen wie M |
| `c1-eigen/` | **M** Mischform (A mit Abendlicht aus C) und **D** Holzschnitt (nach den Shin-hanga-Vorbildern 8–10). Eigenständige Szene `c1-eigen/szene.html`. Bogen: `c1-eigen/blatt.jpg` | neue Formen: 3D-Pflanzen, Ballenkronen, Platte mit Erdschichten |

Neu erzeugen (aus `tests/`, vorher `npm ci`): `node stil/c1-mockups.js` und `node stil/c1-eigen-bilder.js`. Live-Seite für das Handy: `python3 stil/c1-live.py <ziel.html>` (Spiel mit Stilumschalter und Bildratenanzeige). `c1-eigen/szene.html` lässt sich direkt öffnen.

## Regelwerk Figuren und Dinge

Verbindlich für Figuren, Tiere, Werkzeug und Möbel: [`regelwerk.md`](regelwerk.md). Es umfasst Farbrollen, Formsprache, Ansichten, Gelenkstandard, Bewegungen, Gesichter, den Ablauf von Prompt bis Spiel und die Prüfungen. Referenz ist die Gärtnerin in den Varianten 22 und 23.

## Plan: Farben nach Region, Jahreszeit, Wetter und Tageszeit (19.12., mit David)
Grundregel: **In jedem Moment genau fünf Farben, aber welche fünf, hängt von Region, Jahreszeit, Wetter und Tageszeit ab.** Die vier Achsen haben verschiedene Aufgaben, in dieser Reihenfolge:
1. **Region wählt die Grundpalette** (stärkster Hebel, `REG.style`). Süd wie Variante 12 (Rosa, Creme, Grün, Rot, Schwarz); Ligurien etwa Ocker, Terrakotta, Oliv, Meerblau, Tinte; Japan etwa Indigo, Papierweiß, Moosgrün, Zinnober, Tusche.
2. **Jahreszeit tauscht Farben innerhalb der Region**, die Rollen bleiben: Frühling helleres Grün und Blüte als Akzent, Sommer die Grundpalette, Herbst Laub in Akzentrot und Ocker, Winter kahle Bäume und Boden gegen Creme (Schnee, Reif). Von Hand gewählt: vier Fassungen je Region (4 × 5 Farben).
3. **Wetter verändert Kontrast und Schatten** (gerechnet): Sonne harte Schatten; bewölkt keine Schlagschatten und gedämpfte Farben (stimmt auch mechanisch, ohne direkte Sonne keine Sonnenstunden); Regen dunkler, kühler, nasse Erde; Nebel verblasst mit der Entfernung zur Papierfarbe.
4. **Tageszeit verändert das Licht, nicht die Palette** (gerechnet, stufenlos nach echtem Sonnenstand): morgens warm und blass, mittags neutral, abends Schatten violett und Lichter orange, nachts eine dunkle Fassung der Palette in Blau mit Fenster und Laterne als Akzent.

Von Hand gewählt werden nur die Paletten je Region und Jahreszeit (etwa 20 Farben je Region), alles andere sind Regeln der Stil-Schicht. **Prüfregel:** Erde gegen Rasen und Schatten bei Sonne müssen in jeder Kombination lesbar bleiben; ein Test misst das für alle Kombinationen (wie in C1). Nächster Schritt dazu: Regler für Jahreszeit, Tageszeit und Wetter in `c1-varianten/varianten.html` mit einem ersten Wurf der vier Süd-Paletten, danach das Stilblatt.

## Prüfkriterien im Überblick
Erde gegen Rasen ist im gerenderten Bild gemessen, Pflanzen ausgeblendet (WCAG-Kontrast). Renderzeit: Software-Rendering (SwiftShader), deshalb nur als Faktor zu „heute“ aussagekräftig. Echte Werte vom Handy über die Live-Seiten.

| Richtung | Erde/Rasen Mittag / Abend | Pflanze/Erde Mittag | Renderzeit-Faktor | Stimmung gegenüber den Vorbildern |
|---|---|---|---|---|
| heute | 1,5 / 1,1 | 5,0 | 1 | kühl-hell, Abend fast schwarz |
| A Papier, Gouache | 4,7 / 4,2 | 2,1 | ~3 | nah an 11, 12 und den PSTR-Drucken; am Abend matt |
| B Comic | 6,0 / 5,6 | 2,0 | ~3,5 | nah an 13 und Chants; plakativ, Abendhimmel laut |
| C Diorama | 4,4 / 7,8 | 2,0 | ~5 | Abend wie Mutazione (06); Mittag blass, Nebel leert den Rand |
| M Mischform (neue Formen) | 7,1 / 3,9 | – | – (eigene Szene) | Mittag wie 12, Abend mit Dunst, Fensterschein, Glühwürmchen |
| D Holzschnitt (neue Formen) | 7,2 / 3,7 | – | – (eigene Szene) | Kronen im Abendlicht wie 08, Bokashi-Himmel wie 09/10 |

Befunde:
- Erde gegen Rasen ist in allen neuen Richtungen gelöst (heute 1,1 bis 2,1, neu 3,7 bis 7,8). Ausschlaggebend sind dunklere Erde, hellerer Rasen und eine helle Beeteinfassung.
- **Pflanze gegen Erde** fällt im Überzug auf etwa 2 (heute 5). Die Pflanzen sind heute unbeleuchtete Bildtafeln und nehmen Palette und Licht nicht an. Die 3D-Pflanzen in `c1-eigen` lösen das, weil sie Licht und Schatten bekommen.
- Die Kosten machen vor allem Schatten (PCF), Körnung und große halbtransparente Flächen (Nebel in C). Zeichenaufrufe und Dreiecke bleiben fast gleich (B +25 % durch die Linien).

## Engine: genügt three.js für den Look?
Kurz: **Ja, ein Wechsel der Engine ist nicht nötig.** Alle Richtungen brauchen matte Farbflächen, farbige Schatten, Nebel, Körnung und wenige Partikel. Das ist in three.js günstig zu haben, und beide Mockup-Sätze zeigen es schon mit r128. Ein Wechsel zu Godot (Web-Export mit großem WASM-Paket, langsamer Start auf dem Handy) oder Babylon (ähnliche Klasse wie three.js) brächte keinen Gewinn und kostete den ganzen Szene-Code.

Grundlegend ändern sollten wir aber vier Dinge. Sie gehören in C2 und C3:
1. **Bild nur bei Bedarf zeichnen.** Heute läuft jedes Bild die ganze Spiellogik und ein volles Rendern, auch wenn nichts sich bewegt (`99-start.js`, Schleife). Ruhezustand mit niedriger Bildrate oder Rendern nur bei Änderung spart auf dem Handy mehr als jede Stilwahl.
2. **Schatten statisch.** Die Szene steht meist still: `shadowMap.autoUpdate = false`, neu nur bei Sonnenstand, Bau oder Wachstum. Dann kosten Schatten fast nichts.
3. **Pflanzen beleuchtbar machen.** Entweder die Bildtafeln auf beleuchtetes Material mit `alphaTest` umstellen (kleiner Schritt), oder Low-Poly-3D-Pflanzen als `InstancedMesh` je Art und Stadium (größerer Schritt, so in `c1-eigen`). Ohne das trägt kein Stil am Abend.
4. **Eine Materialfabrik mit Shader-Zusatz.** Farbstimmung, farbige Schatten und Körnung über `onBeforeCompile` an einer Stelle, das ist in beiden Mockups erprobt. Genau das ist der Haken für das Paket `STYLE` in C2. **Pflicht dabei:** den Schatten-Bereichstest von r128 ersetzen (`bvec4`/`all()` in `shadowmap_pars_fragment` durch einfache Vergleiche). Ohne das fehlen auf manchen Handys alle Schatten (gefunden an Davids Handy, siehe `c1-varianten/README.md`). Gleiche Teile (Zaun, Einfassung, Gras, Latten) bündeln (Instanzen oder zusammengeführte Geometrie), damit die Zeichenaufrufe nicht mit dem Detail wachsen.

Offen zur Entscheidung, nicht dringend: **three.js r128 aktualisieren.** Vorteile sind richtiges Farbmanagement und Tone-Mapping, `BatchedMesh` und später WebGPU. Kosten: Ab r160 gibt es nur noch Module (`build.py` müsste three.js als Modul einbetten), und die Lichtstärken haben seit r155 neue Einheiten (alle Lichter neu einstellen). Ein sinnvoller Zeitpunkt wäre erst nach C3, wenn das alte Aussehen nicht mehr bewahrt werden muss. Für die Richtungen A bis D reicht r128.

Stand C2b-1: Das Stil-Paket `STYLE` (Szene und Licht) steht in `prototype/src/js/00-stil.js`, siehe „C2b-1 Stil-Paket: Szene und Licht (erledigt)“ in `docs/auftraege/README.md`. Die Gruppen liegen in `00a-stil-pflanzen.js` (pflanzen, obst, beet), `00b-stil-tiere.js` (tiere, getier, haustiere), `00c-stil-figuren.js` (figuren), `00d-stil-bauten.js` (bauten, szene), `00e-stil-moebel.js` (moebel) und `00f-stil-ui.js` (ui); siehe „C2b-3“ dort.

Stand C2c: Licht und Nachbearbeitung stehen als Stilwerte in `00g-stil-licht.js` (Gruppen `licht`, `nach`), Gleiches (Früchte, Ameisen) ist gebündelt, der Stil wird über `?stil=NAME` oder `__api.setStil` gewählt, und der vorläufige Stil `papier` (`00h-stil-papier.js`) zeigt Papierkorn, Flächenstufen und weiche Schatten auf klassischen Formen. Bilder: `c2c-vorher-nachher.jpg`, `tests/stil/bildvergleich/papier/`. Einzelheiten in `docs/auftraege/README.md`, Abschnitt C2c.

Stand C3-1: Farbrollen und Paletten (`STYLE.paletten`, Verweise `@Rolle`, Schichten mit `STYLE.palette.ueber`), die Palette `papier` und die Zuordnung aller Gruppen als Daten (`tests/stil/papier-zuordnung.json`, `.py`, erzeugt `00i-papier-gruppen.js`). Bilder: `c3-1-vorher-nachher.jpg`. Einzelheiten in `docs/auftraege/README.md`, Abschnitt C3-1.

Stand C3-3: Die Gärtnerin ist in papier eine Vektorpuppe (`64b-puppe.js`, Daten `00j-puppe-daten.js` aus dem Mockup über `tests/stil/puppe-export.py`), Posen als Tabelle, Kleidung nach Spielzustand. Bilder: `c3-3-posen.jpg`, `c3-3-vorher-nachher.jpg`. Einzelheiten in `docs/auftraege/README.md`, Abschnitt C3-3.
