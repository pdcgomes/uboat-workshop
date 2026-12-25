// The bower anchor in its recess on the starboard bow. Shape and proportions traced from a photograph of
// the one still aboard the Type VIIC/41 U-995 (Wikimedia Commons, "Laboe U995 Anker"); the outlines below keep that
// photograph's pixels as their unit, bow to the right.
import { THREE, lerp, TAU } from './kit.js';
import { dress } from './surface.js';

/** Rough casting under the hull's grey: paint knocked off, rust bleeding from the bare spots, wet from the bow wave. */
const castPaint = u => u.castM ||= dress(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7, metalness: 0 }), u, `
 vec4 a=tri(p,n,.8), b=tri(p+2.3,n,3.1), c=tri(p+7.7,n,5.3); col=vec3(.135,.158,.168)*(.8+.4*a.r)*(1.+(c.g-.5)*.16); float bare=smoothstep(.56,.64,a.g*.45+b.r*.4+c.b*.15), bleed=smoothstep(.44,.62,a.g*.45+tri(p+vec3(0.,.05,0.),n,3.1).r*.4+.07);
 vec3 rust=mix(vec3(.075,.03,.014),vec3(.19,.078,.03),b.g); col=mix(col,rust*1.15,bleed*.38); col=mix(col,mix(vec3(.1,.075,.058),rust,smoothstep(.35,.6,c.r)),bare); rough=mix(.66,.92,bare)+(c.r-.5)*.15; height+=(c.b-.5)*.0007*smoothstep(.006,.0015,px)+(b.b-.5)*.0011-bare*.0005; wet=.62*smoothstep(uWl+.85,uWl+.1,p.y+(a.b-.5)*.5);`, { key: 'cast' });

/** Where the middle of the recess sits. The other boats carry none here: no drawing of theirs was at hand. */
const PLACE = { ixc: [70.95, 2.04], viic: [60.4, 1.9] }, PX = 1 / 380, C = [508, 318], DEEP = .27, HOLE = [573, 285], HOLE_R = .088, CROWN = [590, 312], TILT = 20 * Math.PI / 180;
const at = b => PLACE[b.form || b.id];
const RIM = [[640, 84], [680, 80], [702, 104], [724, 178], [752, 268], [790, 330], [806, 385], [792, 428], [740, 462], [668, 490], [560, 520], [470, 545], [390, 552], [334, 535], [272, 480], [228, 425], [212, 375], [226, 312], [272, 238], [340, 185], [410, 155], [500, 124], [580, 100]];
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

let rim = null; const outline = () => rim ||= new THREE.CatmullRomCurve3(RIM.map(p => new THREE.Vector3(p[0], p[1], 0)), true, 'centripetal').getPoints(110).slice(0, -1).map(p => [(p.x - C[0]) * PX, (C[1] - p.y) * PX]);
/** Distance inside the rim (negative outside), metres, at a point relative to the middle of the recess. */
function inside(x, y) {
  const o = outline(); let d = 1e9, inn = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const [ax, ay] = o[j], [bx, by] = o[i], ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))), qx = ax + ex * t - x, qy = ay + ey * t - y; d = Math.min(d, qx * qx + qy * qy); if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn; }
  return (inn ? 1 : -1) * Math.sqrt(d);
}
/** Depth of the recess: a steep wall forward, above and below, and a long scoop running out aft. */
function depth(x, y) { const e = inside(x, y); if (e <= 0) return 0; return DEEP * smooth(e / lerp(.46, .115, smooth((x / PX + C[0] - 250) / 190))); }

/** Box the sea may enter on the starboard side: x, y of its middle and half sizes; a zero box when there is none. */
export const pocketOf = b => { const p = at(b); return p ? [p[0], p[1], .8, .64] : [0, -99, 0, 0]; };
export const POCKET_DEEP = DEEP;

