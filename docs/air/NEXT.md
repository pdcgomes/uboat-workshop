# Next: the humpback (start here), then the hull

In progress. The module takes a whale's air today; what follows is measured with `node air/tools/whale.mjs`, **by number only: no picture of a whale's air has been made yet.** Volumes are estimates, not measured on whales.

**The calls** (`air/src/air.js`; metres, m/s, m³ and m³/s; y counts from the surface, down is negative)

| event | call | air | result today |
|---|---|---|---|
| landing on the back or side | `new Burst({ at: [x,-.4,z], line: [4,0,0], width: 2, speed: 7, hold: .35, air: 2, last: 1, sizes: [1e-3,1e-2,.2] })`, line along the body | 1.5 to 3 m³ in 1 s | 95 % within 2.9 m, half up after 2.9 s |
| tail dive, flukes going under | `new Burst({ at: [x,-.3,z], line: [0,0,1.8], width: .8, dir: [.4,-.9,0], speed: 3, hold: .5, air: .12, last: 1, sizes: [5e-4,3e-3,3e-2] })`, line along the flukes | 50 to 200 l | within 1.6 m, half up after 3.5 s |
| threads off fin tips | `Burst`, width .04, air 2e-3, last 3, sizes to 8e-3, `body`: speed of the tip; move `at` each frame | 1 to 3 l/s | half up after 7 s from 1.5 m |
| skin and folds | `Burst`, `line` along the body, width 1, air 4e-3, last 4 | 10 to 20 l | half up after 9 s from 2 m |
| breath under water | `Burst`, dir up, width .2, air .04, last .5, sizes 5e-3 to .1 | 10 to 30 l | half up after 1.3 s from 1.5 m |
| **blow in the air** | none: it gives the water no air. Stays in `life/spout.js` `blow()`; where its heavy drops fall, `air.drop(x, z, d, v, s)` | 0 | |
| run-off from a lifted fluke | `new Stream({ at: [x,z], fall: 1.5, flow: .02/12, ropes: 12, along: [0,1.8] })`, set `flow = 0` when it is dry | 20 l/s of water, 2 s | 26 l of air, within .4 m, foam up to 8 m² |

`at`, `air`, `dir`, `body` may be changed every frame. `air.add()` hands back the source and uses the place of one that has ended. Air adds up within 1 % of what was ordered.

**Where the moments come from:** `life/splash.js` STEP knows where skin and sea meet and how fast, but on the graphics card, in cells. For a start take them from the whale's own pose on the processor (place, speed and axis of the body when its middle passes the surface) and leave the cells for later.

**How to draw it:** take `src/airside.js`. From it: `SUM_V`, `SUM_F`, `VEIL_F` (all air summed, then drawn once: this is what ended the tufts), `LAY_V`, `LAY_F` (foam into the map of `wake.js`), `GV`, `GF` (single bubbles). Its sources are bound to the slots; split off the drawing (`veil(air)`) from the choosing of slots first. `REACH` is 16 m, a whale needs 40 or more. The foam map of the boat lies along her and ends 25 m out: a whale's foam goes into the track beside it, as `life/stir.js` `stamp()` does now.

**Missing in the module, in this order**
1. *Air carried down 4 to 6 m by the body.* Today a landing ends at 2.9 m, because after `hold` nothing holds the air down. Wanted: a flow per source, `flow(x, t)`; for a landing two or three ring whirls as wide as the whale, sinking at 1 to 2 m/s and dying in some 3 s. Put it in `move()` where `s.free` sets the stream's pull to nothing.
2. *A moving body that air cannot enter.* `keep()` knows one upright plane per source. Wanted: some ten balls or capsules along the spine, parcels pushed out and dragged along near the skin.
3. *Levels by distance.* To 15 m parcels and bubbles; to 60 m one summed veil from some 200 parcels; beyond, foam only. Nothing already in the water may vanish.
4. *Lumps.* Over about a third of air the water is not "bubbles" any more: lumps of 5 to 50 cm that break within a second. Domes and the boil from above are on `bubbles-in-progress` (`breathwater.js`, `seatop.js`).
5. *Who wins* when whales and boat ask at once: today each has its own pool of parcels.

**First test:** one landing seen from 10 m below and from above, 12 pictures in 6 s, beside the old one. Right when the white goes down with the body, stays under for some 2 s, and the boil comes *after* the splash.

**The hull in the swell**, later: each station of the waterline that goes into the sea faster than 1 m/s is a short plate, water = thickness of the sheet x speed, air by the same share law plus some 5 l per metre shut in under a flared side; the waterline is already read back (`Line` in `airside.js`). Nobody has measured this on a hull.
