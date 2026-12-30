// The loose floor changes all the time: ripples wander, part and join again, sheets of sand rise and fall at the edge of rubble and against what lies there, broad stripes shift, and hollows left by a diver fill in.
// Nothing is added up from picture to picture: the state follows from the clock, the place and the last few marks. So it is the same after ten hours as after one, and it never jumps.
import * as THREE from '../../vendor/three.module.min.js';
import { swap } from './wrap.js'; import { travel } from './ground.js'; import { starts, shields } from './silt.js';
const F = value => ({ value }), TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), f5 = n => Number(n).toFixed(5), WRAP = 4096, DEEP = [2, 18], LOOK = 8;

// ---- sums, no drawing ----
/** Sand that rolls at a depth, metres a second, real time. on: carried on by the ripple [along the swell, across]; all: to and fro together. c: card of the silt (grain, water), b: card of the seabed, sea: { high, period, way, stream }, r: ripples { length, high }. */
export function rolls(c, b, sea, r, deep) { const g = 9.81, w = TAU / sea.period, A = travel(sea.high, sea.period, deep) / 2, U = A * w; let k = w * w / g; for (let i = 0; i < 60; i++) k = (k + w * w / (g * Math.tanh(k * deep))) / 2; const U2 = .75 * U * U * k / w / Math.sinh(k * deep) ** 2, /* waves are sharper than a sine: a short push forward, a long pull back */ cr = starts(c, c.grain), f = shields(c, c.grain, A, U) / (U * U) / (1 - Math.PI * r.high / r.length) ** 2, R = c.heavy / c.salty - 1, m = 8 * Math.sqrt(R * g * c.grain ** 3) * b.fit, x = (sea.stream[0] * sea.way[0] + sea.stream[1] * sea.way[1]) * b.bottom, y = (sea.stream[1] * sea.way[0] - sea.stream[0] * sea.way[1]) * b.bottom; let p = 0, q = 0, all = 0; const N = 96; for (let i = 0; i < N; i++) { const h = i / N * TAU, u = U * Math.cos(h) + U2 * Math.cos(2 * h) + x, s = Math.hypot(u, y), Q = m * Math.max(0, f * s * s - cr) ** 1.5 / N; if (!s) continue; p += Q * u / s; q += Q * y / s; all += Q; } return { on: [p, q], all }; }
/** How fast crests go, metres a second. */
export const wander = (b, r, q) => q.map(v => v / ((1 - b.loose) * r.high));
/** The same on the page: hurried, but never so fast that the floor swims. */
export const shown = (b, v) => { const l = Math.hypot(...v) * b.faster; if (l < 1e-12) return [0, 0]; const k = b.faster / (1 + (l / b.swim) ** 4) ** .25; return v.map(x => x * k); };
/** Seconds on the page until a ripple has been made anew. */
export const anew = (b, r, all) => cl(.5 * r.length * r.high * (1 - b.loose) / Math.max(all, 1e-15) / b.faster, ...b.reform);
/** Seconds on the page until a hollow is mostly full. deep, wide in metres. */
export const fills = (b, deep, wide, all) => cl(.6 * deep * wide * (1 - b.loose) / Math.max(all, 1e-15) / b.faster, 30, 1e6);
/** How much of a mark is left, a seconds after. */
export const left = (b, a, T) => cl(a / b.mark.rise) * Math.exp(-a / T);

