// Where a small animal may set its foot, and how much room there is round a place: rock, loose pieces, corals and crusts as they are drawn. Plain sums, no drawing library.
import { Solids, Shape, rayItem, HIT } from './solid.js'; import { LISTS } from './crust.js';
/** One sheet of crust. Its shape is only worked out when something comes close to it. */
class Sheet { constructor(C, i) { this.C = C; this.i = i; this.x = this.y = this.z = 0; this.q = null; this.s = 1; this.open = true; this.own = null; } get shape() { const C = this.C, a = C.from[this.i * LISTS]; return this.own ||= new Shape(C.pos, C.idx.subarray(a, C.from[this.i * LISTS + 1]), 3, 8); } }
/** The thin sheets of crust as more things to touch. C.at: middle of each sheet and how far it reaches. */
class Sheets { constructor(stand) { this.s = stand; } get() { const C = this.s.on && this.s.cr?.c; if (!C) return null; if (this.of !== C) { this.of = C; this.L = Array.from({ length: C.count }, (_, i) => new Sheet(C, i)); this.far = ROOM; const M = this.m = new Map(); for (let i = 0; i < C.count; i++) { this.far = Math.max(this.far, C.at[i * 4 + 3] + ROOM); const k = Math.floor(C.at[i * 4] * 2) * 4096 + Math.floor(C.at[i * 4 + 2] * 2), l = M.get(k); l ? l.push(i) : M.set(k, [i]); } /* by squares of half a metre */ } return this.L; }
  gather(x, y, z, r, out) { const L = this.get(); if (!L) return out; const P = this.of.at, f = r + this.far; for (let u = Math.floor((x - f) * 2); u <= Math.floor((x + f) * 2); u++) for (let v = Math.floor((z - f) * 2); v <= Math.floor((z + f) * 2); v++) { const q = this.m.get(u * 4096 + v); if (q) for (const i of q) { const k = i * 4, a = P[k] - x, b = P[k + 1] - y, c = P[k + 2] - z, R = P[k + 3] + r + ROOM; if (a * a + b * b + c * c < R * R) out.push(L[i]); } } return out; }
  along(p, d, far, out) { const L = this.get(); if (!L) return out; const P = this.of.at; for (let i = 0, k = 0; i < L.length; i++, k += 4) { const a = P[k] - p[0], b = P[k + 1] - p[1], c = P[k + 2] - p[2], R = P[k + 3] + ROOM, t = a * d[0] + b * d[1] + c * d[2]; if (t > -R && t < far + R && a * a + b * b + c * c - t * t < R * R) out.push(L[i]); } return out; } }
const ROOM = .03; /* a sheet bends and stands off the rock: a little more than its reach */
export class Footing {
  /** solids: what the diver touches. Its own memory of what is near, so the two do not disturb each other. */
  constructor(solids, stand) { this.S = new Solids([...solids.src, new Sheets(stand)]); this.o = { d: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }; this.asked = 0; }
  /** Metres to the nearest solid thing, r if there is none so near. */
  room(x, y, z, r) { this.asked++; return this.S.near(x, y, z, r, this.o).d; }
  /** The ground under a point, looked at from `up` metres over it along n. Gives { p, n } or null. The higher one looks from, the smoother the lean. */
  under(p, n, up, r) { this.asked++; const o = this.S.near(p[0] + n[0] * up, p[1] + n[1] * up, p[2] + n[2] * up, r, this.o); return o.d < r && o.d > 1e-5 ? { p: [o.x, o.y, o.z], n: [o.nx, o.ny, o.nz], d: o.d } : null; }
}
const add = (p, n, h) => [p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h];
/** Goes up from the skin at p along n through free water only, each step inside the free ball of the last one. Gives the highest place reached (at most `high`) and the free ball there: { c, r, h }, or null where there is no room at all. */
Footing.prototype.rise = function (p, n, high) { let h = Math.min(.003, high), c = add(p, n, h), r = this.room(...c, .3), last = null; for (let k = 0; k < 9; k++) { if (r < Math.min(.0012, h * .5)) return last; last = { c, r, h }; if (h >= high) return last; h = Math.min(high, h + Math.max(.0015, r * .85)); c = add(p, n, h); r = this.room(...c, .3); } return last; };
/** Is the straight way from a to b free, with `wide` metres to spare on all sides? */
Footing.prototype.way = function (a, b, wide) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u) || 1e-9; let s = 0; for (let k = 0; k < 12; k++) { const r = this.room(a[0] + u[0] * s / l, a[1] + u[1] * s / l, a[2] + u[2] * s / l, .3); if (r < wide) return false; if (s >= l) return true; s = Math.min(l, s + Math.max(r * .9, .001)); } return false; };
const LOOK = [[.02, .9993, .03], [.85, .45, .27], [-.75, .5, .43]];
/** Is this place inside a rock or a coral? Bare ground goes on under the rocks that lie on it. Only what is near is asked, so it is quick: a thing is round a place if the first of its skin one meets is seen from behind, in two of three directions. */
Footing.prototype.buried = function (p) { const g = this.bury(p); let r; do r = g.next(); while (!r.done); return r.value; };
/** The same, with room for a picture after each thing: who is asked for the first time has to be sorted first. */
Footing.prototype.bury = function* (p) { this.asked++; const S = this.S, near = S.gather(p[0], p[1], p[2], .12).slice(), by = new Map(); S.at = null; for (const d of LOOK) { const f = new Map(); for (const i of near) { if (i.open) continue; const k = i.group || i, o = f.get(k) || { t: 3, front: true }, t = rayItem(i, p, d, o.t); if (t) { o.t = t; o.front = HIT.front; f.set(k, o); } yield; } for (const [k, o] of f) if (!o.front) by.set(k, (by.get(k) || 0) + 1); } for (const n of by.values()) if (n > 1) return true; return false; };
