// Drawing a breath. Big bubbles: one formula for the distance to all neighbouring surfaces, walked along the ray, so that two that join or part do it by a neck.
// Small ones: each a flat spheroid worked out in its own little square: reflected, and refracted twice, exactly. Froth lights froth through the share of air on the grid.
import * as T from '../../vendor/three.module.min.js';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { SEA as SEA0 } from './view.js';
import { NL, NP, NSUB, VL } from './breath.js';
import { TOP, LIGHT, SEEM } from './seatop.js';
import { FN, FT, ND } from './surface.js';
const SEA = SEA0.replace('float g=smoothstep(.10,.55,wav(q*17.+3.));', 'float g=smoothstep(-.35,1.05,wav(q*17.+3.));').replace('2.6*g*pow(s,22.)', '1.3*g*pow(s,22.)'); // softer flashes in the window: hard ones look like white rags when so much of it is in the picture
const { sqrt, min, max, tan, atan, sin, cos, PI, hypot, abs, exp } = Math;

// the shape without its waves, in units of the half width: used here to find the half width that holds the air
function body(q, y, E, c, e) { const k0 = hypot(q, y / E), k1 = hypot(q, y / E / E) || 1e-6, d1 = k0 * (k0 - 1) / k1, th = 2 * atan((2 * max(E, .12) - e) / (1 - e)), r0 = (1 - e) / sin(th), h = r0 * cos(th), Rt = r0 + e, y1 = y + h + .5 * (Rt - h) - .1, H = .10 + .16 * E, u = min(max((y1 - h + e) / (e + .16 + 2 * H), 0), 1), yy = y1 - (1 - u * u * (3 - 2 * u)) * H * max(1 - q * q, 0) /* the hollow of its base */, w = r0 * sin(th), s = max((h - r0) * q * q + w * w * (h + r0 - 2 * yy), h * q - w * yy), d2 = (s < 0 ? hypot(q, yy) - r0 : q < w ? h - yy : hypot(q - w, yy - h)) - e; return d1 + (d2 - d1) * c; }
const WE = 12, WC = 6, WF = new Float32Array(WE * WC); for (let i = 0; i < WE; i++) for (let j = 0; j < WC; j++) { const E = .16 + 1.24 * i / (WE - 1), c = j / (WC - 1); let V = 0; const n = 60, H = 2.6; for (let a = 0; a < n; a++) for (let b = 0; b < 2 * n; b++) { const q = (a + .5) / n * 1.3, y = ((b + .5) / n - 1) * H / 1.6; if (body(q, y, E, c, .07) < 0) V += 2 * PI * q * 1.3 / n * H / 1.6 / n; } WF[i * WC + j] = (V / (4 / 3 * PI)) ** (-1 / 3); }
const wf = (E, c) => { const x = min(max((E - .16) / 1.24, 0), .9999) * (WE - 1), y = min(max(c, 0), .9999) * (WC - 1), i = x | 0, j = y | 0, a = x - i, b = y - j; return (WF[i * WC + j] * (1 - a) + WF[(i + 1) * WC + j] * a) * (1 - b) + (WF[i * WC + j + 1] * (1 - a) + WF[(i + 1) * WC + j + 1] * a) * b; };

