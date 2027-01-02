# How the diver moves: the verdict of round 0, and the bar

In progress. Written by a judge who does not build. Every round is recorded with `tools/motion.mjs` and judged against section 6.

Judged from the recordings in `motion0/`, from strips of the skinned figure, and from two recorders of my own that read the frozen copy (`judgework/rec2.mjs`: fins, push, lungs, pace; `judgework/trace.mjs`: wrist, hand, valve, inflator at every picture).

How to read this
- **[M]** measured in this copy. **[S]** from a source, link in section 7. Everything else, above all every target number, is **my own judgement** as an expert eye. Treat targets as a start to tune from, not as measured truth.
- Leg angles are in the units of `strokes.js`: hip + = thigh to the belly, knee 0 = straight, ankle - = pointed (limit -50), + = pulled up (limit +20), spread = each leg outward, toe + = foot turned out.
- "Snap" is the recorder's: change of pace from one picture to the next, degrees a second. Line numbers are of the frozen copy; the lines are long, so the name of the variable is given too.

---

## 1. The verdict in five sentences

1. **He has no trunk:** hips, waist and chest are one rigid block (chest against waist moves 0.0 mm in all 27 recordings), the shoulder joint moves about 1 mm when he gives a sign, and the head alone does all turning, so every movement looks like limbs bolted to a box.
2. **Movements start and stop like a machine:** posture, head and the second target of a hand jump to full pace in one picture (head 0 to 227 °/s, elbow 0 to 711 °/s), and the hand flips over at 1000 to 5300 °/s in the middle of a reach, which no wrist can do.
3. **All joints obey one clock:** in every reach shoulder, elbow, forearm, wrist and fingers start in the same picture and are fastest within 0.1 s of each other; in the kicks all joints share the same key moments and come to rest at each of them.
4. **He repeats himself exactly and holds like a statue:** left and right leg are equal to 1.00, the second frog kick differs from the first by 0.00°, a hand that holds a sign or the inflator moves 0.00 to 0.01 m/s, and the head at rest turns 0.5° in 16 s.
5. **Cause and effect are missing:** gas leaves before the hand has arrived, the inflator rises by itself and meets the hand, the body turns 83° upright with idle legs, the glide is spent in the cocked position instead of stretched out, and the heel draw of the back kick pushes nothing.

---

## 2. Score card

Strict. 7: an experienced diver would not object. 9: could be filmed.
A path and posture, B timing and order of joints, C start and stop, D whole body, E load of the water, F life and asymmetry.

| Movement | A | B | C | D | E | F | Mean |
|---|---|---|---|---|---|---|---|
| rest | 7 | 4 | 7 | 1 | 4 | 4 | 4.5 |
| rest_beginner | 5 | 3 | 4 | 1 | 3 | 4 | 3.3 |
| rest_upright | 3 | 3 | 6 | 1 | 2 | 3 | 3.0 |
| frog_start | 5 | 3 | 3 | 1 | 4 | 1 | 2.8 |
| frog_cruise | 5 | 3 | 3 | 1 | 4 | 0 | 2.7 |
| back | 4 | 2 | 1 | 1 | 2 | 0 | 1.7 |
| turn_right | 5 | 4 | 3 | 1 | 4 | 3 | 3.3 |
| flutter | 4 | 4 | 3 | 1 | 4 | 1 | 2.8 |
| flutter_beginner | 3 | 3 | 2 | 1 | 4 | 1 | 2.3 |
| look_round | 4 | 1 | 1 | 0 | 2 | 2 | 1.7 |
| computer | 4 | 2 | 3 | 1 | 2 | 1 | 2.2 |
| gauge | 4 | 1 | 0 | 1 | 1 | 1 | 1.3 |
| inflate | 6 | 2 | 4 | 1 | 2 | 1 | 2.7 |
| dump_shoulder | 3 | 1 | 1 | 0 | 2 | 1 | 1.3 |
| dump_rear | 3 | 1 | 1 | 0 | 1 | 1 | 1.2 |
| level_to_up | 3 | 1 | 1 | 0 | 2 | 2 | 1.5 |
| up_to_level | 4 | 2 | 2 | 0 | 2 | 2 | 2.0 |
| level_to_back | 3 | 1 | 1 | 0 | 2 | 2 | 1.5 |
| level_to_side | 3 | 1 | 1 | 0 | 2 | 2 | 1.5 |
| sign_ok | 6 | 2 | 4 | 0 | 2 | 1 | 2.5 |
| sign_up | 6 | 2 | 5 | 0 | 2 | 1 | 2.7 |
| sign_down | 6 | 2 | 5 | 0 | 2 | 1 | 2.7 |
| sign_stop | 6 | 2 | 3 | 0 | 2 | 0 | 2.2 |
| sign_problem | 6 | 2 | 5 | 0 | 2 | 1 | 2.7 |
| sign_low | 4 | 2 | 1 | 0 | 2 | 1 | 1.7 |
| sign_look | 3 | 1 | 0 | 0 | 1 | 1 | 1.0 |
| sign_hello | 6 | 2 | 3 | 0 | 2 | 1 | 2.3 |

Mean of all: about 2.3. None passes.

### Already right: do not break
- The hovering attitude: thighs near level, knees 75 to 88°, fins level, forearms ahead, chin up. It reads at once as a trained diver.
- The rise and fall with the breath (about 10 cm) that comes **late** after the breath, and the slow, heavy answer of the whole body. Believable.
- The bubbles and their rhythm.
- In the frog kick: heels up, feet turned out, soles on the water (sole squareness .76 in the squeeze), ankle pointing at the end, real push, real glide. The **idea** is right, its timing is not.
- In the turn: one leg frog, one leg back kick, soft coasting into the new heading.
- In the flutter: the knee bends most while the thigh is already going down. That order is right.
- Static hand shapes of OK, up, down, stop, hello.
- Arms no longer bend the impossible way. Keep the limits; only their hard edges must go.

---

## 3. Five causes in the code that explain most of it

Repair these first. They touch nearly every movement.

