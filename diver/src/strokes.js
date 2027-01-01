// Fin strokes as paths of the joints, degrees, over one round. What they give in way and turn comes only from the fins' push on the water (physics.js). Every joint has its own key times: nothing in a leg starts or rests at the same moment as its neighbour, and the whip of a kick runs from the hip out to the blade. Tried and tuned with tools/strokes.mjs.
import { LIMITS } from './body.js'; import { Track, hash, bump } from './motor.js';
export const KEYS = ['hip', 'knee', 'ankle', 'spread', 'twist', 'toe', 'roll'];
const { min, max, sin, PI, floor } = Math, sst = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
/** T: seconds of one round. Each joint: [seconds, degrees] in a row, closed. glide: from when on the legs only glide (this part is stretched or shortened from round to round). enter: where in the round a diver who hovers comes in. R, L: the two legs; without L both do the same, one a little later and smaller. long: made from stretched legs. spine: what the low back does with it (bend: pelvis toward the belly, twist: about the long line). */
export const STROKES = {
  /* frog: heels up with pointed feet, feet out and soles on the water, one whip from hip to blade, fins meet, glide stretched */
  frog: { T: 4.1, glide: 2.2, enter: .5, first: .82, lag: .045, R: {
    hip: [[0, -6], [.56, 14], [1.08, 22], [1.2, 18], [1.49, 13], [1.78, 0], [2.0, -1], [2.4, 0], [3.3, -6]],
    knee: [[0, 41], [.66, 87], [1.08, 114], [1.22, 112], [1.38, 96], [1.52, 70], [1.66, 49], [1.88, 37], [2.1, 27], [3.3, 32]],
    ankle: [[0, -38], [.68, -36], [1.09, -10], [1.29, 7], [1.56, 12], [1.82, -15], [2.1, -44], [2.3, -46], [3.22, -46]],
    spread: [[0, 3], [.58, 11], [1.08, 16], [1.31, 21], [1.48, 19], [1.75, 17], [2.09, 0], [2.21, -7], [3.44, -7]],
    twist: [[0, -5], [.55, -2], [1.0, 17], [1.27, 26], [1.51, 22], [1.74, -2], [2.13, 1], [2.55, -3]],
    toe: [[0, -4], [.55, 3], [1.04, 20], [1.29, 27], [1.55, 31], [1.73, 19], [1.93, -2], [2.1, -9], [3.25, -7]],
    roll: [[0, -4], [1.21, -12], [1.54, -2], [1.99, 5], [2.45, -8]] },
    spine: { bend: [[0, 0], [1.05, 5], [1.35, 3], [1.68, -4.5], [2.15, -2.5], [3.2, -.5]] } },
  /* back kick: the feet are set quietly (ankles first, then toes out), then a long pull with the blades square to the way; the fins point before the legs go back */
  back: { T: 3.8, glide: 3.3, enter: 2.12, first: .85, lag: .07, R: {
    hip: [[0, 6], [.5, 6], [.72, 1], [1.05, -5], [1.4, 24], [1.62, 27], [2.0, 25], [3.1, 8]],
    knee: [[0, 32], [.5, 37], [.74, 42], [.95, 71], [1.41, 110], [1.68, 100], [2.02, 93], [3.06, 48]],
    ankle: [[0, -46], [.10, -44], [.56, 2], [.78, 14], [1.1, 17], [1.42, -1], [1.62, -20], [1.92, -30], [3.12, -46]],
    spread: [[0, 3], [.5, 0], [.72, 16], [1.06, 27], [1.33, 22], [1.59, 8], [1.96, 1], [3.11, 3]],
    twist: [[0, -6], [.26, -4], [.56, 13], [.8, 20], [1.05, 27], [1.37, 22], [1.61, 14], [2.0, 4], [3.1, 0]],
    toe: [[0, -1], [.27, 3], [.53, 25], [.74, 39], [1.03, 42], [1.47, 31], [1.61, 22], [2.0, -3], [3.02, -8]],
    roll: [[0, 0], [.6, 8], [1.1, 2], [1.6, -3], [2.2, 0]] },
    spine: { bend: [[0, 0], [.8, -1], [1.3, -5], [1.7, -4], [2.4, 0]] } },
  /* the turn on the spot: one leg pulls as in the back kick, the other pushes as in the frog kick a quarter of a second later */
  turn: { T: 2.6, glide: 2.45, enter: 2.3, first: .9, lag: 0, R: {
    hip: [[0, 14], [.55, 20], [.93, 4], [1.46, 3], [2.03, 18]], knee: [[0, 86], [.55, 65], [.93, 56], [1.46, 99], [2.04, 99]], ankle: [[0, -18], [.45, -40], [1.0, 13], [1.41, 11], [2.03, -41]], spread: [[0, 9], [.56, 4], [1.01, 35], [1.45, 19], [2.03, 4]], twist: [[0, 0], [.54, 2], [1.05, 13], [1.39, 42], [2.01, 8]], toe: [[0, 1], [.55, -6], [.95, 38], [1.45, 29], [2.01, 5]], roll: [[0, 3], [.96, 2], [1.44, 1], [2.01, 0]] },
    L: { hip: [[0, 13], [.9, 24], [1.15, 16], [1.72, -7], [2.22, 24]], knee: [[0, 91], [.93, 113], [1.15, 114], [1.72, 65], [2.22, 80]], ankle: [[0, -30], [.91, -7], [1.2, 10], [1.77, 0], [2.19, -25]], spread: [[0, 11], [.86, 10], [1.15, 21], [1.64, 9], [2.23, -2]], twist: [[0, -6], [.9, 14], [1.15, 34], [1.72, 24], [2.38, -20]], toe: [[0, -10], [.9, 28], [1.14, 30], [1.72, 9], [2.18, 1]], roll: [[0, 0], [.9, -3], [1.82, -12], [2.23, 5]] },
    spine: { twist: [[0, 0], [.8, 5], [1.5, -3], [2.2, 0]] } },
  /* the classic flutter, long legs from the hip: the thigh swings 33 degrees, the knee gives no more than 38 and is straight as the leg comes up; the ankle gives to the water a little behind the knee. (With the knee bent most in the middle of the down stroke and a straight up stroke, as a table of a good kick has it, this body noses down by 50 degrees in the sums: tried, not kept.) */
  flutter: { T: 1.7, long: true, even: true, lag: 0, R: {
    hip: [[0, -1], [.41, 14], [.75, -8], [1.26, -20]], knee: [[0, 33], [.36, 36], [.65, 17], [1.07, 2], [1.35, 16]], ankle: [[0, -47], [.5, -48], [.98, -27], [1.37, -48], [1.5, -48]], spread: [[0, 4], [.8, 7]], twist: [[0, 0]], toe: [[0, -3], [.8, 4]], roll: [[0, 0]] },
    spine: { twist: [[0, -6.5], [.85, 6.5]] } },
  /* the beginner's kick: a bicycle. Knees come far up and push back, fast and uneven */
  bicycle: { T: 1.1, long: true, even: true, lag: 0, loose: .15, R: {
    hip: [[0, 17], [.5, 11], [.82, 5]], knee: [[0, 60], [.3, 84], [.74, 36], [.96, 37]], ankle: [[0, -45], [.38, -30], [.63, -48], [.94, -34]], spread: [[0, 7], [.45, 11]], twist: [[0, 0]], toe: [[0, 3], [.45, 9]], roll: [[0, 0]] },
    spine: { twist: [[0, -8], [.55, 8]], bend: [[0, 2], [.55, 5]] } } };
