# Birds, round 4: shape and skin of fulmar, great shearwater, storm petrel (S = scratchpad, F = S/fauna, B = F/birds)
Read F/hand/birds.md first: what is there, targets measured on photographs (points 1 to 6), scripts, traps. Work only in F/birds10/n (it already holds the untested round 3 of birds.js); F/birds10/b is the state before, never touch it. Only src/life/birds.js and bird_geo.js. Copy the studio page and scripts you need from B into F/birds10 and change their paths.
Marks now (out of 10): fulmar shape 4, skin 4; shearwater 3.5, 3.5; storm petrel 4, 3.5. Goal of this round: 7 each. What the viewers said:
- Fulmar: body a spindle, should be a short barrel; bill too long; wing tapers too much; too brown (cool grey); pale wing patches too bright; dusky flight feathers below.
- Shearwater: wing curved like a scythe (should be straight and stiff, nearly straight front edge, pointed tip); tail a stub; outer third of the underwing dark; dark cap, white collar, white rump band.
- Petrel: judged under old rules only: short round wings, sooty brown, white rump, white bar under the wing; feathers readable close up, no plastic.
Order of work: 1 outline of each bird against its photograph (outline.py and by eye, same view side by side), 2 colours and pattern, 3 feathers close up (soft edges of coverts, separate primaries at the tip, slight gaps), 4 shader cost at most 8 % above prev71 (see point 6; compare b and n). Flight is not to be changed (points 7 and 8 come later).
References: F/ref*, names with fulmar, shear, petrel (look only, never copied into the project). Judge your own pictures only beside a photograph.
Rules: at most 16 textures in a shader; only /* */ comments in long one-line shader code; no AI, model or personal names in files. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s.
Views per bird: below and above with level wings, side, three-quarter front, head close, wing tip close, one at 15 m against sky and one against the sea.
Check: node tools/test.mjs exit 0.
Hand over: F/birds10/pairs/<bird>_<view>.b.png and .n.png (no text in the pictures), j.jpg (left before, right after), "State after round 4" at the end of THIS file (under 25 lines: done, open, traps, honest marks). Report under 120 words. At most 75 minutes. No sub-agents.

## State after round 4 (D = F/birds10)
Done, only D/n/src/life/birds.js and bird_geo.js; tools/test.mjs exit 0; no shader errors in studio or app.
- Outline: fuller bodies, rear body runs into the tail, fulmar with sloping forehead and smaller eye, petrel hand less swept with a round tip.
- Feathers: plume() draws overlapping rows (coverts, back) in place of scales(); primaries start inboard of the wrist and end apart at the tip.
- Colours: fulmar cool grey, wash on the primaries, dark hand and rear edge below; shearwater cap, collar, rump band, dark outer third and
  rear band below; petrel sooty, white rump, white underwing bar.
- One noise look-up instead of two; top and underside of the wing in separate branches.
Cost, bird alone in the studio (cost.cjs, ms, prev71 -> now, noisy, other browsers running). Fulmar: 2.5 m 17 -> 13, above 22 -> 22,
  below 31 -> 26, wing tip close 30 -> 33 (+12 %, OVER the 8 %). Petrel tip 14.5 -> 36 (before this round 38; cause not looked into).
  The app's frame time was NOT measured.
Open
- Fulmar chord is still narrower than the photograph (.30 .28 .26 .22 .15): run outline.py on pics/n/fulmar/below.png.
- Petrel with folded wings: a grey scrap of the upper sheet shows through the underwing (was there before, out/pat2.jpg).
- Shearwater tail still short; collar edge streaky; dark bars under its wing too regular. White bellies look bluish and smooth from below.
- Petrel judged on poor photographs: no sharp one of this species in flight. Petrel underside nearly black, little to read.
- App looked at small (640x480, low), before the last change of the fulmar's head and primaries. Seeds other than 3 not looked at.
Traps
- The old studio showed raw light without the app's grading: birds far too dark. D/studio.html now grades like FINAL in render.js. Old boards mislead.
- Glide numbers (hand angle, fold) of fulmar and shearwater differ from b: they came with round 3 and set the straight wing. Other flight code is identical.
- birds.js in n is written by D/edit1.py + edit2.py from B/birds_r3_untested.js: all.sh OVERWRITES hand edits. Edit the scripts, or stop using all.sh.
Scripts: go.sh b|n (all views, 5 s), all.sh, n.sh, cost.cjs, bp.cjs with app.cjs (app, 90 s a bird).
My marks (shape, skin), own judgement only: fulmar 6.5, 6.5; shearwater 6.5, 6.5; petrel 6, 6. The goal of 7 is not claimed.
