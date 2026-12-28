// The surface of the sea over the breath. Height and potential of small waves on a square of 3 m, carried on in Fourier space by the true
// law omega^2 = g k + sigma k^3 / rho (deep water; exact for any step). What moves it: the pressure of the rising water under it,
// large bubbles on their way to it (dipole and image, Lamb), the holes they leave. Over it, by simple addition, a light swell.
// Also here: fine foam and the small bubbles' share of the surface, carried by the water that runs outward. No drawing in this file.
import { G, RHO, SIG } from './published.js';
const { sqrt, exp, sin, cos, PI, abs, min, max, hypot } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x;
export const LC = sqrt(SIG / (RHO * G)); // capillary length, 2.7 mm
export const life = (d) => .7 * sqrt(d / LC); // s, mean, on quiet water (after Poulain 2018, Lhuissier and Villermaux 2012; see RESEARCH.md 6)
export const omega = (k) => sqrt(G * k + SIG / RHO * k * k * k);
// light swell and ripples: length, slope, direction, start. Chosen, not measured: a calm day with a breath of wind
export const SWELL = [[7.3, .020, .3, 0], [4.7, .020, .72, 2.1], [2.9, .017, -.15, 4.4], [1.7, .018, .95, 1.3], [1.13, .020, -.5, 5.2], [.74, .020, .45, .7], [.49, .020, 1.08, 3.3], [.33, .019, -.42, 2.6], [.22, .017, .75, 5.9], [.145, .013, -.1, 1.9]].map(([l, s, a, p]) => { const k = 2 * PI / l; return { k, a: s / k, x: k * cos(a), z: k * sin(a), w: omega(k), p }; });

function fft(N) { const L = Math.log2(N), c = new Float32Array(N / 2), s = new Float32Array(N / 2), rv = new Uint16Array(N); for (let i = 0; i < N / 2; i++) { c[i] = cos(2 * PI * i / N); s[i] = sin(2 * PI * i / N); } for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < L; b++) r |= (i >> b & 1) << (L - 1 - b); rv[i] = r; }
  return (R, I, dir) => { let t;
    for (let y = 0; y < N; y++) { const o = y * N; for (let i = 0; i < N; i++) { const j = rv[i]; if (j > i) { t = R[o + i]; R[o + i] = R[o + j]; R[o + j] = t; t = I[o + i]; I[o + i] = I[o + j]; I[o + j] = t; } }
      for (let h = 1; h < N; h *= 2) { const st = N / (2 * h); for (let k = 0; k < h; k++) { const a = c[k * st], b = dir * s[k * st]; for (let i = o + k; i < o + N; i += 2 * h) { const j = i + h, x = R[j] * a - I[j] * b, y1 = R[j] * b + I[j] * a; R[j] = R[i] - x; I[j] = I[i] - y1; R[i] += x; I[i] += y1; } } } }
    for (let i = 0; i < N; i++) { const j = rv[i]; if (j > i) for (let x = 0, p = i * N, q = j * N; x < N; x++, p++, q++) { t = R[p]; R[p] = R[q]; R[q] = t; t = I[p]; I[p] = I[q]; I[q] = t; } }
    for (let h = 1; h < N; h *= 2) { const st = N / (2 * h); for (let k = 0; k < h; k++) { const a = c[k * st], b = dir * s[k * st]; for (let q = k; q < N; q += 2 * h) for (let x = 0, p = q * N, r = (q + h) * N; x < N; x++, p++, r++) { const u = R[r] * a - I[r] * b, v = R[r] * b + I[r] * a; R[r] = R[p] - u; I[r] = I[p] - v; R[p] += u; I[p] += v; } } } }; }

