# The fish of the reef: notes (sixth round: small turns, branches)

The state of this round is `work_f4/` (before it: `work_f4c/`; before the fifth: `work_f4b/`; before the fourth: `work_q0/`); `work/` below stands for it.

Pages: `work/reef.html` (fish on; `?fish=0` off; button Fish) and the bench `work/fish.html` (17 kinds, number, Frighten, Follow, Slow, Diver, White, Numbers).
Tests, from `work/`:
- `node --single-threaded --max-semi-space-size=128 tools/seascape/fishtest.mjs [seeds] [seconds]`: plain numbers, no browser, about a minute; give it 60 s or more. The two switches keep the clean-up of memory out of the times. `WHERE=1` names each fish inside something and each place with few fish, `SLOW=1` the slowest pictures, `GROUND=roofed_room` another ground, `RAISED=3` fewer grown reefs than the usual 40.
- `node tools/seascape/fishpagetest.mjs [wasm|nowasm]`: bench and reef at phone size, every button, budget of fish and anemones.
- `node tools/seascape/reeftest.mjs`: the test of the reef, with fish on.
- `node tools/seascape/fishshot.mjs still|strip|film|reef ...`: pictures. Results of this round: `fishshots4/` (`<kind>_strip.jpg`, `way_0` to `way_7`, `films/`); of the ones before: `fishshots3/`, `fishshots2/`. In a strip the last five pictures are now 1, 4, 8, 13 and 19 s after the fright, so that the coming back is seen; before they were 1 s apart. For kinds that hide in coral the strip and the film wait 25 s first and then follow the highest calm fish.

## What is what (work/src/seascape)
- `cards/fish_*.json`: the kinds. Outline, fins, colours, pace, ways, fears, marks (`check`), where each number is from (`src`), what is guessed (`guesses`).
- `fishform.js`: a body from a card, four levels (2096, 1078, 108, 12 triangles; the first only for the nearest six). `fishpaint.js`: a worker that paints the side pictures. `fishskin.js`: one material for all kinds; near by it adds scale edges, fin rays, a pupil that turns, a jaw that drops, gills that open.
- `shoal.js`: the minds. Four ways to live: hover over a home, stream along a line, visit places one by one, sit on rock with a hole to vanish into.
- `fishrock.js`: new. A worker that looks at the drawn faces of rock and corals once for each reef (1 to 3 s): a finer picture of what is solid, and points on rock and coral where fish may sit or feed. `fishroom.js`: the sums for it. Without it the fish fall back on the coarse grid.
  To take the fish to another page: anemone, fishcast, fishform, fishpaint, fishrock, fishroom, fishskin, fishview and shoal (.js) and all `cards/fish_*.json`. Tried with the older reef of the live page.
- `anemone.js`: new. Anemones of 220 arms in one call; arms bend with the swell and away from fish and diver.
- `fishcast.js`: who lives where. `fishview.js`: drawing. `fishbench.js`: the bench.

Hook in `reefpage.js`: as in the first round. The page now calls `clearWay(); fishes()` (the fish no longer wait for the way). State before the second round: `work_f1/`, before the third: `work_f2/`.

## New in the sixth round
- **The "flash" of the snappers** (strip, picture 18) is no fault of the drawing. The strip leaves 2 s between pictures 17 and 18. In that time the school, frightened towards the eye and so seen from the front, comes from 2.7 to 1.9 m and turns side-on together. Followed in steps of .1 s, the mean length on the picture grows from 31 to 92 thousandths of the distance without a jump; the eye and the fishes' lengths stay the same. The brighter flank is the side view. `fishshots6/snapper_tenths.jpg` shows it.
- The page test now follows every drawn fish of all 17 kinds for 60 s, 30 with the eye still, 30 with it going round: length, place, drawn once. It also compares the length of a fish in its four levels (at most .6 in 100 apart). It looks at the numbers handed to the drawing, not at pixels.
- **Jerks far off.** Beyond 11 m a fish moves only every third picture; fleeing fusiliers went 18 cm at a time. A file in flight now moves in every picture; for all kinds it made some flights turn too far (246 degrees), so the others stay as they were.
- **Turns.** A small fish may turn faster than 35 degrees a second only as fast as its way forward allows (curve at least .34 lengths, at most 160 degrees a second when calm). Largest bend .6 when calm, .72 in flight (before: .85 and .9).
- **Nose up and down**: at most 40 degrees a second when calm, 80 at a bite; the surgeon always 40 (`swim.nod`). Steepest: surgeon 30, humbug 25 degrees.
- **Branches.** `Twigs` (`fishroom.js`) holds how far the next branch is, in cells of 2 cm, only where staghorn stands. Head, middle and tail of a small fish are pushed clear of it; hiding places lie between the branches. The push is soft, so a fish in flight can still brush one.

