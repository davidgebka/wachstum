# Game design: principles, review, improvements

**27 December 2026, `v0.102`.** Three stages: what good design in this genre looks like, how Wachstum measures up, and what to change. The yardstick is **cozy first, gardeners second**: a newcomer who has never grown a radish must want to stay, and real gardening depth is the bonus that sets the game apart. Fixed decisions were open to question; anything that touches one is marked **⚑**.

Nothing here is scheduled. The [roadmap](11-roadmap.md) stays the only valid plan. The numbers P1, F1 and D1 count only within this document.

**Done since (27 December):** D1, the clock now runs at normal speed after the tutorial. D3, new regions are shelved: the planned ones are off the map and Widou is hidden (roadmap, E44). The review below describes the state before that.

## In short

1. **The garden is lovely and the first impression is strong.** Place, light, figure, seasons and the promise that you cannot lose are already better than much of the genre.
2. **The daily loop is thin.** Doing nothing brings in about two thirds of the harvest of perfect care, and one button does the caring. A year in which nobody touched anything still earned eight goals.
3. **The one decision that matters is made for you.** In Süddeutschland the recommended seed yields about twice as much as a random one and about five times as much as the worst, but the game sorts the packets and puts the answer first.
4. **There are too many aims at once.** A new player meets about ten progress systems in the first minutes, and the garden's own beautiful aim is one line among them.
5. **The next step is depth in one garden, not garden number eight.** Pause new regions until five strangers have played the first hour and at least three of them want to go on.

If you do only three things: fix the clock after the tutorial (D1), watch five newcomers (D2), and make sowing a real choice (D5).

---

# Stage 1: Principles

Ten principles, chosen because they decide something in *this* game. Sources are at the end.

### P1. Choose the feeling first, then the features
Designers build mechanics and hope for a feeling; players meet the feeling first and discover the mechanics later. MDA therefore recommends designing from the experience backwards and names eight kinds of fun. Wachstum's natural ones are *sensation* (a living garden), *discovery* (how plants really work), *expression* (my garden) and *submission* (a restful pastime). It does not need *challenge*. A feature that serves none of the four is a candidate for cutting. [1]

### P2. Cozy means safety, abundance and softness, and it breaks easily
The Project Horseshoe report defines coziness this way and lists what destroys it: mandatory upkeep, nagging notifications, extrinsic rewards that turn an activity into a transaction, and anything that takes away control over your own attention. Help should be offered, never insisted on. A useful test from the report: cozy work is *important but not urgent*. [2]

### P3. The loop has to carry the game without the content
A *loop* (idea → action → response → better idea) gets richer with repetition. An *arc* (a text, a story chapter, a new species) is used up once. Games that live on arcs end up on a content treadmill. The exercise: take all the arcs away and see whether what remains is still worth doing. [3]

### P4. A good decision has no obvious answer
Sid Meier's test: if players always take the first option, or choose at random, the decision is not interesting. Good ones involve a trade-off, depend on the situation, express a personal style, have a lasting effect, and come with enough information. In a cozy game no option should be *wrong*; they should be *different*. And the game should acknowledge every choice: "The worst thing you can do is just move on." [4]

### P5. What the player does not notice does not exist
Tynan Sylvester: anything in the simulation that does not reach the model in the player's head is worthless, however true it is. Elaborate hidden systems feel like noise. Choose the smallest simulation that produces the stories you want, and show cause and effect. [5]

### P6. Every action needs a chain that ends in something you care about
Picking up a stick is not fun in itself. It becomes meaningful when stick → fire → warm evening. If the chain breaks, or the player cannot see it, the early steps feel like chores. Testers of the cozy game *Cozy Grove* asked, "Where is the game?" [6]

### P7. Teach by doing, one thing at a time
George Fan's rules from *Plants vs. Zombies*: let players do instead of read, spread lessons out, show at most eight words at once, help only those who need it, and use what people already know. Too many warnings teach players to ignore all of them. [7]

### P8. People stay for autonomy, competence and relatedness
Studies based on self-determination theory link these three needs to enjoyment and the wish to play again. *Competence* requires feedback that is true: praise for something you did not do is worth nothing. *Relatedness* comes from characters with a life of their own, not from request lists. [2] [8] [9]

### P9. Clear, forgiving, readable
Show the state, speak the player's language, allow undo, keep the screen quiet, reveal depth step by step. Accessibility belongs here, not in an appendix: readable default text, large and well-spaced touch targets, nothing told by colour alone, a choice of game speed. [10] [11]

