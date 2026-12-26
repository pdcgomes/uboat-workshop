// Inside the boat: what comes through the steel, kept modest (the rooms' own machinery leads). Ventilation, the sea along the casing overhead, the diesels through the bulkheads, dived the motors' faint hum and now and then a drip.
// The sea cannot be seen from inside, so its slaps come by chance at the pace the sea state and the boat's speed give; the engines are the outside layer's own sound, heard through steel.
import { to, clamp, smooth, band } from './core.js';

const ENG = .7; /* the engines' own level (diesel.js, before place and distance) brought to the rooms' scale */
export class Rooms {
  constructor(S) { this.name = 'rooms'; this.S = S; this.own = null; this.next = 0; this.end = [0, 1].map(() => ({ h: null, v: 0, pk: 0, last: -9 })); this.wet = 0; this.drip = 0; this.k = 0; }
  async build(tick) {
    // a sea striking the casing overhead: a dull slap with a hollow boom after it. Three, made once
    const S = this.S, c = S.ctx, sr = c.sampleRate, R = S.R; this.slaps = []; for (let v = 0; v < 3; v++) { const n = Math.round(sr * .9), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), a = new Float32Array(n), h = new Float32Array(n), ta = .12 + .1 * R(), tb = .3 + .2 * R(); for (let i = 0; i < n; i++) { const t = i / sr, x = R() * 2 - 1; a[i] = x * Math.min(1, t / (.025 + .015 * v / 2)) * Math.exp(-t / ta); h[i] = (R() * 2 - 1) * Math.min(1, t / .04) * Math.exp(-t / tb); } band(a, sr, 220 + 100 * R(), .6); band(h, sr, 75 + 40 * R(), 2.5); for (const [z, fc] of [[a, 550], [h, 260]]) { const k = 1 - Math.exp(-6.2832 * fc / sr); for (let pass = 0; pass < 4; pass++) { let y = 0; for (let i = 0; i < n; i++) { y += k * (z[i] - y); z[i] = y; } } } /* through steel: nothing above 600 Hz, 24 dB an octave; a thud, not a splash */ let pk = 0; for (let i = 0; i < n; i++) { d[i] = (2.5 * a[i] + 1.6 * h[i]) * Math.min(1, (n - i) / (sr * .05)); pk = Math.max(pk, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= .9 / pk; this.slaps.push(b); if (tick) await tick(); }
  }
  /** The graph is made on stepping inside and let go on leaving. */
  wake() {
    const S = this.S, K = S.K, B = S.buf, c = S.ctx, sr = c.sampleRate, R = S.R, n0 = K.run.length, out = this.out = K.gain(0); out.connect(S.roomOut); const breath = (r, o, depth, g) => { const w = K.loop(B.slow, r, o), d = K.gain(depth); w.connect(d).connect(g.gain); };
    // ventilation: a soft broad breath of 150 to 600 Hz
    { const s = K.drift(B.white, B.slow, .93, .37), bp = K.filt('bandpass', 300, .6), lp = K.filt('lowpass', 600, .5), m = K.gain(1), g = this.vent = K.gain(0); s.connect(bp).connect(lp).connect(m).connect(g).connect(out); breath(7.7, .2, .15, m); }
    // the sea along the casing: a dull rush under 600 Hz, swelling and falling
    { const s = K.drift(B.white2, B.slow, .81, .66), lp = K.filt('lowpass', 450, .5), hp = K.filt('highpass', 70, .5), m = K.gain(.7), g = this.rush = K.gain(0); s.connect(lp).connect(hp).connect(m).connect(g).connect(out); breath(3.1, .5, .3, m); breath(11.3, .15, .25, m); }
    // water draining in the casing over the head after a sea has gone along it
    { const s = K.drift(B.gurgle, B.slow, .7, .3), lp = K.filt('lowpass', 650, .5), lp2 = K.filt('lowpass', 800, .5), g = this.drain = K.gain(0); s.connect(lp).connect(lp2).connect(g).connect(out); }
    // the motors, dived: a faint narrow band of noise at the pace of their slots, no tone
    { const s = K.drift(B.white, B.slow, 1.11, .81), bp = this.humF = K.filt('bandpass', 200, 9), bp3 = this.humF3 = K.filt('bandpass', 600, 7), g3 = K.gain(.6), m = K.gain(1), g = this.hum = K.gain(0); s.connect(bp).connect(m).connect(g).connect(out); s.connect(bp3).connect(g3).connect(m); /* and its third multiple, which a small speaker can give */ breath(5.3, .7, .3, m); }
    // the diesels through the bulkheads: the outside layer's own sound, dulled by steel
    { const lp = this.engF = K.filt('lowpass', 500, .5), lp2 = this.eng2 = K.filt('lowpass', 700, .5), g = this.eng = K.gain(0); lp.connect(lp2).connect(g).connect(out); }
    this.own = K.run.slice(n0); this.tap = null;
  }
  sleep() { const K = this.S.K; this.untap(); for (const s of this.own) { try { s.stop(); s.disconnect(); } catch (e) { } const i = K.run.indexOf(s); if (i >= 0) K.run.splice(i, 1); } this.out.disconnect(); this.own = null; }
  untap() { if (this.tap) { for (const n of this.tap) { try { n.disconnect(this.engF); } catch (e) { } } this.tap = null; } }
  one(buf, t, gain, rate, off, len) { const S = this.S, s = S.ctx.createBufferSource(), g = S.ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; if (len) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .02); g.gain.setValueAtTime(gain, t + len - .08); g.gain.linearRampToValueAtTime(0, t + len); } else g.gain.value = gain; s.connect(g).connect(this.out); s.onended = () => g.disconnect(); if (len) s.start(t, off, len + .02); else s.start(t); }
  step(dt, sc, t) {
    const S = this.S, R = S.R, b = sc.boat; if (!sc.inside) { if (this.own) this.sleep(); return; } if (!this.own) { if (!S.buf.gurgle) return; this.wake(); this.next = S.t + 1 + R() * 3; this.drip = S.t + 5 + R() * 10; }
    const depth = b.depth || 0, up = 1 - smooth(2, 9, depth) /* 1 surfaced */, Hs = sc.sea.Hs || 0, v = Math.abs(b.speed || 0), off = sc.roomsOff || { diesel: 2, motor: 3 };
    to(this.out.gain, 1, t, .4); to(this.vent.gain, .1, t, .5);
    // the sea: by the sea state and her way through it; nothing of it when she is deep
    const sea = up * (.25 + .75 * clamp(Hs / 2.5)) * (.5 + .5 * clamp(v / 12)); to(this.rush.gain, .06 * sea + .004 * (1 - up) * clamp(v / 6), t, .6);
    if (b.ride) { /* her own motion, reckoned inside too: a thud when an end of her comes down on the sea (its fall turns), water overhead when she buries it */ const L = b.L || 70, y = b.ride[0], pp = b.ride[1]; for (let e = 0; e < 2; e++) { const q = this.end[e], h = y + (e ? -1 : 1) * pp * L * .43, vv = q.h === null || S.fresh ? 0 : (h - q.h) / Math.max(dt, .001); q.h = h; q.v += (vv - q.v) * Math.min(1, dt / .12); if (q.v < -q.pk) q.pk = -q.v; else if (q.pk > .35 && q.v > -q.pk * .5 && up > .5 && S.t - q.last > 1.2) { const k = clamp(q.pk / 4), a = .15 * (.2 + .8 * k) * (.7 + .6 * R()); this.count = (this.count || 0) + 1; this.one(this.slaps[(R() * 3) | 0], t + .02, a, .8 + R() * .4); this.wet = Math.min(1, this.wet + .25 + .6 * k + (Math.abs(pp) * L * .43 > 1.5 ? .4 : 0)); q.pk = 0; q.last = S.t; } if (q.v > 0) q.pk *= Math.exp(-dt / .5); } }
    else if (S.t >= this.next) { /* no motion given (old recordings): by chance at the sea's pace */ const k = clamp(sea * 1.4); this.next = S.t + Math.max(.5, R.exp() * (2.5 + 9 * (1 - k))); if (up > .5 && k > .08) { const a = .08 * k * (.5 + R()); this.one(this.slaps[(R() * 3) | 0], t + .02, a, .8 + R() * .4); this.wet = Math.min(1, this.wet + .5 * k + .3 * R()); } }
    this.wet *= Math.exp(-dt / 2.8); to(this.drain.gain, .08 * this.wet * up, t, .25);
    // the diesels: next room 15 dB down and dull above 500 Hz, two rooms 25 dB and 250 Hz; in their own room the room's machinery is the sound
    const D = S.diesel, n = off.diesel, run = D && !D.rest && !sc.machines && up > 0; if (run) { if (!this.tap) { this.tap = D.e.map(e => e.sum); for (const n of this.tap) n.connect(this.engF); } to(this.engF.frequency, n === 0 ? 2600 : n === 1 ? 500 : n === 2 ? 300 : 200, t, .3); to(this.eng2.frequency, n === 0 ? 3500 : 700, t, .3); to(this.eng.gain, (n === 0 ? .28 : n === 1 ? .045 : n === 2 ? .013 : .006) * ENG * up, t, .3); /* in the engine room itself: the engines, by far the loudest place in the boat */ } else { to(this.eng.gain, 0, t, .3); if (this.tap && this.eng.gain.value < .001) this.untap(); }
    // dived: the motors as a faint hum from aft
    const rpm = b.shaft || 0, mot = b.motors && !sc.machines ? smooth(20, 60, rpm) : 0; to(this.humF.frequency, clamp(rpm / 60 * 48, 60, 400), t, .3); to(this.humF3.frequency, clamp(rpm / 60 * 144, 180, 1200), t, .3); to(this.hum.gain, mot * (off.motor ? .9 / (1 + off.motor) : 1.6), t, .5);
    // and now and then a drip
    if (up < .5 && S.t >= this.drip) { this.drip = S.t + 6 + R.exp() * 14; const P = S.buf.patter; if (P) this.one(P, t + .02, .02 * (.5 + R()), .8 + R() * .5, R() * (P.duration - .5), .22 + R() * .2); }
  }
  dispose() { if (this.own) this.sleep(); }
}
