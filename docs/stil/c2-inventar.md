# C2-Inventar: was den Look des Spiels bestimmt

Stand: Repo `/home/user/wachstum`, Quelle `prototype/src/js/*.js` (ohne `index.html`, `shell.html`, `artifact.html`). Nur Analyse, keine Code-Änderung.

Erfasst: Farbliterale (`#rgb`, `#rrggbb`, `0xrrggbb`, `rgb()`/`rgba()`, `new THREE.Color`), Material-Erzeugungen (inkl. Helfer `lam()`), Licht und Renderer-Einstellungen, Canvas-Texturen, Farbcode im Laufzeitbetrieb, Farben in den Regionpaketen.

Methode (reproduzierbar):

```
grep -n -o -E "#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|0x[0-9a-f]{6}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|new THREE\.Color\([^)]*\)" *.js
grep -o -E "(new THREE\.[A-Za-z]*Material|\blam)\(" *.js
grep -n -E "Light\(|setClearColor|shadowMap|fog" *.js
grep -n -E "getContext\('2d'\)|spriteTex\(|hiTex\(|texChr\(" *.js
```

Zählweise: „Vorkommen“ = Treffer im Text (ein Literal pro Treffer, auch wenn mehrere in einer Zeile stehen). „verschieden“ = verschiedene Werte je Datei (Groß-/Kleinschreibung egal; `#fff` und `#ffffff` gelten hier als zwei Werte).

## Zusammenfassung

Summen: **1318 Farbliterale-Vorkommen, 893 verschiedene Werte** (dateiübergreifend). **168 Material-Erzeugungen** in 20 Dateien. **4 Lichter** im Spiel (2 Hauptlichter, 2 in der Schuppen-Vorschau), **0 Nebel**, **kein Schatten-Map** (Schatten sind gemalte Blob-Sprites). **2 Renderer-Clear-Stellen**, **22 Canvas-2D-Stellen** in 16 Dateien (plus Helfer `spriteTex`, `hiTex`, `texChr`).

| Datei | Farbliterale (Vorkommen / verschieden) | Materialien | Licht | Canvas-Texturen (Zeile) | Per-Frame-Farbcode (Zeile) |
|---|---|---|---|---|---|
| 01-formen.js | 19 / 18 | – | – | – | – (Helfer `lerpC` L164) |
| 15-region-jp.js | 30 / 23 | – | – | – | – (Paketdaten: Boden, Himmel, Schuppen) |
| 15-region-lig.js | 32 / 27 | – | – | – | – (Paketdaten) |
| 15-region-sued.js | 34 / 28 | – | – | – | – (Paketdaten, Referenz) |
| 16-haustiere.js | 26 / 21 | – | – | – | – |
| 20-kulturen.js | 26 / 26 | – | – | – | – (Palette `COL` L37) |
| 25-obst.js | 12 / 10 | – | – | – | – |
| 28-schuppen.js | 9 / 9 | – | – | – | – (`SHEDCOL` aus Paket) |
| 40-simulation.js | 29 / 26 | – | – | – | Formelfarben `nCol/wCol/hCol` L438–445 (Aufruf in 60 L188–190, 80) |
| 50-zustand.js | 26 / 25 | – | – | – | – (Hauttöne, Haare, Kleidung) |
| 55-pflanzenbild.js | 54 / 54 | – | – | 2 (L165, L178) | – |
| 60-szene.js | 94 / 79 | 48 | Hemi L13, Sonne L14; Sonnen-Sprite L271 | 6 (L22, L41, L182, L229, L244, L271) | Baumfarben L111–116 (Blüte, Früchte), Beet-Overlay L188–190 |
| 60b-schuppen.js | 38 / 32 | 19 | – | 1 (L5) | – |
| 60c-einfassung.js | 11 / 11 | 5 | – | – | – |
| 62-tiere.js | 16 / 13 | 4 | – | Helfer `spriteTex` (L3) | – |
| 63-wetter.js | 13 / 12 | 2 | – | – | L19–25 (Rasen, Schnee, Komposthaufen) |
| 64-figur.js | 144 / 98 | 4 | – | über `spriteTex` (L325 ff.) | – |
| 65-aktualisieren.js | 2 / 2 | – | Sonnen-Intensität L29 | – | L29 (Sonne), L82 (Platzring) |
| 66-getier.js | 298 / 212 | 10 | – | Helfer `hiTex` (L6) für alle Tierbilder | L564 (Tonnenfarbe) |
| 67-haustiere.js | 7 / 7 | – | – | 1 (L104) | – |
| 67-hund.js | 7 / 7 | 2 | – | – | – |
| 68-zustaende.js | 12 / 12 | 8 | – | 2 (L16, L23) | – |
| 70-kamera.js | 10 / 7 | 3 | – | 1 (L164) | – |
| 80-panel.js | 23 / 19 | – | – | – | – (Balken über `hCol`, L175–180) |
| 81-baum-panel.js | 26 / 21 | – | – | – | – |
| 82-editor.js | 9 / 4 | – | – | – | – |
| 83-cozy.js | 83 / 45 | – | – | 2 (L363, L403) | – |
| 84b-baumplatz.js | 10 / 8 | 6 | – | – | – |
| 85-spass.js | 12 / 8 | 3 | – | – | L169 (Ballfarbe) |
| 85b-objekte.js | 0 / 0 | – | – | 1 (L16) | – |
| 85c-vogelscheuche.js | 14 / 14 | 8 | – | – | L25, L32 (Stoff, Hut, Feld) |
| 85e-teich.js | 26 / 25 | 11 | – | – | L57 (Wasser nach Temperatur, Eis), L67 |
| 85f-hecke.js | 28 / 28 | 8 | – | – | L33, L38, L69 (Laub, Blüte, Wasser) |
| 85g-baukasten.js | 7 / 7 | 2 | Hemi L17, Richtungslicht L17 (Vorschau) | – | – |
| 85h-strom.js | 24 / 20 | 4 | Hemi L57, L88; Sonne L88 | 1 (L59) | L87–93 (Abendstimmung, Lichterkette) |
| 85i-bauen.js | 20 / 18 | 18 | – | – | – |
| 86-tagebuch.js | 2 / 2 | – | – | – | – |
| 87-vorkultur.js | 15 / 13 | – | – | – | – |
| 88-sammeln.js | 6 / 5 | – | – | – | – |
| 88b-vogelbuch.js | 1 / 1 | – | – | 1 (L34) | – |
| 89-fruchtfolge.js | 1 / 1 | – | – | – | – |
| 90-zeit.js | 21 / 14 | – | – | 1 (L113, Pixel-Auslese) | Clear-Farbe L112 (`bg`) |
| 91b-rast.js | 27 / 22 | – | – | – | – (Vesper-Bilder über Zeichenfunktionen) |
| 93-wiese.js | 13 / 12 | 3 | – | 1 (L72, Wiesen-Overlay) | – |
| 99-start.js | 1 / 1 | – | Clear `0x000000` alpha 0 (L25) | 1 (L82) | L25 (Clear pro Frame) |

Hinweis zu Zeilen: Mehrere Literale stehen oft in einer Zeile (besonders 55, 66, 85f, 15-region-*). Die Zeilennummern in den Abschnitten sind Fundstellen, keine vollständigen Listen.

## 1. Farbliterale: Verwendung je Datei

Die vollständige Liste jedes Werts mit Zeilen steht im Anhang unten.