### P10. Cut without mercy and test with strangers
Meier estimates that a third or more of what is tried gets taken out again. *Dorfromantik* made the act of placing a tile enjoyable first, added goals second, and dropped ideas that punished people who only wanted to build something pretty. Fans and creators cannot find beginners' problems; only beginners can. [4] [12] [13]

## Tropes: what to use, twist or avoid

| Trope | Advice for Wachstum |
|---|---|
| Inherited run-down farm, long opening | **Avoid.** The game already does: you simply take over a garden. Keep it |
| Neighbours as request machines | **Avoid.** Reviewers of *Garden Life* named repetitive requests, much clicking and a lifeless community as reasons it fades after a few hours [14] |
| Collections (birds, seeds, recipes) | **Twist.** Good as a diary of what you noticed, poor as a counter reading 0/25 |
| Pay-off through money and upgrades | **Avoid**, but replace it. Without money something else must end the value chain (P6) |
| Seasons and festivals as ritual | **Use.** The strongest asset of the genre, and stronger here because places are real |
| "Relaxing" as an excuse for nothing to do | **Avoid.** Freedom without purpose feels aimless |

## Checklist for every new feature

1. Which of the four feelings does it serve?
2. Does it make the daily loop better, or does it stand beside it?
3. Is there a choice in it that two sensible people would make differently?
4. Will the player notice what it did, and why?
5. What does it lead to that the player already cares about?
6. Can it be ignored without guilt?
7. Can it be learned by doing, in eight words?
8. What does it replace?
9. Has someone who does not know the game understood it?

"No" to 2, 4 or 9 means: not yet.

## Courses and books worth the time

- **MIT CMS.301, Introduction to Game Design Methods** (free): from idea to playable prototype to playtest, again and again. The closest fit to what this project lacks. [15]
- **Jesse Schell, *The Art of Game Design***: more than a hundred "lenses", sets of questions to hold up to your game. [16]
- **Daniel Cook, *Lostgarden***: loops, arcs and value chains, by one of the authors of the coziness report. [3] [6]

---

# Stage 2: Review

## How I looked

- **Played** the first session on a phone (Pixel 7 size), and briefly on a desktop, starting with "Gärtnern" and "Garten übernehmen" in Süddeutschland.
- **Measured** with the game's own calculation: how much care and seed choice change the harvest, and what an untouched year produces.
- **Read** the code and documents behind what I saw, including `gameplay-improvements.md`. Most of its ideas (A3, A4, A5, A7, A8, A10) have since been built, so this review does not repeat them.

**Limits.** I am not a newcomer and cannot feel boredom or delight. I did not play the stories to their end, nor the other gardens by hand, so festivals and chapters are judged only from code and text. Each finding says whether it was **measured**, **seen** or is a **judgement**.

## Verdict

Wachstum is a wonderful *place* and an impressive *simulation*, but not yet a strong *game loop*. It has the hard parts that others lack: real places, honest botany, a gentle tone. What is missing sits between them: a small number of choices the player makes, sees the effect of, and cares about. More content cannot supply that; it hides the gap for a few hours per region.

| Principle | Today | Why |
|---|---|---|
| P1 Feeling | strong | Calm, beautiful, coherent |
| P2 Cozy | good | No loss, good undo; weakened by messages and sad faces |
| P3 Loop | **weak** | Care is automatic; variety comes from content |
| P4 Decisions | **weak** | The best answer is always first |
| P5 Visible simulation | mixed | "Warum?" helps; much stays hidden |
| P6 Value chain | mixed | The chain exists but is hard to see at the start |
| P7 Teaching | mixed | Good steps, too many layers |
| P8 Motivation | mixed | High autonomy, but rewards for nothing |
| P9 Clarity | mixed | Careful rules, crowded screen |
| P10 Cutting, testing | **weak** | Rapid growth, no strangers yet |

## Keep these

- **The first picture.** Warm light, a small garden, a dog, a figure who really does the work. It makes the promise before any text does.
- **You cannot lose**, and the game says so at once. No money, no deadlines. This review questioned it and supports it (E35).
- **Resting is part of the introduction.** Teaching "Vesper machen" next to sowing says more about the tone than any description.
- **Each garden has its own reason to exist:** heirloom seeds, dry-stone walls, food for a snowbound winter, a table for the block. This is the game's best idea, and rare in the genre.
- **Chapters leave something behind in the garden.** Progress you can see beats progress you can count.

## Findings, most serious first

### F1. Caring for plants is not a decision *(measured)*

I ran the same gardens from 21 May to the end of the year with different amounts of care. No extra sowing, no automatic watering, mean of five rolled start gardens per region, kilograms available for harvest:

