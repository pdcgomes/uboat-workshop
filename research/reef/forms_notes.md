# Six more kinds of life: notes

For whoever goes on. Plain sums run in node and in a worker; only `formskin.js`, `formbench.js` and `stand.js` need three.js.

## Files
| File | What it does |
|---|---|
| `sheet.js` | thin closed skins: plates in whorls and tiers, a folded cap on a stalk, a ribbed vessel |
| `tuft.js` | bushes of many short branches; a limp tree with round bunches |
| `fan.js` | a net that grows in one plane; its sheet, its thick branches, its picture |
| `crust.js` | thin sheets that creep over the drawn rock, all in one mesh |
| `forms.js` | card in, four levels and measured numbers out (`growForm`, `formNumbers`) |
| `formskin.js` | the skins of all of them, and the picture that holds the coarse shapes (`shapeStack`, `PULL`) |
| `formbench.js`, `forms.html` | one form at a time: `forms.html?form=seafan&seed=4&age=20&white=1`; `kind=tiers&plates=6` for plates |
| `cards/{plates,bushy,barrel,seafan,softtree,leather,crust}.json` | numbers, sources, guesses, marks |
| `tools/seascape/formstest.mjs [form or all] [colour]` | marks over 20 seeds and three ages; "colour" also measures mean colour by distance |
| `tools/seascape/formshot.mjs` | stills of the bench. Crusts are not on the bench: they take their shape from the rock, so look at them in `reef.html` |
| `tools/seascape/loosetest.mjs` | does everything touch the ground? Counts parts of the ground, small pieces, standers and crusts with no ground within 5 cm |

## Growth rules in one line each
- **Plates**: a rim moves outwards; it grows more edge than a flat plate can hold, so it folds. Whorl: plates stand round a middle. `lobed()` makes the mesh: four times as many columns at the rim as in the middle, so the rim is round and the middle cheap. The rim's normals look outwards; without that the thin edge shows as a dashed line. Tiers: plates one over the other down a slope, their backs in the rock.
- **Cap**: the same surplus of edge, thick and round, on a stalk; it lies in fat lobes with narrow creases.
- **Vessel**: volume grows with the cube of age (17.4 cm3 per year cubed, read off a curve). A new rib is squeezed in when the wall between two gets too wide. Ribs wander, differ in width and part in two in places (`two` in `sheet.js`). The foot is wide and smooth. Pits are drawn in the shader.
- **Bush**: tips move out, push each other away and fork when there is room. It is grown up to five times with a little more or less room, until the tips stand as far apart as `growth.aim` says. The coarse levels of a bush lose tips, and their normals agree with no face, so they came out up to 1.46 times darker. Now their normals lean outwards, and light and pale tips are set to what is seen of the finest level (`seen()` in `tuft.js`).
- **Net**: knots are set at the rim, shortest way from the foot first; neighbours join when no third knot is nearer to both; a strand gets thicker the more knots it feeds.
- **Soft tree**: stem, branches, twigs, and a round bunch at the end of each twig. Shape is a guess.
- **Crust**: rays creep from one point along the skin. They stop at a sharp edge, at sand, at the foot of something, at another crust. The lobes are in the mesh, no single ray may stand out as a point, and the sheet thins out to nothing at the rim. The fine broken edge, the pale growing rim, the darker middle and the weed that eats in are drawn in the shader. The outermost ring dips into the rock, so the pale rim must start well inside (`e` from .54). Kinds and colours come in patches, and whole stretches stay bare (`bare` in the card).

