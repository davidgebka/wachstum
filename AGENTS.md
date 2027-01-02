# Agent Guide — Wachstum

Short operational guide for coding agents working in this repository.

## Build & Verify
- **Rebuild bundle (required before every commit touching `prototype/src/`):**
  ```bash
  python3 prototype/build.py
  ```
  Compiles `prototype/src/` → `prototype/index.html`, `prototype/artifact.html`, and `prototype/sw.js`. CI enforces that these stay in sync with `prototype/src/`.
- **Validate all region packs (syntax, flora/fauna sprites, roles, pause icons, ambience, `g0()`, recipes, goals/chapters, `chr.def`, 100% `SAYS`, no hardcoded German `figDo()`):**
  ```bash
  node tests/check-regions.js
  ```
- **E2E tests:** `cd tests && npm test` (Playwright). While working, run only the affected spec files; run the full suite once before a release (GitHub repeats it on every push). `helpers.open` uses a fake graphics card (drawing code runs, nothing is painted); pass `{ grafik: true }` when a test checks pixels and `{ raffer: 4 }` to speed up the game clock for long walks. Wait for results (`expect.poll`, `ruhe(page)`), not for fixed times. Spec files are sorted by topic (table in `tests/README.md`); add new tests to the matching file, never one file per stage. Anything that needs no clicks or pictures belongs in `tests/rechnen.js` (`rechner()`, with `neuLaden(change)` for old save games; `lebend()` when time must pass); use `amZiel` from `helpers.js` when a test waits for the figure to arrive.
- **Visual & contract checks (mandatory before pushing UI/drawing changes):** Take a Playwright screenshot of the affected view and inspect it with `view_file` (never push unseen graphic changes). Drawing functions must not silently fall back on unknown poses/IDs (log `console.error` so tests fail loudly). Run `tests/gartenbuch.spec.js` whenever `88c-naturbuch.js`, animal/plant renderers, or catalogs change.

## Region & Asset Database Tool (`tools/`)
Use this to inspect, compare, and edit regions **losslessly** without manually grepping dozens of JS files:
- **`node tools/region-db.js`** — extracts live source tables (`REGIONS`, `OBST`/`OSORT`/`OUL`, `PLAN`/`NM2`/`FAM`/`YLD`, `BIRDX`, `GETC` classic & paper palettes, `RASTDRAW`, `AMBK`, `SAYS`) into `tools/region-db.json` and prints the parity matrix.
- **`node tools/region-db.js --matrix`** — compact side-by-side region parity table.
- **`node tools/region-db.js --json`** — full canonical JSON to stdout for querying/diffing.
- **`node tools/region-db.js --check`** — exits non-zero if any live (`wip: false`) region fails checklist requirements.
- **`node tools/region-db.js --embed tools/region-inspector.html`** — refreshes the standalone offline HTML inspector/editor after modifying any region or asset.

- **`tools/kern.js`** — `wert('EXPR')` / `keys('TABLE')` ask the built game itself (no browser) for its catalogues; the tools above use it instead of parsing source text. Build first. New crops, trees, hedges, birds and furniture are one entry in `NEU` (`prototype/src/js/00-katalog.js`).

- **`prototype/src/js/00-werkzeug.js`** — shared helpers, look here before writing one: seeded random `zufall(start)`, canvas shapes `fE fP fL fR rundWeg`, arrow keys in tab rows `reiterTasten`. The random sequences shape existing gardens, never change them.

- **`node tools/region-schema.js`** — checks every package against the schema (required fields, types, inheritance) and lists open fields. New package fields must be added there first; then `--doc` rewrites the field table in `docs/regionen/REGELWERK.md`.

- **`node tools/region-stand.js <k>`** — state of one region: wiring outside the package, open fields, depth compared with Liguria and Japan, and every place in the code that knows other regions by name but not this one.

- **`node tools/region-bilder.js <k> [sheet …] --nach <dir>`** — picture sheets of a region (devices, seasons, directions, close-ups, furniture, hedges and trees, figure with every hat, animals, dialogs), always with the same start garden, so sheets from before and after a change can be compared. Do not commit them.
- **`tests/pruefregionen.js`** — invented test regions, injected only in tests, plus `REGIONEN` (all live regions). Tests per region loop over `REGIONEN`, never over a fixed list. `tests/neue-regionen.spec.js` runs them through a year; a gap you find for unknown regions gets a test there. Day numbers in code and packages are garden days (day 1 = 1 July where `jahrAb: 7`); only `10-datum.js` turns them into dates. Use `seas('name')` or `jt(day, kind)` instead of fixed days, and wrap month names in core texts with `mj(…)`.

