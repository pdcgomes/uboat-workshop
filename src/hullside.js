// Where the sea meets the plating. Worked out on the graphics card in four steps: how high the water stands along each side, the waves the hull
// throws back, the film that runs down the steel, and the water flung up, which leaves as a sheet and tears into drops.
import * as THREE from '../vendor/three.module.min.js';
import { OCEAN_GLSL } from './ocean.js';
import { SKY_GLSL } from './sky.js';
import { WAKE_GLSL } from './wake.js';

const F = v => ({ value: v }), NL = 256, NH = 64, HZ = 32, H = 1.1, SKIN = { lo: 1.5, span: 5.4 };

/** Waves reflected by the hull: height, slope along and across. */
export const RIPPLE_GLSL = `uniform sampler2D uRipT; uniform vec4 uRip; uniform float uSideOn;
vec4 ripAt(vec2 p, float lod){ vec2 t=(p-uRip.xy)*uRip.zw; if(uSideOn<.01||t.x<0.||t.x>1.||t.y<0.||t.y>1.) return vec4(0.); return textureLod(uRipT,t,lod)*uSideOn; }`;
/** The waterline. Row 0: height on the hull (boat metres), climb rate, level inside the casing. Row 1: launch speed up and out, amount, splash. Row 2: cross flow, drift, run-up, gust. */
export const LINE_GLSL = `uniform sampler2D uLine; float lineX(float s, float sd){ return (clamp(s,${(.5 / NL).toFixed(6)},${(1 - .5 / NL).toFixed(6)})+(sd<0.?1.:0.))*.5; }
vec4 lineAt(float s, float sd, float row){ return textureLod(uLine,vec2(lineX(s,sd),(row+.5)/3.),0.); }`;
/** The film of water on the plating, for the hull's own paint. */
export const SKIN_GLSL = `uniform sampler2D uSkin; uniform float uSkinOn; ${LINE_GLSL}
vec4 skinAt(vec3 p){ float v=(p.y-uWl+${SKIN.lo.toFixed(2)})/${SKIN.span.toFixed(2)}; if(v<0.) return vec4(1.,0.,1.,0.); if(v>1.) return vec4(0.); return textureLod(uSkin,vec2(p.x/uBoatL,(clamp(v,.006,.994)+(p.z<0.?1.:0.))*.5),0.); }`;

const VS = 'precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const HEAD = 'precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform float dt, uU, uL, uTime, uWl; uniform sampler2D uHullTex, uNoise, uDeckY; float hullB(float s, float y){ return s<0.||s>1.?0.:textureLod(uHullTex,vec2(s,(y+6.)/10.5),0.).r; } float nz(vec2 u, float lod, int c){ return textureLod(uNoise,u,lod)[c]; } float deck(float s){ return textureLod(uDeckY,vec2(clamp(s,.004,.996),.5),0.).r; }\n';

