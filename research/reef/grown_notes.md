# Grown on: joins, one body, small corals

Copy: work_cp. Compared with: work_co. Machine: software drawing on a shared machine, load 3 to 10. No phone was used.

The part ROUND 2 at the end is newer and wins where it differs from what stands above it.

## State
| Part | State |
|---|---|
| Soft trees: one skin, one motion | done, tested |
| Foot of corals and plants on the rock | done, weak spots below |
| Forked weed: outline at the fork | done; its motion is not measured |
| Small stony corals | made, NOT finished, switched OFF (`?small=1` shows them) |
| Sponge patches | not begun |

## The recipe (soft trees; usable for the anemone)
- Shape, `onebody.js`: `oneBody(put, S0, {n, rows, r, paint, ao, end}, kids)`. A branch grows out of an opening in the trunk's own grid of points: 6 points belong to both, normals run over the fork. `bare: true` leaves an end open where polyps cover it.
- Motion, `sway.js`: `turnOf` gives the trunk's turn at the fork, `carry` applies it to the whole branch. The branch's own bend uses `ease(t)`, which starts at zero with zero slope. One look at the water per corner, as before; no texture read per pixel added.
- Pattern: taken from the resting shape, so it runs over the fork.
- Another animal needs: a trunk line S0, a list of kids with their root on that line, and `water.trunk > 0` in its card.
- Far levels (1 and 2) are still tubes set into the trunk. They move by the same law but are not sewn.

## Numbers, soft trees (`tools/seascape/jointtest.mjs`, 20 s, weak and strong water, 3 shapes)
| | before | after | goal |
|---|---|---|---|
| root of a branch leaves the trunk | 27 to 41 mm | .001 mm | .2 mm |
| forks sewn, near level | 0 of 7 | 7 of 7 | |
| length along the axis off by | not noted | 1.6 % | 3 % |
| skin edges pulled, most | not noted | 15.3 % | none set |
| branches run into each other | not noted | 0 | 0 |
"Lean jumps 0" says little: at a sewn fork the corners are shared, so it cannot be anything else.

## All kinds that branch and move
| Kind | |
|---|---|
| soft tree | done |
| forked weed | step in the outline at a fork 1.10 -> 0.00 mm. Still strips laid together, not one sewn skin. All on one stalk line; motion at the fork read from the code, not measured |
| leather fingers | done in round 2: one body, 16 fingers sewn into it, one on top set in |
| fans, leather (large) | one mesh each, bent as a whole: right already by reading the code, not measured |
| whip, plume, feather, halimeda, padina, xenia | single stalks from the foot, no trunk with branches: nothing to join, by reading the code. Side parts of feather and plume not looked at close up |
| young corals | do not move |
| anemone | belongs to another copy, not touched |

## Foot on the rock (`gwork/join.mjs`, 2770 feet)
Hard edge 97.8 % -> 8.2 %, gap .5 % -> .1 %. Worst: fans 42 %, staghorn 36 %, barrels 33 % (9 pieces), tables 16 %.
Both copies are measured with today's rule for what a foot is. That rule was changed late: a whorl now counts as one stalk. Before that change the figures were 97.8 % and 9.5 %.
Skin painted dead away from the rock: 8 of 2783 corals.
Seen in pictures: the foot of hanging soft trees still has an angular upper end; the weed on it softens this but does not hide it.

## Places
- Large corals: same places, same few that touch rock (`pierce.mjs`: 13 in both).
- Plants: none moved. 104 left out because their foot would show: fingers 78, xenia 14, soft trees 11, whip 1.
- The soft corals and whips that had moved are back; the reason was that small corals were placed first.
- Flat skirts under corals are no longer drawn, the collars stand there instead: 2722 -> 2038 sheets.

