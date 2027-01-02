# Light and colour: notes

Place: Thai reef, Andaman side, dry season, clear blue water. Work is in work_a; the old state is work_q0.

## What is new
- **Net of light.** src/seascape/sunnet.js: a sheet of sunlight is bent by 15 small waves (1.35 m down to .21 m long, each at its own true speed, slowed by 15 %) and laid out again below. This is the same way of working as the boat's caustics.js, but with its own small sea in place of the boat's ocean.js: one sheet, one 256 picture, three depths (3, 6, 12 m) at once. No code of the boat was copied. One net for sand, rock, corals, fish.
- **Painted net** stays only for devices that cannot draw into half float pictures. Try it with `?net=painted`.
- **Surface from below:** made from the lean of the same waves: bright round window, dark mirror round it, glitter.
- **Shafts** in the haze: same waves, but slow (one turn in about 6 s), as measured in films. The surface and the net are fast.
- **Now and then a cloud** takes up to 42 % of the direct sun for some seconds.
- **Eye:** one number, `EYE.back` in skin.js, now .66 (0 = no change, 1 = white looks white). Red is taken back 3.6 times at most.
- **Glow** of living corals: green and orange red, driven by the blue light that is there.
- **Water** type IB in place of II. science.md puts Similan east nearer to II; the order asked for clear blue.
- **Depth buttons** 5, 8, 14, 20. A button now says how deep the reef top is where one swims; the deepest sand is 2.7 m lower (`SAND` in reefpage.js). With the old meaning, 5 m would have put rocks out of the water. The word `depth=` in the address is still the depth of the sand. The page starts at 5 m.

## Numbers
Depths 5, 8, 14 m are the reef top; water above the deepest sand 7.7, 10.7, 16.7 m, old and new alike. Six views: way1, way2, way3, onehalf, ledge, whole12. Lower 55 % of each picture.

| Mean of six views (range) | old 5 m | new 5 m | old 8 m | new 8 m | old 14 m | new 14 m |
|---|---|---|---|---|---|---|
| hue spread, 10 to 90 %, degrees | 15 (8 to 21) | 73 (17 to 129) | 12 (7 to 16) | 40 (15 to 79) | 10 (7 to 12) | 23 (13 to 40) |
| warm points, % | 0.0 (0.0 to 0.1) | 4.3 (0.0 to 14.1) | 0.0 (0.0 to 0.0) | 1.4 (0.0 to 3.8) | 0.0 (0.0 to 0.0) | 0.3 (0.0 to 0.7) |
| colour families | 1.2 (1 to 2) | 3.7 (3 to 5) | 1.0 (1 to 1) | 3.2 (2 to 4) | 1.0 (1 to 1) | 2.2 (1 to 3) |
| sunny top against shade, times | 7.5 (4 to 10) | 12.0 (7 to 16) | 7.1 (4 to 9) | 11.5 (6 to 17) | 6.5 (4 to 9) | 9.4 (5 to 13) |

| Lines, 8 pictures .25 s apart | old 5 m | new 5 m | new 8 m | new 14 m |
|---|---|---|---|---|
| light over 1.5 times its mean, way1 | 0 % | 10.5 % | 11.1 % | 5.9 % |
| the same, onehalf | .2 % | 13.3 % | 14.6 % | 11.1 % |
| points that pass 1.5 times once in 1.75 s, way1 / onehalf | 0 / 1 % | 69 / 82 % | 72 / 86 % | 44 / 73 % |

The moving share was not taken for the old state at 8 and 14 m. At 14 m the net at onehalf is stronger than "a slow shimmer" asks for (the rock there is only about 12 m down).

| Against real films, 5 m, 24 pictures at 12 a second | films | way1 | onehalf |
|---|---|---|---|
| passes 1.5 times the mean, per second | about 1 | 1.0 | 1.25 |
| passes 1.25 times, per second | about 2 | 1.6 | 1.7 |
| time over 1.5 times | 5 % (lower limit) | 11 % | 14 % |
| picture that changes by over 15 % in 1 s, fish included | 20 to 33 % | 64 % | 73 % |

