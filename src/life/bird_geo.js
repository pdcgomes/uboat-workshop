// Seabird bodies: a round head on a thick neck, a deep chest, wings with shoulder, elbow, wrist and hand, a fan of tail feathers, legs with webbed feet, a bill with its tubes.
// Rest pose: bill tip at x = 0, tail towards -x, y up, z to the bird's right, wings spread flat. Lengths are shares of the length from bill to tail.
import * as THREE from '../../vendor/three.module.min.js';
import { curve, lerp, clamp, sstep } from './geo.js';

const TAU = Math.PI * 2;
class Mesh {
  constructor() { this.p = []; this.b = []; this.j = []; this.i = []; }
  v(p, b, j) { this.p.push(p[0], p[1], p[2]); this.b.push(b[0], b[1], b[2], b[3]); this.j.push(j[0], j[1], j[2]); return this.p.length / 3 - 1; }
  tri(a, b, c, flip) { if (flip) this.i.push(a, c, b); else this.i.push(a, b, c); }
  /** Joins rings into a skin; a ring of one point closes an end. */
  skin(R, flip) { for (let k = 0; k < R.length - 1; k++) { const A = R[k], B = R[k + 1], n = Math.max(A.length, B.length); if (n < 2) continue; for (let j = 0; j < n; j++) { const h = (j + 1) % n; if (A.length === 1) this.tri(A[0], B[j], B[h], flip); else if (B.length === 1) this.tri(A[j], B[0], A[h], flip); else { this.tri(A[j], B[j], A[h], flip); this.tri(A[h], B[j], B[h], flip); } } } }
  /** Turns the faces made since index i0 outwards, as seen from the middle of their corners. */
  outward(i0) { const p = this.p, I = this.i, c = [0, 0, 0]; let n = 0, sum = 0; for (let k = i0; k < I.length; k++) { for (let q = 0; q < 3; q++) c[q] += p[I[k] * 3 + q]; n++; } for (let q = 0; q < 3; q++) c[q] /= n || 1;
    for (let k = i0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, d = I[k + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2]; sum += (uy * vz - uz * vy) * ((p[a] + p[b] + p[d]) / 3 - c[0]) + (uz * vx - ux * vz) * ((p[a + 1] + p[b + 1] + p[d + 1]) / 3 - c[1]) + (ux * vy - uy * vx) * ((p[a + 2] + p[b + 2] + p[d + 2]) / 3 - c[2]); }
    if (sum < 0) for (let k = i0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(this.b, 4)); g.setAttribute('aJ', new THREE.Float32BufferAttribute(this.j, 3)); g.setIndex(new THREE.Uint16BufferAttribute(this.i, 1)); g.computeVertexNormals(); return g; }
}
/** A skin through stations [s, top, bottom, half width, height of the widest place]; mk(s, share round) gives what a point carries. */
function loft(M, rows, sub, seg, mk, place = (x, y, z) => [x, y, z]) {
  const f = curve(rows), R = [], i0 = M.i.length, last = rows.length - 1;
  for (let k = 0; k <= last; k++) for (let m = 0; m < (k < last ? sub : 1); m++) { const s = k < last ? lerp(rows[k][0], rows[k + 1][0], m / sub) : rows[k][0], [top, bot, w, mid] = f(s), one = w < 1e-5, ring = []; for (let j = 0; j < (one ? 1 : seg); j++) { const a = j / seg * TAU, c = Math.cos(a), y = one ? (top + bot) / 2 : mid + (c >= 0 ? top - mid : mid - bot) * c; ring.push(M.v(place(-s, y, one ? 0 : w * Math.sin(a)), ...mk(s, j / seg))); } R.push(ring); }
  M.skin(R, false); M.outward(i0); return f;
}
/** Section of a wing: thick and round where bone and muscle lie in the leading fifth, a sheet of feathers behind. c from 0 at the leading edge to 1. */
const naca = c => .2969 * Math.sqrt(c) - .126 * c - .3516 * c * c + .2843 * c * c * c - .1015 * c * c * c * c, prof = c => (c < .3 ? naca(c) / naca(.3) : lerp(1, .04, sstep(.3, .66, c))) * (1 - sstep(.88, 1, c));
function wing(M, S, sd, nu, nv) {
  const W = S.wing, [ax, ay, az] = W.at, YM = W.le[W.le.length - 1][0], LE = curve(W.le), TE = curve(W.te), TH = curve(W.thick), part = sd > 0 ? 1 : 2, o = sd > 0 ? 0 : 3, b = W.blend, id = [];
  const bone = Y => { const e = sstep(W.elbow[1] - b, W.elbow[1] + b, Y), h = sstep(W.wrist[1] - b, W.wrist[1] + b, Y); return h > 0 ? [o + 1, o + 2, h] : [o, o + 1, e]; };
  for (let i = 0; i <= nu; i++) { const g = 1 - i / nu, Y = YM * (1 - Math.pow(g, 1.3) * Math.min(1, g / .2)) /* closer together where the tip turns round */, xl = LE(Y)[0], ch = Math.max(0, xl - TE(Y)[0]), [T, cam] = TH(Y), row = [[], []]; for (let k = 0; k < 2; k++) for (let j = 0; j <= nv; j++) { if (k && !j) { row[1].push(row[0][0]); continue; } const c = Math.pow(j / nv, 1.45), y = ay + cam * ch * 4 * c * (1 - c) * (1.25 - .5 * c) + (k ? -.5 : .5) * T * prof(c); row[k].push(M.v([-ax + xl - ch * c, y, sd * (az + Y)], [k ? -1 : 1, part, Y / YM, c], bone(Y))); } id.push(row); }
  for (let i = 0; i < nu; i++) for (let k = 0; k < 2; k++) for (let j = 0; j < nv; j++) { const A = id[i][k], B = id[i + 1][k], f = (sd > 0) !== (k > 0); M.tri(A[j], B[j], A[j + 1], f); M.tri(A[j + 1], B[j], B[j + 1], f); }
}
function tail(M, S, na, nr) {
  const T = S.tail; for (const sd of [1, -1]) { const id = []; for (let i = 0; i <= na; i++) { const a = i / na * 2 - 1, row = []; for (let k = 0; k <= nr; k++) { const rf = k / nr, r = lerp(T.r0, T.r1 * (1 - T.round * a * a), rf), th = a * T.half; row.push(M.v([-(T.at[0] + r * Math.cos(th)), T.at[1], r * Math.sin(th)], [sd * r, 20, a, rf], [0, 0, 0])); } id.push(row); }
    for (let i = 0; i < na; i++) for (let k = 0; k < nr; k++) { M.tri(id[i][k], id[i][k + 1], id[i + 1][k], sd < 0); M.tri(id[i][k + 1], id[i + 1][k + 1], id[i + 1][k], sd < 0); } } /* an upper and a lower sheet: the sign of the first number tells them apart */
}
function leg(M, S, sd, seg) {
  const L = S.leg, [hs, hy, hz] = L.hip, dx = -Math.cos(L.rest), dy = Math.sin(L.rest), J = [sd > 0 ? 6 : 7, sd > 0 ? 6 : 7, 1], R = [], i0 = M.i.length, P = (t, up = 0, z = 0) => [-hs + dx * t - dy * up, hy + dy * t + dx * up, sd * (hz + z)], full = L.shin + L.tarsus + L.toe;
  for (const [t, r] of [[0, 1.5], [L.shin * .9, 1.1], [L.shin, 1.3], [L.shin + L.tarsus * .5, .85], [L.shin + L.tarsus, 1.2], [L.shin + L.tarsus + L.toe * .4, .75], [L.shin + L.tarsus + L.toe * .9, .35]]) { const g = []; for (let j = 0; j < seg; j++) { const a = j / seg * TAU; g.push(M.v(P(t, Math.cos(a) * r * L.r, Math.sin(a) * r * L.r * sd), [0, 30, t / full, 0], J)); } R.push(g); } M.skin(R, false); M.outward(i0);
  const t0 = L.shin + L.tarsus; for (const fc of [1, -1]) { const A = M.v(P(t0), [0, 30, t0 / full, 0], J), fan = []; for (let k = -2; k <= 2; k++) { const z = k * .19 * L.toe, t = t0 + L.toe * (k % 2 ? .84 : k ? .93 : 1); fan.push(M.v(P(t, 0, z), [Math.abs(k % 2), 30, t / full, sd * z], J)); } for (let k = 0; k < 4; k++) M.tri(A, fan[k], fan[k + 1], (sd < 0) !== (fc < 0)); }
}
function eye(M, S, f, sd, na, nr) {
  const [s, y, r] = S.eye, at = (s, y) => { const [top, bot, w, mid] = f(s), c = clamp((y - mid) / (y >= mid ? top - mid : mid - bot), -1, 1); return new THREE.Vector3(-s, y, sd * w * Math.sqrt(1 - c * c)); };
  const C = at(s, y), t1 = at(s + .004, y).sub(C).normalize(), t2 = at(s, y + .004).sub(C), n = new THREE.Vector3().crossVectors(t1, t2).normalize(); if (n.z * sd < 0) n.negate(); t2.crossVectors(n, t1); const R = [], i0 = M.i.length;
  for (let k = nr; k >= 0; k--) { const rr = k / nr, g = []; for (let j = 0; j < (k ? na : 1); j++) { const a = j / na * TAU, p = C.clone().addScaledVector(n, r * (.62 * Math.sqrt(1 - rr * rr * .92) - .2)).addScaledVector(t1, -Math.cos(a) * r * rr).addScaledVector(t2, Math.sin(a) * r * rr); g.push(M.v([p.x, p.y, p.z], [0, 40, Math.cos(a) * rr, Math.sin(a) * rr], [0, 0, 1])); } R.push(g); } M.skin(R, false);
  { const I = M.i, p = M.p, a = I[i0] * 3, b = I[i0 + 1] * 3, d = I[i0 + 2] * 3, u = new THREE.Vector3(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]), v = new THREE.Vector3(p[d] - p[a], p[d + 1] - p[a + 1], p[d + 2] - p[a + 2]); if (u.cross(v).dot(n) < 0) for (let k = i0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
}
/** q: 0 near, 1 middle, 2 far. The outlines are the same curves at every level, so that a change of level is not seen. */
export function birdGeometry(S, q) {
  const M = new Mesh(), d = [1, .58, .32][q], n = (v, m = 3) => Math.max(m, Math.round(v * d)), [h0, h1] = S.neck, B = S.bill, ct = Math.cos(B.tilt), st = Math.sin(B.tilt), put = (x, y, z) => [-B.at[0] - x * ct + y * st, B.at[1] + x * st + y * ct, z];
  const f = loft(M, S.body, [3, 2, 1][q], n(24, 8), (s, a) => [[s, 0, a, 0], [0, 0, 1 - sstep(h0, h1, s)]]);
  for (const sd of [1, -1]) wing(M, S, sd, n(28, 8), n(8, 3));
  tail(M, S, n(S.tail.n, 5), n(3, 1));
  loft(M, B.rows, q ? 1 : 2, n(14, 5), (b, a) => [[b / B.len, 50, a, 0], [0, 0, 1]], put); if (q < 2 && B.tube) loft(M, B.tube, q ? 1 : 2, n(12, 5), (b, a) => [[b / B.len, 51, a, 0], [0, 0, 1]], put);
  for (const sd of [1, -1]) { eye(M, S, f, sd, n(16, 6), n(4, 2)); leg(M, S, sd, q > 1 ? 3 : 5); }
  return M.geometry();
}