**Measured** (one seed, 30 s, before and after). A point of a branch inside a body: chromis .28 to .12 in 100 looks when calm, 1.79 to .65 in flight or hiding; humbug .04 to .03 and .67 to .23. Turns on the spot 0. Radius in the middle: chromis .60, anthias .64 lengths (3 seeds, 60 s). Page test (both ways): 42,456 triangles and 5 calls at most.
**Missed**: page test: one fusilier in flight, 19 m off, still goes 13 cm in one picture (mark 10; before 18); cause not found. Fish in flight still touch branches at times. Chromis fright .9 m/s through the group (mark 1); speed .1 s after the start .76 (mark .8); glassfish leave within 45 degrees (mark 35); thinking 2.2 to 2.4 ms, worst hundredth 13 to 14 ms on a machine with a load of 13 on 4 cores. The long number test was not run again after the very last change (fusiliers only).
## New in the fifth round
- **Turns.** The body bends first and the heading follows about .05 s later (`rf` is the bend, `w` the turn it makes). In a turn the fish swims round a small curve and goes on out of it for half a second; the outer side fin opens, the tail pushes. A fish that hovers only trims its heading: 35 degrees a second at most, by its side fins. Those that cruise (wrasse, parrot, butterfly, surgeon, fusilier) turn in long curves: up to 70 degrees a second for a small change of heading, 120 for a real turn; films of real reefs gave 40 to 90.
- **Fright of those that hide in coral.** Each starts up to .9 s after the first, and about four in ten go only down to the edge and stay in sight, unless the diver is nearer than .9 m. The first come out after 2 s, the last after 10 to 14.
- **Snapper** yellow with four thin blue stripes and a white belly. **Lemon** fainter scales. **Grouper** slimmer snout, dark mouth line, pale lower jaw. **Wrasse** tail a crescent.
- **Parrot, wrasse, surgeon** row with the side fins up to a higher speed before the tail helps, with a small rise and fall (`swim.heave`).
- **Pictures** in `fishshots5/`: `films/<kind>_film.jpg` from the side and `<kind>_above.jpg` from above, .8 m away, the eye standing still, beginning where the fish begins to turn (`fishshot.mjs film|above`). In the strips the last five pictures are now .5, 1.1, 3, 6 and 13 s after the fright.

**Measured** (5 seeds, 60 s, 40 grown reefs, 01:23, 29 December, UTC). The bend .03 s before the turn agrees with the turn rate: correlation at least .97 for every kind; the best lead is .05 s. Of 110,206 turns .5 in 100 are on the spot (curve under .12 lengths). Radius of the curve in the middle case .31 to .56 lengths, fusilier 1.39: **wider than the .15 to .4 that was asked** for most kinds. Home 99.6 in 100 or more; chromis 92 and anthias 90 in 100 within .5 m of rock or coral; no error on the grown reefs; both page tests met.
**Missed**: speed .1 s after a fright .78 (mark .8); glassfish together again after 5.4 s (mark 4); thinking 2.1 ms, worst hundredth 14 ms, on a machine three times overloaded (1.6 and 3.7 ms in a run of the round when it was quieter). Longest step 11.3 cm (mark 10), an anthias in hiding: mended afterwards (hidden fish swim at most 1.2 m a second) and seen again only in a short run of 3 seeds: 9.1 cm, but there glassfish left within 44 degrees (mark 35) and met again after 6 s. The page tests, the strips and `way_0` to `way_7` are from before that last mend.
Colours are still from general knowledge, not from photographs. In deep shade the grouper is a dark oval from 2 m; its face shows from near.

## New in the fourth round
- **The crash** (`reading 'out'` in `Shoals.stand`). No reef without places was the cause: the place of the camera had become "not a number", and with it every fish. It comes from `diver.js`, in the sweep of the eye after the body, about 320 s into random moves (field `e`; the body `b` was still sound). The line itself is not found; that file belongs to other work and was not changed. **It must be mended there**, or the picture stays empty although the fish no longer fail. The fish are safe now: a broken eye counts as no eye; a kind without places is left out; a visitor without a next place swims on and looks again; a fish that fails is put back at its home and named once in the log (`faults`); if the whole step fails, the picture goes on, and after 30 failures in all the fish are taken away.
- **Spinning.** Nothing limited how far or how often a fish turned, and each bite could lie in any direction. It was already so in round two. Now `govern` ends a turn at about 85 degrees (150 in the first half second of a flight) and then holds the fish nearly straight for 1 to 2 s. Bites lie mostly ahead. The body bends at most half as much.
- **Home.** `live.range` on a card (m): towards this edge a fish loses its wish to go on outward, beyond it it is drawn back. They come out of the coral one by one, 3 to 20 s after a fright.
- **Humbugs** hover higher over the tips, in a flatter group; twice as many groups.
- **Glassfish and chromis**: base colours, eye and clear fins of round one again. The net of dots came from the fin rays (`rays: 0` on a card switches them off).
- **Faces**: coloured ring of the eye half as wide, one dark mouth line (`mouth`: its length), scales half as large and fainter, for all kinds.
- **More and lower**: lemon 130, jewel 104, humbug groups 10 (chromis groups 10 instead of 11). After the diver's judgement ("fish hang high, rock and holes almost empty") chromis and anthias were set lower and flatter still, and jewels stand 5 cm before the mouth of a hole instead of 10. At most 1,850 fish.

