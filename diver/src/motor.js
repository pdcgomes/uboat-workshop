// How a wanted movement runs in time. Nobody moves a limb by chasing a goal: a movement is planned, from where the limb is and how fast it goes now, to a goal, in a set time, with a bell of pace that peaks a little before the middle. Plain sums, no drawing.
const { min, max, abs, pow, sqrt, sin, cos, hypot, acos } = Math;
/** The way of one stroke, 0 to 1 over u = 0 to 1: the fifth-order curve of least jerk, run on a clock that is a little ahead, so that the pace peaks at 43 % of the time and is 1.8 times the mean (a clock further ahead makes the start too hard). */
export const bell = u => { if (u <= 0) return 0; if (u >= 1) return 1; const w = pow(u, .87); return w * w * w * (10 - 15 * w + 6 * w * w); };
/** A bump, 0 at both ends and 1 in the middle, with no pace at the ends: for going a little too far and coming back. */
export const bump = u => u <= 0 || u >= 1 ? 0 : 64 * u * u * u * (1 - u) * (1 - u) * (1 - u);
/** Seconds a hand takes for a way of so many metres. */
export const reachTime = m => .55 + 1.2 * m;
/** Seconds a head or a hand takes to turn by so many degrees, so that its fastest pace stays below top degrees a second. */
export const turnTime = (deg, top = 250, least = .3) => max(least, 1.8 * abs(deg) / top);
/** What is left of a movement that is given up: from pace v and its change a to rest in T seconds, without a leap in either. Gives the way gone after t. All of it: v T / 2 + a T T / 12. */
const coast = (v, a, T, t) => { if (t >= T) t = T; const b = -(3 * v / (T * T) + 2 * a / T), c = (2 * v + a * T) / (T * T * T); return t * (v + t * (a / 2 + t * (b / 3 + t * c / 4))); };
/** One number with a pace. It moves only by planned strokes. */
export class Track {
  constructor(x = 0) { this.x = x; this.v = 0; this.a = 0; this.busy = false; this.goal = x; }
  /** Stand at x, still. */
  set(x) { this.x = this.goal = x; this.v = this.a = 0; this.busy = false; return this; }
  /** Go to goal in T seconds, beginning after delay. over: share of the way gone too far and taken back within settle seconds after T. What ran before fades out from its own pace. */
  to(goal, T = .6, delay = 0, over = 0, settle = .3) { const v = this.v, a = this.a, Tc = abs(v) > 1e-7 || abs(a) > 1e-6 ? max(.12, min(.45, T * .6)) : 0; this.x0 = this.x; this.v0 = v; this.a0 = a; this.Tc = Tc; this.D = Tc ? v * Tc / 2 + a * Tc * Tc / 12 : 0; this.d = goal - this.x0 - this.D; this.T = max(T, 1e-3); this.delay = delay; this.ob = over * this.d; this.settle = settle; this.t = 0; this.goal = goal; this.busy = true; return this; }
  /** The same, unless it is on its way there already. */
  aim(goal, T, delay, over, settle) { if (abs(goal - this.goal) > 1e-6) this.to(goal, T, delay, over, settle); return this; }
  /** Seconds until it is there. */
  get left() { return this.busy ? max(this.Tc, this.delay + this.T + (this.ob ? this.settle : 0)) - this.t : 0; }
  step(dt) { if (!this.busy) { this.v = this.a = 0; return this.x; } const t = this.t += dt, u = (t - this.delay) / this.T; let p = this.x0 + this.d * bell(u); if (this.Tc) p += coast(this.v0, this.a0, this.Tc, t); if (this.ob) p += this.ob * bump((t - this.delay - .62 * this.T) / (.38 * this.T + this.settle)); const v = (p - this.x) / dt; this.a = (v - this.v) / dt; this.v = v; this.x = p; if (t >= this.Tc && u >= 1 && (!this.ob || t >= this.delay + this.T + this.settle)) { this.x = this.goal; this.busy = false; } return this.x; }
}
// ---- turns: four numbers [x, y, z, w]
export const qmul = (a, b, o = [0, 0, 0, 1]) => { const ax = a[0], ay = a[1], az = a[2], aw = a[3], bx = b[0], by = b[1], bz = b[2], bw = b[3]; o[0] = aw * bx + ax * bw + ay * bz - az * by; o[1] = aw * by - ax * bz + ay * bw + az * bx; o[2] = aw * bz + ax * by - ay * bx + az * bw; o[3] = aw * bw - ax * bx - ay * by - az * bz; return o; };
export const qturn = (q, v, o = [0, 0, 0]) => { const x = q[0], y = q[1], z = q[2], w = q[3], vx = v[0], vy = v[1], vz = v[2], cx = y * vz - z * vy + w * vx, cy = z * vx - x * vz + w * vy, cz = x * vy - y * vx + w * vz; o[0] = vx + 2 * (y * cz - z * cy); o[1] = vy + 2 * (z * cx - x * cz); o[2] = vz + 2 * (x * cy - y * cx); return o; };
export const qaxis = (x, y, z, w, o = [0, 0, 0, 1]) => { const l = hypot(x, y, z); if (l < 1e-12) { o[0] = o[1] = o[2] = 0; o[3] = 1; return o; } const s = sin(w / 2) / l; o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = cos(w / 2); return o; };
/** From a to b by the short way, also beyond b (k above 1). */
export const qslerp = (a, b, k, o = [0, 0, 0, 1]) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let p, q; if (d > .99995) { p = 1 - k; q = k; } else { const w = acos(d), n = sin(w); p = sin((1 - k) * w) / n; q = sin(k * w) / n; } q *= s; const x = a[0] * p + b[0] * q, y = a[1] * p + b[1] * q, z = a[2] * p + b[2] * q, w = a[3] * p + b[3] * q, l = 1 / (hypot(x, y, z, w) || 1); o[0] = x * l; o[1] = y * l; o[2] = z * l; o[3] = w * l; return o; };
/** The turn between two, radians. */
export const qangle = (a, b) => 2 * acos(min(1, abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
/** The turn that has x along X and z as near Z as it can be. */
export const qframe = (X, Z, o = [0, 0, 0, 1]) => { let xl = hypot(X[0], X[1], X[2]) || 1; const xx = X[0] / xl, xy = X[1] / xl, xz = X[2] / xl, k = Z[0] * xx + Z[1] * xy + Z[2] * xz; let zx = Z[0] - xx * k, zy = Z[1] - xy * k, zz = Z[2] - xz * k, zl = hypot(zx, zy, zz); if (zl < 1e-9) { zx = -xy; zy = xx; zz = 0; zl = hypot(zx, zy) || 1; if (zl < 1e-6) { zx = 0; zy = 0; zz = 1; zl = 1; } } zx /= zl; zy /= zl; zz /= zl; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, tr = xx + yy + zz; /* columns: x, y, z */
  if (tr > 0) { const s = sqrt(tr + 1) * 2; o[3] = s / 4; o[0] = (yz - zy) / s; o[1] = (zx - xz) / s; o[2] = (xy - yx) / s; } else if (xx > yy && xx > zz) { const s = sqrt(1 + xx - yy - zz) * 2; o[3] = (yz - zy) / s; o[0] = s / 4; o[1] = (yx + xy) / s; o[2] = (zx + xz) / s; } else if (yy > zz) { const s = sqrt(1 + yy - xx - zz) * 2; o[3] = (zx - xz) / s; o[0] = (yx + xy) / s; o[1] = s / 4; o[2] = (zy + yz) / s; } else { const s = sqrt(1 + zz - xx - yy) * 2; o[3] = (xy - yx) / s; o[0] = (zx + xz) / s; o[1] = (zy + yz) / s; o[2] = s / 4; } return o; };
/** A direction or an attitude with a turning pace. On a new goal what ran before fades out from its own pace while the new stroke fades in: the pace never leaps, and the way is always the short one. */
export class Turn {
  constructor(q = [0, 0, 0, 1]) { this.q = q.slice(); this.w = [0, 0, 0]; this.pace = 0; this.acc = 0; this.busy = false; this.goal = q.slice(); this.q0 = q.slice(); this.g = q.slice(); this.ax = [1, 0, 0]; this._a = [0, 0, 0, 1]; this._b = [0, 0, 0, 1]; }
  set(q) { for (let i = 0; i < 4; i++) this.q[i] = this.goal[i] = q[i]; this.w[0] = this.w[1] = this.w[2] = 0; this.pace = this.acc = 0; this.busy = false; return this; }
  to(goal, T = .6, delay = 0, over = 0, settle = .3) { const v = this.pace, Tc = v > 1e-5 ? max(.12, min(.45, T * .6)) : 0, a = Tc ? this.acc : 0; for (let i = 0; i < 4; i++) { this.q0[i] = this.q[i]; this.goal[i] = goal[i]; } this.v0 = v; this.a0 = a; this.Tc = Tc; if (Tc) { for (let i = 0; i < 3; i++) this.ax[i] = this.w[i] / v; const D = v * Tc / 2 + a * Tc * Tc / 12, r = qaxis(this.ax[0], this.ax[1], this.ax[2], -D, this._a); qmul(r, goal, this.g); } else for (let i = 0; i < 4; i++) this.g[i] = goal[i]; this.T = max(T, 1e-3); this.delay = delay; this.ob = over; this.settle = settle; this.t = 0; this.busy = true; return this; }
  /** The same, unless it is on its way there already. */
  aim(goal, T, delay, over, settle) { if (qangle(goal, this.goal) > 1e-4) this.to(goal, T, delay, over, settle); return this; }
  get left() { return this.busy ? max(this.Tc, this.delay + this.T + (this.ob ? this.settle : 0)) - this.t : 0; }
  step(dt) { if (!this.busy) { this.w[0] = this.w[1] = this.w[2] = 0; this.pace = this.acc = 0; return this.q; } const t = this.t += dt, u = (t - this.delay) / this.T, q = this.q, was = this._b; for (let i = 0; i < 4; i++) was[i] = q[i]; let k = bell(u); if (this.ob) k += this.ob * bump((t - this.delay - .62 * this.T) / (.38 * this.T + this.settle)); qslerp(this.q0, this.g, k, q); if (this.Tc) { const r = qaxis(this.ax[0], this.ax[1], this.ax[2], coast(this.v0, this.a0, this.Tc, t), this._a); qmul(r, q, q); }
    /* the pace it has now: the turn from the last picture to this one */ const x = -was[0], y = -was[1], z = -was[2], w = was[3]; let dx = q[3] * x + q[0] * w + q[1] * z - q[2] * y, dy = q[3] * y - q[0] * z + q[1] * w + q[2] * x, dz = q[3] * z + q[0] * y - q[1] * x + q[2] * w, dw = q[3] * w - q[0] * x - q[1] * y - q[2] * z; if (dw < 0) { dx = -dx; dy = -dy; dz = -dz; } const s = 2 / dt; this.w[0] = dx * s; this.w[1] = dy * s; this.w[2] = dz * s; const p = hypot(this.w[0], this.w[1], this.w[2]); this.acc = (p - this.pace) / dt; this.pace = p; if (t >= this.Tc && u >= 1 && (!this.ob || t >= this.delay + this.T + this.settle)) { for (let i = 0; i < 4; i++) q[i] = this.goal[i]; this.busy = false; } return q; }
}
/** A value that follows what is felt, not what is wanted: a spring with just enough damping, so that it never starts with a leap and never swings. T: seconds. Only for answers of the body to forces, never for a wanted movement. */
export class Spring { constructor(x = 0) { this.x = x; this.v = 0; } set(x) { this.x = x; this.v = 0; return this; } step(goal, dt, T = .3) { const a = (goal - this.x) / (T * T) - 2 * this.v / T; this.v += a * dt; this.x += this.v * dt; return this.x; } }
/** Things that happen one after the other: at(seconds from now, what). */
export class Script { constructor() { this.E = []; this.t = 0; } clear() { this.E.length = 0; return this; } get busy() { return this.E.length > 0; } at(t, f) { const E = this.E, w = this.t + t; let i = E.length; while (i > 0 && E[i - 1][0] > w) i--; E.splice(i, 0, [w, f]); return this; } step(dt) { this.t += dt; const E = this.E; while (E.length && E[0][0] <= this.t) E.shift()[1](); } }
/** A number that is the same for the same two numbers: 0 to 1. */
export const hash = (a, b = 0) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
