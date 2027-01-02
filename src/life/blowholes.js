// Where and how each kind breathes out: the body's side of a blow (place, number and slant of the nostrils, how high it goes and how long it lasts). How the breath flies, hangs and drifts is the same for all (spout.js).
// leak: m3 of air a second it lets go in the last metre before its blowhole is out (estimate: 20 to 40 l/s for .3 to 1 s).
// at, up: share of the length behind the snout and over the joints' line. high: metres for an adult. secs: time in which most of it is out. f, l: slant forward and to the left. wide: [at the foot, towards the top] spread over reach. two: metres between two nostrils. body: how many puffs, size: metres of a puff, thick: 0 to 1, stays: [least, and up to this much more] s. tongues: how far each goes its own way.
const great = { secs: .48, reach: 1.1, f: .03, l: 0, wide: [.07, .19], two: 0, puffs: 310, size: .10, thick: .85, stays: [1.6, 1.7], own: 1.1, tear: .6, near: .05, rough: .4 };
export const HOLES = {
  humpback: { ...great, at: .178, up: .066, leak: .03, high: 3.9, secs: .5, reach: 1.25, wide: [.28, .56], two: .13, puffs: 430, size: .15, thick: .93, stays: [2, 2.6], own: 3.6, tear: .8, src: 'high 3 to 4.9 m (fisheries service of the United States, Stellwagen sanctuary); one bush from two nostrils, out in 1 to 1.5 s, most of it in the first half second, hangs 2 to 4 s: sheet/humpback.md and work/humpback/WATER_PLAN.md, estimates' },
  spermWhale: { ...great, at: .012, up: .068, secs: .48, reach: 1.22, f: .58, l: -.42, wide: [.24, .28], puffs: 270, size: .11, thick: .74, own: 1.1, tear: .8 },
  finWhale: { ...great, at: .18, up: .045 },
  pilotWhale: { at: .11, up: .045, small: 'cloud', near: -.06, rough: .08, more: 1.6 }, dolphin: { at: .142, up: .045, small: 'breath' }, porpoise: { at: .11, up: .045, small: 'breath' },
};
