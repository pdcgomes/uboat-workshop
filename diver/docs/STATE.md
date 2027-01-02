# The diver: where it stands (1 January)

All in progress. Steps 1 to 4 of the order of work are there: study, physics, bench, and body, suit and kit in detail.

**To see it:** serve `diver/` and open `index.html` (`?bare`: no buttons, moved by hand with `__go(seconds)`, `__shot({ a, e, d })`). Checks: `node diver/tests/physics.test.mjs` (73), `node diver/tests/mind.test.mjs` (44), `node diver/tests/hoses.test.mjs wing` and the same with `jacket` (36 each): all pass.

**How it hangs together**
- `src/physics.js` `Diver`: every 1/120 s the parts are added up (`build`), the gas finds its level in the BCD (`level`), and weight, lift, drag, sand and the small force of fins and hands move the body. `weigh()`, `rightLead()`, `place()` are questions to the same sum. Swapping a card: change `d.set`, call `d.kit()`.
- `src/diverair.js`: the air is the workshop's own. A breath is one of the packed ones of `plume.js`, chosen by its litres and scaled to fit; gas from valves is the shared `Air` module. Both are drawn by the breath's skin. What the physics gives is what leaves; the packed breath is scaled by .78 to 1.22 at most, so very small or very large breaths look a little off in amount.
- `src/figure.js`: the diver in full. It only reads the physics (joints, lungs, cells of the BCD, hands, cards) and sets body, kit, hoses and dials from it.
  - `person.js`: the body, one skin on 61 bones, from `cards/body.bin` (MakeHuman base mesh, CC0, see `cards/SOURCES.md`; made by `tools/bake_body.py`). Height, mass, man or woman change the shape. The left hand goes for the inflator or the pull cord while a button is held.
  - `wear.js`: one shader for skin, suit, hood, gloves, boot shafts, hair: panels, seams, zip, knee pads, folds that grow as a joint bends, thickness and cut from the card.
  - `gear.js`, `shapes.js`: cylinder and valve, first and second stage, plate and harness or jacket straps, lead, fins, boots, mask, computer, console. Straps and shells are laid on the body's own surface by rays, so they fit any build.
  - `hoses.js`: five hoses as chains of constant length that lie against body and cylinder. `bcd.js`: wing and jacket swell cell by cell. `dials.js`: computer and two gauges, drawn four times a second. `face.js`: eyes that look about and blink, the glass of the mask.
- Triangles, one diver, with all else in the picture: near 50 600 with the wing and about 51 000 with the jacket (body 19 600), middle 24 000, far 5 600. The study asked 45 000, 12 000, 2 500. 28 draw calls, 6 textures, 13 shader programs. The bench keeps the near level out to 6.5 m and the middle to 18 m (`new Figure(U, scene, info, { fine: [6.5, 18] })`; without the option 2.6 m and 8.5 m).
- Straps, vest and pockets take the bones of the skin under them (`person.bindKit`), so they move with shoulder, chest and hip and never sink in.
- Hoses: the octopus hose and the gauge hose are held along the ribs at three places; the thin inflator hose is bound to the corrugated one. No free point moves more than 2.2 cm in 1/60 s.

**Wrong or missing**
- Never run on the phone yet: pace unknown. The page shows its fps and makes the picture coarser when it falls under 45.
- Knees and arms do little for the trim (about 1 Nm), because legs in neoprene with these fins weigh next to nothing in water; most of the holding is the force of fins and hands, which is not yet seen as a movement.
- Without help a diver tips over far (60 to 80 degrees) with the lead anywhere: mass and lift are only 1 cm apart. The direction is right, how fast and how far is not checked against anything.
- At the surface with a full wing the body lies over, with 30 to 45 Nm of wasted work. Not checked against a real one.
- Changed in the sums for the shape's sake: the neck is 7 cm higher, the head is lifted 58 degrees in trim, upright the elbows are bent at the sides, bent arms bring the hands together (`body.js`), the cylinder lies 2 to 3 cm nearer the back (`kit.js` `tankY`), hood and gloves count only when worn (`kit.js` `wears`). Estimated, not measured: mass of the 12 L aluminium cylinder, inflator and valve rates, drag, masses of second stage and gauge. Segment tables are from memory. See STUDY.md.
- The detailed diver was only seen with software drawing, in single pictures and strips. On the phone: pace unknown, shaders not yet seen.
- Kit is built from memory of the products and their published sizes, with no photograph beside it. First stage, inflator, jacket and the mask's nose pocket are the plainest. No logos by intent.
- Hoses do not feel each other. The hoses' check uses round-ended sticks for body, arms and cylinder, not the skin itself.
- The arms follow the physics' posture, in which shoulder and elbow are a few centimetres off the mesh's own; the shoulder gives way to hide it. The right hand never does anything. Fingers only curl.
- Fins give at three places from the load; without a kick (step 5) the load is small and it shows little.
- Upright, the forearms still point forward with the hands before the chest: the posture knows no arm across the body.
- The level of detail changes in one step, hidden only by distance. D rings hold to the trunk, not to the strap, so they part a little when a shoulder moves.
- Hair is a short coat on the scalp, not strands. Beard, lashes: none. The morph for a heavy build is weak at the belly.
- The jacket's pockets and the pattern of the suit are drawn, not modelled. Straps do not move when the BCD swells.
- The computer has the place for decompression marked "not yet".
- The sand is flat; landing stirs nothing up. Mixes change only the weight of the gas.

**Next:** the phone: pace and looks. Then step 5, strokes.

## Step 5, mind and movement (1 January, in progress)

- `src/strokes.js`, `tools/strokes.mjs`: frog kick, back kick, helicopter turn, flutter kick as paths of the joints. Way and turn come only from the push of the fins on the water (`physics.js`, thin plates that bend). The paths were found by a search inside the limits of the joints. Frog .24 m/s with glides, back .20, turn 15 degrees a second on the spot.
- `src/mind.js`: four skills, wishes of its own, eight signs, instruments, going down and up at a safe pace, the 5 m stop, low on air. It has only breath, buttons, fins, hands and eyes.
- `physics.js` `live()`: nobody is ever still. Ankles, knees, hands and head answer the force it costs to stay, each side for itself, over a slow unrest, with a shift now and then. It is real movement: it has mass and pushes water.
- `person.js`: bones never change their length (poses are mixed as directions), `human()` keeps shoulder, elbow and the turn of the upper arm inside what a body can do, wrists bend 65 degrees at most, finger bones hang on one another.
- `look.js` `Silt`: the fins' wash stirs up sand, with the reef bench's grains.
- Checks: `tests/mind.test.mjs`.

