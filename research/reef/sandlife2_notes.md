# Sand life 2 and the foot of the rock (work_cq = work_dv + both)

## Foot of the rock
- Cause: the skin asked every triangle for its own flat lean (`cross(dPx,dPy)`) in two places: `floorW` (sand or rock) and `face()` (the side a pattern is laid on from). Triangles at the foot are up to 2.3 m long; at their shared edge the answer jumps. 381 edges over 22 cm (124 m) in the baked ground could switch sand to rock.
- Rule now: nothing is asked of a triangle. `rockfoot.js` tells every point once, at load, how much steep face it has round it (55 ms here): only wall = rock, wall and floor = border, floor = never leans. The skin blends from point to point, its noise makes the line. Only the picture's numbers change; the block's own (`b.s`) stay, so the layout of corals does too.
- Old rock (`cragskin.js`) reads the floor's height and kind under it from the map `silt.js` makes anyway, in the vertex shader; the same rule then lets sand lie up against it.
- Gauge: `node rf/serve.mjs <copy> <seed> 7701`, then post `rf/g2.js`. "chance" is what the same count gives three points beside the edge, where no edge is.
- Tried and dropped: sand higher up the wall (.4 a metre): white patches on steep rock.
- Guesses: how far sand climbs (.9 a metre on walls, 1.3 on old rock), the size of the tongues.

## Sand life (from work_cg)
- Light net: 28 waves all round, warp by sines; 30.1 to 22.1 ms a picture (`s2/nettime.mjs`). The corners came from a coarse picture read between points.
- Burrow roofs are real rubble pieces (`roofsOf` in signs.js; measures in `cards/signs.json`), gone by 2.2 m. Finer shrimp and casts only within .6 m.
- `NET` must keep `} vec4 w=`: plume.js cuts it there.

## Foot of the rock, second round (work_ef = work_dy + this)
- Old rock never told the floor that it stands there: `map()` in stand.js, which makes the contact shade, leaves it out. Now `heights()` in crag.js (in the worker) also gives how far each place is closed by old rock (`closed()`), with the floor's height; it goes into the two free layers of the picture `seen()` already reads. No new texture read. 6 cm a place, fades over 17 to 40 cm.
- Low over a pale floor old rock gets more light back from below (vertex shader, `vA.z`).
- User's second picture: brightened, the dark area with the straight side and the arc is no shadow. Bits of rubble end there against plain sand; both sides are equally dark. Two causes: the flat lean in `floorW` (gone since round one) and `loose`, which was told to floor points only and fell from .97 to 0 across one triangle 3 cm wide. rockfoot.js now lets it thin out over 22 cm.
- Crease: `step(side,.02)` on the dark foot of the rock (a hard switch at one height), and the pattern of the rock deciding on sand right at the border.
- Streaks: the lean bent up for the light was also used to lay on the pattern. `F0` takes the bend back.
- Points on a border between two blocks are now told the same in both.
- Guesses: strength (.85 on the shade, .42 to .82 on the colour) and width of the contact shade, 22 cm for rubble, 35 cm for the shade at a crease.
- Triangles: `node rf/tri5.mjs <copy>` says what a picture on the path is made of. The excess over the mark is the painter of the clownfish skin (heroskin.js): the whole fish, 226,816 triangles, for every strip it paints. Sand life adds none on the path.


## Round 3: no sand on steep faces, no pale scraps, no cut sheet
- `rockfoot.js rise()`: each ground point is told how far up a steep face (over 33 degrees) it stands, in metres; it goes to the picture in the spare fourth number of `aN` (5.5 mm a step) and on to the shader as `vUp`. `groundskin.js` takes sand away with it: grains at the foot for 2 to 12 cm (by the noise), nothing above. The rim of a ledge has the high number too, so it is bare as well.
  Tried and left: asking each triangle for its lean in the shader (sand on steep faces 0, but the jumps along edges doubled, 12.7 to 27 m), and a mix of both (14.8 m).
