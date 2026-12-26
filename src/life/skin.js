// How sea life is drawn: bending a body along its spine on the graphics card, and light in air and under water that matches the hull.
import * as THREE from '../../vendor/three.module.min.js';
import { SKY_GLSL } from '../sky.js';
import { WATER_GLSL } from '../water.js';
import { CAUSTIC_GLSL } from '../caustics.js';
import { OCEAN_GLSL, LIFE_GLSL } from '../ocean.js';

export const JOINTS = 20;                         // points along a spine
/** Places a rest-pose point on the living spine. uP: joint positions (metres, camera-independent), uQ: joint rotations. */
export const SPINE_GLSL = `uniform vec4 uP[${JOINTS}]; uniform vec4 uQ[${JOINTS}]; uniform float uLen;
vec4 gQ; vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void spine(float s, vec3 loc, inout vec3 n, out vec3 w){ float x=clamp(s,0.,1.)*${JOINTS - 1}.; int i=min(int(x),${JOINTS - 2}); float t=x-float(i); vec4 a=uP[max(i-1,0)], b=uP[i], c=uP[i+1], d=uP[min(i+2,${JOINTS - 1})]; vec4 p=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t), q=normalize(mix(uQ[i],uQ[i+1],smoothstep(0.,1.,t)*.35+t*.65)); w=p.xyz+qrot(q,loc*uLen*vec3(1.,p.w,p.w)); n=qrot(q,n); gQ=q; }`;

