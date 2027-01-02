// What a body does to the sea where the two meet, as plain physics: one law for a whale, a shark, a flipper, the bow of the boat in a swell. It knows no kind and no movement by name. In no drawing.
// A body is given as pieces: { at: [x, y, z] middle, v: [x, y, z] speed, e: [x, y, z] line along it, len, r: half its thickness across the surface }, all in metres and seconds. The sea is given by its height and its own speed.
// What comes back, piece by piece and step by step: water pushed aside, water thrown up, air taken under and how deep the hollow is, water that runs off. Whoever draws or reckons on (air/src/air.js, life/splash.js) reads that and nothing else.
//  - Pushed aside: the change of the volume that lies under the level (a round section cut by a flat surface).
//  - Thrown up: a section that goes in with speed v pushes out a sheet at its wetted edge. The edge runs out faster than the body sinks (Wagner 1932: half width pi/2 of the cut for a shallow wedge, 1 to 2 for round ones);
//    nothing leaves below ONSET, where the water has time to flow round and only waves are made.
//  - Air: the hollow behind the body, as deep as its fall is worth (v squared over 2g) but no deeper than it reaches before its sides meet; of that room the share KEEP stays shut in when they do. Estimate; no measurement on whales or hulls was found.
//  - Run-off: a rising skin takes a film with it, thicker the faster it goes (Landau and Levich would give far too little for rough flow: FILM is an estimate).
export const G = 9.81, ONSET = 1, KEEP = .12, FILM = .004, CUP = 1.1;
/** Share of a round section that lies under a level h above its middle, and the half width of the cut. r: its radius. */
export function cut(h, r) { const s = Math.max(-1, Math.min(1, h / r)); return [(Math.acos(-s) + s * Math.sqrt(1 - s * s)) / Math.PI, r * Math.sqrt(1 - s * s)]; }
const sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Keeps what one body does to the sea. sea: { height(x, z), speed(x, y, z, o) } or nothing for still water. */
export class Contact {
  constructor(n) { this.n = n; this.was = new Float64Array(n).fill(-1); this.P = Array.from({ length: n }, () => ({ wet: 0, half: 0, push: 0, sheet: 0, go: 0, hollow: 0, air: 0, film: 0, down: 0, at: [0, 0, 0], v: [0, 0, 0], e: [1, 0, 0], len: 0, r: 0 })); this.o = new Float64Array(6); this.sum = { push: 0, sheet: 0, air: 0, film: 0 }; }
  /** pieces as above, the step dt. Each of P then says: push m3/s of water pushed aside (less than nothing: given back), sheet m3/s thrown up and go its speed, air m3/s shut in, hollow its depth, film m3/s running off. */
  step(pieces, dt, sea) { const S = this.sum; S.push = S.sheet = S.air = S.film = 0;
    for (let i = 0; i < this.n; i++) { const b = pieces[i], p = this.P[i], o = this.o; o.fill(0); sea?.speed?.(b.at[0], b.at[1], b.at[2], o); const lv = sea?.height?.(b.at[0], b.at[2]) ?? 0, h = lv - b.at[1], flat = Math.sqrt(Math.max(0, 1 - b.e[1] * b.e[1])) /* 1 lying, 0 standing on end */, rr = b.r + .5 * b.len * Math.abs(b.e[1]) /* half its height in the water as it lies */, [wet, c] = cut(h, rr), vol = Math.PI * b.r * b.r * b.len;
      const vy = b.v[1] - o[1], down = -vy; /* against the water, not against the world: a boat that rides a swell makes no splash */ const first = this.was[i] < 0, dw = first ? 0 : (wet - this.was[i]) / dt; this.was[i] = wet; p.push = dw * vol; p.wet = wet; p.half = c * b.r / rr; p.down = down; p.len = b.len; p.r = b.r; for (let k = 0; k < 3; k++) { p.at[k] = b.at[k]; p.v[k] = b.v[k] - o[k]; p.e[k] = b.e[k]; }
      const at = wet > .002 && wet < .998 ? 1 : 0, hard = sst(ONSET, 2.5 * ONSET, down) * at; const flatv = down * flat /* what strikes flat; along its own line a body slips in */;
      p.go = hard ? 2 * Math.max(0, flatv) : 0; p.sheet = hard && dw > 0 ? p.push * hard * flat * .5 : 0; /* half of it leaves as a sheet, half goes down and round */
      const deep = Math.min(down > 0 ? down * down / (2 * G) : 0, 1.5 * b.r * 2); p.hollow = hard * deep; p.air = hard && dw > 0 ? KEEP * p.push * Math.min(1, deep / b.r) * hard : 0; /* air follows into the hollow as fast as the body goes in */
      p.film = at && vy > .5 ? FILM * 2 * (b.len * flat + 2 * b.r * (1 - flat)) * vy * sst(.5, 2, vy) * Math.PI / 2 : 0;
      S.push += p.push; S.sheet += p.sheet; S.air += p.air; S.film += p.film; }
    return this; }
}
/** Half the time and the place where the hollow's sides meet: for a round body of half width r (CUP: Bergmann and others 2009 find 2.3 to 2.5 for a disc, much less for a body that fills its own hollow; estimate). */
export const shuts = r => CUP * Math.sqrt(r / G);
/** The air of one body handed to the shared air (air/src/air.js): one source a piece, fed while that piece takes air under, its volume and depth from the step above. Burst: that module's class. */
export class Feed {
  constructor(air, Burst) { this.air = air; this.Burst = Burst; this.s = new Map(); this.given = 0; }
  /** C: a Contact that has just been stepped. level: height of the sea there, or nothing. The air a piece takes lies first in the open hollow behind it; as the sides meet (shuts) it is shut in there, behind the body on its way, and goes on with it. Nothing is ever put ahead of the body. */
  step(C, dt, level = () => 0) { C.P.forEach((p, i) => { let s = this.s.get(i); if (p.air > 1e-6) { if (!s) { s = { held: 0, src: null }; this.s.set(i, s); } s.held += p.air * dt; this.given += p.air * dt; } if (!s) return; const T = shuts(p.r), out = s.held * (1 - Math.exp(-dt / T)), end = s.held < 2e-5; if (!s.src) s.src = this.air.add(new this.Burst({ at: [0, 0, 0], air: 0, last: 1e9, sizes: [1e-3, 1e-2, Math.min(.2, .15 * p.r)], hold: Math.max(T, p.r) }));
      const q = s.src, sp = Math.hypot(p.v[0], p.v[1], p.v[2]) || 1, lv = level(p.at[0], p.at[2]), back = .9 * p.r / sp; let y = p.at[1] - lv - p.v[1] * back; const give = end ? s.held : out; s.held -= give; q.at = [p.at[0] - p.v[0] * back, Math.min(-.05, y > 0 ? -.05 : y), p.at[2] - p.v[2] * back]; q.line = [p.e[0] * p.len / 2, p.e[1] * p.len / 2, p.e[2] * p.len / 2]; q.width = Math.max(.05, 1.3 * p.r); q.body = [.5 * p.v[0], .5 * p.v[1], .5 * p.v[2]]; q.speed = 0; q.air = give / dt; q.last = q.t + 2 * dt; if (end && p.air <= 1e-6) { q.last = q.t; this.s.delete(i); } }); }
}
/** Any body that is known as a line of joints, as every animal here is: P holds n joints [x, y, z, .], was the same a moment dt ago (or nothing). girth(s): half its thickness at the share s of its length, in lengths. blades: fins, each { at, tip, was_at, was_tip, chord } in metres, or none. Two joints make a piece. */
export function piecesOfLine(P, was, n, dt, L, girth, blades = [], o = []) { let c = 0; const put = (ax, ay, az, bx, by, bz, vx, vy, vz, r) => { const b = o[c++] ||= { at: [0, 0, 0], v: [0, 0, 0], e: [0, 0, 0], len: 0, r: 0 }, dx = ax - bx, dy = ay - by, dz = az - bz, l = Math.hypot(dx, dy, dz) || 1e-6; b.at[0] = (ax + bx) / 2; b.at[1] = (ay + by) / 2; b.at[2] = (az + bz) / 2; b.e[0] = dx / l; b.e[1] = dy / l; b.e[2] = dz / l; b.v[0] = vx; b.v[1] = vy; b.v[2] = vz; b.len = l; b.r = r; };
  const v = (i, j, k) => was && dt > 0 ? (P[i * 4 + k] + P[j * 4 + k] - was[i * 4 + k] - was[j * 4 + k]) / (2 * dt) : 0; for (let i = 0; i + 2 < n; i += 2) { const j = i + 2; put(P[i * 4], P[i * 4 + 1], P[i * 4 + 2], P[j * 4], P[j * 4 + 1], P[j * 4 + 2], v(i, j, 0), v(i, j, 1), v(i, j, 2), Math.max(.004, girth((i + 1) / (n - 1))) * L); }
  for (const b of blades) for (const [f, g] of [[0, .5], [.5, 1]]) { const a = k => b.at[k] + (b.tip[k] - b.at[k]) * f, e = k => b.at[k] + (b.tip[k] - b.at[k]) * g, w = k => b.was_at && dt > 0 ? ((a(k) + e(k)) - (2 * b.was_at[k] + (b.was_tip[k] - b.was_at[k]) * (f + g))) / (2 * dt) : 0; put(a(0), a(1), a(2), e(0), e(1), e(2), w(0), w(1), w(2), .35 * b.chord); }
  o.length = c; return o; }
/** A skeleton (life/rig/rig.js) as pieces for the law above: trunk and flukes. */
export function piecesOf(rig, o = []) { const n = rig.n, L = rig.len; for (let i = 0; i < n; i++) { const q = i * 3, b = o[i] ||= { at: [0, 0, 0], v: [0, 0, 0], e: [0, 0, 0], len: 0, r: 0 }; for (let k = 0; k < 3; k++) { b.at[k] = rig.pc[q + k]; b.v[k] = rig.vc[q + k]; b.e[k] = rig.E[q + k]; } b.len = rig.l[i]; b.r = Math.sqrt(rig.m[i] / (1025 * Math.PI * b.len)); } o.length = n; return o; }
