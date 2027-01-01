// What the diver's skin and suit look like. One shader for the whole body: it knows for every point where along arm or leg it is and so draws suit, hood, gloves or bare skin, the panels and seams, the zip, knee pads and the folds at the joints.
// Light, water and film are the reef's own (template skin.js through look.js).
import * as THREE from '../template/vendor/three.module.min.js'; import { light } from '../template/src/seascape/skin.js'; import { HEAD, NOISE } from './look.js';
const F = value => ({ value });
export const SKINS = { fair: [.80, .60, .50], light: [.72, .52, .41], olive: [.60, .43, .31], brown: [.42, .27, .18], dark: [.24, .15, .10] };
export const HAIRS = { black: [.02, .018, .016], brown: [.11, .065, .035], blond: [.50, .38, .20], red: [.36, .13, .05], grey: [.42, .42, .42] };
/** All four bones of a corner as one matrix. With the bones standing in the world this is the corner's way from rest to the world. */
export const SKIN = `#include <skinning_pars_vertex>
mat4 boneMix(){
#ifdef USE_SKINNING
 return skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
#else
 return modelMatrix;
#endif
}`;
/** Which garment lies where: suit, second layer, hood, glove, each 0 to 1. w: how soft the edges are taken. */
const GARB = `uniform vec4 uCut, uOn; uniform float uHoodMm, uHairLen; const float COLLAR=.598;
/* the hood's opening for the face: from the brow to under the lower lip, cheekbone to cheekbone, rounder than an oval. 1 on its edge */ float face(vec3 R){ vec2 e=abs(vec2((R.x-.7125)/.0705,R.z/.063)); e*=e; return sqrt(e.x*e.x+e.y*e.y); }
/* where hair grows: above a line that is high on the brow and low at the nape, not on the ears */ float scalp(vec3 R, vec4 reg){ float line=mix(.786,.672,smoothstep(-.085,.035,R.y)); return step(.5,reg.z)*smoothstep(line,line+.012,R.x)*(1.-smoothstep(.074,.080,abs(R.z))*step(R.x,.745)); }
vec4 garb(vec3 R, vec2 T, vec4 reg, float w){ float arm=step(.5,reg.x), leg=step(.5,reg.y), body=(1.-arm)*(1.-leg);
 float suit=uOn.w*(1.-arm*smoothstep(uCut.x-.03*w,uCut.x+.03*w,T.x))*(1.-leg*smoothstep(uCut.y-.03*w,uCut.y+.03*w,T.y))*(1.-body*smoothstep(COLLAR-.012*w,COLLAR+.012*w,R.x));
 float two=uOn.z*(1.-arm*smoothstep(.42-.03*w,.42+.03*w,T.x))*(1.-leg*smoothstep(.46-.03*w,.46+.03*w,T.y))*(1.-body*smoothstep(COLLAR-.035-.012*w,COLLAR-.035+.012*w,R.x));
 float hole=(1.-smoothstep(1.-.16*w,1.+.16*w,face(R)))*step(R.y,-.035);
 float hood=uOn.x*body*smoothstep(COLLAR-.03-.012*w,COLLAR-.03+.012*w,R.x)*(1.-hole);
 float glove=uOn.y*arm*smoothstep(1.86-.03*w,1.86+.03*w,T.x); return vec4(suit,two,hood,glove); }`;
