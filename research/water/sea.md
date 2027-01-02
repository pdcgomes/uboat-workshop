## The sea and the boat

Most of the work goes into the water, and above all into the place where it meets the steel. Nothing here is filmed or painted: every wave, streak of foam and falling sheet of water is computed while you watch.

| | |
|---|---|
| ![](docs/img/sea-along-hull.jpg) **The sea against the hull.** Each side has its own water level at every moment. Waves are thrown back by the plating, and foam is carried in coordinates that follow the steel, so it stays with the water instead of sliding over it. | ![](docs/img/water-running-off.jpg) **Water leaving the hull.** As the boat lifts, a film runs down the plating and the flood slots empty. The slots are real openings with their own water level behind them. |
| ![](docs/img/bow-rising.jpg) **Taking a sea.** The boat pitches and heaves with its real weight in the waves it meets. Spray forms where water is actually thrown up. | ![](docs/img/bow-cutting.jpg) **Cutting through.** The bow wave follows thin-ship theory for the hull's real lines and speed. |
| ![](docs/img/storm-deck-draining.jpg) **A storm over the deck.** When a sea has passed, the water on the planks runs off to the sides, driven by a small flow simulation on the deck, and pours out of the slots. | ![](docs/img/storm-from-tower.jpg) **From the tower.** Seas of 7 to 9 metres bury the bow and drain off again. |
| ![](docs/img/from-below.jpg) **From below.** The surface is a mirror except for the window overhead. Bubbles hang in plumes where the slots pour into the sea, and light falls through the waves in moving shafts. | ![](docs/img/dusk.jpg) **Dusk.** The same sea under a low sun, with volume clouds. |

How it works, in short: the waves come from an ocean spectrum computed on the graphics card. The boat's own waves are added from its hull lines. Foam, wall water, spray and the water on deck are separate small simulations that share one description of where the sea stands at the hull. It is built to run on a phone.

