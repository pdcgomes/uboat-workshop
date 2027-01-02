# Whale and dolphin models: hand-over (S = the working folder, project uboat)

## How a species gets its own body and skin (pattern: src/life/pilot.js; second example src/life/dolphin.js)
1. One file per species exporting an object with: body rows, dorsal, pec, eye, flukes, build(q), material(shared, life), dress(S).
   Wire it in src/life/cetacean.js at the line `KIND.humpback = HUMPBACK; KIND.pilotWhale = PILOT; ...`. Movement values stay in the KIND entry.
2. Shape: `BODY` rows [s, top, bottom, half width, roundness up, roundness down, widest at] -> `new Loft(BODY)`; `b.skin(LOFT, rings, around)`.
   Fins that stand on the body: `b.graft(LOFT, le, te, { thick, R, blend, part })` (rounded foot, thickness). Flukes: `b.fin(..., { both: true })`. Eye: `b.eye`.
   Parts: 0 body, 1 and 2 flippers, 20 dorsal fin, 22 flukes, 40 eye. Three detail levels q = 0, 1, 2.
3. Skin is baked once into two pictures by `bake()` (src/life/shark.js): FORM gives `relief(c, p, cut)` (heights in body lengths, about .001),
   PAINT sets `al` (colour, stored as square root in 8 bit) and `sheen` (alpha, free use). In the shader: uSkA = colour + alpha, uSkB = normal xy, height, shelter.
   Very dark hides: store brighter and divide in SKIN (pilot: `al*=12.` and `/14.`), or the 256 levels show as steps.
4. SKIN (shader text) sets alb, rough, thin, occ, N; per animal `uVar` (four random numbers) and `uWho` (set in dress() from length and seed).
5. Shared kit in src/life/skin.js (note at its top): lifeNoise, lifeTilt, lifeSheet (the sheet just out of the water), lifeFilm (water film in air), lifeRakes (tooth rakes), lifeLight (all light).
   `uFresh` (set in cetacean.js view() if the material has it): 1 just after the back came out, fading in about 1.2 s: goes into lifeSheet().
   `uFlow`: speed and heading for the lap at the waterline. `uNet`: strength of the light net (life.js near()/step(), seascene.js draws it).

## State per species
- Pilot whale (pilot.js): gate 1 passed in air and under water. Gate 2: shape yes, under water yes, air yes from 6 m; within 3 m asked for wet sheet after
  emerging (done with uFresh, see GATE2b.jpg, not yet judged), thin mouth line, eye and blowhole findable (done, not judged). Open: blowhole does not open in the
  blow and cannot sit left of centre (the baked picture is mirrored); saddle and eye streak hardly readable under water; flank at 2 m a rather even satin.
- Common dolphin (dolphin.js): THIRD STATE, not yet judged. Sheet: S/fauna/hand/dolphin2.jpg (app); second state: dolphin.jpg, dolphin_sea.jpg. Compared with ref/dolph_c1, dol_noaa, dol_calf, ref2/dol_sagres.
  Pattern: two clean border lines (`arch` = upper edge of the front patch, `rear` = upper edge of the grey rear flank, both `smooth()`: cubic, no kinks; glslCurve has a
  flat step at every point and drew the teeth). They cross at s .485, height .35 = point of the V (photos .22 to .35, table said .45). Arch highest .60 at s .30, down to just above the eye.
  Albedo: cape .050, patch .36 .264 .128, rear .135 (x1.1 low to x.58 high), belly .42, tail root and fins .05. In the photos rear : patch is .62 (c1), .69 (calf), .70 (sagres); asked .5 to .6.
  Head: line from the eye down to the crease (`ly`), above it grey forehead .077 (1.5 x the cape), coming in over .085 L, below it a pale band that runs out; lower jaw grey, lips dark, tip pale to s .018; eye a slit in a pointed drop.
  Flukes: one blade tip to tip, `saddle()` lets the stock run on into it, covers the stock from s .94; notch at .977, span .235. Flipper .16 long. Fin .10 as accepted.
  Old males (uWho.y > .75 and uWho.z > .5): keel under the stock. Calf (pod.js makes one of 1.3 m; dress() gives uWho.y = -1): cream patch, grey cape, short beak, round head.
  Eye s .135, mouth corner .127, blowhole .156 are right in the model; a picture from 1.3 L away shows them about .012 smaller (the flank is nearer the lens than the beak).
  Open: through-the-surface look and leap not looked at; no nicks in the fin.
  Patch at the surface: by reckoning the olive comes mostly from the light (in the shade only blue sky and green sea light: R/G .97, B/G .64), the mirror of the sea adds a little; the water tint reaches 12 cm above the sea. Not taken apart in a picture. SKIN now warms the patch in air (less in the sun) and lowers `gSea` by .13 m for skin that is out.
  Belly border: streaks along the body, 5 to 8 cm. Rear flank band .21 to .23 in the studio (was .33).
  Flukes under water: darker, and their normal is turned towards the viewer, so that the net of light leaves them.
  Net of light on the back at 3 m: OPEN, still loose curls. It is in skin.js lifeLight: the finer layer `fi=smoothstep(.018,.007,gw)` only comes in within about 1.5 m; letting it start farther out should give the 2 to 3 cm lines (not tried).
