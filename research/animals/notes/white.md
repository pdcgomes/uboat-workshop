# Great white: new body, head, mouth, teeth, skin (w1)

## State
Live: src/life/sharks.js and shark.js (only these two; geo.js, skin.js and all forbidden files untouched).
Old versions: S/fauna/white/base/. Work copy: S/fauna/white/tree/ (same as live). Bench loads with 0 errors,
`node tools/bench.mjs greatWhite`: 70 marks, 0 red. Blue shark and hammerheads load and look as before.
Triangles whole animal, fine / middle / far: 62,504 / 15,150 / 3,494 (before 57,764 / 14,014 / 3,386).
No new textures, no new files in the project.

## What is new
- sharks.js top: head constants E, SC (mouth corner), ST (jaw tip), SF (front of the upper lip), ZC, SLOT; curves sU, yLip, RIM, JB;
  LOWER (9 teeth a side, all different), UPPER (13 a side).
- WHITE: new head rows up to s .3 (cone snout, step to the chin), fins moved to the sheet (lines after the WHITE object).
- whiteHull(b, L, q): replaces b.skin for this kind (K.hull). Lips, slot with depth, jaw, roof, tongue floor, walls, teeth.
  Parts: 45 lower teeth (and second row), 46 skin of the lower jaw, 47 upper teeth, 48 upper gum, 49 inside of the mouth.
  Far level: slot closed by one dark sheet, no teeth.
- Jaw: attribute aJ (0 none, 0..1 lower jaw and throat, 2 upper jaw), uniform uJaw, WHITE_MOVE. The lower jaw turns about the
  corner by uJaw x .66 rad; the upper jaw comes down and forward so that the upper row shows.
  From outside: `shark.jaw = 0..1` (wish); shark.gape follows it damped (shark.js step). A small yawn every 10 to 40 s.
- WHITE_FORM / WHITE_PAINT / WHITE_SKIN / WHITE_HEAD: gills (5, unequal, bent), nostril with flap, sunk dark eye, corner fold,
  border after the sheet (clean over the mouth, lobes behind), grain at a third.
- The old white skin stays as SLATE_SKIN because the hammerheads build theirs from it.
- shark.js (general, small): K.hull, eye sink/bulge from the kind, attribute aJ, G.vary and G.move appended, uJaw, jaw/gape.

## Measured (S/fauna/white/table.md, 74 rows, 3 outside)
| what | sheet | ours |
|---|---|---|
| tail, upper lobe from the thinnest of the stalk | .27 | .243 |
| tail, lower lobe | .23 | .203 |
| eye from ahead, height / width | 1.5 | 2.3 (measured from 12 lengths away, photo is near) |
Everything else inside: head outline, step .405 E, eye .0687 / +.0012 / .0100, corner s .1247 and .475 E down,
mouth width from ahead .0911, lip from below, back fin .36 / .45 / .49 / .098, pelvic, anal, breast fin, border.
The tail cannot reach both lobes with the tip at s 1.0 unless it becomes .31 high (now .286); not done.

## Open, worst first (seen side by side, S/fauna/white/w1_head.jpg, w1_body.jpg)
1. Bite: upper teeth too small (height is bound to the slot so that they hide at rest), upper gum a flat pink band,
   gape not as round and wide as the photo. Needs teeth that lie deeper in the upper jaw.
2. Lower teeth at rest stand too clear and too regular, like a saw; in the photos they are half hidden and uneven; in the
   slightly open photos upper teeth also show, ours stay hidden until uJaw > .12.
3. Snout and head too slim seen three quarters from below; the photo head is heavier and blunter.
4. Skin under studio light still smooth and clean: no scars, no fine mottling; white chin without shadow marks.
5. Surface: the animal cruises at 1.7 m, so the picture from above the water shows no shark. No surface behaviour tested.
6. Tail lobes (table). 7. Throat makes a small step behind the corner at uJaw 1 seen from the side.
8. Mouth from ahead: the corners turn down less than in the photo.

## Tools (S/fauna/white/tool/)
- `ROOT=uboat node wb.cjs out/x_ shots.json` (NODE_PATH=/opt/node22/lib/node_modules; WH, KIND): bench pictures,
  straight body, shot = { n, t:[s,y,z], az (90 side, 0 ahead), el, d, fov, jaw, lod, mask:1, ids:1 }. About 10 s.
