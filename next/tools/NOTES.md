# Giant moray (Gymnothorax javanicus)

Copy: `reef/work_moray`. Measures and their sources: `fauna/sheet/giantmoray.md`; all numbers of the animal stand in `cards/moray_giant.json`.

## Files (all in src/seascape)
New: `cards/moray_giant.json`, `morayform.js` (net, 4 levels, also the worker), `moraybreath.js` (the breath and everything that hangs on it), `morayrig.js` (the rod, its way, wave, contact, resting on rock), `moraymind.js` (watching, shyness, hunting, coming home), `morayskin.js` (bend in the shader, painter, light), `morayview.js` (levels, painting in pieces, light above every point), `morayhomes.js` (finds hollows, checks them), `morayreef.js` (the morays of a reef), `moraybench.js` (sand, a rock with a hole and a ledge), `moraymaker.js` (the animal on the bench).
Brought in unchanged from the ray: `animalbench.js`, `benchworld.js`, `disc*.js`, `ray*.js`, `strap.js`, `cards/animals.json`, `cards/ray_ribbontail.json`, `animals.html`. The reef page of this copy does not have the rays.

## Changes to shared files
1. `fishcast.js`: `import { Morays } from './morayreef.js';` before `export class ReefFish`.
2. `fishcast.js`, after `living.add(heroShade(...));`: `this.morays = new Morays(this.v, this.s, this.anemone.living);`
3. `fishcast.js`, after `this.anemone?.set(S.anemones, this.room);`: `this.morays?.settle(this.room, path, seed);`
4. `fishcast.js`, in `go`, after `this.view.update(...)`, before the living shadow is drawn: `if (this.morays) { const M = this.morays; M.step(dt, big, this.on); this.anemone.nearest = Math.min(this.anemone.nearest ?? 9, M.first?.d ?? 9); }`
5. `fishcast.js`, sums: `+ (this.morays?.tris || 0)`, `+ (this.morays?.calls || 0)`.
6. `animalbench.js`: one maker (`async moray()`), and the world: `pick.world ? morayWorld(...) : benchWorld(...)`.
7. `animalbench.js`, in the sum of `ao`: `* (world.inside ? world.inside(x, y, z) : 1)`; only the moray's ground has it.
8. `cards/animals.json`: one line, `"world": "moray"`.
9. `reefpage.js` (round 3), in `tick`, where `plants.clear(...)` is called: inside that `if`, `fish.morays && (fish.morays.kept = fish.morays.rake = null);`, and right after it `if (plants?.a) fish.morays?.garden(plants);`. Without this line plants grow through the morays.

## Bench
`animals.html?animal=moray`, `&home=ledge`, `&seed=`, `&show=bones|marks`. Buttons: Hunt, Draw back, Other door.

## How it works
- Rod: 41 points on the way of its own head. In the water the way grows in front of the snout; at home it leads out of the rock to the door, from there neck and head bend freely. A wave of muscle drives it; the speed follows from the push. Three rounds of lengths, bends and rock in every step.
- Rock: `touch` gives the nearest drawn face; the oval of the body at that point says how far it must stay off. What has not moved 4 mm is not asked again. In the reef the faces are kept in boxes of 40 cm (`Near`).
- Homes: cells beside the diver's way with a roof and an open side are doors; from each a way is felt back over the floor, wide enough for the body. Then it is made soft, the whole animal is laid in it for 7 s, a diver comes near, and it is taken only when nothing is deeper than 2 mm in rock. One of them may go out: a copy swims the round once beforehand; if it touches anything, another round is tried, else it stays at home. Nothing is carved.
- Going out: only when it is alone, not before 90 to 330 s, and in shade (door more than .7 covered) or when `morays.dusk` is over .5. The page has no evening yet, nothing sets `dusk`.
- A cleaner: `home.clean` is a place beside the head at the door. Nothing sits there yet.

