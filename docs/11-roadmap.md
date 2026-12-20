# 11 – Roadmap (Gesamtplan ab 17. Dezember)

Stand: 17. Dezember 2026, Nachtrag 20. Dezember (Etappe 3b: Fehler und Aufräumen nach dem Stilwechsel). Diese Roadmap löst `09-roadmap.md` als Arbeitsplan ab. Sie fasst zusammen:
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
| **3b** | **Fehler und Aufräumen nach dem Stilwechsel** (eingeschoben am 20.12.): Folgen-Knopf, helle Ränder, Figur-Editor im Papier-Stil, Hecke, Schatten, flach oder Körper je Objekt, Wetter-Effekte und Hintergrund, zweites Interface-Review, Oberfläche an den neuen Stil angleichen, README | Beginnt, sobald der laufende Auftrag aus Etappe 3 fertig ist. Der Papier-Stil ist seit C3-6 der Standard, also müssen seine Fehler vor der Weltkarte weg. Die Weltkarte baut auf dem fertigen Look auf. Details unten im Abschnitt „Etappe 3b“. |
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

## Etappe 3b – Fehler und Aufräumen nach dem Stilwechsel (eingeschoben am 20.12.)

Liste von David vom 20.12. Etappe 3b beginnt, sobald der laufende Auftrag aus Etappe 3 fertig ist, und kommt vor der Weltkarte (Etappe 4). Der Befund stammt aus einer ersten Sichtung von Code und Screenshots am 20.12. auf Stand `81b2a24`. Die Ursachen sind Vermutungen, solange dort nicht „bestätigt“ steht.

### 3b-1 Fehler

