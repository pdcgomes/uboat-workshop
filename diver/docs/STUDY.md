# The diver: a study

In progress. What the sums stand on, what the body and kit are made of, how it moves, what the phone can carry. **M** measured or published, **E** estimated here. Makers' pages were out of reach from the workshop, so their figures come from dealers, tables and search extracts.

## 1. Numbers

| What | Value | | From |
|---|---|---|---|
| Sea water, fresh water | 1.025, 1.000 kg/L | M | |
| Air in a cylinder | 1 to 3 % less than Boyle says at 200 bar; Z = 1 - .000303 p + .00000233 p² | M, fit | tables for air at 300 K |
| S80 cylinder | 11.1 L, 207 bar, 14.3 kg bare, 2192 L of air, +1.7 kg empty, -0.7 to -1.1 full, 184 × 660 mm | M | [1] [2] |
| True 12 L aluminium | 12.0 L, 200 bar, 15.3 kg bare, 203 mm, +1.7 empty, -1.1 full | E | between S80 and S100 of [2]. That 12 L aluminium exists: [2]. No maker's sheet found yet |
| Steel 12 L | 14.1 kg bare, 232 bar, 171 mm | M | [2] and dealers |
| Neoprene foam | 70 % of its volume left at 10 m, 40 % at 60 m, 35 % at 100 m | M | [3] |
| 6 mm suit | about 10 L; loses about 3 kg of lift at 10 m, 6 kg at 60 m | M | [3] |
| Fins (RK3, large) | 1.19 kg each, just about even in water | M | [4] |
| Dive computer (Perdix 2) | 81 × 71 × 38 mm, 190 g, 2.2 inch, 320 × 240 | M | [5] |
| First stage (MK25) | 572 g, about 9.5 bar over the water | M | [6] |
| Second stage, octopus, hoses, gauge, mask | 220, 220, 550, 450, 200 g | E | |
| Jacket BCD | 3.0 kg, lift 13 to 18 kg by size | M | [8] |
| Steel plate, harness, wing | 2.7 + .9 + 1.3 kg, lift 18 kg | E | usual shop figures |
| Inflator | 1.6 bar litres a second | E | EN 1809 asks tests, its figures were not readable |
| Over-pressure valve | opens at .14 bar over the water | E | usual 1.5 to 2 psi |
| Dump valve | .6 cm² of free hole | E | gives 1 to 2.5 L a second |
| Lungs, man of 1.80 m, 35 years | total 7.3 L, left after breathing out 1.9 L, at rest 3.4 L | M | formulas of Quanjer 1993 |
| Breath of a calm diver | 1.4 L, 7 to 8 a minute, 10 to 12 L a minute | M, E | rhythm from the workshop's own `breather.js` |
| Body without lung air | 1.061 kg/L at 17 % fat | M | Siri 1961 |
| At rest in sea water | 69 % of 98 men float; in fresh water 7 % | M | [7] |
| Segments | shares of mass, centres: de Leva 1996; densities: Dempster 1955 | M | typed from memory of the tables, to be compared with the papers |
| Lead, 80 kg diver, S80 | 3 mm 5 %, 5 mm 10 %, 7 mm 10 % + 1.5 to 3 kg; fresh water 1.8 to 3.2 kg less | M | [9] |
| Runaway ascent | 34 m/min logged from 4.7 m; about 110 told from 27 m | M, told | [10] |
| Drag number across a limb, along the body | 1.0 to 1.15, .8 | M, E | swimmers along the flow .7 to .8 [11] |

**What the sums say.** 80 kg, 1.80 m, 5 mm one piece, S80, jacket: 8.5 kg of lead in the sea. The rule says 8. The open question is how full the lungs are at rest: one litre there is one kilogram. With a steel plate it is about 3.3 kg less. All checks: `node diver/tests/physics.test.mjs`.

## 2. Parts

Frame on the body: x to the head, y to the back, z to the right hand, zero between the hips.

| Part | Mass kg | Volume L | Place (x, y, z) m |
|---|---|---|---|
| Body, 16 segments | 80 | 75.4 without lung air | joints of the posture |
| Lungs | gas only | 1.9 to 7.3 | .41, .00, 0 |
| Suit 5 mm | 2.4 | 9.3 at the surface, 6.5 at 10 m | shared over trunk, arms, legs |
| Hood, gloves, boots | 1.2 | .7 + foam 1.7 | head, hands, feet |
| Cylinder 12 L with valve | 16.1 + 2.8 gas | 17.8 | .21, .29, 0 |
| Plate, harness, wing | 4.9 | 2.0 | .24, .05 to .18, 0 |
| or jacket | 3.2 | 3.3 | .22, .08, 0 |
| Gas in the BCD | its own | 0 to 18 | 16 or 18 cells; the highest fill first |
| First stage, seconds, hoses, gauge | 2.0 | .8 | neck, mouth, chest, left hip |
| Mask, computer | .4 | .4 | face, left wrist |
| Fins | 2.4 | 2.4 | behind the toes |
| Lead | as set | mass / 11.34 | belt, pockets, shoulders, or split |

