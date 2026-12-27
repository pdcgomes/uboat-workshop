// Common dolphin (Delphinus delphis, short-beaked Atlantic form): the body, its skin and how one animal differs from the next.
// Lengths are shares of the length from the tip of the beak to the notch of the flukes. The beak ends at a sharp crease at .055, the forehead climbs steeply out of it,
// eye at .135, flipper root at .225, the fin stands on .40 to .55 and is .1 high, flukes .235 across; the tail stock is a tall narrow blade.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, curve, sstep, lerp, clamp, glslCurve } from './geo.js';
import { bodyMaterial, plateOf } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';
import { KIND } from './cetacean.js'; // read only when that file builds its list, see `tuck` in DOLPHIN

/** The frame of a flipper: at: where its span starts inside the body, drop: how far it hangs below level. For the side sd: the way of its span, and where a point of its own plane lies. */
const arm = (at, drop) => sd => { const c = Math.cos(drop), s = Math.sin(drop); return { up: [0, -s, sd * c], place: (x, y, t) => [at[0] + x, at[1] - y * s + t * c, sd * (at[2] + y * c + t * s)] }; };
/** How far out along its span the skin lies, x behind its front corner. */
const foot = (L, A, x) => { const F = A(1), o = F.place(0, 0, 0), h = L.hit([o[0] + x, o[1], 0], F.up); return Math.hypot(h.p[1] - o[1], h.p[2]) - .003; };
/** A fin on the body. Its upper points have no place on the body's chart; they take that of the foot under them, else the pictures are read across the pale flank between foot and blade and draw a light band over the root. */
const stand = (b, L, F, o) => { const n0 = b.p.length / 3; b.graft(L, F.le, F.te, { place: (x, y, t) => [x, y, t], ...o }); const n1 = b.p.length / 3, feet = []; for (let i = n0; i < n1; i++) if (b.o[i]) feet.push(i); for (let i = n0; i < n1; i++) { const t = b.t[i]; if (t[0] || t[1]) continue; let best = feet[0], d = 9; for (const f of feet) { const e = Math.abs(b.b[f * 4 + 3] - b.b[i * 4 + 3]) + (b.t[f][2] * t[2] < 0 ? .5 : 0); if (e < d) { d = e; best = f; } } t[0] = b.t[best][0]; t[1] = b.t[best][1]; } };
/** The material of a kind with pictures of its own skin. */
const own = (shared, life, hinge, flukes, skin, move, kind) => bodyMaterial(shared, { fins: [hinge], plate: plateOf(flukes), skin, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh;', vary: VARY + ' uniform vec4 uWho;', move, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, kind), uWho: { value: new THREE.Vector4(.5, .7, .5, .5) }, uFresh: { value: 0 } } });
/** Old marks: small round spots and long healed grazes, paler on dark skin, darker on pale skin, in loose groups. few: share of places marked, big: length of the longest in metres. Needs m (metres along the skin), sp (a pixel in metres). */
const marks = (few, big) => ` { float gr=smoothstep(.25,.55,n4.g*.6+n1.r*.4); for(int k=0;k<2;k++){ float cz=k==0?.075:.23; vec2 g=m/cz+float(k)*3.7, i=floor(g), h=lh(i+uVar.w*29.+sd*7.), j=lh(i+4.4+uVar.z*13.+float(k)), f=(fract(g)-.5-(h-.5)*.6)*cz; float a=(j.y-.5)*1.5, ln=k==0?mix(.003,.0085,j.x*j.x):mix(.02,${f(big)},j.x), wd=k==0?ln*mix(.6,1.,h.y):mix(.0022,.0060,h.y*h.y); f=vec2(cos(a)*f.x+sin(a)*f.y,cos(a)*f.y-sin(a)*f.x); f.y+=(k==0?0.:f.x*f.x*(h.y-.5)*9.)+(n2.b-.5)*.0012; float d=k==0?length(f*vec2(wd/ln,1.)):abs(f.y), on=step(h.x,(k==0?.36:.42)*${f(few)}*gr)*smoothstep(wd*1.15+sp*.5,wd*.15,d)*(k==0?1.:smoothstep(ln,ln*.3,abs(f.x)))*smoothstep(wd*2.6,wd*.8,sp)*sk; alb=mix(alb,j.y>.35?mix(alb*1.55+.010,alb*.84,smoothstep(.10,.24,alb.g)):alb*.72,on*.8); rough+=.08*on; } }`;
/** The start of the skin text: the pictures read, noises in the body's own frame. w: how much is body skin at a fin's foot; tl: 1 on the tail, which is one skin with the body; sk: 1 on the body, fading out over the root of the flukes. */
const READ = `
 float s=-P.x, sd=vT.z; vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb; float w=part<.5?1.:part<30.?vT.w:0., tl=step(21.5,part)*step(part,22.5), sk=part<.5?1.:tl*w; occ=mix(1.,.4+.6*M.a,w); rough=.55;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=mix(texture2D(uNoise,P.xz*3.1+uVar.yz),texture2D(uNoise,vec2(s*2.9+uVar.y*7.,c.y*1.9+sd*.23+uVar.z)),part>.5?w:1.);
 if(sk>0.){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x)*sk; vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }`;

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.0095, -.0105, 0, 2, 2, .5], [.003, -.0060, -.0146, .0040, 2, 2, .5], [.015, -.0016, -.0184, .0070, 2.2, 2.2, .5], [.035, .0020, -.0218, .0098, 2.2, 2.2, .5], [.054, .0046, -.0246, .0124, 2.1, 2.2, .5], [.0625, .0078, -.0264, .0152, 2, 2.2, .48], [.0700, .0157, -.0288, .0202, 2, 2.2, .47], [.0800, .0240, -.0322, .0272, 2, 2.2, .46], [.093, .0317, -.0370, .0350, 2, 2.2, .46], [.107, .0382, -.0420, .0412, 2, 2.1, .46], [.125, .0447, -.0480, .0474, 2, 2.1, .47], [.16, .0552, -.0575, .0565, 2, 2.1, .47], [.22, .0693, -.0705, .068, 2, 2.1, .48], [.3, .0795, -.081, .0755, 2, 2.1, .48], [.38, .083, -.085, .0765, 2, 2.1, .49], [.46, .081, -.082, .0715, 2, 2, .5], [.55, .073, -.0705, .0595, 2, 2, .5], [.64, .06, -.0545, .043, 1.9, 1.9, .5], [.73, .0475, -.0395, .0265, 1.7, 1.7, .5], [.82, .036, -.027, .0155, 1.5, 1.5, .5], [.87, .0292, -.0204, .0112, 1.42, 1.42, .5], [.9, .0245, -.0163, .0090, 1.4, 1.4, .5], [.92, .0208, -.0128, .0080, 1.42, 1.42, .5], [.94, .0161, -.0088, .0066, 1.45, 1.45, .5], [.96, .0101, -.0036, .0044, 1.5, 1.5, .5], [.976, .0045, .0014, .002, 1.5, 1.5, .5], [.983, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const LOFT = new Loft(BODY), ARM = arm([-.208, -.012, 0], .62), Y0 = foot(LOFT, ARM, -.02);
const FOOT = LOFT.hit([-.236, -.012, 0], ARM(1).up).p; // where the middle of the flipper's foot lies on the skin
/** The flipper as [backwards, outwards] in its own plane: broad at the root, swept, its front edge round, its rear edge a flat S, ending in a point; .16 long from the front of its root to the tip. */
const pec = l => l.map(([x, y]) => [x, Y0 + y]), PEC = { le: pec([[0, 0], [-.0120, .033], [-.0320, .067], [-.0590, .0965], [-.0865, .1140], [-.1075, .1225]]), te: pec([[-.0560, 0], [-.0660, .021], [-.0815, .049], [-.0985, .0790], [-.1090, .1030], [-.1105, .1205]]), hinge: .24, thick: .2, R: .009 };
/** The fin: a sickle on a wide foot, rising out of the back in a soft hollow. */
const DORSAL = { le: [[-.398, .0815], [-.436, .112], [-.474, .145], [-.512, .1705], [-.545, .1805]], te: [[-.553, .0715], [-.533, .087], [-.5255, .115], [-.5305, .147], [-.5475, .178]], thick: .13, R: .009 }, EYE = { s: .135, y: -.003, r: .0031, out: -.0003 };
/** Flukes seen from above: s of the front and the rear edge at a share a of the half span; they sweep back about 40 degrees, end in points, and the rear edge runs in to a notch. Stock and flukes are one skin (Build.tail). Span .235. */
const JOIN = .858, HALF = .1175, FRONT = (c => a => .9 + c(a)[0])(curve([[0, .0005], [.15, .0100], [.4, .0285], [.65, .0530], [.85, .0800], [.95, .0985], [.985, .1085], [1, .1135]])), REAR = (c => a => .9 + c(a)[0])(curve([[0, .0765], [.04, .0850], [.1, .0888], [.25, .0898], [.5, .0898], [.75, .0950], [.92, .1055], [.97, .1105], [1, .1135]]));
const plan = (F, R, h) => { const o = [[], []]; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, a = Math.abs(u); o[0].push([-F(a), u * h]); o[1].push([-R(a), u * h]); } return o; };
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(118, 54, 26), n(21, 12, 7), 0, LOFT.u(JOIN)); stand(b, LOFT, DORSAL, { nu: n(20, 10, 5), nv: n(8, 5, 3), thick: DORSAL.thick, R: n(DORSAL.R, DORSAL.R, .003), part: 20, blend: n(.20, .20, .08) });
  for (const sd of [1, -1]) stand(b, LOFT, PEC, { ...ARM(sd), nu: n(20, 10, 5), nv: n(8, 5, 3), thick: PEC.thick, R: n(PEC.R, PEC.R, .004), bone: PEC.hinge, camber: .006, part: sd > 0 ? 1 : 2, blend: .14 });
  b.tail(LOFT, { s0: JOIN, ends: b.ends, h: HALF, front: FRONT, rear: REAR, web: .018, thick: a => .095 * (1 + 1.2 * Math.exp(-a * 6)), lift: () => .003, rings: n(25, 11, 7), split: n(8, 6, 99), seal: q === 2 });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * EYE.out, EYE.y + h.n[1] * EYE.out, sd * (h.p[2] + h.n[2] * EYE.out), EYE.r, sd, { part: 40, bulge: .24, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(18, 8, 5), nr: n(5, 3, 2) });
  return b.foot(b.geometry(), LOFT);
}
// ---- the skin: relief and paint worked out once into two pictures of one flank ----
/** A border line for the shader without a kink at its points (cubic pieces with shared slopes). */
const smooth = (name, pts) => { const n = pts.length - 1, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); let e = f(pts[n][1]); for (let i = n - 1; i >= 0; i--) { const [a, y] = pts[i], [b, z] = pts[i + 1], h = b - a; e = `x<${f(b)}?herm(clamp((x-${f(a)})/${f(h)},0.,1.),${f(y)},${f(z)},${f(m[i] * h)},${f(m[i + 1] * h)}):${e}`; } return `float ${name}(float x){ return ${e}; }`; };
const FORM = () => `
float herm(float t, float a, float b, float p, float q){ float u=t*t, w=u*t; return (2.*w-3.*u+1.)*a+(w-2.*u+t)*p+(3.*u-2.*w)*b+(w-u)*q; }
${glslCurve('ymo', [[0, -.0102], [.03, -.0112], [.06, -.0125], [.09, -.0135], [.115, -.0128], [.127, -.0112]])}
${glslCurve('top', BODY.map(r => [r[0], r[1]]))}
${glslCurve('bot', BODY.map(r => [r[0], r[2]]))}
// height above the keel as a share of the body's height there
float hgt(vec3 p){ float b=bot(p.x); return clamp((p.y-b)/max(top(p.x)-b,1e-4),0.,1.); }
float blow(vec3 p){ vec2 q=vec2(p.x-.156,p.z); return G(length(q)-.0042,.0009)*smoothstep(.0015,.0035,q.x); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 if(s<.2){ float d=p.y-ymo(s), in_=smoothstep(.129,.121,s);
  h+=in_*(-cut*.0010*G(d,.0009)+.0004*G(d-.003,.0025)+.0004*G(d+.003,.0025)); // the line of the mouth between two soft lips
  h-=.0022*G(s-.0608-abs(p.z)*.45,.0034)*smoothstep(.45,.62,v);                 // the crease between beak and forehead, a V seen from above
  h-=cut*.0022*blow(p)*bk-.0006*G(s-.168,.006)*G(p.z,.01)*bk;                   // the blowhole, a low rim behind
  { float r=length(vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.3)); h+=.0007*G(r,.009)-.0008*G(r,.0036)-cut*.0002*G(p.y-(${f(EYE.y)})-.0056+(s-${f(EYE.s)})*(s-${f(EYE.s)})*34.,.0012)*smoothstep(.008,.003,abs(s-${f(EYE.s)})); } }
 h+=.0009*G(s-.24,.03)*G(v-.4,.12);                                             // shoulder over the flipper
 h-=.0014*smoothstep(.66,.82,s)*smoothstep(.87,.79,s)*G(v-.5,.17);               // the stock: hollow flanks between the keels
 h-=cut*.0012*G(p.z,.0016)*smoothstep(.62,.63,s)*smoothstep(.69,.68,s)*L;       // slit
 return h; }
// arch: upper edge of the pale front patch, from just above the eye, highest at .30, down to its rear tip. rear: upper edge of the grey rear flank. Between the two the cape hangs down as a V, its point at .485
${smooth('stripe', [[.07, -.0205], [.095, -.0265], [.12, -.0330], [.15, -.0400], [.18, -.0455], [.21, FOOT[1] + .001], [.25, FOOT[1]]])}
${smooth('arch', [[.04, .4], [.075, .42], [.1, .45], [.135, .505], [.17, .535], [.22, .572], [.3, .6], [.38, .545], [.44, .455], [.485, .355], [.52, .245], [.56, .09], [.6, -.1]])}
${smooth('rear', [[.4, -.1], [.45, .14], [.485, .33], [.52, .47], [.58, .62], [.65, .73], [.75, .85], [.85, .98], [.92, 1.15]])}
${smooth('hem', [[.06, .42], [.12, .40], [.17, .37], [.22, .335], [.3, .285], [.4, .25], [.485, .235], [.56, .22], [.65, .19], [.75, .14], [.85, .05], [.95, -.1]])}`;
// the colours are stored as they are; the alpha keeps where the front patch lies, so that each animal can have its own yellow
const PAINT = () => `
 float hh=hgt(p), d=p.y-ymo(s), bk=smoothstep(.8,.97,v), st=(texture2D(uNoise,vec2(s*.9,v*2.1),2.5).r-.5)*1.1+(texture2D(uNoise,vec2(s*2.3+.4,v*4.),2.5).g-.5)*.6;
 vec3 dark=vec3(.050,.047,.049), tan=vec3(.345,.268,.160), grey=vec3(.190,.179,.164), white=vec3(.42,.40,.355);
 /* the eye's line: from the drop round the eye down to where the mouth meets the crease; above it the grey side of the forehead, below it a pale band that narrows to nothing */
 float ly=mix(ymo(.0645)+.0016,${f(EYE.y)}+.0002,smoothstep(.058,.15,s)*.75+.25*clamp((s-.0645)/.0705,0.,1.)), hd=smoothstep(.150,.118,s);
 float wa=mix(.026,.075,smoothstep(.485,.535,s)), a1=smoothstep(wa,-wa,hh-arch(s)); a1=mix(a1,smoothstep(.0016,-.0016,p.y-ly+.0006),hd);
 float wr=mix(.075,.12,smoothstep(.5,.7,s)), a2=smoothstep(wr,-wr,hh-rear(s)+st*.10*smoothstep(.5,.6,s));
 float wh=mix(.030,.10,smoothstep(.42,.56,s)), wa2=(noi(vec2(s*.9+.2,v*1.3)).g-.5)*.07+(noi(vec2(s*2.3+.6,v*5.)).r-.5)*.035, bel=smoothstep(wh,-wh,hh-hem(s)+wa2*smoothstep(.10,.2,s)) /* the patch ends below in a soft but clear edge, a slow wave in it */, root=smoothstep(.70,.90,s);
 vec3 back=grey*(1.+st*.42)*mix(1.,.62,smoothstep(.26,.74,hh)); back=mix(back,white*.50,.22*G(hh-.20-(s-.5)*.55,.17)*smoothstep(.49,.56,s)*smoothstep(.80,.64,s)); /* a pale streak runs up from the belly into the rear flank */
 al=dark*mix(1.,1.25,smoothstep(.55,.72,s)*(1.-root))*(1.-.3*G(s-.47,.07)*smoothstep(.66,.42,hh)); /* darkest in the point of the V */ al=mix(al,back,a2);
 al=mix(al,tan*mix(.90,1.06,smoothstep(.3,.5,hh))*(1.+st*.10),a1);
 al=mix(al,white,bel*(1.-smoothstep(.70,.84,s))); al=mix(al,dark*1.05,root*.92)*(1.-.35*smoothstep(.84,.93,s)); /* the tail root as dark as the flukes */
 sheen=a1*(1.-bel)*smoothstep(.09,.16,s);
 al=mix(al,vec3(.135,.128,.120),.42*G(hh-hem(s)+.055+wa2,.030)*smoothstep(.33,.331,s)*smoothstep(.60,.40,s));
 if(s<.33){ float beak=smoothstep(.0650,.0580,s-abs(p.z)*.35*step(0.,d)), pale=a1*hd; al=mix(al,mix(vec3(.085,.080,.075),vec3(.185,.172,.152),smoothstep(.108,.165,s)),max(pale*.95,a1*smoothstep(.215,.145,s)*.9)*(1.-bel*.4));
  al=mix(al,mix(vec3(.077,.072,.071),dark*1.1,smoothstep(.55,.95,hh)),(1.-a1)*smoothstep(.185,.100,s)); /* forehead: its side a grey half as light again as the cape, coming in over .085 so that no edge stands over the eye */
  al=mix(al,dark*1.1,beak*smoothstep(-.001,.001,d));
  float jaw=smoothstep(.118,.060,s+(n2.g-.5)*.012), lip=smoothstep(-.0075,-.0020,d)*smoothstep(.126,.085,s), jd=smoothstep(.0006,-.0006,d); al=mix(al,mix(vec3(.140,.131,.120),vec3(.060,.057,.055),smoothstep(.108,.062,s)),jaw*jd); al=mix(al,dark,max(lip*jd*.85,.88*max(G(d,.0011),G(d+.0012,.0014))*smoothstep(.129,.121,s))); /* the lower jaw grey, its lips dark */
  al=mix(al,vec3(.21,.19,.155),.8*smoothstep(-.0012,-.0040,d)*smoothstep(.030,.008,s+(n2.r-.5)*.010)); /* only its tip pale */
  al=mix(al,al*1.6,.55*G(s-.0670-abs(p.z)*.45,.0045)*smoothstep(.50,.72,v)); /* a lighter V along the crease */
  vec2 e=vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)})); float ey=max(smoothstep(1.35,.65,length(vec2((e.x+.0012)/.0072,(e.y+.0002)/.0046))),.60*G(length(e*vec2(.72,1.)),.0100)), el=G(p.y-ly,.0013+.0016*smoothstep(.07,.13,s))*smoothstep(.1335,.1275,s)*smoothstep(.054,.062,s);
  al=mix(al,dark*.42,max(ey,el*.78)); al=mix(al,al*1.3,.4*G(e.y-.0078+max(-e.x,0.)*.10,.0022)*smoothstep(.095,.12,s)*smoothstep(.16,.14,s)); /* the dark drop round the eye, its point to the front, the line to the crease, a pale line above */
  { vec2 r=vec2((s-.236)/.034,(p.y+${f(-FOOT[1])})/.0110); al=mix(al,dark*1.8,.8*smoothstep(1.7,.5,length(r)+(n2.g-.5)*.35)); } /* the skin round the foot of the flipper is as dark as the flipper */
  float sb=p.y-stripe(s), sw=mix(.0028,.0060,smoothstep(.10,.20,s)); al=mix(al,dark*1.7,.62*G(sb+(n2.r-.5)*.002,sw)*smoothstep(.075,.115,s)*smoothstep(.245,.215,s)); /* a second, fainter band from the eye back over the flipper, along the lower edge of the patch */ al=mix(al,vec3(.135,.128,.120),.42*G(hh-hem(s)+.055+wa2,.030)*smoothstep(.15,.20,s)); /* the stripe from the lower jaw to the flipper */
  al*=1.-.8*blow(p)*bk; }`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: x how yellow its patch is, y age (0 young, 1 old, -1 a calf), z how pale the middle of its fin is, w a number of its own
