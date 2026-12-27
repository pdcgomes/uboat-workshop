// Common dolphin (Delphinus delphis, short-beaked Atlantic form): the body, its skin and how one animal differs from the next.
// Lengths are shares of the length from the tip of the beak to the notch of the flukes. The beak ends at a sharp crease at .055, the forehead climbs out of it at 41 to 45 degrees, stands full over the line to the back and has a shallow dip before the blowhole,
// eye at .135, flipper root at .225, the fin stands on .40 to .55 and is .1 high, flukes .235 across; the tail stock is a tall narrow blade.
import * as THREE from '../../vendor/three.module.min.js';
import { Build, Loft, curve, sstep, lerp, clamp, glslCurve } from './geo.js';
import { bodyMaterial, plateOf } from './skin.js';
import { VARY, bake, f5 as f } from './shark.js';

/** The frame of a flipper: at: where its span starts inside the body, drop: how far it hangs below level. For the side sd: the way of its span, and where a point of its own plane lies. */
const arm = (at, drop) => sd => { const c = Math.cos(drop), s = Math.sin(drop); return { up: [0, -s, sd * c], place: (x, y, t) => [at[0] + x, at[1] - y * s + t * c, sd * (at[2] + y * c + t * s)] }; };
/** How far out along its span the skin lies, x behind its front corner. */
const foot = (L, A, x) => { const F = A(1), o = F.place(0, 0, 0), h = L.hit([o[0] + x, o[1], 0], F.up); return Math.hypot(h.p[1] - o[1], h.p[2]) - .003; };
/** A fin on the body. Its upper points have no place on the body's chart; they take that of the foot under them, else the pictures are read across the pale flank between foot and blade and draw a light band over the root. */
const stand = (b, L, F, o) => { const n0 = b.p.length / 3; b.graft(L, F.le, F.te, { place: (x, y, t) => [x, y, t], ...o }); const n1 = b.p.length / 3, feet = []; for (let i = n0; i < n1; i++) if (b.o[i]) feet.push(i); for (let i = n0; i < n1; i++) { const t = b.t[i]; if (t[0] || t[1]) continue; let best = feet[0], d = 9; for (const f of feet) { const e = Math.abs(b.b[f * 4 + 3] - b.b[i * 4 + 3]) + (b.t[f][2] * t[2] < 0 ? .5 : 0); if (e < d) { d = e; best = f; } } t[0] = b.t[best][0]; t[1] = b.t[best][1]; } };
/** The material of a kind with pictures of its own skin. */
const own = (shared, life, hinge, flukes, skin, move, kind) => bodyMaterial(shared, { fins: [hinge], plate: plateOf(flukes), skin, head: 'uniform sampler2D uSkA, uSkB; uniform vec4 uWho; uniform float uFresh; vec3 lidN(vec3 n){ n.z*=vP.z<0.?-1.:1.; vec4 q=normalize(vQ); return n+2.*cross(q.xyz,cross(q.xyz,n)+q.w*n); } float G1(float x, float w){ x/=w; return exp(-x*x); }', vary: VARY + ' uniform vec4 uWho;', move, after: 'vQ=gQ;', extra: { ...bake(life?.r, shared.uNoise, life?.level === 'light' ? 1024 : 2048, kind), uWho: { value: new THREE.Vector4(.5, .7, .5, .5) }, uFresh: { value: 0 } } });
/** Old marks: small round spots and long healed grazes, paler on dark skin, darker on pale skin, in loose groups. few: share of places marked, big: length of the longest in metres. Needs m (metres along the skin), sp (a pixel in metres). */
const marks = (few, big, ahead = '') => ` { float gr=smoothstep(.25,.55,n4.g*.6+n1.r*.4); for(int k=0;k<2;k++){ float cz=k==0?.075:.23; vec2 g=m/cz+float(k)*3.7, i=floor(g), h=lh(i+uVar.w*29.+sd*7.), j=lh(i+4.4+uVar.z*13.+float(k)), f=(fract(g)-.5-(h-.5)*.6)*cz; float a=(j.y-.5)*1.5, ln=k==0?mix(.003,.0085,j.x*j.x):mix(.02,${f(big)},j.x), wd=k==0?ln*mix(.6,1.,h.y):mix(.0022,.0060,h.y*h.y); f=vec2(cos(a)*f.x+sin(a)*f.y,cos(a)*f.y-sin(a)*f.x); f.y+=(k==0?0.:f.x*f.x*(h.y-.5)*9.)+(n2.b-.5)*.0012; float d=k==0?length(f*vec2(wd/ln,1.)):abs(f.y), on=step(h.x,(k==0?.36:.42)*${f(few)}*gr)*smoothstep(wd*1.15+sp*.5,wd*.15,d)*(k==0?1.:smoothstep(ln,ln*.3,abs(f.x)))*smoothstep(wd*2.6,wd*.8,sp)*sk${ahead}; alb=mix(alb,j.y>.35?mix(alb*1.55+.010,alb*.84,smoothstep(.10,.24,alb.g)):alb*.72,on*.8); rough+=.08*on; } }`;
/** An eye: a wet ball between two lids that stand up from the skin. x forward and y up from its middle, in lengths of the body. A: half its length, U and D: how far it opens up and down, T: how much its front corner hangs, r: how far the lids reach, hi: how high they stand, fold: how far off the edge the folds lie, brow and bag: how deep they are; line: the wet line on the lower lid, glint: how strong the reflection is, sky: how far it moves from the upper lid towards the middle, dull: how blurred, shade: how much of the sky reaches the ball, P and Q: the powers of its outline along and across (Q 2 an oval, less: an almond with pointed corners), torn: how far the folds die away, the upper one to the front, the lower one to the rear. The skin about it takes paint and relief of the body at the same place, so no rim shows. */
const gape = (E, x, y) => { const q = y + E.T * x; return Math.sqrt(Math.abs(x / E.A) ** (E.P || 1.8) + Math.abs(q / (q > 0 ? E.U : E.D)) ** (E.Q || 2)); };
/** rings: [how far out: 0..1 of the way to the edge of the opening, 1..2 from there to the rim; its height] */
const eyes = (b, L, E, na, rings) => { for (const sd of [1, -1]) { const at = [], id = b.tube(rings.map(([k, h]) => Array.from({ length: k ? na : 1 }, (_, j) => { const a = j / na * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = E.r; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; gape(E, c * m, s * m) < 1 ? lo = m : hi = m; } const d = k <= 1 ? k * lo : lerp(lo, E.r, k - 1), H = L.hit([c * d - E.s, E.y + s * d, 0], [0, 0, sd]); at.push(H); return [...H.p.map((o, i) => o + H.n[i] * h * E.hi), E.s, 40]; })), sd > 0).flat(); id.forEach((n, i) => { b.t[n] = [at[i].u, at[i].v, sd, 1]; b.o[n] = at[i].n; }); } };
const LIDS = [[[0, .95], [.45, .82], [.8, .55], [1, .30], [1.08, .95], [1.2, 1], [1.45, .55], [2, -.25]], [[0, .95], [.9, .5], [1.12, 1], [2, -.25]], [[0, .9], [1.1, .9], [2, -.1]]];
/** The light on it, worked out for every pixel from the same outline: the ball dark brown with a darker pupil and a small soft reflection of the bright ceiling, the edge of the lids rounded and wet, a fold above and one below. */
const EYEFN = (E, L) => { const n = L.hit([-E.s, E.y, 0], [0, 0, 1]).n, k = Math.sqrt(1 - n[0] * n[0]), a = [k, -n[1] * n[0] / k, -n[2] * n[0] / k], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], g = b[1] < 0 ? b.map(o => -o) : b, v = q => `vec3(${q.map(f)})`; return ` if(part>30.){ vec2 e=vec2(${f(E.s)}-s,P.y-(${f(E.y)})); float qy=e.y+${f(E.T)}*e.x, q=sqrt(pow(abs(e.x)/${f(E.A)},${f(E.P || 1.8)})+pow(abs(qy)/(qy>0.?${f(E.U)}:${f(E.D)}),${f(E.Q || 2)})), len=max(length(e),1e-6), d=(q-1.)*len/max(q,.05), ball=smoothstep(max(px,.00012),-max(px,.00012),d), up=smoothstep(-.0004,.0004,qy), far=smoothstep(.80,.50,len/${f(E.r)}) /* all of it gone before the rim of the lids dips into the skin */, dw=smoothstep(.05,1.2,seaAt(vW)-vW.y); vec2 o=e/len; vec3 F=lidN(${v(a)}), U=lidN(${v(g)});
  vec2 tb=vec2(e.x/${f(E.A)}*.45,qy/${f((E.U + E.D) / 2)}*.62), tl=o*(-.60*smoothstep(.0008,-.0001,d)+${f(E.lip)}*G1(d-.0014,.0010)); tl*=mix(1.,.6,dw); float fd=d-${f(E.fold)}*mix(1.22,1.,up), fk=mix(${f(E.bag)},${f(E.brow)},up)*smoothstep(.35,.95,abs(o.y))*(1.-${f(E.torn || 0)}*smoothstep(-.7,.5,o.x*(up*2.-1.))); tl+=o*fk*(G1(fd+.0008,.0011)-G1(fd-.0008,.0011))*mix(.26,.42,up); tl*=far; vec3 S=N; N=normalize(N+F*mix(tl.x,tb.x,ball)+U*mix(tl.y,tb.y,ball));
  alb*=1.-(1.-ball)*far*(.45*smoothstep(.0012,.0,d)+.30*fk*G1(fd,.0011)); vec3 H=normalize(V+normalize(vec3(0.,1.,0.)+S*${f(E.sky || .9)})); float cat=smoothstep(.981,1.,dot(N,H)); vec3 wet=mix(vec3(.0045,.0038,.0036),vec3(${E.iris}),smoothstep(.42,.62,length(vec2(e.x/${f(E.A)},qy/${f(E.D)}*.85)))*(1.-.6*smoothstep(.80,1.,q))); wet=mix(wet,vec3(.26,.28,.29)*(1.+2.6*dw),cat*${f(.66 * E.glint)}); wet+=vec3(${f(.012 * E.line)})*G1(d+.0003,.00022)*(1.-up)*smoothstep(.0008,.0002,px); alb=mix(alb,wet,ball); rough=mix(mix(rough,.42,smoothstep(.0009,.0,d)),${f(E.dull)},ball); occ=mix(occ,${f(E.shade)}*(1.-.45*smoothstep(.55,1.,q)*up),ball); { float g=G1(d,.00020)*mix(.25,1.,up); rough=mix(rough,.7,g); occ*=1.-.8*g; alb*=1.-.6*g; } }`; };
