// Every word and picture on the page that is likely to change. Facts come from README.md, ROADMAP.md and src/boats.js.
export const REPO = 'https://github.com/pdcgomes/uboat-workshop';
export const SIM = '/sim/index.html';

export const conditions = [
  { id: 'calm', name: 'Calm', text: 'Just a long, low swell. You can see the sky reflected in it.' },
  { id: 'moderate', name: 'Moderate', text: 'A fairly ordinary day in the Atlantic. Look for the waves the boat makes itself.' },
  { id: 'rough', name: 'Rough', text: 'The crests start to break, and the foam stays on the water for a while.' },
  { id: 'storm', name: 'Storm', text: 'Waves of 7 to 9 metres. The bow goes right under and comes back up.' },
  { id: 'dusk', name: 'Dusk', text: 'A low sun. Probably the best time to look at the clouds, which are fully 3D.' },
  { id: 'night', name: 'Moonlight', text: 'No sun, only the moon on the water. You can still make out the boat.' },
];

export const rooms = [
  { img: 'control', name: 'Control room', text: 'Ballast levers, diving planes and the periscope well. The ladder goes up to the tower.' },
  { img: 'diesel', name: 'Diesel room', text: 'Two engines with nine cylinders each. Change the order on the telegraph and the cranks, valves and gauges follow.' },
  { img: 'bow', name: 'Bow torpedo room', text: 'Four tubes. You can go through the whole loading and firing drill.' },
  { img: 'captain', name: 'Captain’s quarters', text: 'Mostly oak, with a curtain for a door. The sound room is just across the passage.' },
];

export const boats = [
  { id: 'iid', plan: [1400, 431], name: 'Type IID', role: 'Coastal boat', length: 43.97, crew: '25', year: 1940 },
  { id: 'viic', plan: [1800, 393], name: 'Type VIIC', role: 'Atlantic workhorse', length: 67.1, crew: '44 to 52', year: 1940 },
  { id: 'ixc40', plan: [2000, 389], name: 'Type IXC/40', role: 'Ocean raider', length: 76.76, crew: '48 to 56', year: 1942 },
  { id: 'xxi', plan: [2000, 430], name: 'Type XXI', role: 'Electric boat', length: 76.7, crew: '57 to 60', year: 1944 },
];

export const methods = [
  { name: 'Waves', text: 'They start from an ocean spectrum, which says how much of each size of wave a sea has. The boat’s own waves are added on top, worked out from the shape of its hull (thin-ship theory, if you want to look it up).' },
  { name: 'Water on the hull', text: 'The water stands at a different height on each side of the hull, and that is tracked all the time. Foam follows the plating, so it moves with the water.' },
  { name: 'Water on deck', text: 'There’s a small, separate simulation for the water that lands on deck. It runs off the planks and out through the flood slots.' },
  { name: 'Light', text: 'Sunlight bends through the waves before it lands on the hull, the animals or the sand. If you look up from below, the surface is a mirror with a round window in it, same as in real life.' },
  { name: 'Clouds', text: 'Also 3D, and based on published work (see the credits). The sun lights them by day and at dusk, and the moon at night.' },
  { name: 'Animals', text: 'How they swim is based on published measurements for each kind. They also push the water around as they pass.' },
];

