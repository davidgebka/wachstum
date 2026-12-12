# Wachstum – Architektur für wechselbare Themes

*Stand: 12.12.2026 · Arbeitsdokument, Version 0.1*

Ziel: Alle zehn Design-Richtungen vom Canvas sollen als **Themes** derselben App laufen, und man kann zur Laufzeit zwischen ihnen umschalten, ohne dass Spielstand, Auswahl oder Zeit verloren gehen. Neue Themes kommen später dazu, ohne dass Simulation oder Spiellogik angefasst werden.

---

## 1. Was sich zwischen den Designs tatsächlich unterscheidet

Farben und Schriften reichen nicht aus. Ein Vergleich der zehn Entwürfe zeigt sieben Ebenen, auf denen sich ein Theme unterscheiden muss:

| Ebene | Spannweite in den Entwürfen |
|---|---|
| **Tokens** (Farbe, Schrift, Abstände, Rahmen, Schatten, Texturen) | Papierkorn, Karopapier, Raster-Punktmuster, Stoffgewebe, Nachthimmel |
| **Bauteil-Gestalt** (wie ein Wert, Knopf oder Panel aussieht) | Wert als Balken (02), große Zahl (03, 07, 08), Ringanzeige (04), Textzeile (06), Kachel (09) |
| **Layout / Hülle** | feste Spalten (01, 03, 07, 08), Fenster auf einem Desktop (02), Notizbuch-Doppelseite (05), schwebende Panels über einer Szene (09), bestickter Rahmen (10) |
| **Projektion des Beets** | Draufsicht-Raster (01, 02, 05, 06, 07, 10), Isometrie (09), Querschnitt mit Bodenschichten (04), Kreise für Blatt- und Wurzelraum (03), geometrische Familien-Glyphen (08) |
| **Pflanzendarstellung** | Strich-Icons, Pixel-Mosaik, Kreuzstich, Holzschnitt, leuchtende Blobs, Handschrift-Kreise, Seitenansicht mit Wurzeln |
| **Effekte & Atmosphäre** | Fehlpasser im Risodruck, Multiply-Überlagerung, Dithering, Leuchten, Glühwürmchen, Tageslicht nach Uhrzeit |
| **Tonfall** | „1 Tag / Min“ · „Gemach“ · „Masche für Masche“ · „×60“ · Videotext-Großschreibung |

Die Architektur trennt deshalb strikt: **Was** angezeigt wird, entscheidet die Spiellogik. **Wie** es aussieht, entscheidet allein das Theme, und zwar auf allen sieben Ebenen.

---

## 2. Schichten

```
┌─────────────────────────────────────────────────────────────┐
│ 1  Simulation (rein, deterministisch, kein DOM)             │
│    Zustand: Beet, Boden, Pflanzen, Wetter, Zeit             │
└──────────────┬──────────────────────────────────────────────┘
               │ Snapshot pro Tick (unveränderlich)
┌──────────────▼──────────────────────────────────────────────┐
│ 2  View-Model (Selektoren)                                  │
│    semantische Anzeige-Daten: "Wärme 486/1250 → 0,39",      │
│    "Evidenz: belegt", PlantVisual je Pflanze                │
└───────┬──────────────────────────────────┬──────────────────┘
        │                                  │
┌───────▼──────────────────┐   ┌───────────▼─────────────────┐
│ 3  UI-Bauteile (headless) │   │ 4  Szene (Beet-Darstellung) │
│    Panel, Meter, Stat,    │   │    Projektion × Pflanzen-   │
│    SpeedControl, …        │   │    Künstler × Effekte       │
│    mit data-part-Ankern   │   │    (WebGL/Canvas)           │
└───────▲──────────────────┘   └───────────▲─────────────────┘
        │  Tokens, CSS, Varianten,         │  Projektion, Künstler,
        │  Hülle, Texte                    │  Filter, Ambiente
┌───────┴──────────────────────────────────┴──────────────────┐
│ 5  Theme-Paket (eins pro Design)                            │
└─────────────────────────────────────────────────────────────┘
```

**Regel:** Pfeile zeigen nur nach unten bzw. vom Theme in die Darstellung. Simulation und View-Model kennen kein Theme. Ein Theme kann keine Spieldaten verändern, nur ihre Darstellung. Durchgesetzt wird das über Import-Regeln im Linter.

### 2.1 Simulation
Wie in `01-recherche-und-konzept.md` beschrieben. Liefert pro Tick einen unveränderlichen Snapshot. Läuft im Web Worker.

