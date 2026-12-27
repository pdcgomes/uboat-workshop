// The water patch round animals in plain arithmetic: the same sums as src/life/patch.js runs on the graphics card. Used by tools/patchcheck.mjs.
// Linear deep-water waves on a square of N x N cells that repeats (a torus fixed to the sea), stepped exactly in Fourier space and forced by the change of
// displaced volume: per cell the height of body under the surface, shared out among four depths D by weights that are linear in the logarithm of depth.
export const G = 9.81;
/** Depths of the four layers for cells of dx metres. */
export const depths = dx => [.9 * dx, 1.8 * dx, 5.5 * dx, 15 * dx];
/** The depths at which a source belongs to one layer alone: where the true hill over it is as high as that layer's, once the grid has rounded it (cells, the easing of the finest waves, reading between cells).
 *  The weights and shares are worked out between these; the waves themselves are damped with the depths above. Measured: tools/patchcheck.mjs nodes. */
export const nodes = dx => [1.42 * dx, 2.176 * dx, 5.661 * dx, 15.04 * dx];
/** The weights of the layers for a source at depth d. From the first depth to the second: between those two, linear in 1/d^2 (the height over a point source comes out exactly).
 *  From the second to the last: the parabola in u = 1/d through the lower three (volume, 1/d and 1/d^2 exact). All weights add up to one, so the volume is always exact.
 *  K[seg][j] = [c0, c1, c2, c3] of layer j's weight c0 + c1 u + c2 u^2 + c3 u^3 in that range. */
export function layerCoef(D) { const a = D[0] ** -2, b = D[1] ** -2, A = [[-b / (a - b), 0, 1 / (a - b), 0], [a / (a - b), 0, -1 / (a - b), 0], [0, 0, 0, 0], [0, 0, 0, 0]], U = D.map(d => 1 / d), B = [[0, 0, 0, 0]]; for (let j = 1; j < 4; j++) { let c = [1]; for (let i = 1; i < 4; i++) if (i !== j) { const q = U[j] - U[i], n = new Array(c.length + 1).fill(0); for (let m = 0; m < c.length; m++) { n[m] -= c[m] * U[i] / q; n[m + 1] += c[m] / q; } c = n; } B.push([...c, 0]); } return [A, B]; }
/** How much of a column from the surface down to depth z belongs to each layer (metres): the integral of the weights. Above the first depth all is the first layer's; below the last
 *  the last layer's share fades and is nothing from twice its depth. */
export function shares(z, D, o = [0, 0, 0, 0], K = D.K ||= layerCoef(D)) {
  o[0] = o[1] = o[2] = o[3] = 0; if (!(z > 0)) return o; o[0] = Math.min(z, D[0]); if (z <= D[0]) return o;
  for (let s = 0; s < 2; s++) { const a = D[s], x = Math.min(z, D[s ? 3 : 1]); if (x <= a) break; for (let j = 0; j < 4; j++) { const c = K[s][j]; o[j] += c[0] * (x - a) + c[1] * Math.log(x / a) - c[2] * (1 / x - 1 / a) - .5 * c[3] * (1 / (x * x) - 1 / (a * a)); } }
  if (z > D[3]) { const y = Math.min(z, 2 * D[3]) - D[3]; o[3] += y - y * y / (2 * D[3]); } return o;
}
/** The layers' weights for the skin of a body at depth z: below the second depth the slope of shares(); above it an even S from the first layer to the second. The two faces of a thin
 *  plate cancel but for the change of the weights between them, so a bend in the weights showed as a jump: a plate 1.5 to 2.5 cells deep came out 46 % low to 34 % high, now within 21 %. */
export function weights(z, D, o = [0, 0, 0, 0], K = D.K ||= layerCoef(D)) {
  o[0] = o[1] = o[2] = o[3] = 0; { const a = .563 * D[0], t = Math.max(0, (z - a) / (D[1] - a)); if (t < 1) { o[1] = t * t * (3 - 2 * t); o[0] = 1 - o[1]; return o; } } if (z > D[3]) { o[3] = Math.max(0, 2 - z / D[3]); return o; } const u = 1 / z, c = K[1]; for (let j = 0; j < 4; j++) o[j] = c[j][0] + c[j][1] * u + c[j][2] * u * u + c[j][3] * u * u * u; return o;
}
/** Water that a piece of skin pushes besides its own volume (see carriedBy in src/life/patch.js): q cubic metres at (x, y, z), y up from the still level, shared among the
 *  four cells round it and the layers of its depth. size: the piece's width, over which it counts as it goes through the surface. out: four arrays of metres per cell. */
