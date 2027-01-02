// The tiger shark (Galeocerdo cuvier): a square blunt head as broad as the trunk, a heavy front, a thin stalk with a long sickle of a tail, and bars made of melted spots.
// Outline measured on photographs of two adults seen from the side and of heads from below and ahead (research/animals/sheets/tiger.md). Lengths are shares of the total length.
import { glslCurve } from './geo.js';
import { f5 as f, kind } from './shark.js';

export const TIGER = {
  len: [3.3, 4.5], cruise: .72, top: 2.1, calm: 1.2, far: .2, pace: .12, stray: .2, steep: .3, yo: .12, stride: .6, k: .9, turn: 1.0, wide: 3.6, soft: .8, bank: 1.8, maxRoll: .45, level: 1, ease: .4, curl: .034,
  wave: s => .019 - .055 * s + .136 * s * s, // half the sweep: .035 at the snout, .025 behind the gills, .12 at the root of the tail, .20 at its tip, from side to side
  //     s     top     bottom   half width  roundness up, down  widest at. A belly between lean and full
  body: [[0, 0, 0, 0, 2, 2, .5], [.0012, .0048, -.0036, .0140, 2.1, 2.3, .5], [.003, .0102, -.0082, .0198, 2.5, 2.6, .5], [.006, .0148, -.0110, .0285, 2.8, 2.7, .5], [.012, .0196, -.0140, .0374, 3.1, 2.8, .5], [.020, .0236, -.0164, .0442, 3.1, 2.8, .5], [.029, .0282, -.0188, .0492, 3.0, 2.8, .5], [.038, .0322, -.0212, .0524, 2.9, 2.7, .5], [.0435, .0345, -.0236, .0544, 2.8, 2.35, .5], [.0475, .0360, -.0294, .0550, 2.75, 2.0, .5], [.052, .0378, -.0360, .0556, 2.7, 1.95, .5], [.058, .0400, -.0424, .0563, 2.65, 2.1, .5], [.066, .0428, -.0486, .0574, 2.4, 2.25, .5], [.08, .0474, -.0558, .0598, 2.4, 2.45, .5], [.10, .0540, -.0624, .0622, 2.3, 2.5, .5], [.13, .0620, -.0680, .0650, 2.3, 2.55, .5], [.16, .0690, -.0710, .0670, 2.2, 2.45, .5], [.2, .0765, -.0745, .0690, 2.15, 2.3, .5], [.25, .0820, -.0768, .0702, 2.05, 2.3, .5], [.3, .0868, -.0785, .0704, 1.95, 2.3, .5], [.35, .0884, -.0795, .0692, 1.9, 2.3, .5], [.4, .0856, -.0776, .0654, 1.9, 2.3, .5], [.45, .0768, -.0722, .0592, 1.9, 2.2, .5], [.5, .0650, -.0642, .0512, 1.9, 2.2, .5], [.55, .0528, -.0535, .0422, 1.9, 2.1, .5], [.6, .0404, -.0432, .0332, 1.85, 2.05, .5], [.65, .0306, -.0358, .0254, 1.85, 2, .5], [.7, .0240, -.0284, .0196, 1.9, 1.95, .5], [.74, .0195, -.0212, .0168, 1.9, 1.9, .5], [.768, .0184, -.0186, .0154, 1.75, 1.75, .5],
    [.79, .0232, -.0172, .0122, 1.4, 1.35, .54], [.82, .0392, -.0060, .0076, 1.15, .95, .62], [.86, .0612, .0262, .0043, 1, .85, .64], [.9, .0828, .0555, .0028, 1, .85, .62], [.945, .1078, .0905, .0016, 1, .9, .6], [.97, .1172, .1060, .0006, 1.2, 1.2, .5]],
  dorsal: { le: [[-.295, .0790], [-.3150, .0925], [-.3380, .1130], [-.3600, .1355], [-.3775, .1520], [-.3895, .1598], [-.3985, .1612]], te: [[-.4210, .0745], [-.4460, .0775], [-.4290, .0880], [-.4160, .1040], [-.4080, .1240], [-.4050, .1440], [-.4025, .1590]], thick: .105, R: .0080, part: 20 },
  dorsal2: { le: [[-.640, .0295], [-.655, .0375], [-.668, .0465], [-.680, .0525], [-.688, .0545]], te: [[-.702, .0220], [-.728, .0255], [-.708, .0310], [-.698, .0400], [-.692, .0530]], thick: .1, R: .0032, part: 23 },
  anal: { le: [[-.665, -.0320], [-.680, -.0430], [-.697, -.0560], [-.712, -.0650], [-.721, -.0672]], te: [[-.712, -.0258], [-.742, -.0295], [-.722, -.0360], [-.7175, -.0480], [-.7235, -.0655]], thick: .1, R: .0032, part: 24, up: [0, -1, 0] },
  tail: { le: [[-.8860, -.0840], [-.8680, -.0810], [-.8450, -.0700], [-.8200, -.0530], [-.7950, -.0340], [-.7790, -.0215], [-.7715, -.0130], [-.7705, .0020], [-.7755, .0160], [-.8000, .0315], [-.8400, .0540], [-.8800, .0760], [-.9200, .0970], [-.9550, .1140], [-.9800, .1240], [-.9960, .1290]], te: [[-.8885, -.0815], [-.8790, -.0600], [-.8620, -.0340], [-.8480, -.0120], [-.8425, .0030], [-.8445, .0100], [-.8500, .0165], [-.8610, .0240], [-.8740, .0330], [-.9000, .0530], [-.9280, .0750], [-.9510, .0905], [-.9620, .0955], [-.9655, .1035], [-.9840, .1160], [-.9995, .1270]], thick: .052 },
  pec: { at: [-.205, -.0435, 0], drop: .48, set: .1, le: [[0, .050], [-.0060, .0730], [-.0190, .1030], [-.0380, .1330], [-.0590, .1580], [-.0780, .1730], [-.0880, .1780]], te: [[-.0680, .048], [-.0980, .0600], [-.0860, .0780], [-.0760, .1000], [-.0780, .1260], [-.0850, .1530], [-.0920, .1750]], thick: .105, R: .0110, hinge: .24, part: 1 },
  pelvic: { at: [-.530, -.0380, 0], drop: .8, set: .05, le: [[0, .026], [-.014, .040], [-.030, .053], [-.042, .060], [-.048, .062]], te: [[-.048, .026], [-.078, .032], [-.064, .042], [-.055, .053], [-.051, .061]], thick: .1, R: .0038, hinge: .55, part: 3 },
  eye: { s: .0580, y: .0122, r: .0048, sink: .0006, bulge: .34, face: [.8, .6] },
  mouth: { front: .0435, back: .0875 }, room: { rows: 5 / 16, at: .42, more: .45 }, round: [64, 28, 12],
};
// the line of the lips from the side: nearly level, sinking a little towards the corner
const LIP = [[.03, -.0205], [.0435, -.0222], [.052, -.0228], [.060, -.0238], [.068, -.0252], [.076, -.0272], [.0875, -.0312], [.1, -.0360]];
// the border between dark and pale, as a share of the trunk's height above the belly
const BORDER = [[0, .30], [.012, .36], [.03, .44], [.058, .50], [.075, .46], [.09, .43], [.12, .38], [.15, .345], [.18, .285], [.21, .235], [.27, .225], [.36, .20], [.47, .18], [.55, .175], [.62, .26], [.70, .42], [.77, .46], [.82, .3], [1, .2]];

