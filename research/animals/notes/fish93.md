# Tuna and mackerel, second round (F = S/fauna, D = F/fish93)
Blind review F/judge93/review.md (read it whole; "P" is your version): tuna better in 9 of 10, one level, marks 6.5 / 5. Mackerel better in all 9 near views, 6 / 5, but WORSE in both school views, and the school is what the user sees most; they said earlier the mackerel looks good. So the mackerel is not installed until the school is at least level.
Work on in D/n (D/b = same, untouched). It is your tunamack2/n with two additions, leave both working: remora.js merged with newer pilot fish work; fish.js blends a fish from the plain model to the near one over .6 s, both drawn in complementary grains (GRAIN, TURNING, iG/vG, fourth mesh). Tool for it: shotg.cjs with "fade" 0..1 in the job, g.json.
First, mackerel in the school: the near fish must be the same species as its neighbours in lightness, eye, border and bars. Near skin calmer (sooty blotches gone, clouds a third), eye alike in size and colour; the border of green and silver soft in BOTH levels, no saw edge, no hood (that is a tuna's); the far skin moves towards the near one only where it does not cost the school anything. With fade 0 and 1 at 2.1 m the mean colour of the flank should differ by under 5 %.
Then mackerel near: breast fin dark, fine-rayed, rooted, not film with 10 grooves; eye with the lid over its rim and a dark wedge in front; scales in rows and fainter; flank must not burn out under water.
Then tuna near: streaks at half the contrast (under water a third), shorter, sharper, some crossing; border of blue and silver without pixel steps, 3 to 5 % of the head's length, no seam on the nose; gill edge without zigzag, jaw plate lying close, mouth line dark under water too; breast fin root about .20 of its length, seated in its groove.
Same limits, checks, traps and way of taking pictures as in F/hand/tunamack2.md; `node tools/bench.mjs bluefin,mackerel,pilotFish,remora all 5,14` = 169 marks, 2 red as before. Three others take pictures too: wait as written there.
Hand over: D/pairs, .b.png = the old fish (copy from F/tunamack2/pairs/*.b.png, same poses), .n.png = now, same 21 names plus mac_school_mid; D/j.jpg; "State" at the end of this file (under 20 lines, honest marks). Report under 120 words. At most 50 minutes. No sub-agents.

## State
Done (work in D/n: fish.js, fishnear.js; D/b untouched; blend and remora.js left as they were):
- Mackerel school: border soft in both levels, dark crown to the snout, no hood; near skin calm, no sooty blotches. Fade 0 against 1 at 2.1 m: flank differs by 2.3 to 2.9 % (sea and studio), head by up to 3.2 %.
- From about 2 to 4 lengths away the near model takes the normals of the plain form (aT.zw), so the bones of the head stop making patches.
- Mackerel near: breast fin dark, fine-rayed, in a dark socket; lid colour over the rim of the eye, dark wedge before it; scales in slanting rows, fainter; bars less even, more hooks. Flank under water, one patch: over 240 in 4 % of the points (old fish 20 %, round one 9 %).
- Tuna: calmer skin, single crossing scratches, no comb; border narrower and finer, one yellow to blue rim, no seam on the nose; gill edge smoother; jaw plate lower; mouth dark under water; breast fin with a broad root on the skin, in all levels.
- test.mjs exit 0, no browser errors, bench 169 marks, 2 red as b; remora and pilot fish hashes as b. Triangles near: tuna 11406, mackerel 2874; other levels as before. Restlessness from picture to picture at 3 to 25 m not above b.
- D/pairs: 21 pairs (mac_school_mid is one of them), .b = the old fish. D/j.jpg.
Open:
- Mackerel flank still brighter than the wanted 200 in its light band; the brightest fish of the school still flash white, as in the old one.
- Time of the far schools: 240 / 259 ms and 579 / 555 ms (b / n), taken while others worked: no clear difference, not proof. The far mackerel text has some new terms and some fewer. Not measured on a phone.
- Tuna: border still in small crumbs very near; lowest part of the gill edge a little uneven; the breast fin is much plainer to see than before, also far off. Eye rings of both rather regular. Mackerel tail: grey film at the lobes not looked into. Front outlines still have corners.
- The blend was looked at in still pictures (0, .5, 1), not in motion.
Traps: tun_school_far needs MANY=7, the mackerel schools MANY=200. The breast fin of the tuna is folded in VERT by aB.z; its foot must stay outside |z| .075.
Marks (own, 10 best): tuna correct 7.5, alive 6.5; mackerel correct 7.5, alive 6.5.
