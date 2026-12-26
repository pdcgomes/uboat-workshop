// The 48 receivers of the Gruppenhorchgerät round the bow and what they hear when steered: real delay-and-sum.
import { TAU, RAD, audio, noiseBuffer, clamp } from './kit.js';
export const C = 1480, PER = 24;
export const array = (() => { const p = []; for (const s of [1, -1]) for (let i = 0; i < PER; i++) { const a = (i / (PER - 1)) * Math.PI * .92 + .12, x = Math.cos(a) * 1.35, z = s * (.55 + Math.sin(a) * .42); p.push({ x, z, s, y: -Math.sin(a) * .28, nx: Math.cos(a) * .6, nz: s }); } p.forEach(q => { const l = Math.hypot(q.nx, q.nz); q.nx /= l; q.nz /= l; }); return p; })();
export function response(steer, src, freq) { // both bearings in degrees from the bow, clockwise
  const a = steer * RAD, b = src * RAD, k = TAU * freq / C, dx = Math.cos(a) - Math.cos(b), dz = Math.sin(a) - Math.sin(b), ux = Math.cos(a), uz = Math.sin(a); let re = 0, im = 0, n = 0;
  for (const q of array) { const w = q.nx * ux + q.nz * uz; if (w < .15) continue; const own = Math.max(0, q.nx * Math.cos(b) + q.nz * Math.sin(b)); const ph = k * (q.x * dx + q.z * dz); re += w * own * Math.cos(ph); im += w * own * Math.sin(ph); n += w; } return n ? Math.hypot(re, im) / n : 0;
}

/** Screw noises: one band of noise per contact, beating at its blade rate, over the murmur of the sea. */
export function voices(contacts) {
  const a = audio(); if (!a) return null; const out = a.createGain(); out.gain.value = 0; out.connect((a.out || a.destination)); const nb = noiseBuffer(a, 3), run = [];
  const loop = rate => { const s = a.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; s.start(); run.push(s); return s; }, gain = v => { const g = a.createGain(); g.gain.value = v; return g; }, filt = (type, f, q = .8) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const v = contacts.map(c => { const am = gain(.5), l = a.createOscillator(), g = gain(0); l.frequency.value = c.rpm / 60 * (c.bl === 3 ? 3 : 1); l.connect(gain(.5)).connect(am.gain); l.start(); run.push(l); loop(.9 + c.b / 1000).connect(filt('bandpass', c.col)).connect(am).connect(g).connect(out); return g; }), own = gain(0); loop(1).connect(filt('lowpass', 420)).connect(gain(.1)).connect(out); loop(.6).connect(filt('lowpass', 900)).connect(own).connect(out);
  return { set(levels, noise = 0) { const n = a.currentTime; out.gain.setTargetAtTime(.55, n, .1); own.gain.setTargetAtTime(noise, n, .2); levels.forEach((l, i) => v[i].gain.setTargetAtTime(Math.pow(l, 1.6) * 1.6 * (1 - noise * .9), n, .06)); }, stop() { run.forEach(s => s.stop()); out.disconnect(); } };
}

export const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
/** A receiver's note in the headphones. key(ch, dit) sends one letter; level fades it as an aerial turns. */
export function receiver() {
  const a = audio(); if (!a) return null; const o = a.createOscillator(), k = a.createGain(), l = a.createGain(), nb = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain(), out = a.createGain(); o.frequency.value = 860; k.gain.value = 0; l.gain.value = 1; nb.buffer = noiseBuffer(a, 3); nb.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1100; nf.Q.value = .7; ng.gain.value = .05; out.gain.value = .16; o.connect(k).connect(l).connect(out); nb.connect(nf).connect(ng).connect(out); out.connect((a.out || a.destination)); o.start(); nb.start();
  return { key(ch, dit) { let t = a.currentTime + .01; for (const c of MORSE[ch] || '') { const d = c === '.' ? dit : 3 * dit; k.gain.setTargetAtTime(1, t, .003); k.gain.setTargetAtTime(0, t + d, .003); t += d + dit; } }, level(v) { l.gain.setTargetAtTime(v, a.currentTime, .08); }, stop() { o.stop(); nb.stop(); out.disconnect(); } };
}
export const letterTime = ch => [...MORSE[ch] || '...'].reduce((n, c) => n + (c === '.' ? 2 : 4), 2);

