# A sea floor that never stops changing: notes, stage two

## Files (work_bw against work_bu)
New: `src/seascape/seabed.js`, `src/seascape/cards/seabed.json` (numbers and where they come from), `tools/seascape/seabedtest.mjs` (numbers, under a second), `tools/seascape/seabedshot.mjs` (pictures, jumps, cost).
Changed by a few lines: `nearby.js` (loads and steps it), `silt.js` (clouds follow the moving crests; a lifted cloud leaves a mark), `banks.js` (each point says how much of the hill it is; a bank is drawn with uFade 2), `quality.js`, `reefpage.js` (card, `&bed=0`, `&faster=`).

## Use
- `faster` in the card: 20. `&faster=1` is nature, `&faster=100` shows it off. `&bed=0` leaves it all out. `&sea=weak|strong` as before.
- Quality: `near.sand.much`, 0 to 1, set by `quality.js` from `small`. Low (.4): only the ripples wander, no state, no pass. Medium (.7): state of 512 x 512. High and ultra: 1024 x 1024.

## How it works
- **Nothing is added up.** The state follows from the clock, the place and the last 24 marks. So it is the same whenever one comes, needs no memory of the last picture and cannot drift apart.
- **One state** (one picture from above, half floats, 8 MB on high, 2 on medium), drawn anew each .5 s, each .25 s while a mark is fresh: level of the sand, strength of the ripples, how fast they go here, light or dark stripe. Floor, banks and silt read it.
- **Ripples:** two trains, each made anew while the other one stands. Both go with the sand; where they disagree crests fork and heal. This part runs in the floor's shader from the clock itself, so it is smooth and not in steps of .5 s.
- **Rubble:** higher sand hides the painted bed, lower sand lays it bare. Banks against loose pieces grow and shrink (to between a fifth and 1.6 times their height), so pieces go under and come out.
- **Marks:** a hasty, low pass wipes out the ripples in a lane and leaves a hollow of up to 1 cm.

## Numbers
| sea, 7.7 m | crests, real | on the page | ripples made anew, real |
|---|---|---|---|
| weak | .001 cm a minute | .02 | hundreds of hours |
| usual | .11 | 2.3 | 1.3 h |
| strong | 2.5 | 6.0 (held) | held at 240 s on the page |

- Measured by others: about .1 outside the breakers, 2 in outer surf (Masselink and others 2007); tens of minutes to hours for new ripples (Austin and others 2007). Both read as search extracts only, coarser sand.
- **One factor is fitted to those two rates** (.1 of the rolling sand by the usual formula moves the ripple on). So the agreement is not a proof; that a single factor meets both is some support. The way they go, and that a calm sea stands still, come out by themselves.
- Never over 6 cm a minute, so in a strong sea 20 x is not reached: about 2.4 x at 7.7 m.
- A hollow at 7.7 m: mostly gone after 160 s, all of it after 8 minutes.
- Jumps: two pictures 1/30 s apart with only the floor moved on, at 0, 1 h, 10 h and each moment one of its clocks begins again. No point changes by more than 7 of 255, mean under .03; over a minute it is about 13.
- Far off the slow light and dark changes by 1.2 % (rms) in a minute and 3.5 % in five, up to 12 % in places (3 and 10 m; taken before the last changes to the banks, the stripes are the same).

## Cost
- Plain code: mean .002 ms, slow frames .1. One pass each .5 s. Floor shader: 9 samplers, most in any shader 10.
- Drawing the picture takes about 9 % longer at .4 m and 19 % at 1.5 m over bare sand, on high (software renderer, one place, two runs each). **Not measured on a real phone or graphics chip**, nor the pass itself. If it is too much: read the second train only where it weighs over a tenth.
- Layout: same places for all ten kinds. `seattest` and `silttest` still meet all marks.

## Drawn only
The open floor is **not** raised or lowered at all: its triangles are too large to follow, a trial with 1 cm showed the rims of the banks as hard edges. Its height shows as light, as cover on rubble and through the banks. So nothing that stands or lives on it can come loose, and collisions are untouched. Only banks change their shape.

## Guessed
Size, height and speed of the sheets of sand; width, strength and speed of the stripes (such stripes are real, these numbers are not measured); depth of a diver's hollow; current close over the floor.

## Weak
- As seen, the moving net of light covers most of the change; from 3 m on one notices it only by looking away and back. `pairsand2/only_sand.jpg` holds the light still, `as_seen.jpg` does not.
- The stripes at 10 m are faint.
- The hollow itself hardly shows; what one sees is the lane without ripples.
- Ripples keep their length and height whatever the sea: a strong sea would make longer ones. Not built.
- Rubble goes from covered to bare in 5 to 15 minutes on the page. In nature that takes a storm or days.
- Around pieces on dark rubble the banks are pale islands; a bit bright.
- Nobody has judged it moving.

## Pictures (`pairsand2/`)
`as_seen`, `only_sand`: .3, 1, 3, 10 m (rows) at 0, 20, 60, 300 s. "10 m" is a look from 3.6 m up toward sand about that far off, as the eye may not go 10 m up. `rubble`: two places at 0, 60, 300, 900 s, light held still. `marks`: before, then 2, 20, 60, 180, 600 s, light and clouds held off. `strong`: .3 and 1 m in a strong sea.
