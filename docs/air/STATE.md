# Air: where it stands (1 January)

Steps 1 to 4 are done as a first round; all of it in progress, nothing of it is in the boat yet.
- `docs/air/STUDY.md` nature, the boat today, the module, the order of work · `MEASURED.md` numbers, pictures, what is wrong · `NEXT.md` hull and humpback
- `air/src/nature.js` the formulas · `air.js` the parcels, one truth under and on the surface, no drawing in it · `fall.js` drips and splash · `view.js`, `glsl.js` the picture · `main.js` the page (`?q=light|medium|high&fall=1&flow=1&view=above|line|below`)
- The page uses the boat's sea, sky colours, water colour and noise (`src/ocean.js`, `sky.js`, `water.js`, `noise.js`). Not used: the clouds of `sky.js` and the shader of `water.js`, which need the whole boat. The bubbles of the two bubble branches were read for their rules, their code is not copied.
- The swell along the hull is .32 of the calm sea, because the boat rides the rest.

**The call and the parcels are fixed early, for the whale's plan** (`air/src/air.js`):
- `air = new Air({ most })`, `air.add(new Burst({ at, dir, speed, air, last, sizes: [smallest, torn, largest], width, line, hold, body, no }))`, `air.step(dt)`; litres are m³ here. `Stream` is the same for falling water.
- A parcel: `p` place and bubble size, `q` age, chance, how many bubbles, seconds as foam (-1 under water), `r` light, seen, spread, life; `vol` its air. `air.sum()` gives the account.
- The four whale cases (`node air/tools/whale.mjs`, estimates as ordered): given within 1 % of what was asked, books closed to some 1e-8. Landing of 2 m³ along 8 m: 95 % within 2.9 m, half of it up after about 3 s. Fin tips and skin: half up after 7 to 9 s.
- Not there yet: the picture of a burst (only the drain has been looked at), the deeper 4 to 6 m that the body itself carries down, a moving body that air cannot enter, merging of neighbours, the levels by distance.

Not known: pace on the phone; the law for the amount of air (recalled, not confirmed); no paper could be opened from here.
