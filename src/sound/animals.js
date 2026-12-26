// Animals: the breath of whales and dolphins where and when the picture shows it, their leaving and falling back into the sea, and under water the clicks of sperm whales and the song of humpbacks.
// The scene lists them (adapter.js): id, kind, place, length, breath (> 0 while it blows), air (clear of the water).
import { clamp, band } from './core.js';

export class Animals {
  constructor(S) { this.name = 'animals'; this.S = S; this.seen = new Map(); this.calls = { song: { file: 'song.mp3', next: 0 } }; this.train = { on: false, next: -1, tc: 0, ici: .7 }; }
  async build(tick) {
    // breaths, made once: an outbreath of driven spray (a burst that opens bright and falls) and, after a short gap, the dull draw of the inbreath. Three for the great whales (1 to 1.6 s out), three for dolphins (a quarter second)
    const S = this.S, c = S.ctx, sr = c.sampleRate, R = S.R; this.blows = { whale: [], small: [] };
    // a sperm whale's click, made: three or four short pulses a fixed time apart (the sound running to and fro in the head: 5 to 7 ms for a grown whale), each a millisecond or two of 2 to 8 kHz, the second the strongest. Four of them, none alike
    // the fall of a breaching whale: a heavy dull boom under the white crash (the crash itself is the sea's own splash)
    { const n = Math.round(sr * 1.6), bf = c.createBuffer(1, n, sr), d = bf.getChannelData(0), lo = new Float32Array(n), mi = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; lo[i] = (R() * 2 - 1) * Math.min(1, t / .03) * Math.exp(-t / .45); mi[i] = (R() * 2 - 1) * Math.min(1, t / .015) * Math.exp(-t / .3); } band(lo, sr, 85, 1.2); band(mi, sr, 260, .7); let pk = 0; for (let i = 0; i < n; i++) { d[i] = (lo[i] * 2 + mi[i]) * Math.min(1, (n - i) / (sr * .1)); pk = Math.max(pk, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= .9 / pk; this.boom = bf; if (tick) await tick(); }
    this.clicks = []; for (let v = 0; v < 4; v++) { const ipi = .005 + .002 * R(), n = Math.round(sr * (ipi * 4 + .006)), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), A = [.4 + .2 * R(), 1, .4 + .15 * R(), .12 + .1 * R()]; for (let p = 0; p < 4; p++) { const f = 3200 + 2600 * R(), len = .001 + .001 * R(), i0 = Math.round(p * ipi * sr), m = Math.round(len * 3 * sr); for (let i = 0; i < m && i0 + i < n; i++) { const t = i / sr; d[i0 + i] += A[p] * Math.sin(6.2832 * (f * t + 900000 * t * t)) * Math.sin(Math.PI * Math.min(1, t / (len * .5)) / 2) * Math.exp(-t / (len * .6)); } } this.clicks.push(b); }
    for (let v = 0; v < 6; v++) { const big = v < 3, out = big ? 1 + R() * .6 : .22 + R() * .1, gap = big ? .25 + R() * .2 : .08, inn = big ? .7 + R() * .3 : .16, sec = out + gap + inn + .15, n = Math.round(sr * sec), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
      const part = (t0, len, f, q, a, att, shape) => { const m = Math.round(sr * (len + .1)), s = new Float32Array(m); for (let i = 0; i < m; i++) { const t = i / sr, u = t / len; s[i] = (R() * 2 - 1) * Math.min(1, t / att) * (u < 1 ? Math.pow(1 - u, shape) : 0); } band(s, sr, f, q); const i0 = Math.round(t0 * sr); for (let i = 0; i < m && i0 + i < n; i++) d[i0 + i] += s[i] * a; };
      if (big) { part(0, out, 520 + R() * 200, .5, 1.6, .05, .8); part(0, out * .7, 1700 + R() * 600, .5, 1.3, .03, 1.3); part(0, out * .35, 4200, .6, .7, .02, 1.5); part(out + gap, inn, 420 + R() * 120, .7, .5, .25, .6); }
      else { part(0, out, 1500 + R() * 500, .5, 1.4, .012, 1); part(0, out * .6, 4200 + R() * 1200, .6, 1, .008, 1.4); part(out + gap, inn, 1100 + R() * 300, .7, .45, .05, .7); }
      let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .9 / pk; (big ? this.blows.whale : this.blows.small).push({ b, last: -99 }); if (tick) await tick(); }
  }
  /** A recording of calls, fetched the first time such an animal is about. */
  need(k) { const q = this.calls[k], S = this.S; if (q.buf || q.asked || !S.o.assets) return; q.asked = true; fetch(S.o.assets + q.file).then(r => r.arrayBuffer()).then(a => S.ctx.decodeAudioData(a)).then(b => { q.buf = b; }).catch(e => console.warn('sound: ' + q.file + ' not loaded', e)); }
  /** Some seconds out of the recording, from a place in it that was not heard last, faded in and out. */
  call(k, t, len, gain) { const q = this.calls[k], S = this.S, R = S.R, b = q.buf; let off = (R() < .75 ? .45 + .55 * R() : R()) * Math.max(0, b.duration - len); /* mostly from the later part, where the song has force between 400 and 1500 Hz: a phone keeps that */ if (Math.abs(off - (q.off ?? -99)) < len * .6) off = (off + b.duration * .45) % Math.max(.1, b.duration - len); q.off = off; const s = S.ctx.createBufferSource(), g = S.K.gain(0); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 1); g.gain.setValueAtTime(gain, t + len - 1.5); g.gain.linearRampToValueAtTime(0, t + len); s.connect(g).connect(S.grp.animals.water); s.onended = () => g.disconnect(); s.start(t, off, len + .05); q.g = g; q.until = S.t + len; }
  step(dt, sc, t, ear) {
    const S = this.S, c = sc.cam, R = S.R, seen = this.seen; let sperm = 1e9, hump = 1e9, pw = 0, pa = 0;
    for (const a of sc.animals) {
      const dx = a.x - c.x, dy = a.y - c.y, dz = a.z - c.z, r = Math.hypot(dx, dy, dz), d = Math.max(4, r), pan = (dx * c.rx + dz * c.rz) / (r || 1), big = /Whale|humpback/.test(a.kind), was = seen.get(a.id); seen.set(a.id, { breath: a.breath > 0, air: a.air, t: S.t });
      if (a.kind === 'spermWhale' && a.y < sc.sea.level - 3) sperm = Math.min(sperm, d); if (/^humpback/.test(a.kind) && a.y < sc.sea.level - 3) hump = Math.min(hump, d);
      if (!was || S.fresh) continue;
      // the breath: once, as it begins
      if (a.breath > 0 && !was.breath && this.blows) { const L = big ? this.blows.whale : this.blows.small; let gi = (R() * L.length) | 0; if (S.t - L[gi].last < 4) gi = (gi + 1) % L.length; L[gi].last = S.t; const amp = (big ? 2.7 * Math.min(1.6, a.len / 12) : 4) * 15 / d * (d > 150 ? 150 / d : 1); /* a great whale's blow carries half a mile on a still day */
        if (amp > .003) { S.shot(L[gi].b, { t: t + .01 + Math.min(3, r / 343), /* sound takes its time: a third of a second for a hundred metres */ rate: (big ? .85 : .9) + R() * .3, gain: amp, pan, lp: clamp(14000 / (1 + d / 80), 1800, 14000), wgain: 0, group: 'animals' }); pa += amp * amp * .3; } }
      // out of the water and back into it: the sea's own splash, by the size of the body
      if (a.air !== was.air && S.hull && S.hull.grains) { const back = !a.air, size = clamp(a.len / 12, .15, 1.2), amp = (back ? (a.len > 8 ? 11 : 4) : 1.1) * (a.len < 5 ? 4.5 : 1) * Math.pow(a.len / 3, 1.2) * 5 / d; const at = t + Math.min(3, r / 343); S.hull.fire(at, back ? clamp(.2 + size, 0, 1) : .2, amp, pan, d, false); pa += amp * amp * .3;
        if (back && a.len > 8) { /* a great whale falling back: the boom, the crash, and water falling for two or three seconds after */ S.shot(this.boom, { t: at, rate: .85 + R() * .3, gain: amp * 1.5, pan, lp: 1200, wgain: 0, group: 'animals' }); S.hull.fire(at + .35 + R() * .2, .9, amp * .8, pan, d, false); S.hull.fire(at + 1 + R() * .4, .6, amp * .6, pan, d, false); S.hull.fire(at + 1.8 + R() * .5, .4, amp * .4, pan, d, false); } }
    }
    if (seen.size > 40) for (const [k, v] of seen) if (S.t - v.t > 5) seen.delete(k);
    // calls under water: pieces of the recordings with pauses between, as long as such an animal is down there. Sound goes far in water: little is lost in a mile
    if (sperm < 1e8 && this.clicks && ear.u > .2) { const q = this.train; if (q.next < 0) q.next = S.t + 1 + R() * 2; if (!q.on && S.t >= q.next) { q.on = true; q.end = S.t + 60 + R() * 120; q.tc = t + .05; q.ici = .5 + R() * .5; } /* a train of one to three minutes, then a silence */
      if (q.on) { const g = 3.4 * Math.min(1, Math.sqrt(50 / sperm)); while (q.tc < t + .08) { const s = S.ctx.createBufferSource(), gn = S.ctx.createGain(); s.buffer = this.clicks[(R() * 4) | 0]; s.playbackRate.value = .94 + R() * .12; gn.gain.value = g * (.7 + .5 * R()); s.connect(gn).connect(S.waterClear); s.onended = () => gn.disconnect(); s.start(Math.max(q.tc, t + .01)); q.ici = clamp(q.ici * (1 + (R() - .5) * .1), .45, 1.05); q.tc += q.ici; pw += g * g * .02; } if (S.t > q.end) { q.on = false; q.next = S.t + 20 + R() * 40; } } }
    for (const [k, d, len, gap, g0] of [['song', hump, 8, 5, 2.1]]) { const q = this.calls[k]; if (d > 1e8) continue; this.need(k); if (!q.buf) continue; const gain = g0 * Math.min(1, Math.sqrt(40 / d)); if (S.t >= q.next && ear.u > .2) { const L = len * (.7 + R() * .8); this.call(k, t + .05, L, gain); q.next = S.t + L + gap * (.4 + R() * 1.6); } pw += gain * gain * .05; }
    S.heard((1 - ear.u) * pa + ear.u * pw);
  }
}
