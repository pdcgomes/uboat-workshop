# Step 1, one bubble: where it stands

Look: serve this folder (`python3 -m http.server`), open `index.html`; `?d=60&view=below|close|side&seed=2&slow=.1`.
Check: `node check.mjs`. Pictures: `node strips.mjs name mm view count dt start` into strips/. Reference again: `bash ref/run.sh`.

- `src/published.js` the formulas (sources in RESEARCH.md) · `src/bubble.js` the live bubble, no drawing in it · `src/view.js` sea light, two-pass refraction, beads · `src/main.js` page
- `ref/axi.mjs` axisymmetric water flow with a sharp marker surface; `ref/shapes.png` its outlines

## How it moves
Impulse and spin with the added mass of the momentary shape; drag law of Tomiyama on the momentary width; wake as an oscillator the motion acts back on; mode 2,0 against the momentary Weber number (Loth); 76 further modes with own frequency and damping; for domes also a 64 x 64 field of gravity-capillary waves on the underside and waves round the edge, both pushed by a random pressure with a turbulent spectrum. Beads leave where the edge wave is highest and their air is taken from the dome.

## What the green table does and does not prove
- **Not independent**: Davies-Taylor speed, Loth shape and Lunde-Perkins frequency are inputs, so agreement there shows only that the whole does not spoil them. The real tests are the reference runs (2, 6, 20 mm).
- **Fitted by hand**: side force of the wake, its frequency against size, onset width/height, strength of the random pressure, damping by the wake, bead rate and size. The side force at 4 mm and the edge and underside waves at 20 mm were lowered until the table was green; both now sit at the edge of their range.
- Path amplitudes and dome wobble are held against own estimates, not measurements.
- Air is exact because every shape is scaled to its volume; it is not a result.
- Reference against formula: 2 mm .37 for .29 m/s, 6 mm .29 for .24 (no zigzag, clean surface: faster is expected, how much is not settled), 20 mm .28 for .31. Height/width .53, .35, .49 (the last with a skirt) where the live bubble has .77, .50, .30. The reference puts .04 to .3 % of the volume back each step, which is a lot: a guide, not a measure. 50 and 100 mm failed: the edge rolls up and would have to tear.

- At 1/10 speed no point of the surface moves more than 2.5 times its usual step from one picture to the next (ref/smooth.mjs; first half second left out: up to 9 % of the diameter in the first picture, under the fade).

## The five worst, seen strictly
1. **5 to 12 mm look like soft putty.** Lobes and waists of mode 3 and 4 too rounded and too separate; real ones are flatter, with a crisp edge and quick small ripples running over them. Next: narrower mode set round a flatter body, capillary ripples (l 9 to 16) by surface wave field as for the domes.
2. **The dome never tears.** Real ones dent from above, split in two, lose a strip of the edge. Here only beads leave. Next: break-up in step 2, dome into two bodies with a smooth neck.
3. **Beads are too tidy.** Smooth ellipsoids of nearly one size, thinly spread; a real wake has a dense veil of fine ones and pairs. Next: sizes over two decades, many more below .5 mm as points, swirl from the wake instead of random pushes.
4. **From below the sky is a pale smoky blur**, too even; the bubble there lacks the hard black and white of real ones. Next: take the sea light and the surface from the app itself.
5. **Refraction gives out at thin edges.** Fine comb lines near the rim and in the small windows on the underside when close; only one pass through the air, no beads seen through the dome. Next: finer back picture or a thickness fall-off near the rim.

## Cost
Step and surface about 1.4 to 1.6 ms a picture on this machine (four cores shared), drawing not counted. The surface mesh (88 x 112) is 70 % of it. Not tried on a phone. To give up there first: mesh 48 x 64, underside field 32 x 32, 100 beads, back picture at half size.
