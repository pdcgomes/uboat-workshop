// A goby and its pistol shrimp at the mouth of their burrow: who comes out, who goes in, and in which order. Plain sums, no drawing.
// The fish: u = 0 on guard before the mouth, 1 deep in the burrow. The shrimp: x = how far out it is, in metres from the mouth, below 0 inside.
import { rng } from './rand.js';
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sst = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const HEAD = .54, HALF = .325, DEEP = -.055;
/** How a goby sits: LIFT its middle over the sand, LEAN its nose up, both a little more when it props itself up on its joined belly fins (shares of its length, radians). The tail stays down. */
export const LIFT = [.096, .034], LEAN = [.075, .085];
/** How near one may come at a speed. c: { slow: [speed, metres], fast: [speed, metres] } */
export const near = (c, v) => c.slow[1] + (c.fast[1] - c.slow[1]) * cl((v - c.slow[0]) / (c.fast[0] - c.slow[0]), 0, 1.3);
export class Sentry {
  /** c: "pair" of sandlife.json. L: length of the fish. */
  constructor(c, seed, L = .08) { const R = this.R = rng(seed); Object.assign(this, { c, L, u: 0, turn: 0, side: R() < .5 ? 1 : -1, does: 'guard', until: 0, x: DEEP, shrimp: 'in', wait: R.in(...c.inside) * R(), load: 0, way: 0, flick: 0, feeler: 0, fell: 0, first: true, log: null, hop: 0, hopTo: 0, next: R.in(1, 5), look: 0, lookTo: 0, prop: 0, propTo: R() < .5 ? 1 : 0, fan: 0 }); }
  say(t, what) { this.log?.push([t, what]); }
  /** t, dt: seconds. d, v: how far the diver is and how fast. */
  step(t, dt, d, v) { const c = this.c, R = this.R, r = near(c, v), danger = d < r, uneasy = d < r * c.warn; this.flick = Math.max(0, this.flick - dt); this.fell = Math.max(0, this.fell - dt);
    if (this.first) { /* met when the diver is already there: they are in, or out as if nothing had happened */ this.first = false; if (danger) { this.does = 'in'; this.u = 1; this.until = t + R.in(...c.stay) * R(); } else if (R() < .55) { this.shrimp = 'out'; this.x = R.in(0, c.out[1]); this.load = 1; this.goal = R.in(...c.out); this.feeler = 1; } }
    // the fish
    if (this.does === 'guard' && uneasy) { this.does = 'warned'; this.flick = c.warns; this.since = t; this.say(t, 'warns'); }
    if (this.does === 'warned') { if (danger) { this.does = 'flee'; this.flick = Math.max(this.flick, .12); this.since = t; this.say(t, 'takes fright'); } else if (!uneasy && t - this.since > 2.5) { this.does = 'guard'; this.wait = R.in(...c.follow); } else if (this.flick <= 0 && R() < dt * .5) this.flick = c.warns; }
    if (this.does === 'flee') { /* it waits for the shrimp, but not for ever */ if (this.x < 0 || t - this.since > .6 || this.turn > 0) { if (!this.turn) this.say(t, 'fish goes'); this.turn = Math.min(1, this.turn + dt / .11); if (this.turn > .55) this.u += dt / c.dive; if (this.u >= 1) { this.u = 1; this.does = 'in'; this.until = t + R.in(...c.stay); this.say(t, 'fish in'); } } }
    else if (this.does === 'in') { if (this.u >= 1) this.turn = 0; /* down there it turns round */ if (t > this.until) { if (uneasy) this.until = t + R.in(3, 8); else { this.does = 'head'; this.until = t + R.in(...c.head) + (1 - HEAD) / .22; this.say(t, 'fish looks out'); } } }
    else if (this.does === 'head' || this.does === 'half') { const goal = this.does === 'head' ? HEAD : HALF; this.u += (goal - this.u) * (1 - Math.exp(-dt * 1.9)); if (danger) { this.does = 'sink'; } else if (t > this.until && !uneasy) { if (this.does === 'head') { this.does = 'half'; this.until = t + R.in(...c.half); } else { this.does = 'out'; } } }
    else if (this.does === 'sink') { /* half out it only slips back, tail first */ this.u = Math.min(1, this.u + dt / .22); if (this.u >= 1) { this.does = 'in'; this.until = t + R.in(...c.stay) * .7; this.say(t, 'fish in'); } }
    else if (this.does === 'out') { this.u = Math.max(0, this.u - dt * .35); if (danger) this.does = this.u > .15 ? 'sink' : 'flee', this.since = t; else if (this.u <= 0) { this.does = 'guard'; this.wait = R.in(...c.follow); this.say(t, 'fish out'); } }
    if (this.does === 'guard' || this.does === 'warned') { this.u = Math.max(0, this.u - dt * .35); this.turn = Math.max(0, this.turn - dt / .2); this.next -= dt; if (this.next <= 0) { this.next = R.in(1.2, 6); const q = R(); if (q < .40) this.lookTo = R.in(-.24, .24); else if (q < .62) { this.hopTo = R.in(-.05, .10); this.fan = .5; } else if (q < .88) this.propTo = this.propTo > .5 ? R.in(0, .3) : R.in(.7, 1); else this.fan = R.in(.4, 1.1); /* it turns, shuffles on, props itself up or sinks down, or fans with its breast fins */ } } else this.propTo = this.does === 'half' ? .6 : 0; this.fan = Math.max(0, this.fan - dt); if (this.does === 'warned') this.propTo = 0; this.prop += (this.propTo - this.prop) * (1 - Math.exp(-dt * 7)); this.look += (this.lookTo - this.look) * (1 - Math.exp(-dt * 5)); this.hop += (this.hopTo - this.hop) * (1 - Math.exp(-dt * 6));
    // the shrimp: it only knows what the feeler tells it
    const calm = this.does === 'guard' && this.u < .02; this.way = 0;
    if (!calm && this.shrimp !== 'in') { if (this.shrimp !== 'home') { this.shrimp = 'home'; this.load = 0; this.say(t, 'shrimp goes'); } this.way = -c.bolt; }
    else if (this.shrimp === 'in') { this.wait -= calm ? dt : 0; if (this.wait <= 0 && calm) { this.shrimp = 'out'; this.load = 1; this.goal = R.in(...c.out); this.say(t, 'shrimp out'); } }
    else if (this.shrimp === 'out') { this.way = c.carry * (.55 + .9 * Math.abs(Math.sin(t * 2.3 + this.goal * 90))); if (this.x >= this.goal) { this.way = 0; this.shrimp = 'dump'; this.wait = c.dump; this.fell = 1.4; } }
    else if (this.shrimp === 'dump') { this.wait -= dt; this.load = cl(this.wait / c.dump * 1.6 - .6); if (this.wait <= 0) { this.load = 0; this.shrimp = 'rest'; this.wait = R.in(...c.rests); } }
    else if (this.shrimp === 'rest') { this.wait -= dt; if (this.wait <= 0) this.shrimp = 'back'; }
    else if (this.shrimp === 'back' || this.shrimp === 'home') this.way = -c.back;
    this.x += this.way * dt; if (this.x <= DEEP) { this.x = DEEP; if (this.shrimp === 'back' || this.shrimp === 'home') { this.shrimp = 'in'; this.wait = R.in(...c.inside); this.say(t, 'shrimp in'); } }
    this.feeler += ((this.x > -.03 && this.u < .5 && this.does !== 'flee' ? 1 : 0) - this.feeler) * (1 - Math.exp(-dt * 9)); return this; }
  /** Where the fish is in the frame of the burrow: { x out along its axis, y over the floor, pit: nose up, back: 1 if it looks outward, -1 inward }. */
  fish(o) { const L = this.L, w = L * (.62 + this.hop - 1.6 * this.u), k = 1 - sst(-.2 * L, .45 * L, w), T = this.turn; o.x = w > 0 ? w : w * .79; const up = this.prop * (1 - T); o.y = (LIFT[0] + LIFT[1] * up) * L * sst(-.15 * L, .3 * L, w) - Math.max(0, -w) * .62; o.turn = T; o.pit = (.66 * k) * (1 - 2 * T) + (LEAN[0] + LEAN[1] * up) * (1 - k) * (1 - T); o.w = w; return o; }
}