/** The start of the skin text: the pictures read, noises in the body's own frame. w: how much is body skin at a fin's foot; tl: 1 on the tail, which is one skin with the body; sk: 1 on the body, fading out over the root of the flukes. */
const READ = `
 float s=-P.x, sd=vT.z; vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb; float w=part<.5||part>30.?1.:vT.w, tl=step(21.5,part)*step(part,22.5), sk=part<.5||part>30.?1.:tl*w; occ=mix(1.,.4+.6*M.a,w); rough=.55;
 vec3 n1=texture2D(uNoise,vec2(P.x*1.7,P.y*2.+P.z*1.3)+uVar.x).rgb, n2=texture2D(uNoise,vec2(P.x*8.,P.y*9.+P.z*6.)+uVar.x).rgb; vec4 n4=mix(texture2D(uNoise,P.xz*3.1+uVar.yz),texture2D(uNoise,vec2(s*2.9+uVar.y*7.,c.y*1.9+sd*.23+uVar.z)),part>.5?w:1.);
 if(sk>0.){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.004,.02,c.x)*sk; vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }`;

//     s     top     bottom   half width  roundness up, down  widest at
const BODY = [[0, -.0095, -.0105, 0, 2, 2, .5], [.003, -.0060, -.0146, .0040, 2, 2, .5], [.015, -.0016, -.0184, .0070, 2.2, 2.2, .5], [.035, .0020, -.0218, .0098, 2.2, 2.2, .5], [.054, .0046, -.0246, .0124, 2.1, 2.2, .5], [.0625, .0082, -.0264, .0154, 2, 2.2, .48], [.0700, .0147, -.0288, .0207, 2, 2.2, .48], [.0800, .0220, -.0322, .0277, 2, 2.2, .48], [.093, .0294, -.0370, .0352, 2, 2.2, .47], [.107, .0361, -.0420, .0412, 2, 2.1, .47], [.123, .0418, -.0474, .0469, 2, 2.1, .47], [.135, .0454, -.0508, .0502, 2, 2.1, .47], [.147, .0499, -.0541, .0533, 2, 2.1, .47], [.16, .0545, -.0575, .0565, 2, 2.1, .47], [.22, .0693, -.0705, .068, 2, 2.1, .48], [.3, .0795, -.081, .0755, 2, 2.1, .48], [.38, .083, -.085, .0765, 2, 2.1, .49], [.46, .081, -.082, .0715, 2, 2, .5], [.55, .073, -.0705, .0595, 2, 2, .5], [.64, .06, -.0545, .043, 1.9, 1.9, .5], [.73, .0475, -.0395, .0265, 1.7, 1.7, .5], [.82, .036, -.027, .0155, 1.5, 1.5, .5], [.87, .0292, -.0204, .0112, 1.42, 1.42, .5], [.9, .0245, -.0163, .0090, 1.4, 1.4, .5], [.92, .0208, -.0128, .0080, 1.42, 1.42, .5], [.94, .0161, -.0088, .0066, 1.45, 1.45, .5], [.96, .0101, -.0036, .0044, 1.5, 1.5, .5], [.976, .0045, .0014, .002, 1.5, 1.5, .5], [.983, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const LOFT = new Loft(BODY), ARM = arm([-.208, -.012, 0], .62), Y0 = foot(LOFT, ARM, -.02);
const FOOT = LOFT.hit([-.236, -.012, 0], ARM(1).up).p; // where the middle of the flipper's foot lies on the skin
/** The flipper as [backwards, outwards] in its own plane: broad at the root, swept, its front edge round, its rear edge a flat S, ending in a point; .16 long from the front of its root to the tip. */
const pec = l => l.map(([x, y]) => [x, Y0 + y]), PEC = { le: pec([[0, 0], [-.0120, .033], [-.0320, .067], [-.0590, .0965], [-.0865, .1140], [-.1075, .1225]]), te: pec([[-.0560, 0], [-.0660, .021], [-.0815, .049], [-.0985, .0790], [-.1090, .1030], [-.1105, .1205]]), hinge: .24, thick: .2, R: .014 };
/** The fin: a sickle on a wide foot, rising out of the back in a soft hollow. */
const DORSAL = { le: [[-.398, .0815], [-.436, .112], [-.474, .145], [-.512, .1705], [-.545, .1805]], te: [[-.553, .0715], [-.533, .087], [-.5255, .115], [-.5305, .147], [-.5475, .178]], thick: .13, R: .009 }, EYE = { s: .135, y: -.0072, r: .0085, A: .0035, U: .0018, D: .0019, T: .14, hi: .0009, fold: .0022, brow: .25, bag: .1, lip: .04, line: 0, glint: .30, dull: .20, shade: .5, iris: '.0105,.0082,.0068' };
/** Flukes seen from above: s of the front and the rear edge at a share a of the half span; they sweep back about 40 degrees, end in points, and the rear edge runs in to a notch. Stock and flukes are one skin (Build.tail). Span .235. */
const JOIN = .858, HALF = .1175, FRONT = (c => a => .9 + c(a)[0])(curve([[0, .0005], [.15, .0100], [.4, .0285], [.65, .0530], [.85, .0800], [.95, .0985], [.985, .1085], [1, .1135]])), REAR = (c => a => .9 + c(a)[0])(curve([[0, .0765], [.04, .0850], [.1, .0888], [.25, .0898], [.5, .0898], [.75, .0950], [.92, .1055], [.97, .1105], [1, .1135]]));
const plan = (F, R, h) => { const o = [[], []]; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, a = Math.abs(u); o[0].push([-F(a), u * h]); o[1].push([-R(a), u * h]); } return o; };
function geometry(q) { // q: 0 fine, 1 middle, 2 far
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(LOFT, n(118, 54, 26), n(21, 12, 7), 0, LOFT.u(JOIN)); stand(b, LOFT, DORSAL, { nu: n(20, 10, 5), nv: n(8, 5, 3), thick: DORSAL.thick, R: n(DORSAL.R, DORSAL.R, .003), part: 20, blend: n(.20, .20, .08) });
  for (const sd of [1, -1]) stand(b, LOFT, PEC, { ...ARM(sd), nu: n(20, 10, 5), nv: n(8, 5, 3), thick: PEC.thick, R: n(PEC.R, PEC.R, .004), bone: PEC.hinge, camber: .006, part: sd > 0 ? 1 : 2, blend: .22 });
  b.tail(LOFT, { s0: JOIN, ends: b.ends, h: HALF, front: FRONT, rear: REAR, web: .018, thick: a => .095 * (1 + 1.2 * Math.exp(-a * 6)), lift: () => .003, rings: n(25, 11, 7), split: n(8, 6, 99), seal: q === 2 });
  eyes(b, LOFT, EYE, n(20, 10, 6), LIDS[q]);
  return b.foot(b.geometry(), LOFT);
}
// ---- the skin: relief and paint worked out once into two pictures of one flank ----
/** A border line for the shader without a kink at its points (cubic pieces with shared slopes). */
const smooth = (name, pts) => { const n = pts.length - 1, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); let e = f(pts[n][1]); for (let i = n - 1; i >= 0; i--) { const [a, y] = pts[i], [b, z] = pts[i + 1], h = b - a; e = `x<${f(b)}?herm(clamp((x-${f(a)})/${f(h)},0.,1.),${f(y)},${f(z)},${f(m[i] * h)},${f(m[i + 1] * h)}):${e}`; } return `float ${name}(float x){ return ${e}; }`; };
const FORM = () => `
float herm(float t, float a, float b, float p, float q){ float u=t*t, w=u*t; return (2.*w-3.*u+1.)*a+(w-2.*u+t)*p+(3.*u-2.*w)*b+(w-u)*q; }
${smooth('ymo', [[0, -.0106], [.015, -.0109], [.03, -.0106], [.045, -.0097], [.06, -.0086], [.08, -.0076], [.092, -.0077], [.100, -.0086], [.108, -.0106], [.115, -.0130]])}
// the crease between beak and forehead: from the middle of the head, where the beak begins, back and down to the point of the drop round the eye
${smooth('cre', [[.055, .0090], [.062, .0066], [.070, .0043], [.081, .0016], [.094, -.0014], [.108, -.0040], [.122, -.0060], [.135, -.0072], [.148, -.0076]])}
float creD(vec3 p){ float x=p.x+.0035*exp(-p.z*p.z/5e-5), e=.003, k=(cre(x+e)-cre(x-e))/(2.*e); return (p.y-cre(x))/sqrt(1.+k*k); }
${glslCurve('top', BODY.map(r => [r[0], r[1]]))}
${glslCurve('bot', BODY.map(r => [r[0], r[2]]))}
// height above the keel as a share of the body's height there
float hgt(vec3 p){ float b=bot(p.x); return clamp((p.y-b)/max(top(p.x)-b,1e-4),0.,1.); }
float blow(vec3 p){ vec2 q=vec2(p.x-.156,p.z); return G(length(q)-.0042,.0009)*smoothstep(.0015,.0035,q.x); }
// cut: 1 everything, for the shading; 0 only the broad forms the mesh can follow
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 if(s<.2){ float d=p.y-ymo(s), in_=smoothstep(.108,.098,s), dc=creD(p), cr=smoothstep(.132,.118,s);
  h-=in_*cut*.00045*smoothstep(.0007,-.0003,d)*smoothstep(-.0075,-.0005,d); // the mouth: the upper lip stands a hair over the lower one, which runs out smoothly and catches no light
  h+=cr*(mix(.0012,.0016,smoothstep(.62,.90,v))*smoothstep(-.0002,.0028,dc)*smoothstep(.0150,.0030,dc)-mix(.0008,.0018,smoothstep(.62,.90,v))*G(dc+.0014,.0027)-cut*.0004*G(dc,.0011)); // the forehead stands over the beak along the crease, a V seen from above
  h-=cut*.0022*blow(p)*bk-.0006*G(s-.168,.006)*G(p.z,.01)*bk;                   // the blowhole, a low rim behind
  { float r=length(vec2(s-${f(EYE.s)},(p.y-(${f(EYE.y)}))*1.3)); h+=.0004*G(r,.011); } }
 h+=.0009*G(s-.24,.03)*G(v-.4,.12);                                             // shoulder over the flipper
 h-=.0014*smoothstep(.66,.82,s)*smoothstep(.87,.79,s)*G(v-.5,.17);               // the stock: hollow flanks between the keels
 h-=cut*.0012*G(p.z,.0016)*smoothstep(.62,.63,s)*smoothstep(.69,.68,s)*L;       // slit
 return h; }
// arch: upper edge of the pale front patch, from just above the eye, highest at .30, down to its rear tip. rear: upper edge of the grey rear flank. Between the two the cape hangs down as a V, its point at .485
${smooth('stripe', [[.07, -.0205], [.095, -.0265], [.12, -.0330], [.15, -.0400], [.18, -.0455], [.21, FOOT[1] + .001], [.25, FOOT[1]]])}
${smooth('under', [[.13, -.0235], [.15, -.0262], [.18, -.0295], [.21, -.0305], [.27, -.0310]])}
${smooth('arch', [[.04, .4], [.075, .42], [.1, .45], [.135, .505], [.15, .550], [.17, .583], [.2, .602], [.24, .611], [.3, .607], [.38, .545], [.44, .455], [.485, .355], [.52, .245], [.56, .09], [.6, -.1]])}
${smooth('rear', [[.4, -.1], [.45, .14], [.485, .33], [.52, .47], [.58, .62], [.65, .73], [.75, .85], [.85, .98], [.92, 1.15]])}
${smooth('hem', [[.06, .42], [.12, .40], [.145, .368], [.17, .325], [.2, .296], [.24, .280], [.3, .268], [.4, .25], [.485, .235], [.56, .22], [.65, .19], [.75, .14], [.85, .05], [.95, -.1]])}`;
// the colours are stored as they are; the alpha keeps where the front patch lies, so that each animal can have its own yellow
const PAINT = () => `
 float hh=hgt(p), d=p.y-ymo(s), bk=smoothstep(.8,.97,v), st=(texture2D(uNoise,vec2(s*.9,v*2.1),2.5).r-.5)*1.1+(texture2D(uNoise,vec2(s*2.3+.4,v*4.),2.5).g-.5)*.6;
 vec3 dark=vec3(.050,.047,.049), tan=vec3(.345,.268,.160), grey=vec3(.190,.179,.164), white=vec3(.42,.40,.355);
 /* the eye's line: from the drop round the eye down to where the mouth meets the crease; above it the grey side of the forehead, below it a pale band that narrows to nothing */
 float dc=creD(p), hd=smoothstep(.150,.118,s);
 float wa=mix(.026,.075,smoothstep(.485,.535,s)), a1=smoothstep(wa,-wa,hh-arch(s)); a1=mix(a1,smoothstep(.0012,-.0012,dc),hd);
 float wr=mix(.075,.12,smoothstep(.5,.7,s)), a2=smoothstep(wr,-wr,hh-rear(s)+st*.10*smoothstep(.5,.6,s));
 float wh=mix(.032,.10,smoothstep(.40,.56,s)), wa2=(noi(vec2(s*.9+.2,v*1.3)).g-.5)*.07+(noi(vec2(s*2.3+.6,v*5.)).r-.5)*.035, bel=smoothstep(wh,-wh,hh-hem(s)+wa2*smoothstep(.10,.2,s)) /* the patch ends below in a soft but clear edge, a slow wave in it */, root=smoothstep(.70,.90,s);
 vec3 back=grey*(1.+st*.42)*mix(1.,.62,smoothstep(.26,.74,hh)); back=mix(back,white*.50,.22*G(hh-.20-(s-.5)*.55,.17)*smoothstep(.49,.56,s)*smoothstep(.80,.64,s)); /* a pale streak runs up from the belly into the rear flank */
 al=dark*mix(1.,1.04,smoothstep(.55,.72,s)*(1.-root))*(1.-.3*G(s-.47,.07)*smoothstep(.66,.42,hh)); /* darkest in the point of the V */ al*=1.-.50*smoothstep(.13,.24,s)*smoothstep(.56,.44,s)*smoothstep(.31,.02,hh-arch(s)+wa2*.9); /* and a darker band over the front patch */ al=mix(al,back,a2);
 { float q=clamp((hh-hem(s))/max(arch(s)-hem(s),.05),0.,1.); float ct=smoothstep(-.20,.14,q+st*.10); al=mix(al,mix(vec3(.390,.345,.258),vec3(.334,.265,.164)*mix(.90,1.04,smoothstep(.05,.85,q+st*.2)),ct)*(1.+st*.12),a1); al=mix(al,vec3(.40,.345,.250),.45*a1*G(q-1.,.07)); float cl=(texture2D(uNoise,vec2(s*1.5+.7,v*1.1+s*.5),4.).b-.5)*2.6+(texture2D(uNoise,vec2(s*2.6+.15,v*2.9-s*.8),3.).g-.5)*.14; al*=1.+a1*cl*.26; al=mix(al,vec3(.268,.246,.212),a1*clamp(.30*smoothstep(.42,.04,q+cl*.35)+.26*smoothstep(.05,.45,cl),0.,.5)); /* uneven: clouds and streaks of grey, most along its lower edge */ } /* ochre along its upper edge, fading to cream below */
 al=mix(al,white,bel*(1.-smoothstep(.70,.84,s))); al=mix(al,dark*1.05,root*.92)*(1.-.35*smoothstep(.84,.93,s)); /* the tail root as dark as the flukes */
 sheen=a1*(1.-bel)*smoothstep(.09,.16,s);
 al=mix(al,vec3(.135,.128,.120),.42*G(hh-hem(s)+.055+wa2,.030)*smoothstep(.33,.331,s)*smoothstep(.60,.40,s));
 if(s<.33){ float beak=smoothstep(.0650,.0580,s-abs(p.z)*.35*step(0.,d)), pale=a1*hd; al=mix(al,mix(vec3(.085,.080,.075),vec3(.165,.153,.135),smoothstep(.112,.170,s)),max(pale*.95,a1*smoothstep(.180,.142,s)*.9)*(1.-bel*.4));
  al=mix(al,mix(vec3(.077,.072,.071),dark*1.1,smoothstep(.55,.95,hh)),(1.-a1)*smoothstep(.185,.100,s)); /* forehead: its side a grey half as light again as the cape, coming in over .085 so that no edge stands over the eye */
  /* the beak: ridge and lips dark, its sides a paler grey that runs back under the crease to below the eye */ float uw=mix(.0004,.0070,smoothstep(.096,.114,s)), up=smoothstep(-uw,uw,d), side=mix(.60,1.,smoothstep(.02,.06,s));
  { float rd=smoothstep(.46,.68,v+(n2.g-.5)*.10), q=smoothstep(.0008,-.0008,dc)*smoothstep(.128,.098,s); al=mix(al,mix(mix(vec3(.086,.079,.073),vec3(.128,.118,.108),smoothstep(.050,.088,s))*side,dark*.80,rd),q*up); }
  { float jaw=smoothstep(.118,.070,s+(n2.g-.5)*.012)*(1.-up); al=mix(al,mix(vec3(.138,.129,.117)*side,vec3(.075,.070,.067),smoothstep(-.0085,-.0125,d)*smoothstep(.075,.035,s)),jaw); }
  { float lp=max(G(d-.0008,.0026)*.92,G(d+.0012,.0032)*.92)*smoothstep(.100,.066,s); al=mix(al,dark*.75,lp); al=mix(al,dark*.40,.95*G(d,.00085)*smoothstep(.112,.100,s)); } /* the lips dark, the mouth itself one thin darker line that ends at .72 of the way to the eye */
  al=mix(al,dark*.9,.85*smoothstep(.020,.007,s+(n2.r-.5)*.008)); al=mix(al,vec3(.235,.205,.155),.85*smoothstep(.0002,-.0030,d)*smoothstep(.013,.004,s+(n2.r-.5)*.010)); /* its tip dark, the point of the lower jaw paler */
  al=mix(al,vec3(.185,.176,.168),.50*G(dc-.0044,.0030)*smoothstep(.150,.128,s)*smoothstep(.054,.062,s)); /* a pale line above the crease, from the beak to over the eye */
  { float t=clamp((s-.115)/.022,0.,1.), hw=.0051*sqrt(t)*(.45+.55*t); float dr=smoothstep(.0016,-.0014,(s<.137?abs(dc)-hw:length(vec2((s-.137)*.60,dc))-.0051))*smoothstep(.112,.122,s), ln=G(dc+.0002,.00085+.0007*smoothstep(.090,.125,s))*smoothstep(.054,.060,s)*smoothstep(.130,.122,s)*mix(.80,.66,smoothstep(.062,.080,s)); al=mix(al,dark*.30,max(ln,.30*G(dc+.0008,.0030)*smoothstep(.058,.075,s)*smoothstep(.140,.128,s))); al=mix(al,vec3(.0110,.0095,.0090),dr); } /* the black drop round the eye, its point to the front; from there a thin soft line runs on along the crease and is sharp again where the beak begins */
  { vec2 r=vec2((s-.214)/.020,(p.y+${f(-FOOT[1])})/.0100); al=mix(al,dark*1.8,.8*smoothstep(1.8,.4,length(r)+(n2.g-.5)*.35)); vec2 r2=vec2((s-.240)/.030,(p.y+${f(-FOOT[1])})/.0075); al*=1.-.34*smoothstep(1.7,.3,length(r2)+(n2.r-.5)*.5); } /* the skin before the foot of the flipper is as dark as the front of its root */
  float sb=p.y-stripe(s), sw=mix(.0028,.0060,smoothstep(.10,.20,s)); al=mix(al,dark*1.7,.62*G(sb+(n2.r-.5)*.002,sw)*smoothstep(.075,.115,s)*smoothstep(.245,.215,s)); /* a second, fainter band from the eye back over the flipper, along the lower edge of the patch */ al=mix(al,vec3(.135,.128,.120),.42*G(hh-hem(s)+.055+wa2,.030)*smoothstep(.15,.20,s)); /* the stripe from the lower jaw to the flipper */
  al*=1.-(.32+(n1.g-.5)*.16)*G(p.y-under(s)+(n2.r-.5)*.0016,.0044)*smoothstep(.132,.154,s)*smoothstep(.262,.215,s); /* under the patch a soft grey band from near the eye back over the flipper, a light streak above it */
  al*=1.-.8*blow(p)*bk; }`;
