// The mouth of a great white in time: how far the lower jaw is down, how far the upper jaw is out of the lip, and how far the head is thrown up. Three numbers that start and end at different moments.
// Order and shares are measured on film (the snout lifts first, the lower jaw drops, the upper jaw comes out while the lower one is already rising, the snout sinks back last, and the mouth does not quite shut).
// The time: a whole bite of a 3.5 m animal took .75 to 1.71 s, .99 on average, the jaw flying open within about .14 s (Tricas and McCosker 1984, as told on elasmo-research.org).

/** A number that goes to one aim after another. Each way is a polynomial of the fifth degree from wherever the number is, with the speed and the change of speed it has: so nothing jumps, whenever the plan is changed. */
export class Track {
  constructor(x = 0) { this.x = x; this.v = 0; this.a = 0; this.t = 0; this.way = []; this.leg = null; }
  get still() { return !this.leg && !this.way.length; }
  /** ways: [seconds from now to the start, seconds from now to the end, aim, speed on arriving] one after the other. Forgets what was planned before. */
  plan(ways) {
    this.t = 0; this.leg = null; this.way = ways.map(([from, to, x, v = 0]) => ({ from, to, x, v })); const [w] = this.way;
    if (w.from > 0 && (Math.abs(this.v) > 1e-6 || Math.abs(this.a) > 1e-6)) w.from = 0; /* already on its way: it swings over into the new one instead of stopping dead */
  }
  step(dt) { // a step may end one way and begin the next: the time left over is carried on
    let left = dt; for (let guard = 0; left > 1e-12 && guard < 9; guard++) {
      if (!this.leg) { const w = this.way[0]; if (!w) { this.v = this.a = 0; return this.x; } if (this.t < w.from - 1e-12) { const d = Math.min(left, w.from - this.t); this.t += d; left -= d; continue; } this.way.shift(); const go = w.x - this.x, sp = this.v * Math.sign(go); let T = w.to - this.t; if (sp > 0) T = Math.min(T, Math.max(.05, 1.9 * Math.abs(go) / sp)); /* already flying towards the aim: no longer way than it can take without shooting past it */ this.leg = { s: this.t, T, x1: w.x, v1: w.v, x: this.x, v: this.v, a: this.a }; }
      const L = this.leg, d = Math.min(left, L.s + L.T - this.t), T = L.T; this.t += d; left -= d; const u = Math.min(1, (this.t - L.s) / T), v0 = L.v * T, a0 = L.a * T * T, v1 = L.v1 * T, D = L.x1 - L.x - v0 - a0 / 2, E = v1 - v0 - a0, F = -a0, c3 = 10 * D - 4 * E + F / 2, c4 = -15 * D + 7 * E - F, c5 = 6 * D - 3 * E + F / 2;
      this.x = L.x + u * (v0 + u * (a0 / 2 + u * (c3 + u * (c4 + u * c5)))); this.v = (v0 + u * (a0 + u * (3 * c3 + u * (4 * c4 + u * 5 * c5)))) / T; this.a = (a0 + u * (6 * c3 + u * (12 * c4 + u * 20 * c5))) / (T * T);
      if (u >= 1 - 1e-9) { this.x = L.x1; this.v = L.v1; this.a = 0; this.leg = null; }
    } return this.x;
  }
}
export const BITE = { time: .99, // seconds, mean; [start, end, aim, speed on arriving] in shares of the whole
  lift: [[0, .25, 1], [.62, 1.34, 0]],
  jaw: [[.07, .36, 1], [.40, .70, .50, -1.55], [.70, .98, .17]], settle: [.12, 2.4], // then it stays open a hand's breadth, and closes to the slot it swims with over the next seconds
  upper: [[.25, .59, 1], [.70, 1.14, .24]] };
export class Mouth {
  /** r: random numbers of its own. */
  constructor(r = Math.random) { this.r = r; this.J = new Track(); this.U = new Track(); this.L = new Track(); this.wait = 20 + 50 * r(); this.biting = 0; }
  get jaw() { return this.J.x; } get upper() { return this.U.x; } get lift() { return this.L.x; }
  /** A bite, now. It may be called at any time, during another too. T: seconds it takes. */
  bite(T = BITE.time * (.84 + .36 * this.r())) {
    const of = w => w.map(([a, b, x, v = 0]) => [a * T, b * T, x, v / T]), j = of(BITE.jaw), u = of(BITE.upper), end = T * .98;
    j.push([end + BITE.settle[0], end + BITE.settle[0] + BITE.settle[1], 0]); u.push([1.16 * T, 1.16 * T + 1.5, 0]); if (this.U.x > .28) { u.unshift([0, .33 * T, .25]); u[1][0] = .33 * T; u[1][1] = .66 * T; } /* the upper jaw draws back first, then comes out anew */
    this.J.plan(j); this.U.plan(u); this.L.plan(of(BITE.lift)); this.biting = 1.4 * T; this.wait = Math.max(this.wait, 20 + 40 * this.r());
  }
  /** The mouth opens slowly to about a third and closes again, as it does in passing. Not while it bites. */
  gape(k = .30 + .07 * this.r()) { if (this.biting > 0 || this.U.x > .02 || !this.J.still) return false; const up = 2.7 + .7 * this.r(), hold = .2 + .9 * this.r(); this.J.plan([[0, up, k], [up + hold, up + hold + 1.9 + .8 * this.r(), 0]]); return true; }
  step(dt) { this.biting = Math.max(0, this.biting - dt); if ((this.wait -= dt) < 0) { this.gape(); this.wait = 45 + 90 * this.r(); } this.J.step(dt); this.U.step(dt); this.L.step(dt); }
}
