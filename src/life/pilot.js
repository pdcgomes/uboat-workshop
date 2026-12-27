// Long-finned pilot whale (Globicephala melas): the body, its skin and how one animal differs from the next.
// Lengths are shares of the length from the tip of the upper lip to the notch of the flukes. Proportions after measured animals (Sergeant 1962; Bloch and others 1993):
// the back climbs to its highest point at the front foot of the fin (.31), the fin stands on a base of .15 and hangs back beyond its rear foot, flipper a fifth of the length with a marked elbow, flukes .235 across.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, curve, sstep, glslCurve } from './geo.js';
import { bodyMaterial, plateOf } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.006, -.006, 0, 2, 2, .5], [.0015, .0015, -.0152, .0095, 2, 1.6, .55], [.0045, .0060, -.0226, .0164, 2.1, 1.68, .58], [.0075, .0100, -.0268, .0206, 2.1, 1.64, .6], [.0105, .0148, -.0298, .0236, 2.1, 1.63, .565], [.0145, .0230, -.0324, .0271, 2.1, 1.61, .505], [.0205, .0384, -.0360, .0310, 2.15, 1.6, .47], [.031, .0566, -.0415, .0372, 2.2, 1.65, .485], [.045, .0674, -.048, .0445, 2.3, 1.72, .53], [.06, .0725, -.054, .0518, 2.3, 1.78, .57], [.1, .078, -.066, .065, 2.2, 1.9, .57], [.135, .0803, -.075, .07, 2.1, 1.95, .53], [.18, .0857, -.084, .077, 2, 2, .5], [.25, .095, -.092, .085, 2, 2, .5], [.31, .103, -.097, .0875, 2, 2, .5], [.4, .099, -.096, .083, 2, 2, .5], [.5, .087, -.087, .071, 2, 2, .5], [.6, .073, -.073, .055, 1.95, 1.95, .5], [.7, .058, -.057, .038, 1.7, 1.65, .5], [.8, .045, -.043, .023, 1.45, 1.4, .5], [.85, .0376, -.0353, .0168, 1.37, 1.33, .5], [.89, .0312, -.0288, .0122, 1.33, 1.3, .5], [.91, .0275, -.0247, .0104, 1.35, 1.34, .5], [.93, .0229, -.0198, .0088, 1.4, 1.4, .5], [.95, .0172, -.0138, .007, 1.45, 1.45, .5], [.97, .0104, -.0062, .0045, 1.5, 1.5, .5], [.985, .0044, .0014, .002, 1.5, 1.5, .5], [.992, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const LOFT = new Loft(BODY), AT = [-.172, -.036, 0], DROP = .55, span = sd => { const c = Math.cos(DROP), s = Math.sin(DROP); return { up: [0, -s, sd * c], place: (x, y, t) => [AT[0] + x, AT[1] - y * s + t * c, sd * (AT[2] + y * c + t * s)] }; };
const Y0 = (h => Math.hypot(h.p[1] - AT[1], h.p[2]) - .004)(LOFT.hit([AT[0] - .02, AT[1], 0], span(1).up)); /* how far out the skin lies where the flipper stands */
/** The flipper as [backwards, outwards] in its own plane: out of the body, then bent back at the elbow into a long sickle that ends in a point. */
const PEC = { le: [[0, 0], [-.006, .026], [-.018, .05], [-.039, .07], [-.073, .090], [-.113, .110], [-.152, .128], [-.179, .138]].map(([x, y]) => [x, Y0 + y]), te: [[-.058, 0], [-.058, .02], [-.064, .039], [-.079, .058], [-.107, .080], [-.138, .103], [-.167, .124], [-.1815, .137]].map(([x, y]) => [x, Y0 + y]), at: AT, drop: DROP, hinge: .2, thick: .42, R: .012 };
/** The fin: low, on a long base, leaving the back in a soft hollow, leaning so far back that its round tip hangs behind the rear foot over a deeply hollow rear edge. Each animal bends it its own way (see MOVE). */
const DORSAL = { le: [[-.306, .1015], [-.335, .113], [-.365, .1295], [-.395, .1455], [-.425, .1575], [-.456, .1645], [-.486, .1635], [-.507, .1545]], te: [[-.462, .0905], [-.4565, .099], [-.4555, .109], [-.4595, .12], [-.468, .131], [-.479, .138], [-.494, .1432], [-.5075, .1505]], thick: .2, R: .010 }, EYE = { s: .118, y: -.003, r: .0040, out: .00002 };
/** Flukes seen from above: s of the front and the rear edge at a share a of the half span; swept, pointed, hollow behind, a deep notch. The front edge is drawn straight on into the stock, geo.js rounds the corner between them. */
const JOIN = .862, HALF = .1175, FRONT = (c => a => .9 + c(a)[0])(curve([[0, .0025], [.15, .0115], [.4, .025], [.65, .044], [.85, .0655], [.95, .081], [.985, .0915], [1, .101]])), REAR = (c => a => .9 + c(a)[0])(curve([[0, .085], [.04, .094], [.1, .0985], [.25, .096], [.5, .0915], [.75, .0925], [.92, .099], [.97, .1018], [1, .101]]));
const flukes = () => { const o = [[], []]; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, a = Math.abs(u); o[0].push([-FRONT(a), u * HALF]); o[1].push([-REAR(a), u * HALF]); } return o; };
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(138, 66, 30), n(24, 13, 7), 0, LOFT.u(JOIN)); b.graft(LOFT, DORSAL.le, DORSAL.te, { nu: n(24, 12, 6), nv: n(10, 6, 4), thick: DORSAL.thick, R: DORSAL.R, part: 20, place: (x, y, t) => [x, y, t], blend: .22 });
  for (const sd of [1, -1]) b.graft(LOFT, PEC.le, PEC.te, { ...span(sd), nu: n(28, 14, 7), nv: n(9, 6, 4), thick: PEC.thick, R: PEC.R, bone: PEC.hinge, camber: .006, part: sd > 0 ? 1 : 2, blend: .13 });
  b.tail(LOFT, { s0: JOIN, ends: b.ends, h: HALF, front: FRONT, rear: REAR, web: .02, thick: a => .1 * (1 + 1.2 * Math.exp(-a * 6)), lift: () => .003, rings: n(27, 14, 9), split: n(8, 6, 99), seal: q === 2 });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]); for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * EYE.out, EYE.y + h.n[1] * EYE.out, sd * (h.p[2] + h.n[2] * EYE.out - EYE.r * .06), EYE.r, sd, { part: 40, bulge: .1, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(16, 10, 6), nr: n(5, 3, 2) });
  return b.geometry();
}