- **Sun and shade in real photos:** the same measure gives 20 to 82 times on three open reef photos in ref/ (a fourth, very dark one 366). Cameras and later editing add contrast, and their depth is not always given, so this is only a rough guide: our 12 is on the soft side.
- **Flicker:** 3 flashes a second or more on 1.6 % (way1) and .9 % (onehalf) of the picture; the limit is a quarter. Taken over 2 s at two places only.
- **Clipping:** .01 % or less.
- **Time per picture**, 1100 x 1430, onehalf, software drawing on a busy shared machine, middle / best of 15. Old: 4045/3299, 4500/3634, 5222/3993 ms. New: 4029/2878, 3322/2725, 4271/3918 ms. No sign that the new one is slower, but the spread is far wider than 5 %, so the 5 % mark is not proven. The net itself takes 36 ms of that, about 1 %.
- **Tests:** reeftest (40 places) and fishpagetest: all marks met. reef (also with the painted net), ground, roofed_room, coral, forms, fish pages: no shader or page errors.
- **Pictures:** pairsl/ NAME_5m, _8m, _14m, .b (old) and .n (new); strips way1strip and onehalfstrip, each also as one sheet.

## What is a guess
- .66 for the eye: the order gave half to two thirds. I found no measured number for divers.
- Strength of the glow, of the shafts and of the cloud. The tints of the corals are by eye.
- The width of a line, .6 cm per metre of depth, and the shorter way of the bent light (REACH), chosen so the net stays a net at 12 m.
- Papers could be read only as short extracts, for the full texts were blocked: flashes over 1.5 times the mean up to 4 a second at 1 m, longer and softer with depth.

## Weak points
- **Stronger than the films.** Light over 1.5 times the mean 11 to 14 % of the time (films 5 %, a lower limit), and more of the picture changes in a second than in the films (table). If it feels restless: in `NET` (sunnet.js) turn the last `return s*mix(...)` into `return 1.+(s*mix(...)-1.)*.75`.
- On rough rock near the eye some patches are wide and soft. Films show broken patches and sparkles there.
- Five colour families only at onehalf at 5 m; the other views 3 or 4. At 14 m it is still nearly all cyan. The eye number is at the top of what was ordered; more must come from more animals and turf in warm colours.
- **No soft shadow under fish and corals near sand** beyond what the ground already has. Not added: fish have no cheap shadow yet. Best way: a small dark blot per fish within 1 m of the sand.
- No specks in the water; not part of this order.
- Flat patches of crust still look like torn paper; bright light shows it more.
- Times were taken on a busy machine in software drawing. Not tried on a phone.

## Changed files and functions, for carrying over by hand
`diff -r work_q0 work_a` shows all.
- **src/seascape/sunnet.js**: new, whole file (`waves`, `SunNet`, `NET`, `SHAFTS`).
- **src/seascape/skin.js**: `lights()` (uEye, uRay, uRayK, uLean); `EYE`; `dive()` (blue of the water, uEye); `GLOW`; `light()`: slant of the sun and fade on steep faces, net round its mean, beam 1.75 to 2.0 times uSunPow, light from the side also in shade, glow, shafts in the haze, `film()` (eye, soft roll-off above .68); `skinMaterial()` (gGlow line).
- **src/seascape/groundskin.js**: import; `LIGHT` (new uniforms); `net()` out, `NET` and `SHAFTS` in before `seen()`; `seen()` (slant, beam 2.4, side light, shafts); `beams()` (streaks from uLean); `film()` as in skin.js; `waterBack()` (shafts, window, mirror, glitter); colours `turf` to `turf4`, `crust`, `crust2`.
- **src/seascape/groundview.js**: import; constructor (`this.sun`); `frame()` (cloud, `sun.update`); `dive()` (gain .74 to .82, no eye when white).
- **src/seascape/stand.js**: `lightOf()` (uRay, uLean, uRayK, passes `shafts` on).
- **src/seascape/formskin.js**: gNet 1.4 to 1.1; gGlow for plate, bush, crust.
- **src/seascape/settle.js**: `drawTint()` upper limit 1.6 to 3, or strong tints are cut.
- **src/seascape/reefpage.js**: `SAND`, `ui()`, the button line, the start depth.
- **reef.html**: the row of depth buttons.
- **cards**: patch_reef.json (`water` and its source); patch_reef_mix.json (`tint`, `tints`, `start.light` 5); crust.json (`colours` of coral, pink, sponge, bright).
- **tools/seascape/hands.mjs**: taps the 14 m button, for there is no 10 m one.

Tools for these checks: gl/light/ (shoot.mjs, meas.py, strips.py, flick.py).
