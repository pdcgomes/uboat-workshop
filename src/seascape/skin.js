// How things on a sea floor are lit and coloured. Colours are kept as in white light; the water takes away what it takes on the whole way: sun to thing to eye.
import * as THREE from '../../vendor/three.module.min.js';
import { WATER_GLSL } from '../water.js';
const V3 = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), F = value => ({ value });
/** Loss per metre for red, green, blue: fitted to Jerlov's water types (600 to 650, 550, 475 nm). */
export const WATERS = { IB: [.30, .071, .033], II: [.32, .089, .062], III: [.36, .12, .117] };

export function lights() { return { uSunDir: F(V3(.42, .86, .30).normalize()), uSunPow: F(1), uScatter: F(V3()), uExt: F(V3()), uAmb: F(.6), uKd: F(V3()), uDeep: F(5), uGain: F(1), uLamp: F(0), uTime: F(0), uShade: F(null), uShadeM: F(new THREE.Matrix4()), uShadeOn: F(0), uShadePx: F(1 / 2048), uPat: F(null), uWet: F(1), uFlat: F(0) }; }
/** Sets the water for a depth of the sea floor. Gain: the eye opens as it gets darker; hue is left as it is. */
export function dive(U, deep, type = 'II', lamp = 0) { const k = WATERS[type]; U.uKd.value.set(...k); U.uExt.value.set(k[0] + .06, k[1] + .055, k[2] + .06) /* the way to the eye loses more than the way down: scattering too */; U.uDeep.value = deep; const h = deep - .3, own = [.09, .032, .027], base = [.030, .300, .440]; U.uScatter.value.set(...base.map((b, i) => b * Math.exp(-h * (k[i] * 1.02 - own[i])))); const e = k.map(v => Math.exp(-v * h * 1.1)), lum = .2126 * e[0] + .7152 * e[1] + .0722 * e[2]; U.uGain.value = 1.0 / Math.pow(lum, .84); U.uLamp.value = lamp; }

export const LIGHT = `precision highp sampler2DArray; uniform sampler2DArray uPat; uniform vec3 uSunDir; uniform float uSunPow; ` + WATER_GLSL + ` uniform vec3 uKd; uniform float uDeep, uGain, uLamp, uTime, uShadeOn, uShadePx, uWet, uFlat; uniform highp sampler2D uShade; uniform mat4 uShadeM;
float ripples(vec2 p, float soft){ /* light bent by the waves above: two nets that slide over each other. Average about 1 */ float t=uTime; vec4 a=texture(uPat,vec3(p/2.3+vec2(.013,.021)*t,4.)), b=texture(uPat,vec3(p.yx/2.9+vec2(-.017,.012)*t+.4,4.)); float n=min(a.b,b.b)*2.1+min(a.a,b.a)*1.5; return mix(.52+n*1.25,1.,soft); }
float shade(vec3 P, vec3 N){ if(uShadeOn<.5) return 1.; vec4 s=uShadeM*vec4(P+N*.0022,1.); vec3 q=s.xyz*.5+.5; if(q.x<.01||q.x>.99||q.y<.01||q.y>.99) return 1.; float r=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.2832, o=0.; for(int k=0;k<8;k++){ float a=r+float(k)*2.4, d=sqrt((float(k)+.5)/8.)*5.5*uShadePx; o+=step(q.z-.0012,texture2D(uShade,q.xy+vec2(cos(a),sin(a))*d).r); } return o/8.; }
/* alb: colour in white light. N: fine normal. G: broad normal. ao: how open. wrap: light that goes round an edge through the tissue */
vec3 seen(vec3 alb, vec3 P, vec3 N, vec3 G, float ao, float wrap){
 float d=max(uDeep-P.y,0.); vec3 toE=cameraPosition-P; float D=length(toE); vec3 V=toE/D;
 float nl=dot(N,uSunDir), gl=dot(G,uSunDir), sun=max(0.,(nl+wrap)/(1.+wrap))*smoothstep(-.25-wrap,.15,gl);
 vec3 down=exp(-uKd*d*1.12), beam=exp(-uKd*d*1.05);
 vec2 gp=P.xz-uSunDir.xz/uSunDir.y*(P.y-uDeep)*.35; float net=ripples(gp,smoothstep(1.,26.,d)*.65+.12+smoothstep(2.5,11.,D)*.45+(1.-smoothstep(.0,.6,G.y+.4))*.2);
 float direct=exp(-d*.045); /* deeper down the light comes from everywhere and shadows fade */ vec3 c=beam*vec3(1.,.97,.90)*1.75*direct*net*sun*shade(P,G);
 float up=N.y*.5+.5; c+=down*(vec3(.60,.80,.95)*mix(.08,.74,up*up)+vec3(.9)*(1.-direct)*up*up)*ao*(.35+.65*ao); /* light from all over the water above */
 c+=vec3(.10,.55,.75)*down*.20*ao; /* and from the side */
 c+=down*vec3(.62,.55,.42)*.50*(1.-up)*(1.-up)*mix(ao,1.,.15)*exp(-max(P.y,0.)*2.2); /* and back from the sand */
 c*=alb*mix(1.,.80+.35*ao,.8);
 if(uFlat>.5) return alb*(.35+.65*ao)*(.62+.38*N.y);
 c*=uGain; if(uLamp>0.){ float f=max(0.,dot(N,V)); c=mix(c,c*.5,uLamp)+uLamp*alb*(f*.85+.15)*mix(ao,1.,.5)*1.35*exp(-uExt*D*2.)*min(1./(D*D+.12),2.2)*smoothstep(.72,.95,dot(normalize(P-cameraPosition),-V)); }
 if(uWet<.5) return alb*(max(0.,nl)*1.2*shade(P,G)+.55*ao*(.6+.4*up));
 return waterFog(c/uGain,D,-V,max(uDeep-cameraPosition.y,0.))*uGain; }
vec3 unit(vec3 v){ float l=length(v); return l>1e-3?v/l:vec3(0.,1.,0.); }
vec4 film(vec3 c){ c=max(c,0.); c=c*(1.+c*.09)/(1.+c*.72); /* a soft shoulder */ return vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }`;

