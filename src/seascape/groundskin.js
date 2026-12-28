// The skin of a ground: worn stone, crust, weed, loose floor, broken bits. Colours as in white light; the water takes its part on the way from the sun to the thing to the eye.
import * as THREE from '../../vendor/three.module.min.js';
import { WATER_GLSL } from '../water.js';
import { STEP } from './bake.js';
import { BACK } from './pack.js';
const F = value => ({ value }), V = (...a) => new THREE.Vector3(...a);
export const TONES = { stone: [.50, .455, .36], stoneOld: [.235, .215, .165], turf: [.150, .142, .062], turf2: [.205, .165, .085], crust: [.385, .235, .240], crust2: [.325, .235, .285], scraped: [.70, .665, .575], sand: [.60, .545, .435], sandDark: [.36, .315, .235], bits: [.52, .475, .385] };
export function groundUniforms(U) { const o = { ...U, uWave: F(new THREE.Vector4(.24, .02, .4, 0)), uFar: F(0), uBeam: F(0) }; for (const k in TONES) o['c_' + k] = F(V(...TONES[k])); return o; }
const LIGHT = `precision highp float; precision highp int; precision highp sampler2DArray; uniform sampler2DArray uPat; uniform vec3 uSunDir; uniform float uSunPow; ` + WATER_GLSL + ` uniform vec3 uKd; uniform float uDeep, uGain, uLamp, uTime, uShadeOn, uShadePx, uWet, uFar, uBeam; uniform highp sampler2D uShade; uniform mat4 uShadeM; ${Object.keys(TONES).map(k => 'uniform vec3 c_' + k + ';').join(' ')} uniform vec4 uWave;
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); } float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z); }
vec3 unit(vec3 v){ float l=length(v); return l>1e-3?v/l:vec3(0.,1.,0.); }
float grain(){ return fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); }
/* light gathered by the waves above: two nets that slide over each other. Deeper: wider and softer. Average about 1 */
float net(vec2 p, float d, float D){ float t=uTime, b=clamp(d*.13-.8,0.,2.6); vec2 o=(texture(uPat,vec3(p.yx/5.3+vec2(-.013,.017)*t,4.),3.).rg-.5)*.12; vec4 a=texture(uPat,vec3(p/3.1+o+vec2(.010,.006)*t,4.),b), c=texture(uPat,vec3(p.yx/4.3-o*1.3+vec2(-.007,.011)*t+.4,4.),b); float f=smoothstep(24.,4.,d); return .34+(a.b*f*.9+c.a*(1.3-.6*f))*(.55+.9*min(a.a,c.b)*1.6)*2.1; }
float shade(vec3 P, vec3 G, float d){ if(uShadeOn<.5) return 1.; vec4 s=uShadeM*vec4(P+G*.05,1.); vec3 q=s.xyz*.5+.5; if(q.x<.005||q.x>.995||q.y<.005||q.y>.995) return 1.; float r=grain()*6.2832, o=0., w=(1.6+d*.22)*uShadePx; for(int k=0;k<9;k++){ float a=r+float(k)*2.4, l=sqrt((float(k)+.5)/9.)*w; o+=step(q.z-.0009,texture(uShade,q.xy+vec2(cos(a),sin(a))*l).r); } return o/9.; }
/* light that comes through an opening and shows in the water: is each step of the way to the eye in the sun? */
vec3 beams(vec3 P, vec3 V, float D){ vec3 s=vec3(0.); float L=min(D,24.), r=grain(); for(int k=0;k<20;k++){ float t=(float(k)+r)/20.*L; vec3 p=cameraPosition-V*t; vec4 q=uShadeM*vec4(p,1.); q=q*.5+.5; float d=max(uDeep-p.y,0.); if(q.x<.005||q.x>.995||q.y<.005||q.y>.995) continue; float on=step(q.z-.0009,texture(uShade,q.xy).r); if(on>0.){ vec2 g=p.xz-uSunDir.xz/uSunDir.y*(p.y-uDeep); s+=exp(-uKd*d-uExt*t)*(.55+.9*texture(uPat,vec3(g/3.1+vec2(.01,.006)*uTime,4.),2.5).a); } } return s*L/20.*vec3(.030,.050,.056)*uBeam*pow(max(dot(-V,uSunDir)*.5+.5,0.),1.5)*2.; }
/* alb: colour in white light, N fine and G broad normal, ao how open, high: metres over the loose floor */
vec3 seen(vec3 alb, vec3 P, vec3 N, vec3 G, float ao, float high){
 float d=max(uDeep-P.y,0.); vec3 toE=cameraPosition-P; float D=length(toE); vec3 V=toE/D; float gl=dot(G,uSunDir), sun=max(0.,dot(N,uSunDir))*smoothstep(-.1,.2,gl);
 vec3 down=exp(-uKd*d*1.12), beam=exp(-uKd*d*1.05); vec2 gp=P.xz-uSunDir.xz/uSunDir.y*(P.y-uDeep)*.35; float soft=smoothstep(9.,24.,D)*.75+(1.-smoothstep(0.,.5,G.y+.35))*.3, sh=shade(P,G,d);
 float direct=exp(-d*.040), w=mix(net(gp,d,D),1.,clamp(soft,0.,1.)); vec3 c=beam*vec3(1.,.97,.90)*2.1*direct*w*sun*sh;
 float up=N.y*.5+.5, a2=.035+ao*(.32+.65*ao); c+=down*(vec3(.60,.80,.95)*mix(.07,.70,up*up)+vec3(.85)*(1.-direct)*up*up)*a2; c+=vec3(.10,.55,.75)*down*.18*ao;
 c+=down*vec3(.62,.55,.42)*.55*(1.-up)*(1.-up)*mix(ao,1.,.22)*exp(-high*1.1); /* back from the pale floor */
 c*=alb; c*=uGain; if(uLamp>0.){ float f=max(0.,dot(N,V)); c=mix(c,c*.5,uLamp)+uLamp*alb*(f*.85+.15)*mix(ao,1.,.5)*1.35*exp(-uExt*D*2.)*min(1./(D*D*.35+.25),2.0)*smoothstep(.70,.96,dot(normalize(P-cameraPosition),-V)); }
 if(uWet<.5) return alb*(max(0.,dot(N,uSunDir))*1.25*sh+.60*ao*(.55+.45*up));
 return waterFog(c/uGain,D,-V,max(uDeep-cameraPosition.y,0.))*uGain; }
vec3 veil(vec3 c, vec3 P){ if(uBeam<=0.||uWet<.5) return c; vec3 e=cameraPosition-P; float D=length(e); return c+beams(P,e/D,D)*uGain; }
vec4 film(vec3 c){ c=max(c,0.); c=c*(1.+c*.09)/(1.+c*.72); return vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }
/* a pattern laid on from the two sides that face it most. lean: to add to the normal; ha: height and extra */
vec3 dPx, dPy; void laid(vec3 P, vec3 N, float tile, float layer, out vec3 lean, out vec2 ha){ vec3 n=abs(N); int a=n.x>n.y&&n.x>n.z?0:n.y>n.z?1:2, c=n.x<n.y&&n.x<n.z?0:n.y<n.z?1:2, b=3-a-c; if(b==a||b<0||b>2) b=(a+1)%3; vec3 q=P/tile, gx=dPx/tile, gy=dPy/tile; lean=vec3(0.); ha=vec2(0.); float wa=n[a], wb=n[b]; vec2 w=clamp((vec2(wa,wb)-.5773)/.4227,0.,1.); w=pow(w,vec2(.5)); if(w.x+w.y<1e-3) w.x=1.; w/=w.x+w.y;
 for(int k=0;k<2;k++){ int e=k==0?a:b; float v=k==0?w.x:w.y; if(v<.02) continue; vec4 s; if(e==0){ s=textureGrad(uPat,vec3(q.zy,layer),gx.zy,gy.zy); lean+=v*vec3(0.,s.g-.5,s.r-.5); } else if(e==1){ s=textureGrad(uPat,vec3(q.xz+.37,layer),gx.xz,gy.xz); lean+=v*vec3(s.r-.5,0.,s.g-.5); } else { s=textureGrad(uPat,vec3(q.xy+.71,layer),gx.xy,gy.xy); lean+=v*vec3(s.r-.5,s.g-.5,0.); } ha+=v*s.ba; } }
`;
const UNPACK = `vec3 flat2(vec2 e){ e/=63.; vec3 v=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y); if(v.y<0.){ vec2 s=vec2(v.x<0.?-1.:1.,v.z<0.?-1.:1.); v.xz=(1.-abs(v.zx))*s; } return normalize(v); }`;

