// What is drawn, as shapes to touch: the baked ground with its loose pieces, and what stands on it. Reads the lists the pictures are made from; changes nothing in them.
import { Shape, Heap } from './solid.js'; import { piece, KINDS } from './groundbits.js';
const made = new WeakMap(), of = (key, f) => { let o = made.get(key); if (!o) made.set(key, o = f()); return o; }, fr = v => v - Math.floor(v), DRIP = 6, WIDE = 9;
/** A loose piece where it lies. Its skin is only worked out when something comes close to it. */
class Lying { constructor(all, l, i) { this.all = all; this.l = l; this.i = i; this.x = l[i]; this.y = l[i + 1]; this.z = l[i + 2]; this.q = null; this.s = 1; const k = l[i + 5]; this.R = l[i + 4] * (k < DRIP ? .8 : 1.1); this.own = null; } get shape() { return this.own ||= this.all.piece(this.l, this.i); } }
/** view: from groundview.js. Blocks in the level that is drawn close by; the ring round them; loose pieces as they lie. */
export class GroundTouch {
  constructor(view) { this.v = view; this.near = new Map(); this.shapes = []; this.lists = new WeakMap(); }
  block(b, lv) { const i = b.s.idx[Math.min(lv, b.s.idx.length - 1)]; return of(i, () => ({ shape: new Shape(b.s.p, i, 4), x: b.at.x, y: b.at.y, z: b.at.z, q: null, s: 1 / 2048, group: this, big: true })); }
  ring() { const m = this.v.ring; return m && of(m.geometry, () => ({ shape: new Shape(m.geometry.attributes.aP.array, m.geometry.index.array, 4), x: 0, y: 0, z: 0, q: null, s: 1 / 2048, group: this, big: true })); }
  gather(x, y, z, r, out) { for (const b of this.v.B.values()) { const e = r + .4, f = r + 1.5, o = b.box; if (x < o[0] - f || x > o[2] + f || z < o[1] - f || z > o[3] + f) continue; if (x > o[0] - e && x < o[2] + e && z > o[1] - e && z < o[3] + e && y > b.lo - e && y < b.hi + e) out.push(this.block(b, 0)); this.pieces(b, x, y, z, r, out); } const g = this.ring(); if (g) out.push(g); return out; }
  along(p, d, far, out) { for (const b of this.v.B.values()) { out.push(this.block(b, Math.max(0, b.now))); const S = this.v.fine?.kept.has(b) && this.squares(b); if (S) for (const i of S.long) { const o = this.lying(S, i), u = o.x - p[0], v = o.y - p[1], w = o.z - p[2], t = u * d[0] + v * d[1] + w * d[2]; if (u * u + v * v + w * w - t * t < o.R * o.R) out.push(o); } } const g = this.ring(); if (g) out.push(g); return out; }
  /** The pieces of a block in squares of half a metre, long ones in every square they reach. */
  squares(b) { const F = this.v.fine; if (!F) return null; const l = F.list(b); return of(l, () => { const m = new Map(), long = []; let w = .3; const put = (i, k) => { const q = m.get(k); q ? q.push(i) : m.set(k, [i]); }; for (let i = 0; i < l.length; i += WIDE) { if (l[i + 5] >= DRIP) { long.push(i); w = Math.max(w, l[i + 4] * .3); } put(i, Math.floor(l[i] * 2) * 4096 + Math.floor(l[i + 2] * 2)); } return { l, m, made: new Map(), w, long }; }); }
  pieces(b, x, y, z, r, out) { const S = this.squares(b); if (!S) return; const { l, m } = S, R = r + S.w; for (let a = Math.floor((x - R) * 2); a <= Math.floor((x + R) * 2); a++) for (let c = Math.floor((z - R) * 2); c <= Math.floor((z + R) * 2); c++) { const q = m.get(a * 4096 + c); if (q) for (const i of q) { const s = l[i + 4], long = l[i + 5] >= DRIP, w = (long ? s * .3 : s * .72) + r, u = l[i] - x, v = l[i + 2] - z; if (u * u + v * v > w * w || (long ? l[i + 5] === DRIP ? y > l[i + 1] + r || y < l[i + 1] - s - r : y < l[i + 1] - r || y > l[i + 1] + s + r : Math.abs(l[i + 1] - y) > w)) continue; out.push(this.lying(S, i)); } } }
  lying(S, i) { let o = S.made.get(i); if (!o) S.made.set(i, o = new Lying(this, S.l, i)); return o; }
  /** One piece as groundskin.js draws it: made uneven, rolled, tipped, turned, set down. */
  piece(l, i) { const kind = l[i + 5], g = this.shapes[kind] ||= piece(Math.min(KINDS.length - 1, kind), 2), t = l[i + 6], S = l[i + 4], c = Math.cos(l[i + 3]), n = Math.sin(l[i + 3]), e = kind > 5.5 ? (fr(t * 17) - .5) * .1 : kind > 4.5 ? 0 : (fr(t * 17) - .5) * .26, r = kind > 4.5 ? 0 : kind > 1.5 ? (fr(t * 37) - .5) * .6 : (fr(t * 37) - .5) * 2.4, cr = Math.cos(r), sr = Math.sin(r), ce = Math.cos(e), se = Math.sin(e), fx = kind > 5.5 ? .7 + .8 * fr(t * 53) : .85 + .3 * fr(t * 53), fz = kind > 5.5 ? fx : .85 + .3 * fr(t * 71), P = new Float32Array(g.pos.length); for (let v = 0; v < P.length; v += 3) { let x = g.pos[v] * fx, y = g.pos[v + 1], z = g.pos[v + 2] * fz, u; u = cr * y - sr * z; z = sr * y + cr * z; y = u; u = ce * x - se * y; y = se * x + ce * y; x = u; u = c * x - n * z; z = n * x + c * z; P[v] = u * S; P[v + 1] = y * S; P[v + 2] = z * S; } return new Shape(P, g.idx, 3, 8); }
}
/** stand: from stand.js. Every standing thing by the triangles of its finest shape. */
export class StandTouch {
  constructor(stand) { this.s = stand; this.now = null; this.heap = null; }
  /** list: as Stand.setList gets it. */
  static heap(list, wide, sets) { const l = []; for (let o = 0; o < list.length; o += wide) { const k = sets[list[o + 8]].k, m = k.levels[0]; l.push({ shape: of(m, () => new Shape(m.pos, m.idx)), x: list[o], y: list[o + 1], z: list[o + 2], q: [list[o + 3], list[o + 4], list[o + 5], list[o + 6]], s: list[o + 7], open: !!k.net }); } return new Heap(l); }
  get() { const S = this.s; if (!S.on || !S.L || !S.sets.length) return null; if (this.now !== S.list || this.sets !== S.sets) { this.now = S.list; this.sets = S.sets; this.heap = StandTouch.heap(S.list, S.list.length / S.L.length, S.sets); } return this.heap; }
  gather(x, y, z, r, out) { this.get()?.gather(x, y, z, r, out); return out; }
  along(p, d, far, out) { this.get()?.along(p, d, far, out); return out; }
}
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
