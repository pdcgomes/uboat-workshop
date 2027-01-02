# Sand and silt that move with the swell: notes, stage one

## Files
New in `work_bv`: `src/seascape/silt.js`, `src/seascape/cards/silt.json` (numbers and where they come from), `tools/seascape/silttest.mjs` (numbers), `tools/seascape/siltshot.mjs` (pictures, timing, cost).
Changed: `nearby.js` (loads it, steps it), `reefpage.js` (loads the card, `&sea=`). Nothing else.
Carrying over: `nearby.js` and `reefpage.js` have moved on in `work_bt`; take the lines with `silt`, `bedLoad` and `sea(`, not the whole files. `bedLoad` must come after `waveTurf` and before the others take the ground's light.

## Use
- `&sea=weak|normal|strong` or `&sea=height,period,current`. The ripples keep their shape (stage two changes that). `&silt=0` leaves it all out.
- **Quality: one number, `near.silt.much`, 0 to 1.** 1 = 3,280 triangles, .65 = 2,132, .35 = 1,148, 0 = nothing drawn and no rolling grains. Any part is a fair share of every kind. The `small` of `quality.js` (.4, .7, 1, 1) fits as it is: add `if (near?.silt) near.silt.much = q.small` to `setQuality`. Not wired: that file is not mine and not in this copy.

## What is there
1. Grains roll to and fro on the crests: moved inside the ground's own shader, no extra call. Single grains within about a metre; farther off a faint streaming. Some are thrown up.
2. A cloud on the lee of the crests at each turn of the flow, carried back, thinning and sinking.
3. Behind up to 8 stones near the eye torn wisps peel off left and right by turns; low haze at the foot of rock.
4. A diver who is low and fast lifts clouds that drift away.
5. Sand (.4 mm) and silt (.04 mm), each with its own fall speed.

## Numbers from the test (all marks met)
| | weak | normal | strong |
|---|---|---|---|
| height, period, current | .2 m, 6 s, .05 m/s | .55 m, 7 s, .093 | 1.3 m, 9 s, .35 |
| top speed at 7.7 m | .08 m/s | .24 | .64 |
| push against the threshold | .39 x | 2.2 x | 10.4 x |
| a grain goes | 0 | 10 cm | 51 cm |
| cloud over a crest, share of time, 7.7 m | 0 % | 65 % | 100 % |
| the same at 14 m | 0 % | 23 % | 96 % |

- Fall, .25/.5/1 mm: 2.7/6.2/11.2 cm/s (science.md 2.6/6.1/11). Silt .02/.04/.06 mm: .03/.12/.25 cm/s.
- Rolling starts at .147/.165/.222 m/s (science.md .16/.17/.22).
- Diver: up to .38 m/s at .6 m lifts nothing, .6 m/s at .5 m lifts .75 of a full cloud, 1 m/s at .6 m a full one. Silt 30 cm up needs 260 s to fall; the current takes it 3.7 m in 40 s.
- Timing from the picture (share of the picture changed by the clouds of the ripples alone, 16 steps a wave, flow turns at steps 4 and 12). Normal: .5 and .3 % at the turns, 10.0 and 9.2 % one step later, then falling. Strong: .1 and .4 %, then 12.6 and 15.3 %. Weak never over .5 %. Two bursts a wave, as ordered. A second run gave the same shape.

## Cost
- One more call, 3,280 triangles, one picture of the floor from above at the start (1024 x 1024; its time was not measured).
- Plain code: mean .03 to .05 ms a frame, slow frames .3 ms. In the narrow phone-shaped picture at the place with stones: mean .17, slow frames 4.2 ms once and .6 ms another time. The machine was shared, so I cannot say whether 4.2 is ours; it is over the .5 ms asked.
- Layers drawn over each point, mean: .3 m up 2.4 to 2.8, .8 m 1.6 to 1.8, 2 m .5 to .65. At single points up to 23.
- **Not measured: frame time on a real phone or graphics chip.** All pictures here come from a software renderer.
- Seeing far: floor 6 to 10 m off, from .5, .8 and 1.5 m up, normal and strong: not one step of 255 changed, contrast the same with and without; the lowest fifth of the picture, as a control, did change. That is by design: nothing is drawn beyond about 3.4 m. A cloud a diver has just lifted can of course hang in the way.
- Layout: `same.mjs work_bt work_bv` gives the same places for all ten kinds.

