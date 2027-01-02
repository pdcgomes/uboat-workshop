# The diver's body: notes

## Why one could get inside (tried with fingers on the live pages, `workd/tools/cause.mjs` and `divertest.mjs <page> <seed> <moves> ../work_d0`)
1. **Only the end was held.** The aim was pushed out of the stone, then the eye ran in a straight line to it and was pushed out to whichever side was nearest. Fast pinch, two taps: straight through. Steps of 1 to 2 m between two pictures were counted next to a coral.
2. **What it was held against was not what is drawn.** The ground was a grid of 20 cm, corals were eggs, tables a thin egg at one height; corals under 30 cm wide, loose stones, rubble, hanging cones and fans did not count at all.
3. **Outside the grid (beyond 24 m) all counted as free** (`gap` gave 1): under the sand at the rim. That is where most of the hits of the old reef page come from.
4. **No hold at all until the grid was there.** It was worked out last on the ground page (after all patterns), so for the first seconds on a phone, and again after each "Another" or "Room", one could go anywhere.
5. **Ground page:** the camera turned round a middle point, which itself could lie in the rock; every picture began from there and was pushed out anew, so it came out now on one side of a wall, now on the other.

Old pages, 300 moves by chance: reef 23 pictures with a skin in the near rectangle, 10 times through; room 27 and 6; ground 0 and 0 with this seed.

## What there is now (all in `src/seascape/`)
| File | What | Drawing library? |
|---|---|---|
| `solid.js` | `Shape`: a list of triangles, split into boxes only where somebody comes near; nearest point and line. `Solids`: all sources together: `near`, `ray`, `inside`. `Heap`, `MeshTouch`, `CopyTouch`: things that stand still, plain meshes, copies | no |
| `touch.js` | the ground (its drawn blocks, the ring, loose stones, cones) and the standers as such shapes. Reads groundview.js, groundpieces.js and stand.js, changes nothing in them | no |
| `diver.js` | the body, 12 cm round, and in it the eye, 7 cm round. No reef words | no |
| `swim.js` | fingers, keys, the led way, `widen()`: pushes the led way off from what stands there | no |
| `orbit.js` | going round one thing, with a body if given solids; without them as before (fishbench, formbench) | no |

- No stand-in shapes and no distance grids: the triangles themselves are fast enough, so staghorn, fans and plates need nothing of their own and nothing is baked. A new kind of coral needs no work.
- Never through a skin: a step is never longer than the room there is. If a step ends too near, it is pushed out; if that fails, it is not taken.
- **Near plane .02 m** (coral page .012). Its corners lie 2.4 cm before the eye upright, 2.9 cm wide. With 24 bits of depth 5 mm can be told apart at 40 m, 1 mm at 20 m.
- A new world ("Another", an age, growing): `diver.before(new world, put)`: the eye first glides out of the way, then the things are put down, after a second at the latest.
- Fish: fishview.js fades a fish whose skin is nearer than 8 cm; at 3 cm it is gone. They keep away by themselves in shoal.js.
- Large animals: `diver.movers = () => [{ a, b, r }]` (round bodies from a to b). Tried in node only (`movertest.mjs`): a body of 1.4 m radius at 3 m/s keeps 34 cm, head on at 2 m/s 24 cm. No page uses it yet.

- Led way: `widen()` keeps every point .62 m from what stands there (measured on drawn triangles in 6 worlds: .619 or more). It is ready about a third of a second after the corals; before that the way comes nearer in places (.35 seen), the body still holds.
- Ground page, a new ground being worked out: the rough field now comes before the blocks, and `rise()` lifts the eye out where rock is about to be drawn. That lift is a jump, not a glide: nothing is drawn there yet. Before it the eye was seen under the ground for about 20 pictures in 1 of 6 new grounds (`bareground.mjs`), and once in the long test; after it in none of 6.

- Led way from a hollow: `Swim.find()` looks for a part of the way it can see; if there is none it goes back the way it came, or up. The two places of seed 5 that held the eye for good (-3.3, 4.9, -8.8 and -5.5, 3.7, -7.4) are free with it. It can take up to about 26 s from far off (one case).
- Wedged between two branches the body now keeps still; before it trembled by 3 mm.

## Numbers (`divertest.mjs`, eye against the drawn triangles)
In the near rectangle 0, through a skin 0, inside 0 in all of these, with today's last files unless said:

| Place | Seed | Moves | Least distance |
|---|---|---|---|
| Reef, new corals | 1 | 3,000 | .024 m, once, before a fan (else .07) |
| Reef, new corals | 5, 6 | 150 each | .106, .070 |
| Reef, older corals | 1, 2, 3 | 3,000 each | .070 |
| Ground | 1, 2 | 3,000 each | .114, .112 |
| Room | 1 | 3,000 | .112 |
| One coral, 300 corals | 1, 3 | 609, 20 | .113, .120 |

Room was run before the last changes to swim.js and diver.js. Reef seeds 2 and 3 with the new corals, ground 3 and room 2 and 3 were not run at 3,000. Ground seed 1 had the eye under a half laid ground for 22 pictures before `rise()`.

