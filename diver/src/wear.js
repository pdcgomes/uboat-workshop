// What the diver's skin and suit look like. One shader for the whole body: it knows for every point where along arm or leg it is and so draws suit, hood, gloves or bare skin, the panels and seams, the zip, knee pads and the folds at the joints.
// Light, water and film are the reef's own (template skin.js through look.js).
import { KNEE, kneeUniforms } from './knee.js'; import * as THREE from '../template/vendor/three.module.min.js'; import { light } from '../template/src/seascape/skin.js'; import { HEAD } from './look.js'; import { cloth, CLOTH } from './cloth.js';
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
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...kneeUniforms(), uFlex: F(new Float32Array(8)), uCut: F(new THREE.Vector4(1.93, 1.9, .005, 0)), uOn: F(new THREE.Vector4(1, 1, 0, 1)), uHoodMm: F(.005), uBreath: F(0), uSkin: F(new THREE.Vector3(...SKINS.light)), uHair: F(new THREE.Vector3(...HAIRS.brown)), uZip: F(1), uHairLen: F(0), uCloth: F(cloth().a), uClothG: F(cloth().b), uTint: F(new THREE.Vector3(.082, .096, .118)) },
    vertexShader: SKIN + GARB + KNEE + ` in vec4 aReg, aAng, aMore; in vec2 aT; in float aCover; uniform float uBreath; out vec3 vP, vN, vR, vT, vN0; out vec4 vReg, vAng; out vec2 vBrow; out mat3 vM;
void main(){ vec3 p=position, n=normalize(normal); vec4 g=garb(p,aT,aReg,1.); float body=(1.-step(.5,aReg.x))*(1.-step(.5,aReg.y));
 float br=body*smoothstep(-.02,.2,p.x)*(1.-smoothstep(.45,.54,p.x))*(.35+.65*smoothstep(.05,-.05,p.y));
if(aReg.z>.5&&p.x>.66) p.z=sign(p.z)*mix(abs(p.z),min(abs(p.z),.0765),uOn.x);
 /* the hood thins to nothing at its face seal, so its edge is as clean as it is drawn */ float seal=p.y<-.035?smoothstep(1.,1.7,face(p)):1.;
 p+=n*(scalp(p,aReg)*uHairLen*(1.-g.z)+g.x*uCut.z+g.y*uCut.w+step(.01,g.z+uOn.x*step(.5,aReg.z))*uOn.x*smoothstep(COLLAR-.04,COLLAR-.02,p.x)*seal*(1.-step(.5,aReg.x))*uHoodMm+g.w*.003+step(.5,aReg.y)*smoothstep(1.78,1.82,aT.y)*.0045+br*uBreath);
 mat4 sk=boneMix(); vec4 w=sk*vec4(p,1.); vN=mat3(sk)*n; if(aReg.y>.5) kneeFlesh(w.xyz,vN,aT.y,step(position.z,0.)); vP=w.xyz; vR=position; vT=vec3(aT,aMore.y); vReg=aReg; vAng=aAng; vBrow=vec2(aMore.x,aCover); vN0=n; vM=mat3(sk); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: HEAD + ' float atKnee=0.;' + light().replace('deep*.055,.0018,', 'deep*.055,mix(.0018,.0065,atKnee),') /* the calf's shade on the thigh: soft over more than one dot of the map, else its edge is a saw */ + GARB + CLOTH + ` uniform float uFlex[8]; uniform vec3 uSkin, uHair, uTint; uniform float uZip; in vec3 vP, vN, vR, vT, vN0; in vec4 vReg, vAng; in vec2 vBrow; in mat3 vM; out vec4 col;
