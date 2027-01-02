# Dolphin and porpoise (src/life/dolphin.js)

Round 7 lies in dolphin7/n (only src/life/dolphin.js was changed; before = dolphin7/b = live = round 6). Pictures: dolphin7/d7.jpg (photo | before | now), dolphin7/shots/n_* and b_*.
`dolphin7/ed.py` builds the file out of `_start.js` (live); change that, not the result. `nape.py`: outline of the back in three photographs, `lum.py`: cheek, lip. Measures of round 6: dolphin7/notes_r6.md.

## How built
- Each animal: a table of body rows -> one skin; fins with a rounded foot grafted on; tail stock and flukes are one skin.
- `stand()` gives the upper points of the fins the chart of their foot (else a light band over the root).
- Form (`FORM`, `P_FORM`) and colours (`PAINT`, `P_PAINT`) are baked once; `SKIN`, `P_SKIN` add what differs per animal and what depends on air or water.
- Dolphin's face hangs on two lines: `ymo` (mouth) and `cre` (crease, from the middle of the head back and down to the eye). `creD` = way above the crease; drop, pale line, groove, overhang and the edge of the patch in front all read it.
- The eye (`gape`, `eyes`, `LIDS`, `EYEFN`), one build for both kinds: a real ball sunk between two raised lids. `gape` is the outline of the opening; mesh and shader both use it, so change the numbers in EYE / P_EYE only (A, U, D, T: size and shape; fold, brow, bag, lip: folds; iris).
- The lids carry the chart of the body under them (aT), so they read the same paint, relief, scars and water film: no rim, no second colour to keep in step (`P_LID`, `LID_N` are gone). The form of ball, lids and folds is worked out per pixel, so near and far meshes look alike.

- Dolphin: `FULL` is the height of the back before round 7. The paint is still laid out by it (`top` in FORM), so the nape could sink without the patch and cape moving; the 'widest at' numbers keep the underside.

## Round 7
| | wanted | before | now |
|---|---|---|---|
| dolphin: height over the crease at s .195 | .032 (review scale, before .045) | .058 in the table | .048 in the table, about .036 in the review's scale |
| dolphin: cheek to patch (d_z, five places) | .80-.85 | .72-.78, mean .76 | .77-.89, mean .82 |
| porpoise: width from above at s .01 / .02 / .04 | .035 / .050 / .078 | .058 / .071 / .089 | .037 / .053 / .078 |
| porpoise: forehead to lip from ahead | 3:1 | 2.2 | about 3 |
| porpoise: light of the eye's reflection | .5 of round 5 | .30 | .43 |

- Ticks: `marks(.., ahead)` and the rakes fade out in front of s .09-.13 (dolphin) and .04-.08 (porpoise).
- Skin of the dolphin: clouds k1, k2 in SKIN, weaker on pale skin; a few more rakes.
- Porpoise: dark only before the flipper's foot; `sky` in P_EYE brings the reflection out from under the upper lid; pale speck on the middle of the lip removed; sides of the snout lifted under water (they look forward now and went near black).
- Triangles, samplers and bench marks as before (3 red).

## Traps
- In the bake, `fl`, `n1`, `n2`, `n3`, `du`, `dv` are taken names (SHAPE in shark.js). The page then draws a black animal.
- Noise read by the chart runs together into a star at the snout: fade it out below s .08.
- `if(s<.26)` in P_PAINT: whatever is painted there must have faded before .26, or a seam stands on the flank.
- Pale animals and calves add light to the skin: near black must be left out (`kb`), or the eye becomes a dark button in a grey drop.
- Everything the lids add must be gone at .8 of their reach r (`far`): further out the mesh dips into the skin and a cut edge shows.
- Never lighten dark skin by its own darkness (`hide*=1.+k*smoothstep(..,hide.g)`): it drew onion rings round the eye. Lift it to a floor with max().
- A brighter eye ring or a wider reflection turns it into a doll's eye at once: first try had both.
- Porpoise's front face below .28 E: tried .26, it turns into a small beak from the side. Dropped.
- Flecks (`fle`) at .3 of the border's width gave a camouflage pattern on the stock; .1 is used.
- shot.cjs: `lod` in a job stays for the jobs after it with the same animal (d_calf, d_old, x_deyel, x_dhull show the far version).
- Dip of the dolphin over .01 E draws a notch in the outline at once.
- Noise read by place (P.y, P.z) on a flipper runs along its span like wood grain; sharp noise there looks like lichen.
- P under 1.8 in an eye makes a point in the middle of the lid, not at its corners: use Q.
- A hollow round the porpoise's eye darker than .30 looks like a bruise.

- Noise by P.y*a+P.z*b: on one flank the two cancel and draw upright bars like ribs. Use P.y*a-abs(P.z)*b.
- Round the very tip (s under .001) the paint of the porpoise is wrong (a pale speck). A dark patch up to s .0045 over it became a dog's nose; .0016 is enough.

## Open
- Dolphin's nape: my own measure of the photographs (nape.py: .045, .070, .093 against .058 before) does not bear out the review's .028-.036. Only about .010 L was taken off, not .013; the back from blowhole to fin is now a nearly straight ramp, whole_side_4 is rounder there. Lower still made a hump before the fin.
- Porpoise from ahead: the narrower snout gives the forehead a soft ridge with a narrow sheen; head_front_1 is rounder.
- Dolphin's dip is about half the wanted depth. Band is weak right behind the eye, where it meets the line from the jaw.
- Dolphin's flipper: pale field stays about as light as before, not lighter; far version of the crease a little jagged, as before.
- Porpoise: forehead under water near black at the snout; chin spot from the side small.
- Dolphin's flipper: at an extreme pose (raised .6, turned .4) the rear corner of the root meets the skin in a small jagged line; it did before.
- Porpoise border at s .75 to .80 blends over .028 to .021 L, not .03: the stock is only .07 to .08 high there.
- Dolphin under water: beak and lower jaw still near black; eye reflection faint from ahead (d_eyesea). Shared light.
- From ahead the dolphin's two grooves still make one straight dark bar from eye to eye (MEDIUM in the review, not in the order).
- Shaded flank: the ochre is still stronger than the belly allows.
- Not touched, seen: finger-like tip of the beak; thin scratches on the porpoise's temple in air; far fin of the dolphin has a crease in its lowest version (lod 2); old marks like dents under the porpoise's stock.
- Not looked at: a phone, movement as film.
- Porpoise's front face is a little higher again (chin of round 3), not measured anew.
