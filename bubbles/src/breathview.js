// Drawing a breath. Big bubbles: one formula for the distance to all neighbouring surfaces, walked along the ray, so that two that join or part do it by a neck.
// Small ones: each a flat spheroid worked out in its own little square: reflected, and refracted twice, exactly. Froth lights froth through the share of air on the grid.
import * as T from '../../vendor/three.module.min.js';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { SEA } from './view.js';
import { NL, NP, NSUB } from './breath.js';
const { sqrt, min, max, tan, atan, sin, cos, PI, hypot, abs, exp } = Math;

// the shape without its waves, in units of the half width: used here to find the half width that holds the air
function body(q, y, E, c, e) { const k0 = hypot(q, y / E), k1 = hypot(q, y / E / E) || 1e-6, d1 = k0 * (k0 - 1) / k1, th = 2 * atan((2 * max(E, .12) - e) / (1 - e)), r0 = (1 - e) / sin(th), h = r0 * cos(th), Rt = r0 + e, yy = y + h + .5 * (Rt - h) - .1, w = r0 * sin(th), s = max((h - r0) * q * q + w * w * (h + r0 - 2 * yy), h * q - w * yy), d2 = (s < 0 ? hypot(q, yy) - r0 : q < w ? h - yy : hypot(q - w, yy - h)) - e; return d1 + (d2 - d1) * c; }
const WE = 12, WC = 6, WF = new Float32Array(WE * WC); for (let i = 0; i < WE; i++) for (let j = 0; j < WC; j++) { const E = .16 + 1.24 * i / (WE - 1), c = j / (WC - 1); let V = 0; const n = 60, H = 2.6; for (let a = 0; a < n; a++) for (let b = 0; b < 2 * n; b++) { const q = (a + .5) / n * 1.3, y = ((b + .5) / n - 1) * H / 1.6; if (body(q, y, E, c, .07) < 0) V += 2 * PI * q * 1.3 / n * H / 1.6 / n; } WF[i * WC + j] = (V / (4 / 3 * PI)) ** (-1 / 3); }
const wf = (E, c) => { const x = min(max((E - .16) / 1.24, 0), .9999) * (WE - 1), y = min(max(c, 0), .9999) * (WC - 1), i = x | 0, j = y | 0, a = x - i, b = y - j; return (WF[i * WC + j] * (1 - a) + WF[(i + 1) * WC + j] * a) * (1 - b) + (WF[i * WC + j + 1] * (1 - a) + WF[(i + 1) * WC + j + 1] * a) * b; };