const SKIN = READ + `
 rough=mix(rough,.44,mix(.7,.25,smoothstep(.45,.6,s))*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.15,.75,n1.g*.7+n1.r*.3)); /* wet: the sky as a narrow torn sheen where the skin looks up */
 /* just out of the water a sheet still lies on top: a sharp, bright mirror of the sky, torn into a few tongues, gone in a second or two */ float wetS=sk>.01?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 /* each its own: the patch from cream to ochre, the cape lighter or darker, the young paler and softer, one in ten with a faded pattern */ float pat=A.a*w, young=step(uWho.y,-.5), fade=step(.9,uVar.w)*.45*(1.-young)+.12*(1.-smoothstep(0.,.4,uWho.y));
 hide=mix(hide,mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.04,1.,.93),.75),pat*.6*(1.-uWho.x)); hide*=mix(1.,mix(1.12,.96,uWho.x),pat); hide*=mix(mix(.82,1.22,uVar.x),1.,smoothstep(.05,.13,hide.g)); hide=mix(hide,vec3(.17,.165,.158),fade*.6); hide=mix(hide,hide*1.15+vec3(.055,.052,.050),young); hide=mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.05,1.,.92),young*pat*.8); /* a calf: cream without yellow, its cape a middle grey */ hide*=1.+(n1.r-.5)*.26+(n2.r-.5)*.08+(n4.b-.5)*.10; hide*=1.-.30*pat*smoothstep(.05,1.2,seaAt(vW)-vW.y); /* pale skin against the water beside it: about five times as bright in photographs */
 hide=mix(hide,vec3(dot(hide,vec3(.3,.6,.1)))*vec3(1.08,1.,.86),.7*pat*smoothstep(.2,2.5,seaAt(vW)-vW.y)); /* the yellow is lost within the first metres of water: without this the patch turned lime green */
 { float up=vW.y-seaAt(vW), lit=clamp(dot(N,uSunDir)*2.,0.,1.)*uShade; hide=mix(hide,hide*vec3(1.24,1.,.66),.9*pat*(1.-young)*smoothstep(0.,.03,up)*mix(1.,.25,lit)); /* in the shade the patch has only blue light from the sky and green light from the sea, which turned its ochre olive; the eye, and a camera, take that light for white */
  if(up>0.) gSea-=.13*smoothstep(0.,.025,up); } /* skin that is out carries no tint of the water: the shared light starts it a hand above the sea */
 vec3 fin=vec3(.052,.049,.050)*mix(.82,1.22,uVar.x)*(1.+(n1.r-.5)*.16); fin=mix(fin,vec3(.17,.165,.158),fade*.6); fin=mix(fin,fin*1.15+vec3(.055,.052,.050),young); /* as the skin of the stock, so that the flukes grow out of it without a step */ { float dw=smoothstep(.05,1.2,seaAt(vW)-vW.y); hide*=1.-.36*dw*smoothstep(.17,.07,hide.g); fin*=1.-.28*dw; } /* a dark back under water: in photographs a fifth to a half brighter than the water beside it */ alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; /* fins: dark at the front edge and the tip; the middle of the dorsal fin pale in about one animal in three */ if(part>19.5&&part<20.5) fin=mix(fin*.78,vec3(.112,.108,.104),smoothstep(.62,.9,uWho.z)*smoothstep(.06,.50,v)*smoothstep(1.02,.55,v)*smoothstep(.85,.30,u)*smoothstep(-.02,.30,u)*(.65+.3*n1.g));
  if(part<2.5) fin=mix(fin,fin*2.1+.015,(.25+.75*uWho.w)*smoothstep(.05,.55,u)*smoothstep(1.02,.80,u)*smoothstep(.03,.40,v)*smoothstep(1.02,.62,v)*.8); /* flippers paler inside a dark edge, more in some */
  if(part<19.5||tl>.5){ float k=part<2.5?1.-w:smoothstep(.03,.35,u)*(1.-w); fin*=1.-.32*k; occ*=1.-.42*k; float dp=smoothstep(.02,.4,seaAt(vW)-vW.y); fin*=1.-(tl>.5?.2:.3)*k*dp; if(tl>.5&&N.y>0.) N=normalize(N+vec3(V.x,0.,V.z)*2.*k*dp); /* a thin dark blade seen nearly edge on: no net of light on it, never brighter than the water behind */ } /* level blades take the full light from above: without this they shine like paper beside the dark flank under water */
  { float ho=w*(1.-w)*4.*(1.-tl), ar=1.-step(2.5,part); alb=mix(fin,hide,mix(w,smoothstep(.45,1.,w),ar))*(1.-.42*ar*smoothstep(1.,.75,w)*smoothstep(-.35,.45,w)); thin=.04*v*(1.-w); occ*=mix(1.,.75,ho); rough=mix(rough,.85,ho); } }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), open=.46*sqrt(max(1.-e.x*e.x*1.9,0.)), lid=smoothstep(-.10,.10,abs(e.y+.06)-open); vec3 R=reflect(-V,N); alb=vec3(.0045,.0042,.0040)+vec3(.15,.17,.18)*smoothstep(.55,.95,R.y)*smoothstep(.5,.2,r)*(1.-lid); alb=mix(alb,mix(vec3(.022,.020,.020),vec3(.016,.015,.015),smoothstep(.05,.45,abs(e.y+.06)-open)),lid); rough=mix(.07,.75,lid); occ=mix(1.,.75,lid); } /* seen as a short dark slit in the drop, never as a round button */
 if(part<30.){ rough+=(n2.g-.5)*.05+(n1.b-.5)*.10;
  /* tooth rakes: three to five thin lines, pale on the cape and dark on the patch, a few groups on a grown animal */ vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5&&tl*w<.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float few=mix(.10,.34,uWho.y), sp=px*uLen; vec2 k1=lifeRakes(m*1.6,.42,few,uVar.z*61.+sd*17.,sp*1.6); float rk=k1.x*(.3+.5*k1.y); alb=mix(alb,mix(alb*1.6+.01,alb*.6,smoothstep(.12,.22,alb.g)),rk*.6);
  sp=px*uLen;${marks(1.25,.085)}
  float dry=vSea-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,0.),alb,rough); /* smooth as a wet tyre: no pores, no beads; a torn film of water */ }
 `;