| Garden | Nothing | "Alles pflegen" once a month | Weekly | Daily |
|---|---|---|---|---|
| Süddeutschland | 12.8 | 15.5 | 18.1 | 18.7 |
| Ligurien | 15.3 | 22.8 | 23.2 | 24.3 |
| New York | 19.5 | 26.3 | 28.3 | 28.4 |
| Tōhoku* | 17.8 | 20.5 | 18.0 | 17.8 |

Doing nothing gives 63 to 69 % of daily care in the first three gardens. Pressing one button eight times in the whole period gives 83 to 94 %. That is ideal for "you cannot fail", but it also means that dozens of care actions add up to one tap with no choice in it. The button removes the ritual as well: the figure visits at most six stops, and the player looks on.

*\*In Tōhoku the button also thins the persimmons: fewer, larger fruits and less total weight. That is a real gardener's trade-off, and the game makes it without telling you.*

### F2. Sowing is the real decision, and the game makes it for you *(measured)*

Here I emptied the start garden, filled the free fields by a fixed rule every three weeks from 21 March, with automatic watering on, and cared for it weekly. Three rolled gardens each:

| Rule | Süddeutschland, kg | Ligurien, kg |
|---|---|---|
| Always the first packet offered | 17–26 | 15–24 |
| Any suitable packet at random | 10–13 | 12–18 |
| Always the last packet | 3–6 | 10–25 (all Jerusalem artichoke) |

In Süddeutschland the choice of seed matters far more than care does: roughly a factor of five between first and last packet. (In Ligurien the effect is smaller and blurred by one very heavy crop.) But packets are ranked by expected yield, six are shown, stars mark the winner, and "Empfehlung pflanzen" fills the bed. This is precisely Meier's "always take the first one" (P4). Kilograms are also a poor measure of a good garden: always taking the first packet gave two or three kinds of crop, picking at random gave fifteen to twenty-one.

There is a second cost. On 21 May the first packets offered on the phone were **thyme, leek, sage, chives, peppermint and dill**. A newcomer hopes for tomatoes, beans and courgettes. The packets show a strip of colour, not the plant.

### F3. Rewards arrive for doing nothing *(measured)*

I let a year run in Süddeutschland without touching anything. The game awarded **eight goals**, among them "Erntereif", "Rot und reif", "Samenbank", "Regenwasser", "Eigenes Obst" and "Zehn Kilo", and added **twelve** entries to the seed collection. The goals check what *grew*, not what the player *did*. Eight goals are enough for the first gardener level (four) and nearly for the second (nine). Praise that is not earned teaches people to ignore praise (P8), and the goals that are earned lose their value with it.

### F4. The clock runs away right after the tutorial *(measured, a bug)*

When the introduction ends, the game switches to "Schnell": one day per second, twenty times the normal speed. While I opened the five tabs, twelve days went by. The cause is `setSpeed(1)` in `prototype/src/js/85j-tutorial.js:90`; the normal speed is `0.05`. It came in with stage H, which fixed playtest 11, no. 144: there the clock stayed paused. This hits every new player at the most fragile moment, and the messages described in F5 pile up because of it.

### F5. Too many aims and voices in the first minutes *(seen)*

Within minutes of the tutorial I met: the garden's aim, the chapter, today's tasks, a wish, seasonal goals, the general goals (3/68), the gardener level, the seed collection, the bird book (0/25) and the recipes (0/26). After the first sowing, up to five layers were open at once: tutorial box, plant label, seed tool, bed sheet and message. Each one is well made. Together they say "work through this list", which is the opposite of cozy (P2), and they bury the best sentence in the game: *preserve old varieties and pass them on*.

### F6. The value chain is there, but you cannot see it *(seen, judgement)*

Harvest can be cooked, preserved, shared and, in Süddeutschland, saved as seed. That is a better chain than most games of this kind have. But at the moment of harvest a tomato becomes weight in a basket, found under Books. Meanwhile "Samen hast du immer genug" stands beside a seed *collection*, so a newcomer cannot tell what the collection is for, in the very garden where seeds are the whole point.

### F7. The opening talks before it lets you garden *(seen)*

- Two windows of choices come first: mode, then figure, garden, aim and "Alles gleich freischalten". The heirloom aim is explained before you have touched the soil.
- The planted garden starts on a **rainy day**. Lesson two is therefore to wait.
- The box says fresh seed needs water now, while the card beside it says the bed is fine, with three stars.
- "Schnecken sammeln" is offered on an almost empty bed. "Weniger" is a wide button whose purpose I could not guess.
- In the close-up view the tutorial box covers the figure's head, exactly when you are asked to watch it work.