const COMMON = /* glsl */`
precision highp sampler3D;
uniform sampler3D tAir; uniform vec4 uBox; uniform float uHaze,uEy,uLow;
const float N=1.34;
float fres(float ci, float n){ float s2=n*n*(1.-ci*ci); if(s2>=1.) return 1.; float ct=sqrt(1.-s2); float a=(n*ci-ct)/(n*ci+ct), b=(ci-n*ct)/(ci+n*ct); return .5*(a*a+b*b); }
/* place -> cell of the uneven grid */
float ax(float x){ float a=abs(x), n=a<uBox.x ? a/uBox.x*6. : 6.+log(1.+(a-uBox.x)*uBox.y)*uBox.z; return .5+sign(x)*n/float(NXG); }
vec2 airAt(vec3 p){ vec3 q=vec3(ax(p.x),ax(p.z),(p.y-uBox.w)/(float(NYG)*.05)); if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return vec2(0.,1.); return textureLod(tAir,q,0.).rg; }
/* froth: light that came from above, scattered many times, comes out pale and loses little */
vec3 froth(float lit){ return vec3(.24*lit,.86*(.6+.4*lit),1.22)*lit; }
/* the cloud as a big one mirrors and bends it: a dim blue glow and in it single flecks, one to a cell that travels with the cloud, as many as there is air */
vec3 h3(vec3 c){ c=fract(c*vec3(.1031,.1030,.0973)); c+=dot(c,c.yxz+33.33); return fract((c.xxy+c.yxx)*c.zyx); }
float bead(vec3 P, vec3 d, float h, float a){ vec3 q=P/h, c=floor(q), r=h3(c+17.); vec3 o=c+.25+.5*r-q; float l=length(cross(o,d)), s=.07+.16*r.x*r.y; vec3 g=abs(q-c-.5); return smoothstep(s,s*.45,l)*smoothstep(r.z,r.z+.2,a)*smoothstep(.5,.36,max(g.x,max(g.y,g.z)))*(.35+.65*r.y); } /* nothing starts or stops at once: faded with the air and at the walls of the cell */
vec4 cloud(vec3 p, vec3 d){ float t=0., s=.035; vec3 c=vec3(0.); float T=1., up=mix(1.,.5,smoothstep(.15,.9,d.y)); vec3 E=vec3(0.,uEy,0.); for(int i=0;i<5;i++){ if(uLow>.5&&i>2) break; t+=s*.5; vec3 q=p+d*t; vec2 a=airAt(q); t+=s*.5; float x=a.x*22.*s, k=exp(-x), h=.55*s, b=0.; if(a.x>.02){ b=bead(q-E,d,h,min(x*2.2+.25,1.)); b=max(b,bead(q-E+d*h+h*.37,d,h,min(x*2.2+.25,1.))); } vec3 f=froth(a.y)*up; c+=T*((1.-k)*f*vec3(.10,.22,.28)+b*2.2*f); T*=k*(1.-.8*b); s*=1.7; } return vec4(c,T); }
/* the sea without its fine ripples, for the small ones */
vec3 seaL(vec3 d){ float y=d.y; vec3 c=mix(vec3(.0009,.010,.022),vec3(.0022,.030,.066),smoothstep(-1.,-.45,y)); c=mix(c,vec3(.0048,.062,.140),smoothstep(-.60,.02,y)); c=mix(c,vec3(.014,.165,.350),smoothstep(-.12,.42,y)); c=mix(c,vec3(.045,.285,.500),smoothstep(.28,.66,y)); c=mix(c,vec3(.120,.500,.760),smoothstep(.60,.74,y)); float s=max(dot(d,uSun),0.); return c+(vec3(.10,.46,.60)*pow(s,10.)*.55+vec3(.62,1.,1.05)*(2.*pow(s,22.)+8.*pow(s,200.)))*smoothstep(.45,.75,y); }
/* the light a bubble bends and mirrors. The picture behind shows the window of the sky toned down; the light itself is far brighter in the window and, just outside it, the surface mirrors the deep */
float gW=1.; /* looking up into the bright, the picture is toned for it (as a camera does), so the window is not brighter in a bubble than behind it */
void tone(vec3 V){ gW=1.-.7*smoothstep(.12,.55,V.y); }
vec3 lit(vec3 c, float y){ float w=smoothstep(.60,.70,y); return c*mix(1.,.62,smoothstep(.10,.50,y))*(1.+2.4*w*gW)+vec3(-.02,.05,.10)*w*gW; }
vec3 seaB(vec3 d){ return lit(seaL(d),d.y); }
/* froth seen in a bubble is made of flecks too: here and there bright, mostly dim; mean about 1 */
vec3 fleck(vec3 d, float s){ float a=sin(d.x*7.+s)*sin(d.y*11.+s*1.7)+sin(d.z*8.-s*2.3+d.y*3.)*.6; float b=smoothstep(.45,1.25,a); return vec3(.05,.17,.22)+3.4*b; }
vec3 hazed(vec3 c, vec3 p){ vec3 d=p-cameraPosition; float l=length(d); return mix(seaL(d/l),c,exp(-l*uHaze)); }
`;
const PV = /* glsl */`
attribute vec4 iA,iB,iC; attribute float idx; uniform float uT,uPx,uSub; uniform vec3 uSun0; varying vec4 vN; varying vec3 vP; varying vec4 vS; varying vec3 vK; varying vec2 vL; uniform vec3 uRt,uUp;
${COMMON.replace(/\/\* the sea without[\s\S]*$/, '')}
float h1(float a){ return fract(sin(a*127.1+iC.y*311.7)*43758.5453); }
vec3 off(float i){ float a=h1(i+.13)*6.2831, z=h1(i+7.7)*2.-1., r=pow(h1(i+3.1),.4); float w=.7+1.6*h1(i+9.4); vec3 o=r*vec3(sqrt(1.-z*z)*cos(a),z,sqrt(1.-z*z)*sin(a)); return o+.28*vec3(sin(uT*w+a),sin(uT*w*.83+a*2.3),cos(uT*w*1.1+a*1.7)); }
void main(){
  float n=iB.x, n0=iB.z, e=iC.x*iC.x*(3.-2.*iC.x), k=idx; float g1=clamp(n-k,0.,1.), g0=clamp(n0-k,0.,1.); float d=iA.w, d0=iB.w;
  float D=mix(d0*g0, d*pow(g1,.333), e); vec3 o=off(k); if(n0>.5&&g0<.5){ o=mix(off(mod(k,max(floor(n0),1.))),o,e); }
  float hs=h1(k+5.5); D*=iC.w*(.55+.75*h1(k+6.6))*1.028; /* spread of sizes inside a parcel, its air kept on the whole */ vec3 p=iA.xyz+o*iB.y;
  /* path from side to side, 1.9 to 16 mm; amplitude about half a width: own estimate as in step 1 */
  float ph=uT*(19.+22.*hs)+hs*60., am=smoothstep(.0017,.0026,D)*(1.-.6*smoothstep(.008,.016,D)), h2=h1(k+2.2)*6.2831; vec2 dir=vec2(cos(h2),sin(h2)); p.xz+=dir*sin(ph)*am*.42*D;
  float tl=am*.5*cos(ph)+.25*(h1(k+8.8)-.5); vec3 nn=normalize(vec3(-dir.x*tl,1.,-dir.y*tl)); float E=iC.z+(.10*sin(ph*2.+hs*9.))*am*step(.003,D);
  vN=vec4(nn,E); float a=.5*D*pow(E,-.3333); vP=p; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float dist=max(-v.z,.01), px=a*uPx/dist; float sz=max(px,.62); vS=vec4(sz+.8,sz,min(1.,px*px/.3844),a);
  gl_PointSize=2.*(sz+.8); if(D<1e-5||k>=uSub) { gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; }
  vK=vec3(.16*smoothstep(.003,.009,D),uT*(9.+9.*hs)+hs*40.,uT*(14.+5.*h1(k+4.4))); vec2 air=airAt(p); vL=vec2(1.-exp(-max(air.x*22.-2.,0.)*.19),air.y);
}`;
const PF = /* glsl */`
varying vec4 vN; varying vec3 vP; varying vec4 vS; varying vec3 vK; varying vec2 vL; uniform vec3 uRt,uUp; uniform float uTap; ${SEA} ${COMMON}
vec3 V,n,rt,up,J,sky; float E,m,vn,occ,sd;
/* one ray: light that comes on top (rgb, times what it covers), share of the view it takes away (a) */
vec4 ray(vec2 q, float px){
  float an=atan(q.y,q.x), lob=vK.x*(sin(an*2.+vK.y)*.6+sin(an*3.-vK.y*1.7+vK.z)*.5); q/=1.+lob; vec3 o=rt*q.x+up*q.y; float on=dot(o,n), A=1.+m*vn*vn, B=dot(o,V)+m*on*vn, C=dot(o,o)+m*on*on-1., disc=B*B-A*C;
  float cov=clamp(.5-(.5*C-.5*B*B/A)*px/sqrt(1.+m*(on*on)/max(dot(o,o),.01)*(1.+m)),0.,1.); if(cov<.01) return vec4(0.); float s=(-B-sqrt(max(disc,0.)))/A; vec3 p=o+V*s, nr=normalize(p+m*dot(p,n)*n); nr=normalize(nr+vK.x*1.3*vec3(sin(p.z*4.1+vK.y),.4*sin(p.x*5.+vK.z),sin(p.x*3.7-vK.y*1.3))); float ci=max(-dot(V,nr),.02);
  float F=fres(ci,N); vec3 r=reflect(V,nr);
  vec3 c=mix(seaB(r)*sky,J*fleck(r,sd),occ*(1.-.7*smoothstep(.35,.75,r.y)))*F; float thru=0.;
  if(F<.999){ vec3 t=refract(V,nr,N); float tn=dot(t,n), l=-2.*(dot(p,t)+m*dot(p,n)*tn)/(1.+m*tn*tn); vec3 p2=p+t*l, n2=normalize(p2+m*dot(p2,n)*n); vec3 x=refract(t,-n2,1./N), y=reflect(t,-n2); float F2=fres(max(dot(t,n2),.02),1./N), w=smoothstep(.80,.97,dot(x,V));
    /* hardly bent: what is drawn already behind it is what one sees through it */ thru=(1.-F)*(1.-F2)*w; c+=(1.-F)*((1.-F2)*(1.-w)*mix(seaB(x)*sky,J*fleck(x,sd),occ*(1.-.7*smoothstep(.35,.75,x.y)))+F2*seaB(y)*sky); }
  return vec4(c,1.-thru)*cov; }
void main(){
  vec2 q=(gl_PointCoord*2.-1.)*vS.x/vS.y; q.y=-q.y; if(dot(q,q)>pow(1.1+.9/vS.y,2.)) discard; V=normalize(vP-cameraPosition); tone(V); n=vN.xyz; rt=normalize(uRt-V*dot(uRt,V)); up=cross(rt,V); E=vN.w; m=1./(E*E)-1.; vn=dot(V,n);
  occ=vL.x; sd=vK.y*.13+vK.z*.07; J=froth(vL.y)*mix(1.,.22,smoothstep(.15,.9,V.y)); /* from below one sees what comes through, not what comes back */ sky=vec3(mix(1.,vL.y,.6));
  /* small in the picture: four rays to a point, light added up before it is toned, so that a spark smaller than a point keeps its strength */
  vec4 c; if(vS.y<uTap&&uLow<.5){ vec2 h=vec2(.25,.12)/vS.y*1.; h=vec2(.30,.12)/vS.y; float P=vS.y*2.; c=.25*(ray(q+h,P)+ray(q-h,P)+ray(q+vec2(-h.y,h.x),P)+ray(q-vec2(-h.y,h.x),P)); } else c=ray(q,vS.y);
  c*=vS.z; if(c.a<.004) discard; float l=distance(vP,cameraPosition), k=exp(-l*uHaze); vec3 b=seaL(V); c.rgb=c.rgb*k+c.a*b*(1.-k); gl_FragColor=vec4(max(show(b*(1.-c.a)+c.rgb)-show(b)*(1.-c.a),0.),c.a); }`;