/** Rock, loose floor and rubble in one: what lies there comes with the points, the fine edge is found here. */
export function groundMaterial(U) { return new THREE.ShaderMaterial({ uniforms: { ...U, uFade: F(1), uAt: F(V()) }, glslVersion: THREE.GLSL3,
  vertexShader: `in vec4 aP; in vec4 aN; in vec4 aM; uniform vec3 uAt; out vec3 vP, vN; out vec4 vM; out vec3 vA; ${UNPACK} void main(){ vP=aP.xyz*${STEP}+uAt; vN=flat2(aN.xy); vM=aM; float w=aP.w, lo=mod(w,256.); vA=vec3(aN.z/63.,lo/255.,(w-lo)/65280.); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: LIGHT + ` uniform float uFade; in vec3 vP, vN; in vec4 vM; in vec3 vA; out vec4 col;
void main(){ if(uFade<1.){ float g=grain(); if(uFade>=0.?g>=uFade:g<-uFade) discard; }
 dPx=dFdx(vP); dPy=dFdy(vP); vec3 G=unit(vN), P=vP; float D=length(cameraPosition-P), ao=vA.x, hollow=vA.y*2.-1., near=smoothstep(7.,1.5,D);
 float side=(vM.x*255.-128.)*.002, big=vn(P*.55+3.), n1=vn(P*2.3), n2=vn(P*6.1+9.), n3=near>0.?vn(P*23.):.5; vec3 l1,l2,l3,l4; vec2 h1=vec2(.5),h2,h3=vec2(.4),h4; vec3 q=P+(vec3(n1,vn(P.yzx*2.2+7.),vn(P.zxy*2.1+4.))-.5)*.05;
 float loose=vM.y, rel=.5; vec3 alb, N=G; float cave=1., floorW;
 laid(q,G,1.31,7.,l2,h2); vec3 l5, qr=vec3(.8*q.x+.6*q.z,q.y,-.6*q.x+.8*q.z); vec2 h5; laid(qr,vec3(.8*G.x+.6*G.z,G.y,-.6*G.x+.8*G.z),3.9,7.,l5,h5); l5=vec3(.8*l5.x-.6*l5.z,l5.y,.6*l5.x+.8*l5.z); h2=h2*.62+h5*.38; l2=l2*.75+l5*.85; /* the same rock at two sizes, turned: no repeat to see */
 laid(q,G,.43,0.,l1,h1); float hr=h2.x*.75+h1.x*.25;
 floorW=smoothstep(-.010,.010+D*.0012,side+(.50-hr)*.10*step(side,.07)*(1.-loose*.7)+(n2-.5)*.015); /* the floor creeps into low places of the stone */
 vec3 rock=vec3(0.), rN=G; float rc=1.; if(floorW<.995){
  float worn=clamp(.5+(h2.x-.50)*1.5-hollow*.45+(big-.5)*.8,0.,1.), pit=smoothstep(.55,1.,h2.y); vec3 st=mix(c_stoneOld,c_stone,worn)*(.25+1.3*h1.x); st*=mix(vec3(1.),vec3(.86,.95,.84),smoothstep(.45,.7,n1)); rN=l1*2.4; rel=hr;
  float tw=clamp(vM.w+(n1-.5)*.75+(n2-.5)*.45+(h2.x-.50)*.8-loose*.1,0.,1.); tw=smoothstep(.36,.60,tw+(.6-h1.x)*.30-pit*.3); if(tw>.01){ laid(q,G,.15,2.,l3,h3); vec3 t=mix(c_turf,c_turf2,clamp(n2*1.3-.2+(n1-.5),0.,1.))*(.25+1.5*h3.x); t=mix(t,c_sandDark*.95,h3.y*.55*smoothstep(-.1,.7,G.y)); st=mix(st,t,tw*.93); rN=mix(rN,l3*2.4+l1*.7,tw); rel=mix(rel,h3.x*.4+hr*.6,tw); }
  float cw=clamp(vM.z+(vn(P*4.9+21.)-.5)*1.0+(n3-.5)*.3+(h2.y-.5)*.35-.12*tw,0.,1.); cw=smoothstep(.50,.64,cw); if(cw>.01){ laid(q+.13,G,.31,1.,l4,h4); vec3 k=mix(c_crust,c_crust2,smoothstep(.3,.7,vn(P*1.3+40.)))*(.30+1.2*h4.x); k=mix(k,k*1.12+vec3(.05,.04,.04),h4.y*.32); k*=mix(vec3(1.),vec3(.72,.62,.70),smoothstep(.55,.2,ao)*.7); st=mix(st,k,cw*.90); rN=mix(rN,l4*1.6+l1*.9,cw); rel=mix(rel,h4.x*.3+hr*.7,cw); }
  float sc=h1.y*smoothstep(.55,.75,vn(P*1.9+60.)+.25*G.y-.15*hollow-.10)*smoothstep(-.3,.2,G.y)*smoothstep(.35,.6,h2.x); st=mix(st,c_scraped*(.75+.25*n3),sc*.6);
  if(loose>.02){ vec3 b=c_bits*(.55+.75*h1.x)*(.62+.75*vn(P*5.+80.)); st=mix(st,mix(b,st,.55),loose*.6); }
  float dust=smoothstep(.95,1.3,G.y+hollow*.55+(h2.y-.5)*.35+(.5-h1.x)*.5+(n2-.5)*.4-.1*tw); st=mix(st,c_sand*(.50+.35*n3)*(.75+.5*h1.x),dust*.6); /* fine sand caught on flat and hollow places */
  rN=unit(G+(rN*mix(.55,1.,near)+l2*4.2)*.68); rc=(1.-.7*pit)*(.45+1.0*h2.x)*mix(.62+.62*rel,1.,.25)*(1.-.32*max(hollow,0.)); rock=st*(1.+.12*max(-hollow,0.))*(1.-.55*pit)*(.60+.72*h2.x); }
 vec3 fl=vec3(0.), fN=G; float fc=1.; if(floorW>.005){ vec2 p=P.xz; mat2 M=mat2(uWave.z,-uWave.w,uWave.w,uWave.z); float L=uWave.x*10.; vec2 pw=p+(vec2(vn(vec3(p*.9,1.)),vn(vec3(p*.9,5.)))-.5)*uWave.x*1.5+(vec2(vn(vec3(p*.13,2.)),vn(vec3(p*.13,7.)))-.5)*3.; vec4 r=texture(uPat,vec3((M*pw)/L,6.)), a=texture(uPat,vec3(p/.16,3.)), b=texture(uPat,vec3(p.yx/.61+.3,3.)); float st=vA.z*floorW, tr=r.a*st; vec2 rl=transpose(M)*((r.rg-.5)*5.46*uWave.y/uWave.x)*st*1.35;
  float g=mix(a.a,.45,smoothstep(.5,2.6,D)), coarse=clamp(vM.z*.8+tr*.7+(n1-.5)*.5,0.,1.); fl=mix(c_sand,c_sandDark,coarse*.62)*(.66+.62*g)*(.90+.2*big)*(.93+.14*n1); fl=mix(fl,fl*vec3(.70,.72,.58),vM.w*.55*smoothstep(.35,.7,n2*.6+n1*.4)); fl*=1.-.10*tr;
  fN=G+vec3(rl.x,0.,rl.y)+vec3(a.r-.5,0.,a.g-.5)*(.55+.5*coarse)*smoothstep(2.2,.3,D)+vec3(b.r-.5,0.,b.g-.5)*(.25+.35*coarse)*smoothstep(7.,1.5,D);
  float bw=loose+(n1-.5)*.6+(n2-.5)*.5; if(bw>.40){ float cut=(1.-smoothstep(.40,.78,bw))*.75; vec4 s=texture(uPat,vec3(p/.52,5.)), s2=texture(uPat,vec3(vec2(.8*p.x+.6*p.y,-.6*p.x+.8*p.y)/.93+.4,5.)); vec2 e=s2.rg-.5; e=vec2(.8*e.x-.6*e.y,.6*e.x+.8*e.y); float use=step(s2.b*.9,s.b), hb=mix(s2.b,s.b,use), tone=mix(s2.a,s.a,use); vec2 ul=mix(e,s.rg-.5,use); float k=smoothstep(cut,cut+.05,hb); fl*=1.-.45*smoothstep(cut-.16,cut,hb)*(1.-k)*smoothstep(.45,.75,bw); vec3 b2=c_bits*(.55+.45*tone); b2=mix(b2,c_crust,smoothstep(.78,.9,tone)*.5); b2=mix(b2,(n1>.5?c_turf:c_turf2)*1.45,smoothstep(.35,.75,n3+(n2-.5)*.7+(hb-.5)*.8+(.5-tone)*.5)*.7); b2=mix(b2,vec3(dot(b2,vec3(.34,.5,.16))),.25)*(.12+1.0*hb*hb+.12*hb); fl=mix(fl,b2,k); fN=mix(fN,G+vec3(ul.x,0.,ul.y)*2.6,k); fc=mix(1.,.35+1.1*hb,k); }
  fN=unit(fN); fc*=1.-.25*smoothstep(.10,.0,side)*(1.-loose*.5); }
 alb=mix(rock,fl,floorW); N=unit(mix(rN,fN,floorW)); cave=mix(rc,fc,floorW); if(uFar>.5){ col=vec4(alb,1.); return; }
 col=film(veil(seen(alb,P,N,G,clamp(ao*cave,0.,1.),vA.z*3.*(1.-floorW)),P)); }` }); }

/** Fine loose pieces, one shape drawn often. */
export function bitMaterial(U) { return new THREE.ShaderMaterial({ uniforms: { ...U, uAt: F(V()) }, glslVersion: THREE.GLSL3, vertexShader: `in vec4 aP; in vec2 aQ; uniform vec3 uAt; out vec3 vP, vN, vL; out float vT, vH; void main(){ vec3 b=vec3(aP.xyz)*${STEP}+uAt+vec3(1024.*${STEP},0.,1024.*${STEP}); float s=aQ.x*1e-5, a=aP.w/65535.*6.2832, t=aQ.y/65535., c=cos(a), n=sin(a), e=(t-.5)*.7; vec3 p=position, m=normal; p.xy=vec2(p.x*cos(e)-p.y*sin(e),p.x*sin(e)+p.y*cos(e)); m.xy=vec2(m.x*cos(e)-m.y*sin(e),m.x*sin(e)+m.y*cos(e)); p.xz=vec2(c*p.x-n*p.z,n*p.x+c*p.z); m.xz=vec2(c*m.x-n*m.z,n*m.x+c*m.z); float D=length(cameraPosition-b); s*=1.-smoothstep(3.6,5.2,D+t); vP=b+p*s; vN=m; vL=position*s+t*3.; vT=t; vH=p.y-.05; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: LIGHT + ` in vec3 vP, vN, vL; in float vT, vH; out vec4 col; void main(){ dPx=dFdx(vL); dPy=dFdy(vL); vec3 G=unit(vN), l; vec2 h; laid(vL,G,.19,0.,l,h); float t=fract(vT*7.3), n=vn(vL*70.); vec3 a=mix(c_bits*.45,c_bits*1.2,t)*(.5+.8*h.x); a=mix(a,c_turf*(.7+.9*h.x),step(t,.28)*smoothstep(.3,.6,n+G.y*.3)*.8); a=mix(a,c_crust*(.6+.6*h.x),step(.75,t)*smoothstep(.4,.55,n)); a=mix(a,c_sand*.6,smoothstep(.07,.0,vH)*.5); float low=smoothstep(-.01,.20,vH); col=film(seen(a*(.45+.55*low),vP,unit(G+l*1.2),G,(.55+.4*max(0.,G.y))*(.3+.7*low),.05)); }` }); }

export function waterBack(U) { return new THREE.ShaderMaterial({ uniforms: U, glslVersion: THREE.GLSL3, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: `out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }`, fragmentShader: LIGHT + ` in vec3 vD; out vec4 col; void main(){ vec3 d=normalize(vD); if(uWet<.5){ col=vec4(vec3(.80,.81,.82)*(.86+.14*d.y),1.); return; } vec3 c=waterFog(vec3(0.),400.,d,max(uDeep-cameraPosition.y,0.))*uGain; col=film(veil(c,cameraPosition+d*30.)); col.rgb+=(grain()-.5)/255.; }` }); }
export const offset = at => [at[0] - BACK.EDGE * STEP, -BACK.LOW, at[1] - BACK.EDGE * STEP];