export function push(P, out, x, y, z, q, size = P.dx) {
  const { N, dx } = P, D = P.Dn, f = Math.min(1, Math.max(0, .5 - y / size)), w = weights(-y, D), fx = x / dx - .5, fz = z / dx - .5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = q * f * f * (3 - 2 * f) / (dx * dx);
  for (const [di, dj, ww] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const c = (((j + dj) % N + N) % N) * N + ((i + di) % N + N) % N; for (let l = 0; l < 4; l++) out[l][c] += a * ww * w[l]; }
}
export function fft(re, im, inv) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= n; len <<= 1) { const a = (inv ? 2 : -2) * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; } } }
export function fft2(re, im, N, inv) { const a = new Float64Array(N), b = new Float64Array(N); for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { a[x] = re[y * N + x]; b[x] = im[y * N + x]; } fft(a, b, inv); for (let x = 0; x < N; x++) { re[y * N + x] = a[x]; im[y * N + x] = b[x]; } } for (let x = 0; x < N; x++) { for (let y = 0; y < N; y++) { a[y] = re[y * N + x]; b[y] = im[y * N + x]; } fft(a, b, inv); for (let y = 0; y < N; y++) { re[y * N + x] = a[y]; im[y * N + x] = b[y]; } } }
export class PatchRef {
  constructor({ N = 128, dx = .2, g = G, mu = .12, visc = .004, tau = .04, D = depths(dx), Dn = nodes(dx) } = {}) { Object.assign(this, { N, dx, g, mu, visc, tau, D, Dn }); const n = N * N; this.er = new Float64Array(n); this.ei = new Float64Array(n); this.pr = new Float64Array(n); this.pi = new Float64Array(n); this.col = Array.from({ length: 4 }, () => new Float64Array(n)); this.fresh = true; this.eta = new Float64Array(n); this.w = new Float64Array(n); this.vol = 0; }
  /** The filter each layer's source passes: its depth, and the grid's own limit. */
  filt(k, j) { return Math.exp(-k * this.D[j] - (k * this.dx * .4) ** 2); }
  /** One step. cols: four arrays, the columns now (m of body per cell and layer, already averaged over the cell). */
  step(dt, cols, mu = this.mu, more = null) { /* more: four arrays of metres gained per cell in this step that are not a change of the columns (added mass, see push) */
    const { N, dx, g } = this, n = N * N, f = this.fresh ? 1 : 1 - Math.exp(-dt / this.tau), sr = new Float64Array(n), si = new Float64Array(n), tr = new Float64Array(n), ti = new Float64Array(n); let gain = 0;
    for (let j = 0; j < 4; j++) { const C = this.col[j], r = new Float64Array(n), q = new Float64Array(n); for (let i = 0; i < n; i++) { const d = this.fresh ? 0 : (cols[j][i] - C[i]) * f; C[i] = this.fresh ? cols[j][i] : C[i] + d; r[i] = d + (more ? more[j][i] : 0); gain += d; } fft2(r, q, N, false); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const kx = (x < N / 2 ? x : x - N) * 2 * Math.PI / (N * dx), kz = (y < N / 2 ? y : y - N) * 2 * Math.PI / (N * dx), k = Math.hypot(kx, kz), e = this.filt(k, j), i = y * N + x; sr[i] += r[i] * e; si[i] += q[i] * e; } }
    this.vol += gain * dx * dx; this.fresh = false;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, kx = (x < N / 2 ? x : x - N) * 2 * Math.PI / (N * dx), kz = (y < N / 2 ? y : y - N) * 2 * Math.PI / (N * dx), k = Math.hypot(kx, kz); if (k < 1e-9) { this.er[i] = this.ei[i] = this.pr[i] = this.pi[i] = tr[i] = ti[i] = 0; continue; }
      const Rr = sr[i] / dt, Ri = si[i] / dt, w = Math.sqrt(g * k), c = Math.cos(w * dt), s = w > 1e-9 ? Math.sin(w * dt) / w : dt, q = w > 1e-9 ? (1 - c) / (w * w) : dt * dt / 2, m = Math.exp(-(mu + this.visc * k * k) * dt);
      const er = this.er[i], ei = this.ei[i], pr = this.pr[i], pi = this.pi[i]; this.er[i] = (er * c + (k * pr + Rr) * s) * m; this.ei[i] = (ei * c + (k * pi + Ri) * s) * m; this.pr[i] = (pr * c - g * er * s - g * Rr * q) * m; this.pi[i] = (pi * c - g * ei * s - g * Ri * q) * m; tr[i] = k * this.pr[i] + Rr; ti[i] = k * this.pi[i] + Ri; }
    const a = Float64Array.from(this.er), b = Float64Array.from(this.ei); fft2(a, b, N, true); for (let i = 0; i < n; i++) this.eta[i] = a[i] / n; fft2(tr, ti, N, true); for (let i = 0; i < n; i++) this.w[i] = tr[i] / n;
  }
  /** Height at a place in metres (the square repeats). */
  at(x, z) { const N = this.N, fx = x / this.dx - .5, fz = z / this.dx - .5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, e = (a, b) => this.eta[((b % N + N) % N) * N + (a % N + N) % N]; return (e(i, j) * (1 - u) + e(i + 1, j) * u) * (1 - v) + (e(i, j + 1) * (1 - u) + e(i + 1, j + 1) * u) * v; }
}
/** Columns of a body given as top(x, z) and bottom(x, z) heights (y up, 0 = still surface; NaN where the body is not), averaged over ss x ss points per cell. sea(x, z): the height it is cut at. */
export function columns(P, top, bot, sea = () => 0, ss = 2, out = null) {
  const { N, dx } = P, D = P.Dn, o = out || Array.from({ length: 4 }, () => new Float64Array(N * N)), a = [0, 0, 0, 0], b = [0, 0, 0, 0]; for (const c of o) c.fill(0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (let v = 0; v < ss; v++) for (let u = 0; u < ss; u++) { const x = (i + (u + .5) / ss) * dx, z = (j + (v + .5) / ss) * dx, t = top(x, z); if (!(t === t)) continue; const h = sea(x, z), zb = -Math.min(bot(x, z), h), zt = -Math.min(t, h); /* cut off at the sea, depth counted from the mean level 0 */ if (zb > 0) shares(zb, D, a); else { a[0] = zb; a[1] = a[2] = a[3] = 0; } if (zt > 0) shares(zt, D, b); else { b[0] = zt; b[1] = b[2] = b[3] = 0; } for (let l = 0; l < 4; l++) o[l][j * N + i] += (a[l] - b[l]) / (ss * ss); } return o;
}
