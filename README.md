# Undersea

A 3D world beneath the surface, made to be explored. It began as a workshop of German U-boats, from blueprints to working machinery, and that is what this version holds; reefs, divers and wrecks are being built. Made with [three.js](https://threejs.org). It runs in the browser, on a computer or a phone, with nothing to install and no build step.

![A Type IXC/40 under way](docs/img/under-way.jpg)

## What is in it

- **Four boats**, generated from their real dimensions: Type IID, VIIC, IXC/40 and XXI. Each has a blueprint drawn from its own 3D model.
- **The Type IXC/40 fitted out room by room:** control room, diesel and motor rooms, torpedo rooms, radio and sound rooms, galley, captain's quarters and wardroom.
- **Working stations:** diving and trim, diesel engines, electric motors and battery, torpedo loading, firing and attack calculator, hydrophones that compute what they hear, radar, Enigma and radio.
- **The sea around it:** waves computed on the graphics card, from calm to storm, with wake, foam, spray and water pouring from the hull, by day, at dusk and at night.
- **Clouds and sea life:** clouds with real volume; sharks, whales, dolphins, jellyfish, shoals and seabirds that visit the boat.
- **A research collection:** sourced data on 1,173 boats, 62 types and 73 pieces of equipment, meant for a later encyclopaedia.

## The sea and the boat

Most of the work goes into the water, and above all into the place where it meets the steel. Nothing here is filmed or painted: every wave, streak of foam and falling sheet of water is computed while you watch.

![](docs/img/waterline.jpg)
**At the waterline.** The camera floats beside the boat, half under water, and the sea washes up and down across the lens. It stays there when the boat dives, and sees it sink away.

| | |
|---|---|
| ![](docs/img/sea-along-hull.jpg) **The sea against the hull.** Each side has its own water level at every moment. Waves are thrown back by the plating, and foam is carried in coordinates that follow the steel, so it stays with the water instead of sliding over it. | ![](docs/img/water-running-off.jpg) **Water leaving the hull.** As the boat lifts, a film runs down the plating and the flood slots empty. The slots are real openings with their own water level behind them. |
| ![](docs/img/bow-rising.jpg) **Taking a sea.** The boat pitches and heaves with its real weight in the waves it meets. Spray forms where water is actually thrown up. | ![](docs/img/bow-cutting.jpg) **Cutting through.** The bow wave follows thin-ship theory for the hull's real lines and speed. |
| ![](docs/img/storm-deck-draining.jpg) **A storm over the deck.** When a sea has passed, the water on the planks runs off to the sides, driven by a small flow simulation on the deck, and pours out of the slots. | ![](docs/img/storm-from-tower.jpg) **From the tower.** Seas of 7 to 9 metres bury the bow and drain off again. |
| ![](docs/img/from-below.jpg) **From below.** The surface is a mirror except for the window overhead. Bubbles hang in plumes where the slots pour into the sea, and light falls through the waves in moving shafts. | ![](docs/img/dusk.jpg) **Dusk.** The same sea under a low sun, with volume clouds. |
| ![](docs/img/bow-wave.jpg) **Full ahead in a quiet sea.** The bow wave stands at 18 knots, dark where the water is thick and white where it breaks along the plating. | ![](docs/img/turning.jpg) **Hard over.** The stern swings out, the wake bends with the track, and the foam stays where the boat left it in the sea. |

How it works, in short: the waves come from an ocean spectrum computed on the graphics card. The boat's own waves are added from its hull lines. Foam, wall water, spray and the water on deck are separate small simulations that share one description of where the sea stands at the hull. It is built to run on a phone.

## Visitors

Sharks, whales, dolphins, jellyfish, shoals and seabirds come and go, depending on waters, depth, weather and time of day. Their swimming follows published measurements of how each kind moves.

| | |
|---|---|
| ![](docs/img/blue-shark.jpg) **A blue shark** inspects the submerged boat, with sunlight playing over the hull. | ![](docs/img/dolphins.jpg) **Common dolphins** at the bow. |

![](docs/img/breach.jpg)
**A humpback breaches.** It does so on about one visit in eight; more often it dives with its flukes in the air. While an animal is near, buttons under "Behaviour" ask it for the rare things: a leap, or a dive with the tail up.

![](docs/img/humpback-dive.jpg)
**A humpback goes down.** Water runs off the trailing edge of the flukes in threads that break into beads.

![](docs/img/pilot-whales.jpg)
**Pilot whales at the surface.** Animals move the water as the boat does: it rises over a back before it breaks through, runs white along the skin, and carries rings, foam and smooth footprints away from a fall or a dive.

## Inside the boat

The rooms of the Type IXC/40 are modelled from drawings, photographs and measurements, and their machinery works: valves, gauges, engines and tubes follow what the boat is doing.

| | |
|---|---|
| ![](docs/img/control-room.jpg) **Control room.** Ballast levers, planes, periscope well and the ladder to the tower. | ![](docs/img/diesel-room.jpg) **Diesel room.** Two nine-cylinder engines whose cranks, valves and gauges run with the telegraph. |
| ![](docs/img/bow-torpedo-room.jpg) **Bow torpedo room.** Four tubes with the full loading and firing drill. | ![](docs/img/captains-quarters.jpg) **Captain's quarters.** Oak, a curtain instead of a door, and the sound room across the passage. |

![](docs/img/cutaway.jpg)
**The cutaway** shows how it all fits together, with the sea still moving around it.

## Run it

    python3 -m http.server 8000

Then open http://localhost:8000. Any static file server will do. Opening `index.html` directly will not work, because browsers do not load modules from files.

It needs a browser with WebGL 2. Add `?detail=light`, `?detail=medium` or `?detail=high` to the address to choose the picture detail; it can also be changed in the app.

## Test it

    npm test                 # wave heights, Enigma, hydrophones, hull geometry
    node tools/sim.cjs       # the simulations in Chromium, needs Playwright

## Find your way around

| Path | Contents |
|---|---|
| `src/boats.js` | Dimensions, hull lines and compartments. Add an entry here to add a type |
| `src/` | Hull, rooms, machinery, sea, sky and rendering |
| `src/stations/` | The machinery and instrument stations |
| `research/` | Boat, type and equipment data with sources, see its [README](research/README.md) |
| `vendor/` | three.js, bundled |
| `tools/` | Tests and picture tools |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | What each source file does |
| [`docs/glossary/`](docs/glossary/README.md) | The words for water, waves, foam, animals, movement and picture faults, explained |
| [`ROADMAP.md`](ROADMAP.md) | What is done and what comes next |
| [`PATROL_PLAN.md`](PATROL_PLAN.md) | A plan for simulating a whole patrol |

`main` holds the version that is finished; work in progress lives on its own branches.

## Spoilers

This began as a companion to reading *Shadow Divers* by Robert Kurson. Some records in `research/boats.json` give away the book. They are flagged, and the app must not show them unasked. Do not browse that file if you are still reading.

## Credits and licences

- three.js, MIT, see `vendor/THREE-LICENSE.txt`.
- Cloud shape maps and density model from [@takram/three-clouds](https://github.com/takram-design-engineering/three-geospatial), MIT, see `assets/clouds/LICENSE.txt`.
- Water in the soundscape: cut from ["Oceanwavescrushing.ogg"](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg) by Luftrum, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), changed as described in `assets/sound/CREDITS.txt`.
- Humpback song: ["Humpbackwhale2.ogg"](https://commons.wikimedia.org/wiki/File:Humpbackwhale2.ogg), CC0.
- The research data has its own licences and sources, see `research/README.md`.
- No licence has been chosen yet for the rest of the project.

## About the subject

These boats were weapons. Most of the men who served in them died, and so did tens of thousands of merchant seamen. The project is about engineering and history, and it shows no Nazi symbols.
