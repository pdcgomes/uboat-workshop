// The diesels heard from outside: two engines, each blowing out on its own side through a water-cooled muffler just under the deck edge.
// A soft wet throb, not a bark: every firing is a dull pressure pulse that rings in pipe and muffler and opens a puff of gas noise.
// On a phone the beat itself (12 to 35 a second) cannot be given; the noise between 250 and 1200 Hz swelling at that rate carries it.
// The pulses are made once, for three speeds, with unlike cylinders and unlike cycles; between those speeds a buffer is played a little faster or slower.
import { to, clamp, smooth, db, TAU } from './core.js';

const SR = 16000, ANCHOR = [.35, .62, 1];
export class Diesels {
  constructor(S) {
    this.name = 'diesel'; this.S = S; const K = S.K, B = S.buf, air = S.grp.boat.air, wat = S.grp.boat.water; this.rpm = [0, 0]; this.bank = null;
    // through the hull into the water: both engines as one, low and close
    { const w = S.pair(wat); this.gw = [w.l, w.r]; this.wIn = [0, 1].map(i => { const inp = K.gain(1), l = K.filt('lowpass', 300, .7), b = K.filt('bandpass', 560 + 40 * i, .7), g1 = K.gain(.45), g2 = K.gain(2.2), x = K.gain(.5); inp.connect(l).connect(g1); inp.connect(b).connect(g2); for (const g of [g1, g2]) { g.connect(i ? w.r : w.l); g.connect(x); } x.connect(i ? w.l : w.r); return inp; }); }
    // the outlet choking when a sea covers it: the note gurgles
    this.gl = K.drift(B.glug, B.slow, 1.2, .4); this.nz = K.drift(B.white, B.slow, .93, .55); this.nz2 = K.drift(B.white2, B.slow, 1.04, .15);
    this.e = [0, 1].map(i => {
      const sp = S.ctx.createChannelSplitter(2), pIn = K.gain(1), nIn = K.gain(1), sum = K.gain(1), shade = K.filt('lowpass', 9000, .5), out = K.gain(0), pan = K.pan(0), wob = K.loop(B.slow, 2.6 + i * .7, .3 + i * .4), wg = K.gain(.011), drift = K.loop(B.slow, .4 + .13 * i, .7 * i + .1), dg = K.gain(.006);
      sp.connect(pIn, 0); sp.connect(nIn, 1);
      // pipe and muffler ring low (60 to 130 Hz, 40 to 80 ms), the body answers at 180 to 350 Hz (25 ms); the pulse itself stays as a soft thump
      for (const [f, q, v] of [[92 + 7 * i, 4, 1], [245 + 20 * i, 3.2, 1.7], [410 - 15 * i, 3, 1.1]]) { const bp = K.filt('bandpass', f, q), g = K.gain(v); pIn.connect(bp).connect(g).connect(sum); }
      { const lp = K.filt('lowpass', 150, .7), g = K.gain(.6); pIn.connect(lp).connect(g).connect(sum); }
      // gas noise 250 to 1800 Hz, falling above 600
      const nb = K.filt('bandpass', 380, .6), nl = K.filt('lowpass', 950, .5), nt = K.gain(.1), ng = K.gain(1), am = K.gain(0); (i ? this.nz2 : this.nz).connect(am); nIn.connect(am.gain); /* the second channel is not sound but the opening of the gas noise: the noise itself is fresh all the time */ am.connect(nb).connect(nl).connect(ng).connect(sum); nb.connect(nt).connect(ng); const ns = K.filt('lowpass', 1100, .5), nu = K.gain(.55); am.connect(ns).connect(nu).connect(ng); /* 250 to 1000 Hz, and above it a part of the puff as it is: the top falls off gently, no wall */
      const choke = K.filt('bandpass', 230, 1.2), cg = K.gain(0); this.gl.connect(choke).connect(cg).connect(shade); /* bubbles in the outlet */
      K.chain(sum, shade, out, pan, air); pIn.connect(this.wIn[i]); wob.connect(wg); drift.connect(dg);
      return { sp, sum, out, pan, shade, ng, cg, wg, dg, v: null, band: -1 }; /* sum: the engine as it is, before place and distance (the rooms hear it through steel from there) */
    });
  }
  async build(tick) { const e = this.S.o.engine || { cyl: 9, rpmMax: 470 }, f = this.fix(e.cyl), bank = []; for (const k of ANCHOR) { bank.push(this.one(e.cyl, e.rpmMax, k, f)); if (tick) await tick(); } this.bank = bank; this.kind = e.cyl + ' ' + e.rpmMax; }
  fix(cyl) { const R = this.S.R; return Array.from({ length: cyl }, () => [db(R.n() * 1.5), R.n() * .013]); } /* each cylinder: its own strength and its own lateness */
  /** The buffers for one kind of engine: for each of three speeds some tens of cycles. Channel 0: pressure pulses. Channel 1: the gas noise they open. */
  make(cyl, rpmMax) {
    const fix = this.fix(cyl); return ANCHOR.map(k => this.one(cyl, rpmMax, k, fix));
  }
  one(cyl, rpmMax, k, fix) {
    const S = this.S, c = S.ctx, R = S.R; {
      const rpm = rpmMax * k, T = 120 / rpm / cyl, cycles = Math.ceil(9 / (120 / rpm)), n = Math.round(SR * cycles * cyl * T), b = c.createBuffer(2, n, SR), p = b.getChannelData(0), g = b.getChannelData(1), env = new Float32Array(n);
      const rise = .003, fall = .011, gfall = .012 + .004 * (1 - k), len = Math.round(SR * .12);
      for (let q = 0; q < cycles * cyl; q++) {
        const j = q % cyl; let a = fix[j][0] * db(R.n() * .7), t0 = (q + fix[j][1] + R.n() * .005) * T; if (R() < T / 11) { if (R() < .5) a *= .4; else t0 += T * .07; } /* now and then one weak or late */
        const i0 = Math.round(t0 * SR);
        for (let i = 0; i < len; i++) { const t = i / SR, kk = ((i0 + i) % n + n) % n, sh = t < rise ? .5 - .5 * Math.cos(Math.PI * t / rise) : Math.exp(-(t - rise) / fall), gs = t < rise ? t / rise : Math.exp(-(t - rise) / gfall); p[kk] += a * sh; if (a * gs > env[kk]) env[kk] = a * gs; }
      }
      let m = 0; for (let i = 0; i < n; i++) m += p[i]; m /= n; for (let i = 0; i < n; i++) { p[i] -= m; g[i] = .2 + .8 * env[i]; } /* never quite shut */
      return { b, rpm };
    }
  }
  /** Starts the buffer of one speed band on an engine and lets the old one go. */
  swap(e, i, band, t) {
    const S = this.S, c = S.ctx, K = S.K, bk = this.bank[band], s = c.createBufferSource(), g = K.gain(0); s.buffer = bk.b; s.loop = true; s.playbackRate.value = 0; e.wg.connect(s.playbackRate); e.dg.connect(s.playbackRate); s.connect(g).connect(e.sp); s.start(t, S.R() * bk.b.duration);
    g.gain.setTargetAtTime(1, t, .12); const old = e.v; if (old) { old.g.gain.setTargetAtTime(0, t, .12); old.s.stop(t + .8); old.s.onended = () => old.g.disconnect(); } e.v = { s, g, rpm: bk.rpm }; e.band = band;
  }
  step(dt, sc, t, ear) {
    const S = this.S, b = sc.boat, c = sc.cam; { const kind = b.cyl + ' ' + b.rpmMax; if (this.kind !== kind && this.making !== kind) { this.making = kind; const cyl = b.cyl, max = b.rpmMax; (async () => { const f = this.fix(cyl), bank = []; for (const k of ANCHOR) { bank.push(this.one(cyl, max, k, f)); if (S.pace) await S.pace(); } if (this.making !== kind) return; for (const e of this.e) if (e.v) { e.v.s.stop(); e.v = null; e.band = -1; } this.bank = bank; this.kind = kind; })(); /* another boat, another engine: its buffers are made in slices beside the picture, the old ones sound meanwhile */ } if (!this.bank) return; }
    let pa = 0, pw = 0; const bowx = b.axis[2], bowz = -b.axis[0]; this.still = (this.rpm[0] > 1 || this.rpm[1] > 1 || b.rpm[0] > 0 || b.rpm[1] > 0) ? 0 : (this.still || 0) + dt; this.rest = this.still > 1.5; /* engines stopped: nothing of this layer is worked out */
    for (let i = 0; i < 2; i++) {
      const e = this.e[i], want = b.rpm[i] || 0, was = this.rpm[i], rpm = this.rpm[i] = S.fresh ? want : was + (want - was) * (1 - Math.exp(-dt / (want > was ? 1.1 : 1.6))), x = rpm / b.rpmMax, run = smooth(.06, .16, x);
      if (run <= 0) { if (e.v) { e.v.s.stop(t + .2); e.v.g.gain.setTargetAtTime(0, t, .05); e.v = null; e.band = -1; } to(e.out.gain, 0, t, .1); continue; }
      const band = x < .47 ? 0 : x < .8 ? 1 : 2, hy = e.band === 0 ? x < .5 : e.band === 2 ? x > .76 : e.band === 1 ? x > .44 && x < .83 : false; if (e.band < 0 || (band !== e.band && !hy)) this.swap(e, i, band, t);
      to(e.v.s.playbackRate, rpm / e.v.rpm, t, .08);
      // the buffer never comes round the same way: each time it reaches its end it begins again at another whole cycle (the start of the loop is moved every few seconds; the end stays), so no stretch of 9 s is heard twice in the same order
      if (S.t >= (e.v.ls || 0)) { const cyc = 120 / e.v.rpm, n = Math.round(e.v.s.buffer.duration / cyc); e.v.s.loopStart = Math.floor(S.R() * (n - 6)) * cyc; e.v.s.loopEnd = e.v.s.buffer.duration; e.v.ls = S.t + 1.5 + S.R() * 3; }
      // where the listener is: distance to this side's outlet, the hull between for the far side, the tower and hull between from ahead
      const o = b.exhaust[i], dx = o[0] - c.x, dy = o[1] - c.y, dz = o[2] - c.z, r = Math.hypot(dx, dy, dz), d = Math.max(3, r), lat = (c.x - b.mid[0]) * b.axis[0] + (c.z - b.mid[2]) * b.axis[2], side = i ? 1 : -1, high = clamp((c.y - b.mid[1] - 3) / 6), far = side * lat < 0 ? 1 - Math.max(high, clamp(1 - Math.abs(lat) / (b.beam + 1))) : 0, ahead = smooth(.88, .985, (-dx * bowx - dz * bowz) / (r || 1)); /* only from close to the line of her bow do tower and hull stand between; from abeam of the fore part the outlet is in plain sight */
      const sh = db(-7 * far - 7 * ahead), dBA = 68 + 14 * clamp((x - .35) / .65, -.6, 1), dr = b.drown ? b.drown[i] : 0, amp = db(dBA - 70) * 5 / d * sh * run * (1 - .7 * dr);
      to(e.out.gain, amp * NORM, t, .08); to(e.pan.pan, clamp((dx * c.rx + dz * c.rz) / (r || 1) * .85, -1, 1), t, .1); to(e.shade.frequency, clamp(11000 / (1 + d / 70), 900, 9000) * (1 - .6 * Math.max(far, ahead)) * (1 - .75 * dr), t, .1);
      to(e.ng.gain, 2.2 + 3 * x, t, .2); /* the noise share rises with the load */ to(e.cg.gain, dr * amp * NORM * 14 * (.6 + .4 * x), t, .08);
      pa += amp * amp;
    }
    // through the plating into the sea: carries far under water (6 dB per doubling), the firing rate and its overtones
    { const x = (this.rpm[0] + this.rpm[1]) / 2 / b.rpmMax, run = smooth(.06, .16, x), dx = b.mid[0] - c.x, dy = b.mid[1] - 2 - c.y, dz = b.mid[2] - c.z, d = Math.max(4, Math.hypot(dx, dy, dz) - b.L * .2), aw = run * db(66 + 8 * x - 70) * 10 / d; for (const g of this.gw) to(g.gain, aw * NORM * .45, t, .1); pw += aw * aw * 2; }
    S.heard((1 - ear.u) * pa + ear.u * pw);
  }
}
const NORM = 2.6; /* brings the chain to pressure 1 at gain 1; measured with the render tool */
