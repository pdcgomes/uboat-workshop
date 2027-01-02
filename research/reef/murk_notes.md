# Uneven water, step 2 of "Water you can feel" (work_cn, from work_cl = m47)
- `murk.js`: `MURK_GLSL` takes the place of the U-boat's `WATER_GLSL` in skin.js, groundskin.js, plume.js. `waterFog()` keeps its name and question; new: `gThin`, what the milky water lets through (every place that dims a colour by exp(-uExt*D) multiplies by it).
  - layer over the sand: thins to a third in .55 m, thickness from the water's speed at the floor (`milk`), floor = bent sheet fitted to 441 points (`sheet`, rocks left out step by step)
  - banks in open water: `murkBank`, carried by swell and current, thickness .20 of the loss per metre
  - sand clouds far off: `puffAt` at 4.2, 7, 11.5 m, only when the water moves sand (`puffs`), off on Low
  - light of stirred sand `uMurkL`; the haze never gets red (first version turned violet over shaded rock)
- `uMurk` now also in skin.js and formskin.js: fine drawing taken coarser with distance (`gSoft`, `D*=1+uMurk*D`)
- silt.js `under1()`: the cloud's own way-through picture shades the floor and blurs the light net under it; needs the string `uniform highp sampler2D uRay, uLean;` and `sh=lit(P+G*.05,G,0.);`
- sunnet.js from work_cg: 28 waves from all sides, lean read from one small picture, net bent by round sines and not by its own coarse copy (that made the corners and diamonds)
- Cost on the software renderer 390x600: layer ~0-6 %, banks ~1 %, far clouds ~2-3 %; together about 4 %. Phone not measured.
- Test: `tools/seascape/murktest.mjs`
Open: nothing for thermoclines (only where cold water comes in); far clouds have no grains; plants' own skins ask light() too, but have no fine drawing to soften.

## After judge53 (3 to 3)
New won far reef, far sand, light net; lost all three views with dark rock close by: the layer lay over near shade like a sheet of fog (no depth in it, one tone). Changed:
- layer and banks do not count in the first metres (`smoothstep(1,9)` and `(.5,6)`)
- `uMurkE`: towards 1.2 times the visibility everything runs into the open water behind it (plain fog of endless distance), so the sand has no edge at the horizon
- the light of the cloud's shadow picture must be in `view.U` too: materials that copy the ground's light later were not drawn at all (GL 'two textures of different types'; found with glfind.mjs)
## judge53b (old 3 points, new 2) and judge53c (new 5 views, 2 equal, old 0) -> live as m48
After 53b: less haze near (layer from 2.5 m, banks from 2 m), thinner layer (.006 + .065), earlier run into open water (.2-.92 of 1.2 x visibility), shafts weighted towards shorter waves (`shaftShares`): the new waves had made them blotches.
sandfar's "horizon" is a crest 10 m off, not far sand.
Left by the judge: near sand beige-pink as if in air, mid rock keeps pink and beige: red should go within 3-5 m; overhang way36 slightly violet; crest still sharp.
Tests on the final copy: reeftest, murktest, phone page. silt, sandcloud, clarity, seabed on work_cn before the last haze numbers; divetell, crag, sway, plants, pace, sandlife, living on work_cm (haze and light only changed since).
