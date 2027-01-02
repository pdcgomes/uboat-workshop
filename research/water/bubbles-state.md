# Step 1, one bubble: where it stands

Look: serve this folder (`python3 -m http.server`), open `index.html`; `?d=60&view=below|close|side&seed=2&slow=.1`.
Check: `node check.mjs`. Pictures: `node strips.mjs name mm view count dt start` into strips/. Reference again: `bash ref/run.sh`.

- `src/published.js` the formulas (sources in RESEARCH.md) · `src/bubble.js` the live bubble, no drawing in it · `src/view.js` sea light, two-pass refraction, beads · `src/main.js` page
- `ref/axi.mjs` axisymmetric water flow with a sharp marker surface; `ref/shapes.png` its outlines

## How it moves
Impulse and spin with the added mass of the momentary shape; drag law of Tomiyama on the momentary width; wake as an oscillator the motion acts back on; mode 2,0 against the momentary Weber number (Loth); 76 further modes with own frequency and damping; for domes also a 64 x 64 field of gravity-capillary waves on the underside and waves round the edge, both pushed by a random pressure with a turbulent spectrum. Beads leave where the edge wave is highest and their air is taken from the dome.

## What the green table does and does not prove
- **Not independent**: Davies-Taylor speed, Loth shape and Lunde-Perkins frequency are inputs, so agreement there shows only that the whole does not spoil them. The real tests are the reference runs (2, 6, 20 mm) and the photographs.
- **Fitted by hand**: side force of the wake, its frequency against size, onset width/height, strength of the random pressure, damping by the wake, bead rate and size. The side force at 4 mm and the edge and underside waves at 20 mm were lowered until the table was green; both now sit at the edge of their range.
- Path amplitudes and dome wobble are held against own estimates, not measurements.
- Air is exact because every shape is scaled to its volume; it is not a result.
- Reference against formula: 2 mm .37 for .29 m/s, 6 mm .29 for .24 (no zigzag, clean surface: faster is expected, how much is not settled), 20 mm .28 for .31. Height/width .53, .35, .49 (the last with a skirt) where the live bubble has .77, .50, .30. The reference puts .04 to .3 % of the volume back each step, which is a lot: a guide, not a measure. 50 and 100 mm failed: the edge rolls up and would have to tear.

- At 1/10 speed no point of the surface moves more than 2.5 times its usual step from one picture to the next (ref/smooth.mjs; first half second left out: up to 9 % of the diameter in the first picture, under the fade).

## The five worst, seen strictly
1. **5 to 12 mm look like soft putty.** Lobes and waists of mode 3 and 4 too rounded and too separate; real ones are flatter, with a crisp edge and quick small ripples running over them. Next: narrower mode set round a flatter body, capillary ripples (l 9 to 16) by surface wave field as for the domes.
2. **The dome never tears.** Real ones dent from above, split in two, lose a strip of the edge. Here only beads leave. Next: break-up in step 2, dome into two bodies with a smooth neck.
3. **Beads are too tidy.** Smooth ellipsoids of nearly one size, thinly spread; a real wake has a dense veil of fine ones and pairs. Next: sizes over two decades, many more below .5 mm as points, swirl from the wake instead of random pushes.
4. **From below the sky is a pale smoky blur**, too even; the bubble there lacks the hard black and white of the photographs. Next: take the sea light and the surface from the app itself.
5. **Refraction gives out at thin edges.** Fine comb lines near the rim and in the small windows on the underside when close; only one pass through the air, no beads seen through the dome. Next: finer back picture or a thickness fall-off near the rim.

## Cost
Step and surface about 1.4 to 1.6 ms a picture on this machine (four cores shared), drawing not counted. The surface mesh (88 x 112) is 70 % of it. Not tried on a phone. To give up there first: mesh 48 x 64, underside field 32 x 32, 100 beads, back picture at half size.

# Step 2, one breath: where it stands (first round; the second and third are at the end, the correction after the third is what holds now)
Look: serve this folder, open `breath.html` (`?view=beside|below|close|domes&v=1.8&seed=2&slow=.1&light&depth=12`). Check: `node breath.mjs flow|sizes|jump|cost` (last run: `tmp/last.txt`). Pictures: `node bstrips.mjs name view start dt frames w h seed litres cols`; start may be `join:0:2` or `tear:0:2.3` (first such event after that second, camera on it). Page as on a phone: `node tmp/phone.mjs`.

- `src/breathwater.js` water: 24 x 24 x 92 cells (4 to 14 cm wide, 5 cm high), open sides, pressure by over-relaxation, one equation for turbulence. A step is split over two pictures.
- `src/breath.js` bubbles. Over 16 mm: bodies with tilt, flatness, dome, lobes, wake oscillator (at most 44). Under: parcels of up to 24 equal ones, water looked up every other step. Joining and tearing: air flows from one body to the other through a neck.
- `src/breathview.js` big ones by one distance formula, walked along the ray, smooth union where they are joined; small ones worked out exactly in their own square; froth lit from above through a 3-D picture of the share of air.
- `src/breathmain.js`, `breath.html` page, cameras, guard (goes to Light, then fewer points, then coarser water).
- Bodies are NOT the class of bubble.js: same laws, rewritten without allocation; the underside waves are drawn waves with true pace, not the 64 x 64 field.

## Found, not put in
Order of events (packed froth, head, domes ahead, gap with veil, wide cloud, tail), growth with height, speeds in and out of the plume, joining and tearing times and places. There is no clock of the breath anywhere in the code.
## Put in, fitted or guessed
- Share of air torn to froth at the mouth (60 %) and its sizes 1 to 14 mm: by eye from the footage and by the law of breaking waves. So the size check below 14 mm proves nothing.
- Length of the bubble turbulence 1.8 cm (set so that the cloud keeps an edge), weight of the turbulence about a big one in its tearing, pace of tearing from above over 44 mm (.16 U / width), beads from the edge, 8 times longer film for small ones in salt water, wake flow close to a dome (as in step 1), swimming .14 m/s, brightness and tint of the froth, which is made darker when seen from below.
- A follower may be inside a leader's wake twice (near flow and grid); it is capped.

## The five worst after the first round (new list below)
1. **Too many middling domes.** 4 to 5 over 45 mm at 4 s, beside a footage with 2 or 3; they stay strewn over the head instead of gathering behind one leader. Next: stronger inward flow behind a dome, joining from the side.
2. **Cloud too even and too round after 3 s.** The footage has a dense middle and frayed bays. Cells of 4 to 5 cm wash out the small eddies. Next: vorticity confinement or a less smearing transport (MacCormack).
3. **Froth is even in tint, a little milky and flat**; the footage has hard white flecks beside black gaps. Next: shadow between bubbles, sun flecks by the size of the bubble, sea light from the app.
4. **Domes too clean.** Fine lines where the far edge is seen through the top; bubbles behind a dome are not seen through it, only their glow. Next: picture of the froth as background for the refraction.
5. **Sizes between 13 and 25 mm are nearly missing** and below 1 mm are thin (budget); bubbles start in open water without mouthpiece or diver; seen from below the breath leaves the picture 4.4 m up by shrinking away.

- Red in the checks: see `tmp/last.txt`; left red on purpose.
- Comb lines of the single bubble (step 1, no. 5): back picture averaged over five points and faded where torn (`src/view.js`); much fewer, a few specks remain at the thinnest lips.
- Not tried on a phone. Software drawing gives 3 pictures a second here, so nothing is known about the time the drawing takes.
- Slip, 28 Dec 01:15: a folder `scratchpad/prof` that was already there (CPU profiles from other work, seen: one run with `hull`, `lay`, `computeVertexNormals`) was deleted by mistake together with an own profile. Not recoverable; run that profile again if it is still needed.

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
| local contrast | .17 | .38 | photograph .25 to .28: ours .21 when blurred by .8 of a point, about as soft as the photograph |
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
Strength of the eddies (1.6 times what the grid keeps) and their time to grow (1.2 s): set until widening and width were right, so those two prove nothing. Loss from the edge (3 times step 1): set by the number of domes at 4 s, so that number proves nothing either; reason: dense trains behind domes in the photograph. Joining of small ones 60 times slower (salt; before 8). Inertia of pushes .05 s. Brightness of the window, half share of domes torn in two (a quarter), pace of tearing from above. Lift and the cap on what eddies can bring (4 k; 8 k for big ones, guessed) are from published laws or simple bounds.

