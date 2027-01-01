# The hands, and the classic kick

**[M]** measured in copy `judge1` (`judgework/h/hand.mjs`, `skin.mjs`), **[S]** source (section 10), everything else my own judgement. All finger angles are **total** bends as seen: knuckle / middle joint / end joint, in degrees, 0 = straight.

**Read this first: the mesh's own fingers are already bent.** With nothing added [M]: forefinger 16/12/7, middle 20/7/8, ring 19/8/8, little 24/10/1, thumb 23/17, and the forefinger stands 22° away from the middle line, the little one 11° the other way. `person.js` line 67 adds its angles **on top**. So "0" is not flat, and every shape in the code is 10 to 24° more bent than it says. Take total minus mesh as what to add (may be negative).

## 1. What is wrong at rest

| [M], resting, trim | knuckle | middle | end | sum | should be |
|---|---|---|---|---|---|
| forefinger | 38 | 44 to 49 | 29 to 34 | **112 to 121** | 50 to 65 |
| middle | 44 to 48 | 46 | 35 | **126** | 60 to 75 |
| ring | 46 to 49 | 50 to 53 | 36 | **135** | 70 to 85 |
| little | 52 to 62 | 56 to 67 | 32 to 37 | **145 to 165** | 72 to 90 |
| thumb | metacarpal 52° out, 42° to the palm | 33 | 33 | | 40 out, 28 to the palm, 12, 12 |

Why it is a claw
1. **The end joints bend 30 to 37°.** In a slack hand they are almost straight (5 to 15°). Bent end joints mean pulling tendons: a hand that is about to grab. This is the strongest sign.
2. **Every joint bends about alike**, so the finger is an even hook, and the tips point straight down and back to the wrist.
3. **Flat back of the hand, sharp edge at the knuckles,** all four break at one line. Wrist straight (bend to the palm -3 to +8°).
4. Fingers hang side by side with even gaps, seen from ahead like a rake. Forefinger stands 15° off.
5. Thumb bent at both joints and parked under the palm.
6. Both hands the same.

Cause: `base` = [.40, .62, .42] rad × (1 + .12 per finger), thumb [.16, .18, .30], plus the mesh.

## 2. Resting hands

Total angles. In brackets what to add to the mesh for the first row. Knuckle/middle/end.

| | fore | middle | ring | little |
|---|---|---|---|---|
| **Trim, palm down ahead** | 20/24/8 (+4/+12/+1) | 25/29/10 (+5/+22/+2) | 29/33/11 (+10/+25/+3) | 31/34/12 (+7/+24/+11) |
| Upright, hanging or before the belly | 26/28/9 | 31/33/11 | 35/37/12 | 37/38/13 |
| Beside the hip | 17/24/8 | 22/29/10 | 27/33/11 | 30/35/12 |
| In the water's push, hand moving palm first | 12/18/5 | 15/22/6 | 18/25/7 | 20/27/8 |

- **Cascade:** each finger toward the little one a little more bent: known from resting hands [S1]. Sum of the three joints grows by 6 to 12° a finger, never equal steps.
- **Spread** (from the middle line, + to the thumb): fore +5, middle 0, ring -3, little -8; the gaps close toward the tips as fingers bend. Gap between middle and ring smallest.
- **Thumb:** metacarpal 35 to 45° out, 25 to 32° toward the palm, joints 10 to 15 and 8 to 15; turned so that the nail looks 50 to 65° sideways, not up. Tip 2 to 4 cm from the forefinger's side, beside its first bone.
- **Arch of the palm:** the two outer knuckles sink: ring 2 mm, little 5 to 6 mm toward the palm when slack; 4 and 10 mm in a fist. Move the roots of f4 and f5.
- **Wrist:** 8 to 15° back (the hand a little above the line of the forearm), 5 to 8° to the little finger's side. Wrist back bends the fingers, wrist forward opens them [S2]: 10° of wrist gives about 3° at each knuckle and middle joint.
- **Forearm turn, trim:** palm not flat down but 15 to 35° turned in: thumbs higher than little fingers.
- **Glove:** 5 mm takes 3 to 6° off each bend at rest and makes them more alike; 3 mm takes 1 to 3°. Largest bend in a 5 mm fist 80/95/50.
- **People:** ±8° for a person's whole hand, ±4° per joint. **Moments:** ±5° over minutes. **Left/right:** 3 to 7° different in sum, different fingers ahead; wrist 5° different; forearm turn 8 to 15° different.

