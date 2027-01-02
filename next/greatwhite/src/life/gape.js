// What the jaws of a great white do to the place of a point of its head. Written once, in plain numbers that are at the same time GLSL and JavaScript: the shader and the test run the very same lines.
// The rule of it: bones first. The lower jaw with the chin turns as one solid bar, the skull and the trunk do not change at all. Soft are only the strip between the bar and the bone of the tongue, the web at the corner, the lips, and the flaps of the gills.
// Head lengths are shares of the body length. s = -x: way from the snout; y up; z to the side.
const f = v => { const s = Number(v).toFixed(5); return s; };
export const JAW = 1.27; // radians the lower jaw turns when it is all the way down
/** The web of skin behind the corner of the mouth. Under the cheek the head falls in towards the jaw like a step; over it lies a taut skin from the cheek down to the throat. up, low: heights of its two edges; cheek, throat: half the breadth of the head there at the corner and how much more per length backwards; full: how far the muscle under it pushes it out; from, to: where it begins and is gone; rest: how much of it is there with the mouth shut. */
export const WEB = { up: -.022, low: -.062, cheek: [.0690, .29], throat: [.0545, .42], full: .0022, from: [.1180, .1335], to: [.168, .195], rest: .82, corner: .0052 };
const webText = (w, SC) => `float wt=clamp((${f(w.up)}-y0)/${f(w.up - w.low)},0.,1.), wz=mix(${f(w.cheek[0])}+${f(w.cheek[1])}*(s-${f(SC)}),${f(w.throat[0])}+${f(w.throat[1])}*(s-${f(SC)}),wt)+${f(w.full)}*sin(3.1416*wt)-az, wn=smoothstep(${f(w.from[0])},${f(w.from[1])},s)*(1.-smoothstep(${f(w.to[0])},${f(w.to[1])},s))*smoothstep(${f(w.low - .016)},${f(w.low + .004)},y0)*(1.-smoothstep(${f(w.up - .002)},${f(w.up + .012)},y0))*.5*(wz+sqrt(wz*wz+.000004));`;
/** The part of the web that is there at rest: how far a point (s, y, |z|) is moved outwards. Built into the mesh. */
export const webRest = ({ SC, web = WEB }) => { const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; const g = new Function('smoothstep', 'clamp', 'mix', 'sqrt', 'sin', 's', 'y0', 'az', webText(web, SC).replace(/\bfloat /g, 'let ') + ' return wn;'); return (s, y, z) => s < .115 || s > .2 ? 0 : web.rest * g(ss, (x, a, b) => Math.min(b, Math.max(a, x)), (a, b, t) => a + (b - a) * t, Math.sqrt, Math.sin, s, y, z); };
/** JX, JY: the corner of the mouth; ZC: half the width there; SF: front of the upper lip. lipY(s) must be known. */
export const gapeText = ({ SC, JY, ZC, SF, gills, b0 = .50, b1 = 1.50, w0 = .12, w1 = 2.75, web = WEB, CH = [.080, -.069], back = .198, vd = .042, tight = .3, breast = -.101, turn = JAW }) => `
 float s=-x, x0=x, y0=y, z0=z, az=abs(z), sd=z<0.?-1.:1., Sj=smoothstep(.08,.8,g), dx=x+${f(SC)}, dy=y-(${f(JY)}), dz=(az-${f(ZC)})*.7, r=sqrt(dx*dx+dy*dy+dz*dz), am=1.-(1.-smoothstep(.05,.85,g))*(1.-.85*min(up,1.)), ce=exp(-r*r/.0007), bar=k>.5&&k<3.5?1.:k>7.&&k<9.5?clamp(ex,0.,1.):0.;
 float ro=(sqrt(r*r+.0003*Sj*Sj)-r)*smoothstep(.040,.0,r), ha=-g*${f(turn / 2)}, dw=.0040*smoothstep(.50,1.,g), dc=(.0015*am+dw)*ce;
 if(k>7.&&k<8.5){ y-=ew*g; z*=1.-.19*am*clamp(ex,0.,1.)*smoothstep(.060,.090,s); }
 if(k<7.&&s>.115&&s<.2){ ${webText(web, SC)} z+=sd*wn*smoothstep(.0,.24,g)*(1.-.9*exp(-(dx*dx+dy*dy)/.00006)); } /* stretched tight as soon as the jaws part */
 else if(k>6.&&s>.115&&s<.14){ ${webText(web, SC)} z+=sd*wn*.85*${f(web.rest)}*smoothstep(.0,.05,g)*smoothstep(.55,.90,az/${f(ZC)})*exp(-(dx*dx+dy*dy)/.00012); } /* only out at the corner: in the middle it would tear the roof of the mouth apart */ /* gum and lining go along with it, or the corner would gape */
 z+=sd*${f(web.corner)}*smoothstep(.0,.55,g)*exp(-(dx*dx+dy*dy)/.00120)*smoothstep(.15,.85,az/${f(ZC)}); /* and the corner itself is carried outwards by it */
 float q=min(abs(z)/${f(ZC)},1.), dl=y-(s<${f(SC)}?lipY(max(s,${f(SF)})):${f(JY)}-.35*(s-${f(SC)}));
 z+=sd*(1.-bar*smoothstep(.0,.014,${f(JY)}-y))*.30*(.0036*q+.0098*sin(3.1416*pow(q+1e-5,1.5)))*am*(1.-smoothstep(.006,.062,dl))*(1.-smoothstep(.035,.075,-dl))*smoothstep(.030,.082,s)*(1.-smoothstep(${f(SC - .02)},${f(SC + .05)},s));
 if(bar>0.){ float d=${f(JY)}-y, an=atan2(max(d,0.),dx+1e-6), A=-g*${f(turn)}, c=cos(A), n=sin(A), rx=x+${f(SC)}, ry=y-(${f(JY)}), ax=c*rx-n*ry-rx, ay=n*rx+c*ry-ry, nr=1.-smoothstep(.016,.050,sqrt(rx*rx+ry*ry));
  if(k>7.){ x+=ex*ax; y+=ex*(ay-dw*(1.-ce)); }
  else { /* the bar: everything up to a line from the corner to the back of the chin turns as one. Below and behind it the skin of the throat is not turned: it hangs between the chin and the breast, is pushed together lengthwise and slides under the bar */
   float R=1.-smoothstep(mix(${f(b0)},${f(w0)},nr),mix(${f(b1)},${f(w1)},nr),an), t=clamp((s-${f(CH[0])})/${f(back - CH[0])},0.,1.), cu=1.-mix(t,t*t*(3.-2.*t),.5), v=smoothstep(0.,${f(vd)},d), qx=${f(SC - CH[0])}, qy=${f(CH[1] - JY)}, cx=c*qx-n*qy-qx, cy=n*qx+c*qy-qy-dw;
   float c2=cos(A*R), n2=sin(A*R), bx=mix(R*ax,c2*rx-n2*ry-rx,nr), by=mix(R*ay,n2*rx+c2*ry-ry,nr); /* close to the corner every ray turns by its own share, over a wide fan: there the skin is gathered and never laid over itself */
   x+=bx+(1.-R)*cx*cu*v; y+=by-R*dw*(1.-ce)+(1.-R)*cy*cu*mix(1.,cu,${f(tight)})*v;
   float kt=smoothstep(.55,1.,g), kx=${f(SC - CH[0])}+.012*kt, kz=${f(CH[1] - JY)}+.009*kt, ks=${f(SC)}-(c*kx-n*kz), ky=${f(JY)}+n*kx+c*kz-dw, sn=-x, yc=mix(ky,${f(breast)},clamp((sn-ks)/(${f(back)}-ks),0.,1.))+4.6*z*z, over=y-yc; /* no hollow behind the chin: the skin lies tight from the chin to the breast */
   y-=.5*(over+sqrt(over*over+.00006))*smoothstep(-.030,.014,sn-ks)*(1.-smoothstep(${f(back - .03)},${f(back)},sn))*smoothstep(mix(.030,.019,kt),mix(.048,.037,kt),d)*(1.-smoothstep(.020,.046,az))*smoothstep(.15,.6,g); } }
 x+=ro*cos(ha); y+=ro*sin(ha)-dc*(1.-smoothstep(.0,.030,dy));
 if(k<7.&&s>.118){ float lo=smoothstep(.022,-.060,y0), X=(s-.166)/.030, Y=(s-.222)/.040, m=smoothstep(.118,.150,s)*smoothstep(.300,.246,s)*(.17*wa*exp(-X*X)*lo+.22*wb*exp(-Y*Y)*smoothstep(.055,-.005,y0)); z*=1.+m; y-=.085*m*smoothstep(.0,-.075,y0); }
 if(k<3.5&&k>3.1&&f0+f1+f2+f3+f4>0.&&s>.19){ /* five stiff flaps, each hinged at its front edge and open at its hind one: a fan, not a swelling */ float gd=y0+.032, lf=0., hw=min(az*26.,1.);
${gills.map(([x, lean, bend, lo, hi], i) => { const [px, pl, pb] = i ? gills[i - 1] : [x - .0150, lean, bend]; return `  { float e=${f(x)}+gd*${f(lean)}+gd*gd*${f(bend)}, h=${f(px)}+gd*${f(pl)}+gd*gd*${f(pb)}, u=(s-h)/max(e-h,.004); if(u>0.&&abs(k-${f(3.2 + .05 * i)})<.02) lf=max(lf,f${i}*smoothstep(0.,1.,u)*u*(1.-smoothstep(1.,1.22,u))*smoothstep(${f(lo - .004)},${f(lo + .012)},y0)*(1.-smoothstep(${f(hi - .012)},${f(hi + .004)},y0))); }`; }).join('\n')}
  z+=sd*${f(.0052)}*lf*hw; }
`;
/** For the shader. gl: how far each flap is open, 0..1; water: how full of it the throat is, in front and at the gills. */
export const gapeGLSL = o => `float atan2(float y,float x){ return atan(y,x); } vec3 gapeAt(vec3 p, float k, vec4 e, float g, vec4 b2, vec2 gg, float gl[5]){ float x=p.x, y=p.y, z=p.z, ex=e.x, ew=e.w, up=b2.x, wa=gg.x, wb=gg.y, f0=gl[0], f1=gl[1], f2=gl[2], f3=gl[3], f4=gl[4]; ${gapeText(o)} return vec3(x,y,z); }`;
/** The same for the test: (place, k, e, g, { up, wa, wb, gl }) gives a place. */
export function gapeJS(o, lipY) {
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  return new Function('smoothstep', 'clamp', 'mix', 'lipY', 'const {abs,sqrt,exp,sin,cos,min,max,pow,atan2}=Math; return (p,k,e,g,b)=>{ let x=p[0],y=p[1],z=p[2],ex=e[0],ew=e[3],up=b.up||0,wa=b.wa||0,wb=b.wb||0,[f0,f1,f2,f3,f4]=b.gl||[0,0,0,0,0]; ' + gapeText(o).replace(/\bfloat /g, 'let ') + ' return [x,y,z]; }')(ss, (x, a, b) => Math.min(b, Math.max(a, x)), (a, b, t) => a + (b - a) * t, lipY);
}