**C1. First-order chase.** `x += (goal - x) * (1 - exp(-dt/T))` starts at full pace in the first picture and then crawls for seconds. Found at:
- posture, `physics.js` tick(), line 63, `ease` with .7 s: all changes of attitude, arms 160 to 200 °/s in picture 1;
- head turn and nod, same line, .45 s and .7 s: `look_round` starts at 70 °/s, reverses at -227 °/s in one picture, 90 % done at .9 s, the rest crawls;
- second target of a hand, `figure.js` line 33, `go(...)`, .24 s: gauge at 1.33 s (elbow snap 711), sign_look at 1.48 s (snap 80).

*Instead:* every voluntary movement is a **planned stroke**: start value, start pace, end value, duration. Use the quintic (minimum jerk) curve from the present value **and present pace**, so a change of mind mid-way is smooth. People's reaches are close to straight, with a bell-shaped pace [S1]; the minimum-jerk curve has its peak at 1.875 times the mean pace, real reaches about 1.75 [S2]. To set the peak early, as careful reaches have it, use u = (t/T)^0.8 in 10u³-15u⁴+6u⁵: peak at 39 % of the time, 1.80 times the mean.
Duration for a hand: **T = 0.55 s + 1.2 s per metre of path** (25 cm: .85 s; 57 cm: 1.25 s; 80 cm: 1.5 s). Urgent ×.75, beginner ×1.15 with one or two corrections at the end. Movement under water is slower than on land [S3].

**C2. Hand direction mixed as two loose vectors.** `person.js` line 69: `hd_.lerp(dir, rk)` and `ac.lerp(across, rk)`; `figure.js` line 33 does the same with `dir` and `across`. On the way the two come nearly parallel (8° apart in sign_look at 1.60 s [M]) and the hand frame flips: 5300 °/s (look), 3800 (gauge), 1910 (shoulder dump), 1100 (low), 880 (rear) [M]. A relaxed forearm turns at 100 to 250 °/s.
*Instead:* build the hand's start and end attitude as quaternions, and go between them by the short way with the same quintic. Split it into turn about the forearm (pronation, ±80°) and bend at the wrist (±45° in gloves, 15° sideways, soft from 35°). Peak for the whole hand 250 °/s.

**C3. One clock for the whole arm.** `figure.js` line 33: `rl.k`, `m.k`; `person.js` line 63: `slerp(ua_, ur, rk); slerp(fa_, fr, rk)`; the fingers use the same number. [M] inflate: shoulder, elbow, hand all begin at 0.00 s.
*Instead:* one plan, several clocks (ms after the first movement of the upper arm, for T = 1.2 s; scale with T):

| Part | starts | ends | |
|---|---|---|---|
| eyes | -250 | -180 | jump to the target |
| head | -150 | +500 | 15 to 30 % of the angle to the target |
| trunk, pelvis | -80 | T-100 | small, see C4 |
| shoulder blade | -40 | T-100 | leads the arm |
| upper arm | 0 | T-80 | |
| elbow | +50 | T-20 | |
| forearm turn | +130 | T | most of it in the middle third |
| wrist bend | +180 | T+40 | last joint to settle |
| fingers open | +200 | widest at 65 % of T | 15 % wider than the thing to hold |
| fingers close | 70 % of T | T+120 | thumb last by 40 ms |
| fixed fingers of a sign | +250 | T-150 | the shape is there before the arm stops |

On the way back: fingers let go first, the elbow leads by 60 ms, the wrist trails (hangs 10 to 20° behind in the water), total 1.2 times as long as the way there.

**C4. No trunk, no shoulder blade.** `person.js` line 49: "trunk: stiff". Line 61: the shoulder gives way only as far as the arm is too short. The neck bone gets no turn at all, the head joint takes all 52°.
*Instead:* add to the posture, as real angles, each with a goal and a quintic:
- low back: bend forward/back ±15°, side ±10°, turn ±5°; upper back: bend ±8°, side ±8°, turn ±25° (with a plate on the back use at most 60 % of this);
- pelvis tilt ±8°;
- each shoulder blade: forward/back ±4 cm, up/down +4/-1.5 cm. About one degree of blade for every two of upper arm [S4: 1.7:1 to 2.3:1];
- head turn shared: head joint 55 %, neck 45 %; beyond 45° the upper back adds 20 % of what is more.

The cylinder and plate go with the chest, the belt with the pelvis.
**Limbs must push back.** When an arm of 4 kg moves fast, the trunk turns the other way: a reach of .6 m in 1.2 s gives roll .8 to 2° and yaw .5 to 1.5°, come and gone in 1.5 s. Add the angular reaction to `w` in tick() (the code knows the lack, STATE.md "Wrong"). If that is too much work now: fake it with these numbers.

**C5. Life is a sum of sines.** `physics.js` live(), line 86: every joint always drifts, 77 to 99 % of it slower than .3 Hz [M], next to nothing above 1 Hz, no pause, no purpose. That is seaweed, not a person. And as soon as `k = 1` or a kick runs, it is gone altogether: the statue in every held hand (0.00 m/s).
*Instead*, three layers:
1. **Breath**: always.
2. **Drift**: as now, half the size, different for each joint and side; also in trunk, shoulder blades and head.
3. **Corrections in bouts**: 1 to 3 strokes, each a quintic, then quiet for 1 to 6 s. They answer something: a sink, a roll, a turn. See rest.
And a **hold is not a freeze**: a held hand floats 3 to 8 mm and 1 to 3°, .2 to .8 Hz, and goes with 30 to 50 % of the body's rocking, because the diver holds the hand in space and before the mask, not to his chest.

---

## 4. Movement by movement

### rest
[M] shoulder 9 to 11°, elbow 13°, knee 16 to 27°, ankle 20° in 16 s; head turn .5°, nod 1.7°; trunk 0; wrist at most .07 to .09 m/s; no finger movement beyond a slow wave; left and right go together (hip .87, knee .80, because both answer the same force). One single fidget.

Faults
- Head locked onto the watcher like a turret: `mind.js` glance(), line 56, `g.yaw = s.yaw`. This alone kills him.
- Hands do not scull: live() swings the elbow, but sculling is **turning of the forearm** with a little shoulder. That joint does not exist here.
- All fingers of a hand wave at one pace, ±5°.
- The fins answer with slow sines; the quick small flick is missing.

