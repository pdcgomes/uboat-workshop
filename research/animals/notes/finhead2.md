# Fin whale, second round of the head (S = scratchpad, F = S/fauna, D = F/finhead2)
The rebuilt head won 11 of 11 blind pictures and is installed (D/b), but got only 5.5 correct, 4 alive. Read F/judge103/review.md (measures and cures) and "State" in F/hand/finhead.md. Work only in D/n: src/life/fin.js. Shared files stay. Movement stays.
Cure in this order, looking after each at our picture beside the photograph (above_1 first; tool: python3 S/overlay/over.py, trace of the last round in F/finhead/jobs):
1 Eye: opening .7 of now, a low almond, upper lid a third lower, ball touching the lids (no empty crescents), no rings in the iris, no bright ring, one small glint from the light; the round patch under it must blend out in colour and normal. (Eye near is not on any photograph: say so.)
2 Outline from above after above_1 (measure it yourself with the overlay before you move anything; the reviewer read .46 / .41 / .28 of the head's length at the corner of the mouth / half way / front quarter against our .59 / .42 / .23, and may be off by .05): narrower behind, fuller near the tip, no pinch behind the corner, no warts at the eyes. The closed tip stays.
3 Pale chevron: no comb. A bright soft patch behind the RIGHT corner of the mouth, one or two broad plumes curving up and back over the shoulder, one edge sharper, brown-violet dark between.
4 Ridge: a keel with a rounded top and broad slopes, no dark hairline, ending at the blowholes; no seam down the back. Outer ends of the blowhole lips folded, less pale paint.
5 Chin: grooves up to just behind the tip, no pit from ahead; low grooves fade instead of breaking into dashes. Fine even grain that is not stretched, a few scars, slightly warm brown.
6 Small: corner of the mouth a soft fold; stair-steps on the mouth's edge at the tip; corners in the outline of the dark jaw; the black shard left of the head from ahead.
Do not lose what won: V of the blowholes, line of the mouth, closed tip.
For looking and measuring only: no pixel goes into the project.
Limits: at most 16 textures per shader; only /* */ comments in long one-line shader code; triangles near at most +5 %, far none; start-up no slower than b +10 %; when small nothing may flicker; no AI, model or personal names in files.
Pictures: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shot.cjs n jobs.json` (jobs of the last round in D/jobs). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs exit 0; `node tools/bench.mjs finWhale all 5,14` same marks as b (2 red in both); no browser errors.
Hand over: D/pairs, same eleven views and poses as F/finhead/pairs (.b = D/b, that is .n there), D/over/above_1.jpg, D/j.jpg, "State" at the end of this file (under 20 lines, honest marks; the last review gave 1.5 and 2.5 less than the maker). Where you are not clearly better, say so. Report under 120 words. At most 60 minutes. No sub-agents.

## State (27 Dec, 23:26 UTC)
Changed: n/src/life/fin.js only; movement, shared files, textures as in b. Rebuild: `python3 w/build.py` (from b, parts in w/*.glsl, w/skin.py).
1 Eye: now drawn in the skin's own shader, so there is no patch left that could show an edge. Opening .7 of before, low almond, heavier upper lid, one glint, no rings. FROM KNOWLEDGE: no photograph shows the eye near.
2 Outline, full width / head (tip to corner of the mouth), read by hand on above_1 / before / now: quarter .27 / .24 / .26, half .40 / .40 / .40, three quarters .45 / .53 / .48, corner about .50 (left side lost in the water) / .56 / .51. Mean gap to the traced outline (1/100 of the head): right jaw 1.7 to 1.3, left lip 1.4 to .8, cheek 4.4 to 2.9.
  over.py itself says 3.3 for the jaw (before 2.4): it catches the edge between white and dark, not the outline; w/true.py measures the outline. For above_1 I replaced the flipper by the middle of the ridge as third fixed point (the animal bends its neck); that point lies nearly on the line of the other two, so "0.7 px off" proves little. Old points: jobs/over_trace_flipper.json (5.8 px; left lip 2.2 to 1.8, right jaw 1.3 to 1.0).
3 Bright patch behind the right corner, one plume up and back, dark brown tongue, second plume along the flank; left only a breath. No comb.
4 Ridge: keel with rounded top, ends at the V; no hairline, no seam down the back. Pale paint at the ends of the lips taken off.
5 Grooves worked out in the shader, up to just behind the tip, no pit, no dashes; even grain, a few scratches, slightly warm.
6 Corner of the mouth runs out softly. The black shard from ahead is the tip of the far fluke (gone when the flukes are made small): left.
Checks: test.mjs 0; bench lines same as b (2 red in both); browser errors 0; triangles 27,014 / 6,328 / 1,702 (b 27,020 / 6,664 / 1,730); start 4.3 to 4.6 s (b 4.2 to 4.7); flicker far off no more than b (6 frames, one view). Not checked: a real phone, frame rate.
Marks, mine: correct 7, alive 6. The last review gave 1.5 and 2.5 less than the maker, so expect about 5.5 to 6 and 4 to 4.5.
Not clearly better: sea_whole (little to see), blowhole (ends of the lips still flat and pale, a small nick at the point of the V), side_left (still dark and quiet).
Still weak: corner in the outline of the jaw from ahead; fine stair-steps on the mouth's edge from below; from above the patch is fainter than on above_1; in the sea it reads as one large pale spot; faint brushed rings on the upper jaw from straight ahead; ridge gap 16 to the hand line (not cured, line in doubt).
