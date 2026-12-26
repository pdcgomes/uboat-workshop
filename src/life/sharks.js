// The rarer sharks of the Atlantic. Outlines are traced from scientific plates and set against photographs of living animals; lengths are shares of the total length.
import { Loft } from './geo.js';
import { f5 as f, kind } from './shark.js';

// ---- great white (Carcharodon carcharias): heavy, stiff, driven by the tail alone ----
const WHITE = {
  len: [3.3, 5.1], cruise: 1.0, top: 2.6, calm: 1.5, far: .15, pace: .12, stray: .12, steep: .42, yo: .17, sink: .25, stride: .62, k: .8, turn: 1.75, wide: 6, soft: .95, bank: 2.6, maxRoll: .6, level: 1, stiff: 1.5, round: [56, 26, 12], // .8 to 1.35 m/s in tagged animals; top only to keep beside a boat or when leaving
  wave: s => .017 - .0425 * s + .0595 * s * s + .051 * s * s * s * s, // the front half moves little, but it does yaw against the tail; the hind third, the stalk and the tail do the work
  body: [[0, 0, 0, 0, 2, 2, .5], [.004, .0062, -.0066, .0078, 2, 2, .5], [.012, .0105, -.0132, .015, 2, 2, .5], [.025, .0155, -.0205, .0238, 2, 2, .5], [.045, .0222, -.029, .0345, 2, 2.05, .5], [.07, .0292, -.0372, .0448, 2.05, 2.1, .5], [.1, .0358, -.05, .0545, 2.1, 2.15, .5], [.13, .0417, -.0641, .0625, 2.1, 2.15, .5], [.16, .047, -.0767, .0696, 2.1, 2.15, .5], [.2, .0538, -.0891, .0775, 2.05, 2.15, .5], [.24, .0614, -.0992, .0833, 2, 2.1, .5], [.27, .0663, -.1048, .0864, 2, 2.1, .5], [.3, .0695, -.1083, .0879, 2, 2.1, .5], [.34, .0723, -.1102, .0879, 1.95, 2.1, .5], [.38, .0729, -.1102, .0865, 1.95, 2.1, .5], [.42, .0718, -.1083, .0836, 1.95, 2.1, .5], [.46, .0689, -.1042, .0793, 1.95, 2.05, .5], [.5, .0646, -.0985, .0737, 1.95, 2.05, .5], [.54, .0582, -.0901, .0665, 1.95, 2, .5], [.58, .0502, -.0785, .058, 1.95, 2, .5], [.62, .0415, -.0646, .0485, 1.95, 1.95, .5], [.66, .0328, -.051, .0395, 1.95, 1.95, .5], [.7, .0246, -.0393, .0312, 1.9, 1.9, .5], [.74, .0172, -.0305, .0252, 1.75, 1.75, .5], [.77, .0128, -.0258, .0228, 1.5, 1.5, .5], [.795, .0096, -.0222, .0208, 1.3, 1.3, .5], [.815, .009, -.02, .0165, 1.15, 1.15, .52], [.84, .019, -.013, .0105, 1.1, 1, .58], [.87, .044, .003, .0062, 1, .9, .6], [.9, .0715, .031, .0038, 1, .85, .6], [.94, .099, .07, .0022, 1, .9, .6], [.975, .1185, .108, .0006, 1.2, 1.2, .5]],
  dorsal: { le: [[-.362, .0585], [-.372, .0655], [-.383, .079], [-.396, .0990], [-.4095, .1195], [-.4225, .1368], [-.436, .1492], [-.4490, .1568], [-.4555, .1582]], te: [[-.4720, .0560], [-.4975, .0610], [-.4865, .0705], [-.4765, .0820], [-.4675, .0960], [-.4612, .1140], [-.4582, .1340], [-.4572, .1480], [-.4566, .1572]], thick: .115, R: .008, part: 20 },
  dorsal2: { le: [[-.698, .0185], [-.707, .0240], [-.7155, .0276], [-.7235, .0304]], te: [[-.7215, .0145], [-.7375, .0160], [-.7315, .0190], [-.7265, .0296]], thick: .1, R: .0025, part: 23 },
  anal: { le: [[-.721, -.0275], [-.729, -.0345], [-.737, -.0394], [-.7445, -.0422]], te: [[-.7455, -.0245], [-.7605, -.0272], [-.7515, -.0315], [-.748, -.0415]], thick: .1, R: .0025, part: 24, up: [0, -1, 0] },
  tail: { le: [[-.9247, -.1170], [-.904, -.1100], [-.8824, -.0948], [-.8608, -.0748], [-.8445, -.0558], [-.831, -.0368], [-.820, -.0235], [-.812, -.0135], [-.8105, -.0040], [-.819, .0065], [-.834, .0232], [-.856, .0498], [-.8775, .0726], [-.899, .0905], [-.921, .1030], [-.953, .1176], [-.9975, .1284]], te: [[-.927, -.1140], [-.919, -.0937], [-.912, -.0748], [-.905, -.0504], [-.901, -.0360], [-.900, -.0260], [-.9012, -.0170], [-.904, -.0070], [-.910, .0030], [-.9177, .0146], [-.927, .0300], [-.9366, .0444], [-.948, .0610], [-.958, .0770], [-.9665, .0885], [-.982, .0862], [-.9992, .1250]], thick: .062 },
  pec: { at: [-.258, -.060, 0], drop: .52, set: .08, le: [[0, .048], [-.0075, .0850], [-.0217, .1290], [-.0396, .1670], [-.0596, .1915], [-.0786, .2040], [-.0862, .2060]], te: [[-.0780, .046], [-.1090, .0600], [-.0920, .0850], [-.0830, .1230], [-.0835, .1600], [-.0880, .1920], [-.0905, .2050]], thick: .11, R: .011, hinge: .29, part: 1 },
  pelvic: { at: [-.604, -.030, 0], drop: .95, set: .05, le: [[0, .028], [-.014, .042], [-.030, .054], [-.043, .062], [-.050, .0645]], te: [[-.050, .026], [-.0690, .0300], [-.0600, .0430], [-.0560, .0540], [-.0530, .0637]], thick: .1, R: .004, hinge: .625, part: 3 },
  eye: { s: .0693, y: .0016, r: .0058 },
  /** Upper teeth: broad triangles, longest in front. */
  more(b, L, q) { if (q > 1) return; for (let i = -11; i <= 11; i++) { const g = i / 11.6, z = .0475 * Math.sign(g) * Math.pow(Math.abs(g), .92), s = .0722 + .0300 * (z / .0475) ** 2, h = L.hit([-s, -.004, z], [0, -1, 0]); if (!h) continue; const k = 1 - .55 * Math.abs(g), j = Math.sin(i * 12.9) * .5 + .5, H = (.0050 + .0021 * j) * k, w = .0031 * (1 - .3 * Math.abs(g)), t = [-.060 * z / .0475, 0, 1], m = Math.hypot(...t), x = -s + (j - .5) * .0012, y = h.p[1] + .0022, c = [-t[2] / m, 0, t[0] / m], P = (a, d, e) => [x + t[0] / m * a + c[0] * d, y - e, z + t[2] / m * a + c[2] * d, s, 45, e / H, 0]; b.tube([[P(w, 0, 0), P(0, -.0011, 0), P(-w, 0, 0), P(0, .0011, 0)], [P(w * .62, .0004, H * .45), P(0, -.0006, H * .45), P(-w * .62, .0004, H * .45), P(0, .0013, H * .45)], [P(0, .0012, H)]]); } },
};
for (const r of WHITE.body) { const g = Math.max(0, Math.sin(Math.min(1, Math.max(0, (r[0] - .1) / .62)) * Math.PI)); r[1] *= 1 + .09 * g; r[2] *= 1 + .16 * g; r[3] *= 1 + .15 * g; } // a well-fed adult
const WHITE_FORM = K => `
vec2 mouth(vec3 p){ float z=p.z/.0475; return vec2(p.x-.0735-.0300*z*z,1.-z); }
float gill(vec3 p, int i, out float in_){ float X[5]=float[5](.2153,.2343,.2500,.2612,.2745), S[5]=float[5](.03,.04,.08,.14,.32); float y=p.y+.021; in_=smoothstep(.043,.030,abs(y)); return p.x-X[i]-y*S[i]-.5*y*y; }
vec2 nostril(vec3 p){ vec2 q=vec2(p.x-.0405,p.y+.0170); return vec2(q.x*.35-q.y*.94,q.x*.94+q.y*.35); }
float relief(vec2 c, vec3 p, float cut){
 float h=0., L=low(c); vec2 m=mouth(p); float in_=smoothstep(-.03,.10,m.y)*L, j=smoothstep(.0,.5,m.y);
 h+=in_*(-.0062*smoothstep(-.0012,.0010,m.x)*smoothstep(.0074,.0050,m.x)*mix(.6,1.,cut)*(.35+.65*j)); // the gape
 h+=cut*in_*(.0012*G(m.x+.0040,.0032)-.0010*G(m.x-.0086,.0014));                                   // lips
 h+=L*.0078*mix(smoothstep(-.002,.016,m.x),smoothstep(.0030,.0160,m.x),cut)*smoothstep(.075,.018,m.x)*smoothstep(-.18,.35,m.y); // the heavy lower jaw
 h+=.0022*G(p.x-.135,.022)*G(c.y-.34,.10);                                                          // muscle behind the corner of the mouth
 { vec2 q=vec2(p.x-.1085,p.y+.0320); float a=q.x*.80-q.y*.6, d=q.x*.6+q.y*.80; h-=cut*.0016*G(d,.0016)*smoothstep(-.010,.0,a)*smoothstep(.014,.004,a); } // furrow running back from it
 { vec2 q=nostril(p); h-=cut*.0022*smoothstep(.0052,.0030,abs(q.x))*G(q.y+.0010*sin(q.x*560.),.0011); }
 { float r=eyeR(p)/${f(K.eye.r)}; h-=mix(.0011*smoothstep(1.9,.6,r),.0011*smoothstep(1.7,.9,r),cut); h+=+.0014*G(r-1.9,.7)*smoothstep(-.002,.006,p.y); } // the brow
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); h+=w*(.0013*smoothstep(-.0125,-.0010,d)*(1.-step(0.,d))+cut*.0013*smoothstep(.0002,.0,d)*step(0.,d)-cut*.0020*smoothstep(-.0002,.0006,d)*smoothstep(.0080,.0008,d)); }
 h+=.0010*G(p.y+.0065,.0035)*smoothstep(.72,.78,p.x)*smoothstep(.86,.80,p.x);                        // the keel, a sharp shelf along the stalk
 h-=.0026*G(p.x-.8050,.0040)*smoothstep(.80,.95,c.y)+.0024*G(p.x-.8060,.0040)*smoothstep(.20,.06,c.y); // notches before the tail
 vec4 n=noi(vec2(p.x*2.2,c.y*.8)), n2=noi(vec2(p.x*7.,c.y*2.3+.3)); float b=smoothstep(.02,.12,p.x)*smoothstep(.9,.7,p.x); h+=b*((n.r-.5)*.0014+(n2.g-.5)*.00022);
 { float w=smoothstep(.27,.34,p.x)*smoothstep(.66,.5,p.x)*smoothstep(.75,.45,c.y); float a=p.x*52.+c.y*3.+n.g*3.; h+=w*.00005*sin(a*6.2832)*smoothstep(.35,.65,n2.r); }
 return h; }`;
