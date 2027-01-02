# Anemone (Heteractis magnifica) and the place its fish live in

Copy: work_cr. Bench: clown.html. The fish's body, skin and swimming are now made elsewhere (ORDER_CLOWNFISH.md); the fish in here is the first version and may be replaced.

## Interface for a new fish (nest.js, anemone.js)
1. `S` holds all fish as flat arrays, fish i: `P[i*3..]` place in metres, `yaw[i]`, `pit[i]`, `rol[i]` in radians, `L[i]` length in metres, `bend[i]`, `ft[i]` tail phase, `at[i]` tail strength, `fp[i]` breast fin phase, `jaw[i]`.
2. Forward is `[cos yaw cos pit, sin pit, sin yaw cos pit]`.
3. `S.add(card, { n, home })` gives the group `g` with `g.from`, `g.n`; a card with `home: "anemone"` belongs to an anemone.
4. `g.mind = nestOf(S, g, { at, out, r, room })`: `at` foot, `out` direction out of the rock, `r` radius of the disc, `room` the rock as distances (`gap`, `lean`, `top`).
5. `S.step(dt, eye)` calls `g.mind.go(i, dt, eye)` for each fish; that writes P, yaw, pit, rol, bend and the phases. A drawing only reads them. `eye` null: nobody there.
6. `g.mind.q[k]`: fish k of the group, 0 the female. `mode` 0 hovers, 1 nestles, 2 backs in, 3 peeks, 4 comes to the diver, 5 snaps, 6 chases, 7 hides; `till` when it chooses again; `T` its goal in the axes of the anemone.
7. `g.mind.skin(x, z)`: height of the disc there; `g.mind.log`: seconds in each mode.
8. `anemones.set([{ at, out, r, seed, dress, mind }], room)`, then each picture `anemones.update(S, on, dt)`, before the fish are drawn. That sets `mind.deep`, so the fish know disc and water.
9. `mind.hand()` gives `{ fish, snaps }`: for each fish its shape in the world, `{ cones, slabs, parts }` (Form in softrod.js), and whatever it takes to draw it so. Copies: they go to a worker. It is asked for up to forty times a second. `mind.glance()`, if there is one, gives the snaps alone; it is asked for when the anemone is over 4.5 m off.
10. `mind.draw(A, B, f, off)`: show the fish between the snaps A and B, share f, moved by `off[k]` metres, as far as the arms held it off. The true pose comes back before the next step of the mind. `mind.deep.a.loads[k]`: that push, for the mind to give way to. Hands: `anemones.hands = [[x, y, z, r]]`.

## Measured, and where
- Body: disc 20 to 50 cm, up to 1 m, arms over 8 cm, tips lighter (en.wikipedia, Heteractis magnifica).
- Photographs from Wikimedia Commons, for measuring only, nothing of them is in the program; the licence of each was not written down: Anemone purple anemonefish (arm about 6 mm wide, 5 to 8 cm long, violet runs out gradually), Maldive anemonefish (arms 12 to 15 times as long as wide, tracts and partings), Crab in a sea anemone (warts oval, in rows, pale seams, fine cross wrinkles), Amphiprion perideraion in H. magnifica (drawn shut).
- Two films of a bubble-tip anemone, Ehime (CC BY-NC-ND, measuring only). It is another kind of anemone.

| | film | ours, normal water |
|---|---|---|
| one sway | 3.0 and 3.4 s | 6.5 s in the bench, 7 s in the reef: it follows the reef's own swell |
| share of movement quicker than once a second | .045 and .007 | .047 |
| travel of a tip, of its length | a third to a half, by eye | .17 / .46 / .79 (p10, middle, p90) |
| arms in the common beat | .84 and .93 (another measure) | .88 |

The table is from before the arms were reworked. After the rework, before the last round (move.mjs): normal .15/.35/.62, still .02/.06/.12, strong .26/.65/1.09, beat .92, quick share .024. Not measured again since.

