// The surface as light meets it: height and slope (square of 3 m from surface.js, a swell everywhere), refraction both ways, sky, froth on it.
// Goes into the pictures of breathview.js when the breath has a surface over it (SURF).
import { SWELL } from './surface.js';
const f = (x) => { const s = String(+x.toPrecision(6)); return /[.e]/.test(s) ? s : s + '.'; };
export const TOP = (L) => /* glsl */`
#define SURF 1
uniform sampler2D tS; uniform float uS, uAb, uNr, uFd, uTx, uPy; uniform vec4 uNP; uniform vec2 uSc; /* height of the rest, eye over it, eye close to it, how much of the under water is seen from above, near plane */
const float SL=${f(L)}, SW=.1;
/* cubic B-spline by four looks: slopes without corners */
vec4 cub(sampler2D t, vec2 u, float M){ vec2 p=u*M-.5, i=floor(p), f=p-i, f2=f*f, f3=f2*f, w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, a=w0+w1, b=w2+w3, x=(i-.5+w1/a)/M, y=(i+1.5+w3/b)/M; return (textureLod(t,vec2(x.x,x.y),0.)*a.x+textureLod(t,vec2(y.x,x.y),0.)*b.x)*a.y+(textureLod(t,vec2(x.x,y.y),0.)*a.x+textureLod(t,vec2(y.x,y.y),0.)*b.x)*b.y; }
/* light swell: height, slopes. ft: size of a point of the picture on the water, shorter waves than that fade out */
vec3 swl(vec2 x, float ft){ vec3 o=vec3(0.); vec3 k; float a, gu=.75+.45*sin(x.x*.9+1.7*sin(x.y*.6+uT*.11))*sin(x.y*1.1-uT*.16+1.3*sin(x.x*.7)); /* the short ones come in cat's paws */ ${SWELL.map((s, i) => `k=vec3(${f(s.x)},${f(s.z)},${f(s.k)}); a=dot(k.xy,x)-${f(s.w)}*uT+${f(s.p)}; ${i > 1 ? `{ float g=k.z*ft; g=${f(s.a)}*exp(-g*g*.35)${i > 4 ? (i % 2 ? '*(1.5-gu)' : '*gu') : ''};` : `{ float g=${f(s.a)};`} o+=g*vec3(sin(a),cos(a)*k.xy); }`).join('\n')} return o; }
float swh(vec2 x){ return ${SWELL.slice(0, 8).map(s => `${f(s.a)}*sin(dot(vec2(${f(s.x)},${f(s.z)}),x)-${f(s.w)}*uT+${f(s.p)})`).join('+')}; }
float inT(vec2 x){ vec2 a=abs(x-uSc)/SL*2.; return step(max(a.x,a.y),.985); }
float etaL(vec2 x){ return swh(x)+(inT(x)>.5?textureLod(tS,(x-uSc)/SL+.5,0.).r:0.); }
/* height, slope x, slope z, froth */
vec4 top4(vec2 x, float ft){ vec4 a=vec4(swl(x,ft),0.); if(inT(x)>.5) a+=cub(tS,(x-uSc)/SL+.5,uTx); return a; }
/* way along a ray to the surface; -1: none */
float hitS(vec3 o, vec3 d){ float h=SW; float a=uS-o.y; if(uNr>.5){ float k=abs(d.y)<1e-4?1e-4*(d.y<0.?-1.:1.):d.y, t0=(a-h)/k, t1=(a+h)/k; if(t0>t1){ float s=t0; t0=t1; t1=s; } if(t1<0.) return -1.; t0=max(t0,0.); t1=min(t1,40.); float s0=sign(o.y+d.y*t0-uS-etaL(o.xz+d.xz*t0)), t=t0, g=max((t1-t0)/22.,.004), q=1.; for(int i=0;i<22;i++){ float n=t0+(t1-t0)*pow(float(i+1)/22.,2.2); vec3 p=o+d*n; float e=p.y-uS-etaL(p.xz); if(e*s0<0.){ float lo=t, hi=n; for(int j=0;j<5;j++){ float m=.5*(lo+hi); p=o+d*m; if((p.y-uS-etaL(p.xz))*s0<0.) hi=m; else lo=m; } return .5*(lo+hi); } t=n; } return d.y*s0<0.?t1:-1.; }
  float t=a/d.y; if(t<0.) return -1.; if(t>60.) return t; for(int i=0;i<3;i++){ vec3 p=o+d*t; t=(a+etaL(p.xz))/d.y; } return max(t,.001); }
`;
export const LIGHT = /* glsl */`
uniform mat4 uInv; uniform vec2 uFrag; uniform vec3 uB0,uB1; varying float vAf;
/* a summer sky: pale at the edge, blue above, thin cloud, the sun as a soft disc */
vec3 skyA(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.46,.78,1.02),vec3(.12,.36,.82),pow(smoothstep(0.,.85,y),.7)); vec2 q=d.xz/(y+.25); float w=sin(q.x*1.7+.6*sin(q.y*2.3))*sin(q.y*1.3+1.+.7*sin(q.x*1.9)); c=mix(c,vec3(.74,.93,1.06),.30*smoothstep(.0,.9,w)*smoothstep(.02,.3,y)); float s=max(dot(d,uSun),0.); return c+vec3(1.,.93,.78)*(.35*pow(s,14.)+30.*pow(s,1500.)); }
/* the same through water, toned as the window was before */ vec3 skyW(vec3 d){ return skyA(d)*vec3(.72,1.28,1.45)+vec3(0.,.06,.10); }
/* the light that comes back out of deep clear water, seen from above */
vec3 deep(vec3 d){ return mix(vec3(.004,.066,.150),vec3(.010,.135,.245),smoothstep(-1.,-.55,d.y)); }
/* what lies behind, roughly, for things laid over it from the air */ vec3 backA(vec3 d){ float y=max(-d.y,.02), F=fres(y,1./N); return mix(deep(refract(d,vec3(0.,1.,0.),1./N)),skyA(vec3(d.x,y,d.z)),F); }
/* froth has a grain: patches and threads, thinning out from the thin places first */
float grain(vec2 x, float c, float ft){ if(c<.003) return 0.; float a=n3(vec3(x*64.,uT*.25)), b=n3(vec3(x*150.+7.,uT*.4)), m=.62*a+.38*b; m=mix(m,.5,smoothstep(.004,.02,ft)); float s=.44+3.*ft; return smoothstep(1.-s,1.+s,m+min(c,1.)*1.15); }
/* seen from under water. o: on the glass of the lens, d: direction, far: the old picture of the far surface */
vec3 under(vec3 o, vec3 d, vec3 far, float t){ if(t>18.) return far;
  vec3 p=o+d*t; float ft=t/(uPy*max(abs(d.y),.08)); vec4 q=top4(p.xz,ft); vec3 n=normalize(vec3(-q.y,1.,-q.z)); float ci=max(dot(d,n),.001), F=1.-smoothstep(.648,.708,ci)*(1.-fres(max(ci,.69),N)); /* the edge of the window (.666) is not a knife: ripples smaller than are drawn blur it */ vec3 r=reflect(d,-n), c=mix(vec3(.0030,.044,.100),vec3(.0055,.070,.155),smoothstep(-.8,-.1,r.y));
  if(F<.999){ vec3 x=refract(d,-n,N); if(dot(x,x)<.5) x=normalize(vec3(d.x,.01,d.z)); /* what the window shows is toned as before, near it brighter */ c=mix(skyW(x),c,F); }
  if(F>.05&&uLow<.5){ /* the mirror shows the cloud from its other side */ vec3 rr=r; rr.y=min(rr.y,-.02); vec3 a=(uB0-p)/rr, b=(uB1-p)/rr, l=min(a,b), h=max(a,b); float t0=max(max(l.x,max(l.y,l.z)),0.), t1=min(min(h.x,min(h.y,h.z)),t0+1.4); if(t1>t0){ vec4 v=veil(p,rr,t0,t1,4.,.5); c=mix(c,c*v.a+v.rgb,F); } }
  float g=grain(p.xz,q.w,ft)*.8; /* froth from below: it holds back the sky and glows itself */ c=mix(c,mix(vec3(.12,.44,.62),vec3(.30,.66,.80),smoothstep(.5,.75,d.y)),g);
  float k=exp(-t*uHaze*1.6), fa=1.-exp(-pow(t/7.,2.)); c=mix(vec3(.010,.125,.265)*(.6+.8*smoothstep(0.,.8,d.y)),c,k); return mix(c,far,fa); }
/* seen from above; back: light that comes up through it */
vec3 above(vec3 o, vec3 d, float t, vec4 v){
  vec3 p=o+d*t; float ft=t/(uPy*max(abs(d.y),.05)); vec4 q=top4(p.xz,ft); vec3 n=normalize(vec3(-q.y,1.,-q.z)); float ci=max(-dot(d,n),.02), F=fres(ci,1./N); vec3 r=reflect(d,n); r.y=abs(r.y); vec3 w=refract(d,n,1./N); vec3 c=deep(w)*(1.+.9*dot(w.xz,uSun.xz)); c=c*mix(1.,v.a,uFd)+v.rgb*uFd*1.5; c=mix(c,skyA(r),F);
  float g=grain(p.xz,q.w,ft); c=mix(c,vec3(.80,1.46,1.80)*(.72+.28*clamp(dot(n,uSun),0.,1.)),g*.8); return mix(c,skyA(vec3(d.x,.03,d.z)),smoothstep(12.,45.,t)); }
/* is this point of the picture under water? the glass of the lens against the waves */
vec4 glass(vec4 dd){ vec3 V=normalize(dd.xyz/dd.w-cameraPosition), P=cameraPosition+V*(uNP.w/max(dot(V,uNP.xyz),.2)); return vec4(P,P.y-uS-etaL(P.xz)); }
bool dry(){ if(uNr<.5) return uAb>.5; vec4 c=uInv*vec4(gl_FragCoord.xy*uFrag-1.,1.,1.); return glass(c).w>0.; }
`;
// where something under water seems to be for an eye in the air: the way of the light worked out for a flat surface (Snell), then shifted by the slope where it comes out
export const SEEM = /* glsl */`
vec3 seem(vec3 p){ if(uAb<.5) return p; vec3 e=cameraPosition; float H=e.y-uS, h=uS-p.y; if(h<.002||H<.002) return p; vec2 g=p.xz-e.xz; float D=length(g), x=D*H/(H+h/1.34); if(D<1e-4) return vec3(p.x,uS-h/1.34,p.z); for(int i=0;i<4;i++){ float a=sqrt(x*x+H*H), b=sqrt((D-x)*(D-x)+h*h), f=x/a-1.34*(D-x)/b, f1=H*H/(a*a*a)+1.34*h*h/(b*b*b); x=clamp(x-f/f1,0.,D); }
  vec2 c=e.xz+g*(x/D); vec4 s=textureLod(tS,(c-uSc)/SL+.5,0.)*inT(c); vec3 w=swl(c,.01); vec2 sl=s.yz+w.yz; sl/=1.+3.*length(sl); /* no hard folds */ c+=sl*.25*h/(1.+h/.16); /* deep ones would be drawn together into a bright line */ vec3 X=vec3(c.x,uS,c.y), d=X-e; float l=length(d); return e+d/l*(l+sqrt((D-x)*(D-x)+h*h)/1.34); }
/* small ones never above the water; f: lying at it */
varying float vAf; vec3 capped(vec3 p, float D, float f){ vAf=f; if(p.y<uS-.14&&f<=0.) return p; float y=uS+etaL(p.xz)-.35*D; p.y=min(mix(p.y,y,f),y); return p; }
#ifdef MIRROR
/* the picture of a small one in the surface seen from below, where the surface is a mirror: bent by the slope between, gone inside the window */
vec3 mirr(vec3 p, out float w){ float h=uS-p.y; vec3 m=vec3(p.x,uS+h,p.z), e=cameraPosition; float H=uS-e.y; w=0.; if(h>1.3||H<.01||uAb>.5) return m; vec2 c=mix(e.xz,m.xz,H/(H+h)); vec4 s=textureLod(tS,(c-uSc)/SL+.5,0.)*inT(c); vec3 g=swl(c,.01); vec2 sl=s.yz+g.yz; float et=s.r+g.x; m.xz+=2.*sl*h; m.y+=2.*et; vec3 d=normalize(vec3(c.x,uS,c.y)-e); float ci=dot(d,normalize(vec3(-sl.x,1.,-sl.y))); w=(1.-smoothstep(.62,.68,ci))*(1.-smoothstep(.8,1.3,h))*smoothstep(.012,.05,H)*.85; return m; }
#endif
`;
