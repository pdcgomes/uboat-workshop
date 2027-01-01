// Every word and picture on the page that is likely to change. Facts come from README.md, ROADMAP.md and src/boats.js.
export const REPO = 'https://github.com/pdcgomes/uboat-workshop';
export const SIM = '/sim/index.html';

export const conditions = [
  { id: 'calm', name: 'Calm', text: 'Long, low swell. The sky lies in the water almost unbroken.' },
  { id: 'moderate', name: 'Moderate', text: 'The everyday Atlantic. The hull throws its own waves into the sea it meets.' },
  { id: 'rough', name: 'Rough', text: 'Crests break one by one, and each leaves its patch of foam behind.' },
  { id: 'storm', name: 'Storm', text: 'Seas of 7 to 9 metres bury the bow and drain off again.' },
  { id: 'dusk', name: 'Dusk', text: 'The same sea under a low sun, with clouds that have real volume.' },
  { id: 'night', name: 'Moonlight', text: 'What is left when the sun has gone: a path of light, and the shape of the boat.' },
];

export const rooms = [
  { img: 'control', name: 'Control room', text: 'Ballast levers, diving planes, the periscope well and the ladder to the tower.' },
  { img: 'diesel', name: 'Diesel room', text: 'Two nine-cylinder engines. Cranks, valves and gauges follow the telegraph.' },
  { img: 'bow', name: 'Bow torpedo room', text: 'Four tubes, with the full loading and firing drill.' },
  { img: 'captain', name: 'Captain’s quarters', text: 'Oak, a curtain instead of a door, and the sound room across the passage.' },
];

export const boats = [
  { id: 'iid', plan: [1400, 431], name: 'Type IID', role: 'Coastal boat', length: 43.97, crew: '25', year: 1940 },
  { id: 'viic', plan: [1800, 393], name: 'Type VIIC', role: 'Atlantic workhorse', length: 67.1, crew: '44 to 52', year: 1940 },
  { id: 'ixc40', plan: [2000, 389], name: 'Type IXC/40', role: 'Ocean raider', length: 76.76, crew: '48 to 56', year: 1942 },
  { id: 'xxi', plan: [2000, 430], name: 'Type XXI', role: 'Electric boat', length: 76.7, crew: '57 to 60', year: 1944 },
];

export const methods = [
  { name: 'Waves', text: 'An ocean spectrum, summed on the graphics card. The boat adds its own waves from its hull lines, after thin-ship theory.' },
  { name: 'Water on steel', text: 'Each side of the hull has its own water level at every moment. Foam travels in coordinates that follow the plating, so it stays with the water.' },
  { name: 'Water on deck', text: 'A small flow simulation carries each sea off the planks, and out through flood slots that are real openings.' },
  { name: 'Light', text: 'Sunlight is bent through the simulated waves and lands on hull, skin and sand. From below, the surface is a mirror with one round window.' },
  { name: 'Clouds', text: 'Real volume, after published work, lit from day to dusk to moon.' },
  { name: 'Animals', text: 'Their swimming follows published measurements of how each kind moves. Backs, fins and flukes move the water as they pass.' },
];

export const roadmap = [
  {
    id: 'done', when: 'In the water', note: 'You can play all of this today.',
    items: [
      ['Four boats', 'With blueprints and a cutaway, one of them fitted out room by room.'],
      ['Working stations', 'Diving and trim, diesels, motors, torpedoes, hydrophones, radar, Enigma and radio.'],
      ['The sea', 'From calm to storm, above the surface, below it and right at the waterline.'],
      ['Seventeen kinds of animal', 'Whales, dolphins, sharks, fish, jellyfish and seabirds, in their first version.'],
    ],
  },
  {
    id: 'now', when: 'On the bench', note: 'Being built now.',
    items: [
      ['Every animal once more', 'Shape, skin, swimming and surfacing, each judged against footage and measurements. All earlier passes were withdrawn, because plain faults had got through.'],
      ['The first reef', 'Rock, sand, corals and the animals that live there, grown by rules rather than placed by hand.'],
      ['A diver', 'Buoyancy, trim, fin strokes and every breath worked out from physics.'],
    ],
  },
  {
    id: 'next', when: 'Next', note: 'Designed, and waiting for its turn.',
    items: [
      ['A skeleton for every animal', 'Joints with limits, stiffness and weight, moved by muscles and by the water.'],
      ['Water that answers to the whole body', 'A patch of sea pushed by the real shape, fins and flukes included.'],
      ['Water on the lens', 'It runs off in sheets, then rivulets, then drops, and dries.'],
      ['A glowing wake', 'Bioluminescence, set off at night wherever the water is disturbed.'],
      ['Whale calls on the hydrophone', 'And the other sounds of the sea.'],
    ],
  },
  {
    id: 'later', when: 'Later', note: 'In this order: the rich ocean first, the war patrol last.',
    items: [
      ['Real places around the globe', 'A whole reef, then cenotes, then Silfra in Iceland. Each with its own animals, seabed, water colour and dive map.'],
      ['A ship lost, and the wreck she leaves', 'She sinks in the simulation and lies as she fell. Then come years of rust, growth and life.'],
      ['A whole patrol', 'From harbour to harbour, with a true chart at the end that shows what everyone really did.'],
      ['The encyclopaedia', 'Built on sourced data for 1,173 boats.'],
    ],
  },
] as const;

/** Everything a visitor can open. The files come from benches.json and scripts/copy-sim.mjs. */
export const REEF = '/try/reef/reef.html';
export const places = [
  { href: SIM, img: 'sea-dusk', name: 'The U-boat workshop', text: 'Take her to sea, dive, walk through the rooms, work the stations and call a whale. Ready to play, and still growing.', act: 'Go aboard' },
  { href: REEF, img: 'reef', name: 'The reef', text: 'Swim round a small reef in the Andaman Sea. Look for the clownfish, the moray and the rays. Work in progress.', act: 'Go for a swim' },
];
export const benches = [
  { href: '/sim/bench.html', img: 'b-animals', name: 'Sea animals', text: 'One animal at a time, as skeleton or with skin, in slow motion, beside the measured range of the real one.' },
  { href: '/try/reef/clown.html', img: 'b-clown', name: 'Clownfish and anemone', text: 'Follow one fish, or stroke a hand through the arms.' },
  { href: '/try/diver/diver/template/index.html', img: 'b-reefanimals', name: 'Reef animals', text: 'Two morays, a ray and a clownfish, each by itself.' },
  { href: '/try/diver/diver/index.html', img: 'b-diver', name: 'The diver', text: 'Buoyancy, trim and kicks, with the forces drawn in. Never for planning a real dive.' },
  { href: '/try/breath/bubbles/breath.html', img: 'b-breath', name: 'One breath', text: 'A diver’s breath rises and breaks at the surface. Slow it down, or swim up with it.' },
  { href: '/try/breath/bubbles/index.html', img: 'b-bubble', name: 'One bubble', text: 'Set its size and see its speed, shape and wobble beside the expected ones.' },
  { href: '/try/air/air/index.html', img: 'b-air', name: 'Falling water', text: 'Water pours from a slot in the hull, drags air down and lets it rise again.' },
  { href: '/try/reef/coral.html', img: 'b-coral', name: 'Corals', text: 'Eighteen kinds of coral, sponge and weed, each grown from a seed.' },
  { href: '/try/reef/ground.html', img: 'b-ground', name: 'The ground', text: 'Bare rock, ledges and sand, before anything lives there.' },
  { href: '/try/reef/sandcloud.html', img: 'b-sand', name: 'Sand', text: 'Drag a finger through it to stir it up, and watch it settle.' },
];
