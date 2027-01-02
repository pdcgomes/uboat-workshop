# Seascape workshop: agreed design (read with technique.md "Proposed design" and science.md)

**Rule above all others (28 Dec): the closer the diver comes, the more there is to find.** Read closeup.md in this folder before any work on ground, coral, fish or small animals. No surface goes plain or blurred on the way in to 20 cm; every coral, rock and hole is a stage for guests from cards.
A place is a card of numbers. Tools turn the card into maps, meshes and lists; the page only draws them. Every part must serve later places too (cenote, wreck, kelp, ice): no reef words inside general modules.

Folders (plain ES modules, three.js 0.180 from vendor/, WebGL2, no build): work copy reef/work = copy of workshop without .git. New files only in `src/seascape/` (general), `src/seascape/cards/` (JSON per species or place), `tools/seascape/` (node tools and tests), `coral.html`, `ground.html`. Nothing existing is changed.
Pure sums (growth, field, meshing, settling) are plain JavaScript that runs in node and in a worker, no three.js inside. Drawing is apart.
Shared shapes:
- field(x,y,z) -> signed distance in metres, y up, negative inside.
- mesh = { pos: Float32Array, nor: Float32Array (from the field), idx: Uint32Array, ao: Uint8 openness 0..255, uv or along/around: Float32Array, sway: optional pivot + mask }.
- level list = [mesh near, middle, far, farther] with measured error in metres.
- `src/seascape/mesh.js`: surface nets, thinning, openness. ONE file, used by corals and ground. The coral builder writes it; the ground builder uses and extends it.
Seeded random numbers everywhere: the same card and seed give the same result.
Light and water: WATER_GLSL from src/water.js, colours stored as in white light, loss over the whole path sun to thing to eye. Colours as the eye sees them (no correction).
Drawing rules: at most 16 samplers in a fragment shader; only /* */ comments inside long one-line shaders.
Tests on this machine: software drawing, 4 cores shared; commands about a minute; NODE_PATH=/opt/node22/lib/node_modules, playwright launched with ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'].
Public repository later: plain simple English, short sentences, no names of people except authors, no mention of AI or of the owner, no code copied from sources without a free licence.
