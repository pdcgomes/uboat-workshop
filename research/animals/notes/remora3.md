# Remora and pilot fish, round 3 (short round: shape and skin of the heads, nothing else)
Read first: hand/remora2.md ("State after round 2": files, traps) and judge56/review.md. Work only in fauna/remora3/n (b = before, do not touch). Tools copied from round 2 are in remora3/ (paths inside may still say remora2: change them).
Three faults, in this order, each with the smallest change that cures it:
1. Pilot fish head: rows of white dots gone (fine irregular glitter at most, not in rows); mouth line slants 25 to 35 degrees down toward the back (now about 10), small, not a frown from the front.
2. Pilot fish body: the pale gaps between the bars on the BACK about .6 as bright as on the flank (now .87), blue-grey; flank silvery with a soft moving sheen, not chalk.
3. Remora: snout a flat wedge seen from side and front, lower jaw .015 to .02 of the length ahead of the upper; disc wall at most .10 of the head's depth (now .18), the disc grows out of the head, not a cap; skin matt.
4. Great white only: of its 0 to 3 pilot fish at most one before the snout, the others over the back or by the breast fins.
Checks: node tools/test.mjs; node tools/bench.mjs all all 5 (22 red before; every other animal unchanged). Pictures: same views as pairs/ for the heads, side and one with each shark. IMPORTANT: no letter or word in the pictures that tells which version it is (the frame labels of the strips did).
Hand over: remora3/pairs/<view>.b.png and .n.png, j.jpg, "State after round 3" at the end of this file (under 20 lines). Report under 100 words. At most 45 minutes. One browser at a time. No sub-agents.

## State after round 3
**Done** (only `n/src/life/remora.js` changed; b = before)
- Pilot fish head: the grid of dots is gone, a faint glitter from two layers of noise is left on the head only. Mouth slants about 29 degrees, ends at .04 of the length; seen from ahead its corners fade, so it reads as a short level line. The seam down the middle of the snout is gone.
- Pilot fish body: gaps on the back .62 to .68 as bright as on the flank, the foremost behind the head .86 (before .90 to 1.02 by the same measure, `gap.py` on p_side; the reviewer's .87 was measured another way). Flank darker as paint and more of a mirror, with broad soft waves in the skin so that the gleam shifts.
- Remora: disc and head slope down to a flat wedge, lower jaw .017 of the length ahead of the upper. Disc wall .07 to .10 of the head's depth, .108 at its front end (before .12 to .195, `wall.mjs`); its rim runs out into the head. Skin matt.
- Great white: one place at most before the snout, the others over the back, behind the back fin or under the breast fins.
**Checks**: `tools/test.mjs` exit 0; `bench all all 5`: 22 red before and after, every line the same. Company at 7 seeds: disc off the skin at most .20 cm (limit .3). Great white, 18 seeds: pilot fish 3.8 cm or more from skin and fins.
**Open**
- Two pilot fish before the great white's snout for 3 % of the time at seed 63 (one wanders forward); at most one at the other nine seeds looked at (`ahead.mjs`).
- The moving gleam was seen in stills only, not on film. Under the grey studio light the flank still looks more pale than silvery; at sea it gleams.
- From straight ahead the pilot fish's near mouth corner still dips a little, and the remora's disc still shows as a raised rim.
- Not judged by an outside eye.
**Files** `remora3/`: pairs/ (13 views), j.jpg (each pair: before left, after right), jobs.json (fixed time 3 s, so both show the same tail beat), gap.py, wall.mjs, ahead.mjs, least.mjs. No words in the pictures; strip2.py now writes only the second.
