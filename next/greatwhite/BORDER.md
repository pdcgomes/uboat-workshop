# The border between the body and whoever steers it

Settled on 2027-01-02. **Changed later the same day, with the corrected body** (orders, feel and their meaning are the same; four numbers moved):
the fastest beat is 3.0 a second (was 3.3), so the cruising beat is order -.75 (was -.77); bend 1 now means nine tenths of all the spine allows, which is
2.6 times its swimming range (was .45 of the swimming range); the side bend of each joint in `feel` is divided by that full range (was the swimming range);
the fast muscle is stronger (.45 of the cross-section, was .28) and the steady one is 6 % of the whole (was 12 %).
 For the maker of the trainer. Everything here is plain JavaScript (ES modules, no build, no drawing code, runs in node).

    import { Hunt, rules, ASK, FEEL } from './src/life/rig/border.js';

The body behind the border is a skeleton with mass in water (`tree.js`), built from a card of numbers (`cards.js`, `build.js`), with muscles of limited
strength that come in and tire (`drive.js`), a lower jaw on a hinge with two muscles and a hard stop, and a prey with mass of its own met by the teeth
(`grip.js`). Nothing is sequenced: there is no bite, no shake, no clock. What happens is what the orders, the muscles' limits and the water make of it.

## One meeting

    const E = new Hunt({ card: 'greatWhite', len: 4.8 });       // any length: everything scales from the card
    let f = E.reset({ seed: 7, depth: 12, warm: 2,               // warm: seconds of plain cruising before it starts
      prey: { mass: 118, len: 1.4, r: .16,                       // a round bar: kg, m, half thickness m
              at: [6, -.2, .5],                                  // metres ahead, up, to the right of the upper front teeth
              vel: [0, 0, 0],                                    // its own motion in the world, m/s
              strength: 3000, piece: 12,                         // N at which its flesh gives; kg that come away then
              flee: 0, rope: 0 } });                             // N with which it swims away from the mouth; m of rope to a fixed point
    for (;;) {
      E.ask(a);                 // eight orders, each -1..1 (list below); out of range is cut, not-a-number counts as 0
      const r = E.step(4);      // 4 inner steps of 1/120 s = 1/30 s. Any count is allowed; 4 x step(1) is the same as step(4), to the last digit
      f = E.feel();             // Float32Array, 45 numbers for this card (E.nFeel), each about -1..1
    }

`step` gives `{ t, bitten (kg so far), held (both rows of teeth in it), squeeze (N, greatest in the step), pull (N, greatest drag on the prey),
dist (m, prey to the front teeth), work (J the muscles spent so far), left (share of the prey still there), tired (0..1), depth (m), v (m/s) }`.
That is for whoever judges; the hunter itself only gets `feel()`.

`E.save()` gives the whole state as plain numbers (JSON can hold it); `E.load(s)` puts it back and returns `feel()`. Checked: 50 steps on and put back, it
goes on as if nothing had been (difference 0). Same seed and same orders give the same result to the last digit. Chance is only in the seed (each beat
differs a little).

Speed, one core: about 140 to 250 simulated seconds a second with the prey (`test/hunt_many.mjs`), so a step of 1/30 s costs about 0.15 ms.

## What it may ask (`ASK`), each -1..1

| # | order | meaning |
|---|-------|---------|
| 0 | stroke | size of the tail stroke: -1 none, about -.33 the cruising one, 1 three times that |
| 1 | beat | -1 still, 1 the fastest beat of the kind (3.0 a second at 4.8 m); cruising is about -.75. Ask it a little ahead of the pace it has: beaten far faster than it goes, a tail only churns |
| 2 | bend | a lasting bend of the whole body: 1 to its left, -1 to its right, 1 being nearly all the spine allows (a C of about 120 degrees; turns it; thrown to and fro it is a shake). Without some urgency the steady muscle cannot hold much of it |
| 3 | head | 1 snout thrown up against the trunk (up to about 30 degrees) and the back arched nose-up; -1 pressed down |
| 4 | jaw | 1 closing muscle in full, -1 opening muscle in full (a fifth as strong); about .06 holds the mouth shut |
| 5 | right breast fin | twist, 1 front edge up (lifts that side) |
| 6 | left breast fin | the same. Both together lift or sink; one against the other rolls |
| 7 | urgency | -1 the steady muscle only (6 % of the whole); 1 all of the fast muscle, which is there in .07 s and tires in some 40 s of use |

