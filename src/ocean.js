// Ocean: a wind-sea spectrum turned into moving water by an inverse FFT on the graphics card (after Tessendorf).
// Three patches of different size are added together so the pattern never visibly repeats.
import * as THREE from '../vendor/three.module.min.js';

const G = 9.81, TAU = Math.PI * 2;
export const PATCH = [233, 51, 11.7];             // metres
export const SEAS = {                             // wind speed m/s, fetch km, peak sharpness, choppiness; span stretches every patch, for seas too long for them
  calm: { wind: 3.6, fetch: 60, gamma: 3.3, chop: .9, label: 'Calm' },
  moderate: { wind: 9, fetch: 130, gamma: 3.3, chop: 1.1, label: 'Moderate' },
  rough: { wind: 14.5, fetch: 260, gamma: 3.0, chop: 1.2, foam: .17, label: 'Rough' },
  storm: { wind: 25, fetch: 350, gamma: 2.4, chop: 1.5, span: 3.6, foam: .24, keep: .3, label: 'Storm' }, // foam: crests break sooner; keep: how fast their foam goes (1/s)
};

/** JONSWAP energy density at angular frequency w. */
export function jonswap(w, { wind, fetch, gamma }) {
  const F = fetch * 1000, a = .076 * Math.pow(wind * wind / (F * G), .22), wp = 22 * Math.pow(G * G / (wind * F), 1 / 3), s = w <= wp ? .07 : .09;
  return a * G * G / Math.pow(w, 5) * Math.exp(-1.25 * Math.pow(wp / w, 4)) * Math.pow(gamma, Math.exp(-((w - wp) ** 2) / (2 * s * s * wp * wp)));
}
function gaussians(seed) { let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) + 1) / 4294967297; return () => Math.sqrt(-2 * Math.log(r())) * Math.cos(TAU * r()); }

/** Starting amplitudes h0(k) for one patch: Float32Array of [re, im] pairs in FFT order. */
export function initialSpectrum(N, L, kMin, kMax, sea, dir, seed) {
  const z = sea.span || 1; L *= z; kMin /= z; kMax /= z; const h = new Float32Array(N * N * 2), g = gaussians(seed), dk = TAU / L, cd = Math.cos(dir), sd = Math.sin(dir);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = g(), b = g(), n = i < N / 2 ? i : i - N, m = j < N / 2 ? j : j - N, kx = n * dk, kz = m * dk, k = Math.hypot(kx, kz);
    if (k < 1e-6 || k < kMin || k >= kMax || n === -N / 2 || m === -N / 2) continue;
    const w = Math.sqrt(G * k), dw = G / (2 * w), c = (kx * cd + kz * sd) / k;
    const spread = c > 0 ? c * c * 2 / Math.PI : 0, swell = Math.exp(-k * k * 1e-5), S = jonswap(w, sea) * spread * dw / k * dk * dk * swell;
    const amp = Math.sqrt(S) * .5, o = (j * N + i) * 2; h[o] = a * amp; h[o + 1] = b * amp;
  }
  return h;
}
export const bands = N => { const b1 = TAU / PATCH[1] * 6, b2 = TAU / PATCH[2] * 6; return [[0, b1], [b1, b2], [b2, 1e4]]; };
/** Significant wave height, four times the standard deviation of the surface. */
export function significantHeight(specs) { let v = 0; for (const h of specs) for (const x of h) v += x * x * 2; return 4 * Math.sqrt(v); }

const quadV = 'out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const raw = (fs, uniforms) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms, vertexShader: 'precision highp float; in vec3 position; ' + quadV, fragmentShader: 'precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; ' + fs });

const EVOLVE = `uniform sampler2D h0, h1; uniform vec2 ab; uniform float t, L; uniform int N;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); ivec2 n=ivec2(p.x<N/2?p.x:p.x-N,p.y<N/2?p.y:p.y-N); vec2 k=vec2(n)*6.28318530718/L; float K=length(k); if(K<1e-6){o=vec4(0.);return;}
 ivec2 q=ivec2((N-p.x)%N,(N-p.y)%N); vec2 a=texelFetch(h0,p,0).xy*ab.x, b=texelFetch(h0,q,0).xy*ab.x; if(ab.y>0.){ a+=texelFetch(h1,p,0).xy*ab.y; b+=texelFetch(h1,q,0).xy*ab.y; } float w=sqrt(9.81*K)*t, c=cos(w), s=sin(w);
 vec2 H=vec2(a.x*c+a.y*s, a.y*c-a.x*s)+vec2(b.x*c+b.y*s, -(b.y*c-b.x*s));
 vec2 iH=vec2(-H.y,H.x); vec2 dx=-iH*k.x/K, dz=-iH*k.y/K;
 o=vec4(H+vec2(-dx.y,dx.x), dz); }`;
