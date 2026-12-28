# Sea life: how it is hooked in

Everything lives in `src/life/`. Viewer: `tools/life.html` (`?s=greatWhite&light=day&sea=moderate&q=high`).

## Hooks

`src/seascene.js`
```js
import { Life } from './life/life.js';
// build(L), after the water and caustics exist
this.life?.dispose(); this.life = new Life({ water: this.water, ocean: this.ocean, level: L, renderer: this.r, target: () => this.pipe.a }); this.scene.add(this.life.ghosts);
// leave(scene)
this.life.clear(); this.life.group.removeFromParent();
// update(), before drawing; scene is the main scene
if (this.life.group.parent !== scene) scene.add(this.life.group);
this.life.step(dt, { level, flow: s.speed * .5144, way: s.way, head: s.head, camera, light: this.opts.light, weather: this.opts.weather, depth: s.depth, boat: b, open: o.open, off: s.inside || !s.sea, under: this.under });
this.life.view(camera, this.under);
```
`src/render.js`: the edge fade of the light shafts, `sh/24.*5.5` becomes `sh/24.*M/46.*5.5`.

`s` in `step`: level: height of the calm sea in the boat's space; flow: speed of the water past the boat along her bow, m/s; way `{ x, z }`: the speed of her middle through the water in the world's axes, m/s, and head: her heading (radians about +y, bow = (cos head, 0, -sin head)); without them she runs straight along +x; light: day, overcast, dusk, night; weather: calm, moderate, rough, storm; depth: metres; boat: `{ id, L, beam }`; open: the hull is cut open; off: nothing of the sea is shown; under: the camera is under water.

## Options

