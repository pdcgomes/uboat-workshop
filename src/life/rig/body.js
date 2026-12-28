// The skeleton (rig.js) in the sea itself: one body with the same face as Swimmer (swim.js), so that skin, breath, white water, camera and sound read it as they read the others, but carried by a Rig.
// Nothing here or in the visit sets a joint, a place or a speed: the visit only wishes (wish.js), and what the animal then does comes out of its muscles and the water.
// The skeleton swims in a piece of water that stands still for it. That piece goes past the boat with the stream and is carried about by the swell; so the stream is never felt as a current, and the animal rides
// a long sea as the water round it does. x, z of the water piece are turned by `a` and set off by `at`; heights by at.y.
import * as THREE from '../../../vendor/three.module.min.js';
import { Rig, KINDS, STEP } from './rig.js';
import { clamp, lerp, sstep } from '../geo.js';

/** Which kinds are carried by their skeleton in the main scene. The one place to switch a kind over or back. */
export const SKELETON = { humpback: true, finWhale: false, /* its flukes still come out in ordinary breaths */ pilotWhale: false, spermWhale: false };
/** ?bones=0: all of them as they were before, for comparison and as a way out. */
export const BONES = typeof location === 'undefined' || new URLSearchParams(location.search).get('bones') !== '0';
/** Whether an animal of this kind is to have its skeleton here. life.bones, where given, goes before the page's own switch. */
export const boned = (name, life) => !!SKELETON[name] && (life?.bones ?? BONES);