const WHITE_PAINT = K => `
 // slate above, white below, and a torn border with loose flecks between them
 float yb=mix(-.0010,-.0110,smoothstep(.0,.025,s)); yb=mix(yb,-.0190,smoothstep(.02,.055,s)); yb=mix(yb,-.0310,smoothstep(.055,.11,s)); yb=mix(yb,-.0440,smoothstep(.11,.21,s)); yb=mix(yb,-.0475,smoothstep(.21,.36,s)); yb=mix(yb,-.0400,smoothstep(.45,.595,s)); yb=mix(yb,-.0270,smoothstep(.597,.625,s)); yb=mix(yb,-.0110,smoothstep(.62,.73,s)); yb=mix(yb,-.0150,smoothstep(.77,.81,s));
 vec4 nx=noi(vec2(p.x*13.,p.y*17.)), ny=noi(vec2(p.x*41.,p.y*53.)); float rag=smoothstep(.03,.10,s), k=p.y-yb+rag*((n1.g-.5)*.009+(n2.r-.5)*.009+(nx.r-.5)*.015+(ny.g-.5)*.014);
 vec3 white=vec3(.84,.835,.80), flank=vec3(.160,.162,.150), back=vec3(.074,.079,.078); float dark=smoothstep(-.0016,.0016,k);
 dark=max(dark,rag*smoothstep(.62,.70,nx.g*.6+ny.r*.4)*smoothstep(-.030,-.004,k)*.85);               // flecks
 vec3 up=mix(flank,back,smoothstep(.004,.085,k+(n1.r-.5)*.03)); up*=1.+(n2.g-.5)*.34+(n3.r-.5)*.20+(nx.b-.5)*.22; up=mix(up,vec3(.17,.168,.150),.35*smoothstep(.50,.72,n1.b)*smoothstep(.09,.01,k));
 al=mix(white*(1.-.13*smoothstep(.45,.7,n1.b)-.10*(n2.g-.4)),up,dark);
 al=mix(al,vec3(.15,.15,.145),.6*smoothstep(.022,.004,s+(n2.g-.5)*.008)*dark);
 al=mix(al,vec3(.035),.9*smoothstep(.013,.006,length(vec2(s-.352,(p.y+.0600)*1.1))+(nx.r-.5)*.008)); // the black mark behind the pectoral
 al*=.70+.30*smoothstep(.2,.9,oc);
 vec2 mo=mouth(p); float L=low(c), in_=smoothstep(-.015,.08,mo.y)*L, gape=in_*smoothstep(-.0006,.0006,mo.x)*smoothstep(.0062,.0042,mo.x); al=mix(al,mix(vec3(.10,.020,.022),vec3(.020,.006,.008),smoothstep(.0,.0030,mo.x)),gape*.97); al=mix(al,vec3(.40,.26,.24),in_*G(mo.x-.0066,.0014)*.55); al*=1.-.30*in_*smoothstep(.020,.007,mo.x)*step(.0062,mo.x);
 { float t=abs(fract(p.z/.0052)-.5)*2.; al=mix(al,vec3(.66,.64,.56),in_*smoothstep(.15,.4,mo.y)*step(mo.x,.0063)*step(.0063-.0030*(1.-t),mo.x)*.8); } // tips of the lower teeth
 { vec2 q=nostril(p); al*=1.-.92*smoothstep(.0052,.0030,abs(q.x))*G(q.y+.0010*sin(q.x*560.),.0011); }
 { vec2 q=vec2(p.x-.1085,p.y+.0320); float a=q.x*.80-q.y*.6, d=q.x*.6+q.y*.80; al*=1.-.5*G(d,.0011)*smoothstep(-.010,.0,a)*smoothstep(.014,.004,a); }
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); al*=1.-.88*w*smoothstep(-.0006,.0004,d)*smoothstep(.0048,.0014,d); al*=1.-.34*w*smoothstep(.0115,.001,d)*step(0.,d); al*=1.+.22*w*smoothstep(-.0070,-.0012,d)*(1.-step(0.,d)); }
 { float r=eyeR(p)/${f(K.eye.r)}; al=mix(al,vec3(.020),smoothstep(1.22,.95,r+(nx.r-.5)*.35)); al*=1.-.30*smoothstep(2.2,1.,r+(n2.g-.5)*.6); }
 { float w=smoothstep(.13,.05,s)*smoothstep(.004,.02,s); al*=1.-.55*w*(.4+.6*n1.g*1.6)*pores(vec2(s,v*.17)*250.,.17).x*step(1.7,eyeR(p)/${f(K.eye.r)}); }
 al*=1.-.14*G(p.y-mix(.018,-.004,smoothstep(.25,.78,s)),.0012)*smoothstep(.2,.26,s)*dark;
 sheen=dark*.35*(.7+.5*(n1.r-.5));`;
