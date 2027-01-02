# Swimming under water: life, our numbers, verdict (biologist, 26 Dec, 14:15 UTC)
**Measured code: S/prev71/src** (copy of the whole tree). fish.js, shark.js, sharks.js and jelly.js are the same there as in the live tree. swim.js, pod.js, hump.js, cetacean.js are not; I ran a frozen copy of the live tree (13:55 UTC) for pilot whale, humpback, dolphin and sperm whale as well: the swimming numbers are the same within a few hundredths.
**How:** no browser. Scripts in S/fauna/swim: `swim.mjs` (all with a spine), `fins.mjs`, `fish.mjs`, `jelly.mjs`, `bow.mjs`; raw output `r_<animal>_<boat speed>.txt`. Six seeds of 240 s each (fish 3 of 200 s, fins and jellies 4 of 200 s), boat at depth 20 m, once stopped (0), once at 3 m/s (3). An animal that leaves earlier is counted as long as it is there. Repeat: `ROOT=<tree> node swim.mjs dolphin 0 240 5,9,14,21,33,40`.
**Not covered:** light, fin shapes, how it looks. Nothing here has been seen in a picture.
**Words:** L body length; sweep = whole way from side to side (or top to bottom) as a share of L; St = beats a second x sweep / speed; stride = lengths forward per beat. Three numbers a/b/c = 5 %, middle, 95 %. [o] = my own knowledge, no source at hand. Where nothing is marked in our columns it is measured.

## 1. In one page
The beat itself is good in every animal: rate, sweep, stride and St lie in the range of life almost everywhere, no two beats are alike, groups do not beat in step. **The faults are in what the body does around the beat:** turns, banking, rolling, fins, arms.

Worst first, as a person on a phone would notice:
| | animal | fault | now | should be |
|---|---|---|---|---|
| 1 | bluefin | beside a stopped boat the school circles without end, lying on its side | turning 82–89 % of the time, bank 57–68° in the middle, up to 77° | turning 15–25 %, bank 10–30°, over 50° only for 1–2 s |
| 2 | pilot whale | goes by as if on a rail | roll changes by 1.2° and pitch by .9° in 3 s (middle); turning under 1 % of the time | roll 6–10° in 4–5 s, one roll of 30–70° in 20–40 s, turning 5–15 % |
| 3 | both jellyfish | arms are straight sticks | end to end .99 of their length | .75–.92, with one or two slow bends and a late swing |
| 4 | all large ones | every turn is drawn with the same compass: always the tightest circle it is allowed | radius: blue shark 1.05/1.16/1.75, white 1.62/1.76/2.10, smooth hammerhead .84/.86/2.22, humpback 1.34/1.45/3.98 | same animal from its tightest to 5 or 6 times that; most turns wide, opening and closing |
| 5 | porpoise, dolphin | turn flat, like a toy boat | bank at over 17°/s: porpoise 6°, dolphin 15° (middle) | porpoise 25–45°, dolphin 30–60°, up to 90° in the tightest |
| 6 | hammerheads | head swings in a rhythm of its own | 1.72 swings per tail beat, always; 44° from side to side against the chest | one swing per beat, 20–30°; a wider search now and then |
| 7 | sharks | breast fins stand still | angle standing 98 % (blue), 99 % (white), 94 % (smooth hammerhead) | 60–80 %; a trim of 5–15° every 3–6 s, each side its own |
| 8 | porpoise beside a moving boat | beats without a break for minutes | 0 % gliding, 2.1 beats/s | it leaves; if it stays, a pause every 5–10 beats |

**Shared cause of 4 (swim.js):** the wanted turning rate is the course error times 1.6, cut off at speed/(turn x L). With `turn` 1 to 1.8 the cut-off is reached at a course error of a few degrees, so nearly every turn runs at the limit. Let the limit itself be drawn anew for each turn (1 to 6 times the tightest radius, wide ones the most common) and keep the tightest for flight and hunting.