const FFT = `uniform sampler2D src; uniform int N, sub; uniform bool horiz;
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); int i=horiz?p.x:p.y; int half_=sub/2; int e=(i/sub)*half_+i%half_; int d=e+N/2;
 vec4 A=texelFetch(src,horiz?ivec2(e,p.y):ivec2(p.x,e),0), B=texelFetch(src,horiz?ivec2(d,p.y):ivec2(p.x,d),0);
 float a=6.28318530718*float(i%sub)/float(sub); vec2 w=vec2(cos(a),sin(a)); o=vec4(A.xy+mul(w,B.xy),A.zw+mul(w,B.zw)); }`;
const PACK = `uniform sampler2D src; uniform float chop; void main(){ vec4 s=texelFetch(src,ivec2(gl_FragCoord.xy),0); o=vec4(-s.y*chop,s.x,-s.z*chop,1.); }`;
// Foam is born where the surface folds. While the face under it stays steep it runs on with the crest, tumbling down the front; the rest is left behind to fade.
const SLOPE = `uniform sampler2D disp, prev; uniform float L, dt, foamAt, keep; uniform vec2 adv; uniform int N;
vec3 D(ivec2 p){ return texelFetch(disp,(p+N)%N,0).xyz; }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); float e=2.*L/float(N); vec3 x=(D(p+ivec2(1,0))-D(p-ivec2(1,0)))/e, z=(D(p+ivec2(0,1))-D(p-ivec2(0,1)))/e;
 float J=(1.+x.x)*(1.+z.z)-x.z*z.x; vec2 s=vec2(x.y/max(.25,1.+x.x), z.y/max(.25,1.+z.z)); float f=texelFetch(prev,p,0).w; if(dt<9.) f=max(f,texture(prev,(gl_FragCoord.xy-adv*dt)/float(N)).w*smoothstep(foamAt+.1,foamAt-.02,J)); f=max(f*exp(-dt*keep), clamp((foamAt-J)*5.,0.,1.)); o=vec4(s,J,f); }`;

