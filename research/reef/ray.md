# Blue-spotted ribbontail ray: what is where, and how the next ray is made
Copy: `reef/work_ray`. All new code is in `src/seascape/`. Lengths on the card are shares of the greatest width W.

## Files (new)
| File | What it does |
|---|---|
| `cards/ray_ribbontail.json` | the kind: outline, heights, trunk, rim, tail, eye, spiracle, mouth, gills, belly fins, colours, spots, swimming, breath |
| `discform.js` | the body as one net without seams, four levels (worker) |
| `discskin.js` | paints the back once for each animal (spots, stripes, tint); belly, eye, slime, light through the rim, stuck sand in the shader; the bend of the body |
| `discrig.js` | movement: strips of fin with muscle and water, push, drag, turning, braking, backing out, tail; `bedAt` = how it lies on a ground |
| `discfloor.js` | height of the drawn ground and the free height over it, in tiles made when asked for |
| `raymind.js` | what it wants: net of passable spots, ways, beds under roofs and on sand; rest, slide deeper, leave, cruise, settle, rare digging in |
| `rayview.js` | levels by distance, painting in slices, drawing |
| `rayreef.js` | at most two in a reef: finds places, runs them, shadow, sand puffs |
| `benchworld.js` | sand and one stone with room below, for bench and gauge |
| `animalbench.js`, `cards/animals.json`, `../../animals.html` | the bench page for the phone |

## Joining
Copy the files above, then these lines (all in place in the copy):
1. `fishcast.js`: `import { Rays } from './rayreef.js';` before `export class ReefFish`.
2. `fishcast.js`, where the hero's shade is added: after `living.add(heroShade(...));` `this.rays = new Rays(this.v, this.s, this.anemone.living);`
3. `fishcast.js`, after `this.anemone?.set(S.anemones, this.room);`: `this.rays.settle(this.room, path, seed);`
4. `fishcast.js`, in `go`, before the living shadow is drawn: `this.rays.silt = this.silt; this.rays.step(dt, big, this.on);`
5. `fishcast.js`, sums of triangles and calls: `+ this.rays.tris`, `+ this.rays.calls`.
6. `reefpage.js`, after `fish.guests = near.open.shown;`: `fish.silt = near?.silt;`

## Bench
`animals.html?animal=ribbontail` (first in the list, so also without). `&light=plain`, `&show=bones|marks`, `&rough=0..1`, `&seed=`. A new animal is one line in `cards/animals.json`; a new body plan is one more maker in `animalbench.js`. The names at the top switch between the animals of that list. The clownfish hangs still in the water there; its own bench stays the place for it.

## How it moves (discrig.js)
Each side of the disc is a row of fin strips. A muscle pulls a strip towards where the wave wants it, the water holds it back, the outer part trails. The push of all strips against the water drives the body; speed is never set. Turning: more wave on the outer side; on the spot one side runs forward and the other back; out of a hole the wave runs from tail to snout. The tail is a chain in the world that follows its root. On the ground the same net lies on the bed that `bedAt` found: trunk stiff, rim soft.

## The next ray
1. Copy the card; outline, `high`, `trunk`, `tail` from its sheet. `long` = disc length by width.
2. `swim`: `rate` and `waves` go from slow to fast. Under about half a wave on the rim the disc flaps (eagle ray, manta): `waves` [.4, .4], larger `angle`, `trunk` narrow.
3. `spots.count` [0, 0] for a plain one; other patterns need a branch in the painter.
4. `node gauge.mjs`, then the bench with `show=marks`.
Untested: a card with less than .9 waves, pointed wing tips, head lobes of a manta (a new part), a whip tail without fold.

## Checks
`node gauge.mjs` (15 s), `node gauge.mjs reef` (about 60 s, real baked ground of seed 1); `shot.mjs` pictures from the bench, `reefshot.mjs` from the reef; `overlay.py` outline on a photograph; `form.mjs` triangles.

