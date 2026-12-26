// Long-finned pilot whale (Globicephala melas): the body, its skin and how one animal differs from the next.
// Lengths are shares of the length from the tip of the upper lip to the notch of the flukes. Proportions after measured animals (Sergeant 1962; Bloch and others 1993):
// the back climbs to its highest point at the front foot of the fin (.31), the fin stands on a base of .15 and hangs back beyond its rear foot, flipper a fifth of the length with a marked elbow, flukes .235 across.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, curve, sstep, glslCurve } from './geo.js';
import { bodyMaterial } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.006, -.006, 0, 2, 2, .5], [.0015, .0035, -.019, .009, 2, 2, .5], [.0045, .0088, -.026, .016, 2.1, 2, .5], [.007, .0118, -.029, .02, 2.1, 2, .5], [.011, .0305, -.0315, .025, 2.2, 1.95, .55], [.018, .047, -.035, .032, 2.3, 1.9, .58], [.03, .06, -.041, .041, 2.35, 1.85, .6], [.045, .068, -.048, .05, 2.35, 1.85, .6], [.06, .0725, -.054, .056, 2.3, 1.85, .6], [.1, .078, -.066, .065, 2.2, 1.9, .57], [.135, .0803, -.075, .07, 2.1, 1.95, .53], [.18, .0857, -.084, .077, 2, 2, .5], [.25, .095, -.092, .085, 2, 2, .5], [.31, .103, -.097, .0875, 2, 2, .5], [.4, .099, -.096, .083, 2, 2, .5], [.5, .087, -.087, .071, 2, 2, .5], [.6, .073, -.073, .055, 1.95, 1.95, .5], [.7, .058, -.057, .038, 1.7, 1.65, .5], [.8, .045, -.043, .023, 1.45, 1.4, .5], [.89, .032, -.03, .013, 1.35, 1.3, .5], [.93, .0245, -.0225, .0105, 1.4, 1.4, .5], [.955, .019, -.016, .0095, 1.5, 1.5, .5], [.968, .0105, -.006, .0055, 1.5, 1.5, .5], [.976, .005, .0005, .002, 1.4, 1.4, .5], [.982, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const LOFT = new Loft(BODY), AT = [-.172, -.056, 0], DROP = .72, span = sd => { const c = Math.cos(DROP), s = Math.sin(DROP); return { up: [0, -s, sd * c], place: (x, y, t) => [AT[0] + x, AT[1] - y * s + t * c, sd * (AT[2] + y * c + t * s)] }; };
const Y0 = (h => Math.hypot(h.p[1] - AT[1], h.p[2]) - .004)(LOFT.hit([AT[0] - .02, AT[1], 0], span(1).up)); /* how far out the skin lies where the flipper stands */
/** The flipper as [backwards, outwards] in its own plane: out of the body, then bent back at the elbow into a long sickle that ends in a point. */
const PEC = { le: [[0, 0], [-.006, .026], [-.018, .05], [-.039, .07], [-.07, .088], [-.104, .106], [-.137, .122], [-.159, .131]].map(([x, y]) => [x, Y0 + y]), te: [[-.058, 0], [-.058, .02], [-.064, .039], [-.079, .058], [-.103, .078], [-.128, .099], [-.15, .118], [-.1615, .13]].map(([x, y]) => [x, Y0 + y]), at: AT, drop: DROP, hinge: .2, thick: .42, R: .012 };
/** The fin: low, on a long base, leaving the back in a soft hollow, leaning so far back that its round tip hangs behind the rear foot over a deeply hollow rear edge. Each animal bends it its own way (see MOVE). */
const DORSAL = { le: [[-.306, .1015], [-.335, .113], [-.365, .1295], [-.395, .1455], [-.425, .1575], [-.455, .1645], [-.482, .164], [-.498, .156]], te: [[-.462, .0905], [-.4565, .099], [-.4555, .109], [-.4595, .12], [-.468, .131], [-.478, .1385], [-.4895, .1445], [-.499, .1515]], thick: .2, R: .007 }, EYE = { s: .118, y: -.003, r: .0031, out: -.0002 };
/** Flukes seen from above, [x, z] from the left tip over the notch to the right tip: swept, pointed, hollow behind, a deep notch. */
function flukes(span = .235, x0 = -.9) {
  const le = [], te = [], n = 40, h = span / 2, CH = curve([[0, .082], [.15, .086], [.4, .068], [.65, .048], [.85, .03], [.95, .019], [1, .008]]), TE = curve([[0, .085], [.04, .094], [.1, .0985], [.25, .096], [.5, .0915], [.75, .0925], [.92, .099], [1, .105]]);
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = Math.abs(u), back = TE(a)[0], front = back - CH(a)[0] - .034 * sstep(.16, 0, a) ** 2; le.push([x0 - front, u * h]); te.push([x0 - back, u * h]); }
  return [le, te];
}
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(150, 72, 32), n(24, 13, 7)); b.graft(LOFT, DORSAL.le, DORSAL.te, { nu: n(24, 12, 6), nv: n(10, 6, 4), thick: DORSAL.thick, R: DORSAL.R, part: 20, place: (x, y, t) => [x, y, t], blend: .12 });
  for (const sd of [1, -1]) b.graft(LOFT, PEC.le, PEC.te, { ...span(sd), nu: n(28, 14, 7), nv: n(9, 6, 4), thick: PEC.thick, R: PEC.R, bone: PEC.hinge, camber: .006, part: sd > 0 ? 1 : 2, blend: .13 });
  const [fl, ft] = flukes(); b.fin(fl, ft, { nu: n(48, 24, 12), nv: n(8, 5, 3), thick: u => .1 * (1 + 2.2 * Math.exp(-Math.abs(u - .5) * 12)), part: 22, both: true, flip: true, place: (x, z, t) => [x, t + .003, z] });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * EYE.out, EYE.y + h.n[1] * EYE.out, sd * (h.p[2] + h.n[2] * EYE.out - EYE.r * .2), EYE.r, sd, { part: 40, bulge: .25, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(16, 10, 6), nr: n(5, 3, 2) });
  return b.geometry();
}

