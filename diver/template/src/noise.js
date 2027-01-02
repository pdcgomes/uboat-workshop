// One tileable noise texture shared by every procedural material.
// R: soft clouds, G: mottled chips, B: fine grain, A: vertical streaks.
import * as THREE from '../vendor/three.module.min.js';

export const NOISE_SIZE = 512;
let tex = null;
export function noiseTexture() {
  if (tex) return tex;
  const N = NOISE_SIZE, data = new Uint8Array(N * N * 4);
  let seed = 20431;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const layer = (fx, fy) => { // smooth value noise that repeats after fx by fy cells
    const g = new Float32Array(fx * fy); for (let i = 0; i < g.length; i++) g[i] = rand();
    const out = new Float32Array(N * N), xi = new Int32Array(N), xj = new Int32Array(N), xf = new Float32Array(N);
    for (let x = 0; x < N; x++) { const u = x / N * fx, i = Math.floor(u), f = u - i; xi[x] = i % fx; xj[x] = (i + 1) % fx; xf[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < N; y++) {
      const v = y / N * fy, j = Math.floor(v), f = v - j, s = f * f * (3 - 2 * f), a = (j % fy) * fx, b = ((j + 1) % fy) * fx;
      for (let x = 0; x < N; x++) { const t = xf[x], p = g[a + xi[x]], q = g[a + xj[x]], r = g[b + xi[x]], w = g[b + xj[x]]; out[y * N + x] = (p + (q - p) * t) * (1 - s) + (r + (w - r) * t) * s; }
    }
    return out;
  };
  const sum = (fx, fy, oct, gain) => {
    const o = new Float32Array(N * N); let amp = 1, tot = 0;
    for (let k = 0; k < oct; k++) { const l = layer(Math.min(N, fx << k), Math.min(N, fy << k)); for (let i = 0; i < o.length; i++) o[i] += l[i] * amp; tot += amp; amp *= gain; }
    let lo = 9, hi = -9; for (const v of o) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < o.length; i++) o[i] = (o[i] - lo) / (hi - lo); return o;
  };
  const R = sum(4, 4, 6, .52), G = sum(16, 16, 5, .7), B = sum(96, 96, 3, .75), A = sum(64, 5, 3, .55);
  for (let i = 0; i < N * N; i++) { data[i * 4] = R[i] * 255; data[i * 4 + 1] = G[i] * 255; data[i * 4 + 2] = B[i] * 255; data[i * 4 + 3] = A[i] * 255; }
  tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  return tex;
}