const COMMON = /* glsl */`
precision highp sampler3D; uniform sampler3D tFog; uniform float uFr;
/* the finest air as an evenly lit veil: how much it stands in the way for a metre (1/m), as it was a step ago and is now */
float fogAt(vec3 g){ vec2 a=textureLod(tFog,g,0.).rg; return mix(a.y,a.x,uFr); }
/* the same air as single flecks: what one of them has to stand for (m2) */
float fleckAt(vec3 g){ vec2 a=textureLod(tFog,g,0.).ba; return mix(a.y,a.x,uFr); }
float n3(vec3 p){ vec3 i=floor(p), f=p-i; f=f*f*(3.-2.*f); vec4 h=dot(i,vec3(1.,57.,113.))+vec4(0.,57.,113.,170.); vec4 a=fract(sin(h)*43758.5453), b=fract(sin(h+1.)*43758.5453), m=mix(a,b,f.x); return mix(mix(m.x,m.y,f.y),mix(m.z,m.w,f.y),f.z); }
/* light of it toward the eye: little when seen from the side, more when looking up into where the light comes from */
vec3 fogJ(float up, float lit){ return mix(vec3(.06,.52,.98),vec3(.20,.66,.86),smoothstep(.1,.6,up))*(VEIL*(1.+VUP*smoothstep(.02,.62,up)))*lit; }
uniform sampler3D tAir; uniform vec4 uBox; uniform float uHaze,uEy,uLow,uLk; /* uLk: 1 when one looks up into the light. Froth passes light on mostly forwards: against the light it is a bright body, from the side one sees its single bubbles */
const float N=1.34;
float fres(float ci, float n){ float s2=n*n*(1.-ci*ci); if(s2>=1.) return 1.; float ct=sqrt(1.-s2); float a=(n*ci-ct)/(n*ci+ct), b=(ci-n*ct)/(ci+n*ct); return .5*(a*a+b*b); }
/* place -> cell of the uneven grid */
float ax(float x){ float a=abs(x), n=a<uBox.x ? a/uBox.x*float(NCO) : float(NCO)+log(1.+(a-uBox.x)*uBox.y)*uBox.z; return .5+sign(x)*n/float(NXG); }
uniform float uLag; /* the grid knows the air as it was a moment ago; it has risen since */ vec3 cell(vec3 p){ return vec3(ax(p.x),ax(p.z),(p.y-uLag-uBox.w)/(float(NYG)*.05)); }
vec2 airAt(vec3 p){ vec3 q=cell(p); if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return vec2(0.,1.); return textureLod(tAir,q,0.).rg; }
/* froth: light that came from above, scattered many times, comes out pale and loses little */
vec3 froth(float lit){ return vec3(.24*lit,.86*(.6+.4*lit),1.22)*lit; }
/* the cloud as a big one mirrors and bends it: a dim blue glow and in it single flecks, one to a cell that travels with the cloud, as many as there is air */
vec3 h3(vec3 c){ c=fract(c*vec3(.1031,.1030,.0973)); c+=dot(c,c.yxz+33.33); return fract((c.xxy+c.yxx)*c.zyx); }
float bead(vec3 P, vec3 d, float h, float a){ vec3 q=P/h, c=floor(q), r=h3(c+17.); vec3 o=c+.25+.5*r-q; float l=length(cross(o,d)), s=.07+.16*r.x*r.y; vec3 g=abs(q-c-.5); return smoothstep(s,s*.45,l)*smoothstep(r.z,r.z+.2,a)*smoothstep(.5,.36,max(g.x,max(g.y,g.z)))*(.35+.65*r.y); } /* nothing starts or stops at once: faded with the air and at the walls of the cell */
vec4 veil(vec3 o, vec3 d, float t0, float t1, float n, float j){ float s=(t1-t0)/n, T=1.; vec3 c=vec3(0.); for(float i=0.;i<n;i+=1.){ float t=t0+s*(i+j); vec3 q=o+d*t, g=cell(q); float f=fogAt(g)*mix(HAZE,.9,uLk)*mix(.3,1.,smoothstep(.4,2.6,t)); /* from near one sees the bubbles themselves, not their haze */ if(f>.002){ vec3 e=vec3(q.x,q.y-uEy,q.z); float w=n3(e*27.+3.)*.6+n3(e*61.)*.4; w=smoothstep(.22,.78,w); float k=exp(-f*s*(.06+2.*w*w+.5*w)); float lt=textureLod(tAir,g,0.).g, lp=.4+.6*lt; /* packed froth: light goes from bubble to bubble many times and comes out white */ c+=T*(1.-k)*mix(fogJ(d.y,lt),vec3(.15*lp,.72*(.6+.4*lp),1.02)*lp*PACK,smoothstep(2.2,11.,f)); T*=k; } } return vec4(c,T); }
vec4 cloud(vec3 p, vec3 d){ float t=0., s=.035; vec3 c=vec3(0.); float T=1., up=mix(1.,.5,smoothstep(.15,.9,d.y)); vec3 E=vec3(0.,uEy,0.); for(int i=0;i<5;i++){ if(uLow>.5&&i>2) break; t+=s*.5; vec3 q=p+d*t; vec2 a=airAt(q); t+=s*.5; if(i<3){ float g=exp(-fogAt(cell(q))*s*1.7); c+=T*(1.-g)*fogJ(d.y,a.y); T*=g; } float x=a.x*22.*s, k=exp(-x), h=.55*s, b=0.; if(a.x>.02){ b=bead(q-E,d,h,min(x*2.2+.25,1.)); b=max(b,bead(q-E+d*h+h*.37,d,h,min(x*2.2+.25,1.))); } vec3 f=froth(a.y)*up; c+=T*((1.-k)*f*vec3(.10,.22,.28)+b*2.2*f); T*=k*(1.-.8*b); s*=1.7; } return vec4(c,T); }
/* the sea without its fine ripples, for the small ones */
vec3 seaL(vec3 d){ float y=d.y; vec3 c=mix(vec3(.0009,.010,.022),vec3(.0022,.030,.066),smoothstep(-1.,-.45,y)); c=mix(c,vec3(.0048,.062,.140),smoothstep(-.60,.02,y)); c=mix(c,vec3(.014,.165,.350),smoothstep(-.12,.42,y)); c=mix(c,vec3(.045,.285,.500),smoothstep(.28,.66,y)); c=mix(c,vec3(.120,.500,.760),smoothstep(.60,.74,y)); float s=max(dot(d,uSun),0.); return c+(vec3(.10,.46,.60)*pow(s,10.)*.55+vec3(.62,1.,1.05)*(2.*pow(s,22.)+8.*pow(s,200.)))*smoothstep(.45,.75,y); }
/* the light a bubble bends and mirrors. The picture behind shows the window of the sky toned down; the light itself is far brighter in the window and, just outside it, the surface mirrors the deep */
float gW=1.; /* looking up into the bright, the picture is toned for it (as a camera does), so the window is not brighter in a bubble than behind it */
void tone(vec3 V){ gW=1.-.45*smoothstep(.12,.55,V.y); }
vec3 lit(vec3 c, float y){ float w=smoothstep(.60,.70,y); return c*mix(1.,.62,smoothstep(.10,.50,y))*(1.+2.4*w*gW)+vec3(-.02,.05,.10)*w*gW; }
vec3 seaB(vec3 d){ return lit(seaL(d),d.y); }
/* froth seen in a bubble is made of flecks too: here and there bright, mostly dim; mean about 1 */
vec3 fleck(vec3 d, float s){ float a=sin(d.x*7.+s)*sin(d.y*11.+s*1.7)+sin(d.z*8.-s*2.3+d.y*3.)*.6; float b=smoothstep(.45,1.25,a); return vec3(.05,.17,.22)+3.4*b; }
/* light that the few metres between throw in: never as bright as the window itself, or black turns to grey when looking up */ vec3 airl(vec3 d){ return seaL(vec3(d.x,min(d.y,.22),d.z)); }
vec3 hazed(vec3 c, vec3 p){ vec3 d=p-cameraPosition; float l=length(d); return mix(airl(d/l),c,exp(-l*uHaze)); }
`;
const PV = /* glsl */`
attribute vec4 iA,iB,iC; attribute vec3 iV; attribute float iF; uniform sampler2D tVl; varying vec4 vG; varying vec3 vT; uniform float uSoft; attribute float idx; uniform float uT,uPx,uSub; uniform vec3 uSun0; varying vec4 vN; varying vec3 vP; varying vec4 vS; varying vec3 vK; varying vec2 vL; varying float vQ; uniform vec3 uRt,uUp;
${COMMON.replace(/\/\* the sea without[\s\S]*$/, '')}
//TOPV
float h1(float a){ return fract(sin(a*127.1+iC.y*311.7)*43758.5453); }
vec3 off(float i){ float a=h1(i+.13)*6.2831, z=h1(i+7.7)*2.-1., r=pow(h1(i+3.1),.4); float w=.7+1.6*h1(i+9.4); vec3 o=r*vec3(sqrt(1.-z*z)*cos(a),z,sqrt(1.-z*z)*sin(a)); return o+.28*vec3(sin(uT*w+a),sin(uT*w*.83+a*2.3),cos(uT*w*1.1+a*1.7)); }
void main(){
  float n=iB.x, n0=iB.z, e=iC.x*iC.x*(3.-2.*iC.x), k=idx; float g1=clamp(n-k,0.,1.), g0=clamp(n0-k,0.,1.); float d=iA.w, d0=iB.w;
  float D=mix(d0*g0, d*pow(g1,.333), e); vec3 o=off(k); if(n0>.5&&g0<.5){ o=mix(off(mod(k,max(floor(n0),1.))),o,e); }
  float hs=h1(k+5.5); D*=iC.w*(.55+.75*h1(k+6.6))*1.028; /* spread of sizes inside a parcel, its air kept on the whole */ vec3 p=iA.xyz+o*iB.y*vec3(1.,AF,1.);
  /* path from side to side, 1.9 to 16 mm; amplitude about half a width: own estimate as in step 1 */
  float ph=uT*(19.+18.*hs)+hs*60., am=smoothstep(.0017,.0026,D)*(1.-.6*smoothstep(.008,.016,D))*AF, h2=h1(k+2.2)*6.2831; vec2 dir=vec2(cos(h2),sin(h2)); p.xz+=dir*sin(ph)*am*.42*D;
  float md=smoothstep(.0028,.006,D)*AF, w3=uT*(2.6+3.4*h1(k+3.7))+hs*37.; /* those of 4 to 16 mm also turn over slowly, in the eddies of the crowd (pace and reach: own estimate) */ float tl=am*.5*cos(ph)+.25*(h1(k+8.8)-.5); vec2 td=dir*tl+md*TILT*vec2(sin(w3),sin(w3*.77+h2)); vec3 nn=normalize(vec3(-td.x,1.,-td.y));
  /* the sea surface gathers the sun in moving bands, several times the mean for a moment: what turns the right way then flashes. Few at a time, about one a second for each */ vQ=(.45+.7*md)*(1.-.75*smoothstep(.005,.012,D))*pow(.5+.5*sin(w3*1.13+h2*3.),5.)*(.4+.6*h1(k+5.9)); float E=iC.z*mix(1.,.62+.42*h1(k+1.7),smoothstep(.0025,.005,D))+(.03*smoothstep(.0025,.0035,D)+.06*smoothstep(.008,.013,D))*sin(ph*2.+hs*9.)*am; /* no wobble under 2.5 mm, a few per cent to 8 mm; lying in the shear of a crowd some are flatter than alone: spread guessed */
  E=mix(.94,E,AF); vN=vec4(nn,E); float a=.5*D*pow(E,-.3333); p=CAPPED(p,D); vP=SEEM(p); float vis=HID(p.xz,.8);
#ifdef MIRROR
  vP=mirr(p,vis); if(vis<.01) D=0.;
#endif
  vec4 v=viewMatrix*vec4(vP,1.); gl_Position=projectionMatrix*v; float dist=max(-v.z,.01), px=a*uPx/dist; float sz=max(px,.62); vS=vec4(sz+.8,sz,min(1.,px*px/.3844)*vis,a);
  /* way moved on the picture while the shutter is open (half of it, in points), and softness: the water between and the lens */ vec2 st=vec2(dot(iV,uRt),dot(iV,uUp))*.5*uPx/dist; float sl=length(st); if(sl>14.) { st*=14./sl; sl=14.; } if(sl<.3||uLow>.5) { st=vec2(0.); sl=0.; } vS.x+=sl; vT=vec3(st/sz,1.+uSoft*(.18+.2*dist)*(.3+1.4*h1(k+4.1)));
  vec4 cp=gl_Position; vG=texture2D(tVl,cp.xy/cp.w*.5+.5); vG.rgb*=vG.rgb*2.; vS.x+=.5*(vT.z-1.);
  gl_PointSize=2.*vS.x; if(D<1e-5||k>=uSub) { gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; }
  vK=vec3(.20*AF*smoothstep(.0025,.008,D),uT*(3.+4.*hs)+hs*40.,uT*(4.+3.*h1(k+4.4))); vec2 air=airAt(p); vL=vec2(1.-exp(-max(air.x*22.-2.,0.)*.19),air.y);
}`;
const PF = /* glsl */`
varying vec4 vN; varying vec3 vP; varying vec4 vS; varying vec3 vK; varying vec2 vL; varying float vQ; varying vec4 vG; varying vec3 vT; uniform vec3 uRt,uUp; uniform float uTap; ${SEA} ${COMMON}
//TOPF

vec3 V,n,rt,up,J,sky; float E,m,vn,occ,sd;
/* the sun broken by the waves above: a wide patch of flashes about its place */ vec3 spark(vec3 d){ return vec3(.52,.98,1.06)*vQ*(SPK*(1.+1.4*smoothstep(.1,.5,V.y))*smoothstep(.62,.92,dot(d,uSun))); }
/* one ray: light that comes on top (rgb, times what it covers), share of the view it takes away (a) */
vec4 ray(vec2 q, float px){
  float an=atan(q.y,q.x), lob=vK.x*(sin(an*2.+vK.y)*.6+sin(an*3.-vK.y*1.7+vK.z)*.5); q/=1.+lob; q.y+=vK.x*.8*sin(vK.y*.31+sd*40.)*(q.x*q.x-.35); /* bent flake; the bend turns slowly */ vec3 o=rt*q.x+up*q.y; float on=dot(o,n), A=1.+m*vn*vn, B=dot(o,V)+m*on*vn, C=dot(o,o)+m*on*on-1., disc=B*B-A*C;
  float cov=clamp(.5-(.5*C-.5*B*B/A)*px/vT.z/sqrt(1.+m*(on*on)/max(dot(o,o),.01)*(1.+m)),0.,1.); if(cov<.01) return vec4(0.); float s=(-B-sqrt(max(disc,0.)))/A; vec3 p=o+V*s, nr=normalize(p+m*dot(p,n)*n); nr=normalize(nr+vK.x*1.3*vec3(sin(p.z*4.1+vK.y),.4*sin(p.x*5.+vK.z),sin(p.x*3.7-vK.y*1.3))); float ci=max(-dot(V,nr),.02);
  float F=fres(ci,N); vec3 r=reflect(V,nr);
  vec3 c=(mix(seaB(r)*sky,J*fleck(r,sd),occ*(1.-.7*smoothstep(.35,.75,r.y)))+spark(r))*F; float thru=0.;
  if(F<.999){ vec3 t=refract(V,nr,N); float tn=dot(t,n), l=-2.*(dot(p,t)+m*dot(p,n)*tn)/(1.+m*tn*tn); vec3 p2=p+t*l, n2=normalize(p2+m*dot(p2,n)*n); vec3 x=refract(t,-n2,1./N), y=reflect(t,-n2); float F2=fres(max(dot(t,n2),.02),1./N), w=smoothstep(.80,.97,dot(x,V));
    /* hardly bent: what is drawn already behind it is what one sees through it */ thru=(1.-F)*(1.-F2)*w; c+=(1.-F)*((1.-F2)*(1.-w)*(mix(seaB(x)*sky,J*fleck(x,sd),occ*(1.-.7*smoothstep(.35,.75,x.y)))+spark(x))+F2*seaB(y)*sky); }
  return vec4(c,1.-thru)*cov; }
void main(){ DRY
  vec2 q=(gl_PointCoord*2.-1.)*vS.x/vS.y; q.y=-q.y; float sk=length(vT.xy); { vec2 e=q; if(sk>0.){ vec2 u=vT.xy/sk; e-=u*clamp(dot(q,u),-sk,sk); } if(dot(e,e)>pow(1.15+(.4+.5*vT.z)/vS.y,2.)) discard; } V=normalize(vP-cameraPosition); tone(V); n=vN.xyz; rt=normalize(uRt-V*dot(uRt,V)); up=cross(rt,V); E=vN.w; m=1./(E*E)-1.; vn=dot(V,n);
  occ=vL.x; sd=vK.y*.13+vK.z*.07; J=froth(vL.y)*mix(1.,JUP,smoothstep(.10,.6,V.y)); /* looking up one sees what comes through */ sky=vec3(mix(1.,vL.y,.6));
  /* small in the picture: four rays to a point, light added up before it is toned, so that a spark smaller than a point keeps its strength */
  /* and spread over the way it moved while the shutter was open: each ray stands for its part of that time */
  /* on its way the outline covers this point only for a part of the open time: that part worked out from the ellipse, and both rays put into it */
  vec4 c; float P=vS.y, wt=1.; vec2 s1=vec2(0.), s2=s1; if(sk>.25){ vec2 u=vT.xy/sk; vec3 a=rt*q.x+up*q.y, b=rt*u.x+up*u.y; float g=m/(1.+m*vn*vn), an=dot(a,n), bn=dot(b,n), uu=1.+g*bn*bn, s0=(dot(a,b)+g*an*bn)/uu, rr=1.08+.6*vT.z/P, h2=s0*s0-(dot(a,a)+g*an*an-rr*rr)/uu; if(h2<=0.) discard;
    float h=sqrt(h2), lo=max(-sk,s0-h), hi=min(sk,s0+h); if(hi<=lo) discard; wt=(hi-lo)/(2.*sk); s1=u*mix(lo,hi,.25); s2=u*mix(lo,hi,.75); }
  if(uLow>.5) c=ray(q,P); else if(vS.y<uTap){ if(sk>.6){ vec2 h=vec2(.26,.10)/vS.y; P*=1.5; c=.5*(ray(q+h-s1,P)+ray(q-h-s2,P)); } else { vec2 h=vec2(.30,.12)/vS.y, g=vec2(-h.y,h.x); P*=2.; c=.25*(ray(q+h-s1,P)+ray(q-h-s2,P)+ray(q+g-s1,P)+ray(q-g-s2,P)); } }
  else if(sk>.25) c=.5*(ray(q-s1,P)+ray(q-s2,P)); else c=ray(q,P); c*=wt;

#ifdef SURF
  if(uAb>.5) c.rgb=mix(c.rgb,(c.a*.60+.9*dot(c.rgb,vec3(.1,.5,.4)))*vec3(.46,1.02,1.26),.75*vAf); /* lying at the top they get the white light of the day */
#endif
  c*=vS.z*SEEN*mix(1.,1.-.5*vAf,AIRV); if(c.a<.004) discard; float l=distance(vP,cameraPosition), k=exp(-l*uHaze); vec3 b=BACK(V); c.rgb=c.rgb*k+c.a*airl(V)*(1.-k); b=b*vG.a+vG.rgb; gl_FragColor=vec4(max(show(b*(1.-c.a)+c.rgb)-show(b)*(1.-c.a),0.),c.a); }`;
