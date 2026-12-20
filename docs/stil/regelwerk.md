# Regelwerk Figuren und Dinge (Stand 19.12., aus C1)

Dieses Regelwerk soll reichen, um Figuren, Tiere, Werkzeuge und Möbel im Stil von wachstum selbstständig zu bauen und zu bewegen. Externe Bildgenerierung wird nur noch für neue Entwürfe gebraucht, mit fertigen Prompts (Abschnitt 8).
- **Referenz für den Stil:** die Gärtnerin, Varianten 22 und 23 in `c1-varianten/varianten.html`. Ihre Entwürfe liegen unter `entwuerfe/`.
- **Herkunft der Zahlen:** Alle Maße sind am Teileblatt gemessen (`entwuerfe/gaertnerin-extern-teile.jpg`, 2576×1449). Angegeben sind sie in dessen Pixeln oder als Anteil der Figurenhöhe H. Für die Gärtnerin gilt H = 851 px, vom Dutt bis zur Sohle.

## 1. Was wie gebaut wird

**Festgelegt am 19.12. mit David:** Alles, was als Vektor vorliegt (Menschen, Tiere, Pflanzen, Werkzeug), wird im Spiel als Vektorfläche dargestellt, wie in Variante 24:
- Dreiecksnetze aus den SVG-Pfaden
- eine gemeinsame Materialfarbe je Farbrolle
- Gelenke als Knoten im Szenenbaum
- Schatten über eine unsichtbare Schattenpuppe, die zur Sonne gedreht ist

Pixelbild-Tafeln gibt es nur noch übergangsweise.

**Aktualisiert am 20.12. (siehe `docs/11-roadmap.md`, E14–E18):**
- **3D-Welt:** Landschaft/Diorama-Platte, Beete, Wege, Schuppen, Kompost, Regentonne, Zaun, große Möbel, **Bäume und Hecken** werden als **klares, mattes Low-Poly-3D im Siebdruck-Überdruckstil (Variante 13)** gebaut (keine gestreckten Baum-/Heckenkarten mehr).
- **Nativer 2D-Vektor:** Menschen (kompletter nativer Neubau P1 auf dem Niveau von `entwuerfe/garderobe-extern.jpg` & `gaertnerin-extern-gesichter.jpg`, inkl. Bärten, Frisuren, voller Garderobe), Tiere, Kleintiere, Pflanzen, Blumen und flache Requisiten (Vogelscheuche) werden als **kantenlose Vektorflächen ohne `Papierkante`** dargestellt, mit sanfter Ambient-Lichttönung am Abend/Nacht und klarem Kontaktschatten.
- **Palette:** Rollenbasiert (`@Rolle`), keine hartcodierte Größe oder Farbe; Zielrahmen **ca. 8–12 Druckfarben + 1 kühle Überdruck-Schattenfarbe**.
- **Regional offen, nichts hartcodieren (E18):** Alle Gegenstände, Architekturteile, Paletten, Figuren-Optionen (Frisuren, Bärte, Hüte, Kleidung, Muster, Extras), Tiere, Pflanzen und Kulissen laufen über **erweiterbare, datengetriebene Kataloge je Region** — keine festen Listen, Anzahlen oder Süddeutschland-Sonderfälle im Zeichencode.

| Art | Bauweise | Grund |
|---|---|---|
| Landschaft, Diorama-Platte, Beete, Wege, Schuppen, Kompost, Tonne, Zaun, **Bäume, Hecken**, große Möbel | Mattes Low-Poly-3D (Variante 13, Überdruck-Schattenfarbe) | Drehbar, saubere Schlagschatten, keine verzerrten Karten oder Träger-Versatz |
| Menschen, Tiere, Kleintiere | Nativ gebaute 2D-Vektorpuppe / -tafel (zur Kamera gerichtet, kantenlos) | Ausdruck, Mimik, Bärte, Frisuren, Kleidung und Charakter ohne 3D-Grenzen |
| Pflanzen, Blumen, Werkzeug, Vogelscheuche, Hand-Requisiten | Nativer 2D-Vektor (kantenlos, kräftige Möllard-Silhouetten) | Klare Lesbarkeit gegen dunkle Erde, leicht anpassbar |

## 2. Farben

