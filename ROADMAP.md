# Roadmap

Target device: a phone at high picture detail, often held close to the hull. Published methods come before own inventions.

## In, and still being refined

- **The sea at the hull:** foam that follows the plating, flood slots as real openings with water pouring out, bow wave and spray, water draining off the deck after a sea, one sea height for the boat and the picture.
- **The sea seen from below** and at the waterline: sky and boat through the round window overhead, plumes where water falls in from the slots.
- **Turning:** rudder orders, turning circle, loss of speed and lean after the Type VII C manual; a wake that curves along her track.
- **Sound:** waves, wind, diesels, screws, tanks, animals, the muffled world under water, and the rooms. To come: each room's own machines and actions.
- **Animals at the surface:** swell over a rising back, white water along the skin, rings, foam and footprints, water running off flukes. To come: skin that dries with time.
- **A storm:** seas of 7 to 9 m that break over the boat.
- **Clouds** with real volume, after published work and with the density model of three-clouds.
- **Sea life:** sharks, whales, dolphins, jellyfish, shoals and seabirds. In work: a truer pilot whale.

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