Correction (advanced)
- Breath: on inhaling the chest rises 10 to 15 mm, shoulder blades go up 5 to 8 mm and apart, low back stretches 1 to 2°, head stays level in the world, so the neck gives 1 to 2° back. Exhaling is the other way, with a pause.
- Head: a fixation of 1 to 4 s, then a move of 5 to 25° in .5 to .9 s (peak 30 to 60 °/s). Eyes 200 ms before it. One larger look (30 to 50°) every 15 to 30 s. Between moves the head still drifts .3 to .8°. At somebody he looks with the eyes first and brings the head 70 to 80 % of the way.
- Hands: a bout every 4 to 9 s, 1 to 3 strokes at .6 to 1.0 Hz: forearm turn ±12 to 20°, wrist ±8° trailing it by 80 to 120 ms, elbow ±4°, shoulder ±2°. One hand in 60 % of the bouts, both in 40 %, then 60 to 150 ms apart. Hand pace .15 to .25 m/s.
- Fingers: each by itself; every 5 to 12 s one or two bend 10 to 25° over .4 s and open slower; the thumb rubs the forefinger now and then. Little finger follows ring finger 70 %.
- Fins: a flick every 3 to 7 s: ankle 10 to 18° down in .35 s, back in .7 s; mostly one foot, the other 100 to 250 ms later at half the size. Toe ±5° when he corrects heading. Knee ±4° follows 100 ms after.
- Every 20 to 40 s a shift: knees 8 to 12° more or less bent over 2 s, or hands clasp and part.
- Left and right: likeness below .5 in every joint.
- Pitch 2.3 to 7.0° with the breath: right, keep; ±1.5 to 2.5° is enough.

### rest_beginner
[M] tilt 24 to 30°, knee range 35°, three times as much of the same sines; at 13.1 s the left arm jumps (elbow snap 172).
Faults: a beginner is not a loose expert. The picture shows a calm man leaning back. The jump at 13.1 s is most likely the left hand going for a valve by itself (`mind.js` gas()), with the limits cutting in (`human()`); I inferred that, I did not trace it.
Correction: constant work. Alternate fin strokes .4 to .7 Hz, hip ±8 to 15°, knee 30 to 70°, uneven, one leg stronger by 20 %. Hands paddle outward and down in turns, .5 to .8 Hz, elbow 50 to 100°, palms down, hand .3 to .5 m/s, in bouts of 3 to 6 with pauses of 1 to 2 s. Trunk rolls ±5°, yaws ±5°. Shoulders up 2 cm, fingers spread and stiff. Head jerks late: looks at hoses and gauges every 5 to 10 s. Left hand goes to the inflator and only holds it. Inhales deep and quick, exhales short.

### rest_upright
[M] knees 11 to 14°, hips 3°, head turn .8°, pitch .5° in 12 s. Feet parallel, legs 54 to 67 cm apart at the fins.
Fault: he **stands** on nothing, like a shop figure. Cause: POSTURES.stand (`body.js`) plus attitude held by `E` in tick(), line 73, without any limb doing it.
Correction: hips 15 to 25°, knees 35 to 60°, fins behind the body line and pointed (-30). Slow scissors or small frog at .35 to .5 Hz: hip ±6 to 10°, knee ±12 to 18°, ankle lag 120 to 180 ms, 2 to 4 strokes, pause 1 to 3 s. Trunk leans 5 to 15° forward and sways ±3° at .1 to .2 Hz, roll ±2°. Hands lower than now: elbows 70 to 90°, one hand 5 to 10 cm higher than the other, or one holding the other wrist. Head free as in rest.

### frog_start and frog_cruise
[M] round 4.3 s (3.4 stroke, .9 wait). Times in frog_start:
- .00 to .73 heels up, knee 75 to 135°; 
- .80 to 1.35 knee straightens 132 to 48°, **two humps**, 204 °/s;
- 1.45 to 2.0 knee stands at 47° while the legs close: hip 17 to -5°, spread 30 to 2.5°, ankle +2 to -41°;
- 2.6 to 3.4 knee bends again to 88°; 
- 3.4 to 4.3 everything stands: knee 88.5, 88.5, 88.5.

Push peaks at 160 N and lasts about .35 s; pace swings .09 to .45 m/s; trunk pitch swings -5 to +13°, and he glides at +12°; fins come no nearer than 25 to 30 cm; fins out to 179 cm; left = right 1.00; round 2 = round 1 to 0.00°.

Faults and causes
1. **The glide is in the wrong place.** `strokes.js` Kick.step(), line 21: `wait` begins at u = 0, legs bent and apart. A frog kick glides after the fins have met, stretched [S5]. Here he closes, at once pulls up again, and then waits cocked. This is what an experienced diver sees first.
2. **Kick, stop, squeeze.** The knee ends before the hip begins. A human overlaps them: the whip is one movement from hip to toe.
3. **Every joint rests at every key.** `curve()`, line 12, sets the pace to zero at each turning point, and all joints share `at`. Hence the humps and snaps of 33.
4. `wait` freezes u while the curve has a pace at u = 0: knee 85 °/s to 0 in one picture, twice per round (snap 27 and 31).
5. Exact copy left/right and round/round.
6. Trunk does nothing, arms only tremble.
7. Cocked knee 135 to 138°: heel nearly on the seat. Too far for a calm kick in a 5 mm suit.

Correction, cruise, round of 4.6 s (vary), each joint with its own keys:

| Time s | hip | knee | ankle | spread | twist | toe |
|---|---|---|---|---|---|---|
| 0 glide ends | 4 | 35 | -36 | 5 | 0 | 0 |
| .55 | 12 | 78 | -36 | 9 | 2 | 2 |
| 1.05 cocked | 22 | 112 | -5 | 17 | 14 | 24 |
| 1.25 catch | 21 | 104 | +12 | 22 | 26 | 38 |
| 1.50 | 14 | 72 | +12 | 29 | 28 | 36 |
| 1.75 | 4 | 42 | -8 | 20 | 12 | 20 |
| 2.00 fins meet | -2 | 28 | -36 | 3 | 0 | 5 |
| 2.15 | -3 | 27 | -43 | 2 | 0 | 0 |
| to 4.6 glide | 4 | 35 | -36 | 5 | 0 | 0 |

