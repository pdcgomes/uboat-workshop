// The painted turf goes with the swell on all rock, as far as one can see it: it lies over, shows its light or its dark side, and stands up again. Threads near the eye (turf.js) ask the same function, so paint and threads turn light together.
// Added to the ground's finished shader from outside: groundskin.js itself is not changed. If a line is not found there, that part stays still and the console says so.
import { SWELL_GLSL } from './swell.js'; import { swap } from './wrap.js';
/* combed: xyz which way the turf lies and how far (0 to about 1), w how much lighter (above 0) or darker it looks from here */
const F1 = v => Number(v).toFixed(4), WAVE = `vec3 gPush=vec3(0.); float gSheen=0.; vec4 combed(vec3 P, vec3 G, vec3 V){ vec4 k=v4(P*${F1(1 / 1.7)}+5.); vec3 w=surge(P,k.x*1.4); w-=G*dot(w,G); float s=length(w), much=s/(.07+s); if(s<1e-4) return vec4(0.); /* gusts: the water is not equally fast everywhere. Their pattern is carried along by the water itself, so light bands run over the rock and back */ vec3 q=P-gone(P,k.x*1.4)*1.5-vec3(uStream.x,0.,uStream.y); vec4 a=v4(q*${F1(1 / .42)}), b=v4(q*${F1(1 / .15)}+9.); float gust=smoothstep(.30,.70,a.x*.62+b.y*.38), lie=much*(.45+.75*gust); vec3 d=w/s; return vec4(d*lie,much*((gust-.42)*.85+.40*dot(d,-V))); }`;
/** M: the ground's material, after stand.js. U: the uniforms of the swell. c: { sheen, shift, tilt }. */
export function waveTurf(M, U, c) { if (M.fragmentShader.includes('combed(')) return; let f = M.fragmentShader;
  f = swap(f, 'struct Coat {', (f.includes('swellAt(') ? '' : SWELL_GLSL) + WAVE + '\nstruct Coat {');
  f = swap(f, 'vec3 rock=vec3(0.), rN=G;', `if((floorW<.995&&D<16.)||D<1.4){ vec4 k=combed(P,G,toE/D)*smoothstep(16.,9.,D); gPush=k.xyz; gSheen=k.w; } vec3 rock=vec3(0.), rN=G;`);
  f = swap(f, 'laid(P,vec2(1.,0.),.21,2.,l,h);', `laid(P-gPush*${F1(c.shift)},vec2(1.,0.),.21,2.,l,h);`);
  f = swap(f, 't=mix(t,c_sand*(.35+.5*h.y)', `t*=max(1.+gSheen*${F1(c.sheen)},.4); t=mix(t,c_sand*(.35+.5*h.y)`);
  f = swap(f, 'o.lean=mix(o.lean,l*3.4+l1*1.7,tw);', `o.lean=mix(o.lean,l*3.4+l1*1.7+gPush*${F1(c.tilt)},tw);`);
  /* the felt close to the eye: each thread is held at its foot and goes with the water by its height, so tips swing over the threads below */
  f = swap(f, 'laid(P+.31,vec2(.8,-.6),.047,10.,lf,hf);', `laid(P+.31,vec2(.8,-.6),.047,10.,lf,hf); if(D<.9){ float up=smoothstep(.12,.95,hf.x)*smoothstep(.9,.6,D); laid(P+.31-gPush*${F1(c.felt ?? .0042)}*up,vec2(.8,-.6),.047,10.,lf,hf); lf+=gPush*.10*up; }`);
  f = swap(f, 'vec2 pf=p;', `vec2 pf=p-gPush.xz*${F1((c.felt ?? .0042) * .7)};`);
  M.fragmentShader = f; M.uniforms.uSwell = U.uSwell; M.uniforms.uStream = U.uStream; M.needsUpdate = true; }
/** The swell's shader text, unless the light functions already bring it. */
export const swellFor = head => head.includes('swellAt(') ? '' : SWELL_GLSL;