### 2.2 View-Model
Wandelt den Snapshot in **semantische, theme-neutrale** Daten um. Beispiele:

```ts
type Measure = {
  id: 'warmth' | 'light' | 'nitrogen' | 'water' | 'yield';
  value: number;         // Rohwert, z. B. 486
  max?: number;          // z. B. 1250
  ratio?: number;        // 0..1 für Balken, Ringe usw.
  unit: string;          // '°Cd'
  uncertainty?: number;  // ± für Prognosen
  status: 'ok' | 'low' | 'high' | 'critical';
};

type Interaction = {
  from: PlantRef; to: PlantRef;
  kind: 'shade' | 'nitrogen' | 'water' | 'pest' | 'beneficial';
  effect: number;                       // z. B. -0.12
  evidence: 'proven' | 'plausible' | 'folklore';
  sourceIds: string[];
};
```

Und vor allem **`PlantVisual`**, die Beschreibung einer Pflanze für die Darstellung, abgeleitet aus dem Pflanzenmodell:

```ts
type PlantVisual = {
  id: string; species: SpeciesId; family: FamilyId; cultivar?: string;
  cell: { x: number; y: number };
  bbch: number; stageLabelKey: string;
  height_cm: number; canopy_cm: number;          // oberirdisch
  rootDepth_cm: number; rootSpread_cm: number;   // unterirdisch
  lai: number; vigor: number;                    // 0..1
  stress: { water: number; nitrogen: number; cold: number };
  structure?: PlantStructure;   // nur Detailkulturen wie Tomate:
                                // Knoten, Blätter, Trauben, Geiztriebe
  flags: { flowering: boolean; fruiting: boolean; bolting: boolean; selected: boolean };
};
```

Jede Projektion und jeder Pflanzen-Künstler arbeitet nur mit diesem Datentyp. Deshalb können Querschnitt (Wurzeltiefe), Kreis-Diagramm (Blatt- und Wurzelraum), Isometrie (Höhe) und Kreuzstich (Stadium) aus derselben Quelle zeichnen.

### 2.3 UI-Bauteile (headless)
Ein fester Satz semantischer Bauteile. Sie bringen **Struktur und Verhalten** mit (Tastatur, ARIA, Zustände), aber kein Aussehen. Jedes Element trägt stabile Anker:

```html
<section data-component="panel" data-variant="window" data-role="focus">
  <header data-part="panel-title">Tomate ‚Ochsenherz‘</header>
  <div data-component="meter" data-variant="pattern" data-measure="warmth" data-status="ok">
    <span data-part="meter-label">Wärmesumme</span>
    <span data-part="meter-track"><span data-part="meter-fill" style="--ratio:.39"></span></span>
    <span data-part="meter-value">486°</span>
  </div>
</section>
```

Das Theme stylt ausschließlich über diese Anker. Werte wie `--ratio` werden als CSS-Variable übergeben, damit ein Theme selbst entscheidet, ob daraus eine Balkenbreite, ein Ringwinkel oder eine Schraffur wird.

**Bauteil-Katalog (erste Version):**

| Bauteil | Varianten (Beispiele aus den Entwürfen) |
|---|---|
| `Shell` | `docked` · `windows` · `spread` · `floating` · `framed` |
| `Panel` | `card` · `window` · `page` · `plain` · `sheet` (Herbariumbogen) |
| `Meter` | `bar` · `pattern` (Dither) · `ring` · `number` · `text` · `tile` |
| `Stat` | große Zahl mit Beschriftung |
| `SpeedControl` | `segmented` · `pills` · `fastext` (Videotext-Farbtasten) · `buttons` |
| `SeasonTrack` | `months` · `ruler` · `track` · `stitch` · `gantt` |
| `EvidenceBadge` | `tag` · `text` · `stamp` · `inverted` |
| `InteractionList` | Liste der Nachbarschaftseffekte |
| `PlantCard` | Fokus-Pflanze mit Messwerten und Aktionen |
| `ActionButton` | Ausgeizen, Gießen, Ernten … (`primary` · `secondary`) |
| `WeatherStrip` | Datum, Tageslänge, Temperatur, Regen |
| `PlantDetail` | Strukturansicht der Tomate (Triebe, Trauben) |
| `CropPlan` | Anbauplan als Zeitleiste |
| `Legend` | Pflanzenkürzel, Familienfarben |

Komponenten lesen ihre Variante aus dem Theme-Manifest (§3), nicht aus Props im Spielcode. Der Spielcode sagt nur „hier ist ein Meter für Wärme“.

