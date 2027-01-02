# Code Audit Report — Wachstum (Dead Code & Efficiencies)

**Date:** 2026-12-26  
**Scope:** Read-only audit of `prototype/src/` (252 JS modules, `shell.html`, `sw.js`), `prototype/build.py`, static assets (`prototype/icons/`, `prototype/lib/`), and built artifacts (`prototype/index.html`, `prototype/artifact.html`).  
**Baseline:** `node tests/check-regions.js` and `node tools/region-schema.js` both pass.

**Nachtrag v0.173:** Abschnitt 1 (toter Code) ist erledigt. `tests/check-regions.js` meldet seitdem jeden unbenutzten und jeden doppelten Namen.

---

## Executive Summary

The codebase is remarkably clean structurally: out of **4,195 top-level JS declarations**, **0 duplicate top-level declarations** exist, and **all static assets** (`prototype/icons/`, `prototype/lib/`) are referenced.

The highest-leverage opportunities fall into three buckets:
1. **Dead code (low risk, quick cleanup):** 6 unused top-level JS declarations, 2 unused CSS selectors, 5 unused CSS custom properties, 3 JS constants only referenced by tests/tools, and **26 duplicate keys** inside the `window.__api.tx` object literal.
2. **Per-frame & interaction efficiency:** Several `requestAnimationFrame` operations run unconditionally on every frame (even when idle or on values that only change once), and `refresh()` couples cell selection (`st.sel`) to full shadow/sun-hour recalculation and soil redraws.
3. **Bundle & payload efficiency:** `prototype/index.html` ships **3.87 MB uncompressed (~1.26 MB gzip)** with **~381 KB of JS comments (10.4%)** and zero minification in `prototype/build.py`.

---

## 1. Dead Code & Redundancies

### 1.1 Unused Top-Level JS Declarations (6)
Not referenced anywhere in `prototype/src/`, `tests/`, or `tools/` outside their own declaration:

| File & Line | Symbol | Declaration |
|---|---|---|
| `prototype/src/js/29-gelaende.js:23` | `verandaTief` | `const verandaTief = () => (GEL.veranda ? GEL.veranda.d : 0)` |
| `prototype/src/js/29k-kanal.js:33` | `passtAufLand` | `const passtAufLand = (x, z, hw, hd) => { ... }` |
| `prototype/src/js/60-szene.js:126` | `bE` | `bE = new THREE.Euler()` (allocated at startup, never used) |
| `prototype/src/js/63-wetter.js:18` | `hofWx` | `hofWx = (x, z) => (GEL.hof && !drinnen(x, z) ? wxNow.aus : wxNow)` |
| `prototype/src/js/83-cozy.js:496` | `CHR_BODY` | `CHR_BODY = [36, 112, 128, 122]` |
| `prototype/src/js/85zb-schlamm.js:38` | `dampfAn` | `const dampfAn = () => SPASS.k === 'dampf' && !!SPASS.act` |

### 1.2 Duplicate Property Keys in `window.__api.tx` (26 duplicates)
In `prototype/src/js/99-start.js:169`, the single-line 588-key test-bridge object literal passed to `tx` contains **26 duplicate keys**:
- Appearing **3 times:** `TREES3`, `CAT`
- Appearing **2 times:** `dekoPlaceStart`, `rankW`, `hogHome`, `hedgeH`, `buildAt`, `phaseOf`, `cells`, `veranda`, `treePlaceGo`, `OSORT`, `OUL`, `REGIONS`, `REG`, `CROP`, `WIN`, `treeCan`, `placeProps`, `shedBuild`, `seatOf`, `dekoMeshes`, `PCAT`, `hitAt`, `treeYear`, `shedKitDialog`

### 1.3 Production-Unused Globals (Test/Tool Only, 3)
These are never referenced in `prototype/src/` at runtime, only in `tests/` or `tools/`:
- `KULTKEY` — `prototype/src/js/00-katalog.js:10` (`tests`: 2)
- `WELTGEGEND` — `prototype/src/js/12a-zeit.js:8` (`tools`: 2)
- `BEDTUN` — `prototype/src/js/28j-form.js:26` (`tests`: 3)