/** Light on a living surface. Needs LIFE_HEAD. uShade: 0 when the hull stands between the animal and the sun. */
export const LIFE_HEAD = `precision highp float; precision highp sampler2D; ` + SKY_GLSL + WATER_GLSL + CAUSTIC_GLSL + ` uniform sampler2D uNoise; uniform float uLevel, uTime, uShade, uSea, uBelow, uLap; uniform mat4 viewMatrix2;
float gSea=-1e9; float seaAt(vec3 W){ return gSea>-1e8?gSea:uSea; } // height of the wave the animal is in
vec3 lifeDeep(vec3 dir, float d){ float up=dir.y*.5+.5; return uScatter*(uAmb+uSunPow*.55*max(uSunDir.y,.12))*mix(.22,3.1,up*up*up)*(1.+1.5*pow(max(dot(dir,uSunDir)*.5+.5,0.),6.))*exp(-d*vec3(.09,.032,.027)); }
// alb: colour, rough: 0 mirror to 1 matt, sil: how much of a silver mirror the scales are, thin: light let through from behind, occ: shelter from the sky
vec3 lifeLight(vec3 W, vec3 N, vec3 V, vec3 alb, float rough, float sil, float thin, float occ){
 float d=seaAt(W)-W.y, wet=smoothstep(-.12,.18,d); vec3 air=vec3(0.), sea=vec3(0.);
 if(wet<1.){ if(uLap>0.){ float run=smoothstep(1.8,.05,-d), st=texture2D(uNoise,vec2((W.x+W.z)*.9,W.y*.1+uTime*.22)).a; rough*=1.-.5*run*(.35+.65*smoothstep(.35,.7,st)); alb*=1.-.22*run; } /* skin just out of the water is wet: darker, with a film that runs down it in streaks and shines; higher up it has drained and is dull */ float nl=dot(N,uSunDir), nv=max(dot(N,V),.12); vec3 sun=uSunCol*uSunPow*.318*uShade, dome=(uHor*.55+uZen*.45), low=uHor*.16+uScatter; vec3 a=alb*(sun*(max(nl,0.)+thin*.5*max(-nl,0.))+mix(low,dome,N.y*.5+.5)*occ*(1.+thin*.3));
  vec3 H=normalize(V+uSunDir); float al=rough*rough+.002, nh=max(dot(N,H),0.), D=al*al/(3.1416*pow(nh*nh*(al*al-1.)+1.,2.)), F=.03+.75*pow(1.-nv,5.)*(1.-rough*.7), fh=.03+.97*pow(1.-max(dot(V,H),0.),5.); vec3 R=reflect(-V,N); vec3 sk=R.y>-.05?skyColor(normalize(vec3(R.x,abs(R.y)+.01,R.z)),2.+rough*7.):low; sk=mix(low,sk,smoothstep(-.25,.12,R.y)); a+=sk*F*occ*(1.-.6*rough)+uSunCol*uSunPow*uShade*min(D,60.)*fh*.25/max(nv,.25)*max(nl,0.); a=mix(a,sk*alb*1.25+uSunCol*uSunPow*uShade*alb*min(D,8.)*.2*max(nl,0.),sil); air=a; }
 if(wet>0.){ float e=max(d,0.), dd=min(e,7.); vec3 L=normalize(vec3(uCaus.x,1.,uCaus.y)); float day=min(1.,(uHor.g+uZen.g)*1.15), nl=dot(N,L); vec2 g=W.xz+uCaus.xy*e; float c=1.; if(uCaus.w>.01) c=1.+(min(caustic(g,e,clamp(log2(max(length(dFdx(g)),length(dFdy(g)))/.02),0.,8.)),5.)-1.)*uCaus.w*exp(-e*.03);
  vec3 sun=uSunCol*uSunPow*.318*uShade*exp(-e*vec3(.045,.017,.014))*c, dome=vec3(.145,.37,.40)*mix(.6,1.,uBelow)*day*exp(-e*.013), low=vec3(.004,.022,.030)*day+lifeDeep(vec3(0.,-.3,0.),e)*1.1; float up=N.y*.5+.5;
  vec3 a=alb*(sun*(max(nl*.88+.12,0.)+thin*.7*max(-nl,0.))+mix(low,dome,up*up*(3.-2.*up))*occ*(1.+thin*.35)); 
  if(sil>.001){ vec3 R=reflect(-V,N), env=lifeDeep(R,e)*2.3+dome*smoothstep(-.2,1.,R.y)*.9; float gl=pow(max(dot(R,L),0.),mix(90.,14.,rough)); a=mix(a,env*(alb*.7+.3)+sun*gl*2.6,sil); }
  float rim=pow(1.-max(dot(N,V),0.),4.); a+=lifeDeep(reflect(-V,N),e)*rim*.35*occ; sea=a*exp(-dd*vec3(.10,.03,.027)); }
 vec3 c=mix(air,sea,wet); if(uLap>0.){ vec3 q=texture2D(uNoise,W.xz*vec2(.61,.9)+W.y*vec2(1.3,.5)+uTime*.03).rgb, t=texture2D(uNoise,W.xz*2.3+W.y*vec2(1.7,3.1)-uTime*.05).rgb; float o=d+uLap*(q.r-.5)*1.6, f=smoothstep(-uLap,-uLap*.1,o)*smoothstep(uLap*.9,uLap*.1,o); f*=smoothstep(.46,.68,q.g*.55+t.b*.45+.05*f); c=mix(c,(uHor*.5+uZen*.5)*.8+uSunCol*uSunPow*.13*max(uSunDir.y,.15)*4.,f*.55); } return c; } // broken water lapping at the skin
// tilts a normal by a height field given its value here (metres)
vec3 lifeBump(vec3 N, vec3 W, float h){ vec3 sx=dFdx(W), sy=dFdy(W), r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-g); }
vec2 lh(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
// sets of fine parallel scratches, as teeth leave them; k: cells per unit, few: share of cells marked, px: size of a pixel
float rake(vec2 p, float k, float few, float px){ vec2 g=p*k, i=floor(g), h=lh(i+k), j=lh(i+k*3.7); if(h.x>few) return 0.; vec2 f=fract(g)-.5-(j-.5)*.35; float a=(h.y-.5)*2.4, c=cos(a), s=sin(a), w=.010, x=px*k; f=vec2(c*f.x+s*f.y,c*f.y-s*f.x); f.y+=f.x*f.x*(j.x-.5)*.8; float n=floor(1.+j.y*3.9), y=f.y/.055+n*.5-.5, m=clamp(floor(y+.5),0.,n-1.); return smoothstep(w+x,max(w-x,0.),abs(y-m)*.055)*min(1.,2.*w/x+.15)*smoothstep(.34,.18,abs(f.x)+.05*m); }
float line(float d, float w){ float f=max(fwidth(d),1e-5); return smoothstep(w+f,w-f,abs(d)); } // a drawn line of half width w that stays smooth when small
`.replace(' uniform mat4 viewMatrix2;', '');

/** Uniforms every animal shares with the sea, by reference. */
export const sharedUniforms = water => { const U = water.uniforms, o = {}; for (const k of ['uClouds', 'uSunDir', 'uSunCol', 'uZen', 'uHor', 'uGlow', 'uSunPow', 'uStars', 'uScatter', 'uExt', 'uAmb', 'uCausA', 'uCausB', 'uCaus', 'uCausS', 'uNoise', 'uLevel', 'uTime', 'uBelow', 'uDisp', 'uPatch', 'uScroll']) o[k] = U[k] ||= { value: null }; for (const k of ['uAn', 'uAm']) o[k] = U[k] ||= { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }; o.uAnC = U.uAnC ||= { value: new THREE.Vector4() }; /* the water the animals themselves raise */ return o; };

