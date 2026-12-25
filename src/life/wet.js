// White water made by animals: showers and ropes of water thrown clear, breath, and foam left lying on the waves.
// Everything flies on its own on the graphics card; only new drops are sent to it.
import * as THREE from '../../vendor/three.module.min.js';
import { SKY_GLSL } from '../sky.js';
import { OCEAN_GLSL } from '../ocean.js';

export const SHOWER = 0, ROPE = 1, BREATH = 2;
const LIT = `vec3 white(float lit){ return (uHor*.5+uZen*.5)*(.5+.5*lit)+uSunCol*uSunPow*(.03+.19*lit*lit*max(uSunDir.y,.15)); }`;
const DROP_V = `precision highp float; attribute vec4 aA, aV, aS; uniform float uT, uRun, uSea2; varying vec2 vU; varying vec4 vS; varying float vZ, vAge, vLong; varying vec2 vUp;
void main(){ float t=uT-aA.w, life=aV.w, k=aS.y>1.5?1.7:aS.y>.5?.75:.22; vAge=t/life; vS=aS; vU=position.xy; if(t<0.||vAge>1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
 float e=exp(-k*t), m=(1.-e)/k, g=aS.y>1.5?.5:9.3; vec3 x=aA.xyz+aV.xyz*m; x.y-=g*(aS.y>1.5?m*m*.5:.5*t*t*(1.-k*t*.33)); vec3 vel=aV.xyz*e; vel.y-=g*t; x.x-=uRun-floor(aS.w); if(aS.y<1.5&&vel.y<0.&&x.y<uSea2) { gl_Position=vec4(2.,2.,2.,1.); return; }
 vec4 c=viewMatrix*vec4(x,1.); vec3 v=mat3(viewMatrix)*vel; float sp=length(v.xy), a=aS.z*6.283; vec2 dir=vec2(sin(a),cos(a)), al=sp>.05?v.xy/sp:dir; if(aS.y>1.5) al=dir; else if(aS.y>.5) al=normalize(mix(dir,al*(dot(dir,al)<0.?-1.:1.),.7)); vec2 ac=vec2(al.y,-al.x);
 float grow=aS.y>1.5?1.+3.8*sqrt(max(vAge,0.)):1.+t*(aS.y>.5?1.5:1.1); vLong=aS.y>1.5?1.:1.+min(sp*(aS.y>.5?.16:.05),1.6); c.xy+=(ac*position.x+al*position.y*vLong)*aS.x*grow; vZ=-c.z; vUp=vec2(ac.y,al.y); gl_Position=projectionMatrix*c; }`;
const DROP_F = `precision highp float; precision highp sampler2D; ` + SKY_GLSL + ` uniform sampler2D uDepth, uNoise; uniform vec2 uRes; uniform float uNear, uFar; varying vec2 vU; varying vec4 vS; varying float vZ, vAge, vLong; varying vec2 vUp; ${LIT}
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+vS.z*7.7); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
void main(){ float r=length(vU); if(r>1.) discard; float a=0., lit=.5+.5*dot(vU,vUp), env=1.-r*r; vec2 sd=vec2(vS.z*7.31,vS.z*3.17);
 if(vS.y<.5){ float px=max(fwidth(vU.x),1e-4); // drops of many sizes, few large, in uneven clouds
  float cl=texture2D(uNoise,vU*.22+sd).r; for(int k=0;k<3;k++){ float n=k==0?3.5:k==1?7.:13.; vec2 g=vU*vec2(1.,vLong)*n+float(k)*5.3+sd*9., i=floor(g), f=g-i; vec3 h=h3(i+float(k)*31.); float R=mix(.05,.30,h.z*h.z*h.z)*(1.-.3*vAge), w=px*n*.8; vec2 c=.3+.4*h.xy, d=(f-c)*vec2(1.,mix(.95,.45,h.y)); float on=step(.42+.5*r-(cl-.5)*1.3,fract(h.x*9.7+h.z*4.1)); a=max(a,on*smoothstep(R+w,max(R-w,0.),length(d))*min(1.,R*R*4.2/(w*w+R*R))); }
  a*=.85*smoothstep(0.,.25,env)*(1.-smoothstep(.6,1.,vAge)); lit=.9; }
 else if(vS.y<1.5){ vec2 q=vU*vec2(.17,.10*vLong)+sd; float n=texture2D(uNoise,q).r*.5+texture2D(uNoise,q*2.7+.3).g*.3+texture2D(uNoise,q*6.3+.7).b*.2, th=mix(.40,.66,pow(vAge,.8))+.20*(1.-env); a=smoothstep(th,th+.20,n)*env*mix(.85,.35,vAge)*(1.-smoothstep(.5,1.,vAge)); float n2=texture2D(uNoise,q+vec2(.02,.03)).r; lit=clamp(.55+.4*dot(vU,vUp)+(n-n2)*1.4,0.,1.); }
 else { float n=texture2D(uNoise,vU*.16+sd).r*.6+texture2D(uNoise,vU*.41-sd+vAge*.05).g*.4; a=env*env*smoothstep(.22,.85,n+.12*env)*smoothstep(0.,.08,vAge)*pow(1.-vAge,1.3); lit=.62+.25*dot(vU,vUp); }
 a*=fract(vS.w)*1.0101; float z=uNear*uFar/(uFar-texture2D(uDepth,gl_FragCoord.xy/uRes).r*(uFar-uNear)); a*=clamp((z-vZ)*(vS.y>1.5?1.2:6.),0.,1.)*smoothstep(.25,.9,vZ); if(a<.006) discard; gl_FragColor=vec4(white(lit),min(a,.95)); }`;