const LINE = `uniform mat4 uBoat, uBoat0; uniform float uLevel, uFresh, uSlot; ${OCEAN_GLSL}${WAKE_GLSL}${RIPPLE_GLSL}${LINE_GLSL}
vec3 seaDisp(vec2 e){ return textureLod(uDisp[0],e/uPatch.x,0.).xyz+textureLod(uDisp[1],e/uPatch.y,1.2).xyz+textureLod(uDisp[2],e/uPatch.z,3.2).xyz; }
void main(){ float u=vUv.x*2., sd=u<1.?1.:-1., s=fract(u), x=s*uL; int row=int(gl_FragCoord.y); vec4 A=lineAt(s,sd,0.), B=lineAt(s,sd,1.), C=lineAt(s,sd,2.); if(uFresh>.5){ A=vec4(uWl,0.,0.,0.); B=vec4(0.); C=vec4(0.); }
 float y=A.x, D=deck(s), hb=max(hullB(s,min(y,D-.05)),.05); vec3 w=(uBoat*vec4(x,y,sd*hb,1.)).xyz; vec2 q=w.xz; for(int i=0;i<2;i++) q=w.xz-seaDisp(q+uScroll).xz; vec2 e=q+uScroll;
 if(row==0){ vec3 d=seaDisp(e); float sea=uLevel+d.y+wakeAt(w.xz,0.).x-w.y+y, up=sea+w.y-y+ripAt(w.xz,1.).x, y2=clamp(y+(up-w.y)/uBoat[1][1],-4.,D+.7); if(uFresh>.5){ o=vec4(y2,0.,y2,sea); return; }
  float rise=clamp((y2-y)/dt,-8.,8.), sill=D-uSlot, in_=A.z; in_+=y2>max(in_,sill)?(y2-in_)*(1.-exp(-dt*2.4)):(max(y2,sill-.05)-in_)*(1.-exp(-dt*(in_>sill?.75:9.))); o=vec4(y2,mix(A.y,rise,1.-exp(-dt/.09)),in_,sea); return; }
 float dz=textureLod(uDisp[0],e/uPatch.x,0.).z*.55+textureLod(uDisp[1],e/uPatch.y,1.2).z+textureLod(uDisp[2],e/uPatch.z,3.2).z; // long seas pass under a shallow hull, short ones are turned back
 if(row==2){ float was=lineAt(min(s+uU*dt/uL,1.),sd,2.).y, wall=((uBoat-uBoat0)*vec4(x,y,sd*hb,1.)).z/dt, v=uFresh>.5?0.:clamp((dz-was)/dt-wall,-4.,4.); float g=nz(vec2(e.x*.043,uTime*.061+sd*.3),2.,0)*.6+nz(vec2(e.x*.13,uTime*.13+sd*.17),3.6,1)*.4; o=vec4(mix(C.x,v,1.-exp(-dt/.09)),dz,max(C.z-dt*(.5+C.z*1.6),B.z*B.x*B.x/19.6*.9),g); return; }
 float push=uU*max(0.,(hullB(s-.008,y)-hullB(min(s+.008,1.),y))/(.016*uL)), slap=max(0.,-sd*C.x), g=smoothstep(.3,.68,C.w), fore=smoothstep(.74,.98,s), v=(max(0.,A.y-.45)*mix(.66,1.35,fore)+slap*mix(.4,.75,smoothstep(.04,.2,s))+push*(1.05+.5*fore))*mix(.28,1.5,g), am=smoothstep(.95,2.5,v)*step(y,D+.1)*smoothstep(.02,.06,s);
 o=vec4(v*(.72+.5*nz(vec2(e.x*.37,uTime*.31),5.,1)),v*(.16+.2*nz(vec2(e.x*.17,uTime*.2+.5),4.,0))+push*.75,am,max(B.w*exp(-dt*1.7),am*min(v*.4,1.3))); }`;

// Long-wave theory on a grid that stands still in the sea while the boat moves through it, so nothing is smeared by the motion. The hull is a wall: water
// arriving against it has nowhere to go and heaps up, then runs back out as a reflected wave; on the far side the same wall leaves a lee.
const RIP = `uniform sampler2D src; uniform ivec2 sh; uniform vec4 box; uniform float uAlong; ${LINE_GLSL}
ivec2 N; vec2 at(ivec2 q){ if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,N))) return vec2(0.); vec2 v=texelFetch(src,q,0).xy; v.y-=9.81*dt*v.x; return v; }
float open_(vec2 p){ float s=p.x/uL+.5, z=abs(p.y); if(z>4.6||s<0.||s>1.) return 1.; return clamp((z-hullB(s,min(lineAt(s,p.y,0.).x,deck(s)-.1)))/box.w+.5,0.,1.); }
void main(){ N=textureSize(src,0); ivec2 c=ivec2(gl_FragCoord.xy), k=c+sh; vec2 p=box.xy+(vec2(c)+.5)*box.zw; vec2 a=at(k), E=at(k+ivec2(1,0)), W=at(k-ivec2(1,0)), U=at(k+ivec2(0,1)), B=at(k-ivec2(0,1));
 float oo=1., oe=1., ow=1., ou=1., ob=1., src_=0.; if(abs(p.y)<5.){ oo=open_(p); oe=open_(p+vec2(box.z,0.)); ow=open_(p-vec2(box.z,0.)); ou=open_(p+vec2(0.,box.w)); ob=open_(p-vec2(0.,box.w)); float gz=(ou-ob)/(2.*box.w); if(gz!=0.){ float s=p.x/uL+.5, sd=p.y<0.?-1.:1.; vec4 Q=lineAt(s,sd,2.), A=lineAt(s,sd,0.); float ex=p.x+uAlong, boil=(nz(vec2(ex*.09,uTime*.12)+sd*.2,3.,1)+nz(vec2(ex*.21,uTime*.2)-sd*.3,4.2,2)-1.)*1.6;
   float push=uU*max(0.,(hullB(s-.008,A.x)-hullB(min(s+.008,1.),A.x))/(.016*uL)); src_=${H.toFixed(1)}*gz*(-Q.x+sd*(boil*(.07+.13*uU)+push*(Q.w-.45)*.9)); } }
 float lap=(min(oo,oe)*(E.y-a.y)-min(oo,ow)*(a.y-W.y))/(box.z*box.z)+(min(oo,ou)*(U.y-a.y)-min(oo,ob)*(a.y-B.y))/(box.w*box.w), h=a.x+dt*(src_-${H.toFixed(1)}*lap), f=a.y; h=mix(h,(E.x+W.x+U.x+B.x)*.25,.035*min(min(oe,ow),min(ou,ob)));
 if(oo<.5){ vec4 g=vec4(oe,ow,ou,ob)+.01; h=dot(g,vec4(E.x,W.x,U.x,B.x))/(g.x+g.y+g.z+g.w); f=dot(g,vec4(E.y,W.y,U.y,B.y))/(g.x+g.y+g.z+g.w); }
 vec2 b=min(vec2(c),vec2(N-c))*box.zw; float calm=exp(-dt*(.3+7.*(1.-smoothstep(0.,3.5,min(b.x,b.y))))); h-=dt*3.*sign(h)*max(abs(h)-.45,0.); o=vec4(clamp(h,-1.1,1.1)*calm,f*calm,0.,1.); }`;
