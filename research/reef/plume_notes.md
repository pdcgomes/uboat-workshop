# The diver breathes: notes on the plume

**Take `work_p4/`** (round three; made from `work_s`, the live one). Changed against it, in `src/seascape/`: `plume.js`, `plumeroof.js`, `divesound.js`, and two files that are not the plume's: `shoal.js`, `reefpage.js` (one line). In `tools/seascape/`: `plumejobs.mjs`, `divehear.mjs`. Paths below are under `work_p4/`. `work_p3/` lost against round one and is not used; what is said of it below under Round two stays as a record.

## Round three

The make-up of round one, with these changes:

- **Big ones:** two lead each breath (`LEAD`). Of the others every third is there, a quarter smaller, and comes to be seen only between 1.4 and 2.8 s after it left. Small ones above 7 mm are drawn smaller for the first seconds. So it is all fine close to the eye.
- **Both sides, never alike:** 42 to 67 % of the weaker side's air goes over to the other (`o.side`). Air beyond the rim of the view is drawn in to it.
- **Column:** `loosen()` widens it by up to half and lets it wander by 15 cm; the same sums in the shader and in `place()`.
- **From below:** the middle of a bowl is deep blue, with a sickle of light across from the sun; from afar the sickle is broader. Rings at the surface are broken arcs.
- **Under stone:** a big one bursts into nine; bubbles that lie together grow to 32 mm at most. **The pool is left out:** it did not get to look like thin silver. Its code is only in `work_p3/`.
- **Fish:** pushed for .8 s, then drawn back to the distance they had (`far0`).
- **Sound:** as in round two (no loops, quieter); it was not part of the comparison.

Measured 29 December, 03:26 to 03:35, live version in brackets:

- Seen of the view, mean over 21 s: still 1.0 % (1.7), swimming at .3 .8 (1.4), .55 .7 (1.4), .8 .8 (1.4). Under half a percent in view: 71 to 80 % of the time (60 to 73). Longest in the middle .27 s.
- Wide ones (over 5 cm) in view at once: at most 2 (4).
- Main thread .02 to .04 ms in the mean, under rock .14 to .31; triangles at most 11,422; 2 calls more.
- Bubbles in rock: 1 of 64,794 places looked at, 4 mm deep (0 of 66,429). With a stumbling clock, before the last change: 7 of 60,212 (4 of 55,862).
- Fish with a breath every 7 s: in rock 179 of 391,600 looks, no more than without breaths before the change (186); bites 42.7 (mark 43) just miss; otherwise the lines missed are the ones missed before.
- Fish: 11 to 21 cm farther off after 1 s; at 5 s -3 to 4 cm in six groups, 7 to 13 in four.

## Round two

Measured 29 December, 02:42 to 03:02, on the shared machine:

- Main thread .05 to .22 ms a picture in the mean (four places), 95 of 100 under .4, worst 12 ms; under rock .14 to .48. Triangles at most 13,934, 2 calls more.
- Cover upright, left and right third: still 3.9 and 5.0 %, swimming at .3 3.4 and 4.4, .55 2.7 and 2.6, .8 5.6 and 3.4; longest in the middle .27 s. Lying: left 2.7 to 4.9, right 2.1 to 3.5, middle .07 s. (Upright before the last change of sizes; .8 again after it: 6.2 and 3.8.)
- In rock: none of 37,190 places looked at; with a stumbling clock (`STALL=1`) 1 of 31,196, 2.5 cm deep.
- Fish: farther from the breath by 14 to 26 cm after 1 s, most at 2 to 3 s (16 to 31), after 5 s still 6 to 25: they go off, but come back too slowly. One group of anemonefish does not stir.
- `fishtest.mjs`: the same lines are missed as before the change. With breaths among them, before the last change (the drawing back): fish in rock 310 of 391,600 looks, within the mark, no new line missed. With the last change that run was stopped before its second half: bites 41.7 (mark 43) and hiding 2.03 s (mark 2) just missed, fish in rock NOT looked at again.
- Sound: -36 dB in the mean, peak -12 (`check.py`, 90 s). The boat page's saved pieces: -25 to -36. No line more than 4 dB over its surroundings; no repeat found (loudness .17, wave .04). 110 steps stand out from their surroundings: most likely the reef's crackle, not proved to be free of clicks.

