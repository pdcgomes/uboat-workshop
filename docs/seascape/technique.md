# How to make and draw a seabed: methods for the seascape workshop

First place: a tropical reef. Later, with the same parts: cenotes and wide caves, a wreck covered in growth, kelp, polar ice from below, the deep sea. Target: three.js 0.180, WebGL2, plain modules without a build step, also on a phone. Rule: fake what we can, simulate what we must. The numbers about reefs themselves are in `science.md` and `forms.json`.

**How far to trust this.** Each source and number carries a mark.
- **[F]** read in full. **[P]** read in part; the text says which part where it matters.
- **[X]** only an abstract or a search extract. Check it before it becomes a test.
- **[M]** measured by us in plain JavaScript on one 2.3 GHz server core. **No phone was measured in this round.**
- **[E]** our own estimate or judgement.

## 1. Ground with overhangs
### What is known
- **Height maps** are cheap and well proven. [Frostbite](https://advances.realtimerendering.com/s2007/) used a quad tree with grids of 33 × 33 points and nine index lists to close the seams [F]. [Rapids in Uncharted 4](https://advances.realtimerendering.com/s2016/Rendering%20rapids%20in%20Uncharted%204.pptx) and [Crest](https://advances.realtimerendering.com/s2017/Ocean_SIGGRAPH17_Final.pptx) slide points between two levels, so nothing jumps [F]. But a height map has one height per place. "Overhangs, cavities, and porous structures" do not fit in it ([Hartley, thesis on reef islands](https://marchartley.github.io/files/Thesis/Thesis-final.pdf), chapters 3 to 5 [P, most of the method and result sections]).
- **Distance fields** say how far the nearest surface is. Adding, cutting and soft joining are one line each. [Dreams](https://advances.realtimerendering.com/s2015/AlexEvans_SIGGRAPH-2015-sml.pdf) built whole worlds from lists of such edits [F]. Marching cubes: works, but dense, soft at edges, thin slivers. Dual contouring: hard to tune, can cut through itself. Dreams ended with points instead of triangles.
- **Surface nets** put one point in each cell and smooth it. The points are shared and the mesh is even ([Schroeder and others 2024](https://arxiv.org/abs/2401.14906) [P]).
- **Transvoxel** closes the seam between a fine and a coarse block with special cells; neighbours may differ by one level only ([site](https://transvoxel.org/) [X]).
- **Tiny clusters** as in [Nanite](https://advances.realtimerendering.com/s2021/Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf) [P] keep the error under one pixel. On phones [NanoMesh](https://advances.realtimerendering.com/s2024/content/Cao-NanoMesh/AdavanceRealtimeRendering_NanoMesh0810.pdf) needs about 3 ms on a strong phone and 20 ms on a weak five-year-old one [F]. Both need compute shaders. WebGL2 has none. The web versions we found run on WebGPU only.
### Our own test [M]
One block of 16 × 8 × 16 m, very rugged: 744 m² of surface over 256 m² of plan, about a quarter facing down. Field, surface nets, normals, and openness from 24 rays per point.

| Cell | Time | Triangles |
|---|---|---|
| 25 cm | 0.5 s | 32,000 |
| 12.5 cm | 1.2 s | 138,000 |
| 6 cm | 5.8 s | 578,000 |

The finest mesh was then thinned out with [meshoptimizer](https://github.com/zeux/meshoptimizer), stored with 12 bytes per point, and packed:

| Triangles | Download | Distance to the true surface, middle / 95 % |
|---|---|---|
| 144,000 | 510 kB | 0.3 / 0.9 cm |
| 35,000 | 142 kB | 0.6 / 2.1 cm |
| 8,700 | 43 kB | 1.5 / 6 cm |

Below about 3,000 triangles the block falls apart [M]. A place of 100 × 100 m has 39 such blocks. That is 226 s of work, and 5.5 MB at the middle level.
### What suits us
- **The recipe is a distance field. The result is a prepared mesh.** The field is a short list of edits: boulders, domes, layers, cuts, noise. A ceiling is then no special case.
- Building takes minutes, so do it beforehand. Ship three levels per block. Lock the block borders while thinning, add short skirts, and fade between levels.
- From far to near: sea floor beyond the place = coarse height map (hundreds of metres); blocks (metres to about 5 cm); relief below 10 cm = normal and height textures; grain = texture and sparkle.
- The surface nets run in the browser too. That is for the workshop bench and for small later changes, not for the dive.
- **Simulate:** nothing at run time. **Fake:** everything under about 5 cm.

## 2. Landscapes by rules
### What is known
- **Reef islands.** Hartley draws an outline and a depth profile, bends the shape along wind strokes, lets the island sink and the reef keep up. Heights in the example: crest −2 m, lagoon −20 m, foot −100 m [P]. The two heights meet through a soft maximum.
- **Things that change their surroundings.** The same thesis places objects one after another. Each has a score for its place: depth, current, sand, neighbours. Each then changes the fields around it: it sheds sand, slows water, gives shade. A canyon brings an arch, the arch brings rocks, the rocks bring sand. The cost grows with the number of objects, not with its square [P]. Its author says the picture still lacks fine detail without a second step.
- **Flow without solving for water.** The thesis bends a plain current with the slope of the ground at two scales, and adds a few simple push and swirl shapes per rock. Compared by eye with a real flow calculation, side eddies match roughly [P].
- **Wearing down.** Particles that take up and drop material work on height maps, voxels and distance fields alike. A coast took 0.5 s, underwater currents 4 s, karst 20 s, on a processor [P]. On distance fields each hit adds one more shape, so it gets slow.
- **Caves.** Paths of least resistance through layered rock, then a field built round them ([Paris and others 2021](https://hal.archives-ouvertes.fr/hal-03331697) [X]). The [published code](https://github.com/aparis69/Karst-Synthesis) gives only the paths. [Infinigen](https://arxiv.org/abs/2306.09310) grows tunnels with a small grammar and cuts them out of the field [P: terrain, boulders and corals in full].
- **Boulders.** Infinigen: hull of about 32 random points, two rounds of pushing faces out, bevel, noise [P]. Piles of thousands of touching rocks without physics exist as a tiling ([Peytavie and others 2009](https://hal.archives-ouvertes.fr/hal-00463273) [X]).
- **Placing plants.** [Deussen and others 1998](https://graphics.stanford.edu/papers/ecosys/): big plants shade small ones out, and copies are reused [X]. [Makowski and others 2019](https://research.google/pubs/synthetic-silviculture-multi-scale-modeling-of-plant-ecosystems/): shared branch pieces that compete for light [X]. Lane and Prusinkiewicz 2002, Gain and others 2017, Kapp and others 2020: measured or grown patterns turned into brushes; we saw only second-hand notes. Frostbite placed undergrowth by rule in 16 m cells around the viewer, with the seed taken from the cell, so it is the same each time [F].
- **Even but random points.** [Bridson 2007](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf) makes them in linear time [X]. [Recursive Wang tiles](https://graphics.uni-konstanz.de/publikationen/Kopf2006RecursiveWangTiles/index.html) make them for endless areas, with faint traces of the tile grid [X].
### What suits us
- **One contest for space, big first.** Points are tried in order of size. A point must like its depth, slope, light and shelter. It must keep a bare seam to its neighbours. In our test 144,000 tries on 100 × 100 m gave 31,640 colonies and 82 % cover in 0.67 s [M]. So the browser can do this from a seed, and no list needs to be sent. Wang tiles are not needed for a finite place.
- **Fields, not pairs:** depth, slope, openness, shelter, sand. All rules read the same few maps. A wreck or an ice sheet needs other numbers, not other code.
- Sand settles where slope is low, shelter is high and the ground is hollow. Rubble lies at the foot of slopes. Both are masks from the same maps.
- **Simulate:** the contest for space, once. **Fake:** wearing down, as cuts and masks. Try particles only if grooves look wrong.

## 3. Single corals
| Method | Gives | Time [M] | Source |
|---|---|---|---|
| Space colonisation: twigs grow toward free points | staghorn, fans, sea plumes | 0.14 s for 400 points, 0.67 s for a fan with 12,000 | [Runions 2007](https://algorithmicbotany.org/papers/colonization.egwnp2007.html) [X], [open code](https://github.com/jasonwebb/2d-space-colonization-experiments) [F, description] |
| Growth along the normal, within an angle window | domes, columns, crusts, bushy, tables | not timed | see `science.md` |
| Rim grows faster than the middle | leather corals, plates, lettuce | 1.3 s for 3,000 points | Infinigen [P] |
| Reaction-diffusion on the surface | brain valleys, honeycomb | 4.5 s for 40,000 points, 5,000 steps | Infinigen [P] |
| Crystal growth in a grid | cauliflower | not timed | Infinigen, 800 steps [P] |
| L-systems | regular twigs, kelp, tunnels | not timed | Hartley's review [P] |
| Distance field from shaped pieces | sponges, clams, anemone foot, mushroom | part of the 0.56 s below | Dreams [F] |

**From growth to mesh.** Let every method end as a skeleton with thickness or as a surface, and turn it into a field. The field gives clean joints and true normals. A 1 m staghorn with 196 tips took 0.29 s to grow and 0.56 s to mesh at 1 cm [M].

| Staghorn level | Triangles | Packed | Error, middle / 95 % [M] |
|---|---|---|---|
| near | 6,000 | 27 kB | 1.5 / 3.7 mm |
| middle | 2,000 | 9.7 kB | 3.4 / 7.9 mm |
| far | 600 | 3.1 kB | 6.2 / 13.5 mm |
| farther | 132 | 0.9 kB | 7.3 / 16.6 mm |

- **Texture coordinates.** Do not unwrap. Give each point its distance along the branch and around it, or project from three sides. Take normals from the field, never from the thinned mesh.
- **What suits us.** Three small engines (tips, skin, rim) and one pattern tool (reaction-diffusion). **Simulate** growth, once. **Fake** polyps, cups, pores. Grow a few ages per form beforehand. Turn, tint and scale them within narrow limits. Do not stretch one mesh over all ages: a real branch keeps its thickness while the colony grows [E].

## 4. Thousands on a phone
### What is known
- **Budgets.** [Roblox SLIM](https://advances.realtimerendering.com/s2026/content/SMAK_SIG26_SLIM-Scaling_User-Generated_3D_Worlds_on_Roblox_8_Aug_2026.pdf) aims at 1.1 million triangles per frame on phones, 2.4 on tablets, 4.7 on desktops [F]. It also uses KTX2. A [Google demo](https://developer.android.com/games/optimize/geometry) shows about 210,000 triangles at about 30 frames per second, and warns of triangles under 10 pixels [X]. **We found no published budget for WebGL on phones.**
- **Many meshes in one call.** `WEBGL_multi_draw` is in Chrome from 86 and Safari from 15, also on phones, but not in Firefox ([compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/WEBGL_multi_draw.json) [F]). A survey saw it on 95 % of Android and 100 % of iOS devices [X]. In three.js 0.180, `BatchedMesh` tests and sorts every copy in JavaScript each frame, and draws one by one where the extension is missing (code read).
- **Another way in one call:** cut all meshes into pieces of 64 points and fetch them in the vertex shader ([Haar and Aaltonen 2015](https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf) [F]). Possible in WebGL2 with texture reads. Keep it as plan B.
- **Flat pictures.** [God of War](https://advances.realtimerendering.com/s2019/Feeley-Advances_in_RTR-Interactive_Wind_in_God_of_War-web.pptx) replaced a bush of 8,882 triangles by groups of cards with 28 or 88, and kept its sway and depth better than one picture would [F]. Octahedral pictures (many views in one texture) exist [for three.js](https://github.com/agargaro/octahedral-impostor), but their author calls them not ready [X].
- **Textures.** [KTX2](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md) stays packed in graphics memory: one lamp model fell from 96 to 21 MB there, but only from 13 to 10 MB on disk [F]. Quality mode takes 8 bits per pixel, small mode 0.3 to 3 ([Basis](https://github.com/BinomialLLC/basis_universal) [P]).
### What suits us
- **Own tile lists on the processor.** Choosing among 20,000 colonies in 169 tiles took 0.09 ms per frame and drew 3,227 [M]. Draw one instanced call per pair of shape and level. No extension is needed. Culling on the graphics card brings little without compute shaders [E].
- Four mesh levels, then cards. Cards for soft things, because they must sway. Beyond them, colonies become colour and bumps on the ground. Fade levels with a fixed dot pattern, not with transparency.
- Texture arrays, projected from three sides, or from one side where the slope allows it. A few shared arrays beat one picture per coral. No virtual textures: they need read-back and a lot of care.
- **Samplers.** The ground shader needs about 9 of 16: colour array, normal array, sand, cover mask, shelter and solid map, two caustics, shadow, noise [E].
- **Fake:** all distant colonies.

## 5. Look
### What is known
- **Dark holes.** Dreams takes near darkness from the depth picture and far darkness from coarse voxels [F]. LittleBigPlanet 2 asks a coarse voxel pyramid four times along the normal ([talk](https://advances.realtimerendering.com/s2011/) [P]).
- **Sand.** [Journey](https://advances.realtimerendering.com/s2012/thatgamecompany/SandRenderingInJourney_thatgamecompany.pptx): several tiling relief maps chosen by steepness and slope direction, harder contrast than plain diffuse light, glitter from grain normals, and grain kept alive in the distance by strengthening the normals in each smaller map [F].
- **Mixing materials.** Frostbite reads masks from height, slope and normal in the shader, broken up by a tiled detail mask [F]. [Far Cry 5](https://advances.realtimerendering.com/s2018/) does the same with one coarse unique mask and one fine mask [P]. A height texture as the edge of the mix makes sand lie between stones and not on them ([The Last of Us 2](https://advances.realtimerendering.com/s2020/) [P]).
- **No graphics paper was found** on sand ripples under waves or on light inside coral. Ripple numbers stand in `currents.md`: about 0.65 of the water's travel apart, about 0.17 of that high.
### What suits us
- **Bake openness and the mean open direction per point** (3 bytes). They darken holes, tint them with light from the sand, and steer growth and placing. This costs nothing at run time.
- **Caustics times sun visibility.** Today nothing keeps caustics out from under a ledge. Multiply by baked sun visibility and by the cosine to the sun. Soften them with depth.
- **Colour loss over the whole path**, sun to coral to eye, with the existing `WATER_GLSL` values. Paint everything in white light. This one rule does most for a diver's eye [E].
- **Tissue:** light that wraps round the edge, a pale growing rim, and a small glow from thin parts against the sun. `lifeLight` has a thin term already. No real scattering.
- **Nothing stuck on.** Four cheap things together: the colony stands a little in the ground; its foot takes the ground's colour over a few centimetres; the ground is darkened under it; sand climbs a little on the side away from the current.
- **Growth by rule.** Pink crust in shade and on edges, turf on lit ledges, sand on flat tops, sponge under ceilings. Input: slope, openness, height, light, age. A wreck uses the same rule with "years since sinking".
- **Fake:** all of it, except the loss of colour.

## 6. Movement
### What is known
- **God of War** [F]: a box of 32 × 32 × 16 m follows the player in cells of 1 m. Far wind is a formula, near wind is simulated, and both are added. Each point stores a vector to its pivot and a mask. Each plant has its own spring. Points bend without rotation, and most of the stretching is taken back. It served more than 500 plant models.
- **Weta, "Pandora in Motion" 2023**: water plants driven by procedural waves, currents and wakes of animals; corals as curves or as simple cloth ([abstract](https://doi.org/10.1145/3587421.3595411) [X]).
- **[GPU Gems 3, chapter 16](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch16.html)**: one main bend and fine flutter, each with its own phase [X].
- **Real soft coral.** A sea plume sways with the waves at about 0.4 Hz. Its 2 mm branches tremble at about 7 Hz while the water is fastest, near 10 cm/s ([Boudina and others 2020](https://arxiv.org/abs/2009.11764) [P]).
### What suits us
- Four numbers per point: pivot vector and mask. One spring per colony, worked out for near ones only. Far ones read the flow directly, a little late.
- **One flow for all.** Swell moves neighbours together, over metres. That is what a diver sees. Kelp and fans swaying each to its own clock look false.
- The tremble is a small sine in the shader, switched on by water speed. Stony corals never move.
- Sand veils: soft particles close to the ground, started where the flow passes the threshold for the grain, carried by the same flow. Moving noise on the sand gives the look of drifting snow. Order: calm and clear, then gentle swell, then current with sand.
- **Simulate:** one spring per near colony. **Fake:** eddies (baked once), veils, tremble.

## 7. What others built, and where it looks false
| Work | How it was made | Read |
|---|---|---|
| ABZÛ | Unreal; fish as instanced meshes, one call per species; kelp as ropes with tidal push; glow around kelp ([article](https://80.lv/articles/gdc-2017-creating-the-art-of-abzu)) | [X] |
| Subnautica | dual contouring from 1 m cells in 160 m batches; ground was the top speed problem ([note](https://unknownworlds.com/subnautica/?p=1090)) | [X] |
| Infinigen | rules only; 16 million polygons and 3.5 hours per pair of pictures | [P, parts named above] |
| Reefs in research | growth in a grid for the Great Barrier Reef ([Li 2021](https://link.springer.com/chapter/10.1007/978-3-030-90439-5_30)), a reef generator from [Delft 2024](https://repository.tudelft.nl/record/uuid:4893ca9e-5cce-42ba-8ded-7cff98258cce) | [X] |
| Web demos | [140 coral groups and 320 kelp ribbons](https://kody-w.github.io/learnwithkody/examples/coral-reef/), [850 corals of three kinds](https://ricardoyang00.github.io/work/thalassa) | [X] |

Where they look false to a diver. This is our judgement, not a source [E]:
- Reds and oranges at 15 m without a lamp. Caustics under ledges. The same blue haze at every depth.
- Corals strewn at random, not by light, slope and current. One size of each. No bare seams.
- Clean grey rock, where real rock carries turf, crust and sponge. No rubble, no dead coral, no sand in the hollows. Corals that stand on sand like vases.
- Plants that sway out of step. Fans that do not stand across the current.

## 8. Free material
| Source | Licence | Use |
|---|---|---|
| Smithsonian corals, [3D collection](https://3d.si.edu/corals) | CC0, but some records carry other notes [X] | skins and measuring, after a look at each record |
| [NOAA Photo Library](https://photolib.noaa.gov/About) | public domain, credit asked for; exceptions stand in captions [X] | skins, after a look at each caption |
| Zenodo: [Réunion reef](https://zenodo.org/records/10040278), [Galápagos](https://zenodo.org/records/14914807), [single colonies](https://zenodo.org/records/23674764) | CC BY 4.0 [X] | measuring and comparing only |
| [Heron Reef spectra](https://doi.pangaea.de/10.1594/PANGAEA.804589) | CC BY [X] | true colours as numbers |
| MorphoSource, Sketchfab | set per item [X]. On Sketchfab the Newcastle corals are CC BY, a University of South Florida *Acropora* is CC BY-NC-ND [X] | look only, until each is checked; leave the last alone |
| [Reefs4D](https://zenodo.org/records/14616671) | non-commercial [X] | avoid |

Wikimedia Commons refused our requests, so no picture there was checked. Nothing was downloaded. **Skins should come from our own patterns first.**

## 9. Water against rock
### What is known
- **Shallow water** (one height and one flow per cell) runs up and down any ground. [Chentanez and Müller 2010](https://matthias-research.github.io/pages/publications/hfFluid.pdf) [F]: a wet cell flows into a dry one only if its water stands higher than the dry ground. A patch of this lies inside an open sea made of spectral waves. A border of 10 cells swallows outgoing waves. Steep fronts throw particles that later leave foam.
- **Celeris** ([Tavakkol and Lynett 2017](https://arxiv.org/abs/1611.05984) [F]) is checked against tank tests, among them a cone-shaped island 7.2 m wide with a slope of 1 in 4. Waves wrap round it and collide behind it, and the water climbs there too. Its edges set height *and* flow. A free [browser version](https://github.com/plynett/plynett.github.io) needs WebGPU.
- **Fakes that shipped.** [Oceans on a Shoestring](https://advances.realtimerendering.com/s2013/) calms the waves near land with spheres of two radii, and uses foam for all contact with water [F, main slides]. [Crest](https://advances.realtimerendering.com/s2019/CrestSIGGRAPH2019-Final-for_web.pptx) keeps water depth in a map that calms waves and starts foam; it lists shore wetness as future work [F]. Surf by distance to shore is known from Outerra and others [X].
- **Too dear for a phone:** spectral sea with wave packets inside, 86 frames per second on an RTX 4080 ([Xue and others 2025](https://arxiv.org/abs/2511.02852) [F]). Waves that know their borders ([Jeschke and others 2020](https://diglib.eg.org/handle/10.1111/cgf14100) [X]).
### Our own test [M]
We wrote the sums of the U-boat's deck water again in plain JavaScript. We put a round rock into them: 3 m radius, slope 1 in 1, water 4 m deep, 128 × 128 cells of 15 cm, two steps per frame. The shader itself was not run. Still water stayed still. No case blew up.

| Swell of 0.5 m up and down, 7 s | Climbs in front | Climbs behind | Swell 6 m behind |
|---|---|---|---|
| sums as they are, with the pull toward the sea's level | 1.01 m | 0.46 m | 0.49 m |
| pull removed, hard edges | 1.44 m | 1.59 m | 0.98 m, the box rings |
| pull only in a 3 m border, on height | 1.19 m | 1.32 m | 0.83 m, still rings |
| border sets height and flow | 1.03 m | 1.04 m | 0.48 m |

With the last border and no rock, the swell passed almost unchanged: 0.49 m in front, 0.50 m behind. So **the sums carry over. The border must be new.** The present pull hides the climb behind the rock.
### One description for every solid
Give water four things about a solid, and nothing else.
1. **Solid map**, seen from above, fixed to the place: height of its top, how much of the cell it fills *at the water's level*, and its speed.
2. **Shore map**, worked out from 1: signed distance to the mean waterline, direction, slope, shelter from the swell.
3. **Contact line**: a list of points round the waterline. Each has place, outward direction, slope, wall speed, and a memory of what it threw.
4. **Skin chart**: a small map laid over the skin, "along × up", with the direction of "down". It holds film, foam and wetness.

The waterline itself needs none of them. It is sea height minus world height, per pixel. An overhang does not fit in map 1. So the map holds the fill at the water's level, and the mesh hides the rest.

| Part | Fixed: rock, reef, wreck, ice | Moving, stiff: hull | Moving, bending: animal | Several at once [E] |
|---|---|---|---|---|
| Solid map | baked, 0 per frame | from the hull table | drawn from the coarsest mesh each frame; `life/patch.js` does it | one map for all; each body adds one small draw |
| Calmed swell | baked shelter | not needed | not needed, too small | no extra |
| Reflected waves | yes, fill as a wall | yes, today's way | yes, by pushed volume | one patch of 172,000 cells, as today |
| Shallow run-up | yes, 16,000 cells | yes, the deck, 21,000 cells | **no**; film does it | only the nearest: one rock costs 0.76 of the deck |
| Contact line | traced once, slides with the tide | 512 points | about 64 points, found on its skin each frame | 8 animals = 512 points = one hull |
| Film and running streams | yes, 256 × 64 | yes, 1024 × 224 | yes, 128 × 64, moves with the skin | 8 animals = 0.29 of the hull's chart |
| Sheets, drops | yes, from the line | yes | yes, where it strikes or leaves | one pool of 20,000, shared by nearness |
| Foam on the sea | yes, existing sea-fixed map | yes, own wake map | yes | one map, more stamps |
| Dark wet band, drying | yes; chart, or height formula when far | yes | yes, dries on the back | no extra |

**A bending body** needs one thing more: its chart must stick to the skin, and "down" must be taken from the posed skin each frame. Streams then turn when a whale rolls.

**What stays** (names from the U-boat page): the spectral sea; the sums of `sim/deck.js`; the sums for film, sheets and drops in `hullside.js`; the sea-fixed foam map in `wake.js`; `spray.js`; `life/wet.js`. Caustics, breakers and drops know no hull already.

**What must be rewritten:**
- `deck.js`: take any ground map and fixed gravity; no drain; the new border.
- `hullside.js`: split into contact line, reflected waves, film, throwing. Today side and length of the hull run through all of it. This is the largest piece and the largest risk for a page that works.
- `ocean.js`: one factor per place for shelter and depth, also in the height function that the processor uses. Else boats and animals float beside the drawn sea.
- `water.js`: read the shared map. The sea shader has no free sampler, so new data goes into rows or layers of existing textures.
- `life/patch.js`: write into the shared map instead of its own.

**Cost.** One rock patch: 98,000 cell runs per frame against 129,000 for the deck (counted from the code). Near a rock without the boat, the total falls. Boat *and* rock together are the hard case: then the rock's patch runs at half the resolution on a phone [E].

**Simulate:** shallow water at the nearest rock, reflected waves, film. **Fake:** calmed swell, far rocks (distance to shore and a foam stamp), breaking.

# Proposed design
**Idea: a place is a card of numbers. Tools turn the card into maps, meshes and lists. The page only draws them.** The mesh is never asked where things are.

## Parts
| Part | Takes in | Gives out | Used again by |
|---|---|---|---|
| **Place card** | hand-written JSON: profile, rock, zones, cover, water, swell | one source of truth | all: a new place is a new card |
| **Ground recipe** | card, seed | distance field (list of edits) | cenote: cuts and stalactites; ice: turned over; wreck: hull as one edit |
| **Ground baker** | recipe | blocks in three levels, openness, solid map, shore map | all |
| **Growth engines** (tips, skin, rim) | species card from `forms.json`, age | colony meshes, four levels, pivots | wreck growth, kelp (tips), stalactites (skin), ice platelets |
| **Pattern tool** | feed, kill, noise numbers | tiling colour and relief layers | rust, ice, limestone, kelp blades |
| **Settler** | maps, mix of forms, seed | colonies, and the **list of homes** for animals | wreck, kelp forest, cave sponges |
| **Flow** | card, solid map | one formula, shelter map, baked eddies | all |
| **Ground skin** | maps, texture arrays | rock, sand, crust, turf; fog and caustics | cave walls, wreck plates, ice |
| **Stand** (draws colonies) | colonies, meshes, flow | instanced calls with sway | kelp, wreck growth, icicles |
| **Veil** | flow, sand map | drifting sand | cave silt, wreck silt, marine snow |
| **Shore** | the four descriptions of a solid, sea | run-up, reflections, film, drops, foam | hull, wreck at the surface, ice edge, breaching animals |
| **Seabed bench** | any of the above | views at 0.3, 1, 5 and 20 m, panel of numbers | all; built like the animal bench |

## Files
- Place and species: JSON. Meshes: `.glb` with meshopt packing, 12 bytes per point (place, normal, openness, open direction). Textures: `.ktx2` arrays.
- Maps: raw 16-bit grids with a small JSON head. Colonies: **not a file**, only a seed. The list of homes comes out of the same pass.

## Beforehand or in the browser
- **Beforehand** (minutes, once): ground blocks, openness, solid and shore map, colonies, large textures, eddies.
- **In the browser at the start**, in a worker: settling. 0.7 s on our server core; perhaps 2 to 4 s on a phone [E].
- **Each frame:** tile choice, near springs, sway, light, veils, shore.

## Budget for a mid-range phone [E, all of it]
| Item | Limit |
|---|---|
| Ground | 150,000 triangles: 2 blocks at 35,000, 6 at 9,000, 10 at 3,000 |
| Colonies | 305,000: 10 × 6,000, 40 × 2,000, 150 × 600, 500 × 130, 2,500 cards × 4 |
| Reef together | about 460,000, under half of the 1.1 million that Roblox allows for everything |
| Calls | 120 or fewer; 72 of them colonies (18 shapes, 4 levels) |
| Textures | 64 MB: 48 layers of 1024² at 8 bits with smaller copies |
| Download | 13 MB: ground 5.5, colonies 2, textures 5; the first view after about 4 |
| Reef time per frame | 8 ms on the graphics card, 2 ms on the processor |
| Shore | 2 ms, one near rock |

## First five steps
Each step ends with a number. The U-boat page must look and run the same after each: six saved views at fixed times without one differing pixel, frame time within 3 %.

1. **One block of ground on the bench.** Recipe, baker, three levels, openness. *Worked if:* 95 % of points lie within 2.5 cm of the field at the middle level; no open edge between blocks; rugosity at 12 cm steps is 1.4 ± 0.15 (`science.md`: 1.42); one block takes 150 kB or less.
2. **The common solid.** Write the four descriptions. Feed the hull through them. Change nothing else. *Worked if:* the six views do not differ by one pixel, and frame time stays within 3 %.
3. **One rock out of a swell**, without the boat. Shallow patch with the new border, contact line, film, foam stamp. *Worked if:* without the rock, the swell behind the patch is within 5 % of the swell in front; with the published cone island, the climb in front and behind is within 20 % of the measured one (Celeris, figure 15); ten minutes run without a bad value; 2 ms or less on the test phone.
4. **Three forms and the settler.** Staghorn, dome, table, on the block from step 1. *Worked if:* branch thickness, dome height and twig length fall in the ranges of `forms.json`; cover per form is within 5 points of the card; no two colonies closer than 3 cm; settling 100 × 100 m takes under 1 s on a desktop.
5. **The reef on a phone.** 3,000 colonies in view, four levels, true colour loss, one shared sway. *Worked if:* 30 frames per second or more on the test phone for ten minutes; 460,000 triangles and 120 calls or fewer; a diver names no more than three false things in five still views.

Then: sand with foot blending, current with veils, the first cave ceiling, the first animal that breaks the surface.

## Risks and gaps
- **No phone was measured.** Every time in the budget is a guess until step 5. Measure a rough version of step 5 early.
- A baked place is fixed. Later breaking of a wreck needs the bench's surface nets at run time, in small pieces.
- Not reachable in this round: GDC Vault, HAL, Algorithmic Botany, the Weta site, Sketchfab, the Smithsonian 3D site. Papers on ecosystems, karst, space colonisation and shore waves are therefore extracts only. So are all licences in section 8.
- Not found: how documentaries or Endless Ocean made their reefs; papers on wave ripples or light inside coral for pictures.
