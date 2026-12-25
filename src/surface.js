// Painted steel, worked out per pixel from position rather than from pictures, so it stays sharp at any distance.
import * as THREE from '../vendor/three.module.min.js';
import { noiseTexture } from './noise.js';
import { CAUSTIC_GLSL } from './caustics.js';
import { SKIN_GLSL } from './hullside.js';

const I = new THREE.Matrix4();
/** Uniforms one boat shares between all of its materials. */
export const boatUniforms = () => ({ uCut: { value: 99 }, uSide: { value: 1 }, uInv: { value: new THREE.Matrix4() }, uNoiseT: { value: noiseTexture() }, uWaterY: { value: -999 }, uWl: { value: 1.77 }, uWetT: { value: 0 }, uDeckY: { value: null }, uBoatL: { value: 76.76 }, uGhost: { value: 0 }, uCaus: { value: new THREE.Vector4(0, 0, 0, 0) }, uDraft: { value: 0 }, uCausA: { value: null }, uCausB: { value: null }, uCausS: { value: new THREE.Vector2() }, uSkin: { value: null }, uSkinOn: { value: 0 }, uLine: { value: null } });
let serial = 0; /** Number that tells one material from another on the drawing. */ export const draftId = m => m.userData.did ||= { value: 1 + serial++ % 60 };

const COMMON = `
varying vec3 vWorldP; uniform mat4 uInv; ${CAUSTIC_GLSL} uniform float uGhost, uCut, uSide, uWaterY, uWl, uBoatL; uniform sampler2D uNoiseT; uniform float uDraft, uDid; float gWy=-1e4, gDry=0.; vec3 gN; float gInk=0.;
vec4 tri(vec3 p, vec3 n, float s){ vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; return texture2D(uNoiseT,p.zy*s)*w.x+texture2D(uNoiseT,p.xz*s)*w.y+texture2D(uNoiseT,p.xy*s)*w.z; }
float ridge(float x, float w){ return exp(-x*x/(w*w)); }
vec3 bumpN(vec3 N, vec3 P, float h, float face){ vec3 sx=dFdx(P), sy=dFdy(P), r1=cross(sy,N), r2=cross(N,sx); float d=dot(sx,r1)*face; vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-g); }`;
/**
 * Patches a standard material. "body" is GLSL that may change col (linear), rough, metal and height (metres), given
 * p (boat metres), n (boat-space normal) and px (size of a pixel in metres).
 */
export function dress(mat, u, body, { key, cut = true, pars = '', own = null } = {}) {
  const m = mat; m.onBeforeCompile = s => {
    for (const k of ['uCut', 'uSide', 'uInv', 'uNoiseT', 'uWaterY', 'uWl', 'uBoatL', 'uGhost', 'uCaus', 'uDraft', 'uCausA', 'uCausB', 'uCausS']) s.uniforms[k] = u[k]; s.uniforms.uDid = draftId(m); if (own) Object.assign(s.uniforms, own); if (u.extra) Object.assign(s.uniforms, u.extra);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldP;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wpA=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpA=instanceMatrix*wpA;\n#endif\nvWorldP=(modelMatrix*wpA).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + pars)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec3 p=(uInv*vec4(vWorldP,1.)).xyz; ' + (cut ? 'if(p.z*uSide>uCut) discard;' : '') + ' float px=max(length(dFdx(vWorldP)),length(dFdy(vWorldP))); vec3 n=normalize(mat3(uInv)*inverseTransformDirection(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix)); float height=0.; float wet=0.;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\ngN=normal;\n{ vec3 col=diffuseColor.rgb; float rough=roughness, metal=metalness;\n' + body + '\nfloat dw=uWaterY-vWorldP.y; if(dw>-.9&&gDry<.5){ float w=smoothstep(-.9,-.1,dw+(tri(p,n,.22).r-.5)*.7); wet=max(wet,w); } col*=mix(1.,.62,wet); rough=mix(rough,.16,wet*.75); diffuseColor.rgb=max(col,0.); gR=clamp(rough,.05,1.); gM=clamp(metal,0.,1.); if(height!=0.) normal=bumpN(normal,-vViewPosition,height*smoothstep(.06,.008,px),faceDirection); }')
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nfloat gR, gM;')
      .replace('#include <lights_physical_fragment>', 'roughnessFactor=gR; metalnessFactor=gM;\n#include <lights_physical_fragment>')
      .replace('#include <opaque_fragment>', 'if(gWy<-9999.) gWy=uWaterY; if(gWy>vWorldP.y){ float dd=min(gWy-vWorldP.y,7.); outgoingLight-=(reflectedLight.directSpecular*.9+reflectedLight.indirectSpecular*.7)*smoothstep(0.,.6,dd); outgoingLight*=exp(-dd*vec3(.10,.03,.027)); float da=gWy-vWorldP.y; vec2 cg=vWorldP.xz+uCaus.xy*da; outgoingLight+=reflectedLight.directDiffuse*(min(caustic(cg,da,clamp(log2(max(length(dFdx(cg)),length(dFdy(cg)))/.02),0.,8.)),5.)-1.)*uCaus.w*exp(-max(da,0.)*.03)*exp(-dd*vec3(.10,.03,.027)); }\nif(uGhost>.5&&opacity<1.) diffuseColor.a=mix(.045,.6,pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));\n#include <opaque_fragment>').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(uDraft>.5) gl_FragColor=vec4(gN.xy,vViewPosition.z,uDid+.5*clamp(gInk,0.,1.));');
  };
  m.customProgramCacheKey = () => 'dress-' + key + cut; return m;
}
const std = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });

