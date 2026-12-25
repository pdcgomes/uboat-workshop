// Sea life: which animals there are, when they appear, and the hooks the sea scene calls. See INTEGRATION.md.
import { HumpbackVisit } from './hump.js';
import * as THREE from '../../vendor/three.module.min.js';
import { sharedUniforms } from './skin.js';
import { SKY_GLSL } from '../sky.js';
import { WATER_GLSL } from '../water.js';
import { Hull } from './swim.js';
import { Wet } from './wet.js';
import { Director } from './director.js';
import { SharkVisit } from './shark.js';
import './sharks.js';
import { JellyVisit } from './jelly.js';
import { BirdVisit } from './birds.js';
import { DolphinVisit, WhaleVisit } from './pod.js';
import { ShoalVisit } from './fish.js';

// The sea's own colour behind everything below the horizon. Edges of a body are smoothed against what lies behind it in the main picture, and the bright haze there drew a dotted white rim round whatever stood before dark water.
const BACK_V = 'varying vec3 vD; uniform mat4 uInvP; void main(){ vec4 q=uInvP*vec4(position.xy,1.,1.); vD=(vec4(q.xyz/q.w,0.)*viewMatrix).xyz; gl_Position=vec4(position.xy,.999999,1.); }', BACK_F = `precision highp float; precision highp sampler2D; ${SKY_GLSL} ${WATER_GLSL} uniform float uUp; varying vec3 vD;
void main(){ vec3 d=normalize(vD); if(uUp<0.){ gl_FragColor=vec4(waterFog(vec3(0.),400.,d,-uUp),1.); return; } if(d.y>-.0005) discard; float far=uUp/-d.y; vec3 c=mix(waterFog(vec3(0.),400.,vec3(0.,-.55,0.),1.5),uHor*.35+uZen*.5,.02+.5*pow(1.+d.y*.92,5.)); gl_FragColor=vec4(mix(c,skyColor(normalize(vec3(d.x,.012,d.z)),3.),1.-exp(-pow(far/2600.,1.6))),1.); }`;
const ball = new THREE.Sphere(), cam0 = new THREE.PerspectiveCamera();
export const SPECIES = {
  blueShark: { label: 'Blue shark', make: (l, n, o) => new SharkVisit(l, n, o) },
  greatWhite: { label: 'Great white shark', make: (l, n, o) => new SharkVisit(l, n, o) },
  scallopedHammerhead: { label: 'Scalloped hammerheads', make: (l, n, o) => new SharkVisit(l, n, o) },
  smoothHammerhead: { label: 'Smooth hammerhead', make: (l, n, o) => new SharkVisit(l, n, o) },
  pelagia: { label: 'Mauve stinger', make: (l, n, o) => new JellyVisit(l, n, o) },
  compass: { label: 'Compass jellyfish', make: (l, n, o) => new JellyVisit(l, n, o) },
  dolphin: { label: 'Common dolphin', make: (l, n, o) => new DolphinVisit(l, n, o) },
  pilotWhale: { label: 'Pilot whale', make: (l, n, o) => new WhaleVisit(l, n, o) },
  spermWhale: { label: 'Sperm whale', make: (l, n, o) => new WhaleVisit(l, n, o) },
  humpback: { label: 'Humpback whale', make: (l, n, o) => new HumpbackVisit(l, 'humpback', o) }, humpbackBelow: { label: 'Humpback whale, under water', make: (l, n, o) => new HumpbackVisit(l, 'humpback', o) },
  finWhale: { label: 'Fin whale', make: (l, n, o) => new WhaleVisit(l, n, o) },
  fulmar: { label: 'Fulmar', make: (l, n, o) => new BirdVisit(l, n, o) },
  shearwater: { label: 'Great shearwater', make: (l, n, o) => new BirdVisit(l, n, o) },
  petrel: { label: 'Storm petrel', make: (l, n, o) => new BirdVisit(l, n, o) },
  porpoise: { label: 'Harbour porpoise', make: (l, n, o) => new DolphinVisit(l, n, o) },
  mackerel: { label: 'Mackerel shoal', make: (l, n, o) => new ShoalVisit(l, n, o) },
  bluefin: { label: 'Bluefin tuna', make: (l, n, o) => new ShoalVisit(l, n, o) },
};
export class Life {
  /** water: the Water object, for its uniforms and spray; level: high, medium or light; renderer: needed, it paints the skins; target(): given this, shader programs are built in the background before an animal is let in. */
  constructor({ water, ocean, spray = water.spray, level = 'high', director = true, renderer = null, target = null }) {
    this.r = renderer; this.target = target; this.keep = new Map();
    this.water = water; this.shared = sharedUniforms(water); this.level = level; this.detail = { high: 1, medium: 1, light: 2 }[level] || 1; this.group = new THREE.Group(); this.ghosts = new THREE.Group(); this.visits = []; this.on = true; this.auto = director; this.director = new Director(this); this.t = 0; this.hull = new Hull();
    this.E = { t: 0, level: 0, flow: 0, cam: new THREE.Vector3(), fwd: new THREE.Vector3(1, 0, 0), half: .5, hull: this.hull, ocean, spray, sun: new THREE.Vector3(0, 1, 0), sway: (p, o, dt) => this.sway(p, o, dt), surf: (x, z) => this.surf(x, z), seen: (p, r) => this.fr.intersectsSphere(ball.set(p, r)) }; this.wet = this.E.wet = new Wet(this, level === 'light' ? 600 : 1500, level === 'light' ? 60 : 160); this.fr = new THREE.Frustum(); const U = water.uniforms; this.back = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, uInvP: { value: null }, uUp: { value: 5 } }, vertexShader: BACK_V, fragmentShader: BACK_F })); this.back.frustumCulled = false; this.back.renderOrder = -8; this.group.add(this.back); this.pm = new THREE.Matrix4();
  }
  /** Lets a visit begin now. o: count, stay (s), seed, and soon: true to have it come into view within seconds. */
  summon(name, o = {}) { const S = SPECIES[name]; if (!S) throw new Error('No such animal: ' + name + '. Known: ' + Object.keys(SPECIES).join(', ')); const v = S.make(this, name, o); v.begin(this.E); this.prepare(v); this.visits.push(v); return v; }
  /** Has the programs of a new visit built without holding up the page; until then it neither moves nor shows. */
  prepare(v) {
    const r = this.r, fresh = v.drawn.filter(m => !this.keep.has(m.material.fragmentShader)); if (!this.target || !fresh.length) return; const old = r.getRenderTarget(), left = new Set(), t0 = performance.now(); r.setRenderTarget(this.target?.() || null);
    for (const m of fresh) for (const sc of [this.group.parent, this.ghosts.parent]) if (sc) try { r.compile(m, cam0, sc).forEach(x => left.add(x)); } catch (e) { console.warn(e); } r.setRenderTarget(old); v.wait = () => { for (const m of left) { const p = r.properties.get(m).currentProgram; if (!p || p.isReady()) left.delete(m); } if (left.size && performance.now() - t0 < 15000) return true; v.wait = null; for (const m of v.drawn) m.visible = true; return false; }; for (const m of v.drawn) m.visible = false;
  }
  /** Keeps one material of each kind, so that its program is ready the next time; throws the rest away. */
  retire(m) { const k = m.fragmentShader; if (this.keep.has(k)) m.dispose(); else this.keep.set(k, m); }
  clear() { for (const v of this.visits) v.dispose(); this.visits = []; }
  /** Once per frame. s: { level, flow, camera, light, weather, depth, boat, open, off }. */
  step(dt, s) {
    const E = this.E; this.s = s; E.level = s.level; E.flow = s.flow; E.cam.copy(s.camera.position); s.camera.getWorldDirection(E.fwd); E.half = Math.atan(1 / s.camera.projectionMatrix.elements[0]); E.light = s.light; E.weather = s.weather; E.depth = s.depth || 0; E.under = !!s.under; const C = this.shared.uCaus.value; E.sun.set(C?.x || 0, 1, C?.y || 0).normalize(); if (s.boat && s.boat.L !== this.L) { this.L = s.boat.L; this.hull.set(s.boat.L, s.boat.beam / 2 + .6); }
    this.group.visible = this.ghosts.visible = this.on && !s.off; if (!this.on || !(dt > 0)) return; dt = Math.min(dt, .12); // a long pause is not caught up with
    if (this.auto) this.director.step(dt, { ...s, under: E.under, depth: E.depth });
    for (let left = dt; left > 1e-5;) { const h = Math.min(left, .034); left -= h; this.t += h; E.t = this.t; this.wet.step(h, E); for (const v of this.visits) { if (v.wait?.()) continue; v.age += h; v.step(h, E); } } this.visits = this.visits.filter(v => !v.gone || (v.dispose(), false));
  }
  /** Height of the sea at a place, leaning crests included, from the strongest waves. */
  surf(x, z) { const E = this.E, O = E.ocean, W = O.waves; if (!W) return E.level; const S = O.uniforms.uScroll.value, chop = O.sea?.chop || 1, m = Math.min(40, W.length); let X = x + S.x, Z = z + S.y, y = 0; const X0 = X, Z0 = Z; for (let k = 0; k < 2; k++) { let dx = 0, dz = 0; y = 0; for (let i = 0; i < m; i++) { const [a, kx, kz, w, f] = W[i], g = kx * X + kz * Z - w * O.time + f, c = a * Math.sin(g) * chop / Math.sqrt(kx * kx + kz * kz); y += a * Math.cos(g); dx -= kx * c; dz -= kz * c; } if (!k) { X = X0 - dx; Z = Z0 - dz; } } return E.level + y; }
  /** The sea's height as it matters for the light on an animal at p. */
  near(p) { return Math.abs(p.y - this.E.level) < 9 ? this.surf(p.x, p.z) : this.E.level; }
  /** How far the passing waves carry a drifting thing in dt: circles that shrink with depth. */
  sway(p, o, dt) { const O = this.E.ocean, W = O.waves, d = Math.max(0, this.E.level - p.y); o.set(0, 0, 0); if (!W || d > 25) return o; const S = O.uniforms.uScroll.value, X = p.x + S.x, Z = p.z + S.y; for (let i = 0; i < 14 && i < W.length; i++) { const [a, kx, kz, w, f] = W[i], k = Math.hypot(kx, kz), e = a * w * Math.exp(-k * d) * dt, g = kx * X + kz * Z - w * O.time + f, c = Math.cos(g) * e; o.x += kx / k * c; o.z += kz / k * c; o.y += Math.sin(g) * e; } return o; }
  /** Just before drawing: lays out the bodies and picks the detail for each by its size on screen. */
  view(camera, under) { const B = this.back; if (B.visible = !this.s?.open && !this.s?.off) { B.material.uniforms.uInvP.value = camera.projectionMatrixInverse; B.material.uniforms.uUp.value = under ? Math.min(-.01, camera.position.y - this.E.level) : Math.max(.5, camera.position.y - this.E.level); } this.wet.view(under); this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const px = camera.projectionMatrix.elements[5]; for (const v of this.visits) if (!v.wait) for (const m of v.all) m.view?.(this.fr, camera, px, under, this); }
  dispose() { this.clear(); this.back.geometry.dispose(); this.back.material.dispose(); this.wet.dispose(); for (const m of this.keep.values()) m.dispose(); this.keep.clear(); this.group.removeFromParent(); this.ghosts.removeFromParent(); }
}
