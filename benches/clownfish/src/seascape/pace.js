// Keeps the picture moving: looks at how long the pictures take and draws fewer or more points until the time fits. One number comes out: k, 0 (coarsest) to 1 (as fine as this screen shows).
// It knows nothing of the page. Feed it the time of every picture; when it returns true, k or part has changed.
/** goal: longest good time of a picture in ms. easy: what to settle for where the goal is out of reach. low, high: points per point of the screen. */
export class Pace {
  constructor({ goal = 20.5, easy = 34.5, low = .8, high = 2, start = 1.25 } = {}) { Object.assign(this, { goal, easy, low, high, dpr: Math.min(high, Math.max(low, start)), part: 1, L: [], good: 0, top: 9, till: 0, wait: 20, now: 0, first: null, rest: 0, aim: goal }); }
  get k() { return (this.dpr - this.low) / Math.max(.01, this.high - this.low); }
  /** After a jump, a new place or a new choice: start counting again. */
  fresh() { this.L.length = 0; this.skip = 2; }
  feed(ms) { this.now += ms; if (ms > 1500 || ms <= 0) { this.fresh(); return false; } if (this.skip > 0) { this.skip--; return false; } this.L.push(ms); let s = 0; for (const v of this.L) s += v; if (s < 700 || (this.L.length < 24 && s < 1400) || this.L.length < 3) return false; /* a slow device is helped after a second or two, not after 24 pictures */ const m = this.L.sort((a, b) => a - b)[Math.floor(this.L.length * .6)]; this.last = m; this.fresh(); return this.judge(m); }
  to(d) { d = Math.min(this.high, Math.max(this.low, d)); if (Math.abs(d - this.dpr) < .01) return false; this.dpr = d; return true; }
  judge(m) {
    if (this.now < this.rest) return false;
    if (m > this.aim * 1.06) { this.good = 0;
      if (this.rose) { /* the last step up was one too many */ this.rose = false; this.top = this.dpr; this.till = this.now + 1000 * (this.wait = Math.min(300, this.wait * 2)); return this.to(this.dpr / 1.08); }
      if (!this.first) this.first = { m, dpr: this.dpr };
      const f = this.first; if (this.dpr < f.dpr * .72 && m > f.m * .93) { /* fewer points did not help: something else sets the pace (a battery saver that allows 30 pictures a second, or the shapes). Take shapes away once, then give the sharpness back */ if (this.part > .7) { this.part = .62; this.first = { m, dpr: f.dpr }; this.shapes = m; this.dpr = f.dpr; return true; } this.part = this.shapes && m < this.shapes * .9 ? .62 : 1; this.first = null; this.rest = this.now + (this.calm = Math.min(600000, (this.calm || 45000) * 2)); this.dpr = f.dpr; return true; }
      if (this.dpr <= this.low + .005) { if (this.part > .7) { this.part = .62; return true; } if (this.aim < this.easy) { this.aim = this.easy; this.first = null; this.rest = this.now + 1500; return false; } return false; }
      return this.to(this.dpr * Math.max(.72, Math.min(.95, Math.sqrt(this.aim / m)))); }
    this.first = null; this.rose = false; if (m < this.aim * .93) this.good++; else this.good = 0;
    if (this.good >= 4 && this.dpr < this.high - .005) { if (this.now > this.till) this.top = 9; const d = this.dpr * 1.08; if (d < this.top) { this.good = 0; this.rose = this.to(d); return this.rose; } }
    return false; }
}