const LV = /* glsl */`attribute vec4 iP,iN1,iN2; uniform vec3 uRt,uUp; varying vec3 vP; flat varying vec4 vC,vN1,vN2;
#ifdef SURFV
uniform float uT;
#endif
//TOPV
void main(){ vec3 P1=SEEM(iP.xyz), V=normalize(P1-cameraPosition), rt=normalize(cross(V,vec3(uUp))), up=cross(rt,V); float R=iP.w; vP=P1+(rt*position.x+up*position.y)*R*WIDE; vC=iP; vN1=iN1; vN2=iN2; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
/* fitted: how much of the finest air is drawn as flecks (V) and as haze (H), the same for packed froth (P) */
const FV = .76, FP = .22, HV = .7, HP = .2;
const LF = /* glsl */`
varying vec3 vP; flat varying vec4 vC,vN1,vN2; uniform sampler2D tL; uniform mat4 uVP; uniform float uPx; ${SEA} ${COMMON}
//TOPF
int ids[9]; int cnt; float dd[9], kM=0.;
vec4 tx(int i,int r){ return texelFetch(tL,ivec2(i,r),0); }
float ripple(vec2 q, float a, float sd, out float rim){ /* gravity-capillary waves, each at its own true pace */ float s=0., w=0.; float an=sd*40.; q+=.10*sin(q.yx*vec2(5.3,6.1)+sd*vec2(31.,57.)+uT*1.3); /* crests bent: no stripes */ for(int i=0;i<6;i++){ float k=2.6*pow(1.52,float(i)), kk=k/a, om=sqrt(9.81*kk+7.1e-5*kk*kk*kk); an+=2.39996; float v=sin(dot(q,vec2(cos(an),sin(an)))*k-om*uT*(mod(float(i),2.)<.5?1.:-1.)+sd*float(i+1)*17.); s+=v*pow(k,-1.05)*(.45+.28*float(i)); /* the long ones are weak: a dome is one arch */ if(i<5) w+=v*pow(k,-.9); } rim=w; return s; }
float smax(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/max(k,1e-4); return min(a,b)-h*h*k*.25; }
float lump(int i, vec3 p){
  vec4 A=tx(i,0); vec3 r=p-A.xyz; float L=length(r); if(L>A.w*2.+kM) return L-A.w*1.5; /* the short way only beyond the reach of a neck, or its edge shows as a line */ vec4 B=tx(i,1), g=tx(i,2), m=tx(i,3); vec3 n=B.xyz, ex=normalize(vec3(n.y,-n.x,0.)), ez=cross(ex,n); vec3 q=vec3(dot(r,ex),dot(r,n),dot(r,ez))/A.w; float E=B.w,c=g.x,e=.07;
  vec3 u=q/(length(q)+.02); float l=(5.*u.y*u.y-1.)*(m.x*u.x+m.y*u.z)+1.5*(m.z*(u.x*u.x-u.z*u.z)+2.*m.w*u.x*u.z); l*=1.-.72*c*smoothstep(-.2,.35,u.y); q/=1.+l*.8;
  /* slow bending of the large: one side longer and hanging. Smooth everywhere: surface tension leaves no corners */ vec4 w0=tx(i,5), w1=tx(i,6); vec3 q0=q; float sl=1.; if(c>.05){ float t=dot(q.xz,w0.xy); q.xz/=1.+.32*t/sqrt(1.+2.*t*t); q.y+=.12*t+.18*t*t*t/(.3+t*t); sl+=.4*length(w0.xy); }
  float th=2.*atan((2.*max(E,.12)-e)/(1.-e)), sn=sin(th), r0=(1.-e)/sn, h=r0*cos(th), Rt=r0+e, w=1.-e, d2=0.;
  float k0=length(q/vec3(1.,E,1.)), k1=length(q/vec3(1.,E*E,1.)), d1=k0*(k0-1.)/max(k1,.001);
  if(c>.01){ float y=q.y+h+.5*(Rt-h)-.1, x=length(q.xz), rm; float H=.10+.16*E, un=1.-smoothstep(h-e,h+.16+2.*H,y); /* flat to hollow underneath: its air is counted in body() */ float rp=ripple(q.xz,A.w,g.z,rm)*g.w; y-=un*(rp*mix(UWAV,2.3,uLk)+H*max(1.-x*x,0.)); float rz=exp(-pow((y-h)/.13,2.))*smoothstep(.35,.95,x); x/=1.+rm*g.w*1.2*rz; y+=rm*g.w*.9*rz;
    float s=max((h-r0)*x*x+w*w*(h+r0-2.*y),h*x-w*y); d2=(s<0.?length(vec2(x,y))-r0:x<w?h-y:length(vec2(x-w,y-h)))-e; }
  float d=mix(d1,d2,c); if(w0.z>.01){ /* a dent from above: a wide shallow bowl */ float g=length(vec3(dot(q.xz,w1.xy)-.12,dot(q.xz,vec2(-w1.y,w1.x))*.8,q.y-(E+.80-w0.z*.62*E)))-.70; d=smax(d,-g,.45*min(1.,w0.z*2.)); }
  if(w0.w>.02){ /* an arm of the edge left behind: thinner toward its round end */ float f=min(w0.w,1.); vec3 a=vec3(w1.z*.80,-.02,w1.w*.80), b=a+vec3(w1.z*.16,-.60,w1.w*.16)*f, h3=b-a, r3=q0-a; float rb=max(.075,.0042/A.w), t=clamp(dot(r3,h3)/dot(h3,h3),0.,1.), g=length(r3-h3*t+vec3(w1.z,0.,w1.w)*.16*f*t*(1.-t)*2.)-mix(.17,rb,t); d=smin(d,g,.38*smoothstep(0.,.4,f)); }
  return d*A.w/sl; }