// ---- the skin: relief and paint worked out once into two pictures of one flank ----
const FORM = () => `
${glslCurve('ymo', (c => Array.from({ length: 21 }, (_, i) => [.1 * i / 20, c(.1 * i / 20)[0]]))(curve([[0, -.0160], [.010, -.0163], [.022, -.0165], [.05, -.0157], [.075, -.0125], [.091, -.0085], [.1, -.0072]])))}
// way above the line of the mouth, across it
float lipd(vec3 p){ float e=.003, k=(ymo(p.x+e)-ymo(p.x-e))/(2.*e); return (p.y-ymo(p.x))/sqrt(1.+k*k); }
// the blowhole: one crescent across the top of the head, its horns pointing forward
float blow(vec3 p){ vec2 q=vec2(p.x-.101,p.z); return G(length(q)-.006,.0010)*smoothstep(.002,.0045,q.x); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 vec4 n=noi(vec2(s*2.6,v*.9)), n2=noi(vec2(s*9.,v*2.7+.3)), n3=noi(vec2(s*30.,v*9.));
 if(s<.2){ float d=lipd(p), in_=smoothstep(.097,.089,s), fr=smoothstep(.075,.02,s);
  h+=in_*(.0020*G(d-.0115,.0085)*mix(.25,1.,fr)-.0006*G(p.y-.0100-s*.30,.0055)*smoothstep(.050,.012,s)*smoothstep(.034,.006,abs(p.z))-cut*.0011*G(d,.0008)+.0004*G(d+.0045,.0040)*mix(.3,1.,fr)); // the thick blunt upper lip, foremost above the mouth line; over it a soft shallow crease, gone at .03, where the lip melts into the melon; the mouth, the lower lip
  h-=cut*.0008*G(length(vec2(s-.091,p.y+.0085)),.0025);                                               // corner of the mouth
  h+=.0012*G(s-.116,.006)*G(p.z,.012)*bk-.0011*G(s-.104,.012)*G(p.z,.017)*bk-cut*.0030*blow(p)*bk; // the blowhole in its shallow dish, a low rim behind
  { float r=length(vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.25)); vec2 e=vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)})); h+=.0003*G(r,.014)+cut*(.0004*G(e.y-.0034+e.x*e.x*46.,.0010)-.0003*G(e.y-.0050+e.x*e.x*40.,.0009))*smoothstep(.0075,.003,abs(e.x)); } /* a fold over the eye */ }
 h+=.0012*G(s-.215,.03)*G(v-.42,.12);                                                                // shoulder over the flipper
 h+=.0011*G(v-.86,.05)*smoothstep(.15,.24,s)*smoothstep(.72,.5,s)-.0006*G(v-.72,.035)*smoothstep(.2,.3,s)*smoothstep(.75,.55,s); // the long back muscle each side of the spine, a shallow furrow under it
 h-=.0020*smoothstep(.62,.8,s)*smoothstep(.97,.9,s)*G(v-.5,.17);                                     // the stock: hollow flanks between the keels
 h-=cut*.0018*G(p.z,.0021)*smoothstep(.6,.612,s)*smoothstep(.674,.662,s)*L+.0013*G(s-.52,.004)*G(p.z,.004)*L; // slit and navel
 float body=smoothstep(.03,.14,s)*smoothstep(.95,.8,s); h+=body*(n.r-.5)*.0010;
 return h; }
${glslCurve('anw', [[.06, 0], [.08, .028], [.10, .0385], [.125, .038], [.15, .029], [.18, .0185], [.22, .0125], [.28, .0105], [.4, .01], [.5, .013], [.55, .02], [.62, .016], [.68, 0]])}`;
const PAINT = () => `
 float d=lipd(p), bk=smoothstep(.8,.97,v), L=low(c);
 // black with brown and slate in it, clouded
 al=mix(vec3(.0238,.0231,.0227),vec3(.0384,.0370,.0360),smoothstep(.25,.75,n1.r)+(n2.g-.5)*.3); al*=1.+(n3.r-.5)*.08; al=mix(vec3(.0300,.0291,.0284),al,smoothstep(.004,.034,s)); /* at the tip the chart runs together: its clouds would stand as rays */ al*=.6+.4*smoothstep(.15,.9,oc);
 if(s<.2){ al*=1.-.7*G(d,.0013)*smoothstep(.097,.089,s); al=mix(al,vec3(.080,.075,.067),.30*G(d-.0012,.0022)*smoothstep(.030,.004,s)*(.5+mix(.5,n2.r,smoothstep(.004,.02,s)))); /* the edge of the lip a little worn */ al=mix(al,al*1.6+.008,.55*G(d+.0032,.0022)*smoothstep(.092,.07,s)*(.6+.8*n2.r)); al*=1.-.9*blow(p)*bk; float r=length(vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)}))); vec2 e=vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.25); float q=length(e)+(n2.g-.5)*.002; q=length(e*vec2(.62,1.))+(n2.g-.5)*.004+(n1.g-.5)*.003; al*=1.-.6*smoothstep(.011,.0025,q); } /* the eye lies in a dark, soft-edged hollow with a faint paler rim: from a little way off that is all one sees of it (head_side_1) */
 // the pale marks, as one number that each animal reads in its own way: anchor on throat and chest with its stripe to the slit, saddle behind the fin, streak behind the eye
 { float wob=(n1.g-.5)*.006, ew=mix(.010,.034,smoothstep(.115,.2,s)), an=max(smoothstep(-ew,ew,anw(s)-p.z+wob)*smoothstep(.088,.108,s),smoothstep(-.0035,.0045,.0240-length(vec2((s-.0985)*.85,p.z-.0190))+wob*.4))*L*(1.-smoothstep(.0015,-.0015,p.z-.0062*clamp((.0855-s)/.018,0.,1.)-(n2.r-.5)*.001)), lev=mix(mix(.6,.8,G(s-.56,.05)),1.,smoothstep(.3,.2,s));
  float sad=G(s-.545+(1.-v)*.16,.062)*smoothstep(.58,.84,v)*(.7+.9*(n1.g-.5)), yy=p.y-(s-.128)*.52-.004, st=G(yy,.009+.06*(s-.128))*smoothstep(.124,.142,s)*smoothstep(.235,.18,s)*smoothstep(.42,.5,v);
  al*=12.; /* stored twelve times too bright: so dark a hide would show the steps of the picture's 256 levels */ sheen=clamp(max(an*lev*(1.-.2*G(p.z,.003)*smoothstep(.27,.33,s)),max(.62*sad,.38*st)),0.,1.); }`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: x how much of a grown male (0 female or young, 1 old male), y age (0 calf, 1 old), z and w numbers of its own
