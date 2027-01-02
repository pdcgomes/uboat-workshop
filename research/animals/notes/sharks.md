# Great white and hammerheads: state on 27 Dec, 09:30 UTC (tree sharks5/n: src/life/sharks.js and geo.js, NOT live)

## Still wrong, worst first
1. White under water: border of the belly 3.8 x the water (asked 3), keel 1.5; the bright net on the flank reaches 4 x and is still a little mint.
2. White, gum very close: the lower edge is slightly stepped (grain of the noise); it is paler and torn, but the mounds under the teeth are painted more than built. Teeth of the outer rank have a straight foot.
3. White from ahead: the gape is still wide and level.
4. Scalloped exactly from the side: the dents overlap as contours at the end of the hammer.
5. Smooth: no living photograph from ahead or close to the fin foot; foot and gills follow the scalloped one.
6. Bellies seen from straight below in open water are darker than the bright water behind them. Not touched.
Not looked at: movement, the bite in motion, a real phone, the main scene. Eye ring and neck folds (LOW) left alone.

## Before -> now
- Breast fin foot, all three: ledge, white seam and square step gone; grey above, white below, dark armpit.
- Hammer gills: relief .00075 -> .00036, unequal in height, slant and distance, no pale stripes, last one over the fin root.
- White: second, outer rank of 5 lower teeth a side; gum paler and torn.
- Sea, x water, border -> keel: white 2.95 -> 1.39 before, 3.8 -> 1.5 now (behind the breast fin). Flank -> keel: scalloped 1.35 -> 1.37 before, 1.95 -> 1.22 now; smooth 1.25 -> 1.20 before, 1.95 -> .68 now (pf.py; third value of seaSkin).
- Hammer mouth at rest: a thin pink line instead of an open slot.
- Front edge scalloped: unequal dents, end lobe on its own; smooth: nostril dent; back fin foot x .83, anal fin x .76 with .70 height.
- Triangles: white 71336 / 17103 / 3868 (+.1 %), others as before. No new textures or samplers. Bench 280 marks, 22 red, same lines as before.
- Blue shark, dolphin: picture difference 0; meshes of all other animals the same (oth.mjs). Detail levels: at most .03 % of pixels differ clearly.

