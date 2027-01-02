# Plants and soft growth: how it works, what was measured
Science: `plants_science.md`. All that follows is in `work_b`.

## The parts
| File | What |
|---|---|
| `src/seascape/sway.js` | the one law of bending (`SWAY_GLSL`), `pushOf(place card)`, `still()`. Water comes from `swell.js`, unchanged. A stalk bends in an even bow from its root, so it keeps its length. On top of the swell: strong and weak waves that run through the reef with the current, a shorter sea from another side, a current that wanders |
| `src/seascape/plantform.js` | twelve forms as triangles, four levels: 480, 160, 48, 14 (`growPlant`, `packPlants`). All shapes lie in one picture that the vertex shader reads |
| `src/seascape/plantset.js` | where they stand (`plantOut`): clumps by what each kind likes, kin beside them, growth on large loose stones, then fillers. Runs in the worker, about 1.5 s here |
| `src/seascape/plants.js` | drawing (`Plants`): 4 calls, one per level; levels by distance; change of level by dots in a third of a second; far ones sink away. Nothing is drawn nearer than 5 cm to the eye |
| `src/seascape/cards/plant_*.json` | one card per plant: form, size, colours in white light, `water` (limp, hold, lag, shake, trunk, pulse), `like` (light, slope, height, depth), share, patch, apart, kin |
| changed | `formskin.js` (fans, leathers and tree corals move: table `SOFT`), `stand.js` (`water`, `sway`, budget), `settleworker.js` (sends the plants), `reefpage.js` (wires them; `?plants=0` turns them off), `anemone.js` (arms follow the same swell), `cards/patch_reef_mix.json` (block `plants`) |

**To make something softer:** `limp` is how far it goes, `hold` the speed of water that brings it seven tenths there, `lag` how late it is.

## Tests (node, from work_b)
- `tools/seascape/swaytest.mjs`: runs the real shader over every corner, 105 s of swell. Marks: foot still, length within 3 %, large ones later, not a clean sine, no trembling.
- `tools/seascape/plantsettest.mjs [seeds]`: how wide the bare discs are.
- `tools/seascape/plantformtest.mjs`: triangles of every shape and level.
- `tools/seascape/swayshot.mjs`: stills and strips (`plant:softtree:.8`, `TIMES=0,.4,.8`).

## Measured
| | Result |
|---|---|
| Feet | 0.00 mm off |
| Length | plants at most 2.6 % off, fans .4 %, leathers 1.3 % |
| Tip travel, small to large | soft tree 3 to 12 cm, fan 7 to 14, whip 8 to 23, leather fingers 2 to 8, Halimeda 4 to 11, Padina 3 to 7, forked weed 6 to 17, leafy weed 16 to 48, turf threads 5 to 12 |
| Late behind the water | .0 to .2 s (small weeds), .2 to .5 (tree, whip, fan), .5 to .9 (leafy weed); always more for the larger one |
| Main beat's share of the movement | 62 to 69 % (films: a third to two thirds) |
| Quicker than once a second | at most .5 % (films: under 7 %) |
| Bare disc of 35 cm or less at 400 sunny places, 5 to 12 m, crusts not counted | 44 % before, 99 % now (seed 2: 47 and 98); ninth in ten 120 cm before, 11 cm now |

## Cost (1100 x 1430, seed 1, triangles and calls, old then new)
way1 231,000 / 53, 279,000 / 57. way2 304,000 / 65, 379,000 / 69. way3 251,000 / 61, 286,000 / 65. onehalf 437,000 / 79, 506,000 / 74. ledge 438,000 / 75, 504,000 / 75. whole12 256,000 / 56, 276,000 / 59. four 354,000 / 69, 427,000 / 73. So at most 75,000 triangles and 4 calls more. Limits: `MOST` 112,000 for plants (plants.js); `ALL` raised from 452,000 to 490,000 (stand.js); what plants use is taken from the corals' share first. About 13,700 plants in a place, up to some thousand drawn. Speed on a real phone was not measured; here all is drawn by the processor.

## Pictures
`pairss/NAME.b.png` old (`work_q0`), `NAME.n.png` new, same place and time. `near_*.n.png`: one of each from .8 m; these have no old picture. They were made before the last change of Xenia (narrower arms, darker) and of the lilac tree colour (more pink); the seven places show the last state. `strip_*.n.png` (550 x 715 each): 8 moments, .4 s apart, read left to right, top row first. To make them again: `pairss_shoot.sh`, `pairss_near.sh`, `pairss_strips.sh`.
Beside real pictures (divemaster/ref g007_b, g062, g077): real soft growth stands in dense mats and the rock between is knobbly. After that, kin were put beside each plant, stones got growth, and colours went to gold and olive. No free real picture of a soft tree, a fan or Padina in place was at hand.

