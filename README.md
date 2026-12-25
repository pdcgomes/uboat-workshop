# U-boat workshop

An interactive 3D workshop of German U-boats, from blueprints to working machinery, made with [three.js](https://threejs.org). It runs in the browser, on a computer or a phone, with nothing to install and no build step.

![A Type IXC/40 under way](docs/img/under-way.jpg)

## What is in it

- **Four boats**, generated from their real dimensions: Type IID, VIIC, IXC/40 and XXI. Each has a blueprint drawn from its own 3D model.
- **The Type IXC/40 fitted out room by room:** control room, diesel and motor rooms, torpedo rooms, radio and sound rooms, galley, captain's quarters and wardroom.
- **Working stations:** diving and trim, diesel engines, electric motors and battery, torpedo loading, firing and attack calculator, hydrophones that compute what they hear, radar, Enigma and radio.
- **The sea around it:** waves computed on the graphics card, from calm to storm, with wake, foam, spray and water pouring from the hull, by day, at dusk and at night.
- **Clouds and sea life:** clouds with real volume; sharks, whales, dolphins, jellyfish, shoals and seabirds that visit the boat.
- **A research collection:** sourced data on 1,173 boats, 62 types and 73 pieces of equipment, meant for a later encyclopaedia.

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
| [`ROADMAP.md`](ROADMAP.md) | What is done and what comes next |
| [`PATROL_PLAN.md`](PATROL_PLAN.md) | A plan for simulating a whole patrol |

`main` holds the version that is finished; work in progress lives on its own branches.

## Spoilers

This began as a companion to reading *Shadow Divers* by Robert Kurson. Some records in `research/boats.json` give away the book. They are flagged, and the app must not show them unasked. Do not browse that file if you are still reading.

## Credits and licences

- three.js, MIT, see `vendor/THREE-LICENSE.txt`.
- Cloud shape maps and density model from [@takram/three-clouds](https://github.com/takram-design-engineering/three-geospatial), MIT, see `assets/clouds/LICENSE.txt`.
- The research data has its own licences and sources, see `research/README.md`.
- No licence has been chosen yet for the rest of the project.

## About the subject

These boats were weapons. Most of the men who served in them died, and so did tens of thousands of merchant seamen. The project is about engineering and history, and it shows no Nazi symbols.