/** A small goby that sits on the sand, hops on, nibbles, and darts off when somebody comes. perches: [{ p, far }], the first is home. */
export class Sitter {
  constructor(c, seed, perches) { const R = this.R = rng(seed); Object.assign(this, { c, P: perches, at: 0, to: -1, k: 0, yaw: R() * 6.283, goal: 0, until: R.in(...c.sits) * R(), dip: 0, dips: 0, fast: 0, wait: 0, prop: R(), propTo: R() < .5 ? 1 : 0, fan: 0, next: R.in(.5, 4) }); this.goal = this.yaw; this.p = perches[0].p.slice(); }
  go(i, v) { const a = this.p, b = this.P[i].p; this.from = a.slice(); this.to = i; this.k = 0; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); this.long = l; this.takes = Math.max(.12, l / v); this.goal = Math.atan2(b[2] - a[2], b[0] - a[0]); }
  /** e: where the eye is. */
  step(dt, d, v, e, free) { const c = this.c, R = this.R, r = near(c, v); this.wait -= dt; this.dips = Math.max(0, this.dips - dt); const turn = Math.atan2(Math.sin(this.goal - this.yaw), Math.cos(this.goal - this.yaw)), w = this.to >= 0 ? 22 : 7; this.yaw += turn * (1 - Math.exp(-dt * w)); this.bend = Math.max(-.6, Math.min(.6, turn * .5));
    if (d < r && this.wait <= 0) { /* away from the diver, as far as it knows good sand */ let b = -1, s = -9; for (let i = 0; i < this.P.length; i++) { if (i === this.at && this.to < 0 || free && !free(i)) continue; const q = this.P[i].p, u = q[0] - this.p[0], z = q[2] - this.p[2], l = Math.hypot(u, z); if (l < .1) continue; const m = Math.hypot(q[0] - e[0], q[2] - e[2]) - .3 * Math.abs(l - .6); if (m > s) { s = m; b = i; } } this.wait = .9; if (b >= 0 && Math.hypot(this.P[b].p[0] - e[0], this.P[b].p[2] - e[2]) > Math.hypot(this.p[0] - e[0], this.p[2] - e[2]) - .02) { this.go(b, c.dart * R.in(.8, 1.2)); this.fast = 1; this.until = R.in(4, 12); this.fled = true; } }
    this.fan = Math.max(0, this.fan - dt); this.next -= dt; if (this.next <= 0) { this.next = R.in(1, 5); if (R() < .55) this.propTo = this.propTo > .5 ? R.in(0, .3) : R.in(.7, 1); else this.fan = R.in(.3, .8); } this.prop += ((this.to >= 0 || this.dips > 0 ? 0 : this.propTo) - this.prop) * (1 - Math.exp(-dt * 7));
    if (this.to >= 0) { this.k = Math.min(1, this.k + dt / this.takes); const k = this.fast ? 1 - (1 - this.k) ** 2 : this.k * this.k * (3 - 2 * this.k), b = this.P[this.to].p, h = Math.min(.03, this.long * .10) * 4 * k * (1 - k); for (let i = 0; i < 3; i++) this.p[i] = this.from[i] + (b[i] - this.from[i]) * k; this.p[1] += h; this.v = this.long / this.takes; if (this.k >= 1) { this.at = this.to; this.to = -1; this.fast = 0; this.goal = this.yaw + R.in(-.8, .8); this.until = R.in(...c.sits); } }
    else { this.v = 0; this.until -= dt; if (this.until <= 0) { const u = R(); if (u < c.nibble) { this.dips = .7; this.until = R.in(1, 4); } else if (u < .62) { this.goal = this.yaw + R.in(-1.3, 1.3); this.until = R.in(...c.sits) * .6; } else { let i = this.fled ? 0 : R() * this.P.length | 0; if (i !== this.at && !this.P[i].far && (!free || free(i)) || this.fled && i !== this.at && (!free || free(i))) { this.fled = false; this.go(i, c.hop * R.in(.7, 1.4)); } else this.until = R.in(.5, 2); } } }
    this.dip += ((this.dips > .1 ? 1 : 0) - this.dip) * (1 - Math.exp(-dt * 14)); return this; }
}
