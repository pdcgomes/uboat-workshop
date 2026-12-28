# Moving water on a reef: what to simulate, what to fake

For the coral reef and every later place with solid ground. More, with the flow formula and numbers: [`seascape/science.md`](seascape/science.md), sections 5 and 6. Rule: fake what we can, simulate what we must. The test is the eye: does everything move together, and does each thing answer in its own way?

## What research says
Only summaries and extracts were read so far, not the full texts. First step when this starts: read the ones marked *.

**Water.** Waves and corals work on each other: the layer of water between corals moves less than the water above ([a study from Duke](https://dukespace.lib.duke.edu/server/api/core/bitstreams/d998b276-ffbd-422c-9e92-4cfddcf6c50d/content)). * [A framework for the flow through reefs](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9847983/) gives the ratio of the speed inside the reef to that above it from the shape and cover of the corals: a ready formula instead of a simulation.

**Sand.** Swell lays ripples about .65 times as far apart as the water travels to and fro, about .17 as high as they are far apart ([Yue and others 2023](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/selection-of-vortex-ripple-dimensions-in-sinusoidal-oscillatory-flows-part-1-ripple-dimensions-and-fluid-kinematics/ED59E2FFF34B7DD0FFD9E0C847F62F98), [Nienhuis and others 2014](https://dspace.mit.edu/handle/1721.1/97905)); less in coarse sand. When the water turns, small whirls full of sand leave the crests ([Ruessink and others 2015](https://dspace.library.uu.nl/bitstream/handle/1874/325198/jmse_03_01568.pdf?sequence=1)). No trustworthy figure found yet for the speed at which sand starts to creep and to stream in veils; [new field work](https://eos.org/articles/how-does-sand-move-new-observations-challenge-prevailing-formulas) doubts the usual formulas.

**Garden eels.** * [Ishikawa and others 2022](https://cob.silverchair.com/jeb/article-split/225/8/jeb243655/275099/Effects-of-prey-density-and-flow-speed-on-plankton) filmed them in a flume: straight in slow water; as it speeds up they curve and draw back into the burrow, which cuts the drag by about 57 %. Near .25 m/s they feed less; [one summary](https://www.eurekalert.org/news-releases/959402/) says they vanish altogether.

**Fish that hold their place.** In water that swings to and fro the dear part is turning round, not the change of speed ([surgeonfish](https://cob.silverchair.com/jeb/article-split/223/6/jeb212795/223678/Swimming-in-unsteady-water-flows-is-turning-in-a)); a surfperch needed about half as much oxygen again as in steady flow ([study, from an extract](https://www.mbl.ku.dk/jfsteffensen/FHL/Publications/ConPhys%202020%20SMLuongo.pdf)). Deep-bodied fish that row with their breast fins do best. No study found yet on fish that shelter behind coral heads.

**Sea fans and soft corals.** Fans stand across the main current, so their direction shows where it comes from ([overview](https://scilit.net/publications/6119c044ddb328ea252a85f05cb3f325)); they give way, so that the drag grows only in step with the speed ([Gorgonia ventalina](https://meetings-archive.aps.org/dfd/2015/r40/8/)). Among leather corals some lie down in strong flow and others stay stiff. So stiffness belongs on each kind's card.

## How others did it
- * [God of War, wind](https://gdcvault.com/play/1025972/Wind-Simulation-in-God-of) and [vegetation](https://gdcvault.com/play/1026036/Interactive-Wind-and-Vegetation-in), GDC 2019: one field of moving air that all plants read, bending without bones.
- [Ghost of Tsushima](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-): mostly one direction, with whirls added where they are seen.
- * [Weta FX, plants](https://www.wetafx.co.nz/assets/Uploads/PDFs/plantsPaper.pdf): underwater plants simulated beforehand for several directions of current, then used in great numbers with shifted timing.

## Simulate or fake (proposal)
| Part | How | Why |
|---|---|---|
| Current and swell | formula, one for the whole place | smooth, cheap, the same for all who read it |
| Slower between corals | formula from the reef's shape | published |
| Eddies behind rocks | worked out once for each place, then played with moving noise | nobody can check a single eddy, but all see when things do not move together |
| Sea fans, soft corals, anemones | a spring for each kind that follows the water late; near ones several joints, far ones one | the lag is what looks alive |
| Fish that hold their place | simulated: they swim against the water they feel | the eye sees at once when a tail does not fit the movement |
| Animals that drift | carried by the water | costs nothing |
| Ripples in the sand | drawn from the ratio above, direction from the swell | nobody watches them form |
| Veils of sand, puffs from the crests | particles in the same water, only near the bottom and the camera | seen, never touched |
| Visibility | one number that follows the strength of the water | enough |

Order: calm and clear, then gentle swell, then current with sand.
