// The open sea heard in air: a far bed without single waves, and the breaking crests the picture shows, each where and when it breaks.
import { to, clamp, db, ears } from './core.js';

const VOICES = 5, E = [0, 0];
export class OpenSea {
  constructor(S) {
    this.name = 'sea'; this.S = S; const K = S.K, B = S.buf, air = S.grp.air.air;
    // the bed: three bands, each ear its own noise, each band and ear swelling by its own slow wander, so nothing rises and falls together
    this.bands = [[0, 420, .55, 1], [1, 1500, .6, .42], [2, 4200, .7, .1]].map(([i, f, q, v]) => { const p = S.pair(air), ch = [p.l, p.r].map((g, e) => { const src = K.drift(e ? B.white2 : B.white, B.slow, .9 + .07 * i + .05 * e, .13 + .31 * i + .47 * e), bp = K.filt('bandpass', f, q), m = K.gain(1), w = K.loop(B.slow, .7 + .23 * i + .11 * e, .21 * i + .53 * e), d = K.gain(.34); w.connect(d).connect(m.gain); K.chain(src, bp, m, g); return { bp, g }; }); return { ch, f, v }; });
    // breaking crests: a few voices given to the nearest ones. Dark onset (the crest going over), bright tail (the foam hissing out)
    this.noise = K.drift(B.white, B.slow, 1.03, .7); this.foam = K.drift(B.fizz, B.slow, 1.1, .3);
    this.v = Array.from({ length: VOICES }, (_, i) => { const lo = K.filt('bandpass', 330, .6), gl = K.gain(0), hi = K.filt('highpass', 1800, .6), gh = K.gain(0), lp = K.filt('lowpass', 12000, .5), pan = K.pan(0), wl = K.filt('lowpass', 280, .7), gw = K.gain(0), sz = K.gain(0); this.noise.connect(lo).connect(gl).connect(lp); this.foam.connect(hi).connect(gh).connect(lp); lp.connect(pan).connect(air); gl.connect(wl).connect(gw).connect(S.grp.air.water); gh.connect(sz).connect(S.grp.air.water); return { id: 0, gl, gh, lp, pan, gw, sz, lo, h: 0, a: 0 }; });
  }
  step(dt, sc, t, ear) {
    const S = this.S, sea = sc.sea, U = sea.wind, c = sc.cam;
    // far bed: level by the wind (calm 40, moderate 58, rough 67, storm 78 dB(A)); the hump goes down as the waves grow; a head low over the water hears a little less of it
    const dBA = 58 + (U < 9 ? 60 : 35) * Math.log10(Math.max(U, 1) / 9), /* calm 34, moderate 58, rough 68, storm 73 */ amp = db(dBA - 70 - 3 * clamp((U - 18) / 7) + 4 * clamp((6 - U) / 2)), /* storm: 3 dB back so that the seas stand out; calm: a little up */ f0 = 300 + 600 / (1 + 2 * sea.Hs);
    for (const b of this.bands) for (const ch of b.ch) { to(ch.g.gain, amp * b.v * 4.2, t, .3); to(ch.bp.frequency, b.f * f0 / 420, t, .5); }
    let pa = amp * amp, pw = 0;
    // breakers
    // far whitecaps: from about 8 m/s of wind crests break all over the sea, far more than the picture counts out near the camera. One every 2 to 6 s somewhere 40 to 200 m off, by chance, never by a clock
    const F = this.far ||= [], R = S.R, cap = clamp((U - 6.5) / 3); this.gap = (this.gap ?? 1 + R() * 3) - dt * cap * Math.pow(S.gust || 1, 4) * (this.crests ? .5 : 1); /* a gust whitens the sea */ const many = 1 + Math.max(0, U - 9) / 4; if (cap > 0 && this.gap <= 0 && F.length < (U > 12 ? 5 : 3)) { this.gap = clamp(R.exp() * 3.2, 1.6, 7) / many; const a = R() * 6.283, d = (U > 12 ? 20 : 40) + 160 * R() * R(); F.push({ id: -(this.fid = (this.fid || 0) + 1), x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d, y: sea.level, W: 3 + R() * 7, age: 0, up: .3 + R() * .3, life: 1.2 + R() * 2.2, k: 0, ts: 0, lift: (2.4 + R() * 2) * Math.max(d, 60) / 15 * amp / 1.6 * (1 + .8 * clamp((Math.hypot(c.x - sc.boat.mid[0], c.z - sc.boat.mid[2]) - 40) / 80)) /* far from the boat the sea's own crests are what there is to hear */ }); }
    // a storm: the picture has no single breakers then, the whole sea breaks. The high crests are taken from the sea itself at 12 points round the ear: each crest of more than .42 Hs that passes one of them breaks there
    const P = sea.probe, stormy = !!P && U > 20 && !sea.breakers.length; this.crests = stormy; if (P) { const n = P.length / 3, st = this.pr && this.pr.length === n * 2 ? this.pr : (this.pr = new Float32Array(n * 2)); for (let j = 0; j < n; j++) { const h = P[j * 3 + 2], was = st[j * 2], top = st[j * 2 + 1]; if (h > top) st[j * 2 + 1] = h; else if (stormy && !S.fresh && top > .42 * sea.Hs && h < top - .12 && was >= h && F.length < 7) { const hh = top / sea.Hs; F.push({ id: -(this.fid = (this.fid || 0) + 1), x: P[j * 3], z: P[j * 3 + 1], y: sea.level + h, W: 5 + 14 * hh * (.6 + R() * .8), age: 0, up: .35 + R() * .3, life: 1.8 + 3 * hh + R(), k: 0, ts: 0 }); st[j * 2 + 1] = -99; } if (h < 0) st[j * 2 + 1] = 0; st[j * 2] = h; } }
    for (let i = F.length; i--;) { const q = F[i]; q.age += dt; q.k = Math.min(1, q.age / q.up, Math.max(0, (q.life - q.age) / .6)); if (q.age > q.life) { q.k = 0; q.ts += dt; if (q.ts > 6) F.splice(i, 1); } }
    const V = this.v, L = F.length ? sea.breakers.concat(F) : sea.breakers; for (const v of V) v.seen = false;
    for (const q of L) { const dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z; q.d = Math.hypot(dx, dy, dz); q.dx = dx; q.dz = dz; let v = V.find(v => v.id === q.id); if (v) { v.seen = true; v.q = q; } }
    for (const q of L) { if (q.k <= 0 || V.some(v => v.id === q.id)) continue; let free = V.find(v => !v.seen && v.h < .03); if (!free) { const far = V.reduce((a, v) => v.seen && v.q.d > a.q.d ? v : a, { q: { d: q.d * 1.5 } }); if (!far.gl || far.h > .05) continue; free = far; } free.id = q.id; free.seen = true; free.q = q; free.h = 0; free.fresh = true; }
    for (const v of V) {
      const q = v.seen ? v.q : null, k = q ? q.k : 0; v.h = Math.max(k, v.h * Math.exp(-dt / (v.tau || 1.8))); if (q) { v.d = Math.max(4, q.d); v.px = (q.dx * c.rx + q.dz * c.rz) / (q.d || 1); v.W = q.W; v.lift = q.lift; v.tau = 1 + Math.min(3, q.W * .25); }
      if (v.fresh && q) { v.fresh = false; const p = S.rec && q.d < 220 ? S.piece(S.rec.wave) : null; if (p) { const R = S.R, a0 = (q.lift || 1.6) * Math.sqrt(q.W / 4) * 15 / v.d; S.shot(p.b, { t: t + q.d / 343 * .0, rate: .6 + R() * .22, fade: .15, gain: a0 * (.07 / p.rms) * 1.2, pan: v.px, lp: clamp(14000 / (1 + v.d / 60), 2500, 14000), wgain: a0 * .4, wlp: 400, group: 'air' }); } }
      if (!v.d) continue; const a = (v.lift || 1.6) * Math.sqrt((v.W || 4) / 4) * 15 / v.d, lo = a * k, hi = a * .5 * v.h; /* 1/r, the wider the louder */
      to(v.gl.gain, lo * 2.2, t, .08); to(v.gh.gain, hi * 3, t, .1); to(v.pan.pan, clamp(v.px * .85, -1, 1), t, .1); to(v.lp.frequency, clamp(14000 / (1 + v.d / 60), 2500, 14000), t, .2);
      // under water: a dull whoomp from the plume and a sizzle, heard from above without direction
      const aw = (v.lift ? .5 : 2.4) * Math.sqrt((v.W || 4) / 4) * 12 / Math.max(6, v.d); /* the far ones are no events under water: they are the bed */ to(v.gw.gain, aw * k * 2.2, t, .08); to(v.sz.gain, aw * .25 * v.h, t, .1);
      pa += lo * lo + hi * hi; pw += aw * aw * k * k;
    }
    S.heard((1 - ear.u) * pa + ear.u * pw);
  }
}
