// Humpback whale (Megaptera novaeangliae): the body, its skin and what is its own in the way it moves.
// Lengths are shares of the length from the snout to the notch of the flukes. Stations after measured proportions (head 28 to 30 %, flipper .30, flukes .32 across).
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, clamp, curve, lerp, sstep, glslCurve } from './geo.js';
import { bodyMaterial } from './skin.js';
import { CHART, SHAPE, VARY, bake, f5 as f } from './shark.js';

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.002, -.002, 0, 2, 2, .5], [.003, .0045, -.0135, .0135, 2.2, 2, .6], [.008, .0075, -.0215, .0225, 2.3, 2.1, .62], [.02, .0125, -.032, .0345, 2.4, 2.2, .64], [.04, .0195, -.0425, .0465, 2.4, 2.2, .64], [.06, .0255, -.0505, .0555, 2.4, 2.2, .64], [.1, .036, -.0625, .0675, 2.4, 2.2, .63], [.15, .049, -.0715, .077, 2.3, 2.2, .6], [.19, .06, -.078, .083, 2.2, 2.15, .56], [.25, .073, -.086, .091, 2.1, 2.1, .52], [.32, .08, -.098, .099, 2, 2.1, .5], [.4, .083, -.111, .102, 2, 2.05, .5], [.48, .084, -.113, .097, 2, 2, .5], [.56, .0842, -.105, .086, 1.95, 2, .5], [.6, .0852, -.098, .0795, 1.85, 2, .5], [.625, .0868, -.0935, .0755, 1.75, 1.95, .5], [.65, .0876, -.0875, .071, 1.65, 1.95, .5], [.68, .0846, -.081, .0645, 1.62, 1.9, .5], [.705, .0775, -.0755, .058, 1.62, 1.85, .5], [.73, .0702, -.0695, .051, 1.6, 1.75, .5], [.8, .0535, -.0515, .0345, 1.5, 1.55, .5], [.88, .0372, -.0315, .0178, 1.38, 1.38, .5], [.94, .0252, -.0185, .0122, 1.35, 1.35, .5], [.955, .0165, -.0105, .0095, 1.4, 1.4, .5], [.965, .0105, -.0045, .006, 1.4, 1.4, .5], [.972, .0048, .0012, .002, 1.4, 1.4, .5], [.978, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
/** The flipper as [backwards, outwards] in its own plane, drawn as it is carried when cruising: swept back. Eleven knobs on the leading edge, the first and the fourth from the body the largest; the trailing edge is wavy too. */
const SWEEP = .8, SPAN = .303, AT = [-.322, -.028, 0], DROP = .5, LOFT = new Loft(BODY), span = sd => { const c = Math.cos(DROP), s = Math.sin(DROP); return { up: [0, -s, sd * c], place: (x, y, t) => [AT[0] + x, AT[1] - y * s + t * c, sd * (AT[2] + y * c + t * s)] }; };
const Y0 = (h => Math.hypot(h.p[1] - AT[1], h.p[2]) - .004)(LOFT.hit([AT[0] - .01, AT[1], 0], span(1).up)); /* how far out the skin lies where the flipper stands */
function flipper() {
  const le = [], te = [], n = 44, ch = curve([[0, .058], [.1, .068], [.33, .08], [.55, .072], [.75, .056], [.9, .036], [.97, .02], [1, .004]]), kn = [[.16, .0058, .034], [.27, .003, .028], [.37, .0032, .028], [.46, .0056, .032], [.55, .0034, .027], [.63, .003, .025], [.71, .0029, .024], [.785, .0026, .022], [.85, .0022, .02], [.905, .0018, .018], [.955, .0012, .016]], c = Math.cos(SWEEP), s = Math.sin(SWEEP);
  for (let i = 0; i <= n; i++) { const t = i / n, a = SPAN * t, w = ch(t)[0], mid = .014 * t * t; let k = 0; for (const [at, h, wd] of kn) k += 1.4 * h * Math.exp(-(((t - at) / wd) ** 2)); const wav = .0016 * Math.sin(t * 41 + 1.3) * sstep(.12, .3, t) * sstep(1, .9, t), put = (o, b) => o.push([-(a * s + b * c), Y0 + a * c - b * s]); put(le, mid - .4 * w - k); put(te, mid + .6 * w + wav); }
  return { le, te };
}
/** Flukes seen from above, [x, z] from the left tip over the notch to the right tip: the front edge leaves the stock in a hollow curve, bows out and sweeps back to a pointed tip; the rear edge swells beside the notch and runs back to the tip. The fine teeth of the rear edge are cut in the skin text, each animal has its own. */
function flukes(span = .335, x0 = .8855) {
  const le = [], te = [], n = 72, h = span / 2, LE = curve([[0, -.03], [.05, -.014], [.12, .002], [.25, .0165], [.4, .0275], [.55, .0415], [.7, .062], [.83, .0855], [.93, .1085], [.98, .1235], [1, .1325]]), TE = curve([[0, .083], [.03, .0905], [.08, .1015], [.16, .1065], [.35, .1105], [.55, .1135], [.72, .118], [.86, .1255], [.95, .1345], [.985, .1395], [1, .1405]]);
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = Math.abs(u), wav = .0011 * Math.sin(a * 23 + (u < 0 ? 1 : 2.6)) * sstep(.08, .2, a) * sstep(1, .85, a); le.push([-x0 - LE(a)[0], u * h]); te.push([-x0 - TE(a)[0] - wav, u * h]); }
  return [le, te];
}
/** The stock does not stop at the blade: its keels run on over the middle of the flukes as a high ridge above and below that spreads into both lobes and sinks to nothing at the notch. The lobes rise a little from the root and droop at the tips. */
const RIDGE = curve([[.85, .012], [.875, .0235], [.9, .0275], [.93, .0236], [.946, .0165], [.958, .0085], [.9705, .001]]), saddle = (x, z, t) => { const s = -x, a = Math.min(1, Math.abs(z) / .1675), h = RIDGE(clamp(s, .85, .9705))[0] * sstep(.0, .035, s - .853), w = lerp(.0085, .0125, sstep(.88, .96, s)), g = h * (.7 * Math.exp(-((z / w) ** 2)) + .3 * Math.exp(-((z / (w * 3.2)) ** 2))) * sstep(.973, .962, s - .02 * a), q = Math.abs(t); return [x, .0033 + .009 * a - .0135 * a * a + Math.sign(t) * Math.sqrt(q * q + g * g * Math.min(1, (q / .0012) ** 2)), z]; };
const PEC = { ...flipper(), at: AT, drop: DROP, hinge: .345, thick: .4, R: .012 }, DORSAL = { le: [[-.628, .087], [-.645, .0945], [-.6595, .1022], [-.671, .1078], [-.6795, .1095]], te: [[-.7, .079], [-.6925, .086], [-.6865, .0935], [-.683, .1015], [-.6815, .1086]], thick: .22, R: .006 }, EYE = { s: .218, y: -.03, r: .0029, out: .0018 };
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(140, 60, 26), n(27, 13, 6)); b.graft(LOFT, DORSAL.le, DORSAL.te, { nu: n(12, 7, 4), nv: n(8, 5, 3), thick: DORSAL.thick, R: DORSAL.R, part: 20, place: (x, y, t) => [x, y, t] });
  for (const sd of [1, -1]) b.graft(LOFT, PEC.le, PEC.te, { ...span(sd), nu: n(46, 22, 9), nv: n(10, 6, 4), thick: PEC.thick, R: PEC.R, bone: PEC.hinge, camber: .008, part: sd > 0 ? 1 : 2, blend: .13 });
  const [fl, ft] = flukes(); b.fin(fl, ft, { nu: n(88, 40, 16), nv: n(10, 6, 4), thick: u => .085 + .12 * Math.exp(-(((2 * u - 1) / .3) ** 2)), part: 22, both: true, flip: true, place: saddle });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * EYE.out, EYE.y + h.n[1] * EYE.out, sd * (h.p[2] + h.n[2] * EYE.out - EYE.r * .2), EYE.r, sd, { part: 40, bulge: .5, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(16, 10, 6), nr: n(5, 3, 2) });
  return b.geometry();
}

