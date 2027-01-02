// Makes the situations and plays them. No two are alike; the same step and seed give the same one to the last digit.
import { Hunt, rules } from '../../src/life/rig/border.js'; import { G } from './goals.js';
export const DT = 1 / 30, STEPS = { 1: 'hold a course and depth calmly', 2: 'turn and snap to a point', 3: 'take a drifting bait', 4: 'hold, tear a piece off', 5: 'missed: glide on, come round or give up' };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RAD = Math.PI / 180;

/** hard: 0 to 1, how far out the situations go (the trainer widens it as it learns; the judge always takes 1). Lengths in body lengths L, turned into metres when played. */
export function make(step, seed, hard = 1) { const r = rng(seed * 9973 + step * 131 + 7), u = (a, b) => a + (b - a) * r(), pm = () => r() < .5 ? -1 : 1, len = u(...G.len);
  // prey: half thickness as a share of the open gape (.082 L), so that it is as hard for a small one as for a large one. Under .4 the jaws can cut through it, above that only tearing gets a piece. Thicker is tougher
  const meat = (k0, k1, l0, l1) => { const k = u(k0, k1), R = k * G.gape * len, l = R * u(2 * l0, 2 * l1), mass = 1030 * Math.PI * R * R * l; return { flesh: k < .4 ? 3e4 : 9e4 /* N a metre pressed in: the jaws' muscle stalls in it */, r: R, len: l, mass, strength: k < .4 ? u(600, 2500) : u(3000, 4500 + hard * 70000 * (k - .42)) /* beyond one tug: about the teeth's own hold, 2.5 times the squeeze of each row, is the most */, piece: Math.min(.3 * mass, u(3, 12)) }; };
  const q = { step, seed, len, depth: u(8, 25), tired: r() < .5 ? 0 : u(0, .7), will: { pace: u(...G.pace), eager: 1, patience: u(-1, 1) },
    pre: { t: u(.1, 1.4), a: [u(-.6, .2), u(-.9, -.2), u(-.5, .5), u(-.3, .3), .06, u(-.3, .6), u(-.3, .6), r() < .25 ? 1 : -1] } /* what it was busy with just before: so it is met in any state */ };
  if (step === 1) Object.assign(q, { T: 12, will: { ...q.will, eager: -1 }, line: { yaw: pm() * u(0, 15 + 30 * hard) * RAD, up: u(-.5, .25) * (.4 + .6 * hard) /* L; at its calm pace this body climbs at most some .1 m a second */, ahead: 4 } });
  if (step === 2) { const side = pm() * u(0, 25 + 95 * hard) * RAD; Object.assign(q, { T: 7 + 3 * hard, ghost: true, at: { d: u(.5, 1.2 + 2 * hard), side, high: u(-1, 1) * (8 + 27 * hard) * RAD }, vel: [u(-.4, .4), u(-.15, .15), u(-.4, .4)] }); }
  if (step === 3) Object.assign(q, { T: 11, at: { d: u(.6, 1.2 + 1.8 * hard), side: pm() * u(0, 15 + 45 * hard) * RAD, high: u(-1, 1) * (6 + 19 * hard) * RAD }, vel: [u(-.4, .4), u(-.15, .15), u(-.4, .4)], prey: meat(.17, .36, 3, 7) });
  if (step === 4) { Object.assign(q, { T: 12, at: { d: u(.35, .9), side: u(-10, 10) * RAD, high: u(-8, 8) * RAD }, vel: [0, 0, 0], prey: { ...(r() < .3 ? meat(.27, .4, 3, 8) : meat(.42, .44 + .16 * hard, 3, 6)), rope: r() < .3 ? 1 : 0 } }); }
  if (step === 5) Object.assign(q, { T: 16, dodge: { near: u(.25, .5), v: u(2.5, 5), t: u(.3, .7), a: u(0, 360) * RAD } /* slips away to a side when the mouth is this near, then drifts */, at: { d: u(.8, 1.6), side: u(-25, 25) * RAD, high: u(-12, 12) * RAD }, vel: [u(-.3, .3), 0, u(-.3, .3)], prey: meat(.17, .36, 3, 7) }); if (step === 2 || step === 3) q.will.eager = r(); /* its mood: 0 curious, comes up at its leisure, 1 all out */ if ((step === 2 || step === 3) && q.will.eager > .4) { q.at.d += 3 * hard * r(); q.T += 2.5; if (q.at.d > 2) { q.at.side *= .5; q.at.high *= .6; } } /* and who is furious comes from further off */ return G.far ? tiger(q, r, u, pm, meat, hard) : q; }
