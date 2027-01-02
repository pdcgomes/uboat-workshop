# What a picture costs on a phone, and what was cut (work_du, 30 Dec night)

The page's "ms" = running mean of all page script in one picture, from the pace check to the end: the sums, handing over the draw calls, and any waiting for the graphics inside them. It is not the painting itself.

## The trap: slow pictures made themselves slower
At 14 pictures a second the flow of the sand took two steps in every picture (its clock ran at 30 steps a second), and the fish were stepped twice too (fishcast.go halves steps longer than .05 s). So the slower the phone, the more work each picture had, and it could not get out by itself.

## What costs what
Tools: phonerig.mjs (the reef as a phone sees it, picture by picture), dumeas.mjs (count, draw, cpu, prof at the places), dulook.mjs (stills at the same clock), edgelook.mjs (cloud against corals), stroke.mjs and amount.mjs (the bench: the same stroke, how much hangs), overdraw.mjs, dutools/lines.py (level lines and grain as numbers), dutools/turfsame.mjs.
Cloud before the eye: flow passes and layers were two thirds of the painting. At the wall: corals and rock two thirds. Overdraw of the solid things is only 14 to 23 % (overdraw.mjs): a depth pass before the corals would not pay, and Apple's chip does that by itself.

## Cuts
1. Sand flow: one step a picture at most, however long the picture took; everything in it made to depend on the time and not on the number of steps. At 30 a second flow and sand share two pictures (flow in one, sand in the next); between them grains and cloud go on with the swell.
2. The box rests (no passes at all) where no loose sand is in view within 2.2 m and nothing hangs. It wakes in .4 s.
3. Passes put together: flags of the solid neighbours kept in one picture (half the reads in the 8 pressure rounds), how far each place is carried worked out once and not twice.
4. Layers of the cloud: each is worked out in a small picture (at most 270 rows, only the part of the view where the cloud stands); on the screen a layer is ONE look into it. Each layer keeps its own quad and depth, so edges at corals are as sharp as before.
4b. A lid (mLid, lid): where less than 1.2 in 100 comes through the cloud, the picture gets that depth first, so the floor and the layers behind are not worked out. Up to 40 % of the view under a fresh cloud; painting of the scene 11 to 21 % less. Same moment with and without (lidtest.mjs): only single specks deep in the cloud differ, mean .08 of 255.
5. The water behind everything is painted last, only where nothing stands.
6. Fish: how often one is thought about goes by distance and whether it is seen; between it glides on.
   A fish that takes fright while it glides starts from where it is seen, with one short step (else it jumped 18 cm; fishtest showed it).
7. Look at what is hidden: rests while the eye rests. Turf: asks 20 times a second at most, not at all when nothing is missing, and only sheets and feet near a piece are tried (same roots, turfsame.mjs).
7b. Floor: the winding tracks are asked for only where there are some (same picture).
8. Before each pass the old content of its target is declared void (invalidateFramebuffer), so a tile chip need not load it.

## Traps
- Uniform names are shared with the reef: the layer picture first used uDeep and uView and the cloud turned pink. Now uVl...
- Every pass must write all of its outputs before any return: after invalidateFramebuffer the rest is undefined on the phone (here it would not show).
- pitch and roll of a fish are springs: a long step makes them blow up. Clamped at .08 s.
- turf.taken(p, n) is also called by living.js: keep its first two arguments.
- For stills at the same moment the clock of the page must be set (phonerig starts at 600 s), or the light of the waves differs.
- At 60 pictures a second the old flow dug twice as much sand as at 30. Now it is the same at 14, 30 and 60.

## Auto (pace.js): why it stayed at 100 % with 10 pictures a second
It judges by the gap between pictures, not by script time. The fault was the rule for battery savers ("fewer points did not help, give the sharpness back, rest 45 s to 10 minutes"): it compared with a gap measured in an earlier, easier view. From open water to the rock it always "did not help". Now the yardstick is from the same view, and what it finds is kept: help (points), shapes, gain. Shown in the first row of the Numbers panel.
- Points help: down as far as the pictures get quicker. No help: 72 % and calm, with a small look now and then (8 % fewer points, twice before it is believed).
- The screen's beat (16.7 ms) hides small gains: at 60 to 80 ms one beat is 20 to 28 %. So comparisons use the mean of 1.4 s without the slowest pictures, and a reading in which the view changed counts only its later half.
- Tools: pacereplay.mjs (views in turn, 2000 random swims), du/many.mjs (200 runs for each share of points), pacepage.mjs (the real page fed with made-up gaps, main drawing off).

