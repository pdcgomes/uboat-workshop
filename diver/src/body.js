// The human body as segments: mass, volume without lung air, and where each one is for a given posture. Body frame: x to the head, y to the back (up when lying level), z to the right hand. Metres from the middle of the hips.
const { sin, cos, PI } = Math, D = PI / 180, cl01 = x => Math.min(1, Math.max(0, x));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, x, y) => [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, about = (v, k, w) => { const c = cos(w), n = sin(w), x = cross(k, v), d = (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]) * (1 - c); return [v[0] * c + x[0] * n + k[0] * d, v[1] * c + x[1] * n + k[1] * d, v[2] * c + x[2] * n + k[2] * d]; };
/** Mass shares and centres after de Leva 1996 (men); densities after Dempster 1955, the trunk takes what is left so that the whole has the body's own density. */
export const SHARES = { head: .0694, chest: .1596, belly: .1633, hips: .1117, upperarm: .0271, forearm: .0162, hand: .0061, thigh: .1416, shank: .0433, foot: .0137 };
const DENSE = { head: 1.11, upperarm: 1.07, forearm: 1.13, hand: 1.16, thigh: 1.05, shank: 1.09, foot: 1.10 };
/** Lung volumes in litres, Quanjer 1993 (men; women). */
export const lungsOf = ({ height: h = 1.8, age: a = 35, sex = 'm' } = {}) => sex === 'm'
  ? { total: 7.99 * h - 7.08, residual: 1.31 * h + .022 * a - 1.23, rest: 2.34 * h + .009 * a - 1.09 }
  : { total: 6.60 * h - 5.79, residual: 1.81 * h + .016 * a - 2.00, rest: 2.24 * h + .001 * a - 1.00 };
