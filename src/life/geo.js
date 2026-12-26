// Bodies for sea life: smooth lofts through measured stations and thin aerofoil fins, packed with what the skinning needs.
// Rest pose: nose at x = 0, tail towards -x, y up, z to the animal's right. Lengths are fractions of the body length.
import * as THREE from '../../vendor/three.module.min.js';

/** Smooth curve through rows [t, a, b, ...] that never overshoots (monotone cubic). Returns t => [a, b, ...]. */
export function curve(rows) {
  const n = rows.length, k = rows[0].length - 1, m = rows.map(() => new Float64Array(k));
  for (let c = 0; c < k; c++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((rows[i + 1][c + 1] - rows[i][c + 1]) / (rows[i + 1][0] - rows[i][0])); m[0][c] = d[0]; m[n - 1][c] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) { m[i][c] = 0; continue; } const h0 = rows[i][0] - rows[i - 1][0], h1 = rows[i + 1][0] - rows[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i][c] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return t => { let i = 0; while (i < n - 2 && t > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], h = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / h)), u2 = u * u, u3 = u2 * u, o = new Array(k); for (let c = 0; c < k; c++) o[c] = (2 * u3 - 3 * u2 + 1) * a[c + 1] + (u3 - 2 * u2 + u) * h * m[i][c] + (3 * u2 - 2 * u3) * b[c + 1] + (u3 - u2) * h * m[i + 1][c]; return o; };
}
/** Rounded curve through 2D points, u from 0 to 1 by point number. */
export const spline = pts => u => { const n = pts.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), t = x - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)], f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); return b.map((_, q) => f(q)); };
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/** A body as a smooth function: u runs from the nose (0) to the tail (1), s = end * u^POW, so the head gets most of the picture; v from belly to back.
 *  rows: [s, top, bottom, half width, upper roundness, lower roundness, height of the widest place 0..1]. The same sums run on the graphics card (LOFT_GLSL). */
