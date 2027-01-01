// Fin strokes as paths of the joints, degrees, over one round. What they give in way and turn comes only from the fins' push on the water (physics.js). Found by tools/strokes.mjs: a search inside the limits of the joints, begun from how divers do them.
import { LIMITS } from './body.js';
export const KEYS = ['hip', 'knee', 'ankle', 'spread', 'twist', 'toe', 'roll'];
const N = [12, 88, -30, 11, 0, 0, 0];
/** at: times as shares of T (seconds); R, L: rows of KEYS, the first at 0; without L both legs do the same. long: made from stretched legs. */
export const STROKES = {
  frog: { T: 3.4, at: [0, .221, .309, .414, .587, .731], R: [N, [30, 138, 10, 15, 17, 26, -6], [24, 90, 17, 28, 42, 42, -5], [20, 44, 8, 32, 10, 20, -1], [-6, 46, -41, 2, -6, 2, 8], [10, 44, -47, 8, -3, -2, 0]] },
  back: { T: 2.9, at: [0, .23, .30, .581, .85], R: [N, [22, 52, -50, 2, -4, 1, 14], [-16, 43, 13, 30, 32, 38, 1], [32, 125, 7, 18, 20, 42, -3], [19, 101, -32, 12, -6, 3, -1]] },
  turn: { T: 2.6, at: [0, .252, .343, .567, .756], R: [N, [25, 64, -40, 8, 4, 1, 0], [5, 56, 14, 33, 36, 38, 2], [7, 96, 20, 21, 42, 42, 8], [18, 104, -46, 10, 8, 4, 1]], L: [N, [26, 106, -8, 9, 14, 27, -2], [16, 114, 10, 24, 36, 37, 0], [1, 63, 4, 11, 20, 11, -14], [24, 75, -30, 3, -4, -1, 2]] },
  flutter: { T: 1.7, long: true, at: [0, .25, .5, .75], R: [[24, 14, -42, 5, 0, 0, 0], [4, 10, -46, 5, 0, 0, 0], [-10, 24, -40, 5, 0, 0, 0], [8, 36, -38, 5, 0, 0, 0]], L: [[-10, 24, -40, 5, 0, 0, 0], [8, 36, -38, 5, 0, 0, 0], [24, 14, -42, 5, 0, 0, 0], [4, 10, -46, 5, 0, 0, 0]] } };
/** One joint at a share u of the round: a smooth closed curve that never swings beyond its own places. */
export function curve(at, v, u) { const n = at.length; let i = n - 1; while (i > 0 && at[i] > u) i--; const X = k => at[(k % n + n) % n] + Math.floor(k / n), Y = k => v[(k % n + n) % n], h = k => X(k + 1) - X(k), s = k => (Y(k + 1) - Y(k)) / h(k), m = k => { const a = s(k - 1), b = s(k); if (a * b <= 0) return 0; const p = h(k - 1), q = h(k), w = 2 * q + p, z = q + 2 * p; return (w + z) / (w / a + z / b); }, H = h(i), t = (u - X(i)) / H, t2 = t * t, t3 = t2 * t; return Y(i) * (2 * t3 - 3 * t2 + 1) + m(i) * H * (t3 - 2 * t2 + t) + Y(i + 1) * (3 * t2 - 2 * t3) + m(i + 1) * H * (t3 - t2); }
/** The legs while they kick. */
export class Kick {
  constructor() { this.w = 0; this.u = 0; this.left = 0; this.name = null; this.out = { L: {}, R: {} }; this.amp = 1; this.pace = 1; this.rest = 0; this.wait = 0; }
  /** n rounds of a stroke (many: until stop). flip: left and right change places. rest: seconds of gliding between two rounds. */
  start(name, n = 1, { flip = false, amp = 1, pace = 1, rest = 0 } = {}) { const same = this.name === name && this.flip === flip && this.left > 0; Object.assign(this, { amp, pace, rest }); this.left = n; if (!same) { this.next = { name, flip }; if (this.w < .02) this.take(); } }
  take() { this.name = this.next.name; this.flip = this.next.flip; this.next = null; this.u = 0; this.wait = 0; }
  stop() { this.left = Math.min(this.left, 1); this.next = null; }
  get busy() { return this.left > 0 || this.w > .05; } get long() { return this.w > .02 && !!STROKES[this.name]?.long; }
  step(dt) { const S = STROKES[this.name]; if (this.next) { this.w = Math.max(0, this.w - dt / .5); if (this.w <= 0) this.take(); } else this.w = Math.max(0, Math.min(1, this.w + (this.left > 0 ? dt / .35 : -dt / .7))); if (!S || this.w <= 0) return; if (this.wait > 0) this.wait -= dt; else if (this.left > 0) { this.u += dt / S.T * this.pace; if (this.u >= 1) { this.u -= 1; this.left--; this.wait = this.rest; if (this.left <= 0) this.u = 0; } }
    for (const e of ['L', 'R']) { const rows = S[(e === 'L') !== !!this.flip && S.L ? 'L' : 'R'], z = this.out[e]; KEYS.forEach((k, i) => { const n = S.long ? rows.reduce((a, r) => a + r[i], 0) / rows.length : N[i], v = curve(S.at, rows.map(r => r[i]), this.u); z[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], n + (v - n) * this.amp)); }); } }
}