- **01-formen.js** (L166): Palette der Pflanzenteile (Stiel, Blatt, Blüte, Frucht) in `PAL`; `lerpC` (L164) mischt Hex-Werte per Formel.
- **15-region-jp/lig/sued.js**: je Region Schuppen-Wände, Dächer, Türen, Rahmen (`shed`), Boden (`ground.soil`, `path`, `lawn`) und Himmel/Licht (`scene`). Details in Abschnitt 6.
- **16-haustiere.js**: Fell- und Federfarben der Haustiere (Hund, Katze, Huhn).
- **20-kulturen.js** (L37): `COL` = Farbe je Kultur-Kürzel (z. B. `T` Tomate `#e0603f`, `b` Bohne `#2f7d57`). Zentrale Kulturfarbe, u. a. in 85, 87, 88 genutzt.
- **25-obst.js**: Obstfarben, Blütenrosa, Sorte-Töne.
- **28-schuppen.js**: `SHEDCOL` liest die Schuppenfarben aus dem Regionpaket (`regF('shed')`).
- **40-simulation.js** (L438–445): Verlaufsfarben für Boden-Feuchte, Wasser, Gesundheit (`nCol`, `wCol`, `hCol`) und Blatt-Paletten (`NPALE`, `DRYPAL`, `PEEPAL`, `BLIGHT`).
- **50-zustand.js** (L5–11): Figur-Palette `CHR` (Haut 6 Töne, Haar 6, Oberteil 6, Hose, Schuhe).
- **55-pflanzenbild.js** (L133 ff.): Pflanzenbild-Farbsätze pro Kultur, Schatten `rgba(20,40,20,0.13)` (L174). Erzeugt Textur aus SVG-Formen.
- **60-szene.js**: Himmel, Boden, Wege, Holz (`woodCv` L41: `#c99f72`, `#bf9468`, `#c6996c`), Bodenkreis, Himmelsrichtungen (L22: Weiß, `#2b3a30`), Sonne (`#f2b632` L271), Platzring `0x2f7a3f` (L265), Sonnenbogen `0xe9a91c` (L270), Schatten `0x2a2620` (L258, L275), Risse `0xc9d8d6` (L139), Töpfe `0xb8643c` (L133), Baumfarben (L77, L111–116).
- **60b-schuppen.js**: Schuppen-Bauteile (Wand, Dach, Rinne `0x9aa3a3`, Glas `0x9cc4cf`, Tür, Rahmen) und Canvas-Textur (L5) mit Fugen-Grau und Schatten-`rgba`.
- **60c-einfassung.js** (L21, L46): Einfassung (Holzzaun, Trockenmauer, Bambus) mit Steintönen und Erde `#4a3a2a`, `#8f9a4c`.
- **62-tiere.js** (L6–12): Biene, Marienkäfer und Igel als Sprites; Igel-Stacheln in vier Brauntönen.
- **63-wetter.js** (L4–6): Regen `0x55799a`, Schnee `0xffffff`; Haufen-Farben `0x7a6a3a` / `0x3a2a1c` (L24–25).
- **64-figur.js**: Gärtnerinnen-Figur; Farbe über `shade()` (L4, 37 Aufrufe) abgedunkelt/aufgehellt; Werkzeug `#b88a52`, `#8a6638` (L505).
- **66-getier.js** (298 Vorkommen): alle Tiere und Insekten, meist inline in den Zeichenfunktionen: Katzen (`CATC` L16, `CATPAL` L75), Vögel (`BIRD` L100), Schwalben (`AIR` L174), Schmetterlinge (`BFLY` L192), Schnecke (L201), Wurm (L206), Kot (L211), Nest/Baum (L219–261), Tonne (L564).
- **67-hund.js** (L75): Sandkasten-Hügel `0xd9c08a`, Loch `0x4a3524`.
- **67-haustiere.js**: Canvas-Zeichnung (L104) mit Inline-Farben.
- **68-zustaende.js** (L5–29): Vlies `0xffffff` mit Emission `0x9a9a96`, Leim `0x6f7f3a`, Band `0xe8d9a0`, Netz (Canvas), Mulch-Textur `#a89050`.
- **70-kamera.js** (L165–168): Orientierungswürfel mit Beschriftung, Ring `0x9aa59c`, Richtungsmarke `0xe0603f`.
- **80-panel.js / 81-baum-panel.js / 82-editor.js**: Status-Farben in Balken, Verläufen (`linear-gradient` mit Hex, Zeile 14–16), SVG-Symbole, Standard-Fallbacks `#888`, `#9a8`, `#c8ad74`.
- **83-cozy.js** (L4–7): Zustands-Tabelle `ok`, `dry`, `hungry`, `sick`, `aphid` … mit Farbe je Zustand (45 verschiedene Werte); Canvas-Ausschnitte L363, L403.
- **84b-baumplatz.js** (L9–16): Baumplatz-Markierung (grün `0x2f8a5a`, Orange `0xc8662f`, Kronen-Ring) als Basic-Material.
- **85-spass.js**: Ball-Farben (`COL`-Fallback `#e0603f`, `#8a9a6a`), Tor-Holz `0xffffff`/`0x8a6a44`.
- **85c-vogelscheuche.js** (L7–9): Holzpfahl, Kopf `0xe2cf9a`, Mantel und Hut aus `SCOAT`/`SHAT`, Schutzkreis `0x8fbf6a`.
- **85e-teich.js** (L6–9, L92): Wasser `0x6aa3b5` (Phong, transparent), Ufer, Schilf, Seerosen, Fisch `0xf07a28`, Ring; Wasserfarbe per Temperatur (L57).
- **85f-hecke.js** (L6–7, L38, L56–69): Heckenlaub, Blüte (`#fbeef0` / `#fbfbf2`), Badewasser `#8fc0cf` / `#e3eef2`, Lehm `0xb9805a`.
- **85g-baukasten.js** (L17–23): Vorschau-Licht und Gras-Farbe aus `GRD.lawn.sum`, Holz `#c99f72`, Wand-Standard `#d8cfc0`, Blech `#8f9aa0`.
- **85h-strom.js** (L57–93): Abend-Licht `0x7f8fc4` (Himmel), `0xff9a5a` (Sonne), Lichterkette `LCOL` (L61: warm `0xffc874`, kalt `0xe6f0ff`, bunt), Springbrunnen `0xdff2f8`.
- **85i-bauen.js**: Bauteile (Holz `0xb88a5a`, Metall `0x7d8789`, Tarp `0x4f8a6a`, Schlauch `0x3f8a5a`, Messing `0xc9a24a`, Rot `0xc0392b`) als Lambert-Materialien.
- **87-vorkultur.js**: Anzucht-Schalen (`#cfe3ef`, `#b9a27e`), Keimlinge (`#6a8f4a`, `#5c8a46`), Töpfe (`#c8693f`).
- **88-sammeln.js / 88b-vogelbuch.js**: Korb-Farben je Kultur, Mengen-Symbole (`#c0503a`, `#3f7fae`, `#2f7d57`).
- **89-fruchtfolge.js**: eine Farbe.
- **90-zeit.js** (L8, L13, L47–56): Tageszeit-Bögen (`#cfe3b0` …), Zeiger `#e0603f`, Icons `#3f7fae`, `#c0503a`, `#6f9a3c`. Erzeugt Zeit-Thumbnails über Render-Target (L112).
- **91b-rast.js** (L91–95): Vesper-Speisen (Brezel `#b5773a`, Brot `#d9a65c`, Käse `#f0cf5a`, Radieschen `#c8323c`).
- **93-wiese.js** (L21–22, L48, L72): Gras-Vertexfarben, Blumen-Oktaeder, Wiesen-Overlay als Canvas-Textur.
- **99-start.js** (L25, L82): Clear-Farbe transparent, Figur-Bild in Canvas.

## 2. Material-Erzeugungen

Sammelzeile: 168 Erzeugungen (`new THREE.*Material(` oder Helfer `lam()`, das `MeshLambertMaterial` baut) in 20 Dateien. Typen: `MeshLambertMaterial` (matt, lichtabhängig), `MeshPhongMaterial` (Glanz, Wasser), `MeshBasicMaterial` (ungelichtet, Schatten/Ringe/Overlays), `SpriteMaterial`, `LineBasicMaterial`, `PointsMaterial`.

| Datei (Zeile) | Typ | Verwendung |
|---|---|---|
| 60-szene.js L16 | Lambert (Helfer `lam`) | Standard-Matte für alle Gartenteile |
| 60-szene.js L23 | MeshBasic + Canvas-Map | Himmelsrichtungs-Plättchen N/O/S/W |
| 60-szene.js L77 | Lambert, Phong | Baumstamm, Krone, Früchte (`TREES3`) |
| 60-szene.js L123–126 | Lambert | Erdhügel (Komposthaufen, `0x3a2a1c` L126) |
| 60-szene.js L133 | Lambert | Topf `0xb8643c` |
| 60-szene.js L139 | LineBasic | Risse im Boden `0xc9d8d6` |
| 60-szene.js L173 | LineBasic | Beetrand (EdgesGeometry) |
| 60-szene.js L251–258 | Sprite, MeshBasic | Pflanzen-Sprite, Oberseite, Blob-Schatten, Schatten `0x2a2620` |
| 60-szene.js L262, L265 | MeshBasic | Auswahlring, Platzring `0x2f7a3f` |
| 60-szene.js L270 | LineBasic | Sonnenbogen `0xe9a91c` |
| 60-szene.js L271 | Sprite + Canvas | Sonnenscheibe |
| 60-szene.js L275 | MeshBasic | Wandschatten `0x2a2620` |
| 60b-schuppen.js L30–69 | Lambert (`lam`) | Schuppenteile, Wand-/Dach-/Tür-Maps, Rinne `0x9aa3a3` L51 |
| 60c-einfassung.js L32–67 | Lambert | Einfassung, Erdbeet |
| 62-tiere.js L6–12 | Sprite, Phong | Biene, Marienkäfer, Igel |
| 63-wetter.js L4–6 | LineBasic, Points | Regen, Schnee |
| 64-figur.js L332, L385 | MeshBasic (alphaTest) | Haare/Werkzeug-Flächen |
| 64-figur.js L505 | Lambert | Werkzeug `#b88a52`, `#8a6638` |
| 66-getier.js L8, L222 | MeshBasic | Flächen für Tier-Sprites, Loch `0x2a1d12` |
| 66-getier.js L219–261 | Lambert (`lam`) | Nest, Baum, Ast-Farben |
| 67-hund.js L75 | Lambert, MeshBasic | Sand, Loch |
| 68-zustaende.js L5–29 | Lambert, MeshBasic | Vlies, Band, Leim, Antenne, Netz, Mulch |
| 70-kamera.js L165–168 | MeshBasic | Würfel, Ring, Richtungs-Kugel |
| 84b-baumplatz.js L9–16 | MeshBasic (`depthTest: false`) | Baumplatz-Markierungen |
| 85-spass.js L161–169 | Lambert | Tor, Ball |
| 85c-vogelscheuche.js L7–9 | Lambert, MeshBasic | Pfahl, Kopf, Mantel, Schutzkreis |
| 85e-teich.js L6–9, L92 | Phong, Lambert, MeshBasic | Wasser, Ufer, Schilf, Fisch, Ring, Vorschau |
| 85f-hecke.js L6–7, L56 | Phong (flatShading) | Laub, Blüte, Lehm, Badewasser |
| 85g-baukasten.js L18–19 | Lambert | Vorschau-Gras, Tonne |
| 85h-strom.js L72–85 | LineBasic, MeshBasic, Sprite (additiv) | Kabel, Lampen, Glühen, Springbrunnen |
| 85i-bauen.js L46–126 | Lambert, MeshBasic | Bauteile (Holz, Metall, Tarp, Schlauch, Messing, Rot) |
| 93-wiese.js L21–48 | Lambert (vertexColors) | Gras, Blumen, Wiesen-Overlay |

