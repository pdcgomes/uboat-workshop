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

const EVOLVE = `uniform sampler2D h0; uniform float t, L; uniform int N;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); ivec2 n=ivec2(p.x<N/2?p.x:p.x-N,p.y<N/2?p.y:p.y-N); vec2 k=vec2(n)*6.28318530718/L; float K=length(k); if(K<1e-6){o=vec4(0.);return;}
 ivec2 q=ivec2((N-p.x)%N,(N-p.y)%N); vec2 a=texelFetch(h0,p,0).xy, b=texelFetch(h0,q,0).xy; float w=sqrt(9.81*K)*t, c=cos(w), s=sin(w);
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
    this.c = PATCH.map((L, i) => ({ L, i, disp: rt(THREE.HalfFloatType, true), slope: [rt(THREE.HalfFloatType, true), rt(THREE.HalfFloatType, true)], h0: null }));
    this.m = { evolve: raw(EVOLVE, { h0: { value: null }, t: { value: 0 }, L: { value: 1 }, N: { value: N } }), fft: raw(FFT, { src: { value: null }, N: { value: N }, sub: { value: 2 }, horiz: { value: true } }), pack: raw(PACK, { src: { value: null }, chop: { value: 1 } }), slope: raw(SLOPE, { disp: { value: null }, prev: { value: null }, L: { value: 1 }, dt: { value: 0 }, foamAt: { value: .5 }, keep: { value: .42 }, adv: { value: new THREE.Vector2() }, N: { value: N } }) };
    this.uniforms = { uDisp: { value: this.c.map(c => c.disp.texture) }, uSlope: { value: this.c.map(c => c.slope[0].texture) }, uPatch: { value: new THREE.Vector3(...PATCH) }, uScroll: { value: new THREE.Vector2() }, uHd: { value: new THREE.Vector4() }, uAn: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uAm: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uAnC: { value: new THREE.Vector4() } }; // uAn, uAm, uAnC: what animals do to the surface, see LIFE_GLSL
    this.time = 40; this.flip = 0; this.swellDir = 2.75; this.run = 0; /* run: metres made good along the bow; with uScroll (the boat's place on the sea, both axes) all there is of her track */
  }
  /** Choose a sea state; rebuilds the spectrum. */
  set(name) {
    if (this.name === name) return; this.name = name; this.sea = SEAS[name]; const N = this.N, B = bands(N), specs = [], z = this.span = this.sea.span || 1; this.uniforms.uPatch.value.set(...PATCH).multiplyScalar(z);
    this.c.forEach((c, i) => { c.L = PATCH[i] * z; const h = initialSpectrum(N, PATCH[i], B[i][0], Math.min(B[i][1], Math.PI * N / PATCH[i]), this.sea, this.swellDir + (i ? .25 * i : 0), 71 + i * 13); specs.push(h); const d = new Float32Array(N * N * 4); for (let q = 0; q < N * N; q++) { d[q * 4] = h[q * 2]; d[q * 4 + 1] = h[q * 2 + 1]; } c.h0?.dispose(); c.h0 = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); c.h0.needsUpdate = true; });
    this.Hs = significantHeight(specs);
    // the strongest long waves, kept on the processor so the boat can ride them
    const w = []; for (let i = 0; i < 2; i++) { const h = specs[i], dk = TAU / this.c[i].L; for (let j = 0; j < N; j++) for (let n = 0; n < N; n++) { const o = (j * N + n) * 2, a = Math.hypot(h[o], h[o + 1]); if (a > 1e-4) { const kx = (n < N / 2 ? n : n - N) * dk, kz = (j < N / 2 ? j : j - N) * dk; w.push([a * 2, kx, kz, Math.sqrt(G * Math.hypot(kx, kz)), Math.atan2(h[o + 1], h[o])]); } } }
    this.waves = w.sort((a, b) => b[0] - a[0]).slice(0, 70);
  }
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
    this.time += dt; const r = this.r, old = r.getRenderTarget(), ac = r.autoClear, { evolve, fft, pack, slope } = this.m, first = this.flip === 0; r.autoClear = false; const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    for (const c of this.c) {
      evolve.uniforms.h0.value = c.h0; evolve.uniforms.t.value = this.time; evolve.uniforms.L.value = c.L; let a = this.ping, b = this.pong; this.pass(evolve, a);
      for (const horiz of [true, false]) for (let s = 2; s <= this.N; s *= 2) { fft.uniforms.src.value = a.texture; fft.uniforms.sub.value = s; fft.uniforms.horiz.value = horiz; this.pass(fft, b); [a, b] = [b, a]; }
      pack.uniforms.src.value = a.texture; pack.uniforms.chop.value = this.sea.chop; this.pass(pack, c.disp);
      const w = c.slope[(this.flip + 1) % 2], p = c.slope[this.flip % 2]; Object.assign(slope.uniforms, { disp: { value: c.disp.texture }, prev: { value: p.texture }, L: { value: c.L }, dt: { value: first ? 99 : dt }, foamAt: { value: (c.i ? .42 : .62) + (this.sea.foam || 0) }, keep: { value: this.sea.keep || .42 } }); { const v = .8 * Math.sqrt(G * c.L / (c.i ? 6 : 8) / TAU) * this.N / c.L; slope.uniforms.adv.value.set(Math.cos(this.swellDir) * v, Math.sin(this.swellDir) * v); } this.pass(slope, w);
    }
    this.flip++; this.uniforms.uSlope.value = this.c.map(c => c.slope[this.flip % 2].texture); r.setRenderTarget(old); r.autoClear = ac; r.shadowMap.autoUpdate = sh;
  }
  dispose() { this.ping.dispose(); this.pong.dispose(); this.c.forEach(c => { c.disp.dispose(); c.slope.forEach(s => s.dispose()); c.h0?.dispose(); }); }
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
export const LIFE_GLSL = `
#ifndef LIFE_GLSL
#define LIFE_GLSL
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
/** Shader code shared by everything that needs to know where the water surface is. */
export const OCEAN_GLSL = `uniform sampler2D uDisp[3]; uniform sampler2D uSlope[3]; uniform vec3 uPatch; uniform vec2 uScroll;
vec3 oceanDisp(vec2 p, float d){ vec2 q=p+uScroll; vec3 r=textureLod(uDisp[0],q/uPatch.x,0.).xyz; r+=textureLod(uDisp[1],q/uPatch.y,0.).xyz*smoothstep(700.,60.,d); r+=textureLod(uDisp[2],q/uPatch.z,0.).xyz*smoothstep(90.,8.,d); return r; }
float oceanHeight(vec2 p){ vec2 q=p; for(int i=0;i<3;i++){ q=p-oceanDisp(q,0.).xz; } return oceanDisp(q,0.).y; }`;
