// What makes a face: edges of parts that overlap, an eye that lies in an opening, and what swells under the skin. For every head, whatever body it sits on.
// Places are given in body measures: s from the tip of the snout backwards, height y above the middle line, as shares of the length; x = -s, z to the animal's right.
// Everything comes twice: as code for the graphics card (for a baked skin or straight in the drawing), and as form for the mesh.
import { clamp, sstep } from './geo.js';

const f = v => Number(v).toFixed(6), v3 = a => `vec3(${a.map(f)})`, frac = x => x - Math.floor(x), rnd = n => frac(Math.sin(n * 127.1 + 31.7) * 43758.5453);
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(o => o / l); }, sub = (a, b) => a.map((o, i) => o - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The code all edges and eyes share. Put it once before edge().glsl; with `#define FACE_DRAW` before it, it also turns the light straight in the drawing. An edge answers with vec4 e: way across it (below 0 the part that lies on top, above 0 what it covers), breadth of the gap, height of the rim, strength 0..1. */
export const FACE = `
float fcRise(vec4 e){ float w=max(e.y,1e-6), R=3.2*w; if(e.x<0.){ float a=-e.x/R; return e.z*(a<.32?sqrt(max(1.-(1.-a/.32)*(1.-a/.32),0.)):1.-smoothstep(.32,2.4,a)); } return -.7*e.z*(1.-smoothstep(.5,3.4,e.x/w)); } /* a round rim, a narrow gap, and the skin behind it coming up again */
float fcSlope(vec4 e, float px){ float o=max(e.y*.30,px*.6); return (fcRise(vec4(e.x+o,e.yzw))-fcRise(vec4(e.x-o,e.yzw)))/(2.*o); }
vec3 fcShade(vec4 e, float px){ float w=max(e.y,1e-6), q=min(1.,w/max(px*.7,1e-7)), g=smoothstep(-.35*w-px*.5,.10*w+px*.2,e.x)*(1.-smoothstep(.55*w,1.35*w+px*.6,e.x))*q, a=max(-e.x,0.)/(3.2*w), rim=e.x<0.?smoothstep(.0,.22,a)*(1.-smoothstep(.40,1.9,a)):0., s=e.x>0.?exp(-e.x/(3.4*w)):0.; return (1.+.20*rim*e.w)*mix(vec3(1.),vec3(.25,.24,.25),.92*g*min(1.,e.w*1.2))*(1.-.40*s*e.w); } /* what to multiply the colour by: the rim paler, the gap dark but never black, the shade running out behind it. Finer than a pixel it fades */
#ifdef FACE_DRAW
/* straight in the drawing, for skins that are not baked: turns the light on the edge. W: place in the world, P: rest place, px: size of a pixel in lengths */
vec3 fcTilt(vec3 N, vec3 W, vec3 P, vec4 e, vec2 way, float px){ if(e.w<.01||abs(e.x)>8.*e.y+px) return N; vec3 sx=dFdx(W), sy=dFdy(W), px_=dFdx(P), py_=dFdy(P), r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1), k=fcSlope(e,px)*sqrt((dot(sx,sx)+dot(sy,sy))/max(dot(px_,px_)+dot(py_,py_),1e-12)); vec2 g=way*k; vec3 q=sign(det)*(dot(g,vec2(-px_.x,px_.y))*r1+dot(g,vec2(-py_.x,py_.y))*r2); return normalize(abs(det)*N-q); }
#endif
`;

/** One overlapping edge. pts: up to seven [s, height, breadth of the gap, height of the rim]; the line may not turn back on itself along its longer way.
 *  behind: 1 when what is covered lies towards larger s (or larger height, for a line that runs along the body), -1 for the other side.
 *  glsl: vec4 name(vec2 place, out vec2 way), way pointing from the rim across the gap. at(t): the same for the mesh, t 0..1 along the line. */
export function edge(name, pts, { behind = 1, uneven = .3, axis } = {}) {
  const span = i => Math.max(...pts.map(p => p[i])) - Math.min(...pts.map(p => p[i])), ax = axis ? +(axis === 'y') : +(span(1) > span(0)), P = [...pts].sort((a, b) => a[ax] - b[ax]), n = P.length, X = P.map(p => p[ax]), A = P.map(p => [p[1 - ax], p[2], p[3]]), top = Math.max(...A.map(a => a[2]));
  const M = A.map((a, i) => [0, 1, 2].map(c => { const d = j => (A[j + 1][c] - A[j][c]) / (X[j + 1] - X[j]); if (!i) return d(0); if (i === n - 1) return d(n - 2); const p = d(i - 1), q = d(i); return c && p * q <= 0 ? 0 : (p * (X[i + 1] - X[i]) + q * (X[i] - X[i - 1])) / (X[i + 1] - X[i - 1]); })), L = X[n - 1] - X[0], ph = rnd(X[0] * 91 + A[0][0] * 57) * 6.283;
  const at = t => { const x = X[0] + L * t; let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], u = clamp((x - X[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u, v = [0, 1, 2].map(c => (2 * u3 - 3 * u2 + 1) * A[i][c] + (u3 - 2 * u2 + u) * h * M[i][c] + (3 * u2 - 2 * u3) * A[i + 1][c] + (u3 - u2) * h * M[i + 1][c]), dv = ((6 * u2 - 6 * u) * (A[i][0] - A[i + 1][0]) / h + (3 * u2 - 4 * u + 1) * M[i][0] + (3 * u2 - 2 * u) * M[i + 1][0]), l = 1 / Math.hypot(1, dv), on = sstep(0, .14, t) * sstep(1, .86, t), wob = 1 + uneven * Math.sin(t * 19 + ph) * Math.sin(t * 7.3 + ph * 2.7);
    const place = ax ? [v[0], x] : [x, v[0]], way = ax ? [behind * l, -behind * l * dv] : [-behind * l * dv, behind * l]; return { place, way, w: Math.max(v[1], 0) * wob, h: Math.max(v[2], 0) * on * wob, on }; };
  const E = { name, at, top, X, A, M, L, ph, ax, behind, uneven }; E.glsl = code(name, [E], ''); return E;
}
/** Several edges of one sort (gills, plates) as one function vec4 name(int which, vec2 place, out vec2 way): shorter code than one function each. They need the same number of points, the same side and the same way to run. */
export const edges = (name, list) => code(name, list, 'int j, ');
function code(name, Es, arg) {
  const { ax, behind, uneven, X: { length: n } } = Es[0], m = Es.length, all = k => Es.flatMap(E => E[k]), J = m > 1 ? `int o=j*${n};` : 'const int o=0;', D = m > 1 ? `D[j]` : 'D[0]';
  return `vec4 ${name}(${arg}vec2 p, out vec2 way){ const float X[${n * m}]=float[${n * m}](${all('X').map(f)}); const vec3 A[${n * m}]=vec3[${n * m}](${all('A').map(v3)}), M[${n * m}]=vec3[${n * m}](${all('M').map(v3)}), D[${m}]=vec3[${m}](${Es.map(E => v3([1 / E.L, E.ph, 1 / E.top]))}); ${J} vec3 z=${D}; float x=p.${ax ? 'y' : 'x'}, T=(x-X[o])*z.x; int i=o; for(int k=1;k<${n - 1};k++) if(x>X[o+k]) i=o+k; float h=X[i+1]-X[i], u=clamp((x-X[i])/h,0.,1.), u2=u*u, u3=u2*u; vec3 a=A[i], b=A[i+1], c=M[i], d=M[i+1], v=(2.*u3-3.*u2+1.)*a+(u3-2.*u2+u)*h*c+(3.*u2-2.*u3)*b+(u3-u2)*h*d; float dv=(6.*u2-6.*u)*(a.x-b.x)/h+(3.*u2-4.*u+1.)*c.x+(3.*u2-2.*u)*d.x, l=inversesqrt(1.+dv*dv), on=smoothstep(0.,.14,T)*smoothstep(1.,.86,T), wob=1.+${f(uneven)}*sin(T*19.+z.y)*sin(T*7.3+z.y*2.7); way=${ax ? `vec2(${f(behind)}*l,${f(-behind)}*l*dv)` : `vec2(${f(-behind)}*l*dv,${f(behind)}*l)`}; return vec4((p.${ax ? 'x' : 'y'}-v.x)*l*${f(behind)},max(v.y,0.)*wob,max(v.z,0.)*on*wob,on*clamp(v.z*z.z,0.,1.)); }\n`;
}

// a sheet of rows and columns with its light: normals from the neighbours, on the rows that lie on the body the body's own
function sheet(b, rows, { closed = false, part = 0, follow = null, own = r => 0 }) { // rows[r][c] = { p, n, u, v, sd }
  const R = rows.length, C = rows[0].length, T = b.t ||= [], O = b.o ||= [], m = R >> 1, A = rows[m][0].p, flip = dot(cross(sub(rows[m][1].p, A), sub(rows[m - 1][0].p, A)), rows[m][0].n) < 0 /* which way round is seen from outside */, id = rows.map((row, r) => row.map((q, c) => {
    const l = closed ? row[(c + C - 1) % C] : row[Math.max(0, c - 1)], e = closed ? row[(c + 1) % C] : row[Math.min(C - 1, c + 1)], up = rows[Math.max(0, r - 1)][c], dn = rows[Math.min(R - 1, r + 1)][c]; let m = unit(cross(sub(e.p, l.p), sub(dn.p, up.p))); if (!flip) m = m.map(o => -o); const k = own(r); m = unit(m.map((o, i) => o * (1 - k) + q.n[i] * k)); const i = b.v(...q.p, -q.p[0], part, q.u, q.v); T[i] = [q.u, q.v, q.sd, 1]; O[i] = m; if (follow != null) (b.j ||= [])[i] = follow; return i; }));
  for (let r = 0; r < R - 1; r++) for (let c = 0; c < (closed ? C : C - 1); c++) { const e = (c + 1) % C, p = id[r][c], q = id[r][e], s = id[r + 1][c], t = id[r + 1][e]; flip ? b.i.push(p, q, s, q, t, s) : b.i.push(p, s, q, q, s, t); }
}
const onBody = (L, s, y, sd) => { const h = L.hit([-s, y, 0], [0, 0, 1]); return h && { p: [h.p[0], h.p[1], h.p[2] * sd], n: [h.n[0], h.n[1], h.n[2] * sd], u: h.u, v: h.v, sd }; };

/** An edge as form: a thin flap that rises out of the skin, rounds over and turns in under itself. It carries the chart of the body, so the skin runs on over it.
 *  L: the Loft it lies on; n: how many steps along; follow: written into b.j (how the point follows the jaws), when the body uses that. */
export function flap(b, L, E, { n = 14, sides = [1, -1], follow = null, lift = .00007, high = 1, broad = 1, part = 0 } = {}) {
  const rows = [[-2.3 * broad, .0], [-1.3 * broad, .34], [-.32 - .38 * broad, .80], [-.32, 1], [-.07, .74], [.05, .20], [.02, -.9]]; // way across in rims (3.2 gaps), height in rims; broad: how gently it rises
  for (const sd of sides) { const G = rows.map(() => []); let ok = true; for (let i = 0; i <= n; i++) { const e = E.at(.015 + .97 * i / n), R = 3.2 * Math.max(e.w, 1e-5); rows.forEach(([d, h], r) => { const q = onBody(L, e.place[0] + e.way[0] * d * R, e.place[1] + e.way[1] * d * R, sd); if (!q) { ok = false; return; } if (r > 4) { const m = onBody(L, e.place[0] + e.way[0] * .22 * R, e.place[1] + e.way[1] * .22 * R, sd); if (m) { q.u = m.u; q.v = m.v; } } /* the under side takes the dark of the gap */ const o = lift * (h < 0 ? -1 : 1) + h * e.h * high; q.p = q.p.map((x, k) => x + q.n[k] * o); G[r].push(q); }); } if (ok) sheet(b, G, { part, follow, own: r => [1, .55, .15, 0, 0, 0, 0][r] }); }
}

/** The eye. E: { s, y, r: half the height of the opening, slim: its breadth against its height, tilt: how far its top leans forward (radians), ball: radius of the ball in r, out: how far the ball stands out of the skin in r,
 *  off: [forward, up] where the ball looks, in r, lid: thickness of the rim in r, pupil: its share of the ball's face, iris: [dark, light] colours, ring: null or { from, to, col, metal }, folds: 0..3 lines behind and before it, look: how far the lens lies under its surface, roll: null or code for 0..1, how far the eye is rolled back so that only its white shows }. */
export const EYE = { slim: .88, tilt: .2, ball: 1.45, out: .20, off: [0, 0], lid: .17, pupil: .5, iris: [[.012, .015, .019], [.040, .050, .058]], ring: null, folds: 2, look: .20, roll: null, wide: 1.9 };
/** place round the opening: 1 on its rim, x forward and y up in its own leaning axes, given as code for vec2(s, height) */
export function eye(name, o) {
  const E = { ...EYE, ...o }, c = Math.cos(E.tilt), s = Math.sin(E.tilt), K = 1.30; // K: the face of the ball reaches a little under the lids
  const glsl = `vec2 ${name}At(vec2 p){ vec2 q=vec2(${f(E.s)}-p.x,p.y-(${f(E.y)})); return vec2(q.x*${f(c)}-q.y*${f(s)},q.x*${f(s)}+q.y*${f(c)})/vec2(${f(E.r * E.slim)},${f(E.r)}); }
/* the skin round the opening: x what to multiply the colour by, y how much of it is the wet rim. o: place from At */
vec2 ${name}Lid(vec2 o, float px){ float r=length(o), a=atan(o.y,o.x), up=o.y/max(r,1e-4), p=px*${f(1 / E.r)}, k=1.; k*=1.-.30*exp(-pow((r-1.30+.05*up)/.13,2.))*(.55+.45*up)-.16*smoothstep(2.3,1.1,r); /* the crease above the lid, and the hollow */ k*=1.+.24*exp(-pow((r-1.12)/.06,2.))*smoothstep(.0,.9,.80*up-.60*o.x/max(r,1e-4)); /* the lid is paler above and behind, where the light meets it */
 ${Array.from({ length: E.folds }, (_, i) => { const d = i % 2 ? 0 : 3.14159, sp = [.62, .50, .40][i], rr = 1.52 + .24 * i + .1 * rnd(i + E.s * 99); return `{ float b=atan(sin(a-${f(d)}),cos(a-${f(d)}))+${f((rnd(i * 3.1 + 2) - .5) * .5)}, w=smoothstep(${f(sp)},${f(sp * .3)},abs(b)), d=r-${f(rr)}-.16*b*b; k*=1.-w*(.26*exp(-pow(d/max(.045,p),2.))*min(1.,.09/max(p,1e-4)))+w*.09*exp(-pow((d-.11)/.07,2.)); }`; }).join(' ')}
 return vec2(k,smoothstep(1.07+p,1.0-p,r)); }
/* the ball. e: its face, -1..1 forward and up; v: the way to the viewer as (forward, up, out); o: place in the opening; gives the colour, w: x roughness, y shelter, z how much it mirrors */
vec3 ${name}Ball(vec2 e, vec3 v, vec2 o, float fleck, out vec3 w){ vec2 q=e*${f(K)}-vec2(${E.off.map(f)}); q-=v.xy/max(v.z,.40)*${f(E.look)}*max(1.-dot(e,e),0.); /* the coloured part lies under the clear one and shifts with the eye of the viewer */ ${E.roll ? `float ro_=${E.roll}; q+=vec2(2.45,-.75)*ro_;` : ''} float r=length(q), g=atan(q.y,q.x), P=${f(E.pupil)}, fi=.5+.5*sin(g*41.+fleck*9.)*sin(g*17.+r*14.); vec3 c=mix(${v3(E.iris[0])},${v3(E.iris[1])},smoothstep(P,P+.20,r)*(1.-smoothstep(.74,.96,r))*(.86+.14*fi)*(.60+.8*fleck)); c=mix(vec3(.0025,.0034,.0048)+vec3(.006,.009,.012)*smoothstep(.9,-.5,(q.y+.2*q.x)/P)*smoothstep(P,.0,r),c,smoothstep(P-.035,P+.045,r)); /* the pupil is no flat black: its lower half gives a little light back */ ${E.roll ? `c=mix(c,vec3(.31,.325,.325)*(.72+.45*fleck)*(1.-.35*smoothstep(1.2,2.6,r))*(1.+.25*e.y),ro_*smoothstep(.94,1.10,r));` : ''} w=vec3(.07,1.,0.);
 ${E.ring ? `{ float k=smoothstep(${f(E.ring.from - .03)},${f(E.ring.from + .03)},r+(fi-.5)*.05)*smoothstep(${f(E.ring.to + .05)},${f(E.ring.to - .03)},r); c=mix(c,${v3(E.ring.col)}*(.70+.6*fleck)*(.8+.4*fi),k); ${E.ring.metal ? `w.z=${f(E.ring.metal)}*k*(.4+.9*fleck); w.x=mix(w.x,.22,k);` : ''} }` : ''}
 float t=length(o), lid=smoothstep(.10,1.0,o.y+.10*o.x); w.y=(1.-.62*lid)*(1.-.60*smoothstep(.70,1.0,t)); c*=1.-.45*smoothstep(.80,.99,t); c+=vec3(.05,.06,.063)*exp(-pow((t-.955)/.022,2.))*smoothstep(.35,-.6,o.y); /* the line of water along the lower lid */ return c; }\n`;
  return { E, glsl };
}
/** Where the ball lies: m the middle of the eye on the skin, C the centre of the ball, B its radius. The ball is a part of its own behind the lids, so it can be turned about C, or covered, without touching them. */
export function ballOf(L, o, sd = 1) { const E = { ...EYE, ...o }, m = onBody(L, E.s, E.y, sd), B = E.ball * E.r; return { m, B, C: m.p.map((v, k) => v - m.n[k] * (B - E.out * E.r)) }; }
/** The eye as form: cuts the opening into the skin that is already in b, lays the lids round it and sets the ball behind them. q: 0 near, 1 middle. ballPart: the part number of the ball. */
export function socket(b, L, o, { q = 0, part = 0, ballPart = 40, follow = null } = {}) {
  const E = { ...EYE, ...o }, c = Math.cos(E.tilt), s = Math.sin(E.tilt), na = q ? 20 : 40, nr = q ? 5 : 8, K = 1.30, a = E.r * E.slim, wide = q ? E.wide * 1.25 : E.wide;
  const at = (t, g) => { const x = Math.cos(g) * t * a, y = Math.sin(g) * t * E.r; return [E.s - (x * c + y * s), E.y - x * s + y * c]; }, inOpen = (x, y) => { const d = E.s + x, e = y - E.y; return [(d * c - e * s) / a, (d * s + e * c) / E.r]; };
  { // the skin over the opening goes
    const keep = [], near = (p, u, v) => { const d = sub(v, u), k = clamp(-(u[0] * d[0] + u[1] * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1), 0, 1); return Math.hypot(u[0] + d[0] * k, u[1] + d[1] * k); }, P = i => [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2]], R = E.r * 6;
    for (let i = 0; i < b.i.length; i += 3) { const t = [b.i[i], b.i[i + 1], b.i[i + 2]], p = t.map(P); if (t.every(k => b.b[k * 4 + 1] === part) && p.some(k => Math.abs(k[0] + E.s) < R && Math.abs(k[1] - E.y) < R)) { const w = p.map(k => inOpen(k[0], k[1])), sg = (u, v) => u[0] * v[1] - u[1] * v[0], k = [sg(w[0], w[1]), sg(w[1], w[2]), sg(w[2], w[0])], inside = k.every(z => z > 0) || k.every(z => z < 0); if (inside || Math.min(near(0, w[0], w[1]), near(0, w[1], w[2]), near(0, w[2], w[0])) < 1.02) continue; } keep.push(...t); } b.i = keep; }
  const rows = (q ? [[wide, .0], [1.4, .30], [1.1, 1], [.99, .5], [.98, -2.4]] : [[wide, .0], [1.55, .10], [1.32, .42], [1.18, .85], [1.08, 1], [1.01, .72], [.975, .05], [.985, -2.4]]);
  for (const sd of [1, -1]) {
    const { m, B, C } = ballOf(L, E, sd);
    const G = rows.map(([t, h]) => Array.from({ length: na }, (_, j) => { const g = j / na * Math.PI * 2, [x, y] = at(t, g), m = onBody(L, x, y, sd), up = h > 0 ? 1 + .45 * Math.sin(g) - .15 * Math.cos(g) : 1, o = (h === 0 ? .00006 : h * E.lid * E.r * up); m.p = h < -1 ? C.map((v, k) => v + unit(sub(m.p, C))[k] * B * .985) /* the last row meets the ball */ : m.p.map((v, k) => v + m.n[k] * o); return m; })); sheet(b, G, { closed: true, part, follow, own: r => r ? r === 1 ? .7 : r === 2 && !q ? .25 : 0 : 1 });
    const look = unit([m.n[0] * .75, m.n[1] * .5, m.n[2]]), F = unit([1 - look[0] * look[0], -look[0] * look[1], -look[0] * look[2]]), U0 = cross(look, F), U = U0[1] < 0 ? U0.map(v => -v) : U0, id = [], O = b.o ||= [], T = b.t ||= [];
    for (let k = 0; k <= nr; k++) id.push(Array.from({ length: k ? na : 1 }, (_, j) => { const g = j / na * Math.PI * 2, t = k / nr, x = Math.cos(g) * t * K * E.r / B, y = Math.sin(g) * t * K * E.r / B, z = Math.sqrt(1 - x * x - y * y), d = [0, 1, 2].map(i => F[i] * x + U[i] * y + look[i] * z), i = b.v(...C.map((v, n) => v + d[n] * B), E.s, ballPart, Math.cos(g) * t * .5 + .5, Math.sin(g) * t * .5 + .5); O[i] = d; T[i] = [m.u, m.v, sd, 0]; if (follow != null) (b.j ||= [])[i] = follow; return i; }));
    for (let k = 0; k < nr; k++) for (let j = 0; j < na; j++) { const e = (j + 1) % na, x = id[k][k ? j : 0], y = id[k][k ? e : 0], z = id[k + 1][j], w = id[k + 1][e]; if (sd > 0) { b.i.push(x, z, w); if (k) b.i.push(x, w, y); } else { b.i.push(x, w, z); if (k) b.i.push(x, y, w); } }
  }
}

/** What swells or sinks under the skin. list: five to eight [s, height, length, breadth, how far], soft hills and hollows; from, to: where along the body it has faded out; mid: height of the axis the skin is pushed away from.
 *  glsl for the vertex code: vec3 name(vec3 p, inout vec3 n, vec4 own) gives the way the place p moves and turns its normal. It depends on the place alone, so lips, gums and teeth go with the skin. own: the numbers of the animal; left and right differ by them. */
export function swell(name, list, { from = .2, to = .26, mid = 0, apart = .35 } = {}) {
  const n = list.length; return `vec3 ${name}(vec3 p, inout vec3 n, vec4 own){ const vec4 H[${n}]=vec4[${n}](${list.map(a => `vec4(${f(a[0])},${f(a[1])},${f(1 / a[2])},${f(1 / a[3])})`)}); const float D[${n}]=float[${n}](${list.map(a => f(a[4]))}); float s=-p.x, fade=1.-smoothstep(${f(from)},${f(to)},s); if(fade<=0.) return vec3(0.); float side=(p.z<0.?-1.:1.)*smoothstep(0.,.02,abs(p.z)), h=0.; vec2 g=vec2(0.); for(int i=0;i<${n};i++){ vec2 q=(vec2(s,p.y)-H[i].xy)*H[i].zw; float e=D[i]*(1.+${f(apart)}*side*sin(6.283*(own.x+own.y*float(i+1)*1.7)))*exp(-dot(q,q)); h+=e; g-=2.*e*q*H[i].zw; } vec3 o=normalize(vec3(0.,(p.y-(${f(mid)}))*.7,p.z)+vec3(0.,1e-5,0.)); n=normalize(n-vec3(-g.x,g.y,0.)*fade*dot(o,n)); return o*h*fade; }\n`;
}