// ---- shared snippets
const CHIPS = (amt, base) => `{ vec4 a=tri(p,n,.31), b=tri(p+3.7,n,1.35), e=tri(p+1.9,n,.7); float c=a.r*.3+e.g*.3+b.g*.4; float k=smoothstep(${(1 - amt).toFixed(3)},${(1 - amt + .035).toFixed(3)},c+(b.b-.5)*.12); float rim=smoothstep(${(1 - amt - .05).toFixed(3)},${(1 - amt).toFixed(3)},c)*(1.-k); col=mix(col,mix(${base},vec3(.085,.04,.022),smoothstep(.35,.7,b.r)),k); rough=mix(rough,.85,k); metal=mix(metal,.1,k); col*=1.+rim*.18; height-=k*.0012; }`;
const GRIME = s => `{ vec4 a=tri(p,n,.17), b=tri(p+1.3,n,.9); col*=1.-${s}*(a.r*.55+b.g*.45-.28); rough+=(b.g-.5)*.22; height+=(b.b-.5)*.00035; }`;

/** Outer hull: strakes, welds, hungry-horse dishing between frames, flood slots, rust, salt and weed. */
export function hullPaint(u, { upper = [.128, .155, .17], lower = [.045, .052, .056], slots = 'ixc', fin = false } = {}) {
  const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
  const slotFn = slots === 'ixc' ? `
float box(vec2 q, vec2 b){ vec2 d=abs(q)-b; return length(max(d,0.))+min(max(d.x,d.y),0.)-.03; }
float slots(vec3 p, vec3 n){ if(p.y<.6||abs(n.z)<.25) return 1.; float s=1.; float x=p.x;
 float D=texture2D(uDeckY,vec2(x/uBoatL,.5)).r; float y=p.y-(D-1.02);
 float x0=62.7, i=floor((x0-x)/1.535), f=fract((x0-x)/1.535)*1.535; if(x<62.7&&x>13.4){ bool gap=(i>14.5&&i<15.5)||(i>27.5&&i<28.5); float w=gap?.32:.62; s=min(s,box(vec2(f-.7675,y),vec2(w,.072))); }
 if(x>8.2&&x<12.9){ float g=fract((x-8.2)/1.18)*1.18; s=min(s,box(vec2(g-.59,y-.05),vec2(.42,.06))); }
 if(x>13.2&&x<16.4&&i>30.) s=min(s,box(vec2(fract((x-13.2)/.5)*.5-.25,y+.3),vec2(.13,.05)));
 if(x>63.&&x<64.4) s=min(s,box(vec2(fract((x-63.)/.47)*.47-.235,y),vec2(.13,.05))); if(x>65.&&x<69.6){ s=min(s,box(vec2(fract((x-65.)/1.15)*1.15-.575,y-.12),vec2(.4,.055))); } if(x>70.4&&x<73.2) s=min(s,box(vec2(fract((x-70.4)/1.4)*1.4-.7,y-.2),vec2(.42,.07)));
 if(x>9.&&x<71.&&p.y>1.){ float g=fract(x/.9)*.9-.45; s=min(s,length(vec2(g,y-.66))-.035); } return s; }` : `
float box(vec2 q, vec2 b){ vec2 d=abs(q)-b; return length(max(d,0.))+min(max(d.x,d.y),0.)-.03; }
float slots(vec3 p, vec3 n){ if(p.y<.2||abs(n.z)<.2||p.x<uBoatL*.1||p.x>uBoatL*.93) return 1.; float D=texture2D(uDeckY,vec2(p.x/uBoatL,.5)).r; float y=p.y-D; ${fin ? 'return min(1.,box(vec2(fract(p.x/2.2)*2.2-1.1,y+1.9),vec2(.45,.06)));' : 'float s=box(vec2(fract(p.x/.62)*.62-.31,y+.42),vec2(.2,.05)); s=min(s,box(vec2(fract(p.x/.62+.5)*.62-.31,y+.68),vec2(.2,.05))); return s;'} }`;
  const m = std({ color: 0xffffff, roughness: .62, metalness: 0 }); u.extra = { uDeckY: u.uDeckY, uSkin: u.uSkin, uSkinOn: u.uSkinOn, uLine: u.uLine };
  return dress(m, u, `
 float sl=slots(p,n); if(sl<0.) discard; vec4 a=tri(p,n,.043), b=tri(p,n,.29), c=tri(p+5.1,n,1.6); float st=texture2D(uNoiseT,vec2(p.x*.11,p.y*.05+p.x*.003)).a, st2=texture2D(uNoiseT,vec2(p.x*.37,p.y*.11)).a;
 float line=uWl-.05+(b.r-.5)*.22+(c.g-.5)*.08; float up=smoothstep(line-.02,line+.02,p.y);
 col=mix(${f3(lower)},${f3(upper)},up); col*=.86+.3*a.r; col*=1.+(c.g-.5)*.12; rough=mix(.72,.56,up)+(b.g-.5)*.2;
 // plating
 float sr=(p.y+4.03)/1.28, row=floor(sr), hw=ridge((fract(sr)-.5)*1.28,.017), bx=(p.x+mod(row,2.)*3.1)/6.2, vw=ridge((fract(bx)-.5)*6.2,.017); float weld=max(hw,vw); gInk=.8*max(smoothstep(px*1.1,px*.2,abs(fract(sr)-.5)*1.28),smoothstep(px*1.1,px*.2,abs(fract(bx)-.5)*6.2)); height+=weld*.0035*(.7+.6*c.b); float plate=fract(sin(floor(bx+.5)*41.3+floor(sr+.5)*17.7)*437.5); col*=.955+.09*plate;
 float fr=sin(p.x*12.566)*.5+.5; height+=(fr*.0042*(.4+b.r)+a.r*.02+b.r*.004)*step(abs(n.y),.95); if(p.x<10.5||p.x>64.){ vec2 rv=vec2(fract(p.x*7.)-.5,(fract(sr)-.5)*1.28/.1429); float rd=min(length(rv-vec2(0.,.35)),length(rv+vec2(0.,.35))); height+=smoothstep(.16,.08,rd)*.0035*smoothstep(.022,.006,px); }
 // weathering: paint lost to salt water, rust weeping from slots and seams
 float below=smoothstep(.9,-.0,p.y-(uWl+.15)); float loss=smoothstep(.62,.72,a.r*.34+b.g*.36+c.g*.3+below*.075*up+weld*.05); vec3 rust=mix(vec3(.075,.03,.014),vec3(.2,.082,.03),c.r); col=mix(col,mix(vec3(.11,.075,.055),rust,smoothstep(.4,.62,b.r)),loss*(.35+.65*up)); rough=mix(rough,.9,loss);
 float D2=texture2D(uDeckY,vec2(p.x/uBoatL,.5)).r-1.1; float run=smoothstep(.0,-.12,p.y-D2)*exp((p.y-D2)*1.15)*smoothstep(.55,.86,st*.65+st2*.35)*step(abs(n.y),.8); col=mix(col,rust*1.1,clamp(run*1.0,0.,.75)*up); col=mix(col,rust*.8,smoothstep(.09,.0,sl)*.5*smoothstep(.35,.7,b.r)); col*=mix(.55,1.,smoothstep(0.,.02,sl));
 float salt=smoothstep(.55,.85,st2*.5+b.g*.5)*exp(-abs(p.y-uWl-.55)*1.6)*up; col=mix(col,vec3(.42,.45,.45),salt*.34); float weed=(1.-up)*smoothstep(-.9,.0,p.y-line)*smoothstep(.35,.75,b.r*.5+st*.5); col=mix(col,vec3(.028,.05,.018),weed*.75); rough=mix(rough,.95,weed); col=mix(col,vec3(.1,.1,.085),(1.-up)*smoothstep(.62,.8,c.g*.5+b.r*.5)*.4); height+=weed*c.b*.004;
 col*=mix(.8,1.,smoothstep(-3.,1.,p.y));
 // the sea on it: a film that runs down in rivulets, streaks of foam, and steel left wet
 if(uSkinOn>.5){ gDry=1.; vec4 A=lineAt(p.x/uBoatL,p.z<0.?-1.:1.,0.), K=skinAt(p+vec3(b.g-.5,c.r-.5,0.)*vec3(.3,.34,0.)); gWy=vWorldP.y+(A.x-p.y); float t=uCaus.z, side=step(abs(n.y),.92); float lf=clamp(log2(max(px,.001)*256.*6.),3.2,8.), f1=textureLod(uNoiseT,vec2(p.x*1.1,p.y*.2+t*.2),lf-1.2).g, f2=textureLod(uNoiseT,vec2(p.x*2.6,p.y*.5+t*.48),lf).b, fl=f1*.6+f2*.4, film=K.r*side*smoothstep(.2,.5,K.r*.7+fl*.6)*smoothstep(-.03,.03,p.y-A.x);
  wet=clamp(smoothstep(.02,.75,K.b+(st2-.5)*.5+(b.g-.5)*.3)*.5+film*.3,0.,1.)*(1.-weed*.65); col*=1.-.16*wet; height*=1.-.65*wet*max(weed,.6); height+=film*(fl-.5)*.011*smoothstep(.016,.005,px); float lace=textureLod(uNoiseT,vec2(p.x*1.7,p.y*.8+t*.3),max(lf-1.5,2.)).g*.6+textureLod(uNoiseT,vec2(p.x*4.1,p.y*2.6+t*.8),lf).b*.4, kg=min(K.g,.8), fo=smoothstep(.74-kg*.4,1.-kg*.36,lace+.12*(fl-.5))*step(A.x-.05,p.y); col=mix(col,vec3(.55,.6,.61),fo*.75); wet*=1.-fo*.8; }`, { key: 'hull' + slots + fin, pars: 'uniform sampler2D uDeckY; uniform float uSalt;' + SKIN_GLSL + slotFn });
}
/** Grey superstructure paint with rivets, flaking the way the photographs of U-505 show. */
export const towerPaint = u => dress(std({ color: 0xffffff, roughness: .58, metalness: 0 }), u, `col=vec3(.165,.195,.208); ${GRIME('.34')} { float st=texture2D(uNoiseT,vec2((p.x+p.z)*.33,p.y*.12)).a; col=mix(col,vec3(.13,.058,.026),smoothstep(.62,.9,st)*.42*step(abs(n.y),.7)); col=mix(col,vec3(.45,.47,.46),smoothstep(.66,.9,texture2D(uNoiseT,vec2((p.x-p.z)*.51,p.y*.15)).a)*.16); } ${CHIPS(.3, 'vec3(.2,.1,.055)')} if(abs(n.y)<.5){ float along=abs(n.z)>.6?p.x:p.z; float sx=abs(fract(along/1.35)-.5)*1.35, ry=fract(p.y/.085)-.5; float d=length(vec2((.675-sx)-.05,ry*.085)); height+=smoothstep(.014,.007,d)*.004; height+=ridge(.675-sx,.006)*-.003; }`, { key: 'tower' });
export const gearPaint = u => dress(std({ color: 0xffffff, roughness: .5, metalness: .1 }), u, `col=vec3(.12,.142,.15); ${GRIME('.4')} ${CHIPS(.31, 'vec3(.12,.1,.09)')}`, { key: 'gear' });
export const darkSteel = u => dress(std({ color: 0xffffff, roughness: .42, metalness: .75 }), u, `col=vec3(.12,.125,.13); ${GRIME('.5')} { float r=smoothstep(.62,.8,tri(p,n,.7).g); col=mix(col,vec3(.1,.045,.022),r*.7); metal=mix(metal,0.,r); rough=mix(rough,.9,r); }`, { key: 'dark' });
export const bronze = u => dress(std({ color: 0xffffff, roughness: .34, metalness: 1 }), u, `col=vec3(.62,.4,.16); { vec4 a=tri(p,n,.8), b=tri(p,n,3.); float t=smoothstep(.3,.72,a.r*.6+b.g*.4); col=mix(col,vec3(.09,.13,.085),t*.8); metal=mix(1.,.35,t); rough=mix(.28,.75,t); height+=(b.b-.5)*.0006; }`, { key: 'bronze' });
/** Deck planking: tarred pine slats with gaps you can see through, steel at the ends. */
export const deckPaint = (u, steel) => dress(std({ color: 0xffffff, roughness: .85, metalness: 0 }), u, `
 if(p.x<13.||p.x>66.||${steel ? 'true' : 'false'}){ col=vec3(.05,.053,.055); ${GRIME('.6')} vec2 g=fract(p.xz*9.)-.5; height+=smoothstep(.22,.12,length(g))*.004; float r=smoothstep(.6,.78,tri(p,n,.5).g); col=mix(col,vec3(.11,.05,.025),r*.7); }
 else { float az=abs(p.z); bool rail=az>.92&&az<1.04; float w=.095; float k=(az<.92?p.z:p.z)/w; float id=floor(k), f=abs(fract(k)-.5)*w; float len=fract((p.x+mod(id,2.)*.45)/.9)*.9; float fine=smoothstep(.055,.02,px); float gap=rail?0.:mix(.24,smoothstep(.036-px*.6,.036+px*.6,f),fine); if(!rail&&f>.036&&len>.06&&len<.84&&px<.006) discard; { float gr=mix(.5,texture2D(uNoiseT,vec2(p.x*.09+mod(id,8.)*.37,p.z*2.3)).a,fine), sp=tri(p,n,.42).g; float h=mix(.5,fract(sin(id*91.7+floor(p.x/3.6)*13.1)*731.3),fine); col=mix(vec3(.062,.055,.045),vec3(.2,.185,.155),smoothstep(.35,.8,gr*.5+sp*.32+h*.18)); col*=.75+.5*h; rough=.9; height+=gr*.0016; height-=smoothstep(.028,.036,f)*.004*fine; gInk=.7*smoothstep(.03,.012,px)*max(smoothstep(px*1.1,px*.2,.0475-f),smoothstep(px*1.1,px*.2,abs(fract(p.x/3.6)-.5)*3.6)); float bt=min(abs(fract(p.x/3.6)-.5)*3.6,9.); col*=smoothstep(.004,.012,abs(abs(fract(p.x/3.6)-.5)-.5)*3.6)*.8+.2; vec2 sc=vec2(fract(p.x/.6)*.6-.3,f); height-=smoothstep(.009,.005,length(sc))*.003; col=mix(col,vec3(.006),gap); rough=mix(rough,1.,gap); } if(rail){ col=vec3(.07,.075,.078); height+=.01*ridge(az-.98,.03); } }`, { key: 'deck' + steel });
