// How the boat disturbs the sea: the wave pattern it makes, the foam carried along and behind it, and where water meets the hull.
import * as THREE from '../vendor/three.module.min.js';
import { noiseTexture } from './noise.js';
import { HEAD_GLSL } from './ocean.js';

const G = 9.81, NT = 160, NX = 96, DT = 1.36 / NT, NZ = 6, NS = 24, F = v => ({ value: v });
export const STATIONS = 48;
const STRIPS = 8;

/** The boat's waves at a point of the surface: height, and slope along and across. */
export const WAKE_GLSL = HEAD_GLSL + `uniform sampler2D uWkA, uWkB; uniform vec4 uWk; uniform float uWakeOn, uBowK;
vec3 wakeB(vec2 p, float lod){ if(uWakeOn<=.001) return vec3(0.); vec2 t=vec2((p.x-uWk.x)*uWk.y,abs(p.y)*uWk.z); if(t.x<0.||t.x>1.||t.y>1.) return vec3(0.); vec3 w=mix(textureLod(uWkA,t,lod).xyz,textureLod(uWkB,t,lod).xyz,uWk.w); w.z*=p.y<0.?-1.:1.; return w*uWakeOn*mix(1.,uBowK,smoothstep(-28.,-8.,p.x+uWk.x+190.)); }
vec3 wakeAt(vec2 p, float lod){ vec2 b=toBoat(p); vec3 w=wakeB(b,lod); if(uHd.z!=uHd.w){ float s=clamp((b.x-uWk.x-190.)/(1./uWk.y-214.),0.,1.); w*=(1.+.35*clamp(mix(uHd.w,uHd.z,s)/.17,-1.,1.)*clamp(b.y/5.,-1.,1.))*(1.-smoothstep(.03,.25,abs(uHd.z-uHd.w))*smoothstep(15.,90.,uWk.x+190.-b.x)); } /* in a turn: higher on the side that is pushed into the water, lower in its lee; and the pattern, which is that of a straight course, dies away astern, where it would swing over the sea with her */ w.yz=toSea(w.yz); return w; }`; // wakeB: the pattern in the boat's own axes, where it is kept; wakeAt: at a point of the sea, slopes in the sea's axes

/**
 * Foam is kept in coordinates that follow the plating: along the boat, and e metres out from where the hull meets the surface, finer close in.
 * The contact line is then always the edge of the map, however the sea rises and falls on the curved plating: foam moves out and in with the
 * water and can never be carried into the steel. Further out the map goes over into ordinary flat coordinates.
 */
export const FIT_GLSL = `uniform float uFoamG; float fitE(float z, float hb){ float e=max(z-hb,0.); e=max(z-hb*exp(-e/6.),0.); return max(z-hb*exp(-e/6.),0.); }
float fitV(float e, float sd, float Y){ return .5+sd*(uFoamG+(.5-uFoamG)*min((sqrt(.0144+3.52*e/Y)-.12)/1.76,1.)); }`;

const VS = 'precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const raw = (fs, uniforms) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms, vertexShader: VS, fragmentShader: 'precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; out vec4 o; ' + fs });

// Thin-ship theory (Michell, 1898): every slice of the hull pushes water aside and leaves a train of waves behind it. Adding the trains gives the
// Kelvin wake, with its true angle, wavelength and bow and stern systems, from nothing but the hull's shape and speed.
const WAVES = `uniform sampler2D tab; uniform float k0, hl; uniform vec3 box; uniform vec2 src[${NS}], bow;
float stem(float x, float y){ float s=hl-x, d=y-s*bow.y; return s<0.?0.:bow.x*(1.-exp(-s/1.5))*exp(-s/10.)*exp(-pow(d/(d>0.?.4+.06*s:.65+.13*s),2.)); }
float crest(float x, float y){ float s=hl-x, d=y-(.35*s+(bow.y-.35)*8.*(1.-exp(-s/8.))); return s<0.?0.:bow.x*smoothstep(2.,9.,s)*exp(-s/26.)*exp(-pow(d/(d>0.?.5+.05*s:.8+.1*s),2.)); }
void main(){ float x=box.x+vUv.x*box.y, y=vUv.y*box.z, s=hl-x; vec3 w=vec3(0.);
 if(s>0.){ float col=clamp(s/(2.*hl),0.,1.)*${NX - 1}.; int i=int(col); float fr=col-float(i);
  for(int j=0;j<${NT};j++){ float th=(float(j)+.5)*${DT.toFixed(6)}, c=cos(th), sn=sin(th), sc=1./c, tn=sn*sc, k=k0*sc*sc; vec4 P=mix(texelFetch(tab,ivec2(i,j),0),texelFetch(tab,ivec2(min(i+1,${NX - 1}),j),0),fr);
   for(int e=0;e<2;e++){ float X=e==0?s:max(0.,s-2.*hl), X0=e==0?s:s-2.*hl; vec2 A=e==0?P.xy:P.zw; float damp=exp(-k*X*.0035);
    for(int g=-1;g<2;g+=2){ float sg=float(g), ph=k*(c*X0+sg*y*sn), dp=k0*sc*(X0*tn+sg*y*(1.+2.*tn*tn))*${DT.toFixed(6)}/1.25, W=exp(-dp*dp)*damp; float C=cos(ph), S=sin(ph); w.x+=(A.x*C-A.y*S)*W; float d=-(A.x*S+A.y*C)*W*k; w.y-=d*c; w.z+=d*sg*sn; } } } }
 // the hump of water pushed up ahead of the stem and the hollow along the side, which travel with the boat
 for(int j=0;j<${NS};j++){ float dx=x-src[j].x, r2=dx*dx+y*y+6.5, r=sqrt(r2), r3=1./(r2*r), m=src[j].y/k0; w.x+=m*dx*r3; w.y+=m*(r3-3.*dx*dx*r3/r2); w.z-=m*3.*dx*y*r3/r2; }
 // thin-ship theory leaves out what the stem itself does: water climbs the plating just behind it, then leaves the hull as a steep crest running out and aft
 // and that crest does not end beside the bow: it goes on out and aft as one ridge, bending into the line of the diverging waves (19.5 degrees), and sinks slowly. Its height at the hull is left as it was
 { float h=stem(x,y)+crest(x,y); w.x+=h; w.y+=(stem(x+.2,y)+crest(x+.2,y)-h)/.2; w.z+=(stem(x,y+.2)+crest(x,y+.2)-h)/.2; }
 float fade=smoothstep(0.,.12,vUv.x)*smoothstep(1.,.97,vUv.x)*smoothstep(1.,.86,vUv.y); o=vec4(w*fade,1.); }`;