- The .024: at that place at rest the solid fan and the drawn fan agree to the millimetre. Probably a coarser level was still drawn just after two taps; not proven. It leaves next to no room before the corners of the near plane.
- Straight at a thing with ten pinches: dome, barrel .135, staghorn, table, wall, fan .12 to .135. Where it says .20 to .35 the test aimed past the thing.
- Steps close by: 99 of 100 under .041 m, longest .045. Shut in: 0 of 14.
- Slowest single pictures come after "Another", when all shapes near the eye are met for the first time: 337 ms with the old files on the busy machine, 32 ms with these. Mean .02 to .08 ms.
- reeftest's room round the eye is now the true distance to the drawn triangles, the mark (.1 m) is the same.
- Run with the older corals (upd/reeff): reef seeds 1 to 3. With the new ones (upd/reefl): see above.

## Limits and guesses
- The crust sheets are not in the diver's world. They lie on the rock, so the eye stays 7 to 10 cm from them.
- The small branches on a table's top and the polyps are painted or a few millimetres high; not counted.
- Speeds, softness and the 12 cm are choices, not measured on a hand.
- Not tried on a real phone.

## Who owns what
Mine: solid.js, touch.js, diver.js, swim.js, orbit.js, the tests divertest, waytest, bareground, movertest, phone and truth.js in tools/seascape, the eye's lines in reefpage.js, groundpage.js, coral.js, and three small places in fishview.js (`close`, `far`, the first `put`). reeftest.mjs now measures the room round the eye on the drawn triangles (`truth.js`), no longer on the stand-ins. Start state: `work_d0/`.

## Second order: the boat, the animals, the breath (28/29 Dec)
Built in `workb` (copy of uboat) and `workb2` (copy of bubbles/). Nothing written to the live app. When I started and again at 00:27 the live files named below were still the ones I began with.

### Changed files and how to take them over
| File | What |
|---|---|
| `workb/src/eye/` (new: diver, solid, boatsolid, beasts, keeper .js) | copy the whole folder to `src/eye/` |
| `workb/src/main.js` | 8 lines changed; `diff work_e0/boat_src/main.js workb/src/main.js` |
| `workb/src/bench/stage.js` | the bench; `diff work_e0/boat_src/bench/stage.js ...` |
| `workb2/src/breathcam.js`, `breathview.js` | One breath; compare with `work_e0/breath_src/` |
| `workb/tools/eye/`, `workb2/breathtest.mjs` | tests only, not needed by the pages |

If a live file has changed since, take over the diff, not the file. If the pages list their files for publishing, `src/eye/` has to go on that list.

### How it works
- The page says where the eye should be, as before; `Keeper` takes it there from where it was, gliding, in the boat's own frame. If nothing is in the way the eye is exactly where the page put it.
- Boat: the drawn triangles, prepared piece by piece after the first picture. What the cutaway takes away is not solid; tanks are solid up to their level.
- Animals: their skin is bent again on the processor, only near the eye, equal to the drawn one to about 1 mm. What the card adds (folds, jaw) is read back a few pictures late.
- An animal that comes on is felt .65 s ahead, and the eye drifts off with it (`push`). It never drifts further than there is room.
- `flyTo` keeps its flight when there is a free way; otherwise the picture fades over, for instance into a room.

### Numbers
Eye against the drawn triangles, 1,500 moves each, last files. In the near rectangle 0, through 0, inside 0 in every one:

| Place | Least distance | Mean ms | Pictures over 4 ms |
|---|---|---|---|
| Boat, calm | .10 m | .05 | 4 of 9,000 |
| Boat, storm | .10 | .06 | 15 |
| Dive, 45 m | .10 | .06 | 17 |
| Cutaway | .10 | .36 (.13 in an earlier run) | 243 (0) |
| Control room (bow and diesel room also clean) | .10 | .22 | 86 |
| Bench: humpback | .045 | .04 | 2 of 4,800 |
| Bench: great white | .058 | .42 (.30 before) | 82 |
| Bench: remora (2 contacts; 133 in the run before) | .14 | .57 (.33 before) | 174 |
| One breath (87 contacts) | .07 | - | none, 1.5 at most |

- The time marks (.3 in the middle, 4 for a single one) are NOT held everywhere. The machine was shared (load 4 to 14) and the same run differed threefold, so the true cost is not known. Measure on a phone.
- Bench runs: pictures in which the test itself jumps in time are not counted as "through".
- Flights: 60 buttons by chance (rooms, sides, cutaway, x-ray, float), 0 near, 0 through.
- Passing animals on the boat's page, eye put in their way (humpback, great white, pilot whale, mackerel): never inside, nearest .12 m, biggest change of speed between two pictures .37 m/s (2.3 before the drift was built). Mean .2 ms at load 6, .8 at load 13; single stalls up to .5 s there, at the first read-back of a kind.
- tools/test.mjs and tools/bench.mjs: the same as before (exit 0; 1,359 marks, 11 red, 148 not known, exit 1).
- Pages at phone size without errors: four boats, bench, One breath, with only 1 to 7 gestures each, as drawing in software is slow. Boats with detail=light, sim=off and single pixel density.
- Start: the solids of the large boat take 57 ms in 31 pictures, longest 8 ms; until then (about half a second) the hull does not hold the eye fully. Time to the first picture could not be compared: the live page alone varied from 14 to 30 s.

### Limits
- X-ray: the ghost skin of the hull is not solid. The bench without skin or see-through lets the eye in on purpose.
- Shoal fish, birds and jellyfish are plain round bodies; jellyfish threads are not solid.
- Flying into a room now fades instead of passing through the hull. This is a visible change.
- The near plane goes down to .02 m close to things.
- The station pages (src/stations) have no such camera yet.
- Not tried on a real phone.