### 1.4 Dead CSS Selectors & Custom Properties in `prototype/src/shell.html`
Out of 437 class selectors, 90 ID selectors, and 53 custom properties in `prototype/src/shell.html`:
- **Unused class selector:** `.nbLeer` (`prototype/src/shell.html:585`)
- **Unused ID selector:** `#czMain` (`prototype/src/shell.html:765`)
- **Unused CSS custom properties (5):**
  - `--frame`, `--on-wa`, `--sh`, `--ta` (`prototype/src/shell.html:11`)
  - `--haupt-text` (`prototype/src/shell.html:14`)

### 1.5 Minor Cleanup Note
- `console.log(json)` fallback in `prototype/src/js/85l-darstellung.js:84` (intentional clipboard fallback; no stray `debugger` statements found anywhere).
- `prototype/src/js/88c-feste.js` is a single 393-byte function (`festTag`); valid and used, just the smallest standalone module.
- All 4 icon files (`prototype/icons/`) and all 5 library files (`prototype/lib/`) are referenced.

---

## 2. Runtime & Rendering Efficiencies

### 2.1 High Impact — `STYLE.karteTick()` Scene Traversal Every Frame
In `prototype/src/js/00g-stil-licht.js:219-248`, when `LIC.schattenArt === 'karte'` (paper style), every single `requestAnimationFrame` tick:
- Traverses the **entire visible Three.js scene graph** (`scene.traverseVisible`) and hashes 9 matrix elements per shadow-casting mesh with `Math.round()` + `Math.imul()`.
- Loops over every billboard in `K.bretter`, calling `_brettAbgleich`, which walks the parent chain (`while (par && par.visible) par = par.parent;`) for each billboard every frame.

