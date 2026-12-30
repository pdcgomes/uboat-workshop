// How things that are rooted and soft give way to the water. One law for all: seaweeds, soft corals, fans, whips. The water itself comes from swell.js: the same swell, the same current.
// A stalk is a line that keeps its length: it bends in an even bow round its root, further the faster the water goes, and comes late by its size and stiffness.
import { SWELL_GLSL } from './swell.js';
const RAD = Math.PI / 180;
/** The current of a place as uniforms: x, z in metres a second, how much faster gusts run than the water itself, how strongly the diver pushes. */
export const pushOf = card => { const c = card.current || { toward: card.swell.toward, speed: 0 }; return [Math.cos(c.toward * RAD) * (c.speed || 0), Math.sin(c.toward * RAD) * (c.speed || 0), 6, 1]; };
/** Water that stands still: for pages without a place. */
export const still = () => ({ uSwell: { value: [1, 0, 0, 0] }, uStream: { value: [0, 0, 0, .9] }, uPush: { value: [0, 0, 6, 0] } });
export const SWAY_GLSL = `${SWELL_GLSL} uniform vec4 uPush;
/* 0 to 1: stronger and weaker stretches some metres long that run through the reef with the current */
float gust(vec2 p){ vec2 q=p-uStream.xy*uPush.z; float a=sin(q.x*.55+q.y*1.25+1.1*sin(q.x*.83)), b=sin(q.y*2.3-q.x*1.4+1.7*sin(q.y*.6)); return .5+.36*a+.14*b; }
/* the water that pushes at p, metres a second, late seconds ago */
vec3 waterAt(vec3 p, float late){ vec2 c=uPush.xy; float cc=max(dot(c,c),1e-8), t=dot(uStream.xy,c)/cc-late, g=gust(p.xz), h=sin(p.x*.7-p.z*.5+t*.23)+.6*sin(p.z*1.1+p.x*.4-t*.41); /* the swell comes in strong and weak waves; a shorter sea from another side crosses it; the current wanders */ float b=t*1.31-dot(p.xz,vec2(.35,-.12)), amp=.25+1.5*g; vec2 w2=vec2(uSwell.x*.86+uSwell.y*.5,uSwell.y*.86-uSwell.x*.5); return surge(p,late)*amp+vec3(w2.x,0.,w2.y)*(uSwell.z*uStream.w*.42*sin(b)*(1.3-.6*g))+vec3(c.x,0.,c.y)*(-.3+3.6*g)+vec3(-c.y,0.,c.x)*.9*h; }
vec3 turnBy(vec3 v, vec3 k, float a){ float c=cos(a), s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
/* c: a place on the stalk, seen from its root. o: what hangs on it there. n: its lean. d: the way the whole stalk stands. s: 0 at the root, 1 at the tip. w: the water. limp: how much of the way round to the water it goes at most. hold: the speed that brings it seven tenths there */
void bend(inout vec3 c, inout vec3 o, inout vec3 n, vec3 d, float s, vec3 w, float limp, float hold){ float v=length(w); vec3 k=cross(d,w); float l=length(k); if(l<1e-6) return; k/=l; float a=limp*atan(l,dot(d,w))*v/sqrt(v*v+hold*hold)*s, h=.5*a; c=turnBy(c,k,h)*(h>1e-3?sin(h)/h:1.); o=turnBy(o,k,a); n=turnBy(n,k,a); }
/* the water along the ground: what goes into the ground (its own way out is g) is taken off, and the flow runs a little away from it, as water does over rock */
vec3 along(vec3 w, vec3 g){ w-=g*min(dot(w,g),0.); return w+g*length(w)*.24; }
/* the same as bend, for a stalk with a curve of its own: rest is that curve as a turn from root to tip. Both turns are laid together before the stalk is bowed, so its length stays */
void bendOf(inout vec3 c, inout vec3 o, inout vec3 n, vec3 d, float s, vec3 w, float limp, float hold, vec3 rest){ float v=length(w); vec3 k=cross(d,w); float l=length(k); vec3 t=rest; if(l>1e-6) t+=k/l*limp*atan(l,dot(d,w))*v/sqrt(v*v+hold*hold); float a=length(t); if(a<1e-5) return; k=t/a; a*=s; float h=.5*a; c=turnBy(c,k,h)*(h>1e-3?sin(h)/h:1.); o=turnBy(o,k,a); n=turnBy(n,k,a); }
/* A skeleton is a chain of such stalks. turnOf: the whole turn of a stalk from root to tip, as an axis times an angle. */
vec3 turnOf(vec3 d, vec3 w, float limp, float hold, vec3 rest){ float v=length(w); vec3 k=cross(d,w); float l=length(k); return l>1e-6?rest+k/l*limp*atan(l,dot(d,w))*v/sqrt(v*v+hold*hold):rest; }
/* carry: a place a on a stalk (seen from the stalk's root, s along it) goes where the stalk goes, and all that grows there (c, o, n, d) is turned with it. The stalk's own skin takes the same way, so a branch never leaves the place it grew from; its own bend (bendOf with its own s, which begins at 0) comes on top */
void carry(inout vec3 a, inout vec3 c, inout vec3 o, inout vec3 n, inout vec3 d, vec3 t, float s){ float q=length(t); if(q<1e-5) return; vec3 k=t/q; q*=s; float h=.5*q; a=turnBy(a,k,h)*(h>1e-3?sin(h)/h:1.); c=turnBy(c,k,q); o=turnBy(o,k,q); n=turnBy(n,k,q); d=turnBy(d,k,q); }
/* small quick shaking, in step with the swell's own clock so that it never jumps */
float tremble(float ph, float s){ return .6*sin(7.*uSwell.w+ph+s*3.)+.4*sin(11.*uSwell.w+ph*1.7-s*4.); }`;
