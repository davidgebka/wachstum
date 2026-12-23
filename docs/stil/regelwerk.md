# Stil-Regelwerk

Gilt für alles, was man im Garten sieht: Figuren, Tiere, Pflanzen, Bauten. Farben stehen in [`palette.md`](palette.md), Meldungen und Fenster in [`meldungen.md`](meldungen.md).

**Der Stil in einem Satz:** eine matte 3D-Welt wie ein Siebdruck, darin flache Figuren, Tiere und Pflanzen wie aus Papier geschnitten.

## 1. Was wie gebaut wird

| Art | Bauweise | Warum |
|---|---|---|
| Boden, Beete, Wege, Schuppen, Mauern, große Möbel, **Bäume, Hecken** | mattes, einfaches 3D ohne Texturen | drehbar, saubere Schatten |
| Menschen, Haustiere, Kleintiere | gezeichnete Tafel, zur Kamera gerichtet (`00m2`, `00n1`, `00n2` Figur; `00m3`, `00o` größere Tiere; `00k`, `66b` Kleintiere) | Ausdruck, Kleidung, Charakter |
| Pflanzen, Blumen, Handwerkszeug | gezeichnete Tafel | klare Umrisse gegen dunkle Erde |

- **Keine Umrisslinien, keine helle Schnittkante, keine Verläufe, keine Struktur in den Flächen.** Formen trennen sich durch Farbkontrast und Schatten.
- **Höchstens drei Töne je Material:** Grundton, dunkel für Schatten und Fernes, hell für Aufsätze.
- **Eine kühle Schattenfarbe** für alles.
- **Farben nur über Rollen** (`@Holz`) oder den Farbtopf (`TOPF.holz`), nie als Wert.
- **Nichts Regionales fest einbauen (E18).** Kleidung, Tiere, Bauten und Muster stehen in Katalogen und Regionspaketen. Erst der Katalogeintrag, dann die Zeichnung.

## 2. Formsprache

- **Mensch:** großer Kopf, freundlich gedrungen. Kopf mit Haar etwa 26 % der Höhe, Beine 24 %. Kurzer sichtbarer Hals, runde Schultern.
- **Gesicht:** Augen als schwarze Ovale mit hellem Glanzpunkt auf halber Kopfhöhe, rosa Wangen, kleine Nase, kleiner Mund. Brille, Brauen und Mund sind gefüllte Flächen und dick genug, um am Handy nicht zu flimmern.
- **Tiere:** dieselbe Verniedlichung, Kopf 35 bis 45 % der Körperlänge, runde Augen mit Glanzpunkt, Fell in zwei bis drei Flächen.
- **Kleidung:** Muster nur als Streifen oder Punkte, mindestens 1,5 % der Figurenhöhe breit.
- **Dinge:** dieselben Rundungen; Holz mit höchstens zwei Streifen Maserung, Metall mit einer hellen Kante.
- **Fernes** (hinteres Bein, hinterer Arm, hinteres Ohr) nimmt den dunklen Ton. Daran liest man die Tiefe.

## 3. Zeichenfläche und Ansichten

| | Figur (`NATIV_PUP`) | größere Tiere (`NATIV_TIER`) |
|---|---|---|
| Fläche | 200 × 240, Mitte x = 100 | 128 × 96 |
| Boden | y = 231 | y = 90 |
| Blick | nach rechts, links durch Spiegeln | nach rechts, links durch Spiegeln |

| Art | Gezeichnete Ansichten |
|---|---|
| Menschen | 5: vorn `f`, schräg `q`, Seite `s`, schräg hinten `qb`, hinten `b` |
| Hund, Katze | Seite; Ziel für neue Vierbeiner: 5 wie Menschen |
| Igel, Schnecke, Ente | bis 3: vorn, Seite, hinten |
| Vögel, Insekten | 2: Seite, vorn oder oben |
| Pflanzen | 1, unsymmetrische 2 |

## 4. Reihenfolge der Ebenen

**Figur:** Rückhaar, Zopf → Dinge auf dem Rücken → Beine, Schuhe → Oberkörper, Mantel → Gürtel, Latzhose → Hals → Kopf → Bart, Gesicht, Brille → Vorderhaar → Hut → Dinge in der Hand.

**Größere Tiere:** Schwanz → ferne Beine → Körper, Brust, Muster → nahe Beine → fernes Ohr → Kopf, Schnauze → nahes Ohr → Gesicht → Beigaben der Pose (Schlaf-z, Krümel).

Fallstricke:
- Latzhose von hinten zeigt nur gekreuzte Träger, keinen Latz.
- Mantelärmel und Fäustlinge liegen außen, nie unter dem Werkzeug.
- Beim Knien und Sitzen das Becken mitzeichnen, sonst klafft eine Lücke.
- Bildnummern immer absichern: `Math.floor(Math.abs(f)) % N`.
- `drawChr`, `drawDog(g, o, pose, f)` und `drawCat(g, pose, f)` behalten ihre Aufrufform.