**Fix:** Gate the scene-graph hash behind a dirty flag (set on build/move/resize/day change) or throttle it (e.g., when paused and camera/sun haven't moved), and only re-check moving billboards when `st.speed > 0` or the figure/animals moved.

### 2.2 High Impact — `refresh()` Invalidates Too Broadly on Selection
In `prototype/src/js/65-aktualisieren.js:9`:
```js
const key = Math.floor(d) + '|' + cutVer + '|' + st.sun + '|' + st.soil + '|' + st.water + '|' + st.health + '|' + planVer + '|' + st.year + '|' + simVer + '|' + st.hour + '|' + st.roots + '|' + st.sel + '|' + st.bed + '|' + st.lvl + '|' + big;
```
Because `st.sel`, `st.lvl`, and `st.bed` are part of the single cache key:
- Simply clicking another cell triggers a full `refresh()`:
  - Iterates all `cells` updating sprite scales/centers.
  - Calls `buildTree3` on every tree (which avoids mesh rebuild via its internal `T.key`, **but still recomputes `schnittstellen()` + `JSON.stringify(...)`** for every tree).
  - Redraws every bed's soil canvas (`BEDS.forEach((b) => drawSoil(b, big))`).
  - When `st.sun` is active, **disposes and recreates** `arcLine`, every cell's `ShapeGeometry` shadow, every tree's `ShapeGeometry` shadow, and `wallShadow`, **and recomputes `sunHours`** for every cell across all 15-minute sun steps.

**Fix:** Split `refresh()` into at least two cache keys:
- A heavy **world/day/sun key** (`day`, `cutVer`, `planVer`, `year`, `simVer`, `hour`, `sun`, `soil`, `water`, `health`, `roots`, `big`).
- A lightweight **selection/UI key** (`sel`, `bed`, `lvl`) that only moves `selRing`/`spaceRing` and updates the panel.

### 2.3 Medium Impact — Redundant Per-Frame Work in `loop()`
In `prototype/src/js/99-start.js:7-33`:
- **Line 28:** `if (LIC.schattenArt === 'karte') { Object.values(TREES3).forEach((T) => { T.shadow.visible = false; }); wallShadow.visible = false; }` allocates a fresh array via `Object.values(TREES3)` and sets `.visible = false` every frame. Setting this once when initializing trees/shadow mode eliminates the per-frame allocation and loop.
- **Line 26:** `R.setClearColor(STYLE.c('klarFarbe'), STYLE.c('klarAlpha'))` runs every frame even though clear color only changes on theme/palette/time-of-day updates.
- **Line 18:** `kurzTick(performance.now())` makes an extra `performance.now()` call when `now` is already passed into `loop(now)`.
- **Line 30:** `R.render(scene, cam); renderCube();` renders at full frame rate continuously with no idle throttling when paused (`st.speed === 0`), no animation running, and no pointer/camera input.

### 2.4 Low/Medium Impact — Deep Cloning & Memory
- `JSON.parse(JSON.stringify(...))` is used **15 times** (including `prototype/src/js/30-garten.js:74`, `45-baum.js:305`, `86-tagebuch.js:91`, `86-tagebuch.js:111`, `15-region-xoc.js:5`). Replacing straightforward clones with `structuredClone()` avoids stringify/parse overhead (note: `15-region-xoc.js:5` uses `.replace(/"weiss"/g, '"capulin"')` on the serialized string, so keep that one as-is).
- `buildTree3` (`prototype/src/js/60-szene.js:154`) uses `JSON.stringify` on branch-group arrays to compute its cache key on every `refresh()`.

---

## 3. Bundle & Payload Size Efficiencies

| Artifact / Source | Uncompressed | Gzipped | Notes |
|---|---:|---:|---|
| `prototype/index.html` | 3.87 MB | 1.26 MB | Single concatenated HTML file, no minification |
| `prototype/artifact.html` | 3.92 MB | 1.30 MB | Same + base64-inlined Manrope woff2 fonts |
| `prototype/lib/three.min.js` | 589 KB | 146 KB | External in `index.html`, CDN in `artifact.html` |
| `prototype/src/js/*.js` | 3,662 KB | — | Includes **~381 KB (10.4%) of comments** |
| `prototype/src/shell.html` | 142 KB | — | **124 KB CSS** + 21 KB HTML |

### Largest JS Source Groups & Files
- **By prefix group:** `85*` (639 KB), `00*` (597 KB), `15*` (368 KB), `67*` (184 KB), `28*` (178 KB), `60*` (155 KB).
- **Largest individual files:**
  1. `00k-tier-daten.js` — **218 KB** (generated sprite/frame data)
  2. `00n2-puppe-zeichnen.js` — **104 KB** (vector puppet SVG paths & drawing)
  3. `83-cozy.js` — **91 KB**
  4. `64-figur.js` — **71 KB**
  5. `85n-weltkarte.js` — **66 KB** (embedded Natural Earth coastlines/borders)
  6. `66-getier.js` — **65 KB**

### Recommendations for Bundle Size
1. **Strip comments & minify during `prototype/build.py`** (or optional production step via `esbuild`/`terser`): immediately removes ~381 KB of comments plus significant whitespace with zero source-file changes, improving parse/eval time and offline cache footprint (especially on mobile).
2. **Audit `window.__api.tx`:** Remove the 26 duplicate entries; optionally gate/strip test-only exports for release builds.
3. **Lazy-evaluate/split static data if needed:** `00k-tier-daten.js` (218 KB) and `85n-weltkarte.js` (66 KB) are parsed eagerly at startup even if the player never opens the world map or uses paper-style animals. Deferring map/data parsing until first open can improve mobile startup time while keeping single-file `artifact.html` intact.

---

## Suggested Priority Order

| Priority | Item | Risk | Impact |
|---|---|---|---|
| **P1** | Split `refresh()` cache key (`st.sel`/`st.bed`/`st.lvl` vs world/sun) | Low | High (snappier cell clicks, avoids shadow/sun-hour recompute) |
| **P1** | Gate/throttle `STYLE.karteTick()` scene traversal & remove per-frame `Object.values(TREES3)` | Low | High (CPU/GC savings at 60 fps in paper style) |
| **P2** | Add comment-stripping/minification step to `prototype/build.py` | Low | Medium–High (~381 KB+ smaller bundle, faster parse) |
| **P2** | Remove the 6 dead top-level JS declarations, 2 dead CSS selectors, 5 unused CSS vars, and 26 duplicate `tx` keys | Very Low | Cleanup / maintainability |
| **P3** | Cache `R.setClearColor(...)` in `loop()` & replace `JSON.parse(JSON.stringify(...))` with `structuredClone()` where appropriate | Very Low | Minor CPU/GC polish |