const WHITE_SKIN = `
 float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy; vec4 A=texture2D(uSkA,c), M=texture2D(uSkB,c); vec3 hide=A.rgb*A.rgb; float w=part<.5?1.:part<30.?vT.w:0., sheen=A.a; occ=mix(1.,.35+.65*M.a,w);
 vec2 wp=vec2(P.x*3.1+P.z*.7+uVar.x*5.,P.y*3.1+sd*(P.z*2.3+uVar.y)); vec4 n1=texture2D(uNoise,wp*.6), n2=texture2D(uNoise,wp*5.), n3=texture2D(uNoise,vec2(P.x*70.,(P.y+P.z*sd)*44.));
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.02,.06,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 float grey=1.-smoothstep(.16,.40,hide.r); hide*=1.+(n1.r-.5)*.30*grey+(n2.g-.5)*.18; hide*=mix(vec3(1.),mix(vec3(.86,.94,1.04),vec3(1.16,1.05,.86),uVar.z),grey); // from blue grey to brownish, one animal and the next
 rough=mix(.44,.55,grey)+(n3.r-.5)*.12*near;
 // the marks of a hard life: rakes on the snout, nicks and scratches on the flank
 for(int i=0;i<7;i++){ vec4 h=fract(sin((uVar+float(i)*.37)*vec4(127.1,311.7,74.7,269.5))*4375.85); if(h.w*sd<-.0||h.w>.5&&sd<0.) continue; bool head=i<3; vec2 q=vec2(s-(head?.02+.14*h.x:.2+.5*h.x),P.y-(head?.004+.03*h.y:-.02+.06*h.y)); float a=(h.z-.5)*(head?2.6:1.6); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q.y+=q.x*q.x*6.*(h.y-.5); float l=(head?.008:.014)+.03*h.w; hide=mix(hide,vec3(.36,.36,.34),.5*grey*w*line(q.y,.00025+.0006*h.x*h.x*(.4+n2.g))*smoothstep(l,l*.3,abs(q.x))*smoothstep(.3,.55,n2.r+.15)); }
 alb=hide; sil=.10*sheen*w; float tail=smoothstep(.800,.835,s); vec3 slate=mix(vec3(.105,.112,.116),vec3(.135,.126,.106),uVar.z);
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; vec3 fin; float edge=smoothstep(.86,1.,v+(n2.r-.5)*.08), ray=sin((v*30.+u*3.+n2.r*.8)*6.2832);
  if(part<4.5){ float dn=smoothstep(.22,-.22,vR.y), tip=smoothstep(.82,.86,u+(n2.g-.5)*.07+(v-.5)*.07); vec3 below=part<2.5?mix(vec3(.62,.62,.59),vec3(.022,.023,.024),max(tip,.8*smoothstep(.93,.97,v+(n2.r-.5)*.05)*smoothstep(.25,.6,u))):vec3(.62,.62,.59); vec3 above=mix(slate,slate*.6,smoothstep(.7,1.,u)*.7+edge*.3); if(part>2.5) above=mix(above,vec3(.62,.62,.59),smoothstep(.45,.6,v+(n2.r-.5)*.3)*.7); fin=mix(above,below,dn); }
  else if(part<20.5||part>22.5){ fin=slate*mix(1.,.62,edge*.8); if(part>23.5) fin=vec3(.60,.60,.57); }
  else fin=tailPaint(P,s,slate)*mix(1.,.62,edge*.8);
  fin*=1.+(n1.r-.5)*.34+(n2.g-.5)*.22; float web=smoothstep(.45,.95,v)*(1.-w); fin*=1.+ray*.05*web*(1.-smoothstep(.0008,.0024,px)); alb=mix(fin,hide,w); thin=(.08+.42*smoothstep(.4,1.,v)+.2*u)*(1.-w); occ*=mix(1.,.82,w*(1.-w)*4.); rough=.52; sil=.05*(1.-w)+.10*sheen*w; }
 else if(part<.5&&tail>0.){ alb=mix(alb,tailPaint(P,s,slate)*(1.+(n1.r-.5)*.34+(n2.g-.5)*.22),tail); sil*=1.-tail; }
 else if(part>44.){ alb=mix(vec3(.46,.27,.24),vec3(.70,.68,.60),smoothstep(.0,.30,vB.z)); rough=.16; thin=.2; occ=mix(.45,1.,vB.z); }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e); alb=mix(vec3(.0035,.004,.006),vec3(.030,.031,.030),smoothstep(.86,1.,r+(n2.g-.5)*.12)); rough=mix(.05,.5,smoothstep(.86,.97,r)); occ=mix(1.,.45,smoothstep(.75,1.,r)*step(0.,e.y+.2)); vec3 R=reflect(-V,N); alb+=vec3(.55,.75,.75)*smoothstep(.90,.985,dot(R,normalize(vec3(uSunDir.x,2.,uSunDir.z))))*step(r,.9); }
 bump+=(n3.g-.5)*.00004*near*step(part,30.); `;
