// Sharks. This file holds what they share and the blue shark (Prionace glauca), the commonest of the open Atlantic; the others are in sharks.js.
// Outline traced from a side view of a whole animal and set against photographs of living ones; lengths are shares of the total length, nose to tail tip.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, POW, clamp, lerp, rng, sstep } from './geo.js';
import { bodyMaterial } from './skin.js';
import { Swimmer, apart, drift, damp } from './swim.js';
import { Visit, SIGHT } from './visit.js';

const BLUE = {
  len: [1.9, 3], cruise: .6, stride: .7, k: .98, turn: 1.15, soft: .6, bank: .6, far: .5, // about a third of a beat a second when cruising, as telemetry of free animals shows
  wave: s => .03 - .055 * s + .125 * s * s, // slender and supple: even the head swings a little
  //     s     top     bottom   half width  roundness up, down  widest at
  body: [[0, .0, .0, .0, 2, 2, .5], [.004, .0046, -.0048, .0068, 2, 2, .5], [.012, .0078, -.0082, .0128, 2, 2, .5], [.0258, .012, -.0133, .0209, 2.05, 2, .5], [.043, .0163, -.0194, .029, 2.15, 2.05, .5], [.0602, .021, -.026, .0367, 2.2, 2.1, .5], [.0774, .0255, -.0318, .0422, 2.2, 2.2, .5], [.0946, .0295, -.0385, .0465, 2.15, 2.25, .5], [.1118, .0332, -.0448, .0498, 2.1, 2.25, .5], [.129, .03646, -.04974, .05202, 2.05, 2.2, .5], [.1462, .03937, -.05305, .05345, 2, 2.15, .5], [.172, .04306, -.05665, .05483, 2, 2.1, .5], [.2, .04593, -.059, .0556, 2, 2.1, .5], [.25, .04943, -.06193, .05549, 1.95, 2.1, .5], [.3, .0518, -.06545, .05549, 1.9, 2.1, .5], [.35, .05228, -.06633, .05438, 1.88, 2.1, .5], [.4, .05085, -.06483, .05215, 1.88, 2.05, .5], [.45, .048, -.06132, .049, 1.9, 2.05, .5], [.5, .04325, -.05605, .04492, 1.92, 2, .5], [.55, .03754, -.04937, .0399, 1.95, 2, .5], [.6, .03288, -.04365, .03522, 1.95, 2, .5], [.65, .02864, -.03782, .03044, 1.95, 1.95, .5], [.7, .0242, -.031, .0252, 1.95, 1.95, .5], [.74, .0205, -.0252, .0212, 1.9, 1.9, .5], [.768, .0192, -.0222, .0182, 1.75, 1.7, .5], [.79, .028, -.0195, .0138, 1.4, 1.25, .54], [.82, .0465, -.0085, .0084, 1.15, .95, .62], [.86, .0725, .021, .0046, 1.0, .85, .64], [.9, .0995, .0635, .003, 1.0, .85, .62], [.945, .131, .1085, .0018, 1.0, .9, .6], [.97, .1475, .1365, .0006, 1.2, 1.2, .5]],
  // front edge, back edge from foot to tip; the second point of the back edge is the free rear corner
  dorsal: { le: [[-.372, .052], [-.388, .058], [-.404, .069], [-.42, .0835], [-.436, .0972], [-.449, .105], [-.4602, .1072]], te: [[-.465, .0495], [-.4885, .0515], [-.4755, .059], [-.4705, .072], [-.4685, .087], [-.467, .0985], [-.4642, .1064]], thick: .1, R: .0065, part: 20 },
  dorsal2: { le: [[-.655, .0285], [-.668, .0355], [-.68, .042], [-.69, .0462], [-.6965, .0468]], te: [[-.699, .0242], [-.7235, .0262], [-.7105, .0302], [-.704, .0372], [-.6995, .0456]], thick: .1, R: .003, part: 23 },
  anal: { le: [[-.648, -.0393], [-.664, -.046], [-.678, -.0535], [-.69, -.058], [-.697, -.0586]], te: [[-.699, -.031], [-.7225, -.0345], [-.709, -.0385], [-.7035, -.046], [-.7, -.0573]], thick: .1, R: .003, part: 24, up: [0, -1, 0] },
  tail: { le: [[-.8545, -.0885], [-.8465, -.0868], [-.8344, -.0775], [-.8172, -.0615], [-.8, -.0425], [-.785, -.0265], [-.7745, -.014], [-.7725, .001], [-.7765, .0145], [-.79, .029], [-.8172, .0482], [-.851, .071], [-.886, .096], [-.92, .1215], [-.9548, .146], [-.98, .1602], [-.995, .1638]], te: [[-.8575, -.0862], [-.8562, -.076], [-.854, -.0605], [-.8505, -.0425], [-.8465, -.025], [-.8462, -.011], [-.85, -.0015], [-.8575, .0072], [-.868, .0185], [-.8815, .034], [-.8985, .053], [-.918, .0735], [-.9345, .0925], [-.944, .104], [-.9615, .1105], [-.9815, .139], [-.9985, .1615]], thick: .05 },
  // paired fins: place of the front of the foot, then the blade as [backwards, outwards]
  pec: { at: [-.222, -.041, 0], drop: .36, set: .1, le: [[0, .035], [-.01, .07], [-.026, .112], [-.046, .154], [-.071, .196], [-.096, .231], [-.118, .2495]], te: [[-.064, .035], [-.0835, .0475], [-.0835, .088], [-.0935, .136], [-.1105, .188], [-.1275, .229], [-.1285, .2475]], thick: .1, R: .0085, hinge: .25, part: 1 },
  pelvic: { at: [-.546, -.03, 0], drop: .95, set: .05, le: [[0, .024], [-.012, .037], [-.026, .05], [-.036, .058], [-.0415, .0605]], te: [[-.038, .024], [-.0585, .0275], [-.052, .038], [-.048, .049], [-.0445, .0597]], thick: .1, R: .0035, hinge: .565, part: 3 },
  eye: { s: .0735, y: -.0085, r: .0064 },
};
const span = F => { const c = Math.cos(F.drop), s = Math.sin(F.drop); return sd => ({ up: [0, -s, sd * c], place: (x, y, t) => [F.at[0] + x, F.at[1] - y * s + t * c + x * F.set, sd * (F.at[2] + y * c + t * s)] }); };
function geometry(S, q) { // q: 0 fine, 1 middle, 2 far
  const { K, body } = S, b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(body, n(170, 84, 40), n(...(K.round || [40, 20, 10])));
  for (const F of [K.dorsal, K.dorsal2, K.anal]) { const big = F === K.dorsal ? 1 : .6; b.graft(body, F.le, F.te, { ...F, nu: Math.round(n(30, 14, 7) * big), nv: Math.round(n(16, 9, 5) * (big < 1 ? .75 : 1)), place: (x, y, t) => [x, y, t] }); }
  for (const F of [K.pec, K.pelvic]) for (const sd of [1, -1]) b.graft(body, F.le, F.te, { ...F, ...span(F)(sd), nu: F === K.pec ? n(40, 18, 8) : n(16, 8, 5), nv: n(16, 9, 5), bone: F.hinge, camber: .012, part: F.part + (sd < 0 ? 1 : 0) });
  b.fin(K.tail.le, K.tail.te, { nu: n(84, 40, 20), nv: n(14, 8, 5), thick: K.tail.thick, part: 21, both: true });
  const E = K.eye, h = body.hit([-E.s, E.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-E.s + h.n[0] * E.r * .04, E.y + h.n[1] * E.r * .04, sd * (h.p[2] + h.n[2] * E.r * .04 + (E.out || 0)), E.r * 1.07, sd, { part: 40, bulge: .36, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(36, 18, 10), nr: n(12, 6, 3) }); K.more?.(b, body, q);
  const g = b.geometry(); K.warp && warp(g, K.warp, K.warp(E.s, h.p[2])); return g;
}

// ---- the skin: relief and paint are worked out once, on the graphics card, into two pictures of one flank ----
const f = v => Number(v).toFixed(5);
export const f5 = f;
export const CHART = (K, body) => `precision highp float; precision highp sampler2D; varying vec2 vUv; uniform sampler2D uLoft, uNoise; uniform vec2 uPx; uniform float uPass;
const float END=${f(body.end)}, POW=${f(POW)};
vec4 row(float u, int r){ float x=clamp(u,0.,1.)*255.; int i=int(min(floor(x),254.)); float t=x-float(i); vec4 a=texelFetch(uLoft,ivec2(max(i-1,0),r),0), b=texelFetch(uLoft,ivec2(i,r),0), c=texelFetch(uLoft,ivec2(i+1,r),0), d=texelFetch(uLoft,ivec2(min(i+2,255),r),0); return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t); }
vec3 at(vec2 c){ vec4 a=row(c.x,0), b=row(c.x,1); float g=(c.y-.5)*3.14159265, q=sin(g), w=max(cos(g),0.), e=q>0.?b.x:b.y, k=pow(pow(abs(q),e)+pow(w,e),-1./e); float yc=mix(a.y,a.x,b.z); return vec3(END*pow(max(c.x,1e-5),POW),yc+(q>0.?a.x-yc:yc-a.y)*q*k,a.z*w*k); }
float G(float x, float w){ x/=w; return exp(-x*x); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec4 noi(vec2 p){ return texture2D(uNoise,p); }
float low(vec2 c){ return smoothstep(.5,.42,c.y); }
float eyeR(vec3 p){ vec2 e=vec2(p.x-${f(K.eye.s)},p.y-(${f(K.eye.y)})); return length(e); }
vec3 pores(vec2 q, float r){ vec2 i=floor(q), g=fract(q); float d=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(float(x),float(y)); vec2 k=i+o; vec2 w=vec2(hash(k),hash(k+7.7)); d=min(d,length(o+w*.8+.1-g)+step(.72,hash(k+3.1))*9.); } return vec3(smoothstep(r,r*.45,d)); }
`;
const BLUE_FORM = K => `// signed way behind the line of the mouth, how far inside its corners
vec2 mouth(vec3 p){ float z=p.z/.0365; return vec2(p.x-.0855-.0285*z*z*(.72+.28*z*z),1.-z); }
float gill(vec3 p, int i, out float in_){ float k=float(i), y=p.y+.0275+.0010*k, h=.0172-.0016*abs(k-1.2); in_=smoothstep(h+.002,h-.0085,abs(y)); return p.x-(.1755+.0128*k)-7.5*y*y+y*(.10-.035*k); }
vec2 nostril(vec3 p){ vec2 q=vec2(p.x-.0445,p.z-.0205); return vec2(q.x*.80+q.y*.6,q.y*.80-q.x*.6); } // on the underside, slanting back and out
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., L=low(c); vec2 m=mouth(p); float in_=smoothstep(-.02,.16,m.y)*L;
 h+=cut*in_*(-.0058*smoothstep(-.0014,.0004,m.x)*smoothstep(.0050,.0018,m.x)*smoothstep(.0,.35,m.y)-.0020*G(m.x-.0006,.0013)+.0011*G(m.x+.0032,.0028)); // the gape, and the upper lip hanging over it
 h+=L*.0036*mix(smoothstep(-.006,.017,m.x),smoothstep(.0015,.0075,m.x),cut)*smoothstep(.055,.012,m.x)*smoothstep(-.12,.3,m.y);         // lower jaw
 h+=L*.0016*G(p.x-.124,.011)*G(p.z-.041,.010);                                                     // muscle behind the corner
 { vec2 q=vec2(p.x-.1135,p.z-.0372); float a=q.x*.5+q.y*.87, d=-q.x*.87+q.y*.5; h-=cut*L*.0011*G(d,.0014)*smoothstep(-.004,.001,a+.002)*smoothstep(.0062,.003,a); } // furrow at the corner
 { vec2 q=nostril(p); float s=smoothstep(.0062,.0036,abs(q.x)); h+=cut*L*(-.0018*s*G(q.y+.0009*sin(q.x*520.),.00125)+.0004*s*G(q.y-.0024,.0018)*G(q.x+.0012,.0036)); } // S-shaped slit with its flap
 { float r=eyeR(p)/${f(K.eye.r)}; h+=cut*.0008*G(r-1.16,.14)-mix(.0007*smoothstep(1.8,.6,r),.0016*smoothstep(1.12,.95,r),cut)+.0007*G(r-1.6,.35)*smoothstep(${f(K.eye.y)}+.007,${f(K.eye.y)}-.002,p.y); }
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); h+=w*(.0009*smoothstep(-.0105,-.0010,d)*(1.-step(0.,d))+cut*.0009*smoothstep(.0002,.0,d)*step(0.,d)-cut*.0014*smoothstep(-.0002,.0005,d)*smoothstep(.0068,.0006,d)); }
 h+=.0007*G(p.y+.001,.0050)*smoothstep(.69,.75,p.x)*smoothstep(.86,.79,p.x);                       // faint keel on the tail stalk
 h-=.0030*G(p.x-.7705,.0042)*smoothstep(.80,.95,c.y)+.0022*G(p.x-.7655,.0040)*smoothstep(.20,.06,c.y); // notches before the tail
 vec4 n=noi(vec2(p.x*2.6,c.y*.9)), n2=noi(vec2(p.x*9.,c.y*2.7+.3)), n3=noi(vec2(p.x*30.,c.y*3.1));
 float b=smoothstep(.02,.12,p.x)*smoothstep(.9,.7,p.x); h+=b*((n.r-.5)*.0009+(n2.g-.5)*.00004);
 { float w=smoothstep(.17,.24,p.x)*smoothstep(.62,.4,p.x)*smoothstep(.72,.5,c.y); float a=p.x*92.+c.y*5.+n.g*3.2; h+=w*.000016*sin(a*6.2832)*smoothstep(.35,.65,n2.r); } // soft folds of a bending flank
 return h; }`;
export const SHAPE = `
void main(){
 vec2 c=vUv; vec3 p=at(c); vec2 e=uPx*.75; vec2 a=clamp(c-e,vec2(.004,0.),vec2(1.)), b=clamp(c+e,vec2(.008,0.),vec2(1.));
 vec3 pu0=at(vec2(a.x,c.y)), pu1=at(vec2(b.x,c.y)), pv0=at(vec2(max(c.x,.004),a.y)), pv1=at(vec2(max(c.x,.004),b.y)); float h=relief(c,p,1.);
 vec3 fl=vec3(-1.,1.,1.), du=(pu1-pu0)*fl, dv=(pv1-pv0)*fl, n=normalize(cross(dv,du)); if(n.z<0.) n=-n;
 vec3 B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.)), T=cross(n,B); 
 vec3 su=du+n*(relief(vec2(b.x,c.y),pu1,1.)-relief(vec2(a.x,c.y),pu0,1.)), sv=dv+n*(relief(vec2(c.x,b.y),pv1,1.)-relief(vec2(c.x,a.y),pv0,1.)), m=normalize(cross(sv,su)); if(dot(m,n)<0.) m=-m;
 vec4 n1=noi(vec2(p.x*1.9,c.y*.75)), n2=noi(vec2(p.x*7.,c.y*2.3+.17)), n3=noi(vec2(p.x*24.,c.y*7.));
 // shelter: how deep a place lies below its surroundings
 float oc=1.; for(int i=0;i<8;i++){ float g=float(i)*.785; vec2 o=vec2(cos(g),sin(g))*vec2(1.,2.2)*.0042; vec2 q=clamp(c+o,vec2(.002),vec2(.998)); oc-=.125*clamp((relief(q,at(q),1.)-h)*260.,0.,1.); }
 if(uPass>.5){ gl_FragColor=vec4(dot(m,T)*.5+.5,dot(m,B)*.5+.5,relief(c,p,0.)/.02+.5,oc); return; }
 float s=p.x, v=c.y, sheen=0.; vec3 al=vec3(.5);`;
const BLUE_PAINT = K => `
 // indigo back, bright blue flank, white belly; the border between blue and white is quite sharp but wanders
 float ed=mix(.485,.43,smoothstep(.1,.24,s)); ed=mix(ed,.385,smoothstep(.24,.5,s)); ed=mix(ed,.30,smoothstep(.55,.78,s)); ed=mix(ed,.12,smoothstep(.8,.9,s)); ed+=(n1.g-.5)*.085+(n2.r-.5)*.045+(n3.g-.5)*.02;
 float k=v-ed; vec3 white=vec3(.74,.76,.76), pale=vec3(.34,.43,.55), flank=vec3(.096,.166,.310), back=vec3(.028,.046,.112);
 al=mix(white,pale,smoothstep(-.035,.03,k)); al=mix(al,flank,smoothstep(.0,.13,k)); al=mix(al,back,smoothstep(.10,.36,k+(n1.r-.5)*.08)); al*=1.+((n2.g-.5)*.22+(n3.r-.5)*.16)*smoothstep(-.02,.1,k);
 al=mix(al,vec3(.42,.46,.50),.75*smoothstep(.040,.006,s+(n2.g-.5)*.012));                                  // rubbed tip of the snout
 al*=1.-.30*smoothstep(-.02,-.2,k)*smoothstep(.45,.7,n1.b)*.5;                                      // dull patches on the belly
 al*=mix(1.,.72+.28*smoothstep(.2,.9,oc),1.);
 vec2 mo=mouth(p); float L=low(c), in_=smoothstep(-.01,.12,mo.y)*L; float gape=in_*smoothstep(-.0010,.0002,mo.x)*smoothstep(mix(.0012,.0044,smoothstep(.05,.7,mo.y)),mix(.0006,.0026,smoothstep(.05,.7,mo.y)),mo.x); al=mix(al,vec3(.035,.012,.014),gape*.95);
 { float t=abs(fract(p.z/.0021)-.5)*2.; al=mix(al,vec3(.72,.70,.64),in_*smoothstep(-.0003,.0002,mo.x)*smoothstep(.0,-.0005,mo.x-.0010*(1.-t))*.38*smoothstep(.15,.45,mo.y)); } // upper teeth just showing
 { vec2 q=nostril(p); al*=1.-.9*L*smoothstep(.0052,.0034,abs(q.x))*G(q.y+.0009*sin(q.x*520.),.00085); }
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); al*=1.-.62*w*w*smoothstep(-.0004,.0003,d)*smoothstep(.0024,.0005,d); al*=1.-.16*w*smoothstep(.0085,.001,d)*step(0.,d); }
 { float r=eyeR(p)/${f(K.eye.r)}; al=mix(al,vec3(.86,.88,.88),smoothstep(1.30,1.20,r)); al=mix(al,vec3(.02),smoothstep(.99,.95,r)); al*=1.-.30*G(r-1.36,.06); }
 { float w=smoothstep(.145,.05,s)*smoothstep(.004,.02,s)*smoothstep(.93,.6,v); al*=1.-.42*w*smoothstep(.78,.5,v)*(.4+.6*n1.g*1.6)*pores(vec2(s,v*.135)*300.,.15).x*step(1.7,eyeR(p)/${f(K.eye.r)}); } // sense pores
 { float y=v-(.60+.04*smoothstep(.2,.5,s)-.10*smoothstep(.5,.75,s)); al*=1.-.12*G(y,.0032)*smoothstep(.16,.2,s)*smoothstep(.78,.7,s)*(.6+.4*sin(s*1500.)); }        // side line
 sheen=smoothstep(-.03,.10,k)*smoothstep(.40,.16,k)*(.75+.5*(n1.r-.5));`;
/** Paints the pictures once and keeps them for the life of the page. */
export function bake(r, noise, W, S) {
  if (!r) return {}; if (S.baked?.r === r) return S.baked.o; const { K, G, body } = S, BAKE = CHART(K, body) + G.form(K) + SHAPE + G.paint(K) + ' gl_FragColor=vec4(sqrt(clamp(al,0.,1.)),sheen); }'; const H = W / 4, mk = type => { const t = new THREE.WebGLRenderTarget(W, H, { type, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); t.texture.anisotropy = 4; return t; }, A = mk(THREE.UnsignedByteType), B = mk(THREE.HalfFloatType), loft = new THREE.DataTexture(body.data(256), 256, 2, THREE.RGBAFormat, THREE.FloatType); loft.needsUpdate = true;
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: BAKE, uniforms: { uLoft: { value: loft }, uNoise: noise, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uPass: { value: 0 } }, depthTest: false, depthWrite: false }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(), cam = new THREE.Camera(), old = r.getRenderTarget(), sh = r.shadowMap.autoUpdate; q.frustumCulled = false; sc.add(q); r.shadowMap.autoUpdate = false;
  for (const [t, p] of [[A, 0], [B, 1]]) { m.uniforms.uPass.value = p; r.setRenderTarget(t); r.render(sc, cam); } r.setRenderTarget(old); r.shadowMap.autoUpdate = sh; loft.dispose(); m.dispose(); q.geometry.dispose(); S.baked = { r, o: { uSkA: { value: A.texture }, uSkB: { value: B.texture } }, A, B }; return S.baked.o;
}
const BLUE_SKIN = `
 vec3 glint=vec3(0.); float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb; float w=part<.5?1.:part<30.?vT.w:0., sheen=A.a; occ=mix(1.,.35+.65*M.a,w);
 vec2 wp=vec2(P.x*3.1+P.z*.7+uVar.x*5.,P.y*3.1+sd*(P.z*2.3+uVar.y)); vec4 n1=texture2D(uNoise,wp*.6), n2=texture2D(uNoise,wp*5.), n3=texture2D(uNoise,vec2(P.x*70.,(P.y+P.z*sd)*44.));
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.02,.06,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 float blue=1.-smoothstep(.10,.42,hide.r); hide*=1.+(n1.r-.5)*.35*blue+(n2.g-.5)*.16; hide=mix(hide,vec3(dot(hide,vec3(.35,.45,.2)))*vec3(.92,1.,1.12),.10+.30*uVar.z*blue);
 rough=mix(.42,.50,blue)+(n3.r-.5)*.12*near;
 // old scratches and mating scars, different on every animal
 for(int i=0;i<5;i++){ vec4 h=fract(sin((uVar+float(i)*.37)*vec4(127.1,311.7,74.7,269.5))*4375.85); if(h.w*sd<-.0||h.w>.5&&sd<0.) continue; vec2 q=vec2(s-.2-.5*h.x,P.y-.02+.045*h.y); float a=(h.z-.5)*1.6; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q.y+=q.x*q.x*6.*(h.y-.5); float l=.012+.03*h.w; hide=mix(hide,vec3(.34,.39,.45),.45*blue*w*line(q.y,.00022+.0005*h.x*h.x*(.4+n2.g))*smoothstep(l,l*.3,abs(q.x))*smoothstep(.3,.55,n2.r+.15)*step(.14,s)); }
 alb=hide; sil=.34*sheen*w;
 float tail=smoothstep(.768,.805,s);
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; vec3 skinTop=vec3(.062,.094,.165), fin; float edge=smoothstep(.80,1.,v+(n2.r-.5)*.08), tip=smoothstep(.70,1.,u+(n2.g-.5)*.10), ray=sin((v*34.+u*3.+n2.r*.8)*6.2832);
  if(part<4.5){ float dn=smoothstep(.22,-.22,vR.y); vec3 below=mix(vec3(.62,.65,.68),vec3(.085,.105,.145),clamp(tip*.9+edge*.5,0.,1.)); vec3 above=mix(mix(skinTop,vec3(.15,.19,.26),.6*smoothstep(.1,.5,u)*smoothstep(.05,.3,v)),vec3(.024,.038,.075),clamp(tip*.75+edge*.6,0.,1.)); fin=mix(above,below,dn); }
  else if(part<20.5||part>22.5){ fin=mix(skinTop,vec3(.15,.195,.265),.55*smoothstep(.1,.5,u)*(1.-edge)); if(part>23.5) fin=mix(vec3(.42,.50,.60),vec3(.07,.10,.16),clamp(u*.7+edge*.5,0.,1.)); fin=mix(fin,vec3(.016,.024,.048),clamp(edge*.85+tip*.55,0.,1.)); }
  else fin=mix(tailPaint(P,s),vec3(.018,.028,.055),edge*.85);
  fin*=1.+(n1.r-.5)*.3+(n2.g-.5)*.15; float web=smoothstep(.45,.95,v)*(1.-w); fin*=1.+ray*.05*web*(1.-smoothstep(.0008,.0024,px)); alb=mix(fin,hide,w); thin=(.12+.55*smoothstep(.35,1.,v)+.25*u)*(1.-w); occ*=mix(1.,.82,w*(1.-w)*4.); rough=.46; sil=.10*(1.-w)*smoothstep(.0,.3,vR.y)+.34*sheen*w; }
 else if(part<.5&&tail>0.){ alb=mix(alb,tailPaint(P,s)*(1.+(n1.r-.5)*.3+(n2.g-.5)*.15),tail); sil*=1.-tail; }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), g=atan(e.y,e.x); vec3 ir=mix(vec3(.06,.08,.10),vec3(.20,.25,.28),smoothstep(.66,.86,r)*(.8+.2*sin(g*37.+n2.r*4.))); { vec3 R=reflect(-V,N); glint=vec3(.75,1.,1.)*(.35*smoothstep(.70,.95,R.y)+.9*smoothstep(.955,.985,dot(R,normalize(vec3(uSunDir.x,2.,uSunDir.z))))); } alb=mix(ir,vec3(.0012),smoothstep(.76,.70,r)); alb=mix(alb,vec3(.01),smoothstep(.90,.95,r)); rough=.05; sil=.0; occ=mix(1.,.55,smoothstep(.6,1.,r)*step(0.,e.y)+.3*smoothstep(.8,1.,r)); }
 alb+=glint*.6;
 bump+=(n3.g-.5)*.00003*near*step(part,30.); `;
export const VARY = 'attribute vec4 aT; varying vec4 vT, vQ; uniform sampler2D uSkB;', MOVE = 'vT=aT; if(part==0) l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);', BLUE_HEAD = `
vec3 tailPaint(vec3 P, float s){ float a=(P.y-.012)*.80-(s-.775)*.60, up=smoothstep(-.012,.012,P.y); vec3 c=mix(vec3(.21,.265,.33),mix(vec3(.155,.195,.260),vec3(.068,.100,.170),smoothstep(-.014,.008,a)),up); return mix(c,vec3(.018,.028,.055),clamp(smoothstep(.945,.99,s)*.6+.7*smoothstep(-.06,-.085,P.y),0.,1.)); }`;

/** Moves points of the body and the fins along it by w(s, z), for heads whose front edge is not straight. */
function warp(g, w, eye) { const P = g.attributes.position, N = g.attributes.normal, B = g.attributes.aB, e = 1e-4, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { if (B.getY(i) > .5 && B.getY(i) < 39.5) continue; const x = P.getX(i), z = P.getZ(i); if (B.getY(i) > 39.5 && B.getY(i) < 40.5) { P.setX(i, x + eye); continue; } const d = w(-x, z), wx = (w(-x - e, z) - d) / e, wz = (w(-x, z + e) - d) / e; v.set(N.getX(i) / Math.max(.2, 1 + wx), N.getY(i), N.getZ(i)); v.z -= wz * v.x; v.normalize(); P.setX(i, x + d); N.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = N.needsUpdate = true; }
export const KINDS = {}; // shapes, programs and pictures are shared by all of a kind and kept for the life of the page
/** K: shape and way of moving; G: form(K) relief, paint(K) colours for the pictures, skin and head for the drawing itself. */
export function kind(name, K, G) { KINDS[name] = { K, G, body: new Loft(K.body), geo: null, baked: null }; }
kind('blueShark', BLUE, { form: BLUE_FORM, paint: BLUE_PAINT, skin: BLUE_SKIN, head: BLUE_HEAD });
export class Shark {
  constructor(life, { seed = 1, detail = 1, name = 'blueShark' } = {}) {
    const C = this.S = KINDS[name], K = this.K = C.K, r = this.r = rng(seed); this.seed = seed; C.geo ||= [0, 1, 2].map(q => geometry(C, q));
    const mat = bodyMaterial(life.shared, { fins: [K.pec, K.pelvic].map(F => [...span(F)(1).place((F.le[0][0] + F.te[0][0]) / 2, F.le[0][1] + .012, 0), F.hinge]), skin: C.G.skin, head: 'uniform sampler2D uSkA, uSkB;' + C.G.head, vary: VARY, move: MOVE, after: 'vQ=gQ;', extra: bake(life.r, life.shared.uNoise, life.level === 'light' ? 1024 : 2048, C) });
    const len = lerp(...K.len, r()); this.body = new Swimmer({ len, wave: K.wave, k: K.k, stride: K.stride * lerp(.94, 1.06, r()), turn: K.turn, soft: K.soft, com: .34, bank: K.bank ?? .32, level: K.level ?? 0, stiff: K.stiff ?? 1, maxRoll: K.maxRoll ?? .75, drag: .1, vary: K.vary ?? .7, rnd: rng(seed * 5 + 3) }); this.F = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, .12));
    const U = mat.uniforms; U.uP.value = this.body.P; U.uQ.value = this.body.Q; U.uF.value = this.F; U.uLen.value = len; U.uVar.value.set(r(), r(), r(), r()); this.U = U; this.geo = C.geo; this.lod = detail - 1; this.mesh = new THREE.Mesh(C.geo[this.lod], mat); this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), len * .7); this.t = r() * 100; this.rest = 4 + r() * 8; this.glide = 0; this.minLod = this.lod;
    this.v0 = K.cruise * lerp(.85, 1.2, r()) * Math.sqrt(len / (K.len[0] * .5 + K.len[1] * .5 + (name === 'blueShark' ? .15 : 0))); this.top = K.top ?? 1.95;
  }
  /** Moves with the wishes already set on this.body. Schooling hammerheads now and then swim lying on one side, the tall fin carrying them. */
  step(dt, flow) {
    const B = this.body, r = this.r; this.t += dt; // strokes come in runs with glides between, more so when unhurried
    this.rest -= dt; if (this.rest < 0) { this.glide = this.glide ? 0 : 1; this.rest = this.glide ? 1.2 + r() * 2.2 : 5 + r() * 12; } const hard = Math.max(this.v0 * 1.35, (this.K.calm ?? 0) + .4) /* beside a moving boat it does not strain to keep up: it glides as ever and is left behind */, hurry = B.wantV > hard || Math.abs(B.yawRate) > .35 || B.v < B.wantV * .7; B.beat = this.glide && !hurry ? 0 : 1; const K = this.K; if (K.sink) { /* heavier than water: it slides down with the tail still and strokes its way up */ const fast = B.wantV > hard || B.v < B.wantV * .6; if (B.pitch < -.06 && !fast) { B.beat = 0; B.v += (-Math.sin(B.pitch) * K.sink - Math.max(0, B.v - B.wantV) * .5) * dt; } else if (B.pitch > .05) B.beat = 1; } if (K.scan) { /* the hammer swings quicker than the body beats, searching */ const a = K.scan * (.75 + .35 * drift(this.t * .23, this.seed + 5)); B.neck = a * Math.sin(B.phase * 1.72 + this.seed) * Math.min(1, B.amp + .3); }
    if (K.school) { const night = this.night; this.lean = (this.lean ?? (night ? 2 + r() * 12 : 5 + r() * 40)) - dt; if (this.lean < 0) { this.side = this.side ? 0 : (r() < .5 ? -1 : 1) * (night ? .87 + .35 * r() : .7 + .35 * r()); this.lean = this.side ? night ? 60 + r() * 120 : 7 + r() * 12 : night ? 8 + r() * 20 : 20 + r() * 50; /* by night most of the time on one side, for minutes; by day seldom and briefly */ } B.spin = damp(B.spin, Math.abs(B.yawRate) > .3 ? 0 : this.side || 0, .7, dt); } B.step(dt, flow);
    // pectorals: wings held low and out, the inner one dropped in a turn, both tilted to climb or dive
    const t = this.t, turn = clamp(B.yawRate * 1.2, -.5, .5), climb = clamp(B.pitchRate * .9 + (B.wantPitch - B.pitch) * .35, -.3, .3), sway = .05 * Math.sin(B.phase - 1.1) * B.amp; for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, f = this.F[i]; f.x = damp(f.x, -.02 + sd * turn * .45 + .05 * drift(t * .5, i + 3) + sway * sd * .5, 4, dt); f.y = damp(f.y, climb - sd * turn * .35 + .03 * drift(t * .7, i + 9), 4, dt); f.z = .05 * drift(t * .3, i + 5); f.w = damp(f.w, .16 + .1 * Math.abs(turn), 3, dt); this.F[i + 2].set(.06 * drift(t * .8, i), climb * .4, 0, .1); }
    const tv = B.tailSpeed(), T = this.U.uTip.value; T.y = -tv * .028; T.x = -Math.cos(6.283 * B.k * .45 - B.phase) * B.amp * .005 - B.yawRate * .006;
  }
  view(fr, cam, px, under, life) { const B = this.body, S = this.mesh.boundingSphere; S.center.copy(B.pos); if (!(this.mesh.visible = fr.intersectsSphere(S))) return; B.pose(); const z = cam.position.distanceTo(B.pos), big = B.len * px / z, want = big > .42 ? 0 : big > .13 ? 1 : 2; if (want > this.lod && big < (this.lod ? .11 : .36) || want < this.lod) { this.lod = Math.max(this.minLod, want); this.mesh.geometry = this.geo[this.lod]; } this.U.uShade.value = life.hull.sun(B.pos, life.E.sun); this.U.uSea.value = life.near(B.pos); }
}
const UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), u = new THREE.Vector3(), n = new THREE.Vector3();
/** Never through the plating: with a course u it is bent away in time, without one the body is put back outside. */
const wn = new THREE.Vector3(), wp = new THREE.Vector3();
function wall(E, B, u) { const p = B.pos, L = B.len, cp = Math.cos(B.pitch), c = Math.cos(B.yaw) * cp, s = -Math.sin(B.yaw) * cp, sp = Math.sin(B.pitch), room = .12 * L + .4; for (const k of [.4, 0, -.6]) { wp.set(p.x + c * k * L, p.y + sp * k * L, p.z + s * k * L); const rm = room + (k < 0 ? .22 * L : 0) /* the tail swings a fifth of the length to either side */; if (u) { E.hull.clear(wp, u, rm + 3, 16, E.flow); const d = E.hull.dist(wp, wn) - rm; if (d < 3.5) u.addScaledVector(wn, .9 * sstep(3.5, 0, d)); /* and it leans away from plating that is near, whatever its course */ } else { const d = E.hull.dist(wp, wn) - rm; if (d < 0) p.addScaledVector(wn, -d); } } }
/** One shark, now and then two: a pass at a distance, a few slow uneven rounds, a closer look, and away. */
export class SharkVisit extends Visit {
  begin(E) { this.K = KINDS[this.name].K; const m = this.o.count ?? (this.K.school && !this.o.still ? 5 + this.r() * 5 | 0 : this.o.still || this.name !== 'blueShark' || this.r() < .8 ? 1 : 2); this.at = new THREE.Vector3(); this.interest(E, this.at); for (let i = 0; i < m; i++) { const S = new Shark(this.life, { name: this.name, seed: this.seed + i * 17, detail: this.life.detail }); if (this.o.still) S.body.place(0, E.level - (this.o.depth ?? 7), 0, 0, S.v0); else { S.goal = new THREE.Vector3(); if (!this.o.soon || !this.nearby(E, u, S.goal, 25 + i * 5)) { this.spawn(E, u, this.at); S.goal = null; } else { S.due = 40; S.leg = 1; S.way = Math.sign(S.goal.x - u.x) || 1; } n.copy(S.goal || this.at); S.body.place(u.x, Math.min(u.y, E.level - 2), u.z, Math.atan2(u.z - n.z, n.x - u.x), S.v0 * 1.3); } if (this.K.school && i) { const A = this.all[0].body, a = A.yaw; S.slot = new THREE.Vector3(-1.1 * Math.ceil(i / 2) - this.r() * 1.4, ((i * 2) % 3 - 1) * 1.35 + this.r() * .8 - .4, (i % 2 ? 1 : -1) * (.9 + .32 * i + this.r() * .6)); u.copy(S.slot).applyAxisAngle(UP, a).add(A.pos); S.body.place(u.x, Math.min(u.y, E.level - 3), u.z, a, S.v0 * 1.3); } this.all.push(S); this.life.group.add(S.mesh); } }
  /** One of a school: goes the way the leader goes, drifting about a place of its own, never too near the next. */
  keep(S, E, dt) { const B = S.body, A = this.all[0].body, p = B.pos, t = S.t; u.set(S.slot.x + 1.1 * drift(t * .06, S.seed), S.slot.y + .7 * drift(t * .05, S.seed + 3), S.slot.z + .9 * drift(t * .07, S.seed + 6)).applyAxisAngle(UP, A.yaw).add(A.pos); if (u.y > E.level - 2.5) u.y = E.level - 2.5; u.sub(p).multiplyScalar(.35).clampLength(0, .8); n.set(Math.cos(A.yaw) * Math.cos(A.pitch), Math.sin(A.pitch), -Math.sin(A.yaw) * Math.cos(A.pitch)).multiplyScalar(A.v); u.add(n); for (const Q of this.all) if (Q !== S) { n.copy(p).sub(Q.body.pos); const d = n.length(); if (d < 1.9) u.addScaledVector(n, (1.9 - d) * .7 / (d || 1)); } apart(this.all, S, u, .6); n.copy(p).sub(E.cam); const near = n.length(); if (near < 3.4) u.addScaledVector(n, (3.4 - near) * .8 / (near || 1)); E.hull.avoid(p, u, 4 + B.len); B.aim(u, clamp(u.length(), S.v0 * .7, Math.min(S.top, (this.K.calm ?? S.top) + E.flow * .15 + .3))); B.wantYaw += .12 * drift(t * .31, S.seed + 8); B.wantPitch += .04 * drift(t * .37, S.seed + 21) + .025 * drift(t * 1.05, S.seed + 23); }
  step(dt, E) {
    if (this.age > this.stay && !this.o.still) this.leaving = true; this.interest(E, at); this.at.lerp(at, 1 - Math.exp(-dt * .15)); let far = true; // attention shifts slowly
    for (const S of this.all) { const B = S.body, p = B.pos, t = S.t;
      if (this.o.still) { const w = this.o.turn ?? drift(t * .11, S.seed) * .16; B.wantYaw = B.yaw + w; B.wantPitch = .12 * drift(t * .17, S.seed + 4) - (p.y + (this.o.depth ?? 7)) * .1; B.wantV = this.o.v ?? S.v0; }
      else if (this.K.school && S !== this.all[0]) this.keep(S, E, dt);
      else { const K = this.K, sp = S.v0 * (1 + (K.pace ?? .25) * drift(t * .05, S.seed + 2)) * (1 + (K.far ?? .5) * sstep(13, 38, p.distanceTo(E.cam))); /* it comes at its own pace, a little brisker while still far off */ if (this.leaving) this.away(E, p, sp * 1.3, u); else this.follow(E, S, p, sp, dt, u);
        at.set(Math.cos(B.yaw), 0, -Math.sin(B.yaw)).multiplyScalar(B.len * .6).add(p); E.hull.avoid(E.hull.dist(at) < E.hull.dist(p) ? at : p, u, 4 + B.len); u.x += Math.min(E.flow, B.len * 1.1); wall(E, B, u); const v = u.length(); B.aim(u, clamp(v, S.v0 * .75, Math.min(S.top, (K.calm ?? S.top) + E.flow * .15))); B.wantYaw += (K.stray ?? .25) * drift(t * .31, S.seed + 8); if (K.yo) B.wantPitch += K.yo * drift(t * .09, S.seed + 27); B.wantPitch = clamp(B.wantPitch, -(K.steep ?? .6), K.steep ?? .6); { const k = this.name === 'blueShark' ? .7 : 1; B.wantPitch += k * (.05 * drift(t * .37, S.seed + 21) + .04 * drift(t * 1.3, S.seed + 23)); /* it nods and corrects all the time: no slope is held as if on a rail */ } if (p.y > E.level - 1.2 && B.wantPitch > 0) B.wantPitch = -.1; if (p.x < -E.hull.h - 45) this.leaving = true; }
      S.night = E.light === 'night'; S.step(dt, E.flow); wall(E, B); if (p.distanceTo(E.cam) < (E.seen(p, 3) ? SIGHT : 55) || !this.leaving) far = false; }
    if (far) this.gone = true;
  }
}