const PAT = `
/* a pattern laid on from three sides. gives lean (xyz to add to the normal), height, extra */
void laid(vec3 P, vec3 N, float tile, float layer, out vec3 lean, out vec2 ha){ vec3 w=pow(abs(N),vec3(5.)); w/=w.x+w.y+w.z; vec3 q=P/tile; vec4 a=texture(uPat,vec3(q.zy,layer),-.7), b=texture(uPat,vec3(q.xz+.37,layer),-.7), c=texture(uPat,vec3(q.xy+.71,layer),-.7); lean=vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.r-.5,c.g-.5,0.)*w.z; ha=a.ba*w.x+b.ba*w.y+c.ba*w.z; }`;
const N3 = `float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); } float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z); }`;
const col = c => F(V3(...c));
export function paints(card) { const c = card.colour; return { uTis: col(c.tissue), uTis2: col(c.tissue2), uTip: col(c.tip), uCup: col(c.cup), uTurf: col(c.turf), uCrust: col(c.crust), uP: F(new THREE.Vector4(card.pattern.tile, card.pattern.layer, card.pattern.depth, card.engine === 'tips' ? 1 : 0)) }; }

/** Living skin over dead stone. many: one mesh drawn often (place + turn + size per copy). */
export function skinMaterial(U, card, many = false) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...paints(card) }, glslVersion: THREE.GLSL3,
  vertexShader: `in vec4 paint; in float ao; ${many ? 'in vec4 aPlace; in vec4 aTurn;' : ''} out vec3 vP, vN, vL; out vec4 vM; out float vA; out float vT; void main(){ vec3 p=position, n=normal; vL=p; vT=.5; ${many ? 'float c=aTurn.x, s=aTurn.y; p*=aPlace.w; p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z); n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z); p+=aPlace.xyz; vT=aTurn.z; vL+=aTurn.w*7.;' : ''} vP=p; vN=n; vM=paint; vA=ao; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `precision highp float; ` + LIGHT.replaceAll('texture2D', 'texture') + PAT + N3 + ` uniform vec3 uTis,uTis2,uTip,uCup,uTurf,uCrust; uniform vec4 uP; in vec3 vP, vN, vL; in vec4 vM; in float vA; in float vT; out vec4 col;