const WHITE_HEAD = `vec3 tailPaint(vec3 P, float s, vec3 slate){ return mix(slate,vec3(.60,.60,.57),smoothstep(.014,.002,length(vec2((s-.832)*.55,(P.y+.0245)*1.3)))*.9); }`;
kind('greatWhite', WHITE, { form: WHITE_FORM, paint: WHITE_PAINT, skin: WHITE_SKIN, head: WHITE_HEAD });

// ---- hammerheads: the head is a wing. The body is lofted with a straight front edge; warp() then sweeps it back to the true outline ----
const TRUNK = [[.108, .0322, -.0306, .0505, 1.95, 2, .5], [.125, .0363, -.0318, .0515, 2, 2, .5], [.15, .0430, -.0368, .0552, 2, 2, .5], [.18, .0492, -.0425, .0562, 2, 2, .5], [.208, .0548, -.0475, .0560, 2, 2, .5], [.24, .0618, -.0512, .0572, 1.95, 2, .5], [.275, .0675, -.0532, .0582, 1.9, 2, .5], [.31, .0702, -.0535, .0575, 1.85, 2, .5], [.36, .0702, -.0494, .0520, 1.85, 2, .5], [.4, .0680, -.0442, .0485, 1.88, 2, .5], [.44, .0635, -.0390, .0440, 1.9, 2, .5], [.494, .0560, -.0312, .0375, 1.95, 2, .5], [.53, .0500, -.0286, .0337, 1.95, 2, .5], [.562, .0442, -.0280, .0305, 1.95, 1.95, .5], [.6, .0370, -.0273, .0268, 1.95, 1.95, .5], [.636, .0300, -.0258, .0235, 1.95, 1.95, .5], [.67, .0232, -.0247, .0202, 1.95, 1.95, .5], [.7, .0172, -.0242, .0176, 1.9, 1.9, .5], [.72, .0140, -.0232, .0152, 1.7, 1.6, .5], [.745, .0262, -.0165, .0105, 1.3, 1.2, .55], [.78, .0440, .0050, .0068, 1.1, .95, .62], [.83, .0690, .0360, .0045, 1, .85, .62], [.88, .0890, .0640, .0030, 1, .85, .62], [.93, .1060, .0870, .0018, 1, .9, .6], [.965, .1150, .1050, .0006, 1.2, 1.2, .5]];
const curveOf = P => z => { z = Math.abs(z); let i = 0; while (i < P.length - 2 && P[i + 1][0] < z) i++; const [a, u] = P[i], [b, v] = P[i + 1], sl = j => j <= 0 ? 0 : j >= P.length - 1 ? (P[j][1] - P[j - 1][1]) / (P[j][0] - P[j - 1][0]) : (P[j + 1][1] - P[j - 1][1]) / (P[j + 1][0] - P[j - 1][0]), h = b - a, t = Math.min(1.2, (z - a) / h), q = t * t, c = q * t; return u * (2 * c - 3 * q + 1) + sl(i) * h * (c - 2 * q + t) + v * (3 * q - 2 * c) + sl(i + 1) * h * (c - q); };
const hammer = (o, head, front, sweep) => { const g = curveOf(front), g0 = curveOf(sweep), K = { len: [2.1, 3], cruise: .85, top: 2.2, calm: 1.35, far: .25, steep: .4, scan: .015, stride: .66, k: 1.08, turn: .85, wide: 3.6, soft: .5, bank: 1.5, level: 1, round: [64, 32, 14],
  wave: s => .027 - .052 * s + .118 * s * s, // the whole body winds; the head swings less with the stroke than it searches on its own (scan)
  body: [...head, ...TRUNK], warp: (s, z) => { const f = Math.min(1, Math.max(0, (.128 - s) / .034)); const e = Math.max(0, 1 - s / .036), b = g0(z); return -(b + (g(z) - b) * e * e) * f * f * (3 - 2 * f); },
  dorsal: { le: [[-.268, .0655], [-.282, .0785], [-.2987, .0985], [-.319, .1285], [-.339, .1550], [-.3628, .1765], [-.3796, .1850], [-.3845, .1858]], te: [[-.3640, .0675], [-.4005, .0735], [-.3840, .0820], [-.3760, .0980], [-.3745, .1180], [-.3775, .1430], [-.3830, .1720], [-.3862, .1845]], thick: .1, R: .0065, part: 20 },
  dorsal2: { le: [[-.6224, .0310], [-.6310, .0378], [-.6400, .0418], [-.6500, .0438]], te: [[-.6500, .0255], [-.6900, .0200], [-.6650, .0290], [-.6540, .0425]], thick: .1, R: .0028, part: 23 },
  anal: { le: [[-.5887, -.0262], [-.6055, -.0398], [-.6257, -.0506], [-.6400, -.0533]], te: [[-.6360, -.0235], [-.6720, -.0295], [-.6440, -.0360], [-.6425, -.0523]], thick: .1, R: .003, part: 24, up: [0, -1, 0] },
  tail: { le: [[-.8044, -.0990], [-.7876, -.0937], [-.764, -.0769], [-.737, -.0533], [-.7220, -.0350], [-.7140, -.0200], [-.7120, -.0060], [-.7190, .0070], [-.7360, .0205], [-.764, .0372], [-.7980, .0545], [-.8314, .0700], [-.8650, .0840], [-.899, .0964], [-.946, .1120], [-.98, .1187], [-.996, .1170]], te: [[-.8088, -.0945], [-.803, -.0800], [-.798, -.0634], [-.793, -.0460], [-.791, -.0320], [-.7960, -.0220], [-.8146, -.0094], [-.8360, .0050], [-.858, .0210], [-.8850, .0410], [-.9123, .0614], [-.9300, .0750], [-.9427, .0850], [-.952, .0835], [-.963, .0790], [-.9850, .0980], [-.9985, .1130]], thick: .05 },
  pec: { at: [-.207, -.034, 0], drop: .5, set: .08, le: [[0, .034], [-.0105, .0620], [-.0240, .0930], [-.0380, .1180], [-.0510, .1300], [-.0560, .1315]], te: [[-.0520, .034], [-.0770, .0430], [-.0640, .0640], [-.0600, .0880], [-.0600, .1150], [-.0585, .1305]], thick: .1, R: .007, hinge: .235, part: 1 },
  pelvic: { at: [-.482, -.0165, 0], drop: .85, set: .05, le: [[0, .017], [-.012, .029], [-.024, .039], [-.031, .0425]], te: [[-.038, .017], [-.0570, .0200], [-.0420, .0290], [-.0350, .0415]], thick: .1, R: .003, hinge: .5, part: 3 }, ...o }; const h = new Loft(K.body).hit([-K.eye.s, K.eye.y, 0], [0, 0, 1]); K.eye.z = h.p[2]; return K; };
