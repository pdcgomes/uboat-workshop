// Shared modelling kit: materials, geometry batching, small mechanical parts, audio.
import * as THREE from '../vendor/three.module.min.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
export { THREE };

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const std = (color, metalness, roughness, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide, ...extra });
export const M = {
  steel: std(0x9aa3a5, 0.85, 0.36), dark: std(0x3a4143, 0.7, 0.5), bright: std(0xd4dadb, 1, 0.2),
  iron: std(0x596468, 0.55, 0.55), brass: std(0xc39a4a, 0.95, 0.28), copper: std(0xb8693f, 0.95, 0.32),
  bronze: std(0xa9803c, 0.95, 0.3), grey: std(0x8d9896, 0.15, 0.6), pale: std(0xd9dccf, 0.05, 0.62),
  green: std(0x6f8577, 0.2, 0.6), red: std(0xb3321f, 0.2, 0.5), redcut: std(0xc23a22, 0, 0.7), blue: std(0x2f6486, 0.2, 0.5),
  wood: std(0x8a5f38, 0, 0.62), oak: std(0x6b4526, 0, 0.55), leather: std(0x3c2a20, 0, 0.8), cloth: std(0x5a6b7c, 0, 0.95),
  linen: std(0xc9c5b2, 0, 0.95), black: std(0x181b1c, 0.2, 0.55), rubber: std(0x202324, 0, 0.9), white: std(0xf0eee4, 0, 0.5),
  cell: std(0x4b4a46, 0.05, 0.7), explosive: std(0xd3b66a, 0, 0.8), yellow: std(0xd8b02e, 0.1, 0.5),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xcfe6e4, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x1f7f8c, roughness: 0.12, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
};

// ---- Kit: collects static geometry per material and merges it into few meshes
const _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
/** Parts too small to see from outside the boat live on this layer; the camera only turns it on when it is close (main.js). */
export const FINE = 1;
export class Kit {
  constructor(sort = false) { this.sort = sort; this.tiny = new Map(); this.map = new Map(); this.base = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.base.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s)); return this; }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(_m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    g.applyMatrix4(this.base);
    let to = this.map; if (this.sort) { g.computeBoundingBox(); const s = g.boundingBox.getSize(_s), d = [s.x, s.y, s.z].sort((a, b) => b - a); if (d[1] < .075 || d[0] < .3) to = this.tiny; }
    if (!to.has(mat)) to.set(mat, []);
    to.get(mat).push(g); return this;
  }
  box(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  cyl(mat, r, len, axis, x, y, z, r2 = r, seg = 20, open = false) {
    const g = new THREE.CylinderGeometry(r2, r, len, seg, 1, open);
    return this.add(mat, g, x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0);
  }
  ball(mat, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.add(mat, new THREE.SphereGeometry(r, 18, 12), x, y, z, 0, 0, 0, sx, sy, sz); }
  ring(mat, R, r, axis, x, y, z, arc = TAU, start = 0) { const g = new THREE.TorusGeometry(R, r, 8, 36, arc); g.rotateZ(start); return this.add(mat, g, x, y, z, axis === 'y' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0, 0); }
  pipe(mat, r, pts, seg = 6) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.12);
    return this.add(mat, new THREE.TubeGeometry(c, Math.max(6, pts.length * 7), r, seg), 0, 0, 0);
  }
  rod(mat, r, a, b) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 8);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const c = A.add(B).multiplyScalar(0.5); return this.add(mat, g, c.x, c.y, c.z); }
  handwheel(mat, R, axis, x, y, z) {
    this.ring(mat, R, R * 0.1, axis, x, y, z); this.cyl(mat, R * 0.16, R * 0.3, axis, x, y, z, undefined, 10);
    for (let i = 0; i < 2; i++) { const a = i * Math.PI / 2; const d = [Math.cos(a) * R * 1.9, Math.sin(a) * R * 1.9];
      if (axis === 'x') this.box(mat, R * .1, d[0] || R * .1, Math.abs(d[1]) || R * .1, x, y, z); else if (axis === 'z') this.box(mat, Math.abs(d[0]) > .001 ? Math.abs(d[0]) : R * .1, Math.abs(d[1]) > .001 ? Math.abs(d[1]) : R * .1, R * .1, x, y, z); else this.box(mat, Math.abs(d[0]) > .001 ? Math.abs(d[0]) : R * .1, R * .1, Math.abs(d[1]) > .001 ? Math.abs(d[1]) : R * .1, x, y, z); }
    return this;
  }
  gauge(R, axis, x, y, z, dir = 1) { this.cyl(M.black, R, 0.05, axis, x, y, z); const o = 0.028 * dir; this.cyl(M.white, R * .86, 0.006, axis, x + (axis === 'x' ? o : 0), y, z + (axis === 'z' ? o : 0));
    const o2 = o + .005 * dir, a = (x * 37 + y * 91 + z * 53) % 2; if (axis === 'z') this.box(M.black, R * 1.1, R * .07, .004, x, y, z + o2, 0, 0, a); else this.box(M.black, .004, R * .07, R * 1.1, x + o2, y, z, a, 0, 0); return this; }
  build(group = new THREE.Group(), shadow = true) {
    for (const map of [this.map, this.tiny]) { for (const [mat, list] of map) { const mesh = new THREE.Mesh(mergeGeometries(list), mat); mesh.castShadow = mesh.receiveShadow = shadow && !mat.transparent; if (map === this.tiny) mesh.layers.set(FINE); group.add(mesh); } map.clear(); } return group;
  }
}
export const kitGroup = fn => { const k = new Kit(); fn(k); return k.build(); };
export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.transparent; return m; };