// ---- the skin: relief and paint worked out once into two pictures of one flank ----
const FORM = () => `
${glslCurve('ymo', [[0, -.004], [.02, -.001], [.06, .002], [.1, .004], [.14, .007], [.165, .006], [.185, -.006], [.2, -.026], [.208, -.044]])}
// way above the line of the mouth, across it
float lipd(vec3 p){ float e=.003, k=(ymo(p.x+e)-ymo(p.x-e))/(2.*e); return (p.y-ymo(p.x))/sqrt(1.+k*k); }
// a knob with the pit of its bristle
float knob(vec2 d, float r, float cut){ d*=1.+.5*(noi(d*7.+r*90.).rg-.5); d.x*=.86; float q=dot(d,d)/(r*r); return exp(-q*q*1.3)-cut*.05*exp(-q*110.); }
float tubs(vec2 c, vec3 p, float hw, float d, float cut){ float h=0., s=p.x, top=smoothstep(.002,.008,d);
 for(int i=0;i<6;i++){ float k=float(i), j=hash(vec2(k,1.)), g=hash(vec2(k,2.)); h+=top*step(.12,fract(g*7.3))*(.0026+.0024*g)*knob(vec2(s-(.03+.0228*k+(j-.5)*.016),p.z),.0050+.0028*g,cut); }
 for(int i=0;i<11;i++){ float k=float(i), j=hash(vec2(k,3.)), g=hash(vec2(k,4.)); h+=top*step(.14,fract(g*7.3))*(.0027+.0026*g)*knob(vec2(s-(.016+.0158*k+(j-.5)*.012),p.z-hw*(.70+.12*(g-.5))),.0040+.0028*g,cut); }
 for(int i=0;i<13;i++){ float k=float(i), j=hash(vec2(k,5.)), g=hash(vec2(k,6.)); h+=step(.12,fract(g*7.3))*(.0026+.0026*g)*knob(vec2(s-(.012+.0146*k+(j-.5)*.011),d+.013+.007*(g-.5)),.0042+.0028*g,cut); }
 for(int i=0;i<7;i++){ float k=float(i), j=hash(vec2(k,7.)), g=hash(vec2(k,8.)); h+=step(.2,fract(g*7.3))*(.0018+.0022*g)*knob(vec2(s-(.022+.0255*k+(j-.5)*.02),d+.034+.012*(g-.5)),.0038+.0026*g,cut); }
 return h; }
// the nearest of a scatter of points: distance in cells, and two numbers of its own
vec3 cell(vec2 q){ vec2 i=floor(q), g=fract(q); vec3 o=vec3(9.,0.,0.); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 k=i+vec2(float(x),float(y)); float d=length(vec2(float(x),float(y))+vec2(hash(k),hash(k+7.7))*.7+.15-g); if(d<o.x) o=vec3(d,hash(k+3.1),hash(k+5.3)); } return o; }
// where barnacles settle: tip of the lower jaw, the middle groove, patches on the throat, the slit behind the navel
float settle(vec2 c, vec3 p){ float s=p.x, v=c.y, t=noi(vec2(s*4.3,v*1.7+.4)).b; return max(max(smoothstep(.055,.012,s)*smoothstep(.5,.3,v)*smoothstep(.4,.6,noi(vec2(s*37.,v*9.)).r+.25*smoothstep(.03,.0,s)), 0.), max(smoothstep(.62,.8,t)*smoothstep(.4,.25,v)*smoothstep(.5,.4,s)*.6, G(s-.655,.03)*smoothstep(.07,.0,v)*.7)); }
float pleat(vec2 c, vec3 p, vec4 n, vec4 n2){ float s=p.x, v=c.y, lim=mix(.44,.33,smoothstep(.2,.32,s)), e=smoothstep(.57,.49,s+.02*sin(v*70.))*smoothstep(.012,.04,s)*smoothstep(lim,lim-.05,v+.012*sin(s*60.)); if(e<=0.) return 0.; float pl=v*29.+.22*sin(s*13.+v*9.)+.12*sin(s*37.-v*21.); float w=.5+.5*cos(pl*6.2832); return e*(.85*pow(w,9.)+.15*w*w); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c); vec4 a=row(c.x,0); float hg=(a.x-a.y+2.*a.z)*.8; vec2 m=vec2(s,v*hg);
 vec4 n=noi(vec2(s*2.6,v*.9)), n2=noi(vec2(s*9.,v*2.7+.3)), n3=noi(vec2(s*30.,v*9.));
 if(s<.26){ float d=lipd(p), in_=smoothstep(.212,.2,s);
  h+=-.0062*smoothstep(.0,.009,d)*smoothstep(.045,.02,d)*smoothstep(.205,.16,s)+in_*(.0028*G(d+.0055,.0065)-cut*.0022*G(d,.0013)); // the upper jaw sits inside the lips of the lower
  h+=tubs(c,p,a.z,d,cut)*smoothstep(.0,.004,s);
  h+=.0048*G(s-.024,.015)*G(p.z,.017)*L;                                                             // lump under the chin
  h+=(.0080*G(s-.176,.0185)+.0032*G(s-.194,.022)-.0026*G(s-.230,.019))*G(p.z,.032)*bk+.0016*G(p.z,.010)*bk*smoothstep(.02,.05,s)*smoothstep(.17,.12,s); // guard before the blowholes, ridge down the snout
  { float zc=.0036+(s-.186)*.42; h+=.0022*(G(p.z-zc-.0048,.0030)+.6*G(p.z-zc+.0040,.0022))*smoothstep(.180,.187,s)*smoothstep(.212,.200,s)*bk; h-=cut*.0046*G(p.z-zc,.0021)*smoothstep(.1835,.188,s)*smoothstep(.2045,.199,s)*bk+.0016*G(s-.196,.012)*G(p.z,.013)*bk; }
  { float r=length(vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)}))); h+=${f(EYE.out)}*exp(-r*r/.00018)-cut*(.0009*G(r-.0050,.0009)+.0011*G(abs(p.y-(${f(EYE.y)}))-.0062,.0012)*smoothstep(.014,.006,abs(s-${f(EYE.s)}))+.0007*G(abs(p.y-(${f(EYE.y)}))-.0105,.0014)*smoothstep(.016,.007,abs(s-${f(EYE.s)}))); } }
 float pl=pleat(c,p,n,n2); h-=cut*.0030*pl;
 h-=cut*.0016*G(p.z,.0024)*smoothstep(.605,.62,s)*smoothstep(.7,.68,s)*L+.002*G(s-.565,.006)*G(p.z,.005)*L; // slit and navel
 for(int i=0;i<8;i++){ float k=float(i), j=hash(vec2(k,9.)); h+=(.006-.0005*k)*(.7+.5*j)*G(s-(.728+.0235*k+(j-.5)*.008),.0062)*G(p.z,.009)*bk; } // knuckles down the tail stock
 { float w=settle(c,p); if(w>.01){ vec3 b=cell(m/.0066); float on=step(b.y,w), r=.30+.10*b.z; h+=on*(.0013*smoothstep(r,r*.55,b.x)-cut*.0011*smoothstep(r*.42,r*.2,b.x)); } }
 float body=smoothstep(.03,.14,s)*smoothstep(.95,.8,s); h+=body*((n.r-.5)*.0010);
 return h; }`;
