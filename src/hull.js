// Parametric boat: the same line tables produce the 3D shell and the drawing-office sheet.
import { buildExterior, materials } from './ixc.js';
import { anchor, pressRecess } from './anchor.js';
import { boatUniforms, hullPaint, towerPaint, deckPaint, redLead, darkSteel } from './surface.js';
import { THREE, M, Kit, kitGroup, mesh, latheX, propeller, canvasTex, clamp, lerp, rng, TAU } from './kit.js';

// monotone cubic interpolation through table column c
export function curve(tab, c) {
  const xs = tab.map(r => r[0]), ys = tab.map(r => r[c]), n = xs.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { x = clamp(x, xs[0], xs[n - 1]); let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
export function linesOf(b) {
  if (b._l) return b._l;
  const c = i => curve(b.lines, i);
  return b._l = { k: c(1), m: c(2), b: c(3), d: c(4), D: c(5), n: c(6), w: b.form ? c(7) : null, kk: b.keel ? curve(b.keel, 1) : null, r: curve(b.ph, 1), y: curve(b.ph, 2), phx: [b.ph[0][0], b.ph.at(-1)[0]] };
}
// Midship section of the IXC/40 as drawn on plate 8: exposed pressure hull at the bottom, saddle tanks, then the free-flooding casing.
const TANK = [[1.18, -1.95], [1.42, -2.13], [1.85, -2.25], [2.3, -2.12], [2.76, -1.63], [3.16, -.82], [3.43, .05]], TOP = [[3.43, .05], [3.42, .5], [3.36, .96], [3.23, 1.36], [3.0, 1.75], [2.66, 2.1]];
const along = (pts, n) => { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = d.at(-1), P = i => pts[clamp(i, 0, pts.length - 1)]; return Array.from({ length: n + 1 }, (_, q) => { const t = q / n * T; let i = 0; while (i < pts.length - 2 && t > d[i + 1]) i++; const f = (t - d[i]) / (d[i + 1] - d[i]); return [0, 1].map(c => { const a = P(i - 1)[c], b = P(i)[c], e = P(i + 1)[c], g = P(i + 2)[c]; return b + .5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - g + f * (3 * (b - e) + g - a))); }); }); };
const forms = new Map(); function tankForm(nl, nu) { const key = nl + ',' + nu; if (!forms.has(key)) { const na = Math.round(nl * .3), nt = Math.round(nu * .66); forms.set(key, { arc: Array.from({ length: na }, (_, i) => { const a = i / na * Math.asin(1.18 / 2.27); return [Math.sin(a) * 2.27, -Math.cos(a) * 2.27]; }), low: along(TANK, nl - na), up: along(TOP, nt).slice(1), side: nu - nt }); } return forms.get(key); }
function ixcSection(b, x, nl, nu) {
  const L = b._l, B = L.b(x), d = L.d(x), D = L.D(x), m = L.m(x), k = L.k(x), n = L.n(x), w = L.w(x), ship = []; const sm = w * w * (3 - 2 * w);
  for (let i = 0; i <= nl; i++) { const t = i / nl * Math.PI / 2; ship.push([B * Math.pow(Math.sin(t), 2 / n), m - (m - k) * Math.pow(Math.cos(t), 2 / n)]); }
  for (let i = 1; i <= nu; i++) { const t = i / nu, e = Math.pow((1 - Math.cos(Math.PI * t)) / 2, .8); ship.push([lerp(B, d, e), lerp(m, D, t)]); }
  if (sm > .002) { const F = tankForm(nl, nu), zj = 1.18, sc = Math.max(0, (B - zj) / (3.43 - zj)), hs = Math.sqrt(clamp(sc, .2, 1)), T = [...F.arc.map(([z, y]) => [z, y]), ...F.low.map(([z, y]) => [zj + (z - zj) * sc, y]), ...F.up.map(([z, y]) => [zj + (z - zj) * sc, y * (y > .05 ? lerp(1, hs, .12) : 1)])], e = T.at(-1); for (let i = 1; i <= F.side; i++) T.push([lerp(e[0], d, i / F.side), lerp(e[1], D, i / F.side)]); for (let i = 0; i < ship.length; i++) ship[i] = [lerp(ship[i][0], T[i][0], sm), lerp(ship[i][1], T[i][1], sm)]; }
  ship.push([d * .5, D + .02], [0, D + .03]); return ship;
}
/** Half section at x: points [z, y] from keel to deck centreline. */
export function section(b, x, nl = 16, nu = 12) {
  if (b.form === 'ixc') { linesOf(b); return ixcSection(b, x, nl, nu); }
  const L = linesOf(b), k = L.k(x), m = L.m(x), B = L.b(x), d = L.d(x), D = L.D(x), n = L.n(x), out = [];
  for (let i = 0; i <= nl; i++) { const t = i / nl * Math.PI / 2; out.push([B * Math.pow(Math.sin(t), 2 / n), m - (m - k) * Math.pow(Math.cos(t), 2 / n)]); }
  const pinch = b.tower.fin ? 1 : .8;
  for (let i = 1; i <= nu; i++) { const t = i / nu, e = Math.pow((1 - Math.cos(Math.PI * t)) / 2, pinch); out.push([lerp(B, d, e), lerp(m, D, b.tower.fin ? Math.sin(t * Math.PI / 2) : t)]); }
  out.push([d * .5, D + .03], [0, D + .05]); return out;
}
/** Half beam at a given height, used for the waterline plan. */
export function beamAt(b, x, y) { const s = section(b, x, 24, 20); if (y < s[0][1] || y > s.at(-1)[1]) return 0; for (let i = 1; i < s.length; i++) if (s[i][1] >= y) { const [z0, y0] = s[i - 1], [z1, y1] = s[i]; return y1 === y0 ? z1 : lerp(z0, z1, (y - y0) / (y1 - y0)); } return 0; }

