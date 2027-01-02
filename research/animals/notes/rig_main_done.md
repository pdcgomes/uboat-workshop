# Skeletons in the main simulation: humpback and fin whale

Everything is in `scratchpad/rigmain`. Way back: `?bones=0`, or `SKELETON` in `src/life/rig/body.js` for one kind.

## Files
- new `src/life/rig/body.js`: `SKELETON`, `boned()`, `Bones` (the skeleton with the face of `Swimmer`; swims in its own water, stream, swell and boat slip move that water).
- new `src/life/rig/will.js`: `will` (wishes before the step), `felt` (what it did: blow, breaths left, dive, leap).
- new `tools/seawhales.mjs`: whole visits in the real sea state, no page. `[kinds] [seas] [flows] [seeds] [secs] [-leap|-flukes] [-old] [-below] [-turn] [-phone] [-v] [-b]`.
- `src/life/rig/rig.js`: wishes `gap` and `side`, `face` (what is shown). Without them the bench is as before.
- `src/life/cetacean.js`, `pod.js`, `hump.js`, `visit.js`: take `Bones` where the kind has it; `lane()` looks along a whole leap for the boat.
- `src/bench/source.js`: the bench keeps its own switch (`life.bones = false`). `src/life/INTEGRATION.md`: a chapter.

## Pictures
`fauna/rigmain/pairs/`: 9 pairs (old, new; same seed, camera at the same place beside the animal, but at each law's own moment). Breath, tail dive and leap of the humpback in calm and moderate; breath of the fin whale in both, its last dive in calm. No page errors. The humpback breath and leap pairs and fin breath pairs were filmed before the last changes to keeping clear of the boat; the dives after or during them.

## Numbers (20 seeds each unless said, new / old where old was measured)
- Other animals: hashes over a minute above and below are those of the base, all 18 kinds. With `?bones=0` humpback and fin whale too. Bench: `-b` line for line as before (518 marks, 11 red), old law likewise.
- Breaths: come in every visit, blowhole always out at the blow (least .03 m for a 5.5 m calf, middle .4). Between breaths 26 s (15 to 60; near the turning boat up to 97), old 22.
- Hull, least distance: calm, moderate, storm at 0, 3, 8 m/s 9.6 m; boat turning 6.8 (humpback), 7.5 (fin whale); leaps 10, with the boat turning 13.7 (storm 6.2). No contact. Contacts found on the way (leap, turning boat, coming up beside her) are fixed. After the last fix re-run: both kinds turning at 3 m/s, fin whale calm 3, leap calm 3, storm 0 and 8 with 10 seeds. Not re-run: moderate straight, leaps in the turn, `-flukes`.
- Leap by button: 20 of 20 at 0 and 3 m/s; adults 5 to 7 m high, 6.5 to 8 m/s. At 8 m/s and in storm the button is closed as before. A leap that is given up is really given up (12 of 12).
- Flukes in the tail dive: 1.0 to 2.1 m in calm (bench 1.0 to 1.9, old 2.4 to 3), moderate -.5 to 2.2: in 2 of 10 the tail stays under.
- 20 minutes in storm, one of each: finite, speed at most 3.9 and 5.9 m/s.
- Cost per whale and frame, node, alone: humpback .10 to .18 ms (old .09 to .16), fin whale .11 to .22 (old .07 to .09), with leaps .11 to .29. First ten seconds of the first visit on a page .7 to .9 ms on average with single steps of 13 to 17 ms (old up to 9); from the third visit on mostly under 1 ms. Steps over 3 ms: 0 to 41 in 4800 (old 0 to 44).

## Not met or open
- Smoothness (joint 8, body 3, place .6 between frames): over the limit in leaps, tail dives and near the surface, as the skeleton itself is on the bench (joint 20 to 40). Calves of 5.5 m far more in a leap (joint 350, place 4), one goes nearly upright after it. No finer step helps. A calf that does not leap would avoid it.
- Fin whale: its flukes come out in ordinary breaths, at least once in most visits (20 to 27 of 31 animals in calm; the notch up to .6 m, the tips higher), which it must not do; clearly seen in `finWhale_breath_new`. It rises from too shallow; the bench does the same from its third breath on, unmeasured. Waiting longer or steeper wishes did not cure it: it has to be mended in the skeleton. Until then `SKELETON.finWhale = false` is the safe choice.
- Breath marks of measure.js (back, fin) are red for part of the animals, in waves for many.
- The tail dive looks flatter than the old one: low back, tail half as high. The leap rolls less openly, flippers mostly hidden.
- A leap needs 35 to 45 s from the button to the snout (old about 10, from the films). The button gives no hint of that.
- Humpback seen from under water is still wholly on the old law. Pilot whale and sperm whale untouched.
- The no-step-over-3-ms rule is broken in the first seconds of the first visit; I take it for warming up of the code and memory clearing, not proven. Not measured on a phone.
- Chosen by me, not from sources: times and room of `lane()`, the 26 s and 17 m of going under the boat.