### 2.4 Szene (das Beet)
> **Aktualisiert:** Nach Runde 3 wird die Szene ein 3D-Kern mit drehbarer isometrischer Kamera (three.js statt PixiJS). Siehe `04-ansichten-und-3d.md`. Projektionen werden dort zu Kamera-Voreinstellungen und Modi.

Das Beet wird nicht im DOM gezeichnet, sondern in einer eigenen Render-Fläche (Empfehlung: **PixiJS**, WebGL mit Canvas-Fallback). Grund: Isometrie mit Tiefensortierung, Leuchten, Partikel (Glühwürmchen), Dithering und Fehlpasser lassen sich dort als Filter umsetzen, und auch 200+ animierte Pflanzen laufen flüssig.

Die Szene besteht aus drei austauschbaren Teilen:

**a) Projektion:** Wo steht was auf dem Bildschirm?
```ts
interface Projection {
  id: 'topdown' | 'isometric' | 'section' | 'footprint' | 'schematic';
  layout(bed: BedGeometry, viewport: Size): Placement[];   // Bildschirmposition + Tiefe je Zelle
  pick(screen: Point): CellRef | null;                     // Klick → Zelle (für Auswahl in jeder Ansicht)
  supports: OverlayId[];                                   // z. B. section: ['soilLayers','roots','nitrogen']
}
```
- `topdown` – Raster von oben (01, 02, 05, 06, 07, 10)
- `isometric` – 2:1-Isometrie mit Höhe und Tiefensortierung (09)
- `section` – Querschnitt einer Reihe mit Bodenschichten 0–30/30–60/60–90 cm (04)
- `footprint` – Kreise für Blattfläche und Wurzelraum, Überlappung = Konkurrenz (03)
- `schematic` – geometrische Glyphen nach Pflanzenfamilie (08)

Ein Theme kann mehrere Projektionen anbieten (04 hatte „Seitenansicht / Draufsicht“). Overlay-Schalter, die eine Projektion nicht kann, blendet die UI automatisch aus.

**b) Pflanzen-Künstler:** Wie sieht eine Pflanze aus?
```ts
interface PlantArtist {
  id: string;
  draw(g: Graphics, v: PlantVisual, ctx: { projection: ProjectionId; tokens: SceneTokens; time: number }): void;
}
```
Vorgesehen: `stroke` (Strich-Icons, 01/07), `pixel` (Mosaik, 02/06), `stitch` (Kreuzstich, 10), `blob` (Leuchtkugeln, 09), `glyph` (Geometrie, 08), `handwritten` (Kreis + Kürzel, 05), `botanical-side` (Seitenansicht mit Wurzeln, 04), `disc` (Kreise, 03). Künstler zeichnen **prozedural** aus `PlantVisual`, d. h. eine Tomate wächst stufenlos und zeigt echte Geiztriebe. Wo ein Theme handgezeichnete Grafiken möchte, kann ein Künstler auch Sprite-Sätze je Stadium verwenden.

**c) Effekte & Ambiente**
- `filters`: `dither`, `misregister` (Riso), `grain`, `glow`, `crt-off` … als Shader auf der Szene
- `ambient`: `fireflies`, `dust`, `rain`, `pollen` als Partikelebenen, gesteuert vom Wetter der Simulation
- `lighting`: `flat` oder `sun`. Bei `sun` kommen Licht und Schatten aus dem Sonnenstand der Simulation (Breitengrad, Datum, Uhrzeit). So wird die Dämmerung in 09 aus den echten Daten erzeugt.

---

## 3. Das Theme-Paket

Ein Theme ist ein Ordner mit einem typisierten Manifest:

```
src/themes/abendbeet/
  theme.ts          Manifest (unten)
  tokens.css        semantische Tokens
  parts.css         Styling der data-part-Anker
  artists/blob.ts   eigener Pflanzen-Künstler (optional)
  copy.de.json      Tonfall-Überschreibungen (optional)
  assets/           Texturen, Sprites, Schriften (optional)
  reference.png     Referenzbild vom Canvas
```

```ts
export default defineTheme({
  id: 'abendbeet',
  name: 'Abendbeet',
  colorScheme: 'dark',
  fonts: [{ family: 'Young Serif' }, { family: 'Figtree', weights: [400, 600] }],
  styles: () => import('./tokens.css?inline').then(/* + parts.css */),

  shell: {
    type: 'floating',
    regions: {                       // gleiche Regionen in jedem Theme
      header:   { anchor: 'top' },
      scene:    { anchor: 'fill' },
      focus:    { anchor: 'right', width: 380 },
      timebar:  { anchor: 'bottom' },
    },
  },

  variants: {
    panel: 'card', meter: 'tile', speed: 'pills',
    season: 'track', evidence: 'text', plantDetail: 'illustrated',
  },

  scene: {
    projections: ['isometric', 'topdown'], defaultProjection: 'isometric',
    artist: 'blob',
    lighting: 'sun',
    ambient: ['fireflies'],
    filters: ['glow'],
    selection: 'halo',
  },

  icons: 'stroke-soft',
  copy: { 'speed.1': 'Gemach', 'speed.2': 'Tage', 'speed.3': 'Wochen' },
});
```