## Where the painting of the scene goes (ablate.mjs: one function made empty at a time, dpr 1.5, loaded machine, so +-10 %)
At 1 m from the wall: patterns laid on (laid) about a third, light and water (seen) a quarter, noise (v4) an eighth, the rest in small pieces. On sand: seen and v4 a sixth each, the rest spread over many small signs. No single thing is left that could be dropped without a trace. Skipped now where their weight is nought: the net of light in full shade, the specks far off.

## Fish, more traps
- A fish can take fright INSIDE its own thinking step after gliding: then only this step's time may be swum, from the shown place (else 18 cm at once).
- Frightened fish must be thought about every .033 s as before, or they turn too far (265 degrees).
- Cleaners at a client, and a school up to 6 s after a fright, are thought through every time.

## Numbers (14 pictures a second, old and new in turn, three times, least values; CPU ms / painted ms on the software renderer at dpr .85)
sand 10.2/553 -> 6.6/420; cloud 9.1/1177 -> 5.8/635; wall 1 m 15.4/926 -> 9.3/793; 3 m 9.9/854 -> 7.0/684; 8 m 9.7/642 -> 6.1/433; path 12.9/735 -> 11.5/472.
At the wall the middle value did not fall (21.1 -> 21.0): right after a jump the short weed is looked up (turf.look), several seconds long.

## Tests that mislead
- livingtest always ends with exit code 0: read its last line. Old and new miss the same 3 marks (the time mark and two about shyness).
- fishtest, "a diver comes at the school": three single meetings only. With 30 (du/school_dt.mjs, du/school_du.mjs) old and new are alike: middle 41 and 39 degrees, together again after 5.8 and 5.6 s.

31 Dec, 19:10 UTC. The phone was in LOW POWER MODE this evening (yellow battery in the screenshot): at most 30 pictures a second, slower processor; a picture over 33 ms then falls to 15/s. That was very likely the "12-15" and the slideshow at the anemone. With it off: "much faster", "50 in some cases". Speed check page (speedpk): in low power mode 30/s at 43 % in both versions, drawing 5-14 ms, script 5-12 ms. LOOK AT THE BATTERY FIRST when the phone is slow. Low power mode stays a test case: the reef must hold 30 there.

## 1 January: what was tried after the resting step (software drawing, shared machine: shares only)
- Each form is compared with the whole picture of the same round, and the same picture twice ("again") shows the noise: often 5 % or more either way. A gain below that is not shown.
- A function of a skin answered by a constant also kills all that feeds it. `seen` is the whole light on a surface, not the water alone: let it give back its input.
- Short skins by distance, lamp and the like written in (work_sk): counted length 14 to 45 % less, time the same. Only worth it if the phone says so (`&lengths=0&plain=0` turns it off).
- Depth laid down first from 1.25 m instead of 2 m: 13 to 16 % less in the fastest pictures. Live.
- Noise from a cube for corals and plants: not built. Even free noise gave 2 and 3 %.
- Corals read each pattern from three sides. Sides under 1.2 % left out: work_la (textureGrad), work_lb (textureLod, size worked out by hand). For the phone to decide.
- Water (haze and sun shafts) over all skins: 7 % at the start view, 18 % at w3. Measured only.
- Old rock: about 27 % in all at the start view, no single function clear of the noise.
- Open: grains, marks and plume behind the eye; far sway without its fine part; a mark of a third of the processor time at rest (14.7 -> 9.4 ms so far, one run).
- Tools: fu/partshare.mjs, fu/allshare.mjs (shares), fu/lodtest.mjs (three forms), fu/depthfirst.mjs, fu/onoff.mjs, fu/lamppoint.mjs.