const FORM = K => `${glslCurve('lipY', LIP)} ${glslCurve('edgeH', BORDER)}
vec2 mouth(vec3 p){ return vec2(lipY(clamp(p.x,.031,.099))-p.y,min((${f(K.mouth.back)}-p.x)/.006,(p.x-${f(K.mouth.front - .004)})/.002)); } // how far below the line of the lips, how far inside its ends
float gill(vec3 p, int i, out float in_){ float k=float(i), y=p.y+.0035-.0015*k, h=.0215-.0016*abs(k-1.5)-.0025*step(3.5,k); in_=smoothstep(h+.002,h-.008,abs(y)); return p.x-(.1745+.0142*k)+y*(.18-.02*k)-3.4*y*y; }
vec2 nostril(vec3 p){ vec2 q=vec2(p.x-.0215,p.z-.0375); return vec2(q.x*.62+q.y*.78,q.y*.62-q.x*.78); }
float furrow(vec3 p){ float s=p.x; return p.y-(lipY(clamp(s,.031,.099))+.0016+.0125*smoothstep(.0885,.066,s)); } // from the corner forwards and up the lip to under the eye
float relief(vec2 c, vec3 p, float cut){
 float h=0., L=smoothstep(.56,.48,c.y); vec2 m=mouth(p); float in_=clamp(m.y,0.,1.)*L;
 h+=cut*in_*(-.0046*smoothstep(-.0006,.0004,m.x)*smoothstep(.0040,.0016,m.x)-.0012*G(m.x-.0005,.0011)+.0008*G(m.x+.0030,.0022)); // the closed lips, the upper one over the lower
 h+=L*.0030*smoothstep(.001,.009,m.x)*smoothstep(.028,.014,m.x)*smoothstep(.100,.080,p.x)*smoothstep(.044,.052,p.x);              // the lower jaw: a deep smooth roll
 h+=L*.0026*smoothstep(.024,.040,p.z)*smoothstep(.0030,-.0050,m.x)*smoothstep(.0385,.046,p.x)*smoothstep(.092,.056,p.x);             // the cheek of the upper lip stays as broad as the snout where the jaw below it is round
 { float d=furrow(p), on=smoothstep(.0905,.0865,p.x)*smoothstep(.0590,.0650,p.x); h+=cut*on*L*(-.0008*G(d,.0008)+.0003*G(d-.0022,.0018)+.0003*G(d+.0026,.0022)); } // the long furrow of the upper lip
 { vec2 q=vec2(p.x-.0900,p.y+.0350); float a=q.x*.55-q.y*.83, d=q.x*.83+q.y*.55; h-=cut*L*.0006*G(d,.0009)*smoothstep(-.004,0.,a)*smoothstep(.011,.005,a); } // and the short one below the corner
 { vec2 q=nostril(p); float s=smoothstep(.0058,.0034,abs(q.x))*smoothstep(.5,.42,c.y); h+=cut*(-.0024*s*G(q.y+.0006*sin(q.x*600.),.0012)+.0007*s*G(q.y-.0022,.0015)*G(q.x+.0008,.0026)); }
 { float r=eyeR(p)/${f(K.eye.r)}; h+=cut*.00025*G(r-1.25,.16)-mix(.0006*smoothstep(1.9,.6,r),.0005*smoothstep(1.12,.95,r),cut)+0.0007*G(r-2.1,.7)*smoothstep(${f(K.eye.y)}-.001,${f(K.eye.y)}+.005,p.y); } // the brow stands out a little
 { vec2 q=(p.xy-vec2(.0775,.0150))*mat2(.94,-.34,.34,.94); h-=cut*.0011*G(q.y,.0007)*smoothstep(.0028,.0014,abs(q.x))*smoothstep(.5,.55,c.y); } // spiracle
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); h+=w*(.0002*smoothstep(-.0105,-.0010,d)*(1.-step(0.,d))+cut*.0004*smoothstep(.0002,.0,d)*step(0.,d)-cut*.0008*smoothstep(-.0002,.0005,d)*smoothstep(.0060,.0006,d)); }
 h+=.0020*G(p.y-.0005,.0034)*smoothstep(.650,.710,p.x)*smoothstep(.83,.785,p.x);                                                  // the low long keel on the stalk
 h+=.0016*G(1.-c.y,.016)*smoothstep(.440,.470,p.x)*smoothstep(.640,.615,p.x);                                                     // the ridge between the back fins
 h-=.0030*G(p.x-.7690,.0042)*smoothstep(.80,.95,c.y)+.0018*G(p.x-.7660,.0040)*smoothstep(.20,.06,c.y);                            // pits before the tail
 vec4 n=noi(vec2(p.x*2.6,c.y*.9)), n2=noi(vec2(p.x*9.,c.y*2.7+.3)); float b=smoothstep(.02,.12,p.x)*smoothstep(.9,.7,p.x); h+=b*((n.r-.5)*.0011+(n2.g-.5)*.00005);
 { float w=smoothstep(.15,.22,p.x)*smoothstep(.60,.42,p.x)*smoothstep(.70,.5,c.y); float a=p.x*88.+c.y*5.+n.g*3.2; h+=w*.00002*sin(a*6.2832)*smoothstep(.35,.65,n2.r); }
 return h; }
// The bars: round spots in leaning columns that melt into each other. Two to five spots make a bar; they fork, break off and leave pale holes
float bars(vec3 p, float hh){ float s=p.x, x=(s-.160)/.0132+max(s-.61,0.)/.0132*.45, acc=0.; for(int i=-1;i<=2;i++){ float k=floor(x)+float(i)-.5, a=hash(vec2(k,1.7)), b=hash(vec2(k,5.3)); for(int j=0;j<7;j++){ float g=float(j), r=hash(vec2(k,g*3.1+9.)), q=hash(vec2(k*1.7+2.,g+4.)); float y=.97-.128*g+(r-.5)*.08, w=step(.16+.24*step(.5,g)*step(g,1.5),q)*smoothstep(.22-.10*b,.36,y); vec2 d=vec2(x-k-(a-.5)*.66-(q-.5)*.34-.55*(y-.6)*smoothstep(.45,.30,s),(hh-y)); d/=vec2(.25+.15*r,.052+.034*q); acc+=w*(.72+.5*r)*exp(-dot(d,d)); } } return smoothstep(.18,1.15,acc); }
`;
const PAINT = K => `
 vec4 Rw=row(c.x,0); float hh=clamp((p.y-Rw.y)/max(Rw.x-Rw.y,1e-4),0.,1.), head=smoothstep(.13,.07,s), ed=edgeH(clamp(s,.001,.99));
 vec4 m1=noi(vec2(s*13.+hh*3.1,hh*3.4-s*5.)), m2=noi(vec2(s*52.+hh*15.,hh*9.-s*17.)), m3=noi(vec2(s*150.+hh*40.,hh*24.-s*50.));                    // drawn out down and backwards: the comb of the border
 { float e=smoothstep(.034,.010,s); if(e>0.){ vec2 q=vec2(p.z+.31,p.y*1.3+p.x*.4); n1=mix(n1,noi(q*3.1),e); n2=mix(n2,noi(q*11.+.17),e); n3=mix(n3,noi(q*37.),e); m1=mix(m1,noi(q*13.+.4),e); m2=mix(m2,noi(q*47.+.2),e); m3=mix(m3,noi(q*130.),e); } } /* at the tip of the snout the chart runs together in a point: there the place itself is asked, or everything would run out in rays */
 float k=hh-ed+(n1.g-.5)*.035+(m1.r-.5)*.085+(m2.g-.5)*.060+(m3.r-.5)*.030;
 vec3 white=vec3(.70,.69,.62), pale=vec3(.37,.355,.315), flank=vec3(.165,.153,.128), back=vec3(.073,.066,.053);
 al=mix(white,pale,smoothstep(-.012,.012,k)); al=mix(al,flank,smoothstep(.004,.16,k)); al=mix(al,back,smoothstep(.14,.62,k+(n1.r-.5)*.10)); al=mix(al,mix(back,flank,.55),head*smoothstep(.0,.05,k)*.8); // on the head the dark goes down to the border
 { float y=hh-ed, d=step(.60,noi(vec2(s*64.+hh*9.,hh*17.)).b+.16*(n2.r-.5))*smoothstep(-.17,-.03,y)*smoothstep(.02,-.02,y); al=mix(al,flank*1.2,d*.55*smoothstep(.05,.11,s)*smoothstep(.62,.5,s)); } // loose specks below it
 al*=1.+((n2.g-.5)*.20+(n3.r-.5)*.14)*smoothstep(-.02,.1,k);
 al*=1.-.14*smoothstep(-.03,-.2,k)*smoothstep(.45,.7,n1.b);
 al*=.70+.30*smoothstep(.2,.9,oc);
 vec2 mo=mouth(p); float L=smoothstep(.56,.48,c.y), in_=clamp(mo.y,0.,1.)*L;
 al=mix(al,mix(al,white,.85),L*smoothstep(-.0155,-.0115,mo.x+(m2.g-.5)*.004)*smoothstep(.100,.088,s)*smoothstep(.016,.024,s)*smoothstep(.02,-.002,mo.x));   // the pale band of the upper lip
 al=mix(al,vec3(.030,.016,.016),in_*smoothstep(-.0006,.0003,mo.x)*smoothstep(.0026,.0012,mo.x)*.94);
 { float d=furrow(p), on=smoothstep(.0905,.0865,s)*smoothstep(.0590,.0650,s)*L; al*=1.-.42*on*G(d,.0006); }
 { vec2 q=nostril(p); float w=smoothstep(.5,.42,c.y); al=mix(al,flank*.7,.8*w*smoothstep(.0095,.0045,length(q*vec2(.8,1.25))+(n3.g-.5)*.004)); al*=1.-.92*w*smoothstep(.0052,.0034,abs(q.x))*G(q.y+.0006*sin(q.x*600.),.0009); }
 { float w=smoothstep(.0190,.029,s)*smoothstep(.0425,.034,s)*smoothstep(.40,.2,c.y), q=noi(vec2(p.z*3.1+.3,s*7.)).r*.55+noi(vec2(p.z*11.,s*16.+.4)).g*.45; al=mix(al,flank*.8,w*smoothstep(.60,.68,q+.05*G(s-.031,.005))*.8); } // smudges before the mouth
 { float w=smoothstep(.003,.010,s)*smoothstep(.040,.022,s)*smoothstep(.47,.30,c.y), z=p.z, two=G(z-.0165,.0105)+.35; al*=1.-.75*w*two*pores(vec2(s,p.z)*520.,.27).x; al*=1.-.34*smoothstep(.115,.05,s)*smoothstep(.01,.03,s)*smoothstep(.95,.6,v)*(.3+.9*n1.g)*pores(vec2(s,v*.135)*330.,.16).x*smoothstep(.014,.026,s)*step(1.7,eyeR(p)/${f(K.eye.r)}); } // sense pores: two dense fields under the snout, scattered ones up to the eye
 for(int i=0;i<5;i++){ float w, d=gill(p,i,w); al*=1.-.58*w*w*smoothstep(-.0004,.0003,d)*smoothstep(.0016,.0004,d); al*=1.-.14*w*smoothstep(.0085,.001,d)*step(0.,d); }
 { vec2 q=(p.xy-vec2(.0775,.0150))*mat2(.94,-.34,.34,.94); al*=1.-.7*G(q.y,.0006)*smoothstep(.0028,.0014,abs(q.x))*smoothstep(.5,.55,c.y); }
 { float r=eyeR(p)/${f(K.eye.r)}; vec2 q=vec2(s-${f(K.eye.s)},p.y-(${f(K.eye.y)})); al=mix(al,vec3(.27,.27,.24),smoothstep(1.30,1.18,r)*smoothstep(.3,.95,(q.x*.55-q.y*.83)/${f(K.eye.r)})); al=mix(al,vec3(.02),smoothstep(1.02,.97,r)); al*=1.-.25*G(r-1.45,.10); } // the rim of the third eyelid: a pale sickle below and behind
 { float y=v-(.60+.05*smoothstep(.2,.5,s)-.10*smoothstep(.5,.75,s)); al*=1.-.10*G(y,.0030)*smoothstep(.16,.2,s)*smoothstep(.78,.7,s)*(.6+.4*sin(s*1400.)); }
 sheen=bars(p,hh)*smoothstep(-.03,.10,hh-ed)*smoothstep(.17,.34,s)*smoothstep(.79,.755,s);`;