const PAINT = () => `
 float d=lipd(p); vec4 ro=row(c.x,0); float hg=(ro.x-ro.y+2.*ro.z)*.8; vec2 mm=vec2(s,v*hg);
 // slate grey, clouded and mottled, darker low on the flank; skin that is peeling shows as paler islands with ragged edges. Places are measured along the skin from the spine, so nothing is drawn out into lines
 vec2 gg=vec2(s,(1.-v)*hg); vec4 b1=noi(gg*1.9+.31), b2=noi(gg*vec2(6.1,7.3)+.17), b3=noi(gg*vec2(23.,27.)+.6);
 al=mix(vec3(.032,.0315,.034),vec3(.072,.070,.073),smoothstep(.3,.7,b1.r*.6+b2.r*.4)); al*=1.+(b2.g-.5)*.34+(b3.r-.5)*.24; al=mix(al,al*1.4+.008,smoothstep(.56,.66,b2.b*.7+b3.g*.3)*smoothstep(.45,.62,b1.b)*.6); al*=mix(.78,1.,smoothstep(.3,.7,v));
 al*=.55+.45*smoothstep(.15,.9,oc);
 { vec4 q=noi(vec2(s*2.6,v*.9)), q2=noi(vec2(s*9.,v*2.7+.3)); float pl=pleat(c,p,q,q2); al*=1.-.55*pl; }
 if(s<.26){ float k0=tubs(c,p,ro.z,d,0.), k1=tubs(c,p,ro.z,d,1.); al=mix(al,al*1.5+.02,smoothstep(.0010,.0034,k0)*.6); al=mix(al,vec3(.24,.235,.23),smoothstep(.0026,.0048,k0)*smoothstep(.45,.62,b3.g*.5+b2.r*.5)*.55); al*=1.-.4*clamp((k0-k1)/.0003,0.,1.); al*=1.-.65*G(d,.0016)*smoothstep(.212,.2,s);
  float zc=.0036+(s-.186)*.42; al*=1.-.8*G(p.z-zc,.0018)*smoothstep(.1835,.188,s)*smoothstep(.2045,.199,s)*smoothstep(.8,.97,v);
  float r=length(vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)}))); al*=1.-.4*smoothstep(.011,.004,r); }
 // the knuckles of the tail stock and the crest of the back are rubbed pale
 { float kn=0.; for(int i=0;i<8;i++){ float k=float(i), j=hash(vec2(k,9.)); kn+=G(s-(.728+.0235*k+(j-.5)*.008),.0050)*step(.2,fract(j*7.1)); } kn*=G(p.z,.0065)*smoothstep(.8,.97,v); al=mix(al,vec3(.30,.295,.29),clamp(kn,0.,1.)*smoothstep(.40,.60,b3.r*.6+b2.g*.4)*.5); al=mix(al,al*1.5+.02,smoothstep(.70,.80,s)*smoothstep(.90,.97,v)*smoothstep(.5,.62,b3.b)*.5); }
 // rings where barnacles sat, and the bites of small sharks: pale, old ones faint
 { vec3 b=cell(mm/.0085+3.); float on=step(b.y,.26*smoothstep(.5,.72,n1.r)*smoothstep(.95,.6,v)), r=.2+.14*b.z, gap=smoothstep(.35,.6,noi(mm*90.+b.z*7.).r+.25*step(.66,fract(b.y*53.))), ring=smoothstep(.08,.02,abs(b.x-r))*gap+.4*smoothstep(r,r*.5,b.x)*step(.7,b.z); al=mix(al,vec3(.17,.178,.185),on*ring*(.08+.34*fract(b.y*31.))); }
 { float w=settle(c,p); if(w>.01){ vec3 b=cell(mm/.0066); float on=step(b.y,w), r=.30+.10*b.z, rays=.75+.25*sin(atan(fract(b.y*77.)-.5,b.z-.5)*3.+b.x*40.); al=mix(al,al*1.5+.03,on*smoothstep(r+.3,r,b.x)*.6); al=mix(al,vec3(.40,.37,.31)*(.7+.5*b.z)*rays,on*smoothstep(r,r*.8,b.x)); al=mix(al,vec3(.30,.13,.09),on*smoothstep(r*.42,r*.3,b.x)); al=mix(al,vec3(.05,.03,.03),on*smoothstep(r*.2,r*.1,b.x)); } }
 // how much of the underside is white differs from whale to whale: kept as a height that each animal cuts at its own level
 { float lay=.17+.05*sin(s*23.+1.)+.03*sin(s*61.), pot=(lay-v)*3.2+.55*(sin(s*9.+1.3)*sin(v*17.+s*4.)+.6*sin(s*21.+v*11.)*cos(v*29.-s*3.))+(n2.r-.5)*1.1+(noi(vec2(s*11.+v*3.,v*5.-s*6.)).r-.5)*.8+(n3.r-.5)*.4+(noi(vec2(s*2.3,v*33.)).a-.5)*.5; pot-=3.*smoothstep(.26,.10,s)+3.*smoothstep(.56,.66,s)+2.*smoothstep(.2,.34,v); sheen=clamp(.5+.25*pot,0.,1.); } al*=2.; /* stored brighter, for finer steps in the dark tones */`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
