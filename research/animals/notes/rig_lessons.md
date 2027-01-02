# Lessons for the skeleton (from the last work on way(), pose(), the leap and the dive)

## How the parts fit today
- `Swimmer` (life/swim.js): 20 joints. State per joint `hp/hy/hr` (pitch, yaw, roll of each piece), plus body `pos, pitch, yaw, roll, v`.
  `pose()` lays the joints from those angles and adds the stroke as a travelling wave: angle = asin(A (dw sin g + K w cos g)), g = K s - phase,
  w = `wave(s)` from the KIND curve. Then: chest held stiff (`rigid`), fold limit (`round()`), fluke hinge (`feather`, `flat`, from s .86), `tailUp`, `bendX`, `sway`.
  `step()` is a follow-the-head chain: each joint takes the head's angle a little later (`lead`, `trail`, `ahead`).
- `WhaleVisit.way()` (life/pod.js) does not steer the Swimmer, it overwrites `hp` every frame: the body is laid on a depth curve
  `at(q)` over the distance travelled (breath humps `S.pk`, the last dive `S.dv`). HABIT[name].path holds the numbers of that curve.
  The stroke is then only an ornament on top, cut down by `S.room` (how much swing fits under the surface).
- The leap (`HumpbackVisit.breach`, life/hump.js) is a third law: its own integrator for place, pitch, roll, with `wet` (share of the body in water)
  blending water steering and free fall. Dolphins use a fourth (`leaping/flying`, `Swimmer.fly/launch`).
- Every change of law needs a join (`S.join`, `S.was`, `q.in`): this is where most snaps came from.

## Right and to be carried over (values)
- Humpback leap: out at 59 deg and 6.7-6.9 m/s, snout 6.8-7.3 m high, 2.5-2.6 s from out to hit, 65-70 % of the body out, roll 150-165 deg at the hit,
  fall 4.2 m/s stopped in about .6 s, middle 2.2 m deep at the lowest; run-up with stroke 1.15; back in the swim 6 s after the hit.
- Humpback fluke-up dive: stock 80 deg, bend over the top 48-49 deg with at most 11.3 deg a joint, flukes .183-.187 L (2.25-2.7 m) out,
  rise 1.1-1.3 s, seen 3.1-3.7 s, swing 64-78 deg/s, stock .35-.85 m out while the fin goes under.
- Breath timing per species (HABIT path `at`, `w`, `hi`, `lo`, `top`): nose, blow, fin order passed earlier; keep it. Flukes stay under in ordinary breaths.
- Stroke: flukes heave .21-.23 L top to bottom at full stroke (fin whale .15), flukes highest when K - phase = 1.4; a stride (.65-.85 L) to a beat.
- Pilot whale: back between melon and fin at most .02-.03 m under the straight line (`hollow`), head up .02.
- Companion takes the leader's dive at dive pace (at most 1.1 v), else it races.

## Formulas that fight each other
- way() writes `hp`; the stroke, `sag`, `tailUp`, `bendX`, `fold/round` all add to the same angles afterwards: each was tuned against the others.
- `sag` (tail hung low so the flukes stay under) against the stroke: it made the stiff bowed tail. Now sag only acts on a hump (`S.hu`), .06-.12.
- `room`, `glide`, `calm`, the gait's own pause and `cap` all cut the same amplitude; together they stopped the tail for 1-4 s in a breath.
- Phase: the gait runs by the clock, the path by distance. A lock (pod.js, "the hind body works") pulls the phase to the place on the way; it is a patch.
- The fluke hinge is a weight on the last joints (`sstep(.86, .98, s)`), not a joint: 20 joints give only two points behind s .9.
- `rigid` chest averaging against the path's curvature: it needed `fore/mid` and a bisection to keep the blowhole where the path wants it.
- Names: `S.lk` (the look-at-the-boat roll) was nearly reused for the lock; S is a bag without owner. A skeleton should own its state.

## What a skeleton has to deliver to the rest
- `B.P` (Float32Array, 4 per joint: x, y, z, and the 4th used by the skin), `B.Q` (frames per joint), the uniforms the skins read (`uF` flippers/flukes
  angles from `fins()`, `uTip`), `S.point(s, up, out)` for spout, drops, splash and stir, `B.wave(s)`, `B.len`, `B.v`, `B.vel`, `B.pitch/yaw/roll`,
  `B.phase`, `B.amp`, `tailSpeed()`.
- For the breath: when the blowholes are out (`S.breath`, `S.left`, `S.pk`), for the dive `S.dv`, `S.over`; for the leap `S.air`, `S.br.ph` (0-3),
  `S.br.t`, `S.br.out`; stir.js and `burst()` read these, and the buttons (`deeds`, `can`, `ask`, `hop`) set them.
- `S.srf`/`E.surf(x, z)` under each joint: the leap's `wet` and any buoyancy need it per joint, per frame.

## Measures that worked (keep them as the tests of the skeleton)
- `S/fauna/move/smooth.mjs` (`DT=phone` for uneven steps): change of speed between frames; limits joint 8, body 3, place .6.
  `S/fauna/m5/tab.mjs root name acts seeds secs` runs it over seeds, seas and both clocks.
- `S/fauna/move/tailview.mjs` + `S/fauna/m5/tvc.mjs`: slope at s .68/.84/.95 in a breath: range and longest standstill.
- `S/fauna/m5/ev.mjs` (dive numbers), `lp.mjs` (leap numbers), `S/fauna/move/big/chk.sh` (breath order), `S/fauna/hump3/pec.mjs` (flipper out).
- `S/fauna/m5/port.sh` brings a work tree into the live tree by patch, so others' edits stay.

## Traps
- First-order followers of a stepped target give a kink in speed: use two stages or a bounded acceleration. `max()` of two moving values kinks too.
- asin near +-1 and bisection give jitter of the last digit that the eye sees at 80 deg: use atan2.
- A hard joint limit (sandpile) is not unique and jumps; the penalty form (`round()`, power 7, Newton on the tridiagonal system) is smooth.
- Random numbers are drawn in order: one more draw (a gait flag) moves every later behaviour, so before/after runs differ in what they show.
- The measured animal in the tools is the last of the pod, often a calf at 2-8 beats a second: scale limits by beat and size.
- Large whales beat every 3-5 s: "no slope still for .6 s" cannot hold for them at their real beat; give the limit in beats, not seconds.
- bulge.mjs moves its grid with the animal: narrow rings left by a take-off count as jumps although no form switches; the hit's rings start at full rate in stir.js.
- Not done, left for the skeleton: flipper out in 3-4 of 75 breaths in a moderate sea (roll left over from the look below), white shark and sperm whale stroke
  (sperm whale tail range 4-17 deg in a breath), flippers and the water, under-water form of stock and flukes, camera `watch()` not checked.
