# Seabirds on the bench (S = scratchpad, F = S/fauna, D = F/birdbench)
The bench (bench.html, src/bench/*, tools/bench.mjs) shows one animal at a time and measures its movement: whales, sharks, fish, jellyfish. Fulmar, great shearwater and storm petrel (src/life/birds.js) are missing. Put them on it, so that a person on a phone can choose a bird, watch it fly, slow it down, stop it and look from every side, and so that the numbers of its flight are checked.
Work only in D/n (whole project; D/b_src = src before). Change src/bench/* , tools/bench.mjs, and add limits in src/life/norms.js and marks in src/life/gauge.js. Do NOT change the birds' flight or looks: if a number is wrong, report it, do not cure it. birds.js may only get an export or a way to set the act, with nothing else moved.
1 Read F/hand/bench*.md if there is one, src/bench/source.js (the only door to the animals), stage.js, graphs.js, tools/bench.mjs, then BirdVisit in birds.js.
2 New family 'bird' in source.js. Acts, only those the birds have: glide, beat (or its usual mix of the two), turn, free; petrel: patter on the water. Frames: spine joints as far as useful, both wings (shoulder, elbow, wrist, tip), speed, height, bank, beat phase, so that graphs and marks need no other source.
3 Stage: camera near enough (a petrel is 15 cm long: near plane, start distance, floor grid at its scale), views Side, Top, Below, Front, Slant, Face; sky and sea surface where the act needs them; the slow-motion and step buttons work as for the others. Skin and plain body both. Nothing changes for the other animals.
4 Marks, limits from papers, with the source written next to each (start with F/sheet for these birds; then Pennycuick's flight papers and what is in F/ref*): beats a second, air speed, beats against glides, sweep of the wing tip, bank in turns, radius, height over the water, wings mirror each other, jerk of joints and body, no sudden change of speed. A mark without a source: "not known".
5 tools/bench.mjs <bird> all 5,14 prints them like the others. Every other animal must give exactly the same line as before (compare with D/b_src for all kinds).
6 No AI, model or personal names in files. Texts for the user: short, plain English, no jargon.
Tools: export NODE_PATH=/opt/node22/lib/node_modules, Playwright works out of the box; one browser at a time, foreground commands under 115 s; S/benchtest.cjs and S/drops/film.cjs (ROOT=D/n) show how to open the bench. Also try 390 x 844 (a phone upright): the controls must fit.
Hand over: D/j.jpg (bench with each bird, phone size, and film strips of a beat and of the petrel's patter), the list of changed files, red marks with their numbers, "State" at the end of THIS file (under 25 lines). Report under 150 words. At most 60 minutes. No sub-agents.

## State (D = F/birdbench)
Done, only in D/n: src/bench/bird.js (new), source.js, stage.js, graphs.js, main.js; src/life/norms.js, gauge.js; tools/bench.mjs. birds.js, bird_geo.js, bench.html untouched. When the page is uploaded alone, bird.js must go into its file list.
- Acts: fulmar, shearwater: beat and glide, glide, beat, turn, by itself. Petrel: no glide of its own (it hardly glides), but "Walk on the water". Link: bench.html#petrel,patter.
- Straight acts and turns run in the birds' own `still` mode; bird.js only sets timers, swing of the course and height wish (driveBird). "By itself" and the walk are the free flight. No boat to fly over, wind 9 as birds.js takes it without a sea; the sea is level.
- Frames: f.P, f.Q spine; f.W 12 points from the bird's place: shoulder, elbow, wrist, tip right and left, hip and toes right and left; f.U all the shader is given. Places are as drawn, with the shader's lift off the water.
- After 500 m everything kept is moved back by 500 m (slide), else rounding shakes a small bird.
- Birds open in light "At sea"; the light chosen before comes back with the other animals. Grid 1 m, petrel 50 cm, walk 5 cm.
Checked: every line of tools/bench.mjs for all other kinds is the same (before.txt, after.txt); pictures of pilot whale, great white, mackerel, mauve stinger the same to the pixel in one view each; tools/test.mjs exit 0; phone 390 x 844: nothing sticks out, all buttons 44 px or more; 1/8 speed, step, back, loop work. Not run on a real phone.
Red, seeds 5 / 14 (nothing cured), all in petrel "By itself":
- Change of speed 28.9 / 10.4 times its weight (0 to 1); jerk of neck, back and tail 17219 / 6115 % (to 284); jerk of the body 121 / 126 deg/s a frame (to 58.7).
- Cause: it starts to walk while still up to 1.4 m high (birds.js: p.y - fl < 1.6) and is pulled down at 30 a second once hold > .4: 51 cm in one frame, seed 5 at 94.58 s. Cure: come down first, then set mode patter.
Not red, but to know: petrel beats 96 to 98 % of the time, its glides hardly show; the head starts to turn at one stroke (225 to 530 deg/s in a frame), real value not known.
Limits: NONE of the papers could be opened (network); figures come from search summaries: check them. Fulmar beats rest on Pennycuick's 1996 formula with weight and wing from memory; the widths of the speed ranges are estimates.
Not known, no range: sweep of the tip, bank, radius, wings mirrored, steps and speed on the water, glide length of the two large birds, jerk of the head.
F/sheet has no sheet for birds. Outline and ghosts work; "Moving water" stays level for birds.
Scripts in D: shot.cjs (pages), film.cjs (strips), same.cjs (b against n), ctl.cjs (controls). D/b = whole project before.
