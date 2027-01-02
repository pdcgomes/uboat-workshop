# Movement of whales, dolphins, porpoises at the surface: hand-over (26 Dec, after round 2)
S = the working folder. Project uboat. Details and all numbers: S/fauna/move/READY.txt (READY 1, 2, 3).

## Code places
- src/life/pod.js: `HABIT` (values per species, `path: {...}`), `Pod` (dolphin, porpoise: `surfacing()`, bank, own top speed `S.vt`), `WhaleVisit.way()` (the path law), `WhaleVisit.step()` (pilot whale wander, roll, look).
- src/life/swim.js: `Swimmer` (20 joints; `rigid`, `RODW`, soft stroke cap, `wideTurn`, `spin2`, `slim`).
- src/life/hump.js: humpback's own visit (under water, breach, `fins()` flippers with `tuck`, `pour()` water off the flukes); body values `rigid .32, slim .74`.
- src/life/spout.js (water agent's): blow(), lap(), wash(). Modeller's: geo.js, skin.js, pilot.js; cetacean.js holds gait and flippers.

## The path law (way())
The snout runs on one path of depth against distance, `at(q)`; every joint is laid on the same path behind it (rope over a drum), so each part passes the same place and the lag between stations is distance / speed.
- Breath humps `S.pk` {q, w}: bell `(1-x^2)^3`, height `hi`, trough `lo`, width `w`, long swell under it `wb`, `peak`.
- Stiff chest: a beam laid on the path at `fore` (blowhole) and `mid` (its hinder end), found by bisection inside the frame (never from last frame's angle: that oscillates).
- `glide`: the stroke eases while the back is in the air. Stroke cap `fit` keeps the tail under; fluke tips are exempt.
- Last dive `S.dv`: angle ramp (`end` with flukes, `end2` without; length `ramp` / `ramp2`, start `off` / `off2`) plus a drum (`arch` / `arch2`, width `drumW`) that grows while the body passes. `stand`: in the fluke dive the last third straightens into the line of s .68, so the flukes stand. `shed`: the drum is gone before the stock comes by (fin whale: flukes stay under).

## Values now
- humpback: `end -1.4, end2 -.5, v 2.1, top 2.6`, path: see HABIT in pod.js; the last dive was retuned, see "Last dive and behaviours" below.
  Breath: lags .6/.8/.5/1.2/1.7 s (rope .7/1.1/.7/1.0/.8), 7.3 m out at once, blowhole .78 m, back 1.06 m, fin .87 m at +4 s. Dive without flukes: one steady nod to 29 deg. Under water: sweep .14 below 1.6 m/s (St .28), pace beside a boat capped 2.5 (see Large whales under water).
- spermWhale: `end -1.4`, path `arch .14 ramp .28 drumW .4` (rest as before): flukes 2.94 m, stock 71, root 68 deg.
- finWhale: path `... arch .05 shed .62`: stock and flukes under (-.33/-.26/-.10 m), back 1.44 m.
- pilotWhale: path unchanged; blow called when the blowhole is over the water (.1-.3 s after it clears).
- dolphin (third state): `surfacing()` steers by the height of the blowhole over the drawn sea (`S.nose`): comes up at one flat angle (.24), rolls over at .13 m, held at .14 m, whole fin brought out for .32 s (`S.finOut`), then let down. The later of two neighbours waits just under the surface (`rolledAt`, `riseAt`). Less bank during a breath. `S.finT` belongs to spout.js: do not reuse it.
- porpoise: pace in the roll at least 1.8 x own factor; head and fin out together .1 s; out 1.4 s.

## Large whales under water (READY 4)
- Sperm whale: HABIT `below 1.38` (pace under water only), `slim .8`, `veer`: `WhaleVisit.veer()` makes one wide turn away from the boat when abreast of the watcher, with `spin2` as the roll.
- Fin whale: `glide [5.2, 7]` in cetacean.js (only when `S.low`, under water), `apart 1.7`. Groups that come the other way (`cs`) now start in their own places; before, they swam through each other.
- Humpback, boat over 1.9 m/s: act `pass` in hump.js: met ahead at its own pace (1.2 to 2.3), rolls to look, left astern. Before it started behind and never came up. A watcher on its line is passed underneath.
- `fold` (swim.js pose, .18 rad for the humpback): the sharpest bend between two joints; the rest goes to the neighbours, the tail keeps its angle. `lay` takes back the height this gives the stock.
- Pilot whale `trim`: the old corrections did not show because they were 1 to 3 deg and smoothed away, and came before the tail was still. Now one correction per flipper .8 to 1.8 s into a glide, then every 1.4 to 3.6 s.
- Scripts in S/fauna/move/big: `chk.sh root tag` (all breaths and dives), `under.mjs`, `flip.mjs`, `fold.py`, `belly.py`, `jobs.cjs` with swim/surv2.cjs (strips under water, 80 s each).

## Open
- The three big_*.jpg strips were taken before the flukes' faces were turned right side out (`flip: true`).
- Sperm whale's last dive has the same roof the humpback had (25 deg in one joint near s .5). `fold .2` cures it but lifts the stock half a metre out of the water; needs its `lay` retuned.
- Hull distance of the humpback fell to 6.6 m stopped / 5.5 m at 3 m/s (was 9.9 / 8.2) because it travels at 2.1; still clear, not re-tuned.
- Dolphin beside a moving boat and the porpoise have only been judged by numbers; no usable close film of the porpoise yet. Moderate sea not filmed.

## Scripts (S/fauna/move, all `ROOT=uboat node ...`, no browser)
- `trace.mjs name flow seed secs 0 out.json '{"blows":2,"flukes":true}'` (flukes:false forces the dive without flukes; NOWAVE=1 = path only), then `lag2.py`, `bh.py out .19 .066`, `plot.py out t0 t1 x.png`, `dive.py out t0 t1 strip.png step cols` (outline strip), `flk.py` (flukes), `nod.py` (chest pitch).
- `clear.mjs dolphin|porpoise flow` (blowhole clear, timing), `drops.mjs` (drops off the flukes), `pwb.mjs` (pilot blow delay), `gaps.mjs`, `jd/hullall.mjs`, `jd/blowat.mjs`, `jd/group.mjs`, `jd/seen.mjs`, `jd/jerk.mjs`; biologist's `S/fauna/swim/swim.mjs`, `bow.mjs`.
- Films: `film3.sh hb|hd|sw|do|po a|b root` (camera fixed in the water, lifefix.cjs), `pair.py before after out.png step first last scale`. Before tree: S/prev71. A film takes 8-15 min with others at work: split or run in the background.

## Traps
- A fixed camera loses a dolphin beside a moving boat: use S/fable2/lifepic.cjs (camera follows).
- Films read the live tree: no half-saved files while one loads.
- `T.ramp` once applied to both dives; the dive without flukes has its own `ramp2/off2/arch2` now.
- Two emitters wet the flukes (pour() in hump.js, the curtain in wash()): change both together.
- `idleNow` is a floor under the stroke: scaling `amp` alone does nothing at low pace (`slim` scales the result).
- Humpback's HABIT `v` changes hull distance and breath gaps: run hullall and gaps after touching it.

## Sheets (S/fauna/move)
g2_hb.png humpback breath, g2_hd.png humpback last dive until the flukes are gone, g3_do.png dolphin breath beside the boat under way (before S/prev71 left, after right), g2_sw.png sperm whale's flukes (after only, .8 s steps).

## Repair round
- Dolphin beside the boat (was the worst open fault): two causes. `E.surf` had no bow wave (now has), and the drawn sea has short waves the reckoned one lacks. pod.js `seaFix()` asks the sea's probe (drawn.js) for one point per animal near the camera and adds the difference (`S.fix`, at most .35 m).
- `seaFix()`: the answer is about .1 s old; a dolphin asks for the water its blowhole is about to reach (.1 s x pace ahead). This narrowed the spread of its height. Porpoise as before. Weight limit .03 L (porpoise .02).
- Against the drawn sea with short waves (sim, medians), dolphin at 5.8 m/s: blowhole .17 (2 % of breaths under .10), back .22, whole fin .40 s, belly out in 4 % (was 29), neighbours under .3 s apart 0 of 413 (was 78 of 471). At 0: .18/.22/.33 s, blowhole under .10 in 4 %, belly 3 % (was 22). OPEN: the whole fin varies widely (5 to 95 %: 0 to 1.3 s at 0, .2 to 1.0 s at 5.8); at 0 a quarter of the breaths show it under .2 s. Porpoise at 0: fin whole .57 s; at 2.5 m/s .70 s. If it looks too high or low: `up > .13` and `now > .14` in `surfacing()` (metres).
- hump.js `fins()`: `low` keeps the flippers down on the last dive (least .61 m under, was out of the water).
- Sperm whale `lay .05, layIn -.1, layOut .5`: the stock stays .15 to .21 m under until the flukes rise; `arch` left at .14, since a smaller arch did not help and cost fluke height.
- Flippers: `tuck` in dolphin.js [raised, swept back, share of trim left], read in cetacean.js `fins()`; other species have none. Side view 27 deg below the body line by reckoning (5 to 95 %: 17 to 37), was 39 (12 to 65) by the same script.
- More scripts there: clear3.mjs (as clear2, and belly, flippers, gap between neighbours), pecang.mjs (flipper angle), rollb.mjs (bank at the blow), dol.sh + dol.cjs (a breath and under water in one browser run; the last metres of a rise must run with the picture on, else the drawn sea is not read back).
- Scripts in S/fauna/repair (need ROOT): sim2.mjs (sea with bow wave from wk.json, SHORT=1 short waves, PROBE=1 the read-back two frames late), `clear2.mjs species flow seeds`, flip.mjs, stock3.mjs, fl.mjs.

## Last dive and behaviours (this round; scripts in S/rare)
- Humpback's last dive: `standIn, standL, standLag, standA, standB`: the stock comes over the top bent and straightens later. `drum2, drumW2, go2`: the dive without flukes keeps its old values. Clock `S.dv.s0` is set anew until the last breath, less `early` (.06). Before, it depended on how far ahead the dive was planned, and an ordered dive had a gap of 1.1 to 1.3 s. Very touchy: .01 of `early` is .3 s of gap.
- Result, 8 seeds, calm, at 0 and 5 m/s, ordered and of its own: fin under to flukes out .33 to .57 s; flukes .16 L (1.96 to 2.32 m, by flk.py .12 to .17 more); stock up to 80 deg; joint at most 11.
- OPEN: bend s .68 to .92 reaches 55 deg (wanted 40 to 50). Flukes under 2.3 m for whales shorter than about 14.2 m. Moderate sea, one seed: gap 1.6 s, a wave decides.
- Breach (hump.js): deeper run-up, .75 to .9 rad; the back stiffens slowly; returning to the way without a jump. Out at 64 to 74 deg, 6.7 to 7.1 m/s, snout 6.9 to 8.4 m, 2.5 to 2.8 s to the splash.
- Splash: foam farther out than the map round the boat was lost (wet.js `map`: drawn as its own patch now, also raised by the animals' forms, `lifeUp`). stir.js: no smooth mound over a whale that has just fallen in.
- Orders: visit.js `deeds()`, `can(E)`, `ask(key, E)`, `orders()`, `due(key)`, `hero`; life.js `can()`, `ask(key)`; main.js control `live`; boatview.js row `deeds`. New one: an entry in `deeds()` and a button. What else is worth it: S/fauna/BEHAVIOUR.md.
- Camera: main.js `watch()`, humpback `best.br`, dolphin `act` (the eye waits over the water; before, the leap was cut off by the upper edge).
- Scripts: `app.cjs out ui,leap,dive,hop,sperm,why` (real page, buttons pressed), `gap.mjs flow seeds 0 humpback [nat]` (its sea argument does nothing), `ask.mjs`, `one.sh`, `brk.sh`, `cmp.mjs`. A single seed is not a test of the dive: run gap.mjs on 8, ordered too.

## Humpback dive, handed over
(Added 22:00: the live pod.js and hump.js now hold these values (ride .425, calm .73, standA .663) and further changes by the later work. Do not apply pod.patch / hump.patch any more. "UNTOUCHED" below was true when written.)
State: the live hump.js and pod.js are UNTOUCHED by this work. The better state is in a copy: S/fauna/hump3/w (whole tree), as differences S/fauna/hump3/pod.patch and hump.patch against the live files of 20:43 (unchanged tree: S/fauna/hump3/before). Never seen in a picture, numbers and outlines only (ol.png: first block new, second block old).

Causes
- Gap between fin and flukes: the arch was too low for the hind body and `lay` .083 pressed the whole whale down just as the stock came by.
- The sea: the body hung on the mean water of its whole length, .75/s behind, tilted with it. In a moderate sea a wave drowned the stock or left the fin standing. Fix `ride` in way(): from the start of the last dive the height is the mean water at s .60/.72/.84/.96, the tilt fades to 0. With it calm, moderate and flat give the same dive.
- The stroke went on during the dive and moved the flukes by chance. `calm`: share of the stroke taken away.

Values that worked (path of humpback): go .788, arch .147, lay .029, layIn .004, layOut .54, off .198, ramp .12, drum .368, drumW .777, calm .73, ride .425, standIn .655, standL .177, standLag 0, standA .663, standB .868 (early .06, stand 1 as before).
Result, 8 seeds each, calm and moderate, at 0 (of its own and ordered), 2.5 and 5 m/s ordered, 63 of 64 dives read (in the 64th the script took an earlier breath): when the fin goes under the stock is .34 to .76 m out (was -.15 to -.66); the highest point is never under .32 m until the flukes show; flukes .03 s before to .33 s after the fin; flukes .160 to .17 L, 2.0 to 2.4 m (2.3 only from about 14.2 m of length); stock 79-80 deg, bend 48, joints near the water about 11, flukes hang 8-9 deg behind at 45.

NOT cured, and probably what looks like a snap: the stock goes from 12 to 73 deg in about .8 s, up to 90-109 deg/s (old state 98-117). The search always drove `standL` to its lower end; asking for a slow rise (standL .45 to .6) cost the bridge or the height. The chest also tips from -25 to -73 deg within 1 s. A new law with a limit on angular speed and acceleration is better than more values here.

Flipper in the breath (hump.js fins(), hump.patch): near the surface (`air`, axis less than .3 L under) no large movement begins, the arm is held at .04 at most, the lolling is cut to 40 %. By reckoning, calm: 0 of 139 breaths with the tip over .3 m (was 4 of 138). Moderate: still 7 of 151 (was 15 of 152), up to 1.14 m, always with the arm low but the body rolled 30 to 44 deg: `maxRoll` .18 near the surface does not hold there. The source of that roll was not found.

Failed: more `arch` alone (the fin stays out longer than the stock gains); negative `lay` as a lift; long `standL`.
Other whales: sperm whale at 0 and 3 m/s frame for frame the same as before.
Scripts (S/fauna/hump3, ROOT=tree): `W=calm,moderate node dv.mjs humpback - flow [ask]` (dives by numbers in the real calm and moderate waves, against the sea with the hill the animal lifts), `op.mjs` (search), `ol.mjs` + `ol.py` (outline strips), `pec.mjs` (flippers), `sim3.mjs` (simulation with the real spectrum).

## Fifth round: leap, dive, tail law, smooth joins (in the live tree)
- Read `rig_lessons.md` first: movement is to be rebuilt on a skeleton; no further laws in pod.js, swim.js, hump.js.
- hump.js `breach()`: one integrator weighted by `wet`; no switch of law at take-off or hit. `burst()` untouched.
- swim.js: `round()` (smooth joint limit), `most()` (soft max), two-stage `vary`, `fly()` keeps its turn (pitch, yaw) and lets it run out, hinge `hg`.
- pod.js way(): sag only on a hump (`S.hu`), `S.work` + phase lock (beat1/beat2), `least` (floor of the stroke), `hollow`, `headUp`, join with matched speeds.
- smooth.mjs, worst of 6 seeds, calm and moderate, 60 and phone, joint / body / place. Before: leap 165 / 181 / 18.1; dive 97 / 29 / 2.2; swim 111 / .9 / 3.6.
  After: leap 8.1 / 2.1 / .57; dive 3.9 / 3.0 / .46; swim 3.5 / 1.6 / .31. (Leap joint 8.1 on one seed in the run-up: over the 8 by .1.)
- Dolphin: body at jump-to-air 95-122 -> at most 18.7 (its swim level); joints are the 8 Hz beat of the calf itself (unchanged).
- Pilot whale tail in a breath (tailview + m5/tvc.mjs, 6 breaths): range s .68/.84/.95 before 32-63, after 28-74; longest standstill at s .95
  before .5-1.6 s, after .4-.8 s; at s .84 .5-1.35 s; at s .68 .8-2.4 s: not within .6 s. Stroke never under .56 (was .03-.2). Smooth: joint 52 -> 61 (hinge).
- Fin whale, sperm whale, humpback: range and standstill hardly changed (they beat every 3-5 s); tail end no longer hung .1-.19 L low.
- Not done: m5_dive, m5_swim sheets, under-water form, camera watch(), flipper out in a moderate sea (3-4 of 75 breaths), bulge at the hit (stir.js rings).
- Sheets: `move/m5_pilot.jpg` (after only), `move/m5_leap.jpg`. Tables in `m5/tab_before.txt`, `m5/tab_live.txt`, `m5/tail_tab.txt`.
