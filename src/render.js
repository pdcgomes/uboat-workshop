// Film-style render pipeline for the sea scenes: linear HDR, contact shadows, water composited over a depth buffer, bloom, grading.
import * as THREE from '../vendor/three.module.min.js';
import { SKY_GLSL } from './sky.js';
import { WATER_GLSL, LENS_GLSL } from './water.js';
import { WAKE_GLSL } from './wake.js';
import { RIPPLE_GLSL } from './hullside.js';
import { OCEAN_GLSL } from './ocean.js';

const F = v => ({ value: v }), V = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const LIN = 'uniform sampler2D uDepth; uniform float uNear,uFar; float lin(float z){ return uNear*uFar/(uFar-z*(uFar-uNear)); } float Z(vec2 u){ return lin(texture2D(uDepth,u).r); }';
const AO = `precision highp float; varying vec2 vUv; ${LIN} uniform vec2 uRes, uTan; 
vec3 P(vec2 u){ u=(floor(u*uRes+.01)+.5)/uRes; /* the point is taken where its depth was measured, at the middle of a pixel: taken beside it, a surface seen at a flat angle seems to shade itself in regular bands */ float z=Z(u); return vec3((u*2.-1.)*uTan*z,z); }
void main(){ vec3 p=P(vUv); if(p.z>260.){ gl_FragColor=vec4(1.); return; } vec2 e=1./uRes; vec3 r=P(vUv+vec2(e.x,0.))-p, l=p-P(vUv-vec2(e.x,0.)), u=P(vUv+vec2(0.,e.y))-p, d=p-P(vUv-vec2(0.,e.y)); vec3 dx=abs(r.z)<abs(l.z)?r:l, dy=abs(u.z)<abs(d.z)?u:d; vec3 n=normalize(cross(dy,dx)); if(n.z>0.) n=-n;
 float R=clamp(p.z*.045,.1,.75), a0=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))), o=0.; vec2 k=R/(uTan*p.z)*.5; for(int i=0;i<14;i++){ float f=(float(i)+.5)/14., a=a0+float(i)*2.39996; vec2 s=vec2(cos(a),sin(a))*sqrt(f)*k; vec3 q=P(vUv+s)-p; float L2=dot(q,q); o+=max(0.,dot(q,n)-.012*p.z*.12-.004)/(L2+.0004*p.z+.003)*step(L2,R*R*2.2)*R; } o=1.-min(1.,o*1.15/14.*1.9); gl_FragColor=vec4(o,o,o,1.); }`;
const COMP = `precision highp float; precision highp sampler2D; varying vec2 vUv; ` + OCEAN_GLSL + SKY_GLSL + WATER_GLSL + WAKE_GLSL + RIPPLE_GLSL + LIN + ` uniform sampler2D uScene, uAO; uniform vec2 uAoPx; uniform float uUnder, uLevel, uAoOn, uFogAir; uniform vec3 uCam, uRight, uUp, uFwd; uniform vec2 uTan; ` + LENS_GLSL + `
void main(){ vec3 c=texture2D(uScene,vUv).rgb; float z=Z(vUv); vec2 q=vUv*2.-1.; vec3 ray=uFwd+uRight*q.x*uTan.x+uUp*q.y*uTan.y; float rl=length(ray); vec3 d=ray/rl; float dist=min(z*rl,3000.);
 if(uAoOn>.5&&z<260.){ float a=0.; for(int i=0;i<4;i++) for(int j=0;j<4;j++) a+=texture2D(uAO,vUv+(vec2(float(i),float(j))-1.5)*uAoPx).r; c*=mix(1.,a/16.,.88); }
 float ls=uLens.x>0.?lensDepth(uCam,d):0.; /* with the eye at the surface each pixel is under water or not by where its ray leaves the lens */ if(uLens.x>0.?ls>0.:uUnder>.5){ float depth=max(0.,uLevel-uCam.y); float D=dist; if(uLevel-uCam.y>6.){ if(d.y>.001) D=min(D,depth/d.y+2.); } else if(d.y>-.2){ /* near the surface the way through the water ends where the ray meets the waves, not at the mean level: inside a crest the eye may stand above that */ float R=min(D,70.), t0=0., h0=.05; for(int i=1;i<=9;i++){ float t=float(i)/9.; t*=t*R; vec3 p=uCam+d*t; float h=uLevel+oceanDisp(p.xz,0.).y+wakeAt(p.xz,0.).x-p.y; if(h<0.){ D=t0+(t-t0)*h0/(h0-h); break; } t0=t; h0=max(h,.001); } } if(z>1500.&&d.y<=.001) c=vec3(0.);
  c=waterFog(c,D,d,depth); float sh=0.; float jit=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); float M=min(D,46.); for(int i=0;i<24;i++){ float t=(float(i)+jit)/24.*M; vec3 p=uCam+d*t; float up=uLevel-p.y; if(up<0.) break; vec2 g=p.xz+uSunDir.xz/max(uSunDir.y,.25)*up*.75; float j=textureLod(uSlope[1],(g+uScroll)/uPatch.y,1.5).z*.5+textureLod(uSlope[0],(g+uScroll)/uPatch.x,1.).z*.5; sh+=smoothstep(1.0,1.24,j)*exp(-t*.032-up*.03); } c+=uSunCol*uSunPow*uScatter*vec3(3.,2.6,2.2)*sh/24.*M/46.*5.5*pow(max(dot(d,uSunDir)*.5+.62,0.),2.); }
 else if(uFogAir>.5&&z<4000.) c=mix(c,skyColor(normalize(vec3(d.x,.02,d.z)),3.),1.-exp(-pow(dist/2600.,1.6)));
 gl_FragColor=vec4(max(c,0.),1.); }`;
