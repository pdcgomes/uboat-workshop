# Roadmap

Target device: a phone at high picture detail, often held close to the hull. Published methods come before own inventions.

## In progress, on the branch `water-preview`

- **The sea at the hull:** foam that follows the plating, flood slots as real openings with water pouring out, bow spray, water draining off the deck after a sea.
- **The sea seen from below:** sky and boat through the round window overhead, a mirror of hull and depths around it, plumes where water falls in from the slots.
- **One sea height for the boat and the picture** (done): the boat, its waterline and the camera ride on the sea as drawn, read back from the graphics card (`src/drawn.js`); 5 cm off on average in a calm sea, 7 cm in a moderate one, 17 cm in a storm.
- **Turning:** rudder orders, turning circle, loss of speed and lean after the Type VII C manual; a wake that curves along her track, animals that follow or give way. The edges of the wake are still being refined.
- **Sound:** sea, hull, engines, the muffled world under water and the animals, in work.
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

1. **Turning:** a heading for the boat, waves and light fixed to the sea, a curved wake, different seas from ahead, abeam and astern.
2. More sharks: mako, oceanic whitetip, porbeagle, thresher.
3. Glowing wake at night, where disturbed water sets off bioluminescence.
4. Whale calls and other sea sounds on the hydrophone.

## Later

- Interiors of the other three boats.
- The encyclopaedia, built on the data in `research/`.
- Overcast and storm skies with the new cloud model; clouds that grow and dissolve.
- A whole patrol with a sea of its own: see [`PATROL_PLAN.md`](PATROL_PLAN.md).
- Perhaps rain and lightning.