void main(){ vec3 G=unit(vN); float D=length(cameraPosition-vP); vec3 l1,l2; vec2 h1,h2; laid(vL,G,uP.x,uP.y,l1,h1); laid(vL,G,.11,2.,l2,h2);
 float n1=vn(vL*31.), n2=vn(vL*120.), live=smoothstep(.36,.64,vM.x+(h2.x-.5)*.35+(n2-.5)*.25), var=clamp(vM.z+(vT-.5)*.7+(n1-.5)*.5,0.,1.);
 vec3 t=mix(uTis2,uTis,var); float young=clamp(vM.y,0.,1.), far=smoothstep(.9,2.,D);
 if(uP.w>.5){ t=mix(t*.62,uCup*1.12,h1.x*.95*(1.-.7*h1.y)); t=mix(t,uCup*.86,far*.62); young=mix(young,sqrt(max(young,0.)),far*.7); t=mix(t,uTip*(.55+.55*max(h1.x,far*.6)),young*.9); }
 else { t=mix(t,uCup,smoothstep(.40,.9,h1.x)*.85); t*=1.-.55*h1.y; t=mix(t*.80,t*1.12+uTip*.05,smoothstep(.25,.85,young*1.6)); t*=.88+.24*vn(vL*55.); t*=mix(.72,1.06,smoothstep(.45,.95,vA)); }
 /* dead parts: weed, dust, pink crust in the shade, a pale line where the living edge ends */
 vec3 d=uTurf*(.45+1.0*h2.x)*(.75+.5*n1); d=mix(d,vec3(.36,.32,.24),smoothstep(.62,.9,h2.y+G.y*.25)*.45); float cr=smoothstep(.56,.70,vn(vL*19.+7.)+.18*(1.-G.y)-.25*(vA-.5)); d=mix(d,uCrust*(.6+.7*h2.x),cr*.75); d=mix(d,uTurf*vec3(.8,1.15,.6),smoothstep(.6,.8,vn(vL*8.+3.))*.5);
 float edge=smoothstep(.0,.5,live)*smoothstep(1.,.5,live); vec3 a=mix(d,t,live)+edge*vec3(.045,.04,.03);
 float sandy=smoothstep(.022,.0,vL.y+(n1-.5)*.02+(h2.x-.5)*.012); a=mix(a,vec3(.42,.37,.28)*(.7+.5*h2.x),sandy*.85*step(-.2,G.y));
 vec3 N=unit(G+(l1*live*uP.z+l2*(1.-live)*1.5)*2.); float cave=mix(.62+.5*h2.x,uP.w>.5?.55+.6*h1.x:.72+.42*h1.x,live);
 col=film(seen(a,vP,N,G,vA*cave,.22*live)); if(uFlat>.5) col=vec4(seen(a,vP,N,G,vA*cave,0.),1.); /* bare colour, for the far pictures */ }` }); }

export function sandMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, glslVersion: THREE.GLSL3, vertexShader: `in float ao; out vec3 vP, vN; out float vA; void main(){ vP=position; vN=normal; vA=ao; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: `precision highp float; ` + LIGHT.replaceAll('texture2D', 'texture') + PAT + N3 + ` in vec3 vP, vN; in float vA; out vec4 col;
void main(){ vec3 G=unit(vN); vec2 p=vP.xz; float D=length(cameraPosition-vP); vec4 a=texture(uPat,vec3(p/.12,3.)), b=texture(uPat,vec3(p.yx/.47+.3,3.)), c=texture(uPat,vec3(p/1.9+.1,2.));
 float w=vn(vec3(p*1.1,1.))*2.2+vn(vec3(p*3.1,4.))*.5, k=6.2832/.13, ph=(p.x*.86+p.y*.5+w*.12)*k, am=.16*smoothstep(.25,.7,vn(vec3(p*.55,9.)))*smoothstep(8.,2.,D); /* low ripples a hand apart, not everywhere */ vec2 rp=vec2(.86,.5)*cos(ph)*am;
 float g=mix(a.a,.5,smoothstep(.6,3.,D)); vec3 s=mix(vec3(.36,.31,.235),vec3(.56,.50,.40),g)*(.88+.24*b.b)*(.90+.2*c.b); s=mix(s,s*vec3(.74,.72,.62),smoothstep(.55,.8,c.a)*.5); s=mix(s,vec3(.62,.38,.33),step(.965,a.a*step(.5,b.a))*.6*smoothstep(1.5,.5,D));
 vec3 N=normalize(G+vec3(-rp.x,0.,-rp.y)+vec3(a.r-.5,0.,a.g-.5)*.75*smoothstep(2.5,.4,D)+vec3(b.r-.5,0.,b.g-.5)*.35*smoothstep(9.,2.,D));
 col=film(seen(s*(.72+.28*vA)*(.94-.12*sin(ph)*am*4.),vP,N,G,vA,.05)); }` }); }

/** The water behind everything. */
export function waterMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, glslVersion: THREE.GLSL3, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: `out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }`, fragmentShader: `precision highp float; ` + LIGHT.replaceAll('texture2D', 'texture') + ` in vec3 vD; out vec4 col; void main(){ vec3 d=normalize(vD); if(uWet<.5){ col=vec4(vec3(.80,.81,.82)*(.86+.14*d.y),1.); return; } vec3 c=waterFog(vec3(0.),400.,d,max(uDeep-cameraPosition.y,0.))*uGain; col=film(c); col.rgb+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.; }` }); }

