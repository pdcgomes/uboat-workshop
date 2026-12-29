// Keeps the eye out of everything solid, whoever moves it: the hand, a flight to a place, the view that follows an animal, the ride over a storm sea.
// The others say where the eye should be, as they always did; the keeper takes it there from where it was, in the boat's own frame (so she may roll, turn and dive), gliding along whatever stands in the way.
// Where the way is free the eye is exactly where the others put it: away from things nothing feels different.
import * as THREE from '../../vendor/three.module.min.js';
import { Diver } from './diver.js';
import { BoatSolids } from './boatsolid.js';

export const BODY = .1, TIGHT = .045, FAR_NEAR = .1, NEAR = .02; // metres: room kept round the eye, the least of it in a narrow place, the near plane in the open and close by
const v = new THREE.Vector3(), inv = new THREE.Matrix4(), I = new THREE.Matrix4(), look = new THREE.Vector3(), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Boat and animals as one. All questions are asked in the boat's frame; the animals live in the world's. */
class Both { constructor() { this.boat = null; this.beasts = null; this.m = I; this.inv = I; this.o2 = {}; }
  near(x, y, z, r, o) { if (this.boat) this.boat.near(x, y, z, r, o); else { o.d = r; o.item = null; o.nx = o.ny = o.nz = 0; } const B = this.beasts; if (B && B.any) { const q = this.o2; v.set(x, y, z).applyMatrix4(this.m); if (B.near(v.x, v.y, v.z, o.d, q) && !q.in) { /* from inside an animal only give() leads out */ v.set(q.x, q.y, q.z).applyMatrix4(this.inv); o.d = q.d; o.item = q.item; o.x = v.x; o.y = v.y; o.z = v.z; const l = q.d || 1; o.nx = (x - v.x) / l; o.ny = (y - v.y) / l; o.nz = (z - v.z) / l; } } return o; }
  inside(p) { if (this.boat?.inside(p)) return true; if (!this.beasts?.any) return false; v.set(...p).applyMatrix4(this.m); return this.beasts.inside(v.x, v.y, v.z); }
  /** Does anything lie between p and q? */
  crossed(p, q) { if (this.boat?.crossed(p, q)) return true; const B = this.beasts; return !!B?.any && B.crossed(v.set(...p).applyMatrix4(this.m).toArray(), v.set(...q).applyMatrix4(this.m).toArray()); }
  ray() { return 0; } }