// foam lies on the same moving surface that is drawn; kind 0: a blot, 1: a ring that spreads
const FOAM_V = `precision highp float; precision highp sampler2D; ${OCEAN_GLSL} attribute vec4 aA, aS, aK; uniform float uT, uRun, uLevel; varying vec2 vU; varying vec4 vS, vK; varying float vAge, vT, vZ;
void main(){ float t=uT-aA.z; vAge=t/aA.w; vS=aS; vK=aK; vU=position.xy; vT=t; if(t<0.||vAge>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float R=mix(aS.x,aS.y,1.-exp(-t*aK.y)), c=cos(aK.z), s=sin(aK.z); vec2 q=vU*R*vec2(aK.w,1.), p=vec2(aA.x-(uRun-aS.w),aA.y)+vec2(c*q.x-s*q.y,s*q.x+c*q.y); vec3 D=oceanDisp(p,length(vec3(p.x,uLevel,p.y)-cameraPosition)), w=vec3(p.x+D.x,uLevel+D.y+.03,p.y+D.z); vec4 c4=viewMatrix*vec4(w,1.), o=projectionMatrix*c4; vZ=-c4.z; o.z-=.00012*o.w; gl_Position=o; }`;
const FOAM_F = `precision highp float; precision highp sampler2D; ` + SKY_GLSL + ` uniform sampler2D uNoise, uDepth; uniform vec2 uRes; uniform float uNear, uFar; varying vec2 vU; varying vec4 vS, vK; varying float vAge, vT, vZ; ${LIT}
void main(){ float r=length(vU); if(r>1.) discard; float z=uNear*uFar/(uFar-texture2D(uDepth,gl_FragCoord.xy/uRes).r*(uFar-uNear)); if(z<vZ-.02) discard; vec2 sd=vec2(fract(vS.z*7.31),fract(vS.z*3.17)), q=vU*vec2(vK.w,1.)*(.10+.05*vS.y)+sd; float n=texture2D(uNoise,q).r, m=texture2D(uNoise,q*3.1+.4).g, f=texture2D(uNoise,q*8.3+.8).b, lace=1.-abs(2.*texture2D(uNoise,q*2.1-.2).r-1.), a, w=n*.45+m*.33+f*.22;
 float rr=r+(n-.5)*.75+(m-.5)*.3; if(vK.x>.5){ float ring=exp(-pow((rr-.60)/mix(.15,.30,vAge),2.))*smoothstep(.25,.55,n*.6+m*.4), in_=smoothstep(.8,.1,rr)*mix(.85,.6,vAge); a=max(ring,in_); } else a=smoothstep(1.,.25,rr+.12);
 float th=mix(.34,.74,pow(vAge,.7)); a*=smoothstep(th,th+.24,w*.78+pow(lace,5.)*.34*smoothstep(.1,.5,vAge)+a*.16); a*=.9*smoothstep(0.,.12,vT)*(1.-smoothstep(.55,1.,vAge))*smoothstep(1.,.8,r); if(a<.01) discard; gl_FragColor=vec4(white(.55+.4*(m-.3)),min(a,.9)); }`;