## Round 2, what changed
- Sand on the back: single grains in two sizes, thick in patches, from afar their share; comes at the end of landing (`dust` in raymind.js, state `down`), goes with speed and beats (`small` in discrig.js).
- Eyes: broad hump (`across`, `high` in the card and the wide foot of it in `Disc.at`). Breathing hole: dark, soft wall, pale fold only towards the eye.
- Tail root: height and width of trunk and tail meet in the card (`mid`, `ridge`, `tail.wide`, `tail.high`); one paint over the cut.
- Leaving (`strokes`, `push` in raymind.js; `curl`, `lo` in discrig.js): front rim curls, one or two slow large beats while it still lies, then it rises.
- Tail (`tail` in discrig.js): stiffer in the water; every piece is pushed off rock by `free(x, y, z)` (distance to rock, given by the world), what lies between it and the body goes along; lying it rolls with the slope of the ground.
- Lying: dark seam round the rim (`seamOf`, `seamMaterial` in discskin.js, one more call, 426 triangles), rim a few mm up here and there.
- Lying still for 60 pictures nothing but breath and eyes is worked out.
- Drawn before the ground (`renderOrder` -.94), so the ground behind it is not worked out.
- Places: a roof must cover .85 of it (else .5), the tail must have free water behind, corals and long loose sticks keep a hand's breadth (`crowded` in rayreef.js).

## Where it stands
All marks of `gauge.mjs` and `gauge.mjs reef` are met with three seeds, the tail along its whole length included (into rock 0.0 mm). In the reef the gauge tests rock as roofs and as ground (the baked ground of seed 1), without corals and loose stones. New marks of the gauge's own: bend of the tail in 5 cm under 20 degrees in the water, under 30 while some of it drags on the ground.

## Not made, not checked
- Corals keep it away when it picks a place, but on its way it does not see them.
- It does not make way for fish or for the other ray. No claspers, no thorns along the back.
- While a new level melts in (.3 s) both are drawn: up to 15 600 triangles near .75 m, 2 700 near 3.6 m.
- The full skin replaces the small one at once at about 4 m; whether that shows was not looked at.
- Looking for its places takes slices of 4 ms, but the first touch of a large rock is sorted in one go: about 1 s once in the loaded test browser.
- Digging in, the flight from a real diver coming near and the pull of the eyes are written, but only run by script.
- Colours were judged by eye against the photographs. Time on a phone was not measured.

## Cost, measured in the page at 1 m (software drawing)
What was found: at 1 m more than half of what it adds comes from the number of triangles, the rest from the skin. So the second level has 4 268 triangles instead of 6 188 and begins at .75 m instead of .9; no difference was seen between the two levels at .85 m.
- Bench (`cost.mjs`, least of 30, second level): it adds 34 ms lying and 29 ms swimming to pictures of 110 to 160 ms; before 49 and 55. That is 30 to 48 % less.
- Reef page, middle of 21, with and without: under the ledge 44/43, on sand 32/26, swimming 20/22 ms. The machine was heavily loaded, single values scatter by many ms; the 3 % are not shown to be met on open sand.
- Sums for both rays together in the page: .25 to .48 ms, once .05 with both lying still (allowed .4); gauge, one ray: .24 ms.

## Round 3

New file `strap.js` (a soft strap for tails and streamers; its numbers stand on the card under `tail.strap`). `livingshade.js` is the mended one from `live/shadefix`, unchanged. No new joining lines; `rayreef.js` hands the way of a puff on to `silt.lift`.