Die Phong- und Basic-Materialien sind bewusst gewählt (Wasser glänzt, Schatten/Ringe sind unbeleuchtet). Die Lambert-Helfer `lam(c, o)` (60 L16) nehmen Hex oder Zahl und setzen sie in Lambert um; das ist die zentrale Stelle, an der ein Stil-Paket eingreifen könnte.

## 3. Licht, Nebel, Clear, Schatten

- **Hauptlichter** (60-szene.js L13–14): `HemisphereLight(SCN.hemi[0], SCN.hemi[1], 0.62)` und `DirectionalLight(SCN.sun, 0.5)`. Farben und Ort kommen aus dem Regionpaket (`scene.hemi`, `scene.sun`).
- **Vorschau-Licht Schuppen-Baukasten** (85g-baukasten.js L17): fest `0xffffff`/`0xa89878` (Hemi, 0.62) und `0xfff3dc` (Richtungslicht, 0.5). Nicht aus dem Paket: Abweichung, siehe Auffälligkeiten.
- **Sonnenintensität je Tag** (65-aktualisieren.js L29): `sunL.intensity = base * (1 - 0.75 * eveK)`, Basis 0.5 (Sonne über Horizont) oder 0.1 (unter Horizont).
- **Abendlicht** (85h-strom.js L57, L87–88): `hemi.intensity = 0.62 - 0.4 * eveK`; Hemi-Farbe Lerp zu `0x7f8fc4`, Sonnenfarbe Lerp zu `0xff9a5a`; `eveK` gleitet mit `dt * 2.5` (siehe Abschnitt 5).
- **Nebel**: keiner (`scene.fog` wird nicht gesetzt).
- **Schatten**: keine Schatten-Karte (`shadowMap`, `castShadow`, `receiveShadow` nicht verwendet). Schatten sind gemalte Blob-Sprites (60-szene L255 `blobT`), flache Schattenmeshes mit `0x2a2620` (L258, L275).
- **Renderer**: `WebGLRenderer({ alpha: true, antialias: true })` in 60-szene.js L4, 70-kamera.js L162 (Würfel), 85g-baukasten.js L67 (Vorschau). Pixel-Verhältnis max. 2.
- **Clear-Farbe**: 99-start.js L25 `setClearColor(0x000000, 0)` (transparent; der Himmel ist CSS), 90-zeit.js L112 `setClearColor(bg, 1)` für Zeit-Thumbnails.
- **Himmel** (60-szene.js L11–12): CSS-Variable `--scene` mit `light-dark(SCN.sky[0], SCN.sky[1])`; Hügel-Verlauf `SCN.hill` und `SCN.haze` als `linear-gradient` am Stage-Element. Abend-Overlay `#eveSky` (85h-strom.js L48) mit Deckkraft per Code.

## 4. Canvas-gemalte Texturen

16 Dateien mit Canvas-2D-Zeichnung (22 `getContext`-Stellen plus Helfer):

- **Gras und Wege**: 60-szene L41 (Holzdielen `#c99f72`), L182 (Beet-Erde je Beet, `b.soilCv`), L229 (Erdflächen-Bemalung nach `b.faceCols`), 93-wiese L72 (Wiesen-Overlay als `ImageData`).
- **Pflanzen**: 55-pflanzenbild L165 (SVG-Formen → Textur mit `drawShapes`), L178 (Alpha-Auslese). 64-figur und 66-getier über Helfer `texChr` / `hiTex`: Figur-Posen, Katzen, Vögel, Schmetterlinge, Schnecke, Wurm, Kot, Nest.
- **Schuppen**: 60b-schuppen L5 (Wand-/Dach-Maps, Fugen, Schatten `rgba`).
- **Sonne/Licht**: 60-szene L244 (Radial-Glühen), L271 (Sonnenring `#f2b632`), 85h-strom L59 (Lichterkette-Glühen, Radial `rgba(255,255,255,…)`).
- **Figur**: 83-cozy L363, L403 (Ausschnitt und Zeichnen), 99-start L82 (Figur-Bild).
- **Sonstiges**: 62-tiere L3 (`spriteTex`-Helfer), 67-haustiere L104 (Haustier-Bild), 68-zustaende L16 (Netz) und L23 (Mulch `#a89050`), 70-kamera L164 (Würfel-Flächen `bg`), 85b-objekte L16 (Objekt-Bild), 88b-vogelbuch L34 (Vogel-Bild), 90-zeit L113 (Pixel-Auslese).

## 5. Laufzeit: Farben und Licht pro Frame

Schleife: `99-start.js` (L6–26) ruft jeden Frame `eveTick` (L21) und `refresh()` (L12), dazu `updScare` (85c) und `pauseTick` (91b).

- **99-start.js L21**: `eveTick(now, dt)` → Abendstimmung (siehe unten).
- **85h-strom.js L87–93**: Hemi-Intensität und -Farbe, Sonnenfarbe und -Intensität, `eveSky`-Deckkraft, Lichterketten-Glühen (`gk`), Farbe der Lampen aus `LCOL` oder `0x9a978c` bei Dunkelheit.
- **65-aktualisieren.js L2, L29, L82**: Sonnenposition und -intensität (L29), Platzring-Farbe `0xd9761f` / `0x2f7a3f` (L82), Pflanzen-Deckkraft (L2).
- **60-szene.js L111–116** (`updTree`, bei jedem Tree-Update): Kronenfarbe per Lerp zwischen Frühjahr, Sommer, Herbst (`lerpC` mit `#a9cf7a`, `#6e9e58`, …), Blütenfarbe `sp.blos`, Frucht-Reife `sp.unripe → sp.col`.
- **60-szene.js L188–190**: Beet-Overlay (Boden, Wasser, Gesundheit) mit `nCol`/`wCol`/`hCol` pro Pflanze.
- **63-wetter.js L19–25** (Wetter-Update): Rasenfarben je Jahreszeit und Schnee-Anteil (`WHITE` lerp), Seitenfarbe, Komposthaufen-Farbe `0x7a6a3a` → `0x3a2a1c` bei Trockenheit.
- **66-getier.js L564**: Tonnenfarbe `0x2b383c` oder `0x3c6c8a` je Füllstand.
- **85c-vogelscheuche.js L25, L32**: Schutzkreis-Deckkraft, Mantel- und Hutfarbe je Stand.
- **85e-teich.js L57**: Wasserfarbe per Lerp `#6aa3b5` → `#7d9c45` (Temperatur/Grün), Eis `#dbe9ef`.
- **85f-hecke.js L33–69**: Laub- und Blütenfarbe je Hecke, Wasserfarbe `#8fc0cf` oder Eis `#e3eef2`.
- **85-spass.js L169**: Ballfarbe aus `COL` je Kultur.
- **40-simulation.js L438–445** (`nCol`, `wCol`, `hCol`): Verlaufsfunktionen, werden in 60 L188–190 und 80 L175–180 aufgerufen.
- **Nicht pro Frame, sondern beim Neuaufbau**: 85i (Bauteilfarben), 60b (Schuppenbau), 68 (Vlies), 67 (Hund).

## 6. Regionpakete: Farben und Dekor

Die Pakete 15-region-jp.js, 15-region-lig.js und 15-region-sued.js (Süddeutschland, Referenz) enthalten je dieselben Felder:

| Feld | Paket | Literale | Wo verbraucht |
|---|---|---|---|
| `shed.col` (Wand, Dach, Tür, Rahmen), `shed.wall/roof/door/frame` (Palette je Teil), `kit.col` | jp L10–15; lig L11–16; sued L47–50 | je 6–30 | 28-schuppen.js (`SHEDCOL`), 60b-schuppen.js (`regF('shed')`), 85g-baukasten.js (Vorschau) |
| `ground.soil` (zwei Erdtöne), `ground.path`, `ground.lawn` (win, spr, sum, dry, aut, side) | jp L19; lig L20; sued L56 | je 8–9 | 60-szene.js (`GRD.path`, `GRD.lawn`, `GRD.soil`), 60c-einfassung.js (`GRD.soil[0]`), 63-wetter.js (`LAWNC`), 68-zustaende.js (`GRD.soil[0]`), 85g-baukasten.js (`GRD.lawn.sum`) |
| `scene.sky`, `scene.hemi`, `scene.sun`, `scene.hill`, `scene.haze` | jp L21; lig L22; sued L58 | je 6–8 | 60-szene.js L11–14 (CSS-Himmel, Hügel, Licht), 85h-strom.js (Hemi-Basis) |

Weitere Paketfelder ohne eigene Farben: `cats`, `fauna`, `pets` (Namen und Arten, Farben kommen aus 16/66/67), `birds` (Vogelnamen; Zeichnung in 66-getier.js `BIRD`), `amb` (Geräusche), `say`, `water`, `pause` (Vesper-Speisen, Farben in 91b-rast.js).

Auffällig: Pflanzen-, Tier- und Figurenfarben sind **nicht** im Paket, sondern im Code (01, 20, 25, 50, 55, 66, 64). Ein Regionwechsel ändert also nur Boden, Schuppen, Himmel und Licht.

## Anhang: alle Farbwerte je Datei

Format: Wert (Zeilen; `×n` = n Treffer in derselben Zeile oder mehreren). Werte in Kleinschreibung. Gleiche Farbe mit anderer Schreibweise (`#fff`, `#ffffff`, `0xffffff`) ist hier getrennt gelistet.

### 01-formen.js – 19 Vorkommen, 18 verschiedene Werte
`#c9a27a` (L166), `#4f7f4a` (L166), `#5f9e6e` (L166), `#3f7d57` (L166), `#9fcd84` (L166), `#6f9f8f` (L166), `#8cc47a` (L166), `#f2c84b` (L166), `#f29a3a` (L166), `#b8612a` (L166), `#f4f1e6` (L166), `#a08ad8` (L166), `#8f7cc4` (L166,166 ×2), `#e3b25a` (L166), `#ee8a3c` (L166), `#e0432f` (L166), `#8fbf4a` (L166), `#5f9e3e` (L166)

### 15-region-jp.js – 30 Vorkommen, 23 verschiedene Werte
`#4a3a2e` (L10,15 ×2), `#5a4636` (L10,12 ×2), `#3b2f27` (L10,12,13,15 ×4), `#3d3f42` (L11), `#5a5f66` (L11), `#e9e1cf` (L12,13,15 ×3), `#5e4636` (L19), `#664d3b` (L19), `#c9c6bb` (L19), `#9aab84` (L19), `#8fc27a` (L19), `#7fb06a` (L19), `#b6bd84` (L19), `#9fae78` (L19), `#5f8a4e` (L19), `#e5ece8` (L21), `#25302d` (L21), `#f6fbff` (L21), `#9aa088` (L21), `#fff6e6` (L21), `#7c9a74` (L21), `#2f4332` (L21), `#e8eee9` (L21)

### 15-region-lig.js – 32 Vorkommen, 27 verschiedene Werte
`#d9a35c` (L11,16 ×2), `#d8a08a` (L11), `#e3c48a` (L11), `#a85a3a` (L12), `#c27a50` (L12), `#3f6b52` (L13,14,16,16 ×4), `#7d5a3c` (L13,14 ×2), `#5b4636` (L13), `#2f4f6f` (L13), `#f1ead8` (L14), `#8a4f33` (L20), `#935838` (L20), `#dccaa6` (L20), `#aeb28d` (L20), `#b3d08a` (L20), `#b9c98f` (L20), `#d6c98a` (L20), `#b9b585` (L20), `#8fa56e` (L20), `#e3ece9` (L22), `#25302f` (L22), `#fff6e6` (L22), `#b09878` (L22), `#ffe9c4` (L22), `#a6b48e` (L22), `#3a4636` (L22), `#eef0e0` (L22)

### 15-region-sued.js – 34 Vorkommen, 28 verschiedene Werte
`#7a9a6a` (L47), `#5d7f9a` (L47), `#a8423a` (L47,49 ×2), `#e9e1cf` (L47,49 ×2), `#4a4a48` (L47), `#9c5b45` (L48), `#4c5a48` (L48), `#3d3f42` (L48,49,50 ×3), `#8c8f8c` (L48), `#7a5a3e` (L48), `#7d5a3c` (L49,50 ×2), `#3f6b52` (L49,50 ×2), `#2f4f6f` (L49), `#f1ead8` (L50), `#7a5b42` (L56), `#83634a` (L56), `#e8dcc3` (L56), `#a7b597` (L56), `#b3d98a` (L56), `#b9d39a` (L56), `#d2cc8c` (L56), `#b5b886` (L56), `#8fa970` (L56), `#e6ede0` (L58), `#26302b` (L58), `#ffffff` (L58), `#a89878` (L58), `#fff3dc` (L58)

### 16-haustiere.js – 26 Vorkommen, 21 verschiedene Werte
`#a8733f` (L16,16 ×2), `#7f5429` (L16), `#e9cfa6` (L16), `#35302d` (L16), `#221e1c` (L16), `#8a7f78` (L16), `#e8c993` (L16), `#c9a46a` (L16), `#f8ecd4` (L16), `#f3eee5` (L16), `#d6cdbf` (L16), `#ffffff` (L16), `#5b4636` (L16), `#2b2725` (L18,18 ×2), `#1c1917` (L18), `#f6f3ec` (L18,18,18,18 ×4), `#f2eee6` (L27), `#e3913f` (L27), `#9a9fa6` (L27), `#3b3735` (L27), `#e9a85a` (L27)

### 20-kulturen.js – 26 Vorkommen, 26 verschiedene Werte
`#e0603f` (L37), `#2f7d57` (L37), `#e8902c` (L37), `#4f9a6a` (L37), `#8b74c1` (L37), `#ec7f2f` (L37), `#d4a23e` (L37), `#86b84e` (L37), `#a8875a` (L37), `#d9761f` (L37), `#d8434f` (L37), `#4f9c8e` (L37), `#6fa83a` (L37), `#3f8a4a` (L37), `#d8456a` (L37), `#2f6b3a` (L37), `#4f9a3e` (L37), `#b8c43a` (L37), `#c9503c` (L37), `#7cb342` (L37), `#8e1f45` (L37), `#d63c2a` (L37), `#9b6fc4` (L37), `#8f86a8` (L37), `#7f9e8a` (L37), `#2f9e6e` (L37)

### 25-obst.js – 12 Vorkommen, 10 verschiedene Werte
`#c8452f` (L7), `#9cbc4a` (L7), `#f7dfe8` (L7), `#c9b84a` (L8), `#a8c25a` (L8), `#ffffff` (L8,9,10 ×3), `#9e1f2c` (L9), `#b8c46a` (L9), `#4f3a78` (L10), `#9ab25a` (L10)

### 28-schuppen.js – 9 Vorkommen, 9 verschiedene Werte
`#9aa3a3` (L15), `#3d4245` (L16), `#8a6a4a` (L17), `#9c5b45` (L18), `#8c8f8c` (L19), `#b4623c` (L20), `#4a4d52` (L21), `#7d5a3c` (L26), `#f1ead8` (L26)

### 40-simulation.js – 29 Vorkommen, 26 verschiedene Werte
`#f3ead2` (L438), `#8fbf8a` (L438,438 ×2), `#2f6e5e` (L438), `#efe1c6` (L439), `#9cc4d8` (L439,439 ×2), `#2d6d9c` (L439), `#cfe0b8` (L440), `#e8d58a` (L440), `#d08a3c` (L440,440 ×2), `#7a3b22` (L440), `#a8c27c` (L441), `#8dab66` (L441), `#dbe6a8` (L441), `#a9b88f` (L441), `#93a37e` (L442), `#7b8c68` (L442), `#c4caa2` (L442), `#9aa38f` (L442), `#6f7c58` (L442), `#b48a4e` (L444), `#a07c4a` (L444), `#7f8a4c` (L445), `#6b6a3a` (L445), `#a99a5a` (L445), `#8a7b4a` (L445), `#6a5a3a` (L445)

### 50-zustand.js – 26 Vorkommen, 25 verschiedene Werte
`#f3d2b6` (L5), `#e2b48f` (L5), `#c98e64` (L5), `#9c6644` (L5), `#6e4630` (L5), `#4e3122` (L5), `#2b1d14` (L7), `#5a3a22` (L7), `#a8642e` (L7), `#d9b45a` (L7), `#9a9a9a` (L7), `#b8483a` (L7), `#d9773a` (L8), `#5a8f4e` (L8), `#3f6fa8` (L8), `#c9a227` (L8,11 ×2), `#b0546e` (L8), `#ece4d4` (L8), `#3b4f6b` (L10), `#6b5a3b` (L10), `#4f6b3b` (L10), `#7a3b3b` (L10), `#2f4a2a` (L11), `#7a3b2a` (L11), `#333` (L11)