const DOWN = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c=texture2D(t,vUv+o*px).rgb; if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.7,2.2,l*uE())/(1.+l*.04); } return c; }
void main(){ gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.2+s(vec2(0.))*.2,1.); }`.replace('vec3 s(', 'uniform float uExp; float uE(){ return uExp; } vec3 s(');
const UPS = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(t,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.); c+=texture2D(t,vUv+o*px).rgb*2.; } for(int i=0;i<4;i++){ vec2 o=vec2(i<2?1.:-1.,(i==0||i==2)?1.:-1.); c+=texture2D(t,vUv+o*px).rgb; } gl_FragColor=vec4(c/16.*k,1.); }`;
const FINAL = `precision highp float; varying vec2 vUv; uniform sampler2D t, b; uniform float uExp, uT, uBloom, uGrain; uniform vec2 px;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537, d=v*(.983729*v+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/d),0.,1.); }
void main(){ vec3 c=texture2D(t,vUv).rgb; vec3 n=texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb+texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb; c=max(vec3(0.),min(c+(c-n*.25)*.16,c*1.6+.02)); c+=texture2D(b,vUv).rgb*uBloom; vec2 q=vUv-.5; c*=1.-dot(q,q)*.42; c=aces(c*uExp*1.55); c=pow(c,vec3(1./2.2)); float g=fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5); c+=(g-.5)*uGrain; gl_FragColor=vec4(c,1.); }`;

