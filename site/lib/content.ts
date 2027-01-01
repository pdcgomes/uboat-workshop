// Words and pictures of the page. A visitor knows nothing about the project, so everything here has to make sense alone.
export const REPO = 'https://github.com/pdcgomes/uboat-workshop';
export const SUB = '/sim/index.html';
export const REEF = '/try/reef/reef.html';

export const weather = [
  { id: 'calm', name: 'Calm' },
  { id: 'moderate', name: 'Breezy' },
  { id: 'rough', name: 'Rough' },
  { id: 'storm', name: 'Storm' },
  { id: 'dusk', name: 'Sunset' },
  { id: 'night', name: 'Moonlight' },
];

export const experiments = [
  { href: '/try/reef/clown.html', img: 'b-clown', name: 'Clownfish', text: 'Follow one around its anemone.' },
  { href: '/sim/bench.html', img: 'b-animals', name: 'Whales and sharks', text: 'See how each one swims, down to the skeleton.' },
  { href: '/try/diver/diver/template/index.html', img: 'b-reefanimals', name: 'Stingray and moray eels', text: 'Look at them up close, one at a time.' },
  { href: '/try/diver/diver/index.html', img: 'b-diver', name: 'Scuba diver', text: 'Add or release air and see what happens. Not for planning real dives.' },
  { href: '/try/reef/coral.html', img: 'b-coral', name: 'Corals', text: 'Pick a coral and watch it grow.' },
  { href: '/try/reef/sandcloud.html', img: 'b-sand', name: 'Sand', text: 'Stir it up with your finger.' },
  { href: '/try/breath/bubbles/breath.html', img: 'b-breath', name: 'A diver’s bubbles', text: 'Follow one breath up to the surface.' },
  { href: '/try/breath/bubbles/index.html', img: 'b-bubble', name: 'A single bubble', text: 'Make it bigger and it starts to wobble.' },
  { href: '/try/air/air/index.html', img: 'b-air', name: 'Falling water', text: 'Water pours into the sea and drags air down with it.' },
  { href: '/try/ground/ground.html', img: 'b-ground', name: 'Seabed', text: 'Rock and sand, before any coral grows on it.' },
];

export const roadmap = [
  { when: 'Ready', items: ['Four submarines, one with a full interior', 'Open sea, from calm to storm', 'Whales, dolphins, sharks and seabirds', 'A first version of the reef'] },
  { when: 'In progress', items: ['More lifelike whales and sharks', 'A bigger, busier reef', 'A scuba diver you can control'] },
  { when: 'Next', items: ['Plankton that glows at night', 'Whale song', 'Water running off the camera when you surface', 'Orcas, seals and whale sharks'] },
  { when: 'One day', items: ['Flooded caves', 'Silfra, the clear-water fissure in Iceland', 'Shipwrecks that turn into reefs', 'A sardine run'] },
];