// Foam in the boat's own frame. r: fresh white water, g: old foam spread thin, b: air carried under the surface, which also marks churned water.
const FOAM = `uniform float uFk, uFh; uniform sampler2D uPrev, uNoise, uHullTex, uSta; uniform vec4 uFoamBox; uniform float dt, uU, uHalfL, uTime, uSea, uProp, uYaw, uBowS; uniform vec2 uScroll, px, uWayB; ${WAKE_GLSL}${FIT_GLSL} uniform sampler2D uLine, uRipT; uniform vec4 uRip;
vec4 lineAt(float s, float sd, float row){ return textureLod(uLine,vec2((clamp(s,.002,.998)+(sd<0.?1.:0.))*.5,(row+.5)/4.),0.); }
float hull(float s, float y){ return texture(uHullTex,vec2(s,(y+6.)/10.5)).r; }
vec4 sta(float s, float side){ float c=clamp(s*${STATIONS}.-.5,0.,${STATIONS - 1}.); int i=int(c), r=side<0.?1:0; return mix(texelFetch(uSta,ivec2(i,r),0),texelFetch(uSta,ivec2(min(i+1,${STATIONS - 1}),r),0),c-float(i)); }
vec4 prev(vec2 f, float on, float sd){ if(on>.5) f.y=sd>0.?max(f.y,.5+uFoamG):min(f.y,.5-uFoamG); return texture(uPrev,vec2(f.x,f.y*uFk)); }
float pot(vec2 q){ return texture(uNoise,q*.021+vec2(uTime*.004,0.)).r+.35*texture(uNoise,q*.074-vec2(0.,uTime*.009)).r; }
// The rows above the boat's own foam hold a second map in the same target (so the sea reads both through one sampler): the foam of breaking crests on 0.5 m texels, 128 m round the boat, fixed to the SEA (world xz + uScroll, both components; it knows nothing of the boat's heading) and moved in whole texels. After Crest (SIGGRAPH 2017): foam is born where the Jacobian of the summed displacement shows the surface folding, kept on the water and faded. Here only on the lee face of the high crests, where a breaker topples; r: the live front, which runs on with the crest, g: what it leaves on the water, b: how old that is (1 = 16 s).
uniform sampler2D uDisp[3]; uniform vec3 uPatch; uniform vec4 uFBox, uFWas; uniform vec3 uFSea; uniform vec4 uFAdv;
vec3 fD(vec2 q){ return textureLod(uDisp[0],q/uPatch.x,0.).xyz+textureLod(uDisp[1],q/uPatch.y,0.).xyz+textureLod(uDisp[2],q/uPatch.z,0.).xyz*.6; }
vec3 fOld(vec2 q){ vec2 u=(q-uFWas.xy)/uFWas.z+.5, e=smoothstep(vec2(0.),vec2(.02),u)*smoothstep(vec2(1.),vec2(.98),u); return texture(uPrev,vec2(clamp(u.x,.004,.996)*256.*px.x,(uFh+clamp(u.y,.004,.996)*256.)/(uFh+256.))).rgb*e.x*e.y; }
// Beside it in the same rows, a third: the TRACK, what the boat has left on the sea, fixed to the sea like the breakers' map (after the same scheme: a map that stays on the water and is moved under the viewer in whole texels). The boat's own map lies along her and holds only what is within 25 m of her line; in a turn the foam road, the churned strip and the smooth water leave it sideways. Here they are taken over where they lie under her map, and kept and aged by the same laws once she has gone on. uTBox: middle (sea x, z), span in metres, on; uTWas: the same a step ago.
uniform vec4 uTBox, uTWas; uniform float uTGate;
vec4 tOld(vec2 q){ float n=1./px.x-256.; vec2 u=(q-uTWas.xy)/uTWas.z+.5, e=smoothstep(vec2(0.),vec2(.02),u)*smoothstep(vec2(1.),vec2(.98),u); return texture(uPrev,vec2((256.+clamp(u.x*n,1.,n-1.))*px.x,(uFh+clamp(u.y,.004,.996)*256.)/(uFh+256.)))*e.x*e.y; }
void track(){ float n=1./px.x-256.; vec2 u=vec2((gl_FragCoord.x-256.)/n,(gl_FragCoord.y-uFh)/256.); if(uTBox.w<.5||uTWas.w<.5){ o=vec4(0.); return; } vec2 q=uTBox.xy+(u-.5)*uTBox.z, b=toBoat(q-uScroll); vec4 c=tOld(q); c=mix(c,(tOld(q+vec2(1.5,0.))+tOld(q-vec2(1.5,0.))+tOld(q+vec2(0.,1.5))+tOld(q-vec2(0.,1.5)))*.25,min(.5*dt,.2)); /* left alone, foam drifts apart: it spreads by some 4 m in half a minute */ float gone=1.-exp(-dt/1.9), Y=uFoamBox.w*.5, a=-uHalfL-b.x, ub=(b.x-uFoamBox.x)/uFoamBox.z, e=abs(b.y);
 o=vec4(c.r*(1.-gone),(c.g+c.r*gone*.55)*exp(-dt/(9.+9.*min(c.g*2.,1.))),(c.b+c.r*gone*.45)*exp(-dt/8.5),c.a*exp(-dt/14.)); /* aged as in the boat's map */
 if(a>6.&&ub>.01&&e<Y*.96){ float v=fitV(e,b.y<0.?-1.:1.,Y), sv=abs(v-.5)*2.; vec4 m=vec4(0.); for(int i=0;i<4;i++){ vec2 d=(vec2(float(i&1),float(i>>1))-.5)*vec2(.4,.8), bb=toBoat(q+toSea(d)-uScroll); m+=texture(uPrev,vec2((bb.x-uFoamBox.x)/uFoamBox.z,fitV(abs(bb.y),bb.y<0.?-1.:1.,Y)*uFk)); } /* her map is the finer one: the mean over this texel, not one point of it */ o=max(o,m*.25*smoothstep(6.,18.,a)*smoothstep(.01,.04,ub)*smoothstep(.96,.9,e/Y)*max(smoothstep(.7,.82,sv),uTGate)); } } /* taken over along the sides of her map always, under the whole of it astern only while she turns (uTGate): on a straight course nothing leaves sideways and the picture stays what it was */
void fine(){ if(gl_FragCoord.x>256.){ track(); return; } vec2 u=vec2(gl_FragCoord.x,gl_FragCoord.y-uFh)/256.; if(u.x>1.||uFWas.w<.5){ o=vec4(0.); return; } vec2 q=uFBox.xy+(u-.5)*uFBox.z; const float e=.5; vec3 x=(fD(q+vec2(e,0.))-fD(q-vec2(e,0.)))/(2.*e), z=(fD(q+vec2(0.,e))-fD(q-vec2(0.,e)))/(2.*e); float J=(1.+x.x)*(1.+z.z)-x.z*z.x, h=fD(q).y, lee=dot(vec2(x.y,z.y),uFAdv.zw), gate=smoothstep(uFSea.z,uFSea.z*1.7,h)*smoothstep(.1,-.1,lee);
 vec3 P=fOld(q); float fr=max(max(P.r,fOld(q-uFAdv.xy*dt).r*smoothstep(uFSea.x+.1,uFSea.x-.02,J))*exp(-dt*1.6),clamp((uFSea.x-J)*4.,0.,1.)*gate), g=max(P.g*exp(-dt*uFSea.y),fr); o=vec4(fr,g,fr>.25?0.:min(1.,P.b+dt/16.),1.); }
void main(){ if(gl_FragCoord.y>uFh){ fine(); return; } vec2 vUv=vec2(vUv.x,vUv.y/uFk); float side=vUv.y<.5?-1.:1., Y=uFoamBox.w*.5, tt=clamp((abs(vUv.y-.5)-uFoamG)/(.5-uFoamG),0.,1.), ep=Y*(.12*tt+.88*tt*tt), e=ep, px_=uFoamBox.x+vUv.x*uFoamBox.z, sx=(px_+uHalfL)/(2.*uHalfL), s=uHalfL-px_, a=-uHalfL-px_, on=step(0.,sx)*step(sx,1.);
 vec4 st=sta(sx,side)*on; vec4 la=lineAt(sx,side,0.)*on, lb=lineAt(sx,side,1.)*on, lf=lineAt(min(sx+uU*.0055,1.),side,1.)*on; st.x=min(la.x,2.3); st.y=max(la.y,0.); float hb=on*hull(sx,st.x), z=ep+hb*exp(-ep/6.); vec2 p=vec2(px_,side*z), q=toSea(p)+uScroll;
 // the stream, as seen from the plating. Against the steel the water is dragged along with the boat, in a layer that thickens towards the stern and trails off behind it; it works outwards slowly as it goes
 float lay=.12+.009*clamp(s,0.,2.*uHalfL), drag=exp(-ep/lay)*(on+step(0.,a)*exp(-max(a,0.)/25.)); vec2 v=vec2(-(uWayB.x+uYaw*p.y)*(1.-.6*drag),0.); /* the water past this point of the map: the boat's way through it, in her own axes (uWayB: forward, to starboard), and her turning (uYaw, rad/s, + to port); on a straight course -uU along */
 v.y=side*(uYaw*p.x-uWayB.y)*(1.-drag*on)+uU*(.13*exp(-max(s,0.)/11.)*step(0.,s)*exp(-ep/7.)+.035*exp(-ep/(2.5*lay))*on+.05*exp(-max(a,0.)/45.)*smoothstep(-6.,3.,a)*smoothstep(0.,2.5,z)*exp(-z*z/90.)); v.x-=uProp*uU*.3*exp(-max(a,0.)/22.)*smoothstep(-6.,0.,a)*exp(-z*z/5.);
 float churn=texture(uPrev,vec2(vUv.x,vUv.y*uFk)).b, E=.35, n0=pot(q); vec2 curl=vec2(pot(q+vec2(0.,E))-n0,-(pot(q+vec2(E,0.))-n0))/E*(.8+uU*.25*min(churn,1.)*exp(-max(a,0.)/70.)); curl.y*=side*mix(1.,smoothstep(0.,.6,ep),on); v+=curl;
 float e0=ep-v.y*dt, sd0=side; if(e0<0.){ if(on>.5) e0=0.; else { e0=-e0; sd0=-side; } } vec2 f=vec2(vUv.x-v.x*dt/uFoamBox.z,fitV(e0,sd0,Y)); vec4 c=prev(f,on,side); if(f.x<0.||f.x>1.||e0>Y) c=vec4(0.); float bl=.05+.1*min(churn,1.); c=mix(c,(prev(f+vec2(px.x,0.),on,side)+prev(f-vec2(px.x,0.),on,side)+prev(f+vec2(0.,px.y),on,side)+prev(f-vec2(0.,px.y),on,side))*.25,bl);
 float gone=1.-exp(-dt/1.9); vec3 k=vec3(c.r*(1.-gone), (c.g+c.r*gone*.55)*exp(-dt/(9.+9.*min(c.g*2.,1.))), (c.b+c.r*gone*.45)*exp(-dt/8.5));
 // In a turn the hull goes through the water askew: bow inwards, the stern swinging out. hit: how hard this side at this place is pushed into the water (+) or lies in the lee (-), from her sideways speed there against her speed ahead; a drift of 10 degrees counts as all. In the lee of the stern, on the inner side of the turn, the water she has just left wells up smooth: ka, kept in the map's fourth value and left behind with the rest
 float vz=uWayB.y-uYaw*clamp(px_,-uHalfL,uHalfL), hit=clamp(side*vz/(.17*max(uU,1.)),-1.,1.), lee=max(-hit,0.)*exp(-pow((px_+uHalfL-4.)/15.,2.))*smoothstep(.2,1.8,z)*exp(-z*z/70.), ka=c.a*exp(-dt/14.); ka+=(1.-ka)*(1.-exp(-lee*dt*1.6)); k.r*=exp(-lee*dt*2.5); k.g*=exp(-lee*dt*.8); { float xs=abs(hit)*on, far=smoothstep(2.,9.,ep), t=k.b*(1.-exp(-dt*1.3*xs)); k.b-=t; k.g=(k.g+t*.8)*exp(-dt*xs*far*.3); } /* what the hull leaves beside her as she goes askew is foam lying on the water, opening and thinning as she draws away from it, not aerated water as in the wake */
 // what makes foam; none is made far out to the side or well astern
 if(ep>14.||a>45.){ o=vec4(min(k,vec3(1.25,1.,1.3)),ka); return; }
 float n1=texture(uNoise,q*.055).r, n2=texture(uNoise,q*.21+uTime*.01).g, n3=texture(uNoise,q*.6).g, gate=smoothstep(.36,.72,n1*.45+n2*.35+n3*.2), vv=clamp(uU/8.6,0.,1.3), v2=vv*vv; vec3 w=wakeB(p,0.);
 float belt=exp(-pow(ep/.5,1.4))*step(-.35,e)*on, S=belt*(smoothstep(.5,2.2,st.y+(n3-.5)*.9)*(.25+gate)*.9+.75*v2*(.14+gate)*(.4+n3));                          // lapping, water off the deck, friction
 float front=smoothstep(-.6,.9,(s-1.2)*uBowS-ep+(n1-.5)*1.6); /* in quiet water the bow wave is steady: glassy where it climbs the stem, white only from where its crest turns over, and nothing ahead of the line on which that crest leaves the hull */
 S+=on*exp(-pow((s-3.5-ep*1.6)/4.6,2.))*exp(-ep*.75)*step(-.3,e)*(v2*1.5*smoothstep(1.,4.5,s)*front+st.y*.6*vv)*(.3+gate);                                       // the bow wave turning over
 S+=smoothstep(.2,.44,length(w.yz)+(n2-.5)*.16)*exp(-s*s/330.)*step(0.,s)*gate*v2*1.1*smoothstep(-.2,.3,e)*front;                       // its crest breaking further out
 S+=smoothstep(.4,.9,w.x+(n2-.5)*.3)*step(0.,s)*exp(-s/16.)*v2*(.35+gate)*1.5*front;                                                        // the heap beside the bow is broken water, not a glassy hill
 { vec2 rt=(p-uRip.xy)*uRip.zw; vec4 rp=rt.x>0.&&rt.x<1.&&rt.y>0.&&rt.y<1.?textureLod(uRipT,rt,0.):vec4(0.); S+=rp.w*exp(-ep*.28)*smoothstep(.0,.3,e)*gate*1.5; float ld=0.; for(int i=0;i<5;i++){ float d=(float(i)+.2+.6*n3)*1.3; vec4 L=lineAt(min(sx+d/(2.*uHalfL),1.),side,1.); float T=L.x*.204, fr=d/max(uU*.62*T,.3), el=.2+L.y*T*.85*min(fr,1.); ld+=L.w*exp(-pow((ep-el)/(.3+.35*el),2.))*smoothstep(1.25,.8,fr); } /* a sheet thrown here was thrown d metres further forward: the hull has gone on under it while it flew (T, from its speed upwards), the slow near water down first and close in, the fastest last and furthest out. So it lands along a slanted line, not across */
  S+=ld*.45*on*step(-.2,e)*(.25+gate)*2.6*(.55+.9*n2); S+=clamp((la.z-la.x)*1.5,0.,1.)*step(.05,la.z-max(la.x,.2))*exp(-pow((ep-.3)/.4,2.))*(.3+n3)*1.5; }                       // reflected waves breaking, sheets falling back, slots pouring
 float sw=smoothstep(-7.,-1.,a)*exp(-max(a,0.)/7.); S+=sw*exp(-pow(max(z-hb*.6,0.)/1.35,2.))*(uProp*vv*1.5+v2*.6)*(.25+gate);            // screws and the closing water at the stern
 S+=st.z*on*(.3+gate)*1.6*exp(-ep*.7);                                                                                                  // seas breaking over the casing
 S+=smoothstep(.62,.8,n1)*smoothstep(.25,.9,churn)*.22*vv*gate*exp(-max(a,0.)/28.);
 S*=max(0.,1.+.7*hit*on-.7*lee); k.r+=(1.05-min(k.r,1.05))*(1.-exp(-S*dt*2.6)); k.b+=(1.1-min(k.b,1.1))*(1.-exp(-S*dt*1.3)); o=vec4(min(k,vec3(1.25,1.,1.3)),ka); }`;