No order sets a pose. Each goes through the same slow hands as in plain swimming: the stroke and the beat change by degrees, the jaw muscle takes
.05 s to come in, every muscle has a ceiling and slackens at it. So the asked bend has no jump whatever is ordered (checked in `test/grip_check.mjs`:
orders thrown about every step, also far out of range and not-numbers, for 30 s: no muscle over its ceiling, the jaw within 1 degree of its stop,
everything stays a number).

While `E.S.asks` is set (it is, after `reset`) the body's own steering (depth, course, pace) is off: the orders are all there is. Orders that do
nothing let it sink slowly: it is heavier than water and is carried by its fins.

## What it feels (`FEEL(n)` names them; n = pieces of the spine, 10 for this card)

| # | what |
|---|------|
| 0, 1 | phase of the beat, sine and cosine |
| 2 | beat, share of the fastest |
| 3 | stroke, share of the largest |
| 4 | fast muscle at work, 0..1 |
| 5 | tiredness, 0..1 |
| 6, 7, 8 | way of the chest in its own axes / 7 m/s: forward, up (towards the back), right |
| 9, 10, 11 | turning of the chest / 3 rad/s: about its length, about its back-belly line (to the left positive), about its side line |
| 12, 13, 14 | the world's up in the chest's axes: forward part (nose up positive), back part, right part |
| 15 | depth / 50 m |
| 16 .. 16+n-2 | side bend of each joint of the spine, from the neck to the tail blade / its range |
| next 6 | jaw open 0..1; jaw's rate / 10 rad/s (opening positive); jaw muscle now -1..1; head lift now; right fin twist; left fin twist |
| next 8 | prey seen from the mouth (the middle of the open gape, a fixed place in the skull), in the skull's axes: direction forward, up, right (a unit arrow); distance as tanh(metres / body length); its motion against the mouth / 7 m/s: forward, up, right; its half thickness / gape |
| last 6 | pressing of the teeth (mean of both rows) / the closing muscle's force at the front teeth; drag on the held prey / the same; both rows are in it (0 or 1); depth the teeth are sunk in / gape; prey left (share of its weight); head pressed against the prey / the same force |

Axes: forward along the piece, up towards the back fin, right. The skull swings with every beat (about 4 % of the length at the snout) and with the
head order, so the prey's direction swings too: that is what the animal would see.

## The mouth, as the body has it

- Lower jaw: a piece of 17 kg on a hinge at .125 of the length, 55 degrees of opening [estimate], closing muscle 2400 Nm at 4.8 m, which is 5.6 kN at
  the front teeth [hunt sheet: 4.8 kN front, 9.4 kN back, from a model], opening muscle a fifth of it. Shut from full open on nothing takes about .16 s.
  The stop where the teeth meet gives under half a degree and does not throw back.
- Each jaw carries a row of teeth as a line from the front teeth to near the corner of the mouth. The prey is a round bar; the mouth meets the ball
  of it that is nearest. Flesh pressed by a row pushes back (30 kN/m) and, once pressed, returns only .3 of that: a bite does not bounce. Teeth that
  are in hold the place where they went in with up to 2.5 times their pressing [estimate]; beyond that the flesh slides through them.
- Where the closing muscle is stronger than the flesh all the way (30 kN/m times the depth), the two rows meet inside the prey and the mouthful is cut out
  at once (a bar of .16 m half thickness is bitten through; a thicker one is not and has to be torn).
- Dragged harder than its `strength` for about a quarter of a second, a piece comes away: the prey is lighter and thinner by it and free for .4 s. The piece is gone
  from the books (its own momentum with it: the one place where the sum of both bodies is not kept).
