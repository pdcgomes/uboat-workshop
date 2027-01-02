// A shark that has learned to bite. It swims by its own steering until it notices something; from there on a small learner (learner.js, learnt.js) asks the muscles, thirty times a second, until the bite is over.
// Nothing here is a pose or a clock: what is seen is what the body makes of the orders, with its weight and the water (drive.js), and what its teeth meet (grip.js). No two meetings are alike.
import { Hunt } from './border.js';
import { Net } from './learner.js';
import { lump } from './grip.js';
import THETA from './learnt.js';
import TIGER from './learnt_tiger.js';

/** What differs from kind to kind: weights; gape and at: size of its mouth and when something counts as in it (lengths); free: the point it snaps at alone; level, lift: pace and urgency with which it comes back up and level in between; pace, near, far, thick: how it likes to go and what it is sent after; wait: s it is given to come; stay: s it holds on to what it cannot bite through. */
const WAYS = {
  greatWhite: { theta: THETA, gape: .082, at: .08, free: [1.1, .3], calm: 1.2, lift: [2.2, .5], pace: 1.1, near: [1.4, 1.4], far: 3, thick: [.22, .14], over: [1.5, 2.6, 2.5, 9], wait: [5, 15], stay: [6, 7], hook: 1.6e5 /* not taught yet: its teeth hold only in the slab; in a fish they grip as they did when it learned */ },
  tigerShark: { theta: TIGER, fine: .045, gape: .0377, at: .035, free: [.9, .4], calm: .5, lift: [1.0, .2], pace: .75, near: [.8, 1.1], far: .5, thick: [.25, .13], over: [2.6, 3.2, 3.5, 9], wait: [11, 24], stay: [11, 9], soft: 3e4 } };