const PACK = `uniform sampler2D src; uniform vec4 box; void main(){ ivec2 c=ivec2(gl_FragCoord.xy), N=textureSize(src,0)-1; float h=texelFetch(src,c,0).x, e=texelFetch(src,min(c+ivec2(1,0),N),0).x, w=texelFetch(src,max(c-ivec2(1,0),ivec2(0)),0).x, u=texelFetch(src,min(c+ivec2(0,1),N),0).x, b=texelFetch(src,max(c-ivec2(0,1),ivec2(0)),0).x; vec2 g=vec2(e-w,u-b)/(2.*box.zw); o=vec4(h*.5+(e+w+u+b)*.125,g,smoothstep(.22,.6,length(g))); }`;

// r: thickness of the film, g: foam in it, b: steel still wet from it
const FILM = `uniform sampler2D src; uniform float uSlot, uFresh; ${LINE_GLSL}
void main(){ float v=vUv.y*2., sd=v<1.?1.:-1., s=vUv.x, x=s*uL, y=uWl-${SKIN.lo.toFixed(2)}+fract(v)*${SKIN.span.toFixed(2)}; vec4 A=lineAt(s,sd,0.), B=lineAt(s,sd,1.), C=lineAt(s,sd,2.); vec4 c=texelFetch(src,ivec2(gl_FragCoord.xy),0); if(uFresh>.5) c=vec4(0.);
 float riv=textureLod(uNoise,vec2(x*.52,y*.035+sd*.2),2.).g*.6+textureLod(uNoise,vec2(x*1.3,y*.06),3.).b*.4, fall=(.12+1.9*c.r*c.r+.8*c.r)*mix(.25,1.5,smoothstep(.35,.7,riv))*dt/${SKIN.span.toFixed(2)}; float hi=sd>0.?.4985:.9985; vec4 p=uFresh>.5?vec4(0.):textureLod(src,vec2(s,min(vUv.y+fall*.5,hi)),0.); if(uFresh<.5){ float px=1./float(textureSize(src,0).x); p=mix(p,(textureLod(src,vec2(s+px,min(vUv.y+fall*.5,hi)),0.)+textureLod(src,vec2(s-px,min(vUv.y+fall*.5,hi)),0.))*.5,.3); }
 float r=p.r*exp(-dt*mix(1.5,.4,smoothstep(.35,.65,riv))), f=p.g*exp(-dt*1.3), rag=textureLod(uNoise,vec2(x*.23,uTime*.05+sd*.4),1.).r*.6+textureLod(uNoise,vec2(x*.8,uTime*.09),3.).g*.4, top=A.x+(C.z*1.25+.05)*mix(.15,1.7,smoothstep(.3,.7,rag)), e=y-top;
 float under=smoothstep(.03,-.03,e); f=max(f*(1.-.0*under),under*smoothstep(-.5-C.z,-.02,y-A.x)*(.12+.5*min(B.w,1.)+.2*smoothstep(.4,2.,abs(A.y)))); r=max(r,under);
 float sill=deck(s)-uSlot, q=clamp((A.z-max(A.x,sill))*2.2,0.,1.), sl=smoothstep(.13,.05,abs(y-sill+.06)); r=max(r,sl*smoothstep(.02,.3,q)*mix(.6,1.,riv)); f=max(f,sl*q*.5); o=vec4(r,f,max(p.b*exp(-dt*.045),smoothstep(.02,.2,r)),1.); }`;