### 3.1 Semantische Tokens
Bauteile verwenden nie feste Farben, sondern nur semantische Tokens. Jedes Theme muss den vollständigen Satz liefern (geprüft per Test):

```css
[data-theme="abendbeet"] {
  /* Flächen & Schrift */
  --surface-ground: #0e1a1e;   --surface-panel: rgb(28 44 46 / .82);
  --surface-raised: rgb(14 26 30 / .6);
  --ink: #ece5d3;  --ink-strong: #f6eedb;  --ink-muted: #b8b09b;
  --accent: #f2b866;  --accent-ink: #1b1a14;  --focus-ring: #ffe7a8;

  /* Bedeutungsfarben – in jedem Theme vorhanden */
  --evidence-proven: …;  --evidence-plausible: …;  --evidence-folklore: …;
  --channel-light: …;  --channel-water: …;  --channel-nitrogen: …;
  --status-ok: …;  --status-low: …;  --status-critical: …;
  --family-solanaceae: …;  --family-fabaceae: …;  /* … alle Familien */

  /* Typografie */
  --font-display: 'Young Serif', serif;  --font-body: 'Figtree', sans-serif;
  --font-data: var(--font-body);  --case-label: none;  /* Videotext: uppercase */

  /* Form */
  --radius-panel: 22px;  --radius-control: 23px;
  --border-panel: 1px solid rgb(242 184 102 / .25);
  --shadow-panel: 0 20px 50px rgb(0 0 0 / .4);
  --texture-ground: radial-gradient(…);   /* Papier, Karos, Stoff, Dither … */
  --meter-fill: var(--accent);             /* darf auch ein Muster sein */

  /* Bewegung */
  --motion-fast: 120ms;  --motion-slow: 600ms;  --ease: cubic-bezier(.2,.7,.2,1);
}
```

Die Szene liest dieselben Tokens beim Theme-Wechsel aus (`getComputedStyle`) und setzt sie in Shader- und Grafikfarben um. Es gibt also **eine einzige Quelle** für Farben in UI und Szene.

### 3.2 CSS-Ebenen
```css
@layer reset, base, theme, overrides;
```
- `base`: Struktur aller Bauteile (Flex/Grid, Abstände über Tokens, Fokus, Barrierefreiheit), sieht bewusst neutral aus
- `theme`: das aktive Theme, aktiviert über `<html data-theme="…">`
- `overrides`: Spieler-Einstellungen (Schriftgröße, hoher Kontrast, reduzierte Bewegung)

### 3.3 Tonfall
Alle Texte laufen über Schlüssel (`speed.1`, `action.pinch`, `evidence.folklore`). Ein Theme darf Beschriftungen überschreiben, aber nur Beschriftungen. Fachliche Inhalte (Werte, Einheiten, Erklärtexte, Quellen) bleiben in jedem Theme identisch. Ein Test prüft, dass Theme-Texte keine Platzhalter für Messwerte entfernen.

---

## 4. Theme-Wechsel zur Laufzeit

1. Neues Theme-Paket wird nachgeladen (CSS, Schriften, Künstler, Sprites). Jedes Theme ist ein eigener Code-Chunk.
2. Wenn alles geladen ist: `data-theme` umschalten, Bauteile rendern ihre neuen Varianten, die Hülle ordnet die Regionen neu an.
3. Die Szene baut Projektion und Künstler neu auf. Der **Zustand bleibt** (Simulation, Auswahl, Kamera-Fokus auf die gewählte Pflanze, Zeit, Tempo).
4. Kurze Überblendung (bei „reduzierter Bewegung“: sofort).

Weil die Szene ausschließlich aus `PlantVisual` zeichnet und die UI ausschließlich aus dem View-Model, gibt es beim Wechsel nichts zu übertragen außer der Theme-ID.

---

## 5. Abdeckung: alle zehn Entwürfe sind abbildbar