| | Fehler | Befund | Richtung |
|---|---|---|---|
| **F1** | **Folgen-Knopf ohne Funktion** | Der Code ist da (`91-leben.js`: `followTick`, `followZoom`), und der Test `runde10.spec.js:71` „Kamera folgt der Figur“ ist am 20.12. grün. Vermutete Ursache: Ohne den Knopf folgt die Kamera schon von selbst. `camFollow` und das sanfte Mitgehen in `64-figur.js` (ab Zeile 407 und 577) zoomen bei jeder Arbeit zur Figur und gehen nah herangezoomt mit. Der Knopf ändert deshalb sichtbar fast nichts: `followZoom` zoomt nur, wenn man weiter weg ist, und der Unterschied zeigt sich erst, wenn man die Kamera wegzieht. | Zuerst nachstellen, wann David den Knopf drückt (Stufe, Zoom, Handy oder Desktop). Dann eine klare Rolle festlegen. Entweder: Folgen an = Kamera bleibt eng an der Figur und dreht mit, Folgen aus = kein automatisches Mitgehen. Oder der Knopf entfällt, weil das automatische Folgen reicht (Interface-Regel: höchstens drei Wege je Handgriff). |
| **F2** | **Helle Ränder** an Hecken, Bäumen und Gemüse | Im Papier-Stil zeichnen Pflanzen, Karten und Tiere eine helle Schnittkante (`PPAP.kante`, über `PSC.f()`). Die Ränder bleiben aber auch bei `?palette=acht-flach&schnitt=0`, wo die Kante aus ist (Screenshot einer Krone, 20.12.). Neben der Kante gibt es eine zweite Ursache: **`pflSeite()` (`54-pflanzen-papier.js:64`) nutzt `LinearMipmapLinearFilter` und `generateMipmaps = true` auf transparenten Tafeln ohne Randauffüllung (RGB-Ausbluten) oder vorgemischtes Alpha**; zudem läuft die Tafel mit `alphaToCoverage` und `discard` (`54-pflanzen-papier.js:140`). | Zwei Schritte. (1) Den Saum ohne Kante beseitigen: Randfarbe der Tafeln in die Kante hinein auffüllen, Mipmap-Filterung, vorgemischtes Alpha und `alphaToCoverage` zusammen mit **F8** prüfen (wirkt sich laut C3-6-Messung zugleich auf die Bildrate auf dem Handy aus), Vorher-Nachher bei `schnitt=0`. (2) Mit David entscheiden, ob die Papierkante bleibt, schmaler wird oder entfällt. Dazu Stärke 0, 0,5 und 1 auf einem Blatt vergleichen. |
| **F3** | **Figur-Anpassung zeigt die alte Figur** (Cosy, „Anpassen“) | **Bestätigt im Code**: Der Dialog `chrEdit` (`83-cozy.js`, Vorschau `#chrPrev` ab Zeile 372, Auswahlkacheln ab Zeile 393) zeichnet mit `drawChr`, der alten Sprite-Figur aus `64-figur.js`. Im Spiel steht im Papier-Stil die Vektorpuppe aus `64b-puppe.js`. | Vorschau und Auswahlkacheln über die Puppe zeichnen, wenn der Stil Papier ist (es gibt `__api.puppe` und `puppeScreen` als Vorbild). In klassisch bleibt `drawChr`. Test: Im Papier-Stil zeigt die Vorschau die Puppe, Kleidung und Haare wechseln sichtbar. |
| **F6** | **Figur-Editor ändert im Spiel (manchmal) nichts** (Nachtrag 20.12.) | **Bestätigt im Code**: Die Puppe (`puppeStep`, `PUPPE.farben`, `PUPPE.kleidFuer` in `64b-puppe.js`) übernimmt von der Figurenwahl (`CHR0` in `50-zustand.js`) nur Hautton, Haarfarbe, Latzhose ja oder nein, die Hutart und die Stiefel bei Nässe. **Ohne Wirkung** bleiben Frisur (`hair`: die Puppe hat eine feste Frisur), Farbe des Oberteils (`top`), Muster (`pattern`), Hosenfarbe (`pantsC`), Stiefelfarbe (`boots`) und Extra (`extra`). Zusätzlich überstimmt das Wetter den Hut (Regen: Kapuze, Kälte: Mütze, `dressFor` in `64-figur.js`). Daher „manchmal“: Es hängt davon ab, was man ändert und welches Wetter gerade ist. | Mit F3 zusammen: (1) Farben von Oberteil, Hose und Stiefeln auf die Rollenmaterialien der Puppe legen (wie Haut und Haar). (2) Frisuren und Extras als Teile der Puppe nachzeichnen (wie die Kleidung in `KLEID`) oder im Editor ausblenden, solange es sie nicht gibt. (3) Im Editor zeigen, wenn das Wetter etwas überstimmt (Hinweis „heute Regen: Kapuze“, Vorschau mit Wetter wie heute). Test: Jede Option im Editor ändert die Puppe sichtbar (Pixelvergleich vorher und nachher), oder sie ist ausgeblendet. |
| **F7** | **Zwei Knöpfe „Zuschauen“** (Nachtrag 20.12.) | Schon im Interface-Review als Doppelung notiert (D8 in `12-interface-review.md`), aber nicht behoben: die Stufe „Zuschauen“ im Umschalter `#modeSeg` und der runde Knopf `#czWatch` in der Cosy-Leiste (`#czNav2`, neben Folgen und Klang). Beide machen dasselbe (`watchSet`). Dazu: Im Zuschauen ist Folgen immer an, und ein Tipp auf Folgen beendet das Zuschauen (`91-leben.js`). Das hängt mit F1 zusammen. | `#czWatch` entfällt, Zuschauen gibt es nur noch als Stufe im Umschalter. Folgen bekommt mit F1 eine eindeutige Rolle und beendet das Zuschauen nicht mehr nebenbei. Tutorial-Kennung `zuschauen` und Tests (`runde10.spec.js` klickt `#czWatch`, ebenso `etappe2.spec.js` und `runde16.spec.js`) anpassen und im Commit begründen. |
| **F8** | **Bäume auf dem Handy unsichtbar** (Nachtrag 20.12., Screenshot von David: Winter, Apfelbaum gewählt; Bäume und Wiesenbüschel fehlen, ihre Schatten liegen auf dem Rasen) | Nicht nachstellbar: Desktop und Handy-Emulation (Pixel 7, SwiftShader) zeigen die Bäume. Konkreter Verdacht im Code (`54-pflanzen-papier.js:140`): Die gemeinsame Bildtafel nutzt `ShaderMaterial` mit `alphaToCoverage: !blob`, `#include <packing>` und `if (a < .04) discard;` auf three.js r128 (auf WebGL1-/Handy-Treibern fehleranfällig; three.js wirft dabei keinen Fehler, die Netze bleiben leer, und Bäume/Wiese bleiben auf Ebene 1 als Schattenwerfer sichtbar). Der Rückfall selbst funktioniert (geprüft mit `__api.kartenAus()` und nachgestelltem Linkfehler). | **Umgesetzt (20.12., Absicherung)**: `pbShaderOk` prüft jedes Netz nach dem ersten Zeichnen (`diagnostics.runnable` von three.js r128) und schaltet bei einem Fehler auf die alte Zeichnung zurück; Meldung in `PB.msg`/`K.msg`. Im Menü „Darstellung“ zeigt eine Zeile „Technik“, ob Bildtafel und Karten laufen, den ersten Fehler, die GPU und die Pixeldichte. **Offen**: Ursache mit der Technik-Zeile klären und **zusammen mit F2** die Tafel-Pipeline (`alphaToCoverage`, `discard`, Mipmaps) so umbauen, dass sie auf dem Handy zuverlässig und schneller läuft. **Technik-Zeile von David (20.12.)**: Bildtafel an, Karten an, GPU PowerVR B-Series BXM-8-256 (ANGLE, OpenGL ES 3.2), Pixel 1,5. Der Shader läuft also; die Vermutung oben war falsch. Neue Vermutung: Treiberfehler bei **Alpha-to-Coverage** (nur die Bildtafel nutzt es; Puppe und Tiere mit Alpha-Test sind sichtbar). **Umgesetzt**: Auf PowerVR ist Alpha-to-Coverage aus (`pbA2C`), dann harte Kante bei Deckkraft 0,5 und Durchsicht als Punktraster; `?a2c=0` oder `?a2c=1` überstimmt; die Technik-Zeile nennt „Kantenglättung an/aus“. **Offen**: Bestätigung auf Davids Handy. Nebenbefund: Mit Alpha-to-Coverage wird ein halb durchsichtiger Baum zum hellgrünen Block (erster Screenshot vom 20.12.); gehört zu F2. |
| **F4** | **Hecke wirkt verzerrt** | Im Code nachvollzogen: `heckeKarte` (`54c-karten-pflanzen.js`, ab Zeile 56) malt quadratische Karten (`kHecke`, Seitenverhältnis 1) und spannt sie auf Breite `W = max(0,8; Breite × 1,7)` und Höhe `≈ Heckenhöhe`. Bei einer hohen, schmalen Hecke werden die Lappen deshalb senkrecht in die Länge gezogen, die Kappenkarte wird gestaucht. Dazu kommt alle 0,36 m eine neue Karte, die Karten überlappen stark. | Karten im Seitenverhältnis malen (`kMal` mit eigener Höhe) oder mehrere Reihen übereinander statt einer gestreckten Karte. Formhecke als ruhiger Block mit wenigen Lappen an der Oberkante, Wildhecke aus Laubklumpen in mehreren Größen (wie die Baumkronen). Vorher-Nachher an niedriger, mittlerer und hoher Hecke, beide Arten. |
| **F5** | **Schatten zu weich und zugleich zu detailliert** | Im Papier-Stil kommen die Schatten aus der Schattenkarte (`schattenArt: 'karte'`, PCF, Radius 3, 2048 Pixel, auf dem Handy Radius 2 und 1024 Pixel; `00g-stil-licht.js`, `00h-stil-papier.js`). Sie zeichnet jedes Blatt nach und hat weiche Ränder. Die Schattenstärke hängt nicht ausdrücklich vom Wetter ab (`schattenTon` ist fest). | **Abstrakte Schlagschatten**: je Objekt eine einfache, flache Form mit harter oder nur leicht weicher Kante (Krone als Ellipse oder Lappenform, Hecke als Band, Schuppen als Quader, Figur und Tiere als Oval). Die Formen liegen in der Sonnenrichtung und sind so lang, wie die Sonne hoch steht. **Deckkraft nach Wetter**: volle Sonne kräftig, leicht bewölkt schwächer, bedeckt und Regen kaum, nachts aus. Die Schattenkarte bleibt nur, wo sie für Licht im Modell gebraucht wird, oder fällt im Papier-Stil weg. Nebenwirkung: Auf dem Handy würde es schneller (die Schattenkarte kostet laut C3-6 bis zu 11 ms je Bild, wenn sie neu gezeichnet wird). |
| **F9** | **Trefferprobe im Papier-Stil blind** (Nachtrag aus C3-6, `docs/auftraege/README.md`) | `treffer.spec.js` (Stufe Gärtnern) erreicht in `papier` nur **82,7 %** statt über 90 %, weil die Farb-ID-Wahrheit der Probe Puppe, Papier-Tierzwillinge und gemeinsame Pflanzentafel noch nicht kennt. Dadurch ist ungeklärt, ob auch das Antippen im Spiel schlechter trifft. | Die Trefferprobe um Puppe, Tierzwillinge und Pflanzentafel erweitern und prüfen, ob echte Fehltreffer übrig bleiben (dann direkt beheben). **Vor O2 erledigen**, damit der Umbau weiterer 3D-Körper zu flachen Karten das Antippen nicht unbemerkt verschlechtert. |

