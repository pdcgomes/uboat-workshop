// The air every animal takes under, in the open sea and on the bench: who it is, how it lies and moves, handed to the shared law (contact.js) and the shared cloud (aircloud.js). Nothing here knows a kind: a body is its line of joints,
// its girth (the body of its skin file) and its blades.
import { piecesOfLine } from '../contact.js';
import { AirCloud } from '../aircloud.js';
import { Burst } from '../../air/src/air.js';
import { HOLES } from './blowholes.js';
import { bladesOf } from './blades.js';

/** Half the thickness at the share q of the length, in lengths, from the stations of a body. */
export const girthOf = B => B ? q => { let i = 1; while (i < B.length - 1 && B[i][0] < q) i++; const a = B[i - 1], b = B[i], k = Math.min(1, Math.max(0, (q - a[0]) / (b[0] - a[0] || 1))), m = j => a[j] + (b[j] - a[j]) * k; return Math.sqrt(Math.max(0, (m(1) - m(2)) / 2 * m(3))); } : () => .05;
export { bladesOf } from './blades.js';
/** One body and its cloud. P: its 20 joints [x, y, z, .] with y from the sea's surface over them; Q their frames; blades as above; K: { body } its stations; name for its blowhole; rising: it is on its way up to breathe. */
export class Aired {
  constructor(o) { this.cloud = new AirCloud(o); this.was = null; this.pc = []; }
  clear() { this.cloud.clear(); this.was = null; }
  /** Another body, the same water: what air there is stays. */
  other() { this.was = null; this.cloud.C = null; }
  step(P, Q, blades, girth, name, L, rising, dt) { const w = this.was, n = 20; if (w) blades.forEach((b, i) => { const o = w.blades[i]; b.was_at = o?.at; b.was_tip = o?.tip; }); const o = piecesOfLine(P, w?.P, n, dt, L, girth, blades, this.pc); if (w) { this.leak(P, w.P, Q, name, L, rising, dt); for (let k = 0, m = Math.max(1, Math.round(dt * 60)); k < m; k++) this.cloud.step(o, dt / m); } (this.was ||= { P: new Float32Array(n * 4), blades: [] }).P.set(P.subarray(0, n * 4)); this.was.blades = blades; }
  /** The animal has gone: its air goes on by itself. */
  rest(dt) { this.was = null; const C = this.cloud; C.air.bodies = null; C.exhale(null, null, 0, dt); if (C.air.n || C.air.src.some(s => !s.over)) { C.air.step(dt); C.dirty = true; } }
  /** What leaks from the blowhole as it comes up, from where it lies on the skin and how fast it goes. */
  leak(P, was, Q, name, L, rising, dt) { const O = HOLES[name]; if (!O?.leak) return; const x = O.at * 19, j = Math.floor(x), k = x - j, a = j * 4, up = [2 * (Q[a] * Q[a + 1] - Q[a + 2] * Q[a + 3]), 1 - 2 * (Q[a] ** 2 + Q[a + 2] ** 2), 2 * (Q[a + 1] * Q[a + 2] + Q[a] * Q[a + 3])], h = [0, 1, 2].map(i => P[a + i] + (P[a + 4 + i] - P[a + i]) * k + up[i] * O.up * L), v = [0, 1, 2].map(i => dt > 0 ? (P[a + i] - was[a + i]) / dt : 0), on = rising && h[1] < -.03 && h[1] > -1.1 && v[1] > .1; this.cloud.exhale(h, v, on ? O.leak * Math.min(1, 1.3 + h[1]) : 0, dt); }
}