export class Ocean {
  constructor(renderer, N = 256) {
    this.r = renderer; this.N = N; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const full = renderer.extensions.has('EXT_color_buffer_float'), work = full ? THREE.FloatType : THREE.HalfFloatType;
    const rt = (type, mip) => { const t = new THREE.WebGLRenderTarget(N, N, { type, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter, magFilter: mip ? THREE.LinearFilter : THREE.NearestFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace }); if (mip) t.texture.anisotropy = 8; return t; };
    this.ping = rt(work, false); this.pong = rt(work, false);
    this.c = PATCH.map((L, i) => ({ L, i, disp: rt(THREE.HalfFloatType, true), slope: [rt(THREE.HalfFloatType, true), rt(THREE.HalfFloatType, true)] }));
    this.m = { evolve: raw(EVOLVE, { h0: { value: null }, h1: { value: null }, ab: { value: new THREE.Vector2(1, 0) }, t: { value: 0 }, L: { value: 1 }, N: { value: N } }), fft: raw(FFT, { src: { value: null }, N: { value: N }, sub: { value: 2 }, horiz: { value: true } }), pack: raw(PACK, { src: { value: null }, chop: { value: 1 } }), slope: raw(SLOPE, { disp: { value: null }, prev: { value: null }, L: { value: 1 }, dt: { value: 0 }, foamAt: { value: .5 }, keep: { value: .42 }, adv: { value: new THREE.Vector2() }, N: { value: N } }) };
    this.uniforms = { uDisp: { value: this.c.map(c => c.disp.texture) }, uSlope: { value: this.c.map(c => c.slope[0].texture) }, uPatch: { value: new THREE.Vector3(...PATCH) }, uScroll: { value: new THREE.Vector2() }, uHd: { value: new THREE.Vector4() }, uAn: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uAm: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uAnC: { value: new THREE.Vector4() }, uAnF: { value: new THREE.Vector4() } }; // uAn, uAm, uAnC: what animals do to the surface, see LIFE_GLSL
    this.time = 40; this.flip = 0; this.swellDir = 2.75; this.run = 0; /* run: metres made good along the bow; with uScroll (the boat's place on the sea, both axes) all there is of her track */
  }
  /** Choose a sea state. The first one is there at once; later ones grow out of the sea that is running.
   *  Calm, moderate and rough lie on the same waves (same patches, same random numbers): each wave simply grows or dies down. A storm's patches are larger, so its waves are others: the sea first rises to rough, there the picture dissolves
   *  (cut: read and cleared by the scene) into a young storm of the same height, and that one grows; the way back is the same in reverse. */
  set(name) {
    if (this.name === name) return; this.name = name; if (!this.A || this.flip === 0) { this.A = this.state(name); this.B = null; this.wa = 1; this.wb = 0; this.steps = []; this.lay(); return; }
    const to = SEAS[name], z = to.span || 1; if (z === this.span) this.steps = [{ to: name, T: 9 }]; else if (z > this.span) this.steps = [{ to: 'rough', T: 6 }, { cut: name, k: this.young(name) }, { to: name, T: 9 }]; else this.steps = [{ to: this.A.name, k: this.young(this.A.name), T: 6 }, { cut: 'rough', k: 1 }, { to: name, T: 7 }]; this.want = [name]; for (const s of this.steps) for (const n of [s.to, s.cut]) if (n && !this.want.includes(n)) this.want.push(n); this.go = null;
  }
  /** How large a part of a storm's height stands as high as a rough sea. */
  young(name) { const s = this.states?.[name], r = this.states?.rough; return s && r ? Math.min(1, r.Hs / s.Hs) : .42; }
  /** A sea state worked out and kept: its three spectra as textures, its height, its strongest long waves. part: only one patch at a time, so that no frame carries it all; null until the last one is done. */
  state(name, part) {
    const all = this.states ||= {}, S = all[name] ||= { name, sea: SEAS[name], z: SEAS[name].span || 1, h: [], t: [] }, N = this.N, B = bands(N); if (S.waves) return S;
    while (S.h.length < 3) { const i = S.h.length, h = initialSpectrum(N, PATCH[i], B[i][0], Math.min(B[i][1], Math.PI * N / PATCH[i]), S.sea, this.swellDir + (i ? .25 * i : 0), 71 + i * 13); S.h.push(h); S.t.push(this.spectrum(h)); if (part) return null; }
    S.Hs = significantHeight(S.h);
    // the strongest long waves, kept on the processor so the boat can ride them
    const w = []; for (let i = 0; i < 2; i++) { const h = S.h[i], dk = TAU / (PATCH[i] * S.z); for (let j = 0; j < N; j++) for (let n = 0; n < N; n++) { const o = (j * N + n) * 2, a = Math.hypot(h[o], h[o + 1]); if (a > 1e-4) { const kx = (n < N / 2 ? n : n - N) * dk, kz = (j < N / 2 ? j : j - N) * dk; w.push([a * 2, kx, kz, Math.sqrt(G * Math.hypot(kx, kz)), Math.atan2(h[o + 1], h[o]), i * N * N * 2 + o]); } } }
    S.waves = w.sort((a, b) => b[0] - a[0]).slice(0, 70); return S;
  }
  spectrum(h) { const N = this.N, d = new Float32Array(N * N * 4); for (let q = 0; q < N * N; q++) { d[q * 4] = h[q * 2]; d[q * 4 + 1] = h[q * 2 + 1]; } const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }
  /** The sea as the two states A and B now stand in it, wa of the one and wb of the other. */
  lay() {
    const { A, B, wa, wb } = this, k = wb / Math.max(1e-6, wa + wb), a = A.sea, b = B ? B.sea : a, m = (p, d) => (a[p] ?? d) + ((b[p] ?? d) - (a[p] ?? d)) * k; if (this.span !== A.z) { this.span = A.z; this.uniforms.uPatch.value.set(...PATCH).multiplyScalar(A.z); this.c.forEach((c, i) => { c.L = PATCH[i] * A.z; }); }
    this.sea = B || wa !== 1 ? { ...(k > .5 ? b : a), wind: m('wind', 0) * (B ? 1 : .6 + .4 * wa), fetch: m('fetch', 0), chop: m('chop', 1), foam: m('foam', 0), keep: m('keep', .42), span: A.z } : a; this.Hs = A.Hs * wa + (B ? B.Hs * wb : 0);
    if (this.from !== A || this.into !== B) { this.from = A; this.into = B; const M = new Map(); for (const [S, q] of [[A, 0], [B, 1]]) if (S) for (const w of S.waves) { let e = M.get(w[5]); if (!e) M.set(w[5], e = { w: [0, w[1], w[2], w[3], w[4]], ab: [0, 0], key: w[5] }); e.ab[q] = w[0]; } this.mixed = [...M.values()].sort((x, y) => Math.max(...y.ab) - Math.max(...x.ab)); this.waves = this.mixed.map(e => e.w); }
    for (const e of this.mixed) e.w[0] = e.ab[0] * wa + e.ab[1] * wb;
  }
  /** One frame of the way to the sea that was chosen. */
  grow(dt) {
    if (!this.steps?.length) return; if (this.want.length) { if (!this.state(this.want[0], true)) return; this.want.shift(); if (this.want.length) return; for (const s of this.steps) if (s.k && s.k < 1) s.k = this.young(s.cut || s.to); }
    const s = this.steps[0]; if (s.cut) { const was = this.under(); this.A = this.state(s.cut); this.B = null; this.wa = s.k; this.wb = 0; this.cut = true; this.steps.shift(); this.go = null; this.lay(); { /* begin at the moment, within the next two minutes, at which the new sea lies under the boat most as the old one did: she neither hangs in the air nor is buried */ const t0 = this.time; let best = 1e9, at = t0; for (let i = 0; i < 400; i++) { this.time = t0 + i * .3; let e = 0; this.under().forEach((h, k) => { e += (h - was[k]) ** 2; }); if (e < best) { best = e; at = this.time; } } this.time = at; } return; }
    if (!this.go) { const S = this.state(s.to), k = s.k || 1; if (this.B && S !== this.A && S !== this.B) this.bake(); let a1 = 0, b1 = 0; if (S === this.A) a1 = k; else { this.B = S; b1 = k; } this.go = { t: 0, a0: this.wa, b0: this.wb, a1, b1 }; if (this.go.a0 === a1 && this.go.b0 === b1) this.go.t = s.T; }
    const g = this.go; g.t += dt; const x = Math.min(1, g.t / s.T), e = x * x * (3 - 2 * x); this.wa = g.a0 + (g.a1 - g.a0) * e; this.wb = g.b0 + (g.b1 - g.b0) * e; this.lay(); if (x < 1) return;
    if (this.B && !this.wa) { this.release(this.A); this.A = this.B; this.wa = this.wb; } else if (this.B) this.release(this.B); this.B = null; this.wb = 0; this.lay(); this.steps.shift(); this.go = null;
  }
  /** Heights along the boat's keel line and beside it. */
  under() { const H = this.uniforms.uHd.value, c = H.x + 1, s = H.y; return [[-30, 0], [-15, 0], [0, 0], [15, 0], [30, 0], [0, 6], [0, -6]].map(([x, z]) => this.height(x * c + z * s, -x * s + z * c)); }
  /** Changed one's mind half way: the sea as it stands becomes one state, from which it goes on. */
  bake() { const { A, B, wa, wb } = this, h = A.h.map((p, i) => { const q = B.h[i], o = new Float32Array(p.length); for (let n = 0; n < o.length; n++) o[n] = p[n] * wa + q[n] * wb; return o; }); this.lay(); const S = { name: '', sea: { ...this.sea }, z: A.z, h, t: h.map(x => this.spectrum(x)), Hs: this.Hs, waves: this.mixed.map(e => [e.w[0], e.w[1], e.w[2], e.w[3], e.w[4], e.key]) }; this.release(A); this.release(B); this.A = S; this.B = null; this.wa = 1; this.wb = 0; this.lay(); }
  release(S) { if (S && !S.name) S.t.forEach(t => t.dispose()); }
  /** The sea was out of sight: what was asked for is there when it is seen again. */
  settle() { if (!this.steps?.length) return; const S = this.state(this.name); this.release(this.A); if (this.B) this.release(this.B); this.A = S; this.B = null; this.wa = 1; this.wb = 0; this.steps = []; this.go = null; this.lay(); }
  /** Water height at a point, from the strongest waves only. */
  height(x, z, depth = 0) { let y = 0; const X = x + this.uniforms.uScroll.value.x, Z = z + this.uniforms.uScroll.value.y; for (const [a, kx, kz, w, p] of this.waves) y += a * Math.cos(kx * X + kz * Z - w * this.time + p) * (depth > 0 ? Math.exp(-depth * Math.hypot(kx, kz)) : 1); return y; }
  /** Water height at a point as the sea is drawn there, boat's waves and ripples included: the reckoned height, corrected by what was read back from the picture a frame or two ago (drawn.js). x, z as for height(). */
  drawn(x, z) { return this.height(x, z) + (this.probe ? this.probe.near(x, z) : 0); }
  /** For a standing point with its own slot in drawn.js: the correction alone (see Probe.at). */
  fix(i, x, z, extra, sea) { return this.probe ? this.probe.at(i, x, z, extra, sea) : 0; }
  /** For a body with n points that follow it (an animal): h(i, x, z) says where point i is now and returns the drawn height there; free() gives the points back. */
  points(n) { const P = this.probe, s = P && P.take(n); return { h: (i, x, z) => this.height(x, z) + (s ? P.at(s[i], x, z) : 0), free: () => { if (s) P.give(s); } }; }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  update(dt) {
    this.time += dt; if (dt > 0) this.grow(Math.min(dt, .1)); const r = this.r, old = r.getRenderTarget(), ac = r.autoClear, { evolve, fft, pack, slope } = this.m, first = this.flip === 0; r.autoClear = false; const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    for (const c of this.c) {
      evolve.uniforms.h0.value = this.A.t[c.i]; evolve.uniforms.h1.value = (this.B || this.A).t[c.i]; evolve.uniforms.ab.value.set(this.wa, this.wb); evolve.uniforms.t.value = this.time; evolve.uniforms.L.value = c.L; let a = this.ping, b = this.pong; this.pass(evolve, a);
      for (const horiz of [true, false]) for (let s = 2; s <= this.N; s *= 2) { fft.uniforms.src.value = a.texture; fft.uniforms.sub.value = s; fft.uniforms.horiz.value = horiz; this.pass(fft, b); [a, b] = [b, a]; }
      pack.uniforms.src.value = a.texture; pack.uniforms.chop.value = this.sea.chop; this.pass(pack, c.disp);
      const w = c.slope[(this.flip + 1) % 2], p = c.slope[this.flip % 2]; Object.assign(slope.uniforms, { disp: { value: c.disp.texture }, prev: { value: p.texture }, L: { value: c.L }, dt: { value: first ? 99 : dt }, foamAt: { value: (c.i ? .42 : .62) + (this.sea.foam || 0) }, keep: { value: this.sea.keep || .42 } }); { const v = .8 * Math.sqrt(G * c.L / (c.i ? 6 : 8) / TAU) * this.N / c.L; slope.uniforms.adv.value.set(Math.cos(this.swellDir) * v, Math.sin(this.swellDir) * v); } this.pass(slope, w);
    }
    this.flip++; this.uniforms.uSlope.value = this.c.map(c => c.slope[this.flip % 2].texture); r.setRenderTarget(old); r.autoClear = ac; r.shadowMap.autoUpdate = sh;
  }
  dispose() { this.ping.dispose(); this.pong.dispose(); this.c.forEach(c => { c.disp.dispose(); c.slope.forEach(s => s.dispose()); }); for (const S of new Set([...Object.values(this.states || {}), this.A, this.B])) S?.t.forEach(t => t.dispose()); }
}
/** The one place where the boat's heading enters the shaders. uHd.xy = (cos h - 1, sin h), h the yaw of the boat about +y (bow towards (cos h, 0, -sin h)): zero on a course along +x, so a shader that was never handed it reckons with that course.
 *  uHd.zw: how far she moves sideways through the water at the bow and at the stern, as a part of her speed ahead, + to starboard; both zero on a straight course.
 *  toBoat: a point or direction on the sea (world x, z; the boat's middle is the origin) in the boat's axes (x forward, z to starboard); toSea: back. */
