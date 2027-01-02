# Humpback on its skeleton in the main scene, second round

Everything is in `scratchpad/rigmain`; the start is kept in `scratchpad/rigmain_s1_src`. Way back as before: `?bones=0`.

## Why the sea was worse than the bench
- Leap: the movement is the same in both. The roll came after the top, the flippers were swept back 20 to 58 degrees and hidden, the body curled to the belly. The bench pictures hid that, the camera of the scene did not.
- Tail dive: the bench had the same flat log (back 1.5 to 2.2 % of the length out, back under, flukes some 10 s later). It was the skeleton's own dive. In the sea one thing more: whether the flukes came depended on where in its stroke it tipped over.
- Breath: the fin lingered at the surface for up to 2.4 s after the back had gone.

## What changed
- `rig/kinds.js` (humpback only): numbers of breath, shoulder, leap, flukesUp searched again (`fauna/rigmain/w/opt.mjs`); new `flukesUp.marks` (8 marks; the dive before is red in three: back, out, secs); `even`.
- `rig/rig.js`: options that do nothing without their numbers. Leap: `haste`, `hasteIn`, `slack`, `steep`, `gain` (way down to the run-up). Dive: `beatAt`, `hurry`, `dally`, `late`, `reckon` (it is at the right place in its stroke when it tips over), `past` (the stock follows once the fin has gone over the top). All are wishes to the muscles.
- `patch.js`, `splash.js`: with `even`, white water is laid where and when the body strikes, as strong as the blow.
- `hump.js`, `will.js`: times of `lane()`; the button works at once while the animal is still deep on its way up, and takes a grown animal, never a calf on its skeleton. `INTEGRATION.md`: three lines.

## Numbers
- Tail dive, 20 fresh visits in calm and 20 in moderate: flukes up in 40 of 40 (calm 2.1 to 3.1 m, moderate 1.4 to 3.9 m), never a gap (least 1.6 % of the length still out), arch 8 to 14.5 %. At the start 1.0 to 2.1 m in calm, and 2 of 10 without flukes in moderate. Seeds 1 to 50 were used for tuning, 51 to 70 only for this count.
- Leap in the sea: rolled 107 to 138 degrees when it lies in the water (16 leaps: `seawhales -leap`, calm and moderate, 0 and 3 m/s, 4 animals each), .65 to .7 of the body out, 5.4 to 7 m high.
- Button to snout: 24.5 to 31.5 s over 12 leaps (6 animals, calm and moderate); the start took 47 to 55 s by the same measure (4 animals, calm).
- Bench, humpback, seeds 5, 14, 23, 31, red marks before / now: cruise 0/0, breathe 0/0, glide 0/0, turn 0/0, dive 1/1, leap 9/7, flukes 1/0. Whole bench `-b`: 11 red of 518, now 10 of 526; every other line identical. `-old` visits of the humpback and the old law on the bench (humpback, fin whale, orca) identical.
- `tools/test.mjs` exit 0. Cost of the skeleton alone, three runs in turn: .029 to .045 ms a step, before and now alike within the noise.
- Boat: no contact in any run; least distance 16 m.

## Not won, or worse
- Button: 20 to 25 s is reached only by the smallest animals. Diving less deep saves two seconds but costs the roll or the speed at the surface.
- Leap marks that are red now and were not before: way gained after the hit .67 and .72 m/s (limit .5) and trunk near the surface 1.22 s (1.2). Gone: blades' lean, arch over 50, even keel, one fall mark. Still red: jerk of the body, fall in the air, bend at the waterline, speed gained in the run, head last.
- `tools/seawhales.mjs` is still red for smoothness (joint, place; body in leaps), as at the start. Largest values: tail dive body 1.8 (1.2 to 1.6 before), leap 6.7 (5.4).
- Breath: the price of the fin that goes and stays gone is a lower back. In calm whole visits the marks for back at the fin and fin clear are red for 3 of 6 animals; at the start they were green in calm (4 animals). In waves they are red in both. In 1 of 10 visits a fin still lingered 1.8 s.
- Only the button was taken from calves. A calf does not leap by itself either; its jumping leap itself is not mended.
- A white patch stays on the water for some 8 to 10 s after a tail dive (`humpback_diveModerate_new`): smaller than under the old law, but still solid, not lace.
- Not measured: a phone, frame time on a page.

## Pictures
`fauna/rigmain/pairs2/humpback_<breath|dive|leap>[Moderate]_<old|new>.png`, new = skeleton now, old = `?bones=0`, seeds 61 to 66, same camera rule. Frames are 430 wide on the page and enlarged. The foam of dives and breaths was thinned after the leaps were filmed; that law does not touch a leap.
