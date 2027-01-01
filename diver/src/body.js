// The human body as segments: mass, volume without lung air, and where each one is for a given posture. Body frame: x to the head, y to the back (up when lying level), z to the right hand. Metres from the middle of the hips.
const { sin, cos, PI } = Math, D = PI / 180, cl01 = x => Math.min(1, Math.max(0, x));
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
export const LIMITS = { hip: [-20, 120], knee: [0, 140], ankle: [-50, 20], shoulder: [-45, 180], elbow: [0, 145], neck: [-45, 60], spread: [0, 40] };
export const POSTURES = { trim: { hip: 12, knee: 88, ankle: -18, shoulder: 118, elbow: 62, neck: 58, spread: 11 }, long: { hip: 4, knee: 14, ankle: -42, shoulder: 12, elbow: 16, neck: 30, spread: 6 }, stand: { hip: 14, knee: 26, ankle: -12, shoulder: 14, elbow: 104, neck: 6, spread: 9 } };
/** Where the joints are. Turning is about z: 0 points to the feet (-x), plus turns toward the belly (-y). */
export function pose(body, a) {
  const L = body.len, J = {}, d = t => [-cos(t * D), -sin(t * D), 0], add = (p, q, k) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  J.hips = [0, 0, 0]; J.waist = [L.trunk * .36, .004, 0]; J.chest = [L.trunk * .72, .012, 0]; J.neck = [L.trunk * 1.206, -.02, 0]; /* the middle of the neck: the head's middle is .145 m beyond, as in the mesh */ const n = a.neck * D; J.head = [J.neck[0] + .145 * cos(n * .5), J.neck[1] + .145 * sin(n * .5), 0]; J.look = [cos(n), sin(n), 0];
  for (const s of [-1, 1]) { const e = s < 0 ? 'L' : 'R', out = Math.tan(a.spread * D); J['hip' + e] = [0, 0, L.hip * s]; let t = d(a.hip); J['knee' + e] = add([0, 0, (L.hip + L.thigh * out) * s], t, L.thigh); t = d(a.hip - a.knee); J['ankle' + e] = add(J['knee' + e], t, L.shank); J['ankle' + e][2] = (L.hip + L.thigh * out + .03) * s; const f = d(a.hip - a.knee + 90 + a.ankle); J['toe' + e] = add(J['ankle' + e], f, L.foot); J['fin' + e] = f;
    J['shoulder' + e] = [L.trunk * .98, -.005, L.shoulder * s]; let u = d(a.shoulder); J['elbow' + e] = add([L.trunk * .98, -.005, (L.shoulder + .05) * s], u, L.upperarm); u = d(a.shoulder + a.elbow); J['wrist' + e] = add(J['elbow' + e], u, L.forearm); const inw = Math.max(cl01((a.shoulder - 20) / 90), cl01((a.elbow - 65) / 40)); /* hands come toward each other when the arm is forward or the elbow well bent */ J['wrist' + e][2] = (L.shoulder + .05 - .125 * inw) * s; J['hand' + e] = add(J['wrist' + e], u, L.hand); J['hand' + e][2] -= .035 * s * inw; }
  return J;
}