Flicker. Cause: the moving shadow was drawn in every second picture when the eye was farther than 60 cm from its edge. Measured with `flick.mjs`: 48 pictures one after the other, the eye goes with the ray; a point counts when it goes lighter, darker, lighter by more than 1 of 255. Before / after: 1.1 m 60/s 2788 / 43, 30/s 5500 / 23; 2.5 m 481 / 11, 634 / 0; uneven steps 3534 / 20; turn 3180 / 33; .6 m 90 / 90, 264 / 265. The rest is there with the shadow off as well (spots under a fast rim). At a tenth of the speed nothing jumps. Clownfish (`flickclown.mjs`): the old file drew 15 maps in 30 pictures, the new one 30; to be seen it was little. `node gauge.mjs flick` is the lasting mark. Measured on software drawing, not on a real graphics chip.

Tail in the film (`filmtail2.py` traces it, `filmlag.py` sums it up; film_phuket_swim.webm, 2.9 to 9.1 s, 156 pictures; the traced line was looked at in 12 of them and lies on the tail, before 4 s and near the root it is rough):
- turn at 7.7 to 9.1 s: the root turns by 19 deg, at most 31 deg/s. The middle comes .36 to .52 s behind it, the end .36 to .52 s. Most from root to end 16 deg; middle 4.7 % of the length beside the straight line; just before the turn 1.6 %.
- the camera moves and looks at a slant: angles are those in the picture, no true angles. Lag holds better than angles.
- up and down of the end cannot be measured from that side; 6 to 50 mm in the marks is an ESTIMATE. So are weight (60 kg/m3 above water), drag 1.2 across and .05 along, stiffness .0085 N m2 at the root (falls with width to the 1.4): chosen so that lag and bow come out as in the film.
What the model does by itself (gauge): turn of 24 deg/s: middle .32 s, end .57 s behind, 18 deg from root to end, 5.1 % beside the line, swings 6 deg past it. Cruise: end 39 mm up and down, root piece 3 deg, end piece 14 deg. Never without a bend for longer than .07 s. Sharpest bend 14 to 18 deg in 5 cm of flight. Rock and sand: 0.0 mm.
`filmtail.py` was the first try and is not used.

A fault found on the way: frightened while it was still settling under a roof it took off forwards, into the wall. Now it counts as lying there and goes out backwards. And a rim beside a wall is no longer lifted on top of the wall.

Straight facets on the eyes and a square breathing hole in the still pictures came from `__shot`: it kept the level of the last eye place. It now takes the level that belongs to the distance. The hole also has rings of its own in the finest level.

Rim: smallest radius 5.0 cm (mark: at least 3.5). A rim that turns away can still look like a point from one angle for a moment; it is round there.

Ledge ray: the soft coral hangs in front of it, between it and the eye, not over its head (s080_reef_ledge_side). Not moved.

Sums a picture: alone in a loop .19 to .27 ms (strips .03, sheet .11, tail .08), in the gauge .39 to .41 on the bench and .28 to .40 in the reef on a loaded machine; lying still .04.

### Round 3, end: joining with the newer moving shade
- `livingshade.js` is the newer one. It needs the newer `anemone.js` too (its `shading` hands the scene on). With the older `anemone.js` the scene is lost, no skin wears the shade, and the ray has NO moving shadow in the reef. So `work_ray` alone shows none; the reef pictures of 18:56-19:00 come from `tmp/merge` = `work_ew` + the ray files + the lines below.
- Lines in `fishcast.js`: import, `new Rays`, `settle`, `silt`, `step`, `tris`, `calls`, and new: `this.anemone.nearest = Math.min(this.anemone.nearest, this.rays.first?.d ?? 9);` before `L.draw(..., this.v.scene)`. Without it the map is drawn only every .07 s when no anemone is near (flicker). Side effect: with a ray within 2.6 m the anemones' own shade is also renewed at the near pace.
- Line in `reefpage.js`: `fish.silt = near?.silt;` after `fish.guests = ...`.
- Bench: `animalbench.js` sets ALIVE on all materials that can take the shade.
- Beds under a roof: when the rim has a lump over 7 mm, places a hand's breadth beside it are tried. Reef bed: 15.9 -> 6.6 mm.
- Flicker mark: the grainy stone is hidden and the top 18 % of the picture (far edge of the sand) is left out; both counted the same with the shadow off. Software drawing only.
- Last run: `gauge.mjs reef` 85 ok, 0 missed (sums .23 ms). In the loaded reef page two readings gave .42 and .46 ms, over the .4 limit.

