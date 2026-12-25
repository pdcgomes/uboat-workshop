// The visible sea: displaced surface, wake, foam, refraction, screen-space reflections, spray, and the cut face of the water.
import * as THREE from '../vendor/three.module.min.js';
import { OCEAN_GLSL } from './ocean.js';
import { SKY_GLSL } from './sky.js';
import { CAUSTIC_GLSL } from './caustics.js';
import { Wake, WAKE_GLSL } from './wake.js';
import { Spray } from './spray.js';
import { HullSide, RIPPLE_GLSL } from './hullside.js';
import { noiseTexture } from './noise.js';

const V3 = (...v) => ({ value: new THREE.Vector3(...v) }), F = v => ({ value: v });
export const WATER_GLSL = `uniform vec3 uScatter, uExt; uniform float uAmb;
vec3 waterFog(vec3 c, float d, vec3 dir, float depth){ vec3 T=exp(-uExt*d); float up=dir.y*.5+.5; vec3 s=uScatter*(uAmb+uSunPow*.55*max(uSunDir.y,.12))*mix(.22,3.1,up*up*up)*(1.+1.5*pow(max(dot(dir,uSunDir)*.5+.5,0.),6.))*exp(-depth*vec3(.09,.032,.027)); return c*T+s*(1.-T); }`;
const VERT = `precision highp float; precision highp sampler2D; ` + OCEAN_GLSL + WAKE_GLSL + RIPPLE_GLSL + ` uniform sampler2D uFoamMap, uNoise; uniform vec4 uFoamBox; uniform float uTime, uLag, uMesh; uniform vec3 uCentre; uniform float uLevel; varying vec2 vP; varying vec3 vW; varying float vH;
void main(){ vec2 p=uCentre.xz+position.xz; float d=length(vec3(p.x,uLevel,p.y)-cameraPosition); float gap=d*uMesh; vec2 oq=p+uScroll; vec3 D=textureLod(uDisp[0],oq/uPatch.x,0.).xyz+textureLod(uDisp[1],oq/uPatch.y,clamp(log2(gap/.2),0.,6.)).xyz*smoothstep(700.,60.,d)+textureLod(uDisp[2],oq/uPatch.z,clamp(log2(gap/.046),0.,7.)).xyz*smoothstep(90.,8.,d); D.y+=wakeAt(p,0.).x+ripAt(p,clamp(log2(d*uMesh/.15),0.,5.)).x; vec2 fb=(p+vec2(uLag,0.)-uFoamBox.xy)/uFoamBox.zw; if(uWakeOn>.01&&fb.x>.01&&fb.x<.99&&fb.y>.01&&fb.y<.99){ vec4 fo=(textureLod(uFoamMap,fb+vec2(.0016,0.),0.)+textureLod(uFoamMap,fb-vec2(.0016,0.),0.))*.5; vec2 q=p+uScroll; D.y+=(textureLod(uNoise,q*.05+uTime*.012,clamp(log2(gap/.05),1.,7.)).g+textureLod(uNoise,q*.13-uTime*.02,clamp(log2(gap/.02),1.,7.)).g-1.)*min(fo.b+fo.r*.5,1.)*.55+fo.r*.06; } vP=p; vH=D.y; vW=vec3(p.x+D.x,uLevel+D.y,p.y+D.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const FRAG = `precision highp float; precision highp sampler2D; ` + OCEAN_GLSL + SKY_GLSL + WATER_GLSL + WAKE_GLSL + RIPPLE_GLSL + `
uniform sampler2D uScene, uDepth, uNoise, uFoamMap, uFoamPat, uHullTex; uniform vec2 uRes; uniform float uBelow, uNear, uFar, uTime, uLag, uBlur, uLevel, uMask, uRough, uL, uDetail; uniform mat4 uProj, uInvBoat; uniform vec2 uPitDir; uniform vec3 uPit; uniform vec4 uFoamBox; varying vec2 vP; varying vec3 vW; varying float vH;
float lin(float z){ return uNear*uFar/(uFar-z*(uFar-uNear)); }
float sceneZ(vec2 u){ return lin(texture2D(uDepth,u).r); }
void main(){
 if(uPit.x>0.){ float a=dot(vW.xz,uPitDir), b=dot(vW.xz,vec2(-uPitDir.y,uPitDir.x)); if(a>-uPit.x&&a<uPit.y&&abs(b)<uPit.z) discard; } vec2 uv=gl_FragCoord.xy/uRes; vec3 toC=cameraPosition-vW; float dist=length(toC); vec3 V=toC/dist; vec3 vv=(viewMatrix*vec4(vW,1.)).xyz; float own=-vv.z; float sz=sceneZ(uv); if(sz<own-.004*own*.05) discard;
 if(uMask>.5){ vec3 b=(uInvBoat*vec4(vW,1.)).xyz; vec2 t=vec2(b.x/uL,(b.y+6.)/10.5); if(t.x>0.&&t.x<1.&&t.y<1.&&t.y>0.&&abs(b.z)<texture2D(uHullTex,t).r-.02) discard; }
 vec2 q=vP+uScroll; vec4 s0=texture2D(uSlope[0],q/uPatch.x), s1, s2; vec2 qx=dFdx(q), qy=dFdy(q), hx=qx+vec2((qx.x<0.?-1.:1.)*uBlur,0.), hy=qy+vec2((qy.x<0.?-1.:1.)*uBlur,0.); s1=textureGrad(uSlope[1],q/uPatch.y,hx/uPatch.y,hy/uPatch.y); s2=textureGrad(uSlope[2],q/uPatch.z,hx/uPatch.z,hy/uPatch.z);
 float f1=smoothstep(900.,120.,dist), f2=smoothstep(160.,14.,dist); vec2 sl=s0.xy+s1.xy*f1+s2.xy*f2; sl+=wakeAt(vP,clamp(log2(dist/220.),0.,4.)).yz; vec2 sl0=sl; sl+=ripAt(vP,clamp(log2(dist*.012/.15),0.,5.)).yz; vec2 sls=sl*mix(.65,.18,smoothstep(8.,55.,dist)); vec3 Ns=normalize(vec3(-sls.x,1.,-sls.y));
 vec3 n4=textureGrad(uNoise,q*.23+uTime*.013,hx*.23,hy*.23).rgb-.5, n5=textureGrad(uNoise,q*.61-uTime*.021,hx*.61,hy*.61).rgb-.5; sl+=(n4.xy+n5.yz)*.055*smoothstep(60.,4.,dist); bool above=uBelow<.5; vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
 float rough=.055+.2*(1.-exp(-dist*.0035))*(.5+uRough);
 // foam: whitecaps carried by the simulation, plus the boat's own. Fresh foam is a heap with holes torn in it; as it ages it opens into lace.
 float fm=s0.w*.95+s1.w*.7*f1+s2.w*.25*f2; vec2 fb=(vP+vec2(uLag,0.)-uFoamBox.xy)/uFoamBox.zw; vec3 fo=vec3(0.); if(uWakeOn>.01&&fb.x>0.&&fb.x<1.&&fb.y>0.&&fb.y<1.) fo=textureLod(uFoamMap,fb,0.).rgb*smoothstep(0.,.12,fb.x)*smoothstep(0.,.1,fb.y)*smoothstep(1.,.9,fb.y);
 float fresh=clamp(fo.r+smoothstep(.5,1.25,fm)*.8,0.,1.15), old=clamp(fo.g+fm*.42,0.,1.), churn=clamp(fo.b,0.,1.); vec2 fq=q+sl0*.25, gx=dFdx(q)*1.25, gy=dFdy(q)*1.25; float foot=max(length(gx),length(gy)), crisp=1./(1.+foot*foot*900.); gx.x+=(gx.x<0.?-1.:1.)*uBlur; gy.x+=(gy.x<0.?-1.:1.)*uBlur; crisp*=1./(1.+uBlur*4.); float close=smoothstep(45.,8.,dist), fine=smoothstep(24.,5.,dist), m1=0., foam=0., t3=.4, ck=.4; vec4 pa=vec4(.4), pb=pa, pc=pa, pd=pa; bool foamy=fresh+old>.015;
 if(foamy){ pa=textureGrad(uFoamPat,fq/5.3,gx/5.3,gy/5.3); pb=textureGrad(uFoamPat,fq.yx/8.3+.21,gx.yx/8.3,gy.yx/8.3); if(close>0.) pc=textureGrad(uFoamPat,fq/1.37+.6,gx/1.37,gy/1.37); if(fine>0.) pd=textureGrad(uFoamPat,fq.yx/.43+.13,gx.yx/.43,gy.yx/.43);
 float heap=(pd.g*.6+pd.r*.4-.4)*.3*fine+pa.b*.4+pb.b*.3+pa.g*.12+mix(.09,pc.g*.18,close)+pa.r*.1, lace=max(pa.r,pb.r*.8)*.86+(mix(.45,pc.r,close)-.45)*.28; m1=smoothstep(1.-fresh*.74,1.27-fresh*.66,heap+.1); float far=smoothstep(25.,130.,dist), m2=mix(smoothstep(.98-old*.8,1.27-old*.62,lace)*mix(.5,.85,old),smoothstep(.12,.95,old)*(.1+.7*pb.b),far*.72); m2*=mix(1.,.25+.75*pc.r+.45*pc.g,close*.8); m1=mix(m1,fresh*(.35+.6*pb.b),far*.4); foam=clamp(max(m1,m2*(1.-m1*.5)),0.,1.); t3=pa.g; ck=pa.a; }
 float milk=clamp(churn*.5+fresh*.25+fm*fm*.2,0.,.8);
 if(above){
  float nv=max(dot(N,V),.02); vec3 R=reflect(-V,N); R.y=abs(R.y)+.004; float Fr=.02+.98*pow(1.-nv,5.)/(1.+rough*4.);
  R=normalize(R); float turn=max(length(dFdx(R)),length(dFdy(R))); vec2 sk=vec2(textureSize(uClouds,0)); float el=sqrt(asin(clamp(R.y,0.,1.))/1.5708); vec3 refl=skyColor(R,max(rough*12.+.6,log2(max(turn*max(sk.x*.159/max(sqrt(1.-R.y*R.y),.1),sk.y*.318/max(el,.08)),1.)))); // where the surface curves sharply one pixel takes in a wide stretch of sky
  // march the reflected ray through the depth buffer so the boat shows in the water
  if(uDetail>.5&&dist<170.){ vec3 Rs=reflect(-V,Ns); Rs.y=abs(Rs.y)+.004; vec3 rv=normalize((viewMatrix*vec4(Rs,0.)).xyz), p=vv; float st=.22+own*.006; float hit=0.; vec2 hu; for(int i=0;i<26;i++){ p+=rv*st; st*=1.17; vec4 c=uProj*vec4(p,1.); vec2 u=c.xy/c.w*.5+.5; if(p.z>-uNear||u.x<0.||u.x>1.||u.y<0.||u.y>1.) break; float z=sceneZ(u), dz=-p.z-z; if(dz>0.&&dz<st*2.6+.25&&z<900.){ hit=1.; hu=u; break; } } if(hit>.5){ vec2 g=smoothstep(vec2(0.),vec2(.07),hu)*smoothstep(vec2(1.),vec2(.93),hu); refl=mix(refl,texture2D(uScene,hu).rgb,g.x*g.y*.92); } }
  vec2 off=Ns.xz*vec2(1.,-1.)*.12*clamp(sz-own,0.,2.)/(1.+own*.06); vec2 uv2=clamp(uv+off,.001,.999); float z2=sceneZ(uv2); if(z2<own){ uv2=uv; z2=sz; } vec2 o1=1.2/uRes; if(own<140.&&z2-own<30.) z2=max(z2,max(max(sceneZ(uv2+o1),sceneZ(uv2-o1)),max(sceneZ(uv2+vec2(o1.x,-o1.y)),sceneZ(uv2+vec2(-o1.x,o1.y))))); float ray=dist/own, thick=max(0.,(z2-own)*ray); if(uPit.x>0.) thick=max(thick,90.); vec3 bg=texture2D(uScene,uv2).rgb;
  vec3 body=waterFog(bg,min(thick*7.,400.),vec3(0.,-.55,0.),1.5); float back=pow(clamp(dot(normalize(vec3(-uSunDir.x,0.,-uSunDir.z)),normalize(vec3(V.x,0.,V.z)))*.5+.5,0.,1.),3.); float crest=clamp(vH*.35+.25,0.,1.6); body+=uScatter*vec3(.8,1.15,.95)*uSunPow*crest*(back*1.5+.1)*(1.-nv*.6)*(1.-exp(-thick)); body=mix(body,(uScatter*2.2+vec3(.12,.15,.15)*uAmb)*(uAmb*.6+uSunPow*uSunDir.y*.26),milk);
  vec3 H=normalize(V+uSunDir); float a=rough*rough+.0006+min(turn*turn*.12,.12), nh=max(dot(N,H),0.), D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.)); float cloudCut=1.-textureLod(uClouds,skyUV(uSunDir),2.).a*.85; vec3 spec=uSunCol*uSunPow*min(D,900.)*(.02+.98*pow(1.-max(dot(V,H),0.),5.))*.25/max(nv,.12)*max(dot(N,uSunDir),0.)*cloudCut*step(uSunDir.y*.2,1.);
  vec3 c=mix(body,refl,Fr)+min(spec,vec3(28.)); if(foamy){ float he=pc.a*.35*close+(pd.a-.4)*.5*fine, ha=pa.a+he; vec2 fg=(vec2(textureGrad(uFoamPat,fq/5.3+vec2(.0066,0.),gx/5.3,gy/5.3).a,textureGrad(uFoamPat,fq/5.3+vec2(0.,.0066),gx/5.3,gy/5.3).a)-pa.a)/.035; if(close>0.) fg+=(vec2(textureGrad(uFoamPat,fq/1.37+vec2(.6256,.6),gx/1.37,gy/1.37).a,textureGrad(uFoamPat,fq/1.37+vec2(.6,.6256),gx/1.37,gy/1.37).a)-pc.a)*.35*close/.035;
   vec3 fN=normalize(N+vec3(-fg.x,0.,-fg.y)*.16*m1*crisp); float occ=mix(.8,mix(.44,1.,smoothstep(.18,.72,ha)),crisp); vec3 fl=((uHor*.5+uZen*.5)*.8*occ+uSunCol*uSunPow*(max(dot(fN,uSunDir),0.)*.24+.025)*cloudCut)*.92; c=mix(c,fl,foam*mix(.8,.97,m1)); }
  float fogA=1.-exp(-pow(dist/2600.,1.6)); c=mix(c,skyColor(normalize(vec3(-V.x,.012,-V.z)),3.),fogA); float edge=smoothstep(0.,.12,thick); gl_FragColor=vec4(mix(bg,c,max(edge,foam)),1.);
 } else {
  vec3 n=normalize(mix(-N,vec3(0.,-1.,0.),.35+.4*smoothstep(4.,45.,dist))); float cosI=max(dot(n,V),0.), s2=1.777*(1.-cosI*cosI); vec3 T=normalize(-V*1.333+n*(1.333*cosI-sqrt(max(.0004,1.-s2)))); vec3 c;
  // inside a cone about 97 degrees wide you see the sky; outside it the surface mirrors the deep. The change-over is soft because the ripples are finer than the drawing.
  vec3 rf=waterFog(vec3(0.),60.,normalize(vec3(-V.x,-abs(V.y),-V.z)),max(0.,uLevel-cameraPosition.y))*1.1; float win=smoothstep(1.12,.62,s2); vec2 u2=clamp(uv+N.xz*.05,.001,.999); vec3 up=skyColor(normalize(vec3(T.x,abs(T.y)+.02,T.z)),2.5); if(sceneZ(u2)<700.&&sceneZ(u2)>own) up=texture2D(uScene,u2).rgb; float sd=max(dot(T,uSunDir),0.); up+=uSunCol*uSunPow*(pow(sd,180.)*3.+pow(sd,14.)*.16); c=mix(rf,up*(.35+.6*win),win); c=mix(c,c*.4+uScatter*uSunPow*(.35+2.1*ck*ck+.9*(t3-.4)),smoothstep(0.,1.1,foam*.75+milk)*.8); gl_FragColor=vec4(waterFog(c,dist,-V,max(0.,uLevel-cameraPosition.y)),1.-smoothstep(35.,120.,dist));
 }
}`;
// The walls of the pit. They are shaded as open water seen along the view ray, not as a painted surface, so corners disappear and the light has depth.
const FACE = `precision highp float; precision highp sampler2D; ` + OCEAN_GLSL + SKY_GLSL + WATER_GLSL + CAUSTIC_GLSL + WAKE_GLSL + ` uniform float uLevel; varying vec3 vW;
void main(){ float top=uLevel+oceanHeight(vW.xz)+wakeAt(vW.xz,0.).x, d=top-vW.y; if(d<0.) discard; vec3 toW=vW-cameraPosition; float dist=length(toW); vec3 dir=toW/dist;
 float seen=min(d*.8+max(-dir.y,0.)*14.,62.); vec3 col=waterFog(vec3(0.),900.,vec3(dir.x*.8,.42,dir.z*.8),seen)*2.1;
 float sh=0., ws=0., t=2.5, lod=2.2+clamp(log2(dist/60.),0.,2.5); for(int i=0;i<7;i++){ vec3 p=vW+dir*t; float dp=uLevel-p.y; if(dp>.2){ float w=exp(-t*.022)*exp(-dp*.04); vec2 g=(p.xz+uCaus.xy*dp+uCausS); float c=textureLod(uCausB,g/uPatch.y,lod).r*.6+textureLod(uCausB,g.yx/(uPatch.y*3.1),max(lod-1.4,0.)).r*.9; sh+=(c-1.5)*w; ws+=1.; } t*=1.62; }
 col*=max(.5,1.+sh/max(ws,1.)*2.6*uCaus.w); col=max(col,min(uHor*vec3(.07,.2,.25),vec3(.0013,.0054,.0105))*exp(-seen*.022)); col+=uHor*.3*exp(-d*3.5); gl_FragColor=vec4(col,1.); }`;
export class Water {
  constructor(renderer, ocean, sky, { rings = 300, spokes = 420, foam, drops, every, side } = {}) {
    this.r = renderer; this.ocean = ocean; this.sky = sky; const pos = [], idx = [], R0 = .6, R1 = 7600;
    pos.push(0, 0, 0); for (let i = 0; i < rings; i++) { const t = i / (rings - 1), r = R0 * Math.pow(R1 / R0, Math.pow(t, .92)); for (let j = 0; j < spokes; j++) { const a = (j + (i % 2) * .5) / spokes * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
    for (let j = 0; j < spokes; j++) idx.push(0, 1 + (j + 1) % spokes, 1 + j); for (let i = 0; i < rings - 1; i++) for (let j = 0; j < spokes; j++) { const a = 1 + i * spokes + j, b = 1 + i * spokes + (j + 1) % spokes, c = a + spokes, d = b + spokes; if (i % 2) idx.push(a, b, d, a, d, c); else idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const U = this.uniforms = { ...ocean.uniforms, ...sky.uniforms, uScatter: V3(), uExt: V3(.15, .029, .024), uAmb: F(.6), uCentre: V3(), uLevel: F(0), uScene: F(null), uDepth: F(null), uNoise: F(noiseTexture()), uHullTex: F(null), uRes: { value: new THREE.Vector2() }, uNear: F(.1), uFar: F(1), uTime: F(0), uLag: F(0), uBlur: F(0), uMesh: F(9.4 / rings * 1.1), uPitDir: { value: new THREE.Vector2(0, 1) }, uPit: V3(), uMask: F(0), uRough: F(.5), uL: F(76), uHalfL: F(38), uDetail: F(1), uBelow: F(0), uProj: F(new THREE.Matrix4()), uInvBoat: F(new THREE.Matrix4()), uFoamBox: { value: new THREE.Vector4(-120, -28, 166, 56) }, uSpeed: F(0), uWakeOn: F(1) };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: true })); this.mesh.frustumCulled = false; this.mesh.renderOrder = -1;
    this.face = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: U, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: FACE })); this.face.frustumCulled = false;
    this.wake = new Wake(renderer, U, { foam, every }); this.spray = new Spray(U, drops); this.side = new HullSide(renderer, U, side); this.wake.join(U);
  }
  /**
   * Opens a pit in the sea around the boat for the cutaway. It always faces the camera: its far wall stands just behind the hull, and the lower the
   * camera, the further the near and side walls draw back, so nothing hides the boat and every line of sight ends in water, sea or sky.
   */
  pit(camera, L, halfBeam, keel, level) {
    const e = camera.matrixWorld.elements, dn = Math.sign(e[9]) || 1, x = e[8] - e[4] * dn, z = e[10] - e[6] * dn, n = Math.hypot(x, z) || 1, cx = x / n, cz = z / n, c = camera.position, h = c.y - level; // e[8..10] points back at the viewer, e[4..6] is up
    const reach = (a, b) => Math.hypot(a * L / 2, b * halfBeam), back = reach(cx, cz) + .8, near = reach(cx, cz) + 5, wide = reach(-cz, cx) + 9, gap = Math.max(0, c.x * cx + c.z * cz - near), side = Math.abs(c.z * cx - c.x * cz), spread = h < .5 ? 3000 : Math.min(3000, 1.6 * gap * keel / h + 3000 * (1 - THREE.MathUtils.smoothstep(h / (gap + 1), .13, .42)) ** 4), low = THREE.MathUtils.smoothstep(12 - h, 0, 8);
    const a = near + spread, b = Math.max(wide + spread, (side + 25) * low), U = this.uniforms, m = this.face; U.uPitDir.value.set(cx, cz); U.uPit.value.set(back, a, b);
    m.rotation.y = Math.atan2(cx, cz); m.scale.set(2 * b, 915, a + back); m.position.set(cx * (a - back) / 2, level + 15 - 457.5, cz * (a - back) / 2);
  }
  dispose() { this.wake.dispose(); this.spray.dispose(); this.side.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.face.geometry.dispose(); this.face.material.dispose();  }
}
