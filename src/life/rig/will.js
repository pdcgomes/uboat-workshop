// What a visit asks of a whale that is carried by its skeleton: a pace, a turn, a depth, and when to breathe, to leap and to go down for long. Nothing here moves it: every line below ends in a wish (rig.wish) or
// reads what the animal is doing (rig.mode) so that breath, white water, camera and buttons find the marks they know: S.breath, S.left, S.dv, S.over, S.end, S.br, S.air, S.mode.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, lerp } from '../geo.js';
import { damp, wrap } from '../swim.js';
import { bladesOf } from '../blades.js';

const DEEP = 70 /* how far down it means to go when it leaves, m */, LEAP = { run: 0, dash: 0, rise: 1, air: 2, fall: 2, sink: 3 };
/** Seconds from now until it turns up for its next breath. rise: how long it takes from there to the blow; least: what it needs to come level again. Those that travel together come up in waves that run through the group from one side, each a little after its neighbour; a calf comes up between two as well. */
const LEAST = { humpback: 9, finWhale: 12 }, RISE = 6.5;
function next(V, S) {
  const r = V.r, H = V.H, n = V.all.length, first = !S.nth, least = first ? 3 : LEAST[V.name] ?? 6, rise = RISE * Math.sqrt(S.body.len / S.body.K.len); if (n < 2) { S.nth = 1; return first ? 3 + 3 * r() : Math.max(least, lerp(...H.gap, r()) - rise - 4.5); }
  if (S.rank == null) [...V.all].sort((a, b) => a.slot.z - b.slot.z).forEach((q, i) => q.rank = i); if (S.calf && !S.half && !first) { S.half = true; return least * lerp(1, 1.3, r()); } S.half = false;
  const W = V.tide ||= [{ t: V.age + rise + 1 + 3 * r(), dir: 1, step: 3 }]; for (let k = S.nth || 0; ; k++) { while (W.length <= k) W.push({ t: W[W.length - 1].t + lerp(...H.gap, r()), dir: r() < .5 ? 1 : -1, step: lerp(2, 4.5, r()) }); const o = W[k], at = o.t + (o.dir > 0 ? S.rank : n - 1 - S.rank) * o.step + 1.2 * r() - rise - V.age; if (at >= least - 6) { S.nth = k + 1; return Math.max(at, least); } }
}
const n = new THREE.Vector3(), up = new THREE.Vector3();
/** Seconds until the plating would be where it swims, if both went on as they do; 99 when they do not close. */
function near(E, B) { const H = E.hull, p = B.pos, v = B.vel, d = H.dist(p, n) - .5 * B.len, into = -(v.x - H.sx - H.yaw * p.z) * n.x - (v.z - H.sz + H.yaw * p.x) * n.z; return d < 0 ? 0 : into > .05 ? Math.min(99, d / into) : 99; }
/** Before the step: the wishes. top: it lives at the surface; otherwise it only passes by at the depth its course asks for (body.wantPitch, y). */
export function will(V, S, E, dt, y = null) {
  const B = S.body, R = B.rig, K = B.K, W = R.wish, L = B.len, H = V.H, m = R.mode, most = Math.max(R.v, .5 * K.beat.v) / (K.turn.radius * L); S.vs = damp(S.vs ?? H.v, clamp(E.flow * .62, H.v, H.top || H.v), .15, dt);
  W.speed = clamp(B.wantV * K.beat.v / H.v, .7 * K.beat.v, 1.4 * K.beat.v); let turn = clamp(wrap(B.wantYaw - B.yaw) * .16, -most, most);
  W.free = true; /* what it does by itself between two wishes is its own (rig.js, habits) */
  if (B.warm > 0) { W.act = 'cruise'; W.depth = E.level - B.pos.y; W.turn = 0; return; }
  W.hold = false; W.mind = null; if (y != null && K.rest && (S.act === 'look' || S.act === 'hang' || S.show > 0 && R.v < 1.4)) { /* it slows with its flippers out, hangs there, rolls on its side and holds one eye on whoever is there (show: seconds of that left); then it loses interest */
    const P = B.P, ex = E.cam.x - B.pos.x, ez = E.cam.z - B.pos.z, side = Math.sign(ex * Math.sin(B.yaw) + ez * Math.cos(B.yaw)) || 1, far = Math.hypot(ex, ez); W.act = 'rest'; W.hold = true; W.depth = Math.max(.35 * L, E.level - y); W.turn = 0; S.lean ??= 1 + .45 * V.r(); W.roll = S.show > 0 && far < 40 ? -side * (E.cam.y < B.pos.y - 1 ? -1 : 1) * S.lean : 0; const bl = bladesOf(R.BP, R.BQ, R.ang.length, K.flippers, L, B.at, B.c, B.s); W.mind = bl.map(b => clamp(1.6 - Math.hypot(b.tip[0] - E.cam.x, b.tip[1] - E.cam.y, b.tip[2] - E.cam.z) / 4, 0, 1)); return; }
  S.lean = null; if (y != null) { W.act = 'cruise'; W.depth = Math.max(.35 * L, E.level - y); W.turn = turn; return; }
  if (S.br) { W.act = 'leap'; W.zeal = S.br.zeal ?? 1; W.wait = 0; W.side = S.br.side; if (S.br.ph < 3) turn = m === '' || m === 'run' ? clamp(wrap(B.hold - B.yaw) * .16, -most, most) : 0; W.turn = turn; return; } /* on its run up and in the air it holds its course */
  if (W.act === 'leap' && m !== '') { W.act = 'cruise'; W.depth = Math.max(.35 * L, E.level - B.pos.y); W.turn = turn; return; } /* a leap that was given up: it levels out where it is, and breathes next */
  if (S.leaves) { W.act = 'cruise'; W.depth = DEEP; W.turn = turn; return; }
  if (E.level - B.pos.y > .5 * L && E.hull.dist(up.set(B.pos.x, 0, B.pos.z), n) < .8 * L) turn = clamp(wrap(Math.atan2(Math.sin(B.yaw) - 1.2 * n.z, Math.cos(B.yaw) + 1.2 * n.x) - B.yaw) * .16, -most, most); /* deep down and nearly under her it bears away from her side: what counts is where it will come up */
  { const t = near(E, B); if (t < 25) W.speed = 1.3 * K.beat.v; if (m === '' && (t < 26 /* a breath begun now would take ten of them */ || S.under && t < 40)) { /* the boat comes upon it faster than it can turn away: it goes down, under her keel, and comes up to breathe on the other side */ S.under = true; W.act = 'cruise'; W.depth = 17; W.turn = turn; return; } S.under = false; }
  if (m === '') { /* between two breaths it settles what comes next */
    const flukes = !!H.flukes && !S.noFlukes && !S.calf /* a calf goes down without showing its tail */ || !!K.flukesUp && !H.flukes, last = !V.o.stayUp && (S.askDive || S.left <= 1 || S.calf && V.all[0].end < 1e8); S.want ??= V.age + next(V, S); W.act = last && flukes ? 'flukes' : 'breathe'; if (last && (!flukes || R.nb >= 1) && S.end > 1e8) { S.end = 0; S.dv = { sw: flukes && !!H.flukes, s0: 0, pr: 0, amp: 0 }; } if (S.askDive) S.want = Math.min(S.want, V.age + Math.max(0, .7 * K.breath.every - R.bt)); W.gap = Math.max(1, R.bt + S.want - V.age);
  }
  if (W.act === 'flukes' && !(near(E, B) < 25)) W.speed = K.beat.v; /* to its long dive it goes at its own pace, not the boat's: the way it has on decides how high the tail comes */
  W.turn = m === 'sink' ? 0 : turn;
}
/** After the step: what it has done. */
export function felt(V, S, E, dt) {
  const B = S.body, R = B.rig, m = R.mode, was = S.m0 || ''; S.m0 = m; if (B.warm > 0) return;
  if (R.nb > (S.nb0 || 0)) { S.breath = .5 + Math.sqrt(B.len) * .28; if (!S.br) { S.left--; } } S.nb0 = R.nb;
  if (S.br) { const q = S.br; q.t += dt; q.age = (q.age || 0) + dt; const ph = m === '' ? q.ph : LEAP[m] ?? q.ph; if (ph !== q.ph) { q.ph = ph; q.t = 0; } S.air = q.ph === 2; if (!q.out && q.ph === 1 && B.P[1] > E.surf(B.P[0], B.P[2])) { q.out = true; V.broke?.(S, E, true); } if (q.ph === 2 && !q.fell && B.vel.y < 0 && B.P[29] < E.surf(B.P[28], B.P[30])) { q.fell = true; V.broke?.(S, E, false); } if (q.ph === 3 && m === '' || q.ph < 2 && q.age > 110 || q.ph === 0 && V.lane(S, E, B.hold, q.side, Math.min(15, q.age)) < 14 /* the boat has come in its way: it lets it be */) { S.br = null; B.hold = null; S.air = false; S.want = null; V.leapt?.(q); } return; }
  if (m === '' && was !== '') { S.want = null; if (S.end < 1e8 && (was === 'sink' || R.wish.act === 'breathe')) S.leaves = true; } /* the long dive is done with the tail over the top; one that keeps its flukes under just swims on down */
  if (m === 'sink') S.sunk = (S.sunk || 0) + dt; if (!S.over && (S.sunk > 1 || S.leaves)) { S.over = true; S.mode = 'sound'; S.t0 = 0; }
}
