// Birds on the bench: what they can be made to do, and how one moment of a bird is written down and drawn again. Used by source.js only.
// A bird has no bending spine: its body is stiff behind the neck, and what moves are two wings of three pieces, the head, the tail and the legs.
// Places are read as they are drawn (shader in life/birds.js), with the small lift that keeps it out of the water, so that the bones on the page lie inside the skin.
import * as THREE from '../../vendor/three.module.min.js';

const N = 20, TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, step3 = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Points of f.W, x y z each, counted from the place of the bird (f.x, f.y, f.z), so that they stay exact far out: shoulder, elbow, wrist, tip on the right, the same on the left, then hip and toes, right and left. */
export const POINTS = 12;
/** Numbers kept to draw a bird again: 8 bones, then these. */
const SIZE = 128 + 4 + 4 + 4 + 2 + 6 + 6 + 4 + 4 + 3 + 4 + 3 + 2;
export const BIRD_ACTS = {
  mix: { label: 'Beat and glide', say: 'Its usual flight: a few beats, then a glide.' },
  glide: { label: 'Glide', say: 'Wings held out and still. It trades height for speed and back.', only: 'fulmar shearwater' },
  beat: { label: 'Beat', say: 'It beats its wings all the time, at one height.' },
  turn: { label: 'Turn', say: 'A circle to the left, a short straight piece, then a circle to the right.' },
  patter: { label: 'Walk on the water', say: 'Into a fresh wind, wings held up like a kite, feet down: it treads on the water, one foot after the other.', only: 'petrel' },
  free: { label: 'By itself', say: 'It goes where it likes, as in the main scene.' },
};
/** What it is let in with. Straight flight is worked out on the spot, like a bird in a wind tunnel, well away from where the boat would be. */
export const birdIn = (act, seed) => ({ seed, count: 1, stay: 1e6, soon: true, still: act !== 'free' && act !== 'patter', at: [0, 100], weave: act === 'mix' ? undefined : 0 });

/** The wishes before each step: only what the bird itself goes by (its timers and the swing of its course), never its wings. */
export function driveBird(src, dt) {
  const B = src.S, act = src.act, K = B.K, small = !!K.patter; if (src.visit.o.still) B.home = B.pos.z; // it is not drawn back to a line
  if (act === 'glide') { B.flap = 0; B.wait = 9; } if (act === 'beat') { B.flap = 1; B.wait = 9; B.top = small ? .5 : 1.2; B.psi = .9 + Math.PI / 2 - TAU / B.T * dt; /* the top of its swing: one height */ }
  if (act === 'turn') { const p = src.t % 20, side = p < 8 ? 1 : p > 10 && p < 18 ? -1 : 0; B.top = small ? .5 : 1.8; B.psi = Math.PI / 2 - TAU / B.T * dt; B.weave = (B.yaw + side * .6 * K.turn / 1.25) / K.weave; }
  if (act === 'patter') { B.mode = 'patter'; B.next = 9; B.into ??= B.yaw; }
}

/** All that a bird's shader is given, as plain numbers. run: how far it has really come in x while it was worked out on the spot. */
export function packBird(S, o, run = 0) {
  if (o?.length !== SIZE) o = new Float32Array(SIZE); const U = S.U, m = S.mesh; let i = 0; for (const b of U.uJ.value) { o.set(b.elements, i); i += 16; } for (const k of ['uHead', 'uX', 'uFlex']) { U[k].value.toArray(o, i); i += 4; } U.uLeg.value.toArray(o, i); i += 4; for (const k of ['uWa', 'uWc']) for (const v of U[k].value) { v.toArray(o, i); i += 3; }
  U.uGap.value.toArray(o, i); o[i] += run; i += 4; U.uTip.value.toArray(o, i); i += 4; m.position.toArray(o, i); o[i] += run; i += 3; m.quaternion.toArray(o, i); i += 4; S.pos.toArray(o, i); o[i] += run; return o;
}
/** And back again. */
export function layBird(S, o) {
  const U = S.U, m = S.mesh; let i = 0; for (const b of U.uJ.value) { b.fromArray(o, i); i += 16; } for (const k of ['uHead', 'uX', 'uFlex']) { U[k].value.fromArray(o, i); i += 4; } U.uHead.value.normalize(); U.uLeg.value.fromArray(o, i); i += 4; for (const k of ['uWa', 'uWc']) for (const v of U[k].value) { v.fromArray(o, i); i += 3; }
  U.uGap.value.fromArray(o, i); i += 4; U.uTip.value.fromArray(o, i); i += 4; m.position.fromArray(o, i); i += 3; m.quaternion.fromArray(o, i).normalize(); i += 4; S.pos.fromArray(o, i); m.updateMatrixWorld();
}