/** The tiger shark's own meetings: nearer, mostly a little above it, with the time its slow pace needs; and for step 4 something heavy with a hard edge, as the rim of a turtle's shell, or a carcass: it cannot be bitten through, only held, swayed and rolled about. */
function tiger(q, r, u, pm, meat, hard) { q.will.fine = G.fine; const L = q.len, s = q.step; if (q.at) { q.at.d = u(.45, .9 + G.far * hard); q.at.side = pm() * u(0, 12 + (s === 2 ? 60 : 30) * hard) * RAD; q.at.high = u(-10, 10 + 20 * hard) * RAD; }
  if (s === 2 || s === 3) { const e = q.will.eager; q.T = 5 + q.at.d * L / (.62 + .5 * e); q.vel = [u(-.2, .2), u(-.08, .08), u(-.2, .2)]; if (s === 3) q.prey = meat(.24, .39, 4, 8); /* a chunk or a fish of one to some five kilos */ }
  if (s === 4) { const R = u(.24, .24 + .14 * hard) * G.gape * L, mass = u(40, 60 + 110 * hard), soft = r() < .4; q.will.eager = r(); q.at.d = u(.35, .6 + .6 * hard); q.T = 17; q.vel = [u(-.15, .15), 0, u(-.15, .15)]; q.prey = { flesh: 4e4, bone: u(.3, .5) /* so deep, in half thicknesses, the teeth sink in before they stand on something hard */, r: R, broad: R * u(5, 8) /* a slab, taken by its edge */, len: u(.7, 1.1), mass, strength: soft ? u(1500, 4500) : 1e6, piece: u(2, 6), rope: 0 }; } return q; }

