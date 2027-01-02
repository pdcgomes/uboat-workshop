# One air system: the study

In progress. Marks: **[R]** measured, read in a search extract of the paper (the papers themselves could not be opened from here); **[M]** known from the literature, recalled, not checked against the paper; **[E]** own estimate. The formulas are in `air/src/nature.js`; `node air/tools/table.mjs` prints the table.

## (a) Nature in numbers

**When does a falling stream drag air under?** From an impact speed of about 1 m/s. For three sizes of round jet the eye saw the start between .74 and 1.58 m/s, the same in fresh and in sea water [R, [Chanson, Aoki, Hoque 2002](https://core.ac.uk/download/14981111.pdf)]. That is a fall of only 3 to 13 cm. What decides besides speed is how rough the stream is: without disturbances no air went under at all in one test [R, [Relph](https://megrad.umd.edu/wp-content/uploads/sites/4/2025/02/relph-abstract-1.pdf)], and the air grows with speed times roughness once the fall is over 20 widths of the stream [R, [Redor and others 2025](https://arxiv.org/abs/2411.05426)]. Review: [Kiger and Duncan 2012](https://data-ww3.ifremer.fr/BIB/Kiger_Duncan_ARFM2012.pdf).

**How much?** Air / water = .04 Fr^.28 (fall / width)^.4, Fr = v²/(g · width), after Bin 1993 [M: form and numbers recalled, could not be confirmed]. Held at 1.5 [E]. Sea water takes less than fresh [R, [2006](https://bioone.org/journals/journal-of-coastal-research/volume-2006/issue-223/03-0112.1/Bubble-Entrainment-and-Dispersion-in-Plunging-Jet-Flows--Freshwater/10.2112/03-0112.1.full)]; by a quarter [E]. Others found the opposite in breaking waves, so the size of this step is open.

**How deep?** The stream goes on under water as a cone of 12.5 degrees on each side; for thin jets the cloud ends where the water is no faster than a bubble rises: depth = v · width / (2 tan 12.5° · rise) [R, [Clanet and Lasheras 1997](https://researchportal.ip-paris.fr/en/publications/depth-of-penetration-of-bubbles-entrained-by-a-plunging-water-jet/)]. For thick jets that is too deep: the air in the cone holds it up. A balance of momentum and lift, nothing fitted, gives the depth [R, [Dev and others 2024](https://arxiv.org/abs/2311.17572)]. We use that balance. The stream's thickness counts far more than its height of fall: a higher fall brings speed, but also more air, which holds the cloud up.

| flow | fall | speed | width | air / water | air | depth | width of cloud |
|---|---|---|---|---|---|---|---|
| drips, .02 l/s | 1 m | 4.5 m/s | 2 mm, torn | .6 | .01 l/s | 9 cm | 4 cm |
| thread, .2 l/s | 1 m | 4.5 | 8 mm | .9 | .17 | 20 cm | 10 cm |
| rope, 1 l/s | .2 m | 2.0 | 25 mm | .12 | .12 | 34 cm | 17 cm |
| rope, 1 l/s | 1 m | 4.5 | 17 mm | .56 | .56 | 38 cm | 18 cm |
| rope, 1 l/s | 3 m | 7.7 | 13 mm | 1.0 | 1.0 | 45 cm | 21 cm |
| thick, 4 l/s | 2 m | 6.3 | 28 mm | .64 | 2.6 | 69 cm | 33 cm |
| thick, 10 l/s | 2 m | 6.3 | 45 mm | .47 | 4.7 | 1.0 m | 49 cm |

**Does the stream hold together?** It tears after about 13 · width · √We (We = ρ v² width / surface tension) [R for the form, [jet study](https://arxiv.org/pdf/2505.12205)]: a drip-thin stream after 10 to 30 cm, a rope after more than our 3 m, though its skin gets rough. Torn water still drags air under, 40 % less [E].

**Single drops.** Four ways are known: no bubble, one regular bubble in a narrow range of size and speed, irregular ones with a splash, and one large one [R, [Pumphrey and Elmore 1990](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/entrainment-of-bubbles-by-drop-impacts/5F9ABA43C5004DBBE558B4DB41C17D56)]. A drip from steel is 4 to 6 mm wide and from .3 m up lies in the irregular range: two drops in three leave nothing, one leaves 1 to 5 bubbles of .5 to 4 mm [E].

**Sizes.** Number falls as d^-1.5 up to some 2 mm across, then as d^-3.3 [R, [Deane and Stokes 2002](https://www.nature.com/articles/nature00967)]. In sea water the eye mostly sees bubbles under .5 to 1 mm beneath a jet [R, Chanson 2002]; most of the *volume* is in those of 1.5 to 5 mm.

**How long do they stay?** Rise in still water: .1 mm .5 cm/s, .3 mm 5 cm/s, 1 mm 18 cm/s, 2 to 8 mm 23 to 24 cm/s [M, usual laws, coded in `rise()`]. So from 40 cm the white is gone in 2 s after the stream stops, .3 mm stay 8 s, the haze of .1 mm more than a minute. Fine bubbles in ships' wakes were heard for 7.5 minutes [R, [Trevorrow and others 1994](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/36520485)].

**Foam.** 552 whitecaps: gone to 1/e in .2 to 10.4 s, means of 1.4 to 4.8 s from day to day, longer for larger patches [R, [Callaghan and others 2012](https://data-ww3.ifremer.fr/BIB/Callaghan_etal_JGR2012.pdf)]. A bubble raft alone: about .7 s in clean water [R, a scaling only], twice as long with natural films [R]. We take a mean of 1 to 3 s by size [E]. Foam in balance = air per second × life: 1 l/s as one layer of 4 mm balls covers .37 m² per second, so about .8 m² in all [E].

**The other places.** Little of this is measured.

| place | what is known | what we take |
|---|---|---|
| bow or side plunging in the swell | the falling sheet splits into single jets, each with its own cloud; cloud and share of air grow downstream [R, [Waniewski 1999](https://thesis.caltech.edu/1559/)]. In breakers the share reaches 24 to 30 % [R, [Lamarre and Melville](https://airsea.ucsd.edu/wp-content/uploads/sites/10/2019/06/1994_LAMARRE_MELVILLE-JOURNAL_OF_THE_ACOUSTICAL_SOCIETY_OF_AMERICA_vol_95.pdf)] | many jets in a row along the waterline, each with the law above; on top the air pocket the plate shuts in, half a hand thick, where the side goes down faster than 1 m/s [E]; depth 1 to 3 m [E] |
| vents, diving | nothing measured was found | a tank of 50 m³ empties in 30 to 60 s: about 1 m³ of free air a second, as spray above and as large bubbles below [E] |
| tanks blown | nothing found | overflow through the bottom slots at the end: 10 to 50 l gulps, caps of 20 to 60 cm, rise .7 to 1 m/s; law for caps .707 √(g d) [M] |
| screws near the surface | they draw air when loaded, shallow, and in a seaway [R, [study 2023](https://doaj.org/article/dc68f4c7f71141d8b6ede379700be230)]. Wakes were 7 to 12 m deep, up to 66 m wide [R, Trevorrow] | begins when the blade tip is less than about half a radius under [E]; fine bubbles of .1 to 1 mm, spun in the tip vortices |
| a whale falling back | humpbacks leave the water at 1.1 to 8.9 m/s [R, [Segre and others 2020](https://elifesciences.org/articles/51760)] | see NEXT.md |

## (b) What the boat does today

| place | file, function | what is missing |
|---|---|---|
| slots pour | `hullside.js` POUR_V / POUR_F: a sheet per slot, its flow from the level inside the casing (LINE, row 0) | ends at a height set by a pattern, not at the sea; it makes nothing there |
| foam under them | `wake.js` FOAM, term "slots pouring": white along the whole side by the head of water | no air, no height of fall, no single places; the foam does not know of any cloud |
| cloud under them | `motes.js` `plume`: 96 upright sheets turned to the camera, cut by running noise | **the sheet texture we do not want**; 1 to 3.6 m deep whatever the flow (nature: .2 to 1 m); does not rise, does not reach the surface; only while the eye is under water; fed by `seascene.js` `jets()`, which has its own rule for the flow, apart from the stream's |
| thrown water falling back | `hullside.js` SHEET, DROP; `wake.js` "sheets falling back" | foam at the right line, nothing beneath |
| bow, side in the swell | `wake.js` bow terms; `hullside.js` LINE row 1 | white and "churned" share (b) only |
| vents, screws | `seascene.js` `bubbles()`, `spray()`: 640 a second from 7 vents, 60 from the screws into `motes.js` (6000 points) | the same seven places on every boat, though `boats.js` lists the tanks; screws by speed, not by depth of the blades; blowing the tanks is only heard; rise .25 to .55 m/s by a rule of thumb; each ends at the surface without trace; large ones are noise discs |
| breaking crests | `breakers.js`, `ocean.js` SLOPE | nothing beneath |
| animals | `life/splash.js` STEP: 3 in 10 pieces that land go on as bubbles | the nearest to one truth; but what comes up is not what makes the foam |
| breath | branches `bubbles-in-progress`, `reef-in-progress` | the best bubbles we have (`plume.js` `ball()`, `crowd()`); played back, not caused |

So everywhere the white above and the air below are two effects with two clocks.

## (c) One module

**A source hands over** `{ at, dir, speed, width, water (m³/s), air (m³/s, or none: then the law above), sizes: [smallest, torn, largest], rough, body: { velocity, distance(x) } or none }` and changes them as it likes. Kinds (`stream`, `plate`, `vent`, `screw`, `mouth`, `fall`) only fill these in.

**What it does.** Air is carried by parcels of equal duty: place, speed, volume of air, bubble size. A parcel is moved by the source's own flow (the cone of (a), an upward flow where the air lifts the water, eddies as large as the cone is wide) plus its bubbles' rise. At the surface *the same parcel* becomes foam, moves with the surface water, and bursts after its time. Nothing is made at the surface that did not come up.

**What it returns.** `air.at(x)` share of air (light, sound, echo); a foam record for the sea's map: place, area, age; a surface record: push down where water falls in, lift where air comes up; for the sound: air per second by size, and each burst; for the books: air in, under, on the surface, burst.

**How it is drawn.** Three layers from the same parcels: *single bubbles* as points in space, each at its own depth, larger than some 6 pixels with mirror and bent light; the *white body*, thick where air is thick, shaded by how much air lies between it and the light; the *haze* of the smallest. No picture of a cloud anywhere.

| distance | below water | on the surface |
|---|---|---|
| to 4 m | parcels, each up to 24 bubbles, body at quarter size | single bubbles that ride, rings |
| 4 to 15 m | parcels with few bubbles, body | the sea's own foam pattern, fed from the foam record |
| 15 to 60 m | one soft body per source, size and strength from the law, no parcels | foam record only |
| beyond | nothing | foam record, averaged along the hull |

**Who wins.** Weight = air per second × size in the picture × (2 when it has just begun) . The best 6 get parcels, up to 6000 in all (High), 3000 (Medium), 1500 (Light); they share by the square root of their weight. A source that loses its parcels lets them live out; new air goes to the next level. So nothing pops.

**Budget on a phone** at 30 fps, out of 33 ms: computing 1.5 ms, points and body 2.5 ms, surface additions .5 ms. To be measured on the phone; here only the computing can be timed.

## (d) Order of work

1. Bench, one drain: a white cloud that hangs under the stream and comes up as foam around it. *First to be seen: turn the flow off; the white rises, reaches the surface, and the foam there lasts a little longer than the cloud.*
2. The boat's slots as sources (today's `plume` goes). *First: one slot at the bow pours after a sea; under it a cloud as deep as the stream is thick.*
3. Thrown sheets falling back, then hull and bow in the swell, as rows of streams plus the shut-in pocket. *First: the side goes down, white runs along under the waterline, comes up 2 s later further aft.*
4. Animals: `splash.js` hands over what lands. *First: a whale falls back; the boiling patch comes after the splash, not with it.*
5. Vents, blown tanks, screws. *First: diving, seven columns of large bubbles and the haze they leave.*
6. Breath joins with its own flow. Last, because it is already good.
