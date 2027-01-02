# Birds, round 5: fulmar, great shearwater, storm petrel (S = scratchpad, F = S/fauna, D = F/birds11)
Read "State after round 4" at the end of F/hand/birds10.md (scripts, traps; the folder is now D: n to work in, b = state before, never touch) and F/judge64/review.md (blind review of round 4, version A = present state). Only src/life/birds.js and bird_geo.js. If birds.js is written by edit scripts, stop using them: edit birds.js by hand.
Marks now (shape, skin): fulmar 6, 5; shearwater 6.5, 6; petrel 6.5, 6. Goal: 7.5 each. Faults, most visible first:
1 All: under the wing the edges between light and dark are hard, saw-toothed, like a bar code or a comb. Soft, uneven edges; they still show at 15 m.
2 All: fish-scale look of coverts and back, dashed bellies: cut the contrast of the feather pattern by 50 to 70 %; a belly is smooth.
3 Fulmar: round forehead as before round 4 (F/birds10/b had the cleaner head and body), wing less paddle-broad with a narrower hand, the pale patch at the base of the primaries back at half its old brightness.
4 Shearwater: white rump band about half as wide, a horseshoe; tail short and wedge-shaped, joined to the body, not a paddle on a stalk.
5 Petrel: rump and tail joined, no dark holes in the white; wing narrower towards a rounded, not chopped tip.
6 Shader: petrel wing tip close costs 36 ms against 14.5 ms in prev71: find out why (compare what runs per pixel) and bring it down; no other view above the present cost.
Flight is not to be changed. Smallest change that cures a fault. Look at photographs first (F/ref*: fulmar, shear, petrel), never copy one into the project. At most 16 textures; only /* */ comments in long one-line shader code; no AI, model or personal names in files. export NODE_PATH=/opt/node22/lib/node_modules. One browser at a time, foreground commands under 115 s, few pictures a run.
Check: node tools/test.mjs exit 0. Look at two other seeds than 3.
Hand over: D/pairs/<bird>_<view>.b.png and .n.png (same views as F/birds10/pairs, no text), D/j.jpg (left before, right after), "State after round 5" at the end of THIS file (under 25 lines: done, open, traps, honest marks). Report under 120 words. At most 60 minutes. No sub-agents.

## State after round 5 (D = F/birds11)
Done by hand, only D/n/src/life/birds.js and bird_geo.js; edit1.py, edit2.py no longer used. tools/test.mjs exit 0; flight code and numbers identical to b.
1 Underwing: light and dark meet over a wide, noisy edge; ticks and stripes gone; fulmar hand, rear edge and smudges, shearwater frame, petrel bar redrawn.
2 Feather rims, shadows and tone per feather cut by 60 to 70 %, rims only in patches; white bellies almost without relief (fe in the body shader).
3 Fulmar: round forehead, body between b of round 4 and round 4, hand narrower, pale patch back at the base of the primaries.
4 Shearwater: rump band a horseshoe .036 wide (was .07); tail longer, wedge-shaped, root as wide as the body; its shadow under the wing softer.
5 Petrel: white runs onto the root of the tail; the "dark holes" at the tail were its feet coming through: now tucked under it (leg.tuck);
  chord about 17 % less, rounder tip.
6 Petrel tip, 36 against 14.5 ms: prev71's folded wing covers only 71k pixels in that view, ours 192k. Per pixel both cost about the same (170 to 210 ns).
  Now 26 to 31 ms: 162k pixels (narrower wing), broad tones per point instead of per pixel, no feather rows where none show, cheaper hash.
  About 36 ns of a pixel is fixed and 50 the shared light in skin.js, so 14.5 is out of reach in this view.
  Other views, b -> n: within noise (+-1.5 ms) for all three; fulmar tip 34 -> 27. App frame time NOT measured.
Looked at: seeds 3, 11, 27; levels 0 and 2 (before the last changes of tail and shadow); app with the petrel only, 640x480, low, no shader errors.
Open
- Fulmar chord: the review wants 11 to 12 % of span, outline.py on the photograph gave more (.30 .28 .26 .22 .15 of half span; now about .25 .25 .24 .20 .13).
- White bellies are smooth and a little like porcelain close up, bluish from below (shared light). Shearwater eye has no glint; its collar is not narrower at the nape.
- Shearwater from the side: tail still a thin plate; petrel tail likewise. Fulmar smudges under the wing now faint against the photograph.
- Petrel pattering with hanging legs not looked at after the change to the feet. Petrel in level flight still without a good photograph.
Traps: cost2.cjs also counts covered pixels: compare ns per pixel, not only ms. SEED=11 ./go.sh n for other birds. zoom.sh cuts out details.
My marks (shape, skin), own judgement only: fulmar 7, 7; shearwater 7, 7; petrel 7.5, 7. The goal of 7.5 each is reached only for the petrel's shape.
