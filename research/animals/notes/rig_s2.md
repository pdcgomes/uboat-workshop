# Order: skeletons of the sperm and fin whale, second round

First round: hand/rig_s1.md (state, values, tools). Blind review with skins: judge47/review.md. Read both first.
Result of the review: sperm breath new 7.0 against old 5.5; fin breath new 7.5 against old 3.5; fin last dive 6.5; **sperm dive new 3.5 against old 7.0**. The new ones are on the bench now, except the sperm whale's dive.

Start: copy verify/rig_s1 to verify/rig_s2 and work ONLY there and in F/r15w. Never edit uboat. humpback and pilotWhale stay the same to the last bit.

Work, in this order
1. **Sperm whale's dive** on the skeleton at least as good as the present one (src/life/sperm.js, act `flukes` without the rig: look at the strip judge47/osd.jpg, old, and sd.jpg, yours). Wanted: the back comes up round, 10 to 13 % of the length out; the fore body goes down to near upright (75 to 90°, not 55); then the tail stock rises to near upright and the flukes stand 20 to 25 % of the length out for 3 to 4 s, and slide under slowly. No hinge: at most 55 to 60° of bend spread over 40 to 45 % of the length, and the stock starts to lift .5 to .8 s earlier than in the old one. The flukes lie ACROSS the stock when up (bent back 60 to 90°, passive, hanging by their weight), seen as a flat T: raise that joint's limit for this phase with a source or mark it "estimate". They come out with a clean lift, not a slap.
   The present body limits the head end (a third is stiff): get the angle by the whole body tipping, as a real animal does: head down, a strong stroke, weight of the raised tail pressing it under.
2. **Fin whale's last dive**: the arch 5 to 7 % of the length out at its highest (now under 2), fore body down to 35 to 45°, flukes stay under, no kink up of the tail at the end.
3. **Sperm whale in the surface**: the hump stays 1.5 to 3 % out all the time, the back straight, rocking by 2 to 3°, no sag. First rise level and slowing within about 10 s.
4. **Fin whale's breath**: the back 3.5 to 4.5 % out in the roll; the blowhole goes under .3 to 1 s before the back fin comes out.

Measures: as in the first round (own numbers for each line above, printed in one table: before, after, wanted; seeds 5,9,14,23), then r12w/still.mjs, health.mjs, same.mjs. Strips of all four with your own tool. If a mark and the eye disagree, trust the picture and say so.
Limits: at most 60 minutes, no browser, at most 2 processes, commands under 110 s. Stop when a change moves less than a tenth of what is wanted.
Hand in: note "Second round" appended to hand/rig_s1.md (at most 35 lines), folder verify/rig_s2, strips in F/r15w. No names of people or tools in code comments.