## Round 4 (all in tmp/merge/src/seascape; tools now read from there)
- What poked through the rim at the ledge: loose pieces of coral (kinds 0 and 1, 8-11 cm). The floor the ray knew was asked every 8 mm and missed their corners and edges.
- `discfloor.js`: corners of all triangles and edges of loose pieces count (`top`); `lump()` = what stands over the ground after an opening of 3.2 cm radius; `tight()`, `tip()`, `ready()` (tiles in slices), `deep` (ground for the tail: 10 cm of room are enough; a disc needs 20 cm, lower slabs are flown over).
- `bedSlow`: no bed over a lump of more than 7.2 mm as the floor sees it (measured from the drawn triangles: under 1 cm), and none where a point comes through the back.
- `bedsOf`: under each roof every 8 cm is searched for bare ground; where rubble fills the ledge, it lies right before it, head towards it (`brinks`). Places with room to turn round (`outs`). `rayreef.js` prefers the place with most roof.
- `node bedcheck.mjs [seeds]`: all places of reef seeds 1-6 with every loose piece and coral, from the drawn triangles. Needs tmp/reef_s*.json (from the page: tmp/q2.mjs through hold.mjs). Grass and algae are not in it, nor in the floor.
- `gauge.mjs reef` now has the loose pieces and corals of seed 1 in it. This showed rays flying through low slabs near (7,-10) and dragging the tail along a wall at (7.6,-2.7); both mended (see `tight`, `clear`). A tail over a loose twig no longer counts as "in rock".
- Search for places, node, same machine: longest slice 786 -> about 80 ms, sum 13.7 -> 8.0 s, though much more is searched.
- Rim: `OVER` lets the free part lie over again; a broader smoothing along the rim. Smallest radius while swimming on the bench: about 4 -> 5.8 cm. Less extra beat on the outer side in a turn (.65 -> .42).
- Card: outline blunter in front (half width .22 at 5 % of the length, was .16), by eye from the photograph top_disc.
- Sand on the back: seen from further off the grains gather into larger ones, no veil. Silt: ten small puffs along the rim in place of four.
- `bedcheck.mjs` also asks the ground as it is drawn from 2.8 to 13 m (level 1): it stood up to 14 mm through the rim at about every fifth place. The ray does not know that ground; `OVER` in `discskin.js` therefore brings the depth (not the place) of ray and seam 2 % nearer from 2.1-2.8 m on. That covers 2 % of the eye's height over the ray. Beyond 13 m (level 2, up to 6 cm off) nothing is done.
- `reefshot.mjs`: the clock hardly runs between pictures, so the ground could stay between two levels; its fading is ended by hand before a picture. (First taken for the cause of the light patch on the rim in s040. It was not.)
- The light patch was a hill of sand: `banks.js` draws small banks against pieces and feet and the cones of burrows as a mesh of their own, up to 5 cm high, only within 4.2 m. Neither the floor nor the test knew them. Now `Rays.hilly(b)` in `rayreef.js` refuses beds where one would rise over 1 cm under the disc or through its upper side (at 1.6 times its height, as far as seabed.js lets it grow); it is asked in the search, before a bed is chosen, for the turned bed on sand and for the deeper place. `Rays.tidy()` puts itself round `view.fine.also`: a cone that begins to grow under a lying ray is not drawn until it has gone.
- `bedcheck.mjs` has these hills in it, from the triangles of `Banks.lay` at their highest; `BLIND=1` leaves the new question out, then 2 of 8 places of seed 1 are not clear (up to 12 mm). It shows the fault of the picture at (5.44, 1.04): 6.6 mm.