## 2. Life and ours, animal by animal
Sources: letters at the end. Sweep in life for all whales and dolphins [a]: mostly .15–.25; beats x L / speed mostly 1–2, that is a stride of .5–1; St .2–.3 in 74 % of cases.

### Common dolphin (1.8–2.3 m, calf 1.3)
| | life | ours, boat stopped | ours, at the bow (3–3.5 m/s) |
|---|---|---|---|
| speed m/s | 2–3.5, play up to 6 [o] | 1.70/3.27/5.65 | as the boat |
| beats/s | speed / (.5 to 1 x L) [a]: 1.6–3.3 at 3.3 m/s | 1.03/2.31/5.00 (5 is the calf and bursts) | nearly none |
| sweep head / .3 / .7 / tail | .04–.06 / .02 / .07 / .15–.25 [a, o] | .058 / .016 / .070 / .205 | |
| stride, St | .5–1; .2–.3 [a] | .77; .27 | |
| speed of the bend against its own | 1.2–1.8 times [o] | 1.68 | |
| gliding | runs of 3–6 beats, pauses to 1.8 s [o] | 5 % of the time, pause .47 s, run 8.3 s (about 19 beats) | flukes still 85–94 % |
| turn radius L | .08–.2 of the snout's path in the hunt [b]; .11–.17 others [c]; cruising 1–4 [o] | .86/3.05/14 | |
| bank in a turn | rolls to 90° in the tightest [b]; 30–60° cruising [o] | 15° in the middle above 17°/s, some lean outwards (-26/15/53) | |
| flippers | flicks of 15–25° in .15–.25 s, then still [o] | movements of 20° in 1.3 s, standing 43 % | 21° in .9 s, standing 34 % |
| neighbour | .3–1.5 L [o] | .60/1.79/6.6 L | .39/.64/1.38 L |
**Wrong:** (1) flat turns; bank .3/sqrt(L/2) is too weak, about three times that above 15°/s, and only inwards. (2) Too few and too short glides: 15–25 % of the time, .8–1.8 s, after 3–8 beats. (3) The calf (1.3 m) hardly glides (1–4 %) and works at 3–4 beats/s. A calf beside its mother is carried in her slipstream and glides a third of the time [o]. (4) Flippers swim from one place to the next; a flick must be over in .25 s, then nothing for half a second.
**Keep:** rate, sweep, stride; the still flukes at the bow, with roll, place and heading always changing; the liveliness (roll changes 39° in 3 s); no copies: beats 1.4–4.3/s by size and pace.
**Seen first on a phone:** the flat turn.

### Harbour porpoise (1.4–1.7 m)
| | life | ours 0 | ours 3 |
|---|---|---|---|
| speed m/s | mean .9 [d], .8–1.4 | .72/1.13/1.99 | 1.88/2.46/2.69 |
| beats/s | .8–1.3; a near relative 1.13 at 1.3 m/s [e] | .60/1.00/1.88 | 2.14 |
| sweep head / .3 / tail | .04 / .02 / .15–.2 [a, o] | .050 / .015 / .191 | .194 |
| St | .2–.3 [a] | .26 | .27 |
| gliding | often 20–40 % when unhurried [o] | 12 %, pause 1.1 s | 0 % |
| turn radius, bank | .5–3 L, 25–45° [o] | .80/2.28/8.0; 6° (above 17°/s) | |
| roll on a straight course | ± 8–12° in 2–3 s [o] | ± 3° | ± 4° |
**Wrong:** flat turns and no roll at all: it swims like a carved duck. Bank five times stronger; add a slow roll of 8–12°. Beside a moving boat it should be gone within a minute, not race it without a pause (it avoids engines [o]).
**Keep:** pace, beat, distance to its companion. **Seen first:** no roll.