- Order in the power phase: hip begins at 1.16, knee 1.22, squeeze (spread) 1.48, twist and toe 1.50, ankle last, 1.55 to 2.10. Knee **one hump**, peak 190 to 240 °/s at 1.52. (A racing breaststroke reaches 548 °/s with bare feet [S6]; a fin and a calm diver must be far below.)
- No joint stands still while its neighbours move: where a joint turns back, at most 80 ms below 5 °/s, and not two joints in the same 60 ms.
- Draw-up slow: knee at most 110 °/s. The feet stay pointed for the first 60 % of it, so the fins slip.
- Glide is a slow relaxing, not a stop: knee 27 to 35°, spread 2 to 5°, ankle -43 to -36°.
- Fins: widest 130 to 145 cm, nearest 3 to 10 cm, soles half facing. Knees at most 50 to 55 cm apart (now 68). Blade bends 20 to 30° in the squeeze, and **springs back with one swing past zero of 4 to 8°** about 250 ms after they meet.
- Push: peak 70 to 100 N for both fins together, over .6 s or more. Pace .18 to .38 m/s for a mean of .26.
- Trunk: pelvis tips 4 to 6° when the knees come up, low back stretches 3 to 5° in the push, 100 ms after the hips. Pitch swing of the cylinder at most 5°. Glide within 3° of level. Neck takes up 80 % of the swing: the gaze stays put.
- Arms: 120 to 180 ms after the push begins the hands are left behind 2 to 4 cm, then float forward 3 to 5 cm in the glide. Elbow ±4 to 6°. Not both alike.
- Left/right: one leg 30 to 60 ms later, 3 to 6 % smaller, its ankle 3 to 5° lazier; always the same leg for a given diver. Round to round: size ±5 %, time ±8 %, glide 1.4 to 2.8 s. Every third to sixth round a small ruddering with one fin in the glide.
- Breath: not locked. But he tends to inhale in the draw-up and exhale in the glide, in about 60 % of the rounds.
- Start from hover: gaze to the way ahead at -300 ms, inhale begins, fins point, draw-up in 1.0 to 1.2 s (now .7 s). First kick 80 % of the size.

### back
[M] from .66 to .86 s everything at once: hip 19 to -7°, ankle -45 to +1° at **370 °/s**, spread 4 to 24°, twist -3 to 23°, toe 1 to 27°; snap 79 at the hip, 102 at the ankle, the worst of all legs. Push -71 N in this burst: the body is thrown back to -.25 m/s within about .15 s. Then, from .93 to 1.73, the heels come in through 65° and the push is **0.1 to 0.5 N**: nothing.
Cause: `strokes.js` line 8, keys .23 and .30 are .20 s apart. The search found a trick: thrust from the flick of the feet. A diver has to do it the other way: set the feet **quietly**, then pull **long**. The blade stands edge-on in the pull (sole against the way .30 falling to 0).

Correction, round 3.8 s:

| Time s | hip | knee | ankle | spread | toe | |
|---|---|---|---|---|---|---|
| 0 | 6 | 40 | -44 | 4 | 0 | legs long, fins together |
| .50 set | 2 | 36 | +8 | 10 | 30 | ankles first (from .10), then toes out (from .25); slow |
| .70 catch | 2 | 40 | +15 | 15 | 40 | |
| 1.05 pull | 12 | 68 | +16 | 28 | 42 | blades square to the way, out and forward |
| 1.40 | 24 | 96 | +8 | 27 | 38 | |
| 1.60 end | 27 | 102 | -10 | 20 | 24 | |
| 2.0 slip | 24 | 94 | -42 | 11 | 2 | fins point before the legs go back |
| 3.1 | 8 | 48 | -44 | 5 | 0 | slow way back |
| 3.8 | 6 | 40 | -44 | 4 | 0 | glide .5 s |

- Ankle at most 130 °/s in setting. At least 60 % of the push in the pull; sole against the way at least .6 for its first 60 %. Peak push 30 to 50 N. Gain per kick .08 to .15 m/s over .6 s.
- Trunk: seat comes 3 to 5° up in the pull, low back hollows; a real diver's head dips or rises 3 to 5°. Hands press forward 4 to 6 cm with open palms, 100 ms after the fins. Left/right 50 to 90 ms and 8 to 12 % apart: this kick is never clean. Yaw wanders 3 to 6°.

### turn_right
[M] right ankle 303 °/s at .75 s, snap 72, same trick as in the back kick. 90° in about 9 s; the legs rest from 5.6 s and the last 20° coast for 3.5 s (believable). Head turns **away**, to -57°, since it stays on the watcher, then snaps back at 6 s (snap 124). Cylinder level, no lean.
Correction: round 2.6 s is fine. Ankle at most 180 °/s, set over .35 s. Two legs not at the same time: the pulling leg 200 to 300 ms before the pushing one. Gaze first: eyes -300 ms, head -200 ms, 25 to 35° **into** the turn, each time again as the body catches up (2 to 4 looks for 90°). Upper back 6 to 10° into the turn, chest before pelvis by 150 to 250 ms. Lean 3 to 6° into it. Inside hand opens 5 to 8 cm outward, outside hand comes in. End: one small counter-flick (ankle 12°, .4 s), heading passes by 2 to 4° and comes back in 1.2 s. In glance(): while `does === 'turn'` the watcher does not count.