export class Surface {
  constructor(y, o = {}) {
    const M = this.M = o.M || 128, L = this.L = o.L || 3, n = M * M, dx = this.dx = L / M; this.y = y; this.t = 0; this.ox = o.ox || 0; this.oz = o.oz || 0; /* middle of the square: where the breath comes up on the average, given the drift of the sea */ this.sw = o.sw ?? 1; this.foamT = o.foamT ?? 1.5; /* s, published range 1.4 to 4.8 */
    for (const k of ['e', 'f', 'sx', 'sz', 'q', 'u', 'w', 'foam', 'foam0', 'foam1', 'cov', 'cov1', 'tmp', 'wild', 'mask', 'press', 'p1', 'tm', 'add']) this[k] = new Float32Array(n);
    this.fft = fft(M); this.K = new Float32Array(n); this.W = new Float32Array(n); this.D = new Float32Array(n); this.ix = new Uint16Array(n); this.neg = new Uint32Array(n); const f = (i) => i < M / 2 ? i : i - M, key = new Map(), wk = []; const kn = PI / dx;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const a = f(i), b = f(j), c = i + M * j, s = a * a + b * b, k = 2 * PI / L * sqrt(s); this.neg[c] = (M - i) % M + M * ((M - j) % M); if (!key.has(s)) { key.set(s, wk.length); wk.push(k); } this.ix[c] = key.get(s); }
    this.nk = wk.length; this.k = Float32Array.from(wk); this.om = this.k.map(k => k ? omega(k) : 0); this.C = new Float32Array(this.nk); this.S = new Float32Array(this.nk); this.S2 = new Float32Array(this.nk);
    this.nu = o.nu ?? 6e-6; /* m2/s: water 1.1e-6, more for the skin that sea water always has (guessed) */ this.kn = kn;
    // rings leave: the rim of the square swallows them
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = (i + .5) / M * 2 - 1, z = (j + .5) / M * 2 - 1, r = max(abs(x), abs(z)), q = cl((r - .72) / .28, 0, 1); this.mask[i + M * j] = 16 * q * q * (1 + q); }
    this.R = this.e; this.gen = 0; this.dtf = 0; this.fr = 1; this.map = null;
  }
  // the same water on a finer or coarser square (Light)
  to(M) { const n = new Surface(this.y, { M, L: this.L, sw: this.sw, foamT: this.foamT, nu: this.nu, ox: this.ox, oz: this.oz }); n.t = this.t; for (const k of ['e', 'f', 'p1', 'press', 'foam', 'foam0', 'u', 'w', 'wild', 'cov']) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) n[k][i + M * j] = this.lin(this[k], (i + .5) * n.dx - n.L / 2 + n.ox, (j + .5) * n.dx - n.L / 2 + n.oz); n.age = this.age; n.gap = this.gap; n.tie(this.w3); return n; }
  swell(x, z, m = SWELL.length) { let h = 0; if (this.sw) for (let i = 0; i < m; i++) { const s = SWELL[i]; h += s.a * sin(s.x * x + s.z * z - s.w * this.t + s.p); } return h * this.sw; }
  lin(f, x, z) { const M = this.M, a = ((x - this.ox) / this.L + .5) * M - .5, b = ((z - this.oz) / this.L + .5) * M - .5; if (!(a > 0 && b > 0 && a < M - 1 && b < M - 1)) return 0; const i = a | 0, j = b | 0, p = a - i, q = b - j, c = i + M * j; return (f[c] * (1 - p) + f[c + 1] * p) * (1 - q) + (f[c + M] * (1 - p) + f[c + M + 1] * p) * q; }
  // how high the water stands above its rest
  at(x, z) { return this.lin(this.e, x, z) + this.swell(x, z); }
  cell(x, z) { const M = this.M, i = ((x - this.ox) / this.L + .5) * M | 0, j = ((z - this.oz) / this.L + .5) * M | 0; return i > 1 && j > 1 && i < M - 2 && j < M - 2 ? i + M * j : -1; } // place -> number, -1 outside
  // a round dent (or heap) with the volume V, about r wide
  dent(x, z, r, V) { const { M, L, dx } = this; x -= this.ox; z -= this.oz; r = max(r, 1.1 * dx); const c = (v) => (v / L + .5) * M - .5, n = Math.ceil(2.6 * r / dx), i0 = Math.round(c(x)), j0 = Math.round(c(z)), A = V / (PI * r * r); for (let j = max(j0 - n, 0); j <= min(j0 + n, M - 1); j++) for (let i = max(i0 - n, 0); i <= min(i0 + n, M - 1); i++) { const a = (i + .5) * dx - L / 2 - x, b = (j + .5) * dx - L / 2 - z; this.e[i + M * j] += A * exp(-(a * a + b * b) / (r * r)); } }
  // a body of volume V (with the water it carries: Vm) rising at speed U under the surface, middle at depth z0: the surface over it is lifted, round it drawn down, no volume moved in all
  rise(x, z, z0, mu, dt) { x -= this.ox; z -= this.oz; const { M, L, dx } = this, n = Math.ceil(min(4 * z0, .5) / dx), c = (v) => (v / L + .5) * M - .5, i0 = Math.round(c(x)), j0 = Math.round(c(z)), h2 = z0 * z0; let sum = 0, cnt = 0; const lo = max(j0 - n, 0), hi = min(j0 + n, M - 1), l2 = max(i0 - n, 0), h3 = min(i0 + n, M - 1), T = this.add; for (let j = lo; j <= hi; j++) for (let i = l2; i <= h3; i++) { const a = (i + .5) * dx - L / 2 - x, b = (j + .5) * dx - L / 2 - z, r2 = a * a + b * b, R = 1 - r2 / (16 * h2); let v = 0; if (R > 0) { const q = r2 + h2; v = 2 * mu * dt * (2 * h2 - r2) / (q * q * sqrt(q)) * R; sum += v; cnt += R; } T[i + M * j] = v; }
    const s = cnt ? sum / cnt : 0; for (let j = lo; j <= hi; j++) for (let i = l2; i <= h3; i++) { const a = (i + .5) * dx - L / 2 - x, b = (j + .5) * dx - L / 2 - z, R = 1 - (a * a + b * b) / (16 * h2); if (R > 0) this.e[i + M * j] += T[i + M * j] - s * R; } }
  // the grid of the water under it: where its cells lie on this square
  tie(w) { const { M, L } = this, n = M * M; this.w3 = w; this.mi = new Uint32Array(n); this.ma = new Float32Array(n); this.mb = new Float32Array(n); this.mf = new Float32Array(n); this.fx = new Float32Array(n); const lim = w.R - .5 * w.h[0] - 1e-3, g = (x) => { let i = 0; const c = (k) => w.X[k] + w.h[k] / 2; while (i < w.nx - 2 && c(i + 1) < x) i++; return [i, cl((x - c(i)) / (c(i + 1) - c(i)), 0, 1)]; };
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = (i + .5) * this.dx - L / 2 + this.ox, z = (j + .5) * this.dx - L / 2 + this.oz, r = max(abs(x), abs(z)), s = r > lim ? lim / r : 1, [a, p] = g(x * s), [b, q] = g(z * s), c = i + M * j; this.mi[c] = a + w.S * b; this.ma[c] = p; this.mb[c] = q; this.mf[c] = r > lim ? 0 : 1; this.fx[c] = s; } }
  // after each step of the water below: pressure under the lid, speed along it, what fine air came up, where the small ones lie
  below(dt, B) {
    const w = this.w3, { M, L: L0, mi, ma, mb, mf, fx, press, u, w: v, wild, foam0, foam1, tmp, cov, cov1, dx } = this, n = M * M, S = w.S, A = w.A, o = A * (w.ny - 1), p = w.p, U = w.u, W = w.w, K = w.k, id = 1 / (w.dtp || dt); if (!w.lidOn) return;
    for (let c = 0; c < n; c++) { const k = o + mi[c], a = ma[c], b = mb[c], w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, f = fx[c]; if (mf[c]) press[c] = id * (p[k] * w0 + p[k + 1] * w1 + p[k + S] * w2 + p[k + S + 1] * w3); /* beyond the grid the sheet runs on, slower as 1/r */ u[c] = f * .5 * ((U[k] + U[k + 1]) * w0 + (U[k + 1] + U[k + 2]) * w1 + (U[k + S] + U[k + S + 1]) * w2 + (U[k + S + 1] + U[k + S + 2]) * w3); v[c] = f * .5 * ((W[k] + W[k + S]) * w0 + (W[k + 1] + W[k + S + 1]) * w1 + (W[k + S] + W[k + 2 * S]) * w2 + (W[k + S + 1] + W[k + 2 * S + 1]) * w3); wild[c] = f * f * (K[k] * w0 + K[k + 1] * w1 + K[k + S] * w2 + K[k + S + 1] * w3); }
    // foam goes with the water, spreads a little, dies
    tmp.fill(0); foam0.set(this.foam); const q = foam1, e = exp(-dt / this.foamT), id2 = dt / dx, F = this.foam, D = .0012 /* stirred by the wild water under it, some 5 cm/s over 2 cm */ * dt / (dx * dx); for (let j = 1; j < M - 1; j++) for (let i = 1, c = 1 + M * j; i < M - 1; i++, c++) { let x = i - u[c] * id2, y = j - v[c] * id2; x = cl(x, 0, M - 1.001); y = cl(y, 0, M - 1.001); const a = x | 0, b = y | 0, s = x - a, t = y - b, k = a + M * b; tmp[c] = ((F[k] * (1 - s) + F[k + 1] * s) * (1 - t) + (F[k + M] * (1 - s) + F[k + M + 1] * s) * t) * e; } for (let j = 1; j < M - 1; j++) for (let i = 1, c = 1 + M * j; i < M - 1; i++, c++) q[c] = tmp[c] + D * (tmp[c - 1] + tmp[c + 1] + tmp[c - M] + tmp[c + M] - 4 * tmp[c]);
    { const nx = w.nx, fi = w.foamIn; for (let l = 0; l < nx; l++) for (let i = 0; i < nx; i++) { const m = fi[i + nx * l]; if (!(m > 0)) continue; fi[i + nx * l] = 0; const x0 = Math.round((w.X[i] - this.ox + this.L / 2) / dx), x1 = max(x0 + 1, Math.round((w.X[i + 1] - this.ox + this.L / 2) / dx)), z0 = Math.round((w.X[l] - this.oz + this.L / 2) / dx), z1 = max(z0 + 1, Math.round((w.X[l + 1] - this.oz + this.L / 2) / dx)), g = m / 3e-4 / (dx * dx * (x1 - x0) * (z1 - z0)); for (let a = max(z0, 1); a < min(z1, M - 1); a++) for (let b = max(x0, 1); b < min(x1, M - 1); b++) q[b + M * a] += g; } }
    for (let c = 0; c < n; c++) q[c] = q[c] > 1.2 ? 1.2 : q[c]; F.set(q);
    // a large one afloat pushes the foam aside: it stands in the white as a clear dome with a wreath about its foot
    for (let i = 0; i < B.on.length; i++) if (B.on[i] && B.Lsf[i] > 0 && !(B.Lbs[i] > 0)) { const c = this.cell(B.Lx[i], B.Lz[i]), a = B.La[i], n = Math.ceil(1.1 * a / dx + 1.7); let out = 0, ring = 0; if (c < 0 || a < .01) continue; const x0 = (B.Lx[i] - this.ox + L0 / 2) / dx - .5, z0 = (B.Lz[i] - this.oz + L0 / 2) / dx - .5, ci = c % M, cj = c / M | 0; for (let k = max(cj - n, 0); k <= min(cj + n, M - 1); k++) for (let l = max(ci - n, 0); l <= min(ci + n, M - 1); l++) { const r = hypot(l - x0, k - z0) * dx / a; if (r < 1.1) { const v = F[l + M * k], q = v * exp(-dt / .05 * (1.1 - r)); F[l + M * k] = q; out += v - q; } else if (r < 1.1 + 1.2 * dx / a) ring++; } if (ring) { out = min(out / ring, .1); for (let k = max(cj - n, 0); k <= min(cj + n, M - 1); k++) for (let l = max(ci - n, 0); l <= min(ci + n, M - 1); l++) { const r = hypot(l - x0, k - z0) * dx / a; if (r >= 1.1 && r < 1.1 + 1.2 * dx / a) F[l + M * k] = min(F[l + M * k] + out, 1.2); } } }
    // share of the surface taken by small bubbles
    cov1.fill(0); for (let i = 0; i < B.np; i++) if (B.fl[i] > 0) { const c = this.cell(B.x[i], B.z[i]); if (c >= 0) cov1[c] += B.n[i] * B.d[i] * B.d[i] * .785 / (dx * dx); }
    for (let pass = 0; pass < 2; pass++) { const X = pass ? tmp : cov1, Y = pass ? cov : tmp; for (let j = 1; j < M - 1; j++) for (let i = 1, c = 1 + M * j; i < M - 1; i++, c++) Y[c] = .25 * X[c] + .125 * (X[c - 1] + X[c + 1] + X[c - M] + X[c + M]) + .0625 * (X[c - M - 1] + X[c - M + 1] + X[c + M - 1] + X[c + M + 1]); }
    this.gen++; this.age = 0; this.gap = B.grid;
  }
  step(dt) {
    if (!(dt > 0)) return; this.t += dt; const { M, e, f, q, mask, press, p1, neg, ix, k, om, C, S, S2, tm } = this, n = M * M, a = 1 - exp(-dt / .06), I = 1 / n; if (this.age !== undefined) this.age += dt;
    if (this.dt0 !== dt) { this.dt0 = dt; for (let i = 0; i < this.nk; i++) { const K = k[i], w = om[i], d = exp(-(2 * this.nu * K * K + 60 * (K / this.kn) ** 8) * dt) * I; C[i] = cos(w * dt) * d; S[i] = K ? sin(w * dt) * K / w * d : 0; S2[i] = K ? -sin(w * dt) * w / K * d : 0; } for (let c = 0; c < n; c++) tm[c] = exp(-mask[c] * dt); }
    for (let c = 0; c < n; c++) { p1[c] += (press[c] - p1[c]) * a; f[c] = (f[c] + p1[c] * dt) * tm[c]; e[c] *= tm[c]; }
    this.fft(e, f, -1); const R = this.tmp; R.set(e); q.set(f); // both real fields in one transform, parted by symmetry
    for (let c = 0; c < n; c++) { const m = neg[c], ar = .5 * (R[c] + R[m]), ai = .5 * (q[c] - q[m]), br = .5 * (q[c] + q[m]), bi = -.5 * (R[c] - R[m]), i = ix[c], co = C[i], s = S[i], s2 = S2[i], hr = ar * co + br * s, hi = ai * co + bi * s, gr = br * co + ar * s2, gi = bi * co + ai * s2; e[c] = hr - gi; f[c] = hi + gr; }
    this.fft(e, f, 1);
  }
  slopes() { const { M, e, sx, sz } = this, h = .5 / this.dx; for (let j = 1; j < M - 1; j++) for (let i = 1, c = 1 + M * j; i < M - 1; i++, c++) { sx[c] = (e[c + 1] - e[c - 1]) * h; sz[c] = (e[c + M] - e[c - M]) * h; } }
}