export const HEAD_GLSL = `
#ifndef HEAD_GLSL
#define HEAD_GLSL
uniform vec4 uHd; vec2 toBoat(vec2 p){ return vec2(p.x+p.x*uHd.x-p.y*uHd.y,p.y+p.x*uHd.y+p.y*uHd.x); } vec2 toSea(vec2 v){ return vec2(v.x+v.x*uHd.x+v.y*uHd.y,v.y-v.x*uHd.y+v.y*uHd.x); }
#endif
`;
/** What animals at the surface do to it: a few analytic wave forms (analytic wave packets for a handful of bodies; the same idea as wave particles, Yuksel 2007, without a texture), laid on the drawn height and slope wherever the boat's own waves are (wakeAt).
 *  uAnC: middle (world x, z) and radius of all of them, and their number: beyond the radius, or with none, nothing is worked out.
 *  uAn[i]: place (world x, z), R, height in m; uAm[i]: course (x, z as a unit vector), a figure, width w in m.
 *    R = 0: a mound, stretched along the course by the figure: water lifted over a back, the hollow after a fall.
 *    R > 0: one wave group of a ring, at radius R, 2.9 w from crest to crest, the figure being the phase of its crests in the group; stronger ahead on the course (here its vector may be shorter than 1, or nothing: the same all round). A fall sends three such groups of different
 *      length, each at its own group speed with its crests running through it at twice that (deep water: the long ones lead, the short ones follow and die first).
 *    R < 0: the wake behind a body running at the surface, |R| m long: two arms at 20 degrees and the transverse crests between them, the figure being their wave number g / v^2. */
