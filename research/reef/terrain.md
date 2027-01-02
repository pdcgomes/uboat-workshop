# A site with real shape: first study

**In short.** Keep today's rock maker; it can already make walls and roofs. Describe a site by a few drawn cuts. Load its plain body once, fine tiles only round the diver.

Marks: **[M]** measured by others, **[D]** dive logs and operators, **[R]** counted here in our files, **[E]** my estimate. Outside sources were read as search extracts only; their sites could not be opened from here. Check a number before it becomes a test.

## 1. Real shape in numbers

| What | Number | Source |
|---|---|---|
| How deep reefs go, Similan and Surin | mostly to 15 m; in the east of both groups to 30 m | [M] [survey 2008](https://cordioea.net/download.php?f=2.01+PHONGSUWAN+ET+AL+2008.pdf) |
| Similan west side | large boulders to about 15 m, then rubble and coarse sand; no reef framework | [M] [Schmidt 2012](https://epic2-clone.awi.de/32407/1/Schmidtetal_2012_MEPS.pdf) |
| Similan east side | shallow slope at 5 to 10 m, steeper below; reef and fine sand to about 30 m | [M] same |
| Adang and Rawi, near Koh Lipe | flats 50 to 300 m wide, reef ends at 7 to 12 m | [M] [Satun study](https://sjst.psu.ac.th/index.php/article/1759/PaperPDF/download) |
| Lean of reef slopes in general | 20 to 45 degrees; some at Surin [over 45](https://dspace.library.uvic.ca/items/4afa87ec-3cd1-44b0-b955-93d3fb0bb855) | [M] [definitions](https://reefresilience.org/wp-content/uploads/REEF-COVER-CLASS-DEFINITIONS.pdf), not Thai |
| Breakfast Bend, Similan | gentle slope, 8 to 30 m | [D] [operator](https://wickeddiving.com/wd-dive-sites/breakfast-bend/) |
| Koh Bon | wall of 33 m, ridge past 45 m | [D] [operator](https://wickeddiving.com/wd-dive-sites/koh-bon/); others say 20 to 40 m |
| Koh Tachai pinnacle | top at 12 to 14 m, boulders, sand from about 30 m | [D] [operator](https://www.sunrise-divers.com/?p=8148) |
| Richelieu Rock | down to sand at about 35 m | [D] [operator](https://richelieu-rock.com/richelieu-rock-information/) |
| Roofs | 2 to 5 m deep, 1 to 4 m high | [E] no measurement found |
| Gullies | 2 to 5 m wide, 2 to 8 m deep, sand at 30 to 33 degrees | [E] |
| Boulders | 2 to 10 m, piles with gaps of .5 to 3 m | [E] |

So a wall of 8 to 12 m is believable, but not typical for Similan's east. It fits Koh Bon or an island's corner better.

**What grows where** (cover at Ko Miang, 7 and 20 m: [M] [Jantzen 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843706/); the rest [E]; light is the blue-green share left in clear water)

| Habitat | Depth | Light | What stands there |
|---|---|---|---|
| Reef top | 5 to 7 m | 70 to 85 % | staghorn, tables, domes, sand pools; east at 7 m: 19 % coral, 59 % sand |
| Upper slope | 7 to 10 m | 50 to 75 % | densest mix, large domes |
| Wall | 10 to 20 m | 25 to 65 %, half of it or less on the face | crusts, plates, whips, soft corals on corners in the current |
| Under the roof | 13 to 19 m | a few per cent | no reef-building corals; soft corals hanging down, fans at the lip, sponges, sweepers, soldierfish |
| Broken rock at the foot | 20 to 24 m | 20 to 45 % | fans, barrel sponges, morays; east at 20 m: 40 % coral |
| Sand | from 24 m | 20 to 40 % | lone heads, garden eels, rays |

## 2. What holds today's code back

The ground is **not** a height map. It is a true solid, cut into 36 blocks of 8 m with three levels of fineness. Holes, ledges and a roofed room exist already. The place is 48 m wide, with 716 square metres of rock skin [R].

| Part | What holds it back | What it needs | How hard |
|---|---|---|---|
| Makers (`ground.js`) | holes, ledges and knobs are only made on round heaps; the lowest floor is one tilted plane | makers for any skin; floor from the cuts | middle |
| Blocks (`bake.js`, `pack.js`) | upright columns with a fixed triangle limit, heights to 30 m, one file read whole | cubes of 8 m, limits by area, load and let go | middle |
| Maps from above (`survey.js`, `crag.js`, the `uFeet`, `uTop`, `uStand` maps) | mostly one height per spot: wrong under a roof and on a wall; `uStand` holds only 12 m of height | values stored on the skin, or small maps per tile | **hard** |
| Shadow map | one for the whole place: 3.5 cm a point on a phone, would be 9 cm [R] | a sharp one of about 24 m round the eye; far shade baked in | middle |
| Baked openness | per point, already good for roofs; looks 2.4 m far | 8 m, as in the roofed room | easy |
| Settling (`settle.js`, feet, crusts, plants) | one list for the place, 10 to 12 s on a busy machine; here is eleven times the rock | settle beforehand, tile by tile, with a shared border rule | **hard** |
| Solid box (`groundworker.js`) | every 20 cm stored: 3.3 MB now, 36 MB then [R] | keep only bricks near the skin: about 4 MB [E] | middle |
| Collision (`solid.js`, `touch.js`) | fine in any direction | an unloaded tile must still be solid (coarse body) | easy |
| Fish rooms | one box along the way; some searches look straight down | rooms per tile; homes on walls and ceilings | middle |
| Route | walks round the largest heap | a drawn dive line on the card, then `widen()` as now | easy |
| Edge of the place | 23.5 m out, 12 m up, then open floor | the reef must go on into the haze on three sides | middle |
| Haze layer (`murk.js`) | floor as one gently bent sheet within 24 m | sheet that follows the eye | middle |
| Distance of view | water ends sight at 46, 25 or 17 m (crystal, clear, hazy) [R] | nothing: our great helper | none |

## 3. Ways to build it

Basis: the trial has 11,900 square metres of skin, 7,800 of them rock [R]. Today's rock has 125, 66 and 8 triangles a square metre, near, middle and far [R]. Ground only.

| | A. One low body, detail made near the eye | B. Everything baked as tiles, all loaded | C. Height map, solids only at roofs | **D. Body always there, tiles near** |
|---|---|---|---|---|
| Ground drawn | 30,000 to 60,000 [E] | 24,000 to 61,000 [R] | 25,000 to 60,000 [E] | as B |
| Stored ground triangles, finest level | 29,000 at 10 cm error [R] | about 980,000 [E] | about 900,000 [E] | 980,000, of which a small part is loaded |
| File | under .5 MB | 10 MB, 19 with the new worn rock | a little less | 10 to 19 MB in all, **2 to 4 to begin** |
| Memory, ground | 2 MB | 21 MB, twice with the copy for the graphics | about 18 MB | 6 to 10 MB |
| Weak | no real gaps or homes; making them takes the phone seconds a block | slow start, much memory | two kinds of ground with a seam, every other part twice | loading must stay ahead of the diver |

(E values for file and memory: today's .9 and 1.9 MB times eleven.)

**I recommend D**, with the site *described* by drawn cuts.

- **The body is the far level of all tiles,** about 60,000 triangles for the whole site [E], in one file of about half a megabyte. Borders already fit at all levels, so there is no seam. It also serves the map, the relief model, far shade, and as solid rock where nothing finer is loaded.
- **Fine tiles** load within about 16 m and go beyond 24 m. A tile is about 50 to 95 kB, so swimming at 1.3 m/s needs about 100 kB a second [E].
- **The picture fits.** The worst of eight places in three seeds draws about 61,000 ground triangles, in the clearest water. My split [E]: ground 60,000, loose pieces 17,000, corals and plants 140,000, animals 30,000: near the aim of 250,000. Today's corals alone may take 400,000: they need the same rule.
- **Life waits for nothing:** animals start from the body and a list of homes, never from the finest tile.
- **Nothing repeats:** every tile comes from place and seed.

**Other sites.** Drawn cuts fit slopes, Silfra (a crack is two walls) and the floor round a wreck. Caves and cenotes need tubes and rooms, which `field.js` already makes. All that follows stays the same.

## 4. The trial

`cards/wall_site.json` holds an edge line, three cuts (slope, wall, roof) and where each applies, sand, gully, heads, blocks. `shape.js` melts the cuts together. `make.mjs` draws and measures (about 40 s), `map.py` draws the map. Mesh and light come from the live `mesh.js`, only read.

| Measured, seed 1 (2 and 3 in brackets) | |
|---|---|
| Wall, four places | 9.7 to 12.1 m high (8.9 to 9.8) |
| Roof | 4.5 m deep (5.8, 5.1), up to 6.2 m free height (5.4, 4.8), 12.5 m long |
| Foot | sand at about 24 m, falling 4 degrees |
| Lean of the rock | 15 % steeper than 70 degrees, 6 % overhanging |
| Loose crumbs | 7 to 8, tiny, taken out |

Pictures: `pic_overview.png` (depth lines every 2 m), `pic_wall.png`, `pic_roof.png`, `pic_gully.png` (divers 2.2 m with fins, for scale), `pic_overview_2.png` (same card, seed 2), `map.png`.

**Not good yet:** close by the rock looks like kneaded clay, as no fine layer is on it. The place has hard ends. The reef top is too even. Triangle counts take sand as finely drawn as rock, so they lean high; a tile that only just touches the picture may be missed.

## 5. Plan

| Step | Built | What one sees | Done when |
|---|---|---|---|
| 1 | Cuts as a new maker in `ground.js`; holes and ledges on any skin | the wall in today's rock skin, one piece of 24 m | no crumbs, no gaps; divemaster likes the shape |
| 2 | Cubes, body file, loading round the diver | swimming the whole profile on bare rock | start under 5 s on the phone, never a hole, memory steady for 10 minutes |
| 3 | Shadow near the eye, far shade baked, edges lost in haze | true shade under the roof, no end of the world | 30 pictures a second in low power mode |
| 4 | Corals, crusts, plants settled beforehand by habitat | each habitat with its own life | no clipping at tile borders; 250,000 triangles at eight places |
| 5 | Homes with direction, fish rooms per tile, dive line | sweepers under the roof, a led dive | no animal in rock, none appears in sight |
| 6 | Map: depth, habitats, you on it, jump to three sights, relief model | the first briefing | map and site agree within half a metre |
| 7 | Second card: granite west side | a new dive without new code | only the card differs |

Steps 1, 2 and the map of 6 (the trial already draws it) fill the planned week; corals on the wall do not fit in. The worn rock outlines should land first: step 2 changes the same files.

## Three questions first

1. **Which place should it feel like?** Breakfast Bend (long slope), Koh Bon (a true wall; the trial is nearest to it) or Similan's west (boulders, swim-throughs)?
2. **How large is one dive?** 120 x 80 m is about 10 to 15 minutes at an easy pace [E]. Enough, or should a whole dive of 45 minutes fit?
3. **May a site load while one swims,** or must it work without a network once opened? Without: the full 10 to 19 MB first.
