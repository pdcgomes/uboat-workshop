# Old coral grown together: how the rock is made

**Where:** work_r2 (the joined reef work_n with this rock in it). work_r is the first try and can go.

**The idea.** The ground's mesh and its baked file stay as they are. On it lie some 8,000 pieces of old rock, each one of ten shapes, turned, scaled (16 to 82 cm) and sunk, so close that they grow into one another. They wear the ground's own shader, asked at places in the world, so turf, pink weed, grain and light run on over every join.

| File | What it does |
|---|---|
| cards/crag.json | all numbers: shapes, levels, sizes and their shares, how deep sunk, how far apart, how much stays smooth |
| crag.js | the forms (dead head, broken shelves, stumps, welded rubble, eaten rim, hollow block, low mat), where they go, the survey with them on it, the height picture for the shade in pits |
| cragbake.mjs, crag.bin | grows the ten shapes once, 6 s, 138 kB. Again after any change to forms, levels or cell |
| cragskin.js | the ground's shader on a piece; a piece as a block of ground for the turf |
| reefgrow.js | the order: large corals (over 72 cm) on the bare ground, then rock round and under them, then all small ones on that rock |
| stand.js | draws the pieces: four calls in all, one for each level |

**What is seen is what is met.** The settler, the crusts, the plants, the camera's body and the turf use the finest shape of each piece. The fish use coarser ones, and only pieces over 22 to 25 cm.

**Light.** A picture from above holds the mean height round each place, a hand and two hands wide. What lies below it is darker; open pockets a few cm deep hold pale sand.

**Room.** More goes to the rock, less to others: ground fine only to 2.8 m (was 5.5), middle to 13 (17), loose pieces at most 24,000 triangles (48,000), plants 80,000 (112,000), crusts fewer and smaller. Ground out of sight no longer counts against the corals.

**Corals.** More small ones, fewer large. Crusts: a third as many, at most 16 cm, quiet colours.

**Try without it:** reef.html?crag=0.

**Coloured patches.** Fewer still, thicker (up to 3.4 cm), rounder, in groups of one kind; strong colours only in shade and under ledges; no mint green on crusts or small corals.

**What sways** gets its own survey (clearOf in reefgrow.js): a place with rock within a hand over it is no place, or leaves come out of the next knob. Roots with rock just over them fell from about 22 to 6 in 100. No plant file is touched by this.

## Joining

- New: crag.js, cragskin.js, reefgrow.js, cards/crag.json, cards/crag.bin, tools/seascape/cragbake.mjs.
- Changed: bake, crust, fishcast, fishrock, fishroom, groundskin, groundview, plants, plantset, reefpage, settle, settleworker, solid, stand, survey, turf (.js); cards/crust.json, cards/patch_reef_mix.json; tools reeftest, settletest, plantsettest, squaretest (the last three now grow the reef with the old rock on it). sunnet.js is the same as in work_s.
- A trial join of work_s and work_r2 over work_n clashes in five: patch_reef_mix.json, fishrock.js, plants.js, plantset.js, reefpage.js. All else goes in by itself (trial made before the last change to reefgrow.js and settleworker.js; work_s had changed neither).
- plants.js, three places: MOST 80000 (was 112000); end[i] = min(22, 2.6 + 62 H) (was min(24, 3.2 + 85 H)); new method clear(spots), called from reefpage.js just before plants.choose(), which hides plants where an anemone settled later. It reads the record through SET.
- plantset.js, two places: after the shuffle of ids `if (rule.places) ids.length = Math.round(ids.length * rule.places)`; and `(rule.clumps ?? 2.6)` in place of 2.6. The numbers are in patch_reef_mix.json under plants: gap .13, clumps 1.8, places .55.

## What the checks said

| Check | Result |
|---|---|
| Clipping, 2 seeds, 80 moves | near rectangle 0, through a skin 0, inside 0 |
| Settling, 10 seeds | nothing on sand, seams at least .8 cm, the way clear. **Not met:** 1 coral floats and 17 are sunk, all but one at most 12 cm high, of about 25,000. 100 x 100 m takes 1.0 to 1.7 s, the mark is under 1 s |
| Plants | met on the rock, 2 seeds: 97 and 98 of 100 places have less than 35 cm bare |
| Square, worms | all met but one: on one seed of six 6.7 worms on a square metre of dome, wanted 7 to 11 |
| Growing (survey, rock, corals, crusts, plants; seed 1, no page) | 3.4 to 4.3 s, work_n 2.8 to 3.5 s: 1.2 times on average, 1.33 in the worst pair of three |
| Whole page, 100 places | all marks met: at most 495,189 triangles and 73 calls; at least 20 cm room round the eye |
| Page, until the corals stand | 4 to 13 s, work_s 6 s once; the machine's load differed too much between runs to compare |