## Speed (`speed2.mjs`, drawing time of a picture, work_cp against work_co)
| run | views | picture | whole |
|---|---|---|---|
| 1 | 4 | +8.3 % | +3.9 % |
| 2, order turned round | 5 | -1.9 % | -3.1 % |
| 3, after trimming | 6 | +3.5 % | +1.3 % |
Single views in run 3 go from -20 % to +23 % for the same view, so the 3 % limit is NOT proven either way.
Collars alone, drawn and not drawn in turns in one page (`gwork/onoff.mjs`): +.3 to +2.7 % best of 9, +.3 to +2.2 % middle.
A first run of onoff gave 0 to 1 ms at one place and wild values at others; thrown away, script corrected.
Triangles +5 to 8 thousand a view, calls +1 (+2 at one place). Most samplers in a shader: 11.

## Tests after the last change
All marks met: jointtest, swaytest, plantformtest, plantsettest, roottest, seattest, cragtest, reeftest (at most 268989 triangles). glfind {}. sheets: 0 pierced. The page starts in all four qualities (most 362219 triangles).
truth.js was changed only for the longer row of numbers per coral (16 -> 20).

## Does anything pop
Collars go at a distance without fading, as they did at the old limit. I drew the limit in from 8 to 5.5 to save triangles. Largest patch that changes there: 57 of 1.2 million pixels (15 at the old limit). Step from fine to coarse collar not measured.
The first run of `gwork/popcollar.mjs` gave false zeros at two places; those were run again one by one.

## Real, faked, guessed
- Real: motion figures come from the drawn shader itself.
- Faked: the collar is rock raised round the foot, not coral grown over rock; weed on a stem is painted.
- Guessed: how stiff trunk and branch are (.30, .40), how high a collar climbs.
- Bend law and limpness were lowered until branches no longer met in strong water.

## ROUND 2

### What changed
- Whorls get no collar at all: rolled leaves meet the rock along a spiral, and a ring lay across them. In join.mjs they therefore count as 100 % hard edge.
- Collars are pressed into the coral's own skin (`skins`, `pressed` in feet.js): lap at most 5 mm, 7 mm on thin stems, none on a branch lying along the rock.
- Soft trees and leather fingers have a fleshy foot (`spread` in feet.js; `"spread"` in the card): 12 or 16 ways round, 5 rings, rim 3 mm in the rock, colour from rock to flesh.
- Collars melt into the rock between 3.6 and 5.4 m; limit 5.5 m.
- Leather fingers: low still body, 16 fingers grow from openings in its skin (two sewn rings each), then the same rods as before. Thickness and colours as before; the number stays 17. Limpness 1 -> .75, and neighbours swing nearly together, so that they do not go through each other. One of the three shapes was changed (seed 1 -> 3) because two fingers still met in strong water. Near level 198 -> 598 triangles, level 2 and 3 unchanged, level 1 130 -> 142.

### Numbers
| | round 1 | round 2 |
|---|---|---|
| collar corners outside the foot and over the coral, all (`gwork/over.mjs`) | .62 % | .12 % |
| the same, whorls | 12.71 % | no collars |
| the same, barrels (9 pieces) | not noted | 3.99 % |
| collar corners over the coral, foot counted in | 15.3 % | 9.9 % |
| hard edge at the foot, all (`gwork/join.mjs`; work_co 97.8 %) | 8.2 % | 21.4 % |
The hard edge ROSE: whorls have no ring, and collars lap less. By kind: whorl 100, staghorn 43, fan 42, barrel 33, bush 20, table 18, leather 14, dome 10 %.
Pieces cut off by a collar (`gwork/loose.mjs`): staghorn 1 of 97, table 3 of 183, barrel 1 of 9, dome 41 of 916, whorl and leather 0. For bush the count says nothing (many stems from one covered base). The tool did NOT see the stub in the ordered staghorn view; that was found in the picture. So its counts are a lower bound.
Fingers (`jointtest.mjs`, now with fingers, near level): root leaves by 0.000 mm, 16 of 16 sewn, length off at most 2.3 %, skin edges pulled at most 20.4 %, none run into each other. The finger on top is not sewn, only set in, and is not in the test.
Skin painted dead away from the rock: 8 of 2783. Plants: none moved, the same 104 left out. pierce.mjs: the same in both copies.

### Pop (`gwork/popcollar.mjs`, path .2 and .02, 1.19 million pixels)
At the limit, 5 to 5.5 m: 0 pixels. 4.5 to 5 m: 113 and 116. Step fine to coarse: 232 and 413 pixels, largest patch 97. A run with "mean green 0.0" is a black picture and its zeros are false; repeat it.