- Breath (`moraybreath.js`): only the lower jaw is commanded. Throat, cheeks, gill chamber, loose skin are heavy things on soft bands, each hung on the one before; so the filling runs back and the skin settles last. `sacAt` says how far the skin goes down and aside at each place, and lets a pouch hang behind the corner of the mouth as it opens wide. The same function stands in the shader (`SAC`), in the rod (the full throat presses on the rock) and in the tests. Folds are worked out in the shader, their depth goes with how much the skin is gathered (`vG.x`); where the body bends, the inner side is bunched and creased (`vG.y`).
- To correct it from film: `breath` in the card. `delay` in seconds behind the jaw (the followers are tuned to it), `sac` `cheek` `chamber` in head lengths at a full breath, `lift` degrees, `pouch` 1.15 = a little more than a tight skin, `fold` `crease` depth in head lengths, `dip` metres. `breathtest.mjs` measures whether they come out.
- Resting: every point sinks until its underside meets the plane it feels below (`rests` in morayrig.js). When it leaves, the line on which it lies becomes its way. `Gap` in morayview.js is the dark on the rock under it (1 call, 320 triangles, within 5 m).

## Checks (reef/moray)
Round 2: `node breathtest.mjs` (order, delays, amounts), `cliptest.mjs` (teeth, lips, lining against one another at ten gapes), `pouch.mjs` (hollow under the jaw), `resttest.mjs` (what lies on rock), `starttest.mjs` (startled), `cuttest.mjs` (sorting in pieces), `breathstrip.mjs` (one breath without a browser; `shade.mjs` is the vertex shader once more in plain sums: change both together). `when.sh` starts a command when the load is under 7.
`node formtest.mjs`, `node rigtest.mjs`, `node mindtest.mjs [hole|ledge]`, `node homes.mjs 1` with `HUNT=1` (real ground of seed 1, about 60 s; it uses the ground files under `ray/tmp`), `node prof.mjs`; pictures: `shot.mjs`, `strips.mjs`, `reefshot.mjs`.
`node reeftest.mjs 1`: the class of the page itself on the real ground of seed 1, without pictures.

`glsl.mjs`: the final shader texts through glslangValidator. `one.mjs`: all pictures of the judge in one browser session. `restlook.mjs`: how it lies on the rock, without a browser.

## Round 3: what changed
- Jaw (`bent` in morayform.js, the same in the shader and, through it, in `shade.mjs` and `EelRig.skin`): no hinge at the corner of the mouth but a bend of .28 HL whose middle lies .08 HL behind the corner (`mouth.joint`: behind, spread, corner = how much of it the corner follows, give = seconds the front of the jaw is late). Both lips share the corner (`jaw`). The slack skin is added after the bend and hangs nearly straight down. The pouch is wider and flatter (middle at s .076).
- Sides: `cheek` .037, `chamber` .043; rear throat falls nearly as far as the front. Loose skin: `slosh` in moraybreath.js, moved by its own weight (`over`); `push` lets it go on when the body is stopped or thrown.
- Pressing: `floor` (row 2 of the sheet) says where the rock begins under each point; the shader lays the skin flat there and pushes it aside. `home.press` .021 HL, throat only. The open jaw counts as body (`breathe`).
- Light (`lightOf` in morayview.js): asked at four places round the body, sky and sun, kept along the way of the animal and not on its body; `uGlim` in the vertex shader. In and about its hole (`lodge`) it takes the place of the sharp shadow map.
- Plants: until now the morays knew rock and standing corals only; a sea whip went through a jaw. New file `moraygarden.js`: where the body lay in its trial and swam on its round is kept (`find.lane`); plants whose drawn shape reaches in there are left out (`Plants.end`, as for anemones). Seed 1: 23 of 15 032. `__fish.morays.bare` = left out, of, ms in all, longest slice.
- `Gap` lies on the rock as drawn, only where rock has been felt right under it, at most .72 dark. Bench rock: crack rough and open like a funnel, no pipe.
- The way of the hunt is planned by looking .6 m ahead along nine bows (`grow`, `free`); before, some ways ran through rock. On coming home what it had felt before is forgotten (`settle`); before, that made a jump of up to 2.6 m/s in about half the trips.
- Switches in the card: `breath.yawn.on`, `home.shy`, `gap` (false = off; absent = on).
- `morayreef.js`: lightOf is given the sun.

## Checks of round 3
`sides.mjs` (front and above, width), `overtest.mjs 3` (loose skin), `jawtest.mjs` (jaw in rock), `hometest.mjs 1 50` (many trips, jumps), `waytest.mjs 1 60` (planned ways), `lamptest.mjs` (light into the hole), `benchcheck.mjs` (bench version: errors, missing files), `one3.mjs` (all pictures). `COPY=../some_copy` runs most of them on another copy. `glsl.mjs` also finds one name with two types. `mindtest` still tells three runs of four with the neck .025-.028 L off the way of the head 2.5 s after leaving, in open water (mark .02). Two runs touch the sand or rock by 2.1 mm on coming home (mark 2.0), since the pressing was made to end sooner behind the head.
State before round 3: `tmp/r3start`. The round 1 files that lay in `tmp/` were overwritten by mistake.