### flutter and flutter_beginner
[M] start: knee 290 to 308 °/s, legs 72 to 17° in .27 s, arms swept from ahead to the sides at 122 to 187 °/s: he snaps to attention. Cruise .59 Hz: hip -7 to 20°, **knee only 12 to 33°**, ankle -39 to -45° (fixed), fins exactly 41 cm apart sideways at all times. Body sinks its nose to -13° at the start, holding force at its limit of 45 Nm; he rises 1.1 m (beginner 1.8 m) in 8 s. Left arm jumps at 2.87 and 3.18 s (snap 271 and 459) on its way to the valve.
The beginner is the same kick at a steeper angle. Wrong.
Causes: Kick.step() blends in .35 s to the mean of a stretched posture; posture chase (C1); one table for everybody, `spread` constant 5.
Source: trained divers moved the knee through 64.5 ± 19° in a round, untrained ones 42.8 ± 17° [S7]. Ours: 21°. Skilled divers also kick less often at the same speed [S8].
Correction
- Start: legs lengthen over 1.2 to 1.5 s, one before the other by .3 s, and the first kick grows out of it. Arms drift back over 1.5 to 2.5 s, one after the other; only the open-water diver takes them to the sides, crossed or loosely held.
- Cruise: hip -10 to +22°, knee 10 to 65° (open water), largest bend as the thigh passes the middle going down, straight 80 to 120 ms before the lowest point. Ankle gives: -48 in the down stroke, -25 in the up stroke, 100 to 150 ms behind the knee. Knee peak 200 to 260 °/s. Down stroke 45 %, up stroke 55 % of the time.
- Left/right not exactly half a round apart (46 to 54 %). Spread 3 to 8°, toes in and out ±4°.
- Trunk: pelvis turns ±5 to 8° about the long axis and the chest ±2 to 3° the other way, cylinder rolls ±3 to 5°, each 80 to 120 ms after the hips. Head steady.
- Beginner: "bicycle": hip 0 to 45°, knee 30 to 95°, 1.0 to 1.3 Hz, ankle -10 to -30, rounds ±15 % in size and time, arms paddle, body rolls ±8°, yaws ±5°, stops after 5 to 8 kicks to breathe.
- Depth: the kick must not lift him a metre. A diver tilts or lets gas out.

### look_round
[M] 20 to 51° at once at 70 °/s; at 1.58 s 51 to -50° with the peak (-227 °/s) in the **first** picture; then 2 s of crawling. Trunk 0, shoulders 0, eyes unrelated to it.
Cause: C1, glance() writes steps into `gaze.yaw`.
Correction (3 to 5 looks, not 2, total 6 to 9 s)
- Each look: eyes jump 15 to 30° first, head 120 to 200 ms later. For big turns the order eye, head, trunk, feet is known from people, near .1 s between them [S9]. Head 50° in .8 to 1.0 s, peak 95 to 110 °/s; 100° in 1.3 to 1.6 s, peak 120 to 140. The peak at 40 % of the time.
- Stops on the way: 2 to 3 halts of .4 to 1.2 s. The head comes to rest, the eyes still search.
- Beyond 45°: upper back turns 8 to 12°, 150 ms after the head; the shoulder on that side goes back 2 to 3 cm; the body rolls 4 to 8° to that side, one fin gives a small push. Roll of the head itself 5 to 10° to the side he looks to. That is how a diver with a cylinder behind his head sees behind.
- Chin up while the head is turned: the gaze at 52° must stay within 15° of level. Now about 26° down.
- Left and right different: one side 50°, the other 38°, holding times different.
- After the last look the head comes back with the eyes ahead, overshoot 2 to 3°, settled in .4 s.

### computer
[M] left arm goes to elbow **20°** (nearly straight) and wrist bent 58° (the code stops it at 65°); hand turns 257 °/s, snap 127; wrist held dead still; the head comes at once but slowly.
Fault: nobody reads a dial with a straight arm and a broken wrist. He brings the arm across before the face.
Cause: target `to: [.29, ...]` in hand(), line 66, is at the end of the arm's reach.
Correction: elbow 60 to 85°, wrist within 20°, forearm across, dial 28 to 38 cm from the mask, a little below the line of sight. Forearm turns inward 60 to 80° from .25 s on, finishing last. Eyes -250, head -100, head goes down 12 to 18° and 8 to 12° to the left. Shoulder blade forward 2 cm, chest turns 3 to 5° right. Holds 1.6 to 2.4 s with the life of C5; the forearm gives 1 to 2 small turns of 5° to lose the glare. Eyes leave first, head 150 ms later, arm 300 ms later. The right hand floats 2 to 3 cm outward for balance.

### gauge
[M] the worst arm. 0 to .75 s: wrist **2.0 m/s**, hand flips 1450 °/s at .35. Dead stop. At 1.33 elbow 0 to 711 °/s in one picture, 65 to 129° in .27 s. 3.08 again 322. At 4.68 hand flip 3826 °/s. Head nod snap 79 on the way back.
Cause: `take`, the new target and back again as steps through `go()`; C2.
Correction, 6.5 s in all: .0 to 1.4 hand to the hip, peak 1.0 m/s, along the ribs, elbow first back and out (upper arm leads 60 ms), last third slow and **felt**: 2 to 3 touches of 1 to 2 cm, hand opens; 1.4 to 1.8 takes hold, pull of the hose seen as a 1 cm give; 1.8 to 3.1 brings the console up in a curve, palm turning up over the whole way; 3.1 to 4.9 reads; 4.9 to 6.5 lets it go, and it swings back on its hose by itself while the hand goes home. Trunk: 4 to 7° to the left side and roll 3 to 5° to help the hand to the hip; left blade back 3 cm, then forward 3 cm. Head 25 to 40° down, starting 200 ms before the console arrives. Hips flex 3 to 5°.

### inflate
[M] .87 s, 57 cm, wrist 1.06 m/s, a clean path. But everything together at 0.00; **the gas flows from the first picture** (the hand arrives .8 s later); the inflator jumps about 20 cm in .2 s toward the place where the hand will be; held: 0.00 m/s; the same way back with no delay; fingers close on the same clock.
Cause: `physics.js` line 61 opens the valve when `hands.inflate` is set; `figure.js` line 52 pulls the hose by `kk` to `rl.grip`, not to the hand.
Correction: T 1.25 s, peak .80 to .85 m/s at 40 %. Order as in C3. Hand **closes round the inflator** at T, thumb or forefinger finds the button (+150 to 250 ms), presses: finger joint 15° more in .12 s, gas starts **then** (+80 ms). Short bursts: .3 to .6 s, .4 s apart. Until the hand has it, the hose hangs free; from then on it goes with the hand with 0 to 1 cm of slip. Trunk: left shoulder forward 2 to 3 cm, chest turns 3° right, roll 1 to 2° to the left. Head 5 to 8° down, or none for an expert: he feels for it. Lift comes: body rises 1 to 2 s later; he exhales to meet it. Back: fingers off, .25 s, then arm, 1.5 s.

