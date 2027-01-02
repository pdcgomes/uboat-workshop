# Settling the reef: notes

Page: `work/reef.html`. Tests: `node tools/seascape/settletest.mjs` (about 100 s when the machine is busy), `node tools/seascape/reeftest.mjs [places]`. Stills: `node tools/seascape/reefshot.mjs`, results in `shots/reef_*`.

## Files
- `cards/patch_reef_mix.json`: the mix. What stands there, how much, how large, what it likes. A new kind is a new entry and a growth card; no code.
- `kinds.js`, `tools/seascape/kindbake.mjs`, `cards/patch_reef_mix_kinds.bin`: 29 shapes, 4 levels each, 1.5 MB. **Run kindbake again after any change to a coral card, to grow/colony, or to `grow`, `with`, `trim` in the mix.** The page and the test say so when a card has changed, but not when only the growth code has.
- `survey.js`: walks over the drawn ground: points, firm ground, lee, and the faces themselves.
- `settle.js`: the contest and the homes. No reef words in it. `route.js`: the way for Swim. `settleworker.js`: runs all this beside the page.
- `stand.js`: drawing. `wrap.js`: puts parts of the ground's light into the coral skin. `swim.js`: the eye. `reefpage.js`: the page.

## How it settles
Biggest class of every kind first. A place is drawn by how much the kind likes it: slope, openness, depth, height above its surroundings, lee, clumps, bare places. Then: is there room (3 cm), is rock in the way, does the whole foot meet rock. The foot is moved along its own axis until twelve points on its rim lie on the drawn ground. Staghorn thickets come first as groups and have no seam inside. A dome is set a third of its height lower than it was grown (`trim`), or it looks like a ball on a stone; heights in the marks count from that new foot.

## The look round: how it spreads now
- **Rule** (`mix.rule`): the reef is cut into uneven cells, each ruled by one or two kinds. All others are rare there.
- **Broods** (`brood` on a kind): 3 to 15 of one kind and one tint stand close together, sizes from 5 cm up. They touch and shade each other. Few stand alone.
- **Dust** (`mix.dust`): little grows on flat, low, dusty rock. Fans want walls along the current. Plates want slopes.
- **Feet**: the rim is probed in 12 places and 2 further in, then once more on a ring at 0.9 of the foot. A foot goes below the lowest place under it. Where that would sink the coral too deep, or the rim spreads too much, it is thrown out.
- **List**: 21 numbers for each stander (`WIDE`). The last one says how deep the foot is set.
- **Rings**: `stand.js` tells the ground where feet stand (`view.feet`), and the ground draws a dark line and weed. The radius is the body's width just over the rock, at most 1.4 times the foot, or the ring would hide under a round body.
- **Levels**: a coral changes its level in a third of a second and keeps it until it is clearly too near or too far. There is no band of distance with a dither any more, so stills show no sieve. After a jump of the eye there is no fade.
- **Mix**: tiers and soft trees are out for now. Crusts are smaller, few over 30 cm.

## Mend round
- **Marks** (`mix.marks`): before all others three large ones are set, a pale table of 1.75 m and two barrels of about 0.8 m, on high open rock, each on its own side (`side`, in degrees), to be seen from 12 m. Sizes, sides and tints are guesses.
- **Small domes**: about a third fewer. Sizes in a brood spread 4.5 to 5 times (`young.spread`, and `stretch` lets a dome go down to 5 cm). `cups` is the share with large cups; a whole brood is of one sort. `skirt` asks `crust.js` for the thin foot.
- **Rests** (`rests`, a share of the half width): what spreads low wants rock under it all round, at 6 points. For bush and staghorn.
- **Leather** wants high rock and stands in groups there.
- Crusts: fewer large ones, more small ones. The time is as before, because the look for a foot nearby starts with a cheap distance test.

## Numbers (10 seeds, 3 grounds)
| Mark | Result |
|---|---|
| Cover within 5 points | worst 3.6 to 3.8 points (dome 10.2 to 10.4 of 14) |
| Seam 0.8 cm (**mark changed**, was 3 cm, so that broods can touch) | 0.8 cm |
| On loose sand | 0 |
| Floating or sunk over a tenth of the height (1.5 cm for corals under 15 cm) | 0 |
| 100 x 100 m under 1 s | **not met on a busy machine**: 0.85 to 1.49 s, about 20,000 corals. The state before, measured in turn with it: 1.10 to 1.54 s with 9,300 to 9,800. The best run was under a second |
| Same card and seed, same list | yes |
| Budget, 60 random places and 40 on the path, phone size | at most 377,000 triangles and 68 calls (the higher number with the fish) |
| Budget, 960 x 680, the views of `pairsk` | at most 433,000 triangles and 77 calls |
| Corals in sight | 6 to 8 s here on a calm machine. In turn with the state before, on a busy one: 14.2, 14.4, 23.8 s against 11.1, 13.5, 29.5 s, so not shown to be as fast |
**Not measured: a real phone.** There is no graphics chip here, so pictures a second mean nothing. The change from level to level was not watched in motion.

## Compared with real reefs
Seen: PMC3669270 figures 2 and 3 (Kingman and Palmyra, Pacific), PMC3464260 figure 1 (tables in tiers on a slope), PMC3216502 figure 1 C (patch reef on sand). Files in `ref/` and `judge2/real/`. No open picture of a whole Andaman reef was found.

What a diver sees first as wrong:
(List from before the look round; points on bare rock and few forms are mended in part.)
1. Small domes still look a little like pebbles: smooth, and all of one outline.
2. Tables stand alone. In the pictures they lie in tiers, one over the other.
3. From 8 m on the reef is one dim blue-green; colours differ too little. Big domes are small ones made larger, up to 3.6 times, so their knobs are too large.

## Wishes: coral builder
- Domes of 60 to 150 years (2 to 3 m wide) with knobs of true size.
- A skin for many copies with full turn, openness, dead or living, and tint for each copy. Now `wrap.js` rewrites the shader text; if names in `skin.js` change, it warns in the console and that part of the look is lost.
- Bush and sheet as cards of their own. The bush broke once already when the staghorn growth changed.
- Bases that go 10 to 15 cm below the ground. The skin puts sand on all below y = 0; make that a setting.
- A pale rim of fixed width: on small tables it covers the whole top.

## Wishes: ground builder
- Some loose stones float or balance on a point: near (5.5, 1, 1.3), one of them a boulder on a thin neck.
- Give out `net`, `shade` and `grain` from the ground skin, a hook for things that throw shadow, and one for a map of what stands on the ground. All three are patched from outside now.
- Put the list of holes into the packed file; it costs 0.6 s to work out again.
- Smaller relief and growth on the bare faces.
- The reef top is about 6 m above the floor, so a light depth under 7 m puts it out of the water. The page starts at 8 m.

## Guesses
Share of each kind; how sizes are spread over the area; all likes; clumps and bare places; dead and fallen ones; size and number of thickets; tints; the shapes of bush and sheet. The sum of cover, 46 % of the firm ground, comes from science.md 2 (Ko Miang east, 19 % of a floor that is 59 % sand).
