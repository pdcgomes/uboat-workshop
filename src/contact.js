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
  /** C: a Contact that has just been stepped. level: height of the sea there, or nothing. */
  step(C, dt, level = () => 0) { C.P.forEach((p, i) => { let s = this.s.get(i); if (p.air <= 1e-5) { if (s) { s.air = 0; s.last = s.t; this.s.delete(i); } return; } if (!s) { s = this.air.add(new this.Burst({ at: [0, 0, 0], air: 0, last: 1e9, sizes: [1e-3, 1e-2, Math.min(.2, .15 * p.r)], hold: shuts(p.r) })); this.s.set(i, s); } const y = p.at[1] - level(p.at[0], p.at[2]); s.at = [p.at[0], Math.min(-.05, Math.min(y, 0) - .5 * p.hollow), p.at[2]]; s.line = [p.e[0] * p.len / 2, 0, p.e[2] * p.len / 2]; s.width = Math.max(.05, 2 * p.half); s.body = [p.v[0], 0, p.v[2]]; s.speed = Math.max(0, p.down); s.air = p.air; s.last = s.t + 2 * dt; this.given += p.air * dt; }); }
}
/** A skeleton (life/rig/rig.js) as pieces for the law above: trunk, flukes and flippers alike. */
export function piecesOf(rig, o = []) { const n = rig.n, L = rig.len; for (let i = 0; i < n; i++) { const q = i * 3, b = o[i] ||= { at: [0, 0, 0], v: [0, 0, 0], e: [0, 0, 0], len: 0, r: 0 }; for (let k = 0; k < 3; k++) { b.at[k] = rig.pc[q + k]; b.v[k] = rig.vc[q + k]; b.e[k] = rig.E[q + k]; } b.len = rig.l[i]; b.r = Math.sqrt(rig.m[i] / (1025 * Math.PI * b.len)); } o.length = n; return o; }