### dump_shoulder
[M] gas 2.1 l/s from picture 1, the hand arrives at .87 s; the inflator rises 32 cm by itself in .33 s and waits for the hand; hand flip 1172 °/s at .38 and 1910 on the way back; held 0.00. The hand ends **20 cm in front of and below** the shoulder, before the face; the bubbles leave there, below the bladder. Body level, no help.
An experienced diver will object twice: gas does not run down, and nobody vents like that in flat trim.
Correction: choose one and do it right.
- (a) *Hose up:* first the trunk: head up 15 to 25°, roll 15 to 20° to the right so that the left shoulder is highest, over 1.2 s, started 300 ms before the arm. Hand takes the inflator (1.1 s), then lifts it: upper arm 130 to 150°, elbow 60 to 90°, hand **above** the shoulder and the mask (1.0 s), elbow stretches last. Shoulder blade up 3 to 4 cm. He looks up at it. Press, and the gas starts 100 ms after. Bubbles at the inflator.
- (b) *Pull on the hose* (valve at the shoulder): hand takes the inflator and pulls down and forward 4 to 6 cm, in .35 s; bubbles leave **at the shoulder**. Head up 10 to 15°, roll 8 to 12° right.
- In both: .5 to 1.5 s, then closes, feels, perhaps again. Exhales with it. Then levels out in 1.5 s.

### dump_rear
[M] wrist **2.9 to 3.1 m/s** at .6 and 3.07 s in this "slow" movement; elbow snap 158, 165, 240: the limits and the push out of the ribs switch on and off in the middle of the way; hand flip 580 and 880 °/s. He holds the cord 1.3 s, **no gas comes at all**, and he does nothing about it. The inflator hose flies about by 30 to 50 cm from 1.2 to 3.3 s.
Cause: `human()` line 44 (`if (u.y > top)`), the `need = .264` push in line 64, slerp of arm directions through the body; the valve is not the highest point.
Correction: way of the wrist along a path outside the ribs: two via points, hip-wide, elbow leading outward. T 1.5 s, peak 1.0 m/s. Limits soft: from 10° before the stop, spring, never a clamp of pace. Upper arm 25 to 40° behind the trunk line, elbow 70 to 95°, palm to the body, hand at the **upper** edge of the hip behind, not in front of the belt as now. Blade back 3 cm and down 1 cm; chest turns 5 to 8° left; roll 12 to 18° to the right and seat up 8 to 12° over 1.0 s, started 200 ms before the pull, so that the valve is highest. Pull 3 to 4 cm, .3 s. Gas 80 ms after. If nothing comes: more roll, a second pull. That hunting is human. Find why the hose thrashes: arm as solid in hoses.js against the hose tied to the chest.

### level_to_up
[M] arms 188 °/s and ankles 134 °/s in picture 1; the limbs have their new posture after 1.5 s, then the body turns on for 5 s as a plank, hip always 14 to 18°; left hand jumps at 3.12 s (snap 252 shoulder, 434 wrist).
Cause: C1 and the invisible torque `E` (up to 45 Nm), line 73.
Correction, 4.0 to 5.0 s:
- 0 eyes and head up 20 to 30°, inhale; +200 ms upper back and low back stretch 8 and 10°; +300 pelvis tips;
- .4 to 1.8 knees come **under** him: hips to 55 to 75°, knees 90 to 100°, fins level; the chest rises because the legs go under;
- hands press down and forward at .6 to 1.6 s: elbows 90 to 50°, palms down, hand .4 m/s, one slightly before the other;
- 1.6 to 3.2 hips open again to 20°, knees to 45°; one or two half strokes of the fins (ankle 25°) give the turn, 60 % of it;
- arrives with 6 to 10° too far, comes back in 1.2 s, then scissors as in rest_upright.
Body turn: peak 35 to 45 °/s at 45 % of the time. Limbs start it, and no joint is done before the trunk has made 70 % of its way.

### up_to_level
[M] arms 160 °/s in picture 1, arms reach up and ahead like a sleepwalker for 1.5 s, body needs 6 s, knee jolts at 3.4 to 3.8 s, left elbow snap 179 at 4.72.
Correction, 3.5 to 4.5 s: chin to the chest 15°, chest leans first (upper back 8° forward), hips bend 35 to 45°, one slow kick down and back with both or one leg (knee 90 to 40° in .7 s) lifts the legs, then low back hollow, seat tight, knees up to 85°. Arms go ahead only in the last 50 %, one 200 ms before the other, as they sink forward by themselves. Overshoot 5° head-down, comes back. Exhales at the beginning.

### level_to_back and level_to_side
[M] level_to_back: left knee 137 °/s, left shoulder 200 °/s in picture 1; arms thrown to the sides, then the plank rolls, arms stick out; head stays. level_to_side: ankles jump ±160 to 176 °/s in picture 1 and come back within .3 s: that is live(), line 86: `.9 * H[0]` with the holding force leaping to its limit; then a stiff roll, no joint helps.
Correction, roll of 180° in 3.5 to 4.5 s, of 90° in 2.2 to 3 s: eyes, head (into the roll, 30 to 45°) first, chest +250 ms, pelvis +500 ms; between chest and pelvis 15 to 25° of turn in the middle of the roll; upper arm of the leading side swings across, lower arm is drawn in; knees 60 to 80° together, top leg gives the stroke (fin flat, hip 20°). Pace peaks at 45 °/s (180°: 75), coasts, one correcting flick at the end. On the back: hips 15 to 25°, knees 60 to 80°, hands loosely on the chest or sculling beside the hips, chin to the chest. On the side: lower arm ahead, upper leg a little behind the lower.
Limit the answer of live() to a change of force of 15 Nm a second.