### F8. Much of the simulation stays unseen *(judgement, supported by F1 to F3)*

Light, water, nitrogen, neighbours, rotation, pollination, seed generations: the model is admirable and documented with sources. The "Warum?" card is the right answer, but you have to ask. Few consequences come back on their own in a form such as "the beans did well because peas stood here last year". To a newcomer an accurate model without such sentences looks the same as a random one (P5).

### F9. Winter is empty if you do not look for it *(measured, one garden)*

In the untouched year (run on the desktop), nothing but the new-year goal was reported between 21 November and 4 April. At normal speed that is about **45 minutes**. Winter is the season of refuge, the coziest one there is, and Tōhoku shows how much can be made of it.

### F10. The planner and the game share one room *(seen, judgement)*

Day one offers crop rotation, a shopping list and an export. There are four modes (Gärtnern, Mithilfe, Zuschauen, Planen) to understand. The helpful options "Ruhige Bewegung", "Größere Schrift", "Kurz anhalten" and "Tag für Tag" do exist, but at the bottom of "Darstellung", beneath an editor for colour values. The smallest text on the phone is 12 px.

### F11. Breadth is outrunning depth *(measured, judgement)*

Seven gardens are live and seven more are planned; there are 74 crops, 112 birds and around 260 source files. In about five days the version went from `v0.45` to `v0.102`. The playtests were almost all by David or Claude, though the roadmap itself asks for two or three people who do not know the game. The project's own seventh playtest reached the key insight: *much is there, but it is not found or not understood.* Each new region adds more of exactly that.

---

# Stage 3: Improvements

The full list, sorted by impact and then by effort. **Effort** is a rough guess at size: S touches one or two places, M several modules, L is a stage of its own.

| | Improvement | Fixes | Impact | Effort | Touches |
|---|---|---|---|---|---|
| **D1** | Normal speed after the tutorial | F4 | high | S | – |
| **D2** | Watch five newcomers | F11 | high | S | – |
| **D3** | Pause new regions | F11 | high | none | ⚑ E34, E41, E42 |
| **D4** | Goals only for what the player did | F3 | high | S–M | ⚑ levels (S3) |
| **D5** | Three packets, three reasons | F2 | high | M | – |
| **D6** | One aim at a time | F5 | high | M | ⚑ goals, chapters |
| **D7** | A choice at the harvest | F6 | high | M | – |
| **D8** | Fewer, better care moments | F1 | high | L | ⚑ E30 |
| **D9** | Remove contradictions in the first hour | F7 | medium | S | – |
| **D10** | Plant first, talk later | F7, F5 | medium | S–M | – |
| **D11** | Comfort options where people find them | F10 | medium | S | – |
| **D12** | Planner tools behind one door | F10 | medium | S | – |
| **D13** | "Because you…" | F8 | medium | M | – |
| **D14** | Give winter a shape | F9 | medium | M | – |
| **D15** | From four modes to two | F10 | medium | M | ⚑ mode model |
| **D16** | Make touching pleasant | F1 | medium | M | – |
| **D17** | Two or three neighbours you know | F6 | medium | L | – |
| **D18** | Clear out a third | F11, F5 | medium | M | ⚑ scope |

## Do first

**D1. Normal speed after the tutorial.** Set `0.05` instead of `1`, and add a test that the tempo reads "Spielen" at the end. *Worked if:* the date moves by at most one day while a newcomer looks around for the first 20 seconds.

**D2. Watch five newcomers.** Costs an afternoon and is worth more than this whole review; the script is below. Do it after D1 and D9, so that people do not stumble over known faults. *Worked if:* you are surprised at least twice.

**D3. Pause new regions ⚑.** No eighth garden until three of five newcomers finish the first hour and want to go on. Research can wait in its dossiers without loss. Süddeutschland becomes the model garden: every idea below is built there first and spreads only once it has proved itself.

**D4. Goals only for what the player did ⚑.** "Erntereif" counts when *you* pick, "Regenwasser" when *you* water from the butt or built it. Things that happen by themselves ("the first tomato is red") are lovely moments and belong in the diary, without a tick. The yearly level rise for people who only watch can stay. *Worked if:* the untouched year yields no goals except "Zweites Jahr".

**D9. Remove contradictions in the first hour.** Freshly sown fields say "needs water" on the card too. No slug button without anything to eat. Rename or remove "Weniger". Do not cover the figure when the text says "watch".

## The heart of it

**D5. Three packets, three reasons.** Replace the ranking with three suggestions that each stand for a different wish, plus "Alle Tüten":

