// How small animals notice the diver and what they do about it. Plain sums, no drawing library; shrimps, clams and blennies can use it as worms do: the numbers come from the guest's card.
import { rng } from './rand.js';
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
/** The diver as the small ones feel it: where, and how fast it comes. */
export class Felt { constructor() { this.p = null; this.v = [0, 0, 0]; }
  /** A jump of the eye (a new view, two taps from far) is no movement. */
  move(p, dt) { const o = this.p; if (o && dt > 0) { const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], far = Math.hypot(...d) > 1.2, k = 1 - Math.exp(-dt / .12); for (let c = 0; c < 3; c++) this.v[c] = far ? 0 : this.v[c] + (d[c] / dt - this.v[c]) * k; } this.p = [p[0], p[1], p[2]]; }
  /** Metres to a place, and how fast the diver comes at it. Swimming past counts a third. */
  to(q) { const p = this.p, x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], d = Math.hypot(x, y, z) || 1e-6, v = this.v; return [d, Math.max((x * v[0] + y * v[1] + z * v[2]) / d, Math.hypot(...v) / 3)]; } }
/** How near this one lets the diver come. n: card.notices, m: its memory { visits }. */
export const reach = (n, speed, m) => { const k = (speed - n.slow[0]) / (n.fast[0] - n.slow[0]); return (n.slow[1] + (n.fast[1] - n.slow[1]) * cl(k, 0, 1.5)) * (m.visits > n.used.visits ? n.used.by : 1); };
/** Counts visits: the diver came close, and had been away before. */
export const remember = (m, d, n) => { if (!m.in && d < n.visit) { m.in = true; m.visits++; } else if (m.in && d > n.visit * 1.6) m.in = false; };

/** Those that shut fast and open slowly. One of these for all guests of a card; it holds the ones that are awake. A guest: { at, seed, stay }; its x is 0 shut to 1 open. */
export class Shutters {
  constructor(card) { this.c = card; this.last = -9; this.kept = new Map(); }
  /** The same animal again when the diver comes back: its state is kept under its name. */
  know(g) { let m = this.kept.get(g.id); if (!m) { m = { x: 1, does: 'open', until: 0, visits: 0, in: false, R: rng(g.seed) }; this.kept.set(g.id, m); } g.m = m; return m; }
  scare(g, t, wait = 0) { const m = g.m; if (m.does === 'open' || m.does === 'out') { if (m.does === 'out' || !wait) { m.does = 'shut'; m.until = t; } else if (!(m.due <= t + wait)) m.due = t + wait; return true; } return false; }
  /** L: the awake ones. t, dt in seconds; eye: a Felt. */
  step(L, t, dt, eye) { const n = this.c.notices; for (const g of L) { const m = g.m || this.know(g), [d, v] = eye.to(g.at), r = reach(n, v, m); remember(m, d, n); g.d = d; const threat = d < r;
      if (m.due !== undefined && t >= m.due) { m.due = undefined; this.scare(g, t); } if (threat && this.scare(g, t)) { for (const o of L) if (o !== g && o.m && o.m.does === 'open' && o.m.due === undefined && Math.hypot(o.at[0] - g.at[0], o.at[1] - g.at[1], o.at[2] - g.at[2]) < n.others.within && m.R() < n.others.share) this.scare(o, t, m.R.in(...n.others.after)); }
      if (m.does === 'shut') { m.x = Math.max(0, m.x - Math.min(.5, dt / n.shut)); if (m.x <= 0) { m.does = 'in'; m.until = t + g.stay * m.R.in(.88, 1.12); } }
      else if (m.does === 'in' && t >= m.until) { /* one at a time, and not while something is near */ if (threat) m.until = t + m.R.in(4, 12); else if (t - this.last < n.apart) m.until = this.last + n.apart * m.R.in(1, 1.6); else { this.last = t; m.does = 'out'; m.from = t; m.takes = m.R.in(...n.out); } }
      else if (m.does === 'out') { /* first a tuft that waits, then the whole */ const k = cl((t - m.from) / m.takes), a = n.tuft; m.x = k < .22 ? a * k / .22 : k < .42 ? a : a + (1 - a) * (k - .42) / .58 * (2 - (k - .42) / .58); if (k >= 1) { m.x = 1; m.does = 'open'; } }
      g.x = m.x; } }
}