Weight pulls at the middle of the mass, lift pushes at the middle of the volume. They are only about 1 cm apart. That is why trim is delicate: 1 kg moved from belt to shoulders tips a diver who does nothing.

## 3. How it moves

- **The sum first.** 120 steps a second. Six free directions, water carried along (more across than along the body), drag on each limb, friction on the sand. Rise, sink, pitch and roll come out of it.
- **Gas in the BCD** has one lower level, as in a real bladder. Gas leaves at a valve only if the valve is above that level; the height between them drives the flow.
- **Lungs** take from the cylinder and give to the water. Airway open: volume follows the chest. Held: the gas grows and shrinks with depth.
- **Trim by posture.** To level out, the diver bends or stretches the knees and moves the arms, inside the limits of the joints; fins and hands add at most 45 Nm. The effort is shown: good trim costs little.
- **Later, body (step 4):** skeleton of 24 joints driven by the same posture angles; fins as 3 hinged plates whose bend comes from the load; hoses as chains of 8 points between fixed ends; the bladder's look from how full each cell is.
- **Later, strokes (step 5):** frog kick, back kick and turn as paths of hip, knee and ankle; thrust from the fin's own drag and lift, so a poor stroke gives little way.

## 4. Levels of detail and budget

| Level | Seen from | Triangles | Joints | Hoses, straps |
|---|---|---|---|---|
| Near | under 2.5 m | 45 000 | all, fingers | full |
| Middle | to 8 m | 12 000 | 24 | tubes of 5 sides |
| Far | to 25 m | 2 500 | 12 | none |
| Dot | beyond | 200 | posture baked | none |

One diver on the phone: under 4 ms for drawing, .1 ms for the sums (measured here: 120 steps cost 2 to 3 ms, so .04 ms a picture). One skin texture 2048, one for the kit 2048, both with normals: 4 textures of the 16. The dials' faces are drawn to one small canvas at most 4 times a second. Several divers: one near, two middle, others far.

## 5. Open

- A maker's sheet for the 12 L aluminium cylinder; masses of second stage and gauge; EN 1809 flow figures.
- The suit gives way at once; real foam lags some minutes and grows tired over years.
- Temperature of the gas is constant: no cooling while filling or emptying.
- Lungs under water sit a little lower than on land; not yet in the sum.

## Sources

1. S80 data at dealers: [dipndive.com](https://dipndive.com/products/xs-scuba-luxfer-gas-aluminum-cylinder), [scuba.com](https://www.scuba.com/p-cylscst/cyl-tec-s80-aluminum-scuba-tank)
2. Table of cylinders: [Diving cylinder](https://en.wikipedia.org/wiki/Diving_cylinder)
3. Foam under pressure: [Wetsuit](https://en.wikipedia.org/wiki/Wetsuit), section on buoyancy
4. Fins: [bluewaterphotostore.com](https://www.bluewaterphotostore.com/apeks-rk3-dive-fins/), [scuba.com](https://www.scuba.com/p-apxfrk3gylr/apeks-rk3-fins-large-dark-grey)
5. Computer: [divegearaustralia.com.au](https://divegearaustralia.com.au/product/shearwater-perdix-2-dive-computer)
6. First stage: [scuba.com](https://www.scuba.com/p-scpm25ed/scubapro-mark-25-evo-din-first-stage-only)
7. Human body buoyancy, a study of 98 men: [pubmed 617991](https://pubmed.ncbi.nlm.nih.gov/617991/)
8. Jackets: [scuba.com](https://www.scuba.com/p-scplbc/scubapro-level-bcd)
9. Weighting: [blog.padi.com](https://blog.padi.com/diving-overweighted/), [dan.org](https://dan.org/?p=22437), [scubadiving.com](https://www.scubadiving.com/training/basic-skills/buoyancy-calculator-how-figure-out-how-much-lead-you-need)
10. Ascents: [dan.org](https://dan.org/?p=1577), [scubadiving.com](https://www.scubadiving.com/shot-to-surface-lessons-for-life)
11. Swimmers' drag: [PMC9630912](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9630912/)