// ---- the ground's own shader ----
const HEAD = `uniform highp sampler2D uSand; uniform vec4 uRoam, uRoam2, uSandK; /* uRoam: way gone by the crests in tiles x y, times made anew, 0; uRoam2: way within one such time x y; uSandK: 1/span, one point of the state, 0, 0 */
vec4 sandAt(vec2 p){ return textureLod(uSand,p*uSandK.x+.5,0.); } /* level, strength of the ripples, how fast they go here, stripe */
/* two trains of ripples, each made anew while the other one stands: crests wander, part and join. w1, w2: noise of the place */
void trains(vec2 m, vec4 w1, vec4 w2, float go, out vec2 a, out vec2 b, out vec2 k){ float u=uRoam.z+w2.z*3.+w1.z*.35, v=u+.5, n=mod(floor(u),4096.), o=mod(floor(v),4096.)+.37; float fa=fract(u), fb=fract(v), wa=sin(3.14159*fa); wa*=wa; k=vec2(wa,1.-wa); k/=length(k); vec2 s=m-uRoam.xy, d=uRoam2.xy*(go-1.); a=s-d*(fa-.5)+fract(n*vec2(.61803,.32472)); b=s-d*(fb-.5)+fract(o*vec2(.61803,.32472)); }
vec4 joined(vec4 a, vec4 b, vec2 k){ return vec4((a.rgb-.5)*k.x+(b.rgb-.5)*k.y+.5,(a.a*k.x+b.a*k.y)/(k.x+k.y)); }
`;
/** M: the ground's material, all: the uniforms every part of the page shares. Put in before others take the ground's light. */
export function moveBed(M, all, c) { const U = { uSand: F(null), uRoam: F(new THREE.Vector4()), uRoam2: F(new THREE.Vector4()), uSandK: F(new THREE.Vector4(1 / 48, 1, 0, 0)) }; const t = new THREE.DataTexture(new Uint16Array([0, 1, 1, 0].map(v => THREE.DataUtils.toHalfFloat(v))), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; U.uSand.value = U.still = t; let f = M.fragmentShader, v = M.vertexShader;
  if (!f.includes(' uniform float uFade;') || !f.includes('if(st>.01) r=textureGrad(uPat,vec3((M*pw)/L,6.),M*dPx.xz/L,M*dPy.xz/L);')) { console.warn('ground shader: no place for the moving floor'); return null; }
  f = swap(f, ' uniform float uFade;', '\n' + HEAD + ' uniform float uFade;');
  f = swap(f, 'if(st>.01) r=textureGrad(uPat,vec3((M*pw)/L,6.),M*dPx.xz/L,M*dPy.xz/L);', 'vec4 bd=sandAt(p); st*=bd.y; if(st>.01){ vec2 ta, tb, tk2, gx=M*dPx.xz/L, gy=M*dPy.xz/L; trains((M*pw)/L,w1,w2,bd.z,ta,tb,tk2); r=joined(textureGrad(uPat,vec3(ta,6.),gx,gy),textureGrad(uPat,vec3(tb,6.),gx,gy),tk2); }');
  f = swap(f, 'vec2 tk=vec2(0.);', 'fl*=1.+bd.w; vec2 tk=vec2(0.);');
  f = swap(f, 'fN=G+vec3(rl.x+tk.x,0.,rl.y+tk.y)', 'vec2 bl=vec2(0.); if(D<9.&&uSandK.y<.5){ float e=uSandK.y/uSandK.x; bl=(bd.x-vec2(sandAt(p+vec2(e,0.)).x,sandAt(p+vec2(0.,e)).x))/e*1.6*smoothstep(9.,5.,D); } fN=G+vec3(rl.x+tk.x+bl.x,0.,rl.y+tk.y+bl.y)');
  f = swap(f, '*smoothstep(.0,.10,loose)-.03;', '*smoothstep(.0,.10,loose)-.03-bd.x*7.*smoothstep(.0,.06,loose);'); /* sand over the rim of the rubble, and off it again */
  v = swap(v, 'uniform vec3 uAt;', 'uniform vec3 uAt; uniform float uFade; uniform highp sampler2D uSand; uniform vec4 uSandK;');
  /* only the banks against what lies there really grow and shrink, and only what shows of them: their rim stays under the floor. The open floor is not raised: its triangles are too large to follow, and nothing that stands on it may come loose */
  v = swap(v, 'gl_Position=', `if(uFade>1.5){ float B=lo/255., H=max(aM.w,.0022), low=H<.0232?H-(H-.001)/1.22:.005, k=clamp(1.+textureLod(uSand,vP.xz*uSandK.x+.5,0.).x/H,.2,1.6); vA.y=0.; vP.y+=max(H*B-low,0.)*(k-1.); vN=normalize(vec3(vN.x*k,vN.y,vN.z*k)); } gl_Position=`);
  M.fragmentShader = f; M.vertexShader = v; for (const k of ['uSand', 'uRoam', 'uRoam2', 'uSandK']) M.uniforms[k] = all[k] = U[k]; M.needsUpdate = true; return U; }

// ---- the state of the sand, seen from above ----
export class Seabed {
  /** U: from moveBed. silt: its card. mid: how high the middle of the floor lies. */
  constructor(view, card, silt, swell, U, mid = 0) { Object.assign(this, { v: view, c: card, q: silt, s: swell, U, mid, on: true, part: 1, marks: [], next: 0, ms: 0, passes: 0 }); }
  /** One number for the setting of picture quality, 0 to 1. Under .5 only the ripples wander: no state, no extra pass. */
  set much(k) { this.part = cl(k); this.next = 0; } get much() { return this.part; }
  /** Sums that hold for a sea and a ground. */
  know() { const w = this.v.U.uWave.value, r = this.r = { length: w.x, high: w.y }, s = this.s, sea = { high: s.high, period: s.period, way: s.way, stream: s.stream }, deep = Math.max(2, this.v.U.uDeep.value - this.mid), mid = rolls(this.q, this.c, sea, r, deep), v = shown(this.c, wander(this.c, r, mid.on)); this.go = v; this.T = anew(this.c, r, mid.all); this.all = mid.all; const l = Math.hypot(...v) || 1; this.rates = Array.from({ length: LOOK }, (_, i) => cl(Math.hypot(...shown(this.c, wander(this.c, r, rolls(this.q, this.c, sea, r, DEEP[0] + (DEEP[1] - DEEP[0]) * i / (LOOK - 1)).on))) / l, 0, 1.6)); const n = Math.hypot(...mid.on) || 1; /* how lively the sea is, for what has no formula: 1 in the usual one */ this.live = Math.min(2.5, (mid.all / 4.6e-7) ** .5); this.dir = [mid.on[0] / n, mid.on[1] / n]; this.for = this.what(); }
  what() { const w = this.v.U.uWave.value, s = this.s; return [w.x, w.y, s.period, s.high, this.v.U.uDeep.value].join(); }
  /** A hollow. k: 0 to 1; nx, nz: the way the diver went. */
  mark(x, z, k, wide, nx = 0, nz = 1) { const m = this.c.mark; if (k < m.from || this.part < .5) return; if (Math.hypot(nx, nz) < 1e-4) { nx = 0; nz = 1; } /* straight down: any way will do, but one it must have */ const l = Math.hypot(nx, nz), t = this.s.t; for (const o of this.marks) if (Math.hypot(o.x - x, o.z - z) < .12 && t - o.t < 20) { o.k = Math.max(o.k, k); return; } if (this.marks.length >= m.most) this.marks.shift(); this.marks.push({ x, z, k, wide: wide * 1.15, nx: nx / l, nz: nz / l, t }); this.next = 0; }
  make(N) { const r = this.v.r, c = this.c; this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.N = N; if (this.quad) return; const V4 = n => F(Array.from({ length: n }, () => new THREE.Vector4())), sh = c.sheet, bn = c.bands;
    this.P = { uDots: this.v.U.uDots, uFloor: F(null), uDeep: this.v.U.uDeep, uSpan: F(48), uWay: F(new THREE.Vector4()), uGone: F(new THREE.Vector4()), uRates: F(new Float32Array(LOOK)), uLive: F(1), uN: F(0), uM: V4(c.mark.most), uM2: V4(c.mark.most) };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: this.P, vertexShader: 'out vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; precision highp sampler3D; in vec2 q; out vec4 o; uniform sampler3D uDots; uniform highp sampler2D uFloor; uniform float uDeep, uSpan, uRates[${LOOK}], uLive; uniform vec4 uWay, uGone, uM[${c.mark.most}], uM2[${c.mark.most}]; uniform int uN;
float n(vec3 p){ vec3 i=floor(p), f=p-i; return textureLod(uDots,(i+f*f*(3.-2.*f)+.5)/32.,0.).x-.5; }
void main(){ vec2 p=(q-.5)*uSpan; vec4 f=textureLod(uFloor,q,0.); vec2 s=vec2(dot(p,uWay.xy),dot(p,vec2(-uWay.y,uWay.x))), w=vec2(dot(p,uWay.zw),dot(p,vec2(-uWay.w,uWay.z)));
 float d=clamp((uDeep-f.x-${f5(DEEP[0])})/${f5(DEEP[1] - DEEP[0])},0.,1.)*${LOOK - 1}.; int i=min(int(d),${LOOK - 2}); float go=mix(uRates[i],uRates[i+1],d-float(i)), edge=1.-smoothstep(.0,.22,f.y);
 /* sheets of sand: long tongues that go with the current */ float a=n(vec3((s.x-uGone.x)/${f5(sh.long)},s.y/${f5(sh.wide)},uGone.y)), b=n(vec3((s.x-uGone.x)/${f5(sh.edge)}+7.,s.y/${f5(sh.edge * 1.6)},uGone.y*2.+9.)), lv=(a*1.7+b*.55)*${f5(sh.high)}*min(uLive,1.6)-edge*${f5(c.scour)}*min(uLive,2.); lv*=smoothstep(.03,.15,f.y); /* at the rock itself nothing moves. */
 /* ripples: stronger and weaker by turns */ float rs=clamp(1.02+n(vec3(p/2.3+3.,uGone.y*1.5+17.))*.9,.45,1.25);
 /* stripes along the crests; high sand is fine and pale */ float bw=n(vec3((w.x-uGone.z)/${f5(bn.long)}+.9*n(vec3(p/4.1,uGone.w+5.)),w.y/${f5(bn.wide)},uGone.w))+.45*n(vec3((w.x-uGone.z)/${f5(bn.long * .43)},w.y/${f5(bn.wide * .5)}+11.,uGone.w*1.7+21.)), tone=clamp(bw*${f5(bn.tone)}+lv*1.6,-.24,.24);
 float h=0., flat1=0.; for(int k=0;k<uN;k++){ vec4 m=uM[k], g=uM2[k]; vec2 e=p-m.xy; if(dot(e,e)>1.2*1.2) continue; e=vec2(dot(e,g.xy)/1.5,dot(e,vec2(-g.y,g.x))); float r2=dot(e,e)/(m.w*m.w), r1=sqrt(r2)-1.35; h=min(h,-m.z*exp(-r2*1.6)); h+=m.z*${f5(c.mark.rim)}*exp(-r1*r1*9.)*(1.-step(h,-.2*m.z)); flat1=max(flat1,g.z*exp(-r2*r2*.8)); }
 o=vec4(lv+h,rs*(1.-.92*flat1),go,tone); }` }); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.quad.frustumCulled = false; this.S = new THREE.Scene(); this.S.add(this.quad); this.cam = new THREE.Camera(); }
  /** Before each picture. floor: the floor's picture from above (silt.js), or null. */
  step(t, floor) { const a = performance.now(), c = this.c, w = this.v.U.uWave.value; if (this.for !== this.what()) this.know(); const L = w.x * 10, U = this.U, k = this.on ? 1 : 0, md = (x, m) => ((x % m) + m) % m; U.uRoam.value.set(md(this.go[0] * t / L, 1) * k, md(this.go[1] * t / L, 1) * k, md(t / this.T, WRAP) * k, 0); U.uRoam2.value.set(this.go[0] * this.T / L * k, this.go[1] * this.T / L * k, 0, 0);
    if (!this.on || this.part < .5 || !floor) { U.uSand.value = U.still; U.uSandK.value.y = 1; this.marks.length = 0; this.ms += (performance.now() - a - this.ms) * .05; return; }
    if (t < (this.was ?? 0)) { this.next = 0; this.marks = this.marks.filter(m => m.t <= t); } this.was = t; if (t < this.next) { this.ms += (performance.now() - a - this.ms) * .05; return; }
    const N = c.fine[this.part >= .9 ? 1 : 0]; if (this.N !== N) this.make(N); const P = this.P, span = this.v.span || 48, sp = this.live * c.faster, W = this.s.way, D = this.dir, len = Math.hypot(...this.go); this.marks = this.marks.filter(m => left(c, Math.max(1, t - m.t), m.T ||= fills(c, c.mark.deep * m.k, m.wide * 2, this.all)) * m.k > .02); const young = this.marks.some(m => t - m.t < 3); this.next = t + (young ? c.every / 2 : c.every);
    P.uFloor.value = floor; P.uSpan.value = span; P.uWay.value.set(D[0] * W[0] - D[1] * W[1], D[0] * W[1] + D[1] * W[0], W[0], W[1]); /* the noise begins again at every 32, so each layer comes round without a seam: 64 for speeds 1, 1.5 and 2, 320 for 1 and 1.7 */ P.uGone.value.set(md(len * t, 32 * c.sheet.long * 32 * c.sheet.edge * 100), md(t * sp / c.sheet.turn, 64), md(this.go[0] * t * .8, 32 * c.bands.long * 100), md(t * sp / c.bands.turn, 320)); P.uRates.value.set(this.rates); P.uLive.value = this.live; P.uN.value = this.marks.length; this.marks.forEach((m, i) => { const l = left(c, t - m.t, m.T); P.uM.value[i].set(m.x, m.z, c.mark.deep * m.k * l, m.wide); P.uM2.value[i].set(m.nx, m.nz, m.k * cl((t - m.t) / c.mark.rise) * Math.exp(-(t - m.t) / Math.max(m.T, this.T * .5)), 0); });
    const r = this.v.r, o = r.getRenderTarget(); r.setRenderTarget(this.rt); r.render(this.S, this.cam); r.setRenderTarget(o); this.passes++; U.uSand.value = this.rt.texture; U.uSandK.value.set(1 / span, 1 / N, 0, 0); this.ms += (performance.now() - a - this.ms) * .05; }
}