const HAMMER_FORM = K => `
float tipEye(vec3 p){ return length(vec3(p.x-${f(K.eye.s)},p.y-(${f(K.eye.y)}),(p.z-${f(K.eye.z)})*2.2))/${f(K.eye.r)}; }
vec2 mouth(vec3 p){ float z=p.z/.0315; return vec2(p.x-${f(K.jaw)}-.0350*z*z,1.-z); }
float gill(vec3 p, int i, out float in_){ float k=float(i), y=p.y+.0115; in_=smoothstep(.0175,.0120,abs(y)); return p.x-(${f(K.gill)}+.0122*k)-y*(.05+.03*k)-4.*y*y; }
vec2 nostril(vec3 p){ return vec2(p.z-${f(K.nose)},p.x-.0050-.10*(p.z-${f(K.nose)})); }
float under(vec3 p){ return smoothstep(.0035,-.0015,p.y); }
float relief(vec2 c, vec3 p, float cut){
 float h=0., L=low(c); vec2 m=mouth(p); float in_=smoothstep(-.03,.12,m.y)*L, j=smoothstep(.0,.5,m.y), wing=smoothstep(.105,.085,p.x);
 h+=wing*(.0052*smoothstep(${f(K.eye.z)}-.050,${f(K.eye.z)}-.008,p.z)*smoothstep(.090,.055,p.x)*smoothstep(-.004,.010,p.x)-.0010*G(p.z-${f(K.eye.z)}+.034,.012)*smoothstep(.0,.02,p.x)); // the head swells again towards the eyes
 h+=in_*(-.0038*smoothstep(-.0010,.0008,m.x)*smoothstep(.0062,.0040,m.x)*mix(.6,1.,cut)*(.35+.65*j))+cut*in_*.0007*G(m.x+.0028,.0022);
 h+=L*.0042*mix(smoothstep(-.002,.013,m.x),smoothstep(.0030,.0120,m.x),cut)*smoothstep(.050,.012,m.x)*smoothstep(-.18,.35,m.y); // lower jaw
 { vec2 q=nostril(p); float u=under(p)*smoothstep(.016,.010,p.x); h-=cut*u*(.0022*smoothstep(.0068,.0040,abs(q.x))*G(q.y,.0016)+.0009*G(p.x-.0062,.0011)*smoothstep(.0,-.004,q.x)*smoothstep(-.050,-.038,q.x)); } // slit, and the groove along the front edge
 { float r=tipEye(p); h+=.0007*G(r-1.6,.5)-.0010*smoothstep(1.4,.8,r); }
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); h+=w*(.0009*smoothstep(-.0095,-.0008,d)*(1.-step(0.,d))+cut*.0009*smoothstep(.0002,.0,d)*step(0.,d)-cut*.0014*smoothstep(-.0002,.0005,d)*smoothstep(.0060,.0006,d)); }
 h-=.0022*G(p.x-.7130,.0040)*smoothstep(.80,.95,c.y);                                              // notch before the tail
 vec4 n=noi(vec2(p.x*2.6,c.y*.9)), n2=noi(vec2(p.x*9.,c.y*2.7+.3)); float b=smoothstep(.10,.16,p.x)*smoothstep(.9,.7,p.x); h+=b*((n.r-.5)*.0010+(n2.g-.5)*.0001);
 { float w=smoothstep(.20,.26,p.x)*smoothstep(.58,.4,p.x)*smoothstep(.72,.5,c.y); float a=p.x*84.+c.y*5.+n.g*3.2; h+=w*.00002*sin(a*6.2832)*smoothstep(.35,.65,n2.r); }
 return h; }`;
