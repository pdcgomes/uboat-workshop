// how strongly and how fast the visible surface moves: share of the motion by frequency, and what a 60 Hz screen shows
import { Bubble } from '../src/bubble.js';
import * as P from '../src/published.js';
console.log('mm | natural 2,0 Hz | path Hz | amplitude rms % of radius: 2,0  l2 l3 l4 l5 l6 l7 l8 | share of surface speed below 15, 15-30, above 30 Hz | jump per 1/60 s, % of diameter (rms, max)');
for (const mm of (process.argv[2] || '2,3,4,5,6,8,10,12,15,20,30,60').split(',').map(Number)) {
  const b = new Bubble(mm / 1000, 3), fs = 960, n = 960 * 6; const S = [], A = Array.from({ length: 9 }, () => 0); let s0 = 0, s2 = 0, f0 = 0; const pr = [];
  const MO = []; for (let l = 2; l <= 8; l++) for (let m = 0; m <= l; m++) for (const s of m ? [0, 1] : [0]) if (!(l === 2 && m === 0)) MO.push(l);
  for (let i = 0; i < fs * 2; i++) b.step(1 / fs);
  for (let i = 0; i < n; i++) { b.step(1 / fs); const v = [b.s * .8, ...b.a]; S.push(v); b.a.forEach((x, k) => A[MO[k]] += x * x); s0 += b.s; s2 += b.s * b.s; f0 += b.w20 / 6.2832; pr.push(b.n[0]); }
  const N = S[0].length, band = [0, 0, 0]; const M = 1200; // spectrum of the speed by a plain transform on some modes
  for (let k = 0; k < N; k++) { const x = S.slice(0, M * 4).map(v => v[k]), L = x.length, me = x.reduce((a, c) => a + c) / L; for (let f = .8; f < 240; f += .8) { let c = 0, s = 0; const w = 6.2831853 * f / fs; let cr = 1, ci = 0; const wr = Math.cos(w), wi = Math.sin(w); for (let i = 0; i < L; i++) { const h = (x[i] - me) * (1 - Math.cos(6.2831853 * i / L)); c += h * cr; s += h * ci; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } band[f < 15 ? 0 : f < 30 ? 1 : 2] += (c * c + s * s) * f * f; } }
  let j2 = 0, jm = 0, c = 0; for (let i = 16; i < n; i += 16) { let q = 0; for (let k = 0; k < N; k++) q += (S[i][k] - S[i - 16][k]) ** 2; j2 += q; jm = Math.max(jm, q); c++; }
  let z = 0; for (let i = 1; i < n; i++) if (pr[i] * pr[i - 1] < 0) z++; const T = band[0] + band[1] + band[2];
  console.log(String(mm).padStart(3), (f0 / n).toFixed(1).padStart(6), (z / 2 / (n / fs)).toFixed(1).padStart(5), ' ', [Math.sqrt(Math.max(s2 / n - (s0 / n) ** 2, 0)), ...A.slice(2).map(a => Math.sqrt(a / n))].map(x => (x * 100).toFixed(1).padStart(5)).join(''), ' ', band.map(x => (x / T * 100).toFixed(0).padStart(4) + '%').join(''), ' ', (Math.sqrt(j2 / c) * 50).toFixed(1), (Math.sqrt(jm) * 50).toFixed(1));
}