// ---- the skin: relief and paint worked out once into two pictures of one flank ----
const FORM = () => `
${glslCurve('ymo', [[0, -.0155], [.02, -.0165], [.05, -.0155], [.075, -.0125], [.091, -.0085], [.1, -.0072]])}
// way above the line of the mouth, across it
float lipd(vec3 p){ float e=.003, k=(ymo(p.x+e)-ymo(p.x-e))/(2.*e); return (p.y-ymo(p.x))/sqrt(1.+k*k); }
// the blowhole: one crescent across the top of the head, its horns pointing forward
float blow(vec3 p){ vec2 q=vec2(p.x-.101,p.z); return G(length(q)-.006,.0010)*smoothstep(.002,.0045,q.x); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 vec4 n=noi(vec2(s*2.6,v*.9)), n2=noi(vec2(s*9.,v*2.7+.3)), n3=noi(vec2(s*30.,v*9.));
 if(s<.2){ float d=lipd(p), in_=smoothstep(.097,.089,s), fr=smoothstep(.075,.02,s);
  h+=in_*(.0020*G(d-.012,.009)*mix(.3,1.,fr)-.0010*G(d-.014-s*.7,.004)*smoothstep(.026,.008,s)-cut*.0011*G(d,.0008)+.0004*G(d+.0045,.0040)*mix(.3,1.,fr)); // the thick blunt upper lip, over it a shallow crease that climbs backwards from the tip and is soon gone, the mouth, the lower lip
  h-=cut*.0008*G(length(vec2(s-.091,p.y+.0085)),.0025);                                               // corner of the mouth
  h+=.0012*G(s-.116,.006)*G(p.z,.012)*bk-.0011*G(s-.104,.012)*G(p.z,.017)*bk-cut*.0030*blow(p)*bk; // the blowhole in its shallow dish, a low rim behind
  { float r=length(vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.25)); h+=-.0007*G(r,.0075)+cut*.0005*G(r-.0058,.0012)*smoothstep(-.002,.003,p.y-(${f(EYE.y)})); } /* a fold over the eye */ }
 h+=.0012*G(s-.215,.03)*G(v-.42,.12);                                                                // shoulder over the flipper
 h+=.0011*G(v-.86,.05)*smoothstep(.15,.24,s)*smoothstep(.72,.5,s)-.0006*G(v-.72,.035)*smoothstep(.2,.3,s)*smoothstep(.75,.55,s); // the long back muscle each side of the spine, a shallow furrow under it
 h-=.0020*smoothstep(.62,.8,s)*smoothstep(.97,.9,s)*G(v-.5,.17);                                     // the stock: hollow flanks between the keels
 h-=cut*.0018*G(p.z,.0021)*smoothstep(.6,.612,s)*smoothstep(.674,.662,s)*L+.0013*G(s-.52,.004)*G(p.z,.004)*L; // slit and navel
 float body=smoothstep(.03,.14,s)*smoothstep(.95,.8,s); h+=body*(n.r-.5)*.0010;
 return h; }
${glslCurve('anw', [[.07, 0], [.1, .024], [.13, .04], [.165, .044], [.21, .03], [.27, .016], [.4, .01], [.5, .013], [.55, .02], [.62, .016], [.68, 0]])}`;
const PAINT = () => `
 float d=lipd(p), bk=smoothstep(.8,.97,v), L=low(c);
 // black with brown and slate in it, clouded
 al=mix(vec3(.023,.024,.026),vec3(.037,.039,.043),smoothstep(.25,.75,n1.r)+(n2.g-.5)*.3); al*=1.+(n3.r-.5)*.08; al*=.6+.4*smoothstep(.15,.9,oc);
 if(s<.2){ al*=1.-.7*G(d,.0013)*smoothstep(.097,.089,s); al=mix(al,al*1.3+.004,.5*G(d-.004,.003)*smoothstep(.06,.0,s)); al*=1.-.9*blow(p)*bk; float r=length(vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)}))); al*=1.-.55*smoothstep(.015,.003,r); }
 // the pale marks, as one number that each animal reads in its own way: anchor on throat and chest with its stripe to the slit, saddle behind the fin, streak behind the eye
 { float wob=(n1.g-.5)*.006, an=max(smoothstep(-.016,.016,anw(s)-p.z+wob)*smoothstep(.128,.15,s),smoothstep(-.003,.004,.026-length(vec2((s-.14)*.85,p.z-.021))+wob*.3))*L*(1.-smoothstep(.012,.002,p.z)*smoothstep(.146,.124,s)), lev=mix(mix(.6,.8,G(s-.56,.05)),1.,smoothstep(.3,.2,s));
  float sad=G(s-.545+(1.-v)*.16,.062)*smoothstep(.58,.84,v)*(.7+.9*(n1.g-.5)), yy=p.y-(s-.128)*.52-.004, st=G(yy,.009+.06*(s-.128))*smoothstep(.124,.142,s)*smoothstep(.235,.18,s)*smoothstep(.42,.5,v);
  al*=12.; /* stored twelve times too bright: so dark a hide would show the steps of the picture's 256 levels */ sheen=clamp(max(an*lev*(1.-.4*G(p.z,.003)),max(.62*sad,.6*st)),0.,1.); }`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: x how much of a grown male (0 female or young, 1 old male), y age (0 calf, 1 old), z and w numbers of its own
