# Fish shoals: what to build on

For the coral reef and every later habitat. The aim: thousands of fish that act as one body and still as single animals. The game ABZÛ (Giant Squid, 2016) is the benchmark for how it should feel.

## How ABZÛ did it
- [Creating the Art of ABZÛ](https://gdcvault.com/play/1024409/Creating-the-Art-of-ABZ), talk at GDC 2017 by its creative director; free on the GDC channel. Not watched yet: first thing to do when this starts.
- [Conveying emotions through game design](https://gamedeveloper.com/design/-i-abzu-i-and-the-challenge-of-conveying-emotions-through-game-design) and [an organic, connected world](https://gamedeveloper.com/design/creating-an-organic-interconnected-game-world-in-giant-squid-s-i-abzu-i-), articles by Game Developer. From what is quoted there: small fish are plain meshes drawn many at a time, one draw call for each mesh and species; every fish turns a little in its own way, so that a shoal never tilts all at once; the hard part was how shoals break apart and close again.
- [The 10,000 Fish Game Audio Challenge](https://www.audiokinetic.com/fr/blog/abzu_game_audio): sound for so many animals.

## How real shoals work
- [Katz and others 2011](https://kops.uni-konstanz.de/entities/publication/7f02074e-bea1-4ce3-83af-0af209c47832), forces between golden shiners, measured. Fish mostly speed up and slow down towards their neighbours; lining up comes out of that and is no rule of its own.
- [Tunstrøm and others 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3585391): 30 to 300 fish show three stable states: loose swarm, turning mill, all one way. They change between them.
- [Bacchus and others 2024](https://www.frontiersin.org/articles/10.3389/frish.2023.1294259/full): green chromis, a common reef fish, startled in groups of 4, 8 and 16. Larger groups react as soon, but turn more slowly and flee less far.
- [Paijmans and others 2020](https://ro.uow.edu.au/smhpapers1/1212): why several species keep together in one shoal.
- [Hixon 2015](https://manoa.hawaii.edu/lifesciences/wp-content/uploads/sites/65/2023/08/Hixon-15-in-Mora-book-reef-fish-predation.pdf): hunting on the reef.

## How others simulated it
- [Tu and Terzopoulos 1994, Artificial Fishes](https://www.cs.princeton.edu/courses/archive/spr15/cos426/papers/Tu94.pdf): fish with muscles, eyes that see only part of the water, and habits built on both.

So far only summaries and extracts of these were read, not the full texts.

## What is there already
The mackerel shoal (`src/life/fish.js`): each fish minds its nearest neighbours, keeps its own distance and pace, and a fright runs through the shoal from fish to fish. It is worked out on the processor for up to 420 fish. A reef needs thousands, of many species.

## What it will take
1. A bench for shoals alone, as for single animals, with numbers to check: distance to the neighbour, how well they line up, how fast a fright travels, which of the three states it is in.
2. The rules moved to the graphics chip, for thousands of fish on a phone.
3. Habits for each species: hanging over one coral head, streaming along the edge, turning in a ball, scattering and closing again.
4. Every fish with its own small delay and its own way to turn.

## The showpiece: a giant bait ball in the open ocean
Tens of thousands of small fish, pressed into a turning ball near the surface by hunters from below and from the sides, with birds diving in from above. It lasts minutes and ends with a few scales sinking.

It needs no reef and no seabed, and most of the cast is here already: mackerel as prey; dolphins, tuna, blue sharks and shearwaters as hunters; a fin or humpback whale to end it. This happens in the Atlantic, for instance off the Azores. So it can come before the reef, as the first real test of the shoals.

What makes it hard:
1. **Number.** Tens of thousands of fish at once, near ones with full skin, far ones as a few points, without a visible step between.
2. **Light.** The flash of silver running over the ball, and the shade it throws below itself.
3. **The hunt.** Hunters take turns, the ball opens in front of each one and closes behind it, and splits and joins again.
4. **The surface.** Water boiling above the ball, birds going under, all with the same water as the boat.