const THROW = `uniform sampler2D uHist, uHullTex, uDeckY; uniform mat4 uInvBoat, uBoat; uniform float uL, uU, uT; ${LINE_GLSL}
vec4 histAt(float s, float sd, float t){ return textureLod(uHist,vec2(lineX(s,sd),t*${(HZ / NH).toFixed(4)}),0.); }
float hullB(float s, float y){ return s<0.||s>1.?0.:textureLod(uHullTex,vec2(s,(y+6.)/10.5),0.).r; }`;
const TONE = `uniform sampler2D uFoamPat, uDepth, uNoise, uScene; uniform vec2 uRes; uniform float uNear, uFar; float sceneZ(){ return uNear*uFar/(uFar-texture2D(uDepth,gl_FragCoord.xy/uRes).r*(uFar-uNear)); }
vec3 white(float lit){ return (uHor*.5+uZen*.5)*(.4+.5*lit)+uSunCol*uSunPow*(.03+.2*lit*lit*max(uSunDir.y,.15)); }`;
const SHEET_V = `precision highp float; precision highp sampler2D; ${THROW} varying vec4 vM; varying vec3 vW; varying float vUp, vZ;
void main(){ float s=position.x, sd=position.y, tau=1.15*position.z*position.z, born=uT-max(tau,.04); vec4 h=histAt(s,sd,born); float x=s*uL-uU*(tau*.5+.12*tau*tau); float s2=clamp(x/uL,0.,1.); vec4 A=lineAt(s2,sd,0.); float top=(uBoat*vec4(x,A.x,0.,1.)).y; float y0=mix((uBoat*vec4(s*uL,lineAt(s,sd,0.).x,0.,1.)).y,h.w,smoothstep(0.,.12,tau));
 float up=h.x*tau-4.905*tau*tau, y=y0+up-.05, yb=y-top+A.x; float z=max(hullB(s,A.x),hullB(s2,yb))+.03+h.y*tau; vW=vec3(x-uL*.5,y,sd*z); vM=vec4(s*uL,born,h.z,tau); vUp=y-top; vec4 c=viewMatrix*vec4(vW,1.); vZ=-c.z; gl_Position=projectionMatrix*c; }`;
const SHEET_F = `precision highp float; precision highp sampler2D; ${SKY_GLSL}${TONE} uniform float uSideOn; varying vec4 vM; varying vec3 vW; varying float vUp, vZ;
void main(){ float am=vM.z, tau=vM.w; if(am<.02) discard; vec2 m=vec2(vM.x,vM.y*1.5); vec4 a=texture2D(uFoamPat,m*.37), b=texture2D(uFoamPat,m*1.21+.3), c=texture2D(uFoamPat,m*3.3+.6); float web=a.r*.36+b.r*.34+c.r*.2+b.b*.1, body=a.b*.4+b.b*.35+c.b*.25;
 float age=tau/(.32+.6*am), thr=mix(-.1,.62,clamp(age,0.,1.))+.42*(1.-smoothstep(0.,.55,am)); float k=smoothstep(thr,thr+.16,mix(body,web,smoothstep(.25,.8,age)))*(1.-smoothstep(.85,1.5,age))*smoothstep(-.06,.03,vUp); k*=clamp((sceneZ()-vZ)*14.+.55,0.,1.)*smoothstep(.2,.6,vZ)*uSideOn; if(k<.01) discard;
 vec3 N=normalize(cross(dFdx(vW),dFdy(vW))); vec3 V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; vec2 g=(vec2(b.a,c.a)-.45); N=normalize(N+vec3(g.x,g.y*.6,g.x*g.y)*.9); float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y);
 float air=clamp(.25+age*.75+c.g*.4+b.r*.35-am*.1,0.,1.); vec3 glass=texture2D(uScene,clamp(gl_FragCoord.xy/uRes+N.xz*.02,.001,.999)).rgb*vec3(.72,.86,.86)+white(.3)*.12; glass=mix(glass,skyColor(R,3.),fr)+uSunCol*uSunPow*pow(max(dot(N,normalize(V+uSunDir)),0.),90.)*.5; float lit=clamp(.35+.5*dot(N,uSunDir)+.4*(c.b-.4),0.,1.);
 gl_FragColor=vec4(mix(glass,white(lit),air),k*mix(.55,.95,air)); }`;