### 3b-1b Flach oder Körper: welche Objekte werden Papierkarten? (Nachtrag 20.12.)

Im Papier-Stil ist heute ein Teil der Objekte flach (Karten oder Tafeln, die zur Kamera zeigen) und ein Teil noch als Körper aus Kästen, Kugeln und Zylindern gebaut. Das ist gewachsen, nicht entschieden. Das Bild wirkt dadurch gemischt.

**Stand (aus dem Code, 20.12.)**
- **Flach**: Pflanzen (Pflanzentafel), Bäume (Kronenkarten), Hecken, Wiese, Laubhaufen, Nistkasten, Futterhaus (`kTraeger` in `54b`/`54c`), Tiere (gemalte Tafeln), Gärtnerin (Vektorpuppe).
- **Körper**: Schuppen mit Ausbauten, Regentonnen, Hochbeete und Beeteinfassung, Kompost, Teich mit Rand, Vogelbad, Bank und Stuhl der Pause, Sprenkler und Schlauch, Lichterkette, Leiter, Werkzeuge, **Vogelscheuche** (`85c-vogelscheuche.js`: Kästen, Kugel und Zylinder).

**Aufgabe**
- **O1 Entscheidungsliste**: jedes Objekt mit Vorschlag „flach“, „Körper“ oder „Körper mit flachen Teilen“, dazu der Grund. Faustregel als Vorschlag: Was man begehen, bebauen oder von mehreren Seiten lesen muss (Beete, Wege, Schuppen, Teich), bleibt Körper. Was davor oder darauf steht und eine klare Silhouette hat (Vogelscheuche, Vogelbad, Bank, Werkzeuge, Regentonne?), wird flach. Mit Vorher-Nachher-Bildern der strittigen Fälle. **David entscheidet** die Liste.
- **O2 Umsetzung** Objekt für Objekt nach der Liste, wie in C3-5b (Karten in der gemeinsamen Tafel, Farben aus der Palette, Schatten nach F5).
- **Maßstabsregel (entschieden am 20.12.)**: Die Gärtnerin bleibt 0,7 m groß (`CHRH` in `64-figur.js`, Chibi-Proportionen, verdeckt die Beete nicht). Es gibt zwei Maßstäbe:
  - **Echter Maßstab** für alles, was die Simulation misst oder was den Garten gliedert: Beete, Wege, Rasenfläche, Bäume, Hecken, Schuppen, Teich, Hochbeete, Kompost.
  - **Figurmaßstab** für alles, was die Figur benutzt, trägt oder was neben ihr steht: Vogelscheuche, Bank und Stuhl, Werkzeuge, Gießkanne, Leiter, Regentonne, Sprenkler, Vogelbad, Nistkasten, Futterhaus, Deko (A3). Diese Dinge werden so groß, wie sie neben einer 0,7 m großen Figur wirken sollen (eine Bank, auf der sie sitzen kann, eine Leiter, die zu ihr passt), nicht in echten Metern.
  - Die Simulation bleibt unberührt: Kapazitäten (Regentonne in Litern), Schutzkreise (Vogelscheuche 3 m) und Flächen hängen nicht an der gezeichneten Größe. Ausnahme ist die Leiter: Die Arbeitshöhe am Baum muss weiter stimmen (Stamm und Krone sind echt groß), also die Leiter zur Figur passend, aber hoch genug für die Krone, oder die Figur steigt höher, als die Leiter es echt erlaubte. Das entscheidet der Auftrag mit Bild.