Clinical "position of function" (knuckles 45 to 75°, middle joints about 10°) [S3] is a splint position, not a slack hand in water. I do not use it. I found no measured table for a slack gloved hand under water.

## 3. Proportions: the thumb is too long **and** held wrongly

| mm | mesh [M] | grown man | |
|---|---|---|---|
| thumb, knuckle to tip (two bones and skin) | **76** | 62 to 68 [S4: 66] | +15 % |
| forefinger, knuckle to tip | 87 | 90 to 96 [S4: 93] | -6 % |
| middle finger, knuckle to tip | 101 | 102 to 110 [S4: 106] | -5 % |
| **thumb : forefinger** | **.87** | .71 to .73 [S4, S5] | **thumb about 20 % too long for its hand** |
| breadth over the knuckles, skin | 99 | 84 to 88 [S4: 87] | +14 % |
| wrist bone to middle knuckle | 117 | 90 to 97 | +20 %, partly the place of the wrist bone |
| wrist bone to tip of the middle finger | 207 as it lies | hand length 181 to 189 from the crease [S4, S6] | about +10 % |

So: a large palm, short fingers, long thumb. That makes a paw.
**Correction:** whole hand ×.92; fingers' bones ×1.05 on top; thumb's bones f12 and f13 ×.90 on top (f11 as it is). Gives thumb 63, forefinger 84, ratio .75, breadth 91.
Glove: the shader puts on 3 mm all round [M]: +3 mm length, +6 mm thickness. Right for 3 mm; for 5 mm use 4.5 and let the finger gaps close.

**In "up" the larger error is the hold:** [M] the thumb's **metacarpal** stands 87° from the hand. It can go 50 to 60. `thumbTo` in `person.js` turns f11 as if it were the first bone of a finger, so the whole ball of the thumb rises out of the fist and 108 mm of thumb are seen instead of 60 to 65.

## 4. Life of a hand

Which move together
- Thumb, forefinger and little finger are the most independent, middle and ring the least [S7]; neighbours are always taken along, and no finger can go its whole way alone [S8].
- Shares to use: forefinger 20° takes middle 5; middle takes fore 6, ring 9; ring takes middle 8, little 11; little takes ring 8. Thumb takes forefinger 2.
- In one finger: end joint = .35 to .5 of the middle joint's change; knuckle .5 to .8.

At rest

| what | size | pace | how often |
|---|---|---|---|
| one finger (with its neighbours) bends or opens | 6 to 14° in sum | .3 to .5 s there, .6 to 1.2 s back, not always back | every 3 to 8 s per hand |
| all open and settle again | 15 to 25°, little finger first, 40 to 70 ms apart | .6 s, back 1.5 s | every 20 to 40 s |
| thumb slides on the forefinger | 10 to 15 mm, 2 or 3 times | .4 s each | every 15 to 40 s, one hand |
| slow tone | ±2 to 3°, all together | 6 to 15 s, with the breath ±1° | always |
| wrist | ±3 to 5° | .8 to 1.5 s | every 5 to 10 s |