## How it works (new)
- geo.js `graft`: `swell` (thicker at the foot, .5 = as ever), `round(v, side)` (reach of the fillet along the chord), `lean` (from this share of body skin on, normals become the body's). Without them nothing changes.
- The fin outline must START ON THE SKIN (pf.mjs prints the place). It used to start inside the body and the fillet was swallowed.
- `footShade(K)`: shade and armpit by place alone, shared by body and foot. Shade on the body only = a ledge.
- `rootV(K)`: line of the root in the chart; on the foot grey above it, white below (`c.y -= .16`, at the rear end decided by the normal, only there).
- WHITE_BORDER must not dip below the end of the root (y -.0772 at s .334), or a grey fleck shows from below.
- Lower teeth: LOWER on the rim, OUTQ outside in the gaps.

## Traps
- Names starting with gl_ are reserved. Only /* */ in one-line shader strings.
- Lines thinner than a paint texel break up: draw them live, with px. Noise in the bump of the gum turns to hair: keep it out of the edge.
- Under water the foot counts as upper side (`vy`, thresholds shifted by w), else a pale line on its crest.
- Picture comparison of two trees: give "best": "flat", else the pose differs. In sea light two runs of the same tree differ a little.

## Tools (S/sharks5)
shot.cjs <tree> <jobs>, shotl.cjs + lod.json (fixed detail level), go.sh, fin.sh (all jobs), f.json and u.json (fin feet), g.json (mouth), s2.py (s2.jpg), sheet.py, tri.mjs, oth.mjs (meshes of all animals), pf.mjs, pf.py, fr.mjs. b/ = live file before, n/ = new.

# Round 6, 27 Dec: joined and trimmed (tree sharks6/n, only src/life/sharks.js, NOT live; b = live copy)
Still wrong, worst first
1. Smooth, sea: over the breast fin the patch is only a little lighter (4.7 -> 5.6, water 6); it is the shade of the fin foot plus the grey running into the root.
2. Hammers, fin root from behind: the notch is much smaller, but a shallow groove between body and fin remains.
3. White: the border meets the keel at s .76, from there to the tail it is one straight line; the last lobes show only before that.
4. White, tail root: one dark fleck of about .006 L is left in the white at s .84.
5. Gums: at the front a slight smear of the lumps where the skin is stretched; mounds still painted.
Not in the order, seen: second back fin and anal fin of the hammers are dark cut-outs under water (parts 23, 24 get no gPlate); on the white the last two gills are cuts of one width; a band across the highlight along the hammers' back.
What was done
- White gum: edge = base + a lump under each OUTQ tooth (shifted .022 towards the corner, where the leaning tooth stands), sharp to .0005, hardly any noise. Teeth, root, net untouched.
- Tail root, all three: the last rows of the body open into both lobes with an exponent below 1 (hollow wedge), so the surface runs into the blade at a flat angle; occ, rough, thin go over to the values of the blade, on the hammers the normal turns to the side earlier (an exponent below 1 makes a keel in the middle, which only the white may show).
- White stalk: stalkWhite has six fixed unequal lobes (LOBE) s .70-.79, islands only behind .812; the change to the tail's paint is spread over .745-.812, else a step in the white under water.
- Hammers: mouth open .0046 / .0026, teeth .0026, pink band and lipB gone. Gills: relief x 1.35 / 1.15, paler flap edge unequal (.17-.30, smooth x .75), first line longer. The rear end of the fin root sits .015 further back (te).
- Scalloped dents in the model .037 / .032 W; a picture shows about .7 of it (.025 / .012). dent.mjs prints them.
- Smooth: border .395, follows the root only to gill + .24, dark of the back .405, seaSkin -.26. Sea, x water, flank -> keel: 1.75 -> .69 before, 2.1 -> 1.6 now.
- Triangles the same, no new textures or samplers, bench 280 marks, 22 red, same lines. Near against far: same share of changed pixels as live.
Tools (S/sharks6): w_g, w_c, w_m.json (close views of tail root, fin root, gills, mouth, front edge), sheet.py (j.jpg), sh.py, dent.mjs, lod.json.
Trap: in a #define the argument may not be called x (p.x is replaced too).

# Round 7, 27 Dec: last named faults (tree sharks7/n, only src/life/sharks.js, NOT live; b = live copy)
Still wrong, worst first
1. White, white band over the lip as a share of the mouth: camera level .22 -> .34 (photo about .28: a little too much), slightly above (gb1) .12 -> .21, el 8 from far (g_ahead) .10 -> .16; one number cannot fit all three. The gape itself is still wide and level.
2. White: the stripes in the shine (back of the stalk, gt3) have the same cause as on the hammers and are still there; not in the order.
3. Scalloped: the same dark wedge between third gill and fin as the smooth one had (cg1); only the smooth one was ordered.
4. Farthest version of the scalloped hammer: the small dents are lost, the edge is a few straight pieces (as before; seen only from far).
5. White: dark fleck at the root of the lower tail lobe (s .84) still there; hammers: a pale line on the crest of the second back fin's foot.
What was done
- Scalloped edge (bow.py on cz, straight from below, share of the width, mean of both sides): .30 W .042 -> .069, .40 W .085 -> .120, middle dent .028 -> .016 behind the lobes beside it. front and sweep both moved, so the lobe keeps its depth; eye and nostril follow by themselves. Dents as in sharks6/b, nostril dent untouched.
- Breast fin of both hammers: te starts at -.064 and swings out to -.0846, a rounded corner with a short inner edge.
- Pit before the tail: notch flatter and wider, and there rough .80, less light, under water darker skin.
- Hatching had two causes: (a) plain noise in the relief is straight between its points, its slope jumps: now soft() (broad cells, smooth steps); (b) noise laid on in the plane y + .8 z runs along the shoulder and is drawn into stripes: gloss, clouds and lifeFine on the body now use s and chart height c.y. The hammer itself keeps the old plane (blend over wing).
- Smooth: grey comes down to the fin root later (gill + .026 to .056), and a pale even field over the gills.
- White: border between the nostrils higher (edge s 0-.03), unchanged from the nostril on; lowProf straight, .45 of the height wide half way up, a little more scatter; stalk behind s .755 with two grey lobes and one white, noise only downwards (upwards it left white crumbs above the keel).
- Triangles the same, no new textures or samplers, bench 280 marks, 22 red, same lines; near against far changes the same share of pixels as before (lodcmp.py).
Tools (S/sharks7): all.json (86 views), bow.json, x.json (new close views), lod2.json, bow.py, lodcmp.py, sheet.py (j.jpg). t/ is a trial tree, not for use.

# Round 8, 27 Dec: face of the white from ahead, gills (tree sharks8/n, only src/life/sharks.js, NOT live; b = live copy)
Still wrong, worst first
1. White, camera level or below: the gape ends in a small dark square at the corners (the upper lip arches up and drops within the last tenth); the gape itself is still wider and more open than on head_front_1, where gum and teeth nearly fill it. The outer lower teeth still stand with their feet before the gum, only their points reach the dark.
2. White, gum in front: faint upright streaks beside the middle; the lumps are painted, not built.
3. Scalloped: the dent at the nostril is still about 1.9 % of the width (the others 1.0 to 1.3); the photographs show it as the deepest too.
4. Hammers, trunk from below: small grey flecks on the belly, not touched (the order named the wings).
5. Smooth in sea light: the lines of the gills are thin, the folds carry them.
6. Hammer from below: one wing is an even soft grey, the other nearly clear (broad noise, differs by animal). White, bite: the lower gum edge at the chin is a little frayed.
Not looked at: movement, the bite in motion, a real phone.
What was done
- Teeth: LOWER 0 and 1 are .0088 / .0086 high, little scatter (.16), lean .46 instead of .98, slimmer (.40), bend .20; their foot sits deeper and further in, else its rim shows as a dark dash. Outer rank 0 and 1: lean .44, root .0033 instead of .0050 below the rim, a little further out.
- Nose: the first rows of the body follow a round (half width about the root of the way back from the tip) with a new row at s .0008; before it was a cone, that was the crease and the bright point. `knob`: matt and porous over the first .04; the pores now run over the tip. Border on the tip: edge at s 0 .0011 lower, or the white stands up in a lump there.
- Mouth: slot with power 8 instead of 5 (rim of the jaw as a U), arch of the upper lip lower by .0006 to .0009, gum higher at the sides.
- Gum: in front the place along the jaw is now counted across (zq, from P.z), further back by q as before. q belongs to a row of the mesh, and the rows run over the chin: lumps laid out by q are drawn into hooks there.
- Tail root: top and back of stalkWhite meet in a wide bend (j), finer noise halved, islands nearly gone.
- Hammer gills: every plate swells to a crest .0022 before its edge and rolls over it, a soft shade .004 behind, line thinner and broken, more curve, unequal lengths; the ends fade over half the length (a short fade left square pillows with dark blobs in sea light). Smooth x .62 and .0045 higher: about 31 % of the depth.
- Under the wings, eye patch, black of the breast fin: soft() instead of plain noise. Under the wings 158 against 155 before (middle 170).
- Dents: .0057 / .0040 / .0015 / .0038.
- Triangles the same, no new textures or samplers, bench 280 marks, 22 red, same lines.
Tools (S/sharks8): all.json (93 views; new ga0, ga20, ga40, ga20s, gu0, gq0, g_bite0), sheet8.py (j.jpg), pair.py (trees side by side), meas.py (dents in the picture, brightness under the wings).

# Round 9, 27 Dec: the bite of the white, edge and eye of the hammers (tree sharks9/n, only src/life/sharks.js, NOT live; b = live copy)
Still wrong, worst first
1. White, farthest version: at the corner of the mouth the skin crumples in the full bite (as before; seen only from far).
2. White, bite straight from below: the throat is still a smooth round pouch, one or two lines only; folds show from the side and aslant.
3. White, bite: the lumps of the lower gum are quieter but still painted; a small step where lip and gum meet in the front outline.
4. Scalloped, farthest version: only the notch at the nostril is left, the other dents are lost (as before).
5. Eye rim of the hammers: a rather even ring; on head_side_1 it is broader behind.
What was done
- Roll: lipAt() in the shader gives for every point of the skin its way to the edge of the upper lip (x) and the nearest place on it. From that alone gapeAt() makes both the way the lip goes along and the roll (height .0076, crest .010 from the edge, gone at .043 in front and .025 at the side). Skin of the head has aJ = 4; the old share per point (4 + lu) is gone: the light did not see it, that was the flat wall. At jaw 0 the shape is exactly as before. In the picture the roll is about .29 of the mouth's length high.
- The eye goes as a whole with the skin (WHITE_MOVE, EYE_Z). Creases, throat folds, rose at the corner: painted by `op`, nothing at rest.
- Resting gum: only lumps and gaps made unequal (h1, h2).
- Scalloped dents: middle .0078, half way .0074, nostril .0118 (.041 of the width, before .016 by the same rule), the fourth one out; dentIn .036 (how far back a dent reaches: must stay above twice its depth, or the skin folds). Slit .0040 half long, starts in the notch.
- Lobe of both hammers: the rows ran together roughly at the end of the front edge: that was the fleck between eye and nostril. Height there is now even (vq, ha), and the middle line falls softly to the rim. The eye sits in the middle of the lobe for it.
- Smooth, breast fin: drop .68, 8 % longer beyond the foot, foot unmoved: .036 -> .052 of the length below the belly; from above as wide as before.
- Triangles the same, no new textures or samplers, bench 220 marks, 9 red (same lines), tests all ok, near/middle/far looked at. Not looked at: the bite in motion as film, a phone.
Tools (S/sharks9): all9.json (108 views, bs12..bs100 = bite from the side), lod9.json + shotl.cjs, sheet9.py (j.jpg), meas9.mjs (notch, fin), pole.mjs, ed1-3.py (every change as a replacement on b). Trap: `vary` stands in both shaders, `head` only in the fragment one.
