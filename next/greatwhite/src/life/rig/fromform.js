// The body part of a card (cards.js), measured on the drawn form of a shark (K in shark.js, sharks.js): outline, fins and tail fin, all as shares of the body length.
// What a form cannot tell (rhythm, muscle, how far joints turn, skin) comes from the card of the kind it is nearest to and is then set by hand, with its source.
const r4 = v => +v.toFixed(4), lerp = (a, b, t) => a + (b - a) * t;
/** Area, middle and reach of a fin given by its front and back edge. */
export function plate(le, te) { const P = [...le, ...[...te].reverse()]; let A = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = a[0] * b[1] - b[0] * a[1]; A += c / 2; x += (a[0] + b[0]) * c / 6; y += (a[1] + b[1]) * c / 6; } const ys = P.map(p => p[1]), xs = P.map(p => p[0]); return { area: Math.abs(A), x: x / A, y: y / A, lo: Math.min(...ys), hi: Math.max(...ys), fore: Math.max(...xs), aft: Math.min(...xs) }; }
/** Half height, half width and middle at s, from the rows of the form: [s, top, bottom, half width, ...]. */
const row = (B, s) => { let i = 1; while (i < B.length - 1 && B[i][0] < s) i++; const a = B[i - 1], b = B[i], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), v = k => lerp(a[k], b[k], t); return [(v(1) - v(2)) / 2, v(3), (v(1) + v(2)) / 2]; };
export function measure(K) {
  const at = [0, .012, .027, .058, .1, .16, .2, .27, .3, .38, .46, .54, .62, .7, .77, .83], end = K.body[K.body.length - 1][0], outline = at.filter(s => s < end).map(s => { const v = row(K.body, s); return [s, r4(Math.max(.001, v[0])), r4(Math.max(.001, v[1])), r4(v[2])]; }); outline.push([1, .002, .002, 0]);
  const pair = (f, out) => { const p = plate(f.le, f.te), s = -(f.at[0] + p.x), root = -f.at[0]; return { at: r4(root + Math.max(.01, (s - root) * .6)), out: r4(row(K.body, root)[1] * .9), low: r4(f.at[1]), span: r4(p.hi - p.lo), area: r4(p.area), down: Math.round(f.drop * 180 / Math.PI), ...out }; };
  const d = plate(K.dorsal.le, K.dorsal.te), t = plate(K.tail.le, K.tail.te), fins = { breast: pair(K.pec, { feather: 15, flap: 20, cd0: .012 }), back: { at: r4(-d.x), up: r4(d.y), span: r4(d.hi - d.lo), area: r4(d.area), cd0: .012 }, belly: pair(K.pelvic, {}) };
  for (const [k, n] of [['dorsal2', 'back2'], ['anal', 'anal']]) if (K[k]) { const p = plate(K[k].le, K[k].te); fins[n] = { at: r4(-p.x), up: r4(p.y), span: r4(p.hi - p.lo), area: r4(p.area) }; }
  return { outline, fins, blade: { span: r4(t.hi - t.lo), area: r4(t.area), lean: r4(t.y) } };
}
/** Weight of the form at length L, kg. */
export const weight = (outline, L, density) => { let V = 0; for (let i = 1; i < outline.length; i++) for (let k = 0; k < 8; k++) { const t = (k + .5) / 8, a = outline[i - 1], b = outline[i]; V += Math.PI * lerp(a[1], b[1], t) * lerp(a[2], b[2], t) * (b[0] - a[0]) / 8; } return V * L ** 3 * density; };
