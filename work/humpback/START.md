# Humpback: start here
State of 2 January 2027. Branch `humpback`: main plus everything of the Animal bench (bench.html). Three tasks, in this order: movement and leap (MOVEMENT.md), water (arrives on the branch `humpback-water`, plan in WATER_PLAN.md), air under water (AIR.md; the module itself is on the branch `air-study`).

| file | what |
|---|---|
| MOVEMENT.md | the order for movement and leap, with what is wrong today |
| FILM.md | a whole leap on film, in 12 points, and what ours lacks most |
| SHEET.md | body, proportions, times of the species |
| BEHAVIOURS.md | what animals must be able to do; rows H1 to H14 are the humpback; ten questions before showing |
| FRAMEWORK.md | one framework for all large animals; no separate modes of movement |
| WATER_PLAN.md, AIR.md | water of leap, run-off, blow; air under water |
| RIG.md, NOTES.md | why there is a skeleton; plan of a movement round that was broken off after its first thoughts |
| tools/ | leapstrip.cjs (strips of moments with skin; no moving water), pagecheck.cjs (opens without errors) |

**How it is built.** Plain ES modules, no build, three.js in vendor/. Skeleton: src/life/rig/rig.js (physics), kinds.js (numbers per kind), measure.js (marks), body.js. Skin: src/life/humpback.js. Page: bench.html#humpback,leap,14,rig (kind, act, seed, `rig` = new skeleton; without it the old movement is shown). `window.bench` holds A, stage, src, frames.
**Checks.** `node tools/bench.mjs humpback all 5,14 -b` (-b: on the skeleton), `node tools/test.mjs`. Known red in the leap: jerk of the whole body 3.4 (limit 3), lean of the blades 12 %, arch 50 degrees. Pilot, sperm and fin whale use the same engine: their marks must not get worse.
**Strips.** From the folder that holds node_modules with playwright: `node work/humpback/tools/leapstrip.cjs . out.jpg 14 side leap 440 300 -1.3 3.2 16`.
**Not yours.** shark.js, sharks.js, swim.js, bite.js, gape.js and test/bite.mjs belong to the shark's work, which goes on elsewhere.