export const LIFE_OLD = typeof location === 'undefined' || new URLSearchParams(location.search).get('life') === 'old'; /* the sea round the animals: the simulated patch of life/patch.js or, with ?life=old (and outside a browser), hand-placed forms as before */
const LIFE_FORMS = `
#ifndef LIFE_GLSL
#define LIFE_GLSL
#define LIFE_OLD
uniform vec4 uAn[16], uAm[16], uAnC;
float lifeH(vec2 q){ float h=0.; for(int i=0;i<16;i++){ if(float(i)>=uAnC.w) break; vec4 a=uAn[i], m=uAm[i]; vec2 e=q-a.xy, d=vec2(e.x*m.x+e.y*m.y,e.y*m.x-e.x*m.y); float w=m.w;
  if(a.z<0.){ float s=-d.x; if(s>-w&&s<-a.z*2.2&&abs(d.y)<s*.36+4.*w){ float n=abs(d.y), sp=max(s,0.), arm=sp*.36, wa=w*(1.+sp*.06); h+=a.w*(exp(-(n-arm)*(n-arm)/(wa*wa))*(1.+.4*cos(m.z*1.5*sp))+.6*exp(-n*n/((arm+w)*(arm+w)))*cos(m.z*sp))*exp(sp/a.z)*smoothstep(-w,w*.5,s)*(1.-smoothstep(-a.z*1.6,-a.z*2.2,s)); } }
  else if(a.z>0.){ float r=length(e), x=(r-a.z)/w; if(abs(x)<4.){ vec2 u=e/max(r,.01); float s2=2.*u.x*u.y, c2=u.x*u.x-u.y*u.y, s3=u.x*s2+u.y*c2, g=w*7.; /* no fall is round: the front runs out farther on some sides, and its crests are short, each its own height */
    x-=min(1.2,.09*a.z/w)*(.6*sin(g)*c2+.6*cos(g)*s2+.5*s3); float b=sin(dot(e,vec2(.83,.41))/w+g)*sin(dot(e,vec2(-.52,.97))/w+2.*g); h+=a.w*exp(-x*x)*cos(2.2*x+m.z)*(1.+.6*dot(e,m.xy)/max(r,.01))*(.5+.55*b+.25*s3*cos(g)); } } else { float x=length(vec2(d.x/m.z,d.y))/w; if(x<3.) h+=a.w*exp(-x*x); } }
 return h; }
float lifeUp(vec2 q){ if(uAnC.w<.5) return 0.; vec2 c=q-uAnC.xy; return dot(c,c)>uAnC.z*uAnC.z?0.:lifeH(q); }
vec3 lifeAt(vec2 q){ if(uAnC.w<.5) return vec3(0.); vec2 c=q-uAnC.xy; if(dot(c,c)>uAnC.z*uAnC.z) return vec3(0.); float h=lifeH(q); const float e=.1; return vec3(h,(lifeH(q+vec2(e,0.))-h)/e,(lifeH(q+vec2(0.,e))-h)/e); }
#endif
`;
/** The water the animals move, from the simulated patch (life/patch.js): height, slopes, and in w how hard body and water meet (m/s; white water begins there).
 *  It lies in the upper rows of the hull's ripple map (no sampler of its own). uAnC: world x, z of the patch's corner, 1 / its width, its cells (0: no patch). */
