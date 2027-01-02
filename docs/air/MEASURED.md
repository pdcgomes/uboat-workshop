# The bench, measured

In progress. Bench: `air/index.html` (serve the repository's folder, `python3 -m http.server`). Books and cloud: `node air/tools/books.mjs 2600`. Drawing: `node air/tools/measure.cjs "1:1,2:4"`. Pictures: `node air/tools/shot.cjs out.png "fall=1&flow=1&view=line"`.

![From above and at the waterline, 1.2 m, 1.5 l/s; right: 30 cm from the cloud, 1 l/s](img/drain.jpg)

**Against the law of the study.** The law is not put in as a limit: the parcels are carried by its speeds and their own rise, and end where they end. Depth holds 95 % of the air, width 90 %; mean of 4 s in balance.

| fall, flow | depth law / bench | width law / bench | foam | foam per l/s of air | cloud gone to 1/e | foam gone to 1/e |
|---|---|---|---|---|---|---|
| 1 m, .02 l/s | .09 / .15 m | .04 / .06 m | .01 m² | 1 | .6 s | 2.8 s |
| 1 m, .2 | .20 / .19 | .09 / .11 | .20 | 1.2 | .7 | 3.1 |
| .2 m, 1 | .33 / .25 | .17 / .14 | .14 | 1.2 | 1.1 | 3.4 |
| 1 m, 1 | .38 / .32 | .18 / .19 | .64 | 1.2 | 1.3 | 3.9 |
| 3 m, 1 | .45 / .39 | .21 / .21 | 1.2 | 1.2 | 1.4 | 3.9 |
| 2 m, 4 | .68 / .50 | .33 / .30 | 3.0 | 1.2 | 1.5 | 4.1 |
| 2 m, 10 | 1.0 / .87 | .49 / .40 | 5.2 | 1.1 | 1.8 | 4.9 |

- Books: air in = under + lying + burst, to a few parts in a thousand million.
- Foam to 1/e in 2.8 to 4.9 s; whitecaps at sea: 1.4 to 4.8 s as means. At the slow end, because the cloud goes on feeding it. The study's own estimate was .8 m² per l/s; the bench has 1.2.
- In the picture (1.2 m, 1.5 l/s) the white reaches .48 m down; the law says .45 m.
- Too shallow by 25 % at .2 m and at 4 l/s; too deep for the thinnest stream, where the whirls carry single bubbles beyond the cone.

![The stream stops: pictures .7 s apart, from below](img/stop.jpg)
![Close by, pictures 1/20 s apart: every bubble can be followed, nothing flickers](img/motion.jpg)

**Against photographs** (looked at, not copied; Wikimedia Commons). *Bubbles forming while pouring* (CC BY 2.0): bubbles by the foot sit in touching rafts, each a dome with a dark outline, a bright inner edge and a clear middle. Taken over. *Dim tea Alanya* (CC BY-SA 4.0): thin streams of several metres, torn into strings, each with a bright oval patch at the foot and little else around. Agrees. *Close up to underwater bubbles*: sizes from tenths to some ten millimetres side by side, large ones dented and squeezed. The first round's were clean balls of one size; since the second they flatten and bend with their size. Real ones are still wilder. No free film of a plunging stream under water was found, and the search there was soon refused, so the cloud as a whole has only been checked by its numbers.

**Time per picture.**

| flow | computing, this machine | drawing, software, 390 x 640: above / line / below | of it bubbles | of it white body |
|---|---|---|---|---|
| drips | .3 ms | 230 / 390 / 180 ms | 15 to 40 | 8 to 12 |
| .1 l/s | 1.2 | 290 / 490 / 245 | 50 to 80 | 14 to 47 |
| 1 l/s | 1.3 | 340 / 590 / 290 | 85 to 150 | 13 to 70 |
| 4 l/s | 1.3 | 350 / 600 / 315 | 85 to 140 | 20 to 80 |
| 10 l/s | 1.3 | 345 / 570 / 300 | 85 to 115 | 16 to 75 |

Computing keeps the budget of 1.5 ms (2600 parcels, Medium). On the phone the bench (round three) reads 60 fps, one number, view not said. Software drawing says nothing about its pace, only that the air takes a third to a half of this page's drawing, and that the waterline costs nearly twice, because both halves are drawn whole. If the phone falls under 33 fps the page lowers its resolution, down to half.

**Found wrong and mended** in two rounds: snowballs (each parcel drawn denser than its bubbles are; fine bubbles in one lump); a blurred white veil in place of foam; domes cut in half by the surface; the sea's underside missing; round bubbles; straight corners of the sheet at the lip; the stream not mirrored in the sea; foam too bright from below; air turned away when the parcels ran out.

**Third round** (2 x old beside new: 1 m, 1 l/s and 1.6 m, 6 l/s).

![old, new, old, new](img/old_new.jpg)

Aimed at two photographs of our very case, looked at, not copied (Wikimedia Commons): *Wawona - pumping bilge water* (thin stream from a ship's side: a clear rope in the hull's colour with bright and dark lines, a see-through mound at the foot with small leaping drops, thin lace around it, the hull strongly mirrored) and *Tugboat Boss discharging ballast water* (thick stream: glittering lumps, ragged edge).
- Stream: a sheet over the lip that gathers, overshoots and narrows again at the pace of a drop of its size; lines along it; waists that are never alike; thick ones grainy. No white patches.
- Froth: grey-white, clearer where it is thin; domes flatten when seen along the water. `?light=overcast` for a grey sky.
- Foot: a hollow with a raised rim, more rings. Water: mirrors sky and hull more, less black.
- Cloud: each parcel goes its own depth and the stream fades out below; every bubble its own brightness.
- Coarser picture on a slow phone: the canvas keeps its full size, edges are smoothed (`?scale=.5` shows the coarsest).
- Cost of the drawing here: above +7 %, line +18 %, below +40 %; after that the white body was put back to a quarter of the size, where it costs about half. The law and the books are as before.

**What looks wrong still**, worst first
1. Thick streams from below: better, but still part fog.
2. A single upright boil and no fingers of water at the foot, only drops.
3. Large bubbles turn and bend, but never split or join.
4. The thick stream has no holes or torn strings, as the photograph shows lower down.
5. No drops on the glass at the waterline; no sound.

**After round three:** the stream stays clear at the coarsest picture, and so does its mirror image, which stood as a flat white ribbon wherever a swell rose between the eye and the hull. The floating eye now follows the swell by time and not by picture; at a few fps it had hung behind.
