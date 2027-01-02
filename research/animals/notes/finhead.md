# Fin whale: head made of flesh, shaped over photographs (S = scratchpad, F = S/fauna, D = F/finhead)
Balaenoptera physalus. The user zooms in close. A strict review gave the head 4.5 of 10 for "alive": read "Fin whale" and "Across all" in F/alive/review.md. Work only in D/n (D/b = before, never touch): src/life/fin.js; shared files only if every other whale stays the same to the pixel. src/life/face.js holds shared parts of the great white (being changed by somebody else: copy a function, do not import). Movement stays.
1 Form over photographs, with the overlay tool `python3 S/overlay/over.py F/ref/fin D/shots D/jobs/over_trace.json D/over` (head of the file explains it; pictures of ours named n_c_<photo>.png; give at least three fixed points; "fixed points off" large = camera wrong, cure that before moving the form; "LOOK" = check that line by eye). Photographs, all in F/ref/fin (index.txt): above_1 (whole outline from straight above), above_2, head_front_1, dorsal_2; head_side_1 is only 250 px wide: a guide. Cure one view and you may spoil another: look at side, three-quarters, ahead, above and below each time. The animals differ: follow what the photographs share.
2 Blowhole: a low mound that swells from both sides, two slits in a V with thick folded lips, a sharp narrow ridge running forward (under 2 % of the head's width) with a hollow on each side. No step, no two sheets.
3 Lips and jaw: broad flat upper jaw, the lower one bowing outward round it (above_1), a lip with thickness, a fold and hollow at the corner of the mouth; no splinter at the tip.
4 Eye: a ball in a socket just above the corner of the mouth, lid folds above and below, wet point only from the light.
5 Colour: right lower jaw white, left dark; the jaw darkens toward its underside; behind the head pale streaks and a ragged chevron drawn along the flow, not clouds, no straight edges. Grooves: spacing varied by 30 %, some joining, running out before the chin, no moire. Shine in broken islands from fine wrinkles, not one lamp spot.
For looking and measuring only: no pixel of a photograph goes into the project, except public-domain ones in F/skinsrc (sources.md) if really needed, source noted.
The green-blue light under water is wanted. When small nothing may flicker.
Limits: at most 16 textures per shader; only /* */ comments in long one-line shader code; triangles near at most +25 %, far none; start-up at most +20 % (skins are baked at load; bakeInSteps in src/life/shark.js shows how to keep it short); no AI, model or personal names in files.
Pictures: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shotf.cjs n jobs.json` (fields: first line of shot.cjs; kind finWhale; "wait":5000 in sea light; "frame" for equal poses). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs exit 0; `node tools/bench.mjs finWhale,humpback all 5,14` same lines as b; no browser errors.
Hand over: D/pairs/<view>.b.png and .n.png, 1440 wide, same poses, no text: side_right, side_left, threequarter, front, above, blowhole, eye, below, sea_near, sea_whole, surface (wet, air light); D/over/<photo>.jpg; D/j.jpg (left before, right after); "State" at the end of this file (under 25 lines, honest marks for correct and alive). Where you are not clearly better, say so. Report under 150 words. At most 80 minutes. No sub-agents.

## State (27 Dec, 22:46 UTC)
Changed: n/src/life/fin.js only. Movement and shared files untouched; no picture data added, no new textures.
- Blowhole: low mound, two slits in a V, rolled lips, narrow ridge with a hollow each side. Worked out in the shader (CROWN), so sharp close up. The step and the two sheets are gone.
- Jaw: upper jaw about 20 % narrower (above_1), lower jaw bows out round it, rounded chin, no splinter. Lip gap follows the lip without scallops, runs out at the corner under the eye.
- Eye: real ball between two lids in a swelling, just above the corner (geometry, near only).
- Colour: left border softer, underside darker, streaks and shoulder band along the flow, grooves uneven and ending before the chin.
Over the photographs (gap, 1/100 of the unit; fixed points off, px):
- above_1 (5.8 px): jaw 3.3, lip 3.3, lip2 1.8, cheek 2.9. The best evidence. The ridge reads 14: its hand line lies beside ours, not cured.
- head_front_1 (2.5 px, but the height of its two shoulder points came from my camera model, so that fit flatters): slits 1.1 and 0.1. The "back" 1.9 lies on our pale band, not on an outline: no proof.
- dorsal_2 (5.3 px): fin 1.6; the back before the fin 6.6, not worked on.
- above_2 (14.4 px, no camera did better than about 15 with plain views): NOT cured; the corner of the mouth is in the water there. A guide only, no form was moved to it. head_side_1 (8.1 px): a guide; jaw 8.3.
Checks: test.mjs exit 0; bench lines same as b (run times cut off before comparing); browser errors 0; triangles near 27,020 (b 24,060, +12 %), middle +9 %, far 1,730 (b 1,738); start of the fin whale alone about 4.4 s (b 11 to 14 s, software drawing); change from picture to picture at a distance no more than b (6 frames, one view).
Not checked: a real phone, wide open mouth beyond half, the light of the other whales by picture (their files are unchanged).
Marks, mine: correct 7, alive 6.5 (before 4.5 by the review; not marked by the same eye).
Not clearly better: sea_whole (hardly any difference), side_left (dark side still flat), below (grooves much as before).
Still weak: a faint ring round the lids very close; the chin from straight ahead has a dark hollow in the middle; shine still broad on the upper jaw in air light; the eye is dark and gives little glance.
To rebuild: w/build.sh makes fin.js from b with w/patch1 to 9.
