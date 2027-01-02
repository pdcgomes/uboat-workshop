# Life on the open sand: notes

Files: `signs.js` (what life leaves), `sentry.js` (who goes in and out, and when; no drawing), `sandlife.js` (who lives there), cards `signs.json`, `sandlife.json`, `fish_shrimpgoby.json`, `fish_sandgoby.json`.
Tools: `sandlifetest.mjs` (numbers), `sandlifeshot.mjs` (strips from 3, 1, .4 m), `sandat.mjs` (finds open sand). Switch `&signs=0` in the address takes all of it away.

## How it works
- The floor is cut into squares. Each has at most one sign; place, kind, size and age follow from whole numbers that the shader and `signs.js` both work out. So a worm sits in the very hole that is painted. Nothing is stored.
- Five sizes: burrows of shrimps (1.9 m squares), cones with a funnel, casts and holes, finger-wide signs, grain-wide signs. Each step closer shows a smaller one.
- A sign is made, worn by the swell (faster in a strong sea), and comes again elsewhere. It uses the hurry of `seabed.json`.
- Signs fade before their square ends, or a straight cut is seen. A funnel lies towards the middle of its square.
- Cones within 4 m are real hills (`banks.js`); farther off, and on the low setting, they are painted only.
- The older plain sand heaps of the ground (piece kind 5) stay away while signs are on: they had a hard pale rim.
- Fish are drawn in the calls of the other fish, small animals in the call of `living.js`.

## Which fish, and why
Small sand gobies (Istigobius type), not garden eels. Sources put the common garden eel mostly below 15 m, on slopes, feeding best at 10 to 20 cm/s. Here it is 5 to 8 m, sheltered, about 9 cm/s. Sources put this goby on sand and rubble between corals, more often at 5 to 12 m. A record from the Andaman Sea itself was not confirmed.

## Real (from sources, read as search extracts only; the papers were not opened)
Order of going in and out, the tail flick, the feeler on the fish, head first into the hole; the shrimp outside about half of the time; number of large cones on a square metre; that a funnel lies beside each cone; depth and size of the sand goby.

## Faked
- Fish stay down 14 to 40 s. Studies give up to 7 and 20 minutes.
- Pits, holes, film and trails are painted, not dug. The burrow is a dark patch; the fish sinks through the floor there.
- The shrimp throws no dust when it drops its load. Dust comes only when the fish bolts.
- The mound does not grow from what the shrimp carries.

## Guessed
How near they let a diver come; number of burrows, casts, small signs, hoppers, hermit crabs; width of the strings of a cast; size and colour of the shrimp; colours and outline of both fish (painted by eye, no picture measured); how long a sign lasts; the film.

## Weak
- The ground takes longer to draw: about 20 to 28 % on a software renderer with the picture full of sand (640 x 480: 380 to 400 ms before, 445 to 495 after). Not measured on a real graphics card. Over half of that is film, worn tone and trails.
- The seed of the page does not change the signs: they follow from the place alone.
- Casts are strings of straight pieces; from .4 m the joints can be seen.
- `homes.js` has places on open sand, but the pairs live at the burrows of `signs.js`, so that hole and animal agree.
- Some trails close to a ring, which no snail would do.
