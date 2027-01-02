# The skeleton (rig): hand-over, round 13 (order hand/rig_r13.md, blind review judge29/review.md; base = verify/rig_r12b = LIVE)

## Where things are
- LIVE is untouched: `src/life/rig/{rig,kinds,measure}.js` = verify/rig_r12b.
- verify/rig_r13: round 13. measure.js is that of rig_r12b byte for byte: no range changed. No skin file changed (r13w/skin is empty).
  To put it live: `cp S/fauna/verify/rig_r13/{rig,kinds}.js src/life/rig/`.
- Picture rig/r13_leap.jpg (r13w/strip13.sh): base over round 13, 12.1 m animal (the one the review saw) every .5 s, then every .15 s from 2.7 s before the hit to 1.5 s after, then the 14 m animal every .15 s. Rows are stacked, not side by side.
- Work folder r13w (r13 = handed in, r12b = base, r13_try = the trials not taken). Before: hand/old/rig_r12.md (state, causes, tools of round 12), rig_r11.md ...

## What changed: the flipper only (order, point 2)
- `flippers.shoulder.rest: 62` (guess): the flipper that stands up in the air while the animal lies on its side, once let go (`limp`, `fell`), falls back to 62 degrees of sweep.
  Measured over 8 adults (r13w/airw.mjs): 31 to 47 degrees off the body from the start of the fall to the hit (base 88 to 91), then laid flat by `fold` as before, without a step.
  The flipper on the side of the water is held out as in the base: laid back as well, the roll ran on to 134 degrees and the leap lost 4 marks (tried, r13w/out1).
- `flippers.hand` (all values guesses): the outer third is a joint of its own without muscle, giving across the face of the blade to water and inertia. It goes to the skin through the bend of the tip
  (`F[sd*4+3]`, uF.w), so no bone and no shader were needed. Measured: 15 to 25 degrees as the flippers swing out on leaving, 10 to 20 on the flipper that meets the water first, under 2 on the one in the air: in the air nothing bends it.
  What the hand does to the arm in return is left out. Pilot whale has neither value: its numbers are the same to the last digit of the bench.
- A lag of the tip in the plane of the blade (as it is swept back) is not built. The humpback skin has the channel already (uG[fin].x in life/humpback.js FIN), but src/bench/source.js readSpine zeroes G for the rig:
  it needs rig.js (write f.G in frame()), kinds.js and that one line of src/bench/source.js; no other animal reads uG.
- Seen once in the browser (r13w/shots13, copy of the project with the round 13 rig, hash humpback,leap,rig,water): no flipper standing up at .6 and .2 s before the hit. Sign and size of the hand's bend in the skin were not looked at closely.

## Not changed, with what was found
1. The air (order, point 1): NOT mended. Measured (airw.mjs: snout-to-notch line over .4 s): 6 of 8 adults go over at 47 to 54 degrees/s, begin .58 to .78 s after the snout leaves, meet the water with the fore body 11 to 15 up and are level .37 to .53 s later.
   The leap the review saw (12.1 m, seed 23) is the one in eight that comes 93 % out: stands from .8 to 1.3 s, then 70 degrees/s, fore body 7 up at the touch, level .22 s later. A second (seed 40) begins at 1.0 s.
   - Cause of both (aim.mjs, torq.mjs): the timing of the last stroke. The stock should end a downstroke with .55 out (`aimAt`); in these two it ends with .14 and .83 out. A stroke a little ahead is hurried round the rest of the turn, which it cannot reach.
   - What the animal wants in the air hardly moves the turning: quick, calm, calmL, take, over, down, land, landAt, arch, archAir, stock, air each changed the fastest turning by 0 to 3 degrees/s; tip .5 by 4 (and the fore body then meets the water 15 to 20 up).
   - Tried and dropped, each for marks: leaving a stroke that is up to a quarter turn ahead alone (seed 23: 57 degrees/s, 13 up, level .42 s later; but that leap then comes 83 % out, compare.mjs leap 5 to 6 faults against 3, bench +1);
     no new half stroke with over half of it out (64 degrees/s; compare 4 faults, bench +1 to 2); `aimAt` .45 and .35 (the topple begins .1 and .25 s sooner: it begins when the last downstroke ends; bench +2 to 3, fastest turning +1 to 5).
   - So the high leap and its hard topple come from the same mistimed stroke. Needs a search of the run and the air together (as r11w/opt.mjs rC), not one value.
2. Flukes at the landing (point 3): the roll at contact is right, nothing tried on it. In giles_a to c the animal lies on its side (95 to 100; ours 73 to 98 at the first touch, 88 to 117 when the chest is under);
   the one upright fluke of giles_d IS the upper lobe of a rolled tail. Ours has it too (r13w/fluke.mjs): upper tip 1.8 to 2.2 m (.15 to .16 L) out as the chest goes under, over .1 L for .2 to .45 s more, gone after .8 s.
   Real: .25 L at .27 s after the trunk meets the water, nothing at .73 s. Ours is .1 L lower. Five trials on what it wants after the hit (dive, hushFor, snap, stock, land) moved it by .02 L at most and cost 2 to 8 marks: dropped, as round 12 found.

## Checks (verify/rig_r13; outputs r13w/out)
- Long bench, 8 adults: humpback 17 red (cruise 0, breathe 0, dive 1, leap 14, flukes 2), pilot whale 1: the same marks as the base run again today (r13w/base).
- compare.mjs seeds 5 14 23: leap 3 faults (worst 2.3, the same three), breathe 0, cruise 0 (verify/out/leap_rig_r13.json, breathe_rig_r13.json, cruise_rig_r13.json).
- r12w/still.mjs: 0 s over in run, after and breathe (longest quiet .25 / .40 / .52 s). r12b/roll.mjs: stall .07 s, longest .8, as base. robust.mjs: 42 leaps, none stuck, all blow. frozen.mjs 0. chk.mjs 1 bad, as base. tools/test.mjs 27 ok.

## Still wrong, first first
- Point 1 of the order, all of it (above). Point 3: the fluke stands .15 L, not .25.
- The flipper: 31 to 47 off the body, the real one 20 to 30 (giles); straight in the air; the flipper on the side of the water still stands 90 degrees off under the surface.
- All of round 12's list stands (hand/old/rig_r12.md).

## Tools new in round 13 (r13w)
airw.mjs (the air by the tenth: turning, fore body, flippers; last line the summary), sum.sh (the same over 8 adults, with trial values), torq.mjs (the water's turning moment by fore body, stock, flukes; buoyancy is not in it),
aim.mjs (timing of the strokes of the run), fluke.mjs (flukes at the landing), dump13.mjs + strip13.py + strip13.sh (picture, flipper as arm and hand), checks.sh (every check, two at a time, about 2 minutes).
