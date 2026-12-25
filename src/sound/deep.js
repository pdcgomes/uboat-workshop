// Under water: the sea's own noise from above, the screws (blades opening a hiss when they cavitate), the motors, and the passage of the ear through the surface.
import { to, clamp, smooth, db, bubble, TAU } from './core.js';

export class Deep {
  constructor(S) {
    this.name = 'deep'; this.S = S; const K = S.K, B = S.buf, c = S.ctx, wat = S.grp.air.water, bw = S.grp.boat.water;
    // the bed: bubble noise of the whole surface, flat hump at 200 to 500 Hz, falling 5 to 6 dB an octave above. Calm: nothing a person would hear
    { const p = S.pair(wat); this.bed = [p.l, p.r].map((g, e) => { const s = K.drift(e ? B.white : B.white2, B.slow, .97 + .05 * e, .5 + .2 * e), a = K.filt('bandpass', 340, .5), b2 = K.filt('bandpass', 1300, .5), gb = K.gain(.38), m = K.gain(1), w = K.loop(B.slow, .9 + .2 * e, .37 + .4 * e), d = K.gain(.3); s.connect(a).connect(m); s.connect(b2).connect(gb).connect(m); w.connect(d).connect(m.gain); m.connect(g); return g; }); }
    // the screws: per shaft a noise opened by its blades. The envelope is made once for 60 turns (one blade always louder, none alike) and played at the shaft's speed
    { const sr = 8000, turns = 60, per = .1, n = Math.round(sr * turns * 3 * per), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), R = S.R, bl = [1, .45, .62]; for (let q = 0; q < turns * 3; q++) { const a = bl[q % 3] * db(R.n() * 1.2), t0 = (q + R.n() * .02) * per, w = per * (.27 + R() * .06), i0 = Math.round((t0 - w) * sr), m = Math.round(2 * w * sr); for (let i = 0; i < m; i++) { const k = ((i0 + i) % n + n) % n, v = a * (.5 - .5 * Math.cos(TAU * i / m)); if (v > d[k]) d[k] = v; } } this.blade = b; this.bladeRpm = 60 / (3 * per); }
    this.cav = K.drift(B.white, B.slow, .91, .2); this.crk = K.drift(B.fizz, B.slow, .8, .8);
    this.sh = [0, 1].map(i => { const hump = K.filt('bandpass', 480, .45), hs = K.filt('lowpass', 5000, .5), cr = K.filt('highpass', 900, .5), cg = K.gain(.5), am = K.gain(.5), env = c.createBufferSource(), dp = K.gain(.3), g = K.gain(0); env.buffer = this.blade; env.loop = true; env.playbackRate.value = 0; env.start(0, i * 3.3); K.run.push(env); env.connect(dp).connect(am.gain); this.cav.connect(hump).connect(hs).connect(am); this.crk.connect(cr).connect(cg).connect(am); const pn = K.pan(i ? .7 : -.7); am.connect(g).connect(pn).connect(bw);
      // the same churn in air, close over the stern only
      const ga = K.gain(0), al = K.filt('lowpass', 700, .6); am.connect(al).connect(ga).connect(S.grp.boat.air); return { hump, am, env, dp, g, ga }; });
    // motors: a faint hum of slots and brushes, narrow noise that follows the revolutions; and the screw that sings at about 80 turns
    this.hum = [1, 2, 3.5].map((k, i) => { const f = K.filt('bandpass', 200, 28), g = K.gain(0); this.cav.connect(f).connect(g).connect(bw); return { f, g, k, v: [1, .6, .35][i] }; });
    { const f = K.filt('bandpass', 430, 45), am = K.gain(.4), g = K.gain(0), w = K.loop(B.slow, 5, .9), wd = K.gain(14), eg = K.gain(.5); this.cav.connect(f).connect(am).connect(g).connect(bw); w.connect(wd).connect(f.frequency); this.sing = { f, am, g }; this.sh[0].env.connect(eg).connect(am.gain); }
    // the surface working at the ear (waterline view): close laps and gurgle as it comes and goes
    { const s = K.drift(B.gurgle, B.slow, 1.25, .45), s2 = K.drift(B.glug, B.slow, 1.4, .15), g = this.lap = K.gain(0), lpw = K.filt('lowpass', 1500, .6); s.connect(g); s2.connect(g); g.connect(S.grp.water.air); g.connect(lpw).connect(S.grp.water.water); }
    this.last = -9; this.spd = 0;
  }
  async build(tick) {
    // going under: a round gulp (the air caught at the ear: one or two bubbles of 150 to 400 Hz) and a cloud of fine bubbles dying in a second or two. Coming out: drops and a trickle off the ear
    const S = this.S, c = S.ctx, sr = c.sampleRate, R = S.R; this.inn = []; this.outt = [];
    for (let v = 0; v < 6; v++) {
      { const sec = 1.6 + R() * .6, n = Math.round(sr * sec), b = c.createBuffer(1, n, sr), d = b.getChannelData(0); for (let k = 0, m = 1 + (R() * 2 | 0); k < m; k++) bubble(d, sr, .01 + k * (.05 + R() * .08), 3.26 / (150 + R() * 250), .5 + R() * .3, .04); for (let k = 0, m = 120 + R() * 120; k < m; k++) { const t = .03 + R.exp() * .35, r = .0008 + R() * R() * .004; if (t < sec - .1) bubble(d, sr, t, r, (.03 + R() * .1) * Math.exp(-t * 1.2), .1); } this.inn.push(b); }
      { const sec = 1 + R() * .5, n = Math.round(sr * sec), b = c.createBuffer(1, n, sr), d = b.getChannelData(0); for (let k = 0, m = 40 + R() * 50; k < m; k++) { const t = .02 + R.exp() * .25, r = 3.26 / (900 * Math.pow(6, R())); if (t < sec - .05) bubble(d, sr, t, r, (.08 + R() * .2) * Math.exp(-t * 2), .15); } this.outt.push(b); }
      if (tick) await tick();
    }
  }
  step(dt, sc, t, ear) {
    const S = this.S, b = sc.boat, c = sc.cam, U = sc.sea.wind; let pw = 0;
    // bed by the wind: storm clearly there, calm at the threshold of hearing
    { const a = db(38 + 24 * Math.log10(Math.max(U, 2) / 3.6) / Math.log10(25 / 3.6) - 70 + (U < 5 ? -8 : 0)), deep = Math.exp(-ear.depth / 200); for (const g of this.bed) to(g.gain, a * 1.7 * deep, t, .3); pw += a * a * .3; }
    // screws
    { const rpm = b.shaft || 0, dx = b.screws[0] - c.x, dy = b.screws[1] - c.y, dz = b.screws[2] - c.z, r = Math.hypot(dx, dy, dz), d = Math.max(3, r), h = Math.max(.3, (sc.sea.level - b.screws[1])), vt = Math.PI * 2 * (b.screwR || .9) * rpm / 60, vi = Math.sqrt(2 * (101000 + 10050 * h) / (1025 * 1.5)), cav = smooth(.95, 1.2, vt / vi), turn = smooth(15, 50, rpm);
      const a = turn * db(Math.min(74, 61 + 30 * Math.log10(Math.max(rpm, 20) / 100)) + 9 * cav - 70) * 10 / d * (r > 200 ? Math.sqrt(200 / r) : 1), depth = .58 + .3 * cav; /* without cavitation the swish grows steeply with the turns; cavitation sets a hiss on top */ this.cavNow = cav;
      this.sh.forEach((s, i) => { to(s.env.playbackRate, rpm * (i ? 1.013 : 1) / this.bladeRpm, t, .1); to(s.dp.gain, depth * 1.6, t, .2); to(s.am.gain, 1 - depth, t, .2); to(s.g.gain, a * 2.6, t, .1); to(s.hump.frequency, 700 - 300 * cav, t, .3);
        const ra = Math.max(3, r), aa = turn * (b.depth < 1.5 ? 1 : 0) * db(60 + 8 * clamp(rpm / 470) - 70) * 5 / ra; to(s.ga.gain, aa * 2, t, .15); }); pw += a * a * 2;
      // motors and the singing screw
      const mot = b.motors ? smooth(20, 60, rpm) : 0, am = mot * db(40 - 70) * 10 / d; for (const hm of this.hum) { to(hm.f.frequency, clamp(rpm / 60 * 48 * hm.k, 60, 3000), t, .1); to(hm.g.gain, am * hm.v * 30, t, .2); }
      const sg = b.motors ? Math.exp(-Math.pow((rpm - 82) / 14, 2)) : 0; to(this.sing.g.gain, sg * db(44 - 70) * 10 / d * 40, t, .3); to(this.sing.f.frequency, 380 + rpm * .8, t, .5);
    }
    // the surface at the ear
    { const s = c.sub, ds = this.s0 === undefined ? 0 : (s - this.s0) / dt; this.s0 = s; this.spd += (Math.min(6, Math.abs(ds)) - this.spd) * (1 - Math.exp(-dt / .15)); const at = s > .02 && s < .98 ? 1 : 0; to(this.lap.gain, at * clamp(this.spd * .5, 0, 1.5) * .9, t, .06);
      const u = ear.u, was = this.u0 ?? u; this.u0 = u; if ((u >= .5) !== (was >= .5) && S.t - this.last > 1.5) { this.last = S.t; const down = u >= .5, R = S.R, k = clamp(.4 + this.spd * .25, .4, 1.3), src = S.ctx.createBufferSource(), g = S.K.gain(k * (down ? 1.6 : .9)); src.buffer = (down ? this.inn : this.outt)[R() * 6 | 0]; src.playbackRate.value = .85 + R() * .35; src.connect(g).connect(down ? S.waterNear : S.grp.water.air); src.onended = () => g.disconnect(); src.start(t + .01); } }
    S.heard(ear.u * pw);
  }
}