/** Siri 1961: density without lung air from the share of fat. */
export const densityOf = fat => 4.95 / (fat + 4.50);
export function makeBody({ mass = 80, height = 1.8, fat = .17, sex = 'm', age = 35 } = {}) {
  const rho = densityOf(fat), seg = {}, pairs = ['upperarm', 'forearm', 'hand', 'thigh', 'shank', 'foot']; let m = 0, v = 0;
  for (const k in SHARES) { const s = { m: mass * SHARES[k] }; if (DENSE[k]) { s.v = s.m / DENSE[k] * (1.063 / rho) ** .5; const n = pairs.includes(k) ? 2 : 1; m += s.m * n; v += s.v * n; } seg[k] = s; }
  const left = mass / rho - v, trunk = seg.chest.m + seg.belly.m + seg.hips.m; for (const k of ['chest', 'belly', 'hips']) seg[k].v = left * seg[k].m / trunk;
  const all = Object.keys(SHARES).reduce((a, k) => a + SHARES[k] * (pairs.includes(k) ? 2 : 1), 0); // .9999: the table is rounded
  for (const k in seg) { seg[k].m /= all; }
  return { mass, height, fat, rho, volume: mass / rho, seg, lungs: lungsOf({ height, age, sex }), skin: .007184 * mass ** .425 * (height * 100) ** .725 /* m2, Du Bois */, len: { thigh: .245 * height, shank: .246 * height, foot: .15 * height, upperarm: .172 * height, forearm: .157 * height, hand: .06 * height, trunk: .288 * height, shoulder: .115 * height, hip: .05 * height } };
}
/** Joint angles in degrees. Limits are a healthy adult's. */
export const LIMITS = { hip: [-20, 120], knee: [0, 140], ankle: [-50, 20], shoulder: [-45, 180], elbow: [0, 145], neck: [-45, 68], spread: [-8, 45] /* legs apart; a little the other way brings the fins together */, twist: [-20, 42] /* hip turned in: the lower leg goes outward when the knee is bent */, toe: [-10, 42] /* foot turned out, shin and ankle together */, roll: [-25, 25] /* sole turned in or out */ };
export const POSTURES = { trim: { hip: 12, knee: 88, ankle: -18, shoulder: 106, elbow: 66, neck: 58, spread: 11 }, long: { hip: 4, knee: 14, ankle: -42, shoulder: 12, elbow: 16, neck: 30, spread: 6 }, stand: { hip: 21, knee: 41, ankle: -30, shoulder: 16, elbow: 86, neck: 6, spread: 9 } };
/** Where the joints are. Turning is about z: 0 points to the feet (-x), plus turns toward the belly (-y). */
export function pose(body, a) {
  const L = body.len, J = {}, d = t => [-cos(t * D), -sin(t * D), 0], add = (p, q, k) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  J.hips = [0, 0, 0]; J.waist = [L.trunk * .36, .004, 0]; J.chest = [L.trunk * .72, .012, 0]; J.neck = [L.trunk * 1.206, -.02, 0]; /* the middle of the neck: the head's middle is .145 m beyond, as in the mesh */ const n = a.neck * D; J.head = [J.neck[0] + .145 * cos(n * .5), J.neck[1] + .145 * sin(n * .5), 0]; J.look = [cos(n), sin(n), 0];
  for (const s of [-1, 1]) { const e = s < 0 ? 'L' : 'R'; const g = a[e], q = k => (g && g[k] !== undefined ? g[k] : a[k] || 0) * D, hip = q('hip'), kn = q('knee'), an = q('ankle'), sp = q('spread'), tw = q('twist'), to = q('toe') * s, ro = q('roll') * s;
    /* the leg in all three directions. h: hinge of the knee, b: the way the shin folds (to the back), k: along the shin */ J['hip' + e] = [0, 0, L.hip * s]; const t = [-cos(hip) * cos(sp), -sin(hip) * cos(sp), sin(sp) * s], h0 = unit(cross(cross(t, [0, 0, 1]), t)), b0 = cross(t, h0), b = mix(b0, h0, cos(tw), sin(tw) * s), h = cross(b, t), k = mix(t, b, cos(kn), sin(kn)), bk = mix(t, b, -sin(kn), cos(kn)); J['knee' + e] = add(J['hip' + e], t, L.thigh); J['ankle' + e] = add(J['knee' + e], k, L.shank);
    /* the foot: turned about the shin (toe), then about itself (roll) */ const f0 = mix(k, bk, cos(an + PI / 2), -sin(an + PI / 2)), f = about(f0, k, to), h1 = about(h, k, to), hf = about(h1, f, ro); J['toe' + e] = add(J['ankle' + e], f, L.foot); J['fin' + e] = f; J['shin' + e] = h; J['hinge' + e] = hf; J['sole' + e] = cross(f, hf);
    J['shoulder' + e] = [L.trunk * .98, -.005, L.shoulder * s]; const as = g && g.shoulder !== undefined ? g.shoulder : a.shoulder, ae = g && g.elbow !== undefined ? g.elbow : a.elbow, aw = g && g.wide || 0; let u = d(as); J['elbow' + e] = add([L.trunk * .98, -.005, (L.shoulder + .05 + aw) * s], u, L.upperarm); u = d(as + ae); J['wrist' + e] = add(J['elbow' + e], u, L.forearm); const inw = Math.max(cl01((as - 20) / 90), cl01((ae - 65) / 40)); /* hands come toward each other when the arm is forward or the elbow well bent */ J['wrist' + e][2] = (L.shoulder + .05 - .125 * inw + 1.6 * aw) * s; J['hand' + e] = add(J['wrist' + e], u, L.hand); J['hand' + e][2] -= .035 * s * inw; }
  /* the low back: pelvis and legs turn against the chest about the waist. bend: toward the belly; side: toward the right hand; twist: about the body's long line */ const bd = (a.bend || 0) * D, sd = (a.side || 0) * D, tw = (a.twist || 0) * D; J.pelvis = [L.trunk * .08, 0, 0];
  if (bd || sd || tw) { const cz = cos(bd), sz = sin(bd), cy = cos(sd), sy = sin(sd), cx = cos(tw), sx = sin(tw), /* Rz(bend) Ry(side) Rx(twist) */ m = [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, -sy, cy * sx, cy * cx], W = J.waist, dir = v => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], pt = v => { const r = dir([v[0] - W[0], v[1] - W[1], v[2] - W[2]]); return [r[0] + W[0], r[1] + W[1], r[2] + W[2]]; };
    J.hips = pt(J.hips); J.pelvis = pt(J.pelvis); for (const e of ['L', 'R']) { for (const k of ['hip', 'knee', 'ankle', 'toe']) J[k + e] = pt(J[k + e]); for (const k of ['fin', 'shin', 'hinge', 'sole']) J[k + e] = dir(J[k + e]); } J.turn = pt; J.spine = m; }
  return J;
}
