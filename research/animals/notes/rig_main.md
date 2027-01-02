# The whales' skeletons go into the main simulation
The owner has now asked for it: "I think we should bring the skeletons to the main simulation". Until now they only move on the bench (src/bench/source.js drives src/life/rig/rig.js by wishes); in the sea the whales still run on Swimmer + WhaleVisit.way() + HumpbackVisit.breach().
Work ONLY in rigmain (a full copy of the app; S = the working folder); the untouched source is rigmain_base_src. Never write in uboat: the main thread brings the result over.
Read first: fauna/hand/rig_lessons.md (how old and new fit, what the rest needs: B.P, B.Q, uF, point(), S.breath, S.left, S.dv, S.air, S.br.*), fauna/hand/rig_r13.md and rig_sperm_fin.md, fauna/VERIFY.md, fauna/COST.md; then rig.js, kinds.js, source.js, pod.js, hump.js, visit.js, stir.js, splash.js, spout.js.

## Which animals, in this order
1. Humpback: everything (cruise, breath, turns, tail dive, leap). Blind comparisons on the bench: leap 7.5, breath 7, better than the old law.
2. Fin whale: cruise, breath, last dive. Won its comparisons.
3. Pilot whale: only if it is right in films and a pod can be paid for (see cost). Its breath on the skeleton was never reviewed.
4. Sperm whale: NOT now. Its breath and tail dive on the skeleton lost to the present ones; leave it exactly as it is.
No other kind has a skeleton. All other animals must stay byte for byte the same in behaviour.

## How
- One body class with the face of Swimmer (pos, vel, v, yaw, pitch, roll, P, Q, pose(), point(), phase, amp, len, wave, place(), swing(), tailSpeed()...), carried by a Rig, so that skins, spouts, stir, splash, remoras, the camera and the bench read it as before. A switch per kind in one place (e.g. SKELETON = { humpback: true, finWhale: true }) and a global way to put the old law back (?bones=0), for comparison and as a way out.
- The visit only WISHES (pace, turn, depth, breath, dive, leap). It never overwrites joints. No mixing of two laws within one animal: no hand-over, no joins.
- The sea: rig.sea must get E.surf with waves, at all levels up to storm. The boat stands in x and the water streams past at -flow: the rig swims through WATER; put the stream into the place, not into its speed through the water, and do not make it feel a current as drag. Watch swing(), shift(), turning boat (hull.world, inBoat).
- Boat: whales must keep clear of the hull as now (wall, avoid, clearAhead): as wishes for turn and depth early enough, since a rig cannot be pushed aside. No contact with the hull ever, in 20 visits.
- Buttons (deeds: Leap, Dive tail up), the once-in-a-while actions, companions and calf, coming, staying, leaving, the breath count (S.left), blows (spout.js) at the moment the blowhole is out, splash and white water by the shared physics (stir/splash read body and S fields): all must work as before.
- A visit begins out of sight with the rig already swimming (run it in unseen, a few seconds of steps spread over frames, never one long frame).
- Different animals, different numbers: size, seed, pace. Companions are not in step.
- Cost: here .05 to .45 ms per animal and frame in node, a phone takes about four times that. Limit .25 ms on average for a large whale here, and 1.2 ms for everything rigged in one frame. Measure long frames too: no step of more than 3 ms. If needed: fewer inner steps for a slow large animal if the result is the same within the marks; do not switch law with distance.

## Checks (numbers first, each about a minute, parts side by side)
- tools/bench.mjs for the four kinds: marks not worse than in the base copy.
- New tools/sea check (e.g. tools/seawhales.mjs, no browser): in the MAIN life code with waves (calm, moderate, storm), flow 0, 3 and 8 m/s, both seas, 20 seeds: breaths come and the blowhole is out when it blows; breath order nose, blow, back, fin; time under between breaths; speeds; leap (height, share out, roll, speed) and tail dive inside the same limits as on the bench (rig/measure.js); distance to hull; jumps in place, joint angle and speed between frames (fauna/move/smooth.mjs limits; also with uneven phone steps); energy and speed stay finite over 20 minutes; an animal that cannot carry out a wish gives it up.
- tools/test.mjs exits 0. Animal by animal pictures in the main app with skeleton and without (tools and scripts: bh2.cjs, lp4.cjs show how to drive the app): film strips of breath, tail dive, leap and landing seen from abeam, near the surface, in calm and moderate sea. Look at them yourself. No page errors, no sudden humps in the water over the back.
- Do NOT judge better or worse for good: leave paired strips (same seed as far as possible, old and new, same place of camera) in fauna/rigmain/pairs/<animal>_<act>_<old|new>.png for a reviewer who is not told which is which.

Rules: at most ONE browser at a time (another agent uses one or two). No single wait over 4 minutes. Delete nothing that is not yours. No names of people, tools or models in code. Plain long-line style of the code around you; only /* */ inside one-line shaders. If two hours are not enough for all, finish the humpback fully first, then the fin whale; say what is missing.
Leave a note of under 60 lines at fauna/hand/rig_main_done.md: files changed, numbers old and new, what is open. Report in under 200 words, honest about what is guessed or not tested.