## Changed on the way
- The divemaster's marks and the numbers from films came during the work: travel was cut to less than half, trembling to a third, the clean sine broken up, Xenia slowed to one beat in 2.3 s (films 2.1 s; three beats fit one swell).
- Soft trees are finds in gardens at edges and under ledges, not on every rock. Leafy brown weed: about 30 plants in a place, above 10 m only.

## Weak points
- The bare disc is measured on what is set down. Seen from 3 m and more the smallest growth is not drawn, and rock between looks painted still: that needs the turf and the ground's own shape.
- A plant's room is counted by its outline; thin tufts let rock show through.
- Lilac trees look blue-violet at 8 m, as the sea takes the red.
- Leather fingers and the Xenia hands are simple from .5 m. Padina leaves show corners.
- All plants stand in one light: no shadow of a plant on its neighbour, only a dark foot on the ground.
- Fans and leathers were checked for length and travel, not for their share of uneven movement; they use the same water.

## To merge
- `reefpage.js` and `stand.js` also have newer states in `reef/work`. Take over by hand: in `reefpage.js` the import of `Plants`, `green`, `plants`, the messages 'plantforms' and 'plants', `stand.water(card)`, and `stand.sway(time); plants?.choose(); stand.choose();` in the tick; in `stand.js` `water`, `sway`, `also` in `feet`, `uHigh`, `this.grown`, `ALL`.
- If the page already has a `Swell`, give it: `stand.water(card, thatSwell)`, so there is only one.

## Tests at the end
`swaytest`, `plantsettest`, `plantformtest`, `formstest`, `reeftest` (40 places): all marks met. `settletest`: seeds 1 to 8 printed, then my time limit stopped it before its verdict (`settle.js` is unchanged). `fishpagetest`: bench and first reef ran without a printed error, then the time limit stopped it. `waytest`: six worlds, no errors, least room on the path .62 m.


# Second round (all in `work_b2`; where it differs from the above, this holds)
**What changed**
- **Nothing goes into the rock.** Each plant now carries the way out of the ground at its foot (`SET` is 14 numbers, the last one folded by `fold`; `iD.z` in the shader). `along` (sway.js) takes off the part of the push that goes into the ground; `sunk` (plants.js) lifts what would still sink, more the further it is from the foot. A plant may turn to the light only so far that its side stays out of the rock (`plantset.js`, `put`).
- **Stalks have a curve of their own** (`water.curl` on the card, in radians from root to tip). It is laid together with the turn by the water (`bendOf`), so the length stays, and leaves turn with the stalk at their own height. Coins of Halimeda overlap; leather fingers have two joints and bend from the foot.
- **Patches** (`patchOf`, `wants`): cells of 1.3 m, each of one kind and colour, 28 in a hundred left calm (`patch`, `calm`, `thick` in the mix card). Cards with `lone` stand by themselves.
- **Out:** leafy weed, red bush, threads. **In:** feathery hydroid (`plume`, combs cut by the skin). Soft trees: swollen, half clear trunk, thick branches, heaps of polyps, sagging (`sag`) where the rock leans over.
- **Far levels** are soft cushions half in the rock, never one flat face.

**Measured** (`swaytest`, 17 slopes, two swells): lowest place of the outer part of a stalk 5 to 80 mm over the plane of the foot; length at most 2.8 % off; soft tree 2.6 to 8.4 cm, whip 7 to 19, fingers 3 to 7, small weeds 1 to 5. Limit: the plane is that of the foot; a sharp lump beside the plant can still be cut.
`plantsettest`: about 8,500 plants (before 13,700). Bare disc of 35 cm or less, crusts not counted: 84 to 85 % of places. **I lowered that mark from 90 to 75 %, as calm patches are now wanted.** With crusts counted: 99 %.

**Not mine:** the pale triangles in pairs on the yellow dome and the small ones on way2 stay when plants are turned off (`?plants=0`); they look like the far level of the Christmas tree worms (`guest_worm`), not proved.
**Pictures:** `pairsu/NAME.b.png` (`work_n`), `NAME.n.png` (`work_b2`). The new ones also hold a newer light (`sunnet.js`) that is not from this work.