/** Material for a body with a spine and up to eight fins.
 *  fins: [[x, y, z, spine place], ...] hinge points of the paired fins, right side; parts 2k+1 (right) and 2k+2 (left) turn about hinge k.
 *  vary, move, after: more vertex declarations, code before and after the spine is applied; extra: more uniforms.
 *  finMove: other code for turning a fin about its hinge (q: place from the hinge, n: normal, f: its four numbers, u: span, sd: side).
 *  skin: GLSL body filling alb, rough, sil, thin, occ, bump from vP (rest place), vB, vS (side). */
export function bodyMaterial(shared, { fins, skin, head = '', vary = '', move = '', after = '', extra = {}, side = THREE.FrontSide, finMove = '' }) {
  const n = Math.max(1, fins.length), glf = v => Number(v).toFixed(5);
  const vert = `precision highp float; precision highp sampler2D; attribute vec4 aB; ${OCEAN_GLSL} ${LIFE_GLSL} ${SPINE_GLSL} uniform float uLevel, uSea, uLap; varying float vSea; uniform vec4 uF[${n * 2}]; uniform vec4 uTip; varying vec3 vP, vW, vN, vR; varying vec4 vB; ${vary} const vec4 HG[${n}]=vec4[${n}](${(fins.length ? fins : [[0, 0, 0, 0]]).map(f => `vec4(${f.map(glf)})`)});
mat2 r2(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); } vec3 rod(vec3 v, vec3 k, float a){ float c=cos(a), s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
void main(){ vec3 p=position, n=normal; float s=aB.x; int part=int(aB.y+.5); vP=p; vR=normal; vB=aB; vec3 l=p+vec3(s,0.,0.);
 if(part>0&&part<=${fins.length * 2}){ int k=(part-1)/2; vec4 h=HG[k], f=uF[part-1]; float sd=part%2==1?1.:-1.; s=h.w; vec3 q=p-vec3(h.x,h.y,h.z*sd); float u=aB.z; ${finMove || `float fl=(f.x+f.w*u*u)*sd, blend=smoothstep(0.,.18,u); q.xy=r2(-f.y*blend)*q.xy; n.xy=r2(-f.y*blend)*n.xy; q.xz=r2(f.z*sd*blend)*q.xz; n.xz=r2(f.z*sd*blend)*n.xz; q.zy=r2(fl*blend)*q.zy; n.zy=r2(fl*blend)*n.zy;`} l=q+vec3(h.x+s,h.y,h.z*sd); }
 else if(part>=20&&part<30){ int m=part-20; float b=m==0?uTip.x:m==1?uTip.y:uTip.z; if(m==2) l.y+=b*aB.z*aB.z*(.3+.7*aB.w); else l.z+=b*aB.z*aB.z*(.3+.7*aB.w); }
 ${move} vec3 w; spine(s,l,n,w); vW=w; vN=n; vSea=uLap>0.?uLevel+oceanHeight(w.xz)+lifeUp(w.xz):uSea; ${after} gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
  const frag = LIFE_HEAD + ` varying float vSea; varying vec3 vP, vW, vN, vR; varying vec4 vB; uniform float uLen; uniform vec4 uVar; ${vary.replace(/attribute[^;]*;|uniform[^;]*;/g, '')} ${head}
void main(){ gSea=vSea; vec3 V=normalize(cameraPosition-vW), N=normalize(vN)*(gl_FrontFacing?1.:-1.), P=vP, alb=vec3(.4); float px=max(length(fwidth(vP)),1e-6), rough=.45, sil=0., thin=0., occ=1., bump=0., part=floor(vB.y+.5); 
${skin}
 if(bump!=0.) N=lifeBump(N,vW,bump*uLen); gl_FragColor=vec4(max(lifeLight(vW,N,V,alb,rough,sil,thin,occ),0.),1.); }`;
  const uniforms = { ...shared, ...extra, uP: { value: null }, uQ: { value: null }, uF: { value: null }, uLen: { value: 1 }, uTip: { value: new THREE.Vector4() }, uShade: { value: 1 }, uSea: { value: 0 }, uLap: { value: 0 }, uVar: { value: new THREE.Vector4() } };
  return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, side });
}
/** A further animal of the same kind: same program, own pose. */
export function copyMaterial(m) { const c = new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest, blending: m.blending }); c.uniforms = { ...m.uniforms }; for (const k of ['uP', 'uQ', 'uF', 'uLen', 'uShade', 'uSea', 'uLap']) c.uniforms[k] = { value: m.uniforms[k]?.value }; for (const k of ['uTip', 'uVar']) if (m.uniforms[k]) c.uniforms[k] = { value: m.uniforms[k].value.clone() }; return c; }
