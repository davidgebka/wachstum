# Combined Gameplay & Playability Improvement Report — Wachstum (`v0.99`)

**Status:** All 10 design decisions confirmed (2026-12-26).  
**Sources merged:** Codebase playability review, cozy game mechanics research, and confirmed user decisions (A1–A10).  
**Non-negotiable guardrails:** `E35` (zero money, zero fail-state, calm pacing), `E33` (strict historical/era authenticity), `E7` (localized speech bubbles, German UI menus).  
**Complementary tracked work (not duplicated here):** `#134` editable regional paths, `#136` mobile tempo/mode dropdowns, `#137` festival calendar & visible in-garden festivals, `#138` four-chapter stories with recurring neighbors (`docs/spieletest-9.md`, `docs/spieletest-10.md`).

---

## 1. Guiding Cozy Design Principles

From the *"Designing for Coziness"* framework and successful cozy titles (*Stardew Valley*, *Tiny Glade*, *Dorfromantik*, *Botany Manor*, *Cozy Grove*, *Animal Crossing*, *A Short Hike*, *Unpacking*):
1. **Safety, Abundance & Softness:** Zero punishment, animated undo everywhere, gentle stimuli, and clear *refuge thresholds* (warm shed/greenhouse vs. rain/snow outside).
2. **Interlock, don't add chores (*Stardew Valley*):** Connect existing systems (garden → kitchen, wild corners → pollinators → fruit) instead of introducing busywork or clock anxiety.
3. **Emergent object chemistry (*Tiny Glade*):** Small toolset where nearby elements react charmingly to each other.
4. **Simulation as discovery (*Botany Manor*):** Surface Wachstum's real horticulture model as warm, readable clues rather than raw numbers.
5. **Soft spatial clarity on the canvas (*Dorfromantik*):** Move planning signals directly onto beds instead of hiding them inside dialogs.
6. **Visible memory & transformation (*Cozy Grove*, *Unpacking*):** Persistent mementos, year-over-year comparisons, and returning wildlife/neighbors who remember past seasons.

---

## 2. Locked-In Decisions & Feature Specifications (A1–A10)

| # | Decision | Approved Scope | Cozy Inspiration | Primary Code Areas |
|---|---|---|---|---|
| **A1** | Repeated tending tasks | One-tap **"ganzes Beet"** button when 2+ cells need the same task, **plus drag-to-sweep** gesture sending the figure along a smooth path | Respecting player time (*A Short Hike*) | `prototype/src/js/83-cozy.js`, `91-leben.js`, `93b-ziehen.js` |
| **A2** | On-canvas spatial hints | All three in planning mode: **companion-planting arcs**, **crop-rotation demand badges** on empty beds, and **live shade footprint preview** while placing beds/trees | Visual adjacency (*Dorfromantik*) | `prototype/src/js/82c-planen.js`, `89-fruchtfolge.js`, `60-szene.js` |
| **A3** | Simulation visibility | One-tap **"Warum?"** plain-language card on harvests/beds **plus diegetic leaf/soil clues** and **earned Garden Book notes** unlocked by observing plants | Clue-driven discovery (*Botany Manor*) | `prototype/src/js/40-simulation.js` (`yieldWhy`), `80-panel.js`, `88c-naturbuch.js` |
| **A4** | Harvest-to-kitchen loop | **"1 ingredient away"** badges on harvests and seed packets, **plus one-tap "Im nächsten Beet einplanen"** inside regional recipes | Interlocking loops (*Stardew Valley*) | `prototype/src/js/83-cozy.js`, `82c-planen.js`, `15-region-*.js` (`recipes`) |
| **A5** | Pacing & fast-forward | Both: optional **"Kurz anhalten bei…"** milestone pauses during fast-forward (first harvest, storm, new bird, frost) **and** a calm **"Tag für Tag"** mode where time waits until you advance | Player-controlled pace (*Cozy philosophy*) | `prototype/src/js/90-zeit.js`, `99-start.js` |
| **A6** | Tactile world chemistry | Both: **ambient object reactions** (resting cat/bird at benches near trees/ponds, moss/wildflowers on aging walls) **and** gentle placement **"settle" bounce, animated undo, soft foley** | Emergent toybox (*Tiny Glade*) | `prototype/src/js/60-szene.js`, `66-getier.js`, `85m-deko.js`, `92-klang.js` |
| **A7** | Diary & memory | All three: **year-over-year comparison slider** (same camera angle), **"Postkarte speichern"** PNG export, and automatic **"first of the year"** snapshots (first blossom, rain, frost, berry) | Living transformation (*Cozy Grove*, *Unpacking*) | `prototype/src/js/86-tagebuch.js` |
| **A8** | Multi-year motivation | Both: optional **zero-penalty yearly intentions** (*Wasserspar-Sommer*, *10+ Vögel*, etc.) **and** **multi-year heirloom seed lineage** (*„Eigene Saat · 3. Gen.“*) with subtle realistic adaptation | "One more day/year" (*Stardew Valley*) | `prototype/src/js/86-tagebuch.js`, `88z-ziele.js`, `40-simulation.js` (`HIST`) |
| **A9** | Biodiversity payoffs | Subtle real gameplay effect: **wild corners boost visible pollinators and fruit set**, and **birds return to untouched hedges/nest boxes** each spring | Ecological discovery (*Botany Manor*, *Cozy Grove*) | `prototype/src/js/88b-vogelbuch.js`, `45-baum.js`, `93-wiese.js`, `66-getier.js` |
| **A10** | Discoverability & accessibility | All three: **honest search cards** for level/era-locked features, **colorblind-safe heatmap patterns**, and **"Ruhige Bewegung" + larger-text** toggles in „Darstellung“ | Safety & comfort (*Cozy framework*) | `prototype/src/js/92b-suche.js`, `85l-darstellung.js`, `prototype/src/shell.html` |