export const roadmap = [
  {
    id: 'done', when: 'Done', note: 'You can play with all of this today.',
    items: [
      ['Four boats', 'All with blueprints and a cutaway. So far only one has all its rooms fitted out.'],
      ['Working stations', 'Diving and trim, diesels, electric motors, torpedoes, hydrophones, radar, Enigma and radio.'],
      ['The sea', 'Calm to storm, seen from above, from below or right at the waterline.'],
      ['Seventeen kinds of animal', 'Whales, dolphins, sharks, fish, jellyfish and seabirds. This is the first version, see below.'],
    ],
  },
  {
    id: 'now', when: 'In progress', note: 'What’s being worked on now.',
    items: [
      ['Every animal, again', 'Some obvious mistakes had got past the earlier reviews, so none of those count any more. Shape, skin, swimming and surfacing all get checked against footage and measurements.'],
      ['The first reef', 'Rock, sand, corals and the animals that live there. It grows from a set of rules, so nobody has to place every coral by hand.'],
      ['A diver', 'With proper buoyancy, trim, fin strokes and breathing. You can already try an early version, it’s one of the benches.'],
    ],
  },
  {
    id: 'next', when: 'Next', note: 'Planned, and in some cases already started.',
    items: [
      ['A skeleton for every animal', 'With joints that only bend as far as they should, moved by muscles and by the water.'],
      ['Water that reacts to the whole animal', 'Each one pushes a patch of sea around with its actual shape, fins and tail included.'],
      ['Water on the lens', 'When you come up from a dive it should run off the glass, break into drops and dry.'],
      ['A glowing wake', 'Bioluminescence, basically: at night the water lights up where something disturbs it.'],
      ['Whale calls on the hydrophone', 'Along with other sounds of the sea.'],
    ],
  },
  {
    id: 'later', when: 'Later', note: 'In this order. The ocean comes first and the war patrol can wait.',
    items: [
      ['Real places around the globe', 'A whole reef first, then cenotes, then Silfra in Iceland. Each place gets its own animals, seabed, water colour and dive map.'],
      ['A ship that sinks and becomes a wreck', 'It goes down in the simulation and stays the way it landed. After that come years of rust and growth, and things start living on it.'],
      ['A whole patrol', 'Out of harbour and, with some luck, back again. At the end you get a chart of what everyone was really doing.'],
      ['The encyclopaedia', 'There’s already data on 1,173 boats, with sources. It still needs to be turned into something you’d want to read.'],
    ],
  },
] as const;

/** Everything a visitor can open. The files come from benches.json and scripts/copy-sim.mjs. */
export const REEF = '/try/reef/reef.html';
export const places = [
  { href: SIM, img: 'sea-dusk', name: 'The U-boat workshop', text: 'Take a U-boat out to sea and dive, walk through its rooms or work the stations. You can also call a whale. This is the most complete part so far.', act: 'Go aboard' },
  { href: REEF, img: 'reef', name: 'The reef', text: 'Swim around a small reef in the Andaman Sea. There are clownfish, a moray and some rays, if you can find them. Work in progress.', act: 'Go for a swim' },
];
export const benches = [
  { href: '/sim/bench.html', img: 'b-animals', name: 'Sea animals', text: 'One animal at a time, with its skin on or as a skeleton. Slow it down and compare it with how the real one moves.' },
  { href: '/try/reef/clown.html', img: 'b-clown', name: 'Clownfish and anemone', text: 'Follow a fish around, or run your hand through the anemone.' },
  { href: '/try/diver/diver/template/index.html', img: 'b-reefanimals', name: 'Reef animals', text: 'Two morays, a ray and a clownfish, one at a time.' },
  { href: '/try/diver/diver/index.html', img: 'b-diver', name: 'The diver', text: 'How a diver floats, trims and kicks, with the forces drawn in. Never use this to plan a real dive.' },
  { href: '/try/breath/bubbles/breath.html', img: 'b-breath', name: 'One breath', text: 'Where the air goes when a diver breathes out. You can slow it down, or swim up with it.' },
  { href: '/try/breath/bubbles/index.html', img: 'b-bubble', name: 'One bubble', text: 'Pick a size and check whether the speed, shape and wobble are what they should be.' },
  { href: '/try/air/air/index.html', img: 'b-air', name: 'Falling water', text: 'Water pours out of a slot in the hull and takes air down with it. The bubbles then come back up.' },
  { href: '/try/reef/coral.html', img: 'b-coral', name: 'Corals', text: 'Eighteen kinds, if you count the sponges and weeds. Press Grow and watch.' },
  { href: '/try/ground/ground.html', img: 'b-ground', name: 'The ground', text: 'Just rock, ledges and sand. Nothing lives here yet.' },
  { href: '/try/reef/sandcloud.html', img: 'b-sand', name: 'Sand', text: 'Drag a finger over it to stir it up, then wait for it to settle.' },
];
