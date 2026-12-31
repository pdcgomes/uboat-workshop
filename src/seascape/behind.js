// What an arm shows of the fish beside it: its orange and its white bars, blurred and tinted, through the flesh of the arm. Each fish is a bent, soft egg with three bars; no picture is read.
import { POSE as OLD, poseOf, axesOf } from './fishbody.js';
import { POSE as NEW } from './heroform.js';
export const MANY = 4 /* fish at the most */, FAR = 1.6 /* metres: farther off nothing of it is seen */;
const S0 = .43 /* the middle of the egg, behind the snout, in lengths */, q0 = new Float64Array(OLD), M0 = new Float64Array(9);
/** Of the newer fish: the line through its joints, at s behind the snout. */
const joint = (p, s, o) => { const g = Math.min(.9999, Math.max(0, s / .8)) * (NEW.nodes - 1), i = g | 0, f = g - i, e = i * 4; o[0] = p[e] + (p[e + 4] - p[e]) * f + .36; o[1] = p[e + 1] + (p[e + 5] - p[e + 1]) * f; return o; };
const A = [0, 0], B = [0, 0], C = [0, 0];
/** mind: whoever leads the fish of this anemone. to: three rows of four for each fish: middle and length; the way it heads and how it bends; its side and how much it counts. Gives how many. */
export function fishAt(mind, to, much = 1) { const n = Math.min(MANY, mind?.g?.n || 0); if (much <= 0) return 0; let k = 0; for (let i = 0; i < n; i++) { const rig = mind.q?.[i]?.rig, o = k * 12; let at, L, fwd, side, bow, off;
    if (rig) { const p = rig.p, t = NEW.turn * 4, x = p[t], y = p[t + 1], z = p[t + 2], w = p[t + 3]; at = NEW.at * 4; L = p[at + 3]; const X = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], Z = [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; joint(p, .06, A); joint(p, S0, B); joint(p, .70, C); /* the straight line from head to tail, and how far the middle stands off it */ const dx = A[0] - C[0], dz = A[1] - C[1], l = Math.hypot(dx, dz) || 1, c = dx / l, s = dz / l; fwd = X.map((v, j) => v * c + Z[j] * s); side = Z.map((v, j) => v * c - X[j] * s); const h = (S0 - .06) / .64, mz = (B[1] - A[1] - (C[1] - A[1]) * h) * c - (B[0] - A[0] - (C[0] - A[0]) * h) * s; bow = -mz / ((S0 - .06) * (.70 - S0)); off = X.map((v, j) => (v * B[0] + Z[j] * B[1]) * L + p[at + j]); }
    else { if (!mind.S) return 0; const q = poseOf(mind.S, mind.g.from + i, q0), M = axesOf(q, M0); L = q[3]; fwd = [M[0], M[1], M[2]]; side = [M[6], M[7], M[8]]; bow = q[7] * .9; off = [0, 1, 2].map(j => q[j] + M[j] * (.4 - S0) * L); }
    if (!(L > 0) || !Number.isFinite(off[0] + fwd[0] + side[0] + bow)) continue; for (let c = 0; c < 3; c++) { to[o + c] = off[c]; to[o + 4 + c] = fwd[c]; to[o + 8 + c] = side[c]; } to[o + 3] = L; to[o + 7] = bow; to[o + 11] = much; k++; } return k; }
/** For the arms' shader. E: half the egg in lengths: along, up, across. */
export const BEHIND = `uniform vec4 uFish[${MANY * 3}]; uniform int uFishN; const vec3 EGG=vec3(.50,.205,.086);
vec3 fishSkin(float s, float y, float soft){ /* orange with three white bars. y: height in lengths; soft: how blurred */ vec3 d=abs(vec3(s)-vec3(.235-4.*y*y,.458,.738))-vec3(.034,.047,.034); vec3 b=1.-smoothstep(vec3(-soft),vec3(soft),d); float w=clamp(b.x+b.y+b.z,0.,1.)*min(1.,.045/soft+.35); return mix(vec3(.84,.145,.004),vec3(.80,.83,.88),w); }
vec3 fishLight(vec3 n){ /* what falls on its skin there, a little under what the fish itself is given */ float up=.5+.5*n.y; return vec3(1.,.97,.90)*1.75*uSunPow*max(0.,(dot(n,uSunDir)+.3)/1.3)*mix(1.,.15+.85*gLiv,uLivK.x)+vec3(.60,.80,.95)*(.08+.50*up*up)+vec3(.06,.16,.18); }
/* c: the arm as it is. thin: how much of what lies behind it lets through here. tint: what its flesh leaves of the light. path: how thick the arm is along the line of sight. skin: its own colour */
void fishBeside(inout vec3 c, vec3 P, vec3 V, vec3 N, float thin, vec3 tint, float path, vec3 skin, vec3 lit){ vec3 back=vec3(0.); float cover=0.;
 for(int i=0;i<${MANY};i++){ if(i>=uFishN) break; vec4 A=uFish[i*3], B=uFish[i*3+1], S=uFish[i*3+2]; vec3 r=P-A.xyz; float L=A.w, reach=L*.56+.045; if(dot(r,r)>reach*reach) continue; vec3 Y=cross(S.xyz,B.xyz), o=vec3(dot(r,B.xyz),dot(r,Y),dot(r,S.xyz))/L, d=-vec3(dot(V,B.xyz),dot(V,Y),dot(V,S.xyz))/L;
  /* through the arm: the line of sight goes on to the egg, which is straightened where the line comes nearest */ vec3 q=o; float tm=0.; for(int k=0;k<2;k++){ float x=clamp(o.x+d.x*tm,-.5,.45); q=o; q.z-=B.w*x*x; vec3 a=q/EGG, b=d/EGG; tm=-dot(a,b)/dot(b,b); }
  vec3 a=q/EGG, b=d/EGG; float bb=dot(b,b), m2=dot(a+b*tm,a+b*tm), t=tm-sqrt(max(0.,1.-m2)/bb), gap=max(0.,t-path); float hit=smoothstep(1.,.35,m2)*(1.-smoothstep(.002,.016,gap)) /* farther off another arm stands between them */*smoothstep(-.001,.012,tm-path*.5)*S.w;
  if(hit>.002){ vec3 e=q+d*max(t,0.), n=e/(EGG*EGG); n=normalize(B.xyz*n.x+Y*n.y+S.xyz*n.z); back+=hit*fishSkin(${S0}-e.x,e.y,.016+gap/L*.55)*fishLight(n); cover+=hit; }
}
 if(cover>.002){ back/=cover; float k=thin*min(cover,1.); c=mix(c,lit*back*tint,k); } }
`;