## Round 4: what changed
- Snout: the round front gets its own share of the skin picture (`TIP`, `FACE`, `along`, `backAlong` in morayform.js, the same in the shader). Fangs stand in the gum. Fin: near its top edge the frame is averaged over .07 L (`bend`), dark marks fade at the front edge.
- Contact shade (`Gap`): dark under .03 HL of gap, gone at .10 HL; only where rock was felt right under it. It takes away the light that comes off the rock, never the haze before it (`waterFog` in its shader); without that it stood as a black line in the water of a dim hollow. A ring is reckoned again only after .5 mm of movement.
- Homes: the animal is laid into every candidate at four reaches and two heights of the head (`REACH`, `RISE` in morayreef.js), and what comes of it is graded (`worthOf` in morayhomes.js, `gradeOf`): throat on something, little in the open water, rock overhead behind it, light on the head, room to look about, and at most .62 L to be seen of it from in front and the sides (a wide low cave gives .80: one sees the whole animal). Two good ones are enough. `home.reach`, `home.rise` belong to the home.
- `home.turn`: how far the head may turn to either side before a rock stands there (`worthOf`); `mouthOf`: room before the mouth. Each home is tried with somebody looking at it from the right, the left and in front.
- Unseen (`step` in morayreef.js): out of the picture (with .1 m and a tenth of the distance to spare), behind rock (`view.hidden`, as the fish) or farther than 12 m (22 m when it is out): only the clock of the breath, every .4 s (`dozes`); no rig, no light. It does not set out unseen; one that is out waits, and after 30 s unseen it is at home again (`back`).
- Light round the body only after a centimetre of movement, and every 20 s for the sun (`lights`).
- Looking for homes waits until the ground is there (`wait`), uses the page's own list of corals, and gets its boxes ready in pieces (`Near.ready`). Plants in smaller pieces.
- Not done: leaving out the back part of the body at home. It slides with the front all the time (the slow in and out), so it cannot simply stand still; it would save about a third of the rig.

## Shared files, a few lines each
fishcast.js, animalbench.js, cards/animals.json; reefpage.js: one place in the tick (`fish.morays.wait`, the shared coral list, `garden`); livingshade.js is the one of the ray's copy.

## Round 9 (posture and homes; in `work_mq`)
Why: a diver looked at both live animals: heads lie too low, too much of the body shows, they should come out now and then.
**A. Posture.** Photographs measured: fauna/sheet/giantmoray.md 3b4. Cause was ours: rise -0.3..0.08 and nod .138 came out of the search, and the way the head sank with its weight was not made up for.
- card `home.tilt`: how the skull lies at rest, how often it looks down, how far it follows a diver, limits (species: another moray gets its own).
- morayrig.js `looks`: the head is held where it wants to look (`hold`, a slow regulator on the real line of the skull, `tilt`), so neither weight, nor rim, nor the bow of the neck pulls it down; off in a yawn and deep in the hole. `front(home)`: level ahead of a door that opens upwards. `nod` is gone everywhere.
- moraymind.js: glances take their height from the card; following a diver goes on from the middle of it.
- morayfile.js: `held` kept in the file, `nod` no longer.
- tilttest.mjs: ten minutes at rest and the diver at four heights.
**B. Homes.** morayhomes.js `homesOf` is new: (1) places among rock with one free, light way out, by the coarse box; (2) moved to the middle of the hole and measured against the drawn faces on eight sides (`DOOR`: on 6 of 8 rock nearer than 1.05 body heights, the narrower opening under 1.9); (3) the way in, found like water by 5 cm steps, with a price on light and on being seen from places 1.1 m round the door. `worthOf` has `most` (what the worst place shows; a crack narrower than 3.6 cm does not count). morayreef.js: `NECK` (how steeply it rises, against the horizontal) for `RISE`, `gradeOf` with the new marks.
- tools/seascape/morayhomes.mjs [seed]: runs by itself, 3-4 minutes; tells every door with its hidden way and what an animal laid in it is worth; writes nothing if none is good enough. MOST=.85 takes them all the same, NOT=x,z;x,z leaves homes near these places empty.
- Where a reef has no file the search runs in the page with fewer tries (2600 doors, 60 ways).
- What of the species is still in code, for the next moray: pattern and colours of the skin in morayskin.js (the spots, freckles, olive head, throat folds LZ0/LZ1/LX) and moraybreath.js `grooves` (places of the folds); neck limits `tight` in morayrig.js (radii .9, .30, .17 m); startle and shyness numbers in moraymind.js (1.5-3.5 s looks down, 6-17 s between glances).