/** Swap the coarse plating round the recess for a fine piece pressed inward. g is the lofted hull, cols rows of w points. */
export function pressRecess(g, b, w) {
  const p = at(b); if (!p) return g; const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, I = g.index.array, cols = P.count / w, X0 = p[0] - .84, X1 = p[0] + .82, Y0 = p[1] - .66, Y1 = p[1] + .66;
  const pos = [...P.array], nor = [...N.array], uv = [...T.array], idx = [], cut = new Set(), cells = []; const v = i => [P.getX(i), P.getY(i), P.getZ(i)];
  for (let i = 0; i < cols - 1; i++) { if (P.getX((i + 1) * w) < X0 || P.getX(i * w) > X1) continue; for (let j = 0; j < w / 2 - 1; j++) { const a = i * w + j, y = [a, a + 1, a + w, a + w + 1].map(k => P.getY(k)); if (Math.max(...y) < Y0 || Math.min(...y) > Y1 || P.getZ(a) < .2) continue; cut.add(i * (w - 1) + j); cells.push([i, j]); } }
  for (let q = 0; q < I.length / 6; q++) if (!cut.has(q)) for (let k = 0; k < 6; k++) idx.push(I[q * 6 + k]);
  const step = .0125, mj = {}; for (const [i, j] of cells) { const a = v(i * w + j), c = v(i * w + j + 1); mj[j] = Math.max(mj[j] || 1, Math.ceil(Math.hypot(a[1] - c[1], a[2] - c[2]) / step)); }
  const hole = [(HOLE[0] - C[0]) * PX, (C[1] - HOLE[1]) * PX], n = new THREE.Vector3(), mix = (A, k, m, s, t) => lerp(lerp(A.array[k * m[4] + m[5]], A.array[(k + w) * m[4] + m[5]], s), lerp(A.array[(k + 1) * m[4] + m[5]], A.array[(k + w + 1) * m[4] + m[5]], s), t), get = (A, k, sz, s, t) => Array.from({ length: sz }, (_, c) => mix(A, k, [0, 0, 0, 0, sz, c], s, t));
  for (const [i, j] of cells) {
    const a = i * w + j, mi = Math.ceil((P.getX(a + w) - P.getX(a)) / step), m = mj[j], base = pos.length / 3, dead = [];
    for (let s = 0; s <= mi; s++) for (let t = 0; t <= m; t++) {
      const q = get(P, a, 3, s / mi, t / m), x = q[0] - p[0], y = q[1] - p[1], d = depth(x, y); n.set(...get(N, a, 3, s / mi, t / m)).normalize(); if (n.z < 0) n.negate();
      pos.push(q[0] - n.x * d, q[1] - n.y * d, q[2] - n.z * d); uv.push(...get(T, a, 2, s / mi, t / m)); dead.push(Math.hypot(x - hole[0], y - hole[1]) < HOLE_R - .012);
      if (d > 0) { const h = .004; n.x += (depth(x + h, y) - depth(x - h, y)) / (2 * h); n.y += (depth(x, y + h) - depth(x, y - h)) / (2 * h); n.normalize(); } nor.push(n.x, n.y, n.z);
    }
    for (let s = 0; s < mi; s++) for (let t = 0; t < m; t++) { const k = s * (m + 1) + t, c = k + m + 1; if (dead[k] || dead[c] || dead[k + 1] || dead[c + 1]) continue; idx.push(base + k, base + c, base + k + 1, base + k + 1, base + c, base + c + 1); }
  }
  const flip = nor.length && Math.sign(N.getZ(cells[0][0] * w + cells[0][1])) < 0; if (flip) for (let i = N.count * 3; i < nor.length; i++) nor[i] = -nor[i];
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx); return o;
}

const surf = (rings, caps = true, open = false) => { const n = rings[0].length, pos = [], idx = []; if (caps) { const mid = r => r.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]), A = mid(rings[0]), B = mid(rings.at(-1)); rings = [rings[0].map(() => A), rings[0], ...rings, rings.at(-1), rings[0].map(() => B)]; }
  // a ring given twice keeps its edge crisp
  rings.forEach(r => r.forEach(p => pos.push(...p))); for (let i = 0; i < rings.length - 1; i++) { if (caps && (i === 1 || i === rings.length - 3)) continue; for (let j = 0; j < (open ? n - 1 : n); j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
const oval = (k, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), k), Math.sign(s) * Math.pow(Math.abs(s), k)]; });