const KINDOF = { K: { eye: EYE }, G: { form: FORM, paint: PAINT }, body: LOFT, baked: null };
// uWho: x how yellow its patch is, y age (0 young, 1 old, -1 a calf), z how pale the middle of its fin is, w a number of its own
const SKIN = READ + `
 rough=mix(rough,.44,mix(.7,.25,smoothstep(.45,.6,s))*smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.15,.75,n1.g*.7+n1.r*.3)); /* wet: the sky as a narrow torn sheen where the skin looks up */
 /* just out of the water a sheet still lies on top: a sharp, bright mirror of the sky, torn into a few tongues, gone in a second or two */ float wetS=sk>.01?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 /* each its own: the patch from cream to ochre, the cape lighter or darker, the young paler and softer, one in ten with a faded pattern */ float pat=A.a*w, young=step(uWho.y,-.5), fade=step(.9,uVar.w)*.45*(1.-young)+.12*(1.-smoothstep(0.,.4,uWho.y));
 hide=mix(hide,mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.04,1.,.93),.75),pat*.6*(1.-uWho.x)); hide*=mix(1.,mix(1.12,.96,uWho.x),pat); hide*=mix(mix(.82,1.22,uVar.x),1.,smoothstep(.05,.13,hide.g)); { float kb=smoothstep(.022,.042,hide.g); /* the black drop of the eye and the mouth stay black in the pale ones too */ hide=mix(hide,vec3(.17,.165,.158),fade*.6*kb); hide=mix(hide,hide*1.15+vec3(.055,.052,.050),young*kb); } hide=mix(hide,vec3(dot(hide,vec3(.3,.5,.2)))*vec3(1.05,1.,.92),young*pat*.8); /* a calf: cream without yellow, its cape a middle grey */ hide*=1.+(n1.r-.5)*.26+(n2.r-.5)*.08+(n4.b-.5)*.10; hide*=1.-.05*pat*smoothstep(.05,1.2,seaAt(vW)-vW.y); /* pale skin against the water beside it: about five times as bright in photographs */
 hide=mix(hide,vec3(dot(hide,vec3(.3,.6,.1)))*vec3(1.08,1.,.86),.7*pat*smoothstep(.2,2.5,seaAt(vW)-vW.y)); /* the yellow is lost within the first metres of water: without this the patch turned lime green */
 { float up=vW.y-seaAt(vW), lit=clamp(dot(N,uSunDir)*2.,0.,1.)*uShade; hide=mix(hide,hide*vec3(1.22,1.,.86),.62*pat*(1.-young)*smoothstep(0.,.03,up)*mix(1.,.25,lit)); /* in the shade the patch has only blue light from the sky and green light from the sea, which turned its ochre olive; the eye, and a camera, take that light for white */
  if(up>0.) gSea-=.13*smoothstep(0.,.025,up); } /* skin that is out carries no tint of the water: the shared light starts it a hand above the sea */
 vec3 fin=vec3(.052,.049,.050)*mix(.82,1.22,uVar.x)*(1.+(n1.r-.5)*.16); fin=mix(fin,vec3(.17,.165,.158),fade*.6); fin=mix(fin,fin*1.15+vec3(.055,.052,.050),young); /* as the skin of the stock, so that the flukes grow out of it without a step */ { float dw=smoothstep(.05,1.2,seaAt(vW)-vW.y); hide*=1.-.62*dw*smoothstep(.17,.07,hide.g)*smoothstep(.008,.032,hide.g); hide=mix(hide,max(hide,vec3(.0150,.0135,.0125)),dw*w*smoothstep(.0088,.0050,length(vec2((s-.133)*.55,P.y+.0073)))); /* the drop round the eye is near black, a hair paler than the eye */ fin*=1.-.45*dw; } /* a dark back under water: in photographs a fifth to a half brighter than the water beside it */ alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; /* fins: dark at the front edge and the tip; the middle of the dorsal fin pale in about one animal in three */ if(part>19.5&&part<20.5) fin=mix(fin*.78,vec3(.112,.108,.104),smoothstep(.62,.9,uWho.z)*smoothstep(.06,.50,v)*smoothstep(1.02,.55,v)*smoothstep(.85,.30,u)*smoothstep(-.02,.30,u)*(.65+.3*n1.g));
  float root=0.; if(part<2.5){ vec3 k2=texture2D(uNoise,vec2(v*.24,u*.60+sd*.31)+uVar.xy,3.).rgb, k3=texture2D(uNoise,vec2(v*.9,u*2.2+sd*.31)+uVar.yz,2.5).rgb; /* noises in the blade's own plane: read by place they draw a grain along it */ float e=(k2.g-.5)*.22+(k3.r-.5)*.02; root=smoothstep(.22,-.24,v+u*.95-.46+e*1.25); /* a dark blotch at the front of the root that runs out unevenly over the first third */ fin=mix(fin,mix(vec3(.270,.250,.212),vec3(.215,.194,.160),smoothstep(.0,.55,u))*mix(.86,1.12,smoothstep(.25,.75,k2.r*.88+k3.g*.12)),(.42+.36*uWho.w)*smoothstep(-.10,.72,v-.05+e*1.6)*smoothstep(1.55,.70,v+e*1.4)*smoothstep(1.10,.42,u+e*1.3)*(1.-.85*root)*(1.-.6*young)); } /* flippers: a pale field inside a dark edge, paler in some */
  if(part<19.5||tl>.5){ float k=part<2.5?1.-w:smoothstep(.03,.35,u)*(1.-w); fin*=1.-.32*k; occ*=1.-.42*k; float dp=smoothstep(.02,.4,seaAt(vW)-vW.y); fin*=1.-(tl>.5?.2:.42)*k*dp; if(tl>.5&&N.y>0.) N=normalize(N+vec3(V.x,0.,V.z)*2.*k*dp); /* a thin dark blade seen nearly edge on: no net of light on it, never brighter than the water behind */ } /* level blades take the full light from above: without this they shine like paper beside the dark flank under water */
  { float ho=w*(1.-w)*4.*(1.-tl), ar=1.-step(2.5,part); alb=mix(fin,hide,mix(w,smoothstep(.42,1.,w+(part<2.5?.18*sin(vB.w*9.+uVar.x*6.)*(1.-w):0.)),ar) /* on a flipper the paint of the belly ends before the blade turns to the light, else a bright ridge crosses the root */)*(1.-.42*root*smoothstep(1.,.75,w)*smoothstep(-.35,.45,w)); alb*=1.-.38*ar*ho*smoothstep(.02,.4,seaAt(vW)-vW.y); thin=.04*v*(1.-w); occ*=mix(1.,mix(.75,.84,ar),ho); rough=mix(rough,.85,max(ho*(1.-.6*ar),.9*root)); } }
 { rough+=(n2.g-.5)*.05+(n1.b-.5)*.10;
  /* tooth rakes: three to five thin lines, pale on the cape and dark on the patch, a few groups on a grown animal */ vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5&&tl*w<.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float few=mix(.10,.34,uWho.y), sp=px*uLen; vec2 k1=lifeRakes(m*1.6,.42,few,uVar.z*61.+sd*17.,sp*1.6); float rk=k1.x*(.3+.5*k1.y); alb=mix(alb,mix(alb*1.6+.01,alb*.6,smoothstep(.12,.22,alb.g)),rk*.6);
  sp=px*uLen;${marks(1.25,.085)}
  float dry=vSea-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,0.),alb,rough); /* smooth as a wet tyre: no pores, no beads; a torn film of water */ }
${EYEFN(EYE, LOFT)}
 `;
