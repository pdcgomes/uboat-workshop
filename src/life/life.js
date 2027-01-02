// Sea life: which animals there are, when they appear, and the hooks the sea scene calls. See INTEGRATION.md.
import { HumpbackVisit } from './hump.js';
import * as THREE from '../../vendor/three.module.min.js';
import { sharedUniforms } from './skin.js';
import { SKY_GLSL } from '../sky.js';
import { WATER_GLSL } from '../water.js';
import { Hull, damp } from './swim.js';
import { clamp } from './geo.js';
import { Wet } from './wet.js';
import { Stir } from './stir.js';
import { Patch } from './patch.js';
import { SeaAir } from './aired.js';
import { circles } from './mirror.js';
import { Director } from './director.js';
import { SharkVisit } from './shark.js';
import './sharks.js';
import './tiger.js';
import { JellyVisit } from './jelly.js';
import { BirdVisit } from './birds.js';
import { DolphinVisit, WhaleVisit } from './pod.js';
import { ShoalVisit } from './fish.js';
import { LittleVisit, Company } from './remora.js';

// The sea's own colour behind everything below the horizon. Edges of a body are smoothed against what lies behind it in the main picture, and the bright haze there drew a dotted white rim round whatever stood before dark water.
const BACK_V = 'varying vec3 vD; uniform mat4 uInvP; void main(){ vec4 q=uInvP*vec4(position.xy,1.,1.); vD=(vec4(q.xyz/q.w,0.)*viewMatrix).xyz; gl_Position=vec4(position.xy,.999999,1.); }', BACK_F = `precision highp float; precision highp sampler2D; ${SKY_GLSL} ${WATER_GLSL} uniform float uUp; varying vec3 vD;
void main(){ vec3 d=normalize(vD); if(uUp<0.){ gl_FragColor=vec4(waterFog(vec3(0.),400.,d,-uUp),1.); return; } if(d.y>-.0005) discard; float far=uUp/-d.y; vec3 c=mix(waterFog(vec3(0.),400.,vec3(0.,-.55,0.),1.5),uHor*.35+uZen*.5,.02+.5*pow(max(1.+d.y*.92,0.),5.)); gl_FragColor=vec4(mix(c,skyColor(normalize(vec3(d.x,.012,d.z)),3.),1.-exp(-pow(max(far/2600.,0.),1.6))),1.); }`;
const ball = new THREE.Sphere(), cam0 = new THREE.PerspectiveCamera();
export const SPECIES = {
  blueShark: { label: 'Blue shark', make: (l, n, o) => new SharkVisit(l, n, o) },
  greatWhite: { label: 'Great white shark', make: (l, n, o) => new SharkVisit(l, n, o) },
  tigerShark: { label: 'Tiger shark', make: (l, n, o) => new SharkVisit(l, n, o) },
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
  remora: { label: 'Remora', make: (l, n, o) => new LittleVisit(l, n, o) }, pilotFish: { label: 'Pilot fish', make: (l, n, o) => new LittleVisit(l, n, o) },
};
/** Animals that remoras and pilot fish go with, so far: the sharks. */
const HOSTS = new Set(['blueShark', 'greatWhite', 'tigerShark', 'scallopedHammerhead', 'smoothHammerhead']);
/** Turns a place or direction about the vertical the way a heading counts: by a, the bow (1, 0, 0) goes to (cos a, 0, -sin a). */
export function rotY(v, a) { const c = Math.cos(a), s = Math.sin(a), x = v.x; v.x = x * c + v.z * s; v.z = -x * s + v.z * c; return v; }
export class Life {
  /** water: the Water object, for its uniforms and spray; level: high, medium or light; renderer: needed, it paints the skins; target(): given this, shader programs are built in the background before an animal is let in. */
  constructor({ water, ocean, spray = water.spray, level = 'high', director = true, renderer = null, target = null }) {
    this.r = renderer; this.target = target; this.keep = new Map();
    this.water = water; this.shared = sharedUniforms(water); this.level = level; this.detail = { high: 1, medium: 1, light: 2 }[level] || 1; this.group = new THREE.Group(); this.ghosts = new THREE.Group(); this.visits = []; this.on = true; this.auto = director; this.director = new Director(this); this.t = 0; this.hull = new Hull();
    this.E = { t: 0, level: 0, flow: 0, cam: new THREE.Vector3(), fwd: new THREE.Vector3(1, 0, 0), half: .5, hull: this.hull, ocean, spray, sun: new THREE.Vector3(0, 1, 0), sway: (p, o, dt) => this.sway(p, o, dt), surf: (x, z) => this.surf(x, z), seen: (p, r) => { ball.set(p, r); if (this.inBoat) rotY(ball.center, this.E.head); return this.fr.intersectsSphere(ball); } }; this.E.way = new THREE.Vector2(); this.E.slip = new THREE.Vector2(); this.E.head = this.E.spin = 0; this.ch = 1; this.sh = 0; this.inBoat = this.turned = false; this.rate = 0; this.wet = this.E.wet = new Wet(this, level === 'light' ? 900 : 2200, level === 'light' ? 90 : 240); this.stir = this.E.stir = new Stir(this); this.patch = new Patch(this); this.seaAir = new SeaAir(this); if (this.seaAir.on && this.patch.splash) this.patch.splash.mesh.visible = false; /* the older bubbles of the thrown water give way to the shared air */ this.fr = new THREE.Frustum(); const U = water.uniforms; this.back = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, uInvP: { value: null }, uUp: { value: 5 } }, vertexShader: BACK_V, fragmentShader: BACK_F })); this.back.frustumCulled = false; this.back.renderOrder = -8; this.group.add(this.back); this.pm = new THREE.Matrix4();
  }
  /** Lets a visit begin now. o: count, stay (s), seed, and soon: true to have it come into view within seconds. */
  summon(name, o = {}) { const S = SPECIES[name]; if (!S) throw new Error('No such animal: ' + name + '. Known: ' + Object.keys(SPECIES).join(', ')); const v = S.make(this, name, o); if (this.turned && !v.world) { this.frame(true); v.begin(this.E); v.swing(this.E.head); this.frame(false); } else v.begin(this.E); if (HOSTS.has(name) && !o.still && o.company !== false) this.escort(v); this.prepare(v); this.visits.push(v); return v; }
  /** Gives large sharks their company: remoras on the skin, pilot fish about them. Of a school two carry remoras, and the first alone is led by pilot fish. */
  escort(v) { const few = this.level === 'light', r = v.r; v.mates = v.all.slice(0, 2).map((S, i) => new Company(this, S, { seed: v.seed % 9973 + 31 * i, riders: i || few ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * 2), pilots: i ? 0 : v.name === 'greatWhite' ? Math.floor(r() * (few ? 3 : 4)) : few ? 3 : 4 + Math.floor(r() * 3) })); }
  /** What the animals here can be asked to do: { name, acts: [{ key, label, ready, busy, why }] } of the visit that came last, or null when there is none that can do anything. */
  can() { if (!this.on || this.s?.off) return null; for (let i = this.visits.length - 1; i >= 0; i--) { const v = this.visits[i], acts = v.can(this.E); if (acts.length) return { visit: v, name: v.as || v.name, acts }; } return null; }
  /** Asks for it; false when it cannot be done now. */
  ask(key) { return this.can()?.visit.ask(key, this.E) || false; }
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
    const E = this.E; this.s = s; E.level = s.level; E.flow = s.flow; E.cam.copy(s.camera.position); s.camera.getWorldDirection(E.fwd); E.half = Math.atan(1 / s.camera.projectionMatrix.elements[0]); E.light = s.light; E.weather = s.weather; E.depth = s.depth || 0; E.under = !!s.under; const C = this.shared.uCaus.value; this.wantNet = this.net-- > 0; { const to = this.netOk && this.wantNet ? { day: 1, overcast: .2, dusk: .8, night: .7 }[s.light] ?? 1 : C?.w || 0, n = this.shared.uNet; n.value += (to - n.value) * (1 - Math.exp(-dt * 2.5)); if (Math.abs(to - n.value) < .004) n.value = to; } /* fades in and out over a second: it never appears from one frame to the next */ this.netOk = false; E.sun.set(C?.x || 0, 1, C?.y || 0).normalize(); if (s.boat && s.boat.L !== this.L) { this.L = s.boat.L; this.hull.set(s.boat.L, s.boat.beam / 2 + .6); }
    { const hd = s.head || 0, ch = Math.cos(hd), sh = Math.sin(hd), wy = s.way || null, wx = wy ? wy.x : s.flow * ch, wz = wy ? wy.z : -s.flow * sh, lx = wx * ch - wz * sh, lz = wx * sh + wz * ch; this.rate = dt > 0 && this.hd0 != null ? clamp(Math.atan2(Math.sin(hd - this.hd0), Math.cos(hd - this.hd0)) / dt, -.2, .2) : 0; this.hd0 = hd; E.head = hd; E.way.set(wx, wz); E.slip.set(lx - s.flow, lz); this.ch = this.hull.c = ch; this.sh = this.hull.s = sh; this.turned = hd !== 0 || Math.abs(lz) > 1e-9 || Math.abs(lx - s.flow) > 1e-9; this.hull.world = this.turned; if (!this.turned) this.hull.yaw = 0; }
    this.group.visible = this.ghosts.visible = this.on && !s.off; if (!this.on || s.off) { this.stir.clear(); this.patch.clear(); this.seaAir?.clear(); } if (!this.on || !(dt > 0)) return; dt = Math.min(dt, .12); // a long pause is not caught up with
    if (this.auto) this.director.step(dt, { ...s, under: E.under, depth: E.depth });
    /* The boat turns in a sea that stands still. A visit is worked out in the boat's own axes, as when she ran straight: before its step all that it keeps in the water is turned into her axes, afterwards back into the world, and what the stream does beyond running along her (her sideways slip in a turn) is added. So whatever belongs to the water stays where it is in the world while she swings, and whatever belongs to her (places beside her, ahead, astern) swings with her and has to be swum after. Running straight with head 0 nothing is turned at all. Visits marked `world` (jellyfish) reckon in the world's axes themselves. */
    const H = this.hull, hd = E.head, turned = this.turned; H.yaw = damp(H.yaw, this.rate, 4, dt); H.sx = E.slip.x; H.sz = E.slip.y;
    for (let left = dt; left > 1e-5;) { const h = Math.min(left, .034); left -= h; this.t += h; E.t = this.t; this.wet.step(h, E); for (const v of this.visits) { if (v.wait?.()) continue; v.age += h; if (turned && !v.world) { this.frame(true); v.swing(-hd); v.orders(h, E); v.step(h, E); if (!v.o.still) v.shift(-E.slip.x * h, -E.slip.y * h); v.swing(hd); } else { this.frame(false); v.orders(h, E); v.step(h, E); } if (v.mates) { this.frame(false); for (const c of v.mates) { c.drift(-E.way.x * h, -E.way.y * h); c.step(h); } } } this.frame(false); } this.visits = this.visits.filter(v => !v.gone || this.watched(v, E, dt) || (v.dispose(), false)); circles(this.water.uniforms.uAnB?.value, E, s.off ? [] : this.visits); if (!s.off) { this.stir.step(dt, E, this.visits); this.patch.step(dt, E, this.visits); this.seaAir?.step(dt, E, this.visits); } /* what they do to the water, once they have all moved */
  }
  /** Into the boat's own axes (on) or back into the world's: the camera, the way it looks, the sun, and how the hull takes places. */
  /** Its time is up, but it is in the picture and near enough to be made out: it stays until it is not, two minutes at most. Nothing vanishes before one's eyes. */
  watched(v, E, dt) { if (v.o.still || (v.over = (v.over || 0) + dt) > 120 || v.fade != null && v.fade < .02 || this.s?.off) return false; const far = E.under ? 60 : 260; return v.all.some(m => { const p = m.body?.pos || m.pos, r = (m.body?.len || 1) * .6; return p && p.distanceTo(E.cam) < far && (E.under || p.y > E.level - 6) && E.seen(p, r); }); }
  frame(on) { if (on === this.inBoat) return; this.inBoat = on; const E = this.E, a = on ? -E.head : E.head; rotY(E.cam, a); rotY(E.fwd, a); rotY(E.sun, a); E.spin = on ? E.head : 0; this.hull.world = this.turned && !on; }
  /** Height of the boat's own bow wave and wake at a place, as drawn. */
  boatH(x, z) { const W = this.water?.wake; if (!W?.height || this.E.flow < .3) return 0; return this.inBoat ? W.height(x, z) : W.height(x * this.ch - z * this.sh, x * this.sh + z * this.ch); }
  /** Height of the sea at a place, leaning crests included, from the strongest waves and the boat's own. */
  surf(x, z) { const E = this.E, O = E.ocean, W = O.waves; if (!W) return E.level; const own = this.boatH(x, z); if (this.inBoat) { const c = this.ch, s = this.sh, x0 = x; x = x0 * c + z * s; z = -x0 * s + z * c; } const S = O.uniforms.uScroll.value, chop = O.sea?.chop || 1, m = Math.min(70, W.length); let X = x + S.x, Z = z + S.y, y = 0; const X0 = X, Z0 = Z; for (let k = 0; k < 2; k++) { let dx = 0, dz = 0; y = 0; for (let i = 0; i < m; i++) { const [a, kx, kz, w, f] = W[i], g = kx * X + kz * Z - w * O.time + f, c = a * Math.sin(g) * chop / Math.sqrt(kx * kx + kz * kz); y += a * Math.cos(g); dx -= kx * c; dz -= kz * c; } if (!k) { X = X0 - dx; Z = Z0 - dz; } } return E.level + y + own; }
  /** The sea's height as it matters for the light on an animal at p. */
  near(p) { const E = this.E; if (p.y < E.level && p.y > E.level - 14 && (p.x - E.cam.x) ** 2 + (p.z - E.cam.z) ** 2 < 6400) this.net = 3; /* an animal in the top metres near the camera: the host is asked for the net of light (wantNet) and says when it has drawn it (netOk) */ return Math.abs(p.y - E.level) < 9 ? this.surf(p.x, p.z) : E.level; }
  /** How far the passing waves carry a drifting thing in dt: circles that shrink with depth. */
  sway(p, o, dt) { const O = this.E.ocean, W = O.waves, d = Math.max(0, this.E.level - p.y); o.set(0, 0, 0); if (!W || d > 25) return o; const S = O.uniforms.uScroll.value, B = this.inBoat, ch = this.ch, sh = this.sh, X = (B ? p.x * ch + p.z * sh : p.x) + S.x, Z = (B ? -p.x * sh + p.z * ch : p.z) + S.y; for (let i = 0; i < 14 && i < W.length; i++) { const [a, kx, kz, w, f] = W[i], k = Math.hypot(kx, kz), e = a * w * Math.exp(-k * d) * dt, g = kx * X + kz * Z - w * O.time + f, c = Math.cos(g) * e; o.x += kx / k * c; o.z += kz / k * c; o.y += Math.sin(g) * e; } if (B) { const x = o.x; o.x = x * ch - o.z * sh; o.z = x * sh + o.z * ch; } return o; }
  /** Just before drawing: lays out the bodies and picks the detail for each by its size on screen. */
  view(camera, under) { const B = this.back; if (B.visible = !this.s?.open && !this.s?.off) { B.material.uniforms.uInvP.value = camera.projectionMatrixInverse; B.material.uniforms.uUp.value = under ? Math.min(-.01, camera.position.y - this.E.level) : Math.max(.5, camera.position.y - this.E.level); } this.wet.view(under); this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const px = camera.projectionMatrix.elements[5]; for (const v of this.visits) if (!v.wait) { for (const m of v.all) m.view?.(this.fr, camera, px, under, this); if (v.mates) for (const c of v.mates) c.view(this.fr, camera, px, under, this); } this.patch.run(); /* the water they move, now that the bodies are laid out */ this.seaAir?.view(camera, under); }
  dispose() { this.clear(); this.back.geometry.dispose(); this.back.material.dispose(); this.wet.dispose(); this.patch.dispose(); this.seaAir?.dispose(); for (const m of this.keep.values()) m.dispose(); this.keep.clear(); this.group.removeFromParent(); this.ghosts.removeFromParent(); }
}
