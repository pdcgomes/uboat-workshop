# Bluefin tuna and mackerel: body and skin, round 1 (S = scratchpad, F = S/fauna)
Their swimming is done (green on the bench): do not touch step(), wave, stride, the bending in the shader. Work only in F/fish9/n (b = before, never touch). Only src/life/fish.js, and geo.js/skin.js only by adding, never by changing what others use.
References: F/ref/tuna, F/ref/mackerel, F/ref2 (names with tuna, mack), F/ref/bluefin_a.jpg, F/sheet/tuna.md and mackerel.md (numbers with sources). LOOK at the photographs first; numbers from the sheets beat your memory. Never copy a photograph into the project. An earlier untested attempt at a mirror skin and what was learned from it: F/hand/fish_mackerel_skin_untested.js, F/hand/fish.md (section "Body and skin"). Read these two before you start.
Wanted, most visible first:
Tuna (marks 7 shape, 5 skin): 1 eye far too small, no mouth line, no edge of the gill cover: put them in, by the sheet. 2 flank a soft mirror: dark metallic blue back with a sharp but not ruled border, silver flank and belly with faint pale bands and rows of spots, takes the colour of the water beside it, light glides along it as the fish banks. 3 finlets smaller, yellow with dark edge, not glowing. 4 keels at the tail root, breast fin in its groove.
Mackerel (5.5 shape, 3.5 skin): 1 flank silver, a mirror of upright platelets that flashes when a fish rolls; so a shoal glitters now here, now there. 2 fins folded away, not standing up like teeth; finlets tiny. 3 belly a little too deep. 4 no two alike: size, stripes, tone. 5 dark wavy stripes only over the upper third, no spots in rows.
Rules: at most 16 textures in a shader; only /* */ comments inside long one-line shader code; shader cost about as before (420 mackerel): measure frame time b against n with the same view. No shimmering at a distance: fine pattern fades by pixel size. No AI, model or personal names in files.
How to look: shot.cjs with jobs.json (both from the remora round: `node shot.cjs n jobs.json`; adapt kind, act and cameras; folders b and n are beside it). export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run. Views for both kinds: side, three-quarter front, head close, from below, from above, at sea near and at 10 m, the shoal at sea twice 20 frames apart.
Check before you hand over: node tools/test.mjs (exit 0); node tools/bench.mjs mackerel,bluefin all 5,14 gives the same marks for b and n.
Hand over: F/fish9/pairs/<view>.b.png and .n.png (no text in the pictures), j.jpg (left before, right after), "State after round 1" at the end of this file (under 25 lines: done, open, traps, honest marks of your own). Report under 120 words. At most 60 minutes. No sub-agents.

## State after round 1 (only n/src/life/fish.js changed; step() identical to b)
Done, tuna: larger ringed eye, mouth line with the plate of the upper jaw, nostril, two gill cover edges; ragged border, blue-black back; soft mirror; faint bands and rows of spots; 9 + 8 small finlets, yellow with dark edge; black keels and tail root; breast fin longer with its hollow. Not in the order, from the sheet: first dorsal folded, sickle fins lower, tail span .34.
Done, mackerel: mirror of upright platelets, flash strength of its own; first dorsal folded, second dorsal, anal and finlets low; belly 8 % shallower; larger eye; bars on the upper third only; girth, bar count, waviness, tone differ by fish.
Also: in b half of all fin blades (lower and right ones) were inside out; blade() turns them.
How: FRAG lights the skin with lifeLight, then lays its own mirror over it under water. Skin text sets sil (how much), mt (tint), plate (how upright), tl (scales), fl (flash). vR = the fish's side, bent and rolled; for mackerel tilted a little per fish and rocked with the stroke.
Checked: test.mjs exit 0. Bench marks the same for b and n, but bench.mjs exits 1 in BOTH: 2 red marks that were there before (mackerel fright: tail blade 43/40 deg; tuna free: Strouhal .18/.25). The order calls the swimming green: it is not, for seeds 5,14.
Cost, 420 mackerel without the sea, software renderer: 2 m 292 -> 305 ms, 5 m 265 -> 276 ms (+4 %). No new texture. Not measured on a phone. Frame-to-frame change at 10 m as before (1.70 / 1.68).
Open:
- Tuna in a steep bank not filmed: that the light glides along it is seen only in the cruising school.
- Mackerel LENGTH range not widened (it belongs to step()); only girth differs.
- At sea most mackerel off the flash are dark, darker than in b near the bottom of the shoal; the back between the bars still a little turquoise in the bench's sea.
- Studio: tuna bands a bit stark, flank more satin than metal (the grey room gives a mirror nothing to show). Tuna gill edge still looks drawn from close by.
- Mackerel breast fin nearly invisible; pelvic fins of the tuna catch the sun.
Traps: raising plate makes the flank one flat tone, lowering it kills the shoal's flash: tune per kind. sea.cjs (school at sea), cost.cjs (cost, flicker), sheet.py are in fish9; tmp/ is scrap.
Own marks: tuna shape 7.5, skin 7; mackerel shape 7, skin 6.5.