## The five worst now
1. **Cloud a little too glittering close up**: all flecks alike sharp, contrast .38 against .28 (a slight blur brings it to .21); the photograph has softer, half seen ones between. Next: blur by depth and by movement, sun and window from the app.
2. **Two leaders as often as one**: seed 1 keeps two heads side by side to the end, from the two mouths of the exhaust. Next: look at the first half second, where they part.
3. **Sizes 20 to 40 mm too few** (slope red), 10 to 14 mm torn too soon. Next: tearing with a spread of eddies.
4. **After 4 s the cloud is long and evenly thin**; the footage keeps a dense middle and a tail drawn off to one side. The eddies are a few waves: on a long look their pattern may show.
5. **Beads in domes are not the real ones**; a dome in dense froth shows its flecks smaller than those round it. From below the leaving bubbles still shrink away at 4.4 m.

Not tried on a phone; software drawing 1.6 to 3 pictures a second, which says nothing about one.

# Step 2, third round (28 Dec): from the mouth to the tail
`src_r3/` is the state before it. Old above new: strips/b_side, b_mouth (.05 to .6 s), b_close, b_below; the pictures of round two are in `strips/round2/`; b_slow3 is new only, .1 s from picture to picture. Again: `bash tmp/pair3.sh name view start dt frames w h seed litres cols`, `bash tmp/v15.sh` for three of them, `python3 tmp/mid.py file width` for brightness. Checks: `node breath.mjs flow|sizes|jump|cost`, last run `tmp/last_r3.txt`. Drawing: `CAM=1 node tmp/samples3.mjs` (`OLD=1` for before).

## Changed
1. **Source**: two torn streams round an unseen head, big bodies carried off with a neck to the next one, froth torn off about each. Flow rises, wavers, fades, then dribbles 2 to 3 s. Curve, sides, yaw and drift with shear (.05 to .15 m/s) come from the seed; no seed given: another breath each time.
2. **Veil**: air too fine for a parcel is carried on the water grid and counted in the balance. Marched at a third of the picture size, under the bubbles. Packed froth is drawn with it, whiter.
3. **Domes**: bend, a longer side, dents from above, an arm that trails and tears off, height/width wandering for each.
4. **From below**: froth light no longer cut, sea flashes softened (only in breathview.js; view.js is untouched).
5. **Shutter**: streak by the way moved in 1/100 s, seen from a camera that follows the cloud; none in slow motion (1/100 s times the speed shown). Both rays are put where the outline really covers the point, so no grain. Softness grows with distance.
6. **Small ones**: bent flakes. No wobble of shape under 2.5 mm, at most 3 % at 3 to 8 mm, 6 to 12 Hz (twice the pace of the path).
7. Faults found on the way: bubbles read the water after the forces but before the pressure (jerk .146); fog of an older picture shown when steps are left out (strips only); fog hanging under the last cell of a crowd.

## Numbers, before and now (flow: ten breaths)
| | before | now | wanted |
|---|---|---|---|
| cloud over water beside, picture, seed 1, at 1 / 1.5 / 2.5 / 4 / 4.5 s | 3.24 / 2.70 / 1.94 / 1.59 / 1.44 | 3.09 / 1.84 / 1.61 / 1.59 / 1.50 | 1.5 to 1.65 at 4 to 5 s |
| the same from below, 1.2 to 4.2 s | .86 to .95 | 1.62 to 1.54 | 1.7 |
| share of air under 1 m at 4 s | - | .077 | .03 to .15, own |
| number of 16 to 45 mm at 2.5 s | 18 | 50 | 25 to 90, own |
| height/width of domes, spread | .002 | .10 | .05 to .13, own |
| middle of the air at .5 s, spread between breaths, m | 0 | .053 | .04 to .15, own |
| largest at 2.5 s, mm / over 45 mm at 1.5 and 4 s | - / 5.2 / 3.1 | 85 / 4.1 / 3.2 | 49 to 90 / 4 to 10 / 2 to 4 |
| widening / width 4 s over 1 s | .17 / 2.78 | .158 / 2.75 | .15 to .30 / 1.6 to 2.8, both at the edge |
| jerk | .028 | .076 | under .1 |
| slope 6 to 40 mm | -4.97 RED | -4.67 RED | -4.5 to -2.5 |
| computing, one breath / breath after breath, ms | 3.8 / 5.2 | 4.2 / 6.6 | 7 |
| rays per point, beside / close | 2.26 / 5.48 | 2.58 / 5.69 (+14 %, +4 %) | +15 % |
| the same in Light | .60 / 2.73 | .57 / 1.84 | less |

- The way of measuring brightness (tmp/mid.py: median of the middle of the cloud, flecks in it) is new in this round, so "before" differs from the review's own numbers (1.0 at 2.5 s).
- Other seeds at 4 / 4.5 s, measured just before the last change to the froth: 1.61 / 1.61, 1.46 / 1.38, 1.63 / 1.47. Seed 3 is too dark.
- **At 1.5 s the froth is darker than before** (seeds 1 to 3: 1.84, 1.89, 2.36 for 2.70, 2.12, 2.49), though it was on the list of things not to touch.
- Rays do not count the veil pass (16 steps on a ninth of the points) or the emptier squares (.8 to 2.8 per point beside, 3.5 to 5.5 close). The true cost may be over 15 %.
- No old limit was moved. The checks no longer leave out bodies held at the mouth: nothing is held there now. All limits of the new lines are mine; the veil line leaves the flecks out, so it has its own (1.25 to 1.6 at 4 s).

## Fitted or guessed
Set by eye or until a number was right, so these prove nothing: brightness of veil (VL) and packed froth (PACK), share of fine air, size of the dribble, weight of the froth, exponent of small sizes, pace of tearing (cp, rt: until 4 or more were over 45 mm at 1.5 s), pace and depth of dents, bend and arm, flatness of flakes, softness.

## The five worst now
1. **Froth at .3 to 1.5 s not white and packed enough**: bubbles there are fewer and larger than in the clip, and thinner than in our own last round.
2. **Domes sometimes look cut**: angular ends, an arm like a ramp, straight ridges (b_close, last two; b_slow3, first two).
3. **Sizes of 20 to 40 mm still too few** (slope red); widening at the low edge of its range.
4. **Veil is smooth at the size of a cell** (4 to 5 cm): soft edges and spots by themselves, and its brightness swings from breath to breath.
5. **From below** the surface keeps its smoky swirls and the cloud is a little even. The mouth jumps back to its place at each new breath, while the water keeps the last one.

Not tried on a phone. The page runs by itself without errors, normal, Light and at 1/10 (software drawing, where the guard turns Light on by itself), so the full drawing was seen only in the strips.

# Step 2, correction after round three (28 Dec)
`src_r3new/` is the state of round three. Strips now have three rows, round two (`src_r3/`), round three, now: b_side, b_mouth, b_close, b_close2 (seed 1), b_below, b_below2 (seed 2). Pictures of round three: `strips/round3/`. Again: `bash tmp/tri.sh name view start dt frames w h seed litres cols`, `bash tmp/tall.sh` for the main four with brightness. Domes: `OLD=folder node tmp/dome.mjs 200`, then `python3 tmp/dome.py folder`. Mouth: `node tmp/mj.mjs`. Checks: `tmp/last_r4.txt`.

