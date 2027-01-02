# A real skeleton for every animal (owner, 26 Dec: "we need a better way to design all the organic movements of these animals, rig them, measure deterministically without necessarily having to rely on images … without a skeleton it'll be very difficult to achieve consistent results without playing whack a mole")

Now: 20 joints in a row (skin.js JOINTS, swim.js pose()), bent by a sum of formulas: travelling wave, trailing of the course, sag, tailUp, bendX, fold, headUp, neck, cap, glide, drum, stand ... No limits, stiffness or mass. Flukes are the last joints of the row plus a shader bend; flippers four numbers in uF. Every fault was mended with one more term.

## Wanted
1. **Skeleton per kind, as data**: skull, neck, chest, loin, tail stock, joint of the flukes, two fluke blades, shoulder and flexible blade of each flipper, jaw; sharks and fish: skull, trunk, stalk, tail blade (bends sideways), breast fins, back fin stiff. Each joint: place (from anatomy), range in each direction, stiffness, damping, how much muscle can do. Mass and buoyancy per piece from the body's own outline. Sources: published anatomy and kinematics; estimates are marked.
2. **Movement = muscles + forces, not posture formulas**: a rhythm generator sends a wave of muscle pull down the spine (rate, size, lag by kind; Ijspeert's coupled oscillators or simpler); behaviours only give intentions: head for this place, breathe here, dive so steeply, leap. Water acts on every piece (Lighthill's elongated body: added mass and cross-flow drag), gravity and buoyancy by how much of it is under water, muscles pull within their limits, passive pieces (fluke blades, flipper tips, tail blade) yield to the flow. Published models for articulated swimmers exist (e.g. Tan et al. 2011, Articulated swimming creatures): use them.
   Must stay controllable: the breath comes where and when it is planned, no animal hits the boat, any frame rate, no blow-up. If full forward dynamics cannot be steered reliably, a hybrid is right: the path is planned, the body follows it by joint torques within limits, and the passive parts are truly simulated. Fixed inner step, the same result from the same seed.
3. **Cost**: at most .15 ms per large animal per frame on a phone core; far animals and shoals simpler.
4. **Interface kept**: P and Q for skinning, point(), breath, places for the water patch; behaviours and timings that are right are carried over (hand/rig_lessons.md).

## Test bench, no pictures (S/fauna/rig/bench.mjs, later tools/ in the project)
Every kind x every behaviour x 5 seeds x 3 frame rates (30, 60, 120). Pass or fail with numbers:
- joints within their range; length constant; no part of the hind body still longer than given for the kind; bend runs from head to tail with the lag of the kind;
- speed, acceleration and jerk of every joint under limits; no jump at a change of behaviour;
- beats per second, sweep along the body, stride, Strouhal number, glide share within the published range;
- flukes at a sensible angle to the flow they meet (never bent against it); thrust and drag account for the change of speed;
- in the air: the centre of mass falls with g, turning only as momentum allows; at entry and exit no kick without a force;
- same seed, same run; 30 and 120 frames a second agree within a few cm.
The bench must first FAIL the present animals on the faults the owner found (pilot whale's tail, humpback's leap, white shark standing still) and pass the blue shark where it is right: this proves the bench.
Pictures only for looks.
Order: bench, pilot whale, humpback (with leap and tail dive), then sperm, fin, dolphin, porpoise; sharks; tuna and mackerel last.

## The bench page (owner, 26 Dec: "a separate bench tool where we can specifically work with animal simulations … inspect the skeleton only, fully skinned, graphs showcasing the various parameters in real time … later on to refine the water interaction")
bench.html in the project, its own page and artifact, built from the same modules as the main app (src/life/*), so what is right there is right in the main scene.
Measures live in one file of plain functions, src/life/gauge.js: used by the page's graphs and by the node test (tools/bench.mjs), so that a graph and a test never disagree. Ranges of the real animal come from S/fauna/sheet/<kind>.md as data in src/life/norms.js with source or the word estimate.
New movement (skeleton) is built and judged on the bench first and goes to the main scene when it passes there.