### 55-pflanzenbild.js – 54 Vorkommen, 54 verschiedene Werte
`#b5cf62` (L3), `#93b84a` (L3), `#e2eda0` (L3), `#4f8a4a` (L3), `#3b7040` (L3), `#7fb06a` (L3), `#b8b25e` (L3), `#9b984e` (L3), `#d8d08a` (L3), `#8f8a4a` (L3), `#c9503c` (L133), `#2f6a34` (L133), `#9b7a52` (L133), `#8cc456` (L133), `#8e1f45` (L133), `#3f6a3a` (L133), `#9b2a4c` (L133), `#d63c2a` (L133), `#4f8a2e` (L133), `#4f9a3e` (L133), `#3f8434` (L133), `#b58ad8` (L133), `#6f8a62` (L133), `#58744e` (L133), `#7a6a4a` (L133), `#c8a8e0` (L133), `#8fa596` (L133), `#7a9485` (L133), `#7a6ad0` (L133), `#3f9a5a` (L133), `#2f8048` (L133), `#4a6a3a` (L133), `#d8c4ec` (L133), `#cdb88f` (L133), `#7fae55` (L133), `#4f8a3a` (L133), `#3d6e34` (L133), `#d8365a` (L133), `#e9e2d0` (L133), `#2f6b3a` (L133), `#3f7e44` (L133), `#7fae6a` (L133), `#e3d23c` (L133), `#a89a4e` (L133), `#ec8a2b` (L133), `#7fa64a` (L133), `#c2651a` (L133), `#e2384a` (L133), `#f6e6c8` (L133), `#d9e7a6` (L133), `#5f9a86` (L133), `#4a826f` (L133), `#eef2dc` (L133), `rgba(20,40,20,0.13)` (L174)

### 60-szene.js – 94 Vorkommen, 79 verschiedene Werte
`rgba(255,255,255,0.88)` (L22), `#2b3a30` (L22), `#c99f72` (L41), `#bf9468` (L41), `#c6996c` (L41), `rgba(80,50,25,0.35)` (L41), `rgba(120,80,40,0.18)` (L41), `0xffffff` (L43,77,121,156,161,165 ×6), `0xd9b88a` (L43,156 ×2), `0x8a6a4e` (L77), `0x9c9a52` (L77), `0x6e9e58` (L77), `0x000000` (L77,77 ×2), `0x86b46a` (L77), `0xd8402e` (L77), `0x2a2620` (L77,258,275 ×3), `0xb08a5c` (L94), `#6e9e58` (L107,110,110 ×3), `#a9cf7a` (L110), `#cf9f45` (L110), `#bd7238` (L110), `#7f7a3c` (L110), `#9cbf6a` (L112), `#b2d488` (L112), `0x5a4331` (L121), `0x6b5a34` (L123), `0x3a2a1c` (L126), `0xb8643c` (L133), `0x5f8f4e` (L133), `0xa8794a` (L135), `0xd9c08a` (L135), `0x5f8790` (L136,136 ×2), `0x3f5f68` (L136), `0x3c6c8a` (L137), `0xc9d8d6` (L139), `0x3f6a4a` (L145), `0xcfa979` (L156), `0x6b4e38` (L166), `0x8a6d4b` (L166), `0xd8dde0` (L170), `0xb08a62` (L170), `0x7c868c` (L173), `#c8ad74` (L186), `#cfb47b` (L186), `#5b4a3e` (L187), `#e7b443` (L187), `#b5652e` (L192), `#c98a3a` (L192), `#8f5a2e` (L192), `#d3a04a` (L192), `rgba(45,28,15,' + (0.28 * sm.wet)` (L194), `rgba(214,190,150,' + (0.3 * sm.dry)` (L194), `rgba(90,62,40,0.5)` (L194), `rgba(40,26,16,0.75)` (L194), `rgba(150,115,60,0.55)` (L195), `rgba(30,30,50,0.38)` (L196), `rgba(255,240,220,0.16)` (L197), `rgba(255,255,255,0.92)` (L198,199,200 ×3), `rgba(30,40,30,0.8)` (L198,199 ×2), `#f08a35` (L209), `#e2c48a` (L212), `#f2c3a8` (L224), `#4a3527` (L230), `#5a4130` (L230), `#6c5038` (L230), `#7d6043` (L230), `rgba(255,235,200,0.08)` (L231), `#ffc46b` (L236), `#f6e9cf` (L236), `#e9d6b2` (L236), `rgba(255,255,255,0.8)` (L238), `rgba(30,20,10,0.38)` (L244), `rgba(30,20,10,0)` (L244), `0xd3ab7c` (L246), `0xf06a3f` (L262), `0x2f7a3f` (L265), `0xe9a91c` (L270), `#f2b632` (L271), `#f6c13d` (L271)

### 60b-schuppen.js – 38 Vorkommen, 32 verschiedene Werte
`rgb(' + v + ',' + v + ',' + v + ')` (L7,9 ×2), `#f2f0ec` (L8), `rgba(90,80,70,0.35)` (L8), `#e6e6e6` (L10), `#ffffff` (L10), `#b8b8b8` (L10), `#e8e0d6` (L11), `rgba(70,45,25,0.45)` (L11), `#efe9e6` (L12,14 ×2), `rgba(60,30,20,0.4)` (L12), `#f0f0ee` (L13), `rgba(70,70,70,0.35)` (L13), `rgba(60,30,20,0.42)` (L14), `rgba(255,255,255,0.35)` (L14), `rgba(60,30,20,0.25)` (L14), `#f0f0f0` (L15), `rgba(30,30,35,0.4)` (L15), `#1f3552` (L16), `rgba(170,200,230,0.55)` (L16), `0x8a9496` (L30), `0xd8c4a0` (L30), `0x5e4430` (L30), `0x9a968c` (L30), `0x9aa3a3` (L30,51 ×2), `0x9cc4cf` (L30), `0xffffff` (L33,50 ×2), `0x8f9aa0` (L34), `0xd8cfc0` (L35), `0x2f2f2f` (L43,44 ×2), `0xc9ced2` (L50), `0xd9b88a` (L57,69 ×2), `0x6e3a2c` (L62)

### 60c-einfassung.js – 11 Vorkommen, 11 verschiedene Werte
`#9a968c` (L21), `#b3aa97` (L21), `#8c8a84` (L21), `#c2b8a0` (L21), `#a39d90` (L21), `#aaa293` (L21), `#b8b46a` (L21), `#a3ac58` (L21), `#c9c47e` (L21), `#4a3a2a` (L46), `#8f9a4c` (L46)

### 62-tiere.js – 16 Vorkommen, 13 verschiedene Werte
`rgba(255,255,255,0.75)` (L4), `#f2b632` (L4), `#2b2620` (L4), `#6d5440` (L5), `#4b3a2c` (L5,5 ×2), `#c9a77f` (L5), `#222` (L5), `#1d1a18` (L7,7,7 ×3), `#d8322a` (L7), `0x9c6a35` (L12), `0xb5793a` (L12), `0x8a5a2e` (L12), `0xc4893f` (L12)

### 63-wetter.js – 13 Vorkommen, 12 verschiedene Werte
`0x55799a` (L4), `0xffffff` (L6), `new three.color(grd.lawn.win)` (L12), `new three.color(grd.lawn.spr)` (L12), `new three.color(grd.lawn.sum)` (L12), `new three.color(grd.lawn.dry)` (L12), `new three.color(grd.lawn.aut)` (L12), `new three.color(grd.lawn.side)` (L12), `new three.color(0xf4f6f8)` (L12), `new three.color()` (L12), `0x7a6a3a` (L24,25 ×2), `0x3a2a1c` (L25)