export function wearMaterial(U) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, uFlex: F(new Float32Array(8)), uCut: F(new THREE.Vector4(1.93, 1.9, .005, 0)), uOn: F(new THREE.Vector4(1, 1, 0, 1)), uHoodMm: F(.005), uBreath: F(0), uSkin: F(new THREE.Vector3(...SKINS.light)), uHair: F(new THREE.Vector3(...HAIRS.brown)), uZip: F(1), uHairLen: F(0), uTint: F(new THREE.Vector3(.082, .096, .118)) },
    vertexShader: SKIN + GARB + ` in vec4 aReg, aAng, aMore; in vec2 aT; uniform float uBreath; out vec3 vP, vN, vR, vT; out vec4 vReg, vAng; out float vBrow;
void main(){ vec3 p=position, n=normalize(normal); vec4 g=garb(p,aT,aReg,1.); float body=(1.-step(.5,aReg.x))*(1.-step(.5,aReg.y));
 float br=body*smoothstep(-.02,.2,p.x)*(1.-smoothstep(.45,.54,p.x))*(.35+.65*smoothstep(.05,-.05,p.y));
if(aReg.z>.5&&p.x>.66) p.z=sign(p.z)*mix(abs(p.z),min(abs(p.z),.0765),uOn.x);
 /* the hood thins to nothing at its face seal, so its edge is as clean as it is drawn */ float seal=p.y<-.035?smoothstep(1.,1.7,face(p)):1.;
 p+=n*(scalp(p,aReg)*uHairLen*(1.-g.z)+g.x*uCut.z+g.y*uCut.w+step(.01,g.z+uOn.x*step(.5,aReg.z))*uOn.x*smoothstep(COLLAR-.04,COLLAR-.02,p.x)*seal*(1.-step(.5,aReg.x))*uHoodMm+g.w*.003+step(.5,aReg.y)*smoothstep(1.78,1.82,aT.y)*.0045+br*uBreath);
 mat4 sk=boneMix(); vec4 w=sk*vec4(p,1.); vP=w.xyz; vN=mat3(sk)*n; vR=position; vT=vec3(aT,aMore.y); vReg=aReg; vAng=aAng; vBrow=aMore.x; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: HEAD + light() + NOISE + GARB + ` uniform float uFlex[8]; uniform vec3 uSkin, uHair, uTint; uniform float uZip; in vec3 vP, vN, vR, vT; in vec4 vReg, vAng; in float vBrow; out vec4 col;
