// How swimmers move: a body that turns, banks, beats and glides, and a spine that follows the path of the head while waves of bending run down it.
import * as THREE from '../../vendor/three.module.min.js';
import { JOINTS } from './skin.js';
import { clamp, lerp, sstep } from './geo.js';

const TAU = Math.PI * 2, N = JOINTS;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => a - TAU * Math.round(a / TAU);
/** Slow wandering value in -1..1 that never repeats in practice. */
export const drift = (t, seed) => (Math.sin(t + seed * 7.13) + Math.sin(t * .618 + seed * 3.7) + Math.sin(t * .2718 + seed * 1.9)) / 3 * 1.25;
/** Unit direction for a heading (turning left is positive) and a climb angle. */
export const heading = (yaw, pitch, o = new THREE.Vector3()) => o.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), -Math.cos(pitch) * Math.sin(yaw));
const quat = (y, p, r, a, o) => { const cy = Math.cos(y / 2), sy = Math.sin(y / 2), cp = Math.cos(p / 2), sp = Math.sin(p / 2), cr = Math.cos(r / 2), sr = Math.sin(r / 2), ax = sy * sp, ay = sy * cp, az = cy * sp, aw = cy * cp; /* qy*qz */ a[o] = ax * cr + aw * sr; a[o + 1] = ay * cr + az * sr; a[o + 2] = az * cr - ay * sr; a[o + 3] = aw * cr - ax * sr; };