// Every drop works out its own flight from the moment of its launch, so tens of thousands cost the processor nothing.
const DROP_V = `precision highp float; precision highp sampler2D; ${THROW} attribute vec4 aR; uniform float uPx, uPace; varying vec2 vU; varying vec4 vS; varying float vZ;
vec4 hash(float n){ return fract(sin(vec4(n,n+19.19,n+47.7,n+73.1)*vec4(12.9898,78.233,39.425,54.13))*vec4(43758.5453,23421.631,14375.59,35412.7)); }
void main(){ gl_Position=vec4(2.,2.,2.,1.); vU=position.xy; vS=vec4(0.); vZ=1.; float life=.7+aR.y*.85, k=floor((uT-aR.x*life)/life), born=k*life+aR.x*life, t=uT-born; vec4 r=hash(aR.z*91.7+mod(k,977.)*.731), q=hash(aR.w*57.3+mod(k,877.)*1.137); float s=r.x<.5?1.-r.y*r.y*.3:r.y, sd=r.z<.5?1.:-1.; if(t>1.8) return; vec4 h=histAt(s,sd,born); if(h.z<.04+q.x*.6) return;
 float e=(1.-exp(-.4*t))/.4, big=step(.45,q.y); vec3 v=vec3((r.w-.5)*1.1+uU*(.45+.15*q.z), h.x*(.62+.62*q.z), h.y*(.45+1.5*q.w)+.15); float x=s*uL-uU*t+v.x*e, y=h.w-.03+(v.y+24.5)*e-24.5*t, s2=clamp(x/uL,0.,1.); vec4 A=lineAt(s2,sd,0.); float top=(uBoat*vec4(x,A.x,0.,1.)).y; if(y<top-.12) return;
 float z=max(hullB(s,A.x)+.03+v.z*e,hullB(s2,y-top+A.x)+.03); vec4 c=viewMatrix*vec4(x-uL*.5,y,sd*z,1.); vZ=-c.z; vec3 vel=mat3(viewMatrix)*vec3(v.x*exp(-.4*t)-uU,(v.y+24.5)*exp(-.4*t)-24.5,sd*v.z); float sp=length(vel.xy); vec2 al=sp>.05?vel.xy/sp:vec2(0.,1.), ac=vec2(al.y,-al.x);
 float size=big>.5?(.08+.24*r.w*r.w)*(1.+2.2*t):.004+.013*r.w*r.w*r.w, px=vZ/uPx, show=min(1.,size/(px*.8)); size=max(size,px*.8); float st=big>.5?1.+min(sp*.1,.8):1.+min(sp*.22,1.6); float run=min(sp*uPace*.5,.2), len=size*st+run; show*=pow(size*st/len,.6); c.xy+=ac*position.x*size+al*position.y*len; vS=vec4(big,aR.w,show*show*smoothstep(0.,big>.5?.16:.05,t)*smoothstep(-.12,.02,y-top),t); gl_Position=projectionMatrix*c; }`;
