# The square metre: notes for whoever goes on

Small life round the eye: floating bits, worms that shut, turf that stands up and leans, and painted turf that turns light and dark with the swell on all rock. All of it is in `work/`.

## Go live first: the floating bits
They need nothing from worms or turf. Files:
- new: `src/seascape/bits.js`, `swell.js`, `nearlight.js`, `turfwave.js`, `nearby.js` (ties the parts together), and what `nearby.js` loads: `guests.js`, `guestforms.js`, `homes.js`, `notice.js`, `turf.js`
- new card: `cards/bits.json`
- changed: `reefpage.js` (lines with `near`)
- `&near=bits` shows only the bits, `&near=0` nothing of all this, without it all parts are on. To go live with bits only, set the default of `near` in `reefpage.js` to `bits`; the cards of worm, turf and square are then not loaded.

## Parts
| File | What |
|---|---|
| `swell.js` | the one swell and the one current, for plain code and for shaders: `gone` (where the water is), `surge` (how fast it goes) |
| `turfwave.js` | adds the swell to the painted turf in the finished ground shader, by finding five lines in it. `groundskin.js` itself is not changed. If a line is gone the console says so and that part stays still |
| `turf.js`, `cards/turf.json` | threads out of the painted turf, to 1.6 m from the eye |
| `bits.js`, `cards/bits.json` | three layers of bits: near (to .6 m aside), middle (to about 5 m ahead), few ragged flakes |
| `notice.js` | feels the diver (distance, speed of coming, visits) and opens and shuts |
| `homes.js` | who lives where: the seed of the coral says it, so the same worm sits in the same place after coming back |
| `guests.js`, `guestforms.js`, `cards/guest_worm.json` | draws guests in one call; a new guest that sits and shuts is a new card, a new shape is one entry in `guestforms.js` |
| `nearby.js` | calls all of them before each picture and tells `stand.js` how many triangles to keep free |
| `cards/square_1.json` | the square: where it is, its dome and bush, its worms, 50,000 triangles kept free from 4.0 m on, all from 1.2 m |
| `nearlight.js` | takes the light out of the ground's shader, so a change there comes here too |

Changed: `settle.js` (a list of corals set down on purpose, after all others), `settleworker.js`, `stand.js` (`spare`), `reefpage.js`, `cards/patch_reef_mix.json` (one line: `places`).

## Tools
`tools/seascape/squaretest.mjs` (numbers, some seconds; with `page` also colour, bits and cost, 1 to 2 minutes), `squareshot.mjs` (stills from a list of places, also of another copy with `ROOT=`), `squarestrip.mjs` (a worm shutting and opening, turf leaning), `squarecost.mjs` (time of a picture against another copy, in turns).

## How the turf is done
The ground's own shader is asked, 500 roots at a time, what grows at a point and in what colour. So paint and thread are one thing, and no thread stands on crust or sand. Few stand far off, more near: they grow as one comes, they never fade.
Behind 1.6 m only the paint moves: light bands run with the water, and between 1.5 and 5 m the drawn threads slide by up to 12 mm.

## The floating bits
900 near specks of .5 to 3 mm, 2,600 in the middle layer (2.4 to 7.5 mm, most of them near the small end), 160 ragged flakes to 11 mm. All go with the water: measured travel .605 m, the swell says .608 m (6.6 m deep). They take sun, shade and the net of light from the ground's own shader; towards the sun they shine more, in shade they are nearly gone. Never more than 25 points wide, very near ones wide and thin, none sharp.
Faked: far fewer than in real water, and the middle ones are 2 to 3 times too large, else they would be under one point wide. The box wraps, so the same speck comes back after 1.2 or 6.5 m; nobody can see that.

## The worms
9 to a square metre of living dome or crust, in groups of 2 to 4. Shut at 12 cm for a slow diver and at 30 cm for one at 30 cm/s; after three visits at two thirds of that. All these are guesses for a diver to correct: `cards/guest_worm.json`.
Faked: a crown is one wound ribbon with threads cut out of it in the shader, so there is no thickness from the side. Beyond 1 m it is two stepped cones.

## The square
Dome of 30 cm with seven worms on the side that looks to the open water, bush of 17 cm. They are there with every seed (6 tried). They are put down last, so only the few corals they push aside change.

## For others
- `fish`, `anemone.js` and the fans should ask `swell.js`. The anemone has its own beat of 5.5 s, the swell has 7.
- If light or plants add `swell.js` to a shader that takes the ground's functions, use `swellFor(head)` from `turfwave.js`, or the swell is declared twice. One `Swell` for the whole page would be better than one here and one there.
- `cards/patch_reef_mix.json` has a new line `places`: keep it when merging. `reefpage.js`, `settle.js`, `settleworker.js`, `stand.js` were changed here and also in the copies for light and plants: merge by hand.
- With the new light the net has another name for its picture (`uRay`); `nearlight.js` hands it on, but this has not been run together.
- Ground: at 20 cm the paint is soft, and the holes keep a hard lip.

## Numbers
| Check | Got | Wanted |
|---|---|---|
| pictures to shut, at 60, 30, 20 a second | 5, 3, 2 | 2 to 6 |
| half of them out again after | 49 to 69 s | 40 to 70 |
| least time between two that open | 1.23 s | 1 |
| slow diver at 20 cm, two minutes: open, of 9 | 9 | 5 |
| mean colour with and without tufts, 5 places, worst | 4.7 % (the square: 3 to 4.7, tufts darker) | 5 |
| tufts under a sheet of crust | 0 of 3,052 | none |
| travel of the bits against the swell | .605 against .608 m | 10 % |
| triangles: turf, worms, bits | 22,000 at most, 1,000 to 3,800, 7,320 | 22,000, 3,100, 1,600 |
| time of a picture at 2 m and beyond, new against old | -3 to +5 % (middle of 7 pairs, software drawing) | +10 |
| script for all small life | .6 ms in the middle; when the eye has moved 5 cm a look round takes some 5 ms on the busy test machine | 1 |

The bits are over the plan on purpose: they now reach over the whole view. Reef test (40 places), page test with fish, diver test (150 moves, 0 of all three faults): all marks met.
Settler test: every mark met but one, the time for a field of 100 x 100 m (1.2 to 2.2 s, wanted under 1); the machine was four times overbooked, so measure again on a calm one.
Worked out, not measured on moving pictures: no jump over 2 points a picture at .2 m/s. Not tried: white and lamp views, a real phone.

## What is weak
- The look round for turf comes in one lump (`Turf.look`). On a slow phone it may show as a small hitch every 5 cm close to rock. Next step: spread it over several pictures.
- From 2 to 8 m the turf only changes shade; its outline stays still. How strong the shade changes (`wave.sheen`) was judged from three stills, not from a film. It may pulse too evenly at slack water.
- Close up the threads look a little like stiff grass; the paint under them is softer than they are.
- Loose stones carry painted turf that does not move.
- Worms from 1 m on are plain cones, and their colours are a guess.
- When one turns fast, turf comes up within a second, not at once.

Pictures: `pairsq/sq_*` (b old, n new). `sq_2m_a` and `sq_2m_b` are the same view 1.75 s apart: turf lying and standing.
