// The water a breath sets moving: incompressible flow on a coarse grid (fine in the middle, wider outside), open on all
// sides, driven by the weight of the water the air displaces. One equation for the turbulence below the grid (Deardorff 1980).
const { sqrt, min, max, floor, ceil } = Math;
export class Water {
  constructor(nx = 24, ny = 92, o = {}) {
    this.nx = nx; this.ny = ny; this.hy = o.hy || .05; this.y0 = o.y0 ?? -.4; const hc = o.hc || .04, gr = o.gr || 1.24, half = nx / 2, core = o.core || 6;
    const h = this.h = new Float32Array(nx), X = this.X = new Float32Array(nx + 1); for (let i = 0; i < half; i++) { const w = i < core ? hc : hc * gr ** (i - core + 1); h[half + i] = h[half - 1 - i] = w; X[half + i + 1] = X[half + i] + w; } for (let i = 0; i < half; i++) X[half - 1 - i] = -X[half + 1 + i];
    this.R = X[nx]; this.top = this.y0 + ny * this.hy; // place -> number of the cell, by a table of 1 cm
    const M = this.M = ceil(2 * this.R / .01), T = this.T = new Float32Array(M + 2); for (let k = 0, i = 0; k <= M + 1; k++) { const x = -this.R + k * .01; while (i < nx - 1 && X[i + 1] < x) i++; T[k] = min(nx, i + (x - X[i]) / h[i]); }
    const S = this.S = nx + 1, A = this.A = S * S, N = this.N = A * (ny + 1); for (const n of ['u', 'v', 'w', 'u1', 'v1', 'w1', 'k', 'k1', 'p', 'b', 'fy', 'al', 'pw', 'dv']) this[n] = new Float32Array(N);
    this.alpha = new Float32Array(N); this.op = new Float32Array(N); this.ih = Float32Array.from(h, q => 1 / q); this.ihc = new Float32Array(nx + 1); for (let i = 0; i <= nx; i++) this.ihc[i] = i === 0 ? 2 / h[0] : i === nx ? 2 / h[nx - 1] : 2 / (h[i - 1] + h[i]);
    // numbers of the pressure loop. Rows and layers have one empty place at their end (always 0), so the neighbours of a cell at the edge read 0 without asking
    const iy2 = 1 / (this.hy * this.hy); this.xl = new Float32Array(nx); this.xr = new Float32Array(nx); this.dg = new Float32Array(A); for (let i = 0; i < nx; i++) { this.xl[i] = this.ihc[i] * this.ih[i]; this.xr[i] = this.ihc[i + 1] * this.ih[i]; } for (let l = 0; l < nx; l++) for (let i = 0; i < nx; i++) this.dg[i + S * l] = 1 / (this.xl[i] + this.xr[i] + this.xl[l] + this.xr[l] + 2 * iy2);
    this.out = new Float32Array(8); this.time = 0; this.hi = 8; this.div = 0; this.it = 7; this.lt = o.lt || .018;
  }
  clear() { for (const n of ['u', 'v', 'w', 'k', 'p', 'fy', 'al', 'pw', 'dv', 'alpha']) this[n].fill(0); this.hi = 8; }
  // out: velocity 0..2, turbulence 3, share of air 4
  at(x, y, z) {
    const o = this.out, R = this.R, nx = this.nx, S = this.S, A = this.A, T = this.T; let gy = (y - this.y0) / this.hy; if (x <= -R || x >= R || z <= -R || z >= R || gy <= .51 || gy >= this.ny - .51) { o[0] = o[1] = o[2] = o[3] = o[4] = 0; return o; }
    let q = (x + R) * 100, i = q | 0; const gx = T[i] + (T[i + 1] - T[i]) * (q - i); q = (z + R) * 100; i = q | 0; const gz = T[i] + (T[i + 1] - T[i]) * (q - i);
    const ix = gx | 0, iy = gy | 0, iz = gz | 0, fx = gx - ix, fy = gy - iy, fz = gz - iz, cx = max(gx - .5, 0), cy = gy - .5, cz = max(gz - .5, 0), jx = min(cx | 0, nx - 2), jy = cy | 0, jz = min(cz | 0, nx - 2), ex = min(cx - jx, 1), ey = cy - jy, ez = min(cz - jz, 1);
    const L = (f, a, X, Y, Z) => { const B = a + S, C = a + A, D = C + S; return ((f[a] * (1 - X) + f[a + 1] * X) * (1 - Z) + (f[B] * (1 - X) + f[B + 1] * X) * Z) * (1 - Y) + ((f[C] * (1 - X) + f[C + 1] * X) * (1 - Z) + (f[D] * (1 - X) + f[D + 1] * X) * Z) * Y; };
    o[0] = L(this.u, ix + S * jz + A * jy, fx, ey, ez); o[1] = L(this.v, jx + S * jz + A * iy, ex, fy, ez); o[2] = L(this.w, jx + S * iz + A * jy, ex, ey, fz); const c = jx + S * jz + A * jy; o[3] = L(this.k, c, ex, ey, ez); o[4] = L(this.alpha, c, ex, ey, ez);
    o[5] = (this.v[ix + 1 + S * iz + A * iy] - this.v[ix - (ix > 0) + S * iz + A * iy]) * .5 * this.ih[ix]; o[6] = (this.v[ix + S * (iz + 1) + A * iy] - this.v[ix + S * (iz - (iz > 0)) + A * iy]) * .5 * this.ih[iz]; return o; // 5, 6: change of the upward speed across x and z
  }
  // a body of volume V for a time h: weight of displaced water, share of air, work done by its drag
  put(x, y, z, V, h, slip, d = 0) { // d: size of the bubble if it is small enough to scatter as froth
    const R = this.R, S = this.S, A = this.A, nx = this.nx, T = this.T, gy = (y - this.y0) / this.hy - .5; if (x <= -R || x >= R || z <= -R || z >= R || gy <= 0 || gy >= this.ny - 2) return;
    let q = (x + R) * 100, i = q | 0; const cx = min(max(T[i] + (T[i + 1] - T[i]) * (q - i) - .5, 0), nx - 1.001); q = (z + R) * 100; i = q | 0; const cz = min(max(T[i] + (T[i + 1] - T[i]) * (q - i) - .5, 0), nx - 1.001);
    const jx = cx | 0, jz = cz | 0, jy = gy | 0, ex = cx - jx, ez = cz - jz, ey = gy - jy, c = jx + S * jz + A * jy, m = V * h, { fy, pw, ih, al } = this, iy = 1 / this.hy, sc = d > 0 ? 1.5 / d : 0; if (jy + 4 > this.hi) this.hi = min(jy + 4, this.ny);
    for (let n = 0; n < 8; n++) { const a = n & 1, b = n >> 1 & 1, e = n >> 2, g = (a ? ex : 1 - ex) * (b ? ez : 1 - ez) * (e ? ey : 1 - ey) * m * ih[jx + a] * ih[jz + b] * iy, k = c + a + S * b + A * e; fy[k] += g; pw[k] += g * slip; al[k] += g * sc; }
  }
  source(x, y, z, V) { const R = this.R; let q = (x + R) * 100 | 0; const i = this.T[q] | 0; q = (z + R) * 100 | 0; const k = this.T[q] | 0, j = floor((y - this.y0) / this.hy); this.dv[i + this.S * k + this.A * j] += V * this.ih[i] * this.ih[k] / this.hy; } // air blown in pushes the water away
  step(dt) { this.half(dt); this.finish(); }
  // in two halves, so that no picture has to wait for a whole step: carry along, then make it free of sources
  half(dt) {
    const { nx, S, A, h, ih, ihc, hy, u, v, w, u1, v1, w1, k, k1, p, fy, pw, alpha, dv, al, op } = this, ny = min(this.ny, this.hi + 8), iy = 1 / hy, G = 9.81; this.used = ny;
    // forces and share of air
    for (let j = 0; j < ny; j++) for (let l = 0; l < nx; l++) for (let i = 0, c = S * l + A * j; i < nx; i++, c++) { const a = fy[c] / dt; alpha[c] = a > .6 ? .6 : a; op[c] = al[c] / dt; al[c] = 0; }
    for (let j = 1; j < ny; j++) for (let l = 0; l < nx; l++) for (let i = 0, c = S * l + A * j; i < nx; i++, c++) { const a = fy[c] + fy[c - A]; if (a > 0) v[c] += .5 * G * a / (1 - .5 * (alpha[c] + alpha[c - A])); }
    // its length is set by the wakes of the bubbles, a few diameters, not by the cell (1.8 cm: own estimate)
    // turbulence: work of the drag and the shear of the rise make it, k^1.5 / l eats it
    const l0 = this.lt, Ce = .93; for (let j = 1; j < ny - 1; j++) for (let l = 1; l < nx - 1; l++) for (let i = 1, c = S * l + A * j + 1; i < nx - 1; i++, c++) { const q = pw[c] * G, kk = k[c]; const gx = (v[c + 1] - v[c - 1]) * .5 * ih[i], gz = (v[c + S] - v[c - S]) * .5 * ih[l], gy = (v[c + A] - v[c]) * iy, sh = gx * gx + gz * gz + 2 * gy * gy; if (q === 0 && kk < 1e-7 && sh < 1e-6) { k[c] = 0; continue; } const r = sqrt(kk), n = kk + q + .1 * hy * r * sh * dt; k[c] = n / (1 + Ce * (sqrt(n) + r) * .5 / l0 * dt); }
    fy.fill(0, 0, A * (ny + 1)); pw.fill(0, 0, A * (ny + 1));
    // carried along (semi-Lagrangian); still water is skipped
    const N = nx, eps = 8e-3, samp = (f, x, y, z, mx, mz) => { x = x < 0 ? 0 : x > mx ? mx : x; z = z < 0 ? 0 : z > mz ? mz : z; y = y < 0 ? 0 : y > ny - .001 ? ny - .001 : y; const i = x | 0, j = y | 0, l = z | 0, a = x - i, b = y - j, c = z - l, o = i + S * l + A * j, q = o + S, r = o + A, s = r + S; return ((f[o] * (1 - a) + f[o + 1] * a) * (1 - c) + (f[q] * (1 - a) + f[q + 1] * a) * c) * (1 - b) + ((f[r] * (1 - a) + f[r + 1] * a) * (1 - c) + (f[s] * (1 - a) + f[s + 1] * a) * c) * b; };
    const mf = N - .001, mc = N - 1.001;
    for (let j = 0; j < ny; j++) for (let l = 0; l <= N; l++) for (let i = 0, c = S * l + A * j; i <= N; i++, c++) {
      const L = l < N ? l : N - 1, I = i < N ? i : N - 1, cu = i + S * L + A * j, uc = u[cu], vc = v[I + S * L + A * j], wc = w[I + S * l + A * j]; if (uc < eps && uc > -eps && vc < eps && vc > -eps && wc < eps && wc > -eps) { u1[c] = uc; v1[c] = vc; w1[c] = wc; k1[c] = k[c]; continue; }
      const il = i > 0 ? 1 : 0, ll = l > 0 ? S : 0, jl = j > 0 ? A : 0;
      if (l < N) { const a = uc, e = .25 * (v[c - il] + v[I + S * l + A * j] + v[c - il + A] + v[I + S * l + A * j + A]), g = .25 * (w[c - il] + w[I + S * l + A * j] + w[c - il + S] + w[I + S * (l + 1) + A * j]); u1[c] = samp(u, i - a * dt * ihc[i], j - e * dt * iy, l - g * dt * ih[l], mf, mc); }
      if (l < N && i < N) { const e = vc, a = .25 * (u[c] + u[c + 1] + u[c - jl] + u[c - jl + 1]), g = .25 * (w[c] + w[c + S] + w[c - jl] + w[c - jl + S]); v1[c] = samp(v, i - a * dt * ih[i], j - e * dt * iy, l - g * dt * ih[l], mc, mc);
        k1[c] = samp(k, i - .5 * (u[c] + u[c + 1]) * dt * ih[i], j - .5 * (e + v[c + A]) * dt * iy, l - .5 * (w[c] + w[c + S]) * dt * ih[l], mc, mc); }
      if (i < N) { const g = wc, a = .25 * (u[i + S * L + A * j] + u[i + 1 + S * L + A * j] + u[c - ll] + u[c - ll + 1]), e = .25 * (v[i + S * L + A * j] + v[i + S * L + A * j + A] + v[c - ll] + v[c - ll + A]); w1[c] = samp(w, i - a * dt * ih[i], j - e * dt * iy, l - g * dt * ihc[l], mc, mf); } }
    this.pend = dt; this.pny = ny; }
  finish() { const dt = this.pend; if (!dt) return; for (const k of ['u', 'v', 'w', 'k']) { const t = this[k]; this[k] = this[k + '1']; this[k + '1'] = t; } this.project(dt, this.pny); this.dv.fill(0, 0, this.A * 40); this.pend = 0; this.gen = (this.gen || 0) + 1; }
  project(dt, ny) { // pressure by over-relaxation from the last one; pressure 0 outside, so water comes and goes freely
    const { nx, S, A, ih, ihc, hy, u, v, w, p, b, dv, xl, xr, dg } = this, iy = 1 / hy, y2 = iy * iy, idt = 1 / dt;
    for (let j = 0; j < ny; j++) for (let l = 0; l < nx; l++) { const zz = ih[l]; for (let i = 0, c = S * l + A * j; i < nx; i++, c++) b[c] = (u[c + 1] - u[c]) * ih[i] + (v[c + A] - v[c]) * iy + (w[c + S] - w[c]) * zz - dv[c] * idt; }
    const om = 1.72; for (let n = 0; n < this.it; n++) for (let col = 0; col < 2; col++) for (let j = 1; j < ny; j++) for (let l = 0; l < nx; l++) { const zl = xl[l], zr = xr[l]; for (let i = (j + l + col) & 1, c = S * l + A * j + i, d = S * l + i; i < nx; i += 2, c += 2, d += 2) p[c] += om * ((xl[i] * p[c - 1] + xr[i] * p[c + 1] + zl * p[c - S] + zr * p[c + S] + y2 * (p[c - A] + p[c + A]) - b[c]) * dg[d] - p[c]); }
    for (let j = 1; j < ny; j++) for (let l = 0; l < nx; l++) { const zz = ihc[l]; for (let i = 0, c = S * l + A * j; i < nx; i++, c++) { const q = p[c]; u[c] -= (q - p[c - 1]) * ihc[i]; v[c] -= (q - p[c - A]) * iy; w[c] -= (q - p[c - S]) * zz; } u[S * l + A * j + nx] += p[S * l + A * j + nx - 1] * ihc[nx]; }
    for (let j = 1; j < ny; j++) for (let i = 0, c = S * nx + A * j; i < nx; i++, c++) w[c] += p[c - S] * ihc[nx]; for (let l = 0, e = A * ny; l < nx; l++) for (let i = 0, c = e + S * l; i < nx; i++, c++) v[c] += p[c - A] * iy; }
}
