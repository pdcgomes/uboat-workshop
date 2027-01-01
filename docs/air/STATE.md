# Air: where it stands (1 January)

All in progress. The study, the bench (three rounds) and a first step in the boat.
- `docs/air/STUDY.md` nature, the boat, the module, the order of work · `MEASURED.md` numbers, pictures, what is wrong · `NEXT.md` hull and humpback
- `air/src/nature.js` the formulas · `air.js` the parcels, one truth under and on the surface, no drawing in it · `fall.js` drips and splash · `view.js`, `glsl.js` the picture · `main.js` the page (`?q=light|medium|high&fall=1&flow=1&view=above|line|below&light=day|overcast&scale=.5`)
- The page uses the boat's sea, sky colours, water colour and noise. Not used: the clouds of `sky.js` and the shader of `water.js`, which need the whole boat.
- The swell along the hull is .32 of the calm sea, because the boat rides the rest.

**The call and the parcels** (`air/src/air.js`)
- `air = new Air({ most })`, `air.add(new Burst({ at, dir, speed, air, last, sizes: [smallest, torn, largest], width, line, hold, body, no }))`, `air.step(dt)`; volumes in m³. `new Stream({ at, fall, flow, ropes, along, wall })` for falling water.
- A parcel: `p` place and bubble size, `q` age, chance, how many bubbles, seconds as foam (-1 under water), `r` light, seen, spread, life; `vol` its air. `air.sum()` gives the account.
- The four whale cases (`node air/tools/whale.mjs`): given within 1 % of what was asked, books closed to some 1e-8. Landing of 2 m³ along 8 m: 95 % within 2.9 m, half of it up after about 3 s. By number only, no picture yet.
- Not there: the 4 to 6 m that a whale's body carries down, a moving body that air cannot enter, merging of neighbours, levels by distance.

## In the boat: `?air=new` (without it everything is as before)

![above: old, new; below: old, new](img/boat_old_new.jpg)

`src/airside.js`, called from `drains()` in `src/seascene.js`. The six best of the slots one can see feed the air; their flow follows the level inside the casing by the same sums as the drawn stream (`hullside.js` LINE), no longer a rule of its own. The noise sheets and the bubbles of `jets()` are off. The streams reach further down towards the sea; the foam painted by the old rule is halved.

**It runs, and the air adds up, but it is not better than the old picture yet:**
1. The foam lies in a line half a metre off the hull instead of round the feet of the streams.
2. The cloud below is hardly seen: some hundred parcels for six wide slots, in the first 20 to 30 cm.
3. Some streams still end above the sea: their length comes from the drawn sea on the graphics card, mine from the stations.
4. The foam patches are smooth; the pattern of the sea's own foam should draw them (study, part c: the foam record).
5. Seen at one moment only, at 1 knot in a moderate sea, 390 points wide, on Light. Not at speed, not in other boats, not in a strip over time, not on a phone. Computing .3 to .9 ms here.

Next: the foot from the same place as the drawn stream; foam into the map of `wake.js` in place of patches; then look again at speed. To see it: `node air/tools/boat.cjs out.png 1 0`.

Not known: pace on the phone with the third round; the law for the amount of air (recalled, not confirmed); no paper could be opened from here.
