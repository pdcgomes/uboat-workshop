// The mouth of a great white in time: how far the lower jaw is down, how far the upper jaw is out of the lip, and how far the head is thrown up. Three numbers that start and end at different moments.
// Order and shares are measured on film (the snout lifts first, the lower jaw drops, the upper jaw comes out while the lower one is already rising, the snout sinks back last, and the mouth does not quite shut).
// The time: a whole bite of a 3.5 m animal took .75 to 1.71 s, .99 on average, the jaw flying open within about .14 s (Tricas and McCosker 1984, as told on elasmo-research.org).

/** A number that goes to one aim after another. Each way is a polynomial of the fifth degree from wherever the number is, with the speed and the change of speed it has: so nothing jumps, whenever the plan is changed. */
export class Track {
  constructor(x = 0) { this.x = x; this.v = 0; this.a = 0; this.t = 0; this.way = []; this.leg = null; }
  get still() { return !this.leg && !this.way.length; }
  /** ways: [seconds from now to the start, seconds from now to the end, aim, speed on arriving] one after the other. Forgets what was planned before. */
  plan(ways, keep = false) { // keep: the way it is on is gone to its end first
    if (keep && this.leg) { this.leg.s -= this.t; this.t = 0; this.way = ways.map(([from, to, x, v = 0]) => ({ from, to, x, v })); return; }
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
  lift: [[0, .29, 1], [.60, 1.30, 0]],
  jaw: [[.07, .35, 1], [.42, .70, .68, -.7], [.70, .90, .47, -1.5], [.90, 1.00, .45], [1.04, 1.40, .12]], settle: [.3, 2.4], // then it stays open a hand's breadth, and closes to the slot it swims with over the next seconds
  upper: [[.27, .56, 1], [1.00, 1.34, 0]], folds: [[.20, .45, 1], [1.06, 1.52, 0]], 
  water: { fill: 1.1, slow: .35, press: 1.6, flap: .05, wide: 1.9 }, // it runs in through the open mouth, as much as the animal swims into (seconds until it would be two thirds full); out at the back, slowly by itself, faster when the shut jaws press it (shares a second); each flap of the gills opens that many seconds after the one before it, as wide as the stream asks
  stop: .90, // here the jaws are on what they have bitten: a hard stop that runs back through head and body as a short shudder
  push: [[0, .18, 1], [.18, .46, 0], [.72, .86, -.5], [.90, 1.2, 0]], turn: [[.34, .60, 1], [1.02, 1.58, 0]], swing: [[.40, .92, 1], [1.25, 2.9, 0]], keep: [[.30, .50, 1], [2.0, 4.0, 0]] }; // the body behind it: thrown forward as the mouth opens, then held by the water; turned aside and down while the jaws close, the head first // the skin under the nose folds before the gum is bare and is smooth again last; the throat fills and empties by what runs in and out, not by the clock
/** When a bite breaks into the end of another, a jaw that is falling shut turns back a little below 0: only half of that is let through, with no kink. */
const least = x => x < 0 ? x / (1 - 30 * x) : x;
export class Mouth {
  /** r: random numbers of its own. */
  constructor(r = Math.random) { this.r = r; this.J = new Track(); this.U = new Track(); this.L = new Track(); this.F = new Track(); this.P = new Track(); this.T = new Track(); this.S = new Track(); this.K = new Track(); /* water in front, water at the gills, the five flaps */ this.wa = this.wb = 0; this.flaps = [0, 0, 0, 0, 0]; this.hits = []; this.side = 1; this.wait = 20 + 50 * r(); this.biting = 0; }
  get jaw() { return least(this.J.x); } get upper() { return least(this.U.x); } get lift() { return least(this.L.x); } get folds() { return this.F.x; } get gills() { return Math.max(...this.flaps); } /* how full of water the throat is, in front and at the gills */ get throat() { return this.wa; } get collar() { return this.wb; }
  /** push: thrust (1 is the strongest, below 0 it is braked); turn: wish to turn aside and down, 0..1; swing: how far the head is swung to that side (this.side: 1 or -1); shake: the shudder after the stop, about -1..1 */
  /** speed of the lower jaw, whole openings a second: above 0 it falls open, below 0 it shuts. For whatever has to swell with it. */ get jawRate() { return this.J.v; } get keep() { return Math.max(0, Math.min(1, this.K.x)); } /* how far it has given up its old course: it swings one way and does not come back at once */ get push() { return this.P.x; } get turn() { return this.T.x; } get swing() { return this.S.x * this.side; } get shake() { let a = 0; for (const t of this.hits) if (t > 0) { const g = Math.min(1, t / .07); a += g * g * (3 - 2 * g) * Math.exp(-t / .13) * Math.sin(44 * t) * 1.5; } return a; }
  /** A bite, now. It may be called at any time, during another too. T: seconds it takes; out: how far the upper jaw comes out, .2 (it closes on nothing) to 1; by itself mostly far. */
  bite(T = BITE.time * (.84 + .36 * this.r()), side = 0, far = 1 - .8 * Math.pow(this.r(), 2.2)) {
    if (this.U.x > .02) far = 1; /* out already from the bite before: it goes all the way out, rather than stopping dead somewhere on its way back */
    const of = w => w.map(([a, b, x, v = 0]) => [a * T, b * T, x, v / T]), j = of(BITE.jaw), u = of(BITE.upper).map(w => (w[2] *= far, w)), end = BITE.jaw.at(-1)[1] * T;
    j.push([end + BITE.settle[0], end + BITE.settle[0] + BITE.settle[1], 0]); if (this.U.x > .6 && this.U.v * T < .6) { u.unshift([0, .33 * T, .25 * far]); u[1][0] = .33 * T; u[1][1] = .66 * T; } /* the upper jaw draws back first, then comes out anew */
    if (this.U.v < -.5 && this.U.x > .02) u[0][1] = Math.min(u[0][1], Math.max(.38, this.U.x / (-.20 * this.U.v))); /* caught falling shut: it is turned back before it gets there */
    this.J.plan(j); const out = this.U.leg?.x1 === this.far && this.U.v > 0; if (!out) this.far = far; this.U.plan(out ? u.slice(1) : u, out); /* already flying out: it goes on */ this.L.plan(of(BITE.lift)); this.F.plan(of(BITE.folds)); this.P.plan(of(BITE.push)); this.T.plan(of(BITE.turn)); this.S.plan(of(BITE.swing)); this.K.plan(of(BITE.keep)); this.hits = this.hits.filter(t => t > 0); this.hits.push(-BITE.stop * T); if (this.S.x < .02) this.side = side || (this.r() < .5 ? -1 : 1); /* another bite goes to the same side while the head still hangs there */ this.biting = 1.4 * T; this.wait = Math.max(this.wait, 20 + 40 * this.r());
  }
  /** The mouth opens slowly to about a third and closes again, as it does in passing. Not while it bites. */
  gape(k = .30 + .07 * this.r()) { if (this.biting > 0 || this.U.x > .02 || !this.J.still) return false; const up = 2.7 + .7 * this.r(), hold = .2 + .9 * this.r(); this.J.plan([[0, up, k], [up + hold, up + hold + 1.9 + .8 * this.r(), 0]]); return true; }
  /** pace: how fast it swims, 1 for its usual speed. */
  step(dt, pace = 1) { this.biting = Math.max(0, this.biting - dt); if ((this.wait -= dt) < 0) { this.gape(); this.wait = 45 + 90 * this.r(); } this.J.step(dt); this.U.step(dt); this.L.step(dt); this.F.step(dt); this.P.step(dt); this.T.step(dt); this.S.step(dt); this.K.step(dt); { const W = BITE.water, open = Math.max(0, Math.min(1, (this.jaw - .45) / .4)), out = W.slow + W.press * (1 - open), q = this.wa * out, go = this.wb * out; this.wa += (open * Math.min(pace, 1.2) * (1 - this.wa) / W.fill - q) * dt; this.wb += (q - go) * dt; let x = Math.min(1, go * W.wide), k = 1 - Math.exp(-dt / W.flap); for (let i = 0; i < 5; i++) { const was = this.flaps[i]; this.flaps[i] += (x - was) * k; x = was; } } if (this.hits.length) { this.hits = this.hits.map(t => t + dt).filter(t => t < 1.4); } }
}
