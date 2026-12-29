// True shapes for a body to touch: lists of triangles, sorted into boxes that are split only where somebody comes near. Plain sums, no drawing library.
// A Shape answers two questions: what is the nearest point of the skin, and where does a line meet it. An item is a shape set down somewhere: { shape, x, y, z, q: [x, y, z, w] or null, s }.
const LEAF = 6, STACK = new Int32Array(256);
/** Last answer of Shape.near: distance and the point on the skin. Last answer of Shape.ray: how far, and whether from the front. */
export const HIT = { d: 0, x: 0, y: 0, z: 0, t: 0, front: true, tri: 0 };
export class Shape {
  /** P: points, wide numbers each. idx: three corners per triangle. */
  constructor(P, idx, wide = 3, room = 64) { this.P = P; this.w = wide; this.I = idx; const n = this.n = idx.length / 3 | 0; this.T = new Uint32Array(n); for (let i = 0; i < n; i++) this.T[i] = i; this.box = new Float32Array(6 * room); this.a = new Int32Array(room); this.c = new Int32Array(room); this.kid = new Int32Array(room); /* 0: not split yet, -1: a leaf */ this.nodes = 1; this.a[0] = 0; this.c[0] = n; this.fit(0); const b = this.box; this.r = n ? Math.hypot(Math.max(-b[0], b[3]), Math.max(-b[1], b[4]), Math.max(-b[2], b[5])) : 0; }
  fit(k) { const { P, I, T, w, box } = this; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = this.a[k], e = i + this.c[k]; i < e; i++) { const t = T[i] * 3; for (let c = 0; c < 3; c++) { const v = I[t + c] * w, x = P[v], y = P[v + 1], z = P[v + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } } k *= 6; box[k] = x0; box[k + 1] = y0; box[k + 2] = z0; box[k + 3] = x1; box[k + 4] = y1; box[k + 5] = z1; }
  /** Splits a box in two, half way along its longest side. */
  split(k) { const n = this.c[k]; if (n <= LEAF) { this.kid[k] = -1; return; } if (this.nodes + 2 > this.a.length) { const g = (A, m) => { const B = new A.constructor(A.length * 2); B.set(A); return B; }; this.box = g(this.box); this.a = g(this.a); this.c = g(this.c); this.kid = g(this.kid); }
    const { P, I, T, w, box } = this, a = this.a[k], b = k * 6; let ax = 0; for (let c = 1; c < 3; c++) if (box[b + 3 + c] - box[b + c] > box[b + 3 + ax] - box[b + ax]) ax = c; const mid = (box[b + ax] + box[b + 3 + ax]) * 1.5; let i = a, j = a + n - 1; while (i <= j) { const t = T[i] * 3; if (P[I[t] * w + ax] + P[I[t + 1] * w + ax] + P[I[t + 2] * w + ax] < mid) i++; else { const o = T[i]; T[i] = T[j]; T[j--] = o; } } let m = i - a; if (m === 0 || m === n) m = n >> 1; const q = this.nodes; this.nodes += 2; this.a[q] = a; this.c[q] = m; this.a[q + 1] = a + m; this.c[q + 1] = n - m; this.kid[q] = this.kid[q + 1] = 0; this.fit(q); this.fit(q + 1); this.kid[k] = q; }
  away(k, x, y, z) { const b = this.box; k *= 6; const u = x < b[k] ? b[k] - x : x > b[k + 3] ? x - b[k + 3] : 0, v = y < b[k + 1] ? b[k + 1] - y : y > b[k + 4] ? y - b[k + 4] : 0, w = z < b[k + 2] ? b[k + 2] - z : z > b[k + 5] ? z - b[k + 5] : 0; return u * u + v * v + w * w; }
  /** Nearest point of the skin within r. True if there is one; the answer is in HIT. */
  near(x, y, z, r) { if (!this.n) return false; let best = r * r, got = false, top = 0; if (this.away(0, x, y, z) >= best) return false; STACK[top++] = 0; const { P, I, T, w } = this;
    while (top) { const k = STACK[--top]; if (this.away(k, x, y, z) >= best) continue; if (!this.kid[k]) this.split(k); const q = this.kid[k]; if (q > 0) { const a = this.away(q, x, y, z), b = this.away(q + 1, x, y, z); if (a < b) { if (b < best) STACK[top++] = q + 1; STACK[top++] = q; } else { if (a < best) STACK[top++] = q; STACK[top++] = q + 1; } continue; }
      for (let i = this.a[k], e = i + this.c[k]; i < e; i++) { const t = T[i] * 3, A = I[t] * w, B = I[t + 1] * w, C = I[t + 2] * w, ax = P[A], ay = P[A + 1], az = P[A + 2], bx = P[B] - ax, by = P[B + 1] - ay, bz = P[B + 2] - az, cx = P[C] - ax, cy = P[C + 1] - ay, cz = P[C + 2] - az, px = x - ax, py = y - ay, pz = z - az; let v, u;
        const d1 = bx * px + by * py + bz * pz, d2 = cx * px + cy * py + cz * pz; if (d1 <= 0 && d2 <= 0) { v = 0; u = 0; } else { const bb = bx * bx + by * by + bz * bz, bc = bx * cx + by * cy + bz * cz, cc = cx * cx + cy * cy + cz * cz, d3 = d1 - bb, d4 = d2 - bc, d5 = d1 - bc, d6 = d2 - cc; if (d3 >= 0 && d4 <= d3) { v = 1; u = 0; } else if (d6 >= 0 && d5 <= d6) { v = 0; u = 1; } else { const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4; if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); u = 0; } else if (vb <= 0 && d2 >= 0 && d6 <= 0) { v = 0; u = d2 / (d2 - d6); } else if (va <= 0 && d4 >= d3 && d5 >= d6) { u = (d4 - d3) / (d4 - d3 + d5 - d6); v = 1 - u; } else { const s = 1 / (va + vb + vc); v = vb * s; u = vc * s; } } }
        const qx = bx * v + cx * u, qy = by * v + cy * u, qz = bz * v + cz * u, d = (px - qx) ** 2 + (py - qy) ** 2 + (pz - qz) ** 2; if (d < best) { best = d; got = true; HIT.x = ax + qx; HIT.y = ay + qy; HIT.z = az + qz; } } }
    if (got) HIT.d = Math.sqrt(best); return got; }
  /** First meeting with a line from (x, y, z) along (u, v, w) before far (in lengths of that direction). */
  ray(x, y, z, u, v, w, far) { if (!this.n) return false; const { P, I, T, w: W } = this, iu = 1 / u, iv = 1 / v, iw = 1 / w; let best = far, got = false, top = 0; const enter = k => { const b = this.box; k *= 6; let a = (b[k] - x) * iu, c = (b[k + 3] - x) * iu, lo = Math.min(a, c), hi = Math.max(a, c); a = (b[k + 1] - y) * iv; c = (b[k + 4] - y) * iv; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); a = (b[k + 2] - z) * iw; c = (b[k + 5] - z) * iw; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); return hi >= Math.max(0, lo) - 1e-6 ? Math.max(0, lo) : 1e30; }; if (enter(0) >= best) return false; STACK[top++] = 0;
    while (top) { const k = STACK[--top]; if (enter(k) >= best) continue; if (!this.kid[k]) this.split(k); const q = this.kid[k]; if (q > 0) { const a = enter(q), b = enter(q + 1); if (a < b) { if (b < best) STACK[top++] = q + 1; if (a < best) STACK[top++] = q; } else { if (a < best) STACK[top++] = q; if (b < best) STACK[top++] = q + 1; } continue; }
      for (let i = this.a[k], e = i + this.c[k]; i < e; i++) { const t = T[i] * 3, A = I[t] * W, B = I[t + 1] * W, C = I[t + 2] * W, ex = P[B] - P[A], ey = P[B + 1] - P[A + 1], ez = P[B + 2] - P[A + 2], fx = P[C] - P[A], fy = P[C + 1] - P[A + 1], fz = P[C + 2] - P[A + 2], hx = v * fz - w * fy, hy = w * fx - u * fz, hz = u * fy - v * fx, g = ex * hx + ey * hy + ez * hz; if (g === 0) continue; const sx = x - P[A], sy = y - P[A + 1], sz = z - P[A + 2], m = (sx * hx + sy * hy + sz * hz) / g; if (m < 0 || m > 1) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, n = (u * qx + v * qy + w * qz) / g; if (n < 0 || m + n > 1) continue; const d = (fx * qx + fy * qy + fz * qz) / g; if (d > 0 && d < best) { best = d; got = true; HIT.front = g > 0; HIT.tri = T[i]; } } }
    if (got) HIT.t = best; return got; }
}
const spun = (q, x, y, z, o) => { const [a, b, c, w] = q, u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), t = 2 * (a * y - b * x); o[0] = x + w * u + b * t - c * v; o[1] = y + w * v + c * u - a * t; o[2] = z + w * t + a * v - b * u; return o; }, V = [0, 0, 0], W = [0, 0, 0], back = [0, 0, 0, 1];
/** The nearest point of one item. On success o gets d and the point in the world. */
export function nearItem(i, x, y, z, r, o) { let a = (x - i.x) / i.s, b = (y - i.y) / i.s, c = (z - i.z) / i.s; if (i.q) { back[0] = -i.q[0]; back[1] = -i.q[1]; back[2] = -i.q[2]; back[3] = i.q[3]; spun(back, a, b, c, V); a = V[0]; b = V[1]; c = V[2]; } if (!i.shape.near(a, b, c, r / i.s)) return false; o.d = HIT.d * i.s; V[0] = HIT.x; V[1] = HIT.y; V[2] = HIT.z; if (i.q) spun(i.q, V[0], V[1], V[2], V); o.x = V[0] * i.s + i.x; o.y = V[1] * i.s + i.y; o.z = V[2] * i.s + i.z; return true; }
/** Where a line meets one item (direction of length 1). Gives the distance or 0; HIT.front tells from which side. */
export function rayItem(i, p, d, far) { let a = (p[0] - i.x) / i.s, b = (p[1] - i.y) / i.s, c = (p[2] - i.z) / i.s, u = d[0], v = d[1], w = d[2]; if (i.q) { back[0] = -i.q[0]; back[1] = -i.q[1]; back[2] = -i.q[2]; back[3] = i.q[3]; spun(back, a, b, c, V); a = V[0]; b = V[1]; c = V[2]; spun(back, u, v, w, W); u = W[0]; v = W[1]; w = W[2]; } return i.shape.ray(a, b, c, u || 1e-12, v || 1e-12, w || 1e-12, far / i.s) ? HIT.t * i.s : 0; }

