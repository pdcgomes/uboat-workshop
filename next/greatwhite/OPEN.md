# Great white: where it stands (2 January 2027) and what is left

**State.** One body with a skeleton, limited muscles and water forces; it cruises, turns and snaps without separate movement modes. The bite is learned by the whole body (`tools/trainer/`, weights in `tools/trainer/great_white_bite.json`, used through `src/life/rig/learnt.js`). A whole bite takes about 1.05 s, then the shark glides. The upper jaw slides out with its gum, teeth pointing down; the open lower jaw is a broad U. Judged good enough to rest here for now; another pass follows once other animals have taught us more.

**To go on.** `bench.html#greatWhite,learntfree,5` (bite alone) or `learnt` (with a fish). Tests: `test/bite.mjs`, `test/form.mjs` in the main folder. Train: from `tools/trainer/`, `SHARK=greatWhite node train.mjs --run NAME --steps 1,2,3 --minutes 24 --workers 2 --from great_white_bite.json`; judge: `node judge.mjs FILE 2 30 -v`; hand over: `node export.mjs FILE ../../src/life/rig/learnt.js`.

**Movement, still open**
1. Moods too alike: a curious shark comes in at 2.4 m/s (wanted 1.7), a furious one at 2.9 (wanted 3.4).
2. Nose about 9 degrees down after a bite without a fish.
3. After a snap it turns on too far; a straight burst of 16 s sinks by some 10 m (hidden on the bench).
4. The tear: series of bites and head shaking, 1 to 1.4 swings a second. Not learned yet.
5. Breaking the surface: not tried with this body.
6. The limits behind the red marks are those of calm swimming; fast acts need their own.

**Form, still open**
1. The lower jaw gets broader as it opens; in nature it is as broad when shut.
2. Chin a little slim from the exact side at full gape; grey should come lower on the front of the snout; underside of the snout very full; gill slits bold.
3. Flat facets on the inner cheek close up.
4. Muscle that swells and slides under the skin, driven by the forces the body already knows.

**Later, in this order:** real prey and the run from below; blood last.

**Not measured:** frames a second of the new body on a phone.