const DROP_F = `precision highp float; precision highp sampler2D; ${SKY_GLSL}${TONE} uniform float uSideOn; varying vec2 vU; varying vec4 vS; varying float vZ;
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)))+vS.y*91.)*43758.5453); }
void main(){ float r=length(vU), a, lit=.8; if(r>1.) discard; if(vS.x<.5){ a=smoothstep(1.,.45,r); lit=.6+.4*vU.y; }
 else { a=0.; for(int k=0;k<2;k++){ float n=k==0?11.:21.; vec2 g=(vU*.5+.5)*n+float(k)*3.7+vS.y*20., i=floor(g), f=g-i, h=h2(i); float R=mix(.08,.24,h.x*h.x*h.x)*(1.-.3*vS.w), keep=step(.42+r*.55,fract(h.x*7.3+h.y*3.1)); vec2 d=(f-.3-h*.4)*vec2(1.,.5); a=max(a,keep*smoothstep(R,R*.35,length(d))); } float web=texture2D(uFoamPat,vU*.09+vS.y*7.).r; a=max(a,smoothstep(.5+r*.4+vS.w*1.5,.75+r*.4+vS.w*1.5,web)*.6); }
 a*=vS.z*uSideOn*clamp((sceneZ()-vZ)*12.+.5,0.,1.)*smoothstep(.2,.7,vZ); if(a<.01) discard; gl_FragColor=vec4(white(lit),a*mix(.7,.8,vS.x)); }`;
// Water pouring from the flood slots when the sea drops away and the casing empties
const POUR_V = `precision highp float; precision highp sampler2D; ${THROW} attribute vec4 aS; varying vec4 vM; varying float vZ, vQ;
void main(){ float s=(aS.x+position.x*aS.y)/uL, sd=aS.w, D=textureLod(uDeckY,vec2(s,.5),0.).r, y0=D-aS.z; vec4 A=lineAt(aS.x/uL,sd,0.); float head=A.z-max(A.x,y0-.06), q=clamp(head*2.6,0.,1.), drop=max(y0-A.x+.12,0.), T=sqrt(2.*drop/9.81), t=T*position.y, v=.05+.5*sqrt(max(0.,19.62*head))*smoothstep(0.,.18,head); vec4 r=textureLod(uNoise_,vec2(aS.x*.37+position.x*.11,uT*.35),0.); v*=.65+.7*r.r;
 float y=y0-4.905*t*t, x=(s*uL)-(position.x*aS.y)*.12*position.y-uU*.02*t, z=max(hullB(s,y0)+.01+v*t,hullB(s,y)+.02); vM=vec4(position.x*aS.y,t,position.y,aS.x); vQ=q*step(.03,drop); vec4 c=viewMatrix*uBoat*vec4(x,y,sd*z,1.); vZ=-c.z; gl_Position=vQ<=0.?vec4(2.,2.,2.,1.):projectionMatrix*c; }`.replace('attribute vec4 aS;', 'attribute vec4 aS; uniform sampler2D uNoise_;');
const POUR_F = `precision highp float; precision highp sampler2D; ${SKY_GLSL}${TONE} uniform float uSideOn, uT, uSlotW; varying vec4 vM; varying float vZ, vQ;
void main(){ float x=vM.x+vM.w*3.1, d=uT-vM.y; vec4 a=texture2D(uFoamPat,vec2(x*.8,d*.17)), b=texture2D(uFoamPat,vec2(x*2.1,d*.42)+.3); float n=texture2D(uNoise,vec2(x*.55,d*.13)).g*.5+a.b*.3+b.b*.2, thr=mix(.52,.08,vQ)+vM.z*vM.z*.16; float k=smoothstep(thr,thr+.2,n)*(.75+.25*b.r)*uSideOn*(1.-smoothstep(.93,1.,vM.z)*.6)*clamp((sceneZ()-vZ)*16.+.7,0.,1.); if(k<.01) discard; float air=clamp(b.r*.65+a.r*.35+vM.z*.45-.05,0.,1.); vec3 g=texture2D(uScene,gl_FragCoord.xy/uRes+(b.ga-.4)*.012).rgb*.8+white(.5)*.22; gl_FragColor=vec4(mix(g,white(.45+.5*b.b),air),k*mix(.5,.9,air)); }`;

/** Where the flood slots are: [x, half width, depth below the deck edge], in step with the openings in hullPaint. */
export function slotsOf(b) {
  const o = []; if (b.form) { for (let i = 0; i < 32; i++) o.push([62.7 - (i + .5) * 1.535, i === 15 || i === 28 ? .34 : .64, 1.02]); for (let x = 8.79; x < 12.7; x += 1.18) o.push([x, .44, .97]); for (let x = 63.235; x < 64.4; x += .47) o.push([x, .15, 1.02]); for (let x = 65.575; x < 69.6; x += 1.15) o.push([x, .42, .9]); o.push([71.1, .44, .82], [72.5, .44, .82]); }
  else if (b.tower.fin) for (let x = Math.ceil(b.L * .1 / 2.2) * 2.2 + 1.1; x < b.L * .93; x += 2.2) o.push([x, .47, 1.9]);
  else for (let x = Math.ceil(b.L * .1 / .62) * .62; x < b.L * .93; x += .62) o.push([x, .21, .68]);
  return o;
}