- **Pauses** of 1 to 5 s without any wanted finger movement. Not both hands at once more than a third of the time. Now: fingers move by even sines all together.
- **Water:** hand goes palm first at .3 m/s: fingers pressed 6 to 10° toward straight, over 150 ms; back of the hand first: 8 to 12° more bent, little finger most; sideways: fingers lean 2 to 4° together. Return in .5 s.
- **Sculling:** fingers flatten to 12/15/5, close their gaps, thumb lies to the hand; forearm turns first, wrist 80 to 120 ms, fingertips 60 ms after the wrist. Out stroke little-finger edge up, in stroke thumb edge up by 25 to 35°.
- **Reaching:** opens from 20 % of the way, widest at 65 %, 15 to 25 % wider than the thing (in gloves 30 %); forefinger and thumb lead.
- **Taking hold:** first touch with middle finger or forefinger pad, then the others roll on within 120 to 180 ms, little finger last, thumb against them last but one. Pads flatten, then 5 to 8° more bend as it is squeezed.
- **Letting go:** thumb first, little finger last; all 10° straighter than rest, then sink to rest in .8 s.
- **Waiting with something in the hand:** light; forefinger lifts and lays itself down again.

## 5. Signs, total angles

Knuckle/middle/end. Spread in the order fore, middle, ring, little.

| sign | fore | middle | ring | little | thumb: metacarpal out / to palm, joints | wrist, notes |
|---|---|---|---|---|---|---|
| **up, down** | 78/95/48 | 80/96/50 | 80/95/48 | 78/90/42 | **50 / 5, joints 0 to 5, and -5 to -15 (bent back)** | 0 to 10 back, 5 to 15 to the **thumb's** side. Now 37° the other way [M] |
| **ok** | 52/62/25 | 14/14/5 | 20/17/6 | 25/20/8 | 30 / 45, joints 22, 28; pad on pad, ring 3 to 4 cm inside | 10 to 20 back (now 44). Spread +3, 0, -6, -14 |
| **stop** | 5/5/3 | 5/5/3 | 6/5/3 | 8/6/3 | 25 / 8, 5, 5, close to the hand | 50 to 60 back, spread 0 |
| **problem** | 8/8/4 | 8/8/4 | 9/9/4 | 11/10/4 | 35 / 10, 5, 5 | straight, spread +3, 0, -3, -6 |
| **low** | 78/95/48 | as up | as up | as up | 32 / 50, joints 35, 42: lies over fore and middle finger | 0 to 10 back (now 31) |
| **look**, at the eyes | 6/8/4 | 6/8/4 | 72/92/45 | 74/90/42 | 30 / 50, 35, 40: holds the ring finger | fore and middle 12 to 15° apart; wrist forward 20 to 35 (now 51) |
| **look**, there | 4/5/3 | 66/90/42 | 72/92/45 | 74/90/42 | 30 / 45, 30, 35: on the middle finger | straight ±10 (now 55) |
| **hello** | 9/10/4 | 8/9/4 | 10/10/4 | 13/12/5 | 50 / 15, 5, 0 | spread +14, +3, -7, -18. Now +32 and -31: too wide |

- **The thumb in "up":** the fist is made first, thumb rises 150 ms later in .25 s and ends a little beyond straight. Seen above the fist 60 to 65 mm with glove. Its root stays in the hand. It points up because the **forearm** is turned half way (thumb up) and the hand tips to the thumb's side, not because the thumb is pulled out.
- "Down": the same hand, forearm turned inward, elbow 10 to 15 cm out; thumb 10 to 20° short of straight down is normal.
- **Fist now** [M] 97 to 102 / 106 to 112 / 65 to 73: deeper than a glove allows. Each finger differs by 2 to 4° and they close little finger first.
- Flat hand now [M] 17/12/7: slack, not flat: `c` = 0 is the mesh, not zero.

## 6. Stances