export class Keeper {
  constructor(camera, target, beasts = null) { this.cam = camera; this.target = target; this.S = new Both(); this.S.beasts = beasts; this.D = new Diver(this.S, { r: BODY }); this.of = undefined; this.p = null; this.r = BODY; this.room = 1; this.sig = ''; this.due = null; this.fresh = true; this.q = [0, 0, 0]; this.c = {}; this.ms = 0; }
  /** The next place is a new one, not reached by moving. */
  jump() { this.fresh = true; if (this.drift) this.drift.fill(0); }
  frame(o) { const b = o?.isBoat ? o : null; if (this.of !== b) { this.of = b; this.S.boat = b ? new BoatSolids(b) : null; this.p = null; this.fresh = true; } if (b) { b.root.updateWorldMatrix(true, false); this.S.m = b.root.matrixWorld; this.S.inv = inv.copy(b.root.matrixWorld).invert(); } else this.S.m = this.S.inv = I; }
  local(w) { v.copy(w).applyMatrix4(this.S.inv); return [v.x, v.y, v.z]; }
  /** Nothing of the boat or an animal within r of the way between p and q? */
  idle(p, r) { const B = this.S.boat, b = this.box; if (this.S.beasts?.any) return false; if (!B) return true; const L = this.of.boat.L; return p[0] < -3 - r || p[0] > L + 3 + r || p[1] < -7 - r || p[1] > 14 + r || Math.abs(p[2]) > 7 + r; }
  /** Is there room all the way from a to b, on a bow through b/2 + up? */
  free(a, b, up, rr) { const w = Math.hypot(...[0, 1, 2].map(i => b[i] - a[i])) + 4 * Math.hypot(...up), c = this.c; if (w < 1e-6) return true; let t = 0; for (let n = 0; n < 400 && t < 1; n++) { const k = 4 * t * (1 - t), p = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t + up[i] * k); let st = 1; if (!this.idle(p, 1)) { const d = this.S.near(p[0], p[1], p[2], 1.2, c).d; if (d < rr) return false; st = Math.max((d - rr) * .9, .02); } t += st / w; } return true; }
  /** The way of a flight between two places in the world: a bow (world vector) that keeps clear of everything, or null when there is none. */
  route(o, from, to) { this.frame(o); if (!this.of && !this.S.beasts?.any) return new THREE.Vector3(); const a = this.p && !this.fresh ? this.p : this.local(from), b = this.local(to), da = this.S.near(...a, .3, this.c).d, db = this.S.near(...b, .3, this.c).d; if (this.S.inside(a) || this.S.inside(b)) return null; const r = Math.max(.03, Math.min(BODY, da, db) * .8), w = dist(a, b); for (const u of [[0, 0, 0], [0, .15, 0], [0, .35, 0], [0, .7, 0], [0, 0, .3], [0, 0, -.3], [0, .35, .4], [0, .35, -.4]]) { const up = u.map(x => x * Math.max(w, u[1] > .3 ? 14 : 0)); if (this.of?.state.inside && u[1] + Math.abs(u[2])) break; if (this.free(a, b, up, r)) return new THREE.Vector3(...up).transformDirection(this.S.m).multiplyScalar(Math.hypot(...up)); } return null; }
  /** A flight has come to its end: that is where the eye belongs. */
  arrive(w) { this.due = w.clone(); }
  /** Puts the eye down at p, or at the nearest place with room for it. */
  settle(p) { const S = this.S, D = this.D; if (this.idle(p, 1)) { this.r = BODY; return p.slice(); } const d = S.near(...p, .3, this.c).d; if (d >= TIGHT && !S.inside(p)) { this.r = Math.min(BODY, d); return p.slice(); } for (const r of [BODY, TIGHT]) { D.r = r; const q = D.exit(p); if (q) { this.r = r; D.r = BODY; return q; } } D.r = BODY; this.r = TIGHT; return p.slice(); }
  /** Once a picture, after everything that moves the eye. lift: how far the eye stands above the place the view was worked out for. */
  step(o, dt, lift = 0) { const t0 = performance.now(), cam = this.cam; this.frame(o); const S = this.S, B = S.boat; B?.step(); const L = this.local(cam.position); if (!Number.isFinite(L[0] + L[1] + L[2])) return; const st = o?.state, sig = B ? st.mode + (st.mode === 'cut' ? st.side : 0) + st.inside + B.ready : ''; let soft = false;
    if (sig !== this.sig) { if (this.p && B?.ready && !this.fresh && !this.idle(this.p, 1) && (S.near(...this.p, TIGHT, this.c).d < TIGHT || S.inside(this.p))) { this.fresh = soft = true; } this.sig = sig; }
    this.path = null; let h; if (this.fresh || !this.p) { h = this.settle(L); this.fresh = false; this.due = null; } else { const p = this.p, dx = L[0] - p[0], dy = L[1] - p[1], dz = L[2] - p[2], m = Math.hypot(dx, dy, dz);
      if (this.idle(L, 1 + m) && this.idle(p, 1 + m)) { h = L; this.r = BODY; } else if (m > 5 && !this.free(p, L, [0, 0, 0], this.r * .8)) { soft = true; h = this.settle(L); } else { this.r = Math.min(BODY, this.r + .1 * dt); h = p.slice(); const c = this.c; if (this.r > TIGHT) { const d = S.near(...h, this.r, c).d; if (d < this.r) this.r = Math.max(TIGHT, Math.min(this.r, Math.max(d, this.r - .3 * dt))); } h = this.go(p, L, m); } }
    if (this.due) { const d = this.local(this.due); this.due = null; if (dist(d, h) > .2 && !this.free(h, d, [0, 0, 0], this.r * .8)) { soft = true; h = this.settle(d); } }
    if (soft) o?.soften?.(); this.p = h; const off = dist(h, L); this.off = off; if (off > 1e-5) this.stand(h, lift);
    this.width(h); this.ms = performance.now() - t0; }
  /** The near plane: as ever in the open, closer when something is close. most: where the page itself wants it. */
  width(h, most = this.most ?? FAR_NEAR) { const S = this.S, cam = this.cam; this.room = this.idle(h, 1) ? 1 : S.near(...h, .4, this.c).d; const n = Math.min(most, Math.max(Math.min(NEAR, most), this.room * .55)); if (Math.abs(n - cam.near) > .001 || n === most && cam.near !== n) { cam.near = n; cam.updateProjectionMatrix(); } }
  /** From p towards L, piece by piece, gliding along what stands in the way; no piece may end nearer to a skin than allowed or on its other side. */
  go(p, L, m) { const S = this.S, c = this.c, r = this.r, path = this.path = [p]; let d = S.near(...p, r + m + .07, c).d; if (d >= r + m + .069) { path.push(L.slice()); return L; } let h = p.slice(); const n = Math.min(40, Math.ceil(m / .1)); for (let k = 0; k < n; k++) { const f = 1 / (n - k), q = h.slice(), x = (L[0] - h[0]) * f, y = (L[1] - h[1]) * f, z = (L[2] - h[2]) * f; this.D.sweep(q, x, y, z, r, .06); const e = S.near(...q, r + .01, c).d; if (e < Math.min(d, r) - .003 || S.crossed(h, q)) { /* no: only out of what is too close */ if (d < r) { S.near(...h, r + .01, c); const g = Math.min(r - d, d * .5, .03), w = [h[0] + c.nx * g, h[1] + c.ny * g, h[2] + c.nz * g]; if (S.near(...w, r, c).d > d && !S.crossed(h, w)) { h = w; path.push(h.slice()); } } break; } h = q; d = Math.min(e, r); path.push(h.slice()); } return h; }
  /** Once a picture, when the animals stand where they will be drawn: whoever comes too near pushes the eye aside, softly from afar, at once if need be. */
  after(o, dt, lift = 0, posed = false) { const S = this.S, B = S.beasts; if (!B || !this.p) return; const t0 = performance.now(), cam = this.cam; if (!posed) this.look(dt); const u = this.drift; if (dt > 0 && (B.any || u && (u[0] || u[1] || u[2]))) { this.frame(o); const h = this.p; if (this.give(h, dt)) this.stand(h, lift); this.width(h); } this.ms += performance.now() - t0; }
  /** Brings the animals round the eye up to this picture. */
  look(dt) { const c = this.cam.position; let m = 0; if (this.p) { const q = v.set(...this.p).applyMatrix4(this.S.m); m = q.distanceTo(c); } this.S.beasts.step(c, dt, m); }
  give(h, dt) { const S = this.S, B = S.beasts; let any = false; for (let k = 0; k < 4; k++) { const w = v.set(...h).applyMatrix4(S.m).toArray(), g = B.push(w, dt, this.r, this.drift ||= [0, 0, 0], !k); if (!g) break; const a = v.set(w[0] + g[0], w[1] + g[1], w[2] + g[2]).applyMatrix4(S.inv), q = h.slice(); S.beasts = null; this.D.sweep(q, a.x - h[0], a.y - h[1], a.z - h[2], this.r); const bad = S.boat?.crossed(h, q); S.beasts = B; if (bad) break; h.splice(0, 3, ...q); this.path?.push(q.slice()); any = true; if (g[3] >= 0) break; } return any; }
  /** The page has moved the eye along with an animal by (x, y, z). */
  carry(x, y, z) { if (this.p) { this.p[0] += x; this.p[1] += y; this.p[2] += z; } }
  stand(h, lift) { const cam = this.cam; cam.position.set(...h).applyMatrix4(this.S.m); cam.position.y -= lift; if (cam.position.distanceToSquared(this.target) > 1e-6) cam.lookAt(this.target); cam.position.y += lift; }
}
