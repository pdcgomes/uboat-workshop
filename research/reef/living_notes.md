# Small living animals on the whole reef

Copy: `work_bs`. Five kinds are finished: amphipods and copepods with mysid clouds, hermit crabs, shrimps, barnacles, brittle star arms. All live on rock everywhere on the reef. Switch off with `&life=0`.

## Files
- `bones.js`: every animal is made of rounded sticks. One call for all, light from the ground's own shader.
- `footing.js`: where a foot may stand, how much room there is, what is inside rock.
- `living.js`: who lives where, who is awake, what gets drawn. `walker.js`: walking on planted feet.
- `specks.js`, `mysids.js`, `crabs.js`, `shrimps.js`, `barnacles.js`, `brittles.js`, each with a card `cards/life_*.json`. Every number in a card has a source or says "guess".
- Changed: `nearby.js`, and in `reefpage.js` the lines that load the cards.
- Tests: `livingtest.mjs` (numbers), `liveseen.mjs` (what can be seen in the picture), `livestrip.mjs` (pictures over time), `rockat.mjs` (finds the rock).

## Real (from papers, mostly read as search texts, not whole papers)
- Barnacles beat 1.05 to 1.45 times a second, as measured in water of 25 to 30 degrees.
- Hermit crabs walk on the second and third pair of legs, in diagonal pairs. They come out again after some 6 to 16 s.
- Shrimps flick back about a body length with each bend of the tail.
- Copepod strokes stay below the 27 mm a second seen on film. Amphipods swim some 8 body lengths a second.
- Mysid clouds stay at the same hole, head into the current, and part for the diver.
- Brittle stars keep the body in the crack; arms come back after half a minute or more.

## Faked
- The water moves the small animals less than it would. Near rock they get only a part of the swell.
- Mysids are more solid than in life, or they could not be seen.
- Amphipods on weed sit on the tips and sway with them by a rule of my own, close to the one of the turf but not the same.
- Anyone out of the picture stands still. Mysids and specks farther off move every second picture.
- More than about 6000 sticks are never drawn. If it comes to that, the smallest are left out.

## Guesses
- How many of each kind on a square metre. Crabs (9) and barnacle groups (15) are on the generous side; the one count found for crabs is about 1.
- Speed of the arms' curl, how often shrimps whip their feelers, how near the diver may come before each kind hides.
- Tones.

## Known weak points
- After a jump (page opened, moved by a link) the ground pieces round the eye take some 250 to 550 pictures to be listed, the rocks last. Until then the rock right in front has no small animals and no weed blades. While swimming at 30 and 60 cm a second everything within 50 cm was there in time (checked twelve times); at 60 some pieces beyond 90 cm came late. The cause is the order of work in `turf.js` (`look`), which I left alone: asking for the nearest blocks first would cure it.
- While a ground block within 2 m is not yet in its finest shape, `turf.js` looks for its pieces anew with every picture. That is much dearer than all the animals. Seen in tests with a very small picture; not checked at full size.
- On thick weed the amphipods are hard to see while they sit. They show when they move. That is so in life too.
- The count "three or more in sight" in `livingtest.mjs` goes by geometry. It does not know weed. `liveseen.mjs` compares pictures with and without the animals, and is the honest one.

## Numbers from the last runs
- Seen in the picture, eye 30 cm off, 10 places: 66 to 286 separate animals or parts, 8 to 31 of them large; 25 to 104 in a new place half a second later. Three or more at 10 of 10. A spot counts from 5 points with a clear difference; one animal can give more than one spot.
- Standing feet slip 0 mm in 2573 steps. Inside rock or coral: 0 of 34,560 looked at.
- Same homes when all is laid anew: 185 of 185, 0 mm off.
- Diver at 65 cm/s to 14 cm: crabs 4 of 4 in, barnacle groups 4 of 4 shut, arms 4 of 4 back, shrimps 3 of 4 away (mark: 8 in 10, not met; the run before had 4 of 4). A shrimp with no free way behind it only steps back.
- Plain code 1.2 to 1.4 ms a picture on a busy machine (mark: 1 ms, not met). Triangles 3,200 in the middle and 5,900 at most on the way; close to rock up to about 11,400. One call.
- While swimming, 11 of 134 animals came up in plain sight larger than 8 points. They grow within .8 s; they do not walk in.