- **Both sides:** each breath leaves on both sides at once; `uSide` holds how much goes left or right (chance, the turn of the head, the drift). Bubbles beyond the rim of the view are drawn in to the rim, or the right stream would not be seen at all.
- **Bowls:** from below the floor of a cap mirrors sand, diver and light, with a bright crescent on one side and small ones trailing.
- **Column:** gulps (`gulp`, `loosen`), sizes (`grain`), wider with height. The same sums stand in the shader and in `place()`: change both.
- **Pool:** `plumepool.js`, a grid of 40 x 40 cells of 7 cm; air creeps to the higher roof and spills at the rim. Worked every second picture, and only within 6 m.
- **Sound:** sea and reef are pieces of 5 to 9 s from anywhere in what was made, each fading into the next, not loops. Bands half an octave apart: whole ones hummed in stripes.

## What it is

- In Swim the one who looks is a diver: in, a rest with full lungs, out, and in again. Out of the mouth come bubbles, past both edges of the mask, and a column stays behind and climbs to the surface.
- There is no switch. It is on in Swim and off in the free view and in White. `?breath=1` in the address keeps it on in the free view too (for tests), `?nobob` keeps the eye still.
- Six breaths were worked out once with the full sums of `workb2` (its look was liked) and packed: `src/seascape/cards/breaths.bin`, 1,387,180 bytes. The page only plays them back, in the vertex shader. Chance gives each its size (7 % up or down, with the time that belongs to that size), its side, its turn and its moment. The same breath never comes twice running.

## Files

New:

| file | what |
|---|---|
| `src/seascape/plume.js` | plays the breaths, draws them, rings and froth at the surface |
| `src/seascape/plumeroof.js` | bubbles under stone: heights of the roof, and the loose bubbles that run along it |
| `src/seascape/breather.js` | the rhythm, the lungs, the slow rise of the eye |
| `src/seascape/divesound.js` | breath and reef as sound, made from chance and filters, no recording in it |
| `src/seascape/swell.js` | the same file as in the joined reef |
| `src/seascape/cards/breaths.bin` | the six breaths. **Must be on the list of files that are published** |
| `tools/seascape/breathraw.mjs`, `breathpack.mjs` | make `breaths.bin` anew |
| `tools/seascape/plumeshot.mjs`, `plumejobs.mjs` | film strips and measurements in the page |
| `tools/seascape/plumerise.mjs`, `breathtest.mjs`, `divehear.mjs` | rise speed, rhythm, sound as a file |

Changed:

- `src/seascape/reefpage.js`: the two imports `Plume`, `DiveSound`; the three lines under "the diver breathes"; `breathe(dt);` straight after `stand.sway(time);` in `tick` (it must come after the swell has been set); `__plume` and `__ear` on `window`; in the last line, before `fish.on = …`, `plume = new Plume(…); plume.open(…)`.
- `reef.html`: one button, `<button id="sound" …>Sound</button>`, after White.
- `swim.js`: nothing. `shoal.js`, `diver.js`: not touched.

**To take over:** take `work_p2` whole, or copy the new files and put in the lines above by hand. The current is the page's one swell (`near.swell`, else `stand.swell`). The net of light and the shafts come from `sunnet.js`, the curve of brightness is that of `groundskin.js` written out again in `film` in `plume.js`: change it there too. The plume reads `uScatter`, `uExt`, `uAmb`, `uSunDir`, `uSunPow`, `uKd`, `uGain`, `uDeep`, `uWet`, `uEye`, `uRay`, `uLean`, `uRayK` and `S.deep`; if a name changes there, change it in `LOOK` in `plume.js`.

## The fish

`plume.puff = { at: [x, y, z], power: 0 to 1, t }` is set when a breath begins; `plume.t` is the plume's own clock. Done in `shoal.js`: fish up to 12 cm within 1 m, not those hidden, cleaning or in flight, are pushed aside for 1 s and then drawn back. Each further breath at the same place counts less, `1 / (1 + n / 3)` (guess).

