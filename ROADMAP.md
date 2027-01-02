# Roadmap

Target device: a phone at high picture detail, often held close to the hull. Published methods come before own inventions.

The same roadmap as a board, with states and a log: `.atelier/roadmap.canvas.json`, drawn with [Atelier](https://github.com/pdcgomes/atelier). Change both together.

## Done

- **Four boats:** Type IID, VIIC, IXC/40 and XXI, with blueprints and cutaway. The IXC/40 is fitted out room by room.
- **Working stations:** diving and trim, diesels, motors and battery, torpedoes and attack calculator, hydrophones, radar, Enigma and radio.
- **The sea at the hull:** foam that follows the plating, flood slots as real openings, bow wave and spray, water draining off the deck, storm seas of 7 to 9 m that break over the boat.
- **The sea from below** and at the waterline, with the sky and the boat through the round window overhead.
- **Turning:** rudder orders, turning circle, loss of speed and lean after the Type VIIC manual, and a wake that curves with her.
- **Clouds** with real volume, after published work.
- **Sound** above and below the water, and in the rooms.
- **Sea life, first version:** 17 kinds of whales, dolphins, sharks, fish, jellyfish and seabirds, and the water they move.
- **Full screen** when the phone is turned, and a [glossary](docs/glossary/README.md).

## Now: every animal once more

Each animal passes three reviewers, each harder to please than the one before: a biologist, a wildlife camera operator and a creature effects supervisor. Judged one by one: shape, skin, swimming under water, and coming up and going down. Where each animal stands: `.atelier/animal-panel.canvas.tsx`. On 26 December all earlier passes were withdrawn, because plain faults had got through; what counts now is written in [docs/animal-standard.md](docs/animal-standard.md).

| Step | What | State |
|---|---|---|
| 1 | Survey of all animals beside photographs | done |
| 2 | Pilot whale: new body and skin | to be judged again under the new standard |
| 3 | Whales at the surface: the back slides over like a rope over a drum | in progress, to be judged again under the new standard; the humpback's movement is being rebuilt, its leap and dive jerked |
| 4 | Fulmar, great shearwater, storm petrel: new bodies, wings and flight | paused |
| 5 | Swimming under water: measured against the real animals, then corrected | in progress; to be rebuilt on a skeleton |
| 6 | Light on skin for all: bright backs, darker bellies, moving light from the waves | in progress |
| 7 | Common dolphin | new body and skin are in; to be judged again under the new standard |
| 8 | Skin and white water of humpback, sperm and fin whale; the shape of each kind's blow | in progress |
| 9 | Mackerel, blue shark, compass jellyfish | after the whales |
| 10 | Great white, hammerheads, bluefin tuna, porpoise, mauve stinger | after step 9 |
| 11 | Remoras and pilot fish: with the sharks in the main simulation; on whales and dolphins still to come | partly done |

## Next

**In the week of 4 January, when it is quiet: put the code in order.** Old copies out, the diver onto the real files, then every file into a folder by what it is (primitives, sea, body, things, scenes, benches), with a test that watches it. What becomes of the copies: [docs/copies.md](docs/copies.md).

1. A benchmark for the animals: checked photographs and a sheet with measures for every kind, and what must be exact, what follows from a rule and what may be faked ([docs/animal-standard.md](docs/animal-standard.md)). Written for 16 kinds, birds later; all earlier passes were withdrawn.
2. An animal bench: a page of its own that shows one animal as skeleton or with skin, in slow motion, with live graphs and the range of the real animal behind them; later the water too. First version ready. Animals are finished there before they go into the main simulation.
3. A skeleton for every animal: joints with limits, stiffness and weight, moved by muscles and the water, and a test bench that measures every movement without pictures.
4. Water that answers to the whole body of every animal: a small simulated patch of sea, pushed by the real shape with fins and flukes, in place of effects placed by hand. In progress.
5. No sudden changes anywhere. The water over a whale's back used to jump and no longer does; the same check follows for everything else: a change of sea state or light, the camera, the boat's controls, animals coming and going.
6. Sperm whale and great white shark: movement measured against the blue shark and the literature, then body and skin.
7. More rare behaviour on request. The buttons are in, for the humpback's leap, the tail-up dive of humpback and sperm whale, and the high leap of dolphins. Next in order of worth: sperm whales asleep upright under water, tuna hunting at the surface, the humpback's flipper slap, a pilot whale looking out. Each kind only does what it really does in the open Atlantic.
8. Skin that dries with time after an animal has come up.
9. Water on the lens: when the camera comes up from under water, water runs off the glass in sheets, then rivulets and drops, thins and dries completely within a few seconds. While the camera sits at the waterline, every slosh wets the glass again. A polish step, after the animals.
10. Small signs of life, up close, as final polish: the great white rolls its eyes back when it bites; blue shark and hammerheads draw a pale third eyelid over the eye; whales and dolphins blink slowly; their blowholes open for the blow and the breath in, and shut before the water closes over them; seabirds blink quickly and shut their eyes as they hit the water; fish cannot blink, so their eyes turn. Only drawn when the camera is near.
11. Air bubbles and plumes, as from a diver breathing in deep blue water: wobbling domes ahead and a cloud of small bubbles behind, silver from the side and from below, growing, splitting and joining as they rise, breaking in a ring at the surface, with their sound. A simulation from physics, not a copy of footage: each bubble moved by buoyancy, drag and the wake of the one ahead, the water set moving by them and carrying them in turn, gas that expands as the pressure falls. Films of real dives are the test: what they show has to come out by itself. Tried out on a bench of its own first. The same bubbles then serve the boat's tanks, a leaking hull and the whales.
12. Sound: each room's own machines and actions.
13. More animals: tiger shark, bull shark, whale shark, mako, oceanic whitetip, porbeagle and thresher; the orca; seals, a new kind of skeleton: harbour and grey seal first, harp and crabeater seal once there is an ice habitat.
14. Glowing wake at night, where disturbed water sets off bioluminescence.
15. Whale calls and other sea sounds on the hydrophone.

## Later

In this order: the rich ocean first, the war patrol last.

1. **Ocean habitats:** the engine as a general ocean simulation, with real places around the globe, their animals and seabeds, and the U-boat as its first experience. In order: the foundation (research, then a seascape workshop that makes ground, coral and growth by rules, for every later place), place cards with their water colour, a coral reef from a small patch to a whole reef, first calm and clear, later with currents; then cenotes; then Silfra in Iceland, a flooded crack in the lava with some of the clearest water there is; the globe last. Shoals grow with the places: first fish that flee, split and close again, then hunters on the reef, then the bait ball in the open ocean, and one day a whole [sardine run](docs/shoals.md). Every place also gets a **dive map**: a flat one with depth lines, relief shading, reef, rock, sand and marked sights, and the same site as a small relief model to turn, both drawn from the place itself so that they always match. You plan a dive on it, see where you are, or jump straight to a sight; walls and caves are also shown from the side. Every hard part gets a bench of its own first. The foundation has started. The rule for every place: [the closer, the more there is](docs/closeup.md). References: [shoals](docs/shoals.md), [moving water](docs/currents.md).
2. **Destruction, sinking and the wreck it leaves:** depth charges, torpedo hits or a storm damage a ship the way they really did, up to her loss. The wreck habitat is made from the outcome, not modelled backwards from a sunken ship: she sinks in the simulation, lies on the sand as she fell, and years of rust, growth and life follow. See below.
3. **A whole patrol** with a sea of its own: see [`PATROL_PLAN.md`](PATROL_PLAN.md).
4. **The encyclopaedia,** built on the data in `research/`, and the interiors of the other three boats.

Alongside all of it: **short articles about the making**, one subject each (the boats, foam and waves, clouds, whales, a diver's breath, the reef, sand, the clownfish), told with the pictures from every stage, failures included. The pictures are being kept from now on.

Fitted in where they suit: overcast and storm skies with the new cloud model, clouds that grow and dissolve, perhaps rain and lightning.

## Milestone: destruction

The cause decides the damage, and the damage decides how she sinks. No canned animation: distance, depth, side and strength of the explosion go in, and the rest follows.

1. **The explosion under water.** A shock wave first, then a gas bubble that swells, collapses and swells again while it rises, then the dome of spray and the column of water at the surface. Shape and timing change with charge and depth, after published work on underwater explosions. Seen from above and from below, and heard: a sharp crack, then the rumble of the bubble.
2. **What it does to the boat.** The shock is worked out for each part of the hull from distance and angle. Far away: she shakes, lamps go out, glass breaks, paint and cork come down. Nearer: leaking glands and valves, cracked battery cells, engines off their beds, jammed planes. Very near: dented plating between the frames, torn tanks, a split pressure hull.
3. **Plating that really gives way.** The outer hull and the pressure hull bend, tear and open; the hole shows the frames, tanks and rooms that are already modelled behind it.
4. **Flooding.** Water comes in through the actual hole, faster with depth, and spreads from room to room past open or shut bulkhead doors. Air is squeezed, trim and list follow from the weight of the water. Pumps, blowing tanks and speed work against it, and sometimes win.
5. **Sinking.** On the surface: by the bow, by the stern or breaking in two, with escaping air, oil and wreckage. Under water: past the depth she can bear, bulkhead by bulkhead, down to the sea bed.
6. **What is left.** Oil, foam, debris and dead water left on the sea where she went.
7. **Slow motion and cutaway** for every hit, to follow what breaks in which order, and a report of the damage afterwards.

Checked against sources: the Royal Navy's and US Navy's reports on damaged and captured boats, war-time trials with charges against test hulls, and the types' own strength figures.

In steps that each stand alone: the explosion by itself, then shaking and small damage, then flooding and trim, then torn plating, then the sinking. Flooding and trim are also what the patrol needs later in its hunted stage, and the boat on the sea bed, as the sinking left her, becomes the wreck habitat. The plating is the hardest part: a phone cannot compute a hull breaking, so it has to be worked out beforehand in pieces and patterns and then driven by the actual hit.