### 64-figur.js – 144 Vorkommen, 98 verschiedene Werte
`rgb(' + f(n >> 16)` (L4), `#e9c53c` (L6), `#6f5a46` (L6), `#b8483a` (L6), `#3f6fa8` (L6,6 ×2), `#c9553a` (L6,6,132,241,257,262 ×6), `#b0546e` (L6,162 ×2), `#5a8f4e` (L6,163,165 ×3), `#b88a52` (L16,342,505 ×3), `#8a6638` (L16,342,505 ×3), `#9aa4a0` (L16,240,342 ×3), `#7a5636` (L16), `#93694a` (L16), `rgba(255,255,255,0.25)` (L27), `rgba(122,86,54,0.35)` (L36), `#c9a24a` (L37), `#a8c46a` (L37), `#8a6a44` (L37,240 ×2), `#e2b13c` (L48), `#e0603f` (L111,139,162,266 ×4), `#4f7f45` (L122), `#e9c873` (L127), `#d4ad55` (L127), `rgba(160,120,50,0.35)` (L129), `#efd384` (L131), `rgba(160,120,50,0.16)` (L131), `#e4d0a8` (L134), `#f4e6c8` (L136,137 ×2), `#7fb0c9` (L138), `#f2c14e` (L139,162,162 ×3), `#f6f1e6` (L139,162,162,257,257 ×5), `#f4efe4` (L146,295 ×2), `#e6dfd0` (L146), `#ffffff` (L146,276 ×2), `#e8902c` (L162), `#c98a1f` (L165), `rgba(90,50,30,0.13)` (L172), `rgba(40,30,20,0.18)` (L176), `#8a6438` (L181), `rgba(255,255,255,0.22)` (L182), `rgba(0,0,0,0.18)` (L183), `rgba(0,0,0,0.08)` (L223), `rgba(0,0,0,0.13)` (L225), `rgba(0,0,0,0.10)` (L226,247 ×2), `#e8d48a` (L233,233 ×2), `#5a3e26` (L238), `#b07f3e` (L240,266 ×2), `#8f9a96` (L241), `#d8c690` (L242), `#b8a670` (L242), `#c8323c` (L261,295 ×2), `#4b6b2a` (L261,295 ×2), `#7f8a86` (L262), `#3f8a4a` (L263,376 ×2), `#e2a33a` (L263,378 ×2), `rgba(120,180,220,0.85)` (L263,264 ×2), `#5f9a8a` (L264,264,381,381 ×4), `#78b2a2` (L264,381 ×2), `rgba(120,180,220,0.55)` (L265), `#a5763a` (L266), `#7aa84e` (L266), `#c8964f` (L266), `#2b2320` (L275,276 ×2), `rgba(230,110,100,0.32)` (L279), `#7a3b2a` (L281,282 ×2), `#3a2a22` (L284), `#b5773a` (L294), `#f0e6d0` (L294), `#d9a65c` (L296), `#b8803c` (L296), `#f1d9a2` (L296), `rgba(238,224,176,0.95)` (L299), `#a8957a` (L299), `#e0b14a` (L299), `#f6efd8` (L299), `#b9ac8a` (L300), `#8a7860` (L300), `#2f3a40` (L304), `#bfe3f0` (L304), `#8fc4d8` (L304), `#f2f2ea` (L355), `#dcdcd0` (L355,356 ×2), `#f4f4ee` (L356), `#e0dfd2` (L356,356 ×2), `#a8794a` (L359), `#8a5f36` (L359), `#3e2e20` (L359), `#d4573f` (L361), `#ea7a5e` (L361), `#f6efe2` (L361), `#6b4a2e` (L362,362,364 ×3), `#6f7a76` (L372), `#3f4a46` (L372), `#5e8a6e` (L373), `#c9d6cf` (L373), `#3c3a36` (L374), `#c8c2b0` (L374), `#4c8072` (L381)

### 65-aktualisieren.js – 2 Vorkommen, 2 verschiedene Werte
`0xd9761f` (L82), `0x2f7a3f` (L82)

### 66-getier.js – 298 Vorkommen, 212 verschiedene Werte
`#e3913f` (L16,78 ×2), `#c2692a` (L16), `#f8e3c2` (L16), `#ec9a92` (L16,78 ×2), `#4b5d24` (L16), `#5a3418` (L16,78 ×2), `#fff` (L25,25,180 ×3), `rgba(236,120,120,.45)` (L26), `rgba(90,52,24,.5)` (L30,30 ×2), `rgba(80,90,130,.75)` (L54), `#6b4a30` (L61), `#9a9fa6` (L76), `#72777e` (L76), `#e2e4e6` (L76), `#e0a2a0` (L76), `#7aa04a` (L76), `#3a3e44` (L76), `#3b3735` (L77,78 ×2), `#2a2624` (L77), `#56504c` (L77), `#9c6e6a` (L77), `#d8bd3a` (L77), `#111111` (L77), `#f5f0e7` (L78), `#d8d0c2` (L78), `#ffffff` (L78), `#6b8a3a` (L78), `rgba(60,45,30,.35)` (L90), `#4b3a2c` (L91,92 ×2), `#6d5440` (L92), `#c9a77f` (L93), `#222` (L93,187,187,187 ×4), `#2c2926` (L101,101 ×2), `#252220` (L101), `#36312d` (L101), `#efa21b` (L101,101 ×2), `#1f1d1b` (L101), `#8a7556` (L102,102 ×2), `#7c6a4c` (L102), `#efe7d8` (L102), `#e8743a` (L102,102 ×2), `#3a2e24` (L102), `#6f5d44` (L102), `#8aa35a` (L103), `#7d9a4f` (L103), `#f1d33a` (L103,107 ×2), `#22211f` (L103,103 ×2), `#fbfbf6` (L103), `#2a2622` (L103,107 ×2), `#5f7590` (L103), `#6f86a3` (L103,111 ×2), `#8a6a4a` (L104,105 ×2), `#7a5a3c` (L104,105 ×2), `#c9c3b6` (L104), `#9c6a44` (L104), `#8c8f93` (L104), `#e6e2d8` (L104), `#232120` (L104,105 ×2), `#3a3530` (L104), `#7b5636` (L104,105 ×2), `#efe9dc` (L104,105 ×2), `#6a4e34` (L104,105 ×2), `#d8d0c0` (L105), `#8a4a2a` (L105,105 ×2), `#f1ede4` (L105), `#1d1b19` (L105,190,190 ×3), `#2e2a26` (L105), `#2a2a33` (L106), `#26262e` (L106), `#30303a` (L106), `#2a2c33` (L106), `#e3c23a` (L106), `#3c3a48` (L106), `#22222a` (L106), `#e9e3c6` (L106), `#9ab56a` (L107), `#8aa860` (L107), `#f6f6f0` (L107,107 ×2), `#3b7fd0` (L107), `#1f3355` (L107), `#4f86c8` (L107,107 ×2), `#16181c` (L108,108,108,108 ×4), `#f5f5f2` (L108,108,117 ×3), `#22303f` (L108), `#1d2a3a` (L108), `#8d96a3` (L109,109 ×2), `#86909c` (L109), `#b9a2a8` (L109), `#f4f4f4` (L109), `#e6c1a2` (L109), `#7f8996` (L109), `#eef0f2` (L109), `#6d7682` (L109), `#c97a7a` (L109), `#1d1d21` (L110,110 ×2), `#19191c` (L110), `#232328` (L110), `#111113` (L110), `#26262c` (L110), `#151518` (L110), `#1a1a1a` (L110,115,117,117,117,117,117,117 ×8), `#c78a72` (L111,111 ×2), `#7a6a52` (L111), `#ddb09a` (L111), `#9aa4a8` (L111), `#3a3a36` (L111,111 ×2), `#f3f1ea` (L111,111 ×2), `#8aa040` (L112,112 ×2), `#7a8f3a` (L112), `#b5c25a` (L112), `#d8b8a0` (L112), `#6a7a3a` (L112), `#f0d630` (L112), `#5a6a34` (L112), `#3a3a3e` (L113,113 ×2), `#4a4a50` (L113), `#5a5a62` (L113), `#18181a` (L113), `#111` (L113,150,168,180,196 ×5), `#3a3a40` (L113), `#e8e8e4` (L113), `#d8542e` (L113,113 ×2), `#c9a07a` (L114), `#b48e68` (L114), `#efe7da` (L114), `#f4f2ee` (L114), `#151515` (L114,116,118,118,120 ×5), `#d6322e` (L114), `#e8d6c0` (L114), `#1c1c1c` (L114,114,118,118 ×4), `#f2d32c` (L114), `#8f8d86` (L115,115 ×2), `#8a877c` (L115), `#cfcdc4` (L115), `#2a2a2a` (L115,117,196 ×3), `#7c7a70` (L115), `#77756c` (L115), `#7d93a8` (L116,116 ×2), `#7590a8` (L116,116 ×2), `#e3a36a` (L116), `#f3efe6` (L116,174 ×2), `#2b2b2b` (L116,192 ×2), `#6a8095` (L116), `#efece6` (L117), `#f1eee8` (L117), `#d42e2a` (L117,117 ×2), `#d8706e` (L118,118 ×2), `#8a8f98` (L118), `#e07a6e` (L118), `#d8d8d8` (L118), `#e89a4a` (L119,119 ×2), `#3a3028` (L119), `#f3ece0` (L119), `#2a2420` (L119,119,119 ×3), `#e8c46a` (L119), `#b7c43a` (L120,120 ×2), `#8c9a3a` (L120), `#e9eab8` (L120), `#c9b48a` (L120), `#2a2f1e` (L120,120 ×2), `#f0dd30` (L120), `#6a5240` (L153), `rgba(0,0,0,.18)` (L160), `#1d2b52` (L174,174 ×2), `#22305a` (L174,174 ×2), `#b8432e` (L174), `#fbfbf8` (L174,174 ×2), `#3a3330` (L174,174 ×2), `#2f2926` (L174), `#a39a90` (L174), `rgba(255,255,255,.75)` (L186), `rgba(255,255,255,.65)` (L186), `#262320` (L188,189 ×2), `#f2c53a` (L189,189 ×2), `#f4efe6` (L189), `#f3df48` (L192), `#e9cf2c` (L192), `#c4432e` (L192), `#a8372a` (L192), `#3b6fb0` (L192), `#f6f4ee` (L192), `#e9e6dc` (L192), `#f2d05a` (L196), `#e07a2a` (L198), `#2b2520` (L199,199,199 ×3), `#c0622c` (L202), `#a9521f` (L203), `#8f4419` (L203), `rgba(255,230,200,.45)` (L204), `#9a4a1c` (L204,204 ×2), `#7a3814` (L204), `#4e3a2a` (L207), `#d98d88` (L207), `#c46f6b` (L209), `#5a4130` (L212), `#6e523b` (L212), `#6f4a2d` (L213), `#7b5434` (L213), `#86603d` (L213,213 ×2), `rgba(255,255,255,.3)` (L213), `rgba(120,140,90,.8)` (L214), `0xa8794e` (L219), `0x7a5636` (L219), `0x2a1d12` (L222), `0xc9a35a` (L243), `0x8a6a48` (L244,261 ×2), `0x8a7a60` (L245), `0xa8794a` (L246), `0x7a5233` (L246), `#e0603f` (L378), `0x2b383c` (L564), `0x3c6c8a` (L564)