const HAMMER_PAINT = K => `
 float wing=smoothstep(.112,.090,s), ed=mix(mix(.44,.40,smoothstep(.12,.3,s)),.26,smoothstep(.5,.72,s)); ed=mix(ed,.12,smoothstep(.72,.80,s)); ed=mix(ed,.44,wing); float k=v-ed+(n1.g-.5)*.07+(n2.r-.5)*.04+(n3.g-.5)*.02;
 vec3 white=vec3(.76,.755,.72), flank=vec3(${K.flank}), back=vec3(${K.back}); al=mix(white,flank,smoothstep(-.05,.12,k)); al=mix(al,back,smoothstep(.12,.42,k+(n1.r-.5)*.08)); al*=1.+((n2.g-.5)*.22+(n3.r-.5)*.14)*smoothstep(-.02,.1,k);
 al*=.70+.30*smoothstep(.2,.9,oc);
 vec2 mo=mouth(p); float L=low(c), in_=smoothstep(-.01,.10,mo.y)*L, gape=in_*smoothstep(-.0006,.0004,mo.x)*smoothstep(.0050,.0030,mo.x); al=mix(al,vec3(.030,.012,.012),gape*.95);
 { float t=abs(fract(p.z/.0026)-.5)*2.; al=mix(al,vec3(.66,.64,.58),in_*smoothstep(-.0003,.0002,mo.x)*smoothstep(.0,-.0005,mo.x-.0016*(1.-t))*.55*smoothstep(.15,.45,mo.y)); }
 { vec2 q=nostril(p); float u=under(p)*smoothstep(.016,.010,p.x); al*=1.-.92*u*smoothstep(.0068,.0045,abs(q.x))*G(q.y,.0013); al*=1.-.40*u*G(p.x-.0062,.0009)*smoothstep(.0,-.004,q.x)*smoothstep(-.050,-.038,q.x); }
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); al*=1.-.80*w*smoothstep(-.0005,.0003,d)*smoothstep(.0034,.0008,d); al*=1.-.26*w*smoothstep(.0085,.001,d)*step(0.,d); }
 { float r=tipEye(p); al=mix(al,vec3(.02),smoothstep(.95,.8,r)); al*=1.-.25*smoothstep(1.7,1.,r+(n2.g-.5)*.4); }
 al*=1.-.45*under(p)*wing*smoothstep(.004,.010,s)*(.4+.6*n1.g*1.6)*pores(vec2(p.x,p.z)*330.,.17).x*step(1.8,tipEye(p)); // sense pores, thick under the head
 al*=1.-.12*G(v-(.58+.03*smoothstep(.2,.5,s)-.08*smoothstep(.5,.7,s)),.0032)*smoothstep(.16,.2,s)*smoothstep(.70,.6,s);
 sheen=smoothstep(-.03,.10,k)*smoothstep(.45,.16,k)*(.6+.5*(n1.r-.5));`;