const LV = /* glsl */`attribute vec4 iP,iN1,iN2; uniform vec3 uRt,uUp; varying vec3 vP; flat varying vec4 vC,vN1,vN2; void main(){ vec3 V=normalize(iP.xyz-cameraPosition), rt=normalize(cross(V,vec3(uUp))), up=cross(rt,V); float R=iP.w; vP=iP.xyz-V*0.+(rt*position.x+up*position.y)*R*1.12; vC=iP; vN1=iN1; vN2=iN2; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const LF = /* glsl */`
varying vec3 vP; flat varying vec4 vC,vN1,vN2; uniform sampler2D tL; uniform mat4 uVP; uniform float uPx; ${SEA} ${COMMON}
int ids[9]; int cnt; float dd[9], kM=0.;
vec4 tx(int i,int r){ return texelFetch(tL,ivec2(i,r),0); }
float ripple(vec2 q, float a, float sd, out float rim){ /* gravity-capillary waves, each at its own true pace */ float s=0., w=0.; float an=sd*40.; for(int i=0;i<6;i++){ float k=2.6*pow(1.52,float(i)), kk=k/a, om=sqrt(9.81*kk+7.1e-5*kk*kk*kk); an+=2.39996; float v=sin(dot(q,vec2(cos(an),sin(an)))*k-om*uT*(mod(float(i),2.)<.5?1.:-1.)+sd*float(i+1)*17.); s+=v*pow(k,-1.05); if(i<5) w+=v*pow(k,-.9); } rim=w; return s; }
float lump(int i, vec3 p){
  vec4 A=tx(i,0); vec3 r=p-A.xyz; float L=length(r); if(L>A.w*2.+kM) return L-A.w*1.5; /* the short way only beyond the reach of a neck, or its edge shows as a line */ vec4 B=tx(i,1), g=tx(i,2), m=tx(i,3); vec3 n=B.xyz, ex=normalize(vec3(n.y,-n.x,0.)), ez=cross(ex,n); vec3 q=vec3(dot(r,ex),dot(r,n),dot(r,ez))/A.w; float E=B.w,c=g.x,e=.07;
  vec3 u=q/(length(q)+.02); float l=(5.*u.y*u.y-1.)*(m.x*u.x+m.y*u.z)+1.5*(m.z*(u.x*u.x-u.z*u.z)+2.*m.w*u.x*u.z); l*=1.-.72*c*smoothstep(-.2,.35,u.y); q/=1.+l*.8;
  float th=2.*atan((2.*max(E,.12)-e)/(1.-e)), sn=sin(th), r0=(1.-e)/sn, h=r0*cos(th), Rt=r0+e, w=1.-e, d2=0.;
  float k0=length(q/vec3(1.,E,1.)), k1=length(q/vec3(1.,E*E,1.)), d1=k0*(k0-1.)/max(k1,.001);
  if(c>.01){ float y=q.y+h+.5*(Rt-h)-.1, x=length(q.xz), rm; float un=1.-smoothstep(h-e,h+.16,y); float rp=ripple(q.xz,A.w,g.z,rm)*g.w; y-=un*(rp*1.6+.10*(1.-x*x)*step(x,1.)); float rz=exp(-pow((y-h)/.13,2.))*smoothstep(.35,.95,x); x/=1.+rm*g.w*.75*rz; y+=rm*g.w*.5*rz;
    float s=max((h-r0)*x*x+w*w*(h+r0-2.*y),h*x-w*y); d2=(s<0.?length(vec2(x,y))-r0:x<w?h-y:length(vec2(x-w,y-h)))-e; }
  return mix(d1,d2,c)*A.w; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float map(vec3 p){ float d=1e3; for(int i=0;i<cnt;i++){ dd[i]=lump(ids[i],p); d=min(d,dd[i]); } for(int i=0;i<cnt;i++){ vec4 l=tx(ids[i],4); if(l.y<0.||l.x<1e-5) continue; for(int j=0;j<cnt;j++) if(ids[j]==int(l.y+.5)) d=min(d,smin(dd[i],dd[j],l.x)); } return d; }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)); }
