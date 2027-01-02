// What each kind is to learn: the same trainer, the same learner, other aims. SHARK=tigerShark node train.mjs ...; without it the great white.
// Lengths in body lengths, times in seconds, paces in m/s, angles in degrees. Where a number comes from stands beside it.
export const GOALS = {
  greatWhite: { card: 'greatWhite', len: [3.5, 5.2], gape: .082, pace: [.75, 1.5], W: {},
    come: { slow: 1.4, top: 5.3, from: 1.0, per: 1.65, share: .8 }, // pace it comes in at: curious `slow`; furious `share` of what the body reaches over that way
    at: .05, in: .07, near: .6, early: .55, snap: 1.1, keep: [.9, 1.45], open: 1.7, rear: [20, 70, 20], swing: [20, 120, 30], work: [60, 80], hold: .5, kL: 4.8 },
  // research/animals/sheets/tiger_hunt.md: comes at cruising pace or little more, from behind and below; opens wide and unhurried; holds on; sways and rolls about its grip
  tigerShark: { card: 'tigerShark', len: [3.0, 4.7], gape: .0377, pace: [.55, .95], far: 1.5,
    W: { quick: .3, time: 1.2, hold: 3, kilos: .6, tug: .5, rear: .7, swing: 0, shake: 0, sway: 2.2, roll: 1.6, burst: 1.4, quiet: 1, work: -.5 },
    come: { slow: .75, top: 2.6, from: .8, per: .6, share: .85 }, // cruise .64 to .78 [tags]; no dash at the turtle [film]; the body's own top over that way (3 lengths: 2.3 to 3.0)
    at: .025, in: .035, fine: .045, near: .45, early: .95, snap: 1.6, keep: [1.1, 1.8], open: 2.1, rear: [12, 48, 14], swing: [5, 90, 30], work: [25, 45], hold: 11 /* film: more than 20 */, kL: 3.8,
    sway: { rate: [.14, .42] /* film: one swing to and fro in about 4 s */, wide: [18, 75] }, roll: 80 /* film: more than 90 in about 3 s */, rollRate: .9 /* rad/s it may do it at */ },
};
const S = globalThis.process?.env?.SHARK || 'greatWhite'; export const G = GOALS[S]; if (!G) throw new Error('no goals for ' + S);