const SKIN = `
 float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb/14.; float w=part<.5?1.:part<30.?vT.w:0., tl=step(21.5,part)*step(part,22.5), sk=part<.5?1.:tl*w /* 1 on the body, fading out over the root of the flukes, which are one skin with it */, mid=mix(1.,smoothstep(.0,.35,abs(2.*w-1.)),tl); occ=mix(1.,.3+.7*M.a,w); rough=.6;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=mix(texture2D(uNoise,P.xz*3.1+uVar.yz),texture2D(uNoise,vec2(s*2.9+uVar.y*7.,c.y*1.9+sd*.23+uVar.z)),part>20.5||(part>.5&&part<2.5)?w:1.);
 if(sk>0.){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x)*sk; vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 rough=mix(rough,.4,.75*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.47,.62,mix(n1.g*.6+n4.r*.4,.55,tl*smoothstep(1.,.8,w)))); /* wet: where the skin looks up at the sky it carries the sky as a narrow, torn sheen; the rest stays dull */
 /* just out of the water a sheet still lies on top: a sharp, bright mirror of the sky, torn into a few tongues, gone in a second or two */ float wetS=sk>.01?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 /* every animal its own black: brown-black, some blue-black, some sun-browned, the young greyer, in uneven clouds */ vec3 tone=mix(mix(vec3(1.),vec3(.93,1.,1.12),smoothstep(.12,.02,uVar.x)),vec3(1.1,1.03,.99),smoothstep(.7,.85,uVar.x))*(1.+(n2.r-.5)*.2)*mix(1.4,1.,smoothstep(.0,.5,uWho.y))*mix(1.1,.78,uWho.x)*(1.+(n1.r-.5)*.5+(n4.r-.5)*.3);
 vec3 fin=vec3(.0232,.0224,.0219)*tone; hide*=tone;
 { /* the pale marks: how far each shows differs from animal to animal; their edges are soft and clouded */ float ven=smoothstep(.46,.36,c.y), aft=smoothstep(.38,.44,s)*(1.-ven), k=mix(mix(step(.5,uVar.z)*.7,smoothstep(.3,.8,uVar.y)*mix(.3,.8,uWho.y),aft),.7+.3*uVar.w,ven), e=A.a+(n1.g-.5)*.1*(1.-ven); vec3 pale=mix(hide*2.+.012,vec3(.235,.236,.232)*(.85+.3*n1.g)*mix(1.,.6,smoothstep(.2,.5,s)),ven); hide=mix(hide,pale,smoothstep(.1,.75,e)*k*w); }
 alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; /* fins: worn pale along the rear edge, the dorsal fin nicked there, more with age */ fin=mix(fin,fin*1.35+.003,smoothstep(.86,1.,v)*.4);
  if(part>19.5&&part<20.5){ for(int i=0;i<2;i++){ vec2 hn=lh(vec2(float(i)*7.3+uWho.w*91.,uWho.z*57.)); float dp=(.015+.022*hn.y)*step(float(i)+.5,uWho.y*2.4*step(.72,fract(uWho.w*7.))), wd=.03+.03*hn.x, t=clamp(1.-abs(u-(.25+.6*hn.x))/wd,0.,1.); if(v>1.-dp*t*t*(3.-2.*t)) discard; } }
  alb=mix(fin,hide,w); thin=.04*v*(1.-w); gPlate=part>19.5&&part<20.5?1.-w:0.; { float ho=w*(1.-w)*4.*(1.-tl); occ*=mix(1.,.85,ho); rough=mix(rough,.75,ho); } /* the hollow at a fin's foot is dull and a little shaded: no bright line along it */ }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), lid=smoothstep(-.05,.06,abs(e.y+.10*e.x)-.33*(1.-1.25*e.x*e.x)); alb=mix(vec3(.004),vec3(.007,.006,.005),smoothstep(.3,.7,r)); alb=mix(alb,fin*mix(.5,.42,smoothstep(.55,1.,r)),lid); rough=mix(.2,.62,lid); }
 if(part<30.){ /* skin that is peeling: paler, duller islands with ragged edges */ float sl=smoothstep(.5,.8,n4.g*.75+n1.g*.25)*smoothstep(.35,.7,n4.b+uWho.z*.3); alb=mix(alb,alb*1.22+.003,sl*.6); rough+=sl*.06+(n2.g-.5)*.05+(n4.r-.5)*.16+(n1.b-.5)*.1;
  /* scars: tooth rakes of its own kind and scratches, pale grey, a few; the old males carry most */ vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5&&tl*w<.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float few=mix(.16,.42,uWho.y*(.4+.6*uWho.x)), sp=px*uLen; vec2 k1=lifeRakes(m,.42,few,uVar.z*61.+sd*17.,sp), k2=lifeRakes(m+3.1,.3,few,uVar.w*83.+sd*29.,sp), k3=lifeRakes(m*1.3+5.7,.17,few*.8,uVar.x*47.+sd*11.,sp); float rk=max(max(k1.x*(.35+.65*k1.y),k2.x*(.25+.6*k2.y)),k3.x*.4*k3.y)*mid; alb=mix(alb,alb*1.7+.007,rk*.75); rough+=rk*.08;
  { /* round spots of 1 to 3 cm, paler or darker, a few, none on the brow; the satin uneven in broad clouds */ vec2 g=m/.11, i=floor(g), h=lh(i+uVar.w*29.+sd*7.), j=lh(i+4.4+uVar.z*13.); float rr=mix(.006,.016,j.x), dd=length((fract(g)-.5-(h-.5)*.7)*.11)+(n2.b-.5)*.004, on=step(h.x,.21*smoothstep(.25,.55,n4.g*.6+n1.r*.4))*smoothstep(.13,.18,s)*smoothstep(rr,rr*.45,dd)*smoothstep(.02,.006,sp)*mid*step(part,.5); alb*=1.+on*(j.y>.4?.18+.30*j.y:-.30); rough+=.08*on; rough+=(texture2D(uNoise,m*vec2(.21,.33)+uVar.yz*5.).r-.5)*.3*w; }
  { /* small things seen from close by: pale flecks drawn out along the body; each in its own place, no pattern */ vec2 g=m*vec2(38.,62.), i=floor(g), h=lh(i+uVar.z*40.), j=lh(i+7.7+uVar.w*40.), f=fract(g)-.25-.5*h; float tu=(h.y-.5)*1.4, cl=(1.-smoothstep(.0006,.0022,px))*w*w*mid /* on the body only: on a fin's own chart they fell into a row */, gr=smoothstep(.45,.6,n2.g), few=mix(.003,.045,gr); f=vec2(cos(tu)*f.x+sin(tu)*f.y,(cos(tu)*f.y-sin(tu)*f.x)*1.5)*(2.2-1.5*j.y*j.y); float r=length(f), on=smoothstep(.2,.08,r)*cl; alb=mix(alb,alb*1.7+.007,on*step(j.x,few)*(.25+.5*h.x)); rough+=on*step(j.x,few)*.1; /* turned each its own way, of unequal size, gathered in places */ }
  float dry=seaAt(vW)-vW.y; if(part<30.) alb=mix(alb,alb*mix(.74,1.55,max(w,step(2.5,part)))+.004,smoothstep(0.,.4,dry))*(1.+.9*smoothstep(0.,.4,dry)*smoothstep(.25,-.5,N.y)); /* under water the light all round lifts the black, most of all from below: measured on whole_side_1 */ if(part<30.){ vec4 qa=normalize(vQ); vec3 ax=vec3(1.,0.,0.)+2.*cross(qa.xyz,cross(qa.xyz,vec3(1.,0.,0.))+qa.w*vec3(1.,0.,0.)); occ*=1.-.50*smoothstep(.25,.95,1.-max(dot(N,V),0.))*smoothstep(.70,.96,abs(dot(V,ax)))*smoothstep(.01,.05,s); } /* seen from ahead the flanks stood round the face as a pale ring */ if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,.25),alb,rough); /* the skin is smooth as wet rubber, without grain; a film of water lies over it */ }
 `;