- The head behind the mouth cannot pass through the prey (a ball in the skull presses it away).
- All of this is pairs of equal and opposite forces between the two bodies. Checked (`node test/grip_check.mjs`, all ok):
  the forces of the mouth never give more work than they took (limp mouth with the prey thrown at it 14 ways; live bite with orders by chance);
  momentum of both together kept as well as the stepping keeps it without any meeting; trembling orders press at most .47 of a steady bite and the
  prey gets less energy than the muscles spent.

## The one to beat

    rules(f, a, E.n, mem)     // f from feel(), fills a (8 orders); mem = {} kept between calls of one meeting

A dozen plain rules: bend towards the prey, lift by fins and head, urgency when near, mouth thrown open late with the snout up, shut at touch and
stay at it half a second, then throw the fore body from side to side while it holds. `node test/hunt_many.mjs [n] [mass] [strength] [flee] [r]`
prints how it does: at this writing it gets both rows of teeth into a 118 kg bar in 8 of 8 meetings from 6 to 9 m and bites 12 to 36 kg off it in 16 s (192 kg in all).
It approaches at 1.4 m/s, does not charge, does not turn back after a miss: plenty to beat.

## What the body can do at most

`node test/limits.mjs` (half a second) measures these through the border, by orders alone. Wanted values are the project's own estimates unless marked.

| what | orders | reached | wanted |
|------|--------|---------|--------|
| easy turn from cruising | bend .7, urgency -.4, stroke .3, beat -.5 | 23 deg/s at .7 m/s, lean 10 deg | 15 to 30 deg/s |
| snap turn from cruising (1 m/s) | bend 1, urgency 1, stroke .3, beat .2, fins .6 / -.6 | chest 54 deg in 1 s, 75 in 1.5 s, 90 after 1.9 s; way of travel 34 deg in 1.5 s, 90 after 3.3 s | 90 deg in 1 to 1.5 s |
| top pace | urgency 1, stroke 1, beat 1.9 m/s ahead of the pace by the kind's law | 3 m/s after 2.3 s, 6 m/s after 5.9 s, top 6.2 m/s, tiring to 5.7 at 16 s | 6 to 6.5 m/s within 7 to 16 s [hunt sheet] |
| up or down at cruising pace | fins and head full, 3 s | .3 m (path 7 deg); .4 m with some urgency (path 11 deg) | clearly more than .3 m |
| run upward | urgency 1, stroke 1, beat 1, fins and head full | path 30 deg after 3.9 s, 45 deg after 5.4 s at 2.7 m/s, 76 deg after 8 s at 4.4 m/s | 30 to 60 deg |
| glide out | no stroke from 7 m/s | half the pace after 7 s | |

Out of reach by physics, not forced:
- The snap of 90 degrees in 1 to 1.5 s from cruising. The chest comes round as fast as the muscles can throw a tonne and a half into a C (twice the
  muscle or a C of 150 degrees would do it: 90 in 1.5 s; neither can be defended). The way of travel follows later because at 1 m/s the water gives
  little side force (it grows with the square of the pace).
- Up and down at cruising pace: at 1 m/s the fins at their steepest lift about 250 N on a body of 1430 kg with as much water to move again. Steep
  climbs need pace first; with it a run at 45 to 75 degrees is there.

## What a trainer should know before trusting it

- The prey is one stiff bar for now. A second living body (a skeleton of its own, with a will) fits the same mouth: `Teeth.apply(b, h)` needs of the
  prey only `r`, `len`, `strength`, `pieceKg` and the body's first piece.
- Limits of the body: the table above. Under its own will (not through this border) a straight burst of 16 s sinks about 10 m, nose down by 10 to 20 degrees.
- A free prey tumbling through water without drag gains energy by the stepping alone (21 % in 3 s in the test's ideal case; with drag, as in
  use, it loses). Do not reward the prey's energy as such.
- The surface: the forces scale with how wet each piece is, so a body can leave the water; this is not yet checked by known answers.
- Rewards are the trainer's matter. From `step()`: kg bitten off, time to the first hold, muscle work, tiredness. From `E.teeth`: `N` (pressing now),
  `pull`, `held`, `work` (the mouth's books, J). From `E.S`: everything of the body (`E.S.body` is the skeleton: `ang`, `w`, `tq`, `load`, `pos`).