export class Swimmer {
  /** len m; wave(s): half the sweep at s as a share of the length; k: bends per body length; stride: body lengths per beat;
   *  vertical: flukes instead of a fish tail; com: place the body turns about; turn: tightest radius in body lengths; soft: seconds to change a turn;
   *  rigid: share of the length, from the snout, that does not bend;
 *  early: 1 lets the bank lead a turn (rollK, rollD: how briskly it rolls);
 *  nod: how much quicker or slower than sideways it turns up and down; stiff: above 1 the body tips over as one instead of following its head */
  constructor(o) { Object.assign(this, { len: 2, wave: s => .1 * s * s, k: 1, stride: .65, vertical: false, com: .36, turn: 1.2, soft: .6, bank: .8, drag: .35, push: 1.1, maxRoll: 1.1, rollK: 6, rollD: 4.4, early: 0, vary: 0, feather: 0, quick: 1, rnd: Math.random }, o); this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.roll = 0; this.rollRate = 0; this.yawRate = 0; this.pitchRate = 0; this.v = 0; this.phase = 0; this.amp = 0; this.beat = 1; this.freq = 0; this.hy = new Float64Array(N); this.hp = new Float64Array(N); this.hr = new Float64Array(N); this.P = new Float32Array(N * 4).fill(1); this.Q = new Float32Array(N * 4); this.wantYaw = 0; this.wantRate = 0; this.wantPitch = 0; this.wantV = 1; this.spin = 0; this.girth = null; this.bendX = 0; this.carry = 0; this.nod = .7; this.stiff = 1; this.lag = 1; this.tilt = 0; /* own life: gA, gR size and rate of the stroke now under way; tailUp, headUp, neck: bends laid over the stroke (radians at the end of the body) */ this.gA = this.gR = this.tA = this.tR = 1; this.beatN = 0; this.tailUp = 0; this.headUp = 0; this.neck = 0; this.follow = .5; this.rigid ??= 0; /* slowest pace, in lengths a second, at which a change of heading runs down the body */ }
  place(x, y, z, yaw = 0, v = 1) { this.pos.set(x, y, z); this.yaw = this.wantYaw = yaw; this.pitch = 0; this.v = this.wantV = v; this.hy.fill(yaw); this.hp.fill(0); this.hr.fill(0); return this; }
  /** Aim along a direction given in the water's frame. */
  aim(d, v) { const h = Math.hypot(d.x, d.z); if (h > 1e-4) this.wantYaw = Math.atan2(-d.z, d.x); this.wantPitch = Math.atan2(d.y, h); if (v != null) this.wantV = v; }
  /** beat: 0 glide .. 1 steady strokes. flow: speed of the water past the boat. free: no steering (in the air). */
  step(dt, flow = 0, free = false) {
    const L = this.len, v = Math.max(this.v, .25 * L * .3);
    if (!free) { const top = Math.min(v / (this.turn * L), 2.2), ky = 1.6, ey = wrap(this.wantYaw - this.yaw), ep = wrap(this.wantPitch - this.pitch); let wr = this.wantRate = clamp(ey * ky * (this.early ? .25 : 1), -top, top); this.lean = lerp(.14, this.maxRoll, sstep(.087, .3, Math.abs(ey))); /* a small error of course is steered out nearly level, only a real turn is banked */ if (this.early) { /* a turn is flown: the body rolls first and the heading follows the bank */ const need = clamp(-wr * Math.min(v, 3 * L) * this.bank, -this.lean, this.lean); if (Math.abs(need) > .04) wr *= clamp(.15 + .85 * (this.roll - this.spin) / need, .15, 1); } this.yawRate = damp(this.yawRate, wr, 1 / this.soft, dt); this.pitchRate = damp(this.pitchRate, clamp(ep * ky, -top * this.nod, top * this.nod), 1 / (this.soft * this.lag), dt); this.yaw += this.yawRate * dt; this.pitch += this.pitchRate * dt;
      const f = this.wantV / (this.stride * L); this.freq = damp(this.freq, f * lerp(.35, 1, this.beat), 2.5, dt); this.amp = damp(this.amp, this.beat * (1 + clamp((this.wantV - this.v) / (this.wantV + .3), -.4, .5)), (this.beat > this.amp ? 2.2 : 1.3) * this.quick, dt); const drive = this.stride * L * this.freq; if (this.carry > 0) this.v += (this.wantV - this.v) * this.carry * dt; else this.v += ((this.coast && drive < this.v ? Math.min(0, this.wantV - this.v) * .4 : drive - this.v) * this.push * Math.min(1, this.amp) - (1 - Math.min(1, this.amp)) * this.drag * this.v * this.v / L) * dt; /* coast: a glide is slowed by the water alone */ if (this.beat > .5 && this.v < .1) this.v += dt * .2; }
    const mr = this.early ? Math.min(this.maxRoll, this.lean ?? 9) : this.maxRoll, bank = clamp(-(this.early ? this.wantRate : this.yawRate) * Math.min(v, 3 * L) * this.bank, -mr, mr) + this.spin; this.rollRate += ((bank - this.roll) * this.rollK - this.rollRate * this.rollD) * dt; this.roll += this.rollRate * dt;
    if (this.vary) { /* no two strokes alike: each beat gets a size and a rate of its own */ const n = Math.floor(this.phase / TAU); if (n !== this.beatN) { this.beatN = n; const r = this.rnd; this.tA = 1 + this.vary * (r() + r() - 1) * .24; this.tR = 1 + this.vary * (r() + r() - 1) * .16; } const k = 1 - Math.exp(-dt * Math.max(this.freq, .04) * 5); this.gA += (this.tA - this.gA) * k; this.gR += (this.tR - this.gR) * k; } this.phase += TAU * this.freq * this.gR * dt; heading(this.yaw, this.pitch, this.vel).multiplyScalar(this.v); this.vel.x -= flow; if (!free) this.pos.addScaledVector(this.vel, dt);
    const lead = this.com * L / v, a = 1 - Math.exp(-dt * Math.max(v, this.follow * L) * (N - 1) / L); this.hy[0] = this.yaw + clamp(this.yawRate * lead, -.45, .45); this.hp[0] = this.pitch + clamp(this.pitchRate * lead, -.35, .35); this.hr[0] = this.roll; for (let j = N - 1; j > 0; j--) { this.hy[j] += (this.hy[j - 1] - this.hy[j]) * a; this.hp[j] += (this.hp[j - 1] - this.hp[j]) * Math.min(1, a * this.stiff); this.hr[j] += (this.hr[j - 1] - this.hr[j]) * Math.min(1, a * 1.5); }
  }
  /** A body thrown clear of the water: it can only fall. */
  fly(dt, flow) { this.pos.x += (Math.cos(this.yaw) * this.vh - flow) * dt; this.pos.z -= Math.sin(this.yaw) * this.vh * dt; this.pos.y += this.vy * dt - 4.905 * dt * dt; this.vy -= 9.81 * dt; const p = Math.atan2(this.vy, this.vh) + this.tilt; this.pitchRate = damp(this.pitchRate, (p - this.pitch) / dt, 12, dt); this.pitch = p; this.v = Math.hypot(this.vy, this.vh); this.yawRate *= 1 - dt; this.amp = damp(this.amp, .25, 3, dt); this.step(dt, flow, true); }
  launch() { this.vh = this.v * Math.cos(this.pitch); this.vy = this.v * Math.sin(this.pitch); }
  /** Lays the joints out. The wave is put in as bending, so the body keeps its length however hard it swims. */
  pose() {
    const L = this.len, ds = 1 / (N - 1), K = TAU * this.k, W = this.wave, P = this.P, Q = this.Q, A = this.amp * this.gA, fe = this.feather * A * K * W(1) * Math.cos(K - this.phase), tu = this.tailUp, hu = this.headUp, nk = this.neck, c = this.com * (N - 1), i0 = Math.floor(c), f = heading(0, 0, tmpF); let y0 = 0, p0 = 0;
    for (let j = 0; j < N; j++) { const s = j * ds, e = .01, g = K * s - this.phase, w = W(s), dw = (W(s + e) - W(Math.max(0, s - e))) / (s < e ? e + s : 2 * e), al = Math.asin(clamp(A * (dw * Math.sin(g) + K * w * Math.cos(g)), -.85, .85)); const fj = s > .86 ? fe * sstep(.86, 1, s) : 0, hd = s < .4 ? sstep(.4, 0, s) : 0; ay[j] = this.hy[j] + (this.vertical ? 0 : al + fj) + nk * hd; ap[j] = this.hp[j] - (this.vertical ? al + fj : 0) + this.bendX * (s - this.com) * 2 + (tu && s > .5 ? -tu * sstep(.5, 1, s) : 0) + hu * hd; }
    const jr = this.rigid ? Math.round(this.rigid * (N - 1)) : 0; if (jr) { /* head and chest are one piece: the front pitches and turns as a whole, bending begins behind it */ let my = 0, mp = 0; for (let j = 0; j <= jr; j++) { my += ay[j]; mp += ap[j]; } my /= jr + 1; mp /= jr + 1; for (let j = 0; j <= jr; j++) { ay[j] = my; ap[j] = mp; } ay[jr + 1] = (my + ay[jr + 1]) / 2; ap[jr + 1] = (mp + ap[jr + 1]) / 2; if (nk || hu) for (let j = 0; j <= jr; j++) { const hd = sstep(this.rigid, 0, j * ds) * .3; ay[j] += nk * hd; ap[j] += hu * hd; } }
    let x = 0, y = 0, z = 0; X[0] = Y[0] = Z[0] = 0; for (let j = 1; j < N; j++) { heading((ay[j] + ay[j - 1]) / 2, (ap[j] + ap[j - 1]) / 2, f); x -= f.x * L * ds; y -= f.y * L * ds; z -= f.z * L * ds; X[j] = x; Y[j] = y; Z[j] = z; }
    const t = c - i0, cx = lerp(X[i0], X[i0 + 1], t), cy = lerp(Y[i0], Y[i0 + 1], t), cz = lerp(Z[i0], Z[i0 + 1], t), side = A * W(this.com) * Math.sin(K * this.com - this.phase) * L, ox = this.vertical ? 0 : side * Math.sin(this.yaw), oz = this.vertical ? 0 : side * Math.cos(this.yaw), oy = this.vertical ? side : 0;
    for (let j = 0; j < N; j++) { const o = j * 4; P[o] = this.pos.x + X[j] - cx + ox; P[o + 1] = this.pos.y + Y[j] - cy + oy; P[o + 2] = this.pos.z + Z[j] - cz + oz; P[o + 3] = this.girth ? this.girth(j * ds) : 1; quat(ay[j], ap[j], this.hr[j < jr ? jr >> 1 : j], Q, o); if (j && Q[o] * Q[o - 4] + Q[o + 1] * Q[o - 3] + Q[o + 2] * Q[o - 2] + Q[o + 3] * Q[o - 1] < 0) for (let q = 0; q < 4; q++) Q[o + q] *= -1; }
  }
  /** Speed of the tail across the path, in units of its sweep: drives how the tail blade bends behind the stroke. */
  tailSpeed() { return -Math.cos(TAU * this.k - this.phase) * this.amp * this.gA; }
}
const ay = new Float64Array(N), ap = new Float64Array(N), X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N), tmpF = new THREE.Vector3();