const FXAA = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){ vec3 m=texture2D(t,vUv).rgb; float nw=L(texture2D(t,vUv+vec2(-1.,-1.)*px).rgb), ne=L(texture2D(t,vUv+vec2(1.,-1.)*px).rgb), sw=L(texture2D(t,vUv+vec2(-1.,1.)*px).rgb), se=L(texture2D(t,vUv+px).rgb), M=L(m), lo=min(M,min(min(nw,ne),min(sw,se))), hi=max(M,max(max(nw,ne),max(sw,se))); if(hi-lo<max(.03,hi*.09)){ gl_FragColor=vec4(m,1.); return; }
 vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se)); float r=max((nw+ne+sw+se)*.03125,.0078); d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px; vec3 a=.5*(texture2D(t,vUv+d*(1./3.-.5)).rgb+texture2D(t,vUv+d*(2./3.-.5)).rgb), b=a*.5+.25*(texture2D(t,vUv-d*.5).rgb+texture2D(t,vUv+d*.5).rgb); float lb=L(b); gl_FragColor=vec4(lb<lo||lb>hi?a:b,1.); }`;

/** Builds the shader programs a view needs without holding up the page. Unlike three's compileAsync it survives a material being thrown away meanwhile, as happens when another boat is chosen. */
export function compileSoon(renderer, scene, camera) {
  const left = new Set(renderer.compile(scene, camera));
  return new Promise(done => { const look = () => { for (const m of left) { const p = renderer.properties.get(m).currentProgram; if (!p || p.isReady()) left.delete(m); } left.size ? setTimeout(look, 10) : done(); }; setTimeout(look, 10); });
}
export class Pipeline {
  constructor(renderer) {
    this.r = renderer; this.cam = new THREE.Camera(); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q); this.scale = 1; this.w = this.h = 0; this.ao = true; this.samples = 4;
    const M = (fs, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: V, fragmentShader: fs }), z = { uDepth: F(null), uNear: F(.1), uFar: F(1), uTan: { value: new THREE.Vector2() } }; this.z = z; const v2 = () => ({ value: new THREE.Vector2() }), v3 = () => ({ value: new THREE.Vector3() });
    this.mAO = M(AO, { ...z, uRes: v2() }); this.compU = { ...z, uScene: F(null), uAO: F(null), uAoPx: v2(), uUnder: F(0), uAoOn: F(1), uFogAir: F(1), uCam: v3(), uRight: v3(), uUp: v3(), uFwd: v3() }; this.mk = M;
    this.mDown = M(DOWN, { t: F(null), px: v2(), first: F(0), uExp: F(1) }); this.mUp = M(UPS, { t: F(null), px: v2(), k: F(1) }); this.mUp.blending = THREE.AdditiveBlending; this.mUp.transparent = true; this.mFinal = M(FINAL, { t: F(null), b: F(null), uExp: F(1), uT: F(0), uBloom: F(.055), uGrain: F(.018), px: v2() }); this.mFx = M(FXAA, { t: F(null), px: v2() });
  }
  /** Wires in the water and sky uniforms the composite step needs. */
  attach(water) { if (this.water === water) return; this.water = water; this.mComp?.dispose(); this.mComp = this.mk(COMP, { ...water.uniforms, ...this.compU }); }
  resize(w, h) { w = Math.max(2, Math.round(w * this.scale)); h = Math.max(2, Math.round(h * this.scale)); if (w === this.w && h === this.h && this.samples === this.ms) return; this.free(); this.w = w; this.h = h; this.ms = this.samples; const T = THREE.HalfFloatType, rt = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { type: T, depthBuffer: false, ...o });
    this.a = rt(w, h, { depthBuffer: true, samples: this.samples, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.b = rt(w, h, { depthBuffer: true }); this.e = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); this.c = rt(w >> 1, h >> 1); this.d = []; let x = w >> 1, y = h >> 1; for (let i = 0; i < 6 && Math.min(x, y) > 4; i++) { this.d.push(rt(x, y)); x >>= 1; y >>= 1; } }
  free() { this.a?.depthTexture?.dispose(); [this.a, this.b, this.c, this.e, ...(this.d || [])].forEach(t => t?.dispose()); }
  draw(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  render(scene, camera, waterScene, o) {
    const r = this.r, u = this.z, C = this.compU, ac = r.autoClear; u.uDepth.value = this.a.depthTexture; u.uNear.value = camera.near; u.uFar.value = camera.far; const ty = Math.tan(camera.fov * Math.PI / 360); u.uTan.value.set(ty * camera.aspect, ty);
    r.autoClear = true; r.setRenderTarget(this.a); r.render(scene, camera); r.autoClear = false;
    if (this.ao) { this.mAO.uniforms.uRes.value.set(this.w, this.h); this.draw(this.mAO, this.c); } C.uAO.value = this.c.texture; C.uAoPx.value.set(2 / this.w, 2 / this.h); C.uAoOn.value = this.ao ? 1 : 0; C.uScene.value = this.a.texture; C.uUnder.value = o.under ? 1 : 0; C.uFogAir.value = o.fog ? 1 : 0; C.uCam.value.copy(camera.position); const e = camera.matrixWorld.elements; C.uRight.value.set(e[0], e[1], e[2]); C.uUp.value.set(e[4], e[5], e[6]); C.uFwd.value.set(-e[8], -e[9], -e[10]);
    r.setRenderTarget(this.b); r.clear(true, true, false); this.draw(this.mComp, this.b);
    if (o.water) { const W = this.water.uniforms; W.uScene.value = this.a.texture; W.uDepth.value = this.a.depthTexture; W.uRes.value.set(this.w, this.h); W.uNear.value = camera.near; W.uFar.value = camera.far; W.uProj.value.copy(camera.projectionMatrix); W.uLens.value.y = W.uLens.value.x * 2 * ty / this.h * Math.max(1, this.h / 900); if (o.motes) o.motes.su.uPx.value = this.h / (2 * ty); W.uPx.value = this.h / (2 * ty); r.setRenderTarget(this.b); r.render(waterScene, camera); }
    let src = this.b, px = this.mDown.uniforms.px.value; this.mDown.uniforms.uExp.value = o.exposure; this.d.forEach((t, i) => { this.mDown.uniforms.t.value = src.texture; this.mDown.uniforms.first.value = i ? 0 : 1; px.set(1 / src.width, 1 / src.height); this.draw(this.mDown, t); src = t; });
    for (let i = this.d.length - 1; i > 0; i--) { this.mUp.uniforms.t.value = this.d[i].texture; this.mUp.uniforms.px.value.set(1 / this.d[i].width, 1 / this.d[i].height); this.draw(this.mUp, this.d[i - 1]); }
    const f = this.mFinal.uniforms; f.t.value = this.b.texture; f.b.value = this.d[0].texture; f.uExp.value = o.exposure; f.uT.value = o.time % 10; f.px.value.set(1 / this.w, 1 / this.h); f.uGrain.value = o.grain ?? .016; this.draw(this.mFinal, this.e); this.mFx.uniforms.t.value = this.e.texture; this.mFx.uniforms.px.value.set(1 / this.w, 1 / this.h); this.draw(this.mFx, null); r.autoClear = ac; r.setRenderTarget(null);
  }
}
