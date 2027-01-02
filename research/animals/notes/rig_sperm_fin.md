# Order: skeletons for the sperm whale and the fin whale (first round)

Goal: `spermWhale` and `finWhale` as kinds of the skeleton, able to cruise, breathe at the surface and dive, moving like the real animals. The user called the old ones stiff; the humpback and pilot whale on the skeleton he finds much better.

Read first (short): hand/rig.md, VERIFY.md, COST.md, sheet/ (sperm, fin), src/life/rig/kinds.js (pilotWhale is the simplest full example), src/life/norms.js, src/bench/source.js (how the rig drives a skin: readSpine), src/life/{sperm,fin,cetacean}.js (body outline, joints of the present skin).

Start: copy verify/rig_r13i (= live) to verify/rig_s1 and work ONLY there and in F/r14w (your tools, a copy of the project if you need one). Never edit uboat. humpback and pilotWhale must stay the same to the last digit (bench before and after).

What to build
1. Two kinds, outline from the present bodies, every value with a source or marked "estimate". Prefer values, not code; new code only behind a value that the other kinds do not have.
2. Sperm whale: a third of the length is a stiff head; bending starts behind it. Slow beat (about .15 to .3 a second, look it up in the sheet), rises level, blows forward and to the left, lies in the surface between blows, breathes many times; dives with a strong bend of the back and the flukes straight up.
3. Fin whale: long and slender, the stiffest forward part, small amplitude, quick in cruise (3 to 5 m/s for travel, slower is fine), snout and blowhole first, long roll of the back, the back fin shows after the blow; high arch before a dive, flukes stay UNDER water.
4. Join it to the bench: acts cruise, breathe, flukes (sperm) or dive (fin), `#spermWhale,breathe,rig`. If src/bench needs a line, put it in your copy and list it.

Measures (all without a browser)
- node tools/bench.mjs with the rig folder (see r12b/bench.mjs, RIG=dir), seeds 5,9,14,23,31,2,7,40. The present animals: how many red without the rig is your yardstick, better is wanted.
- r12w/still.mjs (rises without a working tail: 0 s wanted), r12b/roll.mjs, r12w/{robust,frozen,chk}.mjs, for both kinds.
- compare.mjs breathe|cruise <kind> if verify/traces has real animals of the kind; if not, say so, and mark 3 to 5 points in photographs or films listed in ref/ or sheet/ if that is quick.
- Smoothness: no jump of any joint above what the muscle can do; every change of act without a step.
Look at your own result as strips (verify/strips.py, now with `--above 1` for a second view from above: strokes made while rolled do not show from the side; compare.mjs needs --above).

Limits: at most 70 minutes; no browser; at most 2 processes at a time (4 cores are shared); foreground commands under 110 s. Small parameter searches over whole runs work well (xargs -P 2). Stop when a change moves the marks by less than one.

Hand in: hand/rig_s1.md (at most 60 lines: state, values with sources, marks before and after, what is still wrong, most visible first), folder verify/rig_s1, strips breathe and dive for both kinds in F/r14w/*.jpg. No names of people or tools in code comments.
