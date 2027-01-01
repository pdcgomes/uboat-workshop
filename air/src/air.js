// The air in the water: one set of parcels from the moment the sea closes over them until their last bubble bursts as foam. No drawing in here.
// A parcel is a handful of bubbles of about one size with a true volume of air. Under water it goes with the source's own flow and its bubbles' rise; where it reaches the
// surface the same parcel lies there as foam. Nothing is ever made at the surface. books: air in, under, lying, burst (m3); in = under + lying + burst.
// Heights are counted from the moving surface (y = 0 is the sea's surface at that place, wherever the swell has it), so the swell carries everything; the drawing adds it.
import { rise, size, lasts, stream, G } from './nature.js';

const TAU = Math.PI * 2, N = 24, M = N - 1;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const dice = (s = 7) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** A box of whirls that repeats: speeds without sources or sinks (the curl of a smooth random field), mean square 1. */
function whirls(R) {
  const P = [0, 1, 2].map(() => { const c = 8, g = Float32Array.from({ length: c ** 3 }, () => R() * 2 - 1), o = new Float32Array(N ** 3), at = (i, j, k) => g[(i % c) + c * ((j % c) + c * (k % c))], w = f => [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6]; for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = [i, j, k].map(v => v * c / N), b = q.map(Math.floor), W = q.map((v, n) => w(v - b[n])); let s = 0; for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) for (let l = 0; l < 4; l++) s += W[0][l] * W[1][m] * W[2][n] * at(b[0] + l, b[1] + m, b[2] + n); o[i + N * (j + N * k)] = s; } return o; });
  const V = new Float32Array(N ** 3 * 3), ix = (i, j, k) => ((i + N) % N) + N * (((j + N) % N) + N * ((k + N) % N)), d = (f, i, j, k, a) => a === 0 ? f[ix(i + 1, j, k)] - f[ix(i - 1, j, k)] : a === 1 ? f[ix(i, j + 1, k)] - f[ix(i, j - 1, k)] : f[ix(i, j, k + 1)] - f[ix(i, j, k - 1)]; let e = 0;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = 3 * ix(i, j, k), v = [d(P[2], i, j, k, 1) - d(P[1], i, j, k, 2), d(P[0], i, j, k, 2) - d(P[2], i, j, k, 0), d(P[1], i, j, k, 0) - d(P[0], i, j, k, 1)]; for (let a = 0; a < 3; a++) { V[o + a] = v[a]; e += v[a] * v[a]; } }
  e = Math.sqrt(e / V.length); for (let i = 0; i < V.length; i++) V[i] /= e; return V;
}
const W3 = new Float32Array(3);
function whirl(V, x, y, z, k, o) { // trilinear, x y z in boxes
  x = (x - Math.floor(x)) * N; y = (y - Math.floor(y)) * N; z = (z - Math.floor(z)) * N; const i = x | 0, j = y | 0, l = z | 0, u = x - i, v = y - j, w = z - l, i0 = i % N, i1 = (i + 1) % N, j0 = (j % N) * N, j1 = ((j + 1) % N) * N, l0 = (l % N) * N * N, l1 = ((l + 1) % N) * N * N;
  const a = 3 * (i0 + j0 + l0), b = 3 * (i1 + j0 + l0), c = 3 * (i0 + j1 + l0), d = 3 * (i1 + j1 + l0), e = 3 * (i0 + j0 + l1), f = 3 * (i1 + j0 + l1), g = 3 * (i0 + j1 + l1), h = 3 * (i1 + j1 + l1), A = (1 - u) * (1 - v) * (1 - w) * k, B = u * (1 - v) * (1 - w) * k, C = (1 - u) * v * (1 - w) * k, D = u * v * (1 - w) * k, E = (1 - u) * (1 - v) * w * k, F = u * (1 - v) * w * k, H = (1 - u) * v * w * k, I = u * v * w * k;
  for (let n = 0; n < 3; n++) o[n] += V[a + n] * A + V[b + n] * B + V[c + n] * C + V[d + n] * D + V[e + n] * E + V[f + n] * F + V[g + n] * H + V[h + n] * I;
}