/** One joint at tau seconds of the round: a smooth closed curve through its keys, with no rest at a key unless the joint turns back there. */
export function curve(K, T, tau) { const n = K.length; if (n === 1) return K[0][1]; tau -= floor(tau / T) * T; let i = n - 1; while (i > 0 && K[i][0] > tau) i--; if (tau < K[0][0]) { i = n - 1; tau += T; } const X = k => K[(k % n + n) % n][0] + floor(k / n) * T, Y = k => K[(k % n + n) % n][1], x0 = X(i), x1 = X(i + 1), h = x1 - x0, t = (tau - x0) / h, m0 = (Y(i + 1) - Y(i - 1)) / (x1 - X(i - 1)), m1 = (Y(i + 2) - Y(i)) / (X(i + 2) - x0), t2 = t * t, t3 = t2 * t; return Y(i) * (2 * t3 - 3 * t2 + 1) + m0 * h * (t3 - 2 * t2 + t) + Y(i + 1) * (3 * t2 - 2 * t3) + m1 * h * (t3 - t2); }
/** The same curve, rounded: keys that lie close together would give the joint a hard start at each of them. The curve is laid out once in steps of 1/120 s and smoothed three times over .1 s round the whole ring, so that its pace never changes hard. Made again when a stroke is changed (S.tab = null). */
export function soft(S, side, key, tau) { const T = S.T, tabs = S.tab ||= {}, id = side + key; let a = tabs[id]; if (!a) { const n = Math.round(T * 120), K = S[side][key]; a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = curve(K, T, i / 120); if (K.length > 1) { const b = new Float32Array(n), w = 6; for (let pass = 0; pass < 3; pass++) { let sum = 0; for (let j = -w; j <= w; j++) sum += a[(j % n + n) % n]; for (let i = 0; i < n; i++) { b[i] = sum / (2 * w + 1); sum += a[(i + w + 1) % n] - a[((i - w) % n + n) % n]; } a.set(b); } } tabs[id] = a; }
  const n = a.length, f = (tau / T - floor(tau / T)) * n, i = floor(f) % n, u = f - floor(f); return a[i] * (1 - u) + a[(i + 1) % n] * u; }
