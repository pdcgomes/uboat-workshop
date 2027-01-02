# Birds: hand-over (fulmar, great shearwater, storm petrel)
B = fauna/birds

## State of the project files
- src/life/birds.js, src/life/bird_geo.js = round 2 (B/birds_r2.js, B/bird_geo_r2.js). Seen in the app, test.mjs ok (27), viic tour 0 errors.
- Round 3 is NOT in the project: B/birds_r3_untested.js (bird_geo unchanged). It compiles and draws on the studio page
  (B/m_n.jpg: below, side, above, ahead) but was never seen close up or in the app. To carry on: copy it over
  src/life/birds.js, look, then fix. Original before all rounds: B/old/birds.js.

## Done (round 1 and 2)
- New rig: bones uJ[8] (arm, forearm, hand per side, two legs), head quaternion uHead kept level, tail fan uX, tip flex uFlex, legs uLeg.
- Bank now into the turn (old code banked outward). Fulmar/shearwater: long low legs, one wheel up into the wind per swing.
  fly.mjs wind 9: fulmar banked >35 deg 25 %, shearwater 31 %; no wing point under 0.05 m in the app's sea (calm, storm; fulmar).
- Petrel: flutter, pattering on the water with feet down and a ring per footfall (wet.foam). Gate 1: shape yes, plumage yes.
- After gate 1, not judged: shearwater beat stiffer, petrel drops removed, feet lower, rump not under the belly, tip clearance for petrel.

## Open, with targets
1. Fulmar outline (gate 1: shape NO). Photograph numbers against ours (round 2 -> round 3 file):
   chord / body length at 35, 50, 75, 85, 93 % of the half span: photo .30 .28 .26 .22 .15; r2 .30 .28 .22 .16 .10; r3 .31 .30 .26 .22 .145
   edge slopes over the outer half: photo 1 and -7..-10 deg; r2 4 and -18; r3 8 and -8. Tip blunt and round.
   side view (ref/fulmar_c2.jpg, by eye): head depth .17 of length (r2 .137, r3 .16), neck .19 with no step, breast depth .27,
   bill .095 long = 47 % of head, bill depth .05, tail about a quarter of the length (r3: body ends .805, tail .725 to 1.0).
2. Shearwater outline (shape NO): front edge wrist to tip swept 10-15 deg (r2 about 31, r3 17.5 by the numbers), pointed tip,
   tail and undertail a fifth of body plus tail (r3: body ends .85, tail .765 to 1.0). No measurable planform photograph found:
   ref/shear_c2.jpg is the best, by eye.
3. Underwings: fulmar white coverts, dusky flight feathers, dark outer third and rear edge (ref/fulmar_c3.jpg); shearwater outer
   third blackish, rear band a fifth of the chord, thin dark front line, bars in the armpit. r3 has a per-species `margin` string.
4. Fulmar paint: cool grey not brown, pale primary bases a wash about 1.3 times the wing beside it (r2: two lamps), paler covert edges.
   Shearwater: darker grey-brown above, blackish primaries, scale edges readable at 2 m, collar soft with only its edges broken.
5. Undersides against the sky: light through the secondaries, shadow of the body on the far wing (r3: block with `bs` in FRAG).
6. Shader cost: camera 2.5 m from one of three fulmars, 12 frames, software renderer: prev71 18.8-19.9 s, r2 22.9-24.3 s
   (+20 %). Target under 8 %. Nothing done yet. Ideas: one lifeNoise look-up instead of two (n1, n2), `scales()` returns early when
   px is large, wingShade only where the normal faces the sun, skip feather lines when pf > 1.
7. Gliding wishes: bank peaks 60-75 deg for under 1 s, over 45 for at most 2 s; fulmar under 6 m, shearwater under 9 m at wind 9.
8. Settling on the water, riding waves, running take-off: not started. Plan: modes land / sit / run in Bird.step, a folded-wing
   pose through wingBones (fold near 1), uTip.w = 1 so the body rides the drawn water. Biologist puts sitting before take-off.
9. Then gate 1 again from the biologist for all three, pattering included. It wants: below, above, abeam with wings level,
   the shearwater's beat, twelve pattering frames with the whole bird in the picture.

## Where things sit (birds.js)
- BIRD.<name>: flight numbers (v, turn, hz, beat, lag, fold, glide [arm up, hand, fold at rest, tip bow], arc [pulse from, to, turn rad],
  round = seconds per swing, high = metres), shape (body rows [s, top, bottom, half width, mid], bill, wing le/te/thick, tail, leg), paint strings.
- FRAG(K): part 0 body (C.body), 1/2 wings (feather field f, e, id; cut = covert border; C.wingTop, C.wingUnder), 20 tail, 30 legs, 40 eye, 50 bill.
- Bird.step: course and pulse (crs, pulse, lim), height (lift, yT), tip clearance (b3 loop), beats, patter block at the end. Bird.pose: bones.
- bird_geo.js: loft, prof (wing section), wing, tail, leg, birdGeometry(S, q) with three densities.

## Scripts (all in B; NODE_PATH=/opt/node22/lib/node_modules)
- studio.html + st.cjs: one bird alone under the scene's light, about 2 s a run. go2.sh <name> (six close views), go4.sh <name>
  (beat and swing strips), s6.cjs (pattering), s7.cjs (three levels of detail), meas.sh <tag> (outline views + outline.py numbers).
- outline.py <image> sky|flat: chord along the span and edge slopes of a bird against a plain ground.
- fly.mjs <name> <secs> <wind>: heights, bank, beats, tips without a browser; ts.mjs: time series.
- bp.cjs <jobs.cjs>: pictures in the app (j8.cjs = full set, j11.cjs = short); tp.cjs + j9.cjs = frame cost (ROOT=S/prev71 for the
  old tree), j10.cjs = wing tips against the app's sea. grid.py makes sheets.
- Photographs (look only, never into the project): S/fauna/ref/fulmar_c0..c6.jpg, shear_c0..c3.jpg, B/ref_pet.jpg. Boards: B/BOARD2_*.jpg.

## Traps
- An app run costs 3 to 13 minutes; __run in j10 is slow (800 steps = 4.5 min). Use the studio first.
- Studio: uLevel is -100 and the sea plane a prop; undersides come out darker than in the app; the app's from-above view is over-exposed.
- A camera nearer than 9 m ahead of a bird makes it turn away: bp.cjs parks the camera between exposures.
- j9.cjs: the two runs without birds fail (cond needs a visit); fix before measuring the birds' own share.
- Paint thresholds use body stations s: when body rows or tail move, move collar, band, mantle and eye numbers too.
- Euler order YZX: x > 0 lowers the right wing, yaw > 0 turns left. Material is FrontSide; tail and webs are double sheets.
- At most 16 samplers; only /* */ comments in the long lines; touch only birds.js and bird_geo.js.
