# Roadmap

Target device: a phone at high picture detail, often held close to the hull. Published methods come before own inventions.

## In progress, on the branch `water-preview`

- **The sea at the hull:** foam that follows the plating, flood slots as real openings with water pouring out, bow spray, water draining off the deck after a sea.
- **The sea seen from below:** sky and boat through the round window overhead, a mirror of hull and depths around it, plumes where water falls in from the slots.
- **One sea height for the boat and the picture** (done): the boat, its waterline and the camera ride on the sea as drawn, read back from the graphics card (`src/drawn.js`); 5 cm off on average in a calm sea, 7 cm in a moderate one, 17 cm in a storm.
- **Turning:** rudder orders, turning circle, loss of speed and lean after the Type VII C manual; a wake that curves along her track, animals that follow or give way.
- **Sound** (first version in, behind the "Sound" button): waves at the hull, open sea, diesels, screws and motors, the muffled world under water. Wind, storm, the air of the tanks when she dives, drops from the slots and animals are in as drafts; rooms to come.
- **Animals and the water they break** (after the main water, turning and animal work): whales, dolphins and leaping fish should disturb the sea the way the boat does.
  - The sea meets the body along its real outline, with a wet edge, foam and a bow wave that depend on speed, instead of a clean cut through the surface.
  - Water is lifted by a rising back and runs off it in sheets; the skin stays wet and shines.
  - Leaps and fluke-up dives leave an entry splash, a hole that closes, rings and drifting foam.
  - A whale just under the surface bulges it, and each tail stroke leaves a smooth round "footprint".
  - Bodies seen through the surface fade with depth and are broken up by the waves.
  - One sea height for the animals and the picture, first of all. Today they steer by the 70 largest waves (`life.surf()`), which is off from the drawn sea by 11 cm on average in a calm sea and 18 cm in a moderate one. Reading the height from the wave textures should cure that. The boat already does so; `ocean.points(n)` is there for the animals.
- **A storm:** seas of 7 to 9 m that break over the boat. Breaking crests with streaks of foam behind them are still being worked on.
- **Clouds** with real volume, after published work and with the density model of three-clouds.
- **Sea life:** sharks, whales, dolphins, jellyfish, shoals and seabirds. A second pass refines models and movement and adds a humpback whale.

## Next

1. More sharks: mako, oceanic whitetip, porbeagle, thresher.
2. Glowing wake at night, where disturbed water sets off bioluminescence.
3. Whale calls and other sea sounds on the hydrophone.

## Later

- Interiors of the other three boats.
- The encyclopaedia, built on the data in `research/`.
- Overcast and storm skies with the new cloud model; clouds that grow and dissolve.
- A whole patrol with a sea of its own: see [`PATROL_PLAN.md`](PATROL_PLAN.md).
- **Destruction:** depth charges and torpedo hits that damage the boat the way they really did, up to her loss. See below.
- Perhaps rain and lightning.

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

In steps that each stand alone: the explosion by itself, then shaking and small damage, then flooding and trim, then torn plating, then the sinking. Flooding and trim are also what the patrol needs in its hunted stage, so they come first if the patrol does. The plating is the hardest part: a phone cannot compute a hull breaking, so it has to be worked out beforehand in pieces and patterns and then driven by the actual hit.