## Round 12 (skin; made in `work_moraysoft`, then put into `work_mq`)
Measured on user_moray/breath.mp4 (honeycomb moray from the side; tools tmp/film3: trk2.py, an2.py, depth.py, strain.py, pic.py). One whole breath, 3.2 s. Throat fullest as the mouth shuts, drawn in ahead of the jaw (.70 / .45 / .20 s, front / middle / back), 6-7 % of a jaw for 10 degrees of gape; skin squeezed 11-16 % across the folds, little along. No trustworthy number for sliding along the body: the head turns in depth. Not measured: depth of the folds, wide opening.
- moraybreath.js: throat, cheek, chamber, skin follow the planned breath (`pump`: lead, of, per, soft), .5 at shut, lower as it opens; in a yawn after the jaw as before (`delay`). `past`: the old followers, only for the gill hole. `folds`: rolls, round on top with a narrow crease, count on the card (`rolls`), uneven.
- morayskin.js: two places in `bend` (zone of the folds no longer hangs on the swelling; gathered as the throat draws in; floor of the mouth follows both ways).
- card: pump, rolls, fold, sac (NEW MEANING: throat line for 10 degrees of gape), rest, way, slip 0, over 1 (settling, taste).
- moraymaker.js: 1.5 s before the first picture.
- Tests: breathtest rewritten to this film (the old one: tmp/breathtest_r11.mjs); rigtest: 13-24 breaths a minute, delay of the throat only in breathtest. Strips: skinstrip.sh, filmover.py (film; stays in our folders). frame.mjs: time of a picture, two benches by turns.

## Round 11 (neck and stillness; in `work_mq`)
Seen by the person: "a permanently bent neck", "very stiff". Cause of the bend: the neck sank up to 8.5 cm on to the ledge (`rests`), and the regulator of the head (`hold`, up to .9 rad) lifted the skull again at s .2.
- morayrig.js `bow`: from .26 L behind the snout's place at rest (`back`) to the skull one curve that is turned evenly (`bend`: at most 1.4 times the mean); on it an S to the side and one in height (`moods`: s, h, tip, lie; masses on soft springs, `lives`), the push of the swell (`surge`; `world.swell` {toward, period} if the world has one), the breath running back (`breathed`). Never narrower than `home.neck.bow`; with little neck it turns less. `rests`: the free part is carried; only `lie` lets it down. `eased`: the line itself bends out of the way of rock. `feel`: a second plane over the crown. `fits`: how much room a pose would leave.
- moraymind.js `stirs`: weight to the other side every 3-10 s, another place every 25-60 s, throat down in a tenth of them; `tame`: turns the head less where a rim is in the way.
- card: `home.neck`, `home.reach`, `home.seen`. morayfile.js FORM 3 (moods, neck): homes to be made anew.
- moraybench.js: the hole has a door of .22 m now, reach .133; the sill is short.
- Test: `lifetest.mjs` (OUT=1 half out). `mindtest`: "off the way" is measured from the way of the neck, rock by the side of the drawn face; `resttest`: weight on rock within .35 m of the door.

## Round 10 (swimming and coming out; in `work_mq`)
Source: ref/user_moray/swim.mp4 and hunt.mp4, honeycomb moray, sent by the person; for measuring only.
How: four moments of swim.mp4 (41, 57, 73, 97), both edges of the body marked by hand, and a band with the height and width of a moray laid over them (one wave, one roll, one camera for all; median error 15 px where the body is 200-260 px high). Moment 41 fits badly and was left out of the roll. Size of the animals not known. A: counted or seen directly; B: within about 15 %; C: within 30-50 %.

