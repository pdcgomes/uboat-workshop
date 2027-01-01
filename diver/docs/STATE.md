# The diver: where it stands (1 January)

All in progress. Steps 1 to 3 of the order of work are there: study, physics, bench with a simple figure.

**To see it:** serve `diver/` and open `index.html` (`?bare`: no buttons, moved by hand with `__go(seconds)`, `__shot({ a, e, d })`). Checks: `node diver/tests/physics.test.mjs`, 72 of 72 pass.

**How it hangs together**
- `src/physics.js` `Diver`: every 1/120 s the parts are added up (`build`), the gas finds its level in the BCD (`level`), and weight, lift, drag, sand and the small force of fins and hands move the body. `weigh()`, `rightLead()`, `place()` are questions to the same sum. Swapping a card: change `d.set`, call `d.kit()`.
- `src/diverair.js`: the air is the workshop's own. A breath is one of the packed ones of `plume.js`, chosen by its litres and scaled to fit; gas from valves is the shared `Air` module. Both are drawn by the breath's skin. What the physics gives is what leaves; the packed breath is scaled by .78 to 1.22 at most, so very small or very large breaths look a little off in amount.
- `src/figure.js`: plain volumes, set each picture from joints, chest, cells of the BCD, lead. 36 000 triangles.

**Wrong or missing**
- Never run on the phone yet: pace unknown. The page shows its fps and makes the picture coarser when it falls under 45.
- Knees and arms do little for the trim (about 1 Nm), because legs in neoprene with these fins weigh next to nothing in water; most of the holding is the force of fins and hands, which is not yet seen as a movement.
- Without help a diver tips over far (60 to 80 degrees) with the lead anywhere: mass and lift are only 1 cm apart. The direction is right, how fast and how far is not checked against anything.
- At the surface with a full wing the body lies over, with 30 to 45 Nm of wasted work. Not checked against a real one.
- Estimated, not measured: mass of the 12 L aluminium cylinder, inflator and valve rates, drag, masses of second stage and gauge. Segment tables are from memory. See STUDY.md.
- The figure is simple: no face, no dials, straight arms of a doll, hoses pass through the arm in some postures, the jacket swells only a little to the eye.
- The sand is flat; landing stirs nothing up. Mixes change only the weight of the gas.

**Next:** step 4, body, suit and kit in full detail, from Saturday 2 January 09:00 UTC.
