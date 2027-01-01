# The diver: where it stands (1 January)

All in progress. Steps 1 to 4 of the order of work are there: study, physics, bench, and body, suit and kit in detail.

**To see it:** serve `diver/` and open `index.html` (`?bare`: no buttons, moved by hand with `__go(seconds)`, `__shot({ a, e, d })`). Checks: `node diver/tests/physics.test.mjs`, 73 of 73 pass.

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