---

## 3. Recommended Phased Implementation Plan

Sequenced to deliver visible joy quickly while keeping risk low and changes cleanly testable:

### Phase 1 — Quick Wins (Low Risk, Immediate Feel)
1. **"Warum?" harvest & bed explanation chips** (**A3**, part 1) — turn existing `yieldWhy`/stress data into 2-sentence plain-language summaries.
2. **"1 ingredient away" recipe badges + plan link** (**A4**) — connect harvests and seeds directly to regional recipes.
3. **Honest search cards for level- and era-locked items** (**A10**, part 1) — explain *why* something isn't available yet (`darf()`, `E33`) instead of unrelated fallback results.
4. **Milestone pause toggles (`Kurz anhalten bei…`)** (**A5**, part 1) — prevent fast-forward from silently skipping first harvest, storms, frost, or new birds.
5. **Accessibility toggles in „Darstellung“** (**A10**, parts 2–3) — colorblind-safe overlay patterns, *Ruhige Bewegung* (reduced motion), and larger-text scale.

### Phase 2 — On-Canvas Intuition & Tactile Joy
6. **One-tap "ganzes Beet" & drag-to-sweep tending** (**A1**) — cut repetitive tapping on mobile while keeping figure movement satisfying.
7. **On-canvas spatial hints in planning mode** (**A2**) — crop-rotation demand badges on empty beds, companion-planting arcs, and live shade footprint preview while dragging beds/trees (plus faint branch ghost & light/fruit delta on tree pruning).
8. **Calm "Tag für Tag" pacing mode** (**A5**, part 2) — turn-like tempo option alongside pause/play/fast-forward.
9. **Placement settle bounce, animated undo & soft foley** (**A6**, part 2) — make editing feel crisp and comforting.

### Phase 3 — Living World, Memory & Multi-Year Depth
10. **Diegetic simulation clues & earned Garden Book notes** (**A3**, part 2) — leaf/soil visual cues and care notes unlocked through observation.
11. **Emergent object chemistry** (**A6**, part 1) — resting cats/birds near shaded benches/ponds; moss and wildflowers creeping onto older walls.
12. **Biodiversity & pollinator payoffs** (**A9**) — visible pollinator boost from wild meadow corners improving nearby fruit set, plus returning birds recognizing untouched hedges/nest boxes.
13. **Diary memories & Postcard export** (**A7**) — *"first of the year"* polaroid snapshots, Year 1 vs. today comparison slider, and PNG postcard export.
14. **Heirloom seed lineage & optional yearly intentions** (**A8**) — named multi-generation saved seeds with subtle realistic adaptation, and zero-penalty yearly intentions recorded as diary ribbons.

---

## 4. Guardrails When Implementing
- **Respect `tests/vergleich-sued.json`:** Any gameplay tweak touching yields or water balance (notably **A8** heirloom adaptation and **A9** pollinator boost) must be isolated in its own commit with documented impact — and keep Süddeutschland defaults intact unless explicitly updated.
- **Keep everything regionalized:** Any new text, recipe cues, or seasonal milestones belong in `REG` / `SAYS` (respecting `E7` and `tools/region-schema.js`), and any new UI colors come from `TOPF` (`prototype/src/js/00-farbtopf.js`).
- **Keep it strictly opt-in:** Intentions (**A8**), milestone pauses (**A5**), and sweep shortcuts (**A1**) never punish players who ignore them.
- **Check cross-region & era rules (`E33`):** Run `node tests/check-regions.js`, `tests/probespiel.spec.js`, and `tests/knoepfe.spec.js` after changes, and keep new features gated via `NEUES` in `prototype/src/js/12d-stufen.js` where appropriate.