const SKIN = `
 vec3 glint=vec3(0.); float s=-P.x, sd=vT.z, near=1.-smoothstep(.0004,.0016,px); vec2 c=vT.xy, sc=skv(c); vec4 A=texture2D(uSkA,sc), M=texture2D(uSkB,sc); vec3 hide=A.rgb*A.rgb; float w=part<.5?1.:part<30.?vT.w:0.; occ=mix(1.,.35+.65*M.a,w);
 float bar=texture2D(uSkA,skv(vec2(c.x+(uVar.x-.5)*.024+sd*.0075,c.y))).a; /* the two flanks are not mirror images, and no two animals are alike */
 vec2 wp=vec2(P.x*3.1+P.z*.7+uVar.x*5.,P.y*3.1+sd*(P.z*2.3+uVar.y)); vec4 n1=texture2D(uNoise,wp*.6), n2=texture2D(uNoise,wp*5.), n3=texture2D(uNoise,vec2(P.x*70.,(P.y+P.z*sd)*44.));
 if(part<.5){ vec3 n=normalize(vR), B=normalize(cross(n,vec3(1.,0.,0.))+vec3(0.,1e-5,0.))*sd, T=cross(n,B)*sd; vec2 t=(M.xy*2.-1.)*smoothstep(.02,.06,c.x); vec3 r=normalize(n*sqrt(max(1.-dot(t,t),.05))+T*t.x+B*t.y); vec4 q=normalize(vQ); N=r+2.*cross(q.xyz,cross(q.xyz,r)+q.w*r); }
 float dark=1.-smoothstep(.18,.5,hide.r), old=smoothstep(2.6,4.7,uLen), ink=mix(.58,.24,old)*(.75+.5*uVar.y); /* the bars fade with size: bold in the young, a shadow in the old */
 hide*=1.-ink*bar*w*(.75+.5*n1.g); hide*=1.+(n1.r-.5)*.30*dark+(n2.g-.5)*.12; hide=mix(hide,hide*vec3(.94,1.,1.10),uVar.z*dark);
 rough=mix(.52,.62,dark)+(n3.r-.5)*.12*near;
 for(int i=0;i<5;i++){ vec4 h=fract(sin((uVar+float(i)*.37)*vec4(127.1,311.7,74.7,269.5))*4375.85); if(h.w*sd<-.0||h.w>.5&&sd<0.) continue; vec2 q=vec2(s-.14-.5*h.x,P.y-.02+.055*h.y); float a=(h.z-.5)*1.6; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q.y+=q.x*q.x*6.*(h.y-.5); float l=.010+.03*h.w; hide=mix(hide,vec3(.34,.34,.31),.5*dark*w*line(q.y,.00022+.0005*h.x*h.x*(.4+n2.g))*smoothstep(l,l*.3,abs(q.x))*smoothstep(.3,.55,n2.r+.15)*step(.14,s)); }
 alb=hide; sil=.05*w*dark; float tail=smoothstep(.765,.80,s);
 if(part>.5&&part<30.){ float u=vB.z, v=vB.w; vec3 top=vec3(.085,.083,.071), fin; float edge=smoothstep(.78,1.,v+(n2.r-.5)*.08), tip=smoothstep(.72,1.,u+(n2.g-.5)*.10), ray=sin((v*34.+u*3.+n2.r*.8)*6.2832);
  if(part<4.5){ float dn=smoothstep(.22,-.22,vR.y)*smoothstep(.004,.075,v); /* the thick front edge is dark all round */ vec3 below=mix(vec3(.60,.59,.53),vec3(.17,.168,.150),clamp(tip*.8+edge*.75,0.,1.)), above=mix(top,vec3(.060,.059,.051),clamp(tip*.5+edge*.5,0.,1.)); fin=mix(above,below,dn); }
  else if(part<20.5||part>22.5){ fin=mix(top,vec3(.120,.118,.102),.5*smoothstep(.1,.5,u)*(1.-edge)); fin*=1.-ink*.55*smoothstep(.35,.0,u)*smoothstep(.35,.65,n1.b); if(part>23.5) fin=mix(vec3(.30,.295,.265),vec3(.085,.083,.072),clamp(u*.9+edge*.5,0.,1.)); fin=mix(fin,vec3(.046,.046,.040),clamp(edge*.55+tip*.35,0.,1.)); }
  else fin=mix(tailPaint(P,s,ink),vec3(.045,.045,.039),edge*.6);
  fin*=1.+(n1.r-.5)*.25+(n2.g-.5)*.14; float web=smoothstep(.45,.95,v)*(1.-w); fin*=1.+ray*.05*web*(1.-smoothstep(.0008,.0024,px)); alb=mix(fin,hide,part<4.5?mix(smoothstep(.55,1.,w),smoothstep(.985,1.,w),smoothstep(-.1,.35,vR.y)):w); thin=(.08+.45*smoothstep(.45,1.,v)+.2*u)*(1.-w); occ*=mix(1.,.84,w*(1.-w)*4.); rough=.52; sil=.05*(1.-w)*smoothstep(.0,.3,vR.y); }
 else if(part<.5&&tail>0.){ alb=mix(alb,tailPaint(P,s,ink)*(1.+(n1.r-.5)*.25+(n2.g-.5)*.14),tail); sil*=1.-tail; }
 else if(part>30.){ vec2 e=vB.zw*2.-1.; float r=length(e), g=atan(e.y,e.x); vec3 ir=mix(vec3(.012,.010,.008),vec3(.040,.035,.026),smoothstep(.70,.88,r)*(.8+.2*sin(g*37.+n2.r*4.))); { vec3 R=reflect(-V,N); glint=vec3(.75,1.,1.)*(.30*smoothstep(.70,.95,R.y)+.8*smoothstep(.955,.985,dot(R,normalize(vec3(uSunDir.x,2.,uSunDir.z))))); } float pu=length(e*vec2(1.18,.92)); alb=mix(ir,vec3(.0012),smoothstep(.80,.72,pu)); alb=mix(alb,vec3(.01),smoothstep(.91,.96,r)); rough=.05; sil=.0; occ=mix(1.,.55,smoothstep(.6,1.,r)*step(0.,e.y)+.3*smoothstep(.8,1.,r)); }
 alb+=glint*.5; bump+=(n3.g-.5)*.00003*near*step(part,30.); `;