## Built
- 564 arms on a disc of 18.5 cm radius (395 on Low), each a rod of eight links in water (softrod.js, which knows nothing of anemones). They keep length, bow and distance from each other, from fish, hand and mask. arms.js: what is special to this animal. armspace.js and armsworker.js: reckoned in a worker; arms and fish are shown at the same instant, a little behind.
- The arms are kept fully grown (armsdata.js, 211 kB, made by tools/seascape/growarms.mjs): three plantings, each in both qualities, turned, scaled and dressed. Whoever changes planting or resting curves must run that again. Only a change of number, length or place on the disc is noticed by itself.
- How often a step is reckoned: 34 a second within 2.6 m (24 from 1.3 m on when the water has gone faster than .28 m/s), 15 beyond. A setting of 20 in calm water saves about 15 %, but fins then went up to 1.9 mm into arms; depth goes before speed. Beyond 4.5 m the rods rest and the whole crown sways as one, by a rule measured on the rods (98 of 100 parts of their common movement).
- The edge of the disc follows the rock below it, a finger above it, and the outermost arms mostly hang over it.
- One tube over each rod, with a broad foot in the disc. Column with warts in rows, uneven colour, brown towards the disc, shaded by the arms, algae and dust up the foot. Three colour forms, below.
- The edge draws in slowly when the eye is within 14 cm. Arms give way to the eye 9 cm round it; an arm that still comes nearer than 5 cm draws back as a whole, tip first, and grows out again. No dot pattern.

## Motion, clipping, bows: clown/tangle.mjs, 135 s for each seed, still, normal and strong water, crown of now
| | aim | seeds 1 to 3 | before this crown |
|---|---|---|---|
| arms with a bow under 2 widths | .5 % | 0 to .14 % | |
| narrowest bow, widths | 1.5 | **.34 to 1.37** (under 1.5: at most .04 % of arms) | .41 to 1.54 |
| contacts deeper than .15 radius | .2 % | 0 | up to .32 % |
| deepest contact, radii | .25 | .15 | .18 |
| deepest in a fish, mm | .5 | .03 | .45 |

Bold: not met. Low (395 arms), seed 1: single moments with a contact of **.59** radius and a bow of **.12**, contacts over .15 .10 %, fish .15 mm; seeds 2 and 3 deepest .20.
Seen from start: at 60 pictures a second one look .72 mm deep in a fish at .3 s, else at most .11; at 22 a second at most .09 mm. Swimming in from 5.4 m at .8 m/s: when the arms wake, a tip goes at most 1.7 to 6.8 mm in a picture, and nothing is cut from 4.2 m on.

## Crown and growing
- Arms grow in heavy and calm water in turn; whoever folds or runs into another is left out (16 to 34 of 564; 5 to 22 on Low). They stay in the table with no width, so counts and gauges must leave them out.
- `sh clown/grow.sh clown/<copy>` grows the kinds side by side; it needs a real tools folder, not a link.
- crowntouch.js: disc and column are solid for the diver. The eye comes no nearer than 94 mm to the disc.
- Later round for the crown: two or three partings instead of one, a folded rim, one side that shows the column.

## Colour and clearness (anemone.js, behind.js)
- Three forms (DRESS): 0 golden brown to olive with cream tips, 1 straw, 2 a breath of purple in the last tenth, used nowhere. Violet belongs to column and hem. Green and brown run by area.
- Hue of the arms: photographs p0 47, p1 66, h3 62; ours in the reef about 40 to 80, more with distance. Before: 1 to 8, with up to 28 % mauve points.
- Light comes through from behind, gold or olive, by the length of its way through the lining. Tip, border, middle against the light: .89, .60, .53 (before .44, .45, .26).
- No second pass and nothing sorted. A fish behind an arm is seen by a ray to a bent egg with three bars (behind.js): up to a quarter of its colour in the middle, a little less at the tip, gone when the gap is over 3.4 cm, fading from 1.1 to 1.6 m. Only the four fish of the anemone's own family; the places of the bars stand in behind.js as numbers and must follow the card.
- Between the arms it gets nearly dark; bright borders only towards the light.
- Rings gather where an arm bends most; an arm is a little out of round and uneven; contraction rings near the root.
- What lies outside the picture is not drawn.

## Processor time
| | before the last round | now |
|---|---|---|
| arms, bare steps, normal water, four fish (exact.mjs) | 515 ms for each second | about 385 (at 80 small steps a second; it is 104 now) |
| same, no fish | 270 | about 220 |
| in tangle.mjs, all three seas | 556, 634 (seeds 1, 2) | 427, 508, 569 (seeds 1 to 3) |

About a quarter less; the goal of half is NOT met. It runs beside the picture, in the worker. Beyond 4.5 m: .1 to .17 ms a picture. Not measured on a phone.

