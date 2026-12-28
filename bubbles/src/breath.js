// One breath: single bubbles of all sizes in water that they set moving. Nothing here knows what time of the breath it is:
// order of events comes from buoyancy, drag, wakes, films that drain, turbulence that tears. No drawing in this file.
// Big ones (over 16 mm) are bodies with tilt, flattening and dome shape ("lumps"); smaller ones travel in parcels of n equal bubbles.
import { G, RHO, SIG, NU, Eo, cdTomiyama, eLoth, uTomiyama } from './published.js';
import { Water } from './breathwater.js';
const { sqrt, exp, sin, cos, PI, abs, min, max, log, hypot, cbrt } = Math;
const cl = (x, a, b) => x < a ? a : x > b ? b : x, sst = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const NL = 44, NP = 6400, NSUB = 24, DL = .016;
const PA = 101325, vol = (d) => PI / 6 * d * d * d, dia = (V) => cbrt(6 * V / PI);

// what one bubble of a size does in still water, by steps of 4 % in diameter from .2 mm
const NT = 128, D0 = .0002, LQ = log(1.04), TU = new Float32Array(NT), TE = new Float32Array(NT), TL = new Float32Array(NT); for (let i = 0; i < NT; i++) { const d = D0 * 1.04 ** i, U = uTomiyama(d, 'slight'), eo = Eo(d); TU[i] = U; TE[i] = eLoth(RHO * U * U * d / SIG);
  const eh = eo * (1 + .163 * eo ** .757) ** (2 / 3), f = eh < 10 ? .00105 * eh ** 3 - .0159 * eh * eh - .0204 * eh + .474 : -.27; TL[i] = eh < 4 ? min(.288 * Math.tanh(.121 * U * d / NU), f) : f; } // side lift, Tomiyama 2002: turns round near 5 to 6 mm
const ti = (d) => cl(log(d / D0) / LQ, 0, NT - 1) | 0;
export const uStill = (d) => TU[ti(d)], eStill = (d) => TE[ti(d)];

