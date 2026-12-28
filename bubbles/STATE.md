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

# Step 2, one breath: where it stands
Look: serve this folder, open `breath.html` (`?view=beside|below|close|domes&v=1.8&seed=2&slow=.1&light&depth=12`). Check: `node breath.mjs flow|sizes|jump|cost` (last run: `tmp/last.txt`). Pictures: `node bstrips.mjs name view start dt frames w h seed litres cols`; start may be `join:0:2` or `tear:0:2.3` (first such event after that second, camera on it). Page as on a phone: `node tmp/phone.mjs`.

- `src/breathwater.js` water: 24 x 24 x 92 cells (4 to 14 cm wide, 5 cm high), open sides, pressure by over-relaxation, one equation for turbulence. A step is split over two pictures.
- `src/breath.js` bubbles. Over 16 mm: bodies with tilt, flatness, dome, lobes, wake oscillator (at most 44). Under: parcels of up to 24 equal ones, water looked up every other step. Joining and tearing: air flows from one body to the other through a neck.
- `src/breathview.js` big ones by one distance formula, walked along the ray, smooth union where they are joined; small ones worked out exactly in their own square; froth lit from above through a 3-D picture of the share of air.
- `src/breathmain.js`, `breath.html` page, cameras, guard (goes to Light, then fewer points, then coarser water).
- Bodies are NOT the class of bubble.js: same laws, rewritten without allocation; the underside waves are drawn waves with true pace, not the 64 x 64 field.

## Found, not put in
Order of events (packed froth, head, domes ahead, gap with veil, wide cloud, tail), growth with height, speeds in and out of the plume, joining and tearing times and places. There is no clock of the breath anywhere in the code.
## Put in, fitted or guessed
- Share of air torn to froth at the mouth (60 %) and its sizes 1 to 14 mm: by eye from real footage and by the law of breaking waves. So the size check below 14 mm proves nothing.
- Length of the bubble turbulence 1.8 cm (set so that the cloud keeps an edge), weight of the turbulence about a big one in its tearing, pace of tearing from above over 44 mm (.16 U / width), beads from the edge, 8 times longer film for small ones in salt water, wake flow close to a dome (as in step 1), swimming .14 m/s, brightness and tint of the froth, which is made darker when seen from below.
- A follower may be inside a leader's wake twice (near flow and grid); it is capped.

## The five worst, seen strictly
1. **Too many middling domes.** 4 to 5 over 45 mm at 4 s, beside footage with 2 or 3; they stay strewn over the head instead of gathering behind one leader. Next: stronger inward flow behind a dome, joining from the side.
2. **Cloud too even and too round after 3 s.** Real footage has a dense middle and frayed bays. Cells of 4 to 5 cm wash out the small eddies. Next: vorticity confinement or a less smearing transport (MacCormack).
3. **Froth is even in tint, a little milky and flat**; real footage has hard white flecks beside black gaps. Next: shadow between bubbles, sun flecks by the size of the bubble, sea light from the app.
4. **Domes too clean.** Fine lines where the far edge is seen through the top; bubbles behind a dome are not seen through it, only their glow. Next: picture of the froth as background for the refraction.
5. **Sizes between 13 and 25 mm are nearly missing** and below 1 mm are thin (budget); bubbles start in open water without mouthpiece or diver; seen from below the breath leaves the picture 4.4 m up by shrinking away.

- Red in the checks: see `tmp/last.txt`; left red on purpose.
- Comb lines of the single bubble (step 1, no. 5): back picture averaged over five points and faded where torn (`src/view.js`); much fewer, a few specks remain at the thinnest lips.
- Not tried on a phone. Software drawing gives 3 pictures a second here, so nothing is known about the time the drawing takes.
