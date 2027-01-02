# Mackerel, mauve stinger, compass jellyfish: next round (S = scratchpad, F = S/fauna, D = F/sea12)
Read the parts on these three in F/judge68/review.md (blind review; present state = "streaks", "small spots", "small blotches") and the states at the end of F/hand/fish9.md and F/hand/jelly9.md. Work only in D/n (b = before, never touch): src/life/fish.js (mackerel only; tuna untouched) and src/life/jelly.js. Skin and shape only: movement untouched. Edit the files by hand, not by the old scripts.
Faults, most visible first; the smallest change that cures each:
1 Mackerel eye: a flat target of rings. Silver-yellow iris with a dark upper edge, large pupil, a wet highlight, a clear lid. Gill cover and mouth: soft plate with a second low fold instead of a pen line.
2 Mackerel border between green and white too hard: fade through silver-blue over about 15 % of the depth; ends of the bars taper, no crumbs. Breast fin a grey triangle, 11 to 12 % of the length; second dorsal and anal fins thin, with rays, not black lumps.
3 Mauve stinger: warts are even crimson polka dots. Irregular, two or three sizes, longish, brownish pink to violet, softer; none star or cross shaped, none cut off straight. Gonads: cloudy violet-pink folds with soft edges, half the contrast. A light violet-pink tint in bell and arms.
4 Compass jellyfish: mouth arms like glass splinters: dense creamy frills folded like a curtain, thickest in the upper third, four ribs at the root. Stripes thin out and fade towards the crown, spot on the crown about 8 % of the bell. Tentacles start tapered in the notches between the lobes, no square white stubs.
How to look (in D, pictures in shots/): mackerel `node shot_fish.cjs n j_m.json`; jellyfish `node shot.cjs n t.json`; jellyfish: `python3 mk.py cm side three below squeezed edge arms sea` writes t.json. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run.
Look at photographs first (F/ref*: mackerel, pelagia, comp; comp_c1 and pelagia_c6 are broken), never copy one into the project. At most 16 textures; only /* */ comments in long one-line shader code; fine pattern fades by pixel size; no AI, model or personal names in files. A whole shoal and swarm are drawn at once: cost not more than 5 % up.
Check: node tools/test.mjs exit 0; node tools/bench.mjs <mackerel|pelagia|compass> all 5,14 the same marks in b and n.
Hand over: D/pairs/<mackerel|mauve|compass>_<view>.b.png and .n.png (all views above, no text, b and n taken the same way), D/j.jpg (left before, right after), "State after this round" at the end of THIS file (under 20 lines: done, open, traps, honest marks). Report under 120 words. At most 60 minutes. No sub-agents.

## State after this round (27 Dec 16:31 UTC; only n/src/life/fish.js, mackerel part, and jelly.js changed)
Done
- Mackerel: silver-yellow iris dark above, larger pupil, window of light, clear lid. Gill cover, second fold, mouth and eyeball are relief (`hg`, lifeBump) with soft shade. Green fades through silver-blue (`bl`), bars run out to a point (`tp`), head cap clouded, faint scales close by. Breast fin a grey triangle .12 L flat on the flank; second dorsal and anal thin, grey, with rays (new part 9).
- Mauve: warts long, leaning, three sizes, brownish pink to violet, soft, none cut by cell or lobe; gonads clouds from the soft copy of the noise; violet tint; arm frill narrower on one side, no shards.
- Compass: arms cream, folds shaded (`vF`), widest in the upper third, rib firm at the root, edge scalloped by sines; marks thin out and fade to the crown, crown spot small with a paler middle; tentacles start pointed.
Checked: test exit 0. Bench marks the same in b and n; mackerel exits 1 in BOTH (fright, tail blade 43/40 deg, old). Night still dark. No new texture.
Cost (software renderer, ms b / n): 420 mackerel at 2 m 356/367, at 5 m 293/290; compass side 114/112, three 197/201, edge 323/328; mauve 89/86, 147/140, 291/296. Noise about 3 %. Not measured on a real card, nor a full swarm of jellyfish. Flicker of the shoal at 10 m as before.
Open
- Compass, very close: a few folds seen edge-on still look like thin blades; from below the arms' upper third is one pale mass.
- Mauve at sea: warts pale, less contrast than in b. Mackerel at sea still turquoise; fins cannot be see-through (opaque material), only paler.
- Second dorsal looks a little striped close by. Tentacles not longer than the arms (length belongs to the movement).
- The flash of the mauve stinger was not looked at again; its code is untouched.
Traps: mackerel `m_*` and mauve `m_*` overwrite each other in shots/: use j_k.json (`k_*`) for the mackerel. In the head branch (`s<.25`) take no slopes (fwidth, ln): use `ew`. Noise thresholds at the arm's edge give crumbs. cost.cjs: cost and flicker of the shoal.
My marks (shape / skin): mackerel 7.5 / 7.5, mauve 7.5 / 7.5, compass 8 / 7.5.