export class Breath {
  constructor(o = {}) {
    let s = ((o.seed || 1) * 2654435761 >>> 0) || 1; this.rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    this.depth = o.depth || 12; this.w = new Water(o.nx, o.ny, o); this.grid = o.grid || 1 / 30; this.tg = 0; this.t = 0; this.end = o.end || 4.4; this.old = 0; this.full = o.full || 2000; this.live = 0;
    const F = (n, N) => { for (const k of n.split(' ')) this[k] = new Float32Array(N); };
    F('x y z rx ry rz tx ty tz m n d sp age n0 d0 q ex wv seed br wx wz wy wk wa wl wn', NP); this.tick = 0; this.np = 0; this.id = 0; // place, speed against the water, turbulence felt, air of one, number, size, spread, crossfade from an earlier number and size
    F('Lx Ly Lz Lrx Lry Lrz Lm LV Ls Lsv Lc Lcv Ltx Ltz Ltxv Ltzv Lq1 Lq2 Lq1v Lq2v Lt Lk La LE LU Lms Lwy Lseed Lhold Lyv Ltgt Lwx Lwz', NL); F('LA LAv LAn', NL * 4); this.Lp = new Int32Array(NL).fill(-1); this.Ldir = new Int8Array(NL); this.on = new Uint8Array(NL); this.film = new Float32Array(NL * NL); // film: how long two have been touching
    this.blown = 0; this.left = 0; this.jobs = []; this.tee = [-1, -1]; this.tv = [0, 0]; this.fineQ = 0; this.count = { join: 0, tear: 0, part: 0 }; this.kq = o.kq ?? 1; this.swim = o.swim ?? .14; this.fr = o.fr ?? .6;
  }
  g() { const r = this.rnd; return (r() + r() + r() - 1.5) * 2; }
  p0(y) { return PA / (PA + RHO * G * max(this.depth - y, 0)); }          // volume here for a volume at the surface
  breathe(V = 1.5, dur = 1.15) { const N = 64; let s = 0; const f = (a) => max(sin(PI * min(a, 1) ** .65), 0) ** .8; for (let i = 0; i < N; i++) s += f((i + .5) / N) / N; this.jobs.push({ V: V * 1e-3, dur, t: 0, f: (a) => f(a) / s }); }
  // ---- bodies come and go
  lump(m) { for (let i = 0; i < NL; i++) if (!this.on[i]) { this.on[i] = 1; for (const k of ['Lrx', 'Lry', 'Lrz', 'Ls', 'Lsv', 'Lc', 'Lcv', 'Ltx', 'Ltz', 'Ltxv', 'Ltzv', 'Lq1v', 'Lq2v', 'Lt', 'Lk', 'LU', 'Lms', 'Lhold', 'Lyv', 'Ltgt', 'Lwx', 'Lwy', 'Lwz']) this[k][i] = 0; for (let k = 0; k < 4; k++) { this.LA[4 * i + k] = this.LAv[4 * i + k] = this.LAn[4 * i + k] = 0; } for (let j = 0; j < NL; j++) this.film[i * NL + j] = this.film[j * NL + i] = 0; this.Lm[i] = m; this.Lp[i] = -1; this.Ldir[i] = 0; const f = this.rnd() * 6.283; this.Lq1[i] = .1 * cos(f); this.Lq2[i] = .1 * sin(f); this.Lseed[i] = this.rnd(); return i; } return -1; }
  parcel(x, y, z, d, n, m, sp) { if (this.np >= NP) return -1; const i = this.np++; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.rx[i] = this.ry[i] = this.rz[i] = this.tx[i] = this.ty[i] = this.tz[i] = 0; this.d[i] = d; this.m[i] = m; this.n[i] = n; this.sp[i] = sp; this.age[i] = 0; this.n0[i] = 0; this.d0[i] = 0; this.q[i] = 0; this.ex[i] = 1; this.wv[i] = 0; this.br[i] = 0; this.wk[i] = -1; this.seed[i] = this.rnd(); return i; }
  drop(i) { const j = --this.np; if (i !== j) for (const k of ['x', 'y', 'z', 'rx', 'ry', 'rz', 'tx', 'ty', 'tz', 'm', 'n', 'd', 'sp', 'age', 'n0', 'd0', 'q', 'ex', 'wv', 'br', 'seed', 'wx', 'wy', 'wz', 'wk', 'wa', 'wl', 'wn']) this[k][i] = this[k][j]; }
  air() { let s = this.left; for (let i = 0; i < this.np; i++) s += this.m[i] * this.n[i]; for (let i = 0; i < NL; i++) if (this.on[i]) s += this.Lm[i]; return s; }
  // air ma goes from a body at x, y, z into bubbles of about size d, in parcels of at most NSUB
  spray(x, y, z, r, ma, d, vx, vy, vz) { const p = this.p0(y), m1 = vol(d) / p, n = max(1, Math.round(ma / m1)); let left = n; while (left > 0) { const k = min(left, 14), a = this.rnd() * 6.283, q = r * sqrt(this.rnd()); const i = this.parcel(x + q * cos(a), y + (this.rnd() - .6) * r * .6, z + q * sin(a), dia(ma / n * p), k, ma / n, min(r * .7, .05)); if (i < 0) return left * ma / n; this.rx[i] = vx + .2 * this.g() * .5; this.ry[i] = vy; this.rz[i] = vz + .2 * this.g() * .5; left -= k; } return 0; }
  // size below the Hinze scale, number falling as d^-1.5 (Riviere 2022), two decades; by air, not by number
  fine(dH) { return max(dH * max(this.rnd(), 1e-4) ** (1 / 2.5), .0004); }
  // froth at the mouth: by number d^-3/2 up to 3.5 mm and d^-10/3 above (Deane and Stokes 2002, breaking waves), 1 to 14 mm; put in, not found
  froth() { const r = this.rnd; for (;;) { const d = .001 * 14 ** r(), f = d < .0035 ? (d / .0035) ** -.5 : (d / .0035) ** -2.333, n = d < .003 ? NSUB : d < .006 ? 14 : 6; if (r() * 1.9 * 14 < f * 14 * 14 / n) return d; } }
  source(h) {
    for (const J of this.jobs) { if (J.t >= J.dur) continue; const e = min(h, J.dur - J.t), Q = J.V / J.dur * J.f((J.t + e / 2) / J.dur); J.t += e; let dV = Q * e; if (J.t >= J.dur) dV = J.V - (J.got || 0); J.got = (J.got || 0) + dV; const p = this.p0(0); this.blown += dV / p; this.live = this.t;
      for (let s = 0; s < 2; s++) { const sx = s ? 1 : -1, x0 = this.swim * (J.t - J.dur / 2), x = x0 + sx * .04, qv = dV / 2; this.w.source(x, 0, 0, qv); let i = this.tee[s];
        // the rubber vane and the slit tear part of it to froth at once (share set by eye from a clip, not measured); the rest swells to the size at which its own rise pinches it off (Davidson and Schueler 1960)
        this.fineQ += qv * this.fr / p; while (this.fineQ > 0) { const d = this.froth(), w8 = this.np > 3800 ? 1.7 : 1, k = d < .003 ? NSUB : (d < .006 ? 14 : 6) * w8 | 0, m1 = vol(d) / p, r = .025 * sqrt(this.rnd()), a = 6.283 * this.rnd(); if (this.fineQ < k * m1) { if (this.rnd() < .5) break; else continue; } const q = this.parcel(x + r * cos(a), (this.rnd() - .6) * .02, r * sin(a), d, k, m1, .016); if (q < 0) break; this.fineQ -= k * m1; this.rx[q] = sx * .15 + .1 * this.g(); this.ry[q] = .1; this.rz[q] = .1 * this.g(); }
        if (i < 0) { i = this.lump(0); if (i < 0) { this.fineQ += qv * (1 - this.fr) / p; continue; } this.tee[s] = i; this.Lx[i] = x; this.Ly[i] = 0; this.Lz[i] = 0; this.Lhold[i] = 1; this.tv[s] = .5 + 1.1 * this.rnd(); }
        this.Lm[i] += qv * (1 - this.fr) / p; const V = this.Lm[i] * p, r = dia(V) / 2; this.Lx[i] = x + sx * r * .6; this.Ly[i] = r * .5;
        if (V > this.tv[s] * 1.138 * max(Q / 2, 2e-4) ** 1.2 / G ** .6 || J.t >= J.dur) { this.Lhold[i] = 0; this.Lrx[i] = sx * (.05 + .2 * this.rnd()); this.Lry[i] = .15; this.Lrz[i] = .22 * this.g(); this.tee[s] = -1; } } }
    if (this.fineQ > 0 && this.jobs.length && this.jobs[this.jobs.length - 1].t >= this.jobs[this.jobs.length - 1].dur) this.fineQ -= this.fineQ - this.spray(this.swim * this.jobs[0].dur / 2, 0, 0, .05, this.fineQ, .005, 0, .1, 0); if (this.jobs.length > 1 && this.jobs[0].t >= this.jobs[0].dur) this.jobs.shift();
  }
  // what the big ones do to the water close to them, which the grid cannot see: pushed aside in front, drawn along and in behind (as in bubble.js). Adds to W
  near(x, y, z, self) {
    const W = this.W, { on, Lx, Ly, Lz, La, LU, LE } = this; for (let q = 0; q < this.nl; q++) { const j = this.li[q]; if (j === self) continue; const a = La[j], dx = x - Lx[j], dy = y - Ly[j]; if (a < .008 || dx > 2.2 * a || dx < -2.2 * a || dy > 1.6 * a || dy < -7 * a) continue; const dz = z - Lz[j]; if (dz > 2.2 * a || dz < -2.2 * a) continue;
      const U = LU[j], s = -dy / a, rr = sqrt(dx * dx + dz * dz) / a, f = max(rr, .15) * a;
      if (s > -.3) { const b = s > 0 ? s : 0, k = .75 * U * (1 + b / 1.6) ** -1.1 * exp(-((rr / (1.05 + .18 * b)) ** 2)) * sst(-.3, .35, s) * (1 - sst(5, 7, s)); W[1] += k; const e = .45 * U * exp(-1.3 * b) * rr * exp(-rr * rr * .6) * sst(-.1, .5, s); W[0] -= e * dx / f; W[2] -= e * dz / f; }
      const e = 1.1 * U * exp(-(((s + .15) / .4) ** 2)) * exp(-((max(rr - .7, 0) / .5) ** 2)) * min(rr * 2, 1); W[0] += e * dx / f; W[2] += e * dz / f; if (s < -.2) W[1] += U * .6 * exp(-(((s + .7) / .4) ** 2)) * exp(-rr * rr * 1.5); }
  }
  step(dt) { const n = max(1, Math.ceil(dt * 60 - 1e-6)), h = dt / n; this.W = this.W || new Float32Array(3); this.li = this.li || new Int32Array(NL); for (let i = 0; i < n; i++) { this.t += h; this.source(h); this.lumps(h); this.pairs(h); this.parcels(h); this.tg += h; if (this.w.pend) this.w.finish(); else if (this.tg >= this.grid - 1e-6) { this.w.half(this.tg); this.tg = 0; } } }
  lumps(h) {
    this.nl = 0; for (let i = 0; i < NL; i++) if (this.on[i]) this.li[this.nl++] = i; const W = this.W;
    for (let q = 0; q < this.nl; q++) { const i = this.li[q], p = this.p0(this.Ly[i]), V = max(this.Lm[i] * p, 1e-9), d = dia(V), R = d / 2; this.LV[i] = V; this.Lt[i] += h;
      if (this.Lhold[i]) { this.La[i] = R; this.LE[i] = 1; this.LU[i] = .1; this.Lms[i] = this.Lm[i]; this.w.put(this.Lx[i], this.Ly[i], this.Lz[i], V, h, .1); continue; }
      const o = this.w.at(this.Lx[i], this.Ly[i], this.Lz[i]), sx5 = o[5], sz6 = o[6], up = o[1]; W[0] = o[0]; W[1] = o[1]; W[2] = o[2]; if (this.Ly[i] > this.w.top - .4) { const f = exp(-h / 2.5); this.Lwy[i] *= f; W[0] = this.Lwx[i] * f; W[1] = this.Lwy[i]; W[2] = this.Lwz[i] * f; } else this.Lwy[i] = up; this.Lwx[i] = W[0]; this.Lwz[i] = W[2];
      const kc = o[3], k = .3 * kc + .7 * this.w.at(this.Lx[i], this.Ly[i] + .7 * this.La[i] + .03, this.Lz[i])[3] + this.kq * max(kc - .02, 0), e = .93 * k ** 1.5 / this.w.lt; // mostly what it meets
      { const a = W[0], b = W[1], c = W[2]; this.near(this.Lx[i], this.Ly[i], this.Lz[i], i); W[0] = cl(W[0], a - .4, a + .4); W[1] = cl(W[1], b - .2, b + .7); W[2] = cl(W[2], c - .4, c + .4); } // several wakes at once do not add up without end
      // shape: flatness and dome by the momentary Weber number, with the pace of the real surface (same laws as bubble.js)
      const U = max(hypot(this.Lrx[i], this.Lry[i], this.Lrz[i]), .02), We = RHO * U * U * d / SIG, chi = exp(this.Ls[i]), a = R * chi ** (1 / 3) * 1.03, E = 1 / chi, ut = sqrt(k); this.La[i] = a; this.LE[i] = E; this.LU[i] = U;
      const w2 = 16 * Math.SQRT2 * chi * chi / (chi * chi + 1) ** 1.5 * SIG / (RHO * R ** 3) + max(this.Lc[i], 0) * G * 2.8 / a, w = sqrt(w2), sq = -log(eLoth(We)); this.osc(this.Ls, this.Lsv, i, sq, w2, .12 * U / a + .05 * w, h); this.Ls[i] = cl(this.Ls[i], -.5, 1.55); this.osc(this.Lc, this.Lcv, i, 1 - exp(-((We / 13) ** 2)), w2 * .5, w * .55, h);
      // ragged surface: four slow lobes pushed by the turbulence round it and by its own wake
      for (let b = 0; b < 4; b++) { const c = 4 * i + b, r = exp(-(ut + .5 * U) / a * h); this.LAn[c] = this.LAn[c] * r + sqrt(1 - r * r) * this.g(); const l2 = (b < 2 ? 30 : 10) * SIG / (RHO * R ** 3) + G * (b < 2 ? 2 : 1.4) / a; this.osc(this.LA, this.LAv, c, cl(this.LAn[c] * RHO * R * (.25 * U * U * .25 + 2 * k) / (SIG * 4 + RHO * G * R * R * .5), -.2, .2), l2, .35 * sqrt(l2), h); }
      // wake turns from side to side and tilts it; the water's own turning helps
      const St = .062 + .19 * sst(log(.0022), log(.013), log(d)), ws = min(2 * PI * St * U / (2 * a), 32); for (const [Q, Qv] of [[this.Lq1, this.Lq1v], [this.Lq2, this.Lq2v]]) { const qq = this.Lq1[i] ** 2 + this.Lq2[i] ** 2; Qv[i] += (-.35 * ws * (qq - 1) * Qv[i] - ws * ws * Q[i]) * h + .35 * ws * sqrt(ws * h) * this.g(); Q[i] += Qv[i] * h; }
      const wt = min(1.3 * U / a, 34), tq = .26; this.Ltxv[i] += (wt * wt * (tq * this.Lq1[i] + .5 * this.Lrx[i] / U - sx5 * a / U * .6 - this.Ltx[i]) - 1.1 * wt * this.Ltxv[i]) * h; this.Ltzv[i] += (wt * wt * (tq * this.Lq2[i] + .5 * this.Lrz[i] / U - sz6 * a / U * .6 - this.Ltz[i]) - 1.1 * wt * this.Ltzv[i]) * h; this.Ltx[i] = cl(this.Ltx[i] + this.Ltxv[i] * h, -.9, .9); this.Ltz[i] = cl(this.Ltz[i] + this.Ltzv[i] * h, -.9, .9);
      // speed against the water: buoyancy, drag on the momentary width, added mass of a flat body, thrust sideways along the tilt
      const Ca = cl(.5 * chi ** 1.05, .4, 2.6), cd = cdTomiyama(U * d / NU, Eo(d)) * exp((this.Ls[i] - sq) * 2 / 3), D = .75 * cd * U / d, sx = G * .45 * sin(this.Ltx[i]), sz = G * .45 * sin(this.Ltz[i]); this.Lry[i] = (this.Lry[i] + G / Ca * h) / (1 + D / Ca * h); this.Lrx[i] = (this.Lrx[i] + sx * h) / (1 + D / .7 * h); this.Lrz[i] = (this.Lrz[i] + sz * h) / (1 + D / .7 * h);
      const vy = W[1] + this.Lry[i]; this.Lx[i] += (W[0] + this.Lrx[i]) * h; this.Ly[i] += vy * h; this.Lz[i] += (W[2] + this.Lrz[i]) * h; this.Lyv[i] = vy; this.Lms[i] += (this.Lm[i] - this.Lms[i]) * (1 - exp(-h / .035));
      this.w.put(this.Lx[i], this.Ly[i] - a - .06, this.Lz[i], V, h, U); if (this.Ly[i] > this.end + 1.2) { this.left += this.Lm[i]; this.on[i] = 0; for (let j = 0; j < NL; j++) if (this.Lp[j] === i) this.Lp[j] = -1; continue; }
      if (this.Lp[i] >= 0 || this.Lt[i] < .06) continue;
      // tearing: by eddies (Martinez-Bazan 1999, K = .25, beta = 8.2) and, over 5 cm, from above by its own weight of water (Rayleigh-Taylor; pace is an own estimate)
      const pr = 8.2 * (e * d) ** (2 / 3) - 12 * SIG / (RHO * d), rt = pr > 0 ? .25 * sqrt(pr) / d : 0, rr = d > .044 ? .16 * U / (2 * a) * ((d / .044) ** 2 - 1) : 0; const c = this.rnd();
      if (c < (rt + rr) * h) this.tear(i, c < rt * h, e); else if (d < DL) this.toParcel(i);
      else if (this.Lc[i] > .5 && d > .025 && this.rnd() < 1.1 * U / a * h) { const f = .005 * (.3 + 1.4 * this.rnd()), ds = min(this.fine(.006), d * .2); this.shed(i, f, ds, .95, 'edge'); } } // beads from the edge, share guessed as in step 1
  }
  shed(i, f, ds, at, why) { const ma = this.Lm[i] * f, a = this.La[i], q = this.rnd() * 6.283, p = this.p0(this.Ly[i]), n = cl(Math.round(ma * p / vol(ds)), 1, why === 'edge' ? 9 : NSUB), d = dia(ma * p / n); const k = this.parcel(this.Lx[i] + a * at * cos(q), this.Ly[i] - .3 * a * this.LE[i], this.Lz[i] + a * at * sin(q), d, n, ma / n, min(.45 * a, .03)); if (k >= 0) { this.Lm[i] -= ma; this.rx[k] = this.Lrx[i]; this.ry[k] = this.LU[i] * .8; this.rz[k] = this.Lrz[i]; } }
  osc(X, Y, i, eq, w2, b, dt) { const y = X[i] - eq, v = Y[i], q = w2 - (b = min(b, .98 * sqrt(w2))) ** 2, e = exp(-b * dt), w = sqrt(q), c = cos(w * dt), s = sin(w * dt) / w; X[i] = eq + e * (y * c + (v + b * y) * s); Y[i] = e * (v * c - (w2 * y + b * v) * s); }
  tear(i, eddy, e) {
    const V = this.LV[i], p = this.p0(this.Ly[i]), a = this.La[i], r = this.rnd, f = eddy ? .08 + .42 * r() : r() < .5 ? .25 + .25 * r() : .05 + .1 * r(), q = r() * 6.283, U = this.LU[i]; this.count.tear++;
    { const dH = .725 * (SIG / RHO) ** .6 * max(e, .02) ** -.4; if (this.np - this.old < this.full * 1.3) this.shed(i, .015 + .04 * r(), min(this.fine(dH), .3 * a), .7, 'fine'); }
    if (f * V < vol(DL * 1.15) || this.nl > NL - 8) { const ma = this.Lm[i] * f, d = min(dia(V * f), .013) * (.45 + .5 * r()); this.Lm[i] -= ma; this.Lm[i] += this.spray(this.Lx[i] + .6 * a * cos(q), this.Ly[i], this.Lz[i] + .6 * a * sin(q), .4 * a, ma, d, cos(q) * .1 + this.Lrx[i], this.Lry[i] * .8, sin(q) * .1 + this.Lrz[i]); return; }
    const j = this.lump(1e-12); if (j < 0) return; this.li[this.nl++] = j; for (const k of ['Lrx', 'Lry', 'Lrz', 'Ls', 'Lc', 'Ltx', 'Ltz', 'Lwx', 'Lwy', 'Lwz']) this[k][j] = this[k][i]; const w = .35 * a; this.Lx[j] = this.Lx[i] + w * cos(q); this.Lz[j] = this.Lz[i] + w * sin(q); this.Ly[j] = this.Ly[i] - .02 * a; this.La[j] = .1 * a; this.LE[j] = this.LE[i]; this.LU[j] = U; this.LV[j] = 1e-9;
    this.Lp[j] = i; this.Ldir[j] = -1; this.Ltgt[j] = this.Lm[i] * f; this.Lk[j] = .5 * a; const s = .3 * U; this.Lrx[j] += s * cos(q) * (1 - f); this.Lrz[j] += s * sin(q) * (1 - f); this.Lrx[i] -= s * cos(q) * f; this.Lrz[i] -= s * sin(q) * f; // the air flows over through a neck, see pairs()
  }
  toParcel(i) { const V = this.LV[i], k = this.parcel(this.Lx[i], this.Ly[i], this.Lz[i], dia(V), 1, this.Lm[i], 0); if (k < 0) return; for (let j = 0; j < NL; j++) if (this.Lp[j] === i) this.Lp[j] = -1; this.rx[k] = this.Lrx[i]; this.ry[k] = this.Lry[i]; this.rz[k] = this.Lrz[i]; this.ex[k] = 0; this.d0[k] = this.d[k]; this.n0[k] = 1; this.on[i] = 0; this.count.part++; }
  pairs(h) { const { li, Lx, Ly, Lz, La, LE, Lp, Ldir, Lm, LV, Lk, film } = this, n = this.nl;
    for (let a = 0; a < n; a++) { const i = li[a]; if (!this.on[i]) continue; const j = Lp[i]; if (j >= 0) { if (!this.on[j]) { Lp[i] = -1; continue; }
        const dx = Lx[i] - Lx[j], dy = Ly[i] - Ly[j], dz = Lz[i] - Lz[j], L = hypot(dx, dy, dz) || 1e-6, r = La[i] + La[j];
        if (Ldir[i] > 0) { // joined: the neck opens as inertia allows, the smaller empties into the larger
          const ts = sqrt(max(La[i], .004) / G) * 2.2; Lk[i] += (.9 * max(La[i], .3 * La[j]) - Lk[i]) * (1 - exp(-h / ts)); const f = Lm[i] * (1 - exp(-h / ts * sst(0, 1.2, this.Lt[i] / ts) * 1.8)); this.Lt[i] += 0; const g = f / (Lm[j] + f); Lm[i] -= f; Lm[j] += f; Lx[j] += dx * g; Ly[j] += dy * g; Lz[j] += dz * g; // centre of the air stays
          const c = 1 - exp(-h / ts); Lx[i] -= dx * c * .8; Ly[i] -= dy * c * .8; Lz[i] -= dz * c * .8; this.Lrx[i] += (this.Lrx[j] - this.Lrx[i]) * c; this.Lry[i] += (this.Lry[j] - this.Lry[i]) * c; this.Lrz[i] += (this.Lrz[j] - this.Lrz[i]) * c;
          if (LV[i] < 1e-3 * LV[j] || LV[i] < 2e-8) { Lm[j] += Lm[i]; this.on[i] = 0; for (let k = 0; k < NL; k++) if (Lp[k] === i) Lp[k] = j; } }
        else { const ts = .22 * 2 * La[j] / max(this.LU[j], .1), need = this.Ltgt[i] - Lm[i]; if (need > 0) { const f = min(need, this.Ltgt[i] * h / ts, Lm[j] * .5), g = f / (Lm[i] + f), g2 = f / Lm[j]; Lx[j] -= dx * g2; Ly[j] -= dy * g2; Lz[j] -= dz * g2; Lm[j] -= f; Lm[i] += f; }
          const done = cl(Lm[i] / this.Ltgt[i], 0, 1), D = this.dist(i, j), out = max(0, .3 + .85 * done - D); { const c = out * 1.6 * this.LU[j] * h, w = Lm[i] / (Lm[i] + Lm[j]), hh = hypot(dx, dz) || 1e-6; Lx[i] += dx / hh * c * (1 - w); Lz[i] += dz / hh * c * (1 - w); Lx[j] -= dx / hh * c * w; Lz[j] -= dz / hh * c * w; }
          if (need <= Lm[i] * .02) Lk[i] *= exp(-h / (.18 * sqrt(La[i] / G) + (D < .9 ? .3 : .02))); if (Lk[i] < .02 * La[i] || D > 1.6) { Lp[i] = -1; Lk[i] = 0; film[min(i, j) * NL + max(i, j)] = -.35; } }
        continue; }
      for (let b = a + 1; b < n; b++) { const k = li[b]; if (!this.on[k] || Lp[k] >= 0) continue; const D = this.dist(i, k), c = min(i, k) * NL + max(i, k); if (D > 1.08) { if (film[c] > 0) film[c] = max(0, film[c] - 2 * h); else if (film[c] < 0) film[c] = min(0, film[c] + h); continue; }
        // touching: they push each other, and the film between them drains (Prince and Blanch 1990); salt holds up only the small ones, so not counted here
        const ra = dia(LV[i]) / 2, rb = dia(LV[k]) / 2, rq = .5 / (1 / ra + 1 / rb), td = sqrt(rq ** 3 * RHO / (16 * SIG)) * log(1e4), dx = Lx[k] - Lx[i], dy = Ly[k] - Ly[i], dz = Lz[k] - Lz[i], L = hypot(dx, dy, dz) || 1e-6, w = LV[i] / (LV[i] + LV[k]), P = (1.08 - D) * .4 * h; Lx[i] -= dx / L * P * (1 - w); Ly[i] -= dy / L * P * (1 - w); Lz[i] -= dz / L * P * (1 - w); Lx[k] += dx / L * P * w; Ly[k] += dy / L * P * w; Lz[k] += dz / L * P * w; film[c] += h;
        if (film[c] > td && !this.Lhold[i] && !this.Lhold[k]) { const s = LV[i] < LV[k] ? i : k, t = s === i ? k : i; Lp[s] = t; Ldir[s] = 1; Lk[s] = 0; this.Lt[s] = 0; this.count.join++; film[c] = 0; for (let j = 0; j < NL; j++) if (Lp[j] === s) Lp[j] = t; if (s === i) break; } } }
  }
  dist(i, k) { const a = this.La[i] + this.La[k], E = (.5 + .35 * (1 - this.Lc[i])) , F = (.5 + .35 * (1 - this.Lc[k])), b = this.La[i] * min(1, this.LE[i] * 1.0 + 0 * E) + this.La[k] * min(1, this.LE[k] * 1.0 + 0 * F), dy = (this.Ly[i] - this.Ly[k]) / b, dx = this.Lx[i] - this.Lx[k], dz = this.Lz[i] - this.Lz[k]; return sqrt((dx * dx + dz * dz) / (a * a) + dy * dy); }
  parcels(h) { // the water about each is looked up every other step, for old ones every fourth; the steps between use the last look
    const { x, y, z, rx, ry, rz, tx, ty, tz, m, n, d, sp, age, ex, wv, wx, wy, wz, wk, wa, wl, wn, W, w, rnd, La, Lx, Ly, Lz, on, Lhold, li } = this, H = w.lt, top = w.top - .35, tick4 = this.tick = (this.tick + 1) & 3, tick = tick4 & 1, fall = exp(-h / 2.5), nl = this.nl;
    let nOld = 0; for (let i = this.np - 1; i >= 0; i--) { age[i] += h; if (ex[i] < 1) ex[i] = min(1, ex[i] + h / .09); const old = age[i] > 5, look = wk[i] < 0 || (old ? (i & 3) === tick4 : (i & 1) === tick), inn = y[i] < top, N = n[i];
      if (look) { if (inn) { const o = w.at(x[i], y[i], z[i]); W[0] = o[0]; W[1] = o[1]; W[2] = o[2]; wk[i] = max(o[3], 0); wa[i] = o[4]; wl[i] = o[5]; wn[i] = o[6]; wv[i] = o[1]; if (nl) this.near(x[i], y[i], z[i], -1); wx[i] = W[0]; wy[i] = W[1]; wz[i] = W[2]; } else { wx[i] *= fall; wz[i] *= fall; wk[i] = 0; wa[i] = wl[i] = wn[i] = 0; } }
      if (!inn) { wv[i] *= fall; wy[i] = wv[i]; }
      const p = this.p0(y[i]), D = d[i] = cbrt(6 * m[i] * p / PI), t = ti(D), U = TU[t], k = wk[i];
      const v = sqrt(rx[i] * rx[i] + ry[i] * ry[i] + rz[i] * rz[i]) + 1e-4, Cm = .55 + .5 * (1 - TE[t]), Uh = U * (1 - wa[i]) ** 1.4, B = 1 / (1 + G / (Cm * Uh * Uh) * v * h), L = TL[t] / Cm * v * h; rx[i] = (rx[i] + L * wl[i]) * B; rz[i] = (rz[i] + L * wn[i]) * B; ry[i] = (ry[i] + G / Cm * h) * B;
      const ut = sqrt(k * .667); if (ut > 1e-3 || abs(tx[i]) > 1e-4) { const r = exp(-h * ut / (.6 * H) - h * .8), s = sqrt(1 - r * r) * ut; tx[i] = tx[i] * r + s * this.g(); ty[i] = ty[i] * r + s * this.g(); tz[i] = tz[i] * r + s * this.g(); }
      x[i] += (wx[i] + rx[i] + tx[i]) * h; y[i] += (wy[i] + ry[i] + ty[i]) * h; z[i] += (wz[i] + rz[i] + tz[i]) * h; if (sp[i] < .045 && N > 1.5) sp[i] += (.25 * ut + .004) * h;
      if (y[i] > this.end || N < .02) { this.left += m[i] * N; this.drop(i); continue; }
      if (look && inn) w.put(x[i], y[i], z[i], m[i] * N * p, old ? 4 * h : 2 * h, U, D);
      nOld += old; if (age[i] < .05 || !look) continue; const h2 = old ? 4 * h : 2 * h;
      // taken up by a big one from below, film time as above; salt keeps small ones apart far longer (eightfold, guessed)
      if (inn) for (let q = 0; q < nl; q++) { const j = li[q], a = La[j], dy = y[i] - Ly[j]; if (dy > .25 * a || dy < -.35 * a || !on[j] || a < .012 || Lhold[j]) continue; const dx = x[i] - Lx[j], dz = z[i] - Lz[j]; if (dx * dx + dz * dz > .85 * a * a) continue; const td = 8 * sqrt((D / 4) ** 3 * RHO / (16 * SIG)) * log(1e4) + .03, c = min(N, max(N, 1) * h2 / td); n[i] -= c; this.Lm[j] += c * m[i]; if (n[i] < .05) { this.Lm[j] += n[i] * m[i]; n[i] = 0; } break; }
      if (n[i] <= 0) { this.drop(i); continue; }
      // torn by eddies
      const e = .93 * k * ut * 1.22 / H; if (e > .01 && ex[i] >= 1) { const pr = 8.2 * (e * D) ** .6667 - 12 * SIG / (RHO * D); if (pr > 0 && rnd() < .25 * sqrt(pr) / D * h2) this.part(i, e, p); } }
    this.old = nOld;
  }
  part(i, e, p) { const r = this.rnd, { m, n, d } = this, N = n[i], f = .5 * r() ** .8, ma = m[i] * N; this.count.part++;
    if (this.np - this.old < this.full * 1.15 && r() < .35) { const dH = .725 * (SIG / RHO) ** .6 * e ** -.4, df = this.fine(min(dH, d[i] * .6)), k = min(NSUB, Math.floor(ma * .3 * p / vol(df))); if (k >= 1) { const mf = vol(df) / p, j = this.parcel(this.x[i], this.y[i], this.z[i], df, k, mf, max(this.sp[i], d[i] * .7)); if (j >= 0) { m[i] -= mf * k / N; this.ry[j] = this.ry[i]; this.tx[j] = this.tx[i]; this.ty[j] = this.ty[i]; this.tz[j] = this.tz[i]; } } }
    const mm = m[i], two = this.np - this.old < this.full && mm * N * p > 2.2e-7, s = this.sp[i] + d[i] * .3, D = d[i];
    if (two) { const j = this.parcel(this.x[i], this.y[i], this.z[i], D * cbrt(f), N, mm * f, max(s, D * .5)); if (j >= 0) { this.rx[j] = this.rx[i]; this.ry[j] = this.ry[i]; this.rz[j] = this.rz[i]; this.tx[j] = this.tx[i]; this.ty[j] = this.ty[i]; this.tz[j] = this.tz[i]; m[i] = mm * (1 - f); this.x[j] += D * .3 * this.g(); this.z[j] += D * .3 * this.g(); } this.n0[i] = N; this.d0[i] = D; this.ex[i] = 0; this.sp[i] = max(this.sp[i], D * .4); return; }
    // too many bodies: the parcel stays one and takes the size of one of the two, chosen by its share of the air, so that the spread of sizes stays right on the whole
    const g = r() < f ? f : 1 - f; if (N / g > NSUB) return; this.n0[i] = N; this.d0[i] = D; this.ex[i] = 0; m[i] = mm * g; n[i] = N / g; this.sp[i] = max(s, D * .5); }
}
