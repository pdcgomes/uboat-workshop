// The surface as light meets it: height and slope (square of 3 m from surface.js, a swell everywhere), refraction both ways, sky, froth on it.
// Goes into the pictures of breathview.js when the breath has a surface over it (SURF).
import { SWELL } from './surface.js';
const f = (x) => { const s = String(+x.toPrecision(6)); return /[.e]/.test(s) ? s : s + '.'; };
export const TOP = (L) => /* glsl */`
#define SURF 1
uniform sampler2D tS; uniform float uS, uAb, uNr, uFd, uTx, uPy; uniform vec4 uNP,uFl; uniform vec2 uSc,uFv; uniform sampler2D tF; /* height of the rest, eye over it, eye close to it, how much of the under water is seen from above, near plane */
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
/* what a breath leaves at the top: single bubbles that lie on the water and ride with it, none of them smeared. The froth of surface.js says how many there are; what thins out does so along threads, so that holes open between.
   one layer of them, one to a cell of the width h: x the bright rim, y all that it covers, z the glint of the sun in its film */
vec3 bub(vec2 X, float h, float s, float D, float ft){ /* too small for the points of the picture: their mean, or they would glitter like salt */ float av=smoothstep(.30,.85,ft*.72/h); vec3 mn=vec3(.23,.42,0.)*D*D; if(av>.99) return mn; X=mat2(cos(s),sin(s),-sin(s),cos(s))*X/h+s*7.31; vec2 i=floor(X), f=X-i-.5; vec3 r=h3(vec3(i,s*3.)); float R=(.27+.21*r.z*r.z)*smoothstep(r.x,r.x+.07,D*1.07); if(R<.04) return mn*av; f-=(vec2(r.y,fract(r.x*17.3))-.5)*(1.-2.*R); float l=length(f)/R, w=min(ft/(h*R),1.6), d=1.-smoothstep(1.-.5*w,1.+.5*w,l); vec2 g=f/R-vec2(.32,-.38); return mix(vec3(d*smoothstep(.45-.45*w,.88,l),d,step(.55,fract(r.y*9.7))*d*(1.-smoothstep(.12,.22+w,length(g)))/(1.+4.*w*w)),mn,av); }
/* x: rims, y: covered, z: glints, w: the milky water under them */
vec4 fizz(vec2 x, float c, float ft, vec4 fd){ c=max(c-.004,0.); if(c<=0.) return vec4(0.); vec3 o=vec3(0.); float cv=min(c*FZC,1.), gl=0.; for(int s=0;s<2;s++){ float w=s==0?uFl.z:uFl.w; if(w<.02) continue; vec2 X=x-(s==0?fd.xy*uFl.x:fd.zw*uFl.y)+float(s)*3.7; float n=n3(vec3(X*17.,uT*.12+float(s)*9.))*.62+n3(vec3(X*41.,uT*.17+4.))*.38, rg=clamp(1.-abs(n-.5)*3.5,0.,1.); float D=clamp(cv*1.9-(1.-rg)*(1.25-.55*cv),0.,1.)*min(1.,1.8*w); gl+=w*D; if(D<.01) continue;
    vec3 b=bub(X,.0050,.4,D,ft), q; q=bub(X,.0061,1.7,D,ft); b=max(b,q*vec3(.8,1.,1.)*step(b.y,.5)); q=bub(X,.0125,2.6,D*.6,ft); b=mix(b,q,q.y); q=bub(X,.030,.9,D*.22,ft); b=mix(b,q,q.y); o=max(o,b); }
  float g=1.-exp(-2.2*c*c/(c+.15)); return vec4(o,g*(.35+.65*gl)); }
/* how far the water that wells up here has been smoothed */ float calm(vec4 fd){ return smoothstep(.008,.045,length(fd.xy)*uFv.x*uFl.z+length(fd.zw)*uFv.y*uFl.w); }
/* seen from under water. o: on the glass of the lens, d: direction, far: the old picture of the far surface */
vec3 under(vec3 o, vec3 d, vec3 far, float t){ if(t>18.) return far;
  vec3 p=o+d*t; float ft=t/(uPy*max(abs(d.y),.08)); vec4 q=top4(p.xz,ft); { /* fine ripples of 7 to 14 cm, in patches, their crests bent: they make the edge of the window tremble */ vec2 z=p.xz, h=z+.045*vec2(sin(z.y*11.+1.6*sin(z.x*5.+.3*uT)),sin(z.x*9.+2.+1.4*sin(z.y*6.-.25*uT))), k1=vec2(40.,20.), k2=vec2(-25.,55.), k3=vec2(66.,-52.); float g1=smoothstep(.35,.75,n3(vec3(z*3.1,uT*.15))), g2=smoothstep(.35,.75,n3(vec3(z*3.7+9.,uT*.17))), g3=smoothstep(.4,.8,n3(vec3(z*5.1+4.,uT*.2))); q.yz+=(1.-smoothstep(.03,.3,q.w))*(.030*g1*k1/44.7*cos(dot(k1,h)-21.1*uT)*exp(-ft*ft*750.)+.026*g2*k2/60.4*cos(dot(k2,h)-24.7*uT+1.3)*exp(-ft*ft*1300.)+.018*g3*k3/84.0*cos(dot(k3,h)-29.4*uT+4.)*exp(-ft*ft*2500.)); } vec3 n=normalize(vec3(-q.y,1.,-q.z)); float ci=max(dot(d,n),.001), F=1.-smoothstep(.655,.688,ci)*(1.-fres(max(ci,.68),N)); /* the edge of the window (.666) is not a knife: ripples smaller than are drawn blur it */ vec3 r=reflect(d,-n), c=mix(vec3(.0030,.044,.100),vec3(.0055,.070,.155),smoothstep(-.8,-.1,r.y));
  if(F<.999){ vec3 x=refract(d,-n,N); if(dot(x,x)<.5) x=normalize(vec3(d.x,.01,d.z)); /* what the window shows is toned as before, near it brighter */ c=mix(skyW(x),c,F); }
  if(F>.05&&uLow<.5){ /* the mirror shows the cloud from its other side */ vec3 rr=r; rr.y=min(rr.y,-.02); vec3 a=(uB0-p)/rr, b=(uB1-p)/rr, l=min(a,b), h=max(a,b); float t0=max(max(l.x,max(l.y,l.z)),0.), t1=min(min(h.x,min(h.y,h.z)),t0+1.4); if(t1>t0){ vec4 v=veil(p,rr,t0,t1,4.,.5); c=mix(c,c*v.a+v.rgb,F); } }
  if(q.w>.004){ vec4 fr=fizz(p.xz,q.w,ft,textureLod(tF,(p.xz-uSc)/SL+.5,0.)); /* froth from below: it holds back the sky and glows itself; each bubble a pale pane with a dark rim before the bright, a bright one before the dark */ float wd=smoothstep(.45,.75,d.y); c=mix(c,mix(vec3(.12,.44,.62),vec3(.32,.70,.85),wd),fr.w*.55); c*=1.-.62*fr.x*wd; c=mix(c,vec3(.20,.62,.80),fr.y*(1.-wd)*.35)+vec3(.30,.62,.70)*(fr.x*(1.-wd)*.55+fr.z*.5); }
  float k=exp(-t*uHaze*1.6), fa=1.-exp(-pow(t/7.,2.)); c=mix(vec3(.010,.125,.265)*(.6+.8*smoothstep(0.,.8,d.y)),c,k); return mix(c,far,fa); }
/* seen from above; back: light that comes up through it */
vec3 above(vec3 o, vec3 d, float t, vec4 v){
  vec3 p=o+d*t; float ft=t/(uPy*max(abs(d.y),.05)); vec4 q=vec4(0.), fd=q; float cm=0.; if(inT(p.xz)>.5){ vec2 u=(p.xz-uSc)/SL+.5; q=cub(tS,u,uTx); fd=textureLod(tF,u,0.); cm=max(calm(fd),smoothstep(.03,.3,q.w)); } /* where it boils the short waves are gone: water that wells up and spreads smooths them, so the sky lies differently on it */ q.xyz+=swl(p.xz,ft+.11*cm);
  if(cm<.98&&ft<.03){ /* ripples of 4 to 11 cm that the least wind makes (with them the slopes come to about .08, Cox and Munk 1954 give .11 at 2 m/s); on the water that wells up they are gone, so it lies there like glass */ vec2 z=p.xz, h=z+.05*vec2(sin(z.y*9.+1.4*sin(z.x*4.+.2*uT)),sin(z.x*7.+2.+1.3*sin(z.y*5.-.2*uT))); float g=(1.-cm)*(.35+.9*smoothstep(-.6,.7,sin(z.x*2.1+1.3*sin(z.y*1.7+.13*uT))*sin(z.y*2.6-.17*uT+1.1*sin(z.x*1.9)))), f2=ft*ft*.5; vec2 k1=vec2(52.,28.), k2=vec2(63.,85.), k3=vec2(148.,-36.); vec3 gr=.55+.55*sin(vec3(z.x*5.3+z.y*3.1,z.y*7.1-z.x*2.3,z.x*8.7+z.y*1.9)+2.*sin(vec3(z.y*4.7-z.x*6.1,z.x*5.9+z.y*2.2,z.y*9.3))+uT*vec3(-.9,.7,-1.1)); /* they run in short groups */ q.yz+=g*(.050*gr.x*k1/59.1*cos(dot(k1,h)-24.4*uT)*exp(-3490.*f2)+.042*gr.y*k2/105.8*cos(dot(k2,h)-33.4*uT+1.3)*exp(-11190.*f2)+.034*gr.z*k3/152.3*cos(dot(k3,h)-41.8*uT+4.)*exp(-23200.*f2)); } vec3 n=normalize(vec3(-q.y,1.,-q.z)); float ci=max(-dot(d,n),.02), F=fres(ci,1./N); vec3 r=reflect(d,n); r.y=abs(r.y); vec3 w=refract(d,n,1./N); vec3 c=deep(w)*(1.+1.5*dot(w.xz-refract(d,vec3(0.,1.,0.),1./N).xz*.4,uSun.xz)); /* light that comes up again, more of it on the slopes that lean to the sun: this shows the lifted water and the rings */ c=c*mix(1.,v.a,uFd)+v.rgb*uFd*1.5; vec4 fr=fizz(p.xz,q.w,ft,fd); float lt=.72+.28*clamp(dot(n,uSun),0.,1.); c=mix(c,vec3(.30,.86,1.02)*lt,fr.w*.70); c=mix(c,skyA(r),F);
  c=mix(c,vec3(.36,.84,1.04)*lt,fr.y*.34); c=mix(c,vec3(.80,1.36,1.60)*lt,fr.x*.66)+vec3(1.1,1.2,1.15)*fr.z; return mix(c,skyA(vec3(d.x,.03,d.z)),smoothstep(12.,45.,t)); }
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
