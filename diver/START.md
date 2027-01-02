# The diver: where to start

In progress. The diver is handled like one more animal: a **card** (data), a **form** and **skin** (drawing), a **rig** (body and movement), a **mind** (what it wants), a **maker** for the bench. Here the kit comes on top, and physics that everything else follows from: buoyancy and trim.

## What is here
- `template/`: the current bench for reef animals, runs as it is (`template/index.html?animal=moray`). Take its structure, not a copy of its faults.
  - `src/seascape/animalbench.js`: page, light, water, camera, buttons. An animal hands over `{ rig, mind, view, body, size, at(), step(dt, eye), acts: [[name, what it does, { can, on }]], numbers(): [[value, name]], bones(add), marks(add), living }`.
  - `moraymaker.js`: the shortest example of a maker, with ten behaviour buttons that ask the mind for something instead of playing a fixed movement.
  - `moraymind.js`, `raymind.js`: small state machines: what it wants, how near somebody is, what it does next.
  - `morayrig.js`, `discrig.js`: bodies carried by a few points and sums, no library. `morayrig.js` `frames()` shows how a body keeps its bearing without snapping.
  - `plume.js`, `plumeroof.js`, `breather.js`, `cards/breaths.bin`: a diver's breath as it rises and meets the surface, light enough for a phone.
  - `diver.js`, `touch.js`: the camera as a diver with a body of .07 m: glides along things, never enters them.
- In the main tree: `src/bench/breath.js` the finer breath. Branch `air-study`, folder `air/`: one shared air module for boat, whales and divers.

## The diver itself
- `docs/STUDY.md` the numbers · `docs/STATE.md` where it stands · `index.html` the bench · `tests/physics.test.mjs` and `tests/hoses.test.mjs` the checks
- `src/gas.js`, `body.js`, `kit.js`, `physics.js`: plain sums, no drawing · `look.js` water, sand, line · `figure.js` the diver as seen, with `person.js`, `wear.js`, `gear.js`, `shapes.js`, `hoses.js`, `bcd.js`, `dials.js`, `face.js`, `cloth.js` · `overlay.js` forces and graph · `bench.js` the page
- `cards/body.bin` the body's mesh, `cards/SOURCES.md` where it comes from, `tools/bake_body.py` how it is made
- `src/diverair.js`, `air/`: the air is the workshop's own. Breath: the reef's `plume.js`. Gas from the BCD: the shared module of branch `air-study`. No third kind of bubble.

## Wishes that hold for all work here
Realism first; fake what can be faked, simulate what must be. Closer shows more. Nothing flickers, snaps or repeats. All changes smooth. Movement is judged as strips over time and live, never from one picture. Numbers are checked against a source. The maker does not judge the own work. 30 fps or more on a phone held upright, 60 is the aim.