float map(vec3 p){ float d=1e3; for(int i=0;i<cnt;i++){ dd[i]=lump(ids[i],p); d=min(d,dd[i]); } for(int i=0;i<cnt;i++){ vec4 l=tx(ids[i],4); if(l.y<0.||l.x<1e-5) continue; for(int j=0;j<cnt;j++) if(ids[j]==int(l.y+.5)) d=min(d,smin(dd[i],dd[j],l.x)); } return d; }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)); }
vec3 env(vec3 p, vec3 d){ vec4 k=cloud(p,d); return k.rgb+k.a*(lit(sea(d),d.y)+vec3(.36,.95,1.06)*(RIML*smoothstep(.70,.95,dot(d,uSun)))); }
//CAP
void main(){ DRY
  vec3 o=cameraPosition, V=normalize(vP-o); tone(V); float R=vC.w; cnt=0; for(int i=0;i<8;i++){ float f=i<4?vN1[i]:vN2[i-4]; if(f>-.5){ ids[cnt]=int(f+.5); kM=max(kM,tx(ids[cnt],4).x); cnt++; } }
  float tS1=1e3, cv0=SEEN, bs=0., t00=0.; vec3 V0=V;
#ifdef SURF
  { vec4 g0=tx(ids[0],2); bs=max(g0.y-1.,0.); float ts=hitS(o,V); if(uAb>.5){ if(vC.y+R*.6>uS+etaL(vC.xz)&&cap(o,V,vC.xyz,R,ts,g0.y)) return; if(ts<0.||g0.y>.8) discard; t00=ts; o+=V*ts; vec4 q4=top4(o.xz,.004); vec3 nw=normalize(vec3(-q4.y,1.,-q4.z)); cv0*=(1.-fres(max(-dot(V,nw),.02),1./N))*(1.-smoothstep(.05,.8,g0.y)); /* once it floats, from above only the cap is seen: the part under water fades */ V=refract(V,nw,1./N); tone(V); } else if(ts>0.) tS1=ts; }
#endif
  vec3 oc=o-vC.xyz; float b=dot(oc,V), c=dot(oc,oc)-R*R, q=b*b-c; if(q<0.) discard; q=sqrt(q); float t=max(-b-q,.001), t1=min(-b+q,tS1); if(t>t1) discard; float best=1e3, bt=t; bool hit=false;
  for(int i=0;i<56;i++){ if(uLow>.5&&i>31) break; float d=map(o+V*t), px=t/uPx; if(d<best*1.0){ if(d/t<best) { best=d/t; bt=t; } } if(d<px*.25){ hit=true; break; } t+=d*.72; if(t>t1) break; }
  float cov=1.; if(!hit){ cov=clamp(1.-best*uPx,0.,1.); if(cov<.02) discard; t=bt; } cov*=cv0*(1.-bs);
  vec3 p=o+V*t; float e=max(R*.004,t/uPx*.7); vec3 n=nrm(p,e); float ci=-dot(V,n); if(ci<.03){ n=normalize(n-V*(.03+dot(V,n))); ci=max(-dot(V,n),.001); }
  float F=fres(ci,N); vec3 col=env(p,reflect(V,n))*F;
  if(F<.999){ vec3 r=refract(V,n,N); float s=R*.015; for(int i=0;i<44;i++){ if(uLow>.5&&i>23) break; float d=-map(p+r*s); if(d<R*.0006&&i>0) break; s+=max(d*.8,R*.0012); if(s>3.*R) break; } vec3 p2=p+r*s, n2=nrm(p2,max(e,R*.03)); float cc=dot(r,n2); if(cc<.03) n2=normalize(n2+r*(.03-cc)); cc=max(dot(r,n2),.001); float F2=fres(cc,1./N); vec3 x=refract(r,-n2,1./N);
#ifdef SURF
  if(p2.y>uS+etaL(p2.xz)&&r.y>0.) col+=(1.-F)*skyW(r); else
#endif
  col+=(1.-F)*((1.-F2)*env(p2,x)+F2*lit(sea(reflect(r,-n2)),reflect(r,-n2).y)); }
  vec4 cp=uVP*vec4(uAbove?cameraPosition+V0*(t00+t/1.34):p,1.); gl_FragDepth=cp.z/cp.w*.5+.5; vec3 fc=hazed(col,p); vec4 g=veil(o,V,max(t-.45,0.),t,3.,.5); vec3 cc=fc*g.a+g.rgb;
#ifdef SURF
  if(uAb>.5){ vec3 b1=backA(V0); gl_FragColor=vec4(max(show(cc*cov+b1*(1.-cov))-show(b1)*(1.-cov),0.),cov); return; }
#endif
  gl_FragColor=vec4(show(cc)*cov,cov); }`;

// the finest bubbles, .3 to 1 mm, as points: strewn about each parcel and going with it, so there are none where no bubbles are. Each stands for its share of the fine air of the cell; a few bright ones, most dim
const FVS = /* glsl */`
attribute vec4 iA,iB,iC; attribute vec3 iV; attribute float iF,idx; uniform float uT,uPx,uSub,uSoft; uniform vec3 uRt,uUp; varying vec4 vF; varying vec3 vP; varying vec2 vS2; varying float vL2,vA;
${COMMON.replace(/\/\* the sea without[\s\S]*$/, '')}
//TOPV
float h1(float a){ return fract(sin(a*91.7+iC.y*271.3)*43758.5453); }
void main(){ float k=idx, a=h1(k+.7)*6.2831, z=h1(k+5.1)*2.-1., r=sqrt(h1(k+2.9))*(1.2*iB.y+.006), w=.6+1.5*h1(k+8.3); vec3 o=r*(vec3(sqrt(1.-z*z)*cos(a),z,sqrt(1.-z*z)*sin(a))+.3*vec3(sin(uT*w+a),sin(uT*w*.8+a*2.1),cos(uT*w*1.1+a*1.6)));
  vec3 p=CAPPED(iA.xyz+o*vec3(1.,AF,1.),.001); vP=SEEM(p); vec4 v=viewMatrix*vec4(vP,1.); gl_Position=projectionMatrix*v; float dist=max(-v.z,.01), m=uPx/dist, h=h1(k+3.3), q=max((.00015+.00035*h1(k+6.1))*m,.55);
  vec2 st=vec2(dot(iV,uRt),dot(iV,uUp))*.35*m; float sl=length(st); if(sl>8.){ st*=8./sl; sl=8.; } if(sl<.3||uLow>.5){ st=vec2(0.); sl=0.; }
  vec3 g=cell(p); float e=fleckAt(g)*1e-4*(uLow>.5?2.:1.)*(iB.z>0.?1.:iC.x)*min(iB.x,1.)*iC.w*m*m*(.15+4.25*h*h*h*h)*mix(mix(FNEAR,FFAR,smoothstep(.6,3.2,dist)),1.,uLk); vF=vec4(st,q,min(e/(3.14*q*q+4.*q*sl),1.)*HID(p.xz,.6)); { vec2 ar=airAt(p); vL2=ar.y; vA=smoothstep(.04,.24,ar.x); } gl_PointSize=2.*(q+sl+.7); vS2=vec2(q+sl+.7,h);
  if(k>=uSub||vF.w<.004) { gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; } }`;
const FFS = /* glsl */`
varying vec4 vF; varying vec3 vP; varying vec2 vS2; varying float vL2,vA; ${SEA} ${COMMON}
//TOPF
void main(){ DRY vec2 q=(gl_PointCoord*2.-1.)*vS2.x; q.y=-q.y; float sl=length(vF.xy); if(sl>0.){ vec2 u=vF.xy/sl; q-=u*clamp(dot(q,u),-sl,sl); } float cv=clamp(vF.z+.5-length(q),0.,1.)*vF.w*SEEN; if(cv<.003) discard;
  vec3 V=normalize(vP-cameraPosition); tone(V); float up=smoothstep(.05,.5,V.y), l=distance(vP,cameraPosition); /* white from the window above, the sea about it below */ vec3 c=mix(vec3(.16,.86,1.20),vec3(.34,1.02,1.18),up)*mix(FSIDE,FUP*(1.-.85*vA),up)*(.35+.65*vL2)*exp(-l*uHaze)*cv; float a=cv*mix(.35,.5,up); vec3 b=BACK(V); gl_FragColor=vec4(max(show(b*(1.-a)+c)-show(b)*(1.-a),0.),a); }`;
// a big one that stands out of the water, seen from the air: first the water that still covers it, then a clear film with two mirrors, then a hole in it that opens
const CAP = /* glsl */`
bool cap(vec3 o, vec3 V, vec3 C, float R, float ts, float st){ vec3 oc=o-C; float b=dot(oc,V), q=b*b-dot(oc,oc)+R*R; if(q<0.) return false; q=sqrt(q); float t=max(-b-q,.001), t1=-b+q, best=1e3, bt=t; if(ts>0.) t1=min(t1,ts+.002); if(t>t1) return false; bool hit=false; for(int i=0;i<40;i++){ float d=map(o+V*t); if(d/t<best){ best=d/t; bt=t; } if(d<t/uPx*.25){ hit=true; break; } t+=d*.75; if(t>t1) break; } float cov=1.; if(!hit){ cov=clamp(1.-best*uPx,0.,1.); if(cov<.02) return false; t=bt; }
  vec3 p=o+V*t; float up=p.y-uS-etaL(p.xz); if(up<0.) return false; cov*=smoothstep(0.,.002,up); vec3 n=nrm(p,max(R*.006,t/uPx)); float ci=max(-dot(V,n),.04), F=fres(ci,1./N), w=1.-smoothstep(.2,1.,st), bs=max(st-1.,0.); F=mix(2.*F/(1.+F),F,w); vec3 r=reflect(V,n); vec3 s=skyA(vec3(r.x,abs(r.y),r.z)); if(r.y<0.) s=mix(s,deep(r),.8); /* toward its foot it mirrors the water */
  if(bs>0.){ vec3 h=normalize(vec3(.35,1.,-.2)); cov*=smoothstep(-.12,.12,mix(1.2,-1.1,bs)-dot(normalize(p-C),h)); }
  float a=mix(F,1.,w); vec3 c=s*F+w*(1.-F)*mix(backA(V),vec3(.008,.13,.20),.4); vec4 cp=uVP*vec4(p,1.); gl_FragDepth=cp.z/cp.w*.5+.5; /* added in light, laid over in tone */ c+=F*90.*pow(max(dot(r,uSun),0.),900.); /* where the film stands on the water it is thick and drawn up: a bright thread round the foot */ float ft=(1.-smoothstep(.0015,.0015+max(.07*R,1.6*t/uPx),up))*(1.-w)*.55; c+=vec3(.50,.92,1.05)*ft; a=max(a,ft*.6); vec3 b0=backA(V); gl_FragColor=vec4(max(show(b0*(1.-a)+c)-show(b0)*(1.-a),0.),a)*cov; return cov>.02; }
