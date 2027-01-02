// Where a small animal may set its foot, and how much room there is round a place: rock, loose pieces, corals and crusts as they are drawn. Plain sums, no drawing library.
import { Solids, Shape, rayItem, HIT } from './solid.js'; import { LISTS } from './crust.js';
/** The thin sheets of crust as one more thing to touch. */
class Sheets { constructor(stand) { this.s = stand; } get() { const C = this.s.on && this.s.cr?.c; if (!C) return null; if (this.of !== C) { this.of = C; let n = 0; for (let i = 0; i < C.count; i++) n += C.from[i * LISTS + 1] - C.from[i * LISTS]; const I = new Uint32Array(n); let k = 0; for (let i = 0; i < C.count; i++) for (let j = C.from[i * LISTS]; j < C.from[i * LISTS + 1]; j++) I[k++] = C.idx[j]; this.item = { shape: new Shape(C.pos, I), x: 0, y: 0, z: 0, q: null, s: 1, open: true }; } return this.item; } gather(x, y, z, r, out) { const i = this.get(); if (i) out.push(i); return out; } along(p, d, far, out) { const i = this.get(); if (i) out.push(i); return out; } }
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
Footing.prototype.buried = function (p) { this.asked++; const S = this.S, near = S.gather(p[0], p[1], p[2], .12), by = new Map(); for (const d of LOOK) { const f = new Map(); for (const i of near) { if (i.open) continue; const k = i.group || i, o = f.get(k) || { t: 3, front: true }, t = rayItem(i, p, d, o.t); if (t) { o.t = t; o.front = HIT.front; f.set(k, o); } } for (const [k, o] of f) if (!o.front) by.set(k, (by.get(k) || 0) + 1); } S.at = null; for (const n of by.values()) if (n > 1) return true; return false; };
