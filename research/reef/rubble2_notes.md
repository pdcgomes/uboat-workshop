# Far rubble and the soft coral lawns (work_cc, base work_ca)
## Rubble: why it looked like paint
- The pattern of pieces seen from above is good; the shader lost it. Colour came from noise of 5 cm that ran across the pieces, so it read as camouflage. No piece threw a shadow on the next. The normals were flattened with distance. From a low eye the flat picture was pressed into streaks.
- A thin bed left out pieces by number, so what lay under them showed as torn flakes.
- Real pieces ended soon: most triangles went to pieces that hardly look out of the floor, and to fine shapes.
- The pale discs were banks of sand (`banks.js`): clean sand laid on thick rubble, with one looseness for the whole bank.
## What changed
- `groundskin.js`, block "a heap, not a painted floor", `bedOn` `bedH` `bedAt`: line of sight steps down between the pieces (6 looks, 7 cm deep, fades from 2 to 8 m), shadow toward the sun (fades 5 to 8.5 m), dark where low, thin dark line between pieces, one tone for each piece. Sand fills the bed from below. No ripples in thick rubble.
- `groundpieces.js`: reach follows how far a piece stands out; more larger ones on thick beds; fine shapes only nearer. What lies on a bed now keeps its floor height as height - 1000 (was -99). `groundview.js`: at most 17,000 triangles for pieces (was 24,000).
- `banks.js`, `stand.js`: none over a looseness of .34 (was .8); each corner has the looseness of its place (`leanOf`). 3,750 banks against 24,671.
## Soft coral lawns
- Before: hands 4 to 9 cm wide, 20 to a colony. Real: arms 3.5 to 6 mm, so hands 1 to 1.5 cm; colonies 2 to 5 cm high. Read from a search summary of the redescription (Zootaxa 4652, 2019); the paper itself could not be opened. In the film xenia_tank hands overlap, one width apart, grey-brown.
- Now: 100 hands, 1.5 to 3.1 cm wide with arms spread, in a low dome; eight arms drawn by the skin (`plants.js`), shape in `plantform.js` (`hands`), numbers and colours in `plant_xenia.json`. `limp` .24 (was .42): short stalks bend less, and length is kept.
## Tools
`try/rub2_speed2.mjs` (time in turn), `try/rub2_meas.py` (light and dark at 1 to 16 px). `try/rub2_bed.py` and `try/rub2_xen.py` write the shader and the lawns from work_ca: running them again overwrites later edits.
