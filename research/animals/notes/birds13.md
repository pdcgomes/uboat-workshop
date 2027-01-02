# Seabirds, round 7: feathers and outline (S = scratchpad, F = S/fauna, D = F/birds13)
Work only in D/n/src/life/birds.js and bird_geo.js (b = before, never touch). Looks only: every line of flight code (step, pose, bones, timers) stays as it is, `node tools/bench.mjs fulmar,shearwater,petrel all 5,14` prints the same in b and n.
Read first: F/judge70/review.md (the three birds only), State at the end of F/hand/birds12.md (cost, traps), photographs F/ref and F/ref2 with fulmar, shear, petrel in the name. Since that review the fulmar and the petrel were made slimmer and the petrel's tail longer: look before you change.
In this order, the smallest change that cures each:
1 Great shearwater, upper side: back and coverts scaled, pale buff fringe .1 to .15 of each feather's length, clearly lighter than its middle, uneven, worn; wing tip and tail near black. White rump a narrow ragged U; side patch of the collar running out softly to the rear. Belly smudge brown and clearer, marks under the wing joining to one diagonal bar.
2 Fulmar and all: trailing edge of the arm a closed smooth line, only the outer 4 or 5 hand feathers apart; tail 12 to 14 broad feathers, round end, as a continuation of the body. Bill of the fulmar with feathers running on to its base, darker plates.
3 Petrel: covert feathers missing in the outer third of the wing (tip view); head and bill (too smooth, bill thick).
All fine pattern fades by pixel size, nothing shimmers. Stronger is not better: in earlier rounds strong versions lost to the old ones. Compare at the size of a phone and at 15 m, as the user sees them.
How to look: `cd D; NAMES=fulmar VIEWS=side,above ./go.sh n` -> pics/n/<bird>/<view>.png (views: below above side front head tip sky sea). export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s.
Never copy a photograph into the project. At most 16 textures in a shader, no new texture; only /* */ comments inside long one-line shader code. No AI, model or personal names in files. No more cost per pixel than now (cost2.cjs).
Before you hand over: node tools/test.mjs in n (exit 0), no browser errors, bench lines the same.
Hand over: D/pairs/<fulmar|shearwater|petrel>_<view>.b.png and .n.png for the 8 views (same pose, no text), D/j.jpg (left before, right after), "State" at the end of this file (under 20 lines). If a change is not better, leave the old one and say so. Report under 120 words. At most 50 minutes. No sub-agents.

## State (D = F/birds13)
Done, only D/n/src/life/birds.js (bird_geo.js as before). tools/test.mjs exit 0; bench lines the same in b and n; no browser errors (studio: all three; app: shearwater only).
1 Shearwater: larger feathers (`small`), broad soft buff fringes, uneven, on back and arm coverts; hand and tail near black; rump a narrower, slightly ragged U; collar runs out to the rear; belly smudge browner and clearer; marks under the wing one broken diagonal bar.
2 All: arm a closed line, notches only from the ninth hand feather outwards; tail feathers almost without teeth. Fulmar: tail fan from a point further forward, 12 feathers, rear body as broad as the tail root; brow runs down to the bill, white feathers over the bill's base, darker plates, fainter plate lines.
3 Petrel: coverts out to the wing tip; feathers and a darker eye region on the head; bill about a quarter thinner, hooked.
Cost (cost2.cjs, noise +-4 ms, medians b -> n): shearwater above 22 -> 21.5, below 28 -> 26, tip 28 -> 29; fulmar above 22 -> 23, below 27 -> 27, tip 31 -> 29; petrel above 22 -> 22, below 26 -> 24, tip 34 -> 31. No clear difference; the fulmar only two runs each.
Looked at: seeds 3, 11, 27; levels 0 to 2 (fulmar, shearwater); petrel pattering. Shimmer: NOT tested in motion; fine contrast of a still at 15 m is not above b.
Open: at 15 m the scales are gone (they fade by pixel size), only the darker hand and tail and a faint pale covert line stay.
  Close up the fringes on the wing still look a little like fish scales. Fulmar bill's upper base still meets the head at an edge, plates still light in the sun.
  Petrel wrist still a corner, its head still heavy. Dark specks where coverts meet flight feathers (all birds, as before). Grey cap at the fulmar's rear end from below (as before).
Traps: D/ed7.py writes n/birds.js from b and OVERWRITES hand edits. out/app.jpg is an old picture, out/app7.jpg is this round's.
