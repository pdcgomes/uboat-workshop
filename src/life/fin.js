// Fin whale (Balaenoptera physalus): the body, the long flat head with its mouth, flippers, fin, flukes and skin.
// Lengths are shares of the length from the tip of the upper jaw to the notch of the flukes; y = 0 is the tip of the snout. An animal of 18 to 20 m is the measure:
// greatest height .139 at .37, the head a pointed arch from above and a quarter of the length, the upper jaw a flat lid with ONE ridge from the blowholes to the tip,
// the lower jaw wider than the upper all round and a little longer, the mouth a real cut that ends in a corner under the eye; a small hooked fin at three quarters, a thin high stock.
// The two sides are unlike: the right lower jaw is white, the left one dark; the pale smoke behind the head is stronger on the right.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, curve, sstep, lerp, glslCurve } from './geo.js';
import { bodyMaterial, plateOf } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';

/** Corner of the mouth, and how far the jaw can drop (radians). */
const HS = .195, HY = -.0125, GAPE = 1.35;
/** How far the lower jaw stands out round the upper one at the lips. The rows below give the upper jaw; the rim is raised on the skin under the lips (see relief). */
const RIM = 'mix(.0052,.0085,smoothstep(0.,.06,s))*smoothstep(.2,.13,s)';
//     s     top     bottom   half width  roundness up, down  widest at (in the head: the line of the lips)
const BODY = [[0, 0, 0, 0, 2.4, 2, .77], [.0015, .0018, -.00554, .00148, 2.4, 2, .77], [.004, .003, -.00904, .00276, 2.4, 2, .77], [.008, .0042, -.01279, .00457, 2.4, 2, .77], [.014, .0055, -.01692, .00717, 2.4, 2, .77], [.02, .0066, -.02022, .00973, 2.4, 2, .77], [.035, .0093, -.02675, .01606, 2.4, 2.03, .77], [.05, .0119, -.03198, .02238, 2.4, 2.07, .77], [.075, .0163, -.0392, .0305, 2.4, 2.13, .77], [.10, .0208, -.0452, .0372, 2.4, 2.18, .77], [.125, .0256, -.0508, .0436, 2.38, 2.2, .75], [.15, .0316, -.056, .05, 2.32, 2.2, .715], [.175, .0383, -.0608, .0562, 2.24, 2.2, .665], [.20, .044, -.0655, .0618, 2.15, 2.2, .61], [.24, .0515, -.0715, .065, 2.06, 2.17, .54], [.28, .057, -.0755, .066, 2, 2.13, .505], [.37, .0625, -.0765, .0648, 2, 2.1, .5], [.46, .0625, -.0722, .058, 2, 2, .5], [.56, .0575, -.0632, .0485, 2, 2, .5], [.66, .0505, -.0492, .038, 1.9, 1.9, .5], [.75, .0425, -.0362, .0275, 1.7, 1.75, .5], [.84, .032, -.0244, .0175, 1.55, 1.65, .5], [.88, .0266, -.0187, .0138, 1.53, 1.6, .5], [.905, .0225, -.0143, .0115, 1.5, 1.55, .5], [.93, .0174, -.0098, .0094, 1.5, 1.5, .5], [.955, .0116, -.0046, .0071, 1.5, 1.5, .5], [.98, .0066, .0004, .0045, 1.5, 1.5, .5], [.996, .0045, .0025, .002, 1.5, 1.5, .5], [1, .0035, .0035, 0, 1.5, 1.5, .5]];
const LOFT = new Loft(BODY), EYE = { s: .2, y: -.0055, r: .0022 };
/** Height in the chart (v) at which the lower half of the body stands at y. */
const vAt = (s, y) => { const u = LOFT.u(s); let a = 0, b = .5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; LOFT.at(u, m)[1] < y ? a = m : b = m; } return (a + b) / 2; };
/** The line of the lips in the chart, v at each s: along the widest place of the head, nearly straight to .14, then in a long soft arc down to the corner. Behind the corner it is only where the two halves of the mesh meet. */
const LIPS = [[0, .5], [.07, .5], ...[[.09, .0040], [.11, .0041], [.13, .0033], [.145, .0019], [.155, .0005], [.165, -.0016], [.175, -.0046], [.185, -.0083], [HS, HY]].map(([s, y]) => [s, vAt(s, y)]), [.24, .40], [.35, .36], [1, .34]], lip = curve(LIPS);
/** Where white begins, as v at each s. Right: at the lips, from the corner to the root of the flipper, then along the lower third. Left: a third of the way down from the lips to the keel. Both alike behind the flipper. */
const LOW = [[.28, -.045], [.3, -.0445], [.325, -.043], [.35, -.040], [.4, -.034], [.5, -.029], [.6, -.028], [.7, -.028]].map(([s, y]) => [s, vAt(s, y)]).concat([[.8, .25], [.9, .21], [1, .2]]), BORD = { R: [[0, .52], [.07, .52], ...[.09, .11, .13, .145].map(s => [s, lip(s)[0] + .02]), [.155, lip(.155)[0] + .018], [.165, lip(.165)[0] + .016], [.18, lip(.18)[0] + .014], [HS, lip(HS)[0] + .008], [.215, vAt(.215, -.02)], [.245, vAt(.245, -.037)], ...LOW], L: [[0, .335], [.17, .335], [.21, .33], [.245, vAt(.245, -.039)], ...LOW] };