### Pilot whale (4.2–6 m, calf 2.5)
| | life | ours (0 and 3 the same) |
|---|---|---|
| speed m/s | 1.5–2.2 [f, o] | 1.24/1.59/2.2 |
| beats/s | .45–.6 cruising, .3–.42 slow [o] | .43 in the middle; adults .33–.54, calf .75–1.03 |
| sweep head / .3 / .7 / tail | .03 / .02 / .07 / .18–.20 [a, o] | .045 / .014 / .066 / .196 |
| stride, St | .5–1; .2–.3 [a] | .74; .26 |
| gliding | runs of 4–9 beats, then 1–3 s [o] | 16 %, pause 1.4 s, run 6.9 s (3 beats) |
| roll within 3 s | 6–10° in 4–5 s; 30–70° to look [o] | **.2/1.2/13** |
| pitch within 3 s | ± 2–4° [o] | **.2/.9/2.5** |
| turning | 5–15 % of the time, 1.5–4 L [o] | **under 1 %** |
| flippers | trims every 1.5–3 s, now and then one spread wide [o] | 16° in 2.7 s, one every 3 s: good |
| neighbour | .3–1.5 L [o] | .52/.89/2.7 |
**Wrong:** the most rigid course of all our animals, while the tail works well. That is what makes a long pass look like a model pulled along on a wire. (1) A slow roll of ± 6–10° that never stands. (2) In every pass of 60 s one or two animals of the pod roll 40–70° and look at the boat; `peek` exists but is seldom reached. (3) The course wanders by 5–10° every 10 s, each for itself, with a turn of 20–40° once a minute that runs through the pod from one to the next in 1–3 s.
**Keep:** beat, sweep, runs, calf's quick beat and its longer glides (21–29 %). **Seen first:** the rail.

### Humpback (11.5–14.5 m)
| | life | ours 0 (adults) | ours 3 |
|---|---|---|---|
| speed m/s | 1.2–2.6 [g] | .64/1.54/2.6 | 2.6/3.4/4.2 |
| beats/s | .25 at 2.6 m/s [g]; .16–.22 slow [o] | .20–.23 | .27–.33 |
| sweep head / .3 / .7 / tail | .03–.05 / .02 / .08 / .2 [g, o] | .042 / .018 / .079 / .18 | .185 |
| stride, St | .85, .24 ± .04 [g] | **.49, .37** | .85, .23 |
| gliding | up to 10 s; in view 4 s [o] | 14 %, pause 1.8 (to 4.2) s | 12 % |
| turn radius, bank | 1.3 L at 40° [h] | 1.34/1.45/3.98; 46° | straight |
| flippers | always one under way [o] | 27° in 3.5 s, not with the tail | same |
**Wrong:** (1) at slow pace it works too hard for its way: sweep of .12–.15 below 1.6 m/s brings St to .3. (2) All turns at 1.3–1.5 L. (3) It keeps pace with a boat at 3 m/s at up to 4.2 m/s for minutes; it should hold its own course at 1.5–2.5 and be left behind.
**Keep:** flippers, the slow big rolls with an eye to the boat, bank, uneven glides. It is the best swimmer we have. **Seen first:** nothing disturbing under water; the surface is worse.

### Sperm whale (10.5–15.5 m)
| | life | ours |
|---|---|---|
| speed m/s | 1.3–1.8 [i, o] | 1.12/1.28/1.39 |
| beats/s | .17–.22 [o] | .17/.19/.22 |
| sweep head / .3 / tail | .02 / .01 / .14–.19 [a, o] | .034 / .012 / .176 |
| stride, St | .6–.8; .2–.3 [a, o] | **.48, .37** |
| gliding | little when level, long on the way up or down depending on the depth [i] | 11 %, pause 2.3 s |
| roll within 3 s | slow, 30–70° to show its side [o] | .7/2.6/17 |
**Wrong:** St .37: it treads water. Speed 1.6 at the same beat, or sweep .14. No turning at all (0 %): one wide turn of 3–6 L with a roll of 20–40° in each visit.
**Keep:** head and chest one block (0.0° between them), slow beat. **Seen first:** little; it goes straight.