**First and with most care: A, interlocked at the waist** (asked for by the person; it is the one a diver shows first on the bench). Two hands of ten fingers that only lie near each other look wrong at once. What makes it right:
- **One thing, not two.** The pair has one frame. Both wrists hang from it, both arms are solved to it, and what is left over goes into elbows and shoulders. The hands never drift against each other by more than 3 mm.
- **The fingers truly alternate** all along: thumb, thumb, forefinger, forefinger, and so on. The hand whose thumb is on top also has its forefinger on top. Same order every time for the same person.
- **No finger goes through another** and none floats: the gap between two neighbours' skins is -1 to +2 mm where they touch. Measure it with a round stick for each finger bone, in a check.
- **Each finger has its own depth and bend.** Forefinger and middle finger go in deepest, the little finger least. No two with the same angles. Ends loose on the back of the other hand.
- **The glove decides how deep:** bare hands nearly to the root, 3 mm to between root and middle joint, 5 mm only to the middle joint. If that does not look right in 5 mm, one hand lies simply in the other.
- **Soft wrists, a V of forearms:** wrists bent 10 to 20 degrees, palms toward the belly and half up, elbows loose and 7 to 10 cm off the ribs, one 2 to 4 cm further out. Shoulders hang. The arms rest in it, they do not hold it up.
- **Where:** 2 to 4 cm before waist strap and buckle, touching now and then. Never in the belly, the strap, or the inflator, which hangs above.
- **Life:** the pair goes with the breath and floats late after the body. Thumbs move most. A squeeze runs through the fingers, not all at once. Grip renewed now and then.
- **Meeting and parting are seen**, never a jump: touch, feel, slide in one after the other, settle. A reach begins only when the fingers are out.
- **Look at it close:** from ahead, from below and from both sides at .3 m, bare, in 3 mm and in 5 mm; level and upright; at rest, in both kicks, and in the meeting and parting.

Divers have one of their own and keep it. In one forum poll "hands out front" was the most common, about 40 %; clasped at the waist, crossed on the chest, behind the back and at the sides are all named [S9]. Instructors teach clasping to cure sculling [S9].

Places for **one** wrist: x to the head, y to the back, out = to the side; the angles fit these places and our arm lengths (.305, .27 m). Shoulder = upper arm from the trunk line (0 = along the body to the feet, 90 = straight before the chest). For persons of other size, scale.

| stance | | wrist x, y, out | shoulder | elbow | elbow place | forearm | wrist |
|---|---|---|---|---|---|---|---|
| **A. Interlocked at the waist** | trim | .20, -.20, .045 | 26 | 97 | .23, -.09, .29 | palm up 20 to 40° from edge-on, or palms to the belly | 10 to 20 to the belly |
| | upright | .16, -.21, .045 | 20 | 87 | .21, -.07, .27 | palms to the belly | 10 |
| **B. Hand holds wrist** | trim | .42, -.30, .05 | 52 | 113 | .31, -.24, .29 | held: palm down; holding: palm up or in | straight ±10 |
| | upright | .27, -.27, .05 | 26 | 99 | .23, -.12, .27 | both edge-on, palms to the belly | straight |
| **C. Interlocked forward** | trim | .78, -.24, .05 | 111 | 99 | .62, -.29, .26 | palms to each other, turned 30° down | 5 to 15 back |
| | upright | .38, -.38, .05 | 43 | 91 | .28, -.22, .24 | palms to each other | 10 back |
| **D. Open, loose, ahead** | trim | .84, -.20, .13 | 112 | 98 | .62, -.29, .26 | palms down, 15 to 35 turned in | 8 to 15 back |
| | upright | .33, -.36, .15 | 30 | 95 | .24, -.14, .27 | palms in, 45 down | 5 back |
| **E. Arms folded under the chest** | trim | .33, -.20, **past the middle by .06** | 42 | 108 | .27, -.23, .20 | one over the other | straight |
| | upright | .30, -.21, past by .06 | 31 | 102 | .24, -.19, .20 | same | straight |

One side is always 2 to 4 cm further ahead and 3 to 8° different. Elbows loose, 7 to 10 cm from the ribs in A, B, C; on the ribs in E.

**How they lie**
- **Interlock (A, C):** fingers cross at the first bones, one thumb on top, always the same one for a given person. Knuckles 45 to 55, middle joints 40 to 55, end joints 10 to 20, tips loose on the back of the other hand. Spread 6 to 9° for a glove's thickness between. In 5 mm gloves rarely to the root: crossed only to the middle joints, or only three fingers; or one hand simply in the other. Top thumb: 40 out, 40 to the palm, 15, 15, lying on the other.
- **B:** holding hand round the other's wrist just behind the glove's cuff or over the computer's strap: 48/52/25, thumb 40 / 55, 25, 30, meets or nearly meets the middle finger. The held hand is slack as in section 2. Mostly the left is held (computer up) or the right holds the left inflator-side wrist.
- **E:** hand on the other upper arm or tucked between arm and ribs: 25/30/10, thumb out or in.