- **O3 Größen prüfen**: alle Objekte nach der Maßstabsregel gegen die Gärtnerin (0,7 m) und die Beete messen, als Tabelle mit heutiger Größe, Maßstab und Zielgröße. **Vogelscheuche**: heute 1,64 m hoch (Pfahl 1,5 m, Hut bis 1,64 m) mit 0,9 m Armspanne, also mehr als doppelt so groß wie die Figur. **Entschieden (20.12.)**: Die Vogelscheuche wird **flach** und deutlich kleiner, etwa so groß wie die Figur oder etwas größer (Vorschlag 0,8 bis 0,9 m). Der Schutzkreis von 3 m im Modell bleibt.

### 3b-1c Wetter und Hintergrund (aus C3 übernommen am 20.12.)

Die Schritte 7 und 8 aus C3 waren noch offen und gehören jetzt zu 3b.

- **W1 Wetter-Effekte im Papier-Stil**: Heute ist Regen ein Feld aus Linien (`rainL`) und Schnee ein Feld aus Punkten (`snowP`, beide in `63-wetter.js`), Farben aus dem Stil, Formen wie in klassisch. Neu: Regen als kurze Papierstriche oder Tropfen in wenigen Schichten, Schnee als Papierflocken und liegende Schneedecke als Fläche, dazu Wolken, die als flache Formen über den Garten ziehen und Schatten werfen, Nebel als Schichten (Dunst zwischen Garten und Hintergrund), Wind sichtbar an Gras und Kronen. Zusammen mit F5: Die Deckkraft der Schlagschatten folgt demselben Wetterwert (Sonne, bewölkt, bedeckt, Regen, Nacht). Bildrate auf dem Handy prüfen (C3-6-Messung).
- **W2 Hintergrund je Region**: Heute sind Hügel und Dunst nur ein Farbverlauf hinter dem Garten, in Süddeutschland aus (`hill`, `haze`, `10-regionen-umbau.md`, R7 offen). Neu: gezeichnete Kulisse in Papierschichten, mehrere Ebenen hintereinander mit Dunst dazwischen (wie Richtung C im Stilblatt). Süddeutschland: Hügel mit Streuobstwiesen und Waldrand. Ligurien: Terrassen mit Oliven und Zitronen bis zum Meer (E2). Japan, Tōhoku: bewaldete Berge mit Bambushang und Reisfeldern. Die Kulisse steht im Regionspaket (was), gezeichnet wird sie vom Stil (wie). Sie folgt Jahreszeit und Tageszeit (Laub, Schnee, Abendlicht). Gebaut wird zuerst Süddeutschland; Ligurien und Japan kommen mit ihren Etappen (5, 6), nutzen aber dieselbe Technik.