/** A stream of water that falls in. Set at, fall, flow (m3/s); it works out the rest. */
export class Stream {
  constructor(o = {}) { Object.assign(this, { at: [0, 0], dir: [0, 0], fall: 1, flow: 1e-3, v0: .5 }, o); this.live = new Float32Array(16); this.due = 0; this.key = ''; this.up = 0; this.t = 0; this.now = 0; this.learn(); }
  learn() { const q = Math.max(this.now, 1e-7), k = this.fall.toFixed(2) + q.toPrecision(2); if (k === this.key) return; this.key = k; const S = this.S = stream(this.fall, q, this.v0); if (q < 4e-6) S.qa = 0; /* single drops bring their own air (drop()) */ this.C = S.cone; this.dz = S.cone.length > 1 ? S.cone[1][0] : .01; if (S.qa > 0) { this.deep = S.deep; this.wide = S.wide; } this.deep = Math.max(this.deep || .05, .05); this.wide = Math.max(this.wide || .05, .03); }
}

/** A source that brings its own air: a landing, threads off a fin, air from skin and folds, a blowhole, a vent. No stream of water holds it; its air keeps its first speed for a moment, then rises, and much of it together lifts the water.
 *  at [x, y, z] (y from the surface, down is negative), dir, speed (m/s), air (m3/s), last (s), sizes [smallest, torn, largest] (m), width (m), line [x, y, z]: half of a line it comes from, hold (s) how long it keeps its speed, body [x, y, z]: speed of the moving body, no: its own number, so that no two look alike. All may be changed while it lasts. */
export class Burst {
  constructor(o = {}) { Object.assign(this, { at: [0, -.5, 0], dir: [0, -1, 0], speed: 0, air: 1e-3, last: 1, sizes: [1e-3, 4e-3, 1e-2], width: .1, line: [0, 0, 0], hold: .3, body: [0, 0, 0] }, o); Object.assign(this, { free: true, live: new Float32Array(16), dz: 99, deep: 99, up: 0, t: 0, due: 0 }); this.size_(); }
  size_() { this.wide = Math.max(this.width, .03) + .6 * Math.hypot(...this.line); this.C = [[0, this.wide / 2, 0, 0]]; }
  get over() { return this.t >= this.last; }
  give(A, dt) {
    const R = A.R; this.size_(); const lift = Math.min(1.6, .6 * Math.sqrt(G * (this.have || 0)) / this.wide); this.up += (lift - this.up) * (1 - Math.exp(-dt / (lift > this.up ? .5 : 1.2))); if (this.over) return;
    const part = Math.min(dt, this.last - this.t), one = Math.PI / 6 * this.sizes[1] ** 3, slots = A.most * .7 / A.busy(), vp = Math.max(this.air * Math.min(this.last, 4) / slots, one * .7) * (1 + 20 * Math.max(0, A.n / A.most - .85)); this.t += dt; this.due += this.air * part; const end = this.over;
    for (let g = 800; this.due > (end ? 1e-12 : 0) && g--;) { const d = size(R, this.sizes[1], this.sizes[0], this.sizes[2]), vol = end ? Math.min(this.due, Math.max(vp, Math.PI / 6 * d ** 3)) : Math.max(vp * (.7 + .6 * R()), Math.PI / 6 * d ** 3), l = R() * 2 - 1, a = R() * TAU, q = this.width / 2 * Math.sqrt(R()), v = this.speed * (.5 + .7 * R()), w = .25 * this.speed, at = this.at, D = this.dir, B = this.body, x = at[0] + l * this.line[0] + q * Math.cos(a), y = Math.min(-.01, at[1] + l * this.line[1] - R() * v * dt), z = at[2] + l * this.line[2] + q * Math.sin(a); if (!A.put(x, y, z, D[0] * v + B[0] + w * (R() - .5), D[1] * v + B[1] + w * (R() - .5), D[2] * v + B[2] + w * (R() - .5), Math.min(d, Math.cbrt(vol * 6 / Math.PI)), vol, this, x, z, this.hold * (.5 + R()))) break; this.due -= vol; }
  }
}

