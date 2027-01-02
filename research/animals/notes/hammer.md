# Scalloped and smooth hammerhead: new head, mouth, fins, skin (h1)

## State
Live: src/life/sharks.js (only this file; shark.js untouched). Lines 1-214 (great white) are byte for byte the old ones.
Old version: S/fauna/hammer/src0.js. Work copy: S/fauna/hammer/ (hammer.js = shape, hammer2.js = paint and the two kinds; build.sh joins them).
Pictures: S/fauna/hammer/h1.jpg (photo, before, now), h1_sea.jpg (3 m down, 390 px wide each).

## What is new
- FINS, hammer(o), hammerHull: the head is a thin wing. Rows of equal s have a straight front; K.B(s, z) bends them back to the outline
  (front = dents, sweep = bow). Height comes from the distance to the front and rear outline, so every edge is round; it runs into the body at s .080-.108.
- Scalloped: middle notch, two dents a side, nostril dent. Smooth: one plain bow, only the nostril dent, lobes bent back more.
- Eye on the end of the lobe, turned the way the lobe faces (before: a slab lying in a hole). Large black pupil, dark ring, thin pale lower rim.
- Nostril: dark slit in the dent and a groove along the rim. Mouth: flat arch with depth, pale lower lip, small teeth in the dark, corners down.
- Paint: soft border, dark back round the front rim, soft grey clouds below, rosy grey cheek (scalloped only, very faint on the smooth one),
  five pale gill flaps, breast fins white below with black (scalloped) or dusky (smooth) tips.
- Parts: 45 lower teeth, 47 upper teeth, 48 upper lip, 49 inside, 50 lower lip, 52 eyelids. SLATE_SKIN, the old TRUNK and K.warp are gone.

## Measured
| what | sheet scalloped | ours | sheet smooth | ours |
|---|---|---|---|---|
| width of the hammer W / L | .26-.31 | .270 | .25-.30 | .280 |
| middle notch / W | .015-.035 | .026 | none | none |
| mouth width / W | .17-.23 | .229 (upper end) | .20-.25 | .228 |
| mouth depth / W | .10 | .122 | .10 | .118 |
| eye across / W | .035 | .041 | .035 | .038 |
| lobe end, front corner / W | .18 | .14 | .19 | .16 |
| greatest height | .137 | .137 | .127 | .128 |
| dorsal height | .115-.15 | .126 | .11-.14 | .121 |
| dorsal front edge | 60-70 deg | 59 | 65-70 deg | 59 |
| tail lobe, straight length; raised | .28-.32; 15-30 deg | .308; 22 | .30-.34; 30 deg | .308; 22 |
Triangles fine / middle / far: scalloped 63,596 / 15,906 / 3,586; smooth 63,476 / 15,858 / 3,586. No NaN, no bad index.
Samplers 10 (vertex and fragment together). Bench: 280 marks, 21 red (before 22), no new red one; all red are "Jerk ..." and were red before.
Great white and blue shark: 6 views each, 3 runs old and new: same usual picture bit for bit. Both chance pictures of the blue shark
also came from the old file. For the great white the second one was seen only with the old file.
Bench, tools/life.html and index.html load with 0 errors.

## Still open, worst first
1. The skin is plain close up beside the photo: few folds, no wet shine, body rather evenly lit. It still looks modelled there, not photographed.
2. Under water the cheek behind the lobe keeps a bright pointed corner: there are no cast shadows, the shade is only painted.
3. Smooth: tail raised 22 instead of 30 degrees. Both: dorsal front edge a little flat, front corner of the lobe not far enough back.
4. The mouth stands open a finger's breadth and does not move (no K.jaw). Lower teeth a little too regular.
5. Thin white line at the front of the breast-fin root; breast fins pale from above under water; the nostril slit has a broken bright edge close up.
6. Dark flank dips rather steeply behind the gills. Smooth: no photo alive from below or ahead, so its mouth and underside are taken from the scalloped one.

## Traps
- The outline must not be changed in the rows (head) alone: front, sweep, eyeAt and nose belong together. eyeAt.c and .n are worked out, not typed in.
- Row s = 0 must have no thickness, or a gap opens along the rim. The mouth's two bags share the corner column; turn one and you see through.
- Head paint is worked out per point in HAMMER_SKIN, not baked; body paint is baked (HAMMER_PAINT), so noise there needs P.y too or stripes appear.
- Comments with // only in shader texts of several lines.