`;
export class BreathView {
  constructor(canvas, B) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false;
    this.cam = new T.PerspectiveCamera(38, 1, .03, 60); this.ctl = new OrbitControls(this.cam, canvas); Object.assign(this.ctl, { enableDamping: true, enablePan: true, panSpeed: 1.2, minPolarAngle: .05, maxPolarAngle: Math.PI - .05, minDistance: .12, maxDistance: 9 });
    const W = B.w, air = this.air = new Uint8Array(W.nx * W.nx * W.ny * 2), tex = this.tAir = new T.Data3DTexture(air, W.nx, W.nx, W.ny); tex.format = T.RGFormat; tex.type = T.UnsignedByteType; tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; for (let i = 1; i < air.length; i += 2) air[i] = 255; tex.needsUpdate = true;
    this.L = new Float32Array(NL * 7 * 4); this.tL = new T.DataTexture(this.L, NL, 7, T.RGBAFormat, T.FloatType); const fog = this.fog = new Uint16Array(W.nx * W.nx * W.ny * 4), tf = this.tFog = new T.Data3DTexture(fog, W.nx, W.nx, W.ny); tf.format = T.RGBAFormat; tf.type = T.HalfFloatType; tf.minFilter = tf.magFilter = T.LinearFilter; tf.unpackAlignment = 1; tf.needsUpdate = true; this.tv = new T.WebGLRenderTarget(8, 8, { depthBuffer: false }); this.lc = new T.Vector3(); this.cv = new T.Vector3(); this.lt = -1; this.shut = 1 / 320;
    const nc = W.core, core = W.X[W.nx / 2 + nc], gr = W.h[W.nx / 2 + nc] / W.h[W.nx / 2 + nc - 1];
    const sh = this.sh = { uT: { value: 0 }, uSun: { value: new T.Vector3(.28, .93, -.22).normalize() }, tAir: { value: tex }, tL: { value: this.tL }, uBox: { value: new T.Vector4(core, (gr - 1) / (W.h[W.nx / 2 + nc]), 1 / Math.log(gr), W.y0) }, uHaze: { value: 1 / 13 }, uEy: { value: 0 }, uLow: { value: 0 }, uLk: { value: 0 }, uPx: { value: 1 }, uSub: { value: NSUB }, uTap: { value: 3 }, uRt: { value: new T.Vector3() }, uUp: { value: new T.Vector3() }, uVP: { value: new T.Matrix4() }, tFog: { value: this.tFog }, uFr: { value: 1 }, uLag: { value: 0 }, tVl: { value: this.tv.texture }, uSoft: { value: 1 }, uB0: { value: new T.Vector3() }, uB1: { value: new T.Vector3() }, uNf: { value: 12 }, uInv: { value: new T.Matrix4() } };
    const s0 = this.s = B.s; if (s0) { const M = s0.M; this.st = new Uint16Array(M * M * 4); const t = this.tS = new T.DataTexture(this.st, M, M, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; Object.assign(sh, { tS: { value: t }, uS: { value: s0.y }, uAb: { value: 0 }, uNr: { value: 0 }, uFd: { value: 1 }, uTx: { value: M }, uPy: sh.uPx, uNP: { value: new T.Vector4() }, uSc: { value: new T.Vector2(s0.ox, s0.oz) }, uFrag: { value: new T.Vector2() } }); this.sf = new Uint16Array(FN * FN * 4); const tf = this.tFd = new T.DataTexture(this.sf, FN, FN, T.RGBAFormat, T.HalfFloatType); tf.minFilter = tf.magFilter = T.LinearFilter; tf.needsUpdate = true; Object.assign(sh, { tF: { value: tf }, uFl: { value: new T.Vector4(1, 1, 0, 1) }, uFv: { value: new T.Vector2() } }); }
    const mat = (o) => { if (s0) { const V = TOP(s0.L) + SEEM + '#define AF (1.-iF)\n#define CAPPED(p,D) capped(p,D,iF)\n#define SEEM(p) seem(p)\n#define HID(x,k) (uAb>.5&&inT(x)>.5?1.-k*(1.-exp(-2.2*textureLod(tS,(x-uSc)/SL+.5,0.).a)):1.)\n#define WIDE mix(1.12,1.5,uAb)\n', F = TOP(s0.L) + LIGHT + '#define DRY if(uNr>.5&&dry()) discard;\n#define SEEN mix(1.,uFd,uAb)\n#define AIRV uAb\n#define uAbove (uAb>.5)\n#define BACK(V) (uAb>.5?backA(V):seaL(V))\n'; o.vertexShader = o.vertexShader.replace('//TOPV', V); o.fragmentShader = o.fragmentShader.replace('//TOPF', F).replace('//CAP', CAP); } else { const V = '#define AF 1.\n#define CAPPED(p,D) p\n#define SEEM(p) p\n#define HID(x,k) 1.\n#define WIDE 1.12\n'; o.vertexShader = o.vertexShader.replace('//TOPV', V).replace('attribute float iF;', '').replace('attribute float iF,idx;', 'attribute float idx;'); o.fragmentShader = o.fragmentShader.replace('//TOPF', '#define DRY\n#define AIRV 0.\n#define vAf 0.\n#define SEEN 1.\n#define uAbove false\n#define BACK(V) seaL(V)\n'); } return new T.ShaderMaterial(o); };
    const defs = { NXG: W.nx, NCO: W.nx ? nc : 0, NYG: W.ny, VEIL: VL[0].toFixed(3), VUP: VL[1].toFixed(3), JUP: VL[2].toFixed(3), PACK: '1.25', FSIDE: '1.25', FUP: '3.60', FNEAR: '.38', FFAR: '.85', SPK: '5.', UWAV: '3.7', TILT: '.45', HAZE: '.6', RIML: '1.3', FZC: '2.3' }, bl = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
    this.scene = new T.Scene(); const add = (m, o) => { m.frustumCulled = false; m.renderOrder = o; this.scene.add(m); return m; };
    add(new T.Mesh(new T.PlaneGeometry(2, 2), mat({ uniforms: sh, defines: defs, depthTest: false, depthWrite: false, vertexShader: 'varying vec4 d; varying vec2 q; uniform mat4 uInv; void main(){ q=position.xy*.5+.5; d=uInv*vec4(position.xy,1.,1.); gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: B.s ? `varying vec4 d; varying vec2 q; uniform sampler2D tVl; ${SEA} ${COMMON}