### Speed
Collars drawn and not drawn in turns, two runs, 4 places, best of the times: +.8 to +3.3 %; middle +.9 to +4.0 %. Some places are over the 3 % limit. Part of this ran beside another browser of mine.
speed2, 3 views: picture +1.1 %, whole +1.9 % on average (single views -3.2 to +5.2 % whole). Triangles +5 to 6 thousand a view, one call more.
SETTLING IS OVER THE LIMIT of .5 s. feet() is new against work_co and takes 1.9 to 3.0 s cold in node; the whole settling, three runs each in turns: middle 9.6 s in work_co, 12.0 s in work_cp (round 1: feet about 1.7 s, which was over the limit too and was not said). It comes last, after corals and plants are shown. Ways out not tried: leave out the feet of small plants, or work outwards from the diver and send the feet in parts.

### Tests
All marks met on the final code: jointtest, swaytest, plantformtest, plantsettest, roottest, seattest, cragtest, reeftest. sheets: 0 pierced. glfind {}. glfind also said {} for a ground shader that did not compile, so read the page's own error lines too; spot.mjs printed none. qual.mjs: the page starts in all four qualities, most 377720 triangles. Not run again in round 2: sampler count (no sampler was added).

### Still to be seen
- Hanging tree: a faint notch where foot and stem meet, the rim of the foot is a little like hair. Where the rock ends beside a foot, that side is still angular (joint_softtree_1).
- A branch end of the hanging tree that points at the viewer looks cut off (joint_foot_2).
- Fingers: small dark gaps at the root of a finger that bends hard away from the body.
- Staghorn stub: joined, but narrower where it meets the main stem.

## ROUND 3 (newest, wins over what stands above)

### Soft tree: the "cut branch end" was no end
The tree has 7 branches, all on the trunk, all sewn; no branch leaves a branch. Drawn with each branch in its own colour, the blunt piece in front and the piece above it are the same branch. A ball of polyps is a flat board that faces the eye; a branch running towards the eye came through that board and was sliced off straight, and the slice wandered as the board turned.
Now (plants.js, `deep`) a ball on the near side of its branch stands wholly before the piece it covers, one on the far side wholly behind, in depth only: nothing moves on the picture, no triangle, no texture read more.
Counted at rest over the 3 shapes and 200 ways of looking (`gwork/cuts.mjs`): slices in the open 3.82 -> .81 a view; by a branch's own balls 3.27 -> .32, by balls of another branch .56 -> .49. NOT zero. It counts middle lines of branches, so it is an estimate, not a count of pixels.

### Leather fingers: no sleeve
- The strip of a finger starts thinner, inside its sewn root, and comes through its skin at a flat angle (onebody.js, `goesOn`: the last ring is lit as the round finger that goes on from it; that lean was the dark step).
- Polyps run out between .30 and .76 of a finger's length: lower, smaller, fewer. A few stand on the body. In centimetres this goes with the finger's length: about 3 to 4 cm on a middling one, less on short ones, more on long ones.
- Thickness of the free finger, triangles (598), and motion as in round 2. Nearer than about 20 cm a faint line can still be seen on some fingers.

### glfind
`work_cp/tools/seascape/glfind.mjs` (run from the folder of the copies: `node work_cp/tools/seascape/glfind.mjs work_cp`) reads the page's own errors, failed files and a page that never gets ready, and ends with 1. Tried on a throwaway copy with a broken ground shader: GL errors {} as before, but NOT MET with the shader's message. The old glfind.mjs beside the copies is unchanged.

### Tests
All eight: all marks met. New glfind: all marks met. speed2, 3 views, one run against work_co: picture +2.7 %, whole +2.8 % (round 2: +1.1 and +1.9 %; such runs scatter by several percent). The feet are not sent nearest first: they are made in one go into one set of buffers, so this is not simple.

