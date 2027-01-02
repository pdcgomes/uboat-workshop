// A swimmer that beats its tail sideways and is carried by its fins, on the shared body engine (tree.js). No kind is named here: what swims is a card (cards.js).
// Nothing here sets a place, a speed or a pose. There are wishes (a pace, a depth, a turn) and three things the animal can do about them:
//   a rhythm that asks the flank muscles for a wave of bending running tailwards (the muscles pull towards it as springs with a ceiling),
//   the breast fins, twisted together (more or less lift: nose up or down) or against each other (bank),
//   a lasting bend of the body to one side (a turn) and a slight arch of the back.
// Heavier than water, it is held up by the lift of fins and body while it has way on; when it wants down it stops beating and glides.
import { build } from './build.js';
import { CARDS } from './cards.js';
import { RHO, G } from './tree.js';
import { swimMarks } from './marks.js';

const H = 1 / 120, TAU = Math.PI * 2, RAD = Math.PI / 180, DEG = 180 / Math.PI, NJ = 20;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => a - TAU * Math.round(a / TAU), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export class Swim {
  /** name: a card. o: seed, len (m), at [x, y, z] of the snout, sea(x, z, t). */
  constructor(name, o = {}) {
    const K = this.K = typeof name === 'string' ? CARDS[name] : name; if (!K) throw new Error('no card for ' + name); this.name = name; this.seed = o.seed ?? 1; { /* chance by seed, and its state can be taken and put back */ let st = this.seed * 7919 + 13 | 0; this.rnd = () => { st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; this.rndState = () => st; this.rndSet = x => { st = x | 0; }; }
    const B = build(K, o), b = this.body = B.body, L = this.len = B.L, S = K.spine, n = this.n = S.length /* pieces of the spine; the jaw comes after them */; this.ij = B.ij; this.asks = null; /* set to { stroke, beat, bend, head, jaw, finR, finL, urge } when something else than the wishes steers it (border.js) */ this.jawGo = 0; this.jaw = 0; this.upper = 0; this.lift = 0; this.gorge = 0; this.bite = 0; this.bones = B.bones; this.full = B.full; this.Ks0 = new Float64Array(n); for (let k = 1; k < n; k++) this.Ks0[k] = b.Ks[k * 3 + 1]; this.call = 0; /* how much of the fast muscle is at work */ this.tired = 0; this.info = B.info; this.hz0 = B.hz0; this.mass = b.mass; this.sea = o.sea || null; this.t = 0; this.acc = 0;
    if (o.at) b.pos.set(o.at); b.v0[3] = K.beat.v; this.ic = Math.max(0, S.findIndex(x => x.name === 'chest')); this.ib = S.findIndex(x => x.blade);
    // the wave the muscles are asked for: at each joint the bend that a travelling wave of this sweep has there
    this.A = new Float64Array(n); this.lag = new Float64Array(n); this.sm = new Float64Array(n); const [a0, a3] = K.beat.wave, kk = TAU * K.beat.k;
    for (let i = 0; i < n; i++) { const s0 = S[i].at, s1 = i < n - 1 ? S[i + 1].at : 1; this.sm[i] = (s0 + s1) / 2; }
    for (let k = 1; k < n; k++) { const s = S[k].at, ds = this.sm[k] - this.sm[k - 1]; this.A[k] = S[k].blade ? 0 : Math.min(.9 * S[k].side * RAD, (a0 + a3 * s * s * s) * kk * kk * ds); this.lag[k] = kk * s; }
    this.fr = b.names.indexOf('breast right'); this.fl = b.names.indexOf('breast left'); this.fb = b.names.indexOf('blade');
    this.wish = { act: 'cruise', speed: K.beat.v, turn: 0, depth: -(o.at ? o.at[1] : 0), urge: 0 /* how badly it wants it, 0 to 1: above nothing the fast muscle is called */ };
    this.psi = this.rnd() * TAU; this.hz = this.hz0; this.R = 1; this.vI = 0; this.var = 1; this.varT = 1; this.beatN = 0; this.glide = 0; this.mode = '';
    this.head = 0; /* the course it means to keep */ this.aI = 0; this.dI = 0; this.dc = 0; this.dd = 0; this.bend = 0; this.bI = 0; this.arch = 0;
    this.com = [0, 0, 0]; this.vcom = [K.beat.v, 0, 0]; this.v = K.beat.v; this.vf = K.beat.v; this.yaw = this.pitch = this.roll = 0; this.pf = 0; this.pr = 0; this.rf = 0; this.rr = 0; this.cf = 0; this.yr = 0; this.gf = 0; this.course = 0;
    this.power = { thrust: 0, drag: 0, muscle: 0 }; this.thrust = 0; this.dragF = 0; this.work = 0;
    const nb = n; this.BP = new Float32Array(nb * 3); this.BQ = new Float32Array(nb * 4); this.ang = new Float32Array(nb); this.angL = new Float32Array(nb); this.angT = new Float32Array(nb); this.rate = new Float32Array(nb); this.torque = new Float32Array(nb); this.load = new Float32Array(nb); this.wetB = new Float32Array(nb).fill(1); this.force = new Float32Array(nb * 3);
    this.P = new Float32Array(NJ * 4).fill(1); this.Qj = new Float32Array(NJ * 4); this.P0 = new Float32Array(NJ * 4); this.Q0 = new Float32Array(NJ * 4); this.P1 = new Float32Array(NJ * 4); this.Q1 = new Float32Array(NJ * 4); this.F = new Float32Array(16); this.T = new Float32Array(4); this.qw = new Float64Array(n * 4); this.X = new Float64Array(NJ * 3);
    b.kin(); this.sense(0); this.head = this.yaw; this.lay(this.P1, this.Q1); this.P0.set(this.P1); this.Q0.set(this.Q1); this.P.set(this.P1); this.Qj.set(this.Q1);
  }

  /** What it feels of itself: where its weight is and how that moves, how the chest lies. Means over about a beat, so that it does not steer against its own stroke. */
  sense(h) {
    const b = this.body, n = b.n, c = b.c, o = T, w = W; let mx = 0, my = 0, mz = 0, vx = 0, vy = 0, vz = 0; for (let i = 0; i < n; i++) { b.point(i, c[i * 3], c[i * 3 + 1], c[i * 3 + 2], o, w); const m = b.m[i]; mx += m * o[0]; my += m * o[1]; mz += m * o[2]; vx += m * w[0]; vy += m * w[1]; vz += m * w[2]; }
    const M = this.mass, C = this.com, V = this.vcom; C[0] = mx / M; C[1] = my / M; C[2] = mz / M; V[0] = vx / M; V[1] = vy / M; V[2] = vz / M; this.v = Math.hypot(V[0], V[1], V[2]);
    const R = b.R, a = this.ic * 9, yaw = Math.atan2(-R[a + 6], R[a]), pitch = Math.asin(clamp(R[a + 3], -1, 1)), roll = Math.atan2(-R[a + 5], R[a + 4]), k = h ? Math.min(1, h * TAU * this.hz * .35) : 1, k2 = h ? Math.min(1, h * TAU * this.hz) : 1;
    if (h) { this.yr += (wrap(yaw - this.yaw) / h - this.yr) * k; this.pr += ((pitch - this.pitch) / h - this.pr) * k2; this.rr += (wrap(roll - this.roll) / h - this.rr) * k2; }
    this.yaw = yaw; this.pitch = pitch; this.roll = roll; this.pf += (pitch - this.pf) * k2; this.rf += wrap(roll - this.rf) * k2; this.vf += (this.v - this.vf) * k;
    const hs = Math.hypot(V[0], V[2]); if (hs > .05) { const cs = Math.atan2(-V[2], V[0]); this.course = h ? this.course + wrap(cs - this.course) * k : cs; } this.gf += (Math.atan2(V[1], Math.max(hs, .05)) - this.gf) * k;
  }

  /** The wishes become a rhythm, a set of the fins, a bend. */
  think(h) {
    const K = this.K, Wi = this.wish, b = this.body, L = this.len, n = this.n, St = K.steer, vb = K.beat.v, kL = K.len / L; this.sense(h);
    const act = Wi.act, vW = Wi.speed || vb, top = this.sea ? this.sea(this.com[0], this.com[2], this.t) : 0, yT = top - (Wi.depth ?? 0), gmax = St.climb * RAD;
    // the climb it wants; steeper down than it cares to swim, it glides
    const gT = clamp(Math.atan2(yT - this.com[1], 1.5 * L), -gmax, gmax), down = this.glide ? gT < -.5 * St.glideAt * RAD : gT < -St.glideAt * RAD, rest = act === 'glide' && this.t % 10 > 5, gl = (down || rest) && !((Wi.urge || 0) > .2) /* in a hurry it does not glide, whichever way it is to go */; this.glide = gl ? 1 : 0; this.mode = down ? 'glide' : '';
    // the rhythm: quicker for more pace (the kind's own law of pace and beat), larger or smaller as the pace lags or leads; every beat a little different
    const As = this.asks, urge = clamp(As ? As.urge : Wi.urge || 0, 0, 1), Mu = K.muscle, e = (vW - this.vf) / vb, fast = this.vf > 1.3 * vW /* faster than it wants to be: it lets itself run out */; if (!urge) this.vI = clamp(this.vI + e * h * .15, -.3, .5);
    // the fast muscle: called by urgency, there within a fraction of a second, and tiring; the steady one is always there
    this.call += clamp(urge - this.call, -h / (4 * Mu.rise), h / Mu.rise); this.tired = clamp(this.tired + h * (this.call / Mu.tire - (1 - this.call) * this.tired / Mu.rest), 0, 1); const strong = Mu.steady + (1 - Mu.steady) * this.call * (1 - .8 * this.tired); { const f = this.full, t = b.tmax; for (let i = 3; i < f.length; i++) t[i] = f[i] * strong; if (!As && Wi.head) t[5] = f[5] * Math.max(strong, .45 * Math.min(1, Math.abs(Wi.head) + this.lift)); /* the neck alone may pull harder than in cruising */ } this.strong = strong;
    // the beat is asked for the pace it has, and a little ahead of it: much ahead when it is urgent. A tail beaten far faster than the body goes only churns (the blade stalls); so pace is built up beat by beat, as the tags of attacking animals show
    const lead = (Mu.lead ?? [.3, 1.6]), vAim = Math.min(vW, this.vf + (lead[0] + lead[1] * this.call) * L / K.len), hzT = clamp((Math.max(vAim, vW < this.vf ? vW : 0) - K.beat.law[1]) / K.beat.law[0], .6 * K.beat.hz, K.beat.hzMax) * kL, RT = gl || fast ? 0 : clamp(1 + (urge ? (Mu.reach ?? .5) * urge : 1.2 * e + this.vI), .4, urge ? 3 : 1.5);
    const hzU = As ? clamp(As.beat, 0, 1) * K.beat.hzMax * kL : hzT, RU = As ? clamp(As.stroke, 0, 1) * 3 : RT; /* asked from outside, the same slow hands turn the rhythm: no order can make the bend jump */
    this.hz += (hzU * (As ? 1 : this.pace || 1) - this.hz) * Math.min(1, h * (1.2 + 6 * this.call)); /* the rate of the rhythm and the size of the stroke change by degrees, never at one stroke of the clock: so the bend asked for has no jump, nor has its rate */ this.Rv = (this.Rv || 0) + (clamp(RU - this.R, -1, 1) * (12 + 400 * this.call) - (7 + 40 * this.call) * (this.Rv || 0)) * h; this.R = Math.max(0, this.R + this.Rv * h); this.psi += TAU * this.hz * h;
    { if (As) { this.led = 1; this.head = this.course; this.bI = 0; } else if (this.led > 0) this.led = Math.max(0, this.led - h / .9) /* given back to its own wishes it lets go of what was asked by degrees, and from the heading it then has */; const nb = Math.floor(this.psi / TAU); if (nb !== this.beatN) { this.beatN = nb; this.varT = 1 + .08 * (this.rnd() + this.rnd() - 1); if (K.beat.vary) this.pace = 1 + K.beat.vary * (this.rnd() + this.rnd() - 1); /* and how long it lasts */ } this.var += (this.varT - this.var) * Math.min(1, h * 2 * this.hz); }
    // course: it keeps the heading that its wish to turn has drawn so far; the body is bent towards it, and banked as a turn needs
    const turn = Wi.turn || 0; this.head += turn * h; { const d = wrap(this.head - this.course); if (Math.abs(d) > .6) this.head = this.course + .6 * Math.sign(d); }
    const Tt = L / vb, eh = wrap(this.head - this.course), bT = clamp(1.4 * eh + .9 * Tt * (turn - this.yr) + this.bI, -1, 1); this.bI = clamp(this.bI + .25 * eh * h / Tt * 4, -.6, .6); this.bend += ((As ? clamp(As.bend, -1, 1) : bT) - this.bend) * Math.min(1, h * (As ? 2.5 / Tt * 4 + 8 * this.call : (2.5 / Tt * 4 + 8 * this.call) * (1 - .8 * (this.led || 0)))) /* a lasting bend comes in slowly in cruising and fast when the fast muscle is called */;
    const most = vb / (St.radius * L), rollT = -St.bank * RAD * clamp(turn / most, -1.3, 1.3);
    // climb. The breast fins carry: twisted together they lift more or less, and so bend the path up or down. The back does the tipping: a body like this does not keep its nose
    // on the path by itself (the water turns a long body broadside), so the trunk is arched a little, head up or down, to hold the chest along the way it is to go
    const eg = gT - this.gf, fm = K.fins.breast.feather * RAD; this.dI = clamp(this.dI + (St.liftI ?? .8) * eg * h / Tt * 4, -fm, fm); const sp = clamp((vb * L / K.len / Math.max(this.vf, .5)) ** 2, .03, 1) /* water presses with the square of the pace: at speed a fin or an arched back needs that much less of an angle for the same answer, or it overshoots and the body tumbles */, dcT = clamp(((St.liftK ?? 2) * eg + this.dI) * sp, -fm, fm), ddT = clamp((1.6 * wrap(this.rf - rollT) + .8 * Tt / 4 * this.rr) * sp, -.6 * fm, .6 * fm);
    const ep = gT - this.pf; this.aI = clamp(this.aI + (St.archI ?? 1) * ep * h / Tt * 4, -.7, .7);
    const fk = Math.min(1, h * 6), fR = As ? clamp(As.finR, -1, 1) * fm : 0, fL = As ? clamp(As.finL, -1, 1) * fm : 0; this.dc += ((As ? .5 * (fR + fL) : dcT) - this.dc) * fk; this.dd += ((As ? .5 * (fR - fL) : ddT) - this.dd) * fk; if (this.fr >= 0) { b.feather[this.fr] = clamp(this.dc + this.dd, -fm, fm); b.feather[this.fl] = clamp(this.dc - this.dd, -fm, fm); }
    this.arch += ((As ? clamp(As.head, -1, 1) : clamp(((St.archK ?? 3) * ep - (St.archD ?? 1) * Tt / 4 * this.pr + this.aI) * Math.sqrt(sp), -1, 1)) - this.arch) * Math.min(1, h * (3 + 12 * this.call));
    // the head against the trunk (only when asked: the snout thrown up for a bite, or pressed down), and the jaw: two muscles on one hinge, the closing one much the stronger, each with its ceiling
    const ig = 1, hd = clamp(As ? As.head : Wi.head || 0, -1, 1); this.lift += (hd - this.lift) * Math.min(1, h * (St.neck || 14) * Math.sqrt(K.len / L)); /* the neck's muscles come in the slower the larger the animal */ const neck = this.lift > 0 ? -this.lift * (K.spine[ig].lift || K.spine[ig].up) * RAD : -this.lift * K.spine[ig].up * RAD;
    if (this.ij >= 0) { const J = K.jaw, x = this.ij * 3 + 2, ask = As ? clamp(As.jaw, -1, 1) : Wi.jaw ?? .06, go = !As && ask < 0 && K.eye && (this.lid || 0) < .7 ? .06 : ask /* unhurried, it covers its eyes before it opens; left alone it holds its mouth shut with a little of the closing muscle */, cl = J.close * (L / K.len) ** 3; this.jawGo += clamp(go - this.jawGo, -h / J.rise, h / J.rise); b.pull[x] = this.jawGo > 0 ? this.jawGo * cl : this.jawGo * cl * J.open; this.jawC ??= b.Kc[x]; b.Kc[x] = this.jawC + Math.max(0, this.jawGo) * cl / ((J.quick || 1e3) * RAD * Math.sqrt(K.len / L)) + (J.calm && this.jawGo < 0 ? -this.jawGo * cl * J.open / (J.calm * (As ? 1.5 : 1) * RAD) : 0) /* calm: degrees a second it opens at when nothing hurries it; */ /* a muscle is the weaker the faster it shortens (Hill): shut on nothing the jaw comes up at its own pace, shut on flesh it has its whole force */;
      this.jaw = clamp(-b.ang[x] / (J.gape * RAD), 0, 1); /* what the drawing gets: how far open, 0 to 1 */ const shut = Math.max(0, this.jawGo) * clamp((this.jaw - .02) / .10, 0, 1) /* the upper jaw is pushed out by the closing muscle's pull while the lower jaw is down or something is between them; with the mouth shut that muscle only presses, and the jaw goes back into its place, slowly */; const hang = .55 * sstep(.45, 1, this.jaw) /* thrown wide open the lower jaw takes the upper one some way down and out with it: in film it is out at the widest */, outTo = Math.max(shut, hang); this.upper += (outTo - this.upper) * Math.min(1, h * (outTo > this.upper ? 12 : 2.6));
      /* the throat fills by open mouth times way made, and empties more slowly than it filled (sheet 10h: time about 1 s, out over 1.5 to 2.5 s) */ const fill = this.jaw * Math.max(0, this.vf) / (1.0 * L * .35); this.gorge = clamp(this.gorge + h * (fill * (1 - this.gorge) - this.gorge / 2), 0, 1); }
    // the skin as an outer sinew: the faster the beat, the tighter the body is strung (the pressure under a shark's skin rises with its pace), so that it swings back by itself
    // at about the rate it is beaten; the muscles then only have to feed the swing, not to throw the tail's weight and its water to and fro
    if (Mu.strung) { const w2 = (TAU * this.hz) ** 2 * Mu.strung; for (let k = 1; k < n; k++) if (k !== this.ib) b.Ks[k * 3 + 1] = this.Ks0[k] + this.bones[k].inertia * w2; }
    // the muscles' wishes, joint by joint
    const S = K.spine, A = this.A, lag = this.lag, R = this.R * this.var, w = TAU * this.hz, nt = Math.max(1, this.ib - 1);
    for (let k = 1; k < n; k++) { if (k === this.ib) continue; const x = k * 3, g = this.psi - lag[k], lim = S[k].side * RAD, keep = sstep(.1, .3, S[k].at); const flex = St.flex || 1, own = this.led || 0, led = own * own * (3 - 2 * own); let a = R * A[k] * Math.sin(g) - this.bend * (led * .9 * flex + (1 - led) * St.bend) * lim * keep /* steered by its own wishes it bends within its swimming range; ordered from outside, 1 is nearly the whole of what the spine allows */; const c = .97 * lim * (led * flex + (1 - led) * (1 + (flex - 1) * this.call)) /* in a burst the strokes may be larger than the swimming range */; b.want[x + 1] = clamp(a, -c, c); b.wantV[x + 1] = Math.abs(a) < c ? R * A[k] * w * Math.cos(g) : 0; b.want[x + 2] = -this.arch * St.arch * RAD / nt * keep + (k === 1 ? neck : 0); }
  }

  /** The eye: a small body of its own in the head. It hangs back to level by a soft force and is braked by what it floats in, so it comes late, goes a little too far and settles. And the third eyelid: up before the mouth opens, shut for the bite, slower down again. */
  look(h) {
    const E = this.K.eye, q = this.body.q, R = E.most * RAD, S = this.eye ||= { a: [0, 0, 0], v: [0, 0, 0], yaw: null, way: 0 }, [x, y, z, w] = q, pitch = Math.asin(clamp(2 * (x * y + z * w), -1, 1)), roll = Math.asin(clamp(2 * (y * z - x * w), -1, 1)), yaw = Math.atan2(2 * (x * z - y * w), 1 - 2 * (y * y + z * z)), soft = a => R * Math.tanh(a * E.level / R);
    if (S.yaw === null) { S.yaw = yaw; S.a[0] = soft(-pitch); S.a[1] = soft(-roll); } S.way = (S.way + wrap(yaw - S.yaw)) * Math.exp(-h / .9); S.yaw = yaw; // sway: how far the head has just swung to the side; a lasting turn is forgotten
    const to = [soft(-pitch), soft(-roll), clamp(-S.way * 2.2, -1, 1) * E.sway]; for (let i = 0; i < 3; i++) { const o = TAU * E.beat * (i > 1 ? 2.2 : 1); S.v[i] += (o * o * (to[i] - S.a[i]) - 2 * (i > 1 ? .8 : E.damp) * o * S.v[i]) * h; S.a[i] += S.v[i] * h; }
    const As = this.asks, go = As ? As.jaw : this.wish.jaw ?? .06, want = go < -.05 || this.jaw > .22 || As?.lid || this.wish.lid ? 1 : 0; this.gills = (this.gills || 0) + (clamp(1.15 * this.jaw * (.45 + .55 * clamp(this.v / this.K.beat.v, 0, 1.3)), 0, 1) - (this.gills || 0)) * Math.min(1, h * (this.jaw > (this.gills || 0) ? 5 : 3)); /* the slits open as the water arrives, a little after the mouth, and fall shut slower */ this.lid = clamp((this.lid || 0) + (want ? h / E.lid.shut : -h / E.lid.open), 0, 1);
  }

  /** Any step of time; inside always the same small steps. What is shown lies between the last two of them, so that any frame rate looks even. */
  step(dt) { this.acc += Math.min(dt, .1); while (this.acc >= H - 1e-9) { this.acc -= H; this.think(H); const b = this.body; b.step(H); if (this.K.eye) this.look(H); this.t += H; this.tally(H); this.P0.set(this.P1); this.Q0.set(this.Q1); this.lay(this.P1, this.Q1); }
    const a = clamp(this.acc / H, 0, 1), P = this.P, Q = this.Qj, P0 = this.P0, P1 = this.P1, Q0 = this.Q0, Q1 = this.Q1; for (let i = 0; i < NJ * 4; i++) { P[i] = P0[i] + (P1[i] - P0[i]) * a; Q[i] = Q0[i] + (Q1[i] - Q0[i]) * a; } for (let o = 0; o < NJ * 4; o += 4) { const l = 1 / Math.hypot(Q[o], Q[o + 1], Q[o + 2], Q[o + 3]); Q[o] *= l; Q[o + 1] *= l; Q[o + 2] *= l; Q[o + 3] *= l; P[o + 3] = 1; } this.out(); }

  /** The books of push, drag and muscle, as means over about a beat. */
  tally(h) { const b = this.body, P = this.power, k = Math.min(1, h * 2 * this.hz + .002), u = this.v; this.thrust = b.thrust; this.dragF = b.dragF; P.thrust += (b.thrust * u - P.thrust) * k; P.drag += (b.dragF * u - P.drag) * k; P.muscle += (b.power.muscle - P.muscle) * k; this.work += Math.max(0, b.power.muscle) * h; }

  /** Twenty joints along the spine for the skin: each takes its frame from the two pieces whose middles it lies between; their places follow from the frames, so the body keeps its length. */
  lay(P, Q) {
    const b = this.body, n = this.n, q = b.q, qw = this.qw, sm = this.sm, X = this.X, ds = this.len / (NJ - 1); for (let k = 0; k < 4; k++) qw[k] = q[k];
    for (let i = 1; i < n; i++) { const a = (i - 1) * 4, c = i * 4, ax = qw[a], ay = qw[a + 1], az = qw[a + 2], aw = qw[a + 3], bx = q[c], by = q[c + 1], bz = q[c + 2], bw = q[c + 3]; let x = aw * bx + ax * bw + ay * bz - az * by, y = aw * by - ax * bz + ay * bw + az * bx, z = aw * bz + ax * by - ay * bx + az * bw, w = aw * bw - ax * bx - ay * by - az * bz; if (x * ax + y * ay + z * az + w * aw < 0) { x = -x; y = -y; z = -z; w = -w; } qw[c] = x; qw[c + 1] = y; qw[c + 2] = z; qw[c + 3] = w; }
    let px = 0, py = 0, pz = 0, e0 = 0, e1 = 0, e2 = 0; for (let j = 0; j < NJ; j++) { const s = j / (NJ - 1); let i = 1; while (i < n - 1 && sm[i] < s) i++; const t = clamp((s - sm[i - 1]) / (sm[i] - sm[i - 1]), 0, 1), a = (i - 1) * 4, c = i * 4, o = j * 4; let x = qw[a] + (qw[c] - qw[a]) * t, y = qw[a + 1] + (qw[c + 1] - qw[a + 1]) * t, z = qw[a + 2] + (qw[c + 2] - qw[a + 2]) * t, w = qw[a + 3] + (qw[c + 3] - qw[a + 3]) * t; const l = 1 / Math.hypot(x, y, z, w); x *= l; y *= l; z *= l; w *= l; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; Q[o + 3] = w;
      const f0 = 1 - 2 * (y * y + z * z), f1 = 2 * (x * y + z * w), f2 = 2 * (x * z - y * w); if (j) { px -= (f0 + e0) * .5 * ds; py -= (f1 + e1) * .5 * ds; pz -= (f2 + e2) * .5 * ds; } X[j * 3] = px; X[j * 3 + 1] = py; X[j * 3 + 2] = pz; e0 = f0; e1 = f1; e2 = f2; }
    // laid where the chest really is
    const ic = this.ic, sc = sm[ic] * (NJ - 1), j0 = Math.min(NJ - 2, sc | 0), f = sc - j0, m = b.point(ic, -this.info[ic].l / 2, 0, 0, T), ox = m[0] - (X[j0 * 3] + (X[j0 * 3 + 3] - X[j0 * 3]) * f), oy = m[1] - (X[j0 * 3 + 1] + (X[j0 * 3 + 4] - X[j0 * 3 + 1]) * f), oz = m[2] - (X[j0 * 3 + 2] + (X[j0 * 3 + 5] - X[j0 * 3 + 2]) * f);
    for (let j = 0; j < NJ; j++) { P[j * 4] = X[j * 3] + ox; P[j * 4 + 1] = X[j * 3 + 1] + oy; P[j * 4 + 2] = X[j * 3 + 2] + oz; P[j * 4 + 3] = 1; }
  }
  /** What skin, flesh, water and sound read: the bones with what their joints do, and the fins. */
  out() {
    const b = this.body, n = this.n, K = this.K; for (let i = 0; i < n; i++) { const x = i * 3; this.BP[x] = b.p[x]; this.BP[x + 1] = b.p[x + 1]; this.BP[x + 2] = b.p[x + 2]; for (let k = 0; k < 4; k++) this.BQ[i * 4 + k] = this.qw[i * 4 + k]; this.ang[i] = b.ang[x + 2] * DEG; this.angL[i] = b.ang[x + 1] * DEG; this.angT[i] = b.ang[x] * DEG; this.rate[i] = b.w[x + 1] * DEG; this.torque[i] = b.tq[x + 1]; this.load[i] = b.load[x + 1]; this.wetB[i] = b.wet[i]; }
    // fins as the skin takes them: lift or drop, twist, sweep, bend of the tip under its load
    const F = this.F, fm = .5 * RHO * K.fins.breast.area * this.len * this.len * K.beat.v ** 2; for (let sd = 0; sd < 2; sd++) { const j = sd ? this.fl : this.fr, o = sd * 4; F[o] = -.02; F[o + 1] = b.feather[j]; F[o + 2] = 0; F[o + 3] = (K.fins.breast.tip ?? .16) + .08 * clamp(b.finN[j] / fm, -1, 1); /* tip: how far the blade bows upwards at cruise */ F[8 + o] = 0; F[9 + o] = .4 * this.dc; F[10 + o] = 0; F[11 + o] = .1; }
    if (this.ib > 0) { const x = this.ib * 3; this.T[0] = 0; this.T[1] = clamp(b.ang[x + 1] / (K.spine[this.ib].side * RAD), -1, 1) * (K.blade.curl ?? .018); }
  }
  /** Fills a frame of the bench with the same fields as the other animals give, and the skeleton's own under f.rig. */
  frame(f) { f.P.set(this.P); f.Q.set(this.Qj); f.F.set(this.F); f.T.set(this.T); f.x = this.com[0]; f.y = this.com[1]; f.z = this.com[2]; f.yaw = this.yaw; f.pitch = this.pitch; f.roll = this.roll; f.v = this.v; f.phase = this.psi; f.amp = this.R; f.air = 0; f.breath = 0; f.mode = this.mode; f.cut = 0; f.dry = 0; f.com = this.com.slice(); f.vcom = this.vcom.slice();
    f.raw ||= {}; if (this.ij >= 0) { f.raw.jaw = this.jaw; f.raw.bite = [this.upper, Math.max(0, this.lift)]; f.raw.gorge = this.gorge; } if (this.eye) { if (f.raw.bite) f.raw.bite.push(0, this.gills || 0); const a = this.eye.a, l = this.lid; f.raw.eye = [l * l * (3 - 2 * l), a[0], a[1] * .8, a[2]]; }
    f.rig = { jaw: this.jaw, jawPull: this.body.pull[this.ij * 3 + 2] || 0, BP: this.BP.slice(), BQ: this.BQ.slice(), ang: this.ang.slice(), side: this.angL.slice(), twist: this.angT.slice(), rate: this.rate.slice(), torque: this.torque.slice(), load: this.load.slice(), wet: this.wetB.slice(), force: this.body.finF.slice(), feather: this.body.feather.slice(), power: { ...this.power }, thrust: this.thrust, drag: this.dragF, glide: this.glide, hz: this.hz, urge: this.wish.urge || 0, call: this.call, tired: this.tired, fin: this.body.finN.slice() }; return f; }
  /** Its own marks for the bench (marks.js). */
  marks(F, dt, act) { return swimMarks(F, this, dt, act); }
}
const T = [0, 0, 0], W = [0, 0, 0];
export { CARDS, H as STEP };
