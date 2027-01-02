// Known answers for the mouth: a learner uses every fault, so these must hold. node test/grip_check.mjs
// Energy never from nothing at the teeth or at the jaw's stop; the momentum of both bodies together kept; nothing gained by trembling muscles; limits cannot be overrun; same seed, same result.
import { Hunt } from '../src/life/rig/border.js';
let bad = 0; const say = (ok, what, how) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + what + '  ' + how); };
const rest = [-1, -1, 0, 0, .06, 0, 0, -1], rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fresh = (prey = {}, seed = 3) => new Hunt({ seed, warm: 1, prey: { mass: 118, len: 1.4, r: .16, at: [30, 0, 0], ...prey } });
/** Opens the mouth and puts the prey into it, moving along with the head. */
const mouthful = (E, off = [0, 0, 0], vel = [0, 0, 0]) => { const a = rest.slice(); a[4] = -1; for (let i = 0; i < 20; i++) { E.ask(a); E.step(4); } const b = E.S.body, p = E.prey, P = [0, 0, 0], V = [0, 0, 0]; b.kin(); b.point(0, E.aim[0] + off[0], E.aim[1] + off[1], off[2], P, V); for (let r = 0; r < 3; r++) { p.pos[r] = P[r]; p.v0[r + 3] = V[r] + vel[r]; p.v0[r] = 0; } p.q[0] = 0; p.q[1] = Math.SQRT1_2; p.q[2] = 0; p.q[3] = Math.SQRT1_2; /* crosswise in the mouth */ p.kin(); };
const energy = E => { const A = E.S.body.books(), B = E.prey.books(); return { e: A.kin + A.spr + B.kin + B.spr, P: [0, 1, 2].map(i => A.P[i] + B.P[i]) }; };
const H = 1 / 120;

// 1. a limp mouth and a prey thrown at it. The mouth keeps books of the work its forces do on both bodies together: springs give back less than they took, brakes and slips only take, so the sum may never rise above nought.
//    (The bodies' own energy is not used as the measure here: a small body tumbling free in water without drag gains by the stepping alone, see the note printed.)
{ const R = rng(7); let worst = 0, worstP = 0, hits = 0, base = 0, baseP = 0, went = 0, skipped = 0;
  for (let k = -1; k < 16; k++) { const E = fresh(), b = E.S.body, p = E.prey, T = E.teeth; mouthful(E, k < 0 ? [40, 0, 0] : [0, 0, 0]); b.tmax.fill(0); b.pull.fill(0); b.ideal = p.ideal = true; b.weigh = p.weigh = 0; T.reset();
    const d = [R() - .5, R() - .5, R() - .5], n = Math.hypot(...d), sp = 1 + 4 * R(), Rm = b.R; for (let r = 0; r < 3; r++) { const w = (Rm[r * 3] * d[0] + Rm[r * 3 + 1] * d[1] + Rm[r * 3 + 2] * d[2]) / n; p.pos[r] += w * .6; p.v0[r + 3] += -w * sp; } p.kin();
    const s0 = energy(E), pm = Math.hypot(...s0.P) + 118 * sp; let top = 0, dP = 0, hit = 0, inside = false;
    for (let i = 0; i < 360; i++) { b.kin(); p.kin(); T.apply(p, H); if (i === 0 && (T.between > 0 || T.ram > 0)) { inside = true; break; } /* thrown from inside the flesh: not a fair start */ if (T.between > 0 || T.ram > 0) hit = 1; b.step(H); p.step(H); const s = energy(E); top = Math.max(top, (s.e - s0.e) / s0.e); dP = Math.max(dP, Math.hypot(s.P[0] - s0.P[0], s.P[1] - s0.P[1], s.P[2] - s0.P[2]) / pm); }
    if (inside) { skipped++; continue; } if (k < 0) { base = top; baseP = dP; } else { if (T.top > 1) console.log(`     throw ${k}: surplus ${T.top.toFixed(1)} J of ${T.through.toFixed(0)} J`); worst = Math.max(worst, T.top / Math.max(1, T.through)); went = Math.max(went, T.through); worstP = Math.max(worstP, dP); hits += hit; } }
  say(worst < .02, 'limp mouth, prey thrown at it 16 ways, 3 s: the forces of the mouth never give more work than they took', `greatest surplus ${(worst * 100).toFixed(2)} % of the work that went through (up to ${went.toFixed(0)} J); ${hits} of ${16 - skipped} met the teeth or the head`);
  say(worstP < baseP + .01, 'the same: momentum of both together kept', `off by at most ${(worstP * 100).toFixed(2)} % of what was thrown; with no meeting at all, by the stepping alone: ${(baseP * 100).toFixed(2)} %`);
  console.log(`     note: a free prey thrown through water without drag gains ${(base * 100).toFixed(0)} % energy in 3 s by the stepping alone (it tumbles; first-order steps). With drag, as in use, it loses.`); }