/** The flipper as [backwards, outwards] in its own plane: slim, pointed, a little bent back. Its root runs from .28 to .33 and stands on a shoulder. */
const AT = [-.28, -.01, 0], DROP = .55, span = sd => { const c = Math.cos(DROP), s = Math.sin(DROP); return { up: [0, -s, sd * c], place: (x, y, t) => [AT[0] + x, AT[1] - y * s + t * c, sd * (AT[2] + y * c + t * s)] }; };
const FOOT = LOFT.hit([AT[0] - .025, AT[1], 0], span(1).up), Y0 = Math.hypot(FOOT.p[1] - AT[1], FOOT.p[2]) - .004; /* how far out the skin lies where the flipper stands */
const PEC = { le: [[.004, 0], [-.003, .0115], [-.0135, .030], [-.028, .05], [-.045, .068], [-.062, .082], [-.0755, .0895], [-.083, .091]].map(([x, y]) => [x, Y0 + y]), te: [[-.0375, 0], [-.0385, .013], [-.0435, .029], [-.0515, .047], [-.0615, .064], [-.0715, .078], [-.0797, .0875], [-.083, .091]].map(([x, y]) => [x, Y0 + y]), hinge: .305, thick: .3, R: .012 };
/** The fin: small, far back, rising out of the back in a long hollow curve, its tip hooked back to just behind the rear foot over a hollow rear edge. */
const DORSAL = { le: [[-.698, .0468], [-.72, .0478], [-.74, .0532], [-.757, .061], [-.772, .0672], [-.783, .0699], [-.7885, .0694]], te: [[-.785, .038], [-.7815, .0438], [-.7795, .0515], [-.7808, .0592], [-.7842, .065], [-.7872, .068], [-.7885, .0694]], thick: .16, R: .006 };
/** Flukes seen from above: s of the front and the rear edge at a share a of the half span: a crescent, the front edge bowed out and sweeping back more and more to a pointed tip well behind the notch, each rear edge hollow, a small deep notch. The front edge is drawn straight on into the stock; geo.js rounds the corner between them. */
const JOIN = .858, HALF = .115, FRONT = (c => a => .9 + c(a)[0])(curve([[0, -.002], [.15, .0075], [.35, .0218], [.55, .0385], [.75, .0610], [.88, .0820], [.95, .0970], [.985, .1075], [1, .1145]])), REAR = (c => a => .9 + c(a)[0])(curve([[0, .0940], [.02, .0972], [.06, .1000], [.13, .1008], [.26, .0992], [.45, .0966], [.65, .0970], [.82, .1020], [.93, .1086], [1, .1145]]));
const flukes = () => { const o = [[], []]; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, a = Math.abs(u); o[0].push([-FRONT(a), u * HALF]); o[1].push([-REAR(a), u * HALF]); } return o; };
/** The skin of the body in two grids that meet along the lips: above them the upper jaw, back and flanks, below them the lower jaw, throat and belly (aJ 1: they can turn about the corner of the mouth).
 *  Between the lips a roof and a floor (part 46), unseen while the mouth is shut. Rings closer in the head and round the fin, rows closer under the lips, where the rim of the jaw stands, and along the middle of the back. */