> **Reliable:** Bush bean. *Grows here almost by itself.*
> **For your aim:** Old lettuce variety. *A garden in the village is waiting for seed.*
> **For the kitchen:** Basil. *The tomatoes are nearly ready.*

Show the plant, not a colour strip. No stars in this view; they stay in the full list. For the first sowing choose three well-known vegetables that suit the date. The reasons can draw on what exists already: neighbours, recipes, wishes and the garden's aim. *Worked if:* newcomers do not all pick the first one, and can say why they chose.

**D6. One aim at a time ⚑.** Combine about ten systems into three, each answering one question:

| Question | Shown as | Takes in |
|---|---|---|
| What is this garden for? | One line with one next step | garden aim, chapters |
| What do I want? | Up to three wishes of my own | wishes, yearly intention, seasonal goals |
| What have I discovered? | The garden book, without "0/25" | birds, recipes, seeds, the 68 goals |

The gardener level keeps working in the background and speaks up only when it brings something new. *Worked if:* after ten minutes a newcomer can say in one sentence what the garden is about.

**D7. A choice at the harvest.** When you pick, offer what this harvest could become, in place, at most three options: *cook · preserve · let one go to seed · give away*. This turns a number into a decision with no wrong answer, and leads to the garden's aim without any explanation. In Süddeutschland, "let one go to seed" *is* the aim. Saying nothing means it goes into the basket, as today. *Worked if:* people discover the heirloom seeds without the introductory text.

**D8. Fewer, better care moments ⚑.** Two halves that belong together:
- **Routine becomes a round.** "Alles pflegen" stays, but as a walk you can follow or skip, not as a checklist to clear. Fewer cards, no sad faces for things that only cost a little.
- **Four to six moments a year become real forks,** taken out of the button and shown with both outcomes: thin the fruit (fewer and larger, or many and small), pinch out the tomatoes (earlier, or more leaf and shade), pick lettuce now or let it flower for the bees, cover before frost or harvest early.

Test on paper first: write out six forks and ask whether two gardeners would disagree. Strike those where they would not. This changes who does what in E30, not the model itself, so the Süddeutschland reference values should stay intact. *Worked if:* two players' gardens look different in September.

## After that

**D10. Plant first, talk later.** Start with one question (Gärtnern or Zuschauen), then straight into the garden on a dry day, and sow. The figure, the aim and "Alles gleich freischalten" come after the first seed is in the ground. During the first hour at most one message layer is open, with one short sentence.

**D11. Comfort options where people find them.** A menu entry of its own, "Bequem spielen", with text size, calm movement, colour patterns, stops and "Tag für Tag". Raise the smallest text to 14 px. Move the colour editor to the very end.

**D12. Planner tools behind one door.** Rotation, shopping list and export move into "Planen". They remain free for anyone who wants them and vanish from the first day.

**D13. "Because you…".** Once per harvest, unasked, one sentence linking a result to something the player did: *"So many beans: peas stood here last year."* Only true sentences, only when the effect is clear, and noted in the diary. This builds on the existing "Warum?" card (A3).

**D14. Give winter a shape.** Offer two honest ways: "Bis zum Frühling" with a short, beautiful passage of time, or a winter evening at the table: leaf through the year, sort the seeds, choose three wishes for next year. The evening would be the natural home for D6's wishes.

**D15. From four modes to two ⚑.** *Gärtnern* and *Zuschauen* remain. "Mithilfe" becomes a setting within Gärtnern ("How much should the figure do itself?"), and "Planen" a view you open. Ask D2's newcomers first: if nobody stumbles over the modes, leave them alone.

**D16. Make touching pleasant.** Sowing by swiping already works. Extend the gesture to watering and picking, with sound and a small give in the plant. This is idea A1 of the earlier report, and as far as I could find it is the largest one still open. *Animal Crossing*'s tree-shaking stays enjoyable after thousands of times; a button does not.

**D17. Two or three neighbours you know.** Rather than many recipients, a few people per garden with a name, a habit and a memory: they mention last year's beans, stand at the fence, bring something unasked. No request lists. Check first how much the four-chapter stories already do; I have not played them through.

**D18. Clear out a third ⚑.** Go through crops, decorations, goals and buttons with the checklist from stage 1. Hiding is enough: things nobody needs in the first year move to "Alle…". Among crops, keep those that differ in how they *play*, not only in name. *Worked if:* nobody notices.

## What I would not do