| # | Theme | Hülle | Projektion | Künstler | Meter | Tempo | Effekte |
|---|---|---|---|---|---|---|---|
| 01 | Herbarium | docked | topdown | stroke | text | buttons | grain |
| 02 | 1-Bit-Gewächshaus | windows | topdown | pixel | pattern | segmented | dither |
| 03 | Riso-Zine | docked | footprint | disc | number | segmented | misregister, multiply |
| 04 | Gartenbuch 1974 | docked | section + topdown | botanical-side | ring | pills | – |
| 05 | Feldnotizbuch | spread | topdown | handwritten | text | buttons | – |
| 06 | Videotext | docked | topdown | pixel | text | fastext | – |
| 07 | Linolschnitt | docked | topdown | stroke (invertiert) | number | segmented | grain |
| 08 | Ulmer Raster | docked (12 Spalten) | schematic | glyph | number | segmented | – |
| 09 | Abendbeet | floating | isometric + topdown | blob | tile | pills | glow, fireflies, Sonnenlicht |
| 10 | Kreuzstich | framed | topdown | stitch | text | pills | – |

Was gebraucht wird: 5 Hüllen, 5 Projektionen, 8 Künstler, etwa 6 Meter-Varianten. Die meisten Bausteine werden von mehreren Themes geteilt (z. B. `topdown` von sechs).

---

## 6. Qualitätssicherung pro Theme

- **Referenzszene:** Ein fester Spielstand („Beet I, 21. Mai, Tag 142“, wie auf dem Canvas) dient als Testfall. Für jedes Theme wird automatisch ein Screenshot erstellt und mit dem letzten verglichen.
- **Vollständigkeit:** Test prüft, dass jedes Theme alle Pflicht-Tokens und für jede verwendete Variante Styles liefert.
- **Kontrast:** Für Token-Paare (`--ink` auf `--surface-panel`, `--accent-ink` auf `--accent` …) wird der Kontrast berechnet. Unter 4,5:1 schlägt der Test fehl.
- **Unterscheidbarkeit:** Familien- und Evidenzfarben müssen sich auch in der Helligkeit unterscheiden (Farbfehlsichtigkeit).
- **Bedienbarkeit:** Tastaturbedienung und Fokus werden in `base` gelöst und dürfen von Themes nicht entfernt werden.

---

## 7. Technik-Entscheidungen (Vorschlag)

| Bereich | Wahl | Begründung |
|---|---|---|
| Sprache / Build | TypeScript + Vite | schnell, Code-Splitting pro Theme |
| UI | Svelte 5 | wenig Overhead, gute Reaktivität für Tick-Updates, CSS bleibt normales CSS |
| Szene | PixiJS v8 | WebGL-Filter (Glow, Dither, Riso), Partikel, Tiefensortierung für Isometrie |
| Simulation | reines TS im Web Worker | deterministisch, testbar, blockiert die UI nicht |
| Tests | Vitest + Playwright | Einheitstests Simulation, Screenshot-Tests pro Theme |
| Struktur | ein Projekt, Ordnergrenzen per ESLint-Importregeln | einfacher als ein Monorepo, Grenzen trotzdem durchgesetzt |

```
src/
  sim/         Simulation (kein Import aus ui/scene/themes)
  data/        Kulturdaten mit Quellen
  viewmodel/   Selektoren → Measure, Interaction, PlantVisual
  ui/          headless Bauteile + base.css
  scene/       Projektionen, Künstler, Filter, Ambiente
  themes/      ein Ordner pro Theme + Registry
  app/         Start, Theme-Wechsler, Speichern
```

---

## 8. Umsetzungsreihenfolge

1. **Gerüst:** Projekt, Simulation als Stub mit der Referenzszene, View-Model, Bauteil-Katalog, `base`-Styles.
2. **Zwei gegensätzliche Themes zuerst:** **Abendbeet (09)** (dunkel, isometrisch, schwebend, Effekte) und **Ulmer Raster (08)** (hell, Draufsicht, dicht, ohne Effekte). Wenn beide sauber aus denselben Bauteilen entstehen, trägt die Abstraktion.
3. **Theme-Wechsler** im Entwicklermodus (Menü + Tastenkürzel) und Screenshot-Tests.
4. Weitere Themes nach deiner Rückmeldung zu den Entwürfen, sortiert nach neuen Bausteinen: zuerst die, die vorhandene Projektionen wiederverwenden (01, 07, 10), dann die mit neuen Projektionen (04 Querschnitt, 03 Kreise) und Hüllen (02 Fenster, 05 Doppelseite).
5. Danach Ausbau der echten Simulation (siehe Dokument 01). Die Themes bleiben davon unberührt.
