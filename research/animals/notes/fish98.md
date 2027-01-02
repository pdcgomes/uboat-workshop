# Tuna and mackerel, short third round (S = scratchpad, F = S/fauna, D = F/fish98)
The detailed fish won all 21 blind pictures and is installed (D/b). Marks only 6 correct, 4.5 alive. Review with places and measures: F/judge97/review.md, the two lists "what still gives it away". How the fish are built and the traps: "State" in F/hand/fish93.md.
Work only in D/n: src/life/fish.js, fishnear.js (scale.js only if remora and pilot fish stay the same to the pixel). Movement and the blend from plain to detailed stay.
In this order; the first two show at every distance:
1 Tuna's breast fin: not a black board. Root half as wide, sunk in the skin with a contact shadow, right behind the gill cover, grey-blue with a lit leading edge, lying close to the flank, thin and see-through towards the edge; height checked on a true side photograph (F/ref/tuna, index.txt). In all levels.
2 Mackerel's belly: the silver goes round to the keel, fall-off over a fifth of the depth, never the colour of the water. Far off no dotted bright line under the belly; flashes keep some shade.
3 Eyes of both: no spokes, no beads, no drawn circle, no crack at the rim; two or three uneven metal rings, soft edge under one clear lid; a glint that also shows in the sea.
4 Tuna's gill cover: lower edge one smooth curve, no steps; no rings round the snout. Skin: colour of the clouds halved, the change put into shine; scars in two or three bundles, half of them gone.
5 Mackerel: jaw plate in the cheek's tone, outline halved, round corners; bars smooth-edged, joined at the ridge in a third of cases; scales at a third of their contrast; belly fins about 6 % of the body's length.
Look at photographs of living fish at the same size after each step: F/ref/tuna, F/ref/mackerel (mackerel_00 to 04 there are another species, mack_c5 is broken). Looking only, no pixel goes into the project. The green-blue light under water is wanted.
Limits: at most 16 textures per shader; only /* */ comments in long one-line shader code; triangles near at most +10 %, far none; nothing flickers from picture to picture at 3 to 25 m; no AI, model or personal names in files.
Pictures: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shotf.cjs n jobs.json` (fields: first line of the file; job files of the last round in D). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs exit 0; `node tools/bench.mjs mackerel,bluefin all 5,14` same lines as b; no browser errors.
Hand over: D/pairs in the same 21 views as F/fish93/pairs (.b = D/b, .n = now, same poses); D/j.jpg; "State" at the end of this file (under 20 lines, honest marks). Report under 120 words. At most 50 minutes. No sub-agents.

## State
Done (D/n: fish.js, fishnear.js; scale.js, movement and blend untouched):
- Tuna breast fin, all levels: foot 1.3 % of the length (was about 6), centre at half the height of the body, read off side views (in whole_side_2 the camera looks from below, there it seems higher), grey-blue, lit front edge, thin rear edge, shadow on the flank. It follows the flank when folded, still opens in a glide.
- Mackerel belly: mirror goes round to the keel; dotted line gone. Flashes capped: points over 235 in the school views 279 -> 0 (far) and 8074 -> 0 (mid).
- Eyes: no spokes, beads or crack; uneven rings; one clear lid; glint in the sea, faded out when small.
- Tuna: gill edge smooth, chin without rings, clouds at half, part of the change in shine, scars in two or three bundles.
- Mackerel: jaw plate toned down, thin mouth line, smooth bars, joined at the ridge in a third, scales at a third, belly fins 6 %, back from blue-green to yellow-green.
- test.mjs exit 0; bench 69 marks, same lines as b (2 red in both); no browser errors. Triangles near 12254 (+7.4 %) and 3150 (+9.6 %), far as before. Unrest at 3 to 25 m equal to b or lower. No new texture.
- D/pairs: 21 pairs, all taken anew with b and n in the same pose (mackerel schools now at fixed frame 960, so not the poses of fish93/pairs). D/j.jpg.
Open:
- Foot of the tuna's breast fin is faded by a fine grain, to be seen when enlarged. Eye rings of the tuna still rather round and even. A flashing mackerel is still very pale, with faint clouds.
- Mackerel: outline from ahead still has corners, faint rings on the crown; breast fin many-sided near; grey film on the tail lobes. Finlets of the tuna: dark edge still too wide.
- Plain against near mackerel at 2.1 m: flank under 5 %, but close to it in the sea. Blend not looked at in motion; time per picture and phone not measured.
Marks (own, 10 best): tuna correct 7.5, alive 6; mackerel correct 7.5, alive 6. The last blind review gave 1.5 to 2 less than my own marks.