## New in the third round
- **Look.** Butterfly, chromis, fusilier and glassfish have the paint of the first round again, with the newer fins. Glassfish are drawn solid all over; that they are glassy is now only a matter of light, so there is no dot screen and no cut. 370 to 470 of them in two schools.
- **Snapper** four fifths as high, with a pointed snout; **fusilier** .73 as high; **blenny** a third thinner; **goby** two back fins; **jewel** many small dots; **cleaner** blue on the outer quarters of the tail.
- **Fins.** Back and belly fins run on to just before the tail, taper over the last fifth, and their root sits in the body. Pelvic fins are small triangles. Side fins are a half clear film in the colour of the flank.
- **Fright of schools.** One way for all, away from the diver and towards free water; each keeps within 30 degrees of it. They hurry back after about a second. Chromis and anthias still drop into the coral.
- **The eye.** Fish turn off early; a soft ball of .4 m round the eye (.2 for anemonefish) keeps the nearest point of their body out.
- **Room.** No two bodies nearer than .3 of their lengths together; stronger in groups under 6.
- **Cleaners** work 1.4 cm from the skin, each on its own side, moving by their side fins. Before, they pushed their client about and swam after it: a client now really hangs still.
- **Nose down** at most 40 degrees outside a bite.
- **More small fish**: lemon 96, jewel 42, goby 44, blenny 28, wrasse 26 (together 236, before 134). Goby and blenny get their homes within about 2 m of the way.
- **Putting the fish down** is done in slices, so that the picture does not stop for a second as it did before. If another reef is asked for meanwhile, the old work is dropped.
- **Anemone**: 220 arms instead of 170, a sixth thinner.

## New in the second round
- Loners close to the rock: moon wrasse (always on the move), lemon and jewel damsels (each with its own patch, they chase others off), small gobies and two-coloured blennies (sit, turn the head, hop, vanish within 30 cm, look out again), two stations with a pair of cleaner wrasses: a passing fish hangs still and is cleaned for 14 to 30 s. Homes are given where the way sees fewest fish so far; the same seed gives the same homes.
- Three anemones with 3 to 5 anemonefish each. They come towards the diver.
- Two powder-blue surgeonfish, 38 to 52 blue-striped snappers beside one head, one coral grouper under the roof of the glassfish: their curtain opens round it.
- A fright is seen, not only caught from the neighbour; a fish whose hole is blocked takes another.

## New words on a card
`home`: station, patch, seat, anemone, beside, lair, roam. `live`: `pass` (share of places it swims past), `arc`, `beside` (how near a partner feeds), `guard` (how far it defends), `bold` (comes to the diver), `cleaned`, `flow` (share of the current it feels), `close` (how near to rock), `wait`, `stay`, `lift`, `prop` for those that sit. `swim.burst`: how much quicker in fright. `forms`: `shine`, `plates` (strength of scales), `small: low`. Paint: `dots` (the fourth number: how far they are strewn), `rep`. Fins: `short` (does not run on to the tail), `as: drawn` (pelvic fins keep the points of the card).

## A new kind
1. Copy the card whose way of life is nearest; change numbers; say for each where it is from.
2. Put its name into `FISH` in `fishcast.js`. The bench then has it.
3. On the reef it needs a home: a line in `peopleReef`, by the name of the kind. This is the one place that is not only a card. The bench needs one in `benchHomes` if the home is of a new sort.
At most 24 body forms (`MOST` in fishskin.js) and 1,850 fish (`most` in shoal.js, `ROOM` in fishview.js).

## Measured
A: the full run, 5 seeds, 60 s each, frights at 10 and 35 s, a diver from 45 s, 40 grown reefs; ended 00:37, 29 December, UTC. After it only heights, numbers and the place of the jewels were changed. B: those last changes, 2 seeds and 3 grown reefs, 00:47. **The full run was not repeated after B.** The machine was two to three times overloaded in both.