## Differences from the photographs, worst first
1. Real edge folds are deeper, and overlap. Ours is one wave with a frill.
2. The violet column of the photograph glows; ours is duller.
3. Real arms lie in clumps and hang limp; ours still stand out a little like rays in the middle.
5. Overlapping arms against the light are not darker than single ones. Arms behind arms do not show through.

## Living shade (livingshade.js)
A small shadow map in the direction of the sun, over the nearest anemone (`anemone.living`, a LivingShade). It holds what lives and moves; the rock's own shadow stays where it was and is multiplied with it.
- Throws: arms, disc, fish. Receives: every skin whose light goes through `seen()` in skin.js, rock and sand through groundskin.js. Only the sun's part is taken, and with it the net of light; sky light stays.
- To join fish: `anemone.living.add(heroShade(() => fish.hero, POSE))` once; `anemone.living.draw(r, cam, dt)` each picture, after everything has moved and before it is drawn. Both stand in fishcast.js and clownbench.js.
- What a fish skin must do: nothing, if it uses `seen()`. Light that comes THROUGH a fin has to be multiplied by `gLiv` (what the last call of `living(vP, N)` gave) in the same shader; else a fin glows in the shade.
- Another animal: `living.add({ place, cast(add), blobs(add), moved, after })`, explained above `add`. `add(mesh, kind, geometry, inset, ball)`: kind 0 solid, 1 thin or soft (lets a third through); ball `[x, y, z, r]` keeps the cost down. `castOf(material)` makes the shader that throws, from the animal's own movement.
- Near above a surface the edge is sharp (fine map, 9 points weighed smoothly), farther above it widens, a tenth of the distance, at most 24 mm.
- Arms ask 24 times each (12 places along, two across) when they have moved, not at every point of the picture.
- `living.fine`: 2 High and Ultra (512 points), 1 Medium (320, every second step), 0 Low (a soft round shade under each body, by formula). Fades in from 4.2 to 3 m. From 60 cm on the map is redrawn every second step.
- Checks: `node clown/stick.mjs work_dreef`. Sticks, edges at 2 to 20 cm, edges over a second layer, ground far below, rods near the sun's direction. On the first version the edge at 20 cm, the layers and the rods were red; ground far below was red (a step of .94) until that was mended too.
- A stick's shadow lies within 2 mm of the sum except 20 cm up: 2.2 mm to the side.

## Speed (drawn without a graphics card, busy machine; no phone tried)
- Whole picture, shader of now against the lilac one before it, in turn, median of 9 (another round of two equal settings differed by up to 6 %): 15 cm -6 %, 45 cm +7 to +13 %, 1.5 m +1 to +3 %. The slight unevenness and the root rings came after that.
- Against work_cs, before the new colours, one run each: 1 m +4 and +9 %, 45 cm -20 %, 3 m -2 %, 8 m +4 to +8 %.
- Where the arms' shader spends at 45 cm: of 528 ms a picture the arms are about 225; about 75 of these the common light sum `seen()`, about 45 the points along the arms. Grain and the ray to the fish were lost in the noise.
- 8 m, counted (work_dreef): 97 calls, 430,000 triangles, 39,940 of them anemones. work_cs: 109 calls, 319,000, 4,824. The two stand at different places in the reef, so the totals do not compare; the anemones' own do: eight times as many triangles as before.
- Shade map every second step, 1 m, 30 pictures a second: change from picture to picture alternates, middle .9 and 1.5 in 100, against 1.0 to 1.4 when drawn every step; 95th of 100 7.7 to 12.7 against 7.8 to 12.8.

## Tests (new fish of the 30th, in work_dreef)
- glfind: `{}`.
- clowntest, 60 s, seeds 1 to 3, NOT met: among the arms 16 and 19 in 100 (mark 25), quarter turn .13 s in fright (seed 2), farthest 45 cm and longest arm step 10.2 mm (seed 3). Nearest to the eye 10 to 12 cm; in longer runs before 5 to 7. In a longer run fish 2 of seed 2 jumped 37.5 mm at 91.57 s while hiding.
- fishpagetest to its end, NOT met: clown takes no fright, a fusilier jumps over 10 cm, a button does not fit. The same three as before the rework.
- Low and High start clean, 395 and 564 arms.

## For joining
- New since the last joining: anemone.js, behind.js. behind.js needs fishbody.js and heroform.js. Load order: nothing special, all are modules.
- Files of the arms: anemone, behind, arms, armsdata, armsgrown, armspace, armsworker, softrod, livingshade, fishbody, crowntouch. By hunks: skin, groundskin (living shade), reefpage (crowntouch as third solid, the first two for widen). tools: growarms, clowntest, fishpagetest.