/** Small parts on the skin. Each copy: aA = place + size, aB = direction + (light in whole numbers, pale in the rest). They shrink away with distance, where the skin's own pattern takes over. */
export function sprigMaterial(U, card, near) { const s = card.sprigs; return new THREE.ShaderMaterial({ uniforms: { ...U, ...paints(card), uSize: F(new THREE.Vector4(s.width || .01, s.length, s.kind === 'worm' ? 1 : 0, s.kind === 'twig' ? 1 : 0)), uFade: F(new THREE.Vector2(...s.reach)) }, glslVersion: THREE.GLSL3, side: s.kind === 'worm' ? THREE.DoubleSide : THREE.FrontSide,
  vertexShader: `in vec4 aA; in vec4 aB; in float tone; uniform vec4 uSize; uniform vec2 uFade; uniform float uTime; out vec3 vP, vN, vG; out float vH, vPale, vL, vR, vT, vLen; out vec2 vO;
float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7))*31.)*43758.5453); } void main(){ vec3 d=aB.xyz; float l=floor(aB.w); vPale=aB.w-l; vL=l/63.; vR=h(aA.xyz); float an=vR*6.2832; vec3 u=normalize(abs(d.y)<.9?vec3(d.z,0.,-d.x):vec3(0.,-d.z,d.y)), v=cross(d,u); vec3 e=u*cos(an)+v*sin(an), f=cross(e,d);
 float D=length(cameraPosition-aA.xyz), k=1.-smoothstep(uFade.x,uFade.y,D), fat=1.+.4*smoothstep(uFade.x*.4,uFade.x*1.2,D); vec3 p=position; float w=uSize.x*(uSize.w>.5?.8+.45*vR:aA.w), L=uSize.y*aA.w; if(uSize.z>.5){ fat=1.; w=uSize.y*aA.w; L=w; } p=vec3(p.x*w*fat,p.y*L*mix(.4,1.,k),p.z*w*fat)*(k>0.?1.:0.); if(uSize.w>.5) p.xz+=vec2(.18,.1)*(vR-.5)*L*position.y*position.y; vec3 q=e*p.x+d*p.y+f*p.z; vec3 n=normalize(vec3(normal.x,normal.y*w/max(L,.0005),normal.z)); vN=e*n.x+d*n.y+f*n.z; vG=d; vP=aA.xyz+q-(uSize.z>.5?0.:1.)*d*(1.-k)*w*.6; vH=position.y; vT=tone; vLen=L; vO=position.xz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: `precision highp float; ` + LIGHT.replaceAll('texture2D', 'texture') + N3 + ` uniform vec3 uTis,uTis2,uTip,uCup,uTurf; uniform vec4 uSize; in vec3 vP, vN, vG; in float vH, vPale, vL, vR, vT, vLen; in vec2 vO; out vec4 col;
void main(){ vec3 N=unit(vN); if(!gl_FrontFacing&&uSize.z<.5) N=-N; vec3 a; float ao=vL, knob=.5; if(uSize.w>.5){ /* rows of small cups round the twig */ float an=atan(vO.y,vO.x)/6.2832*6., rw=vH*vLen/.00165, j=floor(rw); vec2 q=vec2(fract(an+.5*mod(j,2.)+vR*3.)-.5,fract(rw)-.5); float fine=smoothstep(.9,.35,length(cameraPosition-vP)); knob=mix(.6,smoothstep(.62,.12,length(q*vec2(1.,.9))),fine); N=normalize(N+vG*(q.y*1.1*fine*(1.-smoothstep(.85,.95,vH)))); ao*=.55+.6*knob; }
 if(uSize.z>.5){ vec3 c=vPale<.25?vec3(.03,.10,.42):vPale<.5?vec3(.60,.20,.03):vPale<.75?vec3(.62,.42,.05):vec3(.45,.40,.36); a=mix(vec3(.55,.5,.42),c,vT); a*=.55+.6*vH; }
 else { float n1=vn(vP*31.); vec3 t=mix(uTis2,uTis,clamp(.5+(n1-.5)*.9+(vR-.5)*.35,0.,1.)); a=mix(t*.62,uCup,smoothstep(.1,.95,vH)*(uSize.w>.5?.75:.8)); a=mix(a,uTip*(.62+.42*vH),clamp(vPale*1.05+(uSize.w>.5?smoothstep(.8,1.,vH)*.38:0.),0.,1.)); a*=mix(1.,.30,vT)*(uSize.w>.5?.72+.5*knob:1.); ao*=uSize.w>.5?mix(.30,1.,smoothstep(0.,.9,vH)):mix(.42,1.,smoothstep(.1,.8,vH)); }
 col=film(seen(a,vP,N,unit(mix(N,vG,.5)),ao,.35)); }` }); }

// ---- shapes of the small parts ------------------------------------------------------------------------------------------
function turned(rings, seg, wob = 0) { /* rings: [radius, height, tone] from foot to mouth */ const pos = [], nor = [], tone = [], idx = []; rings.forEach(([r, y, t], j) => { const a = rings[Math.max(0, j - 1)], b = rings[Math.min(rings.length - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; for (let i = 0; i < seg; i++) { const q = (i + (j & 1) * .5) / seg * 6.2832, k = wob && r > .32 ? 1 + wob * ((i + j) % 2 ? 1 : -1) : 1; pos.push(Math.cos(q) * r * k, y + (wob && k > 1 ? .045 : 0), Math.sin(q) * r * k); nor.push(Math.cos(q) * dy / l, -dr / l, Math.sin(q) * dy / l); tone.push(t); if (j) { const n = (i + 1) % seg, p = (j - 1) * seg, c = j * seg; if (j & 1) idx.push(p + i, c + i, p + n, p + n, c + i, c + n); else idx.push(p + i, c + i, c + n, p + i, c + n, p + n); } } }); const last = (rings.length - 1) * seg, keep = []; for (let t = 0; t < idx.length; t += 3) { const top = [idx[t], idx[t + 1], idx[t + 2]].filter(v => v >= last).length; if (top < 2 || rings[rings.length - 1][0] > .04) keep.push(idx[t], idx[t + 1], idx[t + 2]); } return { pos, nor, tone, idx: keep }; }
export const SPRIG = {
  cup: () => [turned([[.46, -.3, 0], [.50, .30, 0], [.49, .62, 0], [.38, .90, 0], [.20, 1.0, .1], [.13, .93, .8], [.02, .74, 1]], 7), turned([[.50, -.1, 0], [.49, .58, 0], [.30, .93, 0], [.02, .98, .5]], 5)],
  twig: () => { const r = [[.50, -.12, 0]]; for (let k = 0; k < 5; k++) { const y = .10 + k * .165; r.push([.60 - k * .055, y, 0], [.48 - k * .045, y + .08, 0]); } r.push([.30, .92, 0], [.20, .99, 0], [.10, 1.01, .1], [.05, .97, .5]); return [turned(r, 10, .11), turned([[.55, -.05, 0], [.46, .75, 0], [.03, 1.03, 0]], 5)]; },
  worm: () => { const g = { pos: [], nor: [], tone: [], idx: [] }; for (const s of [-1, 1]) { const N = 90, c = s * .42; for (let i = 0; i <= N; i++) { const t = i / N, a = t * 6.2832 * 5.2 * s, r = .38 * (1 - t) ** .8 + .05, y = .12 + t * .92, fr = 1 + (i & 1 ? .16 : -.06); const p = g.pos.length / 3; for (const [q, h, tn] of [[.05 + r * .18, y + .15, .35], [r * fr, y - .02, 1]]) { g.pos.push(c + Math.cos(a) * q, h, Math.sin(a) * q); g.nor.push(Math.cos(a) * .3, .95, Math.sin(a) * .3); g.tone.push(tn); } if (i < N) g.idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } return [g, g]; } };
export function sprigShape(g) { const b = new THREE.InstancedBufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); b.setAttribute('tone', new THREE.Float32BufferAttribute(g.tone, 1)); b.setIndex(g.idx); return b; }
export function meshShape(m, many = false) { const b = many ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); const n = new Int8Array(m.nor.length / 3 * 4); for (let i = 0; i < m.nor.length / 3; i++) for (let c = 0; c < 3; c++) n[i * 4 + c] = Math.round(m.nor[i * 3 + c] * 127); b.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); if (m.mat) b.setAttribute('paint', new THREE.BufferAttribute(m.mat, 4, true)); const ao = new Uint8Array(m.ao.length * 4); for (let i = 0; i < m.ao.length; i++) ao[i * 4] = m.ao[i]; b.setAttribute('ao', new THREE.BufferAttribute(ao, 4, true)); b.setIndex(new THREE.BufferAttribute(m.pos.length / 3 < 65536 ? new Uint16Array(m.idx) : m.idx, 1)); return b; }
