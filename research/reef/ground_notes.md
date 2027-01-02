# Ground: notes for whoever goes on

Page: `ground.html`. Code: `src/seascape/`. Test: `node tools/seascape/groundtest.mjs [seeds]` (10 seeds, 80 to 220 s, three at a time).
Bake a place into one file: `node tools/seascape/groundbake.mjs patch_reef 1` (30 to 60 s). **Do this again after any change to the shapes**; the test compares the file with the code.
Stills: `tools/seascape/groundshot.mjs out.png "seed=2" "x,y,z,turn,tilt,distance"`. Page address: `?card=` `&seed=` `&white=1` `&lamp=1` `&level=` `&wire=1` `&fresh=1` (do not use the baked file).

## Files
| File | What | Drawing library? |
|---|---|---|
| `field.js` | shapes (blob, stone, slab, slot, rod), add or cut with a soft join, floor, loose pieces | no |
| `ground.js` | makers (heap, slots, gnaw, ledges, bores, stubs, lips, jam, strew, pile, drips, hang, edits), sand, paint | no |
| `bake.js` | blocks, three levels, openness, maps, measuring, which level is shown | no |
| `pack.js` | small files and back | no |
| `groundpattern.js` | nine seamless patterns | no |
| `groundbits.js` | the shapes of all loose pieces, their mix, and the same pieces seen from above as a pattern | no |
| `groundworker.js` | the above away from the picture | no |
| `groundskin.js`, `groundview.js`, `groundpage.js` | light, drawing, page | yes |
| `groundpieces.js` | loose pieces near the eye, drawn many times | yes |
| `cards/patch_reef.json`, `cards/roofed_room.json` | the two places | |
| `cards/patch_reef_1.bin`, `cards/roofed_room_1.bin` | seed 1 of each, baked, 0.90 and 0.41 MB | |

`mesh.js`: only the last part ("blocks of one large ground") is from here. The rest is the coral builder's, who changes it too.

## How it fits without gaps
Blocks are 8 m. All blocks put their points on one lattice (1/2048 m). A triangle belongs to the block its middle lies in. The line between two blocks is made simpler by a rule that sees only that line, so both sides get the same points. Thinning never touches it. So any level fits any other. All three levels share one set of points.

## Loose pieces
Pieces of 3 to 42 cm are not in the mesh. A block keeps six small numbers for each. Near the eye every stored piece brings some neighbours, set on the floor's own triangles. Shapes, in `groundbits.js`: stick, forked stick, plate, knob, worn stone, sand heap, drip, stump. On the reef the mix is 60 % branch pieces, 25 % lumps, 15 % plates (`litter.mix` on the card). Three levels each, one call per shape and level.

**Far rubble** is the pattern `bits`: the same pieces, drawn from above into a tile of 1.3 m with height, lean and a number per piece. In the shader the bed thins out by fewer whole pieces that lie deeper in the sand. No piece is ever half clear. At the rim the bed thins out into loose grit.

**Near pieces** have jagged ends, a spotted cover of turf and crust, and a violet-pink crust on some. The dark under a piece is about 1 cm wide whatever its size.

**Nothing hangs.** `crumbs()` in `bake.js` takes out every closed part under 2.7 m that touches nothing. If a part lies on a block's edge the block is worked out again with more room round it, so both neighbours decide alike. A loose piece is only kept if the drawn ground lies within 6 cm of its middle.

## Light
`shadow()` still makes the depth map that others read. `soften()` turns it into a soft map; the ground and the beams use that one. `net()`, `shade()` and `grain()` in `groundskin.js` are taken out by name by the reef page: each must work without other functions or new uniforms. The reef page also needs `view.bitM`. `seen()` too is taken by name. Its corals get the softer net of light through `net()`, so `skin.js` was not changed. The coral page keeps its own net.

