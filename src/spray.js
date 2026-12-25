// Water thrown into the air. Three kinds: torn sheets that break up as they fly, showers of drops drawn out along their path, and mist that hangs.
import * as THREE from '../vendor/three.module.min.js';
import { SKY_GLSL } from './sky.js';

export const SHEET = 0, DROPS = 1, MIST = 2;
const VERT = `attribute vec4 aP, aV, aS; varying vec2 vU; varying vec4 vS; varying float vZ, vAge; varying vec2 vUp;
void main(){ vec4 c=viewMatrix*vec4(aP.xyz,1.); vec3 v=mat3(viewMatrix)*aV.xyz; float sp=length(v.xy); vec2 along=sp>.05?v.xy/sp:vec2(0.,1.), q=position.xy; float a=aS.y*6.283; if(aS.x<.5){ float t=(aS.y-.5)*1.2; along=normalize(mix(vec2(sin(a),cos(a)),along,.55)+vec2(t,0.)*.3); } else if(aS.x>1.5) along=vec2(sin(a),cos(a));
 vec2 across=vec2(along.y,-along.x); float st=aS.x<.5?1.+min(sp*.07,.8):aS.x<1.5?1.+min(sp*.12,1.4):1.; c.xy+=(across*q.x+along*q.y*st)*aP.w; vU=q; vS=aS; vAge=aV.w; vZ=-c.z; vUp=vec2(across.y,along.y); gl_Position=aS.z<=0.?vec4(2.,2.,2.,1.):projectionMatrix*c; }`;
const FRAG = `precision highp float; precision highp sampler2D; ` + SKY_GLSL + ` uniform sampler2D uFoamPat, uDepth, uNoise; uniform vec2 uRes; uniform float uNear, uFar; varying vec2 vU; varying vec4 vS; varying float vZ, vAge; varying vec2 vUp;
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)))+vS.y*91.)*43758.5453); }
void main(){ float r=length(vU), a, lit=.5+.5*dot(vU,vUp); if(r>1.) discard;
 if(vS.x<.5){ vec2 u=vU*vec2(.16,.105)+vec2(vS.y*7.3,vS.y*3.1); vec4 t=texture2D(uFoamPat,u), t2=texture2D(uFoamPat,u*3.3+.4), t3=texture2D(uFoamPat,u*7.1+.7); float n=t.b*.3+t.r*.14+t2.b*.16+t2.r*.14+t3.r*.14+t3.g*.12, th=mix(.2,.56,pow(vAge,.7))+r*r*.36; a=smoothstep(th,th+mix(.3,.16,vAge),n)*mix(.8,.55,vAge)*(1.-smoothstep(.55,1.,vAge)); lit=lit*.55+smoothstep(.2,.7,t2.b*.5+t3.r*.3+t.b*.3)*.5; }
 else if(vS.x<1.5){ a=0.; for(int k=0;k<2;k++){ float n=k==0?9.:16.; vec2 g=(vU*.5+.5)*n+float(k)*3.7, i=floor(g), f=g-i, h=h2(i+float(k)*17.); float R=mix(.06,.24,h.x*h.x*h.x)*(1.-.35*vAge), keep=step(.5+r*.45,fract(h.x*7.3+h.y*3.1)); vec2 d=(f-.25-h*.5)*vec2(1.,.5); a=max(a,keep*smoothstep(R,R*.3,length(d))); } a*=.8; a*=1.-smoothstep(.7,1.,vAge); lit=.85; }
 else { float n=texture2D(uNoise,vU*.13+vS.y*5.).r*.6+texture2D(uNoise,vU*.34-vS.y*3.).g*.5; a=pow(max(0.,1.-r),1.4)*smoothstep(.25,.85,n)*sin(3.1416*sqrt(vAge)); lit=.7; }
 a*=vS.z; float z=uNear*uFar/(uFar-texture2D(uDepth,gl_FragCoord.xy/uRes).r*(uFar-uNear)); a*=clamp((z-vZ)*(vS.x>1.5?1.2:5.),0.,1.)*smoothstep(.25,.9,vZ); if(a<.006) discard;
 vec3 view=normalize(vec3(0.)); vec3 c=(uHor*.5+uZen*.5)*(.42+.5*lit)+uSunCol*uSunPow*(.03+.2*lit*lit*max(uSunDir.y,.15)); gl_FragColor=vec4(c,min(a,.97)); }`;

export class Spray {
  constructor(uniforms, n = 2600) {
    this.n = n; this.i = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = at('aP'); this.V = at('aV'); this.S = at('aS'); this.life = new Float32Array(n); this.floor = new Float32Array(n); this.grow = new Float32Array(n);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms, vertexShader: VERT, fragmentShader: FRAG.replace(' vec3 view=normalize(vec3(0.));', '') })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
  emit(kind, x, y, z, vx, vy, vz, size, alpha, life, floor = -1e9) { const i = this.i = (this.i + 1) % this.n, j = i * 4; this.P.array.set([x, y, z, size], j); this.V.array.set([vx, vy, vz, 0], j); this.S.array.set([kind, Math.random(), alpha, 0], j); this.life[i] = life; this.floor[i] = floor; this.grow[i] = kind === MIST ? 1.1 : kind === SHEET ? .75 : .5; }
  /** sea: { st, n, L, c, s, at(x, z) }, c and s the cosine and sine of the boat's heading: the sea's height at the hull stations (wake.js meet) and elsewhere; what falls below it is gone. Along the hull every frame, the rest in turns, a quarter a frame. */
  step(dt, sea) {
    const P = this.P.array, V = this.V.array, S = this.S.array, turn = this.turn = ((this.turn || 0) + 1) & 3;
    for (let i = 0, j = 0; i < this.n; i++, j += 4) { if (S[j + 2] <= 0) continue; const k = S[j], drag = k === MIST ? 1.5 : k === SHEET ? .55 : .16, q = 1 - Math.min(.9, drag * dt); V[j + 3] += dt / this.life[i]; V[j + 1] -= (k === MIST ? .7 : 9.3) * dt; V[j] *= k === MIST ? 1 - .3 * dt : q; V[j + 1] *= q; V[j + 2] *= q; P[j] += V[j] * dt; P[j + 1] += V[j + 1] * dt; P[j + 2] += V[j + 2] * dt; P[j + 3] *= 1 + this.grow[i] * dt; if (V[j + 3] >= 1 || (P[j + 1] < this.floor[i] && V[j + 1] < 0)) S[j + 2] = 0; else if (sea) { const bx = P[j] * sea.c - P[j + 2] * sea.s, bz = P[j] * sea.s + P[j + 2] * sea.c, /* in the boat's axes */ s = sea.st && Math.abs(bz) < 6 ? Math.floor((bx / sea.L + .5) * sea.n) : -1, m = k === SHEET ? .3 : .1; if (s >= 0 && s < sea.n) { if (P[j + 1] < sea.st[s + (bz < 0 ? sea.n : 0)].wy - m) S[j + 2] = 0; } else if ((i & 3) === turn && P[j + 1] < sea.top && P[j + 1] < sea.at(P[j], P[j + 2]) - m) S[j + 2] = 0; } }
    this.P.needsUpdate = this.V.needsUpdate = this.S.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