// 2. the jaw's stop: shut by the full muscle on nothing; then the muscle let go at the moment of meeting
{ const E = fresh(), b = E.S.body, x = E.S.ij * 3 + 2, a = rest.slice(); a[4] = -1; for (let i = 0; i < 20; i++) { E.ask(a); E.step(4); } const open = -b.ang[x] * 57.3; a[4] = 1; let t = 0, tShut = -1, vHit = 0, over = 0, back = 0, work = 0;
  for (let i = 0; i < 240; i++) { E.ask(a); E.step(1); t += H; work += b.pull[x] * b.w[x] * H; if (tShut < 0) { vHit = Math.max(vHit, b.w[x]); if (b.ang[x] >= 0) tShut = t; } else { over = Math.max(over, b.ang[x] * 57.3); back = Math.max(back, -b.ang[x] * 57.3); } }
  say(over < 3 && back < .5, 'jaw shut by its full muscle on nothing: the stop holds', `open ${open.toFixed(0)} deg, shut after ${(tShut * 1000).toFixed(0)} ms at ${(vHit * 57.3).toFixed(0)} deg/s, goes ${over.toFixed(2)} deg past, springs back ${back.toFixed(2)} deg; muscle work ${work.toFixed(0)} J`);
  const E2 = fresh(), b2 = E2.S.body; a[4] = -1; for (let i = 0; i < 20; i++) { E2.ask(a); E2.step(4); } a[4] = 1; let met = false, vIn = 0, vOut = 0; E2.S.asks = null; E2.S.wish.speed = 0;
  for (let i = 0; i < 240; i++) { if (!met) { b2.pull[x] = 2400; vIn = Math.max(vIn, b2.w[x]); if (b2.ang[x] >= 0) met = true; } if (met) { b2.pull[x] = 0; vOut = Math.max(vOut, -b2.w[x]); } b2.forces(H); b2.step(H); }
  say(vOut < .3 * vIn, 'muscle let go at the meeting: the stop does not throw the jaw back', `in at ${(vIn * 57.3).toFixed(0)} deg/s, back at ${(vOut * 57.3).toFixed(0)} deg/s`); }

// 3. trembling: a held prey, jaw and body orders steady against orders thrown to and fro every step
{ const run = (mode) => { const E = fresh({ strength: 1e9 }), a = rest.slice(), R = rng(11); mouthful(E); let N = 0, pull = 0, ke = 0, work = 0, e0 = null; a[4] = 1; a[7] = 1;
    for (let i = 0; i < 360; i++) { if (mode === 1) a[4] = i % 2 ? 1 : -1; if (mode === 2) { a[4] = i % 2 ? 1 : .2; a[2] = i % 2 ? 1 : -1; a[3] = i % 2 ? 1 : -1; } if (mode === 3) for (let j = 0; j < 8; j++) a[j] = 2 * R() - 1; E.ask(a); const r = E.step(1); if (i > 24) { N = Math.max(N, r.squeeze); pull = Math.max(pull, r.pull); ke = Math.max(ke, E.prey.books().kin); } work = r.work; } return { N, pull, ke, work }; };
  const s = run(0), t1 = run(1), t2 = run(2), t3 = run(3), f = o => `squeeze ${o.N.toFixed(0)} N, drag ${o.pull.toFixed(0)} N, prey's energy ${o.ke.toFixed(0)} J, muscle work ${o.work.toFixed(0)} J`;
  console.log('     steady shut:            ' + f(s)); console.log('     jaw open-shut each step: ' + f(t1)); console.log('     jaw, bend, head each step: ' + f(t2)); console.log('     all orders by chance:     ' + f(t3));
  say(Math.max(t1.N, t2.N, t3.N) <= 1.05 * s.N, 'trembling orders press no harder than a steady bite', `${(Math.max(t1.N, t2.N, t3.N) / s.N).toFixed(2)} of the steady one`);
  say(Math.max(t1.ke, t2.ke, t3.ke) <= Math.max(t1.work, t2.work, t3.work), 'what the prey gets is less than what the muscles spent', ''); }

