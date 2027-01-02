# Training an animal to move by itself

How the great white and the tiger shark learned to bite, written down so that the next animal starts from here and not from nothing.
Why it is done this way: [`research/animals/TRAINING.md`](../../research/animals/TRAINING.md). The layers all animals share: [`research/animals/FRAMEWORK.md`](../../research/animals/FRAMEWORK.md).
**Add to this file whenever a new animal teaches something.** The list of tricks at the end is the most valuable part.

## The idea in five lines

1. The animal is a real body: pieces with weight, joints with limits, muscles with limited force, water that pushes back.
2. A small network (1380 numbers) feels what the animal feels and orders its muscles, thirty times a second. It can never set a pose, a place or a speed.
3. It plays thousands of short meetings without pictures, each one different. Changes that did better are kept.
4. What counts as better comes from films, photographs and papers, written as ranges, never as one film to be copied.
5. The same files run in the trainer and in the page. What was learned is one file of numbers.

A learner uses every fault of its world. **So the body comes first.** A weak body cannot be trained into a strong one, and a wrong one teaches wrong habits.

## The order of work

| Step | What | Done when |
|---|---|---|
| 1. Look | Films frame by frame, photographs, papers. Times, angles, speeds, beats a second; what moves first, what follows; what it never does | A sheet in `research/animals/sheets/`, each number with its source or the word estimate |
| 2. Body | A card of numbers, measured on the drawn form (`src/life/rig/fromform.js`). Weight against a published weight | It cruises, glides, turns, sprints and sinks or floats as the sheet says, **steered by plain rules, before any training** |
| 3. Open loop | Send the muscles a simple hand-made order (a swing, a full bend, all-out effort) and measure what the body can do at most | The body can reach the numbers of the sheet. If not: mend the body, do not train |
| 4. Border | What it feels (`feel`) and what it may order (`ask`): `src/life/rig/border.js`, `learner.js` | Every order works through a muscle; everything it needs to decide can be felt |
| 5. Situations | `tries.js`: distance, angle, speed, size, tiredness, temper, all drawn by chance and widened as it learns | The same seed gives the same meeting to the last digit |
| 6. Score | `score.js`, aims per kind in `goals.js` | Each part has a slope from where the animal is now to where it should be |
| 7. Train | `train.mjs`, one step at a time, each from the last one's best | Level on situations it never learned from |
| 8. Judge by number | `judge.mjs`: learner against plain rules on the same unseen meetings | Clearly better, not by chance |
| 9. Look at it | A strip of pictures **with its skin on**, beside the film. Then a judge who did not make it | The judge, then the owner on the phone |

Steps 7 to 9 go round several times. Most rounds end with a change to the body or the score, not with more training.

## Commands

`SHARK=tigerShark` in front chooses the kind (an entry of `goals.js`); without it the great white.

```
node tools/trainer/train.mjs --run NAME --steps 2,3 --minutes 25 --workers 3 --from START.json
node tools/trainer/judge.mjs runs/NAME/best.json 2,3 50 -v     every part of the score
node tools/trainer/look.mjs 3 17 runs/NAME/best.json           one meeting in numbers
node tools/trainer/look.mjs 3 all runs/NAME/best.json          the worst of everything over 40 meetings: finds tricks
node tools/trainer/export.mjs runs/NAME/best.json src/life/rig/learnt_NAME.js
```

About 600 simulated seconds a second on three cores. A first useful result takes 10 to 30 minutes, a good one some hours in several rounds. No graphics card, no library.
`--sigma .04 --rate .015` to begin with; `.03` and `.008` to refine something that must not be lost.

## Parts

| File | Shared or per kind |
|---|---|
| `src/life/rig/tree.js` | Shared. Bodies of any shape in water: pieces, joints, muscles, fins as wings |
| `src/life/rig/drive.js` | Shared by all that beat a tail **sideways** (sharks, fish) |
| `src/life/rig/rig.js` | The whales: a tail that beats up and down. Older, not yet trained |
| `src/life/rig/grip.js` | Shared. Teeth in flesh: hold, cut, tear |
| `src/life/rig/border.js`, `learner.js` | Shared. Written for a shark's eight orders; a body with other limbs needs its own list of feelings and orders, and the net's sizes taken from that list |
| `src/life/rig/cards.js`, `goals.js`, `learnt_*.js` | Per kind: numbers only |
| `src/life/rig/hunter.js` | Runs a learned animal in the page |

No kind is named in a shared file, and nothing is copied (`node test/shared.mjs`, `node test/copies.mjs`).

## Several things to learn

- **One thing after the other**: swim, aim, catch, hold. Mixing them early wears down what was there.
- **A new skill must not harm an old one.** If the old one is approved, give the new skill weights of its own, used only in its own situation.
- **Something rhythmic (a shake, a flipper beat, a zigzag) is hardly ever found by chance.** Search a dozen numbers of a simple rhythm first, let the net learn to copy that, then train on from there.
- **Character is given, not learned**: pace, eagerness and patience are inputs. The same net is calm or furious.

## Two animals in one water

For a hunt each side is trained first against a simple stand-in of the other, which has only its measured pace, turning circle and reaction time.
Then the real ones meet: train one while the other stays as it is, then the other way round. Keep some older opponents in the mix, or they only learn to beat each other's last habit.
Aim for **outcomes as measured in the wild** (how often it catches, after how long, when it gives up), not for a winner. A hunter that always catches is as wrong as one that never does.
Push and pull between the two bodies go through `grip.js` and act on both.

## Tricks they found, and what stopped them

| What it did | Why | What helped |
|---|---|---|
| Creeped up to everything | Effort cost more than time won | Pay for arriving quickly |
| Lay on its side and steered with its fins | Leaning was nearly free | Cost for lean, from a smaller angle |
| Clenched its jaws all the time | Nobody had said not to | Cost for a muscle held for nothing |
| Kept its mouth shut when it met the prey | A cost was due only after a bite, so it did not bite | Pay for the good ending; never fine what follows the thing you want |
| Kept its head up for two seconds after a bite | It could not feel that it had bitten | A new feeling, not a new fine |
| Got no better for hours | The score was flat where it stood | A slope that reaches to where it is now |
| Got no better for hours, a second time | The body or the mouth could not do it at all | Open loop test (step 3) |
| Tore meat off by sliding over its edge | A fault in the model of the mouth | Mend the world |
| The prey flew off to infinity | Light thing, stiff spring, braking taken too early | `late: true`; free the teeth before the prey is taken away |
| Looked mechanical although every number was right | Too quick, no weight | Slower muscles (`rise`), pay for gliding, let the trunk follow the head |
| Fell to pieces late in a session | It had never trained tired | Begin some tries tired; let it rest between meetings |