- **Nur Farbrollen, nie feste Farben.** Jede Fläche trägt eine Rolle, zum Beispiel `{S}`. Die Region wählt die Palette, Jahreszeit, Tageszeit und Wetter verschieben sie (Plan in `README.md`).
- **Süd-Palette:** Rot R #e3261c, Grün G #2e6b22, Gelb Y #e8ad2e, Braun B #8c5530, Schwarz K #1c1716, Creme C #f2e4c2, Rosa P #d98d96, Haut S #f3c594, Blau Bu #3d6597.
- **Stufen:** Jede Rolle hat eine dunkle Stufe `d` (32 % zu #4a2f52 gemischt) und eine helle `l` (30 % zu #fff6e0). Ausnahme ist der Hautschatten `Sd` #dc9670: er bleibt warm und wird nicht ins Violette gemischt.
- **Feste Rollen an der Gärtnerin:**

| Rolle | Wofür |
|---|---|
| S | Haut |
| Sd | ferne Gliedmaßen, Hautschatten |
| B | Haar, Leder |
| Bd | Gürtel, Dutt, Sandalen-Schatten |
| R/Y | Shirtstreifen |
| G | Hose |
| Gl | Aufschlag |
| Gd | fernes Hosenbein |
| Bu | Arbeitskleidung (Latzhose, Träger, Latz), Gießkannen, Eimer, Wasser, blaue Blüten, Himmelsakzente |
| Bud / Bul | ferne Seite der Latzhose, Wasserschatten / Hosenaufschlag, Lichter auf Wasser |
| P | Wangen |
| K | Augen, Brille, Mund |
| Cd | Metall |
| Bl | Schnur |
| C | Glanzpunkte |

- **Rollen des Spiels (Palette papier, C3-1):** zusätzlich zu den festen Rollen der Gärtnerin gibt es Rollen für die Welt. Hex und Vollständigkeit: `tests/stil/papier-zuordnung.json`.

| Rolle | Wofür | Hex (papier) |
|---|---|---|
| Rasen, RasenFruehling / -Sommer / -Herbst / -Duerr / -Winter, RasenRand | Rasen je Jahreszeit (grün, heller als das Laub), Rand der Platte | #8cc84c, #9ad65a, #8cc84c, #d6b95a, #d8c872, #e6e8cc, #d6c79c |
| Weg | Wege | #fbf2da |
| Erde (rosa), Erde2, ErdeNass, ErdeTrocken | Beeterde, zweiter Ton im Schachbrett, nass, trocken | #c8727f, #c06b79, #a85a6c, #d98d96 (das Rosa des Mockups) |
| Holz, HolzD, HolzL | Bretter, Rahmen, Griffe | #c99560, #8c5530, #e3bd8a |
| Stein, SteinD | Einfassung, Mauern, Pflaster | #cfc6b4, #a39d90 |
| Wand, Dach, DachZiegel | Hauswände, Dächer | #f2e4c2, #e3261c, #c4552f |
| Metall, MetallD, Glas | Blech, Werkzeug, Fenster | #a9b4b4, #6f7a7c, #a9cfd6 |
| Wasser, WasserL | Teich, Regentonne, Gießkanne | #3d6597, #8fb4d6 |
| Himmel, Nacht | Hintergrund Tag und Nacht | #f3e7c6, #26211f |
| Laub, LaubD, LaubL, LaubJung, LaubHerbst1/2 | Blätter, Kronen, Hecken | #3d7f2e, #2e6b22, #6aa443, #8fc255, #e0a030, #c0562a |
| BlueteRosa, -Weiss, -Gelb, -Lila, -Blau, -Rot | Blüten | siehe JSON |
| FruchtRot, -Orange, -Gelb, -Gruen, -Violett | Früchte | siehe JSON |
| Or, Li, Grau, Teal, Oliv, Gf, Wein, Haut4 bis Haut6, Weiss | Ergänzungen, damit Arten, Felle und Hauttöne unterscheidbar bleiben | siehe JSON |

- **Regel: Stile verweisen auf Rollen, Paletten legen die Rollen fest, Paletten lassen sich schichten.** Ein Stil schreibt Farben als `@Rolle` (Syntax in `00-stil.js` und `docs/auftraege/README.md`, C3-1), nie als Hex. Eine Palette ist eine flache Tabelle Rolle -> Farbe. Jahreszeit, Tageszeit, Wetter und Region sind weitere Paletten, die nur einzelne Rollen überschreiben und mit `STYLE.palette.ueber(...)` obenauf liegen (letzte gewinnt). Stufen `.d` und `.l` werden aus der Rolle gerechnet, solange die Palette sie nicht ausdrücklich nennt. Eine neue Rolle braucht einen Wert in der Grundpalette; die anderen erben.
- **Neue Dinge** nutzen dieselben Rollen. Eine neue Rolle braucht eine Zeile in dieser Tabelle und einen Wert in jeder Regionspalette.
- **Ferne Teile** (hinteres Bein, hinterer Arm) nehmen die `d`-Stufe. Daran liest man die Tiefe ohne Schattierung.

## 3. Formsprache

- Flache Flächen mit klaren Kanten. Keine Umrisslinien, keine Verläufe, keine Körnung in den Flächen. Die Papierkörnung kommt einmal über das ganze Bild.
- **Linien nur als gefüllte Flächen:**
  - Brille als Ring mit Rand von etwa 0,8 % H
  - Mund als Sichel
  - Brauen als Balken

  Bei 60 px Figurenhöhe ist ein Rand von 0,8 % H nur 0,5 px und flimmert. Für die kleine Detailstufe (Abschnitt 4) wird er auf mindestens 2 % H verdickt.
- **Proportionen Mensch (Chibi):**
  - Kopf mit Haar 26 % H, mit Dutt 32 % H
  - Kopfbreite 1,25 × Rumpfbreite
  - Beine (Hosenaufschlag bis Sohle) 24 % H
- **Gesicht:**
  - Augen schwarze Ovale, 7 % der Kopfbreite breit, mit cremefarbenem Glanzpunkt oben rechts
  - Wangen rosa Kreise, 15 % der Kopfbreite
  - Augen auf halber Kopfhöhe
  - Nase als kleiner Haken, Mund klein und mittig
- **Kleidung:**
  - Puffärmel
  - Aufschläge in der hellen Stufe
  - Muster nur als Streifen oder einfache Punkte, mindestens 1,5 % H breit
- **Tiere:** dieselbe Verniedlichung. Großer Kopf (35–45 % der Körperlänge), runde Augen mit Glanzpunkt, Wangenfleck P, wo es passt. Fell nur als zwei bis drei Flächen (Grundton, Bauch hell, Abzeichen dunkel).
- **Dinge:** dieselben Rundungen, Metall Cd mit einer hellen Kante Cl, Holz B mit Maserung höchstens als zwei Streifen Bd.

## 4. Detailstufen

- **Nah** (Figur über 120 px auf dem Schirm): volle Teile.
- **Klein** (unter 120 px):
  - Streifen auf die halbe Anzahl
  - Werkzeug am Gürtel als zwei Flächen
  - Brille dicker
  - Nase und Brauen weg

  Vorbild ist die untere Reihe von `entwuerfe/gaertnerin-extern-1.jpg`.
- Der Wechsel richtet sich nach der Figurenhöhe in Bildschirmpixeln, also nach Zoom und Gerät. Die kleine Stufe fehlt noch (Abschnitt 10).

### Detailstufen nach Größe auf dem Schirm (für alle kleinen Dinge)

Gilt für Kleintiere (Insekten, Schnecken), Vögel in der Ferne, Früchte und ferne Blumen. Gemessen wird die Länge des Körpers (bei Pflanzen die größte Ausdehnung) in **Gerätepixeln**, jedes Bild neu aus Kamerahöhe, Zoom, Schirmgröße, Pixelverhältnis (bei Perspektive zusätzlich Abstand).

| Stufe | Körperlänge | Was gezeichnet wird |
|---|---|---|
| punkt | unter 5 px | eine flache Scheibe in der Hauptfarbe, nie kleiner als 2,5 px; Falter und Bienen lassen die Breite abwechselnd schrumpfen (Flügelflimmern); Schatten weg |
| einfach | 5 bis 16 px | Umriss in der Hauptfarbe plus ein Akzent; keine Beine, Fühler, Muster; Schatten einfach |
| voll | über 16 px | das volle Netz mit Mustern, Beinen, Fühlern |

- **Hauptfarbe aus der Vorlage:** jede Art nennt sie selbst (`punkt: 'R'`, `einfach: { r: 'R', akzent: 'K' }`). So bleibt die Art auch als Punkt am Farbton erkennbar.
- **Schwellen** sind benannte Konstanten (`PX_PUNKT`, `PX_EINFACH`, `PX_MIN`) mit Hysterese (Faktor 1,15 beim Auf- und Abwechseln), damit die Stufe beim Zoomen nicht flackert.
- Tiere werden höchstens 1,5-fach übertrieben, sonst nur in Echtgröße. Was zu klein zum Erkennen ist, wird zum Punkt statt vergrößert.

## 5. Ansichten

- Jede Figur hat die Ansichten vorn `f`, dreiviertel `q`, Seite `s`, dreiviertel hinten `qb` und hinten `b`, alle nach rechts blickend. Die linke Seite entsteht durch Spiegeln.
- **Auswahl (`MVPICK`):** Winkel a zwischen Blickrichtung der Figur und Richtung zur Kamera.

  | Winkel a | Ansicht |
  |---|---|
  | unter 22° | f |
  | unter 68° | q |
  | unter 126° | s |
  | darüber | b |

  Mit `qb` (Gärtnerin): s bis 112°, qb bis 158°, dann b. Bei negativem a wird gespiegelt.
- Die Schattenkopie soll die Ansicht von der Sonne aus nehmen. Variante 22 tut das, Variante 23 nimmt noch die Kameraansicht.

### Anzahl der Ansichten je Art

Heute hat die Gärtnerin drei gezeichnete Ansichten (f, q, s). Durch Spiegeln werden daraus fünf Richtungen auf der Vorderseite; `b` und `qb` hat die Gärtnerin ebenfalls (Auswahl mit `qb`: Seite bis 112°, `qb` bis 158°, dann `b`).

Ziel ist eine Ansicht alle 45°. Feiner lohnt nicht: Der Sprung zwischen gezeichneten Ansichten passt zum Papiertheater. Er lässt sich mit einem kurzen Umklappen weicher machen (Breite für 0,1 s auf null und zurück, wie eine Pappfigur, die man dreht).

| Art | Gezeichnete Ansichten | Richtungen mit Spiegeln | Grund |
|---|---|---|---|
| Menschen | 5: f, q, s, qb, b | 8 | Hauptfigur, nah zu sehen, läuft in alle Richtungen |
| Vierbeiner (Hund, Katze, Fuchs, Hase) | 5: f, q, s, qb, b | 8 | Laufen viel herum, Seite ist die wichtigste |
| Igel, Schnecke, Frosch, Ente | 3: f, s, b | 6 | Klein und langsam |
| Vögel, Insekten | 2: s, f | 4 | Sehr klein, meist seitlich oder fliegend |
| Pflanzen | 1, bei unsymmetrischen 2 (s, f) | 2 bis 4 | Fast rund, drehen sich mit der Kamera |
| Werkzeug, Requisiten in der Hand | 1–2 | – | Hängen an der Hand der Figur |
| Möbel, Gebäude, Beete | – | – | 3D-Papierschnitt |

## 6. Gelenkstandard

### Mensch (Variante 23, `PUPPET` in `varianten.html`)

**Gelenke und Eltern:**

| Gelenk | Elter |
|---|---|
| root (Becken, verschiebbar) | – |
| waist | root |
| neck | waist |
| shL / shR (Schulter), slL / slR (Ärmel) | waist |
| elL / elR (Ellbogen) | shL / shR |
| hipL / hipR | root |
| knL / knR | hipL / hipR |
| anL / anR (Knöchel) | knL / knR |
| hdL / hdR (Hand) | Ankerpunkt für Requisiten, kein Gelenk |

**Teile an Gelenken:**

| Gelenk | Teile |
|---|---|
| waist | torso |
| neck | head, hairF, hairB, bun, glasses |
| slL / slR | sleeve |
| shL / shR, elL / elR | arm |
| root | belt, shorts (vorn) |
| hip | shortsL / shortsR |
| kn | leg |
| an | foot |

**Regeln:**
- **Koordinaten:** Teile liegen in Koordinaten des Teileblatts. `OFF` verschiebt jedes Teil an seinen Platz in der zusammengesetzten Figur (Wert [dx, dy, Breitenfaktor]). `PIV` gibt die Drehpunkte in diesen zusammengesetzten Koordinaten. `ORD` legt die Zeichenreihenfolge je Ansicht fest.
- **Winkel** im Bogenmaß, positiv im Uhrzeigersinn auf dem Schirm. In der Seitenansicht heißt das: Arm oder Bein nach vorn ist negativ, Oberkörper nach vorn beugen ist positiv, Knie beugen ist positiv.
- **Ärmel** folgen der Schulter zu 25 %. Sonst klappen sie beim Armheben über den Kopf.
- **Arme** sind ein Stück und werden am Ellbogen per Ausschnitt geteilt, mit 6 px Überlappung, damit keine Fuge entsteht.
- **Vorderansicht:** Beine drehen nicht, sie werden beim Gehen um bis zu 12 px angehoben (`ty`). In der Dreiviertelansicht gilt halbe Drehung plus halbes Anheben.

### Geplante Typen

| Typ | Gelenke | Tiere |
|---|---|---|
| Vierbeiner | root, Rumpf vorn/hinten, Hals, Kopf, Ohr, 4 × (Ober-/Unterbein), Schwanz in 2 Gliedern | Hund, Katze, Fuchs, Hase, Igel als Sonderfall ohne Beine |
| Vogel | root, Körper, Kopf, Schnabel, Flügel (zwei Stellungen: angelegt und offen als getauschte Teile), Schwanz, 2 Beine | – |
| Insekt | Körper und zwei Flügelpaare als getauschte Teile, Flattern über Skalierung | – |
| Pflanze | Stängel in 2–3 Gliedern, Wiegen im Wind | – |

## 7. Bewegungen und Gesichter

- **Bewegung:** eine Funktion von Zeit und Ansicht, die Gelenkwinkel liefert (`walkA`, Gießen, Graben, Stirnwischen in `update`). Neue Bewegungen schreibe ich als neue Funktion und prüfe sie im Posenblatt (`tests/stil/c1-puppe-bilder.js`), neben der Vorlage, falls es eine gibt (`entwuerfe/gaertnerin-extern-posen.jpg`).
- **Laufen:**
  - Phase 7,5 rad/s
  - Hüfte ±0,45, Knie bis 0,55, Arme ±0,35 gegenläufig
  - Körper senkt sich bei weitem Schritt um bis zu 9 px
- **Handlungen mit Gegenstand:** Der Gegenstand hängt an der Hand (`hdL`). Er wird gegen die Armdrehung zurückgedreht und um den eigenen Winkel ergänzt, zum Beispiel beim Gießen.
- **Blickrichtung:** Handlungen am Beet blicken zum Beet. Gefühle (Erschöpfung, Freude) wenden sich zur Kamera, damit die Vorderansicht das Gesicht zeigt.
- **Gesichter** werden auf den Kopf gemalt, ohne neue Teile. Mit `source-atop` bleibt alles innerhalb der Kopffläche. Zuerst decken Hautflecken die alten Augen und den alten Mund ab, dann kommen die neuen Formen darauf.
  - Ausdrücke: neutral, Blinzeln (alle 3,2 s für 0,16 s), fröhlich, müde, überrascht.
  - Augen und Mund sind je Ansicht gemessen (`FACE`).
  - Vorlage für weitere Ausdrücke: `entwuerfe/gaertnerin-extern-gesichter.jpg`.

## 8. Ablauf für neue Figuren, Tiere und Dinge

1. **Prompt:** Ich schreibe ihn nach der Vorlage unten. David schickt ihn ab und legt die Bilder unter `docs/stil/entwuerfe/` ab. Mitgeschickt werden immer: `entwuerfe/gaertnerin-extern-1.jpg`, `entwuerfe/gaertnerin-extern-teile.jpg` und ein Szenenbild.
2. **Zerlegen und umwandeln:** nach dem Muster von `tests/stil/c1-puppe-teile.py`.
   - Jedes Pixel bekommt die nächste Farbrolle.
   - Modusfilter, Inseln unter 40 px gehen an die Nachbarfläche.
   - vtracer setzt die Flächen um, Füllfarben werden Rollen.
   - Teile werden über ihre Lage im Blatt benannt.
3. **Zusammensetzen:** `OFF`, `PIV` und `ORD` messen und eintragen. Prüfen in einer Vorschau neben dem Charakterblatt.
4. **Bewegungen schreiben.** Prüfen mit dem Posenblatt und im Garten.
5. **Prüfungen** aus Abschnitt 9 laufen lassen. Zum Durchsehen bekommt David Sammelblätter, nicht jedes einzelne Teil.

### Prompt-Vorlage (für den externen Bildagenten, englisch)

```
You are designing assets for the cozy gardening game "wachstum". Attached: (1) the gardener character sheet, (2) her paper-puppet parts sheet, (3) a game scene. Match their style exactly: flat colour areas with crisp edges, no outlines, no gradients, no texture inside shapes, chibi proportions, glasses/mouth/brows as filled shapes.
Colours (use only these; every colour must stay one flat area, the game swaps palettes): skin #f3c594, skin shadow #dc9670, brown #8c5530, dark brown #77493b, red #e3261c, yellow #e8ad2e, green #2e6b22, light green #6d955b, dark green #375831, cream #f2e4c2, metal #bcaa9e, near-black #1c1716, pink #d98d96.
Pure white background, no text, no ground shadows, at least 2048 px, all views at the same scale on one ground line, facing the viewer's right where not symmetric.

ASSET: [name, short description, size relative to the gardener]
SHEET A – turnaround: front, three-quarter front, side, three-quarter back, back.
SHEET B – paper puppet parts for front, three-quarter and side: [list of pieces, e.g. for a dog: head, ear near/far, body, tail in two segments, each upper and lower leg, collar], laid out separately with space between them; overlapping edges extend a little under the neighbouring piece so joints stay closed when rotated. Far-side pieces in the darker shade.
SHEET C (optional) – key poses as reference: [e.g. walk 4 frames, sit, lie down, sniff, bark].
Please deliver sheet A first and wait for feedback.
```

Für Dinge ohne Gelenke (Werkzeug, Topf) reicht Blatt A in einer Ansicht, plus eine zweite, wenn das Ding nicht symmetrisch ist.

## 9. Prüfungen

Automatisch, für jedes neue Teil und jede Bewegung:
- Nur Farben aus den Rollen: Die SVGs enthalten nur `{Rolle}`.
- Lesbarkeit: ein Sammelblatt in 60 und 110 px Höhe (wie `blatt-gaertnerin-22.jpg`).
- Posenblatt: Zeiten × Ansichten (wie `blatt-puppe-23.jpg`). Damit sieht man Fugen, Sprünge beim Ansichtswechsel und falsche Drehrichtungen.
- Szenenbild im Garten, ohne JS-Fehler.
- Größe: Gesamt-SVG je Figur unter 200 KB (Gärtnerin: 180 KB für drei Ansichten).
- Für Etappe 3 wie bisher: Build ohne Abweichung, Vergleichsstand unverändert, volle Testreihe.

### Tiere im Spiel (C3-4)

- **Kleintiere** (Falter, Hummel, Biene, Marienkäfer, Schnecke, Wurm) laufen im Spiel nach den Vorlagen aus Variante 26 (`KLEIN_SPEC`), mit drei Stufen nach Gerätepixeln: voll (über 16 px), einfach (5 bis 16 px), Punkt (unter 5 px, nie kleiner als 2,5 px, Hysterese 1,15). Die Größe der Tiere ist im Spiel nicht die echte mal 1,5 des Mockups: die Spielfigur ist 0,6 hoch für 1,6 m, der stärkste Zoom (2400 px je Meter) machte einen echten Marienkäfer nur 11 px lang. Es bleiben die Maße der bisherigen Sprites (Tabelle `GROESSE` in `66b-tiere-papier.js`), nicht größer als vorher.
- **Hund:** Dackel-Daumenkino aus Variante 25. Fellrollen: `B` Fell, `Bd` dunkel (Ohr, fernes Bein), `Bh` hell (Schnauze, Pfoten); `C K P R Y` bleiben aus der Palette (Bauch, Nase und Auge, Zunge und Wange, Halsband, Marke). Haben Fell und dunkle Stufe denselben Ton (schwarz), wird die dunkle Stufe leicht aufgehellt, damit sich fernes Bein und Ohr abheben. Stehohren, Ringelschwanz, Busch- und Stummelrute und Fellflecken gibt es im Daumenkino nicht.
- **Katzen, Vögel, Schwalben:** eigene Zeichenfunktionen für Papierschnitt (`65b-tiere-papier-zeichnung.js`): Linien als gefüllte Bänder und Sicheln, Fell in Grundton, Bauch hell, Abzeichen dunkel, ferne Teile in der dunklen Stufe (Mischung wie in der Palette), runde Augen mit Glanzpunkt, kein Umriss.

## 10. Offen


- **Hinten:** `b` und `qb` sind für die Gärtnerin da (README von C1, Abschnitt 24). Für neue Figuren ist das Teileblatt hinten (Blatt B der Vorlage oben, mit `qb` und `b`) noch zu zeichnen.
- **Kleine Detailstufe:** fehlt für die Puppe (Abschnitt 4).
- **Knien und Pflanzen:** noch nicht gebaut. Die Vorlage ist im Posenblatt.
- **Schatten:** Die Schattenkopie der Puppe nimmt noch die Kameraansicht statt der Sonnenansicht. Abhilfe wäre eine zweite Leinwand.
- **Leistung:** Die Puppe wird jedes Bild neu auf eine 378×462-Leinwand gezeichnet. Für viele Tiere auf einmal wäre ein vorab gezeichneter Bildvorrat je Bewegung billiger.
- **Requisiten:** Die Gießkanne ist von Hand gezeichnet. Sie sollte später aus einem Entwurf kommen, wie die Schaufel.

### Pflanzen (C3-5)
- **Papierschnitt statt Tinte:** Blatt, Stängel, Blüte, Frucht als flache Flächen aus Rollen; Falte als Halbschatten der Form, heller Schnittrand (`Papierkante`), die ganze Pflanze wirft einen versetzten Papierschatten (`PflanzenSchatten`). Linien nur als Stängel (Streifen mit runden Enden).
- **Stufen für Blüten und Früchte** (Merkmal etwa 9 Einheiten der Vorlage): punkt unter 5 px (Kleckse in der Hauptfarbe, Blüte und Frucht oben), einfach bis 16 px (Blüten und Früchte mit Rand verdickt, Linien mindestens 1,5 Einheiten, ohne Falte), voll darüber. Hysterese 1,15.
- **Zeichnung:** alle Pflanzen eines Bildes liegen auf gemeinsamen Tafeln (Atlas) und werden als ein Netz mit Alpha-Test gezeichnet.

### Bäume, Hecke, Wiese und Reste (C3-5b)
- **Karten statt Körper:** Baumkronen sind geschichtete Laubkarten (gewellte Kontur, Falte, aufgesetzte hellere Karte), Stamm und Äste flache Bänder, Früchte Papierscheiben, Blüten Fünfblatt-Karten; die Hecke eine Reihe überlappender Karten, die Wiese Grasbüschel-Karten. Alle Karten haben Papierschatten, Falte und helle Schnittkante und stehen zur Kamera.
- **Farbe:** Karten sind graue Masken, die Farbe kommt je Karte aus der Rolle (Laub, Herbst, Blüte, Frucht, Rinde); Jahreszeiten ändern die Farbe, nicht das Bild. Igel, Kot, Laubhaufen, Nistkasten und Futterhaus haben feste Rollenfarben.
- **Stufen** nach Gerätepixeln: Baum nach Kronenradius (7 und 26 px), Wiese nach Büschelbreite (5 und 11 px, fern nur hohes Gras); Blüten und Früchte nie unter etwa 3,4 px.
- **Alte Körper** bleiben als unsichtbare Träger (nur Schattenkarte) für Treffer und Schatten.

### Papierschnitt-Regler (C3-6)
- **Ein Regler für Kante und Papierschatten:** Gruppe `papierschnitt` im Stil papier (`an`, `staerke` 0 bis 2) plus Grundwerte für Tiere und Puppe; Pflanzen und Karten haben ihre in `pflanzen.papier`. Alle Maler fragen `PSC.f()`, `PSC.sA(a)`, `PSC.kw(w)` (`53-papierschnitt.js`). Neue Figuren, Tiere oder Dinge in Papierschnitt lesen von dort, keine eigenen Schattenwerte. Aus: `an: false` oder `staerke: 0`; stärker: `staerke` bis 2. Zur Laufzeit `__api.papierschnitt({ an, staerke })` (Tiertafeln gelten ab Laden), zum Prüfen `?schnitt=<Faktor>`.

### Paletten ausprobieren (C3-7, Palettenlabor)
Mit wenigen Farben experimentieren, ohne den Code anzufassen: eine Palette ist eine Tabelle „Farbe → Liste der Rollen“, gewählt wird sie in der Adresse. Der Standard (papier) bleibt dabei unberührt.

1. **Neue Palette anlegen.** Datei `prototype/src/js/00l-paletten-labor.js` öffnen (reine Daten, mit Erklärung im Kopf). Den Block `acht` kopieren, unter neuem Namen einfügen (z. B. `meine: { farben: [ … ] }`). Jede Zeile heißt `{ farbe: '#rrggbb', rollen: 'Rolle Rolle …', info: '…' }`: eine Farbe und alle Rollen, die sie bekommen. Welche Rollen es gibt, zeigt der Block `acht` (alle 68, nach Farben sortiert) und `STYLE.paletten.papier` in `00i-papier-gruppen.js`. Fehlt eine Rolle, gilt dafür die Farbe von papier; so kann eine Palette auch nur wenige Rollen ändern. Danach `python3 prototype/build.py`.
2. **Wählen.** An die Adresse `?palette=meine` hängen (z. B. `…/index.html?palette=meine`). Die Wahl wird gemerkt (localStorage `wachstum-palette`) und gilt beim Laden; ein Wechsel braucht Neuladen. Ein unbekannter Name gibt eine Warnung in der Konsole und den Standard. `__api.palette()` nennt die aktive Palette.
3. **Kontrast prüfen.** `python3 tests/stil/papier-zuordnung.py --kontrast --palette meine` zeigt, wie gut sich wichtige Paare trennen (Pflanze/Erde, Pflanze/Rasen, Figur/Rasen, Frucht/Erde) im Vergleich zu papier und markiert Paare unter 1,5. Darunter steht die Zahl der verschiedenen Farbwerte, die die Palette nach den Ableitungen wirklich hat, und welche Rollen noch keine Farbe haben.
4. **Effekte flach stellen.** Zu jeder Palette darf ein Block `effekte` gehören: `nach.stufen` (Lichtstufen der Flächen, 1 = eine) und `nach.stufenTief` (1 = keine Abdunklung), `nach.korn` (0 = kein Papierkorn), `nach.schattenTon` und `nach.lichtTon` (`[1,1,1]` = keine Tönung), `papierschnitt: { an: false }` (keine Kante, kein Papierschatten) und `flach: true` (`Rolle.d` und `Rolle.l` sind dieselbe Farbe wie die Rolle, sonst werden sie aus ihr gemischt: aus 8 Farben werden sonst 24 Töne). Eine Palette, die nur die Effekte einer anderen ändert, schreibt `wie: 'acht'` und nur `effekte` (Vorbild `acht-flach`). Wer für eine Stufe eine eigene Farbe will, trägt sie unter `stufen: { 'Holz.d': '#7a4a2a' }` ein. Die echte Schattenkarte bleibt; bei `schattenTon: [1,1,1]` ist sie unsichtbar.
5. **Zurück zum Standard.** `?palette=standard` anhängen (löscht die Wahl). Nichts anderes ist nötig.

Vorlagen: `acht` (8 Farben: Papiergrund, Tinte, Hellgrün, Dunkelgrün, Erde/Holz, warmer Akzent, Gelb, Blau; mit Ableitungen 24 Farbwerte) und `acht-flach` (dieselben 8 Farben, Effekte flach, genau 8 Farbwerte). Vergleichsblatt: `docs/stil/c3-7-paletten.jpg` (Skript `tests/stil/c3-7-paletten.py`). Der Bildvergleich nimmt mit `BV_PALETTE=NAME BV_OUT=<Ordner> node stil/bildvergleich.js aufnehmen --stil papier <Szene>` Bilder einer Palette auf.
