// Common dolphin (Delphinus delphis, short-beaked Atlantic form): the body, its skin and how one animal differs from the next.
// Lengths are shares of the length from the tip of the beak to the notch of the flukes. The beak ends at a sharp crease at .055, the forehead climbs steeply out of it,
// eye at .135, flipper root at .225, the fin stands on .40 to .55 and is .1 high, flukes .235 across; the tail stock is a tall narrow blade.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, sstep, lerp, clamp, glslCurve } from './geo.js';
import { bodyMaterial, plateOf } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.0095, -.0105, 0, 2, 2, .5], [.003, -.0058, -.0148, .0042, 2, 2, .5], [.015, -.0012, -.0188, .0072, 2.2, 2.2, .5], [.035, .0028, -.0225, .0102, 2.2, 2.2, .5], [.05, .0052, -.0252, .0128, 2.1, 2.2, .5], [.056, .0085, -.0266, .0155, 2, 2.2, .48], [.064, .0185, -.029, .021, 2, 2.2, .46], [.075, .0295, -.0325, .0285, 2, 2.2, .45], [.09, .0395, -.0375, .0365, 2, 2.2, .45], [.105, .046, -.0425, .042, 2, 2.1, .46], [.125, .0515, -.0485, .0478, 2, 2.1, .46], [.16, .059, -.0575, .0565, 2, 2.1, .47], [.22, .0705, -.0705, .068, 2, 2.1, .48], [.3, .0795, -.081, .0755, 2, 2.1, .48], [.38, .083, -.085, .0765, 2, 2.1, .49], [.46, .081, -.082, .0715, 2, 2, .5], [.55, .073, -.0705, .0595, 2, 2, .5], [.64, .06, -.0545, .043, 1.9, 1.9, .5], [.73, .0475, -.0395, .026, 1.7, 1.7, .5], [.82, .036, -.027, .0145, 1.5, 1.5, .5], [.9, .0245, -.0165, .0085, 1.4, 1.4, .5], [.94, .0165, -.0095, .008, 1.6, 1.6, .5], [.955, .0092, -.0025, .0058, 1.8, 1.8, .5], [.963, .0055, .001, .003, 2, 2, .5], [.968, .003, .003, 0, 2, 2, .5]];
const LOFT = new Loft(BODY), AT = [-.228, -.05, 0], DROP = .62, span = sd => { const c = Math.cos(DROP), s = Math.sin(DROP); return { up: [0, -s, sd * c], place: (x, y, t) => [AT[0] + x, AT[1] - y * s + t * c, sd * (AT[2] + y * c + t * s)] }; };
const Y0 = (h => Math.hypot(h.p[1] - AT[1], h.p[2]) - .003)(LOFT.hit([AT[0] - .02, AT[1], 0], span(1).up)); /* how far out the skin lies where the flipper stands */
const FOOT = LOFT.hit([AT[0] - .034, AT[1], 0], span(1).up).p; // where the middle of its foot lies on the skin
/** The flipper as [backwards, outwards] in its own plane: broad at the root, swept, pointed; .16 long from the front of its root to the tip. */
const pec = l => l.map(([x, y]) => [x, Y0 + y]), PEC = { le: pec([[0, 0], [-.023, .037], [-.054, .079], [-.087, .111], [-.109, .1235]]), te: pec([[-.06, 0], [-.068, .027], [-.081, .06], [-.098, .096], [-.112, .122]]), at: AT, drop: DROP, hinge: .245, thick: .2, R: .008 };
/** The fin: a sickle on a wide foot, rising out of the back in a soft hollow. */
const DORSAL = { le: [[-.398, .0815], [-.436, .112], [-.474, .145], [-.512, .1705], [-.545, .1805]], te: [[-.553, .0715], [-.533, .087], [-.5255, .115], [-.5305, .147], [-.5475, .178]], thick: .13, R: .007 }, EYE = { s: .135, y: -.003, r: .0021, out: -.0003 };
/** The flukes seen from above as [backwards, outwards], from the middle to one tip: they leave the stock at a flat angle, sweep back about 40 degrees, and the rear edge runs in to a notch. Span .235. */
const FLUKE = { le: [[-.866, 0], [-.873, .0062], [-.888, .0125], [-.907, .026], [-.931, .052], [-.957, .078], [-.983, .1], [-1.004, .1155]], te: [[-.977, 0], [-.980, .0065], [-.9855, .014], [-.9895, .027], [-.9905, .05], [-.9905, .078], [-.997, .1], [-1.008, .1172]], thick: .105, up: .0033 };
const both = e => [...e.slice(1).map(([x, z]) => [x, -z]).reverse(), ...e];
/** The stock runs on into the blade: a low saddle over its middle that lies in the skin of the stock in front, covers it from .94 on, its flanks running out into the blade, and is gone at the notch. The stock itself ends inside. */
const saddle = (x, z, t) => { const s = -x, h = lerp(.0195, .0072, sstep(.885, .985, s)) * Math.exp(-((z / lerp(.0088, .019, sstep(.885, .965, s))) ** 2)), v = clamp((s - .868) / .109, 0, 1), a = Math.abs(t), b = h * sstep(0, .36, v) * Math.min(1, 2.1 * Math.sqrt(1 - v)); return [x, FLUKE.up + Math.sign(t) * Math.sqrt(a * a + b * b), z]; };
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(120, 60, 28), n(20, 12, 7)); b.graft(LOFT, DORSAL.le, DORSAL.te, { nu: n(18, 10, 6), nv: n(8, 5, 4), thick: DORSAL.thick, R: DORSAL.R, part: 20, place: (x, y, t) => [x, y, t], blend: .14 });
  for (const sd of [1, -1]) b.graft(LOFT, PEC.le, PEC.te, { ...span(sd), nu: n(18, 10, 6), nv: n(8, 5, 4), thick: PEC.thick, R: PEC.R, bone: PEC.hinge, camber: .006, part: sd > 0 ? 1 : 2, blend: .14 });
  b.fin(both(FLUKE.le), both(FLUKE.te), { nu: n(56, 28, 14), nv: n(10, 6, 4), thick: FLUKE.thick, part: 22, both: true, flip: true, place: saddle });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * EYE.out, EYE.y + h.n[1] * EYE.out, sd * (h.p[2] + h.n[2] * EYE.out - EYE.r * .2), EYE.r, sd, { part: 40, bulge: .1, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(12, 8, 6), nr: n(4, 3, 2) });
  return b.geometry();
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
  h-=.0022*G(s-.0545-abs(p.z)*.45,.0032)*smoothstep(.45,.62,v);                 // the crease between beak and forehead, a V seen from above
  h-=cut*.0022*blow(p)*bk-.0006*G(s-.168,.006)*G(p.z,.01)*bk;                   // the blowhole, a low rim behind
  { float r=length(vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.3)); h-=.0005*G(r,.005); } }
 h+=.0009*G(s-.24,.03)*G(v-.4,.12);                                             // shoulder over the flipper
 h-=.0014*smoothstep(.66,.82,s)*smoothstep(.87,.79,s)*G(v-.5,.17);               // the stock: hollow flanks between the keels
 h-=cut*.0012*G(p.z,.0016)*smoothstep(.62,.63,s)*smoothstep(.69,.68,s)*L;       // slit
 return h; }