### Fin whale (17–21.5 m)
| | life | ours |
|---|---|---|
| speed m/s | about 2 for all rorquals [g] | 1.90/2.14/2.8 |
| beats/s | .17–.30 [g, o] | .16/.21/.29 |
| sweep head / .3 / tail | .03 / .01 / .14–.17 [o] | .035 / .011 / .133 |
| St | .2–.3 [a] | .25 |
| gliding | 5–15 s in nature [o] | 9 %, pause 2.3 (to 3) s |
**Wrong:** glides too short for its size: 4–6 s, 20 % of the time. Two animals come as close as .21 L at 3 m/s; 1 L or more.
**Keep:** the rest; best St of the giants. **Seen first:** nothing.

### Blue shark (1.9–2.8 m)
| | life | ours 0 | ours 3 |
|---|---|---|---|
| speed m/s | mean .445, .18 L/s, bursts to 1.8 [j] | .42/.62/.91, .24 L/s | **1.95 without any change** |
| beats/s | .335 [j] | .34 | 1.07 |
| stride | .53 [calculated from j] | .71 | .71 |
| sweep head / .3 / .7 / tail | .05 / .04 / .1 / .2 [o] | .059 / .052 / .100 / .196 | |
| length of the bend | .9–1.1 L [o] | 1.01 | |
| gliding | short, on the way down more [o] | 11 %, pause 1.5 s | 0 % |
| turn radius, bank | 1–5 L, 5–15° [o] | 1.05/1.16/1.75; 4° | |
| breast fins | wings, trimmed all the time by a few degrees [o] | standing 98 % | |
**Wrong:** (1) fins frozen. (2) Turns always at the limit. (3) Beside a moving boat speed and beat nailed at the top value: let it fall back after 5–20 s, with ± 15 % in pace.
**Keep:** the whole body winding, slow beat (exactly the field value), wandering up and down, 1.9 and 2.8 m animals beating differently. **Seen first:** the stiff fins.

### Great white (3.3–5.1 m)
| | life | ours 0 |
|---|---|---|
| speed m/s | .80–1.35 [k] | .82/1.03/1.41 |
| beats/s | .38 at 1.03 m/s (from speed = 1.96 x beats + .28, two animals [l]) | .39 |
| sweep head / .3 / tail | .02–.03 / .02 / .17 [o] | .033 / .021 / .167 |
| gliding | sinks without a beat on the way down [k] | 33 %, pauses to 19 s |
| turn radius, bank | 1.5–6 L, 10–30° [o] | 1.62/1.76/2.10; 19°; turning 61 % of the time |
**Wrong:** always the same circle, most of the time; fins standing 99 %. The survey's "statue" fits the long glides together with fins that do not trim: in a glide the fins must work, the body roll ± 3–5° in 4–6 s.
**Keep:** speed, beat and the way of diving: this is as good as the papers allow. **Seen first:** stillness in the glide.

### Scalloped hammerhead (2.1–3 m, 6–9 together) and smooth hammerhead (2.4–3.5 m)
| | life | scalloped 0 | smooth 0 |
|---|---|---|---|
| speed m/s | .7–1.1 [o] | .64/.98/1.46 | .68/1.01/1.34 |
| beats/s | .5–.9 [o] | .38/.60/.94 | .36/.49/.63 |
| sweep head / .3 / tail | .05 / .04 / .17–.2 [o] | .051 / .046 / .173 | .052 / .046 / .181 |
| head yaw | 16.9° scalloped, 15.0–15.1° other sharks [m] (whether one side or both I could not read) | 44° both sides, against the chest | 45° |
| head swings per beat | 1 [o] | **1.72** | **1.72** |
| on its side | great hammerhead up to 90 % of the time at 50–75° [n]; for these two unknown | 8° in the middle, 5 % above 52° | under 29° |
| turning, bank | the hammer helps sharp turns [o]; 20–40° | 1.25 L, 20° | .86 L, 23° |
| neighbour | 1–3 L [o] | .57/.86/1.32 | alone |
**Wrong:** (1) the head's own rhythm. The survey missed the swing; it is there, large, but runs against the beat, so the eye takes it for shaking and not for searching. Tie it to the beat (same phase as the snout's sweep), half the size, and a slow wide look (± 15°, 2–3 s) every 10–20 s. (2) School a little tight; 1–2.5 L. (3) Smooth one: fins standing 94 %.
**Keep:** school order with own places, beats .41–.83/s side by side. **Seen first:** the nervous head.

