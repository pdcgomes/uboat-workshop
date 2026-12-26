// Sound, shared parts: seeded chance, buffers made once (noise, slow wander, bubble clouds), small helpers for the graph.
// Everything here works on an AudioContext and on an OfflineAudioContext alike.

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const db = v => Math.pow(10, v / 20);

/** A small seeded generator (mulberry32): the same seed renders the same sound, which tests need. */
export function chance(seed = 1) {
  let a = seed >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.n = () => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) * 1.732; }; /* near enough to a normal deviate */
  r.exp = () => -Math.log(1 - r() * .999999);
  return r;
}

/** Sets a parameter towards v with time constant tc, only when it has moved. Keeps the event lists short. */
export function to(p, v, t, tc = .05) {
  if (!(v === v)) return; const was = p._v;
  if (was !== undefined && Math.abs(v - was) <= 1e-4 * (Math.abs(was) + 1e-3)) return;
  p._v = v; if (was === undefined) p.setValueAtTime(v, t); else p.setTargetAtTime(v, t, tc);
}

/** White noise. */
export function noise(ctx, sec, R) {
  const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  return b;
}

/** A slow wander for gains: noise held between lo and hi Hz, rate 8 kHz, scaled to about +-1, the ends joined so that a loop has no step. */
export function wander(ctx, sec, lo, hi, R) {
  const sr = 8000, n = Math.round(sr * sec), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), q = 16, nn = Math.ceil(n / q) + 1, c = new Float32Array(nn);
  const k = 24, f = [], p = [], a = []; for (let i = 0; i < k; i++) { f.push(Math.max(1, Math.round((lo * Math.pow(hi / lo, R())) * sec)) / sec); p.push(R() * TAU); a.push(.6 + R()); } /* whole numbers of turns in the buffer: seamless */
  let m = 0; for (let i = 0; i < nn; i++) { const t = (i * q % n) / sr; let s = 0; for (let j = 0; j < k; j++) s += a[j] * Math.sin(TAU * f[j] * t + p[j]); c[i] = s; m = Math.max(m, Math.abs(s)); } /* reckoned at every 16th sample, drawn straight between: it holds nothing faster than a few Hz */
  for (let i = 0; i < n; i++) { const u = i / q, i0 = u | 0, fr = u - i0; d[i] = (c[i0] + (c[i0 + 1] - c[i0]) * fr) / m; }
  return b;
}

/** One bubble ringing into d (Minnaert: f = 3.26 / r; damping and rising pitch after van den Doel 2005). r in m, xi 0..0.3: how fast the pitch climbs. wrap: runs on round the end of the buffer. */
export function bubble(d, sr, t0, r, amp, xi = 0, wrap = false) {
  const n = d.length, f0 = 3.26 / r, dmp = .13 / r + .0072 * Math.pow(r, -1.5); if (f0 > sr * .45) return;
  const len = Math.round(sr * 5.5 / dmp), i0 = Math.round(t0 * sr), w = TAU * f0 / sr, sig = xi * dmp / sr, g = Math.exp(-dmp / sr), att = Math.max(2, Math.round(sr * .2 / f0)); /* a short soft start: no click */
  // a two-pole ring; where the pitch climbs, its coefficient is set anew every 32 samples
  const k2 = g * g, m = wrap ? len : Math.min(len, n - i0); let k1 = 2 * Math.cos(w) * g, y1 = 0, y2 = -amp * Math.sin(w) / g;
  for (let i = 0; i < m; i++) { if (sig && (i & 31) === 0) k1 = 2 * Math.cos(w * (1 + sig * i)) * g; const y = k1 * y1 - k2 * y2; y2 = y1; y1 = y; let k = i0 + i; if (k >= n) k %= n; if (k >= 0) d[k] += i < att ? y * i / att : y; }
}

/**
 * A cloud of bubbles as a texture that loops without a seam.
 * o: sec, rate (bubbles a second), r0..r1 (radius, m), slope (number law r^-slope), clump (0..1: share that comes in bursts), bursts (a second), xi (pitch climb), level (rms).
 */
export async function bubbles(ctx, o, R, pace) {
  const sr = ctx.sampleRate, n = Math.round(sr * o.sec), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const count = Math.round(o.rate * o.sec), e = 1 - (o.slope ?? 2.2), A = Math.pow(o.r0, e), B = Math.pow(o.r1, e);
  const nb = Math.max(1, Math.round(o.sec * (o.bursts ?? 1.3))), bt = [], bw = [], ba = []; for (let i = 0; i < nb; i++) { bt.push(R() * o.sec); bw.push(.04 + R() * R() * .45); ba.push(.3 + R() * 1.4); }
  for (let q = 0; q < count; q++) {
    if (pace && (q & 63) === 63) await pace();
    const r = Math.pow(A + (B - A) * R(), 1 / e); let t0 = R() * o.sec, a = 1; if (R() < (o.clump || 0)) { const j = (R() * nb) | 0; t0 = bt[j] + Math.abs(R.n()) * bw[j]; t0 = ((t0 % o.sec) + o.sec) % o.sec; a = ba[j]; }
    bubble(d, sr, t0, r, a * Math.pow(r / o.r1, o.pow ?? 1.2) * (.2 + R() * R() * 1.6) * (R() < .5 ? -1 : 1), (o.xi ?? .1) * R() * 2, true);
  }
  let s = 0; for (let i = 0; i < n; i++) s += d[i] * d[i]; s = Math.sqrt(s / n) || 1; const k = (o.level ?? .1) / s; for (let i = 0; i < n; i++) d[i] *= k;
  return b;
}

/** Scales a channel to a given rms. */
export function level(d, rms) { let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; s = Math.sqrt(s / d.length) || 1; const k = rms / s; for (let i = 0; i < d.length; i++) d[i] *= k; return d; }

/** A biquad band-pass run over a channel in place (constant peak gain), for buffers made at the start. */
export function band(d, sr, f, q) { const w = TAU * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } return d; }

/** Graph helpers bound to one context. */
export function kit(ctx) {
  const K = {
    gain: (v = 1) => { K.n++; const g = ctx.createGain(); g.gain.value = v; return g; },
    filt: (type, f, q = .707, g = 0) => { K.n++; const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; },
    pan: (v = 0) => { K.n++; const p = ctx.createStereoPanner(); p.pan.value = v; return p; },
    /** A looping source, started at a point of its own so that copies of one buffer never run in step. */
    loop: (buf, rate = 1, at = 0) => { K.n++; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(0, (at * buf.duration) % buf.duration); K.run.push(s); return s; },
    /** The same, its speed wandering by a share w, led by one of three slow sources shared by all: what comes round again is then never the same samples, also for plain noise. */
    drift: (buf, slow, rate, at, w = .09) => { const s = K.loop(buf, rate, at); if (!K.slow) K.slow = [[.83, .11], [1.37, .47], [2.3, .73]].map(([r, o]) => K.loop(slow, r, o)); const g = K.gain(w * rate * (K.nd % 2 ? -1 : 1) * (1 + .13 * (K.nd % 5))); K.slow[K.nd++ % 3].connect(g).connect(s.playbackRate); return s; },
    chain: (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]; },
    run: [], nd: 0, n: 0,
  };
  return K;
}

/** Equal power left and right from a direction: x = sine of the angle off the nose, -1 left .. +1 right. Never wholly one ear: heads leak. */
export function ears(x, out) { const a = (clamp(x * .85, -1, 1) + 1) * Math.PI / 4; out[0] = Math.cos(a); out[1] = Math.sin(a); return out; }
