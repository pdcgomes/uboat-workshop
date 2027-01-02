# Bluefin tuna, then mackerel: heads and skin rebuilt (S = scratchpad, F = S/fauna, D = F/tunamack2)
Thunnus thynnus, Scomber scombrus. A strict reviewer gave the heads 3.5 and 4 of 10 for "looks alive": read "Bluefin", "Mackerel" and "Across all" in F/alive/review.md. Remora and pilot fish had the same fault (a face drawn on a smooth shell) and have been rebuilt well; the user said "much better". Use the same means: read "Done" and "Traps" in F/hand/remora2.md and F/hand/pilotfish2.md and their code in D/n/src/life/remora.js (bands of skin that truly overlap for lips, jaw plate, gill plates; swellings pressed into the form; eye as a ball in a lid; metal skin of small uneven cells that mirrors bright above and dark below; fins of single rays, see-through).
Work only in D/n (D/b = before, never touch): bluefin and mackerel in src/life/fish.js. If both files need the same function, move it to a small file of its own (src/life/scale.js or so) without changing remora or pilot fish by a pixel. Movement, schooling and numbers stay.
Tuna first, then mackerel with the same parts:
Tuna 1 jaw plate a solid plate lying over the cheek with a corner and a fold below it, mouth line swelling and fading, lower jaw with its own thickness; gill cover: thin bright rim, dark gap behind, front plate edge a pale raised welt, no ink. 2 Skin polished metal: streaks along the body, fine scratches and scuffs, darker worn fields on the lower cheek, faint pink, gold and blue tints that shift with the view; cheek from near white to dark grey within one head. 3 Border of blue and silver: flat flakes of very unequal length, a band of blue and yellow-green 2 to 3 % of head length between. 4 Eye in a sharp oval socket, no black halo; nostril a slit; finlets yellow with dark rims; belly fin with rays; keel on the tail root.
Mackerel 1 jaw plate with a rounded end and a fold under the eye, lower jaw with thickness, fine rays over the cheek, dark wet tip. 2 Cheek silver up to the top of the eye, dark cap narrow, broken, sharp; bars on the back uneven, some joined; flakes of light. 3 Eye ring to 16 % of the head, metal flecks, clear fatty lid with a fine edge, no painted light. 4 Breast fin see-through with a soft root.
Photographs: F/ref/tuna, F/ref/mackerel (index.txt says what each shows; several of the near ones are dead fish: shape and plates safe, eye and shine less so), F/sheet/tuna.md, mackerel.md. For looking and measuring only, never copied.
The user zooms in close on a phone and mostly sees schools far off: judge both. Uneven and quiet, not loud. The green-blue light under water is wanted. When small nothing may flicker.
Limits: at most 16 textures in one shader, no new texture unless baked at load; only /* */ comments in long one-line shader code; near at most double the triangles and only for the few nearest fish, none more far away (schools are many); far shader not dearer than before. No AI, model or personal names in files.
How to look: in D `export NODE_PATH=/opt/node22/lib/node_modules; node shotf.cjs n jobs.json` (pictures in shots/, fields in the first line of shot.cjs; kinds bluefin, mackerel; "wait":5000 in sea light; "frame" for equal poses). Foreground commands under 115 s. Others take pictures too: before each run `while [ $(pgrep -fc "^node shot") -gt 1 ]; do sleep 5; done`; never stop a program that is not yours.
Before you hand over: node tools/test.mjs in n exit 0; no browser errors; `node tools/bench.mjs bluefin,mackerel,pilotFish,remora all 5,14` same lines as b.
Hand over: D/pairs/tun_<view> and mac_<view> .b.png and .n.png (1440 px wide: side, three-quarters from ahead, front, head near, eye near, gill near, tail near, sea near, sea whole, school far; no text), D/j.jpg (left before, right after), "State" at the end of this file (under 25 lines: done, open, traps, honest marks for correct and for alive). Hand over the tuna as soon as it is ready in D/pairs, then go on. Report under 150 words. At most 85 minutes. No sub-agents.

## State
Done (work in D/n, D/b untouched):
- scale.js (new): the shared parts taken out of remora.js. Geometry and shader text of remora and pilot fish have the same hashes as before.
- fishnear.js (new): third, nearest level for bluefin and mackerel, all points 1-4 of both lists. fish.js: chooses the level, softer far skins that suit the near ones.
- Nearest level: bluefin within 10 m, at most about 4 fish; mackerel within 2.1 m, about 6. Triangles 6288 -> 11156 and 1454 -> 2906; the two old levels have the same counts. No new texture.
- test.mjs exit 0; no browser errors; bench lines the same as b (both have the same 2 red: mackerel fright tail blade, tuna free beat).
- Flicker: change from picture to picture at 6, 12 and 25 m as in b. Mackerel at 3 m changes more, at moving edges and markings; no glitter seen.
- Time per picture, software drawing, 1440 x 960: schools with the nearest level off as in b within the noise. One head filling the picture costs about twice as much: tuna 258 -> 493 ms, mackerel 201 -> 396 ms. Not measured on a phone.
- Pictures: 10 views each, plus mac_school_mid (200 fish), D/j.jpg.
Open:
- Mackerel at the change of level: the near skin is more clouded than the far one; a change may be seen on a fish that comes slowly nearer. Not looked at in motion.
- Mackerel: the front view still has corners in its outline (triangle limit); the first bars fade out softly behind the head; the glassy lid is seen by its edge only.
- Tuna: plate line a little even, eye ring rather regular; in tun_school_far one fish is in the middle, the group at the left.
Traps:
- The number of nearest fish is held by a distance that shrinks slowly, so for a moment more than the limit may be drawn.
- Bars and border of the mackerel stand once in `coat` (fish.js) for both levels: change them there only. Eye, mouth and cover positions stand in fish.js and fishnear.js: change both.
- shotm.cjs: MANY = number of fish, CLOSE = distance of the nearest level. shott.cjs measures time.
Marks (own judgement, 10 best): tuna correct 8, alive 7.5; mackerel correct 7.5, alive 7. Before: 6 / 4.5 and 6 / 4.5.