### Signs, all
[M] all eight: .72 s up, all joints at 0.00 s, peak at .38 to .40 s, hold frozen (1 °/s; only up, down, problem, low and hello pump on an even sine), .72 s down, no head, no trunk, shoulder joint about 1 mm.
What a diver does: **looks first**, gets the other's eye, gives the sign large and calm at 35 to 45 cm before the mask, holds it until it is answered, nods.
- Up in .9 to 1.1 s, hand shape ready at 75 % of the way, overshoot 1 cm and 3°, settled in .25 s. Hold 1.0 to 2.0 s with the life of C5. Down in 1.2 to 1.4 s, fingers loosen on the way, the hand sinks rather than goes.
- Shoulder blade 1.5 to 2.5 cm forward, chest 3 to 4° behind it, head nods 4 to 8° once (.5 s) for OK, up, down. Roll 1 to 2° against the arm. Other hand 2 to 3 cm.
- Hand turn at most 250 °/s.

Each one
- **ok** (snap 88): ring of thumb and forefinger first, other three open 80 ms later, one after the other, bent 10, 15, 20°.
- **up, down**: 2 or 3 pumps of 4 to 6 cm from the **elbow**, .9 to 1.2 Hz, the first largest, then hold. Now an endless even sine from the wrist's place (`move`, lines 14 and 15).
- **stop** (snap 132): faster up, .65 s, and a hard stop is right here; then quite still, only ±1°. The one sign where stillness says something. Fingers closed.
- **problem**: rocking by turning the forearm ±25 to 35°, 1.2 to 1.5 Hz, 3 to 5 times, fading; fingers trail 60 ms; elbow moves ±2 cm.
- **low** (flip 1100 °/s): the fist stays about 8 cm (my estimate) clear of the chest. It must **touch**: 2 or 3 knocks, the fist stops on the chest, the chest gives 1 to 2 mm, rebound 2 to 3 cm.
- **look** (flip 5305 °/s at 1.62 s, wrist snap 827): two fingers stand up with the palm to the front: that is "two", not "look". Tips must point at his own mask, 8 to 15 cm from it, palm to himself. Then the arm stretches to the place in .9 s, **head and eyes go there first** (-200 ms), finger stretched at the end, arm 70 to 90 % long, short shake of 2 cm.
- **hello** (snap 93): from the elbow and forearm ±15 to 20°, wrist trails 60 to 90 ms, .9 to 1.2 Hz, 3 to 4 times, getting smaller. Not ±30° at 1.2 Hz even.

---

## 5. Rules of movement for the builder

Each can be tested. Pictures at 60 a second.

1. **No leaps of pace.** Snap at most 6 in head, trunk, shoulder, elbow; 14 in the hand's attitude; 16 in knee and ankle in the power phase; 8 elsewhere. No single peak above 3 times the peaks before and after it.
2. **Every wanted movement is a bell.** From 5 % of the peak to the peak: 33 to 48 % of the time. Peak 1.6 to 2.1 times the mean.
3. **Joints start in order.** Gaze before head before trunk before upper arm before elbow before forearm before fingers. First to last onset 200 to 500 ms; no more than two onsets within 30 ms.
4. **Duration follows distance:** .55 s + 1.2 s/m, ±20 %. Wrist never above 1.2 m/s, except stop.
5. **The trunk takes part in everything.** In each arm movement above 30 cm: chest turn at least 2°, shoulder joint at least 1.5 cm. In each kick: pelvis at least 3°.
6. **What is pushed pushes back.** Each fast limb gives the cylinder a counter-turn of .5 to 3° that peaks within 300 ms.
7. **Hand first, then effect.** Valve opens 50 to 150 ms after the finger presses, never before contact. The thing held is less than 1 cm from the hand, and does not move before contact.
8. **Nothing is quite still,** nor always moving. In 10 s of rest each joint below 1 °/s for 20 to 60 % of the time, never longer than 3 s for all at once. Held hand: 3 to 8 mm.
9. **Corrections come in bouts** and have a reason: 10 to 25 % of the power of hands and ankles at rest between .5 and 1.5 Hz (now 0 to 4 % above 1 Hz).
10. **Never twice the same.** Kick to kick 3 to 10 % in size, 5 to 12 % in time.
11. **Never a mirror.** Left/right likeness in kicks .93 to .985, lag 30 to 90 ms; at rest below .5.
12. **The outer part trails.** Ankle 80 to 180 ms after the knee, wrist 80 to 120 ms after the forearm, blade after the ankle with one swing past. Exception: setting the feet before the power.
13. **The eyes are fixed on the world, not on the body.** While he looks at something the head turns against the trunk's rocking with 70 to 90 % of it.
14. **Attitude is made by limbs.** No change of pitch or roll above 10° without hips, knees or hands changing by 15° at least, **before** or with it. Invisible torque at most 10 Nm.
15. **Limits are soft.** Pace fades over the last 10°. No joint stays at its stop.

### New numbers for the recorder
- **Hand attitude** as a turn: peak °/s and snap; forearm turn and wrist bend apart. Today's "wrist" is measured to the forefinger's end bone: it mixes wrist and finger curl and hides the worst fault (5300 °/s).
- **Upper arm**: three angles, not only the one against the trunk line.
- **Onset, peak, end** (5 % of peak) per joint and movement; peak time as a share; ratio peak to mean.
- **Trunk**: low back, upper back, pelvis, both blades, in degrees and cm. "trunk bend" reads 37.5 always.
- **Gaze** direction in the world, eyes included; roll of head and body (roll is not recorded at all today).
- **Wrist** in the body **and** in the world: pace, path length, direct length; movement in a hold (RMS mm).
- **Contact**: distance hand to inflator, cord, console; time of contact, time of first gas; pace of the inflator.
- **Round to round** and **left to right**: difference in %, best lag in ms.
- **Spectrum at rest**: shares below .3, .3 to .5, .5 to 1.5, above 1.5 Hz; share of time below 1 °/s; longest time when all are still.
- **Kick**: fins nearest and widest, push over time, share of push per phase, sole against the way, bend of blade, pace least and most, pitch swing, invisible torque.
- Record **.5 s before the start**. Today the leap in picture 1 is hardly visible.
- "rough" only from onset to end of one single reach. Over a whole recording it cannot be compared with 6 to 9.

---

## 6. The bar for the next round

A movement passes when its numbers hold **and** the strip gets 7 in all six columns. All: rules 1, 5, 8, 15.