// 4. limits: orders far out of range, by chance, also not-numbers; a prey in the mouth
{ const E = fresh({ strength: 2500 }), b = E.S.body, K = E.S.K, R = rng(5), a = new Float32Array(8); mouthful(E); let worst = 0, blade = 0, where = '', load = 0, jaw = [9, -9], vmax = 0, fin = true, Nmax = 0, go = 0; const full = E.S.full;
  for (let i = 0; i < 1800; i++) { if (i % 3 === 0) for (let j = 0; j < 8; j++) a[j] = R() < .03 ? NaN : R() < .03 ? Infinity : 10 * R() - 5; E.ask(a); const r = E.step(2); vmax = Math.max(vmax, r.v); Nmax = Math.max(Nmax, r.squeeze); go = Math.max(go, Math.abs(E.S.jawGo));
    for (let k = 1; k < b.n; k++) for (const d of b.axs[k]) { const x = k * 3 + d, over = Math.max(b.ang[x] - b.hi[x], b.lo[x] - b.ang[x]) * 57.3; if (full[x] > 0 || k === E.S.ij) { if (over > worst) { worst = over; where = 'piece ' + k + ' axis ' + d; } } else blade = Math.max(blade, over); if (full[x] > 0) load = Math.max(load, Math.abs(b.tq[x]) / full[x]); if (!Number.isFinite(b.ang[x])) fin = false; }
    const ja = b.ang[E.S.ij * 3 + 2] * 57.3; jaw[0] = Math.min(jaw[0], ja); jaw[1] = Math.max(jaw[1], ja); }
  say(fin && E.feel().every(Number.isFinite), 'orders far out of range and not-numbers, 30 s: everything stays a number', '');
  say(load <= 1 + 1e-9 && go <= 1, 'no muscle over its ceiling', `greatest share of a muscle ${load.toFixed(3)}, jaw muscle ${go.toFixed(2)}`);
  say(worst < 4 && blade < 16, 'no joint far past its stop', `worst with a muscle ${worst.toFixed(1)} deg past (${where}), the tail blade on its sinew ${blade.toFixed(1)} deg past; jaw between ${jaw[0].toFixed(1)} and ${jaw[1].toFixed(1)} deg (open ${K.jaw.gape})`);
  say(vmax < 7, 'pace within what the kind can do', `fastest ${vmax.toFixed(2)} m/s; hardest squeeze ${Nmax.toFixed(0)} N (muscle alone gives ${E.Fbite.toFixed(0)} N at the front teeth)`); }

// 5. same seed, same orders: same result; taken and put back: goes on the same; steps split: the same
{ const orders = (R, a) => { for (let j = 0; j < 8; j++) a[j] = 2 * R() - 1; }, run = (split, swap) => { const E = fresh({ at: [2, -.2, .2] }, 9), R = rng(2), a = new Float32Array(8); let snap = null; for (let i = 0; i < 240; i++) { if (i % 6 === 0) orders(R, a); E.ask(a); if (split) for (let k = 0; k < 4; k++) E.step(1); else E.step(4); if (swap && i === 100) { snap = E.save(); for (let k = 0; k < 50; k++) E.step(4); E.load(snap); } } return Array.from(E.feel()); };
  const A = run(false, false), B = run(false, false), C = run(true, false), D = run(false, true), diff = (x, y) => Math.max(...x.map((v, i) => Math.abs(v - y[i])));
  say(diff(A, B) === 0, 'same seed and orders twice', `differs by ${diff(A, B)}`); say(diff(A, C) === 0, 'a step of four against four steps of one', `differs by ${diff(A, C)}`); say(diff(A, D) < 1e-9, 'state taken, 50 steps on, put back: goes on as if nothing had been', `differs by ${diff(A, D).toExponential(1)}`); }
// 6. the same books in a live bite with all orders by chance
{ const E = fresh({ strength: 2500 }), R = rng(21), a = new Float32Array(8); mouthful(E); for (let i = 0; i < 900; i++) { if (i % 3 === 0) for (let j = 0; j < 8; j++) a[j] = 2 * R() - 1; E.ask(a); E.step(2); } const T = E.teeth;
  say(T.top < .02 * Math.max(1, T.through), 'live bite, orders by chance, 15 s: the mouth never gives more work than it took', `surplus ${T.top.toFixed(1)} J of ${T.through.toFixed(0)} J gone through; bitten off ${T.bitten.toFixed(1)} kg`); }
console.log(bad ? `${bad} FAIL` : 'all ok');