const SKIN = `
 float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb/14.; float w=part<.5?1.:part<30.?vT.w:0.; occ=mix(1.,.3+.7*M.a,w); rough=.6;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=texture2D(uNoise,vec2(s*2.9+uVar.y*7.,c.y*1.9+sd*.23+uVar.z));
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 rough=mix(rough,.4,.75*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.47,.62,n1.g*.6+n4.r*.4)); /* wet: where the skin looks up at the sky it carries the sky as a narrow, torn sheen; the rest stays dull */
 /* just out of the water a sheet still lies on top: a sharp, bright mirror of the sky, torn into a few tongues, gone in a second or two */ float wetS=part<.5?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x):0.; rough=mix(rough,.13,wetS);
 /* every animal its own black: blue-black to a sun-browned black, the young greyer, in uneven clouds */ vec3 tone=mix(mix(vec3(1.,1.02,1.07),vec3(.92,1.,1.16),smoothstep(.12,.02,uVar.x)),vec3(1.1,1.03,.99),smoothstep(.7,.85,uVar.x))*(1.+(n2.r-.5)*.2)*mix(1.4,1.,smoothstep(.0,.5,uWho.y))*mix(1.1,.78,uWho.x)*(1.+(n1.r-.5)*.5+(n4.r-.5)*.3);
 vec3 fin=vec3(.024,.0245,.026)*tone; hide*=tone;
 { /* the pale marks: how far each shows differs from animal to animal; their edges are soft and clouded */ float ven=smoothstep(.46,.36,c.y), aft=smoothstep(.38,.44,s)*(1.-ven), k=mix(mix(step(.5,uVar.z)*.7,smoothstep(.3,.8,uVar.y)*mix(.3,.8,uWho.y),aft),.7+.3*uVar.w,ven), e=A.a+(n1.g-.5)*.1*(1.-ven); vec3 pale=mix(hide*2.+.012,vec3(.30,.30,.295)*(.85+.3*n1.g),ven); hide=mix(hide,pale,smoothstep(.1,.75,e)*k*w); }
 alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; /* fins: worn pale along the rear edge, the dorsal fin nicked there, more with age */ fin=mix(fin,fin*1.5+.006,smoothstep(.9,1.,v+(n2.b-.5)*.1)*.5);
  if(part>19.5&&part<20.5){ for(int i=0;i<3;i++){ vec2 hn=lh(vec2(float(i)*7.3+uWho.w*91.,uWho.z*57.)); float dp=(.015+.05*hn.y*hn.y)*step(float(i)+.5,uWho.y*4.*step(.6,fract(uWho.w*7.))), wd=.015+.03*hn.x, t=clamp(1.-abs(u-(.25+.6*hn.x))/wd,0.,1.); if(v>1.-dp*t*t*(3.-2.*t)) discard; } }
  alb=mix(fin,hide,w); thin=.04*v*(1.-w); occ*=mix(1.,.6,w*(1.-w)*4.); rough=mix(rough,.9,w*(1.-w)*4.); /* the hollow at a fin's foot is dull and a little shaded: no bright line along it */ }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), lid=smoothstep(.2,.42,abs(e.y+.05*e.x+.22)+.3*e.x*e.x); alb=mix(vec3(.004),vec3(.014,.011,.009),smoothstep(.3,.7,r)); alb=mix(alb,fin*.7,lid); rough=mix(.2,.45,lid); }
 if(part<30.){ /* skin that is peeling: paler, duller islands with ragged edges */ float sl=smoothstep(.5,.8,n4.g*.75+n1.g*.25)*smoothstep(.35,.7,n4.b+uWho.z*.3); alb=mix(alb,alb*1.22+.003,sl*.6); rough+=sl*.06+(n2.g-.5)*.05+(n4.r-.5)*.16+(n1.b-.5)*.1;
  /* scars: tooth rakes of its own kind and scratches, pale grey, a few; the old males carry most */ vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float few=mix(.0,.1,uWho.y*(.4+.6*uWho.x)), sp=px*uLen; vec2 k1=lifeRakes(m,.42,few,uVar.z*61.+sd*17.,sp), k2=lifeRakes(m+3.1,.3,few,uVar.w*83.+sd*29.,sp); float rk=max(k1.x*(.35+.65*k1.y),k2.x*(.25+.6*k2.y)); alb=mix(alb,alb*1.8+.008,rk*.8); rough+=rk*.06;
  { /* small things seen from close by: pale flecks drawn out along the body, dark pores; each in its own place, no pattern */ vec2 g=m*vec2(38.,62.), i=floor(g), h=lh(i+uVar.z*40.), j=lh(i+7.7+uVar.w*40.), f=fract(g)-.25-.5*h; float tu=(h.y-.5)*1.4, cl=(1.-smoothstep(.0006,.0022,px))*w*w /* on the body only: on a fin's own chart they fell into a row */, gr=smoothstep(.45,.6,n2.g), few=mix(.02,.13,gr); f=vec2(cos(tu)*f.x+sin(tu)*f.y,(cos(tu)*f.y-sin(tu)*f.x)*1.5)*(2.2-1.5*j.y*j.y); float r=length(f), on=smoothstep(.2,.08,r)*cl; alb=mix(alb,alb*1.7+.007,on*step(j.x,few)*(.25+.5*h.x)); alb*=1.-.4*on*step(1.-few*.3,j.x); rough+=on*step(j.x,few)*.1; /* turned each its own way, of unequal size, gathered in places */ }
  float dry=seaAt(vW)-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,.25),alb,rough); /* the skin is smooth as wet rubber, without grain; a film of water lies over it */ }
 `;
