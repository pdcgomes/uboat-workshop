// A visit: one or more animals that come out of the gloom, do something for a while and go again.
import * as THREE from '../../vendor/three.module.min.js';
import { rng, clamp, lerp } from './geo.js';
import { drift } from './swim.js';
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a), x = v.x; v.x = x * c + v.z * s; v.z = -x * s + v.z * c; return v; };

export const SIGHT = 85; // metres under water beyond which nothing can be made out
const a = new THREE.Vector3(), b = new THREE.Vector3();
export class Visit {
  constructor(life, name, o = {}) { this.life = life; this.name = name; this.o = o; this.seed = o.seed ?? (Math.random() * 1e6 | 0); this.r = rng(this.seed + 1); this.all = []; this.age = 0; this.stay = o.stay ?? 70 + this.r() * 80; this.gone = false; this.leaving = false; this.sign = this.r() < .5 ? -1 : 1; }
  /** Everything the visit keeps in the water (places, headings, speeds) turned about the vertical by a: between the world's axes and the boat's. What belongs to the boat (a place beside her, a slot at the bow) is left alone. */
  swing(a) { for (const m of this.all) { const B = m.body; if (m.swing) m.swing(a); else if (B?.swing) B.swing(a); else if (B) { rotY(B.pos, a); if (B.yaw != null) B.yaw += a; } else if (m.pos) rotY(m.pos, a); if (typeof m.out === 'number') m.out -= a; /* the way it has chosen to leave by */ } if (this.course != null) this.course += a; }
  /** Carried sideways by the water. */
  shift(dx, dz) { for (const m of this.all) { if (m.body?.rig) { m.body.shift(dx, dz); continue; } const p = m.body ? m.body.pos : m.pos; p.x += dx; p.z += dz; } }
  centre(v) { v.set(0, 0, 0); for (const m of this.all) v.add(m.body ? m.body.pos : m.pos); return v.multiplyScalar(1 / Math.max(1, this.all.length)); }
  size() { return this.all[0]?.body?.len || 1; }
  /** Everything of this visit that is drawn, for building its shader programs ahead of time. */
  get drawn() { return [...(this.meshes || this.all.map(m => m.mesh).filter(Boolean)), ...(this.mates || []).flatMap(c => c.all.map(o => o.mesh))]; }
  leave() { this.leaving = true; }
  /** Rare things this animal can be asked for, each { key, label, rest: seconds before it can be asked again, why(E): what rules it out now, or nothing, go(E): called every step after it was asked, true once it has begun, done(): true when it is over }. Empty for most kinds. */
  deeds() { return []; }
  /** For the controls: [{ key, label, ready, busy, why }]. busy: asked for and not yet done. */
  can(E) { if (this.leaving || this.gone || this.wait || this.o.still) return []; const Q = this.wish || {}; return this.deeds().map(d => { const q = Q[d.key], why = q ? q.rest > 0 ? 'Resting' : '' : d.why(E) || ''; return { key: d.key, label: d.label, ready: !q && !why, busy: !!q && !(q.rest > 0), why }; }); }
  /** Asked for one of them: it is done as soon as it can be. False when it is not possible now. */
  ask(key, E) { const d = this.can(E).find(d => d.key === key); if (!d?.ready) return false; (this.wish ||= {})[key] = { t: 0, on: false, rest: 0 }; return true; }
  /** What has been asked for, step by step: waits for its moment, begins, is over, rests. Given up when something rules it out or after two minutes. */
  orders(dt, E) { const Q = this.wish; if (!Q) return; for (const d of this.deeds()) { const q = Q[d.key]; if (!q) continue; if (q.rest > 0) { if ((q.rest -= dt) <= 0) delete Q[d.key]; } else if (q.on) { if (d.done()) { q.rest = d.rest; this.hero = null; } } else if ((q.t += dt) > 120 || d.why(E)) { delete Q[d.key]; this.hero = null; d.drop?.(); } else if (d.go(E, dt)) q.on = true; } }
  /** Asked for and not yet done. */
  due(key) { const q = this.wish?.[key]; return !!q && !(q.rest > 0); }
  /** Spot of interest: beside the boat, drawn towards whoever is watching. */
  interest(E, v, pull = .4, out = 5) { const c = E.cam, H = E.hull; if (this.o.still) return v.set(0, E.level - (this.o.depth ?? 7), 0); v.set(clamp(c.x, -H.h, H.h), 0, 0); a.copy(c).sub(v); const d = a.length() || 1; a.multiplyScalar(1 / d); return v.addScaledVector(a, clamp(d * pull, H.R + out, 24)); }
  /** A start where nobody is looking: out of the picture if possible, otherwise beyond sight. When the boat makes way it lies ahead, so that the animal is met rather than overtaken. */
  spawn(E, v, at, near = 46, far = SIGHT) { const lead = clamp(E.flow / 2.5, 0, 1), home = Math.atan2(E.cam.z, E.cam.x - at.x) * (1 - lead * .75); for (let i = 0; i < 9; i++) { const az = home + (this.r() - .5) * (4.2 - lead * 2.2), out = i < 8; v.set(Math.cos(az), 0, Math.sin(az)).multiplyScalar(out ? near * (1 + this.r() * .3) : far).add(at); v.y = at.y + (this.r() - .6) * 14; if (E.hull.dist(v) > 8 && (!out || !E.seen(v, 5))) break; } return v; }
  /** Summoned to be seen at once (soon: true): about 25 m off, just beyond the edge of the picture on the side the stream comes from, with nothing in the way; goal is a place close before the camera. */
  nearby(E, v, goal, far = 25) {
    const H = E.hull, f = E.fwd, half = E.half + .1, clear = (x, d) => { for (let k = 1; k <= 8; k++) { b.copy(E.cam).addScaledVector(x, d * k / 8); if (H.dist(b) < 2.5) return false; } return true; }; let best = -1e9, base = Math.atan2(f.z, f.x); const o = new THREE.Vector3(), top = E.level - 2;
    for (const d of [far, far * .8, far * .65]) for (const w of [1, 1.35, 1.8, 2.6, 4]) for (const sd of [1, -1]) { const az = base + sd * (half * w + (w > 1 ? .05 : 0)); o.set(Math.cos(az), clamp(f.y, -.25, .2) * .6, Math.sin(az)); if (!clear(o, d)) continue; const s = d * .12 + o.x * (E.flow > .4 ? 2.5 : .3) - w * 1.2 + this.r() * .8; if (s > best) { best = s; v.copy(E.cam).addScaledVector(o, d); } }
    if (best < -1e8) return null; v.y = Math.min(v.y + (this.r() - .5) * 3, top); const vx = v.x - E.cam.x, vz = v.z - E.cam.z, sd = Math.sign(f.x * vz - f.z * vx) || 1; for (const d of [12, 9, 15, 7]) for (const k of [1.1, .5, 0, -.5]) { const az = base - sd * half * k; goal.set(Math.cos(az), f.y, Math.sin(az)).multiplyScalar(d).add(E.cam); goal.y = Math.min(goal.y, top); if (H.dist(goal) > 3) return v; } goal.copy(E.cam).lerp(v, .35); return v;
  }
  /** The next place to make for: up and down beside the boat on the watcher's side, never twice the same line. S.leg counts the passes. */
  leg(E, S, { reach = [10, 26], gap = [3, 22], rise = 3.5, top = 1.6, side = 0 } = {}) { const r = this.r, sd = side || Math.sign(E.cam.z) || 1, H = E.hull, wide = Math.max(gap[0] + 4, Math.min(gap[1], Math.abs(E.cam.z) * 1.15 - H.R)); S.leg = (S.leg || 0) + 1; S.way = S.way ? -S.way : this.sign; S.goal ||= new THREE.Vector3(); S.goal.set(clamp(E.cam.x, -H.h, H.h) + S.way * lerp(...reach, r()), clamp(this.at.y + (r() - .5) * 2 * rise, E.level - 130, E.level - top), sd * (H.R + lerp(gap[0], wide, r()))); S.due = 45; return S.goal; }
  /** Velocity wanted, seen from the boat, to reach the goal; starts the next leg in good time so that turns are wide. */
  follow(E, S, p, sp, dt, out, o) { if (!S.goal) this.leg(E, S, o); out.copy(S.goal).sub(p); const flat = Math.hypot(out.x, out.z); S.due -= dt; if (flat < (o?.near ?? 5) || S.due < 0) this.leg(E, S, o); out.y = clamp(out.y / Math.max(flat, 6), -.4, .4) * Math.max(flat, .1); return out.setLength(sp); }
  /** Away into the dark, on the side it is already on. */
  away(E, p, sp, out) { out.copy(p).sub(E.cam).setY(0); if (out.z * p.z < 0) out.z *= -.3; out.normalize().multiplyScalar(sp); out.y = -.1 * sp; return out; }
  dispose() { for (const c of this.mates || []) c.dispose(); this.mates = null; for (const m of this.all) { m.dispose?.(); if (m.mesh) { m.mesh.removeFromParent(); this.life.retire(m.mesh.material); } } this.all = []; }
}
export { drift };