export const redLead = u => dress(std({ color: 0xffffff, roughness: .7, metalness: 0 }), u, `col=vec3(.17,.17,.155); ${GRIME('.5')} { float f=abs(fract((p.x-9.2)/2.1)-.5)*2.1; height+=ridge(f-1.05,.02)*.004; } ${CHIPS(.36, 'vec3(.16,.05,.025)')}`, { key: 'ph' });
/** Ivory interior paint, dirtier low down and near the engines, as the 1946 report describes. */
// One program serves every colour: what differs is passed in, because building programs is what makes a device stall.
export const ivory = (u, tint = [.62, .59, .47], key = 'ivory') => dress(std({ color: 0xffffff, roughness: .46, metalness: 0 }), u, `col=uTint; { vec4 a=tri(p,n,.5), b=tri(p+2.,n,2.4), c=tri(p,n,9.); float dirt=smoothstep(.35,.85,a.r*.5+b.g*.5)*.34+smoothstep(.1,-1.6,p.y)*.22; col*=1.-dirt; col=mix(col,col*vec3(1.,.93,.78),a.g*.35); float k=smoothstep(.735,.765,a.g*.35+b.g*.45+c.g*.2); col=mix(col,vec3(.07,.045,.032),k*.9); rough=mix(rough+(b.b-.5)*.18,.85,k); height+=(c.b-.5)*.00025-k*.0006; }`, { key: 'ivory', pars: 'uniform vec3 uTint;', own: { uTint: { value: new THREE.Vector3(...tint) } } });
export const plain = (u, col, { rough = .5, metal = 0, wear = .4, key }) => dress(std({ color: 0xffffff, roughness: rough, metalness: metal }), u, `col=uTint; { vec4 a=tri(p,n,.8), b=tri(p+1.,n,4.); float w=a.r*.5+b.g*.5; col*=1.-uWear*(w-.35); rough+=(b.g-.5)*.25; height+=(b.b-.5)*.0002; float r=smoothstep(.72,.86,w)*step(.5,metalness); col=mix(col,col*.35,r*.7); rough=mix(rough,.8,r); }`, { key: 'plain', pars: 'uniform vec3 uTint; uniform float uWear;', own: { uTint: { value: new THREE.Vector3(...col) }, uWear: { value: wear } } });
