# Prompt für einen externen Agenten mit Bildgenerierung: Gärtnerin im Papierschnitt

Stand 19.12. David ist mit den Sprites aus C1 (18–21) noch nicht zufrieden und lässt Figurenentwürfe extern erzeugen. Anhänge, die David dazu schickt: Landschafts-Mockups (`c1-varianten/blatt-papierschnitt.jpg`, `blatt-sprites.jpg`, `blatt-figuren-flach.jpg`), Screenshots des heutigen Spiels, abfotografierte Figuren aus Kinderbüchern. Der Prompt ist englisch, weil Bildmodelle damit verlässlicher arbeiten.

```
You are helping design the main character of a cozy gardening game called "wachstum" (German for "growth"). I will attach three groups of images:

A) LANDSCAPE MOCKUPS – the visual style we have chosen for the world: an isometric garden diorama in a "paper cut-out" look. Flat colour areas, no outlines, a strictly reduced palette, soft cast shadows from the real sun position.
B) CURRENT GAME SCREENSHOTS – how the game looks today. Keep the character's level of detail, charm and proportions from here (chibi, big head, about 1:3 head-to-body), but NOT its rendering style.
C) CHARACTER REFERENCES from children's books – for charm, posture and how much simplification feels right.

TASK: Design the gardener (a woman in her 30s, friendly, practical; today she has a hair bun, round glasses, a striped T-shirt with puff sleeves, a tool belt with trowel, twine and scissors, shorts and sandals) in the paper cut-out style of the landscape mockups.

STYLE RULES
- Looks like layered, cut coloured paper (Scherenschnitt / collage). Every shape is a flat, clean area of one colour with crisp edges.
- No outlines, no strokes, no gradients, no airbrush shading, no 3D-render look, no photorealism. Details such as glasses, mouth or straps are small filled shapes, not lines.
- Depth only through overlapping paper layers, optionally with a very small, soft drop shadow between layers, and a faint paper grain.
- Palette for the southern German region (7 colours, plus at most one darker and one lighter step of each):
  pink #d98d96 (lawn), cream #f2e4c2, green #2e6b22, red #e3261c, near-black #1c1716, yellow #e8ad2e, brown #8c5530.
- Shapes should stay simple, with few points, so they can later be redrawn as SVG paths. No textures inside the shapes.

THE COLOURS WILL CHANGE
Each shape belongs to a colour ROLE, not to a fixed colour: skin, hair, top main, top accent, bottoms, shoes, belt and leather, metal, eyes and ink, cheeks. The game swaps the palette by region, season, time of day and weather. The design must still read when the palette is replaced, for example:
- Liguria: ochre, terracotta, olive, sea blue, ink, warm white, sand
- Japan: indigo, paper white, moss green, vermilion, sumi black, pale ochre, grey-brown
- Evening: shadows shift towards violet, light towards orange. Night: a dark blue version of the palette.

CUSTOMISATION (players edit the character)
The character is modular. All parts must fit one shared body and anchor points:
- Skin tones (several).
- Face: eyes, eyebrows, mouth, cheeks.
- Glasses: none, round, square.
- Hairstyles: bun, short, bob, long, braid, curls, bald. Each must also work under a hat.
- Hats: none, straw hat, cap, sun hat.
- Tops: striped tee, shirt, sweater, raincoat (yellow in rain), winter coat with scarf and gloves.
- Bottoms: shorts, dungarees, trousers, skirt.
- Shoes: sandals, boots, rubber boots.
- Accessories: tool belt, watering can, basket.

TECHNICAL CONTEXT
The world is 3D. The character is a flat sprite (a "paper puppet") that always faces the camera. The camera rotates around the vertical axis, so we need front, three-quarter, side and back views. For animation the figure is built like a jointed paper puppet (as in Lotte Reiniger's silhouette films), with separate pieces for head, torso, upper and lower arms, and legs. On a phone screen the character is only about 60 to 120 px tall: the silhouette and face must read at that size.

DELIVERABLES – please start with step 1 and stop for my feedback before continuing:
1. Three style directions for the same gardener, differing in abstraction (very simple / medium / rich in detail), front view, southern palette, plain light background.
2. For the chosen direction: a character sheet with front, three-quarter, side and back views.
3. A parts sheet: hairstyles, glasses, hats, tops, bottoms and shoes as separate pieces on a neutral background, aligned to the same body.
4. The same character in the Liguria palette, the Japan palette, and as evening and night versions.
5. An in-scene mockup: the gardener at game scale in the attached isometric garden, with her shadow on the ground.
6. Optional: a dachshund (lying and walking) and a blackbird in the same style.

No text or labels inside the images. Transparent or plain background for sheets.
```