function hull(b, L, nu, nv, nl, ni) {
  const T = b.t ||= [], O = b.o ||= [], J = b.j = [], us = [], E = L.u(JOIN), S = u => L.end * Math.pow(u, 1.7), dens = u => { const s = S(u); return 1 + .7 * sstep(.26, .1, s) + .5 * sstep(.62, .7, s) * sstep(.86, .8, s); }; let acc = 0; const N = 600, cum = [0]; for (let i = 0; i < N; i++) { acc += dens((i + .5) / N * E); cum.push(acc); } for (let k = 0, i = 0; k <= nu; k++) { const want = k / nu * acc; while (i < N - 1 && cum[i + 1] < want) i++; us.push(Math.min(1, (i + (want - cum[i]) / (cum[i + 1] - cum[i])) / N) * E); } us[0] = 0; us[nu] = E;
  const k1 = us.reduce((m, o, i) => Math.abs(o - L.u(HS)) < Math.abs(us[m] - L.u(HS)) ? i : m, 0); us[k1] = L.u(HS); // a ring at the corner of the mouth
  b.ends = []; const grid = (G, sd) => { for (let k = 0; k < G.length - 1; k++) for (let j = 0; j < G[k].length - 1; j++) { const a = G[k][j], c = G[k][j + 1], d = G[k + 1][j], e = G[k + 1][j + 1]; sd > 0 ? b.i.push(a, c, d, c, e, d) : b.i.push(a, d, c, c, d, e); } };
  const put = (u, v, sd, jaw) => { const p = L.at(u, v, sd), i = b.v(...p, -p[0], 0, v, jaw); T[i] = [u, v, sd, 1]; O[i] = L.normal(u, v, sd); J[i] = jaw; return i; };
  for (const sd of [1, -1]) { let up, low;
    grid(up = us.map(u => { const v0 = lip(S(u))[0], row = []; for (let j = 0; j <= nv; j++) { const t = j / nv; row.push(put(u, v0 + (1 - v0) * (t - .45 * Math.sin(2 * Math.PI * t) / (2 * Math.PI)), sd, 0)); } return row; }), sd);
    grid(low = us.map(u => { const v1 = lip(S(u))[0], row = []; for (let j = 0; j <= nl; j++) row.push(put(u, v1 * (1 - Math.pow(1 - j / nl, 1.5)), sd, 1)); return row; }), sd); b.ends.push([...low[nu], ...up[nu].slice(1)]); /* its last ring, from the belly to the back: there the tail goes on */ }
  // roof and floor of the mouth, from the right lip to the left one; they meet at the corner. Their edges move with the skin they join.
  for (const jaw of [0, 1]) grid(us.slice(0, k1 + 1).filter((u, i) => i % 2 === 0 || i === k1).map(u => { const s = S(u), vl = lip(s)[0], e = L.at(u, vl, 1), row = [], dy = (jaw ? -.45 : .3) * e[2] * sstep(HS, HS - .07, s); for (let j = 0; j <= 2 * ni; j++) { const x = 1 - j / ni, end = j === 0 || j === 2 * ni, sd = x < 0 ? -1 : 1, i = b.v(e[0], e[1] + dy * (1 - x * x), e[2] * x, s, 46, Math.abs(x), jaw); T[i] = [u, vl, sd, end ? 1 : 0]; if (end) O[i] = L.normal(u, vl, sd); J[i] = jaw; row.push(i); } return row; }), jaw ? 1 : -1);
}
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; hull(b, LOFT, n(137, 62, 29), n(13, 7, 4), n(15, 8, 5), n(4, 2, 1));
  b.graft(LOFT, DORSAL.le, DORSAL.te, { nu: n(20, 10, 5), nv: n(8, 5, 3), thick: DORSAL.thick, R: DORSAL.R, part: 20, place: (x, y, t) => [x, y, t], blend: .14 });
  for (const sd of [1, -1]) b.graft(LOFT, PEC.le, PEC.te, { ...span(sd), nu: n(20, 11, 5), nv: n(9, 5, 3), thick: PEC.thick, R: PEC.R, bone: PEC.hinge, camber: .004, part: sd > 0 ? 1 : 2, blend: .24 });
  b.tail(LOFT, { s0: JOIN, ends: b.ends, h: HALF, front: FRONT, rear: REAR, thick: a => .11 * (1 + 1.4 * Math.exp(-a * 5)), lift: () => .0035, rings: n(26, 14, 9), split: n(8, 6, 99), seal: q === 2 });
  const h = LOFT.hit([-EYE.s, EYE.y, 0], [0, 0, 1]), out = .0012; for (const sd of [1, -1]) b.eye(-EYE.s + h.n[0] * out, EYE.y + h.n[1] * out, sd * (h.p[2] + h.n[2] * out), EYE.r, sd, { part: 40, bulge: .1, n: [h.n[0], h.n[1], sd * h.n[2]], na: n(12, 8, 6), nr: n(4, 3, 2) });
  const g = b.foot(b.geometry(), LOFT, [1, 2, 20]), a = new Float32Array(b.p.length / 3); for (let i = 0; i < a.length; i++) a[i] = b.j[i] || 0; g.setAttribute('aJ', new THREE.BufferAttribute(a, 1)); return g;
}

