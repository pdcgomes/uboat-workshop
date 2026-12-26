// The sound of the scene outside the boat: one object, stepped once a frame with a plain description of what the picture shows.
//
//   const S = new Soundscape(ctx, { seed, out });   ctx: an AudioContext or an OfflineAudioContext; out: where it plays (default ctx.destination)
//   await S.ready;                                  buffers are made in small pieces so that the picture does not stall
//   S.enable(true);                                 the switch "Sound"; fades in; off: fades out and leaves the graph
//   S.step(dt, scene);                              once a frame; dt 0 or scene.on false: holds its breath (pause, blueprint)
//   S.pause(true / false);                          page hidden
//   S.setGroup('air' | 'water' | 'boat' | 'animals' | 'room', 0..1)
//   S.roomOut                                       the bus for the sounds the rooms make themselves (kit.js sends them here)
//   S.dispose()
//
// THE SCENE, all in world metres (y up), refilled by adapter.js each frame:
//   on        the sea is shown at all
//   cam       { x, y, z, rx, ry, rz (unit vector to the listener's right), surf (height of the sea at the camera), sub (0 in air .. 1 under, .5 with the eye in the surface) }
//   sea       { wind (m/s), Hs (m), dir (rad, where the waves run to), level (height of the calm sea), breakers: [{ id, x, y, z, W (half width, m), k (0..1 breaking now), ts (s since it died) }] }
//   boat      { L, beam (half), speed (kn), depth (m, 0 surfaced), mid [x,y,z], axis [x,y,z] (unit, to starboard), rpm [port, starboard] (0: stopped), cyl, rpmMax,
//               shaft (rpm of the screws), blades, motors (bool), screwR (m), screws [x,y,z], exhaust [[x,y,z] port, [x,y,z] starboard], drown [port, starboard] (0..1: sea over the outlet),
//               venting, blowing (0 | 1), live (stations valid), n, st: Float32Array(n * 9) per station x, y, z, side (+1 starboard), rise (m/s), hit, over (0..1), wet (0..1), jet (0..1) }
//   inside    null or the name of the room the listener stands in
//   animals   [{ id, kind (the visit's name: spermWhale, humpback, ...), x, y, z, len, breath (> 0 while it blows), air (clear of the water), mode }]
//
// Two media, two mixes (not one mix with a filter): every source feeds the air bus, the water bus or both with what would arrive by that path.
// The ear's own state (sub) cross-fades the buses; under water the picture narrows to a quarter of its width and loses its top.
// Levels inside are in units of sound pressure with 1 = about 70 dB(A) at the ear; the master follows the scene's loudness half way, as an ear and a phone both need (calm is not mute, storm does not clip).
import { chance, kit, to, clamp, smooth, db, noise, wander, bubbles } from './core.js';
import { OpenSea } from './sea.js';
import { HullSea } from './hull.js';
import { Diesels } from './diesel.js';
import { Deep } from './deep.js';
import { Wind } from './wind.js';
import { Tanks } from './tanks.js';
import { Animals } from './animals.js';
import { Rooms } from './room.js';

const GROUPS = ['air', 'water', 'boat', 'animals'];
const REF = .057; /* a mix of level 1 leaves at this rms; four times the level leaves at twice */
const tick = () => new Promise(r => setTimeout(r));
/* where the pieces lie in water.mp3: start and length in seconds; 18 single waves, then 5 quieter washes */
const WATER = [[0, 2.22], [2.47, 2.34], [5.06, 2.33], [7.64, 2.76], [10.65, 2.06], [12.96, 2.5], [15.71, 1.92], [17.88, 1.88], [20.01, 2.36], [22.62, 1.82], [24.69, 2.26], [27.2, 1.4], [28.85, 2.0], [31.1, 1.759], [33.109, 1.72], [35.079, 1.86], [37.189, 1.94], [39.379, 1.4], [41.029, 3.2], [44.479, 2.1], [46.829, 2.3], [49.379, 1.6], [51.229, 1.7]];

