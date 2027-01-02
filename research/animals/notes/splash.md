# Splash, round 6: state (27 Dec)
Files changed: src/life/splash.js, patch.js (the `splash.lay` line), stir.js (`stamp`: `keep`), src/wake.js (2 places in the stamp lines), src/water.js (4 places, all behind `sld`). surface.js, wet.js untouched. Before: S/fauna/water/r6/bak0. Edits in order: r6/tool/p1.py, p1b.txt, p2.py, p3.py, p4.py (each takes a tree).
Pictures: S/fauna/water/s6_near.jpg, s6_leap.jpg, s6_scene.jpg. Tools: r6/tool/ms.cjs (REAL main scene, index.html with the boat under way, long lens from the bridge; 7 to 8 min a run at High), r5/tool/mrun.sh (tools/life.html, 90 s, numbers), leapui.cjs, r5/tool/det.cjs.

## Point 1: why 19 stamps showed nothing (found)
1. tools/life.html never calls `wake.step` and sets uWakeOn = uSideOn = 0: there the stamps only pile up in `wake.stamps` and the sea's shader skips the track (`seen`). Round 5 looked only there. life.html can show the window's white, never the place's. Not mine to change.
2. In the real scene the stamps did arrive in the track (map 384 m round the boat; the place, 120 m off, lies inside), but: strength was block mean x 2.5 of blocks 6.7 m wide (mostly .3 to .7), falling in a straight line from the first second; the track turns fresh white (r) into old foam in 1.9 s; the sea's shader then breaks track foam into patches and, beyond about 65 m, mottles fresh foam down to three tenths. Result: a pale net.
3. The window's own white was as weak far off for the same reason, and the sea draws foam in the sky's light: a flat patch 120 m away came out pale blue.
Now: blocks an eighth of the window (3.3 m), stamp strength 2.6 x (above the boat's own ceiling of 1.25), held 4 to 6.5 s, gone by 9 to 15 s, with churn and a slick under it. What exceeds 1.3 in the track is `sld` in water.js: not broken into patches, not mottled far off, and lit as thick white water (grey of the foam light x 1.3). The window's white feeds `sld` too. With no animal `sld` is 0 and every line gives the old value. The white also fills between pieces in the window (a cell with white on two sides).
Seen (r6/pics/m3, 120 m off, eye 5.6 m): white patch about 1.5 body lengths by a third at 1.5, 3, 6 and 10 s; at 20 s a faint lace.

## The rule now (changes only; the rest as round 5)
- Jet: cap 3.2 -> 4.2 times the body's speed, 34 to 69 degrees (was 29 to 60), lobe factor .6 to 1.15; nothing faster than sqrt(600 dx) (half a body length high).
- Sheet: pieces as wide as long, soft rim, lying over one another; where it tears is laid out in metres across the view and by height (not per piece); whole and thick at the foot, thinner and grey upward (`hN`, height over 6.5 piece sizes), strings and drops at the top.
- Run-off: let go with at most .3 of the skin's rise, falls at 4.5 m/s2, drawn as thin strings twice as long, pulled 7 sizes towards the eye so that it lies on the near flank.
- Measured on photographs: flat landing, wall .25 to .32 of the body length, top .37 (breach_7, 4th phase); tail re-entry .2 (breach_7, 3rd); half out .11 (breach_2). Set: wall (90 %) 3.8 m, bench 3.5 to 3.8 m for 14 m.

## Numbers
- Passes: unchanged (4 + count + the 8 x 8 sum every 16th step, 64 texels instead of 16). Samplers unchanged. FOAM pass: 4 more fetches a cell.
- life.html, hit + .5 s: 1808 pieces, y90 3.8 m; solid white in the window 55 to 76 m2 for 3 s, 35 m2 at 6 s.
- Checks on the installed state: same frames twice 36 of 36 pictures identical (det.log); tools/test.mjs 27 ok; patchcheck exit 0; hull foam without animals (bow from beside, sea from the bridge, Half ahead, straight course): 0 pixels differ before/now (pics/h). No shader errors in the main scene's log.

## Still wrong / not done
- Near (s6_near): one band now, not petals, but its top is a row of upright pickets, it is a soft bank, not a glassy sheet with holes, and it is far thinner and lower in mass than the photograph's wall (the photograph is a closed white cloud a third of the body high along 2.3 body lengths).
- Main scene at .5 s: the wall reads as separate white spikes with gaps (coarser picture, fewer pieces overlapping at 120 m).
- Run-off: thin strings now, but several stand as needles above the back and flipper instead of lying down the flank; no sheet from the waterline mark, nothing from the chin. Looked at in one frame only.
- White in the main scene: within 25 m of the hull's line the boat's own map covers the track, so a fall there keeps only the window's white. In a turn, track foam above 1.3 can only come from stamps, so the hull's road is unchanged, but this was not pictured in a turn. Not seen in rough sea, at night, or on Light.
- No main-scene "before" with the long lens (each run 8 min); before = S/fauna/water/s5_scene.jpg and r6/pics/m0, m1 (wide lens, where the patch is a few pixels).
- Point 5 not done: dolphin leap did not load in leapui within its time; humpback "flukes" frames 6 to 8 s show a quiet back with nothing wrong; pilot whale and sperm whale not looked at.
- tools/life.html still cannot show the place's white (see point 1.1).
- Step size dependence, white ending 50 m from the animal in the bench: as round 5.