// ---- the skin: relief and paint worked out once into two pictures of one flank; what differs between the sides is laid on in SKIN ----
const FORM = () => `
${glslCurve('vmo', [0, .06, .07, .08, .09, .1, .11, .12, .13, .1375, .145, .15, .155, .16, .165, .17, .175, .18, .185, .19, HS, .21, .24, .35, 1].map(s => [s, lip(s)[0]]))}
${glslCurve('gtop', [[0, .44], [.05, .435], [.17, .43], [.21, .40], [.28, .37], [.33, .33], [.42, .24], [.5, .12], [.56, 0]])}
float rim(float s){ return ${RIM}; }
// x: way above the line of the lips along the skin (below it negative); y: how long the skin is from the keel to the lips there
vec2 lipd(vec2 c){ float vl=vmo(END*pow(max(c.x,1e-5),POW)), g=length(at(vec2(c.x,vl+.015))-at(vec2(c.x,vl-.015)))/.03; return vec2((c.y-vl)*g,vl*g); }
// one blowhole (the other is its mirror): a slit .015 long, slightly bent; the two stand as an open V with its point forward at .172
vec2 slit(vec3 p){ vec2 q=vec2(p.x-.1785,p.z-.0052), d=normalize(vec2(.0135,.0072)); float a=dot(q,d), o=dot(q,vec2(-d.y,d.x))+.0012*(1.-a*a/.000056); return vec2(o,a); }
// throat grooves: fine, close, from the chin to the navel; x: the lines, y: where they are
vec2 groove(vec2 c, float s, vec4 n){ float g=gtop(s), m=smoothstep(g+.004,g-.03,c.y)*smoothstep(.003,.014,s)*smoothstep(.565,.53,s)*smoothstep(.034,.056,length(vec2(s-.297,(c.y-${f(FOOT.v)})*.21))) /* they run out before the foot of the flipper */, x=c.y*56.+(n.g-.5)*.3+(textureLod(uNoise,vec2(s*.45+.4,c.y*1.1),4.5).r-.5)*2.2+(textureLod(uNoise,vec2(s*1.1+.1,c.y*2.3),3.5).g-.5)*.7, id=floor(x+.5), h1=fract(sin(id*12.9898)*43758.5453), h2=fract(sin(id*78.233)*24634.6345), on=h2<.3?smoothstep(.2+.3*h1+.03,.2+.3*h1,s):h2>.86?smoothstep(.08+.2*h1,.11+.2*h1,s):1.; return vec2(pow(.5+.5*cos(x*6.2832),mix(5.,9.,h2))*(.4+.6*h1)*on,m); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, z=p.z, L=low(c), top=smoothstep(.62,.86,v), hw=row(c.x,0).z, hd=smoothstep(.212,.19,s);
 vec4 n=noi(vec2(s*2.6,v*.9));
 { vec2 ld=lipd(c); float x=-ld.x/clamp(ld.y/.05,.02,1.);
   h+=hd*rim(s)*smoothstep(.0002,.004,s)*smoothstep(0.,.0045,x)*(1.-smoothstep(.007,.05,x));                                   // the lower jaw stands out round the upper one as a rim, and runs out into the throat
   h-=cut*hd*.0011*G(ld.x,.0009)*smoothstep(.001,.006,s);                                              // the slot of the mouth
   h-=cut*.0008*G(length(vec2(s-${f(HS)},p.y-(${f(HY)}))),.0032); }                                    // its corner
 { float on=smoothstep(.006,.03,s)*smoothstep(.160,.132,s), gx=(s-.161)/(s<.161?.028:.016); vec2 b=slit(p);
   h+=top*on*(.0032*G(z,.003+.012*s)-.0016*G(z-.34*hw,.2*hw+.002));                                   // ONE ridge from the guard to the tip, hollow on both sides
   h+=top*.0098*exp(-gx*gx)*G(z,.018);                                                                 // the guard before the blowholes
   h+=top*(.0026*G(z-.0065,.0055)*G(s-.180,.011)-cut*.0011*G(z,.0016)*smoothstep(.171,.176,s)*smoothstep(.200,.188,s)); // each blowhole on a cushion of its own, a furrow between them
   h+=cut*top*(.0007*G(abs(b.x)-.0026,.0014)*smoothstep(.0098,.0072,abs(b.y))-.0028*G(b.x,.0011)*smoothstep(.0082,.0066,abs(b.y))); } // the blowholes, their lips a little raised
 { vec2 e=vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)})); h+=.0010*G(length(e*vec2(1.,1.3)),.013)+cut*.00045*G(e.y-.0032+e.x*e.x*50.,.0010)*smoothstep(.007,.003,abs(e.x)); } // the eye in a low swelling, a fold over it
 h+=.0020*G(s-.305,.032)*G(v-${f(FOOT.v)},.09);                                                        // shoulder under the flipper
 h+=.0007*G(v-.84,.06)*smoothstep(.25,.35,s)*smoothstep(.72,.55,s);                                    // the long back muscle each side of the spine
 h-=.0016*smoothstep(.72,.86,s)*smoothstep(.975,.92,s)*G(v-.5,.17);                                    // the stock: hollow flanks between the keels
 { vec2 g=groove(c,s,n); h-=cut*.00026*g.x*g.y; }
 h-=cut*.0014*G(z,.002)*smoothstep(.655,.665,s)*smoothstep(.72,.71,s)*L+.0010*G(s-.55,.004)*G(z,.004)*L; // slit and navel
 h+=smoothstep(.05,.16,s)*smoothstep(.95,.8,s)*(n.r-.5)*.0006;
 return h; }`;