const DEEPCUT = .35, clampT = x => Math.min(.999999, x), mod = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
/** Plays one situation. who(f, n, will, out, mem, q): fills the eight orders. judge: { start(E, q, c), tick(E, q, c, a, r), end(E, q, c) } or null. each(E, c): for pictures. */
export function play(E, q, who, judge, each) {
  const L = q.len, a = new Float32Array(8), mem = {}, c = { t: 0, L, near: 9, d: 9, gone: false }; E.reset({ seed: q.seed, len: L, depth: q.depth, warm: .6, prey: { mass: 8, r: .03 * L / 4.8, len: .2, flee: 0, strength: 3000, piece: undefined, ...q.prey, rope: 0 /* tied only once it is in its place */, at: [30, 0, 0], vel: undefined } });
  const S = E.S, p = E.prey, b = S.body, T = E.teeth, soft = q.ghost || q.line; S.tired = q.tired;
  p.pos[1] += 1000; /* out of the way while it is busy with something else */ for (let i = 0; i < q.pre.t * 30; i++) { E.ask(q.pre.a); E.step(4); } E.work = 0; S.sense(0); b.kin();
  if (soft) { T.head[4] = -99; T.free = 1e9; } // a mere point: nothing to bite on, nothing to bump into
  if (soft && G.far) T.nose = [[0, 0, -99], [-.01, 0, -99]];
  if (q.prey?.flesh) T.k = q.prey.flesh; T.bone = (q.prey?.bone || 0) * p.r;
  /* the body lets a whole piece go as soon as the rows meet, also when they only slid off its edge: here a cut counts only if the teeth are at least this deep in it (share of its half thickness) when they meet */
  const tear = T.tear; T.tear = b => { if (T.through1) { T.through1 = false; const deep = T.between / 2 / b.r; if (deep < DEEPCUT) return; c.cut = (c.cut || 0) + 1; } tear.call(T, b); };
  const M = b.point(0, E.aim[0], E.aim[1], 0), way = Math.atan2(-S.vcom[2], S.vcom[0]); c.way0 = way; c.y0 = S.com[1];
  const put = (x, y, z, v) => { p.pos[0] = x; p.pos[1] = y; p.pos[2] = z; p.v0.fill(0); if (v) for (let k = 0; k < 3; k++) p.v0[3 + k] = v[k]; if (p.q && !soft) { /* lies any way round, level */ const g = q.seed * 1.7 % 3.14; p.q[0] = 0; p.q[1] = Math.sin(g / 2); p.q[2] = 0; p.q[3] = Math.cos(g / 2); } p.kin(); };
  let carry = null; if (q.line) { const yw = way + q.line.yaw, dx = Math.cos(yw), dz = -Math.sin(yw), y = Math.max(-60, Math.min(-1.2 * L * .5, S.com[1] + q.line.up * L)); c.yaw = yw; c.y = y; c.low = M[1] - S.com[1];
    // a point carried along ahead of it on the line it is to keep: that is how a course and a depth reach a hunter that only knows where something is. It comes in softly from the line it is on
    carry = () => { const U = b.point(0, E.aim[0], E.aim[1], 0), s = (U[0] - M[0]) * dx + (U[2] - M[2]) * dz + q.line.ahead * L; put(M[0] + dx * s, y + c.low, M[2] + dz * s, [dx * S.vf, 0, dz * S.vf]); }; carry(); }
  else { const o = q.at, yw = way + o.side, h = Math.cos(o.high), d = o.d * L; put(M[0] + Math.cos(yw) * h * d, Math.min(-.6, M[1] + Math.sin(o.high) * d), M[2] - Math.sin(yw) * h * d, q.vel); if (q.prey?.rope) E.rope = ropeTo(E, p, L); }
  let f = E.feel(), dodge = 0; const v = q.vel; judge?.start(E, q, c);
  for (let i = 0; i < q.T * 30; i++) { who(f, E.n, q.will, a, mem, q); E.ask(a); if (q.dodge && dodge === 0 && c.d < q.dodge.near) { dodge = Math.round(q.dodge.t * 30); c.dodged = c.t; } if (dodge > 0) { dodge--; if (!dodge) dodge = -1; else if (!T.held) { const s = Math.sin(q.dodge.a), R = b.R; p.v0[3] = R[2] * Math.cos(q.dodge.a) * q.dodge.v; p.v0[4] = s * q.dodge.v * .6; p.v0[5] = R[8] * Math.cos(q.dodge.a) * q.dodge.v; } }
    const r = E.step(4); if (carry) carry(); else if (q.ghost) { p.v0.fill(0); for (let k = 0; k < 3; k++) p.v0[3 + k] = v[k]; } f = E.feel(); c.t += DT; c.f = f; const t = 16 + E.n - 1 + 6; c.d = Math.atanh(clampT(f[t + 3])); c.ax = f[t] * c.d; c.ay = f[t + 1] * c.d; c.az = f[t + 2] * c.d; /* target from the mouth, lengths, skull's axes */ judge?.tick(E, q, c, a, r); each?.(E, c, a, r); if (c.over || !Number.isFinite(c.d)) break; }
  return judge ? judge.end(E, q, c) : c; }
import { Link } from '../../src/life/rig/tree.js';
const ropeTo = (E, p, L) => new Link(p, 0, [0, 0, 0], null, 0, [p.pos[0], p.pos[1] + .4 * L, p.pos[2]], { k: 2e4, c: 400, slack: .4 * L });

/** The hand-made one to beat: the border's rules. Two things it is given so that the comparison is fair: a calm way to follow a line, and shutting its mouth on a mere point, which cannot touch it. */
export function byHand(f, n, will, out, mem, q) { rules(f, out, n, mem); const j = 16 + n - 1, t = j + 6, d = Math.atanh(clampT(f[t + 3]));
  if (will.eager < 0) { const side = Math.atan2(-f[t + 2], Math.max(.05, f[t])), e = will.pace * 1.0 - 7 * f[6]; out[7] = -1; out[2] = Math.max(-1, Math.min(1, 1.6 * side)); out[0] = Math.max(-1, Math.min(.2, -.33 + .5 * e)); out[1] = 2 * Math.max(.07, (will.pace - .28) / 1.96) / 3.0 - 1; }
  else if (q?.ghost) { if (d < .05) mem.shut = 12; if (mem.shut > 0) { mem.shut--; out[4] = 1; } } return out; }
export { Hunt, mod };
