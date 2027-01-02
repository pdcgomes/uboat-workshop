// What every shader of the bench shares: the sea's height at a place, the hull's side and the world a mirrored or bent ray meets. Sky, sea and water colour are the boat's own (src/sky.js, src/ocean.js, src/water.js).
import { SKY_GLSL } from '../../src/sky.js';
import { WATER_GLSL } from '../../src/water.js';
export const SPAN = 6, CELLS = 256; // the small square of water by the foot of the stream: metres, cells
export const HEAD = 'precision highp float; precision highp int; precision highp sampler2D;\n';
export const SEA = `uniform sampler2D uDisp[3], uH; uniform vec3 uPatch; uniform vec2 uScroll; uniform float uT;
vec2 inBox(vec2 p){ return vec2(p.x/${SPAN}.+.5,p.y/${SPAN}.); }
float edge(vec2 t){ return smoothstep(0.,.08,t.x)*smoothstep(1.,.92,t.x)*smoothstep(1.,.92,t.y)*step(0.,t.y+.02); }
float swell(vec2 p){ vec2 q=p+uScroll; return textureLod(uDisp[0],q/uPatch.x,0.).y+textureLod(uDisp[1],q/uPatch.y,0.).y+textureLod(uDisp[2],q/uPatch.z,1.).y; }
/* the hollow the stream presses in, with its raised rim. uPitF: foot, radius, depth */
uniform vec4 uPitF; float pit(vec2 p){ vec2 e=(p-uPitF.xy)/uPitF.z; float r=dot(e,e); return r>9.?0.:uPitF.w*(1.5*r-1.)*exp(-r*1.15); }
float eta(vec2 p){ vec2 t=inBox(p); return swell(p)+textureLod(uH,t,0.).x*edge(t)+pit(p); }
`;
export const WORLD = SKY_GLSL + WATER_GLSL + `uniform sampler2D uNoise; uniform float uLip, uWetness, uWide, uLevel; uniform vec3 uEye;
vec3 day(float dep){ return exp(-uExt*max(dep,0.)*1.25); }
vec3 white(float lit){ return (uHor*.5+uZen*.5)*(.35+.5*lit)+uSunCol*uSunPow*(.03+.2*lit*lit*max(uSunDir.y,.15)); }
/* the hull's side: the plane z = 0. Grey above, dark below, wet where the swell and the drain reach; the slot the water comes from */
vec3 wallCol(vec3 p, float lod){ vec4 a=textureLod(uNoise,p.xy*.13,lod-2.), b=textureLod(uNoise,p.xy*.71+.3,lod), c=textureLod(uNoise,vec2(p.x*.9,p.y*.10)+.6,lod); float y=p.y-uLevel, up=smoothstep(-.02,.03,p.y+.14+(a.r-.5)*.2);
 vec3 k=mix(vec3(.040,.036,.034),vec3(.128,.15,.163),up); k*=.72+.5*a.r+.25*(b.g-.5); float rust=smoothstep(.60,.78,b.r*.5+c.a*.55)*up; k=mix(k,vec3(.13,.062,.03),rust*.55); k=mix(k,vec3(.03,.042,.02),(1.-up)*smoothstep(.35,.7,b.r*.6+a.g*.4)*.8);
 float seam=exp(-pow(abs(fract(p.y/1.28+.37)-.5)*1.28/.012,2.)); k*=1.-.25*seam; float s=uLip-p.y, drain=smoothstep(-.02,.04,s)*smoothstep(.56,.36,abs(p.x)+(c.a-.5)*.3)*(.75+.25*smoothstep(.35,.6,c.a))*uWetness, wet=max(smoothstep(.55,.05,y+(a.g-.5)*.3),drain);
 vec2 q=abs(p.xy-vec2(0.,uLip+.065))-vec2(.44,.045); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.02; float hole=smoothstep(.004,-.004,d);
 vec3 n=normalize(vec3((b.r-.5)*.12,(a.g-.5)*.1,1.)); vec3 lit=(uHor*.55+uZen*.45)*.62+uSunCol*uSunPow*max(dot(n,uSunDir),0.)*.30; vec3 o=k*mix(1.,.55,wet)*lit; vec3 r=reflect(normalize(p-uEye),normalize(n+vec3(0.,(c.a-.5)*.25,0.))); o+=wet*skyColor(r,4.)*(.03+.3*pow(clamp(1.-r.z,0.,1.),4.)); o*=mix(.45,1.,smoothstep(0.,.035,d)); return mix(o,vec3(.004,.006,.007)+vec3(.03,.035,.037)*smoothstep(.03,.0,p.y-uLip-.005),hole); }
vec3 seaFar(vec3 d){ float f=.02+.98*pow(1.-clamp(abs(d.y)+.12,0.,1.),5.); return mix(uScatter*(uAmb+uSunPow*.55*uSunDir.y)*.55,skyColor(vec3(d.x,abs(d.y)+.12,d.z),4.),f); }
/* what a ray meets in the air */
vec3 world(vec3 o, vec3 d, float lod){ if(d.z<-1e-3){ float t=-o.z/d.z; vec3 p=o+d*t; if(p.y<3.9&&p.y>-.3) return wallCol(p,lod+1.); } return d.y<0.?seaFar(d):skyColor(d,lod); }
`;
/* the eye in the air sees what lies under water nearer the surface than it is; the eye under water sees what stands over it higher. Both are worked out for a level surface at uLevel */
export const SHIFT = `uniform float uLook;
vec3 sunk(vec3 P, float dep, out float path){ vec3 E=cameraPosition; float H=max(E.y-uLevel,.02), l=max(length(P.xz-E.xz),1e-4), x=l*H/(H+dep); for(int i=0;i<5;i++){ float s=x/sqrt(x*x+H*H)/1.333; x=mix(x,max(l-dep*s/sqrt(1.-s*s),l*.02),.6); } path=sqrt((l-x)*(l-x)+dep*dep); return vec3(P.x,uLevel-(l-x)*H/max(x,1e-4),P.z); }
vec3 raised(vec3 P, float h, out float path){ vec3 E=cameraPosition; float H=max(uLevel-E.y,.02), l=max(length(P.xz-E.xz),1e-4), a=0., b=min(l,H*1.133); for(int i=0;i<9;i++){ float x=.5*(a+b), s=min(1.333*x/sqrt(x*x+H*H),.9999); if(x+h*s/sqrt(1.-s*s)<l) a=x; else b=x; } float x=max(.5*(a+b),1e-3); path=sqrt(x*x+H*H); return vec3(P.x,uLevel+(l-x)*H/x,P.z); }
`;
