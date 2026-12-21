# 11 – Roadmap (Gesamtplan ab 17. Dezember)

Stand: 17. Dezember 2026, Nachtrag 20. Dezember (Etappe 3b neu ausgerichtet: Hybrid 3D-Siebdruck + nativer 2D-Neubau, `klassisch` archiviert, Fokus Figuren-Puppe), Nachtrag 21. Dezember (neue Ausgangslage: v0.19 + Bézier-Hybrid-Gärtnerin; **Etappe 3c** vor der Weltkarte eingeschoben: Stil-Kodifizierung & Papier-Puppen-Tiere). Diese Roadmap löst `09-roadmap.md` als Arbeitsplan ab. Sie fasst zusammen:
- die offenen Phasen aus `09-roadmap.md`: 8 Interface-Review, 9 Regionen, 10 Nutztiere, „Für später“, Daten prüfen;
- den Regionen-Umbau aus `10-regionen-umbau.md` (R0–R9, Stand nach R7);
- die neue Liste vom 17. Dezember: Bugs, Defaults, Modi, Tutorial, Weltkarte, neue Regionenauswahl;
- das neue Vorhaben **visuelles Umstyling der Spielgrafik**.

`09` und `10` bleiben als Nachschlagewerk für Details, Quellen und Entscheidungen.

---

## Überblick: vier Spuren

| Spur | Inhalt | Umfang | Wer arbeitet daran |
|---|---|---|---|
| **A – Pflege** | Bugs, Standardwerte, kleine Erweiterungen | klein | Sonnet (genaue Aufträge), Prüfung durch Opus |
| **B – Regionen** | Regionen-Umbau zu Ende führen, dann Inhalte je Region und neue Szenarien | groß | Simulation: Sonnet; Architektur: Opus |
| **C – Spielgrafik** | Stil-Schicht für die 3D-Szene, dann der neue Look | groß | Look-Studie und Architektur: Opus; Umbau Objekt für Objekt: Sonnet |
| **D – Bedienung** | Modi und Komplexität, Interface-Review, Weltkarte, Tutorial | mittel bis groß | Opus (Konzept), Sonnet (Umsetzung) |

Später kommen dazu: Nutztiere, Frühbeet und Gewächshaus, Saatgut in verschiedenen Formen.

### Reihenfolge in Etappen (entschieden am 17.12.)

Grundsatz: **erst Fixes, dann Tutorial, dann Stil, dann Regionen.** Die Regionen kommen **eine nach der anderen**, jede mit eigener Veröffentlichung. Die Weltkarte kommt mit der ersten neuen Region.