**What moves in them**
- With the breath: hands rise and sink 5 to 10 mm against the chest, elbows open 1 to 2° when he inhales.
- The pair floats as **one** thing: 1 to 2 cm, .15 to .4 Hz, late after the body by .3 s. Between the hands at most 3 mm.
- Every 4 to 10 s a small thing: thumbs circle once or change places, a squeeze (5° in .3 s), one finger taps, a thumb rubs.
- Every 30 to 90 s: grip renewed: open 2 to 4 cm, close again in 1.2 s.
- No sculling, or the pair tilts ±10° once.

**Parting and meeting again**
- Leaving: fingers straighten 15° first (.2 s), thumb off, the hand that is needed slides out **along** the fingers, 4 to 6 cm, then reaches. The other stays within 5 cm for 1 to 2 s, then sinks to D or waits.
- Meeting: both come to a place between, one (the waiting hand) makes 20 % of the way. First touch with the backs of the fingers or the heel of the hand; .2 to .4 s of feeling; then they slide into each other, little fingers first; settle .4 s. No look.
- Whole: parting .6 s, meeting 1.2 to 1.6 s.

**When he leaves it:** signal, valve, instrument, light, turn on the spot (often), back kick (often opens to D), current, near the sand or a wall, tipping over. He does not leave it for a frog or flutter kick.

**Skill**

| | A | B | C | D | E | |
|---|---|---|---|---|---|---|
| beginner | 5 % | 5 | 5 | 85 (paddling) | 0 | clasps only when told; lets go at every upset |
| open water | 30 | 20 | 15 | 30 | 5 | keeps it 20 to 60 s |
| advanced | 15 | 20 | 30 | 30 | 5 | 1 to 4 minutes |
| divemaster | 15 | 20 | 35 | 20 | 10 | until the hand is needed |

Give each person one main stance (70 % of the time) and one second. The shares are my guess from watching divers; only the order "hands out front first" has the poll behind it. Interlock and wrist hold cost trim nothing that the legs cannot give back.

## 7. How I score hands from now on

Two more columns on my card, 0 to 10, same bar of 7:
- **G hands:** shape, fingers' order, life, meeting things. 
- **H stance:** only where hands are free: rest, kicks, turns, attitudes.

Round 1, looked at again for G: rest 3, beginner 3, upright 3, kicks 3, turn 3, look round 3, computer 4, gauge 3, inflate 4, shoulder dump 4, rear dump 4, attitudes 3, ok 5, up 3, down 3, stop 5, problem 5, low 4, look 4, hello 4. H: 3 everywhere (one stance for all).

Bar for G
- rest: end joints 5 to 15°; sum 50 to 65 (fore) rising to 72 to 90 (little), steps unequal; left and right differ by at least 3°; in 20 s at least 3 single-finger movements and two pauses above 1 s for each hand;
- neighbours follow as in section 4, within 40 %;
- no hand with four fingers alike within 2°, except in a fist, and there at least 2° apart;
- thumb: metacarpal never more than 60° out; seen length in "up" at most 68 mm; thumb : forefinger .70 to .76;
- grip: gap of pads to the thing -2 to +3 mm, fingers arrive within 180 ms in order; no finger through a thing or the body;
- from 1.5 m nobody thinks of a claw.

Bar for H: three persons with one seed each have at least two different stances; joined hands within 3 mm; meeting and parting without a hand passing through the other.

## 8. The classic flutter kick of a good recreational diver

Long legs, from the hip. Round T 1.7 s (.55 to .65 Hz), calm.

