# Mackerel, compass jellyfish, mauve stinger: shape and skin, one round (S = scratchpad, F = S/fauna, D = F/small14)
Work only in D/n (b = before, never touch): src/life/fish.js (mackerel only; tuna and pilot fish must stay the same to the pixel) and src/life/jelly.js. Looks only, no movement. `node tools/bench.mjs mackerel,compass,pelagia all 5,14` prints the same in b and n.
Read first: F/judge70/review.md, only the sections Mackerel, Mauve stinger, Compass jellyfish (three worst faults each, with sizes); State at the end of F/hand/sea12.md (traps); sheets F/sheet mackerel, mauve, compass; photographs F/ref and F/ref2 with mack, pelagia, comp in the name (F/ref/comp_c1.jpg and pelagia_c6.jpg are broken).
In this order, the smallest change that cures each:
1 Mackerel: tail root passes into the fin, rays on the fin, paler middle; flank a silver mirror (hard bright and dark areas along the body that move with the angle, a little pink and blue), thin dusky smudges under the bars; gill cover edge, silver iris, dark pectoral with rays.
2 Compass: frills cream-yellow, folded in depth, wide at the root and thin at the tip, tears of uneven size, twisted now and then; in the sea straw-yellow with brown marks, still readable at 4 to 5 m; pattern a V on a stem with uneven lengths, open ragged ring on the crown.
3 Mauve stinger: clear rose to yellow-brown bell, four violet folded bands the fullest colour; warts raised (light and shade), of uneven size, sparse on the crown; frill folded like lettuce, edge violet; arms not milky in the sea.
Stronger is not better: in earlier rounds strong versions lost to the old ones in a blind comparison. Compare at the size of a phone, both close and in the sea at 5 m.
How to look: `node shot.cjs n jobs.json` in D (all7.json shows how jobs are written; bench kinds mackerel, compass, pelagia); shotf.cjs takes "frame" for equal poses, use it for pairs. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run; another browser runs beside yours, so allow for slow starts.
Never copy a photograph into the project. At most 16 textures in a shader, no new texture; only /* */ comments inside long one-line shader code; fine pattern fades by pixel size, nothing shimmers; mackerel come in shoals, so hardly more cost per pixel. No AI, model or personal names in files.
Before you hand over: node tools/test.mjs in n (exit 0), no errors in the browser, bench lines the same.
Hand over: D/pairs/<mackerel|compass|mauve>_<view>.b.png and .n.png (5 to 7 views each, two of them in the sea, same pose, no text), D/j.jpg (left before, right after), "State" at the end of this file (under 20 lines: done, open, traps, honest marks of your own). If a change is not better, leave the old one and say so. Report under 120 words. At most 50 minutes. No sub-agents.

## State (27 Dec 2026, only n/src/life/fish.js, mackerel block, and n/src/life/jelly.js changed)
Done
- Mackerel: stock tapers and goes over into the olive of the fin, two small keels; tail fin with fanned rays, paler middle, dusky edges. Flank: long smooth dark and bright reaches set by where the mirror looks (`ry`, `dk`, `hi`), faint pink and blue, broken dusky line under the bars (`sm`); 1.6 times stronger under water. Dark slit under the gill cover, silver iris, darker breast fin with rays.
- Compass: marks are a stem that forks, uneven starts and ends, some join the rim spot, now and then no stem; open ragged ring .15 D. Arms cream-yellow, wide at the root, pinched and turned here and there, lobes and tears of uneven size, no row of teeth. Straw-yellow with brown marks in the sea at 5 m.
- Mauve: bell clear rose to yellow-brown, four violet looped bands, warts lit as small hills in three wider apart sizes, fewer on the crown, a little star-shaped there; arm frill in about 17 folds with violet edge; arms violet in the sea.
- `warm()` in COMMON(K): by daylight under water red is lifted, more with distance (to 6 m); off at night. It is a colour balance, not physics.
Checked: test exit 0, no browser errors, bench marks the same (mackerel fright exits 1 in both, old). Tuna text and shared shader unchanged. Cost, software renderer: shoal 2 m 451/452 ms, 5 m 402/389, flicker the same; one compass 298/294, one mauve 277/260 (cost_j.cjs).
Open
- Mackerel at sea still turquoise on the back; pelvic fin still a white fleck there; small gain at 5 m. Smudges can look like a stain when seen from the front.
- Compass: where an arm turns edge-on the brown line breaks into short dashes very close by; folds under the bell still a pale mass. At 8 m pale straw-green, good.
- Mauve: bands look wispy from the side, a little candy-violet in the studio; at 5 m the arms are fainter than before.
Traps: for jellyfish use shotj.cjs (mk.py, jj.py), mackerel shotk.cjs (jk.py); shot.cjs has no `sq`/`tt`. Compass and mauve b pictures of side, three, arms, edge, sea come from sea12 (same code as b).
My marks (shape / skin): mackerel 7.5 / 8, compass 8 / 8, mauve 7.5 / 7.5.