const SKIN = `
 float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb*.5; float w=part<.5?1.:part<30.?vT.w:0.; occ=mix(1.,.3+.7*M.a,w); rough=.56; float sub=seaAt(vW)-vW.y, dim=mix(1.,.48,smoothstep(-.05,.3,sub)); /* white skin under water stands two fifths lower: it is stained by the green light and by what grows on it */
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb, n3=texture2D(uNoise,vec2(P.x*70.,(P.y+P.z*sd)*44.)).rgb;
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 { float th=uVar.y<.6?mix(.80,.68,uVar.y/.6):uVar.y<.9?mix(.64,.54,(uVar.y-.6)/.3):mix(.50,.42,(uVar.y-.9)/.1), girth=(P.y+P.z*sd); vec4 s1=texture2D(uNoise,vec2(P.x*5.+uVar.x,girth*34.)), s2=texture2D(uNoise,vec2(P.x*17.,girth*90.+uVar.z)), s3=texture2D(uNoise,vec2(P.x*31.+uVar.w,girth*23.)); /* the edge is frayed along the flow: streaks, then speckles */ float e=A.a+(n2.r-.5)*.05+(s1.r-.5)*.15+(s1.a-.5)*.06+(s2.r-.5)*.09+(s3.r-.5)*.08+(n3.r-.5)*.05+sd*(n2.b-.5)*.07, wh=smoothstep(th-.015,th+.02,e); wh=max(wh,smoothstep(th-.075,th-.03,e)*smoothstep(.62,.72,s3.b)*.8); wh*=1.-.75*smoothstep(th+.11,th+.03,e)*smoothstep(.6,.7,s2.b); vec3 pale=vec3(.60,.61,.59)*(.4+.6*M.a)*(.88+.24*n2.g); pale*=1.-.3*smoothstep(.45,.7,s1.b*.6+n1.r*.5)-.25*smoothstep(.6,.8,s2.a); /* clouded grey inside, and scored dark */ { float rk=rake(vec2(P.x*.7,girth)+uVar.z*3.,26.,.3,px)+.7*rake(vec2(P.x*.5,girth*1.3)+uVar.w*5.,47.,.18,px); pale*=1.-.6*clamp(rk,0.,1.); } hide=mix(hide,max(hide,pale*dim),wh*.93); }
 alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; vec3 fin=vec3(.051,.0495,.052)*(1.+(n1.r-.5)*.6+(n2.g-.5)*.4), wht=vec3(.60,.61,.59)*(.84+.3*n2.g+.2*(n1.g-.5))*dim;
  if(part<2.5){ /* flippers: white on both sides, in some a dark smear on the upper side near the body; barnacles between the knobs */
   float up=smoothstep(-.2,.2,vR.y), smear=smoothstep(.07,-.07,u+(n1.r-.5)*.4+(n2.r-.5)*.15+(texture2D(uNoise,vec2(u*2.1+uVar.z,v*1.3)).r-.5)*.7+(texture2D(uNoise,vec2(u*7.+uVar.w,v*2.6)).g-.5)*.4+(n3.r-.5)*.1-(uVar.z-.35)*.9)*up; { vec3 g2=texture2D(uNoise,vec2(u*4.+uVar.w*3.,v*.9)).rgb; wht*=mix(vec3(1.),vec3(.74,.76,.72),smoothstep(.42,.66,g2.r*.7+n2.r*.3))*(1.-.22*smoothstep(.55,.7,g2.b)); } /* clouded with grey, never one flat white */ fin=mix(wht,fin,smear); fin=mix(fin,fin*.55,smoothstep(.93,1.,v+(n2.b-.5)*.1)*.5);
   vec2 g=vec2(u*58.+n1.g*3.,v*13.+n2.r*2.)+uVar.w*9., gi=floor(g), hh=lh(gi); float bd=length(fract(g)-.3-.4*hh.yx), br=.10+.26*hh.y*hh.y, on=step(hh.x,.30*smoothstep(.16,.02,v)*smoothstep(.1,.25,u)*smoothstep(.35,.6,texture2D(uNoise,vec2(u*3.,uVar.w)).r)); fin=mix(fin,vec3(.36,.33,.28)*(.7+.6*hh.y),on*smoothstep(br,br*.75,bd)); fin=mix(fin,vec3(.05),on*smoothstep(br*.4,br*.25,bd)); bump+=on*(smoothstep(br,br*.6,bd)-.8*smoothstep(br*.4,br*.2,bd))*.0008;
   vec2 rg=vec2(u*40.,v*11.)+uVar.z*5., ri=floor(rg), rh=lh(ri); float rd=length(fract(rg)-.3-.4*rh.yx); fin=mix(fin,fin*.7,step(rh.x,.1)*smoothstep(.06,.02,abs(rd-.2-.1*rh.y))*.6); thin=.05*v; }
  else if(part<21.){ fin=mix(fin,vec3(.19,.195,.2),smoothstep(.55,.75,n2.r)*smoothstep(.5,1.,u)*.5); /* the fin on its hump: nicked and scraped pale */ }
  else { /* flukes: slate above; below white within a black rim, the black of the stock running out into both lobes in streaks. How much is white and where it breaks up is each animal's own */
   float lb=sign(P.z), under=smoothstep(.12,-.12,vR.y), tooth=texture2D(uNoise,vec2(P.z*4.3+uVar.w,.37+uVar.x)).r*.55+texture2D(uNoise,vec2(P.z*11.+uVar.z,.11)).r*.45, cutd=(.085*smoothstep(.38,.66,tooth)+.012)*smoothstep(.05,.16,u)*smoothstep(1.,.93,u); if(v>1.-cutd||u>.972||u<.02&&v>.93) discard; float ve=v+cutd; /* the rear edge, scalloped */
   vec2 q=P.xz*vec2(5.,5.)+vec2(uVar.w*13.,uVar.z*7.+lb*3.); vec3 f1=texture2D(uNoise,q*.8).rgb, f2=texture2D(uNoise,q*3.1).rgb, f3=texture2D(uNoise,q*10.7).rgb; float sr=texture2D(uNoise,vec2(P.z*7.+lb*uVar.x*5.,P.x*46.+uVar.z*3.)).r, sc=texture2D(uNoise,vec2(P.x*8.+uVar.y*5.,P.z*50.)).r; /* streaks along the span by the stock, along the flow at the edges */
   float wd=uVar.w*uVar.w, in_=(u-mix(.25,.05,smoothstep(0.,.95,v)))/.22, e=min(min(in_+(sr-.5)*1.5,(v-.035-.06*smoothstep(.5,.1,u))/.16+(sc-.5)*.5),min((.968-ve)/.09+(sc-.5)*.7,(.955-u)/.07+(f3.r-.5)*.8))+(f2.r-.5)*.5+(f3.r-.5)*.35, th=mix(.12,1.15,wd), k=e-th-(f1.r-.44)*mix(.4,5.,uVar.w), on=smoothstep(-.05,.10,k); on=max(on,smoothstep(-.7,-.2,k)*smoothstep(.60,.68,f3.b)*.8); on*=1.-.85*smoothstep(1.3,.0,k)*smoothstep(.58,.66,f3.g*.6+sr*.4);
   wht*=vec3(1.03,1.,.94)*(1.-.25*smoothstep(.42,.7,f1.b*.5+sc*.5)); fin=mix(fin,wht,clamp(on,0.,1.)*under); on=clamp(on,0.,1.)*under;
   vec2 fm=vec2(P.x,P.z)*uLen; vec2 k1=lifeRakes(fm,.8,.22,uVar.z*41.+vR.y,px*uLen), k2=lifeRakes(fm*1.+2.7,.55,.16,uVar.w*67.,px*uLen); float rk=max(k1.x*(.4+.6*k1.y),k2.x*(.3+.5*k2.y)); fin=mix(fin,mix(fin*1.5+.03,fin*.45,on),rk*.7);
   vec2 bg=vec2(P.z*150.,v*16.)+uVar.w*9., bi=floor(bg), bh=lh(bi); float bd=length(fract(bg)-.3-.4*bh.yx), bon=step(bh.x,.5*smoothstep(.07,.02,min(1.-ve,u>.86?v:1.))*smoothstep(.3,.9,u)); fin=mix(fin,vec3(.36,.33,.27)*(.7+.6*bh.y)*dim,bon*smoothstep(.33,.22,bd)*.9); /* small barnacles sit on the rear edge and the tips */ thin=.05*v; }
  alb=mix(fin,hide,w); occ*=mix(1.,.8,w*(1.-w)*4.); }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), lid=smoothstep(.34,.52,abs(e.y+.06*e.x)+.25*e.x*e.x); alb=mix(vec3(.012),vec3(.05,.028,.016),smoothstep(.2,.6,r)); alb=mix(alb,vec3(.001),smoothstep(.42,.3,length(e*vec2(.8,1.2)))); alb=mix(alb,vec3(.028,.029,.032),lid); rough=mix(.06,.34,lid); bump-=lid*.0006; }
 rough+=((n2.g-.5)*.10+(n1.g-.5)*.12+(1.-M.a)*.4*w)*step(part,30.);
 if(part<30.){ vec2 m=vec2(s,(1.-c.y)*max(length(P.yz),.02)*3.1+sd*.37)*uLen; float sp=px*uLen;
  if(part<20.){ /* a life's scratches: fine, pale, single or a few side by side, at every angle, most of them faint */ if(part>.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; vec2 k1=lifeRakes(m,1.35,.6,uVar.z*61.+sd*17.,sp), k2=lifeRakes(m+3.1,.7,.36,uVar.w*83.+sd*29.,sp), k3=lifeRakes(m*.9+7.7,.36,.14,uVar.x*47.+sd*11.,sp); float rk=max(max(k1.x*(.25+.75*k1.y*k1.y),k2.x*(.2+.7*k2.y)),k3.x*.45); alb=mix(alb,mix(alb*1.8+.09,alb*.6,smoothstep(.2,.4,alb.g)),min(rk*.8,1.)); rough+=rk*.08; }
  { /* pale flecks and dark pores, seen from close by, each in its own place */ vec2 g=m*vec2(21.,29.), i=floor(g), h=lh(i+uVar.z*40.), j=lh(i+7.7+uVar.w*40.), f=fract(g)-.25-.5*h; float tu=(h.y-.5)*2.4, cl=(1.-smoothstep(.0006,.0020,px))*w*w, fw=mix(.02,.16,smoothstep(.45,.62,n2.g)); f=vec2(cos(tu)*f.x+sin(tu)*f.y,(cos(tu)*f.y-sin(tu)*f.x)*1.8)*(2.4-1.6*j.y*j.y); float on=smoothstep(.2,.08,length(f))*cl; alb=mix(alb,alb*1.6+.02,on*step(j.x,fw)*(.25+.6*h.x)); alb*=1.-.35*on*step(1.-fw*.3,j.x); }
  N=lifeFine(N,vW,P,px,uLen,.10,900.);
  float up=smoothstep(.25,.6,N.y); rough=mix(rough,.44,.6*up*smoothstep(.42,.60,n1.g*.55+n2.b*.45)); /* satin: where it looks at the sky a broad, uneven sheen */
  float wetS=part<.5?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x):0.; rough=mix(rough,.13,wetS); alb*=1.-.28*max(wetS,uFresh*.8)*step(sub,0.); /* darker and shining only while the sheet of water still runs off */
  if(sub<0.) lifeFilm(N,vW,P,px,uLen,-sub,vec4(.8,.35,rough,.2),alb,rough); }
 `;