### 3b-2 Version und Doku

| | Punkt | Befund | Richtung |
|---|---|---|---|
| **V1** | **Versionsnummer im Info-Knopf zeigt 0.17** (**vorgezogen am 20.12.**: `info.json` steht auf 0.18 mit den Neuerungen aus Etappe 3 und neuem „geplant“; auf der Webseite erst nach dem Vorspulen des Hauptbranchs) | Das ist kein Fehler im Code: `prototype/src/info.json` steht auf 0.17 (19.12.), weil seitdem nichts veröffentlicht wurde. Alles aus Etappe 3 (Papier-Stil, Puppe, Tiere, Pflanzen, Bäume, Paletten) fehlt in „neu“. Unter „geplant“ steht noch Norddeutschland, das entfallen ist. | Mit Abschluss von 3b als **0.18** veröffentlichen: 0.17 nach „früher“, neue Liste in Spielsprache, „geplant“ aus dieser Roadmap statt aus `09` nachziehen (auch den Hinweis in `info.json`). |
| **V2** | **README auf GitHub veraltet** | `README.md` nennt Version 0.16, „Konzeptphase“ und den Stand von Runde 10 und verweist auf `09-roadmap.md` statt auf `11-roadmap.md`. Interface-Review (`12`), Regionen (`10`), Stil (`docs/stil/`) und Aufträge fehlen. | Neu schreiben: kurz, was das Spiel ist, ein aktueller Screenshot im Papier-Stil, Link zum Prototyp, Stand (0.18), Liste der Doku mit `11` als Plan, Hinweis auf Tests und Bildvergleich. |