//TOPF
void main(){ vec4 g=texture2D(tVl,q), v=vec4(2.*g.rgb*g.rgb,g.a), gl=glass(d); vec3 V=normalize(d.xyz/d.w-cameraPosition), o=uNr>.5?gl.xyz:cameraPosition, c; bool dr=uNr>.5?gl.w>0.:uAb>.5;
  if(dr){ float t=V.y<.0||uNr>.5?hitS(o,V):-1.; c=t>0.?above(o,V,t,v):skyA(V); } else { c=sea(V); if(V.y>0.||uNr>.5){ float t=hitS(o,V); if(t>0.) c=under(o,V,c,t); } c=c*v.a+v.rgb; }
  if(uNr>.5){ float e=gl.w/.0007; /* the line of the water at the lens: dark under, a bright thread over it */ c=mix(c,vec3(.004,.035,.06),.8*exp(-(e+.6)*(e+.6))); c+=vec3(.5,.62,.66)*exp(-(e-1.1)*(e-1.1)*2.); }
  c=show(c); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }` : `varying vec4 d; varying vec2 q; uniform sampler2D tVl; ${SEA} void main(){ vec4 g=texture2D(tVl,q); vec3 c=show(sea(normalize(d.xyz/d.w-cameraPosition))*g.a+2.*g.rgb*g.rgb); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }` })), -10);
    // the veil, worked out once for nine points of the picture and laid under the bubbles
    this.vsc = new T.Scene(); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), mat({ uniforms: sh, defines: defs, depthTest: false, depthWrite: false, vertexShader: 'varying vec4 d; uniform mat4 uInv; void main(){ d=uInv*vec4(position.xy,1.,1.); gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `varying vec4 d; ${B.s ? '' : 'uniform vec3 uB0,uB1;'} uniform float uNf; ${SEA} ${COMMON}