const MOVE = 'vT=aT; if(part==0) l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02); else if(part==22) l.y+=uTip.z*aB.z*aB.z*.7*(clamp((-position.x-.8855)/.14,0.,1.)-aB.w); /* the lobes bend as one plate: reckoned by the share of the chord the narrow tip was turned on its edge */';
// the flipper turns in its own frame: about its long axis (twist), about the line across it at the shoulder (up and down) and in its own plane (forward and back); each grows towards the tip, so the blade bows
const AX = (() => { const c = Math.cos(PEC.drop), s = Math.sin(PEC.drop), cs = Math.cos(SWEEP), ss = Math.sin(SWEEP); return { ax: [-ss, -s * cs, c * cs], nf: [0, c, s] }; })();
const FIN = `vec4 g=uG[part-1]; vec3 ax=vec3(${AX.ax.map(f)})*vec3(1.,1.,sd), nf=vec3(${AX.nf.map(f)})*vec3(1.,1.,sd), ch=cross(nf,ax)*sd; float u2=u*u, wk=smoothstep(.0,.2,u), tw=(f.y*wk+g.y*u)*sd, sw=-(f.z*wk+g.x*u2)*sd, fl=-(f.x*wk+f.w*u2)*sd; q=rod(q,ax,tw); n=rod(n,ax,tw); q=rod(q,nf,sw); n=rod(n,nf,sw); q=rod(q,ch,fl); n=rod(n,ch,fl);`;
const hinge = [...span(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

export const HUMPBACK = {
  rest: [2, 4], label: 'Humpback whale', len: [11.5, 14.5], cruise: 1.8, stride: .85, k: .55, turn: 1.4, soft: 1.6, blow: 2.8, gait: [2.2, 1.3], feather: 1.0, flat: .8, neck: 0, loll: .12, peek: 1.3, pecs: 1,
  wave: (W => s => W(s)[0])(curve([[0, .025], [.21, .015], [.3, .01], [.4, .011], [.5, .019], [.65, .04], [.75, .06], [.85, .081], [.93, .098], [1, .11]])),
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: PEC.at, hinge: PEC.hinge }, eye: EYE, wet: .3, flukes: flukes(),
  build: geometry,
  material: (shared, life) => bodyMaterial(shared, { fins: [hinge], finMove: FIN, skin: SKIN, head: 'uniform sampler2D uSkA, uSkB; uniform float uFresh;', vary: VARY + ' uniform vec4 uG[2];', move: MOVE, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, KINDOF), uG: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uFresh: { value: 0 } } }),
};
export { PEC, SWEEP, SPAN };
