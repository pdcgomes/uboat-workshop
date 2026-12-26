// Wind: at the ear itself (the buffeting of the air breaking on the head, each ear its own), and in the boat's wires and rails when she is near.
// It comes in gusts; the same gusts whiten the sea (sea.js reads S.gust). A head low in a trough lies in the lee of the next crest.
import { to, clamp, smooth, ears, db } from './core.js';

const WIRES = [[.006, 1], [.009, 1.6], [.014, 4.5], [.034, 2.5]], E = [0, 0]; /* thickness (m) of jumping wire, aerials, stays and rail, and their share */
export class Wind {
  constructor(S) {
    this.name = 'wind'; this.sides = 'air'; this.S = S; const K = S.K, B = S.buf, air = S.grp.air.air, p = S.pair(air);
    // at the ear: a dark tumbling (most of it below what a small speaker gives) and the rush past the head above it; flutter of a few Hz, each ear by its own
    this.ear = [p.l, p.r].map((g, e) => { const s = K.drift(e ? B.white : B.white2, B.slow, .8 + .07 * e, .37 + .4 * e), lo = K.filt('lowpass', 300, .8), glo = K.gain(1), hi = K.filt('bandpass', 900, .45), ghi = K.gain(.2), m = K.gain(.55), f = K.loop(B.slow, 7.3 + 2.1 * e, .2 + .5 * e), fd = K.gain(.45), f2 = K.loop(B.slow, 23 + 5 * e, .6 - .3 * e), fd2 = K.gain(.25); f.connect(fd).connect(m.gain); f2.connect(fd2).connect(m.gain); s.connect(lo).connect(glo).connect(m); s.connect(hi).connect(ghi).connect(m); m.connect(g); return { g, lo, hi, ghi }; });
    // in the rigging: no tone but a narrow band of the air's own noise at the pace vortices leave a wire (0.2 x speed / thickness), wavering with every gust; several wires, never in tune
    const wp = S.pair(air); this.wp = wp; this.wires = WIRES.map(([d, v], i) => { const s = K.drift(i % 2 ? B.white : B.white2, B.slow, .9 + .06 * i, .11 + .23 * i), bp = K.filt('bandpass', 300, 15), bp2 = K.filt('bandpass', 300, 8), g = K.gain(0), w = K.loop(B.slow, 2.9 + 1.3 * i, .17 + .19 * i), wd = K.gain(140), a = K.loop(B.slow, 5.1 + .9 * i, .5 + .1 * i), ad = K.gain(0); w.connect(wd); wd.connect(bp.detune); wd.connect(bp2.detune); a.connect(ad).connect(g.gain); s.connect(bp).connect(bp2).connect(g); g.connect(wp.l); g.connect(wp.r); return { d, v, bp, bp2, g, ad }; });
    this.ph = [S.R() * 6.283, S.R() * 6.283, S.R() * 6.283, S.R() * 6.283];
  }
  step(dt, sc, t, ear) {
    const S = this.S, sea = sc.sea, c = sc.cam, b = sc.boat, T = S.t, ph = this.ph;
    // gusts: 20 to 30 % about the mean over 5 to 40 s, stronger in a gale
    const gs = .14 + .006 * Math.min(25, sea.wind), gust = T => Math.max(.75, 1 + gs * (.9 * Math.sin(T * .163 + ph[0]) + .7 * Math.sin(T * .419 + ph[1]) + .5 * Math.sin(T * 1.07 + ph[2]) + .3 * Math.sin(T * 2.31 + ph[3])) / 1.3), g = gust(T), hard = db(-3 * clamp((sea.wind - 18) / 7)); /* in a storm the steady roar steps back a little, so that the seas stand out */ S.gust = g;
    const h = c.y - c.surf, crest = clamp(.5 + (c.surf - sea.level) / Math.max(.3, sea.Hs)), lee = h > 5 ? 1 : .7 + .3 * Math.max(crest, clamp(h / 5)), U = sea.wind * g * lee; S.windAtEar = U;
    const a = Math.pow(U / 10, 2.4) * 3.5 * hard * (1 - ear.u) * (sc.inside ? 0 : 1); /* the pressure of the wind's own noise at an ear grows a little faster than the square of its speed */
    const part = S.o.windPart; /* tests: 'ear' or 'wires' alone */ for (const e of this.ear) { to(e.g.gain, part === 'wires' ? 0 : a, t, .25); to(e.lo.frequency, 120 + 16 * U, t, .3); to(e.hi.frequency, 400 + 28 * U, t, .3); to(e.ghi.gain, .12 + .012 * U, t, .3); }
    // rigging: only with the tower out of the water, by the distance to the boat; its strength grows with about the cube of the wind
    const bx = b.axis[2], bz = -b.axis[0], rx = c.x - b.mid[0], rz = c.z - b.mid[2], al = clamp(rx * bx + rz * bz, -b.L * .45, b.L * .45), px = b.mid[0] + bx * al - c.x, pz = b.mid[2] + bz * al - c.z, py = b.mid[1] + 6 - c.y, d = Math.max(5, Math.hypot(px, py, pz)), out = 1 - smooth(1, 6, b.depth || 0), wk = 5 / d * out * 7.2; let w = 0; /* set by measurement: in a gust each wire stands 6 to 10 dB over the ear's own wind in its sixth of an octave */
    for (let i = 0; i < this.wires.length; i++) { const q = this.wires[i], Ub = sea.wind * gust(T - .3 - .55 * i - .2 * (i % 2)) /* a gust reaches each wire at its own time: they do not glide together */, wq = Math.pow(clamp((Ub - 5) / 12, 0, 2.2), 3) * wk, f = clamp(.2 * Ub / q.d, 40, 3000); w = Math.max(w, wq); to(q.bp.frequency, f, t, .4); to(q.bp2.frequency, f * 1.03, t, .4); to(q.g.gain, part === 'ear' ? 0 : wq * q.v, t, .3); to(q.ad.gain, part === 'ear' ? 0 : wq * q.v * .6, t, .3); }
    ears((px * c.rx + pz * c.rz) / d, E); to(this.wp.l.gain, E[0], t, .2); to(this.wp.r.gain, E[1], t, .2);
    S.heard((1 - ear.u) * (a * a + w * w));
  }
}