### 67-haustiere.js – 7 Vorkommen, 7 verschiedene Werte
`#f2eee6` (L8), `#d6cfc2` (L8), `#ffffff` (L8), `#ec9a92` (L8), `#6b8a3a` (L8), `#5a4a40` (L8), `#b9d69c` (L104)

### 67-hund.js – 7 Vorkommen, 7 verschiedene Werte
`#2a211c` (L9), `#fff` (L17), `#c0504a` (L18), `#e88a8a` (L20), `#6b4a2e` (L55), `0xd9c08a` (L75), `0x4a3524` (L75)

### 68-zustaende.js – 12 Vorkommen, 12 verschiedene Werte
`0xffffff` (L5), `0x9a9a96` (L5), `0xe8d9a0` (L6), `0x6f7f3a` (L8), `0x1a2008` (L8), `0x1b1410` (L9), `rgba(40,70,50,0.9)` (L16), `#a89050` (L23), `#c8b06a` (L23), `#8f7a3c` (L23), `#d6c27c` (L23), `#7f8a44` (L23)

### 70-kamera.js – 10 Vorkommen, 7 verschiedene Werte
`#8a958d` (L164), `#26302a` (L164), `#f4f2ec` (L165,165,165,165 ×4), `#ffffff` (L165), `#e6e3db` (L165), `0x9aa59c` (L167), `0xe0603f` (L168)

### 80-panel.js – 23 Vorkommen, 19 verschiedene Werte
`#f3ead2` (L14), `#8fbf8a` (L14), `#2f6e5e` (L14), `#efe1c6` (L15), `#9cc4d8` (L15), `#2d6d9c` (L15), `#cfe0b8` (L16), `#e8d58a` (L16), `#d08a3c` (L16), `#7a3b22` (L16), `#e0603f` (L79,79 ×2), `#888` (L108), `#e8a83a` (L126), `#9aa5ab` (L126), `#3a78c2` (L126), `#6f8aa0` (L249,250 ×2), `#3f7fae` (L252,256 ×2), `#8a6a3c` (L254,257 ×2), `#76806f` (L260)

### 81-baum-panel.js – 26 Vorkommen, 21 verschiedene Werte
`#c98a3e` (L54), `#6e9e58` (L54), `#b9cf8e` (L56), `#8a6a4e` (L60), `#e0603f` (L70), `#7a5b40` (L70,252 ×2), `#9c9a52` (L71), `#c0603a` (L102), `#3f7fae` (L102), `#6f8aa0` (L102), `#a5763a` (L102), `#8a6a3c` (L102,102 ×2), `#8a7a3c` (L102), `#6b4a2a` (L102), `#7a6a3c` (L102), `#9a7a3c` (L102), `#4f6a5a` (L102), `#6a7a3a` (L102), `#b0546e` (L181,185 ×2), `#2f7d57` (L181,185,249 ×3), `#c99a27` (L253)

### 82-editor.js – 9 Vorkommen, 4 verschiedene Werte
`#9a8` (L47,48,70 ×3), `#fff` (L48,48 ×2), `#e0603f` (L49), `#c8ad74` (L54,60,79 ×3)

### 83-cozy.js – 83 Vorkommen, 45 verschiedene Werte
`#5a9a4e` (L4,44 ×2), `#3f7fae` (L4,44,157,162,224 ×5), `#c99a27` (L4), `#8a6a3c` (L4,158,161,163 ×4), `#a3887a` (L5,44 ×2), `#6f8a2e` (L5), `#d9773a` (L5), `#7fae6a` (L5,44,224 ×3), `#9a7a5a` (L5), `#b48a4e` (L5), `#a3907a` (L6), `#3f9a6a` (L6), `#a89a7a` (L6), `#6f8aa0` (L6,44,159,160 ×4), `#d77f9f` (L7), `#c0603a` (L7), `#6d7f3c` (L7), `#8f9aa6` (L7), `#fff` (L43,43,43,44,44,44,44,44,44,44,44,44,45,45,150,308 ×16), `#d9b23a` (L44,44 ×2), `#6b4a2a` (L44), `#8fbf3a` (L44), `#c8ad74` (L44), `#e8d4b0` (L44), `#e0603f` (L44,44,115,224,308,308 ×6), `#e8a83a` (L49), `#d29529` (L49), `#c8964f` (L50), `#a5763a` (L50,50 ×2), `#3f6f7a` (L124), `#6f97a0` (L124), `#2c5058` (L124), `#8a9a6a` (L138,187 ×2), `#8a7a4e` (L165), `#4f6a5a` (L166), `#76806f` (L167), `#5a6f7a` (L168), `#2f7d57` (L169), `#9a8` (L174), `#4f8a3e` (L224), `#b9c7cf` (L302,302 ×2), `#a9cf8a` (L302), `#e3c65a` (L302), `#dc9a5a` (L302), `#b9d69c` (L404)

### 84b-baumplatz.js – 10 Vorkommen, 8 verschiedene Werte
`0x2f8a5a` (L9), `0xc8662f` (L10), `0xffffff` (L11,14 ×2), `0x3f9a6a` (L15), `0x26302a` (L16), `#8a6a4e` (L113), `#6e9e58` (L113), `#c8452f` (L113,113 ×2)

### 85-spass.js – 12 Vorkommen, 8 verschiedene Werte
`#e0603f` (L146,169 ×2), `0xffffff` (L161), `0x8a6a44` (L161), `0xe0603f` (L164), `#8a9a6a` (L240,241,295 ×3), `#2f7d57` (L263,263 ×2), `#e8a83a` (L263), `#86b84e` (L286)

### 85c-vogelscheuche.js – 14 Vorkommen, 14 verschiedene Werte
`0x7a4a8a` (L6), `0x3f6f9a` (L6), `0xb0503a` (L6), `0x5f7a3a` (L6), `0x8a6a3a` (L6), `0x3a3a3a` (L6), `0xc9a25a` (L6), `0x6a2a2a` (L6), `0x8a6a45` (L7), `0xe2cf9a` (L7), `0xe8c860` (L7), `0x3a2a1a` (L7), `0xffffff` (L8), `0x8fbf6a` (L9)

### 85e-teich.js – 26 Vorkommen, 25 verschiedene Werte
`0x6aa3b5` (L6), `0x24343a` (L6), `0x5d6a45` (L7), `0xa89c88` (L7), `0x9c958a` (L7), `0x6f8f45` (L8), `0x6b4a2e` (L8), `0x4f8a3e` (L8), `0xfaf4ee` (L8), `0xf07a28` (L8), `0xffffff` (L9), `#6f9a3e` (L37), `#4f7330` (L37), `#d9e2a8` (L37), `#ffffff` (L38), `#222` (L38,40 ×2), `#f4f2d8` (L40), `#e8eccb` (L42), `rgba(210,230,245,0.75)` (L45), `#2f6fb0` (L46), `#244f8a` (L46), `#dbe9ef` (L57), `#6aa3b5` (L57), `#7d9c45` (L57), `0x5fa3c0` (L92)

### 85f-hecke.js – 28 Vorkommen, 28 verschiedene Werte
`0x7a5a3e` (L5), `0x5f8a3c` (L6), `0x77a04a` (L7), `0xffffff` (L8), `#5d7a3c` (L13), `#b08a3a` (L13), `#86b350` (L13), `#5f8a3c` (L13), `#6f8f48` (L13), `#c69c48` (L13), `#9fca62` (L13), `#77a04a` (L13), `#9a7444` (L14), `#ad8650` (L14), `#4f6f38` (L15), `#5e7f42` (L15), `#7d6a58` (L16), `#8b7764` (L16), `#fbeef0` (L38), `#fbfbf2` (L38), `#2a2633` (L38), `#b8282a` (L38), `0xb9805a` (L56), `0x8fc0cf` (L56), `0x30444a` (L56), `0xdff2f8` (L56), `#e3eef2` (L69), `#8fc0cf` (L69)