## 5. Detail nach Größe auf dem Schirm

Für alles Kleine (Insekten, Schnecken, Blüten, Früchte), gemessen in Gerätepixeln:

| Stufe | Länge | Bild |
|---|---|---|
| Punkt | unter 5 px | Scheibe in der Hauptfarbe, nie kleiner als 2,5 px |
| einfach | 5 bis 16 px | Umriss und ein Akzent |
| voll | über 16 px | alles |

Beim Wechsel gilt eine Hysterese von 1,15, damit nichts flackert. Jede Art nennt ihre Hauptfarbe selbst.

## 6. Bewegung

- Posen und Gesten sind Funktionen von Zeit und Ansicht. Handlungen am Beet blicken zum Beet, Gefühle zur Kamera.
- Was in der Hand liegt, dreht sich nicht mit dem Arm, sondern behält seinen eigenen Winkel.
- Blinzeln etwa alle drei Sekunden.
- Der Sprung zwischen den Ansichten ist gewollt, wie beim Papiertheater.

## 7. Prüfen vor der Übernahme

1. `python3 prototype/build.py`, `node tests/check-regions.js`.
2. `tests/puppe-katalog.spec.js`: jeder Katalogeintrag und jede Tierpose zeichnet ohne Fehler.
3. Ansehen in 60 und 110 px Höhe und im Garten: keine Lücken, nichts verdeckt Werkzeug oder Gesicht.
4. Erde gegen Rasen und Pflanze gegen Erde müssen in Sonne, Abend und Nacht lesbar bleiben.

## 8. Neue Figuren und Tiere aus Bildentwürfen

Ablauf: Prompt schreiben → David lässt die Bilder erzeugen und legt sie nach `entwuerfe/` → nachzeichnen oder mit `tools/figuren/` umsetzen → prüfen wie oben.

Immer mitschicken: `entwuerfe/gaertnerin-extern-1.jpg`, `entwuerfe/gaertnerin-extern-teile.jpg` und ein Bild aus dem Spiel.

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

Beispiel für den Teil ASSET (Dackel, so benutzt):

```
A friendly standard dachshund, the gardener's companion. Warm brown coat, cream belly, chest and paws, darker floppy ears, black nose, round black eyes with a small cream highlight, a pink cheek spot like the gardener's. Optional: a red collar with a small yellow tag. Large head (about 40 % of the body length), long sausage body, very short legs. Size: nose to tail tip about 60 % of the gardener's height, shoulder height about 22 %.
SHEET C – side view: walk cycle (4 frames), trot (4 frames), sitting, lying stretched out, curled up asleep, sniffing, barking, wagging (two tail positions), begging on hind legs.
```

Für Dinge ohne Gelenke reicht Blatt A in einer Ansicht.

**Vorhandene Entwürfe** in `entwuerfe/`: Gärtnerin (Charakterblatt, Teile, hinten, Posen, Gesichter, Farbvarianten), Garderobe, Dackel. In `c1-varianten/` liegen dazu Szenenbilder zum Mitschicken; `varianten.html` ist die Bühne, aus der `tools/figuren/tier-export.py` die Tierdaten des Spiels (`00k-tier-daten.js`) erzeugt.

## 9. Vorbilder

Nur für Farbe, Licht und Stimmung, nie zum Nachbauen. Die Bilder selbst liegen nicht im Projekt, weil es Werke anderer sind.

| Vorbild | Was wir davon nehmen |
|---|---|
| Enikő Eged, „Heart Horse“ (PSTR Studio) | Siebdruck-Körnung, Kobalt gegen Anthrazit, Terrakotta, keine Umrisse |
| Madelen Möllard, „Poppies“ (PSTR Studio) | drei Buntfarben auf Altrosa und Creme, lesbar aus der Ferne |
| Architekturdruck „Wintergarten“ (PSTR Studio) | steile Isometrie, Oliv und Creme |
| Mutazione (Spiel) | Ebenen im Dunst, helle Figur als Blickpunkt |
| Chants of Sennaar (Spiel) | plakative Flächen |
| Japanische Farbholzschnitte (Shin-hanga, vermutlich Kawase Hasui) | Abendlicht, Laub als Polster, Tiefe durch Hell und Dunkel |
| Isometrische Gartenbilder | Garten als Platte auf hellem Grund, klare Erde gegen Rasen |

Ausführlich: `docs/regionen/stilblatt.txt`.

## 10. Offen

- Hund und Katze in weiteren Ansichten.
- Kleine Detailstufe für die Figur: Muster und Werkzeug am Gürtel vereinfachen, wenn sie unter 120 px hoch ist.
- Eigener Stil je Region, siehe Ideenliste in `docs/11-roadmap.md`.