- Old rock (`cragskin.js`): `vUp` = height over the floor beside it, and only points that look up are told of sand. A weaker gate brought single pale triangles back.
- `nearlight.js askGround`: the turf asks the ground with points, so `vUp` is 0 there.
- `stand.js`, `seen`: the pale scraps were the floor itself, seen through gaps between old rocks: a film of silt and "sand in open pockets", though the gap is closed. Where the map says closed (over .7) and the point is the floor (within 5 cm), no pocket of sand, and pale turns to the dark red of the rock. The size of that darkening is a guess by eye.
- The sheet: out on level ground (`lev`) the line of sand and rock follows the height of the rock pattern already read (`hr`), nearly three times as strong as before: hollows full, tops bare. Near a crease the noise still decides, since the pattern breaks off there.
- Price: about 3 % less open sand near rock, most of it at the rims of ledges.
- Numbers (work_ek, then work_en; seeds 1/2/3): sand on faces over 33 degrees 1.91/1.82/2.27 to 0.55/0.48/0.63 m2 in 62 views; jumps over 8 along edges 12.72/14.19/14.71 to 12.53/13.04/13.88 m; time -0.4 %.

## Rock outlines (third way; won the unlabelled comparison, pictures pairs66; the judged state is kept in rf/baked_pairs66)
What was wrong: the ground's rock is a thinned net (16 mm), with triangles of 10 to 50 cm that meet at 30 to 58 degrees. From some metres off the long edges and flat faces look cut; from 30 cm every boulder is a polygon. The small pieces of old rock on it are not the cause; they stay as they are.
First way (all rock worn live) and second way (all rock worn in the bake, kept in rf/baked_round2) lost against today's rock from 1 to 5 m: loaf shapes, corals buried. Third way, in rf/baked:
- faults.js finds straight sharp edges, flat faces with a hard border, ruler undersides and saw teeth on today's level 0. Edges from 35 cm and faces from 32 cm are worn (about 27 % of the lit rock moves at all, 22 % by more than 5 mm). Smaller limits would cover three quarters of the rock.
- wornbake.js starts from the file as it is. Level 0 keeps its points and triangles outside the worn places; level 1 and 2 keep their points there. Faces in the dark (openness under 60) are thinned more, which pays for the worn places.
- A new finest level (within 1.1 m, squares of 2 m) is round between today's points: corners are taken off by up to 10 mm (18 in worn places), and unworn rock keeps the lean it has today, for its light, knobs of 5 to 10 cm are added. Points shared with level 0 are not moved. Worn rock takes its lean from the new faces.
- carry.js: what stands on the rock goes with it; it turns only where the face really changed.
- mends.js (bake only, after the wearing): `shapes` takes the rock back to what it was at the places in SPOTS (a nose, a tooth and two others); `splinters` parts long triangles of level 0, 1 and mid that lie more than 3.5 cm off the finest surface and puts the new corner on it. `loose` takes away lumps whose thin neck was lost in the thinning (two, both in the dark; rf/loose.mjs, rf/tears.mjs look for lumps and open edges on every level). No point is added, all other points and triangles keep their numbers. `LOWER` in carry.js sinks single pieces of old rock.
- Turf: counted per square metre of rock that faces up it is as thick as before (43,400 against 43,700). Counts taken from pictures too early showed less: it grows in over many frames.
Tools: rf/fmap.mjs (fault map), rf/clay.mjs + rf/cl2.mjs (clay pictures without a browser, ground triangles, share of straight outline), rf/trial.mjs, rf/bake.sh, rf/fresh.sh, rf/all3.sh (pictures), rf/spl2.mjs (splinters, true distance), rf/mend.mjs (mends on a finished file), rf/m16.sh + rf/diff16.py (the 16 views by numbers), rf/turfcount.mjs, rf/ray (bed test of the rays on this rock).
Bake: python3 rf/baked/apply.py <copy>, then node <copy>/tools/seascape/groundbake.mjs patch_reef 1 wear (about a minute). It needs cards/patch_reef_1_whole.bin, the file as baked before; that one is not shipped.
Beware: a clay picture from inside the rock looks real, because back faces are left out. rf/below.mjs looks for places that are not inside.
- Near rock and what is met: touch.js takes the finest list (`near`) as the shape of level 0, because groundnear.js draws it up to 1.1 m. Before, eye, animals and rays were held off level 0, up to 2.4 cm (99 in 100) behind what was drawn. truth.js now measures to the meshes of groundnear.js; before that it did not see near rock at all, so earlier empty clip lists say nothing about it. The broken-finer pieces (chips) are not in touch.js. After a change of the rock: raybeds.mjs again.
- livingtest: the eye of "shy" is led by hand, not by the diver, and goes as near as 3 mm to rock, on the old rock as well. Crabs and shrimps now count only where the eye is 7 cm or more from solid things. Feet are compared only between two frames in a row (seen: a shrimp's feet 7.3 and 12.5 mm apart with 125 frames between, out of reach meanwhile, counted as a slip).

## Depth copies, holes, haze in hollows (groundnear.js, dens.js, groundskin.js, turf.js)
- groundnear.js: the copy that only fills the depth holds all squares, nearest first, and the chips have one too; without it what lies behind was worked out as well (22 to 50 ms in the software drawer).
- dens.js, for the bake only, last step of `groundbake.mjs ... wear`: the table `worn.dens` in cards/patch_reef.json says for each hole its way, half sizes, seed, and `face: 1` where the face under the door is to get a ledge. Each door: three to five broken faces with worn corners, a brow, a worn sill, short cracks. The skin is opened in near, zero, mid and level 1 and sewn to one common ring; level 2 stays closed.
- carry.js: what stood in a hole or its door is left out (denWays), in the list before the wearing as well, so that numbers stay paired.
- Openness 0 in the ground file means: deep in such a hole. The shader then lets no light from outside in (gDen).
- Haze: the last half metre of water before a point in a hollow lies in the shade itself and throws no blue (D1 in seen()). gFog is the haze of the last seen(): who darkens its result must leave that out, as turf.js does now; before, threads in the shade were black pepper.
- Guesses: half a metre of shaded water, .45 m more in the holes.

## Dens and who finds them (1 January, afternoon)
- The morays' search asks `world.gap`, the picture of the water round the worn rock (`fineBox` in `fishroom.js`, steps of 10 cm). It had three faults that only showed once there were dens behind thin walls: lumps without an underside counted as solid up to 24 cm behind them; beside sharp corners the nearest face told the wrong side; far from every face the unworn rock decided. Mended for worn rock only (argument `worn`, given in `fishrock.js`); what is chosen by the unworn rock stays as it was.
- `worn.dens` in `patch_reef.json` can also say: `fill` (a crack beside a door that the search would take for the door), `ease` (a small place whose skin goes back along its own lean, or forward with metres below nought), `clear` (room that standers keep round the first nine points of the way).
- A natural hole at -2.30,4.28,-12.35 was narrowed: an animal found room in it but was squeezed in its bend and jerked.
- Order after every new bake: `raybeds.mjs 1`, `morayhomes.mjs 1`, `morayhomestest.mjs`, `raybedstest.mjs`.

Shapes that come and go near the eye (groundnear.js, groundview.js): each body must be drawn by its own `fade` (onBeforeRender is a plain function with `this`; the near bodies borrow it from their block, and with a closure they all took the block's fade, so old and new were both drawn whole for .45 s). While a shape changes its depth copy is drawn too, with the same grains as the skin; the grains are 2 by 2 pixels because pixels are worked out in fours. Text in groundskin.js that others look for: `void main(){ if(uFade<1.)`.
What a place costs: `rf/den/partcost.mjs` (parts and cuts of the ground skin in one page at rest), `rf/den/arrive.mjs` (frame by frame after an arrival), `rf/den/nearcost.mjs` (with and without the finest shapes), `rf/den/pair7.mjs` (two copies side by side). Results change by 5 to 10 in 100 with the load of the machine.
The anemones stand on other rock since the rock is worn: run tools/seascape/groundsof.mjs, then shuttest, whenever patch_reef_1.bin changes.