// Bubbles and lace, drawn once. r: torn lace, g: bubbles, b: heaps, a: all of them as a height.
const PATTERN = `uniform sampler2D uNoise; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
vec2 cell(vec2 u, float n){ u*=n; vec2 i=floor(u), f=u-i; float a=9., b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y), c=g+.12+.76*h2(mod(i+g,n))-f; float d=dot(c,c); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return sqrt(vec2(a,b)); }
float web(vec2 c, float w){ return 1.-smoothstep(0.,w,c.y-c.x); }
void main(){ vec4 n=texture(uNoise,vUv), m=texture(uNoise,vUv*3.+.3); vec2 u=vUv+(vec2(n.r,texture(uNoise,vUv.yx+.37).r)-.5)*.13+(vec2(m.g,m.r)-.5)*.034; vec2 A=cell(u,7.), B=cell(u+.31,17.), C=cell(u+.17,39.), D=cell(vUv,83.), E=cell(vUv+.4,151.);
 float torn=smoothstep(.25,.62,n.r*.55+m.g*.45), lace=max(max(web(A,.26)*(.12+.8*torn),web(B,.34)*(.2+.7*torn)),web(C,.42)*(.2+.55*torn)); float bub=max(1.-smoothstep(.0,.62,D.x),.75*(1.-smoothstep(.0,.6,E.x)));
 float heap=clamp(n.r*.5+m.r*.32+texture(uNoise,vUv*7.).g*.3,0.,1.); heap=smoothstep(.28,.82,heap); o=vec4(clamp(lace+(bub-.4)*.18,0.,1.),bub,heap,clamp(heap*.55+lace*.25+bub*.2,0.,1.)); }`;

