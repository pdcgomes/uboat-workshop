# Air: where it stands (1 January)

All in progress. The study, the bench (three rounds) and a first step in the boat.
- `docs/air/STUDY.md` nature, the boat, the module, the order of work · `MEASURED.md` numbers, pictures, what is wrong · `NEXT.md` hull and humpback
- `air/src/nature.js` the formulas · `air.js` the parcels, one truth under and on the surface, no drawing in it · `fall.js` drips and splash · `view.js`, `glsl.js` the picture · `main.js` the page (`?q=light|medium|high&fall=1&flow=1&view=above|line|below&light=day|overcast&scale=.5`)
- The page uses the boat's sea, sky colours, water colour and noise. Not used: the clouds of `sky.js` and the shader of `water.js`, which need the whole boat.
- The swell along the hull is .32 of the calm sea, because the boat rides the rest.

**The call and the parcels** (`air/src/air.js`)
- `air = new Air({ most })`, `air.add(new Burst({ at, dir, speed, air, last, sizes: [smallest, torn, largest], width, line, hold, body, no }))`, `air.step(dt)`; volumes in m³. `new Stream({ at, fall, flow, ropes, along, wall })` for falling water.
- A parcel: `p` place and bubble size, `q` age, chance, how many bubbles, seconds as foam (-1 under water), `r` light, seen, spread, life; `vol` its air. `air.sum()` gives the account.
- The whale cases (`node air/tools/whale.mjs`; calls and volumes in NEXT.md): given within 1 % of what was asked, books closed to some 1e-8. Landing of 2 m³ along 8 m: 95 % within 2.9 m, half of it up after about 3 s. By number only, no picture yet.
- Not there: the 4 to 6 m that a whale's body carries down, a moving body that air cannot enter, merging of neighbours, levels by distance.

## In the boat: `?air=new` (without it everything is meant to be as before)

`src/airside.js`, called from `drains()` in `src/seascene.js`. IXC/40, moderate sea, Light.

From above, left old, right new; upper half 1 knot, lower half 6 knots; pictures .5 s apart:
![above](img/boat_above.jpg)
From below, the same order:
![below](img/boat_below.jpg)
New only, 1 knot, 12 pictures 1/15 s apart, above and below:
![fast](img/boat_fast.jpg)

- **Feet:** the waterline on the plating and the level inside the casing come back from the graphics card (`Line`, without waiting, a frame or two late); `foot()` works out for each real slot what `POUR_V` draws.
- **Streams:** clear, with bright and dark lines that run down, white only where torn (`POUR_F`, lines finer than the picture give way to their mean).
- **Foam:** each parcel that comes up is laid once into the map of `wake.js`, in tongues and holes; there it ages, runs aft and is drawn by the sea's own pattern.
- **Below:** all air is added up in a small picture first and drawn once (`SUM_V`, `VEIL_F`), so there is a veil and no single balls. It is lit like something in the shade of the hull, never whiter than the lit underside of the sea, is drawn out along the way the water goes past, and ends in single bubbles. Water pushed down goes on down after the boat has moved on.
- **The beads** were old bubbles on the surface seen edge on, and the finest ones just under it; neither is drawn singly from below any more.
- **The white painted on the plating** is taken back by 85 % where a cloud hangs.
- **Flicker**, measured as how far each picture departs from the middle of its two neighbours (mean over all points, of 255), 1/15 s apart: above old 10.8, new 11.3; below old 8.2, new 8.8; below at 6 knots old 9.4, new 8.5. So no more than the moving sea itself had before. No single picture stands out.
- **Time** of this part: old 0 ms above, 1.1 to 1.3 ms below; new 3.0 to 3.5 ms, of it .7 to .9 for the air; most of the rest is a wait for the graphics card that only the strip tool does. Drawing not measured, phone neither.

**Since these strips:** from above the cloud is drawn through the same summed veil, so the pale clumps are gone and what is left is a soft shade of blue-white beside the hull; less foam is laid at the feet (.27 instead of .40), the band is narrower and torn. Looked at from above and below at 1 knot, IXC/40 only; the flicker and the strips above are from before this change.

**Wrong still:** the torn pieces of the veil are large and a little blue; where the sea lifts along the hull the foam is still close to solid white; the clear streams are thin lines at this size, never looked at from a metre away; the five nearest slots only (six on High); the XXI hardly pours.

To see it: `node air/tools/boat.cjs out.png 1 0 6 12 .5` (new, from above, 6 knots, 12 pictures).

Not known: pace of the boat with it on the phone; the law for the amount of air (recalled, not confirmed); no paper could be opened from here. The bench, round three, reads 60 fps on the phone (one number, view not said).

## Second look at the boat, in progress

On a phone the first version looked wrong: blue fog stuck to the hull, even white dots, streams like scratches. The bench looked right in the same conditions, so the fault was in what the boat made of it.

- Each slot split its water over five weak streams. Now a wide slot lets go two, a narrow one one, and the plume starts where the drawn stream ends.
- The widening hull pushed the air out of its jet, so it stayed in the top 20 cm. Now the jet bends along the hull: 95 % of the air lies within about 50 cm at 1 knot.
- The bubbles carry the picture and the veil is faint. The streams are round, clear water with light in them.
- Checked: repository tests, books, stills at 1 and 6 knots on the IXC/40. Not checked: speed on a phone, flicker in motion, the other three boats, splash where a stream lands (there is none yet).