/** The hull as a rounded bar, for steering round it and for its shadow. */
export class Hull {
  constructor() { this.set(76, 3.5); }
  set(L, R) { this.h = L / 2; this.R = R; }
  girth(x) { return this.R * (1 - .75 * Math.pow(Math.min(1, Math.abs(x) / this.h), 3)); }
  /** Distance to the plating; n gets the way out. The tower counts as part of the boat. */
  dist(p, n) { const x = clamp(p.x, -this.h, this.h), dy = p.y > 0 ? Math.max(0, p.y - (Math.abs(p.x) < 6 ? 6 : 2.5)) : p.y * .8, dx = p.x - x, d = Math.hypot(dx, dy, p.z) || 1e-3; n?.set(dx / d, dy / d, p.z / d); return d - this.girth(x); }
  /** Bends a wished-for velocity (as seen from the boat) so that it slides round the hull. */
  avoid(p, vel, room) { const d = this.dist(p, nn); if (d > room) return vel; const k = sstep(room, room * .15, d), into = vel.dot(nn), sp = vel.length(); if (into < 0) vel.addScaledVector(nn, -into * k); return vel.addScaledVector(nn, sp * k * .8 + (d < 0 ? 1.5 : 0)); }
  /** 0..1: how much sun reaches p along l (towards the sun). */
  sun(p, l) { const a = l.y * l.y + l.z * l.z, b = -(p.y * l.y + p.z * l.z) / (a || 1); if (b <= 0) return 1; const x = p.x + l.x * b, r = Math.hypot(p.y + l.y * b, p.z + l.z * b); return Math.max(sstep(this.R * .7, this.R * 1.35, r), sstep(this.h - 1, this.h + 3, Math.abs(x))); }
}
const nn = new THREE.Vector3();