export class Air {
  /** most: parcels at most; grains: bubbles drawn for a parcel at most. */
  constructor({ most = 4000, grains = 20, seed = 7 } = {}) {
    Object.assign(this, { most, grains, R: dice(seed), t: 0, src: [], books: { in: 0, burst: 0 }, n: 0, drift: [0, 0], ms: 0 });
    this.V = whirls(dice(3)); const f = k => new Float32Array(most * k);
    this.p = f(4); /* x, y, z, size of its bubbles */ this.q = f(4); /* age, seed, how many bubbles, -1 under or seconds lying as foam */ this.r = f(4); /* light that reaches it, how freely the eye sees it, how far it has spread, its life as foam */
    this.v = f(3); this.w = f(4); /* the axis it was born on, its rise, whether its source's flow still holds it */ this.vol = f(1); this.ofs = new Uint8Array(most); this.free = []; for (let i = most; i--;) { this.free.push(i); this.q[i * 4 + 2] = 0; }
    this.g = { n: 20, lo: [-1, -1, -1], d: [.1, .1, .1], a: new Float32Array(8000), s: new Float32Array(8000), l: new Float32Array(8000) };
  }
  /** Takes a source in; one that has ended and has no air left gives up its place. */
  add(s) { const i = this.src.findIndex(o => o.over && !o.have); s.no ??= this.src.length; if (i < 0) this.src.push(s); else this.src[i] = s; return s; }
  busy() { let n = 0; for (const s of this.src) if (!s.over) n++; return Math.max(1, n); }
  /** One parcel: place, speed, bubble size, volume, source. Returns false when all are in use (the air is then not taken either, so the books stay true). */
  put(x, y, z, vx, vy, vz, d, vol, s, ax = x, az = z, hold = 1) { const i = this.free.pop(); if (i === undefined) return false; const R = this.R, a = i * 4, b = i * 3, one = Math.PI / 6 * d ** 3; this.p.set([x, y, z, d], a); this.q.set([0, R(), Math.max(1, Math.min(this.grains, Math.round(vol / one))), -1], a); this.r.set([1, 1, Math.max(Math.min(.004 + .5 * d, .01), Math.cbrt(vol * 1.1)), lasts(d) * (.7 + .6 * R())], a); this.v.set([vx, vy, vz], b); this.w.set([ax, az, rise(d), hold], a); this.vol[i] = vol; this.ofs[i] = this.src.indexOf(s); this.books.in += vol; this.n++; return true; }
  drop_(i) { this.q[i * 4 + 2] = 0; this.vol[i] = 0; this.free.push(i); this.n--; }
  /** A single drop of water has hit the sea. d: its width, v: its speed. Two in three leave nothing behind. */
  drop(x, z, d, v, s) { const R = this.R; if (v < 1.4 || R() > .36) return 0; const n = 1 + (R() * R() * 5 | 0); for (let k = 0; k < n; k++) { const b = .0006 + .0032 * R() * R() * clamp(d / .005, .4, 1.3), a = R() * TAU, r = d * (.4 + R()); this.put(x + r * Math.cos(a), -.004, z + r * Math.sin(a), (R() - .5) * .15, -(.25 + .5 * R()) * Math.min(v, 5) * .3, (R() - .5) * .15, b, Math.PI / 6 * b ** 3, s); } return n; }
  step(dt) {
    const t0 = performance.now(), R = this.R; this.t += dt; for (const s of this.src) if (s.give) s.give(this, dt); else this.feed(s, dt); this.move(dt); this.light(dt); this.ms += (performance.now() - t0 - this.ms) * .05;
  }
  feed(s, dt) {
    const R = this.R; s.t += dt; s.now += (s.flow - s.now) * (1 - Math.exp(-dt / .12)); if (s.flow === 0 && s.now < 2e-6) s.now = 0; s.learn(); const S = s.S, L = s.live, qa = S.qa;
    // the stream under water reaches down step by step when it begins and lives on for a moment when it ends: deeper water is slower in both
    for (let i = 0; i < 16; i++) { const z = (i + .5) / 16 * s.deep, k = Math.min(z / s.dz | 0, s.C.length - 1), u = s.C[k][2], T = .05 + .5 * z / Math.max(u, .3) + .25 * s.C[k][1] / Math.max(u, .3); L[i] += ((qa > 0 ? 1 : 0) - L[i]) * (1 - Math.exp(-dt / T)); }
    const lift = .55 * Math.cbrt(G * qa / Math.max(s.wide, .04)); s.up += (lift - s.up) * (1 - Math.exp(-dt / (lift > s.up ? .8 : 1.2))); s.pulse = 1; if (qa <= 0) return;
    // no stream is even: lumps of water, each with its gulp of air, some seven a second, over a slower coming and going
    const gulp = .55 + .45 * Math.sin(s.t * 43 + 2.1 * Math.sin(s.t * 7.3)) * Math.sin(s.t * 19.7 + 1.7), slow = 1 + .3 * Math.sin(s.t * 2.3 + Math.sin(s.t * .9) * 2); s.pulse = Math.max(.1, gulp * slow);
    const stay = 1.9 * s.deep / .2 + 1.2, want = this.most * .72 / this.busy() / stay, full_ = Math.max(0, this.n / this.most - .78) * 9, vp = Math.max(qa / want, 1.2e-8) * (1 + full_ * full_) /* when the parcels run short each takes more, so that no air is turned away */; s.due += qa * s.pulse / .55 * dt; let guard = 400;
    while (s.due > 0 && guard--) { const a = R() * TAU, fine = R() < .05, d = fine ? 1.2e-4 + 2.4e-4 * R() : size(R), vol = fine ? vp * .018 : Math.max(vp * (.7 + .6 * R()), Math.PI / 6 * d ** 3), r = S.d * (.45 + .25 * R()), v = Math.min(S.v, 5) * (.35 + .4 * R()); const n = d < 1e-3 && !fine ? Math.min(6, Math.ceil(1.5e-3 / d)) : 1; s.due -= vol; let full = false; for (let k = 0; k < n && !full; k++) { const b = a + k * 2.4; full = !this.put(s.at[0] + r * Math.cos(b), -.002 - .01 * R(), s.at[1] + r * Math.sin(b), s.dir[0] * .3 * v + r * Math.cos(b) * 2, -v * (1 - .1 * k), s.dir[1] * .3 * v + r * Math.sin(b) * 2, d, vol / n, s, s.at[0], s.at[1]); } if (full) { s.due = Math.min(s.due, 0); break; } } // fine bubbles hide far more than their air tells: shared out over several parcels, or each would be a white ball
  }
  move(dt) {
    const { p, q, r, v, w, V, R } = this, t = this.t, dx = this.drift[0] * dt, dz = this.drift[1] * dt, kv = 1 - Math.exp(-dt / .045);
    for (const s of this.src) s.sum_ = 0;
    for (let i = 0; i < this.most; i++) { const a = i * 4; if (q[a + 2] === 0) continue; const b = i * 3, s = this.src[this.ofs[i]], no = (s.no || 0) * .37; if (q[a + 3] < 0) s.sum_ += this.vol[i]; else s.lies_ = 1; q[a] += dt; w[a] += dx; w[a + 1] += dz; const ax = p[a] - w[a], az = p[a + 2] - w[a + 1], rr = Math.hypot(ax, az) + 1e-5, W = s.wide, up = s.up;
      if (q[a + 3] < 0) { const y = p[a + 1], dep = -y, c = s.C[Math.min(dep / s.dz | 0, s.C.length - 1)], k = Math.min(dep / s.deep * 16 | 0, 15), me = .78 + .42 * ((q[a + 1] * 7.13) % 1), on = s.free ? 0 : s.live[k] * me * (dep < .8 * s.deep ? 1 : Math.exp(-(((dep - .8 * s.deep) / (.28 * s.deep)) ** 2))) /* no two go equally deep, and the stream fades out below */, Rz = c[1], g = rr / (Rz * .8), dn = 1.5 * c[2] * on * Math.exp(-g * g), ring = (rr - Rz * .9 - .25 * W) / (.45 * W + .3 * Rz), lift = up * (s.free ? Math.exp(-rr * rr / (W * W)) : Math.exp(-ring * ring)) * sst(1.3, .6, dep / s.deep) * sst(0, .12 * W, dep);
        // near the surface the water that came up spreads out; lower down it is drawn in by the stream
        const out = up * 1.5 * Math.exp(y / (.3 * W)) * Math.min(rr / (.5 * W), 1) * Math.exp(-rr / (2.2 * W)) - .09 * c[2] * on * sst(.6 * Rz, 1.5 * Rz, rr) * Math.exp(-rr / (2 * Rz + .05)) * sst(.1 * W, .4 * W, dep), e = .34 * dn + .30 * up + .022, l1 = 1 / (3.2 * Rz + .12), l2 = l1 * 2.7, fall = t * (.25 + .12 * up); // whirls as large as the stream is wide, carried along
        W3[0] = W3[1] = W3[2] = 0; whirl(V, p[a] * l1 + no, y * l1 + fall, p[a + 2] * l1, e, W3); whirl(V, p[a] * l2 + .3, y * l2 + fall * 1.9 + .6, p[a + 2] * l2, e * .55, W3); const near = sst(0, .03 + .1 * W, dep);
        const tx = out * ax / rr + W3[0] + s.dir[0] * .3 * dn, ty = -dn + lift + w[a + 2] + W3[1] * near, tz = out * az / rr + W3[2] + s.dir[1] * .3 * dn, kk = s.free ? 1 - Math.exp(-dt / (w[a + 3] * (q[a] > 3 * w[a + 3] ? .3 : 1))) : q[a] < .1 && dn < .01 ? 1 - Math.exp(-dt / .09) : kv; v[b] += (tx - v[b]) * kk; v[b + 1] += (ty - v[b + 1]) * kk; v[b + 2] += (tz - v[b + 2]) * kk;
        p[a] += v[b] * dt + dx; p[a + 1] += v[b + 1] * dt; p[a + 2] += v[b + 2] * dt + dz; r[a + 2] += ((.15 * W + .008) * sst(0, 1., q[a]) + .01 + Math.cbrt(this.vol[i]) + (p[a + 3] < 8e-4 ? .014 * Math.min(q[a], 8) : 0) - r[a + 2]) * Math.min(1, dt * 2) * (q[a + 2] > 5 ? 1 : .2); if (p[a + 2] < .012) { p[a + 2] = .012; v[b + 2] = Math.abs(v[b + 2]) * .3; }
        if (p[a + 1] > -.5 * p[a + 3] && v[b + 1] > 0) { p[a + 1] = 0; q[a + 3] = 0; } else if (q[a] > 45) { this.books.burst += this.vol[i]; this.drop_(i); } }
      else { // foam: on the surface water, which runs outward over the plume, slower and slower; it never goes faster than the water
        const u = up * 1.5 * Math.min(rr / (.5 * W), 1) * Math.exp(-rr / (2.2 * W)), e = .16 * up + .016; W3[0] = W3[1] = W3[2] = 0; whirl(V, p[a] * 1.3, t * .05, p[a + 2] * 1.3, e, W3); whirl(V, p[a] * 4.1, t * .11 + .5, p[a + 2] * 4.1, e * .7, W3); const k = 1 - Math.exp(-dt / .15); v[b] += (u * ax / rr + W3[0] - v[b]) * k; v[b + 2] += (u * az / rr + W3[2] - v[b + 2]) * k; p[a] += v[b] * dt + dx; p[a + 2] += v[b + 2] * dt + dz; p[a + 1] = 0; if (p[a + 2] < .008) p[a + 2] = .008;
        const old = Math.exp(-q[a + 3] / r[a + 3]); q[a + 3] += dt; const now = Math.exp(-q[a + 3] / r[a + 3]), go = this.vol[i] * (1 - now / old); this.vol[i] -= go; this.books.burst += go; if (now < .03) { this.books.burst += this.vol[i]; this.drop_(i); } } }
    for (const s of this.src) { s.have = s.sum_ || (s.lies_ ? 1e-12 : 0); s.lies_ = 0; } // what is still under of each source's air; a last trace while its foam lies
  }
  /** How much daylight each parcel gets and how much white lies between it and the eye: both from the same coarse box of air. eye, sun: set by the page. */
  light(dt) {
    const g = this.g, n = g.n, { p, q, r, vol } = this; let D = .1, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const o of this.src) { if (o.over && !o.have) continue; const w = o.wide * 1.5 + .06; x0 = Math.min(x0, o.at[0] - w); x1 = Math.max(x1, o.at[0] + w); const z = o.at[o.free ? 2 : 1]; z0 = Math.min(z0, z - w); z1 = Math.max(z1, z + w); D = Math.max(D, o.free ? -o.at[1] + o.wide + o.speed * o.hold * 1.5 : o.deep * 1.25); } const any = x1 > x0, cx = any ? (x0 + x1) / 2 : 0, cz = any ? (z0 + z1) / 2 : 0, W = any ? Math.max(.1, (x1 - x0) / 2, (z1 - z0) / 2) : .1; const k = Math.min(1, dt * 1.5); g.W = (g.W || W) + (W - (g.W || W)) * k; g.D = (g.D || D) + (D - (g.D || D)) * k; g.lo = [cx - g.W, -g.D, cz - g.W]; g.d = [2 * g.W / n, g.D / n, 2 * g.W / n]; const [lx, ly, lz] = g.lo, [ex, ey, ez] = g.d, c = 1.5 / (ex * ey * ez), A = g.a, S = g.s, L = g.l, keep = Math.exp(-dt / .12); A.fill(0);
    for (let i = 0; i < this.most; i++) { const a = i * 4; if (q[a + 2] === 0) continue; const x = (p[a] - lx) / ex - .5, y = (p[a + 1] - ly) / ey - .5, z = (p[a + 2] - lz) / ez - .5; if (x < 0 || z < 0 || y < 0 || x >= n - 1 || z >= n - 1) continue; const X = x | 0, Y = Math.min(y | 0, n - 2), Z = z | 0, u = x - X, f = Math.min(y - Y, 1), h = z - Z, m = vol[i] / p[a + 3] * c, o = X + n * (Z + n * Y), m0 = m * (1 - f), m1 = m * f; for (let b = 0; b < 2; b++) for (let d = 0; d < 2; d++) { const e = (b ? u : 1 - u) * (d ? h : 1 - h); A[o + b + n * d] += m0 * e; A[o + b + n * d + n * n] += m1 * e; } }
    for (let i = 0; i < 8000; i++) S[i] = S[i] * keep + A[i] * (1 - keep); // per metre; eased, so that no parcel makes the light tremble
    const sun = this.sun || [0, 1, 0], sx = sun[0] / sun[1] * ey / ex, sz = sun[2] / sun[1] * ey / ez, ds = ey / sun[1]; for (let Y = n - 1; Y >= 0; Y--) for (let Z = 0; Z < n; Z++) for (let X = 0; X < n; X++) { const o = X + n * (Z + n * Y); if (Y === n - 1) { L[o] = S[o] * ds * .5; continue; } const x = clamp(X + sx, 0, n - 1.001), z = clamp(Z + sz, 0, n - 1.001), i = x | 0, j = z | 0, u = x - i, v = z - j, b = i + n * (j + n * (Y + 1)); L[o] = (L[b] * (1 - u) + L[b + 1] * u) * (1 - v) + (L[b + n] * (1 - u) + L[b + n + 1] * u) * v + (S[o] + S[o + n * n]) * .5 * ds; }
    const E = this.eye || [0, 1, 2], turn = this.turn = ((this.turn || 0) + 1) & 3, at = (F, x, y, z) => { const X = (x - lx) / ex | 0, Y = (y - ly) / ey | 0, Z = (z - lz) / ez | 0; return X < 0 || Y < 0 || Z < 0 || X >= n || Y >= n || Z >= n ? 0 : F[X + n * (Z + n * Y)]; }, st = Math.max(ex, ey) * 1.3;
    for (let i = turn; i < this.most; i += 4) { const a = i * 4; if (q[a + 2] === 0) continue; const x = p[a], y = Math.min(p[a + 1], -1e-4), z = p[a + 2], tau = at(L, x, y, z); let dx = E[0] - x, dy = E[1] - y, dz = E[2] - z; const l = Math.hypot(dx, dy, dz) || 1; dx *= st / l; dy *= st / l; dz *= st / l; let m = 0; for (let k = 1; k < 7; k++) m += at(S, x + dx * k, y + dy * k, z + dz * k) * st; const e = q[a] < .1 ? 1 : 1 - Math.exp(-dt * 4 / .12); r[a] += (1 / (1 + .17 * tau) - r[a]) * e; r[a + 1] += (Math.exp(-.35 * m) - r[a + 1]) * e; } // light: clouds of bubbles throw it forward (g about .85), so it dies slowly: 1 / (1 + 3/4 (1 - g) tau)
  }
  /** Share of air at a place, 0 to 1. */
  at(x, y, z) { const g = this.g, n = g.n, X = (x - g.lo[0]) / g.d[0] | 0, Y = (y - g.lo[1]) / g.d[1] | 0, Z = (z - g.lo[2]) / g.d[2] | 0; return X < 0 || Y < 0 || Z < 0 || X >= n || Y >= n || Z >= n ? 0 : g.s[X + n * (Z + n * Y)] * 2.3e-3 / 1.5; }
  /** What there is now: air under and lying (litres), depth within which 95 % of the air under water is, width of 90 %, area of foam (m2). */
  sum() { const ys = [], rs = []; let u = 0, f = 0, area = 0; for (let i = 0; i < this.most; i++) { const a = i * 4; if (this.q[a + 2] === 0) continue; const m = this.vol[i]; if (this.q[a + 3] < 0) { u += m; ys.push([-this.p[a + 1], m]); rs.push([Math.hypot(this.p[a] - this.w[a], this.p[a + 2] - this.w[a + 1]), m]); } else { f += m; area += m * 1.5 / this.p[a + 3]; } } const cut = (L, s) => { L.sort((x, y) => x[0] - y[0]); let c = 0; for (const [x, m] of L) { c += m; if (c >= s * u) return x; } return 0; }; return { under: u * 1e3, lying: f * 1e3, deep: cut(ys, .95), wide: 2 * cut(rs, .9), area, n: this.n, lost: this.books.in - this.books.burst - u - f }; }
}