### 3b-3 Oberfläche an den neuen Stil angleichen

- **Befund (David, 20.12.)**: Die Oberfläche steht stilistisch auf halbem Weg zwischen altem und neuem Konzept. Mit Palette `acht` ist es schon viel besser. Bekannt aus C3-7: Die Farben der Oberfläche bleiben klassisch und gehören nicht zur Palette (`00f-stil-ui.js`, CSS in `shell.html`).
- **Richtung**:
  - **U1 Zweites Interface-Review** (20.12.: vor neuen Regionen erst die Bedienung prüfen): dieselbe Methode wie in Etappe 2b (`12-interface-review.md`). Zuerst die Doppelungen D1–D8 von dort abgleichen: Was ist behoben, was nicht (Beispiel F7)? Dann neu dazugekommene Teile seit 0.17 (Papier-Stil, Puppe, Paletten, Pause, Wasserquellen) auf Doppelungen, gleiche Wörter und eine Stelle je Handgriff prüfen. Dazu alle Oberflächen (Kopf, Knopfleisten, Seitenleiste, Zeitrad, Zeitstreifen, Dialoge, Meldungen, Tutorial, Cosy-Leiste, Info) als Screenshots in papier und `acht`, auf Handy und Desktop. Klare Fehler werden direkt behoben, Umbauten der Struktur werden David vorher vorgelegt (wie E12).
  - **U2 Oberfläche aus der Palette**: Die Oberfläche bekommt Rollen in der Palette (Grund, Fläche, Tinte, Akzent, aktiv), statt Farbwerte im CSS. Schriften, Radien, Schatten und Rahmen bekommen einen Satz Werte, der zum Papierschnitt passt (z. B. Papierkarten mit leichtem Versatzschatten statt Glas und Weichzeichner).
  - **U3 Entwurf vor dem Umbau**: zwei oder drei Richtungen als Mockup auf einem echten Screenshot zeigen, David wählt, dann erst umbauen (wie in C1).
  - **U4 Umbau Teil für Teil** mit Vorher-Nachher; die Regeln aus dem Interface-Review (`12`) bleiben (44 px Tippfläche, eine Stelle je Handgriff, gleiche Wörter).
