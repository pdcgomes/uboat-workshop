// How a calm diver breathes: in, a rest with the lungs full, out, and in again almost at once, as it was heard from a real one; never twice the same. Plain sums, no picture and no sound: both ask here.
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), soft = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
export const RISE = .036; // metres between empty and full lungs, eye height. Guess, within what divers call normal
export class Breather {
  /** outs: how long each recorded breath takes to leave, seconds. rnd: chance, 0 to 1. on(what, seconds, size): told when a breath goes in or out. */
  constructor({ outs = [3.6], rnd = Math.random, on = () => 0, bob = true } = {}) { Object.assign(this, { outs, rnd, tell: on, bob }); this.phase = 'rest'; this.left = .8; this.len = 1; this.lungs = this.was = this.goal = .5; this.effort = 0; this.at = 0; this.lift = 0; this.lv = 0; this.on = false; this.last = -1; this.log = []; this.t = 0; }
  /** speed: how fast one swims, metres a second. Gives how far the eye stands from its middle height. */
  step(dt, speed = 0) { this.t += dt; const hard = cl((speed - .5) / 1.2, 0, 1); /* it takes a while to be out of breath, and longer to calm down */ this.effort += (hard - this.effort) * (1 - Math.exp(-dt / (hard > this.effort ? 9 : 22)));
    this.left -= dt; if (this.left <= 0) this.next(); const u = 1 - cl(this.left / this.len, 0, 1); this.lungs = this.was + (this.goal - this.was) * (this.phase === 'out' ? Math.pow(soft(Math.pow(u, .8)), .9) : soft(u));
    /* the body follows its lungs slowly: a spring without swing, about a second behind */ const want = this.on && this.bob ? (this.lungs - .5) * RISE : 0, w = 2.2; this.lv += (w * w * (want - this.lift) - 2 * w * this.lv) * dt; this.lift = cl(this.lift + this.lv * dt, -RISE / 2, RISE / 2); return this.lift; }
  next() { const r = this.rnd, e = this.effort, go = (p, s, goal) => { this.phase = p; this.left += s; this.len = Math.max(.05, this.left); this.was = this.lungs; this.goal = goal; };
    if (!this.on) return go('rest', .5, .5); switch (this.phase) {
      case 'rest': this.size = cl(.82 + .36 * r() + .25 * e, .6, 1.4); go('in', (2.1 + .85 * r()) * (1 - .18 * e), .5 + .42 * Math.min(1.15, this.size)); this.tell('in', this.len, this.size); break;
      case 'in': go('hold', (.45 + 1.1 * r()) * (1 - .7 * e), this.lungs); break;
      case 'hold': { let k = this.last; while (k === this.last && this.outs.length > 1) k = r() * this.outs.length | 0; this.last = k; const s = .93 + .14 * r(), o = cl(this.outs[k] * Math.sqrt(s), 2.8, 5); this.log.push({ t: this.t, k, out: o }); if (this.log.length > 400) this.log.shift(); go('out', o, .1 + .12 * r()); this.tell('out', o, this.size, k, s); break; }
      default: go('rest', (.08 + .3 * r() * r()) * (1 - .6 * e), this.lungs); } }
}