/** Shell material whose near side can be cut away: fragments with local z above uCut vanish. */
export function cuttable(mat, u) {
  const m = mat.clone(); m.userData.u = u;
  m.onBeforeCompile = s => { s.uniforms.uCut = u.cut; s.uniforms.uSide = u.side || { value: 1 }; s.uniforms.uFill = u.fill || { value: 1e3 }; 
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; uniform float uCut; uniform float uFill; uniform float uSide;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vLoc.z * uSide > uCut || vLoc.y > uFill) discard;'); };
  m.customProgramCacheKey = () => 'cut'; return m;
}

function loft(b, xs, inset = 0, closeTop = true) {
  const rows = xs.map(x => { let s = b.form ? section(b, x, 30, 18) : section(b, x); if (inset) s = s.map(([z, y]) => [Math.max(0, z - inset), y + (y < 0 ? inset : -inset)]); return s; });
  const n = rows[0].length, pos = [], uv = [], idx = [], L = b.L, y0 = -5, H = 9.5;
  rows.forEach((s, i) => { const full = [...s.map(([z, y]) => [z, y])]; const left = s.slice().reverse().map(([z, y]) => [-z, y]); for (const [z, y] of [...full, ...left]) { pos.push(xs[i], y, z); uv.push(xs[i] / L, (y - y0) / H); } });
  const w = n * 2; for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, c = a + w; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.w = w; return g;
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

function deckMesh(b, u) {
  const L = linesOf(b), x0 = b.L * .03, x1 = b.L * .985, xs = range(x0, x1, 120), pos = [], uv = [], idx = [];
  xs.forEach(x => { const d = L.d(x) * .97, y = L.D(x) + .045; for (const s of [-1, 0, 1]) { pos.push(x, y + (s ? 0 : .025), s * d); uv.push(x / 4, s * d / 4 + .5); } });
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const R = rng(4), wood = !b.tower.fin, t = canvasTex(512, 512, (c) => { c.fillStyle = wood ? '#4d4a42' : '#4f5759'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += wood ? 13 : 32) { c.fillStyle = `rgba(${wood ? '120,110,90' : '120,130,132'},${.1 + R() * .3})`; c.fillRect(0, y, 512, wood ? 9 : 30); c.fillStyle = '#121414'; c.fillRect(0, y + (wood ? 9 : 30), 512, wood ? 4 : 1.5); } c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < 512; x += 128) c.fillRect(x, 0, 2, 512); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return mesh(g, cuttable(new THREE.MeshStandardMaterial({ map: t, roughness: .85, side: THREE.DoubleSide }), u));
}

const oval = (len, w, n = 40, sharp = 1.0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return [c * len / 2, s * w / 2 * (1 - .18 * sharp * c)]; });
function extrudeUp(pts, h) { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; }
function wall(pts, y0, y1, lean = 0, scaleTop = 1) { // open-topped skin
  const pos = [], idx = [], uv = [], n = pts.length; for (let i = 0; i <= n; i++) { const [x, z] = pts[i % n]; pos.push(x, y0, z, x * scaleTop + lean, y1, z * scaleTop); uv.push(i / n, 0, i / n, 1); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

function gun20(k, x, y, z, twin) { k.cyl(M.dark, .16, .9, 'y', x, y + .45, z, .1); for (const o of twin ? [-.11, .11] : [0]) { k.rod(M.dark, .028, [x + .2, y + 1.05, z + o], [x - 1.5, y + 1.45, z + o]); k.box(M.dark, .6, .12, .09, x + .25, y + 1.04, z + o, 0, 0, -.25); } k.box(M.iron, .03, .7, .95, x - .1, y + 1.15, z, 0, 0, -.25); k.ring(M.dark, .16, .02, 'x', x + .65, y + 1.0, z); }
function gun37(k, x, y, z) { k.cyl(M.iron, .3, .8, 'y', x, y + .4, z, .22); k.rod(M.dark, .05, [x + .3, y + 1.0, z], [x - 2.2, y + 1.55, z]); k.box(M.iron, .9, .3, .35, x + .3, y + 1, z, 0, 0, -.2); k.box(M.iron, .04, .9, 1.3, x - .35, y + 1.15, z, 0, 0, -.2); }

export function hohentwiel(k, s = 1) { // antenna mattress, local origin at centre, facing +x
  k.box(M.iron, .03, 1.0 * s, 1.4 * s, -.12, 0, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const y = (r - 1.5) * .25 * s, z = (c - 2.5) * .23 * s; k.cyl(M.bright, .008, .2 * s, 'z', .06, y, z, undefined, 6); k.cyl(M.iron, .008, .18, 'x', -.03, y, z, undefined, 6); }
}

export function buildBoat(b) {
  const L = linesOf(b), root = new THREE.Group(), u = boatUniforms(), out = { root, u, b, L, anim: {}, tanks: [], parts: {} };
  const shells = new THREE.Group(), pressure = new THREE.Group(), fittings = new THREE.Group(); root.add(shells, pressure, fittings); Object.assign(out, { shells, pressure, fittings });
  // --- outer hull
  u.cut = u.uCut; u.side = u.uSide; u.uWl.value = b.wl; u.uBoatL.value = b.L; { const N = 512, d = new Uint16Array(N); for (let i = 0; i < N; i++) d[i] = THREE.DataUtils.toHalfFloat(L.D(i / (N - 1) * b.L)); const t = new THREE.DataTexture(d, N, 1, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; u.uDeckY.value = t; }
  const skinM = b.form ? materials(u).hull : hullPaint(u, { slots: 'plain', fin: !!b.tower.fin }); out.skinM = skinM; const plating = loft(b, range(.0, b.L, b.form ? 380 : 190)), outer = mesh(pressRecess(plating, b, plating.userData.w), skinM); shells.add(outer); if (!b.form) { const d = deckMesh(b, u); d.material = deckPaint(u, !!b.tower.fin); shells.add(d); }
  if (b.saddle) { const [x0, x1, zc, w, h] = b.saddle, xs = range(0, 1, 60); for (const s of [1, -1]) { const pos = [], uv = [], idx = [], N = 24; xs.forEach(t => { const x = lerp(x0, x1, t), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 3)), .6) + .002; for (let j = 0; j <= N; j++) { const a = j / N * TAU, y = -.25 + Math.sin(a) * h * e, z = s * (zc - w * (1 - e) * .8 + Math.cos(a) * w * e); pos.push(x, y, z); uv.push(x / b.L, (y + 5) / 9.5); } });
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, c = a + N + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); shells.add(mesh(g, skinM)); } }
  // --- pressure hull with ring frames
  const phm = cuttable(new THREE.MeshStandardMaterial({ color: 0xc9cbbd, roughness: .7, metalness: .1, side: THREE.DoubleSide }), u), phOut = b.form ? materials(u).ph : redLead(u); out.phMats = [phm, phOut];
  const xs = range(L.phx[0], L.phx[1], 90), tube = (off) => { const pos = [], uv = [], idx = [], N = 56; xs.forEach(x => { for (let j = 0; j <= N; j++) { const a = j / N * TAU, r = L.r(x) + off; pos.push(x, L.y(x) + Math.sin(a) * r, Math.cos(a) * r); uv.push(x, j / N); } }); for (let i = 0; i < 90; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, c = p + N + 1; idx.push(p, c, p + 1, p + 1, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  pressure.add(mesh(tube(-.05), phm), mesh(tube(0), phOut));
  for (const [x, s] of [[L.phx[0], -1], [L.phx[1], 1]]) { const r = L.r(x), g = latheX([[0, r], [s * r * .22, r * .75], [s * r * .34, r * .35], [s * r * .37, 0]], 40); g.translate(x, L.y(x), 0); pressure.add(mesh(g, phOut)); }
  { const k = new Kit(); for (let x = L.phx[0] + .4; x < L.phx[1]; x += b.form ? .7 : .6) k.add(phm, new THREE.TorusGeometry(L.r(x) - .1, .035, 5, 56), x, L.y(x), 0, 0, Math.PI / 2, 0); k.build(pressure); }
  if (b.lobe) { const [x0, x1, r, y] = b.lobe, g = new THREE.CylinderGeometry(r, r, x1 - x0, 48, 1, false); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, 0); pressure.add(mesh(g, phOut)); }
  // red section faces, only shown when the cut lies on the centre plane
  { const cut = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xc23a22, side: THREE.DoubleSide }), strip = (f, t) => { const pos = [], idx = []; const X = f.x; X.forEach((x, i) => { const [y, dir] = f.y(x); pos.push(x, y, .012, x, y + dir * t, .012); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); cut.add(new THREE.Mesh(g, mat)); };
    strip({ x: xs, y: x => [L.y(x) + L.r(x) + .01, -1] }, .1); strip({ x: xs, y: x => [L.y(x) - L.r(x) - .01, 1] }, .1); const hx = range(.3, b.L - .1, 160); strip({ x: hx, y: x => [L.k(x), 1] }, .05); if (L.kk) strip({ x: range(6.2, 62.8, 120), y: x => [Math.min(L.kk(x), L.k(x)), 1] }, .06); strip({ x: hx, y: x => [L.D(x) + .05, -1] }, .05); out.cutFaces = cut; root.add(cut); }
  // --- tanks between the two hulls. Diving tanks take water; fuel tanks stay full, oil floating on compensating sea water.
  const TC = { main: 0x1c8390, fuelballast: 0x5b4a8f, fuel: 0x6a3a86, regulating: 0x2f8f6a, negative: 0x35b07a };
  const addTank = (x0, x1, kind = 'main', name = '') => { const fill = { value: -9 }, m = cuttable(new THREE.MeshPhysicalMaterial({ color: TC[kind], roughness: .15, transparent: true, opacity: kind === 'main' ? .62 : .7, side: THREE.DoubleSide, depthWrite: false }), { cut: u.cut, side: u.side, fill }); const o = new THREE.Mesh(loft(b, range(x0 + .04, x1 - .04, 24), .07), m); o.renderOrder = 2;
    let lo = 9, hi = -9; for (const x of [x0, x1, (x0 + x1) / 2]) { lo = Math.min(lo, L.k(x)); hi = Math.max(hi, L.D(x)); } out.tanks.push({ mesh: o, fill, lo, hi: Math.min(hi - .3, b.form ? 2.1 : 2.4), x0, x1, level: 0, kind, name }); root.add(o); };
  for (const [x0, x1, kind, name] of b.ballast) addTank(x0, x1, kind, name); for (const [x0, x1, kind, name] of b.fixed || []) addTank(x0, x1, kind, name);
  { const N = 256, R = 84, d = new Uint16Array(N * R * 2), LD = linesOf(b).D; for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { d[(j * N + i) * 2] = THREE.DataUtils.toHalfFloat(beamAt(b, i / (N - 1) * b.L, j / (R - 1) * 10.5 - 6)); d[(j * N + i) * 2 + 1] = THREE.DataUtils.toHalfFloat(LD(i / (N - 1) * b.L)); } /* r: half breadth at this height, g: deck height at this station */ const t = new THREE.DataTexture(d, N, R, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; out.hullTex = t; }
  root.position.x = -b.L / 2;
  if (b.form === 'ixc') { buildExterior(b, out, root, shells, fittings); return out; }
  // --- appendages
  const k = new Kit(), t = b.tower, tx = (t.x[0] + t.x[1]) / 2, tl = t.x[1] - t.x[0], dY = L.D(tx);
  anchor(k, b, { hull: skinM, dark: darkSteel(u), u }, beamAt);
  // propellers, shafts, brackets, rudders
  out.anim.props = []; for (const s of b.props.z ? [-1, 1] : [0]) { const p = propeller(b.props.R, b.props.blades, M.bronze, s || 1), pv = new THREE.Group(); pv.add(p); pv.position.set(b.props.x, b.props.y, s * b.props.z); p.userData.hand = s; fittings.add(pv); out.anim.props.push(p);
    k.rod(M.steel, .09, [b.props.x, b.props.y, s * b.props.z], [L.phx[0] + 7, -.55, s * b.props.z * .75]); k.rod(M.iron, .07, [b.props.x + .7, b.props.y, s * b.props.z], [b.props.x + .5, .6, s * .4]); k.rod(M.iron, .07, [b.props.x + .7, b.props.y, s * b.props.z], [b.props.x + .5, -.2, 0]); }
  out.anim.rudders = b.rudder.z.map(z => { const g = kitGroup(q => q.box(M.iron, 1.15, b.rudder.h, .1, -.35, 0, 0).cyl(M.iron, .07, b.rudder.h + .5, 'y', .2, .15, 0)); g.position.set(b.rudder.x, b.rudder.y, z); fittings.add(g); return g; });
  const plane = (cfg, name, rootB) => { const [x, y, span] = cfg, g = new THREE.Group(); for (const s of [-1, 1]) { const f = kitGroup(q => { const sh = new THREE.Shape([[-.75, 0], [.45, 0], [.3, span * .8], [.05, span], [-.55, span], [-.75, span * .85]].map(p => new THREE.Vector2(...p))); q.add(M.iron, new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }), 0, 0, 0, Math.PI / 2, 0, 0); q.rod(M.steel, .07, [0, 0, -.5], [0, 0, span]); }); f.scale.z = s; f.position.z = s * rootB; g.add(f); } g.position.set(x, y, 0); fittings.add(g); out.anim[name] = g; };
  plane(b.planes.bow, 'bowPlanes', Math.max(.35, beamAt(b, b.planes.bow[0], b.planes.bow[1]) - .1)); plane(b.planes.stern, 'sternPlanes', .3);
  // deck fittings
  for (const s of [-1, 1]) for (const f of [.16, .3, .62, .78, .9]) { const x = b.L * f; k.cyl(M.dark, .06, .28, 'y', x, L.D(x) + .16, s * L.d(x) * .75); k.cyl(M.dark, .06, .28, 'y', x + .4, L.D(x + .4) + .16, s * L.d(x) * .75); }
  for (const f of [.24, .7, .84]) { const x = b.L * f; k.cyl(M.dark, .36, .07, 'y', x, L.D(x) + .09, 0); k.handwheel(M.steel, .13, 'y', x, L.D(x) + .17, 0); }
  const jx = b.L * .955, wire = (s) => k.rod(M.black, .012, [jx, L.D(jx) + .1, 0], [t.x[1] - .3, t.top - .1, s * .45]).rod(M.black, .012, [b.L * .05, L.D(b.L * .05) + .1, s * .2], [t.x[0] + .4, t.top - .2, s * .5]); wire(1); wire(-1);
  for (let i = 0; i < 5; i++) k.box(M.dark, .3 - i * .04, .16 - i * .015, .04, jx - .3 + i * .22, L.D(jx) + .12 + i * .05, 0, 0, 0, .3); // net cutter
  k.build(fittings);
  // tower
  const T = new THREE.Group(); T.position.set(tx, 0, 0); root.add(T); out.tower = T; const tk = new Kit(), tg = towerPaint(u); out.towerM = tg;
  const base = dY - .1, H = t.top - base;
  if (t.fin) {
    tk.add(tg, wall(oval(tl, t.w, 56), base, t.top, 0, .93)); tk.add(tg, extrudeUp(oval(tl * .93, t.w * .93, 56), .06), 0, t.top - .06, 0);
    for (const x of [-tl * .36, tl * .36]) { tk.ball(M.grey, .82, x, t.top - .05, 0, 1.25, .62, .95); for (const z of [-.2, .2]) tk.rod(M.dark, .04, [x + Math.sign(x) * .5, t.top + .25, z], [x + Math.sign(x) * 2.1, t.top + .55, z]); }
    tk.box(M.dark, 1.0, .04, .8, tl * .12, t.top + .02, 0); 
  } else {
    const ov = oval(tl, t.w); tk.add(tg, wall(ov, base, t.top - 1.05, .02)); tk.add(tg, extrudeUp(ov, .05), 0, t.top - 1.1, 0); // bridge floor
    const bul = oval(tl * .8, t.w * 1.0).filter(p => p[0] > -tl * .36); { const pos = [], idx = [], uv = []; const arc = oval(tl * .86, t.w, 60).filter(p => p[0] > -tl * .3).sort((a, c) => Math.atan2(a[1], a[0]) - Math.atan2(c[1], c[0])); arc.forEach(([x, z], i) => { pos.push(x + tl * .06, t.top - 1.1, z, x * 1.03 + tl * .06, t.top, z * 1.03); uv.push(0, 0, 0, 1); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); tk.add(tg, g); 
      const defl = new THREE.CatmullRomCurve3(arc.map(([x, z]) => new THREE.Vector3(x * 1.05 + tl * .06, t.top - .02, z * 1.05))); tk.add(tg, new THREE.TubeGeometry(defl, 60, .045, 6)); const spray = new THREE.CatmullRomCurve3(arc.map(([x, z]) => new THREE.Vector3(x * 1.04 + tl * .06, lerp(base, t.top, .56), z * 1.05))); tk.add(tg, new THREE.TubeGeometry(spray, 60, .06, 6)); }
    tk.cyl(M.dark, .33, .08, 'y', tl * .12, t.top - 1.0, .1); tk.cyl(M.dark, .06, .9, 'y', tl * .3, t.top - .6, 0); tk.box(M.dark, .3, .1, .14, tl * .3, t.top - .1, 0); // hatch, UZO
    const heavy = b.flak === 'heavy', rail = (len, w, y, cx) => { const o = oval(len, w, 30, 0).map(([x, z]) => [x + cx, z]); for (const h of [.45, .9]) tk.add(M.dark, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(o.filter(p => p[0] < cx + len * .32).sort((a, c) => ((Math.atan2(a[1], a[0] - cx) + TAU) % TAU) - ((Math.atan2(c[1], c[0] - cx) + TAU) % TAU)).map(([x, z]) => new THREE.Vector3(x, y + h, z))), 40, .018, 5)); for (const [x, z] of o) if (x < cx + len * .32) tk.rod(M.dark, .016, [x, y, z], [x, y + .9, z]); };
    if (heavy) { const y1 = t.top - 1.15, y2 = t.top - 2.0; tk.add(tg, extrudeUp(oval(4.2, 2.9, 40, 0), .06), -tl / 2 - 1.1, y1, 0); rail(4.2, 2.9, y1, -tl / 2 - 1.1); gun20(tk, -tl / 2 - 1.1, y1, -.75, true); gun20(tk, -tl / 2 - 1.1, y1, .75, true);
      tk.add(tg, extrudeUp(oval(4.0, 2.3, 40, 0), .06), -tl / 2 - 4.2, y2, 0); rail(4.0, 2.3, y2, -tl / 2 - 4.2); gun37(tk, -tl / 2 - 4.2, y2, 0); for (const [x, y] of [[-tl / 2 - 4.4, y2], [-tl / 2 - 1.6, y1]]) for (const z of [-.6, .6]) tk.cyl(M.grey, .06, y - dY, 'y', x, (y + dY) / 2, z); }
    else { const y1 = t.top - 1.15; tk.add(tg, extrudeUp(oval(2.6, 1.6, 40, 0), .05), -tl / 2 - .6, y1, 0); rail(2.6, 1.6, y1, -tl / 2 - .6); gun20(tk, -tl / 2 - .7, y1, 0, false); tk.cyl(M.grey, .06, y1 - dY, 'y', -tl / 2 - 1, (y1 + dY) / 2, 0); }
  }
  tk.build(T);
  // masts
  const mast = (x, z, r, up, draw) => { const g = new THREE.Group(), q = new Kit(); q.cyl(M.steel, r, 7.6, 'y', 0, -3.8, 0); draw(q); q.build(g); g.position.set(x, t.top - .05, z); g.userData = { y0: t.top - .05, up }; T.add(g); return g; };
  const head = r => q => { q.cyl(M.steel, r, .7, 'y', 0, .3, 0, r * .45); q.cyl(M.steel, r * .45, .7, 'y', 0, .95, 0); q.box(M.glass, .03, .09, r * .7, r * .4, 1.2, 0); };
  out.anim.scopes = [mast(tl * .02, 0, .09, 4.6, head(.09)), mast(tl * .2, 0, .09, 4.6, head(.1))];
  if (b.flak !== 'light') { const g = mast(-tl * .12, t.fin ? .45 : -t.w * .42, .06, 1.5, q => { q.at(0, .6, 0); hohentwiel(q, .9); q.at(); }); out.anim.radar = g; }
  { const g = mast(tl * .24, t.w * .3, .035, .5, q => { q.ring(M.brass, .24, .025, 'x', 0, .3, 0); q.ring(M.brass, .24, .025, 'z', 0, .3, 0); }); out.anim.df = g; }
  // snorkel
  if (b.snorkel === 'fold') { const pv = new THREE.Group(), q = new Kit(), len = 7.2; q.cyl(M.iron, .19, len, 'y', 0, len / 2, 0); q.cyl(M.iron, .1, len - .8, 'y', -.26, len / 2 - .5, 0); q.cyl(M.dark, .27, .7, 'y', 0, len + .2, 0, .2); q.box(M.dark, .7, .1, .3, -.35, len - .7, 0); q.build(pv); pv.position.set(tx + tl / 2 + .5, dY + .05, b.snorkelZ * (L.d(tx) - .35)); root.add(pv); out.anim.snorkel = pv; out.anim.snorkelType = 'fold'; pv.rotation.z = -Math.PI / 2; }
  if (b.snorkel === 'raise') { const g = mast(-tl * .22, 0, .2, 4.2, q => { q.cyl(M.dark, .27, .7, 'y', 0, .4, 0, .2); q.box(M.dark, .7, .1, .3, -.4, -.3, 0); }); out.anim.snorkel = g; out.anim.snorkelType = 'raise'; }
  if (b.deckgun) { const [x, cal] = b.deckgun, y = L.D(x), s = cal / 10.5, g = kitGroup(q => { q.cyl(M.iron, .5 * s, .7, 'y', 0, .35, 0, .36 * s); q.box(M.iron, 1.5 * s, .42, .5, 0, .95, 0); q.cyl(M.dark, .09 * s, 3.9 * s, 'x', 2.1 * s, 1.0, 0, .065 * s); q.cyl(M.iron, .13 * s, 1.5 * s, 'x', .9 * s, 1.0, 0); q.handwheel(M.steel, .16, 'z', -.2, .9, .4); q.ring(M.steel, .25, .025, 'x', -.9, 1, .4); }); g.position.set(x, y + .05, 0); root.add(g); out.deckgun = g; g.visible = false; }
  root.position.x = -b.L / 2; return out;
}