const MOVE = `vT=aT; if(part==22) l+=normal*(textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w; if(part==0||part==40){ l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);
 float k=smoothstep(.75,1.,uWho.y)*step(.5,uWho.z), x=(s-.745)/.075; l.y-=.0045*k*exp(-x*x)*smoothstep(.855,.79,s)*smoothstep(.5,.05,aT.y); } /* old males: a hump under the tail stock, behind the vent */
 if(uWho.y<-.5&&s<.3){ float q=smoothstep(.3,.06,s); l.x-=.010*smoothstep(.055,0.,s); l.yz*=1.+.10*q; } /* a calf: short beak, large round head */`;
const hinge = [...ARM(1).place((PEC.le[0][0] + PEC.te[0][0]) / 2, Y0, 0), PEC.hinge];

/** The parts of the kind that are its own shape and skin; how it moves stays with the entry in cetacean.js. */
export const DOLPHIN = {
  body: BODY, dorsal: [DORSAL.le, DORSAL.te, DORSAL.thick], pec: { at: [-.208, -.012, 0], hinge: PEC.hinge }, eye: EYE, wet: .16, flukes: plan(FRONT, REAR, HALF),
  tuck: [.2, .3, .35], // the flippers lie back against the chest: raised, swept back (radians), share of their trim that is left
  build: geometry,
  material: (shared, life) => own(shared, life, hinge, plan(FRONT, REAR, HALF), SKIN, MOVE, KINDOF),
  /** Who this one is, from its length and its number. */
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(h(1), L < 1.5 ? -1 : sstep(1.75, 2.15, L + (h(2) - .5) * .2), h(3), h(4)); },
};

