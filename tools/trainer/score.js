// What counts, and how much. Every part is a number of about 0 to 1, times its weight; the sum is what the trainer makes larger. Positive: what it is to get. Negative: what it costs or looks wrong.
// The prey's energy is never rewarded (the stepping gives a tumbling prey some for nothing).
import { G } from './goals.js';
export const W = {
  // step 1: a course and a depth, calmly
  course: [1.2, 'goes the way it is to go (mean over the second half, and a little over the first)'],
  depth: [1.2, 'comes to the depth it is to keep and stays there'],
  pace: [.8, 'swims at its own pace (given to it, .75 to 1.5 m/s)'],
  // steps 2 to 5: to get somewhere and close the mouth on it
  come: [.5, 'how near the mouth came at the nearest: a slope to climb from afar'],
  reach: [1.2, 'the point, or the prey, was in the mouth'],
  quick: [1.2, 'the sooner the better (share of the time left when it got there): at .5 it crept up to everything at walking pace, a burst never paid'],
  snap: [1, 'the mouth was open when it arrived and shut on it at once'],
  // steps 3 to 5
  hold: [1.2, 'both rows of teeth in it (full after .5 s in all)'],
  kilos: [1.5, 'a piece came off (full at one piece; more pieces count half)'],
  tug: [.8, 'how near it came to tearing: greatest pull (mean over .1 s) against what the flesh bears. A slope towards the first piece; a force, not an energy'],
  calm: [1, 'step 5, one that lets go: after the miss it finds back to its own pace, level, mouth shut'],
  // what it costs
  work: [-.35, 'muscle work a kilogram of body: 0 at the cost of cruising, 1 at 30 J/kg when calm, at 60 J/kg on the hunt (some 5 s of full use)'],
  bend: [-.3, 'a lasting bend ordered while the target lies straight ahead and nothing is held'],
  gape: [-1, 'mouth open further away than .6 lengths from anything'],
  tremble: [-1.5, 'orders that shake from step to step (second difference), worst for the tail and the jaw'],
  lean: [-.6, 'lies on its side for no reason (beyond 15 degrees, target ahead; calm: also nose up or down): it took to creeping along at 37 degrees'],
  clench: [-.25, 'presses the jaws together with nothing near: a shut mouth needs a twentieth of the muscle, it used eight tenths'],
  // likeness, from the sheets
  beat: [-.5, 'calm: the beat is that of its pace, speed = 1.96 beats + .28 (sheet 6), at 4.8 m'],
  stroke: [-.4, 'calm: size of the stroke near the one that gives the sweep of .17 to .19 lengths (sheet 6): .7 to 1.3 of the cruising stroke, or none at all'],
  glide: [-.3, 'calm and on its way down steeper than 6 degrees it glides (sheet 6: nearly every descent): beating then costs'],
  rush: [-.3, 'calm: the fast muscle lies idle'],
  bite: [-.6, 'the mouth is open .5 to 1.7 s for a bite (sheet 6 and 10: open in .14 s, snout up, shut again): longer or standing open costs'],
  // from a measured film of one bite (sheet 11): wide bands, since one film is one bite, not the rule
  rear: [.5, 'it rears to bite: the head bent up and aside against the trunk by 20 to 50 degrees while the jaws close (film: 35), the trunk nearly level'],
  swing: [.3, 'the whole front of the body goes round after the head, 20 to 90 degrees, once the jaws are nearly shut (film: 50 in about a second)'],
  coast: [1.4, 'after the bite it glides: no beating, jaws loose, not pressed together, for two seconds (film: several)'],
  early: [-.8, 'mouth wide open for longer than it takes: seconds of it while the meeting is still more than .55 s away'],
  burst: [1.2, 'comes in as hard as its mood says: from 1.4 m/s when curious to four fifths of what this body can reach over that way when furious (burst.mjs)'],
  time: [1, 'a bite takes its time: 1.1 s from the mouth a fifth open until it is shut, for a shark of 4.8 m (Tricas and McCosker: .75 to 1.7, mean 1, smaller ones); .9 to 1.45 is all the same. Before, the quickest got the most, and that is what it learned: no weight in it (user)'],
  carry: [.9, 'the body follows its head: in film the trunk comes up by some ten degrees as the jaws shut, then comes level again within two seconds. Ours dived away nose down'],
  settle: [1.3, 'earned only by a bite (as a cost it taught the shark to keep its mouth shut): once the jaws are shut and nothing is held the head comes down into line within half a second or so (film); it stayed reared up for two, like a pose. Aside it may still bend: that is the swing'],
  wallow: [-.7, 'speed comes from beating faster, not from sweeping wider: strokes larger than the body itself takes at that beat (1.3 cruising strokes at .4 a second, 2.3 from 2 a second up), unless it is turning hard'],
  lip: [-.8, 'upper jaw pushed out with nothing near and no bite behind it: it swam about with it a third out'],
  shake: [.5, 'while it holds: the front body swings .7 to 1.7 times a second (sheet 10f: 1 to 1.4), 15 to 50 degrees wide'],
};
Object.assign(W, { sway: [0, 'holding on, the front of the body swings about the grip, slowly and wide (tiger shark)'], roll: [0, 'holding on, it rolls about its length'], quiet: [0, 'holding on it does not thrash: turnings of the chest slower than a radian a second'] }); for (const k in G.W) W[k][0] = G.W[k];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mod = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), DT = 1 / 30;
const TW = [1, 1, 1, .6, 1, .6, .6, .6];

