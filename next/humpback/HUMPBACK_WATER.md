# Humpback and its water: splash, run-off, blow. Preparation, 1 Jan 2027

Read: `/home/user/uboat/src` (the skeleton work of 28 Dec is in it), the reef `reef/work_mp`, `bubbles/`, the notes in `fauna/`, the strips of 28 Dec beside the photographs. No browser.
**In one line:** the water simulation the whale needs exists and is in the boat's sea. What is wrong is mostly how thrown water, foam and breath are *drawn*, plus a body that falls too slowly. No new simulation is needed.

## 1. What is there

Costs: counted from code or older notes. **No part has been timed on a phone**; ms on a phone are estimates.

| Part | Does | Cost | For the whale |
|---|---|---|---|
| **Boat** `hullside.js` FILM, FLOW | film on the plating, drains faster where thick | 2 passes of 1024 x 224 | the law yes, the class no (bound to the hull) |
| `hullside.js` POUR | water from flood slots: whole for .5 m of fall, then strings, then drops | 6 x 9 mesh a slot | **yes: this is the curtain off the flukes**, hung on another edge |
| `hullside.js` SHEET, DROP | bow sheet tearing into drops | to 15,000 drops, no processor | look of the torn rim |
| `surface.js` DRAIN | water draining off the deck in threads | in the paint | threads for back and flank |
| `spray.js` Spray | sheets, drops, mist | 1800 (Light 900), processor | no, `splash.js` is better |
| `wake.js` track, `stamps` | foam and smooth water that stay in place | in the sea's passes | **in use**; above 1.3 solid white |
| `wake.js` waves, `breakers.js` | bow wave, breaking crests | | no; whale waves come from the patch |
| **Reef** `bubbles/src`, `plume.js` | diver's breath, rings, foam patch | study 4.5 to 7 ms processor, played back under .4 | **yes, from step 1 on: section 6** |
| **Animals** `life/patch.js` | 27 m of sea moved by the real body (volume, added mass): hollow, walls, rings | .51 M cells a picture, some 20 passes; Light 64², asleep 0 | **in use, keep** |
| `life/splash.js` | thrown water: jet at the line of entry, closing jet, film off rising skin, air taken down; lands as rings and white | 64² pieces (Light 40²) of 36 (14) drops: to 147,000 points | **in use; keep the sums, redo the drawing** |
| `life/stir.js` `stamp()` | white and smooth patches into the track | small | in use; footprint 45 s |
| `life/spout.js` `blow()`, `jet()` | breath, 280 puffs and drops in .46 s | pool 2200 (900) | in use, too weak |
| `spout.js` `drip()`, `hump.js` `pour()` | single strings off the flukes | same pool | replace by the POUR sheet |
| `life/skin.js` `lifeSheet`, `lifeFilm` | wet shine and film | 1 to 2 looks | in use; **one** freshness number for the whole animal |

`hump.js burst()` and `pod.js splash()` stand back in the boat's sea (`E.thrown`). The other whales use the same parts: fin and sperm whale `jet()`, the small ones `burst()` in `spout.js`.
**Gap:** the reef page builds no sea (`Ocean` and `Water` are made only in `seascene.js`); it has its own light net and a surface seen from below. "Shared water" today is shared code. And a rock that stands still moves no water in the patch: waves do not turn back from it.

## 2. What nature does