## Changed
1. **Fine air is flecks now, not fog.** Each parcel carries up to 24 points of .3 to 1 mm that go with it; how much light each stands for comes from the fine air of its cell, shared among the parcels there. No parcel, no light. A weaker haze is left, only in cells with bubbles on all six sides, broken by noise of 2 to 4 cm that rises with the cloud. The flecks are drawing only: they are not in the balance of air as bubbles, they stand for the share the grid already counts.
2. **Domes**: bend without kinks and weaker, dent a wide shallow bowl, arm a tapering strand with a round end (at least 4 mm) that breaks into beads. Only a third of the bodies bend fully or trail an arm.
3. **Early froth** white again through the same flecks. No glass balls came back.
4. **Mouth**: one place for all breaths. It swims back in the pause and what is left of the way is eased out: at most 4.6 mm and .65 degrees from picture to picture over five breaths.

## Numbers
| | round 2 | round 3 | now | wanted |
|---|---|---|---|---|
| beside, seed 1, .5 / 1 / 1.5 s | 4.31 / 3.24 / 2.70 | 4.32 / 3.08 / 1.83 | 4.42 / 3.21 / 2.33 | 2.3 to 2.7 at 1.5 s |
| beside, 4 / 4.5 s | 1.59 / 1.44 | 1.59 / 1.51 | 1.51 / 1.42 | 1.3 to 1.5 at 4 s |
| from below, seed 1, 1.2 to 4.2 s | .90 .86 .95 .90 | 1.62 1.62 1.59 1.53 | 1.47 1.27 1.23 1.11 | 1.25 to 1.4 |
| from below, seed 2 | .91 .93 1.01 .98 | - | 1.75 1.83 1.44 1.25 | 1.25 to 1.4 |
| domes, 200 pictures: upper outline under 4 mm radius | 2 | 25 | 8 | 0 |
| least / middle radius, mm | 2.9 / 7.9 | 1.7 / 7.7 | 2.5 / 8.3 | 4 |
| clean caps (outline fills .93 of its hull) | .79 | .70 | .74 | .67 |
| breath after breath, ms | 5.2 | 6.6 | 6.4 | 7 |
| slope 6 to 40 mm | -4.97 RED | -4.67 RED | -4.71 RED | -4.5 to -2.5 |

- All other lines are in; widening .151 is at its very edge (.15).
- The dome check looks at single bodies over 30 mm, not joined ones, and only at the upper outline without the two rim ends; the ragged underside is sharper than 4 mm in all three rounds.
- The veil lines of breath.mjs still work out an even veil from the grid. They no longer describe what is drawn; the pictures do.
- Drawing, estimated: rays beside 2.61, close 4.66 (round two 2.26, 5.48). New: 1.5 squares per point of flecks (no rays) and twice as many points to place, 150000 at most. Light less than before.
- Fitted by eye and to the brightness: FV, FP, HV, HP, FSIDE, FUP, VL, and that flecks looking up are dimmed in thick froth (.85).

## The five worst now
1. **From below uneven from breath to breath**: seed 2 too bright to 2.2 s, seed 1 too dark at 4.2 s.
2. **Groups of joining domes** make odd winged shapes (b_close, last picture); 8 of 200 single ones still have a curve that is too tight.
3. **Close up at full speed the streaks are strong**: like rain under a dome, the largest as small bars with square ends.
4. **Flecks bunch by the cell** (4 to 5 cm): bright patches at 2 to 3 s.
5. **Sizes 20 to 40 mm too few** (red); smoky swirls of the surface from below.

Not tried on a phone. The page runs here without errors, in Light and at 1/10; full quality was seen in the strips only.

## Lead's tuning after the correction round
Fresh pictures, shuffled, judged by an independent diver's eye: beside new 6 against 4.5, from below new 6 against 4, close new 4.5 against 6 (streaks like rain, flakes like shards, one dome upright as an egg). Changed after that:
- exposure 1/320 s instead of 1/100 (bright water; the footage shows hardly any streak); bend of the flakes .8 instead of 2.2; spread of flatness smaller
- light of the finest flecks: beside 1.25 (was 1.60), from below 3.60 (was 6.00)
- a large bubble that has swallowed another no longer springs back beyond nearly round (floor on its height, extra damping near it: a guess, the ragged wake is not calculated)
Open: number over 45 mm at 1.5 s is 3.7 (limit 4, not moved); slope of 6 to 40 mm still red; head at .5 to 1.5 s has too few big round lumps; domes from below look like cracked pebbles; joining groups winged.

# Step 2, fourth round (28 Dec): the head and its domes
`src_r5/` is the state before it. Tools: `SRC=src_r5 node tmp/head5.mjs` (head by time), `SRC=... node tmp/prof5.mjs` (by height below the leader), `BO='{"b0":.8}'` tries a number. Old rows of the strips: `bash tmp/old5.sh`.

## The cause, found before anything was changed (ten breaths, src_r5)
- **Lift in the wake is not too weak.** Big ones deep in the column already rise 1.1 to 1.4 m/s, the leaders .82: they catch up .3 to .5 m in a second. Share of all air over 30 mm that is in the top .15 m: .84 / .57 / .65 at .5 / 1 / 1.5 s; what is missing is simply blown out later.
- **Too small from the start.** The big ones at .5 to 1.5 s are 36 to 39 mm on the average, 1.4 over 45 mm at .5 s. Their size was drawn at the mouth from d^-3.5, the law for pieces torn by breaking waves. That is not a law for air leaving an outlet into still water, where a body grows until its own lift carries it off (Davidson and Schueler: 45 to 50 mm at this flow, less once the water runs along).
- **Always flat**: height/width .24 to .27 at every depth and time, a lone dome's value, though they touch. Bodies pressed side by side cannot spread (in a tube, over .6 of its width, a bubble turns into a slug as high as wide). Hence lenses and no lumps.
- **Fine air in front**: 1.35 % of the air (247 bubbles) above the highest big one at .3 s, .8 % at .5 s, .2 % at 1 s; above the third highest 18 %, 9.5 %, 3.5 %. It was put round each big one, from above its middle, instead of behind its rim, and the few small big ones cover too little of the front.
- Same share torn to froth all the time (.54): too much at the start, when the water is still, too little later, when it is wild (k .03).
- Tearing is no cause: 1.4 tears by .5 s, 13 by 1 s, nearly all deep in the column.
- **Froth rises with the front** (found later): at the front .80 to .87 m/s, the big ones .88 to .93, though its own slip is only .23 against .5. The lifts of several wakes were added up. Share of the froth of the top .15 m lying within 2 cm of the front or over it: .32 / .15 / .16.
- Domes of 60 to 90 mm were right already: height/width .25 against .23 for a cap of half angle 50 degrees. The "cracked pebble" was only the ripple drawn on the underside, too steep.

## Changed (src/breath.js, src/breathview.js; water, page and mouth not touched)
- Mouth: a body grows at the outlet until its own lift takes it off, size by outlet (`g0`, `g1`, `lf`), no longer drawn from the breaking-wave law. Share staying whole falls from .8 to .38 as the water above the mouth gets fast (`b0`, `b1`, `bw`). Froth starts behind the rim (`fb`).
- Bodies pressed together or drawn into a wake spread less and stand higher (`cr`, `cn`, `wr`); large ones have a higher floor on their flatness, so none becomes an egg (line 93, `lo`).
- Wakes no longer add up for froth (`wm1`); weaker push ahead of a dome (`ah`), water going down beside it (`dn`).
- Side by side, the film takes longer to drain (`sd`). Joining ones lean alike while the neck holds; large ones cannot tilt far (`tm`).
- Eddies reach full strength after .4 s, not 1 s (`eg`), and move large bodies less (`le`). The dribble never quite stops (`dr0`): tail connected.
- Underside ripples .17 -> .042, long waves weaker.