## Things worth knowing
- **Coarse shapes in one call.** Levels 2 and 3 of all shapes of one card are one draw call. Their points lie in a picture and the shader fetches them. The whole part of `iD.w` says which shape, the rest shifts the pattern. A shape added to a card that is already there costs two calls at most, near by.
- **Never write strength into the page.** With `alphaToCoverage` the far fans let the web page shine through as white patches. The blend mode now keeps the picture solid.
- **Own shade.** A coarse shape lies inside the fine one that throws the shadow, so it was shaded by itself and went dark far off. The point that asks for shade is now moved towards the sun (`eased` in `formskin.js`). What is still lost is made up by `colour.far` in the card, two numbers for the two coarsest levels, measured by `formstest all colour`.
- **Budget.** `stand.js` gives the corals what the ground and the crusts leave of 452,000 triangles, never more than 300,000. Crusts have 60,000 at most.
- **Sway, later.** Byte w of the paint is a mask: 0 at the foot, 1 at the end that moves most. Set for plates, cap, soft tree and net; 0 for bush and vessel. In the crusts the same byte says how far out a point lies. Pivot: the foot, `iA.xyz`; axis: up turned by `iB`.
- **New words in the mix**: `per100` (number on 100 m2 instead of a cover), `measure: "high"` (sized by height), `face` ("across" the current or down the "slope"), `built` (may grow into the rock behind it), `foot` (radius of the foot), `tier` (stands at another height next to one of its own), `like.flow`, `like.low`, `crust` (name of the crust card).
- `settle.js` picks from about 60,000 points at most on a very large place.
- **Nothing hangs.** `survey.js` puts no points on loose parts of the ground, so nothing is set down there. `settle.js` refuses a spot for a small foot (under 10 cm) when the ground below is too broken to rest on.
- **Colour strains.** Things of one kind near each other mostly share a tint (`tintSize` in `settle.js`); about one in seven is a stranger.
- After any change to a growth card or growth code: `node tools/seascape/kindbake.mjs patch_reef_mix`. The page says so in the numbers panel when the shapes are old.

## Mend round
- **Crusts have three skins**, by the byte for variation: ridges 4 mm apart (under .20), cups (.20 to .72), fine pores (over .72). No light and dark clouds. The pale growing edge is up to 6 mm wide. Its distance to the edge comes from how fast the byte "how far out" changes, so it stays even round the lobes. Ridges and edge fade before they are finer than a picture point.
- **Kinds of crust**: `bright` is new (violet, yellow, orange sponge, at most 13 cm, mostly in shade). `skirt` is the thin foot of a small dome (paint y = 255: ragged, no pale edge). `recruit` is a young one or a small patch of 1 to 5 cm, about 4 on a square metre, in clumps, more near edges and under rims.
- **Shade on crusts**: a sheet lies flat on the rock. Asked at its own height, the shadow map gives it the shade of the rock. So the point is moved 2 cm and more towards the sun (`vO`).
- **Bush**: warts of 2 to 4 mm (pattern `fingers`), blunt pale tips, dark inside. Far off the pattern goes over into its mean; without that the bush was 1.49 times darker far off (now 1.14; the mark is 1.25).
- **Leather**: dots only on top, set unevenly. The folds are deep at the rim and gone at half the width.
- **Whorls**: more corners at far levels (10 and 7), the pale rim fades with distance.

## Weak spots
0. Tiers and soft trees are out of the mix for now. Their cards, code and bench stay; to bring one back, add its entry to the mix.
1. Soft trees: no picture to go by. The bunches are smooth balls with a dotted skin, not spiky tufts.
2. Crusts: level changes are sudden, close to. They throw no shadow. In deep shade under tables they are darker than the rock round them.
3. Leather corals: the dots fade out from about 2 m on. The stalk of young ones is thick.
4. Whorls: the ends of the inner plates look like blades when seen edge on.
5. Fans: meshes are more even than in nature, strands thicker than the one Melithaea with a number (1.3 mm; ours 3 to 4 mm).
6. Red is gone at 8 m, so fans and soft trees look grey, brown or blue. That is right for this water; the lamp shows their colour.
7. Barrels take 0.3 % of the rock, not the 0.8 % written as `cover`: the number per 100 m2 leads.
8. **A mark was changed**: branch distance over branch thickness of the bush was 3 to 4, now 1.8 to 4. The source is one dense kind; the lower end is by eye (a gap no wider than a branch). The measure of branch thickness also looks a little further round a tip (0.82 of the width, was 0.75), because a dense bush has fewer points on each tip.
9. Settling 100 x 100 m takes 0.8 to 1.3 s, depending on what else the machine does. The mark is one second for the middle of five runs. The reef of the page (48 x 48 m) takes 0.6 to 1 s.

## For the ground, not cured here
- 21 parts of the ground's own mesh (seed 1) hang in the water. The one in the ledge picture is at x 10.4, y 2.0, z 9.6 and is 30 x 33 x 49 cm. The largest is at -12.0, 4.8, -13.3 (35 x 55 x 35 cm). `loosetest.mjs` lists all of them.
- 311 of the 17,285 small pieces kept with the blocks have no drawn ground within 5 cm.
- In the four-metre picture the front slab ends in a thin straight edge over a dark gap. That is ground too.
