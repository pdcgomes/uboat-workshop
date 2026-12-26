// Diving and surfacing: what the tanks do. At the order to dive the vents open and the air roars out of them, a column of spray over each, falling in pitch and force as the tanks fill;
// once the casing is under, the rest of the air comes up as big bubbles. To surface, air is blown into the tanks (a roar in the water), and at the surface the sea seethes along the saddle tanks.
// All by the picture's own times: flood (how full the tanks are), venting, depth.
import { to, clamp, smooth, ears } from './core.js';

const E = [0, 0];
export class Tanks {
  constructor(S) {
    this.name = 'tanks'; this.S = S; this.f0 = null; this.df = 0; this.idle = 0; this.own = null; }
  /** The graph is made when the tanks first work and let go again when they have rested 8 s: a boat mostly neither dives nor surfaces. */
  *wake() {
    const S = this.S, n0 = S.K.run.length; this.ends = []; const K = S.K, B = S.buf, air = S.grp.boat.air, wat = S.grp.boat.water, breath = (r, o, depth, g) => { const w = K.loop(B.slow, r, o), d = K.gain(depth); w.connect(d).connect(g.gain); };
    // the air: bands of noise per ear, the body (2200 Hz falling to 800 as the tanks fill), a hollow part below and the hiss above; each vent breathes, so the roar is never even
    const p = S.pair(air); this.p = p; this.roar = [p.l, p.r].map((g, e) => { const s = K.drift(e ? B.white2 : B.white, B.slow, 1.07 - .1 * e, .21 + .5 * e), bp = K.filt('bandpass', 2000, .7), hp = K.filt('highpass', 3500, .5), gh = K.gain(.05), lo = K.filt('bandpass', 420, .8), gl = K.gain(1.5), m = K.gain(.6); s.connect(bp).connect(m); s.connect(hp).connect(gh).connect(m); s.connect(lo).connect(gl).connect(m); breath(6.1 + 1.7 * e, .3 + .4 * e, .3, m); breath(17 + 4 * e, .7 - .4 * e, .2, m); const dark = K.filt('lowpass', 1500, .5); m.connect(dark).connect(g); return { bp, lo, gh }; });
    yield;
    // the columns of spray falling back on deck and sea
    const sp = S.pair(air); this.sp = sp; [sp.l, sp.r].forEach((g, e) => { const a = K.drift(B.patter, B.slow, 1.25 + .2 * e, .1 + .5 * e), f = K.drift(B.fizz, B.slow, .85 + .1 * e, .4 + .3 * e), gf = K.gain(.6); a.connect(g); f.connect(gf).connect(g); });
    yield;
    // under water: the tanks gulping and the air going up
    const wp = S.pair(wat); this.w = wp; [wp.l, wp.r].forEach((g, e) => { const a = K.drift(B.glug, B.slow, 1.5 + .2 * e, .3 + .5 * e), q = K.drift(B.gurgle, B.slow, .8 + .1 * e, .6 - .3 * e), gq = K.gain(.7), m = K.gain(.7); a.connect(m); q.connect(gq).connect(m); breath(4.3 + e, .1 + .6 * e, .3, m); m.connect(g); });
    yield;
    // air blown into the tanks: a roar in the steel and the water round it
    { const s = K.drift(B.white, B.slow, .77, .9), bp = K.filt('bandpass', 700, .5), lp = K.filt('lowpass', 2600, .5), m = K.gain(.7), g = this.blow = K.gain(0); s.connect(bp).connect(lp).connect(m).connect(g); breath(9.3, .45, .25, m); g.connect(wat); const ga = this.blowAir = K.gain(0), la = K.filt('lowpass', 500, .5); m.connect(la).connect(ga).connect(air); }
    yield;
    // the sea seething along the tanks as the last water is driven out at the surface
    const se = S.pair(air); this.se = se; [se.l, se.r].forEach((g, e) => { const a = K.drift(B.gurgle, B.slow, 1.3 + .15 * e, .25 + .5 * e), f = K.drift(B.fizz, B.slow, 1.1 - .1 * e, .75 - .5 * e), l = K.drift(B.glug, B.slow, 1.9 + .2 * e, .5 + .2 * e), gf = K.gain(.5), gg = K.gain(.8); a.connect(g); f.connect(gf).connect(g); l.connect(gg).connect(g); });
    this.own = K.run.slice(n0); this.ends = [p.l, p.r, sp.l, sp.r, wp.l, wp.r, se.l, se.r, this.blow, this.blowAir];
  }
  sleep() { const K = this.S.K; for (const s of this.own) { try { s.stop(); s.disconnect(); } catch (e) { } const i = K.run.indexOf(s); if (i >= 0) K.run.splice(i, 1); } for (const g of this.ends) g.disconnect(); this.own = null; }
  step(dt, sc, t, ear) {
    const S = this.S, b = sc.boat, c = sc.cam, fl = b.flood ?? 0; if (this.f0 === null || S.fresh) { this.f0 = fl; this.df = 0; } const raw = (fl - this.f0) / Math.max(dt, .001); this.f0 = fl; this.df += (raw - this.df) * Math.min(1, dt / .15);
    const busy = Math.abs(this.df) > .002 || (b.depth < 16 && b.v > .4); this.idle = busy ? 0 : this.idle + dt; if (!this.own) { if (!busy && !this.wk) return; this.wk ||= this.wake(); if (!this.wk.next().done) return; /* the graph is made a part a step */ this.wk = null; } else if (this.idle > 8) { this.sleep(); return; }
    // where: the nearest point of the casing
    const bx = b.axis[2], bz = -b.axis[0], rx = c.x - b.mid[0], rz = c.z - b.mid[2], al = clamp(rx * bx + rz * bz, -b.L * .42, b.L * .42), px = b.mid[0] + bx * al - c.x, pz = b.mid[2] + bz * al - c.z, py = b.mid[1] + 2 - c.y, r = Math.hypot(px, py, pz), d = Math.max(3, r), near = 5 / d, depth = b.depth || 0;
    ears((px * c.rx + pz * c.rz) / (r || 1) * .8, E);
    // venting: force by what air is left (it leaves fast at first), in air only while the vents stand clear of the sea
    const vent = clamp(this.df * 7) * (b.venting ? 1 : 0), force = Math.pow(1 - fl, .55) * vent, clear = 1 - smooth(.9, 2.4, depth), A = force * clear * near * 40;
    to(this.p.l.gain, A * E[0], t, .12); to(this.p.r.gain, A * E[1], t, .12); for (const q of this.roar) { to(q.bp.frequency, 950 - 500 * fl, t, .2); to(q.lo.frequency, 480 - 200 * fl, t, .2); to(q.gh.gain, .06 * (1 - fl), t, .2); }
    const Sg = Math.pow(force, .7) * clear * near * 5; to(this.sp.l.gain, Sg * E[0], t, .4); to(this.sp.r.gain, Sg * E[1], t, .4); /* the spray goes on falling a moment after the air slackens */
    // under water: while venting, and while the casing's air still comes up on the way down
    const W = Math.max(vent * (.4 + .6 * smooth(.3, 2, depth)), depth < 16 && b.v > .4 ? .6 : 0) * 10 / Math.max(4, r) * 5; to(this.w.l.gain, W, t, .3); to(this.w.r.gain, W, t, .3);
    // blowing: while the tanks empty. Under water the roar of the air; at the surface the seething along her sides
    const out = clamp(-this.df * 11), Bw = out * Math.pow(fl, .4) * 10 / Math.max(4, r) * 3.5 * smooth(.2, 1.5, depth); to(this.blow.gain, Bw, t, .25); to(this.blowAir.gain, Bw * .15 * near, t, .25);
    const Se = out * Math.pow(fl, .5) * (1 - smooth(.3, 2, depth)) * near * 26; to(this.se.l.gain, Se * E[0], t, .5); to(this.se.r.gain, Se * E[1], t, .5);
    S.heard((1 - ear.u) * (A * A + Se * Se * .01) + ear.u * (W * W * .01 + Bw * Bw));
  }
}