| share of the round | 0 | .12 | .22 | .42 | .50 | .70 | .90 |
|---|---|---|---|---|---|---|---|
| hip (+ down) | -13 top | -5 | 6 | 20 lowest | 19 | 4 | -11 |
| knee | 14 | 30 | **35** | 8 | 4 | 4 | 7 |
| ankle | -34 | -46 | -50 | -46 | -36 | -27 | -28 |

- Keys for `strokes.js` (s, untested in the sums): hip [0,-13] [.37,6] [.74,20] [1.22,3]; knee [0,14] [.37,35] [.71,8] [1.0,4] [1.45,5]; ankle [0,-34] [.37,-50] [.75,-45] [1.15,-27] [1.5,-28]; spread [0,4] [.8,6]; toe [0,-3] [.8,3]. The other leg 48 to 52 % later.
- Down stroke 42 to 45 % of the time and stronger; up stroke with a **straight** leg from the seat. Hip fastest 65 to 80 °/s, knee 140 to 180. Order: hip, knee +120 ms, ankle +100, blade +100 with a whip of 20 to 30°.
- Fins pass each other close: up-down distance at the tips 55 to 75 cm, sideways centres 24 to 32 cm, toes slightly in.
- Pace .40 to .50 m/s. No glide, now and then 1 to 2 s pause after 8 to 15 strokes.
- Pelvis turns ±4 to 6° about the long line, chest ±1 to 2 the other way, cylinder ±2 to 4. Low back ±2.
- Body 3 to 8° head up, head 30 to 40° up, quiet: face within ±1.5°.
- **Arms still:** stance A, B or C, or loosely at the sides; hands at most 1 cm of answer to the kick.
- Breath free, about one in 3 to 4 rounds.

**What separates ours from it** [M, round 1]: knee bends to 54° and is still at 50 when the thigh turns at the top: he pedals. Knee range 52 instead of about 31. Pace .21 to .36. Arms swept to the sides in a V with open claws. Fins 46 to 60 cm apart. The roll is fine.
My own bar of round 1 (knee range 45 to 70°) came from one small study: trained 64.5, untrained 42.8 [S10]. For "long legs from the hip" take **28 to 42°**; the two do not agree, and the person knows divers.

## 9. Order of work

1. New resting angles, mesh subtracted, left unlike right. 2. Thumb: root at most 60° out, bones ×.90; hand ×.92. 3. Sign table. 4. Finger life with neighbours, pauses instead of sines. 5. Stances C, A, B. 6. Flutter keys. 7. Grips (see REACH.md).

## 10. Sources (search extracts only; I could not open the pages)
- [S1] Cascade at rest: https://eatonhand.com/fig/figt001a.htm
- [S2] Wrist and fingers, tenodesis: https://www.Wikipedia.org/wiki/Tenodesis_grasp
- [S3] Position of function: https://www.taylorfrancis.com/books/9780429089152/chapters/10.1201/9781498713283-85
- [S4] 18 men: thumb 66, fore 93, middle 106, hand 181, breadth 87 mm; the extract does not say how measured, finger values fit knuckle to tip: https://pmc.ncbi.nlm.nih.gov/articles/PMC9171874/table/T4 (the extract named several tables; I take this one to be it)
- [S5] Thumb 73 % of the forefinger: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12309929/
- [S6] Hand length 183 to 188 mm in the middle of the range: https://pmc.ncbi.nlm.nih.gov/articles/PMC10308009/table/T1 , https://pmc.ncbi.nlm.nih.gov/articles/PMC9225906/table/tab3 (one of each, as far as the extract tells)
- [S7] Independence of fingers, Häger-Ross and Schieber 2000: https://pmc.ncbi.nlm.nih.gov/articles/PMC6773164
- [S8] Neighbours taken along: https://pmc.ncbi.nlm.nih.gov/articles/PMC5167409
- [S9] Arm positions, forum: https://scubaboard.com/community/goto/post?id=7270384 , https://scubaboard.com/community/threads/trim-buoyancy-and-arm-position.361229/page-3 (which of them holds the poll I cannot say)
- [S10] Park and Shin 2005: https://ojs.ub.uni-konstanz.de/cpa/article/view/1148