## Not right yet
- The numbers in bold above.
- The arms' processor time; no phone has been tried.

## Arms, fifth round (work_ea)
- The arms test missed what the pictures showed because it reckoned with an older, thinner outline and had no diver's eye near the arms. It now takes the drawn outline (`tube` in clown/tangle.mjs) and, with `EYE=1`, an eye 17 cm off that jumps from view to view.
- Drawn width is never more than the reckoned width: the unevenness goes inwards only, no allowance at the foot.
- `aside` (anemone.js): the arms make room for the eye only as far as there is room between eye and disc (2 to 5 cm, was always 9.2), and slowly.
- `soften` (arms.js): a line tighter than 2.6 widths is drawn as the softest bow close by; the reckoning is untouched. The resting curves are not touched either, nothing has to be regrown.
- Round the arm sine and cosine are handed over, not the angle: the angle leapt from a full turn to nought within one facet and squeezed the pattern into a strip.
- The foot takes colour, lines, grain and shade of the disc at its very place; the painted collar is gone.
- Still open: one arm on the rim (seed 3, strong water) folds for up to about a second now and then.

## Arms, sixth round (work_ei)
- **Foot.** The arm used to widen square to its own direction. On the edge, where arms leave at a slant, that stood out as a black cup. Now it widens in the skin it stands on (the table's last column holds which way that skin looks and how far out it lies), begins just below it, and takes the colour of disc or edge at that place. On the edge it hardly widens, because the skin turns away at once.
- **Crack round the edge.** Between the last ring of the disc and the first of the column the place number ran through all values. Each side now keeps its own (a small margin is needed: exactly 0 and 1 are not reached and gave pale specks on the column).
- **Bows.** Least bow 4.2 widths in the chain, 3.6 in the drawn line (were 3.2 and 2.6). The crowns were grown again with that: 9, 14 and 6 arms left out instead of 21, 34 and 16. A few more that fish or strong water fold again and again are named in `LEAVE` (armsgrown.js). Grow again whenever the bow changes: `tools/seascape/growarms.mjs`, then check the names in `LEAVE`.
- An arm that comes towards the eye still looks like an elbow: arm 135 in the settling film turned sharply in the picture with a true bow of 8.6 widths.
- **Coming back.** softrod.js: a rod pressed by a body is limp for a while (`slow`: a tenth of its strength, waking over 1.4 s) and, on its way home only, no faster than 1.5 cm/s plus the water. Pushing aside is as quick as before. `clown/back.mjs` measures it.
- **Ends.** The twelve nearest arms get 22 sides and 9 rings at the tip; rings lie at equal turns of the outline. Faces of no size at the very tip are gone, which pays for it.
- **Full light.** Darker, wetter middle, small sparks, one narrow shine, light coming out at the tip.
- **Orange in the arms.** Only from a fish within 16 mm behind; the glow on the side turned to a fish is gone.
- Fixed views: the six, and four low beside the edge at .2 m (`clown/jobrim.txt`). The arms test now names the ten arms of the whole crown that ever bowed most.

## Arms, seventh round (work_eq)
- **Outline.** The six ends nearest the eye have 54 + 14 rings, the next fourteen 40 + 9. Paid for by leaving out points behind the arm, which nobody sees, and by a second, coarser index for the body from .95 m on (`skin.near`).
- **Cut-off ends.** Where an arm runs straight away from the eye, the side it shows turns round within a hair's breadth; between two rings that show different sides the skin was cut off in a straight line. `endOn` (anemone.js) finds that place for near arms and gathers the rings there.
- **Dark points.** Two causes: faces of a sliver's width at the outline read their values from outside themselves (now `centroid`), and the rings at such a turn left hairline gaps (see above). `clown/specks.py` counts them; `clown/hole2.sh` paints every arm one flat colour, `clown/holes.py` finds gaps in it.
- **Foot on the edge.** Its end is drawn in and down (1.6 and .95 radii), narrows over 2.2 radii, comes out through the round of the edge and widens there; the colour of the underside runs down into the column. Where an arm runs along a thin edge its rounded end still shows as a low brown bump.
- **Foot of the column.** Its last rings lie on the rock (`ground`) and close with it; the outline no longer steps.
- **Bending.** Each arm has an ankle (`ankle` in arms.js): the foot leans up to 29 degrees with a push, on the edge up to 17, and comes back within .4 s. So the bow spreads over the whole arm. A leaning foot that meets its neighbour leans less (`back` in softrod.js).
- **Not to be solved in the arms.** In its leap (mode 7) the fish goes from rest to .66 m/s within one picture, 1 to 2 cm above the disc, through the arms' feet, up to 3.8 mm deep. It was so before. The fish would have to gather speed over about three pictures or keep 3.5 cm above the disc.
- Open: arms on the rim still stand singly; closing them up means growing the three crowns again.

## Eighth round: light enough for the phone
Measured in the reef (`clown/live.mjs`, `clown/src/c2.src`, `v2.src`; software drawing, 335 x 653 points, the same crown at the same place; milliseconds of one picture for arms, body and their shade).

| view | old anemone | round 7 | now | triangles old / round 7 / now | draws |
|---|---|---|---|---|---|
| 15 cm | 151 | 333 | 217 | 15.9k / 175k / 108k | 1 / 5 / 5 |
| 30 cm | 116 | 262 | 146 | 15.9k / 111k / 65k | 1 / 3 / 2 |
| 60 cm | 79 | 204 | 118 | 15.9k / 98k / 59k | 1 / 2 / 2 |
| 1.5 m | 32 | 69 | 54 | 11.6k / 33.5k / 16.5k | 1 / 2 / 2 |
| 4 m | 8 | 44 | 18 | 4.8k / 33.5k / 13.8k | 1 / 2 / 2 |

- **Where it went.** At 15 cm the arms' points cost 190 of 235 ms, their corners 50. Of the points: net of light 45, shadow of the reef 26, water between 25, fish behind 14; the noise in the skin next to nothing.
- **Light at the corners.** Water, net of light and the reef's shadow change less across an arm than from corner to corner. `CORNER` reckons them there, `EVEN` puts them in place of the sums per point. The reef's shadow is kept with the living shade in the arm's table (`shadeOf`, second channel), also on Low and beyond 4.2 m.
- **Nothing behind.** The outline is exact, so what lies behind it was never seen: arms are open at the back, except towards the end, where one may look straight at them (left open there, the round end had nicks).
- **Rings by bend.** A straight arm is drawn with few rings sooner, a bent one later (`qq`).
- **No thrown-away points.** `discard` keeps a phone from skipping what is hidden. The anemone now comes and goes by growing out of its rock (`uShow`), 1.2 s, or from 12 to 14 m.
- **Far off.** Beyond 2 m arms dwindle one by one and the rest grow fuller (`uThin`), a third gone at 4 m; a third, coarser net for the body beyond 1.6 m; the living map takes its time beyond 2.6 m.
- **Shadow of the arms** has its own small program (`thrownMaterial`).
- Out of the picture: no draws, no steps, no passes; what remains there is the fish.
- The arms' movement was not touched (arms.js, softrod.js, armspace.js as before), so its tests were not run again.
- Open: the low brown bumps at the roots of the rim arms; the body's corners still ask for living shade each (12 ms near); growing in is seen when one jumps right in front of an anemone that was never near before.

## Ninth round: the feet

- **Rings round the feet.** The skirt of an arm lay on the disc and kept the arm's own light at its hem, so it showed as a paler sheet with a corner-edged rim. There is no skirt now: the foot widens a little (.22 R, was 1.05 R) and goes down .55 R under the skin. By its height over the disc (`vUp`) it takes on the disc's colour, net of light, living shade and reef shadow, asked for from just above the skin.
- **What remains.** Close from above some feet show a thin line where they meet the disc, dark or pale, a pixel or two wide. A longer fade (to 2.2 R) made the dark ones stronger and was taken back.
- **Straight pieces at near tips.** These were arms from .21 to .31 m with six sides and four rings for the end. Ends seen in the picture there now have their own look (`rank` 99): six rings, nine places round. Triangles +3 % at 17 cm, +6 % at 30 cm, the same from 60 cm.
- **Time of a picture**, old and new in turn on a busy machine: 733/695, 901/841, 619/643, 573/554 ms at .17, .3, .6, 1.5 m: no difference that stands out of the noise.
- **Elbows** left as they are: the bend is in the joints, which the tangle tests measure; drawn softer, an arm would lie where the tests did not look.
- `clown/still.mjs` holds one moment and lays several versions over it (`clown/src/hold, lk, top9, tips, time9`).

## Tenth round: slow machines, the first sight, elbows
**Two ways.** While the worker keeps up, all arms are rods. When it does not, only those that something touches are; the rest lie at their resting shape plus lean and sway. The sway is a matter of the place, not of the arm. A failed try at the full way doubles the wait for the next (30 s up to 480 s), so it cannot flicker.
**Arms in arms on the slow way.** The same few pairs overlapped all the time: arms that lie against one another at rest, squeezed by the sway. `near`/`apart` in arms.js keep that list, `loosen()` gives them their distance back. Remembering sides from job to job did nothing.
**Folding on the slow way.** Each place moved by itself, so an arm lying against a surge was pressed together. `whole()` keeps length within 15 % and limits the turn from link to link. Exact lengths tore neighbours into one another (3 to 22 % overlaps in strong water).
**Tests.** Arms with no width are left out while grown; a test that counts them sees overlaps nobody can see. A clock measured over 10 s right after the start shows 1.12: that is catching up; over 40 s it is 1.02 to 1.03.
**First sight.** What took long: the shape of each fish worked out a second time for its feelers (25 to 140 ms each; now taken from the shapes of the other thread), and programs drawn with for the first time. Compiling ahead is not enough: `getUniforms()` waits for the driver, so early.js asks one a frame, and never while others are still being built (it then waits for all of them: 826 ms once). A new mesh is visible at once: hide it until it has a shape.
**Elbows.** The resting curve turns at an even pace (anemonebody.js), rods bow no tighter than 5.4 widths' worth, drawn no tighter than 5. One that a fish has just pushed aside (`felt`) is drawn as tight as 3: drawn softer it swung back into the fish by up to 1.7 mm. armsdata.js is grown anew with it. `clown/elbow_mark.mjs <copy> 20 <seed>` is the lasting mark (LED=1: the slow way).
**Back fin.** Between its humps the bar is a white web with a fine dark hem; on the flanks, where the rays are longer than .05 to .06, the bar ends before the hem.
**Two misses, accepted for now as short and rare.** (1) Tangle in still water: .44 and .65 % of contacts over .15 of a radius (seeds 1, 2; the mark is 1 in 500), each for an instant; seed 3 none. (2) Slow way at 4x in strong water: arms in arms over .15 in 4 to 9 % of contacts, up to 1 s; before the elbows 0 to 4 %.
**The ninth look** starts from judge119/m4_dash_9.jpg and f_settle_9.jpg.

**Corners as seen (after the ninth look).** The folds it found were soft bows in space (6 to 8 widths) looked at along the arm, 2 to 28 degrees off the line of sight: there any bend looks like a corner. So what counts is how far an arm turns IN ALL. Resting curves now (`stage`): each arm turns at an even pace through no more than its own share (23 to 66 degrees, many little, few much, a little more on the edge), leans from the foot, but the foot never more than 49 degrees from the skin's normal (flatter, and it lies on the disc and kinks); some 2 of 100 are true hooks, one even bow of about a hundred degrees. Then `ends` makes room: no two rest in one another and the ends stand a width apart. Before, 316 pairs of an anemone rested in one another and growing had to force them apart: that bent them unevenly and cost arms. This shift is kept in armsdata.js (`turn`), six patterns, so planting costs nothing more; `fresh: true` works it out again, as growarms does. The list of arms left out by hand (LEAVE) is empty now.
Mark: `clown/seen_mark.mjs <copy>`, 30 fixed views of each pattern, corners over 80 degrees: 26.7 a view live, 19.1 with even bows alone, 5.6 now. `REST=1` takes the resting curves alone and needs no growing. `clown/swing.mjs`: the movement in the surge, to be kept.
Clowntest "among the arms": the mean of six seeds counts, not one seed.

**Soft again, and never through one another while it draws in (after the tenth look).** With a turn of 30 degrees the crown stood like grass. Now 45 in the middle (live: 72), the long arms of the middle and outer ring hang over under their own weight, neighbours differ by 26 degrees (live 28 to 31), 3 to 5 of 100 are true hooks. `clown/soft50.mjs <copy>` measures this; corners as seen 10 a fixed view.
Arms ran through one another whenever the anemone was partly drawn in, as it is with a diver nearer than 14 cm to its edge: the arms that are led (slow machines, and the browser that takes our pictures) were each turned with their own foot, so neighbours swung through one another. 52 to 190 pairs at .18 to .28; live has the same. Arms reckoned as rods never did this. Now every resting arm turns with three quarters of the turn of the skin under it, and for every .03 of drawing in, the first time it comes there, the led arms are laid free as rods (`bed` in arms.js: two short steps) and that is kept; between two beds they go over. At .5 (a hand on it) 15 to 21 pairs are left. Tests: `clown/shut49.mjs <copy>` (pairs), `clown/jump49.mjs <copy>` (no jump: 7.4 mm), `clown/inside.mjs <strip.arms.json> <copy>` (a strip that was photographed; near the foot it takes the arm for thicker than it is drawn). None of the earlier tests had ever drawn it in.
Left out by hand (LEAVE): arm 532 of the third pattern, which lay in 405 near the foot for half a minute at a time; with it gone seed 3 and 4 are clean.
Feet: the light at the edge of an arm ends where it widens into the disc.

**The comb, the mouth, and a lasting test for drawing in (after the eleventh look, clown/eyc).** Neighbours hung side by side in the front curtain. Now each arm of the outer curtain goes to its own side, ends are crooked and the plan of turning is less even: neighbours differ by 29 to 32 degrees at rest in the middle (before 26; live 28 to 31), the whole arm turns 48, hooks 2.7 to 4.5 of 100. `clown/seen54.py <copy>` makes the change; the six planted patterns were grown anew.
The mouth had a straight sharp fold. The slit is shallower and wider and the cone round it lower and fades out softly (`mesh().place`).
`tools/seascape/shuttest.mjs [pattern]` draws the anemone in to 0, .18, .28 and .5 both ways and opens it again. It is red on the state of the tenth look (56, 183 and 890 pairs through one another) and green now. The bed of the led arms is found with rods that are as soft at the foot as the real ones; without that 6 pairs were left at .28 in pattern .46, with it 1 (two arms, 434/539, 1.5 radii deep at .28). Laying the bed with the feet drawn along from the last one was tried: no better, and three times dearer.
In the led way the list of who lies against whom changes at every bed (each .03 of drawing in). Only a new bed was glided into, one that was come back to was not: an arm could pop by up to 21 mm in one frame. Now every change of bed is glided into; longest step there 5.8 to 8.8 mm. In pattern .46 arms 90 and 434 are left out (90 lay in 69 in a strong sea, 434 lay badly when drawn in).
The long step in `clowntest` (9.5 to 12.4 mm in one frame, mark 9.5) came and went with the speed of the machine. Nothing in the step itself depends on that speed: the test takes the time of its first job to choose between all rods and the led way, so a free machine tried the one and a busy machine the other. Now the test chooses itself: all rods, or the led way with `LED=1`. Run both.

**Pushed arms, and a back row that leans all ways (after the twelfth look, clown/eyd).** The long step was real in the all-rods way. `soften` let an arm that a fish touches go loose at once; now by the clock (20 a second loose, 2 a second back), not by the number of reckonings. And a pushed rod moved at .4 to .5 m/s; now no rod goes faster than `push` = .4 m/s in `softrod.js` (`top` beside it is an older, separate limit). Longest step over six seeds of 60 s: 7.0 mm with rods (before the last three arms were left out; no seed over the mark since), 8.3 mm led.
`clown/seen68.py <copy>` turns each arm of the rows before the outer curtain to its own side, higher or lower, with its own lean at the foot, a crooked lower part and up to 12 % less length. The six patterns were grown anew; 27 to 46 arms of each find no room and are left out (before 8 to 18), and five more by hand in `armsgrown.js`, because they lay across others or turned sharply to the eye: 158, 195, 339 in pattern .23, 72 in .46, 97 in .69. More turning gave elbows, more shortening left more arms out.
Open: arms in one another in a strong sea, all rods, for up to 1.7 s (pattern .23). One arm (237, pattern .69) folds to 1.35 widths for a moment when a fish pushes it (the aim is 1.5; .94 before). With the reckoning four times slower than it should be, fish are cut in .2 to .5 of 100 looks, up to 2.3 mm.

## Arms on uneven rock, and a contact that flung (eye, from eyd)
- Seen on a slope: arms that grew side by side on the flat lay in one another for good. Two causes. The resting curve was worked out anew on the slope, with a limit for the foot that works in jumps, so one foot leaned into the next. And each arm was shifted with its own foot only and could land behind its neighbour, where contact then held it.
- Cure, at planting: `stage(0, true)` takes the curves of even ground and each arm is turned as the skin under it turns; `carryOver` lets them begin where they grew and walks the feet to their places in small steps, in contact all the while; `part` leaves one of a pair out where the rock leaves no room, judged on the drawn line (over .18 of the radius). 0 to 3 arms a planting, mostly none.
- Test that stays: `tools/seascape/shuttest.mjs`, section "on the rock" (`GROUND=only` runs it alone, `GROUND=none` leaves it out). The grounds are in `grounds.json`, taken from the reef (seeds 1 to 3) and the bench by `groundsof.mjs`; take them anew when the rocks change. Test arms on real grounds: even ground alone had hidden this.
- A contact right beside a foot joint that is held fast was divided by a lever of next to nothing: .5 mm missing moved the free end by 83 mm in a small bench, and in a run an arm by 199 mm for one small step, of which 15 mm were seen. Old fault, also in eyb. Now the lever has a floor (`apart` in softrod.js): a joint is moved at most 3 times what is missing. First line of shuttest looks at it.
- For the next time the patterns are grown: two or three soft arms into the bare spot of feet_13 (230-400, 540-740). It cannot be done without growing anew.
- Strong sea with a hand in the arms, real grounds, 52 s, pattern of each fish seed; share of touching pairs over .15 of a radius in one another / pairs at once / longest, eyb then eye. Rods: bench 7.8 % .39 2.1 s, 1.9 % .08 1.3 s; reef 2.2 6.1 % .26 2.2 s, 1.2 % .05 1.3 s; reef 3.2 6.9 % .33 2.6 s, 1.1 % .05 .2 s. Led: bench 9.2 % .45 2.0 s, 3.4 % .23 1.2 s; reef 2.2 8.6 % .38 2.0 s, 3.8 % .25 2.5 s; reef 3.2 5.5 % .21 1.9 s, 6.6 % .48 3.3 s (the one place where eye is worse). Nearly always 112 with 133 or 146 in pattern .23.
- Fish, rods: on reef 1.2 and 2.1 one went 44 and 47 cm off (mark 42), with eyb 34 and 33 in the same runs; cause not looked for. Nearest to the eye under the mark in 2 of 6 long runs, with eyb in 1 of 6.

## A field, not a tangle (after the fourteenth look, eyf)
- Mark: `clown/order82.mjs <copy> [patterns] [seas]` (`GROUND=`, `HAND=1`): angle between the outer half of an arm and the mean of its 6 neighbours by foot, over 30 s without fish. Median eyb 16 to 18 degrees, eye 25 to 29, eyf 17 to 20. The same in still, usual and strong sea, on even ground and on the reef's rock: water and contact do not make the disorder, they smooth it a little. A hand leaves nothing behind: no difference from the run without it, neither during nor after.
- Cause: the terms in the resting curve that send each arm its own way (to the side, higher or lower, a crooked end), put in after looks 11 and 12 against the comb. Now one number, `OWN` in anemonebody.js: 1 tangle, 0 comb as in eyb, now .25. `clown/rest82.mjs` reads the resting curves alone, without growing, and is enough to choose it.
- Grown anew with it (4 min, two at a time: `clown/grow2.sh <copy>`): 11 to 20 arms of each pattern find no room, before 27 to 46; on the 13 grounds none has to be left out at planting. The list `LEAVE` named arms of the old patterns and is empty.
- The crown swings by 31 degrees in strong sea in eyb, 40 in eye, 34 in eyf (even ground). Too tame for real surge; not touched.
- eyf in strong sea with a hand (same runs as the table for eye): rods bench 1.4 % .03 .6 s, reef 2.2 and 3.2 nothing over .15; led bench 7.8 % .32 1.1 s, reef 2.2 8.0 % .35 1.3 s, reef 3.2 4.7 % .18 .9 s. Led, all three are better than eyb by share, number and length; but on both reef grounds the deepest moment is deeper (1.40 and 1.23 of a radius, eyb .72 and .76).
- Corners over 80 degrees as seen: eyb 10.0 a view, eye 9.9, eyf 8.2. Turn in all 42 degrees (eyb 45, eye 51), hooks 4.2 % (4.7, 4.2).
- Open: with the new arms a fish sometimes goes 44 to 50 cm off (mark 42), 3 of 26 runs (eye 2 of 26); never in 12 runs with eyb. Too few to tell it from chance; cause not looked for.