export const judge = {
  start(E, q, c) { Object.assign(c, { n: 0, eC: 0, eD: 0, eV: 0, wS: 0, bend: 0, gape: 0, trem: 0, lean: 0, clench: 0, beat: 0, stroke: 0, glide: 0, rush: 0, calmN: 0, open: 0, reachT: 0, mouth: 0, snapV: 0, heldT: 0, heldAt: 0, after: 0, a1: new Float32Array(8), a2: new Float32Array(8), px: null, sw: [], yaw0: 0, dirN: 0, lastTurn: 0, amp: 0, swings: 0, bitten: 0, calmS: 0, calmT: 0, lip: 0, early: 0, wallow: 0, stN: 0, st: 0, vIn: 0, vL: [], rear: 0, shutT: 0, hd0: 0, sw1: 0, co: 0, coN: 0 }); },
  tick(E, q, c, a, r) { const S = E.S, K = S.K, L = c.L, calm = !!q.line || (q.dodge && q.will.patience < 0 && c.dodged !== undefined && c.t > c.dodged + 2), kL = K.len / L; c.n++;
    if (c.n > 2) { let s = 0; for (let i = 0; i < 8; i++) { const d = a[i] - 2 * c.a1[i] + c.a2[i]; s += TW[i] * d * d; } c.trem += s; } c.a2.set(c.a1); c.a1.set(a);
    if (!calm && !c.reachT && !r.held && S.jaw > .25 && c.d * L / Math.max(.4, S.v) > G.early) c.early += 1;
    const ahead = c.ax > .96 * c.d, open = S.jaw; if (ahead && !r.held) { c.bend += a[2] * a[2]; c.lean += clamp((Math.hypot(S.rf, q.line ? S.pf : 0) - .26) / .5, 0, 1); } const past = c.shutT && c.t - c.shutT < 3.5; if (c.d > G.near) { c.gape += past && open < .3 ? 0 : clamp(open * 3 - .15, 0, 1); if (!past) c.lip += clamp(S.upper * 2.5 - .2, 0, 1); }
    if (!calm && c.ax > .8 * c.d || c.shutT) c.wallow += clamp((S.R - (1.3 + clamp((S.hz * L / K.len - .4) / 1.6, 0, 1))) * .9, 0, 1);
    const B = S.body.R, tk = 4 * 9, hd = Math.atan2(-B[tk + 6], B[tk]); /* the trunk behind the breast fins */
    if (c.reachT && !c.shutT) { if (c.t - c.reachT < 1 && c.wide > .35) { c.rear = Math.max(c.rear, Math.acos(clamp(B[0] * B[tk] + B[3] * B[tk + 3] + B[6] * B[tk + 6], -1, 1)) * (1 - clamp((Math.abs(Math.asin(clamp(B[tk + 3], -1, 1))) - .45) / .5, 0, 1))); } if (open < .2 && c.wide > .35 && !r.held) { c.shutT = c.t; c.hd0 = hd; } }
    if (c.shutT && !r.held) { const u = c.t - c.shutT; if (u > .45 && u < 2.6) { const up = Math.asin(clamp(B[0] * B[tk + 1] + B[3] * B[tk + 4] + B[6] * B[tk + 7], -1, 1)) * 57.3; c.stN++; c.st += clamp((Math.abs(up) - 5) / 36, 0, 1); } if (u < 1.8) c.sw1 = Math.max(c.sw1, Math.abs(mod(hd - c.hd0))); if (u > .4 && u < 2.4) { c.coN++; c.co += .6 * (1 - clamp((S.R - .1) / 1.1, 0, 1)) + .2 * (1 - clamp(open * 4 - 1.2, 0, 1)) + .2 * (1 - clamp((a[4] - .15) * 1.5, 0, 1)); /* a sum, not a product: so each has a slope to climb */ } } if (!calm && !c.reachT && !r.held) { c.vL.push(S.v); if (c.vL.length > 20) c.vL.shift(); } else if (!c.vIn && c.vL.length) c.vIn = Math.max(...c.vL); if (c.d > .3 && !r.held) c.clench += clamp((a[4] - .2) * 1.5, 0, 1); if (open > .25) c.open += DT; if (!c.shutT || open > .2) { if (open > .2) { c.on1 ||= c.t; c.last1 = c.t; } else if (!c.reachT) c.on1 = 0; }
    if (!calm && (c.reachT || c.shutT) && !r.held) { const nose = Math.asin(clamp(B[tk + 3], -1, 1)) * 57.3; if (!c.shutT) c.nose0 = nose; else { const u = c.t - c.shutT; if (u < 2.6) { const w = clamp(1 - u / 1.6, 0, 1), up = Math.max(0, (c.nose0 || 0)) + 12, lo = w * Math.min(0, (c.nose0 || 0)) - 3, hi = 6 + w * up; c.crN = (c.crN || 0) + 1; c.cr = (c.cr || 0) + Math.exp(-((Math.max(0, lo - nose, nose - hi) / 9) ** 2)); } } }
    if (calm) { const hz = S.hz / kL, v = Math.max(.3, S.vf), law = (v - K.beat.law[1]) / K.beat.law[0], R = S.R; c.calmN++; const go = R > .15; if (go) c.beat += clamp(Math.abs(hz / Math.max(.15, law) - 1) - .2, 0, 1); c.stroke += go ? clamp(Math.max(.7 - R, R - 1.3, 0) * 1.5, 0, 1) : 0; c.rush += a[7] > -1 ? (a[7] + 1) / 2 : 0;
      const sink = q.line ? c.y - S.com[1] < -.1 * L : false; if (sink) c.glide += clamp(R, 0, 1); }
    if (q.line) { const w = c.t > .5 * q.T ? 1 : .25, e = Math.abs(mod(S.course - c.yaw)), ed = Math.abs(S.com[1] - c.y) / L; c.wS += w; c.eC += w * (.5 * Math.exp(-e / .5) + .5 * Math.exp(-((e / .12) ** 2))); c.eD += w * (.5 * Math.exp(-ed / .3) + .5 * Math.exp(-((ed / .06) ** 2))); c.eV += w * Math.exp(-(((S.vf - q.will.pace) / .2) ** 2) / 2); return; }
    // nearest the mouth came, looked up between the steps as well
    const P = [c.ax, c.ay, c.az]; let d = c.d; if (c.px) { const Q = c.px, x = P[0] - Q[0], y = P[1] - Q[1], z = P[2] - Q[2], s = clamp(-(Q[0] * x + Q[1] * y + Q[2] * z) / (x * x + y * y + z * z || 1), 0, 1); d = Math.hypot(Q[0] + s * x, Q[1] + s * y, Q[2] + s * z); } c.px = P;
    const lost = q.dodge && c.dodged === undefined, thick = q.ghost ? 0 : .5 * E.prey.r / L; d = Math.max(0, d - thick); if (!lost) c.near = Math.min(c.near, d);
    if (d < G.at && !lost && !c.reachT) { c.reachT = c.t; c.wide = 0; } if (d < G.in && !lost) c.wide = Math.max(c.wide || 0, open); /* how far open with it inside */
    if (c.reachT && c.wide > .35 && !c.snapV && open < .2 && c.t - c.reachT < G.snap - .1 && (q.ghost ? c.d < .25 : true)) c.snapV = clamp(c.wide * 1.3, 0, 1) * clamp((G.snap - (c.t - c.reachT)) / .3, 0, 1);
    if (r.held) { if (!c.heldAt) { c.heldAt = c.t; c.reachT ||= c.t; } c.heldT += DT; if (!q.ghost) c.snapV = Math.max(c.snapV, clamp(.5 + .5 * Math.min(1, r.squeeze / E.Fbite), 0, 1)); const w = S.yr; /* swings of the front body: turnings of the chest to and fro */ const g = E.S.body.w ? turnOf(S) : w; if (c.gs && Math.sign(g) !== c.gs && Math.abs(g) > .15) { c.swings++; c.sw.push(c.amp); c.amp = 0; } if (Math.abs(g) > .15) c.gs = Math.sign(g); c.amp += Math.abs(g) * DT; } else { c.gs = 0; c.amp = 0; }
    if (r.held && G.sway) feelWorry(S, c);
    c.bitten = r.bitten; c.pl = (c.pl || 0) + (r.pull - (c.pl || 0)) / 3; c.tug = Math.max(c.tug || 0, Math.min(1, c.pl / E.prey.strength)); if (calm) { c.calmT++; c.calmS += Math.exp(-(((S.vf - q.will.pace) / .35) ** 2) / 2) * (open < .12 ? 1 : .3) * Math.exp(-((S.gf / .35) ** 2)); }
    if (q.ghost && c.reachT && c.t - (c.shutT || c.reachT) > (c.shutT ? 2.5 : 1.2)) c.over = true; // done: what comes of a bite has been seen
  },
  /** Gives { total, parts, facts }. Parts before their weights. */
  end(E, q, c) { const p = {}, n = Math.max(1, c.n), perKg = E.work / E.S.mass, cn = Math.max(1, c.calmN), full = E.work >= 0 && Number.isFinite(E.work);
    if (!full || !Number.isFinite(c.d)) return { total: -5, parts: {}, facts: { broken: true } };
    if (q.line) { p.course = c.eC / c.wS; p.depth = c.eD / c.wS; p.pace = c.eV / c.wS; p.glide = c.glide / cn; }
    else { const quit = q.dodge && q.will.patience < 0; if (quit) p.calm = c.calmT ? c.calmS / c.calmT : 0; else { p.come = Math.exp(-c.near / .5); p.reach = c.reachT ? 1 : .6 * Math.exp(-((c.near / .1) ** 2)); p.quick = (c.reachT ? 1 - c.reachT / q.T : 0) * (q.step < 4 ? .3 + .7 * q.will.eager : 1); p.snap = c.snapV; if (!q.ghost) { p.hold = Math.min(1, c.heldT / (q.step === 4 ? G.hold : .5)); p.tug = c.bitten ? 1 : c.tug || 0; const k = c.bitten / (E.prey.pieceKg || 1); p.kilos = Math.min(1, k) + .5 * clamp(k - 1, 0, 2); } }
      if (q.step === 4 && G.sway) worry(p, c); else if (q.step === 4 && c.heldT > .8) { const rate = c.swings / 2 / c.heldT, wide = c.sw.length ? c.sw.reduce((s, x) => s + x, 0) / c.sw.length * 57.3 : 0; p.shake = Math.exp(-((Math.max(0, .7 - rate, rate - 1.7) / .4) ** 2)) * clamp(wide / 15, 0, 1) * clamp((90 - wide) / 40, 0, 1); c.rate = rate; c.wideS = wide; } p.bite = q.step === 4 && G.sway ? 0 : clamp((c.open - G.open) / 2, 0, 1.5); { const T1 = c.on1 && c.shutT && c.wide > .35 ? (c.last1 - c.on1) / Math.sqrt(c.L / G.kL) : 0; p.time = T1 && !c.heldT ? Math.exp(-((Math.max(0, G.keep[0] - T1, T1 - G.keep[1]) / .22) ** 2)) : c.heldT ? .8 : 0; c.T1 = T1; } p.carry = c.crN > 8 ? c.cr / c.crN : 0; p.lip = c.lip / n; p.wallow = c.wallow / n; p.settle = c.stN > 8 ? 1 - Math.min(1, c.st / c.stN) : 0; if (q.step === 2 || q.step === 3) { const seen = clamp(c.coN / 40, 0, 1), D = 57.3; { const e = q.will.eager, C = G.come, can = Math.min(C.top, C.from + C.per * q.at.d), want = Math.max(C.slow, C.slow + (C.share * can - C.slow) * e); p.burst = c.reachT ? Math.exp(-(((c.vIn - want) / (.30 * want)) ** 2)) * .7 + .3 * clamp(c.vIn / want, 0, 1) : 0; c.want = want; } p.rear = c.snapV ? clamp(c.rear * D / G.rear[0], 0, 1) * clamp((G.rear[1] - c.rear * D) / G.rear[2], 0, 1) : 0; p.swing = seen * clamp(c.sw1 * D / G.swing[0], 0, 1) * clamp((G.swing[1] - c.sw1 * D) / G.swing[2], 0, 1); p.coast = c.coN ? seen * c.co / c.coN : 0; } }
    if (c.calmN) { p.beat = c.beat / cn; p.stroke = c.stroke / cn; p.rush = c.rush / cn; } p.work = clamp(perKg / (q.line ? 30 : q.step < 4 ? G.work[0] + G.work[1] * q.will.eager : 60) - .01 * c.t / 10, 0, 3); p.bend = c.bend / n; p.gape = c.gape / n; p.early = Math.min(2, c.early / 30); p.tremble = Math.min(2, c.trem / n * 2); p.lean = c.lean / n; p.clench = c.clench / n;
    let total = 0; for (const k in p) total += W[k][0] * p[k]; return { total, parts: p, facts: { thick: q.prey ? q.prey.r / (.082 * c.L) : 0, t: c.t, near: c.near, reached: !!c.reachT, reachT: c.reachT, snap: c.snapV > .4, held: c.heldT, kg: c.bitten, jPerKg: perKg, rate: c.rate, wide: c.wideS, tired: E.S.tired, rear: c.rear * 57.3, swing: c.sw1 * 57.3, shut: c.shutT, vIn: c.vIn, want: c.want, eager: q.will.eager, rolled: c.rolled } }; },
};
/** Turning of the chest about the world's upright, rad/s. */
function turnOf(S) { const b = S.body, i = S.ic, v = b.v, R = b.R; return R[i * 9 + 3] * v[i * 6] + R[i * 9 + 4] * v[i * 6 + 1] + R[i * 9 + 5] * v[i * 6 + 2]; }
/** The tiger's way with something it cannot bite through (one film of a turtle taken at the surface): the front of the body goes to and fro about the grip, round or up and down, one swing in some four seconds, and now and then it rolls. Turning points are counted only once it has gone back by 8 degrees: a shiver is no swing. */
function feelWorry(S, c) { const R = S.body.R, i = S.ic * 9, v = S.body.v, j = S.ic * 6, q = c.wo ||= { t: 0, yaw: 0, pitch: 0, roll: 0, lo: 0, hi: 0, y: [0, 0, 0, 0], p: [0, 0, 0, 0], amps: [], fast: 0, n: 0, still: 0 }, w = [turnOf(S), v[j + 2], v[j]]; q.t += DT; q.n++; q.yaw += w[0] * DT; q.pitch += w[1] * DT; q.roll += w[2] * DT; q.lo = Math.min(q.lo, q.roll); q.hi = Math.max(q.hi, q.roll); q.fast += clamp(Math.hypot(w[0], w[1]) / G.rollRate - 1, 0, 1) + clamp(Math.abs(w[2]) / (1.2 * G.rollRate) - 1, 0, 1);
  for (const [k, x] of [['y', q.yaw], ['p', q.pitch]]) { const z = q[k]; /* way, last turning point, farthest since, swings */ if (!z[0]) { if (Math.abs(x - z[1]) > .14) { z[0] = Math.sign(x - z[1]); z[2] = x; } } else if ((x - z[2]) * z[0] > 0) z[2] = x; else if (Math.abs(x - z[2]) > .14) { q.amps.push(Math.abs(z[2] - z[1]) * 57.3); z[1] = z[2]; z[0] = -z[0]; z[2] = x; z[3]++; } } }
function worry(p, c) { const q = c.wo, A = G.sway; if (!q || q.t < 1) { p.sway = p.roll = p.quiet = 0; return; } const sure = clamp(q.t / G.hold, 0, 1), half = Math.max(q.y[3], q.p[3]) + .5 * (q.y[0] || q.p[0] ? 1 : 0), rate = half / 2 / q.t, wide = q.amps.length ? q.amps.reduce((s, x) => s + x, 0) / q.amps.length : Math.max(Math.abs(q.yaw), Math.abs(q.pitch)) * 57.3;
  p.sway = sure * Math.exp(-((Math.max(0, A.rate[0] - rate, rate - A.rate[1]) / .12) ** 2)) * clamp(wide / A.wide[0], 0, 1) * clamp((A.wide[1] + 30 - wide) / 30, 0, 1); p.roll = sure * clamp((q.hi - q.lo) * 57.3 / G.roll, 0, 1); p.quiet = sure * (1 - clamp(q.fast / q.n * 2, 0, 1)); c.rate = rate; c.wideS = wide; c.rolled = (q.hi - q.lo) * 57.3; }
