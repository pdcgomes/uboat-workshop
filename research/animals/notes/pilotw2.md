# Long-finned pilot whale: the head made of flesh (S = scratchpad, F = S/fauna, D = F/pilotw2)
Globicephala melas. The user zooms in close: "quite unrealistic and obviously 3d rendered". A strict review gave the head 5 of 10 for "alive": read "Pilot whale" and "Across all" in F/alive/review.md. The same fault (a face drawn on a smooth shell) has been cured on remora, pilot fish, tuna with real overlapping parts, an eye in a socket and soft swellings.
Work only in D/n (D/b = before, never touch): src/life/pilot.js, and shared parts only if every other whale stays the same to the pixel (then better a function of your own in pilot.js). src/life/face.js is a set of shared parts from the great white; how to use it: "State" in F/hand/face1.md. It is being changed by somebody else: import from it only if you need no change in it, else copy the function into pilot.js. Movement stays.
1 Lips: pale rounded lip 2 to 3 % of the head thick, short upper beak pushing out under a deep crease below the melon, mouth line that bends and drops at the corner, folds behind it; from ahead too. No light thread along the seam.
2 Eye: found at once: ball in a socket, lit lid fold above, hollow round it, dark field in front, wet point only from the light.
3 Melon and skin: the shine cut up by fine wrinkles (.3 to 1 % of the head, along the body) and peeling skin into many small islands; grey-blue where the sky reflects, brown below; a few round marks and scratches; uneven, quiet. Swellings: melon not a perfect ball, a slight neck, blowhole with a fleshy rim.
4 Throat patch an anchor with soft uneven edges and a dark point running in from the chin, not a half disc; saddle behind the back fin and stripe behind the eye soft.
Photographs: F/ref/pilot (index.txt), first head_side_1, head_front_1, head_front_2, head_below_1. Compare from the same angle at the same size after every step; follow what several photographs share, do not work from numbers alone: cure one view and you may spoil another, so look at side, three-quarters, ahead and below each time. For looking and measuring only. Two free photographs may be a source of pixels: F/skinsrc/img/pilot_1 (whose: F/skinsrc/sources.md); only if really needed.
The green-blue light under water is wanted. When small nothing may flicker; bulls, cows and calves share the skin.
Limits: at most 16 textures per shader; only /* */ comments in long one-line shader code; triangles near at most +25 %, far none; start-up at most +20 % (skins are baked at load: avoid working the relief out many times per point; F/face2/n/src/life/shark.js bakeInSteps shows how); no AI, model or personal names in files.
Pictures: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shotf.cjs n jobs.json` (fields: first line of shot.cjs; kind pilotWhale; "wait":5000 in sea light; "frame" for equal poses). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs exit 0; `node tools/bench.mjs pilotWhale,finWhale,dolphin all 5,14` same lines as b; no browser errors.
Hand over: D/pairs/<view>.b.png and .n.png, 1440 wide, same poses: side, threequarter, front, mouth, eye, melon (from above ahead), below, sea_near, sea_whole, surface (at the surface, wet, in air light), calf; no text; D/j.jpg (left before, right after); "State" at the end of this file (under 25 lines, honest marks for correct and alive). Report under 150 words. At most 75 minutes. No sub-agents.

## State
Only n/src/life/pilot.js is changed; socket, eye and swell come unchanged from face.js. No shared file touched, so the other whales run the same code (not compared by picture).
Done
- Lips: pale rounded edges, short beak under a deep crease, mouth line bends and drops at the corner with folds behind. No light thread.
- Eye: ball in an almond socket, lit upper lid, folds, hollow, dark field in front; mirrors only the light.
- Skin: fine wrinkles along the body, peeling islands (edge lines only in air), marks and scratches; brown jaw, six swellings different left and right, slight neck, blowhole with a rim.
- Throat patch: anchor with two lobes, soft uneven edges, dark point from the chin.
- Skin is baked in steps (relief 2 times per point, not 28) by a bake() of its own, picture 2048 x 1024 (was x 512: twice the memory).
Measured (software renderer)
- Triangles near 21552 -> 26262 (+22 %), middle 5842 -> 6768 (+16 %), far the same. No texture added.
- Bake 3.3 to 4.0 s -> 1.7 s, page to first picture 8.2 to 8.5 s -> 6.9 s (taken before the last small changes to the eye).
- Change from picture to picture while swimming, middle distance: .16 before and after; far view equal too. Not tried on a phone.
- test.mjs exit 0. bench.mjs: same lines as b, but exit 1 in both: the 4 red marks were there before. No browser errors.
Open
- At the surface the shine is still partly one bright patch, and a few peel lines in it look like writing.
- Side view in neutral light: the skin still looks a little too even and rubbery; the eye is dark there, found by its lid more than by itself.
- From ahead at the outline the rear lid stands out by 1 to 2 pixels of 1440; melon outline slightly angular when very close.
Traps: eye sizes hang together (EYE.open, SHUT, eyeP in the shader); `wide` under 3.3 opens holes round the lids; lid above .3 sticks out from ahead; the rim of the ball must stay under the skin.
Blink: lids are part 0, ball is part 40, so a lid that closes close up can be built; not begun.
Marks: correct 7.5, alive 7 (before 5). My own view, not a review.