- Die Grundrichtung der Palette (`standard` gegen `acht` / `acht-flach`) sollte **früh** (vor F5 und W2) geklärt oder zumindest an beiden Kandidaten geprüft werden, weil flache vs. schattierte Farbrollen beeinflussen, wie Kanten (F2), Schatten (F5) und Hintergrund (W2) wirken. Die Kontrastschwäche Frucht rot auf Erde (1,33 in `acht`) ist dabei mitzuprüfen.

### Reihenfolge in 3b
0. F8 Bäume auf dem Handy **zusammen mit der Tafel-Pipeline von F2**: Ursache mit der Technik-Zeile klären und `alphaToCoverage`, `discard`, Mipmaps/Randauffüllung auf three.js r128 prüfen und beheben (Absicherung ist schon drin).
1. F3 und F6 Figur-Editor und Puppe (zusammen; Ursachen bestätigt, F6 ist mittelgroß wegen Frisuren und Extras), dazu F1 Folgen und F7 doppeltes Zuschauen (zusammen, klein; F1 erst nachstellen).
2. U1 zweites Interface-Review, früh, damit seine Befunde in die übrigen Schritte einfließen.
   Gleichzeitig O1: Entscheidungsliste flach oder Körper, mit O3-Größenprüfung (David entscheidet die Liste), und **F9 Trefferprobe** für `papier` nachziehen (vor O2!).
3. F2 helle Ränder abschließen (Kantenstärke entscheiden) und F4 Hecke (beide in den Kartentafeln, zusammen anfassen). Dabei frühe Palettenrichtung (`standard` vs. `acht` / `acht-flach`) klären.
4. O2 Objekte nach der Liste umbauen, zuerst die Vogelscheuche (flach und kleiner), dann F5 abstrakte Schlagschatten (mittel, eigener Auftrag mit Bildvergleich). Die Schatten kommen nach O2, damit sie zu den endgültigen Formen passen.
5. W1 Wetter-Effekte (zusammen mit dem Wetterwert für F5) und W2 Hintergrund für Süddeutschland (mittel bis groß, je ein Auftrag mit Bildvergleich und Messung auf dem Handy). Vor W2 festlegen, wie regionale Farben auf `STYLE.paket` geschichtet werden (siehe C2).
6. U2–U4 Oberfläche an den neuen Stil angleichen (mittel bis groß; U3 braucht Davids Wahl).
7. V2 README zum Schluss, dann Veröffentlichung als **0.19** (V1 ist mit 0.18 schon erledigt).

Abnahme wie in Etappe 3: Build ohne Abweichung, Vergleichsstand unverändert (rein optisch), Bildvergleich `klassisch` nur für bestehende Szenen 0 Pixel (neue Inhalte aus O2, W1, W2 und ab Etappe 4 werden nicht mehr doppelt für `klassisch` gebaut), Papier-Referenzen bewusst neu aufgenommen, volle Testreihe grün.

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
- **`klassisch` einfrieren**: Der alte Stil bleibt als Vergleichsstand für bestehende Szenen unangetastet, neue Inhalte (O2, W1, W2, Weltkarte und neue Regionen ab Etappe 4) werden nur noch für `papier` gebaut. Nur gemeinsame Fehlerbehebungen berühren beide Stile.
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

---

## Arbeitsweise (bleibt)
- Arbeit auf dem Branch `claude/vigilant-curie-2dicyl`, der Hauptstand bleibt spielbar.
- Simulation: **Vergleichsstand Süddeutschland** muss gleich bleiben (`tests/vergleich-sued.json`).
- Grafik: ab C2 zusätzlich der **Bildvergleich** (`klassisch` als eingefrorener Vergleichsstand für bestehende Szenen; neue Inhalte nur in `papier`).
- Gut beschriebene Pakete gehen an Sonnet. Opus schreibt die Aufträge, prüft (Build, Vergleich, volle Testreihe, Screenshots) und pusht.
- Nie zwei Testläufe gleichzeitig (gemeinsamer Port 4173).