float sq(float x){ return x*x; }
float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
/* folds across a limb near c: narrow ridges, a little crooked */
float folds(float t, float c, float wide, float per, float wob){ float x=(t-c)/wide; float w=sin(t*per+wob); return exp(-x*x)*w*w; }
void main(){ vec3 N=normalize(vN), G=N, V=normalize(cameraPosition-vP), R=vR; float px=length(fwidth(vP))+1e-5, big=clamp((.022/px-5.)/3.,0.,1.), small=clamp((.004/px-2.)/3.,0.,1.), tiny=clamp((.0010/px-2.)/3.,0.,1.); /* what is drawn fine costs: folds only while a fold is some dots wide, seams and weave only from near (about 2 m on a phone) */
 float tA=vT.x, tL=vT.y, aw=smoothstep(.35,.65,vReg.x), lw=smoothstep(.35,.65,vReg.y), bw=(1.-aw)*(1.-lw); int side=vT.z>.5?1:0; vec2 aA=normalize(vAng.xy+1e-4), aL=normalize(vAng.zw+1e-4);
 vec4 g=garb(R,vT.xy,vReg,.1); float boot=step(.5,vReg.y)*smoothstep(1.795,1.805,tL), rL=mix(.085,.05,clamp(tL*.5,0.,1.)), rA=.046;
 /* the shoulder seam: where the sleeve is set in */ float sh=(abs(R.z)>.10&&R.x>.30)?(tA-.05)*.26:-1.; bool onArm=sh>0., onLeg=lw>.5;
 // ---- the suit: panels, seams, pads, zip
 float seam=1., panel=0., pad=0., zs=.110+.022*smoothstep(.2,0.,R.x);
 seam=min(seam,abs(sh));
 if(onArm){ if(aA.x>0.) seam=min(seam,abs(aA.y)*rA); seam=min(seam,abs(tA-(uCut.x-.045))*.27); panel=step(1.22,tA)*step(aA.x,-.25)*step(tA,uCut.x-.045); if(tA>1.22&&tA<uCut.x-.045) seam=min(seam,abs(aA.x+.25)*rA); if(aA.x<-.25) seam=min(seam,abs(tA-1.22)*.27); }
 else if(onLeg){ float c=aL.x; panel=step(.78,c); seam=min(seam,abs(c-.78)/.62*rL); if(c<0.) seam=min(seam,abs(aL.y)*rL); seam=min(seam,abs(tL-(uCut.y-.04))*.44); float kd=box(vec2((tL-1.02)*.44,aL.x*rL),vec2(.092,.047),.03); if(aL.y<.1){ pad=1.-smoothstep(-.001,.001,kd); seam=min(seam,abs(kd)); } }
 else { if(R.x<.47) seam=min(seam,abs(abs(R.z)-zs)); panel=step(zs,abs(R.z))*step(R.x,.47); seam=min(seam,abs(R.x-(COLLAR-.022))); if(abs(R.z)<zs) seam=min(seam,abs(R.x-.445)+step(R.y,-.02)*.01); }
 float onTrunk=(onArm||onLeg)?0.:1., zz=onTrunk*step(0.,R.y*uZip)*step(uZip>0.?.05:.17,R.x)*step(R.x,COLLAR-.004), zip=zz*(1.-smoothstep(.0105,.012,abs(R.z))); if(zz>.5) seam=min(seam,abs(abs(R.z)-.012));
 if(g.y>.5){ if(onArm) seam=min(seam,abs(tA-.39)*.27); if(onLeg) seam=min(seam,abs(tL-.43)*.44); }
 float stitch=1.-smoothstep(.0028,.0042,seam), thread=stitch*(.5+.5*sin((R.x+R.y*.7+R.z*1.3)*2600.))*tiny;
 vec3 suit=mix(vec3(.034,.036,.040),uTint,panel); suit=mix(suit,vec3(.022),pad); float dots=0.; if(pad>.5){ vec2 q=fract(vec2(tL*.44,aL.x*rL)/.0075)-.5; dots=(1.-smoothstep(.22,.34,length(q)))*small; suit+=.035*dots; }
 suit=mix(suit,suit*.55+.03*thread,stitch*.85); float gloss=.16+.10*panel; /* the zip: a tape, a row of teeth */ if(zip>.5){ float az=abs(R.z), teeth=step(az,.0032)*(.5+.5*step(.5,fract(R.x/.0034)))*max(small,.5); suit=mix(vec3(.028),vec3(.10,.10,.11),teeth); gloss=mix(.22,.7,teeth); }
 // ---- relief: a few soft folds where a joint bends, and small standing ones where the suit is loose. What is finer than a few dots of the picture fades out, so nothing crawls
 float h=0., wob=0., wob2=0.; if(big>0.){ vec3 wobP=R*7.; wob=5.*v3(wobP); wob2=5.*v3(wobP*2.3+7.);
 { float in_=smoothstep(.35,-.45,aA.y), fe=uFlex[side]; h+=aw*((.0006+.0024*fe)*in_*folds(tA,1.,.11+.07*fe,66.,wob)+.0006*(1.-in_)*fe*folds(tA,1.,.2,90.,wob2)+.0007*folds(tA,uCut.x-.12,.09,100.,wob2)*step(1.5,uCut.x)); }
 { float bk=smoothstep(-.35,.45,aL.y), fk=uFlex[2+side], fh=uFlex[4+side]; h+=lw*((.0007+.0032*fk)*bk*folds(tL,1.,.10+.06*fk,85.,wob)+.0006*(1.-bk)*fk*folds(tL,.84,.1,110.,wob2)*(1.-pad)+.0010*folds(tL,uCut.y-.14,.08,120.,wob2)*step(1.5,uCut.y)+(.0006+.0026*fh)*(1.-bk)*folds(tL,.04,.10,90.,wob)); }
 { float fh=.5*(uFlex[4]+uFlex[5]), fs=uFlex[6+side]; h+=bw*((.0005+.0024*fh)*smoothstep(.02,-.06,R.y)*exp(-sq((R.x-.03)/.09))*sq(sin(R.x*95.+wob))+.0006*exp(-sq((R.x-.17)/.07))*sq(sin(R.x*85.+wob2))*smoothstep(.06,.12,abs(R.z)))+(.0005+.0016*fs)*smoothstep(.42,.50,R.x)*smoothstep(.07,.13,abs(R.z))*(1.-smoothstep(.15,.5,tA))*sq(sin(abs(R.z)*95.+R.x*30.+wob)); }
 }
 float cloth=max(g.x,g.y); h*=cloth*big; h+=small*(cloth*(.00035*stitch+.0005*dots+.0007*zip*step(abs(R.z),.0032))-.0004*cloth*(1.-smoothstep(.0,.0012,seam)));
 h+=big*(g.z*.0006*sq(sin(R.x*80.+wob))*smoothstep(.70,.60,R.x)+g.w*.0006*folds(tA,2.02,.06,110.,wob2)+boot*.0008*folds(tL,1.93,.07,150.,wob2));
 // ---- which stuff
 vec3 a; float ao=.88, wrap=.08, sheen=.5;
 if(boot>.5){ a=vec3(.030,.031,.034); gloss=.14; float zipb=step(aL.x,-.9)*step(abs(aL.y)*rL,.004); a=mix(a,vec3(.07),zipb*small); h+=0.; }
 else if(g.w>.5){ a=vec3(.030,.031,.033); gloss=.16; float grip=step(aA.y,-.2)*step(2.25,tA); a+=.012*grip; float cuff=smoothstep(.006,.003,abs(tA-1.90)*.27); a=mix(a,vec3(.018),cuff); }
 else if(g.z>.5){ a=vec3(.033,.035,.039); gloss=.10; float rim=(1.-smoothstep(1.,1.22,face(R)))*step(R.y,-.035), mid=smoothstep(.0035,.0015,abs(R.z))*step(.0,R.y+.02+(R.x-.74)*.9); a=mix(a,vec3(.022),rim); gloss=mix(gloss,.40,rim); a=mix(a,a*.5,mid*small); h-=.0004*mid*small; }
 else if(cloth>.5){ a=suit; }
 else { /* skin: a little redder where blood is near, lips, brows */ float n1=v3(R*70.), n2=small>0.?v3(R*420.):.5; a=uSkin*vec3(.80,.68,.60)*(.94+.12*n1)*(1.-.05*n2*small); vec3 blood=uSkin*vec3(1.02,.74,.70); float lip=smoothstep(.50,.78,vReg.w), flush=smoothstep(.55,.95,vReg.z)*smoothstep(-.02,-.09,R.y)*exp(-sq((R.x-.695)/.03))*smoothstep(.02,.05,abs(R.z)); a=mix(a,blood,.45*flush); a=mix(a,uSkin*vec3(.80,.48,.46),lip*.85); a=mix(a,uHair*1.4+.01,smoothstep(.60,.86,vBrow)*(.55+.45*v3(R*vec3(300.,300.,900.)))); a=mix(a,blood,.30*aw*smoothstep(2.28,2.4,tA)*step(0.,aA.y)); gloss=.20+.25*lip; wrap=.30; ao=.93; sheen=.25;
  float hair=scalp(R,vReg)*step(.001,uHairLen); if(hair>.01){ float st=v3(vec3(R.z*900.,R.y*900.,R.x*70.)), cl=v3(R*55.); a=mix(a,uHair*(.55+.9*st)*(.8+.4*cl),smoothstep(.0,.6,hair)); gloss=mix(gloss,.35,hair); wrap=mix(wrap,.2,hair); h+=.0012*st*small*hair; }
  if(uOn.w<.5){ float tr=max(bw*step(R.x,.115),lw*step(tL,.40)); if(tr>.5){ a=vec3(.03,.05,.09)*(.9+.2*n2); gloss=.08; wrap=.08; h+=.0008*big*sq(sin(R.x*90.+wob))*lw; } } }
 a*=1.+(v3(R*1400.)-.5)*.30*tiny*step(.5,cloth+g.z+boot);
 /* the relief turns the normal: slopes of h across the picture */ if(big+small>0.){ vec3 dx=dFdx(vP), dy=dFdy(vP); float hx=dFdx(h), hy=dFdy(h); vec3 r1=cross(dy,N), r2=cross(N,dx); float det=dot(dx,r1); vec3 gr=sign(det)*(hx*r1+hy*r2); N=normalize(abs(det)*N-gr); }
 if(dot(N,V)<0.) N=normalize(N+V*(.02-dot(N,V)));
 float nv=max(dot(N,V),0.), s=max(dot(reflect(-uSunDir,N),V),0.), rimL=pow(1.-nv,3.)*(.35+.65*smoothstep(-.3,.8,N.y));
 a+=gloss*(.55*pow(s,26.)+.12*pow(s,5.))+sheen*.075*rimL*(.3+gloss*2.);
 col=film(seen(a,vP,N,G,ao,wrap)); }` });
}