export class HullSide {
  constructor(renderer, U, { rip = [768, 224], skin = [1024, 224], drops = 20000, cols = 320 } = {}) {
    this.r = renderer; this.U = U; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const fine = renderer.extensions.has('EXT_color_buffer_float') && renderer.extensions.has('OES_texture_float_linear') ? THREE.FloatType : THREE.HalfFloatType, rt = (w, h, type = fine, o = {}) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }), two = (...a) => [rt(...a), rt(...a)];
    this.line = two(NL * 2, 3); this.rip = two(...rip, fine, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.out = rt(...rip, THREE.HalfFloatType, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.skin = two(...skin, THREE.HalfFloatType); this.hist = rt(NL * 2, NH, fine, { wrapT: THREE.RepeatWrapping }); this.li = this.ri = this.si = 0; this.t = 0; this.row = 0; this.idle = 9; this.cell = null;
    const m4 = () => ({ value: new THREE.Matrix4() }); Object.assign(U, { uLine: F(this.line[0].texture), uRipT: F(this.out.texture), uRip: { value: new THREE.Vector4(0, 0, 1, 1) }, uSideOn: F(0), uBoat: m4(), uHist: F(this.hist.texture), uDeckY: F(null), uU: F(0), uT: F(0), uPx: F(600), uPace: F(.016) });
    const own = { dt: F(.016), uU: U.uU, uL: U.uL, uTime: U.uTime, uWl: F(1.77), uHullTex: U.uHullTex, uNoise: U.uNoise, uDeckY: U.uDeckY, uLine: F(null), uSlot: F(1.02), uFresh: F(1), src: F(null) }, raw = (fs, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...own, ...u }, vertexShader: VS, fragmentShader: HEAD + fs }); this.own = own;
    const pick = (...k) => Object.fromEntries(k.map(n => [n, U[n]])); this.mLine = raw(LINE, { uBoat: U.uBoat, uBoat0: m4(), ...pick('uLevel', 'uDisp', 'uSlope', 'uPatch', 'uScroll', 'uWkA', 'uWkB', 'uWk', 'uWakeOn', 'uRipT', 'uRip', 'uSideOn') });
    this.box = { value: new THREE.Vector4() }; this.mRip = raw(RIP, { sh: { value: new THREE.Vector2() }, box: this.box, uAlong: F(0) }); this.mPack = raw(PACK, { box: this.box }); this.mFilm = raw(FILM, {}); this.mHist = raw(`uniform float uLevel; uniform mat4 uBoat; ${LINE_GLSL} void main(){ float u=vUv.x*2., sd=u<1.?1.:-1., s=fract(u); vec4 B=lineAt(s,sd,1.); o=vec4(B.xyz,(uBoat*vec4(s*uL,lineAt(s,sd,0.).x,0.,1.)).y); }`, pick('uLevel', 'uBoat'));
    const show = (g, v, f, order) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uNoise_: U.uNoise }, vertexShader: v, fragmentShader: f })); m.frustumCulled = false; m.renderOrder = order; return m; };
    { const p = [], ix = [], R = 22; for (const sd of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= cols; i++) for (let j = 0; j <= R; j++) p.push((i + .5) / (cols + 1), sd, j / R); for (let i = 0; i < cols; i++) for (let j = 0; j < R; j++) { const a = o + i * (R + 1) + j, b = a + R + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.sheet = show(g, SHEET_V, SHEET_F, 3); }
    { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = drops; g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: drops * 4 }, Math.random), 4)); this.drop = show(g, DROP_V, DROP_F, 4); }
    this.group = new THREE.Group(); this.group.add(this.sheet, this.drop); this.show = show;
  }
  pass(m, t, y0 = 0, rows = 0) { const r = this.r; this.quad.material = m; if (rows) { t.viewport.set(0, y0, t.width, rows); t.scissor.set(0, y0, t.width, rows); t.scissorTest = true; } r.setRenderTarget(t); r.render(this.scene, this.cam); if (rows) { t.viewport.set(0, 0, t.width, t.height); t.scissorTest = false; } }
  setBoat(o) {
    const b = o.boat, S = slotsOf(b), U = this.U; this.b = b; U.uDeckY.value = o.hull.u.uDeckY.value; this.own.uWl.value = b.wl; this.own.uSlot.value = b.form ? 1.02 : b.tower.fin ? 1.9 : .68; this.idle = 9;
    if (this.pour) { this.group.remove(this.pour); this.pour.geometry.dispose(); this.pour.material.dispose(); }
    const g = new THREE.InstancedBufferGeometry(), p = [], ix = [], A = 6, B = 9; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) p.push(i / A * 2 - 1, j / B, 0); for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, c = a + B + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(S.flatMap(s => [[...s, 1], [...s, -1]]).flat()), 4)); g.instanceCount = S.length * 2; this.pour = this.show(g, POUR_V, POUR_F, 3); this.group.add(this.pour);
    this.hu = o.hull.u; this.lay(0);
  }
  /** Hands the film to the hull's paint. */
  lay(on) { const h = this.hu; if (!h) return; h.uSkin.value = this.skin[this.si].texture; h.uLine.value = this.line[this.li].texture; h.uSkinOn.value = on; }
  step(dt, o, V, on) {
    const U = this.U, r = this.r, own = this.own, old = r.getRenderTarget(), ac = r.autoClear, fresh = this.idle > .5, w = this.rip[0].width, h = this.rip[0].height, b = this.b; this.idle = 0; r.autoClear = false; U.uU.value = V; U.uSideOn.value = on; this.t += dt; U.uT.value = this.t % 4096; own.uFresh.value = fresh ? 1 : 0; own.dt.value = Math.min(dt, .1);
    this.mLine.uniforms.uBoat0.value.copy(fresh ? o.root.matrixWorld : U.uBoat.value); U.uBoat.value.copy(o.root.matrixWorld);
    if (fresh) { const c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setClearColor(0, 0); for (const t of [...this.rip, this.out, this.hist]) { r.setRenderTarget(t); r.clear(true, false, false); } r.setClearColor(c, a); }
    // the grid stays put in the sea and is renumbered as the boat moves on
    const dx = (b.L + 26) / w, dz = 32 / h, sx = U.uScroll.value.x, I = Math.floor((-b.L / 2 - 16 + sx) / dx), sh = fresh || this.cell === null ? 0 : I - this.cell; this.cell = I; this.box.value.set(I * dx - sx, -16, dx, dz); this.mRip.uniforms.uAlong.value = sx % 4096;
    own.uLine.value = this.line[this.li].texture; this.li ^= 1; this.pass(this.mLine, this.line[this.li]); own.uLine.value = U.uLine.value = this.line[this.li].texture;
    const n = Math.min(6, Math.max(1, Math.ceil(own.dt.value / .019))), full = own.dt.value; own.dt.value = full / n; for (let i = 0; i < n; i++) { this.mRip.uniforms.sh.value.set(i ? 0 : sh, 0); own.src.value = this.rip[this.ri].texture; this.ri ^= 1; this.pass(this.mRip, this.rip[this.ri]); } own.dt.value = full;
    own.src.value = this.rip[this.ri].texture; this.pass(this.mPack, this.out); U.uRip.value.set(I * dx - sx, -16, 1 / (dx * w), 1 / 32);
    own.src.value = this.skin[this.si].texture; this.si ^= 1; this.pass(this.mFilm, this.skin[this.si]); this.lay(1);
    const now = Math.floor(this.t * HZ); for (let k = Math.max(this.row + 1, now - NH + 1); k <= now; ) { const y = k % NH, m = Math.min(now - k + 1, NH - y); this.pass(this.mHist, this.hist, y, m); k += m; } this.row = now;
    r.setRenderTarget(old); r.autoClear = ac;
  }
  /** Called when the sea is out of sight or the boat is under it. */
  rest(dt) { this.idle += dt; this.U.uSideOn.value = 0; if (this.idle > .5 && this.hu) this.hu.uSkinOn.value = 0; }
  dispose() { [...this.line, ...this.rip, ...this.skin, this.out, this.hist].forEach(t => t.dispose()); [this.mLine, this.mRip, this.mPack, this.mFilm, this.mHist].forEach(m => m.dispose()); this.quad.geometry.dispose(); for (const m of this.group.children) { m.geometry.dispose(); m.material.dispose(); } }
}