float sq(float x){ return x*x; }
float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
/* rolls of thick foam across a limb near c: soft, a little crooked. Gives height 0 to 1 */
float folds(float t, float c, float wide, float per, float wob){ float x=(t-c)/wide; float w=sin(t*per+wob); return exp(-x*x)*w*w; }
void main(){ atKnee=step(.5,vReg.y)*smoothstep(.45,.25,abs(vT.y-1.)); vec3 N=normalize(vN), G=N, V=normalize(cameraPosition-vP), R=vR; float px=length(fwidth(vP))+1e-5, big=clamp((.022/px-5.)/3.,0.,1.), small=clamp((.004/px-2.)/3.,0.,1.), tiny=clamp((.0010/px-2.)/3.,0.,1.); /* what is drawn fine costs: folds only while a fold is some dots wide, seams and weave only from near (about 2 m on a phone) */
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
 /* the three sizes of texture, from the sheets: knit, the foam's skin, broad zones. Laid by the place at rest, so they stay on the cloth as it moves */ sides(vN0); vec4 c1=lay(R*15.6), c2=lay(R*2.7+.37), c3=lay1(R*.59+.61); vec3 g2=slope(R*2.7+.37); float knit=c1.r, dents=c2.g, zone=c3.b, lint=smoothstep(.45,.9,c2.a), bead=smoothstep(.55,.95,c1.a);
 // ---- seams as on a real suit: panels butted and glued (a fine dark line), a flat stitch over it with single threads, the foam bulging a little on both sides
 float groove=1.-smoothstep(.0003,.0010,seam), stitch=1.-smoothstep(.0030,.0040,seam), bulge=exp(-sq((seam-.0065)/.0035)), thread=stitch*max(sq(sin(dot(R,vec3(1400.,1100.,1500.)))),sq(sin(dot(R,vec3(-900.,1700.,600.)))))*tiny, farline=(1.-smoothstep(px*.8,px*2.5+.002,seam))*(1.-small);
 float thick=clamp(uCut.z/.005,.5,1.7), fper=1./sqrt(thick); /* a thicker suit rolls in larger, fewer folds */
 // ---- soft rolls where a joint bends, and standing ones where the suit is loose
 float h=0., wob=6.*c3.g, wob2=6.*c3.r; if(big>0.){
 { float in_=smoothstep(.35,-.45,aA.y), fe=uFlex[side]; h+=aw*((.0008+.0030*fe)*in_*folds(tA,1.,.11+.07*fe,52.*fper,wob)+.0007*(1.-in_)*fe*folds(tA,1.,.2,70.*fper,wob2)+.0008*folds(tA,uCut.x-.12,.09,80.*fper,wob2)*step(1.5,uCut.x)); }
 { float bk=smoothstep(-.35,.45,aL.y), fk=uFlex[2+side], fh=uFlex[4+side]; h+=lw*((.0009+.0040*fk)*bk*folds(tL,1.,.10+.06*fk,66.*fper,wob)+.0007*(1.-bk)*fk*folds(tL,.84,.1,86.*fper,wob2)*(1.-pad)+.0012*folds(tL,uCut.y-.14,.08,94.*fper,wob2)*step(1.5,uCut.y)+(.0007+.0032*fh)*(1.-bk)*folds(tL,.04,.10,70.*fper,wob)); }
 { float fh=.5*(uFlex[4]+uFlex[5]), fs=uFlex[6+side]; h+=bw*((.0006+.0030*fh)*smoothstep(.02,-.06,R.y)*exp(-sq((R.x-.03)/.09))*sq(sin(R.x*74.*fper+wob))+.0007*exp(-sq((R.x-.17)/.07))*sq(sin(R.x*66.*fper+wob2))*smoothstep(.06,.12,abs(R.z)))+(.0006+.0022*fs)*smoothstep(.42,.50,R.x)*smoothstep(.07,.13,abs(R.z))*(1.-smoothstep(.15,.5,tA))*sq(sin(abs(R.z)*74.*fper+R.x*30.+wob)); }
 }
 float cloth=max(g.x,g.y), roll=h*cloth*big*thick; h=roll; h+=small*cloth*(.0005*bulge-.0005*groove+.0002*stitch);
 h+=big*(g.z*.0007*sq(sin(R.x*64.+wob))*smoothstep(.70,.60,R.x)+g.w*.0007*folds(tA,2.02,.06,90.,wob2)+boot*.0009*folds(tL,1.93,.07,120.,wob2));
 /* shade where things touch or close in: under straps and BCD (told per corner), in the armpit, between the thighs, under the chin, in the valley of a fold */ float shade=1.-.55*vBrow.y; shade*=1.-.40*aw*smoothstep(.55,.0,tA)*smoothstep(.1,-.6,aA.x)*(1.-.6*uFlex[6+side]); shade*=1.-.35*bw*smoothstep(.30,.42,R.x)*smoothstep(.13,.165,abs(R.z))*smoothstep(.50,.44,R.x)*(1.-.6*uFlex[6+side]); shade*=1.-.40*lw*smoothstep(.75,.05,tL)*smoothstep(-.35,-.85,aL.x); shade*=1.-.30*smoothstep(.565,.60,R.x)*smoothstep(.66,.62,R.x)*smoothstep(-.02,-.07,R.y); shade*=1.-min(.45,roll*120.)*(1.-smoothstep(.0,.0025,roll))-.0;
 /* pale rubbed places: knees, elbows, seat, shoulders where the straps lie */ float rub=max(max(lw*smoothstep(.12,.0,abs(tL-1.02))*smoothstep(.2,-.4,aL.y),aw*smoothstep(.10,.0,abs(tA-1.0))*smoothstep(-.1,.5,aA.y)),max(bw*smoothstep(.04,-.10,R.x)*smoothstep(.04,.10,R.y),bw*smoothstep(.50,.56,R.x)*smoothstep(.045,.075,abs(R.z))*smoothstep(.15,.11,abs(R.z))))*(.35+.65*dents);
 /* lined neoprene: a matt knit. No highlight; a little paler and softer where the light grazes it */ vec3 neo=vec3(.031,.033,.037)*(.74+.48*zone)*(.88+.24*dents)*(.78+.44*knit); neo=mix(neo,neo*1.7+.012,rub*.55)+.020*lint*(.5+.5*zone);
 vec3 suit=mix(neo,neo*1.5+vec3(.004,.005,.007),panel); /* knee pads: ribbed rubber, matt */ if(pad>.5){ float ribp=sq(sin(tL*.44*1050.)); suit=vec3(.020,.021,.023)*(.75+.5*dents)*(.8+.35*ribp*small); h+=.0004*ribp*small; }
 suit*=1.-.55*groove*small-.35*farline; suit=mix(suit,suit*.80+.035*thread,stitch*small*.8); /* the zip: a tape, a row of teeth */ float metal=0.; if(zip>.5){ float az=abs(R.z), teeth=step(az,.0032)*(.5+.5*step(.5,fract(R.x/.0034)))*max(small,.5); suit=mix(vec3(.026)*(.8+.4*knit),vec3(.09,.09,.10),teeth); metal=teeth*.5; h+=.0006*teeth*small; }
 // ---- which stuff
 vec3 a; float ao=.88, wrap=.12, sheen=0., fuzz=1., bump1=.55, bump2=.38;
 if(boot>.5){ a=neo*.9; float zipb=step(aL.x,-.9)*step(abs(aL.y)*rL,.004); a=mix(a,vec3(.07),zipb*small); }
 else if(g.w>.5){ /* gloves: neoprene on the back, a paler suede-like palm with a grip */ float palm=smoothstep(.0,-.35,aA.y)*step(2.05,tA); a=mix(neo*.9,vec3(.062,.062,.066)*(.8+.4*dents)*(.9+.2*knit),palm); float cuff=smoothstep(.006,.003,abs(tA-1.90)*.27); a=mix(a,vec3(.018),cuff); sheen=.25*cuff; }
 else if(g.z>.5){ /* the hood: the same cloth, a seal of smooth skin round the face, a seam over the top */ a=neo; float rim=(1.-smoothstep(1.,1.22,face(R)))*step(R.y,-.035), mid=smoothstep(.0035,.0012,abs(R.z))*step(.0,R.y+.02+(R.x-.74)*.9); a=mix(a,vec3(.020,.021,.022)*(.85+.3*dents),rim); sheen=.35*rim; fuzz=1.-rim; bump1*=1.-rim; a*=1.-.5*mid*small-.3*mid*(1.-small)*step(px,.004); }
 else if(cloth>.5){ a=suit; float seal=max(bw*smoothstep(COLLAR-.016,COLLAR-.004,R.x),aw*smoothstep(uCut.x-.03,uCut.x-.012,tA)*step(1.5,uCut.x)); a=mix(a,vec3(.020,.021,.022),seal*.8); sheen=.3*seal; fuzz=1.-seal; }
 else { /* skin: soft and wet, never plastic. Pores, blotches of warmer and paler, a little redder where blood is near, lips, brows */ fuzz=0.; bump1=.12; bump2=.35; a=uSkin*vec3(.80,.68,.60)*(.84+.32*dents)*(.93+.10*knit); a*=mix(vec3(1.08,.94,.90),vec3(.94,1.03,1.04),zone); vec3 blood=uSkin*vec3(1.02,.74,.70); float lip=smoothstep(.50,.78,vReg.w), flush=smoothstep(.55,.95,vReg.z)*smoothstep(-.02,-.09,R.y)*exp(-sq((R.x-.695)/.03))*smoothstep(.02,.05,abs(R.z)); a=mix(a,blood,.45*flush+.12*lint); a=mix(a,uSkin*vec3(.80,.48,.46),lip*.85); a=mix(a,uHair*1.4+.01,smoothstep(.60,.86,vBrow.x)*(.55+.45*knit)); a=mix(a,blood,.30*aw*smoothstep(2.28,2.4,tA)*step(0.,aA.y)+.25*max(aw*smoothstep(.12,.0,abs(tA-1.)),lw*smoothstep(.12,.0,abs(tL-1.02)))*smoothstep(-.2,.4,aw>.5?aA.y:-aL.y)); a*=1.-.10*bead; sheen=.10+.25*lip; wrap=.38; ao=.93;
  float hair=scalp(R,vReg)*step(.001,uHairLen); if(hair>.01){ float st=lay(R*vec3(3.,36.,36.)).r; a=mix(a,uHair*(.5+1.0*st)*(.8+.4*dents),smoothstep(.0,.6,hair)); sheen=mix(sheen,.3,hair); wrap=mix(wrap,.2,hair); bump1=mix(bump1,.5,hair); }
  if(uOn.w<.5){ float tr=max(bw*step(R.x,.115),lw*step(tL,.40)); if(tr>.5){ a=vec3(.03,.05,.09)*(.7+.6*zone)*(.8+.4*knit)*(.85+.3*dents); sheen=0.; wrap=.1; fuzz=.8; bump1=.5; bump2=.8; h+=.0009*big*sq(sin(R.x*70.+wob))*lw; } } }
 /* beads of air that cling to the cloth along seams and in folds on a fresh dive: a few, bright, only from near */ float beads=bead*small*step(.5,cloth+g.z)*max(smoothstep(.012,.004,seam),smoothstep(.0004,.0012,roll))*step(.62,c2.b);
 a*=shade; ao*=.6+.4*shade;
 /* the light: the rolls and seams turn the normal by their slope across the picture; the knit and the foam's skin by their own slopes from the sheets, carried along with the bones */ if(big+small>0.){ vec3 dx=dFdx(vP), dy=dFdy(vP); float hx=dFdx(h), hy=dFdy(h); vec3 r1=cross(dy,N), r2=cross(N,dx); float det=dot(dx,r1); vec3 gr=sign(det)*(hx*r1+hy*r2); N=normalize(abs(det)*N-gr); }
 { vec3 gw=vM*(g2*bump2); N=normalize(N-(gw-N*dot(N,gw))); }
 if(dot(N,V)<0.) N=normalize(N+V*(.02-dot(N,V)));
 float nv=max(dot(N,V),0.), s=max(dot(reflect(-uSunDir,N),V),0.), graze=1.-nv; graze*=graze;
 a+=fuzz*vec3(.015,.016,.018)*graze*(.6+.8*knit)+sheen*(.16*pow(s,7.)+.05*graze)+metal*.5*pow(s,40.)+beads*vec3(.55,.62,.66)*(.4+.6*smoothstep(-.2,.8,N.y));
 col=film(seen(a,vP,N,G,ao,wrap)); }` });
}