// arch: upper edge of the pale front patch, from just above the eye, highest at .30, down to its rear tip. rear: upper edge of the grey rear flank. Between the two the cape hangs down as a V, its point at .485
${smooth('arch', [[.04, .4], [.075, .42], [.1, .45], [.135, .505], [.17, .535], [.22, .572], [.3, .6], [.38, .545], [.44, .455], [.485, .355], [.52, .245], [.56, .09], [.6, -.1]])}
${smooth('rear', [[.4, -.1], [.45, .14], [.485, .33], [.52, .47], [.58, .62], [.65, .73], [.75, .85], [.85, .98], [.92, 1.15]])}
${glslCurve('hem', [[.06, .4], [.12, .36], [.2, .3], [.3, .235], [.45, .17], [.6, .16], [.75, .12], [.9, .1]])}`;
// the colours are stored as they are; the alpha keeps where the front patch lies, so that each animal can have its own yellow
const PAINT = () => `
 float hh=hgt(p), d=p.y-ymo(s), bk=smoothstep(.8,.97,v), st=(noi(vec2(s*.9,v*2.1)).r-.5)+(noi(vec2(s*2.3+.4,v*6.)).g-.5)*.6;
 vec3 dark=vec3(.050,.047,.049), tan=vec3(.360,.264,.128), grey=vec3(.135,.128,.119), white=vec3(.42,.40,.355);
 /* the eye's line: from the drop round the eye down to where the mouth meets the crease; above it the grey side of the forehead, below it a pale band that narrows to nothing */
 float ly=mix(ymo(.058)+.0012,${f(EYE.y)}+.0004,smoothstep(.052,.15,s)*.75+.25*clamp((s-.058)/.077,0.,1.)), hd=smoothstep(.150,.118,s);
 float wa=mix(.016,.075,smoothstep(.485,.535,s)), a1=smoothstep(wa,-wa,hh-arch(s)); a1=mix(a1,smoothstep(.0022,-.0014,p.y-ly-.0016),hd);
 float wr=mix(.075,.12,smoothstep(.5,.7,s)), a2=smoothstep(wr,-wr,hh-rear(s)+st*.10*smoothstep(.5,.6,s));
 float bel=smoothstep(.105,-.105,hh-hem(s)+((noi(vec2(s*.55+.2,v*7.)).g-.5)*.11+(noi(vec2(s*1.1+.6,v*19.)).r-.5)*.05)*smoothstep(.10,.2,s)) /* drawn out along the body, over 5 to 8 cm */, root=smoothstep(.70,.90,s);
 vec3 back=grey*(1.+st*.42)*mix(.98,.58,smoothstep(.26,.74,hh)); back=mix(back,white*.50,.22*G(hh-.20-(s-.5)*.55,.17)*smoothstep(.49,.56,s)*smoothstep(.80,.64,s)); /* a pale streak runs up from the belly into the rear flank */
 al=dark*mix(1.,1.25,smoothstep(.55,.72,s)*(1.-root))*(1.-.3*G(s-.47,.07)*smoothstep(.66,.42,hh)); /* darkest in the point of the V */ al=mix(al,back,a2);
 al=mix(al,tan*mix(.90,1.06,smoothstep(.3,.5,hh))*(1.+st*.10),a1);
 al=mix(al,white,bel*(1.-smoothstep(.70,.84,s))); al=mix(al,dark*1.05,root*.92)*(1.-.35*smoothstep(.84,.93,s)); /* the tail root as dark as the flukes */
 sheen=a1*(1.-bel)*smoothstep(.09,.16,s);
 if(s<.33){ float beak=smoothstep(.0585,.0525,s-abs(p.z)*.35*step(0.,d)), pale=a1*hd; al=mix(al,vec3(.27,.25,.21),pale*.75*(1.-bel));
  al=mix(al,mix(vec3(.077,.072,.071),dark*1.1,smoothstep(.55,.95,hh)),(1.-a1)*smoothstep(.185,.100,s)); /* forehead: its side a grey half as light again as the cape, coming in over .085 so that no edge stands over the eye */
  al=mix(al,dark*1.1,beak*smoothstep(-.001,.001,d));
  float jaw=smoothstep(.100,.050,s+(n2.g-.5)*.01), lip=smoothstep(-.0070,-.0030,d)*smoothstep(.122,.085,s); al=mix(al,vec3(.115,.105,.095),jaw*step(d,0.)); al=mix(al,dark,max(lip*step(d,0.),.8*G(d,.0013)*smoothstep(.129,.121,s))); /* the lower jaw grey, its lips dark */
  al=mix(al,vec3(.42,.37,.27),smoothstep(-.0008,-.0022,d)*smoothstep(.0185,.0100,s)); /* only its tip pale */
  al=mix(al,al*1.6,.55*G(s-.0605-abs(p.z)*.45,.0045)*smoothstep(.50,.72,v)); /* a lighter V along the crease */
  vec2 e=vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)})); float q=clamp((e.x+.0150)/.0235,0.,1.), hw=.0125*pow(q,1.15)*sqrt(1.-q), ey=smoothstep(.0011,-.0011,abs(e.y+.0004)-hw)*smoothstep(0.,.1,q)*smoothstep(1.,.96,q), el=G(p.y-ly,.0011+.0010*smoothstep(.06,.13,s))*smoothstep(.133,.120,s)*smoothstep(.054,.062,s);
  al=mix(al,dark*.42,max(ey,el*.7)); al=mix(al,al*1.45,.5*G(e.y-.0068+max(-e.x,0.)*.10,.0016)*smoothstep(.095,.12,s)*smoothstep(.16,.14,s)); /* the dark drop round the eye, its point to the front, the line to the crease, a pale line above */
  { vec2 r=vec2((s-.262)/.040,(p.y+${f(-FOOT[1])})/.0105); al=mix(al,dark*1.7,smoothstep(1.6,.6,length(r)+(n2.g-.5)*.12)); } /* the skin round the foot of the flipper is as dark as the flipper */
  float fl=p.y+.02+(s-.085)*.21; al=mix(al,dark*1.5,.5*G(fl,.0034)*smoothstep(.07,.11,s)*smoothstep(.245,.215,s)); /* the stripe from the lower jaw to the flipper */
  al*=1.-.8*blow(p)*bk; }`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: x how yellow its patch is, y age (0 young, 1 old, -1 a calf), z how pale the middle of its fin is, w a number of its own
const SKIN = `
 float s=-P.x, sd=vT.z; vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb; float w=part<.5?1.:part<30.?vT.w:0.; occ=mix(1.,.4+.6*M.a,w); rough=.55;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=texture2D(uNoise,vec2(s*2.9+uVar.y*7.,c.y*1.9+sd*.23+uVar.z));
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 rough=mix(rough,.4,mix(.7,.15,smoothstep(.45,.6,s))*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.47,.62,n1.g*.6+n4.r*.4)); /* wet: the sky as a narrow torn sheen where the skin looks up */
 /* just out of the water a sheet still lies on top: a sharp, bright mirror of the sky, torn into a few tongues, gone in a second or two */ float wetS=part<.5?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x):0.; rough=mix(rough,.13,wetS);
 /* each its own: the patch from cream to ochre, the cape lighter or darker, the young paler and softer, one in ten with a faded pattern */ float pat=A.a*w, young=step(uWho.y,-.5), fade=step(.9,uVar.w)*.45*(1.-young)+.12*(1.-smoothstep(0.,.4,uWho.y));
 hide=mix(hide,mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.04,1.,.93),.75),pat*.6*(1.-uWho.x)); hide*=mix(1.,mix(1.12,.96,uWho.x),pat); hide*=mix(mix(.82,1.22,uVar.x),1.,smoothstep(.05,.13,hide.g)); hide=mix(hide,vec3(.17,.165,.158),fade*.6); hide=mix(hide,hide*1.15+vec3(.055,.052,.050),young); hide=mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.05,1.,.92),young*pat*.8); /* a calf: cream without yellow, its cape a middle grey */ hide*=1.+(n1.r-.5)*.16+(n2.r-.5)*.06;
 hide=mix(hide,vec3(dot(hide,vec3(.3,.6,.1)))*vec3(1.08,1.,.86),.7*pat*smoothstep(.2,2.5,seaAt(vW)-vW.y)); /* the yellow is lost within the first metres of water: without this the patch turned lime green */
 { float up=vW.y-seaAt(vW), lit=clamp(dot(N,uSunDir)*2.,0.,1.)*uShade; hide=mix(hide,hide*vec3(1.34,1.,.50),.9*pat*(1.-young)*smoothstep(0.,.03,up)*mix(1.,.25,lit)); /* in the shade the patch has only blue light from the sky and green light from the sea, which turned its ochre olive; the eye, and a camera, take that light for white */
  if(up>0.) gSea-=.13*smoothstep(0.,.025,up); } /* skin that is out carries no tint of the water: the shared light starts it a hand above the sea */
 vec3 fin=vec3(.052,.049,.050)*mix(.82,1.22,uVar.x)*(1.+(n1.r-.5)*.16); fin=mix(fin,vec3(.17,.165,.158),fade*.6); fin=mix(fin,fin*1.15+vec3(.055,.052,.050),young); /* as the skin of the stock, so that the flukes grow out of it without a step */ alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; /* fins: dark at the front edge and the tip; the middle of the dorsal fin pale in about one animal in three */ if(part>19.5&&part<20.5) fin=mix(fin,vec3(.24,.235,.22),smoothstep(.62,.9,uWho.z)*smoothstep(.12,.4,v)*smoothstep(.95,.6,v)*smoothstep(.85,.5,u)*smoothstep(.05,.25,u));
  if(part<19.5||part>21.5){ float k=smoothstep(.03,.35,u); fin*=1.-.35*k; occ*=1.-.45*k; float dp=smoothstep(.02,.4,seaAt(vW)-vW.y); fin*=1.-(part>21.5?.2:.35)*k*dp; if(part>21.5&&N.y>0.) N=normalize(N+vec3(V.x,0.,V.z)*2.*k*dp); /* a thin dark blade seen nearly edge on: no net of light on it, never brighter than the water behind */ } /* level blades take the full light from above: without this they shine like paper beside the dark flank under water */
  alb=mix(fin,hide,w); thin=.04*v*(1.-w); occ*=mix(1.,.6,w*(1.-w)*4.); rough=mix(rough,.9,w*(1.-w)*4.); }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float lid=smoothstep(.10,.30,abs(e.y+.1)+.35*e.x*e.x); alb=mix(vec3(.003),vec3(.031,.029,.031),lid); rough=mix(.42,.6,lid); } /* seen as a short dark slit in the drop, never as a round button */
 if(part<30.){ rough+=(n2.g-.5)*.05+(n4.r-.5)*.12;
  /* tooth rakes: three to five thin lines, pale on the cape and dark on the patch, a few groups on a grown animal */ vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float few=.07*smoothstep(.2,.8,uWho.y), sp=px*uLen; vec2 k1=lifeRakes(m*1.6,.42,few,uVar.z*61.+sd*17.,sp*1.6); float rk=k1.x*(.3+.5*k1.y); alb=mix(alb,mix(alb*1.6+.01,alb*.6,smoothstep(.12,.22,alb.g)),rk*.6);
  float dry=vSea-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,0.),alb,rough); /* smooth as a wet tyre: no pores, no beads; a torn film of water */ }
 `;
const MOVE = `vT=aT; if(part==0){ l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);
 float k=smoothstep(.75,1.,uWho.y)*step(.5,uWho.z), x=(s-.775)/.055; l.y-=.0085*k*exp(-x*x)*smoothstep(.5,.05,aT.y); } /* old males: a hump under the tail stock, behind the vent */
 if(uWho.y<-.5&&s<.3){ float q=smoothstep(.3,.06,s); l.x-=.010*smoothstep(.055,0.,s); l.yz*=1.+.10*q; } /* a calf: short beak, large round head */`;
const hinge = [...span(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

/** The parts of the kind that are its own shape and skin; how it moves stays with the entry in cetacean.js. */
export const DOLPHIN = {
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: PEC.at, hinge: PEC.hinge }, eye: EYE, wet: .16, flukes: [both(FLUKE.le), both(FLUKE.te)],
  tuck: [.2, .3, .35], // the flippers lie back against the chest: raised, swept back (radians), share of their trim that is left
  build: geometry,
  material: (shared, life) => bodyMaterial(shared, { fins: [hinge], plate: plateOf([both(FLUKE.le), both(FLUKE.te)]), skin: SKIN, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh;', vary: VARY + ' uniform vec4 uWho;', move: MOVE, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, KINDOF), uWho: { value: new THREE.Vector4(.5, .7, .5, .5) }, uFresh: { value: 0 } } }),
  /** Who this one is, from its length and its number. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(h(1), L < 1.5 ? -1 : sstep(1.75, 2.15, L + (h(2) - .5) * .2), h(3), h(4)); },
};