| Movement | Must hold |
|---|---|
| rest | head turn range at least 15° in 16 s with at least 3 moves; 2 to 5 sculling bouts of a hand; 2 to 6 fin flicks; likeness below .5; trunk at least 1.5°; depth swing 5 to 12 cm |
| rest_beginner | alternate fin strokes at .4 to .7 Hz; hand paddling at least .3 m/s; roll at least 5°; a layman tells him from the advanced in 5 s |
| rest_upright | knees 35 to 60°, scissors in bouts, pitch sway 2 to 6°; does not seem to stand |
| frog_start, frog_cruise | glide with knee below 40° at least 1.2 s; fins 3 to 10 cm; knee one hump, 190 to 240 °/s; hip, knee, squeeze, ankle in this order, overlapping by at least half; pitch swing at most 5°; push peak at most 100 N; rules 10 and 11 |
| back | ankle at most 130 °/s in setting; at least 60 % of the push in the pull; no gain above .05 m/s within .15 s |
| turn_right | head into the turn at least 20°, at least 150 ms before the body; ankle at most 180 °/s; lean 3 to 6° |
| flutter | knee range 45 to 70°; ankle range at least 15°; pelvis and chest against each other; depth within 30 cm in 8 s |
| flutter_beginner | another kick, not another angle: knee range at least 50°, rounds ±10 to 15 %, arms working |
| look_round | head peak 90 to 140 °/s at 35 to 45 % of the time; upper back at least 8°; eyes first; gaze within 15° of level |
| computer | elbow 60 to 85°, wrist bend at most 20°, dial 28 to 38 cm from the mask |
| gauge | wrist at most 1.1 m/s; hand turn at most 250 °/s; console with the hand within 1 cm |
| inflate | gas 50 to 150 ms after pressing; inflator still until touched; onsets spread over at least 200 ms |
| dump_shoulder, dump_rear | the valve is the highest point of the bladder before it opens; roll at least 8° (b), 12° (a and rear); bubbles at the right place; wrist at most 1.1 m/s |
| level_to_up, up_to_level | hips change at least 35°; no joint done before 70 % of the body's turn; overshoot 4 to 10° |
| level_to_back, level_to_side | head, chest, pelvis in this order, 15 to 25° of turn (back) or at least 10° (side) between chest and pelvis |
| signs | eyes and head first; onsets spread; hold 3 to 8 mm (stop: 1 to 3); hand turn at most 250 °/s; low touches; look points at the own mask |

Final test for all: eight seconds as a **black stick figure** without skin, water or bubbles, shown to a diver beside a traced film. If he names the computer one at once, it has not passed.

**Order of work:** C2 (a day's worst errors gone, little work), C1, contact before gas, C3, C4, glide and key times of the frog kick, C5, then back kick and turn, last the changes of attitude.

---

## 7. Sources

Read as search extracts only. Full pages were refused by this session's network (ojs.ub.uni-konstanz.de, frontiersin.org, hal.archives-ouvertes.fr), so methods and context are unchecked.
- [S1] Straight paths and bell-shaped pace, minimum jerk (Flash and Hogan's model, and limits of it): https://pmc.ncbi.nlm.nih.gov/articles/PMC6565116 ; https://homes.cs.washington.edu/%7Etodorov/papers/TodorovJNeurophys98.pdf
- [S2] Peak to mean 1.875 for the curve, about 1.75 in people: among the results of one search (https://arxiv.org/pdf/2102.07459.pdf , https://www.scribd.com/document/688690290/minimumjerk ); the extract quotes Shadmehr and Wise, and I cannot say which page carries it. The 1.875 follows from the formula anyway.
- [S3] Whole-body reaching under water, divers, slower: https://hal.archives-ouvertes.fr/hal-01417687 . In weightlessness the slowing-down part grows: https://pmc.ncbi.nlm.nih.gov/articles/PMC5654841
- [S4] Shoulder blade and upper arm: McClure and others 2001, 1.7:1: https://pages.uoregon.edu/biomech/obl/articles/2001_mcclure_jses2001.pdf ; 2:1 and its spread: https://pmc.ncbi.nlm.nih.gov/articles/PMC3377910
- [S5] Frog kick glides when the fins are together; helicopter turn is one leg frog, one leg back kick: among https://www.scubadiving.com/finning-techniques-all-divers-should-know ; https://www.tdisdi.com/tdi-diver-news/the-top-three-finning-techniques-and-when-to-use-each-one ; https://EN.wikipedia.com/wiki/Frog_kick
- [S6] Breaststroke, knee 548 ± 46 °/s in the push (Guignard and others): https://ojs.ub.uni-konstanz.de/cpa/article/view/6556
- [S7] Scuba flutter, knee range trained 64.5°, untrained 42.8° (Park and Shin 2005, three divers each, so weak): https://ojs.ub.uni-konstanz.de/cpa/article/view/1148
- [S8] Skilled divers: lower kick frequency at each speed (Pendergast and others): https://researchconnect.buffalo.edu/en/publications/energetics-of-underwater-swimming-with-scuba/
- [S9] Order eye, head, trunk, foot, latencies about .5, .6, .7, 1.1 s in large whole-body turns on land (Anastasopoulos and others; one of): https://link.springer.com/article/10.1007/s00221-008-1627-y ; https://link.springer.com/article/10.1007/s00221-015-4238-4

I found **no** measured joint angles for the scuba frog kick, back kick or helicopter turn. Those tables are my judgement, bounded by the joints' limits.

---

## 8. What I could not judge

- The moving picture in real time. I saw curves, numbers and strips at .16 to 1.2 s; not a film, and not the phone's picture rate. A dropping rate would add its own jerks.
- My stroke tables have not been run through the physics. They need the same search as before, with these limits added: pace, order, share of push, fins' distance, pitch swing.
- Eyes and lids in motion, and whether gaze and head agree: too small in my pictures, and not recorded.
- The fingers in detail, and whether they truly close round the inflator, cord and console.
- Roll of the body: not recorded; judged from strips only.
- Skin at the shoulder when the blade begins to move, straps and hoses then.
- The blade's bend as seen; I only have its number.
- Long stretches with a mind of his own, where one movement runs into the next, and the heavy build, the woman, the jacket, the divemaster. Only the standard man was recorded.
- The material of the suit: not asked here.