| what | film | sure | ours before (card, 1.5 m) | difference |
|---|---|---|---|---|
| waves on the body | 2.5 (length of a wave .37-.43 L) in steady swimming over sand (swim.mp4); about 1 (wave near 1 L) in easy swimming (hunt.mp4 10-15 s, by eye) | B; C | 1.7-1.9 (.52-.60 L) | between the two |
| height of the wave, middle to one side | .05-.06 L and nearly the same from the neck to the tail | B | head .012, neck .02, middle .045, tail .09 L | **ours stands still in front and whips behind** |
| head | the line of the snout goes .03-.05 L to either side, and the head turns with it | C | .012 L | **too steady** |
| beats | .63-.69 a second (fit over four moments), 1.35 and 1.7 s between two bends at the head | B | .9 at cruising | too quick |
| speed of travel | .17-.26 L/s against a stick on the ground (swim), about .2 (hunt) | C | .30 | too quick |
| travel against wave | .8 (.65-.95) | C | .65 | within the error |
| roll with the wave | about 30 deg to either side (20-60), a quarter of a beat ahead of the sideways swing: the back leans the way that part is moving; begins at the neck. With no roll the outline cannot be explained (sum of errors 35-50 % larger, at every height of camera tried) | C for the size, B that it is there | up to 19 deg at the tail only, under 3 in the front half | **the largest difference** |
| sharp turn (swim 4.1-5.5 s) | about 140 deg in 1.1 s, 120-130 deg/s at the head; bow .14-.17 L narrow; the bend stays within .06 L of one place and the body runs through it; ahead of it no wave for 1.5 s, behind it the wave goes on | B | bow never under .24 L, wave everywhere | **too wide** |
| hunting (hunt 23-35 s, the camera man jumped before) | head down in rubble, two searches of 2 and 5 s, nearly still for 3.5 s in the second; rear half stays in place for 11 s; body folded back over itself once in 1.5 s; then the head comes up to about .25-.3 L in 3 s, neck 40 deg up, and it goes on; belly within half a body height of the ground | C | nothing of it | **missing** |
| back fin | up all the time, highest behind the head, also when hunting | B | up | none |
| other fish | 2-3 small wrasses, one goatfish within .5 L of the head while it hunts | A | none | not built, as ordered |

Carried over to the giant moray: the mechanics (roll, wave that begins at the neck, narrow bow, body through one place). Times are scaled: a heavier animal beats more slowly. All that is an ESTIMATE; no film of a swimming giant was measured.