**Wrong:** `tests/hoses.test.mjs` fails in the turns between attitudes: the octopus hose stretches by a tenth and dips 2 cm into the shoulder, since the arms move more freely. A raised right arm lifts the breathing hose over the shoulder. The thumb in the sign "up" leans to one side. The gauge console stays at the hip when it is looked at. No buddy yet. Limbs that swing do not push the trunk back, only the water does.

## Third round on the body and kit (in progress)

- `src/cloth.js`: two small pictures made once in code (knit, the foam's uneven skin, broad zones, specks, and the slopes of the foam's skin), with mipmaps, laid from three sides by the place at rest. Suit, hood, gloves, boots, bare skin (`wear.js`) and every kind of kit (`shapes.js`) take their texture from them; the old noise from the shader is gone. Lined neoprene has no highlight: it is matt and a little paler where light grazes it. Only the seals of smooth skin have a dull sheen; only metal, glass and hard plastic shine.
- Seams: a fine dark line, a flat stitch with threads, foam bulging beside it. Folds are larger and fewer in a thicker suit. Shade under straps and BCD is worked out per corner when the kit changes (`person.cover`); armpit, between the thighs, under the chin and the valleys of folds by formula. Rubbed pale places at knees, elbows, seat and under the shoulder straps. A few beads of air along seams, near only.
- Hoses: a faint pull back to where each lay, the arm kept beside the ribs, the console taken in the hand and held up before the chest with its hose following, the computer turning with the wrist. `tests/hoses.test.mjs` now also drives the mind (signs, kicks, looks); run one BCD at a time: `node diver/tests/hoses.test.mjs wing` (about 30 s each).
- Signs: OK as a ring, thumb straight up or down beside a fist, flat hands with fingers together.
- Cost, software drawing, same close view: a picture took 93 ms before the new textures and 166 ms after (10 texture looks in the suit, 10 in the kit; software drawing is slow at these, a phone's chip is not, but this is not measured). Shader text: suit 23 900 characters (20 500 before), kit 15 900 (14 700). 15 textures in all, at most 7 in one shader.

**Wrong or not done in this round:** the life where the skeleton does not reach (shoulders rising with the breath, toes, fingers one by one) is not added. The gauge comes up before the chest, not before the mask: its hose is 80 cm. The knit shows as ribs from one side and fades on slanted faces. Bare skin was changed but not looked at in the shorty. The sun behind, in front and beside was looked at only at 1.5 m and .6 m. Where leg panel meets trunk panel at the hip there is still a hard edge in the tone. D rings and buckles get no shade of their own.

## Movement after the first verdict (in progress)

`docs/MOVEMENT.md` is the verdict of a judge of anatomy and of movement under water, with the bar. This round rebuilt how everything moves. It is not judged yet: the maker does not score the own work. `node diver/tools/motion.mjs <folder>` records every movement and prints each rule and each line of the bar as held or not (`check_all.txt`); `python3 diver/tools/motion.py <folder>` draws the strips.

**What is new**
- `src/motor.js`: a wanted movement is a planned stroke, never a chase. `Track`: a number that goes from where it is, at the pace it has, to a goal in a set time, with a bell of pace that peaks at 43 % of the time; it can go a little too far and settle. `Turn`: the same for attitudes; on a new goal the old movement fades out from its own pace. `Spring`: only for what the body answers to forces. `Script`: things one after the other.
- `src/arm.js`: an arm is a plan. Shoulder blade, upper arm, elbow, forearm turn, wrist bend and each finger have their own clock. The wrist goes on a nearly straight way (its direction from the shoulder and its distance are mixed, the arm is solved from them). Reaches lie in layers, so a second goal follows the first without a stop. The hand's attitude is the forearm's frame, a turn about the forearm and a bend of the wrist: it cannot flip. All limits are soft. A held hand floats and stays behind what the body does. At rest: bouts of sculling (a turn of the forearm, the wrist behind it), fingers one by one; a beginner paddles.
- Low back (`body.js` `pose()`, `person.js`): the chest with plate and cylinder is the frame; pelvis and legs bend, lean and turn against it about the waist, and the physics feels it. Hard kit rides on the chest, the belt on the pelvis. The neck takes 45 % of the head's turn, the head can lean.
- `physics.js`: posture, head and the attitude wanted go by strokes. A change of attitude travels on a planned way; the head goes first, the knees come under before the body stands up, in a roll the chest leads the pelvis. What holds the attitude unseen is 15 Nm at most (30 while the whole body is turned on purpose, more only when it is far off). Limbs that swing turn the trunk the other way. The arms as drawn go back to the physics (mass and drag). The blade of a fin is a damped spring. For a valve the body turns so that the valve is the highest point.
- Cause before effect (`figure.js`): the left hand goes to where the inflator or the knob of the cord hangs in that picture, closes, and only then is the thing one with the hand. A finger presses (or the hand pulls) and the valve opens .08 s later (`d.contact`; without a figure `d.hands` opens at once, as the tests need). A short tap is kept and given as one burst when the hand is there. The hand stays for 3.5 s. The console is taken the same way. The corrugated hose of the wing is longer now (60 cm) and comes over the shoulder to the chest ring, so the inflator lies on the left chest where a hand can find it.
- `src/strokes.js`: every joint of a kick has its own key times; curves are rounded so that no pace changes hard; the glide is part of the round, stretched, with the fins together, and never frozen; the legs enter from the hover and return to it as one stroke; left and right differ in time, size and shape; no two rounds are alike; the low back takes part. `bicycle` is the beginner's own kick. `tools/strokes.mjs` tries a stroke in the sums and searches near it.
- Life (`physics.js` `live()`, `mind.js` `glance()`): the breath moves the low back and the shoulders; a small drift; bouts with pauses (a flick of a fin, a shift of the knees, scissors when upright, constant work for a beginner). The head rests on something for 1 to 4 s and then moves, the eyes a moment before it; the head goes 78 % of the way and is held against what the trunk does.
- Signs, looks and instruments are done anew from the verdict: look first, pumps from the elbow that fade, a knock that touches, two fingers at the own mask and then the arm to the place, the computer with a bent elbow and a straight wrist, the gauge taken at the hip.

**Changed on purpose, against the plan or the tests**
- The valve at the shoulder is opened by a pull on the hose (4 cm), and the gas leaves at the shoulder. Lifting the inflator above the shoulder was tried: with this hose the hand has to go round its own shoulder joint, and the arm turned faster than an arm can.
- `tests/hoses.test.mjs`: a hose the left hand goes for or holds rides on the hand as on a fitting; its last two points and the forearm of that hand are not counted then.
- `tests/mind.test.mjs`: each stroke is tried at the size the mind now kicks it with.
- `body.js`: legs can come 8 degrees toward each other (fins meet); the neck's stop is 68 degrees (was 60); upright the knees are bent 41 degrees and the feet point.
- The bell's clock is u^.87 (peak at 43 %), not u^.8: the earlier peak makes the start too hard.

**What the recorder says does not hold yet** (numbers in the maker's report of this round)
- Frog kick: the trunk still pitches 6 to 7 degrees in a round (bar 5) and the pace is .09 to .32 m/s, mean .17 (asked .26): the glide loses more pace in these sums than the verdict assumes. Only 15 Nm hold the trim against the kick now.
- What holds the attitude unseen is above 10 Nm in the kicks (15), in changes of pitch (30 to 36) and for a beginner who kicks (36). The limbs move with a change of attitude now, but they do not make it.
- The recorder's own count: 265 of 404 lines hold. Of the bar's lines these do not: pitch swing of the frog kick (6.5, bar 5), back kick gains .06 m/s in .15 s (bar .05), the face 19 degrees off level while looking far round (bar 15), the dial 25 cm from the mask (bar 28), three held signs a little too restless (up 8.5, look 11.7, stop 3.7 mm), too many sculling bouts at rest (7, bar 2 to 5), a beginner's legs not clearly alternate.
- Pace changes of the upper arm and the elbow are above the rule's 6 in many movements (7 to 16), of the hand's attitude above 14 in ten (up to 31 in the stop sign, which is meant to be hard).
- Overshoot at the end of a change of pitch is under 1 degree (asked 4 to 10).
- Rule 6 (the trunk turned back by an arm) is at the lower edge: .2 to .6 degrees.

**Not looked at**
- The phone. Cost on this machine, no drawing: mind .01 ms, physics .17 ms (was .11), figure 1.26 ms a picture (was 1.13), of which the hoses take 1 ms as before; the arms take .03 ms.
- Strips of every movement with the skin: only rest, frog kick, level to up, the signs at their hold and the inflator were looked at, small.
- The heavy build, the woman, the shorty; the jacket only in the checks.
- Fingers round the inflator and the console close up; the knob of the cord is a ball on a straight line.
- Long stretches with a mind of its own.

## Hands, reaches, stances, the classic flutter (round 2, first part; in progress)

What the person saw on the phone came first: claw hands, a long thumb, reaches that need work, stances of the hands, a classic kick, the gauge put back, a rod before the mouth. Sheets: `docs/HANDS.md`, `docs/REACH.md`. The rest of the ten corrections of `docs/MOVEMENT1.md` (frog glide, changes of attitude, back and side, signs further ahead, beginner, smaller points) is not begun.

**Built**
- Hands in true joint angles (`person.js` `fingers()`): the mesh's own bend is taken off, so every number is an angle as it is seen. Rest: knuckle, middle, end 20/24/8 (forefinger) to 31/34/12 (little finger), thumb beside the forefinger (40 out, 28 to the palm), left unlike right, palm half inward. A slow tone all fingers share; single fingers move with their neighbours, with pauses; now and then the thumb slides on the forefinger or the whole hand opens.
- Size: hand x .92, fingers x 1.05, the thumb's two outer bones x .90. In signs the thumb's root stays in the hand (56 degrees out at most); the hand tips to the thumb's side in "up".
- Reaches are led (`arm.js` `along()`, `figure.js` `REACH`): places the wrist passes with where the elbow is at each, a curve through them, most of the way early and the last part slow, back the same way; places not on the way from where the hand is are left out. The hand's attitude at contact is told as directions. Fingers open on the way, close at the touch one after the other. Inflator: the thumb presses; from wish to gas 1.5 s. Cord: 1.8 s. Pull on the hose: 1.7 s.
- Gauge: it lives under a strap at the hip (a band is drawn). Usual look (nine in ten, a beginner six in ten): the hand goes to it, holds its free end, tips it about its hose end toward the eyes (38 degrees at most), tips it back, presses, and only then the fingers open; head, chest and a small roll go to it. Exception: brought up along the belly, read with the palm to the eyes, carried back the same way and put in its place. A valve waits until the gauge is put back. Nothing swings home by itself.
- Stances as a habit (`figure.js` `STANCES`, `stance()`, `mind.js` `stanceStep()`): `waist`, `wrist`, `ahead`, `open`, `folded`; a favourite (70 %) and a second, by skill; buttons on the page Body; hands part for back kick, turn, lying on back or side. `waist` and `ahead` are interlocked: one pair frame both arms are solved to; `src/clasp.js` holds every finger's place and bend for bare hands, 3 mm and 5 mm; `tools/clasp.mjs` finds and checks them (finger bones as round sticks). The bench shows `waist` first.
- Classic flutter: button "Flutter kick", `mind.ask('flutter')`, for every skill; open water uses it by itself, the others now and then. Page Do: three rows, nothing cut off at 390 px.
- The neck takes no step when a wish changes in the middle of a turn (this was the cause of a failing hose check).
- The rod before the mouth was the breathing hose's own loop seen end on: the hose is 62 cm (was 74) and lighter.

**Checks changed on purpose**
- `tests/mind.test.mjs`: the flutter is tried at the size the mind kicks it with now (1.12, was .9).
- `tests/hoses.test.mjs`: the flutter is asked for by its own name.
- Recorder: `rest_waist` (joined hands: through and gap), the gauge's putting back (pace and place when the hand opens, no movement after), flutter knee range 28 to 42.

**Does not hold yet**
- Led reaches jerk in the numbers: pace changes of upper arm and elbow 20 to 40 (rule 10), once 107 in the rear dump; hand's attitude 44 to 69 (rule 20); hand turn 370 to 400 degrees a second (bar 250); wrist 1.3 m/s to the cord and 1.6 to the gauge (bar 1.2).
- Interlocked hands hold while joined (through .3 mm, gap 0, also in frog and flutter kick), but while they meet and part fingers pass through each other by up to 2 cm for about .4 s.
- Classic flutter: .27 m/s in the sums (sheet: .40 to .50). With the sheet's keys (knee bent most in the middle of the down stroke, straight up stroke) the body noses down by 50 degrees; kept: the old order of the joints with a knee of 2 to 36 degrees (range 38).
- Gauge, usual look: 3.6 s to the moment the hand opens (bar 2 to 3.5); the wrist bends 55 degrees while it tips; whether the face is within 25 degrees of the line to the eye is not measured.
- Inflator: the wrist bends about 45 degrees at the grip; the elbow ends 19 cm further out than the shoulder (sheet: 17).
- Not built from the sheets: the second way to let gas out (hose up), the three ways of reading the computer, searching for the cord, bursts, skill in the reaches, water's push on the fingers, fingers that differ when upright.

**Not looked at**
- Grips close up in level trim: the chest's under side is dark in the pictures; they were looked at as skeletons and from the side. `wrist`, `ahead`, `folded` only once from four sides, level. No stance with the jacket, the woman, the heavy build.
- The phone.
- The recorder's count now: 257 of 421 lines hold (was 265 of 404 before this part; 17 lines are new). New among the bar's lines that do not hold: held signs move 9 to 10 mm against the chest (bar 3 to 8), "stop" turns the hand at 335 degrees a second, the roll at the two dumps is 6 and 10 degrees when the valve opens (bar 8 and 12). "rest" counts no sculling, because the hands are now joined at the waist: that line is meant for open hands.
- Cost on this machine, no drawing: mind .01 ms, physics .17 ms, figure 1.2 ms a picture (hoses about 1 ms, as before).

**Put right afterwards: the hands were not interlocked.** The holds of `src/clasp.js` only let fingertips touch: the middle joints stayed 1 to 2 cm short of the middle, and the check asked only for "touching, not through each other". `tools/clasp.mjs` now also asks that every finger comes past the middle between the other hand's fingers and that the fingers alternate (`crossed()`), lets foam and flesh give 1.5 to 3.5 mm where fingers press, and keeps the hands within 9 degrees of tilt. Then each of the ten tips was measured by itself (`tips()`), since the judge found three that stood 2 to 3 cm off: now all lie within 5 mm of the other hand, the middle joints 2 to 4 mm past the middle, the tips more than 2 cm, for bare hands, 3 mm and 5 mm. Run `node diver/tools/clasp.mjs check` after every change of hand size or finger bones. Seen close, level and upright: bare, 3 mm and 7 mm suit; parting and meeting in 3 mm. Left to do: life in the joined hands.

## After the judge's round 2 (docs/MOVEMENT2.md): corrections 1, 3, 4, 5, 6 and part of 7 (in progress)

Correction 2 (fingertips of the interlock, `src/clasp.js`, `tools/clasp.mjs`) is done elsewhere. Correction 8 (the computer placed by the eye), 9 and 10 are not begun.

**Built, each with a check that fails for the state before**
- 1, hold the things (`src/grips.js`, `tools/grip.mjs`, `tests/grip.test.mjs`): each grip is worked out once in the hand's frame: where the thing lies in the hand and every finger's bend. Inflator: the thumb's pad on the button that lets gas in, three fingers round the body. Knob: between the thumb's pad and the side of the forefinger. The thing lies in the hand as worked out; no gas flows before the named pad is within 4 mm of its place. The check measures skin to skin while the valve is open: level and upright, bare, 3 mm and 7 mm: 36 lines hold (thumb .2 to 3.8 mm, three fingers on two sides, deepest 1.1 mm; knob 1.6 to 3.7 mm).
- 4, the gauge can be read (`tests/gauge.test.mjs`): chin to the chest (neck -38, upright -34), head turned 45 and leaned 10 to the left, eyes further down, chest bent 13 and 8 to the side, left side up 8. The gauge is tipped about its hose end until its faces meet the eyes, held like a phone (palm behind its back, thumb on one edge, forefinger on the other, both faces free). As the hand arrives its fingers lift the free end off the hip. The check casts lines from the middle between the eyes to five points on each face: level 7 degrees off the eye, 32 from the face's axis, all ten free; upright 7 and 38, all free. Put back: 0 mm from its place and still when the hand opens.
- 3, life in joined hands (`tests/hold.test.mjs`, lower bounds): the pair rides on the breath with the shoulders (5 mm); every 3.5 to 7.5 s a thumb circles, the grip eases and takes hold again finger after finger, or one finger lifts; still between. A hand whose partner has gone lets its fingers fall to rest, sinks 3 to 4 cm and drifts.
- 5, blade and flutter (`tests/kicks.test.mjs`): the blade is set 25 degrees flatter than the sole in the sums. Flutter on it: .45 m/s, 2.7 degrees head up, knee range 25, depth within 18 cm. Frog, back kick and turn were found anew on the same blade (frog .19 m/s, back -.08, turn 15 degrees a second).
- 6, frog glide: fins side by side, the right blade's middle minus the left one's +24.7 to +31.7 cm with the sign (was -15 to -3: crossed).
- 7, led reaches: one bell over the whole length of the way (places stand by the length of the way to them): no second peak of the wrist's pace any more. The forearm no longer flips to its other stop when what is wanted passes half a turn (this gave a turn of the hand of 9600 degrees a second at the gauge). The wrist bends further toward the palm (80) than to the back of the hand (65) or sideways (34). Reaches a little slower: inflator touched at 1.18 s, knob at 1.42, gauge at 1.32.

**Does not hold**
- Led reaches (`tests/reach.test.mjs` says so in its lines): the hand turns at 285 degrees a second to the inflator, 416 to the knob, 575 to the gauge (bar 250); the wrist goes 1.37 m/s to the gauge (bar 1.2). Pace changes of upper arm, elbow and hand in the recorder are still 20 to 75 (bar 10 and 20); their cause is not found. "At most .5 m/s in the first 10 cm after leaving the clasp" is not measured.
- Flutter: 12.9 Nm unseen as a mean (bar 10). The legs work round a middle 13 degrees behind the body's line: they look high behind him.
- Frog: widest gap 31.7 cm (bar 31), pitch swing 7.8 degrees (bar 7), sinks 48 cm in four rounds in the sums.
- Gauge: the picture from his own eye shows mask and second stage close before the eye and not the gauge; the lines of the check do not know the mask. At the moment of taking it flat, the hand's attitude is some 120 degrees of forearm turn short of its grip (the forearm is at its stop); the grip is true only while it is tipped. The wrist wants 73 to 88 degrees there. Whole look 3.4 s.
- Inflator grip: the forefinger's pad is 6.5 to 10.5 mm from the button that lets gas out (it is not used yet: the dumps are pulls); the palm is .6 to .8 mm in the body with gloves.
- Joined hands: life pushes a finger up to 2.3 mm further through another (finger bones as round sticks); the grip does not yet open 2 to 3 cm every 30 to 90 s.
- Meeting and parting of interlocked hands: fingers still pass through each other.

**Not looked at**
- Strips of the changed frog, back kick and turn beyond one strip each of frog (from above) and flutter (from the side). Woman, heavy build, jacket. The phone.
- The recorder was not run whole after these steps; its old lines about contact are not to be trusted (the new checks measure by name).

**Found when looking at it on the page:** the grips worked only when the hands had been open before. From interlocked hands, the usual stance, the free hand's code loosened the fingers the valve's grip had just shaped, so the pad never came to its button and neither Inflate nor a dump ever opened. Put right in `figure.js`: joined hands open first (.18 s), then the hand leaves, and the fingers belong to the valve until it is done. `tests/grip.test.mjs` now starts from all five stances (`node diver/tests/grip.test.mjs waist`).

**Does not pass since then, to be put right:** `tests/hoses.test.mjs` (wing 3, jacket 4 of 36): coming back from the gauge to another stance the left forearm passes through the gauge hose for less than .1 s, and with the jacket the corrugated hose dips 17 mm into the trunk at the rear dump. `tests/reach.test.mjs` (1 of 15): the hand turns 305 degrees a second on the way to the inflator, the test allows 300, the bar is 250. From interlocked hands the wrist's pace has a second peak of 20 to 38 % in the reaches (bar 15); the test starts from open hands and does not see it.

## After the first look at the page (in progress): hoses, reaches from joined hands, the gauge from his own eye

Of the seven parts asked next, 1, 2 and 3 are done as far as told below; from 5 only the renewing of the grip; 4 (computer by the eye), 6 (attitudes, back, side, skill, small points) and 7 (flutter's legs and force) are not begun.

**Built**
- Hoses hold again, wing and jacket 36 of 36 each: after the gauge the hand comes away from the hip the way it went there before it takes up its stance (1 s); the gauge's hose leaves along the flank when the gauge is tipped; a hand close under the chest sinks off the chest before it goes for the cord; the held hand of "hand holds wrist" comes to its place from below.
- Led reaches: the time is set by how far the hand has to go (a hand at the waist is there sooner), out of a clasp 12 % slower; places on the way are kept or left out one by one (from the waist the hand went forward first: 3 m/s); no slide at the end any more (that was the second peak at the inflator); on a led way the forearm turns over the whole of it. `tests/reach.test.mjs` starts from open hands and from interlocked hands and measures the first 10 cm after the clasp.
- Gauge from his own eye (pictures with and without mask and second stage): without them the gauge with both dials is seen beside the end of the corrugated hose. From the middle between the eyes the second stage covers it; the mask's skirt covers everything when the camera stands between the eyes, which is inside the nose pocket, so that picture says nothing. The check now knows the second stage as it is drawn and the hoses before the chest, and asks for a free line from at least one eye. To pass it the gauge is drawn out 5 cm toward the head, 5 forward and 5 outward while it is tipped: 8.7 cm from under the strap, more than the 5 cm that were asked.
- The grip of joined hands is renewed every 30 to 90 s: the fingers open, the hands come 29 mm apart and take hold again.

**Does not hold**
- Reaches, by `tests/reach.test.mjs` (each line says its bar): hand turn 267 (inflator), 387 (knob), 566 (gauge) degrees a second from open hands, 186 to 308 from the waist (bar 250). Its cause: it is the forearm itself that swings in as the hand comes under the chest, not the wrist; the time does not change it much. Second peak of the wrist's pace from the waist: 40 % at the knob, 20 % at the gauge (bar 15). First 10 cm out of the clasp: .55 to .68 m/s (bar .5).
- Parting, meeting and renewing of interlocked hands: fingers pass through each other by up to 25 mm (bar 4). Opening by straightening in place and sliding back like two combs was tried, with twenty-four open shapes in the sums: in every one the end bone of a finger goes through the other hand's back. Not solved.
- Gauge: see above (8.7 cm drawn out; from the middle between the eyes the second stage is in the way; whole look 3.8 s).
- Recorder, whole, before the last two changes: 238 of 421 lines hold (was 257). New among the bar's lines: the frog kick's pitch swing is 8.5 at the start and 17 in the cruise in the recorder (10 in a run of my own; bar 5, the judge's 7): the frog found anew on the flatter blade pitches more; depth swing at rest 12.2 cm; joined hands "through 5 mm" by the recorder's own older measure.

**Not looked at**
- Strips of the page itself from `waist` for the valves and the gauge after these changes: the checks start from all stances, the pictures looked at were the gauge from the eye only.

**The blades were drawn bent the wrong way** (seen by the person on the flutter kick): the sums had it right, the drawing took the bend with the wrong sign, so on the kick down the tip went down instead of staying up behind. Put right in `figure.js`; `tests/fins.test.mjs` measures it on the drawn fin for flutter, frog, back kick and turn. Still different: the sums set the blade 25 degrees flatter than the sole, the drawn blade only 7.

**The cord of the valve at the back** was one straight stick from the hip to a place up at the cylinder (seen by the person). Now the valve is a housing on the lower edge of the bladder and rises with it as it fills, and the cord is a limp line of fixed length (wing 20 cm, jacket 10) from there to the knob, which swings a little and hangs down when he is upright. Pulled, the slack goes first. Bubbles leave at the valve. In the sums the valve keeps its old place (`kit.js`), a few centimetres off.

**The cord again:** the knob was held at a place beside the hip and the line moved between two fixed ends. Now the line (9.5 cm on the wing, 8 on the jacket) is fast at the valve alone, and the knob hangs at its end: weight, water and body move it (`figure.js`). The hand goes to where the knob hangs; only then is it held. The chain of `hoses.js` takes the water's pull five times too strongly for a free end; the cord gets its own share.

**What he thinks** (`src/thoughts.js`): subtitles in the first person, 250 lines, a voice for every skill. It only listens to the mind and the sums. A number is said when the eyes have read it, never before. Warnings of the bench come first. Page Mind has a button for it. `node diver/tests/thoughts.test.mjs [skill]` prints three minutes of a life.

**Hide all:** everything but the subtitles goes; a tap on the water (or Escape) brings it back; the key h does both.

## Frog and flutter found anew, the blade drawn as the sums have it, the computer by the eye, the hand that waits (in progress)

Four parts, each with a check that fails for the state before. Parting and meeting of interlocked hands, attitudes, back and side, skill in the hands and the small points are not begun.

**Built**
- Frog kick (`src/strokes.js`, found with a search of its own over 7 rounds at two leans, then `tools/strokes.mjs`): on the flatter blade the old stroke let the water press the fins down all through the glide. The nose rose further with every round (16 degrees after 20 s, what holds the attitude unseen stood at its limit of 15 Nm) and he sank. Now, in the sums: the body's pitch swings 4.6 degrees in a round and does not creep (mean .1 degree off; it was 5.9 and rising), 5.3 Nm unseen as a mean (was 13.7), 12 cm of depth lost in seven rounds (was 49), fins side by side +25.7 to +30.0 cm. Recorder: pitch swing in the cruise 6.5 degrees (was 17.3).
- Flutter (`src/strokes.js`, `tests/kicks.test.mjs`): the thigh swings about a middle 4 degrees behind the body's line (was 11), the line from hip to ankle lies 13 degrees above the body's (was 22): the legs no longer stand high behind him. Pace .46 m/s, 4.9 degrees head up, knee range 31, depth within 6 cm, 10.5 Nm unseen as a mean (was 12.9).
- The drawn blade (`src/gear.js` `fin()`, `tests/fins.test.mjs`): it is set 25 degrees flatter than the sole, the number the sums use (`BLADE.set` of `physics.js`, one place for both). It turns down in a round bend past the toes, through the vents; rails, ribs and the toe of the foot pocket follow the same curve.
- The computer is placed by the eye (`figure.js` `byEye()`, `mind.js` `COMPUTER`, `tests/computer.test.mjs`): the dial stands at a distance from the middle between the eyes, in a direction told against where the mask looks, its rows along the line through both eyes, its face to the eye; the hand goes where that puts the wrist, picture by picture. Head, place and elbow were found by a search with the figure itself. Level: the head turns 32 degrees left and bows 47, the left arm is let down under the left shoulder. Upright: the forearm lies before the chest, 8 cm off it, the head bowed and leaned. The usual look is a glance (readable .8 to .9 s, four looks in five; fewer with less practice), the other a long look (2.9 s). The hand is loose (it was a fist when it came from joined hands).
- The hand that waits (`figure.js` `stance()`, `person.js`, `tests/wait.test.mjs`): when its partner leaves joined hands, a hand curls within .6 s into a loose resting hand (every finger 93 to 120 degrees in all), its fingers come together, the palm turns half inward, and it stays 2 to 5 cm before the belly on its own side and drifts there slowly. From hands joined ahead it stays ahead, palm down and inward. Before, its rest was nearly flat, palm up, 11 to 15 cm from the belly, and the drift that was written did nothing (it was never handed to the arm).

**Checks changed on purpose**
- `tests/kicks.test.mjs`: the flutter's unseen moment must be no worse than 11 Nm (was 13.5; the bar of 10 is still not held); new line: the thigh's middle at most 6 degrees behind the body's line.
- `tests/fins.test.mjs`: new line, the drawn blade within 3 degrees of the sums' blade.
- New: `tests/computer.test.mjs` (65 lines, 18 do not hold, see below), `tests/wait.test.mjs` (72 lines hold; the old state fails 33).

**Does not hold**
- Frog: pace .21 m/s (wanted .22 to .28): with a push of at most 98 N the search found no more; a shorter glide gave .22 with a push of 106 N and more pitch. Recorder: pitch swing at the start 8.3 degrees (bar 5, the judge's 7): most of it is the wanted change from the hover's lean of 5 degrees to flat, and the low back; pitch swing in the cruise 6.5 (bar 5); fins come to 11 cm (the recorder's old bar 3 to 10).
- Flutter: 10.5 Nm unseen (bar 10).
- Computer, by `tests/computer.test.mjs`, which says so in its lines:
  - 27 to 30 degrees from the second stage (asked: 20 to 25). At 25 to 27 one of the five points of the dial lay under the lower rim of the mask's glass in part of the pictures; a dial that is seen whole through this glass is not nearer to this second stage.
  - Level: the face is 18 degrees off the line to the eye (bar 15, my own; the judge called 9 to 12 good): the forearm is at the end of its turn.
  - Upright: the upper arm 38 degrees from the trunk (asked: 30 at most). With the elbow further in (33 and under 30 were tried) the rows tilt 22 and 28 degrees. Rows 16 degrees in the long look (bar 15).
  - Level, the pose itself: for a dial 30 to 34 cm from the eye with level rows the arm goes down under the shoulder, the wrist some 40 cm below the chest, and the head bows. With the forearm across before the face, as it was, the dial cannot be further than 23 cm. Which of the two a diver does is for the person to say.
- The waiting hand: the check asks for the drift only from 1.4 s after the partner left (the hand is still on its way before). Not checked: the hand whose partner is at the gauge or the rear dump (the same code, not measured), the stance "hand holds wrist".

**Not looked at**
- Back kick and turn on the page after the blade was drawn anew (the fins' check runs them). The fins on a standing diver close up. The computer's look from his own eye as a picture (the check casts lines; no picture from the eye). The glance on the page (pictures were of the long look). Woman, heavy build, jacket. The phone.
- The recorder was run for the two frog movements and the flutter only.

**Kicks taken back:** the frog and flutter found last (0daca38) felt jerky and aggressive to the person, and the body answered differently. They had been tuned for rocking, depth and holding force; nothing asked how they feel. Measured since (`node diver/tools/feel.mjs`): joint jolts near 2000 degrees/s2, pushes of 120 to 160 N, rolling at 50 to 67 degrees a second. `strokes.js` and its check are the ones from before. From now on a stroke is changed only with `feel.mjs` beside it, and a new one goes beside the old one to be compared, not in its place.

**The drawn blade is taken back too** (`gear.js`, `tests/fins.test.mjs`): drawn 25 degrees flatter than the sole, its own angle hid the bend on the way up, and the fin looked stiff in that direction. It is drawn 7 degrees flat again, as the person knew it. The sums keep their 25 degrees, so drawing and sums differ there; known and left.

## The computer, second try: a natural gesture first (in progress)

The first try met the judge's numbers level with the arm let down to the sand and the head bowed 47 degrees: no diver looks at a computer that way. It is replaced. The bars of `tests/computer.test.mjs` for level were set anew on the coordinator's word: gesture first, then readability, the distance last (23 to 32 cm; a real one is read at 25).

**Built**
- Level (`mind.js` `COMPUTER`, found again with the figure inside limits of the gesture): the head turns 24 degrees and bows 27 to 29, the body rolls 8 degrees to the left, the shoulder blade comes forward. The wrist is .78 to .81 m ahead along the body, the elbow 8 to 9 cm out and 18 cm lower than the shoulder, bent 51 to 58 degrees, the hand's line across the body (.83 to .86). The dial is 23 to 25 cm from the eye, its face 20 to 22 degrees off the line to the eye, its rows 16 to 20 degrees off the eyes' line. Upright as before, the dial a little higher in the glass.
- Out of joined hands the fingers let go and fall to rest; they no longer leap into another shape in one picture (a jolt of the fingers of 318 600 degrees a second squared before, 6 077 now). The hand has no shape of its own at the computer.
- The hand that waits turns to its place in 1 s while its fingers curl in .6 s (its turn jolted more than the hand before it did).
- The check knows the rim that is drawn round the glass (a round bar of 3.2 mm on the outline): a line of sight must pass 3.5 mm inside the outline. Pictures from his own eye (from the pupil, mask and second stage drawn) showed what the first check missed: the dial stands just above the lower rim, and the rim hides its lowest part.

**Largest jolt of the joints in the look, degrees a second squared, before (the look as it was at the start) and now**

| from | arm before | arm now | fingers before | fingers now | head before | head now |
|---|---|---|---|---|---|---|
| waist, level | 1357 | 895 | 318600 | 6077 | 866 | 762 |
| waist, upright | 1252 | 1023 | 318600 | 6077 | 615 | 475 |
| open, level | 987 | 460 | 156 | 156 | 826 | 730 |
| open, upright | 577 | 529 | 146 | 146 | 611 | 476 |

**Does not hold** (12 of 81 lines of `tests/computer.test.mjs`, each says so)
- Level: the lowest of the five points of the dial is hidden by the rim of the glass (two of five in the long look from the waist); with it the two lines "it can be read for", which ask for all five. From the left eye about the lower quarter of the dial is behind the rim; the right eye has the nose pocket before the dial's left half. With the dial higher in the glass (tried: 2 and 3 degrees) the elbow straightens under 50 degrees, the rows tilt to 22 and the face to 23.
- Level, long look: rows 20.3 degrees (bar 20); from open hands the head bows 29 degrees (bar 28).
- Upright, long look from the waist: the upper arm 40.4 degrees from the trunk (bar 40).
- Every bar of the gesture is met at its edge: there is no room left in this arm between "wrist 27 cm ahead of the shoulder, elbow bent at least 50" and "face within 22 degrees". The look also differs a little from one time to the next (the head nods by itself, the body sways): numbers move by 2 to 4 degrees.

**Seen**
- From his own eye, level and upright, left and right eye. The long look from all round, level and upright. The glance as a strip from the waist, level: the arm comes out from under the chest and reaches ahead and down, nearly straight from the side; the head turns to it and comes back with the hand.

**Not looked at**
- The glance upright as a strip. Woman, heavy build, jacket. The phone.

**Parting and meeting, tried and not kept** (commit d614918, taken back): the fingers no longer passed through each other, but the hands paused apart and gas came after 2.5 s instead of 1.6. The pause showed more than the short overlap. Kept from it: the thumb's circling belongs to joined hands only (`person.js`); it used to stay in a valve's grip, and in thick gloves Inflate then did nothing in 6 of 14 presses. `tests/valve.test.mjs` checks that.

**Joints that give** (`src/fluid.js`, first part of the muscle step in MUSCLE.md): between the plan and the body every joint of legs and low back follows like a muscle with some spring, the outer ones later; low back and legs stay behind a turn that is meant, and float a little when he sinks or rises; the unseen holding force comes and goes softly; a hand that would jump because a wish changed on the way does not (`arm.js`, `calm`). The strokes themselves are unchanged. Button Fluid above the picture, or `d.fluid = 0`: every joint exactly as planned, as before. Measured (`tests/fluid.test.mjs`): joint jolts about half or less, rolling in the frog 55 to 23 degrees a second, in the flutter 52 to 36; the pace falls by some 15 %. Limbs that trail every small nod of the trunk make him seesaw: only meant turns are trailed. Put right on the way, in both: the left hand leapt at .7 m/s as the gauge was laid flat; a hand pulled away from the dump's knob now loses it instead of stretching the cord. Not soft yet: head and arms have only their planned strokes.

**Knee and calf, first try taken back** (c88620d): a joint half way, flesh contact behind the knee and a finer mesh. The person found it much worse and nothing like a real calf: the skinning was smoother, but the form was wrong, a pinched hollow behind the knee and a lower leg like a slab. To be made again from the form of real legs, and looked at by somebody else than its maker before it is shown.

**Knee and calf, second try** (`src/knee.js`): behind the knee nothing is spread, calf and back of the thigh stay full down to one crease where they press on each other; only the front is spread over a joint half way, and it sinks a little as the leg bends so that the kneecap does not stand out. The calf's shade on the thigh is soft near the knee (one dot of the shade's map is 3 mm and drew a saw). Near mesh 28 700 triangles (was 19 600). Shown to the person as pictures, then put on the bench for a try. No photographs of real bent legs were at hand. Open: a small step where the calf begins on a nearly straight leg; the pace on the phone; the knee in motion.

**Second try at the knee taken back too** (9364791): on the phone the kneecap stuck out too much. The legs are the first ones again, as before c88620d, and the person wants them kept. Nothing at the knee is changed again unless asked for. The joint half way pushes the front of the knee out: that is what to avoid.

**On hold.** The person stops the diver until the animals are done; only the hoses are finished (outside wing and body, from the first stage).

**Idea: a buddy on the reef** (read only, nothing built). The reef page (branch `reef-in-progress`) uses the same three.js, has the visitor's place and heading (`swim.js`), true shapes to keep clear of (`solid.js`: near, ray), a widened way round (`reefpage.js`, .38 m/s) and the same breath of bubbles. Missing: a mind that swims to a place beside somebody and round what stands in the way, and the diver's own kit in the reef's light and shade map. His pace: frog .19 m/s, flutter .45, turn 15 degrees a second; so he keeps up with the led way on a flutter kick, but not with a visitor who swims at 1.3 m/s: he would have to fall behind and catch up. Not known: what he costs on the phone on top of the reef.

**Buddy on the reef, first try** (`diver/reef/`). `build.mjs` puts the reef (branch `reef-in-progress`, not changed) and the diver into one page of its own; `page.js` is the glue (buttons Buddy and See him), `buddy.js` his mind beside the visitor and his body in the reef's world, `follow.test.mjs` the fast check in a plain world (8 cases).
- He swims 1.9 m to the side, keeps clear of what lies below and beside him by the reef's true shapes, waits when the visitor waits, looks over every ten seconds or so, and when he is looked at for a while he turns and gives a sign (first hello, later OK).
- Out of sight he is not drawn; only reckoned. In sight he adds some 80 000 triangles (the reef alone: 385 000). Reckoning on the build machine: 1.5 ms a picture unseen, 2.5 ms seen. The phone is not measured.
- Not physics, and said so: behind and unseen he gets help up to 1 m/s, and more than 5.5 m away and a second out of sight he is put back at one's side. In sight the help is small (.55 m/s at most). On the led way the visitor slows down while he looks back at a buddy who is behind. His cylinder fills itself unseen.
- Measured on the reef: 2 to 3 m from his place on the mean (led way, watched all the time, by hand), nothing deeper than a touch into coral.
- Open: he throws no shade on reef or sand and none on himself; fish do not mind him; the current does not carry him; a fin can dip into a boulder when he turns beside it.
- Found on the way: the figure's arms break (not a number) at steps longer than .05 s while a hand is on its way to a valve; the buddy never gives it longer ones.

**Hoses on the real outside** (`src/hoses.js` Feel, Wing; `src/figure.js` feelers, ways, route; first stage ports in `src/gear.js`; `tests/hoseskin.test.mjs`). What was wrong: the ports of the first stage looked toward the feet, into the wing's upper edge, so the hoses came out of the wing. The hoses knew the body only as a few sticks that lie 2 to 4 cm under skin and suit at the shoulder, and no wing at all: the octopus hose ran through the wing's top and through the right shoulder. The old check measured against the same sticks and passed. What is done: the ports look sideways and a little toward the head. The hoses feel the outside as it is drawn: some 600 places on the suit of trunk and arms, each carried by its bones, raised where webbing or a pad lies, a jacket's vest as it swells; the wing as a ring as thick as its cells are full. The places a hose is tied to ride on that surface. Octopus hose: out of the first stage, over the top right of the wing, behind the shoulder, under the arm along the ribs to the clip. The gauge's hose the same on the left. The thin inflator hose goes straight to the shoulder and joins the corrugated hose there, whose elbow rides on the wing as it fills. Hose lengths are cut to these ways. The new check works the skin out as the shader does, with the bladder and the kit as drawn, and measures how deep every hose is in them; before: up to 4.6 cm in the body, 3.3 cm in the wing, at once and in every stance. Now, wing and jacket, suits of 3, 5 and 7 mm, wing full and nearly empty: at most 6.5 mm in the suit, 4 mm in the wing, the first 3 cm of every hose free at its port. The hoses cost less time than before (the sticks no longer use hypot).
What does not hold: bends of 4 cm; they keep 2.5 to 3.5 cm, the octopus hose at its fitting 1.6 cm when the arm moves over it. The corrugated hose lies across the slide of the left chest ring or the jacket's buckle (up to 3 cm into them), as it did: moved aside it hid the gauge from one eye. Under a jacket the gauge's hose runs on the suit under the vest and is not seen until the gauge; laid on the vest it was too short when the lobe filled, and the forearm went through it. The gauge itself sinks into a full lobe. An arm laid on a hose along the ribs covers it: the hose stays, the arm does not push it out. The regulator hose bows wide behind the head when upright. Jacket, 7 mm, full is not among the cards of the check. Found on the way, not a hose and not touched: each shoulder strap of the harness has a corner that stands up beside the head (its path meets the head at one place).

**Hoses, looked at and finished**: the corrugated hose ended in an open stump on top of the wing now that it no longer sinks into it; an elbow with a flange (`P.elbow` in figure.js) joins it to the bladder. Looked at with wing and jacket: hover, turn, dump, flutter, inflate. 18 checks pass. Known: the gauge's hose runs under a jacket's vest; the yellow hose bends tightly under the arm.

**The gauge's hose and the gauge** (asked for by the person): the hose runs in one line from under the arm to the hip, under the lower end of the left shoulder strap and under the waist belt. It used to swing to the back and turn round to reach the gauge. It is cut to its way (1 % to spare) and held lightly at six places. `gear.js`: where it crosses, each corner of the shoulder strap is laid on the suit for itself (the band was flat across: one edge stood 3 cm off, the other dug in) and stands up over the hose; `at.loop` is the piece of belt over the gauge's neck (`P.loop`), which gives when the gauge is drawn out; the hip's D ring moved behind it. `figure.js` `con.lift`: the gauge is hinged at its neck and rests on hip and thigh (`feelL`), so a leg that comes up lifts it; it used to go up to 3 cm into the thigh. Jacket: the same way, still under the vest; the block that holds the gauge is as before.

**Taking the gauge and putting it back** (asked for by the person: the hand went through the gauge, and grab and drop did not look right). What was wrong, measured at every picture: fingers up to 33 mm inside the gauge and the palm up to 45 mm inside the hip, because the hold put the whole palm behind a gauge that lies on the hip. What is done:
- A new hold (`GRIPS.con`, found with `tools/pinch.mjs`): the hand comes down over the upper edge, fore and middle finger behind it, the thumb on the rim between the two dials.
- The way there goes round the hip and ends above the edge, then beside it, then in (`REACH.take`, `takeNear` from before the waist, `takeUp` upright; `tg.near`). The gauge is lifted only when the fingers are behind it.
- To read it he tips it about its neck, which stays under the belt. He no longer draws it out. Then he lays it back on his fingers, opens them, slides them out, and the gauge sinks as they leave.
- `arm.js`: the guard against jumps kept an old pace for ever after a real change of pace and held the hand up to 5 cm beside its goal. Mended for the gauge only; with it mended everywhere the jacket's corrugated hose went into the arm at the rear dump.
Measured now (`tests/take.test.mjs`, level and upright, hand from before the waist and open): at most 5 mm in the gauge, nothing in the hip, laid down at 14 cm/s or less. `gauge.test.mjs`: the rules for putting back are new (he opens the hand on the laid back gauge, up to 10 cm from its place, and it sinks from there); all of the pressure dial is free to his eye, one of five points of the other may be hidden.
What does not hold: from open hands the hand turns fast on its way (about 500 degrees a second for a moment, as before). From before the waist there is a small second push just above the gauge. Thick gloves and the jacket use the same way, but were not looked at in pictures. Not tried on the phone. The dive computer's check fails 11 of 81 as it did before this work.