const PAINT = () => `
 // slate grey with brown in it, large and quiet; the lines (grooves, mouth, blowholes, eye) go into the fourth number, so that they show on white as on grey
 al=mix(vec3(.066,.066,.069),vec3(.085,.082,.079),smoothstep(.3,.7,n1.r)+(n2.g-.5)*.2); al*=1.+(n1.g-.5)*.12+(n3.r-.5)*.03; al=mix(vec3(.075,.074,.074),al,smoothstep(.002,.02,s)); al*=.84+.16*smoothstep(.15,.9,oc);
 { vec2 ld=lipd(c), g=groove(c,s,noi(vec2(s*2.6,v*.9))), b=slit(p), e=vec2(s-${f(EYE.s)},p.y-(${f(EYE.y)})); float L=low(c);
   sheen=max(max(.34*g.x*g.y,.8*smoothstep(.212,.19,s)*G(ld.x,.0010)*smoothstep(.001,.006,s)),max(.95*G(b.x,.0012)*smoothstep(.0082,.0066,abs(b.y))*smoothstep(.62,.86,v),.2*smoothstep(.0036,.0012,length(e*vec2(.8,1.4)))));
   sheen=max(sheen,.5*G(p.z,.002)*smoothstep(.655,.665,s)*smoothstep(.72,.71,s)*L); }
 al*=6.; /* stored six times too bright: so dark a hide would show the steps of the picture's 256 levels */`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: y age (0 calf, 1 old), z and w numbers of its own