- **`tests/probespiel.spec.js`** (~1 min, no browser) plays every live region with the real commands: builds everything on offer, sows every crop at the start of its window, reaches every goal. New regions are included automatically. What a bed shape cannot do is declared once in `FORM[…].ohne/statt` (`28j-form.js`); ask with `bedKann(b, 'water')`, never by shape name.

- **`tests/knoepfe.spec.js`** (~1.5 min) opens every window the search knows and every tappable thing in every region, presses every button once and fails if nothing changes. New windows and regions are covered automatically. For a region still in progress (`wip: true`) put `BAU=<k>` in front; that also adds it to `probespiel` and every other loop over `REGIONEN`.

**Building a new region:** follow `docs/regionen/ABLAUF.md` (research, one round of questions, then autonomous work, self-acceptance with pictures, known mistakes). The steps below are for updating an existing one.

**Recipes:** every region has 22 to 26 `recipes`, each with a `kueche` entry (ingredients with amounts, steps in own words, checked source). The schema enforces it.

**Workflow for updating a region:**
1. Run `node tools/region-db.js --matrix` to see current parity and missing fields.
2. Read `docs/regionen/REGELWERK.md` (binding rules: what is global, what is regional; field table) and the region dossier in `docs/regionen/<name>.txt`.
3. Apply edits to `prototype/src/js/15-region-<k>.js` (and any new global assets in `00a-`, `00b-`, `00i-`, `20-`, `25-`, `40-`, `45-`, `55-`, `62-`, `65b-`, `66-`, `90-`, `91b-`, `92-`). If the user hands you a `region-patch.json` exported from `tools/region-inspector.html`, apply only those changed keys directly.
4. Rebuild (`python3 prototype/build.py`), validate (`node tests/check-regions.js`), and refresh the DB & inspector:
   ```bash
   node tools/region-db.js --embed tools/region-inspector.html
   ```

- **Gardener levels:** `NEUES` in `prototype/src/js/12d-stufen.js` is the only place that says which feature appears at which level (buttons, tasks, goals, suggestions). A new feature gets an entry there, `eigen` where it makes a place what it is. Ask with `darf('id')`. Levels belong to the garden (`st.stuf`); decoration, clothes, paint and old varieties are surprise finds instead (`12e-funde.js`, ask with `fundOk('deko:id')`): a new `DEKO_KAT` entry joins them by itself unless a goal unlocks it. Tests play with everything open; `open(page, { stufen: true })` or `stufen: true` in the profile switches levels on (`tests/stufen.spec.js`).

## Documents
Keep them few: roadmap `docs/11-roadmap.md` (only valid plan; new ideas are only scheduled when David picks them), `docs/modell.md` (how the simulation works, sources, checked data), `docs/stil/` (style, palette, messages and tapping; `oberflaeche.md`: UI roles, sizes, button kinds, where a CSS rule lives in `prototype/src/css/`, enforced by `check-regions.js`), `docs/regionen/`. Finished stages: `docs/archiv/`. No briefs, mockups or before/after pictures in the repository. Figure and animal converters live in `tools/figuren/`.

## Critical Invariants
- **Never reorder `LOCS`** in `prototype/src/js/40-simulation.js` — array indices drive seeded RNG.
- **Keep Süddeutschland simulation defaults intact** (`tests/vergleich-sued.json`).
  - The one planned exception (model-scale switch, F2/E22, `v0.32`) is done. An intended data change needs its own commit that documents its effect on yields and water balance.
- **Localization (E7/E9):** Character speech bubbles (`REG.say` / `pause.sprueche`) are 100% localized in each live region; UI menus stay German.
- **Regional palette:** Every region lists its colours by name in `farben` (subset of the global pool `TOPF` in `00-farbtopf.js`, the only place for colour values). Code and packages write `TOPF.name`, never a hex code; change values with `node tools/palette.js --set name=#rrggbb`. Pipeline: `docs/stil/palette.md`. Non-`sued` regions set `ownLook: true`; manual palette selection in „Darstellung“ (`STYLE.paletteUser`) still overrides it cleanly.
- **Cozy chapters:** Any region with custom `REG.goals` should also define `REG.chapters` referencing valid goal IDs (checked by `tests/check-regions.js`).
