# Birds, round 6: fulmar, great shearwater, storm petrel (S = scratchpad, F = S/fauna, D = F/birds12)
Read "State after round 5" at the end of F/hand/birds11.md (scripts, traps; the folder is now D: n to work in, b = state before, never touch) and the bird part of F/judge68/review.md (blind review; S = present state, H = the round before, in F/birds11/b). Only src/life/birds.js and bird_geo.js, by hand.
Faults, most visible first; the smallest change that cures each:
1 Fulmar and shearwater body: smooth porcelain. Faint soft groups of feathers, contrast about 5 %, wide and blurred, never the torn noise or the specks of H.
2 Tails too small. Fulmar: visible tail about 11 % of the length, should be about 18 to 20 %, broad, rounded, flowing out of the body; shearwater about 15, should be 20 to 23 %, dark, a rounded wedge. Check against photographs before you change them.
3 Shearwater: white collar round the neck like a bandage: wide on the sides, narrowing to a third or less and brownish on the nape; a hint of a neck.
4 Petrel: white rump sleeve about 16 % of the length: 10 to 12 %, on top and half way down the flank only, clean soft edge. Wing outline and width of the bar under the wing as in H, the clean edges of now; tip narrower and rounded.
5 Shearwater under the wing almost blank: a broken, soft brown line from armpit to wrist, brown spots at the armpit, half the contrast of H. Fulmar above: a soft mottled grey, hand about 20 % darker, pale patch soft.
Flight is not to be changed. Cost per view not above now. Look at photographs first (F/ref*: fulmar, shear, petrel), never copy one into the project. At most 16 textures; only /* */ comments in long one-line shader code; no AI, model or personal names in files. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run.
Check: node tools/test.mjs exit 0. Look at two other seeds than 3, and at the petrel pattering with its legs down.
Hand over: D/pairs/<bird>_<view>.b.png and .n.png (same views as D/old5/pairs, no text), D/j.jpg (left before, right after), "State after round 6" at the end of THIS file (under 20 lines: done, open, traps, honest marks). Report under 100 words. At most 50 minutes. No sub-agents.

## State after round 6 (D = F/birds12)
Done, only D/n/src/life/birds.js (bird_geo.js unchanged). tools/test.mjs exit 0; flight code and flight numbers identical to b.
1 Body: soft staggered groups of feathers (tone about 3 to 5 %, very low relief, no edges, warped only by the smooth per-point noise).
2 Tails drawn from a point deep in the body, rear body shortened: seen from the side fulmar about 19 % of the length, shearwater about 23 %; rounded, a little thickness at the root.
3 Shearwater: collar wide on the sides, closing to a narrow brownish band on the nape; slight neck.
4 Petrel: rump about 11 %, top and half the flank, clean edge; wing broader, tip narrower and rounded, bar about a third wider.
5 Shearwater underwing: broken brown line and armpit spots. Fulmar above: mottled, hand about 20 to 30 % darker than the arm, pale patch soft.
Also: folded wing no longer shows a grey scrap of the upper sheet; tucked feet no longer poke out; the tail droops from the end of the body.
Cost b -> n (cost2.cjs, ms, medians, noise +-2): fulmar and shearwater equal. Petrel above 21 -> 21, below 23 -> 24, tip 31 -> 31.5 with 5 % more pixels; measured before the last small edits.
Looked at: seeds 3, 11, 27 (11 and 27 before the last petrel wing and tail droop); levels 0 to 2; pattering with legs down.
App: fulmar only, 640x480, before the last edits, no shader errors, its pictures not looked at. App frame time NOT measured.
Open: petrel's arm is only half way to H's chord (full H cost about 10 % more pixels). Tails from exactly the side are still thin. Bellies bluish from below (shared light).
  Bar under the petrel's wing has a small step at the wrist when folded. Petrel head still smooth, bill thick. No good photograph of this petrel in level flight.
Traps: D/ed6.py writes n/birds.js from b and OVERWRITES hand edits: edit the script, or stop using it. n2 noise in the body relief gives torn stripes: use n1 only.
My marks (shape, skin), own judgement only: fulmar 7.5, 7; shearwater 7.5, 7; petrel 7.5, 7.