/** The anchor itself, its hawse pipe and the weld round the recess. m: hull and dark steel, u the boat's uniforms. */
export function anchor(k, b, m, beamAt) {
  const p = at(b); if (!p) return; m = { ...m, gear: castPaint(m.u) }; const V = (...a) => new THREE.Vector3(...a), hull = (x, y) => V(x, y, beamAt(b, x, y)), wx = q => p[0] + (q[0] - C[0]) * PX, wy = q => p[1] + (C[1] - q[1]) * PX;
  const normal = (x, y) => { const h = .06, a = hull(x + h, y).sub(hull(x - h, y)), c = hull(x, y + h).sub(hull(x, y - h)); return a.cross(c).normalize(); };
  // frame on the floor of the recess: u along the crown, v up the shank, n out of the hull
  const o = hull(wx(CROWN), wy(CROWN)), n = normal(o.x, o.y), ex = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), ey = n.clone().cross(ex), u = ex.clone().multiplyScalar(Math.cos(TILT)).addScaledVector(ey, Math.sin(TILT)), v = ey.clone().multiplyScalar(Math.cos(TILT)).addScaledVector(ex, -Math.sin(TILT)); o.addScaledVector(n, -DEEP);
  const lie = (g, lean = 0) => { const q = new THREE.Matrix4().makeBasis(u, v, n).setPosition(o.clone().addScaledVector(n, .125)); g.applyMatrix4(new THREE.Matrix4().makeRotationX(-lean)); g.applyMatrix4(q); return g; }, add = (mat, g, lean = .13) => k.add(mat, lie(g, lean));
  const S = PX, track = (pts, count) => { const c = new THREE.CatmullRomCurve3(pts.map(q => V(...q)), false, 'centripetal'); return Array.from({ length: count + 1 }, (_, i) => c.getPoint(i / count)); };
  // cast arms: flat faces with rounded edges, w wide between an inner and an outer edge
  const slab = (hw, ht, r) => { const o = []; for (const [cx, cy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i < 5; i++) { const a = (a0 + i / 4) * Math.PI / 2; o.push([cx * (hw - r) + Math.cos(a) * r, cy * (ht - r) + Math.sin(a) * r]); } return o; };
  const facets = rings => { const n = rings[0].length, o = []; for (let j = 0; j < n; j++) o.push(surf(rings.map(r => [r[j], r[(j + 1) % n]]), false, true)); return o; };
  for (const s of [-1, 1]) {
    const turn = r => s > 0 ? r : r.slice().reverse(), rows = (inn, out, th, count) => { const A = track(inn, count), B = track(out, count), H = track(th.map((t, i) => [i, t, 0]), count); return A.map((a, i) => ({ mid: [(a.x + B[i].x) / 2 * S, (a.y + B[i].y) / 2 * S], half: [(B[i].x - a.x) / 2 * S, (B[i].y - a.y) / 2 * S], h: H[i].y })); };
    add(m.gear, surf(rows([[2, -8, 0], [17, 10, 0], [42, 27, 0], [60, 55, 0], [67, 82, 0], [71, 112, 0]], [[120, -8, 0], [103, 6, 0], [100, 28, 0], [107, 56, 0], [112, 82, 0], [114, 112, 0]], [.05, .042, .036, .032, .029, .027], 22).map(q => { const w = Math.hypot(...q.half); return turn(slab(w, q.h, .013).map(([c, h]) => [s * (q.mid[0] + q.half[0] * c / w), q.mid[1] + q.half[1] * c / w, h])); })));
    // the palm: barbed at the shoulders, a raised spade on its face, drawn out to a point
    const P = [[-1, -.35], [-1, .15], [-.5, .62], [-.26, 1], [.26, 1], [.5, .62], [1, .15], [1, -.35], [.45, -1], [-.45, -1]], R = rows([[56, 103, 0], [57, 118, 0], [62, 134, 0], [70, 149, 0], [81, 161, 0], [90, 166, 0]], [[127, 99, 0], [121, 114, 0], [116, 131, 0], [109, 147, 0], [100, 160, 0], [93, 166, 0]], [.03, .037, .036, .031, .021, .01], 14).map(q => turn(P.slice().reverse().map(([c, h]) => [s * (q.mid[0] + q.half[0] * c), q.mid[1] + q.half[1] * c, h * q.h])));
    for (const g of facets(R)) add(m.gear, g); const cap = r => { const c = [0, 1, 2].map(i => r.reduce((a, p) => a + p[i], 0) / r.length); return surf([r.map(() => c), r], false); }; add(m.gear, cap(R[0])); add(m.gear, cap(R.at(-1).slice().reverse()));
  }
  { const O = oval(.8, 18), rows = Array.from({ length: 33 }, (_, i) => { const t = lerp(-1, 1, i / 32), e = Math.max(.12, Math.pow(1 - Math.pow(Math.abs(t), 3.2), .5)), dw = .108 * e, y = -9 - 7 * t * t; return O.map(([c, h]) => [t * 139 * S, y * S - .034 * c * c * (.35 + .65 * Math.abs(t)) + h * .0115, c * dw]); }); add(m.gear, surf(rows)); } // tripping plate
  { const rows = [[-9, 84, .088], [-16, 70, .086], [-26, 61, .084], [-40, 57, .082], [-58, 57, .08], [-68, 58, .079], [-71, 55, .075]].map(([y, w, d]) => slab(w * S, d, .014).reverse().map(([c, h]) => [c, y * S, h])); add(m.gear, surf(rows)); } // crown
  for (const s of [-1, 1]) for (const f of [-1, 1]) add(m.gear, new THREE.SphereGeometry(.03, 16, 10).scale(1, 1, .5).translate(s * 34 * S, -41 * S, f * .08));
  add(m.dark, new THREE.BoxGeometry(.16, .004, .06).translate(0, -71.6 * S, 0)); for (const s of [-1, 1]) add(m.gear, new THREE.BoxGeometry(.012, .012, .062).translate(s * .035, -72 * S, 0));
  // shank, running back through the hawse pipe
  const hub = V((HOLE[0] - CROWN[0]) * S, (CROWN[1] - HOLE[1]) * S, 0), hu = hub.x * Math.cos(TILT) + hub.y * Math.sin(TILT), hv = -hub.x * Math.sin(TILT) + hub.y * Math.cos(TILT), a0 = V(0, -.045, .02), a1 = V(hu, hv, -.125), dir = a1.clone().sub(a0).normalize();
  { const L = .52, O = [[-1, -.55], [-1, .55], [-.68, 1], [.68, 1], [1, .55], [1, -.55], [.68, -1], [-.68, -1]], sx = V(1, 0, 0), sy = dir.clone().cross(sx).normalize(), rows = [0, .5, 1].map(t => O.map(([c, h]) => a0.clone().addScaledVector(dir, t * L).addScaledVector(sx, c * lerp(.046, .034, t)).addScaledVector(sy, h * .031).toArray())); const g = surf(rows).toNonIndexed(); g.computeVertexNormals(); add(m.gear, g, 0); }
  { const c = hull(wx(HOLE), wy(HOLE)), nn = normal(c.x, c.y), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), nn), put = g => g.applyQuaternion(q).translate(c.x, c.y, c.z); c.addScaledVector(nn, -DEEP);
    k.add(m.dark, put(new THREE.CylinderGeometry(HOLE_R - .002, HOLE_R - .002, .4, 32, 1, true).rotateX(Math.PI / 2).translate(0, 0, -.195))); k.add(m.dark, put(new THREE.CircleGeometry(HOLE_R, 32).translate(0, 0, -.39))); k.add(m.hull, put(new THREE.TorusGeometry(HOLE_R + .002, .011, 10, 40))); }
  // weld and rolled lip round the rim: heaviest along the bottom, where the anchor drags over it
  { const O = outline(), pts = O.map(([x, y]) => hull(p[0] + x, p[1] + y)), N = pts.length, rows = pts.map((q, i) => { const t = pts[(i + 1) % N].clone().sub(pts[(i + N - 1) % N]).normalize(), nn = normal(q.x, q.y), side = nn.clone().cross(t), low = smooth((-O[i][1] - .2) / .25) * smooth((O[i][0] + .45) / .2), r = lerp(.005, .013, low) * (1 + .12 * Math.sin(i * 2.7)); return Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU; return q.clone().addScaledVector(nn, Math.sin(a) * r).addScaledVector(side, -Math.cos(a) * r * 1.5).toArray(); }); }); rows.push(rows[0]); k.add(m.hull, surf(rows, false)); }
}
