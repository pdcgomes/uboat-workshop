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

## In the boat: `?air=new` (without it everything is meant to be as before)

`src/airside.js`, called from `drains()` in `src/seascene.js`. Strips of 12 pictures, half a second apart, moderate sea, IXC/40, Light. In each: above old, above new, below old, below new.

![1 knot](img/boat_1kn.jpg)
![6 knots](img/boat_6kn.jpg)

- **Feet:** the waterline on the plating and the level inside the casing come back from the graphics card (`Line`, without waiting, a frame or two late), and `foot()` works out for each real slot what `POUR_V` draws. Streams reach the sea; foam and cloud sit at their feet.
- **Foam:** each parcel that comes up is laid once into the map of `wake.js`, as much as its air covers. There it ages, runs aft and is drawn by the sea's own pattern. The old rule paints none where a source stands. A few single bubbles stay for a moment.
- **Cloud:** the three nearest slots one can see (four on High) with up to five ropes each; the others keep the old foam and have no cloud.
- Drips only from slots whose level says so; nothing is laid over a slot that is not under the sea. In the strips nothing jumps or flickers from picture to picture; half a second apart that proves little.
- **Time:** old rule 0 ms above, 1.3 ms below. New 2.0 to 2.5 ms, of it .4 to .65 for the air; most of the rest is a wait for the graphics card that only the strip tool does. Drawing not measured.
- Runs without errors on all four boats in the page's own clock.

**Wrong still:** below, the clouds are bright tufts of half a metre, whiter than the water round them; at 6 knots a thin dotted line of bubbles is left at one distance from the hull; the painted white on the plating (the hull's own film) is still there and now tells the same thing twice; the drawn streams are the old ones, white strands, not the clear rope of the bench; on the XXI nearly nothing pours, seen only once.

To see it: `node air/tools/boat.cjs out.png 1 0 6 12 .5` (new, from above, 6 knots, 12 pictures).

Not known: pace on the phone; the law for the amount of air (recalled, not confirmed); no paper could be opened from here.