| Etappe | Inhalt | Warum an dieser Stelle |
|---|---|---|
| **1** | A1 Bugs, A2 Standardwerte (als Teil des Süd-Pakets), A4 Wasser: erste Erweiterungen (Gartenschlauch, Sprenkler), A5 Pause mit dem Vesper für Süddeutschland | klein, sofort machbar. **Umgesetzt** (Stand in `docs/auftraege/README.md`) |
| **2** | D1 Modi und Komplexität, D4 Tutorial, dazu das Freischalten im Profil (aus R8) | Das Tutorial ist kleiner als der Stil und braucht eine klare Modi-Struktur. Alle Spielenden beginnen in Süddeutschland. **Umgesetzt**: drei Stufen im Profil, Tutorial mit acht Schritten (Stand in `docs/auftraege/README.md`). |
| **2b** | **D2 Interface-Review** (eingeschoben am 18.12.): Bestandsaufnahme, Doppelungen, Antippen, eine Stelle pro Handgriff, gleiche Wörter | Das Redesign soll auf einer aufgeräumten Bedienung aufbauen, nicht umgekehrt. **Umgesetzt** (A1–A6, B1–B7, C1–C8; Stand in `docs/12-interface-review.md`). Mit 0.16 vom Hauptbranch zusammengeführt als **Version 0.17** (19.12.). |
| **3** | C1 Look-Studie mit Mockups aller drei Richtungen und Entscheidung, C2 Stil-Schicht, C3 neuer Look für Süddeutschland | Danach entstehen alle regionalen Teile gleich im neuen Look. |
| **3b** | **Visuelle Neuausrichtung & Aufräumen** (überarbeitet am 20.12.): `klassisch` archiviert, **3D-Siebdruck-Welt**, flexible **8–12 Rollenfarben + 1 Schattenfarbe**, **nativer 2D-Neubau** (Figuren-Puppe, Pflanzen + E19, Tiere, Vogelscheuche, Randbüschel), F1/F7/F9 und Papier-UI (U1–U4). **Umgesetzt als Version 0.19** (20.12.); offene Feinpunkte in `docs/13-app-review-und-verbesserungen.md`. | Der bisherige Papier-Stil wirkte wie ein Kompromiss aus drei konkurrierenden Bildsprachen. Vor Weltkarte und Regionen ist die Gartenwelt jetzt aus einem Guss gebaut. Details im Abschnitt „Etappe 3b“. |
| **3c** | **Stil-Kodifizierung & Papier-Puppen-Tiere** (eingeschoben am 21.12.): verbindlicher Stil-Vertrag für die Bézier-Hybrid-Gärtnerin (`docs/stil/papier-puppe-stil.md`), automatischer `PUP_KAT`-Kontaktbogen-Test (`tests/puppe-katalog.spec.js`), und datengetriebenes Papier-Puppen-Rig für größere Tiere (`TIER_FORMEN` + `TIER_KAT`: **Hund & Katze** aktiv, Presets für `dackel`, `shiba`, `fuchs`, `kaninchen`). **Umgesetzt (21.12.).** | Sichert den abgenommenen Gärtnerinnen-Stil gegen späteres Auseinanderlaufen im Editor ab und bringt Hund/Katze (sowie spätere Regionstiere) vor Weltkarte & Regionen in dieselbe Bildsprache. Details im Abschnitt „Etappe 3c“. |
| **4** | D3 Weltkarte und „Meine Gärten“, R8 (Kleidung, Ziele, Naturbuch), A3 Deko-Katalog | Die Weltkarte braucht den neuen Look und ist das Tor zur ersten neuen Region. |
| **5** | **Ligurien** als volles Paket → Veröffentlichung | Ligurien ist der Basis am ähnlichsten. |
| **6** | **Japan (Tōhoku)** als volles Paket → Veröffentlichung | |
| **7** | **Island** (Szenario drinnen) → Veröffentlichung | neue Technik: Klima unter Dach, Kunstlicht |
| **8** | **New York, Community Garden** (Szenario, 1970er, Guerilla-Gärtnern) | kulturelle Referenz; Gärtnern ohne eigenes Land. Form noch offen (siehe Zeitebenen) |
| **9** | **Levante, Klostergarten** (Mittelalter) | eigene Zeitebene; Mauern, Zisterne, Recherche steht noch aus |
| **10 ff.** | **Später**: Kenia, dann Kerala, Costa Rica, Brasilien, Kanada (in Klammern) | neue Technik: Kalender nach Regen statt nach Temperatur; Schichten (Kerala) |

Die Simulation einer Region (Klima, Kulturen, Tiere) hängt nicht am Stil. Sie kann deshalb schon während Etappe 3 oder 4 für die nächste Region vorbereitet werden (B1).

Das Tutorial erklärt die Bedienung, das Interface-Review (Etappe 2b) ändert sie danach. Damit das Tutorial das übersteht, verweist es nur auf **Kennungen von Funktionen** („säen“, „gießen“), nicht auf feste Knöpfe. Wird ein Knopf verlegt, zeigt das Tutorial automatisch auf den neuen Ort.

---

## Etappe 3b – Visuelle Neuausrichtung & Aufräumen (überarbeitet am 20.12.)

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

Ligurien und Japan sind bisher ein **Gerüst**. Es ist in keinem Menü wählbar und übernimmt Tiere und Pflanzen noch von Süddeutschland.

### Neue Regionenauswahl (17.12.)
**Kern-Regionen**, jede mit deutlich anderem Spielgefühl:

| Region | Garten | Spielgefühl | Neue Technik |
|---|---|---|---|
| **Süddeutschland** | Stückle / Gütle | gemäßigt, vier Jahreszeiten, das ausgewogene Grundspiel | – (vorhanden) |
| **Japan, Tōhoku** | Katei saien (Inspiration: *Little Forest*) | Regenzeit (Tsuyu), kompakt, langer schneereicher Winter, Einmachen und Vorrat | Schneedecke, Vorräte für den Winter |
| **Ligurien** | Orto / Fasce | mediterran, Steinterrassen, Trockenmauern, Schatten und Wasserknappheit | Wasser als knappe Ressource; Terrassen (siehe E2) |
| **Island** | Gróðurhús | Gewächshaus mit Erdwärme, man spielt **drinnen**, das Wetter draußen ist Kulisse | Innenraum-Szenario: Klima unter Dach, Heizung, Kunstlicht im dunklen Winter |

**Später** (Kenia offen, Kerala und Costa Rica in Klammern):

| Region | Garten | Neue Technik |
|---|---|---|
| Südindien / Kerala | mehrstöckiger Agroforst-Hausgarten | Schichten übereinander: Kokospalme, Bananen, Pfeffer, Gemüse; Lichtmodell mit mehreren Ebenen |
| Kenia | Shamba / Urban Farming | Trockenzeit, Wassertanks, Sackgärten |
| Costa Rica | Huertas caseras | Regen- und Trockenzeit, sehr schnelles Wachstum |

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
| Später | Kenia; Kerala, Costa Rica, Brasilien, Kanada in Klammern | offen | |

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
- **R4b**: Pflanzungen über den Jahreswechsel (Knoblauch, Saubohne, Winterzwiebel, Wintersalat). Wichtig für Ligurien, dort ist der Winter die Hauptsaison.
- **R4c**: immergrüne Obstbäume (Zitrone, Olive) mit Frostgrenze; dazu, dass zu wenig Kälte die Blüte schwächt (bisher treibt der Baum nach mildem Winter nur später aus).
- **Wasserknappheit** (Ligurien): Regentonne und Zisterne mit begrenztem Vorrat, Gießen kostet Wasser, Mulch und Schatten sparen es. Der Wasserhaushalt im Modell ist vorhanden; neu ist der Vorrat als Grenze.

### B2 Ligurien und Japan als volle Pakete (Etappen 5 und 6, nacheinander)
**Ligurien**: Trockenmauer am Rand **und Steinterrassen (Fasce)**. Die Terrassen sind eine Frage der Darstellung, keine neue Spielmechanik. Der Garten bleibt eine Spielfläche: Er liegt auf einer Terrasse, die Trockenmauer ist ihre Kante. Weitere Terrassen ober- und unterhalb mit Oliven, Zitronen und Gemüse bilden die Kulisse bis zum Meer. Wasserlauf, Raster und Platzierung bleiben wie heute.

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

### Später
- **Nutztiere** (Phase 10 aus `09`): Hühner, Laufenten, Ziege, Schaf, je Region andere Rassen.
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

### C1 Look-Studie (Etappe 3; braucht die Inspirationsbilder)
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
- **Schichtung Region ↔ Stil (`REG.scene` / `REG.ground` gegen `STYLE.paket`)**: Heute überstimmt `STYLE.stile.papier.paket` (`00h-stil-papier.js`) die Boden-, Himmel- und Hügelfarben der Region (`hill: null, haze: null`), während `15-region-lig.js` und `15-region-jp.js` noch `style: 'klassisch'` und feste Farbwerte setzen. Vor **W2** und **Etappe 5 (Ligurien)** wird festgelegt, wie regionale Farben als Palettenschicht (`STYLE.palette.ueber(...)`) über `papier` liegen, statt das ganze Paket zu ersetzen.
- **`klassisch` archivieren (20.12., E15)**: `klassisch` wird per Git-Tag (`archive/klassisch`) archiviert und nicht mehr weitergepflegt. Der 0-Pixel-Vergleichsballast entfällt, damit 3D-Geometrie (Bäume, Hecken, Schuppen, Diorama-Platte) und native 2D-Puppen ohne Altlasten umgebaut werden können.
- **Grenzen / Dateigröße**: Das Spiel ist bisher eine einzelne HTML-Datei (`prototype/index.html` liegt bei **1,9 MB**, rund 12.200 Zeilen unminimiertes JS aus ~100 Dateien plus 590 KB `three.min.js`; `papier` startet in Tests schon rund 3 s langsamer). Texturen bleiben also prozedural oder klein, und die Bildrate auf dem Handy muss halten. **Vor Etappe 5** einen kleinen Technik-Schritt einplanen: Minimierung, Auslagerung/Nachladen regionaler Daten und Vektordaten (`00i`–`00k`) oder Auflockern der Ein-Datei-Regel außerhalb von `artifact.html`.