## Numbers, old (src_r5) and now. New lines of breath.mjs; their limits .65 and .6 were set by me this round, after seeing the old numbers
24 breaths each. "Fresh" = breaths 101 to 124, never used for tuning (`S0=100 node breath.mjs flow 24`, `SRC=src_r5` for old).

| | old | now | old, fresh | now, fresh |
|---|---|---|---|---|
| air over 30 mm: share in top .15 m, .5 / 1 / 1.5 s | .83 / .59 / .64 | .86 / .66 / .70 | .78 / .58 / .69 | .87 / .70 / .74 |
| same as share of all air there | .53 / .64 / .72 | .80 / .74 / .75 | .54 / .62 / .70 | .80 / .70 / .73 |
| fine air above the highest big one, % | .68 / .28 / .10 | 0 / 0 / 0 | .97 / .18 / .08 | 0 / 0 / 0 |
| touching in top .15 m | 7.7 / 6.5 / 5.8 | 8.7 / 8.9 / 6.5 | 7.4 / 6.4 / 6.0 | 8.8 / 9.8 / 6.9 |
| over 45 mm at 1.5 s (4 to 10) | 4.0 | 4.5 | 4.5 | 4.2 |
| over 45 mm at 4 s (2 to 4) | 3.3 | 3.7 | 3.8 | 3.9 |
| largest at 2.5 s, mm | 87 | 73 | 87 | 72 |
| entrainment (.15 to .3) | .156 | .150 | .151 | **.147 OUT** |
| width 4 s / 1 s (to 2.8) | 2.80 | 2.68 | 2.78 | 2.65 |
| 16 to 45 mm at 2.5 s | 48 | 51 | 50 | 51 |
| slope 6 to 40 mm (-4.5 to -2.5) | | -4.57 OUT (10 breaths) | **-4.74 OUT** | **-4.53 OUT** |

- **Over 45 mm at 1.5 s is NOT a gain.** The 3.7 of the last round came from ten breaths; the old state gives 4.0 and 4.5 with 24. It is inside now, but it was inside then too, within chance (about .3).
- Several numbers sit on their limit (entrainment, share in the top at 1 s, over 45 mm at 4 s): ten other breaths can turn one red.
- Eggs (over 45 mm, higher than .7 of the width, `node tmp/egg.mjs 24`): 7 of 3864, old 5 of 3078. Outlines, 200 domes: 4 with a corner under 4 mm on top (old 2, chance), clean caps .90 (old .77).
- Computing 3.7 ms, breath after breath 6.0 ms (old 3.9, 6.3). Drawing, rays per point: close 2.93 (old 4.19), **beside 2.70 (old 2.55), beside Light .55 (old .50): slightly dearer**; the most squares over a point beside fell from 2.79 to 2.03. `OLD=src_r5 CAM=1 node tmp/samples5.mjs`.
- Mouth: largest step 5.2 mm, turn 1.25 degrees. Page runs without errors. Not tried on a phone. No independent eye has judged these pictures.

## Fitted or guessed in this round
All of b0, b1, bw, lf, g0, g1, fb, cr, cn, wr, wm1, ah, dn, sd, tm, nf, ed, eg, le, dr0, pu0 and the egg floor. The mechanisms are published, these strengths are not: some thirty settings were tried on breaths 1 to 24 until the lines were in. A line inside its limit there is therefore no proof; the fresh columns are the better test.

## The five worst now
1. After 2 s often one dome leads, with three to five middling ones trailing under it; wanted two or three wide ones close together.
2. The head differs from breath to breath: seed 7 lumpy, seed 5 narrow and crooked at .8 to 1.6 s, one lump over a puff of froth.
3. Middling flat ones still lie in the body after 1 s: number of 16 to 45 mm not smaller than before (51, old 48); some large ones at the side of the head are thin plates.
4. Seed 5 still has a bright puff in the tail from 2.5 s on; seed 7 a few loose ones at the side at 4 s.
5. Slope of 6 to 40 mm still red, entrainment at its lower limit.

## Again
`bash tmp/old5.sh`, `bash tmp/new5.sh 5 side close below` (and 7), then `python3 tmp/v5.py strips/b_side.jpg r5old_side5 r5new_side5 r5old_side7 r5new_side7`. Rows: old 5, new 5, old 7, new 7. Checks: `tmp/last_r5.txt`, fresh breaths `tmp/last_r5_fresh.txt`.
The three-row strips b_side, b_close, b_below of the round before were overwritten before they had been copied; put together again from their kept rows into `strips/round4/` (same recipe gives b_close2 and b_below2 byte for byte).

# Step 2, fifth round (28 Dec): joining, the gap, the body of the cloud
`src_r6/` is the state before it; its strips are in `strips/round5/`. Orders: the judge's five faults (no gap; no leader; cloud loses its body; head at .5 s not packed; froth like grit).

## The cause, counted before anything was changed (`SRC=src_r6 node tmp/join6.mjs 20 24`, breaths 20 to 43, per breath in each half second)
| from s | .5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 |
|---|---|---|---|---|---|---|---|
| joinings among large ones of the leading group | 4.3 | 4.5 | 2.0 | 1.0 | .6 | .25 | .17 |
| tearings from above (Rayleigh-Taylor) | .8 | .9 | 1.5 | 1.8 | 1.7 | 1.4 | 1.0 |
| time leaders spend touching, s | 3.4 | 2.4 | .9 | .4 | .3 | .1 | .1 |
| air lost from edges of the leaders, cm3 | 59 | 59 | 56 | 48 | 47 | 30 | 28 |

Largest three at 1.5 / 2.5 / 4 s: 72 60 54 / 72 61 53 / 66 55 49 mm. Share of all air in the leading .25 m: 36 % at 1.5 s, 16 % at 4 s.
- **Too little draw, first of all.** After 1.5 s they hardly touch; three quarters of what touching there is happens side by side. A wake draws only what is under it; nothing in the model draws bodies that rise abreast.
- **Tearing from above beats joining from 2 s on**: a dome of 60 mm lived .7 s on the average (own estimate of the pace, too fast).
- **Loss at the edges** takes a fifth of the group's air each second (guessed share, three times that of step 1).
- **Not** the cause: tearing straight after joining (rejoining of torn pieces .08 per breath) and bouncing.

