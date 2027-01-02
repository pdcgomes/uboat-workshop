// One bubble as a body with a surface. No curve is played back: impulse and spin follow from buoyancy, drag, added mass
// and the lift of the wake; the wake is an oscillator the motion acts back on; the surface is a set of waves with the
// tension, inertia and damping of the real one, pushed by the pressure of the wake.
import { G, RHO, SIG, NU, Eo, cdTomiyama, eLoth, uTomiyama } from './published.js';
const { sqrt, exp, sin, cos, PI, abs, min, max, tanh, log, acos, atan, hypot } = Math;
const cl = (x, a, b) => x < a ? a : x > b ? b : x, sst = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const ROWS = 88, COLS = 112, LMAX = 8, NP = 64, NB = 72, NRIM = 22;

function addedMass(l) { // l = height / width; Lamb 1932: along the axis, across it, and the shape numbers
  const f = (l) => l < 1 ? 2 / (1 - l * l) * (1 - l / sqrt(1 - l * l) * acos(l)) : 2 / (l * l - 1) * (l / sqrt(l * l - 1) * log(l + sqrt(l * l - 1)) - 1);
  const a = abs(l - 1) < .03 ? f(.97) + (f(1.03) - f(.97)) * (l - .97) / .06 : f(l), b = 1 - a / 2; return [a / (2 - a), b / (2 - b), a, b];
}
// exact step of x'' + 2 b x' + w2 (x - eq) = 0
function osc(x, v, eq, w2, b, dt) { const y = x - eq, q = w2 - b * b, e = exp(-b * dt); if (q > 1e-9) { const w = sqrt(q), c = cos(w * dt), s = sin(w * dt) / w; return [eq + e * (y * c + (v + b * y) * s), e * (v * c - (w2 * y + b * v) * s)]; }
  const w = sqrt(max(-q, 1e-9)), c = Math.cosh(w * dt), s = Math.sinh(w * dt) / w; return [eq + e * (y * c + (v + b * y) * s), e * (v * c - (w2 * y + b * v) * s)]; }

