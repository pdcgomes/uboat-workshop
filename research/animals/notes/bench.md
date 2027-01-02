# Animal bench: hand-over

Page: `bench.html` (needs a web server, no build, asks nothing from outside). Link form: `bench.html#pilotWhale,breathe,rig,7` = animal, what it does, `rig` for the new skeleton, number of the individual. Any order, all optional.
Test: `node tools/bench.mjs [kinds|all] [behaviours|all] [seeds] [-v every mark] [-r repeat and step size] [-b the new skeleton]`, about 20 s, exit 1 on a red mark. `ROOT=dir` judges another copy of the animals (e.g. S/prev74).

## Files
- `src/bench/source.js` the only door to the animals. Records 20 s of frames at 60 a second. `readSpine()` reads today's Swimmer or, with `rig: true`, `Rig.frame(f)`. `take()` works out a whole leap at once.
- `src/bench/stage.js` picture, skeleton, traces, arrows, ghosts. `graphs.js` curves. `main.js` page. `surface.js` water surface. `bench.css`.
- `src/life/gauge.js` all measures (plain functions of frames). `src/life/norms.js` ranges with source or "estimate".
- To upload the page alone: the files in S/fauna/bench/files.txt, folders kept. bench.html is the entry.
- No existing file was changed. No hook is needed elsewhere.

## How it works
- Every picture is drawn from a recorded frame, also while it runs. So slow motion, going back and loops are the same path.
- Leaps, high leaps and tail dives are computed as one piece when the button is pressed (.05 to .35 s in node), run-up skipped. "Again" plays the same piece. Dashed line in the first graph: free fall.
- Movement "Now in the app | New skeleton" (tab Animal) shows for kinds in `rig/kinds.js`; both wear the same skin. The skeleton is read live from its files.

## The three known faults on S/prev74
- Pilot whale at the breath: flagged. Seed 5: tail still for .64 beats, held bent by 48 degrees. It shows only when measured in space; against the chest alone it looks fine.
- Humpback leap: flagged (body jerk 39 to 41 degrees/s in a frame, limit 3).
- Great white standing still: flagged (going down 7.6 to 10.5 beats, by itself up to 4; limit 2.3).
- Blue shark: NOT all good, old and new. Its strokes, speed and stillness are good, but the joints start with a kick when it beats again after a glide (0 to 20 degrees/s in one frame). Cause: the strength of the stroke follows a switch through one stage only (swim.js, `amp = damp(...)`). Hammerheads and tuna do the same. The limit was not loosened to hide it.

## Found on today's animals
- Humpback leap: no jerks any more, but it falls with 6 to 6.7 m/s2 instead of 9.8: it floats.
- Pilot whale at the breath: a joint kick remains (45 to 50 %, limit 39) and one individual in three holds the tail still for .49 beats.
- Sperm whale: tail sweep small (11 to 12 %), turns of 1.3 lengths, flukes stay under water in the tail dive.
- Mackerel: the shader's bend stretches the body by 5 to 9 %.
- New skeleton (files as they were at the last run, table_skeleton.txt): 14 of 213 marks red. Pilot whale red only in cruise (one individual in three sweeps and bends too much). Humpback good in glide, turn and dive; red in cruise (snout heaves a little too much), breath (back fin stays awash), leap (leaves at 1.5 m/s, needs 6) and tail dive (flukes stay under).
- Thin streaks seen at the flukes in the skeleton's strips were the metre grid of this page, seen edge-on, not the skin: 1173 frames of the pilot whale measured, none has a streak. The grid is now never drawn over the animal and fades when the camera is level with it.

## Limits changed after the reference sheets came
- Bend at the fluke joint: pilot whale 38, humpback 35 degrees (was 24); great white 25.
- Tail still at the breath, pilot whale: .3 beats (was .5), from "no more than .6 s". Stricter.
- Exit of the humpback's leap: 6 to 7.5 m/s, 45 to 70 degrees.
- All of these are estimates in the sheets too. The rest of the four sheets is not worked in yet.

## Missing
- Moving water is in (27 Dec): Show tab, Water surface "Moving water", then Water / Height in colour (scale in cm: Whole body, Finer, Fins), Height drawn 1x to 5x. Link: `bench.html#humpback,breathe,water,colour,x3,finer`. How it works, numbers and what is wrong: hand/lifesim.md. Only kinds with a spine and a mesh (whales, dolphins, sharks); the published copy (S/benchpub) does not have it yet.
- Spray, blow and drops are not shown.
- Not run on a real phone. Script takes about 1 ms a picture here; the graphics cost is not measured. The page lowers its sharpness by itself when it stays under 28 pictures a second.
- Refraction at the surface is left out. Jellies have their own few measures. "Push against drag" only with the skeleton.
- The skeleton lends no ripple of the flippers' knobs (uG stays 0) and no wet sheen (uFresh 0).
- Of the two hammerheads and the shoals only one animal is shown.

## Published copy