const a = new THREE.Vector3(), o3 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), ID = new THREE.Quaternion(), soft = d => .5 * (d + Math.sqrt(d * d + .0009));
/** After half a kilometre everything kept is moved back by as much: numbers on a graphics card grow coarse far out, and a small bird would tremble. 500 m fits every grid. */
export const FAR = 500;
export function slide(f, d) { f.x -= d; for (let j = 0; j < N * 4; j += 4) f.P[j] -= d; if (f.U) for (const i of [SIZE - 18, SIZE - 10, SIZE - 3]) f.U[i] -= d; }
/** One moment: joints along the body, both wings and legs, and the plain numbers. */
export function readBird(S, f, run) {
  const K = S.K, G = K.shape, W = G.wing, L = S.len, U = S.U, m = S.mesh, H = U.uHead.value, J = U.uJ.value, end = G.body.at(-1)[0] - .03; f.U = packBird(S, f.U, run); f.W ||= new Float32Array(POINTS * 3);
  const g = U.uGap.value, t = U.uTip.value; let lift = 0; if (g.y - g.w < 1.6) { let up = soft(L * .16 - g.y) * (1 - t.w) - g.w * t.w; for (const s of [1, -1]) up = Math.max(up, soft(.02 - g.y - s * t.y) * (1 - t.w)); lift = up * step3(1.6, 1.1, g.y - g.w); } // the same sums as in its shader, on a level sea
  const put = (x, y, z, to, i) => { a.set(x, y, z).multiplyScalar(L).applyQuaternion(m.quaternion).add(m.position); to[i] = a.x + run; to[i + 1] = a.y + lift; to[i + 2] = a.z; if (to === f.W) { to[i] = a.x - S.pos.x; to[i + 1] -= S.pos.y; to[i + 2] -= S.pos.z; } };
  for (let j = 0; j < N; j++) { const s = j / (N - 1), k = j * 4, w = 1 - step3(G.neck[0], G.neck[1], s); q0.set(H.x * w, H.y * w, H.z * w, 1 + (H.w - 1) * w).normalize(); o3.set(-G.pivot[0], G.pivot[1], 0); a.set(-s, G.pivot[1], 0).sub(o3).applyQuaternion(q0).add(o3); if (s > end) { const d = s - end, c = U.uX.value.z; a.set(-end - d * Math.cos(c), G.pivot[1] - d * Math.sin(c), 0); } put(a.x, a.y, a.z, f.P, k); f.P[k + 3] = 1; q1.copy(m.quaternion).multiply(q0); if (j && q1.x * f.Q[k - 4] + q1.y * f.Q[k - 3] + q1.z * f.Q[k - 2] + q1.w * f.Q[k - 1] < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); q1.toArray(f.Q, k); }
  const tip = W.le.at(-1); for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, b = i * 3, o = i * 12, one = (n, x, y, z) => { a.set(x - W.at[0], W.at[1] + y, sd * (W.at[2] + z)).applyMatrix4(J[b + n]); return a; }; one(0, 0, 0, 0); put(a.x, a.y, a.z, f.W, o); one(0, W.elbow[0], 0, W.elbow[1]); put(a.x, a.y, a.z, f.W, o + 3); one(1, W.wrist[0], 0, W.wrist[1]); put(a.x, a.y, a.z, f.W, o + 6); one(2, tip[1], U.uFlex.value.getComponent(i) * (tip[0] - W.wrist[1]) * .5, tip[0]); put(a.x, a.y, a.z, f.W, o + 9);
    const l = G.leg, full = l.shin + l.tarsus + l.toe, up = 1 - U.uLeg.value.getComponent(i); a.set(-l.hip[0], l.hip[1], sd * l.hip[2]).applyMatrix4(J[6 + i]); put(a.x, a.y, a.z, f.W, 24 + i * 6); a.set(-l.hip[0] - Math.cos(l.rest) * full + .09 * up, l.hip[1] + Math.sin(l.rest) * full - (l.tuck || 0) * up, sd * l.hip[2]).applyMatrix4(J[6 + i]); put(a.x, a.y, a.z, f.W, 27 + i * 6); }
  f.x = S.pos.x + run; f.y = S.pos.y; f.z = S.pos.z; f.yaw = S.yaw; f.pitch = S.pitch; f.roll = S.bank; f.v = S.v; f.phase = S.phase; f.amp = S.A; f.air = f.breath = 0; f.mode = S.mode === 'patter' ? 'on the water' : S.flap ? 'beats' : 'glides';
}