//TOPF
void main(){ vec3 o=cameraPosition, V=normalize(d.xyz/d.w-o); float tE=1e3;
#ifdef SURF
  if(uAb>.5){ float ts=V.y<0.?hitS(o,V):-1.; if(ts<0.||ts>30.){ gl_FragColor=vec4(0.,0.,0.,1.); return; } o+=V*ts; vec4 q4=top4(o.xz,.01); V=refract(V,normalize(vec3(-q4.y,1.,-q4.z)),1./N); } else if(V.y>0.){ float ts=hitS(o,V); if(ts>0.) tE=ts; }
#endif
  vec3 a=(uB0-o)/V, b=(uB1-o)/V, l=min(a,b), h=max(a,b); float t0=max(max(l.x,max(l.y,l.z)),0.), t1=min(min(h.x,min(h.y,h.z)),tE); if(t1<=t0){ gl_FragColor=vec4(0.,0.,0.,1.); return; } float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec4 g=veil(o,V,t0,t1,uNf,.38+.24*j); float z=(j-.5)/255.; gl_FragColor=vec4(sqrt(g.rgb*.5)+z*step(g.a,.995),g.a); }` })); m.frustumCulled = false; this.vsc.add(m); }
    const inst = (n, sz) => new T.InstancedBufferAttribute(new Float32Array(n * sz), sz).setUsage(T.DynamicDrawUsage);
    const g = this.gl = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.iP = inst(NL, 4); this.i1 = inst(NL, 4); this.i2 = inst(NL, 4); g.setAttribute('iP', this.iP); g.setAttribute('iN1', this.i1); g.setAttribute('iN2', this.i2);
    this.lm = add(new T.Mesh(g, mat({ uniforms: sh, defines: defs, vertexShader: B.s ? LV.replace('SURFV', 'GL_FRAGMENT_PRECISION_HIGH') : LV, fragmentShader: LF, depthWrite: true, ...bl })), 1);
    const h = this.gp = new T.InstancedBufferGeometry(), ix = new Float32Array(NSUB); for (let i = 0; i < NSUB; i++) ix[i] = i; h.setAttribute('position', new T.BufferAttribute(new Float32Array(NSUB * 3), 3)); h.setAttribute('idx', new T.BufferAttribute(ix, 1)); this.iA = inst(NP, 4); this.iB = inst(NP, 4); this.iC = inst(NP, 4); h.setAttribute('iA', this.iA); h.setAttribute('iB', this.iB); h.setAttribute('iC', this.iC); this.iV = inst(NP, 3); h.setAttribute('iV', this.iV); if (s0) { this.iF = inst(NP, 1); h.setAttribute('iF', this.iF); }
    this.pm = add(new T.Points(h, mat({ uniforms: sh, defines: defs, vertexShader: PV, fragmentShader: PF, depthWrite: false, ...bl })), 2);
    if (s0) this.mm = add(new T.Points(h, mat({ uniforms: sh, defines: { ...defs, MIRROR: 1 }, vertexShader: PV, fragmentShader: PF, depthWrite: false, depthTest: false, ...bl })), .5);
    this.fm = add(new T.Points(h, mat({ uniforms: sh, defines: defs, vertexShader: FVS, fragmentShader: FFS, depthWrite: false, ...bl })), 3);
    if (s0) { const d = new T.BufferGeometry(); this.iD = new T.BufferAttribute(new Float32Array(ND * 4), 4).setUsage(T.DynamicDrawUsage); d.setAttribute('position', this.iD); this.dm = add(new T.Points(d, new T.ShaderMaterial({ uniforms: sh, depthWrite: false, ...bl, vertexShader: 'attribute vec4 aD; uniform float uPx; varying vec2 vR; void main(){ vec4 v=viewMatrix*vec4(aD.xyz,1.); gl_Position=projectionMatrix*v; float r=aD.w*uPx/max(-v.z,.05), q=max(r,.75); vR=vec2(q+.7,min(1.,r*r/(q*q)*1.6)); gl_PointSize=2.*vR.x; }', fragmentShader: `varying vec2 vR; void main(){ vec2 q=(gl_PointCoord*2.-1.)*vR.x; float l=length(q), c=clamp(vR.x-.2-l,0.,1.)*vR.y; if(c<.01) discard; float g=1.-smoothstep(.1,.5,length(q/vR.x-vec2(.2,-.35))); gl_FragColor=vec4(mix(vec3(.42,.62,.70),vec3(1.),g)*c,c*.9); }` })), 4); d.setAttribute('aD', this.iD); this.dm.visible = false; }
    this.ord = new Uint32Array(NP); this.cnt = new Uint32Array(513); this.key = new Uint16Array(NP); this.tg = new T.Vector3(); this.nb = new Float32Array(8);
  }
  // height, slopes and froth of the surface for the picture; where the eye is against it
  sea(B) { const s = this.s = B.s, M = s.M; if (this.st.length !== M * M * 4) { this.tS.dispose(); this.st = new Uint16Array(M * M * 4); const t = this.tS = new T.DataTexture(this.st, M, M, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; this.sh.tS.value = t; this.sh.uTx.value = M; this.stT = -1; } const st = this.st, { e, sx, sz, foam, foam0 } = s, H = T.DataUtils.toHalfFloat, c = this.cam, p = c.position, sh = this.sh; if (this.stT !== B.t) { this.stT = B.t; s.slopes(); const f = min(1, s.gap ? s.age / s.gap : 1); for (let i = 0, o = 0; i < M * M; i++, o += 4) { st[o] = H(e[i]); st[o + 1] = H(sx[i]); st[o + 2] = H(sz[i]); st[o + 3] = H(foam0[i] + (foam[i] - foam0[i]) * f); } this.tS.needsUpdate = true; }
    if (this.fgen !== s.fgen) { this.fgen = s.fgen; const F = this.sf, d = s.fd; for (let i = 0, o = 0; i < FN * FN; i++, o += 4) { F[o] = H(d[0][i]); F[o + 1] = H(d[1][i]); F[o + 2] = H(d[2][i]); F[o + 3] = H(d[3][i]); } this.tFd.needsUpdate = true; }
    { /* shown a step behind, like the froth itself, so that both move evenly */ const lag = (s.gap || 0) - min(s.age || 0, s.gap || 0), a = max(s.fa[0] - lag, 0), b = max(s.fa[1] - lag, 0), w = (x) => 1 - abs(2 * x / FT - 1); sh.uFl.value.set(a / max(s.fa[0], .01), b / max(s.fa[1], .01), w(a), w(b)); sh.uFv.value.set(1 / max(a, .1), 1 / max(b, .1)); }
    const y = p.y - s.y - s.at(p.x, p.z), m = c.matrixWorld.elements, G = .1, th = tan(c.fov * PI / 360), low = min(y, y + G * (-m[9] - th * (abs(m[5]) + c.aspect * abs(m[1])))), /* lowest point of the glass, G before the eye; only when all of it is out of the water one looks from above */ k = min(max((low - .008) / .09, 0), 1); sh.uAb.value = low > .008 ? 1 : 0; sh.uNr.value = abs(p.y - s.y) < .22 ? 1 : 0; sh.uFd.value = k * k * (3 - 2 * k); sh.uNP.value.set(-m[8], -m[9], -m[10], G); const d = this.r.domElement; sh.uFrag.value.set(2 / d.width, 2 / d.height);
    { const q = this.dm, n = s.dn; q.visible = n > 0 && sh.uAb.value > .5; if (n) { const D = this.iD.array; for (let i = 0; i < n; i++) { const o = i * 7; D[4 * i] = s.dp[o]; D[4 * i + 1] = s.dp[o + 1]; D[4 * i + 2] = s.dp[o + 2]; D[4 * i + 3] = s.dp[o + 6]; } this.iD.needsUpdate = true; q.geometry.setDrawRange(0, n); } } }
  size(w, h, pr) { this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.h = h * pr; this.tv.setSize(Math.ceil(w * pr / 3), Math.ceil(h * pr / 3)); }
  glow(W, B) { // light that reaches each cell from above through froth and veil (two-stream: 1 / (1 + 3/4 (1 - g) tau), g = .85 for bubbles), its share of air, and the finest air: most of it as flecks strewn about the parcels, a rest as haze between them
    const { nx, S, A, op, hy, c, X, h, T: tb, R } = W, a = this.air, F = this.fog, H = T.DataUtils.toHalfFloat, ny = min(W.ny, W.used || W.ny), kv = 1.5 / W.dv0, nd = this.nd || (this.nd = new Float32Array(W.N)); let x0 = nx, x1 = -1, y0 = ny, y1 = -1, z0 = nx, z1 = -1;
    // parcels to a cell; with none there is nothing to show, whatever the grid says
    nd.fill(0); for (let i = 0; i < B.np; i++) { const x = B.x[i], z = B.z[i], j = (B.y[i] - W.y0) / hy | 0; if (x <= -R || x >= R || z <= -R || z >= R || j < 0 || j >= ny) continue; nd[(tb[(x + R) * 100 | 0] | 0) + S * (tb[(z + R) * 100 | 0] | 0) + A * j] += min(B.n[i], 1); }
    // parcels about a cell, counted over three by three of them and as if in one of 80 cm3 (4 x 4 x 5 cm): so what a fleck shines does not hang on how fine the grid is
    const V0 = 8e-5, M0 = 36, ns = this.ns || (this.ns = new Float32Array(W.N)), n3 = this.n3 || (this.n3 = new Float32Array(W.N)), hs = this.hs || (this.hs = h.map((q, i) => 1 / ((h[i - 1] || 0) + q + (h[i + 1] || 0)))), A1 = A; /* one layer */ let jl = ny, jh = -1; for (let j = 0; j < ny; j++) { let q = 0; for (let k = A1 * j, e = k + A1; k < e; k++) q += nd[k]; if (q) { jl = min(jl, j); jh = j; } } ns.fill(0); // only layers that hold parcels
    for (let j = jl; j <= jh; j++) { for (let k = A * j, e = k + A; k < e; k++) n3[k] = nd[k] + (k ? nd[k - 1] : 0) + nd[k + 1]; for (let l = 0; l < nx; l++) { const q = V0 * hs[l] / hy; for (let i = 0, k = S * l + A * j; i < nx; i++, k++) { const v = n3[k] + (l ? n3[k - S] : 0) + (l < nx - 1 ? n3[k + S] : 0); if (v) ns[k] = v * q * hs[i]; } } }
    // from the top down, layer by layer, in the order of the memory; empty cells are passed over
    const ta = this.ta || (this.ta = new Float32Array(nx * nx)), n2 = nx * nx; ta.fill(0);
    for (let j = ny - 1; j >= 0; j--) for (let l = 0; l < nx; l++) for (let i = 0, k = S * l + A * j, w = nx * l, o = w + n2 * j; i < nx; i++, k++, w++, o++) { const oq = op[k], ck = c[k], m = ns[k], u = o * 4, o2 = o * 2;
      F[u + 1] = F[u]; F[u + 3] = F[u + 2]; if (oq === 0 && ck === 0 && m === 0) { a[o2] = 0; a[o2 + 1] = ta[w] === 0 ? 255 : 255 / (1 + .13 * ta[w]); F[u] = F[u + 2] = 0; continue; }
      const f0 = min(ck * kv, 1.6), pk = oq > .5 ? oq * min((oq - .5) / 2, 1) / (1 + oq / 7) : 0; ta[w] += (oq + ck * kv) * hy; a[o2] = min(255, sqrt(oq / 300) * 330); a[o2 + 1] = 255 / (1 + .13 * ta[w]);
      if (!(m > 0)) { F[u] = F[u + 2] = 0; continue; } const g = min((f0 * FV + pk * FP) * 2.1 * V0 / (m + M0), 1.6e-5) / NSUB, e = i && l && j ? min(ns[k - 1], ns[k + 1], ns[k - S], ns[k + S], ns[k - A], ns[k + A] || 0) : 0, f = (f0 * HV + pk * HP) * min(1, e / 1.5); /* haze only where bubbles stand on all sides: it ends before they do */
      F[u + 2] = H(g * 1e4); if (f > .004) { F[u] = H(min(f, 90)); if (i < x0) x0 = i; if (i > x1) x1 = i; if (l < z0) z0 = l; if (l > z1) z1 = l; if (j < y0) y0 = j; if (j > y1) y1 = j; } else F[u] = 0; } this.tAir.needsUpdate = this.tFog.needsUpdate = true;
    // box of the haze as wanted, a cell wider than needed; box() lets the shown one glide there, for the steps of the ray hang on it and a box that snaps by a cell makes the grain jump
    const P = this.bw || (this.bw = new Float32Array(6)); this.be = x1 < 0; if (!this.be) { P[0] = X[max(x0 - 2, 0)]; P[1] = W.y0 + (y0 - 1.5) * hy; P[2] = X[max(z0 - 2, 0)]; P[3] = X[min(x1 + 3, nx)]; P[4] = W.y0 + (y1 + 2.5) * hy; P[5] = X[min(z1 + 3, nx)]; } }
  box(B) { const P = this.sh.uB0.value, Q = this.sh.uB1.value, w = this.bw; if (!w) return; if (this.be) { P.set(0, 9, 0); Q.set(0, 9, 0); this.bs = 0; return; } const dt = B.t - (this.bt ?? -9); this.bt = B.t; const k = this.bs && dt >= 0 && dt < .2 ? 1 - Math.exp(-dt / .12) : 1; this.bs = 1; P.set(P.x + (w[0] - P.x) * k, P.y + (w[1] - P.y) * k, P.z + (w[2] - P.z) * k); Q.set(Q.x + (w[3] - Q.x) * k, Q.y + (w[4] - Q.y) * k, Q.z + (w[5] - Q.z) * k); }
  // how the camera moves with it: for the shutter
  track(B) { const c = this.cam; if (B.t === this.lt) return; const q = B.t - this.lt; if (this.lt >= 0 && q > 0) this.cv.copy(c.position).sub(this.lc).divideScalar(q).clampLength(0, 1.2); this.lc.copy(c.position); this.lt = B.t; }
  draw(B, eE) {
    const c = this.cam, sh = this.sh; if (this.ctl.enabled) this.ctl.update(); else c.lookAt(this.tg); if (this.s) c.updateMatrixWorld(); const D = c.position.distanceTo(this.tg); c.near = min(.05, D * .1); c.far = 40; c.updateProjectionMatrix(); c.updateMatrixWorld(); const e = c.matrixWorld.elements; sh.uRt.value.set(e[0], e[1], e[2]); sh.uUp.value.set(e[4], e[5], e[6]); { const k = Math.min(1, Math.max(0, (-e[9] - .25) / .35)); sh.uLk.value = k * k * (3 - 2 * k); } sh.uT.value = B.t; if (this.s) this.sea(B); sh.uEy.value = B.ey || 0; sh.uPx.value = this.h / 2 / tan(c.fov * PI / 360); sh.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); sh.uInv.value.copy(sh.uVP.value).invert();
    if (B.w.gen !== this.gen) { const far = B.w.gen !== this.gen + 1; this.gen = B.w.gen; this.glow(B.w, B); this.far = far; if (far) { const F = this.fog; for (let i = 0; i < F.length; i += 2) F[i + 1] = F[i]; } /* steps left out: nothing to blend with */ this.tgen = B.t; } this.box(B); sh.uLag.value = (max(B.ev || 0, 0) + .28) * (this.far ? B.t - (this.tgen || 0) + .3 * B.grid : 1.25 * B.grid); sh.uFr.value = min(1, (B.t - (this.tgen || 0) + 1 / 120) / B.grid);
    this.track(B);
    // big ones
    const L = this.L, P = this.iP.array, a1 = this.i1.array, a2 = this.i2.array, X = NL * 4; let n = 0; const S = this.Sa || (this.Sa = new Float32Array(NL));
    for (let i = 0; i < NL; i++) { S[i] = 0; if (!B.on[i]) continue; const f = min(1, max(0, (B.end + 1.2 - B.Ly[i]) / .8)), V = B.Lms[i] * B.p0(B.Ly[i]) * f * f; if (V < 1e-10) continue; const E = max(exp(-B.Ls[i]), .17), cc = min(max(B.Lc[i], 0), 1), R = (V * .75 / PI) ** (1 / 3), a = R * wf(E, cc), o = i * 4; S[i] = a; L[o] = B.Lx[i]; L[o + 1] = B.Ly[i]; L[o + 2] = B.Lz[i]; L[o + 3] = a; const tx = sin(B.Ltx[i]), tz = sin(B.Ltz[i]), l = 1 / hypot(tx, 1, tz); L[X + o] = tx * l; L[X + o + 1] = l; L[X + o + 2] = tz * l; L[X + o + 3] = E; L[2 * X + o] = cc; L[2 * X + o + 1] = B.Lbs[i] > 0 ? 1 + min(B.Lbs[i], 1) : B.Lsf[i] > 0 ? min(1, B.Lsf[i] / .22) : 0; L[2 * X + o + 2] = B.Lseed[i]; L[2 * X + o + 3] = .042 * min(1, a / .012); /* small: a slope of some 6 degrees, so the hollow stays one smooth cap with sparks on it */ for (let k = 0; k < 4; k++) L[3 * X + o + k] = B.LA[o + k]; const p = B.Lp[i]; L[4 * X + o] = p >= 0 ? max(B.Lk[i], 0) : 0; L[4 * X + o + 1] = p; { const wild = B.Lseed[i] < .33 ? .6 : .25; /* two in three stay the clean cap */ L[5 * X + o] = B.Lb1[i] * wild; L[5 * X + o + 1] = B.Lb2[i] * wild; L[5 * X + o + 2] = B.Ldn[i] * (wild < .5 ? .5 : 1); } L[5 * X + o + 3] = B.Lar[i]; L[6 * X + o] = cos(B.Ldq[i]); L[6 * X + o + 1] = sin(B.Ldq[i]); L[6 * X + o + 2] = cos(B.Laq[i]); L[6 * X + o + 3] = sin(B.Laq[i]); }
    for (let i = 0; i < NL; i++) { if (!S[i]) continue; const o = n * 4, N = this.nb; N.fill(-1); let k = 0; N[k++] = i; const p = B.Lp[i], pp = p >= 0 ? p : i; if (p >= 0 && S[p]) N[k++] = p; for (let j = 0; j < NL && k < 8; j++) if (j !== i && j !== p && S[j] && B.Lp[j] === pp) N[k++] = j; for (let j = 0; j < NL && k < 8; j++) if (S[j] && j !== i && j !== p && B.Lp[j] !== pp && hypot(B.Lx[i] - B.Lx[j], B.Ly[i] - B.Ly[j], B.Lz[i] - B.Lz[j]) < (S[i] + S[j]) * .95) N[k++] = j; P[o] = B.Lx[i]; P[o + 1] = B.Ly[i]; P[o + 2] = B.Lz[i]; P[o + 3] = S[i] * (1.45 + .22 * B.Lar[i]) + (p >= 0 ? B.Lk[i] * .3 : 0); for (let q = 0; q < 4; q++) { a1[o + q] = N[q]; a2[o + q] = N[q + 4]; } n++; }
    this.gl.instanceCount = n; this.lm.visible = n > 0; this.iP.needsUpdate = this.i1.needsUpdate = this.i2.needsUpdate = this.tL.needsUpdate = true;
    // small ones, far to near by 512 steps of distance
    const np = B.np, cn = this.cnt, key = this.key, px = c.position.x, py = c.position.y, pz = c.position.z, fx = -e[8], fy = -e[9], fz = -e[10]; cn.fill(0); for (let i = 0; i < np; i++) { const d = (B.x[i] - px) * fx + (B.y[i] - py) * fy + (B.z[i] - pz) * fz, k = 511 - min(511, max(0, d * 64 | 0)); key[i] = k; cn[k + 1]++; } for (let i = 0; i < 512; i++) cn[i + 1] += cn[i]; for (let i = 0; i < np; i++) this.ord[cn[key[i]]++] = i;
    const A = this.iA.array, Q = this.iB.array, C = this.iC.array, Z = this.iV.array, sh0 = this.shut, vx = this.cv.x, vy = this.cv.y, vz = this.cv.z; for (let q = 0; q < np; q++) { const i = this.ord[q], o = q * 4; A[o] = B.x[i]; A[o + 1] = B.y[i]; A[o + 2] = B.z[i]; A[o + 3] = B.d[i]; { const u = q * 3; Z[u] = (B.cx[i] + B.rx[i] + B.tx[i] - vx) * sh0; Z[u + 1] = (B.cy[i] + B.ry[i] + B.ty[i] - vy) * sh0; Z[u + 2] = (B.cz[i] + B.rz[i] + B.tz[i] - vz) * sh0; } Q[o] = B.n[i]; Q[o + 1] = B.sp[i]; Q[o + 2] = B.n0[i]; Q[o + 3] = B.d0[i]; C[o] = B.age[i] < .09 && B.n0[i] === 0 ? B.age[i] / .09 : B.ex[i]; C[o + 1] = B.seed[i]; C[o + 2] = eE(B.d[i]); C[o + 3] = min(1, max(0, (B.end - B.y[i]) / .8)); if (this.s) this.iF.array[q] = min(1, B.fl[i] / .25); }
    this.gp.instanceCount = np; for (const a of [this.iA, this.iB, this.iC]) { a.clearUpdateRanges(); a.addUpdateRange(0, np * 4); a.needsUpdate = true; } this.iV.clearUpdateRanges(); this.iV.addUpdateRange(0, np * 3); this.iV.needsUpdate = true; if (this.s) { this.iF.clearUpdateRanges(); this.iF.addUpdateRange(0, np); this.iF.needsUpdate = true; } this.pm.visible = this.fm.visible = np > 0; if (this.s) this.mm.visible = np > 0 && !sh.uAb.value && this.s.y - c.position.y < 2.4 && !sh.uLow.value && this.s.y - c.position.y < (hypot(c.position.x - this.s.ox, c.position.z - this.s.oz) + .8) * tan(min(1.5, Math.asin(max(-1, min(1, -e[9]))) + c.fov * PI / 360));
    this.r.setRenderTarget(this.tv); this.r.render(this.vsc, c); this.r.setRenderTarget(null);
    this.r.clear(); this.r.render(this.scene, c);
  }
}
