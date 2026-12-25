// The humpback as an animal: flippers that are never still, banked turns, a look at the boat, and its visits above and under water.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, lerp, sstep } from './geo.js';
import { Cetacean, KIND } from './cetacean.js';
import { WhaleVisit } from './pod.js';
import { SHOWER, ROPE } from './wet.js';
import { damp, drift, wrap } from './swim.js';

const u = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
export class Humpback extends Cetacean {
  constructor(shared, o) {
    super(shared, 'humpback', o); const B = this.body, r = this.r; Object.assign(B, { bank: 8, early: 1, rollK: 1.3, rollD: 2.1, maxRoll: .8, drag: .28, rigid: .4 }); this.G = this.U.uG.value; this.calf = B.len < 8.5;
    this.fl = [0, 1].map(() => ({ t: r() * 3, tw: 0, ar: 0, sw: 0, x1: 0, z1: 0 })); this.show = 0; this.strong = 0; this.wasGl = false;
  }
  /** Beat rate and sweep by pace, after tagged animals: .25 strokes a second at 2.6 m/s for 12.5 m, slower for the longer, and a Strouhal number near .24. Runs of two to six strokes, glides of 3 to 10 s; the stroke after a glide is a large one. */
  gait(dt, hurry) {
    const B = this.body, L = B.len, U = clamp(B.wantV, .5, 5), f = (.06 + .073 * U) * Math.pow(12.5 / L, .55) * (this.calf ? 2.4 : 1), sweep = clamp(.21 * U / f / (.2 * L), .5, 1.2); B.stride = U / (f * L); this.f0 = f; let g = super.gait(dt, hurry || this.strong > 0);
    if (this.wasGl && !this.gl) this.first = 1 / f; this.wasGl = this.gl; this.first = Math.max(0, (this.first || 0) - dt); this.strong = Math.max(0, this.strong - dt * f); B.tailUp = damp(B.tailUp, this.gl && !hurry && !this.away ? -.05 : B.tailUp * .9, 1, dt); return g * sweep * (this.first > 0 ? 1.14 : 1) * (this.strong > 0 ? 1.2 : 1);
  }
  /** Flippers trim, each for itself: a correction every few seconds, the twist first, the arm half a second later, the outer third last. They lead a turn (the inner one drops and twists), open like wings when slow, and the upper one stands up when the whale lies on its side to look. */
  fins(dt, E) {
    const B = this.body, K = this.K, r = this.r, t = this.t += dt, L = B.len; B.maxRoll = damp(B.maxRoll, E && B.pos.y > E.level - .3 * L ? .18 : .8, 1, dt); /* near the surface, where it breathes, it lies level */ const U = B.v, slow = 1 - sstep(.35 * K.cruise, .95 * K.cruise, U), fast = sstep(1.25 * K.cruise, 2.2 * K.cruise, U), top = Math.max(.03, Math.max(U, .5) / (B.turn * L)), turn = clamp(B.wantRate / top, -1, 1), climb = clamp((B.wantPitch - B.pitch) * 1.2 + B.pitchRate * 1.5, -1, 1), ts = B.tailSpeed(), lie = sstep(.5, 1.1, Math.abs(B.roll)), upper = -Math.sign(B.roll);
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, f = this.F[i], g = this.G[i], q = this.fl[i], inner = turn * -sd, sail = sd === upper ? lie : 0; q.t -= dt; if (q.t < 0) { q.t = 2 + 3 * r(); q.tw = (r() < .5 ? -1 : 1) * lerp(.08, .24, r()); q.ar = clamp(q.ar * .3 + (r() - .5) * .34, -.22, .22); q.sw = clamp(q.sw * .3 + (r() - .5) * .3, -.2, .2); }
      const tw = q.tw + .4 * climb - .34 * inner + .04 * drift(t * .5, i * 3 + this.seed), fx = q.ar + .2 * slow - .3 * Math.max(0, inner) + .12 * Math.max(0, -inner) + .65 * sail + .02 * ts + .04 * drift(t * .33, i * 5 + this.seed + 1), sw = q.sw - .6 * slow + .2 * fast - .2 * Math.abs(turn) - .45 * sail + .04 * drift(t * .27, i * 7 + this.seed + 2);
      const y0 = f.y, x0 = f.x, z0 = f.z; f.y = damp(f.y, tw, 3.5, dt); q.x1 = damp(q.x1, fx, 2.2, dt); q.z1 = damp(q.z1, sw, 2.2, dt); f.x = damp(f.x, q.x1, 2.2, dt); f.z = damp(f.z, q.z1, 2.2, dt); const k = 1 / Math.max(dt, 1e-3);
      f.w = damp(f.w, .1 - 1.5 * (f.x - x0) * k, 3, dt); g.x = damp(g.x, .08 + .1 * Math.min(1.5, U / K.cruise) - 1.5 * (f.z - z0) * k, 3, dt); g.y = damp(g.y, -.9 * (f.y - y0) * k, 3, dt); }
    const T = this.U.uTip.value; T.z = damp(T.z, -ts * .03, 14, dt); T.x = -B.yawRate * .004;
    /* lolls a little; near the boat and under water it rolls onto its side so that one eye looks at whoever watches, and holds that for 5 to 15 s */
    let peek = 0; if (E) { a.copy(E.cam).sub(B.pos); const d = a.length(), below = B.pos.y < E.level - .2 * L; this.peekT = (this.peekT ?? 5 + r() * 10) - dt; if (this.peekT < 0) { this.peeking = !this.peeking; this.peekT = this.peeking ? 6 + r() * 9 : 14 + r() * 26; } if ((this.peeking || this.show > 0) && d < 60 && below) { const side = Math.sign(a.x * Math.sin(B.yaw) + a.z * Math.cos(B.yaw)) || 1, el = Math.atan2(Math.abs(a.y), Math.hypot(a.x, a.z)); this.peekA ??= clamp(1.05 + el * .8 + r() * .5, 1.05, 2.05); peek = -side * (a.y < -1 ? -1 : 1) * this.peekA; } else this.peekA = null; } this.show = Math.max(0, this.show - dt);
    B.spin = damp(B.spin, peek + K.loll * (drift(t * .09, this.seed + 2) + .5 * drift(t * .31, this.seed + 5)), peek ? .5 : .35, dt);
  }
}