// who it is shows in the shape: an old male's melon is fuller and stands further forward, a calf's is small behind its lip; the fin is more upright or more hooked, broader or narrower, higher or lower from animal to animal (not by sex), a calf's lower
const MOVE = 'vT=aT; if(part==0){ float m=exp(-pow((aB.x-.04)/.035,2.))*smoothstep(-.004,.02,position.y); l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02+m*(.008*uWho.x-.003*(1.-smoothstep(0.,.5,uWho.y)))); } else if(part==20){ float k=uWho.z*2.-1., u=aB.z; l.x+=(.028*k*u*u+(-.4-position.x)*.12*(uWho.w-.5)*smoothstep(0.,.4,u)); l.y+=(position.y-.097)*(.16*(fract(uWho.w*5.)-.5)-.12*(1.-smoothstep(0.,.5,uWho.y))); }';
const hinge = [...span(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

export const PILOT = {
  idle: .5, fmin: .3, rest: [1.5, 3], row: .34, nod: .2, sway: .14, label: 'Long-finned pilot whale', len: [4.2, 6], cruise: 1.7, stride: .72, k: .7, turn: 1, soft: .55, blow: 1.25, gait: [3, 1.2], feather: .3, neck: .1, loll: .1, peek: .4, pecs: .8,
  wave: ((h, t, m) => { const x = Math.sqrt(h - m) + Math.sqrt(t - m), c = x * x, b = 2 * x * Math.sqrt(h - m); return s => h - b * s + c * s * s; })(.024, .104, .007),
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: PEC.at, hinge: PEC.hinge }, eye: EYE, wet: .2, flukes: flukes(),
  build: geometry,
  material: (shared, life) => bodyMaterial(shared, { fins: [hinge], skin: SKIN, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh;', vary: VARY + ' uniform vec4 uWho;', move: MOVE, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, KINDOF), uWho: { value: new THREE.Vector4(.5, .7, .5, .5) }, uFresh: { value: 0 } } }),
  /** Who this one is, from its length and its number: the long ones are males, the short ones young. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(sstep(4.75, 5.7, L + (h(1) - .5) * .5), sstep(2.4, 5.6, L + (h(2) - .5) * .8), h(3), h(4)); },
};