const N = 20, M = 9, HALF = .7, COM = .4, sw = new THREE.Vector3(), q = new THREE.Vector3();
export class Bones {
  constructor(name, { len, seed = 1, vary = 1 }) {
    this.name = name; this.len = len; this.seed = seed; this.K = KINDS[name]; this.com = COM; this.vertical = true; this.turn = this.K.turn.radius; this.k = this.K.beat.k; this.stride = this.K.beat.v / (this.K.beat.hz * this.K.len); this.wave = s => .02 + .08 * s * s; this.usual = this.K.beat.v * vary; /* the pace it likes, m/s */
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.yaw = this.pitch = this.roll = 0; this.v = this.wantV = this.usual; this.yawRate = this.pitchRate = this.rollRate = this.wantYaw = this.wantPitch = this.wantRate = 0; this.phase = this.amp = this.freq = 0; this.beat = 1; this.spin = this.bendX = 0; this.P = new Float32Array(N * 4).fill(1); this.Q = new Float32Array(N * 4); this.rig = null; this.hold = null; /* the course it keeps through a leap */
    this.a = 0; this.c = 1; this.s = 0; this.at = new THREE.Vector3(); this.wet = 1; this.warm = 0; this.h0 = new Float64Array(M); this.h1 = new Float64Array(M); this.fresh = true; this.T0 = 0; this.T1 = 1; this.rx = this.rz = 0; this.hx = 1; this.hz = 0;
    this.sea = (x, z, t) => { /* the sea over the body: read off once a frame at nine places along it, and between two frames in even steps */ const g = clamp((((this.rx - x) * this.hx + (this.rz - z) * this.hz) / this.len + HALF) / (2 * HALF), 0, 1) * (M - 1), i = Math.min(M - 2, g | 0), f = g - i, k = clamp((t + STEP - this.T0) / (this.T1 - this.T0), 0, 1), A = this.h0, B = this.h1, a = A[i] + (A[i + 1] - A[i]) * f; return a + (B[i] + (B[i + 1] - B[i]) * f - a) * k; };
  }
  /** Set at a place, where nobody looks: a new skeleton that already has its way on. warm: seconds of swimming it is run in for (step). */
  place(x, y, z, yaw = 0) { const L = this.len; if (!this.rig || this.rig.t > 0) this.rig = new Rig(this.name, { seed: this.seed, len: L, at: [COM * L, 0, 0], sea: this.sea }); this.a = yaw; this.c = Math.cos(yaw); this.s = Math.sin(yaw); this.at.set(x, y, z); this.wantYaw = yaw; this.warm = 5; this.fresh = true; this.lay(); return this; }
  /** Turned about the vertical by a with all it keeps in the water (between the world's axes and the boat's). */
  swing(a) { const c = Math.cos(a), s = Math.sin(a); for (const p of [this.at, this.vel]) { const x = p.x; p.x = x * c + p.z * s; p.z = -x * s + p.z * c; } this.a += a; this.c = Math.cos(this.a); this.s = Math.sin(this.a); this.wantYaw += a; if (this.hold != null) this.hold += a; this.lay(); }
  /** Carried along by the water. */
  shift(dx, dz, dy = 0) { this.at.x += dx; this.at.z += dz; this.at.y += dy; const P = this.P; for (let o = 0; o < N * 4; o += 4) { P[o] += dx; P[o + 1] += dy; P[o + 2] += dz; } this.pos.x += dx; this.pos.y += dy; this.pos.z += dz; }
  /** Once a step. E: the surroundings (life.js). The wishes (rig.wish) have been set before. */
  step(dt, E) {
    const R = this.rig, L = this.len, at = this.at, c = this.c, s = this.s, P = this.P, d = E.level - this.pos.y;
    at.x -= E.flow * dt; /* the stream takes the whole piece of water along */
    { /* the swell carries it as it carries the water, over the length of the body in the mean, and the less the more of it is in the air. What it had of that way it keeps when it comes out of the water */ let x = 0, y = 0, z = 0; if (d < 24.5) for (const j of [2, 8, 14]) { q.set(P[j * 4], P[j * 4 + 1], P[j * 4 + 2]); E.sway(q, sw, dt); x += sw.x / 3; y += sw.y / 3; z += sw.z / 3; } const f = 1 - sstep(14, 24, d), w = 1 - R.dry, k = dt > 0 ? (this.wet - w) * f / dt : 0; at.x += x * w * f; at.y += y * w * f; at.z += z * w * f; this.wet = w; if (k) { const V = R.V0, ux = x * k, uz = z * k; V[0] += ux * c - uz * s; V[1] += y * k; V[2] += ux * s + uz * c; } }
    { /* the sea along the body, now; deep down it is the level that counts, not the waves */ const top = E.level - Math.max(P[1], P[29], P[53], P[77]), f = 1 - sstep(14, 26, top), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), A = this.h0, B = this.h1, ry = this.yaw - this.a, px = this.pos.x - E.flow * dt, pz = this.pos.z; A.set(B); for (let i = 0; i < M; i++) { const o = (i / (M - 1) * 2 - 1) * HALF * L; B[i] = (f > 0 ? lerp(E.level, E.surf(px - cy * o, pz + sy * o), f) : E.level) - at.y; } if (this.fresh) { A.set(B); this.fresh = false; } this.hx = Math.cos(ry); this.hz = -Math.sin(ry); const ax = this.pos.x - at.x - E.flow * dt, az = pz - at.z; this.rx = ax * c - az * s; this.rz = ax * s + az * c; }
    this.T0 = R.t + R.acc; this.T1 = this.T0 + Math.min(dt, .1); R.step(dt);
    if (this.warm > 0) { /* run in: before it can be seen it swims three times as fast by the clock, on the spot, so that beat and trim have settled; a little in every frame, never one long one */ for (let i = 0; i < 2 && this.warm > 0; i++) { const x = R.com[0], y = R.com[1], z = R.com[2]; R.step(Math.min(dt, .034)); this.warm -= Math.min(dt, .034); const dx = R.com[0] - x, dz = R.com[2] - z; at.x -= dx * c + dz * s; at.z -= -dx * s + dz * c; at.y -= R.com[1] - y; for (let k = 0; k < M; k++) this.h0[k] = this.h1[k] += R.com[1] - y; } }
    const y0 = this.pitch; this.lay(); const V = R.vcom; this.v = R.v; this.vel.set(V[0] * c + V[2] * s - E.flow, V[1], -V[0] * s + V[2] * c); this.phase = R.psi; this.amp = R.R; this.freq = R.hz; this.yawRate = R.yw; this.pitchRate += ((this.pitch - y0) / Math.max(dt, 1e-3) - this.pitchRate) * Math.min(1, 4 * dt);
  }
  /** Joints, frames and course from the skeleton's water into the sea's axes. */
  lay() {
    const R = this.rig, P = this.P, Q = this.Q, A = R.P, B = R.Qj, c = this.c, s = this.s, a = this.at, y = Math.sin(this.a / 2), w = Math.cos(this.a / 2); for (let o = 0; o < N * 4; o += 4) { const x = A[o], z = A[o + 2], bx = B[o], by = B[o + 1], bz = B[o + 2], bw = B[o + 3]; P[o] = x * c + z * s + a.x; P[o + 1] = A[o + 1] + a.y; P[o + 2] = -x * s + z * c + a.z; Q[o] = w * bx + y * bz; Q[o + 1] = w * by + y * bw; Q[o + 2] = w * bz - y * bx; Q[o + 3] = w * bw - y * by; if (o && Q[o] * Q[o - 4] + Q[o + 1] * Q[o - 3] + Q[o + 2] * Q[o - 2] + Q[o + 3] * Q[o - 1] < 0) for (let k = 0; k < 4; k++) Q[o + k] *= -1; }
    const g = COM * (N - 1), i = (g | 0) * 4, f = g - (g | 0); this.pos.set(lerp(P[i], P[i + 4], f), lerp(P[i + 1], P[i + 5], f), lerp(P[i + 2], P[i + 6], f));
    /* its course: the way the chest points; standing on its head, or past that, the way its back faces, so that the course does not turn about as it goes over */ const D = R.face, ey = D[1], k = sstep(.97, .995, Math.abs(ey)), hx = lerp(D[0], D[0] * D[4] - D[3] * ey, k), hz = lerp(D[2], D[2] * D[4] - D[5] * ey, k); if (hx * hx + hz * hz > 1e-6) this.yaw = Math.atan2(-hz, hx) + this.a; this.pitch = R.pitch; this.roll = R.roll * (1 - k);
  }
  /** The way and pace it is to take, as a wish (will.js makes a turn, a depth and a pace of it). */
  aim(d, v) { const h = Math.hypot(d.x, d.z); if (h > 1e-4) this.wantYaw = Math.atan2(-d.z, d.x); this.wantPitch = Math.atan2(d.y, h); if (v != null) this.wantV = v; }
  pose() {} // the joints are laid out with every step
  /** Speed of the flukes across the way, in units of a full stroke. */
  tailSpeed() { return -Math.cos(6.2832 * this.k - this.phase) * this.amp; }
  /** Flippers and flukes as the skin takes them. S: the animal that wears this body. */
  dress(S, dt) { S.t += dt; const R = this.rig; S.F[0].fromArray(R.F, 0); S.F[1].fromArray(R.F, 4); S.U.uTip.value.fromArray(R.T); S.K.live?.(S, dt); }
}
