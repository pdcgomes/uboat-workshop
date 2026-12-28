# How a reef is made: numbers and rules for the seascape workshop

First place: a tropical reef in Thailand. Rule: fake what we can, simulate what we must. The judge is the eye of someone who has dived there.

**How far to trust this.** No journal paper could be opened in this round: their sites were not reachable. Three marks show where each statement comes from.
- **[C]** program code or data that was opened and read. **[W]** an encyclopedia page that was opened.
- **[X]** only a search extract of the paper. Good enough to start with. Check it against the paper before it becomes a test.
- **[O]** our own calculation or estimate, not a published fact.

Numbers per growth form are in `forms.json`. There `null` means "not found".

## 1. The shape of a reef
### What is known
**Similan has two reefs, not one.** The sheltered east sides have a true reef framework, mostly built by massive *Porites*. The west sides, open to swell and internal waves, have corals scattered on granite and no framework [X] ([Schmidt and others 2012](https://www.int-res.com/abstracts/meps/v456/meps09682)). In the west big boulders reach down to about 15 m, then come rubble and coarse sand. In the east, reef and fine sand reach about 30 m [X] ([same study](https://epic2-clone.awi.de/32407/1/Schmidtetal_2012_MEPS.pdf)).

**Other Thai shapes.** Surin and Similan reefs mostly end near 15 m, in large eastern bays near 30 m [X] ([Phongsuwan and others](https://www.sciencedirect.com/science/article/abs/pii/S0967064513000726)).
- South-east Phuket: flats up to 300 m wide, then a front only 2 to 5 m wide, down to mud a few metres deep. Such reefs move outward when big *Porites* split and topple [X] ([Phuket study](https://www.dmcr.go.th/ckeditor/upload/files/id138/full%20paper/2019_Vol.76%20brown%2025%2039.pdf)).
- Gulf: flats 0.5 to 1.5 m deep, *Porites lutea* most common [X] ([Gulf study](https://ph02.tci-thaijo.org/index.php/RIST/article/download/241814/165512/850871)).
- Richelieu Rock: a limestone pinnacle, from 30 to 35 m up to just below the surface [W] ([Surin islands](https://en.wikipedia.org/wiki/Mu_Ko_Surin_National_Park)).

**Zones for the Indo-Pacific** [X]: crest 0 to 5 m, upper slope 5 to 10, middle 10 to 30, lower slope or wall 30 to 40 ([NOAA](https://repository.library.noaa.gov/view/noaa/66647/noaa_66647_DS1.pdf)). A reef slope is usually 20 to 45 degrees steep ([Reef Cover](https://reefresilience.org/wp-content/uploads/REEF-COVER-CLASS-DEFINITIONS.pdf)).

**Spurs and grooves** are 0.5 to 10 m high and 5 to 150 m apart, with grooves 1 to 100 m wide, from 0 to 30 m deep [X] ([Rogers and others 2013](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/jgrc.20225)). At Molokai they grow from 0.7 m high at 5 m depth to 1.6 m at 15 m [X] ([Storlazzi and others](https://www.usgs.gov/publications/quantitative-morphology-a-fringing-reef-tract-high-resolution-laser-bathymetry)). We found no evidence of them in Thailand.

**Holes.** On 30 plots in Barbados: 0.6 to 8.2 shelters per m², 3.8 on average, counting openings from 3 cm. Median volume 1.2 litres, largest over 4,000 litres. About three quarters were holes, one quarter overhangs [X] ([Ménard and others 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3380059/)).

### Roughness: three numbers, one formula
Relief H, rugosity R (true surface over flat surface) and fractal dimension D hang together. R² − 1 = H² · (L/L0)^(2D−6) / (2·L0²), for a patch of side L measured in steps of L0 [C] ([habtools](https://github.com/jmadinlab/habtools)). The paper behind it says the three explain 98 % of the differences between reef surfaces [X] ([Torres-Pulliza and others 2020](https://doi.org/10.1038/s41559-020-1281-8)).

We measured the 8 × 8 m reef in that package, from the Great Barrier Reef [O, from open data]:

| Measured with steps of | 1 cm | 3 cm | 6 cm | 12 cm | 25 cm | 50 cm |
|---|---|---|---|---|---|---|
| Rugosity | 1.99 | 1.79 | 1.62 | 1.42 | 1.24 | 1.12 |

| Window | 6 cm | 24 cm | 1 m | 2 m | 4 m | 8 m |
|---|---|---|---|---|---|---|
| Mean relief inside it | 0.06 m | 0.25 | 0.66 | 0.91 | 1.16 | 1.37 |

- Slope at 1 cm steps: half the surface is steeper than 37°, a tenth is steeper than 70°.
- Sixteen patches of 2 × 2 m: relief 0.52 to 1.37 m (median 0.99), rugosity at 6 cm 1.27 to 2.06 (1.58), D 2.12 to 2.31 (2.22).
- With our way of measuring D, the formula gave only 0.77 of the measured rugosity. It is a guide, not an identity. A height map also has no overhangs, so the real reef is rougher.

### What it means for the tool
- A place is a **profile** (depth against distance from shore) plus a **base rock** (granite, limestone, *Porites* framework, sand) plus H and D for each zone. One island gives two dives.
- Always store rugosity with its step size. Holes must be real gaps between solids. A height map cannot make them. Stack boulders and domes, and record the gaps.

**Simulate:** nothing at run time. Work out once: profile, boulder piling, toppled *Porites*, sand settling in the low places.
**Fake:** roughness below 10 cm as displacement and normal maps; spurs and grooves, where wanted, as a wave pattern with noise.

**Open models:** [Réunion fore reef](https://zenodo.org/records/10040278), [Galápagos](https://zenodo.org/records/14914807) and [single coral colonies](https://zenodo.org/records/23674764), all CC BY 4.0 [X]. Not downloaded; look at the licence page first. Avoid [Reefs4D](https://zenodo.org/records/14616671): non-commercial.

## 2. What covers it
### What is known [X unless marked]
| Place | Cover |
|---|---|
| Ko Miang, Similan, 7 and 20 m | the west has 38 % less live coral and 64 % more turf than the east ([Jantzen and others 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843706/)) |
| Similan, share of all coral | *Acropora* 28.6 % west, 11.5 % east ([Schmidt and others 2012](https://www.int-res.com/abstracts/meps/v456/meps09682)) |
| Surin | live coral 42.9 % (1989), 35.3 % (1998), 10.7 % after the bleaching of 2010 ([Phongsuwan and others](https://www.sciencedirect.com/science/article/abs/pii/S0967064513000726)) |
| Koh Phangan, 4 to 6 m, 2014 to 2022 | hard coral 37 to 55 %, turf 52 to 29 %, plates 7 to 28 %, branching 9 to 2 % ([reef recovery study](https://peerj.com/articles/16115/)) |
| Koh Tao, 2014, share of hard coral | *Porites* 16.6 %, *Fungia* 13.7 % ([monitoring study](https://www.scesap.org/ce_archive/ce2017/scott2017a.pdf)) |
| Soft corals, Thailand | up to 34.4 % at some places; leather corals rule the Gulf, *Dendronephthya* and kin the Andaman ([Chanmethakul and others 2010](https://zoolstud.sinica.edu.tw/issue.php?id=1170)) |

**Form follows depth.**
- *Porites* domes flatten and become plates by about 29 m in one case ([Corals of the World](https://www.coralsoftheworld.org/page/mesophotic/)).
- Staghorn is compact in the shallows and open deeper down. *Pocillopora* has thicker, closer branches in strong flow ([study](https://link.springer.com/article/10.1007/s00442-014-3199-9)).
- Fans and whips: *Annella mollis* at 12 to 18 m, *Cirrhipathes* from 15 m [W].

**Who wins.** *Acropora* wins by shading, and loses when it touches. *Platygyra* defends a strip about 4 cm wide with long stinging tentacles; beyond a 3 cm gap few fights were seen ([study](https://scispace.com/pdf/sweeper-tentacles-of-the-brain-coral-platygyra-daedalea-3lf0intq7r.pdf)). So neighbours keep a bare seam of a few centimetres. Such seams make a reef look grown rather than placed.

**Rubble.** Pieces of 4 to 39 cm. Half move at 0.30 m/s, 90 % at about 0.43 to 0.55 m/s. Interlocked rubble hardly moves ([Kenyon and others 2023](https://bg.copernicus.org/articles/20/4339/2023/)).

### Sixteen forms
Staghorn, bushy clump, table, massive dome, brain, column, encrusting, plate, mushroom, leather, soft coral tree, sea fan, whip, barrel sponge, host anemone, giant clam. We think these give most of what a diver sees; no source for a share of 90 % was found [O].

### What it means for the tool
- **Cover is an input, forms are the output.** For each zone: share of hard coral, soft coral, turf and pink crust, rubble, sand; then a mix of forms.
- **Turf needs as much care as coral.** It covered 29 to 52 % at Koh Phangan.
- A slider "year" (before or after bleaching) is cheap and true to Thailand.
- Place big colonies first, then smaller ones, each with its seam. Then fans and whips across the current. Then crusts and turf as paint on what is left.

**Simulate:** a simple contest for space, worked out once. **Fake:** everything under about 5 cm, as paint.

## 3. Growth as an algorithm
### What is known
**One rule makes most stony forms** [C] ([code](https://github.com/evallabres/coral_colony_simulations), [Llabrés and others 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11463216/)). Start with a small patch of triangles. In each step a point moves outward along its normal, but only if the normal's angle lies in a set window. Long edges are split, points too close are merged. New branches start at a set spacing and angle.

| Form | Window (0 = sideways, 1 = straight up) | More |
|---|---|---|
| Massive dome | 0 to 1 | |
| Encrusting | 0 to 0.72 … 0.90 | |
| Bushy, lumpy | 0.004 … 0.05 to 1 | hollows stop growing |
| Column | 0.378 to 1 | normals above about 34° |
| Branching | 0.38 to 1 | branch angle 30, 60 or 80°; spacing 4 or 6 steps of 10 mm |
| Table | 0.295 to 1 for 30 steps, then 0 to 0.24 | first the stalk, then only sideways |

- The code has no light, no flow and no check for collisions. Its colonies have only 40 to 580 polyps. The repository has no licence: use the idea, do not copy the code.
- A later study measured *Acropora* branches 8.7 mm apart at 66 ± 12°, and says the rule is weaker for tables and complex branching [X] ([2026](https://royalsocietypublishing.org/rsos/article/13/11/261359/484311/Intrinsic-modular-growth-rules-predict-key)).
- Branching can also arise without any rule for it, because polyps fan out on a bump [X] ([Merks and others 2004](https://pubmed.ncbi.nlm.nih.gov/15178203/)).
- Simulated colonies come out too regular next to real ones [X] ([comparison with *Madracis*](https://ir.cwi.nl/pub/17343/17343A.pdf)). Add noise on purpose.

**Recipes used for pictures** [C] ([Infinigen, BSD-3](https://github.com/princeton-vl/infinigen)). Tuned by eye, not by biology. Brain: Gray-Scott pattern on the mesh, feed 0.055, kill 0.0623, 1,000 steps. Honeycomb: 0.070 and 0.0613. Leather and plates: a sheet whose rim grows faster than its middle, until it buckles. Sea fan: shortest paths over a random disc mesh to 5 roots; a branch thickens with the logarithm of the twigs it carries.

### Smallest rule per form, and how to check it
| Form | Rule | Check |
|---|---|---|
| Staghorn | tips advance, side branches | branches 10 to 20 mm thick [X] |
| Bushy | window with hollows | branches 1 to 2 cm, clumps to 30 cm [W] |
| Table | stalk, then sideways, then a lawn of twigs | twigs 2.5 to 5 mm thick, 5 to 25 mm long [X] |
| Massive | grow everywhere, noise, flat top at low tide | height is 0.82 ± 0.17 of the width [X] ([245 colonies](https://www.sciencedirect.com/science/article/abs/pii/S0022098199001689)) |
| Brain | dome plus Gray-Scott | valleys about 5 mm (*Platygyra*), 3 to 4 mm (*Leptoria*) [X] |
| Column | window 0.378 | 3 to 5 cm thick, up to 20 cm tall [W] |
| Leather | rim growth | up to 80 cm wide, 40 cm high [X] |
| Fan | shortest paths in a plane | 30 to 60 cm (only fans with seahorses) [X] |
| Mushroom, clam, barrel, anemone, whip | one shaped mesh each | sizes in `forms.json` |

Growth speed: *Acropora hyacinthus* tables widen 5.6 ± 1.8 cm a year, their stalks 1.5 [X] ([3D study](https://www.nature.com/articles/s41598-017-16408-z)). So a 2 m table is about 35 years old, and a dome 4 m wide about 200 years, if its radius grows 1 cm a year [O].

### What it means for the tool
- One growth engine with a card per species: window, branch spacing, angle, noise, age. Fans and sheets need two more small engines.
- Grow in advance: a few colonies per form and age, at three levels of detail. Turn, scale and tint them in the scene.
- Let light bend the window (less light, more sideways) and flow set the branch thickness. Our addition, not in the code [O].

**Simulate:** the growth, once, before the dive. **Fake:** polyps, cups and pores as textures scaled by the card.

## 4. Colour, surface, light
### What is known
**Water.** The table of water types by Jerlov gives the loss per metre [C] ([package jerlov](https://pypi.org/project/jerlov/)). No measured value for the Andaman was found, only a sight depth of about 20 m at Surin and Similan [X]. Our guess: type IB to II offshore, III near Phuket [O].

Light left at 5 / 10 / 20 m, in % [O, from that table]:

| Water | blue 475 nm | green 550 | orange 600 | red 650 |
|---|---|---|---|---|
| IB, clear | 85 / 72 / 52 | 70 / 49 / 24 | 29 / 9 / 0.7 | 15 / 2.4 / 0.1 |
| II | 73 / 54 / 29 | 64 / 41 / 17 | 27 / 7 / 0.6 | 14 / 1.8 / 0 |
| III, murky | 56 / 31 / 10 | 55 / 30 / 9 | 23 / 5 / 0.3 | 11 / 1.2 / 0 |

- A white slate in type IB, linear screen values: 0.34 / 0.82 / 0.91 at 3 m, 0.13 / 0.72 / 0.86 at 5 m, 0 / 0.51 / 0.72 at 10 m.
- An average brown coral looks about `#856f3e` in white light, `#476641` at 5 m, `#195d43` at 10 m, `#004f44` at 20 m, each brightened as an eye or camera would.

**Coral.** From 5,199 spectra there are two basic kinds, brown and blue. Coral is dark: about 2.5 % of blue light comes back, about 8 % of green to orange, far more only in deep red [X] ([Hochberg and others 2004](https://link.springer.com/article/10.1007/s00338-003-0350-1)). Open spectra: [Heron Reef, CC BY](https://doi.pangaea.de/10.1594/PANGAEA.804589).

**Glow.** Fluorescence peaks near 486, 515, 575 and 685 nm [X] ([study](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0084570)). It can explain a red or orange spot in deep water, where no red daylight is left [O].

**Polyps.** *Porites* and *Pocillopora* relatives show them by day and night. *Favia favus* opens after sunset and closes at dawn [X] ([Levy and others](https://jeb.biologists.org/content/206/22/4041)).

### What it means for the tool
- Store colours as they are in white light. Let the water remove the red. Never paint "underwater" colours. Red returns only by a lamp close by, or by glow.
- Most coral is brown, olive and tan. Bright colours are accents. This is the most common mistake in reefs made for screens [O].
- Detail by distance [O]: at 0.3 m polyps and cups; at 1 m valleys, warts, twigs; at 5 m shape, tint and pale growing edges.

**Simulate:** loss by colour over the whole path, sun to coral to eye. **Fake:** glow as a small added colour; polyps as a texture that swells at night.

## 5. Moving water
### What is known
**Open points from `currents.md`, still not read in full.** The [framework for flow through reefs](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9847983/) needs three things: coral area facing the flow per area of ground, coral height, water depth. The speed ratio goes to 1 with no coral, and when coral reaches the surface [X]. **We do not have the equation itself.**
- Inside a branching stand less than 25 % of the speed above is left, in places about 10 % [X]. Inside one colony 38 % in the middle, 65 % at the back [X] ([study](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0225676)).
- Swell reaches deeper between corals than a steady current does [X] ([Lowe and others 2005](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2004JC002788)).

**Speeds at Similan.** Ko Miang at 20 m: 7.5 to 9.3 cm/s on average [X] ([Jantzen and others 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843706/)). Internal waves in the west: up to 1.33 m/s; the depth is not given [X] ([thesis](https://digital.car.chula.ac.th/chulaetd/58748/)). The same waves drop the temperature by up to 10 °C [X].

**Swell at the bottom** [O, linear wave theory]: speed in m/s, and how far the water travels to and fro.

| Swell | 5 m | 10 m | 20 m | 30 m |
|---|---|---|---|---|
| 0.5 m high, 8 s | 0.31, 0.80 m | 0.20, 0.50 m | 0.10, 0.26 m | 0.06, 0.14 m |
| 1 m, 8 s | 0.63 | 0.39 | 0.20, 0.52 m | 0.11 |
| 2.5 m, 10 s | 1.63 | 1.07 | 0.64 | 0.43 |

**When sand moves** [O]. Threshold after Soulsby ([lecture sheet](https://personalpages.manchester.ac.uk/staff/david.d.apsley/lectures/hydraulics3/SedimentAnswers.pdf)). The friction rule for waves is from memory and was not checked. The creep values under swell fit extracts of 14 to 26 cm/s.

| Grain | Creeps: swell of 8 s | Creeps: current 1 m up | In veils: swell, rippled bed | In veils: current, rippled bed |
|---|---|---|---|---|
| 0.125 mm | 0.18 m/s | 0.32 | as soon as it moves | as soon as it moves |
| 0.25 mm | 0.16 | 0.33 | 0.32 | 0.55 |
| 0.5 mm | 0.17 | 0.39 | 0.61 | 1.08 |
| 1 mm | 0.22 | 0.53 | 1.03 | 1.74 |

Reef sand is lighter and rougher than quartz, so expect real values to differ.

**What bends.**
- Sea fans: drag grows with speed, not with its square; the foot is stiff, the rim soft [X] ([1](https://meetings-archive.aps.org/dfd/2015/r40/8/), [2](https://www.int-res.com/articles/meps/67/m067p189.pdf)).
- *Dendronephthya*: feeds at 10 to 25 cm/s [X] ([report](https://reefs.com/magazine/experimental-aquaculture-of-dendronephthya-corals/)). A related species swells to 3.6 times its size with the current, and later than it [X] ([study](https://link.springer.com/article/10.1007/s00227-015-2732-7)).
- **No natural frequency was found for fans, soft corals or anemones.** Any value in the tool is a guess until someone films them.

**Fish in the lee.** Behind or inside a hole, 0 to 60 cm/s became 0 to 12 [X] ([Johansen and others](https://www.int-res.com/abstracts/meps/v360/meps07482)). Most small damselfish live where it stays under 21 cm/s [X] ([study](https://doi.org/10.3390/d11110219)). *Chromis viridis* feeds best near 25 cm/s and less at 30 [X] ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12579945/)).

### What it means for the tool
- One water formula per place. The tool bakes a **shelter map**: 1 in the open, about 0.2 inside branching stands [O, from the values above]. Animals, fans and sand all read it.
- With 0.5 m of swell, fine sand creeps at 10 m but not at 20 m. So ripples and drifting grains mark the depth.

**Simulate:** the lag of what bends, fish holding their place. **Fake:** eddies, veils of sand, and the slow swelling of soft corals (one number that follows the current).

## 6. Who lives where: homes the landscape must offer
| Home | What is known [X] | For the tool [O] |
|---|---|---|
| Hole | safest when just wider than the fish ([Hixon and Beets 1993](https://esajournals.onlinelibrary.wiley.com/doi/10.2307/2937124)); large fish use crevices at least 10 cm high ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7272040/)) | record mouth width, height, depth, light |
| Roof | big fish choose tables with a dark roof more than 20 cm above ground ([Kerry and Bellwood](https://www.sciencedirect.com/science/article/abs/pii/S0025326X17307075)) | tables and ledges count as roofs |
| Branch stand | damselfish stay 0.5 to 1 m above the bottom and flee into it; at most 3 to 4 m away ([study](https://www.researchgate.net/publication/283635865)) | gap between branches, shelter value |
| Cleaning station | about 1 m², at least 4 to 5 m apart ([study](https://www.researchgate.net/publication/227601851)) | a visible head or dome, open around it |
| Anemone | one pair and 0 to 4 young; more on larger anemones ([study](https://peerj.com/articles/5841/)) | radius of the disc |
| Sand near reef | garden eels hide in burrows, straight in slow water, bent in fast (see `currents.md`) | grain, slope, current |
| Crevice | giant moray to 3 m long, 1 to 50 m deep [W] | long and dark, more than one exit |
| Fan or whip | pygmy seahorses on *Annella* at 22 to 24 m ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3131065/)) | stands across the current |

Not found: sizes of day shelters for soldierfish and sweepers, burrows of gobies, holes measured in Thailand.

### What it means for the tool
- The landscape gives out a **list of homes**: place, kind, mouth, depth, light, shelter, distance to open water. The animals choose from it. They never look at the mesh. The same list serves a cave, a wreck or a kelp forest.
- With few holes, few hiding fish: on test reefs holes were scarce up to 12 per reef, not from 12 to 24 [X] (Hixon and Beets 1993).

**Simulate:** the choice of home, once at the start. **Fake:** all fish that are not near a home the diver can see.

## Still open
1. Read in full: flow framework, Torres-Pulliza, Llabrés, Schmidt, Ménard. Most looked open; the sites must be reachable first.
2. Cover by form and depth in Thailand; sand grain sizes; water clarity measured with instruments.
3. Movement of fans, soft corals and anemones: film them and measure.
4. Plate thickness, table width and stalk height.