// ================ Harbour porpoise (Phocoena phocoena) ================
// Small and stout, no beak: a short blunt snout under a full forehead, a short mouth that climbs towards the eye, dark lips and chin, oval flippers, a low triangular fin on .45 to .585,
// flukes .215 across with short round tips. Dark brown-grey above, a soft grey cloud on the flank, white below; all borders run into one another over a hand's width.
//      s     top     bottom   half width  roundness up, down  widest at
const P_BODY = [[0, -.0120, -.0120, 0, 2, 2, .5], [.0012, -.0048, -.0179, .0071, 2, 2, .5], [.004, .0012, -.0211, .0124, 2, 2, .5], [.008, .0080, -.0243, .0176, 2, 2, .49], [.014, .0168, -.0281, .0233, 2.1, 2, .48], [.022, .0266, -.0327, .0293, 2.15, 2, .47], [.032, .0363, -.0380, .0358, 2.17, 2, .47], [.046, .0472, -.0448, .0438, 2.14, 2, .47], [.064, .0576, -.0518, .0516, 2.1, 2, .47], [.085, .0664, -.0590, .0583, 2.05, 2, .48], [.11, .0735, -.0655, .0650, 2, 2, .48], [.15, .0812, -.0745, .0726, 2, 2, .48], [.22, .0882, -.0850, .0812, 2, 2, .48], [.3, .0925, -.0905, .0850, 2, 2, .49], [.38, .0930, -.0890, .0830, 2, 2, .5], [.46, .0893, -.0820, .0755, 2, 2, .5], [.55, .0790, -.0695, .0625, 1.95, 2, .5], [.65, .0635, -.0530, .0448, 1.85, 1.9, .5], [.75, .0475, -.0372, .0284, 1.7, 1.75, .5], [.82, .0370, -.0268, .0182, 1.55, 1.6, .5], [.875, .0288, -.0190, .0118, 1.42, 1.45, .5], [.91, .0228, -.0135, .0090, 1.4, 1.42, .5], [.94, .0166, -.0084, .0072, 1.45, 1.45, .5], [.965, .0104, -.0036, .0046, 1.5, 1.5, .5], [.985, .0046, .0014, .002, 1.5, 1.5, .5], [.992, .003, .003, 0, 1.5, 1.5, .5], [1, .003, .003, 0, 1.5, 1.5, .5]];
const P_LOFT = new Loft(P_BODY), P_ARM = arm([-.168, .004, 0], .72), P_Y0 = foot(P_LOFT, P_ARM, -.02);
/** The flipper: an oval paddle with a round tip, swept back. */
const P_PEC = { le: [[0, 0], [-.0080, .024], [-.0245, .050], [-.0470, .0738], [-.0680, .0895], [-.0840, .0970], [-.0955, .0992]].map(([x, y]) => [x, P_Y0 + y]), te: [[-.046, 0], [-.0600, .017], [-.0790, .0375], [-.0950, .0585], [-.1042, .0755], [-.1048, .0890], [-.0990, .0984]].map(([x, y]) => [x, P_Y0 + y]), hinge: .195, thick: .2, R: .013 };
/** The fin: a low triangle, its front edge a little hollow below, its tip blunt, its rear edge steep with a shallow hollow. */
const P_DORSAL = { le: [[-.440, .0890], [-.474, .1060], [-.505, .1265], [-.530, .1435], [-.547, .1540], [-.5610, .1580]], te: [[-.5960, .0700], [-.5830, .0830], [-.5745, .0985], [-.5702, .1150], [-.5692, .1310], [-.5700, .1440], [-.5662, .1553]], thick: .15, R: .010 };
const P_EYE = { s: .101, y: .0030, r: .0112, A: .0033, U: .0016, D: .0023, T: .18, P: 2, Q: 1.4, torn: .85, hi: .0010, fold: .0029, brow: .6, bag: .45, lip: .12, line: .5, glint: .85, sky: 1.5, dull: .15, shade: .8, iris: '.0150,.0110,.0080' }, P_JOIN = .868, P_HALF = .1075;
const P_FRONT = (c => a => .9 + c(a)[0])(curve([[0, .0015], [.15, .0115], [.4, .0315], [.65, .0555], [.82, .0735], [.92, .0860], [.97, .0945], [1, .1030]])), P_REAR = (c => a => .9 + c(a)[0])(curve([[0, .0850], [.035, .0935], [.1, .0985], [.25, .1010], [.5, .1015], [.75, .1045], [.9, .1085], [.965, .1085], [1, .1030]]));
function porpoise(q) {
  const b = new Build(), n = (a, c, d) => [a, c, d][q]; b.skin(P_LOFT, n(104, 44, 22), n(20, 11, 6), 0, P_LOFT.u(P_JOIN)); stand(b, P_LOFT, P_DORSAL, { nu: n(20, 9, 4), nv: n(8, 5, 3), thick: P_DORSAL.thick, R: n(P_DORSAL.R, P_DORSAL.R, .003), part: 20, blend: n(.24, .24, .08) });
  for (const sd of [1, -1]) stand(b, P_LOFT, P_PEC, { ...P_ARM(sd), nu: n(20, 9, 4), nv: n(8, 5, 3), thick: P_PEC.thick, R: n(P_PEC.R, P_PEC.R, .004), bone: P_PEC.hinge, camber: .008, part: sd > 0 ? 1 : 2, blend: .24 });
  b.tail(P_LOFT, { s0: P_JOIN, ends: b.ends, h: P_HALF, front: P_FRONT, rear: P_REAR, web: .02, thick: a => .1 * (1 + 1.2 * Math.exp(-a * 6)), lift: () => .003, rings: n(25, 10, 7), split: n(8, 5, 99), seal: q === 2 });
  eyes(b, P_LOFT, P_EYE, n(20, 10, 6), LIDS[q]);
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
float blow(vec3 p){ vec2 q=vec2(p.x-.077,p.z); /* the hole itself lies at .083: a guess between one oblique photograph (.07 to .08) and the written source (.10) */ return G(length(q)-.0085,.0010)*smoothstep(.003,.006,q.x); }
// the grey band from the corner of the mouth down and back to the flipper
${smooth('band', [[.06, -.0165], [.078, -.0180], [.095, -.0275], [.115, -.0370], [.14, -.0420], [.17, -.0440], [.21, -.0450]])}
float relief(vec2 c, vec3 p, float cut){
 float h=0., s=p.x, v=c.y, bk=smoothstep(.8,.97,v), L=low(c);
 if(s<.2){ float d=lipd(p), in_=smoothstep(.0755,.064,s);
  h+=in_*(-cut*.00045*smoothstep(.002,.016,s)*smoothstep(.0007,-.0003,d)*smoothstep(-.0070,-.0005,d)+.0003*G(d-.0035,.0030)); // the mouth: the upper lip a flat pad that stands a hair over the lower one
  h-=cut*.0003*G(length(vec2(s-.0745,p.y+.0043)),.0030);
  h+=.0006*G(s-.093,.008)*G(p.z,.014)*bk-.0008*G(s-.081,.010)*G(p.z,.016)*bk-cut*.0026*blow(p)*bk; // the blowhole, a crescent open to the front, in a shallow dish
  vec2 e=vec2(s-${f(P_EYE.s)},p.y-(${f(P_EYE.y)})); h+=.0007*G(length(e*vec2(1.,1.2)),.013); } /* the eye in a low mound */
 h+=.0010*G(s-.215,.03)*G(v-.40,.12); // shoulder over the flipper
 h-=.0016*smoothstep(.62,.8,s)*smoothstep(.96,.88,s)*G(v-.5,.17); // the stock: hollow flanks between the keels
 h-=cut*.0014*G(p.z,.0018)*smoothstep(.61,.62,s)*smoothstep(.68,.67,s)*L; // slit
 h+=smoothstep(.05,.2,s)*smoothstep(.95,.8,s)*(noi(vec2(s*2.6,v*.9)).r-.5)*.0005;
 return h; }
// where the dark of the back ends and where the white of the belly begins, as shares of the height
${smooth('cape', [[0, .45], [.03, .51], [.07, .60], [.12, .68], [.2, .73], [.3, .69], [.4, .60], [.5, .49], [.6, .37], [.7, .25], [.8, .10], [.88, -.12], [1, -.5]])}
${smooth('hem', [[0, .22], [.04, .27], [.08, .33], [.12, .37], [.18, .37], [.26, .33], [.36, .27], [.5, .23], [.62, .19], [.72, .12], [.82, .01], [.9, -.2], [1, -.6]])}`;
const P_PAINT = () => `
 float hh=hgt(p), d=lipd(p), bk=smoothstep(.8,.97,v), L=low(c);
 /* broad soft clouds, as wide as they are long */
 vec2 fq=vec2(s,v*.27); vec4 f1=texture2D(uNoise,fq*vec2(1.7,2.6)+vec2(0.,s*-.3),3.4), f2=texture2D(uNoise,fq*vec2(4.6,7.)+.3,3.2), f3=noi(fq*vec2(11.,19.)+.6); float fk=((f1.r-.5)*.20+(texture2D(uNoise,fq*2.3+.1,4.).b-.5)*.16+(f2.g-.5)*.04)*smoothstep(.01,.08,s), face=smoothstep(.20,.09,s);
 vec3 dark=vec3(.0470,.0405,.0375)*(1.+(n1.g-.5)*.3*smoothstep(.01,.08,s))*mix(1.,.92,face), mid=vec3(.170,.155,.144)*(1.+(f1.g-.5)*.3)*mix(1.,1.15,face), pale=mix(vec3(.45,.425,.385),vec3(.65,.625,.578),smoothstep(.20,.12,s));
 float up=smoothstep(mix(-.23,-.44,smoothstep(.26,.12,s)),mix(.20,.24,face),hh-cape(s)+fk*mix(1.,.4,face)), far=smoothstep(.38,.50,s), fle=(smoothstep(.52,.80,f3.r+(f2.r-.5)*.4)-smoothstep(.48,.20,f3.r+(f2.r-.5)*.4))*(1.-face), hw=mix(mix(.150,.105,face),clamp(.042/max(top(s)-bot(s),.01),.15,.44),far), lo=smoothstep(hw,-hw*mix(1.,.62,far),hh-hem(s)+fk*mix(mix(.7,.3,face),.70,far)-fle*mix(.022,.10*hw,far));
 mid*=mix(1.,.72,G(hh-cape(s)+.10,.12))*mix(1.,1.18,smoothstep(.12,.2,s)*smoothstep(.45,.25,s)*G(hh-.52,.13)); /* the cloud is palest between flipper and fin */
 al=mix(mid,dark,up); al=mix(al,pale,lo);
 if(s<.26){ vec3 lipc=vec3(.0185,.0168,.0168);
  float sf=mix(.0004,.010,smoothstep(.066,.088,s)), th=smoothstep(.008,-.008,s-.078-(p.y+.045)*.30)*smoothstep(-.0040,-.0120,d)*smoothstep(.018,.032,s); /* throat: white to a round rear edge under the corner of the mouth */
  al=mix(al,pale*1.04,th*.9); al=mix(al,mid*.92,.75*(1.-th)*smoothstep(-.016,-.0060,d)*smoothstep(sf,-sf,d)*smoothstep(.112,.085,s)*(1.-up)); /* the lower lip grey */
  { float b=p.y-band(s), w=mix(.0026,.0034,smoothstep(.08,.17,s))+(n2.g-.5)*.0008, in1=smoothstep(.064,.080,s); al=mix(al,mid*mix(1.,1.30,smoothstep(.09,.21,s)),smoothstep(-.0110,.0100,b)*in1*smoothstep(.255,.095,s)*(1.-up)); al=mix(al,vec3(.300,.280,.257),.45*G(b-.0150,.0100)*smoothstep(.074,.098,s)*smoothstep(.20,.165,s)); al=mix(al,dark*1.55,.36*G(b,w)*smoothstep(.066,.088,s)*smoothstep(.215,.172,s)); } /* the soft grey band from the corner of the mouth to the flipper: white below it, the grey of the cheek runs into it from above */
  { float ro=length(vec2((s-.168)/.013,(p.y+.0490)/.0060)); al=mix(al,dark*1.7,.72*smoothstep(1.8,.3,ro+(n2.g-.5)*.3)); float r2=length(vec2((s-.196)/.028,(p.y+.0500)/.0080)); al*=1.-.30*smoothstep(1.7,.3,r2+(n2.r-.5)*.5); } /* dark only before the foot of the flipper, where the stripe from the mouth ends; over the blade the skin is pale */
  float en=(noi(vec2(p.y*7.+.2,p.z*7.+s*4.)).r-.5)*.35, sn=max(smoothstep(1.45,.55,length(vec2(p.z/.0215,(d+.0040)/.0082))+en)*smoothstep(.055,.031,s),smoothstep(1.30,.70,length(vec2(p.z/.0120,(d-.0025)/.0095))+en)*smoothstep(.030,.015,s)); al=mix(al,lipc*1.15,.90*sn); /* the dark spot on the tip: small over the lip, wider on the chin, its edge soft */
  al=mix(al,lipc*.8,mix(.92,.62,smoothstep(.018,.042,s))*max(G(d,mix(.00105,.00070,smoothstep(.018,.042,s))),.55*G(d+.0011,.0013)*smoothstep(.042,.018,s))*smoothstep(.0765,.060,s));
  vec2 e=vec2(s-${f(P_EYE.s)},p.y-(${f(P_EYE.y)})); float r=length(vec2(e.x*.75,e.y+e.x*.25))*(1.+(n2.g-.5)*.3); al*=1.-.30*smoothstep(.0150,.0020,r); /* a dusky ground that fades into the grey */
  al*=1.-.85*blow(p)*bk; }
 sheen=lo;`;
const P_KIND = { K: { eye: P_EYE }, G: { form: P_FORM, paint: P_PAINT }, body: P_LOFT, baked: null };
// uWho: x how dark and brown it is, y age, z nicks in the fin, w a number of its own
const P_SKIN = READ + `
 rough=mix(.52,.40,smoothstep(.3,.62,N.y)*smoothstep(.97,.8,N.y)*smoothstep(.15,.75,n1.g*.7+n1.r*.3));
 float wetS=sk>.01?lifeSheet(N,vW,s,c.y,sd,px,uLen,uFresh,uVar.x)*sk:0.; rough=mix(rough,.13,wetS);
 vec3 tone=mix(vec3(1.18,1.16,1.15),vec3(.82,.79,.76),uWho.x)*(1.+(n1.r-.5)*.18+(n2.r-.5)*.07); hide*=mix(tone,vec3(1.),smoothstep(.12,.35,hide.g));
 hide=mix(hide,min(hide,vec3(.0205,.0185,.0185)),smoothstep(.0016,.0006,s)*w); hide*=1.+.7*smoothstep(.05,1.2,seaAt(vW)-vW.y)*w*G1(s-.040,.026)*smoothstep(.023,.034,hide.g)*smoothstep(.10,.055,hide.g); /* the sides of the snout look forward into dark water: held at the grey of the forehead */ /* the point where the skin's map runs together would stand on the lip as a small pale spot */ vec3 fin=vec3(.0400,.0350,.0330)*tone; { float dw=smoothstep(.05,1.2,seaAt(vW)-vW.y); float fc=smoothstep(.30,.10,s)*w, dk=smoothstep(.110,.035,hide.g); hide=mix(hide*(1.-.62*dw*dk*(1.-.95*fc)),vec3(.125,.112,.102),.17*dw*fc*dk*smoothstep(.030,.052,hide.g)) /* the face stays a soft grey under water, only the tip of the snout is near black */; fin*=1.-.45*dw; hide*=1.+.42*dw*w*smoothstep(.20,.38,hide.g)*smoothstep(.25,-.35,N.y); /* the white underside is lit back from below */ } /* a dark back under water: in photographs a fifth to a half brighter than the water beside it */ alb=hide;
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; vec3 k2=vec3(.5), k3=vec3(.5); if(part<2.5){ k2=texture2D(uNoise,vec2(v*.24,u*.60+sd*.31)+uVar.xy,3.).rgb; k3=texture2D(uNoise,vec2(v*.9,u*2.2+sd*.31)+uVar.yz,2.5).rgb; } fin*=1.+(n4.g-.5)*(part<2.5?.08:.25); if(part>19.5&&part<20.5) fin*=mix(.40,.48,smoothstep(-.02,.24,v)); /* the back fin nearly black, darker than the back below it */ if(part<2.5) { fin*=1.18+(k2.r-.5)*.9+(k3.g-.5)*.35; fin=mix(fin,fin*1.45+.011,(.5+.5*uWho.w)*smoothstep(.10,.50,u)*smoothstep(1.,.80,u)*smoothstep(-.05,.30,v)*smoothstep(1.02,.70,v)); fin*=(1.-.30*smoothstep(.16,.02,u))*(1.-.38*smoothstep(.34,.04,v+(k2.g-.5)*.3))*(1.-.25*smoothstep(.80,1.,max(u,v)))*(1.-.24*smoothstep(.05,1.2,seaAt(vW)-vW.y)); } /* the paddle: a worn, cloudy grey field, dark at its front edge and tip */
  if(part>19.5&&part<20.5){ vec2 hn=lh(vec2(uWho.w*91.,uWho.z*57.)); float dp=(.035+.045*hn.y)*step(.95,uWho.z), t=(u-(.35+.35*hn.x))/.035; if(v>1.-dp*sqrt(max(1.-t*t,0.))) discard; }
  if(part<19.5||tl>.5){ float k=part<2.5?1.-w:smoothstep(.03,.35,u)*(1.-w); fin*=1.-(part<2.5?.12:.30)*k; if(part<2.5) fin*=1.-.26*smoothstep(.35,.95,N.y); occ*=1.-(part<2.5?.22:.4)*k; /* held flat it shines like the back, seen from above it is darker than that */ float dp=smoothstep(.02,.4,seaAt(vW)-vW.y); fin*=1.-.2*k*dp; if(tl>.5&&N.y>0.) N=normalize(N+vec3(V.x,0.,V.z)*1.6*k*dp); } /* level blades take the full light from above: held back, or they shine like paper under water */
  { float ho=w*(1.-w)*4.*(1.-tl), ar=1.-step(2.5,part); alb=mix(fin,hide,mix(w,smoothstep(.30,1.,w+(k2.g-.5)*.22),ar))*(1.-.20*ar*smoothstep(.40,.10,u)*smoothstep(1.,.75,w)*smoothstep(-.35,.45,w)); thin=.04*v*(1.-w); if(part>19.5&&part<20.5){ rough=mix(.72,rough,w); thin=0.; } occ*=mix(1.,.8,ho*(1.-.8*ar)); rough=mix(rough,.8,ho*(1.-.6*ar)); } }
 { rough+=(n2.g-.5)*.05+(n1.b-.5)*.10; vec2 m=vec2(s,c.y*max(length(P.yz),.02)*3.1+sd*.37)*uLen; if(part>.5&&tl*w<.5) m=vec2(P.x-P.y*.6,P.y+P.z)*uLen; float sp=px*uLen; vec3 a0=alb; vec2 k1=lifeRakes(m*1.6,.42,mix(.10,.24,uWho.y),uVar.z*61.+sd*17.,sp*1.6); alb=mix(alb,alb*1.5+.010,k1.x*(.3+.6*k1.y)*.6);
${marks(1.,.05,'*smoothstep(.040,.080,s)')} alb=mix(alb,a0,smoothstep(.05,1.2,seaAt(vW)-vW.y)*smoothstep(.25,.12,s)*w);
  float dry=vSea-vW.y; if(dry<0.) lifeFilm(N,vW,P,px,uLen,-dry,vec4(1.,.3,rough,0.),alb,rough); }
${EYEFN(P_EYE, P_LOFT)}
 `;
const P_HINGE = [...P_ARM(1).place((P_PEC.le[0][0] + P_PEC.te[0][0]) / 2, P_Y0, 0), P_PEC.hinge];
export const PORPOISE = {
  body: P_BODY, dorsal: [P_DORSAL.le, P_DORSAL.te, P_DORSAL.thick], pec: { at: [-.168, .004, 0], hinge: P_PEC.hinge }, eye: P_EYE, flukes: plan(P_FRONT, P_REAR, P_HALF), build: porpoise,
  material: (shared, life) => own(shared, life, P_HINGE, plan(P_FRONT, P_REAR, P_HALF), P_SKIN, 'vT=aT; if(part==22) l+=normal*(textureLod(uSkB,aT.xy,2.).b-.5)*.02*aT.w; if(part==0||part==40) l+=normal*((textureLod(uSkB,aT.xy,2.).b-.5)*.02);', P_KIND),
  dress: S => { const L = S.body.len, h = k => { const x = Math.sin(S.seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; S.U.uWho.value.set(h(1), sstep(1.4, 1.65, L), h(3), h(4)); },
};
