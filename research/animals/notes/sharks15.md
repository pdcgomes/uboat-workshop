# White shark, scalloped and smooth hammerhead: close up, one round (S = scratchpad, F = S/fauna, D = F/sharks15)
Work only in D/n (b = before, never touch): src/life/shark.js, for these three; the blue shark must stay the same to the pixel. Looks only, no movement: `node tools/bench.mjs greatWhite,scallopedHammerhead,smoothHammerhead all 5,14` prints the same in b and n.
Read first: F/judge49/review.md and F/judge46/review.md (these three), State at the end of F/hand/sharks_r9.md (traps) and of F/hand/skins13.md; sheets F/sheet/white.md, scalloped.md, smooth.md; photographs F/ref/white, scalloped, smooth, hammer_*, white_*.
Known faults, all "close up a little plain" (marks 7 for the skin):
1 All three: the skin is one even tone from near. Look at the photographs first and write down with numbers what is really there: uneven tone in patches, fine scratches and scars, the edge between back and belly (ragged in the white shark), dull satin sheen, darker fin edges, pores at the snout. Then add what the photographs show and no more.
2 White shark: snout a little shallow, teeth too even (size, tilt, gaps), a faint ring under the throat in the bite.
3 Scalloped hammerhead: eye a little small and too much in the middle of the hammer's end; a slight corner where the tail blade begins.
4 Smooth hammerhead: breast fins could be a little longer.
Measure on photographs before you change a shape, and give the numbers. The smallest change that cures; stronger is not better: strong versions lost to the old ones in blind comparisons, the last one in 8 of 9 pictures. Compare at the size of a phone.
How to look: `node shot.cjs n jobs.json` in D (all7.json shows how jobs are written; bench kinds greatWhite, scallopedHammerhead, smoothHammerhead; act bite for the mouth); shotf.cjs takes "frame" for equal poses, use it for pairs. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run.
Never copy a photograph into the project. At most 16 textures in a shader, no new texture; only /* */ comments inside long one-line shader code; fine pattern fades by pixel size, nothing shimmers. No AI, model or personal names in files.
Before you hand over: node tools/test.mjs in n (exit 0), no browser errors, bench lines the same.
Hand over: D/pairs/<white|scalloped|smooth>_<view>.b.png and .n.png (6 to 8 views each, two of them in the sea, same pose, no text), D/j.jpg (left before, right after), "State" at the end of this file (under 20 lines: done, open, traps, honest marks of your own). If a change is not better, leave the old one and say so. Report under 120 words. At most 50 minutes. No sub-agents.

# State
File: the three sharks live in src/life/sharks.js, not in shark.js (blue shark and shared code). Only sharks.js was changed.
Measured first. Unevenness of the grey (spread of brightness at .0015-.004 / .004-.010 / .010-.025 L): white, photographs .046-.098 / .057-.148 / .065-.256 (water light and picture noise are in it), ours .023 / .023 / .035, now .030 / .029 / .038; scalloped, photographs .05-.06 / .07-.08 / .14-.19, ours .012 / .017 / .029, now .026 / .030 / .032. Back even, lower flank blotched and browner, small dark specks in loose groups.
Scratches, ragged border, sheen, dark fin edges and snout pores were there already and looked right: left alone.
Done, all three: blotches and specks on the lower flank; on the hammers a few specks on cheek and throat too.
Done, white: snout deeper below, depth at the nostril / eye to tip .655 -> .70 (from the outline; photograph .73); upper teeth unequal in height, breadth, tilt and gap; folds of the bite end before the middle of the throat, chin darker downwards.
Done, scalloped: eye r .0045 -> .0051 and .0014 higher; tail blade starts in a round on the stalk, above and below.
Done, smooth: breast fin .052 -> .059 L below the belly (worked out from the outline; photograph whole_side_1 about .061).
Checked: test.mjs exit 0; no browser errors; bench 5,14 same lines (243 marks, 0 red); blue shark, 2 views, 0 pixels different; seed 14 looked at once each. Poses of all 23 pairs equal by number.
Open: white, bite: the ring is quieter but NOT gone; what is left is the edge of the chin in the shape itself, seen from ahead and below; curing it means changing the bite. Scalloped eye still below the upper rim; its end-on size .16 of the lobe (before .145), photograph .23 (seen aslant). Smooth has the same tail corner as the scalloped had: not named, left.
Not checked: moving pictures (shimmer), middle and far versions, a real phone, blind comparison.
Traps: in sea light the water level eases by the real clock; pictures after .9 s differ between two runs of the SAME tree. Give sea jobs "wait":5000, then b equals b to the pixel. All poses are frame 0 (straight body). More than 6 pictures a run can pass 113 s.
Tools in D: e.py (every change as a replacement on b), all.json + mkf.py (views at the frame of b), sea.json, tone.py (unevenness), pp.py (pairs).
Own marks (before > after): white 7 > 7.5, scalloped 7 > 7.5, smooth 7 > 7.5 (skin near); at the size of a phone the whole-animal views gain hardly anything.