### C3 Neuer Look (Etappe 3)
Schritt für Schritt nach dem Stilblatt, in dieser Reihenfolge:
1. Licht, Himmel und Palette (größte Wirkung, kleinste Arbeit);
2. Boden, Rasen, Wege;
3. Pflanzen;
4. Bäume;
5. Hütte und Objekte;
6. Tiere und Figur;
7. Wetter-Effekte;
8. Hintergrund mit echten Hügeln, Meer und Bambushang (bisher nur Farbverlauf, siehe R7 offen).

**Stand 20.12.**: Schritte 1 bis 6 sind umgesetzt (C3-1 bis C3-8, Version 0.18). Schritt 7 (Wetter) und 8 (Hintergrund) sind nach Etappe 3b gewandert (W1, W2).

Jeder Schritt bringt Vorher-Nachher-Bilder.

---

## Spur D – Bedienung

### D1 Modi und Komplexität (Etappe 2, mit dem Tutorial)
Heute gibt es Planung und Cozy, dazu „Zuschauen“ als Unterform. Das ist gewachsen, nicht geplant. Vorschlag zur Diskussion: **eine Achse „wie viel will ich steuern“** mit drei klar benannten Stufen:
1. **Zuschauen**: Der Garten läuft, die Figur arbeitet allein, man schaut und streichelt.
2. **Gärtnern** (heute Cozy): Man macht die Handgriffe selbst, mit Hinweisen.
3. **Planen** (heute Planung): Beetplan, Prognose, Daten, alle Werkzeuge.

Dazu die Frage, ob die Stufe je Garten oder im Profil gilt. Die Stufen sind zugleich die Grundlage für das Tutorial.

### D2 Interface-Review (Phase 8 aus `09`, Etappe 2b, vor dem Redesign)
Bestandsaufnahme aller Wege zu jedem Handgriff, Doppelungen finden, eine Regel für das Antippen, eine Stelle pro Handgriff, gleiche Wörter. Mit der neuen Modi-Struktur aus D1 als Rahmen.

### D3 Weltkarte und „Meine Gärten“ (R8, Etappe 4)
- **Weltkarte** im Stil des Spiels (nach C3) zur Regionenauswahl: jede Region als kleine Szene oder Vignette, dazu Jahr und Stand des Gartens.
- **Alle geplanten Regionen sind von Anfang an markiert** und tragen ihren Namen in der Landessprache, etwa Süddeutschland, Liguria, 東北 (Tōhoku), Ísland, കേരളം (Kerala), بلاد الشام (Levante), Kenya, Costa Rica. Noch nicht gebaute oder nicht freigeschaltete Regionen sind sichtbar, aber nicht anklickbar (etwa ausgegraut oder im Nebel). So sieht man, wohin die Reise geht.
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
| **E2** | Ligurien | **Trockenmauer am Rand und Steinterrassen**, als Darstellung ohne neue Spielmechanik (B2). |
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

---

## Arbeitsweise (bleibt)
- Arbeit auf dem Branch `claude/vigilant-curie-2dicyl`, der Hauptstand bleibt spielbar.
- Simulation: **Vergleichsstand Süddeutschland** muss gleich bleiben (`tests/vergleich-sued.json`).
- Grafik: `klassisch` wird per Tag `archive/klassisch` archiviert (**E15**); geprüft wird über Vorher-Nachher-Screenshots der aktiven Hybrid-Welt (Sonne, Abend, Nacht, Regen, Winter; Desktop & Handy) und die Testreihe.
- Gut beschriebene Pakete gehen an Sonnet. Opus schreibt die Aufträge, prüft (Build, Vergleich, volle Testreihe, Screenshots) und pusht.
- Nie zwei Testläufe gleichzeitig (gemeinsamer Port 4173).