export const POW = 1.7;
export class Loft {
  constructor(rows) { this.end = rows[rows.length - 1][0]; this.f = curve(rows.map(r => [this.u(r[0]), ...r.slice(1)])); }
  u(s) { return Math.pow(clamp(s / this.end, 0, 1), 1 / POW); }
  at(u, v, side = 1) { const [t, b, w, nt, nb, m] = this.f(u), c = lerp(b, t, m), a = (v - .5) * Math.PI, q = Math.sin(a), g = Math.max(0, Math.cos(a)), e = q > 0 ? nt : nb, k = Math.pow(Math.pow(Math.abs(q), e) + Math.pow(g, e), -1 / e); return [-this.end * Math.pow(u, POW), c + (q > 0 ? t - c : c - b) * q * k, side * w * g * k]; }
  normal(u, v, side = 1) { const e = .002, u0 = Math.max(.004, u), a = this.at(u0 - e, v), b = this.at(Math.min(1, u0 + e), v), w = clamp(v, .004, .996), c = this.at(u0, w - .003), d = this.at(u0, w + .003), x = b.map((o, i) => o - a[i]), y = d.map((o, i) => o - c[i]); let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; if (u < .006) n = [1, 0, 0]; else if (v <= 0 || v >= 1) n[2] = 0; const l = Math.hypot(...n) || 1; n = n.map(o => o / l); const p = this.at(u0, .5); if (n[1] * (this.at(u0, w)[1] - p[1]) + n[2] * this.at(u0, w)[2] < 0) n = n.map(o => -o); return [n[0], n[1], n[2] * side]; }
  /** Where a line through p along d comes out of the body: place, normal and chart. */
  hit(p, d) { const s = clamp(-p[0], 0, this.end), u = this.u(s), [t, b, w, nt, nb, m] = this.f(u), c = lerp(b, t, m), F = k => { const y = p[1] + d[1] * k - c, z = p[2] + d[2] * k, n = y > 0 ? nt : nb; return Math.pow(Math.abs(y) / (y > 0 ? t - c : c - b), n) + Math.pow(Math.abs(z) / w, n) - 1; }; let lo = -(((p[1] - c) * d[1] + p[2] * d[2]) / (d[1] * d[1] + d[2] * d[2])), hi = lo + .2; if (F(lo) > 0) return null; for (let i = 0; i < 40; i++) { const k = (lo + hi) / 2; F(k) > 0 ? hi = k : lo = k; } const y = p[1] + d[1] * lo, z = p[2] + d[2] * lo, v = .5 + Math.atan2((y - c) / (y > c ? t - c : c - b), Math.abs(z) / w) / Math.PI, side = Math.sign(z) || 1; return { p: [p[0], y, z], u, v, side, n: this.normal(u, v, side) }; }
  /** The curves as a picture for the graphics card: two rows of N numbers. */
  data(N) { const o = new Float32Array(N * 8); for (let i = 0; i < N; i++) { const f = this.f(i / (N - 1)); o.set([f[0], f[1], f[2], f[3]], i * 4); o.set([f[3], f[4], f[5], 0], (N + i) * 4); } return o; }
}
/** Collects vertices and faces. aB = [place along the spine, part number, span 0..1, chord 0..1]; on the body itself the last two are height 0..1 and side -1..1. */
export class Build {
  constructor() { this.p = []; this.b = []; this.i = []; }
  v(x, y, z, s, part, u = 0, c = 0) { this.p.push(x, y, z); this.b.push(s, part, u, c); return this.p.length / 3 - 1; }
  /** Joins equal closed rings of points into a skin. Each ring: [[x,y,z,s,part,u,c], ...]. A one-point ring closes an end. */
  tube(rings, flip) { const id = rings.map(r => r.map(q => this.v(...q))), tri = (a, b, c) => flip ? this.i.push(a, c, b) : this.i.push(a, b, c); for (let k = 0; k < id.length - 1; k++) { const A = id[k], B = id[k + 1], n = Math.max(A.length, B.length); for (let j = 0; j < n; j++) { const h = (j + 1) % n; if (A.length === 1) tri(A[0], B[h], B[j]); else if (B.length === 1) tri(A[j], A[h], B[0]); else { tri(A[j], A[h], B[j]); tri(A[h], B[h], B[j]); } } } return id; }
  /** rows: [s, top, bottom, half width, upper roundness, lower roundness, height of the widest place 0..1]. bend(s) shifts a station. */
  body(rows, stations, seg, { from = 0, to = rows[rows.length - 1][0], part = 0, ease = 1.6, shape } = {}) {
    const f = curve(rows.map(r => r.length < 7 ? [...r.slice(0, 4), r[4] ?? 2, r[5] ?? 2, r[6] ?? .5] : r)), R = [];
    for (let k = 0; k <= stations; k++) { let t = k / stations; t = t < .5 ? .5 * Math.pow(2 * t, ease) : 1 - .5 * Math.pow(2 - 2 * t, 1.15); const s = lerp(from, to, t), [top, bot, hw, nt, nb, mid] = f(s), yc = lerp(bot, top, mid), ring = []; if (k === 0 || k === stations) { ring.push([-s, yc, 0, s, part, mid, 0]); R.push(ring); continue; }
      for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), up = q >= 0, e = 2 / (up ? nt : nb); let y = yc + (up ? top - yc : bot - yc) * Math.pow(Math.abs(q), e), z = hw * Math.sign(c) * Math.pow(Math.abs(c), e); const h = (y - bot) / Math.max(1e-6, top - bot), w = z / Math.max(1e-6, hw); if (shape) [y, z] = shape(s, y, z, h, w); ring.push([-s, y, z, s, part, h, w]); } R.push(ring); }
    this.tube(R); this.at = f; return f;
  }
  /** A thin blade between a leading and a trailing edge (lists of [x, y] of equal length, root to tip or tip to tip).
   *  place(x, y, t) puts a point of the blade's own plane, t off its middle, into the body. thick is a share of the chord. */
  fin(le, te, { nu = 14, nv = 8, thick = .09, part, place = (x, y, t) => [x, y, t], bone, root = 1, both = false, flare = 0, camber = 0, flip = false }) {
    const L = spline(le), T = spline(te), R = []; const foil = v => 2.6 * (.2969 * Math.sqrt(v) - .126 * v - .3516 * v * v + .2843 * v ** 3 - .1036 * v ** 4) + .012 * v * (1 - v);
    for (let k = 0; k <= nu; k++) { let u = k / nu; u = both ? u : 1 - Math.pow(1 - u, 1.25); const a = L(u), b = T(u), ch = Math.hypot(b[0] - a[0], b[1] - a[1]), ring = [], th = (typeof thick === 'function' ? thick(u) : thick) * ch * (1 + flare * Math.exp(-u * 16)), end = (k === nu || both && k === 0); const put = (v, sd) => { const x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v), t = sd * th * foil(v) + camber * ch * 4 * v * (1 - v), q = place(x, y, t); ring.push([...q, bone ?? -q[0], part, both ? Math.abs(2 * u - 1) : u, v]); };
      if (end) { put(.5, 0); R.push(ring); continue; } for (let j = 0; j < nv; j++) put(.5 + .5 * Math.cos(j / nv * Math.PI), 1); for (let j = 0; j < nv; j++) put(.5 - .5 * Math.cos(j / nv * Math.PI), -1); R.push(ring); }
    this.tube(R, flip); return this;
  }
  /** A fin grown out of a body: its foot lies on the skin and rounds up into the blade over a radius R, so there is no seam.
   *  L: the Loft it stands on. up: direction of the blade's span in the body's frame. aT on it: chart place of the foot, side, and how much it is still body skin. */
  graft(L, le, te, { nu = 24, nv = 14, thick = .09, R = .006, up = [0, 1, 0], part, place, bone, camber = 0, blend = .16 }) {
    const A = spline(le), B = spline(te), foil = v => 2.6 * (.2969 * Math.sqrt(v) - .126 * v - .3516 * v * v + .2843 * v ** 3 - .1036 * v ** 4) + .014 * v * (1 - v), T = this.t ||= [], O = this.o ||= [], ys = u => (A(u)[1] + B(u)[1]) / 2 - (A(0)[1] + B(0)[1]) / 2, us = [], nf = Math.max(2, Math.round(nu * .22)); let uR = .001; while (Math.abs(ys(uR)) < R && uR < .5) uR += .002;
    for (let k = 0; k < nf; k++) us.push(uR * (1 - Math.cos(k / nf * Math.PI / 2))); for (let k = 0; k <= nu; k++) us.push(uR + (1 - uR) * (1 - Math.pow(1 - k / nu, 1.35))); const m = nv * 2, id = [], f = v => { const s = v < nv; return [.5 + .5 * Math.cos((s ? v : m - v) / nv * Math.PI), s ? 1 : -1]; };
    us.forEach((u, k) => { const a = A(u), b = B(u), ch = Math.hypot(b[0] - a[0], b[1] - a[1]), th = thick * ch * (1 + .5 * Math.exp(-u * 9)), H = Math.abs(ys(u)), out = H < R ? R - Math.sqrt(Math.max(0, R * R - (R - H) ** 2)) : 0, row = []; id.push(row); const P = j => { const [v, sd] = f((j + m) % m), t = sd * th * foil(v); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), t + camber * ch * 4 * v * (1 - v), v]; };
      for (let j = 0; j < (k === us.length - 1 ? 1 : m); j++) { const c = k === us.length - 1 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, .5] : P(j); let [x, y, t, v] = c; if (out) { const p = P(j - 1), q = P(j + 1), dx = q[0] - p[0], dt = q[2] - p[2], l = Math.hypot(dx, dt) || 1; x -= dt / l * out; t += dx / l * out; }
        let q = place(x, y, t), w = 0, h = null; if (u < blend || H < R * 3) { h = L.hit(q, up); const y0 = lerp(A(0)[1], B(0)[1], v), rise = Math.abs(y - y0), g = sstep(0, blend, u); if (h) { q = q.map((o, i) => lerp(h.p[i] + up[i] * rise, o, g)); w = 1 - sstep(0, R * 2.6, H); } }
        const n = this.v(...q, bone ?? -q[0], part, u, v); row.push(n); T[n] = h ? [h.u, h.v, h.side, w] : [0, 0, Math.sign(q[2]) || 1, 0]; if (!k && h) O[n] = h.n; } });
    // faces, turned so that they look outwards
    const F = []; for (let k = 0; k < id.length - 1; k++) { const X = id[k], Y = id[k + 1]; for (let j = 0; j < m; j++) { const h = (j + 1) % m; if (Y.length === 1) F.push([X[j], X[h], Y[0]]); else F.push([X[j], X[h], Y[j]], [X[h], Y[h], Y[j]]); } }
    const g = id[id.length >> 1], c = i => this.p.slice(i * 3, i * 3 + 3), h = nv >> 1, a = c(g[h]), b = c(g[h + 1]), d = c(id[(id.length >> 1) + 1][h]), e = c(g[m - h]), n = [0, 1, 2].map(i => { const j = (i + 1) % 3, l = (i + 2) % 3; return (b[j] - a[j]) * (d[l] - a[l]) - (b[l] - a[l]) * (d[j] - a[j]); }), ok = n.reduce((s, o, i) => s + o * (a[i] - e[i]), 0) > 0; for (const [i, j, l] of F) ok ? this.i.push(i, j, l) : this.i.push(i, l, j); return this;
  }
  /** Skin of a Loft with its own normals and chart; split along the belly and back so that both halves share one mirrored picture. */
  skin(L, nu, nv, part = 0) { const T = this.t ||= [], O = this.o ||= [], id = []; for (const sd of [1, -1]) { const G = []; for (let k = 0; k <= nu; k++) { const row = [], u = k / nu; for (let j = 0; j <= nv; j++) { const v = j / nv, p = L.at(u, v, sd), n = this.v(...p, -p[0], part, u, v); T[n] = [u, v, sd, 1]; O[n] = L.normal(u, v, sd); row.push(n); } G.push(row); } for (let k = 0; k < nu; k++) for (let j = 0; j < nv; j++) { const a = G[k][j], b = G[k][j + 1], c = G[k + 1][j], d = G[k + 1][j + 1]; sd > 0 ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d); } } return this; }
  /** An eye: a shallow dome of radius r about c, looking along n. span and chord hold its face, -1..1 mapped to 0..1 (forward, up). */
  eye(x, y, z, r, side, { part, bulge = .55, nr = 5, na = 14, n = [0, 0, side] } = {}) { const R = [], d = n[0], f = [Math.sqrt(Math.max(0, 1 - d * d)), 0, 0]; f[1] = -n[1] * d / (f[0] || 1); f[2] = -n[2] * d / (f[0] || 1); const g = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]]; if (g[1] < 0) g.forEach((o, i) => g[i] = -o);
    for (let k = 0; k <= nr; k++) { const t = k / nr, ring = []; for (let j = 0; j < (k ? na : 1); j++) { const a = j / na * Math.PI * 2, c = Math.cos(a) * t * r, q = Math.sin(a) * t * r, h = Math.sqrt(1 - t * t * .96) * bulge * r; ring.push([x + f[0] * c + g[0] * q + n[0] * h, y + f[1] * c + g[1] * q + n[1] * h, z + f[2] * c + g[2] * q + n[2] * h, -x, part, c / r * .5 + .5, q / r * .5 + .5]); } R.push(ring); } this.tube(R, side > 0); return this; }
  geometry() { const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(this.b, 4)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeVertexNormals(); if (this.t) { const T = new Float32Array(n * 4), N = g.attributes.normal; for (let i = 0; i < n; i++) { T.set(this.t[i] || [0, 0, 1, 0], i * 4); if (this.o[i]) N.setXYZ(i, ...this.o[i]); } g.setAttribute('aT', new THREE.BufferAttribute(T, 4)); } return g; }
}
/** Small repeatable random numbers, so every animal differs but a test can be repeated. */
export const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/** The same kind of curve for a shader: a function name(x) through points [x, y]. */
export const glslCurve = (name, pts) => { const f = v => Number(v).toFixed(4); let e = f(pts[pts.length - 1][1]); for (let i = pts.length - 2; i >= 0; i--) { const [a, y] = pts[i], [b, z] = pts[i + 1]; e = `x<${f(b)}?mix(${f(y)},${f(z)},smoothstep(${f(a)},${f(b)},x)*.6+.4*clamp((x-${f(a)})/${f(b - a)},0.,1.)):${e}`; } return `float ${name}(float x){ return ${e}; }`; };