- FOUND: `b.fin(..., { both: true })` builds flukes INSIDE OUT (faces wound the wrong way: one sees the far sheet from within, lit from the wrong side, and the stock stands out as a cone).
  Checked by numbers (S/gm2.mjs): wrong in pilotWhale, humpback, porpoise, spermWhale, finWhale; right in the dolphin through `flip: true`. The others need the same `flip: true` in their b.fin call
  (cetacean.js line 70, pilot.js, humpback.js). If it is repaired in geo.js instead, take `flip` out of dolphin.js.
- White patches on a dolphin beside the moving boat (repair.jpg, at the jaw; also seen on the cape) are NOT its skin: they are the lap foam at the end of lifeLight in skin.js
  (`c=mix(c, ...*.8+uSunCol..., f*face*.6*smoothstep(.50,.66,...))`). Shown by the same instant twice, with uLap as it is and with uLap 0: the patches are gone (pilot/pic/dq_ab/0_0, 0_1).
  On a flat, just wetted back the band of 2 x uLap in height becomes hand-wide on the skin. Repair there: narrower and broken into drops where N.y is large, or weaker for small animals.
- Under water the yellow of the patch fades with depth (SKIN, seaAt - vW.y); flukes and flippers get less light from above (`k` in SKIN), else they shine like paper.
- Studio trap: the first animal stands under the viewer's small hull and is often in its shadow (dark, blue). Show count 3 and picture index 1.
- Humpback (humpback.js): NEW BODY PARTS AND SKIN, not yet judged. Sheets: hand/humpback.jpg (studio), humpback_sea.jpg (app). Scripts: judge/hb/stu.sh TAG "views" (30 s), judge/hb/sea.sh u|b|f TAG (under water 4 min, breath 8 min, flukes 9 min). Photos: ref/humpback_00..10, judge/hb/com_0.jpg (under water).
  Measured, back : white of the flukes .15 in the photos, .135 in the model at albedo .037 to .068 (now .032 to .072, same middle). Picture stores colour x2 (SKIN takes *.5).
  Flukes: `flukes()` outline, `saddle()` runs the keels of the stock on to the notch (as dolphin.js); scallops, rim, tip and white pattern are cut and drawn in SKIN (uVar.w = how dark). MOVE takes out the twist that uTip.z of skin.js puts on narrow tips (it counts by share of chord: the same fault may stand in the other whales).
  White under water: `dim` .48. Photo: flipper 1.9 x the back, tip 2.4; model 2.6 to 3.1 on the sunlit edge (3.1 to 3.6 at dim .60). In humpback_sea.jpg the breath and fluke pictures were taken before the last small changes (knobs, scratches, tips).
  Skin in air, second round (live in humpback.js; sheet hand/hump3_skin.jpg; tools fauna/hump3/: sk.py writes w/src/life/humpback.js from before/, stu.sh TAG "views" "js" stills in 40 s, ct.py contrast, leap.sh and br.sh app pictures):
  - Knobs: radius x .68, height x .8, paint near the skin tone. Flipper: wide soft border with grey clouds, white mottled, x .80 in air with greyer edge and tip.
  - Fine contrast by ct.py (std of log light, sigma 4 px): .106 before, .153 now, photos .30 and .37 by the same script (glitter and picture noise count in them). Brightest tenth : middle 2.87 before, 2.13 now, aim 1.6 NOT reached. The older figures .057 / .094 come from another measure: do not mix them.
  - Drying: `fr` = pow(uFresh,.4), in air only, so about 3 s instead of 1.2 s; darkening, gloss and running water hang on it.
  - Still open: the flank is a little like fine leather close by; pale dashes in the throat grooves are regular from below when wet; the flipper's lee side is blue-green in the leap. The last wet values were seen in the studio and in a breath, not again in a leap.
  - Cost, software renderer, whale filling the picture: dry no difference; just out of the water about 5 to 15 ms on 240 (runs scatter by as much).
  - Traps: white threads from noise stretched down the flank draw upright bars, worst in a breath; keep them faint (.15) and broken. Relief above .0004 looks like wood grain. A glint paint darker than white skin draws dark lines there: use max(alb, ...).
  - skin.js lifeSheet: leaves early where N.y < .05; its result was already 0 there, so no whale looks different.
  Knobs: `tubs()`/`knob()`; warp them only by broad noise, fine noise frays them. Guard and blowholes: relief(), s .176 to .205.
  Open: scratches faint beyond 5 m; no groove or lip shading of its own under water; no white on the fin's edge; wet sheet of the first second not caught in a picture.