/** Many items that stand still, found by where they are. */
export class Heap {
  constructor(items = [], cell = 1) { this.cell = cell; this.items = items; this.m = new Map(); this.turn = 0; for (const i of items) { i.R = i.shape.r * i.s; i.seen = 0; const c = cell; for (let a = Math.floor((i.x - i.R) / c); a <= Math.floor((i.x + i.R) / c); a++) for (let b = Math.floor((i.z - i.R) / c); b <= Math.floor((i.z + i.R) / c); b++) { const k = a * 4096 + b; const l = this.m.get(k); l ? l.push(i) : this.m.set(k, [i]); } } }
  gather(x, y, z, r, out) { const c = this.cell, t = ++this.turn; for (let a = Math.floor((x - r) / c); a <= Math.floor((x + r) / c); a++) for (let b = Math.floor((z - r) / c); b <= Math.floor((z + r) / c); b++) { const l = this.m.get(a * 4096 + b); if (l) for (const i of l) { if (i.seen === t) continue; i.seen = t; const u = x - i.x, v = y - i.y, w = z - i.z, R = i.R + r; if (u * u + v * v + w * w < R * R) out.push(i); } } return out; }
  /** All items a line comes past. */
  along(p, d, far, out) { for (const i of this.items) { const u = i.x - p[0], v = i.y - p[1], w = i.z - p[2], t = u * d[0] + v * d[1] + w * d[2]; if (t < -i.R || t > far + i.R) continue; if (u * u + v * v + w * w - t * t < i.R * i.R) out.push(i); } return out; }
}
/** Everything solid, from several sources. A source has gather(x, y, z, r, out) and along(p, d, far, out). Items marked open are thin or have holes: nothing is ever inside them. */
export class Solids {
  constructor(sources = []) { this.src = sources; this.L = []; this.o = { d: 0, x: 0, y: 0, z: 0 }; this.at = null; this.R = 0; }
  /** What may be touched on the next bit of way: called once per picture; near() then looks only at these. */
  gather(x, y, z, r) { this.L.length = 0; for (const s of this.src) s.gather(x, y, z, r, this.L); this.at = [x, y, z]; this.R = r; return this.L; }
  /** Distance to the nearest solid thing (r if nothing is nearer) and which way is out, in o. */
  near(x, y, z, r, o) { const a = this.at; if (!a || Math.abs(a[0] - x) + Math.abs(a[1] - y) + Math.abs(a[2] - z) + r > this.R) this.gather(x, y, z, r + .3); const q = this.o; let best = r, hit = false; for (const i of this.L) { if (i.R !== undefined) { const u = x - i.x, v = y - i.y, w = z - i.z, R = i.R + best; if (u * u + v * v + w * w >= R * R) continue; } if (nearItem(i, x, y, z, best, q)) { best = q.d; hit = true; o.x = q.x; o.y = q.y; o.z = q.z; } } o.d = best; if (hit) { const l = best || 1; o.nx = (x - o.x) / l; o.ny = (y - o.y) / l; o.nz = (z - o.z) / l; } else o.nx = o.ny = o.nz = 0; return o; }
  /** The first thing on a line. Gives the distance, or 0 for none. */
  ray(p, d, far) { let best = far, got = 0; const l = []; for (const s of this.src) s.along(p, d, far, l); for (const i of l) { const t = rayItem(i, p, d, best); if (t) { best = got = t; } } return got; }
  /** Is a point inside something closed? From inside, the first skin met is seen from behind. Things that belong together (group) count as one skin. */
  inside(p) { const by = new Map(); for (const d of LOOK) { const l = []; for (const s of this.src) s.along(p, d, 12, l); const f = new Map(); for (const i of l) { if (i.open) continue; const k = i.group || i, o = f.get(k) || { t: 12, front: true }, t = rayItem(i, p, d, o.t); if (t) { o.t = t; o.front = HIT.front; f.set(k, o); } } for (const [k, o] of f) if (!o.front) by.set(k, (by.get(k) || 0) + 1); } for (const n of by.values()) if (n >= 3) return true; return false; }
}
const LOOK = [[.02, .9993, .03], [.85, .45, .27], [-.75, .5, .43], [.08, .45, -.889]];
const made = new WeakMap(), of = (key, f) => { let o = made.get(key); if (!o) made.set(key, o = f()); return o; };
/** Plain meshes that stand at the middle of the world. list(): three.js meshes, or { pos, idx } as the growers give them. */
export class MeshTouch {
  constructor(list) { this.list = list; }
  all() { return this.list().filter(Boolean).map(m => { const g = m.geometry, k = g || m; return of(k, () => ({ shape: g ? new Shape(g.attributes.position.array, g.index.array, g.attributes.position.itemSize) : new Shape(m.pos, m.idx), x: 0, y: 0, z: 0, q: null, s: 1 })); }); }
  gather(x, y, z, r, out) { for (const i of this.all()) out.push(i); return out; }
  along(p, d, far, out) { return this.gather(0, 0, 0, 0, out); }
}
/** Copies of a few shapes, upright and turned: list(): [{ m: { pos, idx }, x, y, z, s, a }]. The same list gives the same heap. */
export class CopyTouch {
  constructor(list) { this.list = list; }
  heap() { const l = this.list(); return l && of(l, () => new Heap(l.map(o => ({ shape: of(o.m, () => new Shape(o.m.pos, o.m.idx)), x: o.x, y: o.y, z: o.z, q: [0, -Math.sin(o.a / 2), 0, Math.cos(o.a / 2)], s: o.s })))); }
  gather(x, y, z, r, out) { this.heap()?.gather(x, y, z, r, out); return out; }
  along(p, d, far, out) { this.heap()?.along(p, d, far, out); return out; }
}