To check on the giant in the mouth and breath round (reported by the honeycomb agent from a reviewer's measuring of their animal; not yet looked at here): mouth from the front too black and too blue (`inside`, part==1, wet .85); dark triangles at the roof teeth (part==3); sharp corner of the lip at the snout (edge() in morayform.js, now `mouth.round` in their join); throat hanging at s .05-.12; two hard glints in the eye; gill a flat oval and no slit. Their shader words: work_hc/src/seascape/moraynetlook.js.

## Round 8 (against the film; in `work_mq`, made from `work_mp`)
Source: film sent by the person (giantmoray_film/eel.mp4; public film "Moray Eel Breathing", another species). 15.5 s, 30 pictures a second. Whether it was slowed down before is not known: all times are the times of the film. Measured on the picture with the movement of the camera taken out (200-780 points of the rock a picture, 1-2 px), 72 skin spots followed, mouth marked by hand every .3 s and followed between. Jaw length = front of the upper lip to corner of the mouth, about 250 px (235-275). Angles in depth come from eight reckonings with different assumptions; the spread is given. Sure: A within about 10 %, B within about 25 %, C only the direction.

| what | film | sure | ours before (work_mo) | difference |
|---|---|---|---|---|
| a breath | 2.3-2.4 s, 25-26 a minute (2 full ones) | A | 2.19 s, 27 a minute | none |
| its shape | opens .75 s (slow at first, 1.1 s once), wide .3-.4 s, shuts .40-.55 s, shut .6-.9 s | A | opens .8, wide .1, shuts .9, shut .2-.6 | shuts twice as slowly as real, no real pause when wide |
| mouth when shut | gap 2 % of a jaw length, 1 deg: really shut | A | 9 deg, never shut | **wrong** |
| mouth when wide, breath | gap .16-.17 jaw, 8 deg (6-10), all five breaths alike | B | 20 deg (15-24) | **twice too wide** |
| who opens it, breath | upper head 20-30 % (3 breaths from the front), 80 % and more in two from the side; shutting is done by the lower jaw alone | C | upper head 18 % | upper head should do more when opening, sink with a delay |
| gill chamber behind the corner | fills backward and down by 8 % of a jaw, .36-.46 s behind the jaw; clear in the one breath seen from the side | B | .34 s, .043 HL = 9 % | none |
| throat (front, under the jaw) | goes with the head; own swelling under 3 % of a jaw; outline of the sack hardly changes | B | .056 HL = 12 % | **four times too much** |
| cheek in front of the eye, skull | do not swell at all | A | nothing in front of the eye | none |
| yawn, whole | 5.6 s | A | 3.6 s | too short |
| its way | 70 % open in 1.1 s, then creeps on for 1.5 s to the widest; within 15 % of the widest 1.8 s; falls to half in .5 s; **rests there, 50 to 33 %, for 1.2 s**; shuts in .6 s | A | up 1.4, held .6, down 1.3, one smooth curve | shape wrong |
| yawn, angle at the corner of the mouth | 80 deg (70-90); gap 1.25 jaw lengths (1.13-1.38); turn in the joint 60-70 | B | 39 deg, .69 jaw lengths, joint 34 | **half** |
| upper head in the yawn | takes 40 % of the opening (.37-.41 in all reckonings): +25 deg (15-28), the lower jaw -31 | A | lifts 6.7 of 39 | **far too little** |
| head before the yawn | rears up .9 s BEFORE the mouth opens: eye +.38 jaw length in 1.5 s | A | nothing before; +.25-.31 with the mouth | not there |
| head after it | sinks .70 jaw length in 5 s, 20 deg nose down from the rest before | A | back at once | not there |
| turn while shutting | 43 deg (31-61), from the widest to shut, at most 25 deg a second; turns back 30 deg in the next 4 s | B | 8 deg, by chance | not there |
| sway between | drifts .05 jaw length a second, never still, nodding .03 with each breath | A | about alike, nod .01 | small |
| throat in the yawn | the sack is pushed back and down by the lower jaw, round, smooth; folds beneath the jaw are pressed short, stand up steep | B | sack .33 rad² law, made for 34 deg | must be seen |
| long folds | 2 long and 1-2 short grooves a side. 1: close under and beside the lower jaw, from .15 jaw behind the chin to the neck, 1.2 jaw long. 2: starts under the corner of the mouth, .7 long. 3: below, .2 long. .12-.16 jaw apart, 45-60 deg steep with the mouth open, flat when shut | A | about 5 a side, all behind .05 L, all alike, 6.2 rounds from belly to flank | too many, too even; the long one under the jaw is missing |
| fine creases | fan of 8-10 behind the corner of the mouth, .025 jaw apart, lying lengthwise | A | across only, .012 L = .18 jaw apart | fan is missing |

All of it again: `tmp/film/` (stab, track, marks, kinq, skin .py); ours in the same measures: `filmtest.mjs`.

## Round 7 (the first minute; in `work_mo`, not in `work_moray`)

- Measured with `early7.mjs <copy> <seconds>` (page as on a telephone, own time by part; `DEN=1`: 3 m before den A) and `prep7.mjs` (node). Most of it was not the rock: building the programs, and the table of the skin painter.
- `morayreef.js`: one `work()` a picture for everything that is made ready, .7 ms, nothing before `wait` is over; homes, view, programs (`early.js`), small skin only for a moray nearer than 14 m or in view; the rock from 9 m on and only what the animal can reach (`sorted`, `ready(.., by)`).
- `morayform.js`: the painter's table and the eye are made in the thread of the nets. `morayskin.js`: shader text once a card. `reefmark.js`, `morayfile.js`, `touch.js`: the same sums in pieces. `fishcast.js`: morays are stepped before the fish are there. `reefpage.js`: ground shapes shared with the diver.
- Files as they were: `tmp/r7start`.

## Round 6 (two repairs after the fifth look)

- Startle (`moraymind.js`): the head goes at least .25 L back from where it lay, as far as the hole is long, no longer to a fixed depth. `morayrig.js`: the spacing of the rod (`spaced`) also runs at home, for the head coming into the doorway.
- Mouth (`morayskin.js`, part 1): light from the surroundings in the front of the floor, only where the sun itself reaches the head (shadow map asked .16 m towards the sun, above the skull). The lamp value alone does not do: den B has .57, den A .41.
- No home data and no card changed: `cards/moray_homes.json` stays valid. Test: `back.mjs` (startle in the homes of the file); pictures `judge126`.

## Round 5
- Inside of the mouth (`morayskin.js`, part 1): the place's own light reached it already (`open`, the den's shade), but the floor looks straight up and took the whole sky, three times what a cheek gets, as if there were no head above it. Now each place only gets what it sees through the gap between the jaws (own side, far side, front; from the gape of the moment), and the sun itself only falls into a yawn. Half the width of the mouth goes along in the net (`uv.x`). Tongue pad lower.
- Crown duller and a third darker; the lip's colour ends before the corner of the mouth, which runs out dark into the cheek.
- Homes: `sag` (how far neck and head go down to ground under the throat) and `nod` (head down along falling ground), both from `under`; reach .16 added; `chin` and `wide` count in the grade. After a change of these: make the file anew.
- `cards/moray_homes.json`: homes, how each lies there, the round, contact places, plants left out, and the mark of the reef. `morayfile.js` packs and unpacks; `reefmark.js` is the mark, word for word from raybeds.js (`ray` in it is the hash of the asking animal's card): after merging, raybeds.js can import it from there.
- **Make anew:** `node tools/seascape/morayhomes.mjs`. **Check:** `node tools/seascape/morayhomestest.mjs` (ends with 1 if anything does not fit). New rock, loose pieces, standers, plants or a changed moray card: make anew. The plants are not in the mark: they are compared by themselves, and if only they differ, only they are gone through in the page.
- In the page: fits: no search; the rock round a moray is made ready in small steps once the diver is within 14 m, until then it holds to what the file says and does not go out. Does not fit: a warning, and today's search at .35 ms a picture. `window.__moraysearch = true` before loading forces the search; `rouse()` makes everything ready at once (pictures, tests).

- Rod (`morayrig.js`): a part lying between two stones remembers both at home (`wall2`), and lying still it is eased off a stone; before, such a part deep in the rock popped 15 mm three times a second, unseen but all the time.
- `spaced` in the rod: the line neck and head are to follow at home gets its true length back after smoothing and is never bent more than the neck can (.88 of the limit). Before, at a strong turn of the head the rod was longer than its line, buckled, and the head snapped 4-5 cm aside in a quarter of a second, every ten seconds or so. `freeunder.mjs` shows it: height over the ground, every movement over 2.4 mm a picture, `BOW=`, `LOOK=`.
- `filetest.mjs`: homes packed and read back on the reef in node, times in time of the processor.

- Brightness in `judge125` (of 255, `lum.py`): den A floor 39 in front, 23 middle and corner; jaw side 33, cheek 87. Den B 46, 22, 22; jaw side 33, cheek 42. Yawn on the bench 54 in front, 17 and 16 in the throat, cheek 127. Crown 216 to 166.
- Still there: a part of the body deep in the rock of den A (point 24) moves 4-5 mm at once now and then; the chin in den A lies on a stick of rubble, beside it up to 3-4 cm are free; on the node reef the search finds only one home, in the page two.

## Checks of round 4
`cost.mjs` (what a picture costs: near, far, looking away), `flee2.mjs` (the startle in every home: speed, height of the head), `worth.mjs`, `reeftest.mjs` with `PATHF=` (a diver's way saved by reefshot.mjs), `JUDGED=1` (every home looked at), `EVERY=4`. `dens.sh`: all pictures of the homes and the startle in one browser session.

## Where it stood (round 2)
- All checks met but one: on leaving, the body lies .020-.021 L off the way of the head in three of four runs (mark .02; round 1: .022).
- Real ground, seed 1 (only this one tried): 3 homes, one goes out (39 s round), 0.0, 0.0 and 2.9 mm in rock; the 2.9 is the edge of the belly fin.
- Near net 11 963 triangles, the folds of the throat are in it; paid for with fewer rows at the rear and in the mouth.
- Looking for homes: 4.9 s of work (was 8.2). Measured in node on a loaded machine: 99 of 100 slices within 8 ms, longest 23 (was 97): still over the 3 ms asked for. The longest is the list of all corals being made (`StandTouch.get` in touch.js, shared), once.

## Not made, not checked
- Amounts and delays of the breath are estimates until there is film.
- Folds are fewer and softer than in photographs, above all on the cheek and behind the gill; the net of fine wrinkles on the nape is hardly seen. Body still too pale and its marks too hard when it swims; olive of the head weak; front of the back fin still a little uneven and streaked, lower than in the photographs.
- The quick flight (.50 s) is only measured, not pictured: the button "Draw back" shows the slow one.
- Turning round inside the rock is not swum: once wholly in, it is set down facing out, unseen. It does not see other animals, and fish do not make way for it. No cleaner yet. Nothing sets `dusk`.
- (Round 3: opened, seed 1, pictures `judge123/9_in_the_reef.jpg`; frame times still not measured on a quiet machine.) The reef page itself was not opened in round 2 (no moment with load under 7); its class ran on the real ground in node. Cost in the page is therefore not measured since round 1. To do it: `COLS=3 W=720 H=520 STEPS="$(cat tmp/st.json)" ./when.sh node reefshot.mjs out.jpg`.
- Not tried on a phone.

## Round 13: honeycomb half out, head form
- Breath: `sac` in the giant's card is .041 and now means the throat line for 10 degrees of gape; the bag's profile was moved back (moraybreath.js, both in `sacAt` and in the shader). `shapeOf` in morayreef.js: homes depend only on form, mouth, vent, swim, home, trips; skin, breath and colour need no new search. moraymaker.js: behaviour buttons kept, `settle()` before the first drawing.
- honeycomb/join.py: `trips.peek.up` -16 for the honeycomb (giant 2). With the tilt it has at the door it stood like a post 67 % of the time half out. Test: posttest.mjs <copy> <card>.
- honeycomb/join.py: TOP, LOW, EYE: outline of the head from breath.mp4 (10.6 s shut, 12.7 s open), tool tmp/film3/form.py. Older text: tmp/join_before_form.py. The head form and `trips` are part of `shapeOf`, so the honeycomb's homes mark changes.
- CARD=moray_honeycomb now works for jawtest, mindtest, triptest, resttest, starttest, breathtest, formtest, cliptest. formtest compares with the giant's measures and does not fit the honeycomb.
- Added to the series: live/turnback.mjs and live/huntall.mjs.

## Round 14: honeycomb teeth, back fin, folds, eye (12:05)
- head2.py <copy>: shared files, three switches on a card, off when absent (giant unchanged): `teeth.hide` (teeth stand back in the gum, come out between gapes of 14 and 30 degrees), `breath.slant` (folds run down and back, start nearer the corner of the mouth), `breath.shade`. In work_mq and work_moraysoft. A copy needs head2.py AND honeycomb/join.py.
- join.py: FIN, TEETH, CALM (iris, ring), LOOK (moraynetskin.js: ring, corner of the mouth), lip .0024, rolls 6.5, fold .047, slant 3.5, shade .62, fan .0015. Before: tmp/join_stage_head.py.
- cliptest.mjs mixed in the giant's card through breathstrip.mjs until now: its figures for the honeycomb in round 13 were wrong. HIDE=1 tests the teeth drawn back.
- Way home with a diver near, first home, called at 29 s (tmp/late.mjs): new mind 78 s and 18.8 m swum, old one (live/tb) 48 s and 11.7 m, both .24 m/s. An extra loop, not a slower swim. Not mended.
- Yawn, parked for later: tmp/morayskin_yawn_saturday.js and tmp/giant_yawn_saturday.json are BROKEN as they stand: in BEND the card is called `c`, not `card`, and "rolls" went into the wrong place of the card (the text entry under `from`). Idea and film reading: in front the sack stays one smooth ball, at the side below the corner of the mouth about four thick rolls. Tool: yawnstrip.sh.

## Homes on the final rock (from the rocks maker, work_rh)
- work_rh/src/seascape/cards/moray_homes.json: 3.18,3.02,-4.99 (goes out); -9.68,4.29,-13.21; 0.73,3.37,-12.81. Outputs: rf/den/homes_final.txt, rf/den/last2/homestest.txt.
- Keep its fishroom.js and fishrock.js when copying over: dens behind thin walls had been counted as solid.
- To do: the trial in the search should also ask for the jump. It passed -2.30,4.28,-12.35, where morayhomestest then saw 4 to 5 mm in a sixtieth of a second; the hole was narrowed instead.