## Round 5: the wave again
- Round 4's rounding (`OVER` .85) had halved the wave: rim travel .166 -> .077 of a disc width. Now `FULL` gives back in `bend` what the rounding takes; cruise .20, hump to hollow at one time .14, fright .24, smallest radius 7.3 cm (round 3: .166, .126, .163, 5.7 cm). Number of waves, beats and speed as in round 3 (1.32, 2.03 a second, .37 m/s).
- `wave.mjs`: measures it, `node wave.mjs <copy> [copy]` compares versions. New marks in `gauge.mjs`: height, hump to hollow, humps and hollows on a side, smallest radius, for cruise, fright and the first two seconds of a take-off. The upper and lower limits are round 3 and an estimate by eye from photographs (about .2), not measured on film. Smallest radius on the whole swim: 3.5 -> at least 4.5 cm.
- Close over the ground the rim beats down only as far as there is room (`deep`), upwards freely. Without it the larger wave went 9-11 mm into the sand.
- In a turn the front is drawn lower (`calm`), the push is not touched: with a lower push it turned too wide and an eye touched the stone by 2.6 mm. Lower over the whole body it took the take-off stroke with it (the new marks said so).
- After a turn on the spot both sides find the same beat again.
- Belly fins 7.5 mm higher (`discform.js`), and beds are asked for them too (`discrig.js`, `rayreef.js`, `bedcheck.mjs`).
- In s050 the fin still melted into the sand: its skin counted as outermost rim (pale). It now has the tone of the back with soft rays, and its own part of the dark band on the ground (`seamOf`). Its end is pressed together in the picture (X over 1.285, times .38); before, it was mirrored and fetched colours from the disc.
- The blue stripe is one straight line from the disc into the tail (`discskin.js`).
- Grains on the back: finer from further off, duller. Silt: smaller puffs that stay low. For that `puff` of the bench has one more, optional number at the end (`up`, 1 if left out: other animals see no change).
- Open: the tail still lifts a little after leaving a ledge; the eyelid is still mottled; seen from behind a raised front lobe can look pointed for a moment.
- `reefshot.mjs`: `WAIT` in ms; on a machine at load 21 the page took longer than 200 s to come.

## Round 6: fin root and beak
- Belly fins come from under the hind rim: in `discform.js` a fin lies below the disc as far as the disc covers it and rises to the sand's top only 9 mm outside (`out`, `free`); in `discskin.js` its covered root is not drawn from above. It now gets the same net of light and rim shade as the back (part 3 lacked both: that made it pale and brown), the tone of the rim and fine rays.
- Beak: the broad rounding along the rim (round 4) carried the wave forward to the snout again. `bend` now damps the wave in front AFTER the rounding (`under`, `over`; upstroke more than downstroke), gives it back further behind, and lets the snout nod with the stroke. The push and the way swum are not touched. More waves along the body were tried: it then turned too wide and made points at the back.
- `beak.mjs <copy>/src/seascape`: what of the outline a round stamp of 19 mm cannot fill, from 12 sides. Before .081 cruise, .073 on the spot, .121 fright; now .033, .037, .053. New mark in `gauge.mjs`. The turn in full bank is not a mark: the disc is seen on its edge there.
- Marks changed: humps and hollows on a side at least 1 (was 1.2), since the front is quiet on purpose; the count of waves starts behind the eyes (.30 of the length, was .12).
- Wave now: up and down .227 (was .20), hump to hollow .141 (was .143), smallest radius 5.6 cm (was 7.3).