## Under a ledge

- When there is stone in the column over the mouth, every bubble's way is looked at as it leaves. Those that would meet stone are taken over by the main thread shortly before (at most 1,100 at once): they rise, flatten under the roof, run up its slope, stick where it is almost level, melt together into silver patches and spill over the edge, where they round off and rise again.
- The height of the roof is asked from the drawn ground itself, every 7 cm. Of the corals only tables and plates wider than half a metre count.

## Numbers

**Cost** (joined reef, page 390 by 700, swimming, 60 pictures a second by a clock of its own, two times four runs of 15 s):

| | asked | measured |
|---|---|---|
| main thread, open water, a picture | .5 ms | mean .02 to .08 ms, 95 of 100 under .1 to .2 ms, worst .3 to 10.2 ms |
| main thread, five breaths under a ledge | .5 ms | mean .13 to .39 ms, 95 of 100 under .3 to .8 ms, worst 1.7 to 16.6 ms (the first time a rock is asked) |
| calls more | 3 | 2 |
| triangles | 25,000 | 9,000 to 12,000 at most in a run; the ceiling in the code is 23,200 and a few patches |
| recorded breaths | 1.5 MB | 1.39 MB |

So the mean keeps the .5 ms, single pictures do not.

The handing over to the graphics card could not be told from nothing. The cost on the graphics card itself is **not measured**: there is none on this machine.

**Rise speed, m/s** (older reef, not measured again, the breaths are the same; three breaths; recorded in full / as played):

| size | alone in still water | 1 to 2 s | 3 to 5 s | 7 to 11 s |
|---|---|---|---|---|
| under 1.5 mm | .09 | .51 / .47 | .34 / .33 | .30 / .30 |
| 1.5 to 3 mm | .28 | .54 / .50 | .38 / .37 | .33 / .32 |
| 3 to 6 mm | .23 | .49 / .47 | .35 / .34 | .30 / .29 |
| 6 to 12 mm | .24 | .47 / .47 | .35 / .36 | .31 / .30 |
| 12 to 25 mm | .31 | .56 / .55 | .39 / .39 | .34 / .33 |
| 25 to 60 mm | .41 | .71 / .64 | .48 / .46 | .41 / .41 |
| over 60 mm | .41 | .73 / .73 | .56 / .55 | .48 / .48 |

Within 3 %, but 25 to 60 mm is 10 % slow in the second second. They grow with the cube root of the pressure, as in the full sums.

**No bubble in the rock** (joined reef, five ledges, five breaths under each, counted against the drawn stone; tables and plates not counted):

| | looks | inside | deepest |
|---|---|---|---|
| even pace | 62,752 | 4, all loose ones | 6 mm |
| the page stalls for a quarter of a second once a second (`STALL=1`) | 56,630 | 6, two of them recorded ones | 51 mm |

So it is nearly none, not none. When the page stalls, the swell runs on by the page's clock while the breath is given a tenth of a second at most, and the two drift apart. A first run in the joined reef gave 129 inside, to 17 cm: there the test did not move the page's swell, while the look ahead counted on it. The test was mended, not the plume.

**Rhythm** (20 minutes): 8.2 breaths a minute when calm, 6.3 to 8.5 s from one to the next, in 2.1 to 3.0 s, out 3.3 to 4.2 s, never the same breath twice running. After a minute of hard swimming 9.5 a minute, and 9.1 in the half minute after it.

**The view** (21 s each, three breaths, share of the picture that is covered):

| | whole | middle ninth | longest at any place in the middle |
|---|---|---|---|
| upright phone, still | 2.5 % | under .1 % | none |
| upright, swimming, three places | 1.9 to 2.2 % | 0 to 1.3 % | .27 s |
| phone on its side, still | 2.3 % | 0 % | none |
| on its side, swimming | 1.4 to 1.5 % | 0 to .03 % | .07 s |