| | |
|---|---|
| `life.summon(name, { soon: true })` | lets a visit begin, in view within seconds. Also count, seed, stay (s), near (whales: on the camera's side). Returns the visit |
| `life.can()`, `life.ask(key)` | what the animal that is there can be asked to do: `{ visit, name, acts: [{ key, label, ready, busy, why }] }` or null; `ask` gives the order, carried out as soon as it can be. Keys: leap, flukes, hop. A visit offers them in `deeds()` |
| `life.auto = false` | the director stays quiet; summoned animals still come |
| `life.on = false; life.clear()` | sea life off. `life.on = true` turns it on again |
| `life.waters = ['warm']` | other waters than those of the boat: north, atlantic, warm, norway |
| `new Life({ director: false })` | as `auto = false` from the start |

Names: blueShark, greatWhite, scallopedHammerhead, smoothHammerhead, mackerel, bluefin, pelagia, compass (dived); dolphin, porpoise, pilotWhale, finWhale, spermWhale (surfaced; whales also dived); fulmar, shearwater, petrel (above water).

A camera that follows a visit can use `v.name`, `v.all[0].body.pos` and `.len` (shoal: the middle of it), `v.leaving`, `v.gone`, and `v.wait` (set while the shader programs are being built).

## The director (`director.js`)

One table: how often each species is met in each of the waters, up to which sea state, boat speed and depth, and by night. Birds run on a clock of their own, everything else comes one visit at a time. After each visit there are minutes with nothing, and about three times in ten the next one does not come at all. Wrong surroundings (diving, surfacing) end a visit. A summoned animal sends the others away. Waters by boat: iid north; viic atlantic; ixc40 atlantic and warm; xxi norway and north.

## Drawing

- `life.group` goes into the main scene: opaque bodies, and at renderOrder -8 a full-screen backdrop in the colour of the sea below the horizon. Without it the smoothed edges of a body mix with the bright sky dome behind the sea and show a dotted white rim. It is hidden when the hull is open.
- `life.ghosts` goes into the water scene: jellyfish 1.1 to 1.3, foam .5, drops and breath 2.2.
- All bodies share the sea's uniforms by reference (`sharedUniforms` in `skin.js`): sky, sun, scatter, caustics, waves, noise, level, time.
- Texture units: 9 at most for bodies, 5 for fish, 3 for drops.
- Each shark kind paints one pair of skin textures the first time it is seen and keeps it.
- Sizes on screen pick one of the levels of detail; shoals have a near and a far model.
- Programs are built in the background before an animal shows (`target` must return the main render target).

| level | bodies | shoal | drops, foam |
|---|---|---|---|
| high | finest model first | 315 to 460 mackerel, 7 to 10 tuna | 2200, 240 |
| medium | as high | 225 to 330 | 2200, 240 |
| light | a coarser model from the start | 105 to 155 | 900, 90; visits half as often |

`life.dispose()` frees everything of one build. Shoal models stay for the life of the page (four small geometries). `step` never catches up more than .12 s, so a stalled tab causes no jump.

## Useful elsewhere

- Glowing wake at night: animals stir light too. Positions and speeds: `life.visits[].all[].body.pos`, `.vel`; for shoals `v.P`, `v.W` (three numbers a fish), and `v.A[i]` is how frightened a fish is: a good brightness.
- Sound: `S.breath > 0` marks a breath (dolphins, whales) at `S.point(at, y, out)`; `v.name` tells who could be heard. Sperm whales click about once or twice a second, fin whales give 20 Hz pulses roughly every 10 to 20 s, pilot whales and dolphins whistle. Those figures are from general knowledge, not checked.
- Water: a slot for a few contact points (place, radius, strength) in the water shader would let a back push real ripples; at present foam and drops stand in for that.

## Where a U-boat could meet them

Figures come from the abstracts and summaries of the pages linked, not from reading the papers in full.

- **Blue shark**: open Atlantic. Tail beat about .34 Hz, bursts 1.8 m/s. https://darchive.mblwhoilibrary.org/entities/publication/8418e49c-6247-5353-9e14-9eb045effe44
- **Great white**: rare in mid-ocean, but grown animals roam it from autumn to spring as far east as the Azores and dive below 1100 m; in summer on the North American shelf. https://darchive.mblwhoilibrary.org/handle/1912/9507 , https://int-res.com/abstracts/meps/v580/p1-16 ; late summer and autumn off Atlantic Canada: https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/white-shark-2021.html
- **Scalloped hammerhead**: warm water, southern routes of the Type IX; mostly the top 200 m off North Carolina, at night far deeper. https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1688202/pdf , https://aquila.usm.edu/fac_pubs/7752 ; swims on its side at times: https://link.springer.com/10.1186/s40317-020-00196-x
- **Smooth hammerhead**: ranges into cooler water than the others; tropical north-east Atlantic, and the American coast from New York to Cape Hatteras. https://pmc.ncbi.nlm.nih.gov/articles/PMC5991395/ , https://www.frontiersin.org/articles/10.3389/fmars.2020.566364/full

How often each species is met (the table in `director.js`) is a judgement from general knowledge of their range, not taken from counts.

### Other sharks that would belong here, not built

Temperatures and depths from the pages linked; the places named for U-boats are drawn from them by judgement.

- Shortfin mako: open Atlantic, 17 to 22 °C, surface to 500 m; cruises at .9 m/s. The most likely next one. https://www.cms.int/sites/default/files/document/cms_sharks-mos3_inf.15d_mako%20sharks.pdf
- Porbeagle: cool Atlantic, 2 to 23 °C: Western Approaches, Norway, Newfoundland. https://www.frontiersin.org/articles/10.3389/fmars.2021.624158
- Oceanic whitetip: warmer than 20 °C, about 30° N to 35° S, near the surface: Type IX off Freetown and in the Caribbean. https://www.fisheries.noaa.gov/species/oceanic-whitetip-shark
- Common thresher: 12 to 18 °C for the most part. https://repository.library.noaa.gov/view/noaa/24375
- Basking shark: follows the seasons, Cape Cod to the tropics; in summer also off Britain and Ireland, at the surface. https://link.springer.com/article/10.1007/s10641-021-01202-8

## How the bodies move

- `swim.js`: besides the wave that runs down the spine, a swimmer can have strokes that differ from beat to beat (`vary`, with its own random stream `rnd`), a tail blade that feathers against the water (`feather`), glides slowed by the water alone (`coast`), and bends laid over the stroke: `tailUp`, `headUp`, `neck` (radians at the end of the body). `follow` is the slowest pace, in lengths a second, at which a change of heading runs down the body. All default to the old behaviour.
- `cetacean.js`: `law(h, t, m)` gives the swing along the body (snout, flukes, least); `gait()` deals out runs of strokes and glides; `fins(dt, E)` works the flippers, lolls the body, turns the head and now and then rolls an eye towards the boat.
- `pod.js`: whales stroke at the surface as far as the flukes fit under it; the sperm whale's long dive is a roll (head down, back out, tail stock, flukes); `HABIT[..].nearby` is how close a summoned whale (`near: true`) passes, and about one visit in three of its own accord.
- Figures used (sweep of the flukes about a fifth of the length, Strouhal .2 to .35, beat rates by size) are from memory of the tagging and film studies, not looked up again.

## Humpback and the whales' camera (changes outside src/life, made in this tree; compare with the app before merging)

- `src/boatview.js` line 58, list `GUESTS`: two new entries, `humpback` (surface) and `humpbackBelow` (boat submerged and silent).
  Lines 61 and 118: `/Whale/.test(...)` became `/Whale|humpback/.test(...)` (fly-to at a meeting, and `near` at the summons).
- `src/main.js`, function `watch`:
  line 115: the watched visit is found by `(v.as || v.name) === o.watch` (the under-water humpback visit calls itself `humpbackBelow`).
  lines 118 to 122: a new branch for whales in front of the old one, which now serves the birds alone. Whales are watched from abeam or
  three-quarters behind, 1.25 lengths away, 2.4 m plus .06 lengths above the water (under water: a little above the animal), and the
  camera is only moved when it is nearer than .95 or farther than 1.6 lengths, steeper than 18 degrees, or ahead of the animal;
  inside those bounds dragging is left alone. It no longer stays at the boat: it goes with the whale until the visit leaves.
- Not done, wanted: a button for the porpoise in `GUESTS` (it only comes by the director; the expert's meeting run for it failed
  because the button `b-life-porpoise` does not exist).
- Not done, wanted in the water shader: the humpback's footprint (a smooth slick .5 to .8 lengths across, 40 to 90 s) where the flukes
  went down; today only foam marks the place. The place and time are known in `pod.js` where `S.over` ends.
- Sound: the humpback has no entry in `listen.js`; a blow like the fin whale's, shorter and breathier, would fit.
- `tools/life.html` lists `humpbackBelow` as a second species; it is the same animal.

## Wanted from the water shader (not in src/life)
- Footprint of a sounding whale: up to four at a time, each with position (x, z in the sea's own frame, so that it stays behind when
  the boat moves or turns), radius (.25 to .4 body lengths, growing by a quarter over its life) and age (0 to 90 s; full after 3 s,
  fading from 40 s). Inside it: small waves damped to nothing, so that the sky is mirrored smooth, with a slightly raised rim.
  `HumpbackVisit.pour` in hump.js knows place and moment (where it now lays a foam ring, `S.downF`).
- The white flipper seen through the surface is a flat turquoise cut-out today. What it needs is in the water's refraction pass, not in
  the body: more of the water's own depth colour with the length of the path under water (it is about 2 to 5 m down), the light net on it,
  and its outline broken by the waves' refraction (offset of the lookup by the surface normal, growing with depth). The body shader
  can only darken it: tell me if the body should fade its white by depth itself.
- `src/main.js` `watch`, whale branch: for the last dive (`best.over`) the camera now drifts almost astern (about 162 degrees) and
  stays 2.2 m over the water, so that the flukes are seen from behind.

## For the later pass "animals and the water" (what can be read today, nothing new built)

All places are in the boat's frame, as everything in `life`; the sea's own frame is that plus `ocean.uniforms.uScroll.value` (x, y → x, z), as `Life.surf` does it. Each animal of a visit is `life.visits[].all[]` (`S`), its swimmer `S.body` (`B`).

- **Outline at the waterline.** `lap(E, S, dt)` in `pod.js` already works it out for whales and dolphins, station by station: `curve(S.K.body)(s)` gives `[top, bottom, half width]` of the body at s (shares of the length), `S.point(s, up, out)` the place of the axis (after `B.pose()`), `E.surf(x, z)` the height of the sea there. Height of the axis above the sea `d = S.point(s,0).y - E.surf(..)`; the body cuts the surface where `|d| < (top - bottom) / 2 * B.len`, and its half width there is `sqrt(1 - (d / h)^2) * hw * B.len` (an ellipse, as `lap` takes it). Five to eight stations between s = .04 and .95 are enough. Sharks: `S.S.body` (a `Loft`) holds the same stations; they do not come to the surface today.
- **Speed.** `B.vel` is the speed through the picture (the boat's way already taken off); over the ground it is `B.vel.x + E.flow, B.vel.y, B.vel.z`. `B.v` is the speed through the water, `B.yaw`, `B.pitch`, `B.roll` the attitude.
- **Breaking out and entering.** Every such moment today ends in a call of `splash(E, x, z, size, hard, vx, vz, out)` (`pod.js`): leaving the water in `Pod.leaping` (`out = true`), snout back in and body back in in `Pod.flying`. `S.air` is true while a body is clear of the water, `S.mode` is one of swim, rise, roll (back showing), dip, jump, air, sound (the long dive), `S.over` marks the last dive. A hook at the top of `splash` would give all of them with place, size and speed.
- **Breath.** `S.breath > 0` while it blows; the place is in `blow()` (`S.point(at, up)`).
- **Tail strokes.** `B.phase` (one stroke per 2π), `B.amp` (0 glide to about 1), `B.tailSpeed()` (speed of the flukes across the path, -1..1; zero at the turning points, where a footprint is made), flukes at `S.point(.97, 0)`.
- **Flukes going down, footprint.** `HumpbackVisit.pour` in `hump.js` knows place and moment (`S.downF`); `WhaleVisit.wash` (`pod.js`) is where water runs off lifted flukes (`S.over`, `S.t0` seconds into the dive).
- **Birds** touching the water (petrels pattering): `mode !== 'fly'` in `birds.js`, place `pos`.

## Added in the last round
- `summon('humpback', { breach: seconds })` forces a breach of the last animal that many seconds into a surface visit (tests, pictures). While it lasts `S.br` is set: `S.br.ph` 0 run-up, 1 rise, 2 in the air, 3 under again; `S.br.out` from the moment the snout shows. The moments of leaving and falling are the `splash()` calls in `HumpbackVisit.breach`.
- `apart(all, S, u)` in swim.js eases the course of one animal away from its companions' bodies; any new group should call it before `aim`.
- Breath, waterline and wash need the body laid out (`S.body.pose()`) in the same step; pod.js does it at both call sites, outside the picture too.
- wet.js: breath puffs drift with the wind (`uWind`, set in `Wet.step` from `ocean.sea.wind` and `ocean.swellDir`); kind `COLUMN` is breath that stays slim.

## The boat turns

The world stands with the sea; the boat lies at its origin and turns about it, and the water runs past at `-way`.

- Everything of the animals that is drawn and everything kept between frames is in the world's axes.
- A visit's `step` (and `begin`) is worked out in the boat's own axes, exactly as when she ran straight along +x: `Life.step` turns what the visit keeps in the water (places, headings, speeds: `Visit.swing(a)`) into her axes before the step and back afterwards, adds her sideways slip (`Visit.shift`), and turns `E.cam`, `E.fwd`, `E.sun` for that time. So a place in the water stays where it is in the world while she swings, and a place of hers (a slot at the bow, a lane abeam) swings away and has to be swum after: company follows late, passers-by do not follow at all. A new visit that keeps more than the bodies of `all` in the water (arrays of places, a course, a direction) must add them to `swing` and `shift`; a new visit that writes what is drawn inside `step` either turns that too (birds) or declares `get world() { return true; }` and reckons in the world's axes itself with `E.way` (jellyfish).
- `E.hull` takes places in the frame that is current: the boat's inside a step, the world's outside (`view`). `E.hull.yaw`, `sx`, `sz` are her rate of turn and her slip; `avoid` and `clear` count the plating swinging towards an animal as a closing speed, `E.hull.carry(x, z, o)` gives how fast a place of hers goes through the water beyond her way ahead, for those that keep station (pilot whales).
- `E.wet.drop` and `foam` take places in the current frame and keep them by their place in the water (`uRun` is the water run past, two numbers now).
- `E.spin` is her heading while in her axes (0 otherwise), for directions that belong to the world (the wind for the birds).
- With head 0 and no slip nothing is turned and every number is as before.


## Whales on their skeleton

The humpback is carried by `rig/rig.js` when it comes to a boat at the surface. The fin whale can be too, but is switched off: its flukes still come out of the water in ordinary breaths. The switch is `SKELETON` in `rig/body.js`; `?bones=0` in the address, or `life.bones = false`, brings the earlier movement back for all of them. A visit is on one law from its first step to its last.

- `rig/body.js`, `Bones`: the skeleton with the face of `Swimmer` (`pos`, `vel`, `yaw`, `P`, `Q`, `point`, `phase`, `amp` ...). It swims in a piece of water of its own that the stream takes past the boat and the swell carries about; `swing` and `shift` move that piece, never the animal in it. The sea over it is read once a frame at nine places along the body.
- `rig/will.js`: `will` turns the visit's course into wishes before the step, `felt` reads afterwards what the animal did and sets `S.breath`, `S.left`, `S.dv`, `S.over`, `S.br`, `S.air` as before. `S.bone` tells such an animal; it has no `S.pk`, no `B.hp`.
- Wishes the main scene adds to those of the bench: `gap` (seconds from the last breath to the next rise) and `side` (which way it comes round in a leap). Without them the skeleton is as on the bench.
- White water of a kind with `even` (kinds.js) is laid by how hard the body struck, where it struck: a thin lace in a breath or a dive, solid white once an animal has leapt (`Patch.splash.even`, 0, 1, 2). It needs every animal of the visit on its skeleton; else the old law.
- The leap button takes the last grown animal, not a calf on its skeleton (its leap jumps), and works at once also while the animal is still deep on its way up; in the middle of a breath the breath is finished first.
- A leap has a run-up of 24 to 32 seconds before the snout shows; `HumpbackVisit.lane` looks along the whole of it for the boat.
- `node tools/seawhales.mjs` judges whole visits in the real sea state without a page.