const RAD = Math.PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export class Hunter {
  /** name: a card. o: seed, len (m), depth (m), theta (other weights, for trying out), free: no prey at all, only a point close ahead that it snaps at, again and again, to one side and the other in turn. */
  constructor(name, o = {}) {
    let s = (o.seed ?? 5) * 7919 | 0; this.r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const E = this.E = new Hunt({ card: name, seed: o.seed, len: o.len, depth: o.depth ?? 12 }); this.S = E.S; this.S.asks = null; const Y = this.Y = WAYS[name] || WAYS.greatWhite; this.N = new Net(o.theta || Y.theta); this.hold = !!o.hold && !!Y.stay; this.orders = new Float32Array(8); this.len = E.S.len; this.depth = o.depth ?? 12; this.t = 0; this.k = 0; this.on = false; this.next = 5; this.prey = false; this.mood = 0; this.met = 0; this.last = null; if (this.free = !!o.free) { const T = E.teeth; T.head[4] = -99; T.free = 1e9; /* a mere point: nothing to bite on, nothing to bump into */ this.next = .5; } this.away();
  }
  get wish() { return this.S.wish; }
  get body() { return this.S.body; }
  away() { const p = this.E.prey, T = this.E.teeth; for (const q of T.row) q.in = false; T.held = false; p.pos[1] = 1000; p.v0.fill(0); p.kin(); this.prey = false; }
  /** Something lies ahead of it: near or far, to a side, higher or lower; and it is in a mood for it. */
  meet(o = {}) {
    if (this.free) { const r = this.r; o = { d: this.Y.free[0] + this.Y.free[1] * r(), side: (this.met % 2 ? -1 : 1) * (4 + 9 * r()) * RAD, high: this.nose() + ((r() * 2 - 1) * 4 + clamp(4 * (-this.depth - this.S.com[1]), -8, 8)) * RAD /* about where it points, a little back towards its depth */, mood: .6 + .4 * r(), ...o }; }
    const { E, S, r, len: L, Y } = this, mood = this.mood = o.mood ?? r() * (this.hold ? .8 : 1) /* something dead and heavy is come up to without a rush */, pm = r() < .5 ? -1 : 1, d = o.d ?? (Y.near[0] + Y.near[1] * r() + (mood > .4 && !this.hold ? Y.far * r() : 0)), far = d > 2, side = o.side ?? pm * r() * (far || this.hold ? 30 : 55) * RAD, high = o.high ?? (r() * 2 - 1) * (far || this.hold ? 12 : 20) * RAD;
    const k = this.free ? .076 : this.hold ? .30 : Y.thick[0] + Y.thick[1] * r(), R = k * Y.gape * L, l = this.hold ? .8 + .3 * r() : R * (8 + 5 * r()), m = this.hold ? 60 + 80 * r() : 1030 * Math.PI * R * R * l, p = E.prey = lump({ late: this.hold || !!E.S.K.late, broad: this.hold ? 7 * R : 0 /* a slab of its weight is broad, and it is taken by an edge */, mass: m, r: R, len: l, strength: this.hold ? 1e6 : 900 + 1400 * r(), piece: Math.min(.3 * m, 3 + 9 * r()) }), T = E.teeth; if (this.hold || Y.soft) { T.k = this.hold ? 4e4 : Y.soft; if (Y.hook) { T.hook = Y.hook; T.most = E.gape; T.long = .004 * L; } T.bone = this.hold ? .4 * R : 0; /* flesh over something hard: the teeth sink in so far and no farther */ this.stay = Y.stay[0] + Y.stay[1] * r(); this.gripped = 0; this.lost = 0; }
    for (const q of T.row) q.in = false; T.held = false; T.bitten = 0;
    const b = S.body, M = b.point(0, E.aim[0], E.aim[1], 0), yaw = Math.atan2(-S.vcom[2], S.vcom[0]) + side, c = Math.cos(high) * d * L, g = (r() - .5) * 3; p.pos[0] = M[0] + Math.cos(yaw) * c; p.pos[1] = Math.min(-.8, M[1] + Math.sin(high) * d * L); p.pos[2] = M[2] - Math.sin(yaw) * c; p.q[0] = 0; p.q[1] = Math.sin(g / 2); p.q[2] = 0; p.q[3] = Math.cos(g / 2); p.v0.fill(0); p.v0[3] = (r() - .5) * .5; p.v0[5] = (r() - .5) * .5; if (this.free) p.v0.fill(0); p.kin();
    this.prey = true; this.on = true; this.since = this.t; this.shut = 0; this.reached = 0; this.wide = 0; this.size = { r: R, len: l }; this.N.forget(); S.asks = E.asks; this.will = { pace: Y.pace, eager: mood, patience: 1, fine: Y.fine }; this.met++; this.k = 0; this.top = 0;
  }
  /** Level again and nearly straight: ready for the next one. */
  nose() { return Math.asin(clamp(this.S.body.R[this.S.ic * 9 + 3], -1, 1)); }
  calm() { const S = this.S; return Math.abs(this.nose()) < 14 * RAD && this.nose() > -5 * RAD && Math.abs(S.bend) < .3 && S.v > this.Y.calm; }
  /** What it comes to: the bite is over some seconds after the jaws met, or it gives up; then it steers itself again. */
  step(dt) {
    const { E, S, Y } = this, n = Math.max(1, Math.round(dt * 120)); if (!this.on && this.t > this.next && (!this.free || this.t > this.next + 5 || this.calm())) this.meet();
    if (this.free && !this.on) { const W = S.wish; W.speed = Y.lift[0]; W.urge = Y.lift[1]; W.depth = this.depth - 2; } // back up and level, at a brisk pace
    for (let i = 0; i < n; i++) {
      if (this.on && this.k++ % 4 === 0) { const f = E.feel(), j = 16 + S.n - 1 + 6, d = Math.atanh(Math.min(.999999, f[j + 3])); this.N.act(f, S.n, this.will, this.orders); if (this.hold && E.teeth.held && !this.gripped) this.gripped = this.t; if (this.gripped && this.t - this.gripped > this.stay) this.orders[4] = E.teeth.held || this.t - this.lost < .7 ? -1 : .15; /* it has had enough: it lets go, and when the thing is out of its mouth it shuts it */ if (E.teeth.held) this.lost = this.t; E.ask(this.orders); this.top = Math.max(this.top, S.v); if (this.hold && E.teeth.held) this.shut = 0; /* it has it again */
        if (d < Y.at) { this.reached ||= this.t; this.wide = Math.max(this.wide, S.jaw); } if (this.reached && !this.shut && S.jaw < .2 && !E.teeth.held && this.t - this.reached > .1) this.shut = this.t;
        if (this.shut ? this.t - this.shut > (this.free ? Y.over[0] : Y.over[1]) : this.reached ? this.t - this.reached > (this.hold ? 32 : this.free ? Y.over[2] : Y.over[3]) : this.t - this.since > (this.free ? Y.wait[0] : Y.wait[1])) { this.last = { mood: this.mood, came: this.reached - this.since, top: this.top, open: this.wide, kg: E.teeth.bitten, reached: !!this.reached }; this.on = false; S.asks = null; this.next = this.t + (this.free ? .3 : 5 + 5 * this.r()); if (this.hold) S.wish.jaw = .06; } }
      if (this.free && this.prey) E.prey.v0.fill(0); E.step(1); this.t += 1 / 120; }
    if (this.prey && !this.on && this.t > this.next - .2) this.away(); // what is left of it is gone before the next
    S.body.kin(); S.lay(S.P1, S.Q1); S.P.set(S.P1); S.Qj.set(S.Q1); S.out();
  }
  frame(f) { const S = this.S; S.frame(f); /* the way it faces, smoothed: whoever films it comes round after it and keeps its side */ if (this.face == null) this.face = S.yaw; { const d = S.yaw - this.face; this.face += (d - 2 * Math.PI * Math.round(d / (2 * Math.PI))) * (1 - Math.exp(-Math.min(.1, Math.max(0, this.t - (this.faceT ?? this.t))) / 1.1)); this.faceT = this.t; } f.raw.face = this.face; f.raw.bite = [S.upper, Math.max(0, S.lift), S.upper, clamp(S.jaw, 0, 1), S.gorge, 0, 0, 0, 0, 0, 0]; f.mode = this.on ? this.shut ? 'after the bite' : this.reached ? 'bites' : this.mood < .33 ? 'curious' : this.mood < .67 ? 'intent' : 'furious' : ''; const p = this.E.prey; if (this.free) { /* the bench goes down with it, slowly, so that it can go on for as long as one likes */ const o = this.sunk = (this.sunk || 0) * .99 + .01 * (S.com[1] + this.depth); f.y -= o; f.com[1] -= o; for (let i = 1; i < f.P.length; i += 4) f.P[i] -= o; } (f.bait ||= new Float32Array(11)).set([p.pos[0], p.pos[1], p.pos[2], p.q[0], p.q[1], p.q[2], p.q[3], this.size?.r || 0, this.size?.len || 0, p.left, this.prey && !this.free ? this.hold ? 2 : 1 : 0]); }
  marks(F, dt, act) { return this.S.marks(F, dt, act); }
}