const MOVE = `vT=aT; if(part==22) l+=normal*(textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w; if(part==0){ l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);
 float k=smoothstep(.75,1.,uWho.y)*step(.5,uWho.z), x=(s-.768)/.037; l.y-=.0085*k*exp(-x*x)*smoothstep(.5,.05,aT.y); } /* old males: a hump under the tail stock, behind the vent */
 if(uWho.y<-.5&&s<.3){ float q=smoothstep(.3,.06,s); l.x-=.010*smoothstep(.055,0.,s); l.yz*=1.+.10*q; } /* a calf: short beak, large round head */`;
const hinge = [...ARM(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

/** The parts of the kind that are its own shape and skin; how it moves stays with the entry in cetacean.js. */
export const DOLPHIN = {
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: [-.208, -.012, 0], hinge: PEC.hinge }, eye: EYE, wet: .16, flukes: plan(FRONT, REAR, HALF),
  /* cetacean.js spreads this object into its list; the porpoise, which still has its old general shape there, gets its own at that moment */ get tuck() { if (KIND.porpoise.build !== PORPOISE.build) Object.assign(KIND.porpoise, PORPOISE); return [.2, .3, .35]; }, // the flippers lie back against the chest: raised, swept back (radians), share of their trim that is left
  build: geometry,
  material: (shared, life) => own(shared, life, hinge, plan(FRONT, REAR, HALF), SKIN, MOVE, KINDOF),
  /** Who this one is, from its length and its number. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(h(1), L < 1.5 ? -1 : sstep(1.75, 2.15, L + (h(2) - .5) * .2), h(3), h(4)); },
};

// ================ Harbour porpoise (Phocoena phocoena) ================
// Small and stout, no beak: a short blunt snout under a full forehead, a short mouth that climbs towards the eye, dark lips and chin, oval flippers, a low triangular fin on .45 to .585,
// flukes .215 across with short round tips. Dark brown-grey above, a soft grey cloud on the flank, white below; all borders run into one another over a hand's width.
//      s     top     bottom   half width  roundness up, down  widest at
const P_BODY = [[0, -.0120, -.0120, 0, 2, 2, .5], [.0012, -.0040, -.0210, .0100, 2, 2, .5], [.004, .0032, -.0268, .0172, 2, 2, .5], [.008, .0098, -.0308, .0232, 2, 2, .49], [.014, .0180, -.0346, .0290, 2, 2, .48], [.022, .0272, -.0385, .0345, 2, 2, .47], [.032, .0365, -.0425, .0400, 2.05, 2, .47], [.046, .0472, -.0474, .0464, 2.05, 2, .47], [.064, .0576, -.0530, .0530, 2.05, 2, .47], [.085, .0664, -.0590, .0590, 2.05, 2, .48], [.11, .0735, -.0655, .0650, 2, 2, .48], [.15, .0812, -.0745, .0726, 2, 2, .48], [.22, .0882, -.0850, .0812, 2, 2, .48], [.3, .0925, -.0905, .0850, 2, 2, .49], [.38, .0930, -.0890, .0830, 2, 2, .5], [.46, .0893, -.0820, .0755, 2, 2, .5], [.55, .0790, -.0695, .0625, 1.95, 2, .5], [.65, .0635, -.0530, .0448, 1.85, 1.9, .5], [.75, .0475, -.0372, .0284, 1.7, 1.75, .5], [.82, .0370, -.0268, .0182, 1.55, 1.6, .5], [.875, .0288, -.0190, .0118, 1.42, 1.45, .5], [.91, .0228, -.0135, .0090, 1.4, 1.42, .5], [.94, .0166, -.0084, .0072, 1.45, 1.45, .5], [.965, .0104, -.0036, .0046, 1.5, 1.5, .5], [.985, .0046, .0014, .002, 1.5, 1.5, .5], [.992, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const P_LOFT = new Loft(P_BODY), P_ARM = arm([-.168, .004, 0], .72), P_Y0 = foot(P_LOFT, P_ARM, -.02);
/** The flipper: an oval paddle with a round tip, swept back. */
const P_PEC = { le: [[0, 0], [-.0095, .024], [-.027, .050], [-.050, .0735], [-.071, .0895], [-.086, .0975], [-.0955, .0985]].map(([x, y]) => [x, P_Y0 + y]), te: [[-.046, 0], [-.058, .017], [-.076, .0375], [-.0925, .0585], [-.1025, .076], [-.1048, .0885], [-.1010, .0965]].map(([x, y]) => [x, P_Y0 + y]), hinge: .195, thick: .2, R: .008 };
/** The fin: a low triangle, its front edge a little hollow below, its tip blunt, its rear edge steep with a shallow hollow. */
const P_DORSAL = { le: [[-.440, .0890], [-.474, .1060], [-.505, .1265], [-.530, .1435], [-.549, .1545], [-.5600, .1572]], te: [[-.5900, .0710], [-.5765, .0870], [-.5690, .1060], [-.5670, .1265], [-.5685, .1405], [-.5668, .1515]], thick: .15, R: .010 };
const P_EYE = { s: .101, y: .0030, r: .0038, out: -.0002 }, P_JOIN = .868, P_HALF = .1075;
const P_FRONT = (c => a => .9 + c(a)[0])(curve([[0, .0015], [.15, .0115], [.4, .0315], [.65, .0555], [.82, .0735], [.92, .0860], [.97, .0945], [1, .1030]])), P_REAR = (c => a => .9 + c(a)[0])(curve([[0, .0850], [.035, .0935], [.1, .0985], [.25, .1010], [.5, .1015], [.75, .1045], [.9, .1085], [.965, .1085], [1, .1030]]));
function porpoise(q) {
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(P_LOFT, n(104, 44, 22), n(20, 11, 6), 0, P_LOFT.u(P_JOIN)); stand(b, P_LOFT, P_DORSAL, { nu: n(20, 9, 4), nv: n(8, 5, 3), thick: P_DORSAL.thick, R: n(P_DORSAL.R, P_DORSAL.R, .003), part: 20, blend: n(.24, .24, .08) });
  for (const sd of [1, -1]) stand(b, P_LOFT, P_PEC, { ...P_ARM(sd), nu: n(20, 9, 4), nv: n(8, 5, 3), thick: P_PEC.thick, R: n(P_PEC.R, P_PEC.R, .004), bone: P_PEC.hinge, camber: .008, part: sd > 0 ? 1 : 2, blend: .16 });
  b.tail(P_LOFT, { s0: P_JOIN, ends: b.ends, h: P_HALF, front: P_FRONT, rear: P_REAR, web: .02, thick: a => .1 * (1 + 1.2 * Math.exp(-a * 6)), lift: () => .003, rings: n(25, 10, 7), split: n(8, 5, 99), seal: q === 2 });
  const h = P_LOFT.hit([-P_EYE.s, P_EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-P_EYE.s + h.n[0] * P_EYE.out, P_EYE.y + h.n[1] * P_EYE.out, sd * (h.p[2] + h.n[2] * P_EYE.out), P_EYE.r, sd, { part: 40, bulge: .42, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(18, 8, 5), nr: n(5, 3, 2) });
  return b.foot(b.geometry(), P_LOFT);
}
const P_FORM = () => `
float herm(float t, float a, float b, float p, float q){ float u=t*t, w=u*t; return (2.*w-3.*u+1.)*a+(w-2.*u+t)*p+(3.*u-2.*w)*b+(w-u)*q; }
${smooth('ymo', [[0, -.0140], [.012, -.0158], [.026, -.0160], [.04, -.0142], [.055, -.0108], [.068, -.0068], [.078, -.0030]])}
${glslCurve('top', P_BODY.map(r => [r[0], r[1]]))}
${glslCurve('bot', P_BODY.map(r => [r[0], r[2]]))}
float hgt(vec3 p){ float b=bot(p.x); return clamp((p.y-b)/max(top(p.x)-b,1e-4),0.,1.); }
// way above the line of the mouth, across it
float lipd(vec3 p){ float e=.003, k=(ymo(p.x+e)-ymo(p.x-e))/(2.*e); return (p.y-ymo(p.x))/sqrt(1.+k*k); }
float blow(vec3 p){ vec2 q=vec2(p.x-.112,p.z); return G(length(q)-.0085,.0010)*smoothstep(.003,.006,q.x); }
// the grey band from the corner of the mouth down and back to the flipper
${smooth('band', [[.06, -.0165], [.078, -.0180], [.095, -.0275], [.115, -.0370], [.14, -.0420], [.17, -.0440], [.21, -.0450]])}
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 if(s<.2){ float d=lipd(p), in_=smoothstep(.0745,.069,s);
  h+=in_*(-cut*.0009*G(d,.0007)+.0006*G(d-.0035,.0030)+.0005*G(d+.0035,.0030)); // the line of the mouth between two soft lips
  h-=cut*.0006*G(length(vec2(s-.0745,p.y+.0043)),.0022);
  h+=.0006*G(s-.128,.008)*G(p.z,.014)*bk-.0008*G(s-.116,.010)*G(p.z,.016)*bk-cut*.0026*blow(p)*bk; // the blowhole, a crescent open to the front, in a shallow dish
  vec2 e=vec2(s-${f(P_EYE.s)},p.y-(${f(P_EYE.y)})); float r=length(e*vec2(1.,1.2)); h+=.0010*G(r,.011)-.0009*G(r,.0042)+cut*(-.0002*G(e.y-.0066+e.x*e.x*34.,.0014)*smoothstep(.008,.003,abs(e.x))-.00012*G(e.y+.0064-e.x*e.x*30.,.0014)*smoothstep(.007,.002,abs(e.x))); } /* the eye in a low mound, its lids a raised rim, a fold above and below */
 h+=.0010*G(s-.215,.03)*G(v-.40,.12); // shoulder over the flipper
 h-=.0016*smoothstep(.62,.8,s)*smoothstep(.96,.88,s)*G(v-.5,.17); // the stock: hollow flanks between the keels
 h-=cut*.0014*G(p.z,.0018)*smoothstep(.61,.62,s)*smoothstep(.68,.67,s)*L; // slit
 h+=smoothstep(.05,.2,s)*smoothstep(.95,.8,s)*(noi(vec2(s*2.6,v*.9)).r-.5)*.0005;
 return h; }
// where the dark of the back ends and where the white of the belly begins, as shares of the height
${smooth('cape', [[0, .52], [.03, .60], [.07, .72], [.12, .79], [.2, .76], [.3, .69], [.4, .60], [.5, .49], [.6, .37], [.7, .25], [.8, .10], [.88, -.12], [1, -.5]])}
${smooth('hem', [[0, .22], [.04, .27], [.08, .33], [.12, .37], [.18, .37], [.26, .33], [.36, .27], [.5, .23], [.62, .19], [.72, .12], [.82, .01], [.9, -.2], [1, -.6]])}`;
const P_PAINT = () => `
 float hh=hgt(p), d=lipd(p), bk=smoothstep(.8,.97,v), L=low(c);
 /* flecks drawn out along the body and leaning a little back and down; broad clouds under them */
 vec4 f1=texture2D(uNoise,vec2(s*1.1+v*.35,v*2.2-s*.5),3.6), f2=texture2D(uNoise,vec2(s*3.1+v*1.1+.3,v*6.-s*1.5),3.2), f3=noi(vec2(s*9.+.6,v*24.-s*5.)); float fk=(f1.r-.5)*.36+(texture2D(uNoise,vec2(s*2.3+.1,v*2.7-s*.8),3.6).b-.5)*.24+(f2.g-.5)*.10+(f3.r-.5)*.008, face=smoothstep(.20,.09,s);
 vec3 dark=vec3(.0470,.0405,.0375)*(1.+(n1.g-.5)*.3)*mix(1.,1.6,face), mid=vec3(.170,.155,.144)*(1.+(n1.r-.5)*.3+(f2.r-.5)*.12), pale=vec3(.45,.425,.385);
 float up=smoothstep(-.23,.20,hh-cape(s)+fk*mix(1.,.4,face)), lo=smoothstep(.115,-.115,hh-hem(s)+fk*mix(.7,.3,face));
 mid*=mix(1.,.72,G(hh-cape(s)+.10,.12))*mix(1.,1.18,smoothstep(.12,.2,s)*smoothstep(.45,.25,s)*G(hh-.52,.13)); /* the cloud is palest between flipper and fin */
 al=mix(mid,dark,up); al=mix(al,pale,lo);
 if(s<.26){ vec3 lipc=vec3(.030,.027,.027);
  float sf=mix(.0004,.010,smoothstep(.066,.088,s)), th=smoothstep(.008,-.008,s-.078-(p.y+.045)*.30)*smoothstep(-.0040,-.0120,d)*smoothstep(.018,.032,s); /* throat: white to a round rear edge under the corner of the mouth */
  al=mix(al,pale*1.04,th*.9); al=mix(al,mid*.92,(1.-th)*smoothstep(-.019,-.0085,d)*smoothstep(sf,-sf,d)*smoothstep(.112,.085,s)*(1.-up)); /* the lower lip grey */
  { float b=p.y-band(s), w=mix(.0050,.0095,smoothstep(.08,.17,s)); al=mix(al,dark*1.55,.72*G(b,w)*smoothstep(.066,.086,s)*smoothstep(.235,.20,s)); float b2=p.y-band(s)-.0125; al=mix(al,mid*.78,.45*G(b2,.0050)*smoothstep(.09,.11,s)*smoothstep(.20,.16,s)); } /* the soft grey band from the corner of the mouth to the flipper, a fainter one over it */
  { float ro=length(vec2((s-.192)/.030,(p.y+.0480)/.0100)); al=mix(al,dark*1.7,.75*smoothstep(1.8,.4,ro+(n2.g-.5)*.5)); } /* skin about the foot of the flipper */
  float en=(noi(vec2(p.y*7.+.2,p.z*7.+s*4.)).r-.5)*.012+(noi(vec2(p.y*22.,p.z*22.)).g-.5)*.005; float sn=max(smoothstep(.0245,.0135,s+max(-.022-p.y,0.)*.55+en)*step(d,0.),smoothstep(.0155,.0085,s+(p.y+.012)*.55+en)*step(0.,d)); al=mix(al,lipc,.94*sn); /* the dark spot on the tip of both jaws */
  al=mix(al,lipc*.8,.92*max(G(d,.00105),.8*G(d+.0011,.0013))*smoothstep(.0755,.071,s));
  vec2 e=vec2(s-${f(P_EYE.s)},p.y-(${f(P_EYE.y)})); float r=length(e*vec2(.8,1.)); al=mix(al,al*.55,.8*G(r,.0085)); al=mix(al,al*1.25,.5*G(e.y+.0062-e.x*e.x*30.,.0016)*smoothstep(.009,.003,abs(e.x))); /* a dusky ring that fades into the grey, a paler lower lid */
  al*=1.-.85*blow(p)*bk; }
 al=mix(al,al*1.25,.15*smoothstep(.55,.75,f3.g)*smoothstep(.2,.5,hh)); sheen=lo;`;
const P_KIND = { K: { eye: P_EYE }, G: { form: P_FORM, paint: P_PAINT }, body: P_LOFT, baked: null }, P_LID = (h => [h.u, h.v])(P_LOFT.hit([-P_EYE.s, P_EYE.y, 0], [0, 0, 1]));
// uWho: x how dark and brown it is, y age, z nicks in the fin, w a number of its own
const P_SKIN = READ + `
 rough=mix(.52,.40,smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.15,.75,n1.g*.7+n1.r*.3));
 float wetS=sk>.01?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 vec3 tone=mix(vec3(1.18,1.16,1.15),vec3(.82,.79,.76),uWho.x)*(1.+(n1.r-.5)*.18+(n2.r-.5)*.07); hide*=mix(tone,vec3(1.),smoothstep(.12,.35,hide.g));
 vec3 fin=vec3(.0400,.0350,.0330)*tone; { float dw=smoothstep(.05,1.2,seaAt(vW)-vW.y); hide*=1.-.36*dw*smoothstep(.17,.07,hide.g); fin*=1.-.28*dw; } /* a dark back under water: in photographs a fifth to a half brighter than the water beside it */ alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; fin*=1.+(n4.g-.5)*(part<2.5?.08:.25); if(part<2.5) fin=mix(fin,fin*1.6+.008,(.3+.7*uWho.w)*smoothstep(.3,.7,u)*smoothstep(.05,.4,v)*smoothstep(1.,.75,v)*.5); /* the paddle worn a little paler towards its tip */
  if(part>19.5&&part<20.5){ vec2 hn=lh(vec2(uWho.w*91.,uWho.z*57.)); float dp=(.012+.022*hn.y)*step(.75,uWho.z), t=clamp(1.-abs(u-(.28+.25*hn.x))/.11,0.,1.); if(v>1.-dp*t*t*(3.-2.*t)) discard; }
  if(part<19.5||tl>.5){ float k=part<2.5?1.-w:smoothstep(.03,.35,u)*(1.-w); fin*=1.-.30*k; occ*=1.-.4*k; float dp=smoothstep(.02,.4,seaAt(vW)-vW.y); fin*=1.-.2*k*dp; if(tl>.5&&N.y>0.) N=normalize(N+vec3(V.x,0.,V.z)*1.6*k*dp); } /* level blades take the full light from above: held back, or they shine like paper under water */
  { float ho=w*(1.-w)*4.*(1.-tl), ar=1.-step(2.5,part); alb=mix(fin,hide,mix(w,smoothstep(.45,1.,w),ar))*(1.-.42*ar*smoothstep(1.,.75,w)*smoothstep(-.35,.45,w)); thin=.04*v*(1.-w); occ*=mix(1.,.8,ho); rough=mix(rough,.8,ho); } }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), open=.56*sqrt(max(1.-e.x*e.x*1.9,0.))*(1.+.25*e.x), lid=smoothstep(-.10,.10,abs(e.y+.06)-open); vec4 a=textureLod(uSkA,vec2(${P_LID.map(f)}),2.); vec3 skn=a.rgb*a.rgb*tone; vec3 R=reflect(-V,N); alb=mix(vec3(.0045,.0040,.0040),vec3(.020,.017,.015),smoothstep(.30,.42,length(e*vec2(.8,1.)))*.7); alb+=vec3(.16,.18,.19)*smoothstep(.55,.95,R.y)*smoothstep(.5,.2,r)*(1.-lid); alb=mix(alb,mix(skn*.45,skn*.95,smoothstep(.05,.45,abs(e.y+.06)-open)),lid); rough=mix(.07,.5,lid); occ=mix(1.,.75,lid); } /* small, dark and shining between two lids of the skin's own colour */
 if(part<30.){ rough+=(n2.g-.5)*.05+(n1.b-.5)*.10; vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5&&tl*w<.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float sp=px*uLen; vec2 k1=lifeRakes(m*1.6,.42,mix(.10,.24,uWho.y),uVar.z*61.+sd*17.,sp*1.6); alb=mix(alb,alb*1.5+.010,k1.x*(.3+.6*k1.y)*.6);
${marks(1.,.05)}
  float dry=vSea-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,0.),alb,rough); }
 `;
const P_HINGE = [...P_ARM(1).place((P_PEC.le[0][0] + P_PEC.te[0][0]) / 2, P_Y0, 0), P_PEC.hinge];
export const PORPOISE = {
  body: P_BODY, dorsal: [P_DORSAL.le, P_DORSAL.te, P_DORSAL.thick], pec: { at: [-.168, .004, 0], hinge: P_PEC.hinge }, eye: P_EYE, flukes: plan(P_FRONT, P_REAR, P_HALF), build: porpoise,
  material: (shared, life) => own(shared, life, P_HINGE, plan(P_FRONT, P_REAR, P_HALF), P_SKIN, 'vT=aT; if(part==22) l+=normal*(textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w; if(part==0) l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);', P_KIND),
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(h(1), sstep(1.4, 1.65, L), h(3), h(4)); },
};