- Blue shark: pectorals stay light leaves seen from the bridge: their own paint is pale on both faces (SURVEY.md section 2).
- Sperm whale, porpoise and the rest in cetacean.js: old generic build (`b.body`, `b.fin`), no rounded fin feet; they need their own file as above.

## Light under water (skin.js lifeLight, sea branch), values agreed with the biologist
Back full, flank half, underside a seventh (top 5 m) to a twentieth (below 15 m); pale skin compressed (`aw`); red lost in the first metres.
Net of light: fine layer only (`caustic(g, 1., lod)`, coordinates times 4), at most about 1.6 times the skin, only where N.y > about .5, gone by 15 m,
seen through the surface only a faint blur. The wide layer of caustic() made hand-wide patches on shark backs: do not pass a depth above 1.

## Scripts (S/pilot/, need `export NODE_PATH=$(npm root -g)`; one browser, each run 2 to 4 min)
- pv.cjs OUT "s=KIND&light=day&sea=calm&q=high&studio" "js" "name:s,az,el,dist,fov[,roll,up,index];...": studio stills, 20 s. ROOT= other build.
- lifepic.cjs OUT "pre js" "condition" "right,up,dist,lookY[,ahead]|..." N WxH: in the running app, follows an animal. Env DETAIL, STEPS, LEAD, TMO, ROOT.
- sheet.py DIR names cols: contact sheet. meas.sh TAG ROOT: back against belly under water in the studio.
- Checks: `node tools/test.mjs` (27 ok); `ROOT=uboat node S/tour2_slow.cjs viic` (0 errors).
- Before states: S/prev71 (what the user has; no studio viewer), S/pilot/before (frozen before this work, has the viewer).

## Traps
- The studio (tools/life.html?studio) has no light net and the sea far below: judge under-water light only in the app.
- render.js AO pass: positions must be taken at pixel centres (fixed); regular dark bands on any surface seen at a flat angle mean this is broken again.
- Noise texture alpha = streaks along its v axis: used as roughness across the body it gives rings; tiled noise for flecks gives a grid (use hashed cells).
- lifepic picks the animal by the condition; with other counts or builds the instants differ. In prev71 the animals surface at slightly other moments.
- `pgrep -f` in a wait loop matches its own command line: wait on a done-file instead.
- In long one-line code only /* */ comments; no names of people or tools in project files; never touch git.
- The water (water.js, wet.js, stir.js, lap and blow in pod.js) belongs to the water agent; faults listed in S/fauna/WATER.md.

## Repair round
- skin.js `lifeSheet()`: water running down and back at 46 deg, whole sheet first, then torn tongues, gone in 1 to 2 s. Used in pilot.js. Also used in dolphin.js.
- The grooves came from noise stretched along the body. Bend tongues only by a shift that is broad against its size: a shift with fine detail, or an angle that varies with place, folds them into rings like map lines. Try patterns first in fauna/repair/film.py (noise texture rebuilt in numpy, seconds, no browser).
- lifeFilm: the second lookup is broad windows now, no lines.
- lifeLight: a finer net within about 1.5 m of the camera, net factor held to .85..1.42. Seen on the pilot whale at 2.2 m: lines about 3 cm. Hammerhead not looked at.
- cetacean.js `K.row`: slow uneven corrections of a few degrees added in the glide. By numbers the span in a glide is about as before (10 deg); not seen in a picture.

26 Dec 18:23 UTC: flukes of all whales now have `flip: true` (they were inside out, so lit from the wrong side); proven by the signed volume, S/vol.mjs.

## The tail root (after judge 7)
Cause of the seam, the same in all four: the body ended as its own closed tube and the flukes were a separate blade pushed through it. Two surfaces, two sets of normals, two charts; no blur could hide that. Now `Build.tail()` in `geo.js` goes on from the last ring of the body as ONE skin: `Build.skin(…, to)` or the species' own hull stops at JOIN and hands over the point numbers of its last ring (`b.ends`), the rings of the tail start straight across the stock, their outer end runs down its side, through a hollow curve (`web`) on to the front edge and to the tip, their inner end down the keel to the notch; the last ring is the rear edge. Across a ring the stock's section turns into a blade with the keel standing on it above and below. The rows of BODY must therefore go on to the notch. Measured at the joint: normals of body and tail differ by at most 1.2 degrees (humpback 2.2). `aT.w` is the share of body skin and fades over `skin`; in SKIN `tl` is 1 on the tail, `sk` the body's share, so relief, noise and wet sheet cross the joint without a step. LOD 2 closes both shells inside (`seal`), which the water patch needs. Triangles +6 to +10 %, dolphin and sharks unchanged (same positions, bit for bit, for the dolphin).
`Build.foot(g, L, parts)`: next to the body a grafted fin takes the body's normals and turns to its own over the rounding. It removes the outline round flipper roots where the body leans away from the fin's span. Used by fin and sperm whale.