## A dark line and weed round the foot of what grows here
In `groundview.js`: `view.feet(list, size = 48)`. `list` is a plain array or Float32Array, five numbers for each foot: **x, y, z** (middle of the foot where it meets the rock), **radius** in metres, **strength** 0 to 1. `null` takes all away. Call it once after the list of corals is there and again when it changes (2,000 feet: some milliseconds, no new call, no triangles). The ground's shader then draws a soft dark line, 2 to 5 cm wide, and a rim of weed 5 to 13 cm wide with an uneven edge; crust and dust give way there. Example:
`view.feet(list.flatMap(o => [o.x, o.y, o.z, o.footRadius, .9]))`
- The radius is that of the **foot**, not of the whole coral. Inside it all is dark, so a radius that is too large shows as a stain. A long foot: give it two or three circles.
- The four most needed feet of each square of 25 cm are kept. A radius over 8 m is cut to 8 m.
- `size`: width of the place in metres.
- In a shader that has the ground's `LIGHT` text, `foot(P, vec4(place, radius), strength, noise)` gives the same two numbers (dark, weed) for one foot, `feet(P, noise)` for all of the list. Things that lie on the rock (crusts) can use it too.

## Rock
**Colours.** Olive-brown turf lies over most tops. Dull pink crust sits on edges and shaded sides; its thin pale rim is only on part of the way round. Pale dust lies in hollows only. Black is kept for true holes. `coat()` in `groundskin.js` does all of it, for rock and for loose pieces. That the pink covers 20 to 25 % is an aim, not measured.

**Sides.** A pattern is laid on from the best of nine directions (three straight, six slanted). Near a change of direction the second best is mixed in, and the higher of the two wins. The direction follows the true face of the triangle from 3 m on, and only the smooth one nearer than .9 m: else the edges of triangles cut the holes in straight lines. A small steep step that is far off from the smooth direction keeps its own, or the pattern is pulled into bars there.

**Holes.** Nearer than about 2 m the holes come from a field in space, `pit3()` in `groundskin.js`; beyond 2.8 m from the pattern `rugged`; between the two they are mixed. The field knows no sides. With the pattern a hole was cut off, straight as a ruler, wherever the best side changed inside a triangle or at a crease: a dark triangle 15 cm long at seed 2 was such a hole. `node tools/seascape/groundcuts.mjs 5` counts these cuts: 261 before, 0 now, on 532 square metres of rock. It works the dark out again in plain sums, so change it together with `pit3()`. The new holes are small and fewer: 2.5 % of the rock in place of 5.7 %. Larger ones were tried and looked like stains. The shader walks along the line of sight in six steps, about 6 cm deep, and uses the depth only to make the hole dark. The dark fades where the face is seen at a slant.

**At arm's length** (nearer than 1.5 m, full from .6 m) a ninth pattern comes in: `knobs`, 42 cm across. Knobs of 5 to 15 mm and flakes of 1 to 3 cm are piled on each other; the gaps between them are the pits and slots. Its alpha says how deep a gap is, and only that makes it dark. (Slots drawn as strokes looked like slugs.) It takes the place of the threads of the turf pattern and of the crust pattern, so it costs no more. In the shader: `gK` how much of it is on, `gH` its height, `gPit` the gaps. It is weaker at a slant and where the sun only grazes the rock, or it turns into black and white dashes. The room does not use it.

**Crust close by**: its edge is bent by a noise of 1 to 3 cm and follows the knobs. The grain of the rock runs through it.

**Seen at a slant** (`gSl` in `groundskin.js`): relief, small spots and tones go flat there. Else they are pressed together and look like wood grain.

**Patches** of turf tone have three sizes: about 12, 5 and 1 cm. Crust has small pits and a fine grain near the eye.

**Lips and outlines.** `skin.lip` on the card = [height, width] in metres. It breaks the edge of a ledge in and out, only where there is open water .30 m below. It cost triangles, so the three levels in `bake.js` are a little looser. Flat faces stay pattern.

**Where rock meets sand.** `skin.bite` cuts an uneven band just over the floor (`gnawed()` in `field.js`). It spares slim necks (`floor.thick`), or their head would hang. `litter.skirt` puts more rubble along the foot, `litter.pocket` leaves patches of bare sand. The shader lets tongues of sand run up the rock. Sand under a lip is darkened like the rock beside it, but not in the room. Nearer than 6 m there is a thin dark line and coarse grit where the two meet.

**Words on the cards.** `own` on an edit: beds, knobs and bites do not cut into it. `join` on a stone: how far it melts into its neighbour; the blocks of a heap use 8 mm and stay separate.

**Net of light** on the sand is a third weaker than before.

## Marks, seeds 1 to 10
The four blocks round the largest mound of each seed.