## Real, faked, guessed
**Real:** swell and current are the reef's own; thresholds, fall speeds, travel of the water, moment of throwing up, number of whirls by travel against width.
**Faked:** clouds are flat sprites with a wound-up pattern, no flow is worked out. No sand is moved: the floor keeps its shape. Whirls come only from the 8 stones that matter most near the eye. The amount grows more slowly with the sea than in nature (power 1.2, not 3), or it would go from nothing to a wall.
**Guessed:** how solid a cloud looks; share of silt in the floor; speed-up round a stone; the diver's jet; the weak and strong seas.
**A known difference:** the papers put the peak at the turn of the flow; here the cloud starts at the turn and is fullest about a sixteenth of a wave later (.4 s).

**Sources.** Papers could not be opened from here; what is marked "search extract" in the card was read only in search results, what is marked "from memory" (Shields curve, friction, fall formula, Nielsen) was checked only against the values in `science.md`.

## Pictures (`pairsand/`)
Eight moments of a wave; upper half normal, lower half strong sea: `both_h30`, `both_h80`, `both_h200` (.3, .8, 2 m over ripples), `both_turn` (the turn, close), `both_stone`, `both_foot`; `rush` (after a pass at 1.1 m/s, normal). The ripple strips, turn and rush were taken just before the last change to the whirls behind stones, which does not touch them.

## Open doubts
- **A hard edge remains where a cloud stands in a loose piece.** Clouds thin out toward the floor, but do not know the branches: in `both_stone` (normal, pictures 1 and 8) the branch cuts one off in a straight line. The order asks for no hard edges, so this point is not met there. Way out: the height of the big pieces drawn into the floor's picture from above, or a depth picture to soften against.
- At the stone the normal sea looks hazier than the strong one: in strong seas the wisps are carried off fast. Plausible, but not checked against footage.
- Normal sea is subtle in still pictures; at 2 m the clouds hardly show. Movement helps, but nobody has judged it moving.
- The wisps behind stones look torn and natural, but one does not clearly see them turn. Stronger winding looked like drawn rings, three times over.
- On the led way the camera is fast and low in the first 11 s or so (over 1.6 m/s, 1 to 2 m up) and lifts clouds about 50 times. True to the rule, perhaps not wanted: a switch for the led way would be one line.

## Plan for stage two: a floor that is never still (nothing of this is built)
**One field for the state of the sand**, read by floor, banks and silt. Costs below are estimates.
| | far and middle field | near field |
|---|---|---|
| covers | whole floor, 48 x 48 m | 6 x 6 m, moves with the eye |
| size | 512 x 512, 9.4 cm a point | 512 x 512, 1.2 cm a point |
| holds | sand gained or lost (m); how far the ripples have wandered (m, never wrapped); ripple length; ripple height | depth of tracks and prints; fresh silt lying on top; loose grains; spare |
| memory | 2 MB, twice (old and new) | the same |
| worked out | one pass each .25 s | one pass a frame, only while something changes |

Low quality: 256 x 256 and no near field.

**What moves**
- *Ripples wander:* the shift is added to the phase in the ripple lines of the ground's shader (`bedLoad` already gets in there from outside). Measured: about .1 cm a minute outside the breakers, 2 cm a minute in outer surf (Masselink and others 2007, coarse sand, search extract).
- *Ripples re-form:* length .65 of the travel, height .17 of the length, approached slowly; real time tens of minutes to hours (Austin and others 2007, search extract). Under the threshold they stay and round off (animals). In very strong seas they wash out.
- *Tracks fill in* at the rate of the rolling grains.
- *Banks and scour:* depth 1.3 x width x (1-exp(-.03(KC-6))) for KC over 6, approached slowly (from memory). `banks.js` then takes its height from the field instead of a fixed number.
- *Sheets over rubble:* the field's height against that of the rubble; what lies lower is covered.

**By distance.** Far: slow change of light and dark bands. Middle: ripples. Near: grains and prints.

**Real and sped up.** All speeds real, times one setting. At .1 cm a minute a ripple needs 4 hours for its own length of 24 cm; nobody sees that. Suggested: 20 x (12 minutes a length), 1 x for purists, 100 x to show it. Grains, clouds and falling are never sped up.

**Risks.** Different speeds at neighbouring places shear the pattern: smooth the shift and let ripples fork where it tears. Length must not change by stretching from a far origin (the pattern would race): blend two patterns. The floor's height for animals, banks and collisions must come from the same field.

**Order:** field and wandering ripples; length and height by the sea; tracks; banks and scour; sheets. Waves that come in sets (`swell.js`) would help both stages, as silt goes up in bursts with the big ones.