## The edge of the moving shadow (after round 6)
- At 60 cm the soft edge of the ray's own shadow flickered (430 points, going on and on at 1741). Cause: the frame of the map was held to whole points of the world, so the shadow ran through its coarse copies (cells of 16 mm) at 6 mm a picture. `place()` may now say `rides: true`: then the frame goes exactly with the animal (`livingshade.js`, one condition; `rayreef.js` and `animalbench.js` say it). 14 and 34 now. Who does not say it gets the same as before.
- `flick.mjs near60,nb60,near60b`: each case is at another place. At the first one 289 points are there without any moving shadow, 464 with it: the rim with its spots and pale edge swings by once or twice there. That is movement (the wave is deeper since round 5), but the count takes it. New number `on`: points that go on in at least a fifth of the pictures.
- Possible side effect, not measured: an anemone inside the frame of a ray that swims past (within .6 m) has its own shade drawn on the riding frame for that time.

Flicker, accepted by exception: near60 as the first case stays over its mark (464, mark 250). Map looked at: the points are the spots of the rim going up and down with the wave, the glint of the eye and the rays of the belly fin, 1 to 4 of 255 in a picture of 420 x 300. The shade's edge is quiet (second near60 430 -> 14). The mark is not changed.

## Cost and rest (work_rayrest = work_rs + the ray)
- Most of what the rays cost at every stop was not the animals: it was the search for places to lie (`look`), which ran 4 ms and more in each picture, about 15 s of work in all. At one picture a second it never ends. Now 2 ms a picture (SLICE) and about 40 % less work, with exactly the same places (look.mjs prints a sum over all beds: seed 1 63b78866, seed 2 d9de17d5, before and after).
- Rest, in `Rays.step`: seen = in the picture and not behind rock (`v.hidden.ball`, as fishview.js asks). Awake = the same with .3 m + .14 m for each metre more: about 7 pictures ahead at 1.5 rad/s. Awake and nearer than 12 m: every picture. In the picture and farther: body 20 times a second, mind 5 times, the place glides on between. Unseen: mind and body 5 times a second, one real step of .2 s with half as many small steps (same speed, speed.mjs). Lying still: nothing when unseen, 5 times a second beyond 4 m. Fright: in full at once.
- The body of an unseen one is still reckoned, 5 times a second, on purpose: then tail and fin are where they would be anyway and nothing has to be made up on waking. The skin is not touched; its knots go to the card only when they have changed.
- What is smoothed from call to call in the mind (away, dodge) goes 12 calls at once then (`turns`).
- rig.p is a new list in each step while it settles: take it after the step.
- Two searches at the same time shared one sheet in `Floor.ready` and could have mixed their ground: each has its own now. The ground along a way is looked up ahead (`ground`).
- Tools: cost.mjs (ROOT= for another copy), look.mjs, wake.mjs (no jump on waking), sleep.mjs (clear of ground and rock in all three paces).

## Places from a file

- `node tools/seascape/raybeds.mjs` (in the copy) searches once in the page and writes `cards/ray_beds.json` (8 places, 3335 spots, 108 kB). Needed anew whenever the rock, loose pieces, standers, path or the ray's card change. About 1 to 2 minutes of search.
- `node tools/seascape/raybedstest.mjs` is the permanent test. An altered fingerprint was tried: it misses, says what differs and names the command, exit code 1.
- The page compares the fingerprint (`markOf`, `differs` in raybeds.js). Fits: no search. Does not fit: the old search at .7 ms slices, and a warning in the console for the standard seed.
- The tool waits for everything that heaps up sand, and holds the clock at the start (`t=5`): with the clock running a roof was taken under a cone of sand.
- `__raysearch` in the page forces the search.
- At least 4 steps of the near search a picture, whatever the time: with a time limit alone the way swum hung on how busy the machine was.

### A fault in my test reef, found here
world.mjs gave all domes one shape and all tables one shape (39 sets, 9 names: the last one won). Put right: every set has its own. All real-reef results of the gauge before this were with wrong coral shapes. With the right ones two marks are missed on the real reef: jolt 6.4 mm (under 6) at 72.0 s, tail; rim radius 3.7 cm (at least 4.5) at 60.1 s, coming in. The code before this task (work_nx) misses the same two by the same numbers, so they are old; with the wrong shapes the new code meets all marks. The animal was not changed for it.