- `python3 measure.py out/m_ > table.md` after `wb.cjs out/m_ sm.json`. `geo.mjs`: triangles per part, NaN check.
- Main scene: S/fauna/judge/g74.cjs as in S/pic75.sh white75, results S/fauna/judge/g74/w1uw and w1sf.

## Traps
- The bench does not record uJaw in frames; wb.cjs sets it directly.
- ids pictures mix part numbers on edges; measure.py repairs that, do not read raw ids.
- Tail and all s are scaled by the kind so that the whole length is 1: stretching the tail along s changes nothing measured.
- Relief is switched off near the lips (LIPV) so that the lip edges stay closed; keep it when changing yLip.
- When the skeleton comes: the hull is still bound along s; the jaw needs only uJaw.

## Round 2: order of work (27 Dec, from the independent review S/fauna/judge2/white_review.md, where this shark is "P", and from the lead's own look)
Verdict: 0 of 8 parts pass; right: chin, U-shaped mouth, lower teeth in a dark slot, outline of the snout from the side, height of the border.
Corrections 1 to 8 of the review, in that order. Besides, from the lead: from straight ahead at the bench's button "Face" the mouth still SMILES (corners seem to rise, many upper teeth show): corners must drop into a fold, upper teeth hidden at rest; head too slim in three-quarter view; toneless vinyl skin: soft mottling, wear, a few thin scars, no painted white dashes.
Check with the same views as the reviewer (S/fauna/judge2/work/) and in the Face view at phone size.

## Round 2, done (27 Dec). In the project: src/life/sharks.js, src/life/shark.js. skin.js not touched.
Pictures: S/fauna/white/w2_head.jpg, w2_body.jpg (photo, before, now; cameras fitted to six photos, w2/match.json). Numbers: S/fauna/white/table.md.
| # | correction | state |
|---|---|---|
| 1 | quiet teeth, dark gum | done; at rest teeth 1.4 times the gum in studio light (sheet 1.5-2) |
| 2 | white band above the lip unbroken | done |
| 3 | corner forward, down into a fold | done; corner at s .122, lower than the sheet on purpose (.62 E, sheet .47): at .47-.56 it smiled in Face |
| 4 | breast fin root up, dot removed | done |
| 5 | second row on the gum | done |
| 6 | gills thin, bent, unequal, down to the fin | done; still short (.073 L, sheet .09-.10) |
| 7 | tail | partly: notch small, no ribbon, no blob, keel; faint oval where the body ends in the plate, tip blunt |
| 8 | head into trunk, nostrils | partly: dent gone, nostrils in, flap; crown at 1.66 E still too high from the side (.47 E, sheet .40), kept because the oblique photos show it full |
| + | patches, lobed border, islands, thin scars, wrinkles | done; scars faint |
| + | bite | partly: larger upper teeth, uneven gum, round gape; gum still an even pink |

How: E.face in shark.js turns the normals of the eye sideways (only a kind that has it). Under water the teeth and the inside of the
mouth get their normal tilted down while the jaw is shut (the light would otherwise fall through the lip).
Checked: 62,528 / 15,130 / 3,494 triangles, no NaN; bench and main scene (S/fauna/judge/g74/w2uw) without errors;
`node tools/bench.mjs greatWhite` 70 marks, 0 red, as before; blue shark and both hammerheads pixel for pixel as before (two views each).
Table: 10 of 74 outside (round 1: 3). Lips and corner (3), white seen lower on the flank at s .30-.34 because the grey runs down to the
fin as in the photos (2), crown at 1.66 E, slot .089 M (sheet .14), lip width at s .073, eye from ahead (12 lengths away), gills.
### Open, worst first
1. Head from ahead still smaller and rounder than the photo; crown over the eye less full in three quarters.
2. Mouth from ahead: slot low (.089 M), lower teeth thin, foot too narrow; corner notch slightly angular in the close view.
3. Bite: gum flat pink, front upper teeth stand ahead of the lip.
4. Tail: oval at the root, blunt tip. 5. Patches in the grey stronger from above than in the photo; white belly very clean, scars faint, black fin tip seen only at the trailing edge.
### Work copy: S/fauna/white/w2/
edits.py and skin_edits.py are applied by ed.py to src_live (the state before) and give tree/. `./all.sh` = build, check, pictures c1-c5.
tool/wb.cjs: now takes `roll`, and no longer shifts the picture for the button column (32 px): older pictures are shifted against new ones.