vec3 env(vec3 p, vec3 d){ vec4 k=cloud(p,d); return k.rgb+k.a*lit(sea(d),d.y); }
void main(){
  vec3 o=cameraPosition, V=normalize(vP-o); tone(V); float R=vC.w; cnt=0; for(int i=0;i<8;i++){ float f=i<4?vN1[i]:vN2[i-4]; if(f>-.5){ ids[cnt]=int(f+.5); kM=max(kM,tx(ids[cnt],4).x); cnt++; } }
  vec3 oc=o-vC.xyz; float b=dot(oc,V), c=dot(oc,oc)-R*R, q=b*b-c; if(q<0.) discard; q=sqrt(q); float t=max(-b-q,.001), t1=-b+q, best=1e3, bt=t; bool hit=false;
  for(int i=0;i<56;i++){ if(uLow>.5&&i>31) break; float d=map(o+V*t), px=t/uPx; if(d<best*1.0){ if(d/t<best) { best=d/t; bt=t; } } if(d<px*.25){ hit=true; break; } t+=d*.72; if(t>t1) break; }
  float cov=1.; if(!hit){ cov=clamp(1.-best*uPx,0.,1.); if(cov<.02) discard; t=bt; }
  vec3 p=o+V*t; float e=max(R*.004,t/uPx*.7); vec3 n=nrm(p,e); float ci=-dot(V,n); if(ci<.03){ n=normalize(n-V*(.03+dot(V,n))); ci=max(-dot(V,n),.001); }
  float F=fres(ci,N); vec3 col=env(p,reflect(V,n))*F;
  if(F<.999){ vec3 r=refract(V,n,N); float s=R*.015; for(int i=0;i<44;i++){ if(uLow>.5&&i>23) break; float d=-map(p+r*s); if(d<R*.0006&&i>0) break; s+=max(d*.8,R*.0012); if(s>3.*R) break; } vec3 p2=p+r*s, n2=nrm(p2,max(e,R*.03)); float cc=dot(r,n2); if(cc<.03) n2=normalize(n2+r*(.03-cc)); cc=max(dot(r,n2),.001); float F2=fres(cc,1./N); vec3 x=refract(r,-n2,1./N); col+=(1.-F)*((1.-F2)*env(p2,x)+F2*lit(sea(reflect(r,-n2)),reflect(r,-n2).y)); }
  vec4 cp=uVP*vec4(p,1.); gl_FragDepth=cp.z/cp.w*.5+.5; gl_FragColor=vec4(show(hazed(col,p))*cov,cov); }`;

export class BreathView {
  constructor(canvas, B) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false;
    this.cam = new T.PerspectiveCamera(38, 1, .03, 60); this.ctl = new OrbitControls(this.cam, canvas); Object.assign(this.ctl, { enableDamping: true, enablePan: false, minPolarAngle: .05, maxPolarAngle: Math.PI - .05, minDistance: .12, maxDistance: 9 });
    const W = B.w, air = this.air = new Uint8Array(W.nx * W.nx * W.ny * 2), tex = this.tAir = new T.Data3DTexture(air, W.nx, W.nx, W.ny); tex.format = T.RGFormat; tex.type = T.UnsignedByteType; tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; for (let i = 1; i < air.length; i += 2) air[i] = 255; tex.needsUpdate = true;
    this.L = new Float32Array(NL * 5 * 4); this.tL = new T.DataTexture(this.L, NL, 5, T.RGBAFormat, T.FloatType); const core = W.X[W.nx / 2 + 6], gr = W.h[W.nx / 2 + 6] / W.h[W.nx / 2 + 5];
    const sh = this.sh = { uT: { value: 0 }, uSun: { value: new T.Vector3(.28, .93, -.22).normalize() }, tAir: { value: tex }, tL: { value: this.tL }, uBox: { value: new T.Vector4(core, (gr - 1) / (W.h[W.nx / 2 + 6]), 1 / Math.log(gr), W.y0) }, uHaze: { value: 1 / 13 }, uEy: { value: 0 }, uLow: { value: 0 }, uPx: { value: 1 }, uSub: { value: NSUB }, uTap: { value: 5 }, uRt: { value: new T.Vector3() }, uUp: { value: new T.Vector3() }, uVP: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() } };
    const defs = { NXG: W.nx, NYG: W.ny }, bl = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
    this.scene = new T.Scene(); const add = (m, o) => { m.frustumCulled = false; m.renderOrder = o; this.scene.add(m); return m; };
    add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: sh, depthTest: false, depthWrite: false, vertexShader: 'varying vec4 d; uniform mat4 uInv; void main(){ d=uInv*vec4(position.xy,1.,1.); gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: `varying vec4 d; ${SEA} void main(){ vec3 c=show(sea(normalize(d.xyz/d.w-cameraPosition))); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }` })), -10);
    const inst = (n, sz) => new T.InstancedBufferAttribute(new Float32Array(n * sz), sz).setUsage(T.DynamicDrawUsage);
    const g = this.gl = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.iP = inst(NL, 4); this.i1 = inst(NL, 4); this.i2 = inst(NL, 4); g.setAttribute('iP', this.iP); g.setAttribute('iN1', this.i1); g.setAttribute('iN2', this.i2);
    this.lm = add(new T.Mesh(g, new T.ShaderMaterial({ uniforms: sh, defines: defs, vertexShader: LV, fragmentShader: LF, depthWrite: true, ...bl })), 1);
    const h = this.gp = new T.InstancedBufferGeometry(), ix = new Float32Array(NSUB); for (let i = 0; i < NSUB; i++) ix[i] = i; h.setAttribute('position', new T.BufferAttribute(new Float32Array(NSUB * 3), 3)); h.setAttribute('idx', new T.BufferAttribute(ix, 1)); this.iA = inst(NP, 4); this.iB = inst(NP, 4); this.iC = inst(NP, 4); h.setAttribute('iA', this.iA); h.setAttribute('iB', this.iB); h.setAttribute('iC', this.iC);
    this.pm = add(new T.Points(h, new T.ShaderMaterial({ uniforms: sh, defines: defs, vertexShader: PV, fragmentShader: PF, depthWrite: false, ...bl })), 2);
    this.ord = new Uint32Array(NP); this.cnt = new Uint32Array(513); this.key = new Uint16Array(NP); this.tg = new T.Vector3(); this.nb = new Float32Array(8);
  }
  size(w, h, pr) { this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.h = h * pr; }
  glow(W) { // light that reaches each cell from above through the froth (two-stream: 1 / (1 + 3/4 (1 - g) tau), g = .85 for bubbles), and its share of air
    const { nx, S, A, op, hy } = W, a = this.air, ny = min(W.ny, W.used || W.ny); for (let l = 0; l < nx; l++) for (let i = 0; i < nx; i++) { let tau = 0; for (let j = ny - 1; j >= 0; j--) { const q = op[i + S * l + A * j] / 300, o = (i + nx * l + nx * nx * j) * 2; tau += q * 300 * hy; a[o] = min(255, sqrt(q) * 330); a[o + 1] = 255 / (1 + .13 * tau); } } this.tAir.needsUpdate = true; }
  draw(B, eE) {
    const c = this.cam, sh = this.sh; this.ctl.update(); const D = c.position.distanceTo(this.tg); c.near = min(.05, D * .1); c.far = 40; c.updateProjectionMatrix(); c.updateMatrixWorld(); const e = c.matrixWorld.elements; sh.uRt.value.set(e[0], e[1], e[2]); sh.uUp.value.set(e[4], e[5], e[6]); sh.uT.value = B.t; sh.uEy.value = B.ey || 0; sh.uPx.value = this.h / 2 / tan(c.fov * PI / 360); sh.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); sh.uInv.value.copy(sh.uVP.value).invert();
    if (B.w.gen !== this.gen) { this.gen = B.w.gen; this.glow(B.w); }
    // big ones
    const L = this.L, P = this.iP.array, a1 = this.i1.array, a2 = this.i2.array, X = NL * 4; let n = 0; const S = this.Sa || (this.Sa = new Float32Array(NL));
    for (let i = 0; i < NL; i++) { S[i] = 0; if (!B.on[i]) continue; const f = min(1, max(0, (B.end + 1.2 - B.Ly[i]) / .8)), V = B.Lms[i] * B.p0(B.Ly[i]) * f * f; if (V < 1e-10) continue; const E = max(exp(-B.Ls[i]), .17), cc = min(max(B.Lc[i], 0), 1), R = (V * .75 / PI) ** (1 / 3), a = R * wf(E, cc), o = i * 4; S[i] = a; L[o] = B.Lx[i]; L[o + 1] = B.Ly[i]; L[o + 2] = B.Lz[i]; L[o + 3] = a; const tx = sin(B.Ltx[i]), tz = sin(B.Ltz[i]), l = 1 / hypot(tx, 1, tz); L[X + o] = tx * l; L[X + o + 1] = l; L[X + o + 2] = tz * l; L[X + o + 3] = E; L[2 * X + o] = cc; L[2 * X + o + 2] = B.Lseed[i]; L[2 * X + o + 3] = .17 * min(1, a / .012); for (let k = 0; k < 4; k++) L[3 * X + o + k] = B.LA[o + k]; const p = B.Lp[i]; L[4 * X + o] = p >= 0 ? max(B.Lk[i], 0) : 0; L[4 * X + o + 1] = p; }
    for (let i = 0; i < NL; i++) { if (!S[i]) continue; const o = n * 4, N = this.nb; N.fill(-1); let k = 0; N[k++] = i; const p = B.Lp[i], pp = p >= 0 ? p : i; if (p >= 0 && S[p]) N[k++] = p; for (let j = 0; j < NL && k < 8; j++) if (j !== i && j !== p && S[j] && B.Lp[j] === pp) N[k++] = j; for (let j = 0; j < NL && k < 8; j++) if (S[j] && j !== i && j !== p && B.Lp[j] !== pp && hypot(B.Lx[i] - B.Lx[j], B.Ly[i] - B.Ly[j], B.Lz[i] - B.Lz[j]) < (S[i] + S[j]) * .95) N[k++] = j; P[o] = B.Lx[i]; P[o + 1] = B.Ly[i]; P[o + 2] = B.Lz[i]; P[o + 3] = S[i] * 1.45 + (p >= 0 ? B.Lk[i] * .3 : 0); for (let q = 0; q < 4; q++) { a1[o + q] = N[q]; a2[o + q] = N[q + 4]; } n++; }
    this.gl.instanceCount = n; this.lm.visible = n > 0; this.iP.needsUpdate = this.i1.needsUpdate = this.i2.needsUpdate = this.tL.needsUpdate = true;
    // small ones, far to near by 512 steps of distance
    const np = B.np, cn = this.cnt, key = this.key, px = c.position.x, py = c.position.y, pz = c.position.z, fx = -e[8], fy = -e[9], fz = -e[10]; cn.fill(0); for (let i = 0; i < np; i++) { const d = (B.x[i] - px) * fx + (B.y[i] - py) * fy + (B.z[i] - pz) * fz, k = 511 - min(511, max(0, d * 64 | 0)); key[i] = k; cn[k + 1]++; } for (let i = 0; i < 512; i++) cn[i + 1] += cn[i]; for (let i = 0; i < np; i++) this.ord[cn[key[i]]++] = i;
    const A = this.iA.array, Q = this.iB.array, C = this.iC.array; for (let q = 0; q < np; q++) { const i = this.ord[q], o = q * 4; A[o] = B.x[i]; A[o + 1] = B.y[i]; A[o + 2] = B.z[i]; A[o + 3] = B.d[i]; Q[o] = B.n[i]; Q[o + 1] = B.sp[i]; Q[o + 2] = B.n0[i]; Q[o + 3] = B.d0[i]; C[o] = B.age[i] < .09 && B.n0[i] === 0 ? B.age[i] / .09 : B.ex[i]; C[o + 1] = B.seed[i]; C[o + 2] = eE(B.d[i]); C[o + 3] = min(1, max(0, (B.end - B.y[i]) / .8)); }
    this.gp.instanceCount = np; for (const a of [this.iA, this.iB, this.iC]) { a.clearUpdateRanges(); a.addUpdateRange(0, np * 4); a.needsUpdate = true; } this.pm.visible = np > 0;
    this.r.clear(); this.r.render(this.scene, c);
  }
}
