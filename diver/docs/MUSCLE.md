# Muscle: how the joints give, and how the body shows it (planned)

Not built yet. Decided: no muscles that are simulated one by one and drive the body. Two things take their place: joints that are as strong, as springy and as tense as a person's, and a skin that shows the work.

**When:** after hands, reaches and stances, and after the whole body takes part in a reach (if the reaches still need it). Springy joints make a wrong movement softer, not right.

Numbers marked est are from memory and must be checked in published tables before they go in.

## 1. The whole body reaches (only if an arm still looks like an arm on a still body)
- One solution for trunk, shoulder blade, arm and the roll of the body, not rules prepared for each reach.
- The hand has the place and the way it must face. The rest share the way there by what it costs them: shoulder blade cheap, turn of the chest and bend to the side middling, roll of the body dear, head kept on what the eyes look at.
- The roll is asked of the physics as a wanted attitude. It is never set by hand.
- Limits are the soft ones of `arm.js`. With a near goal nothing but the arm moves.
- Done when: gauge and rear dump bring the hip to the hand, the trunk moves before the hand arrives, and the trim is back within 2 s.

## 2. Joints with muscle behaviour
The plan (`motor.js`, `arm.js`, `strokes.js`) stays what the diver **wants**. A layer between plan and pose says what the joint **does**: an offset `o` to the planned angle.

`I o'' + c o' + k o = load`

- `load`: torque at the joint from the drag of the water on the limb, the pull of the turning trunk, weight less lift, the push of the fin.
- `I`: the limb with the water it carries along. `c`: damping, .5 to .8 of critical, more in thick neoprene.
- `k`: stiffness from **tension**, 0 to 1. Relaxed elbow about 2 Nm/rad, at work 15 to 60 (est).
- Strength: what the plan needs plus what holds it never passes the joint's limit. Beyond it the joint falls behind. Knee and hip near 200 Nm, calf 120, shin 40, shoulder and elbow 60, wrist 12 (est, grown man; scaled by mass and by the diver).

Tension comes from:

| What | Tension |
|---|---|
| arm at rest, divemaster | .1 |
| arm at rest, beginner | .5, also neck and shoulders |
| reaching | .4, rising to .7 at the touch |
| hand on a valve, a console, the other hand | .8: **the touch must not slip** |
| leg in the power part of a kick | .8 |
| leg in the glide | .2 |
| a hard stop sign | .9 |

- Tension rises in about .1 s and falls in about .25 s. It never leaps.
- The sway made by formulas in `live()` goes down by as much as this layer brings. Both at once would be too much.
- The work of the joints goes into the breath: who works hard breathes more.
- What the joints give must go back to the physics, or the sums do not add up.

**Traps:** a load that depends on the offset's own pace can shake itself up at 120 steps a second: take the drag implicitly. A hand at a contact is led by the contact, not by the offset. Kicks were found by a search with stiff joints and must be tried again: the pace will fall.

**Done when**
- In a turn of 30 degrees a second a relaxed hand trails by 2 to 6 degrees and comes back with no more than one swing.
- The same movement by a beginner and by a divemaster can be told apart in the skeleton alone.
- No contact slips by more than 3 mm.
- All checks still pass, 20 lives with a mind of their own among them. Frog kick keeps at least 90 % of its pace.
- The judge gives no movement less than before, and life at rest more.
- Less than .1 ms a step on this machine.

## 3. Muscle shape in the skin
- Shapes that grow with the bend of the joint and with its work from part 2: calf, front and back of the thigh, seat, forearm at a grip, biceps and triceps, shoulder when the arm lifts, the edge of the shoulder blade, tendons at wrist and back of the hand.
- Volume stays: what gets shorter gets thicker. Up to 8 mm at the calf, 10 at the thigh, 5 at the forearm (est).
- In a suit the same shape is smoother and smaller: about half under 5 mm, a third under 7 mm. Folds open on the stretched side and close on the other.
- Bare skin matters most: the shorty. It is pale and flat now.
- One number a muscle, one weight a corner of the mesh. No new textures (16 is the phone's limit).
- **Done when** a calf can be seen to tighten in a flutter kick at 1.5 m in the shorty, nothing pops, and straps still lie on the body.

## Not wanted
- Hundreds of muscles and a trained controller: heavy on a phone, and a single movement could not be put right by hand.
