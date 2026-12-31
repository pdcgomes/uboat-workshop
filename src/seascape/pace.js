// Keeps the picture moving: looks at how long the pictures take and draws fewer or more points until the time fits. One number comes out: k, 0 (coarsest) to 1 (as fine as this screen shows).
// It knows nothing of the page. Feed it the time of every picture; when it returns true, k or part has changed.
/** goal: longest good time of a picture in ms. easy: what to settle for where the goal is out of reach. low, high: points per point of the screen.
 *  help: do fewer points make this device quicker? null (not known), 'yes' or 'no'; shapes: the same for fewer triangles. Both only for reading. */
export class Pace {
  constructor({ goal = 20.5, easy = 34.5, low = .8, high = 2, start = 1.25 } = {}) { Object.assign(this, { goal, easy, low, high, dpr: Math.min(high, Math.max(low, start)), part: 1, L: [], good: 0, top: 9, till: 0, wait: 20, now: 0, aim: goal, first: null, before: null, calm: null, look: null, help: null, shapes: null, said: -1e9, gain: 0, slow: 0, hold: 15000 }); }
  get k() { return (this.dpr - this.low) / Math.max(.01, this.high - this.low); }
  /** Where it stays when points are no help: a little softer than the best, never the coarsest. */
  get mild() { return Math.max(this.low, this.high * .72); }
  /** After a jump, a new place or a new choice: start counting again. */
  fresh(skip = 2) { this.L.length = 0; this.skip = skip; }
  feed(ms) { if (!(ms > 0)) return false; /* two pictures with one time: some phones do that */ this.now += ms; if (ms > 1500) { this.fresh(); return false; } if (this.skip > 0) { this.skip--; return false; } this.L.push(ms); let s = 0; for (const v of this.L) s += v; const n = this.L.length, crawl = n > 4 && s > 45 * n && !this.exact; if (s < (crawl ? 600 : 700) || (n < 24 && s < 1400 && !crawl) || n < 3) return false; /* a slow device is helped after a second or two, not after 24 pictures; one that crawls after half a second. exact: this reading is for a comparison and takes longer */
    let old = 0, late = 0; const h = n >> 1; for (let i = 0; i < n; i++) if (i < h) old += this.L[i] / h; else late += this.L[i] / (n - h); /* the view may have changed in the middle: then only the later half counts */
    const l = this.L.sort((a, b) => a - b), e = Math.max(1, Math.round(n * .85)), m = l[Math.floor(n * .6)]; let a = 0; for (let i = 0; i < e; i++) a += l[i]; this.last = m; this.fresh(); a = late > old * 1.2 || late < old / 1.2 ? late : a / e; const r = this.judge(m, a); this.before = { m: a, dpr: this.was, now: this.now }; this.was = this.dpr; return r; }
  to(d) { d = Math.min(this.high, Math.max(this.low, d)); if (Math.abs(d - this.dpr) < .01) return false; this.dpr = d; return true; }
  /** Stay here. m: the time it stays for; quick: the pictures come quickly enough, something else sets their pace. */
  rests(m, d, quick) { this.first = null; this.exact = false; this.calm = { m: 0, quick, till: this.now + (quick ? this.hold * 3 : this.hold) }; this.hold = Math.min(quick ? 600000 : 240000, this.hold * 2); return this.to(d); }
  /** m: the time most pictures keep (it jumps with the screen's beat); a: the mean without the slowest, for comparing. */
  judge(m, a) {
    this.was ??= this.dpr; if (this.dpr !== this.was) this.was = this.dpr; const B = this.before;
    if (this.calm) { const c = this.calm; c.m ||= a; /* the first reading at rest is what later ones are held against */ const other = a > c.m * 1.2 || a < c.m / 1.2;
      if (this.look) { /* a small look: a few points fewer, then back again. Only if the picture was quicker in between than before and after did points help */ const q = this.look; if (!q.b) { q.b = a; return this.to(q.dpr); } this.look = null; this.exact = false; const mean = (q.a + a) / 2, fair = Math.abs(q.a - a) < mean * .12; if (fair && q.b < mean * .955 && !q.twice) { /* once more, to be sure */ this.look = { a, dpr: this.dpr, twice: true }; this.exact = true; return this.to(this.dpr * .92); } if (fair && q.b < mean * .955) { this.help = 'yes'; this.gain = 1 - q.b / mean; this.said = this.now; this.calm = null; } else { c.m = a; c.till = this.now + this.hold; this.hold = Math.min(240000, this.hold * 1.5); return false; } }
      else if (m <= this.aim * 1.06 || c.quick && other) { this.calm = null; this.hold = 15000; }
      else if (other || this.now > c.till) { if (c.quick || other && a > this.slow * 1.2) this.calm = null; else { c.m = a; this.look = { a, dpr: this.dpr }; this.exact = true; if (this.to(this.dpr * .92)) return true; this.look = null; this.exact = false; c.till = this.now + this.hold; return false; } }
      else return false; }
    if (m > this.aim * 1.06) { this.good = 0;
      if (this.rose && m < this.easy * 1.06) { /* the last step up was one too many */ this.rose = false; this.top = this.dpr; this.till = this.now + 1000 * (this.wait = Math.min(300, this.wait * 2)); return this.to(this.dpr / 1.08); }
      this.rose = false; const quick = m < this.easy * 1.06;
      if (!quick && this.help === 'no' && this.now - this.said < 180000 && a < this.slow * 1.2 && this.dpr > this.mild + .01) { /* found not long ago that points are no help: no farther down than the mild place, and there a small look */ this.first = null; if (this.dpr * .8 > this.mild) return this.to(this.dpr * .8); this.hold = 3000; return this.rests(a, this.mild, false); }
      if (!this.first || !B || this.now - B.now > 5000 || a > B.m * 1.2 && !this.first.shapes) { this.first = { m: a, dpr: this.dpr }; this.exact = false; } /* the yardstick is always from this view: a heavier one starts anew */
      const f = this.first; if (!f.shapes && a > f.m * 1.1) f.m = a; /* fewer points are never slower: the first reading still held pictures of the easier view */
      if (f.shapes) { /* shapes were taken away: was that of use? */ const use = a < f.shapes * .93; if (!quick) this.shapes = use ? 'yes' : 'no'; /* of a view that is quick enough nothing is learnt for the slow ones */ if (!use) this.part = 1; this.rests(a, quick ? f.dpr : f.back || this.mild, quick); return true; }
      if (this.dpr < f.dpr * .72) { this.exact = false; const g = 1 - a / f.m; if (!quick) { this.gain = g; this.said = this.now; }
        if (g < .07) { /* fewer points did not help here: something else sets the pace (a battery saver that allows 30 pictures a second, the shapes, the script). Take shapes away once, then give sharpness back: all of it where pictures come quickly enough, else most of it. Soft and slow is worse than sharp and slow */
          if (!f.gained && !quick) { this.help = 'no'; this.slow = a; /* true for views about this heavy; a heavier one is judged afresh */ } if (this.part > .7 && this.shapes !== 'no') { f.shapes = a; f.back = f.gained ? f.dpr : 0; this.part = .62; this.exact = true; this.fresh(6); return true; }
          return this.rests(a, quick || f.gained ? f.dpr : this.mild, quick); }
        if (!quick) this.help = 'yes'; this.first = { m: a, dpr: this.dpr, gained: true }; }
      if (this.dpr <= this.low + .005) { if (this.part > .7) { this.part = .62; return true; } if (this.aim < this.easy) { this.aim = this.easy; this.first = null; } return false; }
      const d = Math.max(this.low, this.dpr * Math.max(.8, Math.min(.95, Math.sqrt(this.aim / m)))); if (d < this.first.dpr * .72) this.exact = true; return this.to(d); }
    if (this.first?.shapes) this.shapes = 'yes'; this.first = null; this.exact = false; this.rose = false; if (m < this.aim * .93) this.good++; else this.good = 0;
    if (this.good >= 4 && this.dpr < this.high - .005) { if (this.now > this.till) this.top = 9; const d = this.dpr * 1.08; if (d < this.top) { this.good = 0; this.rose = this.to(d); return this.rose; } }
    return false; }
}
