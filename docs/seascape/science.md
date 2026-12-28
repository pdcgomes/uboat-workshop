# How a reef is made: numbers and rules for the seascape workshop

First place: a tropical reef in Thailand. Rule: fake what we can, simulate what we must. The judge is the eye of someone who has dived there.

**How far to trust this.** Marks show where each statement comes from.
- **[R]** a paper read in full. **[C]** program code or data that was opened and read. **[W]** an encyclopedia page that was opened.
- **[X]** only a search extract of the paper. Good enough to start with. Check it against the paper before it becomes a test.
- **[O]** our own calculation or estimate, not a published fact.

Numbers per growth form are in `forms.json`. There `null` means "not found".

## 1. The shape of a reef
### What is known
**Similan has two reefs, not one.** The sheltered east sides have a true reef framework. The west sides, open to swell and internal waves, have corals scattered on rock and hardly any framework [R] ([Schmidt and others 2012, PLOS](https://pmc.ncbi.nlm.nih.gov/articles/PMC3509138/)). Height of the framework at 15 m, read by eye from a figure there: 0.55 to 0.9 m in the east, 0.25 to 0.45 m in the west (at Miang 0.65 and 0.3). The south-west monsoon (May to October) shapes the shallow part, internal waves (strongest November to April) the deeper part [R]. In the west big boulders reach down to about 15 m, then come rubble and coarse sand. In the east, reef and fine sand reach about 30 m [X] ([Schmidt and others 2012, MEPS](https://epic2-clone.awi.de/32407/1/Schmidtetal_2012_MEPS.pdf)).

**Other Thai shapes.** Surin and Similan reefs mostly end near 15 m, in large eastern bays near 30 m [X] ([Phongsuwan and others](https://www.sciencedirect.com/science/article/abs/pii/S0967064513000726)).
- South-east Phuket: flats up to 300 m wide, then a front only 2 to 5 m wide, down to mud a few metres deep. Such reefs move outward when big *Porites* split and topple [X] ([Phuket study](https://www.dmcr.go.th/ckeditor/upload/files/id138/full%20paper/2019_Vol.76%20brown%2025%2039.pdf)).
- Gulf: flats 0.5 to 1.5 m deep, *Porites lutea* most common [X] ([Gulf study](https://ph02.tci-thaijo.org/index.php/RIST/article/download/241814/165512/850871)).
- Richelieu Rock: a limestone pinnacle, from 30 to 35 m up to just below the surface [W] ([Surin islands](https://en.wikipedia.org/wiki/Mu_Ko_Surin_National_Park)).

**Zones for the Indo-Pacific** [X]: crest 0 to 5 m, upper slope 5 to 10, middle 10 to 30, lower slope or wall 30 to 40 ([NOAA](https://repository.library.noaa.gov/view/noaa/66647/noaa_66647_DS1.pdf)). A reef slope is usually 20 to 45 degrees steep ([Reef Cover](https://reefresilience.org/wp-content/uploads/REEF-COVER-CLASS-DEFINITIONS.pdf)).

**Spurs and grooves** are 0.5 to 10 m high and 5 to 150 m apart, with grooves 1 to 100 m wide, from 0 to 30 m deep [X] ([Rogers and others 2013](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/jgrc.20225)). At Molokai they grow from 0.7 m high at 5 m depth to 1.6 m at 15 m [X] ([Storlazzi and others](https://www.usgs.gov/publications/quantitative-morphology-a-fringing-reef-tract-high-resolution-laser-bathymetry)). We found no evidence of them in Thailand.

**Holes** [R] ([Ménard and others 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3380059/)). 30 plots on two reefs in Barbados, openings from 3 cm.
- 0.6 to 8.2 shelters per m², 3.8 on average, more where the reef is rougher. Median volume 0.9 litres for holes, 2.2 for overhangs; from 0.04 litres to 4 m³.
- Volume follows the mouth: log10 V = 0.553 + 2.252 · log10 D, with V in cm³ and D in cm. So a 5 cm mouth means 0.13 litres, 10 cm 0.64, 20 cm 3.0, 30 cm 7.6.

**A rule that draws whole reefs** [R] ([Blakeway and Hamblin 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4499466/)). A grid of 1 m cells, a few seeds (0.25 % of the cells), and growth of 1 m a step up to sea level. Each cell grows at random, more likely when its neighbours are higher. One more rule: no cell may stand more than a set height above any neighbour.
- Limit 2 m: a net of ridges and round hollows with slopes of 45°, like staghorn reefs in Western Australia.
- Limit 4 m, or none: separate round knolls with sides of about 65°.
- The real staghorn slopes there are 37 ± 6°. Domes and crusts at the top make upright or overhanging walls, 2 to 8 m high.

### Roughness: three numbers, one formula
Relief H, rugosity R (true surface over flat surface) and fractal dimension D hang together. R² − 1 = H² · (L/L0)^(2D−6) / (2·L0²), for a patch of side L measured in steps of L0 [C] ([habtools](https://github.com/jmadinlab/habtools)). The paper behind it says the three explain 98 % of the differences between reef surfaces [X] ([Torres-Pulliza and others 2020](https://doi.org/10.1038/s41559-020-1281-8)).

We measured the 8 × 8 m reef in that package, from the Great Barrier Reef [O, from open data]:

| Measured with steps of | 1 cm | 3 cm | 6 cm | 12 cm | 25 cm | 50 cm |
|---|---|---|---|---|---|---|
| Rugosity | 1.99 | 1.79 | 1.62 | 1.42 | 1.24 | 1.12 |

| Window | 6 cm | 24 cm | 1 m | 2 m | 4 m | 8 m |
|---|---|---|---|---|---|---|
| Mean relief inside it | 0.06 m | 0.25 | 0.66 | 0.91 | 1.16 | 1.37 |

- Slope at 1 cm steps: half the surface is steeper than 37°, a tenth is steeper than 70°. Sixteen patches of 2 × 2 m: relief 0.52 to 1.37 m (median 0.99), rugosity at 6 cm 1.27 to 2.06 (1.58), D 2.12 to 2.31 (2.22).
- With our way of measuring D the formula gave only 0.77 of the measured rugosity. It is a guide, not an identity. A height map also has no overhangs, so the real reef is rougher.

### What it means for the tool
- The grid rule above is a cheap engine for patch reefs and lagoons: one number changes the whole landscape. For a Thai slope, use it on top of the profile [O].
- A place is a **profile** (depth against distance from shore) plus a **base rock** (granite, limestone, *Porites* framework, sand) plus H and D for each zone. One island gives two dives.
- Always store rugosity with its step size. Holes must be real gaps between solids. A height map cannot make them. Stack boulders and domes, and record the gaps.

**Simulate:** nothing at run time. Work out once: profile, boulder piling, toppled *Porites*, sand settling in the low places.
**Fake:** roughness below 10 cm as displacement and normal maps; spurs and grooves, where wanted, as a wave pattern with noise.
**Open models:** [Réunion fore reef](https://zenodo.org/records/10040278), [Galápagos](https://zenodo.org/records/14914807) and [single coral colonies](https://zenodo.org/records/23674764), all CC BY 4.0 [X]. Not downloaded; look at the licence page first. Avoid [Reefs4D](https://zenodo.org/records/14616671): non-commercial.

## 2. What covers it
### What is known
**Ko Miang, Similan, February and March 2008** [R] ([Jantzen and others 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843706/)):

| Site | Sand | Turf | Live coral | Mean current | Light at noon | Daily temperature swing |
|---|---|---|---|---|---|---|
| East, 7 m | 59 % | 17 % | 19 % | 9.3 cm/s | 103 | 1.0 °C |
| East, 20 m | 31 | 19 | 40 | 7.5 | 36 | 1.5 |
| West, 7 m | 6 | 49 | 27 | 9.2 | 76 | 2.4 |
| West, 20 m | 43 | 50 | 6 | 7.6 | 24 | 3.9 |

Granite shows most in the shallow west, not at all in the east. *Porites lutea* is the most common coral. In the east the most coral is at 20 m, not at 7. Other places [X unless marked]:

| Place | Cover |
|---|---|
| Similan, share of all coral | *Acropora* 28.6 % west, 11.5 % east ([Schmidt and others 2012](https://www.int-res.com/abstracts/meps/v456/meps09682)) |
| Surin | live coral 42.9 % (1989), 35.3 % (1998), 10.7 % after the bleaching of 2010 ([Phongsuwan and others](https://www.sciencedirect.com/science/article/abs/pii/S0967064513000726)) |
| Koh Phangan, 4 to 6 m, 2014 to 2022 [R] | seabed: hard coral 37 to 55 %, turf 52 to 29 %, sand and rubble 9 %. Share of the living coral: domes 84 to 70 %, plates 7 to 28 %, branching 9 to 2 % ([reef recovery study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10640840/), which also gives Phuket 9 to 58 % from 1997 to 2019, Racha Yai 18 to 25 % from 2013 to 2019) |
| Koh Tao, 2014, share of hard coral | *Porites* 16.6 %, *Fungia* 13.7 % ([monitoring study](https://www.scesap.org/ce_archive/ce2017/scott2017a.pdf)) |
| Soft corals, Thailand | up to 34.4 % at some places; leather corals rule the Gulf, *Dendronephthya* and kin the Andaman ([Chanmethakul and others 2010](https://zoolstud.sinica.edu.tw/issue.php?id=1170)) |

**Sizes.** Maldives, 1,966 colonies at 5 and 10 m [R] ([Pisapia and others 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5046149/)), read by eye from a figure: 47 % of the tables and about 30 % of the staghorn have more than 1 m² of living surface. Of the *Porites* domes a third, and of the *Pocillopora* 40 %, are under 25 cm wide. The size did not depend on the depth.

**Form follows depth.**
- *Porites* domes flatten and become plates by about 29 m in one case [X] ([Corals of the World](https://www.coralsoftheworld.org/page/mesophotic/)).
- Staghorn is compact in the shallows and open deeper down [X]. *Pocillopora* has thicker, closer branches in strong flow [R] ([Singapore study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5345112/)).
- Fans and whips: *Annella mollis* at 12 to 18 m, *Cirrhipathes* from 15 m [W].

**Who wins** [X]. *Acropora* wins by shading, and loses when it touches. *Platygyra* defends a strip about 4 cm wide with long stinging tentacles; beyond a 3 cm gap few fights were seen ([study](https://scispace.com/pdf/sweeper-tentacles-of-the-brain-coral-platygyra-daedalea-3lf0intq7r.pdf)). So neighbours keep a bare seam of a few centimetres. Such seams make a reef look grown rather than placed.

**Rubble** [X]. Pieces of 4 to 39 cm. Half move at 0.30 m/s, 90 % at about 0.43 to 0.55 m/s. At 0.4 m/s less than 7 % of interlocked rubble moves ([Kenyon and others 2023](https://bg.copernicus.org/articles/20/4339/2023/)).

### Sixteen forms
Staghorn, bushy clump, table, massive dome, brain, column, encrusting, plate, mushroom, leather, soft coral tree, sea fan, whip, barrel sponge, host anemone, giant clam. We think these give most of what a diver sees; no source for a share of 90 % was found [O].

### What it means for the tool
- **Cover is an input, forms are the output.** For each zone: share of hard coral, soft coral, turf and pink crust, rubble, sand; then a mix of forms.
- **Turf needs as much care as coral.** It covered 29 to 52 % at Koh Phangan and half of the west side at Ko Miang. It is under 1 cm high [R].
- A slider "year" (before or after bleaching) is cheap and true to Thailand.
- Place big colonies first, then smaller ones, each with its seam. Mix many small ones with a few very large ones. Then fans and whips across the current. Then crusts and turf as paint on what is left.

**Simulate:** a simple contest for space, worked out once. **Fake:** everything under about 5 cm, as paint.

## 3. Growth as an algorithm
### What is known
**One rule makes most stony forms** [R, C] ([Llabrés and others 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11463216/), [code](https://github.com/evallabres/coral_colony_simulations)). Start with a small patch of triangles. In each step a point moves outward along its normal, but only if the normal's angle lies in a set window. Long edges are split, points too close are merged. New branches start at a set spacing and angle.

| Form | Window (0 = sideways, 1 = straight up) | More |
|---|---|---|
| Massive dome | 0 to 1 | |
| Encrusting | 0 to 0.72 … 0.90 | |
| Bushy, lumpy | 0.01 to 1 | hollows stop growing |
| Column | 0.375 to 1 | normals above about 34° |
| Branching | 0.375 to 1 | a new branch every 4 cm; angle 30, 60 or 80° in the code |
| Table | 0.30 to 1 for 3 years, then 0 to 0.24 | first the stalk, then only sideways |

- Steps: 10 mm of growth a year, 0.1 year a step, points about 7 mm apart. A branching colony is 32 cm tall after 32 years. Real rates it cites: branching and tables 12 mm a year, domes 7, columns 8.
- Limits the paper names: no open bushy colonies with clear branches, no check for branches that meet, no chance. The code has no light and no flow. The repository has no licence: use the idea, do not copy the code.
- A later study measured *Acropora* branches 8.7 mm apart at 66 ± 12°, and says the rule is weaker for tables and complex branching [X] ([2026](https://royalsocietypublishing.org/rsos/article/13/11/261359/484311/Intrinsic-modular-growth-rules-predict-key)).
- Branching can also arise without any rule for it, because polyps fan out on a bump [X] ([Merks and others 2004](https://pubmed.ncbi.nlm.nih.gov/15178203/)). Simulated colonies come out too regular next to real ones [X] ([comparison with *Madracis*](https://ir.cwi.nl/pub/17343/17343A.pdf)). Add noise on purpose.

**Recipes used for pictures** [C] ([Infinigen, BSD-3](https://github.com/princeton-vl/infinigen)). Tuned by eye. Brain: Gray-Scott pattern on the mesh, feed 0.055, kill 0.0623, 1,000 steps. Honeycomb: 0.070 and 0.0613. Leather and plates: a sheet whose rim grows faster than its middle, until it buckles. Sea fan: shortest paths over a random disc mesh to 5 roots; a branch thickens with the logarithm of the twigs it carries.

### Smallest rule per form, and how to check it
| Form | Rule | Check |
|---|---|---|
| Staghorn | tips advance, side branches | branches 10 to 20 mm thick [X] |
| Bushy | window with hollows | branches 1 to 2 cm, clumps to 30 cm [W]; gaps 3 to 4 branch widths, double in open species [R] ([flow study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7540866/)) |
| Table | stalk, then sideways, then a lawn of twigs | twigs 2.5 to 5 mm thick, 5 to 25 mm long [X] |
| Massive | grow everywhere, noise, flat top at low tide | height is 0.82 ± 0.17 of the width [X] ([245 colonies](https://www.sciencedirect.com/science/article/abs/pii/S0022098199001689)) |
| Brain | dome plus Gray-Scott | valleys about 5 mm (*Platygyra*), 3 to 4 mm (*Leptoria*) [X] |
| Column | window 0.375 | 3 to 5 cm thick, up to 20 cm tall [W] |
| Leather | rim growth | up to 80 cm wide, 40 cm high [X] |
| Fan | shortest paths in a plane | 30 to 100 cm (only fans with seahorses) [R] ([host study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3131065/)); gaps 1.3 to 4 branch widths [R] ([fan model](https://pmc.ncbi.nlm.nih.gov/articles/PMC10038146/)) |
| Mushroom, clam, barrel, anemone, whip | one shaped mesh each | sizes in `forms.json` |

**Speed and age.**
- Table *Acropora*: the **radius** grows 5.6 ± 1.8 cm a year, so the width 11. Other studies: 1.1 to 10.5 cm. The height does not change, the stalk gets thicker. Holes in the plate close. Dead tables lose half their volume in a year [R] ([Ferrari and others 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5711843/)). So a 2 m table is about 18 years old [O].
- One *Porites*, 10.4 m wide and 5.3 m high, grows 1.2 cm a year and is 421 to 438 years old. 70 % is alive; the dead top carries other corals [R] ([Goolboodi study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8376919/)).
- Shape sets the speed: domes slow down to a steady rate, thin plates speed up as they widen, branches stay even [R] ([Kahng and others 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10909345/)).
- Storms break the ground under a table, not the coral [R] ([storm model](https://pmc.ncbi.nlm.nih.gov/articles/PMC3464260/)). So a fallen table should lie whole, with a piece of reef at its foot [O].

### What it means for the tool
- One growth engine with a card per species: window, branch spacing, angle, noise, age. Fans and sheets need two more small engines.
- Grow in advance: a few colonies per form and age, at three levels of detail. Turn, scale and tint them in the scene.
- Let light bend the window (less light, more sideways) and flow set the branch thickness. Our addition, not in the code [O].

**Simulate:** the growth, once, before the dive. **Fake:** polyps, cups and pores as textures scaled by the card.

## 4. Colour, surface, light
### What is known
**Water.** The table of water types by Jerlov gives the loss per metre [C] ([package jerlov](https://pypi.org/project/jerlov/)). From the light at 7 and 20 m at Ko Miang we get a loss of 0.08 per metre in the east and 0.09 in the west [O, from the table in part 2]. That is close to type II. Loggers with a rough calibration, one season: use II as the start, IB for a very clear day, III near Phuket [O]. Sight is about 20 m at Surin and Similan [X].

Light left at 5 / 10 / 20 m, in % [O, from that table]:

| Water | blue 475 nm | green 550 | orange 600 | red 650 |
|---|---|---|---|---|
| IB, clear | 85 / 72 / 52 | 70 / 49 / 24 | 29 / 9 / 0.7 | 15 / 2.4 / 0.1 |
| II | 73 / 54 / 29 | 64 / 41 / 17 | 27 / 7 / 0.6 | 14 / 1.8 / 0 |
| III, murky | 56 / 31 / 10 | 55 / 30 / 9 | 23 / 5 / 0.3 | 11 / 1.2 / 0 |

- A white slate in type IB, linear screen values: 0.34 / 0.82 / 0.91 at 3 m, 0.13 / 0.72 / 0.86 at 5 m, 0 / 0.51 / 0.72 at 10 m.
- An average brown coral looks about `#856f3e` in white light, `#476641` at 5 m, `#195d43` at 10 m, `#004f44` at 20 m, each brightened as an eye or camera would.

**Coral.** From 5,199 spectra there are two basic kinds, brown and blue. Coral is dark: about 2.5 % of blue light comes back, about 8 % of green to orange, far more only in deep red [X] ([Hochberg and others 2004](https://link.springer.com/article/10.1007/s00338-003-0350-1)). Open spectra: [Heron Reef, CC BY](https://doi.pangaea.de/10.1594/PANGAEA.804589).

**Glow** [R] ([Zawada and Mazel 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC3903367/), Caribbean). Peaks at 486 (cyan), 515 (green), 575 (orange) and 685 nm (red, from the algae inside). The green one moves between 500 and 520. Green is the most common, orange the rarest. Soft corals show only the red one; clean sand hardly glows. It can explain a red or orange spot in deep water, where no red daylight is left [O].

**Polyps.** *Porites* and *Pocillopora* relatives show them by day and night. *Favia favus* opens after sunset and closes at dawn [X] ([Levy and others](https://jeb.biologists.org/content/206/22/4041)).

### What it means for the tool
- Store colours as they are in white light. Let the water remove the red. Never paint "underwater" colours. Red returns only by a lamp close by, or by glow.
- Most coral is brown, olive and tan. Bright colours are accents. This is the most common mistake in reefs made for screens [O].
- Detail by distance [O]: at 0.3 m polyps and cups; at 1 m valleys, warts, twigs; at 5 m shape, tint and pale growing edges.

**Simulate:** loss by colour over the whole path, sun to coral to eye. **Fake:** glow as a small added colour; polyps as a texture that swells at night.

## 5. Moving water
### What is known
**Flow through a stand of coral** [R] ([Pomeroy and others 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9847983/)).

β = speed above / mean speed inside = 1 + 6 · √α, with α = (λ/φ) · (1 − h/H)

- λ: frontal area of all coral surfaces per area of ground, every branch counted. φ: share of open water in the stand. h: coral height. H: water depth. The drag coefficient is set to 1.
- The 6 is the fit in their figure 6. It explains 70 % of the spread, 86 % without tables. Measured β: 1.4 to 5.3. The speed itself does not matter.
- λ/φ grows with cover. Our fit to their figure 7: cover × 1.6 for branching, × 0.68 for domes, × 0.235 for tables [O]. In a mixed reef, add the parts.

| Example [O] | λ/φ | β | Left inside | If 0.30 m/s above |
|---|---|---|---|---|
| Branching 30 %, 0.5 m high, 10 m deep | 0.48 | 5.0 | 20 % | 0.06 m/s |
| Domes 20 %, 1 m high, 10 m deep | 0.14 | 3.1 | 32 % | 0.10 |
| Tables 30 %, 0.5 m high, 10 m deep | 0.07 | 2.6 | 39 % (their own runs: 31 %) | 0.12 |
| Branching 10, domes 15, tables 10 % | 0.29 | 4.1 | 24 % | 0.07 |

- Limits: a steady current, model colonies of 3 to 6 cm in shallow model water, one form at a time. It gives a mean, not the eddies.
- Inside one bushy colony: 38 % of the speed in the middle, 65 % at the back. In an open one it falls evenly from top to bottom [R] ([flow study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7540866/)). Swell reaches deeper between corals than a steady current does [X] ([Lowe and others 2005](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2004JC002788)). So the numbers above are probably too low for swell [O].

**Speeds at Similan.** Mean currents at Ko Miang are 7.5 to 9.3 cm/s, much the same on both sides [R, table in part 2]. Internal waves come from November to April. They drop the temperature by up to 10 °C within minutes, bring green cold water, and show as ripples on the surface [R] ([Jantzen](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843706/), [Schmidt](https://pmc.ncbi.nlm.nih.gov/articles/PMC3509138/)). Currents in the west reach 1.33 m/s; the depth is not given [X] ([thesis](https://digital.car.chula.ac.th/chulaetd/58748/)).

**Swell at the bottom** [O, linear wave theory]: speed in m/s, and how far the water travels to and fro.

| Swell | 5 m | 10 m | 20 m | 30 m |
|---|---|---|---|---|
| 0.5 m high, 8 s | 0.31, 0.80 m | 0.20, 0.50 m | 0.10, 0.26 m | 0.06, 0.14 m |
| 1 m, 8 s | 0.63 | 0.39 | 0.20, 0.52 m | 0.11 |
| 2.5 m, 10 s | 1.63 | 1.07 | 0.64 | 0.43 |

**When sand moves** [O]. Threshold after Soulsby ([lecture sheet](https://personalpages.manchester.ac.uk/staff/david.d.apsley/lectures/hydraulics3/SedimentAnswers.pdf)). The friction rule for waves is confirmed [R] ([Riazi and others 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7290030/)). The creep values under swell fit extracts of 14 to 26 cm/s [X].

| Grain | Creeps: swell of 8 s | Creeps: current 1 m up | In veils: swell, rippled bed | In veils: current, rippled bed |
|---|---|---|---|---|
| 0.125 mm | 0.18 m/s | 0.32 | as soon as it moves | as soon as it moves |
| 0.25 mm | 0.16 | 0.33 | 0.32 | 0.55 |
| 0.5 mm | 0.17 | 0.39 | 0.61 | 1.08 |
| 1 mm | 0.22 | 0.53 | 1.03 | 1.74 |

- **Grains at Ko Miang** [R]: medium sand is the largest part, 36 to 47 % everywhere. Fine sand is 25 % in the east, coarse sand 34 to 41 % in the west. 73 to 87 % is lime. On Tachai, Bon and Similan the west is coarser too.
- Quartz rules are within 5 % for the fall of 0.3 to 1.5 mm grains, but give about 20 % too much creeping sand [R]. Fall speed of lime sand by the formula of Riazi and others [O]: 0.7 cm/s for 0.125 mm, 2.6 for 0.25, 6.1 for 0.5, 11 for 1 mm. So a puff of medium sand, 20 cm high, is down again in 3 to 8 seconds. Only fine sand drifts.

**What bends.**
- Sea plume *Antillogorgia* [R in part] ([study](https://arxiv.org/abs/2009.11764)): the whole colony follows the waves, about 0.4 Hz there. Its 2 mm branches also tremble at 7 to 9 Hz when the water runs at 10 cm/s. Branches of 1 cm stay straight, those of 5 to 8 cm bend.
- Sea fans: drag grows with speed, not with its square; the foot is stiff, the rim soft [X] ([1](https://meetings-archive.aps.org/dfd/2015/r40/8/), [2](https://www.int-res.com/articles/meps/67/m067p189.pdf)). Three from Taiwan feed best near 8 cm/s [R] ([fan model](https://pmc.ncbi.nlm.nih.gov/articles/PMC10038146/)). About one in ten is torn, one in five after a hurricane [R] ([Edmunds 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7666550/), Caribbean).
- Garden eels: feed well at 10 to 20 cm/s, 30 % less at 25, and hide above 30 to 35. The stronger the flow, the shorter and more bent they stand [R] ([flume study](https://pmc.ncbi.nlm.nih.gov/articles/PMC9124482/)).
- Pulsing *Xenia*: one beat every 1.9 s, day and night [R in part] ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12377810/)). *Dendronephthya*: feeds at 10 to 25 cm/s [X] ([report](https://reefs.com/magazine/experimental-aquaculture-of-dendronephthya-corals/)). A related species swells to 3.6 times its size with the current, and later than it [X] ([study](https://link.springer.com/article/10.1007/s00227-015-2732-7)).
- **No natural frequency was found for fans, soft corals or anemones.** Any value in the tool is a guess until someone films them.

**Fish in the lee.** Behind or inside a hole, 0 to 60 cm/s became 0 to 12 [X] ([Johansen and others](https://www.int-res.com/abstracts/meps/v360/meps07482)). Most small damselfish live where it stays under 21 cm/s [X] ([study](https://doi.org/10.3390/d11110219)). *Chromis viridis* does best at 17 to 29 cm/s and feeds less at 30. On its home reef the mean was 14 cm/s, with swell to and fro. It never stood over the sand close by [R] ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12579945/)).

### What it means for the tool
- One water formula per place. The tool adds up the frontal area of the corals it placed, applies the formula per patch, and bakes a **shelter map**: 1 in the open, 0.2 in branching stands, 0.3 to 0.4 among domes and tables. Animals, fans and sand all read it.
- The mean current at Ko Miang moves no sand. Swell does, and strong internal waves may. With 0.5 m of swell, fine sand creeps at 10 m but not at 20 m. So ripples and drifting grains mark the depth.
- Let fans and soft corals follow the swell directly, with a small fast tremble on the thin branches. That needs no natural frequency [O].

**Simulate:** the lag of what bends, fish holding their place. **Fake:** eddies, veils of sand, and the slow swelling of soft corals (one number that follows the current).

## 6. Who lives where: homes the landscape must offer
| Home | What is known [X unless marked] | For the tool [O] |
|---|---|---|
| Hole | Barbados [R]: 44 % in use by day; 0.22 of the holes of 0.1 litres, all of those of 100 litres. Damselfish, cardinalfish, soldierfish, grunts and groupers; almost never parrotfish, wrasses or surgeonfish ([Ménard](https://pmc.ncbi.nlm.nih.gov/articles/PMC3380059/)). On test reefs safest when just wider than the fish ([Hixon and Beets 1993](https://esajournals.onlinelibrary.wiley.com/doi/10.2307/2937124)) | record mouth width, height, depth, light |
| Roof | big fish choose tables with a dark roof more than 20 cm above ground ([Kerry and Bellwood](https://www.sciencedirect.com/science/article/abs/pii/S0025326X17307075)) | tables and ledges count as roofs |
| Branch stand | damselfish stay 0.5 to 1 m above the bottom and flee into it; at most 3 to 4 m away ([study](https://www.researchgate.net/publication/283635865)) | gap between branches, shelter value |
| Cleaning station | about 1 m², at least 4 to 5 m apart ([study](https://www.researchgate.net/publication/227601851)) | a visible head or dome, open around it |
| Anemone | clownfish live 2 to 5 together, mostly 3; a larger anemone holds a larger first fish: about 5 cm long on a disc of 20 cm, 7 cm on 50 cm (we took the disc as flat) [R] ([98 anemones](https://pmc.ncbi.nlm.nih.gov/articles/PMC6225843/)) | radius of the disc |
| Sand near reef | garden eels, 18 to 30 cm long, where the current is 10 to 20 cm/s [R] (part 5) | grain, slope, current |
| Barrel sponge | 2 to 9 per 100 m² where healthy, at 4 to 6 m; most hold 1 to 10 litres of sponge, few over 100 [R] ([Gulf of Thailand](https://pmc.ncbi.nlm.nih.gov/articles/PMC10722979/)) | a landmark, spaced wide |
| Crevice | giant moray to 3 m long, 1 to 50 m deep [W] | long and dark, more than one exit |
| Fan or whip | 1 to 6 pygmy seahorses on one fan: *Annella* at 20 to 24 m, *Muricella* at 12 to 25 m [R] ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3131065/)) | stands across the current |

### What it means for the tool
- The landscape gives out a **list of homes**: place, kind, mouth, depth, light, shelter, distance to open water. The animals choose from it. They never look at the mesh. The same list serves a cave, a wreck or a kelp forest.
- **Holes set the number of hiding fish**: 0.62 fish per hole, up to about 4 per m². A quarter of the holes, the largest, hold half of the fish [R] (Ménard). So a few big holes matter more than many small ones.
- Plant-eating fish follow the area of turf, not roughness or holes [R] ([Orpheus Island](https://pmc.ncbi.nlm.nih.gov/articles/PMC7272040/)). Put the parrotfish over the turf.

**Simulate:** the choice of home, once at the start. **Fake:** all fish that are not near a home the diver can see.

## Still open
1. Not reachable: the 2026 paper on modular growth, Kenyon on rubble, Torres-Pulliza on roughness, the Thai soft coral survey. Their numbers are extracts.
2. Cover by form **and** depth in the Andaman. Only live coral, turf and sand by depth were found, for one island.
3. How fans, soft corals and anemones move: film them and measure.
4. Plate thickness and stalk height of tables, sizes of the Thai soft corals. Holes in Thailand, day shelters of soldierfish and sweepers, burrows of gobies.
5. Threshold speed of real reef sand. Water clarity from an instrument made for it. The valley pattern of brain corals: no paper with a fitted model. The pattern is tuned by eye.