[P] paper read here · [S] seen in a search extract only (the publishers' pages are blocked) · [F] measured by us on photographs · [C] own sum from a known law · [E] estimate.

| | Number | |
|---|---|---|
| **Blow** height | 3 to 4.9 m (10 to 16 ft, NOAA Stellwagen) [S]; our sheet says 2.5 to 3 | width .6 to 1 of height, one bush from two nostrils [E] |
| speed, drops | out in 1 to 1.5 s, most in the first .5 s, 15 to 40 m/s at the nostril; fine drops hang, a few of some mm fall back [E] | filmed by Horton 2017, figures not reachable; drop sizes not found |
| hangs, wind | 2 to 4 s, longer in cold still air; drifts with the wind at once [E] | |
| **Leap** | leaves at 6.1 ± 1.8 m/s, pitch 56 ± 13°, roll 119 ± 57°, 63 ± 19 % out [P] | 46 leaps, Segre 2020 |
| speed at the hit | 4 to 5.5 m/s (middle falls 1 to 1.5 m) [C] | ours 3.4 to 4.2 |
| tail goes in first | its own splash .2 L high, before the chest lands (`breach_7`) [F] | |
| crown | wall .25 to .32 L, top .37 L: 3.5 and 5 m for 13.5 m [F]; needs 8 to 10 m/s, back down after 1.8 to 2 s [C] | length about 1.8 L (23 m for 13 m) [F] |
| side sheets | 20 to 50° from the line of contact, torn rim, fingers, gaps; highest .5 to .8 s after the hit [E, from photographs] | |
| how dense | **closed white** in `breach_7` [F]; 3 % water in 2 m of 2 mm drops lets nothing through [C] | ours is a veil |
| hollow, second jet | .8 to 1.5 m deep (v²/2g) [C]; closes after 2.3 to 2.5 √(R/g) = .8 to .9 s for a disc (Bergmann) [S], longer for a long body: 1 to 1.5 s [E]; jet .5 to 1 of the crown, narrow [E] | |
| foam | single breakers fade with a time of .2 to 10.4 s, larger ones longer (Callaghan 2012) [S]. Here: solid 5 to 8 s, lace to 20 s, pale to 30 to 60 s [E] | |
| **Tail slap, flipper slap** | no measured height found. Edge 5 to 9 m/s, fan 1.5 to 3 m, flat and wide; white for 3 to 6 s [E] | a tail that *slides* in throws almost nothing |
| **Run-off** | curtain along the whole rear edge, thickest in the first 1 s, threads to 4 s [F] | falls 2.5 m in .7 s [C] |
| thickness | 5 to 10 mm at first [E], a few tenths of a mm after 1 s [C, Jeffreys]: 250 to 500 l off a leaping whale [E] | then only shine, 10 s and more |
| **Footprint** | as wide as the flukes (3.9 m measured on one humpback), smooth; over 4 min in a heat picture (Churnside) [S], "up to several minutes" (Levy 2011) [S] | ours 45 s |

## 3. The plan

Kept: one physical rule for all parts of all animals, no hand-placed forms, nothing that shows may switch.

**How the body pushes the water.** The skeleton gives place, speed and wetness of each bone. The bent mesh goes into the patch, which makes hollow, walls and rings. New: each bone also carries **how long it has been out and how fast it left the water** (`rig.js` has `wet[]`; old bodies get it from height). Run-off, shine and curtain read these two.

| | Simulated | Faked | Carried by |
|---|---|---|---|
| **Splash** | hollow, walls, rings; flight and landing of some 1,700 pieces | sheet, holes, fingers, density, light; spray and mist | `patch.js`, `splash.js` with a new look; rim taken from `hullside.js` SHEET |
| **Run-off** | time and speed of leaving per bone; the edge's own movement | film thickness by a law of time and slope; threads as a flow map; curtain as one mesh on the rear edge of flukes and flippers, and on the chin | `skin.js` + DRAIN threads; POUR on the animal's edge; drops through `splash.js`, kind 2 |
| **Blow** | start and strength from blowhole height and breath; drift with the true wind | puffs; a dense core for the first .3 s, then torn and thin | `spout.js jet()`, `wet.js` PUFF |

**What the strips and the code show (causes still to be proved by one switch each):**
1. *Splash is a see-through dust cloud with upright streaks.* 1,700 pieces of 2.8 l are about 5 t, enough for a closed wall [C]. So the amount is right and the drawing wrong: too few, too even, too transparent drops. Make coverage follow the water along the line of sight: closed at the foot, torn at the rim.
2. *Foam is a white plate with hard edges.* `splash.js` FOAM: one landed piece can fill its cell to the maximum, neighbours fill the gaps, and every patch fades with the same 9.5 s, dive or leap. Let the white add up in small shares, and let its life grow with its amount.
3. *Fountain at the tail of a quiet dive.* The flukes count as a slam. Look at speed *across* the blade: edge-first throws nothing.
4. *Blow hardly seen.* Asked height is 2.8 m and the cloud stands at 2.3 to 2.7. Raise to 3 to 4.5 m by animal, and make it dense at first.

**Smooth transitions.** A piece goes sheet, strings, drops, rain, foam by its own age. Curtain and film fade with the bone's time out of the water. White passes from window to sea only where both overlap. The quality level changes between visits only.

**Budget on a phone [E, to be replaced by step 0].** High: patch 1 to 2 ms, splash sums .3, drawing 1 to 2.5 for the 3 s of a leap, curtain .3, blow .3, film .2. **Limit: 3 ms usual, 5 ms at the peak of a leap.** Medium: 20 drops a piece instead of 36 (new). Light: 64² cells, 40² pieces, 14 drops as built, and no curtain threads; limit 2 ms. If it is too slow: first fewer drops, then a smaller picture for the splash, last a coarser patch. Never leave the splash out.

**How it is measured.** Same seed, camera and moments, old over new, beside photograph or film at one scale: wall and top in L at .2, .5, .8, 1.2 and 2 s; background seen through the foot of the wall (under 5 % at .5 s); light to dark inside it (5 : 1); area of solid white and lace at 1, 3, 6, 10, 20 s; blow height at .5, 1, 2 s; share of the fluke edge with water at .3, 1, 4 s. Then the blind reviewer: water marks now 3 to 5.5 of 10, aim 7.

**Steps, in order. After each there is something to see.**

| | Work | First thing to see |
|---|---|---|
| 0 | Time patch, splash, breath and the reef's plume on the phone, each on and off, low power mode off | a short table of ms |
| 1 | Splash drawn closed and white, on the leap as recorded | one leap, old over new, beside `breach_7` |
| 1b | **The same leap from below:** air of the landing through the shared air module (section 6) | the white cloud under the landing, old over new |
| 2 | Foam: adds up, breaks into lace, smooth water after it; **fed by the air that comes up**: boil, then milky water | a tail dive followed for 20 s, above and below |
| 3 | Blow: height, dense start, wind; **starts under water** with air leaking from the blowholes | three breaths, calm and moderate; one from below |
| 4 | Body: the fall and the bow (section 4), beside steps 1 to 3 by a second pair of hands | the leap without water |
| 5 | Landing tuned on the new fall: tail splash, crown, side sheets, second jet | the whole leap as film |
| 6 | Time out of water per bone; curtain and threads; film on back and flippers; **air threads off the tips, bubbles on the skin** | tail dive close up, slow, above and below |
| 7 | Footprint to some minutes, fin and sperm whale looked at once | dive from above and below |
| 8 | Medium and Light, phone, blind review, joining the best parts | the page on the phone |

Tail and flipper slap come after that if wanted: **they do not exist as movements yet**, the water for them does. Step 1 can begin at once.

## 4. Faults of the humpback itself

Review 111 (sides told apart by matching its pictures to the films): the skeleton version won all 6 strips, movement marks 5 to 6. Its faults and my own measurements, heaviest first:

| | Fault | Water hangs on it? |
|---|---|---|
| 1 | **Falls at 7 to 8 m/s² instead of 9.8.** By reckoning some 13 % too slow at the hit, a quarter less energy, so a lower crown | **yes, first** |
| 2 | **Jerks in the leap** (body 6.7, limit 3). The patch can turn a jerk into a false wave or splash | **yes, first** |
| 3 | **Stiff as a torpedo in the leap**: bend at the waterline 9 to 12°, wanted 14 to 60; no bowed back, head not last. Decides where the crown starts and that tail and chest land one after the other | **yes, with 1** |
| 4 | **Tail dive in two halves**: from back to finished flukes, high bent stock missing; in moderate sea flukes edge-on, as a hook, not spread | **yes, before step 6** |
| 5 | Breath: sinks level instead of rolling; back too low in 3 of 6 animals in calm, bobs in waves; fin lingers 1.8 s in 1 visit of 10 | no |
| 6 | After the hit it keeps .67 to .72 m/s of way (limit .5) | a little |
| 7 | Gains speed in the run unevenly; flukes look narrow; a calf's leap jumps (calves do not leap for now) | no |

So 1 to 3 go before step 5, number 4 before step 6. Steps 0 to 3 wait for nothing.

## 5. Questions for the person

1. **Is there a film of a breach, a tail dive or a blow that looks right to you, above all from under water**, your own or a link? A seal or dolphin going in helps too. We have only photographs; research sites tried are blocked from here, film sites were not tried.
2. *Decided 1 Jan:* tail slap and flipper slap later. 3. *Decided 1 Jan:* the reef's real surface after the whale.

## 6. Air under water

Added 1 Jan. Boat, shared module ("any source gives air") and its first trial, a falling drain, are a study of their own (branch `air-study` of uboat-workshop). Here is the whale's side.

**In one line:** the look exists (the reef's plume) and so does the account of the air (the bench), both tied to a diver's mouth. The air that goes down with the whale must be the air that comes up as foam.

### What we have

| | Does | Cost, how many | Must change |
|---|---|---|---|
| **One air bubble** (bench) | .5 to 100 mm: speed, path, wobble, dome; beads off the edge | 1.5 ms processor, **one** | stays a bench: gives the rise speeds |
| **One breath** (bench, `bubbles-in-progress`) | joins, tears, froth, hump, rings, bursting domes, foam; the air adds up | 4.5 to 7 ms, **one**, never on a phone | 1.8 l from a mouth, grid .5 m wide, gentle boil only: a workshop tool that computes records |
| **Reef** `plume.js`, `plumeroof.js` | plays 6 such records on the graphics card: domes, balls, froth, haze, growth, stone roofs, rings | processor .02 to .4 ms; **9 breaths**, to 11,600 quads; card not timed | bound to face, chin, `breather.js`, one amount, only rises. Needs any moving point, amount, starting speed; records for curtain, thread, burst |
| **Boat** `motes.js` | 6000 bubbles and clouds from any place, 96 cones | processor, not timed | coarse, no joining, ends without foam |
| **Animals** `splash.js`, kind 3 | air taken down by a landing | in the splash | all rise at .2 m/s, **vanish without foam**, look like white grains |

Sound: ringing bubbles by size exist (`divesound.js`, `sound/core.js`). With the eye under water a whale's breath is not drawn at all (`spout.js`, `if (E.under) return`).

### Where air comes in, and what the whale hands over

Always: place, direction, litres per s, size spread, speed of the moving body; also width and a fixed number of its own, so that no two look alike.

| | Number | Hands over |
|---|---|---|
| **Landing** | 1.5 to 3 m³ of air, 1.5 to 3 m deep at once, 4 to 6 m with the body; 3 to 5 m wide, wider by a fifth of its height [E] | line of contact, down; all within 1 s; .1 to 30 mm |
| **Threads** off flipper tips, flukes, chin | 1 to 3 cm thick, 3 to 8 m long, twisted, 2 to 4 s; only from parts just out of the air [E] | tip and edge bones; 1 to 3 l/s; 1 to 8 mm |
| **Skin and folds** | 10 to 20 l, off in 2 to 5 s [E] | areas by time under water; 10 l/s falling to 0; 1 to 10 mm |
| **Blowholes** | breath starts just before the surface [S]: .3 to 1 s, .5 to 2 m deep, 10 to 30 l. Let go at depth: a string every 1 to 3 s [E] | two points on the head; 20 to 40 l/s; 5 to 100 mm |
| **Nets, later** | 3 to 5 m down, columns 1 to 1.5 m wide, mostly over 2 cm, clouds 4 to 7 m (Hain 1982) [S] | blowholes; 50 to 200 l/s [E] |

**How it thins.** From 3 m up [C]: 20 mm in 6 to 9 s, 5 mm in 12, 1 mm in 20 to 30, .2 mm in 2 to 3 min, .1 mm in 10 min. 1 % of air in 2 mm bubbles is closed white within some .2 m; .01 % in .2 mm bubbles is milk, seen through for 1 to 2 m [C]. So **white 5 to 8 s, torn to 15 s, milky for minutes** [E].

**Boil.** The cloud rises as a whole at .4 to .8 m/s [C]. 4 to 15 s after the hit: from above a pale, smooth, spreading hump of 1 to 3 cm with froth at its rim; from below a white ceiling with bright holes [E].

Others, [E] unless marked:
- **Pilot whale:** rolls in slowly, hardly a cloud. A small leak before the blow, a short string behind the fin.
- **Porpoise:** the fast roll tears a thin sheet down behind head and fin, .3 to .5 m deep. Gone in 2 to 4 s.
- **Orca:** a leap gives a third to a half of the humpback's cloud, same rule. Bursts and strings under water [S] are a behaviour of their own.
- **Fin whale:** no leaps planned. A long veil off the back and a strong leak; it is fast, so both lie 10 to 20 m behind.
- **Seals:** breathe out before the dive [S], so few beads from the nose. Pressure drives air out of the fur, dense in fur seals [S], sparse in harbour seals: a fine silver trail for 5 to 15 m.

### How

**One account.** `splash.js` throws the water; where it now makes kind 3 it hands the litres to the air module. Parcels there carry litres and a size class, large ones leave first. What arrives adds white through the foam path of step 2, the finest few per cent become haze.

**Drawn:** single bubbles to 3 m from the eye (look of `plume.js`); torn clouds to 25 m; beyond, and when thinned, only milkiness of the water. They fade over each other, never switch.

**Budget, inside the 3 and 5 ms [E]:** .6 ms usual, 1.5 at the peak; from below most spray is hidden, from above most of the cloud. High 2048 parcels and 10 sources a whale, Medium 1400 and 6, Light 700 and 3, without threads or single bubbles. Too many: neighbours merge, then the smallest in the picture give less; nothing already in the water is taken away.

**Order.** Steps 1b, 2, 3 and 6 above. 1b needs only the call and the parcels from the study, not the finished drain. If they are late, 1b gives kind 3 the plume's look and litres, and moves over afterwards. Only the landing proves the big cloud; a drain cannot.

### How it is judged

Film against film from under water, same scale: depth and width of the cloud at .5, 1, 2, 4, 8 s; share of closed white; how far one sees through the milk at 20 s; first froth of the boil. Air adds up within 1 %; above and below show the same leap. Then the blind reviewer, aim 7 (the breath stood at 5 to 6.5).

**Footage we lack:** landing, tail dive and start of a blow from below; a seal's dive trail. In hand: a diver's clip for single bubbles, photographs of humpbacks swimming under water. Until there is film, every [E] is a guess tuned by eye.

**Found on the boat, for the study:** slot stream (`hullside.js` POUR) and its bubbles (`seascene.js jets()`) follow separate rules for the flow, bubbles only while the eye is under · hull and bow plunging: no bubbles below · `bubbles()` and `spray()` vent at seven fixed places on every boat, though `boats.js` lists the tanks · surfacing: sound only · screws: bubbles by speed, not by depth of the blades · torpedo: nothing in the sea.

**Sources.** Segre 2020, eLife 9:51760 · NOAA Stellwagen, Whale Behaviors · Horton 2017, Front. Mar. Sci. 4:424 · Churnside 2009, Oceanography 22(1) · Levy 2011, flukeprints · Callaghan 2012, JGR · Bergmann 2009, arXiv 0804.0748 · Jeffreys' draining film · Hain 1982, Fishery Bulletin (nets) · Anguelova and Huq 2012, Deane and Stokes 1999 (plumes) · own: `bubbles/RESEARCH.md`, `reef/plume_notes.md`, `reef/water_science.md`; in `fauna/`: `sheet/humpback.md`, `hand/splash*.md`, `water.md`, `lifesim.md`, `leap_r7` to `r9`, `rig_main2_done.md`, `judge111/review.md`.