// who it is shows in the shape: an old male's melon is fuller and stands further forward, a calf's is small behind its lip; the fin is more upright or more hooked, broader or narrower, higher or lower from animal to animal (not by sex), a calf's lower
const MOVE = 'vT=aT; if(part==22) l+=normal*(textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w; if(part==0){ float m=exp(-pow((aB.x-.04)/.035,2.))*smoothstep(-.004,.02,position.y); l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02+m*(.008*uWho.x-.003*(1.-smoothstep(0.,.5,uWho.y)))); } else if(part==20){ float k=uWho.z*2.-1., u=aB.z; l.x+=(.028*k*u*u+(-.4-position.x)*.12*(uWho.w-.5)*smoothstep(0.,.4,u)); l.y+=(position.y-.097)*(.16*(fract(uWho.w*5.)-.5)-.12*(1.-smoothstep(0.,.5,uWho.y))); }';
const hinge = [...span(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

export const PILOT = {
  idle: .5, fmin: .3, rest: [1.5, 3], row: .34, nod: .2, sway: .14, label: 'Long-finned pilot whale', len: [4.2, 6], cruise: 1.7, stride: .72, k: .7, turn: 1, soft: .55, blow: 1.25, gait: [3, 1.2], feather: .3, neck: .1, loll: .1, peek: .4, pecs: .8,
  wave: ((h, t, m) => { const x = Math.sqrt(h - m) + Math.sqrt(t - m), c = x * x, b = 2 * x * Math.sqrt(h - m); return s => h - b * s + c * s * s; })(.024, .104, .007),
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: PEC.at, hinge: PEC.hinge }, eye: EYE, wet: .2, flukes: flukes(),
  build: geometry,
  material: (shared, life) => bodyMaterial(shared, { fins: [hinge], plate: plateOf(flukes()), skin: SKIN, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh;', vary: VARY + ' uniform vec4 uWho;', move: MOVE, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, KINDOF), uWho: { value: new THREE.Vector4(.5, .7, .5, .5) }, uFresh: { value: 0 } } }),
  /** Who this one is, from its length and its number: the long ones are males, the short ones young. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(sstep(4.75, 5.7, L + (h(1) - .5) * .5), sstep(2.4, 5.6, L + (h(2) - .5) * .8), h(3), h(4)); },
};
