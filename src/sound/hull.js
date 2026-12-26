// The sea against the plating, driven by the stations along the hull (wake.js meet): the wash by her speed, laps, blows of single seas,
// water over the casing and pouring back out of the flood slots. Wide sources: every station adds its share to each ear by where it is.
// Bubbles are synthesised (clouds of single ringing bubbles); the body of a splash and of the wash is real water where the recordings are loaded.
import { to, clamp, db, ears, bubble, band, TAU, smooth } from './core.js';

const E = [0, 0], GRAINS = 12;
// the textures are made at rms 0.1; these bring a station sum of 1 to a pressure of 1 (70 dB(A)). Order: fizz, gurgle, glug, rush
const GAIN = [6.3, 6.3, 6.3, 2.5], WGAIN = [3.2, 13, 16, 2.4];
export class HullSea {
  constructor(S) {
    this.name = 'hull'; this.S = S; const K = S.K, B = S.buf, air = S.grp.water.air, wat = S.grp.water.water;
    // textures, each with a copy for either ear that never runs in step with the other and whose speed wanders, so that what comes round again is not the same
    const tex = (buf, r, i) => { const lp = K.filt('lowpass', 16000, .5), p = S.pair(lp), w = S.pair(wat); lp.connect(air); [p.l, p.r].forEach((g, e) => { const s = K.drift(buf, B.slow, r * (e ? 1.06 : .95), e ? .61 + .1 * i : .17 + .07 * i, .1); s.connect(g); s.connect(e ? w.r : w.l); }); return { l: p.l, r: p.r, lp, wl: w.l, wr: w.r }; };
    this.fizz = tex(B.fizz, 1, 0); this.gurgle = tex(B.gurgle, 1, 1); this.glug = tex(B.glug, 1, 2); this.patter = tex(B.patter, 1.1, 3); /* drops falling from the flood slots and off the wet casing */
    // the rush of the bow wave and of water over the deck: real water in overlapping pieces (or, without the recordings, a band of noise)
    { const lp = K.filt('lowpass', 16000, .5), p = S.pair(lp), w = S.pair(wat); lp.connect(air); this.rush = { l: p.l, r: p.r, lp, wl: w.l, wr: w.r, next: [0, 0], lvl: [0, 0] };
      if (!S.rec) [p.l, p.r].forEach((g, e) => { const s = K.drift(e ? B.white2 : B.white, B.slow, 1, .3 * e), h = K.filt('bandpass', 900, .45); s.connect(h).connect(g); h.connect(e ? w.r : w.l); }); }
    this.voices = 0; this.budget = 6;
  }
  async build(tick) {
    // blows: a bank of splashes from soft to hard. Each: thud of the hollow casing, slap, a cloud of bubbles whose pitch settles, and for the hard ones spray falling back later
    const S = this.S, c = S.ctx, sr = c.sampleRate, R = S.R; this.grains = [];
    for (let v = 0; v < GRAINS; v++) {
      const h = (v + .5) / GRAINS, sec = .7 + h * 1.6 + R() * .3, n = Math.round(sr * sec), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
      // slap: noise 300 to 2500 Hz, 15 to 40 ms, brighter the harder
      { const m = Math.round(sr * .2), s = new Float32Array(m), tau = .012 + R() * .02 + .01 * h; for (let i = 0; i < m; i++) { const t = i / sr; s[i] = (R() * 2 - 1) * Math.min(1, t / .002) * Math.exp(-t / tau); } band(s, sr, 500 + 900 * h + R() * 300, .5); for (let i = 0; i < m; i++) d[i] += s[i] * (2 + 3 * h); }
      // thud: two or three modes of the plating over the tanks, 60 to 140 Hz, 120 to 250 ms
      for (let k = 0, nm = 2 + (R() * 2 | 0); k < nm; k++) { const f = 60 + R() * 80 + k * 35, tau = .05 + R() * .05, a = (.5 + h) * (.8 + R() * .8) / nm, ph = R() * TAU; for (let i = 0, m = Math.min(n, Math.round(sr * .45)); i < m; i++) { const t = i / sr; d[i] += a * Math.sin(TAU * f * t + ph) * Math.min(1, t / .004) * Math.exp(-t / tau); } }
      // the cloud: 30 to 300 bubbles from 10 to 40 ms on, for 150 to 600 ms; first small and many, then fewer and larger: the pitch centre falls from 1500 to 500 Hz
      { const nb = Math.round(30 + 270 * h * (.6 + R() * .6)), t1 = .01 + R() * .03, len = .15 + .45 * h + R() * .1; for (let k = 0; k < nb; k++) { const u = Math.pow(R(), 1.6), t = t1 + u * len, fc = 1500 * Math.pow(1 / 3, u), f = fc * Math.pow(2, R.n() * .7), r = 3.26 / clamp(f, 250, 7000); bubble(d, sr, t, r, (.25 + R() * R()) * Math.pow(r / .004, .8) * (1.3 - u) * .5, .1 * R() * 2); } }
      // falling back: 0.4 to 1.5 s after a hard blow a patter of drops, tiny broad ticks of 1 to 6 kHz, wider and later the harder
      if (h > .3) { const nd = Math.round(160 * (h - .25) * (.6 + R())), t0 = .3 + .5 * h, w = .25 + .5 * h; for (let k = 0; k < nd; k++) { const t = t0 + Math.abs(R.n()) * w, f = 1000 * Math.pow(6, R()), r = 3.26 / f; if (t < sec - .05) bubble(d, sr, t, r, (.05 + .12 * R() * R()) * (1 + h), .15); } }
      for (let i = 0, m = Math.round(sr * .03); i < m; i++) d[n - 1 - i] *= i / m; let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .9 / pk;
      this.grains.push({ b, last: -99 }); if (tick) await tick();
    }
    // small life for a quiet sea. Laps: a handful of bubbles of 2 to 6 mm after a soft touch of water on steel. Clops: the sea coming up under the casing's edge into the flood slots, a short hollow knock of the space under the deck
    this.laps = []; this.clops = [];
    for (let v = 0; v < 13; v++) { const lap = v < 8, sec = lap ? .4 + R() * .25 : .45 + R() * .2, n = Math.round(sr * sec), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
      { const m = Math.round(sr * .12), s = new Float32Array(m), tau = lap ? .015 + R() * .02 : .008 + R() * .008; for (let i = 0; i < m; i++) { const t = i / sr; s[i] = (R() * 2 - 1) * Math.min(1, t / .004) * Math.exp(-t / tau); } band(s, sr, lap ? 500 + R() * 500 : 700 + R() * 400, .6); for (let i = 0; i < m; i++) d[i] += s[i] * (lap ? 1.2 : 2); }
      if (lap) for (let k = 0, nb = 4 + (R() * 11 | 0); k < nb; k++) bubble(d, sr, .01 + Math.pow(R(), 1.5) * (.06 + R() * .2), .002 + R() * R() * .004, .1 + R() * .25, .1 + R() * .15);
      else { for (let k = 0, nm = 2 + (R() * 2 | 0); k < nm; k++) { const f = 180 + R() * 240, tau = .022 + R() * .03, a = (.5 + R() * .5) / nm, ph = R() * TAU; for (let i = 0, m = Math.round(sr * .3); i < m; i++) { const t = i / sr; d[i] += a * Math.sin(TAU * f * t + ph) * Math.min(1, t / .003) * Math.exp(-t / tau); } } for (let k = 0, nb = 2 + (R() * 4 | 0); k < nb; k++) bubble(d, sr, .02 + R() * .12, .003 + R() * .006, .15 + R() * .2, .08); }
      for (let i = 0, m = Math.round(sr * .03); i < m; i++) d[n - 1 - i] *= i / m; let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .9 / pk; (lap ? this.laps : this.clops).push({ b, last: -99 }); if (tick && v % 4 === 3) await tick(); }
  }
  /** One splash: how hard (0..1), how loud (pressure at the ear), where. */
  fire(t, h, amp, pan, dist, far) {
    if (this.voices > 14 || amp < .008) return; const S = this.S, R = S.R, lp = clamp(16000 / (1 + dist / 35), 1500, 16000) * (far ? .35 : 1), near = Math.min(1, 8 / Math.max(2, dist)), done = () => this.voices--;
    let gi = clamp(Math.round(h * GRAINS - .5 + R.n() * 1.2), 0, GRAINS - 1); for (let k = 0; k < GRAINS && S.t - this.grains[gi].last < 8; k++) gi = (gi + 1 + (R() * 3 | 0)) % GRAINS; const g = this.grains[gi]; g.last = S.t; const at = t + .035 + R() * .016;
    this.voices++; S.shot(g.b, { t: at, rate: .8 + R() * .45, gain: amp * 1.3, pan, lp, wgain: amp * 1.2 * near, done });
    // the body: a real small wave, taken from just before its top, played faster the smaller the blow
    const p = S.rec && amp > .05 && h > .12 ? S.piece(S.rec.wave) : null; if (p) (this.late ||= []).push(() => { const rate = 1.4 - .55 * h + R() * .15; this.voices++; S.shot(p.b, { t: at, rate, off: Math.max(0, p.peak - .1 - R() * .1), fade: .035 + .05 * h, gain: amp * (.07 / p.rms) * (.6 + .5 * h), pan, lp, wgain: amp * .3 * near, wlp: 500, hold: .35 + .9 * h, tail: .25 + .3 * h, done }); }); /* the body is made in the next step, for the same moment */
  }
  step(dt, sc, t, ear) {
    const S = this.S, b = sc.boat, c = sc.cam, tex = [this.fizz, this.gurgle, this.glug, this.rush]; let P = this.P ||= new Float64Array(16), pa = 0, pw = 0; P.fill(0); let dn = 0, dw = 0, small = null;
    this.budget = Math.min(4, this.budget + dt * 4); this.gone = b.live ? 0 : (this.gone || 0) + dt; this.rest = this.gone > 3; /* she is deep: no sea on her plating */
    if (b.live && b.st) {
      const n = b.n, d = b.st, v = Math.max(0, b.speed) * .5144, vk = Math.pow(v / 5.66, 2.5), half = n / 2, arm = this.arm && this.arm.length === n ? this.arm : (this.arm = new Float32Array(n)), pk = this.pk && this.pk.length === n ? this.pk : (this.pk = new Float32Array(n)), lq = this.lq && this.lq.length === n ? this.lq : (this.lq = new Float32Array(n)), gq = this.gq && this.gq.length === n ? this.gq : (this.gq = new Float32Array(n).fill(9)), ov = this.ov && this.ov.length === n ? this.ov : (this.ov = new Float32Array(n));
      // which side the listener is on: the far side lies behind the hull
      const lat = (c.x - b.mid[0]) * b.axis[0] + (c.z - b.mid[2]) * b.axis[2], high = clamp((c.y - b.mid[1] - 3) / 6);
      const big = Math.pow(Math.max(1, sc.sea.Hs / 2.2), 1.2); /* green water: what comes over in a big sea has many times the weight */
      const depth = b.depth || 0, gap = b.gap && b.gap.length === n ? b.gap : null, wd = smooth(.6, 1.6, depth), tw = .6 * (1 - smooth(3, 6.5, depth)); /* going under: each stretch of the hull falls silent as its deck goes under its own sea, gone at 1.5 m; the tower stands out longer */
      // the picture's own wave now and then arrives in a step: in one frame the climb jumps at dozens of stations at once. No sea does that; such a frame is not believed and the last one stands
      const rs = this.rs && this.rs.length === n ? this.rs : (this.rs = new Float32Array(n)); { let jumps = 0; for (let i = 0; i < n; i++) if (d[i * 9 + 4] - rs[i] > 2) jumps++; if (jumps < 8 || S.fresh) for (let i = 0; i < n; i++) rs[i] = d[i * 9 + 4]; }
      const dr = this.dr && this.dr.length === n ? this.dr : (this.dr = new Float32Array(n)), calm = .45 + 2.3 * clamp(2 - sc.sea.Hs); /* small life leads in a calm; in a seaway it stays under the seas */
      let ev = null;
      for (let i = 0; i < n; i++) {
        const k = i * 9, dx = d[k] - c.x, dy = d[k + 1] - c.y, dz = d[k + 2] - c.z, r = Math.hypot(dx, dy, dz), dist = Math.max(2.5, r), side = d[k + 3], rise = rs[i], over = d[k + 6], jet = d[k + 8], f = (i % half) / half; /* f: 0 stern .. 1 bow */
        const und = gap ? -gap[i] - .25 : depth - 2; let dry = 1 - wd * clamp(und / 1.5); if (Math.abs(f - .52) < .07 && tw > dry) dry = tw; /* a casing that was under is full of water: it pours out for a long time once it stands clear, each stretch at its own pace */ { const fill = S.fresh ? 0 : dry < .4 ? 1 : over > .6 ? .3 : 0; /* wholly under: full; a green sea over it: a third */ dr[i] = Math.max(fill, dr[i] * Math.exp(-dt / (7 + 5 * ((i * 7) % 5) / 4))); } if (dry <= 0) { pk[i] = 0; ov[i] = d[k + 6]; continue; }
        const shade = side * lat < 0 ? .3 + .7 * Math.max(high, clamp(1 - Math.abs(lat) / (b.beam + 1))) : 1, g = 5 / dist * shade * dry, gw = 5 / Math.max(2, r) * dry;
        // steady parts: the stem's curling sheet, the long hiss down the side, the churn over the screws; laps by how fast the sea moves on the plating; water over the casing; the slots pouring
        const stem = Math.exp(-Math.pow((f - .95) / .07, 2)), stern = Math.exp(-Math.pow((f - .04) / .06, 2)) * (b.shaft > 20 ? 1 : 0), dig = .15 + 1.15 * clamp(rise / 1.4, 0, 1.6) + .7 * over, /* the wash breathes: loud where the hull digs into a sea, nearly still where the sea falls away from it */ wash = vk * (1.1 * stem + .22 + .5 * stern) * dig, lap = Math.pow(Math.min(2.5, Math.abs(rise)) / 1.2, 1.4) * .09;
        const run = dr[i] * (1 - over) * dry * (gap ? clamp(gap[i] / .2) : 1) * 2, pour = Math.max(run, gap ? Math.max(jet, .2 * d[k + 7] * clamp(gap[i] / .3) * (1 - over)) : jet); /* the slots pouring, and what still runs off a wet casing that stands clear */
        const ob = over * big, lb = lap * Math.sqrt(big), aF = wash * .5 + lb * .5 + ob * .5 + pour * .08, aG = wash * .28 + lb + ob * .4 + pour * .45, aL = wash * .25 * stem + lb * .5 + ob * .5 + pour * .22 + vk * .4 * stern, aR = wash * .5 + ob * .5 + pour * .06, aP = pour * .7 + ob * .15;
        const px = (dx * c.rx + dy * c.ry + dz * c.rz) / (r || 1); ears(px, E); const gl = g * E[0], gr = g * E[1], g2 = gw * gw;
        P[0] += aF * aF * gl * gl; P[1] += aF * aF * gr * gr; P[2] += aG * aG * gl * gl; P[3] += aG * aG * gr * gr; P[4] += aL * aL * gl * gl; P[5] += aL * aL * gr * gr; P[6] += aR * aR * gl * gl; P[7] += aR * aR * gr * gr;
        P[12] += aP * aP * gl * gl; P[13] += aP * aP * gr * gr; P[14] += aP * aP * g2; P[8] += aF * aF * g2; P[9] += aG * aG * g2; P[10] += aL * aL * g2; P[11] += aR * aR * g2; const pp = (aF * aF + aG * aG) * g * g; dn += pp * dist; dw += pp;
        // blows: a sea climbing the plating fast. One event at the top of its climb; neighbours struck by the same crest count as one, also when it runs along the hull
        if (rise > pk[i]) pk[i] = rise; if (arm[i] > 0) arm[i] -= dt; let hit = 0;
        if (pk[i] > 1.7 && rise < pk[i] * .85 && arm[i] <= 0) { hit = pk[i]; arm[i] = .6; } if (rise < .5) pk[i] = 0;
        if (over > .3 && ov[i] <= .3 && arm[i] <= .3) { hit = Math.max(hit, 1.6 + 2.2 * over); arm[i] = .9; } ov[i] = over;
        // small life: the top of every little climb is a lap; the sea reaching the flood slots from below is a clop
        if (rise > lq[i]) lq[i] = rise; else if (lq[i] > .1 && lq[i] <= 1.7 && rise < lq[i] * .5 && arm[i] <= 0) { const a = Math.min(.6, Math.pow(lq[i], .8) * 1.1) * g * calm; if (!small || a > small.a) small = { a, pan: px, d: dist, clop: false }; lq[i] = 0; arm[i] = .35; } if (rise < 0) lq[i] = 0;
        if (gap) { if (gq[i] > .06 && gap[i] <= .06 && gq[i] < 5 && rise > .1 && over < .3) { const a = clamp(rise, .25, 1.5) * .7 * g * calm; if (!small || a > small.a) small = { a, pan: px, d: dist, clop: true }; } gq[i] = gap[i]; }
        if (hit) { const a = Math.pow(hit / 2, 1.5) * 4.2 * g * Math.sqrt(big); for (let j = Math.max(i - i % half, i - 5), je = Math.min(i - i % half + half, i + 6); j < je; j++) if (arm[j] < .4) arm[j] = .4;
          if (ev && ev.side === side && i - ev.i <= 5) { ev.n++; ev.i = i; if (a > ev.a) { ev.a = a; ev.h = hit; ev.pan = px; ev.d = dist; } } else { if (ev) this.fireEv(t, ev); ev = { side, i, n: 1, a, h: hit, pan: px, d: dist, far: shade < .6 }; } }
      }
      if (ev) this.fireEv(t, ev);
      this.madeNow = false; if (small && S.t >= (this.lapNext || 0) && small.a > .004 && this.voices < 12) { this.madeNow = true; const R = S.R; this.lapNext = S.t + (R() < .12 ? 1 + R() * 2 : Math.max(.06, R.exp() * .5)); /* the wait to the next is drawn by chance each time, now and then a longer hush: no pulse */ const L = small.clop ? this.clops : this.laps; let gi = (R() * L.length) | 0; for (let q = 0; q < L.length && S.t - L[gi].last < 3; q++) gi = (gi + 1) % L.length; L[gi].last = S.t; this.voices++; S.shot(L[gi].b, { t: t + .004 + R() * .02, rate: .75 + R() * .6, gain: small.a, pan: small.pan, lp: clamp(16000 / (1 + small.d / 35), 1500, 16000), wgain: small.a * .5 * Math.min(1, 8 / Math.max(2, small.d)), done: () => this.voices-- }); S.heard(small.a * small.a * .2); }
    }
    if (this.madeNow) { } else if (this.late && this.late.length) this.late.shift()(); else this.fireOne(t); /* making voices is the dearest thing in a step: never two blows' worth in one */
    const md = dw > 0 ? dn / dw : 30, lpf = clamp(18000 / (1 + md / 30), 3000, 16000);
    tex.forEach((x, i) => { const l = Math.sqrt(P[i * 2]), r = Math.sqrt(P[i * 2 + 1]), w = Math.sqrt(P[8 + i]); to(x.l.gain, l * GAIN[i], t, .06); to(x.r.gain, r * GAIN[i], t, .06); to(x.lp.frequency, lpf, t, .2); to(x.wl.gain, w * WGAIN[i] * .7, t, .08); to(x.wr.gain, w * WGAIN[i] * .7, t, .08); pa += (l * l + r * r) * .5; pw += w * w * .3; });
    { const x = this.patter, l = Math.sqrt(P[12]), r = Math.sqrt(P[13]), w = Math.sqrt(P[14]); to(x.l.gain, l * 9, t, .1); to(x.r.gain, r * 9, t, .1); to(x.lp.frequency, lpf, t, .2); to(x.wl.gain, w * 4, t, .1); to(x.wr.gain, w * 4, t, .1); pa += (l * l + r * r) * .5; }
    // real water for the rush: pieces overlapping, for each ear its own, each at its own speed
    if (S.rec) { const x = this.rush; for (let e = 0; e < 2; e++) { const lv = Math.sqrt(P[6 + e]) + Math.sqrt(P[11]) * ear.u; if (lv > .01 && S.t >= x.next[e]) { const R = S.R, q = S.rec.quiet, list = lv > .5 && R() < .3 ? S.rec.wave : q; let p = list[(R() * list.length) | 0]; if (p === x.lastp) p = list[(list.indexOf(p) + 1) % list.length]; x.lastp = p; const rate = .75 + R() * .5, len = p.b.duration / rate; x.next[e] = S.t + len * (.3 + R() * .12);
          const s = S.ctx.createBufferSource(), g = S.K.gain(0), at = t + .01; s.buffer = p.b; s.playbackRate.value = rate; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.085 / p.rms, at + len * .35); g.gain.setValueAtTime(.085 / p.rms, at + len * .5); g.gain.linearRampToValueAtTime(0, at + len * .98); s.connect(g); g.connect(e ? x.r : x.l); g.connect(e ? x.wr : x.wl); s.onended = () => g.disconnect(); s.start(at); } } }
    S.heard((1 - ear.u) * pa + ear.u * pw); this.pa = pa;
  }
  fireEv(t, ev) { const Q = this.queue ||= []; ev.at = this.S.t; Q.push(ev); if (Q.length > 4) { let w = 0; for (let i = 1; i < Q.length; i++) if (Q[i].a < Q[w].a) w = i; Q.splice(w, 1); } /* too many at once: the weakest goes */ }
  /** One blow a step is given its voices: making them is the dearest thing this layer does, and a crest that strikes in three places need not make them all in one frame. */
  fireOne(t) { const Q = this.queue; if (!Q || !Q.length) return; while (Q.length && this.S.t - Q[0].at > .2) Q.shift(); /* too late to belong to its sea */ if (!Q.length || this.budget < 1) return; let b = 0; for (let i = 1; i < Q.length; i++) if (Q[i].a > Q[b].a) b = i; const ev = Q.splice(b, 1)[0]; /* the strongest first; the rest wait their turn */ this.budget--; const a = ev.a * (1 + .2 * Math.min(4, ev.n - 1)); this.fire(t, clamp((ev.h - 1.5) / 2.3), a, ev.pan, ev.d, ev.far); this.S.heard(a * a * .3); this.count = (this.count || 0) + 1; }
}