const HAMMER_SKIN = K => WHITE_SKIN.replace(/ \/\/ the marks[\s\S]*?\n( for[^\n]*\n)/, '').replace('mix(vec3(.105,.112,.116),vec3(.135,.126,.106),uVar.z)', `mix(vec3(${K.flank}),vec3(${K.back}),.45)`).replace('mix(vec3(.86,.94,1.04),vec3(1.16,1.05,.86),uVar.z)', 'mix(vec3(.94,.98,1.04),vec3(1.10,1.02,.90),uVar.z)').replace('smoothstep(.800,.835,s)', 'smoothstep(.700,.735,s)').replace('smoothstep(.82,.86,u+(n2.g-.5)*.07+(v-.5)*.07)', `${K.tip}*smoothstep(.66,.95,u+(n2.g-.5)*.10)`).replace(/else if\(part>30\.\)\{[^\n]*\n/, `else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), g=atan(e.y,e.x); vec3 ir=mix(vec3(.10,.10,.075),vec3(.26,.24,.16),smoothstep(.5,.85,r)*(.8+.2*sin(g*37.+n2.r*4.))); alb=mix(ir,vec3(.002),smoothstep(.56,.50,length(e*vec2(1.25,1.)))); alb=mix(alb,vec3(.012),smoothstep(.86,.95,r)); rough=.05; occ=mix(1.,.5,smoothstep(.75,1.,r)*step(0.,e.y)); vec3 R=reflect(-V,N); alb+=vec3(.55,.75,.75)*smoothstep(.955,.99,dot(R,normalize(vec3(uSunDir.x,2.,uSunDir.z))))*step(r,.9); }\n`);
const HAMMER_HEAD = `vec3 tailPaint(vec3 P, float s, vec3 slate){ return mix(slate*1.15,slate*.5,clamp(smoothstep(.95,.99,s)*.7+.5*smoothstep(-.06,-.09,P.y),0.,1.)); }`;
// Scalloped (Sphyrna lewini): notch in the middle of the front edge, two scallops to each side, then the nostril and the swept tip. Head outline measured from life.
const LEWINI = hammer({ eye: { s: .0125, y: .0005, r: .0078, out: .0036 }, jaw: .0610, gill: .1500, nose: .0995, flank: '.215,.205,.180', back: '.105,.102,.094', tip: '.85', school: true },
  [[0, 0, 0, 0, 1.6, 1.6, .5], [.003, .0032, -.0030, .1180, 1.5, 1.5, .5], [.009, .0062, -.0056, .1295, 1.45, 1.45, .5], [.02, .0100, -.0088, .1340, 1.4, 1.4, .5], [.034, .0140, -.0125, .1335, 1.35, 1.35, .5], [.048, .0178, -.0168, .1300, 1.35, 1.35, .5], [.060, .0210, -.0212, .1235, 1.4, 1.4, .5], [.070, .0235, -.0248, .1130, 1.45, 1.5, .5], [.077, .0252, -.0270, .0985, 1.5, 1.6, .5], [.083, .0266, -.0284, .0800, 1.6, 1.7, .5], [.090, .0282, -.0296, .0625, 1.75, 1.85, .5]],
  [[0, .0036], [.011, .0012], [.028, -.0006], [.045, .0044], [.056, .0112], [.066, .0122], [.080, .0172], [.0935, .0268], [.0995, .0345], [.106, .0290], [.117, .0300], [.126, .0390], [.1345, .0540]], [[0, 0], [.04, .0030], [.07, .0130], [.1, .0255], [.12, .0360], [.1345, .0500]]);
// Smooth (Sphyrna zygaena): the front edge is one plain arch, broken only at the nostrils. Traced from Garman's plate.
const ZYGAENA = hammer({ len: [2.4, 3.5], cruise: .95, wide: 4.5, bank: 2.2, maxRoll: .65, eye: { s: .0115, y: .0005, r: .0076, out: .0036 }, jaw: .0600, gill: .1660, nose: .1235, flank: '.150,.140,.112', back: '.060,.056,.046', tip: '.35' },
  [[0, 0, 0, 0, 1.6, 1.6, .5], [.003, .0032, -.0030, .1240, 1.5, 1.5, .5], [.009, .0062, -.0056, .1370, 1.45, 1.45, .5], [.02, .0100, -.0088, .1425, 1.4, 1.4, .5], [.034, .0140, -.0125, .1430, 1.35, 1.35, .5], [.048, .0178, -.0168, .1400, 1.35, 1.35, .5], [.062, .0214, -.0218, .1335, 1.4, 1.4, .5], [.074, .0242, -.0258, .1220, 1.45, 1.5, .5], [.082, .0262, -.0280, .1070, 1.5, 1.6, .5], [.088, .0278, -.0292, .0870, 1.6, 1.7, .5], [.095, .0294, -.0300, .0650, 1.75, 1.85, .5]],
  [[0, 0], [.030, .0024], [.054, .0110], [.092, .0315], [.112, .0450], [.1190, .0530], [.1240, .0590], [.1300, .0545], [.1370, .0570], [.1430, .0670]], [[0, 0], [.03, .0024], [.06, .0135], [.092, .0315], [.112, .0450], [.13, .0545], [.143, .0630]]);
for (const [n, K] of [['scallopedHammerhead', LEWINI], ['smoothHammerhead', ZYGAENA]]) kind(n, K, { form: HAMMER_FORM, paint: HAMMER_PAINT, skin: HAMMER_SKIN(K), head: HAMMER_HEAD });