const HEAD = `
vec3 tailPaint(vec3 P, float s, float ink){ float a=(P.y-.014)*.86-(s-.775)*.52, up=smoothstep(-.012,.012,P.y); vec3 c=mix(vec3(.30,.295,.265),mix(vec3(.135,.133,.117),vec3(.074,.073,.063),smoothstep(-.014,.008,a)),up); float x=(s-.79)/.0165, k=floor(x), r=lh(vec2(k,3.)).x; vec2 d=vec2(fract(x)-.5-(r-.5)*.3,(a-.003)/.0125); c*=1.-min(ink*1.3,.7)*up*exp(-dot(d*vec2(2.6,1.3),d*vec2(2.6,1.3)))*step(s,.965); return mix(c,vec3(.046,.045,.039),clamp(smoothstep(.935,.985,s)*.8+.7*smoothstep(-.03,-.075,P.y),0.,1.)); }`;
// The upper lobe is long and soft: it trails behind the stroke, its last third most of all. The flesh inside it goes the same way as the blade
const CURL = `if((part==21||part==0)&&p.y>-.004&&s>.775){ float e=min((s-.775)/.225,1.), e2=e*e; if(part==21) l.z-=uTip.y*aB.z*aB.z*(.3+.7*aB.w); l.z+=uTip.y*e2*(.45+.75*e2); n=normalize(n+vec3(n.z*uTip.y*(4.*e+13.3*e2*e),0.,0.)); }`;
kind('tigerShark', TIGER, { form: FORM, paint: PAINT, skin: SKIN, head: HEAD, move: CURL });