## Changed (src/breath.js; two numbers in src/breathview.js; water, page and mouth's face not touched)
1. **Bodies abreast draw each other** (`at .18`): potential flow, pull 4.5 U2 a3/L4 (Biesheuvel & van Wijngaarden 1982), times a fitted share. Works on clipped rise speeds; with full speeds it fed on itself.
2. **Slower tearing** (`rt .15`, was .3), **less loss at the edge** (`es 1.8`, was 3), faster thinning of the film side by side (`sd 2.5`, was 1.4), push outwards for bodies a little lower (`so .2`, was .15).
3. **A lone dome lifts little froth** (`wm1 .04`, was .22), **a packed head carries its froth** (`pk2 .5` times how crowded it is; `fb 0`, was .3; the water going down beside a big one counts less in a crowd). This makes the gap late and not early.
4. **Breath curve**: shorter full flow, longer dying off (`mn .12 fa .6 fp 1.5`; the sway's middle time follows, `tm = .5 main + .54`). More air at the start, a thinner tail.
5. Eddies `ed 2.85 el .42 wa1 .25` (were 2.4, .36, .5), nozzle `g0 .047 b0 .74 cr .47` (were .042, .8, .52).
6. **Sizes**: slope below 3.5 mm -1.5 (was -2; the published -3/2), above -3.2 (was -3.5). **Softness** of small ones .55 of a point (was .18), least fleck .75 of a point (was .55). No streaks, no change of wobble.

## Numbers, old (src_r6) and now. Breaths 501 to 524: never used for choosing (20 to 43 were tuned on; 201, 301 and 401 on were looked at between settings, so they are not fresh)
| | old | now |
|---|---|---|
| largest three at 2.5 s, mm | 74 62 54 | 83 70 59 |
| largest three at 4 s, mm | 66 57 51 | 79 66 57 |
| ones over 30 mm in the top .25 m at 4 s | 4.3 | 3.5 |
| gap at 4 s, m (flow) | .23 | .33 |
| from the top down to 3 % / 10 % of the froth at 4 s, m | .16 / .34 | .21 / .53 |
| joinings in the leading group, 1.5 to 3 s | 3.3 | 3.3 |
| tearings from above, 1.5 to 3 s | 3.8 | 3.1 |
| froth among the leaders at .5 s, cm3 | 122 | 168 |
| entrainment | .161 | .175 |
| width at 4 s over 1 s | 2.74 | 2.62 |
| **share of froth within .3 m of the middle at 4 s** | 25 % | **21 %, worse** |
| **height of the froth at 4 s, m** | 1.38 | **1.46, worse** |

The leaders are larger because they lose and tear less and start larger, **not** because more joinings happen after 1.5 s: that count did not rise.

Red now: slope 6 to 40 mm -5.01 (limit -4.5; old -4.57, was red too, now worse). Number over 45 mm at 4 s 4.2 in the first ten breaths (limit 4), 3.6 and 3.9 in the two sets of 24. Ones touching at 1 s 10.3 to 11 (limit 10; old also red on the fresh set) and at 1.5 s 5.4 to 5.8 (limit 6; 6.04 on the fresh set). No limit moved.
Eggs over 45 mm: 6 of 4256 (old 7 of 3864). Domes in 200 pictures: 5 under 4 mm (old 4), clean .90 (old .90). Mouth: step 4.6 mm, turn .77 degrees.

**Computing** (this machine, not a phone): 3.8 to 4.2 ms, breath after breath 6.3, 6.3, 6.9, 7.0 in four runs (old, same hour: 6.5, 6.6, 7.8), so at the edge of 7.
**Drawing**, rays per point, mean of ten breaths, old and now (`bash tmp/draw7.sh`, a count, not a time): beside 2.87, 2.56; close 4.95, 4.61; beside Light .56, .45; **close Light 1.05, 1.20: dearer**.

## Fitted or guessed in this round
All of at, rt, es, sd, so, wm1, pk2, fb, ed, el, wa1, g0, b0, cr, mn, fa, fp, tm, both softness numbers and the upper slope. Published: form of the pull, slope -3/2.
Tried and dropped: eddies of .5 to .6 m (numbers better, but froth in clumps that left the picture); stirring by share of air (`ep`, off); wake width and inflow for bodies (`wb wd nl2`, neutral); `pk2 .8 fb -.5` (more froth in the head, but it hid the caps at 1 s: 12 to 22 cm3 over each of the top four, now 6 to 7.5, old 1.6 to 5.5: `tmp/cover.mjs`).

## The five worst now (seen by me, breaths 5, 7, 11, 12, 13; no judge has seen this round)
1. Cloud after 3 s: still tall, wide and thin, no compact middle; on the count worse than before. No eddy setting changed it. Next: froth's own drag on the water of the grid, not eddies.
2. From below: breaths 5 and 13 still have five to eight discs of like size; one wide leader in 7, 11, 12 for part of the time only.
3. At 1 s froth covers the caps in places (11, 13).
4. Gap uneven: clear in 5, 12, 13, small in 7 and 11 till 3.5 s.
5. Froth close up still fine and speckled in dense parts; middle sizes show only at the edges.
Puffs in 7 and 11 reach the side of their strip picture from 2.5 s on; that is the strip's edge, not a cut in the breath.

## Again
`node breath.mjs flow|sizes|jump|cost`, `S0=500 [SRC=src_r6] node breath.mjs flow 24`, `[SRC=src_r6] node tmp/join6.mjs 501 24`, `node tmp/egg.mjs 24`, `bash tmp/draw7.sh`. Results: `tmp/last_r6.txt`, `last_r6_fresh.txt`, `last_r6_old.txt`, `join6_fresh.txt`. Rows: `bash tmp/new6.sh <breath> side close below`. Strips, old above new: `strips/b_side.jpg b_close.jpg b_below.jpg` (5, 7) and `b_side_11_13.jpg b_close_11_13.jpg b_below_11_13.jpg` (11, 12, 13). The other strips are of earlier rounds.

## Where it stands: round four is the version in use (src = src_r6); round five is kept in src_round5
Shuffled pictures of fresh breaths (51, 52, 53), an independent diver's eye, round four against five: beside 6 against 4.5, close 6 against 5.5, from below 5 against 5.5. Round five's domes lead better, but its stronger eddies tear the cloud into puffs and arms.
Tried after that: round five's domes with calmer eddies (ed 2.2, el .34, wa1 .25). Froth near the middle at 4 s 29 % (round five 20 %), the gap stays, but the cloud becomes a tall column and the growth of its radius with height falls to .106 (limit .15, published about .18). So width and a compact body cannot both be had by the strength of made-up eddies.
Next, by cause and not by setting: the water moved by the froth itself. A compact cloud is a ring of water carried up by its own bubbles; on cells of 4 to 5 cm that ring is washed out within a second. Either finer cells round the cloud (moving with it) or the ring put in as such (vortex elements shed by the froth). Then the domes of round five on top.

## Camera (src/breathcam.js)
The old one jumped 1.8 to 3.4 m in one picture at every new breath and changed target with every new leader. Now: beside and below stand still; close and domes glide after one leader, let go of it at 3 m and glide to the next breath (at most 26 mm a picture, change of step under 1 mm); another view is reached in 1.5 s. Free: finger looks, pad swims where one looks, Up and Down, pinch for forward and back; keys W A S D, E and Q. Film strips (hold) keep the old camera so that old and new strips can be compared. Checks: `node tmp/cam.mjs [breath]`, `node tmp/free.mjs [land]`.

# Step 3 (28 Dec): the breath reaches the surface (before it: src_r8)

Decision on depth: **one breath, let out at 3.5 m, for every view of the page**; no control. `?depth=12` still gives the deep one without a surface. Film strips (`hold`) stay at 12 m unless `&surf` is given, so that old and new can be compared.

## Built
- `src/surface.js` height field, 128 x 128 over 3 m (Light 64 x 64), gravity and capillary waves with their exact frequency in Fourier space, any time step, soft rim. The square stands where the breath comes up on the average with the drift of the sea (15 x drift, measured over 18 breaths, `tmp/lean.mjs`). Swell: ten sines on top, the same formula in computing and drawing.
- `src/breathwater.js` the water grid ends under a flat lid without friction; its pressure lifts the height field (hump), the water spreads along it. The lid itself does not move: good for small Froude number (hump of 3 to 8 mm against a breath .5 m wide), not for a violent boil.
- `src/breath.js` domes lift the water before them, sit, burst after their own time, leave a hollow and a ring. Small ones arrive with their own speed, wait, drift with the water, draw together, are pushed aside by domes, join, burst. Books: came = burst + waiting.
- `src/seatop.js` light: window and mirror from below, sky and refraction from above, foam, water line on a lens port 10 cm before the eye.
- Page: second row Surface / Above / Free, both new views through `src/breathcam.js`. Free swims up to 2.5 m over the water.

## Numbers (`node breath.mjs surface`, three breaths; P published, E own estimate)
| | now | limits |
|---|---|---|
| came = burst + waiting, worst | 1e-7 | 1e-4, must |
| life on quiet water 2 / 6 / 24 / 40 / 70 mm | .63 / 1.05 / 2.1 / 2.8 / 3.4 s | P law .7 sqrt(d / 2.7 mm); **put in**, so it shows only that nothing spoils it |
| life of domes in a breath, 22 to 35 / 35 to 100 mm | 1.3 / 1.5 s | E .3 to 3 |
| rings 8 / 15 / 30 cm, speed over true | 1.02 / 1.00 / 1.00 | P .95 to 1.05 |
| hump over V^2/2g | 1.06 (3 to 8 mm) | P form, limits E .5 to 1.2 |
| patch: radius 2 s after its largest over the first | 2.8 | E 1.1 to 3 |
| **patch falls to 1/e in** | **5.07 s: OUT** | P 1.4 to 4.8, limit 5 |
| computing with texture, five breaths, full / Light | 6.4 to 7.1 / 4.5 to 4.7 ms | 8 / 5 (order) |

- The patch: life of the fine foam was turned three times against this line (2.4, 1.8, 1.5 s) and hardly moved it, because the tail of the breath still brings air for seconds. The published times are for foam with no more supply. Left as it is, limit not moved.
- Computing: the check itself gave 6.4 to 8.3 ms over the last runs, one of them over 8 on the same code; the five breaths are `tmp/tot8.mjs`. 95 of 100 pictures under about 9 to 11 ms. No real phone was measured.
- Old strips: beside, below, close at 12 m are the same files, byte for byte, as with src_r8; the breath without surface is the same number for number (`tmp/same.mjs`, breaths 2 and 5). With the surface the last metres differ, as they must.
- Drawing, software, 390 x 700, 3 s / 7 s: beside 206/184 before, 197/193 now; below 246/243, 246/209; close 283/132, 197/226 (at 7 s the close camera has the surface in its picture, not the same scene); surface 61/196, above 187/213.
- Quiet pictures (`tmp/flick.mjs`): no single picture stands out at arrivals and bursts in breaths 2, 3, 4; mean change at most 1.5 times the usual one. Changing to Light shows one small step (2.2 times the usual change). Crossing at .3 m/s: a line travels over the picture in about .35 s, no flash. Changing views: at most 98 mm a picture, change of step under 4 mm (`tmp/vsw.mjs`).

## Fitted or guessed
Shorter life on wild water (factor up to 7) · life of fine foam 1.5 s · how strongly floating ones draw together · joining afloat: meetings at 1 cm/s, one in ten joins (salt hinders it, from memory); about 3 % of the air · how deep a dome sits, .22 s until its film is clear, .06 s to open, the hollow it leaves · damping of waves · the swell, its size and directions · all colours, the sky, pattern and brightness of the foam · width of the soft edge of the window · from above, bending of deep bubbles is held back (else they draw together into a bright line) and the part of a floating dome under water fades out.

## The five worst now (seen by me only; no judge, not laid beside footage of a surface)
1. From above the foam is even white crumbs, like curd; true froth is rafts of cells that thin from the edge.
2. The hump cannot be seen from above, only its rings; big domes are few and faint at the distance of the view.
3. The patch stays too long (OUT above), and its edge is rather sharp.
4. From just under, the edge of the window is soft as if out of focus, and it trembles less than on true water.
5. Bursts are quiet: no drops, no jet; the ring of a single burst is hardly seen among the others.
Mended: chequered window edge (two waves crossing), black domes in a trough of the swell, bright streak from above, water line too fast over the lens, square not over the breath.

## Again
`node breath.mjs surface` · `Q='&surf' node bstrips.mjs s_under surface 5.4 .5 6 390 700 7 1.8 6` · the same with `s_above above 5.4 .9` and `s_far far 3.5 1.1` (s_under and s_above hold breath 7 over breath 3, put together by `tmp/pairup.py`) · any place: `tmp/shot.mjs` · page as on a phone: `node tmp/phone.mjs breath.html 9000 s_phone2 '[data-v=surface]'`

# Step 3, second round (28 Dec, ORDER7): domes like mushrooms, a boil instead of crumbs (before it: src_r9)
Strips, old above new, breaths 5, 7, 61: `strips/b_side.jpg`, `b_close.jpg`, `b_below.jpg`. Surface, breath 7, above old/new and from below old/new: `strips/s_round9.jpg`. Earlier strips: `strips/round8/`.

## The cause, measured before anything was changed (src_r9)
- **No stem.** Small ones within one width under a dome .92 % of the volume, beside it .89 %. In the wake their rise was held at .22 m/s, so the dome left them behind.
- **Dents** over .11 of the height in about 25 % of the time, over .3 in 11 %: dents that never became a tear were started nearly once a second.
- **Tilt** 18 to 19 degrees, alone or not: the swinging wake of a wobbling small bubble was also driving the caps.
- **Not the cause:** the middle height of old lone domes (.24, published .23). Only the lowest tenth was too flat (.17).
- Speed against the water does NOT explain tall young domes: it stays .51 to .53 m/s. Crowding and fresh joining are used instead (E).

## Changed
- `breath.js`: closed wake 1.6 widths long that takes small ones along and turns them over, then a fading train; its loss feeds the column. Domes in company or just joined are taller. Aborted dents rare, tearing ones quicker. Tilt from the wake fades out between 17 and 30 mm.
- `breathview.js`: base flat to hollow, rim more ragged, less bending; from the air, bubbles under the boil are partly hidden.
- `seatop.js`, `surface.js`: even pale glow with a soft rim in place of the crumbs, streaks when thin, a little lace; large domes push the foam aside; short waves calmed over the boil; window edge narrower, with ripples of 7 to 14 cm.
- `breath.mjs`: new mode `domes`. **The hump check was changed**: it now takes the water speed round the middle, averaged over 4 s, instead of one peak (one arriving dome had made it 3.38). Limit unchanged.

## Numbers, old and now. Breaths from 900, 1000, 1100 on (flow 24, domes 16 each); not used for choosing
| | old | now | limits |
|---|---|---|---|
| height/width young, in company | .43 .44 .44 | .48 .47 .48 | .4 to .6 |
| height/width old, alone | .25 .24 .24 | .26 .26 .26 | .21 to .3 |
| time with a dent over .11 | .25 .25 .24 | .08 .09 .08 | under .1 |
| over .3 | .12 .11 .11 | .053 .058 .046 | under .06 |
| froth under / beside, young | 1.2 1.3 1.2 | 1.7 1.8 1.7 | over 1.5 |
| the same, alone | 1.1 1.1 1.1 | 1.8 2.0 2.3 | over 1.8 |
| froth 1 to 2 widths under, % | .28 .23 .25 | .88 .64 1.04 | over .3 |
| gap at 4 s, m | .21 .22 .21 | .19 .18 .20 | over .15 |
| width 4 s / 1 s | 2.75 2.71 2.81 | **2.87 2.82 2.94** | under 2.8 |
| big air in the top .15 m at 1 s | .69 .72 .67 | **.64** .66 **.61** | over .65 |
| big ones touching at 1.5 s | 7.2 7.2 8.0 | **5.8** 6.0 6.0 | 6 to 10 |

Bold is OUT. Number over 45 mm at 1.5 s was also OUT once (3.88, limit 4; from 900). Tilt now: alone 5.1, in company 13 to 14 degrees. Slope of sizes 6 to 40 mm -4.54, OUT (limit -4.5; about the same before).
Surface: all in; hump 1.15 (limit 1.2), patch falls to 1/e in 4.2 s. Computing: full 6.7 ms, Light 4.8 ms (limit 5; single runs before the last speed-up reached 5.14). Jerk .031. Eggs 1 of 1242.
Trembling (`tmp/flick9.mjs`, one run each; mean change of a picture, old / now): close, breath 5, 2.70 / 2.77; surface from below, breath 3, .73 / .75, worst single block 17 / 21; above .172 / .177.

## Fitted or guessed
Grip .7, turning .4 of the speed, length 1.6 widths, all heights for company and joining, rate and speed of dents: E, chosen by hand. Grip and slip were set last on breaths 640 and 800, giving up some stem to win back the gap. All of the look of the boil, the lace and the ripples: by eye. Published and used: height .23, straight rise of large caps. Published but only held beside it: volume of the wake.

## Tried and dropped
Wake grip from above the base: carried froth over the caps. Grip .8: denser stem, but gap down to .15. Shorter wake (1.3 widths), weaker turning, slower tearing: no clear gain. Threshold noise for lace over the whole patch: white worms.

## The five worst, as the maker saw them
1. **From below the domes are still ovals, not clearly caps.** The strip looks up steeply; a view from only a little below was not drawn on its own.
2. **The hump cannot be seen.** It is 3 to 6 mm high over half a metre; the check is in, the eye finds only the rings.
3. **Boil still speckled** while bubbles arrive, and mottled later; not the even patch that was asked for. Lace hardly shows.
4. **Leading group looser and cloud wider** than before (the three bold lines).
5. **Single flat or banana-shaped side domes**, and loose beads of 10 to 16 mm beside the caps.
Not tried on a phone; Light was not judged by eye beyond one page picture.

## Again
`S0=900 node breath.mjs domes 16`, `S0=900 node breath.mjs flow 24`, `node breath.mjs surface`; `SRC=src_r9` for the old state; `bash tmp/gap9.sh 640 '{"cw":0.8}'` one line of the numbers that pull against each other; `bash tmp/row9.sh src n9 5 7 61` pictures; `OLD=src_r9 node tmp/flick9.mjs surface 3 5 70` trembling.

## Unlabelled comparison of this round (fresh breaths 84 to 87), old / new out of 10
side 4.5 / 5.5 · close 5 / 6.5 (clearly) · below 6.5 / 4.5 (old clearly; on 88 and 89 about equal by the maker's eye, the judged one had one big leader in the old version) · from the air 4 / 5. Discs among the large ones: side 21 of 48 to 9 of 43, close 11 of 42 to 4 of 36. Speed of drawing unchanged. In use since then; copy in src_r10.
Asked for next by the judge: two or three domes that LEAD with a gap; one body of froth with a dense middle, not separate paws; clean water ahead of the domes; from the air crisp fizz, a raised smooth boil, visible bursts.

# Round eleven (28 Dec, ORDER8): one body of froth, domes that lead (before it: src_r10)
In use: `src/` = `src_trial10/`; `src_r10/` is the state before. Strips old above new: `strips/n10_side.jpg`, `n10_close.jpg`, `n10_below.jpg` (breaths 5, 7, 61).

## The causes, measured before anything was changed (12 breaths from 200)
1. **Cells of water 4 cm wide.** At 2 cm sideways: paws at 4 s 5.4 to 4.6, height over width 2.14 to 1.90, gap .16 to .29 m, entrainment .151 to .175. Finer in height only: nothing. More pressure sweeps (60), sharper carrying (MacCormack), shorter step: no clear gain. Control at the end: the new rules on the old 4 cm cells (12 breaths from 1400) give body .36, gap .19, as before.
2. **Put-in eddies counted twice** what finer cells already carry: strength 2.2 to 1.2 on the fine grid, paws 4.9 to 3.0, but entrainment down to .126; turbulence length .018 to .03 and more gives that back.
3. **Lone domes carried froth up with them** (`wm1`), which made a paw under each cap.

## Changed
- `breathwater.js`: 36 x 36 columns, 9 cells of 2 cm each way from the middle, then growing by 1.235; 12 sweeps; `lt` .05. The two heavy loops are C in WebAssembly (`waterwasm.js`, source `wasm10/water.c`, build `bash wasm10/build.sh src_trial10`); equal to the script version (`tmp/t10_same.mjs`). Without WebAssembly: the old 24 columns, picture then as fragmented as before.
- `breath.js`: eddies 1.2, closed wake holds full (`cw` 1) by size of the dome (`a0`, `a1`), stray motion damped in it (`wt`), inflow only behind large domes (`nf`, `nb`), joining and film numbers (`es` 1.8, `sd` 1.2, `g0`, `rt`), flattest dome .21.
- `breathview.js`: light of a fleck no longer hangs on cell size; `glow` in order of memory; the box of the haze glides. Before that the grain jumped 20 times a second (one step of water, change 1.23 against .62); found by `tmp/t10_layer.mjs`, gone now.
- `breathmain.js`: Light 7 sweeps, water step 1/14, 850.

## Numbers, breaths 1100 to 1130, never used for choosing
A first run on them was made with 40 columns; the change to 36 was chosen on breaths 1400 on for cost, then they were run again. The table is the second run.
| | old | now | wanted |
|---|---|---|---|
| froth in largest body, 3 s / 4 s (at half the peak) | .33 / .36 | .48 / .44 | footage .40 to .62 |
| the same at 35 % of the peak | .56 / .61 | .67 / .64 | footage .50 to .74 |
| paws 3 s / 4 s | 3.7 / 5.4 | 3.8 / 4.6 | footage 2 to 3 |
| middle third over the rest, 3 s / 4 s | 1.53 / 1.61 | 1.70 / 1.88 | footage 1.9 to 2.4 |
| height over width of body, 3 s | 2.02 | 2.00 | footage about 1.5 |
| breaths with 2 or 3 leaders over 70 mm wide, 2.5 s | 16 of 31 | 26 of 31 | most |
| three largest, mm (sphere of the same air) | 69 56 50 | 64 56 50 | |
| gap at 4 s, m (within .2 to .3) | .20 (15 of 31) | .33 (9 of 31) | .2 to .3; footage .25 at 3.8 s, .36 at 4.3 s |
| entrainment | .156 | .159 | .15 to .25 |
| width 4 s / 1 s | **2.89** | 2.72 | under 2.8 |
| big air in top .15 m at 1 s | **.63** | .74 | over .65 |
| big ones touching, .5 / 1 / 1.5 s | 8.4 8.0 **5.9** | **5.4** 6.3 **5.6** | 6 to 10 |
| domes: young, alone (height/width) | .47 .26 | .44 .26 | |
| dents over .11 / .3 | .077 .045 | .063 .034 | under .1 / .06 |
| stem: beside, alone; % ; % further down | 2.0 2.0 .89 | 3.4 1.2 .48 | 1.8 1 .3 |
| tilt alone / in company | 5.4 / 14 | 5.6 / 12 | |
| slope of sizes 6 to 40 mm (16 breaths) | **-4.55** | **-4.8** | over -4.5 |

Bold is OUT. All lines of `domes` are in. Hump and patch over 12 breaths: 1.08 and 2.5 (16 breaths of the old: 1.03 and 2.6), in; `breath.mjs surface` judges them from three breaths and showed 1.25 and 3.66, OUT, with the 40-column state: its mean of three is too few. Not run again whole with the final state.
Eggs over .7: 5 of 1468 (old 1 of 1242).
**Computing:** the machine was shared and loaded all the time, single runs scatter by 2 ms. Middle of three runs, side by side: full old 6.8 / 9.5 / 7.6, now 8.9 / 8.7 / 7.8 (best of three 7.1 to 7.7); Light old 6.1 / 5.3, now 5.0 / 5.4 (best 4.5). So about at the limits of 8 and 5, not safely under. Drawing `glow` comes on top: about .6 old, 1.1 now, ms a picture.
Trembling (`tmp/flick9.mjs`, worst change of a picture, old / now): beside 7 .53 / .40; below 7 .64 / .71; below 61 .58 / .79 (mean .49 / .66: more froth in the picture).

## Fitted or guessed
All wake, joining and inflow numbers: chosen by hand on breaths 200, 600 and 1400 on. Eddy strength and turbulence length: fitted to entrainment and body. Brightness of flecks: by eye and against 1.7 from below (now 1.4 to 2.2). Footage numbers: from a few pictures, brightness taken for density.

## The five worst, as the maker saw them
1. Still 4 to 5 lumps in the body at 4 s, and it is taller than the real one.
2. Behind the leaders 5 to 8 small caps sit on top of the body; the gap is not clean water, and in most breaths longer than .3 m.
3. The largest leader is smaller than before (64 against 69 mm).
4. Middle denser by count, but from the side not brighter than before.
5. Light: gap wider still and stem thinner (.99 %, limit 1; 16 breaths).
Not tried on a phone. A page that forbids WebAssembly falls back to the old look.

## An accident
While tidying up, `rm tmp/j_*.txt` also took four files of earlier rounds (`tmp/j_src.txt`, `j_src_v1.txt`, `j_src_v2.txt`, `j_src_v3.txt`). Made again with the recorded command (`node tmp/join6.mjs 551 12`); the lines that had been printed before agree.

## Again
`S0=1100 SRC=src node tmp/body10.mjs 31`; `S0=1099 node breath.mjs flow 30`, `domes 30`; `DM=1 python3 tmp/runs10.py 24 1400 src <<< 'x | ed:1.5'`; `bash tmp/t10_row.sh src f '{}' "side close below" 5 7 61`; `OLD=src node tmp/t10_page.mjs` (NOW=1 without WebAssembly); `SRC=src IT=12 node tmp/t10_cost.mjs`; `OLD=src node tmp/t10_layer.mjs 5 2.5 16`.

## Unlabelled comparison of this round (fresh breaths 91 and 92, both in every view), old / new out of 10
side 4.5 / 7 · close 5 / 7 · below 4 / 6.5: the new one clearly in all three, on both breaths. Froth: one clump in the new one everywhere, two or three in the old. In use since then; copy in src_r11 (without the line of pictures a second).
Asked for next by the judge, worst first. Below: about ten middle-sized domes where there should be two or three wide ones; domes that turn into round discs or empty rings, where the real ones show a dark underside full of glints and a bright thick rim; froth like fine fog, where the real one is separate flat flecks with water between; a skirt that spreads. Beside: froth like even dust, no mix of sizes; a head too smooth early (real: a packed cauliflower of 6 to 10); all domes level, real ones tilt and tear; a tail in puffs. Close: domes smooth as polished glass; froth too thin just below them.

# Round twelve (28 Dec, ORDER9): the breath arrives, seen from above; froth with glints (before it: src_r11b)
Both parts kept. Strips, before above now, breaths 5, 7, 61: `strips/n12_above`, `n12_surface`, `n12_side`, `n12_close`, `n12_below`; `n12_life` (above, breath 7, 8 to 16 s), `n12_burst` (a dome bursts, breath 5, close from above).

## The causes, looked at first
- The drawn sizes DO follow the simulated ones (`tmp/size12.mjs`; at 1.5 s 3 to 5 mm: 15.7 % simulated, 14.0 % drawn; 5 to 15 mm: 5.8 and 5.7). The "even dust" was the layer of finest flecks, laid over everything also close by, and the haze.
- Froth on the surface was one smooth white field with a pattern in its opacity: no single bubble in it. A burst laid a filled disc of it.
- Undersides of domes had waves too low to break the picture of the sky.

## Changed
- `seatop.js`: froth is now single bubbles in four sizes (5 to 30 mm cells) with rims and films. Holes open along a net; how much is there decides which bubbles are there, not how opaque they are. Smaller than a picture point they pass into their mean. Ripples of 4 to 11 cm outside, calm over the water that wells up. More light on slopes that lean to the sun.
- `surface.js`: `ride` carries two sets of marks with the water, restarted in turn every 1.1 s, so bubbles drawn on it travel outward and are not smeared. `splash`, `fly`: 2 to 9 drops at a burst. The first two steps of the wave transform are one now.
- `breath.js`, `pop`: the foam left by a burst is a wreath, thin in the middle.
- `breathview.js`: flat flecks turn slowly and flash about once a second, the sun in them; finest flecks .38 close by, .85 from afar; haze .6; waves on the undersides 2.3 times as high, crests bent; brighter rim; bright thread round the foot of a standing film; the drops.

## Numbers, before / now
| | before | now | |
|---|---|---|---|
| `flow` and `domes`, 14 breaths from 2200 | | the same to the last digit | four lines of `flow` OUT in both |
| hump over V^2/2g (from 2100 / 2300) | 1.04 / 1.11 | 1.05 / 1.12 | .5 to 1.2 |
| white patch to 1/e, s | 3.57 / 3.57 | 3.53 / 3.63 | 1.4 to 5 |
| patch spreads, 2 s after its largest | 2.37 / 1.82 | 2.36 / 1.81 | 1.1 to 3 |
| highest drop, cm (5, 7, 61) | none | 8.5 8.9 8.1 | a hand's breadth |
| drawing, software, time over before: above, surface, close, below, beside | 1 | .98 to 1.02, 1.01 to 1.08, .95, .97, .99 | under 1.10 |
| waves, one step, ms | 1.11 | .97 | |
| marks that ride, ms a picture | 0 | about .06 | |
| change of a picture to the next, mean: beside 7, close 61, below 61, above 7, surface 7 | .39 2.14 .71 .18 .69 | .45 2.55 .68 .20 .78 | the flashes; no new spikes |
| brightness of the froth over water, below 61, 3 s | 2.07 | 1.83 | |

Whole computing: the machine was loaded by others (up to 17 jobs for 4 cores), single runs scatter by 2 ms and more. By its parts it is about .08 ms cheaper than before; the whole does not show it safely: 8.7 7.1 7.3 before, 7.2 7.0 6.9 now while it was quieter; with the final state, under load: 7.4 8.9 10.7 before, 8.1 12.0 9.2 now, so not decided; run `node tmp/run12.mjs` (SRC=src_r11b for before) again on a quiet machine. The last change (the wreath) was not in the first three. The two computing lines of `surface` are over their limits before and now alike when the machine is loaded.

## Fitted or guessed
Number, speed and size of the drops; share of films and holes; strength of the flash; ripples; amount of foam from a burst (.17): all by eye. The height of the hump is the simulation's, nothing added.

## The five worst, as the maker saw them
1. The lifted dome of glass is hardly to be seen: before the bubbles come the water rises only 1 to 4 mm, about 5 mm as a whole. That is what V^2/2g gives, and it was not exaggerated. The calm patch and the rings are what shows.
2. Very close from above the fizz looks like flat white chips, not like balls half out of the water.
3. From below the froth is a little darker and greyer than before, and domes still end as thin rings against the bright sky.
4. Froth spreads as a patch that opens in the middle, not as a clean ring in every breath.
5. Ripples: in places too even, like combed.
Not tried on a phone.

## Again
`bash tmp/pair12.sh above 5.8 .8 6 6 390 460 7` (view, start, step, pictures, columns, size, breath; for the deep views a last argument `" "`), then `python3 tmp/stack12.py`; `node tmp/draw12.mjs "above 7 7.5"` (drawing, in turn); `node tmp/fft12.mjs`; `node tmp/pop12.mjs 5 7 61`; `python3 tmp/br12.py strips/p12_below61.jpg 420 700`; `OLD=src node tmp/flick9.mjs above 7 7 40`; `S0=2300 node breath.mjs surface`.

# After round twelve: the look depends on where one looks
Unlabelled, breaths 93 and 94, before/now: above 4/6, side 5.5/6, close 6/6.5, but surface 6/5 and below 6.5/5: against the light the froth had lost its body and the domes had stripes. Froth passes light on mostly forwards. New `uLk` (1 when one looks up): haze .9 instead of .6, finest flecks in full, waves on the undersides 2.3 instead of 3.7. Again unlabelled, breaths 95 and 96: below 5/5.5, surface 5/5.5. So now ahead in all five views.
Left, worst first: flecks against the bright window should be dark beads, not white specks or rings; few, wide, tilted domes ahead of the cloud instead of many small level ones; cloud as an even cone, not lumpy with a ragged edge; froth from above lies flat like a torn net, no domed boil; big bubbles at the surface are drawn outlines, not glossy caps.