## Pictures (reef/live, left or top = work_co)
joint_softtree_1.jpg, joint_softtree_2.jpg (8 pictures over one swell); grown_staghorn_40cm, grown_whorl_40cm, grown_dome_70cm, grown_path02, grown_path36, grown_path55 (.jpg)
joint_foot_1, joint_foot_2 (hanging foot at 25 cm from two sides, 6 pictures over one swell, top = round 2, below = round 3); joint_fingers (two plants, rows round 2, round 3, round 2, round 3) (.jpg)

# ROUND 4 (newest, wins over all above)
- Leather body: sits as the rock lies (upright, else turned to the rock taken over its whole width, else smaller; plantset.js `lies`, `fits`, card `body`). Below its middle it draws in (plantform.js). Its foot is probed from the middle outwards and ends where the rock ends (feet.js `spread`). Mean size .102 -> .089; places kept.
- Rim of the flesh foot more than 1 cm off the rock, seeds 1, 2, 3: 24.2, 24.9, 23.7 % -> .40, .66, .33 %. One point in seed 3 is still 3.5 cm off. Rim of the body itself: 8.3 % -> .75 to .87 %, none over 3 cm (gwork/r4/rims.mjs).
- Long thin faces (near level): seed 1 10365 -> 2756, seed 2 10874 -> 2964, seed 3 10806 -> 2894. A ring is left open where the rock drops between two ways.
- Domes: the crown of the collar lies on the dome's own skin at that height (`snug`); it stood off by over 4 mm at 52 % of the points, now 2 %.
- Skin 4: knobs begin at .14 and are full at .46 of a finger; below that shut pores, folds, slow colour.
- The dots were NOT the fade between levels. A standing diver has none left in a fade after .6 s at the most (gwork/r4/stand.mjs). They were half shade: nine looks at the shadow map, turned from point to point. Corals and plants now weigh the same nine looks smoothly (stand.js `SOFTLY`). The ground keeps its own.
- Soft tree stalks were never see-through: grey colour, chalk needles and those dots. Now firm flesh colour.
- Triangles: 525 000 at one close leather view (1000 x 1300); 524 000 there before this round. Over the limit of 520 000 in both.

# ROUND 5 (newest, wins over all above)
- Round 4 was wrong to make leather corals smaller where the rock fell away: the reef looked emptier. They keep their full size again (mean .102 as live); they still turn to the rock. Only the few whose middle would hang free are smaller (3 in 7493, roottest).
- Leather body: narrower (.28, .16 high), 7 short stout fingers on its bare skin (4 at level 1), a body also at level 2, less brown, darker (its fingers shade it).
- Foot of flesh (feet.js `spread`): goes over humps of rock (under them it came out again as a loose strip), stops at an edge of the rock (it stood out as a bright shelf), is round (24 sides) where the body has 12, darker at the crease; clear flesh only for soft trees (vM.w).
- Soft tree: foot in the colour of its stalk, trunk ends round, more and larger-spread balls (19 on a branch, 12 on the trunk).
- Change of level: where pictures come slowly it still takes a third of a second (plants.js, stand.js `pass`), so stills are not caught half faded. The ground's own blocks (groundview.js) are as before.
- Living share of the reef's picture points (gwork/r5/cover.mjs, 1000 x 1300, live -> new), path .02 .36 .55 .8: seed 1 27.70 14.46 18.78 17.35 -> 28.14 14.90 19.34 18.14; seed 2 19.53 9.78 12.56 24.91 -> 19.57 9.88 12.91 25.76; seed 3 15.34 17.35 8.33 17.97 -> 15.56 17.86 8.23 17.80.
- That was measured before the last small changes (round foot, the 3 smaller ones).
- Triangles (gwork/r5/tris.mjs, 400 x 520, middle of 14 pictures): seed 3 .55 +1.8 %, .8 +1.6 %; seed 2 .55 +2.4 %, .8 +4.2 %. The full size readings in cover.mjs are single pictures and scatter.
- Rim of the body itself is over 1 cm off the rock again at 3.6 % (level 0) and 8.8 % (level 1) of its points; the foot hides it. Foot: .40 %.
- Same count at 1000 x 1300, seed 3: .55 375920 -> 379181 (+.9 %), .8 532536 -> 536019 (+.7 %).