export class Wet {
  /** n: drops, m: patches of foam that can be about at once. */
  constructor(life, n = 1500, m = 160) {
    const U = life.water.uniforms; this.T = { value: 0 }; this.run = { value: 0 }; this.floor = { value: -1e3 }; const pick = (...k) => Object.fromEntries(k.map(q => [q, U[q] ||= { value: null }])), com = { ...pick('uClouds', 'uSunDir', 'uSunCol', 'uZen', 'uHor', 'uGlow', 'uSunPow', 'uStars', 'uNoise', 'uDepth', 'uRes', 'uNear', 'uFar', 'uDisp', 'uPatch', 'uScroll', 'uLevel'), uT: this.T, uRun: this.run, uSea2: this.floor };
    const make = (g, cnt, vs, fs, b, o) => { const at = {}; for (const k of ['aA', b, 'aS']) { const a = at[k] = new THREE.InstancedBufferAttribute(new Float32Array(cnt * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } at.aA.array.fill(-1e6); g.instanceCount = cnt; const x = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: com, vertexShader: vs, fragmentShader: fs })); x.frustumCulled = false; x.visible = false; x.renderOrder = o; life.ghosts.add(x); return { x, at, n: cnt, i: 0, b, till: -1, lo: 1e9, hi: -1 }; };
    const quad = new THREE.InstancedBufferGeometry(); quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]); const k = 10, p = [], ix = [], sheet = new THREE.InstancedBufferGeometry(); for (let i = 0; i <= k; i++) for (let j = 0; j <= k; j++) { p.push(j / k * 2 - 1, i / k * 2 - 1, 0); if (i < k && j < k) { const a = i * (k + 1) + j; ix.push(a, a + 1, a + k + 1, a + 1, a + k + 2, a + k + 1); } } sheet.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sheet.setIndex(ix);
    this.D = make(quad, n, DROP_V, DROP_F, 'aV', 2.2); this.F = make(sheet, m, FOAM_V, FOAM_F, 'aK', .5);
  }
  put(G, a, b, s, end) { const i = G.i = (G.i + 1) % G.n, A = G.at; A.aA.array.set(a, i * 4); A[G.b].array.set(b, i * 4); A.aS.array.set(s, i * 4); G.lo = Math.min(G.lo, i); G.hi = Math.max(G.hi, i); G.till = Math.max(G.till, end); }
  /** A puff of water. Speeds are over the ground, the stream comes on top; wait: seconds before it appears. */
  drop(kind, x, y, z, vx, vy, vz, size, alpha, life, wait = 0) { const t = this.T.value + wait, w = Math.floor(this.run.value), f = this.run.value - w; this.put(this.D, [x + f, y, z, t], [vx, vy, vz, life], [size, kind, Math.random(), w + Math.min(.985, alpha)], t + life); }
  /** Foam on the water. ring: 1 for a spreading ring; from, to: radius; quick: how fast it spreads; long: drawn out along ang. */
  foam(x, z, from, to, life, { ring = 0, quick = 1.2, ang = Math.random() * 6.283, long = 1, wait = 0 } = {}) { const t = this.T.value + wait; this.put(this.F, [x, z, t, life], [ring, quick, ang, long], [from, to, Math.random(), this.run.value], t + life); }
  step(dt, E) { this.T.value += dt; this.run.value += E.flow * dt; this.floor.value = E.level - 2.5; if (this.run.value > 60000 || this.T.value > 20000) { this.run.value = this.T.value = 0; for (const G of [this.D, this.F]) { G.at.aA.array.fill(-1e6); G.lo = 0; G.hi = G.n - 1; G.till = -1; } } }
  view(under) { for (const G of [this.D, this.F]) { G.x.visible = !under && G.till > this.T.value; if (G.hi < 0) continue; for (const a of Object.values(G.at)) { a.clearUpdateRanges(); a.addUpdateRange(G.lo * 4, (G.hi - G.lo + 1) * 4); a.needsUpdate = true; } G.lo = 1e9; G.hi = -1; } }
  dispose() { for (const G of [this.D, this.F]) { G.x.removeFromParent(); G.x.geometry.dispose(); G.x.material.dispose(); } }
}