const FC = new Float64Array(NP), FS = new Float64Array(NP); for (let i = 0; i < NP; i++) { FC[i] = cos(2 * PI * i / NP); FS[i] = sin(2 * PI * i / NP); }
function fft(re, im, o, st) { for (let i = 1, j = 0; i < NP; i++) { let b = NP >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const p = o + i * st, q = o + j * st; let t = re[p]; re[p] = re[q]; re[q] = t; t = im[p]; im[p] = im[q]; im[q] = t; } }
  for (let n = 2; n <= NP; n <<= 1) { const h = n >> 1, s = NP / n; for (let i = 0; i < NP; i += n) for (let k = 0; k < h; k++) { const c = FC[k * s], d = FS[k * s], p = o + (i + k) * st, q = p + h * st, x = re[q] * c - im[q] * d, y = re[q] * d + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }

const WK = []; for (let y = 0; y < NP; y++) for (let x = 0; x < NP; x++) { const kx = x > NP / 2 ? x - NP : x, ky = y > NP / 2 ? y - NP : y, kk = hypot(kx, ky); if (kk >= 1 && kk <= 22) WK.push([y * NP + x, kk]); }
const WI = Int32Array.from(WK, q => q[0]), WM = Float32Array.from(WK, q => q[1]), WR = [...new Set(WM)], WN = Int32Array.from(WM, q => WR.indexOf(q)), WT = new Float64Array(WR.length * 7);
// real harmonics: associated Legendre with unit mean square, by row
const MODES = []; for (let l = 2; l <= LMAX; l++) for (let m = 0; m <= l; m++) for (const s of m ? [0, 1] : [0]) if (!(l === 2 && m === 0)) MODES.push([l, m, s]);
const PLM = (() => { const T = new Float32Array((ROWS + 1) * MODES.length); for (let i = 0; i <= ROWS; i++) { const x = cos(PI * i / ROWS), y = sin(PI * i / ROWS); MODES.forEach(([l, m], n) => { let pmm = 1; for (let k = 1; k <= m; k++) pmm *= (2 * k - 1) * y; let p0 = pmm, p1 = x * (2 * m + 1) * pmm, p = l === m ? p0 : p1; for (let k = m + 2; k <= l; k++) { p = ((2 * k - 1) * x * p1 - (k + m - 1) * p0) / (k - m); p0 = p1; p1 = p; } let f = 1; for (let k = l - m + 1; k <= l + m; k++) f *= k; T[i * MODES.length + n] = p * sqrt((m ? 2 : 1) * (2 * l + 1) / f); }); } return T; })();
const CM = new Float32Array((NRIM + 1) * COLS), SM = new Float32Array((NRIM + 1) * COLS); for (let m = 0; m <= NRIM; m++) for (let j = 0; j < COLS; j++) { CM[m * COLS + j] = cos(2 * PI * m * j / COLS); SM[m * COLS + j] = sin(2 * PI * m * j / COLS); }

export class Bubble {
  constructor(d = .008, seed = 1, o = {}) {
    let s = (seed * 2654435761 >>> 0) || 1; this.rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    this.d = d; this.V0 = PI / 6 * d ** 3; this.V = this.V0 * (o.grown ? 1 : .04); this.born = o.grown ? 1 : 0; this.lost = 0; this.leak = 0; this.t = 0; this.quiet = !!o.quiet;
    this.tGrow = .05 + .9 * sqrt(d);                       // about .08 s for 1 mm to .4 s for 15 cm: guessed, a mouth gives its air in this order
    this.x = [0, 0, 0]; this.P = [0, 0, 0]; this.n = [0, 1, 0]; this.e = [1, 0, 0]; this.L = [0, 0, 0]; this.v = [0, 0, 0]; this.om = [0, 0, 0];
    { const t = (this.rnd() - .5) * .2, p = this.rnd() * 6.283; this.n = [sin(t) * cos(p), cos(t), sin(t) * sin(p)]; this.frame(); }
    this.s = o.grown ? 0 : -.35; this.sv = 0; this.c = 0; this.cv = 0; // s = ln(width/height), drawn out at pinch-off
    const q = this.rnd() * 6.283; this.q = [.04 * cos(q), .04 * sin(q)]; this.qv = [0, 0];
    this.a = new Float64Array(MODES.length); this.av = new Float64Array(MODES.length); this.xi = new Float64Array(MODES.length + 1); this.xj = new Float64Array(MODES.length + 1); this.aD = new Float64Array(MODES.length); this.sD = 0;
    if (!o.grown) MODES.forEach(([l, m], i) => { this.a[i] = (m ? .02 : (l === 3 ? .10 : l === 4 ? .05 : .02)) * (this.rnd() * .6 + .7) * (m ? this.rnd() - .5 : -1); }); // the closing neck leaves a point below
    const n2 = NP * NP; this.hr = new Float32Array(n2); this.hi = new Float32Array(n2); this.vr = new Float32Array(n2); this.vi = new Float32Array(n2); this.fr = new Float32Array(n2); this.fi = new Float32Array(n2); this.H = new Float64Array(n2); this.Hi = new Float64Array(n2);
    this.zr = new Float64Array(2 * (NRIM + 1)); this.zv = new Float64Array(2 * (NRIM + 1)); this.zf = new Float64Array(2 * (NRIM + 1));
    this.beads = []; this.cool = .3;
    const N = (ROWS + 1) * (COLS + 1); this.pos = new Float32Array(N * 3); this.nor = new Float32Array(N * 3); this.pr = new Float64Array(ROWS + 1); this.pz = new Float64Array(ROWS + 1); this.dirty = true; this.shape();
  }
  g() { return sqrt(-2 * log(1 - this.rnd())) * cos(6.2831853 * this.rnd()); }
  frame() { const n = this.n, l = hypot(...n); n[0] /= l; n[1] /= l; n[2] /= l; const e = this.e, k = e[0] * n[0] + e[1] * n[1] + e[2] * n[2]; for (let i = 0; i < 3; i++) e[i] -= k * n[i]; const m = hypot(...e); for (let i = 0; i < 3; i++) e[i] /= m; this.f = [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]]; }
  step(dt) { let n = cl(Math.ceil(dt * max(500, 5 * this.U / this.d + 60 * NU / this.d ** 2 * 2)), 1, 60); const h = dt / n; let sm = 0; for (let i = 0; i < n; i++) { this.body(h); sm += this.s; } this.sD = sm / n; // what is drawn is the mean over the time of one picture, as a camera or an eye takes it: nothing faster than the screen can tremble on it
    const f8 = sqrt(560 * SIG / (RHO * (this.dNow / 2) ** 3)) / 6.28, k = cl(Math.ceil(dt * f8 * 6), 1, 10); this.aD.fill(0); for (let i = 0; i < k; i++) { this.modes(dt / k); for (let j = 0; j < this.a.length; j++) this.aD[j] += this.a[j] / k; } this.surface(dt); this.train(dt); this.V = this.V0 * (.04 + .96 * this.gr) - this.lost; this.dirty = true; }
  body(dt) {
    this.t += dt; const g = this.born ? 1 : sst(0, this.tGrow, this.t); if (g >= 1) this.born = 1; this.gr = g;
    this.V = this.V0 * (.04 + .96 * g) - this.lost; const V = this.V, d = (6 * V / PI) ** (1 / 3), R = d / 2, eo = Eo(d);
    const E = exp(-this.s), M = addedMass(E), Ca = M[0], Ct = max(M[1], .2), al = M[2], be = M[3], n = this.n, P = this.P, m = RHO * V;
    const pn = P[0] * n[0] + P[1] * n[1] + P[2] * n[2], v = this.v; for (let i = 0; i < 3; i++) v[i] = (pn * n[i] / Ca + (P[i] - pn * n[i]) / Ct) / m;
    const U = max(hypot(...v), 1e-4), a = R * exp(this.s / 3) * (this.wf || 1), b = a * E; this.U = U; this.half = a; this.dNow = d;
    // surface: the flat mode under the stagnation pressures of the momentary speed
    const We = RHO * U * U * d / SIG, chi = exp(this.s), k = 2 / R; this.We = We;
    const w2 = 16 * Math.SQRT2 * chi * chi / (chi * chi + 1) ** 1.5 * SIG / (RHO * R ** 3) + this.c * G * 2.8 / a;
    const w = sqrt(w2), bl = .5 * 1.6 * sqrt(NU * w / 2) / R, be2 = 20 * NU / R / R + bl + .12 * U / a * sst(3, 10, We); this.w20 = w; this.b20 = be2;
    const act = sst(250, 900, U * d / NU); this.act = act;  // unsteady wake; from the Reynolds number
    const X = this.xj; if (!this.quiet) this.noise(MODES.length, .8 * U / a, dt);
    const push = .30 * act * (U / a) ** 2 * X[MODES.length] * sst(1.5, 4, We);
    // the speed answers at once when the shape changes the added mass; that is a stiffness of the shape, so it goes inside the exact step;
    // the published frequency is that of the free bubble, so it is the sum of both
    const sq = -log(eLoth(We)), kq = (-log(eLoth(We * 1.02)) - sq) / .02 * -2 * log(addedMass(exp(-this.s - .02))[0] / Ca) / .02, kk = cl(kq, -6, .5);
    [this.s, this.sv] = osc(this.s, this.sv, (sq + push / w2 - kk * this.s) / (1 - kk), w2, be2, dt); if (this.s > 1.6) { this.s = 1.6 + (this.s - 1.6) * exp(-dt * w * 2); this.sv *= exp(-dt * w); } if (this.s < -.7) this.s = -.7;
    [this.c, this.cv] = osc(this.c, this.cv, 1 - exp(-((We / 13) ** 2)), w2 * .5, w * .55, dt);
    // wake oscillator (Facchinetti, de Langre, Biolley 2004): self-excited past the onset, driven by the sideways acceleration
    const St = .062 + .19 * sst(log(.0022), log(.013), log(d)), ws = 2 * PI * St * U / (2 * a); this.ws = ws;
    const on = sst(1.26, 1.42, chi) * 2 - 1, qq = this.q[0] ** 2 + this.q[1] ** 2, eps = .35; const lat = this.lat || [0, 0];
    for (let i = 0; i < 2; i++) { const f = -eps * ws * (qq - on) * this.qv[i] - ws * ws * this.q[i] + 1.5 * (PI * St) ** 2 * lat[i] / (2 * a) + (this.quiet ? 0 : act * .35 * ws * sqrt(ws) * this.g() / sqrt(dt) * sst(.004, .012, d)); this.qv[i] += f * dt; this.q[i] += this.qv[i] * dt; }
    // forces
    const Re = U * d / NU, cd = cdTomiyama(Re, eo) * exp((this.s - sq) * 2 / 3), D = .5 * RHO * PI * R * R * cd * U;
    const CL = .15 + .6 * exp(-((max(log(d / .0022), 0) / .32) ** 2)), Lw = .5 * RHO * U * U * PI * a * a * CL;
    const vh = [v[0] / U, v[1] / U, v[2] / U], F = [0, m * G, 0], l = [this.q[0], 0, this.q[1]], lv = l[0] * vh[0] + l[2] * vh[2]; for (let i = 0; i < 3; i++) F[i] += Lw * (l[i] - lv * vh[i]);
    const v0 = [v[0], v[2]]; for (let i = 0; i < 3; i++) P[i] = (P[i] + F[i] * dt) / (1 + D * dt / (m * (i === 1 ? Ca : (Ca + Ct) / 2)));
    // spin: dL/dt = P x v (turns the broad side to the stream) - damping
    const J = m * max((a * a - b * b) ** 2 * (al - be) / max(2 * (a * a - b * b) - (a * a + b * b) * (al - be), 1e-12) / 5, .06 * a * a), L = this.L, om = this.om, dr = m * a * U * .55 + 40 * m * NU;
    const T = [P[1] * v[2] - P[2] * v[1], P[2] * v[0] - P[0] * v[2], P[0] * v[1] - P[1] * v[0]], up = [n[2], 0, -n[0]].map(x => -x * m * G * a * .05 * this.c), im = 1 / (1 + dt * dr / J + dt * dt * m * abs(Ca - Ct) * U * U / J);
    for (let i = 0; i < 3; i++) { L[i] = (L[i] + dt * (T[i] + up[i])) * im; om[i] = L[i] / J; } const z = om[0] * n[0] + om[1] * n[1] + om[2] * n[2]; for (let i = 0; i < 3; i++) { om[i] -= z * n[i]; L[i] = om[i] * J; }
    const c = [om[1] * n[2] - om[2] * n[1], om[2] * n[0] - om[0] * n[2], om[0] * n[1] - om[1] * n[0]]; for (let i = 0; i < 3; i++) n[i] += c[i] * dt; this.frame();
    for (let i = 0; i < 3; i++) this.x[i] += v[i] * dt;
    const q2 = P[0] * n[0] + P[1] * n[1] + P[2] * n[2], nv = (i) => (q2 * n[i] / Ca + (P[i] - q2 * n[i]) / Ct) / m; this.lat = [(nv(0) - v0[0]) / dt, (nv(2) - v0[1]) / dt];
  }
  // pressure of the wake: noise smoothed twice, so that it falls off steeply above the pace at which the wake itself changes and does not ring the fast modes
  noise(i, rate, dt) { const r = exp(-rate * dt), Y = this.xi, X = this.xj; Y[i] = Y[i] * r + sqrt(1 - r * r) * this.g(); X[i] = X[i] * r + Y[i] * (1 - r) * Math.SQRT2; }
  modes(dt) {
    const d = this.dNow, R = d / 2, a = this.half, U = this.U, c = this.c, T = SIG / (RHO * R ** 3), act = this.quiet ? 0 : this.act, chi = exp(this.s), X = this.xj;
    const force = (.05 + .075 * sst(.009, .02, d)) * act * (1 - .6 * min(c, 1)) * sst(2.2, 4, this.We) * (U / a) ** 2, qx = this.q[0] * this.e[0] + this.q[1] * this.e[2], qy = this.q[0] * this.f[0] + this.q[1] * this.f[2];
    for (let i = 0; i < MODES.length; i++) { const [l, m, s] = MODES[i], w2 = (l === 2 ? (m === 2 ? 8 / chi : 10) : (l - 1) * (l + 1) * (l + 2) / chi ** .5) * T + c * G * (l + .5) / a * .6, w = sqrt(w2);
      const b = (l + 2) * (2 * l + 1) * NU / R / R + .5 * (l + 2) ** 2 / (2 * l + 1) / 2 * sqrt(NU * w / 2) / R + .10 * l * U / a * sst(3, 10, this.We); this.noise(i, .3 * l * U / a, dt);
      let f = force * X[i] * (2 / l) ** .9; if (l === 3 && m === 1) f += (.3 - .18 * min(c, 1)) * act * (U / a) ** 2 * (s ? qy : qx); [this.a[i], this.av[i]] = osc(this.a[i], this.av[i], f / w2, w2, b, dt); }
  }
  surface(dt) {
    const d = this.dNow, a = this.half, U = this.U, c = this.c, act = this.quiet ? 0 : this.act;
    // underside of a cap: gravity-capillary waves on a square of side 2.5 a, one oscillator for each wave number
    const cc = sst(.15, .8, c); this.cc = cc; if (cc > 0) { const k0 = 2 * PI / (2.5 * a), up = .30 * U;
      for (let n = 0; n < WR.length; n++) { const kk = WR[n], k = kk * k0, w2 = G * k + SIG * k ** 3 / RHO, b = 2 * NU * k * k + .22 * U / a * sqrt(kk), r = exp(-.45 * up * k * dt), w = sqrt(max(w2 - b * b, 1e-6)), o = n * 7;
        WT[o] = r; WT[o + 1] = sqrt(1 - r * r) * act; WT[o + 2] = .20 * sst(.012, .028, d) * up * up * k * kk ** -1.83 / w2 * exp(-((kk / 17) ** 4)); WT[o + 3] = cos(w * dt); WT[o + 4] = sin(w * dt) / w; WT[o + 5] = exp(-b * dt); WT[o + 6] = b; WT[n * 7 + 6] = b; } // pressure of the turbulence behind, its spectrum falling as k^-7/3
      const { hr, hi, vr, vi, fr, fi } = this; for (let n = 0; n < WI.length; n++) { const i = WI[n], o = WN[n] * 7, r = WT[o], q = WT[o + 1], am = WT[o + 2], C = WT[o + 3], S = WT[o + 4], e = WT[o + 5], b = WT[o + 6], k = WM[n] * k0, w2 = G * k + SIG * k * k * k / RHO, g1 = sqrt(-2 * log(1 - this.rnd())), g2 = 6.2831853 * this.rnd();
        fr[i] = fr[i] * r + q * g1 * cos(g2); fi[i] = fi[i] * r + q * g1 * sin(g2); let y0 = hr[i] - fr[i] * am, v0 = vr[i]; hr[i] = fr[i] * am + e * (y0 * C + (v0 + b * y0) * S); vr[i] = e * (v0 * C - (w2 * y0 + b * v0) * S); y0 = hi[i] - fi[i] * am; v0 = vi[i]; hi[i] = fi[i] * am + e * (y0 * C + (v0 + b * y0) * S); vi[i] = e * (v0 * C - (w2 * y0 + b * v0) * S); }
      // rim: waves running round the edge
      for (let m = 2; m <= NRIM; m++) for (let s = 0; s < 2; s++) { const i = 2 * m + s, k = m / a, w2 = .5 * G * k + SIG * k ** 3 / RHO, r = exp(-.3 * U * k * dt); this.zf[i] = this.zf[i] * r + sqrt(1 - r * r) * this.g() * act; [this.zr[i], this.zv[i]] = osc(this.zr[i], this.zv[i], this.zf[i] * .042 * sst(.012, .032, d) * U * U * k * m ** -.8 / w2, w2, .25 * U / a * sqrt(m) + 2 * NU * k * k, dt); } }
  }
  // small flattened ones are flat above and round below (Herrada and Eggers 2023, and ref/ here)
  // outline of revolution: flattened sphere at c = 0, cap with rounded edge at c = 1. The edge radius is where tension holds the stagnation pressure
  outline() {
    const E = exp(-this.sD), fl = .32 * sst(1.4, 2.8, this.We || 0) * (1 - sst(0, .6, this.c)), c = cl(this.c, 0, 1.1), a = this.half, e = cl(2 * SIG / (RHO * max(this.U, .05) ** 2) / a, .006, .3), th = 2 * atan((2 * cl(E, .1, .7) - e) / (1 - e)), r = this.pr, z = this.pz, hol = .05, sT = sin(th), Rt = (1 - e) / sT + e, ze = Rt * cos(th), x0 = (Rt - e) * sT, z0 = (Rt - e) * cos(th);
    for (let i = 0; i <= ROWS; i++) { const t = i / ROWS, u = PI * t; let x, y; if (t < .44) { const q = th * t / .44; x = Rt * sin(q); y = Rt * cos(q); } else if (t < .62) { const q = th + (PI - th) * (t - .44) / .18; x = x0 + e * sin(q); y = z0 + e * cos(q); } else { const q = (1 - t) / .38; x = x0 * q; y = z0 - e + hol * (1 - q * q) ** 2; }
      r[i] = (1 - c) * sin(u) + c * x; z[i] = (1 - c) * E * cos(u) * (cos(u) > 0 ? 1 - fl : 1 + fl) + c * (y - z0 - .5 * (Rt - z0) + .1); }
    for (let k = 0; k < 2; k++) { let pr = -r[1], pz = z[1]; for (let i = 0; i <= ROWS; i++) { const nr = i < ROWS ? r[i + 1] : -r[i - 1] * 0 - pr, nz = i < ROWS ? z[i + 1] : pz, cr = r[i], cz = z[i]; r[i] = i === 0 || i === ROWS ? 0 : (pr + 2 * cr + nr) / 4; z[i] = (pz + 2 * cz + nz) / 4; pr = cr; pz = cz; } }
  }
  width() { const { pr, pz } = this; let V = 0; for (let i = 0; i < ROWS; i++) V += PI / 3 * (pr[i] ** 2 + pr[i] * pr[i + 1] + pr[i + 1] ** 2) * (pz[i] - pz[i + 1]); const R = this.dNow / 2; this.wf = (this.V / V) ** (1 / 3) / (R * exp(this.sD / 3)); this.half = R * exp(this.sD / 3) * this.wf; }
  shape() { // vertices in the body's frame, turned into the world's axes about its centre
    if (!this.half) { this.half = this.d / 2 * (this.V / this.V0) ** (1 / 3); this.U = 0; this.dNow = 2 * this.half; }
    this.outline(); this.width(); const { pr, pz, pos, nor, aD: A, half: a, c } = this, cc = this.cc || 0, H = this.H, Hi = this.Hi, nm = MODES.length;
    if (cc > 0) { H.set(this.hr); Hi.set(this.hi); for (let i = 0; i < NP; i++) if (i <= 22 || i >= NP - 22) fft(H, Hi, i * NP, 1); for (let i = 0; i < NP; i++) fft(H, Hi, i, NP); }
    const rim = new Float64Array(COLS); if (cc > 0) for (let m = 2; m <= NRIM; m++) for (let j = 0; j < COLS; j++) rim[j] += (this.zr[2 * m] * CM[m * COLS + j] + this.zr[2 * m + 1] * SM[m * COLS + j]) / a; this.rim = rim;
    const W = COLS + 1, amC = new Float64Array(LMAX + 1), amS = new Float64Array(LMAX + 1), cf = cl(c, 0, 1);
    for (let i = 0; i <= ROWS; i++) { const u = PI * i / ROWS, su = sin(u), cu = cos(u), t = i / ROWS; amC.fill(0); amS.fill(0); for (let n = 0; n < nm; n++) { const [, m, s] = MODES[n], v = A[n] * PLM[i * nm + n]; if (s) amS[m] += v; else amC[m] += v; }
      const wt = (1 - .93 * cf * (1 - sst(.25, .5, t))) * (1 - .35 * cf), wr = cc * exp(-(((t - .53) / .085) ** 2)), wb = cc * sst(.52, .66, t);
      for (let j = 0; j < COLS; j++) { let e = 0; for (let m = 0; m <= LMAX; m++) e += amC[m] * CM[m * COLS + j] + amS[m] * SM[m * COLS + j]; e *= wt; e = e / sqrt(1 + e * e * 3.3); const C = CM[COLS + j], S = SM[COLS + j], p = (i * W + j) * 3; let r = pr[i] + e * su * (1 - .4 * cf), z = pz[i] + e * (cu + .0) * (1 - .3 * cf);
        if (wr > .001) { r += rim[j] * wr * .7; z -= rim[j] * wr * .8; }
        if (wb > 0) { const gx = (r * C / 2.5 + .5) * NP, gy = (r * S / 2.5 + .5) * NP, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, x0 = ix & 63, x1 = (ix + 1) & 63, y0 = (iy & 63) * NP, y1 = ((iy + 1) & 63) * NP; let q = (H[y0 + x0] * (1 - fx) + H[y0 + x1] * fx) * (1 - fy) + (H[y1 + x0] * (1 - fx) + H[y1 + x1] * fx) * fy; q /= a; const top = .16; q /= top; z += wb * top * q / sqrt(1 + q * q); }
        pos[p] = r * C; pos[p + 1] = z; pos[p + 2] = r * S; }
      for (const k of [0, 1, 2]) pos[(i * W + COLS) * 3 + k] = pos[i * W * 3 + k]; }
    for (const i of [0, ROWS]) { let y = 0; const q = i ? ROWS - 1 : 1; for (let j = 0; j < COLS; j++) y += pos[(q * W + j) * 3 + 1]; y /= COLS; for (let j = 0; j <= COLS; j++) { const p = (i * W + j) * 3; pos[p] = pos[p + 2] = 0; pos[p + 1] = y + (pz[i] - pz[q]); } }
    // volume and centre by the divergence theorem, then one scale for exact air
    let V = 0, cx = 0, cy = 0, cz = 0; for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) for (let h = 0; h < 2; h++) { const A = (i * W + j + h) * 3, B = h ? A + W * 3 : A + 3, C = h ? B - 3 : A + W * 3, ax = pos[A], ay = pos[A + 1], az = pos[A + 2], bx = pos[B], by = pos[B + 1], bz = pos[B + 2], dx = pos[C], dy = pos[C + 1], dz = pos[C + 2], v = (ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx)) / 6; V += v; cx += v * (ax + bx + dx) / 4; cy += v * (ay + by + dy) / 4; cz += v * (az + bz + dz) / 4; }
    cx /= V; cy /= V; cz /= V; const sc = (this.V / abs(V)) ** (1 / 3); this.scale = sc / a; this.rawV = abs(V) * a ** 3; const { e, n, f } = this; this.cen = [cx, cy, cz];
    let wmx = 0, y0 = 1e9, y1 = -1e9; for (let p = 0; p < pos.length; p += 3) { const x = (pos[p] - cx) * sc, y = (pos[p + 1] - cy) * sc, z = (pos[p + 2] - cz) * sc; if (p % (W * 3) === 0 && (p / 3 / W) === (ROWS >> 1)) wmx = 0; y0 = min(y0, y); y1 = max(y1, y); wmx = max(wmx, x * x + z * z); pos[p] = x * e[0] + y * n[0] + z * f[0]; pos[p + 1] = x * e[1] + y * n[1] + z * f[1]; pos[p + 2] = x * e[2] + y * n[2] + z * f[2]; }
    this.wide = 2 * sqrt(wmx); this.high = y1 - y0;
    for (let i = 0; i <= ROWS; i++) for (let j = 0; j <= COLS; j++) { const o = (i * W + j) * 3, jl = (i * W + (j ? j - 1 : COLS - 1)) * 3, jr = (i * W + (j < COLS ? j + 1 : 1)) * 3; let ax, ay, az, bx, by, bz; if (i === 0 || i === ROWS) { const q = (i ? ROWS - 1 : 1) * W, k0 = q * 3, k1 = (q + COLS / 4) * 3, k2 = (q + COLS / 2) * 3, k3 = (q + COLS * 3 / 4) * 3, sg = i ? -1 : 1; ax = sg * (pos[k1] - pos[k3]); ay = sg * (pos[k1 + 1] - pos[k3 + 1]); az = sg * (pos[k1 + 2] - pos[k3 + 2]); bx = pos[k0] - pos[k2]; by = pos[k0 + 1] - pos[k2 + 1]; bz = pos[k0 + 2] - pos[k2 + 2]; } else { ax = pos[jr] - pos[jl]; ay = pos[jr + 1] - pos[jl + 1]; az = pos[jr + 2] - pos[jl + 2]; const u = o - W * 3, w = o + W * 3; bx = pos[w] - pos[u]; by = pos[w + 1] - pos[u + 1]; bz = pos[w + 2] - pos[u + 2]; }
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1); nor[o] = nx * l; nor[o + 1] = ny * l; nor[o + 2] = nz * l; }
    this.dirty = false;
  }
  train(dt) { // small beads torn from the edge of a cap where a wave of the edge is steepest; the air is taken from the cap
    const U = this.U, a = this.half; this.cool -= dt; if (this.cool <= 0 && this.born && this.cc > .5 && !this.quiet && this.rim && this.dNow > .016) { let j = 0; for (let k = 1; k < COLS; k++) if (this.rim[k] > this.rim[j]) j = k; if (this.rim[j] > .035) { const r = .0004 * exp(1.0 * abs(this.g())) * sst(.01, .05, this.dNow) + .0002; if (this.lost < .06 * this.V0) { const p = this.rimPoint(j); this.beads.push({ r: min(r, .05 * a), V: 0, t: 0, x: p, v: [...this.v], j, sp: uTomiyama(2 * r, 'slight'), ph: this.rnd() * 6, w: 0 }); this.cool = (.10 + .25 * this.rnd()) * a / U; } } }
    const n = this.n; for (const b of this.beads) { b.t += dt; if (!b.back && b.t > .25 && this.under(b)) b.back = b.t; const g = sst(0, .06 + 6 * b.r, b.t) * (b.back ? 1 - sst(0, .12, b.t - b.back) : 1), V = 4 / 3 * PI * b.r ** 3; this.lost += V * (g - (b.g || 0)); b.g = g;
      const dx = b.x[0] - this.x[0], dy = b.x[1] - this.x[1], dz = b.x[2] - this.x[2], s = max(-(dx * n[0] + dy * n[1] + dz * n[2]), 0) / a, rr = sqrt(max(dx * dx + dy * dy + dz * dz - (s * a) ** 2, 0)) / a, wk = max(U - .8 * b.sp, .3 * U) * (1 + s / 1.6) ** -1.1 * exp(-((rr / (1.05 + .18 * s)) ** 2)) * .92, tu = .22 * wk, k = 1 - exp(-dt * min(U / a * 3 + 8, 60)), rad = U * .55 * exp(-s * 1.3) * (rr > .02 ? 1 - rr / 1.15 : 0); // carried by the wake: drawn in under the cap, then left behind
      b.n = (b.n || [0, 0, 0]).map(q => { const r = exp(-dt * U / a * 1.5); return q * r + sqrt(1 - r * r) * this.g(); }); const w = [b.n[0] * tu - rad * dx / a / max(rr, .2) * .5, wk + b.sp + b.n[1] * tu, b.n[2] * tu - rad * dz / a / max(rr, .2) * .5]; for (let i = 0; i < 3; i++) { b.v[i] += (w[i] - b.v[i]) * k; b.x[i] += b.v[i] * dt; } }
    this.beads = this.beads.filter(b => b.t < 9 && !(b.back && b.t - b.back > .12));
  }
  under(b) { const n = this.n, dx = b.x[0] - this.x[0], dy = b.x[1] - this.x[1], dz = b.x[2] - this.x[2], y = dx * n[0] + dy * n[1] + dz * n[2]; return y > -.1 * this.half - b.r && dx * dx + dy * dy + dz * dz - y * y < (.95 * this.half) ** 2; } // risen into the cap from below: taken back
  rimPoint(j) { const i = Math.round(ROWS * .55), p = (i * (COLS + 1) + j) * 3; return [0, 1, 2].map(k => this.x[k] + this.pos[p + k] * .97); }
}