## Round 3 (27 Dec, corrections 1 to 14 of S/fauna/judge3/review.md section 3). Live in src/life/sharks.js and shark.js; nothing else touched.
Pictures: S/fauna/white/w3.jpg (rows as in the review; 7b, 7c = bite aimed higher, because the lifted head leaves the frame of row 7; last two rows = Face at 390 px).
| # | state | numbers / how |
|---|---|---|
| 1 teeth black | done | cause: under water the normals of teeth AND mouth were tilted down. Now only the inside (part 49); teeth get an even sideways normal. Sea light, teeth against gum: .11 before, 1.89 now (tips 2.9); plain light 2.2 |
| 2 notch | done | outline of the throat worked out in opt.mjs: slope from belly to chin -13 to -30 degrees, no hollow |
| 3 bite | done | head 34 deg (LIFT .60), lower jaw 64 deg (JAW 1.12), upper jaw .0055 forward, .0236 down in front |
| 4 mouth height | done | yLip front -.0318, corner -.0374 (review: -.035; held lower against a smile); body rows .024 to .068, JB, border over the mouth moved with it |
| 5 armpit | done | oval .021 x .010, border runs hidden along the fin root |
| 6 lip | partly | sea light, against the jaw beside it: edge of the lip .16 to .44, white above it .28 to .72 |
| 7 eye, nostril | partly | eye s .0725, nostril .044 (rest pose; the review measures about .006 less). Nostrils still too far apart |
| 8 blotches | done by the numbers in the paint (first factor .62 to .30, patches .42/.26 to .13/.09); contrast not measured again |
| 9 border on the cheek | done | raised .008 to .012 at s .14 to .19 |
| 10 corner | done | slot ends in a point, fold brown-grey |
| 11 teeth on the gum | done | foot of each tooth painted as gum to its own height; not modelled |
| 12 back fin | done | foot in the colour of the back, rear tip lies closer |
| 13 tail | partly | stain weaker, a faint wedge is left |
| 14 fin tips | done | WHITE_FIN bends by the real span |
### How the bite works
`gapeAt(p, k, g)` (WHITE_VARY) moves a rest point; k = attribute aJ: 0 head, 1 lower jaw, 2 upper jaw, 3 throat and neck (share from its place, s .122 to .25). Normals by differences of the same function; vR is set too, since the skin shader builds its normal from vR.
The head is bent in the shader about s .25 to .12, NOT in the skeleton: bones and outline points of the bench do not show it. Pivot, chin and throat hang on yLip(SC): after a change run opt.mjs again and copy its numbers.
shark.gape follows shark.jaw critically damped (w 34, no jump in speed): 95 % open in .15 s. Yawn .1 (3 cm), at most .0033 per frame. NOBODY in the app sets shark.jaw yet: only the yawn is ever seen there.
### Checked
62,704 / 15,174 / 3,494 triangles, no NaN; no new textures; greatWhite 70 marks, 0 red (also after the last change). Blue shark pixel for pixel as before; hammerheads differ in about ten pixels, one of them also differs that much from itself between two runs. blueShark cruise has 2 red marks, the same with the old files.
NOT checked: the main scene, only the bench. No outside review yet.
### Open, worst first
1. Gape less round than the photo, gum too smooth and pink; nape makes a hollow at full lift. 2. Head from ahead smaller and rounder than the photo. 3. Lip edge under water still dark. 4. Fringe of the border over the mouth softer than before; one grey island on the cheek at s .16 looks alone. 5. Tail wedge, blunt tip. 6. Far level: closed-mouth sheet a little light when it gapes.
### Tools: S/fauna/white/w3/
edits.py applied by ed.py to src0_*.js gives tree/ (= live); `./pair.sh jobs` before and now with a straight body (about 30 s); lum2.py brightness (after `./pair.sh m3`); `ROOT=uboat node shot.cjs N rows.json` and extra.json (reviewer's cameras, 2 to 4 min, run in the background), then `python3 sheet3.py ../w3.jpg [rows]`; opt.mjs throat; lipprof.mjs lip; gape.mjs opening over time.
Trap: wb.cjs shows an empty picture for close views of the tail (culled); use shot.cjs there.

## Round 4 (27 Dec): the mouth built anew. Live: src/life/sharks.js only (shark.js unchanged, skin.js not touched).
Pictures: S/fauna/white/w4.jpg (photo, before, now; last two rows three animals), w4_sea.jpg (3 m down; last row 390 px wide, 10 m away). Camera angles are near the photos, not fitted to them.
| # | asked | state |
|---|---|---|
| 1 | teeth | done: white to the gum, broad foot sunk in it, no two alike, some turned, one missing in each jaw, second rank behind |
| 2 | open mouth | done: upper gum bulges over each root, palate, floor and tongue go dark towards the throat, gape round; the upper jaw comes out and down as a whole |
| 3 | corner | done: step gone, folds run in softly, rose spot when open |
| 4 | from ahead | done: no cheek flap, one wide U; small pointed tongues of the border at the cheek remain |
| 5 | border over the mouth | done: large lobes; the edge is as sharp as the pixel allows |
| 6 | breast fin | free part 12.5 % longer seen from ahead, a little more with the sweep; black tip below |
| 7 | forehead | done: smears and rings gone, few scratches |
| 8 | far version | done: same mouth and teeth with fewer triangles, no red sheet |
| 9 | net of sunlight | present at 3 m on this animal, before and now |
### How
- Mouth = one closed bag per side in whiteHull, rows from lip to throat, columns by q (0 middle, 1 corner). Parts: 45 lower teeth, 46 skin of the lower jaw, 47 upper teeth, 48 upper gum, 49 roof, cheek and floor, 50 lower gum, 51 tongue. aB.z = depth, aB.w = q (part 46: q and distance below the edge).
- aT of these points: share of the lower jaw's turn, share of the upper lip's way, coming out of the lip, sinking (teeth: place across the crown). The floor and the tongue must use the same share (floorW), otherwise one cuts through the other.
- aJ: 0 still, 1 skin of the lower jaw, 3 throat, 4 + share = skin of the upper lip, 8 mouth, 9 teeth. All moved by `gapeAt`. JAW 1.30. Teeth tables UP, UPQ (upper) and LOWR.
- The inside has its own light: no sun on its normals, darkness by depth. The jaw below the lip lies in the shade of the snout (sun taken from its normal), running out along the throat behind the corner.
### Checked
Triangles 71,768 / 17,258 / 3,880 (before 62,704 / 15,174 / 3,494), no NaN, no new textures. Live files load without errors.
tools/bench.mjs greatWhite,blueShark,scallopedHammerhead: 210 marks, 14 red, line for line the same as before; none of the red ones on the great white.
Blue shark, scalloped and smooth hammerhead: pixel for pixel as before (two views each). The bench gives one of two pictures by chance even with the same files: repeat three times before believing a difference.
NOT checked: the main scene, a real phone, the switch between near and far while moving (only single pictures of each).
### Open, worst first
1. At rest the teeth stand out too white and too many; in the photos they are half hidden.
2. Tongue and floor smooth like plastic, too pale; the photo is dark red. No gill bars seen in the bite from below.
3. Bite from the side: the opening is still narrower than in the photo; hollow in the nape at full lift.
4. Dark smudge on the cheek above the corner. 5. Pale patch on the jaw under water. 6. Head from ahead rounder and smaller than the photo.
7. The three animals differ only in colour and scars. 8. Nobody in the app sets shark.jaw: only the yawn is ever seen there.
### Tools: S/fauna/white/w4/
mouth.js (the new block) and edits.py, applied by ed.py to src0/, give tree/ (= live); before/ = the state before. `PRE=n TREE=tree ./go.sh rows 4` pictures (20 s; env SEED, KIND, WH), `python3 sheet4.py` both sheets, geo.mjs NaN and indices, tg.mjs middle line of floor and tongue.
Afterwards (lead): teeth at rest darker and unequal, tongue and roof darker red. Smudge above the corner is shape (light), not paint; still open.