### 85g-baukasten.js – 7 Vorkommen, 7 verschiedene Werte
`0xffffff` (L17), `0xa89878` (L17), `0xfff3dc` (L17), `0x3f5f68` (L19), `#c99f72` (L23), `#8f9aa0` (L23), `#d8cfc0` (L23)

### 85h-strom.js – 24 Vorkommen, 20 verschiedene Werte
`#e0a83a` (L11,12 ×2), `#5d7f9a` (L11,12 ×2), `new three.color(0x7f8fc4)` (L57), `new three.color(0xff9a5a)` (L57), `rgba(255,255,255,1)` (L59), `rgba(255,255,255,0.55)` (L59), `rgba(255,255,255,0)` (L59), `0xffc874` (L61), `0xe6f0ff` (L61), `0xff6b6b` (L61), `0xffd24a` (L61), `0x6bd16b` (L61), `0x6bb8ff` (L61), `0xd88bff` (L61), `0x3a3a34` (L72), `0x9a978c` (L75,93 ×2), `rgba(214,200,170,0.95)` (L78), `#7a6a52` (L78), `#2b2530` (L79,79 ×2), `0xdff2f8` (L85)

### 85i-bauen.js – 20 Vorkommen, 18 verschiedene Werte
`0xb88a5a` (L46), `0x8a6440` (L46), `0x7d8789` (L46), `0x4f8a6a` (L46), `0x8a5a3a` (L62), `0xb46a4e` (L67), `0x4a6a8a` (L86), `0xc0392b` (L87,91 ×2), `0xc9a24a` (L91), `0x3f8a5a` (L91,106 ×2), `0x5a4a3a` (L96), `0xd9b43a` (L107), `0x3f8a4a` (L111), `0xd9c39a` (L118), `0x6b6b6b` (L119), `0x9a6b3c` (L119), `0x5a7d5a` (L119), `0xcfeaf6` (L126)

### 86-tagebuch.js – 2 Vorkommen, 2 verschiedene Werte
`#ccc` (L61), `#eee` (L61)

### 87-vorkultur.js – 15 Vorkommen, 13 verschiedene Werte
`#cfe3ef` (L19), `#8a7a62` (L19,19 ×2), `#b9a27e` (L19), `#e0603f` (L21), `#d8434f` (L21), `#4f9a6a` (L21,21 ×2), `#c9a874` (L22), `#6a8f4a` (L22), `#5c8a46` (L23), `#c8693f` (L25), `#b35a33` (L25), `#4d5d66` (L27), `#8a9a6a` (L63)

### 88-sammeln.js – 6 Vorkommen, 5 verschiedene Werte
`#8a9a6a` (L71,147 ×2), `#c0503a` (L160), `#3f7fae` (L161), `#2f7d57` (L162), `#8a6a4e` (L163)

### 88b-vogelbuch.js – 1 Vorkommen, 1 verschiedene Werte
`#a7ae9f` (L38)

### 89-fruchtfolge.js – 1 Vorkommen, 1 verschiedene Werte
`#8a9a6a` (L57)

### 90-zeit.js – 21 Vorkommen, 14 verschiedene Werte
`#cfe3b0` (L8), `#f6dc8e` (L8), `#efc39a` (L8), `#d7e0e8` (L8), `#e0603f` (L13,13 ×2), `#fff` (L13,47,50,51,53,56,61 ×7), `#3f7fae` (L47), `#c0503a` (L50), `#d9773a` (L51), `#5d8fb8` (L53), `#6f9a3c` (L56), `#b5552f` (L59), `#76806f` (L61), `new three.color(getcomputedstyle(stageel)` (L109)

### 91b-rast.js – 27 Vorkommen, 22 verschiedene Werte
`#d9a65c` (L91), `#b8803c` (L91), `#f1d9a2` (L91,91,105 ×3), `#c8323c` (L92), `#f4efe4` (L92), `#4b6b2a` (L92), `#b5773a` (L93,93 ×2), `#f0e6d0` (L93,93 ×2), `#e8c4b8` (L94), `#c9604a` (L94), `#f4e4dc` (L94), `#f0cf5a` (L95), `#d9b240` (L95,95 ×2), `#a8957a` (L96), `#f6efd8` (L96), `#8a7860` (L96), `rgba(238,224,176,0.96)` (L97), `#e3b64a` (L97), `rgba(60,40,20,0.18)` (L102), `#b98a56` (L102), `#a07644` (L102), `#e3c58a` (L105)

### 93-wiese.js – 13 Vorkommen, 12 verschiedene Werte
`0xffffff` (L23,23 ×2), `0xf6e27a` (L23), `0xb9a3e3` (L23), `0xf2a7c3` (L23), `new three.color(flc[math.floor(mead.jit[q * 4 + 3] * flc.length)` (L43), `new three.color()` (L52), `new three.color(0x6f9e4c)` (L52), `new three.color(0xcfc27c)` (L52), `new three.color(0x9a8a5a)` (L52), `#6f9a4e` (L148), `#f2c14e` (L148), `#fff` (L148)

### 99-start.js – 1 Vorkommen, 1 verschiedene Werte
`0x000000` (L25)


## Auffälligkeiten

- **Keine zentrale Palette.** 893 verschiedene Werte in 50 Dateien. Dieselbe Farbe steht oft in mehreren Dateien als Literal: Akzent-Koralle `#e0603f` (21× plus `0xe0603f` 2×) in 11 Dateien (u. a. 20, 64, 83, 85, 90), Holz `#c99f72` (60-szene L41, 85g L23), Wasser `#6aa3b5` / `#8fc0cf` (85e, 85f), Fallback `#8a9a6a` (85, 88).
- **Gleiche Farbe, verschiedene Schreibweisen.** `#fff` (30×), `#ffffff` (12×) und `0xffffff` (19×) sind dieselbe Farbe. `#9a8` ist eine Kurzform (3-stellig). Ein Stil-Paket sollte eine Schreibweise wählen.
- **Fallbacks widersprechen sich.** Für fehlende Farben gelten in 80 `#888`, in 82 `#9a8` und `#c8ad74`, in 85 `#e0603f`, in 85/88 `#8a9a6a`, in 87 `#4f9a6a`. Eine Kultur ohne Farbe sieht je nach Ansicht anders aus.
- **Formelfarben statt Werte.** Zusammenmischung in 01 (`lerpC`, L164), 40 (L438–445), 60 (L111–116), 85e (L57), 85f (L33); `shade()` in 64 (L4, 37 Aufrufe, gibt `rgb()`-Strings aus, nicht Hex); Graustufen `rgb(v,v,v)` in 60b (L7). Ein Stil-Paket muss diese Funktionen mitnehmen, nicht nur Literale.
- **Schatten mit eigener Deckkraft.** Schattenfarbe `0x2a2620` steht 2× (60-szene L258, L275) mit Deckkraft 0.2 bzw. 0.22; der Blob-Schatten hat eigene Verlaufswerte (L255). Die Deckkräfte sind inline, nicht benannt.
- **Lichtfarbe doppelt definiert.** Hauptlicht aus dem Paket (60 L13–14), Vorschau-Licht fest im Code (85g L17) mit denselben Werten wie der Standard-Süden (`0xffffff`, `0.62`, `0.5`); Abend (85h L57) mit festen Werten statt Paket. Der Abend ist damit nicht regionsabhängig.
- **Sonnenfarbe im Paket, Abendfarbe im Code.** `scene.sun` und `scene.hemi` sind Pakete, `0x7f8fc4` / `0xff9a5a` (85h) nicht.
- **Konstanten in Funktionen.** Viele Farben stehen tief in Zeichenfunktionen (66: ca. 210 verschiedene Werte; 64: 98 Werte), nicht in Tabellen. Eine Extraktion braucht Umbau der Zeichenfunktionen.
- **Basic statt Lambert.** Viele Flächen (Ringe, Overlays, Schatten, Sonne, Nebel-Sprites) nutzen MeshBasicMaterial und sind damit vom Licht unabhängig. Bei Tag/Abend-Wechsel bleiben sie gleich; das ist gewollt, sollte aber im Stil-Paket dokumentiert sein.
- **CSS nicht in dieser Liste.** `prototype/src/shell.html` (86 Zeilen mit Hex/rgba), `prototype/index.html` (439) und `prototype/artifact.html` (438) enthalten weitere Farben. Nicht im Detail untersucht; vermutlich Build-Ausgaben oder Shell-Stile, sollten vor dem Umbau geprüft werden.
- **Zwei Stellen rufen `R.setClearColor`.** 99 (transparent) und 90 (`bg`, Thumbnails). Bei einem Stil-Wechsel nicht vergessen, dass 90 eine eigene Clear-Farbe nutzt.