### Bluefin (1.7–2.5 m, 8–9)
| | life | ours 0 | ours 3 |
|---|---|---|---|
| speed L/s | mostly under .7 (large fish) [p] | .59/.82/1.30 | .67/1.48/2.01 |
| beats/s | about 1 and below [p] | 1.11 | 1.34 |
| sweep head / .3 / tail | .02–.04 / .01 / .15–.2 [o] | .010 / .002 / .150 | |
| St | .2–.3 [o] | .18 | |
| gliding | beats and glides, whole descents gliding [p] | 10 %, pause .8 s | 33 %, 2.2 s |
| turning | wide, seldom [o] | **82–89 %**, .67/1.40/6.7 L | 7–24 %, 5 L |
| bank | 10–30° [o] | **57–68°, to 77°** | 16–21° |
**Wrong:** (1) beside a stopped boat they go round and round on their side. The places the school makes for lie too near for its size: 40–80 m apart, radius 5–12 L, bank gain 1.7 to about .7. (2) The head does not answer the tail at all: .010; .025 would show the push. Tail sweep .17.
**Keep:** the way they swim beside a moving boat (glides, ranks, .74–1.2 L apart), beats not in step. **Seen first:** the endless steep turn.

### Mackerel (30–37 cm, about 400)
| | life | ours 0 | ours 3 |
|---|---|---|---|
| speed L/s | 2–3.5 for long [o] | 2.4/3.1/4.5 | 3.9/4.5/5.3 |
| beats/s | 3–6 [o] | 3.4/4.5/6.6 | 5.3/6.4/7.8 |
| sweep head / .3 / tail | .03–.04 / .02 / .2 [o]; constant at all speeds [q] | .027 / .019 / .20 | |
| stride, St | .7–.9; .25–.3 [o] | .69; .28 | .71 |
| length of the bend | about 1 L [o] | 1.05 | |
| neighbour | .5–1 L [o] | .43/.72/1.07 | |
| flashes | many each second, and a wave of them in a turn [o] | 3–4.5 fish a second, each .6 s, up to 40–50° | |
**The survey's suspicions are not confirmed:** the bodies do bend (tail 7 cm to and fro at 4.5 beats/s) and fish do roll. What is missing is the LIGHT on them: a roll of 40° must throw silver. That is a matter for skin and light, not for swimming. Only two wishes: in a turn of the shoal tilt more (now 9° above 17°/s; 25–40°), so the turn is seen as a wave; twice as many flashes for a second or two after a fright.
**Keep:** everything else; no beat in step (measured at the level of chance), fish 4.2–5.3 beats/s each its own. **Seen first:** no silver.

### Mauve stinger (5–10 cm) and compass jellyfish (16–25 cm)
| | life [o] | mauve stinger | compass |
|---|---|---|---|
| one beat s | about 1; compass 1.5–2.5 | .82/1.07/1.52 | 1.63/2.03 (pauses to 5.5) |
| squeeze, opening, rest | a third, a half, a rest | 29, 52, 19 % | 20–30, 51, about 20 % |
| speed in a beat cm/s | surges and nearly stops; mean 2–5 | 2.4 to 5.9 | 3.5 to 11.7 |
| way per beat, bell widths | .3–.7 | .57 | .70 |
| drifting without a beat | now and then | 18 % | 19 % |
| arms, end to end / own length | .75–.92 | **.92/.99/1.00** | **.96/.99/1.00** |
| arms against the axis | trail by 20–60° in a turn, seconds late | 13° | 9° |
**Wrong:** arms and threads are pulled straight in every frame: the pulse never arrives in them. Each link is set back to its full length along the line to the one before and the stiffness favours the straight line. Wanted: the ruffled arms with one or two bends, a wave running down them after each squeeze and reaching the tips 1 to 2 beats later, more slack when the bell pauses, tips drifting sideways. The compass is perhaps a third too fast (uncertain).
**Keep:** the pulse and its unevenness, the slight tilt and all directions, the pauses, no beating in step (at the level of chance). **Seen first:** the stick arms.