| Mark | A | B |
|---|---|---|
| Fish on the reef | about 1,600 to 1,665 | 1,618 and 1,677 |
| Grown reefs and 9 poor ones without an error | 40 | 3 |
| Turning within 1.2 s: over 120 degrees (mark 1 in 100) | .02; most 178 (goby, a hop), swimmers 102 | .02; 176 and 102 |
| The same in a flight, at most | 179 | 176 |
| In range of home, in 100 looks (mark 95) | 99.4 or more | 97.8 (clown), others 99.3 or more |
| Within .5 m of rock or coral, in 100 | chromis 64, anthias 88 | chromis 97, anthias 94 |
| Humbug nearer than half a length to a branch, in 100 | .69 | .40 |
| Inside drawn rock or coral, in 1,000 looks (mark 1) | .63 | .63 |
| Inside while in flight or hidden (mark 60 a seed) | **333 in 5 seeds, missed** (two frights now, one before) | 99 in 2 |
| Speed .1 s after a fright (mark .8) | .80 | **.74, missed** |
| Glassfish together again after a diver (mark 4 s) | 1.0 s | **4.2 s, missed**; small groups take 5 to 6 s |
| Thinking, under 2 ms | **1.84, worst seed 2.09** | **2.6 beside other work**; alone 2.0 to 2.4, the state before this round 1.6 to 1.8 beside it |
| Worst hundredth of single pictures, under 4 ms | **16.7 ms** (3.3 ms in a run 12 minutes before) | **5.9 ms** |
| Triangles and calls, fish and anemones | at most 41,640 and 5 | page test with WebAssembly met |

The spread of a flight is not measured for chromis and anthias, which drop into the coral. The space between fish is measured from middle to middle, among fish of one group only.

Marks in the test that are softer than the order: hidden in 2 s instead of 1.5, for nine in ten instead of all; 3 in 100 places with few fish and 1 in 100 with none beside, instead of no place; 1 in 1,000 looks inside something, instead of never. Fish in flight or hidden are counted apart. Open branches and fans are not looked at. The time for single pictures is that of 99 in 100.

The reef under the fish is still being changed by others. With each new reef the count of places with few fish moves by about ten. Run the test again when the reef is final.

The test measures against marks, and many marks are guesses. "All marks met" says that the fish do what the cards say, not that the cards are right.

## Compared with photographs
Only the seven kinds of the first round (not the anthias) were set beside photographs. **The ten new kinds and the anemone are drawn from general knowledge: outline, colours and sizes are guesses until somebody holds a photograph beside them.**

## Faults that remain
- **Thinking costs about a sixth more than before** and touches the 2 ms mark. Not followed up; fewer chromis would be the quickest cure.
- After a flight a fish may not turn for 1 to 2 s; that is why small groups of glassfish close up late.
- That a fish swims nearly straight after a turn is built in and seen in the films, but no test of its own measures it.
- **Not tried on a real phone.** The machine here has no graphics chip, so pictures a second mean nothing. The times for thinking are of this machine.
- The order asks that all are hidden 1.5 s after a fright. Nine in ten make it in the middle case; single groups need up to 3 s.
- The order asks for no place with fewer than 5 fish in sight. In the narrow picture of an upright phone 2 to 3 in 100 places show only 0 to 4: a wall or a coral fills the picture there. In nearly all of them 5 or more are within 2 m, to the side or behind.
- The breast fins show most in white light; the view of the fusilier's tail from above was changed but only judged from strips.
- **The fish are not proved to be there within 3 s after the reef stands.** Measured in the browser with Swim tapped early: 4.9 s, and 4.6 s without; before the reef's way and its solid grid are known the fish cannot start. The machine was then about three times overloaded by other work and has no graphics chip. The fish's own work is about 2 s (1 s in a worker, 1 s in slices). On a quiet machine or a phone it was not tried. Try again with `fishref/early.mjs <folder of the pages>`.
- No strip shows a cleaner at work on a client; only the numbers do.
- On every ground the same kinds are put down, in the cave (`roofed_room`) too. It runs there without errors, but half of its places show fewer than 5 fish. The card of a ground should one day say who lives there.
- The finer picture of the rock has cells of 10 cm: a snout may touch.
- Goby and blenny are 3 to 7 cm long: they are there beside the way, but not to be made out in the pictures `way_0` to `way_7`. `way_1` and `way_2` still look thin near the rock (three to four fish to be seen).
- `way_3`: the glassfish swim at the edge of the shade, partly in front of bright sand. The place was not changed.
- The tips of the anemone's arms look six-sided from very near.
- The strip of the snapper shows the school closing over 1 to 2 s, but its last pictures are small: judge the fright on the page.
- No shadows of fish on the ground. No food to be seen in the water.
- The strength of the current for the fish (7 cm a second) is a guess.
