# Mauve stinger and compass jellyfish: body and skin, round 1 (S = scratchpad, F = S/fauna)
Their swimming is done (pulse, chain threads): do not touch the timing, the chain physics or the paths. Work only in F/jelly9/n (b = before, never touch). Only src/life/jelly.js, and geo.js/skin.js only by adding, never by changing what others use.
References: F/ref/compass, F/ref2 (comp_*, compass_b, pelagia_*), F/sheet/compass.md and mauve.md (numbers with sources). LOOK at the photographs first; numbers from the sheets beat your memory. Never copy a photograph into the project. F/hand/fish.md has a few lines on how the jellies are built.
Wanted, most visible first:
Compass (marks 5 shape, 4 skin): 1 it is an opaque teal ball: should be a clear, milky cream dome, see-through, brighter where the light passes along the wall (rim), with 16 brown V marks meeting at a brown spot on the crown, 32 brown lobes at the edge. 2 its four mouth arms look like a fish skeleton: should be soft, long, ruffled curtains, thin as cloth, overlapping, frayed at the edge. 3 24 fine tentacles.
Mauve stinger (6 and 6): 1 mouth arms are beaded threads: should be four thick frilled ribbons, longer than the bell. 2 see-through pink to mauve bell with a bright rim, warts as small darker dots that catch light, stomach and gonads showing through as a warmer cross. 3 eight thin tentacles.
Light under water: they glow because light goes through them; from below against the bright surface they are darker with a luminous edge. No additive glow that would show at night: at night (check) they must be dark, but for the mauve stinger's short blue-green flash if it is already there.
Transparency: sorting of inner and outer wall must not flicker while it turns; no hard cut where arms go through the bell.
Rules: at most 16 textures in a shader; only /* */ comments inside long one-line shader code; cost about as before: measure frame time b against n with the same view. No AI, model or personal names in files.
How to look: shot.cjs with jobs.json (from the remora round: `node shot.cjs n jobs.json`; adapt kind (exact names: FAMILY in src/bench/source.js), act pulse and cameras; b and n are beside it). export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run. Views for both: side, three-quarter from above, from below against the light, edge close, arms close, at sea near and at 8 m, squeezed and open.
Check before you hand over: node tools/test.mjs (exit 0); node tools/bench.mjs all pulse 5,14 gives the same marks for b and n.
Hand over: F/jelly9/pairs/<view>.b.png and .n.png (no text in the pictures), j.jpg (left before, right after), "State after round 1" at the end of this file (under 25 lines: done, open, traps, honest marks of your own). Report under 120 words. At most 60 minutes. No sub-agents.

## State after round 1 (27 Dec 15:35 UTC; only n/src/life/jelly.js changed)
Done
- Light: `glow()` now sun + sky + side light, all from the scene's own light, dim after dark (`uScatter.g`). The teal came from a fixed blue-green constant, which also made them glow at night. What varies slowly (sun, sky, fog) is worked out per point in `LIT`.
- Bell: two meshes from one set of points, `bellBack` (walls seen from within, before threads and arms) and `bell` (walls seen from without, after them). Order fixed, no flicker: 14 views .5 degrees apart, change even (1.48-1.50 compass, 1.41-1.44 mauve). Lobes are cut per pixel (`lap`), round close by.
- Compass: 16 stems forking to V marks, uneven, about 60 % filled; crown spot; 32 blotched lobes; fine dots; cream folds; bell taller (`open` 1.36, `flat` 1.3). Mauve: warts in rows (stars on the crown, dashes at the edge), four folded gonads and a faint stomach cross; `open` 1.47.
- Arms: rib and two frills (`fold()`); compass dark middle line, pleats, frayed; mauve warted rib, clear frill. Tentacles plain, thinner, 24 and 8.
- Checked: test exit 0; bench pulse 5,14 same marks (8 green, 0 red); night dark, mauve flash still there.
Cost (software renderer, ms a picture, b / n): compass side 91/98, three-quarter 167/180; mauve 65/78, 115/131. In the whole sea, an earlier state of n: 1914/1913, 1411/1437. Filling the picture (edge close): about 200 / 270-300.
Open
- Close-up cost above; not measured on a real graphics card, nor with a full swarm.
- From some sides the compass fringe still has pointed teeth; a few mauve warts at the lobes are cut straight.
- In the bench the mauve stinger has NO arms or threads: the eye stands 26 m off, threads stop at 260 R (13 m). Not mine to change (source.js); shot.cjs moves the eye. With many animals the near walls of one can lie over the arms of a nearer one.
- `open`/`flat` move the rim, so tentacle ROOTS sit a little lower and further in; arms, chains, timing and paths untouched.
Traps: `n/src/life/jelly.js` was made by ed.py from b: edit the file itself from now on, do not run ed.py again. Hash only whole numbers (`sd`), a varying seed speckles. Mauve pictures: stay over .4 m off (near fade), use a long lens.
Pictures: shot.cjs + mk.py (bench), sea.cjs + s_c.json / s_m.json (real sea, Q=high). j.jpg: left compass, right mauve, each before | after.
My marks: compass shape 7.5, skin 8; mauve shape 7.5, skin 7.5.