## 3. Copies and beating in step
- Two animals were counted as locked when their beats keep the same distance over five beats (.9 of 1). Boat stopped: 0–1 % of pairs, pilot whales 9 % (20 of 1416 windows also together within 45°): all fine.
- **Boat at 3 m/s:** blue sharks 24 %, scalloped hammerheads 15 %, porpoises 15 %. Reason: all run at the same top speed (hammerheads 1.74–1.86, blue sharks all 1.95 m/s) and animals of one length then beat alike. Give each its own top speed, ± 12 %.
- Size is spread well everywhere, rate and pace follow from it. What is the same in all of a kind: the sweep (within .01–.02 L) and the tightest turn. A spread of ± 12 % in sweep and ± 30 % in the tightest turn would cost nothing.

## 4. Strips I want to see afterwards (one animal followed, .1 s steps for small ones, .3 s for large, 12 frames)
1. Bluefin, boat stopped, from the side at 12 m: one turn. And 30 s from above in 1 s steps: the path of the school.
2. Pilot whale pod passing at 10 m, side, 20 s in 1 s steps; the same from behind.
3. Mauve stinger at 1 m and compass at 2 m, three beats, side.
4. Dolphin and porpoise, a tight turn from behind and from above.
5. Scalloped hammerhead from above, two tail beats, .15 s steps.
6. Great white abeam at 8 m in a glide, 6 s; blue shark from ahead, 6 s (fins).
7. Mackerel, one fish followed at 2 m, .04 s steps, two beats; the shoal at 9 m during a turn, .2 s steps.
8. Dolphins at the bow from below and beside, 4 s, .2 s steps.
9. Humpback at 1.5 m/s abeam, one whole beat and the pause after it.

## Sources
[a] Rohr and Fish 2004, https://cob.silverchair.com/jeb/article/207/10/1633/14703/Strouhal-numbers-and-optimization-of-swimming-by · [b] Maresh and others 2004 (bottlenose dolphin), https://health-sciences.wcupa.edu/sciences-mathematics/biology/fFish/documents/2004MMSCDolphinTurn.pdf · [c] Fish 1997, https://rcremote.wcupa.edu/sciences-mathematics/biology/fFish/documents/1997AUSI97maneuver.pdf (smallest radii .09–.17 L) · [d] https://www.researchgate.net/publication/230339923_Diving_behavior_and_swimming_speed_of_a_free-ranging_harbor_porpoise_Phocoena_phocoena · [e] Sato and others 2007, table (finless porpoise), https://pmc.ncbi.nlm.nih.gov/articles/PMC1766382 · [f] https://www.researchgate.net/publication/320483936 · [g] Gough and others 2019, 2021, https://pmc.ncbi.nlm.nih.gov/articles/PMC8317509 · [h] Nemeth and others 2025, https://dx.doi.org/10.1242/jeb.249607 · [i] Miller and others 2004, https://www.researchgate.net/publication/8598598 · [j] blue sharks with transmitters, https://darchive.mblwhoilibrary.org/entities/publication/8418e49c-6247-5353-9e14-9eb045effe44 · [k] Watanabe and others 2019, https://cob.silverchair.com/jeb/article-pdf/222/4/jeb185603/1919599/jeb185603.pdf · [l] https://www.int-res.com/articles/suppl/m621p221_supp1.pdf · [m] McComb and others 2009, https://www.fau.edu/science/documents/mtk09.pdf · [n] Payne and others 2016, https://link.springer.com/article/10.1038/ncomms12289 · [p] Gleiss and others 2019, https://pmc.ncbi.nlm.nih.gov/articles/PMC6549966 · [q] Videler and Wardle 1991, https://dx.doi.org/10.1007/BF00042660
All of these were read as extracts from a search, not in full. The other values for whales come from my tables in S/animals/BRIEF.md.
