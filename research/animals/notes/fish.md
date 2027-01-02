# Fish, sharks, jellyfish: hand-over (26 Dec)
S = the working folder. Project uboat, files src/life/{fish,jelly,shark,sharks}.js.
State of the tree: working, `node tools/test.mjs` ok, nothing committed. swim.js, geo.js, skin.js never touched.

## Done (swimming) - all in the tree
- Bluefin (fish.js, `leg()` and `step()` of ShoalVisit): wide courses, per-fish turn radius `C[]`, school course `course/cw/cR/file`,
  berth from the eye (run laid `n*1.05+5..10` m to one side; `foe` radius 7 m), no fish across the school (heading limit .36 rad
  about `this.course`, feed-forward `this.cw`, `pace` instead of doubling back), pitch limit `steep`.
  Numbers: turning 14-20 %, bank 11-12 deg, closest pass 3.7-11.6 m about every 2.3 min, over 30 deg off .2 %.
- Jellies (jelly.js `ropes/frame/curl/threads`): chain threads with drag, slip, vortex rings; stretched .89-.90 median.
- Sharks (shark.js `Shark.step`, `SharkVisit.step/keep`; kinds in sharks.js): radius per turn (`rT`, `tight`, `wideR`, `urge`, `reach`),
  one head swing per beat, fin trims (`trim[]`), own top speed (`top`), stamina (`wind/puff/spent`).
- Gate 1 (biologist): all YES after repairs. Scalloped slots wider (`S.slot` in `begin`, repulsion in `keep`): nearest .89/1.37/2.40 L.

## The two wishes: both IN the tree, measured, NOT yet shown to the biologist
- Sharks straight runs (shark.js, block "now and then it simply holds its course", fields `S.run/S.free/S.hold/S.calm`):
  straight (under 2 deg/s) great white 25 %, blue 31 %, smooth hammerhead 32 % (were 9/14/23). Great white beat .40, speed 1.13 kept.
- Compass (jelly.js): `period: [2.4, 3.4]` -> beat 2.03 -> 2.58 s. Both jellies: heading held 12-38 s then a new one
  (`a.hold/a.tm/a.nt`), axis turns during the squeeze (`.03 + a.sq*.8`): thread tip angle 95 % 17 -> 25-26 deg.
  Link never longer than 1.2 l after the speed clamp (was a tear up to 4 l with fast turns).
- Open: hammerhead turning share rose 57 -> 67 % with the wider slots; biologist not asked whether that is a no.

## Body and skin (stage B): NOT in the tree. One untested attempt for the mackerel is kept as a file
`S/fauna/hand/fish_mackerel_skin_untested.js` (drop-in fish.js; swimming output identical), one look: `S/fauna/hand/mackerel_skin_attempt.jpg`
(top: fish 3 at .7, 2, 6 m; bottom: 20 frames later). It compiles, flanks are silver, single fish flare. Not judged, not compared with prev71.
What it does, and what I learned:
- Mackerel. Survey (S/fauna/SURVEY.md section 4, board boards/mackerel_vs_photo.jpg): no silver, fins stand up as teeth, belly too deep,
  all alike, stripes only upper third. Attempt: (1) mirror with upright platelets (Denton and Nicol 1965): in FRAG, `plate` set by the
  skin text; the normal given to lifeLight is turned towards the fish's rolled side axis (`varying vR` from VERT), each scale a little
  off (`n2` now sampled one value per scale, `K.scl`). An upright fish then shows the water beside it, a rolled or banking one the
  light from above: flashes run through the shoal in a turn with NO change to movement (roll `Q[]`, flash `Z[]` already exist).
  (2) `sil` .90 on the flank, white belly, blue sheen under the back, stripes above h .59, per-fish tone from `vI.z`.
  (3) first dorsal laid back, second dorsal/anal/finlets low, belly rows 8 % shallower. (4) fins: `thin` and a lighter tone towards
  tip and trailing edge (`vB.z` span, `vB.w` chord).
  Still to check: from below and through the surface (job mkS broke off), whether the flare is too strong at .7 m, cost on a phone.
- Bluefin: same shaders (VERT/FRAG are generic over KINDS), so `plate` in its skin text gives the mirror flank at once; survey wants
  larger eye, mouth line, pectoral as a real fin (it is one: part 7, folded in VERT by `iR.w`), smaller duller finlets (part 8).
- Compass jelly / mauve stinger (survey sections 8, 5; boards jelly_vs_photo.jpg, pelagia_vs_photo.jpg; ref/compass_b.jpg, pelagia_c0.jpg):
  not started. Wanted: oral arms as soft ruffled ribbons (now beaded threads / a spine with spikes; arm width `armW`, drawn from
  the same chains `a.str` with `S.arm`), clear milky bell with the inside seen through, bright rim edge-on, lappets at the rim;
  compass: 16 brown V marks, warm tones kept near. Bells must scatter light, not be painted. Look at pilot.js for the level that passed.

## Kit and rules
- Light: `lifeLight(W,N,V,alb,rough,sil,thin,occ)` in skin.js (note at its top). Under water `sil` mixes in `lifeDeep(R)` + sun glint;
  `thin` is weak under water (.15). At most 16 samplers; fish use 2 noise fetches per pixel: keep it at 2 (shoal of 400).
- geo.js `Build.body(rows)`: row = [s, top, bottom, half width]; `fin(le, te, {thick, part, place})`; aB = (s, part, u, v).
- Swimming output must stay the same: `node fish.mjs mackerel 0 200 5,9,14 | cmp - base/fish_mackerel_0.txt` in S/fauna/swim.

## Scripts (S/fauna/swim unless said)
runall.sh <dir>; fish.mjs, swim.mjs, fins.mjs, jelly.mjs (biologist); turns.mjs, jump.mjs, jm.mjs, bench.mjs, still.mjs (mine);
o_stack.mjs, o_dist.mjs, o_pol.mjs (biologist, gate numbers). ROOT=<tree> selects the tree; prev71 = S/prev71.
Numbers: base/ (before), fin/ (16:18), g1/ (after gate 1). Milestones READY.txt. Strips out/strip_*.jpg.
Pictures: S/fauna/fish/shot.sh <tree> <outdir> mk.cjs (waits for fewer than 3 browsers; jobs mkN near, mkS shoal far/below/above).
Backups: swim/orig/ (before all), swim/*_gate1*.js, fish/fish_swimdone.js = fish.js now in the tree.

## Traps
- One job takes 2-5 min in the software renderer; a `cond` that never comes true runs to the timeout (great white glide).
- surv views are offsets (ahead, up, side, target height, rel); from above gives only the sea surface unless the animal is shallow.
- Bluefin: steering a fish straight at its slot makes it circle or cross the school; use speed (`pace`) and small sideways easing.
- Jelly threads: no velocity from the bending step (jitter at other frame rates); velocity only from drag and a taut link.
- Shoal `this.r()` is the swimming random stream: draw nothing new from it for looks.
- In one-line shader strings only /* */ comments. No names of persons, models or AI in project files.