Joined reef, a look every fifteenth of a second. The .27 s is close to the .3 s allowed: at one of the three places a large bubble once covered half of the middle ninth. At the edges a place is covered for at most 2.1 s. The first picture after a jump is left out.

**The eye:** at most 1.7 cm up or down, .3 mm from one picture to the next at 60 a second, no jump. The body's ball keeps 7 cm from every skin and the near corners of the picture reach 2.9 cm, so more than 2 cm are left.

## The sound

Measured against a real recording of a swimmer over a slope (used for measuring only, nothing of it is in the page):

| | heard | made |
|---|---|---|
| one breath to the next | 7.3 s | 7.3 s |
| out: loud over quiet, 50 to 800 Hz | 15 dB | 13 dB |
| out: 50, 120, 250, 500, 1000, 2000 Hz octaves, against the first | 0, -1, -5, -12, -17, -19 dB | 0, -1, -5, -12, -16, -16 dB |
| out: from nothing to full | .20 s | .20 s |
| out: dying away, from -3 to -15 dB | 2.3 s | about 3.5 s, as ours blow for 3.7 s and the heard one for about 2.2 s |
| in: straight after out, hiss of 4 to 8 kHz | 8 dB over the out in that octave, 2.2 s | 5 dB over it, 2.1 to 3 s |
| clicks a second over 3, 4, 6, 8, 12, 24 times the usual level | 18, 11, 6, 4, 2.1, .8 | half a metre from stone 23, 15, 8, 5, 2.9, .8; three metres away 13, 8, 4, 2.6, 1.4, .3 |
| clicks: evenness of the gaps (1 = pure chance) | 1.3 | 1.5 |

The rest now lies after the breath in, as heard, not after the breath out. That the clicks in the recording are shrimps is likely, not proved. Making the sound takes about 1 s after the first touch, in bites of at most 50 ms. It sleeps while the page is hidden. Nobody has listened to it yet: it was only measured.

## Guesses

- How far the eye rises (3.6 cm between empty and full), how fast one is out of breath (9 s) and calm again (22 s).
- Fresh air is kept out of the middle of the view by hand: for the first two seconds each bubble stays on its own side of what one looks at, and rounds the face. A real one would sometimes cross the view.
- How rough the floor of a large bubble is, and that bubbles stick under stone that leans less than about 15 degrees.

## Not good yet

- Under a roof there is no pool, only bubbles that run along the stone.
- Of ten groups of fish six are back within 5 cm after 5 s; the others are 7 to 13 cm off. They have to turn first, and turn slowly.
- From far below the caps are still small blue ovals, though fewer and lit from one side.
- The first time a rock is asked can take some ms: one lost picture.
- The cost on the graphics card is unknown, and nobody has listened to the sound.

## Pictures and tests

Eight pictures each: `pairsp3/plume_forward.jpg`, `plume_up.jpg`, `plume_back.jpg`, `plume_ledge.jpg`; the live version at the same places in `pairsp3/old/`. Earlier rounds: `pairsp/`, `pairsp2/`.

```
node tools/seascape/plumeshot.mjs strips,ledges,cover,cost OUT      ONLY=ABCD which strips, FRAC=.3 place on the way, STALL=1, W=844 H=390
node tools/seascape/breathtest.mjs                                  rhythm
node tools/seascape/divehear.mjs out.wav 30 .5                      sound, seconds, metres to the stone
```

`plumeshot.mjs` needs playwright on `NODE_PATH`. `plumerise.mjs` needs the full breaths, made again with `breathraw.mjs` (about 100 MB each, deleted here): `node tools/seascape/breathraw.mjs ../workb2 OUT.json SEED LITRES SECONDS`. The six packed ones, all 10 m deep and 15 s long, seed / litres / seconds: 11 / 1.2 / 1.7, 42 / 1.6 / 1.9, 61 / 2.5 / 2.4, 88 / 1.9 / 1.6, 95 / 2 / 2.2, 104 / 1.7 / 1.7. After the joined page has run, a read-back buffer stays bound: a test that reads pixels must first unbind `PIXEL_PACK_BUFFER`, or it reads zeros without an error in the page.