const LIFE_PATCH = `
#ifndef LIFE_GLSL
#define LIFE_GLSL
#ifndef RIPT_DECL
#define RIPT_DECL
uniform sampler2D uRipT;
#endif
uniform vec4 uAnC, uAnF; /* uAnF: the same for the wide field, in which the waves go on when they have left the near one; its picture lies beside the near one's */
vec4 lifeFar(vec2 q){ if(uAnF.w<.5) return vec4(0.); vec2 t=(q-uAnF.xy)*uAnF.z; if(t.x<=0.||t.x>=1.||t.y<=0.||t.y>=1.) return vec4(0.); vec2 z=vec2(textureSize(uRipT,0)); return textureLod(uRipT,(vec2(uAnF.w+3.,z.y-uAnF.w-1.)+t*uAnF.w)/z,0.); }
vec4 lifeNear(vec2 q){ if(uAnC.w<.5) return vec4(0.); vec2 t=(q-uAnC.xy)*uAnC.z; if(t.x<=0.||t.x>=1.||t.y<=0.||t.y>=1.) return vec4(0.); vec2 z=vec2(textureSize(uRipT,0)); return textureLod(uRipT,(vec2(1.,z.y-uAnC.w-1.)+t*uAnC.w)/z,0.); }
vec4 lifeAll(vec2 q){ return lifeNear(q)+lifeFar(q); }
/* how far the foam that lies here has been carried by the water, metres (xy), how much of it there is (z), and how much air lies just under (w) */
vec4 lifeCarry(vec2 q){ if(uAnC.w<.5) return vec4(0.); vec2 t=(q-uAnC.xy)*uAnC.z; if(t.x<=0.||t.x>=1.||t.y<=0.||t.y>=1.) return vec4(0.); vec2 z=vec2(textureSize(uRipT,0)); if(z.x<3.*uAnC.w+7.) return vec4(0.); return textureLod(uRipT,(vec2(2.*uAnC.w+5.,z.y-uAnC.w-1.)+t*uAnC.w)/z,0.); }
float lifeUp(vec2 q){ return lifeAll(q).x; }
vec3 lifeAt(vec2 q){ return lifeAll(q).xyz; }
#endif
`;
export const LIFE_GLSL = LIFE_OLD ? LIFE_FORMS : LIFE_PATCH;
/** Shader code shared by everything that needs to know where the water surface is. */
export const OCEAN_GLSL = `uniform sampler2D uDisp[3]; uniform sampler2D uSlope[3]; uniform vec3 uPatch; uniform vec2 uScroll;
vec3 oceanDisp(vec2 p, float d){ vec2 q=p+uScroll; vec3 r=textureLod(uDisp[0],q/uPatch.x,0.).xyz; r+=textureLod(uDisp[1],q/uPatch.y,0.).xyz*smoothstep(700.,60.,d); r+=textureLod(uDisp[2],q/uPatch.z,0.).xyz*smoothstep(90.,8.,d); return r; }
float oceanHeight(vec2 p){ vec2 q=p; for(int i=0;i<3;i++){ q=p-oceanDisp(q,0.).xz; } return oceanDisp(q,0.).y; }`;