/** Lathe about the x axis. pts: [[x, r], ...]. arc < 1 leaves the side facing +z open. */
export function latheX(pts, seg = 48, arc = 1) {
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(Math.max(r, 1e-4), x)), seg, 0, TAU * arc);
  g.rotateZ(-Math.PI / 2);           // y axis -> +x
  g.rotateX(arc < 1 ? cutStart(arc) : 0);
  return g;
}
// after the turn lathe angle 0 points to +z and runs toward -y; centre the gap on +z, slightly high
const cutStart = arc => (1 - arc) * Math.PI - 0.35;

/** Marine screw, axis along x. */
export function propeller(R, blades, mat = M.bronze, hand = 1) {
  const g = new THREE.Group(), k = new Kit();
  k.add(mat, latheX([[-R * .32, 0], [-R * .28, R * .12], [-R * .05, R * .2], [R * .22, R * .19], [R * .24, 0]], 24));
  for (let b = 0; b < blades; b++) {
    const nu = 10, nv = 12, pos = [], idx = [], uv = [];
    for (let i = 0; i <= nv; i++) { const t = i / nv, r = lerp(R * .16, R, t), chord = R * (blades > 2 ? .72 : .6) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 1.55 - .75) / .82, 3))) * .8 + .002;
      const pitch = Math.atan2(R * 1.05, TAU * r * .75), skew = .28 * t * t;
      for (let j = 0; j <= nu; j++) { const s = j / nu - .5, a = skew + s * chord * Math.cos(pitch) / Math.max(r, R * .22), x = s * chord * Math.sin(pitch) * hand + (1 - 4 * s * s) * R * .012;
        pos.push(x, Math.cos(a) * r, Math.sin(a) * r); uv.push(s, t); } }
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, c = a + nu + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals();
    k.add(mat, bg, 0, 0, 0, b / blades * TAU, 0, 0);
  }
  return k.build(g);
}

export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Marching dots along a polyline, used for current, air and water flow. */
export class Flow {
  constructor(pts, { n = 24, size = .04, color = 0xffffff } = {}) {
    this.curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05); this.n = n; this.p = 0;
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshBasicMaterial({ color }), n); this.mesh.frustumCulled = false;
    this.lut = this.curve.getSpacedPoints(200); this.step(0, 0);
  }
  step(dt, speed) {
    this.p = (this.p + dt * speed / this.n + 10) % 1; this.mesh.visible = Math.abs(speed) > .001;
    for (let i = 0; i < this.n; i++) { const u = ((i / this.n) + this.p) % 1, a = this.lut[Math.min(200, Math.floor(u * 200))]; _m.makeTranslation(a.x, a.y, a.z); this.mesh.setMatrixAt(i, _m); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ---- audio, created on the first click that asks for it
let ac = null;
export function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
export function noiseBuffer(a, sec = 2) { const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