/** The air of the open sea: one cloud, for the largest animal that is at the surface. Its places are the sea's own (the boat's way is taken out), its heights count from the drawn swell. */
export class SeaAir {
  constructor(life) { this.life = life; const U = life.water?.uniforms; this.on = !!U && !!life.r && !!life.ghosts; if (!this.on) return; this.A = new Aired({ most: life.level === 'light' ? 600 : 1600, sea: U }); this.P = new Float32Array(80); this.org = null; this.who = null; this.t = 0; const C = this.A.cloud; life.group.add(C.seen); life.ghosts.add(C.inside); }
  /** Thrown water that has come down: patches [x, z (the sea's axes), m3] as wide as w, in T seconds. It takes some of its volume of air under (a third of a tenth, estimate: rain of large drops a hundredth, a jet that plunges half and more), a metre or so down. The heaviest patches first; the cloud has only so many parcels. */
  sink(L, w, T) { const A = this.A.cloud.air, org = this.org; if (!org) return; L.sort((a, b) => b[2] - a[2]); for (const [x, z, v] of L.slice(0, 12)) { const air = .035 * v; if (air < 2e-5 || A.src.length > 200 && !A.src.some(s => s.over && !s.have)) continue; A.add(new Burst({ rain: true, at: [x - org[0], -.05, z - org[1]], air: air / T, last: T, width: w, speed: 1.3 * Math.sqrt(w), sizes: [8e-4, 3e-3, 1.2e-2], hold: .28 })); } }
  /** After the animals have moved. */
  step(dt, E, visits) { if (!this.on) return; const sp = this.life.patch?.splash; if (sp && !sp.sink) sp.sink = (L, w, T) => this.sink(L, w, T); const S0 = E.ocean?.uniforms?.uScroll?.value; if (!S0) return; let S = null, top = 0; for (const v of visits) if (!v.wait) for (const q of v.all) { const B = q.body, M = q.mesh; if (!B?.P || !q.K?.body || M?.visible === false && !q.bone) continue; const p = B.pos, d = E.level - p.y; if (d > 1.5 * B.len + 4 || (p.x - E.cam.x) ** 2 + (p.z - E.cam.z) ** 2 > 2e4) continue; const w = B.len * (q === this.who ? 1.3 : 1); if (w > top) { top = w; S = q; } }
    const A = this.A, C = A.cloud; C.air.spare = .35; /* a third of the cloud is kept for water that falls back in */ if (!this.org || !C.air.n && !S) this.org = [S0.x, S0.y]; const ox = S0.x - this.org[0], oz = S0.y - this.org[1]; C.off.set(ox, oz); if (S !== this.who) { A.other(); this.who = S; } if (!S) { A.rest(Math.min(dt, .05)); return this.foam(dt, E, ox, oz); }
    const B = S.body, P = this.P, R = B.rig; for (let i = 0; i < 20; i++) { const a = i * 4, x = B.P[a], z = B.P[a + 2]; P[a] = x + ox; P[a + 1] = B.P[a + 1] - (i % 3 ? this.h + (E.surf(x, z) - this.h) * 1 : this.h = E.surf(x, z)); P[a + 2] = z + oz; } const nb = R ? R.ang.length : 0, L = B.len, bl = R ? bladesOf(R.BP, R.BQ, nb, R.K.flippers, L, { x: B.at.x + ox, y: B.at.y, z: B.at.z + oz }, B.c, B.s) : []; for (const b of bl) for (const v of [b.at, b.tip]) v[1] -= E.surf(v[0] - ox, v[2] - oz);
    A.step(P, B.Q, bl, S.girth ||= girthOf(S.K.body), S.name, L, R ? R.mode === 'rise' : S.breath > 0, Math.min(dt, .1)); this.foam(dt, E, ox, oz); }
  /** Where air has come up it lies as foam: laid into the sea's own map, in patches of a metre and more, a few a second. */
  foam(dt, E, ox, oz) { const pa = this.life.patch; if (pa?.on && pa.w2) { /* into the patch's own foam, each parcel where it comes up and when */ const A = this.A.cloud.air, sp = pa.splash; for (let i = 0; i < A.most; i++) { const a = i * 4; if (A.q[a + 2] === 0 || A.q[a + 3] < 0 || A.q[a + 3] >= dt) continue; sp.give(A.p[a] + this.org[0], A.p[a + 2] + this.org[1], 1.5 * A.vol[i] / A.p[a + 3], A.r[a + 2]); } return; } this.t += dt; if (this.t < .2) return; const g = this.bins ||= new Map(), A = this.A.cloud.air, st = this.life.stir; this.t = 0; if (!A.n || !st) return; g.clear(); for (let i = 0; i < A.most; i++) { const a = i * 4; if (A.q[a + 2] === 0 || A.q[a + 3] < 0 || A.q[a + 3] > .21) continue; const x = A.p[a], z = A.p[a + 2], k = Math.round(x / 1.2) + ',' + Math.round(z / 1.2), b = g.get(k) || g.set(k, [0, 0, 0]).get(k), m = 1.5 * A.vol[i] / A.p[a + 3]; b[0] += m; b[1] += x * m; b[2] += z * m; } for (const [m, x, z] of [...g.values()].sort((p, q) => q[0] - p[0]).slice(0, 5)) { if (m < .05) break; const r = Math.min(1.6, Math.max(.3, Math.sqrt(m))); st.stamp(x / m - ox, z / m - oz, .5 * r, 1.2 * r, Math.min(1, .3 + .5 * m), { grow: .8, keep: 1, hold: 3 }); } }
  /** Before the picture: the cloud summed for this eye. */
  view(camera, under) { if (!this.on) return; const C = this.A.cloud, U = this.life.water.uniforms, n = C.air.n > 0; C.seen.visible = n && !under; C.inside.visible = n && under; if (n) C.sum(this.life.r, camera, U.uRes.value.x, U.uRes.value.y, U.uDepth.value, U, U.uLevel.value, under); }
  clear() { if (!this.on) return; this.A.clear(); this.org = null; this.who = null; const C = this.A.cloud; C.seen.visible = C.inside.visible = false; }
  dispose() { if (!this.on) return; const C = this.A.cloud; C.seen.removeFromParent(); C.inside.removeFromParent(); C.dispose(); }
}
