# Every animal in this project

Looked up on 2 January 2027 in all folders and branches. Alone / group: how the bench shows it. "Before": was it on the animal bench before this list was made.
The menu itself is `src/bench/rooms/list.js`; a new animal needs a line there.

## Open sea: `src/life/`
Alone on the bench's own stage (`src/bench/main.js`: skeleton, graphs, marks). As a group in `src/bench/rooms/sea.js`, with the sea of the main scene.

| Animal | Alone | Group | Before | Newest copy |
|---|---|---|---|---|
| Common dolphin | yes | pod of 7 | alone | `dolphin.js`, `pod.js` |
| Harbour porpoise | yes | 3 | alone | same |
| Pilot whale | yes | pod of 7 | alone | `cetacean.js`, `pod.js` |
| Sperm whale | yes | no | yes | `sperm.js` |
| Humpback whale | yes | 2 | alone | branch `humpback`, page "Humpback bench" |
| Fin whale | yes | 2 | alone | `cetacean.js`, `pod.js` |
| Blue shark, great white, smooth hammerhead | yes | no | yes | `shark.js`, `sharks.js` |
| Tiger shark (opens its mouth, covers and levels its eyes; a learned bite: takes a fish, holds on to a slab of whale) | yes | no | new | `tiger.js`, `maw.js`, `rig/cards.js` |
| Scalloped hammerhead | yes | school of 8 | alone | same |
| Mackerel | yes | shoal of about 390 | alone | `fish.js`, `fishnear.js` |
| Bluefin tuna | yes | school | alone | same |
| Remora, pilot fish | yes | with a shark, under the shark's "With company" | yes | `remora.js`, `pilot.js` |
| Mauve stinger, compass jellyfish | yes | swarm | alone | `jelly.js` |
| Fulmar, great shearwater, storm petrel | yes | flock | alone | `birds.js` |

## Reef fish: `src/seascape/`
One card each, `cards/fish_*.json`; minds in `shoal.js`, bodies in `fishform.js`, `fishskin.js`. None was on the bench. `src/bench/rooms/fish.js` gives them sand, a stand of staghorn and a ledge; the homes come from `benchHomes` in `fishcast.js`.

| Animal | Group on the bench |
|---|---|
| Scalefin anthias, blue-green chromis, yellow-tailed fusilier, glassfish, blue-striped snapper | shoal: 60, 60, 130, 300, 30 |
| Clownfish (its near body: `hero*.js`, `cards/hero_clown.json`) | family of 4 in its anemone |
| Humbug damsel | 6 over one coral |
| Lemon damsel, jewel damsel | neighbours, each with its own patch |
| Redtail butterflyfish, powder-blue surgeonfish | pairs |
| Bullethead parrotfish (its male also by himself), dusky parrotfish and greenbelly parrotfish, moon wrasse, coral goby, two-coloured blenny | several |
| Cleaner wrasse | pair with a parrotfish as customer |
| Coral grouper | among 240 glassfish |
| Shrimp goby with pistol shrimp, sand goby (`sandlife.js`, `sentry.js`) | several |

`benches/clownfish/` holds an older copy of the clownfish. Not used.

## Eels and rays
| Animal | Copies found | Taken |
|---|---|---|
| Giant moray | `src/seascape` (18:44, 1 January), `next/moray`, `next/morayskin`, `next/rocks`, `next/honeycomb`, `diver/template` | `src/seascape`: the one in the reef, with the latest skin and no glow in the shut mouth. `diver/template` has newer teeth and head that are not in the reef |
| Honeycomb moray | `next/honeycomb`, `diver/template`, and the page "Reef animals bench" | the page: round 14 (teeth drawn back in a quiet breath, slanting folds). Four files were nowhere in the repository; they are in `next/honeycomb` now. Not in the reef yet |
| Blue-spotted ribbontail ray | `src/seascape` (04:57, 1 January), `next/ray`, `next/moray`, `diver/template` | `src/seascape`: same movement as the newest `next/ray`, less work in each picture |

All live alone. `src/bench/rooms/long.js`; grounds from `moraybench.js` and `benchworld.js`.

## Small reef life: `src/seascape/`
None was on the bench. `src/bench/rooms/small.js`.

| Animal | Code | On the bench |
|---|---|---|
| Hermit crab | `crabs.js`, `life_crab` | alone, several |
| Glass shrimp | `shrimps.js`, `life_shrimp` | alone, several |
| Mysids | `mysids.js`, `life_mysid` | cloud of 300 before a hole |
| Amphipods and copepods | `specks.js`, `life_specks` | many |
| Barnacles | `barnacles.js`, `life_barnacle` | cluster |
| Brittle star (arms only: no disc was ever made) | `brittles.js`, `life_brittle` | alone, several |
| Christmas tree worm | `guests.js`, `guest_worm` | alone, colony, on a living coral |
| Worms in tubes, worms with threads, casts of acorn worms, sand hoppers | `sandlife.js` | together |
| Magnificent sea anemone | `anemone.js` | alone; with its fish under Clownfish |

## Not on this bench, and why
- **Hermit crabs of the open sand**: the same crab as on the rock.
- **Humpback mother and calf**: only the main scene knows the calf; the group here is two grown ones.
- **Corals, sea fans, soft corals, sponges, plants**: on the reef's own benches (`coral.html`, `forms.html`).
- **The diver**: has his own bench (`diver/`).
- **The bait tuna** of the great white's bite: a prop on the bench, not an animal of its own.
- Named in notes, never made: garden eels (left out on purpose in `cards/sandlife.json`).

## What a room can show
Skeleton: morays and ray. Marks with their sources: the groups of reef fish, out of `check` on their cards. Graphs: open-sea animals alone only. What a kind lacks is said on the page.

## Putting it on the page
`node tools/benchpage.mjs` lists every file the page needs and fails when one is missing. Compare that list with the files online after each update.