**Yardstick**, share of the real 3.8 4.1 4.3 4.2 4.0 at 1, 2, 4, 8, 16 px, four places on the way:

| | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| work_s | 2.2 (58 %) | 2.5 (61 %) | 2.9 (67 %) | 3.4 (81 %) | 3.7 (93 %) |
| this rock | 2.6 (68 %) | 3.1 (76 %) | 3.3 (77 %) | 3.6 (86 %) | 3.6 (90 %) |

80 % is reached at 8 and 16 px, not at 1, 2 and 4.

## Still open

- Fine grain: real rock is broken up down to a centimetre and paler all over; ours has smooth faces between the knobs, and some of the old ground still shows as flat places.
- About 6 in 100 plants still have rock close over the root.
- Pictures: pairsr (b is work_s, n is this rock), lookr (ours left, film right; not for publishing). The picture places of the way differ in corals, for the settler starts anew on the new rock.


# Round two (work_y, base work_x)

## What changed

- **Forms** (`crag.js`, `cards/crag.json`, `crag.bin`): thicker, rounder, closed underneath, one common body below; caves end in the middle and do not go through; other seeds. Sizes mixed far more unevenly, with calm places between.
- **Seating** (`crag.js`, `survey.js`): a piece stands only if nearly all of its underside is in the ground or a neighbour and nothing comes out under a shelf; else it goes deeper, then smaller, then is dropped. None on overhangs or in dark recesses. `S.skin.solid(x,y,z)` is new: is a point in the ground.
- **Joints** (`cragskin.js`): the shading at the foot leans toward the ground, crust runs over the joint.
- **Colonies** (`patch_reef_mix.json`, `crust.json`): many more small ones, 3 to 12 cm, all kinds with a small class; the largest whorls and leather corals smaller.
- **Settling** (`settle.js`): the small corals now stop after 500 misses for small sizes; the earlier limit never worked.
- **Grain** (`groundskin.js`): pores and specks of 4 to 25 mm, rock 14 % paler.
- **Speed** (`plantset.js`, one line, `Room.free`): looks at the middle cell first and only at cells that can hold something nearer; same number of plants.
- **Levels** (`stand.js`, `choose`): the fine reach no longer pays for changes under way. Before, near the limit, it could collapse until all stood in its coarsest shape.

## Check: `node tools/seascape/cragtest.mjs [place] [last seed] [first seed]`

Every shape closed at every level and without holes through it; at least a third of each underside in rock; nothing out under a shelf; none free of the ground. 10 seeds, about 5,800 to 8,600 pieces each: all marks met, least share 72 %.

## Results, round two

| Check | Result |
|---|---|
| Clipping, seed 1, 80 moves | near rectangle 0, through a skin 0. **Not met:** inside 3, all at one sea fan, eye 4.44, 2.94, 4.04. Seed 2 not run on the final state |
| Whole page, 100 places | all marks met: at most 502,543 triangles and 71 calls; least room round the eye 17 cm |
| Settling, 10 seeds | **Not met, nor in work_x:** a few small corals sunk; 100 x 100 m over a second. Together 47.9 s against 43.8 s, run side by side (one run) |
| Growing, plants included, no page | about 5.0 s, work_x about 5.2 s |
| Plants | all marks met, 2 seeds |
| Square, worms | one mark missed, in work_x too: worms on a square metre of dome |

**Yardstick**, mean of four places on the way, at 1, 2, 4, 8, 16 px: 2.5 2.9 3.2 3.4 3.6, work_x 2.6 3.1 3.3 3.5 3.6. The finer grain does not show there; at onehalf and ledge it is equal or up to .4 better.

## Still open after round two

- onehalf: the pale slab with a black slot is part of the baked ground, not of the rock laid on it; still there. ledge: small shards under the boulder in the middle of the face; the face still looks smeared.
- Pictures: pairsy (b is work_x, n is work_y), 5 m and 14 m.
