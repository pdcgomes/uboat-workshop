// Breaking crests as single events. Each is a front that rides one crest of the sea for a few seconds, thick and white with a sharp edge downwind,
// and leaves a patch of foam behind it that stays with the water and fades while the crest runs on. The sea's own foam map only fills in between.
import * as THREE from '../vendor/three.module.min.js';

export const NB = 24;
/** uBrA: front position in sea metres, half width, length of the patch behind. uBrB: crest speed, strength of the front, seconds since it died, strength of the patch. uBrK: wind direction, fading time, height of the roller. Returns fresh foam, patch, front, shadow under the front. */
export const BREAK_GLSL = `uniform vec4 uBrA[${NB}], uBrB[${NB}], uBrK;
vec4 breakers(vec2 q, vec2 n){ vec4 r=vec4(0.); vec2 dir=uBrK.xy; for(int i=0;i<${NB};i++){ vec4 A=uBrA[i], B=uBrB[i]; if(A.z<=0.) continue; vec2 d=q-A.xy; float a=dot(d,dir), s=abs(dot(d,vec2(-dir.y,dir.x))); if(s>A.z*1.3||a>4.||a<-A.w-6.) continue;
 float T=1.2+A.z*.08, af=a+s*s/A.z*.35+(n.x-.5)*(2.5+A.z*.3)-.4, lm=smoothstep(A.z,A.z*.45,s+(n.y-.5)*A.z*.9), fr=(af<0.?exp(af/T):smoothstep(.25,0.,af))*B.y*lm, tau=max(-af,0.)/B.x+B.z, tr=step(af,0.)*smoothstep(A.w+1.,A.w*.7,-af)*exp(-tau/uBrK.z)*lm*B.w; r=max(r,vec4(fr+tr*exp(-tau*1.2)*.3,tr,fr,step(0.,af)*exp(-af/1.6)*B.y*lm)); } return r; }`;

export class Breakers {
  constructor(U) { this.A = Array.from({ length: NB }, () => new THREE.Vector4()); this.B = Array.from({ length: NB }, () => new THREE.Vector4()); this.list = []; this.K = new THREE.Vector4(1, 0, 4, .4); Object.assign(U, { uBrA: { value: this.A }, uBrB: { value: this.B }, uBrK: { value: this.K } }); }
  /** n: how many at most; cam: the camera they are kept in front of. */
  step(dt, ocean, cam, n = NB) {
    const sea = ocean.sea, k = Math.min(1, Math.max(0, (sea.wind - 11) / 14)), sc = ocean.uniforms.uScroll.value, dx = Math.cos(ocean.swellDir), dz = Math.sin(ocean.swellDir), w0 = ocean.waves?.[0], kk = w0 ? Math.hypot(w0[1], w0[2]) : 1, c = w0 ? w0[3] / kk : 8, lam = 6.283 / kk, Hs = ocean.Hs, R = (60 + 120 * k) * Math.sqrt(Math.min(n, NB) / NB), fade = 2 + 4 * k, L = this.list, rnd = Math.random;
    const e = cam.matrixWorld.elements, fl = Math.hypot(e[8], e[10]) || 1, h = (X, Z) => ocean.height(X - sc.x, Z - sc.y), cx = cam.position.x + sc.x - e[8] / fl * R * .45 - dx * c * 2.5, cz = cam.position.z + sc.y - e[10] / fl * R * .45 - dz * c * 2.5; /* kept ahead of the eye and a little upwind, since they run downwind */ this.K.set(dx, dz, fade, .2 + 1.1 * k); this.c = c; n = Math.min(n, NB);
    for (let i = L.length; i--;) { const b = L[i]; b.age += dt;
      if (b.age < b.life) { b.x += dx * c * dt; b.z += dz * c * dt; b.len += c * dt; const h0 = h(b.x, b.z), hp = h(b.x + dx, b.z + dz), hm = h(b.x - dx, b.z - dz), den = hp - 2 * h0 + hm, off = den < -1e-4 ? Math.max(-.5, Math.min(.5, .5 * (hm - hp) / den)) : 0; b.x += dx * off; b.z += dz * off; if (h0 < Hs * .12) b.life = Math.min(b.life, b.age + .4); b.k = Math.min(1, b.age / .5, (b.life - b.age) / .6); }
      else { b.k = 0; b.ts += dt; }
      if (b.ts > fade * 2 || Math.hypot(b.x - cx, b.z - cz) > R * 1.6 || k <= 0) L.splice(i, 1); }
    if (k > 0 && dt > 0 && L.length < n && dt < 1) for (let t = 3; t-- && L.length < n;) { // look for a high crest near by: walk along the wind to the top of the nearest one
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R; let x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, best = -9, at = 0; for (let j = -5; j <= 5; j++) { const v = h(x + dx * j * lam / 10, z + dz * j * lam / 10); if (v > best) { best = v; at = j; } } x += dx * at * lam / 10; z += dz * at * lam / 10;
      const W = (2 + rnd() * 3) * (1 + 4.5 * k * (.4 + .6 * rnd())); if (Math.abs(at) < 5 && best > Hs * (.42 - .12 * k) && !L.some(b => Math.hypot(b.x - x, b.z - z) < W + b.W + 6)) L.push({ x, z, W, age: 0, life: (1.2 + 1.6 * rnd()) * (1 + 2.6 * k), len: 0, ts: 0, k: 0 }); }
    if (!L.length) this.K.z = 0; /* tells the sea shader to skip its loop */ for (let i = 0; i < NB; i++) { const b = L[i]; if (b) { this.A[i].set(b.x, b.z, b.W, b.len); this.B[i].set(c, b.k, b.ts, Math.min(1, b.age / .6, 3 - b.ts / fade * 1.5)); } else this.A[i].set(0, 0, 0, 0); }
  }
}