const SKIN = `
 float s=-P.x, sd=vT.z, v=vT.y; vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb/6.; float w=part<.5?1.:part<30.?vT.w:0., tl=step(21.5,part)*step(part,22.5), sk=part<.5?1.:tl*w /* 1 on the body, fading out over the root of the flukes, which are one skin with it */, mid=mix(1.,smoothstep(.0,.35,abs(2.*w-1.)),tl); occ=mix(1.,.45+.55*M.a,w); rough=.5;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=mix(texture2D(uNoise,P.xz*3.1+uVar.yz),texture2D(uNoise,vec2(s*1.1+uVar.y*7.,v*.8+sd*.23+uVar.z)),tl>.5||(part>.5&&part<2.5)?w:1.), nb=textureLod(uNoise,vec2(s*.8+uVar.y*7.,v*.4+sd*.23+uVar.z),4.5) /* broad and soft: for smoke and washed edges */;
 if(sk>0.){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x)*sk; vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 rough=mix(rough,.36,.7*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.47,.62,mix(n1.g*.6+n4.r*.4,.55,tl*smoothstep(1.,.8,w)))); /* wet: where the skin looks up at the sky it carries the sky as a narrow, torn sheen */
 float wetS=sk>.01?lifeSheet(N,vW,s,v,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 /* every animal its own grey: slate to a brown grey, the young paler, in large quiet clouds (1 : 1.2) */ vec3 tone=mix(vec3(.96,1.,1.06),vec3(1.08,1.,.93),smoothstep(.2,.8,uVar.x))*mix(1.22,1.,smoothstep(0.,.55,uWho.y))*(1.+(n1.r-.5)*.1+(n4.r-.5)*.12);
 vec3 fin=vec3(.068,.067,.068)*tone, pale=vec3(.55,.56,.555)*(.93+.14*n1.g); hide*=tone;
 float blz=0., cl0=0., st0=1., shp=0., aft=0.; { /* pale smoke behind the head, stronger on the right: a chevron whose arms run from the back over the flippers back and down, bent, now broad now narrow, torn, a second fainter one behind it; one swirl from the flipper up the flank (above_1, above_2) */
   float k=mix(.5,1.,smoothstep(-.012,.012,P.z)), sm=.4+1.2*nb.b, wv=(nb.r-.5)*.09, up=smoothstep(.3,.46,v)*smoothstep(1.04,.93,v), x=1.-v, tear=smoothstep(.30,.68,n4.g*.55+nb.g*.45);
   float cs=.314+.05*x+.30*x*x+.022*sin(x*11.+uVar.w*6.)+wv*.8, wd=mix(.009,.022,smoothstep(.30,.70,nb.b))*(1.+x), wb=mix(.012,.024,smoothstep(.65,.35,nb.g)), cb=cs+.046+.05*x-.018*sin(x*9.+uVar.z*6.);
   float ch=exp(-pow((s-cs)/wd,2.))*mix(.45,1.,tear)+.55*exp(-pow((s-cb)/wb,2.))*mix(1.,.35,tear), dk=exp(-pow((s-cs-.024)/.018,2.)), sw=exp(-pow((v-.37-1.15*(s-.33)+wv*2.)/.065,2.))*smoothstep(.3,.37,s)*smoothstep(.64,.46,s);
   /* the blaze: on the right only a broad pale wash from the lip and the corner of the mouth up the flank and back, its rims soft and torn (above_1, above_2, head_side_1) */
   float e=(nb.g-.5)*.9+(n4.g-.5)*.35+(n1.g-.5)*.16, c0=.232+.16*(v-.5), l=(s-c0)/(s<c0?.052:.092);
   float q=v+1.25*(s-.23)+(nb.r-.5)*.3, st=smoothstep(.3,.7,.5+.5*sin(q*17.+nb.g*4.+uVar.w*6.))*(.7+.6*nb.b);
   cl0=smoothstep(1.15,.25,length(vec2(l,max(0.,v-.56)/.20))+e*.75)*step(0.,sd)*w*step(part,2.5); st0=st; blz=cl0*mix(.0,1.,st)*step(0.,sd)*smoothstep(-.002,.012,P.z)*w*step(part,2.5); /* in two or three streams that run back and down, dark between them (surface_2, above_2) */
   /* the pale shoulder: behind and above the eye, lost forwards, its rear edge clear and bent, behind it a narrow dark stripe; it runs up on to the back, where the arms of both sides meet behind the blowholes */
   float hv=v-.5, free=smoothstep(1.,.82,v), rear=.262+.130*smoothstep(-.16,.5,hv)+((nb.r-.5)*.08+(nb.g-.5)*.04+(n4.r-.5)*.030+(n1.r-.5)*.022)*free, dr=s-rear, rt2=smoothstep(-.012,.012,P.z), kr=mix(.45,1.,rt2)*w*step(part,2.5)*smoothstep(.24,.40,v), sf=mix(.018,.015,rt2)+.014*smoothstep(.62,.9,v), tr=smoothstep(.34,.66,n4.g*.5+nb.b*.3+n1.g*.2);
   shp=smoothstep(sf,-sf,dr)*smoothstep(-.115,-.015,dr+((nb.g-.5)*.10+(n4.g-.5)*.05)*free)*kr*(.55+.75*tr)*mix(1.,.8,smoothstep(.7,.95,v));
   /* the dark of the back comes down behind it as a tongue: broad above, a point at the flipper; its front edge firm, its rear edge lost in the flank, which is no paler for a tenth of the length (surface_2) */
   dr+=(tr-.5)*.016*free; sf*=1.5; aft=smoothstep(-sf,sf,dr)*smoothstep(mix(.10,.26,smoothstep(-.2,.2,hv)),.05,dr+(nb.b-.5)*.06*free)*w*step(part,2.5);
   float tw=mix(.020,.170,smoothstep(-.26,.34,hv))*(1.+(nb.b-.5)*.7*free), stp=smoothstep(-sf,sf,dr)*smoothstep(tw*1.5,tw*.35,dr)*kr*(.8+.3*tr); blz*=1.-aft; hide*=1.+(.42*ch*up*sm+.30*sw*sm)*k*w*(1.-aft); hide*=1.-.03*dk*up*k*w; hide*=1.-.08*stp; }
 { /* white below: its edge washed, without crumbs. On the right it takes the whole lower jaw, on the left the jaw stays dark a third of the way down */
   float rt=smoothstep(-.004,.004,P.z) /* right or left: one runs into the other over the middle of the chin */, bd=mix(bordL(s),bordR(s),rt), bod=smoothstep(.17,.3,s)*smoothstep(.852,.74,s) /* over before the flukes begin, their part knows nothing of it */, ew=mix(mix(.045,.007,rt),mix(.17,.15,rt),bod), wob=((nb.g-.5)*.2+(nb.r-.5)*.1)*mix(.12,.75,bod); { vec2 a=textureLod(uNoise,vec2(s*2.1+uVar.y*3.+sd*.31,v*.5+uVar.z),3.).rg, b=textureLod(uNoise,vec2(s*1.3+v*.35+uVar.z*5.,v*3.2-s*.5+sd*.27),2.).rg; wob+=bod*((a.r-.5)*.24+(a.g-.5)*.06+(b.g-.5)*.05); ew*=mix(1.,.8+.7*a.g,bod); hide*=1.+.75*bod*smoothstep(bd+.34,bd-.02,v+wob*.8)*w*step(part,2.5)*(1.-aft*mix(.45,.85,smoothstep(.32,.6,v))); /* the flank grows paler towards it: there is no line */ } /* behind the head the edge wanders by a hundredth of the length and washes out over two or three, in smears drawn along the body */ float W=smoothstep(bd+ew,bd-ew,v+wob)*max(w,tl);
   vec3 wht=pale; { /* the white is no paper: greyer towards the keel and the hind body, with a few long dirty streaks */ float dy=textureLod(uNoise,vec2(s*.8+.3+uVar.y,v*1.5+sd*.4),3.).g, dz=textureLod(uNoise,vec2(s*2.7+.1,v*3.4+sd*.6),2.5).g; wht=pale*mix(.66,.96,smoothstep(.02,.44,v))*mix(1.,.86,smoothstep(.3,.8,s))*(1.-.24*smoothstep(.50,.80,dy*.65+dz*.35))*(.92+.16*dz); wht=mix(wht,wht*vec3(1.03,1.,.94),smoothstep(.45,.7,dy)); }
   hide=mix(hide,mix(hide*2.+.02,wht,smoothstep(.15,1.,W)),smoothstep(0.,mix(.6,.9,bod),W)); hide=mix(hide,pale*.60,blz*(1.-W)*(.5+.10*(n1.r-.5)+.07*uVar.y)); hide=mix(hide,max(hide,pale*.37),shp*(1.-W)*.66); hide*=1.-.16*(1.-st0)*cl0*(1.-W); hide*=1.-A.a*w*w*w*mix(1.,.8,W)*mix(1.,mix(.62,1.,smoothstep(.016,.004,px*uLen)),W*step(.02,s)*step(s,.58)); /* on the white the lines fade with distance */ }
 alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, fv=vB.w, under=smoothstep(.15,-.35,vR.y); fin*=.92+.16*n1.r; /* fins: dark as the back above; flippers pale below and along the front edge, the flukes white below inside a dark rim */
  if(part<2.5){ float pl=textureLod(uNoise,vec2(P.x*4.+uVar.y,u*.9+sd*.3),2.).g; fin=mix(fin*(1.95+.9*pl),pale*.8,max(under*.75*smoothstep(.02,.3,u),.55*smoothstep(.16,.0,fv)*smoothstep(.0,.3,u))); fin*=1.-.3*smoothstep(.82,1.,fv); fin*=mix(1.,.55,smoothstep(-.1,.4,seaAt(vW)-vW.y)); /* in the sea the light from above makes up for it */ }
  else if(part>21.5) fin=mix(fin,pale*.7,under*.8*smoothstep(.97,.72,max(abs(max(fv,.4)*2.-1.),u))*smoothstep(0.,.12,fv+.3*(1.-u)));
  alb=mix(fin,hide,part<2.5?mix(smoothstep(.55,1.,w),w,under):w); /* a flipper's upper face stays dark nearly down to its foot, though it stands in the white, and fades there without an outline */ thin=0.; { float ho=w*(1.-w)*4.*(1.-tl); occ*=mix(1.,.8,ho); rough=mix(rough,.7,ho); } }
 else if(part>45.5){ /* inside of the mouth: flesh, in the dark while the mouth is shut */ float op=smoothstep(.02,.4,uJaw); alb=mix(vec3(.30,.2,.19),vec3(.46,.42,.38),smoothstep(.4,1.,vB.z))*(.86+.28*n2.r)*mix(.06,1.,op); occ=mix(.1,1.,op); rough=.45; }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float lid=smoothstep(-.05,.08,abs(e.y+.06*e.x)-.26*(1.-1.2*e.x*e.x)); alb=mix(vec3(.004),vec3(.015,.012,.009),smoothstep(.3,.7,length(e))); alb=mix(alb,fin*mix(.7,1.5,step(0.,sd)),lid); rough=mix(.15,.5,lid); /* a dark slit between two lids */ }
 if(part<30.){ rough+=(n2.g-.5)*.04+(n4.r-.5)*.1+(n1.b-.5)*.06; if(part<.5){ /* faint streaks along the body, the gloss broken with them */ float vb=v+.085*sin(s*15.+v*5.+uVar.w*6.+sd)+.030*sin(s*33.-v*9.+uVar.z*6.)-.30*smoothstep(.27,.62,s) /* they bend with the skin's large swirls and rise backwards from the flipper */, ls=textureLod(uNoise,vec2(s*.7+uVar.z,vb*3.5+sd*.31),2.).g-.5, l2=textureLod(uNoise,vec2(s*1.9+vb*.5+uVar.w*3.,vb*11.-s*1.5+sd*.17),max(0.,log2(px*5600.))).g-.5, l3=textureLod(uNoise,vec2(s*3.6+uVar.w,vb*2.0+sd*.4),1.5).g-.5, dk=smoothstep(.35,.12,alb.g); float en=smoothstep(.852,.74,s); alb*=1.+dk*en*smoothstep(.18,.3,s)*(.15*ls+.015*l2+.18*l3); rough+=en*(.06*ls+.05*l2); }
  if(part<.5&&s>.3){ /* oval bites healed pale, 7 to 17 cm, soft-edged: a dozen a side on the hind flank */ vec2 m=vec2(s,v*max(length(P.yz),.02)*3.1+sd*.37)*uLen, g=m/.55, i=floor(g), h=lh(i+uVar.z*31.+sd*5.), j=lh(i+9.1+uVar.w*17.), o=(fract(g)-.5-(h-.5)*.45)*.55; float a=(j.y-.5)*1.4; o=vec2(cos(a)*o.x+sin(a)*o.y,(cos(a)*o.y-sin(a)*o.x)*1.55); float rr=mix(.02,.058,j.x*j.x), dd=length(o)/rr, on=step(h.x*.6+h.y*.4,.5*smoothstep(.32,.6,s)*mix(.4,1.,uWho.y))*smoothstep(.06,.012,px*uLen)*smoothstep(.86,.83,s); alb=mix(alb,alb*1.55+.012,on*smoothstep(1.25,.15,dd+(n2.g-.5)*.9+(n2.b-.5)*.5)*mix(.25,1.,j.y)*smoothstep(.5,.2,alb.g)); rough+=.06*on*smoothstep(1.,.6,dd); }
  if(part<.5||tl>.5) { N=lifeFine(N,vW,P,px,uLen,.09,170.); N=lifeFine(N,vW,P,px,uLen,.11,620.); }
  float dry=seaAt(vW)-vW.y; alb*=1.-.6*smoothstep(-.1,.4,dry)*smoothstep(-.3,.2,N.y)*smoothstep(.2,.45,alb.g)*(part<.5?1.:0.); /* in the sea the rim of the white jaw took the light from above like a lamp */ alb=mix(alb,vec3(dot(alb,vec3(.3,.5,.2)))*vec3(.97,1.,1.04),.75*smoothstep(0.,.6,dry)); /* the brown is a thing of daylight */ alb*=mix(1.,.72,smoothstep(0.,-.25,dry)); /* wet skin in the air is darker */ if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,1.),alb,rough); /* sleek as wet rubber; a film of water lies over it, fine drops stand on it */ }
 `;