| Mark | Wanted | Found |
|---|---|---|
| Middle level within 2.5 cm | 95 % | worst block 95.7 % |
| Open edges | none | none: five random mixes of levels per seed, and the whole place of seed 1 with its ring |
| Rugosity, 12 cm | 1.25 to 1.55 | 1.40 to 1.48, mean 1.44 |
| Block, packed | 150 kB | largest 122 kB |
| Triangles in view | 150,000 | most 109,195 from 200 places (seed 1) with 26,000 kept for pieces |
| Calls | 45 | 24 to 27 in the views looked at; not counted again over many views |
| Sand | 33 degrees | steepest 31.7 |
| Hanging parts and pieces | 0 | 0 and 0 on the baked reef (`loosetest.mjs`). Other seeds and the room were not counted again this round |
| Same card and seed | same bytes | yes |

- **Rugosity**: the ground is read from above every 12 cm. Real area of the squares over their flat area. Only squares with all four corners on rock, in windows round the large mounds. What lies under a ledge is not seen, so the true value is higher.
- The view budget is a choice of levels by distance, with nothing left out behind you. The button "Near" shows all blocks fine and may go over it.
- The far level is 13 to 15 cm off (95 %). It is meant for beyond 17 m.

## The settler's test on this ground
On the last bake no coral floats, sinks or stands on sand in 10 seeds, and the path keeps 39 to 52 cm of room. One mark was missed: the 100 x 100 m place took 1.3 to 1.9 s to settle instead of under a second, with other programs busy on the machine. `loosetest.mjs`: all marks met. `reeftest.mjs`: all marks met. Any change to the shapes can break this again: run all three after each bake. An early bake did: the band of bites cut through a thin neck and a post, and one head hung.

## The second place
A cave that was once dry: a room 20 m across and 8 m high with one opening. Level beds in the walls (`skin.beds`: depth, thickness), darker below each. The walls' beds are uneven and broken. Straight cones of mixed length hang in rows along cracks (`drips`) and are drawn as pieces. One is kept only if its whole root lies in rock. The big stone and its hanging partner were taken out. The rock is grey-tan, with no turf green in the shade. Angular roof blocks of .3 to 2 m under the opening (`pile`), silt on everything that looks up. The lit floor gives a little light back to the walls. All of it is a guess. Only seed 1 was looked at.

## Without WebAssembly
A simpler thinning takes over (`gatherList`). It was tried on an earlier state of the ground: no gaps, but the middle level missed its mark on one block. Not tried again since.

## Cost
Time for one picture in a software browser, 430 x 800, the state of two rounds ago and now in turn, middle of four turns: .35 m from the rock 606 and 600 ms, 1 m 525 and 508, at the foot 467 and 478, from 5 m 430 and 427. Single turns differ by more. The ninth pattern takes 5.6 MB more at 1024 points and about .8 s of work away from the picture at the start. **Never run on a phone.** The room was not timed.
Triangles of the baked reef, near, middle, far: 104,479, 57,585, 12,113 (last round 109,027, 56,521, 12,021). The room: 67,195, 31,797, 6,873.
What helped: one pattern size for both ways of a slanted point, the best side alone for loose pieces, no second noise for them, and no fine patterns beyond the distance where they show.

## Worst faults
1. Nearer than about .3 m the fine grain gets blurred. Edges seen at a flat slant still show some streaks.
2. From .3 m the outline of the rock is made of straight pieces, and turf has no height there.
3. Rubble from .5 m is smooth and has flat faces; the far pattern under it shows as soft lumps.
4. Holes are shallow, and seen at a slant they are hardly there.
5. At 14 m the rock is still nearly one green-blue; the turf now has a little more light and dark from 5 m on.
6. In the haze of the room the cones are faint; from the middle they are hard to find.
7. Close views were looked at for seeds 1, 2 and 3, in a few places each.
8. Deep painted holes of 3 to 15 cm with a lit lower lip were not added.
9. In narrow dark gaps, where the sun only grazes the rock, black and pale blotches can still show at .3 m (seen at seed 6).
10. The view at the foot is about 5 % dearer than two rounds ago (487 and 465 ms).

## Not known
Guesses: size and number of mounds, gaps, ledges and knobs; amount and mix of loose pieces; all colours; cover of crust and turf; swell; how worn the ripples are; all of the second place. They are marked on the cards.
