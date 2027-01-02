// The kit as cards: mass (kg), volume (litres), place on the body (metres, body frame), what moves, what it looks like. est: estimated here, src: number in docs/STUDY.md. All shapes are "modelled after", without lettering.
/** Neoprene foam under pressure: share of the volume left at p bar absolute. Fitted to the measured 70 % at 10 m, 40 % at 60 m, 35 % at 100 m [3]; Boyle alone would leave too little. */
export const foam = p => .12 + .88 * Math.max(.5, p / 1.013) ** -.61;
export const SUIT_CUTS = { full: { name: 'One piece', cover: .93 }, shorty: { name: 'Shorty', cover: .52 }, double: { name: 'Two layers on the trunk', cover: 1.45 } };
/** Where the suit sits, as shares of it. */
const SUIT_AT = { chest: .17, belly: .13, hips: .13, upperarm: .05, forearm: .035, thigh: .125, shank: .075 };
export const suit = (mm, cut, skin) => { const v = SUIT_CUTS[cut].cover * skin * mm; /* m2 times mm is litres */ return { v, m: v * .20 + (v > 0 ? .55 : 0) /* foam and lining; seams, zip. est */, at: SUIT_AT }; };
export const CYLINDERS = {
  al12: { name: 'Aluminium 12 L', V: 12.0, work: 200, m: 16.1, metal: 2.70, valve: .8, d: .203, l: .66, est: 'mass between S80 and S100', src: 2 },
  s80: { name: 'Aluminium S80, 11.1 L', V: 11.1, work: 207, m: 15.1, metal: 2.70, valve: .8, d: .184, l: .66, src: [1, 2] },
  st12: { name: 'Steel 12 L', V: 12.2, work: 232, m: 15.0, metal: 7.85, valve: .9, d: .171, l: .66, src: 2 } };
/** Where the cylinder's axis is behind the back, metres: the back, the pack or plate and wing, then half the cylinder. The sum and the picture both take it from here. */
export const tankY = (c, bcd) => .155 + c.d / 2 + (bcd === 'wing' ? .012 : 0);
/** Outside volume in litres: water volume, metal, brass. m is with the valve. */
export const shellVolume = c => c.V + (c.m - c.valve) / c.metal + c.valve / 8.5;
// Bladders as cells: [x, y, z, share]. The gas goes to whichever are highest.
const ring = () => { const c = []; for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * 2 * Math.PI, x = .235 + .235 * Math.cos(t), z = .165 * Math.sin(t); c.push([x, .185 + .03 * Math.abs(z) / .165, z, 1]); } return c; };
const vest = () => { const c = []; for (const s of [-1, 1]) for (const [x, y, z, k] of [[.47, .02, .13, .7], [.40, .11, .13, .9], [.30, .13, .14, 1], [.20, .11, .17, 1.1], [.10, .09, .17, 1.2], [.18, .00, .20, 1.2], [.10, -.05, .18, 1.2], [.02, .07, .17, .9], [.30, -.07, .15, .5]]) c.push([x, y, z * s, k]); return c; };
export const BCDS = {
  wing: { name: 'Wing and plate', lift: 18, cells: ring(), high: .035, parts: [{ id: 'plate', m: 2.7, v: .34, at: [.24, .135, 0] }, { id: 'harness', m: .9, v: .5, at: [.22, .05, 0] }, { id: 'bladder', m: 1.3, v: 1.15, at: [.235, .18, 0] }], valves: { shoulder: [.49, .25, -.14], rear: [-.01, .24, -.10] }, est: 'split of the masses' },
  jacket: { name: 'Jacket', lift: 17.3, cells: vest(), high: .05, parts: [{ id: 'shell', m: 2.1, v: 1.9, at: [.22, .06, 0] }, { id: 'frame', m: .9, v: .8, at: [.24, .12, 0] }, { id: 'pad', m: .2, v: .6, at: [.24, .11, 0] }], valves: { shoulder: [.51, .09, -.13], rear: [-.02, .10, -.16] }, src: 8 } };
/** Lead: shares by place. */
export const LEAD_AT = { belt: { name: 'Belt', at: [[[.06, -.05, 0], 1]] }, pockets: { name: 'Pockets', at: [[[.13, -.04, .17], .5], [[.13, -.04, -.17], .5]] }, trim: { name: 'Shoulders', at: [[[.46, .17, .09], .5], [[.46, .17, -.09], .5]] }, split: { name: 'Split', at: [[[.06, -.05, 0], .6], [[.46, .17, .09], .2], [[.46, .17, -.09], .2]] } };
/** Small kit. on: a joint of the body, else at. */
export const SMALL = [
  { id: 'first stage', m: .57, v: .07, at: [.60, .24, 0], src: 6 }, { id: 'second stage', m: .22, v: .13, on: 'head', off: [.05, -.10, 0], est: 1 }, { id: 'octopus', m: .22, v: .13, at: [.22, -.13, .10], est: 1 }, { id: 'hoses', m: .55, v: .33, at: [.42, .05, .10], est: 1 },
  { id: 'gauge', m: .45, v: .18, at: [.10, -.12, -.16], est: 1 }, { id: 'computer', m: .19, v: .12, on: 'wristL', off: [0, .02, 0], src: 5 }, { id: 'mask', m: .20, v: .28, on: 'head', off: [.06, -.06, 0], est: 1 },
  { id: 'hood', m: .15, v: .05, foam: .50, on: 'head', off: [0, .02, 0], est: 1 }, { id: 'glove R', m: .07, v: .03, foam: .15, on: 'handR', est: 1 }, { id: 'glove L', m: .07, v: .03, foam: .15, on: 'handL', est: 1 },
  { id: 'boot R', m: .45, v: .30, foam: .45, on: 'ankleR', est: 1 }, { id: 'boot L', m: .45, v: .30, foam: .45, on: 'ankleL', est: 1 },
  { id: 'fin R', m: 1.19, v: 1.19, on: 'toeR', fin: .16, src: 4 }, { id: 'fin L', m: 1.19, v: 1.19, on: 'toeL', fin: .16, src: 4 } ];
/** Hood and gloves: worn when the card says so; if it says nothing, by how thick the suit is. */
export const wears = s => ({ hood: s.mm > .2 && (s.hood ?? (s.mm >= 4.5 && s.cut !== 'shorty')), gloves: s.mm > .2 && (s.gloves ?? s.mm >= 2.5) });