/** The legs while they kick. w: how far the legs are given to the stroke (a planned stroke itself, so they come from the hover and go back to it without a leap). */
export class Kick {
  constructor() { this.W = new Track(0); this.tau = 0; this.left = 0; this.name = null; this.out = { L: {}, R: {} }; this.spine = { bend: 0, twist: 0, side: 0 }; this.amp = 1; this.pace = 1; this.rest = 0; this.round = 0; this.seed = 1; this.lazy = 'L'; this.sizeT = new Track(1); this.goT = new Track(1); this.glideT = 2; this.slow = new Track(1); this.time = 0; }
  get size() { return this.sizeT.x; } get go() { return this.goT.x; }
  get w() { return this.W.x; } get u() { const S = STROKES[this.name]; return S ? this.tau / S.T : 0; }
  /** n rounds of a stroke (many: until stop). flip: left and right change places. rest: seconds more of gliding between two rounds. */
  start(name, n = 1, { flip = false, amp = 1, pace = 1, rest = 0 } = {}) { const same = this.name === name && this.flip === flip && (this.left > 0 || this.W.goal > 0); Object.assign(this, { amp, pace, rest }); this.left = n; if (!same) { this.next = { name, flip }; if (this.W.x < .02) this.take(); else this.W.aim(0, .7); } else if (this.W.goal < 1) this.W.to(1, .8); }
  take() { const S = STROKES[this.next.name]; this.name = this.next.name; this.flip = this.next.flip; this.next = null; this.tau = S.enter || 0; this.round = 0; this.seed++; this.sizeT.set(this.amp * (S.first || 1)); this.goT.set(this.pace); this.fresh(S); /* from the hover: the legs are given to the stroke over a second, and the first draw is slow */ this.W.to(1, S.long ? 1.5 : 1.0); this.slow.set(S.long ? .55 : .45).to(1, S.long ? 1.6 : 1.1); }
  /** A new round: never the same twice. Size 5 % either way, time 8 %, glide 1.4 to 2.8 s. */
  fresh(S) { const r = i => hash(this.seed * 13.7 + this.round * 3.1, i), v = S.loose || .12; this.sizeT.to(this.amp * (this.round === 0 && !S.even ? S.first || 1 : 1) * (1 + v * (2 * r(1) - 1)), .7); this.goT.to(this.pace / (1 + (S.loose ? .18 : .17) * (2 * r(2) - 1)), .7) /* size and pace change from round to round, but never in one step */; this.glideT = S.even ? 0 : max(.35, (S.T - S.glide) * (.74 + .42 * r(3)) + this.rest); this.rudder = r(4) < .28 ? (r(5) < .5 ? 'L' : 'R') : ''; }
  stop() { this.left = min(this.left, 1); this.next = null; }
  get busy() { return this.left > 0 || this.W.x > .05 || this.W.goal > 0; } get long() { return this.W.goal > 0 && !!STROKES[this.name]?.long; }
  step(dt) { const W = this.W; W.step(dt); this.slow.step(dt); this.sizeT.step(dt); this.goT.step(dt); this.time += dt; if (this.next && W.x < .02 && !W.busy) this.take(); const S = STROKES[this.name]; /* read only now: one stroke may just have taken the place of another */ if (!S || (W.x <= 0 && !W.busy)) { this.spine.bend = this.spine.twist = 0; return; }
    /* time in the round: its own pace, slower in the glide (never a frozen wait), and slow at the very start */ const g = S.even ? 1e9 : S.glide, pg = S.even ? 1 : (S.T - g) / max(.35, this.glideT), k = sst((this.tau - g) / .3) * (1 - sst((this.tau - (S.T - .25)) / .25)), p = (this.go + (pg - this.go) * k) * this.slow.x; if (this.left > 0 || W.goal > 0) { this.tau += dt * p; if (this.tau >= S.T) { this.tau -= S.T; this.round++; if (this.left > 0) this.left--; if (this.left <= 0) { /* done: back to the hover as the glide ends; the round runs on, slower, while the legs are taken back, so nothing stops short */ W.to(0, S.long ? 1.3 : 1.5); this.slow.to(.55, 1); } this.fresh(S); } } else { this.tau += dt * p; if (this.tau >= S.T) this.tau -= S.T; }
    const lz = S.lag ? this.lazy : ''; for (const e of ['L', 'R']) { const rows = S[(e === 'L') !== !!this.flip && S.L ? 'L' : 'R'], z = this.out[e], half = S.even && e === 'L' ? S.T * (.5 + .03 * sin(this.time * .37 + this.seed)) : 0, tau = this.tau - (e === lz ? S.lag : 0) + half, a = this.size * (e === lz ? .955 : 1); const sd = (e === 'L') !== !!this.flip && S.L ? 'L' : 'R', tl = e === lz ? tau - .085 * sin(2 * PI * tau / S.T) : tau /* the lazy leg is not only later: its whip is a little slower */; for (const key of KEYS) { const K = rows[key], v0 = S.long ? (key === 'hip' ? 6 : key === 'knee' ? 22 : K[0][1]) : K[0][1]; let v = v0 + (soft(S, sd, key, tl) - v0) * a; if (e === lz) { if (key === 'ankle') v = v * .93 - 2; else if (key === 'knee') v += 8 * sin(2 * PI * tau / S.T + 1) + 3.5 * sin(4 * PI * tau / S.T) - 2; else if (key === 'hip') v += 2 * sin(2 * PI * tau / S.T + 2.5); else if (key === 'toe' || key === 'twist') v *= .9; } if (key === 'toe' && this.rudder === e && !S.even) v += 7 * bump((this.tau - g - .5) / 1.1); z[key] = min(LIMITS[key][1], max(LIMITS[key][0], v)); } }
    const sp = S.spine || {}, lag = this.tau - .1; this.spine.bend = sp.bend ? curve(sp.bend, S.T, lag) * this.size * W.x : 0; this.spine.twist = sp.twist ? curve(sp.twist, S.T, lag) * this.size * W.x * (this.flip ? -1 : 1) : 0; }
}