/** "An der schoenen blauen Donau" (Johann Strauss II, 1867), first strain, played by a few synthesised strings and pressed on shellac. */
export function record() {
  const a = audio(); if (!a) return null; const sr = 22050, beat = .34, n = s => { const m = /([A-G])(#?)(\d)/.exec(s); return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };
  // melody as [note, beats]; it starts one beat before the first bar
  const tune = 'D4 1 D4 1 F#4 1 A4 1 A4 2 A5 .7 - .3 A5 .7 - 1.3 F#5 .7 - .3 F#5 .7 - 1.3 D4 1 D4 1 F#4 1 A4 1 A4 2 A5 .7 - .3 A5 .7 - 1.3 G5 .7 - .3 G5 .7 - 1.3 C#4 1 C#4 1 E4 1 B4 1 B4 2 B5 .7 - .3 B5 .7 - 1.3 G5 .7 - .3 G5 .7 - 1.3 C#4 1 C#4 1 E4 1 B4 1 B4 2 B5 .7 - .3 B5 .7 - 1.3 F#5 .7 - .3 F#5 .7 - 1.3 D4 1 D4 1 F#4 1 A4 1 D5 2 D6 .7 - .3 D6 .7 - 1.3 A5 .7 - .3 A5 .7 - 1.3 D4 1 D4 1 F#4 1 A4 1 D5 2 D6 .7 - .3 D6 .7 - 1.3 B5 .7 - .3 B5 .7 - 1.3 E4 1 E4 1 G4 1 B4 1 B4 4 G#4 1 A4 1 F#5 5 D5 1 F#4 2 E4 1 B4 2 A4 1 D4 2 - 1'.split(' ');
  const chords = 'D D D D D D A A A A A A A A D D D D D D D D G G e e A D D A A D'.split(' '), CH = { D: ['D3', 'F#3', 'A3'], A: ['A2', 'G3', 'C#4'], G: ['G2', 'G3', 'B3'], e: ['E3', 'G3', 'B3'] }, len = Math.ceil((1 + chords.length * 3) * beat * sr), buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const play = (f, t, l, v, h = 9, det = 1) => { const i0 = Math.floor(t * sr), m = Math.floor(l * sr), H = Math.min(h, Math.floor(3400 / f)); let ph = 0; for (let i = 0; i < m && i0 + i < len; i++) { const s = i / sr, e = Math.min(1, s / .035) * Math.min(1, (l - s) / .06) * (.75 + .25 * Math.exp(-s * 3)); ph += f * det * (1 + .004 * Math.sin(TAU * 5.4 * s) * Math.min(1, s * 4)) / sr; let y = 0; for (let q = 1; q <= H; q++) y += Math.sin(TAU * ph * q) / q; d[i0 + i] += y * e * v; } };
  let t = 0; for (let i = 0; i < tune.length; i += 2) { const l = +tune[i + 1] * beat; if (tune[i] !== '-') { play(n(tune[i]), t, l * .97, .16); play(n(tune[i]), t, l * .97, .1, 6, 1.004); } t += l; }
  chords.forEach((c, i) => { const [b, x, y] = CH[c], t0 = (1 + i * 3) * beat; play(n(b), t0, beat * .9, .2, 5); for (const q of [1, 2]) for (const z of [x, y]) play(n(z), t0 + q * beat, beat * .45, .07, 5); });
  for (let i = 0; i < len; i++) { d[i] = clamp(d[i] * .8, -.9, .9) + (Math.random() - .5) * .02; if (Math.random() < 9 / sr) { const v = (Math.random() - .5) * .5; for (let q = 0; q < 12 && i + q < len; q++) d[i + q] += v * Math.exp(-q / 3); } }
  const s = a.createBufferSource(), hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 260; lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.value = 0; s.connect(hp).connect(lp).connect(g).connect((a.out || a.destination)); s.start();
  return { level(v) { g.gain.setTargetAtTime(v, a.currentTime, .15); }, stop() { s.stop(); g.disconnect(); } };
}