export class Soundscape {
  constructor(ctx, o = {}) {
    this.ctx = ctx; this.o = o; this.R = chance(o.seed || 20417); const K = this.K = kit(ctx); this.on = false; this.paused = false; this.t = 0; this.cost = 0; this.costMax = 0; this.layers = []; this.fresh = true; this.sub = 0; this.loud = 0; this.trim = REF; this.P = 0;
    // master: sum -> trim (follows loudness) -> switch -> limiter -> out
    this.sum = K.gain(1); this.trimG = K.gain(1); this.sw = K.gain(0); this.lim = ctx.createDynamicsCompressor(); { const l = this.lim; l.threshold.value = -9; l.knee.value = 6; l.ratio.value = 20; l.attack.value = .002; l.release.value = .2; }
    this.post = K.gain(db(-4)); /* the compressor makes up about that much by itself */ this.dest = o.out || ctx.destination; K.chain(this.sum, this.trimG, this.sw); this.an = ctx.createAnalyser(); this.an.fftSize = 1024; this.anD = new Float32Array(1024); this.sum.connect(this.an); K.chain(this.lim, this.post, this.dest);
    // air bus: what reaches the ear through air. Under water almost nothing of it is left (-30 dB) and that dull.
    this.air = K.gain(1); this.airLP = K.filt('lowpass', 20000, .5); this.airG = K.gain(1); { const sp = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(2); this.air.channelCount = 2; this.air.channelCountMode = 'explicit'; this.air.connect(sp); for (const [i, j, v] of [[0, 0, .97], [0, 1, .24], [1, 0, .24], [1, 1, .97]]) { const g = K.gain(v); sp.connect(g, i); g.connect(mg, 0, j); } K.chain(mg, this.airLP, this.airG, this.sum); } /* a quarter of each ear in the other: two ears in one air never hear wholly unlike things */
    // water bus: what reaches the ear through water: narrowed (sound is 4.4 times faster there, the head casts no shadow), soft at the top, thin at the bottom close under the surface (pressure release)
    this.water = K.gain(1); { const sp = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(2), w = .25, a = (1 + w) / 2, b = (1 - w) / 2; this.water.channelCount = 2; this.water.channelCountMode = 'explicit'; this.water.connect(sp); for (const [i, j, v] of [[0, 0, a], [0, 1, b], [1, 0, b], [1, 1, a]]) { const g = K.gain(v); sp.connect(g, i); g.connect(mg, 0, j); }
      this.waterHP = K.filt('highpass', 80, .6); this.waterLP = K.filt('lowpass', 4200, .5); this.waterSh = K.filt('highshelf', 1100, .7, -6); this.waterG = K.gain(0); this.waterSh2 = K.filt('highshelf', 2400, .7, -3); K.chain(mg, this.waterHP, this.waterSh, this.waterSh2, this.waterLP, this.waterG, this.sum); this.waterNear = K.gain(1); this.waterNear.connect(this.waterSh); this.waterClear = K.filt('lowpass', 9000, .5); this.waterClear.connect(this.waterG); /* for what sounds AT the ear (the gulp of going under): past the thinning of the low end */ }
    // groups: each with a way into both media
    this.grp = {}; for (const n of GROUPS) { const a = K.gain(1), w = K.gain(1); a.connect(this.air); w.connect(this.water); this.grp[n] = { air: a, water: w, v: 1 }; }
    // the rooms' own sounds (diesel room, motor room, receiver, gramophone, firing): not part of either medium, but under the same switch and limiter
    this.roomOut = K.gain(1); this.roomOut.connect(this.lim); if (o.rooms) ctx.out = this.roomOut; /* kit.js: the rooms connect to (a.out || a.destination) */ this.grp.room = { air: this.roomOut, water: this.roomOut, v: 1 };
    this.ready = this.build();
  }
  async build() {
    // In slices: no piece of work holds the page for more than a few milliseconds (more only where the picture itself is slow), and the sea sounds as soon as its own two buffers stand; the rest joins as it is ready.
    const c = this.ctx, R = this.R, B = this.buf = {}, slow = !this.o.fast, T = this.times = {}, now = () => typeof performance !== 'undefined' ? performance.now() : 0; let t0 = now(), tl = t0, budget = 6, waits = 0; this.t00 = t0;
    const pace = this.pace = slow ? async () => { if (now() - t0 < budget) return; const a = now(); await tick(); waits++; budget = clamp((now() - a) * .25, 6, 60); t0 = now(); } : null, lap = async k => { T[k] = Math.round(now() - tl); if (pace) await pace(); tl = now(); };
    // Each layer gets buses of its own in front of the groups. A layer whose side cannot be heard (its air side with the ear under water, its water side with the ear above, all of it when it rests) is cut off there:
    // what is not connected to the output is not worked out at all, neither its filters nor its sources.
    const add = async L => { const K = this.K, real = this.grp, prox = {}, bus = [], n0 = K.n, r0 = K.run.length; for (const g of GROUPS) { const a = K.gain(1), w = K.gain(1); a.connect(real[g].air); w.connect(real[g].water); prox[g] = { air: a, water: w, v: 1 }; bus.push({ node: a, to: real[g].air, air: true, on: true }, { node: w, to: real[g].water, air: false, on: true }); } prox.room = real.room; this.grp = prox; let l; try { l = new L(this); } finally { this.grp = real; } l.bus = bus; l.nodes = K.n - n0; l.sources = K.run.length - r0; if (l.build) await l.build(pace); this.layers.push(l); this[l.name] = l; this.built = true; await lap(l.name); };
    const rec = this.o.assets ? this.load(this.o.assets, pace).catch(e => { this.rec = null; console.warn('sound: recordings not loaded, synthesis alone', e); }) : null; /* fetched and decoded meanwhile */
    B.white = noise(c, 7.3, R); if (pace) await pace(); B.white2 = noise(c, 5.9, R); if (pace) await pace(); B.slow = wander(c, 47, .03, .5, R); await lap('noise');
    // the voices of water: fine bubbles (the hiss of foam and wash), middling ones (laps, gurgle, pouring), big ones (glug, the casing gulping), drops
    B.fizz = await bubbles(c, { sec: 6.1, rate: 3000, r0: .0003, r1: .003, slope: 2.6, pow: .9, clump: .25, bursts: 2, level: .1 }, R, pace); await lap('fizz');
    await add(Wind); await add(OpenSea); T.first = Math.round(now() - this.t00);
    B.glug = await bubbles(c, { sec: 17.3, rate: 60, r0: .004, r1: .016, slope: 2, clump: .75, bursts: 1.1, level: .1, xi: .05 }, R, pace); await lap('glug');
    await add(Diesels);
    B.gurgle = await bubbles(c, { sec: 13.7, rate: 700, r0: .0009, r1: .007, slope: 2.5, pow: .9, clump: .6, bursts: 2.2, level: .1 }, R, pace); await lap('gurgle');
    B.patter = await bubbles(c, { sec: 9.7, rate: 240, r0: .0005, r1: .0024, slope: 2.2, pow: .8, clump: .1, bursts: 1.3, level: .1 }, R, pace); await lap('patter'); /* drops falling into water, one by one */
    if (rec) { await rec; await lap('recordings'); }
    for (const L of [HullSea, Deep, Tanks, Animals, Rooms]) await add(L); { const P = (this.pool ||= {}).water ||= []; while (P.length < 8) { P.push(this.chain(this.grp.water)); if (pace) await pace(); } } /* eight chains for the sea's voices stand ready */
    T.waits = waits; T.all = Math.round(now() - this.t00);
  }
  /** The recorded water (assets/sound/water.mp3: pieces cut from one free recording of surf, see CREDITS.txt): single breaking waves and quieter washes. */
  async load(base, pace) {
    const c = this.ctx, raw = await (await fetch(base + 'water.mp3')).arrayBuffer(), all = await c.decodeAudioData(raw), d = all.getChannelData(0), sr = all.sampleRate, cut = ([t, len]) => { const i0 = Math.max(0, Math.round((t - .01) * sr)), n = Math.min(d.length - i0, Math.round((len + .08) * sr)), b = c.createBuffer(1, n, sr), o = b.getChannelData(0); o.set(d.subarray(i0, i0 + n)); for (let i = 0, m = Math.round(sr * .03); i < m; i++) { o[i] *= i / m; o[n - 1 - i] *= i / m; }
      let s = 0, best = 0, at = 0, a = 0; const w = Math.round(sr * .05); for (let i = 0; i < n; i++) { s += o[i] * o[i]; a += o[i] * o[i]; if (i >= w) s -= o[i - w] * o[i - w]; if (s > best) { best = s; at = i; } } return { b, peak: at / sr, rms: Math.sqrt(a / n), last: -99 }; };
    const P = []; for (const w of WATER) { P.push(cut(w)); if (pace) await pace(); } this.rec = { wave: P.slice(0, 18), quiet: P.slice(18) };
  }
  /** A recorded piece not heard in the last 8 s, or null. */
  piece(list) { const ok = list.filter(p => this.t - p.last > 8); if (!ok.length) return null; const p = ok[(this.R() * ok.length) | 0]; p.last = this.t; return p; }
  /** Plays a buffer once. o: t, rate, off (s into it), fade (s), gain, pan, lp (Hz), wgain (into the water bus, dull), group */
  /** One voice, played once. The chains the voices go through (low-pass, gain, place; a duller copy into the water) are kept and used again: a new voice is one source and one connection.
   *  Making and connecting nodes waits for the sound's own thread each time, and that, not the reckoning, was what made single steps dear. */
  chain(grp) { const K = this.K, inp = K.gain(1), f = K.filt('lowpass', 20000, .5), g = K.gain(0), pan = K.pan(0), wl = K.filt('lowpass', 700, .6), gw = K.gain(0); inp.connect(f).connect(g).connect(pan).connect(grp.air); inp.connect(wl).connect(gw).connect(grp.water); return { inp, f, g, pan, wl, gw, busy: false }; }
  shot(buf, o) { const c = this.ctx, name = o.group || 'water', P = (this.pool ||= {})[name] ||= [], t = o.t ?? c.currentTime, now = c.currentTime; let v = null; for (const x of P) if (!x.busy) { v = x; break; }
    if (!v) { if (P.length >= 16) { o.done?.(); return null; } v = this.chain(this.grp[name]); P.push(v); } v.busy = true; const s = c.createBufferSource(), g = v.g.gain; s.buffer = buf; s.playbackRate.value = o.rate || 1;
    g.cancelScheduledValues(0); if (o.fade) { g.setValueAtTime(0, now); g.setValueAtTime(0, t); g.linearRampToValueAtTime(o.gain, t + o.fade); } else g.setValueAtTime(o.gain, now); if (o.hold) { g.setValueAtTime(o.gain, t + o.hold); g.setTargetAtTime(0, t + o.hold, o.tail || .3); }
    v.f.frequency.setValueAtTime(o.lp || 20000, now); v.pan.pan.setValueAtTime(o.pan !== undefined ? clamp(o.pan * .85, -1, 1) : 0, now); v.gw.gain.setValueAtTime(o.wgain > 0 ? o.wgain : 0, now); v.wl.frequency.setValueAtTime(o.wlp || 700, now);
    s.connect(v.inp); s.onended = () => { v.busy = false; o.done?.(); }; s.start(t, o.off || 0); if (o.hold) s.stop(t + o.hold + (o.tail || .3) * 5); return s; }
  /** A pair of gains feeding the left and the right ear of a bus: for sources that are wide and have no single place. */
  pair(dst) { const m = this.ctx.createChannelMerger(2), l = this.K.gain(0), r = this.K.gain(0); l.connect(m, 0, 0); r.connect(m, 0, 1); m.connect(dst); return { l, r }; }
  setGroup(n, v) { const g = this.grp[n]; if (!g) return; g.v = v; const t = this.ctx.currentTime; g.air.gain.setTargetAtTime(v, t, .05); if (g.water !== g.air) g.water.gain.setTargetAtTime(v, t, .05); }
  enable(on) { on = !!on; if (on === this.on) return; this.on = on; this.gate(); }
  pause(p) { p = !!p; if (p === this.paused) return; this.paused = p; this.gate(); }
  /** Fades the whole in or out; when out, the sources are taken off the limiter so that they cost nothing. The rooms' bus stays. */
  gate() { const live = this.on && !this.paused && !this.held, t = this.ctx.currentTime; if (live === this.liveNow) return; this.liveNow = live; clearTimeout(this.off);
    if (live) { if (!this.wired) { this.sw.connect(this.lim); this.wired = true; } this.sw.gain.cancelScheduledValues(t); this.sw.gain.setTargetAtTime(1, t, this.paused === false && this.wasPaused ? .08 : .45); this.wasPaused = false; }
    else { if (this.paused) this.wasPaused = true; this.sw.gain.cancelScheduledValues(t); this.sw.gain.setTargetAtTime(0, t, this.paused ? .05 : .12); if (this.ctx.constructor.name !== 'OfflineAudioContext') this.off = setTimeout(() => { if (!this.liveNow && this.wired) { this.sw.disconnect(); this.wired = false; } }, 900); } }
  /** Once a frame. */
  step(dt, sc) {
    if (!this.built) return; const hold = !(dt > 0) || !sc || !sc.on; if (hold !== !!this.held) { this.held = hold; this.gate(); } if (hold || !this.on || this.paused) { this.fresh = true; return; }
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0, t = this.ctx.currentTime, c = sc.cam; this.t += dt; this.dt = dt;
    // the ear and the surface. sub is the picture's own measure (0 .. 1 over 0.6 m); the ear changes medium within some 12 cm of it, with a little hold so that a chop does not rattle
    const s = c.sub, was = this.fresh ? (this.sub = smooth(.4, .6, c.sub)) : this.sub, tgt = smooth(.4, .6, s); this.sub = Math.abs(tgt - was) < .08 && tgt > 0 && tgt < 1 ? was : tgt; const u = this.sub, inside = sc.inside ? 1 : 0, opn = sc.open ? 1 : 0;
    this.ear = { depth: Math.max(0, c.surf - c.y), height: Math.max(0, c.y - c.surf), u, du: (u - was) / dt, inside };
    const out = inside ? .0 : 1; /* inside the rooms the outside is left to the room step (later): silent for now */
    to(this.airG.gain, out * Math.cos(u * Math.PI / 2) * (1 - .97 * u) + out * .03 * u, t, .035); to(this.airLP.frequency, u > .5 ? 500 : 20000, t, .04);
    to(this.waterG.gain, out * Math.sin(u * Math.PI / 2) * (opn ? 0 : 1), t, .035); to(this.waterHP.frequency, clamp(375 / Math.max(.3, this.ear.depth), 30, 500), t, .15);
    this.loud = 0; { const u = this.ear.u, airOn = u < .998 && !this.ear.inside, watOn = u > .002 && !this.ear.inside, prof = this.by ||= {}; for (const l of this.layers) { if (this.o.solo && !this.o.solo.includes(l.name)) continue; const a = typeof performance !== 'undefined' ? performance.now() : 0; l.step(dt, sc, t, this.ear); const us = ((typeof performance !== 'undefined' ? performance.now() : 0) - a) * 1000; if (!(prof[l.name] >= us)) prof[l.name] = us; (this.cur ||= {})[l.name] = us; const g0 = typeof performance !== 'undefined' ? performance.now() : 0; for (const b of l.bus) { const on = (b.air ? airOn : watOn) && !l.rest; if (on !== b.on) { b.on = on; if (on) b.node.connect(b.to); else b.node.disconnect(); this.cur.switched = (this.cur.switched || 0) + 1; } } this.cur.gate = (this.cur.gate || 0) + ((typeof performance !== 'undefined' ? performance.now() : 0) - g0) * 1000; } } /* solo: for tests, only these layers sound */ this.fresh = false; /* fresh: the first step after a silence: things take their state at once instead of gliding to it */
    // loudness: the master follows the level of the mix half way (in dB), slowly, as the ear does: calm is not mute, a storm does not clip. Measured on the mix itself, before the master
    { const A = this.an, d = this.anD; A.getFloatTimeDomainData(d); let p = 0; for (let i = 0; i < d.length; i++) p += d[i] * d[i]; p /= d.length; if (this.fresh && !(this.P > 0)) this.P = this.loud * 1.5; else { const rt = Math.min(1, Math.max(dt, t - (this.tLast ?? t))); /* by the clock of the sound, not of the picture: slow frames must not slow the master */ const c = sc.cam, mv = this.cx === undefined ? 0 : Math.hypot(c.x - this.cx, c.y - this.cy, c.z - this.cz); this.cx = c.x; this.cy = c.y; this.cz = c.z; if (mv > 6 || mv > 40 * rt || this.fresh) this.quick = 1.1; /* a jump of the ear or the first moment after silence: the master settles on the new place within half a second, else a quiet place would start mute */ this.quick = Math.max(0, (this.quick || 0) - rt); const q = this.quick > 0 && this.quick < .85; this.P += (p - this.P) * (1 - Math.exp(-rt / (q ? .2 : p > this.P ? 4 : 8))); } this.tLast = t; this.trim = REF / Math.sqrt(Math.sqrt(clamp(this.P, .0004, 400))); this.dBA = 70 + 10 * Math.log10(Math.max(this.loud, 1e-6)); if (this.o.trimLog) this.o.trimLog.push(this.trim); if (this.o.trimPlay) this.trim = this.o.trimPlay[this.nstep] ?? this.trim; /* for tests: a stem is rendered with the master of the whole mix */ this.nstep = (this.nstep || 0) + 1; to(this.trimG.gain, this.trim, t, .15); }
    if (t0) { const d = (performance.now() - t0) * 1000; this.cost += (d - this.cost) * .05; if (d > this.costMax) { this.costMax = d; this.worstStep = { us: Math.round(d), at: +this.t.toFixed(1), u: +this.ear.u.toFixed(2), ...Object.fromEntries(Object.entries(this.cur || {}).map(([k, v]) => [k, Math.round(v)])) }; /* what the dearest step was made of */ } if (this.cur) { this.cur.gate = 0; this.cur.switched = 0; } }
  }
  /** Layers tell how loud they are now (power, 1 = 70 dB(A)) so that the master can follow. */
  heard(p) { this.loud += p; }
  /** What is being worked out right now: layers awake, their looping sources and nodes (one-shot voices not counted), and the longest step of each layer so far in microseconds. */
  stats() { let src = 0, nodes = 0; const awake = []; for (const l of this.layers) { const on = l.bus.some(b => b.on && (l.sides !== 'air' || b.air)) && (l.own === undefined || !!l.own); if (!on) continue; awake.push(l.name); src += l.own ? l.own.length : l.sources; nodes += l.nodes + (l.own ? 40 : 0); } return { awake, sources: src + 3, nodes: nodes + 30, worst: Object.fromEntries(Object.entries(this.by || {}).map(([k, v]) => [k, Math.round(v)])), worstStep: this.worstStep || null }; }
  dispose() { clearTimeout(this.off); for (const s of this.K.run) { try { s.stop(); } catch (e) { } } for (const l of this.layers) l.dispose?.(); try { this.post.disconnect(); } catch (e) { } if (this.ctx.out === this.roomOut) this.ctx.out = null; this.built = false; }
}
