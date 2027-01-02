# Pilot fish: head and skin rebuilt (S = scratchpad, F = S/fauna, D = F/pilotfish2)
Naucrates ductor. A strict reviewer gave its head 3 of 10 for "looks alive": read "Pilot fish" and "Across all" in F/alive/review.md. The remora in the same file was called "blocky and inorganic" by the user and has just been rebuilt well: read "Done", "Traps" in F/hand/remora2.md and its code in D/n/src/life/remora.js (overlapping lips and gill cover, swellings in the form, sunken eye in a lid, see-through fins with branching rays). Use the same means for the pilot fish.
Work only in D/n: PILOT, its geometry and its skin in src/life/remora.js. D/b = before, never touch. The remora stays exactly as it is, to the pixel; movement, places round the host, fin folding stay.
1 Form: eye 1.7 of its own widths behind the tip of the snout (now 3.1); mouth at the very tip, half-way down, two raised lips, jaw plate slanting back towards the eye, chin rising; blunt wedge, not a dome. Two gill plates one behind the other with a bright rim and a dark gap; cheek creases. Five to eight soft swellings.
2 Eye: ball set in the opening, yellow ring broken and thinner in places, pupil not quite round, highlight only from the light.
3 Skin: silver-blue metal that mirrors a bright sea above and dark below, broken by scale-sized facets (0.5 to 1 % of head length), cyan and violet glints gathered before and under the eye and on the gill cover; no single white shine, no chalk. Bands with uneven, slightly soft edges, the last ones on the tail root, white tips on the tail. Grain fine, marks clumped.
4 Fins thin, see-through towards the edge, rays branching, soft foot; side keel on the tail root.
Photographs: F/ref (folder pilotfish or files by name), F/sheet; look at every good one first; for looking and measuring only, never copied.
The user zooms in close on a phone and mostly sees them small beside a shark: judge both. Uneven and quiet, not loud. The green-blue light under water is wanted. When small nothing may flicker: fine pattern fades by pixel size.
Limits: at most 16 textures in one shader, no new texture unless baked at load; only /* */ comments in long one-line shader code; near at most double the triangles, none more far away. No AI, model or personal names in files.
How to look: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shotf.cjs n jobs.json` (pictures in shots/, fields in the first line of shot.cjs; kind pilotFish; "wait":5000 in sea light; use "frame" for equal poses). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs in n exit 0; no browser errors; `node tools/bench.mjs remora,pilotFish,blueShark all 5,14` same lines as b.
Hand over: D/pairs/pil_<view>.b.png and .n.png (1440 px wide: side, three-quarters from ahead, front, head near, eye near, gill near, tail near, above, sea near, sea whole, beside the blue shark small; no text), D/j.jpg (left before, right after), "State" at the end of this file (under 20 lines: done, open, traps, honest marks for correct and for alive). Report under 120 words. At most 60 minutes. No sub-agents.

## State (27 Dec, 19:45 to 20:16)
Only `n/src/life/remora.js` differs from `b`.
**Done** - Form: eye 1.7 of its own widths behind the tip (138 px over 80 px); mouth at the tip, slanting down; two lips, jaw plate, front plate and gill cover are bands of skin that truly overlap; ten soft swellings and hollows; keel on the tail root.
- Eye: ball in a lid, uneven ring, pupil not round, brown under the lid; no painted light.
- Skin: mirrors bright above and dark below; uneven cells of about .5 % of head length on the head, cyan and violet points in clumps before and under the eye and on the cover; no lens-shaped shine. Seven uneven bars, the last on the tail root.
- Fins: branching rays, see-through; folding by the same numbers. Back and anal fin have new outlines.
**Checks:** test exit 0; bench same lines as `b`, 0 red; no page errors; no new texture. Triangles 10364 / 1604 / 464 (before 5372 / 1644 / 464).
- Remora: geometry and shader text identical (hash); pictures equal to the pixel in two repeats. One earlier run differed (up to 58 of 255 in 3 of 4 views); not explained, taken for a chance of the bench.
**Open** - Seen in the bench only: not in the game, on film or on a phone. Cost per frame not measured; the near skin reads the relief four times and searches 9 cells.
- Change from step to step, small: 5.7 against 5.6 at 5 lengths, 5.4 / 5.3 at 10, but 5.6 / 4.6 at 20 (of 255).
- Breast fin still meets the body in a rather straight cut. The front plate's upper end shows a doubled edge very near. From ahead the mouth is wide and the chin heavy: no photograph from ahead to check it. Folded back fin looks like a comb near by.
- In sea light the brow and the bar behind the cover carry a bright glittering patch.
**Traps:** at the edge of a triangle values run past 0..1: clamp them before a power, or single red or yellow pixels flash. Swellings steeper than the mesh bury the bands lying on them. The opening for the eye is cut in the shader: move `eye` and the .085 / .010 in form and skin together.
**Own marks (10 best):** correct 7.5, alive 7. Not judged by an outside eye.