/** Humpbacks. On the surface: seen from afar, bushy blows, the back rolling through one place, and at the end the arched back and the flukes. Under water, by a silent boat: comes up from behind, passes close, lies on its side to look, circles or hangs, and leaves with a few strong strokes. */
export class HumpbackVisit extends WhaleVisit {
  animal(o) { return new Humpback(this.life.shared, { detail: this.life.detail, life: this.life, ...o }); }
  begin(E) {
    if (E.under) this.as = 'humpbackBelow'; const r = this.r, k = r(); if (this.o.count == null && !this.o.still) { this.o.count = k < .62 ? 1 : 2; if (k > .86) this.o.calf = true; } super.begin(E); const A = this.all[0], Lm = A.body.len;
    this.all.forEach((S, i) => { if (!i) return; if (S.calf) S.slot.set(-.1 * Lm, .17 * Lm, (r() < .5 ? -1 : 1) * .3 * Lm); else S.slot.set(-lerp(.4, 1.2, r()) * Lm, -(.5 + r()) * 3, (r() < .5 ? -1 : 1) * lerp(1, 2, r()) * Lm); if (S.calf) S.gap *= .45; });
    if (this.under && !this.o.still) { /* from behind and below, a little faster than the boat */ const side = this.side, H = E.hull, D = this.D = H.R + lerp(9, 15, r()), x = clamp(E.cam.x, -H.h, H.h) - (this.o.soon ? 34 : 60), y = Math.min(E.cam.y - lerp(3, 9, r()), E.level - Lm * .5); this.all.forEach((S, i) => { const c = i ? S.slot : u.set(0, 0, 0); S.body.place(x + c.x, y + (i ? c.y : 0), side * (D + 7) + (i ? c.z : 0), 0, E.flow + 1.3); }); A.act = 'come'; A.actT = 0; this.stay = this.o.stay ?? 90 + r() * 60; }
  }
  /** The one that leads, under water: where it wants to go now, as seen from the boat. */
  lead(S, E, dt) {
    const B = S.body, p = B.pos, L = B.len, r = this.r, H = E.hull, side = this.side, flow = E.flow, cx = clamp(E.cam.x, -H.h, H.h), yLook = clamp(E.cam.y - 1 + 2 * drift(S.t * .05, S.seed), E.level - 40, E.level - L * .3 - 1); S.actT += dt; let v = 1.3, yT = yLook; S.away = false; S.peeking = false; S.peekT = 30;
    if (S.act === 'come') { u.set(cx + 6 - p.x, 0, side * this.D - p.z); const g = Math.hypot(u.x, u.z) || 1; u.multiplyScalar(1.3 / g); if (p.x > cx - .45 * L) { S.act = 'look'; S.actT = 0; S.hold = 9 + r() * 6; S.show = S.hold; } }
    else if (S.act === 'look') { v = .3; u.set(.3, 0, clamp((side * this.D - p.z) * .1, -.3, .3)); S.show = Math.max(S.show, .5); if (S.actT > S.hold) { S.act = flow < .45 ? 'circle' : 'drift'; S.actT = 0; S.turned = 0; S.rc = lerp(1.5, 2.2, r()) * L; S.show = 0; } }
    else if (S.act === 'circle') { /* once round, away from the boat, and back to where it was */ S.turned += Math.abs(B.yawRate) * dt; v = 1.6; u.set(Math.cos(B.yaw), 0, -Math.sin(B.yaw)).multiplyScalar(v); B.wantYaw = B.yaw - side * (v / S.rc) / .4 * (1 + .2 * drift(S.t * .13, S.seed + 31)); yT = yLook - 2 + 2.5 * drift(S.t * .06, S.seed + 33); if (S.turned > 5.9 || S.actT > 110) { S.act = 'hang'; S.actT = 0; S.hold = 20 + r() * 25; S.show = 8; } }
    else if (S.act === 'hang') { v = .12; u.set(.12 * Math.cos(B.yaw), 0, clamp((side * (this.D - 2) - p.z) * .05, -.15, .15)); yT = yLook + 1.5; B.beat = 0; if (S.actT > S.hold) { S.act = 'leave'; S.actT = 0; } }
    else if (S.act === 'drift') { /* the boat is under way: it falls back a little, comes up and closer, looks again */ v = S.actT < 9 || S.actT > 24 && S.actT < 32 ? -.5 : .45; u.set(v, 0, clamp((side * (this.D - 3) - p.z) * .12, -.4, .4)); yT = yLook + 2; if (S.actT > 12 && S.actT < 13 || S.actT > 36 && S.actT < 37) S.show = 9; if (S.actT > 58 || this.age > this.stay) { S.act = 'leave'; S.actT = 0; } }
    else { if (S.actT < dt * 1.5) S.strong = 4; this.leaving = true; S.away = true; v = 2.2; u.set(1.5, 0, side * 1.6).setLength(v); yT = p.y - 8; }
    if (this.age > this.stay + 40 && S.act !== 'leave') { S.act = 'leave'; S.actT = 0; }
    u.y = clamp((yT - p.y) * .1, -.4, .4); /* never through the plating: the nearest of snout, middle and flukes decides */ let near = p, dn = H.dist(p); for (const q of [.02, .95]) { S.point(q, 0, a); const d = H.dist(a); if (d < dn) { dn = d; near = b.copy(a); } } H.avoid(near, u, L * .35 + 5); u.x += flow; if (S.act !== 'circle') B.aim(u, clamp(u.length(), .1, 4)); else { B.wantV = v + flow * Math.cos(B.yaw); B.wantPitch = clamp(u.y * .3, -.3, .3); if (dn < L * .35 + 5) B.aim(u, clamp(u.length(), .5, 4)); }
    if (S.act === 'hang') B.wantV = Math.max(.1, flow); if (!S.away) B.wantPitch = clamp(B.wantPitch, -.22, S.act === 'come' ? .3 : .16);
  }
  /** The flukes come up full of water: it runs off the trailing edge in sheets that thin to ropes and then to drops; where they go down a ring of foam is left. */
  pour(S, E, dt) {
    const W = E.wet, B = S.body, L = B.len; if (!W || !S.over) { S.wetF = 0; S.downF = false; return; } B.pose(); S.point(.985, 0, a); const up = a.y - E.surf(a.x, a.z); if (up > .01 * L) { if (!S.wetF) S.wetF = 1e-3; S.wetF += dt; S.wasUp = true; } else if (S.wasUp && !S.downF && up < -.01 * L) { S.downF = true; W.foam(a.x, a.z, .1 * L, .34 * L, 26, { ring: 1, quick: .5 }); W.foam(a.x, a.z, .03 * L, .2 * L, 14, { quick: .6 }); } if (!(S.wetF > 0) || up < 0) return;
    const k = Math.exp(-S.wetF / 2.2), sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), R = Math.random; S.point(.94, 0, b); const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, n = Math.round((34 * k + 3) * dt * 30);
    for (let i = 0; i < n; i++) { const q = (R() * 2 - 1) * .162 * L, e = R() * .06 * L / Math.hypot(dx, dy, dz) * .05 * L, x = a.x + sy * q + dx * e, y = a.y + dy * e - .02, z = a.z + cy * q + dz * e, sheet = R() < k; W.drop(sheet ? ROPE : SHOWER, x, y, z, B.vel.x * .5 + (R() - .5) * .3, B.vel.y * .3 - .3 - R() * .5, B.vel.z * .5 + (R() - .5) * .3, sheet ? .1 + .14 * R() : .035 + .05 * R(), sheet ? .75 : .8, .5 + .6 * R()); }
  }
  step(dt, E) {
    if (!this.under || this.o.still) { super.step(dt, E); if (!this.under) for (const S of this.all) this.pour(S, E, dt); return; } const A = this.all[0], flow = E.flow; let far = true;
    this.all.forEach((S, i) => { const B = S.body, p = B.pos, L = B.len; B.pose(); /* laid out here too: out of the picture nobody else does it */ B.nod = .7; B.stiff = 1; B.lag = 1; B.beat = S.gait(dt, B.v < B.wantV * .6);
      if (i) { const q = A.body, c = Math.cos(q.yaw), s = Math.sin(q.yaw); a.set(q.pos.x + c * S.slot.x + s * S.slot.z, q.pos.y + S.slot.y, q.pos.z - s * S.slot.x + c * S.slot.z).sub(p); const g = a.length(); u.set(c * q.v, 0, -s * q.v).addScaledVector(a, Math.min(1, .12 * g) / (g || 1)); u.y = clamp(a.y * .15, -.5, .5); E.hull.avoid(p, u, L * .5 + 4); B.aim(u, clamp(u.length(), .3, q.v + 1.2)); if (A.show > 0 && !S.calf) S.show = Math.max(S.show, .2); }
      else this.lead(S, E, dt);
      B.wantYaw += .05 * drift(S.t * .11, S.seed + 12); p.add(E.sway(p, a, dt)); B.bendX = damp(B.bendX, .04 * drift(S.t * .2, S.seed), .9, dt); B.step(dt, flow); S.fins(dt, E); if (p.distanceTo(E.cam) < 100 || !this.leaving) far = false; });
    if (far || this.age > 420) this.gone = true;
  }
}
export { KIND, wrap };