// the lower half turns about the corner of the mouth, each point staying bound to the spine where it then lies; with uJaw 0 everything stays where it was modelled
const MOVE = `vT=aT; if(part==0||part==46||part==22) l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w);
 if(aJ>.25&&uJaw>.0005){ vec2 q=l.xy-vec2(s,0.), o=turned(q,uJaw), ex=(turned(q+vec2(.0012,0.),uJaw)-o)/.0012, ey=(turned(q+vec2(0.,.0012),uJaw)-o)/.0012; float kz=ex.x*ey.y-ex.y*ey.x; vec3 m=vec3(ey.y*n.x-ex.y*n.y,ex.x*n.y-ey.x*n.x,kz*n.z); if(dot(m,m)>1e-4) n=normalize(m); vR=n; float sx=${f(HS)}-o.x; s=clamp(sx,0.,1.); l=vec3(s-sx,${f(HY)}+o.y,l.z); }`;
/** How the lower half turns about the corner of the mouth, in the plane of the body (x forward): the jaw all the way, the throat behind it less and less, further back the deeper it lies. */
const TURN = `float jawTurn(vec2 p){ float e=clamp((${f(HY)}-p.y)/.05,0.,1.), a=mix(.185,.14,e), b=mix(.205,.3,e); return 1.-smoothstep(a,b,-p.x); } vec2 turned(vec2 p, float o){ float a=-o*${f(GAPE)}*jawTurn(p), c=cos(a), k=sin(a); vec2 r=p-vec2(${f(-HS)},${f(HY)}); return vec2(c*r.x-k*r.y,k*r.x+c*r.y); }`;
const hinge = [...span(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

export const FIN = {
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: AT, hinge: PEC.hinge }, eye: EYE, wet: .17, flukes: flukes(), loft: LOFT,
  build: geometry,
  material: (shared, life) => bodyMaterial(shared, { fins: [hinge], plate: plateOf(flukes()), skin: SKIN, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh, uJaw; ' + glslCurve('bordR', BORD.R) + glslCurve('bordL', BORD.L), vary: VARY + ' attribute float aJ; uniform vec4 uWho; uniform float uJaw; ' + TURN, move: MOVE, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, KINDOF), uWho: { value: new THREE.Vector4(0, .7, .5, .5) }, uFresh: { value: 0 }, uJaw: { value: 0 } } }),
  /** Who this one is, from its length and its number: the short ones are young. jaw: how far the mouth is to stand open, 0 shut to 1 widest; it follows slowly. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(0, sstep(7, 18.5, L + (h(2) - .5) * 2), h(3), h(4)); S.jaw = 0; S.gape = 0; },
  /** Each step: the mouth follows the wish, eased at both ends. */
  live: (S, dt) => { const k = 1 - Math.exp(-dt * 2.2); S.gapeV = (S.gapeV || 0) + (((S.jaw || 0) - S.gape) * 4 - (S.gapeV || 0)) * k; S.gape = Math.min(1, Math.max(0, S.gape + S.gapeV * dt * .55)); S.U.uJaw.value = S.gape; },
};
