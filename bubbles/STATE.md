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

# Step 2, one breath: where it stands (first round; what the second changed is at the end)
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

## The five worst after the first round (new list below)
1. **Too many middling domes.** 4 to 5 over 45 mm at 4 s, beside footage with 2 or 3; they stay strewn over the head instead of gathering behind one leader. Next: stronger inward flow behind a dome, joining from the side.
2. **Cloud too even and too round after 3 s.** Real footage has a dense middle and frayed bays. Cells of 4 to 5 cm wash out the small eddies. Next: vorticity confinement or a less smearing transport (MacCormack).
3. **Froth is even in tint, a little milky and flat**; real footage has hard white flecks beside black gaps. Next: shadow between bubbles, sun flecks by the size of the bubble, sea light from the app.
4. **Domes too clean.** Fine lines where the far edge is seen through the top; bubbles behind a dome are not seen through it, only their glow. Next: picture of the froth as background for the refraction.
5. **Sizes between 13 and 25 mm are nearly missing** and below 1 mm are thin (budget); bubbles start in open water without mouthpiece or diver; seen from below the breath leaves the picture 4.4 m up by shrinking away.

- Red in the checks: see `tmp/last.txt`; left red on purpose.
- Comb lines of the single bubble (step 1, no. 5): back picture averaged over five points and faded where torn (`src/view.js`); much fewer, a few specks remain at the thinnest lips.
- Not tried on a phone. Software drawing gives 3 pictures a second here, so nothing is known about the time the drawing takes.

# Step 2, second round (28 Dec): glass, one leader, a living cloud
`src_before/` is the state before it. Old above new: strips/b_side, b_close, b_below, b_slow (1/10 speed, a joining); again with `bash tmp/pair.sh name view start dt frames w h seed litres cols`. `OLD=1 node bstrips.mjs ...` draws the old one. `BO='{"cl":0}' node breath.mjs flow [breaths]` tries another number. b_domes, b_join, b_tear are still pictures of the first round.

## Changed
1. **Small ones** (`src/breathview.js`): each is worked out as glass with the window of the sky far brighter than the picture behind shows it; what is hardly bent shows what is really drawn behind; the even fill light is gone, froth light only where there is much air, and made of flecks. Under 5 points of the picture four rays, light added before it is toned.
2. **Domes**: large ones now have side lift (Tomiyama, C = -.29) and feel the wakes of their neighbours across their width, so they go into a leader's wake and to the middle; they lose three times as much from the edge.
3. **Cloud**: MacCormack was built and tried: no visible gain, taken out again. What made it even was that every parcel strayed by itself. Now eddies of 6 to 36 cm carry neighbours together (kinematic simulation), growing with the age of the froth.
4. **Jerk**: cause: the push between two parting bodies was a shift that began and ended at once, and air could go on flowing to a second part, or to a body it did not belong to, while a first was leaving. Now pushes have inertia and a body parts or joins only when the last parting is done. Small ones follow the steps of the water within .03 s.
5. **Line on the crown**: edge of the short way in the distance formula, inside the reach of a neck. Gone. Flecks are seen in and through domes: these are drawn from the share of air, not the real bubbles behind.
6. **Cost**: pressure loop without questions, wakes looked up by height, water at 20 steps a second.

## Numbers, old and new (ten breaths each, first two from one picture)
| | old | new | held against |
|---|---|---|---|
| brightness 5 / 50 / 95 of 100 in the cloud, b_close | 62 / 78 / 159 | 61 / 87 / 203 | photograph 81 / 126 / 213 dense, 64 / 85 / 149 thin |
| local contrast | .17 | .38 | photograph .25 to .28: ours .21 when blurred by .8 of a point, about as soft as a real photograph |
| over 45 mm at 4 s | 4.5 | 3.1 | 2 to 4 |
| over 45 mm at 1.5 s | 4.2 | 5.2 | 4 to 10 |
| widening | .17 | .17 | .15 to .30 |
| width 4 s / 1 s | 2.5 | 2.78 | 1.6 to 2.8, at the edge |
| gap at 4 s, m | .37 | .28 | .15 to 1.2 |
| jerk | .109 | .028 | under .1 |
| small ones, change of speed in a picture at 1/10, 999 of 1000 under, m/s | .10 | .056 | none |
| slope 6 to 40 mm | -4.53 | -4.97 RED | -4.5 to -2.5 |
| computing, one breath / breath after breath, ms | 4.7 / 7.0 | 3.8 / 5.2 | 6 |

- The slope was -4.38, green, with four breaths, and red already with ten. It got worse: fewer bodies of 20 to 40 mm. Not mended.
- With four breaths the number of domes swings by more than one; compare with ten or more. One check was put right: "still water" now means standing still, not also sinking.
- Drawing, per point of a phone picture (780 x 1688, `tmp/samples.mjs`, worked out, not measured): beside 2.2 rays, close 4.9, big ones walked on up to .55 of the picture. Light: .6 and 2.2, half the squares, 32 and 24 steps in place of 56 and 44, on half as many points.

## Fitted or guessed in this round
Strength of the eddies (1.6 times what the grid keeps) and their time to grow (1.2 s): set until widening and width were right, so those two prove nothing. Loss from the edge (3 times step 1): set by the number of domes at 4 s, so that number proves nothing either; reason: dense trains behind domes in a real photograph. Joining of small ones 60 times slower (salt; before 8). Inertia of pushes .05 s. Brightness of the window, half share of domes torn in two (a quarter), pace of tearing from above. Lift and the cap on what eddies can bring (4 k; 8 k for big ones, guessed) are from published laws or simple bounds.

## The five worst now
1. **Cloud a little too glittering close up**: all flecks alike sharp, contrast .38 against .28 (a slight blur brings it to .21); a real photograph has softer, half seen ones between. Next: blur by depth and by movement, sun and window from the app.
2. **Two leaders as often as one**: seed 1 keeps two heads side by side to the end, from the two mouths of the exhaust. Next: look at the first half second, where they part.
3. **Sizes 20 to 40 mm too few** (slope red), 10 to 14 mm torn too soon. Next: tearing with a spread of eddies.
4. **After 4 s the cloud is long and evenly thin**; real footage keeps a dense middle and a tail drawn off to one side. The eddies are a few waves: on a long look their pattern may show.
5. **Beads in domes are not the real ones**; a dome in dense froth shows its flecks smaller than those round it. From below the leaving bubbles still shrink away at 4.4 m.

Not tried on a phone; software drawing 1.6 to 3 pictures a second, which says nothing about one.