- **Add money, failure or deadlines.** The missing tension should come from choice, not threat. E35 is right.
- **Make care harder.** The numbers in F1 tempt you to punish neglect. That would damage the best promise the game makes.
- **Remove simulation.** It is what makes the game special. Show more of it instead of computing less.
- **Loosen historical accuracy (E33).** It costs work, but the sense of a real place is hard to copy.
- **Add streaks, daily rewards or reminders.** They work, and they poison this kind of game.

## Suggested order

1. **First:** D1, D9, D4, D11, D12. Then D2.
2. **What the newcomers show** decides between D5, D6 and D10. My bet is D5.
3. **Süddeutschland only:** D7, then D8 on paper, then built. D13 and D14 alongside.
4. **Test again with five new people.** Only then spread to the other gardens and lift the pause from D3.

## Script for the newcomer test (D2)

**Who:** five people who do not know the game. At least three play cozy games and do not garden. No family fans if it can be avoided.
**How:** their own phone, 30 minutes, one at a time. Say: *"We are testing the game, not you. Please think out loud."* Then be silent. Do not help until someone has been stuck for two minutes, and write that spot down.

| Watch for | Good sign |
|---|---|
| Time until the first seed is in the ground | under 2 minutes |
| Packet chosen, and the reason given | not simply the first one |
| Texts skipped unread | note which |
| First smile, first sigh | note where |
| Puts the phone down, or keeps playing after 30 minutes | keeps playing |

**Ask afterwards:** What was this game about? What did you decide? What happened because of you? What would you do tomorrow? What would you leave out?

If the answer to "What did you decide?" is a shrug, D5, D7 and D8 come before everything else.

---

## Merged canon & decisions (`E45`, 27 December 2026)

Reconciles this review with an independent second audit of `v0.102` (`b5ad927`), locking in David's 15 strategic decisions:

| # | Decision | Rule |
|---|---|---|
| **1b** | Two equal front doors | Welcome screen offers **"Gemütlich gärtnern"** and **"Echten Garten planen"** (`Planen`, real weather, CSV/ICS/print unlocked immediately, never gated behind Level 2). |
| **2 b+c** | One-sentence promise | **Global, historical gardens + calm, non-punishing play** (with honest botany as the backbone). |
| **3** | `Zuschauen` earned | Remove `Zuschauen` from the Welcome screen; unlock it once the player has acted a bit (active play). |
| **4b** | Gentle ecological forks | Keep `E35` (no money, no death, no timers), *plus* real visible forks (`wid`/`is` style: big vs. many fruits, shade vs. early harvest, seed vs. dinner). |
| **5** | Visual round / gesture | `"Alles pflegen"` stays a **visual round / tactile swipe gesture** (`D16`/`A1`), pulling 4–6 yearly forks out (`D8`). |
| **6b** | Sowing redesign | **Three packets, three reasons** + qualitative trait chips (easy · space-hungry · N-fixer · heirloom · recipe match) + `"Alle Tüten"`. |
| **7** | Unobtrusive harvest choice | Compact inline choice with a **recommended default** that auto-applies after a couple seconds (cook · preserve · seed · gift). |
| **8** | Winter | Both: quick **"Bis zum Frühling"** skip *and* a distinct, cozy winter-table season. |
| **9** | Widou (`E44`) | **Keep hidden** (`wip: true`) for now while fixing cross-region bugs quietly underneath. |
| **10 a+b** | Unfreeze Regions 8–14 only when | **Both:** 2 real newcomers pass the test (**#14**) *and* all live regions reach full parity (working finales, quiet neighbors, proofreading, zero overlap). |
| **11** | Year-1 layering, never delete | Hide obscure crops, goals and redundant build items behind `"Alle…"` in Year 1 instead of cutting researched content. |
| **12** | `E7` mood icons | Keep untranslated foreign speech bubbles pure; add a **small mood/need icon** beside plant-mood bubbles. |
| **13** | Quiet neighbors everywhere | Give `sued`, `lig`, `jp`, `is` **1–2 named neighbors** (fewer than NYC's 5, visiting less often) with gentle memory and **no** fetch-quest lists. |
| **14** | Realistic playtest | **2 newcomers** (not 5) on their own phones before lifting the region freeze. |
| **15** | One canon | Single merged plan continuing from this branch. |

### Additional verified live findings folded in from the second audit

- **B1/B2 (`88d-geschichte.js`):** `rundeGeht()` hard-required `!!STR` (NYC-only), so *"Zum Abend"* / *"Mitfeiern"* silently failed in 6 of 7 regions; lines 9 & 53 leaked NYC table copy; `28y-feste.js` capped chapter count at 4 (orphaning `wid` Ch. 5). *(Fixed in Wave A.)*
- **B4 (`85j-tutorial.js:141`, `95-tour.js:23`):** Hardcoded `st.day = 80` / *"Ende März"* breaks for `jahrAb !== 1` regions (`wid`: Sept 18). *(Fixed in Wave A.)*
- **B5 (`15-region-wid.js:361`):** `wid.moodLine` missed `sick`, `aphid`, `hurt`, `pee` (silently falling back to German, violating `E7`). *(Fixed in Wave A + checked by `check-regions.js`.)*
- **B6 (`95-tour.js:19,53-57`):** Welcome Skip button was labeled `"Alles gleich freischalten"` and silently turned off progression. *(Fixed in Wave A.)*
- **B7 (`40-simulation.js:476`, `80-panel.js:130`):** `c.ys` / `yieldWhy()` omitted `vy`, `jaucheF`, `geizF`, grafted override, `rk`, and `bo`. *(Fixed in Wave A; yield math unchanged.)*
- **B8 (`12a-zeit.js:4,102`):** Header comment contradicted `gabEs()` default (`true` when missing, caught by `check-regions.js`). *(Fixed in Wave A.)*
- **Note on `gstufe()` (`12d-stufen.js:36`):** Jumping Year 1 → Level 2 in Year 2 is *intentional* per roadmap S3 (`Planen` by Year 2 at latest, verified by `tests/stufen.spec.js:23`). With **1b**, real gardeners no longer wait until Year 2.

### Wave B implementation (`E45`, 27 Dec 2026)

- **D4 (`88-sammeln.js`):** Passive observations (`igel`, `meisen`, first bloom/rain/frost/harvest) log as `JOUR` diary entries; goals and discovered seeds require real player actions/picks. Verified: an untouched full year in `sued` yields `0` goals and `0` seeds before year-end (`["jahr2"]` after `newYear`).
- **D5 (`83-cozy.js`, `shell.html`):** First-sowing & default view shows **3 packets, 3 distinct reasons** (*Zuverlässig*, *Für dein Ziel* / *Bodenpfleger*, *Für die Küche*) with inline SVG plant illustrations (`pkBild`), qualitative trait chips (no stars), prioritizing iconic veggies on first sowing; full list & stars stay behind `"Alle N Tüten"`.
- **D7 (`85-spass.js`, `shell.html`):** First harvest of each crop per season shows a non-blocking 5-second floating strip (`#ernteWahl`) with smart highlight (`Samen` heirloom / `Kochen` cookable / `Korb`) defaulting safely to `Korb`.
- **D8/D16 (`85-spass.js`, `81-baum-panel.js`, `83-cozy.js`, `85z7-sorten.js`, `93-wiese.js`):** `"Alles pflegen"` visibly walks stop-by-stop (≤6 stops, interruptible via `"Stopp"`) and excludes `FORK_RE` (`/^(T:thin|duenn|cut|fleece|sam)/`). All 6 ecological forks (`thin`, `cut`, `bolt`, `fleece`, `mow`, `sam`) are wired with gentle two-choice Cozy dialogs keeping existing defaults intact (`tests/vergleich-sued.json` untouched).
- **D9 (`83-cozy.js`):** Hide `'Schnecken sammeln'` on empty beds; fresh-sown beds say `'Frisch gesät: gleich gießen.'`; rename `'Weniger'` / `'Mehr'` → `'Weniger zeigen'` / `'Mehr Handgriffe'`.
- **D14 (`83-cozy.js`, `85-spass.js`):** `"Winterabend am Tisch"` (`ACT.winterAbend`) offered alongside quick `"Bis zum Frühling"` skip, with warm dusk lighting, wishes, preserves, seed box/collection, and summer comparison.
- **D18 (`88-sammeln.js`):** `collAll()` layers Year 1 to discovered seeds + active chapter goals behind `"Alle N Sorten und M Ziele"` (full categorized list remains in Gartenbuch).
- **D17 (`tools/region-schema.js`, `85z4-nachbarn.js`, `15-region-{sued,lig,jp,is,xoc,nyc,wid}.js`):** Added optional `nbPause` (27d quiet cadence on `sued`, `lig`, `jp`, `is`; explicit 9d preserved on `nyc`, `xoc`, `wid`), 2 localized quiet neighbors + `erinnern` lines in `sued` (Helga, Jonas), `lig` (Nonna Lina, Marco), `jp` (Sato-san, Yui), and `is` (Sigríður, Jón), plus Nahuatl `erinnern` in `xoc`.

### Wave C implementation (`E45`, 27 Dec 2026)

- **D6 (`83-cozy.js`):** Removed duplicate `stufZeile()` from Cozy's `heute` tab (stays in Gartenbuch/Ziele and Weltkarte) and cleaned up the `0/25 Vögel` subtitle when nothing has been discovered yet.
- **D10 (`95-tour.js`):** Moved the regional `REG.ziel` line after the figure and start-choice buttons on the Cozy start screen so players pick how to start before reading goals.
- **D11 (`85l-darstellung.js`, `85k-mehr.js`):** Added a dedicated **"Bequem spielen"** entry (`ACT.bequem`: font size, reduced motion, colour-blind patterns, pauses) in `Einstellungen` (searchable via `92b-suche.js`) and inside `Darstellung`, moving the colour-value editor into a collapsed `<details class="tischD">` at the end.
- **D12 (`83-cozy.js`):** Tucked `Fruchtfolge`, `Einkaufsliste`, and `Exportieren` inside a collapsed `<details class="tischD">` (*Planer-Werkzeuge*) in Cozy's `buecher` tab.
- **D13 (`85-spass.js`):** Added `ernteGrund(b, got)` — once per crop per year on harvest in Cozy, shows a short causal `"Because you…"` note (previous-year legume, `jauche`, `geiz`, glass/foil, variety fit, drought, or rotation) as a toast and `JOUR` diary entry.
- **D16 swipe harvest (`85-spass.js`, `83-cozy.js`):** Extended `toolArm` / `toolGeht` / `toolUse` / `toolSatz` / `toolViele` / `toolAlle` with `'harvest'` and added `ACT.ernteWisch` (**"Ernten (Wischen)"**) on Cozy's `heute` tab when ≥2 beds are ripe.
- **Polish pass (`shell.html`, `95-tour.js`, `85-spass.js`):** Raised default `--s-klein` / `--s-neben` floor to `14px` (with `grossText` at `15px`/`16px`); put `Garten übernehmen` / `Selbst anlegen` ahead of the optional `.tourF` figure picker on Screen 2 (keeping `tests/anfang.spec.js:290` green); added `bedPop(b)` tactile bounce on harvested bed labels (respecting `REDUCE`).

---

## Sources

Read in full or in large part, unless noted.

1. Hunicke, LeBlanc, Zubek: [MDA: A Formal Approach to Game Design and Game Research](https://users.cs.northwestern.edu/~hunicke/MDA.pdf), 2004
2. Project Horseshoe: [Coziness in Games: An Exploration of Safety, Softness, and Satisfied Needs](https://www.projecthorseshoe.com/reports/featured/ph17r3.htm), 2017
3. Daniel Cook: [Loops and Arcs](https://lostgarden.com/2012/04/30/loops-and-arcs/), 2012
4. [Sid Meier on how to see games as sets of interesting decisions](https://www.gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions), GDC 2012
5. Tynan Sylvester: [The Simulation Dream](https://www.gamedeveloper.com/design/the-simulation-dream)
6. Daniel Cook: [Value Chains](https://lostgarden.com/2021/12/12/value-chains/), 2021
7. [10 tutorial tips from *Plants vs. Zombies* creator George Fan](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan), GDC 2012
8. Ryan, Rigby, Przybylski: [The Motivational Pull of Video Games](https://doi.org/10.1007/s11031-006-9051-8), 2006 (abstract only)
9. Ballou et al.: [The Basic Needs in Games Scale (BANGS)](https://doi.org/10.1016/j.ijhcs.2024.103289), 2024. Its questionnaire could extend the test in D2
10. Nielsen Norman Group: [10 Usability Heuristics Applied to Video Games](https://www.nngroup.com/articles/usability-heuristics-applied-video-games/)
11. Game Accessibility Guidelines: [basic](https://gameaccessibilityguidelines.com/basic/), [intermediate](https://gameaccessibilityguidelines.com/intermediate/)
12. [Sparking joy through tile placement in *Dorfromantik*](https://www.gamedeveloper.com/disciplines/sparking-joy-through-tile-placement-in-idyllic-village-builder-i-dorfromantik-i-), interview
13. [Five tips for better playtesting](https://www.gamedeveloper.com/design/best-practices-five-tips-for-better-playtesting)
14. [*Garden Life: A Cozy Simulator*, review](https://www.gamegrin.com/reviews/garden-life-a-cozy-simulator-review), GameGrin
15. MIT OpenCourseWare: [CMS.301 Introduction to Game Design Methods](https://ocw.mit.edu/courses/cms-301-introduction-to-game-design-methods-spring-2016/) (course overview)
16. Jesse Schell: [The Art of Game Design](https://www.oreilly.com/library/view/the-art-of/9781466598645/) (publisher's overview, not the book)