export class Wake {
  constructor(renderer, U, { foam = [1152, 256], every = 1 } = {}) {
    this.r = renderer; this.U = U; this.every = every; this.due = 0; this.owed = 0; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const rt = (w, h, o) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); return t; }, mip = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
    this.w = [rt(640, 256, mip), rt(640, 256, mip)]; this.f = [rt(foam[0], foam[1] + 256), rt(foam[0], foam[1] + 256)]; this.fbox = new THREE.Vector4(0, 0, 128, 0); this.fwas = new THREE.Vector4(0, 0, 128, 0); U.uFineBox = { value: this.fbox }; this.twas = new THREE.Vector4(0, 0, 384, 0); U.uTBox = { value: new THREE.Vector4(0, 0, 384, 0) }; this.turned = 99; /* the track: see FOAM. turned: seconds since she last turned */ /* 256 more rows: the breakers' map */ this.pat = rt(1024, 1024, { ...mip, type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); this.pat.texture.anisotropy = 8; this.wi = this.fi = 0;
    const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
    this.tab = tex(new Float32Array(NX * NT * 4), NX, NT); this.sta = tex(new Float32Array(STATIONS * 2 * 4), STATIONS, 2);
    Object.assign(U, { uWkA: F(this.w[0].texture), uWkB: F(this.w[1].texture), uWk: { value: new THREE.Vector4(0, 1, 1, 0) }, uFoamPat: F(this.pat.texture), uFoamMap: F(this.f[0].texture), uFoamG: F(.5 / foam[1]) });
    this.mw = raw(WAVES, { tab: F(this.tab), k0: F(1), hl: F(38), box: { value: new THREE.Vector3() }, src: { value: Array.from({ length: NS }, () => new THREE.Vector2()) }, bow: { value: new THREE.Vector2() } });
    this.mf = raw(FOAM, { uPrev: F(null), uNoise: F(noiseTexture()), uHullTex: U.uHullTex, uSta: F(this.sta), uFoamBox: U.uFoamBox, dt: F(0), uU: F(0), uHalfL: U.uHalfL, uTime: U.uTime, uSea: U.uRough, uProp: F(1), uWayB: { value: new THREE.Vector2() }, uYaw: F(0), uBowS: F(.45), uHd: U.uHd, uScroll: U.uScroll, uFoamG: U.uFoamG, px: { value: new THREE.Vector2(1 / foam[0], 1 / foam[1]) }, uWkA: U.uWkA, uWkB: U.uWkB, uWk: U.uWk, uWakeOn: U.uWakeOn, uBowK: U.uBowK, uLine: F(null), uRipT: F(null), uRip: F(null), uDisp: U.uDisp, uPatch: U.uPatch, uFBox: { value: this.fbox }, uFWas: { value: this.fwas }, uFSea: { value: new THREE.Vector3(.7, .3, 9) }, uFAdv: { value: new THREE.Vector4() }, uFk: F(foam[1] / (foam[1] + 256)), uFh: F(foam[1]), uTBox: U.uTBox, uTWas: { value: this.twas }, uTGate: F(0) });
    this.pass(raw(PATTERN, { uNoise: F(noiseTexture()) }), this.pat);
  }
  pass(m, t) { const r = this.r, old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; this.quad.material = m; r.setRenderTarget(t); r.render(this.scene, this.cam); r.setRenderTarget(old); r.autoClear = ac; }
  /** The waterline and the reflected waves are worked out elsewhere and only read here. */
  join(U) { Object.assign(this.mf.uniforms, { uLine: U.uLine, uRipT: U.uRipT, uRip: U.uRip }); }
  /** Takes the hull's shape: how fast its half-breadth changes along the length, at several depths. */
  setHull(b, hullTex) {
    this.b = b; const d = hullTex.image.data, W = hullTex.image.width, H = hullTex.image.height, f = THREE.DataUtils.fromHalfFloat, at = (s, y) => { const i = Math.min(W - 1, Math.max(0, Math.round(s * (W - 1)))), j = Math.min(H - 1, Math.max(0, Math.round((y + 6) / 10.5 * (H - 1)))); return f(d[(j * W + i) * 2]); };
    this.push = []; const T = b.draught; for (let i = 0; i < NX; i++) { const s0 = Math.min(1, 1 - (i - .5) / (NX - 1)), s1 = Math.max(0, 1 - (i + .5) / (NX - 1)), row = []; for (let z = 0; z < NZ; z++) { const y = b.wl - (z + .5) / NZ * T; let v = (i === NX - 1 ? 0 : at(s1, y)) - (i === 0 ? 0 : at(s0, y)); if (s0 < .3) v *= .55; row.push(v); } this.push.push(row); } // the wake softens the stern, so it makes smaller waves than the bow
    this.entry = at(1 - 6 / b.L, b.wl) / 6; this.V = -1; this.clear = true; this.job = null;
  }
  /** Sets up a new wave pattern for speed V in m/s. */
  waves(V) {
    const b = this.b, k0 = G / (V * V), hl = b.L / 2, dz = b.draught / NZ, t = this.tab.image.data, x = i => hl - i / (NX - 1) * b.L;
    for (let j = 0; j < NT; j++) { const th = (j + .5) * DT, c = Math.cos(th), k = k0 / (c * c), amp = 2 / Math.PI * k0 / (c * c * c) * Math.exp(-((k / 2.1) ** 2)) * DT, e = Array.from({ length: NZ }, (_, z) => Math.exp(-k * (z + .5) * dz) * dz); let A = 0, B = 0, C = 0, D = 0; for (let i = 0; i < NX; i++) { let m = 0; for (let z = 0; z < NZ; z++) m += this.push[i][z] * e[z]; m *= amp; const aft = i > NX * .55, ph = k * c * (x(i) - (aft ? -hl : hl)), co = Math.cos(ph) * m, si = Math.sin(ph) * m; if (aft) { C += co; D += si; } else { A += co; B += si; } t.set([A, B, C, D], (j * NX + i) * 4); } }
    this.tab.needsUpdate = true; const per = NX / NS; this.mw.uniforms.src.value.forEach((v, j) => { let m = 0; for (let i = j * per; i < (j + 1) * per; i++) for (let z = 0; z < NZ; z++) m += this.push[i][z] * dz; v.set(x((j + .5) * per - .5), m / Math.PI); });
    const u = this.mw.uniforms; u.bow.value.set(.17 * V * V / (2 * G), this.entry + .3); this.mf.uniforms.uBowS.value = this.entry + .3; u.k0.value = k0; u.hl.value = hl; u.box.value.set(-hl - 190, b.L + 214, 112); this.U.uWk.value.set(-hl - 190, 1 / (b.L + 214), 1 / 112, this.U.uWk.value.w); this.job = { V, row: 0 }; // drawn into the map that is not showing, a strip a frame
  }
  /** Carries a new pattern forward by one strip; when it is whole it is faded in, and its profile along the hull (for the splashes) is asked for without waiting. */
  work() {
    const r = this.r, gl = r.getContext(), PP = gl.PIXEL_PACK_BUFFER, U = this.U; if (gl.isContextLost()) return;
    if (this.sync) { const st = gl.clientWaitSync(this.sync, 0, 0); if (st !== gl.TIMEOUT_EXPIRED) { gl.deleteSync(this.sync); this.sync = null; if (st !== gl.WAIT_FAILED) { const px = this.px ||= new Float32Array(this.w[0].width * 4); gl.bindBuffer(PP, this.pbo); gl.getBufferSubData(PP, 0, px); gl.bindBuffer(PP, null); this.side = Float32Array.from({ length: px.length / 4 }, (_, i) => px[i * 4]); } } }
    const j = this.job; if (!j) return; const t = this.w[this.wi ^ 1], rows = t.height / STRIPS, old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; t.scissor.set(0, j.row * rows, t.width, rows); t.scissorTest = true; this.quad.material = this.mw; r.setRenderTarget(t); r.render(this.scene, this.cam); t.scissorTest = false;
    if (++j.row === STRIPS) { { if (this.sync) gl.deleteSync(this.sync); this.pbo ||= gl.createBuffer(); gl.bindBuffer(PP, this.pbo); gl.bufferData(PP, t.width * 16, gl.STREAM_READ); gl.readPixels(0, 3, t.width, 1, gl.RGBA, gl.FLOAT, 0); gl.bindBuffer(PP, null); this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } this.wi ^= 1; if (this.V < 0) U.uWk.value.w = this.wi; this.V = j.V; this.job = null; }
    r.setRenderTarget(old); r.autoClear = ac;
  }
  /** Finds where the sea stands against the hull at each station, how fast it is climbing, and whether it comes over the deck. */
  meet(dt, o, ocean, level) {
    const b = o.boat, m = o.root.matrixWorld.elements, V = o.state.speed * .5144, D = this.sta.image.data, S = this.st ||= Array.from({ length: STATIONS * 2 }, () => ({ y: b.wl, rise: 0, hit: 0, over: 0, wet: 0 })) , slot = x => o.hull.L.D(x) - .7;
    for (let r = 0; r < 2; r++) for (let i = 0; i < STATIONS; i++) {
      const s = S[r * STATIONS + i], x = (i + .5) / STATIONS * b.L, side = r ? -1 : 1, z = side * Math.max(.3, o.halfBeam * .8 * Math.sin(Math.PI * Math.min(1, .12 + x / b.L * .8))), px = m[0] * x + m[4] * b.wl + m[8] * z + m[12], py = m[1] * x + m[5] * b.wl + m[9] * z + m[13], pz = m[2] * x + m[6] * b.wl + m[10] * z + m[14], f = b.L - x, own = this.side && V > 1 ? this.side[Math.min(this.side.length - 1, Math.max(0, Math.round((x + 190) / (b.L + 214) * this.side.length)))] * this.U.uWakeOn.value : 0;
      const dy = ocean.fix(r * STATIONS + i, px, pz, own), y = b.wl + level + ocean.height(px, pz) + own + dy - py, /* dy: the drawn sea over the reckoned one (drawn.js) */ up = dt > 0 && s.on ? (y - dy - s.y0) / dt : 0; /* the rate of climb from the reckoned sea alone: the correction comes in steps and would read as blows */ s.on = true; s.y = y; s.y0 = y - dy; s.rise = Math.min(6, Math.max(-6, up)); s.hit = Math.max(s.hit * Math.exp(-dt * 2.4), Math.max(0, s.rise)); const over = y - o.hull.L.D(x); s.over = Math.max(s.over * Math.exp(-dt * 1.1), over > -.12 ? Math.min(1, (over + .12) * 2.5) : 0); if (y > slot(x)) s.wet = 1; else s.wet *= Math.exp(-dt * .55); s.x = x; s.side = side; s.fore = f; s.slot = slot(x); s.dy = dy; s.wy = y + py;
      D.set([y, s.hit, s.over, s.wet], (r * STATIONS + i) * 4);
    }
    this.sta.needsUpdate = true; return S;
  }
  /** V: speed along the bow, m/s; wb: the boat's way through the water in her own axes { x forward, z to starboard }; yaw: rad/s. */
  step(dt, V, props = 1, wb = null, yaw = 0) {
    if (this.U.uTrk) { const t = this.U.uTBox.value; this.U.uTrk.value.set(t.x, t.y, t.z, this.trackOn || 0); }
    const U = this.U; if (!this.job && V > 1.2 && Math.abs(V - this.V) > Math.max(.12, V * .035) && (U.uWk.value.w === this.wi || this.V < 0)) this.waves(V); this.work();
    const w = U.uWk.value; w.w = this.wi ? Math.min(1, w.w + dt * 2.5) : Math.max(0, w.w - dt * 2.5); if (this.clear) { this.clear = false; const r = this.r, old = r.getRenderTarget(), c = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(); r.setClearColor(0x000000, 0); for (const t of this.f) { r.setRenderTarget(t); r.clear(true, false, false); } r.setRenderTarget(old); r.setClearColor(c, al); }
    this.owed += dt; if (++this.due % this.every) { U.uLag.value = V * this.owed; return; } dt = this.owed; this.owed = 0; U.uLag.value = 0; // on slower settings the foam is worked out every other frame and simply carried along in between
    const u = this.mf.uniforms, fb = this.fbox, sc = U.uScroll.value, fs = this.fine; this.fwas.copy(fb); if (fs) { fb.set(Math.round(sc.x * 2) / 2, Math.round(sc.y * 2) / 2, 128, 1); u.uFSea.value.set(fs.at, fs.keep, fs.gate); u.uFAdv.value.set(fs.vx, fs.vz, fs.dx, fs.dz); } else fb.w = 0; /* fine: set by the sea scene while the sea breaks; the map lies round the world origin, where the boat is */ { const t = U.uTBox.value, n = this.f[0].width - 256, ay = Math.abs(yaw); this.twas.copy(t); this.turned = ay > .002 ? 0 : this.turned + dt; t.w = this.turned < 70 ? 1 : 0; if (t.w) { const tx = t.z / n, tz = t.z / 256; t.x = Math.round(sc.x / tx) * tx; t.y = Math.round(sc.y / tz) * tz; } u.uTGate.value = THREE.MathUtils.smoothstep(ay, .002, .008); this.trackOn = t.w ? Math.min(1, (70 - this.turned) / 10) : 0; } /* the track is kept from the first turn of the rudder until 70 s after she steadies, by when what it held has gone; trackOn: how much of it the sea shows */ u.uPrev.value = this.f[this.fi].texture; u.dt.value = Math.min(dt, .1); u.uU.value = V; u.uWayB.value.set(wb ? wb.x : V, wb ? wb.z : 0); u.uYaw.value = yaw; u.uProp.value = props; this.fi ^= 1; this.pass(this.mf, this.f[this.fi]); U.uFoamMap.value = this.f[this.fi].texture;
  }
  dispose() { [...this.w, ...this.f, this.pat].forEach(t => t.dispose()); this.tab.dispose(); this.sta.dispose(); if (this.pbo) this.r.getContext().deleteBuffer(this.pbo); this.mw.dispose(); this.mf.dispose(); this.quad.geometry.dispose(); }
}
